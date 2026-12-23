/* Bearings are degrees true, clockwise from north. Positions are nautical miles east (x) and north (y). */

export const RAD = Math.PI / 180;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const norm = a => ((a % 360) + 360) % 360;
/** Smallest signed turn from b to a, in [-180, 180). Positive is clockwise. */
export const diff = (a, b) => norm(a - b + 180) - 180;
export const bearingOf = (dx, dy) => norm(Math.atan2(dx, dy) / RAD);
/** Offset [east, north] of a point at the given bearing and range. */
export const offset = (bearing, range) => [range * Math.sin(bearing * RAD), range * Math.cos(bearing * RAD)];

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const compassPoint = a => POINTS[Math.round(norm(a) / 22.5) % 16];

const FORCE = [1, 4, 7, 11, 17, 22, 28, 34, 41, 48, 56, 64];
export const beaufort = kt => FORCE.filter(k => kt >= k).length;
