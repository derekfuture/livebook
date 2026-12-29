import { Quaternion } from 'three';
import { draggable } from './kit/interact.js';
import { sfx } from './kit/audio.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { buildWheel, rad, polar, chord, central, pitch, ELEV, FACE, HUB } from './kit/chelun-wheel.js';

import { drawWheel } from './kit/chelun-drawing.js';
import './kit/chelun.css';

const definition = '我们把顶点在圆心的角叫作圆心角。';
const symmetry = '圆是中心对称图形，圆心就是它的对称中心。';
const rotation = '把圆绕圆心旋转任意一个角度，所得的图形都与原图形重合，即圆是旋转对称图形。';
const proofText = [
  '我们把 ∠AOB 连同弧 AB 绕圆心 O 旋转，使射线 OA 与 OA′ 重合。',
  '∵ ∠AOB＝∠A′OB′，∴ 射线 OB 与 OB′ 重合。',
  '又 OA＝OA′，OB＝OB′，∴ 点 A 与 A′ 重合，点 B 与 B′ 重合。',
  '因此，弧 AB 与弧 A′B′ 重合，AB 与 A′B′ 重合。于是弧 AB＝弧 A′B′，AB＝A′B′。',
];
const theorem = '在同圆或等圆中，相等的圆心角所对的弧相等，所对的弦也相等。';
const arcResult = '在同圆或等圆中，如果两条弧相等，那么它们所对的圆心角相等，所对的弦相等；';
const chordResult = '在同圆或等圆中，如果两条弦相等，那么它们所对的圆心角相等，所对的优弧和劣弧分别相等。';
const answer =
  '答：能。在同一个轮圈上，弦相等，所对的圆心角就相等。规调好开度，沿轮圈截满三十步正好一圈，相邻两根辐条之间的角就都一样大，不用到中心去量。';
const ending =
  '圆绕圆心转到哪里都和自己重合。就是这一种对称，让同一个圆上的圆心角、弧、弦，只要一样相等，另外两样也相等。';
const ask =
  '三十根辐条要排得一样匀，可它们都汇进毂里，中心的角量不着。手里只有一把规，只能在轮圈上量——这样量，能保证每两根相邻辐条之间的角一样大吗？';
const A = -pitch, width = chord(pitch);
const O = polar(0, 0);
const angle = (p) => Math.atan2(p.y, p.x) / rad;
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const limit = (n, a, b) => Math.max(a, Math.min(b, n));
const easing = (t) => t * t * (3 - 2 * t);
const line = {
  open: '中心的角量不着。只在轮圈上量，能让三十根辐条之间的角都一样大吗？',
  start: '这把规的开度等于轮圈半径。先把它拖到轮圈的 A 上，量一量。',
  six: '六步恰好回到 A！为什么是六步？点一块，看看它的三条边。',
  adjust: '六份太宽，要三十份。把规的活动脚往里收，收到第三十步刚好走完一圈。',
  thirty: '三十条弦一样长了。这回没有等边三角形，辐条之间的角也一样大吗？',
  wheel: '想把两段叠起来比一比。先按住轮子转过半圈，看轮圈还在不在原处。',
  half: '转过半圈，轮圈还在原处：圆是中心对称图形。',
  any: '不转半圈呢？接着按住轮子，随便转一个角度。',
  turned: '圆绕圆心转多少度，都和原来重合。',
  piece: '那就能转着比：把亮着的这一块绕 O 转到旁边，弦、弧和角能一起叠上吗？',
  aligned: '叠上了：弦一样长，辐条之间的圆心角就一样大。',
  reverse: '反过来，先知道圆心角相等，弧和弦也相等吗？点一下这一块，再转一次。',
  proving: '先知道 ∠AOB＝∠A′OB′，把它再转过去。',
  proved: '圆心角相等，所对的弧和弦也整段重合。',
  hub: '中间的毂上也要凿三十个眼。把规拖到毂上，这个开度还合用吗？',
  five: '才五步就回来了。弦还是那么长，圆小了，对的圆心角就大了：得在同圆或等圆中比。',
  back: '把规拖回轮圈，给刚才截好的三十个位置装上辐条。',
  install: '一根一根装进去。',
  done: '能：弦相等，圆心角就相等，每两根相邻辐条之间的角都一样大。',
  free: '转一转轮子：转到哪里，这个角、这段弧、这条弦变了吗？',
};
const sixReason = '三条边都等于轮圈半径，这是等边三角形。轴心的角是 60°，6×60°＝360°。';
export default {
  id: 'chelun',
  fig: '图29.2-3',
  title: '圆心角',
  flow: 'explore',
  ask,
  need: line.start,
  conclusion: {
    page: 132,
    rect: [42, 308, 318, 453],
    quote: [theorem, '同样，还可以得到：', arcResult, chordResult].join(''),
    why: '轮子绕轴转到哪里，轮圈都和原来重合：圆是旋转对称图形。把一个圆心角连同它的弧和弦，转到另一个相等的圆心角上：一条半径对齐，另一条也对齐；半径一样长，两端也对齐，弧和弦就整个叠在一起。反过来也一样：规在轮圈上截出的弦一样长，所对的圆心角就一样大，所以截满三十步正好一圈，辐条就装匀了。<br><br>换到小毂上就不行：同样长的弦，在小圆上对的圆心角大得多。所以这几句话前面都要说“在同圆或等圆中”。',
    src: '课本第 125–126 页《圆心角》。“轮辐三十，以象日月也”出自《考工记·辀人》。',
  },
  create({ camera }) {
    const rig = buildWheel(),
      { root, frame, divider, foot, parked } = rig;
    const drawing = drawWheel(frame);
    const board = document.createElement('div'),
      caption = document.createElement('div');
    board.className = 'chelun-board';
    let ui,
      s,
      drag = null,
      motion = null,
      time = 0,
      resume = null,
      currentSection = '',
      dirty = true;
    const flights = new Map(),
      notes = [];
    function fresh() {
      return {
        stage: 'open',
        kind: 'six', spin: 0, turn: 0, held: '',
        width: 1, six: 0, hubSteps: 0, triangle: 0, defined: false, thirty: false,
        a: parked[0].clone(), b: parked[1].clone(), pulse: 0,
        installed: Array.from({ length: 30 }, (_, i) => (rig.initial.includes(i) ? 1 : 0)),
        caption: line.open, next: line.start,
      };
    }
    function writeLine(el, t) {
      el.replaceChildren();
      // Colour only the named quantities, preserving the textbook sentence verbatim.
      for (const bit of t.split(/(在同圆或等圆中|弧 (?:A′B′|AB)|圆心角|弦心距|弦|优弧|劣弧|弧|∠[A-Z′]+)/g)) {
        if (bit === '在同圆或等圆中' && s.kind === 'hub') {
          const condition = document.createElement('strong');
          condition.textContent = bit;
          el.append(condition);
        } else if (bit.startsWith('弧 ')) {
          const arc = document.createElement('span');
          arc.className = 'chelun-arc length';
          arc.setAttribute('aria-label', bit);
          arc.textContent = bit.slice(2);
          el.append(arc);
        } else if (/^(圆心角|∠)/.test(bit) || /^(弦|弧|优弧|劣弧)/.test(bit)) {
          const term = document.createElement('span');
          term.className = /^(圆心角|∠)/.test(bit) ? 'angle' : 'length';
          term.textContent = bit;
          el.append(term);
        } else el.append(document.createTextNode(bit));
      }
    }
    // What was found, and under it what to do next: both stay until the student acts.
    function say(t, next = '') {
      s.caption = t;
      s.next = next;
      rig.write(t, next);
      writeLine(caption, t);
      const html = caption.innerHTML;
      if (next) {
        const row = document.createElement('div');
        row.className = 'chelun-next';
        writeLine(row, next);
        ui?.status(html + '　' + row.innerHTML);
        caption.append(row);
      } else ui?.status(html);
    }
    function stage(name, kind = s.kind) {
      s.stage = name;
      s.kind = kind;
      dirty = true;
    }
    function feet(a, b) {
      s.a.copy(a);
      s.b.copy(b);
      dirty = true;
    }
    function snapshot() {
      return {
        ...s,
        a: s.a.clone(),
        b: s.b.clone(),
        installed: s.installed.slice(),
        held: '',
      };
    }
    function record(section, t, detail = '') {
      if (currentSection !== section) {
        const h = document.createElement('h3');
        h.textContent = section;
        board.append(h);
        currentSection = section;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      writeLine(btn, t);
      btn.dataset.row = String(notes.length);
      btn.className = 'chelun-line';
      if (detail) {
        const note = document.createElement('small');
        writeLine(note, detail);
        btn.append(note);
      }
      board.append(btn);
      const moment = snapshot();
      moment.caption = t;
      moment.next = '';
      notes.push(moment);
      board.scrollTo({ top: board.scrollHeight, behavior: 'smooth' });
      // On a phone the whole panel scrolls, not the board.
      requestAnimationFrame(() => {
        const sc = board.closest('.p-body');
        if (!sc || !btn.isConnected) return;
        const below = btn.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom + 16;
        if (below > 0) sc.scrollTop += below;
      });
    }
    function animate(duration, step, end) {
      motion = { start: time, duration, step, end };
      step(0);
      dirty = true;
    }
    function transport(a, b) {
      const from = s.a.clone().lerp(s.b, 0.5), to = a.clone().lerp(b, 0.5);
      const arm = s.b.clone().sub(s.a).multiplyScalar(0.5);
      const turn = new Quaternion().setFromUnitVectors(arm.clone().normalize(), b.clone().sub(a).normalize());
      return (t) => {
        const k = easing(t);
        const middle = from.clone().lerp(to, k);
        const half = arm.clone().applyQuaternion(new Quaternion().slerp(turn, k));
        feet(middle.clone().sub(half), middle.add(half));
      };
    }
    function carry(a, b, done, seconds = 0.48) {
      animate(seconds, transport(a, b), done);
    }
    const restMiddle = parked[0].clone().lerp(parked[1], 0.5);
    const restHalf = parked[1].clone().sub(parked[0]).setLength(width / 2);
    const narrowRest = [restMiddle.clone().sub(restHalf), restMiddle.clone().add(restHalf)];
    function beat(frequency) {
      s.pulse = 1;
      land();
      sfx.ding(frequency, { gain: 0.053, decay: 0.62 });
      dirty = true;
    }
    function land() {
      sfx.clink({ freq: 1760, gain: 0.038 });
    }
    function insert(i) {
      if (s.installed[i] === 0 && !flights.has(i)) flights.set(i, time);
    }
    // Alternate the foot which stays planted. Every landing is an intersection
    // of the working circle and the circle swept by the rigid divider.
    function walkCircle(radius, opening, count, key, done) {
      const step = central(opening, radius);
      const pos = (i) => polar(A + i * step, radius);
      s[key] = 1;
      animate((count - 1) * 0.38, (t) => {
        const progress = 1 + t * (count - 1);
        const n = Math.min(count - 1, Math.floor(progress));
        const pivot = pos(n), from = pos(n - 1).sub(pivot), to = pos(n + 1).sub(pivot);
        const swing = wrap(angle(to) - angle(from)) * easing(progress - n);
        const free = pivot.clone().add(polar(angle(from) + swing, opening));
        if (n % 2) feet(free, pivot);
        else feet(pivot, free);
        const landed = Math.floor(progress);
        if (landed > s[key]) {
          if (key === 'six') land();
          else if (landed < count) sfx.clink({ freq: 420, gain: 0.018 });
        }
        s[key] = landed;
      }, done);
    }
    function cutSix() {
      stage('sixWalk');
      carry(polar(A), polar(A + 60), () => walkCircle(1, 1, 6, 'six', () => {
        stage('sixFit');
        beat(880);
        record('探究', '规的开度等于轮圈半径，六步恰好回到起点 A。');
        say(line.six);
      }));
    }
    function inspectTriangle(i) {
      s.triangle = i;
      s.defined = true;
      stage('triangle');
      record('探究', sixReason);
      record('概念', definition, '轴心是圆心 O。沿轮圈的蓝线是这个角所对的弧，连接两端的直线是它所对的弦。');
      say(sixReason);
      // The divider goes back to the first chord; the triangle, its angle, arc and
      // chord stay until the student takes hold of the free foot.
      carry(polar(A), polar(A + 60), () => {
        stage('adjust');
        say(sixReason, line.adjust);
      }, 0.8);
    }
    function fitThirty() {
      drag = null;
      s.held = '';
      s.width = width;
      feet(polar(A), polar(A + pitch));
      s.thirty = true;
      stage('thirtyFit', 'rotation');
      beat(790);
      record('探究', '开度保持不变，第三十步恰好走完一圈，截出的三十条弦相等。');
      say(line.thirty, line.wheel);
      carry(...narrowRest);
    }
    function finishRotation() {
      if (s.stage === 'done') return;
      const start = s.spin;
      if (s.stage === 'half') {
        const from = start - s.halfAt;
        animate(0.3, (t) => { s.spin = s.halfAt + from * (1 - easing(t)); });
        return;
      }
      const completed = s.stage === 'free';
      stage('return');
      animate(0.78, (t) => {
        s.spin = start + wrap(-start) * easing(t);
      }, () => {
        s.spin = 0;
        if (completed) {
          stage('piece', 'compare');
          say(line.turned, line.piece);
        } else {
          stage('wheel');
          say(line.wheel);
        }
      });
    }
    function join() {
      drag = null;
      s.held = '';
      s.turn = pitch;
      stage('joined');
      beat(850);
      record('探究', line.aligned, '沿同一方向转，OA 与 OA′ 重合，A 与 A′ 就重合。从 A′ 往这一边，圆上离它一条弦长的点只有一个，所以 B 与 B′ 重合，两个角就一样大。');
      say(line.aligned, line.reverse);
    }
    // The converse, as the textbook proves it: the angle is given, and the same turn is played once
    // more while each line of the proof is written at the moment it becomes visible.
    function prove() {
      if (s.stage !== 'joined' || motion) return;
      stage('proof');
      say(line.proving);
      const at = [0.2, 0.5, 0.66, 0.82];
      let written = 0;
      animate(6, (t) => {
        s.turn = t < 0.2 ? pitch * (1 - easing(t / 0.2)) : pitch * easing(limit((t - 0.2) / 0.3, 0, 1));
        while (written < 4 && t >= at[written]) {
          s.proofLine = written;
          if (written) land();
          if (written === 3) s.pulse = 1;
          record('证明（反过来，从圆心角相等出发）', proofText[written++]);
        }
      }, () => {
        delete s.proofLine;
        s.turn = pitch;
        stage('hub');
        say(line.proved, line.hub);
      });
    }
    function assemble() {
      record('推论', arcResult);
      record('推论', chordResult);
      stage('install', 'answer');
      say(line.install);
      let next = 0;
      animate(3, (t) => {
        const count = Math.min(30, 1 + Math.floor(30 * t));
        while (next < count) insert((29 + next++) % 30);
      }, () => stage('seating'));
    }
    function cutHub() {
      stage('hubWalk');
      const step = central(s.width, HUB), count = Math.round(360 / step);
      carry(polar(A, HUB), polar(A + step, HUB), () => walkCircle(HUB, s.width, count, 'hubSteps', () => {
        stage('fiveFit');
        sfx.ding(185, { gain: 0.048, decay: 0.42 });
        record('条件', '这样比，要在同圆或等圆中。', '同一开度，在轮圈上对 12°，在毂上对 72°。毂上的五个记号只对得上五个辐位。');
        // Only now does “在同圆或等圆中” mean something.
        record('定理', theorem);
        say(line.five, line.back);
      }));
    }
    function begin(mode, p) {
      if (motion || resume || !p) return;
      drag = { mode, p: p.clone(), a: s.a.clone(), b: s.b.clone(), last: angle(p) };
      if (mode === 'tip') {
        s.kind = 'adjust';
      }
      if (mode === 'wheel' && s.stage === 'thirtyFit') stage('wheel');
      if (mode === 'carry' && s.stage === 'hub') s.kind = 'hub';
      s.held = mode;
      dirty = true;
    }
    function move(p) {
      if (!drag || !p || resume) return;
      const d = drag;
      d.at = p.clone();
      const delta = p.clone().sub(d.p);
      if (d.mode === 'wheel' || d.mode === 'piece') {
        const curr = angle(p), step = wrap(curr - d.last);
        d.last = curr;
        if (d.mode === 'wheel') {
          s.spin += step;
          if (s.stage === 'wheel' && Math.abs(s.spin) >= 179) {
            // The rim catches at half a turn and waits there.
            stage('half');
            s.spin = Math.sign(s.spin) * 180;
            s.halfAt = s.spin;
            drag = null;
            s.held = '';
            beat(700);
            record('探究', symmetry);
            say(line.half, line.any);
          } else if (s.stage === 'half' && Math.abs(s.spin - s.halfAt) > 14) {
            stage('free');
            record('探究', rotation);
            say(line.turned);
          }
        } else {
          const before = s.turn;
          s.turn += step;
          if (Math.abs(wrap(s.turn - pitch)) < 2 ||
            (before < pitch && s.turn >= pitch)) join();
        }
      } else if (d.mode === 'tip') {
        const free = d.b.clone().add(delta);
        const r = limit(Math.hypot(free.x - d.a.x, free.y - d.a.y), 0.055, 1.15);
        const crossed = (r - width) * (s.width - width) <= 0;
        s.width = r;
        feet(d.a, polar(A + central(r)));
        if (crossed || Math.abs(r - width) < 0.022) fitThirty();
      } else {
        feet(d.a.clone().add(delta), d.b.clone().add(delta));
        const hub = s.stage === 'hub';
        // A foot of the divider has to come to its place; then it seats itself.
        const goal = hub ? O : polar(A);
        if ([s.a, s.b].some((q) => q.distanceTo(goal) < (hub ? HUB * 1.1 : 0.15))) seat();
      }
      dirty = true;
    }
    function seat() {
      drag = null;
      s.held = '';
      if (s.stage === 'open') cutSix();
      else if (s.stage === 'fiveFit') carry(polar(A), polar(A + pitch), assemble, 0.5);
      else cutHub();
    }
    function release(cancelled = false) {
      if (!drag) return;
      const d = drag;
      drag = null;
      s.held = '';
      if (d.mode === 'wheel') finishRotation();
      if (d.mode === 'piece') {
        const from = s.turn;
        animate(0.28, (t) => { s.turn = from * (1 - easing(t)); });
      }
      if (d.mode === 'carry') {
        // Let go anywhere on the rim (or on the hub) and it counts too.
        const on = s.stage === 'hub' ? (q) => q.length() < HUB * 1.5 : (q) => Math.abs(q.length() - 1) < 0.12;
        if (!cancelled && s.a.distanceTo(d.a) > 0.3 && [s.a, s.b, d.at].some((q) => q && on(q))) return seat();
        carry(d.a, d.b);
      }
      if (cancelled && d.mode === 'tip') {
        s.width = d.a.distanceTo(d.b);
        feet(d.a, d.b);
      }
      dirty = true;
    }
    s = fresh();
    const controls = [];
    function grip(obj, stages, mode, hint, options = {}) {
      const enabled = () => !resume && !motion && stages.includes(s.stage);
      controls.push({
        obj, plane: 'xy', offset: FACE, enabled,
        hint: () => enabled() ? hint : '',
        onStart: (p) => begin(mode, p), onDrag: move, onEnd: () => release(),
        ...options,
      });
    }
    for (const part of [rig.hinge, ...rig.legs]) {
      grip(part, ['open', 'hub', 'fiveFit'], 'carry', '', {
        cueTarget: divider,
        hint: () => resume || motion ? '' : s.stage === 'hub' ? '把规拖到毂上' : s.stage === 'fiveFit' ? '把规拖回轮圈' :
          s.stage === 'open' ? '拿起规，在轮圈上试量' : '',
      });
    }
    grip(rig.wheel, ['thirtyFit', 'wheel', 'half', 'free', 'done'], 'wheel', '按住轮圈，转一转');
    function surface(face, opacity) {
      return { cueTarget: face, cuePulse(power) { face.material.opacity = opacity + power * 1.15; } };
    }
    grip(drawing.moving.wash, ['piece'], 'piece', '绕 O 转到紧挨着的那一块', surface(drawing.moving.wash, 0.19));
    for (const part of [rig.tips[1], rig.legs[1].children[0]]) {
      grip(part, ['adjust'], 'tip', '把活动脚收向另一只脚', { cueTarget: rig.tips[1], cueGrow: true });
    }
    grip(drawing.neighbor.wash, ['joined'], 'prove', '点一下，再转一次', {
      ...surface(drawing.neighbor.wash, 0.12),
      cueTapOnly: () => true, onStart: undefined, onDrag: undefined, onEnd: undefined, onTap: prove,
    });
    let trianglePoint;
    grip(drawing.hex, ['sixFit'], 'triangle', '点一块，看看三条边', {
      ...surface(drawing.triangles[0].children[0], 0.065),
      cueTapOnly: () => true,
      onStart: (p) => { trianglePoint = p; },
      onDrag: undefined, onEnd: undefined,
      onTap: () => inspectTriangle(Math.floor(((angle(trianglePoint) - A + 360) % 360) / 60)),
    });
    const api = draggable(frame, controls, { onClick: () => true });
    const pointer = {
      ...api,
      // Touching the wheel while looking back returns to where the work was left.
      down(ray, e) {
        if (resume) back();
        return api.down(ray, e);
      },
      up(ray, e) {
        if (e?.type === 'pointercancel') release(true);
        return api.up(ray, e);
      },
    };
    const cue = mathActionCue(camera, pointer, api, () => controls.find((a) => a.enabled())?.obj);
    function layout() {
      rig.placeSpokes(s.installed, s.spin, s.chase);
      rig.setFeet(s.a, s.b);
      drawing.layout(s);
      dirty = false;
    }
    const initialView = frame.quaternion.clone();
    function tick(dt) {
      time += dt;
      // The stage gives the desk a slight mouse parallax. Keep lengths and angles
      // in the image plane once the opening camera move reaches the wheel.
      if (
        initialView.angleTo(camera.quaternion) < 0.13 &&
        frame.quaternion.angleTo(camera.quaternion) > 0.00012
      ) {
        frame.quaternion.copy(camera.quaternion);
        dirty = true;
      }
      if (motion) {
        const m = motion,
          k = limit((time - m.start) / m.duration, 0, 1);
        m.step(k);
        dirty = true;
        if (k >= 1 && motion === m) {
          motion = null;
          m.end?.();
        }
      }
      flights.forEach((start, i) => {
        const k = limit((time - start) / 0.48, 0, 1);
        s.installed[i] = easing(k);
        dirty = true;
        if (k === 1) flights.delete(i);
      });
      if (s.stage === 'seating' && !flights.size && !resume) {
        stage('chase');
        beat(990);
        record('应用', answer);
        say(line.done, line.free);
        const park = transport(...narrowRest);
        animate(
          1.8,
          (t) => {
            s.chase = t * 35;
            park(Math.min(1, 2 * t));
          },
          () => {
            s.chase = null;
            stage('done');
            record('应用', ending);
            ui?.unlock();
          },
        );
      }
      if (s.pulse > 0 && !resume) {
        s.pulse = Math.max(0, s.pulse - dt / 1.45);
        dirty = true;
      }
      if (dirty) layout();
      cue.update(s.stage);
    }
    function restore(pose) {
      s = {
        ...pose,
        a: pose.a.clone(),
        b: pose.b.clone(),
        installed: pose.installed.slice(),
      };
      say(s.caption, s.next);
      stage(s.stage);
      layout();
    }
    const returnBtn = document.createElement('button');
    returnBtn.type = 'button';
    returnBtn.className = 'chelun-resume';
    returnBtn.textContent = '回到刚才的操作';
    returnBtn.hidden = true;
    function back() {
      if (!resume) return;
      const saved = resume;
      resume = null;
      restore(saved.pose);
      motion = saved.motion;
      if (motion) motion.start = time - saved.elapsed;
      for (const [i, elapsed] of saved.flights) flights.set(i, time - elapsed);
      returnBtn.hidden = true;
      board.querySelector('.selected')?.classList.remove('selected');
    }
    returnBtn.onclick = back;
    board.onclick = (e) => {
      const btn = e.target.closest('button[data-row]');
      if (!btn) return;
      if (!resume)
        resume = {
          pose: snapshot(),
          motion,
          elapsed: motion ? time - motion.start : 0,
          flights: Array.from(flights, ([i, t]) => [i, time - t]),
        };
      motion = null;
      drag = null;
      flights.clear();
      cue.reset();
      restore(notes[Number(btn.dataset.row)]);
      board.querySelector('.selected')?.classList.remove('selected');
      btn.classList.add('selected');
      returnBtn.hidden = false;
    };
    function reset() {
      cue.reset();
      motion = drag = resume = null;
      flights.clear();
      notes.length = 0;
      currentSection = '';
      board.replaceChildren();
      returnBtn.hidden = true;
      s = fresh();
      stage('open');
      say(s.caption, s.next);
      ui?.relock?.();
      ui?.go?.(1);
      ui?.need('');
      layout();
    }
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey && !e.target.closest?.('input,textarea'))
        reset();
    };
    addEventListener('keydown', onKey);
    // QA drives the same grip, angular motion, release and animation clock.
    function settle() {
      for (let i = 0; (motion || flights.size) && i < 3000; i++) tick(0.02);
    }
    function transfer(target) {
      const from = s.a.clone();
      begin('carry', from);
      move(target);
      release();
      settle();
    }
    function rotate(mode, center, from, degrees) {
      const d = from.clone().sub(center);
      begin(mode, from);
      for (let i = 1; i <= 80 && drag; i++)
        move(center.clone().add(polar(angle(d) + (degrees * i) / 80, d.length())));
      release();
    }
    function check(expected) {
      if (s.stage !== expected) throw Error('应到 ' + expected + '，实际 ' + s.stage);
    }
    const qa = (name, run, expected) => ({
      name,
      run() {
        run();
        check(expected);
      },
      wait: 0.1,
    });
    const flow = [
      qa('拖规上轮圈，六步闭合', () => {
        transfer(polar(A));
        if (s.six !== 6 || s.defined) throw Error('六步或定义出场时机不对');
      }, 'sixFit'),
      qa('点一块，三边等长', () => {
        inspectTriangle(2);
        settle();
        if (!s.defined || !notes.some((n) => n.caption === definition) || s.next !== line.adjust || s.kind !== 'six') throw Error('缺圆心角定义');
      }, 'adjust'),
      qa('收小开度，第三十步回 A', () => {
        begin('tip', s.b);
        move(polar(A + pitch));
        release();
        settle();
        if (!s.thirty || Math.abs(30 * central(s.width) - 360) > 1e-8) throw Error('三十步未闭合');
      }, 'thirtyFit'),
      qa('轮圈转过半圈，再转一点', () => {
        rotate('wheel', O, polar(85), 214);
        settle();
        check('half');
        rotate('wheel', O, polar(85), 40);
        settle();
        if (![symmetry, rotation].every((t) => notes.some((n) => n.caption === t))) throw Error('缺对称板书');
      }, 'piece'),
      qa('相邻两段叠合', () => {
        rotate('piece', O, polar(A + pitch / 2, 0.8), pitch);
        settle();
        check('joined');
        prove();
        settle();
        if (s.turn !== pitch || !proofText.every(t => notes.some(n => n.caption === t)) ||
          notes.some(n => n.caption === theorem)) throw Error('叠合或板书未完成');
      }, 'hub'),
      qa('同一开度上毂，只走五步', () => {
        transfer(O);
        if (s.hubSteps !== 5 || !notes.some(n => n.caption === theorem) || notes.some(n => n.caption === chordResult)) throw Error('毂上该走五步，再写定理');
      }, 'fiveFit'),
      qa('规拖回轮圈，装辐', () => {
        transfer(polar(A));
        if (s.hubSteps !== 5 || s.installed.some((k) => k !== 1)) throw Error('毂孔或装辐数不对');
      }, 'done'),
    ];
    layout();
    say(s.caption, s.next);
    return {
      group: root,
      card: false,
      place: 'spread',
      scale: 0.78,
      size: { w: 3.1, d: 2.55, h: 2.25 },
      view: { elev: ELEV, azim: 0, lookY: 0.47, frameMargin: innerWidth < 760 ? 1.47 : 1.1 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        ui.el?.classList.add('chelun-page');
        ui.controls.append(returnBtn, board);
        ui.go(1);
        say(s.caption, s.next);
        stage('open');
        ui.need('');
      },
      update: tick,
      dispose() {
        drawing.dispose();
        rig.dispose();
        cue.dispose();
        api.dispose();
        removeEventListener('keydown', onKey);
        ui?.el?.classList.remove('chelun-page');
      },
      debug: {
        get S() {
          return s;
        },
        qa: flow,
        frame,
        reset,
        foot,
        hinge: rig.hinge,
        parts: () => ({ frame }),
        back,
      },
    };
  },
};
