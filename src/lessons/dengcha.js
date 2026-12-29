// 选择性必修第二册 4.2.2 · 等差数列的前 n 项和公式（第 18–20 页）：三十天越织越少，一共织了几尺。
// Every step waits for the student: few → pair ⇄ again → borrow → turn → family → back → hem → steps → level → close → done.
// What he sets going runs to its end and stops; the sentence changes with his act, never later (DESIGN-数学 第八节).
import * as T from 'three';
import { draggable, rayToLocal } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeLoom, shuttleX, GOLD, BLUE, WHITE, LEAN, RAIL } from './kit/dengchaScene.js';
import { A1, AN, DAYS, SUM, W, H, U, TOP, day, step as gap, total, over, under, colX, yOf, chiOf } from './kit/dengchaMath.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import './kit/dengcha.css';

const PI = Math.PI,
  clamp = T.MathUtils.clamp,
  ease = (k) => T.MathUtils.smoothstep(k, 0, 1);
const fr = (n, d) => '<span class="ac-fr"><span>' + n + '</span><span>' + d + '</span></span>';
const i = (s) => '<i>' + s + '</i>',
  a = (k) => '<i>a</i><sub>' + k + '</sub>',
  eq = (s) => '<span class="dc-eq">' + s + '</span>',
  gold = (s) => '<span class="dc-g">' + s + '</span>',
  blue = (s) => '<span class="dc-b">' + s + '</span>',
  teal = (s) => '<span class="dc-t">' + s + '</span>';
const n_ = i('n'),
  d_ = teal(i('d')),
  a1 = gold(a(1)),
  an = blue(a('n')),
  Sn = '<i>S</i><sub>n</sub>';
const fact = '头一天织 5 尺，每天少织的一样多，末一天织 1 尺，三十天织完。';
const half = fr(a1 + ' + ' + an, '2');
const boards = {
  pair:
    eq(a1 + ' + ' + an + ' = ' + a(2) + ' + ' + a('n−1') + ' = ' + a(3) + ' + ' + a('n−2') + ' = …') +
    '<br>' + n_ + ' 是偶数，配成 ' + fr(n_, '2') + ' 对；' + n_ + ' 是奇数，剩 ' + half,
  sum:
    eq(Sn + ' = ' + a1 + ' + ' + a(2) + ' + … + ' + an) +
    '<br>' + eq(Sn + ' = ' + an + ' + ' + a('n−1') + ' + … + ' + a1) +
    '<br>两式相加，' + eq('2' + Sn + ' = ' + n_ + '(' + a1 + ' + ' + an + ')') +
    '<br><b>' + eq(Sn + ' = ' + fr(n_ + '(' + a1 + ' + ' + an + ')', '2')) + '</b>',
  two:
    '把 ' + eq(an + ' = ' + a1 + ' + (' + n_ + ' − 1)' + d_) + ' 代入，得' +
    '<br><b>' + eq(Sn + ' = ' + n_ + a1 + ' + ' + fr(n_ + '(' + n_ + ' − 1)', '2') + d_) + '</b>' +
    '<br>这里 ' + d_ + ' 是负数，加上它，就是减去台阶。',
  mean: eq(half + ' = ' + fr(a1 + ' + ' + a(2) + ' + … + ' + an, n_)) + '<br>首末两项的平均数，就是前 ' + n_ + ' 项的平均数。',
};
const answer = '平均每天 3 尺，30 天共 90 尺。<br>一匹是 40 尺，合二匹一丈。';
const D = -gap(DAYS); // what each day loses
const RISE = -3 * U - 0.4; // how far down the borrowed cloth starts: just behind the lower roller
const fresh = () => ({ step: 'few', n: DAYS, pairs: 0, odd: false, even: false, joined: false, an: AN, flat: false, bricks: 0, level: A1, levelled: false, whole: false });
const show = (x) => (Math.abs(x - Math.round(x)) < 1e-6 ? String(Math.round(x)) : x.toFixed(1));

export default {
  id: 'dengcha',
  fig: '织布',
  title: '等差数列的前 n 项和公式',
  flow: 'explore',
  ask: fact + '<br>一共织了几尺？',
  conclusion: {
    page: 24,
    rect: [52, 543, 375, 769],
    crops: [
      { page: 22, rect: [52, 303, 532, 543] },
      { page: 22, rect: [52, 551, 532, 634] },
      { page: 23, rect: [63, 548, 543, 738] },
      { page: 24, rect: [52, 54, 530, 226] },
      { page: 24, rect: [52, 234, 530, 542] },
      { page: 24, rect: [52, 543, 530, 772] },
    ],
    quote: '对于等差数列{aₙ}，利用公式（1），只要已知等差数列{aₙ}的首项 a₁ 和末项 aₙ，就可以求得前 n 项和 Sₙ。',
    why:
      '一天织的一条，就是数列里的一项。同样的两块布，一块倒过来，每一列都是 ' + eq(a1 + ' + ' + an) + '：这一块短多少，倒过来的那一块就长多少。' + n_ + ' 列一样长，所以 ' + eq('2' + Sn + ' = ' + n_ + '(' + a1 + ' + ' + an + ')') + '，不用管天数是奇数还是偶数。<br><br>' +
      '第二条公式是另一种量法：先当作天天都织 ' + a1 + '，再补上每天差的台阶。台阶一共 ' + eq('0 + 1 + … + (' + n_ + ' − 1) = ' + fr(n_ + '(' + n_ + ' − 1)', '2')) + ' 级，每级都是一个 ' + d_ + '。这一题里 ' + d_ + ' = −' + fr('4', '29') + ' 尺，435 级合 −60 尺，150 − 60 = 90。',
    src: '人教 A 版选择性必修第二册，第 18 至 20 页。织布的题目出自《张丘建算经》卷上：并初末日织尺数，半之，余以乘织讫日数，即得。答案是二匹一丈。书里没有明说每天少的一样多，算法是按一样多算的。天数少的几块布是为这一页设定的，条宽按天数放大。',
  },
  create({ camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeLoom(group);
    const S = fresh();
    let ui,
      stage,
      wasCalm,
      t = 0,
      last = 0;
    // Things in motion, never part of a snapshot.
    let events = [],
      hold = false,
      grab = null,
      burst = null,
      tween = null,
      changeAt = -9,
      beatAt = -9,
      seamAt = -9,
      brickAt = -9;
    const b = { on: false, phi: 0, lift: 0, x: 0, y: 0, bend: 0, piece: false };
    const twin = { y: 0, dim: 0 }; // the borrowed cloth, levelled too, coming back at the end
    const pos = Array.from({ length: DAYS }, () => ({ x: 0, y: 0, a: 0, z: 0, go: null }));
    const after = (sec, fn) => events.push({ when: t + sec, fn });
    const page = mathPage({
      question: fact + '一共织了几尺？',
      sentence: m.sentence,
      leash: 0.16,
      snapshot: () => (page.rowCount() ? JSON.parse(JSON.stringify(S)) : fresh()),
      restore: (snap) => settle(snap),
      onReset() {
        settle(fresh());
        page.say('三十天，一共织了几尺？', '三十条太多。把梭子往左推，先看几天的。');
      },
    });
    function settle(state) {
      grab = null; // a drag cut short finds nothing
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      events = [];
      hold = false;
      grab = burst = tween = null;
      changeAt = beatAt = seamAt = brickAt = -9;
      Object.assign(S, state);
      stage.resetView();
      m.shared.was.value = m.shared.n.value = S.n;
      pos.forEach((p, k) => {
        const q = k >= S.n - S.pairs && k < S.n ? mate(k) : { x: 0, y: 0, a: 0 };
        Object.assign(p, q, { z: 0, go: null });
      });
      const two = S.joined || S.levelled;
      Object.assign(b, { on: two || S.step === 'turn', piece: S.levelled, phi: two ? PI : 0, lift: two ? 0 : 0.5, x: two ? 0 : 0.3, y: two ? 0 : -0.24, bend: 0 });
      Object.assign(twin, { y: 0, dim: S.whole ? 1 : 0 });
      m.shuttle.position.x = shuttleX(S.n);
    }
    function beat(freq, x, y) {
      burst = { t, x, y };
      beatAt = t;
      sfx.ding(freq, { gain: 0.06, decay: 1.2 });
      sfx.ding(freq * 1.5, { gain: 0.03, decay: 1.5 });
    }
    function run(dur, move, done) {
      const from = t;
      tween = () => {
        const k = clamp((t - from) / dur, 0, 1);
        move(ease(k), k);
        if (k < 1) return;
        tween = null;
        done?.();
      };
    }

    // ---- Days: the shuttle ----
    function setDays(n) {
      if (n === S.n) return;
      m.shared.was.value = S.n;
      m.shared.n.value = S.n = n;
      changeAt = t;
      sfx.clink({ freq: 520 + n * 14, gain: 0.018 });
    }

    // ---- 一、二 首尾配对 ----
    const rest = (k) => ({ x: colX(k, S.n), y: TOP - (day(k, S.n) * U) / 2 });
    const mate = (k) => ({ x: -2 * rest(k).x, y: -2 * rest(k).y, a: PI });
    const free = () => S.n - 1 - S.pairs;
    function fly(k, to, dur, delay = 0, lift = 0.9) {
      const p = pos[k];
      p.go = { t0: t + delay, dur, from: { x: p.x, y: p.y, a: p.a, z: p.z }, to, lift };
    }
    const kind = () => (S.n % 2 ? '奇' : '偶') + '数';
    function askPair() {
      S.step = 'pair';
      S.pairs = 0;
      const again = S.odd || S.even;
      if (again) page.say('换成 ' + S.n + ' 天，还配得完吗？', '拿最后一条，倒过来接在第一条下面。');
      else page.say(S.n + ' 天：头一天 5 尺，末一天 1 尺。', '拿最后一条，倒过来接在第一条下面。');
    }
    function lock() {
      const k = free();
      fly(k, mate(k), 0.28, 0, 0.1);
      S.pairs++;
      after(0.24, () => {
        sfx.clink({ freq: 700, gain: 0.05 });
        sfx.ding(587 + 73 * S.pairs, { gain: 0.035, decay: 0.9 });
        burst = { t, x: rest(S.pairs - 1).x, y: yOf(day(S.pairs - 1, S.n)) };
      });
      const all = Math.floor(S.n / 2),
        need = S.odd || S.even ? 1 : 2;
      if (S.pairs < need) {
        page.say('5 + 1 = 6。倒数第二条呢？', '接在第二条下面，还是 6 尺吗？');
        return;
      }
      hold = true;
      let wait = need === 2 ? 0.7 : 0.5;
      page.say(foundPairs(), '');          // 下一步等花都接好了再说，说了就点得动
      while (S.pairs < all) {
        const q = free();
        fly(q, mate(q), 0.6, wait, 1.1);
        S.pairs++;
        const col = S.pairs - 1;
        after(wait + 0.58, () => sfx.ding(587 + 60 * col, { gain: 0.03, decay: 0.8 }));
        wait += 0.22;
      }
      after(wait + 0.75, paired);
    }
    const foundPairs = () => (S.n % 2 === 1 ? '奇数天：中间剩下一条没有伴，是 6 尺的一半。' : '偶数天：一条长多少，另一条就短多少，' + Math.floor(S.n / 2) + ' 对都是 6 尺。');
    function paired() {
      hold = false;
      const odd = S.n % 2 === 1,
        both = odd ? S.even : S.odd;
      S[odd ? 'odd' : 'even'] = true;
      page.say(foundPairs(), both ? '要分奇数偶数，真麻烦。再来同样的一块布，能不能不分？点一下布。' : odd ? '推一下梭子，换成偶数天再配。' : '推一下梭子，换成奇数天再配。');
      S.step = 'again';
      beat(659, odd ? 0 : -W / 4, odd ? yOf(3) : 0);
      if (!both) return;
      page.note('pair', '首尾配对', boards.pair, '首尾两条接起来，总是一样长。<br>奇数天，中间会剩一条。');
      S.step = 'borrow';
    }
    function unpair(dur = 0.45) {
      for (let k = 0; k < DAYS; k++) if (Math.abs(pos[k].x) + Math.abs(pos[k].a) > 1e-3) fly(k, { x: 0, y: 0, a: 0 }, dur, 0, 0.7);
      S.pairs = 0;
    }

    // ---- 三 再来同样的一块，倒过来 ----
    function toTurn() {
      S.step = 'turn';
      hold = true;
      page.say('同样的两块布，怎样放才处处一样长？', '按住上面这块短的一头，绕着中间转。');
      unpair(0.6);
      after(0.7, () => {
        hold = false;
        Object.assign(b, { on: true, piece: false, phi: 0, lift: 0, x: 0, y: 0, bend: 0 });
        sfx.whoosh?.({ gain: 0.03 });
      });
    }
    function fit() {
      hold = true;
      grab = null;
      navigator.vibrate?.(30);
      page.say('严丝合缝：每一列都是 6 尺，花也圆了。', '换个天数还合得上吗？把梭子一直推到 30，边推边看。');
      const from = b.phi,
        to = from < 0 ? -PI : PI;
      run(0.18 + 0.5 * (Math.abs(to - from) / PI), (e) => (b.phi = from + (to - from) * e), () => {
        S.joined = true;
        after(0.16, () => {
          b.phi = PI;
          seamAt = t;
          beat(523, 0, 0);
          sfx.ding(784, { gain: 0.05, decay: 1.8 });
          sfx.clink({ freq: 330, gain: 0.06 });
          hold = false;
          S.step = 'family';
        });
      });
    }
    function thirty() {
      S.step = 'back';
      seamAt = t;
      beat(784, 0, 0);
      page.say('奇数天、偶数天都不剩。30 列，每列 6 尺。', '两块一共多少尺？一块呢？算好了，点一下布，还掉借来的那块。');
    }
    function giveBack() {
      hold = true;
      page.note('sum', '倒序相加', boards.sum, '两块合成 ' + n_ + ' 列，每列都是 ' + eq(a1 + ' + ' + an) + '。<br>一块是它的一半。');
      page.say('一块占一半：30 × 6 ÷ 2 = 90 尺。', '换个量法：先当作天天不减，把末一条往下拉到 5 尺。');
      sfx.ding(784, { gain: 0.05, decay: 1.4 });
      run(1.3, (e) => (b.phi = PI * (1 - e)), () => {
        S.joined = false;
        S.step = 'hem';
        b.on = false;
        hold = false;
      });
    }

    // ---- 四 少掉的台阶 ----
    function pull(y) {
      let v = clamp(chiOf(y), AN, SUM);
      if (Math.abs(v - A1) < 0.13) v = A1;
      if (v === S.an) return;
      if (v === A1) sfx.clink({ freq: 660, gain: 0.04 });
      S.an = v;
      if (v >= A1) S.flat = true;
      if (v === A1) page.say('天天都织 5 尺，就是 30 × 5 = 150 尺。', '松手，看少织的是哪一块。');
      else if (v > A1) page.say('每天多织一点，公差是正的，往上加。', '松手，回到越织越少的这块布。');
      else page.say(S.flat ? '每天少织一点，公差是负的。' : '往下拉，每天少织的就越来越少。', S.flat ? '松手看看。' : '拉到 5 尺，和头一天一样长。');
    }
    function letGo() {
      if (!S.flat) return;
      hold = true;
      page.say('比 150 尺少掉一座台阶：0、1、2，一直到 29 级。', '29 天少了 4 尺，每天少 ' + fr('4', '29') + ' 尺，就是一级。一共多少级？合多少尺？算好了，点台阶对一对。');
      const from = S.an;
      brickAt = t;
      S.bricks = 1;
      run(0.9, (e) => (S.an = from + (AN - from) * e), () => {
        S.an = AN;
        S.step = 'steps';
        beat(698, 6.2, yOf(3.9));
        hold = false;
      });
    }
    function counted() {
      beat(784, 5, yOf(4.15));
      page.note('two', '用首项和公差', boards.two, '30 个 ' + a1 + '，少掉一座台阶。<br>台阶一共 ' + fr(n_ + '(' + n_ + ' − 1)', '2') + ' 级，每级都是一个 ' + d_ + '，' + d_ + ' 是负数。');
      S.bricks = 0;
      S.step = 'level';
      S.level = A1;
      page.say('30 × 29 ÷ 2 = 435 级，合 60 尺：150 − 60 = 90。', '古人先算 5 加 1 的一半，这 3 尺是什么？推动铜尺，让长出的正好补上短缺的。');
    }

    // ---- 五 平均数 ----
    function setLevel(y) {
      let v = clamp(chiOf(y), 1.2, A1);
      if (Math.abs(v - 3) < 0.11) v = 3;
      if (v === 3 && S.level !== 3) sfx.clink({ freq: 700, gain: 0.04 });
      if (v === S.level) return;
      S.level = v;
      compare();
    }
    function compare() {
      const x = over(S.level, DAYS),
        y = under(S.level, DAYS);
      if (S.level === 3) page.say('长出的和短缺的，一样多。', '松手，把长出的补过去。');
      else page.say('长出 ' + show(x) + ' 尺，短缺 ' + show(y) + ' 尺，' + (x > y ? '补完还有多。' : '不够补。'), x > y ? '铜尺再往下一点。' : '铜尺再往上一点。');
    }
    function tryLevel() {
      if (S.level !== 3) return;
      hold = true;
      page.say('铺平了：首末两天的平均数，就是三十天的平均数。', '');
      Object.assign(b, { on: true, piece: true, phi: 0, lift: 0, x: 0, y: 0, bend: 0 });
      after(0.15, () =>
        run(1.5, (e) => (b.phi = -PI * e), () => {
          b.phi = PI;
          S.levelled = true;
          seamAt = t;
          beat(880, 0, 0);
          page.note('mean', '平均数', boards.mean, '长出的补上短缺的，每天都是 3 尺。<br>首末两天的平均，就是三十天的平均。');
          S.step = 'close';
          hold = false;
          page.say('铺平了：首末两天的平均数，就是三十天的平均数。', '三种量法都是 90 尺。一匹是 40 尺，一丈是 10 尺，合几匹几丈？点一下布对一对。');
        }),
      );
    }
    // The borrowed cloth, levelled as well, comes up and the flowers close: 3 is half of 6.
    function close() {
      S.step = 'done';
      S.whole = true;
      Object.assign(twin, { y: RISE, dim: 0 });
      page.finish(answer);
      sfx.whoosh?.({ gain: 0.03 });
      run(1.25, (e) => (twin.y = RISE * (1 - e)), () => {
        beat(523, 0, 0);
        sfx.ding(784, { gain: 0.05, decay: 1.8 });
        sfx.clink({ freq: 330, gain: 0.06 });
        after(0.9, () => run(0.9, (e) => (twin.dim = e)));
      });
    }

    // ---- Dragging ----
    const drags = [];
    function drag(obj, steps, hint, { start, move, end, offset = 0.4, keep = false, ...cueing }) {
      const item = {
        obj,
        plane: 'xy',
        offset,
        keepOffset: keep,
        ...cueing,
        enabled: () => !hold && !page.done && !page.reviewing && steps.includes(S.step),
        hint: () => (item.enabled() ? (typeof hint === 'function' ? hint() : hint) : ''),
        onStart(p) {
          if (!p) return;
          grab = item;
          if (stage.viewChanged) stage.resetView();
          start?.(p);
        },
        onDrag(p) {
          if (p && grab === item && item.enabled()) move(p);
        },
        onEnd(moved) {
          if (grab === item && item.enabled()) end?.(moved);
          if (grab === item) grab = null;
        },
      };
      drags.push(item);
      return item;
    }
    const shut = drag(m.shuttle, ['few', 'again', 'family'], '左右推梭子，改变天数', {
      keep: true,
      start() {
        if (S.pairs) unpair();
      },
      move(p) {
        const lo = S.step === 'family' ? 5 : 4,
          hi = S.step === 'again' ? 10 : DAYS;
        const x = clamp(p.x, shuttleX(lo), shuttleX(hi));
        m.shuttle.position.x = x;
        if (pos.some((q) => q.go)) return;
        const n = clamp(Math.round((x / W + 0.5) * DAYS), lo, hi);
        if (n === S.n) return;
        setDays(n);
        if (S.step === 'family') page.say(n + ' 天，' + n + ' 列，每一列还是 6 尺。', n === DAYS ? '到了 30 天，松手。' : '一直推到 30。');
        else if (S.step === 'few' && n > 10) page.say('越织越少，' + n + ' 天就是 ' + n + ' 个不同的数。', '再往左推，推到十天以内。');
        else if (S.step === 'few') page.say(n + ' 天，还是从 5 尺织到 1 尺。', '就看这几天的，松手。');
      },
      end() {
        const n = clamp(Math.round((m.shuttle.position.x / W + 0.5) * DAYS), 4, DAYS);
        if (S.step === 'few') {
          if (n <= 10) askPair();
          return;
        }
        if (S.step === 'again') {
          hold = true;
          after(0.5, () => {
            hold = false;
            setDays(n);
            if (S[n % 2 ? 'odd' : 'even']) page.say(n + ' 天，又是' + kind() + '。', '再推一格，换成' + (n % 2 ? '偶' : '奇') + '数天。');
            else askPair();
          });
          return;
        }
        if (n === DAYS) thirty();
      },
    });
    let hand = null,
      near = 0, // 0 far … 1 at its place: the hem to join brightens
      nudgeAt = -9; // a wrong strip was touched: the right one answers
    const take = drag(m.stripPick, ['pair'], '拖到左边第一条的下面', {
      start(p) {
        const k = free(),
          c = rest(k);
        hand = { k, dx: c.x + pos[k].x - p.x, dy: c.y + pos[k].y - p.y };
      },
      move(p) {
        if (!hand) return;
        const c = rest(hand.k),
          q = pos[hand.k],
          to = mate(hand.k);
        q.go = null;
        q.x = p.x + hand.dx - c.x;
        q.y = p.y + hand.dy - c.y;
        q.a = PI * ease(clamp(q.x / to.x, 0, 1) * 1.15);
        q.z = Math.min(0.8, q.z + 0.12);
        // Close to its place it is drawn in, with a click.
        near = clamp(1 - Math.hypot(q.x - to.x, q.y - to.y) / (W * 0.6), 0, 1);
        if (Math.abs(q.x - to.x) < (W / S.n) * 0.3 && Math.abs(q.y - to.y) < 0.9) {
          hand = null;
          navigator.vibrate?.(25);
          lock();
        }
      },
      end() {
        if (!hand) return;
        const k = hand.k,
          q = pos[k],
          to = mate(k),
          c = rest(k);
        hand = null;
        near = 0;
        const col = Math.round(((c.x + q.x) / W + 0.5) * S.n - 0.5);
        if (Math.abs(q.x - to.x) < (W / S.n) * 0.55 && Math.abs(q.y - to.y) < 2.6) return lock();
        const where = S.pairs ? '第二条' : '第一条';
        if (col > S.pairs && col < k && c.y + q.y < yOf(day(col, S.n)) + 1) {
          // Under the wrong day: it fits, but the two do not make six and the flowers break.
          const sum = day(col, S.n) + day(k, S.n);
          fly(k, { x: colX(col, S.n) - c.x, y: yOf(day(col, S.n) + day(k, S.n) / 2) - c.y, a: PI }, 0.25, 0, 0.1);
          page.say('接在第 ' + (col + 1) + ' 条下面，只有 ' + show(sum) + ' 尺。', '花也接不上。它的伴是' + where + '，把它挪过去。');
          return;
        }
        fly(k, { x: 0, y: 0, a: 0 }, 0.5, 0, 0.3);
        if (S.pairs && col < S.pairs) page.say('第一条已经有伴了。', '把它接在第二条下面。');
        else page.say('还没接上。', '拖到左边' + where + '的下面再松手。');
      },
      cueTarget: new T.Object3D(),
      cuePulse(v) {
        m.A.u.cueK.value = free();
        m.A.u.cue.value = v * 1.6;
      },
    });
    let was = null,
      rate = 0;
    const press = { borrow: toTurn, back: giveBack, steps: counted, close };
    const PRESS = { borrow: '点一下，再拿来一块', back: '点一下，还掉借来的一块', steps: '点一下，对一对', close: '点一下，对一对', turn: '按住短的一头，绕中间转' };
    const turn = drag(m.clothPick, ['turn', ...Object.keys(press)], () => PRESS[S.step], {
      offset: 0.6,
      start(p) {
        const act = press[S.step];
        was = act ? null : [p.x, p.y];
        act?.();
      },
      move(p) {
        if (!was) return;
        const r = Math.max(9, p.x * p.x + p.y * p.y);
        const d = (was[0] * (p.y - was[1]) - was[1] * (p.x - was[0])) / r;
        was = [p.x, p.y];
        b.phi = clamp(b.phi + d, -PI, PI);
        rate = rate * 0.7 + d * 0.3;
        if (Math.abs(b.phi) > PI - 0.22) fit();
      },
      end() {
        if (!was) return;
        was = null;
        page.say(Math.abs(b.phi) > PI / 2 ? '快了，再转一点就合上了。' : '台阶还对着台阶，合不上。', '接着转，让短的一头去找长的一头。');
      },
      cueTarget: new T.Object3D(),
      cuePulse(v) {
        if (b.on) return void (m.B.u.cue.value = v * 0.9);
        m.A.u.cueK.value = -1;
        m.A.u.cue.value = v * 0.7;
      },
    });
    const tug = drag(m.weight, ['hem'], '往下拉', { keep: true, move: (p) => pull(p.y), end: letGo });
    const rule = drag(m.blade, ['level'], '上下推铜尺', { keep: true, move: (p) => setLevel(p.y), end: tryLevel });
    const api = draggable(m.face, drags);
    function current() {
      if (page.done || page.reviewing || hold) return null;
      return { few: m.shuttle, again: m.shuttle, family: m.shuttle, pair: m.stripPick, turn: m.clothPick, borrow: m.clothPick, back: m.clothPick, steps: m.clothPick, close: m.clothPick, hem: m.weight, level: m.blade }[S.step] || null;
    }
    const cue = mathActionCue(camera, api, api, current);
    // The whole loom belongs to the hand: a press on it that moves nothing just now (a beat is playing, the
    // answer is written) must not fall through and swing the book. The desk around it still turns the view.
    const pointer = {
      ...cue.pointer,
      down(ray, e) {
        if (cue.pointer.down(ray, e)) return true;
        const p = rayToLocal(ray, m.face, 'xy', 0.3);
        if (S.step === 'pair' && !hold && p && p.y < TOP && p.y > yOf(6)) nudgeAt = t;
        return !!p && Math.abs(p.x) < 9.7 && p.y > -8.4 && p.y < 7.3;
      },
    };

    // ---- Drawing ----
    function draw() {
      const q = m.pens,
        n = S.n,
        left = -W / 2,
        cw = W / n;
      m.clear();
      const mixing = clamp((t - changeAt) / 0.16, 0, 1);
      m.shared.mixK.value = ease(mixing);
      m.A.u.an.value = m.ghost.material.uniforms.an.value = S.an;
      pos.forEach((p, k) => m.strips[k].set(p.x, p.y, p.a, p.z));

      // Second cloth, or the piece hanging below the level.
      m.B.visible(b.on);
      m.B.u.swing.value = b.phi;
      m.B.u.lift.value = b.lift;
      m.B.u.bend.value = b.bend;
      m.B.u.slip.value.set(b.x, b.y);
      const cut = b.piece || S.levelled;
      m.B.u.y0.value = cut ? 3 : 0;
      m.A.u.y1.value = cut ? 3 : 6;
      m.C.visible(S.whole);
      m.C.u.slip.value.set(0, twin.y);
      m.C.u.dim.value = 0.55 * twin.dim;
      const plain = S.joined || S.pairs || cut || (b.on && Math.abs(b.phi) > 2.9) ? 0 : 1;
      m.A.u.cord.value += (plain - m.A.u.cord.value) * 0.15;
      m.B.u.cord.value += ((S.joined || cut ? 0 : 1) - m.B.u.cord.value) * 0.15;
      m.shared.sweep.value = t - beatAt < 1.5 && (S.joined || S.levelled || S.step === 'again' || S.step === 'borrow') ? -5 + 21 * ((t - beatAt) / 1.3) : -99;
      // The join glows as it closes; while two cloths lie as one, a thin thread of it stays.
      m.shared.seam.value = Math.max(t - seamAt < 2.4 ? 1 - ease((t - seamAt - 0.9) / 1.5) : 0, S.joined && !tween ? 0.42 : S.step === 'turn' && b.on ? 0.8 * ease((Math.abs(b.phi) / PI - 0.4) / 0.6) : 0);

      // Handles.
      m.shuttle.position.y = RAIL + 0.17;
      if (grab !== shut) m.shuttle.position.x += (shuttleX(n) - m.shuttle.position.x) * 0.25;
      m.at('n', String(n), clamp(m.shuttle.position.x, -7.9, 7.8), RAIL + 0.98, WHITE, 1.1, S.step === 'turn' ? 1 - ease(Math.abs(Math.sin(b.phi)) * 3) : 1, 0.75);
      m.stripPick.visible = S.step === 'pair' && !hold;
      if (m.stripPick.visible) {
        const k = free(),
          c = rest(k),
          len = day(k, n) * U;
        m.stripPick.position.set(c.x + pos[k].x, c.y + pos[k].y - (len < 1.8 && !pos[k].a ? 0.15 : 0), 0.5);
        m.stripPick.scale.set(cw, Math.max(1.8, len), 1);
      }
      m.clothPick.visible = !!press[S.step] || (S.step === 'turn' && b.on);
      m.clothPick.scale.set(W, H, 1);
      const inHand = S.step === 'turn';
      m.clothPick.position.set(inHand ? b.x : 0, inHand ? b.y : 0, 0.6);
      m.clothPick.rotation.z = inHand ? b.phi : 0;
      m.weight.visible = S.step === 'hem';
      m.weight.position.set(colX(n - 1, n), yOf(S.an), 0.1);
      m.blade.visible = S.step === 'level' && !S.levelled && !b.piece;
      m.blade.position.set(0, yOf(S.level), 0.1);

      // Numbers under the first and the last hem.
      const lone = !S.joined && !b.on;
      if (['few', 'pair', 'again', 'hem'].includes(S.step) && lone) {
        if (!S.pairs && !grabbed(0)) m.at('first', '5', colX(0, n), yOf(5) - 0.5, GOLD, 1.05, 1, 1);
        if (!S.pairs && !grabbed(n - 1) && S.step !== 'hem') m.at('last', '1', colX(n - 1, n), yOf(1) - 0.5, BLUE, 1.05, 1, 1);
      }
      if (S.step === 'pair' && grab === take && hand) {
        // Where the strip in the hand belongs: the frame closes round it as it comes near.
        const x0 = left + S.pairs * cw,
          y0 = yOf(day(S.pairs, n)),
          y1 = yOf(6);
        const up = y1 + (y0 - y1) * (0.12 + 0.88 * near);
        q.white.path([[x0, up], [x0, y1], [x0 + cw, y1], [x0 + cw, up]]);
      }
      const nudge = t - nudgeAt;
      if (nudge < 1) {
        m.A.u.cueK.value = nudge < 0.95 ? free() : -1;
        m.A.u.cue.value = nudge < 0.95 ? 0.3 * Math.abs(Math.sin(nudge * 2 * PI)) : 0;
      }
      // Pairs: gold and blue always share one column of six.
      for (let j = 0; j < S.pairs; j++) {
        const p = pos[n - 1 - j];
        if (p.go) continue;
        const x = left + j * cw + 0.2,
          y = yOf(day(j, n));
        q.gold.span([x, TOP - 0.08], [x, y + 0.03], 0.13);
        q.blue.span([x, y - 0.03], [x, yOf(6) + 0.08], 0.13);
        m.at('g' + j, show(day(j, n)), x + 0.72, (TOP + y) / 2, GOLD, 0.95);
        m.at('b' + j, show(day(n - 1 - j, n)), x + 0.72, (y + yOf(6)) / 2, BLUE, 0.95);
      }
      if ((S.step === 'again' || S.step === 'borrow') && n % 2 && S.pairs) {
        const x = left + ((n - 1) / 2) * cw + 0.2;
        q.white.span([x, TOP - 0.08], [x, yOf(3)], 0.13);
        m.at('mid', '3', x + 0.62, yOf(1.5), WHITE, 1.05);
      }
      // Two cloths as one: every column is a1 + an.
      if (S.joined && !tween && b.lift < 0.06) {
        const x = left + 0.2,
          y = yOf(5),
          z = W / 2 - 0.2;
        q.gold.span([x, TOP - 0.08], [x, y + 0.03], 0.16);
        q.blue.span([x, y - 0.03], [x, yOf(6) + 0.08], 0.16);
        q.blue.span([z, TOP - 0.08], [z, yOf(1) + 0.03], 0.16);
        q.gold.span([z, yOf(1) - 0.03], [z, yOf(6) + 0.08], 0.16);
        m.at('a1', a(1), x + 0.8, yOf(2.5), GOLD, 1.15);
        m.at('an', a('n'), x + 0.8, yOf(5.5), BLUE, 1.15);
        m.at('c1', a(1), z - 0.8, yOf(3.5), GOLD, 1.15);
        m.at('cn', a('n'), z - 0.8, yOf(0.5), BLUE, 1.15);
      }
      // Thirty times a1, and the staircase that is missing from it.
      const g = m.ghost.material.uniforms;
      m.ghost.visible = false;
      if (S.step === 'hem' && S.an !== AN) {
        q.gold.span([left + 0.2, TOP - 0.08], [left + 0.2, yOf(5)], 0.16);
        q.gold.line([left, yOf(5)], [-left, yOf(5)]);
      }
      if (S.bricks) {
        m.ghost.visible = true;
        g.tint.value.setRGB(0.3, 0.8, 0.69);
        g.to.value = A1;
        g.brick.value = D;
        g.show.value = 1;
        q.gold.line([left, yOf(5)], [-left, yOf(5)]);
        q.gold.span([left + 0.2, TOP - 0.08], [left + 0.2, yOf(5)], 0.16);
        if (S.step === 'steps') {
          m.at('a1', a(1), left + 1.0, yOf(2.5), GOLD, 1.15);
          q.teal.line([W / 2 + 0.12, yOf(1)], [W / 2 + 0.12, yOf(5)]);
          if (page.reviewing) m.at('miss', '−60', 5.0, yOf(4.15), WHITE, 1.35);
          m.at('all', '150', 0, yOf(5) - 0.62, GOLD, 1.35, 1, 1);
        }
      }
      // Level.
      m.A.u.level.value = 6;
      if (S.step === 'level' && !S.levelled) {
        m.ghost.visible = true;
        g.tint.value.setRGB(0.35, 0.77, 0.87);
        g.to.value = S.level;
        g.brick.value = 0;
        g.show.value = 1;
        if (!b.piece) {
          m.A.u.level.value = S.level;
          const x = over(S.level, DAYS),
            y = under(S.level, DAYS);
          if (x > 0.05) m.at('over', show(x), -6.4, yOf(S.level) - 0.75, GOLD, 1.2);
          if (y > 0.05) m.at('under', show(y), 6.4, yOf(S.level) + 0.72, BLUE, 1.2);
        }
      }
      if (S.levelled) {
        const x = left + 0.2;
        q.white.span([x, TOP - 0.08], [x, yOf(3)], 0.16);
        m.at('three', '3', x + 0.65, yOf(1.5), WHITE, 1.25);
        if (S.whole) {
          // The upper half is the answer; both halves together are six high.
          m.at('ninety', '90', -W * 0.219, yOf(1), WHITE, 1.9); // between the roundels, clear of the bird
          if (twin.y > -0.06) {
            q.white.line([left, yOf(3)], [-left, yOf(3)]);
            q.gold.span([-x, TOP - 0.08], [-x, yOf(6) + 0.08], 0.16);
            m.at('six', '6', -x - 0.65, yOf(3), GOLD, 1.25);
          }
        }
      }

      // Short rays out of the point where a discovery lands.
      if (burst) {
        const k = (t - burst.t) / 0.9;
        if (k >= 1) burst = null;
        else
          for (let j = 0; j < 16; j++) {
            const u = (j / 16) * 2 * PI,
              r0 = 0.35 + 1.5 * ease(k),
              r1 = r0 + 0.7 * (1 - k);
            q.white.line([burst.x + r0 * Math.cos(u), burst.y + r0 * Math.sin(u)], [burst.x + r1 * Math.cos(u), burst.y + r1 * Math.sin(u)], 0.7);
          }
      }
      m.flush();
    }
    const grabbed = (k) => Math.abs(pos[k].x) + Math.abs(pos[k].y) > 0.05;

    function advance(dt) {
      t += dt;
      const due = events.filter((e) => e.when <= t).sort((u, v) => u.when - v.when);
      if (due.length) {
        const set = new Set(due);
        events = events.filter((e) => !set.has(e));
        for (const e of due) e.fn();
      }
      tween?.();
      for (const p of pos) {
        const f = p.go;
        if (!f || t < f.t0) continue;
        const k = clamp((t - f.t0) / f.dur, 0, 1),
          e = ease(k);
        p.x = f.from.x + (f.to.x - f.from.x) * e;
        p.y = f.from.y + (f.to.y - f.from.y) * e;
        p.a = f.from.a + (f.to.a - f.from.a) * e;
        p.z = f.from.z * (1 - e) + f.lift * Math.sin(PI * e);
        if (k === 1) {
          p.z = 0;
          p.go = null;
        }
      }
      // The second cloth in the hand.
      const held = grab === turn,
        settled = S.joined || (S.levelled && !tween);
      const lift = settled && !tween ? 0 : b.piece ? 0.9 * Math.sin(Math.abs(b.phi)) + 0.12 : tween || held ? 1.05 : 0.5 + 0.06 * Math.sin(t * 1.8);
      const f = 1 - Math.exp(-dt * (settled ? 14 : 7)),
        near = b.piece || settled || tween ? 0 : 1;
      b.lift += (lift - b.lift) * f;
      b.x += (0.3 * near - b.x) * f;
      b.y += (-0.24 * near - b.y) * f;
      if (!held) rate = 0;
      b.bend += (clamp(rate * 3.2, -0.34, 0.34) - b.bend) * (1 - Math.exp(-dt * 9));
      if (settled && b.lift < 0.004) b.lift = 0;
    }

    // ---- QA ----
    const v3 = (x, y) => new T.Vector3(x, y, 0.4);
    const gesture = (d, pts) => {
      page.check(d.enabled(), '当前不能拖动 ' + S.step);
      d.onStart(v3(...pts[0]));
      for (const p of pts.slice(1)) d.onDrag(v3(...p));
      d.onEnd(true);
    };
    const plain = (s) => s.replace(/<[^>]+>/g, '');
    const expect = (step, rows, text) => {
      page.check(S.step === step && page.rowCount() === rows, step + ' 的板书时机不对：' + S.step + ' ' + page.rowCount());
      page.check(plain(page.saying).includes(text), '此刻那一句不对：' + page.saying);
      page.check(ui.now.querySelector('.status')?.textContent.includes(text), '提示未同步 ' + text);
    };
    const pass = (sec) => {
      for (let k = 0; k < sec * 50; k++) advance(0.02);
    };
    const pushTo = (n) => gesture(shut, [[shuttleX(S.n), RAIL], [(shuttleX(S.n) + shuttleX(n)) / 2, RAIL], [shuttleX(n), RAIL]]);
    const carry = (dx = 0, dy = 0) => {
      const k = free(),
        c = rest(k),
        to = mate(k);
      gesture(take, [[c.x + pos[k].x, c.y + pos[k].y], [c.x + to.x / 2, c.y - 2], [c.x + to.x + dx, c.y + to.y + dy]]);
    };
    const touch = () => {
      draw();
      gesture(turn, [[0, 2], [0, 2]]);
    };
    const arc = (to) => gesture(turn, Array.from({ length: 41 }, (_, k) => [7 * Math.cos((k / 40) * to), 7 * Math.sin((k / 40) * to)]));
    page.test('开场只有问题；天数还多时不往下走', () => {
      expect('few', 1, '一共织了几尺');
      pushTo(16);
      expect('few', 1, '16 天');
      pushTo(6);
      expect('pair', 1, '头一天 5 尺');
    });
    page.test('接错了退回，接对了是 6 尺，其余跟着配完', () => {
      carry(W / 6, 0);
      expect('pair', 1, '只有 5.2 尺');
      pass(20);
      expect('pair', 1, '只有 5.2 尺');
      carry();
      expect('pair', 1, '倒数第二条');
      pass(0.5);
      carry(0.4, 0.5);
      expect('pair', 1, '都是 6 尺');
      pass(3);
      expect('again', 1, '都是 6 尺');
      page.check(S.pairs === 3 && !S.odd, '偶数天没有配完');
    });
    page.test('又换成偶数天会提醒；奇数天剩一条 3 尺', () => {
      pushTo(8);
      pass(0.7);
      expect('again', 1, '又是偶数');
      pushTo(7);
      pass(0.7);
      expect('pair', 1, '还配得完吗');
      carry();
      pass(3);
      expect('borrow', 2, '中间剩下一条');
      page.check(S.pairs === 3 && Math.abs(day(3, 7) - 3) < 1e-9, '中间一条不是 3 尺');
      pass(20);
      expect('borrow', 2, '中间剩下一条');
      touch();
      expect('turn', 2, '同样的两块布');
      pass(1);
    });
    page.test('转得不够会落回，转过半圈才合上', () => {
      pass(0.6);
      arc(1.2);
      pass(1);
      expect('turn', 2, '合不上');
      page.check(Math.abs(b.phi - 1.2) < 0.05, '松手以后布不该自己转回去');
      arc(2);
      pass(1.2);
      expect('family', 2, '每一列都是 6 尺');
    });
    page.test('天数推到 30，公式一', () => {
      pushTo(13);
      expect('family', 2, '13 列');
      pushTo(30);
      expect('back', 2, '都不剩');
      pass(20);
      touch();
      expect('back', 3, '一块占一半');
      page.check(Math.abs(total(30) - 90) < 1e-9, '和不是 90');
      pass(2);
      expect('hem', 3, '90 尺');
    });
    page.test('拉平再松手，公式二', () => {
      gesture(tug, [[8.2, yOf(1)], [8.2, yOf(3)]]);
      expect('hem', 3, '越来越少');
      gesture(tug, [[8.2, yOf(3)], [8.2, yOf(5.6)], [8.2, yOf(5.02)]]);
      pass(1.2);
      expect('steps', 3, '一座台阶');
      page.check(S.an === AN && Math.abs(((30 * 29) / 2) * D - 60) < 1e-9, '台阶不是 60 尺');
      pass(20);
      touch();
      expect('level', 4, '这 3 尺是什么');
    });
    page.test(
      '铜尺推到 3 尺，铺平写答',
      () => {
        gesture(rule, [[0, yOf(5)], [0, yOf(4)]]);
        expect('level', 4, '不够补');
        gesture(rule, [[0, yOf(4)], [0, yOf(2)]]);
        expect('level', 4, '补完还有多');
        gesture(rule, [[0, yOf(2)], [0, yOf(3.05)]]);
        page.check(Math.abs(over(3, 30) - under(3, 30)) < 1e-9, '长出和短缺不等');
        pass(2.6);
        expect('close', 5, '平均数');
        pass(20);
        touch();
        page.check(page.done && page.rowCount() === 6, '没有写答');
        pass(4.5);
        page.check(S.whole && twin.y === 0 && twin.dim === 1, '借来的一块没有合上来');
      },
      3,
    );
    page.test('板书回看和重来', () => {
      ui.go(1);
      const want = [
        () => S.step === 'few' && S.n === 30 && !b.on,
        () => ['again', 'borrow'].includes(S.step) && S.pairs === 3 && Math.abs(pos[S.n - 1].a - PI) < 1e-9,
        () => S.step === 'back' && S.joined && b.on && b.phi === PI && b.lift === 0,
        () => S.step === 'steps' && S.bricks && S.an === AN && !b.on,
        () => S.levelled && !S.whole && b.piece && b.phi === PI,
        () => S.step === 'done' && S.levelled && S.whole && twin.y === 0 && m.C.top.visible,
      ];
      const rows = ui.controls.querySelectorAll('.ac-row');
      page.check(rows.length === 6, '板书不是六条');
      rows.forEach((r, k) => {
        r.click();
        draw();
        page.check(want[k](), '回看的画面不对 ' + k + ' ' + S.step);
      });
      page.check(page.reviewing && !current(), '回看时还在提示');
      page.reset();
      expect('few', 1, '一共织了几尺');
      page.check(!b.on && !S.whole && !S.pairs && S.n === 30, '没有回到开场');
    });

    // A computer that cannot keep up gets plainer texture filtering; nothing on the cloth changes.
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

    const holder = new T.Group();
    group.scale.setScalar(0.0162);
    group.position.z = -0.075; // stood back, so the open pages show in front of it
    holder.add(group);
    return {
      group: holder,
      card: false,
      place: 'spread',
      scale: 1,
      size: { w: 0.32, h: 0.2, d: 0.2 },
      view: { elev: (LEAN * 180) / PI, azim: 0, frameMargin: 1.28 },
      pointer,
      mount(u) {
        ui = u;
        stage = window.__lb.stage;
        wasCalm = stage.calm;
        stage.calm = true;
        stage.rig.parallax.set(0, 0);
        ui.controls.closest('.p-step')?.classList.add('dc-lesson');
        last = performance.now();
        leaveMath = mathOwn(holder);
        page.mount(u);
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        pace(now - last);
        advance(Math.min(0.25, (now - last) / 1000));
        last = now;
        envTick();
        page.update();
        cue.update(S.step + S.pairs);
        draw();
        m.frame(t);
      },
      dispose() {
        leaveMath?.();
        stage.calm = wasCalm;
        page.dispose();
        api.dispose();
        cue.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.face }), m, b, twin, pass, pushTo, carry, arc, isLite: () => lite, items: { shut, take, turn, tug, rule } },
    };
  },
};
