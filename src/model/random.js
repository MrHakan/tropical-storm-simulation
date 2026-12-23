/* Seeded random numbers. The generator's state is one integer on the object that uses it, so a watch
   can be copied, replayed, or given to a whole class by its number and come out the same. */

/** Next number in [0, 1), advancing o.seed. */
export function draw(o) {
  o.seed = (o.seed + 0x6D2B79F5) >>> 0;
  let t = o.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** Normally distributed number, mean 0 and standard deviation 1. */
export function gauss(o) {
  let u = 0;
  while (!u) u = draw(o);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * draw(o));
}
