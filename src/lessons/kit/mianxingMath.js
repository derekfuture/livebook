// The folding screen's geometry, free of three.js so a script can check it.
// Yard frame: y is up and the stone floor α is y = 0; x runs to the reader's right, z comes towards the reader.
// Leaf 0 is the rightmost; the others follow to the left. Each leaf is a plane through two neighbouring fold lines.
//   k[i]: how far leaf i is turned from the line of the whole screen, odd leaves the other way round. All 0: one plane, β.
//   yaw: how far the whole screen is turned about the vertical, positive when its right end goes back.
import { dot, cross, mul, plus, minus, len, unit, angle, UP } from './mianmianMath.js';
export { dot, cross, mul, plus, minus, len, unit, angle, UP };
const R = Math.PI / 180;
export const N = 6,
  W = 0.6, // from fold line to fold line
  HALF = (N * W) / 2,
  H = 1.76,
  THIN = 0.014, // half the frame's thickness
  GAP = 0.021, // from a fold line to the frame's edge
  YAW = 23 * R,
  FOLD = 27 * R, // the turn of every leaf once the screen has been folded
  KMIN = 14 * R, // pushed about freely, the leaves are never flat again and never shut
  KMAX = 47 * R;

export const even = (k) => new Array(N).fill(k);
// The angle between two neighbouring leaves.
export const phi = (k, j) => Math.PI - k[j] - k[j + 1];
const turn = (k, i, yaw) => yaw + (i % 2 ? -1 : 1) * k[i];
// Where every leaf stands: its right and left fold line on the floor. The whole screen keeps its middle at (0, zc).
export function chain(k, zc = 0, yaw = 0) {
  const leaves = [];
  let p = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const s = turn(k, i, yaw),
      q = plus(p, mul([-Math.cos(s), 0, Math.sin(s)], W));
    leaves.push({ right: p, left: q, n: [Math.sin(s), 0, Math.cos(s)] });
    p = q;
  }
  let a = [1e9, 1e9],
    b = [-1e9, -1e9];
  for (const l of leaves)
    for (const c of [l.right, l.left]) {
      a = [Math.min(a[0], c[0]), Math.min(a[1], c[2])];
      b = [Math.max(b[0], c[0]), Math.max(b[1], c[2])];
    }
  const s = [-(a[0] + b[0]) / 2, 0, zc - (a[1] + b[1]) / 2];
  for (const l of leaves) {
    l.right = plus(l.right, s);
    l.left = plus(l.left, s);
    l.mid = mul(plus(l.right, l.left), 0.5);
  }
  return { leaves, folds: leaves.slice(0, N - 1).map((l) => l.left), span: b[0] - a[0], near: b[1] + s[2], back: a[1] + s[2] };
}
// Places on the screen are measured along a from the middle of the flat screen, and upwards.
export const middle = (i) => ((N - 1) / 2 - i) * W; // the middle of leaf i
export const leafAt = (x) => Math.max(0, Math.min(N - 1, Math.floor((HALF - x) / W)));
export const foldAt = (j) => HALF - (j + 1) * W;
// The plane of leaf i as a frame: a runs along e, v lies in the leaf square to a, n looks out of its front.
// While the screen is flat every leaf gives the same frame. tau: how far the screen is tipped forward about a.
export function face(leaf, i, tau = 0) {
  const e = unit(minus(leaf.right, leaf.left)),
    n0 = leaf.n;
  return { o: minus(leaf.mid, mul(e, middle(i))), e, v: plus(mul(UP, Math.cos(tau)), mul(n0, Math.sin(tau))), n: plus(mul(n0, Math.cos(tau)), mul(UP, -Math.sin(tau))), n0 };
}
export const onFace = (f, x, y) => plus(f.o, plus(mul(f.e, x), mul(f.v, y)));
export const inFace = (f, p) => {
  const d = minus(p, f.o);
  return [dot(d, f.e), dot(d, f.v)];
};
// The angle a line in β makes with a, 0 to 90 degrees, and where it meets a (null when parallel).
export function against(p, q) {
  const dx = q[0] - p[0],
    dy = q[1] - p[1];
  return { angle: Math.atan2(Math.abs(dy), Math.abs(dx)), foot: Math.abs(dy) < 1e-9 ? null : p[0] - (p[1] * dx) / dy };
}
// Angle between a direction and the floor.
export const toFloor = (d) => Math.asin(Math.min(1, Math.abs(d[1]) / len(d)));
