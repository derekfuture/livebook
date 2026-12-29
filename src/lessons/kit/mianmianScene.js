// A heavy lacquered door on a round stone terrace, its pivot standing in a bronze cup in the middle of the gate.
// Everything mathematical is drawn from kit/mianmianMath.js: the pivot line l, the door face, the frame plane, the floor.
// The measured door face contains l exactly; the timber lies behind it. 此刻那一句 is carved in the front stone and gilded.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor } from './type.js';
import { DOOR_LOW, DOOR_TOP, BEAM, leaf } from './mianmianMath.js';

export const GOLD = '#ffc83d',
  BLUE = '#58c4dd',
  TEAL = '#5cd0b3',
  RED = '#ff7a66',
  WHITE = '#fff8e6';
export const TURN = (-34 * Math.PI) / 180, // the gate stands turned on its terrace, so the opening faces the reader
  FLOOR = 0.24,
  PETALS = 24;
const THICK = 0.085,
  POST = 1.2,
  DISC = 1.36;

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
    g.fillStyle = r() > 0.5 ? `rgba(226,232,224,${0.04 + r() * 0.14})` : `rgba(8,14,18,${0.06 + r() * 0.24})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
}
// The terrace top: rings of flagstones round the pivot, with a brass ring let in at the door's reach.
function paving(bump) {
  return (g, w, h) => {
    const k = w / 2 / DISC,
      r = rand(31),
      c = w / 2;
    mottle(g, w, h, 5, bump ? '#8a8a8a' : '#4d5c60', bump ? ['255,255,255', '0,0,0'] : ['118,138,140', '26,38,44', '66,92,90'], 16000);
    const rings = [0.16, 0.46, 0.76, 1.03, 1.19, DISC];
    g.lineWidth = 0.012 * k;
    for (let i = 0; i < rings.length; i++) {
      const r0 = i ? rings[i - 1] : 0,
        r1 = rings[i],
        n = [1, 8, 14, 20, 0, 26][i];
      for (let j = 0; j < n; j++) {
        const a = ((j + (i % 2) * 0.5) / n) * 2 * Math.PI,
          b = a + (2 * Math.PI) / n;
        g.beginPath();
        g.arc(c, c, r0 * k, a, b);
        g.arc(c, c, r1 * k, b, a, true);
        g.closePath();
        const tone = r() - 0.5;
        g.fillStyle = tone > 0 ? `rgba(190,206,204,${tone * 0.22})` : `rgba(6,14,18,${-tone * 0.34})`;
        g.fill();
        g.strokeStyle = bump ? 'rgba(0,0,0,.75)' : 'rgba(12,20,24,.62)';
        g.stroke();
      }
    }
    if (bump) return;
    // Brass inlay: the circle the door's edge travels over, one tick every 15 degrees.
    g.strokeStyle = '#b78a43';
    g.lineWidth = 0.013 * k;
    for (const q of [1.04, 1.18]) {
      g.beginPath();
      g.arc(c, c, q * k, 0, 2 * Math.PI);
      g.stroke();
    }
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 2 * Math.PI,
        big = i % 6 === 0,
        mid = i % 3 === 0;
      g.lineWidth = (big ? 0.016 : 0.009) * k;
      g.beginPath();
      g.moveTo(c + Math.cos(a) * 1.05 * k, c + Math.sin(a) * 1.05 * k);
      const e = big ? 1.17 : mid ? 1.13 : 1.09;
      g.lineTo(c + Math.cos(a) * e * k, c + Math.sin(a) * e * k);
      g.stroke();
    }
    // The line the shut door stands over.
    g.lineWidth = 0.016 * k;
    g.beginPath();
    g.moveTo(c - 1.04 * k, c);
    g.lineTo(c + 1.04 * k, c);
    g.stroke();
  };
}
// Vermilion lacquer over broad planks.
function lacquer(bump) {
  return (g, w, h) => {
    const r = rand(19);
    if (bump) {
      g.fillStyle = '#909090';
      g.fillRect(0, 0, w, h);
    } else {
      const a = g.createLinearGradient(0, 0, 0, h);
      a.addColorStop(0, '#8f1c12');
      a.addColorStop(0.55, '#7f160e');
      a.addColorStop(1, '#5a0f0a');
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
    }
    for (let i = 0; i < 700; i++) {
      const x = r() * w,
        l = (0.1 + r() * 0.6) * h,
        y = r() * h - l / 2;
      g.strokeStyle = r() > 0.5 ? `rgba(${bump ? '255,255,255' : '190,56,34'},${0.03 + r() * 0.07})` : `rgba(${bump ? '0,0,0' : '70,8,6'},${0.04 + r() * 0.09})`;
      g.lineWidth = 0.6 + r() * 2.6;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + r() * 3, y + l * 0.3, x - r() * 3, y + l * 0.7, x + r() * 3, y + l);
      g.stroke();
    }
    for (let i = 1; i < 5; i++) {
      const x = (i / 5) * w;
      g.fillStyle = bump ? 'rgba(0,0,0,.8)' : 'rgba(48,6,5,.72)';
      g.fillRect(x - 1.6, 0, 3.2, h);
      g.fillStyle = bump ? 'rgba(255,255,255,.35)' : 'rgba(220,96,66,.3)';
      g.fillRect(x + 1.8, 0, 1.6, h);
    }
  };
}
const STUDS = [];
for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) STUDS.push([0.14 + i * 0.18, 0.17 + j * 0.2]);
const isRing = (s) => Math.abs(s[0] - 0.86) < 0.01 && Math.abs(s[1] - 0.77) < 0.01;

export function makeGate(root) {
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

  // ---- Terrace ----
  const slab = keep(canvasMap(512, 512, (g, w, h) => mottle(g, w, h, 77, '#566468', ['128,146,146', '34,46,50', '76,98,92'])));
  slab.wrapS = slab.wrapT = T.RepeatWrapping;
  const stone = keep(envFor(new T.MeshStandardMaterial({ map: slab, bumpMap: slab, bumpScale: 0.8, roughness: 0.8, metalness: 0.02, color: '#dfe6e2' }), 0.35));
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
  solid(add(root, flat(new RoundedBoxGeometry(3.14, 0.12, 2.96, 4, 0.03)), stone, 0, 0.06, 0));
  const top = keep(canvasMap(1024, 1024, paving(false))),
    topBump = keep(canvasMap(1024, 1024, paving(true), false));
  const paved = keep(envFor(new T.MeshStandardMaterial({ map: top, bumpMap: topBump, bumpScale: 1.4, roughness: 0.72, metalness: 0.03 }), 0.4));
  const gate = new T.Group();
  gate.position.y = FLOOR;
  gate.rotation.y = TURN;
  root.add(gate);
  solid(add(gate, new T.CylinderGeometry(DISC - 0.012, DISC, 0.12, 120, 1, true), stone, 0, -0.061, 0));
  const floor = add(gate, new T.CircleGeometry(DISC - 0.012, 120).rotateX(-Math.PI / 2), paved);
  floor.receiveShadow = true;

  // The front stone, tilted to face the reader: the words are carved here, the bronze dial is let in on the right.
  const TILT = (31 * Math.PI) / 180,
    FACE = 0.5;
  const shape = new T.Shape();
  const zf = 1.98,
    rise = FACE * Math.cos(TILT),
    back = FACE * Math.sin(TILT);
  shape.moveTo(-zf, 0);
  shape.lineTo(-(zf - back), rise);
  shape.lineTo(-(zf - back - 0.13), rise);
  shape.lineTo(-(zf - back - 0.17), 0);
  shape.closePath();
  const ext = new T.ExtrudeGeometry(shape, { depth: 3.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelOffset: -0.018, bevelSegments: 3 });
  ext.rotateY(Math.PI / 2).translate(-1.55, 0, 0);
  const lectern = solid(add(root, flat(ext.index ? ext.toNonIndexed() : ext), keep(stone.clone())));
  envFor(lectern.material, 0.3);
  lectern.material.color.set('#8f9b9b');
  const plate = new T.Group();
  plate.position.set(0, rise / 2, zf - back / 2);
  plate.rotation.x = -TILT;
  plate.translateZ(0.004);
  root.add(plate);

  // ---- Timber ----
  const skin = keep(canvasMap(512, 768, lacquer(false))),
    skinBump = keep(canvasMap(512, 768, lacquer(true), false));
  const red = keep(envFor(new T.MeshStandardMaterial({ map: skin, bumpMap: skinBump, bumpScale: 1.6, roughness: 0.36, metalness: 0.05, color: '#f2e6e2' }), 0.6));
  // The frame is near-black old timber, so the lacquered door stays the one bright thing.
  const grain = (turn) =>
    keep(
      canvasMap(512, 512, (g, w, h) => {
        const r = rand(43);
        g.fillStyle = '#2c211c';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          const u = r() * w,
            v = r() * h,
            l = 60 + r() * 380,
            q = 0.6 + r() * 2.4;
          g.fillStyle = r() > 0.55 ? `rgba(118,84,62,${0.05 + r() * 0.14})` : `rgba(4,2,2,${0.1 + r() * 0.26})`;
          if (turn) g.fillRect(u, v - l / 2, q, l);
          else g.fillRect(u - l / 2, v, l, q);
        }
      }),
    );
  const timber = keep(envFor(new T.MeshStandardMaterial({ map: grain(true), roughness: 0.46, metalness: 0.03 }), 0.7));
  const beamWood = keep(envFor(new T.MeshStandardMaterial({ map: grain(false), roughness: 0.46, metalness: 0.03 }), 0.7));
  const bronze = keep(envFor(new T.MeshStandardMaterial({ color: '#8d6a3c', roughness: 0.42, metalness: 0.85 }), 0.9));
  const brass = keep(envFor(new T.MeshStandardMaterial({ color: '#c08a34', roughness: 0.32, metalness: 0.92 }), 1));
  const post = (x) => {
    solid(add(gate, new RoundedBoxGeometry(0.15, BEAM - 0.1, 0.15, 3, 0.018), timber, x, (BEAM - 0.1) / 2 + 0.1, 0));
    solid(add(gate, new RoundedBoxGeometry(0.166, 0.05, 0.166, 2, 0.008), brass, x, 0.165, 0));
    solid(add(gate, flat(new T.LatheGeometry([[0, 0], [0.15, 0], [0.158, 0.035], [0.146, 0.09], [0.125, 0.115], [0, 0.115]].map((p) => new T.Vector2(...p)), 40)), stone, x, 0, 0));
  };
  post(-POST);
  post(POST);
  const beam = solid(add(gate, new RoundedBoxGeometry(2 * POST + 0.5, 0.2, 0.19, 4, 0.02), beamWood, 0, BEAM + 0.1, 0));
  solid(add(gate, new RoundedBoxGeometry(2 * POST + 0.66, 0.05, 0.27, 3, 0.014), beamWood, 0, BEAM + 0.228, 0));
  // Carved braces in the two corners.
  const brace = new T.Shape();
  brace.moveTo(0, 0);
  brace.lineTo(0.34, 0);
  brace.bezierCurveTo(0.33, -0.05, 0.25, -0.035, 0.22, -0.075);
  brace.bezierCurveTo(0.19, -0.12, 0.13, -0.09, 0.105, -0.145);
  brace.bezierCurveTo(0.09, -0.2, 0.04, -0.17, 0.03, -0.245);
  brace.lineTo(0, -0.26);
  brace.closePath();
  const braceGeo = new T.ExtrudeGeometry(brace, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -0.025);
  solid(add(gate, braceGeo, beamWood, -POST + 0.075, BEAM - 0.004, 0));
  solid(add(gate, braceGeo.clone().rotateY(Math.PI), beamWood, POST - 0.075, BEAM - 0.004, 0));
  // Gilded pegs on the beam's face, as on a real gate.
  const pegs = [];
  for (const x of [-0.84, -0.42, 0.42, 0.84]) for (const s of [1, -1]) pegs.push(new T.CylinderGeometry(0.05, 0.055, 0.05, 6).rotateX(Math.PI / 2).translate(x, BEAM + 0.1, s * 0.11));
  solid(add(gate, mergeGeometries(pegs), brass));
  pegs.forEach((p) => p.dispose());
  // A bronze track under the beam: the upper bearing can be shifted along it.
  add(gate, new T.BoxGeometry(0.62, 0.018, 0.1), bronze, 0.15, BEAM - 0.009, 0);
  const collar = new T.Group();
  gate.add(collar);
  const ringMetal = keep(envFor(brass.clone(), 1));
  solid(add(collar, new T.CylinderGeometry(0.082, 0.082, 0.085, 40), ringMetal, 0, BEAM - 0.055, 0));
  solid(add(collar, new T.TorusGeometry(0.082, 0.014, 10, 40).rotateX(Math.PI / 2), ringMetal, 0, BEAM - 0.092, 0));
  const collarPick = add(collar, new T.CylinderGeometry(0.17, 0.17, 0.26, 16), keep(new T.MeshBasicMaterial({ visible: false })), 0, BEAM - 0.06, 0);
  collarPick.userData.pick = true;
  // The bronze cup the pivot stands in.
  solid(add(gate, new T.LatheGeometry([[0.05, 0.002], [0.055, 0.022], [0.1, 0.022], [0.115, 0.001]].map((p) => new T.Vector2(...p)), 44), brass));

  // ---- The door ----
  const door = new T.Group();
  door.matrixAutoUpdate = false;
  gate.add(door);
  const H = DOOR_TOP - DOOR_LOW;
  const body = new RoundedBoxGeometry(0.985, H, THICK, 4, 0.012);
  {
    const p = body.attributes.position,
      uv = body.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + 0.5, p.getY(i) / H + 0.5);
  }
  const pole = keep(envFor(new T.MeshStandardMaterial({ color: '#6a1610', roughness: 0.36 }), 0.8));
  const panel = solid(add(door, body, red, 0.5075, (DOOR_LOW + DOOR_TOP) / 2, THICK / 2));
  solid(add(door, new T.CylinderGeometry(0.044, 0.044, H, 32), pole, 0, (DOOR_LOW + DOOR_TOP) / 2, 0));
  solid(add(door, new T.CylinderGeometry(0.03, 0.03, BEAM - DOOR_TOP + 0.02, 28), brass, 0, (BEAM + DOOR_TOP) / 2 - 0.01, 0));
  add(door, new T.CylinderGeometry(0.036, 0.036, 0.05, 28), brass, 0, 0.032, 0);
  const trim = [];
  // Gilt plates bound round the free edge.
  for (const y of [DOOR_LOW + 0.06, (DOOR_LOW + DOOR_TOP) / 2, DOOR_TOP - 0.06])
    for (const z of [-0.0035, THICK + 0.0035]) {
      trim.push(new T.BoxGeometry(0.075, 0.115, 0.007).translate(0.9625, y, z));
      trim.push(new T.BoxGeometry(0.075, 0.115, 0.007).translate(0.09, y, z));
    }
  // Ring handles: a petalled boss and a ring on either face.
  for (const s of [1, -1]) {
    const z = s > 0 ? THICK : 0,
      cx = 0.77,
      cy = DOOR_LOW + 0.77;
    trim.push(new T.SphereGeometry(0.066, 28, 14, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.62, 1).rotateX((s * Math.PI) / 2).translate(cx, cy, z));
    trim.push(new T.CylinderGeometry(0.088, 0.092, 0.01, 12).rotateX(Math.PI / 2).translate(cx, cy, z + s * 0.005));
    trim.push(new T.TorusGeometry(0.066, 0.0105, 12, 44).translate(cx, cy - 0.066, z + s * 0.044));
  }
  const plain = trim.map((q) => (q.index ? q.toNonIndexed() : q));
  solid(add(door, mergeGeometries(plain), brass));
  for (const q of trim.concat(plain)) q.dispose();
  const studs = new T.InstancedMesh(keep(new T.SphereGeometry(0.036, 20, 9, 0, 2 * Math.PI, 0, Math.PI / 2).scale(1, 0.72, 1)), brass, STUDS.length * 2);
  {
    const q = new T.Matrix4();
    let n = 0;
    for (const s of [1, -1])
      for (const p of STUDS) {
        if (Math.hypot(p[0] - 0.77, p[1] - 0.77) < 0.12) continue;
        q.makeRotationX((s * Math.PI) / 2).setPosition(p[0], DOOR_LOW + p[1] - 0.045, s > 0 ? THICK : 0);
        studs.setMatrixAt(n++, q);
      }
    studs.count = n;
  }
  studs.castShadow = false;
  studs.raycast = () => {};
  door.add(studs);

  // ---- Petals: the door's face left at every place it has passed ----
  const petalMap = keep(
    canvasMap(512, 768, (g, w, h) => {
      const a = g.createLinearGradient(0, 0, w, 0);
      a.addColorStop(0, 'rgba(178,30,20,.05)');
      a.addColorStop(0.45, 'rgba(196,34,22,.17)');
      a.addColorStop(0.85, 'rgba(226,60,30,.36)');
      a.addColorStop(1, 'rgba(255,128,52,.6)');
      g.fillStyle = a;
      g.fillRect(0, 0, w, h);
      for (const p of STUDS) {
        const x = p[0] * w,
          y = h - ((p[1] - 0.045) / H) * h,
          b = g.createRadialGradient(x, y, 1, x, y, 13);
        b.addColorStop(0, `rgba(255,232,160,${0.04 + 0.3 * p[0]})`);
        b.addColorStop(0.72, `rgba(255,200,90,${0.03 + 0.24 * p[0]})`);
        b.addColorStop(1, 'rgba(255,180,70,0)');
        g.fillStyle = b;
        g.fillRect(x - 20, y - 20, 40, 40);
      }
      const edge = (x0, y0, x1, y1, gx, gy) => {
        const e = g.createLinearGradient(gx ? (gx > 0 ? x0 : x1) : 0, gy ? (gy > 0 ? y0 : y1) : 0, gx ? (gx > 0 ? x1 : x0) : 0, gy ? (gy > 0 ? y1 : y0) : 0);
        e.addColorStop(0, 'rgba(255,214,120,0)');
        e.addColorStop(1, 'rgba(255,232,160,1)');
        g.fillStyle = e;
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
      };
      edge(w - 26, 0, w, h, 1, 0);
      edge(0, 0, w, 24, 0, -1);
      edge(0, h - 16, w, h, 0, 1);
      g.fillStyle = 'rgba(255,240,186,.95)';
      g.fillRect(w - 6, 0, 6, h);
      g.fillRect(0, 0, w, 6);
      g.fillRect(0, h - 5, w, 5);
    }),
  );
  const petals = new T.InstancedMesh(
    keep(new T.PlaneGeometry(1, H).translate(0.5, (DOOR_LOW + DOOR_TOP) / 2, 0)),
    keep(new T.MeshBasicMaterial({ map: petalMap, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false })),
    PETALS,
  );
  petals.instanceColor = new T.InstancedBufferAttribute(new Float32Array(PETALS * 3).fill(1), 3);
  petals.count = 0;
  petals.frustumCulled = false;
  petals.renderOrder = 4;
  quiet(petals);
  gate.add(petals);
  const pm = new T.Matrix4(),
    tint = new T.Color();
  // list: [{ th, k }]; drawn from the far side to the near one, so the glass stacks properly.
  function setPetals(list, eye) {
    const flat = Math.hypot(eye.x, eye.z) || 1;
    const near = (q) => (Math.cos(q.th) * eye.x + Math.sin(q.th) * eye.z) / flat;
    const order = list.filter((q) => q.k > 0.01).sort((p, q) => near(p) - near(q));
    petals.count = order.length;
    petals.visible = order.length > 0;
    order.forEach((q, i) => {
      pm.makeRotationY(-q.th).scale(new T.Vector3(1, Math.max(0.001, Math.min(1, q.k)), 1));
      petals.setMatrixAt(i, pm);
      const b = 1 + 0.55 * (q.glow || 0);
      petals.setColorAt(i, tint.setRGB(b, b, b));
    });
    petals.instanceMatrix.needsUpdate = true;
    petals.instanceColor.needsUpdate = true;
  }

  // ---- The frame plane, as a veil of light in the opening; the door face and the floor get theirs when they are spoken of ----
  const veil = (geo, col, at) => {
    const o = quiet(add(at, geo, keep(new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }))));
    o.renderOrder = 3;
    o.visible = false;
    return o;
  };
  const RIM = 1.1;
  const veils = {
    beta: veil(new T.PlaneGeometry(RIM, H).translate(RIM / 2, (DOOR_LOW + DOOR_TOP) / 2, 0), GOLD, gate),
    alpha: veil(new T.PlaneGeometry(0.985, H).translate(0.5075, (DOOR_LOW + DOOR_TOP) / 2, -0.004), BLUE, door),
    gamma: veil(new T.CircleGeometry(1.19, 72).rotateX(-Math.PI / 2).translate(0, 0.004, 0), TEAL, gate),
  };
  const setVeil = (k, v) => {
    veils[k].material.opacity = v;
    veils[k].visible = v > 0.004;
  };

  // ---- Fans: filled angles at O, always the same warm white. One mesh, rebuilt from the state ----
  const FANS = 12,
    SEG = 28;
  const fanGeo = keep(new T.BufferGeometry()),
    fanPos = new Float32Array(FANS * SEG * 9),
    fanCol = new Float32Array(FANS * SEG * 12).fill(1);
  fanGeo.setAttribute('position', new T.BufferAttribute(fanPos, 3).setUsage(T.DynamicDrawUsage));
  fanGeo.setAttribute('color', new T.BufferAttribute(fanCol, 4).setUsage(T.DynamicDrawUsage));
  const fans = quiet(add(gate, fanGeo, keep(new T.MeshBasicMaterial({ color: '#fff1cf', vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false }))));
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
      return nudge([o[0] + r * (u[0] * i + v[0] * j), o[1] + r * (u[1] * i + v[1] * j), o[2] + r * (u[2] * i + v[2] * j)]);
    };
    const c = nudge(o);
    for (let i = 0; i < SEG; i++) {
      const at = fanN * SEG + i;
      fanPos.set([...c, ...p(i / SEG), ...p((i + 1) / SEG)], at * 9);
      for (let k = 0; k < 3; k++) fanCol[at * 12 + k * 4 + 3] = k ? alpha : alpha * 0.6;
    }
    fanN++;
  }

  // ---- Luminous strokes. A point is moved along the line of sight, so studs never bite into a line on the door ----
  const eye = new T.Vector3(0, 2, 6);
  const LIFT = 0.075;
  function nudge(p) {
    const x = eye.x - p[0],
      y = eye.y - p[1],
      z = eye.z - p[2],
      k = LIFT / Math.sqrt(x * x + y * y + z * z);
    return [p[0] + x * k, p[1] + y * k, p[2] + z * k];
  }
  const pens = {};
  function pen(name, col, width, { alpha = 1, order = 8, max = 260, glowK = 3.4, glowA = 0.2, through = 0.3 } = {}) {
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
      gate.add(o);
      coats.push([mat, opacity, o]);
    };
    coat(width + 2.6, '#0d1417', 0.5 * alpha, order - 0.3, true);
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
  pen('gold', GOLD, 4, { order: 9 });
  pen('blue', BLUE, 4, { order: 9 });
  pen('teal', TEAL, 4, { order: 9 });
  pen('white', WHITE, 3.2, { order: 10, max: 400 });
  pen('axis', WHITE, 4.4, { order: 8, glowA: 0.28, through: 0.75 });
  pen('faint', WHITE, 1.8, { order: 7, alpha: 0.75, glowA: 0.1, max: 700 });
  pen('red', RED, 3.4, { order: 9 });

  // ---- Handles ----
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
    gate.add(g);
    add(g, new T.SphereGeometry(r, 26, 16), keep(new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.22, transparent: true }))).renderOrder = 12.5;
    // A dark edge parts the bead from the bright line it rides on.
    const edge = add(g, new T.SphereGeometry(r * 1.32, 26, 16), keep(new T.MeshBasicMaterial({ color: '#0d1417', transparent: true, opacity: 0.8, side: T.BackSide, depthWrite: false })));
    edge.renderOrder = 12;
    edge.raycast = () => {};
    const halo = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color: col, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })));
    halo.scale.setScalar(r * 5.4);
    halo.renderOrder = 11;
    halo.raycast = () => {};
    g.add(halo);
    const pick = add(g, new T.SphereGeometry(Math.max(0.095, r * 1.9), 12, 8), keep(new T.MeshBasicMaterial({ visible: false })));
    pick.userData.pick = true;
    g.traverse((o) => (o.userData.noFrame = true));
    g.visible = false;
    return g;
  }
  const O = bead(WHITE, 0.05),
    A = bead(BLUE),
    B = bead(GOLD),
    C = bead(TEAL);

  // ---- The plumb line: a peg on the door's top, a bronze bob ----
  const bob = new T.Group();
  gate.add(bob);
  solid(add(bob, new T.LatheGeometry([[0, -0.075], [0.02, -0.02], [0.021, 0.0], [0.01, 0.012], [0.006, 0.03], [0, 0.031]].map((p) => new T.Vector2(...p)), 24), brass));
  const peg = add(gate, new T.SphereGeometry(0.016, 14, 10), brass);
  bob.traverse(quiet);
  quiet(peg);

  // ---- Letters and numbers, facing the reader ----
  const labels = {},
    big = innerWidth < 760 ? 1.4 : 1; // a phone shows the whole gate small
  function label(name, text, col, size = 1) {
    const map = keep(
      canvasMap(160, 128, (g) => {
        g.font = 'italic 700 92px "Times New Roman","STIX Two Text",serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = 'rgba(6,14,18,.95)';
        g.fillStyle = col;
        for (const b of [16, 9, 5]) {
          g.shadowBlur = b;
          g.fillText(text, 80, 62);
        }
      }),
    );
    const s = quiet(new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))));
    s.scale.set(0.24 * size * big, 0.192 * size * big, 1);
    s.renderOrder = 20;
    s.visible = false;
    gate.add(s);
    labels[name] = s;
  }
  for (const [n, t, c, k] of [
    ['al', 'α', BLUE, 1.15],
    ['be', 'β', GOLD, 1.15],
    ['ga', 'γ', TEAL, 1.15],
    ['l', 'l', WHITE, 1.05],
    ['m', 'm', WHITE, 1],
    ['O', 'O', WHITE, 0.92],
    ['A', 'A', BLUE, 0.92],
    ['B', 'B', GOLD, 0.92],
    ['C', 'C', TEAL, 0.92],
  ])
    label(n, t, c, k);
  const at = (name, p, k = 1) => {
    const s = labels[name];
    s.visible = k > 0.01;
    s.position.set(p[0], p[1], p[2]);
    s.material.opacity = k;
  };
  function numeral(parent, scale) {
    const map = keep(canvasMap(256, 112, () => {})),
      g = map.image.getContext('2d');
    const s = quiet(new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }))));
    s.scale.set(scale, (scale * 112) / 256, 1);
    s.renderOrder = 21;
    s.visible = false;
    parent.add(s);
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
      g.shadowColor = 'rgba(6,14,18,.95)';
      g.fillStyle = col;
      for (const b of [16, 9, 5]) {
        g.shadowBlur = b;
        g.fillText(text, 134, 58);
      }
      map.needsUpdate = true;
    };
  }
  const read = numeral(gate, 0.42 * big);

  // ---- The bronze dial: the angle being measured, drawn again at its true size, square to the reader ----
  const dial = new T.Group();
  dial.position.set(1.24, 0, 0);
  plate.add(dial);
  const DR = 0.205;
  const dialMetal = keep(envFor(new T.MeshStandardMaterial({ color: '#7d5a26', roughness: 0.5, metalness: 0.55 }), 0.6));
  add(dial, new T.TorusGeometry(DR + 0.008, 0.017, 14, 72), dialMetal, 0, 0, 0.012);
  const face = add(
    dial,
    new T.CircleGeometry(DR, 64),
    keep(
      new T.MeshBasicMaterial({
        map: keep(
          canvasMap(512, 512, (g) => {
            const a = g.createRadialGradient(256, 256, 20, 256, 256, 256);
            a.addColorStop(0, '#1d2a2f');
            a.addColorStop(1, '#0e171b');
            g.fillStyle = a;
            g.fillRect(0, 0, 512, 512);
            g.translate(256, 256);
            for (let i = 0; i < 72; i++) {
              const u = (i / 72) * 2 * Math.PI,
                big = i % 18 === 0;
              g.strokeStyle = big ? '#f2d38c' : i % 6 === 0 ? 'rgba(236,204,132,.8)' : 'rgba(236,204,132,.36)';
              g.lineWidth = big ? 8 : i % 6 === 0 ? 5 : 3;
              g.beginPath();
              g.moveTo(Math.cos(u) * 244, Math.sin(u) * 244);
              g.lineTo(Math.cos(u) * (big ? 206 : i % 6 === 0 ? 216 : 226), Math.sin(u) * (big ? 206 : i % 6 === 0 ? 216 : 226));
              g.stroke();
            }
          }),
        ),
        toneMapped: false,
      }),
    ),
    0,
    0,
    0.006,
  );
  face.renderOrder = 1;
  const hand = (col) => {
    const m = keep(new T.MeshBasicMaterial({ color: col, transparent: true, toneMapped: false }));
    return quiet(add(dial, new T.PlaneGeometry(0.168, 0.0125).translate(0.084, 0, 0), m, 0, 0, 0.024));
  };
  const hands = [hand(GOLD), hand(BLUE)];
  hands.forEach((h) => (h.renderOrder = 3));
  const wedgeGeo = keep(new T.BufferGeometry());
  wedgeGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(41 * 3), 3).setUsage(T.DynamicDrawUsage));
  wedgeGeo.setIndex(Array.from({ length: 39 }, (_, i) => [0, i + 1, i + 2]).flat());
  const wedge = quiet(add(dial, wedgeGeo, keep(new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide, toneMapped: false })), 0, 0, 0.021));
  wedge.renderOrder = 2;
  wedge.frustumCulled = false;
  hands.forEach((h) => (h.frustumCulled = false));
  add(dial, new T.CylinderGeometry(0.014, 0.014, 0.02, 20).rotateX(Math.PI / 2), dialMetal, 0, 0, 0.022).renderOrder = 4;
  let dialWas = '';
  // from, w: where the first hand points and how wide the angle opens; null puts the dial to rest.
  function setDial(w, colA = GOLD, colB = BLUE, from = 0) {
    const key = w === null ? '-' : w.toFixed(4) + colA + colB + from;
    if (key === dialWas) return;
    dialWas = key;
    const on = w !== null;
    hands[0].visible = hands[1].visible = wedge.visible = on;
    if (!on) return;
    hands[0].rotation.z = from;
    hands[1].rotation.z = from + w;
    hands[0].material.color.set(colA);
    hands[1].material.color.set(colB);
    const p = wedgeGeo.attributes.position;
    p.setXYZ(0, 0, 0, 0);
    for (let i = 0; i < 40; i++) {
      const u = from + (w * i) / 39;
      p.setXYZ(i + 1, 0.1 * Math.cos(u), 0.1 * Math.sin(u), 0);
    }
    p.needsUpdate = true;
  }
  setDial(null);

  // ---- 此刻那一句: carved in the front stone, the gilding runs in from the left ----
  const TW = 2.42,
    TH = 0.44,
    CW = 2048,
    CH = Math.round((CW * TH) / TW);
  const words = document.createElement('canvas');
  words.width = CW;
  words.height = CH;
  const wordTex = keep(new T.CanvasTexture(words));
  wordTex.anisotropy = 8;
  const gilt = keep(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { map: { value: wordTex }, run: { value: 0 }, fade: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `
        uniform sampler2D map; uniform float run, fade; varying vec2 u;
        void main(){
          vec2 e = vec2(1.6/${CW}., 1.6/${CH}.);
          vec4 t = texture2D(map,u);
          float lit = texture2D(map,u+vec2(-e.x,e.y)).r + texture2D(map,u+vec2(-e.x,e.y)).g;
          float low = texture2D(map,u+vec2(e.x,-e.y)).r + texture2D(map,u+vec2(e.x,-e.y)).g;
          float ink = t.r+t.g;
          float x = run*1.25 - u.x;
          float in_ = smoothstep(0.,.07,x), hot = in_*(1.-smoothstep(.05,.24,x));
          vec3 big = mix(vec3(.93,.70,.28), vec3(1.,.90,.60), smoothstep(.25,.8,u.y)), small = vec3(.90,.93,.90);
          vec3 c = (big*t.r + small*t.g)/max(ink,.001);
          c *= .8 + .32*clamp(ink-lit+.5,0.,1.) + .1;
          c += hot*vec3(.5,.42,.25);
          float cut = clamp(max(lit,low)-ink,0.,1.);
          float a = max(ink, cut*.75)*in_*fade;
          c = mix(vec3(.03,.045,.05), c, ink/max(ink+cut*.75,.001));
          gl_FragColor = vec4(c, a);
        }`,
    }),
  );
  const strip = quiet(add(plate, new T.PlaneGeometry(TW, TH), gilt, -0.27, 0, 0.001));
  strip.renderOrder = 2;
  const rim = quiet(
    add(
      plate,
      new T.PlaneGeometry(3.06, 0.47),
      keep(
        new T.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          map: keep(
            canvasMap(2048, 315, (g, w, h) => {
              for (const [o, c, l] of [
                [15, 'rgba(8,14,16,.75)', 5],
                [16.5, 'rgba(206,164,84,.85)', 3],
                [27, 'rgba(206,164,84,.45)', 2],
              ]) {
                g.strokeStyle = c;
                g.lineWidth = l;
                g.strokeRect(o, o, w - 2 * o, h - 2 * o);
              }
            }),
          ),
        }),
      ),
    ),
  );
  rim.renderOrder = 1;
  const plainText = (html) => String(html || '').replace(/<[^>]+>/g, '');
  const HAN = '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif',
    LATIN = '"Times New Roman","STIX Two Text",serif';
  const fontOf = (run, size) => (/[A-Za-z]/.test(run) ? 'italic 700 ' + Math.round(size * 1.1) + 'px ' + LATIN : /[\d°⊥]/.test(run) ? '700 ' + Math.round(size * 1.04) + 'px ' + LATIN : '700 ' + size + 'px ' + HAN);
  let pending = null,
    turnAt = -1e9,
    shownAt = -1e9,
    clock = 0;
  function print([big, small]) {
    const g = words.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000';
    g.fillRect(0, 0, CW, CH);
    g.globalCompositeOperation = 'lighter';
    g.textBaseline = 'middle';
    const put = (text, y, size, col) => {
      if (!text) return;
      const runs = text.match(/[A-Za-z]+|[\d°⊥.]+|[^A-Za-z\d°⊥.]+/g);
      const width = (px) =>
        runs.reduce((sum, run) => {
          g.font = fontOf(run, px);
          return sum + g.measureText(run).width;
        }, 0);
      // Always one row: a long line gets a little smaller, it never folds.
      const w = width(size),
        px = w > CW - 60 ? Math.floor((size * (CW - 60)) / w) : size;
      let x = (CW - width(px)) / 2;
      g.textAlign = 'left';
      g.fillStyle = col;
      for (const run of runs) {
        g.font = fontOf(run, px);
        g.fillText(run, x, y);
        x += g.measureText(run).width;
      }
    };
    put(big, small ? CH * 0.31 : CH * 0.5, 116, '#ff0000');
    put(small, CH * 0.73, 84, '#00ff00');
    wordTex.needsUpdate = true;
    shownAt = clock;
  }
  // The pivot line itself, to tap.
  const pivotPick = add(gate, new T.CylinderGeometry(0.15, 0.15, BEAM - 0.1, 12), keep(new T.MeshBasicMaterial({ visible: false })), 0, BEAM / 2, 0);
  pivotPick.userData.pick = pivotPick.userData.noFrame = true;
  const sentence = {
    show(big, small) {
      if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
      pending = [plainText(big), plainText(small)];
      turnAt = clock;
    },
  };

  const basis = new T.Matrix4(),
    X = new T.Vector3(),
    Y = new T.Vector3(),
    Z = new T.Vector3();
  return {
    gate,
    door,
    panel,
    floor,
    collar,
    beam,
    bob,
    peg,
    beads: { O, A, B, C },
    pivotPick,
    pens,
    labels,
    at,
    read,
    fan,
    setPetals,
    setVeil,
    setDial,
    sentence,
    eye,
    // Put the door where the state says it is.
    pose(tau, th) {
      const { a, d } = leaf(tau, th);
      X.set(...d);
      Y.set(...a);
      Z.crossVectors(X, Y);
      door.matrix.copy(basis.makeBasis(X, Y, Z));
      door.matrixWorldNeedsUpdate = true;
      collar.position.x = BEAM * Math.tan(tau);
    },
    clear() {
      for (const k in pens) pens[k].n = 0;
      for (const k in labels) labels[k].visible = false;
      fanN = 0;
      read('');
    },
    flush() {
      for (const k in pens) pens[k].flush();
      fans.visible = fanN > 0;
      fanGeo.setDrawRange(0, fanN * SEG * 3);
      if (fanN) fanGeo.attributes.position.needsUpdate = fanGeo.attributes.color.needsUpdate = true;
    },
    // Beads sit a little nearer the eye than the lines they end, on the same line of sight.
    place: (g, p) => g.position.set(...nudge(nudge(p))),
    right: [1, 0, 0],
    up: [0, 1, 0],
    look(camera) {
      gate.updateWorldMatrix(true, false);
      gate.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
      const q = gate.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.getWorldQuaternion(new T.Quaternion()));
      this.right = X.set(1, 0, 0).applyQuaternion(q).toArray();
      this.up = X.set(0, 1, 0).applyQuaternion(q).toArray();
    },
    frame(t) {
      clock = t;
      const u = gilt.uniforms;
      if (pending) {
        const k = shownAt < -1e8 ? 1 : (t - turnAt) / 0.2;
        u.fade.value = Math.max(0, 1 - k);
        if (k >= 1) {
          print(pending);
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
      studs.dispose();
      petals.dispose();
      for (const x of trash) x.dispose?.();
    },
  };
}
