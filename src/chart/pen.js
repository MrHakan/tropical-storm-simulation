/* Drawing helpers shared by the chart and the barograph. Colours come from the CSS variables, so the
   stylesheet is the only place a palette is written down. */

import { RAD } from '../model/angles.js';

export function inks() {
  const css = getComputedStyle(document.documentElement), v = name => css.getPropertyValue('--' + name).trim();
  return {
    paper: v('paper'), land: v('land'), ink: v('ink'), soft: v('soft'), magenta: v('magenta'), green: v('green'), water: v('water'), horn: v('horn'), hornEdge: v('horn-edge'),
    shoal: [1, 2, 3, 4].map(i => v('shoal-' + i))
  };
}

/** Upright for the ship and fixed things, sloping for anything that moves with wind or water: the rule
    chart lettering follows. */
export const FONT = {
  data: '500 semi-condensed 12px Archivo, sans-serif',
  small: '500 semi-condensed 11px Archivo, sans-serif',
  strong: '600 semi-condensed 12.5px Archivo, sans-serif',
  sloping: 'italic 500 semi-condensed 12px Archivo, sans-serif',
  name: 'italic 600 15px Besley, serif'
};

/** Size a canvas to its box at device resolution. Returns null while it is hidden. */
export function fit(canvas) {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const g = canvas.getContext('2d');
  g.setTransform(d, 0, 0, d, 0, 0);
  return { g, W: r.width, H: r.height, d };
}

export function line(g, points, close) {
  g.beginPath();
  points.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  if (close) g.closePath();
}
export function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 2 * Math.PI); }
export const polar = (x, y, bearing, r) => [x + r * Math.sin(bearing * RAD), y - r * Math.cos(bearing * RAD)];

/** Text with a halo in the paper colour, so it stays legible over lines. Centred text given the width of
    the sheet as within stays inside its borders. */
export function text(g, words, x, y, { font = FONT.data, color, halo, align = 'left', alpha = 1, within } = {}) {
  g.save();
  g.setLineDash([]); g.font = font;
  if (within) { const half = g.measureText(words).width / 2 + 28; x = Math.max(half, Math.min(within - half, x)); }
   g.textAlign = align; g.textBaseline = 'middle'; g.globalAlpha = alpha;
  if (halo) { g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = halo; g.strokeText(words, x, y); }
  g.fillStyle = color; g.fillText(words, x, y);
  g.restore();
}

/** An arrow that flies with the wind, ending at (x, y) when tip is 0. */
export function arrow(g, x, y, from, length, { tip = 0, head = 6, width = 1.6, color, alpha = 1 } = {}) {
  const [x2, y2] = polar(x, y, from, tip), [x1, y1] = polar(x, y, from, tip + length);
  g.save();
  g.globalAlpha = alpha; g.strokeStyle = g.fillStyle = color; g.lineWidth = width; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(...polar(x2, y2, from, head * 0.7)); g.stroke();
  line(g, [[x2, y2], polar(x2, y2, from - 24, head * 1.35), polar(x2, y2, from + 24, head * 1.35)], true); g.fill();
  g.restore();
}

/** Feathers of a wind barb on a staff whose outer end is at (x, y): a pennant for 50 kt, a long feather
    for 10 and a short one for 5, on the low-pressure side. */
export function feathers(g, x, y, from, kt, hemi, { size = 10, color } = {}) {
  let n = Math.round(kt / 5) * 5, at = 0;
  if (n < 5) return;
  const lee = hemi === 'N' ? 1 : -1, foot = d => polar(x, y, from + 180, d), tip = (d, len) => polar(...foot(d - len * 0.35), from + 90 * lee, len);
  g.save();
  g.strokeStyle = g.fillStyle = color; g.lineWidth = 1.4; g.lineCap = 'round';
  for (; n >= 50; n -= 50, at += 8) { line(g, [foot(at), tip(at, size), foot(at + 6)], true); g.fill(); }
  for (; n >= 10; n -= 10, at += 4) { line(g, [foot(at), tip(at, size)]); g.stroke(); }
  if (n >= 5) { const d = at || 4; line(g, [foot(d), tip(d, size / 2)]); g.stroke(); }
  g.restore();
}

/** The chart symbol for a tropical cyclone, its arms trailing the way it turns. */
export function cyclone(g, x, y, r, hemi, { color, width = 3 } = {}) {
  const s = hemi === 'N' ? 1 : -1;
  g.save();
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  circle(g, x, y, r); g.stroke();
  for (const k of [0, Math.PI]) {
    const arm = [];
    for (let i = 0; i <= 12; i++) { const a = k + s * i / 12 * 1.9, q = r + i / 12 * r * 2; arm.push([x + q * Math.cos(a), y + q * Math.sin(a)]); }
    line(g, arm); g.stroke();
  }
  g.restore();
}

