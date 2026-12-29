// 选择性必修第二册 5.1.2 · 导数的概念及其几何意义（第 65–69 页），用的是课本自己的高台跳水。
// 时间拖到哪，人就停在哪；他的重心有多高，曲线就画到多高。一秒那一刻有多快，由两边的割线逼出来。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makePool, U, SX, across, h, dh, landing, G, gold, blue, white, red, FRONT, TOP, BASE } from './kit/tiaotaiScene.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';

const clamp = T.MathUtils.clamp,
  peak = 2.8 / 9.8,
  NEAR = 0.06; // closer than this a hand cannot aim; P goes the rest of the way itself
const dir = [0, Math.sin(0.42), Math.cos(0.42)];
const opening = '跳水运动员起跳后 1 秒，有多快？是在往上还是往下？';
// The textbook's minus sign.
const num = (v, d = 2) => {
  const s = Math.abs(v).toFixed(d),
    z = Number(s) === 0;
  return z ? '0' : (v < 0 ? '−' : '') + (Number.isInteger(Number(s)) && d <= 2 ? String(Math.round(Math.abs(v))) : s);
};
const hit = num(-dh(landing), 1); // how fast he meets the water
const answer = `h′(1) = −7：起跳后 1 秒，他在往下落，速度大小是 7 m/s，还不到入水时 ${hit} m/s 的一半。`;
const secant = (q) => (h(q) - h(1)) / (q - 1);
const steady = (t) => h(1) - 7 * (t - 1);
const fresh = () => ({ step: 'watch', p: 0, seen: 0, q: 1.5, r: 0.5, l: 0.5, u: 0, tn: 1, lens: 0, far: 1, t0: 1, lo: 1, hi: 1, top: false, draw: 1 });

export default {
  id: 'daoshu',
  fig: '高台跳水',
  title: '导数的几何意义',
  flow: 'explore',
  ask: opening,
  need: '只看运动员的重心离水面有多高：h(t) = −4.9t² + 2.8t + 11，t 是起跳后的秒数。',
  conclusion: {
    page: 71,
    rect: [64, 349, 392, 451],
    crops: [
      { page: 71, rect: [64, 349, 392, 451] },
      { page: 71, rect: [64, 686, 540, 772] },
      { page: 72, rect: [54, 53, 536, 152] },
      { page: 72, rect: [54, 151, 380, 257] },
    ],
    quote:
      '如果当点 P(x, f(x)) 沿着曲线 y = f(x) 无限趋近于点 P₀(x₀, f(x₀)) 时，割线 P₀P 无限趋近于一个确定的位置，这个确定位置的直线 P₀T 称为曲线 y = f(x) 在点 P₀ 处的切线……函数 y = f(x) 在 x = x₀ 处的导数 f′(x₀) 就是切线 P₀T 的斜率 k₀……在点 P₀ 附近，曲线 y = f(x) 可以用点 P₀ 处的切线 P₀T 近似代替。',
    why: '平均变化率是割线的斜率；P 从两边逼近 P₀，割线锁到同一条直线上，这条极限位置的直线就是切线，它的斜率就是导数。放大到足够近，曲线和切线分不开，所以能以直代曲。',
    src: '人教A版选择性必修第二册，第66至69页。',
  },
  create({ aim, camera }) {
    const group = new T.Group(),
      narrow = innerWidth < 760,
      m = makePool(group),
      ink = m.ink;
    const frame = new T.Mesh(new T.BoxGeometry(narrow ? 21.8 * U : 20.6 * U, 15.4 * U, narrow ? 9 * U : 7 * U), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    frame.position.y = 7.7 * U;
    frame.raycast = () => {};
    group.add(frame);

    const S = fresh();
    let ui,
      stage,
      wasCalm,
      leaveMath = null,
      dirty = true,
      last = performance.now(),
      lastDraw = -Infinity,
      hitAt = -Infinity,
      hitOn = [0, 0],
      glide = null,
      pausing = false; // the numbers have stopped and are being read
    const redraw = () => (dirty = true);
    // The sentence is set into the blue tiles of the pool wall.
    const cx = 3.1,
      strip = inkStrip({ parent: m.board, position: new T.Vector3(cx, (TOP - 0.2 + BASE) / 2, FRONT + 0.02), width: narrow ? 15 : 15.6, ink: '#ffffff', soft: '#ffe3a0', halo: 'rgba(8,38,56,0.95)' });
    const page = mathPage({
      question: opening,
      sentence: strip,
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore(snap) {
        glide = null;
        pausing = false;
        Object.assign(S, snap);
        redraw();
      },
      leash: 1.4,
      onReset() {
        glide = null;
        pausing = false;
        hitAt = -Infinity;
        Object.assign(S, fresh());
        aim(dir);
        redraw();
        page.say('起跳后 1 秒，他有多快？', '先看他怎么跳：按住金点，往右拖。');
      },
    });
    const { say, check } = page;
    // A row remembers the picture it speaks of, not the step that comes after it.
    function note(id, head, html, view) {
      const keep = JSON.parse(JSON.stringify(S));
      Object.assign(S, fresh(), view);
      page.note(id, head, html);
      Object.assign(S, keep);
    }
    const on = (...steps) => !glide && !pausing && !page.reviewing && steps.includes(S.step);
    function flash(p, freq = 880) {
      hitAt = performance.now();
      hitOn = p;
      sfx.ding(freq, { gain: 0.05, decay: 1.1 });
    }
    // One value runs to its place, and then the page waits again.
    function move(key, to, ms, then, wait = 0, even = false) {
      glide = { key, from: S[key], to, at: performance.now() + wait, ms, then, even };
    }

    // ---- 1. The dive, as slowly as the student likes ----
    const watch = {
      enabled: () => on('watch'),
      hint: () => (on('watch') ? '按住金点，左右拖' : ''),
      onDrag(p) {
        S.p = clamp(p.x / SX, 0, landing);
        if (page.caught(S.p > landing - 0.02)) S.p = landing;
        S.seen = Math.max(S.seen, S.p);
        redraw();
      },
      onEnd() {
        if (S.p < landing) return S.seen < 0.05 ? say('起跳后 1 秒，他有多快？', '先看他怎么跳：按住金点，往右拖。') : say(S.p < peak - 0.03 ? '还在往上，可是越来越慢。' : S.p < peak + 0.06 ? '到最高点了，正要往下掉。' : '往下落，越来越快。', '接着往右拖，一直拖到入水。');
        sfx.clink({ freq: 420, gain: 0.05 });
        S.step = 'right';
        S.q = 1;
        note('watch', '跳水', '起跳后上升得越来越慢，到最高点以后下落得越来越快。', { step: 'watch', p: 1.4, seen: landing });
        say('上去越来越慢，下来越来越快。', '1 秒那一刻呢？先看 1 到 1.5 秒：把 P 推向 P₀。');
        // Time runs back to one second and stops there; then half a second more parts P from P₀.
        move('p', 1, 1000, () => {
          flash(G(1, h(1)));
          move('q', 1.5, 500);
        }, 300);
      },
    };

    // ---- 2 & 3. Average speed, from both sides ----
    const far = () => Math.abs(S.q - 1);
    const push = {
      enabled: () => on('right', 'left'),
      hint: () => (on('right', 'left') ? '按住 P，沿曲线推向 P₀' : ''),
      onDrag(p) {
        const side = S.step === 'right' ? 1 : -1;
        let d = clamp(side * (p.x / SX - 1), NEAR, side > 0 ? landing - 1 : 1);
        page.caught(d <= NEAR);
        S.q = 1 + side * d;
        if (side > 0) S.r = Math.min(S.r, d);
        else S.l = Math.min(S.l, d);
        redraw();
      },
      onEnd() {
        if (far() > NEAR + 1e-6) return say('割线 P₀P 的斜率是 ' + num(secant(S.q)) + '。', '这 ' + num(far()) + ' 秒里，平均每秒掉 ' + num(-secant(S.q)) + ' 米。P 再近一点呢？');
        S.u = Math.log10(NEAR);
        say('Δt 越来越小。', '看右上角：斜率停在哪儿？');
        // The numbers stop, and stay until they have been read.
        const next = S.step === 'right' ? fromRight : locked;
        move('u', -3.4, 1900, () => {
          pausing = true;
          page.later(1800, () => {
            pausing = false;
            next();
          }, true);
        }, 0, true);
      },
    };
    function fromRight() {
      note('avg', '平均速度', '在 1 ≤ t ≤ 1 + Δt 这段时间里，平均速度 {Δh|Δt} 就是割线 P₀P 的斜率。Δt = 0.5 时是 −9.45 m/s。', { step: 'right', p: 1 });
      S.step = 'left';
      S.r = S.u = 0;
      S.q = 1;
      sfx.clink({ freq: 780, gain: 0.05 });
      say('时间越短，斜率越靠近 −7。', '从左边来呢？把 P 从 0.5 秒推向 P₀。');
      move('q', 0.5, 450);
    }
    function locked() {
      S.step = 'near';
      S.l = S.u = 0;
      S.q = 1;
      S.draw = 0;
      flash(G(1, h(1)), 988);
      note('limit', '瞬时速度', '平均速度 {Δh|Δt} = −4.9Δt − 7。当 Δt 无限趋近于 0 时，−4.9Δt 也无限趋近于 0，所以不论从哪一边，平均速度都无限趋近于 −7。t = 1 s 时的瞬时速度就是 −7 m/s。', { step: 'left', q: 0.7, r: 0, l: 0.3, p: 1 });
      note('tangent', '切线', '当点 P 沿着曲线无限趋近于点 P₀ 时，割线 P₀P 无限趋近于一个确定的位置，这个确定位置的直线 P₀T 称为曲线在点 P₀ 处的<b>切线</b>。', { step: 'near', r: 0, l: 0, p: 1 });
      note('meaning', '导数的几何意义', 't = 1 s 时的瞬时速度，叫做 h(t) 在 t = 1 处的导数，记作 h′(1)。它就是切线 P₀T 的斜率：h′(1) = −7。', { step: 'near', r: 0, l: 0, p: 1 });
      say('两边逼出同一条直线：切线。', '1 秒那一刻就是 −7 m/s。往右拖亮点：要是一直这么快呢？');
      move('draw', 1, 1300);
    }

    // ---- 4. Someone who keeps that speed ----
    const near = {
      enabled: () => on('near'),
      hint: () => (on('near') ? '按住亮点，往右拖' : ''),
      onDrag(p) {
        S.tn = clamp(p.x / SX, 1, 1.6);
        redraw();
      },
      onEnd() {
        const gap = steady(S.tn) - h(S.tn);
        if (S.tn < 1.03) return say('红影子从 1 秒起，一直按 7 m/s 掉。', '往右拖，看他和真人差多少。');
        if (S.tn < 1.3) return say('红影子一直按 7 m/s 掉，才差 ' + num(gap) + ' 米。', '接着往右拖，差得越来越多吗？');
        S.step = 'lens';
        S.lens = 0.001;
        S.far = S.tn;
        say('离 1 秒远了，差出 ' + num(gap) + ' 米。', '离 1 秒很近呢？拧放大镜，把 P₀ 附近放大。');
        redraw();
      },
    };

    // The student turns the glass up; the bend goes out of the curve.
    const LENS = [10.7, 10.1],
      RING = 2.3,
      A0 = -Math.PI + 0.45,
      A1 = -0.45,
      turnOf = (k) => A0 + (A1 - A0) * k;
    const zoom = page.held({
      obj: m.grips[2],
      plane: 'xy',
      offset: 0.1,
      enabled: () => on('lens'),
      hint: () => (on('lens') ? '按住圈上的亮点，往右拧' : ''),
      onDrag(p) {
        const a = Math.atan2(p.y - LENS[1], p.x - LENS[0]);
        S.lens = clamp(((a > Math.PI / 2 ? a - 2 * Math.PI : a) - A0) / (A1 - A0), 0.001, 1);
        if (page.caught(S.lens > 0.96)) S.lens = 1;
        // Back to one second as the glass opens: what is looked at now is close by.
        S.tn = Math.min(S.tn, 1 + (S.far - 1) * (1 - T.MathUtils.smoothstep(S.lens, 0, 0.25)));
        redraw();
      },
      onEnd() {
        if (S.lens < 1) return say('放大 ' + Math.round(64 ** S.lens) + ' 倍，' + (S.lens < 0.34 ? '还看得出两条线。' : '两条线快分不开了。'), '接着拧，放到最大。');
        S.step = 'sweep';
        flash(LENS, 1046);
        note('straight', '以直代曲', '在点 P₀ 附近，曲线可以用点 P₀ 处的切线 P₀T 近似代替。', { step: 'sweep', r: 0, l: 0, p: 1, lens: 1 });
        say('离 1 秒够近，曲线和切线分不开。', '每一刻都有一条切线。拖着 P₀ 沿曲线走。');
        redraw();
      },
    });

    // ---- 5. A tangent for every moment ----
    const sweep = page.held({
      obj: m.grips[1],
      plane: 'xy',
      offset: 0.1,
      enabled: () => on('sweep', 'back') || (page.done && !glide),
      hint: () => (on('sweep', 'back') || page.done ? '按住 P₀，沿曲线拖' : ''),
      onStart() {
        if (page.done) {
          if (page.reviewing) {
            page.resume();
            say(answer);
          }
          Object.assign(S, fresh(), { step: 'done', p: 1, r: 0, l: 0, t0: S.step === 'done' ? S.t0 : 1 });
        }
        redraw();
      },
      onDrag(p) {
        S.lens = 0;
        const was = S.t0;
        S.t0 = clamp(p.x / SX, 0.02, landing - 0.03);
        const flat = Math.abs(S.t0 - peak) < 0.03,
          home = S.step === 'back' && Math.abs(S.t0 - 1) < 0.03;
        if (page.caught(flat || home)) S.t0 = flat ? peak : 1;
        S.lo = Math.min(S.lo, S.t0);
        S.hi = Math.max(S.hi, S.t0);
        if (flat || (was - peak) * (S.t0 - peak) < 0) S.top = true;
        redraw();
      },
      onEnd() {
        if (page.done) return;
        const k = dh(S.t0);
        if (S.step === 'back') {
          if (S.t0 !== 1) return say('现在停在 ' + num(S.t0) + ' 秒。', '把 P₀ 拖回 1 秒。');
          S.step = 'done';
          flash(G(1, h(1)), 988);
          page.finish(answer);
          return redraw();
        }
        if (S.top && S.hi > 1.5 && S.lo < 0.2) {
          note('rate', '切线刻画变化', 'h′(t) > 0：曲线上升。h′(t) = 0：曲线比较平坦，几乎没有升降。h′(t) < 0：曲线下降。切线越陡，变化得越快。', { step: 'sweep', r: 0, l: 0, p: 1, t0: peak });
          note('derived', '导函数', '当 t 变化时，h′(t) 就是 t 的函数，称它为 h(t) 的<b>导函数</b>，简称导数。', { step: 'sweep', r: 0, l: 0, p: 1, t0: 1.6 });
          S.step = 'back';
          sfx.clink({ freq: 820, gain: 0.05 });
          return say('朝上在升，放平在最高点，朝下在落。', '把 P₀ 拖回 1 秒：他在往上还是往下？比入水时快还是慢？');
        }
        if (S.t0 === peak) {
          flash(G(peak, h(peak)));
          return say('最高点，切线是平的：h′ = 0。', S.lo < 0.2 ? '这一刻不升也不降。往右拖，一直拖到快入水。' : '这一刻不升也不降。再往左，他刚起跳时呢？');
        }
        if (k > 0) return say('切线朝上：他还在往上升。', S.top ? (S.hi > 1.5 ? '再往左，拖到刚起跳。' : '往右拖，一直拖到快入水。') : '往右拖，切线什么时候变平？');
        say('切线朝下：他在往下落。', S.top && S.lo < 0.2 ? '接着往右拖，快到水面，切线变得多陡？' : S.top ? '再往左拖，拖到他刚起跳。' : '往左拖，切线什么时候变平？');
      },
    });
    // One point of light, three jobs in turn.
    const jobs = [watch, push, near],
      job = () => jobs.find((j) => j.enabled());
    let held = null;
    const hand = page.held({
      obj: m.grips[0],
      plane: 'xy',
      offset: 0.1,
      enabled: () => !!job(),
      hint: () => job()?.hint() || '',
      onStart: () => (held = job()),
      onDrag: (p) => held?.onDrag(p),
      onEnd: () => held?.onEnd(),
    });
    const drags = [hand, zoom, sweep];
    const api = draggable(m.board, drags, { hold: true });
    const focus = { watch: m.P, right: m.P, left: m.P, near: m.P, lens: m.knob, sweep: m.P0, back: m.P0 };
    const cue = mathActionCue(camera, api, api, () => (glide || pausing || page.busy || page.reviewing || page.done ? null : focus[S.step]));

    // ---- Drawing ----
    const big = narrow ? 1.75 : 1.34,
      faint = 'rgba(255,255,255,.92)';
    const label = (p, s, col, dx = 0, dy = 0, size = 58, it = false) => ink.label(p, s, col, dx * (narrow ? 1.3 : 1), dy * (narrow ? 1.3 : 1), size * big, it);
    // The figures that prove it stand on the pale wood: deep, bold, with a soft light round them.
    const DEEP = { [blue]: '#043f5e', [red]: '#961405' },
      proofs = [];
    const proof = (p, s, col, dx, dy, size) => proofs.push([p[0] + dx * (narrow ? 1.3 : 1), p[1] + dy * (narrow ? 1.3 : 1), s, DEEP[col], size * big]);
    function writeProofs() {
      const g = ink.ctx;
      for (const [x, y, s, col, size] of proofs.splice(0)) {
        g.save();
        g.translate(x, y);
        g.scale(1 / 150, -1 / 150);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = `700 ${Math.round(size * 1.12)}px "Times New Roman",Times,serif`;
        g.fillStyle = col;
        g.shadowColor = 'rgba(255,240,212,.95)';
        g.shadowBlur = size * 0.34;
        for (let i = 0; i < 2; i++) g.fillText(s, 0, 0);
        g.restore();
      }
    }
    const span = (t, k, a, b) => {
      // The part of a line through (t, h(t)) that stays between the water and the top of the picture.
      const lo = Math.max(a, k < 0 ? t + (12.9 - h(t)) / k : k > 0 ? t + (0.3 - h(t)) / k : a),
        hi = Math.min(b, k < 0 ? t + (0.3 - h(t)) / k : k > 0 ? t + (12.9 - h(t)) / k : b);
      return [lo, hi];
    };
    function draw(now) {
      ink.clear();
      const st = S.step,
        W = m.wires,
        D = m.divers,
        chord = st === 'right' || st === 'left',
        sweeping = st === 'sweep' || st === 'back' || st === 'done';
      if (S.u < 0) S.q = 1 + (st === 'right' ? 1 : -1) * 10 ** S.u;
      // Axes: seconds along the water, metres up beside the dive.
      const w = 0.055;
      ink.line([0, 0.05], [12.2, 0.05], faint, false, w);
      for (const s of [0.14, -0.04]) ink.line([12.2, 0.05], [11.95, 0.05 + s], faint, false, w);
      ink.line([0, 0.05], [0, 12.9], faint, false, w);
      ink.line([0, 12.9], [0.13, 12.6], faint, false, w);
      ink.line([0, 12.9], [-0.13, 12.6], faint, false, w);
      label([12.2, 0.05], 't/s', white, -0.15, 0.5, 56, true);
      label([0, 12.9], 'h/m', white, -0.76, 0, 56, true); // on the left: the slope is written on the right
      for (const t of [0.5, 1, 1.5]) {
        ink.line(G(t, 0.05), G(t, 0.3), faint, false, w);
        label(G(t, 0), String(t), white, 0, 0.62, 50);
      }
      for (const y of [5, 10]) {
        ink.line([0, y], [0.22, y], faint, false, w);
        label([0, y], String(y), white, y > 9 ? 0.6 : 0.46, 0, 50);
      }

      // Where the divers are.
      const now1 = st === 'watch' || S.p !== 1 ? S.p : st === 'near' || st === 'lens' ? S.tn : sweeping ? (S.tn > 1 ? S.tn : S.t0) : 1;
      D.real.pose(now1);
      D.real.group.position.set(across(now1), h(now1), 0);
      m.wet(now1);
      const two = chord && far() > 0.012 && S.p === 1;
      D.then.group.visible = two;
      if (two) {
        D.then.pose(S.q);
        D.then.group.position.set(across(S.q), h(S.q), -0.52);
      }
      const even = S.tn > 1.004;
      D.even.group.visible = even;
      if (even) {
        D.even.pose(S.tn);
        D.even.group.position.set(across(S.tn), steady(S.tn), -0.52);
      }

      // The curve grows out of the height of his centre of mass.
      const seen = st === 'watch' ? Math.max(S.seen, 0.001) : landing;
      W.curve.set((t) => [t * SX, h(t), 0.08], 0, seen, (t) => (st === 'watch' ? (t <= S.p ? 0.45 + 0.55 * Math.exp(-(S.p - t) / 0.35) : 0.25) : 1));
      ink.line([across(now1), h(now1)], G(now1, h(now1)), 'rgba(255,214,120,.75)', true, 0.032);

      const line = (wire, t, k, a, b, grow = 1, force = 1) => {
        const [lo, hi] = span(t, k, a, b),
          c = t + ((lo + hi) / 2 - t) * grow,
          half = ((hi - lo) / 2) * grow;
        wire.set((x) => [x * SX, h(t) + k * (x - t), 0.1], c - half, c + half, (x) => clamp(Math.min(x - (c - half), c + half - x) / 0.09, 0.1, 1) * force);
        return [lo, hi];
      };
      // Every chord that has been passed stays as a thread of light: they all lean in on one line.
      const gather = st === 'near' ? T.MathUtils.smoothstep(S.draw, 0, 0.8) : 0;
      if (S.p === 1 && (chord || (st === 'near' && S.draw < 1))) {
        for (const [min, side] of [[S.r, 1], [S.l, -1]])
          for (let d = 0.5; d > 0.03; d -= 0.125) {
            if (d < min + 0.01) break;
            const k = secant(1 + side * d) * (1 - gather) - 7 * gather,
              [lo, hi] = span(1, k, 0.6, 1.5);
            ink.line(G(lo, h(1) + k * (lo - 1)), G(hi, h(1) + k * (hi - 1)), 'rgba(120,226,255,.9)', false, 0.036);
          }
      }
      if (chord && S.p === 1 && S.q !== 1) {
        const k = secant(S.q),
          d = far(),
          P = G(S.q, h(S.q)),
          side = Math.sign(S.q - 1);
        line(W.secant, 1, k, Math.min(1, S.q) - 0.3, Math.max(1, S.q) + 0.3);
        ink.line([across(S.q), h(S.q)], P, 'rgba(140,220,244,.75)', true, 0.032);
        if (d > 0.09) {
          ink.line(G(1, h(1)), G(S.q, h(1)), white, false, 0.036);
          ink.line(G(S.q, h(1)), P, white, false, 0.036);
          label(G((1 + S.q) / 2, h(1)), 'Δt', white, 0, side > 0 ? 0.55 : -0.55, d > 0.24 || side > 0 ? 54 : 0, true);
          if (Math.abs(h(S.q) - h(1)) > 0.8) label(G(S.q, (h(1) + h(S.q)) / 2), 'Δh', white, side * 0.7, 0, 54, true);
          label(P, 'P', white, side > 0 ? -0.6 : 0.4, side > 0 ? -0.4 : 0.62, 62, true);
        }
        // Both numbers side by side: how short the time is, how steep the chord is.
        const fine = d < NEAR + 1e-6;
        label([10, 12.4], 'Δt = ' + (side < 0 ? '−' : '') + (fine ? d.toFixed(d < 0.0095 ? 4 : 3) : d.toFixed(2)), white, 0, 0, 66);
        proof([10, 11.25], num(k, fine ? 3 : 2) + ' m/s', blue, 0, 0, 92);
      } else if (st === 'near' && S.draw < 1) {
        // The chord does not go away: it turns into the tangent where it lies.
        W.secant.set((x) => [x * SX, h(1) - 7 * (x - 1), 0.1], 0.8, 1.2, (x) => clamp(Math.min(x - 0.8, 1.2 - x) / 0.09, 0.1, 1) * (1 - S.draw));
      } else W.secant.hide();
      // What each side came to stays in sight.
      if (st === 'left' && S.p === 1) proof([10, 10.1], 'Δt = 0.0004，−7.002', blue, 0, 0, 60);
      if (st === 'near' && S.tn === 1) {
        proof([10, 12.4], 'Δt = 0.0004，−7.002', blue, 0, 0, 60);
        proof([10, 11.4], 'Δt = −0.0004，−6.998', blue, 0, 0, 60);
      }

      // The slope is written on the outer side of the curve all the way, clear of the axis and of the water.
      const outside = (t, k) => {
        const s = k / SX,
          n = Math.hypot(s, 1),
          x = t * SX;
        const dx = clamp((-s / n) * (narrow ? 3.1 : 2.5), (narrow ? 3.6 : 2.3) - x, (narrow ? 11.8 : 12.3) - x),
          dy = clamp((1 / n) * (1.35 + 0.6 * clamp(k / 2.6, 0, 1)), (narrow ? 4.2 : 3.5) - h(t), (narrow ? 12.3 : 13) - h(t)),
          near = narrow ? 1.3 : 1;
        return [dx / near, dy / near];
      };
      const tangent = (st === 'near' || st === 'lens' || sweeping) && S.p === 1;
      if (tangent) {
        const t0 = sweeping ? S.t0 : 1,
          k = dh(t0),
          reach = st === 'near' ? 0.62 : 0.36,
          [lo, hi] = line(W.tangent, t0, k, t0 - Math.min(reach, 0.5), t0 + reach, st === 'near' ? 0.36 + 0.64 * S.draw : 1, st === 'near' ? S.draw : 1);
        const low = h(t0) < 5;
        if (S.draw === 1) k > 0.3 ? label(G(lo, h(t0) + k * (lo - t0)), 'T', white, -0.55, -0.1, 62, true) : low ? label(G(lo, h(t0) + k * (lo - t0)), 'T', white, 0.6, 0, 62, true) : label(G(hi, h(t0) + k * (hi - t0)), 'T', white, even ? 0.7 : 0.55, even ? 0.55 : 0.1, 62, true);
        if (!S.lens) proof(G(t0, h(t0)), 'h′' + (st === 'near' || st === 'lens' || st === 'done' && t0 === 1 ? '(1)' : '') + ' = ' + num(k), red, ...outside(t0, k), narrow && low ? 62 : 80);
        // His velocity, hanging on him: as long as the tangent is steep.
        const len = k * 0.3;
        if (Math.abs(len) > 0.12) {
          const x = across(now1) - 0.6,
            y = Math.max(h(now1), 0.35 - len), // it never dips into the water
            s = Math.sign(len);
          ink.line([x, y], [x, y + len], red, false, 0.085);
          ink.line([x, y + len], [x - 0.2, y + len - s * 0.32], red, false, 0.085);
          ink.line([x, y + len], [x + 0.2, y + len - s * 0.32], red, false, 0.085);
        }
        if (even) {
          const a = G(S.tn, h(S.tn)),
            b = G(S.tn, steady(S.tn));
          ink.line([across(S.tn), b[1]], b, 'rgba(255,150,130,.8)', true, 0.032);
          if (b[1] - a[1] > 0.25) {
            ink.line(a, b, white, false, 0.04);
            label([a[0], (a[1] + b[1]) / 2], num(b[1] - a[1]) + ' m', white, 1.1, -0.35, 58);
          }
        }
      } else W.tangent.hide();
      if (S.lens > 0) glass(S.lens);

      // Points.
      const showP = st === 'watch' || S.p !== 1 || (chord && S.q !== 1) || (st === 'near' && S.draw === 1) || S.tn > 1,
        p = st === 'watch' || S.p !== 1 ? S.p : chord ? S.q : S.tn,
        p0 = sweeping ? S.t0 : 1;
      m.P.visible = showP;
      m.P.material.color.set(st === 'watch' || S.p !== 1 || !chord ? 0xffe9a8 : 0xc9f3ff);
      m.P.position.set(p * SX, h(p), 0.16);
      m.P0.visible = S.p === 1 && st !== 'watch';
      m.P0.position.set(p0 * SX, h(p0), 0.15);
      m.grips[0].position.copy(m.P.position);
      m.grips[1].position.copy(m.P0.position);
      if (m.P0.visible) label(G(p0, h(p0)), 'P₀', white, st === 'left' || h(p0) < 5 || p0 < 0.2 ? 0.75 : -0.62, st === 'left' ? -0.05 : h(p0) < 5 ? 0.5 : -0.55, 62, true);
      m.knob.visible = st === 'lens';
      m.knob.position.set(LENS[0] + RING * Math.cos(turnOf(S.lens)), LENS[1] + RING * Math.sin(turnOf(S.lens)), 0.17);
      m.grips[2].position.copy(m.knob.position);
      ink.burst(hitOn, (now - hitAt) / 850, gold, 1.5);
      ink.flush();
      writeProofs();
    }
    // Near P₀, seen closer and closer: 64 times, and the curve has become its tangent.
    function glass(k) {
      const g = ink.ctx,
        Z = 64 ** k,
        C = LENS,
        R = RING,
        A = G(1, h(1)),
        r = Math.max(0.12, 2.3 / Z);
      g.save();
      ink.arc(A, r, 0, Math.PI * 2, white, 0.03);
      const a = Math.atan2(C[1] - A[1], C[0] - A[0]);
      for (const s of [1, -1]) ink.line([A[0] + r * Math.cos(a + s * 1.45), A[1] + r * Math.sin(a + s * 1.45)], [C[0] + R * Math.cos(a + s * 1.62), C[1] + R * Math.sin(a + s * 1.62)], 'rgba(255,255,255,.45)', false, 0.022);
      g.beginPath();
      g.arc(C[0], C[1], R, 0, Math.PI * 2);
      g.fillStyle = '#12405a';
      g.fill();
      g.save();
      g.clip();
      const w = R / (SX * Z);
      ink.curve((x) => C[1] + (h(1 + (x - C[0]) / (SX * Z)) - h(1)) * Z, C[0] - R, C[0] + R, gold, 0.13);
      ink.line([C[0] - R, C[1] + 7 * w * Z], [C[0] + R, C[1] - 7 * w * Z], red, false, 0.06);
      ink.dot(C, white, 0.16);
      g.restore();
      ink.arc(C, R, 0, Math.PI * 2, white, 0.05);
      label([C[0], C[1] - R], '×' + Math.round(Z), white, 0, 0.62, 58);
      g.restore();
    }

    // ---- QA ----
    const V = (x, y) => new T.Vector3(x, y, 0),
      add = page.test,
      at = (step) => check(S.step === step, '应在 ' + step + '，现在 ' + S.step),
      spot = (t) => G(t, h(t));
    function drag(d, ...ts) {
      check(d.enabled(), '这一步还不能拖 ' + S.step);
      if (jobs.includes(d)) d = hand;
      d.onStart?.(V(...spot(ts[0])));
      for (const t of ts.slice(1)) d.onDrag(V(...spot(t)));
      d.onEnd(true);
    }
    add('开场先问；拖一半停住', () => (check(page.rowCount() === 1, '开场不对'), drag(watch, 0, 0.6), at('watch')));
    add('拖到入水', () => (drag(watch, 0.6, 1.2, 1.81), at('right')), 3.8);
    add('从后面逼近：停在半路', () => {
      check(Math.abs(secant(1.5) + 9.45) < 1e-9 && Math.abs(secant(0.5) + 4.55) < 1e-9, '平均速度不对');
      drag(push, 1.5, 1.2);
      at('right');
      drag(push, 1.2, 1.02);
      check(!push.enabled(), '数字还在走就能拖');
    }, 5);
    add('从前面逼近', () => (at('left'), drag(push, 0.5, 0.8), at('left'), drag(push, 0.8, 0.99)), 5.6);
    add('按 7 m/s 掉的影子', () => (at('near'), check(page.has('tangent'), '没有切线'), drag(near, 1, 1.1), at('near'), drag(near, 1.1, 1.5)), 1.4);
    add('放大镜', () => {
      at('lens');
      const knob = (k) => V(LENS[0] + RING * Math.cos(turnOf(k)), LENS[1] + RING * Math.sin(turnOf(k)));
      for (const to of [0.5, 0.99]) {
        zoom.onStart(knob(0));
        zoom.onDrag(knob(to));
        zoom.onEnd(true);
        at(to < 0.9 ? 'lens' : 'sweep');
      }
    });
    add('切线走遍曲线', () => {
      at('sweep');
      check(page.has('straight'), '没有以直代曲');
      drag(sweep, 1, 0.6, 0.29);
      check(S.t0 === peak && dh(S.t0) < 1e-9, '没吸到最高点');
      drag(sweep, 0.29, 1, 1.7);
      at('sweep');
      drag(sweep, 1.7, 0.1);
      at('back');
    });
    add('答', () => (check(/往上还是往下/.test(page.saying) && !page.saying.includes('−7') && Math.abs(-dh(landing) - 14.95) < 0.01, '最后一问不对'), drag(sweep, 0.1, 1.3), at('back'), drag(sweep, 1.3, 1.01), check(page.done && page.has('answer'), '没有答完'), drag(sweep, 1, 0.5)));
    add('回看与重来', () => {
      const rows = [...ui.controls.querySelectorAll('.ac-board .ac-row')];
      check(rows.length === 10, '板书条数不对 ' + rows.length);
      rows.forEach((r) => {
        r.click();
        check(page.reviewing, '点板书没有回到那一刻');
      });
      page.reset();
      check(S.step === 'watch' && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.5, d: 0.24, h: 0.37 },
      view: { elev: 24, azim: 0, lookY: 0.47, frameMargin: 1.0, portraitBottomInset: 50 },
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
          S[g.key] = k === 1 ? g.to : g.from + (g.to - g.from) * (g.even ? k : T.MathUtils.smoothstep(k, 0, 1));
          dirty = true;
          if (k === 1) {
            glide = null;
            g.then?.();
          }
        }
        if ((dirty || now - hitAt < 900) && now - lastDraw > 15) {
          draw(now);
          dirty = false;
          lastDraw = now;
        }
        cue.update(S.step);
        page.update();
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
