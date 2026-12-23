/* One ship, one storm and a clock. A world is a plain object, so structuredClone gives an independent
   copy to run ahead with: that is how the debrief knows what would have happened otherwise. */

import { RAD, clamp, diff, norm } from './angles.js';
import { RELATIVE, adviseFor, tideAt } from './method.js';
import { gauss } from './random.js';
import { advance, field, makeStorm } from './storm.js';

/* The clock moves in whole ticks of three minutes however often the page redraws, so the same watch
   gives the same readings on every machine. */
const TICKS = 20;       // to the hour
const SAMPLE = 5;       // ticks between records in the trace
const SWELL_REACH = 1000;
export const SEA_SPEED = 14;

/**
 * situation: { storm: { heading, speed, pc, rmax, recurve, recurveAt }, ahead, right, course, speed, hour }
 * ahead and right are nm from the centre along and across the track. Situations are written for the
 * Northern Hemisphere and mirrored about the equator for the Southern.
 */
export function createWorld(situation, hemi, options = {}) {
  const { storm, ahead, right, course, speed, hour } = situation, h = storm.heading * RAD, south = hemi === 'S';
  const mirror = a => south ? norm(180 - a) : a;
  const x = ahead * Math.sin(h) + right * Math.cos(h), y = ahead * Math.cos(h) - right * Math.sin(h);
  const world = {
    hemi, t: 0, hour, seed: options.seed || 1, tide: options.tide !== false, error: options.error !== false,
    every: options.every === undefined ? 1 : options.every, nextObs: 0, ticks: 0, owed: 0,
    storm: makeStorm(hemi, { ...storm, heading: mirror(storm.heading) }),
    ship: { x, y: south ? -y : y, course: mirror(course), speed, through: speed },
    order: null, leg: 0, log: [], trace: [], closest: { range: Infinity, t: 0 }, worst: 0, eyewall: false
  };
  record(world);
  observe(world);
  world.nextObs = world.every || Infinity;
  return world;
}

export const hourOfDay = (world, t = world.t) => (world.hour + t) % 24;
const tide = (world, t = world.t) => world.tide ? tideAt(hourOfDay(world, t)) : 0;

/** What the instruments read now, without observation error. */
export function instruments(world) {
  const f = field(world.storm), w = f.wind(world.ship.x, world.ship.y), wave = tide(world);
  return { t: world.t, p: f.pressure(w.range) + wave, tide: wave, from: w.from, kt: w.kt, range: w.range, swell: swellFrom(world) };
}
/** Swell runs out from the centre. Close in it is confused, and beyond about 1,000 nm it has died away. */
function swellFrom({ storm, ship }) {
  const dx = storm.x - ship.x, dy = storm.y - ship.y, d = Math.hypot(dx, dy);
  return d < 2 * storm.rmax || d > SWELL_REACH ? null : norm(Math.atan2(dx, dy) / RAD);
}

/** Log an observation, with reading errors unless they are switched off. */
export function observe(world) {
  const now = instruments(world), e = k => world.error ? gauss(world) * k : 0;
  const obs = {
    t: world.t, x: world.ship.x, y: world.ship.y, tide: now.tide,
    p: now.p + e(0.15), from: norm(now.from + e(1.5)), kt: Math.max(0, now.kt * (1 + e(0.04))),
    swell: now.swell == null ? null : norm(now.swell + e(8)), leg: world.leg
  };
  world.log.push(obs);
  if (world.log.length > 500) world.log.shift();
  return obs;
}

function record(world) {
  const { ship, storm } = world, now = instruments(world);
  world.trace.push({
    t: world.t, p: now.p, tide: now.tide, from: now.from, kt: now.kt, range: now.range,
    ship: { x: ship.x, y: ship.y, course: ship.course, through: ship.through },
    storm: { x: storm.x, y: storm.y, heading: storm.heading, speed: storm.speed, pc: storm.pc, rmax: storm.rmax }
  });
  if (world.trace.length > 1600) world.trace.shift();
}

/* ---------- orders ---------- */

/** Give the ship an order. rule is 'danger', 'nav', 'ahead', 'behind', 'hove' or 'own' (own needs course
    and speed). The danger and nav rules keep the relative wind as it shifts, as NP100 does. */
export function giveOrder(world, rule, own = {}) {
  const { ship } = world, now = instruments(world);
  world.order = { rule, at: world.t, wind: now.from };
  world.leg++;
  if (rule === 'hove') { ship.speed = 0; return; }
  ship.speed = own.speed == null ? SEA_SPEED : own.speed;
  if (rule === 'own') ship.course = norm(own.course);
  else if (rule === 'behind') ship.course = adviseFor('behind', { ...now, x: ship.x, y: ship.y }, world.hemi).course;
  else ship.course = norm(now.from - RELATIVE[world.hemi][rule]);
}
function steer(world, from, tell) {
  const { order, ship, hemi } = world;
  if (!order) return;
  if (order.rule === 'danger' || order.rule === 'nav') ship.course = norm(from - RELATIVE[hemi][order.rule]);
  else if (order.rule === 'ahead') {
    /* she runs across the path until the wind has shifted 15° the navigable way, then follows that rule */
    const shifted = diff(from, order.wind) * (hemi === 'N' ? -1 : 1);
    if (shifted >= 15) { world.order = { ...order, rule: 'nav', from: 'ahead' }; tell('across', world.t); }
  }
}

/** Heavy weather slows the ship by up to 70 %, most with wind and sea from ahead. */
export function speedThrough(speed, course, wind) {
  const head = (1 + Math.cos(diff(wind.from, course) * RAD)) / 2;
  return speed * (1 - clamp((wind.kt - 25) / 70, 0, 0.7) * (0.4 + 0.6 * head));
}

const strength = kt => kt >= 64 ? 3 : kt >= 48 ? 2 : kt >= 34 ? 1 : 0;

/** Run the clock. tell(kind, value) hears about 'gale' (1 to 3 as the wind passes 34, 48 and 64 kt),
    'eyewall', 'across' and 'obs'. */
export function run(world, hours, tell = () => {}) {
  const { ship, storm } = world, dt = 1 / TICKS;
  world.owed += hours * TICKS;
  for (; world.owed > 1 - 1e-6; world.owed--) {
    const before = field(storm).wind(ship.x, ship.y);
    steer(world, before.from, tell);
    advance(storm, world.t, dt);
    ship.through = speedThrough(ship.speed, ship.course, field(storm).wind(ship.x, ship.y));
    ship.x += ship.through * Math.sin(ship.course * RAD) * dt;
    ship.y += ship.through * Math.cos(ship.course * RAD) * dt;
    world.t = ++world.ticks / TICKS;
    const now = field(storm).wind(ship.x, ship.y);
    if (now.range < world.closest.range) world.closest = { range: now.range, t: world.t };
    if (strength(now.kt) > strength(before.kt)) tell('gale', strength(now.kt));
    world.worst = Math.max(world.worst, now.kt);
    if (!world.eyewall && now.range < 1.3 * storm.rmax) { world.eyewall = true; tell('eyewall'); }
    else if (now.range > 2 * storm.rmax) world.eyewall = false;
    if (world.ticks % SAMPLE === 0) record(world);
    if (world.t >= world.nextObs - 1e-6) { world.nextObs = world.t + world.every; tell('obs', observe(world)); }
  }
}

/** Ship and storm as they were at time t, from the recorded trace. */
export function stateAt(world, t) {
  const tr = world.trace;
  if (t >= world.t - 1e-6) return { t: world.t, ship: world.ship, storm: world.storm };
  let i = tr.length - 1;
  while (i > 0 && tr[i].t > t) i--;
  const a = tr[i], b = tr[Math.min(i + 1, tr.length - 1)], k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
  const mix = (p, q) => p + (q - p) * k, turn = (p, q) => norm(p + diff(q, p) * k);
  return {
    t: mix(a.t, b.t),
    ship: { ...world.ship, x: mix(a.ship.x, b.ship.x), y: mix(a.ship.y, b.ship.y), course: turn(a.ship.course, b.ship.course), through: mix(a.ship.through, b.ship.through) },
    storm: { ...world.storm, ...a.storm, x: mix(a.storm.x, b.storm.x), y: mix(a.storm.y, b.storm.y), heading: turn(a.storm.heading, b.storm.heading), speed: mix(a.storm.speed, b.storm.speed) }
  };
}

