/* The textbook method: what a deck officer can work out from a barometer, the true wind and the swell. */

import { beaufort, bearingOf, clamp, diff, norm } from './angles.js';
import { NORMAL } from './storm.js';

/** Relative wind to hold when avoiding (Bowditch 2019 §3915; NHC Mariner's Tropical Cyclone Guide 2023). */
export const RELATIVE = {
  N: { danger: 45, nav: 135, ahead: 160 },
  S: { danger: 315, nav: 225, ahead: 200 }
};

/** Semi-diurnal pressure wave, hPa: ±1, highest near 1000 and 2200 local time. */
export const tideAt = hourOfDay => Math.cos(2 * Math.PI * (hourOfDay - 10) / 12);

/** How far an observation's barometer is below normal, corrected for the diurnal wave. */
export const fallOf = obs => NORMAL - (obs.p - obs.tide);

/** Buys Ballot: facing the wind, the centre is about 12 points round when the barometer starts to fall,
    10 points after 10 hPa and 8 points after 20 hPa (Meteorology for Mariners; Reeds, ch. 17). */
export const ballotAngle = fall => 135 - 22.5 * clamp(fall, 0, 20) / 10;
/** Bearing of the centre from the wind: to the right of the wind in the north, to the left in the south. */
export const centreBearing = (hemi, from, fall) => norm(from + (hemi === 'N' ? 1 : -1) * ballotAngle(fall));

/** Barometer phases (Admiralty Manual of Navigation, vol. 2, 1973): rate in hPa/h, name, range in nm. */
const PHASES = [[-3, 'rapid', '60–10'], [-0.8, 'distinct', '120–60'], [-0.15, 'slow', '500–120']];
export const phaseOf = rate => { const p = PHASES.find(q => rate <= q[0]); return p ? { name: p[1], range: p[2] } : null; };

const slope = (ts, ys) => {
  const n = ts.length, mt = ts.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let top = 0, bottom = 0;
  ts.forEach((t, i) => { top += (t - mt) * (ys[i] - my); bottom += (t - mt) ** 2; });
  return bottom ? top / bottom : 0;
};

/** What a wind shift and a pressure trend say about where the ship is. */
export function zoneFrom(hemi, shift, trend) {
  if (shift === 'veer') return hemi === 'N' ? 'danger' : 'nav';
  if (shift === 'back') return hemi === 'N' ? 'nav' : 'danger';
  return trend === 'fall' ? 'ahead' : trend === 'rise' ? 'behind' : 'unknown';
}

/** Read the current series of observations: the wind shift, the pressure trend, and the zone they put the
    ship in. A series starts when the ship last changed course or speed and goes back six hours at most.
    5° over the series counts as a real shift. */
export function readLog(log, hemi) {
  if (!log.length) return null;
  const last = log[log.length - 1], obs = log.filter(m => m.leg === last.leg && last.t - m.t <= 6.001), first = obs[0], span = last.t - first.t;
  if (obs.length < 2 || span < 0.9) return { enough: false, last, obs, span };
  const ts = obs.map(m => m.t), dirs = [first.from];
  for (let i = 1; i < obs.length; i++) dirs.push(dirs[i - 1] + diff(obs[i].from, obs[i - 1].from));
  const turn = slope(ts, dirs) * span, change = slope(ts, obs.map(m => m.p - m.tide)) * span;
  const shift = turn >= 5 ? 'veer' : turn <= -5 ? 'back' : 'steady', trend = change <= -0.6 ? 'fall' : change >= 0.6 ? 'rise' : 'flat';
  return { enough: true, last, obs, span, turn, change, rate: change / span, shift, trend, zone: zoneFrom(hemi, shift, trend), moved: Math.hypot(last.x - first.x, last.y - first.y) };
}

/** Avoiding action for a zone, given the latest observation: the relative wind to hold (none behind the
    centre), the course that gives it now, and whether NP100's trigger to act has been reached. */
export function adviseFor(zone, obs, hemi) {
  if (!zone || zone === 'unknown') return null;
  const rel = RELATIVE[hemi][zone], fall = fallOf(obs);
  return {
    zone, rel: rel == null ? null : rel,
    course: rel == null ? norm(centreBearing(hemi, obs.from, fall) + 180) : norm(obs.from - rel),
    act: fall >= 5 || (beaufort(obs.kt) >= 6 && fall >= 3)
  };
}

/** Where a ship really is relative to a storm. */
export function placeOf(storm, ship) {
  const dx = ship.x - storm.x, dy = ship.y - storm.y, h = storm.heading * Math.PI / 180, s = Math.sin(h), c = Math.cos(h);
  const along = dx * s + dy * c, cross = dx * c - dy * s, right = cross > 0, front = along > 0;
  const dangerous = storm.hemi === 'N' ? right : !right, inPath = Math.abs(cross) < Math.max(15, 0.12 * Math.abs(along));
  const zone = inPath ? (front ? 'ahead' : 'behind') : dangerous ? 'danger' : 'nav';
  /* close to a boundary the neighbouring answer is just as good */
  const accept = [zone];
  if (inPath) accept.push(dangerous ? 'danger' : 'nav');
  else if (Math.abs(cross) < 40) accept.push(front ? 'ahead' : 'behind');
  return { along, cross, right, front, dangerous, inPath, zone, accept, range: Math.hypot(dx, dy), bearing: bearingOf(-dx, -dy) };
}

/** Closest approach if ship and storm both hold course and speed. */
export function closestApproach(storm, ship) {
  const v = o => [o.v * Math.sin(o.h * Math.PI / 180), o.v * Math.cos(o.h * Math.PI / 180)];
  const a = v({ v: ship.through, h: ship.course }), b = v({ v: storm.speed, h: storm.heading });
  const dx = ship.x - storm.x, dy = ship.y - storm.y, vx = a[0] - b[0], vy = a[1] - b[1], v2 = vx * vx + vy * vy;
  const hours = v2 > 1e-6 ? Math.max(0, -(dx * vx + dy * vy) / v2) : 0;
  return { hours, range: Math.hypot(dx + vx * hours, dy + vy * hours) };
}
