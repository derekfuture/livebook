import * as T from 'three';
import { TAU, PI, between, distance, lengths, taut, turn, datum, sample, unfoldAt, meter } from './echoMath.js';
import { gold, sea, trace, white, coral } from './echoScene.js';

const O = [0, 0],
  L = [-2, 0],
  R = [2, 0];
const add = (p, dx, dy) => [p[0] + dx, p[1] + dy];
export const mark = (s) => taut(3, 2, s.theta);
const number = (d) => d.toFixed(2);
function dash(pen, a, b) {
  const len = distance(a, b);
  for (let i = 0; i < len; i += 0.17) pen.line(between(a, b, i / len), between(a, b, Math.min(i + 0.09, len) / len));
}

export function diagram(m) {
  const { face, dot, label, sub, pens } = m;
  const { out, back, guides, trace: curve } = pens;
  const line = m.pen('aux', white, 2, 0.87, 11, 700);
  const grid = m.pen('grid', '#9ce3f4', 1, 0.25, 3, 100);
  const axes = m.pen('axes', '#d7f4ff', 2.25, 0.9, 7, 120, true);
  const side = m.pen('side', '#f6f7ff', 3.1, 0.98, 13, 100, true);
  const error = m.pen('warn', coral, 3, 0.94, 12, 160, true);
  const ghost = m.pen('echo', '#64edff', 1.5, 0.32, 4, 450);
  const glint = m.pen('glint', white, 2, 0.85, 16, 168, true);
  const focus = m.pen('focus', trace, 3.5, 1, 14, 200, true);
  const items = {};
  function make(name) {
    const g = (items[name] = new T.Group());
    g.userData.noFrame = true;
    face.add(g);
    return g;
  }
  function part(g, geo, mat, x = 0, y = 0, z = 0.05) {
    const obj = new T.Mesh(geo, mat);
    obj.userData.noFrame = true;
    obj.position.set(x, y, z);
    g.add(obj);
    return obj;
  }
  function paint(color, opacity = 1) {
    return new T.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  }
  // Pick anywhere on the moving leg itself.
  const take = make('take');
  part(take, new T.PlaneGeometry(1, 0.29), paint(sea, 0.14)).renderOrder = 10;
  function showLeg(a, b) {
    take.visible = true;
    take.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    take.position.set(...between(a, b, 0.5), 0);
    take.scale.x = distance(a, b);
  }
  const cross = make('cross'),
    joint = make('joint');
  for (const [g, col] of [
    [cross, white],
    [joint, white],
  ]) {
    const rim = part(g, new T.TorusGeometry(0.205, 0.038, 10, 48), paint(col));
    rim.renderOrder = 18;
    part(g, new T.CircleGeometry(0.209, 32), paint('#2d7d9b', 0.28)).renderOrder = 17;
    if (g === cross)
      for (let i = 0; i < 2; i++) {
        const bar = part(g, new T.PlaneGeometry(0.82, 0.04), paint(col));
        bar.rotation.z = (i * PI) / 2;
        bar.renderOrder = 20;
      }
  }
  const films = {};
  for (const [name, col] of [
    ['gold', gold],
    ['top', sea],
    ['right', sea],
    ['corner', coral],
    ['blue', sea],
  ]) {
    const o = part(make(name), new T.PlaneGeometry(), paint(col, 0.2));
    o.renderOrder = name === 'corner' ? 6 : 4;
    films[name] = o;
  }
  function tint(name, x, y, w, h, opacity) {
    const o = films[name];
    o.parent.visible = true;
    o.position.set(x + w / 2, y + h / 2, 0.03);
    o.scale.set(Math.max(w, 0.001), Math.max(h, 0.001), 1);
    o.material.opacity = opacity;
  }
  const tri = part(make('triangle'), new T.BufferGeometry(), paint(gold, 0.23));
  tri.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
  tri.frustumCulled = false;
  tri.renderOrder = 4;
  function triangle(p, angle = 0, alpha = 0.24) {
    tri.parent.visible = true;
    tri.material.opacity = alpha;
    tri.geometry.attributes.position.array.set([0, 0, 0, ...turn(R, angle), 0, ...turn(p, angle), 0]);
    tri.geometry.attributes.position.needsUpdate = true;
  }
  // Make each sampled curve just once. No use of the standard equation to infer the locus.
  const paths = new Map();
  function locus(c, lo = 0, hi = TAU, angle = 0, a = 3, pen = curve) {
    const key = a + ' ' + c;
    if (!paths.has(key)) {
      paths.set(
        key,
        Array.from({ length: 360 }, (_, i) => taut(a, c, (TAU * i) / 360)),
      );
    }
    const pts = paths.get(key);
    let p = turn(taut(a, c, lo), angle);
    for (let i = Math.ceil((lo * 360) / TAU); i < (hi * 360) / TAU; i++) {
      const q = turn(pts[((i % 360) + 360) % 360], angle);
      if (distance(p, q) > 1e-7) pen.line(p, q);
      p = q;
    }
    const end = turn(taut(a, c, hi), angle);
    if (distance(p, end) > 1e-7) pen.line(p, end);
  }
  // A tangent to a distance-sum contour is perpendicular to the sum of the two unit vectors.
  function heading(p, c) {
    const [u, v] = lengths(c, p);
    return Math.atan2(p[1] * (1 / u + 1 / v), (p[0] + c) / u + (p[0] - c) / v) + PI / 2;
  }
  function boat(p, dir) {
    sub.visible = true;
    sub.position.set(...p, 0);
    sub.rotation.z = dir;
    dot(p, white, 0.21);
  }
  function pinNames(l, r, above = false) {
    const dy = above ? 0.52 : -0.52;
    label(add(l, 0, dy), 'F₁', gold, 0.36);
    label(add(r, 0, dy), 'F₂', sea, 0.36);
  }
  function marker(p, col = white, r = 0.16) {
    line.circle(p, r, false, 40);
    dot(p, col, 0.22);
  }
  function angleMark(p, k = 1, pen = line) {
    pen.path([add(p, 0, 0.164), add(p, 0.164 * k, 0.164), add(p, 0.164 * k, 0)]);
  }
  function frame(t = 1, mode = '') {
    const d = 4.04 * t;
    if (d < 0.01) return;
    axes.line([-d, 0], [d, 0]);
    axes.line([0, -d], [0, d]);
    axes.path([
      [d - 0.18, 0.084],
      [d, 0],
      [d - 0.18, -0.084],
    ]);
    axes.path([
      [-0.084, d - 0.18],
      [0, d],
      [0.084, d - 0.18],
    ]);
    label([d + 0.21, -0.17], 'x', white, 0.35);
    label([0.21, d + 0.19], 'y', white, 0.35);
    if (t < 0.67) return;
    for (let i = 1; i <= 4; i++)
      for (const k of [i, -i]) {
        for (const yz of [false, true]) {
          const p = (v) => (yz ? [v, k] : [k, v]);
          const h = Math.min(d, Math.sqrt(4.1 ** 2 - i * i));
          grid.line(p(-h), p(h));
          axes.line(p(-0.069), p(0.069));
        }
      }
    label([-0.33, mode === 'straight' ? 0.32 : -0.36], 'O', white, 0.31);
    if (mode === 'straight') {
      label([2.5, 0.42], '5/2', white, 0.34);
      label([-0.4, -1.5], '3/2', white, 0.34);
      line.line([-0.94, -1.5], [-0.67, -1.5]);
    } else if (mode === 'subtract' || mode === 'proof') {
      label([-2.21, 0.42], '−c', white, 0.33);
      label([2.19, 0.42], 'c', white, 0.33);
    }
  }
  function pulse(p, u, r = 1) {
    if (u >= 1) return;
    glint.intensity = 1 - u;
    glint.circle(p, 0.1 + 0.67 * u * r, false, 54);
    for (let i = 0; i < 12; i++) {
      const at = (d) => add(p, ...turn([r * d, 0], (TAU * i) / 12));
      glint.line(at(0.18 + 0.64 * u), at(0.41 + 0.51 * u));
    }
  }
  function survey(s, t) {
    const { c, step, theta } = s;
    const [l, r] = m.pins(c);
    const p = taut(3, c, theta);
    const move = step === 'split';
    if (s.far && move) {
      for (const d of [L, R]) {
        marker(d, white, 0.184);
        guides.line(add(d, -0.22, 0), add(d, 0.22, 0));
        guides.line(add(d, 0, -0.22), add(d, 0, 0.22));
      }
    }
    if (step === 'circle') {
      guides.circle(O, 3, false, 220);
      if (s.high > s.low) locus(0, s.low, s.high);
      // One emitted front and one scattered front. Both travel one chart radius per 1.5 s.
      const pulse = (t % 3000) / 1500;
      const echo = pulse <= 1;
      ghost.intensity = 1.6;
      ghost.circle(echo ? O : p, 3 * (echo ? pulse : pulse - 1), true, 190);
      const head = between(O, p, echo ? pulse : 2 - pulse);
      if (!echo) back.line(head, p);
      out.line(O, echo ? p : head);
      boat(p, heading(p, c));
      glint.line(head, between(head, echo ? O : p, 0.126));
      dot(head, echo ? gold : sea, 0.245);
      if (s.high > s.low) label(add(between(O, p, 0.59), -0.27 * Math.sin(theta), 0.27 * Math.cos(theta)), '3', gold);
      return;
    }
    if (move) {
      ghost.intensity = 0.66;
      ghost.circle(O, 3, false, 190);
      dash(guides, [-3.54, 0], [3.54, 0]);
      if (c >= 3) {
        if (c > 3) {
          out.line(l, [3 - c, 0]);
          back.line(r, [c - 3, 0]);
          error.line([3 - c, 0], [c - 3, 0]);
        } else {
          focus.line(l, r);
          for (let i = -5; i <= 5; i++) dot([i / 2, 0], trace, 0.2);
        }
      }
      if (c > 0.7) label([0, p && p[1] < 0 ? 0.395 : -0.395], number(2 * c), white, 0.29);
    } else {
      locus(c, s.low, s.high);
      const [a, b] = lengths(c, p);
      m.measure(3, a - 3);
      label([0, meter - 0.34], '6', white, 0.32);
      if (p[1] > 1.38) {
        label(add(between(l, p, 0.5), -0.36, 0.34), number(a), gold, 0.29);
        label(add(between(r, p, 0.5), 0.36, 0.34), number(b), sea, 0.29);
      }
      if (Math.abs(p[1]) > 1 || s.high - s.low >= TAU - 1e-6) pinNames(l, r, p[1] < 0);
    }
    if (p) {
      out.line(l, p);
      back.line(r, p);
      boat(p, heading(p, c));
    }
  }
  function align(s, p) {
    const [x, y] = s.origin || [-1.22, -1.2];
    cross.visible = true;
    cross.position.set(x, y, 0);
    if (!s.origin) {
      pinNames(L, R, p[1] < 0);
      return;
    }
    const mirror = [2 * x + 2, 0];
    const h = Math.sqrt(4.18 ** 2 - y * y),
      v = Math.sqrt(4.18 ** 2 - x * x);
    dash(line, [-h, y], [h, y]);
    dash(line, [x, Math.max(-v, -2.61)], [x, v]);
    if (Math.abs(x) < 1.07) {
      const side = p[1] > 0 ? -1 : 1;
      const dy = 0.41 * side + (y * side > 0 && y * side < 0.73 ? y : 0);
      for (const f of [L, R]) label([(f[0] + x) / 2, dy], number(Math.abs(f[0] - x)), white, 0.28);
    }
    if (Math.abs(mirror[0]) < 4.1 && Math.abs(mirror[0] - 2) > 0.32) error.circle(mirror, 0.157, false, 40);
    dot(O, white, 0.2);
  }
  // Both squares share the actual lengths of the two rays. The overlapped
  // corner (the return leg squared) travels down to its own side on the ruler.
  function projection(s, p, age) {
    const [d1, d2] = lengths(2, p);
    const x = d1 - 3,
      top = meter + d1;
    const u = [-3, meter],
      v = [x, meter],
      w = [3, meter];
    const foot = [p[0], 0];
    const slide = (t, end) => T.MathUtils.smoothstep(age, t, end);
    const proof = s.step === 'proof';
    const emphasis = proof ? slide(1800, 2440) : 1;
    const height = proof ? 1 : slide(230, 610);
    guides.line(u, w);
    for (const q of [u, w]) line.line(add(q, 0, -0.12), add(q, 0, 0.12));
    label([0, meter - 0.36], '2a', white, 0.36);
    if (emphasis > 0) {
      out.line(L, p);
      back.line(R, p);
      dot(p, white, 0.31);
      label(add(p, 0.21, 0.34), 'M', white, 0.37);
      dash(line, p, between(p, foot, height));
      if (height === 1) {
        angleMark(foot);
        label(add(between(foot, p, 0.46), -0.23, 0), 'y');
        label([p[0], -0.35], 'x', white, 0.32);
      }
      if (proof) {
        side.intensity = Math.sin(PI * slide(1800, 3240));
        side.line(foot, p);
      }
    } else {
      dash(guides, L, p);
      dash(guides, R, p);
    }
    if (!proof) {
      if (age >= 355) showLeg(R, p);
      guides.circle(w, 0.178, false, 36);
      if (s.carry) {
        const [cx, cy, rot] = s.carry;
        const tip = add([cx, cy], -d2 * Math.cos(rot), -d2 * Math.sin(rot));
        back.line([cx, cy], tip);
        dot([cx, cy], white, 0.234);
      }
      return;
    }
    out.line(u, v);
    back.line(v, w);
    dot(v, white, 0.211);
    const h = d1 * slide(0, 670);
    const k = slide(510, 1090);
    const a = 1 - slide(1640, 2590);
    const b = 1 - slide(2390, 2970);
    if (b > 0) {
      const tall = 6 * slide(0, 520);
      dash(guides, u, add(u, 0, tall));
      dash(guides, w, add(w, 0, tall));
      if (tall === 6) dash(guides, add(u, 0, tall), add(w, 0, tall));
      tint('gold', -3, meter, d1, h, 0.25 * b);
      out.path([u, add(u, 0, h), add(v, 0, h), v]);
      tint('right', x, meter, d2, 6 * k, 0.28 * b);
      tint('top', -3, top, 6 * k, d2, 0.28 * b);
      for (let i = 0.15; i <= d2; i += 0.22) {
        grid.line([-3, top + i], [-3 + 6 * k, top + i]);
        grid.line([x + i, meter], [x + i, meter + 6 * k]);
      }
    }
    if (k === 1) {
      const y = top - d1 * slide(2730, 3910);
      const box = [
        [x, y],
        [x, y + d2],
        [3, y + d2],
        [3, y],
        [x, y],
      ];
      if (a > 0) {
        tint('corner', x, top, d2, d2, 0.4 * a);
        error.path(box);
        const center = [x + d2 / 2, top + d2 / 2];
        glint.line(add(center, -0.18, 0), add(center, 0.18, 0));
        glint.line(add(center, 0, -0.18), add(center, 0, 0.18));
      } else {
        tint('blue', x, y, d2, d2, 0.21);
        back.path(box);
      }
    }
  }

  function triangleAt(p, angle, beat) {
    const q = (v) => turn(v, angle);
    triangle(p, angle, 0.2 + 0.23 * beat);
    side.line(O, q(p));
    back.line(O, q(R));
    line.path(
      [
        [0, 0.205],
        [0.205, 0.205],
        [0.205, 0],
      ].map(q),
    );
    label(q(add(p, -0.43, 0.39)), 'P', white, 0.36);
    // Slide along each hypotenuse when its midpoint would put the letter on an axis.
    for (const f of [L, R]) {
      const at = (t) => q(add(between(f, p, t), Math.sign(f[0]) * 0.305, 0.258));
      const pos = [0.5, 0.36, 0.64].map(at).find(([x, y]) => Math.min(Math.abs(x), Math.abs(y)) > 0.23);
      label(pos || at(0.5), 'a', f === L ? gold : sea, 0.39);
    }
    label(q([1.32, 0.32]), 'c', sea, 0.38);
    label(q([0.288, p[1] * 0.53]), 'b', white, 0.38);
    if (beat > 0) pulse(q(p), 1 - beat);
  }

  function unfold(s) {
    frame(1, 'straight');
    const {
      joint: p,
      ends: [a, b],
    } = unfoldAt(s.unfold);
    joint.visible = true;
    joint.position.set(...p, 0);
    dash(guides, datum, [datum[0], 0]);
    dash(guides, datum, [0, datum[1]]);
    dash(guides, L, datum);
    dash(guides, R, datum);
    label(add(datum, 0.45, -0.23), 'M', white, 0.37);
    label([-2, -0.44], '−2', gold, 0.35);
    label([2, 0.43], '2', sea, 0.35);
    dash(guides, [-sample, meter], [sample, meter]);
    out.line(a, p);
    back.line(b, p);
    dot(p, white, 0.21);
    dot(a, gold, 0.23);
    dot(b, sea, 0.23);
    if (s.unfold === 1) {
      m.measure(sample, p[0], false);
      label([0.92, meter - 0.37], '2a = ?', white, 0.32);
    }
  }

  function draw(s, t, age = Infinity, beat = 0) {
    m.clear();
    for (const v of Object.values(items)) v.visible = false;
    const st = s.step;
    if (st === 'circle' || st === 'split' || st === 'trace') {
      survey(s, t);
    } else if (st === 'straight') {
      m.pins(2);
      unfold(s);
    } else if (st === 'scan' || st === 'done') {
      m.scan(sample, 2, s.cursor, s.lo, s.hi, beat);
      marker(datum, white, 0.105);
      label(add(datum, 0.37, -0.22), 'M', white, 0.34);
      if (st === 'done') {
        curve.intensity = 1 + 2 * beat;
        pulse([Math.sign(s.cursor) * sample, 0], 1 - beat);
      }
    } else {
      const alpha = s.angle;
      const [l, r] = m.pins(2, alpha);
      locus(2, 0, TAU, alpha);
      const t = T.MathUtils.smoothstep(age, 0, 355);
      const p = st === 'subtract' && t < 1 ? taut(3, 2, s.from + (s.theta - s.from) * t) : mark(s);
      const q = turn(p, alpha);
      const split = lengths(2, p)[0] - 3;
      if (st === 'origin') {
        align(s, p);
        curve.intensity = 1 + 1.4 * beat;
        out.line(l, p);
        back.line(r, p);
        m.measure(3, split);
        label([0, meter - 0.34], '6', white, 0.32);
        pulse([split, meter], 1 - beat, 0.6);
        boat(p, heading(p, 2));
        pulse(p, 1 - beat);
      } else {
        const setup = st === 'subtract' || st === 'proof';
        const rotating = st === 'turn' || st === 'return';
        frame(st === 'subtract' ? T.MathUtils.smoothstep(age, 0, 370) : 1, st);
        if (rotating) {
          label(add(l, -0.45, -0.45), 'F₁', gold, 0.36);
          label(add(r, 0.45, 0.45), 'F₂', sea, 0.36);
        } else if (st !== 'proof' || age >= 3910) pinNames(l, r, p[1] < -0.32);
        if (setup) projection(s, p, age);
        else {
          out.line(l, q);
          back.line(r, q);
          dot(q, white, 0.292);
          if (rotating) {
            triangleAt(p, alpha, beat);
            if (st === 'turn' && !s.angle) {
              m.measure(3, 0, false);
              label([-1.5, meter + 0.32], 'a', gold, 0.36);
              label([1.5, meter + 0.32], 'a', sea, 0.36);
              pulse([0, meter], 1 - beat, 0.6);
            } else if (st === 'return') {
              if (beat > 0) pulse(r, 1 - beat, 0.78);
            }
          } else {
            curve.intensity = 0.42;
            boat(p, heading(p, 2));
            m.measure(3, split);
            if (beat > 0) {
              const h = 3 - split;
              tint('blue', split, meter, h, h, 0.21 * beat);
              const v = [split, meter],
                w = [3, meter];
              const k = 1 - T.MathUtils.smoothstep(age, 240, 820);
              back.path([v, add(v, 0, h * k), add(w, 0, h * k), w]);
              pulse(v, 1 - beat, 0.72);
            }
          }
        }
      }
    }
    m.flush();
  }
  return { draw, items };
}
