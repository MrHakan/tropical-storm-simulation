/* The storm card. Piddington's Sailor's Horn-Book (1848) carried two transparent horn cards, one for each
   hemisphere, to lay on the chart: "It is always to be placed so, that the wind's place be over the ship's
   place." His cards had circular winds. This one uses the modern angles: the wind blows in towards the
   centre by the Buys Ballot points, and each ring is a barometer reading in an average storm. */

import { bearingOf, clamp, diff, norm, offset } from './angles.js';
import { ballotAngle, centreBearing, fallOf } from './method.js';
import { NORMAL, field, makeStorm } from './storm.js';

const average = field(makeStorm('N', { heading: 0, speed: 0, pc: 960, rmax: 25 }));

/** Barometer fall, hPa, at a range from the centre of the average storm. */
export const fallAt = range => NORMAL - average.pressure(range);
/** Range at which the average storm gives this fall. */
export const rangeFor = fall => average.isobar(NORMAL - fall);

export const RINGS = [3, 5, 10, 20].map(fall => ({ fall, range: rangeFor(fall) }));
export const RIM = RINGS[0].range;
/** Beyond the rim the barometer gives no useful range. */
const FAR = 420;

/** Keep the card's centre near enough to a ship that it cannot be lost off the chart. */
export function within(ship, x, y) {
  const dx = x - ship.x, dy = y - ship.y, k = Math.min(1, FAR / (Math.hypot(dx, dy) || 1));
  return { x: ship.x + dx * k, y: ship.y + dy * k };
}

/** What the card shows at a place, when its centre lies at (cx, cy). */
export function readCard(hemi, cx, cy, x, y) {
  const range = Math.hypot(cx - x, cy - y), bearing = bearingOf(cx - x, cy - y), fall = fallAt(range);
  return { range, bearing, fall, from: norm(bearing - (hemi === 'N' ? 1 : -1) * ballotAngle(fall)) };
}

/** Where the card's centre belongs for an observation, by the book. */
export function seatFor(hemi, obs) {
  const fall = fallOf(obs), offRim = fall < RINGS[0].fall;
  const range = offRim ? clamp(rangeFor(Math.max(fall, 0.5)), RIM, FAR) : rangeFor(Math.min(fall, 60));
  const bearing = centreBearing(hemi, obs.from, fall), [dx, dy] = offset(bearing, range);
  return { x: obs.x + dx, y: obs.y + dy, bearing, range, offRim };
}

/** How well a card centred at (cx, cy) agrees with an observation. Turn is how far the card's wind must
    swing to match, clockwise positive; reach is its range as a ratio of the one the barometer gives. */
export function checkSeat(hemi, cx, cy, obs) {
  const card = readCard(hemi, cx, cy, obs.x, obs.y), want = seatFor(hemi, obs);
  const turn = diff(obs.from, card.from), reach = card.range / want.range;
  const windOk = Math.abs(turn) <= 4, rangeOk = want.offRim ? card.range >= RIM * 0.9 : Math.abs(Math.log(reach)) <= 0.1;
  return { card, want, turn, reach, windOk, rangeOk, seated: windOk && rangeOk };
}
