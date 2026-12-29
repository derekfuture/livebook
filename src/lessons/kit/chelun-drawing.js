import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { polar, rad, FACE, HUB, central, chord, pitch } from './chelun-wheel.js';

const gold = 0xffbe2c,
  blue = 0x168de5,
  light = 0x96cdff,
  chalk = 0xffedcf;
const V = (x, y) => new T.Vector3(x, y, 0);
const group = (p) => {
  const g = new T.Group();
  p.add(g);
  return g;
};
function ink(p, g, c, alpha = 1) {
  const mat = new T.MeshBasicMaterial({
    color: c,
    side: T.FrontSide,
    transparent: true,
    opacity: alpha,
    depthWrite: false,
    toneMapped: false,
  });
  const m = new T.Mesh(g, mat);
  m.renderOrder = 8;
  p.add(m);
  m.userData.noFrame = true;
  return m;
}
function bar(a, b, w) {
  const d = b.clone().sub(a),
    mid = a.clone().lerp(b, 0.5);
  return new T.PlaneGeometry(d.length(), w).rotateZ(Math.atan2(d.y, d.x)).translate(mid.x, mid.y, 0);
}
function arc(r, a, span, w) {
  return new T.RingGeometry(
    Math.max(0.0001, r - w / 2),
    r + w / 2,
    Math.max(6, Math.ceil(span / 2)),
    1,
    a * rad,
    span * rad,
  );
}
function joined(gs) {
  const g = mergeGeometries(gs);
  gs.forEach((x) => x.dispose());
  return g;
}
function letter(parent, str, color = '#2d2118', size = 0.15) {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 128;
  const x = c.getContext('2d');
  x.font = 'italic 86px Georgia, "Times New Roman", serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineWidth = 1.7;
  x.strokeStyle = '#ffeaca';
  x.strokeText(str, 96, 68);
  x.fillStyle = color;
  x.fillText(str, 96, 68);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  const m = new T.Sprite(
    new T.SpriteMaterial({
      map: t,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  m.scale.set(1.5 * size, size, 1);
  m.renderOrder = 14;
  parent.add(m);
  return m;
}
function sector(p, span) {
  const g = group(p),
    walls = group(g),
    lengths = group(g),
    origin = V(0, 0),
    end = polar(span);
  const wash = ink(walls, new T.CircleGeometry(1, 50, 0, span * rad), gold, 0.1);
  wash.material.blending = T.AdditiveBlending;
  wash.renderOrder = 6;
  // 光晕、实芯、亮芯各占一个绘制次序：同一个次序的透明层会因排序先后来回换，线就一闪一闪
  for (const [w, c, alpha, order] of [
    [0.038, gold, 0.22, 7],
    [0.016, gold, 1, 8],
    [0.0065, 0xfff4cc, 1, 9],
  ]) {
    ink(walls, bar(origin, polar(0), w), c, alpha).renderOrder = order;
    ink(walls, bar(origin, end, w), c, alpha).renderOrder = order;
    const curve = ink(walls, arc(0.244, 0, span, w), c, alpha);
    curve.renderOrder = order;
  }
  for (const [w, c, alpha, order] of [
    [0.034, blue, 0.22, 7],
    [0.015, blue, 1, 8],
    [0.006, 0xbff6ff, 1, 9],
  ]) {
    ink(lengths, bar(polar(0), end, w), c, alpha).renderOrder = order;
    const curve = ink(lengths, arc(1, 0, span, w), c, alpha);
    curve.renderOrder = order;
  }
  const dash = [];
  const half = polar(span / 2, Math.cos((span * rad) / 2));
  for (let r = 0.045; r < half.length(); r += 0.064)
    dash.push(bar(polar(span / 2, r), polar(span / 2, Math.min(half.length(), r + 0.033)), 0.006));
  const norm = polar(span / 2, -0.045),
    tan = polar(span / 2 + 90, 0.045),
    corner = half.clone().add(norm).add(tan);
  dash.push(bar(half.clone().add(norm), corner, 0.004), bar(corner, half.clone().add(tan), 0.004));
  const perpendicular = ink(g, joined(dash), 0x705744);
  const back = 180 + span / 2;
  const major = ink(
    g,
    joined([
      arc(1, span, 360 - span, 0.012),
      bar(polar(back - 1, 0.982), polar(back - 1, 1.018), 0.006),
      bar(polar(back + 1, 0.982), polar(back + 1, 1.018), 0.006),
    ]),
    light,
  );
  ink(
    g,
    joined([polar(0), end].map((v) => new T.CircleGeometry(0.018, 20).translate(v.x, v.y, 0))),
    0xffdc80,
  );
  const parts = [];
  g.traverse((o) => {
    if (o.material) parts.push([o, o.material.opacity]);
  });
  return {
    g,
    wash,
    perpendicular,
    major,
    fade(n) {
      for (const [o, a] of parts) o.material.opacity = a * n;
    },
  };
}
export function drawWheel(frame) {
  const front = group(frame);
  // 数学那一层离木头表面一点点：和轮圈、毂帽贴在同一个面上，深度会来回打架，线和扇面就一直闪
  front.position.z = FACE + 0.004;
  const start = -pitch;
  const moving = sector(front, pitch), neighbor = sector(front, pitch), origin = sector(front, pitch);
  moving.wash.material.blending = T.NormalBlending;
  moving.wash.material.opacity = 0.19;
  neighbor.fade(0.58);
  origin.fade(0.22);
  const fixed = ink(front, arc(1, 0, 360, 0.007), 0xffdc91);
  const anchor = ink(front, bar(polar(start, 1.052), polar(start, 1.108), 0.011), chalk);
  const opposite = ink(front, bar(polar(start + 180, 1.052), polar(start + 180, 1.108), 0.011), chalk);
  // The thirty equal chords, drawn one after another as the last step closes the circle.
  const chords = ink(front, joined(Array.from({ length: 30 }, (_, i) =>
    bar(polar(start + i * pitch), polar(start + (i + 1) * pitch), 0.012))), blue);
  const marks = new T.InstancedMesh(
    new T.PlaneGeometry(0.011, 0.075),
    new T.MeshBasicMaterial({ color: chalk, toneMapped: false }),
    30,
  );
  marks.frustumCulled = false;
  marks.renderOrder = 9;
  front.add(marks);
  const tickPose = new T.Object3D();
  const predicted = Array.from({ length: 30 }, () =>
    ink(front, new T.CircleGeometry(0.014, 16), 0x95cfff, 0.50),
  );
  const smallMarks = Array.from({ length: 5 }, () => ink(front, new T.PlaneGeometry(0.009, 0.033), chalk));
  const hubCircle = ink(front, arc(HUB, 0, 360, 0.006), light);
  const guide = ink(front, arc(1, 0, 360, 0.003), blue, 0.34);
  const hex = group(front);
  const triangles = Array.from({ length: 6 }, (_, i) => {
    const a = -12 + i * 60,
      b = a + 60;
    const g = group(hex);
    const corners = [V(0, 0), polar(a), polar(b)];
    const face = new T.Shape(corners.map((p) => new T.Vector2(p.x, p.y)));
    ink(g, new T.ShapeGeometry(face), gold, 0.065);
    ink(g, bar(polar(a), polar(b), 0.009), blue);
    ink(g, bar(V(0, 0), polar(b), 0.007), gold, 0.88);

    return g;
  });
  const equilateral = group(hex);
  const corners = [V(0, 0), polar(-12), polar(48)];
  const shape = new T.Shape(corners.map((p) => new T.Vector2(p.x, p.y)));
  ink(equilateral, new T.ShapeGeometry(shape), gold, 0.085);
  const ticks = corners.map((p, i) => {
    const q = corners[(i + 1) % 3],
      mid = p.clone().lerp(q, 0.5);
    const d = V(q.y - p.y, p.x - q.x)
      .normalize()
      .multiplyScalar(0.029);
    return bar(mid.clone().sub(d), mid.clone().add(d), 0.01);
  });
  ink(equilateral, joined(ticks), 0x764b26);
  for (let i = 0; i < 3; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 3];
    ink(equilateral, bar(a, b, 0.027), i === 1 ? 0x83d8ff : 0xffdb86);
    const label = letter(equilateral, 'R', '#573715', 0.105);
    label.position.copy(a.clone().lerp(b, 0.55).multiplyScalar(0.93));
  }
  const namedAngle = sector(hex, 60);
  namedAngle.major.visible = namedAngle.perpendicular.visible = false;
  const hexLights = triangles.map((_, i) =>
    ink(hex, bar(polar(-12 + i * 60), polar(48 + i * 60), 0.034), 0xa4e8ff),
  );

  const little = sector(front, pitch);
  const hubAngle = group(front);
  const hubStep = central(chord(pitch), HUB);
  ink(
    hubAngle,
    joined([
      bar(V(0, 0), polar(0, HUB), 0.007),
      bar(V(0, 0), polar(hubStep, HUB), 0.007),
      arc(0.079, 0, hubStep, 0.006),
    ]),
    gold,
  );
  const hubChords = Array.from({ length: 5 }, (_, i) => {
    const a = -12 + i * hubStep;
    return ink(front, bar(polar(a, HUB), polar(a + hubStep, HUB), 0.007), blue);
  });
  const mortises = ink(
    front,
    joined(
      Array.from({ length: 30 }, (_, i) =>
        bar(polar(-12 + i * 12, HUB - 0.017), polar(-12 + i * 12, HUB - 0.005), 0.004),
      ),
    ),
    0x6a3e26,
  );
  const distanceLabel = letter(front, Math.round(central(1)) + '°', '#81450d', 0.115);
  const smallLabel = letter(front, Math.round(hubStep) + '°', '#422a17', 0.135);
  const pitchLabel = letter(front, pitch + '°', '#4d3014', 0.132);
  const labels = ['O', 'A', 'B', 'A′', 'B′'].map((ch) =>
    letter(front, ch, ch === 'O' ? '#fff0d4' : '#342319', 0.134),
  );
  const hexLetters = ['B', 'C', 'D', 'E', 'F'].map((ch, i) => {
    const label = letter(front, ch, '#342319', 0.134);
    label.position.copy(polar(start + (i + 1) * 60, 1.14));
    return label;
  });
  const thirtieth = letter(front, '30', '#215484', 0.115);
  const fit = group(front);
  fit.rotation.z = (start + pitch) * rad;
  const fitRays = ink(fit, joined([bar(V(0, 0), polar(0), 0.031),
    bar(V(0, 0), polar(pitch), 0.031), arc(0.244, 0, pitch, 0.031)]), 0xffdf82);
  const fitLengths = ink(fit, joined([arc(1, 0, pitch, 0.041),
    bar(polar(0), polar(pitch), 0.032)]), 0xa5eaff);
  const majorLight = ink(fit, arc(1, pitch, 360 - pitch, 0.022), light);
  for (const m of [fitRays, fitLengths, majorLight]) m.renderOrder = 11;

  const proofMarks = [
    ink(front, bar(V(0, 0), polar(start + pitch), 0.021), 0xffdf82),
    ink(front, bar(V(0, 0), polar(start + 2 * pitch), 0.021), 0xffdf82),
    ink(front, joined([start + pitch, start + 2 * pitch].map(a => {
      const p = polar(a);
      return new T.CircleGeometry(0.024, 20).translate(p.x, p.y, 0);
    })), 0xffdf82),
  ];
  for (const mark of proofMarks) mark.renderOrder = 10;
  function layout(s) {
    const { stage, spin, turn, kind } = s;
    const hexagon = kind === 'six';
    const comparing = kind === 'compare';
    const turning = kind === 'rotation';
    const hub = kind === 'hub';
    const complete = kind === 'answer';
    const named = stage === 'triangle' || (stage === 'adjust' && hexagon);
    const adjust = kind === 'adjust';
    hex.visible = hexagon;
    triangles.forEach((g, i) => { g.visible = i < s.six; });
    equilateral.visible = namedAngle.g.visible = distanceLabel.visible = named;
    const triAngle = start + 60 * s.triangle;
    equilateral.rotation.z = (triAngle - start) * rad;
    namedAngle.g.rotation.z = triAngle * rad;
    distanceLabel.position.copy(polar(triAngle + 30, 0.58));
    hexLights.forEach((m, i) => {
      const age = (1 - s.pulse) * 9 - i;
      m.visible = stage === 'sixFit' && s.pulse > 0 && age >= 0;
      m.material.opacity = Math.max(0, 1 - age / 3);
    });

    const moved = Math.abs(turn) > 0.1;
    moving.g.visible = neighbor.g.visible = comparing;
    moving.g.rotation.z = (start + turn) * rad;
    neighbor.g.rotation.z = (start + pitch) * rad;
    origin.g.visible = comparing && moved;
    origin.g.rotation.z = start * rad;
    for (const part of [moving, neighbor, origin]) {
      part.perpendicular.visible = moved;
      part.major.visible = moved;
    }
    proofMarks.forEach((mark, i) => { mark.visible = comparing && s.proofLine === i; });
    fit.visible = (stage === 'joined' || (stage === 'proof' && s.proofLine === 3)) && s.pulse > 0;
    fitRays.material.opacity = fitLengths.material.opacity = s.pulse;
    majorLight.material.opacity = Math.min(1, (1 - s.pulse) * 5) * s.pulse;

    chords.visible = stage === 'thirtyFit';
    chords.geometry.setDrawRange(0, 6 * Math.min(30, Math.floor((1 - s.pulse) * 40)));
    fixed.visible = anchor.visible = opposite.visible = turning && stage !== 'thirtyFit';
    hubCircle.visible = hub;
    guide.visible = adjust || hub;
    little.g.visible = hub || complete;
    little.g.rotation.z = (start + spin) * rad;
    little.major.visible = little.perpendicular.visible = false;
    // Once the five steps are done the angle is named on the side the divider does not cover.
    const lastHubStart = start + (s.hubSteps >= 5 ? 2 : Math.max(0, s.hubSteps - 1)) * hubStep;
    hubAngle.visible = smallLabel.visible = hub && s.hubSteps > 0;
    hubAngle.rotation.z = lastHubStart * rad;
    hubChords.forEach((m, i) => { m.visible = hub && i < s.hubSteps; });
    mortises.visible = hub;
    smallLabel.position.copy(polar(lastHubStart + hubStep / 2, 0.32));
    pitchLabel.visible = hub || complete;
    pitchLabel.position.copy(polar(start + pitch / 2 + spin, 0.55));

    let count = 0;
    for (let i = 0; i < 30; i++) {
      const sixMark = (hexagon || adjust) && i % 5 === 0 && i / 5 <= s.six;
      if (!s.thirty && !sixMark && i !== 0) continue;
      const a = start + i * pitch + spin;
      tickPose.position.copy(polar(a, 1.006));
      tickPose.rotation.z = (a - 90) * rad;
      tickPose.updateMatrix();
      marks.setMatrixAt(count++, tickPose.matrix);
    }
    marks.count = count;
    marks.instanceMatrix.needsUpdate = true;
    const delta = central(s.width);
    predicted.forEach((m, i) => {
      const age = (1 - s.pulse) * 40 - i;
      const lit = stage === 'thirtyFit' && s.pulse > 0 && age >= 0 && age < 10;
      m.visible = adjust || lit;
      if (m.visible) {
        m.position.copy(polar(start + (i + 1) * delta));
        m.scale.setScalar(lit ? 1 + (1 - age / 10) * 1.35 : i === 29 ? 1.4 : 1);
        m.material.opacity = lit || i === 29 ? 1 : 0.5;
        m.renderOrder = 10;
      }
    });
    thirtieth.visible = adjust;
    thirtieth.position.copy(polar(start + 30 * delta, 1.2));
    smallMarks.forEach((m, i) => {
      const a = start + i * hubStep;
      m.visible = hub && i < s.hubSteps;
      m.position.copy(polar(a, HUB));
      m.rotation.z = (a - 90) * rad;
    });
    labels[0].visible = s.defined;
    labels[0].position.set(-0.065, -0.085, 0.01);
    hexLetters.forEach((label, i) => {
      label.visible = named && (i + 1 === s.triangle || i + 1 === (s.triangle + 1) % 6);
    });
    const angles = [start + spin, start + pitch,
      start + pitch, start + 2 * pitch];
    labels.slice(1).forEach((label, i) => {
      label.visible = i === 0 || comparing;
      label.position.copy(polar(angles[i], comparing && i === 2 ? 0.88 : 1.14));
    });
  }
  return {
    layout, moving, neighbor, hex, triangles,
    dispose() {
      front.traverse((o) => {
        if (o.isSprite) o.material.map.dispose();
      });
    },
  };
}
