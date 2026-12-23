/* Everything printed on the chart about the storm itself. Wind is tinted the way a chart tints shoal
   water: white is safe, and the deeper the blue the less you want to be there. */

import { RAD, clamp } from '../model/angles.js';
import { dangerArea, field } from '../model/storm.js';
import { t } from '../i18n/index.js';
import { FONT, arrow, circle, cyclone, feathers, line, polar, text } from './pen.js';

export const LEVELS = [34, 48, 64, 90];

let areas = null, areasKey = '';
function windAreas(storm) {
  const key = [storm.hemi, storm.pc, storm.rmax, storm.heading.toFixed(0), storm.speed.toFixed(1)].join();
  if (key !== areasKey) { areasKey = key; const f = field(storm); areas = LEVELS.map(kt => f.area(kt)); }
  return areas;
}

export function drawWindAreas(c, storm, alpha) {
  const { g, k, ink } = c, X = c.X(storm.x), Y = c.Y(storm.y), ring = pts => pts.forEach((p, i) => i ? g.lineTo(X + p[0] * k, Y - p[1] * k) : g.moveTo(X + p[0] * k, Y - p[1] * k));
  windAreas(storm).forEach((a, i) => {
    if (!a) return;
    g.save(); g.globalAlpha = alpha;
    g.beginPath(); ring(a.outer); g.closePath(); ring(a.inner); g.closePath();
    g.fillStyle = ink.shoal[i]; g.fill('evenodd');
    g.beginPath(); ring(a.outer); g.closePath(); g.strokeStyle = ink.water; g.lineWidth = 0.8; g.stroke();
    g.restore();
  });
}
export function labelWindAreas(c, storm, alpha) {
  const { g, k, ink } = c, X = c.X(storm.x), Y = c.Y(storm.y), side = storm.hemi === 'N' ? 1 : -1;
  let last = 1e9;
  windAreas(storm).forEach((a, i) => {
    if (!a) return;
    const n = a.outer.length, p = a.outer[Math.round(((storm.heading + side * 128 + 360) % 360) / 360 * n) % n], r = Math.hypot(...p) * k;
    if (r < 26 || last - r < 22) return;
    last = r;
    text(g, LEVELS[i] + ' kt', X + p[0] * k, Y - p[1] * k, { font: FONT.sloping, color: ink.ink, halo: ink.shoal[Math.max(0, i - 1)], align: 'center', alpha });
  });
}

export function drawIsobars(c, storm, alpha, labels = true) {
  const { g, k, ink } = c, f = field(storm), X = c.X(storm.x), Y = c.Y(storm.y);
  let last = 1e9;
  g.save();
  for (let p = 1008; p > storm.pc + 0.5; p -= 4) {
    const r = f.isobar(p) * k;
    if (r < 6) continue;
    g.globalAlpha = alpha * (p % 20 ? 0.4 : 0.8); g.strokeStyle = ink.ink; g.lineWidth = p % 20 ? 0.8 : 1.2;
    circle(g, X, Y, r); g.stroke();
    if (labels && last - r > 22) { last = r; text(g, String(p), ...polar(X, Y, storm.heading + (storm.hemi === 'N' ? 205 : 155), r), { font: FONT.sloping, color: ink.ink, halo: ink.paper, align: 'center', alpha }); }
  }
  g.restore();
}

export function drawZones(c, storm) {
  const { g, k, ink } = c, X = c.X(storm.x), Y = c.Y(storm.y), h = storm.heading, side = storm.hemi === 'N' ? 1 : -1;
  const r34 = Math.max(...field(storm).radii(34)), R = clamp(r34 ? r34 * 1.12 : storm.rmax * 5, 120, 700) * k;
  const sector = (from, to) => { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, (from - 90) * RAD, (to - 90) * RAD); g.closePath(); };
  const semi = side > 0 ? h : h + 180, quarter = side > 0 ? h : h - 90;
  g.save();
  sector(semi + 180, semi + 360); g.fillStyle = ink.green; g.globalAlpha = 0.1; g.fill();
  /* the dangerous semicircle is hatched, its leading quadrant twice as closely */
  const hatch = (from, to, gap, alpha) => {
    g.save(); sector(from, to); g.clip(); g.globalAlpha = alpha; g.strokeStyle = ink.magenta; g.lineWidth = 1;
    const reach = Math.min(R, 2 * Math.max(c.W, c.H));
    for (let d = -2 * reach; d < 2 * reach; d += gap) { g.beginPath(); g.moveTo(X + d - reach, Y - reach); g.lineTo(X + d + reach, Y + reach); g.stroke(); }
    g.restore();
  };
  hatch(semi, semi + 180, 14, 0.4); hatch(quarter, quarter + 90, 14, 0.4);
  g.globalAlpha = 0.9; g.strokeStyle = ink.magenta; g.lineWidth = 1.2; circle(g, X, Y, R); g.stroke();
  g.setLineDash([10, 5, 2, 5]); line(g, [polar(X, Y, h, R), polar(X, Y, h + 180, R)]); g.stroke();
  line(g, [[X, Y], polar(X, Y, h + side * 90, R)]); g.stroke();
  g.restore();
  const name = (key, b, f) => text(g, t(key), ...polar(X, Y, b, R * f), { font: FONT.name, color: key === 'map.nav' ? ink.green : ink.magenta, halo: ink.paper, align: 'center', within: c.W });
  if (R > 90) name('map.quadrant', h + side * 45, 0.78);
  if (R > 130) { name('map.danger', h + side * 135, 0.8); name('map.nav', h - side * 112, 0.72); }
}

export function drawTrack(c, past, storm, ahead) {
  const { g, ink } = c, at = p => [c.X(p.x), c.Y(p.y)], here = at(storm);
  g.save();
  g.strokeStyle = g.fillStyle = ink.magenta; g.lineWidth = 2;
  if (past.length) { line(g, [...past.map(at), here]); g.stroke(); }
  if (ahead) {
    g.setLineDash([9, 6]); line(g, ahead.map(at)); g.stroke(); g.setLineDash([]);
    for (const h of [12, 24, 48, 72]) {
      const [x, y] = at(ahead[h]);
      circle(g, x, y, 3.5); g.fill();
      text(g, '+' + h + ' ' + t('unit.h'), x + 8, y, { font: FONT.sloping, color: ink.magenta, halo: ink.paper });
    }
  }
  g.restore();
}

/** The 1-2-3 rule area, bounded like a restricted area on a chart: dashes with a tick on the inside. */
export function drawDangerArea(c, storm, ahead) {
  const circles = dangerArea(storm, ahead);
  if (!circles) return;
  const { g, k, ink } = c, sides = [[], []];
  circles.forEach((p, i) => {
    const a = circles[Math.max(0, i - 1)], b = circles[Math.min(circles.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, run = Math.hypot(dx, dy) || 1e-6, slip = clamp((b.r - a.r) / run, -1, 1), wide = Math.sqrt(1 - slip * slip);
    [1, -1].forEach((s, j) => {
      const q = [p.x + p.r * (-slip * dx + s * wide * dy) / run, p.y + p.r * (-slip * dy - s * wide * dx) / run];
      if (!circles.some(o => Math.hypot(o.x - q[0], o.y - q[1]) < o.r - 1.5)) sides[j].push(q);
    });
  });
  const cap = (p, from, to) => {
    const a0 = Math.atan2(from[1] - p.y, from[0] - p.x); let turn = Math.atan2(to[1] - p.y, to[0] - p.x) - a0;
    while (turn <= 0) turn += 2 * Math.PI;
    return Array.from({ length: 23 }, (_, i) => { const a = a0 + turn * (i + 1) / 24; return [p.x + p.r * Math.cos(a), p.y + p.r * Math.sin(a)]; });
  };
  const last = circles[circles.length - 1], first = circles[0];
  let ring;
  if (sides[0].length < 2 || sides[1].length < 2) ring = Array.from({ length: 72 }, (_, i) => [last.x + last.r * Math.cos(i * 5 * RAD), last.y + last.r * Math.sin(i * 5 * RAD)]);
  else ring = [...sides[0], ...cap(last, sides[0].at(-1), sides[1].at(-1)), ...sides[1].reverse(), ...cap(first, sides[1].at(-1), sides[0][0])];
  const pts = ring.map(p => [c.X(p[0]), c.Y(p[1])]);
  pts.push(pts[0]);
  g.save();
  line(g, pts, true); g.fillStyle = ink.magenta; g.globalAlpha = 0.06; g.fill();
  g.globalAlpha = 1; g.strokeStyle = ink.magenta; g.lineWidth = 1.5;
  const pitch = 18, dash = 11;
  let walked = 0, next = 0;
  g.beginPath();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], len = Math.hypot(x1 - x0, y1 - y0) || 1e-6, ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    for (; next < walked + len; next += pitch) {
      const d = next - walked, x = x0 + ux * d, y = y0 + uy * d;
      if (x < -20 || y < -20 || x > c.W + 20 || y > c.H + 20) continue;
      g.moveTo(x - ux * dash / 2, y - uy * dash / 2); g.lineTo(x + ux * dash / 2, y + uy * dash / 2);
      g.moveTo(x, y); g.lineTo(x + uy * 6, y - ux * 6);
    }
    walked += len;
  }
  g.stroke();
  g.restore();
  /* the name goes beside the track, on whichever forecast hour is on the sheet and clear of its title */
  const spots = [30, 24, 18, 36, 48, 12].flatMap(h => [1, -1].map(s => { const p = circles[h], q = polar(c.X(p.x), c.Y(p.y), storm.heading + 90 * s, p.r * k * 0.55); return q; }));
  const spot = spots.find(([x, y]) => x > 110 && x < c.W - 130 && y > (x < 400 ? 170 : 60) && y < c.H - 60) || spots[0];
  text(g, t('map.area'), ...spot, { font: FONT.name, color: ink.magenta, halo: ink.paper, align: 'center', within: c.W });
}

export function drawStorm(c, storm) {
  const { g, k, ink } = c, X = c.X(storm.x), Y = c.Y(storm.y);
  if (storm.rmax * k > 9) { g.save(); g.setLineDash([3, 4]); g.strokeStyle = ink.magenta; g.lineWidth = 1; circle(g, X, Y, storm.rmax * k); g.stroke(); g.restore(); }
  cyclone(g, X, Y, 6, storm.hemi, { color: ink.paper, width: 6.5 });
  cyclone(g, X, Y, 6, storm.hemi, { color: ink.magenta, width: 3 });
}

/** Wind barbs or arrows on a grid that stays put on the chart when it is panned. */
export function drawWindGrid(c, storm, kind) {
  const { g, k, ink } = c, f = field(storm), pitch = [10, 20, 30, 60, 120, 240].find(n => n * k >= 46) || 240;
  const x0 = Math.ceil(c.wx(0) / pitch) * pitch, x1 = c.wx(c.W), y0 = Math.ceil(c.wy(c.H) / pitch) * pitch, y1 = c.wy(0);
  for (let y = y0; y <= y1; y += pitch) for (let x = x0; x <= x1; x += pitch) {
    const w = f.wind(x, y), X = c.X(x), Y = c.Y(y);
    if (w.kt < 8) continue;
    if (kind === 'barbs') {
      const end = polar(X, Y, w.from, 22);
      g.save(); g.strokeStyle = ink.ink; g.lineWidth = 1.3; line(g, [[X, Y], end]); g.stroke(); g.restore();
      feathers(g, ...end, w.from, w.kt, storm.hemi, { size: 9, color: ink.ink });
    } else {
      const len = 8 + Math.min(w.kt, 80) / 80 * 16;
      arrow(g, ...polar(X, Y, w.from + 180, len / 2), w.from, len, { color: ink.ink, head: 5, width: w.kt >= 48 ? 2 : 1.3, alpha: 0.35 + 0.5 * Math.min(w.kt, 64) / 64 });
    }
  }
}

/** Ink streaks carried by the wind, on a canvas of their own that slowly fades. */
export function createFlow() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  let grains = [], seen = '';
  return function step(c, storm, alpha) {
    const view = [c.W, c.H, c.d, c.cam.x.toFixed(2), c.cam.y.toFixed(2), c.k.toFixed(4)].join();
    if (view !== seen) {
      seen = view; canvas.width = c.W * c.d; canvas.height = c.H * c.d; g.setTransform(c.d, 0, 0, c.d, 0, 0);
      grains = Array.from({ length: Math.min(900, Math.round(c.W * c.H / 900)) }, () => ({ x: Math.random() * c.W, y: Math.random() * c.H, age: Math.random() * 90 }));
    }
    const f = field(storm);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = 'rgba(0,0,0,.945)'; g.fillRect(0, 0, c.W, c.H);
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = c.ink.ink; g.lineCap = 'round';
    for (const [lo, hi, a, width] of [[10, 34, 0.35, 0.9], [34, 64, 0.62, 1.2], [64, 999, 0.9, 1.5]]) {
      g.globalAlpha = a; g.lineWidth = width; g.beginPath();
      for (const p of grains) {
        if (p.kt === undefined) p.kt = f.wind(c.wx(p.x), c.wy(p.y)).kt;
        if (p.kt < lo || p.kt >= hi) continue;
        const w = f.wind(c.wx(p.x), c.wy(p.y)), v = 0.35 + w.kt / 42, nx = p.x - v * Math.sin(w.from * RAD), ny = p.y + v * Math.cos(w.from * RAD);
        g.moveTo(p.x, p.y); g.lineTo(nx, ny); p.x = nx; p.y = ny; p.next = w.kt;
      }
      g.stroke();
    }
    for (const p of grains) {
      p.kt = p.next === undefined ? undefined : p.next; p.next = undefined;
      if (++p.age > 90 || p.kt === undefined) { p.x = Math.random() * c.W; p.y = Math.random() * c.H; p.age = Math.random() * 30; p.kt = undefined; }
    }
    c.g.save(); c.g.globalAlpha = alpha; c.g.drawImage(canvas, 0, 0, c.W, c.H); c.g.restore();
  };
}
