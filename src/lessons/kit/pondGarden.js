// 三角形的中位线: a garden pond between two square pavilions, and the bridge that is to join them.
// Ground units: 1 = 1 cm on the page, z up (see flatInk.js). B and C are the two landings; A is a surveying pole on the brick bank.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasMap } from './archBench.js';
import { envFor } from './type.js';
import { flatInk } from './flatInk.js';
import { B, C, HALL, outline } from './pondShape.js';

export const M = 0.0122;
export const YARD = { x0: -14.1, x1: 14.9, y0: -12.8, y1: 13, slab: -9 }; // slab: where the long stone for the words begins
const SPAN = (C[0] - B[0]) / 2, // one half of the bridge: as long as DE
  WATER = -0.5;
const rng = (seed) => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

// The whole yard painted once: dark garden brick in herringbone, a pale stone rim round the water, a long pale slab in front for the words.
function yard() {
  const { x0, x1, y0, y1 } = YARD,
    pw = 2048,
    k = pw / (x1 - x0),
    ph = Math.round((y1 - y0) * k),
    X = (x) => (x - x0) * k,
    Y = (y) => (y1 - y) * k;
  return canvasMap(pw, ph, (g, w, h) => {
    const rnd = rng(77);
    g.fillStyle = '#4b5355';
    g.fillRect(0, 0, w, h);
    const u = 0.64 * k,
      n = Math.ceil((w + h) / u);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(Math.PI / 4);
    g.translate((-n * u) / 2, (-n * u) / 2);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const t = (((i - j) % 4) + 4) % 4;
        if (t !== 0 && t !== 3) continue;
        const L = 40 + rnd() * 5,
          bw = t ? u : 2 * u,
          bh = t ? 2 * u : u;
        g.fillStyle = `hsl(${196 + rnd() * 16},${7 + rnd() * 4}%,${L}%)`;
        g.fillRect(i * u + 1.6, j * u + 1.6, bw - 3.2, bh - 3.2);
        g.fillStyle = 'rgba(255,255,255,.07)';
        g.fillRect(i * u + 1.6, j * u + 1.6, bw - 3.2, 3);
        for (let q = 0; q < 5; q++) {
          g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)';
          g.fillRect(i * u + 3 + rnd() * (bw - 12), j * u + 3 + rnd() * (bh - 10), 3 + rnd() * 6, 2 + rnd() * 2);
        }
      }
    g.restore();
    // a slow unevenness, so that the bank is not one flat tone
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        r = 120 + rnd() * 260,
        gr = g.createRadialGradient(x, y, 0, x, y, r),
        c = rnd() > 0.5 ? '196,206,200' : '24,30,32';
      gr.addColorStop(0, `rgba(${c},.09)`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    // the stone rim
    const shore = new Path2D();
    outline.forEach(([x, y], i) => shore[i ? 'lineTo' : 'moveTo'](X(x), Y(y)));
    shore.closePath();
    g.lineJoin = 'round';
    for (const [wide, color] of [
      [2.1, 'rgba(18,24,26,.4)'],
      [1.75, '#a9a698'],
      [1.5, '#bdb9a9'],
    ]) {
      g.lineWidth = wide * k;
      g.strokeStyle = color;
      g.stroke(shore);
    }
    // the long slab
    const top = Y(YARD.slab);
    g.fillStyle = 'rgba(18,24,26,.45)';
    g.fillRect(0, top - 5, w, 8);
    const gr = g.createLinearGradient(0, top, 0, h);
    gr.addColorStop(0, '#d9d3c2');
    gr.addColorStop(1, '#cbc4b0');
    g.fillStyle = gr;
    g.fillRect(0, top, w, h - top);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(255,252,240,.28)' : 'rgba(92,84,66,.12)';
      g.fillRect(rnd() * w, top + rnd() * (h - top), 1 + rnd() * 3, 1 + rnd() * 2);
    }
  });
}
function grainMap(seed, [H, S, L]) {
  const rnd = rng(seed);
  return canvasMap(256, 128, (g, w, h) => {
    g.fillStyle = `hsl(${H},${S}%,${L}%)`;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const y = rnd() * h;
      g.strokeStyle = `hsla(${H + rnd() * 8 - 4},${S}%,${L + (rnd() - 0.55) * 24}%,.4)`;
      g.lineWidth = 0.6 + rnd() * 2;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + rnd() * 6 - 3, w * 0.7, y + rnd() * 6 - 3, w, y + rnd() * 4 - 2);
      g.stroke();
    }
  });
}
// A square roof with four hollow slopes and lifted corners, y up; tiles run down to the eaves.
const slope = (R, H, lift) => (s, u, t) => {
  const a = R * (1 - t) + 0.05 * t,
    y = H * (0.36 * t + 0.64 * t * t) + lift * Math.abs(u) ** 4 * (1 - t) ** 3,
    [x, z] = [
      [u * a, a],
      [a, -u * a],
      [-u * a, -a],
      [-a, u * a],
    ][s];
  return [x, y, z];
};
function roof(at, R) {
  const pos = [],
    uv = [],
    idx = [],
    N = 14,
    K = 18;
  for (let s = 0; s < 4; s++) {
    const base = pos.length / 3;
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= K; i++) {
        const u = -1 + (2 * i) / K,
          t = j / N;
        pos.push(...at(s, u, t));
        uv.push((u * R * (1 - t)) / 0.21, t * 13);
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

export function makeGarden(root) {
  const ground = new T.Group();
  root.add(ground);
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(M);
  ground.position.set(0, 0.0195, 0);
  const ink = flatInk(ground),
    { put, still } = ink,
    { x0, x1, y0, y1 } = YARD;
  const std = (o, k = 0.35) => envFor(new T.MeshStandardMaterial({ roughness: 0.85, ...o }), k);
  const real = (m) => {
    still(m);
    m.userData.noFrame = m.castShadow = m.receiveShadow = true;
    return m;
  };
  const solid = (geo, mat, x, y, z, parent = ground) => real(put(geo, mat, x, y, z, parent));
  // Many small still parts become one mesh for each material: the same picture for far fewer draws.
  function fuse(parent, ...groups) {
    for (const x of [parent, ...groups]) x.updateWorldMatrix(true, true);
    const back = parent.matrixWorld.clone().invert(),
      sets = new Map();
    for (const group of groups)
      group.traverse((m) => {
        if (!m.isMesh) return;
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        g.applyMatrix4(back.clone().multiply(m.matrixWorld));
        if (!sets.has(m.material)) sets.set(m.material, []);
        sets.get(m.material).push(g);
      });
    for (const group of groups) group.clear();
    for (const [mat, list] of sets) {
      const m = real(new T.Mesh(mergeGeometries(list), mat));
      m.receiveShadow = mat !== roofMat;
      parent.add(m);
    }
  }
  const many = (geo, mat, n) => {
    const m = real(new T.InstancedMesh(geo, mat, n));
    m.frustumCulled = false;
    ground.add(m);
    return m;
  };

  // ---- the bank ----
  still(ink.shadow(x0, y0, x1, y1, -1.5));
  const top = yard();
  top.wrapS = top.wrapT = T.ClampToEdgeWrapping;
  top.anisotropy = 8;
  top.repeat.set(1 / (x1 - x0), 1 / (y1 - y0));
  top.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0));
  const s = ink.round(new T.Shape(), x0, y0, x1, y1, 0.7),
    hole = new T.Path();
  outline.forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y)));
  hole.closePath();
  s.holes.push(hole);
  solid(new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelOffset: -0.08, bevelSegments: 2, curveSegments: 6 }), [std({ map: top, roughness: 0.9 }, 0.16), std({ color: '#8d8a7d', roughness: 0.95 }, 0.15)], 0, 0, -1.58);

  // ---- the water: deep in the middle, clear at the edge ----
  const X0 = -15,
    Y0 = -9.8,
    W = 30,
    H = 11;
  const depth = canvasMap(512, 188, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.beginPath();
    outline.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](((x - X0) / W) * w, (1 - (y - Y0) / H) * h));
    g.closePath();
    for (let i = 14; i > 0; i--) {
      g.strokeStyle = `rgba(0,0,0,${0.05 + 0.012 * (14 - i)})`;
      g.lineWidth = i * 3.4;
      g.stroke();
    }
  });
  depth.colorSpace = T.NoColorSpace;
  const u = {
    uT: { value: 0 },
    uD: { value: depth },
    uDeep: { value: new T.Color(0x0b4f5e) },
    uShoal: { value: new T.Color(0x4fa79f) },
    uGlint: { value: new T.Color(0xdff7ee) },
    uRing: { value: new T.Vector3(0, 0, 9) }, // where the last ripple began, and how long ago
  };
  still(
    put(
      new T.ShapeGeometry(new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)))),
      new T.ShaderMaterial({
        uniforms: u,
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec2 p; uniform float uT; uniform sampler2D uD; uniform vec3 uDeep; uniform vec3 uShoal; uniform vec3 uGlint; uniform vec3 uRing;
        // A net of light, folded a few times, as sun makes on moving water.
        float net(vec2 q){ vec2 i = q; float c = 1.0; for (int n = 0; n < 4; n++) { float t = uT * (1.0 - 0.28 * float(n)); i = q + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1.0 / length(vec2(q.x / (sin(i.x + t) / 0.005), q.y / (cos(i.y + t) / 0.005))); } c = 1.17 - pow(c / 4.0, 1.4); return pow(abs(c), 8.0); }
        void main(){
          float d = texture2D(uD, (p - vec2(${X0.toFixed(1)}, ${Y0.toFixed(1)})) / vec2(${W.toFixed(1)}, ${H.toFixed(1)})).r;
          vec3 c = mix(uShoal, uDeep, smoothstep(0.05, 0.95, d));
          float n = clamp(net(mod(p * 0.62, 6.2831853) - 250.0), 0.0, 1.0);
          c += uGlint * n * mix(0.30, 0.09, d);
          c *= 0.95 + 0.06 * sin(p.y * 1.7 + 0.6 * sin(p.x * 0.7 + uT) + uT * 0.8);
          float r = length(p - uRing.xy) - uRing.z * 4.2;
          c += uGlint * (exp(-r * r * 7.0) + 0.6 * exp(-(r + 0.9) * (r + 0.9) * 9.0)) * 0.4 * smoothstep(1.7, 0.1, uRing.z);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
      }),
      0,
      0,
      WATER,
    ),
  );
  // Rough stones along the water's edge.
  {
    const rnd = rng(4021),
      spots = [];
    let far = 0;
    outline.forEach(([x, y], i) => {
      const [p, q] = outline[(i + 1) % outline.length];
      far += Math.hypot(p - x, q - y);
      if (far < 0.5) return;
      far = 0;
      if (Math.abs(x) > 6.6 && y > -4.4) return; // the landings and the way on to the pavilions stay clear
      spots.push([x + (rnd() - 0.5) * 0.36, y + (rnd() - 0.5) * 0.36, 0.2 + rnd() ** 1.6 * 0.38]);
    });
    const stone = new T.IcosahedronGeometry(1, 2),
      v = stone.attributes.position;
    for (let i = 0; i < v.count; i++) {
      // The same corner gets the same dent wherever it is shared.
      const [x, y, z] = [v.getX(i), v.getY(i), v.getZ(i)],
        q = 0.82 + 0.14 * Math.sin(5.1 * x + 1.3) * Math.sin(4.3 * y + 0.4) + 0.16 * Math.sin(3.7 * z + 2.1 * x);
      v.setXYZ(i, x * q, y * q, z * q);
    }
    stone.computeVertexNormals();
    const rocks = many(stone, std({ roughness: 1, flatShading: true }, 0.12), spots.length);
    const o = new T.Object3D(),
      c = new T.Color();
    spots.forEach(([x, y, r], i) => {
      o.position.set(x, y, -0.05);
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
      o.scale.set(r * (0.9 + rnd() * 0.5), r * (0.8 + rnd() * 0.4), r * (0.7 + rnd() * 0.5));
      o.updateMatrix();
      rocks.setMatrixAt(i, o.matrix);
      rocks.setColorAt(i, c.setHSL(0.1 + rnd() * 0.05, 0.07 + rnd() * 0.05, 0.2 + rnd() * 0.17));
    });
  }

  // ---- the two pavilions ----
  const pale = std({ color: '#c9c4b4' }, 0.3),
    red = std({ color: '#8a3022', roughness: 0.55 }, 0.5),
    green = std({ color: '#2f5a55', roughness: 0.6 }, 0.4),
    dark = std({ color: '#3b4448', roughness: 0.6 }, 0.4);
  const tiles = canvasMap(64, 64, (g, w) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    [[0, '#343b3e'], [0.25, '#6c777a'], [0.5, '#515b5e'], [0.66, '#363d41'], [1, '#343b3e']].forEach(([k, c]) => gr.addColorStop(k, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    g.fillStyle = 'rgba(12,16,18,.5)';
    g.fillRect(0, 0, w, 6);
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  const roofMat = std({ map: tiles, roughness: 0.6, side: T.DoubleSide }, 0.5);
  const R = 2.1,
    COL = 2.9,
    at = slope(R, 1.85, 0.5),
    roofGeo = roof(at, R),
    // the ridge tiles down the four corners, and the finial
    crest = mergeGeometries([
      ...[0, 1, 2, 3].map((k) => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new T.Vector3(...at(k, 1, i / 8)).add(new T.Vector3(0, 0.05, 0)))), 14, 0.085, 7)),
      new T.CylinderGeometry(0.12, 0.3, 0.3, 16).translate(0, 1.9, 0),
      new T.SphereGeometry(0.22, 18, 12).translate(0, 2.16, 0),
      new T.ConeGeometry(0.1, 0.4, 12).translate(0, 2.47, 0),
    ]);
  const halls = [];
  for (const side of [-1, 1]) {
    const hall = new T.Group(); // y up inside
    halls.push(hall);
    hall.position.set(side * HALL[0], HALL[1], 0);
    hall.rotation.x = Math.PI / 2;
    ground.add(hall);
    const box = (w, h, d, x, y, z, m) => solid(new T.BoxGeometry(w, h, d), m, x, y, z, hall);
    solid(new RoundedBoxGeometry(3.9, 1.7, 3.9, 2, 0.08), pale, 0, -0.5, 0, hall);
    box(3.4, 0.14, 3.4, 0, 0.42, 0, pale);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) solid(new T.CylinderGeometry(0.13, 0.145, COL, 14), red, x * 1.32, 0.49 + COL / 2, z * 1.32, hall);
    // seats with a low back round three sides; the side to the bank is open
    for (const [x, z, w, d] of [[0, 1.32, 2.64, 0.14], [-1.32, 0, 0.14, 2.64], [1.32, 0, 0.14, 2.64]]) {
      box(w, 0.1, d, x, 0.92, z, red);
      box(w, 0.09, d, x, 1.22, z, red);
      for (let i = 1; i < 6; i++) box(0.07, 0.36, 0.07, w > d ? x - w / 2 + (i * w) / 6 : x, 1.05, w > d ? z : z - d / 2 + (i * d) / 6, red);
    }
    box(2.95, 0.26, 2.95, 0, 0.42 + COL, 0, green);
    box(3.2, 0.1, 3.2, 0, 0.6 + COL, 0, red);
    solid(roofGeo, roofMat, 0, 0.55 + COL, 0, hall);
    solid(crest, dark, 0, 0.55 + COL, 0, hall);
  }

  // ---- landings, pole, rings ----
  const brass = std({ color: '#d9a441', roughness: 0.3, metalness: 0.8 }, 0.9),
    timber = std({ map: grainMap(5, [28, 40, 38]), roughness: 0.75 }, 0.3),
    white = std({ color: '#fff7ea', roughness: 0.6 }, 0.3),
    vermilion = std({ color: '#d2432a', roughness: 0.7, side: T.DoubleSide }, 0.3);
  const cyl = (r1, r2, h, z, mat, parent, n = 20) => {
    const m = solid(new T.CylinderGeometry(r1, r2, h, n), mat, 0, 0, z + h / 2, parent);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  // A stone landing joins each pavilion to its end of the bridge; the brass disc is the very point B or C.
  const quays = new T.Group();
  ground.add(quays);
  for (const side of [-1, 1]) {
    const from = C[0],
      to = HALL[0] - 1.9;
    solid(new RoundedBoxGeometry(to - from + 0.1, 2.5, 0.5, 2, 0.05), pale, (side * (from + to)) / 2, B[1], 0, quays);
    for (const y of [-1.12, 1.12]) {
      const g = new T.Group();
      quays.add(g);
      g.position.set(side * (from + 0.24), B[1] + y, 0.2);
      cyl(0.17, 0.2, 0.95, 0, pale, g, 14);
      solid(new T.SphereGeometry(0.21, 14, 10), pale, 0, 0, 1.05, g);
    }
    const disc = solid(new T.CylinderGeometry(0.36, 0.4, 0.12, 28), brass, side * from, B[1], 0.28, quays);
    disc.rotation.x = Math.PI / 2;
  }
  fuse(ground, ...halls, quays);
  // The surveying pole: red and white, on a brass foot, with a small flag.
  function station() {
    const g = new T.Group();
    ground.add(g);
    cyl(0.42, 0.55, 0.22, 0, brass, g, 28);
    for (let i = 0; i < 5; i++) cyl(0.11, 0.11, 0.52, 0.22 + i * 0.52, i % 2 ? white : vermilion, g, 14);
    const flag = new T.Shape();
    flag.moveTo(0, 0);
    flag.lineTo(1.15, 0.32);
    flag.lineTo(0, 0.7);
    flag.closePath();
    const f = solid(new T.ShapeGeometry(flag), vermilion, 0.1, 0, 2.06, g);
    f.rotation.x = Math.PI / 2;
    ink.grip(4.2, 5.4, 0.9, g).position.y = 1.2;
    return g;
  }
  function peg() {
    const g = new T.Group();
    ground.add(g);
    solid(new T.TorusGeometry(0.3, 0.1, 12, 28), brass, 0, 0, 0.14, g);
    cyl(0.16, 0.16, 0.2, 0.05, brass, g);
    g.hold = ink.grip(3.2, 3.2, 0.7, g);
    return g;
  }

  // ---- the bridge: two decks, each as long as DE, meeting on a pier at the middle of BC ----
  const planks = [grainMap(7, [27, 38, 44]), grainMap(19, [30, 34, 49]), grainMap(31, [25, 40, 40])].map((map) => std({ map, roughness: 0.8 }, 0.3));
  const deck = () => {
    const g = new T.Group();
    ground.add(g);
    const n = 15,
      w = SPAN / n;
    for (let i = 0; i < n; i++) solid(new T.BoxGeometry(w - 0.05, 1.7, 0.14), planks[(i * 2 + (i % 3)) % 3], (i + 0.5) * w, 0, 0.36, g);
    for (const y of [-0.62, 0.62]) solid(new T.BoxGeometry(SPAN - 0.04, 0.2, 0.26), timber, SPAN / 2, y, 0.17, g);
    for (const y of [-0.86, 0.86]) {
      solid(new T.BoxGeometry(SPAN - 0.1, 0.1, 0.1), red, SPAN / 2, y, 1.02, g);
      for (let i = 0; i <= 6; i++) solid(new T.BoxGeometry(0.11, 0.11, 0.72), red, 0.16 + (i * (SPAN - 0.32)) / 6, y, 0.7, g);
    }
    const whole = new T.Group();
    ground.add(whole);
    fuse(whole, g);
    g.removeFromParent();
    return whole;
  };
  const decks = [deck(), deck()],
    pier = new T.Group();
  ground.add(pier);
  solid(new RoundedBoxGeometry(0.8, 2.1, 1.7, 2, 0.08), pale, 0, 0, -0.75, pier);
  solid(new RoundedBoxGeometry(1.1, 2.3, 0.18, 2, 0.05), pale, 0, 0, 0.02, pier);
  // k 0…1: each deck is laid out on DE and carried over, without turning, to its half of BC; the pier comes up between them.
  const middle = [(B[0] + C[0]) / 2, B[1]],
    smooth = (t) => T.MathUtils.smoothstep(t, 0, 1);
  function bridge(k, D = B) {
    pier.visible = k > 0;
    pier.position.set(...middle, -1.8 * (1 - smooth(k * 4)));
    decks.forEach((g, i) => {
      const t = T.MathUtils.clamp((k - 0.47 * i) / 0.53, 0, 1),
        m = smooth((t - 0.16) / 0.84),
        to = i ? middle : B;
      g.visible = t > 0;
      g.scale.y = Math.max(0.02, smooth(t / 0.16)); // the planks roll out first
      g.position.set(D[0] + (to[0] - D[0]) * m, D[1] + (to[1] - D[1]) * m, 0.12 * (1 - m) + 2.1 * Math.sin(Math.PI * m));
    });
  }
  bridge(0);

  // ---- the two paths: wherever A walks, D and E draw the same line, half as large ----
  // D = B/2 + A/2 and E = C/2 + A/2, so it is one drawing standing in two places, and a third copy can glide from one to the other.
  // The gliding copy is thinner and pale: come home, it lies as a light core on the golden line.
  const path = new T.BufferGeometry(),
    bed = new T.BufferGeometry(),
    core = new T.BufferGeometry(),
    strokes = [B, C, B].map((p, i) => {
      const g = new T.Group();
      ground.add(g);
      g.position.set(p[0] / 2, p[1] / 2, 0.064 + i * 0.006);
      (i < 2 ? [[bed, '#3d2405'], [path, '#ffc02e']] : [[core, '#fffbe6']]).forEach(([geo, col], k) => {
        const m = still(put(geo, ink.flat(col), 0, 0, k * 0.003, g));
        m.renderOrder = 7 + i * 0.4 + k * 0.1;
        m.frustumCulled = false;
      });
      return g;
    });
  function ribbon(geo, pts, w) {
    const v = [],
      idx = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
      v.push((p[0] + n[0]) / 2, (p[1] + n[1]) / 2, 0, (p[0] - n[0]) / 2, (p[1] - n[1]) / 2, 0);
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    geo.setIndex(idx);
  }
  let drawn = '';
  // way: the places of A; k 0…1: how far the third copy has gone from D's path to E's; fade 1…0.
  function paths(way, k = 0, fade = 1) {
    const on = way.length > 1 && fade > 0;
    strokes.forEach((g, i) => (g.visible = on && (i < 2 || k > 0)));
    if (!on) return;
    const key = way.length + '|' + way[0] + '|' + way[way.length - 1];
    if (key !== drawn) {
      drawn = key;
      // Corners cut twice: a hand's line, not a string of straight pieces.
      let line = way;
      for (let r = 0; r < 2 && line.length > 2; r++) line = [line[0], ...line.slice(1).flatMap((p, i) => [0.25, 0.75].map((t) => [line[i][0] + (p[0] - line[i][0]) * t, line[i][1] + (p[1] - line[i][1]) * t])), line[line.length - 1]];
      ribbon(path, line, 0.25);
      ribbon(bed, line, 0.4);
      ribbon(core, line, 0.12);
    }
    strokes[2].position.x = (B[0] + (C[0] - B[0]) * k) / 2;
    strokes[2].position.y = (B[1] + (C[1] - B[1]) * k) / 2;
    for (const g of strokes) for (const m of g.children) m.material.opacity = fade;
  }
  paths([]);

  ink.frame(x0, y0, x1, y1);
  return { ground, ink, station, peg, bridge, paths, ring: u.uRing.value, time: u.uT };
}
