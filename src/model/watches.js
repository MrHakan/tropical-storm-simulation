/* Watches: the situations to stand, the random ones, and the debrief that marks them. */

import { diff } from './angles.js';
import { placeOf, readLog, zoneFrom } from './method.js';
import { draw } from './random.js';
import { createWorld, giveOrder, run } from './world.js';

/** The fixed situations, written for the Northern Hemisphere. hour is the local time the watch starts. */
export const SITUATIONS = [
  { id: 'danger', hour: 4, storm: { heading: 290, speed: 12, pc: 960, rmax: 25 }, ahead: 136, right: 55, course: 20, speed: 0 },
  { id: 'nav', hour: 8, storm: { heading: 290, speed: 12, pc: 960, rmax: 25 }, ahead: 131, right: -65, course: 200, speed: 0 },
  { id: 'path', hour: 12, storm: { heading: 290, speed: 12, pc: 955, rmax: 25 }, ahead: 190, right: 0, course: 110, speed: 0 },
  { id: 'recurve', hour: 16, storm: { heading: 305, speed: 10, pc: 950, rmax: 22, recurve: true, recurveAt: 8 }, ahead: 230, right: 90, course: 0, speed: 0 },
  { id: 'voyage', hour: 20, storm: { heading: 290, speed: 14, pc: 945, rmax: 22 }, ahead: 330, right: 35, course: 110, speed: 14 }
];

/** The situation for a watch number. The same number always gives the same storm. */
export function numberedSituation(number) {
  const o = { seed: Math.imul(number, 2654435761) >>> 0 }, between = (a, b) => a + (b - a) * draw(o), whole = (a, b) => Math.round(between(a, b));
  /* a third each: dangerous side, navigable side, in the path */
  const kind = draw(o), right = kind < 0.34 ? between(45, 110) : kind < 0.68 ? -between(45, 110) : between(-6, 6);
  return {
    id: 'numbered', number, hour: 4 * whole(0, 5),
    storm: { heading: whole(265, 325), speed: whole(8, 15), pc: whole(935, 975), rmax: whole(16, 32) },
    ahead: between(Math.abs(right) < 10 ? 160 : 125, 190), right, course: whole(0, 359), speed: 0
  };
}
export const MAX_NUMBER = 9999;

export function openWatch(situation, hemi, options = {}) {
  return createWorld(situation, hemi, { seed: 1000 + (situation.number || 0) + situation.hour, ...options });
}

/* ---------- debrief ---------- */

/** Run a copy of the world from now under another order, and report how it went. */
export function whatIf(world, rule, until) {
  const copy = structuredClone(world);
  copy.error = false; copy.every = 0; copy.nextObs = Infinity;
  copy.closest = { range: Infinity, t: copy.t }; copy.worst = 0;
  const from = copy.trace.length - 1;
  giveOrder(copy, rule);
  run(copy, until - copy.t);
  return result(copy, copy.trace.slice(from));
}
function result(world, trace) {
  return {
    closest: world.closest, worst: trace.reduce((m, s) => Math.max(m, s.kt), 0), lowest: trace.reduce((m, s) => Math.min(m, s.p), 2000),
    track: trace.map(s => [s.ship.x, s.ship.y]), away: isAway(world)
  };
}
/** Away means the centre has gone by, or is 200 nm off. A ship can also keep her distance by running just
    ahead of the storm, but then she is still in front of it. */
const isAway = world => { const p = placeOf(world.storm, world.ship); return !p.front || p.range >= 200; };

/** When to end a watch that is decided now: eight hours after the centre would have passed a ship that
    stayed hove to, so every choice is judged over the same time. */
export function endOfWatch(world) {
  const until = world.t + 44, probe = whatIf(world, 'hove', until);
  return Math.min(until, Math.max(world.t + 10, Math.ceil(probe.closest.t + 8)));
}

/** Freeze the moment of decision: what the officer called, and what the log and the storm say. */
export function decide(world, call) {
  const place = placeOf(world.storm, world.ship), book = readLog(world.log, world.hemi), until = endOfWatch(world);
  return {
    t: world.t, call, place, until,
    shift: book && book.enough ? book.shift : null, logZone: book && book.enough ? book.zone : null, observed: book ? book.span : 0,
    traceFrom: world.trace.length - 1,
    hove: whatIf(world, 'hove', until), book: whatIf(world, place.zone, until)
  };
}

/** Mark a finished watch. */
export function debrief(world, decision, fixes) {
  const { call, place, shift, logZone } = decision, fits = zone => place.accept.includes(zone);
  /* an officer who follows the log by the book is not wrong when it cannot show the side yet, only early */
  const early = logZone != null && call.zone === logZone && !fits(logZone), given = zone => fits(zone) ? true : early && zone === logZone ? null : false;
  const trace = world.trace.slice(decision.traceFrom);
  const near = trace.reduce((m, s) => s.range < m.range ? s : m, trace[0]);
  const yours = { closest: { range: near.range, t: near.t }, worst: Math.max(...trace.map(s => s.kt)), lowest: Math.min(...trace.map(s => s.p)), track: trace.map(s => [s.ship.x, s.ship.y]), away: isAway(world) };
  const errors = fixes.map(f => {
    const at = world.trace.reduce((m, s) => Math.abs(s.t - f.t) < Math.abs(m.t - f.t) ? s : m, world.trace[0]).storm;
    const dx = at.x - f.ship.x, dy = at.y - f.ship.y;
    return { t: f.t, x: at.x, y: at.y, miss: Math.hypot(at.x - f.x, at.y - f.y), turn: diff(f.bearing, Math.atan2(dx, dy) * 180 / Math.PI) };
  });
  return {
    yours, hove: decision.hove, book: decision.book, errors,
    /* right by the log, or right about the storm before the log could show it */
    shiftRight: shift == null ? null : call.shift === shift || fits(zoneFrom(world.hemi, call.shift, 'fall')),
    sideRight: given(call.zone),
    /* a course of her own is judged by how it turned out */
    orderRight: call.order === 'own' ? null : given(call.order),
    clear: yours.closest.range >= 50 && yours.away
  };
}
