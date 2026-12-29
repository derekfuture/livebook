// A drawbridge at a city gate, standing upright on the textbook page. The bridge AB turns about its axle A at the foot
// of the wall; two chains run from its end B to the wheels at C, sixty 尺 above A on the wall's edge. The triangle lies in
// one upright plane: the near edge of the bridge, the near chain and the side of the wall, so the chain itself is a.
// Local x = right, y = up, z = towards the reader; lengths are in 尺; A is the origin.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';
import { envFor } from './type.js';

export const M = 0.0017;
export const X0 = -104,
  X1 = 64,
  Y0 = -44,
  Y1 = 99;
export const W = X1 - X0,
  D = Y1 - Y0;
export const TH = Math.PI / 2,
  LB = 60,
  LC = 34,
  LOW = 102; // the bridge comes to rest on the far bank, which is a little lower than the gate
export const gold = '#ffc22e',
  blue = '#7db4ff',
  cyan = '#5ff0d2',
  white = '#fbf6ea';
export const AZ = -0.26; // the reader stands a little to the left, so that the gate shows
const INK_Z = 0.7,
  DEEP = 28, // front to back
  WATER = -17,
  THICK = 2.6;

const rng = (seed) => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

// Ink on the figure's plane: luminous lines with a dark keel; letters drawn last, on top of every line
// and fill. Labels understand subscripts (₁), stacked fractions {top|bottom}, upright function
// names (cos) and digits, and bold vector letters with an arrow over them.
function makeInk(parent) {
  const px = 10;
  const c = document.createElement('canvas');
  c.width = Math.round(W * px);
  c.height = Math.round(D * px);
  const ctx = c.getContext('2d');
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(W, D),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, INK_Z);
  plane.raycast = () => {};
  plane.renderOrder = 3;
  parent.add(plane);
  let letters = [];
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(px, 0, 0, -px, -X0 * px, Y1 * px);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.8) {
    ctx.save();
    ctx.setLineDash(dashed ? [2.2, 1.6] : []);
    ctx.strokeStyle = 'rgba(20,14,8,.55)';
    ctx.lineWidth = weight + 0.5;
    ctx.stroke(path);
    ctx.shadowBlur = dashed ? 0 : 9;
    ctx.shadowColor = col;
    ctx.strokeStyle = col;
    ctx.lineWidth = weight;
    ctx.stroke(path);
    if (!dashed) {
      ctx.shadowBlur = 0;
      ctx.lineWidth = weight * 0.34;
      ctx.strokeStyle = '#fffbea';
      ctx.stroke(path);
    }
    ctx.restore();
  }
  function line(p, q, col = gold, dash = false, weight) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...q);
    stroke(path, col, dash, weight);
  }
  function poly(pts, col = gold, weight = 0.8, dash = false, closed = false) {
    if (pts.length < 2) return;
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    if (closed) path.closePath();
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = white, weight = 0.6, dash = false) {
    const path = new Path2D();
    path.arc(p[0], p[1], r, lo, hi, hi < lo);
    stroke(path, col, dash, weight);
  }
  function fill(pts, color) {
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }
  function dot(p, col = gold, r = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r + 0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,14,8,.6)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.shadowColor = col;
    ctx.shadowBlur = 10;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  // An arrow: a shaft p→q with a filled head at q.
  function arrow(p, q, col = white, weight = 0.8) {
    const dx = q[0] - p[0],
      dy = q[1] - p[1],
      L = Math.hypot(dx, dy);
    if (L < 0.5) return;
    const ux = dx / L,
      uy = dy / L,
      hl = Math.min(4.2, L * 0.4),
      hw = 1.8;
    line(p, [q[0] - ux * hl * 0.8, q[1] - uy * hl * 0.8], col, false, weight);
    const head = [q, [q[0] - ux * hl - uy * hw, q[1] - uy * hl + ux * hw], [q[0] - ux * hl + uy * hw, q[1] - uy * hl - ux * hw]];
    ctx.save();
    ctx.beginPath();
    head.forEach((h, i) => (i ? ctx.lineTo(...h) : ctx.moveTo(...h)));
    ctx.closePath();
    ctx.strokeStyle = 'rgba(20,14,8,.6)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.shadowColor = col;
    ctx.shadowBlur = 8;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function burst(p, t, col = gold, s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * (2.5 + 6 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * 3.4) * Math.cos(a), p[1] + (r + s * 3.4) * Math.sin(a));
    }
    stroke(rays, col, false, 0.6 * s);
    ctx.restore();
  }
  // align: 'center' | 'left' | 'right'. opts.vec: bold letters with an arrow over them.
  function label(p, s, col = white, dx = 0, dy = 0, size = 4, italic = true, align = 'center', opts = {}) {
    letters.push({ rot: opts.rot || 0, p, s, col, dx, dy, size: size * px, italic, align, vec: !!opts.vec });
  }
  function parse(s) {
    const out = [];
    for (let i = 0; i < s.length; ) {
      const ch = s[i];
      if (ch === '{') {
        const j = s.indexOf('}', i);
        const [top, bot] = s.slice(i + 1, j).split('|');
        out.push({ kind: 'frac', top, bot });
        i = j + 1;
      } else {
        const sub = '₀₁₂₃'.indexOf(ch);
        const kind = sub >= 0 ? 'sub' : 'base';
        const last = out[out.length - 1];
        const text = sub >= 0 ? String(sub) : ch;
        if (last && last.kind === kind) last.text += text;
        else out.push({ kind, text });
        i++;
      }
    }
    return out;
  }
  function letter({ p, s, col, dx, dy, size, italic, align, vec, rot }, dry = false) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    if (rot) ctx.rotate(rot);
    ctx.scale(1 / px, -1 / px);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(26,18,10,.92)';
    ctx.fillStyle = col;
    const font = (k, it) => (ctx.font = (it ? 'italic ' : '') + (vec ? '800 ' : '600 ') + Math.round(size * k) + 'px "Times New Roman",Georgia,serif');
    // Letters are italic like the textbook's; cos, the unit m and digits stay upright.
    const runs = (text) => {
      const r = [];
      const marked = text.replace(/cos|sin|m²|\bm\b/g, (w) => '\u0001'.repeat(w.length));
      let i = 0;
      for (const ch of text) {
        const up = marked[i] === '\u0001';
        i += ch.length;
        const it = italic && !up && /[A-Za-z]/.test(ch);
        const last = r[r.length - 1];
        if (last && last.it === it) last.t += ch;
        else r.push({ it, t: ch });
      }
      return r;
    };
    const widthOf = (text, k) =>
      runs(text).reduce((w, q) => {
        font(k, q.it);
        return w + ctx.measureText(q.t).width;
      }, 0);
    const put = (text, x, y, k) => {
      ctx.lineWidth = Math.max(4, size * 0.17 * k);
      for (const q of runs(text)) {
        font(k, q.it);
        ctx.strokeText(q.t, x, y);
        ctx.fillText(q.t, x, y);
        x += ctx.measureText(q.t).width;
      }
    };
    const bar = (x0, x1, y, k) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(26,18,10,.92)';
      ctx.lineWidth = size * 0.16 * k;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = size * 0.06 * k;
      ctx.stroke();
      ctx.restore();
    };
    const parts = parse(s);
    for (const q of parts) {
      if (q.kind === 'frac') q.w = Math.max(widthOf(q.top, 0.82), widthOf(q.bot, 0.82)) + size * 0.16;
      else q.w = widthOf(q.text, q.kind === 'sub' ? 0.62 : 1);
    }
    const total = parts.reduce((w, q) => w + q.w, 0);
    if (dry) {
      ctx.restore();
      return total / px;
    }
    let x = align === 'left' ? 0 : align === 'right' ? -total : -total / 2;
    const x0 = x;
    for (const q of parts) {
      if (q.kind === 'frac') {
        const k = 0.82;
        put(q.top, x + (q.w - widthOf(q.top, k)) / 2, -size * 0.5, k);
        put(q.bot, x + (q.w - widthOf(q.bot, k)) / 2, size * 0.55, k);
        bar(x + size * 0.04, x + q.w - size * 0.04, 0, 1);
      } else put(q.text, x, q.kind === 'sub' ? size * 0.28 : 0, q.kind === 'sub' ? 0.62 : 1);
      x += q.w;
    }
    if (vec && s.length > 1) {
      // The arrow over a vector letter, as the textbook prints it.
      const y = -size * 0.62,
        x1 = x0 + total;
      bar(x0 + size * 0.06, x1 - size * 0.02, y, 1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1 + size * 0.06, y);
      ctx.lineTo(x1 - size * 0.16, y - size * 0.11);
      ctx.lineTo(x1 - size * 0.16, y + size * 0.11);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  return {
    plane,
    ctx,
    clear,
    line,
    poly,
    arc,
    fill,
    dot,
    arrow,
    burst,
    label,
    // A label's width in metres, laid out exactly as it will be drawn.
    measure: (s, size = 4, italic = true) => letter({ p: [0, 0], s, col: white, dx: 0, dy: 0, size: size * px, italic, align: 'center' }, true),
    flush() {
      letters.forEach((l) => letter(l));
      letters = [];
      tex.needsUpdate = true;
    },
  };
}


// Courses of grey city brick or of pale dressed stone, w × h 尺.
function masonry(w, h, { bh = 2.4, bw = 5.6, hue = 205, sat = 9, light = 46, seed = 5, gap = 'rgba(214,212,200,.55)' } = {}) {
  const k = Math.min(16, 2048 / Math.max(w, h)),
    rnd = rng(seed);
  return canvasMap(Math.round(w * k), Math.round(h * k), (g, pw, ph) => {
    g.fillStyle = gap;
    g.fillStyle = `hsl(${hue},${sat}%,${light + 20}%)`;
    g.fillRect(0, 0, pw, ph);
    let row = 0;
    for (let y = ph; y > 0; y -= bh * k, row++)
      for (let x = -(row % 2) * bw * 0.5 * k; x < pw; x += bw * k) {
        const L = light - 4 + rnd() * 9;
        const gr = g.createLinearGradient(0, y - bh * k, 0, y);
        gr.addColorStop(0, `hsl(${hue + rnd() * 14 - 7},${sat}%,${L + 3}%)`);
        gr.addColorStop(1, `hsl(${hue + rnd() * 14 - 7},${sat}%,${L - 4}%)`);
        g.fillStyle = gr;
        g.fillRect(x + 1, y - bh * k + 1, bw * k - 2, bh * k - 2);
        for (let i = 0; i < 7; i++) {
          g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.11)';
          g.fillRect(x + 2 + rnd() * (bw * k - 8), y - bh * k + 2 + rnd() * (bh * k - 5), 2 + rnd() * 5, 1 + rnd());
        }
      }
  });
}
function timber(seed, base = [27, 42, 34], along = 'x') {
  const rnd = rng(seed);
  return canvasMap(512, 256, (g, w, h) => {
    const [H, S, L] = base;
    g.fillStyle = `hsl(${H},${S}%,${L}%)`;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = rnd() * h;
      g.strokeStyle = `hsla(${H + rnd() * 8 - 4},${S}%,${L + (rnd() - 0.55) * 22}%,.35)`;
      g.lineWidth = 0.6 + rnd() * 2.2;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + rnd() * 8 - 4, w * 0.7, y + rnd() * 8 - 4, w, y + rnd() * 5 - 2);
      g.stroke();
    }
  });
}
// A hipped roof: concave slopes, corners lifted, rows of tiles running down to the eaves.
function roofGeometry(hx, hz, ridge, H, lift) {
  const pos = [],
    uv = [],
    idx = [],
    N = 14,
    K = 28;
  const at = (side, u, t) => {
    // u −1…1 along the eave, t 0 at the eave, 1 at the ridge
    const ax = hx + (ridge - hx) * t,
      az = hz * (1 - t) + 0.5 * t;
    const y = H * (0.42 * t + 0.58 * t * t) + lift * Math.abs(u) ** 5 * (1 - t) ** 3;
    return side === 0 ? [u * ax, y, az] : side === 1 ? [ax, y, -u * az] : side === 2 ? [-u * ax, y, -az] : [-ax, y, u * az];
  };
  for (let s = 0; s < 4; s++) {
    const base = pos.length / 3,
      len = s % 2 ? hz : hx;
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= K; i++) {
        const u = -1 + (2 * i) / K,
          t = j / N,
          p = at(s, u, t);
        pos.push(...p);
        uv.push(((s % 2 ? (s === 1 ? -p[2] : p[2]) : s ? -p[0] : p[0]) + len) / 2.4, t * 6);
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < K; i++) {
        const a = base + j * (K + 1) + i;
        idx.push(a, a + 1, a + K + 1, a + 1, a + K + 2, a + K + 1);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function makeBridge(root) {
  const rig = new T.Group();
  root.add(rig);
  const ground = new T.Group();
  rig.add(ground);
  ground.scale.setScalar(M);
  ground.position.set(-((X0 + X1) / 2) * M, -Y0 * M + 0.001, 0);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = ground) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const std = (o, k = 0.35) => envFor(new T.MeshStandardMaterial({ roughness: 0.85, ...o }), k);
  const hidden = () => new T.MeshBasicMaterial({ visible: false });
  const iron = std({ color: '#3b3d42', roughness: 0.45, metalness: 0.75 }, 0.9);
  // A box whose six faces carry masonry at the right size.
  const block = (w, h, d, x, y, z, o, parent = ground) => {
    const f = std({ map: masonry(w, h, o) }),
      e = std({ map: masonry(d, h, { ...o, seed: 11 }) }),
      t = std({ map: masonry(w, d, { ...o, light: (o.light || 46) + 8, seed: 23 }) });
    return add(new T.BoxGeometry(w, h, d), [e, e, t, t, f, f], x, y, z, parent);
  };
  const back = -DEEP / 2;

  // ---- The wall: brick, sixty high from the axle, on stone footings that go down beside the moat ----
  const brick = { hue: 208, sat: 10, light: 41 },
    ashlar = { hue: 44, sat: 8, light: 63, bh: 4.4, bw: 10.5 };
  // Its gate face (x = 0) has an arched passage: the wall is drawn from the side and pushed through.
  const doorW = 15,
    doorH = 26;
  const face = new T.Shape();
  face.moveTo(-DEEP, 0);
  face.lineTo(0, 0);
  face.lineTo(0, LB);
  face.lineTo(-DEEP, LB);
  face.closePath();
  const hole = new T.Path();
  hole.moveTo(back - doorW / 2, 0);
  hole.lineTo(back - doorW / 2, doorH - doorW / 2);
  hole.absarc(back, doorH - doorW / 2, doorW / 2, Math.PI, 0, true);
  hole.lineTo(back + doorW / 2, 0);
  hole.closePath();
  face.holes.push(hole);
  const gateMap = masonry(DEEP, LB, { ...brick, seed: 31 });
  gateMap.wrapS = gateMap.wrapT = T.RepeatWrapping;
  gateMap.repeat.set(1 / DEEP, 1 / LB);
  const gate = add(new T.ShapeGeometry(face, 24), std({ map: gateMap, side: T.DoubleSide }));
  gate.rotation.y = Math.PI / 2;
  gate.scale.x = -1; // (z, y) as drawn
  gate.position.x = 0;
  const wallMap = masonry(LB, LB, brick);
  add(new T.PlaneGeometry(LB, LB), std({ map: wallMap }), LB / 2, LB / 2, 0);
  add(new T.PlaneGeometry(DEEP, LB), std({ map: masonry(DEEP, LB, brick) }), LB, LB / 2, back).rotation.y = Math.PI / 2;
  // Inside the passage: a dark vault and the two leaves of the gate, open, studded.
  const dark = new T.MeshStandardMaterial({ color: '#2a2622', roughness: 1, side: T.DoubleSide });
  const vault = new T.CylinderGeometry(doorW / 2, doorW / 2, 30, 24, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
  add(vault, dark, 15, doorH - doorW / 2, back).rotation.x = Math.PI / 2;
  add(new T.PlaneGeometry(doorW, doorH), new T.MeshStandardMaterial({ color: '#1d1a18', roughness: 1 }), 29, doorH / 2, back).rotation.y = -Math.PI / 2;
  const red = std({ map: timber(3, [8, 52, 30]), roughness: 0.6 }, 0.5);
  const studs = std({ color: '#c79b45', roughness: 0.35, metalness: 0.8 }, 0.9);
  for (const s of [-1, 1]) {
    const leaf = add(new T.BoxGeometry(9, doorH - 5, 0.7), red, 5.4, (doorH - 5) / 2, back + s * (doorW / 2 - 0.6));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) add(new T.SphereGeometry(0.42, 10, 8), studs, -3 + i * 3, -8.5 + j * 3.3, -s * 0.5, leaf);
  }
  block(LB, -Y0, DEEP, LB / 2, Y0 / 2, back, ashlar);
  // A stone string at the foot of the wall and the parapet along its top.
  const pale = std({ color: '#cfc8b6' });
  add(new T.BoxGeometry(LB + 0.4, 1.4, DEEP + 0.4), pale, LB / 2 + 0.2, -0.7, back);
  add(new T.BoxGeometry(LB, 1, DEEP), pale, LB / 2, LB + 0.5, back);
  const merlon = std({ map: masonry(6, 4.4, { ...brick, seed: 41 }) });
  for (let i = 0; i < 7; i++) for (const z of [-0.9, -DEEP + 0.9]) add(new T.BoxGeometry(5.6, 4.2, 1.5), merlon, 5.6 + i * 8.2, LB + 3, z);
  for (let i = 0; i < 3; i++) for (const x of [1.4, LB - 0.9]) add(new T.BoxGeometry(1.5, 4.2, 5.2), merlon, x, LB + 3, -5.6 - i * 8.2);

  // ---- The gate tower: red columns, lattice, a grey hipped roof ----
  const hall = new T.Group();
  hall.position.set(LB / 2 + 1, LB + 1, back);
  ground.add(hall);
  add(new T.BoxGeometry(46, 1.4, 19), pale, 0, 0.7, 0, hall);
  const col = std({ color: '#8d2f22', roughness: 0.5 }, 0.5),
    beam = std({ color: '#2f5d5a', roughness: 0.6 }, 0.4);
  const lattice = canvasMap(256, 256, (g, w) => {
    g.fillStyle = '#e9d9b0';
    g.fillRect(0, 0, w, w);
    g.strokeStyle = '#7a2b1f';
    g.lineWidth = 9;
    for (let i = 0; i <= 8; i++) {
      g.beginPath();
      g.moveTo((i * w) / 8, 0);
      g.lineTo((i * w) / 8, w * 0.68);
      g.moveTo(0, (i * w * 0.68) / 8);
      g.lineTo(w, (i * w * 0.68) / 8);
      g.stroke();
    }
    g.fillStyle = '#7a2b1f';
    g.fillRect(0, w * 0.68, w, w * 0.32);
    g.strokeStyle = '#c79b45';
    g.lineWidth = 3;
    g.strokeRect(18, w * 0.74, w - 36, w * 0.2);
  });
  const pane = std({ map: lattice, roughness: 0.7 });
  const HX = 20,
    HZ = 7.4,
    CH = 12;
  for (const z of [-HZ, HZ])
    for (let i = 0; i < 6; i++) {
      add(new T.CylinderGeometry(0.62, 0.7, CH, 14), col, -HX + i * 8, 1.4 + CH / 2, z, hall);
      if (i < 5) add(new T.PlaneGeometry(6.8, CH - 1.6), pane, -HX + 4 + i * 8, 1.4 + (CH - 1.6) / 2, z * 0.9, hall).rotation.y = z < 0 ? Math.PI : 0;
    }
  for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) add(new T.PlaneGeometry(6, CH - 1.6), pane, x * (HX - 0.7), 1.4 + (CH - 1.6) / 2, z * HZ, hall).rotation.y = (x * Math.PI) / 2;
  add(new T.BoxGeometry(HX * 2 + 2.4, 1.5, HZ * 2 + 2.4), beam, 0, 1.4 + CH, 0, hall);
  for (let i = 0; i < 11; i++) for (const z of [-HZ - 1, HZ + 1]) add(new T.BoxGeometry(1.5, 1.5, 1.7), std({ color: i % 2 ? '#3f7a74' : '#b98d3c' }), -HX + i * 4, 2.9 + CH, z, hall);
  const tiles = canvasMap(64, 64, (g, w) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    [[0, '#2f3538'], [0.22, '#7b8587'], [0.45, '#566062'], [0.6, '#30363a'], [1, '#2f3538']].forEach(([k, c]) => gr.addColorStop(k, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(12,16,18,.55)';
    g.fillRect(0, 0, w, 5);
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  const roofMat = std({ map: tiles, roughness: 0.65, side: T.DoubleSide }, 0.45);
  add(roofGeometry(27, 13.5, 14, 14, 2.6), roofMat, 0, CH + 3.6, 0, hall);
  const ridge = std({ color: '#4a5356', roughness: 0.6 });
  add(new RoundedBoxGeometry(29.5, 1.9, 1.7, 2, 0.4), ridge, 0, CH + 18.2, 0, hall);
  for (const x of [-1, 1]) add(new T.ConeGeometry(1.2, 3.6, 10), ridge, x * 14.4, CH + 20, 0, hall).rotation.z = x * 0.35;

  // ---- The moat, cut open; the far bank is a little lower than the gate ----
  const rad = (LOW - 90) * (Math.PI / 180),
    tipX = -LC * Math.cos(rad),
    bankTop = -LC * Math.sin(rad) - THICK * 0.62,
    bankX = tipX + 4;
  const bankW = bankX - X0;
  block(bankW, bankTop - Y0, DEEP, X0 + bankW / 2, (bankTop + Y0) / 2, back, ashlar);
  add(new T.BoxGeometry(1.8, 1.2, DEEP + 0.4), pale, bankX - 0.6, bankTop - 0.45, back); // the kerb the bridge comes to rest on
  add(new T.BoxGeometry(-bankX, 3, DEEP), pale, bankX / 2, Y0 + 1.5, back);
  const ww = -bankX,
    wh = WATER - Y0 - 3;
  const waterFront = canvasMap(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(176,205,190,.92)');
    gr.addColorStop(0.08, 'rgba(120,160,148,.9)');
    gr.addColorStop(1, 'rgba(66,98,92,.95)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  add(new T.PlaneGeometry(ww, wh), new T.MeshBasicMaterial({ map: waterFront, transparent: true }), bankX / 2, WATER - wh / 2, -0.05);
  add(new T.PlaneGeometry(ww, wh), new T.MeshStandardMaterial({ color: '#5f8178' }), bankX / 2, WATER - wh / 2, -DEEP + 0.1);
  const flow = canvasMap(256, 256, (g, w) => {
    const rnd = rng(901);
    g.fillStyle = 'rgb(128,128,255)';
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < 240; i++) {
      const x = rnd() * w,
        y = rnd() * w,
        r = 5 + rnd() * 20,
        gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${rnd() > 0.5 ? 160 : 96},${rnd() > 0.5 ? 158 : 98},255,.5)`);
      gr.addColorStop(1, 'rgba(128,128,255,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
  flow.colorSpace = T.NoColorSpace;
  flow.wrapS = flow.wrapT = T.RepeatWrapping;
  flow.repeat.set(2, 1.8);
  const water = add(new T.PlaneGeometry(ww, DEEP), std({ color: '#7fa99b', roughness: 0.12, metalness: 0.15, normalMap: flow, normalScale: new T.Vector2(0.5, 0.5) }, 1), bankX / 2, WATER, back);
  water.rotation.x = -Math.PI / 2;

  // ---- The bridge: beams and planks on an iron axle, turning about A ----
  const deck = new T.Group();
  ground.add(deck);
  const plank = [timber(7), timber(19, [30, 38, 40]), timber(29, [25, 44, 31])].map((t) => std({ map: t, roughness: 0.75 }));
  const wide = DEEP - 1.4;
  for (let i = 0; i < 15; i++) add(new T.BoxGeometry(2.1, 1.1, wide), plank[i % 3], 1.7 + i * 2.2, -THICK / 2 + 0.75, back, deck);
  // Seen from the reader's side the near beam's middle line is AB.
  for (const z of [-0.9, back, -DEEP + 0.9]) add(new RoundedBoxGeometry(LC, THICK - 0.9, 1.5, 2, 0.25), plank[1], LC / 2, 0.45, z, deck);
  for (const x of [8, 20, 31]) add(new T.BoxGeometry(1.1, 0.25, wide + 0.2), iron, x, -THICK / 2 + 0.12, back, deck);
  const tip = new T.Group();
  tip.position.set(LC, 0, 0);
  deck.add(tip);
  for (const z of [-0.2, -DEEP + 0.2]) add(new T.TorusGeometry(1.7, 0.42, 12, 28), iron, 0, 0, z, tip);
  const tipPick = add(new T.BoxGeometry(LC * 0.75, 12, 12), hidden(), -LC * 0.3, 0, -2, tip);
  tipPick.userData.pick = true;
  // The axle at A.
  const axle = new T.Group();
  ground.add(axle);
  add(new T.CylinderGeometry(1.5, 1.5, DEEP + 1.6, 24).rotateX(Math.PI / 2), iron, 0, 0, back, axle);
  add(new T.CylinderGeometry(2.6, 2.6, 0.9, 28).rotateX(Math.PI / 2), iron, 0, 0, 0.1, axle);
  add(new T.SphereGeometry(8, 12, 8), hidden(), 0, 0, 0, axle).userData.pick = true;
  // The wheels at C, each in an iron fork let into the wall's edge.
  const wheels = new T.Group();
  wheels.position.set(0, LB, 0);
  ground.add(wheels);
  const spin = [-0.2, -DEEP + 0.2].map((z) => {
    const w = add(new T.TorusGeometry(1.9, 0.55, 12, 28), iron, 0, 0, z, wheels);
    for (let k = 0; k < 3; k++) add(new T.CylinderGeometry(0.22, 0.22, 3.6, 8), iron, 0, 0, 0, w).rotation.z = (k * Math.PI) / 3;
    add(new T.BoxGeometry(5, 0.9, 0.5), iron, 2.4, 0, z - 0.9, wheels);
    return w;
  });
  add(new T.SphereGeometry(8, 12, 8), hidden(), 0, 0, 0, wheels).userData.pick = true;
  // The chains: links of one size, paid out from the wheel, so a longer chain simply has more of them.
  const PITCH = 1.9,
    MAX = 46;
  const link = new T.TorusGeometry(0.86, 0.27, 8, 14).scale(1.45, 1, 1);
  const chains = [-1.3, -DEEP + 0.2].map((z) => {
    const c = new T.InstancedMesh(link, iron, MAX);
    c.userData.z = z;
    c.frustumCulled = false;
    c.raycast = () => {};
    ground.add(c);
    return c;
  });
  const q = new T.Quaternion(),
    qz = new T.Quaternion(),
    qx = new T.Quaternion(),
    X = new T.Vector3(1, 0, 0),
    Z = new T.Vector3(0, 0, 1),
    mat = new T.Matrix4(),
    one = new T.Vector3(1, 1, 1),
    at = new T.Vector3();
  function setAngle(A) {
    const phi = TH + A;
    deck.rotation.z = phi;
    const bx = LC * Math.cos(phi),
      by = LC * Math.sin(phi),
      len = Math.hypot(bx, LB - by),
      dir = Math.atan2(LB - by, -bx),
      n = Math.min(MAX, Math.floor((len - 1.6) / PITCH));
    qz.setFromAxisAngle(Z, dir);
    for (const c of chains) {
      for (let i = 0; i < n; i++) {
        const d = 1.7 + i * PITCH;
        at.set(bx + Math.cos(dir) * d, by + Math.sin(dir) * d, c.userData.z);
        q.copy(qz).multiply(qx.setFromAxisAngle(X, i % 2 ? Math.PI / 2 : 0));
        c.setMatrixAt(i, mat.compose(at, q, one));
      }
      c.count = n;
      c.instanceMatrix.needsUpdate = true;
    }
    for (const w of spin) w.rotation.z = len / 1.9;
  }

  const ink = makeInk(ground);

  // The sign at the foot of the model: what is found or asked on the first line, what to do on the second.
  const cx0 = (X0 + X1) / 2,
    lean = -0.95;
  // It faces the reader, low enough to leave the foot of c² free.
  const easel = new T.Group();
  easel.position.set(cx0 - 3, Y0 + 5, 27);
  easel.rotation.y = AZ;
  ground.add(easel);
  const board = add(new RoundedBoxGeometry(142, 15.4, 1.4, 2, 0.5), std({ map: timber(47, [28, 40, 44]) }), 0, 0, 0, easel);
  board.rotation.x = lean;
  const plate = add(new T.PlaneGeometry(139.4, 13.3), new T.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.74, board);
  function engrave(big, second = '') {
    const tex = canvasMap(1880, 180, (g, w, hh) => {
      g.fillStyle = '#f8efda';
      g.fillRect(0, 0, w, hh);
      const row = (text, y, size, color) => {
        g.save();
        g.translate(0, y - hh / 2);
        drawCaption(g, text, w, hh, { size, two: size, margin: 50, oneRow: true, color, italic: /[a-cA-DHK]/, family: '"Times New Roman","Songti SC","STSong",serif' });
        g.restore();
      };
      row(big, second ? 58 : 90, 72, '#33230f');
      if (second) row(second, 136, 55, '#6d5434');
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }
  // A soft shadow where the model stands on the page.
  const blob = canvasMap(256, 64, (g) => {
    g.filter = 'blur(9px)';
    g.fillStyle = 'rgba(30,28,24,.5)';
    g.fillRect(20, 16, 216, 32);
  });
  const shade = add(new T.PlaneGeometry(W * 1.16, 62), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }), cx0, Y0 + 0.2, back + 4);
  shade.rotation.x = -Math.PI / 2;
  rig.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.noFrame = true;
    if ([].concat(o.material)[0].visible === false || o === ink.plane || o === water || o === shade || o === plate) return;
    o.castShadow = o.receiveShadow = true;
  });
  return {
    ground,
    ink,
    poleB: deck,
    poleC: wheels,
    tripod: axle,
    lightB: tip,
    setAngle,
    engrave,
    tick(dt) {
      flow.offset.x += dt * 0.006;
      flow.offset.y += dt * 0.004;
    },
    dispose() {
      rig.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [].concat(o.material || [])) {
          m.map?.dispose?.();
          m.dispose?.();
        }
      });
    },
  };
}
