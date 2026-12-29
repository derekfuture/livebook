// 必修第二册 8.6.3 · 平面与平面垂直的性质（第 159–161 页）：在屏面上弹一条墨线，怎样才和地面垂直。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { mathPage } from './kit/mathPage.js';
import { makeYard, WHITE } from './kit/mianxingScene.js';
import { N, W, H, HALF, YAW, FOLD, KMIN, KMAX, UP, even, phi, chain, leafAt, foldAt, face, onFace, inFace, against, toFloor, dot, cross, mul, plus, minus, len, unit, angle } from './kit/mianxingMath.js';
import { mathOwn } from './kit/mathPhone.js';
import './kit/mianxing.css';

const PI = Math.PI,
  R = PI / 180,
  RIGHT = PI / 2;
const clamp = T.MathUtils.clamp,
  ease = (k) => T.MathUtils.smoothstep(k, 0, 1),
  mix = (a, b, k) => a + (b - a) * k;
const deg = (v) => Math.round(v / R) + '°';
const it = (s, c) => '<i' + (c ? ' class="mx-' + c + '"' : '') + '>' + s + '</i>';
const al = it('α'),
  be = it('β'),
  ga = it('γ'),
  a = it('a', 'a'),
  b = it('b', 'b'),
  c = it('c', 'c'),
  l = it('l', 'l'),
  m_ = it('m'),
  A = it('A'),
  P = it('P');
const whole = (html) => '<span class="mx-n">' + html + '</span>';
const opening = '不用铅锤，怎样在屏面上弹出和地面垂直的线？';
const text = {
  cases: '设 ' + whole(al + ' ⊥ ' + be) + '，' + whole(al + ' ∩ ' + be + ' = ' + a) + '，' + b + ' 在 ' + be + ' 内。' + whole(b + ' ∥ ' + a) + ' 时，' + whole(b + ' ∥ ' + al) + '；' + b + ' 与 ' + a + ' 相交时，' + b + ' 与 ' + al + ' 也相交。',
  why: whole(b + ' ⊥ ' + a) + '，交点为 ' + A + '。过点 ' + A + ' 在 ' + al + ' 内作 ' + whole(c + ' ⊥ ' + a) + '，则 ' + b + '、' + c + ' 所成的角就是二面角 ' + whole(al + '-' + a + '-' + be) + ' 的平面角，' + whole(al + ' ⊥ ' + be) + '，所以 ' + whole(b + ' ⊥ ' + c) + '。又 ' + whole(b + ' ⊥ ' + a) + '，' + a + '、' + c + ' 是 ' + al + ' 内两条相交直线，所以 ' + whole(b + ' ⊥ ' + al) + '。',
  theorem: '两个平面垂直，如果一个平面内有一直线垂直于这两个平面的交线，那么这条直线与另一个平面垂直。',
  less: al + '、' + be + ' 不垂直时，' + whole(b + ' ⊥ ' + a) + '，但 ' + b + ' 不垂直于 ' + al + '。',
  inside: '过 ' + be + ' 内一点 ' + P + ' 作 ' + whole(l + ' ⊥ ' + al) + '。在 ' + be + ' 内过 ' + P + ' 作 ' + whole(b + ' ⊥ ' + a) + '，由性质定理，' + whole(b + ' ⊥ ' + al) + '。过一点只有一条直线与 ' + al + ' 垂直，所以 ' + l + ' 与 ' + b + ' 重合，' + whole(l + ' ⊂ ' + be) + '。',
  fold: '折成 ' + be + '、' + ga + ' 两个平面，仍有 ' + whole(be + ' ⊥ ' + al) + '，' + whole(ga + ' ⊥ ' + al) + '，' + whole(be + ' ∩ ' + ga + ' = ' + m_) + '。过 ' + m_ + ' 上一点 ' + P + ' 作 ' + al + ' 的垂线 ' + l + '，' + whole(l + ' ⊂ ' + be) + '，' + whole(l + ' ⊂ ' + ga) + '，所以 ' + l + ' 就是 ' + m_ + '，' + whole(m_ + ' ⊥ ' + al) + '。',
  turns: '<span class="mx-turn"><b>线线<br>垂直</b><span>判定<u>⇄</u>定义</span><b>线面<br>垂直</b><span>判定<u>⇄</u>性质</span><b>面面<br>垂直</b></span>',
  answer: '屏面和地面垂直时，在屏面上弹一条垂直于交线 ' + a + ' 的线，它就垂直于地面。',
};
// Letters are printed italic wherever they are read, so that l is never taken for 1.
const slant = (s) => s.replace(/[A-Za-zα-ω](?![^<]*>)/g, '<i>$&</i>');

const VEIL = 0.16, // how far the colours are held back until the screen is folded
  LONG = 0.7, // the chalk line c
  TOPB = H - 0.07, // b runs up to here
  TIP = 0.21; // furthest the screen can be tipped
const fresh = () => ({
  step: 'free',
  yaw: 0, // how far the whole screen is turned, to look at the angle between b and c
  side: 1, // 1 when b stands on the right half: the screen then turns its right end back, and c gets the room
  e: 0, // how far the flat screen has been folded, 0 to 1
  k: null, // turns of the six leaves once they are pushed about freely
  tau: 0,
  p: [-0.9, 0.44], // the awl and the ink marker, on β: along a from the middle, and up
  q: [0.45, 1.3],
  marks: [], // [p, q, kind]
  par: false,
  cut: false,
  bx: null, // where b stands on a
  th: 38 * R, // c on the floor, measured from square
  c: false,
  P: null,
  f: null, // the foot of the line from P: along a, and out from the screen
  l: false,
  lit: 0,
  mark: '',
  go: false, // a leaf has been pushed about
});

export default {
  id: 'mianxing',
  fig: '折屏',
  title: '平面与平面垂直的性质',
  flow: 'explore',
  ask: opening,
  conclusion: {
    page: 166,
    rect: [54, 184, 530, 224],
    crops: [
      { page: 165, rect: [62, 504, 545, 764] },
      { page: 166, rect: [52, 162, 532, 288] },
      { page: 166, rect: [52, 292, 532, 490] },
      { page: 167, rect: [62, 626, 543, 764] },
    ],
    quote: '两个平面垂直，如果一个平面内有一直线垂直于这两个平面的交线，那么这条直线与另一个平面垂直。',
    why:
      '屏面里的线有的和地面平行，有的斜着和地面相交。只有和交线 <i>a</i> 垂直的那些线，才垂直于地面。理由要用到地面内两条相交的直线：一条是 <i>a</i>，另一条是过垂足再作的 <i>c</i>。<i>b</i> 和 <i>c</i> 的夹角正是二面角的平面角，两个面垂直，它就是 90°。<br><br>' +
      '屏风拉斜以后，<i>b</i> 还垂直于 <i>a</i>，和 <i>c</i> 却不再垂直，所以两个面垂直这个条件不能少。<br><br>' +
      '反过来，过屏面上一点作地面的垂线，只有一条，它就在屏面里。六扇展平时是同一个平面，谈不上折缝这条交线。折起来，相邻两扇成了两个平面，都垂直于地面，折缝上一点的这条垂线同时在两扇里，它就是折缝。',
    src: '人教 A 版必修第二册，第 159 至 161 页。屏面、地面都按平面处理。课本的应用是在墙面上画和地面垂直的线，道理相同；折缝的结论由课本“把直线换成平面”这一问推出，课本没有直接写。课本的例 9、例 10 这里没有做。',
  },
  create({ camera }) {
    const group = new T.Group();
    const m = makeYard(group);
    const S = fresh();
    let ui,
      leave,
      stage,
      wasCalm,
      t = 0,
      last = 0;
    // Things in motion, never part of a snapshot.
    let events = [],
      hold = false,
      grab = null,
      bursts = [],
      pull = null, // the line pinched between two fingers: { u, amp }
      twang = null, // the line just let go: { u, amp, t }
      moved = false, // the marker has been moved since the last snap
      fall = 0,
      tipped = false,
      slanted = 0, // slanted tries after both kinds are known
      turning = null, // the whole screen being turned: { t, from, to }
      swept = 0;
    const UPV = new T.Vector3(0, 1, 0);
    const NEVER = -1e6,
      since = {};
    const start = (k) => (since[k] = t);
    const age = (k) => t - (since[k] === undefined ? NEVER : since[k]);
    // Only for the picture to finish what the student began; a sentence never changes by itself (DESIGN-数学 第八节).
    const after = (sec, fn) => events.push({ when: t + sec, fn });

    const page = mathPage({
      question: opening,
      sentence: m.sentence,
      leash: 0.45, // look round a little; let go and it straightens
      snapshot: () => JSON.parse(JSON.stringify(page.rowCount() ? S : fresh())),
      restore: settle,
      onReset() {
        settle(fresh());
        say(opening, '屏面和地面已经垂直。捏住墨线，提起来，松手。');
      },
    });
    const say = (big, small = '') => page.say(slant(big), slant(small));
    const note = (id, head, html, comment) => page.note(id, head, html, comment.split('<br>').map(slant).join('<br>'));
    function settle(state) {
      grab = null; // a drag cut short finds nothing
      foldYaw = null;
      slanted = 0;
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      events = [];
      bursts = [];
      hold = moved = tipped = false;
      grab = pull = twang = turning = null;
      fall = swept = 0;
      for (const k in since) delete since[k];
      Object.assign(S, state);
      stage.resetView();
    }
    function beat(freq, p) {
      bursts.push({ t, p });
      sfx.ding(freq, { gain: 0.06, decay: 1.2 });
      sfx.ding(freq * 1.5, { gain: 0.03, decay: 1.4 });
    }
    const click = () => sfx.clink({ freq: 660, gain: 0.04 });
    const thud = (g) => sfx.clink({ freq: 120, gain: g });
    const turns = () => S.k || even(FOLD * S.e);
    // Turned, it stands a little nearer, so that neither end leaves the terrace.
    const zc = () => (S.k ? -0.08 : mix(mix(-0.42, -0.25, Math.abs(S.yaw) / YAW), -0.08, ease(S.e)));
    const standing = (k = turns()) => chain(k, zc(), S.yaw);
    // The leaf that carries b is β; γ is its neighbour towards the middle, and way says on which side the two meet.
    const home = () => (S.bx === null ? 2 : leafAt(S.bx)),
      way = () => (home() < N / 2 ? -1 : 1),
      mate = () => home() - way(),
      seam = () => Math.min(home(), mate()),
      seamX = () => foldAt(seam());
    // The folds in the order they light up, outwards from the first.
    const order = () => Array.from({ length: N - 1 }, (_, j) => j).sort((i, j) => Math.abs(i - seam()) - Math.abs(j - seam()) || i - j);
    const beta = () => face(standing().leaves[home()], home(), S.tau);
    const footA = (f) => onFace(f, S.bx, 0);
    const cAlong = (f, th = S.th) => plus(mul(f.n0, Math.cos(th)), mul(f.e, Math.sin(th)));

    // ---- The stretched line: where its two ends are now, and which way it can be lifted ----
    function line(f = beta()) {
      if (S.step === 'free') return { a: onFace(f, ...S.p), b: onFace(f, ...S.q), n: f.n, ink: true };
      if (S.step === 'c') {
        const o = footA(f);
        return { a: o, b: plus(o, mul(cAlong(f), LONG)), n: UP, ink: false };
      }
      return null;
    }
    function let_go() {
      const { u, amp } = pull;
      pull = null;
      if (amp < 0.07) {
        say('提得太浅，墨没有弹上去。', '捏住线，横着再拉开一点，松手。');
        return;
      }
      twang = { u, amp, t };
      sfx.ding(196, { gain: 0.09, decay: 0.28 });
      sfx.clink({ freq: 1500, gain: 0.05 });
      after(0.035, () => {
        sfx.clink({ freq: 320, gain: 0.08 });
        start('snap');
        moved = false;
        if (S.step === 'free') snappedOnSilk();
        else if (S.step === 'c') snappedOnFloor();
      });
    }

    // ---- 一、在屏面上弹线 ----
    const kindOf = (p, q) => (p[1] === q[1] ? 'par' : p[0] === q[0] ? 'square' : 'cut');
    function snappedOnSilk() {
      const p = S.p.slice(),
        q = S.q.slice(),
        kind = kindOf(p, q),
        w = against(p, q).angle,
        knew = S.par && S.cut;
      const old = S.marks[S.marks.length - 1];
      if (old && old[0].join() === p.join() && old[1].join() === q.join()) S.marks.pop();
      S.marks.push([p, q, kind]);
      // One example of each kind stays; earlier tries give way.
      S.marks = S.marks.filter((x, i) => i === S.marks.length - 1 || !S.marks.slice(i + 1).some((y) => y[2] === x[2]));
      if (kind === 'par') S.par = true;
      else S.cut = true;
      if (S.par && S.cut) note('cases', '探究', text.cases, '屏面里的线，和 a 平行，就和地面平行；<br>和 a 相交，就和地面相交。');
      const square = S.marks.find((x) => x[2] === 'square');
      if (kind === 'square') {
        if (S.par) return found(p[0]);
        say('这条线垂直于交线 a，也和地面相交。', '再弹一条不和 a 相交的，看看。');
      } else if (kind === 'par') {
        if (square) {
          return found(square[0][0], true);
        } else if (S.cut) say('这条线平行于 a，也平行于地面。', '再弹一条。怎样摆，才和地面垂直？');
        else say('这条线平行于 a，也平行于地面。', '拖动墨斗，换个方向再弹一条。');
      } else if (!S.par && w < 24 * R) say('还差 ' + deg(w) + '，延长以后还会和 a 相交。', '转到和 a 平行，再弹一次。');
      else if (!S.par) say('这条线斜着，和屏面、地面的交线 a 相交。', '拖动墨斗，再弹一条不和 a 相交的。');
      else if (!knew) say('这条线斜着，和 a 相交，也和地面相交。', '再弹一条。怎样摆，才和地面垂直？');
      else if (slanted++) say('它和 a 成 ' + deg(w) + '，还是斜的。', '看着读数，让它和交线 a 垂直，再弹。');
      else say('它和 a 成 ' + deg(w) + '，和地面还是斜的。', '再转转墨斗。读数到多少，它才立直？');
    }
    function found(x, level) {
      hold = true;
      S.bx = x;
      S.side = x < 0 ? -1 : 1;
      S.th = -S.side * 38 * R;
      start('b');
      beat(659, footA(beta()));
      say(level ? '和 a 平行的，也平行于地面；看着立直的，是垂直于 a 的 b。它一定垂直于地面吗？' : '这条 b 垂直于交线 a，看着是立直的。一定垂直于地面吗？', '还缺一条和 a 相交的线：过 A 在地面上弹一条 c，和 a 垂直。');
      after(0.3, () => {
        turning = { t, from: 0, to: S.side * YAW };
        S.step = 'c';
        start('c');
      });
      after(1.8, () => (hold = false));
    }

    // ---- 二、为什么 ----
    function snappedOnFloor() {
      if (S.th !== 0) {
        say('c 和 a 成 ' + deg(RIGHT - Math.abs(S.th)) + '，还没有垂直。', '转一转墨斗，摆到 90°，再弹。');
        return;
      }
      S.c = true;
      start('reason');
      beat(740, footA(beta()));
      say('b、c 所成的角，就是二面角 α-a-β 的平面角。', '屏面垂直于地面，所以它是 90°。那 b 为什么垂直于地面？想好了，点 b 对一对。');
    }
    function proved() {
      hold = true;
      start('proved');
      beat(784, footA(beta()));
      note('why', '证明', text.why, 'b 和 c 的夹角就是平面角：90°。<br>b 垂直于 a，也垂直于 c，所以垂直于地面。');
      S.mark = 'theorem';
      start('theorem');
      note('theorem', '性质定理', text.theorem, '两个平面垂直，一个面内垂直于交线的直线，<br>与另一个平面垂直。');
      say('平面角是 90°，b ⊥ c；又 b ⊥ a，所以 b 垂直于地面 α。', '两个面垂直，这个条件能少吗？按住屏风上头，整面往前拉斜，看 b 和 c 的角。');
      after(1.4, () => {
        S.mark = '';
        hold = false;
        S.step = 'tip';
        start('tip');
      });
    }

    // ---- 三、少一个条件 ----
    function tipping() {
      if (tipped || S.tau < 7.5 * R) return;
      tipped = true;
      start('tipped');
      sfx.clink({ freq: 240, gain: 0.05 });
      note('less', '性质定理', text.less, 'b 还垂直于 a，却不再垂直于 c，<br>也就不垂直于地面了。');
      say('b 还垂直于 a，却不再垂直于 c。', '它就不垂直于地面了。松手，让屏风立正。');
    }
    function landed() {
      thud(0.12);
      if (S.step !== 'tip' || hold) return;
      if (!tipped) {
        say('斜得还不够，看不清。', '按住屏风上头，再往前拉一些。');
        return;
      }
      S.step = 'point';
      // P stands off b, on the same leaf: over b it would give the answer away.
      const off = Math.abs(S.bx - seamX());
      S.P = [seamX() - way() * W * (off > W / 2 ? 0.25 : 0.8), 1];
      start('point');
      say('立正以后，b 又垂直于地面了。', '屏面一斜，它就只垂直于 a。屏面上有一点 P，点它。');
    }
    function hung() {
      S.step = 'drop';
      S.f = [clamp(S.P[0] + S.side * 0.4, 0.1 - HALF, HALF - 0.1), 0.52];
      start('drop');
      sfx.whoosh({ dur: 0.4, freq: 520, gain: 0.06 });
      say('过 P 作地面的垂线 l，l 会离开屏面吗？', '从 P 拉一根线到地面。拖动线脚，找到 90°。');
    }

    // ---- 四、过一点的垂线 ----
    const footF = (f) => plus(f.o, plus(mul(f.e, S.f[0]), mul(f.n0, S.f[1])));
    function dropped() {
      const f = beta();
      if (!(S.f[0] === S.P[0] && S.f[1] === 0)) {
        const w = toFloor(minus(onFace(f, ...S.P), footF(f)));
        say('l 和地面成 ' + deg(w) + '，还不是垂线。', S.f[1] === 0 ? '它在屏面里，但还斜着。再拖。' : '接着拖线脚，让 l 和地面成 90°。');
        return;
      }
      hold = true;
      S.l = true;
      S.bx = S.P[0]; // b, drawn again: through P now, square to a
      start('l');
      beat(784, footA(f));
      say('l 垂直于地面；过 P 作 b 垂直于 a，b 也垂直于地面：l 和 b 重合。', '过 P 的垂线只有一条，所以 l 在屏面 β 里。折起来呢？按住屏风一头，往中间推。');
      note('inside', '再探究', text.inside, '过 P 作 b 垂直于 a，b 就垂直于地面；这样的线只有一条，<br>所以 l 就是 b，在屏面里。');
      after(1.4, () => {
        S.step = 'bend';
        start('bend');
        hold = false;
      });
    }

    // ---- 五、折缝 ----
    function bent() {
      if (S.e < 1) {
        if (S.e < 0.12) say('屏风还是平的，没有折起来。', '按住一头，往中间推。');
        return;
      }
      S.step = 'fold';
      start('fold');
      sfx.whoosh({ dur: 0.6, freq: 420, gain: 0.08 });
      say('一折，β、γ 成了两个平面，都还立直，交线是折缝 m。', 'm 垂直于地面吗？把 P 拖到折缝上，看 l 怎么走。');
    }
    function reached() {
      if (S.P[0] !== seamX()) {
        say('l 跟着 P 走，一直在屏面 β 里。', '接着往' + (way() < 0 ? '左' : '右') + '拖，拖到折缝上。');
        return;
      }
      hold = true;
      S.lit = 1;
      start('lit0');
      beat(880, standing().folds[seam()]);
      say('P 既在 β 里又在 γ 里，l 同时在两扇里：l 就是折缝 m。', '别的折缝，折成别的样子，也这样吗？随便按住哪一扇，拉一拉，推一推。');
      note('fold', '再探究', text.fold, 'P 在折缝上，l 同时在 β 和 γ 里，<br>所以 l 就是折缝 m，垂直于地面。');
      after(1.2, () => {
        hold = false;
        S.step = 'play';
        S.k = turns();
        start('play');
      });
    }
    const ANSWER = ['屏面和地面垂直时，在屏面上弹一条垂直于交线 a 的线，', '它就和地面垂直。每一道折缝也都垂直于地面。'];
    function bloom() {
      S.step = 'done';
      S.lit = N - 1;
      start('done');
      note('turns', '小结', text.turns, '线线、线面、面面垂直，<br>可以互相转化。');
      page.finish(text.answer);
      final = JSON.stringify(S);
      say(...ANSWER);
    }

    // ---- Dragging: everything is found from the line of sight itself ----
    let sight = null;
    const eyeRay = () => {
      m.play.updateWorldMatrix(true, false);
      const o = m.play.worldToLocal(sight.ray.origin.clone()),
        q = m.play.worldToLocal(sight.ray.origin.clone().add(sight.ray.direction));
      return { o: o.toArray(), d: unit(q.sub(o).toArray()) };
    };
    const onPlane = (n, p0) => {
      const { o, d } = eyeRay(),
        k = dot(d, n);
      if (Math.abs(k) < 1e-3) return null;
      const s = dot(minus(p0, o), n) / k;
      return s > 0 && s < 200 ? plus(o, mul(d, s)) : null;
    };
    const missBy = (p) => {
      const { o, d } = eyeRay();
      return len(cross(minus(p, o), d));
    };
    // The value in [lo, hi] that brings the held point nearest to the line of sight.
    function nearest(lo, hi, point) {
      let best = lo,
        w = Infinity;
      for (let i = 0; i <= 30; i++) {
        const v = mix(lo, hi, i / 30),
          q = missBy(point(v));
        if (q < w) (w = q), (best = v);
      }
      let s = (hi - lo) / 30;
      for (let i = 0; i < 14; i++, s /= 2)
        for (const v of [best - s, best + s])
          if (v >= lo && v <= hi) {
            const q = missBy(point(v));
            if (q < w) (w = q), (best = v);
          }
      return best;
    }
    // The hand on a pane of glass facing the reader through the point taken hold of.
    let pane = null;
    const hold_pane = (p) => {
      if (!sight) return;
      const { d } = eyeRay();
      pane = { n: d, p, from: onPlane(d, p) };
    };
    const slide = () => {
      const p = onPlane(pane.n, pane.p);
      return p && pane.from ? minus(p, pane.from) : null;
    };
    // draggable() needs some plane it can always hit; the real point comes from the functions above.
    const facing = () => {
      if (!sight) return ['xz', 0];
      const { d } = eyeRay(),
        i = [0, 1, 2].reduce((p, q) => (Math.abs(d[q]) > Math.abs(d[p]) ? q : p), 0);
      return [['yz', 'xz', 'xy'][i], Math.sign(d[i]) * 60];
    };
    const drags = [];
    function drag(obj, when, hint, { target, grow, begin, read, move, end }) {
      const item = {
        obj,
        cueTarget: target,
        cueGrow: grow,
        get plane() {
          return facing()[0];
        },
        get offset() {
          return facing()[1];
        },
        enabled: () => !hold && (page.done ? S.step === 'done' : !page.reviewing) && when(),
        hint: () => (item.enabled() ? (typeof hint === 'function' ? hint() : hint) : ''),
        onStart() {
          grab = item;
          if (stage.viewChanged) stage.resetView();
          begin?.();
        },
        onDrag() {
          if (grab !== item || !item.enabled()) return;
          const v = read();
          if (v !== null) move(v);
        },
        onEnd() {
          if (grab !== item) return;
          grab = null;
          if (item.enabled()) end?.();
          pull = null;
        },
        begin,
        move,
        end,
      };
      drags.push(item);
      return item;
    }
    const at = (...steps) => () => steps.includes(S.step);
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5;
    // b is snapped on the silk, never along a fold or a frame.
    const offFrame = (x) => {
      const j = Math.round((HALF - x) / W) * W;
      return Math.abs(HALF - x - j) < 0.11 ? HALF - j + (HALF - x < j ? 0.11 : -0.11) : x;
    };
    // Bring a nearly level or nearly square line exactly there, turning about the other end.
    function trueUp(p, o) {
      const { angle: w } = against(o, p);
      if (w < 7 * R) return [p[0], o[1]];
      if (w > 86 * R) return [o[0], p[1]];
      return p;
    }
    const onSilk = (x, y0, y1) => () => {
      const f = beta(),
        p = onPlane(f.n, f.o);
      if (!p) return null;
      const [u, v] = inFace(f, p);
      return [clamp(u, -x, x), clamp(v, y0, y1)];
    };
    const setEnd = (key, other) => (v) => {
      if (!far(v, S[other])) return;
      const was = S.p.join() + S.q.join(),
        w = trueUp(v, S[other]);
      if (w !== v && kindOf(S.p, S.q) === 'cut') click();
      S[key] = w;
      if (w[0] === S[other][0]) S.p[0] = S.q[0] = offFrame(w[0]);
      // The marker lies beyond the end of the line and must not reach into the floor.
      else if (S.p[1] > S.q[1]) S.q[1] = Math.min(S.p[1], Math.max(S.q[1], 0.08 + (0.42 * (S.p[1] - S.q[1])) / Math.hypot(S.p[0] - S.q[0], S.p[1] - S.q[1])));
      if (was !== S.p.join() + S.q.join()) moved = true;
    };
    let slot = [0, 0];
    const keepSlot = (key, read) => () => {
      const p = sight && read();
      slot = p ? [S[key][0] - p[0], S[key][1] - p[1]] : [0, 0];
    };
    const slotted = (read) => () => {
      const p = read();
      return p && [p[0] + slot[0], p[1] + slot[1]];
    };
    const raw = onSilk(2, -1, 3);
    const line_ = () => at('free', 'c')() && !S.c && (S.step === 'free' || age('c') > 0.6);
    const potDrag = drag(m.tool, line_, () => (S.step === 'c' ? '按住墨斗，在地面上转' : '按住墨斗，换个方向'), {
      target: m.tool,
      grow: false,
      begin() {
        if (S.step === 'free') keepSlot('q', raw)();
        else {
          const f = beta(),
            p = sight && onPlane(UP, f.o);
          slot = [p ? S.th - turnOf(f, p) : 0, 0];
        }
      },
      read() {
        if (S.step === 'free') return slotted(raw)();
        const f = beta(),
          p = onPlane(UP, f.o);
        return p && turnOf(f, p) + slot[0];
      },
      move(v) {
        if (S.step === 'free') setEnd('q', 'p')([clamp(v[0], -1.36, 1.36), clamp(v[1], 0.14, 1.34)]);
        else {
          // More room towards the middle of the terrace than towards its end.
          const w = S.side * clamp(S.side * v, -60 * R, 12 * R),
            k = Math.abs(w) < 4.5 * R ? 0 : w;
          if (k === 0 && S.th !== 0) click();
          if (k !== S.th) moved = true;
          S.th = k;
        }
      },
    });
    function turnOf(f, p) {
      const d = minus(p, footA(f));
      return Math.atan2(dot(d, f.e), Math.max(0.05, dot(d, f.n0)));
    }
    const awlDrag = drag(m.awl, at('free'), '按住线头，挪个地方', {
      target: m.awl,
      grow: false,
      begin: keepSlot('p', raw),
      read: slotted(raw),
      move: (v) => setEnd('p', 'q')([clamp(v[0], -1.45, 1.45), clamp(v[1], 0.08, 1.5)]),
    });
    const cordDrag = drag(m.cord, line_, '捏住墨线提起来，再松手', {
      target: [],
      begin() {
        const { a: p, b: q } = line();
        pull = { u: 0.5, amp: 0 };
        twang = null;
        if (sight) {
          // Which point of the line was pinched?
          let w = Infinity;
          for (let i = 2; i <= 8; i++) {
            const r = missBy(plus(mul(p, 1 - i / 10), mul(q, i / 10)));
            if (r < w) (w = r), (pull.u = i / 10);
          }
          hold_pane(plus(mul(p, 1 - pull.u), mul(q, pull.u)));
        }
      },
      read() {
        const d = slide();
        if (!d) return null;
        // However the hand moves off the line, the line can only lift away from the surface.
        const { a: p, b: q } = line();
        let u = minus(q, p);
        u = unit(minus(u, mul(pane.n, dot(u, pane.n))));
        return len(minus(d, mul(u, dot(d, u))));
      },
      move(v) {
        if (pull) pull.amp = 0.32 * (1 - Math.exp(-v / 0.24));
      },
      end() {
        if (pull) let_go();
      },
    });
    let handle = [0, 1.5];
    const tipDrag = drag(m.screen, at('tip'), '按住屏风上头，往前拉斜', {
      target: m.leaves[0],
      begin() {
        fall = 0;
        const f = beta(),
          p = sight && onPlane(f.n, f.o);
        handle = p ? inFace(f, p) : [0, 1.5];
        handle[1] = clamp(handle[1], 0.5, H);
      },
      read: () => nearest(0, TIP, (v) => onFace(face(standing().leaves[home()], home(), v), ...handle)),
      move(v) {
        S.tau = v;
        tipping();
      },
      end() {
        fall = 1e-4;
        if (S.tau < 0.3 * R) {
          S.tau = 0;
          fall = 0;
          landed();
        }
      },
    });
    const footDrag = drag(m.beads.Foot, at('drop'), '按住线脚，在地面上拖', {
      grow: true,
      begin() {
        const f = beta(),
          p = sight && onPlane(UP, f.o);
        slot = p ? [S.f[0] - dot(minus(p, f.o), f.e), S.f[1] - dot(minus(p, f.o), f.n0)] : [0, 0];
      },
      read() {
        const f = beta(),
          p = onPlane(UP, f.o);
        return p && [dot(minus(p, f.o), f.e) + slot[0], dot(minus(p, f.o), f.n0) + slot[1]];
      },
      move(v) {
        const was = S.f.join();
        let w = [clamp(v[0], -HALF, HALF), clamp(v[1], 0, 0.85)];
        // The foot stays on the stones.
        const f = beta(),
          room = (0.5 - f.o[2] - f.e[2] * w[0]) / f.n0[2];
        w[1] = Math.max(0, Math.min(w[1], room));
        if (Math.hypot(w[0] - S.P[0], w[1]) < 0.065) w = [S.P[0], 0];
        else if (w[1] < 0.035) w[1] = 0;
        S.f = w;
        if (w[0] === S.P[0] && w[1] === 0 && was !== w.join()) click();
      },
      end: dropped,
    });
    const pDrag = drag(m.beads.P, at('fold'), () => '按住 P，沿屏面往' + (way() < 0 ? '左' : '右') + '拖', {
      grow: true,
      begin: keepSlot('P', raw),
      read: slotted(raw),
      move(v) {
        // d: how far from the fold, inside β.
        const d = clamp((v[0] - seamX()) * -way(), 0, W - 0.06),
          was = S.P[0];
        S.P = [d < 0.05 ? seamX() : seamX() - way() * d, clamp(v[1], 0.4, 1.58)];
        if (S.P[0] === seamX() && was !== S.P[0]) click();
      },
      end: reached,
    });
    let foldFrom = 0,
      foldYaw = null,
      inward = 0,
      held = 0,
      shape = null;
    const foldDrag = drag(m.whole, at('bend'), '往中间推', {
      target: m.leaves[0],
      begin() {
        foldFrom = S.e;
        const f = beta(),
          p = sight && onPlane([0, 0, 1], [0, 0, f.o[2]]),
          x = p ? p[0] : 1;
        // Near the middle either way will do.
        inward = Math.abs(x) < 0.25 ? 0 : -Math.sign(x);
        hold_pane([x, 0.8, f.o[2]]);
      },
      read() {
        const d = slide();
        if (!d) return null;
        const x = dot(d, m.right);
        if (!inward && Math.abs(x) > 0.02) inward = Math.sign(x);
        return foldFrom + (x * inward) / 0.6;
      },
      move(v) {
        const was = S.e;
        if (foldYaw === null) foldYaw = S.yaw / (1 - ease(Math.min(1, S.e / 0.6)) || 1);
        S.e = v > 0.96 ? 1 : clamp(v, 0, 1);
        // The hand that folds it also turns it back to face the reader.
        S.yaw = foldYaw * (1 - ease(Math.min(1, S.e / 0.6)));
        if (S.e >= 0.12 && was < 0.12) say('开始折了，六扇不再是一个平面。', '接着往中间推，让它折稳。');
        if (S.e === 1 && was < 1) click();
      },
      end: bent,
    });
    const leafDrags = m.leaves.map((g, i) =>
      drag(g, at('play', 'done'), '按住这一扇，拉一拉、推一推', {
        target: g,
        begin() {
          held = i;
          shape = S.k.slice();
          hold_pane([0, 0.8, 0]);
        },
        read() {
          const d = slide();
          if (!d) return null;
          const side = chain(shape).leaves[i].mid[0] < 0 ? -1 : 1;
          // Outwards flattens the leaf, inwards or towards the reader folds it.
          return -0.95 * side * dot(d, m.right) - 0.7 * dot(d, m.up);
        },
        move(v) {
          S.go = true;
          S.k = shape.map((k, j) => clamp(k + v * [1, 0.5, 0.2, 0, 0, 0][Math.abs(j - held)], KMIN, KMAX));
          const far_ = Math.max(...S.k.map((k, j) => Math.abs(k - shape[j])));
          swept = Math.max(swept, far_);
          if (S.step === 'play' && swept > 5 * R && S.lit < N - 1 && age('lit' + (S.lit - 1)) > 0.16) {
            start('lit' + S.lit);
            sfx.ding(523 * Math.pow(2, [0, 2, 4, 7, 9][S.lit] / 12), { gain: 0.045, decay: 1 });
            S.lit++;
          }
        },
        end() {
          if (S.step !== 'play') return;
          if (swept <= 5 * R) {
            say('折缝还没怎么动。', '按住一扇，拉开一些，或者折进去一些。');
            return;
          }
          hold = true;
          // The folds not yet lit follow, one after another.
          let w = 0;
          for (let j = S.lit; j < N - 1; j++, w += 0.17)
            after(w, () => {
              start('lit' + j);
              S.lit = j + 1;
              sfx.ding(523 * Math.pow(2, [0, 2, 4, 7, 9][j] / 12), { gain: 0.045, decay: 1 });
            });
          after(w + 0.55, () => {
            hold = false;
            sfx.ding(1046, { gain: 0.06, decay: 1.8 });
            bloom();
          });
        },
      }),
    );
    let pulse = 0;
    const bTap = {
      obj: m.bPick,
      enabled: () => S.step === 'c' && S.c && !hold && !page.reviewing,
      hint: () => (bTap.enabled() ? '点 b，对一对' : ''),
      release: true,
      onTap: proved,
      cuePulse: (v) => (pulse = v * 9),
    };
    const pTap = {
      obj: m.beads.P.children.find((o) => o.userData.pick),
      enabled: () => S.step === 'point' && !hold && !page.reviewing,
      hint: () => (pTap.enabled() ? '点 P' : ''),
      release: true,
      onTap: hung,
    };
    const core = draggable(m.yard, drags, { taps: [bTap, pTap] });
    const see = (name) => (ray, e) => {
      sight = ray;
      return core[name](ray, e);
    };
    const take = see('down');
    // Between two steps, or while the board is being looked back over, a hand on the screen must not turn the book instead.
    const down = (ray, e) => back(ray) || take(ray, e) || ((hold || page.done) && ray.intersectObjects([m.whole, m.floor], true).length > 0);
    let final = null;
    function back(ray) {
      if (!page.reviewing || !final || !ray.intersectObjects([m.whole, m.floor], true).length) return false;
      page.resume();
      settle(JSON.parse(final));
      say(...ANSWER);
      return true;
    }
    const pointer = { ...core, down, move: see('move'), up: see('up') };
    const ready = () => S.step === 'free' && !S.marks.length ? true : S.step === 'c' && S.th === 0 ? true : moved && (S.step === 'free' ? S.marks.every((x) => x[2] !== kindOf(S.p, S.q)) : false);
    function current() {
      if (page.done || page.reviewing || hold || grab) return null;
      return {
        free: ready() ? m.cord : m.tool,
        c: S.c ? m.bPick : ready() ? m.cord : m.tool,
        tip: m.screen,
        point: pTap.obj,
        drop: m.beads.Foot,
        bend: m.whole,
        fold: m.beads.P,
        play: m.leaves[1],
      }[S.step];
    }
    const cue = mathActionCue(camera, pointer, core, current);

    // ---- Drawing: everything comes from S and the clock ----
    const square = (pen, o, u, v, k = 0.12) => pen.path([plus(o, mul(u, k)), plus(o, plus(mul(u, k), mul(v, k))), plus(o, mul(v, k))]);
    const between = (u, v, k) => {
      const w = angle(u, v);
      return w < 1e-3 ? u : plus(mul(u, Math.sin((1 - k) * w) / Math.sin(w)), mul(v, Math.sin(k * w) / Math.sin(w)));
    };
    const arc = (pen, o, u, v, r) => pen.path(Array.from({ length: 21 }, (_, i) => plus(o, mul(between(u, v, i / 20), r))));
    function chevrons(p, u, side) {
      const w = 0.06 * ease((t * 0.9) % 1),
        k = 0.045;
      for (let i = 0; i < 2; i++) {
        const q = plus(p, mul(u, 0.068 * i + w));
        m.pens.white.path([plus(plus(q, mul(u, -k)), mul(side, k)), q, plus(plus(q, mul(u, -k)), mul(side, -k))]);
      }
    }
    const flatOn = (n, u) => unit(cross(n, u));
    // The reading of an angle between the line p-q in the silk and a, where the two meet.
    function readAngle(f, p, q, live) {
      const { angle: w, foot } = against(p, q);
      if (foot === null) return;
      if (Math.abs(foot) > HALF) {
        // They meet far outside the picture: show which way they close in, and how fast.
        const lo = p[1] < q[1] ? p : q,
          s = Math.sign(foot - lo[0]),
          e = [lo[0] + s * 0.45, lo[1] - 0.45 * Math.tan(w)];
        m.pens.white.dash(onFace(f, ...lo), onFace(f, ...e), 0.055);
        m.read(deg(w), onFace(f, e[0] + s * 0.02, e[1] + 0.16));
        return;
      }
      const o = onFace(f, foot, 0),
        up = p[1] < q[1] ? [q[0] - p[0], q[1] - p[1]] : [p[0] - q[0], p[1] - q[1]],
        u = unit(plus(mul(f.e, up[0]), mul(f.v, up[1]))),
        s = up[0] < 0 ? -1 : 1,
        v = mul(f.e, s);
      const low = p[1] < q[1] ? p : q;
      m.pens.white.dash(o, onFace(f, ...low), 0.055);
      if (w === RIGHT) square(m.pens.white, o, u, v);
      else {
        m.fan(o, v, u, 0.26, live ? 0.45 : 0.3);
        arc(m.pens.white, o, v, u, 0.26);
      }
      m.read(deg(w), plus(o, mul(between(v, u, 0.42), w < 0.5 ? 0.56 : 0.44)));
    }
    // The marker is carried from hand to stone and back, never skipped across.
    let load = null;
    function carry(inUse, p, d, n) {
      d = unit(d);
      if (!load || Math.abs(t - load.seen) > 0.3) load = { inUse, at: NEVER };
      if (load.inUse !== inUse) load = { inUse, at: t, from: load.now };
      const k = ease((t - load.at) / 0.6);
      load.seen = t;
      load.now = k < 1 && load.from ? [plus(plus(mul(load.from[0], 1 - k), mul(p, k)), mul([0.1, 0.16, 0.3], Math.sin(PI * k))), unit(plus(mul(load.from[1], 1 - k), mul(d, k))), unit(plus(mul(load.from[2], 1 - k), mul(n, k)))] : [p, d, n];
      m.setTool(...load.now);
    }
    function draw() {
      const q = m.pens,
        step = S.step,
        idle = !grab && !hold && !page.done && !page.reviewing;
      m.clear();
      m.veil.value = VEIL * (1 - ease(S.k ? 1 : S.e));
      const yard = m.pose(turns(), S.tau, zc(), S.yaw, home()),
        f = yard.beta,
        side = S.side,
        apart = S.k ? 1 : ease(clamp(S.e / 0.4, 0, 1)), // β and γ are two planes only once the screen is folded
        last_ = step === 'done' || (step === 'play' && S.go); // the letters stay until he pushes a leaf himself

      // The line a, and the two planes' names.
      q.blue.k = q.gold.k = q.teal.k = q.white.k = q.red.k = 1;
      m.bPick.visible = step === 'c' && S.c && !hold;
      if (step === 'c' && S.c) q.gold.k += pulse;
      for (const x of yard.leaves) q.blue.line(x.right, x.left);
      if (!last_ || step === 'done') {
        const near = S.bx !== null && Math.abs(S.bx) > 0.85;
        m.at('a', plus(S.e ? onFace(f, seamX() - way() * W * (Math.abs(S.bx - seamX()) > W / 2 ? 0.3 : 0.8), 0) : onFace(f, side * 1.66, 0), plus(mul(f.n0, S.e ? 0.2 : 0.14), [0, 0.02, 0])));
        if (!last_) m.at('al', S.yaw ? [side * (near ? 0.2 : 1.42), 0.03, near ? 0.34 : 0.2] : [-1.45, 0.03, 0.3]);
        if (!last_) m.at('be', plus(mul(onFace(f, -side * 1.5, 1.5), 1 - apart), mul(onFace(f, seamX() - way() * (S.step === 'play' || S.k ? 0.47 : 0.36), 1.52), apart)));
      }

      // Ink on the silk.
      const fade = S.bx === null ? 1 : Math.max(0, 1 - age('b') / 1.4),
        fresh_ = age('snap');
      S.marks.forEach((x, i) => {
        const now = i === S.marks.length - 1 && step === 'free',
          k = now ? clamp(fresh_ / 0.09, 0, 1) : 1;
        m.stroke(onFace(f, ...x[0]), onFace(f, ...x[1]), f.n, '#0f0b08', (now ? 1 : 0.8) * fade, k, twang ? twang.u : 0.5);
      });

      // The taut line and its two ends.
      const cord = line(f);
      const live = !!cord && !(step === 'free' && S.bx !== null) && !(step === 'c' && S.c);
      m.cord.visible = m.awl.visible = live;
      if (live) {
        const { a: p0, b: p1, n, ink } = cord,
          lift = 0.022,
          s0 = plus(p0, mul(n, lift)),
          s1 = plus(p1, mul(n, lift + 0.018)),
          pen = ink ? q.ink : q.chalk;
        let amp = 0,
          u0 = 0.5;
        if (pull) (amp = pull.amp), (u0 = pull.u);
        else if (twang) {
          const w = t - twang.t;
          u0 = twang.u;
          amp = w < 0.035 ? twang.amp * (1 - w / 0.035) : 0.35 * twang.amp * Math.abs(Math.sin((w - 0.035) * 62)) * Math.exp(-(w - 0.035) * 8);
        }
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24,
            tri = u < u0 ? u / u0 : (1 - u) / (1 - u0),
            z = pull ? tri : Math.sin(PI * u);
          pts.push(plus(plus(mul(s0, 1 - u), mul(s1, u)), mul(n, amp * z)));
        }
        pen.path(pts);
        if (amp > 0.02) {
          q.faint.k = 0.5;
          q.faint.line(p0, p1);
        } else q.faint.k = 1;
        m.setCord(p0, p1);
        m.setAwl(p0, n);
        carry(true, plus(p1, mul(n, 0.002)), minus(p0, p1), n);
        if (step === 'free') {
          readAngle(f, S.p, S.q, moved || grab === potDrag || grab === awlDrag);
          if (S.p[1] === S.q[1]) {
            // Level with a: the same height at both ends.
            for (const x of [S.p[0], S.q[0]]) q.white.dash(onFace(f, x, 0), onFace(f, x, S.p[1]), 0.065);
          }
        } else {
          // c against a, on the floor.
          const o = p0,
            u = unit(minus(p1, p0)),
            v = mul(f.e, S.th < 0 ? -1 : 1);
          if (S.th === 0) square(q.white, o, u, v);
          else {
            m.fan(o, v, u, 0.24, 0.45);
            arc(q.white, o, v, u, 0.24);
          }
          m.read(deg(RIGHT - Math.abs(S.th)), plus(plus(o, mul(between(v, u, 0.45), 0.66)), [0, 0.03, 0]));
        }
        if (idle && age('snap') > 1 && !twang_busy()) {
          const mid = plus(mul(p0, 0.5), mul(p1, 0.5));
          if (ready()) {
            // What to do with it: a ghost of the line is drawn off the surface and let go, over and over.
            const k = (t * 0.55) % 1,
              h = 0.27 * (k < 0.62 ? ease(k / 0.62) : Math.max(0, 1 - (k - 0.62) / 0.05)),
              top = plus(mid, mul(n, h));
            if (h > 0.02) q.white.path([s0, top, s1]);
            if (h > 0.03) chevrons(plus(top, mul(n, 0.04)), n, unit(minus(p1, p0)));
          }
          else if (step === 'c') {
            const s = -Math.sign(S.th) || 1,
              w = mul(plus(mul(f.e, Math.cos(S.th)), mul(f.n0, -Math.sin(S.th))), s);
            chevrons(plus(plus(p1, mul(unit(minus(p1, p0)), 0.16)), plus(mul(w, 0.17), [0, 0.02, 0])), w, unit(minus(p1, p0)));
          } else {
            const d = unit(minus(p1, p0)),
              w = flatOn(n, d),
              // First level it, then set it upright: which way round is that from here?
              up = !S.par,
              g = mul(w, (up ? -w[1] * Math.sign(S.q[1] - S.p[1] || 1) : dot(w, f.v) * (S.p[1] < 0.8 ? 1 : -1)) > 0 ? 1 : -1);
            chevrons(plus(plus(p1, mul(d, 0.17)), plus(mul(g, 0.17), mul(n, 0.05))), g, d);
          }
        }
      } else {
        // Put down on the stones when it is not in use.
        carry(false, [side * 1.62, 0, 0.5], [side * -0.9, 0, 0.42], UP);
      }
      if (cord) m.spray(cord.a, cord.b, cord.n, live && twang ? age('snap') : -1, cord.ink ? '#0f0b08' : '#fbf6ea');

      // b, then c, and the angle between them.
      const A_ = S.bx === null ? null : footA(f);
      if (A_ && (!last_ || step === 'done')) {
        // The first b leaves while l is looked for; the one through P is drawn once l stands.
        const grow = step !== 'drop' ? ease(age('b') / 0.8) : S.l ? ease((age('l') - 0.35) / 0.8) : 1 - ease(age('drop') / 0.5),
          top = onFace(f, S.bx, TOPB),
          b1 = plus(mul(A_, 1 - grow), mul(top, grow));
        q.gold.line(A_, b1);
        m.bPick.position.set(...mul(plus(A_, top), 0.5));
        m.bPick.quaternion.setFromUnitVectors(UPV, new T.Vector3(...unit(minus(top, A_))));
        m.at('b', onFace(f, S.bx + side * (1 - 2 * apart) * 0.14, mix(1.4, 0.66, S.k ? 1 : ease(clamp(S.e / 0.4, 0, 1)))), grow);
        if (step === 'free' || step === 'c' || step === 'tip' || step === 'done') {
          square(q.white, A_, f.v, mul(f.e, -side));
          m.at('A', plus(plus(A_, mul(f.e, -side * mix(0.1, 0.3, Math.abs(S.yaw) / YAW))), plus(mul(f.n0, 0.14), [0, 0.02, 0])), grow);
        }
        if (S.c && (step === 'c' || step === 'tip')) {
          const n0 = f.n0,
            C = plus(A_, mul(n0, LONG));
          q.teal.line(A_, C);
          m.stroke(A_, C, UP, '#fbf6ea', 0.8);
          m.at('c', plus(C, [side * 0.1, 0.05, 0]));
          {
            const w = angle(f.v, n0),
              g = step === 'c' ? ease(age('reason') / 0.8) : 1;
            m.fan(A_, n0, f.v, 0.36, 0.6 * g);
            arc(q.white, A_, n0, f.v, 0.36);
            square(q.white, A_, n0, mul(f.e, -side));
            m.read(deg(w), plus(A_, mul(unit(plus(f.v, n0)), 0.58)), Math.abs(w - RIGHT) < 1e-6 ? WHITE : '#ffb09f');
            // Where a line square to the floor would stand.
            if (S.tau > 0.5 * R) q.red.dash(A_, plus(A_, [0, TOPB, 0]), 0.08);
          }
        }
      }

      // P and the line dropped from it.
      const beads = m.beads,
        hasP = S.P && ['point', 'drop', 'bend', 'fold'].concat(last_ ? [] : 'play').includes(step);
      beads.P.visible = !!hasP;
      beads.Foot.visible = step === 'drop' && !S.l;
      if (hasP) {
        const pp = onFace(f, ...S.P);
        m.place(beads.P, pp);
        const wall = step === 'fold' || step === 'play';
        m.at('P', plus(pp, mul(f.e, (wall ? -way() : side) * 0.14)));
        if (step === 'bend' && S.e) {
          q.red.line(pp, onFace(f, S.P[0], 0));
          square(q.white, onFace(f, S.P[0], 0), UP, mul(f.e, -way()));
          m.at('l', plus(onFace(f, S.P[0] - side * 0.1, 0.5), [0, 0, 0]));
        } else if (step === 'drop' || step === 'bend') {
          const o = footF(f),
            w = toFloor(minus(pp, o));
          if (!S.l) {
            q.red.line(pp, o);
            m.place(beads.Foot, o);
          } else {
            q.red.line(onFace(f, S.P[0], S.P[1]), onFace(f, S.P[0], 0));
          }
          const under = onFace(f, S.P[0], 0),
            down = unit(minus(under, o)),
            up = unit(minus(pp, o));
          if (w < RIGHT - 1e-6) {
            q.white.dash(o, under, 0.065);
            m.fan(o, down, up, 0.21, 0.45);
            arc(q.white, o, down, up, 0.21);
          } else {
            square(q.white, o, UP, f.e);
          }
          m.read(deg(w), plus(o, w < RIGHT - 1e-6 ? [-side * 0.24, 0.14, 0.1] : plus(mul(f.n0, 0.36), [0, 0.14, 0])));
          m.at('l', plus(mul(plus(pp, o), 0.5), S.l ? mul(f.e, -side * 0.1) : mul(m.right, side * 0.12)));
        } else if (wall) {
          q.red.line(onFace(f, S.P[0], 0), onFace(f, S.P[0], H - 0.03));
          square(q.white, onFace(f, S.P[0], 0), UP, mul(f.e, -way()));
          m.at('l', onFace(f, S.P[0] - way() * (S.P[0] === seamX() ? 0.09 : 0), H + 0.08));
          if (S.lit) {
            // The two leaves that share the fold.
            const g = ease(age('lit0') / 0.7),
              p0 = yard.folds[seam()];
            for (const x of [yard.leaves[home()], yard.leaves[mate()]]) {
              const e = len(minus(x.left, p0)) < 1e-9 ? x.right : x.left,
                p1 = plus(mul(p0, 1 - g), mul(e, g));
              q.white.path([p0, p1, plus(p1, [0, H, 0]), plus(p0, [0, H, 0])]);
            }
          }
        }
      }
      // Folding brings γ and the line m it shares with β.
      if (S.e && !last_) {
        const p = yard.folds[seam()];
        m.at('ga', plus(yard.leaves[mate()].mid, [0, 1.52, 0]), apart);
        m.at('m', plus(p, [way() * 0.1, H + 0.08, 0]), apart);
        if (!S.lit && apart > 0.5) q.white.line(p, plus(p, [0, H, 0]));
      }

      // The folds.
      if (S.lit && !(step === 'drop'))
        for (let j = 0; j < S.lit; j++) {
          const g = ease(age('lit' + j) / 0.55),
            p = yard.folds[order()[j]];
          q.blaze.line(p, plus(p, [0, (H + 0.01) * g, 0]));
          m.pool(j, p, g);
          if (last_) {
            // Square to the foot lines of both leaves it belongs to.
            for (const x of [yard.leaves[order()[j]].right, yard.leaves[order()[j] + 1].left]) square(q.white, p, UP, unit(minus(x, p)), 0.09 * g);
          }
        }

      if (idle && age(step) > 1.2) {
        if (step === 'tip') chevrons(plus(onFace(f, side * 0.9, H - 0.1), mul(f.n0, 0.1)), unit(plus(mul(f.n0, 0.75), [0, -0.66, 0])), f.e);
        else if (step === 'drop' && S.f) {
          const o = footF(f),
            u = unit(minus(A_, o));
          if (len(minus(A_, o)) > 0.2) chevrons(plus(plus(o, mul(u, 0.15)), [0, 0.01, 0]), u, unit(cross(UP, u)));
        } else if (step === 'bend') {
          if (!S.e) for (const s of [-1, 1]) chevrons(plus(onFace(f, s * (HALF - 0.12), 0.95), mul(f.n, 0.06)), mul(f.e, -s), UP);
          else for (const s of [-1, 1]) chevrons([s * (yard.span / 2 - 0.12), 0.95, yard.near + 0.05], [-s, 0, 0], UP);
        } else if (step === 'fold') chevrons(plus(onFace(f, S.P[0] + way() * 0.12, S.P[1]), mul(f.n, 0.03)), mul(f.e, way()), UP);
        else if (step === 'play') {
          const x = yard.leaves[0].right;
          chevrons([x[0] - 0.1, 0.95, x[2] + 0.1], [-1, 0, 0], UP);
        }
      }

      bursts = bursts.filter((e) => t - e.t < 0.95);
      for (const e of bursts) {
        const k = (t - e.t) / 0.95,
          r0 = 0.1 + 0.32 * ease(k),
          r1 = r0 + 0.15 * Math.pow(1 - k, 0.6);
        for (let i = 0; i < 14; i++) {
          const u = (i / 14) * 2 * PI,
            w = plus(mul(m.right, Math.cos(u)), mul(m.up, Math.sin(u)));
          q.white.line(plus(e.p, mul(w, r0)), plus(e.p, mul(w, r1)));
        }
      }
      m.flush();
    }
    const twang_busy = () => twang && t - twang.t < 0.7;

    // ---- QA ----
    const pass = (sec) => {
      for (let k = 0; k < sec * 50; k++) advance(0.02);
    };
    const gesture = (item, values) => {
      page.check(item.enabled(), '当前不能拖 ' + S.step);
      sight = null;
      grab = item;
      item.begin?.();
      for (const v of values) {
        item.move(v);
        pass(0.2);
      }
      grab = null;
      item.end?.();
      pull = null;
    };
    const snap = () => {
      gesture(cordDrag, [0.1, 0.3]);
      pass(0.2);
    };
    const plain = () => page.saying.replace(/<[^>]+>/g, '');
    const expect = (step, rows, words) => {
      page.check(S.step === step && page.rowCount() === rows, step + ' 的板书时机不对：' + S.step + ' ' + page.rowCount());
      page.check(plain().includes(words), '此刻那一句不对：' + plain());
      page.check(ui.now.querySelector('.status')?.textContent.includes(words), '提示未同步 ' + words);
    };
    page.test('开场只有问题；提得太浅弹不上', () => {
      expect('free', 1, '不用铅锤');
      gesture(cordDrag, [0.02]);
      expect('free', 1, '太浅');
      page.check(!S.marks.length, '没弹也有墨');
    });
    page.test('斜的、平行的、垂直的', () => {
      snap();
      expect('free', 1, '交线 a 相交');
      gesture(potDrag, [[-1.3, 1.1], [0.8, 0.5]]);
      page.check(S.q[1] === S.p[1], '没有吸到平行');
      snap();
      expect('free', 2, '平行于地面');
      gesture(potDrag, [[-0.65, 1.3]]);
      snap();
      expect('free', 2, '还是斜的');
      page.check(Math.abs(against(S.p, S.q).angle - RIGHT) > 2 * R, '不该是直角');
      gesture(potDrag, [[-0.88, 1.3]]);
      snap();
      expect('free', 2, '垂直于交线 a');
      page.check(S.bx === S.p[0] && offFrame(S.bx) === S.bx, 'b 的位置不对');
    });
    page.test('转过来，过 A 弹 c', () => {
      pass(7);
      expect('c', 2, '过 A 在地面上');
      page.check(S.yaw === S.side * YAW, '没有转到位');
      snap();
      expect('c', 2, '52°');
      gesture(potDrag, [-0.4, 0.3, 0.02].map((v) => v * S.side));
      snap();
      expect('c', 2, '平面角');
      const f = beta(),
        o = cAlong(f);
      page.check(Math.abs(dot(f.v, f.e)) + Math.abs(dot(f.v, o)) + Math.abs(dot(f.e, o)) < 1e-9, '三条线不两两垂直');
      pass(20);
      expect('c', 2, '点 b');
      bTap.onTap();
      expect('c', 4, 'b 垂直于地面');
      pass(2);
      expect('tip', 4, '能少吗');
    });
    page.test('拉斜，松手落回', () => {
      gesture(tipDrag, [0.05]);
      pass(2);
      expect('tip', 4, '斜得还不够');
      gesture(tipDrag, [0.06, 0.15]);
      const f = beta();
      page.check(Math.abs(dot(f.v, f.e)) < 1e-9 && angle(f.v, f.n0) < 83 * R, '斜了以后的角不对');
      expect('tip', 5, '不再垂直于 c');
      pass(1.5);
      page.check(S.tau === 0, '没有落回');
      expect('point', 5, '又垂直于地面');
      pass(5);
      expect('point', 5, '点它');
      pTap.onTap();
      expect('drop', 5, '作地面的垂线');
    });
    page.test('过 P 的垂线就是 b', () => {
      page.check(Math.abs(S.P[0] - S.bx) > 0.12, 'P 压在 b 上');
      gesture(footDrag, [[S.P[0] + 0.5, 0.3]]);
      expect('drop', 5, '还不是垂线');
      gesture(footDrag, [[S.P[0] + 0.2, 0.01]]);
      expect('drop', 5, '但还斜着');
      gesture(footDrag, [[S.P[0] + 0.02, 0.03]]);
      expect('drop', 6, 'l 和 b 重合');
      page.check(Math.abs(toFloor(minus(onFace(beta(), ...S.P), footF(beta()))) - RIGHT) < 1e-9, 'l 不垂直于地面');
      pass(1.5);
      expect('bend', 6, '在屏面 β 里');
    });
    page.test('折起来，P 走到折缝', () => {
      page.check(standing().leaves.every((x) => Math.abs(dot(x.n, beta().n0) - 1) < 1e-12), '折以前六扇不共面');
      gesture(foldDrag, [0.2, 0.5]);
      expect('bend', 6, '不再是一个平面');
      gesture(foldDrag, [0.7, 0.98]);
      expect('fold', 6, '折缝 m');
      page.check(S.yaw === 0, '没有转回正面');
      gesture(pDrag, [[seamX() - way() * 0.2, 1]]);
      expect('fold', 6, '一直在屏面');
      gesture(pDrag, [[seamX() - way() * 0.02, 0.9]]);
      expect('fold', 7, '同时在两扇里');
      const y = standing(),
        p = onFace(beta(), ...S.P);
      for (const i of [home(), mate()]) page.check(Math.abs(dot(minus(p, y.leaves[i].mid), y.leaves[i].n)) < 1e-9, 'P 不在两扇的交线上');
      pass(1.4);
      expect('play', 7, '别的折缝');
    });
    page.test(
      '推一扇，五道折缝都亮，写答；还能接着推',
      () => {
        gesture(leafDrags[3], [0.03]);
        expect('play', 7, '还没怎么动');
        gesture(leafDrags[1], [0.1, 0.2]);
        pass(2);
        page.check(page.done && page.rowCount() === 9 && S.lit === N - 1, '没有写答 ' + page.rowCount());
        page.check(plain().includes('就和地面垂直'), '答不对 ' + plain());
        const was = S.k.join();
        gesture(leafDrags[4], [-0.3]);
        page.check(S.k.join() !== was && page.rowCount() === 9, '讲完以后推不动');
        const y = chain(S.k);
for (let j = 0; j < N - 1; j++) page.check(phi(S.k, j) > 80 * R && phi(S.k, j) < 155 * R, '两扇重合或者展平了 ' + j);
      },
      3,
    );
    page.test('板书回看和重来', () => {
      ui.go(1);
      const want = [
        ['free', () => !S.marks.length && S.e === 0],
        ['free', () => S.par && S.cut],
        ['c', () => S.c],
        ['c', () => S.mark === 'theorem'],
        ['tip', () => S.tau > 7 * R],
        ['drop', () => S.l],
        ['fold', () => S.lit === 1],
        ['done', () => S.lit === N - 1],
        ['done', () => S.lit === N - 1],
      ];
      const rows = ui.controls.querySelectorAll('.ac-row');
      page.check(rows.length === want.length, '板书条数不对 ' + rows.length);
      rows.forEach((row, i) => {
        row.click();
        page.check(S.step === want[i][0] && want[i][1](), '回看的画面不对 ' + i + ' ' + S.step);
        advance(0.02);
        draw();
      });
      page.check(page.reviewing && !current(), '回看时还在提示');
      page.reset();
      expect('free', 1, '不用铅锤');
    });

    function advance(dt) {
      t += dt;
      const due = events.filter((e) => e.when <= t);
      if (due.length) {
        events = events.filter((e) => due.indexOf(e) < 0);
        for (const e of due) e.fn();
      }
      if (page.reviewing) return;
      if (turning) {
        const k = clamp((t - turning.t) / 1.5, 0, 1);
        S.yaw = k < 1 ? mix(turning.from, turning.to, ease(k)) : turning.to;
        if (k === 1) turning = null;
      }
      // Tipped on its front edge, the heavy screen swings back by its own weight.
      if (fall && grab !== tipDrag) {
        fall += 5.2 * dt;
        S.tau -= fall * dt * 0.42;
        if (S.tau <= 0) {
          S.tau = 0;
          fall = 0;
          landed();
        }
      }
    }

    const holder = new T.Group();
    group.scale.setScalar(0.1);
    holder.add(group);
    return {
      group: holder,
      card: false,
      place: 'spread',
      scale: 1,
      size: { w: 0.38, h: 0.22, d: 0.26 },
      view: { elev: 20, azim: 0, frameMargin: 1.04 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb.stage;
        wasCalm = stage.calm;
        stage.calm = true;
        stage.rig.parallax.set(0, 0);
        ui.controls.closest('.p-step')?.classList.add('mx-lesson');
        last = performance.now();
        leave = mathOwn(group);
        page.mount(u);
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        for (let left = Math.min(0.25, (now - last) / 1000); left > 0; left -= 0.025) advance(Math.min(left, 0.025));
        last = now;
        envTick();
        page.update();
        m.look(camera);
        draw();
        m.frame(t);
        cue.update(S.step + (ready() ? 1 : 0) + (S.c ? 2 : 0));
      },
      dispose() {
        leave?.();
        stage.calm = wasCalm;
        page.dispose();
        core.dispose();
        cue.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.play }), m, pass, gesture, snap, drags: { potDrag, awlDrag, cordDrag, tipDrag, footDrag, foldDrag, pDrag, leafDrags }, page, beta, onFace },
    };
  },
};
