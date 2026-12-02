/* TRS simulator engine: storm model, ship, observations and the textbook analysis.
   No DOM access, so it runs in the browser and under `node --test`. */
(function (root) {
'use strict';

const DEG = Math.PI / 180, KT = 1.943844, PN = 1010, RHO = 1.15;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const n360 = a => ((a % 360) + 360) % 360;
/* signed smallest difference a − b, in (−180, 180] */
const dA = (a, b) => ((a - b + 540) % 360) - 180;
const BF = [1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64];
const bft = k => BF.filter(x => k >= x).length;

/* chart origin for each hemisphere: western North Pacific, and off north-west Australia */
const BASE = { N: { lat: 15, lon: 132 }, S: { lat: -15, lon: 116 } };
/* Relative wind for avoiding action (Bowditch 2019 §3915; NHC Mariner's Tropical Cyclone Guide 2023, Table 10) */
const REL = { N: { danger: 45, nav: 135, ahead: 160 }, S: { danger: 315, nav: 225, ahead: 200 } };
/* Mariner's 1-2-3 rule: nm added to the 34-kt radius at 24, 48 and 72 h */
const DA_RULE = [100, 200, 300];
const SWELL_MAX = 1000;
/* barometer phases (Admiralty Manual of Navigation, vol. 2, 1973): [rate hPa/h, key, distance band] */
const PHASES = [[-3, 'rapid', '60–10'], [-0.8, 'distinct', '120–60'], [-0.15, 'slow', '500–120']];

/* Scenarios are given for the Northern Hemisphere and mirrored for the Southern.
   st: storm (track °, speed kt, central pressure hPa, Rmax nm). sh: ship (a nm ahead of the centre, c nm right of track, course, speed). */
const SCN = [
  { id: 'danger',  st: { hd: 290, base: 12, pc: 960, rmax: 25 }, sh: { a: 100, c: 55,  crs: 20,  v: 0 }, pre: 3 },
  { id: 'nav',     st: { hd: 290, base: 12, pc: 960, rmax: 25 }, sh: { a: 95,  c: -65, crs: 200, v: 0 }, pre: 3 },
  { id: 'path',    st: { hd: 290, base: 12, pc: 955, rmax: 25 }, sh: { a: 170, c: 0,   crs: 110, v: 0 }, pre: 3 },
  { id: 'recurve', st: { hd: 305, base: 10, pc: 950, rmax: 22, recurve: true, recAt: 8 }, sh: { a: 230, c: 90, crs: 0, v: 0 }, pre: 0 },
  { id: 'voyage',  st: { hd: 290, base: 14, pc: 945, rmax: 22 }, sh: { a: 330, c: 35,  crs: 110, v: 14 }, pre: 0 }
];

let S = null, PR = null, quiet = false;
const hooks = { event() {} };
const api = { rng: Math.random };
const emit = (type, data) => { if (!quiet) hooks.event(type, data); };
function gauss() {
  let u = 0;
  while (!u) u = api.rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * api.rng());
}

function fresh() {
  return {
    hemi: 'N', t: 0, startH: 6, q: -1,
    st: { x: 0, y: 0, hd: 290, base: 12, spd: 12, pc: 960, rmax: 25, recurve: false, recAt: 12, trail: [] },
    sh: { x: 0, y: 0, c: 20, v: 0, eff: 0, trail: [] },
    log: [], baro: [], diurnal: true, noise: true, auto: true, autoInt: 1, lastAuto: -99,
    rule: null, minR: 1e9, maxW: 0, lvl: 0, eye: false, scen: 'danger'
  };
}

/* ---------- storm model ---------- */

/* Max wind from Atkinson & Holliday (1977), the western North Pacific pressure–wind relation:
   1-min Vmax = 6.7 (1010 − Pc)^0.644 kt. Converted to the 10-min mean that mariners' warnings use
   with the WMO at-sea factor 0.93. Holland's B is then chosen to give that Vmax. */
function prm() {
  const dp = Math.max(2, PN - S.st.pc);
  const vt = 0.93 * 6.7 * Math.pow(dp, 0.644) / KT;
  const B = clamp((vt / 0.85) ** 2 * RHO * Math.E / (dp * 100), 1, 2.5);
  return { dp, B, vmax: 0.85 * Math.sqrt(B * dp * 100 / (RHO * Math.E)) * KT };
}
function refresh() { PR = prm(); }
function use(state) { S = state; refresh(); return S; }

const xr = r => Math.pow(S.st.rmax / Math.max(r, 0.3), PR.B);
/* Holland (1980) symmetric wind, kt, at r nm from the centre */
function vsym(r) { const x = xr(r); return PR.vmax * Math.sqrt(x * Math.exp(1 - x)); }
/* Holland pressure profile plus a broad outer envelope (up to 4 hPa, e-folding ~350 nm) that a
   single-exponent profile misses, so the barometer is about 5 hPa below normal some 200 nm out,
   as NP100 and the Admiralty Manual of Navigation describe. */
function pres(r) {
  const D = Math.min(4, 0.06 * PR.dp);
  return S.st.pc + (PR.dp - D * Math.exp(-((r / 350) ** 2))) * Math.exp(-xr(r));
}
/* radius (nm) of the isobar p */
function rOfP(p) {
  let lo = 0.3, hi = 3000;
  if (pres(hi) <= p) return hi;
  if (pres(lo) >= p) return 0;
  for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2; if (pres(m) < p) lo = m; else hi = m; }
  return lo;
}
/* Inflow (cross-isobar) angle: ~10° at the eyewall, 25° from 2.5 Rmax outward (Zhang & Uhlhorn 2012
   measured a mean of about 23°). Constant beyond 2.5 Rmax, so a ship in the path sees a steady wind
   direction, as the books describe. */
function inflow(r) { const R = S.st.rmax; return r <= R ? 5 + 5 * r / R : 10 + 15 * Math.min(1, (r - R) / (1.5 * R)); }
/* semi-diurnal pressure wave, ±1 hPa, maxima near 1000 and 2200 local time */
function diur(t) { return S.diurnal ? Math.cos(2 * Math.PI * ((S.startH + t) % 24 - 10) / 12) : 0; }

/* True wind at chart position (x east, y north, nm): speed kt, direction it comes from, distance from centre */
function wind(x, y) {
  const st = S.st, dx = x - st.x, dy = y - st.y, r = Math.hypot(dx, dy) || 1e-3, v = vsym(r), g = S.hemi === 'N' ? 1 : -1;
  const tx = -g * dy / r, ty = g * dx / r, nx = -dx / r, ny = -dy / r;
  const a = inflow(r) * DEG, ca = Math.cos(a), sa = Math.sin(a);
  /* forward motion: about 60 % of the speed of advance, scaled by local wind strength */
  const k = 0.6 * v / PR.vmax * st.spd, h = st.hd * DEG;
  const u = v * (ca * tx + sa * nx) + k * Math.sin(h), w = v * (ca * ty + sa * ny) + k * Math.cos(h);
  return { spd: Math.hypot(u, w), from: n360(Math.atan2(u, w) / DEG + 180), r };
}
/* strongest 10-min wind anywhere in the storm */
const vmx = () => PR.vmax + 0.6 * S.st.spd;

/* outermost radius of k-kt wind along bearing b, including the forward-motion asymmetry */
function rKt(k, b) {
  const st = S.st, f = r => wind(st.x + r * Math.sin(b * DEG), st.y + r * Math.cos(b * DEG)).spd;
  let lo = st.rmax, hi = 1500;
  if (f(lo) < k) return 0;
  if (f(hi) >= k) return hi;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (f(m) >= k) lo = m; else hi = m; }
  return lo;
}
/* warning-style radii: largest extent in the NE, SE, SW and NW quadrants */
function radii(k) {
  return [0, 90, 180, 270].map(q => { let m = 0; for (let b = q + 5; b < q + 90; b += 10) m = Math.max(m, rKt(k, b)); return m; });
}

function advance(st, t, dt) {
  const N = S.hemi === 'N';
  /* Recurvature: storms slow while turning, then accelerate (often to 20–25 kt) once heading poleward
     and east (Admiralty Manual of Navigation; Reeds Maritime Meteorology). */
  if (st.recurve && t >= st.recAt) {
    const tg = N ? 45 : 135, rem = N ? n360(tg - st.hd) : n360(st.hd - tg), turn = rem > 0.5 && rem < 200;
    if (turn) { const k = Math.min(rem, 3 * dt); st.hd = n360(st.hd + (N ? k : -k)); }
    st.spd += ((turn ? 0.8 * st.base : Math.min(28, 2 * st.base)) - st.spd) * Math.min(1, 0.1 * dt);
  } else st.spd = st.base;
  st.x += st.spd * Math.sin(st.hd * DEG) * dt;
  st.y += st.spd * Math.cos(st.hd * DEG) * dt;
}
/* storm positions for the next 72 h, one per hour */
function forecast() {
  const s = S.st, c = { x: s.x, y: s.y, hd: s.hd, spd: s.spd, base: s.base, recurve: s.recurve, recAt: s.recAt }, out = [];
  let t = S.t;
  for (let i = 1; i <= 72; i++) {
    for (let j = 0; j < 4; j++) { advance(c, t, 0.25); t += 0.25; }
    out.push({ x: c.x, y: c.y });
  }
  return out;
}

/* forecast danger area: 34-kt radius plus the track-error allowance of the 1-2-3 rule */
function daBuf(h) { const a = [0, ...DA_RULE], i = Math.min(2, Math.floor(h / 24)); return a[i] + (a[i + 1] - a[i]) * (h - 24 * i) / 24; }
function dangerPts(fc) {
  const r0 = Math.max(...radii(34));
  if (!r0) return null;
  const P = [{ h: 0, x: S.st.x, y: S.st.y, r: r0 }];
  for (let h = 1; h <= 72; h++) P.push({ h, x: fc[h - 1].x, y: fc[h - 1].y, r: r0 + daBuf(h) });
  return P;
}
/* hours until the ship, on its present course and speed, is inside the danger area (0 = now, null = clear for 72 h) */
function dangerEntry() {
  const P = dangerPts(forecast());
  if (!P) return null;
  const sh = S.sh, vx = sh.eff * Math.sin(sh.c * DEG), vy = sh.eff * Math.cos(sh.c * DEG);
  for (const p of P) if (Math.hypot(sh.x + vx * p.h - p.x, sh.y + vy * p.h - p.y) < p.r) return { h: p.h };
  return { h: null };
}

/* ---------- ship and time ---------- */

/* heavy-weather speed loss: up to 70 %, worst with wind and sea ahead */
function shipStep(dt) {
  const sh = S.sh, w = wind(sh.x, sh.y), head = (1 + Math.cos(dA(w.from, sh.c) * DEG)) / 2;
  const loss = clamp((w.spd - 25) / 70, 0, 0.7) * (0.4 + 0.6 * head);
  sh.eff = sh.v * (1 - loss);
  sh.x += sh.eff * Math.sin(sh.c * DEG) * dt;
  sh.y += sh.eff * Math.cos(sh.c * DEG) * dt;
}
/* continuous instrument traces, every 15 min */
function sample(force) {
  const q = Math.floor(S.t * 4 + 1e-6);
  if (!force && q === S.q) return;
  S.q = q;
  const w = wind(S.sh.x, S.sh.y);
  S.baro.push({ t: S.t, p: pres(w.r) + diur(S.t), d: w.from });
  if (S.baro.length > 900) S.baro.shift();
  S.sh.trail.push([S.sh.x, S.sh.y]);
  if (S.sh.trail.length > 900) S.sh.trail.shift();
  if (force || q % 4 === 0) { S.st.trail.push([S.st.x, S.st.y]); if (S.st.trail.length > 300) S.st.trail.shift(); }
}
const windLevel = k => k >= 64 ? 3 : k >= 48 ? 2 : k >= 34 ? 1 : 0;
function simulate(hours) {
  let left = hours;
  while (left > 1e-9) {
    const dt = Math.min(0.05, left), sh = S.sh;
    left -= dt;
    if (S.rule) sh.c = n360(wind(sh.x, sh.y).from - REL[S.hemi][S.rule]);
    advance(S.st, S.t, dt);
    shipStep(dt);
    S.t += dt;
    sample(false);
    const w = wind(sh.x, sh.y);
    S.minR = Math.min(S.minR, w.r);
    S.maxW = Math.max(S.maxW, w.spd);
    const lv = windLevel(w.spd);
    if (lv > S.lvl) emit('wind', lv);
    S.lvl = lv;
    if (w.r < 1.3 * S.st.rmax && !S.eye) { S.eye = true; emit('eyewall'); }
    else if (w.r > 2 * S.st.rmax) S.eye = false;
    if (S.auto && S.t - S.lastAuto >= S.autoInt - 1e-6) measure(true);
  }
}

/* swell comes from the direction of the centre; confused close in, absent beyond ~1000 nm */
function swellNow() {
  const sh = S.sh, dx = S.st.x - sh.x, dy = S.st.y - sh.y, d = Math.hypot(dx, dy);
  return d < 2 * S.st.rmax || d > SWELL_MAX ? null : n360(Math.atan2(dx, dy) / DEG);
}
/* one logged observation: barometer, true wind and swell, with optional reading errors */
function measure(auto) {
  const sh = S.sh, w = wind(sh.x, sh.y), z = S.noise, sw = swellNow();
  const m = {
    t: S.t, x: sh.x, y: sh.y,
    p: pres(w.r) + diur(S.t) + (z ? gauss() * 0.15 : 0),
    from: n360(w.from + (z ? gauss() * 1.5 : 0)),
    kt: Math.max(0, w.spd * (1 + (z ? gauss() * 0.04 : 0))),
    sw: sw == null ? null : n360(sw + (z ? gauss() * 8 : 0))
  };
  S.log.push(m);
  if (S.log.length > 500) S.log.shift();
  if (auto) S.lastAuto = S.t;
  emit('obs', { m, auto: !!auto });
  return m;
}

/* ---------- ground truth and analysis ---------- */

/* where the ship really is relative to the storm */
function truth() {
  const st = S.st, sh = S.sh, dx = sh.x - st.x, dy = sh.y - st.y, h = st.hd * DEG;
  const along = dx * Math.sin(h) + dy * Math.cos(h), cross = dx * Math.cos(h) - dy * Math.sin(h);
  const dist = Math.hypot(dx, dy), brg = n360(Math.atan2(-dx, -dy) / DEG);
  const right = cross > 0, danger = S.hemi === 'N' ? right : !right, front = along > 0;
  const onPath = Math.abs(cross) < Math.max(15, 0.12 * Math.abs(along));
  const vr = { x: sh.eff * Math.sin(sh.c * DEG) - st.spd * Math.sin(h), y: sh.eff * Math.cos(sh.c * DEG) - st.spd * Math.cos(h) };
  const v2 = vr.x ** 2 + vr.y ** 2;
  const tc = v2 > 1e-6 ? Math.max(0, -(dx * vr.x + dy * vr.y) / v2) : 0;
  const cpa = Math.hypot(dx + vr.x * tc, dy + vr.y * tc);
  return { along, cross, dist, brg, right, danger, front, onPath, cpa, tc, zone: onPath ? (front ? 'ahead' : 'behind') : (danger ? 'danger' : 'nav') };
}

/* The textbook diagnosis from the last 3 h of logged observations:
   veering or backing gives the semicircle; a steady wind with a falling or rising barometer puts the ship in the path. */
function analyze() {
  const L = S.log;
  if (!L.length) return null;
  const last = L[L.length - 1];
  const win = L.filter(m => last.t - m.t <= 3.001), span = last.t - win[0].t;
  if (win.length < 2 || span < 0.9) return { short: true, last, win };
  const u = [win[0].from];
  for (let i = 1; i < win.length; i++) u.push(u[i - 1] + dA(win[i].from, win[i - 1].from));
  const pc = win.map(m => m.p - diur(m.t)), n = win.length, mt = win.reduce((s, m) => s + m.t, 0) / n;
  const slope = ys => {
    const my = ys.reduce((s, y) => s + y, 0) / n;
    let a = 0, b = 0;
    win.forEach((m, i) => { a += (m.t - mt) * (ys[i] - my); b += (m.t - mt) ** 2; });
    return b ? a / b : 0;
  };
  const dCh = slope(u) * span, pCh = slope(pc) * span, N = S.hemi === 'N';
  const moved = Math.hypot(last.x - win[0].x, last.y - win[0].y);
  const shift = dCh >= 5 ? 'veer' : dCh <= -5 ? 'back' : 'steady';
  const ptr = pCh <= -0.6 ? 'fall' : pCh >= 0.6 ? 'rise' : 'flat';
  const zone = shift === 'veer' ? (N ? 'danger' : 'nav') : shift === 'back' ? (N ? 'nav' : 'danger') : ptr === 'fall' ? 'ahead' : ptr === 'rise' ? 'behind' : 'unknown';
  return { last, win, span, dCh, pCh, rate: pCh / span, shift, ptr, zone, moved, n };
}

/* Buys Ballot: facing the wind, the centre is about 12 points to the right (NH) when the barometer starts
   to fall, 10 points after a 10 hPa fall and 8 points after 20 hPa (Meteorology for Mariners; Reeds, ch. 17). */
const bbAng = fall => 135 - 22.5 * clamp(fall, 0, 20) / 10;
/* hPa below normal, corrected for diurnal variation */
const fallOf = m => Math.max(0, PN - (m.p - diur(m.t)));
function centreEst(m) { const a = bbAng(fallOf(m)); return { a, c: n360(m.from + (S.hemi === 'N' ? 1 : -1) * a) }; }
const phaseOf = rate => PHASES.find(p => rate <= p[0]) || null;

/* avoiding action for an analysis result: relative wind to hold, the course that gives it now,
   and whether the NP100 trigger (5 hPa fall, or force 6 with a 3 hPa fall) has been reached */
function advice(a) {
  if (!a || a.short || a.zone === 'unknown') return null;
  const rel = REL[S.hemi][a.zone], fall = fallOf(a.last);
  return {
    zone: a.zone, rel: rel == null ? null : rel,
    course: rel != null ? n360(a.last.from - rel) : n360(centreEst(a.last).c + 180),
    act: fall >= 5 || (bft(a.last.kt) >= 6 && fall >= 3),
    keep: a.zone === 'danger' || a.zone === 'nav'
  };
}

/* regional class key for the strongest 10-min wind: Hong Kong Observatory (N), Australian BoM (S) */
function classKey() {
  const v = vmx();
  if (S.hemi === 'N') return v < 34 ? 'td' : v < 48 ? 'ts' : v < 64 ? 'sts' : v < 81 ? 'ty' : v < 100 ? 'sty' : 'supty';
  return v < 34 ? 'low' : v < 48 ? 'au1' : v < 64 ? 'au2' : v < 86 ? 'au3' : v < 108 ? 'au4' : 'au5';
}
/* Saffir–Simpson category of the 1-min wind (0 below hurricane force) */
function saffir() { const v = vmx() / 0.93; return v < 64 ? 0 : [83, 96, 113, 137, 1e9].findIndex(x => v < x) + 1; }

/* ---------- scenarios ---------- */

/* Build a fresh state from a Northern Hemisphere spec, mirrored when hemi is 'S'.
   carry: settings to keep from the previous state. pre: hours to run before handing over. */
function load(spec, hemi, carry, pre) {
  S = fresh();
  if (carry) for (const k of ['diurnal', 'noise', 'auto', 'autoInt']) if (k in carry) S[k] = carry[k];
  S.hemi = hemi; S.scen = spec.id;
  const N = hemi === 'N', h = spec.st.hd * DEG, a = spec.sh.a, c = spec.sh.c;
  const x = a * Math.sin(h) + c * Math.cos(h), y = a * Math.cos(h) - c * Math.sin(h);
  Object.assign(S.st, { hd: N ? spec.st.hd : n360(180 - spec.st.hd), base: spec.st.base, spd: spec.st.base, pc: spec.st.pc, rmax: spec.st.rmax, recurve: !!spec.st.recurve, recAt: spec.st.recAt || 12 });
  Object.assign(S.sh, { x, y: N ? y : -y, c: N ? spec.sh.crs : n360(180 - spec.sh.crs), v: spec.sh.v, eff: spec.sh.v });
  refresh();
  quiet = true;
  sample(true);
  const w = wind(S.sh.x, S.sh.y);
  S.lvl = windLevel(w.spd); S.minR = w.r; S.maxW = w.spd;
  measure(true);
  if (pre) simulate(pre);
  quiet = false;
  return S;
}
function loadScenario(id, hemi, carry, pre) {
  const spec = SCN.find(s => s.id === id) || SCN[0];
  return load(spec, hemi, carry, pre == null ? spec.pre : pre);
}
/* a random drill: ship hove to somewhere ahead of an approaching storm */
function randomSpec() {
  const r = (a, b) => a + (b - a) * api.rng(), ri = (a, b) => Math.round(r(a, b));
  const kind = api.rng();
  /* a third each: dangerous side, navigable side, in the path */
  const c = kind < 0.34 ? r(45, 110) : kind < 0.68 ? -r(45, 110) : r(-6, 6);
  return {
    id: 'drill',
    st: { hd: ri(265, 325), base: ri(8, 15), pc: ri(935, 975), rmax: ri(16, 32) },
    sh: { a: r(120, 190), c, crs: ri(0, 359), v: 0 }
  };
}

const E = {
  DEG, KT, PN, BASE, REL, DA_RULE, PHASES, SCN, hooks,
  clamp, n360, dA, bft, gauss,
  get S() { return S; }, get PR() { return PR; },
  fresh, use, refresh, vsym, pres, rOfP, inflow, diur, wind, vmx, rKt, radii,
  advance, forecast, daBuf, dangerPts, dangerEntry, shipStep, sample, simulate, swellNow, measure,
  truth, analyze, bbAng, fallOf, centreEst, phaseOf, advice, classKey, saffir,
  load, loadScenario, randomSpec
};
Object.defineProperty(E, 'rng', { get: () => api.rng, set: f => { api.rng = f; } });

if (typeof module !== 'undefined' && module.exports) module.exports = E;
else (root.TRS = root.TRS || {}).engine = E;
})(typeof self !== 'undefined' ? self : this);
