// The pond of 三角形的中位线, in cm on the page. B and C stand on opposite banks; AB, AC and DE must stay on the shore
// for every place A may be put, so the bank between B and C is low and the water spreads the other way.
export const B = [-7.5, -2.4], C = [7.5, -2.4];
export const ROOM = { x0: -5.8, x1: 5.8, y0: 4.9, y1: 11.3 }; // where A may stand: F, 15 to the right of D, must stay in the yard
export const HALL = [10.5, -4.8]; // the two pavilions stand half in the water at (±x, y), each behind its landing
const P = [[-7.05, -2.75], [-5.8, -1.9], [-4.2, -1.1], [-2.2, -0.2], [0, 0.2], [2.2, -0.2], [4.2, -1.1], [5.8, -1.9], [7.05, -2.75], [8.2, -3.5], [9.8, -3.9], [11.9, -4.0], [13.1, -5.2], [12.9, -7.1], [10.8, -8.0], [7, -7.7], [1, -8.0], [-4.5, -7.6], [-9.8, -8.0], [-12.6, -7.2], [-13.2, -5.4], [-12, -4.1], [-9.8, -3.9], [-8.2, -3.5]];
// Catmull–Rom through the points.
export const outline = (() => {
  const out = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]];
    for (let k = 0; k < 10; k++) {
      const t = k / 10;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  return out;
})();
