import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawCaption } from './richText.js';

const tau = 2 * Math.PI;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const origin = V();
const unit = (lon, lat) => V(Math.sin(lat) * Math.sin(lon), Math.cos(lat), Math.sin(lat) * Math.cos(lon));
const detVolume = (a, b, c) => Math.abs(a.dot(V().crossVectors(b, c))) / 6;

// Adjacent meridians cut each pair of parallel latitude circles in an isosceles
// trapezoid. At a pole one of its two determinant terms is zero.
export function partition(level) {
  const rows = 8 * 2 ** level,
    cols = 12 * 2 ** level;
  const cells = [];
  let volume = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const corner = (i, j) => unit(((col + j) * tau) / cols, ((row + i) * Math.PI) / rows);
      const points = [corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0)];
      const [a, b, c, d] = points;
      volume += detVolume(a, b, c) + detVolume(a, c, d);
      const axis = V().add(a).add(b).add(c).add(d).normalize();
      // Unequal travel makes the inward-pointing tips visible even on the fine grid.
      const travel = 0.25 + (0.68 * ((row * 7 + col * 11) % 13)) / 12;
      cells.push({ points, axis, travel, row, col });
    }
  }
  const selected = cells[Math.floor(rows * 0.32) * cols + Math.floor(cols * 0.11)];
  const [a, b, c] = selected.points;
  const normal = V().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
  const foot = normal.multiplyScalar(normal.dot(a));
  return { rows, cols, cells, selected, volume, foot };
}

function batch() {
  return { pos: [], delta: [], colors: [] };
}
function vertex(buf, v, offset, color) {
  buf.pos.push(v.x, v.y, v.z);
  if (offset) buf.delta.push(offset.x, offset.y, offset.z);
  buf.colors.push(color.r, color.g, color.b);
}
function geometry(buf) {
  const geo = new T.BufferGeometry();
  for (const [name, data] of [
    ['position', buf.pos],
    ['color', buf.colors],
  ]) {
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
  }
  if (buf.delta.length) geo.morphAttributes.position = [new T.Float32BufferAttribute(buf.delta, 3)];
  geo.morphTargetsRelative = true;
  return geo;
}

export function coneModel(level) {
  const data = partition(level),
    group = new T.Group();
  const shell = proofModel(data, level);
  group.add(shell.group);
  const spokes = batch();
  const white = new T.Color('#bbdbd7');
  for (const cell of data.cells) {
    for (const v of [origin, cell.points[0]]) vertex(spokes, v, null, white);
  }
  for (const v of [origin, data.cells[data.cells.length - 1].points[2]]) vertex(spokes, v, null, white);
  const rays = new T.LineSegments(geometry(spokes), new T.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.18 / 4 ** level, depthWrite: false,
  }));
  rays.renderOrder = 4;
  group.add(rays);
  const chosen = new T.BufferGeometry().setFromPoints([
    data.selected.points[0],
    data.selected.points[1],
    data.selected.points[2],
    data.selected.points[0],
    data.selected.points[2],
    data.selected.points[3],
    ...data.selected.points.flatMap((p, i, ps) => [origin, p, ps[(i + 1) % 4]]),
  ]);
  chosen.computeVertexNormals();
  const one = new T.Mesh(
    chosen,
    new T.MeshBasicMaterial({ color: '#42c5d8', transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false }),
  );
  one.renderOrder = 4;
  group.add(one);
  const outline = new T.LineSegments(new T.EdgesGeometry(chosen, 1),
    new T.LineBasicMaterial({ color: '#ffcf70', transparent: true, depthTest: false }));
  outline.renderOrder = 6;
  one.add(outline);
  return { group, data, shell, rays, one };
}

// The proof follows curved spherical patches. Each patch and its radial walls
// have separate morphs so the bases can return while the cones stay apart.
function proofModel(data, level) {
  const group = new T.Group(), caps = batch(), sides = batch(), edges = batch();
  const rim = new T.Color('#b5ede2'), flank = new T.Color('#276675');
  for (const cell of data.cells) {
    const offset = cell.axis.clone().multiplyScalar(cell.travel);
    const tint = new T.Color().setHSL(0.46 + 0.012 * (cell.col % 3), 0.52, 0.48 + 0.055 * (cell.row % 3));
    const point = (u, v) => unit((cell.col + u) * tau / data.cols, (cell.row + v) * Math.PI / data.rows);
    const n = 4 >> level;
    for (let i = 0; i < n; i++) {
      const u = i / n, v = (i + 1) / n;
      for (let j = 0; j < n; j++) {
        const a = point(u, j / n), b = point(v, j / n);
        const c = point(v, (j + 1) / n), d = point(u, (j + 1) / n);
        for (const pt of [a, b, c, a, c, d]) vertex(caps, pt, offset, tint);
      }
      for (const [a, b] of [[point(u, 0), point(v, 0)], [point(1, u), point(1, v)],
        [point(v, 1), point(u, 1)], [point(0, v), point(0, u)]]) {
        for (const pt of [origin, a, b]) vertex(sides, pt, offset, flank);
        for (const pt of [a, b]) vertex(edges, pt, offset, rim);
      }
    }
  }
  function surface(buf) {
    const geo = geometry(buf);
    geo.computeVertexNormals();
    const obj = new T.Mesh(geo, new T.MeshStandardMaterial({
      side: T.DoubleSide, vertexColors: true, transparent: true, depthWrite: false, roughness: 0.7,
    }));
    group.add(obj);
    return obj;
  }
  const bases = surface(caps), walls = surface(sides);
  const seams = new T.LineSegments(geometry(edges), new T.LineBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false,
  }));
  group.add(seams);
  // Look through the near and far caps along the line of sight so the
  // shared center and inward-facing tips remain visible from an oblique view.
  const cutaway = { value: 0 };
  for (const obj of [bases, walls, seams]) {
    obj.geometry.setAttribute('cellAxis', obj.geometry.morphAttributes.position[0]);
    obj.material.onBeforeCompile = shader => {
      shader.uniforms.cutaway = cutaway;
      shader.vertexShader = 'attribute vec3 cellAxis; varying float axial;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n axial = abs(normalize(mat3(modelViewMatrix) * cellAxis).z);',
      );
      shader.fragmentShader = 'uniform float cutaway; varying float axial;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.a *= 1.0 - cutaway * smoothstep(0.68, 0.98, axial);',
      );
    };
  }
  bases.renderOrder = 3;
  seams.renderOrder = 4;
  function pose(spread, joined, mix, glow) {
    cutaway.value = 0.90 * spread * (1 - joined);
    bases.morphTargetInfluences[0] = seams.morphTargetInfluences[0] = spread * (1 - joined);
    walls.morphTargetInfluences[0] = spread;
    bases.material.opacity = mix * (0.16 + spread * 0.45 + joined * 0.40);
    walls.material.opacity = mix * (0.70 - joined * 0.40) * spread;
    bases.material.emissive.setRGB(0.02 + glow * 0.17, 0.045 + glow * 0.46, 0.04 + glow * 0.34);
    seams.material.opacity = mix * (0.34 / 2 ** level + spread * 0.12) * (1 - 0.45 * joined);
  }
  return { group, bases, pose };
}

export const baseY = 0.18;
export const tankX = -0.45,
  tankZ = -0.14;
const panX = -0.18,
  panA = 2.57,
  panB = 1.98,
  outerR = 1.045;
export const studyX = 2.05,
  studyZ = -1.76,
  studyY = 1.58;
export const capacity = 2 * Math.PI;
export const clamp01 = (v) => T.MathUtils.clamp(v, 0, 1);

// All lengths in this model are measured in units of R. A submerged cap of height h
// occupies πh²(1−h/3). The retained water solves πy−V_cap(y)=V_water.
export function waterAt(center, retained) {
  const cap = (y) => {
    const h = T.MathUtils.clamp(y - (center - 1), 0, 2);
    return Math.PI * h * h * (1 - h / 3);
  };
  const room = capacity - cap(2);
  if (retained >= room) return { volume: room, depth: 2 };
  if (retained <= 0) return { volume: 0, depth: 0 };
  const volume = retained;
  let low = 0,
    high = 2;
  for (let i = 0; i < 48; i++) {
    const mid = (low + high) / 2;
    if (Math.PI * mid - cap(mid) < volume) low = mid;
    else high = mid;
  }
  return { volume, depth: (low + high) / 2 };
}

function canvasMap(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function studio() {
  const t = canvasMap(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    [
      [0, '#c0d3d6'],
      [0.45, '#b9c3c3'],
      [0.5, '#535153'],
      [0.76, '#968577'],
      [1, '#454747'],
    ].forEach(([k, c]) => grad.addColorStop(k, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff7da';
    g.fillRect(45, 36, 87, 72);
    g.fillRect(139, 36, 20, 72);
    g.fillStyle = '#fff';
    g.fillRect(335, 48, 32, 84);
  });
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
function lathe(parent, profile, material, x = 0, z = 0) {
  return mesh(
    parent,
    new T.LatheGeometry(
      profile.map(([a, b]) => new T.Vector2(a, b)),
      96,
    ),
    material,
    x,
    0,
    z,
  );
}
function tube(parent, points, r, mat) {
  return mesh(parent, new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, r, 10, false), mat);
}
function ring(parent, radius, y, width, mat) {
  const o = mesh(parent, new T.TorusGeometry(radius, width, 10, 120), mat, 0, y, 0);
  o.rotation.x = Math.PI / 2;
  return o;
}
function contactShadow(parent, x, y, z, width, depth, map, opacity) {
  const plane = mesh(
    parent,
    new T.PlaneGeometry(width, depth),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    }),
    x,
    y,
    z,
  );
  plane.rotation.x = -Math.PI / 2;
  return plane;
}
function groupAt(parent, x, y, z) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
function label(parent, text, color, width, height, pos, halo = '#122c31') {
  const map = canvasMap(384, 144, (g, w, h) => {
    g.shadowBlur = 11;
    g.shadowColor = halo;
    g.shadowOffsetY = halo === '#122c31' ? 3 : 0;
    drawCaption(g, text, w, h, { size: 94, margin: 8, color, family: '"Times New Roman","Songti SC","STSong",serif', weight: 600, italic: /[A-Za-z]/ });
  });
  const s = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  s.renderOrder = 9;
  s.scale.set(width, height, 1);
  s.position.copy(pos);
  parent.add(s);
  return s;
}

export function apparatus(root) {
  const env = studio();
  const mat = (color, roughness = 0.46, metalness = 0, extra = {}) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, envMap: env, envMapIntensity: 0.7, ...extra });
  const cobalt = mat('#275859', 0.24),
    glaze = mat('#dcceb3', 0.25),
    bronze = mat('#a7763e', 0.32, 0.65);
  const copper = mat('#c98150', 0.3, 0.72),
    dark = mat('#42332a', 0.4, 0.14);
  const gold = new T.MeshBasicMaterial({ color: '#ffc83d' });
  const clear = mat('#c3e1df', 0.12, 0.26, { transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
  const edge = mat('#b5d3d0', 0.12, 0.38, { transparent: true, opacity: 0.73 });
  const shadowMap = canvasMap(128, 128, (g, w, h) => {
    const grad = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(37,28,20,.8)');
    grad.addColorStop(0.54, 'rgba(43,34,23,.49)');
    grad.addColorStop(1, 'rgba(43,34,23,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const bench = new T.Group();
  root.add(bench);
  contactShadow(bench, panX, 0.017, 0, 5.9, 4.4, shadowMap, 0.56);
  const kettleShadow = contactShadow(bench, -3.22, 0.02, -0.18, 1.65, 1.5, shadowMap, 0.65);
  const ballShadow = contactShadow(root, studyX, 0.018, studyZ, 1.63, 1.1, shadowMap, 0.4);
  // The dry cradle sits beyond the basin, clear of the collected water.
  const rest = groupAt(root, studyX, 0, studyZ);
  lathe(
    rest,
    [
      [0.38, 0.012],
      [0.44, 0.04],
      [0.41, 0.12],
      [0.32, 0.17],
      [0.27, 0.39],
      [0.32, 0.55],
      [0.4, 0.62],
      [0.39, 0.66],
      [0.33, 0.64],
      [0.02, 0.53],
    ],
    dark,
  );
  ring(rest, 0.4, 0.627, 0.018, bronze);
  const pan = groupAt(bench, panX, 0, 0);
  // The basin has a vertical inner wall, so its horizontal wetted area is constant.
  const dish = lathe(
    pan,
    [
      [0.01, 0.025],
      [0.82, 0.025],
      [0.97, 0.11],
      [1.033, 0.38],
      [1.034, 0.49],
      [1.016, 0.51],
      [1, 0.49],
      [1, 0.13],
      [0.01, 0.13],
    ],
    glaze,
  );
  dish.scale.set(panA, 1, panB);
  for (const [y, col, thick] of [
    [0.49, cobalt, 0.012],
    [0.45, bronze, 0.007],
    [0.38, cobalt, 0.009],
  ]) {
    const trim = ring(pan, 1.032, y, thick, col);
    trim.scale.set(panA, panB, 1);
  }
  const jar = groupAt(bench, tankX, baseY, tankZ);
  lathe(
    jar,
    [
      [0.01, -0.055],
      [1.038, -0.055],
      [outerR, -0.015],
      [outerR, 1.995],
      [1.032, 2.025],
      [1.008, 2.025],
      [1, 2],
      [1, 0],
      [0.01, 0],
    ],
    clear,
  ).renderOrder = 6;
  ring(jar, 1.022, 2.008, 0.021, edge);
  const jarPick = mesh(jar, new T.CylinderGeometry(1.1, 1.1, 2.1, 24), new T.MeshBasicMaterial({ visible: false }), 0, 1.0, 0);
  jarPick.userData.pick = true;
  ring(jar, 1.025, -0.01, 0.026, edge);
  const streak = mat('#fffbea', 0.22, 0.25, { transparent: true, opacity: 0.38, depthWrite: false });
  for (const angle of [-1.06, -0.99, 1.15]) {
    const strip = mesh(
      jar,
      new T.CylinderGeometry(outerR + 0.002, outerR + 0.002, 1.76, 5, 1, true, angle, 0.022),
      streak,
      0,
      1,
      0,
    );
    strip.renderOrder = 7;
  }
  const marks = [];
  for (let k = 1; k <= 2; k++) {
    const y = (k * 2) / 3,
      a = 0.65,
      b = 1.24;
    const path = Array.from({ length: 16 }, (_, i) =>
      V(1.052 * Math.sin(a + ((b - a) * i) / 15), y, 1.052 * Math.cos(a + ((b - a) * i) / 15)),
    );
    const tick = tube(jar, path, 0.012, mat('#415a58', 0.6));
    tick.renderOrder = 8;
    const txt = label(jar, k + '/3', '#294343', 0.75, 0.38, V(1.18, y + 0.005, 0.42));
    marks.push({ tick, txt });
  }
  const liquid = mat('#66b9c8', 0.18, 0.12, { transparent: true, opacity: 0.63, depthWrite: false });
  const water = mesh(jar, new T.CylinderGeometry(1, 1, 1, 160, 1, true), liquid);
  water.renderOrder = 4;
  const surface = mesh(
    jar,
    new T.RingGeometry(0.5, 1, 160),
    mat('#88d3da', 0.18, 0.19, { transparent: true, opacity: 0.76, side: T.DoubleSide, depthWrite: false }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.renderOrder = 5;
  const meniscus = ring(jar, 0.993, 0, 0.009, mat('#d5f2ed', 0.13, 0.25));
  const poolShape = new T.Shape();
  poolShape.absellipse(0, 0, panA, panB, 0, tau, false, 0);
  const hole = new T.Path();
  hole.absarc(tankX - panX, -tankZ, outerR, 0, tau, true);
  poolShape.holes.push(hole);
  const pool = mesh(pan, new T.ShapeGeometry(poolShape, 96), liquid.clone());
  pool.rotation.x = -Math.PI / 2;
  pool.renderOrder = 4;
  const overflow = groupAt(jar, 0, 0, 0);
  for (const a of [-1.18, -1.05, 0.9, 1.08, 1.24]) {
    const along = (r, y) => V(r * Math.sin(a), y, r * Math.cos(a));
    tube(overflow, [along(1, 2), along(1.08, 2.005), along(1.12, 1.82), along(1.18, 0.78), along(1.24, 0.1)], 0.018, liquid);
  }

  const kettle = groupAt(bench, -3.22, 0, -0.18);
  lathe(
    kettle,
    [
      [0.12, 0.045],
      [0.41, 0.05],
      [0.52, 0.15],
      [0.59, 0.43],
      [0.56, 0.71],
      [0.46, 0.9],
      [0.32, 0.99],
      [0.29, 1.03],
    ],
    copper,
  );
  for (const [r, y] of [
    [0.42, 0.075],
    [0.588, 0.44],
    [0.57, 0.65],
    [0.3, 1.025],
  ])
    ring(kettle, r, y, 0.021, bronze);
  lathe(
    kettle,
    [
      [0.33, 1.03],
      [0.31, 1.045],
      [0.17, 1.1],
      [0.006, 1.12],
    ],
    bronze,
  );
  mesh(kettle, new T.SphereGeometry(0.083, 24, 16), dark, 0, 1.16, 0);
  const handle = [
    V(-0.36, 0.83, 0),
    V(-0.44, 1.26, 0),
    V(-0.33, 1.58, 0),
    V(0.02, 1.7, 0),
    V(0.33, 1.55, 0),
    V(0.37, 0.88, 0),
  ];
  tube(kettle, handle, 0.039, bronze);
  tube(kettle, handle.slice(1, -1), 0.071, dark);
  const spout = new T.CatmullRomCurve3([V(0.39, 0.42, 0), V(0.67, 0.54, 0), V(0.78, 0.79, 0), V(0.96, 1.03, 0)]);
  const spoutGeo = new T.TubeGeometry(spout, 32, 1, 24, false),
    attr = spoutGeo.attributes.position;
  for (let i = 0; i <= 32; i++) {
    const center = spout.getPointAt(i / 32),
      radius = 0.16 - 0.08 * Math.sin((i / 32) * 1.9) + 0.035 * (i / 32) ** 6;
    for (let j = 0; j <= 24; j++) {
      const k = i * 25 + j,
        p = V().fromBufferAttribute(attr, k).sub(center).multiplyScalar(radius).add(center);
      attr.setXYZ(k, p.x, p.y, p.z);
    }
  }
  spoutGeo.computeVertexNormals();
  mesh(kettle, spoutGeo, copper);
  const mouth = mesh(kettle, new T.CircleGeometry(0.112, 32), dark, 0.96, 1.03, 0);
  mouth.quaternion.setFromUnitVectors(V(0, 0, 1), spout.getTangent(1).normalize());
  // The brazed body, spout and bail travel as one copper vessel.
  const shellParts = kettle.children.slice(),
    kettleGeos = [],
    kettleMats = [];
  for (const part of shellParts) {
    part.updateMatrix();
    kettleGeos.push(part.geometry.applyMatrix4(part.matrix));
    kettleMats.push(part.material.clone()); // its own, so lighting it up leaves the ball's holder alone
    kettle.remove(part);
  }
  const joined = mergeGeometries(kettleGeos, true);
  mesh(kettle, joined, kettleMats);
  kettleGeos.forEach((g) => g.dispose());
  const stream = mesh(root, new T.CylinderGeometry(0.039, 0.054, 1, 12), liquid.clone());
  stream.renderOrder = 7;
  const ball = groupAt(root, tankX, baseY + 1, tankZ);
  // A hollow glass ball, exactly as wide as the cylinder, with a small filling mouth on top.
  const glass = mat('#d8eeeb', 0.05, 0.1, { transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.2 });
  // Glass shows at its rim: the more the surface turns away from the eye, the more it reflects.
  const rim = { value: 1 };
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.rim = rim;
    shader.fragmentShader =
      'uniform float rim;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float edgeF = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0) * rim;
        diffuseColor.a = mix(diffuseColor.a, 0.85, edgeF);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), edgeF * 0.5);`,
      );
  };
  const globe = mesh(ball, new T.SphereGeometry(1, 80, 56), glass);
  globe.renderOrder = 6;
  const lip = mesh(ball, new T.TorusGeometry(0.09, 0.022, 10, 28), bronze, 0, 0.99, 0);
  lip.rotation.x = Math.PI / 2;
  // The water held in the ball: a sphere cut by the level plane (world space), and its flat top.
  const level = new T.Plane(V(0, -1, 0), 0);
  const held = liquid.clone();
  held.clippingPlanes = [level];
  held.side = T.DoubleSide;
  const inner = mesh(ball, new T.SphereGeometry(0.965, 64, 40), held);
  inner.renderOrder = 5;
  const innerTop = mesh(
    root,
    new T.CircleGeometry(1, 64),
    mat('#88d3da', 0.18, 0.19, { transparent: true, opacity: 0.76, depthWrite: false, side: T.DoubleSide }),
  );
  innerTop.rotation.x = -Math.PI / 2;
  innerTop.renderOrder = 5;
  const spout2 = mesh(root, new T.CylinderGeometry(0.03, 0.045, 1, 12), liquid.clone());
  spout2.renderOrder = 7;
  spout2.visible = false;
  const dial = groupAt(ball, -1.24, -0.5, 0.08);
  dial.scale.setScalar(1.25);
  dial.quaternion.setFromUnitVectors(V(0, 0, 1), V(-0.08, 0.26, 1).normalize());
  const wheel = mesh(dial, new T.CylinderGeometry(0.234, 0.25, 0.105, 48), bronze.clone(), 0, 0, 0.026);
  wheel.rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16;
    const tooth = mesh(dial, new T.BoxGeometry(0.035, 0.077, 0.09), dark, Math.sin(a) * 0.237, Math.cos(a) * 0.237, 0.028);
    tooth.rotation.z = -a;
  }
  mesh(dial, new T.CircleGeometry(0.185, 40), mat('#315659'), 0, 0, 0.083);
  mesh(dial, new T.BoxGeometry(0.034, 0.135, 0.019), gold, 0, 0.078, 0.103);
  const core = groupAt(ball, 0, 0, 0);
  core.rotation.set(0.04, 0.23, -0.11);
  const pieces = [0, 1, 2].map((level) => coneModel(level));
  pieces.forEach((m) => core.add(m.group));
  const shell = mesh(
    core,
    new T.SphereGeometry(1.003, 72, 48),
    mat('#164653', 0.38, 0.12, { side: T.BackSide, transparent: true, opacity: 0.65, depthWrite: false }),
  );
  shell.renderOrder = 1;
  const centerDot = mesh(core, new T.SphereGeometry(0.045, 24, 16), new T.MeshBasicMaterial({ color: 0xffc83d, depthTest: false, transparent: true }));
  centerDot.renderOrder = 8;
  const oLabel = label(core, 'O', '#ffda75', 0.48, 0.24, V(-0.17, -0.17, 0.08));
  // One small cone, taken out of the ball and stood on its tip beside it: the flat pyramid with its height, the bent
  // piece of the sphere over it, and a lens on the base, always the same width, so its bend is there to compare.
  const sample = groupAt(root, innerWidth < 760 ? 2.02 : 2.25, 0.62, 0.35);
  const SR = 2.3;
  const samples = pieces.map((p, i) => {
    const { selected, foot, rows, cols } = p.data,
      g = new T.Group();
    sample.add(g);
    // Turn the cell so that its height stands upright.
    const up = new T.Quaternion().setFromUnitVectors(foot.clone().normalize(), V(0, 1, 0));
    const put = (v) => v.clone().applyQuaternion(up).multiplyScalar(SR);
    // The turn about the height is free: one edge of the base faces the reader.
    const ps = selected.points.map(put);
    const yaw = Math.atan2(-(ps[2].z - ps[3].z), ps[2].x - ps[3].x);
    g.rotation.y = -yaw + 0.35;
    const [a, b, c, d] = ps,
      O = V();
    const solid = new T.BufferGeometry().setFromPoints([a, b, c, a, c, d, O, a, b, O, b, c, O, c, d, O, d, a]);
    solid.computeVertexNormals();
    const body = mesh(g, solid, new T.MeshBasicMaterial({ color: '#2fa9bd', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }));
    body.renderOrder = 4;
    const lines = new T.LineSegments(new T.BufferGeometry().setFromPoints([a, b, b, c, c, d, d, a, O, b, O, c, O, d]), new T.LineBasicMaterial({ color: '#1d5a66' }));
    lines.renderOrder = 5;
    g.add(lines);
    // The piece of the sphere over the flat base.
    const n = 6,
      cap = [];
    const at = (u, v) => put(unit(((selected.col + u) * tau) / cols, ((selected.row + v) * Math.PI) / rows));
    for (let q = 0; q < n; q++)
      for (let r = 0; r < n; r++) {
        const [e, f2, h2, k] = [at(q / n, r / n), at((q + 1) / n, r / n), at((q + 1) / n, (r + 1) / n), at(q / n, (r + 1) / n)];
        cap.push(e, f2, h2, e, h2, k);
      }
    const dome = mesh(g, new T.BufferGeometry().setFromPoints(cap), new T.MeshBasicMaterial({ color: '#ffd987', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }));
    dome.renderOrder = 6;
    // The height, its foot and right angle; R along an edge.
    const top = put(foot);
    const rod = mesh(g, new T.CylinderGeometry(0.026, 0.026, top.y, 12), new T.MeshBasicMaterial({ color: '#e2561c', depthTest: false, transparent: true }), 0, top.y / 2, 0);
    rod.renderOrder = 7;
    const side = a.clone().sub(top).setY(0).normalize().multiplyScalar(0.1);
    const angle = new T.LineSegments(
      new T.BufferGeometry().setFromPoints([V(0, top.y - 0.1, 0), V(0, top.y - 0.1, 0).add(side), V(0, top.y - 0.1, 0).add(side), top.clone().add(side)]),
      new T.LineBasicMaterial({ color: '#7a2a08', depthTest: false, transparent: true }),
    );
    angle.renderOrder = 8;
    g.add(angle);
    const edge2 = mesh(g, new T.CylinderGeometry(0.012, 0.012, SR, 8), new T.MeshBasicMaterial({ color: '#a8790c' }), a.x / 2, a.y / 2, a.z / 2);
    edge2.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().normalize());
    return { g, width: b.distanceTo(a), rise: SR - top.y, theta: Math.acos(Math.min(1, selected.points[0].dot(selected.points[2]))) };
  });
  const sampleO = label(sample, 'O', '#33271b', 0.68, 0.34, V(-0.24, 0.02, 0.1), '#fffaf0'),
    sampleH = label(sample, 'h', '#b93f0c', 0.8, 0.4, V(0.2, 1.2, 0.2), '#fffaf0'),
    sampleR = label(sample, 'R', '#7d5703', 0.8, 0.4, V(-0.62, 1.5, 0.2), '#fffaf0');
  const lensMap = canvasMap(320, 320, () => {});
  const lens = groupAt(sample, 1.12, 1.35, 0.3);
  const lensFace = mesh(lens, new T.CircleGeometry(0.62, 48), new T.MeshBasicMaterial({ map: lensMap, toneMapped: false }));
  lensFace.renderOrder = 8;
  mesh(lens, new T.TorusGeometry(0.62, 0.045, 12, 56), bronze, 0, 0, 0.01);
  mesh(lens, new T.CylinderGeometry(0.045, 0.06, 0.6, 12), dark, 0.44, -0.82, 0).rotation.z = 0.5;
  // Through the lens: the base seen from the side across its diagonal, the flat cut and the arc over it, true to angle.
  function drawLens(i) {
    const g = lensMap.image.getContext('2d'),
      half = samples[i].theta / 2,
      w = 250,
      rad = w / 2 / Math.sin(half),
      y0 = 150;
    g.clearRect(0, 0, 320, 320);
    g.fillStyle = '#f7f1e2';
    g.fillRect(0, 0, 320, 320);
    const cx = 160,
      cy = y0 + rad * Math.cos(half);
    g.fillStyle = 'rgba(47,169,189,.45)';
    g.beginPath();
    g.moveTo(cx - w / 2, y0);
    g.lineTo(cx + w / 2, y0);
    const dx = Math.tan(half) * 170;
    g.lineTo(cx + w / 2 - dx, y0 + 170);
    g.lineTo(cx - w / 2 + dx, y0 + 170);
    g.fill();
    g.beginPath();
    g.arc(cx, cy, rad, -Math.PI / 2 - half, -Math.PI / 2 + half);
    g.closePath();
    g.fillStyle = 'rgba(255,190,60,.75)';
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = '#b77a08';
    g.beginPath();
    g.arc(cx, cy, rad, -Math.PI / 2 - half, -Math.PI / 2 + half);
    g.stroke();
    g.strokeStyle = '#1d5a66';
    g.beginPath();
    g.moveTo(cx - w / 2, y0);
    g.lineTo(cx + w / 2, y0);
    g.stroke();
    g.strokeStyle = '#e2561c';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(cx, y0);
    g.lineTo(cx, 320);
    g.stroke();
    g.strokeStyle = '#7a2a08';
    g.lineWidth = 3;
    g.strokeRect(cx, y0, 20, 20);
    lensMap.needsUpdate = true;
  }
  let sampled = -1;
  // A single pick volume covers all fine cones and the gaps between them.
  const pick = mesh(ball, new T.SphereGeometry(1, 48, 32), new T.MeshBasicMaterial({ visible: false }));
  pick.userData.pick = true;
  const spark = groupAt(root, 0, 0, 0);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    const ray = mesh(spark, new T.CylinderGeometry(0.008, 0.013, 0.14, 6), gold, Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0);
    ray.rotation.z = a - Math.PI / 2;
  }

  const disc = groupAt(root, tankX, baseY + 0.02, tankZ);
  mesh(disc, new T.CylinderGeometry(1, 1, 0.074, 128), mat('#9a724c', 0.62), 0, -0.043, 0);
  const sectorMap = canvasMap(768, 768, () => {});
  const discMat = new T.MeshBasicMaterial({ map: sectorMap, transparent: true, side: T.DoubleSide });
  const circle = mesh(disc, new T.CircleGeometry(1, 128), discMat);
  circle.rotation.x = -Math.PI / 2;
  const knife = groupAt(disc, 0.83, 0.075, 0.47);
  const blade = mesh(knife, new T.BoxGeometry(0.29, 0.071, 0.23), mat('#aebbb8', 0.18, 0.68));
  blade.rotation.z = 0.13;
  mesh(knife, new T.CapsuleGeometry(0.11, 0.50, 6, 16), mat('#ab693a', 0.36), 0.36, 0.065, 0.022).rotation.z = Math.PI / 2;
  const discPick = mesh(disc, new T.CylinderGeometry(1, 1, 0.2, 32), new T.MeshBasicMaterial({ visible: false }));
  discPick.userData.pick = true;
  let lastCount = -1;
  function sectors(n) {
    if (n === lastCount) return;
    lastCount = n;
    const g = sectorMap.image.getContext('2d'),
      c = 384,
      r = 377;
    g.clearRect(0, 0, 768, 768);
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n - Math.PI / 2,
        b = ((i + 1) * tau) / n - Math.PI / 2;
      g.beginPath();
      g.moveTo(c, c);
      g.arc(c, c, r, a, b);
      g.closePath();
      g.fillStyle = i % 2 ? '#ad8054' : '#d6ad76';
      g.fill();
      g.strokeStyle = '#674c35';
      g.lineWidth = n > 32 ? 1.6 : 3;
      g.stroke();
    }

    // Track one chord and its apothem inside the true circular sector.
    const first = -Math.PI * 0.5,
      next = first + tau / n;
    const ax = c + r * Math.cos(first),
      ay = c + r * Math.sin(first),
      bx = c + r * Math.cos(next),
      by = c + r * Math.sin(next);
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo(ax, ay);
    g.lineTo(bx, by);
    g.closePath();
    g.fillStyle = 'rgba(54,138,136,.61)';
    g.fill();
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.lineWidth = 5;
    g.strokeStyle = '#28565e';
    g.stroke();
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo((ax + bx) / 2, (ay + by) / 2);
    g.lineWidth = 3;
    g.setLineDash([7, 6]);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo(c, c - r);
    g.strokeStyle = '#ffd459';
    g.lineWidth = 7;
    g.stroke();
    g.font = 'italic 58px "Times New Roman",serif';
    g.fillStyle = '#382f26';
    g.fillText('r', c + 12, c - r * 0.52);
    sectorMap.needsUpdate = true;
  }
  const caption = groupAt(root, 0, 0.47, 2.5);
  const plateShape = new T.Shape();
  const w = 3.3,
    h = 0.43;
  plateShape.moveTo(-w + h, -h);
  plateShape.lineTo(w - h, -h);
  plateShape.quadraticCurveTo(w, -h, w, 0);
  plateShape.quadraticCurveTo(w, h, w - h, h);
  plateShape.lineTo(-w + h, h);
  plateShape.quadraticCurveTo(-w, h, -w, 0);
  plateShape.quadraticCurveTo(-w, -h, -w + h, -h);
  mesh(
    caption,
    new T.ExtrudeGeometry(plateShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    }),
    mat('#f3ebd8', 0.45, 0.25),
  );
  caption.rotation.x = -0.66;
  const captionMap = canvasMap(1840, 230, () => {});
  captionMap.anisotropy = 8;
  mesh(
    caption,
    new T.PlaneGeometry(6.24, 0.78),
    new T.MeshBasicMaterial({ map: captionMap, transparent: true, depthWrite: false, toneMapped: false }),
    0,
    0,
    0.079,
  ).renderOrder = 10;
  for (const x of [-3.18, 3.18]) mesh(caption, new T.SphereGeometry(0.037, 12, 8), bronze, x, 0, 0.078);
  let oldLine;
  // The finding or question, and under it what to do.
  function engrave(big, second = '') {
    if (big + second === oldLine) return;
    oldLine = big + second;
    const g = captionMap.image.getContext('2d');
    g.clearRect(0, 0, 1840, 230);
    const row = (text, y, size, color) => {
      g.save();
      g.translate(0, y - 115);
      drawCaption(g, text, 1840, 230, { size, two: size, margin: 40, oneRow: true, color, italic: /[A-ZSVRhr]/, family: '"Times New Roman","Songti SC","STSong",serif' });
      g.restore();
    };
    row(big, second ? 74 : 112, 76, '#3a2412');
    if (second) row(second, 172, 58, '#765538');
    captionMap.needsUpdate = true;
  }
  const frame = mesh(
    root,
    // On a phone the buttons stand on the right: the scene moves left of them.
    new T.BoxGeometry(innerWidth < 760 ? 8.3 : 7.42, 2.65, 4.4),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    innerWidth < 760 ? 0.55 : -0.12,
    1.33,
    0.2,
  );
  frame.raycast = () => {};
  function setMath(level, spread, joined, glow, steelOpacity, measuring) {
    for (let i = 0; i < pieces.length; i++) pieces[i].group.visible = i === level;
    const m = pieces[level], data = m.data;
    const offset = data.selected.axis.clone().multiplyScalar(data.selected.travel * spread);
    m.shell.pose(spread, joined, 1 - steelOpacity, glow);
    m.rays.scale.setScalar(clamp01((1 - steelOpacity) * 1.4 - 0.4));
    m.rays.visible = !joined && spread < 0.1;
    shell.material.opacity = 0.60 * (1 - spread) * (1 - steelOpacity);
    m.one.visible = measuring;
    m.one.position.copy(offset);
    sample.visible = measuring;
    if (measuring && sampled !== level) {
      sampled = level;
      samples.forEach((o, i) => (o.g.visible = i === level));
      drawLens(level);
      sampleH.position.x = 0.2 + samples[level].width * 0.22;
      sampleR.position.x = -0.24 - samples[level].width * 0.4;
    }
  }
  let lastHole = -1;
  function setWater(depth, spilled, flow, center) {
    const cutRadius = Math.sqrt(Math.max(0, 1 - (depth - center) ** 2));
    if (cutRadius !== lastHole) {
      const positions = surface.geometry.attributes.position;
      for (let i = 0; i <= 160; i++) {
        const a = (tau * i) / 160;
        positions.setXYZ(i, cutRadius * Math.cos(a), cutRadius * Math.sin(a), 0);
      }
      positions.needsUpdate = true;
      lastHole = cutRadius;
    }
    const visible = depth > 0.002;
    water.visible = meniscus.visible = visible;
    surface.visible = visible && cutRadius < 0.99999;
    water.scale.y = Math.max(0.001, depth);
    water.position.y = depth / 2;
    surface.position.y = meniscus.position.y = depth;
    pool.visible = spilled > 0.001;
    pool.position.y = 0.13 + spilled / (Math.PI * (panA * panB - outerR * outerR));
    overflow.visible = flow && spilled > 0.001;
  }
  function between(s, from, to) {
    s.position.copy(from).lerp(to, 0.5);
    s.quaternion.setFromUnitVectors(V(0, 1, 0), from.clone().sub(to).normalize());
    s.scale.y = Math.max(0.001, from.distanceTo(to));
  }
  // The kettle swings over the cylinder until its spout is right above the ball's mouth.
  function pour(t, on) {
    kettleShadow.material.opacity = 0.65 - 0.55 * t;
    kettle.position.set(-3.22 + 1.364 * t, 2.45 * Math.sin((t * Math.PI) / 2), -0.18);
    kettle.rotation.z = -0.77 * t;
    stream.visible = on;
    if (on) {
      const from = V(0.96, 1.03, 0).applyEuler(kettle.rotation).add(kettle.position);
      between(stream, from, V(from.x, baseY + 2, from.z));
    }
  }
  // The ball, tipped over the cylinder, pours from its mouth straight down to the water there.
  function spill(on, surface) {
    spout2.visible = on;
    if (!on) return;
    ball.updateWorldMatrix(true, false);
    const from = root.worldToLocal(ball.localToWorld(V(0, 1.0, 0)));
    between(spout2, from, V(from.x, surface, from.z));
  }
  // The water the ball holds, as a fraction of its volume: a cap of height h has πh²(3 − h)/3 of 4π/3.
  const at = V(),
    sc = V();
  function setInner(f) {
    inner.visible = innerTop.visible = f > 0.002;
    if (!inner.visible) return;
    let lo = 0,
      hi = 2;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if ((mid * mid * (3 - mid)) / 4 < f) lo = mid;
      else hi = mid;
    }
    const h = (lo + hi) / 2;
    root.updateWorldMatrix(true, true);
    ball.getWorldPosition(at);
    const k = ball.getWorldScale(sc).x * 0.965;
    level.constant = at.y + (h - 1) * k;
    innerTop.visible = h < 1.99;
    innerTop.position.copy(root.worldToLocal(V(at.x, level.constant, at.z)));
    innerTop.scale.setScalar(Math.max(0.001, Math.sqrt(Math.max(0, 1 - (h - 1) ** 2)) * 0.965 * ball.scale.x));
  }
  return {
    frame,
    bench, rest, caption, glass, rim, pick, jar, jarPick, setInner, spill,
    sample,
    ball,
    ballShadow,
    globe,
    dial,
    core,
    pieces,
    disc,
    discPick,
    knife,
    kettle,
    spark,
    marks,
    engrave,
    sectors,
    setMath,
    setWater,
    pour,
    dispose() {
      const maps = new Set();
      root.traverse((o) => {
        if (o.material?.map) maps.add(o.material.map);
      });
      for (const map of maps) map.dispose();
      env.dispose();
    },
  };
}
