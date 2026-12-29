// A diver in true proportion (1 unit = 1 m), seen from the side, facing +x. One skin per limb, bent
// along a smooth path, so knees and hips fold like a body and not like a puppet. The figure's origin
// is always its centre of mass: that is the height the textbook's h(t) speaks of.
import * as T from 'three';

// time, turn of the trunk, hip, knee, curl of the back, arm (0 down the side, π overhead), elbow, half distance of the hands
const KEYS = [
  [0, 0.46, 1.95, 2.45, 0.15, 2.5, 0.15, 0.12],
  [0.1, 0.34, 1.64, 2.05, 0.05, 2.9, 0.05, 0.12],
  [0.19, 0.45, 1.4, 1.65, 0.15, 2.7, 0.1, 0.12],
  [0.34, 1.35, 1.9, 1.85, 0.75, 1.25, 0.35, 0.13],
  [0.44, 2.35, 2.25, 2.35, 0.95, 0.72, 0.62, 0.12],
  [0.7, 5.95, 2.25, 2.35, 0.95, 0.72, 0.62, 0.12],
  [0.84, 7.5, 1.35, 1.2, 0.5, 1.35, 0.5, 0.14],
  [1, 8.42, 0.22, 0.08, 0.05, 2.45, 0.12, 0.13],
  [1.2, 8.9, 0, 0, -0.06, 3.02, 0, 0.05],
  [1.5, 9.2, -0.04, 0, -0.08, 3.12, 0, 0.02],
  [1.82, 9.42, 0, 0, 0, 3.14, 0, 0.02],
];
// Monotone cubic through the keys: no pose overshoots.
function at(t, c) {
  const n = KEYS.length;
  if (t <= 0) return KEYS[0][c] || 0;
  if (t >= KEYS[n - 1][0]) return KEYS[n - 1][c] || 0;
  let i = 0;
  while (t > KEYS[i + 1][0]) i++;
  const d = (k) => (k < 0 || k > n - 2 ? 0 : (KEYS[k + 1][c] - KEYS[k][c]) / (KEYS[k + 1][0] - KEYS[k][0]));
  const m = (k) => {
    const a = d(k - 1),
      b = d(k);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const w = KEYS[i + 1][0] - KEYS[i][0],
    u = (t - KEYS[i][0]) / w,
    u2 = u * u,
    u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * KEYS[i][c] + (u3 - 2 * u2 + u) * w * m(i) + (3 * u2 - 2 * u3) * KEYS[i + 1][c] + (u3 - u2) * w * m(i + 1);
}
const smooth = T.MathUtils.smoothstep,
  lerp = T.MathUtils.lerp;
// [length from the root, half depth front to back, half width]
const TRUNK = [
  [-0.1, 0.03, 0.05],
  [-0.085, 0.075, 0.12],
  [-0.03, 0.105, 0.158],
  [0.04, 0.108, 0.165],
  [0.0401, 0.108, 0.165],
  [0.12, 0.09, 0.145],
  [0.2, 0.086, 0.138],
  [0.29, 0.102, 0.155],
  [0.38, 0.114, 0.172],
  [0.45, 0.102, 0.178],
  [0.505, 0.075, 0.15],
  [0.54, 0.054, 0.08],
  [0.57, 0.05, 0.054],
  [0.64, 0.05, 0.05],
];
const LEG = [
  [0, 0.06, 0.05],
  [0.03, 0.09, 0.078],
  [0.1, 0.092, 0.083],
  [0.1001, 0.092, 0.083],
  [0.22, 0.078, 0.07],
  [0.36, 0.06, 0.055],
  [0.43, 0.055, 0.05],
  [0.5, 0.052, 0.047],
  [0.58, 0.058, 0.05],
  [0.68, 0.047, 0.043],
  [0.78, 0.033, 0.031],
  [0.85, 0.03, 0.03],
  [0.9, 0.037, 0.036],
  [0.98, 0.026, 0.044],
  [1.06, 0.015, 0.036],
  [1.09, 0.004, 0.012],
];
const ARM = [
  [0, 0.04, 0.034],
  [0.03, 0.058, 0.052],
  [0.08, 0.057, 0.05],
  [0.16, 0.046, 0.042],
  [0.27, 0.036, 0.034],
  [0.34, 0.038, 0.035],
  [0.45, 0.028, 0.027],
  [0.52, 0.021, 0.025],
  [0.58, 0.016, 0.04],
  [0.66, 0.012, 0.034],
  [0.71, 0.004, 0.012],
];
const SIDES = 14;
function skin(rings, mat, dark) {
  const geo = new T.BufferGeometry(),
    n = rings.length,
    idx = [],
    col = new Float32Array(n * SIDES * 3),
    A = new T.Color(0xe9b48e),
    B = new T.Color(0x20386b);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < SIDES; j++) {
      (i < dark ? B : A).toArray(col, (i * SIDES + j) * 3);
      if (i < n - 1) {
        const a = i * SIDES + j,
          b = i * SIDES + ((j + 1) % SIDES);
        idx.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
      }
    }
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * SIDES * 3), 3));
  geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * SIDES * 3), 3));
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  geo.setIndex(idx);
  const m = new T.Mesh(geo, mat);
  m.castShadow = true;
  m.frustumCulled = false;
  m.raycast = () => {};
  // path(s) → [x, y, z, angle of the limb from “up”, turning towards +x]
  m.bend = (path) => {
    const p = geo.attributes.position,
      q = geo.attributes.normal;
    rings.forEach(([s, a, b], i) => {
      const [x, y, z, f] = path(s),
        cx = Math.cos(f),
        sy = -Math.sin(f);
      const k0 = rings[Math.max(0, i - 1)],
        k1 = rings[Math.min(n - 1, i + 1)],
        slope = (k1[1] - k0[1]) / Math.max(1e-3, k1[0] - k0[0]);
      for (let j = 0; j < SIDES; j++) {
        const t = (j / SIDES) * Math.PI * 2,
          c = Math.cos(t),
          s1 = Math.sin(t),
          v = i * SIDES + j;
        p.setXYZ(v, x + cx * a * c, y + sy * a * c, z + b * s1);
        const nx = c / a,
          nz = s1 / b,
          l = Math.hypot(nx, nz),
          up = -slope;
        q.setXYZ(v, (cx * nx) / l + Math.sin(f) * up, (sy * nx) / l + Math.cos(f) * up, nz / l);
      }
    });
    p.needsUpdate = q.needsUpdate = true;
  };
  return m;
}
// A path made of straight bones, rounded where they meet.
function bones(x, y, z0, z1, parts) {
  // parts: [length, angle from “up”]
  const total = parts.reduce((a, p) => a + p[0], 0),
    round = 0.05,
    N = 60,
    pts = [[x, y]],
    ang = [];
  const angle = (s) => {
    let e = 0,
      f = parts[0][1];
    for (let i = 0; i < parts.length - 1; i++) {
      e += parts[i][0];
      f += (parts[i + 1][1] - parts[i][1]) * smooth(s, e - round, e + round);
    }
    return f;
  };
  for (let i = 0; i <= N; i++) {
    const s = (total * i) / N;
    ang.push(angle(s));
    if (i) {
      const f = angle(s - total / N / 2),
        q = pts[i - 1];
      pts.push([q[0] + (Math.sin(f) * total) / N, q[1] + (Math.cos(f) * total) / N]);
    }
  }
  return (s) => {
    const u = Math.min(N - 1e-6, Math.max(0, (s / total) * N)),
      i = u | 0,
      k = u - i;
    return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), lerp(z0, z1, s / total), lerp(ang[i], ang[i + 1], k)];
  };
}

// `ghost` gives a silhouette of light in that colour; without it, a person.
export function makeDiver(parent, ghost = null, opacity = 0.42) {
  const mat = ghost ? new T.MeshBasicMaterial({ color: ghost, transparent: true, opacity, depthWrite: true, toneMapped: false }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const body = new T.Group(),
    turn = new T.Group();
  parent.add(turn);
  turn.add(body);
  const trunk = skin(TRUNK, mat, 4),
    legs = [skin(LEG, mat, 3), skin(LEG, mat, 3)],
    arms = [skin(ARM, mat, 0), skin(ARM, mat, 0)];
  body.add(trunk, ...legs, ...arms);
  const face = ghost ? mat : new T.MeshStandardMaterial({ color: 0xe9b48e, roughness: 0.55 }),
    hair = ghost ? mat : new T.MeshStandardMaterial({ color: 0x241c18, roughness: 0.8 });
  const head = new T.Group(),
    ball = (r, mt, sx, sy, sz, x, y, z, ...cut) => {
      const m = new T.Mesh(new T.SphereGeometry(r, 20, 14, ...cut), mt);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.raycast = () => {};
      head.add(m);
      return m;
    };
  ball(0.1, face, 0.94, 1.18, 0.78, 0.012, 0.1, 0);
  if (!ghost) {
    const cap = ball(0.105, hair, 0.98, 1.16, 0.82, 0, 0.106, 0, 0, Math.PI * 2, 0, Math.PI * 0.52);
    cap.rotation.z = 0.5;
    ball(0.016, face, 1.1, 1.2, 0.8, 0.108, 0.092, 0);
  }
  body.add(head);
  body.traverse((o) => {
    if (o.isMesh && ghost) {
      o.castShadow = false;
      o.renderOrder = 6;
    }
  });
  const api = {
    group: turn,
    pose(t) {
      const [rot, hip, knee, curl, arm, elbow, hands] = [1, 2, 3, 4, 5, 6, 7].map((c) => at(t, c)),
        foot = 1 - smooth(t, 0.04, 0.2);
      const PI = Math.PI,
        L = 0.64;
      // The back: a gentle arc, forward.
      const back = (s) => {
        const u = Math.max(0, s) / L,
          f = curl * u,
          n = 12;
        let x = 0,
          y = Math.min(0, s);
        for (let i = 0; i < n; i++) {
          const g = curl * ((u * (i + 0.5)) / n);
          x += (Math.sin(g) * Math.max(0, s)) / n;
          y += (Math.cos(g) * Math.max(0, s)) / n;
        }
        return [x, y, 0, f];
      };
      trunk.bend(back);
      const thigh = PI - hip,
        shin = thigh + knee;
      const legPath = [1, -1].map((k) => bones(0, -0.03, k * 0.082, k * 0.05, [[0.43, thigh], [0.42, shin], [0.24, lerp(shin - 0.18, Math.PI / 2 + rot, foot)]]));
      legs.forEach((l, i) => l.bend(legPath[i]));
      const [sx, sy, , sf] = back(0.462);
      const up = sf + PI - arm;
      const armPath = [1, -1].map((k) => bones(sx, sy, k * 0.175, k * hands, [[0.3, up], [0.25, up - elbow], [0.16, up - elbow]]));
      arms.forEach((l, i) => l.bend(armPath[i]));
      const [hx, hy, , hf] = back(0.6);
      head.position.set(hx, hy, 0);
      head.rotation.z = -hf - curl * 0.25 + (arm > 2 ? 0 : -0.1);
      // Centre of mass from the usual body-segment shares.
      const parts = [
        [0.081, hx + 0.1 * Math.sin(hf), hy + 0.1 * Math.cos(hf)],
        [0.497, ...back(0.24)],
      ];
      for (const [p, list] of [
        [legPath[0], [[0.2, 0.186], [0.62, 0.093], [0.95, 0.029]]],
        [armPath[0], [[0.13, 0.056], [0.41, 0.032], [0.6, 0.012]]],
      ])
        for (const [s, w] of list) parts.push([w * 1.0, ...p(s)]);
      let M = 0,
        cx = 0,
        cy = 0;
      for (const [w, x, y] of parts) {
        M += w;
        cx += w * x;
        cy += w * y;
      }
      body.position.set(-cx / M, -cy / M, 0);
      turn.rotation.z = -rot;
    },
  };
  api.pose(0);
  return api;
}
