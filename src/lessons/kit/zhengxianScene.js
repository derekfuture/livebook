// 正弦函数的图象: a bamboo water wheel (筒车) standing in a stone-lined channel, set on the textbook page.
// The wave opens above the water, wide and dark behind it: nothing else is put up at its back. The wheel's radius
// is the unit, so its rim is the unit circle; the axle height is the x axis, measured in radians
// to the right. Everything lives in one vertical plane: board units are math units (1 = radius).
import * as T from 'three';
import { canvasMap } from './archBench.js';
import { makeChannel } from './channel.js';
import { makeInk, makeStroke, makeSpark } from './glow.js';

export const U = 0.0345,
  hub = [-1.55, 0],
  tau = Math.PI * 2;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  jade = '#5cd0b3';
export const END = 2.5 * Math.PI;
const span = [-2.85, -1.75, END + 0.75, 2.55];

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
export const FRONT = 2.2,
  GROUND = -0.88,
  BASE = -2.12;
const WATER = -1.05,
  WX0 = -2.95,
  WX1 = END + 0.85,
  MID = (WX0 + WX1) / 2,
  NEAR = 1.5,
  FAR = -3.95,
  BACK = -4.5;

export function makeWheelBank(root) {
  const env = sky();
  const std = (o) => new T.MeshStandardMaterial({ envMap: env, ...o });
  const wood = std({ map: grain('#9a7448', '#5a3f22'), roughness: 0.72, envMapIntensity: 0.3 }),
    darkWood = std({ map: grain('#6b4c2d', '#38260f'), roughness: 0.78, envMapIntensity: 0.22 }),
    bamboo = std({ color: 0xc9b266, roughness: 0.5, envMapIntensity: 0.4 });
  const rig = new T.Group();
  root.add(rig);
  const board = new T.Group();
  rig.add(board);
  board.scale.setScalar(U);
  board.position.set(-MID * U, -BASE * U, -((FRONT + BACK) / 2) * U);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = board) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const { flow } = makeChannel(board, { x0: WX0, x1: WX1, front: FRONT, near: NEAR, far: FAR, back: BACK, ground: GROUND, water: WATER, base: BASE });

  // The wheel: twelve spokes and twelve bamboo tubes, the twelve equal parts of the textbook's circle.
  const wheel = new T.Group();
  board.add(wheel);
  wheel.position.set(hub[0], hub[1], 0.3);
  add(new T.CylinderGeometry(0.15, 0.15, 0.62, 24).rotateX(Math.PI / 2), darkWood, 0, 0, -0.12, wheel);
  for (const z of [0.12, -0.36]) {
    add(new T.TorusGeometry(1, 0.036, 10, 120), wood, 0, 0, z, wheel);
    add(new T.TorusGeometry(0.62, 0.02, 8, 90), wood, 0, 0, z, wheel);
  }
  const tubes = [];
  for (let k = 0; k < 12; k++) {
    const a = (k * tau) / 12;
    for (const z of [0.12, -0.36]) {
      const s = add(new T.CylinderGeometry(0.02, 0.026, 0.98, 8).rotateZ(Math.PI / 2), wood, 0.5 * Math.cos(a), 0.5 * Math.sin(a), z, wheel);
      s.rotation.z = a;
    }
    const tube = new T.Group();
    wheel.add(tube);
    tube.position.set(Math.cos(a), Math.sin(a), -0.12);
    tube.rotation.z = a + Math.PI / 2 - 0.5;
    tube.rotation.x = 0.25;
    add(new T.CylinderGeometry(0.07, 0.066, 0.4, 16, 1, true), bamboo, 0, 0, 0, tube).material.side = T.DoubleSide;
    add(new T.CircleGeometry(0.066, 16).rotateX(Math.PI / 2), bamboo, 0, -0.2, 0, tube);
    for (const y of [-0.09, 0.1]) add(new T.TorusGeometry(0.07, 0.008, 6, 18).rotateX(Math.PI / 2), wood, 0, y, 0, tube);
    tubes.push(tube);
  }
  const lit = std({ color: 0xffc93f, emissive: 0xc07a10, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.2 });
  // The tube the reader follows wears a gold skin.
  add(new T.CylinderGeometry(0.077, 0.073, 0.36, 16, 1, true), lit, 0, 0, 0, tubes[0]).material.side = T.DoubleSide;
  const ghost = () => new T.MeshBasicMaterial({ visible: false });
  const pad = (geo, x, y, z, parent = board) => {
    const m = add(geo, ghost(), x, y, z, parent);
    m.castShadow = false;
    m.userData.pick = true;
    return m;
  };
  const face = pad(new T.CircleGeometry(1.2, 48), 0, 0, 0.16, wheel);
  const wheelTap = pad(new T.CircleGeometry(1.2, 48), hub[0], hub[1], 0.17);
  const ring = pad(new T.PlaneGeometry(1, 1), 0, 0, 0.7);
  const over = () => pad(new T.PlaneGeometry(END + 0.5, 2.7), END / 2, 0.05, 0.55);
  const pads = { slide: over(), cos: over(), pick: over(), up: pad(new T.PlaneGeometry(END + 0.5, 3.8), END / 2, 0.7, 0.55), flip: over() };
  // A-frame posts carry the axle.
  for (const z of [-0.2, -0.75]) {
    for (const s of [-1, 1]) {
      const leg = add(new T.CylinderGeometry(0.045, 0.055, 1.98, 10), darkWood, hub[0] + s * 0.33, -0.93, z);
      leg.rotation.z = s * 0.35;
    }
  }
  add(new T.CylinderGeometry(0.05, 0.05, 1.4, 14).rotateX(Math.PI / 2), darkWood, hub[0], 0, -0.24);

  const ink = makeInk(board, span);
  const wires = {
    main: makeStroke(board, 0xffc83d, 0.062, { glow: 0.62 }),
    blue: makeStroke(board, 0x5fd0f0, 0.058, { glow: 0.55, order: 15 }),
    arc: makeStroke(board, 0x5cd0b3, 0.05, { glow: 0.5, order: 20 }),
  };
  const light = (r, color) => makeSpark(board, r, color);
  const beads = Array.from({ length: 13 }, () => light(0.055, 0xfff0b8));
  const knobs = [0, 1, 2].map(() => {
    const k = light(0.1, 0xffffff);
    delete k.raycast;
    k.userData.pick = true;
    k.geometry = new T.CircleGeometry(0.4, 24);
    return k;
  });
  const tip = light(0.085, 0xfff3c4);
  rig.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  return {
    rig,
    board,
    ink,
    wheel,
    grip: tubes[0],
    face,
    wheelTap,
    ring,
    pads,
    wires,
    beads,
    knobs,
    tip,
    tick(dt) {
      flow.offset.x -= dt * 0.03;
    },
    dispose() {
      env.dispose();
    },
  };
}
