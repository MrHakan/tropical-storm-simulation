/* The handbook's figures, drawn from the same model as the chart. Storms here move up the page. */

import { diff, norm, offset as polarOf } from '../model/angles.js';
import { RINGS, fallAt } from '../model/card.js';
import { RELATIVE, ballotAngle } from '../model/method.js';
import { field, makeStorm } from '../model/storm.js';
import { t } from '../i18n/index.js';
import { bearing, num } from './format.js';

const n = v => Number(v.toFixed(1)), at = (x, y, b, r) => { const p = polarOf(b, r); return [n(x + p[0]), n(y - p[1])]; };
const arrowTo = (x, y, from, length, tip, color, width = 2.4) => {
  const [x1, y1] = at(x, y, from, tip + length), [x2, y2] = at(x, y, from, tip + 7), h = [at(x, y, from, tip), ...[-26, 26].map(a => { const [hx, hy] = at(x, y, from, tip); return at(hx, hy, from + a, 11); })];
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${h.map(p => p.join()).join(' ')}" fill="${color}"/>`;
};
const ship = (x, y, course, s = 1) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(course)}) scale(${s})" d="M0-13C4-8 5.5-4 5.5 1L4.6 11L-4.6 11L-5.5 1C-5.5-4-4-8 0-13Z" fill="var(--ink)" stroke="var(--paper)" stroke-width="2"/>`;
const eye = (x, y, hemi) => `<g transform="translate(${n(x)} ${n(y)}) scale(${hemi === 'N' ? 1 : -1} 1)" fill="none" stroke="var(--magenta)" stroke-width="3" stroke-linecap="round"><circle r="6"/><path d="M6 0C8 8 3 15-4 17M-6 0C-8-8-3-15 4-17"/></g>`;
const words = (x, y, s, { anchor = 'middle', color = 'var(--ink)', cls = '' } = {}) => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" style="fill:${color}" class="${cls}">${s}</text>`;
const upward = hemi => makeStorm(hemi, { heading: 0, speed: 12, pc: 960, rmax: 25 });

/* A storm goes by between two ships; the reader moves it. */
function shift(el, hemi) {
  const W = 720, H = 400, scale = 1.05, side = 75, cx = W / 2, cy = H / 2;
  el.innerHTML = `<div></div><label class="controls"><span>${t('fig.move')}</span><input type="range" min="-150" max="150" value="-150" step="2"></label><figcaption>${t('fig.shift')}</figcaption>`;
  const box = el.firstChild, input = el.querySelector('input');
  const draw = () => {
    const along = Number(input.value), storm = upward(hemi);
    let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('fig.shift')}"><line x1="${cx}" y1="${H}" x2="${cx}" y2="0" stroke="var(--magenta)" stroke-width="1.5" stroke-dasharray="9 6"/>`;
    for (const s of [1, -1]) {
      const x = cx + s * side * scale * 2, dangerous = (s > 0) === (hemi === 'N'), color = dangerous ? 'var(--magenta)' : 'var(--green)';
      const from = y => { storm.y = y; return field(storm).wind(s * side, 0).from; };
      const first = from(-150), now = from(along), turn = diff(now, first), R = 62;
      if (Math.abs(turn) > 3) {
        const a = at(x, cy, first, R), b = at(x, cy, now, R), cw = turn > 0, tip = at(x, cy, now + (cw ? 10 : -10), R), p = at(x, cy, now, R + 7), q = at(x, cy, now, R - 7);
        h += `<path d="M${a.join()}A${R} ${R} 0 ${Math.abs(turn) > 180 ? 1 : 0} ${cw ? 1 : 0} ${b.join()}" fill="none" stroke="${color}" stroke-width="4"/><polygon points="${[tip, p, q].map(k => k.join()).join(' ')}" fill="${color}"/>`;
      }
      h += arrowTo(x, cy, now, 34, 17, 'var(--ink)', 3) + ship(x, cy, 0, 1.1);
      h += words(x, cy + 100, t(dangerous ? 'zone.danger' : 'zone.nav'), { cls: 'name', color }) + words(x, cy + 121, Math.abs(turn) > 3 ? t(turn > 0 ? 'fig.veered' : 'fig.backed', { a: bearing(first), b: bearing(now) }) : t('fig.wind', { a: bearing(now) }));
    }
    box.innerHTML = h + eye(cx, cy - along * scale, hemi) + '</svg>';
  };
  input.addEventListener('input', draw); draw();
}

/* Facing the wind: where the centre bears after each fall of the barometer. */
function ballot(el, hemi) {
  const W = 720, H = 330, s = hemi === 'N' ? 1 : -1, x = W / 2 - s * 120, y = 128;
  let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('fig.ballot.' + hemi)}">${arrowTo(x, y, 0, 72, 22, 'var(--ink)', 3.2)}${words(x + 14, 32, t('fig.facing'), { anchor: 'start' })}`;
  [[0, 'fig.starts', 160], [10, 'fig.ten', 190], [20, 'fig.twenty', 205]].forEach(([fall, key, r]) => {
    const a = s * ballotAngle(fall), p = at(x, y, a, 26), q = at(x, y, a, r);
    h += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="var(--magenta)" stroke-width="1.6" stroke-dasharray="7 5"/>${eye(...at(x, y, a, r + 18), hemi)}`;
    const l = at(x, y, a, r + 46); h += words(l[0], l[1] + 5, t(key), { anchor: s > 0 ? 'start' : 'end' });
  });
  const R = 48, end = at(x, y, s * 135, R), start = at(x, y, 0, R);
  h += `<path d="M${start.join()}A${R} ${R} 0 0 ${s > 0 ? 1 : 0} ${end.join()}" fill="none" stroke="var(--magenta)" stroke-width="1.4"/>${ship(x, y, 0, 1.2)}</svg>`;
  el.innerHTML = `${h}<figcaption>${t('fig.ballot.' + hemi)}</figcaption>`;
}

/* The three rules, each with the wind the model really gives there. */
function avoid(el, hemi) {
  const s = hemi === 'N' ? 1 : -1, storm = upward(hemi), f = field(storm), W = 260, H = 250, oy = 205;
  const one = (zone, right, ahead) => {
    /* leave room on the side she steers for */
    const ox = W / 2 - Math.sign(right) * 28, from = f.wind(right, ahead).from, course = norm(from - RELATIVE[hemi][zone]), x = ox + right, y = oy - ahead, end = at(x, y, course, 54), color = zone === 'danger' ? 'var(--magenta)' : 'var(--green)';
    return `<figure><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('order.' + zone + '.' + hemi)}"><line x1="${ox}" y1="${H}" x2="${ox}" y2="0" stroke="var(--magenta)" stroke-width="1.3" stroke-dasharray="9 6"/>
      ${eye(ox, oy, hemi)}<line x1="${n(x)}" y1="${n(y)}" x2="${end[0]}" y2="${end[1]}" stroke="${color}" stroke-width="3"/><polygon points="${[at(x, y, course, 66), at(...end, course + 90, 6), at(...end, course - 90, 6)].map(p => p.join()).join(' ')}" fill="${color}"/>
      ${arrowTo(x, y, from, 32, 16, 'var(--ink)')}${ship(x, y, course)}</svg><p><b>${t('zone.' + zone)}.</b> ${t('order.' + zone + '.' + hemi)}.</p></figure>`;
  };
  el.innerHTML = `<div class="trio">${one('danger', s * 58, 95)}${one('nav', -s * 52, 100)}${one('ahead', 0, 125)}</div><figcaption>${t('fig.avoid')}</figcaption>`;
}

/* Barometer against distance in the average storm, with the card's rings on it. */
function fall(el) {
  const W = 720, H = 300, L = 52, B = 258, T = 22, R = 704, X = r => L + r / 400 * (R - L), Y = d => T + d / 45 * (B - T);
  const curve = Array.from({ length: 197 }, (_, i) => { const r = 8 + i * 2; return `${n(X(r))},${n(Y(fallAt(r)))}`; }).join(' ');
  let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('fig.fall')}">`;
  for (const d of [0, 10, 20, 30, 40]) h += `<line x1="${L}" x2="${R}" y1="${n(Y(d))}" y2="${n(Y(d))}" stroke="var(--green)" stroke-opacity=".35"/>${words(L - 8, Y(d) + 4, d ? '−' + d : '0', { anchor: 'end' })}`;
  for (const r of [0, 100, 200, 300, 400]) h += words(X(r), B + 18, r, {});
  h += `${words(L, 13, t('fig.fallAxis'), { anchor: 'start' })}${words(R, H - 8, t('fig.rangeAxis'), { anchor: 'end' })}<polyline points="${curve}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
  for (const q of RINGS) h += `<circle cx="${n(X(q.range))}" cy="${n(Y(q.fall))}" r="5" fill="rgb(var(--horn))" stroke="var(--ink)" stroke-width="1.5"/>${words(X(q.range) + 10, Y(q.fall) + (q.fall < 9 ? 22 : 16), t('fig.ring', { f: q.fall, r: Math.round(q.range / 5) * 5 }), { anchor: 'start' })}`;
  h += '<g class="probe"></g></svg>';
  el.innerHTML = `${h}<figcaption>${t('fig.fall')}</figcaption>`;
  const svg = el.querySelector('svg'), probe = el.querySelector('.probe');
  svg.addEventListener('pointermove', e => {
    const b = svg.getBoundingClientRect(), r = Math.max(8, Math.min(400, ((e.clientX - b.left) / b.width * W - L) / (R - L) * 400)), d = fallAt(r), left = r > 260;
    probe.innerHTML = `<line x1="${n(X(r))}" x2="${n(X(r))}" y1="${T}" y2="${B}" stroke="var(--magenta)"/><circle cx="${n(X(r))}" cy="${n(Y(d))}" r="4" fill="var(--magenta)"/><g transform="translate(${n(X(r) + (left ? -172 : 12))} ${B - 38})"><rect width="160" height="24" rx="3" fill="var(--ink)"/>${words(80, 16.5, t('fig.probe', { r: num(r), f: num(d, 1) }), { color: 'var(--paper)' })}</g>`;
  });
  svg.addEventListener('pointerleave', () => { probe.innerHTML = ''; });
}

const FIGURES = { shift, ballot, avoid, fall };
export function drawFigures(root, hemi) { root.querySelectorAll('[data-figure]').forEach(el => FIGURES[el.dataset.figure](el, hemi)); }
