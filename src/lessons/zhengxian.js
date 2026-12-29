// 必修第一册 5.4.1 · 正弦函数、余弦函数的图象（第 196–199 页）。
// 一架筒车：轮子就是单位圆，金色水筒就是圆上的点。转一圈留下的点拉开，圆就成了波浪。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeWheelBank, hub, tau, END, U, FRONT, BASE, GROUND, gold, blue, white, jade } from './kit/zhengxianScene.js';
import { KEYS, through, worst } from './kit/luoxuanMath.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';

const clamp = T.MathUtils.clamp,
  PI = Math.PI,
  H = PI / 2,
  sin = Math.sin,
  cos = Math.cos,
  STEP = PI / 6;
const dir = [0, sin(0.5), cos(0.5)];
const opening = '筒车转起来，水筒忽高忽低。它的高度随着转过的角，究竟怎么变？';
const answer = '半径看作 1，从 A 转起，水筒的高低画出 y = sin x，左右画出 y = cos x，每转一圈重来一遍。';
const COSKEYS = [-PI, -H, 0, H, PI];
const piText = (x) => {
  const k = Math.round(x / H);
  if (!k) return '0';
  const n = Math.abs(k),
    s = k < 0 ? '−' : '';
  return n % 2 ? s + (n === 1 ? '' : n) + 'π/2' : s + (n === 2 ? '' : n / 2) + 'π';
};
const fresh = () => ({ step: 'turn', th: 0, phi: 0, t: 0, turned: false, win: 0, mid: [1, 2.4, 3.6], psi: 0, found: [], up: 0, flip: 1, grow: 1 });

export default {
  id: 'zhengxian',
  fig: '图5.4-1',
  title: '正弦函数的图象',
  flow: 'explore',
  ask: opening,
  need: '轮子的半径看作 1，轮轴的高度看作 0；水筒从最右边的 A 出发，逆时针转。',
  conclusion: {
    page: 202,
    rect: [54, 549, 530, 630],
    crops: [
      { page: 202, rect: [54, 549, 530, 630] },
      { page: 203, rect: [64, 729, 540, 751] },
      { page: 204, rect: [54, 251, 530, 367] },
      { page: 204, rect: [54, 588, 536, 740] },
    ],
    quote:
      '在单位圆上，将点 A 绕着点 O 旋转 x₀ 弧度至点 B，根据正弦函数的定义，点 B 的纵坐标 y₀ = sin x₀。由此，以 x₀ 为横坐标，y₀ 为纵坐标画点，即得到函数图象上的点 T(x₀, sin x₀)……正弦函数的图象叫做正弦曲线……将正弦函数的图象向左平移 π/2 个单位长度，就得到余弦函数的图象。',
    why: '半径是 1，转过多少弧度，弧就有多长，所以横坐标就是转过的弧长，纵坐标是转到的高度。转一圈画出 [0, 2π] 上的一个波，再转一圈完全重复，左右平移 2π 就得到整条正弦曲线；cos x = sin(x + π/2)，正弦曲线左移 π/2 就是余弦曲线。',
    src: '人教A版必修第一册，第196至199页。',
  },
  create({ aim, camera }) {
    const group = new T.Group();
    const narrow = innerWidth < 760;
    const m = makeWheelBank(group),
      ink = m.ink;
    const W = (END + 3.9) * U,
      TOP = 2.3;
    // What must be in the picture: the channel lying flat, and the plane of the curves standing on it.
    const frame = new T.Group();
    for (const [y0, y1, d] of [[BASE, GROUND, 6.8], [GROUND, TOP, 0.5]]) {
      const f = new T.Mesh(new T.BoxGeometry(W, (y1 - y0) * U, d * U), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      f.position.set(0, ((y0 + y1) / 2 - (TOP + BASE) / 2) * U, d < 1 ? m.board.position.z + 0.5 * U : 0);
      f.raycast = () => {};
      frame.add(f);
    }
    group.add(frame);
    // The first turn is seen close by, on the wheel alone; then the picture opens to the whole width with the wave.
    const midX = m.board.position.x;
    function front() {
      const close = S.step === 'turn';
      frame.scale.set(close ? 0.42 : 1, close ? 0.86 : 1, 1);
      frame.position.set(close ? midX + (hub[0] + 0.35) * U : 0, ((TOP - BASE) / 2 - (close ? 0.3 : 0)) * U, 0);
      aim(dir);
      if (stage?.viewChanged) stage.resetView();
    }
    let leaveMath = null;

    const S = fresh();
    let ui,
      stage,
      wasCalm,
      dirty = true,
      last = performance.now(),
      lastDraw = -Infinity,
      hitAt = -Infinity,
      hits = { points: [], step: 0 },
      stir = false,
      glide = null;
    const redraw = () => (dirty = true);
    // The sentence is cut into the stone wall in front.
    const slot = new T.Group(),
      strip = inkStrip({ parent: slot, position: new T.Vector3(0, (GROUND - 0.16 + BASE) / 2 + 0.05, FRONT + 0.02), width: narrow ? 8.6 : 7.8, ink: '#fff4d8', soft: '#ffd98a', halo: 'rgba(24,20,16,0.95)' });
    m.board.add(slot);
    function lay() {
      const close = S.step === 'turn',
        x = close ? -0.88 : (END - 2.05) / 2,
        k = close ? 0.46 : 1;
      slot.position.set(x, ((1 - k) * (GROUND + BASE)) / 2, 0);
      slot.scale.set(k, k, 1);
    }
    const page = mathPage({
      question: opening,
      sentence: strip,
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore(snap) {
        glide = null;
        Object.assign(S, snap);
        front();
        redraw();
      },
      leash: 0.16,
      onReset() {
        glide = null;
        Object.assign(S, fresh());
        front();
        redraw();
        page.say('水筒忽高忽低，怎么变？', '抓住轮子，逆时针转一圈。');
      },
    });
    const { say, check } = page;
    // A row remembers the picture it speaks of, not the step that comes after it.
    function note(id, head, html, view) {
      const keep = JSON.parse(JSON.stringify(S));
      Object.assign(S, fresh(), { phi: H, t: tau }, view);
      page.note(id, head, html);
      Object.assign(S, keep);
    }
    const on = (...steps) => !glide && !page.reviewing && steps.includes(S.step);
    // Light springs from the points where the thing has just happened, one after another if there are many.
    function flash(points, freq = 880, step = 0) {
      hitAt = performance.now();
      hits = { points, step };
      sfx.ding(freq, { gain: 0.05, decay: 1.1 });
    }
    // One value runs to its place, and then the page waits again.
    function move(key, to, ms, then, wait = 0) {
      glide = { key, from: S[key], to, at: performance.now() + wait, ms, then };
    }

    // After the answer the page stays alive: touching it leaves whatever row was being looked at.
    function revive() {
      if (page.reviewing) {
        page.resume();
        say(answer);
      }
      Object.assign(S, fresh(), { step: 'done', phi: H, t: tau, win: S.step === 'done' ? S.win : 0 });
    }

    // ---- 1 & 3. The wheel in the hand ----
    let ang = 0;
    const angle = (p) => Math.atan2(p.y - hub[1], p.x - hub[0]);
    const turn = page.held({
      obj: m.face,
      plane: 'xy',
      offset: 0.46,
      cueTarget: m.wheel,
      enabled: () => on('turn', 'match', 'end') || (page.done && !glide),
      hint: () => (page.done ? '抓住轮子，两边都能转' : on('turn', 'match', 'end') ? '抓住轮子，逆时针转' : ''),
      onStart(p) {
        if (page.done) revive();
        ang = p ? angle(p) : 0;
        redraw();
      },
      onDrag(p) {
        const a = angle(p),
          k = S.step === 'turn' ? 'th' : 't';
        let d = a - ang;
        d -= tau * Math.round(d / tau);
        ang = a;
        if (page.done) {
          S.win = clamp(S.win + d, -4 * PI, 4 * PI);
          return redraw();
        }
        if (S.step === 'end' && d > 0) S.turned = true;
        const was = Math.floor(S[k] / STEP + 1e-6);
        let v = clamp(S[k] + d, 0, tau);
        if (page.caught(v > tau - 0.14)) v = tau;
        S[k] = v;
        if (Math.floor(v / STEP + 1e-6) !== was) sfx.clink({ freq: 1100 + 500 * sin(v), gain: 0.02 });
        redraw();
      },
      onEnd() {
        if (page.done) return;
        if (S.step === 'turn') {
          if (S.th === tau) circled();
          else if (S.th > 0.1) say('半径是 1，转过 x 弧度，弧长就是 x。', '高度是 sin x。转满一圈，看它怎么变。');
          else say('水筒忽高忽低，怎么变？', '抓住轮子，逆时针转一圈。');
        } else if (S.step === 'end') {
          if (S.t < tau) return say(S.t < 0.1 ? '轮子再转一圈，看水筒。' : '金的是高低；蓝的是左右，立起来看。', '接着转，转满一圈。');
          Object.assign(S, fresh(), { step: 'done', phi: H, t: tau });
          flash([[0, 0], [0, 1]]);
          page.finish(answer);
          redraw();
        } else if (S.t === tau) drawn();
        else if (S.t < 0.25) say('圆成了波浪！高低一点没变。', '往右挪了多少？再转一圈轮子，盯住发亮的水筒和 T。');
        else say('B 多高，T 就多高。', '弧有多长，T 就往右走多远。接着转，把线画完。');
      },
    });
    function circled() {
      S.step = 'open';
      front();
      flash([[hub[0] + 1, 0]]);
      note('def', '正弦的定义', '在单位圆上，将点 A 绕着点 O₁ 旋转 <span style="color:#17806a">x</span> 弧度至点 B，点 B 的纵坐标就是 <span style="color:#a06a00">sin x</span>。', { step: 'turn', phi: 0, th: 2 });
      note('twelve', '描点', '把圆周分成 12 等份，每转 π/6 记一个点。', { step: 'turn', phi: 0, th: tau });
      say('半径是 1，转过的弧度 x 就是弧长。', '高度 sin x 全挤在圆上。按住金点往右拉，排开它们。');
      redraw();
    }

    // ---- 2. The circle is pulled open into a wave ----
    let grab = null;
    const open = page.held({
      obj: m.ring,
      plane: 'xy',
      offset: 0.7,
      cueTarget: m.wires.main.mesh,
      enabled: () => on('open'),
      hint: () => (on('open') ? '按住金点，往右拉' : ''),
      onStart: (p) => (grab = p ? { x: p.x, s: sin(S.phi) } : null),
      onDrag(p) {
        if (!grab) return;
        const s = clamp(grab.s + (p.x - grab.x) / 5.4, 0, 1);
        S.phi = Math.asin(s);
        if (page.caught(s > 0.965)) S.phi = H;
        redraw();
      },
      onEnd() {
        if (S.phi < H) return say(S.phi < 0.1 ? '挤在一个圆上，看不出高度怎么变。' : '圆正在拉开，高低一点没变。', '接着往右拉，拉到头。');
        S.step = 'match';
        flash(Array.from({ length: 13 }, (_, i) => [i * STEP, sin(i * STEP)]), 988, 70);
        say('圆成了波浪！高低一点没变。', '往右挪了多少？再转一圈轮子，盯住发亮的水筒和 T。');
        redraw();
      },
    });
    function drawn() {
      S.step = 'slide';
      flash([[tau, 0]]);
      note('T', '描点', '以弧度 x 为横坐标、sin x 为纵坐标画点，就得到图象上的点 T(<span style="color:#17806a">x</span>, <span style="color:#a06a00">sin x</span>)。用光滑的曲线连起来，就是 y = sin x，x ∈ [0, 2π] 的图象。', { step: 'match', t: 2 });
      say('弧有多长就走多远，B 多高就多高。', '第二圈呢？倒着转呢？按住曲线，左右拖一拖。');
      redraw();
    }

    // ---- 4. It goes on for ever, both ways ----
    const slide = page.held({
      obj: m.pads.slide,
      plane: 'xy',
      offset: 0.55,
      cueTarget: m.wires.main.mesh,
      enabled: () => on('slide', 'again') || (page.done && !glide),
      hint: () => (on('slide', 'again') || page.done ? '按住曲线，左右拖' : ''),
      onStart(p) {
        if (page.done) revive();
        grab = p ? { x: p.x, w: S.win } : null;
        redraw();
      },
      onDrag(p) {
        if (!grab) return;
        S.win = clamp(grab.w - (p.x - grab.x), -4 * PI, 4 * PI);
        const k = Math.round(S.win / tau);
        if (page.caught(k !== 0 && Math.abs(S.win - k * tau) < 0.16)) S.win = k * tau;
        redraw();
      },
      onEnd() {
        if (page.done || S.step === 'again') return;
        const k = Math.abs(S.win) / tau;
        if (k < 0.97) return say(k < 0.05 ? '第二圈呢？倒着转呢？' : '轮子还没回到原处。', '接着拖，拖满一圈。');
        flash([[S.win > 0 ? tau - S.win : -S.win, 0].map((v) => clamp(v, 0, END))]);
        S.step = 'again';
        note('R', '正弦曲线', 'sin(x + 2kπ) = sin x（k ∈ <b>Z</b>）。把 [0, 2π] 上的图象不断向左、向右平移，每次 2π，就得到 y = sin x，x ∈ <b>R</b> 的图象，叫做<b>正弦曲线</b>。', { step: 'again', win: PI });
        say('每转一圈，曲线重来一遍，没有尽头。', '看一圈就够了：点一下轮子，回到第一圈。');
        redraw();
      },
    });

    // ---- 5. Five points ----
    const FIVE = [H, PI, 3 * H];
    const five = m.knobs.map((obj, i) =>
      page.held({
        obj,
        plane: 'xy',
        offset: 0.5,
        enabled: () => on('five'),
        hint: () => (on('five') ? '沿曲线左右挪' : ''),
        onDrag(p) {
          const lo = (i ? S.mid[i - 1] : 0) + 0.35,
            hi = (i < 2 ? S.mid[i + 1] : tau) - 0.35;
          let x = clamp(p.x, lo, hi);
          if (page.caught(Math.abs(x - FIVE[i]) < 0.13)) x = FIVE[i];
          S.mid[i] = x;
          redraw();
        },
        onEnd() {
          const left = FIVE.filter((x, k) => S.mid[k] !== x).length;
          if (left) return worst(S.mid) < 0.12 ? say('贴得很近了。可这几点的高度好算吗？', '挪到最高、最低和过横轴的地方，一看就知道高度。') : say('连出来的线和原来的曲线还对不上。', '哪些地方最能定下形状？接着挪白点。');
          S.step = 'cos';
          flash([0, ...FIVE, tau].map((x) => [x, Math.round(sin(x))]), 880, 80);
          note('five', '五点（画图）法', '(0, 0)，(π/2, 1)，(π, 0)，(3π/2, −1)，(2π, 0)。描出这五个点，用光滑的曲线连起来，图象的形状就基本确定了。', { step: 'five', mid: [...FIVE] });
          say('最高、最低、过横轴，这五点最关键。', 'cos x = sin(x + π/2)。要得到余弦曲线，往哪边推、推多少？');
          redraw();
        },
      }),
    );

    // ---- 6. Cosine: the whole wave rolls on by a quarter turn ----
    const shift = page.held({
      obj: m.pads.cos,
      plane: 'xy',
      offset: 0.55,
      cueTarget: m.wires.main.mesh,
      enabled: () => on('cos'),
      hint: () => (on('cos') ? '按住曲线，左右推' : ''),
      onStart: (p) => (grab = p ? { x: p.x, w: S.psi } : null),
      onDrag(p) {
        if (!grab) return;
        S.psi = clamp(grab.w - (p.x - grab.x), -5, PI);
        const there = Math.abs(S.psi - H) < 0.13;
        if (page.caught(there || Math.abs(S.psi + 3 * H) < 0.13)) S.psi = there ? H : -3 * H;
        redraw();
      },
      onEnd() {
        if (S.psi === -3 * H) return say('往右推 3π/2，也对得上。', '往左推，有没有更近的？');
        if (S.psi !== H) return say('cos 0 = 1，曲线要从蓝圈里穿过去。', S.psi < -0.05 ? '往右得推很远，往左试试。' : S.psi < H ? '还没到，接着推。' : '推过头了，退回一点。');
        S.step = 'cosfive';
        flash([[0, 1]], 988);
        note('cos', '余弦曲线', '<span style="color:#1a7f9e">y = cos x</span> = sin(x + π/2)，x ∈ <b>R</b>。将正弦函数的图象向左平移 π/2 个单位长度，就得到余弦函数的图象，叫做<b>余弦曲线</b>。', { step: 'cosfive', win: -PI * 1.25 });
        say('正弦在 π/2 到顶，余弦在 0 就到顶。', '所以向左移 π/2。点出它在 [−π, π] 上的五个关键点。');
        move('win', -PI * 1.25, 1100, null, 900);
      },
    });
    const pick = {
      obj: m.pads.pick,
      release: true,
      cueTarget: m.wires.blue.mesh,
      enabled: () => on('cosfive'),
      hint: () => (on('cosfive') ? '点曲线上的关键点' : ''),
      onTap(ray) {
        const p = local(ray);
        if (p) choose(p.x + S.win, p.y);
      },
    };
    const pt = new T.Vector3(),
      plane = new T.Plane();
    function local(ray) {
      const r = ray?.ray || ray;
      if (!r?.intersectPlane) return null;
      m.board.updateWorldMatrix(true, false);
      plane.setFromNormalAndCoplanarPoint(new T.Vector3(0, 0, 1).transformDirection(m.board.matrixWorld), m.board.localToWorld(new T.Vector3(0, 0, 0.5)));
      return r.intersectPlane(plane, pt) ? m.board.worldToLocal(pt.clone()) : null;
    }
    function choose(x, y) {
      if (Math.abs(y - cos(x)) > (narrow ? 0.8 : 0.36)) return say('点在空处了。', '要点在蓝色曲线上。');
      const k = COSKEYS.findIndex((c) => Math.abs(c - x) < (narrow ? 0.6 : 0.32));
      if (k < 0) return say(x < -PI - 0.3 || x > PI + 0.3 ? '这里在 [−π, π] 外面。' : '这里不最高、不最低，也不过横轴。', '再找找。');
      if (S.found.includes(k)) return;
      S.found.push(k);
      sfx.clink({ freq: 900 + 90 * S.found.length, gain: 0.04 });
      redraw();
      if (S.found.length < 5) return say('(' + piText(COSKEYS[k]) + ', ' + ['−1', '0', '1', '0', '−1'][k] + ')，是一个。', '还有 ' + (5 - S.found.length) + ' 个。');
      flash(COSKEYS.map((x) => [x + PI * 1.25, Math.round(cos(x))]), 880, 80);
      note('cosfive', '余弦的五个点', '(−π, −1)，(−π/2, 0)，(0, 1)，(π/2, 0)，(π, −1)。', { step: 'cosfive', win: -PI * 1.25, found: [0, 1, 2, 3, 4] });
      say('余弦的五个点，也是最高、最低、过横轴。', '换到 [0, 2π]，画 y = −cos x：五个点怎么动？按住左头的点拉。');
      move('win', 0, 1100, () => (S.step = 'flip'), 1200);
    }

    // ---- 7. The textbook's example, by the five points ----
    const up = page.held({
      obj: m.pads.up,
      plane: 'xy',
      offset: 0.55,
      cueTarget: m.wires.main.mesh,
      enabled: () => on('up'),
      hint: () => (on('up') ? '按住曲线，上下推' : ''),
      onStart: (p) => (grab = p ? { y: p.y, w: S.up } : null),
      onDrag(p) {
        if (!grab) return;
        S.up = clamp(grab.w + p.y - grab.y, -0.5, 1.25);
        if (page.caught(Math.abs(S.up - 1) < 0.1)) S.up = 1;
        redraw();
      },
      onEnd() {
        if (S.up !== 1) return say('x = 0 时，1 + sin 0 = 1。', S.up < 1 ? '五个点都要加 1，再往上推。' : '多了，往下退一点。');
        S.step = 'end';
        S.t = 0;
        flash(KEYS.map((x) => [x, 1 + Math.round(sin(x))]), 988, 80);
        note('ex1', '用五点法画简图', 'y = 1 + sin x，x ∈ [0, 2π]：(0, 1)，(π/2, 2)，(π, 1)，(3π/2, 0)，(2π, 1)。', { step: 'up', up: 1 });
        say('每个点都升高 1，整条线升高 1。', '回到开头：抓住轮子再转一圈，看水筒的高低和左右。');
        redraw();
      },
    });
    const flip = page.held({
      obj: m.pads.flip,
      plane: 'xy',
      offset: 0.55,
      cueTarget: m.wires.blue.mesh,
      enabled: () => on('flip'),
      hint: () => (on('flip') ? '按住左头的点，上下拉' : ''),
      onStart: (p) => (grab = p ? { y: p.y, w: S.flip, s: cos(clamp(p.x, 0, tau)) < -0.35 ? -1 : 1 } : null),
      onDrag(p) {
        if (!grab) return;
        S.flip = clamp(grab.w + grab.s * (p.y - grab.y), -1.2, 1.2);
        if (page.caught(Math.abs(S.flip + 1) < 0.12)) S.flip = -1;
        redraw();
      },
      onEnd() {
        if (S.flip !== -1) return say(S.flip > 1.02 ? '拉反了，左头的点要往下走。' : 'x = 0 时，−cos 0 = −1。', S.flip > 1.02 ? '−cos 0 = −1。往下拉。' : S.flip < -1 ? '拉过头了，往回一点。' : '高的变低，低的变高，接着拉。');
        flash(KEYS.map((x) => [x, -Math.round(cos(x))]), 988, 80);
        note('ex2', '用五点法画简图', 'y = −cos x，x ∈ [0, 2π]：(0, −1)，(π/2, 0)，(π, 1)，(3π/2, 0)，(2π, −1)。', { step: 'flip', flip: -1 });
        S.step = 'up';
        S.grow = 0;
        move('grow', 1, 900, null, 900);
        say('五个点翻过横轴，整条线也翻过去。', 'y = 1 + sin x：五个点又怎么动？按住曲线推一推。');
        redraw();
      },
    });
    const once = {
      obj: m.wheelTap,
      release: true,
      cueTarget: m.wheel,
      enabled: () => on('again'),
      hint: () => (on('again') ? '点一下轮子' : ''),
      onTap() {
        sfx.clink({ freq: 760, gain: 0.04 });
        say('画正弦曲线，只留五个点就够。', '留哪五个？沿曲线挪中间三个白点。');
        move('win', 0, 1100, () => (S.step = 'five'));
      },
    };

    const drags = [turn, open, slide, ...five, shift, up, flip];
    const api = draggable(m.board, drags, { taps: [pick, once], hold: true });
    const focus = {
      turn: m.face,
      open: m.ring,
      match: m.face,
      slide: m.pads.slide,
      cos: m.pads.cos,
      cosfive: m.pads.pick,
      up: m.pads.up,
      flip: m.pads.flip,
      again: m.wheelTap,
      end: m.face,
    };
    const cue = mathActionCue(camera, api, api, () => {
      if (glide || page.reviewing || page.done) return null;
      if (S.step === 'five') return m.knobs[FIVE.findIndex((x, k) => S.mid[k] !== x)] || null;
      return focus[S.step];
    });

    // ---- The picture: everything follows from S ----
    const Z = 0.5,
      big = narrow ? 1.75 : 1.05,
      faint = 'rgba(255,255,255,.86)';
    const ends = (a, b) => (u) => clamp(Math.min(u - a, b - u) / 0.7, 0.12, 1); // a line that goes on is not cut off, it fades
    const label = (p, s, col, dx = 0, dy = 0, size = 60, it = false) => ink.label(p, s, col, dx * (narrow ? 1.2 : 1), dy * (narrow ? 1.25 : 1), size * big, it);
    // Things that change with the step glide there instead of jumping.
    const eased = {};
    function ease(key, to, now = false) {
      const v = now || eased[key] === undefined ? to : eased[key] + (to - eased[key]) * 0.14;
      eased[key] = Math.abs(to - v) < 0.004 ? to : v;
      if (eased[key] !== to) stir = true;
      return eased[key];
    }
    function draw(now) {
      stir = false;
      ink.clear();
      const st = S.step,
        s = sin(S.phi),
        axes = st === 'turn' ? 0 : st === 'open' ? s : 1;
      const wheelA = st === 'turn' ? S.th : st === 'match' || st === 'end' ? S.t : st === 'slide' || st === 'again' || st === 'done' || st === 'five' ? S.win : ease('wheel', st === 'cos' ? S.psi : st === 'cosfive' ? H : 0, st === 'cos');
      m.wheel.rotation.z = wheelA;
      const ctx = ink.ctx;
      // Axes: they come out with the wave.
      if (axes > 0.02) {
        ctx.globalAlpha = axes;
        const tip = END + 0.5,
          set = axes > 0.97; // the figures come when the wave is all there
        ink.line([hub[0], 0], [tip, 0], faint, false, 0.034);
        ink.line([tip, 0], [tip - 0.17, 0.08], faint, false, 0.034);
        ink.line([tip, 0], [tip - 0.17, -0.08], faint, false, 0.034);
        label([tip, 0], 'x', white, 0.02, 0.24, 64, true);
        const y0 = -S.win,
          top = ease('top', st === 'up' || st === 'flip' || (st === 'end' && !S.turned) ? 2.35 : 1.5);
        if (y0 > -0.05 && y0 < END + 0.05) {
          ink.line([y0, -1.02], [y0, top], faint, false, 0.034);
          ink.line([y0, top], [y0 + 0.08, top - 0.17], faint, false, 0.034);
          ink.line([y0, top], [y0 - 0.08, top - 0.17], faint, false, 0.034);
          label([y0, top], 'y', white, 0.22, -0.04, 64, true);
          for (const y of top > 2 ? [2, 1, -1] : [1, -1]) {
            ink.line([y0, y], [y0 + 0.1, y], faint, false, 0.03);
            if (set) label([y0, y], y < 0 ? '−1' : String(y), white, narrow && y < 0 ? -0.3 : -0.2, y < 0 ? 0.06 : 0, 54);
          }
          if (set) label([y0, 0], 'O', white, -0.18, -0.2, 58, true);
        }
        for (let k = Math.ceil((S.win - 0.05) / H); k * H - S.win < END + 0.05; k++) {
          const x = k * H - S.win;
          if (!k) continue;
          ink.line([x, -0.06], [x, 0.06], faint, false, 0.03);
          if (set) label([x, 0], piText(k * H), white, 0, -0.36, 54);
        }
        ctx.globalAlpha = 1;
      }
      // The unit circle on the wheel.
      const W = m.wires;
      let arcOn = false;
      const a = wheelA,
        B = [hub[0] + cos(a), hub[1] + sin(a)],
        last = st === 'end' && S.turned,
        live = st === 'turn' || st === 'match' || last;
      ink.arc(hub, 1, 0, tau, faint, 0.018);
      if (st === 'turn') ink.line([hub[0] - 1.25, 0], [hub[0] + 1.25, 0], white, false, 0.022);
      if (live || st === 'slide' || st === 'again' || st === 'done') {
        ink.line(hub, B, white, false, 0.028);
        if (live) {
          const x0 = st === 'turn' ? S.th : S.t;
          W.arc.set((u) => [hub[0] + cos(u), hub[1] + sin(u), Z], 0, x0);
          arcOn = true;
          if (x0 > 0.08 && Math.abs(sin(a)) > 0.04) {
            ink.line([B[0], 0], B, gold, false, 0.04);
            if (st === 'turn') label([B[0], sin(a) / 2], 'sin x', gold, cos(a) > 0 ? -0.36 : 0.36, 0, 50);
          }
          if (st === 'turn' && x0 > 0.35) label([hub[0] + 1.33 * cos(x0 / 2), 1.33 * sin(x0 / 2)], 'x', jade, 0, 0, 62, true);
        }
        label(hub, 'O₁', white, -0.17, -0.2, 52, true);
        if (st === 'turn') label([hub[0] + 1, 0], 'A', white, 0.3, -0.18, 60, true);
        if ((st === 'turn' ? S.th : 1) > 0.3 && Math.abs(sin(a)) > 0.1) label(B, 'B', white, sin(a) < -0.5 ? (cos(a) < 0 ? -0.3 : 0.3) : 0.2 * cos(a), sin(a) < -0.5 ? 0.12 : 0.24 * sin(a), 60, true); // never down in the water
      }
      // One line: the circle when seen along the axle, the wave when it has been turned. What runs away from the reader is dimmer.
      const cx = hub[0] * (1 - s);
      const P = (u) => [cx + cos(u) * cos(S.phi) + u * s, sin(u), Z + 0.12 * (cos(u) * s - u * cos(S.phi) * 0.15)];
      m.beads.forEach((b, i) => {
        const u = i * STEP;
        b.visible = (st === 'turn' && S.th > 0.05 && u <= S.th + 1e-6) || st === 'open' || st === 'match';
        if (b.visible) b.position.set(...P(u));
      });
      if (st === 'open') {
        m.ring.position.x = cx + (PI * s);
        m.ring.scale.set(2.4 + 4.4 * s, 2.5, 1);
      }
      const wave = (f, z = 0) => (x) => [x - S.win, f(x), Z + z];
      m.tip.visible = st === 'match' || st === 'slide' || st === 'again' || st === 'done' || last;
      const w0 = S.win,
        w1 = S.win + END;
      // How far to the side the bucket is, stood up: the blue length turns through a quarter circle and is carried over to its curve.
      const upright = (c, x) => {
        if (Math.abs(c) < 0.03) return;
        const from = c > 0 ? 0 : PI;
        ink.arc(hub, Math.abs(c), from, from + H, blue, 0.022, true);
        ink.line(hub, [hub[0], c], blue, false, 0.04);
        ink.line([hub[0], c], [x, c], blue, true, 0.02);
      };
      const pins = []; // key points, set in front of the curve
      let main = null,
        blueOn = null;
      if (st === 'open') {
        const c = cos(S.phi);
        W.main.set(P, 0, tau, (u) => clamp(1 - 0.3 * c * (u / tau) + 0.22 * s * c * cos(u), 0.2, 1));
        main = true;
      } else if (st === 'turn' && S.th > 0.02) {
        W.main.set(P, 0, S.th, (u) => 0.25 + 0.75 * Math.exp(-(S.th - u) / 1.1));
        main = true;
      } else if (st === 'match') {
        const T_ = [S.t, sin(S.t)];
        W.main.set(wave(sin), 0, tau, (u) => (u <= S.t ? 1 : 1 - 0.7 * Math.min(1, S.t / 0.5)));
        ink.line([0, 0], [S.t, 0], jade, false, 0.045);
        ink.line(B, T_, white, true, 0.024);
        ink.line([S.t, 0], T_, gold, false, 0.04);
        m.tip.position.set(...T_, Z + 0.04);
        label(T_, 'T', white, 0.28, sin(S.t) >= -0.3 ? 0.24 : 0.12, 62, true);
        if (S.t > 0.6) label([S.t / 2, 0], 'x', jade, 0, 0.24, 58, true);
        main = true;
      } else if (last) {
        // One bucket, two curves: how high it is, and how far to the side.
        const T_ = [S.t, sin(S.t)],
          C_ = [S.t, cos(S.t)];
        W.main.set(wave(sin), 0, S.t);
        W.blue.set(wave(cos), 0, S.t);
        ink.line(B, T_, faint, true, 0.02);
        ink.line(hub, [B[0], 0], blue, false, 0.05);
        upright(C_[1], S.t);
        ink.line([S.t, 0], T_, gold, false, 0.035);
        ink.line([S.t + 0.05, 0], [C_[0] + 0.05, C_[1]], blue, false, 0.035);
        m.tip.position.set(...T_, Z + 0.04);
        main = blueOn = true;
      } else if (st === 'slide' || st === 'again' || st === 'done') {
        // The line is only as long as the wheel has drawn it: a second turn, or a turn backwards, adds to it.
        const all = st === 'done',
          from = all ? w0 : Math.max(w0, Math.min(0, w0)),
          to = all ? w1 : Math.min(w1, tau + Math.max(0, S.win)),
          fade = ends(from < 0.01 && !all && w0 > -0.01 && w0 < 0.01 ? -9 : w0 - 0.7, to < w1 - 0.01 ? to + 9 : w1 + 0.15);
        W.main.set(wave(sin), from, to, fade);
        // The pen is where the line is growing: at its right end when the wheel goes on, at its left end when it goes back.
        const pen = !all && w0 > 0.01 ? tau : 0;
        ink.line(B, [pen, sin(w0)], faint, true, 0.02);
        m.tip.position.set(pen, sin(w0), Z + 0.04);
        main = true;
        if (st === 'done') {
          // One bucket, two curves: how high it is, and how far to the side.
          W.blue.set(wave(cos), w0, w1, fade);
          blueOn = true;
          ink.line([B[0], 0], B, gold, false, 0.04);
          ink.line(hub, [B[0], 0], blue, false, 0.045);
          upright(cos(w0), 0);
          const peak = (c) => c + tau * Math.ceil((w0 + 0.9 - c) / tau) - w0;
          label([peak(H), 1], 'y = sin x', gold, 0, 0.3, narrow ? 40 : 54, true);
          label([peak(0), 1], 'y = cos x', blue, 0, 0.3, narrow ? 40 : 54, true);
        }
      } else if (st === 'five') {
        ink.curve(sin, 0, tau, 'rgba(255,255,255,.6)', 0.02);
        const f = through(S.mid);
        W.main.set((x) => [x, f(x), Z], 0, tau);
        for (let i = 1; i < 60; i++) {
          const x = (i * tau) / 60;
          if (Math.abs(f(x) - sin(x)) > 0.03) ink.line([x, f(x)], [x, sin(x)], '#ff7a5c', false, 0.018);
        }
        for (const x of [0, tau]) pins.push([x, 0]);
        main = true;
      } else if (st === 'cos') {
        ink.curve(sin, 0, END, 'rgba(255,214,120,.55)', 0.022);
        ink.arc([0, 1], 0.14, 0, tau, blue, 0.045);
        // It rolls about its own axis: the strands in front are brighter while it moves.
        const f = ends(-0.7, END + 0.15);
        W.main.set((x) => [x, sin(x + S.psi), Z - 0.1 * cos(x + S.psi)], 0, END, (x) => f(x) * (S.psi === H || S.psi === 0 ? 1 : 0.68 - 0.32 * cos(x + S.psi)));
        if (Math.abs(S.psi) > 0.05) label([1.5 * PI, 1], 'y = sin(x ' + (S.psi < 0 ? '− ' : '+ ') + (S.psi === H ? 'π/2' : Math.abs(Math.abs(S.psi) - 1.5 * PI) < 1e-6 ? '3π/2' : Math.abs(S.psi).toFixed(1)) + ')', gold, 0, 0.42, 52);
        main = true;
      } else if (st === 'cosfive') {
        ink.curve((x) => sin(x + S.win), 0, END, 'rgba(255,214,120,' + 0.55 * clamp(-S.win / 1.2, 0, 1) + ')', 0.022);
        W.blue.set(wave(cos), w0, w1, ends(w0 - 0.2, w1 + 0.2));
        blueOn = true;
        for (const k of S.found) {
          const x = COSKEYS[k] - S.win,
            y = Math.round(cos(COSKEYS[k]));
          if (x > -0.02) pins.push([x, y]);
        }
        if (S.found.length < 5) label([(narrow ? 1.9 : 1.55) - S.win, 1], 'y = cos x', blue, 0, 0.3, 52, true);
        for (const e of [-PI, PI]) if (e - S.win > -0.02 && S.found.length < 5) ink.line([e - S.win, -1.15], [e - S.win, 1.15], blue, true, 0.02);
      } else if ((st === 'up' || (st === 'end' && !last)) && S.grow > 0) {
        // The new curve is drawn from the left, the old one gives way.
        const g = tau * S.grow;
        ink.curve(sin, 0, g, 'rgba(255,214,120,.55)', 0.022);
        W.main.set((x) => [x, sin(x) + S.up, Z], 0, g);
        if (g < tau) {
          W.blue.set((x) => [x, -cos(x), Z], g, tau);
          blueOn = true;
        }
        KEYS.forEach((x) => {
          if (x > g + 1e-6) return;
          const y = sin(x);
          if (Math.abs(S.up) > 0.05) ink.line([x, y], [x, y + S.up], white, true, 0.022);
          pins.push([x, y + S.up]);
        });
        if (S.grow === 1) S.up === 1 ? label([H, 2], 'y = 1 + sin x', gold, 1.5, 0.12, 52, true) : S.up === 0 && label([H, 1], 'y = sin x', gold, 0, 0.36, 52, true);
        main = true;
      } else if (st === 'flip' || st === 'up') {
        ink.curve(cos, 0, tau, 'rgba(140,220,244,.55)', 0.022);
        W.blue.set((x) => [x, S.flip * cos(x), Z], 0, tau);
        KEYS.forEach((x) => {
          const y = cos(x);
          if (Math.abs(y) > 0.1 && S.flip < 0.95) ink.line([x, y], [x, y * S.flip], white, true, 0.022);
          pins.push([x, y * S.flip]);
        });
        if (S.flip === 1) label([tau, 1], 'y = cos x', blue, 0, 0.36, 52, true);
        else if (S.flip === -1) label([PI, 1], 'y = −cos x', blue, 0, 0.36, 52, true);
        blueOn = true;
      }
      pins.forEach(([x, y], i) => {
        m.beads[i].visible = true;
        m.beads[i].position.set(x, y, Z + 0.05);
      });
      if (!main) W.main.hide();
      if (!blueOn) W.blue.hide();
      if (!arcOn) W.arc.hide();
      m.knobs.forEach((k, i) => {
        k.visible = st === 'five';
        k.position.set(S.mid[i], sin(S.mid[i]), Z + 0.05);
      });
      hits.points.forEach((p, i) => ink.burst(p, (now - hitAt - i * hits.step) / 800, st === 'cosfive' || st === 'flip' ? blue : gold, hits.points.length > 6 ? 0.7 : 1.2));
      ink.flush();
    }

    // ---- QA ----
    const V = (x, y) => new T.Vector3(x, y, 0);
    const add = page.test;
    function drag(d, pts) {
      check(d.enabled(), '这一步还不能拖 ' + S.step);
      d.onStart?.(V(...pts[0]));
      for (const p of pts.slice(1)) d.onDrag(V(...p));
      d.onEnd(true);
    }
    const round = (a, b) => {
      const out = [];
      for (let x = a; x < b; x += 0.1) out.push([hub[0] + 0.8 * cos(x), 0.8 * sin(x)]);
      return [...out, [hub[0] + 0.8 * cos(b), 0.8 * sin(b)]];
    };
    const at = (step) => check(S.step === step, '应在 ' + step + '，现在 ' + S.step);
    add('开场先问；转一半停住', () => {
      check(page.rowCount() === 1, '开场不对');
      drag(turn, round(0, 2));
      at('turn');
      check(Math.abs(S.th - 2) < 1e-6, '转角不对');
    });
    add('转满一圈', () => (drag(turn, round(2, tau)), at('open'), check(page.has('def'), '没有定义')));
    add('拉一半停住', () => (drag(open, [[-1.5, 0], [1, 0]]), at('open'), check(S.phi > 0.3 && S.phi < 1.2, '没停在半路')));
    add('拉开成波', () => (drag(open, [[0, 0], [6, 0]]), at('match')));
    add('再转一圈画出曲线', () => (drag(turn, round(0, tau)), at('slide'), check(page.has('T'), '没有描点')));
    add('倒着拖不够；拖过 2π', () => {
      drag(slide, [[2, 0], [4, 0]]);
      at('slide');
      drag(slide, [[7, 0], [0, 0], [-1.4, 0]]);
      at('again');
      once.onTap();
    }, 1.4);
    add('五个点：没挪对不往下走', () => {
      at('five');
      drag(five[0], [[1, 0], [H + 0.05, 0]]);
      at('five');
      drag(five[2], [[3.6, 0], [3 * H, 0]]);
      drag(five[1], [[2.4, 0], [PI, 0]]);
      at('cos');
      check(worst(S.mid) < 0.021, '五点连线偏差过大');
    });
    add('余弦：推过头停住，退回吸住', () => {
      drag(shift, [[4, 0], [2, 0]]);
      at('cos');
      drag(shift, [[2, 0], [2.4, 0]]);
      at('cosfive');
    }, 2.2);
    add('余弦五个点', () => {
      choose(0.8, cos(0.8));
      choose(0, -1);
      check(!S.found.length, '点错也算');
      COSKEYS.forEach((x) => choose(x + 0.1, cos(x)));
    }, 2.6);
    add('−cos x', () => (at('flip'), drag(flip, [[0, 1], [0, -1.05]]), at('up')), 2);
    add('1 + sin x', () => {
      drag(up, [[2, 0], [2, 0.5]]);
      at('up');
      drag(up, [[2, 0.5], [2, 1.02]]);
      at('end');
    });
    add('答：再转一圈', () => (drag(turn, round(0, 3)), at('end'), drag(turn, round(3, tau)), check(page.done && page.has('answer'), '没有答完'), drag(slide, [[4, 0], [2, 0]]), drag(turn, round(0, 1)), check(Math.abs(S.win - 3) < 1e-6, '答完后转不动轮子')));
    add('回看与重来', () => {
      const want = ['turn', 'turn', 'turn', 'match', 'again', 'five', 'cosfive', 'cosfive', 'flip', 'up', 'done'];
      const rows = [...ui.controls.querySelectorAll('.ac-board .ac-row')];
      check(rows.length === want.length, '板书条数不对 ' + rows.length);
      rows.forEach((r, i) => {
        r.click();
        check(page.reviewing && S.step === want[i], '第 ' + i + ' 条回看的画面不对：' + S.step);
      });
      page.reset();
      check(S.step === 'turn' && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.42, d: 0.26, h: 0.15 },
      view: { elev: 28.6, azim: 0, lookY: 0.1, frameMargin: 1.0, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        leaveMath = mathOwn(group);
        page.mount(u);
        page.later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        m.tick(Math.min(0.1, (now - last) / 1000));
        last = now;
        if (glide) {
          const g = glide,
            k = clamp((now - g.at) / g.ms, 0, 1);
          S[g.key] = g.from + (g.to - g.from) * T.MathUtils.smoothstep(k, 0, 1);
          dirty = true;
          if (k === 1) {
            glide = null;
            g.then?.();
          }
        }
        if ((dirty || stir || now - hitAt < 850 + hits.points.length * hits.step) && now - lastDraw > 15) {
          draw(now);
          dirty = false;
          lastDraw = now;
        }
        cue.update(S.step);
        page.update();
        lay();
      },
      dispose() {
        leaveMath?.();
        page.dispose();
        if (stage) stage.calm = wasCalm;
        cue.dispose();
        api.dispose();
        m.dispose();
      },
      debug: { S, redraw, qa: page.qa, parts: () => ({ board: m.board, m }) },
    };
  },
};
