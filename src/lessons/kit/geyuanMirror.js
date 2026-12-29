// A Han white-bronze mirror on a lacquer stand, standing on the textbook page. The polished face
// is the circle (radius 1 in face units). Every math line is drawn on a glowing ink layer just
// above it; the compass, the vertex beads, the gold side wires and the centre pin are the things
// the student actually moves.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';

export const tilt = 0.62,
  tau = Math.PI * 2;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  white = '#f5eee0',
  red = '#fc6255';
const size = 0.112,
  surface = 0.03,
  inkZ = 0.085;

// A warm room with two paper windows: what the polished bronze and the lacquer reflect.
function room() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 256);
  [
    [0, '#2b211a'],
    [0.22, '#4a3828'],
    [0.42, '#8f7458'],
    [0.56, '#3a2c21'],
    [0.75, '#5c4630'],
    [1, '#1f1712'],
  ].forEach(([k, t]) => sky.addColorStop(k, t));
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 256);
  for (const x of [64, 300]) {
    g.fillStyle = '#fff6e6';
    g.fillRect(x, 70, 96, 64);
    g.strokeStyle = 'rgba(115,84,52,.6)';
    g.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(x + i * 24, 70);
      g.lineTo(x + i * 24, 134);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(x, 102);
    g.lineTo(x + 96, 102);
    g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function lattice(seed) {
  const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const n = 64,
    grid = Float32Array.from({ length: n * n }, rnd);
  return (x, y, s) => {
    const xx = x / s,
      yy = y / s,
      ix = Math.floor(xx),
      iy = Math.floor(yy),
      u = xx - ix,
      v = yy - iy;
    const at = (a, b) => grid[(a & 63) + n * (b & 63)];
    return (1 - v) * (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) + v * (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u);
  };
}
// Polished white bronze: fine concentric polishing, soft tarnish clouds, darker toward the lip.
function polish() {
  const noise = lattice(9137);
  return canvasMap(768, 768, (g, w, h) => {
    const img = g.createImageData(w, h),
      d = img.data;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = x - w / 2,
          dy = y - h / 2,
          r = Math.hypot(dx, dy) / (w / 2);
        const cloud = noise(x, y, 90) * 0.7 + noise(x + 40, y, 23) * 0.3;
        const tarnish = Math.max(0, cloud - 0.58) * 0.9 + Math.max(0, (r - 0.86) / 0.14) * 0.35;
        const v = 168 + 4 * Math.sin(r * 380 + 3 * noise(x, y, 40)) + (noise(x, y, 3) - 0.5) * 6 - r * 14;
        const i = 4 * (y * w + x);
        d[i] = v - tarnish * 22;
        d[i + 1] = v - 3 - tarnish * 16;
        d[i + 2] = v - 10 - tarnish * 26;
        d[i + 3] = 255;
      }
    g.putImageData(img, 0, 0);
  });
}
// The back of a Han TLV mirror: knob, a square, T-L-V marks and bands, laid out with compass and square.
function back() {
  return canvasMap(768, 768, (g, w) => {
    g.translate(w / 2, w / 2);
    const s = w / 2;
    g.fillStyle = '#5b4a33';
    g.fillRect(-s, -s, w, w);
    const ring = (r, col, lw) => {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      g.arc(0, 0, r * s, 0, tau);
      g.stroke();
    };
    const fill = g.createRadialGradient(0, 0, 0, 0, 0, s);
    fill.addColorStop(0, '#6f6a4a');
    fill.addColorStop(0.7, '#5d5a3f');
    fill.addColorStop(1, '#41422f');
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, s, 0, tau);
    g.fill();
    ring(0.97, '#8f8a5e', 10);
    ring(0.86, '#83805a', 4);
    for (let i = 0; i < 64; i++) {
      const a = (i * tau) / 64;
      g.strokeStyle = '#92905f';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(Math.cos(a) * 0.86 * s, Math.sin(a) * 0.86 * s);
      g.lineTo(Math.cos(a + 0.05) * 0.92 * s, Math.sin(a + 0.05) * 0.92 * s);
      g.stroke();
    }
    ring(0.72, '#7f7c55', 3);
    g.strokeStyle = '#9a9663';
    g.lineWidth = 7;
    g.strokeRect(-0.3 * s, -0.3 * s, 0.6 * s, 0.6 * s);
    for (let q = 0; q < 4; q++) {
      g.save();
      g.rotate((q * tau) / 4);
      g.beginPath();
      g.moveTo(-0.07 * s, -0.3 * s);
      g.lineTo(-0.07 * s, -0.38 * s);
      g.lineTo(0.07 * s, -0.38 * s);
      g.lineTo(0.07 * s, -0.3 * s);
      g.moveTo(0, -0.38 * s);
      g.lineTo(0, -0.44 * s);
      g.moveTo(0, -0.72 * s);
      g.lineTo(0, -0.62 * s);
      g.lineTo(0.08 * s, -0.62 * s);
      g.stroke();
      g.save();
      g.rotate(tau / 8);
      g.beginPath();
      g.moveTo(-0.06 * s, -0.72 * s);
      g.lineTo(0, -0.62 * s);
      g.lineTo(0.06 * s, -0.72 * s);
      g.stroke();
      g.fillStyle = '#a3a06b';
      g.beginPath();
      g.arc(0, -0.5 * s, 0.035 * s, 0, tau);
      g.fill();
      g.restore();
      g.restore();
    }
    const knob = g.createRadialGradient(-0.03 * s, -0.03 * s, 0, 0, 0, 0.13 * s);
    knob.addColorStop(0, '#b4ae78');
    knob.addColorStop(1, '#5e5a3c');
    g.fillStyle = knob;
    g.beginPath();
    g.arc(0, 0, 0.13 * s, 0, tau);
    g.fill();
  });
}

// The ink layer: luminous math lines with a dark keel, a coloured glow and a white core.
export function makeInk(face) {
  const c = document.createElement('canvas');
  c.width = c.height = 1400;
  const ctx = c.getContext('2d'),
    span = 2.7,
    scale = c.width / span;
  let reveal = 1,
    letters = [];
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(span, span),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.z = inkZ;
  plane.raycast = () => {};
  plane.userData.noFrame = true;
  face.add(plane);
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(scale, 0, 0, -scale, c.width / 2, c.height / 2);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.019) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.034, 0.028] : []);
    ctx.strokeStyle = 'rgba(16,13,10,.62)';
    ctx.lineWidth = weight + 0.014;
    ctx.stroke(path);
    ctx.shadowBlur = dashed ? 0 : 8;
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
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  function line(p, q, col = gold, dash = false, weight) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...(reveal < 1 ? lerp(p, q, reveal) : q));
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = blue, dash = false, weight = 0.015) {
    const path = new Path2D();
    path.arc(p[0], p[1], r, lo, lo + (hi - lo) * reveal, hi < lo);
    stroke(path, col, dash, weight);
  }
  // A closed polygon through the given points, drawn as one path so 192 sides stay one clean ring.
  function poly(pts, col = gold, weight = 0.019) {
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    path.closePath();
    stroke(path, col, false, weight);
  }
  // The thin moon-shaped gaps between the circle and the polygon (what is still lost).
  function gaps(pts, color) {
    ctx.save();
    const path = new Path2D();
    path.arc(0, 0, 1, 0, tau);
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    path.closePath();
    ctx.fillStyle = color;
    ctx.fill(path, 'evenodd');
    ctx.restore();
  }
  // One lit piece (a quadrilateral from O).
  function patch(pts, color) {
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    path.closePath();
    ctx.fillStyle = color;
    ctx.fill(path);
  }
  // A lens over the arc at angle a: the side of the n-gon and the arc above it, `times` as large.
  function lens(at, a, n, times, alpha = 1) {
    if (alpha <= 0) return;
    const R = 0.25,
      gap = (1 - Math.cos(Math.PI / n)) * times,
      place = [Math.cos(a), Math.sin(a)];
    ctx.save();
    ctx.globalAlpha = alpha;
    const away = [place[0] - at[0], place[1] - at[1]],
      far = Math.hypot(...away);
    line([at[0] + (away[0] / far) * R, at[1] + (away[1] / far) * R], [place[0] - (away[0] / far) * 0.035, place[1] - (away[1] / far) * 0.035], white, false, 0.006);
    const small = new Path2D();
    small.arc(place[0], place[1], 0.035, 0, tau);
    stroke(small, white, false, 0.008);
    const rim = new Path2D();
    rim.arc(at[0], at[1], R, 0, tau);
    ctx.save();
    ctx.clip(rim);
    ctx.fillStyle = '#2b251f';
    ctx.fillRect(at[0] - R, at[1] - R, 2 * R, 2 * R);
    ctx.translate(at[0], at[1] - gap / 2 + 0.03);
    // y is outward. The arc has radius `times`; the chord lies gap below its top.
    const arcY = (x) => gap - (x * x) / (2 * times);
    ctx.fillStyle = 'rgba(252,98,85,.75)';
    ctx.beginPath();
    ctx.moveTo(-R, 0);
    for (let i = 0; i <= 20; i++) ctx.lineTo(-R + (i * R) / 10, arcY(-R + (i * R) / 10));
    ctx.lineTo(R, 0);
    ctx.fill();
    ctx.lineWidth = 0.012;
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) ctx.lineTo(-R + (i * R) / 10, arcY(-R + (i * R) / 10));
    ctx.stroke();
    ctx.strokeStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-R, 0);
    ctx.lineTo(R, 0);
    ctx.stroke();
    ctx.restore();
    stroke(rim, '#d9a441', false, 0.02);
    ctx.restore();
    if (alpha > 0.6) label([at[0], at[1] - 0.13], '放大 ' + times + ' 倍', white, 0, 0, 34, false);
  }
  function dot(p, col = gold, r = 0.022) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, tau);
    ctx.shadowColor = col;
    ctx.shadowBlur = 8;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function burst(p, t, col = gold, s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * (0.045 + 0.15 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * (0.07 - 0.04 * t)) * Math.cos(a), p[1] + (r + s * (0.07 - 0.04 * t)) * Math.sin(a));
    }
    stroke(rays, col, false, 0.011 * s);
    ctx.restore();
  }
  // Letters and numbers wait for the end of the frame, so no flare or helper line covers them.
  function label(p, s, col = white, dx = 0, dy = 0, px = 40, italic = true) {
    letters.push([p, s, col, dx, dy, px, italic]);
  }
  const bigger = innerWidth < 760 ? 1.45 : 1;
  function letter([p, s, col, dx, dy, px, italic]) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    ctx.scale(1 / scale, -1 / scale);
    ctx.font = (italic ? 'italic ' : '') + '600 ' + px * bigger + 'px "Times New Roman",serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#231d17';
    ctx.strokeText(s, 0, 0);
    ctx.fillStyle = col;
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  return {
    ctx,
    clear,
    line,
    arc,
    poly,
    gaps,
    patch,
    lens,
    dot,
    burst,
    label,
    reveal: (f) => {
      reveal = f;
    },
    flush() {
      letters.forEach(letter);
      letters = [];
      tex.needsUpdate = true;
    },
  };
}

export function makeMirror(root) {
  const env = room();
  const metal = (color, roughness = 0.36, metalness = 0.72) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, envMap: env, envMapIntensity: 1.25 });
  const lacquer = new T.MeshStandardMaterial({ color: 0x18110d, roughness: 0.3, metalness: 0.05, envMap: env, envMapIntensity: 0.55 });
  const cinnabar = new T.MeshStandardMaterial({ color: 0x8e2b1b, roughness: 0.42, envMap: env, envMapIntensity: 0.35 });
  const rig = new T.Group();
  root.add(rig);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = rig) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  // Lacquer stand: a low black base with a cinnabar band, and a cradle that holds the mirror's lip.
  add(new RoundedBoxGeometry(0.352, 0.024, 0.15, 3, 0.008), lacquer, 0, 0.012, 0.0);
  add(new T.BoxGeometry(0.338, 0.004, 0.136), cinnabar, 0, 0.0245, 0.0);
  add(new RoundedBoxGeometry(0.328, 0.006, 0.124, 2, 0.003), lacquer, 0, 0.027, 0.0);
  for (const x of [-0.072, 0.072]) {
    const post = add(new T.CylinderGeometry(0.006, 0.008, 0.07, 16), lacquer, x, 0.064, 0.044);
    post.rotation.x = 0.23;
    add(new T.SphereGeometry(0.009, 16, 10), metal(0xb08a52), x, 0.1, 0.054);
  }
  const strut = add(new T.CylinderGeometry(0.005, 0.007, 0.152, 12), lacquer, 0, 0.1, -0.029);
  strut.rotation.x = 0.42;

  // The mirror. Face units: radius 1, the polished face at z = surface, the ink just above it.
  const face = new T.Group();
  rig.add(face);
  face.position.set(0, 0.171, 0.004);
  face.rotation.x = -tilt;
  face.scale.setScalar(size);
  const faceMat = new T.MeshStandardMaterial({
    map: polish(),
    color: 0x9a9384,
    roughness: 0.2,
    metalness: 0.95,
    envMap: env,
    envMapIntensity: 1.35,
    emissive: 0xffc56a,
    emissiveIntensity: 0,
  });
  const backMat = new T.MeshStandardMaterial({ map: back(), roughness: 0.55, metalness: 0.55, envMap: env, envMapIntensity: 0.7 });
  const disc = new T.CylinderGeometry(1, 1, 2 * surface, 160);
  disc.rotateX(Math.PI / 2);
  const body = add(disc, [metal(0x6d5a3c, 0.45, 0.7), faceMat, backMat], 0, 0, 0, face);
  body.userData.noFrame = true;
  const lip = add(new T.TorusGeometry(1.0, 0.045, 14, 180), metal(0x8a7550, 0.32, 0.8), 0, 0, 0, face);
  lip.scale.z = 0.9;
  const knob = add(new T.SphereGeometry(0.16, 24, 14), backMat, 0, 0, -surface, face);
  knob.scale.z = 0.55;

  // The compass (规): two tapered bronze legs from a hinge with a small handle.
  const bronze = metal(0xa98356, 0.33, 0.78);
  const compass = new T.Group();
  face.add(compass);
  const leg = () => {
    const m = add(new T.CylinderGeometry(0.034, 0.012, 1, 12), bronze, 0, 0, 0, compass);
    m.geometry.translate(0, 0.5, 0);
    return m;
  };
  const legs = [leg(), leg()];
  const hinge = add(new T.CylinderGeometry(0.075, 0.075, 0.06, 24), bronze, 0, 0, 0, compass);
  const grip = add(new T.CylinderGeometry(0.022, 0.03, 0.22, 12), metal(0x5d4126, 0.5, 0.3), 0, 0, 0, compass);
  const needle = add(new T.ConeGeometry(0.02, 0.07, 10), metal(0xd8d2c0, 0.25, 0.9), 0, 0, 0, compass);
  const up = new T.Vector3(0, 1, 0);
  function posture(p, q, height = 0.46) {
    // The hinge leans toward the mirror's centre, so the compass never hangs off the rim.
    let side = [p[1] - q[1], q[0] - p[0]];
    if (side[0] * -(p[0] + q[0]) + side[1] * -(p[1] + q[1]) < 0) side = [-side[0], -side[1]];
    const len = Math.hypot(...side) || 1,
      lean = 0.3 / len;
    const mid = new T.Vector3((p[0] + q[0]) / 2 + side[0] * lean, (p[1] + q[1]) / 2 + side[1] * lean, surface + height);
    [p, q].forEach((f, i) => {
      const foot = new T.Vector3(f[0], f[1], surface + 0.01);
      const d = mid.clone().sub(foot);
      legs[i].position.copy(foot);
      legs[i].scale.set(1, d.length(), 1);
      legs[i].quaternion.setFromUnitVectors(up, d.normalize());
    });
    hinge.position.copy(mid);
    hinge.quaternion.setFromUnitVectors(up, new T.Vector3(q[1] - p[1], p[0] - q[0], 0).normalize());
    grip.position.set(mid.x, mid.y, mid.z + 0.13);
    grip.quaternion.identity();
    grip.rotation.x = Math.PI / 2;
    needle.position.set(p[0], p[1], surface + 0.035);
    needle.rotation.set(-Math.PI / 2, 0, 0);
    compass.visible = true;
  }

  // Six brass beads at the vertices and six gold inlay wires on the sides (错金): the hexagon in hand.
  const brass = metal(0xd9b46a, 0.28, 0.85),
    goldWire = metal(0xe2b04a, 0.25, 0.9);
  const beads = new T.Group(),
    wires = new T.Group();
  face.add(beads, wires);
  for (let i = 0; i < 6; i++) {
    const b = add(new T.SphereGeometry(0.05, 18, 12), brass, 0, 0, 0, beads);
    b.scale.z = 0.6;
    const w = add(new T.CylinderGeometry(0.02, 0.02, 1, 10), goldWire, 0, 0, 0, wires);
    w.geometry.translate(0, 0.5, 0);
  }
  function hexagon(points, turn = 0) {
    beads.children.forEach((b, i) => {
      const a = Math.atan2(points[i][1], points[i][0]) + turn,
        r = Math.hypot(...points[i]);
      b.position.set(r * Math.cos(a), r * Math.sin(a), surface + 0.012);
    });
  }
  function sides(segments) {
    wires.children.forEach((w, i) => {
      const [p, q] = segments[i],
        d = new T.Vector3(q[0] - p[0], q[1] - p[1], 0);
      w.position.set(p[0], p[1], surface + 0.016);
      w.scale.set(1, d.length(), 1);
      w.quaternion.setFromUnitVectors(up, d.normalize());
    });
  }
  // The centre pin O: the cut always starts here.
  const pin = add(new T.SphereGeometry(0.07, 20, 12), metal(0xc49a5a, 0.3, 0.85), 0, 0, surface + 0.01, face);
  pin.scale.z = 0.5;

  // The plaque below the mirror carries the one line the scene is asking right now.
  const plate = add(new T.PlaneGeometry(0.345, 0.0345), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), 0, 0.0452, 0.0688);
  plate.rotation.x = -0.8;
  const backing = add(new T.BoxGeometry(0.351, 0.0388, 0.004), lacquer, 0, 0.043, 0.0665);
  backing.rotation.x = -0.8;
  // “finding|what to do next”: two rows; without the bar, one.
  function engrave(text) {
    const tex = canvasMap(1600, 160, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#3a2a20');
      bg.addColorStop(0.1, '#1d1612');
      bg.addColorStop(0.9, '#1a1411');
      bg.addColorStop(1, '#5a3b24');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8e2b1b';
      g.lineWidth = 4;
      g.strokeRect(10, 10, w - 20, h - 20);
      const [big, small] = text.split('|');
      if (!small) return drawCaption(g, big, w, h, { size: 60, two: 54, margin: 120, color: '#f3e3c4' });
      const row = (line, y, size, color) => {
        g.save();
        g.translate(0, y - h / 2);
        drawCaption(g, line, w, h, { size, two: size, margin: 40, oneRow: true, color });
        g.restore();
      };
      row(big, 54, 56, '#ffe3a6');
      row(small, 113, 46, '#efe2cb');
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }
  rig.traverse((o) => {
    if (o.isMesh) o.userData.noFrame = true;
  });
  return {
    face,
    compass,
    beads,
    wires,
    pin,
    posture,
    hexagon,
    sides,
    engrave,
    glow(v) {
      faceMat.emissiveIntensity = v;
    },
    dispose() {
      env.dispose();
    },
  };
}
