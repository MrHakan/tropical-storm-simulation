/* The storm: where it is, how it moves, and the wind and pressure around it.
   A storm is a plain object, so it can be copied, stored and interpolated:
   { hemi, x, y, heading, speed, base, pc, rmax, recurve, recurveAt } */

import { RAD, clamp, norm } from './angles.js';

/** Normal sea-level pressure for the season and place, hPa. */
export const NORMAL = 1010;
const KNOTS = 1.943844, AIR = 1.15;
/** Share of the speed of advance that is added to the wind, scaled by local wind strength. */
const ADVANCE = 0.6;

export function makeStorm(hemi, s) {
  return {
    hemi, x: s.x || 0, y: s.y || 0, heading: s.heading, speed: s.speed, base: s.speed,
    pc: s.pc, rmax: s.rmax, recurve: !!s.recurve, recurveAt: s.recurveAt || 12
  };
}

/**
 * The wind and pressure field of a storm.
 *
 * Maximum wind: Atkinson & Holliday (1977), western North Pacific, 1-min Vmax = 6.7 (1010 − pc)^0.644 kt,
 * turned into the 10-min mean of mariners' warnings with the WMO at-sea factor 0.93.
 * Shape: Holland (1980), with B chosen to give that maximum; surface wind is 85 % of gradient wind.
 */
export function field(storm) {
  const { hemi, pc, rmax } = storm, turn = hemi === 'N' ? 1 : -1;
  const dp = Math.max(2, NORMAL - pc);
  const target = 0.93 * 6.7 * Math.pow(dp, 0.644) / KNOTS;
  const B = clamp((target / 0.85) ** 2 * AIR * Math.E / (dp * 100), 1, 2.5);
  const vmax = 0.85 * Math.sqrt(B * dp * 100 / (AIR * Math.E)) * KNOTS;
  const outer = Math.min(4, 0.06 * dp);
  const hs = Math.sin(storm.heading * RAD), hc = Math.cos(storm.heading * RAD);
  const shape = r => Math.pow(rmax / Math.max(r, 0.3), B);

  /** Wind from the storm's rotation alone, kt, at range r. */
  function rotation(r) { const x = shape(r); return vmax * Math.sqrt(x * Math.exp(1 - x)); }

  /** Pressure at range r. Holland's profile, plus a broad outer envelope of up to 4 hPa that a single
      exponent misses: the barometer is then about 3 hPa down 300 nm out and 5 hPa down at 200 nm,
      as NP100 and the Admiralty Manual of Navigation describe. */
  function pressure(r) { return pc + (dp - outer * Math.exp(-((r / 350) ** 2))) * Math.exp(-shape(r)); }

  /** Angle between the wind and the isobars. About 10° at the eyewall and 25° from 2.5 Rmax outward
      (Zhang & Uhlhorn 2012 measured a mean near 23°). It is constant beyond 2.5 Rmax, so a ship in the
      storm's path sees a steady wind. */
  function inflow(r) { return r <= rmax ? 5 + 5 * r / rmax : 10 + 15 * Math.min(1, (r - rmax) / (1.5 * rmax)); }

  /** True wind at a chart position: speed in kt, the direction it blows from, and the range of the centre. */
  function wind(x, y) {
    const dx = x - storm.x, dy = y - storm.y, range = Math.hypot(dx, dy) || 1e-3, v = rotation(range);
    const a = inflow(range) * RAD, ca = Math.cos(a), sa = Math.sin(a), push = ADVANCE * v / vmax * storm.speed;
    const u = v * (-turn * ca * dy - sa * dx) / range + push * hs;
    const w = v * (turn * ca * dx - sa * dy) / range + push * hc;
    return { kt: Math.hypot(u, w), from: norm(Math.atan2(u, w) / RAD + 180), range };
  }

  const along = b => { const s = Math.sin(b * RAD), c = Math.cos(b * RAD); return r => wind(storm.x + r * s, storm.y + r * c).kt; };
  function solve(f, lo, hi, inside) { for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (inside(f(m))) lo = m; else hi = m; } return lo; }

  /** Outermost range of kt-knot wind on a bearing from the centre, 0 if it is not reached there. */
  function reach(kt, bearing) {
    const f = along(bearing);
    return f(rmax) < kt ? 0 : solve(f, rmax, 1500, v => v >= kt);
  }
  /** Largest reach in the NE, SE, SW and NW quadrants, the way warnings report wind radii. */
  function radii(kt) {
    return [0, 90, 180, 270].map(q => { let m = 0; for (let b = q + 5; b < q + 90; b += 10) m = Math.max(m, reach(kt, b)); return m; });
  }
  /** The area with at least kt knots, as two rings of [east, north] offsets from the centre: the outer
      edge and the calm hole inside it. Where the wind never gets that strong the two rings touch. */
  function area(kt, step = 4) {
    const outerRing = [], innerRing = [];
    let any = false;
    for (let b = 0; b < 360; b += step) {
      const f = along(b), hit = f(rmax) >= kt;
      any = any || hit;
      const ro = hit ? solve(f, rmax, 1500, v => v >= kt) : rmax, ri = hit ? solve(f, 0.5, rmax, v => v < kt) : rmax;
      const s = Math.sin(b * RAD), c = Math.cos(b * RAD);
      outerRing.push([ro * s, ro * c]); innerRing.push([ri * s, ri * c]);
    }
    return any ? { outer: outerRing, inner: innerRing } : null;
  }
  /** Range of the isobar p. */
  function isobar(p) {
    if (pressure(0.3) >= p) return 0;
    if (pressure(3000) <= p) return 3000;
    return solve(pressure, 0.3, 3000, v => v < p);
  }

  return { dp, vmax, peak: vmax + ADVANCE * storm.speed, rotation, pressure, inflow, wind, reach, radii, area, isobar };
}

/** Move the storm by dt hours. Recurving storms slow while they turn, then run off poleward and east at
    up to twice their earlier speed (Admiralty Manual of Navigation; Reeds Maritime Meteorology). */
export function advance(storm, t, dt) {
  if (storm.recurve && t >= storm.recurveAt) {
    const north = storm.hemi === 'N', target = north ? 45 : 135;
    const left = north ? norm(target - storm.heading) : norm(storm.heading - target), turning = left > 0.5 && left < 200;
    if (turning) { const k = Math.min(left, 3 * dt); storm.heading = norm(storm.heading + (north ? k : -k)); }
    const aim = turning ? 0.8 * storm.base : Math.min(28, 2 * storm.base);
    storm.speed += (aim - storm.speed) * Math.min(1, 0.1 * dt);
  } else storm.speed = storm.base;
  storm.x += storm.speed * Math.sin(storm.heading * RAD) * dt;
  storm.y += storm.speed * Math.cos(storm.heading * RAD) * dt;
}

/** Storm positions for the next 72 h, one an hour, starting with now. */
export function forecast(storm, t) {
  const s = { ...storm }, out = [{ h: 0, x: s.x, y: s.y }];
  for (let h = 1; h <= 72; h++) {
    for (let j = 0; j < 4; j++) advance(s, t + h - 1 + j / 4, 0.25);
    out.push({ h, x: s.x, y: s.y });
  }
  return out;
}

/* The mariner's 1-2-3 rule: 100, 200 and 300 nm added to the 34-kt radius at 24, 48 and 72 h. */
const MARGIN = [0, 100, 200, 300];
export const margin = h => { const i = Math.min(2, Math.floor(h / 24)); return MARGIN[i] + 100 * (h - 24 * i) / 24; };
/** Hourly circles that together make the danger area, or null for a storm below 34 kt. */
export function dangerArea(storm, track) {
  const r34 = Math.max(...field(storm).radii(34));
  return r34 ? track.map(p => ({ ...p, r: r34 + margin(p.h) })) : null;
}
/** First hour at which a ship keeping her course and speed is inside the danger area, or null. */
export function hoursToDanger(circles, ship) {
  if (!circles) return null;
  const vx = ship.through * Math.sin(ship.course * RAD), vy = ship.through * Math.cos(ship.course * RAD);
  const hit = circles.find(p => Math.hypot(ship.x + vx * p.h - p.x, ship.y + vy * p.h - p.y) < p.r);
  return hit ? hit.h : null;
}

/** Class of the strongest 10-min wind: Hong Kong Observatory in the north, Australian BoM in the south. */
export function stormClass(hemi, kt) {
  const [limits, names] = hemi === 'N'
    ? [[34, 48, 64, 81, 100], ['td', 'ts', 'sts', 'ty', 'sty', 'supty']]
    : [[34, 48, 64, 86, 108], ['low', 'au1', 'au2', 'au3', 'au4', 'au5']];
  return names[limits.filter(k => kt >= k).length];
}
/** Saffir–Simpson category of a 10-min wind, 0 below hurricane force. */
export const saffirSimpson = kt => { const v = kt / 0.93; return [64, 83, 96, 113, 137].filter(k => v >= k).length; };

