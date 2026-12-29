// One line of light: the point (x, sin x, −cos x). Seen along the walk it is the unit circle, from the side
// y = sin x, from straight above y = cos x. Every picture on the page is computed from here.
export const PI = Math.PI,
  TAU = 2 * Math.PI;
export const D = 1.35; // half the height of a wall; the centre of the circle is that far from every board
export const EDGE = 0.62; // how far the boards run on beyond the measured stretch
export const KEYS = [0, PI / 2, PI, (3 * PI) / 2, TAU];

export const point = (x) => [x, Math.sin(x), -Math.cos(x)];

// The smooth curve through a few points: the natural cubic spline, which is what a flexible rule draws.
export function spline(xs, ys) {
  const n = xs.length,
    m = new Array(n).fill(0),
    a = [],
    b = [],
    c = [],
    d = [];
  for (let i = 1; i < n - 1; i++) {
    const h0 = xs[i] - xs[i - 1],
      h1 = xs[i + 1] - xs[i];
    a[i] = h0 / 6;
    b[i] = (h0 + h1) / 3;
    c[i] = h1 / 6;
    d[i] = (ys[i + 1] - ys[i]) / h1 - (ys[i] - ys[i - 1]) / h0;
  }
  for (let i = 2; i < n - 1; i++) {
    const w = a[i] / b[i - 1];
    b[i] -= w * c[i - 1];
    d[i] -= w * d[i - 1];
  }
  for (let i = n - 2; i > 0; i--) m[i] = (d[i] - (i < n - 2 ? c[i] * m[i + 1] : 0)) / b[i];
  return (x) => {
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i],
      u = (xs[i + 1] - x) / h,
      v = (x - xs[i]) / h;
    return u * ys[i] + v * ys[i + 1] + (((u * u * u - u) * m[i] + (v * v * v - v) * m[i + 1]) * h * h) / 6;
  };
}
// The smooth curve through (0,0), three chosen points of the sine curve and (2π,0).
export function through(mid) {
  const xs = [0, ...mid, TAU];
  return spline(xs, xs.map(Math.sin));
}
export function worst(mid) {
  const f = through(mid);
  let e = 0;
  for (let i = 0; i <= 400; i++) {
    const x = (i / 400) * TAU;
    e = Math.max(e, Math.abs(f(x) - Math.sin(x)));
  }
  return e;
}

// The circle rolls along the x axis and lays its circumference down behind it: laid + still wound = 2π always.
// k: 0 the circle standing at (cx, 0), 0.22 set down on the origin, 1 rolled to (2π, 0).
export function unroll(k, cx, n = 72) {
  const lift = Math.min(1, k / 0.22),
    e = lift * lift * (3 - 2 * lift),
    r = k > 0.22 ? (k - 0.22) / 0.78 : 0,
    s = TAU * r * r * (3 - 2 * r),
    c = [cx * (1 - e) + s, e + 0.35 * Math.sin(PI * e)],
    wound = [];
  // From the point it touches with, on round; before it is set down the seam turns from A to the bottom.
  const a0 = (-PI / 2) * e;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((TAU - s) * i) / n;
    wound.push([c[0] + Math.cos(a), c[1] + Math.sin(a)]);
  }
  return { laid: s, wound, centre: c };
}
