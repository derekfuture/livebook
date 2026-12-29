// Pond units: one grid step. Waves run 2 steps a second, so a delay of d seconds means |MF1| - |MF2| = 2d,
// i.e. a = d. All curves are computed from the two circles or from the definition, never drawn by eye.
export const V = 2,
  C = 5;
export const HALF = 9,
  TOP = 7.05,
  BOTTOM = -7.9,
  REACH = 6.8,
  LOW = -5.5;
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// Crossing of two rings round the foci (±c, 0), radii r1 (left) and r2 (right).
export function meet(r1, r2, c = C) {
  if (r1 < 0 || r2 < 0 || r1 + r2 < 2 * c || Math.abs(r1 - r2) > 2 * c) return null;
  const x = ((r1 - r2) * (r1 + r2)) / (4 * c);
  return [x, Math.sqrt(Math.max(0, r1 * r1 - (x + c) ** 2))];
}
// A point on the branch at height y. a = 0 is the perpendicular bisector, a = c the two rays.
export const branchX = (a, y, c = C) => (a <= 0 ? 0 : a * Math.sqrt(1 + (y * y) / Math.max(1e-9, c * c - a * a)));
// One branch as a polyline inside the pond. side: ±1. up: foci on the y axis.
export function branch(a, side = 1, { up = false, from, to, n = 64 } = {}) {
  const pts = [];
  if (a > C) return pts;
  if (a > C - 1e-6) return up ? [[0, side * C], [0, side * REACH]] : [[side * C, 0], [side * HALF, 0]];
  const lo = from ?? (up ? -HALF : LOW),
    hi = to ?? (up ? HALF : REACH);
  for (let i = 0; i <= n; i++) {
    // Denser near the vertex, where the branch bends most.
    const u = (2 * i) / n - 1,
      s = Math.sign(u) * Math.pow(Math.abs(u), 1.35);
    const t = s < 0 ? -s * lo : s * hi;
    const w = side * branchX(a, t);
    if (up ? w > REACH || w < LOW : Math.abs(w) > HALF) continue;
    pts.push(up ? [t, w] : [w, t]);
  }
  return pts;
}
export const FL = [-C, 0],
  FR = [C, 0],
  FU = [0, C],
  FD = [0, -C];
export const P = [Math.sqrt(12.6), Math.sqrt(6.4)];
