// An equatorial sundial on a white-marble plinth, standing on the textbook page. Everything that
// matters lives in the dial's own frame: local XY is the dial face (radius 1), local +z is the
// face's normal, the needle's foot O is the origin. A brass track carries a lamp for the sun around
// the needle; two carpenter's squares and a bamboo ruler wait on the plinth. Math marks are glowing
// tubes in 3D (one shared unit cylinder; materials and letter textures are cached).
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';

export const S = 0.1,
  tilt = 0.7,
  needleLen = 0.52, // its shadow, 0.52 / tan 0.48, just reaches the rim
  delta = 0.48,
  sunR = 1.46;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  violet = '#a98bf0';
const up = new T.Vector3(0, 1, 0);

function sky() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  [
    [0, '#f7f2e6'],
    [0.5, '#ddd3bd'],
    [0.56, '#7c7563'],
    [1, '#4a4436'],
  ].forEach(([k, t]) => gr.addColorStop(k, t));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
// The dial face: pale stone with an engraved ring and twelve hour lines through O.
function dialFace() {
  return canvasMap(1024, 1024, (g, w) => {
    const c = w / 2;
    const gr = g.createRadialGradient(c, c, 0, c, c, c);
    gr.addColorStop(0, '#5f7278');
    gr.addColorStop(1, '#46575d');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    let seed = 99;
    const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = 'rgba(205,220,220,' + rnd() * 0.1 + ')';
      g.fillRect(rnd() * w, rnd() * w, 2, 2);
    }
    g.strokeStyle = 'rgba(222,212,180,.6)';
    g.lineWidth = 6;
    for (const r of [0.94, 0.8]) {
      g.beginPath();
      g.arc(c, c, r * c, 0, Math.PI * 2);
      g.stroke();
    }
    g.lineWidth = 3;
    for (let k = 0; k < 24; k++) {
      const a = (k * Math.PI) / 12;
      g.beginPath();
      g.moveTo(c + 0.8 * c * Math.cos(a), c + 0.8 * c * Math.sin(a));
      g.lineTo(c + 0.94 * c * Math.cos(a), c + 0.94 * c * Math.sin(a));
      g.stroke();
    }
  });
}

function veined() {
  return canvasMap(512, 512, (g, w) => {
    g.fillStyle = '#efebe2';
    g.fillRect(0, 0, w, w);
    let seed = 41;
    const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 26; i++) {
      let x = rnd() * w,
        y = rnd() * w,
        a = 0.6 + rnd() * 0.5;
      g.strokeStyle = `rgba(120,124,128,${0.05 + rnd() * 0.12})`;
      g.lineWidth = 1 + rnd() * 5;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 12; k++) {
        a += (rnd() - 0.5) * 0.7;
        g.lineTo((x += 26 * Math.cos(a)), (y += 26 * Math.sin(a)));
      }
      g.stroke();
    }
  });
}

export function makeSundial(root) {
  const env = sky();
  const marble = new T.MeshStandardMaterial({ color: 0x7f8f92, roughness: 0.7, envMap: env, envMapIntensity: 0.25 });
  // The stand: white marble with faint grey veins, so the dark dial stands out from it.
  const pale = new T.MeshStandardMaterial({ map: veined(), roughness: 0.5, envMap: env, envMapIntensity: 0.3 });
  const iron = new T.MeshStandardMaterial({ color: 0x3c3f42, roughness: 0.35, metalness: 0.85, envMap: env, envMapIntensity: 0.9 });
  const brass = new T.MeshStandardMaterial({ color: 0xc9a25e, roughness: 0.3, metalness: 0.85, envMap: env, envMapIntensity: 1 });
  const wood = new T.MeshStandardMaterial({ color: 0xd29a5a, roughness: 0.6, envMap: env, envMapIntensity: 0.25 });
  const rig = new T.Group();
  root.add(rig);
  // The sundial is turned on the page so its face is seen at a slant: the needle stands out.
  rig.rotation.y = 0.98;
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = rig) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  // A stepped white-marble plinth.
  add(new RoundedBoxGeometry(0.21, 0.022, 0.2, 2, 0.004), pale, 0, 0.011, 0);
  add(new RoundedBoxGeometry(0.17, 0.02, 0.145, 2, 0.004), pale, 0, 0.032, 0);
  add(new RoundedBoxGeometry(0.07, 0.07, 0.05, 2, 0.006), pale, 0, 0.077, -0.004);

  // The needle is polished steel, bright against the bluestone.
  const steel = new T.MeshStandardMaterial({ color: 0xf2f4f4, roughness: 0.28, metalness: 0.55, envMap: env, envMapIntensity: 1 });
  // The dial frame.
  const dial = new T.Group();
  rig.add(dial);
  dial.position.set(0, 0.156, 0.004);
  dial.rotation.x = -tilt;
  dial.scale.setScalar(S);
  const disc = new T.CylinderGeometry(1, 1, 0.12, 96);
  disc.rotateX(Math.PI / 2);
  const faceMat = new T.MeshStandardMaterial({ map: dialFace(), roughness: 0.6, envMap: env, envMapIntensity: 0.3 });
  add(disc, [marble, faceMat, marble], 0, 0, -0.06, dial);
  // A stone cradle holds the dial's lower edge.
  const cradle = add(new RoundedBoxGeometry(0.9, 0.35, 0.5, 2, 0.06), pale, 0, -0.95, -0.3, dial);
  cradle.rotation.x = 0.2;

  // The needle: an iron rod along a direction n from O (above the face) and on through (below).
  const needle = new T.Group();
  dial.add(needle);
  const rod = add(new T.CylinderGeometry(0.032, 0.032, 1, 18), steel, 0, 0, 0, needle);
  rod.geometry.translate(0, 0.5, 0);
  rod.scale.y = needleLen;
  const below = add(new T.CylinderGeometry(0.028, 0.028, 0.3, 14), iron, 0, -0.15, 0, needle);
  below.visible = true;
  const tip = add(new T.SphereGeometry(0.058, 20, 14), steel, 0, needleLen, 0, needle);
  const tipGrip = add(new T.SphereGeometry(0.18, 10, 8), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0, tip);
  tipGrip.userData.pick = true;
  function aimNeedle(n) {
    needle.quaternion.setFromUnitVectors(up, new T.Vector3(n[0], n[1], n[2]).normalize());
  }
  aimNeedle([0, 0, 1]);

  // The shadow: a dark strip on the face from O to where the needle's tip falls.
  const shadow = add(new T.PlaneGeometry(1, 0.05), new T.MeshBasicMaterial({ color: 0x2c2a26, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, 0.004, dial);
  shadow.geometry.translate(0.5, 0, 0);
  function castShadow(n, s) {
    const tipP = new T.Vector3(n[0], n[1], n[2]).normalize().multiplyScalar(needleLen);
    const k = tipP.z / s[2];
    const end = [tipP.x - k * s[0], tipP.y - k * s[1]];
    const len = Math.hypot(...end);
    shadow.scale.x = Math.max(0.001, len);
    shadow.rotation.z = Math.atan2(end[1], end[0]);
    return end;
  }

  // The sun: a lamp riding a brass arc around the needle's axis.
  const track = add(new T.TorusGeometry(sunR * Math.cos(delta), 0.018, 8, 80, Math.PI * 1.2), brass, 0, 0, sunR * Math.sin(delta), dial);
  track.rotation.z = -Math.PI * 0.1;
  const sun = new T.Group();
  dial.add(sun);
  add(new T.SphereGeometry(0.11, 20, 14), new T.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffc84a, emissiveIntensity: 1.6, roughness: 0.4 }), 0, 0, 0, sun);
  const sunGrip = add(new T.SphereGeometry(0.32, 10, 8), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0, sun);
  sunGrip.userData.pick = true;
  const glow = new T.PointLight(0xffdc8a, 0.12, 0.6);
  sun.add(glow);
  function placeSun(H) {
    sun.position.set(sunR * Math.cos(delta) * Math.cos(H), sunR * Math.cos(delta) * Math.sin(H), sunR * Math.sin(delta));
    return [Math.cos(delta) * Math.cos(H), Math.cos(delta) * Math.sin(H), Math.sin(delta)];
  }

  // Two carpenter's squares: a long arm on the face along x, a short arm standing up along z.
  const square = () => {
    const g = new T.Group();
    dial.add(g);
    add(new T.BoxGeometry(0.85, 0.07, 0.035), wood, 0.47, 0, 0.018, g);
    add(new T.BoxGeometry(0.07, 0.035, 0.34), wood, 0.06, 0, 0.17, g).rotation.z = 0;
    for (let i = 1; i < 8; i++) add(new T.BoxGeometry(0.006, 0.072, 0.004), iron, 0.06 + i * 0.1, 0, 0.037, g);
    const grip = add(new T.BoxGeometry(1.0, 0.3, 0.45), new T.MeshBasicMaterial({ visible: false }), 0.45, 0, 0.15, g);
    grip.userData.pick = true;
    return g;
  };
  const squares = [square(), square()];
  // A bamboo ruler: a plain straightedge for drawing a line anywhere on the face.
  const bamboo = new T.MeshStandardMaterial({ color: 0xd7b878, roughness: 0.5, envMap: env, envMapIntensity: 0.3 });
  const ruler = new T.Group();
  dial.add(ruler);
  add(new T.BoxGeometry(1.0, 0.075, 0.03), bamboo, 0, 0, 0.015, ruler);
  for (const x of [-0.24, 0.26]) add(new T.BoxGeometry(0.02, 0.077, 0.032), wood, x, 0, 0.015, ruler);
  // Tick marks along one edge, long at every other one.
  for (let i = -4; i <= 4; i++) {
    const len = i % 2 ? 0.025 : 0.04;
    add(new T.BoxGeometry(0.005, len, 0.004), iron, i * 0.1, 0.0375 - len / 2, 0.031, ruler);
  }
  const rulerGrip = add(new T.BoxGeometry(1.1, 0.3, 0.2), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.05, ruler);
  rulerGrip.userData.pick = true;

  // Glowing 3D marks: tubes in solid colour, with a soft halo of the same colour on the ones that matter.
  const unit = new T.CylinderGeometry(1, 1, 1, 10);
  const mats = new Map();
  const markMat = (col, op = 1) => {
    const o = Math.round(op * 20) / 20,
      k = col + o;
    if (!mats.has(k)) mats.set(k, new T.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true, opacity: o, depthWrite: o >= 1 }));
    return mats.get(k);
  };
  const marks = new T.Group();
  dial.add(marks);
  function stick(a, b, col, r = 0.012, { op = 1, glow = 0 } = {}) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      d = q.clone().sub(p);
    const len = Math.max(0.001, d.length());
    d.normalize();
    const one = (rr, o) => {
      const m = new T.Mesh(unit, markMat(col, o));
      m.position.copy(p).lerp(q, 0.5);
      m.scale.set(rr, len, rr);
      m.quaternion.setFromUnitVectors(up, d);
      marks.add(m);
      return m;
    };
    if (glow) one(r * 2.6, glow * op).renderOrder = 1;
    return one(r, op);
  }
  // A dashed line, the way the book draws an auxiliary line.
  function dashed(a, b, col, r = 0.012, { op = 1, dash = 0.07, gap = 0.045 } = {}) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      L = p.distanceTo(q);
    for (let t = 0; t < L; t += dash + gap) {
      const u = p.clone().lerp(q, t / L),
        v = p.clone().lerp(q, Math.min(L, t + dash) / L);
      stick(u.toArray(), v.toArray(), col, r, { op });
    }
  }
  function clearMarks() {
    for (const m of [...marks.children]) marks.remove(m);
  }
  // Labels as camera-facing sprites (letters and the angle reading).
  const letters = new Map();
  function sprite(text, col = white, size = 0.22) {
    const k = text + col;
    if (!letters.has(k)) letters.set(k, new T.SpriteMaterial({ map: letterMap(text, col), depthTest: false, transparent: true }));
    const m = new T.Sprite(letters.get(k));
    m.scale.set(size * 2.7 * big, size * 1.35 * big, 1);
    m.renderOrder = 10;
    marks.add(m);
    return m;
  }
  const big = innerWidth < 760 ? 1.3 : 1; // a phone shows the whole dial small
  function letterMap(text, col) {
    return canvasMap(256, 128, (g, w, h) => {
      g.font = 'italic 600 74px Georgia,"Times New Roman",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 10;
      g.strokeStyle = 'rgba(16,26,30,.95)';
      g.strokeText(text, w / 2, h / 2);
      g.fillStyle = col;
      g.fillText(text, w / 2, h / 2);
    });
  }

  // A stone plaque on the plinth's front carries the one line the scene is asking.
  // A stone tablet standing in front of the plinth, square to the reader, carries the scene's line.
  add(new RoundedBoxGeometry(0.29, 0.05, 0.008, 2, 0.002), pale, 0, 0.026, 0.192, root).rotation.x = -0.32;
  const plate = add(new T.PlaneGeometry(0.276, 0.0399), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), 0, 0.0267, 0.1966, root);
  plate.rotation.x = -0.32;
  function engrave(big, small) {
    const tex = canvasMap(1700, 246, (g, w, hh) => {
      const bg = g.createLinearGradient(0, 0, 0, hh);
      bg.addColorStop(0, '#fbf6ea');
      bg.addColorStop(1, '#efe6d2');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, hh);
      const put = (text, y, h, size, color, oneRow) => {
        g.save();
        g.translate(0, y);
        drawCaption(g, text, w, h, { size, two: size, margin: 80, color, oneRow, family: '"Times New Roman","Songti SC","STSong",serif', italic: /[lmnuxyP]/ });
        g.restore();
      };
      if (small) {
        put(big, 14, 120, 78, '#2c2620', true);
        put(small, 138, 90, 58, '#7a5a1e', true);
      } else put(big, 0, hh, 70, '#2c2620', false);
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }
  // Where to tap when a line, the whole face or the needle is asked about.
  const hidden = () => new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide });
  const linePick = add(new T.BoxGeometry(1.9, 0.2, 0.06), hidden(), 0, 0, 0.03, dial),
    facePick = add(new T.CircleGeometry(1, 48), hidden(), 0, 0, 0.05, dial),
    needlePick = add(new T.BoxGeometry(0.24, 0.24, needleLen + 0.1), hidden(), 0, 0, needleLen / 2, dial);
  for (const o of [linePick, facePick, needlePick]) {
    o.userData.pick = true;
    o.visible = false;
  }
  function setTaps(line, face, pin) {
    linePick.visible = line !== false;
    if (linePick.visible) linePick.rotation.z = line;
    facePick.visible = face;
    needlePick.visible = pin;
  }
  rig.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  return {
    rig,
    dial,
    needle,
    tip,
    sun,
    squares,
    ruler,
    rulerGrip,
    linePick,
    facePick,
    needlePick,
    setTaps,
    aimNeedle,
    castShadow,
    placeSun,
    stick,
    dashed,
    sprite,
    clearMarks,
    engrave,
    dispose() {
      env.dispose();
      unit.dispose();
      for (const m of mats.values()) m.dispose();
      for (const m of letters.values()) {
        m.map.dispose();
        m.dispose();
      }
    },
  };
}
