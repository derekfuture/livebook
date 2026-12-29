// 数学 八年级下册 22.2 函数的表示 · 例2（图22.2-5、图22.2-6）。课本第 103–104 页。
//
// 场景：走纸记录仪。李明在一条直路上走，笔和他一样高；纸匀速往左走，线就画出来。
// 只有一条时间规则：按住李明，纸就走；按着不动，就是停着；松手，全停。
//   一、去食堂：离家越来越远，线往上；二、停在食堂：纸还在走，线是平的；三、回家：线落回 0；
//   四、再去一趟，换个快慢：走得快线陡，走得慢线缓；
//   五、换上课本那张图：拖着笔沿图象走，李明跟着走、跟着停，读出每一段。
// 数值照课本图 22.2-6：(0,0)→(8,0.6)→(25,0.6)→(28,0.8)→(58,0.8)→(68,0)。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeRecorder, PEN, XS, Y0, YS, PLATE, LINE, TEAL, INK, yOf } from './kit/recorder.js';

const clamp = T.MathUtils.clamp, smooth = (t) => t * t * (3 - 2 * t);
const dir = [0, Math.sin(1.14), Math.cos(1.14)];
const opening = '李明走的是一条直路，图象为什么有斜的、有平的？';
const answer = '答：图象记的是每个时刻离家多远，不是他走的路。离家越来越远，线往上；停着，线平；往回走，线往下。';
const RATE = 4, VMAX = 0.11, SNAP = 0.07, YMAX = 0.88; // minutes per second in the hand; km per minute; km
const REF = [[0, 0], [8, 0.6], [25, 0.6], [28, 0.8], [58, 0.8], [68, 0]];
const SHIFT = 68 * XS; // the printed chart lies whole to the left of the slot
const at = (t) => {
  for (let i = 1; i < REF.length; i++)
    if (t <= REF[i][0]) {
      const [a, b] = REF[i - 1], [c, d] = REF[i];
      return b + ((d - b) * (t - a)) / (c - a);
    }
  return 0;
};
const LEGS = [
  { say: '8 min 走到食堂，离家 0.6 km。', mark: '8 min', next: '接着往右拖：线平了，李明在做什么？' },
  { say: '在食堂停了 25 − 8 = 17 min，吃早餐。', mark: '17 min', next: '接着往右拖' },
  { say: '3 min 走到图书馆，食堂到图书馆 0.8 − 0.6 = 0.2 km。', mark: '3 min', next: '接着往右拖' },
  { say: '在图书馆停了 58 − 28 = 30 min，查资料。', mark: '30 min', next: '最后一段往下，他去哪儿？接着拖' },
  { say: '10 min 走回家，路程 0.8 km，平均速度 0.8 ÷ 10 = 0.08 km/min。', mark: '10 min' },
];

export default {
  id: 'walkgraph',
  fig: '图22.2-6',
  title: '函数的图象',
  flow: 'explore',
  ask: opening,
  need: '先当一回李明，自己走出一条图象。',
  conclusion: {
    quote: '李明离家的距离y是时间x的函数。由图象中有两段平行于x轴的线段可知，李明离家后有两段时间先后停留在食堂与图书馆里。',
    why: '图象上的每一个点，横坐标是一个时刻，纵坐标是那一刻李明离家的距离。<br>停在一个地方，距离不变，线是平的（平行于 <i>x</i> 轴）；离家越来越远，线往上；往回走，线往下；走得越快，线越陡。<br>图象不是李明走的路，他一直在那条直路上。每一个时刻他只在一个地方，所以对于 <i>x</i> 的每一个确定的值，<i>y</i> 都有唯一确定的值与其对应，这正是函数的定义。',
    src: '课本第 103–104 页 · 第二十二章 22.2 函数的表示（例2）',
  },
  create({ aim, camera }) {
    let leave = null, stage = null, wasCalm = false, dirty = true, holding = false, target = 0, off = 0, left = null, stuck = null;
    const group = new T.Group(), m = makeRecorder(group);
    const strip = inkStrip({ parent: m.ground, position: new T.Vector3((PLATE.x0 + PLATE.x1) / 2, (PLATE.y0 - 9) / 2, 0.03), width: 33, ink: '#ffe0a0', soft: '#f3e8d4', halo: 'rgba(30,16,8,.55)' });
    const fresh = () => ({ old: 1, step: 'go', t: 0, y: 0, pts: [[0, 0]], flat: 0, left0: 0, v1: 0, first: null, second: null, rest: null, swap: 0, x: 0, seen: 0, v: 0 });
    const S = fresh();

    // ---- what the student draws ----
    const own = m.moving(), lit = m.moving(), book = m.moving();
    m.axis(own, -1);
    const trace = m.ribbon(own, LINE, 0.26, 0.075);
    const base = m.ribbon(own, INK, 0.1, 0.066);
    const glow = [m.ribbon(own, '#f2b13c', 0.62, 0.07), m.ribbon(own, '#f2b13c', 0.62, 0.07)];
    const said = {
      flat: m.word(own, '停着', { size: 1.25, color: TEAL, halo: '#fffdf6' }),
      fast: m.word(own, '快', { size: 1.25, color: TEAL, halo: '#fffdf6' }),
      slow: m.word(own, '慢', { size: 1.25, color: TEAL, halo: '#fffdf6' }),
    };
    const minutes = [];
    const minute = (k) => (minutes[k] ??= m.word(own, String(k * 10), { x: k * 10 * XS, y: Y0 - 0.85, size: 1.05 }));
    m.word(m.ground, 'x/min', { x: PEN - 1.2, y: Y0 - 1.95, size: 1.0, italic: true, clip: false });
    // ---- the chart printed in the textbook ----
    m.axis(book);
    m.ribbon(book, INK, 0.1, 0.066).set([[-0.5, Y0], [70.5 * XS, Y0]]);
    const P = REF.map(([t, y]) => [t * XS, yOf(y)]);
    for (const [t, y] of [[8, 0.6], [25, 0.6], [28, 0.8], [58, 0.8]]) m.dashes(book, [t * XS, Y0], [t * XS, yOf(y)]);
    m.dashes(book, [0, yOf(0.6)], P[1]);
    m.dashes(book, [0, yOf(0.8)], P[3]);
    for (const t of [8, 25, 28, 58, 68]) m.word(book, String(t), { x: t * XS + (t === 25 ? -0.42 : t === 28 ? 0.42 : 0), y: Y0 - 0.85, size: 1.05 });
    m.ribbon(book, '#e3a3b9', 0.3, 0.07).set(P);
    const done = m.ribbon(book, LINE, 0.34, 0.078);
    const marks = LEGS.map((l, i) => {
      const a = P[i], b = P[i + 1], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const where = [[b[0] + 1.75, c[1] - 1.6], [c[0], c[1] - 1], [c[0] - 2.3, c[1] + 0.05], [c[0] + 1.2, c[1] - 1], [a[0] - 1.85, c[1] - 1.6]][i];
      return m.word(book, l.mark, { x: where[0], y: where[1], size: 1.15, color: TEAL, halo: '#fffdf6', z: 0.09 });
    });
    const drop = m.still(m.put(new T.PlaneGeometry(1, 0.09).translate(0.5, 0, 0), m.flat(LINE))); // from the pen down to the time axis
    drop.renderOrder = 6;

    // The question is about the chart in the book, so it lies on the paper until 李明 is first held.
    let oldAt = 0;
    const ink = (k) =>
      book.traverse((o) => {
        if (o.material) o.material.opacity = (o.material.userData.full ??= o.material.opacity) * k;
      });
    let sparkAt = -9999;
    const flash = () => (sparkAt = performance.now());
    function place() {
      const reading = S.step === 'read' || S.step === 'end', k = smooth(S.swap);
      const cm = S.t * XS;
      own.position.x = PEN - cm - k * 30;
      own.visible = S.swap < 1 && S.old < 1;
      book.visible = S.swap > 0 || S.old > 0;
      book.position.x = PEN - SHIFT + (S.old > 0 ? 0 : (1 - k) * 30);
      ink(S.old > 0 && !S.swap ? S.old : 1);
      m.scroll(cm + k * 30);
      trace.set([...S.pts, [S.t, S.y]].map(([t, y]) => [t * XS, yOf(y)]));
      base.set([[-0.5, Y0], [S.t * XS, Y0]]);
      for (let i = 1; i <= Math.min(40, Math.floor(S.t / 10)); i++) minute(i);
      minutes.forEach((w, i) => (w.visible = i * 10 <= S.t));
      const legs = [S.second && S.first, S.second];
      glow.forEach((g, i) => {
        const seg = legs[i] || (i === 0 && S.step === 'home' && S.rest);
        const inside = seg && [seg[0], ...S.pts.filter(([t]) => t > seg[0][0] && t < seg[1][0]), seg[1]];
        g.set(seg ? inside.map(([t, y]) => [t * XS, yOf(y)]) : []);
      });
      said.flat.visible = !!S.rest;
      if (S.rest) said.flat.position.set(((S.rest[0][0] + S.rest[1][0]) / 2) * XS, yOf(S.rest[0][1]) + 1.05, 0.09);
      said.fast.visible = said.slow.visible = !!S.second;
      if (S.second) {
        const v = (l) => (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]), one = v(S.first) > v(S.second);
        const put = (w, l) => w.position.set(((l[0][0] + l[1][0]) / 2) * XS + 1.15, yOf((l[0][1] + l[1][1]) / 2) - 0.9, 0.09);
        put(said.fast, one ? S.first : S.second);
        put(said.slow, one ? S.second : S.first);
      }
      if (reading) {
        const y = at(S.x), px = PEN - SHIFT + S.x * XS;
        m.pose(y, px);
        const pts = REF.filter(([t]) => t < S.seen).map(([t, h]) => [t * XS, yOf(h)]);
        if (S.seen > 0) pts.push([S.seen * XS, yOf(at(S.seen))]);
        done.set(pts);
        const h = Math.max(0.001, y * YS);
        drop.visible = h > 0.3;
        drop.position.set(px, Y0, 0.085);
        drop.rotation.z = Math.PI / 2;
        drop.scale.x = h;
      } else {
        const q = S.swap > 0 ? k : 0;
        m.pose(S.y * (1 - q), PEN - q * SHIFT);
        done.set([]);
        drop.visible = false;
      }
      marks.forEach((w, i) => (w.visible = S.seen >= REF[i + 1][0]));
      const now = reading ? at(S.x) : S.y;
      for (const p of m.places) p.lab.material.opacity = Math.abs(p.km - now) < 1e-6 ? 1 : 0.62;
    }

    const page = mathPage({
      question: opening,
      sentence: strip,
      snapshot: () => JSON.parse(JSON.stringify({ ...S, old: 0 })),
      restore(s) {
        Object.assign(S, s);
        holding = false;
        left = null;
        stuck = m.places.find((p) => p.km === S.y) || null;
        loadAt = 0;
        dirty = true;
      },
      onReset() {
        Object.assign(S, fresh());
        holding = false;
        left = null;
        stuck = m.places[0];
        loadAt = oldAt = 0;
        dirty = true;
        page.say('李明走的是直路，图象为什么有斜有平？', '你来当李明：按住他，纸就往左走；拖着他去食堂');
      },
    });
    const { say, note, held, check, test } = page;

    // ---- one clock: it runs only while 李明 is held ----
    function advance(dm) {
      let to = target;
      const here = m.places.find((p) => p.km === S.y);
      if (!here && left && Math.abs(S.y - left.km) > SNAP) left = null;
      if (stuck) {
        if (Math.abs(to - stuck.km) < SNAP) to = stuck.km;
        else {
          left = stuck;
          stuck = null;
        }
      }
      if (!stuck)
        for (const p of m.places)
          if (p !== left && Math.abs(to - p.km) < SNAP * 0.85) {
            to = p.km;
            if (S.y === p.km) stuck = p;
            break;
          }
      // He walks, he does not jump: the speed itself changes gradually, so an unsteady hand still draws a clean line.
      const y0 = S.y;
      S.v += (clamp((to - y0) / 0.9, -VMAX, VMAX) - S.v) * Math.min(1, dm / 0.45);
      let y1 = clamp(y0 + S.v * dm, 0, YMAX);
      if (Math.abs(to - y1) < (m.places.some((q) => q.km === to) ? 0.02 : 0.004) || (to - y0) * (to - y1) < 0) y1 = to;
      if (y1 === to) S.v = 0;
      if (y0 === 0 && y1 > 0) S.left0 = S.t;
      const n = S.pts.length, a = S.pts[n - 1], s1 = S.t > a[0] ? (y0 - a[1]) / (S.t - a[0]) : null, s2 = (y1 - y0) / dm;
      if (s1 !== null && (Math.abs(s1 - s2) > 0.004 || (s2 === 0) !== (s1 === 0))) S.pts.push([S.t, y0]);
      S.t += dm;
      S.y = y1;
      S.flat = y1 === y0 ? S.flat + dm : 0;
      const place = y1 !== y0 && m.places.find((p) => p.km === y1);
      if (S.step === 'go' && place && y1 > 0) {
        S.step = 'stay';
        S.first = [[S.left0, 0], [S.t, y1]];
        sfx.clink({ freq: 760, gain: 0.05 });
        note('up', '走一趟', '离家越来越远，线往上。');
        say(`到${place.name}了：离家越来越远，线往上。`, '按住李明别动，在这儿停一会儿');
      } else if (S.step === 'stay' && y1 > 0 && S.flat > 6) {
        S.step = 'home';
        S.rest = [[S.t - S.flat, y1], [S.t, y1]];
        sfx.ding(880, { gain: 0.05 });
        note('flat', '走一趟', '停着不动：时间在走，离家的距离没变，线是平的。');
        say('时间在走，离家的距离没变：线是平的。', '往回走：拖着李明回家');
      } else if (S.step === 'home') {
        if (S.rest && S.flat > 0 && y1 === S.rest[1][1]) S.rest[1][0] = S.t;
        if (place && y1 === 0) {
          S.step = 'again';
          S.v1 = (S.first[1][1] - S.first[0][1]) / (S.first[1][0] - S.first[0][0]);
          sfx.clink({ freq: 620, gain: 0.05 });
          note('down', '走一趟', '往回走，离家越来越近，线往下，到家落回 0。');
          say('到家了：离家 0 km，线落回横轴。', S.v1 > 0.07 ? '再去一趟食堂，这回慢慢走' : '再去一趟食堂，这回走快些');
        }
      } else if (S.step === 'again' && place && y1 > 0) {
        const v = y1 / (S.t - S.left0), r = v / S.v1;
        if (r < 0.72 || r > 1.4) {
          S.step = 'load';
          S.second = [[S.left0, 0], [S.t, y1]];
          sfx.ding(1040, { gain: 0.05 });
          note('steep', '走一趟', '走得快，线陡；走得慢，线缓。');
          note('fn', '函数', '对于 <i>x</i> 的每一个确定的值，<i>y</i> 都有唯一确定的值与其对应。<b>李明离家的距离 <i>y</i> 是时间 <i>x</i> 的函数。</b>');
          say('走得快，线陡；走得慢，线缓。', '自己会画了，再来读课本那条图象：点一下纸，换上它');
        } else say('这一趟和上一趟差不多快，线一样陡。', S.v1 > 0.07 ? '回家再走一趟，拖得更慢一点' : '回家再走一趟，走得更快一点');
      }
      dirty = true;
    }
    const walking = () => ['go', 'stay', 'home', 'again'].includes(S.step);
    const walk = held({
      obj: m.mingPick,
      cueTarget: m.ming,
      plane: 'xy',
      offset: 0.4,
      enabled: walking,
      hint: '按住李明，纸就走',
      onStart(p) {
        page.resume();
        if (!walking()) return;
        if (S.old === 1) oldAt = performance.now();
        holding = true;
        target = S.y;
        off = p ? p.y - yOf(S.y) : 0;
      },
      onDrag(p) {
        target = clamp((p.y - off - Y0) / YS, 0, YMAX);
      },
      onEnd() {
        holding = false;
        if (S.step === 'go' && S.t > 0) say(S.y ? '松手，纸就停了，时间也停了。' : '还在家：离家 0 km，时间在走，线贴着横轴。', '按住李明，接着拖到食堂');
        else if (S.step === 'stay' && S.y > 0 && S.flat <= 6) say('松手，时间就停了。', '按住李明，不要动，看纸往左走');
      },
    });
    let loadAt = 0;
    function load() {
      if (S.step !== 'load' || loadAt) return;
      page.resume();
      loadAt = performance.now();
      S.swap = 0.001;
      sfx.clink({ freq: 520, gain: 0.05 });
    }
    function loaded() {
      loadAt = 0;
      S.swap = 1;
      S.step = 'read';
      S.x = S.seen = 0;
      say('这是课本上李明那天的图象。', '拖着笔沿线往右走，看李明在哪儿');
      dirty = true;
    }
    let grab = 0;
    const read = held({
      obj: m.penPick,
      cueTarget: m.pen,
      plane: 'xy',
      offset: 0.4,
      enabled: () => S.step === 'read',
      hint: '拖着笔沿图象走',
      onStart(p) {
        page.resume();
        if (p) grab = p.x - (PEN - SHIFT + S.x * XS);
      },
      onDrag(p) {
        if (S.step !== 'read') return;
        let x = clamp((p.x - grab - PEN + SHIFT) / XS, 0, 68);
        // One stretch at a time: the pen stops at each corner the first time it gets there.
        const next = REF.find(([t]) => t > S.seen);
        if (next && x >= next[0] - 0.7) {
          x = next[0];
          S.seen = S.x = x;
          const i = REF.indexOf(next) - 1, l = LEGS[i];
          sfx.clink({ freq: 640 + 80 * i, gain: 0.05 });
          note('leg' + i, '读图', l.say);
          grab = p.x - (PEN - SHIFT + x * XS);
          if (i === 4) {
            S.step = 'end';
            flash();
            sfx.ding(1175, { gain: 0.05 });
            page.finish(answer);
          } else say(l.say, l.next);
        }
        S.x = x;
        S.seen = Math.max(S.seen, x);
        dirty = true;
      },
    });
    const drags = [walk, read];
    const paperTap = { obj: m.paper, hint: () => (S.step === 'load' ? '点一下，换上课本的图' : ''), enabled: () => S.step === 'load' && !loadAt, onTap: load };
    const api = draggable(m.ground, drags, { taps: [paperTap] });
    const cue = mathActionCue(camera, api, api, () => (page.reviewing || page.done || loadAt ? null : S.step === 'read' ? m.pen : S.step === 'load' ? m.paper : m.ming));

    // ---- QA ----
    const hold = (km, min) => {
      check(walk.enabled(), '这一步拖不动李明');
      const V = (y) => new T.Vector3(12.5, yOf(y), 0.4);
      walk.onStart(V(S.y));
      const from = S.y, n = Math.ceil(min / 0.1);
      for (let i = 1; i <= n; i++) {
        walk.onDrag(V(from + ((km - from) * Math.min(1, (i / n) * 1.02))));
        advance(0.1);
      }
      walk.onEnd(true);
    };
    test('松手，时间就停', () => {
      hold(0.3, 3);
      const t = S.t;
      check(S.step === 'go' && t > 2.9, '没有走');
    }, 0.4);
    test('去食堂', () => { hold(0.6, 9); check(S.step === 'stay' && S.y === 0.6, '没到食堂 ' + S.y); }, 0.5);
    test('停一会儿', () => { hold(0.6, 7); check(S.step === 'home' && !!S.rest, '没有平线'); }, 0.5);
    test('回家', () => { hold(0, 12); check(S.step === 'again' && S.y === 0, '没到家 ' + S.y); }, 0.5);
    test('同样快慢不算，再慢一趟', () => { hold(0.6, 12); check(S.step === 'again', '差不多快也算了'); hold(0, 12); hold(0.6, 26); check(S.step === 'load' && page.has('fn'), '没比出快慢'); }, 0.6);
    test('换上课本的图', () => load(), 1.8);
    test('读图', () => {
      check(S.step === 'read', '图没换好');
      const V = (t) => new T.Vector3(PEN - SHIFT + t * XS, 0, 0.4);
      read.onStart(V(0));
      for (let t = 1; t <= 69; t++) read.onDrag(V(t));
      read.onEnd(true);
      check(page.done && page.has('leg4'), '没读完 ' + S.seen);
    }, 0.6);
    test('回看与重来', () => {
      document.querySelector('.ac-row:nth-of-type(3)')?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'go' && S.t === 0 && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.352, d: 0.2, h: 0.03 },
      view: { elev: 65, azim: 0, lookY: 0.3, frameMargin: 1.04, portraitBottomInset: 10 },
      pointer: cue.pointer,
      mount(u) {
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        leave = mathOwn(group);
        page.mount(u);
        page.later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update(dt) {
        if (holding && walking() && !page.reviewing) advance(Math.min(dt, 0.05) * RATE);
        if (oldAt) {
          S.old = clamp(1 - (performance.now() - oldAt) / 500, 0, 1);
          if (!S.old) oldAt = 0;
          dirty = true;
        }
        if (loadAt) {
          S.swap = clamp((performance.now() - loadAt) / 1300, 0.001, 1);
          dirty = true;
          if (S.swap >= 1) loaded();
        }
        envTick();
        m.sync();
        if (dirty) {
          dirty = false;
          place();
        }
        const f = clamp((performance.now() - sparkAt) / 900, 0, 1);
        done.material.color.set(LINE).lerp(new T.Color('#ffc247'), Math.sin(Math.PI * f) * 0.9);
        page.update();
        cue.update(S.step + (S.step === 'read' ? S.seen : ''));
      },
      dispose() {
        leave?.();
        page.dispose();
        if (stage) stage.calm = wasCalm;
        cue.dispose();
        api.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.ground, drags }) },
    };
  },
};
