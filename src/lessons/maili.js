// 数学 选择性必修第二册 4.3.2 等比数列的前 n 项和公式（课本第 34–35 页）。
//
// 场景：国王的棋盘。麦袋沿第一排拖过去，倒出 1、2、4……64 颗。
//   一、倒麦子；二、整排翻一倍，多出上面一排（2S）；三、上面那排往右挪一格，每格上下一样多，往下一压，一样的全消掉，
//   只剩 1 和 128；四、换成 a₁ 和 q，自己再挪、再压一次，得公式；五、q = 1；六、倒到第 64 格，答国王的问题。
// 每一步只有一件东西能拖：它发亮，旁边有箭头；没拖到位就停在那儿，接着拖。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';
import { sfx } from './kit/audio.js';
import { makeBoard, cellX, FRONT, N } from './kit/qipan.js';

const clamp = T.MathUtils.clamp, smooth = (t) => t * t * (3 - 2 * t);
const dir = [0, Math.sin(1.06), Math.cos(1.06)];
const opening = '国王答应：棋盘第 1 格放 1 颗麦粒，每格是前一格的 2 倍，放到第 64 格。他兑现得了吗？';
const answer = '答：国王兑现不了。一共 2⁶⁴ − 1 颗，约是 2016—2017 年度世界小麦产量的 981 倍。';
const HOME = [-5.05, 0.5]; // the sack, beside the first square
// The panel's type has no small letters of its own: real sub- and superscripts there.
const tiny = (t) => t
  .replace(/[₀-₉ₙ]+/g, (m) => '<sub>' + [...m].map((c) => (c === 'ₙ' ? 'n' : c.charCodeAt(0) - 0x2080)).join('') + '</sub>')
  .replace(/[⁰¹²³⁴-⁹ⁿ]+/g, (m) => '<sup>' + [...m].map((c) => ({ '⁰': 0, '¹': 1, '²': 2, '³': 3, 'ⁿ': 'n' })[c] ?? c.charCodeAt(0) - 0x2070).join('') + '</sup>');
const LOW = ['a₁', 'a₁q', 'a₁q²', '…', '…', 'a₁qⁿ⁻²', 'a₁qⁿ⁻¹'], HIGH = ['a₁q', 'a₁q²', '…', '…', 'a₁qⁿ⁻²', 'a₁qⁿ⁻¹', 'a₁qⁿ'];
const big = (v) => (v < 1e5 ? String(Math.round(v)) : v.toExponential(2).replace(/(\d\.\d+)e\+(\d+)/, (_, m, e) => m + ' × 10' + [...e].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')));

export default {
  id: 'maili',
  fig: '问题 国际象棋的麦粒',
  title: '等比数列的前 n 项和公式',
  flow: 'explore',
  ask: opening,
  need: '先把第一排倒满，再想怎么一下子求和。',
  conclusion: {
    page: 39,
    rect: [64, 50, 540, 312],
    crops: [
      { page: 38, rect: [52, 402, 532, 674] },
      { page: 39, rect: [64, 50, 540, 312] },
      { page: 39, rect: [62, 328, 545, 476] },
    ],
    quote: '①②两式的右边有很多相同的项，用①的两边分别减去②的两边，就可以消去这些相同的项……当 q≠1 时，我们就得到了等比数列的前n项和公式。',
    why: tiny('把 Sₙ 的每一项都乘公比 q，得到的还是这一串数，只是整个往后错了一项。上下一减，中间的全消掉，只剩头上的 a₁ 和多出来的 a₁qⁿ：Sₙ − qSₙ = a₁ − a₁qⁿ，即 (1 − q)Sₙ = a₁(1 − qⁿ)。q ≠ 1 时两边才能除以 1 − q；q = 1 时每一项都是 a₁，和是 na₁。<br><br>国王的棋盘：a₁ = 1，q = 2，n = 64，S₆₄ = 2⁶⁴ − 1，超过 1.84 × 10¹⁹。1000 颗麦粒约 40 g，总质量超过 7000 亿吨，约是 2016—2017 年度世界小麦产量（约 7.5 亿吨）的 981 倍。'),
    src: '人教A版选择性必修第二册，第34至35页。前 7 格的麦粒是按颗数画的；最后埋住棋盘的麦堆只是示意，不按真实大小。',
  },
  create({ aim, camera }) {
    let leave = null, dirty = true, moves = [], spill = 0;
    const group = new T.Group(), m = makeBoard(group);
    const strip = inkStrip({ parent: m.ground, position: new T.Vector3(0, (FRONT.y0 + FRONT.y1) / 2 - 0.02, 0.262), width: 8.8, ink: '#ffe0a0', soft: '#f6ead4', halo: 'rgba(30,14,4,.7)', italic: /[Saqn]/ });
    // sx, sy: the sack · f: how much of the first row is poured (0…7) · up: how far the second row is pulled out · dbl: doubled ·
    // rx, ry: where the second row lies (one square to the right, one rank up) · gone: the equal piles leaving · one: q = 1 · k: the last square
    const fresh = () => ({ step: 'pour', f: 0, sx: HOME[0], sy: HOME[1], up: 0, dbl: 0, rx: 0, ry: 1, gone: 0, letters: false, one: 0, k: 8, heap: 0 });
    const S = fresh();
    const now = () => performance.now();
    const move = (ms, fn, end) => {
      const x = { t0: now(), ms, fn, end };
      moves.push(x);
      return x;
    };
    const busy = () => moves.some((x) => !x.free);

    const say = (...a) => page.say(...a), arrow = m.arrow();
    const count = m.word(m.ground, { size: 0.62, wide: 7.4, color: '#fff3cf', order: 30 });
    const low = m.low, high = m.high;
    const RIM = -4.33;
    low.tag.position.set(RIM, 0.5, 0.36);
    high.tag.position.set(RIM, 0.5, 0.36);

    function place() {
      const st = S.step, t = now();
      // ---- the first row ----
      const every = S.one >= 0.5;
      const equal = (k) => S.gone && k > 0; // the piles above and below that are the same
      low.piles(Array.from({ length: N }, (_, k) => ({ n: every ? 8 : 2 ** k, in: S.heap > 0.75 ? 0 : clamp(S.f - k, 0, 1), out: equal(k) && !every ? S.gone : 0 })));
      low.flat.opacity = S.f >= N && !S.heap ? 0.95 : 0;
      low.numbers.forEach((w, k) => {
        w.visible = S.f >= k + 0.6 && !S.heap;
        w.say(every ? 'a₁' : S.letters ? LOW[k] : String(2 ** k));
        w.material.opacity = equal(k) && !every ? 1 - S.gone : 1;
      });
      low.tag.visible = S.f >= N && !S.heap && !S.gone;
      low.tag.say(S.letters || every ? 'Sₙ' : 'S₇');
      // ---- the second row: a copy with every pile doubled ----
      const on = S.up > 0.02 && !S.heap;
      high.g.visible = on;
      if (on) {
        high.g.position.set(S.rx, S.up * S.ry, 0.0);
        high.piles(Array.from({ length: N }, (_, k) => ({ n: every ? 8 : 2 ** k * (S.dbl >= 0.5 ? 2 : 1), in: S.dbl > 0 && S.dbl < 1 ? 0.55 + 0.45 * Math.abs(2 * S.dbl - 1) : 1, out: S.gone && (k < N - 1 || every) ? S.gone : 0 })));
        high.numbers.forEach((w, k) => {
          w.say(every ? 'a₁' : S.letters ? HIGH[k] : String(2 ** k * (S.dbl >= 0.5 ? 2 : 1)));
          w.material.opacity = S.gone && k < N - 1 ? 1 - S.gone : 1;
        });
        high.flat.opacity = 0.95;
        high.tag.visible = S.up >= 1 && S.dbl >= 0.5 && S.ry > 0.6;
        high.tag.position.x = RIM - S.rx;
        high.tag.say(S.letters || every ? 'qSₙ' : '2S₇');
      }
      const fit = S.rx >= 1 && !S.gone && on && S.ry > 0;
      const glow = fit ? 0.2 + 0.1 * Math.sin(t / 190) : 0;
      low.wash.material.opacity = glow;
      high.wash.material.opacity = glow;
      // ---- the sack, and what it holds back or pours ----
      const king = st === 'king' || S.heap > 0, sy = king ? HOME[1] + 7 * clamp((S.k - 8) / 56, 0, 1) : S.sy;
      const tip = king ? 1 : clamp((S.sx - HOME[0]) / 0.8, 0, 1); // it tips over as it comes above the board
      m.bag.g.position.set(S.sx, sy + 0.1, 1.62 + (king ? 1.2 * S.heap : 0));
      m.bag.body.rotation.set(-0.5, 0.5 + 0.45 * tip, 0);
      m.heap.set(S.heap);
      count.visible = king && S.k > 8.01;
      if (count.visible) {
        const k = Math.round(S.k);
        count.position.set(0, 0.75, 1.7);
        count.say(k >= 64 ? '2⁶⁴ − 1 颗，超过 1.84 × 10¹⁹' : `第 ${k} 格：${big(2 ** (k - 1))} 颗`);
      }
      m.tile.visible = st === 'one';
      // ---- which way to go ----
      const pulse = 0.12 * Math.sin(t / 230), rest = !busy() && !page.reviewing;
      arrow.visible = rest && ['pour', 'copy', 'shift', 'press', 'king'].includes(st);
      arrow.rotation.z = st === 'copy' || st === 'king' ? Math.PI / 2 : st === 'press' ? -Math.PI / 2 : 0;
      if (st === 'pour') arrow.position.set(Math.min(S.sx + 1.5, 3.3) + pulse, 0.5, 0.6);
      if (st === 'copy') arrow.position.set(-0.5, 1.45 + pulse + S.up * 0.7, 1.4);
      if (st === 'shift') arrow.position.set(3.75 + pulse, 1.5, 0.9);
      if (st === 'press') arrow.position.set(0.5, 2.45 - pulse, 1.4);
      if (st === 'king') arrow.position.set(HOME[0] + 0.1, Math.min(sy + 1.9, 8.2) + pulse, 1.7);
    }

    const page = mathPage({
      question: opening,
      sentence: strip,
      leash: 0.16,
      snapshot: () => JSON.parse(JSON.stringify({ ...S, step: 'look', sx: HOME[0], sy: HOME[1], dbl: S.up ? 1 : 0 })),
      restore(s) {
        moves = [];
        Object.assign(S, s);
        dirty = true;
      },
      onReset() {
        moves = [];
        Object.assign(S, fresh());
        dirty = true;
        say('每格翻一倍，倒满 64 格，国王给得起吗？', '先倒 7 格：按住麦袋，沿第一排往右拖');
      },
    });
    const { note, held, check, test } = page;

    // ---- 一、倒麦子 ----
    let grab = [0, 0], rang = 0;
    const pour = held({
      obj: m.bag.g,
      plane: 'xy',
      offset: 0.9,
      enabled: () => S.step === 'pour' || S.step === 'king',
      hint: () => (S.step === 'king' ? '按住麦袋，往上拖到第 64 格' : '按住麦袋，沿第一排往右拖'),
      onStart(p) {
        page.resume();
        if (p) grab = [p.x - S.sx, p.y - (S.step === 'king' ? (S.k - 8) / 8 : S.sy)];
        rang = Math.floor(S.f);
      },
      onDrag(p) {
        if (S.step === 'king') {
          S.k = clamp(8 + (p.y - grab[1]) * 8, S.k, 64);
          S.heap = clamp((S.k - 8) / 56, 0, 1);
          spill = now();
          if (S.k > 63.2) buried();
        } else if (S.step === 'pour') {
          // The sack goes where the hand goes, and keeps to the first row; what has been poured stays.
          S.sx = clamp(p.x - grab[0], HOME[0] - 0.3, cellX(N));
          S.sy = HOME[1] + clamp((p.y - grab[1] - HOME[1]) * 0.3, -0.35, 0.5);
          const to = clamp(S.sx - cellX(1) + 1, 0, N);
          if (to > S.f) {
            S.f = to;
            spill = now();
          }
          while (rang < Math.floor(S.f + 0.4) && rang < N) sfx.clink({ freq: 640 + 70 * rang++, gain: 0.045 });
          if (S.f > N - 0.06) poured();
        }
        dirty = true;
      },
      onEnd() {
        if (S.step === 'pour') {
          const y = S.sy;
          move(200, (k) => (S.sy = y + (HOME[1] - y) * smooth(k))).free = true;
          const k = Math.min(6, Math.round(S.f));
          say(k ? `第 ${k} 格 ${2 ** (k - 1)} 颗，每格是前一格的 2 倍。` : '麦袋还没到第 1 格。', '按住麦袋，接着往右拖，拖到第 7 格');
        }
        if (S.step === 'king') say(S.k < 9 ? '还没倒。' : `到第 ${Math.round(S.k)} 格了，还没倒完。`, '按住麦袋，接着往上拖，拖到第 64 格');
      },
    });
    function poured() {
      S.f = N;
      S.step = 'copy';
      sfx.ding(880, { gain: 0.05 });
      // The empty hand: the sack goes back to its place by itself.
      const x = S.sx, y = S.sy;
      page.later(260, () => (move(620, (k) => {
        const e = smooth(k);
        S.sx = x + (HOME[0] - x) * e;
        S.sy = y + (HOME[1] - y) * e + 1.1 * Math.sin(Math.PI * e);
      }).free = true));
      note('s', '前 7 项的和', 'S₇ = 1 + 2 + 2² + … + 2⁶。①');
      say('1、2、4……64，怎么一下子求和？', '整排都乘 2 看看：按住这一排，往上拉');
    }
    // ---- 二、整排乘 2 ----
    const copy = held({
      obj: low.pick,
      cueTarget: low.wash,
      plane: 'xy',
      offset: 0.4,
      enabled: () => S.step === 'copy',
      hint: '按住这一排，往上拉',
      onStart(p) {
        page.resume();
        if (p) grab = [0, p.y - S.up];
      },
      onDrag(p) {
        if (S.step !== 'copy') return;
        S.up = clamp(p.y - grab[1], 0, 1);
        if (S.up > 0.86) pulled();
        dirty = true;
      },
      onEnd() {
        if (S.step === 'copy') say('只拉出来一点。', '按住这一排，接着往上拉，拉到第二排');
      },
    });
    function pulled() {
      S.up = 1;
      S.step = 'shift';
      sfx.clink({ freq: 760, gain: 0.05 });
      move(620, (k) => (S.dbl = k), () => {
        S.dbl = 1;
        sfx.ding(988, { gain: 0.05 });
      });
      note('s2', '前 7 项的和', '每一项都乘 2：2S₇ = 2 + 2² + … + 2⁶ + 2⁷。②');
      say('上面每堆都是下面的 2 倍：这排是 2S₇。', '上下有没有一样多的？把上面这排往右挪一格');
    }
    // ---- 三、错开一格，往下压 ----
    let from = [0, 1];
    const slide = held({
      obj: high.pick,
      cueTarget: high.wash,
      plane: 'xy',
      offset: 0.4,
      enabled: () => ['shift', 'press'].includes(S.step),
      hint: () => (S.step === 'press' ? '对齐了：往下压' : '按住上面这排，往右挪一格'),
      onStart(p) {
        page.resume();
        if (p) grab = [p.x, p.y];
        from = [S.rx, S.ry];
      },
      onDrag(p) {
        if (!['shift', 'press'].includes(S.step)) return;
        if (busy()) return void ((grab = [p.x, p.y]), (from = [S.rx, S.ry])); // pressed a moment early: it goes on from here
        let x = clamp(from[0] + p.x - grab[0], 0, 1);
        if (x > 0.86) x = 1;
        if (S.ry < 0.95) x = S.rx; // once it is on its way down it no longer slides
        S.rx = x;
        // Out of step it sinks only a little: the piles below are in the way.
        S.ry = clamp(from[1] + p.y - grab[1], S.rx === 1 ? 0 : 0.78, 1);
        if (S.rx === 1 && S.step === 'shift') {
          page.caught(true, 900);
          S.step = 'press';
          from = [1, 1];
          grab = [p.x, p.y];
          say(S.letters ? '错开一项，中间每一项上下都一样。' : '错开一格，上下就一样多了：2 对 2，4 对 4……', '一样的可以抵消：把上面这排往下压');
        }
        if (S.rx === 1 && S.ry < 0.4) cancel();
        dirty = true;
      },
      onEnd() {
        if (S.step === 'shift') {
          const low1 = S.ry < 0.95;
          S.ry = 1;
          say(low1 ? '压不下去：没对齐，上下两堆不一样多。' : '还没对上。', '按住上面这排，往右挪满一格');
        } else if (S.step === 'press' && S.ry < 1 && !busy()) {
          if (S.ry < 0.9) say('还没压到底。', '按住上面这排，一直往下压');
          S.ry = 1;
        }
        dirty = true;
      },
    });
    function cancel() {
      S.step = 'wait';
      const y = S.ry, was = S.letters;
      move(240, (k) => (S.ry = y * (1 - smooth(k))), () => {
        S.ry = 0;
        [523, 587, 659, 784, 880, 1047].forEach((f, i) => page.later(i * 70, () => sfx.clink({ freq: f, gain: 0.045 })));
        move(900, (k) => (S.gone = Math.max(0.001, k)), () => {
          S.gone = 1;
          sfx.ding(1318, { gain: 0.06, decay: 1.4 });
          if (was) {
            note('minus', '公式', '①减②，相同的项全消去：Sₙ − qSₙ = a₁ − a₁qⁿ，即 (1 − q)Sₙ = a₁(1 − qⁿ)。');
            note('f1', '公式', '当 q ≠ 1 时，Sₙ = {a₁(1 − qⁿ)|1 − q}。因为 aₙ = a₁qⁿ⁻¹，还可以写成 Sₙ = {a₁ − aₙq|1 − q}。');
            S.step = 'one';
            say('中间全消了：(1 − q)Sₙ = a₁(1 − qⁿ)。', '两边除以 1 − q，就是公式。可 q = 1 呢？点一下木牌');
          } else {
            note('d', '前 7 项的和', '①减②，相同的项全消去：S₇ − 2S₇ = 1 − 2⁷，所以 S₇ = 2⁷ − 1 = 127。');
            S.step = 'letters';
            say('只剩 1 和 128：S₇ = 128 − 1 = 127。', '别的等比数列也行吗？点一下棋盘，换成 a₁ 和 q');
          }
          dirty = true;
        });
      });
      dirty = true;
    }
    // ---- 四、换成字母 ----
    function letters() {
      page.resume();
      S.step = 'wait';
      sfx.clink({ freq: 700, gain: 0.05 });
      Object.assign(S, { letters: true, rx: 0, ry: 1, gone: 0 });
      note('g', '前 n 项的和', 'Sₙ = a₁ + a₁q + a₁q² + … + a₁qⁿ⁻¹。①　两边都乘 q：qSₙ = a₁q + a₁q² + … + a₁qⁿ⁻¹ + a₁qⁿ。②');
      move(700, (k) => (S.gone = 1 - k), () => {
        S.gone = 0;
        S.step = 'shift';
        dirty = true;
      });
      say('下面是 Sₙ，上面每项乘了 q，是 qSₙ。', '再来一次：把上面这排往右挪一格，再往下压');
    }
    // ---- 五、q = 1 ----
    function ones() {
      page.resume();
      S.step = 'wait';
      sfx.clink({ freq: 620, gain: 0.05 });
      Object.assign(S, { rx: 0, ry: 1 });
      move(600, (k) => {
        S.gone = 1 - k;
        S.one = 1;
      }, () => {
        S.gone = 0;
        S.step = 'same';
        dirty = true;
      });
      say('q = 1：两排一模一样，相减是 0 = 0。', '每项都是 a₁，n 项的和是多少？想好了，点一下棋盘');
      dirty = true;
    }
    function same() {
      page.resume();
      S.step = 'wait';
      sfx.ding(880, { gain: 0.05 });
      note('one', '公式', '当 q = 1 时，每一项都是 a₁，所以 Sₙ = na₁。');
      say('q = 1 时，Sₙ = na₁。公式齐了。', '回到国王那盘棋：按住麦袋往上拖，倒满 64 格');
      move(500, (k) => (S.up = 1 - smooth(k)), () => {
        Object.assign(S, { step: 'king', up: 0, dbl: 0, one: 0, letters: false, k: 8 });
        dirty = true;
      });
      dirty = true;
    }
    // ---- 六、64 格 ----
    function buried() {
      S.step = 'end';
      S.k = 64;
      S.heap = 1;
      sfx.whoosh?.({ dur: 0.9, freq: 900, gain: 0.05 });
      [523, 659, 784, 1047].forEach((f, i) => page.later(200 + i * 90, () => sfx.ding(f, { gain: 0.05, decay: 1.5 })));
      note('s64', '回到问题', 'a₁ = 1，q = 2，n = 64：S₆₄ = {1 × (1 − 2⁶⁴)|1 − 2} = 2⁶⁴ − 1，超过 1.84 × 10¹⁹。');
      note('ton', '回到问题', '1000 颗麦粒约 40 g，这些麦粒超过 7000 亿吨。2016—2017 年度世界小麦产量约 7.5 亿吨，相差约 981 倍。');
      page.finish(answer);
    }

    const boardPick = new T.Mesh(new T.PlaneGeometry(8.6, 8.4), new T.MeshBasicMaterial({ visible: false }));
    boardPick.position.set(0, 4, 0.5);
    boardPick.userData.pick = boardPick.userData.noFrame = true;
    m.ground.add(boardPick);
    const taps = [
      { obj: m.tilePick, cueTarget: m.tile, hint: () => (S.step === 'one' ? '点一下：q = 1' : ''), enabled: () => S.step === 'one', release: true, onTap: ones },
      { obj: boardPick, cueTarget: low.wash, hint: () => (S.step === 'letters' ? '点一下，换成字母' : S.step === 'same' ? '想好了，点一下' : ''), enabled: () => ['letters', 'same'].includes(S.step), release: true, onTap: () => (S.step === 'same' ? same() : letters()) },
    ];
    const drags = [pour, copy, slide];
    const api = draggable(m.ground, drags, { taps, hold: true });
    const cue = mathActionCue(camera, api, api, () => {
      if (page.reviewing || page.done || busy()) return null;
      return { pour: m.bag.g, king: m.bag.g, copy: low.pick, shift: high.pick, press: high.pick, letters: boardPick, same: boardPick, one: m.tilePick }[S.step] || null;
    });

    // ---- QA ----
    const V = (x, y) => new T.Vector3(x, y, 0.5);
    const go = (d, pts) => {
      check(d.enabled(), '这一步还不能拖');
      d.onStart(V(...pts[0]));
      for (const p of pts.slice(1)) d.onDrag(V(...p));
      d.onEnd(true);
    };
    test('倒一半松手，接着倒满', () => {
      go(pour, [[HOME[0], 0.5], [-3, 0.5], [-1.4, 0.5]]);
      check(S.step === 'pour' && S.f > 1 && S.f < 5, '没停在半路 ' + S.f);
      go(pour, [[S.sx, 0.5], [1, 0.5], [3, 0.5]]);
      check(S.step === 'copy' && page.has('s'), '没倒满');
    }, 0.6);
    test('整排乘 2', () => {
      go(copy, [[0, 0.5], [0, 0.9]]);
      check(S.step === 'copy', '拉一点就算');
      go(copy, [[0, 0.5], [0, 1.0], [0, 1.6]]);
      check(S.step === 'shift' && page.has('s2'), '没拉出来');
    }, 1.2);
    test('没对齐压不下去；对齐了抵消', () => {
      go(slide, [[0, 1.5], [0, 0.9]]);
      check(S.step === 'shift' && S.ry === 1, '没对齐也压下去了');
      go(slide, [[0, 1.5], [0.6, 1.5], [1.1, 1.5]]);
      check(S.step === 'press' && S.rx === 1, '没对齐');
      go(slide, [[0, 1.5], [0, 1.1], [0, 0.6]]);
    }, 1.8);
    test('换成字母，再来一次', () => {
      check(page.has('d') && S.step === 'letters', '没得 127');
      letters();
    }, 1.2);
    test('字母排：挪、压', () => {
      go(slide, [[0, 1.5], [1.2, 1.5], [1.2, 0.7]]);
    }, 1.8);
    test('q = 1', () => {
      check(page.has('f1') && S.step === 'one', '公式没出来');
      ones();
    }, 1.2);
    test('na₁', () => {
      check(S.step === 'same' && !page.has('one'), 'na₁ 没等学生 ' + S.step);
      same();
    }, 1.2);
    test('倒到第 64 格', () => {
      check(S.step === 'king' && page.has('one'), '没回到棋盘 ' + S.step);
      go(pour, [[HOME[0], 0.5], [HOME[0], 4], [HOME[0], 8]]);
      check(page.done && page.has('answer'), '没答完');
    }, 1);
    test('回看与重来', () => {
      document.querySelectorAll('.ac-row')[2]?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'pour' && page.rowCount() === 1, '重来没有清空');
    });

    const P = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), O = new T.Vector3(1, 1, 1), M4 = new T.Matrix4();
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.27, d: 0.27, h: 0.05 },
      view: { elev: 61, azim: 0, lookY: 0.3, frameMargin: 1.05, portraitBottomInset: 40 },
      pointer: cue.pointer,
      mount(u) {
        leave = mathOwn(group);
        page.mount(u);
        page.later(700, () => {
          if (!window.__lb?.stage?.viewChanged) aim(dir);
        });
      },
      update() {
        const t = now();
        if (moves.length) {
          for (const x of moves.slice()) {
            const k = clamp((t - x.t0) / x.ms, 0, 1);
            x.fn(k);
            if (k >= 1) {
              moves.splice(moves.indexOf(x), 1);
              x.end?.();
            }
          }
          dirty = true;
        }
        // Grains run out of the sack's mouth for a moment after each move of the hand.
        const run = clamp(1 - (t - spill) / 420, 0, 1), g = m.bag.g.position;
        m.stream.count = m.bag.g.visible && run > 0 ? 26 : 0;
        for (let i = 0; i < m.stream.count; i++) {
          const a = (t / 420 + i / 26) % 1;
          P.set(g.x + 0.12 + 0.3 * a + 0.09 * Math.sin(i * 7), g.y - 0.08 + 0.1 * Math.cos(i * 5), g.z - 0.1 - (g.z - 0.45) * a * a);
          m.stream.setMatrixAt(i, M4.compose(P, Q.setFromEuler(E.set(i, a * 6, i * 2)), O));
        }
        if (m.stream.count) m.stream.instanceMatrix.needsUpdate = true;
        // The arrow breathes and matching squares glow, so the picture is refreshed while something waits.
        if (dirty || (!page.done && !page.reviewing)) {
          dirty = false;
          place();
        }
        page.update();
        cue.update(S.step);
      },
      dispose() {
        leave?.();
        page.dispose();
        cue.dispose();
        api.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.ground, drags }) },
    };
  },
};
