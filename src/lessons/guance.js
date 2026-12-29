// 必修第二册 6.4.3 · 正弦定理（第 45–48 页）：岸上两站测一条船，船离 B 站多远。
// One question, one figure: a surveyor walks from station A, always seeing B and the boat 15° apart. His
// steps make the circle through A, B, C; straight across from B the right angles and the diameter appear,
// and the distance falls out. Then the boat sails: the three ratios stay equal to that diameter.
// Every step waits for the student: he walks, turns the telescope, works a side out and taps it to check,
// sails the boat, and brings it home for the answer (DESIGN-数学 第八节).
import * as T from 'three';
import { draggable, clamp } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { mathText } from './kit/richText.js';
import { makeCoast, A, B, c, rad, triangle, gold, blue, cyan, white } from './kit/guanceScene.js';
import './kit/archNotes.css';

const PI = Math.PI,
  TAU = PI * 2;
const dir = [0, Math.sin(1.16), Math.cos(1.16)];
const at = (p, x, y) => [p[0] + x, p[1] + y];
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const towards = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
const wrap = (t) => ((t % TAU) + TAU) % TAU;
const between = (p, q, r) => {
  const d = Math.abs(wrap(towards(p, q) - towards(p, r)));
  return Math.min(d, TAU - d);
};
const km = (x) => x.toFixed(2);
const deg = (t) => Math.round(t / rad) + '°';
const ease = (now, t0, dur) => T.MathUtils.smoothstep(now - t0, 0, dur);
const beat = (now, t0, dur) => (now > t0 && now < t0 + dur ? Math.sin((PI * (now - t0)) / dur) : 0);

// The boat of the question: 15° from A, 45° from B (so 120° at C, and BC = √2).
const HOME = at(B, -1, 1);
// The circle through A, B and the boat; O on the perpendicular bisector of AB.
function circle(p) {
  const y = p[1] - A[1],
    k = (p[0] * p[0] + y * y - (c * c) / 4) / (2 * y);
  return { o: [0, A[1] + k], r: Math.hypot(c / 2, k) };
}
const RING = circle(HOME);
const onRing = (t) => [RING.o[0] + RING.r * Math.cos(t), RING.o[1] + RING.r * Math.sin(t)];
const T_A = wrap(towards(RING.o, A)),          // 150°: where he starts
  T_D = T_A + 60 * rad,          // straight across from B
  T_END = T_A + 205 * rad;
const BINS = 9;          // the walk from A round to the far side, in pieces of 20°

const opening = '岸上 A、B 两站相距 (3 + √3) km。从 A 站看，船和 B 站的夹角是 15°；从 B 站看，船和 A 站的夹角是 45°。船离 B 站多远？';
const statement = '在一个三角形中，各边和它所对角的正弦的比相等';
const answer = '答：船离 B 站 √2 km，约 1.41 km。';
const fr = (n, d) => `<span class="ac-fr"><span>${n}</span><span>${d}</span></span>`;
const theorem = `${fr('a', 'sin A')} = ${fr('b', 'sin B')} = ${fr('c', 'sin C')}`;

export default {
  id: 'guance',
  fig: '海岸观测',
  title: '正弦定理 · 海岸观测站',
  flow: 'explore',
  ask: opening,
  need: 'A、B 是岸上的观测站，C 是船。人、船和仪器都放大了画，距离按 A、B、C 三点算，单位是 km。',
  conclusion: {
    page: 52,
    rect: [56, 628, 375, 702],
    crops: [
      { page: 51, rect: [62, 279, 542, 550] },
      { page: 52, rect: [54, 53, 544, 477] },
      { page: 52, rect: [54, 478, 524, 626] },
      { page: 52, rect: [56, 628, 375, 702] },
      { page: 53, rect: [88, 134, 540, 482] },
    ],
    quote: statement + '。',
    why: '三角形的三个顶点定下一个圆。过一个顶点作直径，就有直角三角形，每条边都等于直径乘它所对角的正弦，所以三个比都等于这个圆的直径。课本用向量证明同一个定理，并且说探索和证明它的方法很多。',
    src: '人教A版必修第二册，第45至48页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group(),
      m = makeCoast(group);
    const fresh = () => ({
      step: 'walk',          // walk → right → askA → swing → askC → askD → sail → askB → home → end
      c: HOME.slice(),
      p: A.slice(),
      t: T_A,          // his place on the circle, when he is on it
      on: true,
      bins: [],
      ring: 0,          // the whole circle is drawn
      dia: false,          // PB is a diameter, right angle at C
      look: 0,          // the telescope: 0 at the boat, 1 at station A
      square: false,          // right angle at A
      sameSin: false,
      diaA: false,          // the diameter through A, for b
      all: false,          // b is found too: the third ratio may stand with the others
      found: false,          // the distance is known
      kinds: [],
    });
    const S = fresh();
    let since = 0,          // when this step began: a double click must not answer the next question too
      from = null,          // where the boat was taken hold of
      stage,
      wasCalm,
      spent = false,          // this drag has already done its work
      pulse = 0,          // the breath of the side or angle to tap
      dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0;
    const T0 = { ring: -Infinity, dia: -Infinity, square: -Infinity, sin: -Infinity, diaA: -Infinity, found: -Infinity, kind: -Infinity };
    const redraw = (ms = 700) => {
      dirty = true;
      drawUntil = Math.max(drawUntil, performance.now() + ms);
    };
    const page = mathPage({
      question: opening,
      sentence: {
        show(big, small) {
          m.engrave(...[big, small].map((h) => {
            const el = document.createElement('div');
            el.innerHTML = (h || '').replace(/<br>/g, '');
            return /<|&/.test(h || '') ? mathText(el) : h || '';
          }));
        },
      },
      leash: 0.16,
      snapshot: () => ({ ...S, c: S.c.slice(), p: S.p.slice(), bins: S.bins.slice(), kinds: S.kinds.slice() }),
      restore: (snap) => {
        Object.assign(S, snap, { step: 'end' });
        for (const k in T0) T0[k] = -Infinity;
        place();
        redraw();
      },
      onReset: () => {
        Object.assign(S, fresh());
        for (const k in T0) T0[k] = -Infinity;
        m.boat.rotation.z = 0;
        aim?.(dir);
        place();
        page.say('船离 B 站多远？', '拖着测量员从 A 站走走看：还有哪里，看船和 B 站的夹角也是 15°？');
        redraw();
      },
    });
    const { later } = page;
    const open = (step) => S.step === step && !page.reviewing;
    function next(step, big, small) {
      S.step = step;
      since = performance.now();
      page.say(big, small);
      place();
      redraw(2400);
    }
    // Where the letters a and b stand; at an acute angle PC runs just outside b, and C takes the room above.
    const acuteNow = () => ['sail', 'askB', 'home', 'end'].includes(S.step) && triangle(S.c).gamma < PI / 2 - 1e-6;
    const aAt = () => at(mix(S.c, B, acuteNow() ? 0.58 : 0.42), S.found ? 0.72 : 0.5, 0.24);
    const bAt = () => (acuteNow() ? at(mix(A, S.c, 0.6), -0.3, 0.2) : at(mix(A, S.c, 0.52), -0.18, 0.28));
    const sails = () => ['sail', 'askB', 'home'].includes(S.step);

    // ---- Where everything stands ----
    const across = (p) => {
      const { o } = circle(p);
      return [2 * o[0] - B[0], 2 * o[1] - B[1]];
    };
    function place() {
      m.boat.position.set(...S.c, 0.415);
      const sailing = sails() || (S.step === 'end' && S.kinds.length);
      m.man.who.visible = !sailing;
      m.man.who.position.set(...S.p, 0);
      const aimC = towards(S.p, S.c),
        aimA = dist(S.p, A) < 0.05 ? aimC : towards(S.p, A);
      m.man.dial.rotation.z = aimC + S.look * Math.atan2(Math.sin(aimA - aimC), Math.cos(aimA - aimC));
      m.left.dial.rotation.z = towards(A, S.c);
      m.right.dial.rotation.z = towards(B, S.c);
      m.sight.visible = S.step === 'swing';
      const L = 2.6,
        d = m.man.dial.rotation.z;
      // Clear of the boat and the stations, which are other things to touch; the letters count as the side.
      m.lay(m.tapA, mix(S.c, B, 0.24), mix(S.c, B, 0.86), at(aAt(), 0.1, 0));
      m.lay(m.tapB, mix(A, S.c, 0.12), mix(A, S.c, 0.8), bAt());
      m.tapC.position.set(...S.c, 0.5);
      m.tapA.visible = S.step === 'askA' || S.step === 'askD';
      m.tapB.visible = S.step === 'askB';
      m.tapC.visible = S.step === 'askC';
      m.lay(m.sight, at(S.p, 0.5 * Math.cos(d), 0.5 * Math.sin(d)), at(S.p, L * Math.cos(d), L * Math.sin(d)));
      dirty = true;
    }

    // ---- What he finds ----
    const chord = () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => later(i * 80, () => sfx.ding(f, { gain: 0.06, decay: 1.8 })));
    const caught = () => {
      navigator.vibrate?.(30);
      sfx.ding(784, { gain: 0.07, decay: 1.3 });
      sfx.clink({ freq: 880, gain: 0.05 });
    };
    function ringDone() {
      spent = true;
      S.ring = 1;
      T0.ring = performance.now();
      sfx.ding(660, { gain: 0.06, decay: 1.2 });
      later(620, () => sfx.ding(880, { gain: 0.06, decay: 1.4 }));
      page.note('ring', '圆', '过 A、B、C 三点作圆。同弧所对的圆周角相等，在这段弧上看 BC，夹角都等于 A = 15°。');
      next('right', '这些地方都在同一段圆弧上，补全的圆正好过 A、B、C。', '有直角就好算：沿着圆走，走到哪里 ∠PCB 正好是 90°？');
    }
    function diameterDone() {
      S.dia = true;
      S.t = T_D;
      S.p = onRing(T_D);
      T0.dia = performance.now();
      caught();
      next('askA', '∠PCB = 90°，PB 正好是直径 d。', '直角三角形 PCB 里，a 等于 d 乘什么？想好了，点 a 对一对。');
    }
    function sideA() {
      T0.dia = performance.now();
      sfx.ding(880, { gain: 0.06, decay: 1.2 });
      page.note('a', '直角三角形', 'PB 是直径，∠PCB = 90°，∠BPC = A，所以 a = <i>d</i> sin A。');
      next('swing', 'a 对着的角 ∠BPC 是 15°：a = d · sin 15°。', '直径 d 有多长？AB 的长是知道的。把望远镜从船转到 A 站看看。');
    }
    function squareDone() {
      S.look = 1;
      S.square = true;
      T0.square = performance.now();
      caught();
      next('askC', 'PB 是直径，∠PAB 也是 90°：c = d · sin 60°。', '∠C 是 120°，和 60° 正好互补，两个正弦有什么关系？点船对一对。');
    }
    function sameSine() {
      S.sameSin = true;
      T0.sin = performance.now();
      sfx.ding(880, { gain: 0.06, decay: 1.2 });
      page.note('c', '直角三角形', 'C 是钝角：PB 是直径，∠PAB = 90°；圆内接四边形对角互补，∠APB = 180° − C，sin(180° − C) = sin C，所以 c = <i>d</i> sin C。');
      next('askD', 'sin 60° = sin 120°，所以 c = d · sin C。', '先算 d，再算 a，sin 15° = sin(45° − 30°)。算好了，点 a 对一对。');
    }
    function distance() {
      S.found = true;
      T0.found = performance.now();
      chord();
      page.note('d', '船距', `C = 180° − 15° − 45° = 120°，<i>d</i> = ${fr('c', 'sin C')} = ${fr('3 + √3', 'sin 120°')} = 2√3 + 2；sin 15° = sin(45° − 30°) = ${fr('√6 − √2', '4')}，a = <i>d</i> sin 15° = √2 ≈ 1.41（km）。`);
      next('sail', 'd ≈ 5.46，a = d · sin 15° ≈ 1.41 km。', `也就是 ${fr('a', 'sin A')} = ${fr('c', 'sin C')} = d。船到了别处还成立吗？抓住船到处开。`);
    }
    const checkSide = () => (S.step === 'askA' ? sideA() : distance());
    const kindOf = (p) => {
      const g = triangle(p).gamma / rad;
      return Math.abs(g - 90) < 0.6 ? '直角' : g > 90 ? '钝角' : '锐角';
    };
    // The boat of the question stood at an obtuse angle; what is still to be seen is the acute one.
    function sailed() {
      const kind = kindOf(S.c);
      if (!S.kinds.includes(kind)) S.kinds.push(kind);
      if (kind === '钝角') page.say('圆变了，两个比还是都等于直径 d。', '再开远些，∠C 会变小。开到正好 90°，停一停。');
      else if (kind === '直角') {
        if (!page.has('right')) {
          caught();
          page.note('right', '直角三角形', 'C 是直角：AB 就是直径，sin C = 1，所以 c = <i>d</i> = <i>d</i> sin C。');
        }
        page.say('∠C = 90°：AB 自己就是直径，sin C = 1，c = d · sin C。', '再开远些，让 ∠C 小于 90° 试试。');
      } else if (!page.has('right')) page.say('∠C 已经小于 90° 了，中间过了直角。', '往回开一点，先停在 ∠C = 90°。');
      else acute();
    }
    function acute() {
      T0.sin = performance.now();
      caught();
      page.note('acute', '直角三角形', 'C 是锐角：同弧所对的圆周角相等，∠APB = C，还是 c = <i>d</i> sin C。直角、钝角最多一个，有就记作 C。');
      next('askB', '∠C 是锐角，∠APB 就等于 C，还是 c = d · sin C。', 'b 对着 ∠B，它等于 d 乘什么？想好了，点 b 对一对。');
    }
    function sideB() {
      S.diaA = S.all = true;
      T0.diaA = performance.now();
      sfx.ding(880, { gain: 0.06, decay: 1.3 });
      page.note('b', '直角三角形', '过 A 作直径 AQ，∠ACQ = 90°，∠Q = B，同理 b = <i>d</i> sin B。');
      next('home', '过 A 作直径 AQ，∠Q = B，b = d · sin B。', '三条边都是 d 乘对角的正弦。把船开回金色的圈里，看三个比变不变。');
    }
    // Home again: the law, and the answer to the question he started from.
    function lawDone() {
      S.c = HOME.slice();
      S.diaA = false;
      m.boat.rotation.z = 0;
      T0.kind = T0.found = performance.now();
      caught();
      chord();
      page.note('law', '正弦定理', `${statement}，即<br>${theorem}。`);
      S.step = 'end';
      page.finish(answer);
      page.say('正弦定理：{a|sin A} = {b|sin B} = {c|sin C}', answer);
      place();
      redraw(2600);
    }

    // ---- Drags ----
    const walking = () => open('walk') || open('right');
    const manDrag = {
      obj: m.man.who,
      cueTarget: m.man.parts,
      plane: 'xy',
      offset: 0.6,
      enabled: () => walking() || open('swing'),          // holding him, too, turns the telescope
      hint: () => (open('swing') ? '按住这条视线，转到 A 站' : open('walk') ? '按住测量员，在岸上拖着走' : open('right') ? '按住测量员，沿着圆走' : ''),
      onStart() {
        spent = false;
      },
      onDrag(q) {
        if (spent) return;
        if (q && open('swing') && dist(S.p, [q.x, q.y]) > 0.5) return swingDrag.onDrag(q);
        if (!q || !walking()) return;
        let t = wrap(towards(RING.o, [q.x, q.y]));
        if (t < T_A - 60 * rad) t += TAU;
        const r = dist(RING.o, [q.x, q.y]);
        if (S.step === 'right') {
          const was = S.t;
          S.t = clamp(t, T_A, T_END);
          S.p = onRing(S.t);
          S.on = true;
          // The right angle catches him, also when the hand rushes past it.
          if (Math.abs(S.t - T_D) < 2.5 * rad || (was - T_D) * (S.t - T_D) < 0) return diameterDone();
        } else {
          // Anywhere on land; near a place that reads 15° his feet settle on it and leave a print.
          t = clamp(t, T_A, T_END);
          S.on = Math.abs(r - RING.r) < 0.2;
          if (S.on) {
            S.t = t;
            S.p = onRing(t);
            const k = Math.floor((t - T_A) / (20 * rad));
            if (k >= 0 && !S.bins.includes(k)) {
              S.bins.push(k);
              sfx.clink({ freq: 640 + 40 * k, gain: 0.025 });
              if (S.bins.length >= 6) return ringDone();
            }
          } else {
            // He stays on the land, clear of station B, and stops where B would come in line with the boat.
            const y0 = Math.min(q.y, 0.5),
              out = Math.max(1, (Math.abs(q.x / 4.68) ** 3.33 + Math.abs(y0 / 4.02) ** 3.33) ** 0.3 / 0.86);
            let to = [q.x / out, y0 / out];
            const near = dist(to, B);
            if (near < 0.9) to = near < 0.05 ? S.p : mix(B, to, 0.9 / near);
            const wide = wrap(towards(to, S.c) - towards(to, B));
            if (to[1] <= 0.55 && wide > 4 * rad && wide < PI) S.p = to;
          }
        }
        place();
        redraw(200);
      },
      onEnd() {
        if (spent) return;
        if (S.step === 'swing') return swingDrag.onEnd();
        if (S.step === 'walk') {
          if (!S.on) {
            if (between(S.p, B, S.c) > 15 * rad) page.say('夹角比 15° 大了。', '离船和 B 站远一点，找回 15°。');
            else page.say('夹角比 15° 小了。', '换个地方走走，让夹角大起来，找回 15°。');
          } else if (S.bins.length > 1) page.say('这里也是 15°，脚印留下了。', '再往前走，还有吗？');
          else page.say('船离 B 站多远？', '再走远些，看看夹角怎么变。');
        } else if (S.step === 'right') {
          if (between(S.c, S.p, B) > PI / 2) page.say('∠PCB 还大于 90°。', '沿着圆接着走，让它变小。');
          else page.say('∠PCB 小于 90° 了。', '沿着圆往回走，让它变大。');
        }
      },
    };
    const swingDrag = {
      obj: m.sight,
      cueTarget: m.man.parts,
      plane: 'xy',
      offset: 0.61,
      enabled: () => open('swing'),
      hint: () => (open('swing') ? '按住这条视线，转到 A 站' : ''),
      onDrag(q) {
        if (!q || !open('swing')) return;
        const c0 = towards(S.p, S.c),
          full = towards(S.p, A) - c0;
        S.look = clamp((towards(S.p, [q.x, q.y]) - c0) / full, 0, 1);
        if (S.look > 0.95) return squareDone();
        place();
        redraw(200);
      },
      onEnd() {
        if (open('swing')) page.say('还没对准 A 站。', '接着转，一直转到 A 站。');
      },
    };
    const boatDrag = {
      obj: m.boat,
      plane: 'xy',
      offset: 0.5,
      enabled: () => open('sail') || open('home') || S.step === 'end',
      hint: () => (open('home') ? '按住船，开回圈里' : sails() ? '按住船，在海上开' : ''),
      onStart() {
        spent = false;
        from = S.c.slice();
        if (!page.reviewing) return;
        page.resume();
        Object.assign(S, { ring: 1, dia: true, square: true, sameSin: true, found: true, diaA: false, all: true, look: 1, kinds: ['看'] });
        page.say('船开到哪里，三个比都等于直径 d。', '抓住船，接着开。');
      },
      onDrag(q) {
        if (!q || spent) return;
        const was = S.c;
        S.diaA = S.diaA && S.step !== 'home';
        const x = clamp(q.x, -1.9, 1.9);
        S.c = [x, clamp(q.y, A[1] + 0.72, A[1] + 2.75)];
        // Not so close in that the circle outgrows the field.
        while (triangle(S.c).gamma > 121 * rad) S.c[1] += 0.02;
        // Nor so far out that it runs off the sea.
        while (triangle(S.c).gamma < 73 * rad) S.c[1] -= 0.02;
        const near90 = (q) => Math.abs(triangle(q).gamma / rad - 90) < 3;
        if (near90(S.c)) {
          if (!near90(was)) sfx.clink({ freq: 720, gain: 0.05 });
          const v = Math.atan2(S.c[1] - A[1], S.c[0]);
          S.c = [(c / 2) * Math.cos(v), A[1] + (c / 2) * Math.sin(v)];
        }
        if (open('home') && dist(S.c, HOME) < 0.2) {
          spent = true;
          return lawDone();
        }
        if (dist(was, S.c) > 0.01) m.boat.rotation.z = towards(was, S.c);
        if (S.step === 'end' && !S.kinds.length) S.kinds = ['看'];
        place();
        redraw(200);
      },
      onEnd() {
        if (spent || !from || dist(from, S.c) < 0.05) return;
        if (open('sail')) sailed();
        else if (open('home')) page.say('船在动，三个比一直相等。', '接着开，开回金色的圈里。');
      },
    };
    const breathe = (k) => {
      pulse = k / 0.09;
      dirty = true;
    };
    const tap = (obj, steps, onTap, hint) => ({ obj, release: true, enabled: () => steps.includes(S.step) && !page.reviewing, onTap: () => performance.now() - since > 450 && onTap(), hint, cuePulse: breathe });
    const taps = [
      tap(m.tapA, ['askA', 'askD'], checkSide, '点 a，对一对'),
      tap(m.tapB, ['askB'], sideB, '点 b，对一对'),
      tap(m.tapC, ['askC'], sameSine, '点船，对一对'),
    ];
    const drags = [manDrag, swingDrag, boatDrag];
    const api = draggable(m.ground, drags, { taps });
    const focus = { walk: m.man.who, right: m.man.who, askA: m.tapA, swing: m.sight, askC: m.tapC, askD: m.tapA, sail: m.boat, askB: m.tapB, home: m.boat };
    const cue = mathActionCue(camera, api, api, () => (page.reviewing ? null : focus[S.step]));

    // ---- The chart ----
    function draw(now) {
      const ink = m.ink,
        { line, arc, label, dot, fill, corner, burst } = ink;
      ink.clear();
      const g = triangle(S.c),
        sailing = !m.man.who.visible,
        ring = circle(S.c),
        d = 2 * ring.r;
      const P = sailing ? across(S.c) : S.p;
      const right = Math.abs(g.gamma - PI / 2) < 1e-6;
      const found = beat(now, T0.found, 2200),
        same = beat(now, T0.sin, 1500);

      // The two right triangles on the diameter.
      if (S.dia && !right) fill([P, S.c, B], 'rgba(255,200,61,' + (0.13 + 0.16 * beat(now, T0.dia, 1500)) + ')');
      if (S.square && !right) fill([P, A, B], 'rgba(92,208,179,' + (0.12 + 0.16 * beat(now, T0.square, 1500)) + ')');
      // Footprints where 15° was seen, then the whole circle drawn in one stroke from both ends.
      if (S.ring) {
        const k = ease(now, T0.ring, 1300);
        const last = T_A + Math.max(...S.bins, 6) * 20 * rad;
        if (k < 1) {
          arc(RING.o, RING.r, T_A, last, white, 0.045);
          arc(RING.o, RING.r, last, last + (TAU - (last - T_A)) * k, white, 0.045);
        } else arc(ring.o, ring.r, 0, TAU, white, 0.04 + 0.035 * Math.max(found, beat(now, T0.kind, 2200)));
      } else {
        for (const k of S.bins) arc(RING.o, RING.r, T_A + k * 20 * rad + 0.02, T_A + (k + 1) * 20 * rad - 0.02, white, 0.05);
      }
      // The sides of the question's triangle, in their colours everywhere.
      line(A, S.c, blue, 0.036 + (S.step === 'askB' ? 0.06 * pulse : 0));
      line(A, B, cyan, 0.04 + 0.03 * beat(now, T0.square, 1500));
      line(S.c, B, gold, 0.05 + 0.05 * Math.max(found, beat(now, T0.dia, 1500), S.step === 'askA' || S.step === 'askD' ? 1.2 * pulse : 0));
      // Where the boat of the question lay: the ring brightens as she comes near.
      if (S.step === 'home') arc(HOME, 0.52, 0, TAU, gold, 0.03 + 0.06 * clamp(1 - dist(S.c, HOME) / 2, 0, 1), true);

      const mid = (p, q, off) => {
        const n = [-(q[1] - p[1]), q[0] - p[0]],
          l = Math.hypot(...n) || 1;
        return [(p[0] + q[0]) / 2 + (n[0] / l) * off, (p[1] + q[1]) / 2 + (n[1] / l) * off];
      };
      const atA = dist(P, A) < 0.3;
      if (!sailing) {
        // What he sees: both sight lines and the angle between them.
        if (!atA) {
          const eye = towards(P, S.c) + S.look * (towards(P, A) - towards(P, S.c));
          if (S.step === 'swing' && !S.square) {
            line(P, S.c, white, 0.02, true);
            line(P, [P[0] + 2.7 * Math.cos(eye), P[1] + 2.7 * Math.sin(eye)], white, 0.05);
          } else line(P, S.c, white, S.square ? 0.022 : 0.03);
          if (!S.dia) line(P, B, white, 0.03);
          const from = towards(P, B),
            seen = S.square || S.step === 'swing' ? eye : towards(P, S.c);
          const wide = wrap(seen - from);
          if (wide > 0.02 && wide < PI) {
            arc(P, 0.95, from, seen, S.square ? cyan : S.on ? gold : white, 0.036);
            const v = from + wide / 2,
              spot = (l) => [P[0] + l * Math.cos(v), P[1] + l * Math.sin(v)];
            // Clear of c on the baseline and of the 45° at B.
            const free = (l) => {
              const [x, y] = spot(l);
              return !(Math.abs(x - 0.55) < 1.15 && Math.abs(y - A[1] + 0.24) < 0.36) && dist([x, y], at(B, -0.75, 0.28)) > 0.5;
            };
            const r = S.square || S.step === 'swing' ? 1.3 : [1.55, 1.25, 0.95, 0.7, 1.9, 2.3].find(free) || 1.55;
            label([P[0] + r * Math.cos(v), P[1] + r * Math.sin(v)], deg(wide), S.square ? cyan : S.on ? gold : white, 0.34);
          }
          if (!S.square) label(at(P, -0.58, -0.4), 'P', white, 0.32, true);
        }
      }
      if (S.dia) {
        const k = sailing ? 1 : ease(now, T0.dia, 700);
        line(P, mix(P, B, k), white, 0.055 + 0.04 * Math.max(found, beat(now, T0.kind, 2200)));
        if (!right) {
          line(P, S.c, white, 0.022);
          if (S.square) line(P, A, white, 0.022);
          corner(S.c, P, B, white, 0.22);
          if (S.square) corner(A, P, B, white, 0.22);
        } else corner(S.c, A, B, white, 0.24);
        dot(ring.o, white, 0.055);
        if (!right) label(sailing ? at(P, -0.32, P[1] > A[1] ? 0.16 : -0.16) : at(P, -0.58, -0.4), 'P', white, 0.32, true);
        const q = acuteNow() && !right ? at(mix(P, B, S.diaA ? 0.3 : 0.62), 0, 0.3) : mid(P, B, ring.o[1] > A[1] - 0.12 ? 0.34 : ring.o[1] > A[1] - 0.7 ? -0.52 : -0.3);
        label(q, S.found ? 'd ≈ ' + km(d) : 'd', white, 0.32, !S.found);
        if (S.dia && !S.square && !sailing) arc(P, 0.95, towards(P, B), towards(P, S.c), gold, 0.036);
      }
      if (S.diaA && sailing) {
        const Q = [2 * ring.o[0] - A[0], 2 * ring.o[1] - A[1]],
          k = ease(now, T0.diaA, 700);
        fill([A, Q, S.c], 'rgba(88,196,221,' + (0.12 + 0.16 * beat(now, T0.diaA, 1500)) + ')');
        line(A, mix(A, Q, k), blue, 0.05);
        line(Q, S.c, white, 0.022);
        corner(S.c, A, Q, blue, 0.22);
        label(at(Q, 0.36, 0.2), 'Q', white, 0.32, true);
      }
      // Angles of the triangle itself.
      const known = !sailing;
      const angA = known ? '15°' : deg(g.alpha),
        angB = known ? '45°' : deg(g.beta);
      arc(A, 0.78, 0, g.alpha, gold, 0.036);
      arc(B, 0.5, PI - g.beta, PI, blue, 0.03);
      label(at(A, 1.12 * Math.cos(g.alpha / 2), Math.max(0.17, 1.12 * Math.sin(g.alpha / 2)) - (known ? 0.02 : 0)), angA, gold, 0.27);
      label(at(B, -0.8 * Math.cos(g.beta / 2), 0.8 * Math.sin(g.beta / 2) - 0.03), angB, blue, 0.26);
      const down = towards(S.c, A),
        turn = wrap(towards(S.c, B) - down);
      if (S.step !== 'walk' || S.ring) {
        if (S.step === 'right' && !S.dia && !atA) {
          // The angle he is after: at the boat, between P and B.
          const f = towards(S.c, P),
            w = wrap(towards(S.c, B) - f);
          arc(S.c, 0.55, f, f + w, white, 0.036);
          label(at(S.c, 0, 0.56), '∠PCB = ' + deg(w), white, 0.32);
        } else if (S.square || sailing) {
          arc(S.c, 0.42, down, down + turn, cyan, 0.036 + 0.05 * Math.max(same, S.step === 'askC' ? pulse : 0));
          // At an acute angle there is room inside it; otherwise above the boat.
          const half = down + turn / 2;
          label(right || g.gamma > PI / 2 ? (S.c[1] > 2.6 ? at(S.c, 0, -0.72) : at(S.c, -0.1, 0.6)) : at(S.c, 0.86 * Math.cos(half), 0.86 * Math.sin(half)), 'C = ' + deg(g.gamma), cyan, 0.32 * (1 + 0.3 * same));
        }
      }
      label(at(A, -0.52, 0.2), 'A', white, 0.34, true);
      label(at(B, 0.55, 0.12), 'B', white, 0.34, true);
      if (!(S.square || sailing || (S.step === 'right' && !S.dia && !atA))) label(at(S.c, 0.05, 0.5), 'C', white, 0.34, true);
      if (!S.diaA) label(aAt(), S.found ? 'a ≈ ' + km(g.a) : 'a = ?', gold, 0.34 * (1 + 0.3 * found));
      label(bAt(), 'b', blue, S.diaA ? 0.38 : 0.3, true);
      label([known ? 0.55 : 0, A[1] - 0.24], known ? 'c = 3 + √3' : 'c ≈ 4.73', cyan, 0.27);

      // While the boat sails, the three ratios stand inside the circle, on the land.
      if (sailing) {
        const y = -2.7,
          glow = beat(now, T0.kind, 2200);
        [
          ['a', 'sin A', g.ratios[0], gold],
          ['b', 'sin B', g.ratios[1], blue],
          ['c', 'sin C', g.ratios[2], cyan],
        ].forEach(([n, q, v, col], i) => {
          if (i === 1 && !S.all) return;
          const x = [-3.55, -0.4, 2.62][i]; // the outer two clear of the circle
          ink.fraction(x, y, n, q, col, 0.27 * (1 + 0.12 * glow));
          label([x + 0.78, y], '≈ ' + km(v), col, 0.285 * (1 + 0.12 * glow));
        });
      }
      // Light where something has just come out.
      burst(S.c, (now - T0.ring - 1200) / 700, white);
      burst(S.c, (now - T0.dia) / 700, white);
      burst(A, (now - T0.square) / 700, white);
      burst(mix(S.c, B, 0.5), (now - T0.found) / 800, gold, 1.3);
      burst(ring.o, (now - T0.kind) / 900, white, 1.6);
      ink.finish();
      dirty = false;
      lastDraw = now;
    }

    // ---- Checks ----
    const V = (x, y) => new T.Vector3(x, y, 0.6);
    const { test, check } = page;
    const drag = (d, path, off = false) => {
      check(d.enabled(), '这一步还不能拖');
      d.onStart?.(V(...path[0]));
      for (const q of path) d.onDrag(V(...q));
      if (!off) d.onEnd(true);
    };
    const walk = (from, to, n = 14) => Array.from({ length: n + 1 }, (_, i) => onRing(from + ((to - from) * i) / n));
    const near = (x, y, e = 1e-6) => Math.abs(x - y) < e;
    test('题目的数', () => {
      const g = triangle(HOME);
      check(near(g.alpha / rad, 15) && near(g.beta / rad, 45) && near(g.gamma / rad, 120) && near(g.a, Math.SQRT2), '船的位置不对');
      check(near(RING.r * 2, 2 * Math.sqrt(3) + 2) && g.ratios.every((r) => near(r, RING.r * 2)), '直径不对');
      check(S.step === 'walk' && page.rowCount() === 1, '开场不对');
    });
    test('走开，夹角就变', () => {
      drag(manDrag, [[-1.2, -0.4]]);
      check(!S.on && between(S.p, B, S.c) > 15.5 * rad, '走近了夹角应变大');
      drag(manDrag, [[-3.6, -1.2]]);
      check(!S.on && between(S.p, B, S.c) < 14.5 * rad, '走远了夹角应变小');
    });
    const touch = (obj) => {
      const t = taps.find((x) => x.obj === obj);
      check(t.enabled(), '这一步还不能点');
      since = 0;
      t.onTap();
    };
    test('找出 15° 的地方', () => {
      drag(manDrag, walk(T_A, T_A + 60 * rad));
      check(!S.ring && near(between(S.p, B, S.c) / rad, 15), '圆上应该是 15°');
      drag(manDrag, walk(T_A + 60 * rad, T_A + 135 * rad));
      check(S.ring && S.step === 'right', '没有连成圆');
    }, 1.6);
    test('没走到直角', () => {
      drag(manDrag, walk(S.t, T_D + 20 * rad));
      check(!S.dia, '不是直角不该算到');
    });
    test('走到 B 的正对面', () => {
      drag(manDrag, walk(S.t, T_D + 1 * rad));
      check(S.dia && near(between(S.c, S.p, B), PI / 2) && near(dist(S.p, B), RING.r * 2), '不是直角或不是直径');
    }, 1);
    test('点 a：a = d sin 15°', () => {
      touch(m.tapA);
      check(S.step === 'swing' && near(RING.r * 2 * Math.sin(15 * rad), Math.SQRT2), 'a 不对');
    }, 1);
    const swingTo = (k) => {
      const a0 = towards(S.p, S.c),
        a1 = towards(S.p, A);
      return [0, 0.3, 0.6, 1].map((q) => {
        const v = a0 + (a1 - a0) * k * q;
        return [S.p[0] + 2 * Math.cos(v), S.p[1] + 2 * Math.sin(v)];
      });
    };
    test('望远镜只转一半', () => {
      drag(swingDrag, swingTo(0.5));
      check(!S.square, '没转到 A 不该算');
    });
    test('望远镜转到 A 站', () => {
      drag(swingDrag, swingTo(1));
      check(S.square && near(between(S.p, A, B) / rad, 60) && near(between(A, S.p, B), PI / 2), 'A 处不是直角');
    }, 1);
    test('点船、点 a：算出船距', () => {
      touch(m.tapC);
      check(S.sameSin && S.step === 'askD', '正弦没有对上');
      touch(m.tapA);
      check(S.found && S.step === 'sail', '还没到开船');
    }, 1);
    test('近处的船（钝角）', () => {
      drag(boatDrag, [[0.5, 1.8], [-0.4, 1.7]]);
      const g = triangle(S.c);
      check(S.step === 'sail' && g.gamma > PI / 2 && g.ratios.every((r) => near(r, 2 * circle(S.c).r)), '钝角时比值不等于直径');
    });
    test('远处的船（锐角）', () => {
      drag(boatDrag, [[0, 2.6], [0.6, 3.5]]);
      check(S.step === 'sail' && !page.has('acute'), '还没看过直角');
      drag(boatDrag, [[0.4, 3.2], [0, A[1] + c / 2]]);
      check(S.step === 'sail' && page.has('right'), '直角没有写下来');
      drag(boatDrag, [[0, 2.6], [0.6, 3.5]]);
      const g = triangle(S.c);
      check(S.step === 'askB' && g.gamma < PI / 2 && g.ratios.every((r) => near(r, 2 * circle(S.c).r)), '锐角时比值不等于直径');
    }, 1);
    test('点 b', () => {
      touch(m.tapB);
      check(S.diaA && S.step === 'home', 'b 没有写出来');
      drag(boatDrag, [[0.8, 3], [0.9, 2.6]]);
      check(S.step === 'home', '没到圈里不该算');
    }, 1);
    test('船开回原处：答和定理', () => {
      drag(boatDrag, [[1.1, 2.2], HOME]);
      check(page.done && page.has('law') && dist(S.c, HOME) < 1e-6, '没有答完或船没回来');
    }, 1);

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.376, d: 0.35, h: 0.042 },
      view: { elev: 66, azim: 0, lookY: 0.02, frameMargin: 1.03, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        leaveMath = mathOwn(group);
        page.mount(u);
        later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        const now = performance.now();
        m.update(now / 1000);
        if ((dirty || now < drawUntil) && now - lastDraw > 24) draw(now);
        page.update();
        cue.update(S.step);
      },
      dispose() {
        leaveMath?.();
        page.dispose();
        if (stage) stage.calm = wasCalm;
        cue.dispose();
        api.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.ground, boat: m.boat, man: m.man.who, drags, ring: onRing, A, B, HOME }) },
    };
  },
};
