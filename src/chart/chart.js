/* The chart: camera, graduated border, layers in printing order, and dragging. It draws whatever view it
   is given and never looks at the storm itself, so a hidden storm cannot leak onto the sheet.

   view = { hemi, t, ship, series, now, sweep, swell, fixes, errors, trail,
            storm (null while hidden), alpha, past, ahead, layers, outcomes,
            card: { x, y, held } | null, check, obs } */

import { clamp } from '../model/angles.js';
import { RIM } from '../model/card.js';
import { ORIGIN } from '../model/sheet.js';
import { drawCard, drawCardAtShip } from './card-layer.js';
import { FONT, fit, inks, line, text } from './pen.js';
import { drawFixes, drawOutcomes, drawRose, drawShip, drawTrail } from './ship-layer.js';
import { createFlow, drawDangerArea, drawIsobars, drawStorm, drawTrack, drawWindAreas, drawWindGrid, drawZones, labelWindAreas } from './storm-layer.js';

const pad = n => String(n).padStart(2, '0');

export function createChart(canvas, on) {
  const cam = { x: 0, y: 0, k: 1 }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let c = null, ink = null, view = null, goal = null, asked = false, flow = createFlow();

  const wx = px => (px - c.W / 2) / cam.k + cam.x, wy = py => (c.H / 2 - py) / cam.k + cam.y;
  function measure() {
    const f = fit(canvas);
    if (!f) { c = null; return false; }
    ink = ink || inks();
    c = { ...f, cam, ink, small: f.W < 560, view, X: x => (x - cam.x) * cam.k + f.W / 2, Y: y => f.H / 2 - (y - cam.y) * cam.k, wx, wy, get k() { return cam.k; } };
    return true;
  }
  const limits = () => [Math.min(c.W, c.H) / 2600, Math.min(c.W, c.H) / 60];

  function ask() { if (!asked) { asked = true; requestAnimationFrame(frame); } }
  function frame() {
    asked = false;
    if (!view || !measure()) return;
    if (goal) {
      const k = calm.matches || goal.now ? 1 : 0.16;
      cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; cam.k *= Math.pow(goal.k / cam.k, k);
      if (k === 1 || (Math.abs(goal.x - cam.x) * cam.k < 0.3 && Math.abs(goal.y - cam.y) * cam.k < 0.3 && Math.abs(goal.k / cam.k - 1) < 0.002)) { Object.assign(cam, { x: goal.x, y: goal.y, k: goal.k }); goal = null; }
    }
    paint();
    if (goal || (view.storm && view.layers.wind === 'flow' && !calm.matches)) ask();
  }

  function paint() {
    const { g } = c, v = view, s = v.storm, on = v.layers, a = v.alpha === undefined ? 1 : v.alpha;
    g.fillStyle = ink.paper; g.fillRect(0, 0, c.W, c.H);
    if (s && on.tints) drawWindAreas(c, s, a);
    graticule();
    if (s) {
      if (on.zones) drawZones(c, s);
      if (on.danger && v.ahead) drawDangerArea(c, s, v.ahead);
      if (on.isobars) drawIsobars(c, s, a, !v.outcomes);
      const still = on.wind === 'flow' && calm.matches;
      if (on.wind === 'flow' && !still) flow(c, s, a); else if (on.wind !== 'off') drawWindGrid(c, s, still ? 'arrows' : on.wind);
      if (on.tints) labelWindAreas(c, s, a);
      if (on.track) drawTrack(c, v.past || [], s, v.ahead);
    }
    if (v.outcomes) drawOutcomes(c, v.outcomes); else if (v.trail) drawTrail(c, v.trail, { color: ink.ink, dash: [1, 4], width: 1.8, alpha: 0.7 });
    if (s) drawStorm(c, s);
    if (v.card) drawCard(c, v.card, v.hemi, v.ship);
    drawFixes(c, v.fixes, v.errors);
    if (v.rose !== false) drawRose(c, v.ship, v.series, v.now, v);
    if (v.card && v.check) drawCardAtShip(c, v.check, v.obs);
    drawShip(c, v.ship);
    border();
  }

  /* ---------- graticule and border ---------- */

  function scales() {
    const o = ORIGIN[view.hemi], cl = Math.cos(o.lat * Math.PI / 180), wide = c.W / cam.k / 60;
    const [step, minor] = [[10, 60], [5, 60], [2, 30], [1, 10], [0.5, 5], [0.25, 5]].find(([d]) => wide / d >= 3.4) || [0.25, 5];
    return { step, minor: minor / 60, lat: d => c.Y((d - o.lat) * 60), lon: d => c.X((d - o.lon) * 60 * cl), latAt: py => o.lat + wy(py) / 60, lonAt: px => o.lon + wx(px) / (60 * cl) };
  }
  const ticks = (lo, hi, step) => { const out = []; for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(i); return out; };
  const M = () => c.small ? 15 : 22;

  function graticule() {
    const { g, W, H } = c, s = scales();
    g.save(); g.strokeStyle = ink.ink; g.globalAlpha = 0.3; g.lineWidth = 0.7;
    for (const i of ticks(s.latAt(H), s.latAt(0), s.step)) { const y = Math.round(s.lat(i * s.step)) + 0.5; line(g, [[0, y], [W, y]]); g.stroke(); }
    for (const i of ticks(s.lonAt(0), s.lonAt(W), s.step)) { const x = Math.round(s.lon(i * s.step)) + 0.5; line(g, [[x, 0], [x, H]]); g.stroke(); }
    g.restore();
  }
  const degrees = (v, plus, minus) => { const a = Math.abs(v) + 1e-9, d = Math.floor(a), m = Math.round((a - d) * 60); return d + '°' + (m ? pad(m) + '′' : '') + (v >= 0 ? plus : minus); };

  /* The black and white ladder of a chart's border. One minute of latitude is one nautical mile, so the
     side borders are also the scale of distance. */
  function border() {
    const { g, W, H } = c, s = scales(), m = M(), bar = 5;
    g.save();
    g.fillStyle = ink.paper;
    g.fillRect(0, 0, W, m); g.fillRect(0, H - m, W, m); g.fillRect(0, 0, m, H); g.fillRect(W - m, 0, m, H);
    g.strokeStyle = ink.ink; g.lineWidth = 1; g.strokeRect(m - 0.5, m - 0.5, W - 2 * m + 1, H - 2 * m + 1); g.strokeRect(m - bar - 0.5, m - bar - 0.5, W - 2 * (m - bar) + 1, H - 2 * (m - bar) + 1);
    g.fillStyle = ink.ink;
    const rung = (a, b, lo, hi, put) => { const p = clamp(Math.min(a, b), lo, hi), q = clamp(Math.max(a, b), lo, hi); if (q > p) put(p, q - p); };
    for (const i of ticks(s.latAt(H - m) - s.minor, s.latAt(m), s.minor)) if (i % 2 === 0) rung(s.lat(i * s.minor), s.lat((i + 1) * s.minor), m, H - m, (y, h) => { g.fillRect(m - bar, y, bar, h); g.fillRect(W - m, y, bar, h); });
    for (const i of ticks(s.lonAt(m) - s.minor, s.lonAt(W - m), s.minor)) if (i % 2 === 0) rung(s.lon(i * s.minor), s.lon((i + 1) * s.minor), m, W - m, (x, w) => { g.fillRect(x, m - bar, w, bar); g.fillRect(x, H - m, w, bar); });
    g.restore();
    const small = { font: FONT.small, color: ink.ink, align: 'center' }, mid = (m - bar) / 2 + 0.5;
    for (const i of ticks(s.lonAt(m), s.lonAt(W - m), s.step)) { const x = s.lon(i * s.step); if (x > m + 24 && x < W - m - 24) { text(g, degrees(i * s.step, 'E', 'W'), x, H - mid, small); if (!c.small) text(g, degrees(i * s.step, 'E', 'W'), x, mid, small); } }
    for (const i of ticks(s.latAt(H - m), s.latAt(m), s.step)) {
      const y = s.lat(i * s.step);
      if (y < m + 24 || y > H - m - 24) continue;
      for (const x of c.small ? [mid] : [mid, W - mid]) { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); text(g, degrees(i * s.step, 'N', 'S'), 0, 0, small); g.restore(); }
    }
  }

  /* ---------- camera ---------- */

  function look(points, { margin = 60, now = false, least = 200 } = {}) {
    if (!measure()) { requestAnimationFrame(() => { if (canvas.getBoundingClientRect().width) look(points, { margin, now, least }); }); return; }
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), room = 2 * M();
    const k = Math.min((c.W - room) / Math.max(least, x1 - x0 + 2 * margin), (c.H - room) / Math.max(least, y1 - y0 + 2 * margin));
    goal = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: clamp(k, ...limits()), now };
    ask();
  }
  function zoomAt(px, py, factor) {
    if (!c) return;
    const x = wx(px), y = wy(py);
    goal = null;
    cam.k = clamp(cam.k * factor, ...limits());
    cam.x = x - (px - c.W / 2) / cam.k; cam.y = y + (py - c.H / 2) / cam.k;
    on.moved && on.moved();
    ask();
  }

  /* ---------- pointer ---------- */

  const down = new Map();
  let drag = null, pinch = null;
  const grab = (px, py) => {
    const v = view, far = (x, y) => Math.hypot(px - c.X(x), py - c.Y(y));
    if (v.moveable && far(v.ship.x, v.ship.y) < 26) return { what: 'ship', x: v.ship.x, y: v.ship.y };
    if (v.moveable && v.storm && far(v.storm.x, v.storm.y) < 28) return { what: 'storm', x: v.storm.x, y: v.storm.y };
    if (v.card && far(v.card.x, v.card.y) < RIM * cam.k + 8) return { what: 'card', x: v.card.x, y: v.card.y };
    return { what: 'chart', x: cam.x, y: cam.y };
  };
  canvas.addEventListener('pointerdown', e => {
    if (!c) return;
    canvas.setPointerCapture(e.pointerId);
    down.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (down.size === 2) {
      const [a, b] = [...down.values()];
      if (drag && drag.what === 'card') on.card(drag.x, drag.y, 'end');
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 }; drag = null;
      return;
    }
    drag = { ...grab(e.offsetX, e.offsetY), px: e.offsetX, py: e.offsetY };
    if (drag.what === 'chart') goal = null;
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', e => {
    if (!c) return;
    if (!down.has(e.pointerId)) { if (e.pointerType === 'mouse') canvas.style.cursor = grab(e.offsetX, e.offsetY).what === 'chart' ? 'default' : 'grab'; return; }
    down.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pinch && down.size === 2) {
      const [a, b] = [...down.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch.d); pinch.d = d;
      return;
    }
    if (!drag) return;
    const dx = (e.offsetX - drag.px) / cam.k, dy = (drag.py - e.offsetY) / cam.k;
    if (drag.what === 'chart') { cam.x = drag.x - dx; cam.y = drag.y - dy; if (Math.hypot(dx, dy) * cam.k > 4) on.moved && on.moved(); ask(); }
    else { drag.moved = true; on[drag.what](drag.x + dx, drag.y + dy, 'move'); }
  });
  const release = e => {
    if (!down.delete(e.pointerId)) return;
    if (down.size < 2) pinch = null;
    if (drag && drag.moved && drag.what !== 'chart') on[drag.what](null, null, 'end');
    if (!down.size) { drag = null; canvas.style.cursor = ''; }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  new ResizeObserver(() => { on.resized && on.resized(); ask(); }).observe(canvas);

  return {
    show(v) { view = v; ask(); },
    look,
    zoom(f) { if (c) zoomAt(c.W / 2, c.H / 2, f); },
    recolour() { ink = null; ask(); }
  };
}
