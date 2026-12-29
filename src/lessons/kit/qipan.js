// 国王的棋盘：一块胡桃木和枫木的棋盘平放在书上，前面一道宽木边写着此刻那一句；麦粒一颗颗都是真的，袋子在第 1 格旁边。
// The board's face, the grains' shape and the sack are taken over from the first chessboard page; everything else is new.
// Ground units: 1 = one square; x to the right, y away from the reader, z up. The field is x ∈ [−4, 4], y ∈ [0, 8].
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';

export const M = 0.0236, TOP = 0.262, N = 7;
export const cellX = (k) => -4.5 + k; // the middle of file k
export const RANK = (r) => r + 0.5; // the middle of rank r (0 is the front one)
export const FRONT = { y0: -2.35, y1: -0.42 }; // the wide front edge, where the words are
export const GOLD = '#ffc83d', BLUE = '#6fd0ec';
const tau = Math.PI * 2, narrow = innerWidth < 760;
const rng = (seed) => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
const std = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o });

// The playing field: maple and walnut squares, the grain turning a quarter between neighbours.
function fieldMap() {
  const rnd = rng(8191);
  return canvasMap(1024, 1024, (g, w) => {
    const s = w / 8;
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const dark = (i + j) % 2 === 0; // a1, the king's first square, is dark
        const x = i * s,
          y = (7 - j) * s;
        g.save();
        g.beginPath();
        g.rect(x, y, s, s);
        g.clip();
        g.fillStyle = dark ? '#6a4026' : '#e0bd86';
        g.fillRect(x, y, s, s);
        const along = (i + j) % 2 === 0 ? (i % 2 === 0) : (j % 2 === 0);
        for (let k = 0; k < 26; k++) {
          const o = rnd() * s,
            amp = 1 + rnd() * 3,
            ph = rnd() * tau;
          g.strokeStyle = dark
            ? `rgba(${rnd() > 0.5 ? '40,22,12' : '120,78,48'},${0.25 + rnd() * 0.3})`
            : `rgba(${rnd() > 0.5 ? '176,128,74' : '240,214,170'},${0.25 + rnd() * 0.35})`;
          g.lineWidth = 0.6 + rnd() * 1.6;
          g.beginPath();
          for (let t = 0; t <= s; t += 6) {
            const d = o + amp * Math.sin(t / 22 + ph);
            if (along) t ? g.lineTo(x + t, y + d) : g.moveTo(x + t, y + d);
            else t ? g.lineTo(x + d, y + t) : g.moveTo(x + d, y + t);
          }
          g.stroke();
        }
        const sh = g.createRadialGradient(x + s * 0.3, y + s * 0.3, 0, x + s / 2, y + s / 2, s * 0.8);
        sh.addColorStop(0, 'rgba(255,240,210,.10)');
        sh.addColorStop(1, 'rgba(0,0,0,.06)');
        g.fillStyle = sh;
        g.fillRect(x, y, s, s);
        g.restore();
      }
    g.strokeStyle = 'rgba(30,16,8,.45)';
    g.lineWidth = 1.2;
    for (let k = 0; k <= 8; k++) {
      g.beginPath();
      g.moveTo(k * s, 0);
      g.lineTo(k * s, w);
      g.moveTo(0, k * s);
      g.lineTo(w, k * s);
      g.stroke();
    }
  });
}
function walnutMap() {
  const rnd = rng(431);
  const t = canvasMap(1024, 256, (g, w, h) => {
    g.fillStyle = '#4e2f1b';
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 120; k++) {
      const y0 = rnd() * h,
        amp = 2 + rnd() * 6,
        ph = rnd() * tau;
      g.strokeStyle = `rgba(${rnd() > 0.5 ? '28,15,8' : '118,76,44'},${0.2 + rnd() * 0.35})`;
      g.lineWidth = 0.8 + rnd() * 2;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = y0 + amp * Math.sin(x / 70 + ph);
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// Coarse burlap: thick slubby threads over and under, dark gaps between them.
function burlap(base = [168, 136, 90], seed = 77) {
  const rnd = rng(seed);
  const t = canvasMap(256, 256, (g, w, h) => {
    g.fillStyle = `rgb(${base[0] * 0.55},${base[1] * 0.55},${base[2] * 0.55})`;
    g.fillRect(0, 0, w, h);
    const p = 8;
    for (let i = 0; i < w / p; i++)
      for (let j = 0; j < h / p; j++) {
        const v = 0.82 + rnd() * 0.32;
        const c = `rgb(${Math.min(255, base[0] * v) | 0},${Math.min(255, base[1] * v) | 0},${Math.min(255, base[2] * v) | 0})`;
        g.fillStyle = c;
        if ((i + j) % 2) g.fillRect(i * p + 0.5, j * p + 1.5, p - 1, p - 3);
        else g.fillRect(i * p + 1.5, j * p + 0.5, p - 3, p - 1);
      }
    for (let k = 0; k < 220; k++) {
      g.strokeStyle = rnd() > 0.5 ? 'rgba(60,42,22,.35)' : 'rgba(230,206,160,.3)';
      g.lineWidth = 0.6;
      const x = rnd() * w,
        y = rnd() * h,
        a = rnd() * tau;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
// One wheat grain, a crease along its belly.
function grainGeometry() {
  const geo = new T.SphereGeometry(1, 10, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    // A crease along the belly, slightly pointed ends.
    const crease = y < 0 ? 1 - 0.35 * Math.exp(-z * z * 30) : 1;
    pos.setXYZ(i, x * (1 - 0.12 * (1 - Math.abs(x))), y * crease, z);
  }
  geo.scale(0.12, 0.055, 0.05);
  geo.computeVertexNormals();
  return geo;
}
function pileSpots(n, seed) {
  const rnd = rng(seed * 977 + n * 13 + 5);
  const R = 0.11 + 0.33 * Math.cbrt(n / 128),
    H = n < 6 ? 0 : 1.15 * R * Math.min(1, (n - 5) / 40);
  const out = [];
  for (let j = 0; j < n; j++) {
    const r = n === 1 ? 0 : R * Math.sqrt(rnd()),
      a = rnd() * tau;
    const z = 0.048 + H * (1 - r / R) * (0.55 + 0.45 * rnd());
    out.push({ x: r * Math.cos(a), y: r * Math.sin(a), z, rz: rnd() * tau, rx: (rnd() - 0.5) * (H ? 0.9 : 0.15) });
  }
  return out.sort((p, q) => p.z - q.z);
}

// A row of seven piles. Every grain drawn is one grain counted: it falls onto its square, may leave again, and moves with its row.
function makePiles(parent, cap) {
  const mesh = new T.InstancedMesh(grainGeometry(), std({ color: 0xffffff, roughness: 0.55 }), cap), rnd = rng(19), col = new T.Color();
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.raycast = () => {};
  mesh.userData.noFrame = true;
  for (let i = 0; i < cap; i++) {
    const v = rnd();
    mesh.setColorAt(i, col.setRGB(0.80 + 0.16 * v, 0.53 + 0.15 * v, 0.20 + 0.08 * rnd()));
  }
  parent.add(mesh);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
  const cache = new Map(), spotsOf = (n, k) => cache.get(n + '|' + k) ?? cache.set(n + '|' + k, pileSpots(n, k)).get(n + '|' + k);
  // piles: [{ n, in, out }] — n grains, `in` 0…1 how far they have fallen, `out` 0…1 how far they have gone again.
  return (piles) => {
    let i = 0;
    piles.forEach((pile, k) => {
      if (!pile || !pile.n || pile.in <= 0 || pile.out >= 1) return;
      const spots = spotsOf(pile.n, k + 1);
      for (let j = 0; j < pile.n && i < cap; j++) {
        const a = Math.min(1, Math.max(0, pile.in * 1.9 - (0.9 * j) / pile.n)), c = spots[j];
        if (a <= 0) continue;
        const up = pile.out * (1.1 + 0.9 * ((j * 7) % 10) / 10);
        p.set(cellX(k + 1) + c.x * 0.72, RANK(0) + 0.13 + c.y * 0.72, TOP + c.z + (1 - a * a) * 2 + up);
        q.setFromEuler(e.set(c.rx + (1 - a) * 5 + up * 2, 0, c.rz + (1 - a) * 3));
        s.setScalar(1 - pile.out);
        mesh.setMatrixAt(i++, m4.compose(p, q, s));
      }
    });
    mesh.count = i;
    mesh.instanceMatrix.needsUpdate = true;
  };
}

// The heap that buries the board: a mound under a full coat of single grains. set(k), k = 0…1, lets it grow; its foot never
// passes the front rank, so the words on the front edge stay in sight.
function makeHeap(parent, floor) {
  const g = new T.Group(), rnd = rng(77), COUNT = 3400, SEG = 72, RINGS = 18;
  g.visible = false;
  parent.add(g);
  const profile = (r) => Math.max(0, (1 - Math.sqrt(r * r + 0.03)) / 0.827);
  // Round at the top, square at the foot like the board it covers.
  const reach = (a, r) => 1 + r * r * ((Math.cos(a) ** 4 + Math.sin(a) ** 4) ** -0.25 - 1);
  const v = [], idx = [];
  for (let i = 0; i <= RINGS; i++)
    for (let j = 0; j <= SEG; j++) {
      const r = i / RINGS, a = (j / SEG) * tau;
      v.push(r * reach(a, r) * Math.cos(a), r * reach(a, r) * Math.sin(a), profile(r));
      if (i && j) {
        const q = i * (SEG + 1) + j;
        idx.push(q - SEG - 2, q - 1, q, q - SEG - 2, q, q - SEG - 1);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mound = new T.Mesh(geo, std({ color: 0xc08a3e, roughness: 0.9 }));
  mound.castShadow = mound.receiveShadow = true;
  const seed = new T.SphereGeometry(1, 6, 4);
  seed.scale(0.155, 0.072, 0.062);
  const coat = new T.InstancedMesh(seed, std({ color: 0xffffff, roughness: 0.5 }), COUNT), col = new T.Color();
  coat.instanceMatrix.setUsage(T.DynamicDrawUsage);
  coat.frustumCulled = false;
  coat.receiveShadow = true;
  for (const m of [mound, coat]) {
    m.raycast = () => {};
    m.userData.noFrame = true;
    g.add(m);
  }
  const spots = Array.from({ length: COUNT }, (_, i) => {
    const r = Math.sqrt(rnd()), a = rnd() * tau, w = rnd();
    // Single grains catch the light every way at once; the side of the heap they lie on decides how light they are.
    const lit = 0.80 + 0.30 * r * (0.55 * Math.sin(a) - 0.75 * Math.cos(a)) + 0.10 * (1 - r);
    coat.setColorAt(i, col.setRGB((0.80 + 0.2 * w) * lit, (0.52 + 0.18 * w) * lit, (0.18 + 0.1 * rnd()) * lit));
    const far = reach(a, r);
    return { x: r * far * Math.cos(a), y: r * far * Math.sin(a), h: profile(r), rx: (rnd() - 0.5) * 1.1, ry: (rnd() - 0.5) * 0.9, rz: rnd() * tau, up: 0.02 + 0.07 * rnd() };
  });
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  let last = -1;
  g.set = (k) => {
    g.visible = k > 0;
    if (!g.visible || Math.abs(k - last) < 1e-4) return;
    last = k;
    const R = 0.7 + 3.5 * k ** 0.8, H = 0.56 * R, cx = 2.6 * (1 - k) ** 1.5;
    mound.scale.set(R, R, H);
    mound.position.set(cx, R + 0.02, floor - 0.01);
    coat.count = Math.round(COUNT * (R / 4.2) ** 2);
    for (let i = 0; i < coat.count; i++) {
      const s = spots[i];
      coat.setMatrixAt(i, m4.compose(P.set(cx + s.x * R, R + 0.02 + s.y * R, floor + s.h * H + s.up), q.setFromEuler(e.set(s.rx, s.ry, s.rz)), one));
    }
    coat.instanceMatrix.needsUpdate = true;
  };
  return g;
}

export function makeBoard(root) {
  const ground = new T.Group();
  root.add(ground);
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(M);
  ground.position.set(0, 0.006, 3.05 * M);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = ground) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData.noFrame = true;
    parent.add(m);
    return m;
  };
  const quiet = (m) => {
    m.raycast = () => {};
    return m;
  };
  const solid = (m) => {
    m.castShadow = m.receiveShadow = true;
    return quiet(m);
  };
  // ---- the board: field, rim, a brass line, and the wide front edge ----
  const walnut = std({ map: walnutMap(), roughness: 0.5 });
  const slab = (x0, y0, x1, y1, z, h) => solid(add(new RoundedBoxGeometry(x1 - x0, y1 - y0, h, 3, 0.07), walnut, (x0 + x1) / 2, (y0 + y1) / 2, z + h / 2));
  slab(-4.62, FRONT.y0, 4.62, 8.6, -0.22, 0.46);
  const field = add(new T.PlaneGeometry(8, 8), std({ map: fieldMap(), roughness: 0.5 }), 0, 4, 0.262);
  field.receiveShadow = true;
  quiet(field);
  for (const [x0, y0, x1, y1] of [[-4.62, -0.42, 4.62, 0], [-4.62, 8, 4.62, 8.6], [-4.62, 0, -4, 8], [4, 0, 4.62, 8]]) slab(x0, y0, x1, y1, 0.16, 0.17);
  // The front edge has its own, finer grain: the words stand on it.
  const plain = walnut.map.clone();
  plain.repeat.set(3, 1.6);
  plain.needsUpdate = true;
  const edge = add(new T.PlaneGeometry(9.12, FRONT.y1 - FRONT.y0 - 0.1), std({ map: plain, color: 0xc9b3a2, roughness: 0.6 }), 0, (FRONT.y0 + FRONT.y1) / 2, 0.2415);
  edge.receiveShadow = true;
  quiet(edge);
  const brass = std({ color: 0xd2a550, roughness: 0.35, metalness: 0.5 });
  for (const [x, y, w, d] of [[0, -0.09, 8.3, 0.035], [0, 8.09, 8.3, 0.035], [-4.09, 4, 0.035, 8.2], [4.09, 4, 0.035, 8.2]]) quiet(add(new T.BoxGeometry(w, d, 0.02), brass, x, y, 0.335));
  // Seen from above the face stands a little under its rim.
  const Z = 0.262;

  // ---- words on the squares ----
  const labels = [];
  function word(parent, { size = 0.42, color = '#fff6df', halo = 'rgba(40,20,8,.92)', wide = 2.6, order = 8 } = {}) {
    const W = 128 * wide, H = 128;
    const mat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
    const m = quiet(add(new T.PlaneGeometry(size * 2 * wide, size * 2), mat, 0, 0, Z + 0.02, parent));
    m.renderOrder = order;
    let shown = null;
    m.say = (text) => {
      if (text === shown) return m;
      shown = text;
      mat.map?.dispose();
      mat.map = canvasMap(W, H, (g) => {
        const sub = document.createElement('canvas');
        sub.width = W;
        sub.height = H;
        drawCaption(sub.getContext('2d'), text, W, H, { size: 60, two: 60, margin: 6, oneRow: true, color, italic: /[a-zA-Z]/, family: '"Times New Roman","Songti SC",serif', weight: 700 });
        // a dark rim round the letters, so they read on maple and on walnut alike
        const ring = document.createElement('canvas');
        ring.width = W;
        ring.height = H;
        const r = ring.getContext('2d');
        r.drawImage(sub, 0, 0);
        r.globalCompositeOperation = 'source-in';
        r.fillStyle = halo;
        r.fillRect(0, 0, W, H);
        for (let a = 0; a < tau; a += tau / 14) g.drawImage(ring, 5 * Math.cos(a), 5 * Math.sin(a));
        g.drawImage(sub, 0, 0);
      });
      mat.needsUpdate = true;
      return m;
    };
    labels.push(m);
    return m;
  }

  // ---- a row of seven squares: piles, a coloured frame, a number on each square, a tag on the rim ----
  function row(color) {
    const g = new T.Group();
    ground.add(g);
    const flat = new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false });
    const bars = [[0, 0.03, 6.98, 0.07], [0, 0.97, 6.98, 0.07], [-3.46, 0.5, 0.07, 0.94], [3.46, 0.5, 0.07, 0.94]].map(([x, y, w, d]) => {
      const b = quiet(add(new T.PlaneGeometry(w, d), flat, x - 0.5, y, Z + 0.012, g));
      b.renderOrder = 5;
      return b;
    });
    const wash = quiet(add(new T.PlaneGeometry(6.9, 0.92), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), -0.5, 0.5, Z + 0.01, g));
    wash.renderOrder = 4;
    const numbers = Array.from({ length: N }, (_, k) => {
      const w = word(g, { size: narrow ? 0.4 : 0.32, wide: 1.7 });
      w.position.set(cellX(k + 1), narrow ? 0.2 : 0.17, Z + 0.03);
      return w;
    });
    const tag = word(g, { size: 0.36, wide: 1.7, color, order: 9 }); // on the board's own rim, never on the book's words
    const pick = add(new T.BoxGeometry(7.6, 1.25, 1.1), new T.MeshBasicMaterial({ visible: false }), -0.5, 0.55, 0.75, g);
    pick.userData.pick = true;
    pick.raycast = T.Mesh.prototype.raycast;
    return { g, bars, flat, wash, numbers, tag, pick, piles: makePiles(g, 420) };
  }
  const low = row(GOLD), high = row(BLUE);

  // ---- a small arrow: which way the thing in hand goes ----
  function arrow(color = '#fff1c4') {
    const s = new T.Shape();
    s.moveTo(-0.62, -0.085);
    s.lineTo(0.12, -0.085);
    s.lineTo(0.12, -0.26);
    s.lineTo(0.62, 0);
    s.lineTo(0.12, 0.26);
    s.lineTo(0.12, 0.085);
    s.lineTo(-0.62, 0.085);
    const g = new T.Group();
    ground.add(g);
    const dark = quiet(add(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: '#2a1408', transparent: true, opacity: 0.55, depthTest: false, depthWrite: false, toneMapped: false }), 0, 0, 0, g));
    dark.scale.set(1.12, 1.35, 1);
    dark.renderOrder = 20;
    const m = quiet(add(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), 0, 0, 0.002, g));
    m.renderOrder = 21;
    g.visible = false;
    return g;
  }

  // ---- the sack ----
  function sack(scale, seed, base) {
    const g = new T.Group();
    ground.add(g);
    const body = new T.Group();
    body.scale.setScalar(scale);
    g.add(body);
    // A heavy, slumped belly gathers into a knotted neck and opens into a scalloped lip.
    const profile = [
      [0.08, -1.72],
      [0.55, -1.69],
      [0.78, -1.55],
      [0.81, -1.29],
      [0.75, -1.04],
      [0.71, -0.85],
      [0.62, -0.67],
      [0.49, -0.51],
      [0.32, -0.39],
      [0.16, -0.27],
      [0.15, -0.22],
      [0.21, -0.12],
      [0.32, 0],
    ];
    const geo = new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      scale === 1 ? 40 : 20,
    );
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        h = pos.getY(i),
        z = pos.getZ(i);
      const a = Math.atan2(z, x),
        t = (h + 1.72) / 1.72;
      const fold = Math.cos(7 * a + 2 * t + 0.4 * Math.sin(3 * h));
      const k = 1 + 0.11 * Math.sin(3 * a + h * 3 + seed) + (0.07 + 0.15 * t) * fold;
      pos.setXYZ(i, x * k + 0.19 * (1 - t), h + 0.075 * t * Math.sin(5 * a), z * k * 0.85 + 0.1 * Math.sin(t * 4));
    }
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    const tex = burlap(base, seed);
    tex.repeat.set(3, 2);
    const cloth = std({ map: tex, bumpMap: tex, bumpScale: 0.12, roughness: 1, side: T.DoubleSide });
    const skin = add(geo, cloth, 0, 0, 0, body);
    const cord = std({ color: 0x714020, roughness: 1 });
    const tie = add(new T.TorusGeometry(0.18, 0.055, 5, 14), cord, 0.03, 0.04, -0.25, body);
    tie.rotation.y = 0.15;
    const knot = add(new T.TorusGeometry(0.13, 0.035, 6, 16), cord, 0.24, -0.08, -0.29, body);
    knot.scale.set(1.5, 0.68, 1);
    knot.rotation.set(0.75, 0.55, -0.5);
    const pick = add(new T.CylinderGeometry(1.05, 1.05, 2.3, 10).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ visible: false }), 0, 0, -0.8, body);
    pick.userData.pick = true;
    return { g, body, cloth, pieces: [skin, tie, knot] };
  }
  const bag = sack(0.92, 5, [186, 150, 100]);
  for (const m of bag.pieces) solid(m);
  // Grains running out of it while it is in the hand.
  const stream = new T.InstancedMesh(grainGeometry(), std({ color: 0xe3b25a, roughness: 0.55 }), 26);
  stream.frustumCulled = false;
  stream.raycast = () => {};
  stream.userData.noFrame = true;
  ground.add(stream);
  const heap = makeHeap(ground, Z);

  // ---- q = 1 ?: a maple tile on the board's right edge ----
  const tile = new T.Group();
  ground.add(tile);
  const chip = add(new RoundedBoxGeometry(1.7, 0.92, 0.26, 3, 0.06), std({ color: 0xf0d9a8, roughness: 0.55 }), 0, 0, 0.13, tile);
  chip.castShadow = chip.receiveShadow = true;
  const chipWord = word(tile, { size: 0.36, wide: 2.2, color: '#5a2d10', halo: 'rgba(255,244,214,.9)' });
  chipWord.position.set(0, 0, 0.275);
  chipWord.say('q = 1 ?');
  tile.position.set(2.9, 2.5, Z);
  tile.visible = false;
  const tilePick = add(new T.BoxGeometry(2.2, 1.4, 0.9), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.4, tile);
  tilePick.userData.pick = true;

  // What the camera keeps in view.
  const frame = quiet(new T.Mesh(new T.BoxGeometry(10.9, 11.2, 0.6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })));
  frame.position.set(-0.55, 3.15, 0.3);
  ground.add(frame);
  return { ground, low, high, word, arrow, bag, stream, heap, tile, tilePick, Z };
}
