import test from 'node:test';
import assert from 'node:assert/strict';
import { diff } from '../src/model/angles.js';
import { placeOf, readLog } from '../src/model/method.js';
import { seatFor } from '../src/model/card.js';
import { SITUATIONS, debrief, decide, numberedSituation, openWatch, whatIf } from '../src/model/watches.js';
import { giveOrder, instruments, run, stateAt } from '../src/model/world.js';
import { near } from './helpers.js';

const numbers = Array.from({ length: 150 }, (_, i) => i * 61 + 1), hemiOf = n => n % 2 ? 'N' : 'S';

test('a watch number always gives the same storm and the same readings', () => {
  const play = () => { const w = openWatch(numberedSituation(4812), 'S'); run(w, 5); return w; };
  assert.deepEqual(play(), play());
  assert.notDeepEqual(numberedSituation(1).storm, numberedSituation(2).storm);
});

test('numbered watches start ahead of the storm and cover every side', () => {
  const seen = new Set();
  for (const n of numbers) {
    const w = openWatch(numberedSituation(n), hemiOf(n)), place = placeOf(w.storm, w.ship);
    seen.add(place.zone);
    assert.ok(place.front && place.range > 120 && place.range < 225, `no. ${n}: ${place.range.toFixed(0)} nm`);
  }
  assert.deepEqual([...seen].sort(), ['ahead', 'danger', 'nav']);
});

test('waiting makes the wind shift readable: most watches by 4 h, nearly all by 5 h', () => {
  const right = hours => numbers.filter(n => {
    const w = openWatch(numberedSituation(n), hemiOf(n));
    run(w, hours);
    return placeOf(w.storm, w.ship).accept.includes(readLog(w.log, w.hemi).zone);
  }).length / numbers.length;
  const [two, four, five] = [2, 4, 5].map(right);
  assert.ok(two < 0.7, `2 h: ${two}`);
  assert.ok(four > 0.85, `4 h: ${four}`);
  assert.ok(five > 0.93, `5 h: ${five}`);
});

test('going by the book always beats staying hove to, and leaves the storm behind', () => {
  for (const [situation, hemi] of [...SITUATIONS.flatMap(s => [[s, 'N'], [s, 'S']]), ...numbers.map(n => [numberedSituation(n), hemiOf(n)])]) {
    const w = openWatch(situation, hemi);
    run(w, 4);
    const d = decide(w, {}), name = `${situation.id} ${situation.number || ''} ${hemi} ${d.place.zone}`;
    assert.ok(d.book.closest.range > d.hove.closest.range + 15, `${name}: ${d.book.closest.range.toFixed(0)} against ${d.hove.closest.range.toFixed(0)} nm`);
    assert.ok(d.book.closest.range >= 50, `${name}: book keeps ${d.book.closest.range.toFixed(0)} nm`);
    assert.ok(d.book.away, name + ': the book gets her away');
  }
});

test('trying something out does not disturb the watch', () => {
  const w = openWatch(SITUATIONS[0], 'N');
  run(w, 3);
  const before = structuredClone(w);
  whatIf(w, 'danger', 20); decide(w, {});
  assert.deepEqual(w, before);
});

test('the danger rule holds the wind on the bow as it shifts', () => {
  for (const [hemi, rel] of [['N', 45], ['S', 315]]) {
    const w = openWatch(SITUATIONS[0], hemi);
    run(w, 3); giveOrder(w, 'danger'); run(w, 6);
    near(diff(instruments(w).from - w.ship.course, rel), 0, 3, hemi);
  }
});

test('a ship in the path crosses into the navigable side, then changes to its rule', () => {
  for (const hemi of ['N', 'S']) {
    const w = openWatch(SITUATIONS.find(s => s.id === 'path'), hemi), heard = [];
    run(w, 3); giveOrder(w, 'ahead'); run(w, 16, kind => heard.push(kind));
    assert.ok(heard.includes('across'), hemi);
    assert.equal(w.order.rule, 'nav');
  }
});

test('the debrief marks the call, the action and the plotted centres', () => {
  const play = (call, order) => {
    const w = openWatch(SITUATIONS[0], 'N');
    run(w, 4);
    const seat = seatFor('N', w.log.at(-1)), fix = { t: w.t, x: seat.x, y: seat.y, bearing: seat.bearing, range: seat.range, ship: { x: w.ship.x, y: w.ship.y } };
    const d = decide(w, { ...call, order });
    giveOrder(w, order); run(w, d.until - w.t);
    return debrief(w, d, [fix]);
  };
  const good = play({ shift: 'veer', zone: 'danger' }, 'danger');
  assert.deepEqual([good.shiftRight, good.sideRight, good.orderRight, good.clear], [true, true, true, true]);
  near(good.yours.closest.range, good.book.closest.range, 3, 'the right action does as well as the book');
  assert.ok(Math.abs(good.errors[0].turn) < 22.5 && good.errors[0].miss < 60);
  const bad = play({ shift: 'back', zone: 'nav' }, 'nav');
  assert.deepEqual([bad.shiftRight, bad.sideRight, bad.orderRight], [false, false, false]);
  assert.ok(bad.yours.closest.range < good.yours.closest.range - 30);
});

test('following the log too soon is marked early, and seeing past it is marked right', () => {
  /* find a watch whose log still says steady when the ship is well off the track */
  const cases = numbers.map(n => { const w = openWatch(numberedSituation(n), hemiOf(n)); run(w, 3); return { w, d: decide(w, {}) }; });
  const { w, d } = cases.find(c => c.d.shift === 'steady' && c.d.logZone === 'ahead' && !c.d.place.accept.includes('ahead'));
  const marks = call => debrief(w, { ...d, call }, []), true_ = d.place.zone, way = (true_ === 'danger') === (w.hemi === 'N') ? 'veer' : 'back';
  const book = marks({ shift: 'steady', zone: 'ahead', order: 'ahead' });
  assert.deepEqual([book.shiftRight, book.sideRight, book.orderRight], [true, null, null]);
  const keen = marks({ shift: way, zone: true_, order: true_ });
  assert.deepEqual([keen.shiftRight, keen.sideRight, keen.orderRight], [true, true, true]);
  const lost = marks({ shift: way === 'veer' ? 'back' : 'veer', zone: true_ === 'danger' ? 'nav' : 'danger', order: 'behind' });
  assert.deepEqual([lost.shiftRight, lost.sideRight, lost.orderRight], [false, false, false]);
});

test('running ahead of the storm is not marked clear', () => {
  const w = openWatch(SITUATIONS.find(s => s.id === 'nav'), 'N');
  run(w, 4);
  const d = decide(w, { shift: 'veer', zone: 'danger', order: 'danger' });
  giveOrder(w, 'danger'); run(w, d.until - w.t);
  const out = debrief(w, d, []);
  assert.ok(out.yours.closest.range > 90, 'she keeps her distance');
  assert.equal(out.yours.away, false);
  assert.equal(out.clear, false);
});

test('the recorded trace replays the watch', () => {
  const w = openWatch(SITUATIONS[4], 'N');
  run(w, 2);
  const then = structuredClone({ ship: w.ship, storm: w.storm });
  run(w, 3);
  const back = stateAt(w, 2);
  near(back.ship.x, then.ship.x, 0.5, 'ship');
  near(back.storm.y, then.storm.y, 0.5, 'storm');
  assert.equal(stateAt(w, 99).ship, w.ship);
});
