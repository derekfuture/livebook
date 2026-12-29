import { mathOwn } from './kit/mathPhone.js';
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeMirror, makeInk, tilt, tau, gold, blue, white, red } from './kit/geyuanMirror.js';
import { boardFractions, mathText } from './kit/richText.js';
import './kit/archNotes.css';

const dir = [0, Math.sin(tilt), Math.cos(tilt)];
const sixth = Math.PI / 3,
  firstPose = sixth / 2;
const clamp = T.MathUtils.clamp,
  ease = (t) => T.MathUtils.smoothstep(t, 0, 1);
const opening = '《九章算术》里算圆，用的是“周三径一”：圆周是直径的 3 倍。刘徽说比 3 大。弯的线没法用直尺量，他凭什么？又是怎么算出 3.14 的？';
const answer = '圆周比 3 条直径长：每段弧都比它对着的边长。刘徽从正六边形一刀一刀割到正 192 边形，圆周率取 157/50。';
const finale = '不会超过：每条边都比它对着的弧短。192 边，≈ 3.1415，还差一点点。|它的面积用 96 边形的周长算，是半径平方的 3.141 倍：刘徽取 157/50 = 3.14。';
// Perimeter ÷ diameter of the inscribed regular n-gon: n · sin(180°/n).
const ratio = (n) => n * Math.sin(Math.PI / n);
const shown = (n) => (n === 6 ? '3' : n >= 192 ? ratio(n).toFixed(4) : ratio(n).toFixed(3));
const at = (a, r = 1) => [r * Math.cos(a), r * Math.sin(a)];
const along = (p, a, d) => [p[0] + d * Math.cos(a), p[1] + d * Math.sin(a)];
const angleOf = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// While a cut opens, the new vertices still sit on the old sides and move out to the arc.
function polygon(n, grow = 1) {
  if (grow >= 1) return Array.from({ length: n }, (_, k) => at((tau * k) / n));
  const h = Math.cos(Math.PI / n);
  return Array.from({ length: 2 * n }, (_, k) => at((Math.PI * k) / n, k % 2 ? h + (1 - h) * grow : 1));
}
const cutLines = {
  12: '弧平分了，六条边都这样割，边数翻倍成 12。|新的边有多长？点一下亮着的直角三角形。',
  24: '24 边，≈ 3.133。缝大约只剩刚才的四分之一，放大 8 倍才看清。|再割一刀。',
  48: '48 边，≈ 3.139。缝又只剩约四分之一，要放大 32 倍。|再割一刀。',
  96: '96 边，≈ 3.141。放大 128 倍才看得见缝。|一直割下去，会不会超过圆？想好了，再割一刀。',
};
export default {
  id: 'geyuan',
  fig: '图30.3-8',
  title: '刘徽割圆',
  flow: 'explore',
  ask: opening,
  need: '弯的圆周没法用直尺量，只能量直线。',
  conclusion: {
    page: 170,
    rect: [44, 42, 462, 113],
    crops: [
      { page: 167, rect: [64, 354, 480, 421] },
      { page: 168, rect: [44, 173, 348, 260] },
      { page: 170, rect: [44, 42, 462, 113] },
      { page: 172, rect: [32, 106, 352, 258] },
    ],
    quote:
      '只要把一个圆分成相等的一些弧，以各分点为顶点的多边形就是这个圆的内接正多边形……由于正六边形的边长等于半径，在半径为 R 的圆上，从某一点开始，依次以 R 为半径画弧，就可以把圆六等分……刘徽创割圆术计算圆周率，他在利用圆的内接正 192 边形计算圆的面积时，得到圆周率的近似值为 157/50 = 3.14。',
    why: '圆周没法直接量，内接正多边形的周长却能算。正六边形的边长等于半径，周长正好是 3 条直径；每把弧平分一次，边数翻倍，多边形更贴近圆，比值越来越接近圆周率：割到正 192 边形已是 3.1415，刘徽取 3.14。',
    src: '人教版九年级上册，第161至166页。',
  },
  create({ aim, camera }) {
    const group = new T.Group();
    const m = makeMirror(group),
      ink = makeInk(m.face);
    const frame = new T.Mesh(
      new T.BoxGeometry(0.352, 0.3, 0.16),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    frame.position.y = 0.15;
    frame.raycast = () => {};
    group.add(frame);

    const fresh = () => ({
      step: 'walk',
      dir: 0,
      progress: firstPose,
      marks: 0,
      turn: 0,
      fold: 0,
      n: 6,
      grow: 1,
      reach: 0,
      cutAngle: Math.PI / 6,
      calc: 3, // the first cut is worked out by hand: 0 the triangle, 1 its two legs, 2 the new side, 3 the area
      gaps: false,
      count: false,
      ring: false,
    });
    const S = fresh();
    const timers = new Set(),
      records = new Map();
    let ui, board, stage, wasCalm, caption, lastHead, leave;
    let busy = false,
      review = false,
      done = false,
      dead = false,
      cancelled = false,
      dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0;
    let markAt = [],
      closedAt = -Infinity,
      snapAt = -Infinity,
      foldAt = -Infinity,
      cutAt = -Infinity,
      bloomAt = -Infinity,
      backFrom = null,
      spent = false; // one press, one deed: what is still in the hand does nothing more
    const later = (ms, fn) => {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!dead) fn();
      }, ms);
      timers.add(id);
    };
    const clearTimers = () => {
      for (const id of timers) clearTimeout(id);
      timers.clear();
    };
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 700;
    };
    function say(line, html = line) {
      if (caption !== line) {
        caption = line;
        m.engrave(line);
      }
      ui.status(html.replace('|', '　'));
    }
    // Each board line is written by the action that found it; when the lesson is over, a line puts the scene back.
    function note(id, head, html, comment = '') {
      if (records.has(id)) return;
      if (head !== lastHead) {
        const h = document.createElement('h4');
        h.textContent = head;
        if (id === 'q') h.className = 'ac-q'; // the question stands at the top of the panel
        board.append(h);
        lastHead = head;
      }
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'ac-row' + (id === 'q' ? ' ac-q' : /^(答|问题)$/.test(head) ? ' ac-plain' : '');
      el.innerHTML = boardFractions(html);
      const snap = { ...S };
      records.set(id, snap);
      el.onclick = () => {
        if (!done) return;
        clearTimers();
        busy = false;
        review = true;
        spent = true;
        cutAt = -Infinity;
        Object.assign(S, snap, { grow: 1, reach: 0, calc: 3 });
        front();
        place();
        for (const row of board.querySelectorAll('.ac-row')) row.classList.toggle('selected', row === el);
        if (comment) say(comment);
        else say(mathText(el), el.innerHTML);
        redraw();
      };
      board.append(el);
      const body = ui.el?.querySelector('.p-body');
      if (body) body.scrollTop = body.scrollHeight;
    }
    function tilted() {
      const u = stage?.user?.cur;
      return u && (Math.abs(u.yaw) + Math.abs(u.pitch) > 0.01 || Math.abs(u.zoom - 1) > 0.02 || u.pan.length() > 0.01);
    }
    // Comparisons are made face on: a turned view eases back when a new step starts.
    function front() {
      aim(dir);
      if (tilted()) stage.resetView();
    }
    function enter(step, line) {
      S.step = step;
      busy = false;
      if (step !== 'walk') front();
      place();
      say(line);
      redraw();
    }
    const markPoint = (k) => at((S.dir || 1) * k * sixth);
    const hexagon = () => polygon(6);
    function foldedSides(t) {
      const v = hexagon();
      return v.map((p, k) => {
        const q = v[(k + 1) % 6],
          turn = wrap(angleOf(p, [0, 0]) - angleOf(p, q)) * t;
        const a = angleOf(p, q) + turn;
        return [p, along(p, a, 1)];
      });
    }
    // After looking back at a line, the lesson can be played again from there.
    function take() {
      spent = false;
      if (!review) return;
      review = false;
      for (const row of board.querySelectorAll('.ac-row')) row.classList.remove('selected');
    }
    // Puts the hand-held pieces where the state says they are.
    function place() {
      const hex = S.marks === 6 && ['hexagon', 'turn', 'fold', 'open'].includes(S.step);
      m.beads.visible = hex;
      m.wires.visible = hex;
      m.compass.visible = ['walk', 'hexagon'].includes(S.step);
      m.pin.visible = true;
      if (hex) {
        m.hexagon(hexagon(), S.turn);
        const sides = foldedSides(S.fold).map(([p, q]) => [rotate(p, S.turn), rotate(q, S.turn)]);
        m.sides(sides);
      }
      if (S.step === 'walk') pose();
    }
    const rotate = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
    // The compass stands on the last mark; its free leg swings an arc of radius R through O to the next mark.
    function pose() {
      let k = Math.floor(S.progress / sixth + 1e-9);
      if (k >= 6) k = 6;
      const f = k >= 6 ? 0 : S.progress / sixth - k;
      const pivot = markPoint(k),
        a0 = angleOf(pivot, markPoint(k - 1)),
        a1 = angleOf(pivot, markPoint(k + 1));
      const pen = along(pivot, a0 + wrap(a1 - a0) * f, 1);
      m.posture(pivot, pen);
    }
    function plant() {
      const k = Math.min(6, Math.floor(S.progress / sixth + 1e-9));
      while (S.marks < k) {
        S.marks++;
        markAt[S.marks] = performance.now();
        if (S.marks < 6) sfx.clink({ freq: 820 + 70 * S.marks, gain: 0.032 });
      }
      if (S.marks === 6) closeHexagon();
    }
    function closeHexagon() {
      busy = true;
      S.step = 'hexagon';
      closedAt = performance.now();
      sfx.ding(1175, { gain: 0.072, decay: 0.9 });
      sfx.clink({ freq: 640, gain: 0.05 });
      place();
      note('six', '等分圆周', '以 R 为半径，从 A 开始依次画弧，六步正好回到 A，把圆六等分。');
      enter('turn', '第六步正好落回 A：六段弧一样长，连起来是一个六边形。|它是正六边形吗？抓住一个顶点，绕 O 转一转。');
    }
    function snapTurn() {
      spent = true;
      busy = true;
      snapAt = performance.now();
      sfx.clink({ freq: 760, gain: 0.062 });
      sfx.ding(1568, { gain: 0.03, decay: 0.5 });
      note(
        'regular',
        '正多边形',
        '各边相等、各角也相等的多边形是正多边形。把圆分成相等的弧，依次连接各分点，就得到这个圆的内接正多边形。',
      );
      note(
        'center',
        '正多边形',
        '外接圆的圆心叫作正多边形的<b>中心</b>，外接圆的半径叫作正多边形的<b>半径</b>，每一边所对的圆心角叫作<b>中心角</b>：正六边形是 360° ÷ 6 = 60°。',
      );
      enter('fold', '转过 60 度的中心角，和原来完全重合：边都相等，角也都相等。|六条边一共有多长？为什么六步刚好一圈？抓住一条边，往圆心 O 折。');
    }
    function snapFold() {
      spent = true;
      busy = true;
      foldAt = performance.now();
      sfx.ding(880, { gain: 0.075, decay: 1.1 });
      sfx.ding(1320, { gain: 0.045, decay: 0.8 });
      S.count = true;
      note('three', '周三径一', '每条边都等于半径，和两条半径围成等边三角形，中心角 60°，所以六步刚好一圈。六条边合起来，正好是 3 条直径。');
      enter('open', '边等于半径 R：六条边合起来是 3 条直径，“周三径一”量的是它。|刘徽说圆周比这更长。长在哪里？抓住一条边，拉回去看。');
    }
    function opened() {
      spent = true;
      busy = true;
      foldAt = performance.now();
      sfx.ding(784, { gain: 0.066, decay: 1 });
      S.gaps = true;
      note('gap', '周三径一', '两点之间，线段最短：每段弧都比它对着的边长。所以圆周比 3 条直径长，圆周率比 3 大。');
      note('n6', '割圆', '正 6 边形　周长 ÷ 直径 = 3');
      enter('cut', '每段弧都绕了远路，比它对着的边长：圆周比 3 条直径长，圆周率比 3 大。|想让边更贴近弧，就把弧平分：从 O 往外拉，垂直穿过一条边，拉到圆上。');
    }
    function doCut() {
      spent = true;
      busy = true;
      cutAt = performance.now();
      S.reach = 0;
      m.wires.visible = m.beads.visible = false;
      sfx.clink({ freq: 980, gain: 0.03 });
    }
    function cutDone() {
      S.n *= 2;
      S.grow = 1;
      cutAt = -Infinity;
      const n = S.n,
        pitch = { 12: 784, 24: 880, 48: 988, 96: 1175 }[n];
      if (n === 12)
        note(
          'apothem',
          '割圆',
          '中心到正多边形的一边的距离叫作<b>边心距</b>。把它延长到圆上，平分这一边所对的弧（垂径定理），边数就翻倍。',
        );
      if (n === 12) S.calc = 0;
      else note('n' + n, '割圆', '正 ' + n + ' 边形　周长 ÷ 直径 ≈ ' + shown(n));
      if (n >= 192) return bloom();
      sfx.ding(pitch, { gain: 0.066, decay: 0.8 });
      busy = false;
      say(cutLines[n]);
      redraw();
    }
    // How 3.14 is reckoned: the new side is the slanted side of a right triangle whose two legs are known.
    function reckon() {
      if (S.step !== 'cut' || S.calc > 2) return;
      S.calc++;
      sfx.clink({ freq: 900 + 160 * S.calc, gain: 0.045 });
      if (S.calc === 1) say('半径是 1，边的一半是 0.5：边心距 = √(1² − 0.5²) ≈ 0.866，短的直角边 ≈ 0.134。|斜边就是新的边。再点一下，再用一次勾股定理。');
      else if (S.calc === 3) {
        sfx.ding(880, { gain: 0.05, decay: 0.8 });
        note('area', '割圆', '亮着的四边形，对角线是原来的边和半径 R，互相垂直，面积 = 原来的边 × R ÷ 2。六块合起来，12 边形的面积 = 6 边形的周长 × R ÷ 2。');
        say('对角线互相垂直：面积 = 原来的边 × R ÷ 2。六块合起来，用 6 边形的周长就能算。|每一刀都这样算，边长和面积都有了。再割一刀。');
      } else {
        sfx.ding(784, { gain: 0.05, decay: 0.8 });
        note('reckon', '割圆', '设半径是 1，边的一半是 0.5，由勾股定理，边心距 = √(1² − 0.5²) ≈ 0.866。两条直角边是 0.5 和约 1 − 0.866 = 0.134，再用一次勾股定理，新的边长 ≈ 0.5176。');
        note('n12', '割圆', '正 12 边形　周长 ÷ 直径 ≈ 12 × 0.5176 ÷ 2 ≈ ' + shown(12));
        say('斜边 ≈ √(0.5² + 0.134²) ≈ 0.5176。12 条边合起来，÷ 直径 ≈ 3.106，过了 3。|面积也有办法算：看从 O 张开的一块，点一下。');
      }
      redraw();
    }
    // The one moment: the 192-gon and the circle become one ring; light runs once round the mirror.
    function bloom() {
      bloomAt = performance.now();
      S.ring = true;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => later(i * 70, () => sfx.ding(f, { gain: 0.062, decay: 1.7 })));
      // The answer stays with the picture; the reader opens 对照课本 himself.
      S.step = 'done';
      done = true;
      busy = false;
      note('whole', '割圆', '刘徽说：“割之又割，以至于不可割，则与圆周合体而无所失矣。”', '一直割下去，差的越来越少。192 边，还差一点点。');
      note('answer', '答', answer, finale);
      say(finale);
      ui.unlock();
      ui.fold(false);
      redraw();
    }
    const v3 = (p) => [p.x, p.y];
    let lastAngle = 0,
      grabAngle = 0,
      grabRadius = 0,
      grabFold = 0;
    const walk = {
      obj: m.compass,
      plane: 'xy',
      offset: 0.35,
      enabled: () => S.step === 'walk' && !busy,
      hint: '沿镜边拖着规走一圈',
      onStart(p) {
        take();
        if (p) lastAngle = Math.atan2(p.y, p.x);
      },
      onDrag(p) {
        if (!p || S.step !== 'walk' || busy) return;
        const a = Math.atan2(p.y, p.x),
          d = wrap(a - lastAngle);
        lastAngle = a;
        if (!S.dir) {
          if (Math.abs(d) < 0.02) return;
          S.dir = Math.sign(d);
        }
        // Until the first mark is cut, the compass may set off either way round.
        let next = S.progress + S.dir * d;
        if (next < firstPose && !S.marks) {
          S.dir = -S.dir;
          next = 2 * firstPose - next;
        }
        S.progress = clamp(next, firstPose, tau);
        pose();
        plant();
        redraw();
      },
    };
    const turnBy = (obj) => ({
      obj,
      plane: 'xy',
      offset: 0.05,
      enabled: () => S.step === 'turn' && !busy,
      hint: '抓住顶点，绕 O 转',
      onStart(p) {
        take();
        if (p) grabAngle = Math.atan2(p.y, p.x);
        backFrom = null;
      },
      onDrag(p) {
        if (!p || S.step !== 'turn' || busy || spent) return;
        S.turn = clamp(wrap(Math.atan2(p.y, p.x) - grabAngle), -1.3, 1.3);
        if (Math.abs(Math.abs(S.turn) - sixth) < 0.07) {
          S.turn = Math.sign(S.turn) * sixth;
          place();
          snapTurn();
        } else place();
        redraw();
      },
      onEnd() {
        if (S.step === 'turn' && !busy && !spent && S.turn) backFrom = { value: S.turn, at: performance.now(), key: 'turn' };
      },
    });
    const foldBy = (obj) => ({
      obj,
      plane: 'xy',
      offset: 0.05,
      enabled: () => ['fold', 'open'].includes(S.step) && !busy,
      hint: () => (S.step === 'open' ? '抓住一条边，往外拉回去' : '抓住一条边，往 O 折'),
      onStart(p) {
        take();
        if (p) grabRadius = Math.hypot(p.x, p.y);
        grabFold = S.fold;
        if (S.turn) S.turn = 0; // the turned hexagon lies exactly on the first one
        backFrom = null;
      },
      onDrag(p) {
        if (!p || !['fold', 'open'].includes(S.step) || busy || spent) return;
        S.fold = clamp(grabFold + (grabRadius - Math.hypot(p.x, p.y)) / 0.45, 0, 1);
        if (S.step === 'open') {
          if (S.fold < 0.07) {
            S.fold = 0;
            place();
            opened();
          } else place();
        } else if (S.fold > 0.93) {
          S.fold = 1;
          place();
          snapFold();
        } else place();
        redraw();
      },
      onEnd() {
        if (spent) return;
        if (S.step === 'fold' && !busy && S.fold) backFrom = { value: S.fold, at: performance.now(), key: 'fold' };
        else if (S.step === 'open' && S.fold < 1) say('才拉开一点。|接着往外拉，拉回原来的位置。');
      },
    });
    // Every bead and every gold wire is its own handle: grab any vertex to turn, any side to fold.
    const turns = m.beads.children.map(turnBy),
      folds = m.wires.children.map(foldBy),
      turn = turns[0],
      fold = folds[0];
    const cut = {
      obj: m.pin,
      plane: 'xy',
      offset: 0.05,
      enabled: () => S.step === 'cut' && !busy && S.calc > 2,
      hint: () => (S.step === 'cut' && S.calc > 2 ? '从 O 往外拉，垂直穿过一条边，拉到圆上' : ''),
      onStart() {
        take();
        S.reach = 0;
      },
      onDrag(p) {
        if (!p || S.step !== 'cut' || busy || spent) return;
        const half = Math.PI / S.n;
        S.cutAngle = (2 * Math.round((Math.atan2(p.y, p.x) - half) / (2 * half)) + 1) * half;
        S.reach = clamp(Math.hypot(p.x, p.y), 0, 1);
        if (S.reach >= 0.93 && !cancelled) doCut(); // close to the ring is on the ring
        redraw();
      },
      onEnd() {
        if (S.step === 'cut' && !busy && !spent) {
          if (S.reach > 0.1) say('还没拉到圆上。|从 O 往外拉，垂直穿过一条边，一直拉到圆上。');
          S.reach = 0;
          redraw();
        }
      },
    };
    const drags = [walk, ...turns, ...folds, cut];
    // While the first new side is being worked out, a tap anywhere on the mirror goes on.
    const face = new T.Mesh(new T.CircleGeometry(1.08, 40), new T.MeshBasicMaterial({ visible: false }));
    face.userData.pick = face.userData.noFrame = true;
    m.face.add(face);
    const asking = () => S.step === 'cut' && S.calc < 3 && !busy && !review;
    const api = draggable(m.face, drags, { taps: [{ obj: face, enabled: asking, hint: () => (asking() ? '点一下' : ''), release: true, onTap: reckon }] });
    const pointer = {
      ...api,
      up(ray, e) {
        cancelled = e?.type === 'pointercancel';
        try {
          return api.up(ray, e);
        } finally {
          cancelled = false;
        }
      },
    };
    const focus = { walk: m.compass, turn: m.beads.children[0], fold: m.wires.children[0], open: m.wires.children[0], cut: m.pin };
    const cue = mathActionCue(camera, pointer, api, () => (busy || review || asking() ? null : focus[S.step]));

    function draw(now) {
      ink.clear();
      ink.arc([0, 0], 1, 0, tau, white, false, 0.011);
      const ringT = S.ring ? clamp((now - bloomAt) / 900, 0, 1) : 0;
      // Walk: the radius the compass spans, the little arcs it leaves, the marks.
      if (S.step === 'walk') {
        ink.line([0, 0], markPoint(0), gold, false, 0.015);
        ink.label([0.5, 0], 'R', gold, 0, 0.075);
      }
      if (S.marks < 6 || ['walk', 'hexagon', 'turn'].includes(S.step))
        for (let j = 1; j <= S.marks; j++) {
          const pivot = markPoint(j - 1),
            q = markPoint(j),
            a = angleOf(pivot, q);
          ink.arc(pivot, 1, a - 0.2, a + 0.2, blue, false, 0.012);
          ink.dot(q, gold, 0.022);
          ink.burst(q, (now - markAt[j]) / 520, gold, 0.6);
        }
      ink.dot(markPoint(0), gold, 0.024);
      // The polygon: the hexagon in hand (turning or folding), or the n-gon being cut.
      let pts = null;
      if (S.marks === 6) {
        if (['hexagon', 'turn', 'fold', 'open'].includes(S.step)) {
          const t = clamp((now - closedAt) / 420, 0, 1);
          ink.reveal(ease(t));
          if (['turn', 'fold'].includes(S.step) && S.turn && !S.fold) {
            const ghost = hexagon();
            ghost.forEach((p, k) => ink.line(p, ghost[(k + 1) % 6], white, true, 0.012));
            const a = Math.abs(S.turn);
            ink.arc([0, 0], 0.26, 0, S.turn, blue, false, 0.014);
            ink.line([0, 0], markPoint(0), white, true, 0.01);
            ink.line([0, 0], rotate(markPoint(0), S.turn), blue, false, 0.012);
            ink.label(at(S.turn / 2, 0.42), Math.round((a * 180) / Math.PI) + '°', blue, 0, 0, 34, false);
          }
          const weight = 0.019 + (S.count ? 0.016 * clamp(1 - (now - foldAt) / 900, 0, 1) : 0);
          for (const [p, q] of foldedSides(S.fold)) ink.line(rotate(p, S.turn), rotate(q, S.turn), gold, false, weight);
          ink.reveal(1);
          if (S.fold === 1) ink.burst([0, 0], (now - foldAt) / 700, gold, 1.2);
          for (const p of hexagon()) ink.burst(rotate(p, S.turn), (now - snapAt) / 650, gold, 0.8);
          pts = hexagon();
        } else {
          const grow = cutAt > 0 ? ease(clamp((now - cutAt) / 450, 0, 1)) : 1;
          pts = polygon(S.n, cutAt > 0 ? grow : 1);
          if (S.gaps) ink.gaps(pts, 'rgba(252,98,85,' + (0.4 - 0.25 * ringT) + ')');
          ink.poly(pts, gold, S.n >= 24 ? 0.01 : 0.019);
          if (S.n <= 12) for (const p of pts) ink.dot(p, gold, 0.014);
        }
        if (S.gaps && ['hexagon', 'turn', 'fold', 'open'].includes(S.step)) ink.gaps(hexagon(), 'rgba(252,98,85,.4)');
      }
      // The cut: from O, perpendicular to the nearest side, out to the arc.
      if (S.step === 'cut' && S.reach > 0.02 && cutAt < 0) {
        const h = Math.cos(Math.PI / S.n),
          a = S.cutAngle,
          foot = at(a, h),
          tip = at(a, S.reach);
        ink.line(at(a - Math.PI / S.n), at(a + Math.PI / S.n), gold, false, 0.028);
        ink.line([0, 0], S.reach < h ? tip : foot, blue, false, 0.016);
        if (S.reach >= h) {
          const u = along(foot, a + Math.PI, 0.07),
            w = along(u, a + Math.PI / 2, 0.07);
          ink.line(u, w, blue, false, 0.011);
          ink.line(w, along(foot, a + Math.PI / 2, 0.07), blue, false, 0.011);
          ink.line(foot, tip, blue, true, 0.014);
        }
      }
      // What the first cut did: the perpendicular from O to the old side, and the same on the other five.
      const working = S.n === 12 && S.step === 'cut' && S.reach <= 0.02 && cutAt < 0;
      if (working) {
        const h = Math.cos(sixth / 2),
          a = S.cutAngle;
        for (let k = 1; k < 6; k++) {
          ink.line(at(a + k * sixth - sixth / 2), at(a + k * sixth + sixth / 2), white, true, 0.006);
          ink.line(at(a + k * sixth, h), at(a + k * sixth), blue, true, 0.007);
        }
        const foot = at(a, h),
          u = along(foot, a + Math.PI, 0.07),
          w = along(u, a + Math.PI / 2, 0.07);
        ink.line(at(a - sixth / 2), at(a + sixth / 2), white, true, 0.011);
        ink.line([0, 0], foot, blue, false, 0.016);
        ink.line(foot, at(a), blue, true, 0.014);
        ink.line(u, w, blue, false, 0.011);
        ink.line(w, along(foot, a + Math.PI / 2, 0.07), blue, false, 0.011);
        const side = Math.cos(a) > 0 ? 1 : -1, end = at(a + (side * sixth) / 2), out = (p, d, k) => along(p, a + (side * k * Math.PI) / 2, d);
        ink.label(out(at(a, 0.56), 0.15, -1), S.calc ? '边心距 0.866' : '边心距', blue, 0, 0, 34, false);
        // The right triangle: half the old side, what the radius sticks out by, and the new side across them.
        if (S.calc >= 2) {
          ink.patch([[0, 0], at(a - sixth / 2), at(a), at(a + sixth / 2)], S.calc > 2 ? 'rgba(88,196,221,.30)' : 'rgba(88,196,221,' + (0.16 + 0.1 * Math.sin(now / 260)) + ')');
          ink.line([0, 0], at(a - sixth / 2), blue, false, 0.012);
          ink.line([0, 0], at(a + sixth / 2), blue, false, 0.012);
        }
        const lit = S.calc < 2 ? 0.5 + 0.5 * Math.sin(now / 260) : 0;
        ink.line(foot, end, '#fff2c4', false, 0.018 + 0.008 * lit);
        ink.line(foot, at(a), '#ff9d8c', false, 0.018 + 0.008 * lit);
        ink.line(at(a), end, gold, false, 0.026 + 0.01 * lit);
        if (S.calc) {
          ink.label(along(out(foot, 0.27, 1), a + Math.PI, 0.09), '0.5', '#fff2c4', 0, 0, 34, false);
          ink.label(Math.sin(a) < -0.9 ? out(at(a, 0.8), 0.2, -1) : at(a - side * 0.07, 1.16), '0.134', '#ff9d8c', 0, 0, 34, false);
        }
        ink.label(at(a + (side * sixth) / 4, 1.13), S.calc > 1 ? '0.5176' : '？', gold, 0, 0, 40, false);
      }
      // The gap is a quarter as wide after each cut, so the lens grows four times stronger.
      if (S.n >= 24 && cutAt < 0) ink.lens([0, 0.42], Math.PI / 2 - ((Math.PI / 2 / (Math.PI / S.n)) % 1 ? 0 : Math.PI / S.n), S.n, 2 ** (2 * Math.log2(S.n / 24) + 3), S.reach > 0.02 ? 0.25 : 1);
      // After a cut: n and perimeter ÷ diameter, written on the mirror.
      if (S.count && S.step !== 'fold' && S.step !== 'open') {
        // The worked piece may lie in the lower half: the numbers then stand in the upper one.
        const top = working && Math.sin(S.cutAngle) < -0.1 ? 0.7 : -0.36;
        ink.label([0, top], '正 ' + S.n + ' 边形', white, 0, 0, 42, false);
        ink.label([0, top - 0.16], '周长 ÷ 直径', white, 0, 0, 32, false);
        ink.label([0, top - 0.32], S.n === 12 && S.calc < 2 ? '？' : shown(S.n), gold, 0, 0, 60, false);
      }
      if (S.ring) {
        if (ringT < 1) ink.arc([0, 0], 1, 0, tau, gold, false, 0.032 * (1 - ringT));
        if (ringT < 1) ink.arc([0, 0], 1, tau * ringT - 0.9, tau * ringT, '#fff2c4', false, 0.05);
      }
      if (['fold', 'open'].includes(S.step)) ink.label([0, -0.2], 'O', white, 0, 0);
      else ink.label([0, 0], 'O', white, -0.1, -0.1);
      ink.label(markPoint(0), 'A', white, 0.12, 0.02);
      ink.flush();
    }
    function reset() {
      clearTimers();
      cue.reset();
      Object.assign(S, fresh());
      busy = review = done = false;
      markAt = [];
      closedAt = snapAt = foldAt = cutAt = bloomAt = -Infinity;
      backFrom = null;
      records.clear();
      board.replaceChildren();
      lastHead = null;
      m.glow(0);
      ui.relock();
      ui.go(1);
      ui.fold(false);
      note('q', '问题', opening);
      place();
      say('《九章算术》里“周三径一”，刘徽却说圆周比 3 条直径长。他凭什么？|先拖着规沿镜边截一圈：规张开正好是半径 R。');
      redraw();
      aim(dir);
    }
    const key = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key.toLowerCase() === 'r') {
        cancelled = true;
        cue.pointer.up(null, { type: 'pointercancel' });
        cancelled = false;
        reset();
      }
    };
    const V = (x, y) => new T.Vector3(x, y, 0);
    const qa = [];
    const add = (name, run, wait = 0) => qa.push({ name, run, wait, scale: 1 });
    const check = (ok, msg) => {
      if (!ok) throw Error(msg);
    };
    function drag(d, path) {
      check(d.enabled(), '这一步还不能拖');
      d.onStart(V(...path[0]));
      for (const p of path.slice(1)) d.onDrag(V(...p));
      d.onEnd?.(true);
    }
    add('开场先问问题', () => check(S.step === 'walk' && records.size === 1 && !S.marks, '开场不对'));
    add(
      '规沿镜边截一圈',
      () => {
        const path = [];
        for (let a = 0.5; a <= 0.5 + tau + 0.4; a += 0.12) path.push(at(a, 0.9));
        drag(walk, path);
        check(S.marks === 6, '没截满六段');
      },
      2,
    );
    add('转一个中心角', () => drag(turn, [at(0), at(0.5), at(1.05)]), 2.3);
    add(
      '六条边折向圆心',
      () => {
        drag(fold, [[0.75, 0.433], [0.5, 0.29], [0.3, 0.17]]);
        check(records.has('three') && !records.has('gap'), '没折成三条直径，或先说了结论');
        drag(fold, [[0.1, 0], [0.2, 0]]);
        check(S.step === 'open', '拉一点就算了');
        drag(fold, [[0.1, 0], [0.3, 0], [0.62, 0]]);
        check(S.step === 'cut' && records.has('gap'), '没拉回去');
      },
      1,
    );
    for (const n of [12, 24, 48, 96, 192])
      add(
        '割到 ' + n + ' 边',
        () => {
          check(S.step === 'cut', '还不能割');
          drag(cut, [[0, 0], at(0.3, 0.6), at(0.3, 1.05)]);
        },
        n === 192 ? 6 : 1.1,
      );
    for (const t of ['两条直角边', '新的边长', '面积'])
      qa.splice(-4, 0, { name: '点三角形：' + t, run: () => { check(asking(), '还不能点'); reckon(); }, wait: 0.4, scale: 1 });
    add('答句', () => check(done && S.n === 192 && records.has('answer'), '没有答完'));
    add('回看与重来', () => {
      board.querySelector('.ac-row:nth-of-type(2)')?.click();
      check(review, '点板书没有回到那一刻');
      reset();
      check(S.step === 'walk' && !S.marks && records.size === 1, '重来没有清空');
    });
    add('按住不放只割一刀，回看后接着玩', () => {
      Object.assign(S, { step: 'cut', marks: 6, gaps: true, count: true });
      cut.onStart();
      cut.onDrag(V(1.05, 0.1));
      cutDone();
      S.calc = 3;
      cut.onDrag(V(1.05, 0.2));
      check(S.n === 12 && cutAt < 0, '按住不放又割了一刀');
      cut.onEnd();
      done = true;
      board.querySelector('.ac-row').click();
      check(review && walk.enabled(), '回看后不能接着玩');
      walk.onStart(V(1, 0));
      check(!review, '抓住以后还停在回看');
      reset();
    });
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.94,
      size: { w: 0.4, d: 0.24, h: 0.3 },
      view: { elev: 34, azim: 0, lookY: 0.5, frameMargin: 1.16, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        board = document.createElement('section');
        board.className = 'ac-board';
        u.controls.append(board);
        u.controls.closest('.p-step')?.classList.add('ac-lesson');
        leave = mathOwn(group);
        reset();
        addEventListener('keydown', key);
        later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        // A half-done turn or fold springs back when let go.
        if (backFrom) {
          const t = clamp((now - backFrom.at) / 260, 0, 1);
          S[backFrom.key] = backFrom.value * (1 - ease(t));
          place();
          if (t >= 1) backFrom = null;
          redraw();
        }
        if (cutAt > 0 && now - cutAt >= 450) cutDone();
        const moving =
          backFrom ||
          cutAt > 0 ||
          now - closedAt < 800 ||
          now - snapAt < 700 ||
          now - foldAt < 950 ||
          now - bloomAt < 1500 ||
          asking() ||
          markAt.some((t) => now - t < 560);
        if ((dirty || moving || now < drawUntil) && now - lastDraw > 26) {
          draw(now);
          dirty = false;
          lastDraw = now;
        }
        face.position.z = asking() ? 0.35 : -5;
        cue.update(S.step + S.n + S.marks);
      },
      dispose() {
        dead = true;
        leave?.();
        clearTimers();
        if (stage) stage.calm = wasCalm;
        removeEventListener('keydown', key);
        cue.dispose();
        api.dispose();
        m.dispose();
      },
      debug: { S, qa, parts: () => ({ face: m.face, drags, cut, walk }) },
    };
  },
};
