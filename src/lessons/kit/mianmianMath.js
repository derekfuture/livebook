// The gate's geometry, free of three.js so a script can check it.
// Gate frame: the foot of the door pivot is the origin, y is up (the floor is level), x runs along the
// door frame, z comes towards the reader. The door is one unit wide.
//   tau: how far the pivot leans towards +x;  th: how far the door is opened from the frame.
export const DOOR_W = 1,
  DOOR_LOW = 0.05,
  DOOR_TOP = 1.5,
  BEAM = 1.7,
  LEAN = (9 * Math.PI) / 180;

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const len = (a) => Math.sqrt(dot(a, a));
export const unit = (a) => mul(a, 1 / (len(a) || 1));
export const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b)))));
export const UP = [0, 1, 0];

// The pivot, the door's own direction square to it, and the normal of the measured face (it looks into the opening).
export const pivot = (tau) => [Math.sin(tau), Math.cos(tau), 0];
export function leaf(tau, th) {
  const a = pivot(tau),
    e = [Math.cos(tau), -Math.sin(tau), 0];
  const d = [e[0] * Math.cos(th), e[1] * Math.cos(th), Math.sin(th)];
  return { a, d, n: cross(a, d) };
}
// Where the door's plane meets the floor: the edge m of the dihedral angle between door and floor.
export function edgeOnFloor(tau, th) {
  const { a, d } = leaf(tau, th);
  return unit(plus(d, mul(a, -d[1] / a[1])));
}
// Dihedral angle door–floor, measured on the side the door leans to: both rays square to the edge m.
export function doorFloor(tau, th) {
  const { a, n } = leaf(tau, th),
    m = edgeOnFloor(tau, th);
  const inDoor = unit(plus(a, mul(m, -dot(a, m))));
  let inFloor = unit(cross(UP, m));
  if (dot(inFloor, n) < 0) inFloor = mul(inFloor, -1);
  return { m, inDoor, inFloor, angle: angle(inDoor, inFloor) };
}
// A leaning door sinks as it closes; this is where its lower corner touches the floor.
export function scrape(tau) {
  if (tau < 1e-4) return 0;
  const c = (DOOR_LOW * Math.cos(tau)) / (DOOR_W * Math.sin(tau));
  return c >= 1 ? 0 : Math.acos(c);
}
// A ray from O in the door face or in the frame plane, raised by e above the square position.
export const inDoor = (th, e) => [Math.cos(e) * Math.cos(th), Math.sin(e), Math.cos(e) * Math.sin(th)];
export const inFrame = (e) => [Math.cos(e), Math.sin(e), 0];
