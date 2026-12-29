// One day's cloth hangs from the top edge; lengths are in 尺, days count from 0.
export const A1 = 5,
  AN = 1,
  DAYS = 30,
  SUM = 6; // a1 + an: the height of the frame
export const W = 17, // the frame's width in scene units, whatever the number of days
  U = 1.35, // one 尺
  H = SUM * U,
  TOP = H / 2;
export const step = (n, an = AN) => (an - A1) / (n - 1);
export const day = (k, n, an = AN) => A1 + k * step(n, an);
export const total = (n, an = AN) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += day(k, n, an);
  return s;
};
// How much hangs below the level, and how much is missing above it.
export const over = (level, n) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += Math.max(0, day(k, n) - level);
  return s;
};
export const under = (level, n) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += Math.max(0, level - day(k, n));
  return s;
};
export const colX = (k, n) => ((k + 0.5) / n - 0.5) * W;
export const yOf = (chi) => TOP - chi * U;
export const chiOf = (y) => (TOP - y) / U;
