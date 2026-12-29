// 必修第二册 探究与发现“祖暅原理与柱体、锥体的体积”。
// The world: a Han black-lacquer tray on the page; on it a heap of millet (《九章·商功》委粟平地), Liu Hui's red and
// black blocks (棊) joined into a prism of the same base and height, and a stack of writing tablets.
// The student leans the stack (the principle), slides block 1 out beside the heap and cuts both at one height (cones with
// equal bases and heights), puts it back and finds from which corner the heights are measured (three equal thirds).
import * as T from 'three';
import { mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeScene, STACK, SPOT } from './kit/zugengScene.js';
import { envTick } from './kit/type.js';
import './kit/yuxian.css';

const clamp = T.MathUtils.clamp,
  smooth = (t) => T.MathUtils.smoothstep(t, 0, 1);
const EL = 0.56,
  AZ = 0;
const dir = [Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)];
const opening = '平地上一堆粟，下周 12 丈，高 2 丈。《九章算术》这样算体积：“下周自乘，以高乘之，三十六而一”。为什么除以 36？';
const answer = 'S = πr² = {下周²|4π}，圆周率取 3 就是 {下周²|12}；<span style="white-space:nowrap">V = {1|3}Sh = {下周² × 高|36}</span>。<br>这堆粟：V = {12² × 2|36} = 8（立方丈）。';

export default {
  id: 'zugeng',
  fig: '委粟平地',
  title: '祖暅原理与柱体、锥体的体积',
  flow: 'explore',
  ask: opening,
  need: '粟堆看成圆锥。它和旁边的棱柱底面积都是 S，高都是 h。',
  conclusion: {
    page: 129,
    rect: [56, 40, 540, 400],
    crops: [
      { page: 127, rect: [64, 590, 535, 626] },
      { page: 129, rect: [56, 66, 540, 390] },
    ],
    quote:
      '夹在两个平行平面之间的两个几何体，被平行于这两个平面的任意平面所截，如果截得的两个截面的面积总相等，那么这两个几何体的体积相等……沿平面A′BC和平面A′B′C，将这个三棱柱分割为3个三棱锥。其中三棱锥1，2的底面积相等（S△A′AB=S△A′B′B），高也相等（点C到平面ABB′A′的距离），三棱锥2，3也有相等的底面积（S△B′BC=S△B′C′C）和相等的高（点A′到平面BCC′B′的距离）。因此，这3个三棱锥的体积相等，每个三棱锥的体积是⅓Sh。',
    why: '锥体在离尖 d 处的截面，和底面形状一样，长度都缩成原来的 d/h（相似），面积就缩成 d²/h²。等底面积等高的两个锥体，每一层都一样大，所以体积相等。三棱锥哪个面都可以当底：换着面看，三棱柱分成的三块两两等底等高，体积都相等，各是 ⅓Sh；把块 1 换回 △ABC 当底，它和粟堆底面积都是 S、高都是 h，所以粟堆也是 ⅓Sh。《九章算术》圆周率取 3，得 8 立方丈，就是八千立方尺（原文作“八千尺”）；圆周率取 3.14，约 7.64 立方丈。',
    src: '人教A版必修第二册，第121至123页“探究与发现”；《九章算术·商功》。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeScene(group),
      { F, H, V } = m;
    const fresh = () => ({
      step: 'lean',
      shear: 0,
      out: 0, // block 1 along its way from the prism (0) to its place before the heap (1)
      plate: null, // the plate's height over the mat
      low: H, // the lowest it has been
      marks: false, // d and h
      ratio: false, // the areas written as d²/h² of S
      side: false, // the second pair's face shown, after a wrong corner
      pairs: [], // which pairs have been matched: '12', '23'
      third: false,
    });
    const S = fresh();
    let stage, wasCalm, last, cue;
    let since = 0,
      breath = 0,
      glowAt = -Infinity,
      pairAt = -Infinity,
      peek = null, // a block pulled a little way out to look, { i, v, back }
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
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore: settle,
      onReset() {
        settle(fresh());
        page.say('粟堆又圆又尖，体积怎么算？', '先看这摞木片：按住最上面，把它推斜。体积变不变？');
        aim(dir);
      },
    });
    const { say, note, held, caught } = page;
    const live = (...steps) => !page.done && !page.reviewing && !glide && steps.includes(S.step);
    function settle(state, inHand) {
      if (!inHand) cue?.pointer.up(null, { type: 'pointercancel' });
      cue?.reset();
      peek = glide = null;
      glowAt = pairAt = -Infinity;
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
    // Something finishes a move the student began.
    function run(ms, tick, end) {
      glide = { at: performance.now(), ms, tick, end };
    }

    const asking = () => ['corner12', 'corner23'].includes(S.step);
    function place() {
      m.setStack(S.shear);
      m.ghost.visible = Math.abs(S.shear) > 0.02;
      m.blocks[0].position.set(SPOT.x * S.out, 0, SPOT.z * S.out);
      m.blocks[2].position.set(0, 0, 0);
      if (peek) m.blocks[peek.i].position.set(0, peek.i === 2 ? peek.v : 0, peek.i === 0 ? peek.v : 0);
      const away = S.out > 0.02 || (peek?.i === 0 && peek.v > 0.02),
        there = S.out === 1;
      m.gap.visible = away;
      m.spot.visible = !there && (S.step === 'fetch' || (page.done && S.out > 0));
      m.ring.visible = m.under.visible = there;
      m.sMarks.forEach((s) => (s.visible = there));
      const on = there && S.plate !== null;
      m.setPlate(on ? S.plate : null);
      m.platePick.visible = S.step === 'cone';
      m.heapPick.visible = S.step === 'third' || S.step === 'why36';
      m.hLine.visible = m.hMark.visible = there;
      m.dLine.visible = m.dMark.visible = on && S.marks && S.plate < H - 0.05;
      if (m.dLine.visible) {
        m.dLine.scale.y = H - S.plate;
        m.dLine.position.y = F + S.plate;
        m.dMark.position.set(m.dLine.position.x + 0.3, F + (S.plate + H) / 2 + 0.05, V.A.z + SPOT.z);
      }
      // What each section measures, as a part of S.
      const cutting = on && S.plate < H - 0.05 && S.plate > 0.03;
      const asked = S.step === 'cone';
      if (cutting) {
        const [a, b, base] = m.sections(S.plate),
          f = 1 - S.plate / H,
          y = F + S.plate + 0.05,
          { A, B, C } = V;
        m.areas[0].write(S.ratio ? '{d²|h²}S' : (a / base).toFixed(2) + 'S', '#4d2c04').position.set(m.disk.position.x, y, m.disk.position.z);
        m.areas[1].write(S.ratio ? '{d²|h²}S' : (b / base).toFixed(2) + 'S', '#4d2c04').position.set(A.x + SPOT.x + (f * 2 * (B.x - A.x)) / 3, y, A.z + SPOT.z + (f * (C.z - A.z)) / 3);
        // Written on the red face, under the section's edge and over the base's.
        const dark = 'rgba(40,6,2,0.9)';
        m.sides[0].write('{d|h}a', '#ffe2b0', dark).position.set(A.x + SPOT.x + (f * (B.x - A.x)) / 2, y - 0.28, A.z + SPOT.z + 0.03);
        m.sides[1].write('a', '#ffe2b0', dark).position.set(A.x + (B.x - A.x) * 0.72 + SPOT.x, F + 0.15, A.z + SPOT.z + 0.03);
      }
      // While the question is asked in d and h, the measured number is put away.
      m.areas.forEach((s) => (s.visible = cutting && !asked));
      for (const o of [...m.sides, m.edgeTop, m.edgeLow]) o.visible = cutting && S.ratio;
      m.numbers[0].visible = !(on && (S.plate < 0.5 || S.ratio));
      const whole = S.out < 0.02;
      for (const k of ['12', '23']) {
        const f = m.faces[k],
          done = S.pairs.includes(k),
          shown = whole && !peek && (k === '12' ? (done && !S.side) || S.step === 'corner12' || S.third : done || S.side);
        f.fill.visible = f.rim.visible = shown;
        // The height just found stays till the next pair is matched; at the end only the faces are left.
        f.rod.visible = f.corner.visible = shown && done && !S.third && S.pairs[S.pairs.length - 1] === k;
      }
      const tappable = asking() && !page.reviewing;
      // The vertices are named when they are first needed.
      const named = asking() || S.pairs.length > 0;
      for (const k of Object.keys(V)) m.letters[k].visible = named;
      for (const k of Object.keys(V)) {
        m.dots[k].visible = tappable && !peek;
        m.tips[k].visible = tappable;
      }
    }

    // ---- What the student finds ----
    function leaned() {
      sfx.ding(784, { gain: 0.06, decay: 1.1 });
      S.step = 'prism';
      note(
        'stack',
        '祖暅原理',
        '这摞木片推斜，形状变了，高度没有变，每片的面积也没有变，所以体积相等。',
        '每一片没变，高也没变：<br>斜的和直的，体积相等。',
      );
      enter('prism', '每一片没变，高也没变：推斜了，体积还是那么多。', '每层面积都是 S，高是 h，斜的这摞体积怎么写？想好了，点木片对一对。');
    }
    function principled() {
      sfx.ding(880, { gain: 0.066, decay: 1.1 });
      note(
        'law',
        '祖暅原理',
        '“幂势既同，则积不容异”（幂是面积，势是高）：夹在两个平行平面之间的两个几何体，被平行于这两个平面的任意平面所截，如果截得的两个截面的面积总相等，那么这两个几何体的体积相等。',
        '每一层的截面总相等，<br>两个几何体的体积就相等。',
      );
      note(
        'prism',
        '柱体的体积',
        '棱柱、圆柱和长方体，只要底面积都等于 S、高都等于 h，每一层截面都是 S，体积就相等。长方体的体积是底面积乘高，所以 <span style="white-space:nowrap">V<sub>柱体</sub> = Sh</span>。',
        '柱体每一层都是 S，和长方体一样大：<br>V = Sh。',
      );
      enter('fetch', '也是 V = Sh。每层截面相等，体积就相等：这就是祖暅原理。', '粟堆是尖的，也找一块尖的来比：把红块 1 往前抽，放进粟堆旁边的虚线里。');
    }
    function fetched() {
      S.plate = H;
      S.low = H;
      sfx.ding(784, { gain: 0.06, decay: 1.1 });
      enter('cut', '红块 1 和粟堆，底面积都是 S，高都是 h。', '在同一高度切开，哪个截面大？按住光板的铜把手，从顶往下拉。');
    }
    function swept() {
      sfx.ding(880, { gain: 0.06, decay: 1.1 });
      const from = S.plate,
        to = H * 0.42;
      run(700, (t) => (S.plate = from + (to - from) * smooth(t)), () => {
        S.marks = true;
        enter('cone', '每一层，两个截面都一样大。', '为什么？光板离尖 d，锥高 h，用 d 和 h 表示，截面是 S 的几分之几？算好了，点光板。');
      });
    }
    function coned() {
      S.ratio = true;
      sfx.ding(988, { gain: 0.066, decay: 1.1 });
      note(
        'cone',
        '锥体',
        '两个锥体底面积都是 S、高都是 h，离尖 d 的截面都和底面相似，相似比是 {d|h}，面积都是 {d²|h²}S。同一高度的截面面积总相等，所以等底面积等高的两个锥体的体积相等。',
        '每一层截面都是 {d²|h²}S：<br>等底面积等高的两个锥体，体积相等。',
      );
      enter('home', '长度缩成 {d|h}，面积就缩成 {d²|h²}：等底等高的锥体，体积相等。', '粟堆和红块 1 一样大。那 1 占棱柱的几分之几？把它推回去看。');
    }
    function homed() {
      sfx.clink({ freq: 520, gain: 0.05 });
      pairAt = performance.now();
      enter('corner12', '三棱锥哪个面都能当底。换正面当底，1 和 2 各占这个长方形的一半。', '底一样大了，高从哪个顶点量，两块才一样高？点那个顶点。');
    }
    const WRONG = {
      corner12: (k) => (k === 'C′' ? ['C′ 只是 3 的顶点，1 和 2 都没有它。', '找一个 1 和 2 都有、又不在正面上的顶点。'] : [`${k} 就在正面上，离正面的距离是 0。`, '找一个 1 和 2 都有、又不在正面上的顶点。']),
      corner23: (k) => (k === 'A' ? ['A 只是 1 的顶点，2 和 3 都没有它。', '2 和 3 合成右边的侧面 BCC′B′。哪个共同的顶点不在这个面上？'] : [`2 和 3 合成右边的侧面 BCC′B′，${k} 就在这个面上。`, '哪个共同的顶点不在这个面上？']),
    };
    function cornered(k) {
      if (performance.now() - since < 450) return;
      const first = S.step === 'corner12';
      if (k !== (first ? 'C' : 'A′')) {
        sfx.clink({ freq: 300, gain: 0.05 });
        S.side = !first;
        place();
        return say(...WRONG[S.step](k));
      }
      S.pairs.push(first ? '12' : '23');
      S.side = false;
      pairAt = performance.now();
      sfx.ding(first ? 880 : 988, { gain: 0.066, decay: 1.3 });
      if (first) {
        note(
          'p12',
          '三棱柱分成三个三棱锥',
          '三棱锥 1，2 的底面积相等（S<sub>△A′AB</sub> = S<sub>△A′B′B</sub>），高也相等（点 C 到平面 ABB′A′ 的距离），所以体积相等。',
          '1、2 的底面合成 ABB′A′，高都从 C 量：<br>等底等高，体积相等。',
        );
        enter('corner23', '高都是 C 到正面的距离：1 和 2 等底等高，体积相等。', '2 和 3 呢？它们合成哪个面，高从哪个顶点量？点那个顶点。');
      } else {
        note(
          'p23',
          '三棱柱分成三个三棱锥',
          '三棱锥 2，3 也有相等的底面积（S<sub>△B′BC</sub> = S<sub>△B′C′C</sub>）和相等的高（点 A′ 到平面 BCC′B′ 的距离），所以体积相等。',
          '2、3 的底面合成 BCC′B′，高都从 A′ 量：<br>等底等高，体积相等。',
        );
        enter('third', '高都是 A′ 到侧面的距离：2 和 3 也相等。三块一样大。', '棱柱的体积是 Sh，粟堆是多少？想好了，点粟堆对一对。');
      }
    }
    function thirded() {
      S.third = true;
      glowAt = pairAt = performance.now();
      [659.25, 783.99, 987.77].forEach((f, i) => page.later(i * 90, () => sfx.ding(f, { gain: 0.055, decay: 1.5 })));
      note('third', '锥体的体积', '3 个三棱锥的体积相等，合起来是三棱柱的 Sh，每个是 {1|3}Sh。把 1 换回 △ABC 当底，底面积是 S，高是 h。任意一个锥体，都和等底面积等高的三棱锥体积相等，所以 <span style="white-space:nowrap">V<sub>锥体</sub> = {1|3}Sh</span>。', '三块一样大，合起来是 Sh：<br>锥体的体积 V = {1|3}Sh。');
      enter('why36', '1 换回 △ABC 当底，和粟堆等底等高：粟堆也是 V = {1|3}Sh。', '古人圆周率取 3。底面积 S 用下周怎么写，体积为什么除以 36？算好了，再点粟堆。');
    }
    function finished() {
      glowAt = performance.now();
      sfx.ding(1175, { gain: 0.07, decay: 1.6 });
      S.step = 'done';
      page.finish(answer);
      last = JSON.parse(JSON.stringify(S));
      place();
    }

    // ---- Drags ----
    // Back from looking at a row, or after the answer: everything stays free to try again.
    function back() {
      front();
      if (!page.reviewing) return;
      page.resume();
      settle(last, true);
      say(answer);
    }
    let grab = null;
    const stackDrag = held({
      obj: m.stackPick,
      plane: 'xy',
      offset: STACK.z + STACK.d / 2,
      cueTarget: m.tablets.slice(-6),
      enabled: () => live('lean', 'prism') || page.done,
      hint: () => (S.step === 'prism' ? '点木片，对一对' : '推这摞木片的顶'),
      cueTapOnly: () => S.step === 'prism',
      onTap: () => S.step === 'prism' && performance.now() - since > 450 && principled(),
      cuePulse(v) {
        breath = v / 0.09;
      },
      onStart(p) {
        if (page.done) back();
        grab = p && { x: p.x, shear: S.shear };
      },
      onDrag(p) {
        if (S.step === 'prism') return;
        const v = clamp(grab.shear + p.x - grab.x, 0, STACK.max);
        S.shear = caught(v > STACK.max - 0.1) ? STACK.max : v;
        place();
      },
      onEnd(moved) {
        if (S.step !== 'lean' || !moved) return;
        if (S.shear > 0.3) leaned();
        else say('推得还不够斜。', '按住最上面那片，再往右推。');
      },
    });
    // Block 1 travels one way: straight out of the prism, to its place beside the heap.
    const L2 = SPOT.x ** 2 + SPOT.z ** 2;
    const along = (p) => (p.x * SPOT.x + p.z * SPOT.z) / L2;
    const oneDrag = held({
      obj: m.blocks[0],
      plane: 'xz',
      offset: F,
      enabled: () => live('fetch', 'home', 'corner12', 'corner23') || page.done,
      hint: () => (['cut', 'cone'].includes(S.step) ? '' : live('corner12', 'corner23') ? '拖开看看' : S.out ? '把红块 1 推回棱柱' : '把红块 1 拖到虚线里'),
      onStart(p) {
        if (page.done) back();
        const look = live('corner12', 'corner23');
        grab = p && { look, t: along(p), z: p.z, out: S.out };
        peek = look ? { i: 0, v: 0 } : null;
        place();
      },
      onDrag(p) {
        if (grab.look) peek.v = clamp(p.z - grab.z, 0, 1.2);
        else {
          const t = clamp(grab.out + along(p) - grab.t, 0, 1);
          if (Math.abs(t - grab.out) < 0.03 && S.plate !== null) return;
          S.plate = null;
          S.marks = S.ratio = false;
          S.out = caught(t < 0.1 || t > 0.88) ? Math.round(t) : t;
        }
        place();
      },
      onEnd(moved) {
        if (grab.look) return letGo();
        // Let go on the way, it goes on to the nearer end.
        const from = S.out,
          to = moved ? Math.round(from) : grab.out;
        const land = () => {
          S.out = to;
          if (page.done) {
            if (to) S.plate = H;
          } else if (S.step === 'fetch') {
            if (to) return fetched();
            if (moved) say('红块 1 还在棱柱里。', '把它往前拖到粟堆旁边的虚线三角形里。');
          } else if (S.step === 'home') {
            if (!to) return homed();
            if (S.plate === null) S.plate = H;
            if (moved) say('红块 1 还在外面。', '把它推回棱柱原来的位置。');
          }
          place();
        };
        if (from === to) land();
        else run(260, (t) => (S.out = from + (to - from) * smooth(t)), land);
      },
    });
    // Block 3 can be lifted to see what it hides; let go, it settles back.
    const threeDrag = held({
      obj: m.blocks[2],
      plane: 'xy',
      offset: V.C.z,
      enabled: () => live('corner12', 'corner23') || (page.done && S.out === 0),
      hint: '提起来看看',
      onStart(p) {
        if (page.done) back();
        grab = p && { y: p.y };
        peek = { i: 2, v: 0 };
      },
      onDrag(p) {
        peek.v = clamp(p.y - grab.y, 0, 1.4);
        place();
      },
      onEnd: letGo,
    });
    function letGo() {
      if (!peek) return;
      const from = peek.v;
      run(280, (t) => (peek.v = from * (1 - smooth(t))), () => {
        peek = null;
        sfx.clink({ freq: 480, gain: 0.03 });
        place();
      });
    }
    const plateDrag = held({
      obj: m.gripPick,
      plane: 'xy',
      offset: 3.44,
      enabled: () => S.plate !== null && (live('cut', 'cone', 'home') || page.done),
      cueTarget: m.grip,
      hint: '按住铜把手，上下拉光板',
      onStart(p) {
        if (page.done) back();
        grab = p && S.plate !== null ? { y: p.y, plate: S.plate } : null;
      },
      onDrag(p) {
        if (!grab) return;
        const v = clamp(grab.plate + p.y - grab.y, 0, H);
        S.plate = caught(v < 0.09) ? 0 : v;
        S.low = Math.min(S.low, S.plate);
        place();
      },
      onEnd(moved) {
        if (S.step !== 'cut' || page.done || !moved) return;
        if (S.low < 0.02) swept();
        else say('切到的这几层，两个截面都一样大。', '再往下拉，一直拉到底，看每一层是不是都这样。');
      },
    });
    const drags = [plateDrag, stackDrag, oneDrag, threeDrag];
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
      tap(m.platePick, 'cone', coned, '点光板，对一对'),
      tap(m.heapPick, ['third', 'why36'], () => (S.step === 'third' ? thirded() : finished()), '点粟堆，对一对'),
      ...Object.keys(V).map((k) => ({
        obj: m.tips[k],
        release: true,
        enabled: () => live('corner12', 'corner23'),
        onTap: () => cornered(k),
        hint: '点一个顶点',
      })),
    ];
    const api = draggable(m.root, drags, { taps });
    cue = mathActionCue(camera, api, api, () => {
      if (page.done || page.reviewing || glide) return null;
      return { lean: m.stackPick, prism: m.stackPick, fetch: m.blocks[0], cut: m.gripPick, cone: m.platePick, home: m.blocks[0], third: m.heapPick, why36: m.heapPick }[S.step] || null;
    });

    // ---- QA ----
    const P = (x, y, z) => new T.Vector3(x, y, z);
    const { test, check } = page;
    function drag(d, path) {
      check(d.enabled(), '这一步还不能拖：' + S.step);
      d.onStart?.(path[0]);
      for (const q of path.slice(1)) d.onDrag(q);
      d.onEnd?.(true);
    }
    const land = () => {
      if (!glide) return;
      const g = glide;
      glide = null;
      g.tick(1);
      g.end();
    };
    const touch = (step) => {
      check(S.step === step, '还没轮到点：' + S.step);
      since = -Infinity;
      const t = [stackDrag, ...taps].find((x) => x.onTap && x.enabled());
      check(t, '没有可点的');
      t.onTap();
    };
    const corner = (k) => {
      since = -Infinity;
      cornered(k);
    };
    const waits = (step, words) => check(S.step === step && page.saying.includes(words), `${step} 停得不对：${S.step} ${page.saying}`);
    test('推得太少不算，推斜以后停住', () => {
      waits('lean', '木片');
      drag(stackDrag, [P(0, 1, 0), P(0.1, 1, 0)]);
      waits('lean', '不够斜');
      drag(stackDrag, [P(0, 1, 0), P(0.4, 1, 0), P(0.9, 1, 0)]);
      waits('prism', '体积怎么写');
      check(!page.has('prism'), '没等学生想就写了 Sh');
    });
    test('点木片，拖红块 1 到粟堆前', () => {
      touch('prism');
      waits('fetch', 'V = Sh');
      drag(oneDrag, [P(0, 0, 0), P(0, 0, 0.7)]);
      land();
      waits('fetch', '还在棱柱里');
      drag(oneDrag, [P(0, 0, 0), P(0, 0, 1.5), P(0, 0, 3)]);
      land();
      waits('cut', '同一高度');
    }, 0.2);
    test('光板从顶拉到底，每层相等', () => {
      const [a, b, s] = m.sections(0.5);
      check(Math.abs(a - b) < 1e-6 && Math.abs(s * H - m.sections(0)[1] * H) < 1e-6, '两个截面算出来不相等');
      drag(plateDrag, [P(0, H, 0), P(0, H * 0.5, 0)]);
      waits('cut', '拉到底');
      drag(plateDrag, [P(0, S.plate, 0), P(0, 0.02, 0)]);
      land();
      waits('cone', '几分之几');
      touch('cone');
      waits('home', '等底等高');
    }, 0.2);
    test('推回去，认出高从哪个顶点量', () => {
      drag(oneDrag, [P(SPOT.x, 0, SPOT.z), P(0, 0, 0.8), P(0, 0, 0)]);
      land();
      waits('corner12', '哪个顶点');
      corner('A');
      waits('corner12', '距离是 0');
      corner('C′');
      waits('corner12', '只是 3 的顶点');
      drag(threeDrag, [P(0, 0, 0), P(0, 1, 0)]);
      land();
      corner('C');
      waits('corner23', '2 和 3');
      corner('A');
      waits('corner23', '只是 1 的顶点');
      corner('A′');
      waits('third', '三块一样大');
    }, 0.3);
    test('点粟堆两次，答完', () => {
      touch('third');
      waits('why36', '除以 36');
      touch('why36');
      check(page.done && page.has('answer') && page.rowCount() === 9, '没有答完 ' + page.rowCount());
    }, 0.6);
    test('走完还能再切一遍', () => {
      drag(oneDrag, [P(0, 0, 0), P(0, 0, 3)]);
      land();
      check(S.out === 1 && S.plate === H, '走完后拿不出红块 1');
      drag(plateDrag, [P(0, H, 0), P(0, 0.6, 0)]);
    }, 0.3);
    test('回看每一行，拖动中重来', () => {
      const rows = [...document.querySelectorAll('.ac-row')];
      const steps = ['lean', 'prism', 'prism', 'prism', 'cone', 'corner12', 'corner23', 'third', 'done'];
      rows.forEach((row, i) => {
        row.click();
        check(page.reviewing && S.step === steps[i], `第 ${i + 1} 行回看不对：${S.step}`);
      });
      page.reset();
      stackDrag.onStart(P(0, 1, 0));
      page.reset();
      stackDrag.onDrag(P(0.8, 1, 0));
      stackDrag.onEnd(true);
      check(S.step === 'lean' && S.shear === 0 && page.rowCount() === 1, '重来以后，手里的拖动还在算');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: m.size,
      view: { elev: (EL * 180) / Math.PI, azim: (AZ * 180) / Math.PI, lookY: 0.4, frameMargin: 1.02 },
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
        // The blinking of what is to be tapped or dragged, and the flash when a pair is matched.
        const b = cueOn() ? breath : 0;
        // All six vertices breathe alike: the glow says where to look, not which one.
      const beat = asking() ? 0.5 + 0.5 * Math.sin(now / 420) : 0;
      for (const k of Object.keys(V)) m.dots[k].scale.setScalar(1 + 0.45 * beat);
        const flash = clamp(1 - (now - pairAt) / 900, 0, 1);
        for (const f of Object.values(m.faces)) {
          f.fill.material.opacity = 0.26 + 0.4 * flash;
          f.rim.material.linewidth = 3.4 + 3 * flash;
        }
        m.glass.material.opacity = 0.26 + (S.step === 'cone' ? 0.16 * b : 0);
        const glow = clamp(1 - (now - glowAt) / 1500, 0, 1) + (['third', 'why36'].includes(S.step) ? 0.45 * b : 0);
        m.heap.core.material.emissive.setRGB(0.4 * glow, 0.26 * glow, 0.03 * glow);
        const warm = S.step === 'prism' ? 0.1 * b : 0;
        for (const o of m.tablets) o.material.emissive.setRGB(warm, 0.7 * warm, 0.3 * warm);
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
      debug: { S, qa: page.qa, m, parts: () => ({ ground: m.root, drags }) },
    };
    function cueOn() {
      return !page.done && !page.reviewing && !glide;
    }
  },
};
