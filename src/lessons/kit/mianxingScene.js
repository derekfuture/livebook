// A six-leaf folding screen on a bluestone terrace, a carpenter's ink marker, and a handscroll lying on the front stone.
// Every line of mathematics is drawn from kit/mianxingMath.js: each leaf is the plane of its silk, each fold is the line two silks share.
// 此刻那一句 is written in ink on the handscroll.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor } from './type.js';
import { N, W, H, THIN, GAP, chain, face } from './mianxingMath.js';
import { paintScroll } from './mianxingPaint.js';

export const GOLD = '#ffc83d',
  BLUE = '#58c4dd',
  TEAL = '#5cd0b3',
  RED = '#ff7a66',
  WHITE = '#fff8e6';
export const TOOL = 1.08, // the marker and the awl, against the sizes they are modelled in
  FLOOR = 0.26,
  TX = 3.84,
  Z0 = -0.98,
  Z1 = 0.86,
  LOW = 0.33, // the silk begins here
  TOP = H - 0.05;
const STILE = 0.03,
  X0 = W / 2 - GAP; // the frame's outer edge

const canvasMap = (w, h, paint, color = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (color) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
function rand(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function mottle(g, w, h, seed, base, tones, grain = 9000) {
  const r = rand(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = r() * w,
      y = r() * h,
      q = (0.02 + r() * 0.12) * w,
      a = g.createRadialGradient(x, y, 0, x, y, q),
      c = tones[Math.floor(r() * tones.length)];
    a.addColorStop(0, `rgba(${c},.17)`);
    a.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = a;
    g.fillRect(x - q, y - q, 2 * q, 2 * q);
  }
  for (let i = 0; i < grain; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(226,232,224,${0.04 + r() * 0.12})` : `rgba(8,14,18,${0.06 + r() * 0.22})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}
// Square flagstones laid in courses, each a slightly different grey, inside a border course.
function flags(bump) {
  return (g, w, h) => {
    mottle(g, w, h, 5, bump ? '#8a8a8a' : '#47565b', bump ? ['255,255,255', '0,0,0'] : ['112,134,136', '24,36,42', '62,88,88'], 18000);
    const r = rand(31),
      u = w / TX,
      edge = 0.13 * u,
      rows = 4,
      cols = 8;
    const stone = (x, y, a, b) => {
      const tone = r() - 0.5;
      g.fillStyle = tone > 0 ? `rgba(190,206,204,${tone * 0.24})` : `rgba(6,14,18,${-tone * 0.36})`;
      g.fillRect(x, y, a, b);
      g.strokeStyle = bump ? 'rgba(0,0,0,.8)' : 'rgba(10,18,22,.66)';
      g.lineWidth = 0.011 * u;
      g.strokeRect(x, y, a, b);
      if (bump) return;
      g.strokeStyle = 'rgba(200,216,212,.13)';
      g.lineWidth = 0.006 * u;
      g.strokeRect(x + 0.011 * u, y + 0.011 * u, a - 0.02 * u, b - 0.02 * u);
    };
    const cw = (w - 2 * edge) / cols,
      ch = (h - 2 * edge) / rows;
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < cols; i++) {
        const x = edge + (i + (j % 2) * 0.5) * cw,
          a = Math.max(edge, x),
          b = Math.min(w - edge, x + cw);
        if (b > a) stone(a, edge + j * ch, b - a, ch);
      }
    for (let i = 0; i < 6; i++) {
      stone((i * w) / 6, 0, w / 6, edge);
      stone((i * w) / 6, h - edge, w / 6, edge);
    }
    for (let i = 0; i < 3; i++) {
      stone(0, edge + (i * (h - 2 * edge)) / 3, edge, (h - 2 * edge) / 3);
      stone(w - edge, edge + (i * (h - 2 * edge)) / 3, edge, (h - 2 * edge) / 3);
    }
  };
}
const woodGrain = (turn, base, light, dark) => (g, w, h) => {
  const r = rand(43);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1000; i++) {
    const u = r() * w,
      v = r() * h,
      l = 60 + r() * 380,
      q = 0.6 + r() * 2.4;
    g.fillStyle = r() > 0.55 ? `rgba(${light},${0.05 + r() * 0.16})` : `rgba(${dark},${0.08 + r() * 0.26})`;
    if (turn) g.fillRect(u, v - l / 2, q, l);
    else g.fillRect(u - l / 2, v, l, q);
  }
};
// The board under the silk: a shaped panel with a gilt cloud scroll.
function apron(g, w, h) {
  woodGrain(false, '#4a2018', '150,74,44', '20,6,4')(g, w, h);
  const line = (l, c) => {
    g.lineWidth = l;
    g.strokeStyle = c;
    g.lineCap = g.lineJoin = 'round';
  };
  const cloud = (s) => {
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(s, 1);
    g.beginPath();
    g.moveTo(8, 34);
    g.bezierCurveTo(46, 40, 60, 6, 34, -4);
    g.bezierCurveTo(16, -10, 8, 12, 26, 14);
    g.moveTo(44, 22);
    g.bezierCurveTo(90, 46, 124, 8, 98, -14);
    g.bezierCurveTo(78, -28, 62, -2, 82, 6);
    g.moveTo(108, 20);
    g.bezierCurveTo(140, 34, 170, 20, 190, 2);
    g.moveTo(0, -36);
    g.bezierCurveTo(22, -40, 30, -22, 12, -16);
    g.stroke();
    g.restore();
  };
  const both = (l, c) => {
    line(l, c);
    cloud(1);
    cloud(-1);
    g.beginPath();
    const a = 20;
    g.moveTo(a + 22, a);
    g.lineTo(w - a - 22, a);
    g.quadraticCurveTo(w - a - 22, a + 20, w - a, a + 22);
    g.lineTo(w - a, h - a - 22);
    g.quadraticCurveTo(w - a - 22, h - a - 20, w - a - 22, h - a);
    g.lineTo(a + 22, h - a);
    g.quadraticCurveTo(a + 22, h - a - 20, a, h - a - 22);
    g.lineTo(a, a + 22);
    g.quadraticCurveTo(a + 22, a + 20, a + 22, a);
    g.stroke();
  };
  both(10, 'rgba(14,4,2,.7)');
  both(5.5, '#c8943c');
  both(1.8, '#ffe09a');
}

export function makeYard(root) {
  const trash = [];
  const keep = (x) => (trash.push(x), x);
  const add = (at, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(keep(geo), mat);
    o.position.set(x, y, z);
    at.add(o);
    return o;
  };
  const solid = (o) => ((o.castShadow = o.receiveShadow = true), o);
  const quiet = (o) => ((o.raycast = () => {}), (o.userData.noFrame = true), o);
  const hidden = keep(new T.MeshBasicMaterial({ visible: false }));
  const merged = (list) => {
    const flat = list.map((q) => (q.index ? q.toNonIndexed() : q)),
      geo = mergeGeometries(flat);
    for (const q of list.concat(flat)) q.dispose();
    return geo;
  };

  // ---- Terrace ----
  const slab = keep(canvasMap(512, 512, (g, w, h) => mottle(g, w, h, 77, '#566468', ['128,146,146', '34,46,50', '76,98,92'])));
  slab.wrapS = slab.wrapT = T.RepeatWrapping;
  const stone = keep(envFor(new T.MeshStandardMaterial({ map: slab, bumpMap: slab, bumpScale: 0.8, roughness: 0.8, metalness: 0.02, color: '#c9d3cf' }), 0.35));
  const flat = (geo, k = 0.7) => {
    const p = geo.attributes.position,
      n = geo.attributes.normal,
      uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)),
        ay = Math.abs(n.getY(i)),
        az = Math.abs(n.getZ(i));
      if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k);
      else if (ax > az) uv.setXY(i, p.getZ(i) * k, p.getY(i) * k);
      else uv.setXY(i, p.getX(i) * k, p.getY(i) * k);
    }
    return geo;
  };
  const mz = (Z0 + Z1) / 2,
    TZ = Z1 - Z0;
  solid(add(root, flat(new RoundedBoxGeometry(TX + 0.16, 0.09, TZ + 0.12, 3, 0.02)), stone, 0, 0.045, mz));
  solid(add(root, flat(new RoundedBoxGeometry(TX - 0.06, 0.12, TZ - 0.06, 2, 0.01)), stone, 0, 0.13, mz));
  const yard = new T.Group();
  yard.position.y = FLOOR;
  root.add(yard);
  solid(add(yard, flat(new RoundedBoxGeometry(TX, 0.1, TZ, 3, 0.012)), stone, 0, -0.0515, mz));
  const paved = keep(
    envFor(
      new T.MeshStandardMaterial({ map: keep(canvasMap(1536, 736, flags(false))), bumpMap: keep(canvasMap(1536, 736, flags(true), false)), bumpScale: 1.3, roughness: 0.62, metalness: 0.04 }),
      0.45,
    ),
  );
  const floor = add(yard, new T.PlaneGeometry(TX - 0.03, TZ - 0.03).rotateX(-Math.PI / 2), paved, 0, 0, mz);
  floor.receiveShadow = true;

  // Everything that stands on the floor.
  const play = new T.Group();
  yard.add(play);

  // ---- The front stone, tilted to the reader, and the handscroll lying open on it ----
  const TILT = (33 * Math.PI) / 180,
    FACEH = 0.56,
    zf = Z1 + 0.56;
  const rise = FACEH * Math.cos(TILT),
    back = FACEH * Math.sin(TILT);
  const shape = new T.Shape();
  shape.moveTo(-zf, 0);
  shape.lineTo(-(zf - back), rise);
  shape.lineTo(-(zf - back - 0.15), rise);
  shape.lineTo(-(zf - back - 0.19), 0);
  shape.closePath();
  const ext = new T.ExtrudeGeometry(shape, { depth: TX - 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelOffset: -0.018, bevelSegments: 3 });
  ext.rotateY(Math.PI / 2).translate(-(TX - 0.1) / 2, 0, 0);
  const lectern = solid(add(root, flat(ext.index ? ext.toNonIndexed() : ext), keep(stone.clone())));
  envFor(lectern.material, 0.3);
  lectern.material.color.set('#7f8b8b');
  const plate = new T.Group();
  plate.position.set(0, rise / 2, zf - back / 2);
  plate.rotation.x = -TILT;
  plate.translateZ(0.004);
  root.add(plate);
  const PW = 3.3,
    PH = 0.43;
  const paper = keep(
    canvasMap(2048, 268, (g, w, h) => {
      mottle(g, w, h, 12, '#ece0c2', ['255,250,232', '196,170,120', '222,204,164'], 2600);
      // Brocade mounts at both ends, a thin border above and below.
      for (const s of [0, 1]) {
        g.save();
        if (s) {
          g.translate(w, 0);
          g.scale(-1, 1);
        }
        g.fillStyle = '#23505c';
        g.fillRect(0, 0, 150, h);
        g.strokeStyle = 'rgba(214,176,98,.8)';
        g.lineWidth = 2;
        for (let y = 16; y < h + 20; y += 34)
          for (let x = 18; x < 140; x += 34) {
            const o = ((y - 16) / 34) % 2 ? 17 : 0;
            if (x + o > 136) continue;
            g.beginPath();
            g.arc(x + o, y, 11, 0, Math.PI * 2);
            g.moveTo(x + o + 5, y);
            g.arc(x + o, y, 5, 0, Math.PI * 2);
            g.stroke();
          }
        g.fillStyle = '#c99d4e';
        g.fillRect(150, 0, 6, h);
        g.restore();
      }
      g.fillStyle = 'rgba(35,80,92,.9)';
      g.fillRect(150, 0, w - 300, 9);
      g.fillRect(150, h - 9, w - 300, 9);
    }),
  );
  const sheet = add(plate, new T.BoxGeometry(PW, PH, 0.006), keep(new T.MeshStandardMaterial({ map: paper, roughness: 0.9 })), 0, 0, 0.004);
  sheet.receiveShadow = true;
  const ebony = keep(envFor(new T.MeshStandardMaterial({ color: '#3a201a', roughness: 0.34, metalness: 0.05 }), 0.8));
  const brass = keep(envFor(new T.MeshStandardMaterial({ color: '#c08a34', roughness: 0.32, metalness: 0.92 }), 1));
  {
    const rolls = [],
      caps = [];
    for (const s of [-1, 1]) {
      rolls.push(new T.CylinderGeometry(0.036, 0.036, PH + 0.03, 28).translate((s * PW) / 2, 0, 0.036));
      for (const t of [-1, 1]) {
        caps.push(new T.CylinderGeometry(0.024, 0.024, 0.045, 20).translate((s * PW) / 2, t * (PH / 2 + 0.035), 0.036));
        caps.push(new T.CylinderGeometry(0.034, 0.034, 0.014, 20).translate((s * PW) / 2, t * (PH / 2 + 0.06), 0.036));
      }
    }
    solid(add(plate, merged(rolls), ebony));
    solid(add(plate, merged(caps), brass));
  }

  // ---- The screen ----
  const screen = new T.Group();
  screen.matrixAutoUpdate = false;
  const whole = new T.Group(); // the same screen, taken hold of to be folded
  whole.add(screen);
  play.add(whole);
  const picture = keep(canvasMap(3072, 1176, paintScroll));
  const veil = { value: 0.6 };
  const silkMat = keep(new T.MeshStandardMaterial({ map: picture, roughness: 0.86, metalness: 0 }));
  silkMat.onBeforeCompile = (s) => {
    s.uniforms.veil = veil;
    // Until the screen is folded the colours are held back a little, so that ink stands out on them.
    s.fragmentShader = 'uniform float veil;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, 1. - (1. - diffuseColor.rgb) * vec3(.62,.56,.60), veil);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.38;');
  };
  silkMat.customProgramCacheKey = () => 'mianxing-silk';
  const rose = keep(envFor(new T.MeshStandardMaterial({ map: keep(canvasMap(512, 512, woodGrain(true, '#4b1d16', '168,78,48', '18,5,4'))), roughness: 0.38, metalness: 0.04 }), 0.75));
  const apronMat = keep(envFor(new T.MeshStandardMaterial({ map: keep(canvasMap(512, 192, apron)), roughness: 0.42, metalness: 0.08 }), 0.7));
  const liner = keep(new T.MeshStandardMaterial({ color: '#8a7650', roughness: 0.95 }));

  const inner = X0 - STILE;
  const rail = (y, h, d = 2 * THIN) => new RoundedBoxGeometry(2 * inner + 0.004, h, d, 2, 0.005).translate(0, y, 0);
  const woodGeo = merged([
    ...[-1, 1].map((s) => new RoundedBoxGeometry(STILE, H - 0.012, 2 * THIN, 2, 0.006).translate(s * (X0 - STILE / 2), (H - 0.012) / 2 + 0.012, 0)),
    rail(TOP + 0.025, 0.05),
    rail(LOW - 0.02, 0.04),
    rail(0.055, 0.045),
    // The skirt between the feet.
    new T.BoxGeometry(2 * inner, 0.022, 0.016).translate(0, 0.026, 0),
  ]);
  const plates = [];
  for (const s of [-1, 1])
    for (const y of [0.05, LOW - 0.02, H - 0.03])
      for (const z of [-1, 1]) {
        plates.push(new T.BoxGeometry(STILE + 0.004, 0.05, 0.004).translate(s * (X0 - STILE / 2), y, z * (THIN + 0.001)));
        plates.push(new T.BoxGeometry(0.065, 0.018, 0.004).translate(s * (X0 - STILE / 2 - 0.02), y, z * (THIN + 0.001)));
      }
  const brassGeo = merged(plates);
  const inst = (geo, mat, n, shadow = true) => {
    const o = quiet(new T.InstancedMesh(keep(geo), mat, n));
    o.castShadow = shadow;
    o.receiveShadow = true;
    o.frustumCulled = false;
    screen.add(o);
    return o;
  };
  const frames = inst(woodGeo, rose, N),
    metal = inst(brassGeo, brass, N, false),
    aprons = inst(new T.BoxGeometry(2 * inner, LOW - 0.04 - 0.075, 0.02).translate(0, (LOW - 0.04 + 0.075) / 2, 0), apronMat, N, false),
    backs = inst(new T.PlaneGeometry(2 * inner, TOP - LOW).rotateY(Math.PI).translate(0, (TOP + LOW) / 2, -0.004), liner, N);
  // The fold posts: a slim round pole with brass knuckles, its axis the fold line itself.
  const poleGeo = new T.CylinderGeometry(0.0165, 0.0165, H - 0.03, 18).translate(0, H / 2, 0);
  const knuckles = merged([0.14, 0.6, 1.1, 1.6].map((y) => new T.CylinderGeometry(0.0195, 0.0195, 0.07, 18).translate(0, y, 0)));
  const poles = inst(poleGeo, ebony, N - 1),
    rings = inst(knuckles, brass, N - 1, false);
  // Leaves that can be taken hold of; the silk is part of them.
  const leaves = [];
  for (let i = 0; i < N; i++) {
    const g = new T.Group();
    g.matrixAutoUpdate = false;
    screen.add(g);
    const geo = new T.PlaneGeometry(2 * inner, TOP - LOW).translate(0, (TOP + LOW) / 2, 0),
      uv = geo.attributes.uv,
      p = geo.attributes.position;
    // Leaf 0 is the right end of the picture; the frames hide only what lies behind them.
    for (let j = 0; j < p.count; j++) uv.setX(j, (N - 1 - i + 0.5 + p.getX(j) / W) / N);
    const silk = add(g, geo, silkMat);
    silk.receiveShadow = true;
    const pick = add(g, new T.BoxGeometry(2 * X0 + 0.03, H, 0.05), hidden, 0, H / 2, 0);
    pick.userData.pick = true;
    leaves.push(g);
  }

  const X = new T.Vector3(),
    Y = new T.Vector3(),
    Z = new T.Vector3(),
    M = new T.Matrix4(),
    Q = new T.Matrix4();
  let where = null;
  // home: the leaf whose plane is called β once the screen is folded.
  function pose(k, tau, zc, yaw, home) {
    where = chain(k, zc, yaw);
    where.leaves.forEach((l, i) => {
      X.set(l.right[0] - l.left[0], 0, l.right[2] - l.left[2]).normalize();
      Y.set(0, 1, 0);
      Z.set(...l.n);
      M.makeBasis(X, Y, Z).setPosition(...l.mid);
      leaves[i].matrix.copy(M);
      for (const o of [frames, metal, aprons, backs]) o.setMatrixAt(i, M);
    });
    where.folds.forEach((p, j) => {
      M.makeTranslation(...p);
      poles.setMatrixAt(j, M);
      rings.setMatrixAt(j, M);
    });
    for (const o of [frames, metal, aprons, backs, poles, rings]) o.instanceMatrix.needsUpdate = true;
    const f = face(where.leaves[home], home, tau);
    M.makeTranslation(...f.o)
      .multiply(Q.makeRotationAxis(X.set(...f.e), tau))
      .multiply(Q.makeTranslation(-f.o[0], -f.o[1], -f.o[2]));
    screen.matrix.copy(M);
    screen.matrixWorldNeedsUpdate = true;
    where.beta = f;
    return where;
  }

  // ---- The ink marker: a boat-shaped block with an ink cup, a reel and a crank. The line leaves at its nose (the origin) ----
  const tool = new T.Group();
  tool.matrixAutoUpdate = false;
  play.add(tool);
  {
    const hull = new T.Shape();
    hull.moveTo(0, 0.012);
    hull.bezierCurveTo(-0.02, 0.05, -0.06, 0.062, -0.1, 0.05);
    hull.bezierCurveTo(-0.13, 0.04, -0.15, 0.04, -0.18, 0.044);
    hull.bezierCurveTo(-0.24, 0.05, -0.28, 0.046, -0.31, 0.012);
    hull.bezierCurveTo(-0.318, 0.004, -0.318, -0.004, -0.31, -0.012);
    hull.bezierCurveTo(-0.28, -0.046, -0.24, -0.05, -0.18, -0.044);
    hull.bezierCurveTo(-0.15, -0.04, -0.13, -0.04, -0.1, -0.05);
    hull.bezierCurveTo(-0.06, -0.062, -0.02, -0.05, 0, -0.012);
    const body = new T.ExtrudeGeometry(hull, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 12 });
    body.rotateX(-Math.PI / 2).translate(0, 0.01, 0);
    const box = keep(envFor(new T.MeshStandardMaterial({ color: '#7a4a26', map: keep(canvasMap(256, 256, woodGrain(false, '#b98a5a', '255,222,170', '80,40,16'))), roughness: 0.4 }), 0.8));
    body.attributes.uv.array.forEach((v, i, a) => (a[i] = v * 3));
    solid(add(tool, body, box));
    solid(add(tool, merged([new T.CylinderGeometry(0.046, 0.043, 0.062, 28).translate(-0.072, 0.082, 0), new T.CylinderGeometry(0.008, 0.008, 0.13, 12).rotateX(Math.PI / 2).translate(-0.225, 0.082, 0)]), box));
    add(tool, new T.CylinderGeometry(0.037, 0.037, 0.004, 24), keep(new T.MeshStandardMaterial({ color: '#0b0b0d', roughness: 0.16 })), -0.072, 0.1125, 0);
    solid(
      add(
        tool,
        merged([
          new T.TorusGeometry(0.046, 0.005, 8, 28).rotateX(Math.PI / 2).translate(-0.072, 0.112, 0),
          new T.CylinderGeometry(0.01, 0.01, 0.014, 14).rotateZ(Math.PI / 2).translate(0.002, 0.03, 0),
          new T.TorusGeometry(0.052, 0.005, 8, 30).translate(-0.225, 0.084, 0.026),
          new T.TorusGeometry(0.052, 0.005, 8, 30).translate(-0.225, 0.084, -0.026),
          new T.BoxGeometry(0.008, 0.055, 0.008).translate(-0.225, 0.105, 0.066),
          new T.SphereGeometry(0.012, 12, 10).translate(-0.225, 0.135, 0.076),
        ]),
        brass,
      ),
    );
    solid(add(tool, new T.CylinderGeometry(0.044, 0.044, 0.046, 26).rotateX(Math.PI / 2), keep(new T.MeshStandardMaterial({ color: '#17130f', roughness: 0.8 })), -0.225, 0.084, 0));
    const pick = add(tool, new T.BoxGeometry(0.33, 0.12, 0.14), hidden, -0.165, 0.06, 0);
    pick.userData.pick = true;
    tool.traverse((o) => (o.userData.noFrame = true));
  }
  const big = new T.Vector3().setScalar(TOOL);
  // nose at p, looking along d, its flat bottom on a surface with normal n
  function setTool(p, d, n) {
    X.set(...d).normalize();
    Y.set(...n);
    Z.crossVectors(X, Y).normalize();
    Y.crossVectors(Z, X);
    tool.matrix.makeBasis(X, Y, Z).scale(big).setPosition(...p);
    tool.matrixWorldNeedsUpdate = true;
  }
  // The awl that holds the line's other end.
  const awl = new T.Group();
  awl.matrixAutoUpdate = false;
  play.add(awl);
  solid(add(awl, merged([new T.CylinderGeometry(0.004, 0.0012, 0.05, 10).translate(0, 0.02, 0), new T.CylinderGeometry(0.017, 0.012, 0.05, 18).translate(0, 0.066, 0), new T.TorusGeometry(0.014, 0.004, 8, 20).rotateX(Math.PI / 2).translate(0, 0.042, 0)]), brass));
  {
    const pick = add(awl, new T.SphereGeometry(0.075, 12, 8), hidden, 0, 0.04, 0);
    pick.userData.pick = true;
    awl.traverse((o) => (o.userData.noFrame = true));
  }
  function setAwl(p, n) {
    Y.set(...n);
    X.set(0.3, 0.2, 1).cross(Y).normalize();
    Z.crossVectors(X, Y);
    awl.matrix.makeBasis(X, Y, Z).scale(big).setPosition(...p);
    awl.matrixWorldNeedsUpdate = true;
  }
  // The stretched line as something to pinch.
  // The line b, to tap.
  const bPick = add(play, new T.CylinderGeometry(0.13, 0.13, 1.5, 10), hidden);
  bPick.userData.pick = bPick.userData.noFrame = true;
  const cord = add(play, new T.CylinderGeometry(0.05, 0.05, 1, 10).rotateZ(Math.PI / 2), hidden);
  cord.userData.pick = cord.userData.noFrame = true;
  cord.matrixAutoUpdate = false;
  function setCord(a, b) {
    X.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const l = X.length();
    X.divideScalar(l || 1);
    Y.set(0.21, 0.4, 0.89).cross(X).normalize();
    Z.crossVectors(X, Y);
    cord.matrix.makeBasis(X.multiplyScalar(Math.max(0.05, l * 0.8)), Y, Z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    cord.matrixWorldNeedsUpdate = true;
  }

  // ---- What the snapped line leaves: a print with ragged edges and specks ----
  const print = keep(
    canvasMap(1024, 96, (g, w, h) => {
      const r = rand(7);
      for (let x = 0; x < w; x += 2) {
        const t = 7.5 + Math.sin(x * 0.021) * 1.2 + (r() - 0.5) * 3.4;
        g.fillStyle = `rgba(255,255,255,${r() > 0.05 ? 0.96 : 0.5})`;
        g.fillRect(x, h / 2 - t / 2 + (r() - 0.5) * 1.2, 2.4, t);
      }
      for (let i = 0; i < 420; i++) {
        const y = (r() - 0.5) * (r() - 0.2) * 82,
          q = (0.5 + r() * 1.7) * (1 - Math.abs(y) / 70);
        g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
        g.beginPath();
        g.ellipse(r() * w, h / 2 + y, q * (1 + r()), q, 0, 0, 7);
        g.fill();
      }
    }),
  );
  const PROUD = THIN + 0.003; // ink runs over silk and wood alike
  const strokeGeo = keep(new T.PlaneGeometry(1, 1));
  const strokes = Array.from({ length: 6 }, () => {
    const o = quiet(new T.Mesh(strokeGeo, keep(new T.MeshBasicMaterial({ map: print, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))));
    o.matrixAutoUpdate = false;
    o.renderOrder = 6;
    play.add(o);
    return o;
  });
  let strokeN = 0;
  // k: how much of it has been printed, running out both ways from u (0..1)
  function stroke(a, b, n, col, alpha, k = 1, u = 0.5) {
    if (strokeN >= strokes.length || alpha < 0.01) return;
    const o = strokes[strokeN++];
    const p = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * u * (1 - k)),
      q = [0, 1, 2].map((i) => b[i] + (a[i] - b[i]) * (1 - u) * (1 - k));
    X.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const l = X.length();
    X.normalize();
    Z.set(...n);
    Y.crossVectors(Z, X);
    o.matrix.makeBasis(X.multiplyScalar(l || 1e-4), Y.multiplyScalar(0.12), Z).setPosition((p[0] + q[0]) / 2 + n[0] * PROUD, (p[1] + q[1]) / 2 + n[1] * PROUD, (p[2] + q[2]) / 2 + n[2] * PROUD);
    o.matrixWorldNeedsUpdate = true;
    o.material.color.set(col);
    o.material.opacity = alpha;
    o.visible = true;
  }
  // Specks thrown up by the snap.
  const DROPS = 46,
    drops = quiet(new T.InstancedMesh(keep(new T.SphereGeometry(1, 7, 5)), keep(new T.MeshStandardMaterial({ roughness: 0.3 })), DROPS));
  drops.frustumCulled = false;
  drops.visible = false;
  play.add(drops);
  const dropSeed = Array.from({ length: DROPS }, ((r) => () => [r(), r(), r(), r(), r()])(rand(99)));
  function spray(a, b, n, age, col) {
    drops.visible = age >= 0 && age < 0.7;
    if (!drops.visible) return;
    drops.material.color.set(col);
    const side = [b[1] - a[1], b[2] - a[2], b[0] - a[0]];
    dropSeed.forEach((s, i) => {
      const v = 0.35 + s[1] * 0.95,
        w = (s[2] - 0.5) * 0.7;
      const p = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * s[0] + n[j] * v * age + (side[j] + (s[3 + (j % 2)] - 0.5)) * w * age);
      p[1] -= 2.4 * age * age;
      const q = (0.0035 + s[3] * 0.0055) * Math.max(0, 1 - age / 0.7);
      M.makeScale(q, q, q).setPosition(p[0], Math.max(0.002, p[1]), p[2]);
      drops.setMatrixAt(i, M);
    });
    drops.instanceMatrix.needsUpdate = true;
  }

  // ---- Fans: filled angles, always the same warm white ----
  const FANS = 4,
    SEG = 28;
  const fanGeo = keep(new T.BufferGeometry()),
    fanPos = new Float32Array(FANS * SEG * 9),
    fanCol = new Float32Array(FANS * SEG * 12).fill(1);
  fanGeo.setAttribute('position', new T.BufferAttribute(fanPos, 3).setUsage(T.DynamicDrawUsage));
  fanGeo.setAttribute('color', new T.BufferAttribute(fanCol, 4).setUsage(T.DynamicDrawUsage));
  const fans = quiet(add(play, fanGeo, keep(new T.MeshBasicMaterial({ color: '#fff1cf', vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false }))));
  fans.renderOrder = 5;
  fans.frustumCulled = false;
  let fanN = 0;
  function fan(o, u, v, r, alpha) {
    if (fanN >= FANS || alpha <= 0.003) return;
    const w = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])));
    if (w < 1e-3 || w > Math.PI - 1e-3) return;
    const s = Math.sin(w);
    const p = (t) => {
      const i = Math.sin((1 - t) * w) / s,
        j = Math.sin(t * w) / s;
      return nudge([0, 1, 2].map((q) => o[q] + r * (u[q] * i + v[q] * j)));
    };
    const c = nudge(o);
    for (let i = 0; i < SEG; i++) {
      const at = fanN * SEG + i;
      fanPos.set([...c, ...p(i / SEG), ...p((i + 1) / SEG)], at * 9);
      for (let k = 0; k < 3; k++) fanCol[at * 12 + k * 4 + 3] = alpha;
    }
    fanN++;
  }

  // ---- Luminous strokes, moved a little along the line of sight so frames never bite into them ----
  const eye = new T.Vector3(0, 2, 6),
    LIFT = 0.06;
  function nudge(p) {
    const x = eye.x - p[0],
      y = eye.y - p[1],
      z = eye.z - p[2],
      k = LIFT / Math.sqrt(x * x + y * y + z * z);
    return [p[0] + x * k, p[1] + y * k, p[2] + z * k];
  }
  const pens = {};
  function pen(name, col, width, { alpha = 1, order = 8, max = 260, glowK = 3.4, glowA = 0.2, through = 0.25, dark = 0.5, darkW = 2.6, rim = '#0d1417' } = {}) {
    const geo = keep(new LineSegmentsGeometry());
    geo.setPositions(new Float32Array(max * 6));
    const buf = geo.attributes.instanceStart.data;
    buf.setUsage(T.DynamicDrawUsage);
    const coats = [];
    const coat = (w, color, opacity, z, depthTest) => {
      const mat = keep(new LineMaterial({ color, linewidth: w, transparent: true, opacity, depthWrite: false, depthTest, toneMapped: false }));
      const o = quiet(new LineSegments2(geo, mat));
      o.frustumCulled = false;
      o.renderOrder = z;
      play.add(o);
      coats.push([mat, opacity, o]);
    };
    if (dark) coat(width + darkW, rim, dark * alpha, order - 0.3, true);
    if (glowA) coat(width * glowK, col, glowA * alpha, order - 0.2, true);
    if (through) coat(width * 0.8, col, through * alpha, order - 0.1, false);
    coat(width, col, alpha, order, true);
    pens[name] = {
      n: 0,
      k: 1,
      line(a, b) {
        if (this.n >= max) return;
        buf.array.set(nudge(a), this.n * 6);
        buf.array.set(nudge(b), this.n++ * 6 + 3);
      },
      path(pts) {
        for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i]);
      },
      dash(a, b, step = 0.06) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
          n = Math.max(1, Math.round(l / step)),
          f = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        for (let i = 0; i < n; i++) this.line(f(i / n), f((i + 0.58) / n));
      },
      flush() {
        geo.instanceCount = this.n;
        if (this.n) buf.needsUpdate = true;
        for (const [mat, o, mesh] of coats) {
          mat.opacity = o * this.k;
          mesh.visible = this.n > 0 && this.k > 0.01;
        }
      },
    };
  }
  pen('gold', GOLD, 4.2, { order: 9, dark: 0.85, darkW: 3.4, through: 0 });
  pen('blaze', '#ffd968', 5, { order: 9, dark: 0.6, darkW: 3, glowK: 4.2, glowA: 0.34, through: 0, max: 40 });
  pen('blue', BLUE, 4.2, { order: 8.6, dark: 0.7 });
  pen('teal', TEAL, 4.2, { order: 9, dark: 0.7 });
  pen('white', WHITE, 3.2, { order: 10, max: 420, dark: 0.7 });
  pen('faint', WHITE, 2, { order: 7, alpha: 0.8, glowA: 0, max: 200 });
  pen('red', RED, 3.6, { order: 9.2, dark: 0.7, through: 0.8 });
  pen('ink', '#17110c', 3.4, { order: 9.4, glowA: 0, dark: 0.62, rim: '#fff2cf', through: 0.2, max: 120 });
  pen('chalk', '#fffaf0', 3, { order: 9.4, glowA: 0.12, dark: 0.6, through: 0.2, max: 120 });

  // ---- The point P ----
  const glow = keep(
    canvasMap(128, 128, (g) => {
      const a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      a.addColorStop(0, 'rgba(255,255,255,1)');
      a.addColorStop(0.2, 'rgba(255,255,255,.55)');
      a.addColorStop(0.55, 'rgba(255,255,255,.12)');
      a.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = a;
      g.fillRect(0, 0, 128, 128);
    }),
  );
  function bead(col, r = 0.04) {
    const g = new T.Group();
    play.add(g);
    add(g, new T.SphereGeometry(r, 26, 16), keep(new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.22, transparent: true }))).renderOrder = 12.5;
    const edge = add(g, new T.SphereGeometry(r * 1.32, 26, 16), keep(new T.MeshBasicMaterial({ color: '#0d1417', transparent: true, opacity: 0.8, side: T.BackSide, depthWrite: false })));
    edge.renderOrder = 12;
    edge.raycast = () => {};
    const halo = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color: col, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })));
    halo.scale.setScalar(r * 5.4);
    halo.renderOrder = 11;
    halo.raycast = () => {};
    g.add(halo);
    const pick = add(g, new T.SphereGeometry(Math.max(0.09, r * 1.9), 12, 8), hidden);
    pick.userData.pick = true;
    g.traverse((o) => (o.userData.noFrame = true));
    g.visible = false;
    return g;
  }
  const P = bead(WHITE, 0.044),
    Foot = bead(TEAL, 0.042);
  // Light gathered where a lit fold meets the floor.
  const pools = Array.from({ length: N - 1 }, () => {
    const o = quiet(add(play, strokeGeo, keep(new T.MeshBasicMaterial({ map: glow, color: '#ffcf62', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }))));
    o.rotation.x = -Math.PI / 2;
    o.renderOrder = 4;
    o.visible = false;
    return o;
  });

  // ---- Letters and numbers ----
  // On a phone the letters are larger, and the scroll shows the finding alone in two rows; the panel has both lines.
  const phone = innerWidth < 760,
    big_ = phone ? 1.45 : 1;
  const labels = {};
  function label(name, text, col, size = 1) {
    const map = keep(
      canvasMap(160, 128, (g) => {
        g.font = 'italic 700 92px "Times New Roman","STIX Two Text",serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = 'rgba(6,14,18,.98)';
        g.fillStyle = col;
        for (const b of [16, 9, 6, 5]) {
          g.shadowBlur = b;
          g.fillText(text, 80, 62);
        }
      }),
    );
    const s = quiet(new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))));
    s.scale.set(0.31 * size * big_, 0.248 * size * big_, 1);
    s.renderOrder = 20;
    s.visible = false;
    play.add(s);
    labels[name] = s;
  }
  for (const [n, t, c, k] of [
    ['al', 'α', WHITE, 1.1],
    ['be', 'β', WHITE, 1.1],
    ['ga', 'γ', WHITE, 1.1],
    ['a', 'a', BLUE, 1],
    ['b', 'b', GOLD, 1.05],
    ['c', 'c', TEAL, 1.05],
    ['A', 'A', WHITE, 0.9],
    ['P', 'P', WHITE, 0.9],
    ['l', 'l', RED, 1],
    ['m', 'm', WHITE, 1.05],
  ])
    label(n, t, c, k);
  const at = (name, p, k = 1) => {
    const s = labels[name];
    s.visible = k > 0.01;
    s.position.set(p[0], p[1], p[2]);
    s.material.opacity = k;
  };
  const read = (() => {
    const map = keep(canvasMap(256, 112, () => {})),
      g = map.image.getContext('2d');
    const s = quiet(new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))));
    s.scale.set(0.52 * big_, (0.52 * big_ * 112) / 256, 1);
    s.renderOrder = 21;
    s.visible = false;
    play.add(s);
    let was = '';
    return (text, p, col = WHITE) => {
      s.visible = !!text;
      if (!text) return;
      s.position.set(p[0], p[1], p[2]);
      if (was === text + col) return;
      was = text + col;
      g.clearRect(0, 0, 256, 112);
      g.font = '700 84px "Times New Roman",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.shadowColor = 'rgba(6,14,18,.98)';
      g.fillStyle = col;
      for (const b of [16, 9, 6, 5]) {
        g.shadowBlur = b;
        g.fillText(text, 134, 58);
      }
      map.needsUpdate = true;
    };
  })();

  // ---- 此刻那一句: brushed onto the handscroll, the ink running in from the left ----
  const TW = 2.72,
    TH = PH - 0.05,
    CW = 2048,
    CH = Math.round((CW * TH) / TW);
  const words = document.createElement('canvas');
  words.width = CW;
  words.height = CH;
  const wordTex = keep(new T.CanvasTexture(words));
  wordTex.anisotropy = 8;
  const brush = keep(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { map: { value: wordTex }, run: { value: 0 }, fade: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
        uniform sampler2D map; uniform float run, fade; varying vec2 u;
        void main(){
          vec4 t = texture2D(map,u);
          float x = run*1.25 - u.x, on = smoothstep(0.,.07,x), wet = on*(1.-smoothstep(.05,.3,x));
          vec3 c = (vec3(.022,.014,.01)*t.r + vec3(.30,.045,.012)*t.g)/max(t.r+t.g,.001);
          gl_FragColor = vec4(c*(1.-.5*wet), max(t.r,t.g)*on*fade);
          #include <colorspace_fragment>
        }`,
    }),
  );
  const strip = quiet(add(plate, new T.PlaneGeometry(TW, TH), brush, 0, 0, 0.009));
  strip.renderOrder = 2;
  const plainText = (html) => String(html || '').replace(/<[^>]+>/g, '');
  const HAN = '"Kaiti SC","STKaiti","KaiTi","Songti SC","STSong","Noto Serif CJK SC",serif',
    LATIN = '"Times New Roman","STIX Two Text",serif';
  const fontOf = (run, size) => (/[A-Za-zα-ω]/.test(run) ? 'italic 700 ' + Math.round(size * 1.08) + 'px ' + LATIN : /[\d°⊥∥]/.test(run) ? '700 ' + Math.round(size * 1.02) + 'px ' + LATIN : '700 ' + size + 'px ' + HAN);
  let pending = null,
    turnAt = -1e9,
    shownAt = -1e9,
    clock = 0;
  function write([big, small]) {
    const g = words.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000';
    g.fillRect(0, 0, CW, CH);
    g.globalCompositeOperation = 'lighter';
    g.textBaseline = 'middle';
    const put = (text, y, size, col) => {
      if (!text) return;
      const runs = text.match(/[A-Za-zα-ω]+|[\d°⊥∥.]+|[^A-Za-zα-ω\d°⊥∥.]+/g);
      const width = (px) =>
        runs.reduce((sum, run) => {
          g.font = fontOf(run, px);
          return sum + g.measureText(run).width;
        }, 0);
      // Always one row: a long line gets a little smaller, it never folds.
      const w = width(size),
        px = w > CW - 40 ? Math.floor((size * (CW - 40)) / w) : size;
      let x = (CW - width(px)) / 2;
      g.textAlign = 'left';
      g.fillStyle = col;
      for (const run of runs) {
        g.font = fontOf(run, px);
        g.fillText(run, x, y);
        x += g.measureText(run).width;
      }
    };
    if (phone && /，$/.test(big)) big += small.split('。')[0] + '。';
    const cuts = phone ? [...big.matchAll(/[，。：；？]/g)].map((x) => x.index + 1).filter((i) => i < big.length) : [];
    if (cuts.length) {
      const i = cuts.reduce((p, q) => (Math.abs(q - big.length / 2) < Math.abs(p - big.length / 2) ? q : p));
      put(big.slice(0, i), CH * 0.27, 150, '#ff0000');
      put(big.slice(i), CH * 0.74, 150, '#ff0000');
    } else if (phone) put(big, CH * 0.5, 170, '#ff0000');
    else {
      put(big, small ? CH * 0.32 : CH * 0.5, 112, '#ff0000');
      put(small, CH * 0.75, 80, '#00ff00');
    }
    wordTex.needsUpdate = true;
    shownAt = clock;
  }
  const sentence = {
    show(big, small) {
      if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
      pending = [plainText(big), plainText(small)];
      turnAt = clock;
    },
  };

  return {
    yard,
    bPick,
    play,
    screen,
    whole,
    leaves,
    floor,
    tool,
    awl,
    cord,
    beads: { P, Foot },
    pens,
    labels,
    pools,
    at,
    read,
    fan,
    stroke,
    spray,
    sentence,
    eye,
    veil,
    pose,
    setTool,
    setAwl,
    setCord,
    get where() {
      return where;
    },
    clear() {
      for (const k in pens) pens[k].n = 0;
      for (const k in labels) labels[k].visible = false;
      for (const o of strokes) o.visible = false;
      for (const o of pools) o.visible = false;
      fanN = strokeN = 0;
      read('');
    },
    flush() {
      for (const k in pens) pens[k].flush();
      fans.visible = fanN > 0;
      fanGeo.setDrawRange(0, fanN * SEG * 3);
      if (fanN) fanGeo.attributes.position.needsUpdate = fanGeo.attributes.color.needsUpdate = true;
    },
    pool(j, p, k) {
      const o = pools[j];
      o.visible = k > 0.01;
      o.position.set(p[0], 0.006, p[2]);
      o.scale.setScalar(0.55);
      o.material.opacity = 0.55 * k;
    },
    place: (g, p) => g.position.set(...nudge(nudge(p))),
    right: [1, 0, 0],
    up: [0, 1, 0],
    look(camera) {
      play.updateWorldMatrix(true, false);
      play.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
      const q = play.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.getWorldQuaternion(new T.Quaternion()));
      this.right = X.set(1, 0, 0).applyQuaternion(q).toArray();
      this.up = X.set(0, 1, 0).applyQuaternion(q).toArray();
    },
    frame(t) {
      clock = t;
      const u = brush.uniforms;
      if (pending) {
        const k = shownAt < -1e8 ? 1 : (t - turnAt) / 0.2;
        u.fade.value = Math.max(0, 1 - k);
        if (k >= 1) {
          write(pending);
          pending = null;
          u.run.value = 0;
          u.fade.value = 1;
        }
      } else {
        u.fade.value = 1;
        u.run.value = Math.min(1.05, (t - shownAt) / 0.62);
      }
    },
    dispose() {
      for (const o of [frames, metal, aprons, backs, poles, rings, drops]) o.dispose();
      for (const x of trash) x.dispose?.();
    },
  };
}
