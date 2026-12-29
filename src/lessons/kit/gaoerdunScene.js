// A Galton board (高尔顿板) standing on the textbook spread, built like the textbook's own figure:
// a walnut board with staggered brass pins, a glass front, a wooden hopper on top and eleven slots
// at the bottom numbered 0 to 10. Everything lives in one vertical plane; board units: the pin
// spacing is 1, so slot k sits at x = k − 5 and pin j of hit row r at x = j − r/2, y = −r·DY.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';


export const U = 0.022,
  DY = 0.82,
  ROWS = 10,
  RP = 0.17,
  RB = 0.07,
  FLOOR = -13.9,
  PER = 6,
  ROW_H = 2 * RB * 0.866,
  NECK = [0, 1.28],
  LIP = [1.25, 3.42],
  PIVOT = -14.6;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  steel = '#dfe6ea';
export const pinX = (r, j) => j - r / 2,
  pinY = (r) => -r * DY,
  binX = (k) => k - 5,
  hitIndex = (r, j) => (r * (r + 1)) / 2 + j;
// The n-th ball to land in slot k: six to a row, alternate rows shifted half a ball (close packing).
export function pileAt(k, n) {
  const row = Math.floor(n / PER);
  return [binX(k) - 0.385 + (n % PER) * 2 * RB + (row % 2) * RB, FLOOR + RB + row * ROW_H];
}
// Height of the top of a pile of N balls (continuous in N, so the theory outline uses the same rule).
export const pileTop = (N) => FLOOR + (N / PER) * ROW_H + (2 * RB - ROW_H);
const span = [-6.3, -14.6, 6.3, 2.9];

function sky() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  [
    [0, '#f7f1e4'],
    [0.45, '#e2d7c0'],
    [0.55, '#8a8068'],
    [1, '#4a4234'],
  ].forEach(([k, t]) => gr.addColorStop(k, t));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function grain(base, dark, n = 90, size = 256) {
  return canvasMap(size, size, (g, w) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, w);
    for (let i = 0; i < n; i++) {
      g.strokeStyle = dark;
      g.globalAlpha = 0.07 + ((i * 37) % 10) / 70;
      g.lineWidth = 1 + ((i * 13) % 3);
      const x = (i * 53) % w;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 7, w * 0.3, x - 7, w * 0.65, x + 2, w);
      g.stroke();
    }
  });
}
function glassSheen() {
  return canvasMap(256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.035)';
    g.fillRect(0, 0, w, h);
    // Two soft diagonal reflections, the way a pane catches the room light.
    for (const [x, wd, a] of [
      [0.18, 0.16, 0.13],
      [0.42, 0.05, 0.1],
      [0.8, 0.09, 0.07],
    ]) {
      g.save();
      g.translate(w * x, 0);
      g.transform(1, 0, -0.32, 1, 0, 0);
      const gr = g.createLinearGradient(0, 0, w * wd, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)');
      gr.addColorStop(0.5, `rgba(255,255,255,${a})`);
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w * wd, h * 1.4);
      g.restore();
    }
  });
}

// Ink in the board plane, just in front of the pins: luminous lines, numbers drawn last.
function makeInk(parent) {
  const [x0, y0, x1, y1] = span,
    px = 96;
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
  plane.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.47);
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
  function stroke(path, col, dashed = false, weight = 0.05, glow = 9) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.16, 0.11] : []);
    ctx.strokeStyle = 'rgba(16,12,8,.5)';
    ctx.lineWidth = weight + 0.035;
    ctx.stroke(path);
    ctx.shadowBlur = glow;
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
  function poly(pts, col = gold, weight = 0.05, closed = false, dashed = false, glow) {
    if (pts.length < 2) return;
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
    if (closed) path.closePath();
    stroke(path, col, dashed, weight, glow);
  }
  function segs(list, col = gold, weight = 0.05) {
    if (!list.length) return;
    const path = new Path2D();
    for (const [p, q] of list) {
      path.moveTo(p[0], p[1]);
      path.lineTo(q[0], q[1]);
    }
    stroke(path, col, false, weight);
  }
  function fill(pts, col) {
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function ring(p, r, col = gold, weight = 0.04, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    const path = new Path2D();
    path.arc(p[0], p[1], r, 0, Math.PI * 2);
    stroke(path, col, false, weight, 8);
    ctx.restore();
  }
  function burst(p, t, col = gold, s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * (0.12 + 0.3 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * 0.16) * Math.cos(a), p[1] + (r + s * 0.16) * Math.sin(a));
    }
    stroke(rays, col, false, 0.04 * s);
    ctx.restore();
  }
  const font = (size) => '600 ' + Math.round(size * px) + 'px "Times New Roman",serif';
  function measure(s, size) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = font(size);
    const w = ctx.measureText(s).width / px;
    ctx.restore();
    return w;
  }
  // label(p, text, colour, size in board units, align, alpha)
  function label(p, s, col = white, size = 0.36, align = 'center', alpha = 1) {
    letters.push([p, s, col, size, align, alpha]);
  }
  function letter([p, s, col, size, align, alpha]) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p[0], p[1]);
    ctx.scale(1 / px, -1 / px);
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = font(size);
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size * px * 0.24);
    ctx.strokeStyle = 'rgba(18,13,8,.92)';
    ctx.strokeText(s, 0, 0);
    ctx.fillStyle = col;
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  return {
    ctx,
    clear,
    poly,
    segs,
    fill,
    ring,
    burst,
    label,
    measure,
    flush() {
      letters.forEach(letter);
      letters = [];
      tex.needsUpdate = true;
    },
    dispose() {
      tex.dispose();
    },
  };
}

export function makeGalton(root) {
  const env = sky();
  const disposables = [env];
  const walnut = new T.MeshStandardMaterial({ map: grain('#4a3424', '#22160c', 120, 512), roughness: 0.72, envMap: env, envMapIntensity: 0.22 });
  const maple = new T.MeshStandardMaterial({ map: grain('#a8814f', '#6a4a26'), roughness: 0.66, envMap: env, envMapIntensity: 0.3 });
  const plinthWood = new T.MeshStandardMaterial({ map: grain('#c39d66', '#8a6233'), roughness: 0.78, envMap: env, envMapIntensity: 0.2 });
  const hopperWood = new T.MeshStandardMaterial({ map: grain('#b48a54', '#6e4c26'), roughness: 0.62, envMap: env, envMapIntensity: 0.32 });
  const binWood = new T.MeshStandardMaterial({ map: grain('#b38b5a', '#6e4e2c'), roughness: 0.6, envMap: env, envMapIntensity: 0.3 });
  const bucketWood = new T.MeshStandardMaterial({ map: grain('#9a6c3e', '#55361a'), roughness: 0.64, envMap: env, envMapIntensity: 0.3, side: T.DoubleSide });
  const brass = new T.MeshStandardMaterial({ color: 0xd2a650, metalness: 0.85, roughness: 0.3, envMap: env, envMapIntensity: 1.0 });
  const ballMat = new T.MeshStandardMaterial({ color: 0xe9eef2, metalness: 1, roughness: 0.16, envMap: env, envMapIntensity: 1.25 });
  const rig = new T.Group();
  root.add(rig);
  // The base stands still; the board leans in it, turning about PIVOT.
  const base = new T.Group();
  rig.add(base);
  base.scale.setScalar(U);
  base.position.set(0, 16.7 * U, 0);
  const lean = new T.Group();
  base.add(lean);
  lean.position.y = PIVOT;
  const board = new T.Group();
  lean.add(board);
  board.position.y = -PIVOT;
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = board) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z, parent) => add(new T.BoxGeometry(w, h, d), mat, x, y, z, parent);

  // The board, its frame and the plinth it stands in.
  box(12.6, 17.5, 0.35, walnut, 0, (2.9 - 14.6) / 2, -0.175);
  // The frame has its own wood: it glows when it is time to lean the board.
  const frameWood = maple.clone(),
    posts = [-1, 1].map((s) => add(new RoundedBoxGeometry(0.42, 18.0, 1.1, 2, 0.06), frameWood, s * 6.51, (3.3 - 14.7) / 2, 0.2));
  add(new RoundedBoxGeometry(4.82, 0.42, 1.1, 2, 0.06), frameWood, -4.3, 3.1, 0.2);
  add(new RoundedBoxGeometry(4.82, 0.42, 1.1, 2, 0.06), frameWood, 4.3, 3.1, 0.2);
  const grab = new T.MeshBasicMaterial({ visible: false });
  const framePicks = [-6.6, 6.6].map((x) => box(1.6, 17.5, 1.4, grab, x, -5.7, 0.3));
  for (const o of framePicks) o.userData.pick = true;
  box(12.6, 0.66, 0.81, walnut, 0, -14.27, 0.055);
  add(new RoundedBoxGeometry(21, 2.1, 2.4, 2, 0.12), plinthWood, 0, -15.65, 0, base);

  const wedge = add(new T.BoxGeometry(0.9, 1, 1.0), maple, 6.3, PIVOT, 0, base);
  wedge.visible = false;

  // Slanted guide rails just outside the outer pins (the textbook's pentagon), then the side walls.
  for (const s of [-1, 1]) {
    const a = [s * (0.86 - (0.35 * 5) / 8.2), DY + 0.35],
      b = [s * (5.5 + 0.36), pinY(9) - 0.1];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const rail = box(len, 0.14, 0.45, maple, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.225);
    rail.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    box(0.4, pinY(9) - FLOOR, 0.45, maple, s * 5.76, (pinY(9) + FLOOR) / 2, 0.225);
  }
  // Slot dividers hang under the bottom row of pins (their own material: they glow when it is time to pick a slot).
  const dividers = [];
  for (let i = 0; i < 10; i++) dividers.push(box(0.06, pinY(9) - FLOOR, 0.45, binWood, i - 4.5, (pinY(9) + FLOOR) / 2, 0.225));
  dividers.push(box(11.1, 0.08, 0.45, binWood, 0, FLOOR + 0.04 - 0.08, 0.225));

  // Brass pins: the 55 the ball can hit (row r has r + 1), an outer pin at each end of every row.
  const pinSpots = [];
  for (let r = 0; r < ROWS; r++) for (let j = 0; j <= r; j++) pinSpots.push([pinX(r, j), pinY(r)]);
  for (let r = 0; r < ROWS; r++) for (const s of [-1, 1]) pinSpots.push([s * (r / 2 + 1), pinY(r)]);
  const pinGeo = new T.CylinderGeometry(RP, RP, 0.45, 20).rotateX(Math.PI / 2).translate(0, 0, 0.225);
  const pins = new T.InstancedMesh(pinGeo, brass, pinSpots.length);
  const mtx = new T.Matrix4(),
    col = new T.Color();
  pinSpots.forEach(([x, y], i) => {
    mtx.makeTranslation(x, y, 0);
    pins.setMatrixAt(i, mtx);
    pins.setColorAt(i, col.setRGB(1, 1, 1));
  });
  board.add(pins);
  const heat = new Float32Array(pinSpots.length);
  let hot = false;

  // The hopper: two slanted boards and a narrow neck right above the entrance; a few balls wait in it.
  const hopper = new T.Group();
  board.add(hopper);
  for (const s of [-1, 1]) {
    const a = [s * 1.95, 3.62],
      b = [s * 0.36, 1.45];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.08;
    const vb = box(len, 0.28, 0.5, hopperWood, (a[0] + b[0]) / 2 + s * 0.056, (a[1] + b[1]) / 2 - 0.041, 0.25, hopper);
    vb.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    box(0.12, 0.3, 0.5, hopperWood, s * 0.36, 1.3, 0.25, hopper);
  }
  const waiting = [
    [0, 1.5],
    [-0.15, 1.6],
    [0.15, 1.6],
    [-0.075, 1.72],
    [0.075, 1.72],
    [0.23, 1.74],
  ];
  const ballGeo = new T.SphereGeometry(RB, 14, 10);
  for (const [x, y] of waiting) add(ballGeo, ballMat, x, y, 0.225, hopper);
  const hopperPick = box(3.9, 2.6, 1.0, new T.MeshBasicMaterial({ visible: false }), 0, 2.35, 0.3, hopper);
  hopperPick.userData.pick = true;

  // The bucket of balls on a little shelf at the top right; it tips over the hopper to pour.
  // A thin plank on two brass legs, so it reads as a shelf rather than a block stacked on the frame.
  const shelf = new T.Group();
  board.add(shelf);
  shelf.position.y = 3.3;
  box(1.36, 0.07, 0.96, maple, 2.72, 0.525, 0.2, shelf);
  for (const x of [2.2, 3.24]) add(new T.CylinderGeometry(0.035, 0.04, 0.48, 10), brass, x, 0.25, 0.2, shelf);
  const bucketPivot = new T.Group();
  shelf.add(bucketPivot);
  bucketPivot.position.set(2.15, 0.56, 0.2);
  const bucket = new T.Group();
  bucketPivot.add(bucket);
  const staves = add(new T.CylinderGeometry(0.52, 0.44, 1.0, 28, 1, true), bucketWood, 0.5, 0.5, 0, bucket);
  add(new T.CircleGeometry(0.44, 28).rotateX(-Math.PI / 2), bucketWood, 0.5, 0.02, 0, bucket);
  for (const y of [0.2, 0.8]) add(new T.TorusGeometry(0.44 + 0.08 * y + 0.02, 0.025, 6, 32).rotateX(Math.PI / 2), brass, 0.5, y, 0, bucket);
  const fullTop = [];
  for (let q = -3; q <= 3; q++)
    for (let p = -3; p <= 3; p++) {
      const x = (p + (q % 2 ? 0.5 : 0)) * 0.14,
        z = q * 0.121;
      if (Math.hypot(x, z) < 0.42) fullTop.push([x, z]);
    }
  const content = new T.InstancedMesh(ballGeo, ballMat, fullTop.length);
  fullTop.forEach(([x, z], i) => {
    mtx.makeTranslation(0.5 + x, 0.9, z);
    content.setMatrixAt(i, mtx);
  });
  bucket.add(content);
  const bucketPick = box(1.3, 1.25, 1.3, new T.MeshBasicMaterial({ visible: false }), 0.5, 0.55, 0, bucket);
  bucketPick.userData.pick = true;

  // Balls: the pile in the slots and the ones in flight, each one instanced mesh.
  const pile = new T.InstancedMesh(ballGeo, ballMat, 1600);
  pile.count = 0;
  pile.frustumCulled = false;
  board.add(pile);
  const fly = new T.InstancedMesh(ballGeo, ballMat, 420);
  fly.count = 0;
  fly.frustumCulled = false;
  board.add(fly);

  // The slots' pick area, in front of the dividers.
  const binsPick = box(11.0, pinY(9) - 0.25 - FLOOR, 0.6, new T.MeshBasicMaterial({ visible: false }), 0, (pinY(9) - 0.25 + FLOOR) / 2, 0.3);
  binsPick.userData.pick = true;

  // What a sentence asks to tap: the route records, or the pins.
  const plane = (w, h, x, y) => {
    const o = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ visible: false }), x, y, 0.62);
    o.userData.pick = true;
    return o;
  };
  const recPick = plane(4.2, 2.9, -4.2, 1.45),
    pinsPick = add(new T.ShapeGeometry(new T.Shape([[-1, 1], [1, 1], [5.4, -7.6], [-5.4, -7.6]].map((p) => new T.Vector2(...p)))), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.62);
  pinsPick.userData.pick = true;

  // Glass front.
  const sheen = glassSheen();
  disposables.push(sheen);
  const glass = add(
    new T.PlaneGeometry(12.6, 16.8),
    new T.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false, toneMapped: false }),
    0,
    (2.9 + FLOOR) / 2,
    0.53,
  );
  glass.raycast = () => {};
  glass.renderOrder = 4;

  const ink = makeInk(board);

  // The plinth's front carries the one line the scene is asking.
  const plate = add(new T.PlaneGeometry(20.5, 1.8), new T.MeshBasicMaterial({ color: 0xffffff }), 0, -15.65, 1.212, base);
  function engrave(big, second = '') {
    const tex = canvasMap(1880, 165, (g, w, hh) => {
      g.fillStyle = '#f3e7cb';
      g.fillRect(0, 0, w, hh);
      const row = (text, y, size, color) => {
        g.save();
        g.translate(0, y - hh / 2);
        drawCaption(g, text, w, hh, { size, two: size, margin: 50, oneRow: true, color, italic: /[XPkpnBA]/, family: '"Times New Roman","Songti SC","STSong",serif' });
        g.restore();
      };
      row(big, second ? 50 : 82, 70, '#2f1d0c');
      if (second) row(second, 125, 52, '#8a3a08');
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }

  rig.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  const pos = new T.Vector3(),
    quat = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1);
  return {
    base,
    board,
    ink,
    posts,
    framePicks,
    recPick,
    pinsPick,
    // Leaning right (positive) makes every bounce more likely to go right.
    // It rocks up on its lower corner, and a block goes under the raised one.
    lean(a) {
      const up = Math.sin(Math.abs(a));
      lean.rotation.z = -a;
      lean.position.y = PIVOT + 6.72 * up;
      wedge.visible = up > 0.001;
      wedge.scale.y = Math.max(0.001, 13.0 * up);
      wedge.position.set(-Math.sign(a) * 6.3, PIVOT + 6.5 * up, 0);
    },
    pins,
    hopper,
    hopperPick,
    hopperParts: hopper.children.filter((o) => o.material === hopperWood),
    bucket,
    shelf,
    bucketPivot,
    bucketPick,
    bucketParts: [staves],
    content,
    contentFull: fullTop.length,
    binsPick,
    dividers,
    engrave,
    // Pin i was just hit: it glows warm for a moment.
    hit(i, amount = 1) {
      heat[i] = Math.max(heat[i], amount);
      hot = true;
    },
    setPile(i, x, y) {
      pos.set(x, y, 0.225);
      pile.setMatrixAt(i, mtx.compose(pos, quat, one));
      pile.count = Math.max(pile.count, i + 1);
      pile.instanceMatrix.needsUpdate = true;
    },
    clearPile() {
      pile.count = 0;
      pile.instanceMatrix.needsUpdate = true;
    },
    pile,
    setFly(list) {
      const n = Math.min(list.length, 420);
      for (let i = 0; i < n; i++) {
        pos.set(list[i][0], list[i][1], 0.225);
        fly.setMatrixAt(i, mtx.compose(pos, quat, one));
      }
      fly.count = n;
      fly.instanceMatrix.needsUpdate = true;
    },
    tick(dt) {
      if (!hot) return;
      hot = false;
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] <= 0) continue;
        heat[i] = Math.max(0, heat[i] - dt * 3.2);
        const h = heat[i];
        pins.setColorAt(i, col.setRGB(1 + 2.6 * h, 1 + 2.1 * h, 1 + 1.2 * h));
        if (h > 0) hot = true;
      }
      pins.instanceColor.needsUpdate = true;
    },
    coolAll() {
      heat.fill(0);
      hot = true;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
      ink.dispose();
      plate.material.map?.dispose();
    },
  };
}
