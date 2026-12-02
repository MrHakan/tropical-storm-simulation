/* Run with: node --test tests/engine.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/engine.js');

/* deterministic random numbers, so the scenario tests cannot flake */
function seed(n) {
  let s = n >>> 0;
  E.rng = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b} ± ${tol}, got ${a}`);

test('pressure profile: central pressure at the centre, monotonic, about 5 hPa down at 200 nm', () => {
  E.loadScenario('danger', 'N', { noise: false, diurnal: false }, 0);
  near(E.pres(0.3), 960, 0.01, 'centre');
  let prev = -1;
  for (let r = 0.5; r < 1500; r += 0.5) { const p = E.pres(r); assert.ok(p >= prev - 1e-9, 'monotonic at ' + r); prev = p; }
  near(E.PN - E.pres(200), 5, 0.6, 'fall at 200 nm');
  near(E.PN - E.pres(300), 3, 0.6, 'fall at 300 nm');
});

test('maximum wind follows the Atkinson–Holliday relation as a 10-min mean', () => {
  for (const [pc, kt] of [[990, 43], [970, 67], [960, 77], [945, 92], [920, 113]]) {
    const S = E.loadScenario('danger', 'N', null, 0);
    S.st.pc = pc; E.refresh();
    near(E.PR.vmax, kt, 1.5, pc + ' hPa');
  }
});

test('rotation: anticlockwise in the north, clockwise in the south', () => {
  for (const [hemi, lo, hi] of [['N', 90, 270], ['S', 270, 90]]) {
    const S = E.loadScenario('danger', hemi, { noise: false }, 0);
    S.st.spd = S.st.base = 0;
    const w = E.wind(S.st.x + 100, S.st.y); // due east of the centre
    const fromSouth = w.from > 90 && w.from < 270;
    assert.equal(fromSouth, hemi === 'N', `${hemi}: wind east of centre from ${w.from.toFixed(0)}°`);
  }
});

test('wind is stronger on the dangerous side and radii are ordered', () => {
  const S = E.loadScenario('danger', 'N', null, 0);
  const h = S.st.hd * E.DEG, d = 60;
  const right = E.wind(S.st.x + d * Math.cos(h), S.st.y - d * Math.sin(h)).spd;
  const left = E.wind(S.st.x - d * Math.cos(h), S.st.y + d * Math.sin(h)).spd;
  assert.ok(right > left + 5, `right ${right.toFixed(0)} kt, left ${left.toFixed(0)} kt`);
  const r34 = Math.max(...E.radii(34)), r50 = Math.max(...E.radii(50)), r64 = Math.max(...E.radii(64));
  assert.ok(r34 > r50 && r50 > r64 && r64 > S.st.rmax, `${r34} > ${r50} > ${r64}`);
});

test('Buys Ballot angle: 12, 10 and 8 points', () => {
  assert.equal(E.bbAng(0), 135);
  assert.equal(E.bbAng(10), 112.5);
  assert.equal(E.bbAng(20), 90);
  assert.equal(E.bbAng(40), 90);
});

test('scenarios give the textbook diagnosis in both hemispheres', () => {
  const expected = { danger: 'danger', nav: 'nav', path: 'ahead' };
  for (const hemi of ['N', 'S']) for (const id of Object.keys(expected)) {
    for (let k = 0; k < 5; k++) {
      seed(100 + k);
      E.loadScenario(id, hemi, null, 3);
      E.simulate(2);
      const a = E.analyze(), t = E.truth();
      assert.equal(a.zone, expected[id], `${hemi} ${id} seed ${k}: analysis`);
      assert.equal(t.zone, expected[id], `${hemi} ${id}: truth`);
    }
  }
});

test('veering means the dangerous semicircle only in the north', () => {
  seed(7);
  E.loadScenario('danger', 'N', null, 3);
  assert.equal(E.analyze().shift, 'veer');
  E.loadScenario('danger', 'S', null, 3);
  assert.equal(E.analyze().shift, 'back');
});

test('avoiding action: relative wind 045 / 135 / 160 and their southern mirrors', () => {
  const rel = { danger: [45, 315], nav: [135, 225], path: [160, 200] };
  for (const id of Object.keys(rel)) ['N', 'S'].forEach((hemi, i) => {
    seed(3);
    E.loadScenario(id, hemi, null, 3);
    E.simulate(2);
    const a = E.analyze(), adv = E.advice(a);
    assert.equal(adv.rel, rel[id][i], `${hemi} ${id}`);
    near(E.dA(a.last.from, adv.course), E.dA(rel[id][i], 0), 0.01, 'course puts the wind at the rule angle');
    assert.equal(adv.keep, id !== 'path');
  });
});

test('holding the dangerous-semicircle rule opens the distance from the track', () => {
  seed(11);
  const S = E.loadScenario('danger', 'N', { noise: false }, 3);
  const before = E.truth();
  S.rule = 'danger'; S.sh.v = 14;
  E.simulate(8);
  const after = E.truth();
  assert.ok(Math.abs(after.cross) > Math.abs(before.cross) + 20, `cross-track ${before.cross.toFixed(0)} → ${after.cross.toFixed(0)} nm`);
  near(E.dA(E.wind(S.sh.x, S.sh.y).from, S.sh.c), 45, 3, 'wind stays on the starboard bow');
});

test('the Buys Ballot estimate is within 2 points of the true bearing', () => {
  for (const hemi of ['N', 'S']) for (const id of ['danger', 'nav', 'path']) {
    seed(5);
    E.loadScenario(id, hemi, { noise: false }, 3);
    const a = E.analyze(), est = E.centreEst(a.last).c, t = E.truth();
    assert.ok(Math.abs(E.dA(est, t.brg)) <= 22.5, `${hemi} ${id}: estimate ${est.toFixed(0)}°, true ${t.brg.toFixed(0)}°`);
  }
});

test('swell comes from the centre and the danger area contains a ship inside the 34-kt radius', () => {
  seed(1);
  E.loadScenario('danger', 'N', { noise: false }, 0);
  near(E.dA(E.swellNow(), E.truth().brg), 0, 0.01, 'swell');
  assert.equal(E.dangerEntry().h, 0);
});

test('recurvature turns the storm poleward and east, and it speeds up afterwards', () => {
  for (const [hemi, target] of [['N', 45], ['S', 135]]) {
    const S = E.loadScenario('recurve', hemi, null, 0);
    E.simulate(70);
    near(E.dA(S.st.hd, target), 0, 1, hemi + ' heading');
    assert.ok(S.st.spd > 1.5 * S.st.base, `${hemi} speed ${S.st.spd.toFixed(1)} kt`);
  }
});

test('random drills are valid and cover every zone', () => {
  seed(42);
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const spec = E.randomSpec();
    E.load(spec, i % 2 ? 'N' : 'S', null, 0);
    const t = E.truth();
    seen.add(t.zone);
    assert.ok(t.front && t.dist > 100 && t.dist < 260, 'ship starts ahead of the storm, ' + t.dist.toFixed(0) + ' nm');
  }
  assert.deepEqual([...seen].sort(), ['ahead', 'danger', 'nav']);
});

test('English and Turkish have the same interface strings', () => {
  const I = require('../js/i18n.js'), en = Object.keys(I.dict.en).sort(), tr = Object.keys(I.dict.tr).sort();
  assert.deepEqual(tr, en);
  for (const k of en) {
    const vars = s => (s.match(/\{\w+\}/g) || []).sort().join();
    assert.equal(vars(I.dict.tr[k]), vars(I.dict.en[k]), 'placeholders differ in ' + k);
  }
});
