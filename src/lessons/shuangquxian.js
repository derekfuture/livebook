// 选择性必修第一册 3.2.1 · 双曲线及其标准方程（第 118–121 页）：两盏河灯先后一晃，石子落在哪里。
import * as T from 'three';
import { draggable, rayToLocal } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makePond, trackX, TRACK_Y, TRACK_Z, GOLD, BLUE, RED, TEAL, WHITE } from './kit/pondScene.js';
import { V, C, HALF, REACH, LOW, FL, FR, FU, FD, P, dist, lerp2, meet, branch, branchX } from './kit/pondMath.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import './kit/pondNotes.css';

const opening = '两盏灯先后一晃，石子落在哪里？';
const model = '水波每秒走 2 格。右灯先晃，3 秒后左灯才晃。';
const fr = (n, d) => '<span class="ac-fr"><span>' + n + '</span><span>' + d + '</span></span>';
const eq = (a, b, x = 'x', y = 'y') => '<span class="pd-eq">' + fr(x + '²', a) + ' − ' + fr(y + '²', b) + ' = 1</span>';
const g = (s) => '<span class="pd-g">' + s + '</span>',
  b = (s) => '<span class="pd-b">' + s + '</span>';
const f1 = g('F₁'),
  f2 = b('F₂');
const definition =
  '平面内与两个定点 ' +
  f1 +
  '，' +
  f2 +
  ' 的距离的差的绝对值等于非零常数（小于 |F₁F₂|）的点的轨迹叫做<b>双曲线</b>。<br>两个定点叫做焦点，两焦点间的距离叫做焦距。<br>设焦距 |F₁F₂| = 2c，差的绝对值为 2a，0 ＜ a ＜ c。';
const differ =
  f1 + '(−c, 0)，' + f2 + '(c, 0)，M(x, y)<br>' + g('|MF₁|') + '² − ' + b('|MF₂|') + '² = (x + c)² − (x − c)² = 4cx';
const derive =
  g('|MF₁|') + ' − ' + b('|MF₂|') + ' = ±2a　①<br>两式相除，' + g('|MF₁|') + ' + ' + b('|MF₂|') + ' = ±' + fr('2cx', 'a') + '　②<br>① + ②，除以 2：' + g('|MF₁|') + ' = ±(a + ' + fr('cx', 'a') + ')<br>两边平方：(x + c)² + y² = (a + ' + fr('cx', 'a') + ')²<br>两边的 2cx 消掉，整理得　' + eq('a²', 'c² − a²');
const standardX = 'c ＞ a，记 b² = c² − a²（b ＞ 0）<br>焦点 (±c, 0)　' + eq('a²', 'b²') + '<br>2a = 6，2c = 10　' + eq('9', '16');
const standardY = '焦点 (0, ±c)　' + eq('a²', 'b²', 'y', 'x') + '<br>2a = 4，2c = 10　' + eq('4', '21', 'y', 'x');
const answer = '石子落在两支的交点 P。<br>两个方程联立，x² = 12.6，y² = 6.4；右灯、上灯先晃，x、y 都取正，P 约为 (3.5, 2.5)。';
const MY = 3; // the height of M while the equation is derived: M(3.75, 3)
const GHOST = 0.5;
const fresh = () => ({
  step: 'guess',
  tries: 0,
  dots: [],
  right: 0,
  left: 0,
  ghosts: [],
  ghostsUp: [], // the same for the upper and lower lanterns: signed by which rocked first
  my: 1.6,
  lo: 1.6,
  hi: 1.6,
  d: 3,
  zero: false,
  five: false,
  axes: 0,
  h: MY,
  ask: '', // the segment the student is asked to work out, then taps to check: 'y' | 'mean' | 'square' | 'b'
  rodUp: false,
  side: C,
  rod: 0,
  up: 0,
  downGhost: false,
  family: 0,
  moon: 0.12,
});
const clamp = T.MathUtils.clamp,
  ease = (k) => T.MathUtils.smoothstep(k, 0, 1);

export default {
  id: 'shuangquxian',
  fig: '水波定位',
  title: '双曲线及其标准方程',
  flow: 'explore',
  ask: model + '<br>石子落在哪里？',
  conclusion: {
    page: 123,
    rect: [66, 50, 540, 122],
    crops: [
      { page: 122, rect: [58, 676, 536, 772] },
      { page: 123, rect: [66, 50, 540, 122] },
      { page: 123, rect: [62, 190, 542, 780] },
      { page: 124, rect: [55, 128, 535, 296] },
      { page: 125, rect: [66, 48, 543, 142] },
    ],
    quote: '一般地，我们把平面内与两个定点 F₁，F₂ 的距离的差的绝对值等于非零常数（小于 |F₁F₂|）的点的轨迹叫做双曲线。',
    why:
      '石子到灯、灯到石子，是同一段路。让水波从两盏灯倒着走，一盏早 3 秒出发，两圈的交点到两灯的距离就总差 2 × 3 = 6 格，这些点连起来是双曲线的一支。上下两盏灯差 2 秒，又给出一支。这两支只交于一点。<br><br>' +
      '反过来，坐标满足标准方程的点也都在曲线上：把 y² 代回去，|MF₁| = |a + ' +
      fr('cx', 'a') +
      '|，|MF₂| = |a − ' +
      fr('cx', 'a') +
      '|。由 |x| ≥ a 和 c ＞ a，两者之差的绝对值正好是 2a。<br><br>' +
      '左右两灯：' +
      eq('9', '16') +
      '（x ≥ 3）；上下两灯：' +
      eq('4', '21', 'y', 'x') +
      '（y ≥ 2）。联立得 x² = 12.6，y² = 6.4，x、y 都取正，所以 P 约为 (3.5, 2.5)。',
    src: '人教 A 版选择性必修第一册，第 118 至 121 页。水池和数据是为这一页设定的；课本用听到炮弹爆炸声的时间差讲同样的道理。水波按匀速处理。',
  },
  create({ camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makePond(group);
    const S = fresh();
    let ui,
      stage,
      wasCalm,
      t = 0,
      last = 0;
    // Things in motion, never part of a snapshot.
    let events = [],
      first = null,
      pair = null,
      fall = null,
      run = null,
      back = null,
      grab = null,
      burst = null,
      hold = false;
    let askedAt = -9, // a double click must not answer the next question too
      breath = 0;
    // These only finish the picture he began; the next thing always waits for him (DESIGN-数学 第八节).
    const at = (when, fn) => events.push({ when, fn });
    const after = (sec, fn) => at(t + sec, fn);
    function still() {
      events = [];
      first = pair = fall = run = back = grab = burst = null;
      hold = false;
      m.calm();
      for (const l of Object.values(m.lamps)) l.flash = -Infinity;
    }
    const page = mathPage({
      question: model + '石子落在哪里？',
      sentence: m.sentence,
      leash: 0.16,
      snapshot: () => (page.rowCount() ? JSON.parse(JSON.stringify(S)) : fresh()),
      restore(snap) {
        settle(snap);
      },
      onReset() {
        settle(fresh());
        page.say(opening, '拿起石子投一颗，看两盏灯相差几秒晃。');
        record(1);
      },
    });
    function settle(state) {
      grab = null; // a drag cut short finds nothing
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      still();
      Object.assign(S, state);
      stage.resetView();
      m.rock.position.copy(home());
    }
    const home = () => (S.step === 'stone' || S.step === 'done' ? new T.Vector3(6.9, -3.4, 0.95) : new T.Vector3(-1.4, -2.6, 0.95));
    function beat(freq, p) {
      burst = { t, p };
      sfx.ding(freq, { gain: 0.06, decay: 1.2 });
      sfx.ding(freq * 1.5, { gain: 0.03, decay: 1.4 });
    }
    const chime = { L: 523, R: 659, U: 784, D: 440 },
      tone = { L: GOLD, R: BLUE, U: RED, D: TEAL },
      focus = { L: FL, R: FR, U: FU, D: FD };
    function rock(k, when) {
      m.lamps[k].flash = when;
      sfx.ding(chime[k], { gain: 0.045, decay: 0.9 });
    }

    // The night's record: the water is too dark to see, only the lanterns move.
    function record(delay) {
      const t0 = t + delay;
      m.wave(P, t0 - 1, WHITE, 1, true);
      at(t0 + dist(P, FR) / V - 1, () => {
        rock('R', t);
        run = { from: t, stop: 3, early: BLUE, late: GOLD };
      });
      at(t0 + dist(P, FL) / V - 1, () => rock('L', t));
      at(t0 + 8, () => {
        if (S.step === 'guess' && !S.tries && !fall && !grab) record(0.4);
      });
    }

    // ---- 一、投石子 ----
    function drop(p) {
      if (fall || hold) return;
      const target = [clamp(p[0], -8.2, 8.2), clamp(p[1], -5.2, 6.2)];
      if (S.step === 'stone' && dist(target, P) < 0.75) target.splice(0, 2, ...P);
      events = [];
      run = null;
      m.calm();
      hold = true;
      fall = { t0: t, from: m.rock.position.clone(), to: target };
      after(0.55, () => {
        sfx.clink({ freq: 420, gain: 0.05 });
        m.wave(target, t);
        S.moon = S.step === 'stone' ? 1.15 : 0.75;
        if (S.step === 'stone') verify(target);
        else listen(target);
      });
    }
    function listen(p) {
      const l = dist(p, FL) / V,
        r = dist(p, FR) / V,
        d = l - r,
        near = d >= 0 ? 'R' : 'L',
        far = d >= 0 ? 'L' : 'R';
      after(Math.min(l, r), () => {
        rock(near, t);
        run = { from: t, stop: Math.abs(d), early: tone[near], late: tone[far] };
      });
      after(Math.max(l, r), () => {
        rock(far, t);
        S.tries++;
        S.dots.push(p);
        const hit = Math.abs(d - 3) < 0.2;
        const read = Math.abs(d).toFixed(1);
        hold = false;
        fall = null;
        if (!hit && S.tries < 2) {
          page.say(d < -0.05 ? '这回是左灯先晃，差 ' + read + ' 秒。' : '这回差 ' + read + ' 秒，记录是 3 秒。', '换个地方，再投一颗。');
          return;
        }
        S.step = 'pair';
        page.say(
          hit ? '差 3 秒，对上了。只有这一处吗？' : d < -0.05 ? '左灯先晃了 ' + read + ' 秒，也不对。一处一处试不完。' : '差 ' + read + ' 秒，也不对。一处一处试不完。',
          '灯到石子和石子到灯一样远，倒过来：先点左灯，尺走到 3 秒再点右灯。',
        );
      });
    }

    // ---- 二、从灯出发的两圈水波 ----
    const mates = { L: 'R', R: 'L', U: 'D', D: 'U' };
    function lampReady(k) {
      if (hold || pair || page.done || page.reviewing) return false;
      const upright = k === 'U' || k === 'D';
      if (S.step === 'up') return upright && (!first || first.k !== k);
      return (S.step === 'pair' || S.step === 'pair2') && !upright && (!first || first.k !== k);
    }
    function touch(k) {
      if (!lampReady(k)) return;
      const want = S.step === 'up' ? 2 : 3;
      S.moon = Math.max(S.moon, 0.75);
      if (!first) {
        m.calm();
        first = { k, t0: t };
        m.lamps[k].flash = t;
        m.wave(focus[k], t, tone[k]);
        sfx.ding(chime[k], { gain: 0.045, decay: 0.9 });
        run = { from: t, stop: Infinity, early: tone[k], late: tone[mates[k]] };
        after(7.2, () => {
          if (!first) return;
          first = run = null;
          page.say('这一圈已经出了水池。', guide());
        });
        return;
      }
      let d = t - first.t0;
      if (Math.abs(d - want) < 0.42) d = want;
      const t1 = first.t0 + d,
        lead = first.k;
      events = [];
      m.wave(focus[k], t1, tone[k]);
      const light = () => {
        m.lamps[k].flash = t;
        sfx.ding(chime[k], { gain: 0.045, decay: 0.9 });
      };
      if (t1 > t) at(t1, light);
      else light();
      run = { from: first.t0, stop: d, early: tone[lead], late: tone[k] };
      // The lead ring's lantern is the farther focus of every crossing.
      pair = { d, t0: first.t0, t1, lead, good: d === want, up: S.step === 'up', reach: 0 };
      first = null;
      S.rodUp = false;
      if (d >= 5) {
        page.say('晚了 ' + d.toFixed(1) + ' 秒，两圈碰不上了。', guide());
        after(1.6, () => {
          pair = run = null;
          m.calm();
        });
        return;
      }
      // One touch, one sentence: it is said now, and the crossing draws what it says.
      page.say(...told(pair));
      at(t1 + 3.75, landed);
    }
    const guide = () =>
      S.step === 'up' ? '先点下面的灯，隔 2 秒点上面的灯。' : S.step === 'pair2' && !S.left ? '先点右灯，隔 3 秒点左灯。' : '先点左灯，隔 3 秒点右灯。';
    function told({ good, lead, d }) {
      if (!good) return ['隔 ' + d.toFixed(1) + ' 秒，画出的是另一条，记录是 ' + (S.step === 'up' ? 2 : 3) + ' 秒。', guide()];
      if (S.step === 'up')
        return lead === 'D' ? ['上灯先晃 2 秒的，都在这一支上。', '看它和刚才那一支交在哪儿。'] : ['这是下灯先晃的一支，记录是上灯先晃。', guide()];
      if (S.step === 'pair')
        return lead === 'L' ? ['两圈相碰的地方都差 3 秒：石子就在这条线上。', '等它画完，拖着 M 沿线走，看两段路差多少。'] : ['这是左灯先晃的一支，记录是右灯先晃。', '先点左灯，隔 3 秒点右灯。'];
      return lead === 'R' ? ['换个先后，得到另一支，差仍是 6 格。', '推石沿上的铜钮，把相差的 3 秒改一改。'] : ['这一支已经有了，换个先后试试。', guide()];
    }
    function landed() {
      const { good, lead, d } = pair;
      pair = run = null;
      if (S.step === 'up') {
        if (good && lead === 'D') {
          S.up = 1;
          S.step = 'stone';
          m.rock.position.copy(home());
          beat(880, P);
          page.note('y', '标准方程', standardY, '焦点在 y 轴上，y² 在前面。<br>上下两灯差 2 秒：a = 2，c = 5。');
          after(1.2, toSolve);
        } else if (good) S.downGhost = true;
        else S.ghostsUp.push((lead === 'D' ? 1 : -1) * Math.max(0.05, d));
        return;
      }
      if (!good) return ghost(d);
      S[lead === 'L' ? 'right' : 'left'] = 1;
      if (S.step === 'pair' && lead === 'L') {
        S.step = 'walk';
        beat(587, [3, 0]);
      } else if (S.step === 'pair2' && S.left) toSlide();
    }
    // He works P out from the two equations first; the stone is thrown to check it.
    function toSolve() {
      page.say('P 在两支上，板书上的两个方程它都满足。', '联立，解出 x² 和 y²，P 在第几格？算好了，把石子投过去对一对。');
    }
    function ghost(d) {
      const k = Math.round(d * 10) / 10;
      if (k < 5 && Math.abs(k - 3) > 0.05 && !S.ghosts.includes(k)) S.ghosts.push(k);
    }
    function toSlide() {
      S.step = 'slide';
      S.right = S.left = 1;
      S.d = 3;
      beat(659, [-3, 0]);
    }

    const caught = () => sfx.clink({ freq: 760, gain: 0.05 }); // the hand has come to the place

    // ---- Dragging ----
    const xy = (p) => [p.x, p.y];
    const drags = [];
    function drag(obj, steps, hint, move, end, { offset = 0.3, start, cueSide } = {}) {
      const item = {
        obj,
        cueSide,          // the hint stands beside the handle, clear of the point above it
        plane: 'xy',
        offset,
        enabled: () => !hold && !page.done && !page.reviewing && !S.ask && steps.includes(S.step),
        hint: () => (item.enabled() ? hint : ''),
        onStart(p) {
          if (!p) return;
          grab = item;
          if (stage.viewChanged) stage.resetView();
          start?.(xy(p));
        },
        onDrag(p) {
          if (p && grab === item && item.enabled()) move(xy(p));
        },
        onEnd(moved) {
          if (grab === item && item.enabled()) end?.(moved);
          grab = null;
        },
      };
      drags.push(item);
      return item;
    }
    const stoneDrag = drag(
      m.rock,
      ['guess', 'stone'],
      '拖到想投的地方，松手',
      (p) => m.rock.position.set(clamp(p[0], -8.2, 8.2), clamp(p[1], -5.2, 6.2), 0.95),
      (moved) => moved && drop([m.rock.position.x, m.rock.position.y]),
      { offset: 0.95 },
    );
    const walk = drag(
      m.M,
      ['walk'],
      '沿着曲线拖动 M',
      (p) => {
        S.my = clamp(p[1], LOW + 0.3, REACH - 0.35);
        S.lo = Math.min(S.lo, S.my);
        S.hi = Math.max(S.hi, S.my);
      },
      () => {
        if (S.hi - S.lo < 4) {
          page.say('两段路都在变，差变了没有？', '拖着 M 再走远一点，看石沿上的尺。');
          return;
        }
        S.step = 'pair2';
        sfx.clink({ freq: 660, gain: 0.03 });
        if (S.left) {
          toSlide();
          page.say('远近都在变，差总是 6 格。两支都是这样。', '推石沿上的铜钮，把相差的 3 秒改一改。');
          return;
        }
        page.say('远近都在变，差总是 6 格，也就是 3 秒。', '要是左灯先晃呢？先点右灯，隔 3 秒点左灯。');
      },
    );
    const slide = drag(
      m.knob,
      ['slide'],
      '左右推铜钮，改变相差的时间',
      (p) => {
        let d = clamp((p[0] + 5) / V, 0, 6.3);
        for (const [s, w] of [
          [0, 0.16],
          [3, 0.09],
          [5, 0.12],
        ])
          if (Math.abs(d - s) < w) d = s;
        // Every half second passed leaves its own pair of curves on the water.
        const lo = Math.min(S.d, d),
          hi = Math.max(S.d, d);
        for (let k = Math.ceil(lo / GHOST) * GHOST; k <= hi + 1e-9; k += GHOST) ghost(k);
        if (d !== S.d && (d === 0 || d === 3 || d === 5)) caught();
        S.d = d;
        if (d === 0) S.zero = true;
        if (d >= 5) S.five = true;
        const rest = S.zero && S.five ? '松手，回到 3 秒。' : S.zero ? '再推向右头：最多能差几秒？' : S.five ? '再推回左头：一秒不差会怎样？' : '往左推到 0，往右推过 5，两头都看看。';
        if (d === 0) page.say('一秒不差：两支合成一条直线，两灯的中垂线。', rest);
        else if (d === 5) page.say('差 5 秒正好是灯距，收成两条射线。', rest);
        else if (d > 5) page.say('5 秒已走完灯距，再多就没有这样的点。', rest);
        else page.say('差 ' + d.toFixed(1) + ' 秒，两支曲线' + (d < 3 ? '张得更开。' : d > 3 ? '收得更紧。' : '回到了记录。'), rest);
      },
      () => {
        if (!S.zero || !S.five) return;
        hold = true;
        back = { t0: t, from: S.d };
        after(0.8, () => {
          back = null;
          hold = false;
          S.d = 3;
          S.step = 'drop';
          S.axes = 1;
          axesAt = t;
          beat(740, [0, 0]);
          page.note('def', '定义', definition, '到两焦点的距离之差，绝对值不变。<br>这个差不为零，又小于焦距。');
          page.say('差不为零，又小于灯距，才有双曲线。', '设灯距 2c，差 2a，原点取在两灯正中。从 M(x, y) 放下垂线，落到 x 轴。');
        });
      },
      { offset: TRACK_Z },
    );
    let axesAt = -Infinity;
    const plumb = drag(
      m.foot,
      ['drop'],
      '往下拖到 x 轴',
      (p) => {
        const was = S.h;
        S.h = clamp(p[1], 0, MY);
        if (S.h < 0.2) S.h = 0;
        if (S.h === 0 && was) caught();
      },
      () => {
        if (S.h > 0) {
          page.say('垂线还没落到 x 轴。', '继续往下拖。');
          return;
        }
        sfx.clink({ freq: 660, gain: 0.03 });
        ask('y');
        page.say('两个直角三角形共用 y。', '两段路的平方相减，剩下什么？算好了，点垂线对一对。');
      },
      { cueSide: true },
    );
    // cx = a × (half the sum): one rectangle, its base pushed from F2 (c) to A (a). The height that grows is the mean of the two ways.
    let squeezeAt = -Infinity;
    const X0 = branchX(3, MY);
    const tall = () => (C * X0) / S.side;
    const push = drag(
      m.edge,
      ['squeeze'],
      '往左推到曲线上的 A 点',
      (p) => {
        const was = S.side;
        S.side = clamp(p[0], 3, C); // the edge comes to rest against A
        if (S.side < 3.14) S.side = 3;
        if (S.side === 3 && was > 3) caught();
      },
      () => {
        if (S.side !== 3) {
          page.say('底边还比 a 长。', '继续往左，推到 A 点。');
          return;
        }
        beat(698, [3, tall()]);
        ask('mean');
        page.say('底边推到 a，高正好是两段路的平均。', '看石沿：一段比它多 a，一段少 a。高用 a、c、x 怎么写？算好了，点高对一对。');
      },
    );
    const lift = drag(
      m.top,
      ['ladder'],
      '沿 y 轴往上提',
      (p) => {
        const was = S.rod;
        S.rod = clamp(p[1], 0, 4.96);
        if (Math.abs(S.rod - 4) < 0.16) S.rod = 4;
        if (S.rod === 4 && was !== 4) caught();
      },
      () => {
        if (S.rod !== 4) {
          page.say(S.rod < 4 ? '杆脚还没到 A。' : '杆脚滑过了 A。', S.rod < 4 ? '再往上提一点。' : '往下放一点。');
          return;
        }
        beat(784, [0, 4]);
        S.step = 'abc';
        ask('b');
        page.say('杆长 c，杆脚离 O 正好是 a。', '|OB|² 怎么写？方程里哪一项就是它？算好了，点 OB 对一对。');
      },
    );
    // ---- The student has worked something out and taps the segment to check it ----
    function ask(k) {
      S.ask = k;
      askedAt = performance.now();
    }
    const checks = {
      y() {
        page.note('diff', '推导', differ, '共用的 y² 消掉了，只剩 4cx。');
        S.ask = '';
        S.step = 'squeeze';
        squeezeAt = t;
        page.say('y² 消掉，剩 4cx；它也是差 2a 乘和，所以 cx = a × 和的一半。', '面积 cx 不变：把底边从 c 推到 a，看高变成多少。');
      },
      mean() {
        ask('square');
        page.say('高是 ' + fr('cx', 'a') + '，M 在右支：|MF₁| = a + ' + fr('cx', 'a') + '。', '|MF₁| 还能用 x、y 写。两边平方，整理成方程，会是什么样？算好了，再点高对一对。');
      },
      square() {
        S.ask = '';
        page.note('derive', '推导', derive, '面积不变，高长到 ' + fr('cx', 'a') + '，是两段路的平均。<br>一段多 a，一段少 a，再平方一次就是方程。');
        S.step = 'ladder';
        page.say('两边平方，2cx 消掉，就是方程。', '方程的分母，图上看得见。提起长为 c 的杆，让杆脚滑到 A 点。');
      },
      b() {
        S.ask = '';
        S.rodUp = true;
        page.note('x', '标准方程', standardX, '|OB|² = c² − a²，记作 b²。<br>a = 3，b = 4，c = 5。');
        S.step = 'up';
        upAt = t;
        page.say('|OB|² = c² − a²，正是 y² 的分母，记作 b²，b = 4。', '石子在这一支的哪一点？再看上下两盏灯，上灯早 2 秒：先点下灯，隔 2 秒点上灯。');
      },
    };
    const askTap = {
      obj: m.askPick,
      enabled: () => !!S.ask && !hold && !page.done && !page.reviewing,
      hint: () => (S.ask ? '算好了，点一下对一对' : ''),
      cuePulse: (v) => (breath = v / 0.09),
      release: true,
      onTap() {
        if (performance.now() - askedAt < 450) return;
        sfx.ding(988, { gain: 0.07, decay: 1.1 });
        checks[S.ask]();
      },
    };
    let upAt = -Infinity;

    // ---- 五、对记录 ----
    function verify(p) {
      const ok = dist(p, P) < 1e-6;
      const list = ['L', 'R', 'U', 'D'].map((k) => [k, dist(p, focus[k]) / V]).sort((u, v) => u[1] - v[1]);
      for (const [k, s] of list) after(s, () => rock(k, t));
      after(list[3][1] + 0.35, () => {
        fall = null;
        hold = false;
        if (!ok) {
          const L = dist(p, FL) / V,
            R = dist(p, FR) / V,
            U = dist(p, FU) / V,
            D = dist(p, FD) / V;
          // Which lamp rocks first is half of the record: the mirror image of P has the same differences.
          const first = (a, b, x, y) => (Math.abs(a - b) < 0.05 ? x + y + '灯一齐晃' : (a < b ? x : y) + '灯先晃 ' + Math.abs(a - b).toFixed(1) + ' 秒');
          page.say(first(L, R, '左', '右') + '，' + first(U, D, '上', '下') + '。', '记录是右灯先晃 3 秒，上灯先晃 2 秒。两个方程再解一遍，数着格子投。');
          return;
        }
        S.step = 'done';
        S.family = 1;
        famAt = t;
        S.moon = 1.3;
        m.calm();
        for (let i = 0; i < 5; i++) for (const k of ['L', 'R']) m.wave(focus[k], t + i * 1.5, tone[k], 0.8);
        beat(988, P);
        page.finish(answer);
      }, true);
    }
    let famAt = -Infinity;

    const taps = Object.keys(m.lamps).map((k) => ({
      obj: m.lamps[k].g,
      enabled: () => m.lamps[k].g.visible && lampReady(k),
      hint: () => (lampReady(k) ? '点一下，水波从这盏灯出发' : ''),
      onTap: () => touch(k),
    }));
    // The water itself takes the stone: a tap drops it there.
    const pool = {
      obj: m.surface,
      enabled: () => !hold && !page.done && !page.reviewing && (S.step === 'guess' || S.step === 'stone'),
      hint: () => (pool.enabled() ? '点水面，石子就落在那里' : ''),
      onTap(ray) {
        const p = rayToLocal(ray, m.face, 'xy', 0);
        if (p) drop(xy(p));
      },
    };
    taps.push(pool, askTap);
    const api = draggable(m.face, drags, { taps });
    function current() {
      if (page.done || page.reviewing || hold) return null;
      if (S.ask) return m.askPick;
      if (S.step === 'guess' || S.step === 'stone') return m.rock;
      if (S.step === 'walk') return m.M;
      if (S.step === 'slide') return m.knob;
      if (S.step === 'drop') return m.foot;
      if (S.step === 'squeeze') return m.edge;
      if (S.step === 'ladder') return m.top;
      if (pair) return null;
      const want = S.step === 'up' ? ['D', 'U'] : S.step === 'pair2' && !S.left ? ['R', 'L'] : ['L', 'R'];
      return m.lamps[first ? mates[first.k] : want[0]].g;
    }
    const cue = mathActionCue(camera, api, api, current);

    // ---- Drawing: everything on the water is computed from S and the clock ----
    const cache = new Map();
    function curveOf(a, side, up) {
      const key = a.toFixed(3) + side + (up ? 'u' : '');
      if (!cache.has(key)) {
        if (cache.size > 400) cache.clear();
        cache.set(key, branch(a, side, { up }));
      }
      return cache.get(key);
    }
    const part = (pts, k) => {
      // The middle share k of a branch: it opens from its vertex both ways.
      if (k >= 1) return pts;
      const n = pts.length - 1,
        w = (n / 2) * k;
      return pts.slice(Math.floor(n / 2 - w), Math.ceil(n / 2 + w) + 1);
    };
    const circle = (pen, [x, y], r, z = 0.2, n = 40) => pen.path(Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]), z);
    function draw() {
      const q = m.pens;
      m.clear();
      m.at('F1', -5, -1.45);
      m.at('F2', 5, -1.45);
      const slideNow = S.step === 'slide' || back;
      const eqStep = ['drop', 'squeeze', 'ladder', 'abc', 'up', 'stone', 'done'].includes(S.step);

      // The family left behind; at the end every half second shows its pair.
      const famK = S.family ? clamp((t - famAt) / 3.2, 0, 1) : 0;
      q.family.k = S.family ? 1 : slideNow || S.step === 'drop' ? 0.75 : ['squeeze', 'ladder', 'abc'].includes(S.step) ? 0.22 : S.step === 'up' ? (S.ghostsUp.length ? 0.4 : 0.12) : S.step === 'stone' ? 0.12 : 0.55;
      for (const k of S.family ? [0, 0.5, 1, 1.5, 2, 2.5, 3.5, 4, 4.5] : S.ghosts)
        for (const s of k === 0 ? [1] : [1, -1]) {
          const share = S.family ? ease(famK * 1.6 - k * 0.12) : 1;
          if (share > 0) q.family.path(part(curveOf(k, s), share), 0.15);
        }

      // Axes of the pond.
      const ax = S.axes ? ease((t - axesAt) / 0.9) : 0;
      if (ax > 0) {
        q.axis.line([-8.6 * ax, 0], [8.6 * ax, 0], 0.13);
        q.axis.line([0, -5.4 * ax], [0, 6.75 * ax], 0.13);
        if (ax === 1) {
          q.axis.path([[8.25, 0.2], [8.6, 0], [8.25, -0.2]], 0.13);
          q.axis.path([[-0.2, 6.4], [0, 6.75], [0.2, 6.4]], 0.13);
          for (let i = -8; i <= 8; i++) if (i) q.axis.line([i, -0.11], [i, 0.11], 0.13);
          for (let i = -5; i <= 6; i++) if (i) q.axis.line([-0.11, i], [0.11, i], 0.13);
          m.at('x', 8.45, -0.75);
          m.at('y', -0.7, 6.4);
          m.at('O', -0.55, -0.62);
          if (['drop', 'squeeze'].includes(S.step)) {
            m.at('fc', -6.2, 0.75);
            m.at('fd', 6.2, 0.75);
          }
        }
      }
      m.water.uniforms.grid.value += ((S.axes ? 1 : 0.32) - m.water.uniforms.grid.value) * 0.04;

      // The two branches.
      const a = slideNow ? S.d : 3;
      const strong = !S.family && S.step === 'up' ? 0.85 : 1;
      q.curve.k = strong;
      if (a <= 5) {
        if (S.right) q.curve.path(curveOf(a, 1), 0.19);
        if (S.left && a > 0 && (!eqStep || S.step === 'drop' || S.step === 'squeeze' || S.step === 'ladder' || S.step === 'abc' || S.step === 'done')) q.curve.path(curveOf(a, -1), 0.19);
      }
      if (S.up) q.curve2.path(curveOf(2, 1, true), 0.2);
      if (S.step === 'up') for (const k of S.ghostsUp) q.family.path(curveOf(Math.abs(k), Math.sign(k), true), 0.15);
      if (S.downGhost && S.step !== 'done') q.family.path(curveOf(2, -1, true), 0.15);

      // The two circles crossing now: the curve is what their crossings leave.
      if (pair && pair.d < 5) {
        const r1 = V * (t - pair.t0),
          r2 = V * (t - pair.t1);
        const c = meet(r1, r2);
        if (c) {
          pair.reach = Math.max(pair.reach, c[1]);
          const pen = pair.good ? (pair.up ? q.curve2 : q.curve) : q.family;
          const s = pair.lead === 'L' || pair.lead === 'D' ? 1 : -1;
          const pts = pair.up ? branch(pair.d, s, { up: true, from: -Math.min(HALF, c[1]), to: Math.min(HALF, c[1]) }) : branch(pair.d, s, { from: -Math.min(-LOW, c[1]), to: Math.min(REACH, c[1]) });
          if (pair.d > 0 || !pair.up) pen.path(pts, 0.19);
          for (const k of [1, -1]) {
            const e = pair.up ? [c[1] * k, c[0] * s] : [c[0] * s, c[1] * k];
            if (Math.abs(e[0]) < HALF - 0.1 && e[1] < REACH && e[1] > LOW) {
              circle(q.white, e, 0.2, 0.24, 18);
              circle(q.white, e, 0.07, 0.24, 10);
            }
          }
        }
      }

      // Stones tried so far.
      if (['guess', 'pair'].includes(S.step)) for (const p of S.dots) circle(q.white, p, 0.13, 0.16, 14);

      // M and its two ways.
      const onCurve = S.step === 'walk' || S.step === 'drop' || S.step === 'squeeze';
      m.M.visible = onCurve;
      const y = S.step === 'walk' ? S.my : MY,
        pt = [branchX(3, y), y];
      if (onCurve) {
        m.M.position.set(pt[0], pt[1], 0.24);
        const r1 = dist(pt, FL),
          r2 = dist(pt, FR);
        q.gold.line(FL, pt, 0.21);
        q.blue.line(FR, pt, 0.21);
        m.at('M', pt[0] + 0.15, pt[1] + 0.85, 0.5);
        if (S.step === 'walk') {
          // Cut the longer way at the shorter one: what is left over is always six steps.
          const cut = lerp2(pt, FL, r2 / r1);
          q.white.line(FL, cut, 0.24);
          const n = [(pt[1] - FL[1]) / r1, -(pt[0] - FL[0]) / r1];
          for (const e of [FL, cut]) q.white.line([e[0] - n[0] * 0.24, e[1] - n[1] * 0.24], [e[0] + n[0] * 0.24, e[1] + n[1] * 0.24], 0.24);
          const u0 = Math.atan2(cut[1] - pt[1], cut[0] - pt[0]),
            u1 = Math.atan2(FR[1] - pt[1], FR[0] - pt[0]);
          let du = u1 - u0;
          if (du < -Math.PI) du += 2 * Math.PI;
          if (du > Math.PI) du -= 2 * Math.PI;
          for (let i = 0; i < 18; i++) {
            const f = (k) => [pt[0] + r2 * Math.cos(u0 + du * k), pt[1] + r2 * Math.sin(u0 + du * k)];
            q.axis.line(f(i / 18), f((i + 0.55) / 18), 0.2);
          }
          bars(r1, r2);
        }
      }
      m.foot.visible = S.step === 'drop' && !S.ask && !page.reviewing;
      if (S.step === 'drop') {
        const f = [pt[0], S.h];
        if (S.h < MY) q.white.line(pt, f, 0.22);
        m.foot.position.set(pt[0], Math.min(S.h, MY - 0.72), 0.24);
        if (S.h === 0) {
          q.white.path([[pt[0] - 0.32, 0], [pt[0] - 0.32, 0.32], [pt[0], 0.32]], 0.22);
          q.gold.line(FL, [pt[0], 0], 0.23);
          q.blue.line([pt[0], -0.14], [FR[0], -0.14], 0.24);
          m.at('h', pt[0] + 0.36, 0.95);
        }
      }

      m.area.visible = m.edge.visible = S.step === 'squeeze';
      if (S.step === 'squeeze') {
        // x is lifted off the axis first: the foot swings up to be the height.
        const k = ease((t - squeezeAt) / 0.9),
          w = S.side,
          h = tall();
        const u = (Math.PI / 2) * k;
        q.white.line([X0, 0], pt, 0.22);
        q.teal.line([0, 0], k < 1 ? [X0 * Math.cos(u), X0 * Math.sin(u)] : [0, h], 0.24);
        m.area.visible = k >= 1;
        m.area.scale.set(w, h, 1);
        m.edge.visible = k >= 1 && !S.ask && !page.reviewing;
        m.edge.position.set(w, Math.min(h * 0.5, 2.2), 0.26);
        if (k >= 1) {
          q.teal.path([[0, h], [w, h], [w, 0]], 0.23);
          q.blue.line([0, 0], [w, 0], 0.24);
          circle(q.white, [3, 0], 0.17, 0.22, 18);
          m.at('A', 2.75, -0.8);
          if (S.side === C) m.at('rx', -0.55, h / 2);
          m.at(S.side === 3 ? 'a' : 'c', 1.5, -0.65, 0.4, S.side === 3 || S.side === C ? 1 : 0);
          // On the stone: the shorter way, the longer way, and the growing height between their ends.
          const r1 = dist(pt, FL),
            r2 = dist(pt, FR);
          q.gold.line([-5, TRACK_Y + 0.15], [-5 + r1, TRACK_Y + 0.15], TRACK_Z);
          q.blue.line([-5, TRACK_Y - 0.15], [-5 + r2, TRACK_Y - 0.15], TRACK_Z);
          q.teal.line([-5, TRACK_Y], [-5 + h, TRACK_Y], TRACK_Z + 0.02);
          circle(q.teal, [-5 + h, TRACK_Y], 0.13, TRACK_Z + 0.02, 14);
          if (S.side === 3) {
            for (const e of [r2, h, r1]) q.white.line([-5 + e, TRACK_Y - 0.3], [-5 + e, TRACK_Y + 0.3], TRACK_Z + 0.02);
            m.at('a1', -5 + (r2 + h) / 2, TRACK_Y + 0.72, 0.62);
            m.at('a2', -5 + (r1 + h) / 2, TRACK_Y + 0.72, 0.62);
          }
        }
      }

      // The rod of length c: top on the y axis, foot on the x axis.
      m.top.visible = S.step === 'ladder' && !S.ask && !page.reviewing;
      const rod = S.step === 'ladder' || S.step === 'abc' || S.rodUp;
      if (rod) {
        const f = [Math.sqrt(Math.max(0, C * C - S.rod * S.rod)), 0],
          e = [0, S.rod];
        q.blue.line(e, f, 0.23);
        circle(q.white, [3, 0], 0.17, 0.22, 18);
        m.top.position.set(0, S.rod, 0.26);
        m.at('A', 3.05, -0.8);
        const mid = lerp2(e, f, 0.4);
        m.at('c', mid[0] + 0.3, mid[1] + 0.65);
        if (S.step !== 'ladder') {
          q.gold.line([0, 0], [3, 0], 0.24);
          q.white.line([0, 0], [0, 4], 0.24);
          q.white.path([[0.36, 0], [0.36, 0.36], [0, 0.36]], 0.22);
          m.at('B', -0.95, 4.05);
          m.at('a', 1.5, -0.65);
          if (!S.ask) m.at('b', -0.55, 2);
        }
      }

      // The segment asked about breathes until it is tapped.
      const [ax0, ah] = { y: [X0, MY], mean: [0, tall()], square: [0, tall()], b: [0, 4] }[S.ask] || [0, 0];
      m.askAt(ax0, page.reviewing || page.done ? 0 : ah);
      q.ask.k = breath;
      if (m.askPick.visible && breath > 0.02) q.ask.line([ax0, 0.1], [ax0, ah - 0.1], 0.25);

      // The crossing.
      if (S.step === 'stone' || S.step === 'done') {
        circle(q.white, P, 0.2, 0.25, 20);
        circle(q.white, P, 0.08, 0.25, 12);
        m.at('P', P[0] + 0.75, P[1] - 0.35);
      }

      // Short rays out of the point where a discovery lands.
      if (burst) {
        const k = (t - burst.t) / 0.95;
        if (k >= 1) burst = null;
        else
          for (let i = 0; i < 14; i++) {
            const u = (i / 14) * 2 * Math.PI,
              r0 = 0.4 + 1.5 * ease(k),
              r1 = r0 + 0.65 * (1 - k);
            q.white.line([burst.p[0] + r0 * Math.cos(u), burst.p[1] + r0 * Math.sin(u)], [burst.p[0] + r1 * Math.cos(u), burst.p[1] + r1 * Math.sin(u)], 0.3);
          }
      }
      track(slideNow);
      m.flush();
    }
    // On the stone: both ways laid from the right, so the left-over always ends at 3.
    function bars(r1, r2) {
      m.pens.gold.line([-5, TRACK_Y + 0.13], [-5 + r1, TRACK_Y + 0.13], TRACK_Z);
      m.pens.blue.line([-5 + r1 - r2, TRACK_Y - 0.13], [-5 + r1, TRACK_Y - 0.13], TRACK_Z);
      m.pens.white.line([-5, TRACK_Y + 0.13], [-5 + r1 - r2, TRACK_Y + 0.13], TRACK_Z + 0.02);
      m.tag('3', trackX(1.5));
    }
    function track(slideNow) {
      const q = m.pens,
        y = TRACK_Y,
        z = TRACK_Z;
      m.knob.visible = !!slideNow;
      if (slideNow) {
        m.knob.position.x = trackX(S.d);
        const ok = Math.min(S.d, 5);
        if (ok > 0) q.white.line([-5, y], [trackX(ok), y], z);
        if (S.d > 5) q.red.line([5, y], [trackX(S.d), y], z);
        m.tag(S.d === Math.round(S.d) ? String(S.d) : S.d.toFixed(1), trackX(S.d));
        return;
      }
      // The recorded delay stays marked while it is being looked for.
      const goal = S.step === 'up' ? 2 : ['guess', 'pair', 'pair2'].includes(S.step) ? 3 : 0;
      const known = S.step !== 'guess' || S.tries || (run && t - run.from >= 3);
      if (goal && known) {
        const x = trackX(goal),
          w = first ? 0.3 + 0.05 * Math.sin(t * 6) : 0.3;
        circle(q.white, [x, y], w, z, 22);
      }
      if (run) {
        const s = Math.min(t - run.from, run.stop, 6.7);
        const pen = run.late === GOLD ? q.gold : run.late === BLUE ? q.blue : run.late === RED ? q.red : q.teal;
        const lead = run.early === GOLD ? q.gold : run.early === BLUE ? q.blue : run.early === RED ? q.red : q.teal;
        q.white.line([-5, y], [trackX(s), y], z);
        circle(lead, [-5, y], 0.13, z, 14);
        circle(pen, [trackX(s), y], 0.13, z, 14);
        m.tag(s.toFixed(1).replace('.0', s === run.stop ? '' : '.0'), trackX(s));
      } else if (S.step !== 'walk') m.tag('');
    }

    // ---- QA ----
    const v3 = (p, z = 0.3) => new T.Vector3(p[0], p[1], z);
    const gesture = (d, pts) => {
      page.check(d.enabled(), '当前不能拖动 ' + S.step);
      d.onStart(v3(pts[0]));
      for (const p of pts.slice(1)) d.onDrag(v3(p));
      d.onEnd(true);
    };
    const check = (k) => {
      page.check(S.ask === k && askTap.enabled(), '没有在等学生算 ' + k);
      askedAt = -9;
      askTap.onTap();
    };
    const expect = (step, rows, text) => {
      page.check(S.step === step && page.rowCount() === rows, step + ' 的板书时机不对：' + S.step + ' ' + page.rowCount());
      page.check(page.saying.includes(text), '此刻那一句不对：' + page.saying);
      page.check(ui.now.querySelector('.status')?.textContent.includes(text), '提示未同步 ' + text);
    };
    // Let the page's own clock run on, so timing is tested exactly.
    const pass = (sec) => {
      for (let k = 0; k < sec * 50; k++) advance(0.02);
    };
    page.test('开场只有问题；投偏的石子报出时差', () => {
      expect('guess', 1, '石子落在哪里');
      drop([0, 2]);
      pass(6);
      expect('guess', 1, '差 0.0 秒');
      drop([-6, 1]);
      pass(8);
      expect('pair', 1, '一处一处试不完');
    });
    page.test('隔错时间留下另一条，隔对才算', () => {
      touch('L');
      pass(1.5);
      touch('R');
      pass(5);
      expect('pair', 1, '另一条');
      page.check(S.ghosts.length === 1 && !S.right, '错的时差没有留下痕迹');
      touch('L');
      pass(5.5);
      touch('R');
      pass(2);
      expect('pair', 1, '碰不上');
      touch('L');
      pass(2.8);
      touch('R');
      pass(5);
      expect('walk', 1, '在这条线上');
    });
    page.test('M 走远了差仍是 6，换先后得另一支', () => {
      gesture(walk, [[3.2, 1.6], [3.4, 2.4]]);
      expect('walk', 1, '变了没有');
      gesture(walk, [[3.2, S.my], [5, 5], [4, -4]]);
      expect('pair2', 1, '总是 6 格');
      touch('R');
      pass(3.1);
      touch('L');
      pass(5);
      expect('slide', 1, '另一支');
    });
    page.test('两头都到过才写定义', () => {
      gesture(slide, [[1, 0], [-5, 0]]);
      expect('slide', 1, '中垂线');
      gesture(slide, [[-5, 0], [5, 0]]);
      pass(1);
      expect('drop', 2, '小于灯距');
      pass(10);
      expect('drop', 2, '小于灯距');
    });
    page.test('垂线、长方形、杆，板书三行', () => {
      gesture(plumb, [[3.75, 2], [3.75, 1]]);
      expect('drop', 2, '还没落到');
      gesture(plumb, [[3.75, 1], [3.75, 0]]);
      pass(20);
      expect('drop', 2, '共用 y');
      check('y');
      expect('squeeze', 3, '和的一半');
      gesture(push, [[5, 2], [4, 2]]);
      expect('squeeze', 3, '还比 a 长');
      gesture(push, [[4, 2], [3.05, 2]]);
      const both = [dist([X0, MY], FL), dist([X0, MY], FR)];
      page.check(Math.abs(tall() - (both[0] + both[1]) / 2) < 1e-9 && Math.abs(both[0] - tall() - 3) < 1e-9, '高不是两段路的平均');
      expect('squeeze', 3, '两段路的平均');
      pass(20);
      check('mean');
      expect('squeeze', 3, '两边平方');
      check('square');
      expect('ladder', 4, '2cx 消掉');
      gesture(lift, [[0, 0], [0, 2]]);
      expect('ladder', 4, '还没到 A');
      gesture(lift, [[0, 2], [0, 4]]);
      expect('abc', 4, '杆脚离 O');
      pass(20);
      check('b');
      expect('up', 5, '记作 b²');
    });
    page.test('上下两灯定出交点', () => {
      touch('U');
      pass(2);
      touch('D');
      pass(5);
      expect('up', 5, '下灯先晃');
      touch('D');
      pass(2.1);
      touch('U');
      pass(5);
      pass(1.3);
      expect('stone', 6, '两个方程');
      page.check(!/12\.6|6\.4|3\.5|2\.5/.test(page.saying + ui.controls.querySelector('.ac-board').textContent), '还没算就给了坐标');
      page.check(Math.abs(dist(P, FL) - dist(P, FR) - 6) + Math.abs(dist(P, FD) - dist(P, FU) - 4) < 1e-9, '交点不对');
    });
    page.test(
      '投偏了可以再投，投中才写答',
      () => {
        drop([-3, 3]);
        pass(8);
        expect('stone', 6, '记录是右灯先晃');
        drop([3.4, 2.4]);
        pass(6);
        page.check(page.done && page.rowCount() === 7, '没有写答');
      },
      3,
    );
    page.test('板书回看和重来', () => {
      ui.go(1);
      const steps = ['guess', 'drop', 'drop', 'squeeze', 'abc', 'stone', 'done'];
      ui.controls.querySelectorAll('.ac-row').forEach((r, i) => {
        r.click();
        page.check(S.step === steps[i] && (i !== 3 || S.side === 3), '回看的画面不对 ' + i);
      });
      page.check(page.reviewing && !current(), '回看时还在提示');
      page.reset();
      expect('guess', 1, '石子落在哪里');
    });

    function advance(dt) {
      t += dt;
      const due = events.filter((e) => e.when <= t).sort((u, v) => u.when - v.when);
      if (due.length) {
        const set = new Set(due);
        events = events.filter((e) => !set.has(e));
        for (const e of due) e.fn();
      }
      if (back) S.d = back.from + (3 - back.from) * ease((t - back.t0) / 0.75);
    }
    function props() {
      const show = (S.step === 'guess' || S.step === 'stone') && !page.reviewing && !page.done;
      let r = m.rock.position;
      if (fall) {
        const k = (t - fall.t0) / 0.55;
        if (k < 1) {
          const e = ease(Math.min(1, k * 1.6));
          r.set(fall.from.x + (fall.to[0] - fall.from.x) * e, fall.from.y + (fall.to[1] - fall.from.y) * e, 0.95 + 0.5 * Math.sin(Math.PI * Math.min(1, k * 1.6)) * 0.6 - 1.7 * Math.max(0, k - 0.5));
        }
        m.rock.visible = show && k < 1;
        if (k >= 1) r.copy(home());
      } else {
        m.rock.visible = show;
        if (!grab) {
          r.lerp(home(), 0.12);
          r.z = 0.95 + 0.08 * Math.sin(t * 1.8);
        }
      }
      m.spot.visible = m.rock.visible;
      m.spot.position.set(r.x + 0.2, r.y - 0.25, 0.12);
      m.spot.material.opacity = 0.62 - 0.12 * r.z;
      const upOn = ['up', 'stone', 'done'].includes(S.step),
        k = upOn ? ease((t - upAt) / 1.3) : 0;
      for (const n of ['U', 'D']) {
        m.lamps[n].g.visible = k > 0;
        m.lamps[n].g.scale.setScalar(Math.max(0.01, k));
      }
    }

    // Watch the first seconds of real frames; a computer that cannot keep up gets the lighter water.
    let lite = false,
      gaps = [],
      slow = 0;
    function pace(ms) {
      if (lite || ms > 250) return;
      gaps.push(ms);
      if (gaps.length < 45) return;
      gaps.sort((u, v) => u - v);
      slow = gaps[22] > 24 ? slow + 1 : 0;
      gaps = [];
      if (slow < 2) return;
      lite = true;
      m.setLite(true);
    }

    // An invisible box keeps the framing on the whole basin.
    const frameBox = new T.Mesh(new T.BoxGeometry(19.8, 1.6, 18.1), new T.MeshBasicMaterial({ visible: false }));
    frameBox.position.set(0, 0.2, 1.14);
    frameBox.raycast = () => {};
    group.add(frameBox);
    const holder = new T.Group();
    group.scale.setScalar(0.0162);
    group.position.y = 0.0148;
    holder.add(group);

    return {
      group: holder,
      card: false,
      place: 'spread',
      scale: 1,
      size: { w: 0.325, h: 0.04, d: 0.285 },
      view: { elev: 56, azim: 0, frameMargin: 1.12 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb.stage;
        wasCalm = stage.calm;
        stage.calm = true;
        stage.rig.parallax.set(0, 0);
        ui.controls.closest('.p-step')?.classList.add('pd-lesson');
        last = performance.now();
        leaveMath = mathOwn(holder);
        page.mount(u);
      },
      update() {
        if (!ui) return;
        const n = performance.now();
        pace(n - last);
        advance(Math.min(0.25, (n - last) / 1000));
        last = n;
        envTick();
        page.update();
        props();
        draw();
        m.frame(t, camera, S.moon);
        cue.update(S.step + (first ? 1 : 0));
      },
      dispose() {
        leaveMath?.();
        stage.calm = wasCalm;
        page.dispose();
        api.dispose();
        cue.dispose();
        m.dispose();
        frameBox.geometry.dispose();
        frameBox.material.dispose();
      },
      debug: { S, qa: page.qa, m, pass, touch, drop, parts: () => ({ ground: m.face }), isLite: () => lite },
    };
  },
};
