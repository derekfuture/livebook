// 选择性必修第三册 7.5“正态分布”：课本的食盐抽检。
// The student weighs the textbook's 100 bags, reads the area of a column as a frequency, sees that another 100 bags
// come out differently, takes ten thousand, narrows the slots, fits the bell curve (μ, then σ), reads the pass rate as
// an area, and at the end makes the machine precise enough for ±3σ to fit between the two lines.
import * as T from 'three';
import { boardRoot, mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeScene, observations, density, within, UX, UY, R, BINS } from './kit/zhengtaiScene.js';
import './kit/yuxian.css';

const clamp = T.MathUtils.clamp,
  lerp = T.MathUtils.lerp,
  smooth = (t) => T.MathUtils.smoothstep(t, 0, 1);
const EL = 0.36;
const dir = [0, Math.sin(EL), Math.cos(EL)];
const LIMIT = 4; // g
const SHARP = LIMIT / 3; // the σ whose ±3σ just fits between the lines
const FINEST = 0.25;
const values = observations();
const mean = values.reduce((a, b) => a + b, 0) / values.length,
  spread = Math.sqrt(values.reduce((a, x) => a + (x - mean) ** 2, 0) / (values.length - 1));
const num = (x, d = 1) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
const signed = (x) => (x > 0 ? '+' : '') + num(x);
const pct = (k) => (100 * within(k)).toFixed(2) + '%';
const slot = (x) => Math.floor((x + 6) / 2); // the six slots of the textbook's diagram
const sets = [0, 1].map((s) => {
  const v = values.slice(s * 100, s * 100 + 100),
    seen = Array(6).fill(0);
  // Each bag's slot, and how many lie under it.
  const at = v.map((x) => [slot(x), seen[slot(x)]++]);
  return { v, at, counts: seen, pass: v.filter((x) => Math.abs(x) <= LIMIT).length };
});
const opening = '每袋盐标准 400 g，误差不超过 4 g 算合格。这条线包出来的盐，合格率大约是多少？';
const answer = '假设误差服从 N(0, 2²)，合格率大约是 95.45%。<br>机器准到 σ ≈ 1.33（4 ÷ 3），±3σ 落在红线上，才到 99.73%。';
const times = (k) => (Math.abs(k - Math.round(k)) < 1e-6 ? (Math.round(k) === 1 ? '' : Math.round(k)) : num(k, 2)) + 'σ';

export default {
  id: 'zhengtai',
  fig: '食盐抽检',
  title: '正态分布',
  flow: 'explore',
  ask: opening,
  need: '误差 X = 实际质量 − 400，单位是 g。前 100 袋是课本上的数据，后面的由电脑按正态分布模型模拟。',
  conclusion: {
    page: 88,
    rect: [54, 50, 536, 99],
    crops: [
      { page: 87, rect: [65, 631, 545, 772] },
      { page: 88, rect: [54, 50, 536, 99] },
      { page: 88, rect: [52, 326, 379, 574] },
      { page: 89, rect: [88, 232, 415, 333] },
      { page: 90, rect: [54, 521, 536, 754] },
    ],
    quote:
      '随着样本数据量越来越大，让分组越来越多，组距越来越小，由频率的稳定性可知，频率分布直方图的轮廓就越来越稳定，接近一条光滑的钟形曲线。',
    why: '曲线下面，两条红线之间的面积，就是误差落在 ±4 g 以内的概率。假设这条线的误差服从 N(0, 2²)，±4 正好是 μ ± 2σ，所以合格率约 95.45%。这个百分数只看离 μ 有几个 σ：σ 变小，曲线变瘦，μ ± 3σ 里还是 99.73%，只是 ±3σ 这一段变窄了。',
    src: '人教A版选择性必修第三册，第83至87页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeScene(group);
    m.setGrains(values.slice(200));
    const fresh = () => ({
      step: 'one',
      set: 0,
      landed: 0,
      n: 0, // bags poured as salt; 0 while there are only bags
      w: 2,
      area: false, // the column −2…0 is outlined
      trace: 0, // the outline of the columns' tops
      curve: 0, // how much of the curve is drawn
      mu: -3,
      sigma: 1.4,
      bell: 0,
      k: 0, // the interval μ ± kσ
    });
    const S = fresh();
    let stage, wasCalm, cue;
    let since = 0,
      breath = 0,
      air = [],
      fallen = [], // those of this run that lie in their slots already
      onto = 0,
      fast = false,
      sunk = 0, // the last hundred going down through the floor
      melt = 1, // bags turning into columns
      reading = -1, // the bag on the scale
      belt = 0, // how many pouches the belt has stepped on
      glide = null,
      flashAt = -Infinity,
      passAt = -Infinity;
    const counts = Array.from({ length: 6 }, () => m.label(0.5)),
      tag = m.label(0.54, { color: '#075b51' }),
      muTag = m.label(0.56, { color: '#8a4b06' }),
      sigmaTag = m.label(0.56, { color: '#a02c72' }),
      share = m.label(0.8, { color: '#123f4a', halo: 'rgba(226,246,248,1)' }),
      shareOf = m.label(0.46, { color: '#123f4a', halo: 'rgba(226,246,248,1)' }),
      rate = m.label(innerWidth < 760 ? 0.31 : 0.44, { wide: 7, color: '#075b51' }),
      once = m.label(0.54, { color: '#8a3f05' }),
      ends = [m.label(0.52, { color: '#075b51' }), m.label(0.52, { color: '#075b51' })];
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
        settle(fresh());
        page.say('两条红线是合格线：±4 g。这条线包出来的盐，合格率大约是多少？', '先抽 100 袋称一称。按绿色的启动钮，先称一袋。');
      },
    });
    const { say, note, held, caught } = page;
    const live = (...steps) => !page.done && !page.reviewing && !glide && steps.includes(S.step);
    function settle(state, inHand) {
      if (!inHand) cue?.pointer.up(null, { type: 'pointercancel' });
      cue?.reset();
      glide = null;
      air = [];
      fallen = [];
      onto = 0;
      fast = false;
      sunk = 0;
      melt = 1;
      belt = 0;
      reading = -1;
      flashAt = passAt = -Infinity;
      m.grains.visible = false;
      Object.assign(S, JSON.parse(JSON.stringify(state)));
      place();
    }
    function front() {
      aim(dir);
      if (stage?.viewChanged) stage.resetView();
    }
    function enter(step, big, small) {
      S.step = step;
      since = performance.now();
      front();
      place();
      say(big, small);
    }
    function run(ms, tick, end) {
      glide = { at: performance.now(), ms, tick, end };
    }

    // ---- Drawing the state ----
    const slotX = (j) => (j * 2 - 5) * UX;
    let barsOf = '';
    function columns() {
      const key = S.n + '|' + S.w + '|' + melt;
      if (key === barsOf) return;
      barsOf = key;
      const h = m.uni.h.value;
      h.fill(0);
      for (let i = 0; i < S.n; i++) {
        const j = Math.floor(values[i] / S.w) + BINS / 2;
        if (j >= 0 && j < BINS) h[j]++;
      }
      for (let j = 0; j < BINS; j++) h[j] /= (S.n || 1) * S.w;
      // It starts from the hundred bags in sight; then the first hundred join them.
      if (melt < 1 && S.w === 2) sets[1].counts.forEach((n, j) => (h[BINS / 2 - 3 + j] = lerp(n / 200, h[BINS / 2 - 3 + j], smooth(melt * 2 - 1))));
    }
    // The smooth line through the middles of the columns' tops: nothing but the heights of the ten thousand bags.
    function tops(part) {
      const h = m.uni.h.value,
        at = (j) => (j < 0 || j >= BINS ? 0 : h[j]),
        first = Math.max(0, Math.ceil(BINS / 2 - R / S.w)),
        last = Math.min(BINS, Math.floor(BINS / 2 + R / S.w)) - 1,
        FINE = 6,
        pts = [];
      for (let i = 0; i <= (last - first) * FINE * part; i++) {
        const j = first + Math.floor(i / FINE),
          t = (i % FINE) / FINE,
          [a, b, c, d] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
        pts.push([(j + 0.5 + t - BINS / 2) * S.w, Math.max(0, b + (t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)))) / 2)]);
      }
      return pts;
    }
    function place() {
      const { v, at, counts: full } = sets[S.set];
      const list = [];
      if (!S.n || melt < 0.5)
        for (let i = 0; i < S.landed; i++) {
          const [j, under] = at[i];
          list.push([slotX(j), (under + 0.5) * m.BAG - sunk - (S.n ? 0.3 * smooth(melt * 2) : 0)]);
        }
      m.setBags(list.concat(fallen).filter((b) => b[1] > -2), air);
      m.slots.visible = !S.n;
      m.step(belt, fast);
      const still = !S.n && S.landed === 100 && !sunk;
      counts.forEach((o, j) => {
        o.visible = still;
        o.write(String(full[j]));
        o.position.set(slotX(j), full[j] * m.BAG + 0.34, 0.4);
      });
      const seen = reading < 0 ? S.landed : reading + 1;
      if (S.bell) m.weigh(`N(0, ${num(S.sigma, S.sigma === 2 ? 0 : 2)}²)`, '误差 X 近似服从');
      else m.weigh(S.n ? signed(values[S.n - 1]) + ' g' : seen ? signed(v[Math.min(99, seen - 1)]) + ' g' : '— —');
      m.count(S.n ? Math.round(S.n - 100 * (1 - smooth(melt * 2 - 1))) : S.landed + onto, S.n || S.set ? '电脑模拟' : '课本数据');
      // The first hundred stay as an outline behind the second.
      m.ghost.visible = once.visible = S.set === 1 && !S.n;
      if (m.ghost.visible) {
        const pts = [[-6 * UX, 0, 0.27]];
        sets[0].counts.forEach((n, j) => pts.push([(2 * j - 6) * UX, n * m.BAG, 0.27], [(2 * j - 4) * UX, n * m.BAG, 0.27]));
        m.ghost.path(pts.concat([[6 * UX, 0, 0.27]]));
        once.write('第一次');
        once.position.set(5.6 * UX, innerWidth < 760 ? 1.4 : 1.2, 0.28);
      }

      // The column whose area is asked.
      const top = 0.17 * UY,
        L = -2 * UX,
        z = 0.28;
      m.frame.visible = m.level.visible = tag.visible = S.area && still;
      m.frame.path([[L, 0, z], [L, top, z], [0, top, z], [0, 0, z], [L, 0, z]]);
      m.level.path([[(innerWidth < 760 ? -6 : -6.7) * UX, top, z], [L, top, z]]);
      tag.write('0.17');
      tag.position.set(-4.9 * UX, top + 0.26, z);

      m.uni.show.value = S.n ? clamp(melt * 2, 0, 1) : 0;
      m.uni.pass.value = ['better', 'done'].includes(S.step) && S.bell === 1 ? LIMIT : 99;
      if (S.n) columns();
      Object.assign(m.uni.w, { value: S.w });
      m.uni.mu.value = S.mu;
      m.uni.sigma.value = S.sigma;
      m.uni.bell.value = S.bell;
      m.uni.lit.value = S.k ? 1 : 0;
      // At the end the blue is what passes; how far ±kσ reaches is shown by the bar between the two dots.
      const both = ['better', 'done'].includes(S.step) && S.bell === 1;
      m.uni.span.value = S.k && !both ? S.k * S.sigma : 99;
      m.divider.visible = m.divider.line.visible = S.step === 'refine';
      m.divider.position.set(S.w * UX, 4.3, z);
      m.divider.line.path([[S.w * UX, 0, z], [S.w * UX, 4.3, z]]);

      m.outline.visible = S.trace > 0 && !S.bell;
      if (m.outline.visible) {
        m.outline.path(tops(S.trace).map(([x, y]) => [x * UX, y * UY, z]));
      }
      const drawn = S.curve > 0;
      m.core.visible = drawn;
      m.uni.reach.value = S.curve;
      m.formula.visible = S.curve >= 1;
      m.heights(drawn);
      if (drawn) {
        const pts = [];
        for (let i = 0; i <= 240 * S.curve; i++) {
          const x = -R + (2 * R * i) / 240;
          pts.push([x * UX, density(x, S.mu, S.sigma) * UY, z]);
        }
        m.core.path(pts);
      }
      const { mu, sigma } = S,
        f0 = density(mu, mu, sigma) * UY,
        f1 = density(mu + sigma, mu, sigma) * UY;
      const fit = S.curve >= 1;
      m.mid.visible = fit && !S.k;
      m.mid.path([[mu * UX, 0, z], [mu * UX, f0, z]]);
      m.peak.visible = S.step === 'mu';
      m.peak.position.set(mu * UX, f0, z);
      const slim = ['sigma', 'better'].includes(S.step) || (S.step === 'done' && fit);
      muTag.visible = fit && !S.k;
      muTag.write('μ = ' + (mu ? num(mu) : '0'));
      muTag.position.set(mu * UX, (S.step === 'mu' ? f0 : Math.max(f0, 0.2 * UY)) + 0.5, z);
      m.waist.visible = m.arm.visible = sigmaTag.visible = slim;
      m.waist.position.set((mu + sigma) * UX, f1, z);
      m.arm.path([[mu * UX, f1, z], [(mu + sigma) * UX, f1, z]]);
      sigmaTag.write((sigma === SHARP ? 'σ ≈ ' : 'σ = ') + num(sigma, 2));
      sigmaTag.position.set(4 * UX + (innerWidth < 760 ? 1.2 : 0.98), f1 + 0.28, z);

      share.visible = shareOf.visible = S.k > 0.3;
      const phone = innerWidth < 760,
        // Clear of the two dots while they are still close together.
        up = both ? 0.26 : 0.8 * (1 - T.MathUtils.smoothstep(S.k * sigma, phone ? 1.6 : 1, phone ? 2.8 : 2));
      share.write(pct(both ? LIMIT / sigma : S.k || 1));
      share.position.set(mu * UX, 0.66 + up, z);
      shareOf.write(both ? '合格率' : `μ ± ${times(S.k || 1)}`);
      shareOf.position.set(mu * UX, (phone ? 1.4 : 1.24) + (both && phone ? 0.12 : up), z);
      m.reach.visible = rate.visible = both && S.k > 0;
      m.reach.path([[(mu - S.k * sigma) * UX, 0.3, z], [(mu + S.k * sigma) * UX, 0.3, z]]);
      rate.write(`μ ± ${times(S.k)}：${pct(S.k)}`);
      rate.position.set(6.25 * UX, phone ? 1.6 : 1.42, z);
      m.edges.forEach((g, i) => {
        const x = mu + (i ? 1 : -1) * S.k * sigma,
          y = density(x, mu, sigma) * UY;
        g.visible = m.walls[i].visible = S.k > 0;
        g.position.set(x * UX, 0.3, z);
        m.walls[i].path([[x * UX, 0, z], [x * UX, Math.max(y, 0.3), z]]);
        const whole = [1, 2, 3].find((q) => Math.abs(q - S.k) < 1e-6);
        ends[i].visible = S.k > 0 && !!whole;
        ends[i].write(`μ ${i ? '+' : '−'} ${whole > 1 ? whole : ''}σ`);
        ends[i].position.set(clamp(x * UX + (i ? 1 : -1) * (phone ? 0.95 : 0.62), -6.4 * UX, 6.9 * UX), Math.max(y, 0.3) + (phone ? 0.58 : 0.42), z);
      });
    }

    // ---- What the student starts ----
    // Bags i0…i1 of a set, one after another: each rides from the scale to its error and drops there.
    const DROP = 420;
    function weighing(set, i0, i1, speed, end) {
      const READ = 650, // the first one stands on the scale until it is read
        GAP = 1.12, // from one pouch to the next: they never touch
        batch = i1 > i0;
      const { v } = sets[set],
        many = i1 - i0 + 1;
      // How far behind the scale each one starts: three stand on the belt, the rest come out of the hopper.
      const ways = [],
        lag = (j) => (j < 3 ? j * m.PITCH : 2 * m.PITCH + (j - 2) * GAP);
      for (let i = i0; i <= i1; i++) ways.push(m.way(v[i] * UX));
      const drop = ways.map((w, j) => READ + ((lag(j) + w.length) / speed) * 1000),
        order = drop.map((_, j) => j).sort((a, b) => drop[a] - drop[b]);
      // The pile grows in the order in which they land.
      const high = Array(6).fill(0),
        rank = [];
      for (let i = 0; i < i0; i++) high[slot(v[i])]++;
      for (const j of order) rank[j] = high[slot(v[i0 + j])]++;
      const total = drop[order[order.length - 1]] + DROP;
      let heard = 0;
      run(total, (u) => {
        const now = u * total,
          far = (speed * Math.max(0, now - READ)) / 1000;
        air = [];
        fallen = [];
        reading = i0 - 1;
        for (let j = 0; j < many + (batch ? 3 : 0); j++) {
          let d = far - lag(j);
          if (d < -2 * m.PITCH - 0.01) break;
          if (j >= many) {
            // The next three stop where the belt always stops.
            air.push(ways[0].at(Math.min(d, -(j - many) * m.PITCH)));
            continue;
          }
          if (d > -0.4 && now > 260) reading = i0 + j;
          if (!batch && !far) continue;
          const a = (now - drop[j]) / DROP,
            q = slot(v[i0 + j]),
            y1 = (rank[j] + 0.5) * m.BAG;
          if (a >= 1) {
            fallen.push([slotX(q), y1]);
            continue;
          }
          const [x, y, z] = ways[j].at(Math.min(d, ways[j].length));
          if (a < 0) {
            air.push([x, y, z]);
            continue;
          }
          const X = lerp(x, slotX(q), smooth(a / 0.6)),
            Y = lerp(y, y1, a * a),
            k = smooth((a - 0.62) / 0.38);
          // Neighbours fall one in front of the other; at the end each spreads into a layer.
          if (a < 0.62) air.push([X, Y, lerp(z, 0.3 - 0.3 * (j % 3), smooth(a / 0.3))]);
          else fallen.push([X, Y + (m.POUCH / 2) * (1 - k), lerp(0.68, 1, k), lerp(m.POUCH / 0.0765, 1, k)]);
        }
        onto = fallen.length;
        belt = batch ? far / m.PITCH : clamp((now - READ) / 420, 0, 1);
        fast = batch;
        if (onto > heard) {
          if (!batch || onto % 6 === 0 || onto < 4) sfx.clink({ freq: 420 + 14 * (onto % 9), gain: 0.03 });
          heard = onto;
        }
      }, () => {
        air = [];
        fallen = [];
        belt = onto = 0;
        fast = false;
        reading = -1;
        S.landed = i1 + 1;
        end();
      });
    }
    function push() {
      if (S.step === 'one')
        {
        say('第一袋上秤了。', '看误差是多少，落进哪一格。');
        weighing(0, 0, 0, 7, () => enter('all', '第一袋比 400 g 轻 0.6 g，落进 −2 到 0 这一格。', '按启动钮，把剩下的 99 袋也称完。'));
      }
      else if (S.step === 'all') {
        say('一袋一袋称过去。', '看它们落在哪一格多。');
        weighing(0, 1, 99, 18, () => {
          sfx.ding(660, { gain: 0.06, decay: 1.1 });
          S.step = 'askArea';
          note('hist', '100 袋', '误差有正有负，大致对称地分布在 0 的两侧，小误差比大误差出现得更频繁。', '误差有正有负，在 0 的两侧大致对称，<br>小误差比大误差多。');
          S.area = true;
          enter('askArea', '−2 到 0 这一格有 34 袋，占 0.34。格宽 2，柱高是 0.34 ÷ 2 = 0.17。', '那这根柱子的面积是多少？它有什么意思？想好了，点柱子对一对。');
        });
      } else if (S.step === 'again') {
        S.area = false;
        say('再抽 100 袋。', '看柱子和第一次一样不一样。');
        run(420, (t) => (sunk = 5 * t * t), () => {
          sunk = 0;
          S.set = 1;
          S.landed = 0;
          weighing(1, 0, 99, 18, () => {
          passAt = performance.now();
          enter('pour', `第一次 94 袋合格，这一次 ${sets[1].pass} 袋，柱子的高低也变了。`, '100 袋太少，每次都不一样。按启动钮，一直抽到一万袋。');
          });
        });
      } else if (S.step === 'pour') {
        m.grains.visible = true;
        S.n = 200;
        melt = 0;
        say('越抽越多。看柱子的高低。');
        run(5600, (u) => {
          m.pour.u.value = u;
          belt = u * 12;
          melt = clamp(u * 7, 0, 1);
          S.n = Math.min(values.length, Math.round(200 * (values.length / 200) ** clamp((u - 0.1) / 0.87, 0, 1)));
        }, () => {
          melt = 1;
          belt = 0;
          m.grains.visible = false;
          S.n = values.length;
          sfx.ding(660, { gain: 0.06, decay: 1.1 });
          S.step = 'refine';
          note('steady', '一万袋', '样本越来越大，频率分布直方图的轮廓越来越稳定。（100 袋以后，由电脑按正态分布模拟。）', '抽得越多，柱子越稳。');
          enter('refine', '越抽越多，柱子晃得越来越小，越来越稳定。', '格子还宽，柱顶一级一级的。按住黄色隔板往里推，把格子分细。');
        });
      }
    }
    function areaKnown() {
      sfx.ding(784, { gain: 0.06, decay: 1.2 });
      flashAt = performance.now();
      note('area', '100 袋', '频率分布直方图中每个小矩形的面积表示误差落在相应区间内的频率，所有小矩形的面积之和为 1。', '一根柱子的面积，就是这一格的频率。<br>所有柱子的面积加起来是 1。');
      enter('askPass', '0.17 × 2 = 0.34，正是这 34 袋占的频率。面积就是频率。', '两条红线之间的都合格，一共几袋？数好了，点中间对一对。');
    }
    function passKnown() {
      sfx.ding(784, { gain: 0.06, decay: 1.2 });
      passAt = performance.now();
      enter('again', '16 + 34 + 30 + 14 = 94：这 100 袋里，94 袋合格。', '换 100 袋来称，还会是 94 吗？按启动钮，再抽一次。');
      S.area = false;
      place();
    }
    function traceTops() {
      run(1700, (t) => (S.trace = smooth(t)), () => {
        S.trace = 1;
        S.step = 'traced';
        sfx.ding(660, { gain: 0.06, decay: 1.1 });
        note('bell', '一万袋', '随着样本数据量越来越大，让分组越来越多，组距越来越小，由频率的稳定性可知，频率分布直方图的轮廓就越来越稳定，接近一条光滑的钟形曲线。', '袋数够多，格子又分得细，<br>柱顶就接近一条光滑的钟形曲线。');
        enter('traced', '白线是照着一万袋的柱顶连出来的，像一口钟。', '数学家找到了一种函数，图象就是一口光滑的钟。');
        page.later(500, drawCurve, true);
      });
    }
    function drawCurve() {
      run(1400, (t) => (S.curve = smooth(t)), () => {
        S.curve = 1;
        note('density', '正态曲线', '刻画随机误差分布的函数<br><span style="white-space:nowrap"><i>f</i>(<i>x</i>) = <span class="ac-fr"><span>1</span><span>σ' + boardRoot('2π') + '</span></span> e<sup>−{(x − μ)²|2σ²}</sup>，x ∈ R，</span><br>其中 μ ∈ R，σ > 0 为参数，叫做正态密度函数，它的图象叫做正态密度曲线，简称正态曲线。', '写出钟形曲线的函数，叫正态密度函数；<br>它的图象，叫正态曲线。');
        sfx.ding(784, { gain: 0.06, decay: 1.2 });
        enter('mu', '金线就是这种函数的图象，式子里有两个数要定：μ 和 σ。', '它还没和白线对上。先按住峰顶左右拖，对准白线的正中。');
      });
    }

    // ---- Drags ----
    function back() {
      front();
      if (!page.reviewing) return;
      page.resume();
      // From what is on the screen, not from where the lesson ended: nothing jumps out of the hand.
      settle({ ...S, step: 'done', n: values.length, w: FINEST, trace: 1, curve: 1, bell: 1, k: S.k || 2 }, true);
    }
    let grab = null;
    const divide = held({
      obj: m.divider.pick,
      cueTarget: m.divider.ring,
      plane: 'xy',
      offset: 0.28,
      enabled: () => live('refine'),
      hint: () => (live('refine') ? '按住隔板，往里推' : ''),
      onStart: (p) => (grab = p && { x: p.x, w: S.w }),
      onDrag(p) {
        if (S.step !== 'refine' || glide) return;
        // Up to the smallest slot the last bit of the way goes slower, so that it can be aimed at.
        let w = clamp(grab.w + (p.x - grab.x) / UX, FINEST, 2);
        const stop = [FINEST, 0.5, 1].find((q) => Math.abs(w - q) < (q === 1 ? 0.07 : 0.06) * (q === FINEST ? 1.6 : 1));
        if (caught(stop !== undefined, 620 + 80 / (stop || 1))) w = stop;
        S.w = w;
        say(`每格宽 ${num(w, 2)} g，面积加起来还是 1。`, w === FINEST ? '松开手看看。' : '接着往里推，看柱顶的样子。');
        place();
      },
      onEnd(moved) {
        if (!moved || S.step !== 'refine') return;
        if (S.w > FINEST) return say('柱顶平顺了些，还看得出一级一级的。', '按住隔板，接着往里推，推到推不动。');
        sfx.ding(880, { gain: 0.066, decay: 1.2 });
        S.step = 'draw';
        enter('draw', '格子分得这么细，柱顶快要连成一条线了。', '这条线会像什么？想好了点柱顶，把它描出来。');
      },
    });
    const shift = held({
      obj: m.peak.pick,
      cueTarget: m.peak.ring,
      plane: 'xy',
      offset: 0.28,
      enabled: () => live('mu'),
      hint: () => (live('mu') ? '按住峰顶，左右拖' : ''),
      onStart: (p) => (grab = p && { x: p.x, mu: S.mu }),
      onDrag(p) {
        if (S.step !== 'mu') return;
        let v = clamp(grab.mu + (p.x - grab.x) / UX, -4, 1.5);
        if (caught(Math.abs(v) < 0.2, 780)) v = 0;
        S.mu = v;
        say(v ? '整条曲线跟着平移，样子一点没变。' : '峰顶对准了白线的正中。', v ? '接着拖，对准白线的正中。' : '松开手。');
        place();
      },
      onEnd(moved) {
        if (!moved || S.step !== 'mu') return;
        if (S.mu) return say('峰顶还没对准。', '按住峰顶，拖到白线的正中。');
        sfx.ding(784, { gain: 0.06, decay: 1.2 });
        S.step = 'sigma';
        note('mu', '正态曲线', '参数 σ 取固定值时，正态曲线的位置由 μ 确定，且随着 μ 的变化而沿 x 轴平移。μ 反映了分布的集中位置。曲线是单峰的，关于直线 x = μ 对称；|x| 无限增大时，曲线无限接近 x 轴。', 'μ 定曲线的位置：<br>曲线的峰在 μ，左右对称，向两边越来越贴近 x 轴。');
        enter('sigma', `μ 管位置，对准时 μ ≈ 0。这一万袋的平均数算出来是 ${num(mean, 2)}。`, '曲线太瘦，两边盖不住。按住腰上的粉点往外拖，让它贴住白线。');
      },
    });
    const widen = held({
      obj: m.waist.pick,
      cueTarget: m.waist.ring,
      plane: 'xy',
      offset: 0.28,
      enabled: () => live('sigma', 'better') || (page.done && !glide && m.waist.visible),
      hint: () => (live('sigma') ? '按住粉点，往外拖' : live('better') ? '按住粉点，往里推' : page.done && m.waist.visible ? '拖粉点，变胖变瘦' : ''),
      onStart(p) {
        if (page.done) back();
        grab = p && { x: p.x, sigma: S.sigma };
      },
      onDrag(p) {
        const free = page.done;
        if (!free && !['sigma', 'better'].includes(S.step)) return;
        const goal = S.step === 'sigma' ? 2 : SHARP;
        let v = clamp(grab.sigma + (p.x - grab.x) / UX, goal === 2 ? 1.3 : SHARP, free ? 2.2 : goal === 2 ? 3.2 : 2);
        const stop = (free ? [SHARP, 2] : [goal]).find((q) => Math.abs(v - q) < 0.1);
        if (caught(stop !== undefined, 780)) v = stop;
        S.sigma = v;
        if (free) say(`σ = ${num(v, 2)}，红线之间（合格率）是 ${pct(LIMIT / v)}。`, `μ ± ${times(S.k)} 里总是 ${pct(S.k)}。`);
        else if (goal === 2) say(v === 2 ? '贴住白线了。' : v < 2 ? 'σ 小，曲线又瘦又高。' : 'σ 大，曲线又矮又胖。', v === 2 ? '松开手。' : '下面的面积一直是 1。接着拖，贴住白线。');
        else say(`σ ${v === SHARP ? '≈' : '='} ${num(v, 2)}，红线之间（合格率）是 ${pct(LIMIT / v)}。`, v === SHARP ? '±3σ 正好落在红线上。松开手。' : '±3σ 里还是 99.73%。接着推，把绿点推到红线。');
        place();
      },
      onEnd(moved) {
        if (page.done || !moved) return;
        if (S.step === 'sigma') {
          if (S.sigma !== 2) return say(S.sigma < 2 ? '金线比白线瘦，两边盖不住。' : '金线比白线胖，中间不够高。', '按住粉点再拖，贴住白线。');
          sfx.ding(880, { gain: 0.066, decay: 1.3 });
          flashAt = performance.now();
          note('sigma', '正态曲线', '曲线的峰值是 <span class="ac-fr"><span>1</span><span>σ' + boardRoot('2π') + '</span></span>，曲线与 x 轴之间的面积总为 1。σ 较小时，峰值高，曲线“瘦高”，表示分布比较集中；σ 较大时，峰值低，曲线“矮胖”，表示分布比较分散。', 'σ 越小，曲线越瘦高，误差越集中；<br>σ 越大，曲线越矮胖，误差越分散。');
          note('normal', '正态分布', `若随机变量 X 的概率分布密度函数为 <i>f</i>(<i>x</i>)，则称随机变量 X 服从<b>正态分布</b>，记为 X ～ N(μ, σ²)。参数 μ，σ 可以分别用样本均值和样本标准差来估计。后 9900 袋是电脑照 N(0, 2²) 抽的，一万袋算出来，均值 ${num(mean, 2)}，标准差 ${num(spread, 2)}，估得很准。下面假设误差 X 服从 N(0, 2²)。`, '假设误差 X 服从正态分布 N(0, 2²)。');
          S.step = 'range';
          run(900, (t) => (S.bell = smooth(t)), () => {
            S.bell = 1;
            S.k = 0.35;
            enter('range', `贴住了，σ ≈ 2。这一万袋的标准差算出来是 ${num(spread, 2)}。`, '合格率，是红线之间曲线下的面积。先估一估，再把绿点拉到红线。');
          });
        } else if (S.step === 'better') {
          if (S.sigma !== SHARP) return say(`σ = ${num(S.sigma, 2)}，合格率到了 ${pct(LIMIT / S.sigma)}，±3σ 还超出红线。`, '按住粉点，接着往里推，推到绿点碰上红线。');
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => page.later(150 + i * 170, () => sfx.ding(f, { gain: 0.055, decay: 1.5 })));
          passAt = performance.now();
          S.step = 'done';
          place();
          note('same', '3σ 原则', '假设 X ～ N(μ, σ²)，可以证明：对给定的 k，P(μ − kσ ≤ X ≤ μ + kσ) 是一个只与 k 有关的定值：σ 变了，μ ± 3σ 里还是 99.73%。', 'σ 变了，μ ± 3σ 里的面积不变，<br>还是 99.73%。');
          page.finish(answer);
        }
      },
    });
    const edgeDrags = [0, 1].map((i) =>
      held({
        obj: m.edges[i].pick,
        cueTarget: m.edges[i].ring,
        plane: 'xy',
        offset: 0.28,
        enabled: () => live('range', 'three') || (page.done && !glide && m.edges[i].visible),
        hint: () => (live('range', 'three') ? '按住绿点，往外拉' : page.done && m.edges[i].visible ? '拉绿点，看面积' : ''),
        onStart(p) {
          if (page.done) back();
          grab = p && { x: p.x, k: S.k };
        },
        onDrag(p) {
          if (!page.done && !['range', 'three'].includes(S.step)) return;
          const hi = S.step === 'range' ? 2 : 3;
          let k = clamp(grab.k + ((i ? 1 : -1) * (p.x - grab.x)) / UX / S.sigma, 0.15, hi);
          const stop = [1, 2, 3].find((q) => Math.abs(k - q) < 0.07);
          if (caught(stop !== undefined, 620 + 80 * (stop || 1))) k = stop;
          S.k = k;
          const g = num(k * S.sigma);
          if (page.done) say(`μ ± ${times(k)} 里的面积是 ${pct(k)}。`, 'σ 再怎么变，它都不变。拖粉点试试。');
          else if (S.step === 'range') say(`±${g} g 里的面积是 ${pct(k)}。`, k === 2 ? '到红线了，松开手。' : '接着往外拉，拉到红线。');
          else say(`±${g} g 里的面积是 ${pct(k)}。`, k === 3 ? '松开手。' : '接着往外拉，拉到 ±3σ。');
          place();
        },
        onEnd(moved) {
          if (page.done || !moved) return;
          if (S.step === 'range') {
            if (S.k !== 2) return say(`±${num(S.k * 2)} g 里是 ${pct(S.k)}，还没到红线。`, '按住绿点，接着往外拉。');
            sfx.ding(880, { gain: 0.066, decay: 1.3 });
            passAt = performance.now();
            note('pass', '合格率', '假设 X ～ N(0, 2²)，±4 就是 μ ± 2σ：P(μ − 2σ ≤ X ≤ μ + 2σ) ≈ 0.9545。照这个模型，这条线包出来的盐，合格率大约是 95.45%。', '±4 g 就是 μ ± 2σ：<br>合格率大约是 95.45%。');
            enter('three', '红线之间是 95.45%：这条线包出来的盐，合格率大约就是这么多。', '±4 g 正好是 ±2σ。再往外拉到 ±3σ，外面还剩多少？');
          } else if (S.step === 'three') {
            if (S.k !== 3) return say(`±${num(S.k * 2)} g 里是 ${pct(S.k)}，还没到 ±3σ。`, '按住绿点，接着往外拉，拉到头。');
            sfx.ding(880, { gain: 0.066, decay: 1.3 });
            note('three', '3σ 原则', 'P(μ − σ ≤ X ≤ μ + σ) ≈ 0.6827，P(μ − 2σ ≤ X ≤ μ + 2σ) ≈ 0.9545，P(μ − 3σ ≤ X ≤ μ + 3σ) ≈ 0.9973。在一次试验中，落在 μ ± 3σ 以外的概率大约只有 0.0027，通常认为这种情况几乎不可能发生。在实际应用中，通常认为服从于正态分布 N(μ, σ²) 的随机变量 X 只取 [μ − 3σ, μ + 3σ] 中的值，这在统计学中称为 <b>3σ 原则</b>。', 'μ ± 3σ 里有 99.73%，<br>外面大约只有 0.27%。');
            enter('better', '±3σ 里有 99.73%，外面只剩 0.27%：任抽一袋，几乎不会落到外面。', '想让合格率也到 99.73%，机器要多准？按住粉点往里推，把绿点推到红线。');
          }
        },
      }),
    );
    const tap = (obj, steps, onTap, hint) => ({
      obj,
      release: true,
      enabled: () => live(...steps),
      onTap: () => performance.now() - since > 450 && onTap(),
      hint: () => (live(...steps) ? hint : ''),
      cuePulse(v) {
        breath = v / 0.09;
      },
    });
    const taps = [
      tap(m.carPick, ['one', 'all', 'again', 'pour'], push, '按启动钮'),
      tap(m.colPick, ['askArea'], areaKnown, '点这根柱子，对一对'),
      tap(m.midPick, ['askPass'], passKnown, '点中间，对一对'),
      tap(m.topPick, ['draw'], traceTops, '点柱顶，描出来'),
    ];
    const api = draggable(m.root, [divide, shift, widen, ...edgeDrags], { taps });
    cue = mathActionCue(camera, api, api, () => {
      if (page.done || page.reviewing || glide) return null;
      return {
        one: m.button, all: m.button, again: m.button, pour: m.button, askArea: m.colPick, askPass: m.midPick, draw: m.topPick,
        refine: m.divider.pick, mu: m.peak.pick, sigma: m.waist.pick, better: m.waist.pick, range: m.edges[1].pick, three: m.edges[1].pick,
      }[S.step];
    });

    // ---- QA ----
    const { test, check } = page;
    const land = () => {
      while (glide) {
        const g = glide;
        glide = null;
        g.tick(1);
        place();
        g.end();
        place();
      }
    };
    const touch = (step) => {
      check(S.step === step, '还没轮到点：' + S.step);
      since = -Infinity;
      const t = taps.find((x) => x.enabled());
      check(t, '没有可点的');
      t.onTap();
      land();
    };
    const waits = (step, words) => check(S.step === step && page.saying.includes(words), `${step} 停得不对：${S.step} ${page.saying}`);
    function drag(d, from, to) {
      check(d.enabled(), '这一步还不能拖：' + S.step);
      const at = (x) => new T.Vector3(x * UX, 1, 0);
      d.onStart(at(from));
      d.onDrag(at((from + to) / 2));
      d.onDrag(at(to));
      d.onEnd(true);
      land();
    }
    test('称 100 袋', () => {
      check(sets[0].counts.join() === '3,16,34,30,14,3' && sets[0].pass === 94, '和课本的直方图对不上');
      touch('one');
      waits('all', '轻 0.6 g');
      check(S.landed === 1, '第一袋没落下');
      touch('all');
      waits('askArea', '0.17');
      check(S.landed === 100 && !page.has('area'), '没称完，或先说了面积');
    }, 0.3);
    test('面积是频率，再抽一次', () => {
      touch('askArea');
      waits('askPass', '0.34');
      touch('askPass');
      waits('again', '94 袋合格');
      touch('again');
      waits('pour', '这一次 97 袋');
      touch('pour');
      waits('refine', '稳定');
      check(S.n === values.length, '没倒满一万袋');
    }, 0.3);
    test('把格子分细', () => {
      drag(divide, 2, 1.3);
      waits('refine', '一级一级');
      drag(divide, S.w, 0.2);
      waits('draw', '连成一条线');
      check(!page.has('bell'), '还没描，板书先说了钟形');
      const area = [...m.uni.h.value].reduce((a, b) => a + b, 0) * S.w;
      check(Math.abs(area - 1) < 0.001, '面积不是 1：' + area);
    }, 0.3);
    test('描出曲线，对准 μ，贴住 σ', () => {
      touch('draw');
      waits('traced', '像一口钟');
      check(page.has('bell') && !S.curve, '描完没写钟形，或公式先出来了');
      // The white line passes through the counted heights, not through the formula.
      const line = tops(1),
        off = line.filter((_, i) => i % 6 === 0).map(([x, y]) => Math.abs(y - values.filter((v) => Math.floor(v / FINEST) === Math.floor(x / FINEST)).length / (values.length * FINEST)));
      check(Math.max(...off) < 1e-6, '白线不在柱顶上：' + Math.max(...off));
      page.clearTimers();
      drawCurve();
      land();
      waits('mu', '两个数');
      drag(shift, -3, -1);
      waits('mu', '还没对准');
      drag(shift, -1, -0.1);
      waits('sigma', 'μ ≈ 0');
      drag(widen, 1.4, 2.8);
      waits('sigma', '比白线胖');
      drag(widen, 2.8, 2.05);
      waits('range', 'σ ≈ 2');
      check(S.bell === 1 && !page.has('pass'), '没拉就写了合格率');
    }, 0.4);
    test('拉到红线，再拉到 3σ', () => {
      drag(edgeDrags[1], S.k * 2, 2.04);
      waits('range', '68.27%');
      drag(edgeDrags[0], -2, -3.95);
      waits('three', '95.45%');
      drag(edgeDrags[1], 4, 5.2);
      waits('three', '还没到');
      drag(edgeDrags[1], 5.2, 6.4);
      waits('better', '99.73%');
    }, 0.3);
    test('让机器更准，答完还能玩', () => {
      drag(widen, 2, 1.7);
      waits('better', '还超出红线');
      drag(widen, 1.7, 1.2);
      check(page.done && page.has('answer') && Math.abs(3 * S.sigma - LIMIT) < 1e-9, '没有答完');
      drag(widen, S.sigma, 2.5);
      check(page.saying.includes('99.73%') && page.saying.includes(pct(LIMIT / S.sigma)), '走完后拖不动粉点');
      drag(edgeDrags[0], -6.6, -4.4);
      check(page.saying.includes('95.45%'), '走完后拉不动绿点 ' + page.saying);
    }, 0.5);
    test('回看每一行，拖动中重来', () => {
      const steps = ['one', 'askArea', 'askArea', 'refine', 'traced', 'traced', 'sigma', 'sigma', 'sigma', 'range', 'three', 'done', 'done'];
      [...document.querySelectorAll('.ac-row')].forEach((row, i) => {
        row.click();
        check(page.reviewing && S.step === steps[i], `第 ${i + 1} 行回看不对：${S.step}`);
      });
      document.querySelectorAll('.ac-row')[8].click();
      const was = S.sigma;
      widen.onStart(new T.Vector3(2 * UX, 1, 0));
      check(!page.reviewing && S.sigma === was && S.bell === 1, '回看后一抓就跳');
      widen.onDrag(new T.Vector3(2.1 * UX, 1, 0));
      check(Math.abs(S.sigma - 2.1) < 1e-9, '粉点没跟着手');
      widen.onEnd(true);
      page.reset();
      touch('one');
      page.reset();
      check(S.step === 'one' && S.landed === 0 && !glide && page.rowCount() === 1, '重来以后没有回到开头');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: m.size,
      view: { elev: (EL * 180) / Math.PI, azim: 0, lookY: 0.47, frameMargin: 1.0, portraitBottomInset: 50 },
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
        page.later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        envTick();
        const now = performance.now();
        if (glide) {
          const g = glide,
            t = clamp((now - g.at) / g.ms, 0, 1);
          g.tick(t);
          place();
          if (t >= 1 && glide === g) {
            glide = null;
            g.end();
          }
        }
        const b = page.done || page.reviewing || glide ? 0 : breath,
          k = innerWidth < 760 ? 0.62 : 1,
          f = clamp(1 - (now - flashAt) / 1100, 0, 1),
          p = clamp(1 - (now - passAt) / 1300, 0, 1);
        const car = ['one', 'all', 'again', 'pour'].includes(S.step);
        m.dialBack.material.emissiveIntensity = car ? 0.55 * b : 0;
        m.frame.material.linewidth = (4 + 6 * f + (S.step === 'askArea' ? 3 * b : 0)) * k;
        m.core.material.linewidth = lerp(4.6, 9, f) * k;
        m.uni.glow.value = S.curve > 0 ? 0.45 + 0.5 * f : 0;
        for (const o of m.limits) o.material.linewidth = (2.6 + 5 * p + (S.step === 'askPass' ? 3 * b : 0)) * k;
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
      debug: { S, place, qa: page.qa, m, parts: () => ({ ground: m.box }) },
    };
  },
};
