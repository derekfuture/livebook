// All positions are in the horizontal plane of the two stations. One chart division is one unit of length.
export const PI = Math.PI,
  TAU = 2 * PI;
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const turn = ([x, y], t) => [x * Math.cos(t) - y * Math.sin(t), y * Math.cos(t) + x * Math.sin(t)];
export const polar = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
export const between = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const lengths = (c, p) => [distance([-c, 0], p), distance([c, 0], p)];

// Before the equation: follow the taut string, not a sample from the standard equation.
// Distance sum on a ray from the midpoint is nondecreasing and strictly increasing once > 2c.
export function taut(a, c, theta) {
  if (c >= a) return null;
  let l = 0,
    h = a;
  for (let i = 0; i < 32; i++) {
    const r = (l + h) / 2;
    const [s, t] = lengths(c, polar(r, theta));
    if (s + t < 2 * a) l = r;
    else h = r;
  }
  return polar(h, theta);
}

// A different construction. Subtract the circle equations to find the radical axis.
// At either internal tangency the two intersections coalesce.
export function crossings(c, r, s) {
  if (c <= 0 || r + s < 2 * c - 1e-10 || Math.abs(r - s) > 2 * c + 1e-10) return [];
  const x = ((r - s) * (r + s)) / (4 * c);
  const h2 = r * r - (x + c) ** 2;
  if (h2 < 1e-10) return [[x, 0]];
  return [
    [x, Math.sqrt(h2)],
    [x, -Math.sqrt(h2)],
  ];
}
export const meter = -3.15;
export const datum = [5 / 2, -3 / 2],
  span = 2;
export const sample = lengths(span, datum).reduce((x, y) => (x + y) / 2);

// Unfold the calibration path as two rigid rods hinged at M.
// At the ruler, its ends must be -a and +a. Thus the joint is at (L-R)/2.
export function unfoldAt(u) {
  const distances = lengths(span, datum);
  const joint = between(datum, [(distances[0] - distances[1]) / 2, meter], u);
  const ends = distances.map((d, i) => {
    const angle = Math.atan2(-datum[1], (i ? span : -span) - datum[0]);
    const [dx, dy] = polar(d, angle * (1 - u) + (i ? 0 : PI) * u);
    return [joint[0] + dx, joint[1] + dy];
  });
  return { joint, ends };
}

// Keep the connected interval actually traversed, including reversals across the branch cut.
export function sweep(s, t) {
  const d = Math.atan2(Math.sin(t - s.theta), Math.cos(t - s.theta));
  s.theta += d;
  s.low = Math.min(s.low, s.theta);
  s.high = Math.max(s.high, s.theta);
  if (s.high - s.low < TAU - 1e-6) return false;
  s.theta = d > 0 ? s.low + TAU : s.high - TAU;
  s.high = s.low + TAU;
  return true;
}

// A continuous sweep starts at the measured split. Store the interval actually
// visited, clipped to the two internal tangencies, even if the hand reverses.
export function sweepRadii(s, x) {
  s.cursor = Math.abs(Math.abs(x) - span) < 0.065 ? Math.sign(x) * span : x;
  s.lo = Math.max(-span, Math.min(s.lo, s.cursor));
  s.hi = Math.min(span, Math.max(s.hi, s.cursor));
  if (s.lo !== -span || s.hi !== span) return false;
  s.cursor = span * Math.sign(s.cursor);
  return true;
}

// The plotter computes ordinates from its equation. The two-circle fix is independent.
export function equationPoint(a, c, offset, sign) {
  // Normalise first so the endpoints give exactly ±1 even with non-integer c.
  const h = offset / c;
  return [a * h, sign * Math.sqrt(Math.max(0, (a * a - c * c) * (1 - h) * (1 + h)))];
}
