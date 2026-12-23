import test from 'node:test';
import assert from 'node:assert/strict';
import { diff } from '../src/model/angles.js';
import { RELATIVE, adviseFor, ballotAngle, placeOf, readLog, zoneFrom } from '../src/model/method.js';
import { RIM, RINGS, checkSeat, fallAt, readCard, seatFor, within } from '../src/model/card.js';
import { SITUATIONS, openWatch } from '../src/model/watches.js';
import { giveOrder, observe, run } from '../src/model/world.js';
import { near } from './helpers.js';

const watch = (id, hemi, hours, options) => { const w = openWatch(SITUATIONS.find(s => s.id === id), hemi, options); run(w, hours); return w; };

test('Buys Ballot: 12 points at first, 10 after 10 hPa, 8 after 20 hPa', () => {
  assert.deepEqual([0, 10, 20, 40].map(ballotAngle), [135, 112.5, 90, 90]);
});

test('veering is the dangerous side in the north and the navigable side in the south', () => {
  assert.equal(zoneFrom('N', 'veer', 'fall'), 'danger');
  assert.equal(zoneFrom('N', 'back', 'fall'), 'nav');
  assert.equal(zoneFrom('S', 'veer', 'fall'), 'nav');
  assert.equal(zoneFrom('S', 'back', 'fall'), 'danger');
  for (const hemi of ['N', 'S']) assert.deepEqual(['fall', 'rise', 'flat'].map(t => zoneFrom(hemi, 'steady', t)), ['ahead', 'behind', 'unknown']);
});

test('five hours of observations give the right side in every fixed watch', () => {
  for (const hemi of ['N', 'S']) for (const [id, zone] of [['danger', 'danger'], ['nav', 'nav'], ['path', 'ahead']]) {
    let right = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const w = watch(id, hemi, 5, { seed });
      assert.equal(placeOf(w.storm, w.ship).zone, zone, `${id} ${hemi}`);
      if (readLog(w.log, hemi).zone === zone) right++;
    }
    /* reading errors may still fool one series in ten */
    assert.ok(right >= 36, `${id} ${hemi}: ${right} of 40`);
  }
});

test('changing course or speed starts a new series', () => {
  const w = watch('voyage', 'N', 2);
  assert.ok(readLog(w.log, 'N').moved > 20, 'a ship under way is warned about');
  giveOrder(w, 'hove'); observe(w);
  assert.equal(readLog(w.log, 'N').enough, false);
  run(w, 3);
  const read = readLog(w.log, 'N');
  assert.ok(read.enough && read.moved < 0.01);
});

test('avoiding action puts the wind where the books say', () => {
  assert.deepEqual(RELATIVE, { N: { danger: 45, nav: 135, ahead: 160 }, S: { danger: 315, nav: 225, ahead: 200 } });
  for (const hemi of ['N', 'S']) {
    const w = watch('danger', hemi, 3), obs = w.log.at(-1);
    for (const zone of ['danger', 'nav', 'ahead']) near(diff(obs.from - adviseFor(zone, obs, hemi).course, RELATIVE[hemi][zone]), 0, 1e-6, zone);
    assert.equal(adviseFor('behind', obs, hemi).rel, null);
    assert.equal(adviseFor('unknown', obs, hemi), null);
  }
});

test('the card has its rings where the manuals put them', () => {
  assert.deepEqual(RINGS.map(r => r.fall), [3, 5, 10, 20]);
  near(RIM, 300, 5, '3 hPa');
  near(RINGS[1].range, 200, 10, '5 hPa');
  RINGS.forEach(r => near(fallAt(r.range), r.fall, 1e-3, r.fall + ' hPa ring'));
});

test('a card laid by the book reads back the wind and barometer it was laid for', () => {
  for (const hemi of ['N', 'S']) for (const id of ['danger', 'nav', 'path']) {
    const w = watch(id, hemi, 2, { error: false }), obs = w.log.at(-1), seat = seatFor(hemi, obs), check = checkSeat(hemi, seat.x, seat.y, obs);
    assert.ok(check.seated, `${id} ${hemi}`);
    near(check.turn, 0, 0.1, 'wind');
    near(check.reach, 1, 0.01, 'range');
    const off = checkSeat(hemi, seat.x + 60, seat.y - 60, obs);
    assert.equal(off.seated, false, 'a shifted card is not seated');
  }
});

test('a seated card finds the centre within two points and a quarter of the range', () => {
  for (const hemi of ['N', 'S']) for (const id of ['danger', 'nav', 'path']) {
    const w = watch(id, hemi, 3), seat = seatFor(hemi, w.log.at(-1)), real = placeOf(w.storm, w.ship);
    near(diff(seat.bearing, real.bearing), 0, 22.5, `${id} ${hemi} bearing`);
    near(seat.range / real.range, 1, 0.25, `${id} ${hemi} range`);
  }
});

test('the card cannot be lost off the chart', () => {
  const far = within({ x: 10, y: 20 }, 3000, -4000), close = within({ x: 10, y: 20 }, 60, 70);
  assert.ok(Math.hypot(far.x - 10, far.y - 20) <= 420.001 && Math.hypot(far.x - 10, far.y - 20) > RIM);
  assert.deepEqual(close, { x: 60, y: 70 });
});

test('the card is a mirror image in the other hemisphere', () => {
  const n = readCard('N', 0, 0, 100, 40), s = readCard('S', 0, 0, 100, -40);
  near(diff(n.from, 180 - s.from), 0, 1e-9, 'wind');
  near(n.fall, s.fall, 1e-9, 'fall');
});
