/* The barograph: a day of pressure on drum paper, with the logged winds under it on the same clock. Its
   hour lines are arcs because the pen swings on an arm. The three pale waves are the normal pressure for
   the hour with its semi-diurnal rise and fall, and 3 and 5 hPa below it. */

import { clamp, compassPoint } from './model/angles.js';
import { tideAt } from './model/method.js';
import { NORMAL } from './model/storm.js';
import { FONT, arrow, circle, fit, inks, line, text } from './chart/pen.js';
import { decimal, t } from './i18n/index.js';
import { bearing, clock, fixed } from './ui/format.js';

const LEFT = 42, RIGHT = 10, TOP = 18, WINDS = 42;

export function createBarograph(canvas, on) {
  let ink = null, world = null, at = null, scrub = false, hover = null, held = false, asked = false, X = null, span = null;
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };

  function draw() {
    asked = false;
    const f = world && fit(canvas);
    if (!f) return;
    ink = ink || inks();
    const { g, W, H } = f, shown = W < 520 ? 14 : W < 800 ? 20 : 30, hours = scrub ? Math.max(shown, Math.ceil(world.t) + 1) : shown, t1 = Math.max(hours, world.t + 1), t0 = t1 - hours;
    const low = Math.min(...world.trace.filter(s => s.t >= t0).map(s => s.p)), bottom = H - WINDS, lo = Math.min(996, Math.floor(low / 4) * 4 - 4), hi = 1014;
    const Y = p => TOP + (hi - p) / (hi - lo) * (bottom - TOP), mid = (TOP + bottom) / 2, arm = (bottom - TOP) * 1.7;
    const swing = y => arm - Math.sqrt(arm * arm - (y - mid) ** 2);
    X = (time, y) => LEFT + (time - t0) / hours * (W - LEFT - RIGHT) + (y === undefined ? 0 : swing(y)); span = [t0, hours, W];
    const wave = drop => { const pts = []; for (let h = t0; h <= t1 + 1e-6; h += 0.25) { const y = Y(NORMAL - drop + (world.tide ? tideAt((world.hour + h) % 24) : 0)); pts.push([X(h, y), y]); } return pts; };

    g.fillStyle = ink.paper; g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(LEFT, 0, W - LEFT - RIGHT + 6, bottom + 1); g.rect(LEFT - 12, bottom, W, WINDS); g.clip();
    g.strokeStyle = ink.green;
    const fine = hi - lo > 40 ? 4 : 2;
    for (let p = Math.ceil(lo / fine) * fine; p <= hi; p += fine) { g.globalAlpha = p % 10 ? 0.28 : 0.7; g.lineWidth = 0.8; line(g, [[LEFT, Y(p)], [W, Y(p)]]); g.stroke(); }
    const pitch = (W - LEFT - RIGHT) / hours, every = pitch * 3 < 30 ? 6 : 3;
    for (let h = Math.ceil(t0); h <= t1; h++) {
      const clockHour = (world.hour + h) % 24, arc = [];
      for (let y = TOP; y <= bottom + 0.1; y += (bottom - TOP) / 12) arc.push([X(h, y), y]);
      g.globalAlpha = clockHour % every ? 0.28 : 0.7; line(g, arc); g.stroke();
      if (clockHour % every === 0 && X(h, TOP) < W - RIGHT - 6) text(g, String(clockHour).padStart(2, '0'), X(h, TOP), TOP - 9, { font: FONT.small, color: ink.green, align: 'center' });
    }
    g.globalAlpha = 1;
    for (const [drop, key, color] of [[0, 'baro.normal', ink.green], [3, 'baro.suspect', ink.magenta], [5, 'baro.act', ink.magenta]]) {
      const pts = wave(drop);
      g.save(); g.strokeStyle = color; g.lineWidth = drop === 5 ? 1.8 : 1.3; if (drop === 3) g.setLineDash([5, 4]); g.globalAlpha = 0.85; line(g, pts); g.stroke(); g.restore();
      if (W > 640) { const p = pts[Math.round(pts.length * 0.965)]; text(g, t(key), p[0], p[1] + (drop === 5 ? 8 : -7), { font: FONT.small, color, halo: ink.paper, align: 'right' }); }
    }

    /* the trace */
    const trace = world.trace.filter(s => s.t >= t0 - 0.3), pts = trace.map(s => [X(s.t, Y(s.p)), Y(s.p)]);
    g.strokeStyle = ink.ink; g.lineWidth = 2; g.lineJoin = 'round'; line(g, pts); g.stroke();
    const pen = pts[pts.length - 1];
    if (pen) { circle(g, ...pen, 4); g.fillStyle = ink.ink; g.fill(); g.strokeStyle = ink.paper; g.lineWidth = 2; g.stroke(); }

    /* winds */
    g.strokeStyle = ink.ink; g.globalAlpha = 0.35; g.lineWidth = 0.8; line(g, [[LEFT, bottom + 0.5], [W, bottom + 0.5]]); g.stroke(); g.globalAlpha = 1;
    let clear = -1e9;
    for (const m of world.log) {
      const x = X(m.t, bottom);
      if (m.t < t0 || x - clear < 30) continue;
      clear = x;
      arrow(g, x, bottom + 14, m.from, 17, { tip: -8.5, head: 5, width: 1.6, color: ink.ink });
      text(g, bearing(m.from).slice(0, 3), x, bottom + 34, { font: FONT.small, color: ink.ink, align: 'center' });
    }
    g.restore();
    for (let p = Math.ceil(lo / 10) * 10; p <= hi; p += 10) text(g, String(p), LEFT - 5, Y(p), { font: FONT.small, color: ink.green, align: 'right' });
    if (W > 520) text(g, t('baro.wind'), LEFT - 11, bottom + 14, { font: FONT.small, color: ink.soft, align: 'right' });

    /* reading under the pointer, or where the replay stands */
    const mark = hover != null ? hover : at;
    if (mark == null) return;
    const s = world.trace.reduce((a, b) => Math.abs(b.t - mark) < Math.abs(a.t - mark) ? b : a), y = Y(s.p), x = X(s.t, y);
    g.save(); g.strokeStyle = ink.magenta; g.lineWidth = 1.2; line(g, [[X(s.t, TOP), TOP], [x, y], [X(s.t, bottom), H - 2]]); g.stroke(); circle(g, x, y, 4.5); g.fillStyle = ink.paper; g.fill(); g.stroke(); g.restore();
    const words = `${clock(world, s.t)}   ${decimal(fixed(s.p, 1))} hPa   ${bearing(s.from)} ${compassPoint(s.from)}, ${Math.round(s.kt)} kt`;
    g.font = FONT.strong;
    const w = g.measureText(words).width + 16, bx = clamp(x - w / 2, LEFT, W - w - 4), by = y > TOP + 44 ? y - 34 : y + 12;
    g.fillStyle = ink.ink; g.beginPath(); g.roundRect(bx, by, w, 22, 3); g.fill();
    text(g, words, bx + 8, by + 11.5, { font: FONT.strong, color: ink.paper });
  }

  const timeAt = e => clamp(span[0] + (e.offsetX - LEFT) / (span[2] - LEFT - RIGHT) * span[1], world.trace[0].t, world.t);
  canvas.addEventListener('pointerdown', e => { if (!span) return; held = true; canvas.setPointerCapture(e.pointerId); hover = timeAt(e); if (scrub) on.scrub(hover); ask(); });
  canvas.addEventListener('pointermove', e => { if (!span || (e.pointerType !== 'mouse' && !held)) return; hover = timeAt(e); if (held && scrub) on.scrub(hover); ask(); });
  const leave = () => { held = false; hover = null; ask(); };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerup', e => { held = false; if (e.pointerType !== 'mouse') hover = null; ask(); });
  canvas.addEventListener('pointercancel', leave);
  new ResizeObserver(ask).observe(canvas);

  return {
    /** replay is the time being replayed, or null; canScrub lets dragging move it. */
    show(w, replay = null, canScrub = false) { world = w; at = replay; scrub = canScrub; canvas.classList.toggle('scrubs', canScrub); ask(); },
    recolour() { ink = null; ask(); }
  };
}
