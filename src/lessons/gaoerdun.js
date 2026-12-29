// 选择性必修第三册 7.4.1“二项分布”例 2 的高尔顿板。
// The student drops balls and reads their routes (0 = left, 1 = right), counts the routes to a slot, multiplies by
// one route's probability, pours 1000 balls and checks the pile; then leans the board, so that p is no longer 0.5,
// and works out and pours the general B(10, p).
import * as T from 'three';
import { draggable, rayToLocal } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import {
  makeGalton,
  ROWS,
  DY,
  RP,
  RB,
  FLOOR,
  NECK,
  LIP,
  pinX,
  pinY,
  binX,
  hitIndex,
  pileAt,
  pileTop,
  PIVOT,
  gold,
  blue,
  white,
  steel,
} from './kit/gaoerdunScene.js';
import { boardFractions, mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import './kit/yuxian.css';

const dir = [0, Math.sin(0.12), Math.cos(0.12)];
const clamp = T.MathUtils.clamp;
const N_POUR = 1000,
  RATE = 240;
const Cnk = (n, k) => {
  if (k < 0 || k > n) return 0;
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
};
// The distribution B(10, p).
const prob = (k, p) => Cnk(10, k) * p ** k * (1 - p) ** (10 - k);
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n) =>
  String(n)
    .split('')
    .map((d) => SUP[+d])
    .join('');
const c10 = (k) => 'C₁₀' + sup(k);
// Board HTML: Cₙᵏ with k over n, and powers as superscripts.
const cn = (n, k) =>
  `<span class="ac-cn" style="white-space:nowrap">C<span style="display:inline-flex;flex-direction:column;vertical-align:middle;font-size:.6em;line-height:1.02;margin:0 .1em 0 .03em;text-align:left"><span>${k}</span><span>${n}</span></span></span>`;
const pw = (b, e) => `${b}<sup style="font-size:.64em;line-height:0">${e}</sup>`;
// The caption's plain-text notation (C₁₀³, 0.5¹⁰, 120/1024) set properly for the panel.
const SUBS = '₀₁₂₃₄₅₆₇₈₉ₙ',
  SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹ᵏⁿ⁻';
const unsub = (t) => t.replace(/./g, (c) => '0123456789n'[SUBS.indexOf(c)] || c);
const unsup = (t) => t.replace(/./g, (c) => '0123456789kn−'[SUPS.indexOf(c)] || c);
const mathHtml = (line) =>
  boardFractions(
    line
      .replace(/C([₀₁₂₃₄₅₆₇₈₉ₙ]+)([⁰¹²³⁴⁵⁶⁷⁸⁹ᵏⁿ]+)/g, (_, lo, hi) => cn(unsub(lo), unsup(hi)))
      .replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹ᵏⁿ⁻]+)/g, (_, hi) => `<sup style="font-size:.64em;line-height:0">${unsup(hi)}</sup>`),
  );
const opening = '从顶上放一个小球，它会落进几号格子？落进 5 号格的概率是多少？倒下 1000 个，会堆成什么样子？';
const answer = `板正的时候 P(X = 5) = ${cn(10, 5)} × ${pw('0.5', 10)} = 252/1024 ≈ 0.246；板斜了，换成 p 和 1 − p，最高的一格跟着挪。<br>一个球落进几号格说不准；1000 个球有规律，k 号格大约 1000 × P(X = k) 个。`;
// A small seeded generator: every ball gets its own stream, so a run is the same whatever the frame rate.
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A pin can still lead to slot k when it has had at most k rights and at most 10 − k lefts.
const reach = (r, j, k) => j <= k && r - j <= 10 - k;
const contact = (r, j) => [pinX(r, j), pinY(r) + RP + RB];
const binTop = pinY(ROWS - 1) - 0.62;

// The board leans by this much for each 0.1 that p moves away from 0.5.
const LEAN = 0.05;
const show = (p) => String(Math.round(p * 10) / 10);
// How a probability is written after its product: a tiny one is not rounded to 0.000.
const about = (v) => (v < 0.001 ? '，不到 0.001' : ` ≈ ${v.toFixed(3)}`);
const mode = (p) => Math.floor(11 * p + 1e-9);
// C₁₀ᵏ pᵏ (1 − p)¹⁰⁻ᵏ in the caption's notation.
const product = (k, p) => (p === 0.5 ? `${Cnk(10, k)} × 0.5¹⁰` : `${Cnk(10, k)} × ${show(p)}${sup(k)} × ${show(1 - p)}${sup(10 - k)}`);

export default {
  id: 'gaoerdun',
  fig: '高尔顿板',
  title: '二项分布',
  flow: 'explore',
  ask: opening,
  need: '高尔顿板上有 10 排小木钉，底部的格子从左到右编号 0 到 10。',
  conclusion: {
    page: 77,
    rect: [64, 600, 390, 772],
    crops: [
      { page: 76, rect: [54, 279, 527, 405] },
      { page: 77, rect: [64, 600, 390, 772] },
      { page: 79, rect: [56, 50, 540, 120] },
    ],
    quote:
      '我们把只包含两个可能结果的试验叫做伯努利试验。我们将一个伯努利试验独立地重复进行 n 次所组成的随机试验称为 n 重伯努利试验……一般地，在 n 重伯努利试验中，设每次试验中事件 A 发生的概率为 p（0 < p < 1），用 X 表示事件 A 发生的次数，则 X 的分布列为 P(X = k) = Cₙᵏpᵏ(1 − p)ⁿ⁻ᵏ，k = 0，1，2，…，n。如果随机变量 X 的分布列具有上式的形式，则称随机变量 X 服从二项分布，记作 X ~ B(n, p)……小球最后落入格子的号码 X 等于事件 A 发生的次数，而小球在下落的过程中共碰撞小木钉 10 次，所以 X ~ B(10, 0.5)。',
    why: '小球每碰一次木钉，只有向左、向右两个结果，概率都是 0.5，一共碰 10 次、互不影响，这是 10 重伯努利试验。右记 1、左记 0，落进 k 号格的路线就是恰有 k 个 1 的 10 位串，共 C₁₀ᵏ 条（木钉上数出来的正是杨辉三角），每条的概率都是 0.5¹⁰，所以 P(X = k) = C₁₀ᵏ × 0.5¹⁰，X ~ B(10, 0.5)。倒下 1000 个球，k 号格大约有 1000 × P(X = k) 个，5 号格约 246 个。',
    src: '人教A版选择性必修第三册，第72至75页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeGalton(group),
      ink = m.ink;
    // An invisible box around the board, bucket and plinth, for framing only.
    // On a phone it leaves room for the buttons above the bucket and beside the sign.
    const narrow = innerWidth < 760;
    const frame = new T.Mesh(new T.BoxGeometry(narrow ? 24.4 : 21, narrow ? 24.7 : 24.3, 2.4), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    frame.position.set(narrow ? 1.7 : 0, narrow ? -4.35 : -4.55, 0);
    frame.raycast = () => {};
    m.base.add(frame);

    const fresh = () => ({
      step: 'drop',
      drops: 0,
      recs: [], // the last routes: { digits, k }
      counted: false, // the slot number has been read off the 1s
      lit: -1,
      one: false, // one of its routes picked out, with the probability at every pin
      first: -1,
      triangle: false,
      nums: true,
      outline: false,
      p: 0.5,
      pile: null, // how many of the 1000 fell into each slot
    });
    const S = fresh();
    let stage, wasCalm, last;
    let since = 0,
      breath = 0,
      dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0,
      lastTime = performance.now();
    // The simulation: balls in flight, the pile.
    let seed = 0,
      balls = [],
      counts = new Array(11).fill(0),
      pileN = 0,
      singleN = 0,
      pourN = 0,
      nextSingle = 0,
      singles = [],
      hits = [],
      lands = new Array(11).fill(-Infinity);
    let pour = null,
      litAt = -Infinity,
      binAt = -Infinity,
      triAt = -Infinity,
      settledAt = -Infinity,
      countAt = -Infinity,
      lastRain = 0,
      leanNow = 0, // the angle in the hand
      drawing = 0; // the routes are being drawn until then
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 600;
    };
    const plain = (h) => {
      const el = document.createElement('div');
      el.innerHTML = h || '';
      return mathText(el);
    };
    const page = mathPage({
      question: opening,
      sentence: {
        show(big, small) {
          if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
          m.engrave(plain(big), plain(small));
        },
      },
      leash: 0.16,
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore: settle,
      onReset() {
        seed = (Math.random() * 4294967296) >>> 0;
        settle(fresh());
        say('小球每碰一个木钉，往左还是往右？', '点一下顶上的漏斗，放一个球，看它落进几号格。');
        front();
      },
    });
    const { later, held, caught } = page;
    const say = (big, small = '') => page.say(mathHtml(big), mathHtml(small));
    const note = (id, head, html, comment = '') => page.note(id, head, boardFractions(html), mathHtml(comment));
    const quiet = () => !pour && !page.reviewing && performance.now() > drawing;
    const live = (...steps) => quiet() && !page.done && steps.includes(S.step);
    // Everything as a state says: nothing in the air, the pile rebuilt from its counts.
    function settle(state, inHand) {
      if (!inHand) cue?.pointer.up(null, { type: 'pointercancel' });
      cue?.reset();
      balls = [];
      singles = [];
      hits = [];
      lands.fill(-Infinity);
      nextSingle = 0;
      pour = null;
      litAt = binAt = triAt = settledAt = countAt = -Infinity;
      drawing = 0;
      Object.assign(S, JSON.parse(JSON.stringify(state)));
      m.clearPile();
      m.pile.position.y = 0;
      m.setFly([]);
      m.coolAll();
      counts.fill(0);
      pileN = 0;
      if (S.pile)
        S.pile.forEach((n, k) => {
          for (let i = 0; i < n; i++) m.setPile(pileN++, ...pileAt(k, i));
          counts[k] = n;
        });
      m.bucketPivot.rotation.z = 0;
      m.content.count = m.contentFull;
      leanNow = (S.p - 0.5) * 10 * LEAN;
      m.lean(leanNow);
      redraw();
    }
    // On a phone the pins and the numbers on them fill the picture while the routes are counted; the whole
    // machine comes back to pour.
    const closeUp = () => narrow && ['askX', 'count', 'askP', 'count2', 'askTri', 'askP2'].includes(S.step);
    function front() {
      if (narrow) {
        const c = closeUp();
        // Close up, the machine runs from its top rail to the foot of the base, between the two rows of buttons.
        frame.scale.set((c ? 13 : 21.6) / 24.4, (c ? 22.6 : 24.7) / 24.7, 1);
        frame.position.set(0, c ? -5.4 : -4.35, 0);
      }
      aim(dir);
      if (stage?.viewChanged) stage.resetView();
    }
    function enter(step, big, small) {
      S.step = step;
      since = performance.now();
      front();
      say(big, small);
      redraw();
    }
    // After the answer, or looking back at a row: everything stays free to try again.
    function back() {
      if (!page.reviewing) return;
      page.resume();
      settle(last, true);
      page.say(answer);
    }

    // ---- The balls: every one makes a real left/right choice at every pin it hits ----
    const SLOW = { drop: 0.34, hop: 0.17, exit: 0.2, fall: [0.16, 0.12], lip: 0 },
      FAST = { drop: 0.12, hop: 0.062, exit: 0.07, fall: [0.08, 0.07], lip: 0.34 };
    function hop(b, from, to, dur, v0) {
      b.from = from;
      b.to = to;
      b.v0 = v0;
      b.t0 += b.dur;
      b.dur = dur * 1000;
    }
    function launch(kind, at) {
      const single = kind === 'single';
      const id = single ? singleN++ : pourN++;
      const rng = mulberry32((seed ^ Math.imul(single ? 7001 + id : id + 1, 2654435761)) >>> 0);
      const sp = single ? SLOW : FAST;
      const b = { single, p: S.p, rng, sp, r: -1, j: 0, ones: 0, t0: at, dur: 0, k: -1, n: -1, pts: [], rec: null };
      if (single) {
        b.rec = { digits: [], k: -1, landAt: null };
        S.recs.push(b.rec);
        if (S.recs.length > 4) S.recs.shift();
        singles.push(b);
        hop(b, NECK.slice(), contact(0, 0), sp.drop, 0);
        b.pts.push(NECK.slice());
      } else {
        const jx = (b.rng() - 0.5) * 0.16;
        b.phase0 = true;
        hop(b, [LIP[0] + jx, LIP[1] - b.rng() * 0.08], [NECK[0] + jx * 0.4, NECK[1] + 0.3], sp.lip, 0.12);
      }
      balls.push(b);
      return b;
    }
    // The ball has just reached the end of its current move.
    function arrive(b, now) {
      if (b.phase0) {
        b.phase0 = false;
        hop(b, b.to, contact(0, 0), b.sp.drop + 0.04, 0);
        return;
      }
      if (b.r < ROWS - 1 || (b.r === ROWS - 1 && b.k < 0)) {
        // On a pin: it glows, and the ball goes right with probability p.
        b.r += 1;
        const r = b.r,
          j = b.j;
        m.hit(hitIndex(r, j), b.single ? 1 : 0.32);
        const right = b.rng() < b.p;
        if (b.single) {
          b.pts.push(contact(r, j));
          b.rec.digits.push(right ? 1 : 0);
          hits.push({ p: [pinX(r, j), pinY(r)], at: now });
          sfx.clink({ freq: 2300 - r * 70 + (right ? 160 : 0), gain: 0.03 });
          dirty = true;
        }
        if (right) b.ones++;
        if (r < ROWS - 1) {
          b.j = j + (right ? 1 : 0);
          hop(b, contact(r, j), contact(r + 1, b.j), b.sp.hop, 0.22);
        } else {
          b.k = j + (right ? 1 : 0);
          b.n = counts[b.k]++;
          hop(b, contact(r, j), [binX(b.k), binTop], b.sp.exit, 0.2);
        }
        return;
      }
      if (!b.fall) {
        b.fall = true;
        const to = pileAt(b.k, b.n);
        const h = Math.max(0.1, binTop - to[1]);
        hop(b, [binX(b.k), binTop], to, b.sp.fall[0] + b.sp.fall[1] * Math.sqrt(h), 0);
        return;
      }
      // Landed.
      b.done = true;
      const to = pileAt(b.k, b.n);
      m.setPile(pileN++, to[0], to[1]);
      if (b.single) landed(b, now);
      else pour.landed++;
    }
    function posOf(b, now) {
      const t = clamp((now - b.t0) / b.dur, 0, 1);
      const [x0, y0] = b.from,
        [x1, y1] = b.to;
      return [x0 + (x1 - x0) * t, y0 + b.v0 * t - (b.v0 + y0 - y1) * t * t];
    }
    function stepBalls(now) {
      const fly = [];
      for (const b of balls) {
        if (now < b.t0) continue;
        let guard = 0;
        while (!b.done && now >= b.t0 + b.dur && guard++ < 30) arrive(b, now);
        if (!b.done) {
          const p = posOf(b, now);
          b.cur = p;
          fly.push(p);
        }
      }
      balls = balls.filter((b) => !b.done);
      m.setFly(fly);
    }

    // ---- What each action finds ----
    function dropOne() {
      back();
      const now = performance.now();
      const at = Math.max(now, nextSingle);
      nextSingle = at + 420;
      launch('single', at);
      sfx.clink({ freq: 900, gain: 0.04 });
      redraw();
    }
    function landed(b, now) {
      const k = b.k;
      b.rec.k = k;
      b.landAt = now;
      lands[k] = now;
      sfx.ding(587 + k * 22, { gain: 0.06, decay: 0.7 });
      redraw();
      if (page.done) return say(`这个球进了 ${k} 号格。`, '再放一个，还说不准进哪一格。点木桶倒 1000 个，规律就出来了。');
      S.drops++;
      if (S.step === 'drop') {
        S.step = 'more';
        note(
          'bern',
          '伯努利试验',
          '小球碰到小木钉后，有“向左下落”和“向右下落”两种可能结果，且概率都是 0.5。我们把只包含两个可能结果的试验叫做<b>伯努利试验</b>。',
          '每碰一次木钉，只有向左、向右两种结果：<br>这是一个伯努利试验。',
        );
        enter('more', `它碰了 10 次木钉，进了 ${k} 号格。`, '左上记下了路线：向左记 0，向右记 1。再放三个球，比一比。');
      } else if (S.step === 'more' && S.drops < 4) say(`这一个进了 ${k} 号格。`, `再放 ${4 - S.drops} 个，比一比。`);
      else if (S.step === 'more' && !singles.some((x) => !x.done))
        enter('askX', '每个球的路线和格子号都记在左上。', '格子号和路线里的 1 有什么关系？想好了，点左上的记录对一对。');
    }
    function counted() {
      S.counted = true;
      countAt = performance.now();
      sfx.ding(784, { gain: 0.06, decay: 1 });
      note(
        'nfold',
        'n 重伯努利试验',
        '我们将一个伯努利试验独立地重复进行 n 次所组成的随机试验称为 <b>n 重伯努利试验</b>。小球碰撞 10 次，每次不受上一次影响，是一个 10 重伯努利试验。格子的号码 X 等于向右落下的次数。',
        '碰 10 次，互不影响：10 重伯努利试验。<br>格子号 X 就是向右的次数。',
      );
      enter('count', '有几个 1，就进几号格：格子号 X 是向右的次数。', '哪一格更容易来球？点一个格子，看看有多少条路线通到它。');
    }
    // The routes into slot k are drawn from the top, row by row.
    function light(k, then) {
      const now = performance.now();
      S.lit = k;
      S.one = false;
      S.nums = true;
      litAt = now;
      binAt = now + 11 * 110;
      drawing = binAt + 120;
      for (let r = 0; r <= ROWS; r++) later(r * 110, () => sfx.clink({ freq: 1200 + r * 90, gain: 0.028 }));
      later(11 * 110, () => sfx.ding(880, { gain: 0.07, decay: 1.1 }));
      later(11 * 110 + 130, then);
      redraw();
    }
    const value = (k) => `P(X = ${k}) = ${product(k, S.p)}` + (S.p === 0.5 ? ` = {${Cnk(10, k)}|1024}` : '') + about(prob(k, S.p));
    function tapBin(k) {
      back();
      if (page.done) return light(k, () => say(`${value(k)}。`, `通到 ${k} 号格的路线有 ${c10(k)} = ${Cnk(10, k)} 条。点别的格子、扳斜板子、再倒 1000 个，都可以。`));
      if (S.step === 'askP' && k === S.lit) return priced(k);
      if (S.step === 'askPile') return compared();
      if (S.step === 'askP2') return light(k, () => leaned(k));
      if (S.step === 'count' || S.step === 'askP') {
        S.first = k;
        return light(k, () => enter('askP', `通到 ${k} 号格的路线有 ${Cnk(10, k)} 条。`, `每一条都碰 10 次，概率是多少？落进 ${k} 号格呢？算好了，再点这一格对一对。`));
      }
      if (k === S.first) return performance.now() - since > 1800 && say( // a second tap right after leaves the answer standing
        `这是刚才那一格。`, '换一个格子点点。');
      // At the edges there is hardly a sum to see on the pins: one more slot, nearer the middle.
      if (k < 2 || k > 8)
        return light(k, () => S.step === 'count2' && say(k % 10 ? `通到 ${k} 号格的只有 10 条。` : `通到 ${k} 号格的只有 1 条：一路向${k ? '右' : '左'}。`, '越靠边路线越少。再点一个靠中间的格子。'));
      light(k, () => {
        if (S.step !== 'count2') return;
        enter('askTri', `通到 ${k} 号格的有 ${Cnk(10, k)} 条，P(X = ${k}) = {${Cnk(10, k)}|1024}。`, '木钉上的数，是走到那里的路线数。放大的三个数有什么关系？想好了，点木钉。');
      });
    }
    function priced(k) {
      if (performance.now() - since < 450) return;
      sfx.ding(880, { gain: 0.066, decay: 1.1 });
      note(
        'count1',
        '分布列',
        `10 次里有 ${k} 次向右的路线，共 ${cn(10, k)} = ${Cnk(10, k)} 条。各次碰撞互不影响，每条路线的概率都是 ${pw('0.5', 10)}；一个球只走一条路线，这些路线两两互斥，所以把各条的概率相加，P(X = ${k}) = ${cn(10, k)} × ${pw('0.5', 10)} = {${Cnk(10, k)}|1024}。`,
        `10 个位置里选 ${k} 个放 1：${c10(k)} = ${Cnk(10, k)} 条。<br>P(X = ${k}) = ${Cnk(10, k)} × 0.5¹⁰。`,
      );
      S.one = true;
      enter('count2', `10 次互不影响，相乘：每条都是 0.5¹⁰。${Cnk(10, k)} 条相加：P(X = ${k}) = {${Cnk(10, k)}|1024} ≈ ${prob(k, 0.5).toFixed(3)}。`, '别的格子路线更多还是更少？换一个格子点点。');
    }
    function triangle() {
      S.one = false;
      S.triangle = true;
      triAt = performance.now();
      drawing = triAt + 11 * 90 + 200;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => later(11 * 90 + i * 80, () => sfx.ding(f, { gain: 0.06, decay: 1.4 })));
      note(
        'law',
        '分布列',
        `木钉上的数是杨辉三角，通到 k 号格的路线有 ${cn(10, 'k')} 条。于是，X 的分布列为 P(X = k) = ${cn(10, 'k')} × ${pw('0.5', 10)}，k = 0，1，2，…，10。`,
        '通到 k 号格的路线有 C₁₀ᵏ 条，<br>P(X = k) = C₁₀ᵏ × 0.5¹⁰。',
      );
      enter('pour', '从肩上两个钉落下来，两个数相加：杨辉三角。P(X = k) = C₁₀ᵏ × 0.5¹⁰。', '倒下 1000 个球，会堆成什么样子？先想一想，再点木桶。');
    }
    function tapBucket() {
      back();
      balls = [];
      singles = [];
      m.setFly([]);
      S.lit = -1;
      S.one = false;
      S.nums = false;
      S.outline = false;
      S.pile = null;
      const now = performance.now();
      // The balls already in the slots drop out through the floor first, so the pile is exactly the 1000.
      pour = { t0: now, start: now + 520, emitted: 0, landed: 0, clearUntil: now + 380 };
      sfx.clink({ freq: 520, gain: 0.05 });
      say('1000 个球，每个都碰 10 次木钉。', S.p === 0.5 ? '' : `每次向右的概率是 ${show(S.p)}。`);
      redraw();
    }
    const tallest = () => counts.indexOf(Math.max(...counts));
    // Does the pile really fall off all the way from its tallest slot? Chance now and then leaves a step.
    const falls = () => { const k = tallest(); return counts.every((c, i) => !i || (i <= k ? c >= counts[i - 1] : c <= counts[i - 1])); };
    function settled() {
      S.pile = [...counts];
      S.nums = false;
      const k = tallest();
      sfx.ding(784, { gain: 0.07, decay: 1.4 });
      if (page.done) {
        S.outline = true;
        settledAt = performance.now();
        say(`X ~ B(10, ${show(S.p)})：${k} 号格落得最多，${counts[k]} 个。`, '蓝框是照分布列算的个数。换个斜度，再倒一次看看。');
      } else if (S.step === 'pour') enter('askPile', `${k} 号格落得最多，${falls() ? '' : '大体上'}越往两边越少。`, '照分布列，5 号格该有多少个？算好了，点格子对一对。');
      else {
        S.outline = true;
        settledAt = performance.now();
        note(
          'move',
          '二项分布',
          `把板扳斜，设每次碰撞向右的概率都是 ${show(S.p)}，各次互不影响，那么 X ~ B(10, ${show(S.p)})。倒下 1000 个球，k 号格大约有 1000 × P(X = k) 个；照分布列算，最高的一格是 ${mode(S.p)} 号。`,
          `p 是 ${show(S.p)}：X ~ B(10, ${show(S.p)})，<br>照分布列算，最高的一格是 ${mode(S.p)} 号。`,
        );
        enter('askEnd', `堆往${S.p > 0.5 ? '右' : '左'}挪了，还是贴着分布列的蓝框：X ~ B(10, ${show(S.p)})。`, '回到开头：一个球落进几号格，说得准吗？1000 个呢？想好了，点漏斗对一对。');
      }
    }
    function compared() {
      if (performance.now() - since < 450) return;
      S.outline = true;
      settledAt = performance.now();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => later(i * 70, () => sfx.ding(f, { gain: 0.066, decay: 1.6 })));
      note(
        'b10',
        '二项分布',
        '设 A = “向右下落”，则 P(A) = 0.5。格子的号码 X 等于 10 次碰撞中事件 A 发生的次数。这样的 X 服从二项分布，记作 X ~ B(10, 0.5)：10 是碰撞的次数，0.5 是每次向右的概率。',
        `照分布列算，5 号格约 246 个，<br>这一次落了 ${counts[5]} 个。X ~ B(10, 0.5)。`,
      );
      enter('tilt', `算出来约 246 个，这次落了 ${counts[5]} 个。${Math.abs(counts[5] - 246) > 30 ? '这是碰巧，整堆还是贴着蓝框。' : '蓝框照分布列算，堆出来差不多。'}`, '要是向左、向右不一样容易呢？按住板边的木框，把板扳斜。');
    }
    function tilted() {
      S.outline = S.one = false;
      S.triangle = true;
      S.nums = true;
      const k = mode(S.p);
      enter('askP2', `板斜了，设每次向右的概率都是 ${show(S.p)}，向左就是 ${show(1 - S.p)}。`, `通到 ${k} 号格的还是 ${Cnk(10, k)} 条，每条的概率呢？算好了，点 ${k} 号格对一对。`);
    }
    function leaned(k) {
      S.one = true;
      note(
        'binom',
        '二项分布',
        `一般地，在 n 重伯努利试验中，设每次试验中事件 A 发生的概率为 p（0 &lt; p &lt; 1），用 X 表示事件 A 发生的次数，则 X 的分布列为 P(X = k) = ${cn('n', 'k')}${pw('p', 'k')}${pw('(1 − p)', 'n−k')}，k = 0，1，2，…，n。如果随机变量 X 的分布列具有上式的形式，则称随机变量 X 服从<b>二项分布</b>，记作 X ~ B(n, p)。`,
        `${k} 次向右，${10 - k} 次向左：<br>P(X = ${k}) = ${product(k, S.p)}。`,
      );
      enter('pour2', `每条都是 ${k} 次向右、${10 - k} 次向左：P(X = ${k}) = ${product(k, S.p)}${about(prob(k, S.p))}。`, '再倒 1000 个球，堆会变成什么样？先想一想，再点木桶。');
    }
    function finished() {
      if (performance.now() - since < 450) return;
      sfx.ding(1175, { gain: 0.07, decay: 1.6 });
      S.step = 'done';
      page.finish(answer);
      last = JSON.parse(JSON.stringify(S));
      redraw();
    }
    function runPour(now) {
      const P = pour;
      // Old balls slide out through the floor.
      if (now < P.clearUntil) m.pile.position.y = -0.9 * clamp((now - P.t0) / (P.clearUntil - P.t0), 0, 1);
      else if (P.clearUntil > 0) {
        P.clearUntil = 0;
        m.pile.position.y = 0;
        m.clearPile();
        pileN = 0;
        counts.fill(0);
      }
      // The bucket tips over the hopper, pours, and comes back.
      const emitEnd = P.start + (N_POUR / RATE) * 1000;
      const tip = now < emitEnd ? clamp((now - P.t0) / 450, 0, 1) : 1 - clamp((now - emitEnd) / 600, 0, 1);
      const e = tip * tip * (3 - 2 * tip);
      m.bucketPivot.rotation.z = 2.0 * e;
      if (now >= P.start && P.emitted < N_POUR) {
        const want = Math.min(N_POUR, Math.floor(((now - P.start) / 1000) * RATE) + 1);
        while (P.emitted < want) {
          launch('pour', P.start + (P.emitted / RATE) * 1000);
          P.emitted++;
        }
        m.content.count = Math.round(m.contentFull * (1 - P.emitted / N_POUR));
      }
      if (P.landed > P.last && now - lastRain > 55) {
        lastRain = now;
        sfx.clink({ freq: 1300 + Math.random() * 1100, gain: 0.013 });
      }
      P.last = P.landed;
      if (P.emitted >= N_POUR && P.landed >= N_POUR && tip <= 0) {
        pour = null;
        m.bucketPivot.rotation.z = 0;
        m.content.count = m.contentFull;
        settled();
      }
    }

    // ---- Leaning the board ----
    let grab = null;
    const angle = (p) => Math.atan2(p.x, p.y - PIVOT);
    const [frameDrag, frameDrag2] = m.framePicks.map((obj) => held({
      obj,
      cueTarget: m.posts,
      plane: 'xy',
      offset: 0.6,
      enabled: () => live('tilt', 'askP2') || (page.done && !pour),
      hint: '按住木框，左右扳',
      onStart(p) {
        back();
        balls = [];
        singles = [];
        m.setFly([]);
        grab = p && { a: angle(p), lean: leanNow, p: S.p };
      },
      onDrag(p) {
        const v = clamp((grab.lean + angle(p) - grab.a) / LEAN, -2, 2),
          to = Math.round(v);
        // It rests at every 0.1 of p.
        leanNow = (caught(Math.abs(v - to) < 0.22, 700 + 60 * to) ? to : v) * LEAN;
        const was = S.p;
        S.p = (5 + to) / 10;
        if (S.p !== was && !page.done) say(to ? `板斜了，设每次向右的概率都是 ${show(S.p)}。` : '板是正的，向左、向右一样容易。', to ? '松开手，就停在这里。' : '再往一边扳。');
        m.lean(leanNow);
        redraw();
      },
      onEnd(moved) {
        leanNow = (S.p - 0.5) * 10 * LEAN;
        m.lean(leanNow);
        redraw();
        if (!moved) return;
        if (page.done) {
          if (S.p === grab.p) return;
          // Another p: the old pile no longer belongs to it.
          S.pile = null;
          S.outline = false;
          S.lit = -1;
          S.one = false;
          m.clearPile();
          counts.fill(0);
          pileN = 0;
          return say(`现在每次向右的概率是 ${show(S.p)}，X ~ B(10, ${show(S.p)})。`, '点格子看它的概率，或者点木桶再倒 1000 个。');
        }
        if (S.p === 0.5 && S.step === 'askP2') enter('tilt', '', '');
        if (S.p === 0.5) return say('板还是正的，向左、向右一样容易。', '按住木框，再往一边多扳一点。');
        S.pile = null;
        S.lit = -1;
        m.clearPile();
        counts.fill(0);
        pileN = 0;
        sfx.clink({ freq: 420, gain: 0.05 });
        tilted();
      },
    }));

    // ---- Taps ----
    const hopperOn = () => (live('drop', 'more', 'askEnd') || (page.done && !pour)) && singles.filter((b) => !b.done).length < 4;
    const binsOn = () => live('count', 'askP', 'count2', 'askPile', 'askP2') || (page.done && !pour && performance.now() > drawing);
    const bucketOn = () => live('pour', 'pour2') || (page.done && !pour);
    const pick = (ray) => {
      const p = rayToLocal(ray, m.board, 'xy', 0.3);
      return p ? clamp(Math.round(p.x + 5), 0, 10) : 5;
    };
    const tap = (obj, cueTarget, enabled, onTap, hint) => ({
      obj,
      cueTarget,
      release: true,
      enabled,
      onTap: (ray) => enabled() && onTap(ray),
      hint: () => (enabled() ? hint() : ''),
      cuePulse(v) {
        breath = v / 0.09;
        dirty = true;
      },
    });
    const taps = [
      tap(m.hopperPick, m.hopperParts, hopperOn, () => (S.step === 'askEnd' ? finished() : dropOne()), () => (S.step === 'askEnd' ? '点漏斗，对一对' : '点一下，放一个球')),
      tap(m.binsPick, m.dividers, binsOn, (ray) => tapBin(pick(ray)), () => '点一个格子'),
      tap(m.bucketPick, m.bucketParts, bucketOn, tapBucket, () => '点一下，倒下 1000 个球'),
      tap(m.recPick, m.recPick, () => live('askX'), () => performance.now() - since > 450 && counted(), () => '点记录，对一对'),
      tap(m.pinsPick, m.pins, () => live('askTri'), () => performance.now() - since > 450 && triangle(), () => '点木钉，对一对'),
    ];
    const api = draggable(m.base, [frameDrag, frameDrag2], { taps });
    const focus = {
      drop: m.hopperPick, more: m.hopperPick, askX: m.recPick, count: m.binsPick, askP: m.binsPick, count2: m.binsPick, askTri: m.pinsPick,
      pour: m.bucketPick, askPile: m.binsPick, tilt: m.framePicks[0], askP2: m.binsPick, pour2: m.bucketPick, askEnd: m.hopperPick,
    };
    const cue = mathActionCue(camera, api, api, () => (page.done || !quiet() ? null : focus[S.step]));

    // ---- Drawing ----
    const fade = (now, at, ms) => clamp(1 - (now - at) / ms, 0, 1);
    function lattice(k, now) {
      const w = (now - litAt) / 110 - 1;
      const total = Cnk(10, k);
      const groups = [[], [], [], [], []],
        partial = [];
      const put = (p, q, through, f) => {
        const share = Math.sqrt(through / total);
        if (f >= 1) groups[Math.min(4, Math.floor(share * 5))].push([p, q]);
        else if (f > 0) partial.push([p, [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], share]);
      };
      put([0, 1.05], [0, 0], total, clamp(w + 1, 0, 1));
      for (let r = 0; r < ROWS; r++)
        for (let j = 0; j <= r; j++) {
          if (!reach(r, j, k)) continue;
          const p = [pinX(r, j), pinY(r)];
          for (const d of [0, 1]) {
            const jj = j + d;
            if (r < ROWS - 1) {
              if (!reach(r + 1, jj, k)) continue;
              put(p, [pinX(r + 1, jj), pinY(r + 1)], Cnk(r, j) * Cnk(ROWS - r - 1, k - jj), clamp(w - r, 0, 1));
            } else if (jj === k) put(p, [binX(k), binTop + 0.1], Cnk(r, j), clamp(w - r, 0, 1));
          }
        }
      groups.forEach((g, i) => ink.segs(g, gold, 0.03 + 0.016 * i));
      for (const [p, q, share] of partial) ink.poly([p, q], gold, 0.03 + 0.08 * share);
      return w;
    }
    function draw(now) {
      ink.clear();
      // The theory outline: 1000 × P(X = k) in each slot, dashed while pouring, solid when the pile settles.
      if (S.outline) {
        const f = S.outline ? fade(now, settledAt, 1500) : 0;
        for (let k = 0; k <= 10; k++) {
          const top = pileTop(N_POUR * prob(k, S.p)),
            x0 = binX(k) - 0.43,
            x1 = binX(k) + 0.43;
          if (S.outline && f > 0) ink.fill([[x0, FLOOR], [x0, top], [x1, top], [x1, FLOOR]], `rgba(88,196,221,${0.22 * f})`);
          ink.poly([[x0, FLOOR], [x0, top], [x1, top], [x1, FLOOR]], blue, S.outline ? 0.045 + 0.05 * f : 0.032);
        }
      }
      // All the routes into the lit slot, drawn on row by row from the top.
      let w = -2;
      if (S.lit >= 0) w = lattice(S.lit, now);
      // The single balls' routes.
      for (const b of singles) {
        const a = b.done ? fade(now, b.landAt + 900, 900) : 1;
        if (a <= 0) continue;
        const pts = b.done ? b.pts.concat([pileAt(b.k, b.n)]) : b.cur ? b.pts.concat([b.cur]) : b.pts;
        ink.ctx.save();
        ink.ctx.globalAlpha = a;
        ink.poly(pts, gold, 0.055);
        ink.ctx.restore();
      }
      singles = singles.filter((b) => !b.done || now - b.landAt < 1800);
      hits = hits.filter((h) => now - h.at < 420);
      for (const h of hits) ink.burst(h.p, (now - h.at) / 420, gold, 0.5);
      // Beats.
      if (S.lit >= 0) ink.burst([binX(S.lit), binTop - 0.05], (now - binAt) / 800, gold, 1.1);
      if (S.outline)
        for (let k = 0; k <= 10; k++) ink.burst([binX(k), pileTop(N_POUR * prob(k, S.p))], (now - settledAt - k * 40) / 900, blue, 0.8);

      // ---- Numbers, last ----
      for (let k = 0; k <= 10; k++) {
        const hot = fade(now, lands[k], 1200);
        const on = S.lit === k || hot > 0;
        ink.label([binX(k), -14.25], String(k), on ? gold : white, (narrow ? 0.66 : 0.46) + 0.08 * hot);
        ink.burst([binX(k), -14.25], (now - lands[k]) / 700, gold, 0.6);
      }
      // Path counts on the pins (Pascal's triangle) and in the slots.
      const tw = S.triangle ? (now - triAt) / 90 : -1;
      // While the rule is asked for, three neighbours stand out: two shoulders and the pin under them.
      const trio = S.step === 'askTri' && S.lit > 1 ? [[4, Math.round(S.lit / 2) - 1], [4, Math.round(S.lit / 2)], [5, Math.round(S.lit / 2)]] : [];
      const inTrio = (r, j) => trio.some(([a, b]) => a === r && b === j);
      for (let r = 0; r < ROWS; r++)
        for (let j = 0; j <= r; j++) {
          const inLit = S.lit >= 0 && reach(r, j, S.lit) && w >= r;
          const inTri = S.triangle && tw >= r;
          if (!S.nums || S.one || !(inLit || inTri) || inTrio(r, j)) continue;
          if (inTri && !(S.lit >= 0 && reach(r, j, S.lit))) ink.burst([pinX(r, j), pinY(r)], (now - triAt - r * 90) / 520, gold, 0.55);
          ink.label([pinX(r, j), pinY(r)], String(Cnk(r, j)), white, narrow ? (Cnk(r, j) > 99 ? 0.56 : 0.7) : Cnk(r, j) > 99 ? 0.5 : 0.58);
        }
      if (trio.length && w >= 10) {
        const [a, b, c] = trio.map(([r, j]) => [pinX(r, j), pinY(r)]);
        ink.segs([[a, c], [b, c]], white, 0.09);
        for (const [r, j] of trio) ink.label([pinX(r, j), pinY(r)], String(Cnk(r, j)), white, narrow ? 0.9 : 0.74);
      }
      // One route on its own, the probability written at each of its ten bounces.
      if (S.one && S.lit >= 0) {
        const at = [[0, 1.05]],
          marks = [];
        let j = 0;
        for (let r = 0; r < ROWS; r++) {
          const right = Math.floor(((r + 1) * S.lit) / 10) - Math.floor((r * S.lit) / 10);
          const p = [pinX(r, j), pinY(r)];
          at.push(p);
          marks.push([[p[0] + (right ? 0.62 : -0.62), p[1] + 0.08], show(right ? S.p : 1 - S.p), right]);
          j += right;
        }
        at.push([binX(S.lit), binTop + 0.1]);
        ink.poly(at, white, 0.11);
        for (const [p, t, right] of marks) ink.label(p, t, S.p === 0.5 || right ? white : '#bfe6f2', narrow ? 0.66 : 0.46);
      }
      for (let k = 0; k <= 10; k++) {
        const show = !S.pile && !pour && S.nums && ((S.triangle && tw >= 10) || (S.lit === k && w >= 10));
        if (!show) continue;
        if (S.triangle && k !== S.lit) ink.burst([binX(k), binTop - 0.32], (now - triAt - 10 * 90) / 600, gold, 0.6);
        ink.label([binX(k), binTop - 0.32], String(Cnk(10, k)), S.lit === k ? gold : white, (narrow ? 0.56 : 0.46) + 0.08 * (S.lit === k ? fade(now, binAt, 900) : 0));
      }
      // The route records: right is 1, left is 0. Once the rule is read off, the 1s light one by one on to the slot number.
      if (!S.pile && !pour && S.p === 0.5) {
        const big = (narrow ? 1.35 : 1) * (S.step === 'askX' ? 1 + 0.12 * breath : 1),
          gap = narrow ? 0.36 : 0.29;
        S.recs.forEach((rc, i) => {
          const y = 2.35 - i * (narrow ? 0.72 : 0.62),
            x0 = -5.95;
          const ones = rc.digits.flatMap((d, n) => (d ? [n] : []));
          rc.digits.forEach((d, n) => {
            const at = countAt + 250 * i + ones.indexOf(n) * 110,
              pulse = d ? fade(now, at, 420) * (now >= at ? 1 : 0) : 0;
            ink.label([x0 + n * gap, y], String(d), d ? gold : white, 0.42 * big + 0.16 * pulse, 'center', d ? 1 : 0.8);
          });
          if (rc.k >= 0) {
            ink.label([x0 + 10 * gap + 0.02, y], '→', white, 0.36, 'left', 0.8);
            ink.label([x0 + 10 * gap + 0.52, y], String(rc.k), gold, 0.44 * big + 0.16 * fade(now, countAt + 250 * i + ones.length * 110, 700) * (now > countAt + 250 * i + ones.length * 110 ? 1 : 0), 'left');
          }
        });
      }
      // How likely each bounce goes each way, once it is no longer even.
      if (S.p !== 0.5 || S.step === 'tilt') {
        const size = narrow ? 0.75 : 0.5;
        ink.label([2.95, 1.6], '← ' + show(1 - S.p), white, size, 'center');
        ink.label([5.0, 1.6], show(S.p) + ' →', gold, size, 'center');
      }
      // After the pour: how many balls actually landed in each slot.
      if (S.pile)
        for (let k = 0; k <= 10; k++) {
          const top = Math.max(pileTop(counts[k]), S.outline ? pileTop(N_POUR * prob(k, S.p)) : -Infinity);
          ink.label([binX(k), top + 0.32], String(counts[k]), steel, narrow ? 0.5 : 0.42);
        }
      ink.flush();
    }

    // ---- QA: the same handlers the pointer drives ----
    const { test, check } = page;
    const waits = (step, words) => check(S.step === step && page.saying.includes(words), `${step} 停得不对：${S.step} ${page.saying}`);
    const touch = (i, k) => {
      check(taps[i].enabled(), '这一步还不能点：' + S.step);
      since = -Infinity;
      if (k === undefined) taps[i].onTap();
      else tapBin(k);
    };
    const P = (x, y) => new T.Vector3(x, y, 0);
    const tilt = (a) => {
      check(frameDrag.enabled(), '板还不能扳');
      const at = (t) => P(17 * Math.sin(t), PIVOT + 17 * Math.cos(t));
      frameDrag.onStart(at(leanNow));
      frameDrag.onDrag(at(leanNow + (a - leanNow) / 2));
      frameDrag.onDrag(at(a));
      frameDrag.onEnd(true);
    };
    test('开场先问问题，放一个球', () => {
      waits('drop', '漏斗');
      seed = 10;
      touch(0);
    }, 6);
    test('再放三个', () => {
      waits('more', '再放三个');
      check(page.rowCount() === 2 && !page.has('nfold'), '还没想就写了板书');
      for (let i = 0; i < 3; i++) touch(0);
    }, 7);
    test('点记录，点 3 号格', () => {
      waits('askX', '1 有什么关系');
      touch(3);
      waits('count', '向右的次数');
      touch(1, 3);
    }, 1.7);
    test('算好再点，换 5 号格', () => {
      waits('askP', '120 条');
      check(!page.has('count1'), '没等学生算就写了概率');
      touch(1, 3);
      waits('count2', '0.117');
      touch(1, 0);
    }, 1.7);
    test('靠边的格子不够看，再点 5 号', () => {
      waits('count2', '只有 1 条');
      touch(1, 5);
    }, 1.7);
    test('点木钉出杨辉三角', () => {
      waits('askTri', '三个数');
      touch(4);
    }, 1.6);
    test('倒 1000 个', () => {
      waits('pour', '杨辉三角');
      touch(2);
    }, 9);
    test('对过 246 个，扳斜到 0.7', () => {
      waits('askPile', '算好了');
      check(S.pile.reduce((a, b) => a + b, 0) === N_POUR, '堆里的球数不对');
      check(!S.outline, '没等学生算就画了蓝框');
      touch(1, 5);
      waits('tilt', '246');
      tilt(0.3 * LEAN);
      waits('tilt', '还是正的');
      tilt(2 * LEAN);
      waits('askP2', '0.7');
      tilt(-LEAN);
      waits('askP2', '0.4');
      tilt(0);
      waits('tilt', '还是正的');
      tilt(2 * LEAN);
      waits('askP2', '0.7');
      touch(1, 7);
    }, 1.7);
    test('再倒 1000 个', () => {
      waits('pour2', '0.267');
      const all = Array.from({ length: 11 }, (_, k) => prob(k, 0.7)).reduce((a, b) => a + b, 0);
      check(Math.abs(all - 1) < 1e-9, '概率加起来不是 1');
      touch(2);
    }, 9);
    test('答句，走完还能玩', () => {
      waits('askEnd', '说得准吗');
      touch(0);
      check(page.done && page.has('answer') && page.rowCount() === 9, '没有答完 ' + page.rowCount());
      tilt(-LEAN);
      check(S.p === 0.4 && !S.pile, '走完后板扳不动');
      touch(1, 4);
    }, 1.7);
    test('回看每一行，拖动中重来', () => {
      const rows = [...document.querySelectorAll('.ac-row')];
      const steps = ['drop', 'more', 'askX', 'askP', 'askTri', 'askPile', 'askP2', 'pour2', 'done'];
      rows.forEach((row, i) => {
        row.click();
        check(page.reviewing && S.step === steps[i], `第 ${i + 1} 行回看不对：${S.step}`);
      });
      page.reset();
      check(S.step === 'drop' && page.rowCount() === 1 && S.p === 0.5 && pileN === 0, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.462, d: 0.11, h: 0.42 },
      view: { elev: 7, azim: 0, lookY: 0.5, frameMargin: 1.0, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        u.controls.closest('.p-step')?.classList.add('yx-lesson');
        leaveMath = mathOwn(group);
        page.mount(u);
        later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        const now = performance.now();
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;
        if (pour) runPour(now);
        if (balls.length) stepBalls(now);
        m.tick(dt);
        // On a phone the bucket stands down while the board is close up: the page's buttons lie there.
        const up = closeUp() ? 0.001 : 1;
        if (m.shelf.scale.y !== up) {
          const k = m.shelf.scale.y + (up - m.shelf.scale.y) * 0.14;
          m.shelf.scale.setScalar(Math.abs(k - up) < 0.01 ? up : k);
        }
        m.recPick.visible = S.step === 'askX';
        m.pinsPick.visible = S.step === 'askTri';
        const moving =
          singles.length > 0 ||
          hits.length > 0 ||
          now - litAt < 13 * 110 + 900 ||
          (S.triangle && now - triAt < 11 * 90 + 700) ||
          now - settledAt < 1600 ||
          now - countAt < 2600 ||
          lands.some((t) => now - t < 1300);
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
      debug: { S, qa: page.qa, m, parts: () => ({ ground: m.base, board: m.board, counts }) },
    };
  },
};
