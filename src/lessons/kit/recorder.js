// 走纸记录仪：胡桃木的座，一张纸从街下面出来，匀速往左走；街上的人走到哪儿，笔就在哪个高度。
// Ground units: 1 = 1 cm on the page (M metres); x to the right, y away from the reader, z up.
import * as T from 'three';
import { canvasMap } from './archBench.js';
import { envFor, wood } from './type.js';

export const M = 0.0092;
export const PEN = 10.2, LEFT = -17, Y0 = -6.1, YS = 15.2, XS = 0.355, WAY = 12.5; // pen at rest, the roll, y = 0, cm per km, cm per minute, the street
export const PLATE = { x0: -18.9, x1: 20.4, y0: -14.2, y1: 9.9 };
export const INK = '#2c2a28', LINE = '#c4265e', TEAL = '#0f6f86';
export const yOf = (km) => Y0 + km * YS;

export function makeRecorder(root) {
  const ground = new T.Group();
  root.add(ground);
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(M);
  ground.position.set(0, 0.0085, 0);
  const put = (geo, mat, x = 0, y = 0, z = 0, parent = ground) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData.noFrame = true;
    parent.add(m);
    return m;
  };
  const still = (m) => {
    m.raycast = () => {};
    return m;
  };
  const solid = (m) => {
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const { x0, x1, y0, y1 } = PLATE, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // ---- the base: walnut, with a soft shadow on the page ----
  const shade = canvasMap(256, 256, (g, w) => {
    for (let i = 0; i < 24; i++) {
      g.fillStyle = 'rgba(60,44,28,.024)';
      const k = i * 2, r = 24;
      g.beginPath();
      g.moveTo(k + r, k);
      g.arcTo(w - k, k, w - k, w - k, r);
      g.arcTo(w - k, w - k, k, w - k, r);
      g.arcTo(k, w - k, k, k, r);
      g.arcTo(k, k, w - k, k, r);
      g.fill();
    }
  });
  still(put(new T.PlaneGeometry(x1 - x0 + 7, y1 - y0 + 7), new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }), cx + 0.5, cy - 0.6, -0.86));
  const grain = wood({ base: '#6d452b', dark: '#3f2413', light: '#8d6243', seed: 23, rings: 80, contrast: 0.9 }).clone();
  grain.repeat.set(0.04, 0.09);
  const slab = (ax, ay, bx, by, h, q, mat, z) => {
    const s = new T.Shape();
    s.moveTo(ax + q, ay);
    s.lineTo(bx - q, ay);
    s.quadraticCurveTo(bx, ay, bx, ay + q);
    s.lineTo(bx, by - q);
    s.quadraticCurveTo(bx, by, bx - q, by);
    s.lineTo(ax + q, by);
    s.quadraticCurveTo(ax, by, ax, by - q);
    s.lineTo(ax, ay + q);
    s.quadraticCurveTo(ax, ay, ax + q, ay);
    return put(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelOffset: -0.08, bevelSegments: 2 }), mat, 0, 0, z);
  };
  const walnut = envFor(new T.MeshStandardMaterial({ map: grain, roughness: 0.42 }), 0.5);
  solid(slab(x0, y0, x1, y1, 0.75, 0.7, walnut, -0.85));
  // ---- the paper ----
  const PAP = { y0: -8.8, y1: 8.8 };
  const sheet = canvasMap(256, 256, (g, w, h) => {
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i ? 'rgba(40,130,150,.16)' : 'rgba(40,130,150,.34)';
      const k = (i * w) / 5;
      g.fillRect(k, 0, i ? 1.6 : 2.4, h);
      g.fillRect(0, k, w, i ? 1.6 : 2.4);
    }
  });
  sheet.wrapS = sheet.wrapT = T.RepeatWrapping;
  sheet.anisotropy = 8;
  const cell = XS * 10; // ten minutes
  const papW = WAY - LEFT;
  sheet.repeat.set(papW / cell, (PAP.y1 - PAP.y0) / cell);
  sheet.offset.y = ((PAP.y0 - Y0) / cell) % 1;
  const paper = put(new T.PlaneGeometry(papW, PAP.y1 - PAP.y0), new T.MeshStandardMaterial({ map: sheet, roughness: 0.95 }), (WAY + LEFT) / 2, 0, 0.05);
  paper.receiveShadow = true;
  const brass = envFor(new T.MeshStandardMaterial({ color: 0xcaa050, roughness: 0.28, metalness: 0.85 }), 1);
  // The roll that takes the paper up.
  const rollMap = sheet.clone();
  rollMap.repeat.set(1.3, (PAP.y1 - PAP.y0) / cell);
  const ROLL = 1.05;
  const roll = solid(put(new T.CylinderGeometry(ROLL, ROLL, PAP.y1 - PAP.y0, 48, 1, true), new T.MeshStandardMaterial({ map: rollMap, roughness: 0.95 }), LEFT, 0, ROLL + 0.02));
  still(solid(put(new T.CylinderGeometry(0.26, 0.26, 2 * PAP.y1 + 1.3, 24), brass, LEFT, 0, ROLL)));
  for (const s of [-1, 1]) still(solid(put(new T.CylinderGeometry(ROLL + 0.22, ROLL + 0.22, 0.28, 48), brass, LEFT, s * (PAP.y1 + 0.16), ROLL + 0.02)));
  // ---- the street, over the slot the paper comes out of: grey asphalt between two kerbs, and the ground the houses stand on ----
  const asphalt = canvasMap(256, 512, (g, w, h) => {
    g.fillStyle = '#7f8285';
    g.fillRect(0, 0, w, h);
    let q = 41;
    for (let i = 0; i < 9000; i++) {
      q = (Math.imul(1664525, q) + 1013904223) >>> 0;
      g.fillStyle = q & 64 ? 'rgba(255,255,255,.07)' : 'rgba(20,24,28,.10)';
      g.fillRect(q % w, (q >>> 11) % h, 1.6, 1.6);
    }
  });
  const kerb = new T.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.85 }), yard = new T.MeshStandardMaterial({ color: 0xdcd3bf, roughness: 0.95 });
  solid(slab(WAY + 1.2, PAP.y0 - 0.2, x1 - 0.55, PAP.y1 + 0.2, 0.3, 0.25, yard, 0.08));
  solid(slab(WAY - 1.35, PAP.y0 - 0.2, WAY + 1.35, PAP.y1 + 0.2, 0.34, 0.12, kerb, 0.08));
  const road = still(put(new T.PlaneGeometry(2.28, PAP.y1 - PAP.y0 + 0.3), new T.MeshStandardMaterial({ map: asphalt, roughness: 0.95 }), WAY, 0, 0.515));
  road.receiveShadow = true;
  const slot = canvasMap(64, 8, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(70,56,40,0)');
    gr.addColorStop(1, 'rgba(70,56,40,.34)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  still(put(new T.PlaneGeometry(0.9, PAP.y1 - PAP.y0), new T.MeshBasicMaterial({ map: slot, transparent: true, depthWrite: false }), WAY - 1.8, 0, 0.07)).renderOrder = 3;
  const flat = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
  for (let k = 0; k <= 9; k++) still(put(new T.PlaneGeometry(k === 0 || k === 6 || k === 8 ? 0.95 : 0.45, k === 0 || k === 6 || k === 8 ? 0.12 : 0.07), flat('#ffffff'), WAY - 1.12 + (k === 0 || k === 6 || k === 8 ? 0.475 : 0.225), yOf(k / 10), 0.53)).renderOrder = 4;

  // ---- everything printed or drawn on the moving paper is cut off at the roll and at the slot ----
  const inv = { value: new T.Matrix4() };
  const cutX = { value: new T.Vector2(LEFT + 0.1, WAY - 1.3) };
  const cut = (mat) => {
    mat.onBeforeCompile = (s) => {
      s.uniforms.uInv = inv;
      s.uniforms.uCut = cutX;
      s.vertexShader = 'uniform mat4 uInv;\nvarying float vGx;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGx = (uInv * modelMatrix * vec4(position, 1.0)).x;');
      s.fragmentShader = 'uniform vec2 uCut;\nvarying float vGx;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n if (vGx < uCut.x || vGx > uCut.y) discard;');
    };
    mat.customProgramCacheKey = () => 'recorder-cut';
    return mat;
  };
  const moving = () => {
    const g = new T.Group();
    ground.add(g);
    return g;
  };
  // A polyline as one flat ribbon with round joints.
  function ribbon(parent, color, width, z) {
    const m = put(new T.BufferGeometry(), cut(flat(color)), 0, 0, z, parent);
    m.frustumCulled = false;
    still(m);
    m.renderOrder = 6;
    m.set = (pts) => {
      const v = [];
      const h = width / 2;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay);
        if (L < 1e-5) continue;
        const nx = (-(by - ay) / L) * h, ny = ((bx - ax) / L) * h;
        v.push(ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, bx + nx, by + ny, 0, ax - nx, ay - ny, 0, bx - nx, by - ny, 0);
      }
      for (const [x, y] of pts)
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5, b = ((k + 1) * Math.PI) / 5;
          v.push(x, y, 0, x + h * Math.cos(a), y + h * Math.sin(a), 0, x + h * Math.cos(b), y + h * Math.sin(b), 0);
        }
      m.geometry.dispose();
      m.geometry = new T.BufferGeometry();
      m.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      m.visible = v.length > 0;
    };
    m.visible = false;
    return m;
  }
  function dashes(parent, a, b, color = '#4aa3b5') {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.55));
    const v = [];
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], h = 0.035;
    for (let i = 0; i < n; i++) {
      const p = (i * L) / n, q = p + (L / n) * 0.6;
      const P = [a[0] + u[0] * p, a[1] + u[1] * p], Q = [a[0] + u[0] * q, a[1] + u[1] * q], N = [-u[1] * h, u[0] * h];
      v.push(P[0] + N[0], P[1] + N[1], 0, P[0] - N[0], P[1] - N[1], 0, Q[0] + N[0], Q[1] + N[1], 0, Q[0] + N[0], Q[1] + N[1], 0, P[0] - N[0], P[1] - N[1], 0, Q[0] - N[0], Q[1] - N[1], 0);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    const m = still(put(geo, cut(flat(color)), 0, 0, 0.065, parent));
    m.material.side = T.DoubleSide;
    m.renderOrder = 4;
    return m;
  }
  // Words lying on the paper or the plate; size = height of a character in cm; ax: −1 left, 0 centre, 1 right.
  function word(parent, str, { size = 1.1, color = INK, x = 0, y = 0, z = 0.08, ax = 0, italic = false, weight = 600, clip = true, halo = '' } = {}) {
    const px = 72, font = `${italic ? 'italic ' : ''}${weight} ${px}px ${italic ? '"Times New Roman"' : '"Times New Roman","Songti SC","STSong"'},serif`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const w = Math.ceil(probe.measureText(str).width + 28), h = 108;
    const map = canvasMap(w, h, (g) => {
      g.font = font;
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      if (halo) {
        g.strokeStyle = halo;
        g.lineWidth = 16;
        g.strokeText(str, 14, h / 2);
      }
      g.fillStyle = color;
      g.fillText(str, 14, h / 2);
    });
    const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
    const W = (w / px) * size, m = still(put(new T.PlaneGeometry(W, (h / px) * size), clip ? cut(mat) : mat, x - (ax * W) / 2, y, z, parent));
    m.renderOrder = 7;
    m.half = W / 2;
    return m;
  }
  // The y axis, printed on the paper: 0.6 and 0.8 km as on the street.
  function axis(parent, side = 1) {
    const g = new T.Group();
    parent.add(g);
    const v = still(put(new T.PlaneGeometry(0.11, yOf(0.95) - Y0 + 0.7), cut(flat(INK)), 0, (yOf(0.95) + Y0 - 0.7) / 2, 0.066, g));
    v.renderOrder = 5;
    const tri = new T.BufferGeometry();
    tri.setAttribute('position', new T.Float32BufferAttribute([-0.26, 0, 0, 0.26, 0, 0, 0, 0.75, 0], 3));
    still(put(tri, cut(flat(INK)), 0, yOf(0.95), 0.066, g));
    word(g, 'y/km', { x: 0.35 * side, y: yOf(0.95), ax: -side, size: 1.05, italic: true });
    for (const k of [0.6, 0.8]) word(g, String(k), { x: -0.35, y: yOf(k), ax: 1, size: 1.1 });
    word(g, 'O', { x: -0.35, y: Y0 - 0.75, ax: 1, size: 1.1, italic: true });
    return g;
  }
  // ---- the three places: small plaster models, each with its own roof ----
  const plaster = new T.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.85 }), glass = envFor(new T.MeshStandardMaterial({ color: 0x5f7f92, roughness: 0.25 }), 0.8);
  const tiles = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.75 });
  const places = [['李明家', 0], ['食堂', 0.6], ['图书馆', 0.8]].map(([name, km], i) => {
    const g = new T.Group();
    ground.add(g);
    g.position.set(WAY + 2.56, yOf(km) + 0.1, 0.4);
    g.scale.setScalar(0.92);
    const b = (w, d, h, x, y, z, mat = plaster) => still(solid(put(new T.BoxGeometry(w, d, h), mat, x, y, z + h / 2, g)));
    const gable = (w, d, h, z, mat, y = 0) => {
      const p = new T.Shape();
      p.moveTo(-d / 2, 0);
      p.lineTo(d / 2, 0);
      p.lineTo(0, h);
      const m = still(solid(put(new T.ExtrudeGeometry(p, { depth: w, bevelEnabled: false }), mat, -w / 2, y, z, g)));
      m.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      return m;
    };
    if (i === 0) {
      const red = tiles(0xbf5f41);
      b(2, 1.5, 1.05, 0, 0, 0);
      gable(2.4, 2, 0.85, 1.05, red);
      b(0.28, 0.28, 0.9, 0.6, 0.35, 1.2);
      b(0.42, 0.06, 0.72, -0.1, -0.76, 0, tiles(0x8a5a38));
      for (const x of [-0.68, 0.6]) b(0.4, 0.06, 0.36, x, -0.76, 0.42, glass);
    } else if (i === 1) {
      b(2.2, 1.5, 1.15, 0, 0, 0);
      b(2.4, 1.7, 0.16, 0, 0, 1.15, tiles(0xd49a35));
      b(1.7, 0.06, 0.5, 0, -0.76, 0.28, glass);
      for (let k = 0; k < 7; k++) {
        const a = b(0.3, 0.75, 0.05, -0.9 + k * 0.3, -1.05, 0.88, k % 2 ? plaster : tiles(0xd49a35));
        a.rotation.x = 0.35;
      }
      b(0.4, 0.4, 0.5, 0.6, 0.35, 1.31);
    } else {
      const slate = tiles(0x4f7391);
      b(2.4, 1.3, 1.35, 0, 0.2, 0);
      b(2.6, 1.9, 0.14, 0, 0, 1.35);
      gable(2.6, 1.9, 0.5, 1.49, slate);
      b(2.6, 0.7, 0.16, 0, -0.75, 0);
      for (const x of [-1, -0.35, 0.35, 1]) still(solid(put(new T.CylinderGeometry(0.11, 0.12, 1.2, 14).rotateX(Math.PI / 2), plaster, x, -0.72, 0.76, g)));
      b(0.5, 0.06, 0.8, 0, -0.46, 0.16, glass);
    }
    const lab = word(ground, name, { x: WAY + 4.02, y: yOf(km), ax: -1, size: 0.97, z: 0.52, clip: false, color: '#33291f', weight: 700 });
    return { name, km, g, lab };
  });
  // ---- 李明, the arm and the pen ----
  const ming = new T.Group();
  ground.add(ming);
  const cloth = new T.MeshStandardMaterial({ color: 0x1f6fb0, roughness: 0.7 }), dark = new T.MeshStandardMaterial({ color: 0x2b3444, roughness: 0.8 });
  const skin = new T.MeshStandardMaterial({ color: 0xf0c49a, roughness: 0.65 }), hair = new T.MeshStandardMaterial({ color: 0x2a211c, roughness: 0.8 }), bag = new T.MeshStandardMaterial({ color: 0xe0a02f, roughness: 0.7 });
  const man = new T.Group(); // he faces +y; the group turns round when he goes home
  man.scale.setScalar(1.3);
  ming.add(man);
  man.position.z = 0.52;
  const limb = (r, len, mat, x, z, parent = man) => {
    const joint = new T.Group();
    joint.position.set(x, 0, z);
    parent.add(joint);
    solid(put(new T.CapsuleGeometry(r, len, 6, 14).rotateX(Math.PI / 2), mat, 0, 0, -len / 2, joint));
    return joint;
  };
  const legs = [limb(0.2, 0.95, dark, -0.23, 1.2), limb(0.2, 0.95, dark, 0.23, 1.2)];
  const torso = new T.LatheGeometry([[0, 0], [0.4, 0], [0.45, 0.2], [0.46, 0.75], [0.4, 1.1], [0.16, 1.28], [0, 1.3]].map(([a, b]) => new T.Vector2(a, b)), 28);
  torso.rotateX(Math.PI / 2);
  torso.scale(1.12, 0.78, 1);
  solid(put(torso, cloth, 0, 0, 1.12, man));
  const arms = [limb(0.14, 0.8, cloth, -0.58, 2.2), limb(0.14, 0.8, cloth, 0.58, 2.2)];
  solid(put(new T.BoxGeometry(0.66, 0.34, 0.8), bag, 0, -0.48, 1.8, man));
  solid(put(new T.SphereGeometry(0.42, 28, 20), skin, 0, 0.03, 2.82, man));
  const cap = solid(put(new T.SphereGeometry(0.46, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, 0, -0.03, 2.87, man));
  cap.rotation.x = Math.PI / 2 + 0.28;
  let stride = 0, faces = 1, lastKm = 0;
  const mingPick = put(new T.BoxGeometry(4.2, 3.6, 2.6), new T.MeshBasicMaterial({ visible: false }), 0.3, 0.3, 1.4, ming);
  mingPick.userData.pick = true;
  const arm = still(solid(put(new T.BoxGeometry(1, 0.2, 0.14), brass, 0, 0, 1.3)));
  const pen = new T.Group();
  ground.add(pen);
  const tip = put(new T.ConeGeometry(0.19, 0.95, 20), new T.MeshStandardMaterial({ color: 0xc4265e, roughness: 0.4 }), 0, 0, 0.55, pen);
  tip.rotation.x = -Math.PI / 2;
  const shaft = solid(put(new T.CylinderGeometry(0.22, 0.22, 0.75, 28), brass, 0, 0, 1.38, pen));
  shaft.rotation.x = Math.PI / 2;
  const penPick = put(new T.BoxGeometry(4, 4, 1.6), new T.MeshBasicMaterial({ visible: false }), 0, 0, 0.9, pen);
  penPick.userData.pick = true;
  function pose(km, px) {
    ming.position.y = pen.position.y = arm.position.y = yOf(km);
    ming.position.x = WAY;
    pen.position.x = px;
    arm.scale.x = WAY - px;
    arm.position.x = (WAY + px) / 2;
    // A step for every bit of road; standing still, both feet together.
    const step = (km - lastKm) * YS;
    if (Math.abs(step) > 1e-5 && Math.abs(step) < 3) {
      stride += Math.abs(step) * 2.1;
      faces = Math.sign(step);
    } else stride = 0;
    lastKm = km;
    man.rotation.z = faces > 0 ? 0 : Math.PI;
    const a = 0.55 * Math.sin(stride);
    legs[0].rotation.x = a;
    legs[1].rotation.x = -a;
    arms[0].rotation.x = -a * 0.8;
    arms[1].rotation.x = a * 0.8;
  }
  const scroll = (cm) => {
    // The grid's heavy lines sit on whole tens of minutes counted from the pen's rest place.
    sheet.offset.x = (((LEFT - PEN + cm) / cell) % 1 + 1) % 1;
    rollMap.offset.x = -cm / (2 * Math.PI * ROLL);
    roll.rotation.y = 0;
  };
  // The frame the camera keeps in view.
  const box = still(new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, 1.2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })));
  box.position.set(cx, cy, 0);
  ground.add(box);
  return {
    ground, paper, moving, ribbon, dashes, word, axis, places, ming, mingPick, pen, penPick, pose, scroll, flat, put, cut, still,
    sync() {
      ground.updateWorldMatrix(true, false);
      inv.value.copy(ground.matrixWorld).invert();
    },
  };
}
