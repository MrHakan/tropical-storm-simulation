import test from 'node:test';
import assert from 'node:assert/strict';
import { RAD, diff, offset } from '../src/model/angles.js';
import { NORMAL, advance, dangerArea, field, forecast, hoursToDanger, makeStorm, margin } from '../src/model/storm.js';
import { near } from './helpers.js';

const storm = (hemi = 'N', over = {}) => makeStorm(hemi, { heading: hemi === 'N' ? 290 : 250, speed: 12, pc: 960, rmax: 25, ...over });

test('pressure rises steadily outward: 3 hPa down at 300 nm and 5 hPa down at 200 nm', () => {
  const f = field(storm());
  near(f.pressure(0.3), 960, 0.01, 'centre');
  for (let r = 0.5, last = 0; r < 1500; r += 0.5) { const p = f.pressure(r); assert.ok(p >= last - 1e-9, 'falls at ' + r); last = p; }
  near(NORMAL - f.pressure(200), 5, 0.6, '200 nm');
  near(NORMAL - f.pressure(300), 3, 0.6, '300 nm');
});

test('maximum wind follows Atkinson and Holliday as a 10-min mean', () => {
  for (const [pc, kt] of [[990, 43], [970, 67], [960, 77], [945, 92], [920, 113]]) near(field(storm('N', { pc })).vmax, kt, 1.5, pc + ' hPa');
});

test('the wind goes round anticlockwise in the north and clockwise in the south', () => {
  for (const hemi of ['N', 'S']) {
    const from = field(storm(hemi, { speed: 0 })).wind(100, 0).from;
    assert.equal(from > 90 && from < 270, hemi === 'N', `${hemi}: east of the centre it blows from ${from.toFixed(0)}`);
  }
});

test('the wind is stronger on the dangerous side', () => {
  for (const hemi of ['N', 'S']) {
    const s = storm(hemi), f = field(s), at = side => f.wind(...offset(s.heading + side, 60)).kt;
    const danger = at(hemi === 'N' ? 90 : -90), nav = at(hemi === 'N' ? -90 : 90);
    assert.ok(danger > nav + 5, `${hemi}: ${danger.toFixed(0)} kt against ${nav.toFixed(0)}`);
  }
});

test('wind areas nest, and their edges carry the wind they are drawn for', () => {
  const s = storm(), f = field(s), size = ring => Math.max(...ring.map(([x, y]) => Math.hypot(x, y)));
  const sizes = [34, 48, 64].map(kt => {
    const a = f.area(kt);
    a.outer.filter((p, i) => i % 9 === 0 && Math.hypot(...p) > s.rmax + 1).forEach(([x, y]) => near(f.wind(x, y).kt, kt, 0.2, kt + ' kt edge'));
    return size(a.outer);
  });
  assert.ok(sizes[0] > sizes[1] && sizes[1] > sizes[2] && sizes[2] > s.rmax, sizes.join());
  assert.equal(field(storm('N', { pc: 995, speed: 0 })).area(64), null, 'a weak storm has no 64-kt area');
});

test('isobars lie where the pressure says', () => {
  const f = field(storm());
  for (const p of [970, 990, 1004]) near(f.pressure(f.isobar(p)), p, 0.05, p + ' hPa');
});

test('recurvature turns the storm poleward and east, slowly at first and then fast', () => {
  for (const [hemi, target] of [['N', 45], ['S', 135]]) {
    const s = storm(hemi, { recurve: true, recurveAt: 8, speed: 10 });
    let slowest = 99;
    for (let t = 0; t < 70; t += 0.05) { advance(s, t, 0.05); slowest = Math.min(slowest, s.speed); }
    near(diff(s.heading, target), 0, 1, hemi + ' heading');
    assert.ok(slowest < 9 && s.speed > 15, `${hemi}: ${slowest.toFixed(1)} then ${s.speed.toFixed(1)} kt`);
  }
});

test('the forecast matches the storm actually moving, and the 1-2-3 margins grow by 100 nm a day', () => {
  const s = storm('N', { recurve: true, recurveAt: 8 }), track = forecast(s, 0);
  assert.equal(track.length, 73);
  assert.deepEqual([0, 24, 48, 72].map(margin), [0, 100, 200, 300]);
  const calm = storm(), last = forecast(calm, 0)[24];
  near(Math.hypot(last.x, last.y), 24 * 12, 0.01, '24 h run');
  near(Math.atan2(last.x, last.y) / RAD, -70, 0.01, 'heading');
});

test('the danger area knows when a ship will enter it', () => {
  const s = storm(), circles = dangerArea(s, forecast(s, 0));
  assert.equal(hoursToDanger(circles, { x: 20, y: 0, course: 0, through: 0 }), 0);
  assert.equal(hoursToDanger(circles, { x: 900, y: -900, course: 135, through: 14 }), null);
  const [x, y] = offset(290, 400), h = hoursToDanger(circles, { x, y, course: 0, through: 0 });
  assert.ok(h > 0 && h < 24, 'ship ahead enters after ' + h);
});
