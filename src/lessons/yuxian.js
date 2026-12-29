import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeBridge, M, W, X0, X1, Y0, Y1, TH, LB, LC, LOW, AZ, gold, blue, cyan, white } from './kit/yuxianScene.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { mathText } from './kit/richText.js';
import './kit/yuxian.css';

const EL = 0.17;
const dir = [Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)];
const clamp = T.MathUtils.clamp,
  DEG = Math.PI / 180;
const opening = '城门吊桥 AB 长 34 尺，铁索从桥头 B 拉到城楼上的 C，C 比桥轴 A 高 60 尺。<br>桥从放平吊到和城墙成 41°，铁索要收回多少尺？';
const answer = '吊到 41°：a² = 60² + 34² − 2 × 60 × 34 × cos 41° ≈ 1676.78，a ≈ 41。<br>放平时 a = √4756 ≈ 69，铁索收回约 28 尺。';
// Vectors as the textbook prints them: bold letters, and two-letter vectors with an arrow over them.
const v = (s) => `<b class="vec" style="font-family:Georgia,serif;font-style:italic">${s}</b>`;
const ov = (s) =>
  `<span style="position:relative;display:inline-block;padding-top:.32em">${s}<svg style="position:absolute;left:.04em;top:.02em;width:calc(100% - .04em);height:.38em;overflow:visible" viewBox="0 0 20 6" preserveAspectRatio="none"><path d="M0.5 3H19M15.5 0.6L19.6 3L15.5 5.4" stroke="currentColor" fill="none" stroke-width="1.1" vector-effect="non-scaling-stroke"/></svg></span>`;
const b = LB,
  c = LC,
  bc = b * c;
const fill = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
// Geometry of the bridge, from the angle A (degrees) between it and the wall. A is the origin; C is straight above it.
const Ap = [0, 0],
  Cp = [b * Math.cos(TH), b * Math.sin(TH)];
const Bp = (A) => [c * Math.cos(TH + A * DEG), c * Math.sin(TH + A * DEG)];
const add2 = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
const sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len2 = (p) => Math.hypot(p[0], p[1]);
const unit = (p) => {
  const l = len2(p);
  return [p[0] / l, p[1] / l];
};
const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1];
const dist = (p, q) => len2(sub2(p, q));
// The unit normal of PQ pointing away from R.
const away = (P, Q, R) => {
  const u = unit(sub2(Q, P));
  const n = [-u[1], u[0]];
  return dot2(n, sub2(R, P)) > 0 ? [-n[0], -n[1]] : n;
};
// The one rounded number every area label is built from, so the labels always add up exactly:
// r ≈ bc cos A; the rest of b² is 3600 − r, the rest of c² is 1156 − r, and a² = 4756 − 2r.
const rOf = (A) => Math.round(bc * Math.cos(A * DEG));
const a2True = (A) => b * b + c * c - 2 * bc * Math.cos(A * DEG);
const fmt1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
// A released angle settles on the nearest whole degree whose bc cos A rounds cleanly (within 0.25),
// so every number the caption states is the correct rounding of the true value, not just of the parts.
const cleanAngle = (A, lo, hi) => {
  let best = Math.round(A);
  let gap = Infinity;
  for (let d = Math.ceil(lo); d <= hi; d++) {
    const x = bc * Math.cos(d * DEG);
    if (Math.abs(Math.round(x) - x) <= 0.25 && Math.abs(d - A) < gap) {
      gap = Math.abs(d - A);
      best = d;
    }
  }
  return best;
};

export default {
  id: 'yuxian',
  fig: '城门吊桥',
  title: '余弦定理',
  flow: 'explore',
  ask: opening,
  need: '尺寸是为这道题定的，铁索当作拉直的线。三角形在桥靠你这一边的竖直面里。',
  conclusion: {
    page: 49,
    rect: [64, 76, 384, 203],
    crops: [
      { page: 48, rect: [66, 372, 520, 425] },
      { page: 49, rect: [64, 76, 384, 203] },
      { page: 49, rect: [60, 600, 540, 672] },
    ],
    quote:
      '余弦定理　三角形中任何一边的平方，等于其他两边平方的和减去这两边与它们夹角的余弦的积的两倍．即 a² = b² + c² − 2bc cos A，b² = c² + a² − 2ca cos B，c² = a² + b² − 2ab cos C……如果△ABC中有一个角是直角，例如，C = 90°，这时 cos C = 0．由余弦定理可得 c² = a² + b²，这就是勾股定理．由此可见，余弦定理是勾股定理的推广，而勾股定理是余弦定理的特例．',
    why: '三个角都是锐角时，从 B、C 分别作对边的垂线，b² 和 c² 里各切出一块贴着角 A 的矩形，一边是 b 或 c，另一边是 c cos A 或 b cos A，面积都是 bc cos A；再从 A 作 BC 的垂线，b² 和 c² 剩下的面积两两相等，合起来正好是 a²。所以 A 是锐角时 a² 比 b² + c² 少 2bc cos A；直角时 cos A = 0，就是勾股定理；钝角时 cos A < 0，a² 反而多出 −2bc cos A。课本先求的是 c：用向量 c = a − b 自己和自己作数量积，一步算出 c² = a² + b² − 2ab cos C，什么角都成立；这一页求的是 a，把字母换一换就是 a² = b² + c² − 2bc cos A；B 或 C 是钝角时图切不成这样，式子照样对。吊桥长 34 尺、城墙上 60 尺，吊到 41° 时铁索约 41 尺，放平时约 69 尺，收回约 28 尺。《武经总要》里记着这种吊桥，用铁索系在城楼上；它的铁索先绕过门前的两根立柱，这里省去了。',
    src: '人教A版必修第二册，第42至44页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeBridge(group),
      ink = m.ink;
    // An invisible box over the model and its sign, for framing only.
    const frame = new T.Mesh(new T.BoxGeometry(W + 2, Y1 - Y0 - 1, 30), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    frame.position.set((X0 + X1) / 2, (Y0 + Y1) / 2 + 0.5, 0);
    frame.raycast = () => {};
    m.ground.add(frame);

    const fresh = () => ({
      step: 'turn',
      A: 41,
      lo: 41,
      hi: 41,
      cutB: false, // the altitude from B has been drawn
      cutC: false,
      cutA: false,
      known: 0, // how many of the pieces the student has worked out
      vec: false,
      arrowA: false,
      lake: false, // BC has been worked out
    });
    const S = fresh();
    let ui, stage, wasCalm;
    let dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0,
      rubber = null,
      grip = null, // the step in which the hand took hold; null once the figure has caught
      held = false,
      askedAt = -Infinity,
      breath = 0;
    const never = () => ({ right: -Infinity, cutB: -Infinity, cutC: -Infinity, cutA: -Infinity, vec: -Infinity, back: -Infinity, lake: -Infinity, known: -Infinity });
    let at = never();
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 600;
    };
    const page = mathPage({
      question: opening,
      sentence: {
        show(big, small) {
          const [head, rest] = small ? [big, small] : big.split('<br>');
          const plain = (h) => {
            const el = document.createElement('div');
            el.innerHTML = (h || '').replace(/<(?=[^a-z/])/g, '&lt;');
            return mathText(el);
          };
          m.engrave(plain(head), plain(rest));
        },
      },
      leash: 0.16,
      snapshot: () => (page.rowCount() ? { ...S } : fresh()),
      restore: settle,
      onReset() {
        settle(fresh());
        page.say('吊到 41°，铁索要收回多少尺？', '先按住桥头 B，把桥放一放、吊一吊：夹角一变，铁索 a 怎么变？');
      },
    });
    function settle(state) {
      grip = rubber = null;
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      Object.assign(S, state);
      at = never();
      place();
      redraw();
    }
    function chord(...notes) {
      notes.forEach((n, i) => page.later(i * 75, () => sfx.ding(n, { gain: 0.066, decay: 1.4 })));
    }
    // One act of the student: the figure answers at once, says one thing, and waits for his next act.
    function enter(step, big, small) {
      S.step = step;
      grip = rubber = null;
      askedAt = performance.now();
      if (stage?.viewChanged) stage.resetView();
      place();
      page.say(big, small);
      redraw();
    }
    // Caught: the line or the pole takes its exact place under the hand, with one click.
    function hold(on) {
      if (on && !held) sfx.clink({ freq: 660, gain: 0.04 });
      held = on;
      return on;
    }
    function place() {
      m.setAngle(S.A * DEG);
    }
    // The feet of the three altitudes and the pieces they cut the squares into (acute A and B).
    function figure(A) {
      const B = Bp(A),
        C = Cp,
        a = dist(B, C);
      const uAC = unit(Cp),
        uAB = unit(B),
        uBC = unit(sub2(C, B));
      const nb = away(Ap, C, B),
        nc = away(Ap, B, C),
        na = away(B, C, Ap);
      const cosA = Math.cos(A * DEG),
        cosB = dot2(unit(sub2(Ap, B)), uBC);
      const H = add2(Ap, uAC, c * cosA),
        K = add2(Ap, uAB, b * cosA),
        Dd = add2(B, uBC, c * cosB);
      const quad = (P, Q, n, s) => [P, Q, add2(Q, n, s), add2(P, n, s)];
      return {
        A: Ap,
        B,
        C,
        a,
        nb,
        nc,
        na,
        H,
        K,
        D: Dd,
        cosB,
        sqA: quad(B, C, na, a),
        sqB: quad(Ap, C, nb, b),
        sqC: quad(Ap, B, nc, c),
        rectB: quad(Ap, H, nb, b),
        restB: quad(H, C, nb, b),
        rectC: quad(Ap, K, nc, c),
        restC: quad(K, B, nc, c),
        pieceB: quad(B, Dd, na, a),
        pieceC: quad(Dd, C, na, a),
      };
    }
    // The decomposition is drawn only while it really is one: A not obtuse, B not obtuse.
    const cutShown = (A) => S.cutB && A <= 90.0001 && Math.cos(A * DEG) <= c / b - 1e-4;
    const range = () =>
      ({ turn: [35, LOW], right: [35, LOW], acute: [68, LOW], obtuse: [66, LOW], back90: [66, LOW], lake: [35, LOW], done: [35, LOW] })[S.step] ||
      [S.A, S.A];
    const turnable = () => page.done || (!page.reviewing && ['turn', 'right', 'acute', 'obtuse', 'back90', 'lake'].includes(S.step));

    // ---- What each action finds ----
    const lawHtml = 'a² = b² + c² − 2bc cos A';
    function turnDone() {
      page.note('sas', '探究', '两边和它们的夹角分别相等的两个三角形全等．这说明，给定两边及其夹角的三角形是唯一确定的．', '两边和它们的夹角定了，<br>第三边也就定了。');
      page.note('ask', '探究', '在△ABC中，三个角 A，B，C 所对的边分别是 a，b，c，怎样用 b，c 和 A 表示 a？', '怎样用 b，c 和 A 表示 a？');
      sfx.clink({ freq: 620, gain: 0.05 });
      enter('right', '夹角一变，铁索就跟着变；夹角定了，a 也就定了。', '三条边上各立一个正方形。桥停在哪里，a² 正好等于 b² + c²？');
    }
    function rightDone() {
      S.A = 90;
      at.right = performance.now();
      chord(523.25, 659.25, 783.99);
      place();
      page.note('right', '探究', 'A = 90° 时，a² = b² + c²，这就是勾股定理．');
      enter('acute', '桥放平，A = 90°：a² = b² + c²，这就是勾股定理。', '不是直角呢？把桥吊起来一些，A 变成锐角。');
    }
    function acuteDone() {
      const r = rOf(S.A);
      sfx.clink({ freq: 700, gain: 0.05 });
      page.note('acute', '探究', 'A < 90° 时，a² < b² + c²．');
      enter('altB', `A = ${S.A}°：a² 比 b² + c² 少了 ${2 * r}。少掉的是哪一块？`, '先作一条垂线：按住桥头 B，把线平着拉到城墙 AC 上。');
    }
    function altBDone() {
      S.cutB = true;
      at.cutB = performance.now();
      sfx.clink({ freq: 760, gain: 0.055 });
      enter('askB', '垂线延长，从 b² 里切出一块矩形。它的面积是多少？', '用 b、c 和角 A 写写看。算好了，点这块矩形对一对。');
    }
    function altCDone() {
      S.cutC = true;
      at.cutC = performance.now();
      sfx.clink({ freq: 760, gain: 0.055 });
      enter('askC', 'c² 里也切出了一块。它和刚才那块，哪块大？', '也用 b、c 和角 A 写写看。算好了，点这块矩形对一对。');
    }
    function altADone() {
      S.cutA = true;
      at.cutA = performance.now();
      chord(523.25, 659.25, 783.99, 1046.5);
      enter('askA', 'a² 切成的两块，正好和 b²、c² 剩下的两块一样大。为什么？', '照刚才的办法，写出靠 C 的两块。算好了，点 a² 对一对。');
    }
    // The student has worked it out and taps to check.
    function checked() {
      if (performance.now() - askedAt < 450) return;
      const step = S.step;
      S.known += step === 'askV' ? 0 : 1;
      at.known = performance.now();
      if (step === 'askB') {
        sfx.ding(784, { gain: 0.066, decay: 1.1 });
        page.note('cutB', '割补', '△ABC 三个角都是锐角时，从 B 作 AC 的垂线 BH，延长后从 b² 里切出一块矩形：一边 AH = c cos A，一边 b，面积是 bc cos A．', '一边 AH = c cos A，一边 b，<br>面积是 bc cos A。');
        enter('altC', 'AH = c cos A，另一边是 b：面积是 bc cos A。', '换一边再作垂线：按住城楼上的 C，把线拉到桥 AB 上。');
      } else if (step === 'askC') {
        chord(784, 1046.5);
        page.note('cutC', '割补', '从 C 作 AB 的垂线 CK，从 c² 里切出一块矩形：一边 AK = b cos A，一边 c，面积也是 bc cos A．', '一边 AK = b cos A，一边 c，<br>面积也是 bc cos A。');
        enter('altA', 'AK = b cos A，另一边是 c：也是 bc cos A，一样大！', '剩下的合起来是 a² 吗？按住桥轴 A，把线拉到铁索 BC 上，作垂线。');
      } else if (step === 'askA') {
        chord(523.25, 659.25, 783.99, 1046.5);
        page.note(
          'cutA',
          '割补',
          '从 A 作 BC 的垂线 AD，把 a² 也切成两块．CH = a cos C，CD = b cos C，靠 C 的两块都是 ab cos C；靠 B 的两块同理都是 ca cos B：b² 和 c² 剩下的合起来正好是 a²，少掉的是两块 bc cos A，即 ' + lawHtml + '．',
          '剩下的合起来是 a²，少掉的是两块 bc cos A：<br>' + lawHtml + '。',
        );
        enter('obtuse', '剩下的块两两相等，所以 ' + lawHtml + '。', '把桥放到对岸，对岸低一点，它还对吗？');
      } else {
        chord(659.25, 783.99, 1046.5);
        page.note(
          'vec2',
          '向量法',
          `|${v('a')}|² = ${v('a')}·${v('a')} = (${v('c')} − ${v('b')})·(${v('c')} − ${v('b')}) = ${v('c')}·${v('c')} + ${v('b')}·${v('b')} − 2${v('b')}·${v('c')}．${v('b')}·${v('c')} = bc cos A，A 是锐角时，它正是前面切出的那块矩形的面积。所以 a² = b² + c² − 2bc cos A．`,
          `${v('b')}·${v('c')} = bc cos A，<br>A 是锐角时，它就是切出的那块矩形的面积。`,
        );
        page.note(
          'law',
          '余弦定理',
          '三角形中任何一边的平方，等于其他两边平方的和减去这两边与它们夹角的余弦的积的两倍．即<br>a² = b² + c² − 2bc cos A，<br>b² = c² + a² − 2ca cos B，<br>c² = a² + b² − 2ab cos C．',
          lawHtml + '，<br>b² = c² + a² − 2ca cos B，c² = a² + b² − 2ab cos C。',
        );
        enter('back90', `|${v('a')}|² = |${v('c')}|² + |${v('b')}|² − 2${v('b')}·${v('c')}，${v('b')}·${v('c')} = bc cos A。`, '所以 ' + lawHtml + '，什么角都成立：余弦定理。把桥抬回放平，看看 90°。');
      }
    }
    function obtuseDone() {
      const r = rOf(S.A);
      sfx.clink({ freq: 700, gain: 0.05 });
      page.note('obtuse', '钝角', `A = ${S.A}° 时，cos A < 0，a² 比 b² + c² 多出约 ${-2 * r}，−2bc cos A 也约是 ${-2 * r}．`);
      S.vec = true;
      enter('vector', `桥搭在对岸，A = ${S.A}°，cos A < 0：a² 反倒多出 ${-2 * r}，−2bc cos A 也约是 ${-2 * r}。`, '每个钝角都这样吗？换向量来证：按住城楼上的 C，拉一支箭头到 B。');
    }
    function vectorDone() {
      S.arrowA = true;
      at.vec = performance.now();
      sfx.ding(988, { gain: 0.062, decay: 1 });
      page.note('vec1', '向量法', `设 ${ov('AB')} = ${v('c')}，${ov('AC')} = ${v('b')}，${ov('CB')} = ${v('a')}，那么 <span style="white-space:nowrap">${v('a')} = ${v('c')} − ${v('b')}</span>．`, `向量 ${v('a')} = ${v('c')} − ${v('b')}。`);
      enter('askV', `向量 ${v('a')} = ${v('c')} − ${v('b')}。它自己和自己作数量积，得什么？`, `把 (${v('c')} − ${v('b')})·(${v('c')} − ${v('b')}) 展开。算好了，点箭头 ${v('a')} 对一对。`);
    }
    function backDone() {
      S.A = 90;
      at.back = performance.now();
      chord(784, 1175);
      page.note(
        'pyth',
        '思考',
        'A = 90° 时，cos A = 0，a² = b² + c²，这就是勾股定理．余弦定理是勾股定理的推广，而勾股定理是余弦定理的特例．',
        '勾股定理是余弦定理的特例，<br>余弦定理是勾股定理的推广。',
      );
      enter('lake', 'cos 90° = 0，−2bc cos A 没有了，只剩 a² = b² + c²。', '放平时 a = √4756 ≈ 69。吊到 41°，a 多长？算好了，把桥吊到 41° 对一对。');
    }
    function lakeDone() {
      S.A = 41;
      S.lake = true;
      S.step = 'done';
      grip = null;
      at.lake = performance.now();
      chord(784, 988, 1175);
      place();
      page.note('use', '应用', '已知两边及其夹角，可以直接求出第三边．反过来，cos A = {b² + c² − a²|2bc}，由三边也能算出三个角．', '已知两边和它们的夹角，<br>用余弦定理直接求出第三边。');
      page.finish(answer);
      redraw();
    }

    // ---- Drags ----
    // Pole B: turns the tape AB about A; in the first altitude step, pulls the line from B to AC.
    function turnTo(p) {
      const [lo, hi] = range();
      let rel = Math.atan2(p.y, p.x) - TH;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel)) / DEG;
      if (rel < -90) rel = 180;
      let A = clamp(rel, lo, hi);
      const prev = S.A;
      if (page.done) A = hold(Math.abs(A - 90) < 1.2 || Math.abs(A - 41) < 0.8) ? (A > 60 ? 90 : 41) : A;
      S.A = A;
      if (S.step === 'turn') {
        S.lo = Math.min(S.lo, A);
        S.hi = Math.max(S.hi, A);
      }
      const cross = (t, tol) => Math.abs(A - t) < tol || (prev - t) * (A - t) < 0;
      if (S.step === 'right' && cross(90, 1.5)) rightDone();
      else if (S.step === 'obtuse' && A > LOW - 1.5) {
        S.A = LOW;
        place();
        obtuseDone();
      } else if (S.step === 'back90' && cross(90, 1.5)) backDone();
      else if (S.step === 'lake' && cross(41, 1)) lakeDone();
      else place();
    }
    // The foot a pulled line would land on: the pointer projected onto the target side.
    const footOn = (P, Q, p) => {
      const u = unit(sub2(Q, P)),
        L = dist(P, Q);
      return clamp(dot2(sub2([p.x, p.y], P), u), 0, L);
    };
    // A pulled line follows the hand; once the hand is at the side it ends there, and near the foot of the
    // altitude it is caught.
    const pull = (from, P, Q, foot, p) => {
      const t = footOn(P, Q, p),
        end = add2(P, unit(sub2(Q, P)), t),
        to = dist(P, foot);
      // Pulled right through the side, the line still ends on it.
      const V = { A: Ap, B: Bp(S.A), C: Cp }[from],
        out = away(P, Q, V);
      if (dot2(sub2([p.x, p.y], P), out) < -6) {
        held = false;
        rubber = { from, p: [p.x, p.y] };
      } else rubber = { from, t: hold(Math.abs(t - to) < 2.6) ? to : t, ok: held };
    };
    const missed = (side, line) => (line.p ? page.say(`线还没拉到 ${side} 上。`, `再拉一次，一直拉到 ${side}，停在 90° 的地方。`) : page.say(`这条线和 ${side} 还不成直角。`, '再拉一次，看着角的读数，拉到 90°。'));
    function dragItem(obj, on, hint, onDrag, onEnd) {
      const d = {
        obj,
        cueTarget: obj === m.poleB ? m.lightB : obj,
        plane: 'xy',
        offset: 1,
        enabled: on,
        hint: () => (on() ? hint() : ''),
        onStart(p) {
          rubber = null;
          held = false;
          // After the lesson, turning the tape goes back to the finished figure and plays freely.
          if (page.reviewing) {
            page.resume();
            Object.assign(S, fresh(), { step: 'done', cutB: true, cutC: true, cutA: true, known: 3, lake: true, A: S.A });
            page.say(answer);
          }
          if (S.step === 'back90') S.vec = S.arrowA = false;
          grip = { step: S.step, off: p ? sub2(Bp(S.A), [p.x, p.y]) : [0, 0] };
          if (stage?.viewChanged) stage.resetView();
          redraw();
        },
        onDrag(p) {
          if (!p || !grip || grip.step !== S.step) return;
          onDrag(p);
          redraw();
        },
        onEnd(moved) {
          const live = grip && grip.step === S.step,
            line = rubber;
          grip = rubber = null;
          if (live && moved !== false) onEnd(line);
          redraw();
        },
      };
      return d;
    }
    const poleBDrag = dragItem(
      m.poleB,
      () => turnable() || (S.step === 'altB' && !page.reviewing),
      () => (S.step === 'altB' ? '按住桥头 B，把线拉到 AC 上' : '按住桥头 B，把桥放下、吊起'),
      (p) => {
        if (S.step === 'altB') pull('B', Ap, Cp, figure(S.A).H, p);
        else turnTo(new T.Vector3(p.x + grip.off[0], p.y + grip.off[1], 0));
      },
      (line) => {
        if (S.step === 'altB') {
          if (line?.ok) altBDone();
          else if (line) missed('AC', line);
        } else if (S.step === 'turn') {
          if (S.hi - S.lo >= 25) turnDone();
          else page.say('夹角变了一点，a 也变了一点。', '接着放、接着吊，幅度大些，看 a 和它上面的正方形。');
        } else if (S.step === 'right') page.say('a² 还不等于 b² + c²。', S.A > 90 ? '大了：吊起来一点。' : '小了：再放下一些。');
        else if (S.step === 'acute') {
          if (S.A <= 80) {
            S.A = cleanAngle(S.A, 68, 80);
            place();
            acuteDone();
          } else page.say(S.A < 90 ? '还太接近直角，看不清。' : '这还不是锐角。', '把桥再吊起来一些。');
        } else if (S.step === 'obtuse') {
          page.say('桥还没有搭到对岸。', '把桥头 B 再往下放，放到对岸上。');
        } else if (S.step === 'back90') page.say('还没有回到直角。', '把桥接着往上抬，抬到放平。');
        else if (page.done) page.say(...(Math.abs(S.A - 41) < 1e-6 ? [answer] : [lawHtml + '，什么角都成立。', '接着放、接着吊，看图上的 a² 和 2bc cos A 怎样跟着变。']));
        else if (S.step === 'lake') page.say(Math.cos(S.A * DEG) > c / b ? 'B 成了钝角，矩形切不成了，式子照样对。' : '夹角还不是 41°。', '算好了 a，把桥吊到 41° 对一对。');
      },
    );
    const poleCDrag = dragItem(
      m.poleC,
      () => ['altC', 'vector'].includes(S.step) && !page.reviewing,
      () => (S.step === 'altC' ? '按住城楼上的 C，把线拉到 AB 上' : '按住城楼上的 C，把箭头拉到 B'),
      (p) => {
        const B = Bp(S.A);
        if (S.step === 'altC') pull('C', Ap, B, figure(S.A).K, p);
        else {
          const q = [p.x, p.y];
          const ok = hold(dist(q, B) < 6);
          rubber = { from: 'vec', p: ok ? B : q, ok };
        }
      },
      (line) => {
        if (!line) return;
        if (S.step === 'altC') line.ok ? altCDone() : missed('AB', line);
        else if (line.ok) vectorDone();
        else page.say('箭头从 C 出发，尖要落在 B 上。', '再拉一次，拉到桥头 B 的圈里。');
      },
    );
    const tripodDrag = dragItem(
      m.tripod,
      () => S.step === 'altA' && !page.reviewing,
      () => '按住桥轴 A，把线拉到 BC 上',
      (p) => pull('A', Bp(S.A), Cp, figure(S.A).D, p),
      (line) => line && (line.ok ? altADone() : missed('BC', line)),
    );
    const drags = [poleBDrag, poleCDrag, tripodDrag];
    // The piece the sentence asks about takes the tap that checks the answer.
    const askPick = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ visible: false }));
    askPick.userData.pick = askPick.userData.noFrame = true;
    askPick.visible = false;
    m.ground.add(askPick);
    const asking = () => !page.done && !page.reviewing && S.step.startsWith('ask');
    function placeAsk() {
      const f = figure(S.A);
      const q = S.step === 'askB' ? f.rectB : S.step === 'askC' ? f.rectC : S.step === 'askA' ? f.sqA : null;
      const [P, Q, R2] = q || [f.C, f.B, add2(f.B, f.na, 1)];
      const u = sub2(Q, P),
        w = q ? dist(Q, R2) : 16,
        mid = q ? add2([(P[0] + R2[0]) / 2, (P[1] + R2[1]) / 2], [0, 0]) : [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
      askPick.position.set(mid[0], mid[1], 0.8);
      askPick.rotation.z = Math.atan2(u[1], u[0]);
      askPick.scale.set(len2(u), w, 1);
    }
    const askTap = {
      obj: askPick,
      enabled: asking,
      release: true,
      onTap: checked,
      hint: () => (asking() ? '算好了，点一下对一对' : ''),
      cuePulse(x) {
        breath = x / 0.09;
        dirty = true;
      },
    };
    const api = draggable(m.ground, drags, { taps: [askTap] });
    const focus = {
      turn: m.poleB,
      right: m.poleB,
      acute: m.poleB,
      altB: m.poleB,
      altC: m.poleC,
      altA: m.tripod,
      obtuse: m.poleB,
      vector: m.poleC,
      back90: m.poleB,
      lake: m.poleB,
    };
    const cue = mathActionCue(camera, api, api, () => (page.reviewing || page.done ? null : asking() ? askPick : focus[S.step]));

    // ---- Drawing ----
    const pulse = (now, at, ms) => clamp(1 - (now - at) / ms, 0, 1);
    const rise = (now, at, ms) => clamp((now - at) / ms, 0, 1);
    function rightMark(p, u, w, s = 3, col = white) {
      ink.poly([add2(p, u, s), add2(add2(p, u, s), w, s), add2(p, w, s)], col, 0.45);
    }
    // Is the point inside the convex quad (with a margin)?
    function inside(q, p, pad = 0.4) {
      let sgn = 0;
      for (let i = 0; i < 4; i++) {
        const P = q[i],
          Q = q[(i + 1) % 4];
        const e = unit(sub2(Q, P));
        const cr = e[0] * (p[1] - P[1]) - e[1] * (p[0] - P[0]);
        if (Math.abs(cr) < pad) return false;
        const s = Math.sign(cr);
        if (sgn && s !== sgn) return false;
        sgn = s;
      }
      return true;
    }
    // On a phone the letters and numbers are set larger on the same ground.
    const small = () => innerWidth < 760;
    function draw(now) {
      const U = small() ? 1.68 : 1.14;
      ink.clear();
      const A = S.A;
      const f = figure(A);
      const { B, C } = f;
      const r = rOf(A);
      const exact41 = S.lake && Math.abs(A - 41) < 1e-6;
      const a2 = exact41 ? a2True(41) : Math.round(a2True(A));
      const show = cutShown(A);
      const rightP = Math.max(pulse(now, at.right, 1600), pulse(now, at.back, 1400));
      const cP = pulse(now, at.cutC, 1300),
        aP = pulse(now, at.cutA, 1700),
        gIn = S.cutA ? rise(now, at.cutA, 500) : 0;
      const lakeP = pulse(now, at.lake, 1500);

      // Square fills: the squares themselves, faint; at 90° they flash.
      ink.fill(f.sqA, fill('#c98a12', 0.4 + 0.2 * rightP));
      ink.fill(f.sqB, fill(blue, 0.1 + 0.24 * rightP));
      ink.fill(f.sqC, fill(cyan, 0.12 + 0.24 * rightP));
      // The pieces of the decomposition.
      if (show) {
        if (S.cutA) {
          const k = gIn * (0.2 + 0.25 * aP);
          for (const q of [f.restB, f.restC, f.pieceB, f.pieceC]) ink.fill(q, fill(gold, k));
        }
        // Worked out: the piece fills; asked about: it breathes until the student taps it.
        const kP = pulse(now, at.known, 1300);
        const tone = (n, step) => (S.step === step ? 0.2 + 0.3 * breath : 0.34 + 0.3 * Math.max(aP, S.known === n || S.known === 2 ? kP : 0));
        ink.fill(f.rectB, fill(blue, tone(1, 'askB')));
        if (S.cutC) ink.fill(f.rectC, fill(cyan, tone(2, 'askC')));
        if (S.step === 'askA') ink.fill(f.sqA, fill(gold, 0.16 * breath));
      }
      // Square outlines.
      ink.poly(f.sqA, gold, 1.05, false, true);
      ink.poly(f.sqB, blue, 0.75, false, true);
      ink.poly(f.sqC, cyan, 0.75, false, true);
      // Cut lines and altitudes, dashed like the textbook's auxiliary lines.
      if (show) {
        const square = Math.abs(A - 90) < 1e-6; // the first two cuts then lie along the sides
        if (!square) {
        ink.line(B, f.H, white, true, 0.5);
        ink.line(f.H, add2(f.H, f.nb, b), white, true, 0.5);
        rightMark(f.H, unit(sub2(Ap, f.H)), unit(sub2(B, f.H)));
        }
        if (S.cutC && !square) {
          ink.line(C, f.K, white, true, 0.5);
          ink.line(f.K, add2(f.K, f.nc, c), white, true, 0.5);
          if (dist(f.K, B) > 3) rightMark(f.K, unit(sub2(Ap, f.K)), unit(sub2(C, f.K)));
        }
        if (S.cutA) {
          ink.line(Ap, f.D, white, true, 0.5);
          ink.line(f.D, add2(f.D, f.na, f.a), white, true, 0.5);
          if (dist(f.D, B) > 3) rightMark(f.D, unit(sub2(B, f.D)), unit(sub2(Ap, f.D)));
          // Angles B and C, which the last two pairs of pieces are measured by.
          const arcAt = (P, Q, R2, n) => {
            const a0 = Math.atan2(Q[1] - P[1], Q[0] - P[0]),
              d = Math.atan2(R2[1] - P[1], R2[0] - P[0]) - a0;
            for (let i = 0; i < n; i++) ink.arc(P, 6 + 1.3 * i, a0, a0 + Math.atan2(Math.sin(d), Math.cos(d)), white, 0.4);
          };
          arcAt(B, Ap, C, 2);
          arcAt(C, B, Ap, 1);
        }
        // The side of the rectangle just worked out: AH, then AK, then CH with CD.
        const lit = S.step === 'altC' ? [[Ap, f.H]] : S.step === 'altA' ? [[Ap, f.K]] : S.step === 'obtuse' ? [[C, f.H], [C, f.D]] : [];
        for (const [p, q] of lit) ink.line(p, q, gold, false, 1.9);
      }
      // The angle at A.
      if (Math.abs(A - 90) < 1e-6) rightMark(Ap, unit(Cp), unit(B), 5, white);
      else ink.arc(Ap, 9, TH, TH + A * DEG, white, 0.5);
      // The sides: AC and AB under the tapes, BC across the water.
      const vecStep = S.vec;
      if (vecStep) {
        const nB = away(Ap, C, B),
          nC = away(Ap, B, C),
          uC = unit(C),
          uB = unit(B);
        ink.arrow(add2(add2(Ap, nB, -2.6), uC, 3), add2(add2(C, nB, -2.6), uC, -2.5), blue, 0.9);
        ink.arrow(add2(add2(Ap, nC, -2.6), uB, 3), add2(add2(B, nC, -2.6), uB, -2.5), cyan, 0.9);
        if (S.arrowA) ink.arrow(C, B, gold, 1.1 + 0.4 * pulse(now, at.vec, 900) + (S.step === 'askV' ? 0.5 * breath : 0));
        else {
          ink.line(B, C, gold, true, 0.6);
          ink.arc(B, 5, 0, Math.PI * 2, gold, 0.5);
        }
        if (rubber?.from === 'vec') ink.arrow(C, rubber.p, gold, rubber.ok ? 1.3 : 0.9);
      } else {
        ink.line(Ap, C, blue, false, 1.1);
        ink.line(Ap, B, cyan, false, 1.1);
        ink.line(B, C, gold, false, 1.1 + 1.0 * lakeP); // the near chain
      }
      // A line being pulled from a vertex to the opposite side, with a right-angle mark when it lands square.
      if (rubber && rubber.from !== 'vec') {
        const [P, Q, V, foot] =
          rubber.from === 'B' ? [Ap, Cp, B, f.H] : rubber.from === 'C' ? [Ap, B, C, f.K] : [B, Cp, Ap, f.D];
        const u = unit(sub2(Q, P)),
          F = rubber.p || add2(P, u, rubber.t);
        const ok = rubber.ok;
        ink.line(V, F, ok ? gold : white, true, 0.6);
        if (ok) rightMark(foot, unit(sub2(P, foot)), unit(sub2(V, foot)), 3, gold);
        ink.dot(F, ok ? gold : white, 1);
        // The angle the line makes with the side, read out at its end all the way to 90°.
        if (!rubber.p) {
          const back = Math.atan2(P[1] - F[1], P[0] - F[0]),
            d = Math.atan2(V[1] - F[1], V[0] - F[0]) - back,
            open = Math.atan2(Math.sin(d), Math.cos(d));
          if (!ok) ink.arc(F, 4.5, back, back + open, white, 0.4);
          ink.label(add2(F, unit(sub2(F, V)), 6), Math.round(Math.abs(open) / DEG) + '°', ok ? gold : white, 0, 0, 4 * U);
        }
      }
      // Beats on the figure.
      ink.burst(Ap, (now - at.right) / 900, gold, 1.3);
      ink.burst(Ap, (now - at.back) / 900, gold, 1.3);
      ink.burst(f.H, (now - at.cutB) / 700, blue, 0.9);
      ink.burst(f.K, (now - at.cutC) / 800, cyan, 1);
      ink.burst(f.D, (now - at.cutA) / 900, gold, 1.3);
      ink.burst(C, (now - at.cutA - 120) / 900, gold, 1.1);
      ink.burst(B, (now - at.cutA - 200) / 900, gold, 1.1);
      ink.burst(B, (now - at.vec) / 800, gold, 1);
      ink.burst([(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], (now - at.lake) / 1000, gold, 1.4);

      // ---- Letters and numbers, last ----
      const boxes = [];
      const boxAt = (p, w, h) => [p[0] - w / 2, p[1] - h / 2, p[0] + w / 2, p[1] + h / 2];
      // Lines a free-standing label must not sit on: the sides, the squares, the altitudes.
      const segs = [
        [Ap, B],
        [Ap, C],
        [B, C],
      ];
      for (const q of [f.sqA, f.sqB, f.sqC]) for (let i = 1; i < 4; i++) segs.push([q[i], q[(i + 1) % 4]]);
      if (show) {
        segs.push([B, f.H], [f.H, add2(f.H, f.nb, b)]);
        if (S.cutC) segs.push([C, f.K], [f.K, add2(f.K, f.nc, c)]);
        if (S.cutA) segs.push([Ap, f.D], [f.D, add2(f.D, f.na, f.a)]);
      }
      const onLine = (bx, pad = 0.6) => {
        for (const [p, q] of segs) {
          const k = Math.ceil(dist(p, q) / 0.8);
          for (let i = 0; i <= k; i++) {
            const x = p[0] + ((q[0] - p[0]) * i) / k,
              y = p[1] + ((q[1] - p[1]) * i) / k;
            if (x > bx[0] - pad && x < bx[2] + pad && y > bx[1] - pad && y < bx[3] + pad) return true;
          }
        }
        return false;
      };
      const clash = (bx) =>
        (small() && bx[2] > X1 - 26 && bx[1] < 60) || // the view buttons lie over this edge on a phone
        bx[0] < X0 + 1 || bx[2] > X1 - 1 || bx[1] < Y0 + 1 || bx[3] > Y1 - 1 || boxes.some((o) => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]);
      const put = (p, s, col, size0 = 4, opts) => {
        const size = size0 * U;
        const w = ink.measure(s, size);
        boxes.push(boxAt(p, w + 0.6, size * 1.1));
        ink.label(p, s, col, 0, 0, size, true, 'center', opts);
      };
      // The first candidate that is clear of lines and other labels (else the first one).
      const putFree = (cands, s, col, size0 = 4, opts) => {
        const size = size0 * U;
        const w = ink.measure(s, size) + 0.6,
          h = size * 1.1;
        const p = cands.find((q) => !clash(boxAt(q, w, h)) && !onLine(boxAt(q, w, h))) || cands.find((q) => !clash(boxAt(q, w, h))) || cands[0];
        put(p, s, col, size0, opts);
      };
      // A block of lines centred at p.
      const blockSize = (lines) => [Math.max(...lines.map(([s, , size]) => ink.measure(s, size))) + 0.6, lines.reduce((h, [, , size]) => h + size * 1.15, 0)];
      const putBlock = (p, lines) => {
        const [w, h] = blockSize(lines);
        boxes.push(boxAt(p, w, h));
        let y = p[1] + h / 2;
        for (const [s, col, size] of lines) {
          y -= (size * 1.15) / 2;
          ink.label([p[0], y], s, col, 0, 0, size);
          y -= (size * 1.15) / 2;
        }
      };
      // Find room for a block inside a quad: try points along the quad's centre line.
      function inQuad(q, lines0, prefer = [0.5, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85]) {
        const lines = lines0.map(([s, col, size]) => [s, col, size * U]);
        const [w, h] = blockSize(lines);
        const m0 = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2],
          m1 = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2];
        for (const t of prefer) {
          const p = [m0[0] + (m1[0] - m0[0]) * t, m0[1] + (m1[1] - m0[1]) * t];
          const bx = boxAt(p, w, h);
          const corners = [
            [bx[0], bx[1]],
            [bx[2], bx[1]],
            [bx[2], bx[3]],
            [bx[0], bx[3]],
          ];
          if (corners.every((cn) => inside(q, cn)) && !clash(bx)) {
            putBlock(p, lines);
            return true;
          }
        }
        return false;
      }
      // Vertex letters: A in front of the tripod, B and C pushed out from the triangle's centre.
      const G = [(B[0] + C[0]) / 3, (B[1] + C[1]) / 3];
      const around = (P, base, rr) => [0, 0.5, -0.5, 1, -1, 1.6, -1.6].map((da) => add2(P, [Math.cos(base + da), Math.sin(base + da)], rr));
      put([6.4, -5.4], 'A', white, 4.6);
      const outB = Math.atan2(B[1] - G[1], B[0] - G[0]),
        outC = Math.atan2(C[1] - G[1], C[0] - G[0]);
      putFree(around(B, outB, 6.2), 'B', white, 4.6);
      putFree(around(C, outC, 6.2), 'C', white, 4.6);
      // The feet of the altitudes.
      if (show && Math.abs(A - 90) > 1e-6) {
        const foot = (P, n, s) => putFree(around(P, Math.atan2(n[1], n[0]), 4.6), s, white, 3.8);
        foot(f.H, f.nb, 'H');
        if (S.cutC) foot(f.K, f.nc, 'K');
        if (S.cutA) foot(f.D, f.na, 'D');
      }
      // The angle's reading, inside the triangle along the bisector.
      const bis = [Math.cos(TH + (A * DEG) / 2), Math.sin(TH + (A * DEG) / 2)];
      const turnBy = (d) => [bis[0] * Math.cos(d) - bis[1] * Math.sin(d), bis[0] * Math.sin(d) + bis[1] * Math.cos(d)];
      putFree([0, 0.22, -0.22, 0.4, -0.4].flatMap((d) => [13, 16, 19, 22].map((k) => add2(Ap, turnBy(d), k))), Math.round(A) + '°', white, 3.6);
      // Areas. Inside each square until it is cut; once cut, its pieces carry their own numbers
      // and the square's total moves just outside its far side.
      // While BC is being worked out, the figure does not give it away.
      const secret = S.step === 'turn' || (S.step === 'right' && A < 55) || (S.step === 'lake' && !S.lake && Math.abs(A - 90) > 1e-6);
      const a2Text = secret ? 'a² = ?' : exact41 ? 'a² ≈ 1676.78' : Math.abs(A - 90) < 1e-6 ? 'a² = 4756' : 'a² ≈ ' + a2;
      const outside = (P, Q, n, s) => add2([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], n, s + 4.5);
      const cutSq = { a: show && S.cutA, b: show, c: show && S.cutC };
      if (show) {
        // A strip too narrow for level writing carries it along its length.
        const lying = (q, str, col, size0) => {
          const size = size0 * U,
            [u, w] = [sub2(q[1], q[0]), sub2(q[2], q[1])],
            long = len2(w) > len2(u) ? w : u,
            short = Math.min(len2(u), len2(w));
          if (size * 1.05 > short || ink.measure(str, size) > len2(long) - 2) return false;
          let rot = Math.atan2(long[1], long[0]);
          if (rot > Math.PI / 2 + 0.01) rot -= Math.PI;
          if (rot <= -Math.PI / 2 + 0.01) rot += Math.PI;
          const mid = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2],
            tw = ink.measure(str, size);
          ink.label(mid, str, col, 0, 0, size, true, 'center', { rot });
          boxes.push(boxAt(mid, tw * Math.abs(Math.cos(rot)) + size * Math.abs(Math.sin(rot)), tw * Math.abs(Math.sin(rot)) + size * Math.abs(Math.cos(rot))));
          return true;
        };
        const fit = (q, str, col) => inQuad(q, [[str, col, 3.8]]) || inQuad(q, [[str, col, 3.2]]) || lying(q, str, col, 3.4) || lying(q, str, col, 2.6);
        // Before the student has worked a piece out it carries a question mark; then its formula.
        const said = (q, n, str, col) => (S.known >= n ? fit(q, str, col) || fit(q, String(r), col) : fit(q, '?', col));
        said(f.rectB, 1, 'bc cos A', blue);
        if (S.cutC) said(f.rectC, 2, 'bc cos A', cyan);
        if (S.cutA && gIn > 0.3) {
          const pair = (q, str, n) => (S.known >= 3 && fit(q, str, gold)) || fit(q, String(n), gold);
          pair(f.restB, 'ab cos C', b * b - r);
          pair(f.pieceC, 'ab cos C', b * b - r);
          pair(f.restC, 'ca cos B', c * c - r);
          pair(f.pieceB, 'ca cos B', c * c - r);
        }
      }
      const total = (key, q, P, Q, n, s, text, col) => {
        if (cutSq[key]) {
          const u = unit(sub2(Q, P)),
            cands = [];
          // b² is written on the pale stone right under its own square; the tower above it is too busy to read on.
          if (key === 'b') for (const x of [36, 42, 30]) cands.push([x, -7.2]);
          if (key === 'c') cands.push([-62, -27], [-70, -30]); // on the bank's stone
          for (const k of [0, 4, 8]) for (const t of [0, 0.25, -0.25]) cands.push(add2(outside(P, Q, n, s + k), u, s * t));
          putFree(cands, text, col, 4);
        } else put(add2([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], n, s * 0.62), text, col, 4.2 * (1 + 0.2 * rightP));
      };
      total('a', f.sqA, B, C, f.na, f.a, a2Text, gold);
      total('b', f.sqB, Ap, C, f.nb, b, 'b² = 3600', blue);
      total('c', f.sqC, Ap, B, f.nc, c, 'c² = 1156', cyan);
      // Side lengths just outside the triangle, along each side inside its square; vectors inside.
      const along = (P, Q, R, sgn, str, size, vec) => {
        const n = away(P, Q, R),
          out = [];
        size *= U;
        // Far enough along the normal that the label's box clears the side itself.
        const hw = (ink.measure(str, size) + 0.6) / 2,
          hh = (size * 1.1) / 2 + (vec ? size * 0.3 : 0);
        const k0 = hw * Math.abs(n[0]) + hh * Math.abs(n[1]) + 1;
        for (const k of [k0, k0 + 2.5, k0 + 5])
          for (const t of [0.5, 0.62, 0.38, 0.74, 0.26, 0.84]) out.push(add2([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t], n, sgn * k));
        return out;
      };
      const side = (P, Q, R, sgn, str, col, size, opts = {}) => putFree(along(P, Q, R, sgn, str, size, opts.vec), str, col, size, opts);
      const aText = secret ? 'a = ?' : exact41 ? 'a ≈ 41' : show ? 'a' : 'a ≈ ' + fmt1(Math.sqrt(a2));
      if (vecStep) {
        side(Ap, C, B, -1, 'b', blue, 4.4, { vec: true });
        side(Ap, B, C, -1, 'c', cyan, 4.4, { vec: true });
        if (S.arrowA) side(B, C, Ap, -1, 'a', gold, 4.4, { vec: true });
      } else {
        side(B, C, Ap, 1, aText, gold, (aText === 'a' ? 4.2 : 3.8) * (1 + 0.3 * lakeP));
        side(Ap, C, B, 1, show ? 'b' : 'b = 60', blue, show ? 4.2 : 3.8);
        side(Ap, B, C, 1, show ? 'c' : 'c = 34', cyan, show ? 4.2 : 3.8);
      }
      // The tally in front of A: what stays fixed, and what the turning leaves over.
      const tally = [['b² + c² = 4756', white, 3.2]];
      const past = !secret && S.step !== 'right';
      if (Math.abs(A - 90) < 1e-6 && !secret) tally.push(['a² = b² + c²', gold, 3.2 * (1 + 0.25 * rightP)]);
      else if (past) {
        const d = exact41 ? (b * b + c * c - a2True(41)).toFixed(2) : String(Math.abs(b * b + c * c - a2));
        if (A < 90) tally.push(['b² + c² − a² ≈ ' + d, white, 3.2]);
        else tally.push(['a² − (b² + c²) ≈ ' + d, white, 3.2]);
        if (S.known >= 3) tally.push([A < 90 ? '2bc cos A ≈ ' + d : '−2bc cos A ≈ ' + d, white, 3.2 * (1 + 0.2 * aP)]);
      }
      putBlock([small() ? 36 : 35, -20 - (tally.length - 1) * (small() ? 3 : 2)], tally.map(([s, col, size]) => [s, col, size * (small() ? 1.95 : 1.14)]));
      ink.flush();
    }

    // ---- QA: the same handlers the pointer drives ----
    const V = (x, y) => new T.Vector3(x, y, 1);
    const addQ = page.test,
      check = page.check;
    function drag(d, path, step) {
      check(d.enabled() && (!step || S.step === step), '这一步还不能拖');
      d.onStart?.(V(...path[0]));
      for (const q of path.slice(1)) d.onDrag(V(...q));
      d.onEnd?.(true);
    }
    const spot = (deg, r = c) => [r * Math.cos(TH + deg * DEG), r * Math.sin(TH + deg * DEG)];
    const sweep = (...degs) => {
      const out = [spot(S.A)];
      let cur = S.A;
      for (const t of degs) {
        const n = Math.max(1, Math.ceil(Math.abs(t - cur) / 2));
        for (let i = 1; i <= n; i++) out.push(spot(cur + ((t - cur) * i) / n));
        cur = t;
      }
      return out;
    };
    const along = (P, Q, t0, t1) => {
      const u = unit(sub2(Q, P)),
        out = [];
      for (let i = 0; i <= 8; i++) out.push(add2(P, u, t0 + ((t1 - t0) * i) / 8));
      return out;
    };
    // Every state stands still until the student acts.
    const waits = (step, rows, words) => check(S.step === step && page.rowCount() === rows && page.saying.includes(words), `${step} 停得不对：${S.step} ${page.rowCount()} ${page.saying}`);
    const tap = () => {
      check(asking() && askPick.visible, '没有停下来等学生算');
      askedAt = -Infinity;
      checked();
    };
    addQ('开场先问问题', () => waits('turn', 1, '桥头 B'));
    addQ('转一点不算，转大了才往下问', () => {
      drag(poleBDrag, sweep(48), 'turn');
      waits('turn', 1, '接着放');
      drag(poleBDrag, sweep(75, 55), 'turn');
      waits('right', 3, 'a² 正好等于');
    });
    addQ('转到直角自动停住，手里不再动', () => {
      drag(poleBDrag, sweep(95), 'right');
      check(S.A === 90, '没有停在 90°');
      waits('acute', 4, '锐角');
    });
    addQ('锐角：少了一块', () => {
      drag(poleBDrag, sweep(86), 'acute');
      waits('acute', 4, '再吊起来');
      drag(poleBDrag, sweep(70), 'acute');
      waits('altB', 5, '垂线');
    });
    addQ('从 B 作垂线，拉歪了再拉', () => {
      const t = dist(Ap, figure(S.A).H),
        P = Bp(S.A);
      drag(poleBDrag, [P, add2(P, [2, -1])], 'altB');
      waits('altB', 5, '还没拉到 AC');
      drag(poleBDrag, along(Ap, Cp, t + 14, t + 8), 'altB');
      waits('altB', 5, '还不成直角');
      drag(poleBDrag, along(Ap, Cp, t + 14, t + 0.4), 'altB');
      waits('askB', 5, '面积是多少');
    }, 0.3);
    addQ('算好了点一下', () => {
      tap();
      waits('altC', 6, 'bc cos A');
      const t = dist(Ap, figure(S.A).K);
      drag(poleCDrag, along(Ap, Bp(S.A), 2, t - 0.5), 'altC');
      waits('askC', 6, '哪块大');
    }, 0.3);
    addQ('两块一样大，再切 a²', () => {
      tap();
      waits('altA', 7, '一样大');
      const f = figure(S.A),
        t = dist(f.B, f.D);
      drag(tripodDrag, along(f.B, Cp, t + 18, t + 0.6), 'altA');
      waits('askA', 7, '为什么');
    }, 0.3);
    addQ('锐角的式子，再转成钝角', () => {
      tap();
      waits('obtuse', 8, '两两相等');
      drag(poleBDrag, sweep(102), 'obtuse');
      waits('vector', 9, '向量');
    });
    addQ('拉向量，自己乘自己', () => {
      const B = Bp(S.A);
      drag(poleCDrag, [Cp, [0, 40]], 'vector');
      waits('vector', 9, '落在 B 上');
      drag(poleCDrag, [Cp, [(Cp[0] + B[0]) / 2, (Cp[1] + B[1]) / 2 + 3], [B[0] + 1, B[1] - 1]], 'vector');
      waits('askV', 10, '数量积');
    }, 0.3);
    addQ('余弦定理，转回直角', () => {
      tap();
      waits('back90', 12, '余弦定理');
      drag(poleBDrag, sweep(88), 'back90');
      check(S.A === 90, '没有停在 90°');
      waits('lake', 13, '41°');
    });
    addQ('先算，再转到 41° 对答案', () => {
      drag(poleBDrag, sweep(60), 'lake');
      waits('lake', 13, '还不是 41°');
      drag(poleBDrag, sweep(40), 'lake');
      check(S.lake && S.A === 41 && page.done && page.has('answer') && page.rowCount() === 15, '没有答完');
    }, 0.4);
    addQ('走完还能转，回看每一行，重来', () => {
      drag(poleBDrag, sweep(70));
      check(Math.abs(S.A - 70) < 1 && page.done, '走完后转不动');
      const rows = ui.controls.querySelectorAll('.ac-row');
      const steps = ['turn', 'turn', 'turn', 'right', 'acute', 'askB', 'askC', 'askA', 'obtuse', 'vector', 'askV', 'askV', 'back90', 'done', 'done'];
      rows.forEach((row, i) => {
        row.click();
        check(page.reviewing && S.step === steps[i] && !asking(), `第 ${i + 1} 行回看不对：${S.step}`);
        draw(performance.now());
      });
      rows[5].click();
      drag(poleBDrag, sweep(S.A - 5));
      check(!page.reviewing && S.step === 'done', '回看后抓住桥头没有回到走完的样子');
      page.reset();
      waits('turn', 1, '桥头 B');
      check(!page.done && S.A === 41 && !S.cutB, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: (W + 2) * M, d: 50 * M, h: (Y1 - Y0) * M },
      view: { elev: (EL * 180) / Math.PI, azim: (AZ * 180) / Math.PI, lookY: 0.5, frameMargin: 1.0, portraitBottomInset: 50 },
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
      update(dt = 0.016) {
        if (!ui) return;
        page.update();
        envTick();
        m.tick(Math.min(dt, 0.1));
        askPick.visible = asking();
        if (askPick.visible) placeAsk();
        else breath = 0;
        const now = performance.now();
        const moving =
          now - at.right < 1700 ||
          now - at.back < 1500 ||
          now - at.cutB < 800 ||
          now - at.cutC < 1400 ||
          now - at.cutA < 1800 ||
          now - at.vec < 1000 ||
          now - at.lake < 1600 ||
          now - at.known < 1400;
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
        askPick.geometry.dispose();
        askPick.material.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.ground, drags }) },
    };
  },
};
