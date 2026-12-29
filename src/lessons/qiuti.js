// 必修第二册 8.3.2 球的体积: 由球的表面积推导体积 (图8.3-5) and 例4 (圆柱容球).
// The world: a glass ball that just fits a glass cylinder, a copper kettle, a wooden round to cut.
// The student measures first (a ball of water fills two thirds of the cylinder), recalls how cutting a circle
// finely gives its area, then does the same to the ball: small cones with their tips at O, their bases the sphere.
import * as T from 'three';
import { mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { apparatus, baseY, tankX, tankZ, studyX, studyZ, studyY, clamp01 } from './kit/qiutiScene.js';
import './kit/yuxian.css';

const lerp = T.MathUtils.lerp,
  clamp = T.MathUtils.clamp,
  smooth = (t) => T.MathUtils.smoothstep(t, 0, 1);
const view = [0, 0.51, 1],
  frontDir = [0, 0.17, 1];
// The ball's height once it is clear of the cylinder, and where it hangs while it pours.
const CLEAR = baseY + 3.08,
  HANG = baseY + 3.3;
const opening = '玻璃球正好放进圆筒：上下、四周都贴着。球的体积是圆筒的几分之几？';
const answer = 'V<sub>球</sub> ∶ V<sub>圆柱</sub> = {4|3}πR³ ∶ 2πR³ = {2|3}，和水量出来的一样。<br>球的体积是圆筒的三分之二。';

export default {
  id: 'qiuti',
  fig: '圆柱容球',
  title: '球的体积',
  flow: 'explore',
  ask: opening,
  need: '圆筒的底面半径是 R，高是 2R。球的表面积是 4πR²。',
  conclusion: {
    page: 124,
    rect: [52, 312, 538, 385],
    crops: [
      { page: 123, rect: [82, 601, 498, 699] },
      { page: 124, rect: [52, 312, 538, 385] },
      { page: 124, rect: [53, 534, 533, 758] },
      { page: 125, rect: [64, 48, 451, 193] },
    ],
    quote: '由于球的体积就是这 n 个“小锥体”的体积之和，而这 n 个“小锥体”的底面积之和就是球的表面积。因此，球的体积 V球 = ⅓S球R = ⅓ × 4πR² · R = ⁴⁄₃πR³。',
    why: '小锥体的底面是球面上的小块，有一点弯。把它当成平底的棱锥来算，体积差一点；网格越细，底面越平，高越接近 R，差的就越少，取极限，约等号变成等号。圆筒的体积是 πR² · 2R = 2πR³，所以球是圆筒的三分之二。',
    src: '人教A版必修第二册，第117至119页。',
  },
  create({ camera, aim }) {
    let leaveMath = null;
    const group = new T.Group(),
      rig = new T.Group();
    group.add(rig);
    rig.scale.setScalar(0.045);
    const m = apparatus(rig);
    const fresh = () => ({
      step: 'fill',
      kettle: 0, // the kettle's swing over the ball
      filling: false,
      inner: 0, // the water in the ball, as a part of it
      depth: 0, // the water in the cylinder
      spilling: false,
      x: tankX,
      y: baseY + 1,
      z: tankZ,
      tilt: 0,
      mark: false, // the 2/3 line lit
      disc: false, // the wooden round
      cut: 0,
      focus: 0, // 0 the bench, 1 the ball alone in front
      glass: 1,
      math: false, // the ball is divided
      spread: 0,
      turn: 0,
      level: 0,
      measuring: false,
      joined: 0,
      glow: 0,
    });
    const S = fresh();
    let stage, wasCalm, last, cue;
    let since = 0,
      breath = 0,
      burstAt = -Infinity,
      glide = null;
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
      leash: 0.45,
      snapshot: () => ({ ...S }),
      restore: settle,
      onReset() {
        settle(fresh());
        page.say('球的体积是圆筒的几分之几？', '先用水量一量。点水壶，把玻璃球灌满。');
      },
    });
    const { say, note, held, caught } = page;
    const live = (...steps) => !page.done && !page.reviewing && !glide && steps.includes(S.step);
    function settle(state, inHand) {
      if (!inHand) cue?.pointer.up(null, { type: 'pointercancel' });
      cue?.reset();
      glide = null;
      burstAt = -Infinity;
      const was = S.focus;
      Object.assign(S, state);
      draw();
      if (was !== S.focus || !inHand) look();
    }
    function look() {
      aim(S.focus ? frontDir : view);
      if (stage?.viewChanged) stage.resetView();
    }
    function enter(step, big, small) {
      S.step = step;
      since = performance.now();
      look();
      draw();
      say(big, small);
    }
    // Something finishes a move the student began.
    function run(ms, tick, end) {
      glide = { at: performance.now(), ms, tick, end };
    }
    function flash(x, y, z, freq) {
      burstAt = performance.now();
      m.spark.position.set(x, y, z);
      sfx.ding(freq, { gain: 0.055, decay: 0.8 });
    }
    const count = () => 4 * 2 ** Math.round(S.cut * 4);

    function draw() {
      const f = S.focus,
        tall = f > 0 || S.step === 'lift' ? 1.42 : 1;
      m.frame.scale.y = tall;
      m.frame.position.y = 1.33 * tall;
      // The round stands before the ball's cradle; it is as wide as the cylinder.
      m.disc.visible = S.disc && f < 0.5;
      m.disc.position.set(tankX + 2.22, 1.12, tankZ + 0.8);
      m.disc.rotation.x = 0.28;
      m.disc.scale.setScalar(1 - smooth(f * 2.2));
      const a = -0.93 + S.cut * 1.82;
      m.knife.visible = S.step === 'cut' && !page.reviewing;
      m.knife.position.set(0.98 * Math.sin(a), 0.064, 0.98 * Math.cos(a));
      m.knife.rotation.y = a;
      m.sectors(count());
      m.bench.scale.setScalar(1 - 0.62 * f);
      m.bench.position.set(-3.08 * f, 0, -2.2 * f);
      for (const k of m.marks) k.txt.visible = k.tick.visible = f < 0.5 && !S.disc;
      m.rest.visible = f < 0.5;
      m.ball.position.set(lerp(S.x, -0.27, f), S.y + 0.25 * f + S.spread * 1.02, lerp(S.z, 0, f));
      m.ball.scale.setScalar(1 + 0.47 * f);
      m.ball.rotation.z = -S.tilt;
      m.caption.rotation.x = -0.66 + f * 0.42;
      // The glass thins while the cones inside are the thing to see.
      m.glass.opacity = 0.05 + 0.15 * S.glass;
      m.rim.value = 0.3 + 0.7 * S.glass;
      m.ballShadow.position.x = studyX;
      m.ballShadow.visible = f < 0.5 && Math.abs(S.x - studyX) < 0.05;
      m.core.visible = S.math;
      m.dial.visible = S.math && (S.step === 'grid' || (page.done && f === 1));
      m.sample.visible = false;
      // Opened, the ball takes the room: the knob moves out in front of the pieces.
      m.dial.position.set(-1.24 - 0.95 * S.spread, -0.5, 0.08 + 0.5 * S.spread);
      m.dial.rotation.z = -S.turn * 1.8;
      m.pick.visible = ['askCone', 'askBases', 'askV'].includes(S.step);
      m.jarPick.visible = ['askCyl', 'back'].includes(S.step) || (page.done && f === 1);
      m.pick.scale.setScalar(1.02);
      m.discPick.visible = S.step === 'askCircle';
      if (S.math) m.setMath(S.level, S.spread, S.joined, S.glow, S.glass, S.measuring);
      m.setWater(S.depth, 0, false, Infinity);
      m.pour(S.kettle, S.filling);
      m.setInner(S.inner);
      m.spill(S.spilling, baseY + S.depth);
      m.marks[1].tick.material.color.set(S.mark ? '#ffc83d' : '#415a58');
      m.marks[1].tick.material.emissive.set(S.mark ? '#c98923' : '#000000');
    }

    // ---- Measure: one ballful of water, poured into the empty cylinder ----
    function fill() {
      run(
        2600,
        (t) => {
          S.kettle = smooth(t / 0.22) - smooth((t - 0.8) / 0.2);
          S.filling = t > 0.22 && t < 0.78;
          S.inner = smooth((t - 0.22) / 0.56);
        },
        () => enter('lift', '球灌满了：这些水的体积，就是球的体积。', '倒进空圆筒，会到哪条刻度？先猜，再抓住球，往上提出筒口。'),
      );
    }
    function pourOut() {
      const x0 = S.x,
        y0 = S.y;
      let x1, y1;
      say('一球水，倒进空圆筒。', '看水面停在哪条刻度。');
      run(
        4300,
        (t) => {
          const p = Math.min(1, t / 0.75);
          if (p < 1 || x1 === undefined) {
            const a = smooth(p / 0.18),
              u = smooth((p - 0.2) / 0.58);
            S.x = lerp(x0, tankX - 0.3, a);
            S.y = lerp(y0, HANG, a);
            // Tipped until the mouth is under the water, then on round as it empties, so every drop runs out.
            S.tilt = 1.9 * a + (Math.PI - 1.9) * u - Math.PI * smooth((p - 0.82) / 0.18);
            S.spilling = p > 0.2 && p < 0.8;
            S.inner = 1 - u;
            // One ball of water spread over the cylinder's base πR²: depth = (4/3 πR³) / (πR²) = 4/3 R.
            S.depth = (4 / 3) * u;
            if (p === 1) (x1 = S.x), (y1 = S.y);
          }
          if (p === 1) {
            const u = smooth((t - 0.75) / 0.25);
            S.x = lerp(x1, studyX, u);
            S.z = lerp(tankZ, studyZ, u);
            S.y = lerp(y1, studyY, u) + 0.36 * Math.sin(Math.PI * u);
          }
        },
        () => {
          S.mark = true;
          flash(tankX + 0.97, baseY + 4 / 3, 0.45, 1056);
          S.step = 'askCyl';
          note('measure', '量一量', '一球水倒进空圆筒，水面停在筒高的 {2|3} 处：球的体积是圆筒的三分之二。');
          enter('askCyl', '水停在 {2|3}：球的体积是圆筒的三分之二。', '为什么？圆筒的体积会算，用 R 写出来是多少？算好了，点圆筒对一对。');
        },
      );
    }
    function cylinder() {
      S.mark = false;
      S.disc = true;
      sfx.ding(784, { gain: 0.055, decay: 0.9 });
      note('cyl', '圆筒', '底面半径是 R，高是 2R：V<sub>圆柱</sub> = πR² · 2R = 2πR³。');
      enter('cut', 'V<sub>圆柱</sub> = 2πR³。球的体积还不会算，只知道表面积是 4πR²。', '先想圆：怎么由周长得到面积？握住刀，向右拖，把圆切细。');
    }

    // ---- The circle, from its circumference ----
    function cutDone() {
      S.cut = 1;
      enter('askCircle', '切得越细，每块越像三角形：高接近 r，底边合起来接近周长。', '那么圆的面积等于周长乘什么？想好了，点圆片对一对。');
    }
    function circle() {
      sfx.ding(880, { gain: 0.055, decay: 0.9 });
      note(
        'circle',
        '圆的面积',
        '把圆分成许多小扇形，分得越细，越近似于三角形，高越接近 r，底边合起来是周长。S<sub>圆</sub> = {1|2} × 2πr × r = πr²。',
        '小扇形越细越像三角形：<br>S<sub>圆</sub> = {1|2} × 周长 × r = πr²。',
      );
      enter('divide', 'S<sub>圆</sub> = {1|2} × 周长 × r = πr²：由周长，得到了面积。', '由球的表面积，也能得到体积吗？点玻璃球，照样把它分细。');
    }

    // ---- The ball, from its surface ----
    function divide() {
      aim(frontDir);
      S.math = true;
      run(
        1900,
        (t) => {
          S.focus = smooth(t / 0.6);
          S.glass = 1 - smooth((t - 0.55) / 0.45);
        },
        () => {
          S.disc = false;
          S.step = 'pull';
          note('grid', '分割', '把球 O 的表面分成 n 个小网格，连接球心 O 和每个小网格的顶点，整个球体就被分割成 n 个“小锥体”。');
          enter('pull', '球面分成 96 个小网格，顶点都连到球心 O。', '球被分成了什么样的块？抓住球，往外拉开看看。');
        },
      );
    }
    function pulled() {
      S.spread = 1;
      const c = m.ball.position;
      flash(c.x, c.y, c.z + 0.2, 880);
      enter('close', '每块都是一个“小锥体”，尖朝着 O，底面是一小块球面。', '底面有点弯，不能直接用锥体公式。先往球心推，把它们合拢。');
    }
    function closed() {
      const from = S.spread;
      run(260, (t) => (S.spread = from * (1 - smooth(t))), () => {
        S.measuring = true;
        sfx.clink({ freq: 840, gain: 0.04 });
        enter('grid', `取出一块，削平底面，当棱锥算：高 h 约是 ${height(0)}R，比 R 短一点。`, '网格再细一些，底面和高会怎样？捏住铜旋钮，向右拧，看放大镜里。');
      });
    }
    const height = (level) => m.pieces[level].data.foot.length().toFixed(3);
    // All the flat-based pyramids together, as a part of the ball.
    const whole = (level) => ((m.pieces[level].data.volume / ((4 * Math.PI) / 3)) * 100).toFixed(1) + '%';
    const cells = (level) => m.pieces[level].data.cells.length;
    function setTurn(t) {
      const v = clamp01(t);
      // The knob has three notches; near one, it drops in.
      const near = Math.round(v * 2) / 2;
      S.turn = caught(Math.abs(v - near) < 0.09, 620 + near * 200) ? near : v;
      const level = Math.round(S.turn * 2);
      if (level !== S.level) {
        S.level = level;
        if (S.step === 'grid') say(`${cells(level)} 格：高约是 ${height(level)}R；这些棱锥合起来，是球的 ${whole(level)}。`, level < 2 ? '再向右拧。' : '松开手。');
      }
      draw();
    }
    function fine() {
      S.turn = 1;
      S.level = 2;
      enter('askCone', `${cells(2)} 格：底面几乎是平的，高约是 ${height(2)}R，合起来是球的 ${whole(2)}。`, '越分越接近。一个小锥体，底面积记作 S₁，体积约是多少？想好了，点球对一对。');
    }
    function cone() {
      sfx.ding(880, { gain: 0.055, decay: 0.9 });
      note(
        'height',
        '一个小锥体',
        `n 越大、每个小网格越小，“小锥体”的底面就越平，越近似于棱锥，高越近似于 R（1536 格时约是 ${height(2)}R）：V₁ ≈ {1|3}S₁R。`,
        '网格越细，底面越平，高越接近 R：<br>V₁ ≈ {1|3}S₁R。',
      );
      S.measuring = false;
      enter('askBases', '一个小锥体：V₁ ≈ {1|3}S₁R。每个的高都接近 R。', '1536 个加起来：{1|3}(S₁ + S₂ + …)R。括号里合起来是什么？想好了，点球面。');
    }
    function bases() {
      run(
        900,
        (t) => {
          S.spread = 0.48 * Math.sin(Math.PI * t);
          S.joined = smooth((t - 0.4) / 0.6);
          S.glow = Math.sin(Math.PI * t);
        },
        () => {
          S.spread = S.glow = 0;
          S.step = 'askV';
          sfx.ding(988, { gain: 0.066, decay: 1.1 });
          note(
            'surface',
            '合起来',
            `球的体积就是这 n 个“小锥体”的体积之和，它们的底面积之和就是球的表面积。网格越细，差得越少；取极限，约等号变成等号：<span style="white-space:nowrap">V<sub>球</sub> = {1|3}S<sub>球</sub>R</span>。`,
            '底面合起来，正好是整个球面：<br>V<sub>球</sub> = {1|3}S<sub>球</sub>R。',
          );
          enter('askV', '底面合起来，正好是整个球面：V<sub>球</sub> = {1|3}S<sub>球</sub>R。', '球的表面积是 4πR²。球的体积是多少？算好了，再点一次球。');
        },
      );
    }
    function volume() {
      const c = m.ball.position;
      flash(c.x, c.y, c.z + 1.2, 1056);
      S.step = 'back';
      note('formula', '球的体积', '<b class="ac-b">V<sub>球</sub> = {1|3}S<sub>球</sub>R = {1|3} × 4πR² · R = {4|3}πR³</b>。', 'V<sub>球</sub> = {1|3} × 4πR² · R = {4|3}πR³。');
      enter('back', 'V<sub>球</sub> = {1|3} × 4πR² · R = {4|3}πR³。', '圆筒的体积是 2πR³。球是它的几分之几？算好了，点左边的圆筒对一对。');
    }
    function back() {
      aim(view);
      run(
        1500,
        (t) => {
          S.focus = 1 - smooth(t);
          S.glass = smooth((t - 0.4) / 0.6);
        },
        () => {
          S.math = false;
          S.joined = 0;
          S.mark = true;
          S.step = 'done';
          flash(tankX + 0.97, baseY + 4 / 3, 0.45, 1175);
          note('arch', '圆柱容球', '阿基米德发现，圆柱容球时，球的体积是圆柱的三分之二，表面积也是圆柱（连上下底）的三分之二。', '阿基米德请亲友把圆柱容球<br>刻在自己的墓碑上。');
          page.finish(answer);
          last = { ...S };
          draw();
          look();
        },
      );
    }

    // ---- After the answer: the ball can be opened again, and put back ----
    const PLAY = ['拉开，合拢，拧旋钮换网格，随便看。', '点左边的圆筒，回到桌上。'];
    // Taking hold of the opened ball while a row is looked back at: play goes on from there.
    function open() {
      if (!page.reviewing) return;
      page.resume();
      Object.assign(S, { step: 'done', measuring: true, joined: 0, glow: 0, glass: 0, disc: false });
      draw();
      say(...PLAY);
    }
    function again() {
      if (page.reviewing) {
        page.resume();
        settle(last);
      }
      Object.assign(S, { math: true, level: 0, turn: 0, spread: 0, joined: 0, measuring: false });
      aim(frontDir);
      run(1400, (t) => ((S.focus = smooth(t / 0.6)), (S.glass = 1 - smooth((t - 0.5) / 0.5))), () => {
        S.measuring = true;
        draw();
        look();
        say(...PLAY);
      });
    }
    function home() {
      page.resume();
      aim(view);
      run(1200, (t) => ((S.focus = 1 - smooth(t)), (S.glass = smooth(t))), () => {
        Object.assign(S, last);
        draw();
        look();
        say(answer);
      });
    }

    // ---- Drags and taps ----
    const free = () => page.done && !glide && S.focus === 1;
    let grab = null;
    const start = (p) => {
      if (page.done) open();
      grab = p && { p: p.clone(), y: S.y, cut: S.cut, turn: S.turn, spread: S.spread };
    };
    const knife = held({
      obj: m.knife,
      plane: 'xy',
      offset: tankZ,
      enabled: () => live('cut'),
      hint: '握住刀，向右拖',
      onStart: start,
      onDrag(p) {
        const v = clamp01(grab.cut + (p.x - grab.p.x) / 1.68);
        S.cut = caught(v > 0.94) ? 1 : v;
        const n = count();
        if (S.cut > 0.03) say(`切成 ${n} 块：高约是 ${Math.cos(Math.PI / n).toFixed(3)}r，底边合起来约是周长的 ${((n * Math.sin(Math.PI / n)) / Math.PI).toFixed(3)}。`, n < 64 ? '再向右拖，切得更细。' : '松开手。');
        draw();
      },
      onEnd(moved) {
        if (S.cut === 1) cutDone();
        else if (moved) say(`才切成 ${count()} 块，每块的底边还是弯的。`, '握住刀，再向右拖，切得更细。');
      },
    });
    const knob = held({
      obj: m.dial,
      plane: 'xy',
      offset: tankZ,
      enabled: () => live('grid') || free(),
      hint: '捏住旋钮，向右拧',
      onStart: start,
      onDrag: (p) => setTurn(grab.turn + (p.x - grab.p.x) / 1.28),
      onEnd() {
        const near = Math.round(S.turn * 2) / 2;
        S.turn = near;
        if (S.step === 'grid' && near === 1) return fine();
        draw();
      },
    });
    const ball = held({
      obj: m.ball,
      plane: 'xy',
      cueTarget: m.globe,
      offset: tankZ,
      enabled: () => live('lift', 'pull', 'close') || free(),
      hint: () => ({ lift: '抓住球，往上提出筒口', pull: '抓住球，往外拉开', close: '按住小锥体，往球心推' })[S.step] || (free() ? '往外拉开，往里合拢' : ''),
      onStart(p) {
        start(p);
        if (grab) {
          const c = (grab.c = m.ball.position.clone());
          grab.out = Math.hypot(p.x - c.x, p.y - c.y);
        }
      },
      onDrag(p) {
        // While the water runs, and once it has, this hold of the ball is over.
        if (glide || !(['lift', 'pull', 'close'].includes(S.step) || free())) return;
        if (S.step === 'lift') {
          S.y = clamp(grab.y + p.y - grab.p.y, baseY + 1, HANG);
          draw();
          if (S.y >= CLEAR) {
            caught(true);
            pourOut();
          }
          return;
        }
        // Outward from where the ball was held opens it, inward closes it.
        const c = grab.c;
        let d = Math.hypot(p.x - c.x, p.y - c.y) - grab.out;
        if (S.step === 'pull') d = Math.hypot(p.x - grab.p.x, p.y - grab.p.y);
        const v = clamp01(grab.spread + d / 1.1);
        S.spread = caught(v > 0.92 || v < 0.1) ? Math.round(v) : v;
        if (page.done) S.measuring = S.spread === 0;
        draw();
      },
      onEnd(moved) {
        if (glide) return;
        if (S.step === 'lift') {
          if (S.y >= CLEAR || !moved) return;
          // Let go inside the cylinder: the ball settles back to the bottom.
          const y = S.y;
          run(300, (t) => (S.y = lerp(y, baseY + 1, t * t)), () => say('球还没出筒口，又落回去了。', '抓住球，一直往上提，提出筒口。'));
        } else if (S.step === 'pull') {
          if (S.spread > 0.5) return pulled();
          const from = S.spread;
          run(280, (t) => (S.spread = from * (1 - smooth(t))), () => moved && say('拉得还不够开。', '抓住球，再往外拉。'));
        } else if (S.step === 'close') {
          if (S.spread < 0.5) return closed();
          const from = S.spread;
          run(240, (t) => (S.spread = lerp(from, 1, smooth(t))), () => moved && say('还散着。', '按住外面的小锥体，往球心推。'));
        }
      },
    });
    const tap = (obj, steps, onTap, hint) => ({
      obj,
      release: true,
      enabled: () => live(...[steps].flat()),
      onTap: () => performance.now() - since > 450 && onTap(),
      hint,
      cuePulse(v) {
        breath = v / 0.09;
      },
    });
    const taps = [
      {
        ...tap(m.kettle, 'fill', fill, '点水壶，把球灌满'),
        cueStrength: 0.03, // a lift of the copper, not a white glow
        cuePulse(v) {
          breath = v / 0.03;
        },
      },
      tap(m.discPick, 'askCircle', circle, '点圆片，对一对'),
      tap(m.pick, ['askCone', 'askBases', 'askV'], () => ({ askCone: cone, askBases: bases, askV: volume })[S.step](), '点球，对一对'),
      { ...tap(m.jarPick, [], () => ({ askCyl: cylinder, back, done: home })[S.step](), () => (page.done ? '点圆筒，回到桌上' : '点圆筒，对一对')), enabled: () => live('askCyl', 'back') || free() },
      { ...tap(m.globe, [], () => (page.done ? again() : divide()), () => (S.step === 'divide' ? '点玻璃球，画网格' : page.done && !S.focus ? '点玻璃球，再打开看' : '')), enabled: () => live('divide') || (page.done && !glide && !free()) },
    ];
    const api = draggable(rig, [knife, knob, ball], { taps });
    cue = mathActionCue(camera, api, api, () => {
      if (page.reviewing || glide || (page.done && S.focus)) return null;
      if (page.done) return m.globe;
      return {
        fill: m.kettle, lift: m.ball, askCyl: m.jarPick, cut: m.knife, askCircle: m.discPick, divide: m.globe, pull: m.ball,
        close: m.ball, grid: m.dial, askCone: m.pick, askBases: m.pick, askV: m.pick, back: m.jarPick,
      }[S.step];
    });

    // ---- QA ----
    const P = (x, y, z = 0) => new T.Vector3(x, y, z);
    const { test, check } = page;
    function drag(d, ...path) {
      check(d.enabled(), '这一步还不能拖：' + S.step);
      d.onStart(path[0]);
      for (const q of path.slice(1)) d.onDrag(q);
      d.onEnd(true);
    }
    const land = () => {
      if (!glide) return;
      const g = glide;
      glide = null;
      g.tick(1);
      draw();
      g.end();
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
    test('灌满，没提出筒口会落回去', () => {
      touch('fill');
      waits('lift', '先猜');
      drag(ball, P(0, 0), P(0, 1));
      land();
      waits('lift', '落回去');
      check(S.y === baseY + 1 && S.depth === 0, '没落回筒底');
    }, 0.2);
    test('提出筒口不松手，水停在 2/3', () => {
      ball.onStart(P(0, 0));
      ball.onDrag(P(0, 1.2));
      ball.onDrag(P(0, 2.4));
      const g = glide;
      ball.onDrag(P(0, 2.5));
      check(g && glide === g, '倒水时再动一下，又从头倒');
      land();
      check(Math.abs(S.depth - 4 / 3) < 1e-9 && S.inner === 0, '水面不在 2/3');
      ball.onDrag(P(0, 3));
      check(S.spread === 0 && S.y === studyY, '倒完水，手里的球还在动');
      waits('askCyl', '三分之二');
    }, 0.4);
    test('写出圆筒体积，切圆', () => {
      touch('askCyl');
      waits('cut', '2πR³');
      drag(knife, P(0, 0), P(0.6, 0));
      waits('cut', '才切成');
      drag(knife, P(0, 0), P(0.8, 0), P(1.7, 0));
      waits('askCircle', '乘什么');
      check(!page.has('circle'), '没等学生想就写了公式');
      touch('askCircle');
    }, 0.4);
    test('画网格，拉开，合拢', () => {
      touch('divide');
      waits('pull', '96 个');
      drag(ball, P(0.3, 1.4), P(0.5, 1.4));
      land();
      waits('pull', '不够开');
      drag(ball, P(0.3, 1.4), P(1.6, 1.4));
      waits('close', '尖朝着 O');
      const c = m.ball.position;
      drag(ball, P(c.x + 1.8, c.y), P(c.x + 0.4, c.y));
      land();
      waits('grid', '比 R 短');
    }, 0.4);
    test('拧旋钮，高越来越接近 R', () => {
      let v = 0,
        h = 0;
      for (const p of m.pieces) {
        check(p.data.volume > v && p.data.volume < (4 * Math.PI) / 3 && p.data.foot.length() > h && p.data.foot.length() < 1, '体积和高没有从下方趋近');
        v = p.data.volume;
        h = p.data.foot.length();
      }
      drag(knob, P(0, 0), P(0.66, 0));
      check(S.step === 'grid' && S.level === 1, '拧到一半不对');
      drag(knob, P(0, 0), P(0.66, 0));
      waits('askCone', 'S₁');
    }, 0.4);
    test('一个、全部、球的体积', () => {
      touch('askCone');
      waits('askBases', '合起来是什么');
      touch('askBases');
      waits('askV', '整个球面');
      touch('askV');
      waits('back', '几分之几');
    }, 0.4);
    test('回到圆筒，答完', () => {
      touch('back');
      check(page.done && page.has('answer') && S.focus === 0 && page.rowCount() === 10, '没有答完 ' + page.rowCount());
    }, 0.6);
    test('走完还能打开球、再放回去', () => {
      again();
      land();
      check(free(), '打不开');
      drag(ball, P(0.3, 1.4), P(1.8, 1.4));
      check(S.spread === 1, '拉不开');
      drag(knob, P(0, 0), P(1.3, 0));
      check(S.level === 2, '拧不动');
      home();
      land();
      check(S.focus === 0 && !S.math, '放不回去');
    }, 0.4);
    test('回看每一行，拖动中重来', () => {
      const steps = ['fill', 'askCyl', 'cut', 'divide', 'pull', 'askBases', 'askV', 'back', 'done', 'done'];
      const now = { cyl: 'askCyl', circle: 'askCircle', height: 'askCone' };
      [...document.querySelectorAll('.ac-row')].forEach((row, i) => {
        row.click();
        check(page.reviewing && (S.step === steps[i] || Object.values(now).includes(S.step)), `第 ${i + 1} 行回看不对：${S.step}`);
      });
      page.reset();
      touch('fill');
      ball.onStart(P(0, 0));
      page.reset();
      ball.onDrag(P(0, 2.4));
      ball.onEnd(true);
      check(S.step === 'fill' && S.inner === 0 && S.y === baseY + 1 && page.rowCount() === 1, '重来以后，手里的拖动还在算');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.96,
      size: { w: 0.35, d: 0.21, h: 0.2 },
      view: { azim: 0, elev: 27, lookY: 0.4, frameMargin: 1.0 },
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
          if (!stage?.viewChanged) aim(view);
        });
      },
      update() {
        const now = performance.now();
        if (glide) {
          const g = glide,
            t = clamp01((now - g.at) / g.ms);
          g.tick(t);
          draw();
          if (t >= 1 && glide === g) {
            glide = null;
            g.end();
          }
        }
        const pulse = (now - burstAt) / 600;
        m.spark.visible = pulse >= 0 && pulse < 1;
        if (m.spark.visible) m.spark.scale.setScalar(0.35 + 1.45 * pulse);
        // What is to be tapped breathes.
        const b = page.done || page.reviewing || glide ? 0 : breath;
        m.kettle.children[0].material.forEach?.((x) => x.emissive?.setRGB(0.12 * b * (S.step === 'fill'), 0.055 * b * (S.step === 'fill'), 0.016 * b * (S.step === 'fill')));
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
      debug: { S, qa: page.qa, m, parts: () => ({ ground: rig }) },
    };
  },
};
