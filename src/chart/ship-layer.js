/* Own ship: her hull and course, the compass rose round her with the winds she has logged, the centres
   plotted with the card, and the tracks compared in the debrief. */

import { t } from '../i18n/index.js';
import { hourMark } from '../ui/format.js';
import { FONT, arrow, circle, feathers, line, polar, text } from './pen.js';

export const hull = (g, x, y, course, size) => {
  const s = size / 24;
  g.save(); g.translate(x, y); g.rotate(course * Math.PI / 180); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -13); g.bezierCurveTo(4, -8, 5.5, -4, 5.5, 1); g.lineTo(4.6, 11); g.lineTo(-4.6, 11); g.lineTo(-5.5, 1); g.bezierCurveTo(-5.5, -4, -4, -8, 0, -13); g.closePath();
  g.restore();
};

export function drawShip(c, ship) {
  const { g, k, ink } = c, X = c.X(ship.x), Y = c.Y(ship.y);
  g.save();
  if (ship.through > 0.1) {
    /* three hours' run, with a tick for every hour */
    const run = ship.through * k, end = polar(X, Y, ship.course, Math.max(24, run * 3));
    g.strokeStyle = ink.ink; g.lineWidth = 1.6; line(g, [[X, Y], end]); g.stroke();
    if (run > 9) for (const h of [1, 2, 3]) { const m = polar(X, Y, ship.course, run * h); line(g, [polar(...m, ship.course + 90, 4), polar(...m, ship.course - 90, 4)]); g.stroke(); }
  }
  hull(g, X, Y, ship.course, 25); g.strokeStyle = ink.paper; g.lineWidth = 4; g.stroke(); g.fillStyle = ink.ink; g.fill();
  g.restore();
}

/** Compass rose in magenta, as charts print it, with the logged winds pricked on its rim. */
export function drawRose(c, ship, series, now, { sweep, swell }) {
  const { g, ink } = c, X = c.X(ship.x), Y = c.Y(ship.y), R = c.small ? 50 : 66;
  g.save();
  g.strokeStyle = ink.magenta; g.lineWidth = 0.9; g.globalAlpha = 0.85;
  circle(g, X, Y, R); g.stroke();
  for (let b = 0; b < 360; b += 10) { line(g, [polar(X, Y, b, R), polar(X, Y, b, R - (b % 90 ? b % 30 ? 4 : 7 : 10))]); g.stroke(); }
  g.restore();
  for (const b of [0, 90, 180, 270]) text(g, String(b).padStart(3, '0'), ...polar(X, Y, b, R - 19), { font: FONT.small, color: ink.magenta, halo: ink.paper, align: 'center' });
  if (swell != null) {
    const [x, y] = polar(X, Y, swell, R + 26);
    g.save(); g.translate(x, y); g.rotate((swell + 180) * Math.PI / 180); g.strokeStyle = ink.water; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const dy of [-6, 0, 6]) { g.beginPath(); g.moveTo(-8, dy); g.quadraticCurveTo(-4, dy - 5, 0, dy); g.quadraticCurveTo(4, dy + 5, 8, dy); g.stroke(); }
    g.restore();
  }
  if (sweep) {
    const s = sweep.turn > 0 ? 1 : -1, end = sweep.last.from, start = end - sweep.turn, r = R + 8, rad = b => (b - 90) * Math.PI / 180;
    g.save(); g.strokeStyle = g.fillStyle = ink.ink; g.lineWidth = 3;
    g.beginPath(); g.arc(X, Y, r, rad(start), rad(end), s < 0); g.stroke();
    const tip = polar(X, Y, end + s * 6, r); line(g, [tip, polar(X, Y, end, r + 6), polar(X, Y, end, r - 6)], true); g.fill();
    g.restore();
  }
  g.save(); g.fillStyle = ink.ink;
  series.forEach(m => { circle(g, ...polar(X, Y, m.from, R), 3); g.fill(); });
  g.restore();
  /* the first and latest hours, so the way round can be read off */
  if (series.length > 1 && !sweep) {
    const a = series[0], b = series[series.length - 1], apart = Math.abs(((a.from - b.from + 540) % 360) - 180);
    if (apart > 6) text(g, hourMark(a.t), ...polar(X, Y, a.from, R + 14), { font: FONT.small, color: ink.soft, halo: ink.paper, align: 'center' });
  }
  if (now) {
    const from = now.from, outer = polar(X, Y, from, R + (c.small ? 14 : 20));
    arrow(g, X, Y, from, R + (c.small ? -4 : 2), { tip: 18, color: ink.ink, width: 2.2, head: 8 });
    feathers(g, ...outer, from, now.kt, c.view.hemi, { size: 11, color: ink.ink });
  }
}

/** Centres plotted with the card, each with the bearing line it came from. */
export function drawFixes(c, fixes, errors) {
  const { g, ink } = c;
  fixes.forEach((f, i) => {
    const X = c.X(f.x), Y = c.Y(f.y), last = i === fixes.length - 1;
    g.save(); g.strokeStyle = g.fillStyle = ink.ink; g.lineWidth = 1; g.globalAlpha = last ? 0.8 : 0.4;
    if (!errors) { g.setLineDash([2, 4]); line(g, [[c.X(f.ship.x), c.Y(f.ship.y)], [X, Y]]); g.stroke(); g.setLineDash([]); }
    g.globalAlpha = 1; g.lineWidth = 1.6;
    circle(g, X, Y, 6); g.fillStyle = ink.paper; g.fill(); g.stroke(); circle(g, X, Y, 1.6); g.fillStyle = ink.ink; g.fill();
    if (errors) {
      const e = errors[i], x = c.X(e.x), y = c.Y(e.y);
      g.lineWidth = 1; line(g, [[X, Y], [x, y]]); g.stroke(); g.fillStyle = ink.magenta; circle(g, x, y, 4); g.fill();
    }
    g.restore();
    text(g, hourMark(f.t), X + (i % 2 ? -10 : 10), Y - 9, { font: FONT.small, color: ink.ink, halo: ink.paper, align: i % 2 ? 'right' : 'left' });
  });
}

export function drawTrail(c, points, { dash, color, width = 1.4, alpha = 1 } = {}) {
  if (points.length < 2) return;
  const { g } = c;
  g.save(); g.strokeStyle = color; g.lineWidth = width; g.globalAlpha = alpha; if (dash) g.setLineDash(dash); g.lineJoin = 'round';
  line(g, points.map(p => [c.X(p[0]), c.Y(p[1])])); g.stroke(); g.restore();
}

export function drawOutcomes(c, { yours, book, hove, storm }) {
  const { g, ink } = c, name = (key, p, color, dy) => { const x = c.X(p[0]), left = x > c.W - 130; text(g, t(key), x + (left ? -9 : 9), c.Y(p[1]) + dy, { font: FONT.strong, color, halo: ink.paper, align: left ? 'right' : 'left' }); };
  const start = hove.track[0], end = book.track.at(-1), mine = yours.track.at(-1), same = Math.hypot((end[0] - mine[0]) * c.k, (end[1] - mine[1]) * c.k) < 24;
  drawTrail(c, storm, { color: ink.magenta, width: 2 });
  drawTrail(c, book.track, { color: ink.green, width: 2.4, dash: [8, 5] });
  drawTrail(c, yours.track, { color: ink.ink, width: 2.4 });
  g.save(); g.strokeStyle = ink.ink; g.lineWidth = 1.6; g.fillStyle = ink.paper; circle(g, c.X(start[0]), c.Y(start[1]), 5); g.fill(); g.stroke(); g.restore();
  name('trk.hove', start, ink.ink, 12);
  name('trk.book', end, ink.green, same ? 12 : 0);
  /* no need to name her where she is drawn */
  const s = c.view.ship;
  if (Math.hypot(c.X(s.x) - c.X(mine[0]), c.Y(s.y) - c.Y(mine[1])) > 80) name('trk.yours', mine, ink.ink, same ? -8 : 0);
}

