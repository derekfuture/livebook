// 祖暅原理那一页的场景：汉魏的黑漆案盘、刘徽的红黑漆木棊（拼成一块堑堵）、平地上的一堆粟。
// 刘徽注《九章·商功》：“说算者乃立棊三品，以效高深之积”“棊之赤黑接为壍堵”。
import * as T from 'three';
import { envFor } from './type.js';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { drawCaption } from './richText.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const rnd = (() => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
})();

/** Han lacquer, red or black, under a clear coat. */
export function lacquer(color) {
  // Lacquer is beautiful for what it reflects: give it a room to mirror.
  return envFor(new T.MeshPhysicalMaterial({ color, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }), 0.42);
}

// A fine bamboo mat: pale, matte, with a weave you see only up close, so the blocks and the heap stand out on it.
function matTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#e9dfc6';
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 8) {
    g.fillStyle = y % 16 ? 'rgba(120,96,60,0.07)' : 'rgba(255,250,236,0.35)';
    g.fillRect(0, y, 512, 4);
  }
  for (let x = 0; x < 512; x += 64) {
    g.fillStyle = 'rgba(110,86,52,0.08)';
    g.fillRect(x, 0, 2, 512);
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

/**
 * A Han lacquer tray, black outside and red inside, with a pale bamboo mat laid in it.
 * The red shows as a band round the mat; the 棊 and the heap sit on the mat, so the ground under them stays quiet.
 */
export function makeTray(w, d) {
  const g = new T.Group();
  const black = lacquer('#0b0807'),
    red = lacquer('#6a150e');
  const floor = new T.MeshStandardMaterial({ map: matTexture(), roughness: 0.88, metalness: 0 });
  const box = (bw, bh, bd, x, y, z, m) => {
    const o = new T.Mesh(new T.BoxGeometry(bw, bh, bd), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  box(w, 0.08, d, 0, 0.04, 0, black);
  box(w - 0.14, 0.01, d - 0.14, 0, 0.085, 0, red).receiveShadow = true;
  // The mat: a little thicker than a sheet, its edge bound with a darker strip.
  box(w - 0.4, 0.016, d - 0.4, 0, 0.098, 0, floor).receiveShadow = true;
  const R = 0.07,
    hR = 0.1;
  box(w, hR, R, 0, 0.08 + hR / 2, d / 2 - R / 2, black);
  box(w, hR, R, 0, 0.08 + hR / 2, -d / 2 + R / 2, black);
  box(R, hR, d, w / 2 - R / 2, 0.08 + hR / 2, 0, black);
  box(R, hR, d, -w / 2 + R / 2, 0.08 + hR / 2, 0, black);
  g.floor = 0.106;
  return g;
}

/** A heap of millet: a solid core and loose grains on its skin, a few spilled round the foot. */
export function makeHeap(r, h, n = 2600, big = 1) {
  const g = new T.Group();
  const core = new T.Mesh(new T.ConeGeometry(r * 0.985, h * 0.985, 96, 1), new T.MeshStandardMaterial({ color: '#9c6a18', roughness: 0.85 }));
  core.position.y = (h * 0.985) / 2;
  core.receiveShadow = true;
  g.add(core);
  // Twenty faces with round normals: at this size each grain reads as a bead.
  const grain = mergeVertices(new T.IcosahedronGeometry(1, 0).deleteAttribute('uv').deleteAttribute('normal'));
  grain.setAttribute('normal', grain.attributes.position.clone());
  grain.scale(1, 0.82, 1);
  const mat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, metalness: 0 });
  const spill = Math.round(n * 0.06);
  const inst = new T.InstancedMesh(grain, mat, n + spill);
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    c = new T.Color();
  const slant = Math.hypot(r, h);
  let i = 0;
  for (; i < n; i++) {
    const s = Math.sqrt(rnd()); // uniform over the cone's skin
    const a = rnd() * Math.PI * 2;
    const rad = r * s,
      y = h * (1 - s);
    const out = big * (0.005 + rnd() * 0.02);
    const nx = (h / slant) * Math.cos(a),
      ny = r / slant,
      nz = (h / slant) * Math.sin(a);
    const k = big * (0.026 + rnd() * 0.012);
    e.set(rnd() * 3, rnd() * 3, rnd() * 3);
    q.setFromEuler(e);
    m.compose(new T.Vector3(rad * Math.cos(a) + nx * out, y + ny * out, rad * Math.sin(a) + nz * out), q, new T.Vector3(k, k, k));
    inst.setMatrixAt(i, m);
    c.setHSL(0.1 + rnd() * 0.03, 0.55 + rnd() * 0.15, 0.4 + rnd() * 0.14);
    inst.setColorAt(i, c);
  }
  for (let j = 0; j < spill; j++, i++) {
    const a = rnd() * Math.PI * 2,
      rad = r * (1.02 + rnd() * 0.22);
    const k = big * (0.026 + rnd() * 0.01);
    e.set(rnd() * 3, rnd() * 3, rnd() * 3);
    q.setFromEuler(e);
    m.compose(new T.Vector3(rad * Math.cos(a), k * 0.8, rad * Math.sin(a)), q, new T.Vector3(k, k, k));
    inst.setMatrixAt(i, m);
    c.setHSL(0.105 + rnd() * 0.025, 0.7, 0.44 + rnd() * 0.08);
    inst.setColorAt(i, c);
  }
  core.castShadow = true;
  inst.instanceMatrix.needsUpdate = true;
  inst.raycast = () => {};
  g.add(inst);
  g.core = core;
  return g;
}

// A faint mottling in the lacquer's gloss, so the highlights break up the way a hand-polished surface does.
let mottle = null;
function lacquerMottle() {
  if (mottle) return mottle;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d8d8d8';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = 170 + Math.floor(rnd() * 85);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.beginPath();
    g.arc(rnd() * 256, rnd() * 256, 2 + rnd() * 9, 0, Math.PI * 2);
    g.fill();
  }
  mottle = new T.CanvasTexture(c);
  mottle.wrapS = mottle.wrapT = T.RepeatWrapping;
  return mottle;
}

/**
 * One 棊: a tetrahedron from four points, every edge and corner rounded like a lacquered wooden block.
 * The faces are pulled in by r, then wrapped round with spheres of radius r, so the block keeps its size.
 */
export function makeBlock(pts, color, r = 0.055) {
  const g = new T.Group();
  const c = pts.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(4);
  // Face j is the one opposite vertex j; its normal points outward, its plane is moved in by r.
  const faces = [0, 1, 2, 3].map((j) => {
    const [a, b, d] = [0, 1, 2, 3].filter((i) => i !== j).map((i) => pts[i]);
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    if (n.dot(a.clone().sub(c)) < 0) n.negate();
    return { n, d: n.dot(a) - r };
  });
  const inset = pts.map((p, i) => {
    const f = faces.filter((_, j) => j !== i);
    const m = new T.Matrix3().set(f[0].n.x, f[0].n.y, f[0].n.z, f[1].n.x, f[1].n.y, f[1].n.z, f[2].n.x, f[2].n.y, f[2].n.z);
    return new T.Vector3(f[0].d, f[1].d, f[2].d).applyMatrix3(m.invert());
  });
  const cloud = [];
  const N = 120,
    golden = Math.PI * (3 - Math.sqrt(5));
  for (const v of inset)
    for (let k = 0; k < N; k++) {
      const y = 1 - (2 * (k + 0.5)) / N,
        rr = Math.sqrt(1 - y * y),
        t = golden * k;
      cloud.push(new T.Vector3(v.x + r * rr * Math.cos(t), v.y + r * y, v.z + r * rr * Math.sin(t)));
    }
  let geo = new ConvexGeometry(cloud);
  geo.deleteAttribute('normal');
  geo = mergeVertices(geo, 1e-5);
  geo.computeVertexNormals();
  const pos = geo.attributes.position,
    uv = [];
  for (let i = 0; i < pos.count; i++) uv.push(pos.getX(i) * 0.7 + pos.getZ(i) * 0.3, pos.getY(i) * 0.7 + pos.getZ(i) * 0.4);
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const mat = lacquer(color);
  mat.roughness = 0.5;
  mat.roughnessMap = lacquerMottle();
  const mesh = new T.Mesh(geo, mat);
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  g.mesh = mesh;
  g.mat = mat;
  g.centroid = c;
  return g;
}

// ---- The whole scene of the page ----
// Everything on the tray is to one scale: the prism, the red block 1 taken out of it and the heap share the
// same base area S and the same height h. The heap has the proportions of the one in 《九章·商功》:
// 下周 12 丈, 高 2 丈, so its height is 2 / (12 / 2π) of its radius.
export const gold = '#ffce54',
  blue = '#7fd0ee',
  cream = '#fff4d8';
const U = 0.047,
  LIFT = 0.36;
const R = 1.3,
  H = (R * 2 * Math.PI * 2) / 12,
  LX = 3.4,
  LZ = (2 * Math.PI * R * R) / LX;
export const HEAP = { x: 2.0, z: 1.68, r: R, h: H };
export const TRAY = { w: 8.4, d: 7 };
export const STACK = { x: 1.35, z: -2.0, n: 22, w: 1.4, d: 0.9, t: 0.05, max: 0.85 };
export const SPOT = { x: 0, z: LZ + 0.03 }; // block 1 slides straight out along the cut (which holds BC, so nothing is in its way), to its place beside the heap

// The tray lies square to the reader; what stands on it is turned a little, so that two sides of the prism are seen.
const TURN = 0.38,
  SHIFT = [1.02, -0.36];

export function makeScene(parent) {
  const stand = new T.Group();
  stand.scale.setScalar(U);
  parent.add(stand);
  const tray = makeTray(TRAY.w, TRAY.d);
  stand.add(tray);
  const F = tray.floor;
  // The low lacquer table stands on four short feet; the page is LIFT below its underside.
  stand.position.y = LIFT * U;
  const root = new T.Group();
  root.rotation.y = -TURN;
  root.position.set(SHIFT[0], 0, SHIFT[1]);
  stand.add(root);
  // A place on the tray, in the turned solids' own coordinates.
  const onTray = (x, y, z) => {
    const u = x - SHIFT[0],
      v = z - SHIFT[1];
    return new T.Vector3(u * Math.cos(TURN) + v * Math.sin(TURN), y, -u * Math.sin(TURN) + v * Math.cos(TURN));
  };
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const o = new T.Mesh(new RoundedBoxGeometry(0.5, LIFT, 0.32, 2, 0.05), lacquer('#0b0807'));
      o.position.set(x * (TRAY.w / 2 - 0.4), -LIFT / 2, z * (TRAY.d / 2 - 0.3));
      o.castShadow = true;
      stand.add(o);
    }
  const small = innerWidth < 760;
  const V = {};
  for (const [k, x, z] of [
    ['A', -3.75, 0.05],
    ['B', -3.75 + LX, 0.05],
    ['C', -3.75 + LX, 0.05 - LZ],
  ]) {
    V[k] = new T.Vector3(x, F, z);
    V[k + '′'] = new T.Vector3(x, F + H, z);
  }
  const add = (geo, mat, p = [0, 0, 0], to = root) => {
    const o = new T.Mesh(geo, mat);
    o.position.set(...p);
    to.add(o);
    return o;
  };
  const hidden = () => new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide });

  const heap = makeHeap(R, H, 3800, 1.3);
  heap.position.set(HEAP.x, F, HEAP.z);
  root.add(heap);
  const heapPick = add(new T.ConeGeometry(R * 1.12, H * 1.12, 24), hidden(), [HEAP.x, F + H * 0.56, HEAP.z]);
  heapPick.userData.pick = true;

  // The three blocks, each drawn where it was cut; .g moves.
  const blocks = [
    [['A', 'B', 'C', 'A′'], '#8c1a10'],
    [['A′', 'B′', 'B', 'C'], '#17110e'],
    [['A′', 'B′', 'C′', 'C'], '#8c1a10'],
  ].map(([names, color]) => {
    const g = makeBlock(names.map((n) => V[n]), color, 0.05);
    root.add(g);
    return g;
  });

  // The tablets.
  const tablets = [];
  for (let i = 0; i < STACK.n; i++) {
    const tone = 0.3 + ((i * 37) % 11) / 120;
    const o = add(new T.BoxGeometry(STACK.w, STACK.t * 0.92, STACK.d), new T.MeshStandardMaterial({ color: new T.Color().setHSL(0.085, 0.5, tone), roughness: 0.7 }), [
      STACK.x,
      F + STACK.t * (i + 0.5),
      STACK.z,
    ]);
    o.castShadow = o.receiveShadow = true;
    tablets.push(o);
  }
  const stackPick = add(new T.BoxGeometry(STACK.w * 1.15, STACK.t * STACK.n * 1.15, STACK.d * 1.2), hidden(), [STACK.x, F + (STACK.t * STACK.n) / 2, STACK.z]);
  stackPick.userData.pick = true;

  // ---- Lines, letters and lit faces ----
  function line(pts, color, width, { dash = false, over = true } = {}) {
    const m = new LineMaterial({ color, linewidth: width * (small ? 0.7 : 1), transparent: true, depthWrite: false, depthTest: !over, dashed: dash, dashSize: 0.13, gapSize: 0.09 });
    const o = new LineSegments2(new LineSegmentsGeometry().setPositions(pts.flatMap((p) => (p.isVector3 ? p.toArray() : p))), m);
    if (dash) o.computeLineDistances();
    o.renderOrder = 6;
    o.raycast = () => {};
    o.visible = false;
    root.add(o);
    return o;
  }
  const pairs = (list) => list.flatMap((p, i) => [p, list[(i + 1) % list.length]]);
  const box = (x0, x1, y0, y1, z0, z1) => {
    const P = (x, y, z) => new T.Vector3(x, y, z);
    const lo = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)],
      hi = lo.map((p) => p.clone().setY(y1));
    return [...pairs(lo), ...pairs(hi), ...lo.flatMap((p, i) => [p, hi[i]])];
  };
  function label(size = 0.5) {
    const c = document.createElement('canvas');
    c.width = 384;
    c.height = 128;
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const o = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    o.scale.set(size * 3 * (small ? 1.45 : 1), size * (small ? 1.45 : 1), 1);
    o.renderOrder = 9;
    o.raycast = () => {};
    o.visible = false;
    root.add(o);
    let was = '';
    o.write = (text, color = '#33271b', halo = 'rgba(255,250,236,0.95)') => {
      if (was === text + color) return o;
      was = text + color;
      const g = c.getContext('2d');
      g.clearRect(0, 0, 384, 128);
      const put = () => drawCaption(g, text, 384, 128, { size: 84, margin: 10, oneRow: true, color, weight: 600, italic: /[A-Za-z]/, family: '"Times New Roman","Songti SC","STSong",serif' });
      g.shadowColor = halo;
      g.shadowBlur = 10;
      for (let i = 0; i < 4; i++) put();
      g.shadowBlur = 0;
      put();
      tex.needsUpdate = true;
      return o;
    };
    return o;
  }
  const mid = new T.Vector3();
  for (const k of Object.keys(V)) mid.add(V[k]);
  mid.divideScalar(6);
  const letters = {},
    dots = {},
    tips = {};
  for (const k of Object.keys(V)) {
    const o = V[k].clone().sub(mid).setY(0).normalize().multiplyScalar(0.26);
    letters[k] = label(0.6).write(k, '#fff3d6', 'rgba(40,14,6,0.95)');
    letters[k].position.copy(V[k]).add(o).add(new T.Vector3(0, k[1] ? 0.24 : -0.02, 0));
    letters[k].visible = true;
    dots[k] = add(new T.SphereGeometry(0.075, 18, 12), new T.MeshBasicMaterial({ color: gold, depthTest: false, transparent: true, toneMapped: false }), V[k].toArray());
    dots[k].renderOrder = 8;
    dots[k].visible = false;
    dots[k].raycast = () => {};
    // The letter counts as the vertex: the tap takes in both.
    tips[k] = add(new T.SphereGeometry(small ? 0.44 : 0.38, 10, 8), hidden(), V[k].clone().add(o.clone().multiplyScalar(0.5)).add(new T.Vector3(0, k[1] ? 0.12 : 0, 0)).toArray());
    tips[k].userData.pick = true;
  }
  // 1, 2, 3 on the faces the student sees.
  const center = (...n) => n.reduce((s, k) => s.add(V[k]), new T.Vector3()).divideScalar(n.length);
  const numbers = [center('A', 'A', 'A′', 'B'), center('A′', 'B′', 'B'), center('B′', 'C′', 'C')].map((p, i) => {
    const o = label(0.5).write(String(i + 1), cream, 'rgba(20,8,4,0.9)');
    o.visible = true;
    blocks[i].add(o);
    o.position.copy(p);
    return o;
  });
  // Where block 1 stood, while it is away; its place before the heap.
  const at = (k) => V[k].clone().add(new T.Vector3(SPOT.x, 0.005, SPOT.z));
  const gap = line([V.A, V.B, V.A, V['A′'], V['A′'], V.B, V.A, V.C], '#a8794a', 2, { dash: true });
  const spot = line(pairs([at('A'), at('B'), at('C')]), '#b8821e', 3, { dash: true, over: false });
  // Heights and base areas.
  const foot = Array.from({ length: 49 }, (_, i) => new T.Vector3(HEAP.x + R * Math.cos((i * Math.PI) / 24), F + 0.012, HEAP.z + R * Math.sin((i * Math.PI) / 24)));
  const ring = line(foot.slice(1).flatMap((p, i) => [foot[i], p]), '#ffb81f', 4, { over: false });
  const under = line(pairs([at('A'), at('B'), at('C')]).map((v) => v.clone().setY(F + 0.012)), '#ffb81f', 4, { over: false });
  const lean = 0.16;
  const hLine = line([new T.Vector3(at('A').x - lean, F, at('A').z), new T.Vector3(at('A').x - lean, F + H, at('A').z)], '#1d6fa5', 5);
  const hMark = label(0.56).write('h', '#0f5a8c');
  hMark.position.set(at('A').x - lean - 0.22, F + H * 0.42, at('A').z);
  const sMarks = [label(0.44).write('S'), label(0.44).write('S')];
  sMarks[0].position.set(at('B').x + 0.45, F + 0.02, at('B').z - 0.86); // half-way along BC, clear of the plate's grip
  sMarks[1].position.set(HEAP.x + R + 0.42, F, HEAP.z + 0.35);
  const dLine = line([new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0)], '#c2501e', 6);
  dLine.position.set(at('A').x + 0.0, 0, at('A').z);
  const dMark = label(0.56).write('d', '#a63c10');
  // The upright stack's outline, left behind when it is pushed.
  const hs = STACK.t * STACK.n;
  const ghost = line(box(STACK.x - STACK.w / 2, STACK.x + STACK.w / 2, F, F + hs, STACK.z - STACK.d / 2, STACK.z + STACK.d / 2), '#7a5a34', 2, { dash: true });
  // The two faces that pair the blocks, with the shared apex's height.
  function face(names, color, apex, to, along, side) {
    const [p, q, r, s] = names.map((n) => V[n]);
    const out = side.clone().multiplyScalar(0.012);
    const geo = new T.BufferGeometry().setFromPoints([p, q, r, p, r, s].map((v) => v.clone().add(out)));
    const fill = add(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
    fill.renderOrder = 4;
    fill.raycast = () => {};
    const rim = line([...pairs([p, q, r, s]), q, s].map((v) => v.clone().add(out)), color, 3.4);
    const rod = line([V[apex], V[to]], '#ff5a1f', 7);
    // The right angle where the height meets the face.
    const a = V[apex].clone().sub(V[to]).normalize().multiplyScalar(0.24),
      b = V[along].clone().sub(V[to]).normalize().multiplyScalar(0.24);
    const c = V[to];
    const corner = line([c.clone().add(a), c.clone().add(a).add(b), c.clone().add(b), c.clone().add(a).add(b)], '#fff', 3);
    return { fill, rim, rod, corner };
  }
  // Four corners in order; the blocks meet along the diagonal from the second to the fourth.
  const faces = {
    12: face(['B′', 'A′', 'A', 'B'], gold, 'C', 'B', 'A', new T.Vector3(0, 0, 1)),
    23: face(['C′', 'B′', 'B', 'C'], blue, 'A′', 'B′', 'C′', new T.Vector3(1, 0, 0)),
  };

  // ---- The plate of light and the two sections ----
  const plate = new T.Group();
  root.add(plate);
  const PW = 7.7,
    PD = 4.0;
  plate.position.copy(onTray(-0.08, F + H, 1.4));
  plate.rotation.y = TURN;
  const glass = add(new T.PlaneGeometry(PW, PD).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff1c2', transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, toneMapped: false }), [0, 0, 0], plate);
  glass.renderOrder = 3;
  glass.raycast = () => {};
  const edge = line(pairs([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => new T.Vector3((x * PW) / 2, 0, (z * PD) / 2))), '#e3a52a', 3.4, { over: false });
  edge.visible = true;
  plate.add(edge);
  const platePick = add(new T.BoxGeometry(PW, 0.16, PD), hidden(), [0, 0, 0], plate);
  platePick.userData.pick = true;
  // A brass grip on the front edge: the plate is held here.
  const brass = new T.MeshStandardMaterial({ color: '#cf9f4c', metalness: 0.85, roughness: 0.28 });
  envFor(brass, 0.8);
  const grip = add(new RoundedBoxGeometry(0.9, 0.13, 0.2, 3, 0.05), brass, [0.1, 0, PD / 2 + 0.06], plate);
  const gripPick = add(new T.BoxGeometry(1.7, 0.6, 0.6), hidden(), [0, 0, 0], grip);
  gripPick.userData.pick = true;
  const secMat = new T.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.96, side: T.DoubleSide, depthWrite: false, toneMapped: false });
  const disk = add(new T.CircleGeometry(1, 72).rotateX(-Math.PI / 2), secMat);
  const triGeo = new T.BufferGeometry().setFromPoints(['A', 'B', 'C'].map((k) => V[k].clone().sub(V.A)));
  const tri = add(triGeo, secMat);
  for (const o of [disk, tri]) (o.renderOrder = 7), (o.raycast = () => {});
  const areas = [label(0.52), label(0.52)];
  // One edge of the section against the base edge below it.
  const sides = [label(0.42), label(0.42)],
    edgeTop = line([V.A, V.B].map((v) => v.clone().sub(V.A)), '#c2501e', 5),
    edgeLow = line([V.A, V.B].map((v) => v.clone().sub(V.A)), '#c2501e', 5);
  const clip = new T.Plane(new T.Vector3(0, -1, 0), 0);
  const cut = [heap.core.material, blocks[0].mat];
  heap.traverse((o) => o.isInstancedMesh && cut.push(o.material));
  const wp = new T.Vector3();
  let clipped = false;

  // ---- The board at the tray's front: black lacquer, red rim ----
  const tilt = 1.05,
    bz = TRAY.d / 2 + 0.58;
  const board = add(new RoundedBoxGeometry(8.4, 1.12, 0.12, 3, 0.05), new T.MeshStandardMaterial({ color: '#c9a068', roughness: 0.6 }), [0, 0, bz], stand);
  board.rotation.x = -tilt;
  board.castShadow = true;
  const rimB = add(new T.PlaneGeometry(8.24, 0.97), new T.MeshBasicMaterial({ color: '#a5452f' }), [0, 0, 0.062], board);
  const words = add(new T.PlaneGeometry(8.16, 0.89), new T.MeshBasicMaterial({ color: '#ffffff' }), [0, 0, 0.064], board);
  rimB.raycast = words.raycast = () => {};
  function engrave(big, second = '') {
    const c = document.createElement('canvas');
    c.width = 1840;
    c.height = 200;
    const g = c.getContext('2d');
    g.fillStyle = '#fbf4e2';
    g.fillRect(0, 0, 1840, 200);
    const row = (text, y, size, color) => {
      g.save();
      g.translate(0, y - 100);
      drawCaption(g, text, 1840, 200, { size, two: size, margin: 60, oneRow: true, color, italic: /[A-ZShdV]/, family: '"Times New Roman","Songti SC","STSong",serif' });
      g.restore();
    };
    row(big, second ? 64 : 100, 74, '#3a1c12');
    if (second) row(second, 150, 56, '#74503a');
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    words.material.map?.dispose();
    words.material.map = tex;
    words.material.needsUpdate = true;
  }

  stand.traverse((o) => (o.userData.noFrame = true));
  const frame = add(new T.BoxGeometry(8.5, 1.9, 8.2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), [0, 0.62, 0.5], stand);
  frame.raycast = () => {};

  return {
    root, F, H, V, heap, heapPick, blocks, tablets, stackPick, letters, dots, tips, numbers,
    gap, spot, ring, under, hLine, hMark, sMarks, dLine, dMark, ghost, faces, plate, platePick, grip, gripPick, glass, edge, secMat, disk, tri, areas, sides, edgeTop, edgeLow, engrave,
    size: { w: 8.5 * U, d: 8.1 * U, h: 1.9 * U },
    setStack(shear) {
      tablets.forEach((o, i) => {
        // The bottom tablet stays; each one above slides a little further, the way a pushed stack leans.
        const k = i / (STACK.n - 1);
        o.position.x = STACK.x + shear * (k + 0.1 * Math.sin(Math.PI * k));
      });
      stackPick.position.x = STACK.x + shear / 2;
      stackPick.scale.x = 1 + Math.abs(shear) / STACK.w;
    },
    // The plate at height y (0 = the mat, H = the tips); null puts it away and gives back the whole solids.
    setPlate(y) {
      const on = y !== null;
      plate.visible = disk.visible = tri.visible = on;
      if (on !== clipped) {
        clipped = on;
        for (const m of cut) (m.clippingPlanes = on ? [clip] : null), (m.needsUpdate = true);
      }
      if (!on) return;
      plate.position.y = F + y;
      plate.updateWorldMatrix(true, false);
      clip.constant = plate.getWorldPosition(wp).y + 0.0004;
      const f = Math.max(1 - y / H, 0.001); // the section is the base, shrunk by this ratio about the tip
      disk.scale.setScalar(R * f);
      disk.position.set(HEAP.x, F + y + 0.006, HEAP.z);
      tri.scale.set(f, 1, f);
      tri.position.set(V.A.x + SPOT.x, F + y + 0.006, V.A.z + SPOT.z);
      edgeTop.scale.x = f;
      edgeTop.position.copy(tri.position);
      edgeLow.position.set(tri.position.x, F + 0.02, tri.position.z + 0.02);
    },
    // The section areas, measured off the two figures themselves.
    sections(y) {
      const f = 1 - y / H;
      const p = triGeo.attributes.position;
      return [Math.PI * (R * f) ** 2, 0.5 * Math.abs(p.getX(1) * p.getZ(2) - p.getX(2) * p.getZ(1)) * f * f, Math.PI * R * R];
    },
    dispose() {
      stand.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [].concat(o.material || [])) m.map?.dispose?.(), m.dispose?.();
      });
    },
  };
}
