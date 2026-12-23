/* Numbers, times and positions the way a deck log writes them. */

import { norm } from '../model/angles.js';
import { ORIGIN } from '../model/sheet.js';
import { decimal, t } from '../i18n/index.js';

export const fixed = (v, digits = 0) => { const s = Math.abs(v).toFixed(digits); return (v < 0 && Number(s) !== 0 ? '−' : '') + s; };
export const num = (v, digits = 0) => decimal(fixed(v, digits));
export const signed = (v, digits = 0) => (Number(v.toFixed(digits)) > 0 ? '+' : '') + num(v, digits);
export const bearing = a => String(Math.round(norm(a)) % 360).padStart(3, '0') + '°';

const parts = (world, time) => { const m = Math.round((world.hour + time) * 60); return { day: Math.floor(m / 1440) + 1, hh: String(Math.floor(m / 60) % 24).padStart(2, '0'), mm: String(m % 60).padStart(2, '0') }; };
export const clock = (world, time = world.t) => { const p = parts(world, time); return `${p.hh}:${p.mm}`; };
export const dayOf = (world, time = world.t) => parts(world, time).day;

/* Labels on the chart need the hour without the world in hand, so the app says which clock is running. */
const running = { hour: 0 };
export const setClock = hour => { running.hour = hour; };
export const hourMark = time => clock(running, time).replace(':', '');

export function position(hemi, x, y) {
  const o = ORIGIN[hemi], lat = o.lat + y / 60, lon = o.lon + x / (60 * Math.cos(o.lat * Math.PI / 180));
  const f = (v, plus, minus, width) => { const a = Math.abs(v), d = Math.floor(a); return String(d).padStart(width, '0') + '° ' + decimal(((a - d) * 60).toFixed(1).padStart(4, '0')) + '′ ' + (v >= 0 ? plus : minus); };
  return f(lat, 'N', 'S', 2) + ', ' + f(lon, 'E', 'W', 3);
}

/** Where a relative wind lies, in words. */
export function windOn(relative) {
  const a = Math.abs(relative), side = relative >= 0 ? 's' : 'p';
  return a < 6 ? t('rel.ahead') : a > 174 ? t('rel.astern') : t((a < 80 ? 'rel.bow.' : a <= 100 ? 'rel.beam.' : 'rel.quarter.') + side);
}
