import { mathText, boardRoot } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeGarden, M, W, X0, X1, Y0, Y1, gold, blue, rose, white } from './kit/junzhiScene.js';
import './kit/archNotes.css';

const dir = [0, Math.sin(1.05), Math.cos(1.05)];
const FOLD = 1500; // ms, the garden turning over AB
// Every step waits for the student: he drags, or works something out and taps it to check (DESIGN-数学 第八节).
const clamp = T.MathUtils.clamp,
  PI = Math.PI;
const opening = '36 m 的篱笆围一个矩形菜园，怎么围面积最大？';
const answer = '答：当这个矩形菜园是边长为 9 m 的正方形时，菜园的面积最大，最大面积是 81 m²。';
const fr = (top, bottom) => `<span class="ac-fr"><span>${top}</span><span>${bottom}</span></span>`;
const rt = boardRoot;
// 9.1 × 8.9 is 80.99: only the square itself may read 81.
const areaText = (v) => (v > 80.9 && v < 81 - 1e-6 ? '80.9' : fmt(v));
const fmt = (v) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));
const A = [-9, 0],
  B = [9, 0],
  O = [0, 0];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// The garden's front side AC = a = x and right side b = y; the half-fence a + b is always 18.
const sides = (cx) => [cx + 9, 9 - cx];
const height = (cx) => Math.sqrt(Math.max(0, 81 - cx * cx));

export default {
  id: 'junzhi',
  fig: '篱笆菜园',
  title: '基本不等式',
  flow: 'explore',
  ask: opening,
  need: '篱笆总长 36 m，只围矩形的四边。',
  conclusion: {
    page: 51,
    rect: [64, 245, 540, 351],
    crops: [
      { page: 50, rect: [56, 320, 540, 480] },
      { page: 51, rect: [64, 245, 540, 351] },
      { page: 53, rect: [86, 538, 540, 563] },
    ],
    quote:
      `特别地，如果 a > 0，b > 0，我们用 ${rt('a')}，${rt('b')} 分别代替上式中的 a，b，可得 ${rt('ab')} ≤ ${fr('a + b', '2')}，（1）当且仅当 a = b 时，等号成立。通常称不等式（1）为基本不等式。其中，${fr('a + b', '2')} 叫做正数 a，b 的算术平均数，${rt('ab')} 叫做正数 a，b 的几何平均数。基本不等式表明：两个正数的算术平均数不小于它们的几何平均数……可证 △ACD ∽ △DCB，因而 CD = ${rt('ab')}。由于 CD 小于或等于圆的半径，用不等式表示为 ${rt('ab')} ≤ ${fr('a + b', '2')}。显然，当且仅当点 C 与圆心重合，即当 a = b 时，上述不等式的等号成立。`,
    why: `篱笆一半拉直就是直径 AB = a + b = 18，半径是 ${fr('a + b', '2')} = 9。从 C 立起的 CD 满足 CD² = AC·BC = ab，正是菜园的面积。连接 OD，OD 也是半径；直角三角形 OCD 里，直角边 CD 不会比斜边 OD 长，所以 ${rt('ab')} ≤ 9，菜园面积 ab ≤ 81；只有 C 落在圆心、a = b = 9 时 CD 才等于半径，这时菜园是边长 9 m 的正方形。`,
    src: '人教A版必修第一册，第44至47页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeGarden(group),
      ink = m.ink;
    // An invisible box over the plot and its sign, for framing only.
    const frameY0 = -15.9,
      frameY1 = Y1 + 0.6;
    const frame = new T.Mesh(
      new T.BoxGeometry(W + 1.2, frameY1 - frameY0, 0.6),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    frame.position.set((X0 + X1) / 2, (frameY0 + frameY1) / 2, 0.3);
    frame.raycast = () => {};
    m.ground.add(frame);

    const fresh = () => ({
      step: 'shape',
      tries: 0,
      cx: -5,
      lo: -5,
      hi: -5,
      swing: PI / 2,
      flat: false,
      perp: 0.8,
      dSet: false,
      linkA: false,
      linkB: false,
      tri: false,
      ratio: false,
      root: false,          // CD² = ab has been found: CD may be called √ab
      sweep: 0,
      sq: false,
      radius: false,
      travel: 0,
      le: false,
      eq: false,
    });
    const S = fresh();
    let stage, wasCalm, cue;
    let since = 0,          // when this step began: a double click must not answer the next question too
      spent = false,          // this drag has already done its work
      pulsing = 0,          // the breath of the part to tap
      dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0;
    let landAt = -Infinity,
      arcAt = -Infinity,
      dAt = -Infinity,
      triAt = -Infinity,
      sqAt = -Infinity,
      leAt = -Infinity,
      eqAt = -Infinity,
      foldAt = -Infinity;
    const still = () => (landAt = arcAt = dAt = triAt = sqAt = leAt = eqAt = foldAt = -Infinity);
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 600;
    };
    const page = mathPage({
      question: '用一段长为 36 m 的篱笆围成一个矩形菜园，当这个矩形的边长为多少时，菜园的面积最大？最大面积是多少？',
      sentence: {
        show(...lines) {
          m.engrave(...lines.map((h) => {
            const el = document.createElement('div');
            el.innerHTML = h || '';
            return mathText(el);
          }));
        },
      },
      leash: 0.16,
      snapshot: () => ({ ...S }),
      restore: (snap) => {
        still();
        Object.assign(S, snap);
        place();
        redraw();
      },
      onReset: () => {
        cue?.reset();
        still();
        Object.assign(S, fresh());
        place();
        page.say(opening, '拖着拐角的竹桩，换几种围法，看面积怎么变。');
        redraw();
        aim(dir);
      },
    });
    const { later, say, note } = page;
    const open = (step) => S.step === step && !page.reviewing && !page.done;
    function next(step, big, small) {
      S.step = step;
      since = performance.now();
      place();
      say(big, small);
      redraw();
    }
    const H = () => height(S.cx);
    const area = () => {
      const [a, b] = sides(S.cx);
      return a * b;
    };
    function place() {
      m.setGarden(S.cx);
      const h = H();
      m.dPeg.visible = S.step === 'perp' || S.dSet;
      m.dPeg.position.set(S.cx, S.dSet ? -h : -S.perp, 0);
      m.bPeg.visible = S.flat;
      m.bPeg.position.set(B[0], B[1], 0);
      m.swingGrip.visible = S.step === 'straighten';
      if (m.swingGrip.visible) {
        const mid = (9.9 - S.cx) / 2;
        m.swingGrip.position.set(S.cx + mid * Math.cos(S.swing), mid * Math.sin(S.swing), 1.2);
        m.swingGrip.rotation.z = S.swing - PI / 2;
      }
      m.setTaps(S.cx, h);
      m.triTap.visible = S.step === 'sim';
      m.cdTap.visible = S.step === 'ratio';
      m.radiusTap.visible = S.step === 'law';
      m.sweepGrip.visible = S.step === 'square';
      m.setSweep(S.cx, S.sweep * h, h);
    }

    // ---- What each action finds ----
    const chord = (gap = 75) => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => later(i * gap, () => sfx.ding(f, { gain: 0.062, decay: 1.8 })));
    const caught = () => {
      navigator.vibrate?.(30);
      sfx.clink({ freq: 760, gain: 0.06 });
      sfx.ding(784, { gain: 0.06, decay: 1 });
    };
    function shapeDone() {
      sfx.ding(660, { gain: 0.06, decay: 0.8 });
      note('xy', '菜园', '设矩形菜园的相邻两条边的长分别为 x m，y m。由已知得 2(x + y) = 36，即 x + y = 18；矩形菜园的面积为 xy m²。');
      next('straighten', 'x + y 总是 18，面积却在变。', '先把“和”摆成一条线：抓住右边这段篱笆，往右放倒。');
    }
    function straightenDone() {
      S.swing = 0;
      S.flat = true;
      landAt = performance.now();
      arcAt = landAt + 500;
      caught();
      note('ab', '几何解释', '记 x = a，y = b。相邻两边拉直成线段 AB，AB = a + b = 18。AB 是圆的直径，点 C 是 AB 上一点，AC = a，BC = b。');
      next('perp', 'AB = a + b = 18，怎么围都是这条线。', '以 AB 为直径画半圆。积 ab 藏在哪里？把木钉往前拉，拉到半圆上。');
    }
    function perpDone() {
      S.dSet = S.linkA = S.linkB = true;
      dAt = performance.now();
      caught();
      note('cd', '几何解释', '过点 C 作 AB 的垂线，交半圆于点 D，连接 AD，BD。');
      next('sim', 'D 到了半圆上，∠ADB 正好是直角。', '△ACD 和 △DCB 相似吗？为什么？想好了，点三角形对一对。');
    }
    function simDone() {
      S.tri = true;
      triAt = performance.now();
      sfx.ding(988, { gain: 0.07, decay: 1.1 });
      note('sim', '几何解释', 'AB 是直径，所以 ∠ADB = 90°，∠CDB 与 ∠ADC 互余；在直角三角形 ACD 中，∠A 也与 ∠ADC 互余，所以 ∠A = ∠CDB。又有 ∠ACD = ∠DCB = 90°，所以 △ACD ∽ △DCB。');
      next('ratio', '∠A 和 ∠CDB 都与 ∠ADC 互余：△ACD ∽ △DCB。', 'CD 和 AC、BC 是什么关系？写出对应边的比，点 CD 对一对。');
    }
    function ratioDone() {
      S.ratio = S.root = true;
      dAt = performance.now();
      sfx.ding(988, { gain: 0.07, decay: 1.1 });
      note('cd2', '几何解释', `${fr('CD', 'AC')} = ${fr('BC', 'CD')}，因而 CD² = AC · BC = ab，CD = ${rt('ab')}。`);
      next('square', `${fr('CD', 'AC')} = ${fr('BC', 'CD')}，也就是 CD² = AC · BC = ab。`, 'CD² 真和菜园一样大？抓住 CD 往左拖，扫出正方形比一比。');
    }
    function squareDone() {
      S.sq = S.radius = true;
      S.sweep = 1;
      S.travel = 0;
      sqAt = performance.now();
      navigator.vibrate?.(30);
      chord();
      note('sq', '几何解释', '以 CD 为边的正方形，面积 CD² = ab = xy，和菜园一样大。');
      next('slide', `都是 ${areaText(area())} m²，一样大。CD 越长，菜园越大。`, '连接 OD，它总是半径 9。拖着拐角桩 C 滑一滑：CD 最长能多长？');
    }
    function leFound() {
      S.le = true;
      leAt = performance.now();
      sfx.ding(740, { gain: 0.06, decay: 0.9 });
      note('le', '几何解释', `连接 OD，OD 是圆的半径 ${fr('a + b', '2')}。点 C 不在圆心时，在直角三角形 OCD 中，CD 是直角边，OD 是斜边，所以 CD 比 OD 短。`);
    }
    // C on the centre: the garden turns over AB and falls exactly on the square.
    function centreDone() {
      spent = true;
      S.cx = 0;
      S.eq = true;
      eqAt = performance.now();
      foldAt = eqAt + 350;
      caught();
      later(350 + FOLD, () => chord(60));
      note('eq', '几何解释', '点 C 与圆心重合，即 a = b 时，CD 与 OD 重合，CD 等于半径。');
      next('law', 'C 不在圆心，CD 比半径短；到了圆心，a = b = 9，CD 就是半径。', `把 18 换成任意长度，${rt('ab')} 和 ${fr('a + b', '2')} 谁大谁小？什么时候相等？想好了，点半径对一对。`);
    }
    function conclude() {
      eqAt = performance.now();
      chord(70);
      note(
        'basic',
        '基本不等式',
        `把 18 换成别的长度，AB 仍是直径，每一步都照样成立。所以，如果 a > 0，b > 0，${rt('ab')} ≤ ${fr('a + b', '2')}，当且仅当 a = b 时，等号成立。通常称这个不等式为<b>基本不等式</b>。`,
        `如果 a > 0，b > 0，${rt('ab')} ≤ ${fr('a + b', '2')}，当且仅当 a = b 时，等号成立。`,
      );
      note(
        'mean',
        '基本不等式',
        `其中，${fr('a + b', '2')} 叫做正数 a，b 的<b>算术平均数</b>，${rt('ab')} 叫做正数 a，b 的<b>几何平均数</b>。基本不等式表明：两个正数的算术平均数不小于它们的几何平均数。`,
      );
      S.step = 'done';
      page.finish(`由 ${rt('xy')} ≤ ${fr('x + y', '2')} = ${fr('18', '2')} = 9，可得 xy ≤ 81，当且仅当 x = y = 9 时，上式等号成立。<br>${answer}`);
      say(`${rt('ab')} ≤ ${fr('a + b', '2')}，当且仅当 a = b 时，等号成立。`, '答：菜园围成边长为 9 m 的正方形时面积最大，是 81 m²。');
      place();
      redraw();
    }

    // ---- Drags ----
    let grab = 0,
      from = 0; // where the post stood when it was picked up
    const cOn = () => page.done || open('shape') || open('slide');
    let tick = 0;
    const cDrag = {
      obj: m.cPost,
      plane: 'xy',
      offset: 1,
      enabled: cOn,
      hint: () => (!cOn() ? '' : S.step === 'shape' ? '按住拐角桩，左右拖' : '按住拐角桩 C，沿 AB 滑动'),
      onStart(p) {
        spent = false;
        from = S.cx;
        if (p) grab = p.x - S.cx;
        if (page.reviewing) {
          page.resume();
          // Only a row from after the half circle keeps its figure; earlier ones have no letters to follow.
          say(S.sq ? 'C 滑到哪里，CD 都不超过半径。' : S.flat ? 'a + b 总是 18。' : 'x + y 总是 18。', '接着拖拐角桩，看面积怎么变。');
        }
      },
      onDrag(p) {
        if (!p || spent) return;
        const nx = clamp(p.x - grab, -7, 7);
        if (S.step === 'shape') {
          S.lo = Math.min(S.lo, nx);
          S.hi = Math.max(S.hi, nx);
        }
        if (S.step === 'slide' && !page.done) {
          S.travel += Math.abs(nx - S.cx);
          S.cx = nx;
          // Written while C is still off the centre and the triangle OCD is there to be seen.
          if (S.travel >= 1.2 && !S.le && Math.abs(nx) > 0.8) leFound();
          if (S.travel >= 2 && S.le && Math.abs(nx) < 0.35) {
            centreDone();
            redraw();
            return;
          }
        }
        S.cx = page.done && Math.abs(nx) < 0.25 ? 0 : nx;
        const n = Math.round(S.cx);
        if (n !== tick) sfx.ding(392 * 2 ** ((9 - Math.abs(n)) / 12), { gain: 0.025, decay: 0.14 });
        tick = n;
        place();
        redraw();
      },
      onEnd() {
        if (spent) return;
        // The post settles into the nearest whole metre.
        S.cx = Math.round(S.cx);
        if (S.step === 'shape' && !page.done) {
          if (S.cx === from) return place(), redraw();
          const tried = S.hi - S.lo >= 6 || ++S.tries >= 3;
          if (tried && Math.abs(S.cx) >= 3) return shapeDone();
          if (tried) say('x + y 总是 18，面积却在变。', '为了看得清楚，把拐角桩拖远些，换回一块细长的。');
          else say(`这样围，面积是 ${areaText(area())} m²。`, '再换几种围法，拖远一点。');
        } else if (S.step === 'slide' && !page.done) {
          if (S.cx === 0 && S.le) return centreDone();
          if (S.le) say('CD 是直角边，OD 是斜边，也是半径 9：CD 比它短。', '什么时候正好一样长？让 CD 再长一些。');
        }
        place();
        redraw();
      },
    };
    const swingDrag = {
      obj: m.swingGrip,
      cueTarget: m.rightSide,
      plane: 'xy',
      offset: 0.6,
      enabled: () => open('straighten'),
      hint: () => (open('straighten') ? '按住右边这段篱笆，往右放倒' : ''),
      onDrag(p) {
        if (!p || !open('straighten')) return;
        let th = Math.atan2(p.y, p.x - S.cx);
        if (th < -PI / 2) th = PI / 2;
        S.swing = clamp(th, 0, PI / 2);
        if (S.swing < 0.14) straightenDone();
        else place();
        redraw();
      },
      onEnd(moved) {
        if (moved && open('straighten')) say('还没放平。', '接着往右放，一直放到和前边接成一条线。');
      },
    };
    const pegOn = () => open('perp');
    const pegDrag = {
      obj: m.dPeg,
      plane: 'xy',
      offset: 0.5,
      enabled: pegOn,
      hint: () => (pegOn() ? '按住木钉，往前拉' : ''),
      onDrag(p) {
        if (!p || !pegOn()) return;
        const h = H();
        S.perp = clamp(-p.y, 0.8, h);
        if (S.perp >= h - 0.3) perpDone();
        else place();
        redraw();
      },
      onEnd(moved) {
        if (moved && pegOn()) say('两根线的夹角还大于 90°。', '接着往前拉，拉到半圆上。');
      },
    };
    let sweepFrom = 0;
    const sweepDrag = {
      obj: m.sweepGrip,
      cueTarget: m.dPeg,
      plane: 'xy',
      offset: 0.5,
      enabled: () => open('square'),
      hint: () => (open('square') ? '按住 CD，往左拖' : ''),
      onStart(p) {
        if (p) sweepFrom = p.x + S.sweep * H();
      },
      onDrag(p) {
        if (!p || !open('square')) return;
        const h = H();
        const s = clamp(sweepFrom - p.x, 0, h);
        S.sweep = s / h;
        if (s >= h - 0.35) squareDone();
        else place();
        redraw();
      },
      onEnd(moved) {
        if (moved && open('square')) say('还不是正方形。', '按住扫出来的这块，接着往左拉，拉到和 CD 一样宽。');
      },
    };
    const breathe = (k) => {
      pulsing = k / 0.09;
      dirty = true;
    };
    const tap = (obj, step, onTap, hint) => ({ obj, release: true, enabled: () => open(step), onTap: () => performance.now() - since > 450 && onTap(), hint, cuePulse: breathe });
    const taps = [
      tap(m.triTap, 'sim', simDone, '点三角形，对一对'),
      tap(m.cdTap, 'ratio', ratioDone, '点 CD，对一对'),
      tap(m.radiusTap, 'law', () => performance.now() > foldAt + FOLD && conclude(), '点半径，对一对'),
    ];
    const drags = [cDrag, swingDrag, pegDrag, sweepDrag];
    const api = draggable(m.ground, drags, { taps });
    const focus = { shape: m.cPost, straighten: m.swingGrip, perp: m.dPeg, sim: m.triTap, ratio: m.cdTap, square: m.sweepGrip, slide: m.cPost, law: m.radiusTap };
    cue = mathActionCue(camera, api, api, () => (page.reviewing || page.done ? null : focus[S.step]));

    // ---- Drawing ----
    const pulse = (now, at, ms) => clamp(1 - (now - at) / ms, 0, 1);
    function rightAngle(p, u, v, s = 0.6, col = white) {
      const q1 = [p[0] + u[0] * s, p[1] + u[1] * s],
        q2 = [p[0] + (u[0] + v[0]) * s, p[1] + (u[1] + v[1]) * s],
        q3 = [p[0] + v[0] * s, p[1] + v[1] * s];
      ink.poly([q1, q2, q3], col, 0.06);
    }
    const unit = (p, q) => {
      const d = dist(p, q);
      return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
    };
    function draw(now) {
      ink.clear();
      const cx = S.cx,
        [a, b] = sides(cx),
        h = H();
      const C = [cx, 0],
        Dp = [cx, -h];
      const n = areaText(a * b);
      const fold = clamp((now - foldAt) / FOLD, 0, 1);
      const eqP = Math.max(0.6 * pulse(now, eqAt, 900), fold >= 1 ? pulse(now, foldAt + FOLD, 1800) : 0);
      m.setFold(fold, fold >= 1 ? pulse(now, foldAt + FOLD, 1400) : 1);
      const eqNow = S.eq && Math.abs(cx) < 1e-6;
      const sqP = pulse(now, sqAt, 1400);
      // The square on CD: swept by the student, then kept beside the garden.
      if (S.sweep > 0) {
        const s = S.sweep * h,
          L = cx - s;
        const k = S.sq ? 0.14 + 0.3 * Math.max(sqP, eqP) : 0.16;
        ink.fill([[cx, 0], [L, 0], [L, -h], [cx, -h]], `rgba(255,200,61,${k})`);
        if (S.sq) ink.poly([[cx, 0], [L, 0], [L, -h], [cx, -h]], gold, 0.1 + 0.08 * Math.max(sqP, eqP), false, true);
        else {
          ink.line([L, 0], [L, -h], gold, false, 0.14);
          ink.line([L, -h], [cx, -h], gold, true, 0.08);
        }
      }
      // The two similar triangles.
      const asked = S.step === 'sim' && !page.reviewing;
      const showTri = asked || (S.tri && ['sim', 'ratio', 'square'].includes(S.step));
      if (showTri) {
        const t = asked ? 0.5 * pulsing : pulse(now, triAt, 1200);
        ink.fill([A, C, Dp], `rgba(88,196,221,${0.16 + 0.3 * t})`);
        ink.fill([Dp, C, B], `rgba(242,157,180,${0.16 + 0.3 * t})`);
      }
      // The garden outline flashes when its area is matched.
      const gP = Math.max(sqP, eqP);
      if (gP > 0) {
        ink.ctx.save();
        ink.ctx.globalAlpha = gP;
        ink.poly([[-9, 0], [cx, 0], [cx, b], [-9, b]], gold, 0.16, false, true);
        ink.ctx.restore();
      }
      // The half-fence: front side a (blue) and right side b (rose), swung down onto the line.
      if (!S.flat) {
        ink.line(A, C, blue, false, 0.14);
        const th = S.step === 'straighten' ? S.swing : PI / 2;
        const end = [cx + b * Math.cos(th), b * Math.sin(th)];
        if (S.step === 'straighten' && th < PI / 2 - 0.01) ink.arc(C, b, th, PI / 2, white, 0.07, true);
        ink.line(C, end, rose, false, 0.14);
        if (S.step === 'straighten') ink.dot(end, rose, 0.2);
      } else {
        ink.line(A, C, blue, false, 0.15);
        ink.line(C, B, rose, false, 0.15 + 0.08 * pulse(now, landAt, 900));
      }
      // The semicircle on AB, drawn on from A after the fence lands.
      if (S.flat) {
        const t = clamp((now - arcAt) / 1100, 0, 1);
        if (t > 0) ink.arc(O, 9, PI, PI + PI * t, white, 0.11);
        if (t >= 1) ink.dot(O, white, 0.16);
      }
      // The radius OD: the slanting side of the right triangle OCD, so CD never passes it.
      if (S.radius) {
        if (eqNow) ink.line(O, [0, -9], gold, false, 0.16 + 0.1 * eqP);
        else ink.line(O, Dp, white, false, 0.12 + 0.08 * pulse(now, leAt, 900));
      }
      // AD, BD and the rubber thread being pulled from D.
      if (S.linkA) ink.line(Dp, A, white, false, 0.09);
      if (S.linkB) ink.line(Dp, B, white, false, 0.09);
      if (S.step === 'perp' && !S.dSet) {
        // The threads run with the peg; the angle between them closes to 90° on the half circle.
        const peg = [cx, -S.perp];
        ink.line(peg, A, white, false, 0.09);
        ink.line(peg, B, white, false, 0.09);
        if (S.perp > 1.6) ink.label(peg, Math.ceil(((Math.atan(a / S.perp) + Math.atan(b / S.perp)) * 180) / PI) + '°', white, 0, -1.2, 0.85);
      }
      if (S.dSet) {
        rightAngle(C, [S.cx < 0 ? 1 : -1, 0], [0, -1]);
        if (S.linkA && S.linkB) rightAngle(Dp, unit(Dp, A), unit(Dp, B), 0.7);
        if (showTri && S.tri) {
          const r = 1.3;
          ink.arc(A, r, Math.atan2(-h, a), 0, white, 0.06);
          ink.arc(Dp, r, Math.atan2(h, b), PI / 2, white, 0.06);
        }
      }
      // CD: drawn up from C, then the bar that carries the product.
      if (S.step === 'perp' && !S.dSet) ink.line(C, [cx, -S.perp], gold, false, 0.14);
      if (S.dSet) ink.line(C, Dp, gold, false, 0.16 + 0.08 * Math.max(pulse(now, dAt, 800), eqP, ['ratio', 'law'].includes(S.step) ? 1.4 * pulsing : 0));
      // Beats on the figure.
      ink.burst(B, (now - landAt) / 800, rose, 1.1);
      ink.burst(Dp, (now - dAt) / 700, gold, 0.9);
      ink.burst(Dp, (now - triAt) / 800, white, 1);
      ink.burst([cx - h, -h], (now - sqAt) / 900, gold, 1.2);
      ink.burst([0, -9], (now - foldAt - FOLD) / 1000, gold, 1.8);
      ink.burst(O, (now - eqAt) / 1000, gold, 1.2);
      ink.burst(Dp, (now - leAt) / 700, white, 0.8);

      // ---- Letters and numbers, last ----
      // The garden's area, inside the bed (smaller when the bed is narrow).
      // Inside the bed when it fits; beside a narrow bed, behind a shallow one (the fence would hide it).
      const gs = 0.85 * (1 + 0.25 * gP);
      if (a < 3.6) ink.label([-9.6, b / 2], n + ' m²', gold, 0, 0, gs, true, 'right');
      else if (b < 4) ink.label([(-9 + cx) / 2, b + 1.5], n + ' m²', gold, 0, 0, gs);
      else ink.label([(-9 + cx) / 2, b / 2 + 0.3], n + ' m²', gold, 0, 0, gs);
      if (!S.flat) {
        ink.label([(-9 + cx) / 2, 0], 'x = ' + fmt(a), blue, 0, a < 3.5 ? -1.75 : -0.85, 0.72);
        const th = S.step === 'straighten' ? S.swing : PI / 2;
        const mid = [cx + (b / 2) * Math.cos(th), (b / 2) * Math.sin(th)];
        ink.label(mid, 'y = ' + fmt(b), rose, 0.75 * Math.sin(th), -0.85 * Math.cos(th), 0.72, true, th > 0.6 ? 'left' : 'center');
      } else {
        ink.label(A, 'A', white, -0.6, -0.62, 0.85);
        ink.label(B, 'B', white, 0.6, -0.62, 0.85);
        ink.label(C, 'C', white, 0.6, -0.62, 0.85);
        if (now - arcAt > 1100) ink.label(O, 'O', white, cx < 0 ? 0.6 : -0.6, -0.62, 0.85);
        if ((S.step === 'straighten' || (S.step === 'perp' && S.perp < 1.2)) && !S.dSet) ink.label([0, -1.95], 'a + b = 18', white, 0, 0, 0.72);
      }
      if (S.dSet) ink.label(Dp, 'D', white, (0.85 * Dp[0]) / 9, (0.85 * Dp[1]) / 9 - 0.05, 0.85);
      // The labels that move with C go where no line, arc or other label is in the way.
      const segs = [],
        boxes = [];
      if (S.flat) segs.push([A, B]);
      if (S.dSet) segs.push([C, Dp]);
      if (S.linkA) segs.push([Dp, A]);
      if (S.linkB) segs.push([Dp, B]);
      if (S.radius) segs.push([O, Dp]);
      if (S.sq) segs.push([[cx - h, 0], [cx - h, -h]], [[cx - h, -h], [cx, -h]]);
      const arcOn = S.flat;
      const boxAt = (p, w, hh, al) => {
        hh *= ink.big();
        const x0 = al === 'left' ? p[0] : al === 'right' ? p[0] - w : p[0] - w / 2;
        return [x0, p[1] - hh / 2, x0 + w, p[1] + hh / 2];
      };
      const inBox = (bx, x, y, pad = 0.15) => x > bx[0] - pad && x < bx[2] + pad && y > bx[1] - pad && y < bx[3] + pad;
      const free = (bx) => {
        if (bx[0] < X0 + 0.3 || bx[2] > X1 - 0.3 || bx[1] < Y0 + 0.3) return false;
        for (const [p, q] of segs) {
          const k = Math.ceil(dist(p, q) / 0.25);
          for (let i = 0; i <= k; i++) if (inBox(bx, p[0] + ((q[0] - p[0]) * i) / k, p[1] + ((q[1] - p[1]) * i) / k)) return false;
        }
        if (arcOn) for (let i = 0; i <= 120; i++) if (inBox(bx, 9 * Math.cos(PI + (PI * i) / 120), 9 * Math.sin(PI + (PI * i) / 120))) return false;
        return !boxes.some((o) => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]);
      };
      // Fixed letters near the line take their room first.
      const taken = (p, str, size, al = 'center') => boxes.push(boxAt(p, ink.measure(str, size), size, al));
      if (S.flat) {
        taken([-9.6, -0.62], 'A', 0.85);
        taken([9.6, -0.62], 'B', 0.85);
        taken([cx + 0.6, -0.62], 'C', 0.85);
        taken([cx < 0 ? 0.6 : -0.6, -0.62], 'O', 0.85);
        if ((S.step === 'straighten' || (S.step === 'perp' && S.perp < 1.2)) && !S.dSet) taken([0, -1.95], 'a + b = 18', 0.72);
      }
      if (S.dSet) taken([Dp[0] * (1 + 0.85 / 9), Dp[1] * (1 + 0.85 / 9)], 'D', 0.85);
      function place2(cands, str, col, size, tall = 1) {
        const w = ink.measure(str, size);
        const pick = cands.find(([p, al]) => free(boxAt(p, w, size * tall, al))) || cands[0];
        boxes.push(boxAt(pick[0], w, size * tall, pick[1]));
        ink.label(pick[0], str, col, 0, 0, size, true, pick[1]);
      }
      if (S.flat) {
        // a under AC (above it is the garden), b above CB where the ground is open.
        const ma = (-9 + cx) / 2,
          mb = (cx + 9) / 2,
          ca = [],
          cb = [];
        for (const y of [-0.85, -1.75, -2.65]) for (const dx of [0, -1.2, 1.2, -2.4]) ca.push([[ma + dx, y], 'center']);
        for (const y of [0.85, 1.7]) for (const dx of [0, 1, -1, 2]) if (mb + dx > cx + 1.8) cb.push([[mb + dx, y], 'center']);
        for (const y of [-0.85, -1.75, -2.65]) for (const dx of [0, 1.2, -1.2]) cb.push([[mb + dx, y], 'center']);
        place2(ca, 'a = ' + fmt(a), blue, 0.72);
        place2(cb, 'b = ' + fmt(b), rose, 0.72);
      }
      if (S.root) {
        const away = cx < 0 ? -1 : 1,
          cands = [];
        for (const y of [-h / 2, -0.35 * h, -0.65 * h])
          for (const sd of [away, -away]) cands.push([[cx + 0.45 * sd, y], sd < 0 ? 'right' : 'left']);
        place2(cands, eqNow ? '√ab = 9' : '√ab', gold, 0.8);
      }
      if (S.radius) {
        const away = cx < 0 && !eqNow ? 1 : -1,
          cands = [];
        // The side C is not on comes first, so this never sits against √ab.
        for (const sd of [away, -away]) for (const k of [0.5, 0.3, 0.35, 0.65, 0.8, 0.22]) for (const gap of [0.5, 0.9, 1.4]) cands.push([[cx * k + gap * sd, -h * k], sd < 0 ? 'right' : 'left']);
        place2(cands, '{a + b|2} = 9', eqNow ? gold : white, 0.78, 2.1);
      }
      if (S.sq) {
        const size = 0.85 * (1 + 0.25 * Math.max(sqP, eqP)),
          str = n + ' m²',
          w = ink.measure(str, size);
        const L = cx - h + w / 2 + 0.4;
        place2(
          [
            [[L, -h + 0.75], 'center'],
            [[cx - h / 2, -0.78 * h], 'center'],
            [[cx - h / 2, -h / 2], 'center'],
            [[L, -0.3 * h], 'center'],
            [[cx - h / 2, -0.3 * h], 'center'],
            [[cx - h / 2, -h - 0.8], 'center'],
          ],
          str,
          gold,
          size,
        );
      }
      ink.flush();
    }

    // ---- QA: the same handlers the pointer drives ----
    const V = (x, y) => new T.Vector3(x, y, 0);
    const add = page.test,
      check = page.check;
    function drag(d, path) {
      check(d.enabled(), '这一步还不能拖');
      d.onStart?.(V(...path[0]));
      for (const q of path.slice(1)) d.onDrag(V(...q));
      d.onEnd?.(true);
    }
    add('开场先问问题', () => check(S.step === 'shape' && page.rowCount() === 1, '开场不对'));
    add(
      '拖拐角桩换围法',
      () => {
        drag(cDrag, [[S.cx, 0], [-7, 0], [-1, 0]]);
        check(S.step === 'shape', '太方的时候不该往下走');
        drag(cDrag, [[S.cx, 0], [2, 0], [-4, 0]]);
        check(page.has('xy'), '没有写出 x + y = 18');
      },
      0.5,
    );
    add(
      '放倒右边的篱笆',
      () => {
        const r = Math.min(6, (9 - S.cx) * 0.6),
          path = [];
        for (let th = PI / 2; th > -0.1; th -= 0.08) path.push([S.cx + r * Math.cos(th), r * Math.sin(th)]);
        drag(swingDrag, path);
        check(S.flat, '篱笆没有放平');
      },
      1.8,
    );
    add(
      '木钉拉到半圆上',
      () => {
        const h = H();
        drag(pegDrag, [[S.cx, -0.8], [S.cx, -h / 2]]);
        check(!S.dSet, '半路不该算到');
        drag(pegDrag, [[S.cx, -0.8], [S.cx, -h / 2], [S.cx, -h - 0.4]]);
        check(S.dSet, '木钉没有碰到半圆');
      },
      0.8,
    );
    const touch = (obj) => {
      const t = taps.find((x) => x.obj === obj);
      check(t.enabled(), '这一步还不能点');
      since = 0;
      t.onTap();
    };
    add('点三角形、点 CD：相似，CD² = ab', () => {
      touch(m.triTap);
      check(S.tri && S.step === 'ratio', '没有相似');
      touch(m.cdTap);
      check(S.root && Math.abs(H() ** 2 - area()) < 1e-9, 'CD² 不等于 ab');
    }, 1);
    add(
      '扫出正方形',
      () => {
        const h = H();
        drag(sweepDrag, [[S.cx, -h / 2], [S.cx - h / 2, -h / 2], [S.cx - h - 0.4, -h / 2]]);
        check(S.sq, '正方形没有扫满');
      },
      1.2,
    );
    add(
      '滑动 C（还不到圆心）',
      () => {
        drag(cDrag, [[S.cx, 0], [S.cx + 1.5, 0], [S.cx + 3.2, 0]]);
        check(page.has('le'), '没有写出 CD 不超过半径');
      },
      1,
    );
    add(
      '滑到圆心',
      () => {
        drag(cDrag, [[S.cx, 0], [-0.6, 0], [0.1, 0]]);
        check(S.eq && S.step === 'law', '没有到圆心');
      },
      2.4,
    );
    add('点半径：基本不等式和答句', () => {
      touch(m.radiusTap);
      check(page.done && page.has('basic') && page.has('answer'), '没有答完');
    }, 0.6);
    add('回看与重来', () => {
      document.querySelector('.ac-row:nth-of-type(4)')?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'shape' && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: (W + 1.2) * M, d: (frameY1 - frameY0) * M, h: 0.03 },
      view: { elev: 58, azim: 0, lookY: 0.3, frameMargin: 1.04, portraitBottomInset: 50 },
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
        const moving =
          now - landAt < 900 ||
          (now > arcAt && now - arcAt < 1250) ||
          now - dAt < 800 ||
          now - triAt < 1300 ||
          now - sqAt < 1500 ||
          now - leAt < 800 ||
          now - eqAt < 1200 ||
          now - foldAt < FOLD + 2000;
        if ((dirty || moving || now < drawUntil) && now - lastDraw > 26) {
          draw(now);
          dirty = false;
          lastDraw = now;
        }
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
      debug: { S, qa: page.qa, parts: () => ({ ground: m.ground, drags }) },
    };
  },
};
