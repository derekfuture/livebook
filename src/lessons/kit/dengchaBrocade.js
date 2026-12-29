// The brocade: one design that comes back to itself after half a turn about its centre. The staircase cuts it
// into two equal cloths, so the roundels only close when the second cloth is turned round and fitted.
// Pearl roundels with a pair of ribbon-bearing birds: a silk design of the 5th to 8th centuries.
import { W, H } from './dengchaMath.js';

const RED = '#b3172c',
  DAMASK = '#c02a3a',
  WINE = '#5a0c1f',
  IVORY = '#f7e8c9',
  CORAL = '#ee8f78',
  TEAL = '#2d8f92',
  DEEP = '#17545f',
  STRAW = '#e6bd82';
const TAU = Math.PI * 2;

export function paintBrocade(px = 128) {
  const c = document.createElement('canvas');
  c.width = Math.round(W * px);
  c.height = Math.round(H * px);
  const g = c.getContext('2d');
  g.scale(px, -px);
  g.translate(W / 2, -H / 2); // origin at the centre, y up
  g.lineJoin = g.lineCap = 'round';
  const fill = (col, f) => {
    g.fillStyle = col;
    g.beginPath();
    f();
    g.fill();
  };
  const dot = (x, y, r, col) => fill(col, () => g.arc(x, y, r, 0, TAU));
  const stroke = (col, w, f) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    f();
    g.stroke();
  };
  // A smooth line through points, as many samples as asked.
  function through(pts, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * (pts.length - 1),
        k = Math.min(pts.length - 2, Math.floor(t)),
        u = t - k;
      const p = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]];
      out.push([0, 1].map((j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * u + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * u * u + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * u * u * u)));
    }
    return out;
  }
  // A band of changing width along such a line.
  function band(pts, width, col, grow = 0) {
    const s = through(pts, 48),
      L = [],
      R = [];
    s.forEach((p, i) => {
      const a = s[Math.max(0, i - 1)],
        b = s[Math.min(s.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = width(i / (s.length - 1)) + grow;
      L.push([p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w]);
      R.unshift([p[0] + ((b[1] - a[1]) / l) * w, p[1] - ((b[0] - a[0]) / l) * w]);
    });
    fill(col, () => [...L, ...R].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))));
  }
  function leaf(x, y, a, len, w, col, tip = 0.5) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    fill(col, () => {
      g.moveTo(0, 0);
      g.bezierCurveTo(len * 0.25, w, len * tip + len * 0.2, w, len, 0);
      g.bezierCurveTo(len * tip + len * 0.2, -w, len * 0.25, -w, 0, 0);
    });
    g.restore();
  }

  // ---- Ground: crimson with a quiet damask of lozenges ----
  g.fillStyle = RED;
  g.fillRect(-W / 2, -H / 2, W, H);
  const s = 0.42;
  for (let i = -24; i <= 24; i++)
    for (let j = -12; j <= 12; j++) {
      const x = i * s,
        y = j * s;
      if ((i + j) % 2) continue;
      fill(DAMASK, () => {
        g.moveTo(x - s * 0.72, y);
        g.lineTo(x, y + s * 0.72);
        g.lineTo(x + s * 0.72, y);
        g.lineTo(x, y - s * 0.72);
      });
      fill(RED, () => {
        g.moveTo(x - s * 0.42, y);
        g.lineTo(x, y + s * 0.42);
        g.lineTo(x + s * 0.42, y);
        g.lineTo(x, y - s * 0.42);
      });
      dot(x, y, 0.045, '#d8545a');
    }

  // ---- Roundels ----
  function pearls(x, y, r0, r1, n) {
    dot(x, y, r1 + 0.1, IVORY);
    dot(x, y, r1 + 0.045, WINE);
    const r = (r0 + r1) / 2,
      w = (r1 - r0) / 2;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * TAU;
      dot(x + r * Math.cos(a), y + r * Math.sin(a), w * 0.78, IVORY);
      dot(x + r * Math.cos(a), y + r * Math.sin(a), w * 0.36, CORAL);
    }
    dot(x, y, r0 + 0.03, IVORY);
    dot(x, y, r0 - 0.03, WINE);
  }
  pearls(0, 0, 3.0, 3.5, 36);
  // Fine scrolls inside the big roundel, drawn once and turned once.
  const turned = (f) => {
    for (const k of [0, 1]) {
      g.save();
      if (k) g.rotate(Math.PI);
      f();
      g.restore();
    }
  };
  function flower(x, y, r, a = 0) {
    for (const [n, len, w, col, o] of [
      [8, 1, 0.34, IVORY, 0],
      [8, 0.92, 0.27, CORAL, 0],
      [8, 0.72, 0.22, TEAL, 0.5],
      [8, 0.6, 0.15, IVORY, 0.5],
      [8, 0.44, 0.13, RED, 0],
    ])
      for (let i = 0; i < n; i++) leaf(x, y, a + ((i + o) / n) * TAU, r * len, r * w, col, 0.55);
    dot(x, y, r * 0.2, IVORY);
    dot(x, y, r * 0.13, STRAW);
  }
  function side(x) {
    pearls(x, 0, 1.78, 2.14, 26);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const px = x + 1.05 * Math.cos(a),
        py = 1.05 * Math.sin(a);
      dot(px, py, 0.5, IVORY);
      dot(px, py, 0.44, CORAL);
      dot(px, py, 0.31, IVORY);
      dot(px, py, 0.25, RED);
    }
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * TAU;
      leaf(x, 0, a, 1.68, 0.3, IVORY, 0.62);
      leaf(x, 0, a, 1.6, 0.235, TEAL, 0.62);
      leaf(x, 0, a, 1.4, 0.13, DEEP, 0.6);
    }
    dot(x, 0, 0.94, IVORY);
    dot(x, 0, 0.88, WINE);
    flower(x, 0, 0.82, 0);
  }
  side(-5.92);
  side(5.92);

  // ---- One bird; the other is the same bird after half a turn ----
  function bird() {
    // Tail: long plumes sweeping round the ring, each with an eye.
    const plumes = [
      [[-0.7, 1.12], [-1.5, 1.42], [-2.3, 0.95], [-2.62, 0.05], [-2.42, -0.72]],
      [[-0.7, 1.04], [-1.42, 1.12], [-1.98, 0.62], [-2.12, -0.08], [-1.82, -0.78]],
      [[-0.68, 0.96], [-1.18, 0.82], [-1.56, 0.4], [-1.56, -0.12], [-1.22, -0.56]],
    ];
    plumes.forEach((p, i) => {
      const w = (t) => 0.07 + 0.14 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.05)) + 0.04 * t;
      band(p, w, IVORY, 0.045);
      band(p, w, [CORAL, TEAL, CORAL][i]);
      band(p, (t) => 0.028 + 0.02 * t, IVORY);
      const line = through(p, 48);
      for (let k = 1; k < 9; k++) {
        const q = line[6 + k * 4],
          q2 = line[7 + k * 4],
          a = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
        for (const d of [1, -1]) leaf(q[0], q[1], a + d * 0.75, 0.25, 0.035, IVORY);
      }
      const e = p[p.length - 1];
      for (const [r, col] of [[0.33, IVORY], [0.28, TEAL], [0.18, WINE], [0.09, STRAW]]) dot(e[0], e[1], r, col);
    });
    // The wing, raised: long primaries, then two rows of coverts.
    const root = [-0.02, 1.12];
    for (const [n, a0, a1, len, w, cols] of [
      [10, 2.86, 1.36, 1.62, 0.18, [DEEP, TEAL]],
      [9, 2.8, 1.38, 1.1, 0.165, [CORAL, CORAL]],
      [7, 2.72, 1.42, 0.68, 0.15, [STRAW, STRAW]],
    ])
      for (let i = 0; i < n; i++) {
        const a = a0 + ((a1 - a0) * i) / (n - 1),
          l = len * (0.86 + 0.14 * Math.sin((Math.PI * (i + 1)) / n));
        leaf(root[0], root[1], a, l, w, IVORY, 0.7);
        leaf(root[0], root[1], a, l - 0.07, w - 0.042, cols[i % 2], 0.7);
        leaf(root[0], root[1], a, l - 0.22, 0.024, IVORY, 0.7);
      }
    // Body, chest and the bent neck.
    const spine = [[-0.98, 1.04], [-0.42, 0.92], [0.3, 0.9], [0.86, 1.2], [1.02, 1.66], [1.28, 2.0], [1.66, 1.98]];
    const girth = (t) => (t < 0.55 ? 0.1 + 0.27 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.5 + 0.08)), 0.8) : 0.125 + 0.1 * Math.max(0, 0.75 - t) * 5 * 0.9);
    band(spine, girth, IVORY, 0.05);
    band(spine, girth, '#f0d3a4');
    band(spine.slice(0, 5), (t) => 0.02 + girth(t * 0.66) * 0.52, CORAL);
    const body = through(spine, 48);
    for (let i = 5; i < 30; i += 2) {
      const q = body[i],
        q2 = body[i + 1],
        a = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
      for (const d of [0.085, -0.085]) {
        const x = q[0] - Math.sin(a) * d,
          y = q[1] + Math.cos(a) * d;
        stroke(IVORY, 0.026, () => g.arc(x, y, 0.07, a - 1.2, a + 1.2));
      }
    }
    // Head: crest, eye, beak and the ribbon it carries.
    dot(1.64, 1.96, 0.2, IVORY);
    dot(1.64, 1.96, 0.16, '#f0d3a4');
    for (const [a, l] of [[2.3, 0.36], [1.85, 0.44], [1.4, 0.36]]) {
      leaf(1.58, 2.06, a, l, 0.05, IVORY, 0.75);
      dot(1.58 + l * Math.cos(a), 2.06 + l * Math.sin(a), 0.06, CORAL);
    }
    const tie = [[2.02, 1.74], [2.32, 1.56], [2.24, 1.3], [2.5, 1.12]],
      tie2 = [[2.02, 1.74], [1.94, 1.45], [1.7, 1.3], [1.62, 1.04]];
    for (const [q, col] of [[tie, TEAL], [tie2, CORAL]]) {
      band(q, () => 0.085, IVORY);
      band(q, () => 0.045, col);
    }
    leaf(1.74, 1.96, -0.62, 0.38, 0.085, IVORY, 0.3);
    dot(1.68, 2.0, 0.05, WINE);
    dot(2.03, 1.73, 0.11, IVORY);
    dot(2.03, 1.73, 0.065, TEAL);
  }
  turned(bird);
  flower(0, 0, 0.6);

  // ---- Between the roundels ----
  turned(() => {
    for (const [x, y] of [[-3.72, 2.78], [3.72, 2.78]]) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + Math.PI / 4;
        leaf(x, y, a, 0.92, 0.27, IVORY, 0.6);
        leaf(x, y, a, 0.84, 0.205, TEAL, 0.6);
        leaf(x, y, a, 0.64, 0.09, IVORY, 0.6);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        leaf(x, y, a, 0.72, 0.2, IVORY, 0.6);
        leaf(x, y, a, 0.65, 0.145, CORAL, 0.6);
      }
      dot(x, y, 0.2, IVORY);
      dot(x, y, 0.13, WINE);
    }
    // Clouds above the side roundels.
    for (const x of [-7.75, -5.92, 5.92, 7.75]) {
      const y = x > -7 && x < 7 ? 2.95 : 2.35,
        k = x > -7 && x < 7 ? 1 : 0.72;
      const puff = (dx, dy, r) => {
        dot(x + dx * k, y + dy * k, r * k + 0.05, IVORY);
      };
      const all = [[0, 0.1, 0.36], [-0.5, -0.05, 0.26], [0.5, -0.05, 0.26], [-0.9, -0.14, 0.16], [0.9, -0.14, 0.16]];
      all.forEach((p) => puff(p[0], p[1], p[2]));
      all.forEach((p, i) => dot(x + p[0] * k, y + p[1] * k, p[2] * k, i % 2 ? CORAL : DEEP));
      all.forEach((p) => stroke(IVORY, 0.05, () => g.arc(x + p[0] * k, y + p[1] * k, p[2] * k * 0.5, -0.4, 4.3)));
    }
    // The woven edge.
    g.fillStyle = WINE;
    g.fillRect(-W / 2, H / 2 - 0.36, W, 0.4);
    g.fillStyle = IVORY;
    g.fillRect(-W / 2, H / 2 - 0.41, W, 0.05);
    for (let i = 0; i < 40; i++) {
      const x = -W / 2 + ((i + 0.5) / 40) * W;
      dot(x, H / 2 - 0.18, 0.1, i % 2 ? IVORY : CORAL);
      dot(x, H / 2 - 0.18, 0.045, i % 2 ? CORAL : WINE);
    }
  });
  return c;
}
