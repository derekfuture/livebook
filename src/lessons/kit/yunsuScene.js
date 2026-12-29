// The water wheel again, now with its three knobs in hand: where the gold tube starts (φ), how far
// the sluice gate is lifted (ω), and how far out along the spoke the brass ring rides (A). One
// vertical board plane, board units are math units (1 = the wheel's radius); the axle height is the
// x axis, time runs to the right from x = 0. The stream is cut open along the front, so that the gate, the
// opening under it and the water that turns the wheel are all in sight.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';
import { dressedStone } from './channel.js';

export const U = 0.035,
  hub = [-2.5, 0],
  tau = Math.PI * 2;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  jade = '#5cd0b3',
  rose = '#f29db4';
export const notches = [0, 0.5, 1, 2, 3];
const BED = -2.5,
  SILL = -1.5, // the race under the gate and the wheel: shallow, so that the water strikes the tubes
  SILL_END = -1.12,
  UP = -0.04, // the level above the gate
  DOWN = -0.86; // and below it
const gateX = -5.3,
  gateH = 1.62,
  gateY0 = SILL + gateH / 2, // shut: its foot stands on the sill
  gateStep = 0.36,
  knobY = 1.22; // the brass knob, above the middle of the board
export const PLACE = { x0: -6.5, x1: 7.35, front: 0.95, back: -2.2, base: innerWidth < 760 ? -4.25 : -3.72, top: 2.95 };
const CUT = 0.6; // the cut face of the stream
const span = [-6.55, -2.62, 7.5, 3.1];
const FRAC = /(\d*π|\d+)\/(\d+|ω)/g;

function sky() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  [
    [0, '#f5efe2'],
    [0.48, '#d9cfb9'],
    [0.56, '#7d7a62'],
    [1, '#4b4637'],
  ].forEach(([k, t]) => gr.addColorStop(k, t));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function grain(base, dark, n = 90) {
  return canvasMap(256, 256, (g, w) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < n; i++) {
      g.strokeStyle = dark;
      g.globalAlpha = 0.08 + ((i * 37) % 10) / 60;
      g.lineWidth = 1 + ((i * 13) % 3);
      const y = (i * 53) % w;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 2);
      g.stroke();
    }
  });
}
// Ink in the board plane. Letters are drawn last; fractions inside labels are stacked, and
// subscript digits (Q₀, P₀) are set small and low.
function makeInk(parent) {
  const [x0, y0, x1, y1] = span,
    phone = innerWidth < 760,
    px = phone ? 95 : 190; // a phone shows it small: a finer canvas would only shimmer
  const c = document.createElement('canvas');
  c.width = Math.round((x1 - x0) * px);
  c.height = Math.round((y1 - y0) * px);
  const ctx = c.getContext('2d');
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(x1 - x0, y1 - y0),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.set((x0 + x1) / 2, (y0 + y1) / 2, CUT + 0.05);
  plane.raycast = () => {};
  plane.renderOrder = 3;
  parent.add(plane);
  let letters = [];
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(px, 0, 0, -px, -x0 * px, y1 * px);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.05) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.1, 0.08] : []);
    ctx.strokeStyle = 'rgba(22,26,20,.55)';
    ctx.lineWidth = weight + 0.03;
    ctx.stroke(path);
    ctx.shadowBlur = dashed ? 0 : 10;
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
  function arrow(p, q, col = white, weight = 0.04) {
    line(p, q, col, false, weight);
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]),
      s = 0.16;
    line(q, [q[0] - s * Math.cos(a - 0.45), q[1] - s * Math.sin(a - 0.45)], col, false, weight);
    line(q, [q[0] - s * Math.cos(a + 0.45), q[1] - s * Math.sin(a + 0.45)], col, false, weight);
  }
  function curve(f, a, b, col = gold, weight = 0.065, dash = false) {
    if (b <= a) return;
    const path = new Path2D(),
      n = Math.max(8, Math.ceil((b - a) * 40));
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      i ? path.lineTo(x, f(x)) : path.moveTo(x, f(x));
    }
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = gold, weight = 0.05, dash = false) {
    const path = new Path2D();
    path.arc(p[0], p[1], r, lo, hi, hi < lo);
    stroke(path, col, dash, weight);
  }
  function dot(p, col = gold, r = 0.06) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, tau);
    ctx.shadowColor = col;
    ctx.shadowBlur = 10;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function burst(p, t, col = gold, s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * (0.1 + 0.26 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * 0.14) * Math.cos(a), p[1] + (r + s * 0.14) * Math.sin(a));
    }
    stroke(rays, col, false, 0.035 * s);
    ctx.restore();
  }
  function label(p, s, col = white, dx = 0, dy = 0, size = 60, italic = false) {
    letters.push([p, s, col, dx, dy, size * (phone ? 1.95 : 1.08), italic]);
  }
  function letter([p, s, col, dx, dy, size, italic]) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    ctx.scale(1 / 190, -1 / 190);
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(26,30,24,.9)';
    ctx.fillStyle = col;
    const font = (k) => (ctx.font = (italic ? 'italic ' : '') + '600 ' + Math.round(size * k) + 'px "Times New Roman",Georgia,serif');
    // Break the label into plain runs, stacked fractions and subscript digits.
    const parts = [];
    let last = 0;
    const plain = (str) => {
      for (const ch of str) {
        const sub = '₀₁₂'.indexOf(ch);
        const kind = sub >= 0 ? 'sub' : 'base',
          text = sub >= 0 ? String(sub) : ch;
        const prev = parts[parts.length - 1];
        if (prev && prev.kind === kind) prev.text += text;
        else parts.push({ kind, text });
      }
    };
    for (const m of s.matchAll(FRAC)) {
      plain(s.slice(last, m.index));
      parts.push({ kind: 'frac', n: m[1], d: m[2] });
      last = m.index + m[0].length;
    }
    plain(s.slice(last));
    for (const part of parts) {
      if (part.kind === 'frac') {
        font(innerWidth < 760 ? 0.82 : 0.66);
        part.w = Math.max(ctx.measureText(part.n).width, ctx.measureText(part.d).width) + size * 0.26;
      } else {
        font(part.kind === 'sub' ? 0.62 : 1);
        part.w = ctx.measureText(part.text).width;
      }
    }
    let x = -parts.reduce((s2, q) => s2 + q.w, 0) / 2;
    for (const part of parts) {
      if (part.kind === 'frac') {
        font(innerWidth < 760 ? 0.82 : 0.66);
        ctx.textAlign = 'center';
        const cx = x + part.w / 2;
        for (const [t, y] of [
          [part.n, -size * 0.36],
          [part.d, size * 0.4],
        ]) {
          ctx.strokeText(t, cx, y);
          ctx.fillText(t, cx, y);
        }
        const bw = part.w - size * 0.18;
        ctx.strokeRect(cx - bw / 2, -1.5, bw, 3);
        ctx.fillRect(cx - bw / 2, -1.5, bw, 3);
      } else {
        font(part.kind === 'sub' ? 0.62 : 1);
        ctx.textAlign = 'left';
        const y = part.kind === 'sub' ? size * 0.28 : 0;
        ctx.strokeText(part.text, x, y);
        ctx.fillText(part.text, x, y);
      }
      x += part.w;
    }
    ctx.restore();
  }
  return {
    ctx,
    clear,
    line,
    arrow,
    curve,
    arc,
    dot,
    burst,
    label,
    flush() {
      letters.forEach(letter);
      letters = [];
      tex.needsUpdate = true;
    },
  };
}

export function makeWheelScene(root) {
  const env = sky();
  const wood = new T.MeshStandardMaterial({ map: grain('#8a6a45', '#4e3820'), roughness: 0.78, envMap: env, envMapIntensity: 0.25 });
  const wheelWood = new T.MeshStandardMaterial({ map: grain('#c0935a', '#7a5528'), roughness: 0.7, envMap: env, envMapIntensity: 0.35 });
  const darkWood = new T.MeshStandardMaterial({ map: grain('#5e4429', '#2e2012'), roughness: 0.8, envMap: env, envMapIntensity: 0.2 });
  const bamboo = new T.MeshStandardMaterial({ color: 0xd8bf72, roughness: 0.55, envMap: env, envMapIntensity: 0.4 });
  const brass = new T.MeshStandardMaterial({ color: 0xd8b26a, roughness: 0.25, metalness: 0.85, envMap: env, envMapIntensity: 1.1 });
  const rig = new T.Group();
  root.add(rig);
  const board = new T.Group();
  rig.add(board);
  board.scale.setScalar(U);
  board.position.set(-((PLACE.x0 + PLACE.x1) / 2) * U, -PLACE.base * U, -((PLACE.front + PLACE.back) / 2) * U);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = board) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const { x0, x1, front, back, base } = PLACE,
    mid = (x0 + x1) / 2;
  const quiet = (m) => {
    m.raycast = () => {};
    m.receiveShadow = true;
    m.userData.qaSupport = true;
    return m;
  };
  // ---- The stone bed, with the sentence cut into its front; a low wall behind the water ----
  const face = dressedStone(2, 7, 40),
    pale = dressedStone(1, 9, 66);
  const slab = (w, h, d, x, y, z, map, k = 1) => {
    const geo = new RoundedBoxGeometry(w, h, d, 3, 0.05),
      q = geo.attributes.position,
      uv = geo.attributes.uv;
    for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / 9, k * (q.getY(i) / h + 0.5 + q.getZ(i) * 0.12));
    return quiet(add(geo, new T.MeshStandardMaterial({ map, roughness: 0.88 }), x, y, z));
  };
  slab(x1 - x0, BED - 0.12 - base, front - back, mid, (BED - 0.12 + base) / 2, (front + back) / 2, face);
  slab(x1 - x0 + 0.08, 0.16, front - back + 0.08, mid, BED - 0.08, (front + back) / 2, pale);
  for (const [a, b, top] of [[x0, gateX, UP + 0.1], [gateX, x1, DOWN + 0.2]]) {
    slab(b - a, top - BED, 0.5, (a + b) / 2, (top + BED) / 2, back + 0.27, face);
    slab(b - a + 0.06, 0.15, 0.62, (a + b) / 2, top + 0.06, back + 0.27, pale);
  }
  slab(SILL_END - x0 - 0.02, SILL - BED, CUT - back - 0.45, (SILL_END + x0) / 2, (SILL + BED) / 2, (CUT + back + 0.5) / 2, face);
  // ---- The stream: its surface and its cut face, streaked so that its speed can be seen ----
  const streaks = (top, low, n, alpha = 1) => {
    const t = canvasMap(1024, 256, (g, w, h) => {
      if (top) {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, top);
        gr.addColorStop(1, low);
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }
      let a = 7;
      const rnd = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
      for (let k = 0; k < n; k++) {
        const x = rnd() * w,
          y = 4 + rnd() * (h - 8),
          l = 60 + rnd() * 210;
        g.strokeStyle = rnd() < 0.7 ? `rgba(214,243,240,${alpha * (0.07 + 0.2 * rnd()) * (1.15 - y / h)})` : `rgba(12,58,68,${alpha * 0.2})`;
        g.lineWidth = 1.5 + rnd() * 3;
        g.lineCap = 'round';
        for (const o of [0, -w]) {
          g.beginPath();
          g.moveTo(x + o, y);
          g.bezierCurveTo(x + o + l * 0.3, y - 4, x + o + l * 0.7, y + 4, x + o + l, y);
          g.stroke();
        }
      }
    });
    t.wrapS = T.RepeatWrapping;
    return t;
  };
  const cutTex = streaks('#3f979c', '#1b525f', 130),
    topTex = streaks('#5fb0b0', '#3f949a', 120),
    jetTex = streaks('', '', 150, 2.6);
  const stream = (a, b, level, bed, alpha = 1) => {
    const w = b - a;
    const uvs = (geo) => {
      const q = geo.attributes.position,
        uv = geo.attributes.uv;
      for (let i = 0; i < q.count; i++) uv.setX(i, (q.getX(i) + a + w / 2) / 6.5);
      return geo;
    };
    quiet(add(uvs(new T.PlaneGeometry(w, level - bed)), new T.MeshBasicMaterial({ map: cutTex, transparent: alpha < 1, opacity: alpha, depthWrite: alpha === 1 }), a + w / 2, (level + bed) / 2, CUT));
    const d = CUT - back - 0.5;
    quiet(add(uvs(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), new T.MeshPhysicalMaterial({ map: topTex, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.1 }), a + w / 2, level, CUT - d / 2));
    // The bright line where the surface meets the cut.
    quiet(add(new T.BoxGeometry(w, 0.03, 0.02), new T.MeshBasicMaterial({ color: '#c9efe9' }), a + w / 2, level, CUT + 0.005));
  };
  stream(x0 + 0.03, gateX, UP, SILL);
  stream(gateX, SILL_END, DOWN, SILL, 0.5); // the wheel's foot is seen in it
  stream(SILL_END, x1 - 0.03, DOWN, BED);
  for (const s of [0, 1]) {
    const lv = s ? DOWN : UP;
    const m = quiet(add(new T.PlaneGeometry(CUT - back - 0.5, lv - (s ? BED : SILL)), new T.MeshBasicMaterial({ color: '#2a6d78' }), s ? x1 - 0.03 : x0 + 0.03, (lv + (s ? BED : SILL)) / 2, (CUT + back + 0.5) / 2));
    m.rotation.y = s ? Math.PI / 2 : -Math.PI / 2;
  }
  // What shoots out under the gate and runs to the wheel's foot.
  const fade = canvasMap(256, 64, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, w, 0);
    a.addColorStop(0, '#fff');
    a.addColorStop(0.55, '#fff');
    a.addColorStop(1, '#000');
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
  });
  const jet = quiet(add(new T.PlaneGeometry(SILL_END - gateX + 0.9, 1), new T.MeshBasicMaterial({ map: jetTex, alphaMap: fade, transparent: true, depthWrite: false }), (SILL_END + 0.9 + gateX) / 2, SILL, CUT + 0.012));
  // The water comes down from the upper level just behind the gate.
  const fall = new T.Shape([[0, 0], ...Array.from({ length: 13 }, (_, i) => [1.7 * (1 - i / 12), (1 - Math.cos((Math.PI * i) / 12)) / 2])].map((q) => new T.Vector2(...q)));
  const slope = quiet(add(new T.ExtrudeGeometry(fall, { depth: CUT - back - 0.52, bevelEnabled: false }), new T.MeshStandardMaterial({ color: '#428f90', roughness: 0.3 }), gateX, DOWN, back + 0.51));
  // ---- The sluice gate: it stands right across the stream, and the student lifts it ----
  const gz = (CUT + back + 0.5) / 2,
    gd = CUT - back - 0.5;
  for (const z of [CUT - 0.02, back + 0.62]) {
    for (const s of [-1, 1]) add(new T.BoxGeometry(0.09, 3.9, 0.13), darkWood, gateX + s * 0.15, SILL + 1.95, z);
  }
  add(new RoundedBoxGeometry(0.46, 0.13, gd + 0.3, 2, 0.03), darkWood, gateX, SILL + 3.93, gz);
  const gate = add(new RoundedBoxGeometry(0.17, gateH, gd + 0.08, 2, 0.03), new T.MeshStandardMaterial({ map: grain('#b07f45', '#6b4520'), roughness: 0.7, emissive: '#4a2c10', emissiveIntensity: 0.5 }), gateX, gateY0, gz + 0.03);
  for (const y of [-0.55, 0.05, 0.62]) add(new T.BoxGeometry(0.2, 0.1, gd + 0.1), darkWood, 0, y, 0, gate);
  add(new T.CylinderGeometry(0.045, 0.045, 0.45, 12), brass, 0, gateH / 2 + 0.2, gd / 2 + 0.1, gate);
  add(new T.SphereGeometry(0.15, 20, 14), brass, 0, knobY, gd / 2 + 0.1, gate);
  const gateGrip = add(new T.BoxGeometry(1.1, 2.8, 0.3), new T.MeshBasicMaterial({ visible: false }), 0, 0.4, gd / 2 + 0.1, gate);
  gateGrip.userData.pick = true;

  // The wheel: hub, twelve spokes, a double rim and twelve bamboo tubes.
  const wheel = new T.Group();
  board.add(wheel);
  wheel.position.set(hub[0], hub[1], 0.36);
  add(new T.CylinderGeometry(0.16, 0.16, 0.5, 20).rotateX(Math.PI / 2), darkWood, 0, 0, -0.1, wheel);
  for (const z of [0.12, -0.32]) {
    const rim = add(new T.TorusGeometry(1, 0.045, 10, 96), wheelWood, 0, 0, z, wheel);
    rim.scale.z = 1.4;
  }
  const tubes = [];
  for (let k = 0; k < 12; k++) {
    const a = (k * tau) / 12;
    const spoke = add(new T.BoxGeometry(1, 0.05, 0.05), wheelWood, 0.5 * Math.cos(a), 0.5 * Math.sin(a), 0.12, wheel);
    spoke.rotation.z = a;
    const back = spoke.clone();
    back.position.z = -0.32;
    wheel.add(back);
    const tube = new T.Group();
    // The first one, with the gold bands, rides on its own rod.
    (k ? wheel : board).add(tube);
    if (k) tube.position.set(Math.cos(a), Math.sin(a), -0.1);
    tube.rotation.z = a + Math.PI / 2 - 0.5;
    add(new T.CylinderGeometry(0.095, 0.095, 0.46, 14, 1, true), bamboo, 0, 0, 0, tube).material.side = T.DoubleSide;
    add(new T.CircleGeometry(0.095, 14).rotateX(Math.PI / 2), bamboo, 0, -0.23, 0, tube);
    add(new T.TorusGeometry(0.097, 0.013, 6, 16).rotateX(Math.PI / 2), darkWood, 0, 0.05, 0, tube);
    tubes.push(tube);
  }
  // The plain tube that sets out from Q₀ in the race.
  const mate = tubes[3].clone();
  board.add(mate);
  mate.visible = false;
  mate.children[0].material = new T.MeshStandardMaterial({ color: '#f3ead2', roughness: 0.5, side: T.DoubleSide });
  mate.scale.setScalar(1.25);
  const goldTube = tubes[0];
  goldTube.children[0].material = new T.MeshStandardMaterial({ color: 0xe8c25a, emissive: 0x7a4f10, emissiveIntensity: 0.55, roughness: 0.4, side: T.DoubleSide });
  for (const y of [-0.12, 0.12]) add(new T.TorusGeometry(0.105, 0.028, 8, 20).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0xffd36a, emissive: 0xa86a10, emissiveIntensity: 0.7, roughness: 0.3 }), 0, y, 0, goldTube);
  const disc = add(new T.CircleGeometry(1.12, 48), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.14, wheel);
  disc.userData.pick = true;
  // Its trestle stands on the bed, in front of the wheel and behind it.
  for (const z of [0.0, -0.75])
    for (const s of [-1, 1]) {
      const leg = add(new T.CylinderGeometry(0.055, 0.07, 1.58, 10), darkWood, hub[0] + s * 0.25, -0.75, z);
      leg.rotation.z = s * 0.32;
    }
  add(new T.CylinderGeometry(0.06, 0.06, 1.3, 12).rotateX(Math.PI / 2), darkWood, hub[0], 0, -0.25);
  // The gold-banded tube slides along a brass rod that turns with the wheel; past the rim the rod carries it on.
  const arm = new T.Group();
  board.add(arm);
  arm.position.set(hub[0], hub[1], CUT - 0.06);
  const rod = add(new T.CylinderGeometry(0.03, 0.03, 1, 10), brass, 0, 0, 0, arm);
  rod.geometry.translate(0, 0.5, 0);
  rod.rotation.z = -Math.PI / 2;
  const ring = new T.Group();
  arm.add(ring);
  ring.add(goldTube);
  goldTube.position.set(0, 0, 0);
  goldTube.scale.setScalar(1.25);
  const ringGrip = add(new T.CircleGeometry(0.42, 16), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.15, ring);
  ringGrip.userData.pick = true;
  let flow = 0;
  const ink = makeInk(board);
  // What the sentence asks to tap: the drawn curve, or the wheel.
  const pick = (w, h, x, y) => {
    const o = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ visible: false }), x, y, CUT + 0.1);
    o.userData.pick = true;
    o.visible = false;
    return o;
  };
  const curvePick = pick(6.8, 1, 3.3, 0),
    wheelPick = pick(2.5, 2.5, hub[0], hub[1]);

  // The sentence, cut into the stone under the stream.
  const PW = x1 - x0 - 0.5,
    PH = BED - 0.2 - base,
    ph = Math.round((2000 * PH) / PW);
  const plate = add(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ transparent: true, toneMapped: false }), mid, (BED - 0.17 + base) / 2, front + 0.01);
  // On a phone a long second line is broken in two at a comma near its middle.
  function halves(t) {
    const text = String(t);
    if (innerWidth >= 760 || text.length < 24) return [t];
    let best = 0;
    for (let i = 6; i < text.length - 5; i++) if ('，。？；：'.includes(text[i]) && Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2)) best = i;
    return best ? [text.slice(0, best + 1), text.slice(best + 1)] : [t];
  }
  function engrave(big, small = '') {
    const rows = small ? [...(innerWidth < 760 && String(big).length > 30 ? halves(big) : [big]).map((t) => [t, 1.25, '#fff0c9']), ...halves(small).map((t) => [t, 1, '#ffd98a'])] : [[big, 1.25, '#fff0c9']];
    const tex = canvasMap(2000, ph, (g, w, hh) => {
      g.shadowColor = 'rgba(24,20,16,.95)';
      g.shadowBlur = 9;
      const row = (text, y, size, color) => {
        g.save();
        g.translate(0, y - hh / 2);
        drawCaption(g, text, w, hh, { size, two: size, margin: 50, oneRow: true, color, italic: /[xyAωφ]/, family: '"Times New Roman","Songti SC","STSong",serif' });
        g.restore();
      };
      const sum = rows.reduce((q, [, k]) => q + k, 0),
        unit = Math.min(ph * 0.42, (ph * 0.96) / sum);
      let y = (ph - unit * sum) / 2;
      for (const [t, k, color] of rows) {
        row(t, y + (unit * k) / 2, unit * k * 0.76, color);
        y += unit * k;
      }
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }
  rig.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  return {
    board,
    ink,
    curvePick,
    wheelPick,
    wheel,
    gate,
    arm,
    ring,
    rod,
    engrave,
    // Gate height for a notch index (0 = shut), and the notch nearest a board y.
    gateAt(i) {
      gate.position.y = gateY0 + i * gateStep;
      const h = Math.min(i * gateStep, DOWN - SILL);
      jet.visible = h > 0.02;
      jet.scale.y = Math.max(h, 0.01);
      jet.position.y = SILL + h / 2;
      const over = SILL + i * gateStep - DOWN;
      slope.visible = over > 0.02;
      slope.scale.y = Math.max(over, 0.01);
    },
    gateIndex(y) {
      return Math.max(0, Math.min(notches.length - 1, Math.round((y - gateY0) / gateStep)));
    },
    gateLabelY: (i) => gateY0 + i * gateStep + knobY,
    gateX,
    gateStep,
    setMate(a) {
      mate.visible = a !== null;
      if (a === null) return;
      mate.position.set(hub[0] + Math.cos(a), hub[1] + Math.sin(a), CUT - 0.06);
      mate.rotation.z = a + Math.PI / 2 - 0.5;
    },
    setArm(theta, A) {
      arm.rotation.z = theta;
      ring.position.x = A;
      rod.scale.y = Math.max(A, 1);
    },
    // The stream runs as fast as the wheel turns: speed is ω while it turns, next to nothing once it stands.
    tick(dt, speed) {
      flow += (speed - flow) * Math.min(1, dt * 5);
      cutTex.offset.x -= dt * flow * 0.16;
      topTex.offset.x -= dt * flow * 0.16;
      jetTex.offset.x -= dt * flow * 0.42;
      jet.material.opacity = 0.25 + 0.75 * Math.min(1, flow);
    },
    dispose() {
      env.dispose();
    },
  };
}
