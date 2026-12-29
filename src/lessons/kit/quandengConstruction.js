// Hand tools live in window-plane coordinates. Each gesture moves the same
// visible piece the student picked. A new constraint only enters on contact.
import * as T from 'three';
import {
  vertices,
  distance,
  direction,
  polar,
  angles,
  headings,
  compassRadii,
  contacts,
  unit,
} from './quandengStudies.js';
import { blue, gold, jade, white, lerpPoint } from './quandengInk.js';
import { sfx } from './audio.js';

const [A, B, C] = vertices,
  z = 0.089;
const clamp = T.MathUtils.clamp;
const xy = (p) => [p.x, p.y];
const bank = [
  [-0.94, -0.55],
  [-0.05, -0.59],
];
const names = 'ABC',
  colors = [jade, gold, blue];
const cornerHeading = [0, headings[1], -Math.PI / 2];
const tipRadius = 0.425;
// AC starts past C, so one sweep toward AB meets the ray at C and then at D.
const sweepStart = 2.2,
  crossings = contacts.map((p) => direction(A, p));
const degrees = (a) => Math.round((a * 180) / Math.PI) + '°';
const measure = (d) => String(Math.round((d / unit) * 10) / 10);

export function construction(face, { say, done, redraw, cancelled, front, tapped }) {
  const tools = [],
    bindings = new Map(),
    drags = [];
  let id, phase, armAngles, hitTimes, vertex, original, slide, scale, traced;
  let piecesOnBase, fixedPoint, activeGesture, firstLine;
  let far = 0;
  let revealAt = -Infinity,
    pointAt = -Infinity;
  const now = () => performance.now();
  function material(col) {
    return new T.MeshStandardMaterial({ color: col, roughness: 0.44, metalness: 0.32, side: T.DoubleSide });
  }
  function add(geo, mat, parent = face) {
    const m = new T.Mesh(geo, mat);
    parent.add(m);
    return m;
  }
  function tool(obj) {
    if (!obj.parent) face.add(obj);
    tools.push(obj);
    obj.visible = false;
    const action = () => bindings.get(obj);
    drags.push({
      obj,
      plane: 'xy',
      offset: z,
      enabled: () => obj.visible && bindings.has(obj),
      hint: () => action()?.hint || '',
      onStart(p) {
        if (!action() || !p) return;
        activeGesture = { obj, action: action(), start: xy(p), origin: xy(obj.position) };
      },
      onDrag(p) {
        if (activeGesture?.obj === obj && action() === activeGesture.action && p)
          action().move(xy(p), activeGesture);
      },
      onEnd(moved) {
        const g = activeGesture;
        activeGesture = null;
        if (g?.obj === obj && action() === g.action) g.action.end?.(moved && !cancelled(), g);
      },
    });
    return obj;
  }
  const pinGeo = new T.SphereGeometry(0.048, 16, 10);
  function pin(parent) {
    const m = add(pinGeo, material('#fff0af'), parent);
    m.scale.z = 0.48;
    return m;
  }
  function rod(parent = face) {
    const group = new T.Group();
    parent.add(group);
    const rail = add(new T.BoxGeometry(1, 0.049, 0.023), material('#c6894c'), group);
    const stripe = add(new T.BoxGeometry(1, 0.01, 0.005), material('#f6d898'), group);
    stripe.position.z = 0.015;
    const foot = pin(group),
      tip = pin(group);
    group.userData.segment = (p, q) => {
      const length = distance(p, q);
      group.position.set(...p, parent === face ? z : 0);
      group.rotation.z = direction(p, q);
      rail.position.x = stripe.position.x = length / 2;
      rail.scale.x = stripe.scale.x = length;
      tip.position.set(length, 0, 0.016);
      foot.position.z = 0.016;
      group.visible = true;
    };
    return group;
  }
  const arm = tool(rod());
  function segment(obj, p, q) {
    obj.userData.segment(p, q);
  }
  const knob = tool(pin(face));
  knob.scale.set(1.45, 1.45, 0.62);
  const corners = angles.map((angle, i) =>
    tool(add(new T.CircleGeometry(tipRadius, 40, 0, angle), material(colors[i]))),
  );
  function place(obj, p) {
    obj.visible = true;
    obj.position.set(...p, z);
  }
  function wedge(i, p, heading, r = 1) {
    place(corners[i], p);
    corners[i].rotation.z = heading;
    corners[i].scale.setScalar(r);
  }
  function bind(obj, hint, move, end) {
    bindings.set(obj, { hint, move, end });
  }
  // The lesson may supply the whole first line of a case; later steps speak for themselves.
  function wait(step, line) {
    phase = step;
    bindings.clear();
    say(firstLine || line);
    firstLine = null;
    redraw();
  }
  // Once found, a loose triangle can still be swung or stretched until the next measure is taken.
  function finish(keep = false) {
    if (phase === 'found') return;
    phase = 'found';
    if (!keep) bindings.clear();
    redraw();
    done();
  }
  function clear() {
    tools.forEach((obj) => {
      obj.visible = false;
    });
    bindings.clear();
    id = phase = activeGesture = null;
    revealAt = pointAt = -Infinity;
    fixedPoint = null;
  }
  function sweep(phi) {
    armAngles[0] = phi;
    segment(arm, A, polar(A, compassRadii[0], phi));
  }
  // Two sides: the second one turns about A. One side and one angle: C slides on the ray.
  function loose() {
    const two = id === 'two';
    vertex = C.slice();
    original = vertex.slice();
    far = 0;
    place(knob, vertex);
    if (two) segment(arm, A, vertex);
    else {
      piecesOnBase = [0];
      wedge(0, A, cornerHeading[0], 0.6);
    }
    const line = two ? '拖着臂尖晃一晃，看两条边之间的夹角。' : '拖着亮点沿射线走，看 AC 的长短。';
    wait('vertex', line);
    function move(p, g) {
      const next = [g.origin[0] + p[0] - g.start[0], g.origin[1] + p[1] - g.start[1]];
      vertex = two
        ? polar(A, compassRadii[0], clamp(direction(A, next), 0.16, 2.5))
        : polar(A, clamp(next[0] * Math.cos(headings[0]) + next[1] * Math.sin(headings[0]), 0.32, 1.12), headings[0]);
      place(knob, vertex);
      if (two) segment(arm, A, vertex);
      far = Math.max(far, distance(vertex, original));
      redraw();
    }
    function end(ok) {
      // The hint points at AC, and the bead lies on it: a tap on the bead is a tap on AC.
      if (phase === 'found') return ok ? undefined : tapped?.();
      if (ok && far > 0.105) finish(true);
      else {
        if (ok) say('动得还少，看不出来。|再拖远一些。');
        vertex = original.slice();
        place(knob, vertex);
        if (two) segment(arm, A, vertex);
        redraw();
      }
    }
    bind(knob, two ? '拖臂尖' : '沿射线拖', move, end);
  }
  function slideEdge() {
    slide = -0.49;
    const show = () => segment(arm, polar(A, slide, headings[0]), polar(A, slide + compassRadii[0], headings[0]));
    show();
    front();
    wait('slide', '射线出来了。|把 AC 沿射线往上滑，让下端贴住 A：C 会落在几处？');
    bind(arm, '沿射线滑到 A', (p, g) => {
      if (g.slide === undefined) g.slide = slide;
      slide = clamp(
        g.slide + (p[0] - g.start[0]) * Math.cos(headings[0]) + (p[1] - g.start[1]) * Math.sin(headings[0]),
        -0.78,
        0,
      );
      if (slide > -0.065) {
        slide = 0;
        show();
        fixedPoint = polar(A, compassRadii[0], headings[0]);
        finish();
      } else show();
      redraw();
    });
  }
  // One continuous turn of AC about A. The tip leaves its arc; each crossing of B's ray rings.
  function ssaSweep() {
    sweep(sweepStart);
    traced = [sweepStart, sweepStart];
    front();
    wait('sweep', 'AC 这根铜臂只能绕 A 转。|拖着它慢慢转过去：臂尖会碰到射线几次？');
    bind(arm, '拖着铜臂绕 A 转', (p, g) => {
      // The first contact catches the arm; he lets go, looks, and turns on when he wants to.
      if (g.caught) return;
      const turn = direction(A, p) - (g.last ?? direction(A, g.start));
      g.last = direction(A, p);
      const before = armAngles[0];
      let phi = clamp(before + Math.atan2(Math.sin(turn), Math.cos(turn)), 0.04, Math.PI - 0.04);
      while (hitTimes.length < 2) {
        const goal = crossings[hitTimes.length];
        if ((goal - before) * (goal - phi) > 0) break;
        hitTimes.push(now());
        const second = hitTimes.length === 2;
        sfx.ding(second ? 1480 : 988, { gain: second ? 0.084 : 0.073, decay: 0.62 });
        phi = goal;
        if (second) break;
        g.caught = true;
        say('碰到一次，在 C。|∠B 没夹住 AC，它还能绕 A 转。松手，再接着转，还会碰到吗？');
        break;
      }
      sweep(phi);
      traced = [Math.min(traced[0], phi), Math.max(traced[1], phi)];
      if (hitTimes.length === 2) finish();
      redraw();
    });
  }
  function angleTool() {
    const i = id === 'sas' ? 0 : 1;
    wait('endAngles', '把角片的顶点拖到底边的 ' + names[i] + ' 端，摆出射线。');
    wedge(i, bank[i], cornerHeading[i], 0.83);
    bind(
      corners[i],
      '拿住角片，顶点对齐 ' + names[i],
      (p, g) => {
        place(corners[i], [g.origin[0] + p[0] - g.start[0], g.origin[1] + p[1] - g.start[1]]);
        redraw();
      },
      (ok) => {
        if (ok && distance(xy(corners[i].position), vertices[i]) < 0.18) {
          piecesOnBase.push(i);
          wedge(i, vertices[i], cornerHeading[i], 0.6);
          revealAt = now();
          if (id === 'sas') slideEdge();
          else ssaSweep();
        } else {
          wedge(i, bank[i], cornerHeading[i], 0.83);
          redraw();
          if (ok) say('角片还没贴合，把角片的顶点对准 ' + names[i] + '。');
        }
      },
    );
  }
  // Two angles: drag B along the base; the triangle grows or shrinks, the angles stay.
  function similar() {
    scale = 1;
    far = 0;
    place(knob, B);
    wait('size', '拖着底边右端走，看三角形和两个角。');
    bind(
      knob,
      '沿底边拖动右端点',
      (p, g) => {
        scale = clamp((g.origin[0] + p[0] - g.start[0]) / B[0], 0.45, 1.12);
        place(knob, lerpPoint(A, B, scale));
        far = Math.max(far, Math.abs(scale - 1));
        redraw();
      },
      (ok) => {
        if (phase === 'found') return;
        if (ok && far > 0.09) finish(true);
        else {
          if (ok) say('动得还少，看不出来。|再拖远一些。');
          scale = 1;
          place(knob, B);
          redraw();
        }
      },
    );
  }
  function start(kind, review = false, line = null) {
    clear();
    id = kind;
    firstLine = line;
    piecesOnBase = [];
    armAngles = [];
    hitTimes = [];
    revealAt = now();
    if (id === 'two' || id === 'sa') loose();
    else if (id === 'aa') similar();
    else if (id === 'ssa' && review) {
      piecesOnBase = [1];
      wedge(1, B, cornerHeading[1], 0.6);
      ssaSweep();
    } else angleTool();
    redraw();
  }
  function draw(k, time) {
    if (!id) return;
    if (id !== 'aa') {
      k.line(A, B, gold);
      k.label(A, 'A', white, -0.1, -0.095);
      k.label(B, 'B', white, 0.065, -0.095);
    }
    if (id === 'two' || id === 'sa') {
      k.tri(A, B, original, white, true, 0.012);
      k.tri(A, B, vertex, jade);
      k.label(vertex, 'C', white, 0.07, 0.09);
      const a = direction(A, vertex);
      if (id === 'two') {
        k.arc(A, 0.2, 0, a, blue);
        k.label(polar(A, 0.36, a / 2), degrees(a), blue);
      } else k.label([0.24, 0.37], 'AC=' + measure(distance(A, vertex)), blue);
    }
    for (const [i, obj] of corners.entries()) {
      if (!obj.visible) continue;
      const p = xy(obj.position),
        r = tipRadius * obj.scale.x,
        lo = obj.rotation.z;
      k.arc(p, r, lo, lo + angles[i], colors[i]);
      // In its place the vertex already carries the letter.
      if (distance(p, vertices[i]) > 0.03) k.label(polar(p, r * 0.67, lo + angles[i] / 2), names[i], white);
    }
    piecesOnBase.forEach((i, j) => {
      const t = j === piecesOnBase.length - 1 ? clamp((time - revealAt) / 220, 0, 1) : 1;
      const extent = distance(vertices[i], C) * 1.13;
      k.line(vertices[i], polar(vertices[i], extent * t, headings[i]), blue, true, 0.017);
    });
    // The measured length AC is a math line too, so the tool reads even on the lead came.
    if (phase === 'slide')
      k.line(polar(A, slide, headings[0]), polar(A, slide + compassRadii[0], headings[0]), gold, false, 0.016);
    if (id === 'ssa' && arm.visible) {
      if (phase === 'sweep') k.line(A, polar(A, compassRadii[0], armAngles[0]), gold, false, 0.016);
      // The tip's own trace. When the lesson points at it, the arc and both crossings flare.
      const point = clamp(1 - (time - pointAt) / 1500, 0, 1);
      k.arc(A, compassRadii[0], traced[0], traced[1], white);
      if (point > 0) {
        k.ctx.save();
        k.ctx.globalAlpha = point;
        k.arc(A, compassRadii[0], traced[0], traced[1], gold);
        k.ctx.restore();
      }
      const both = hitTimes.length === 2 ? clamp(1 - (time - hitTimes[1]) / 900, 0, 1) : 0;
      hitTimes.forEach((when, j) => {
        const color = j ? blue : gold,
          p = contacts[j];
        k.wash(A, B, p, j ? 'rgba(88,196,221,' + (0.32 + 0.3 * both) + ')' : 'rgba(255,200,61,' + (0.17 + 0.3 * both) + ')');
        k.tri(A, B, p, color, true, 0.023 + 0.02 * both);
        k.dot(p, color, 0.036);
        k.label(p, j ? 'D' : 'C', white, j ? 0.08 : 0.07, j ? 0.09 : 0.1);
        k.burst(p, (time - when) / 700, color, 1.15);
        if (point > 0) k.burst(p, 1 - point, color, 0.8);
      });
    }
    if (id === 'aa') {
      const pts = vertices.map((p) => lerpPoint(A, p, scale));
      k.tri(...vertices, white, true, 0.014);
      k.wash(...pts, 'rgba(88,196,221,.22)');
      k.tri(...pts, blue);
      for (let i = 0; i < 2; i++) k.arc(pts[i], 0.17, cornerHeading[i], cornerHeading[i] + angles[i], gold);
      k.label(A, 'A', white, -0.1, -0.095);
      k.label(pts[1], 'B', white, 0.065, -0.095);
      k.label(pts[2], 'C', white, 0.07, 0.09);
      k.label([pts[1][0] / 2, -0.12], 'AB=' + measure(distance(A, pts[1])), blue);
    }
    if (fixedPoint) {
      k.tri(A, B, fixedPoint, jade);
      k.dot(fixedPoint);
      k.label(fixedPoint, 'C', white, 0.07, 0.09);
    }
  }
  return {
    start,
    clear,
    draw,
    drags,
    point() {
      pointAt = now();
      redraw();
    },
    cue: () => bindings.keys().next().value,
    get phase() {
      return phase;
    },
    get contactCount() {
      return hitTimes?.length || 0;
    },
  };
}
