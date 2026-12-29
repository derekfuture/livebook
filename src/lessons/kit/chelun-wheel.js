// Wheel coordinates: the working circle is the middle of the wooden rim, radius one.
// The wheel, its drawing and its drag plane share the same inclination.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import elmURL from '../data/tex/chelun-elm.jpg';

export const rad = Math.PI / 180;
export const polar = (a, r = 1) => new T.Vector3(r * Math.cos(a * rad), r * Math.sin(a * rad), 0);
export const chord = (angle, radius = 1) => 2 * radius * Math.sin((angle * rad) / 2);
export const central = (length, radius = 1) => (2 * Math.asin(Math.min(1, length / (2 * radius)))) / rad;
export const pitch = 360 / 30;
export const HUB = chord(pitch) / chord(360 / 5);
export const ELEV = 33,
  FACE = 0.193;
const vec = (x, y, z) => new T.Vector3(x, y, z);
const group = (parent) => {
  const g = new T.Group();
  parent.add(g);
  return g;
};
function mesh(parent, geo, mat) {
  const o = new T.Mesh(geo, mat);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
function merged(geometries) {
  const mixed = geometries.some((part) => !part.index) && geometries.some((part) => part.index);
  const parts = mixed ? geometries.map((part) => (part.index ? part.toNonIndexed() : part)) : geometries;
  const g = mergeGeometries(parts);
  if (mixed)
    parts.forEach((part, i) => {
      if (part !== geometries[i]) part.dispose();
    });
  geometries.forEach((part) => part.dispose());
  return g;
}
// A profiled felloe. U follows the bent grain along the circumference;
// V runs around the section, so the grain continues over the bevels.
function turning(section, start, span, divisions, offset = 0, scarf = 0) {
  const pos = [],
    uv = [],
    indices = [];
  const n = section.length;
  const distances = [0];
  for (let k = 1; k < n; k++) {
    const [r, z] = section[k];
    distances.push(distances[k - 1] + Math.hypot(r - section[k - 1][0], z - section[k - 1][1]));
  }
  for (let i = 0; i <= divisions; i++) {
    const a = (start + (span * i) / divisions) * rad;
    for (let k = 0; k < n; k++) {
      const [r, z] = section[k];
      const cut = a + scarf * (r - 1);
      pos.push(r * Math.cos(cut), r * Math.sin(cut), z);
      uv.push(offset + i / divisions, offset * 1.7 + distances[k]);
      if (i && k) {
        const j = i * n + k;
        indices.push(j - n - 1, j - n, j, j - n - 1, j, j - 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
function rimProfile(lo, hi, z, bevel) {
  return [
    [lo, -z + bevel],
    [lo + bevel, -z],
    [hi - bevel, -z],
    [hi, -z + bevel],
    [hi, z - bevel],
    [hi - bevel, z],
    [lo + bevel, z],
    [lo, z - bevel],
    [lo, -z + bevel],
  ].reverse();
}
const lathe = (profile, n = 48) =>
  new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    n,
  );
function beam(a, b, w, d) {
  const g = new RoundedBoxGeometry(w, a.distanceTo(b), d, 2, 0.009);
  const { position, uv, normal } = g.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const end = Math.abs(normal.getY(i)) > 0.8;
    uv.setXY(i, (end ? x : y) * 1.7 + a.y, (end || Math.abs(normal.getX(i)) > 0.6 ? z : x) * 1.7 + a.x);
  }
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0, 1, 0), b.clone().sub(a).normalize()));
  const mid = a.clone().lerp(b, 0.5);
  return g.translate(mid.x, mid.y, mid.z);
}
function windowReflection() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d'),
    sky = g.createLinearGradient(0, 0, 0, 128);
  for (const [k, tone] of [
    [0, '#ffefd8'],
    [0.29, '#dac8ae'],
    [0.48, '#513a29'],
    [0.56, '#211e1c'],
    [0.77, '#a48153'],
    [1, '#493421'],
  ])
    sky.addColorStop(k, tone);
  g.fillStyle = sky;
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#fffbec';
  for (const x of [12, 29, 46, 137, 149, 208]) g.fillRect(x, 19, 12, 42);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function hammeredBronze() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    pixels = g.createImageData(128, 128);
  let seed = 381756;
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 128; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const pore = seed / 4294967296;
      const patina =
        0.5 + 0.25 * Math.cos(((x + y) * Math.PI) / 32) + 0.25 * Math.sin(((2 * x - y) * Math.PI) / 16);
      const shade = 243 - 24 * patina - 15 * pore - (pore < 0.027 ? 38 : 0);
      const i = (y * 128 + x) * 4;
      pixels.data.set([shade - 12 * patina, shade, shade + 4 * patina, 255], i);
    }
  g.putImageData(pixels, 0, 0);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  return texture;
}
export function buildWheel() {
  const root = new T.Group(),
    frame = group(root),
    wheel = group(frame);
  frame.rotation.x = -ELEV * rad;
  frame.position.set(0, 1.035, -0.15);
  // A broad, grazing window light gives the timber a light side and a dark side.
  // Constant falloff keeps the light stable while the page opens at book scale.
  const windowLight = new T.SpotLight(0xffedd6, 2.15, 0, 0.44, 0.91, 0);
  windowLight.position.set(-2.5, 2.01, 1.56);
  windowLight.target.position.set(-0.49, 1.73, -0.3);
  root.add(windowLight, windowLight.target);
  const map = new T.TextureLoader().load(elmURL);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const env = windowReflection();
  const metal = (color, roughness = 0.29) =>
    new T.MeshStandardMaterial({
      color,
      metalness: 0.78,
      roughness,
      envMap: env,
      envMapIntensity: 1.38,
      side: T.DoubleSide,
    });
  const wood = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.0015,
    envMap: env,
    envMapIntensity: 0.19,
    color: 0xe5eee5,
    roughness: 0.78,
    side: T.DoubleSide,
  });
  const endWood = wood.clone();
  endWood.color.setHex(0xc5bfab);
  const bronze = metal(0xb18660),
    lip = metal(0xd4a767, 0.25),
    iron = metal(0xc4d2d8, 0.25),
    dark = metal(0x665142);
  bronze.map = hammeredBronze();
  bronze.roughnessMap = bronze.map;
  const felloes = [],
    straps = [],
    edges = [],
    pins = [];
  // The measuring circle runs through the middle of the six bent timbers.
  // Each has its own grain offset and stain, in a single draw with vertex colours.
  const felloeSection = [
    [0.952, -0.09],
    [0.957, -0.1],
    [1.042, -0.1],
    [1.05, -0.091],
    [1.05, 0.077],
    [1.048, 0.086],
    [1.044, 0.093],
    [1.04, 0.096],
    [1.036, 0.096],
    [1.034, 0.093],
    [1.031, 0.096],
    [1.026, 0.098],
    [0.968, 0.098],
    [0.962, 0.095],
    [0.958, 0.091],
    [0.954, 0.085],
    [0.952, 0.077],
    [0.952, -0.09],
  ].reverse();
  const stains = [0xeddbbe, 0xf8ebcc, 0xe6cdb0, 0xf7dfbd, 0xe3c7a2, 0xf4e1c6];
  for (let i = 0; i < 6; i++) {
    const a = 6 + i * 60;
    const piece = turning(felloeSection, a + 0.12, 59.76, 48, i * 0.27, 1.35);
    const tint = new T.Color(stains[i]),
      colors = [];
    for (let j = 0; j < piece.attributes.position.count; j++) {
      const [r, z] = felloeSection[j % felloeSection.length];
      const shade = r < 0.958 || z < 0 ? 0.73 : 1;
      colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
    piece.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    felloes.push(piece);
    const band = turning(rimProfile(0.948, 1.054, 0.103, 0.005), a - 1.75, 3.5, 12);
    const face = band.attributes.position;
    for (let j = 0; j < face.count; j++) {
      const z = face.getZ(j);
      const u = band.attributes.uv.getX(j);
      face.setZ(j, z + Math.sign(z) * 0.003 * Math.sin(Math.PI * u));
    }
    band.computeVertexNormals();
    straps.push(band);
    for (const sign of [-1, 1]) {
      edges.push(turning(rimProfile(0.947, 1.055, 0.104, 0.004), a + sign * 1.57 - 0.074, 0.148, 2));
      const pt = polar(a, 1 + sign * 0.03);
      pins.push(new T.SphereGeometry(0.0095, 12, 8).scale(1, 1, 0.62).translate(pt.x, pt.y, 0.106));
    }
  }
  const rimWood = wood.clone();
  rimWood.vertexColors = true;
  mesh(wheel, merged(felloes), rimWood);
  // The bulge is behind the measuring lip. Its front arris still has radius
  // HUB, so the unchanged compass opening on that lip makes exactly five steps.
  const hubSection = [
    [0.001, -0.18],
    [0.115, -0.18],
    [0.17, -0.138],
    [0.193, -0.08],
    [0.208, -0.023],
    [0.21, 0.035],
    [0.207, 0.058],
    [0.2, 0.07],
    [0.196, 0.071],
    [0.193, 0.081],
    [0.197, 0.088],
    [0.195, 0.097],
    [HUB, 0.113],
    [HUB, 0.123],
    [0.174, 0.13],
    [0.168, 0.134],
    [0.165, 0.131],
    [0.16, 0.135],
    [0.154, 0.137],
    [0.15, 0.143],
    [0.144, 0.146],
    [0.137, 0.146],
    [0.133, 0.14],
    [0.128, 0.147],
    [0.114, 0.151],
    [0.099, 0.157],
    [0.001, 0.157],
  ].reverse();
  mesh(wheel, turning(hubSection, 0, 360, 96), endWood.clone());
  straps.push(turning(rimProfile(0.197, 0.202, 0.012, 0.003), 0, 360, 96).translate(0, 0, 0.079));
  straps.push(turning(rimProfile(0.076, 0.106, 0.005, 0.003), 0, 360, 72).translate(0, 0, 0.156));
  edges.push(
    turning(
      [
        [0.086, 0.156],
        [0.084, 0.166],
        [0.075, 0.176],
        [0.059, 0.183],
        [0.039, 0.19],
        [0.017, 0.192],
        [0.009, 0.19],
        [0.003, 0.186],
      ].reverse(),
      0,
      360,
      64,
    ),
  );
  const copper = bronze.clone();
  copper.color.setHex(0xbe815c);
  mesh(wheel, merged(straps), copper);
  mesh(wheel, merged(edges), lip.clone());
  mesh(wheel, merged(pins), bronze.clone());

  // The saddle tops are tangent to the tread. Both trestles stand on the page,
  // with the space between them clear all the way to the free axle.
  const supports = [],
    pegs = [];
  for (const side of [-1, 1]) {
    const tilt = side * 39 * rad;
    const contact = polar(-90 + side * 39, 1.054 + 0.04)
      .applyQuaternion(frame.quaternion)
      .add(frame.position);
    const top = beam(vec(0, -0.115, 0), vec(0, 0.115, 0), 0.08, 0.24)
      .rotateZ(tilt - Math.PI / 2)
      .applyQuaternion(frame.quaternion)
      .translate(contact.x, contact.y, contact.z);
    supports.push(top);
    for (const end of [-1, 1]) {
      const x = contact.x,
        z = contact.z;
      const bottom = vec(x + end * side * 0.085, 0.026, z + end * 0.17);
      const shoulder = vec(x, contact.y - 0.015 + end * 0.046, z + end * 0.082);
      supports.push(beam(bottom.clone().add(vec(0, 0.016, 0)), shoulder, 0.116, 0.094));
      supports.push(
        beam(bottom.clone().add(vec(-0.079, 0, 0)), bottom.clone().add(vec(0.079, 0, 0)), 0.049, 0.133),
      );
      pegs.push(
        new T.CylinderGeometry(0.013, 0.013, 0.012, 14)
          .rotateX(Math.PI / 2)
          .translate(shoulder.x, shoulder.y - 0.027, shoulder.z + 0.048),
      );
    }
    supports.push(
      beam(
        vec(contact.x - side * 0.056, 0.094, contact.z - 0.155),
        vec(contact.x + side * 0.056, 0.094, contact.z + 0.155),
        0.067,
        0.045,
      ),
    );
  }
  mesh(root, merged(supports), endWood);
  mesh(root, merged(pegs), dark.clone());

  // A freshly planed board leans in front of the wheel, and the sentence of the moment is written on it in ink.
  const stand = group(root),
    slate = group(stand),
    BW = 3.2,
    BH = 0.4;
  slate.position.set(0, 0.185, 1.28);
  slate.rotation.x = -ELEV * rad;
  const planed = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, envMap: env, envMapIntensity: 0.12 });
  const edgeOf = new T.MeshStandardMaterial({ color: 0xc79a62, roughness: 0.8 });
  mesh(slate, new RoundedBoxGeometry(BW, BH, 0.056, 2, 0.012), edgeOf);
  const face = mesh(slate, new T.PlaneGeometry(BW - 0.016, BH - 0.016), planed);
  face.position.z = 0.0287;
  face.castShadow = false;
  mesh(
    stand,
    merged([-1.12, 1.12].map((x) => beam(vec(x, 0.02, 1.02), vec(x, 0.27, 1.17), 0.07, 0.06))),
    endWood,
  );
  // On a phone the panel right under the wheel already says it, large.
  const said = innerWidth < 760;
  stand.visible = !said;
  if (said) stand.traverse((o) => (o.userData.noFrame = true));
  const PX = 2200,
    PY = Math.round((PX * (BH - 0.016)) / (BW - 0.016)),
    bare = document.createElement('canvas');
  bare.width = PX;
  bare.height = PY;
  {
    const g = bare.getContext('2d');
    g.fillStyle = '#ecd6aa';
    g.fillRect(0, 0, PX, PY);
    let seed = 20471;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 190; i++) {
      const y = r() * PY,
        bow = (r() - 0.5) * 16;
      g.strokeStyle = r() > 0.4 ? `rgba(158,108,54,${0.05 + 0.13 * r()})` : `rgba(255,246,218,${0.1 + 0.2 * r()})`;
      g.lineWidth = 0.8 + 2.4 * r();
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(PX * 0.3, y + bow, PX * 0.7, y - bow, PX, y + bow * 0.4);
      g.stroke();
    }
  }
  function write(big, small = '') {
    if (said) return;
    const c = document.createElement('canvas');
    c.width = PX;
    c.height = PY;
    const g = c.getContext('2d');
    g.drawImage(bare, 0, 0);
    g.textBaseline = 'middle';
    // An arc is written as in the textbook: its two letters under a small cap.
    const bits = (t) => t.split(/(弧 A′B′|弧 AB)/).filter(Boolean).map((q) => (q.startsWith('弧 ') ? { arc: q.slice(2) } : { t: q }));
    const set = (px) => (g.font = `600 ${px}px "Times New Roman","Songti SC","STSong",serif`);
    const wide = (list) => list.reduce((n, q) => n + g.measureText(q.arc || q.t).width, 0);
    function row(t, y, px, color) {
      const list = bits(t);
      set(px);
      const room = PX - 150,
        w = wide(list);
      if (w > room) set((px = Math.floor((px * room) / w)));
      let x = (PX - wide(list)) / 2;
      g.fillStyle = g.strokeStyle = color;
      for (const q of list) {
        const n = g.measureText(q.arc || q.t).width;
        g.fillText(q.arc || q.t, x, y);
        if (q.arc) {
          g.lineWidth = px * 0.045;
          g.beginPath();
          g.ellipse(x + n / 2, y - px * 0.42, n * 0.46, px * 0.15, 0, Math.PI * 1.06, Math.PI * 1.94);
          g.stroke();
        }
        x += n;
      }
    }
    if (small) {
      row(big, PY * 0.33, 78, '#2c1a0d');
      row(small, PY * 0.71, 62, '#7a3f16');
    } else {
      set(78);
      const w = wide(bits(big));
      if (w <= (PX - 150) * 1.12) row(big, PY * 0.51, 78, '#2c1a0d');
      else {
        // A long sentence of the textbook takes two rows, broken after a stop near its middle.
        const stops = [...big].map((q, i) => (/[，。；：]/.test(q) && i < big.length - 1 ? i + 1 : 0)).filter(Boolean),
          cut = stops.sort((a, b) => Math.abs(a - big.length / 2) - Math.abs(b - big.length / 2))[0] || Math.ceil(big.length / 2);
        row(big.slice(0, cut), PY * 0.32, 72, '#2c1a0d');
        row(big.slice(cut), PY * 0.7, 72, '#2c1a0d');
      }
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    planed.map?.dispose();
    planed.map = t;
    planed.needsUpdate = true;
  }

  // Batch the stock separately so only fitted staves turn and breathe with the wheel.
  const stave = lathe(
    [
      [0.001, -0.405],
      [0.014, -0.405],
      [0.015, -0.365],
      [0.025, -0.36],
      [0.029, -0.347],
      [0.028, -0.332],
      [0.024, -0.323],
      [0.026, -0.315],
      [0.025, -0.292],
      [0.021, -0.22],
      [0.0195, -0.01],
      [0.0158, 0.27],
      [0.0145, 0.372],
      [0.012, 0.381],
      [0.0075, 0.383],
      [0.0075, 0.418],
      [0.001, 0.418],
    ],
    16,
  );
  const { uv, position } = stave.attributes;
  const grainShade = [];
  for (let i = 0; i < uv.count; i++) {
    const y = position.getY(i);
    uv.setXY(i, y + 0.5, 0.32 + uv.getX(i) * 0.15);
    // Shade the turned shoulders where the wood enters a socket.
    const shade = y < -0.345 || y > 0.381 ? 0.55 : y < -0.32 ? 0.77 : 1;
    grainShade.push(shade, shade, shade);
  }
  stave.setAttribute('color', new T.Float32BufferAttribute(grainShade, 3));
  const spokeWood = wood.clone();
  spokeWood.vertexColors = true;
  spokeWood.bumpScale = 0.00055;
  spokeWood.roughness = 0.69;
  const makeStaves = (parent, material) => {
    const batch = new T.InstancedMesh(stave, material, 30);
    batch.castShadow = batch.receiveShadow = true;
    batch.frustumCulled = false;
    parent.add(batch);
    return batch;
  };
  const spokes = makeStaves(wheel, spokeWood);
  const stockSpokes = makeStaves(root, spokeWood.clone());
  const shades = [];
  const loose = [],
    home = [],
    qUp = vec(0, 1, 0),
    transform = new T.Object3D();
  const initial = [29];
  frame.updateMatrixWorld(true);
  let stock = 0;
  for (let i = 0; i < 30; i++) {
    const point = polar(i * 12, 0.565);
    home[i] = { p: point, q: new T.Quaternion().setFromAxisAngle(vec(0, 0, 1), (i * 12 - 90) * rad) };
    if (!initial.includes(i)) {
      const j = stock++;
      // The loose staves nest in two staggered ranks; both rows show their tenons.
      const upper = Math.floor(j / 15);
      const across = ((j % 15) - 7 + 0.5 * upper) * 0.065;
      const stagger = upper * 0.13 + ((j * 7) % 5) * 0.004;
      const p = vec(
        -1.3 + 0.85 * across + 0.53 * stagger,
        0.029 + 0.039 * upper,
        0.35 + 0.53 * across - 0.85 * stagger,
      );
      const dir = vec(-0.53, -0.028, 0.85).normalize();
      loose[i] = { p, q: new T.Quaternion().setFromUnitVectors(qUp, dir) };
    }
    shades.push(
      new T.Color().setRGB(
        0.75 + (0.18 * ((i * 7) % 11)) / 10,
        0.72 + (0.19 * ((i * 7) % 11)) / 10,
        0.68 + (0.2 * ((i * 7) % 11)) / 10,
      ),
    );
  }
  const tint = new T.Color(),
    dest = vec(0, 0, 0);
  function placeSpokes(progress, rotation, chase) {
    let fitted = 0,
      moving = 0;
    for (let i = 0; i < 30; i++) {
      const k = progress[i];
      if (k === 1) {
        transform.position.copy(home[i].p);
        transform.quaternion.copy(home[i].q);
        transform.updateMatrix();
        spokes.setMatrixAt(fitted, transform.matrix);
        tint.copy(shades[i]);
        if (chase != null) {
          const age = chase - ((i + 1) % 30);
          if (age >= 0 && age < 6) tint.addScalar(2.8 * (1 - age / 6));
        }
        spokes.setColorAt(fitted++, tint);
      } else {
        const from = loose[i];
        dest.copy(home[i].p).applyQuaternion(frame.quaternion).add(frame.position);
        transform.position.lerpVectors(from.p, dest, k);
        transform.position.y += Math.sin(k * Math.PI) * 0.34;
        transform.position.z += Math.sin(k * Math.PI) * 0.16;
        transform.quaternion.copy(from.q).slerp(home[i].q.clone().premultiply(frame.quaternion), k);
        transform.updateMatrix();
        stockSpokes.setMatrixAt(moving, transform.matrix);
        stockSpokes.setColorAt(moving++, shades[i]);
      }
    }
    spokes.count = fitted;
    stockSpokes.count = moving;
    for (const batch of [spokes, stockSpokes]) {
      batch.instanceMatrix.needsUpdate = batch.instanceColor.needsUpdate = true;
      batch.computeBoundingSphere();
      batch.computeBoundingBox();
    }
    wheel.rotation.z = rotation * rad;
  }
  const divider = group(frame);
  const tips = [];
  const legs = [],
    length = 0.885;
  for (let i = 0; i < 2; i++) {
    const leg = group(divider);
    // Oval, bevelled sections roll the window reflection around each forged leg.
    const blade = lathe(
      [
        [0.012, -length * 0.77],
        [0.014, -length * 0.72],
        [0.016, -length * 0.52],
        [0.019, -length * 0.3],
        [0.022, -0.12],
        [0.032, -0.062],
        [0.042, -0.029],
        [0.042, -0.012],
        [0.032, 0.014],
      ],
      12,
    ).scale(1, 1, 0.64);
    mesh(leg, blade, bronze);
    const tip = mesh(
      leg,
      lathe(
        [
          [0.001, -length],
          [0.012, -length * 0.91],
          [0.016, -length * 0.77],
          [0.015, -length * 0.74],
        ],
        12,
      ),
      iron.clone(),
    );
    // Grow the steel point sideways and towards its foot from the ferrule.
    tip.geometry.translate(0, length * 0.77, 0);
    tip.position.y = -length * 0.77;
    tips.push(tip);
    // Folded steel runs down the brass leg into a faceted steel point.
    const spine = lathe(
      [
        [0.001, -length * 0.79],
        [0.005, -length * 0.6],
        [0.008, -0.13],
        [0.006, -0.072],
      ],
      8,
    );
    mesh(leg, spine.translate(0, 0, 0.012), lip);
    mesh(leg, new T.CylinderGeometry(0.021, 0.016, 0.028, 12).translate(0, -length * 0.77, 0.003), dark);
    legs.push(leg);
  }
  const hinge = group(divider);
  function button(r, depth, z, mat, n = 36) {
    return mesh(
      hinge,
      new T.CylinderGeometry(r, r * 0.96, depth, n).rotateX(Math.PI / 2).translate(0, 0, z),
      mat,
    );
  }
  mesh(
    hinge,
    merged([
      new T.TorusGeometry(0.031, 0.0065, 10, 40).translate(0, 0.105, 0.015),
      new T.CylinderGeometry(0.014, 0.02, 0.036, 16).translate(0, 0.067, 0.015),
    ]),
    lip,
  );
  button(0.059, 0.039, 0.008, bronze);
  button(0.049, 0.012, 0.034, lip);
  button(0.036, 0.019, 0.048, dark);
  button(0.034, 0.027, 0.063, bronze, 28);
  const knurl = [];
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11;
    knurl.push(
      new T.BoxGeometry(0.0035, 0.006, 0.024)
        .rotateZ(a)
        .translate(0.033 * Math.cos(a), 0.033 * Math.sin(a), 0.063),
    );
  }
  mesh(hinge, merged(knurl), lip);
  mesh(hinge, new T.SphereGeometry(0.029, 32, 16).scale(1, 1, 0.46).translate(0, 0, 0.077), lip);
  mesh(hinge, new T.BoxGeometry(0.022, 0.003, 0.002).rotateZ(-0.38).translate(0, 0, 0.09), dark);
  for (const mat of [bronze, lip, dark]) {
    const parts = hinge.children.filter((part) => part.material === mat);
    hinge.remove(...parts);
    mesh(hinge, merged(parts.map((part) => part.geometry)), mat);
  }
  // Both rigid legs have the same length. Their common hinge lies on the
  // perpendicular bisector. Raising the hinge lets the free foot clear the rim.
  const tipPlane = FACE + 0.016;
  const parked = [vec(0.66, 0.028, 0.77), vec(1.46, 0.028, 0.17)].map((point) => {
    point.sub(frame.position).applyQuaternion(frame.quaternion.clone().invert());
    point.z -= tipPlane;
    return point;
  });
  const foot = [vec(0, 0, 0), vec(0, 0, 0)];
  function setFeet(a, b, lift = 0) {
    foot[0].copy(a);
    foot[1].copy(b);
    const mid = a.clone().lerp(b, 0.5),
      delta = b.clone().sub(a),
      d = delta.length();
    const left = vec(-delta.y, delta.x, 0).normalize();
    const inward = mid.lengthSq() > 0.01 ? mid.clone().negate().normalize() : vec(0, 1, 0);
    inward.lerp(vec(0, 1, 0), T.MathUtils.smoothstep(-mid.y, 0.62, 0.98)).normalize();
    // Stand the hinge outside the small measuring circle so the five cuts stay visible.
    const rimWeight = T.MathUtils.smoothstep(Math.max(a.length(), b.length()), HUB, HUB * 2);
    const chordSlope = T.MathUtils.clamp(left.dot(inward) * 1.5 + 0.16 * left.y, -1, 1);
    const centerWeight = 1 - T.MathUtils.smoothstep(Math.min(a.length(), b.length()), 0, 0.04);
    const slope = T.MathUtils.lerp(chordSlope * (2 * rimWeight - 1), Math.sign(left.y) || 1, centerWeight);
    const altitude = Math.sqrt(Math.max(0, length * length - (d * d) / 4));
    const across = 0.87 * slope * (1 - lift * 0.45);
    const h = mid.addScaledVector(left, altitude * across);
    const forward = delta.cross(left).normalize();
    h.addScaledVector(forward, altitude * Math.sqrt(1 - across * across));
    h.z += tipPlane;
    hinge.position.copy(h);
    legs.forEach((leg, i) => {
      const tip = foot[i].clone();
      tip.z += tipPlane;
      leg.position.copy(h);
      leg.quaternion.setFromUnitVectors(vec(0, -1, 0), tip.sub(h).normalize());
    });
  }
  divider.traverse((o) => (o.userData.noFrame = true));
  return {
    dispose() {
      bronze.map.dispose();
      planed.map?.dispose();
      env.dispose();
      map.dispose();
    },
    root,
    frame,
    wheel,
    spokes,
    initial,
    parked,
    divider,
    legs,
    hinge,
    foot,
    setFeet,
    placeSpokes,
    tips,
    write,
  };
}
