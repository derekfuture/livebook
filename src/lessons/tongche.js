import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeWheelScene, hub, tau, notches, PLACE, U, gold, blue, white, jade } from './kit/yunsuScene.js';
import { boardFractions, mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import './kit/yuxian.css';

const EL = 0.25;
const dir = [0, Math.sin(EL), Math.cos(EL)];
const clamp = T.MathUtils.clamp;
const PI = Math.PI,
  END = 2.12 * PI,
  STEP = PI / 12,
  SPEED = 1.4 * PI;
const opening = '筒车的盛水筒离轮轴有多高，随时间怎么变？换个起点、水流快一倍、水筒装远一倍，画出的曲线各怎么变？';
const answer =
  '水筒的高度随时间变化，就是 y = A sin(ωx + φ)：A 管高低，ω 管疏密，φ 管左右。<br>y = 2sin(2x + π/3)：先向左平移 π/3，再把横坐标变为原来的 1/2，最后把纵坐标变为原来的 2 倍。';
const target = { phi: -PI / 6, wi: 4, A: 2 };
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// φ in multiples of π/12, written like the textbook: π/6, −π/3, 5π/12.
function piText(v) {
  const k = Math.round(v / STEP);
  if (!k) return '0';
  const g = gcd(Math.abs(k), 12),
    n = Math.abs(k) / g,
    d = 12 / g;
  return (k < 0 ? '−' : '') + (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d);
}
const wText = (w) => (w === 0.5 ? '1/2' : String(w));
const recip = (w) => (w === 0.5 ? '2' : w === 1 ? '1' : '1/' + w);
const period = (w) => (w === 0.5 ? '4π' : w === 1 ? '2π' : w === 2 ? 'π' : '2π/3');
const formula = (k) => {
  const w = notches[k.wi],
    p = k.phi;
  const inner = (w === 1 ? '' : w === 0.5 ? '1/2' : String(w)) + 'x' + (Math.abs(p) < 1e-9 ? '' : (p > 0 ? ' + ' : ' − ') + piText(Math.abs(p)));
  return 'y = ' + (k.A === 1 ? '' : k.A === 0.5 ? '1/2' : k.A) + 'sin' + (Math.abs(p) < 1e-9 && w === 1 ? ' x' : '(' + inner + ')');
};
export default {
  id: 'tongche',
  fig: '筒车',
  title: '函数 y = A sin(ωx + φ)',
  flow: 'explore',
  ask: opening,
  need: '轮子半径看作 1，轮轴高度是横轴；只看盛水筒离轮轴的高度，轮轴离水面多高先不管。',
  conclusion: {
    page: 239,
    rect: [64, 477, 545, 540],
    crops: [
      { page: 239, rect: [64, 477, 545, 540] },
      { page: 240, rect: [56, 551, 535, 646] },
      { page: 241, rect: [64, 667, 392, 776] },
    ],
    quote:
      '把正弦曲线上的所有点向左（当 φ > 0 时）或向右（当 φ < 0 时）平移|φ|个单位长度，就得到函数 y = sin(x + φ) 的图象……函数 y = sin(ωx + φ) 的周期是 2π/ω……函数 y = A sin(ωx + φ) 的图象，可以看作是把 y = sin(ωx + φ) 图象上所有点的纵坐标伸长（当 A > 1 时）或缩短（当 0 < A < 1 时）到原来的 A 倍（横坐标不变）而得到。',
    why: '盛水筒做匀速圆周运动：起点决定 t = 0 时的角 φ，转速决定每秒转过的角 ω，半径决定高度的最大值 A。转速是 1 时，起点超前 φ，每个高度都提前 φ 出现，曲线左移 φ（转速是 ω 时，角 φ 只要转 φ/ω 的时间，左移的是 φ/ω）；转速变为原来的 ω 倍，到同一位置的时间缩成原来的 1/ω；半径变为原来的 A 倍，每个高度都变为原来的 A 倍。',
    src: '人教A版必修第一册，第231至237页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeWheelScene(group),
      ink = m.ink;
    // What must be in the picture: the stone bed lying flat, and the plane of the curves standing on it.
    const wide = (PLACE.x1 - PLACE.x0 + 0.1) * U;
    for (const [y0, y1, d] of [[PLACE.base, -2.4, PLACE.front - PLACE.back], [-2.4, PLACE.top, 0.4]]) {
      const f = new T.Mesh(new T.BoxGeometry(wide, (y1 - y0) * U, d * U), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      f.position.set(0, ((y0 + y1) / 2 - PLACE.base) * U, d < 1 ? m.board.position.z + 0.6 * U : 0);
      f.raycast = () => {};
      group.add(f);
    }

    const fresh = () => ({ step: 'open', knobs: { phi: 0, wi: 0, A: 1 }, ghosts: [], drawn: null, arrows: null });
    const S = fresh();
    let ui, stage, wasCalm;
    let dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0,
      lastTime = performance.now();
    let run = null,
      morph = null, // the last question: the curve goes through its three changes
      race = null, // two tubes leave Q₀ and Q₁ together: which reaches the same height first
      rest = null, // the wheel turning back to its start after a run
      lift = null, // the gate in the hand, between two notches
      beatAt = -Infinity,
      matchAt = -Infinity,
      askedAt = -Infinity,
      breath = 0;
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 600;
    };
    const plain = (h) => {
      const el = document.createElement('div');
      el.innerHTML = boardFractions(h || '');
      return mathText(el);
    };
    const page = mathPage({
      question: opening,
      sentence: {
        show(big, small) {
          const [head, rest] = small ? [big, small] : big.split('<br>');
          m.engrave(plain(head), plain(rest));
        },
      },
      leash: 0.16,
      snapshot: () => (page.rowCount() ? JSON.parse(JSON.stringify(S)) : fresh()),
      restore: settle,
      onReset() {
        settle(fresh());
        page.say('盛水筒离轮轴有多高，随时间怎么变？', '先开闸：把闸板提到 1，看金箍水筒画出什么曲线。');
      },
    });
    const { say, held, caught } = page;
    const note = (id, head, html, comment) => page.note(id, head, boardFractions(html), comment);
    function settle(state) {
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      run = race = rest = lift = morph = null;
      beatAt = matchAt = -Infinity;
      Object.assign(S, JSON.parse(JSON.stringify(state)));
      place(S.knobs.phi);
      redraw();
    }
    function front() {
      aim(dir);
      if (stage?.viewChanged) stage.resetView();
    }
    function enter(step, big, small) {
      S.step = step;
      askedAt = performance.now();
      front();
      say(big, small);
      redraw();
    }
    // The wheel stands at angle theta; the gate and the ring show the knobs.
    function place(theta) {
      m.wheel.rotation.z = theta;
      m.gateAt(lift ?? S.knobs.wi);
      m.setArm(theta, S.knobs.A);
    }
    // A run: the wheel turns from its start; time runs along x at π per second.
    function start() {
      if (S.drawn) S.ghosts = S.step === 'target' ? [] : [S.drawn];
      S.drawn = null;
      S.arrows = rest = null;
      run = { at: performance.now(), knobs: { ...S.knobs } };
      sfx.clink({ freq: 420, gain: 0.03 });
      if (S.step === 'open') say('水冲着轮子转起来了。', '水筒离轮轴多高，右边就画多高。');
      else if (S.step === 'phi') say('从新的起点转起来了。', '看金线往哪边走。');
      else if (S.step === 'omega') say('转速是 ' + wText(notches[S.knobs.wi]) + '，转起来了。', '看金线变密还是变疏。');
      else if (S.step === 'amp') say('半径是 ' + amount(S.knobs.A) + '，转起来了。', '看金线变高还是变矮。');
      else if (S.step === 'target') say('转起来了。', '看金线和虚线对不对得上。');
      else say('转起来了。', '金线是新的，淡线是刚才的。');
      front();
      redraw();
    }
    // The wheel goes back to its start by the short way, in sight.
    function turnBack(from) {
      const d = from - S.knobs.phi;
      rest = { d: Math.atan2(Math.sin(d), Math.cos(d)), at: performance.now() + 250 };
    }
    // The crest (or, when it is too near the y axis, the trough) on which the correspondences are shown.
    const peak = (phi) => (PI / 2 - phi > 0.6 ? PI / 2 : (3 * PI) / 2);
    const amount = (v) => (v === 0.5 ? '1/2' : String(v));
    // The curve is drawn; the figure stops here and asks what changed.
    function finished(k) {
      run = null;
      turnBack(notches[k.wi] * END + k.phi);
      S.drawn = { ...k };
      const step = S.step;
      beatAt = performance.now();
      if (step === 'open') {
        sfx.ding(784, { gain: 0.062, decay: 0.9 });
        note('sin', '画出曲线', '半径是 1，转速是 1（每秒转过 1 弧度），从 Q₀ 出发：x 秒后转过角 x，水筒离轮轴的高度是 y = sin x。', '半径 1、转速 1、从 Q₀ 出发：<br>高度 y = sin x。');
        enter('phi', '半径 1、转速 1、从 Q₀ 出发：画出的正是 y = sin x。', '换个起点：把轮子往上拨一点再松手。曲线会往哪边走？');
      } else if (step === 'phi') {
        sfx.ding(880, { gain: 0.05, decay: 0.8 });
        const p = k.phi;
        enter('askPhi', '起点拨' + (p > 0 ? '前' : '后') + '了 ' + piText(Math.abs(p)) + '，金线是新画的，淡线是原来的。', '同样的高度，新曲线早到还是晚到？式子怎么写？想好了，点金线对一对。');
      } else if (step === 'omega') {
        const w = notches[k.wi];
        sfx.ding(988, { gain: 0.05, decay: 0.8 });
        enter('askOmega', '转速是 ' + wText(w) + '，曲线变' + (w > 1 ? '密' : '疏') + '了。', '现在转一圈要多长时间，横坐标变成原来的几' + (w > 1 ? '分之几' : '倍') + '？算好了，点金线对一对。');
      } else if (step === 'amp') {
        sfx.ding(1047, { gain: 0.05, decay: 0.8 });
        enter('askAmp', '半径是 ' + amount(k.A) + '，曲线变' + (k.A > 1 ? '高' : '矮') + '了。', '纵坐标变成原来的几' + (k.A > 1 ? '倍' : '分之几') + '，值域是什么，式子怎么写？想好了，点金线对一对。');
      } else if (step === 'done') {
        sfx.ding(880, { gain: 0.05, decay: 0.8 });
        say('这一条是 ' + formula(k) + '。', '拨轮子、提闸板、推水筒，想怎么配就怎么配。');
      } else if (step === 'target') {
        const ok = { A: k.A === target.A, w: k.wi === target.wi, phi: Math.abs(k.phi - target.phi) < 1e-9 };
        if (ok.A && ok.w && ok.phi) return matched();
        sfx.clink({ freq: 420, gain: 0.04 });
        // Left or right can only be judged once the curves are equally close.
        const good = [ok.A && '高低', ok.w && '疏密', ok.w && ok.phi && '左右'].filter(Boolean),
          bad = [!ok.A && '高低', !ok.w && '疏密', ok.w && !ok.phi && '左右'].filter(Boolean);
        say((good.length ? good.join('、') + '对上了，' : '') + bad.join('、') + '还没对上。', '哪一样管它：起点、转速，还是半径？接着调。');
      }
      redraw();
    }
    function matched() {
      matchAt = performance.now();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => page.later(i * 70, () => sfx.ding(f, { gain: 0.062, decay: 1.6 })));
      note(
        'steps',
        '从 y = sin x 到 y = A sin(ωx + φ)',
        '函数 y = A sin(ωx + φ)（A > 0，ω > 0）的图象可以这样得到：先画出函数 y = sin x 的图象；再把正弦曲线向左（或右）平移|φ|个单位长度，得到 y = sin(x + φ) 的图象；然后把曲线上各点的横坐标变为原来的 1/ω 倍（纵坐标不变），得到 y = sin(ωx + φ) 的图象；最后把曲线上各点的纵坐标变为原来的 A 倍（横坐标不变），这时的曲线就是函数 y = A sin(ωx + φ) 的图象。',
        '先平移 |φ|，再把横坐标变为原来的 1/ω 倍，<br>最后把纵坐标变为原来的 A 倍。',
      );
      // The same curve without its φ stays behind, faint: how far apart are the two?
      S.ghosts = [{ ...target, phi: 0 }];
      enter('askOrder', '对上了：A = 2，ω = 3，φ = −π/6。', '要是从淡线 y = 2sin 3x 平移过来，该移多少？算好了，点金线对一对。');
    }
    // The student has worked it out and taps the curve to check.
    function checked() {
      if (performance.now() - askedAt < 450) return;
      const k = S.drawn,
        step = S.step;
      beatAt = performance.now();
      if (step === 'askPhi') {
        const p = k.phi,
          left = p > 0,
          d = piText(Math.abs(p));
        if (!race) {
          // Same moment, two tubes: the one from Q₀ on the faint curve, the one from Q₁ on the gold curve.
          race = { at: beatAt, phi: p, X: peak(p) };
          rest = null;
          say('两筒同时出发，奔同一个高度。', '看谁先到。');
          return redraw();
        }
        race = null;
        turnBack(p + Math.max(peak(p), peak(p) - p));
        S.arrows = { kind: 'phi', phi: p };
        sfx.ding(880, { gain: 0.068, decay: 1 });
        note(
          'phi',
          'φ 对图象的影响',
          '把正弦曲线上的所有点向左（当 φ > 0 时）或向右（当 φ < 0 时）平移|φ|个单位长度，就得到函数 y = sin(x + φ) 的图象。',
          'φ > 0 向左，φ < 0 向右，<br>平移 |φ| 个单位长度。',
        );
        enter('omega', '转到同一高度，Q₁ 出发的' + (left ? '早' : '晚') + '到 ' + d + '：曲线向' + (left ? '左' : '右') + '平移 ' + d + '。', '水流快一倍呢？把闸板提到 2。');
      } else if (step === 'askOmega') {
        const w = notches[k.wi];
        S.arrows = { kind: 'omega', phi: k.phi, w };
        sfx.ding(988, { gain: 0.068, decay: 1 });
        note(
          'omega',
          'ω 对图象的影响',
          '函数 y = sin(ωx + φ) 的周期是 2π/ω，把 y = sin(x + φ) 图象上所有点的横坐标缩短（当 ω > 1 时）或伸长（当 0 < ω < 1 时）到原来的 1/ω 倍（纵坐标不变），就得到 y = sin(ωx + φ) 的图象。',
          '周期是 2π/ω，<br>横坐标变为原来的 1/ω 倍。',
        );
        enter('amp', '转一圈从 2π 秒变成 ' + period(w) + ' 秒：横坐标' + (w > 1 ? '缩短到原来的 ' + recip(w) : '伸长到原来的 ' + recip(w) + ' 倍') + '。', '把水筒装到两倍远：把金箍水筒沿铜杆推到半径 2。');
      } else if (step === 'askAmp') {
        const A = amount(k.A);
        S.arrows = { kind: 'amp', phi: k.phi, w: notches[k.wi], A: k.A };
        sfx.ding(1047, { gain: 0.068, decay: 1 });
        note(
          'amp',
          'A 对图象的影响',
          '把 y = sin(ωx + φ) 图象上所有点的纵坐标伸长（当 A > 1 时）或缩短（当 0 < A < 1 时）到原来的 A 倍（横坐标不变），就得到 y = A sin(ωx + φ) 的图象。值域是 [−A, A]，最大值是 A，最小值是 −A。',
          '纵坐标变为原来的 A 倍，<br>值域是 [−A, A]。',
        );
        note(
          'model',
          '匀速圆周运动的模型',
          '设轮轴为 O₁，t = 0 时盛水筒位于 P₀，以 O₁x 为始边、O₁P₀ 为终边的角为 φ，经过 t s 后运动到点 P，以 O₁x 为始边、O₁P 为终边的角为 ωt + φ，并且有 y = r sin(ωt + φ)。把半径 r 记作 A，时间 t 记作 x，就是 y = A sin(ωx + φ)。',
          '经过 x 秒，水筒从 P₀ 转到 P，角是 ωx + φ，<br>高度 y = A sin(ωx + φ)。',
        );
        enter('target', '每个时刻的高度都是原来的 ' + A + ' 倍，值域 [−' + A + ', ' + A + ']。', '照虚线 y = 2sin(3x − π/6) 配：拨轮子、提闸板、推水筒，各调到多少？');
      } else {
        S.arrows = { kind: 'order' };
        sfx.ding(1047, { gain: 0.068, decay: 1 });
        note('order', '先变疏密，再平移', '3x − π/6 = 3(x − π/18)。一般地，ωx + φ = ω(x + {φ|ω})：转速是 ω，转过角 φ 只要 {φ|ω} 秒。先改疏密再平移，要移 |{φ|ω}|，不是 |φ|。', '先改疏密再平移，<br>要移 |{φ|ω}|，不是 |φ|。');
        enter('sum', '转速是 3，转过 π/6 只要 π/18 秒：向右移 π/18，不是 π/6。', '换一个：y = 2sin(2x + π/3) 怎样由 y = sin x 变来？想好了，点轮子对一对。');
      }
    }
    // The three changes, one after another, each on the wheel and on the curve at once.
    const LEG = 1500,
      stages = [{ phi: 0, wi: 2, A: 1 }, { phi: PI / 3, wi: 2, A: 1 }, { phi: PI / 3, wi: 3, A: 1 }, { phi: PI / 3, wi: 3, A: 2 }],
      words = ['向左平移 π/3。', '横坐标变为原来的 1/2。', '纵坐标变为原来的 2 倍。'];
    function ended() {
      if (performance.now() - askedAt < 450) return;
      S.arrows = null;
      S.ghosts = [];
      S.drawn = null;
      S.knobs = { ...stages[0] };
      rest = null;
      morph = { at: performance.now() + 500, leg: -1 };
      say('从 y = sin x 开始。', '看它一步一步变过去。');
      redraw();
    }
    function morphed(now) {
      const t = (now - morph.at) / LEG,
        leg = Math.floor(t);
      if (leg > 2) {
        morph = null;
        S.knobs = { ...stages[3] };
        S.drawn = { ...stages[3] };
        S.ghosts = [{ ...stages[0] }];
        sfx.ding(1175, { gain: 0.07, decay: 1.4 });
        S.step = 'done';
        page.finish(answer);
        return redraw();
      }
      if (leg >= 0 && leg !== morph.leg) {
        morph.leg = leg;
        S.ghosts = [{ ...stages[leg] }];
        sfx.ding(660 + 110 * leg, { gain: 0.05, decay: 0.8 });
        say(words[leg], '');
      }
      const e = T.MathUtils.smoothstep(t - Math.max(0, leg), 0, 0.7),
        a = stages[Math.max(0, leg)],
        b = leg < 0 ? a : stages[leg + 1];
      const wide = T.MathUtils.lerp(1 / notches[a.wi], 1 / notches[b.wi], e);
      S.knobs = { phi: T.MathUtils.lerp(a.phi, b.phi, e), wi: T.MathUtils.lerp(a.wi, b.wi, e), A: T.MathUtils.lerp(a.A, b.A, e) };
      morph.f = (x) => S.knobs.A * Math.sin(x / wide + S.knobs.phi);
      // The change of ω is a change of the wheel's pace: it makes a turn while it happens.
      morph.spin = leg === 1 ? tau * T.MathUtils.smoothstep(t - 1, 0, 0.92) : 0;
      morph.name = formula(e < 0.6 ? a : b);
    }
    // After the lesson all three stay free: every release draws the new curve over the last one.
    const open = (...steps) => !run && !race && !morph && (page.done || (!page.reviewing && steps.includes(S.step)));
    function back() {
      front();
      if (!page.reviewing) return;
      page.resume();
      Object.assign(S, { step: 'done', arrows: null });
      if (!S.knobs.wi) S.knobs.wi = 2;
      say(answer);
    }
    let grab = null;
    const wheelDrag = held({
      obj: m.wheel,
      plane: 'xy',
      offset: 0.5,
      enabled: () => open('phi', 'target'),
      hint: '拨动轮子，改变金箍水筒的起点',
      onStart(p) {
        back();
        rest = null;
        grab = p ? { a: Math.atan2(p.y - hub[1], p.x - hub[0]), phi: S.knobs.phi } : null;
      },
      onDrag(p) {
        if (!grab) return;
        let d = Math.atan2(p.y - hub[1], p.x - hub[0]) - grab.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const v = clamp(grab.phi + d, -PI / 2, PI / 2),
          to = Math.round(v / STEP) * STEP;
        // Every 15° has a notch the wheel falls into.
        S.knobs.phi = caught(Math.abs(v - to) < 0.055, 900) ? to : v;
        place(S.knobs.phi);
        redraw();
      },
      onEnd(moved) {
        if (!grab || !moved) return;
        const before = grab.phi;
        S.knobs.phi = Math.round(S.knobs.phi / STEP) * STEP;
        place(S.knobs.phi);
        redraw();
        if (S.step === 'phi' && Math.abs(S.knobs.phi) < 1e-9) return say('起点还在 Q₀。', '把金箍水筒再拨远一点。');
        if (Math.abs(S.knobs.phi - before) < 1e-9) return;
        start();
      },
    });
    const gateDrag = held({
      obj: m.gate,
      plane: 'xy',
      offset: 0.6,
      enabled: () => open('open', 'omega', 'target'),
      hint: '上下拖闸板',
      onStart(p) {
        back();
        grab = p ? { y: p.y, wi: S.knobs.wi } : null;
      },
      onDrag(p) {
        if (!grab) return;
        // The first time up to 1; then to 2 or down to 1/2; every notch once the dashed curve is to be matched.
        const lo = S.step === 'open' ? 0 : 1,
          hi = { open: 2, omega: 3 }[S.step] ?? 4,
          v = clamp(grab.wi + (p.y - grab.y) / m.gateStep, lo, hi),
          i = Math.round(v);
        if (caught(Math.abs(v - i) < 0.2, 600 + 90 * i)) lift = i;
        else lift = v;
        S.knobs.wi = i;
        place(S.knobs.phi);
        redraw();
      },
      onEnd(moved) {
        lift = null;
        place(S.knobs.phi);
        redraw();
        if (!grab || !moved) return;
        if (S.step === 'open' && S.knobs.wi !== 2) return say('闸板还没提到 1。', '接着往上提，提到 1。');
        if (S.step === 'omega' && S.knobs.wi === 2) return say('转速还是 1。', '把闸板提到 2。');
        if (S.knobs.wi !== grab.wi) start();
      },
    });
    const ringDrag = held({
      obj: m.ring,
      plane: 'xy',
      offset: 0.54,
      enabled: () => open('amp', 'target'),
      hint: '沿铜杆推拉水筒，改变半径',
      onStart() {
        back();
        grab = { A: S.knobs.A };
      },
      onDrag(p) {
        const a = S.knobs.phi,
          r = clamp((p.x - hub[0]) * Math.cos(a) + (p.y - hub[1]) * Math.sin(a), 0.35, 2.3),
          to = [0.5, 1, 2].find((v) => Math.abs(v - r) < 0.13);
        S.knobs.A = caught(!!to) ? to : r;
        place(S.knobs.phi);
        redraw();
      },
      onEnd(moved) {
        if (!moved) return;
        S.knobs.A = [0.5, 1, 2].reduce((best, v) => (Math.abs(v - S.knobs.A) < Math.abs(best - S.knobs.A) ? v : best), 1);
        place(S.knobs.phi);
        redraw();
        if (S.knobs.A !== grab.A) start();
        else if (S.step === 'amp') say('半径还是 1。', '把水筒沿铜杆推到 2。');
      },
    });
    const drags = [wheelDrag, gateDrag, ringDrag];
    const asking = () => !page.done && !page.reviewing && !run && !race && !morph && S.step.startsWith('ask');
    const summing = () => !page.done && !page.reviewing && S.step === 'sum';
    const tap = (obj, enabled, onTap, hint) => ({
      obj,
      enabled,
      onTap,
      hint,
      release: true,
      cuePulse(v) {
        breath = v / 0.09;
        dirty = true;
      },
    });
    const api = draggable(m.board, drags, { taps: [tap(m.curvePick, asking, checked, '想好了，点一下对一对'), tap(m.wheelPick, summing, ended, '想好了，点一下对一对')] });
    const focus = { open: m.gate, phi: m.wheel, omega: m.gate, amp: m.ring };
    const cue = mathActionCue(camera, api, api, () => (run || race || morph || page.reviewing || page.done ? null : asking() ? m.curvePick : summing() ? m.wheelPick : focus[S.step]));

    const raceEnd = (r) => Math.max(r.X, r.X - r.phi);
    const fn = (k) => (x) => k.A * Math.sin(notches[k.wi] * x + k.phi);
    const ticks = ['π/2', 'π', '3π/2', '2π'];
    // A tick's name goes under the axis, or over it where a curve runs through that place.
    const side = (x, fs) => {
      const hit = (s) => fs.some((f) => [-0.24, -0.12, 0, 0.12, 0.24].some((d) => Math.abs(f(x + d) - s * 0.46) < 0.34));
      return hit(-1) && !hit(1) ? 1 : -1;
    };
    function draw(now) {
      ink.clear();
      // Axes: time to the right of O, the axle's horizontal through the wheel.
      ink.line([hub[0] - 2.05, 0], [-0.3, 0], white, false, 0.02);
      ink.line([-0.3, 0], [END + 0.5, 0], white, false, 0.045);
      ink.line([0, -2.35], [0, 2.5], white, false, 0.045);
      ink.line([END + 0.5, 0], [END + 0.32, 0.09], white, false, 0.035);
      ink.line([END + 0.5, 0], [END + 0.32, -0.09], white, false, 0.035);
      ink.line([0, 2.5], [0.09, 2.32], white, false, 0.035);
      ink.line([0, 2.5], [-0.09, 2.32], white, false, 0.035);
      const shown = [...S.ghosts.slice(-1), run ? run.knobs : S.drawn, S.step === 'target' && target].filter(Boolean).map(fn);
      ticks.forEach((s, i) => {
        const x = ((i + 1) * PI) / 2;
        ink.line([x, -0.07], [x, 0.07], white, false, 0.03);
        ink.label([x, 0], s, white, 0, 0.46 * side(x, shown), 62);
      });
      for (const y of [2, 1, -1, -2]) {
        ink.line([0, y], [0.12, y], white, false, 0.03);
        ink.label([0, y], (y < 0 ? '−' : '') + Math.abs(y), white, -0.25, 0, 62);
      }
      ink.label([END + 0.5, 0], 'x', white, 0.02, -0.3, 69, true);
      ink.label([0, 2.5], 'y', white, 0.22, -0.05, 69, true);
      ink.label([0, 0], 'O', white, -0.18, -0.22, 64, true);
      // The gate's notches.
      notches.forEach((w, i) => {
        if (!i) return;
        ink.label([m.gateX, m.gateLabelY(i)], innerWidth < 760 && w === 0.5 ? '½' : wText(w), i === Math.round(S.knobs.wi) ? gold : white, -0.55, 0.0, innerWidth < 760 ? 34 : i === 1 ? 44 : 54);
      });
      ink.label([m.gateX, m.gateLabelY(4)], 'ω', white, -0.55, 0.45, innerWidth < 760 ? 50 : 69, true);
      // The wheel as circles: radius 1 always; the brass ring's circle when A is not 1.
      const k = run ? run.knobs : S.knobs;
      const x = run ? Math.min(END, ((now - run.at) / 1000) * SPEED) : S.drawn ? END : 0;
      const tr = race ? Math.min(raceEnd(race), ((now - race.at) / 1000) * 1.3) : 0,
        back01 = rest ? 1 - T.MathUtils.smoothstep(clamp((now - rest.at) / 600, 0, 1), 0, 1) : 0;
      const theta = run ? notches[k.wi] * x + k.phi : race ? race.phi + tr : S.knobs.phi + (morph?.spin || 0) + (rest ? rest.d * back01 : 0);
      ink.arc(hub, 1, 0, tau, white, 0.02 + (summing() ? 0.07 * breath : 0));
      if (S.knobs.A !== 1 || k.A !== 1) ink.arc(hub, k.A, 0, tau, gold, 0.035, true);
      ink.line(hub, [hub[0] + 1.25, 0], white, true, 0.018);
      ink.label([hub[0] + 1, 0], 'Q₀', white, 0.36, -0.3, 57, true);
      if (Math.abs(S.knobs.phi) > 1e-9 && S.step !== 'open') {
        ink.arc(hub, 0.42, 0, S.knobs.phi, jade, 0.055);
        ink.label([hub[0], 2.62], 'φ = ' + piText(S.knobs.phi), jade, 0, 0, 64, true);
      }
      const P = [hub[0] + k.A * Math.cos(theta), hub[1] + k.A * Math.sin(theta)];
      ink.line(hub, P, white, false, 0.025);
      ink.dot(P, gold, 0.07);
      if (page.has('model')) ink.label(hub, 'O₁', white, -0.2, -0.24, 52, true); // the board speaks of the axle
      // P₀ and P once the model is on the board; before that Q₁ is where the turned wheel starts.
      if (!race && k.A <= 2) {
        const name = run || (rest && back01 > 0.02) ? (S.step === 'open' || run ? 'P' : '') : page.has('model') ? 'P₀' : Math.abs(S.knobs.phi) > 1e-9 ? 'Q₁' : '';
        if (name) {
          // Past the rim it stands beside the tube, clear of the numbers on the y axis.
          const far = k.A > 1.2,
            c = Math.cos(theta),
            q = Math.sin(theta);
          ink.label(P, name, gold, far ? 0.42 * q - 0.14 * c : 0.36 * c, far ? -0.42 * c - 0.14 * q : 0.36 * q + 0.05, 57, true);
        }
      }
      if (race) {
        const Q = [hub[0] + Math.cos(tr), hub[1] + Math.sin(tr)],
          y = Math.sin(race.X);
        // The height both are heading for, and how far each curve has got.
        ink.line([hub[0], y], [END, y], blue, true, 0.02);
        ink.line(hub, Q, white, true, 0.02);
        ink.curve(Math.sin, 0, tr, white, 0.06);
        ink.dot([tr, Math.sin(tr)], white, 0.11);
        ink.dot([tr, Math.sin(tr + race.phi)], gold, 0.1);
        for (const [at, s] of [[race.X - race.phi, 'G'], [race.X, 'F']]) {
          if (tr < at - 1e-9) continue;
          ink.burst([at, y], (now - race.at - (at / 1.3) * 1000) / 700, s === 'G' ? gold : white, 1);
          ink.label([at, y], s, white, 0, 0.32 * Math.sign(y), 62, true);
        }
      }
      // Earlier curves stay faint; the target is dashed.
      ink.ctx.save();
      S.ghosts.forEach((g, i) => {
        ink.ctx.globalAlpha = i === S.ghosts.length - 1 ? 0.55 : 0.25;
        ink.curve(fn(g), 0, END, white, 0.04);
      });
      ink.ctx.restore();
      if (S.step === 'target') ink.curve(fn(target), 0, END, white, 0.045, true);
      // The curve of this run.
      if (run || S.drawn) {
        const f = fn(run ? run.knobs : S.drawn);          // 手里还没松开时，线还是上一次画的
        ink.curve(f, 0, x, gold, 0.07 + (asking() ? 0.06 * breath : 0));
        if (run) {
          ink.line(P, [x, f(x)], white, true, 0.02);
          ink.dot([x, f(x)], gold, 0.08);
        }
      }
      if (S.drawn && !run && !race && !morph && !(S.step === 'askPhi' || S.step === 'askAmp' || S.step === 'askOmega') && !(S.arrows?.kind === 'order' && innerWidth < 760)) {
        ink.label([innerWidth < 760 ? 4.2 : 4.9, 0], formula(S.drawn), gold, 0, k.A > 1 || page.done ? 2.6 : 2.3, 66, true);
      }
      if (morph?.f) {
        ink.curve(morph.f, 0, END, gold, 0.075);
        ink.label([innerWidth < 760 ? 4.2 : 4.9, 0], morph.name, gold, 0, 2.6, 66, true);
      }
      // The textbook's correspondences, F → G → K → N, on the first crest.
      const a = S.arrows;
      if (a && !run) {
        const t = clamp((now - beatAt) / 700, 0, 1);
        const X = a.kind === 'order' ? PI / 2 : peak(a.phi),
          y = Math.sin(X),
          xF = X,
          xG = X - a.phi,
          xK = xG / (a.w || 1);
        if (a.kind === 'phi') {
          ink.arrow([xF, y], [xF + (xG - xF) * t, y], blue, 0.045);
          ink.label([xF, y], 'F', white, 0.12, 0.34 * y, 62, true);
          ink.label([xG, y], 'G', white, -0.12, 0.34 * y, 62, true);
        } else if (a.kind === 'omega') {
          ink.arrow([xG, y], [xG + (xK - xG) * t, y], blue, 0.045);
          ink.label([xG, y], 'G', white, -0.12, 0.34 * y, 62, true);
          ink.label([xK, y], 'K', white, 0, 0.32 * y, 62, true);
        } else if (a.kind === 'amp') {
          ink.arrow([xK, y], [xK, y * (1 + (a.A - 1) * t)], blue, 0.045);
          ink.label([xK, y], 'K', white, innerWidth < 760 ? 0.55 : 0.4, -0.05, 62, true);
          ink.label([xK, y * a.A], 'N', white, innerWidth < 760 ? 0.55 : 0.4, 0.2 * y, 62, true);
        }
        else if (a.kind === 'order') {
          const F = [PI / 6, 2],
            G = [PI / 6 + PI / 18, 2];
          // Only a hair apart: marked like a measure, from outside.
          for (const q of [F, G]) ink.line([q[0], 0], [q[0], 2.5], blue, true, 0.02);
          ink.arrow([F[0] - 0.42, 2.36], [F[0] - 0.02, 2.36], blue, 0.04);
          ink.arrow([G[0] + 0.42, 2.36], [G[0] + 0.02, 2.36], blue, 0.04);
          ink.label(G, '右移 π/18', white, 0.98, 0.72, 62);
          ink.burst(G, (now - beatAt) / 700, gold, 0.9);
          // The same turn on the wheel.
          ink.arc(hub, 1.5, -PI / 6, -PI / 6 + (PI / 6) * t, blue, 0.05);
        }
        if (a.kind !== 'order') ink.burst(a.kind === 'amp' ? [xK, y * a.A] : [a.kind === 'phi' ? xG : xK, y], (now - beatAt) / 700, gold, 1.1);
      }
      // The match: the five key points of the target light up together.
      if (now - matchAt < 1200) {
        const pulse = clamp(1 - (now - matchAt) / 1100, 0, 1);
        ink.curve(fn(target), 0, END, gold, 0.07 + 0.06 * pulse);
        for (let i = 0; i <= 4; i++) {
          const X = (i * PI) / 2,
            xi = (X + PI / 6) / 3;
          ink.dot([xi, 2 * Math.sin(X)], white, 0.09);
          ink.burst([xi, 2 * Math.sin(X)], (now - matchAt) / 800, gold, 1);
        }
      }
      ink.flush();
      place(theta);
      m.setMate(race ? tr : null);
    }
    const V = (x, y) => new T.Vector3(x, y, 0);
    const add = page.test,
      check = page.check;
    function drag(d, path) {
      check(d.enabled(), '这一步还不能拖');
      d.onStart?.(V(...path[0]));
      for (const q of path.slice(1)) d.onDrag(V(...q));
      d.onEnd?.(true);
    }
    const gateTo = (from, to) => {
      const y0 = m.gate.position.y;
      return [
        [m.gateX, y0],
        [m.gateX, y0 + (to - from) * m.gateStep],
      ];
    };
    const turn = (from, to) => {
      const out = [];
      const n = 10;
      for (let i = 0; i <= n; i++) {
        const a = 0.6 + from + ((to - from) * i) / n;
        out.push([hub[0] + 0.8 * Math.cos(a), hub[1] + 0.8 * Math.sin(a)]);
      }
      return out;
    };
    const waits = (step, rows, words) =>
      check(!run && S.step === step && page.rowCount() === rows && page.saying.includes(words), `${step} 停得不对：${S.step} ${page.rowCount()} ${page.saying}`);
    const touch = () => {
      check(asking() && m.curvePick.visible, '没有停下来等学生想');
      askedAt = -Infinity;
      checked();
      if (race) checked();
    };
    const DRAWN = 2.3;
    add('开场先问问题，闸板没提够不放水', () => {
      waits('open', 1, '闸板');
      drag(gateDrag, gateTo(0, 1));
      waits('open', 1, '还没提到 1');
    });
    add('开闸：画出 y = sin x', () => drag(gateDrag, gateTo(1, 2)), DRAWN);
    add('起点拨到 π/6，画完停住', () => {
      waits('phi', 2, 'sin x');
      drag(wheelDrag, turn(0, PI / 6));
    }, DRAWN);
    add('点曲线对答案，闸板提到 2', () => {
      waits('askPhi', 2, '早到还是晚到');
      touch();
      check(!race, '两筒赛跑没有收住');
      waits('omega', 3, '向左平移 π/6');
      drag(gateDrag, gateTo(2, 3));
    }, DRAWN);
    add('点曲线对答案，铜环推到半径 2', () => {
      waits('askOmega', 3, '几分之几');
      touch();
      waits('amp', 4, '缩短到原来的 1/2');
      const a = S.knobs.phi;
      drag(ringDrag, [
        [hub[0] + Math.cos(a), hub[1] + Math.sin(a)],
        [hub[0] + 2.05 * Math.cos(a), hub[1] + 2.05 * Math.sin(a)],
      ]);
    }, DRAWN);
    add('点曲线对答案，配虚线：起点改到 −π/6', () => {
      waits('askAmp', 4, '值域');
      touch();
      waits('target', 6, '[−2, 2]');
      drag(wheelDrag, turn(PI / 6, -PI / 6));
    }, DRAWN);
    add('没全对上，说清差哪一样', () => {
      waits('target', 6, '疏密还没对上');
      drag(gateDrag, gateTo(3, 4));
    }, DRAWN);
    add('对上以后再问平移多少', () => {
      waits('askOrder', 7, '该移多少');
      touch();
      waits('sum', 8, 'π/18');
      askedAt = -Infinity;
      ended();
    }, 5.4);
    add('三步变完，答问', () => {
      check(page.done && page.has('answer') && page.rowCount() === 9, '没有答完');
    }, 0.3);
    add('走完还能调', () => drag(gateDrag, gateTo(4, 1)), DRAWN);
    add('回看每一行，拖动中重来', () => {
      check(S.drawn?.wi === 1 && S.step === 'done', '走完后调不动');
      const rows = ui.controls.querySelectorAll('.ac-row');
      const steps = ['open', 'open', 'askPhi', 'askOmega', 'askAmp', 'askAmp', 'target', 'askOrder', 'done'];
      rows.forEach((row, i) => {
        row.click();
        check(page.reviewing && S.step === steps[i] && !asking(), `第 ${i + 1} 行回看不对：${S.step}`);
        draw(performance.now());
      });
      rows[0].click();
      drag(gateDrag, gateTo(2, 3));
      check(run && run.knobs.wi === 3, '从第一行接着调，转速成了 0');
      page.reset();
      const [p, q] = gateTo(0, 2);
      gateDrag.onStart(V(...p));
      page.reset();
      gateDrag.onDrag(V(...q));
      gateDrag.onEnd(true);
      waits('open', 1, '闸板');
      check(S.knobs.wi === 0 && !page.done, '重来以后，手里的拖动还在算');
    });
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.47, d: 0.12, h: 0.233 },
      view: { elev: (EL * 180) / PI, azim: 0, lookY: 0.45, frameMargin: 1.0, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        ui.controls.closest('.p-step')?.classList.add('yx-lesson');
        leaveMath = mathOwn(group);
        page.mount(u);
        aim(dir);
        page.later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        page.update();
        m.curvePick.visible = asking();
        m.wheelPick.visible = summing();
        m.curvePick.scale.y = 2 * (S.drawn?.A || 1) + 0.6;
        if (!asking() && !summing()) breath = 0;
        m.tick(Math.min(0.1, (now - lastTime) / 1000), run ? notches[run.knobs.wi] : race ? 1 : morph?.spin ? 2 : 0);
        lastTime = now;
        if (morph) morphed(now);
        if (rest && now - rest.at > 620) rest = null;
        if (race && ((now - race.at) / 1000) * 1.3 > raceEnd(race) + 1) checked();
        if (run && ((now - run.at) / 1000) * SPEED >= END) finished(run.knobs);
        const moving = run || race || morph || rest || now - beatAt < 800 || now - matchAt < 1200;
        if ((dirty || moving || now < drawUntil) && now - lastDraw > 26) {
          draw(now);
          dirty = false;
          lastDraw = now;
        }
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
      debug: { S, redraw, qa: page.qa, m, parts: () => ({ ground: m.board, drags }) },
    };
  },
};
