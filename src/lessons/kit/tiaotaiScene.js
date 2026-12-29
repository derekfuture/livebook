// 导数的几何意义: the diving pool of a swimming hall, set on the textbook page: white tiles, blue mosaic, a concrete tower.
// Everything is measured in metres. Heights are true: the water is h = 0, the platform is at 10 m, and the
// diver is drawn 1.4 times life size, to be seen; he crouches low enough to stand on the platform.
// To the right of the dive the same height is drawn against time: the t axis lies on the water.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { makeInk, makeStroke, makeSpark } from './glow.js';
import { makeDiver } from './diver.js';

export const U = 0.0258, // one metre on the page
  SX = 6.3, // metres of paper for one second
  EDGE = -3.45; // the front edge of the 10 m platform
// He leaves the edge and drifts outward a little while he falls.
export const across = (t) => EDGE - 0.14 + 1.45 * t;
export const h = (t) => -4.9 * t * t + 2.8 * t + 11;
export const dh = (t) => -9.8 * t + 2.8;
export const landing = (2.8 + Math.sqrt(2.8 * 2.8 + 4 * 4.9 * 11)) / 9.8;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  red = '#ff9484';
export const G = (t, y) => [t * SX, y];
export const TOP = 0.28,
  BASE = -2.3;
const RIM = { x0: -7.7, x1: 13.9, z0: -4.5, z1: 4.3 },
  MID = (RIM.x0 + RIM.x1) / 2;
export const FRONT = RIM.z1;
const POOL = { x0: -4.5, x1: 12.6, z0: -3.1, z1: 2.9 };

const rnd = (() => {
  let a = 5120711;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
// A rounded rectangle on the ground (x, −z).
function rounded(P, g, r, Kind = T.Shape) {
  const s = new Kind(),
    x0 = P.x0 - g,
    x1 = P.x1 + g,
    y0 = -P.z1 - g,
    y1 = -P.z0 + g;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r);
  s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1);
  s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function makePool(root) {
  const board = new T.Group();
  board.scale.setScalar(U);
  board.position.set(-MID * U, -BASE * U, 0);
  root.add(board);
  const uT = { value: 0 };
  const lit = (o) => new T.MeshStandardMaterial({ roughness: 0.9, ...o });
  const put = (geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    m.raycast = () => {};
    board.add(m);
    return m;
  };
  // ---- The basin: small tiles, each a little different, with pale joints ----
  const tiled = (n, joint, tone, size = 512) => {
    const t = canvasMap(size, size, (g, w) => {
      g.fillStyle = joint;
      g.fillRect(0, 0, w, w);
      const c = w / n,
        gap = Math.max(1, c * 0.07);
      for (let i = 0; i < n; i++)
        for (let k = 0; k < n; k++) {
          g.fillStyle = tone(rnd());
          g.fillRect(i * c + gap / 2, k * c + gap / 2, c - gap, c - gap);
        }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const deckTex = tiled(8, '#c9ccc8', (u) => `hsl(${40 + u * 12},${12 + u * 5}%,${88 + u * 5}%)`);
  deckTex.repeat.set(0.25, 0.25);
  const wallTex = tiled(16, '#2b7ba0', (u) => `hsl(${198 + u * 7},${62 + u * 10}%,${23 + u * 7}%)`);
  wallTex.repeat.set(0.28, 0.28);
  const deck = lit({ map: deckTex, roughness: 0.42 }),
    wall = lit({ map: wallTex, roughness: 0.3 }),
    white = lit({ color: 0xf4f3ee, roughness: 0.38 });
  const block = (P, g, rad, hole, y, depth, mats, bevel = 0) => {
    const shape = rounded(P, g, rad);
    if (hole) shape.holes.push(rounded(POOL, hole[0], hole[1], T.Path));
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
    const uv = geo.attributes.uv,
      p = geo.attributes.position,
      n = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) if (Math.abs(n.getZ(i)) < 0.5) uv.setXY(i, Math.abs(n.getX(i)) > 0.7 ? p.getY(i) : p.getX(i), p.getZ(i));
    geo.rotateX(-Math.PI / 2);
    const m = put(geo, mats, 0, y, 0);
    m.userData.qaSupport = m.userData.qaHollow = true;
    return m;
  };
  block(RIM, 0, 0.7, [0.05, 0.65], BASE, TOP - 0.2 - BASE, [deck, wall]);
  // The deck lies on the walls as one white slab with a rounded edge; a raised lip runs round the water.
  block(RIM, 0.08, 0.8, [0.05, 0.65], TOP - 0.16, 0.12, [deck, white], 0.05);
  block(POOL, 0.42, 0.9, [0.02, 0.6], TOP - 0.05, 0.08, [white, white], 0.03);
  // Water: pale by the near edge, deep under the platform; tile lines tremble on the bottom.
  const waterTex = canvasMap(1024, 320, (g, w, hh) => {
    const gr = g.createLinearGradient(0, 0, 0, hh);
    [
      [0, '#1b6f96'],
      [0.55, '#2c93b4'],
      [1, '#5bbccb'],
    ].forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, hh);
    g.strokeStyle = 'rgba(225,250,252,.2)';
    g.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 32) {
      g.beginPath();
      for (let y = 0; y <= hh; y += 8) g.lineTo(x + 3 * Math.sin(y * 0.05 + x), y);
      g.stroke();
    }
    for (let y = 0; y <= hh; y += 32) {
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 3 * Math.sin(x * 0.045 + y));
      g.stroke();
    }
  });
  const water = new T.MeshPhysicalMaterial({ map: waterTex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
  water.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT;
    sh.fragmentShader = 'uniform float uT;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 wuv = vMapUv + 0.0035 * vec2(sin(vMapUv.y * 40.0 + uT * 0.9), sin(vMapUv.x * 70.0 + uT * 0.7));
      diffuseColor *= texture2D(map, wuv);
      float ca = sin(wuv.x * 90.0 + sin(wuv.y * 34.0 + uT * 0.5) * 2.0) * sin(wuv.y * 46.0 + sin(wuv.x * 60.0 - uT * 0.4) * 2.0);
      diffuseColor.rgb += 0.05 * smoothstep(0.72, 1.0, abs(ca));`);
  };
  {
    const geo = new T.ShapeGeometry(rounded(POOL, 0.06, 0.6), 12),
      p = geo.attributes.position,
      uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - POOL.x0) / (POOL.x1 - POOL.x0), (p.getY(i) + POOL.z1) / (POOL.z1 - POOL.z0));
    geo.rotateX(-Math.PI / 2);
    put(geo, water, 0, 0, 0, false);
  }

  // ---- The tower: one concrete pier, platforms at 10 m and 5 m ----
  {
    const concrete = lit({ color: 0xe6e0d3, roughness: 0.85 }),
      steel = lit({ color: 0xc3c9ca, roughness: 0.4, metalness: 0.5 }),
      mat = lit({ color: 0x3c6f86, roughness: 0.95 });
    put(new RoundedBoxGeometry(1.15, 9.95 - TOP, 1.7, 2, 0.12), concrete, -6.25, TOP + (9.75 - TOP) / 2, -0.2);
    const deck = (y, x0, x1, w) => {
      put(new RoundedBoxGeometry(x1 - x0, 0.3, w, 2, 0.05), concrete, (x0 + x1) / 2, y - 0.17, -0.2);
      put(new T.BoxGeometry(x1 - x0 - 0.12, 0.02, w - 0.3), mat, (x0 + x1) / 2, y - 0.01, -0.2);
      for (const z of [-0.2 - w / 2 + 0.07, -0.2 + w / 2 - 0.07]) {
        const end = x1 - 1.0;
        for (const r of [0.5, 0.95]) {
          const bar = put(new T.CylinderGeometry(0.028, 0.028, end - x0, 8), steel, (x0 + end) / 2, y + r, z);
          bar.rotation.z = Math.PI / 2;
        }
        for (let i = 0; i <= 3; i++) put(new T.CylinderGeometry(0.03, 0.03, 0.97, 8), steel, x0 + 0.05 + ((end - x0 - 0.08) * i) / 3, y + 0.48, z);
      }
    };
    deck(10, -7.3, EDGE, 2.2);
    deck(5, -7.3, -4.1, 2.0);
    // The ladder behind the pier.
    for (const z of [-0.55, 0.15]) put(new T.CylinderGeometry(0.035, 0.035, 10.6 - TOP, 8), steel, -6.9, TOP + (10.6 - TOP) / 2, z);
    const rungs = new T.InstancedMesh(new T.CylinderGeometry(0.025, 0.025, 0.7, 6).rotateX(Math.PI / 2), steel, 32),
      at4 = new T.Matrix4();
    for (let i = 0; i < 32; i++) rungs.setMatrixAt(i, at4.makeTranslation(-6.9, TOP + 0.3 + i * 0.31, -0.2));
    rungs.raycast = () => {};
    board.add(rungs);
  }

  // The steel ladder that says “swimming pool”.
  {
    const steel = lit({ color: 0xd5dbdd, roughness: 0.22, metalness: 0.75 });
    for (const z of [-2.35, -1.55]) {
      const x = POOL.x1,
        rail = new T.CatmullRomCurve3([[x + 0.75, TOP, z], [x + 0.72, 1.0, z], [x + 0.35, 1.28, z], [x - 0.08, 1.0, z], [x - 0.14, 0.2, z], [x - 0.14, -0.4, z]].map((q) => new T.Vector3(...q)));
      put(new T.TubeGeometry(rail, 28, 0.05, 8), steel);
    }
    put(new T.BoxGeometry(0.24, 0.05, 0.8), steel, POOL.x1 - 0.14, 0.1, -1.95);
  }

  // ---- The divers ----
  const divers = { real: makeDiver(board), then: makeDiver(board, 0x7fd8f0, 0.5), even: makeDiver(board, 0xff8a76, 0.55) };
  for (const d of Object.values(divers)) {
    d.group.scale.setScalar(1.4);
    // A shadow of light stays behind the real one.
    if (d !== divers.real) d.group.position.z = -0.52;
  }
  // The splash belongs to the moment of entry, so it can be dragged back and forth too.
  const splash = new T.Group(),
    drops = new T.InstancedMesh(new T.SphereGeometry(0.05, 6, 5), new T.MeshBasicMaterial({ color: 0xeafcff, transparent: true, opacity: 0.9 }), 46),
    seeds = Array.from({ length: 46 }, () => [rnd() * 6.28, 0.25 + rnd() * 0.75, 0.5 + rnd()]),
    rings = [0, 1].map(() => {
      const r = new T.Mesh(new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xdff6f8, transparent: true, depthWrite: false }));
      splash.add(r);
      return r;
    });
  const m4 = new T.Matrix4();
  splash.position.set(across(landing), 0.02, 0);
  splash.add(drops);
  board.add(splash);
  function wet(t) {
    const k = T.MathUtils.clamp((t - 1.71) / (landing - 1.71), 0, 1);
    splash.visible = k > 0;
    if (!k) return;
    seeds.forEach(([a, r, s], i) => {
      const d = r * (0.25 + 1.05 * k);
      drops.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(Math.cos(a) * d, Math.max(0, s * 1.5 * Math.sin(Math.min(1, k * 1.15) * 2.3) * (1.2 - r)), Math.sin(a) * d * 0.8));
    });
    drops.instanceMatrix.needsUpdate = true;
    rings.forEach((r, i) => {
      const u = Math.max(0.01, k - i * 0.35);
      r.scale.setScalar(0.2 + 1.5 * u);
      r.material.opacity = 0.75 * (1 - u * 0.6);
    });
  }

  // ---- Light ----
  const ink = makeInk(board, [-4.6, -1, 14.2, 13.6], { z: 0.05, px: 150, k: 1.4, order: 8 });
  const wires = {
    curve: makeStroke(board, 0xffc83d, 0.12, { glow: 0.4, order: 10, keel: 0.7 }),
    secant: makeStroke(board, 0x5fd0f0, 0.11, { glow: 0.4, order: 15, keel: 0.7 }),
    tangent: makeStroke(board, 0xff6a55, 0.13, { glow: 0.5, order: 20, keel: 0.7 }),
  };
  const P = makeSpark(board, 0.17, 0xffffff, 30),
    P0 = makeSpark(board, 0.17, 0xfff3c4, 29);
  const knob = makeSpark(board, 0.15, 0xffffff, 32);
  const grips = [P, P0, knob].map(() => {
    const m = new T.Mesh(new T.CircleGeometry(1.0, 20), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.userData.pick = true;
    board.add(m);
    return m;
  });
  board.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  return {
    board,
    ink,
    divers,
    wires,
    P,
    P0,
    knob,
    grips,
    wet,
    tick: (dt) => (uT.value += dt),
    dispose() {},
  };
}
