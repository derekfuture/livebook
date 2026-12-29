import { mathText } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { makeSundial, needleLen, delta, sunR, gold, blue, white, violet } from './kit/riguiScene.js';
import './kit/yuxian.css';

const dir = [0, Math.sin(0.44), Math.cos(0.44)];
const clamp = T.MathUtils.clamp,
  PI = Math.PI;
// The hour lines engraved on the face, one every 15°: each is a line in the face through the foot P.
const HOURS = Array.from({ length: 24 }, (_, k) => (k * PI) / 12);
const amber = '#e9a521';
const opening = '赤道式日晷的晷针必须和整个晷面垂直，影子才报得准。工匠装好晷针，怎么检查它真的和晷面垂直？';
const answer = '拿角尺沿晷面上两条相交的直线各量一次：都垂直，就和整个晷面垂直。<br>两条平行就不行：方向相同，拼不出别的方向。';
const snapDir = (a) => Math.round(a / (PI / 12)) * (PI / 12);
const parallel = (a, b) => Math.abs(Math.sin(a - b)) < 0.18;
const deg = (v) => Math.round((v * 180) / PI) + '°';
// The ruler's edge nearer the foot is the line it draws; the ruler is 0.075 wide.
const EDGE = 0.05;
const ON = 0.042; // just above the squares lying on the face
export default {
  id: 'xianmian',
  fig: '日晷',
  title: '直线与平面垂直',
  flow: 'explore',
  ask: opening,
  need: '只看晷针所在直线和晷面所在平面：晷面看成平面，晷针看成直线。',
  conclusion: {
    page: 155,
    rect: [64, 541, 414, 623],
    crops: [
      { page: 155, rect: [64, 541, 414, 623] },
      { page: 156, rect: [56, 660, 375, 710] },
      { page: 157, rect: [76, 70, 528, 160] },
    ],
    quote:
      '如果直线 l 与平面 α 内的任意一条直线都垂直，我们就说直线 l 与平面 α 互相垂直，记作 l ⊥ α……定理　如果一条直线与一个平面内的两条相交直线垂直，那么该直线与此平面垂直。',
    why: '影子转到哪里，晷针都和它垂直；晷面上不过针脚的直线，在针脚处总有一条和它平行的直线，所以晷针和晷面内任意一条直线都垂直。只和一个方向的直线垂直，针还能朝角尺的两旁歪。两条直线相交，方向 m、n 不同，平面内任何方向 u 都能写成 xm + yn；l 和 m、n 都垂直，就有 l·u = x(l·m) + y(l·n) = 0，所以 l 和平面内所有直线都垂直。两条平行直线方向相同，拼不出别的方向，所以不够。',
    src: '人教A版必修第二册，第149至151页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeSundial(group);
    const frame = new T.Mesh(
      new T.BoxGeometry(0.3, 0.285, 0.24),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    frame.position.set(0, 0.1425, 0.03);
    frame.raycast = () => {};
    group.add(frame);
    // Home spots on the plinth, expressed in the dial frame (flat on the stone): two squares on the upper
    // step, the ruler on the lower step in front of them.
    group.updateMatrixWorld(true);
    const home = (w, spin) => {
      const p = m.dial.worldToLocal(m.rig.localToWorld(new T.Vector3(...w)));
      const flat = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, spin));
      return { p, q: m.dial.quaternion.clone().invert().multiply(flat) };
    };
    const homes = [home([-0.07, 0.046, 0.055], 0), home([0.07, 0.046, 0.055], PI)];
    const rulerHome = home([0, 0.0225, 0.088], 0);

    const fresh = () => ({
      step: 'sun',
      H: PI,
      seen: [PI, PI],
      n: [0, 0, 1],
      ruler: { on: false, x: 0, y: 0, a: 0 },
      sq: [
        { placed: false, dir: 0 },
        { placed: false, dir: 0 },
      ],
      known: false, // the ruler's line has been shown square to the needle
      parallelSeen: false,
      locked: false,
      u: null, // the arrow u the student composes from the two squares: { a, r }
      spun: null, // how far it has been turned
    });
    const S = fresh();
    const arrowTip = new T.Group();
    arrowTip.add(new T.Mesh(new T.SphereGeometry(0.06, 18, 12), new T.MeshBasicMaterial({ color: gold, toneMapped: false })));
    const arrowGrip = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), new T.MeshBasicMaterial({ visible: false }));
    arrowGrip.userData.pick = true;
    arrowTip.add(arrowGrip);
    arrowTip.traverse((o) => (o.userData.noFrame = true));
    arrowTip.visible = false;
    m.dial.add(arrowTip);
    const litAt = new Map();
    let stage, wasCalm, last, cue;
    let since = 0, // a double click must not answer the next question too
      breath = 0,
      dirty = true,
      lastDraw = -Infinity,
      drawUntil = 0;
    let defAt = -Infinity,
      lockAt = -Infinity,
      growAt = -Infinity,
      lastLit = -Infinity,
      back = null,
      dragging = [null, null],
      rulerHeld = false,
      hand = null, // the drag now under way; starting again takes it out of the hand
      snapped = false;
    const redraw = () => {
      dirty = true;
      drawUntil = performance.now() + 600;
    };
    const engraved = (h) => {
      const el = document.createElement('div');
      el.innerHTML = h || '';
      return mathText(el);
    };
    const page = mathPage({
      question: opening,
      sentence: {
        show(big, small) {
          if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
          m.engrave(engraved(big), engraved(small));
        },
      },
      leash: 0.45,
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore: (snap) => settle(snap),
      onReset() {
        settle(fresh());
        page.say('晷针必须和整个晷面垂直，怎么检查？', '先看影子：拖着太阳沿铜轨走，晷针和影子的夹角变不变？');
        aim(dir);
      },
    });
    const { later, say, note } = page;
    const live = (...steps) => !page.done && !page.reviewing && steps.includes(S.step);
    function settle(state, inHand) {
      hand = null;
      if (!inHand) cue?.pointer.up(null, { type: 'pointercancel' });
      cue?.reset();
      back = guide = grab = null;
      dragging = [null, null];
      rulerHeld = false;
      defAt = lockAt = growAt = lastLit = -Infinity;
      Object.assign(S, JSON.parse(JSON.stringify(state)));
      litAt.clear();
      HOURS.forEach((a, k) => (crossed(a) || spunOver(a)) && litAt.set(k, -Infinity));
      place();
      redraw();
    }
    function tilted() {
      const u = stage?.user?.cur;
      return u && (Math.abs(u.yaw) + Math.abs(u.pitch) > 0.01 || Math.abs(u.zoom - 1) > 0.02 || u.pan.length() > 0.01);
    }
    function front() {
      aim(dir);
      if (tilted()) stage.resetView();
    }
    function enter(step, big, small) {
      S.step = step;
      since = performance.now();
      front();
      place();
      say(big, small);
      redraw();
    }
    const placed = () => S.sq.filter((q) => q.placed).map((q) => q.dir);
    // How the needle may move: free (no square), along one side (one direction), or not at all.
    function freedom() {
      const ds = placed();
      if (!ds.length) return { kind: 'free' };
      for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (!parallel(ds[i], ds[j])) return { kind: 'locked' };
      const u = ds[0];
      return { kind: 'side', v: [-Math.sin(u), Math.cos(u)] };
    }
    // Has the shadow lain along the hour line at angle a? The shadow points away from the sun, H + π;
    // the line it lies on runs on through P to the other side.
    const crossed = (a) => [a - 2 * PI, a - PI, a, a + PI].some((h) => h >= S.seen[0] - 1e-6 && h <= S.seen[1] + 1e-6);
    // Has the arrow u passed the hour line at angle a, in either sense?
    const spunOver = (a) => !!S.spun && [-3, -2, -1, 0, 1, 2, 3].some((k) => a + k * PI >= S.spun[0] - 1e-6 && a + k * PI <= S.spun[1] + 1e-6);
    // u = xm + yn, m and n along the two squares. The parallelogram stays on the face.
    function compose() {
      const [p, q] = placed(),
        det = Math.sin(q - p);
      let x = Math.sin(q - S.u.a) / det,
        y = Math.sin(S.u.a - p) / det;
      const r = Math.min(S.u.r, 0.86 / Math.max(Math.abs(x), Math.abs(y), 1e-6));
      x *= r;
      y *= r;
      return { x, y, m: [Math.cos(p), Math.sin(p)], n: [Math.cos(q), Math.sin(q)], u: [r * Math.cos(S.u.a), r * Math.sin(S.u.a)] };
    }
    function place() {
      arrowTip.visible = !!S.u && ['lock', 'prove', 'sum'].includes(S.step);
      if (arrowTip.visible) arrowTip.position.set(...compose().u, 0.075);
      m.rulerGrip.scale.y = S.step === 'why' ? 0.4 : 1;
      const s = m.placeSun(S.H);
      m.aimNeedle(S.n);
      m.castShadow(S.n, s);
      S.sq.forEach((q, i) => {
        const g = m.squares[i];
        if (dragging[i]) return;
        if (q.placed) {
          g.position.set(0.02 * Math.cos(q.dir), 0.02 * Math.sin(q.dir), 0);
          g.quaternion.setFromEuler(new T.Euler(0, 0, q.dir));
        } else {
          g.position.copy(homes[i].p);
          g.quaternion.copy(homes[i].q);
        }
      });
      m.setTaps(live('why') && S.ruler.a, live('prove'), live('sum'));
      if (!rulerHeld) {
        const r = S.ruler;
        if (r.on) {
          m.ruler.position.set(r.x, r.y, 0);
          m.ruler.quaternion.setFromEuler(new T.Euler(0, 0, r.a));
        } else {
          m.ruler.position.copy(rulerHome.p);
          m.ruler.quaternion.copy(rulerHome.q);
        }
      }
    }
    // The shadow has swept far enough: every hour line it crossed stood square to the needle.
    function swept() {
      sfx.ding(784, { gain: 0.06, decay: 1 });
      note('shadow', '直线与平面垂直', '影子转到哪里，晷针都和影子垂直：晷针和晷面上任意一条过点 P 的直线都垂直。');
      enter('ruler', '影子转到哪里，晷针都和它垂直。', '晷面上不过 P 的直线呢？把竹尺拖上晷面，放在不过 P 的地方。');
    }
    // A line off the foot: its parallel through P is one of the lines the shadow has checked.
    function defined() {
      S.known = true;
      defAt = performance.now();
      sfx.ding(880, { gain: 0.066, decay: 1 });
      note(
        'ruler',
        '直线与平面垂直',
        '晷面上不过点 P 的直线，总有过点 P 的一条直线与它平行，根据异面直线垂直的定义，晷针与它也垂直。',
        '竹尺平行于虚线，虚线过 P，和晷针垂直。<br>所以竹尺这条直线也和晷针垂直。',
      );
      note(
        'def',
        '直线与平面垂直',
        '如果直线 l 与平面 α 内的任意一条直线都垂直，我们就说直线 l 与平面 α 互相垂直，记作 l ⊥ α。直线 l 叫做平面 α 的垂线，平面 α 叫做直线 l 的垂面。直线与平面垂直时，它们唯一的公共点 P 叫做垂足。',
        'l 与 α 内的任意一条直线都垂直，<br>就说 l 与 α 互相垂直，记作 l ⊥ α。',
      );
      enter('square1', '竹尺平行于虚线，也和晷针垂直：晷面内任意一条直线都这样。', '可“任意一条”没法条条去量。工匠用角尺：拖一把上晷面，立边贴住晷针。');
    }
    function lockedNow() {
      S.locked = true;
      lockAt = performance.now();
      sfx.clink({ freq: 260, gain: 0.06 });
      sfx.ding(988, { gain: 0.072, decay: 1.1 });
      later(90, () => sfx.ding(1319, { gain: 0.06, decay: 1 }));
      note('only', '过一点的垂线', '过一点垂直于已知平面的直线有且只有一条。', '晷针晃不动，只剩这一个位置。<br>过 P 垂直于晷面的直线只有一条。');
      const [p, q] = placed();
      S.u = { a: (p + q) / 2, r: 0.62 };
      S.spun = [S.u.a, S.u.a];
      enter('lock', '晃不动了：两把角尺相交，把晷针定死了。', '只量两条，为什么管得住整个晷面？拖着箭头 u 转，看 m、n 怎样拼出它。');
    }
    function spanned() {
      sfx.ding(784, { gain: 0.06, decay: 1 });
      enter('prove', '每个方向都拼得出来：u = xm + yn。', 'l 和 m、n 都垂直，那 l·u 等于多少？算好了，点晷面对一对。');
    }
    function reasoned() {
      growAt = performance.now();
      sfx.ding(988, { gain: 0.07, decay: 1.1 });
      note('theorem', '判定定理', '如果一条直线与一个平面内的两条相交直线垂直，那么该直线与此平面垂直。', '一条直线和平面内两条相交直线都垂直，<br>就和这个平面垂直。');
      note(
        'why',
        '判定定理',
        'm、n 方向不同，晷面内任何方向 u 都能写成 u = xm + yn。空间里的向量，数量积也满足分配律（选择性必修第一册会讲），l ⊥ m，l ⊥ n，所以 l·u = x(l·m) + y(l·n) = 0。',
        'l·u = x(l·m) + y(l·n) = 0，<br>晷面内每个方向都和 l 垂直。',
      );
      enter('sum', 'l·u = x(l·m) + y(l·n) = 0：晷针和晷面内每条直线都垂直。', '要是量的两条直线平行呢，还行不行？想好了，点晷针对一对。');
    }
    function finished() {
      sfx.ding(1047, { gain: 0.07, decay: 1.4 });
      lockAt = performance.now();
      S.step = 'done';
      page.finish(answer);
      last = JSON.parse(JSON.stringify(S));
      place();
      redraw();
    }
    // A drag that starting again, or looking back, has taken out of the hand does nothing more.
    const held = (d) => {
      const { onStart, onDrag, onEnd } = d;
      return Object.assign(d, {
        onStart(p) {
          onStart(p);
          hand = d;
          snapped = false;
        },
        onDrag: (p) => p && hand === d && onDrag(p),
        onEnd(moved) {
          if (hand !== d) return;
          hand = null;
          onEnd(moved);
        },
      });
    };
    // Caught at its place, with one click.
    const caught = (on) => {
      if (on && !snapped) sfx.clink({ freq: 700, gain: 0.04 });
      snapped = on;
      return on;
    };
    let guide = null, // the hour line a square in the hand will come down on
      grab = null;
    const sunDrag = {
      obj: m.sun,
      plane: 'xy',
      offset: sunR * Math.sin(delta),
      // After the answer the sun still runs: the shadow turns over a face the needle stands square to.
      enabled: () => live('sun') || page.done,
      hint: '拖着太阳沿铜轨走',
      onStart() {
        if (page.reviewing) {
          page.resume();
          settle(last, true);
          say(answer);
        }
      },
      onDrag(p) {
        if (!p) return;
        S.H = clamp(Math.atan2(p.y, p.x) < -PI / 2 ? PI : Math.atan2(p.y, p.x), -0.04 * PI, 1.04 * PI);
        S.seen = [Math.min(S.seen[0], S.H), Math.max(S.seen[1], S.H)];
        if (page.done) return place(), redraw();
        // Each hour line the shadow crosses lights up with a soft tick, like a clock.
        const now = performance.now();
        HOURS.forEach((a, k) => {
          if (!litAt.has(k) && crossed(a)) {
            litAt.set(k, now);
            lastLit = now;
            sfx.clink({ freq: 1500, gain: 0.018 });
          }
        });
        place();
        redraw();
      },
      onEnd(moved) {
        if (!live('sun') || !moved) return;
        if (S.seen[1] - S.seen[0] > 0.95 * PI) swept();
        else say('影子在转，夹角一直是 90°。', '接着拖太阳，走到铜轨另一头，让每条时刻线都被扫到。');
      },
    };
    const rulerDrag = {
      obj: m.ruler,
      plane: 'xy',
      offset: 0.02,
      enabled: () => live('ruler', 'why'),
      hint: '把竹尺拖上晷面，放在不过 P 的地方',
      onStart() {
        rulerHeld = true;
        S.step = 'ruler';
        S.ruler.on = false;
        place();
      },
      onDrag(p) {
        if (!p) return;
        const r = Math.hypot(p.x, p.y);
        // The ruler lies across the face square to the line from P, so moving it reaches every line.
        if (r > 0.04) S.ruler.a = Math.atan2(p.y, p.x) + PI / 2;
        Object.assign(S.ruler, { on: r <= 0.8, x: p.x, y: p.y }); // its line and the parallel through P show while it moves
        m.ruler.position.set(p.x, p.y, 0.02);
        m.ruler.quaternion.setFromEuler(new T.Euler(0, 0, S.ruler.a));
        redraw();
      },
      onEnd(moved) {
        rulerHeld = false;
        const g = m.ruler.position,
          r = Math.hypot(g.x, g.y),
          a = S.ruler.a;
        const u = [Math.cos(a - PI / 2), Math.sin(a - PI / 2)];
        if (r < 0.18) {
          // Through the foot: the edge is laid on P itself.
          S.ruler = { on: true, x: u[0] * EDGE, y: u[1] * EDGE, a };
          sfx.clink({ freq: 700, gain: 0.04 });
          say('这条过 P，影子已经量过了。', '把竹尺挪开些，放在不过 P 的地方。');
        } else if (r <= 0.8) {
          S.ruler = { on: true, x: g.x, y: g.y, a };
          sfx.clink({ freq: 700, gain: 0.04 });
          enter('why', '竹尺这条直线不过 P，晷针还和它垂直吗？', '虚线过 P，和竹尺平行。想好理由，点虚线对一对。');
        } else {
          S.ruler.on = false;
          say('竹尺还没放到晷面上。', '拖到石盘上面再松手，放在不过 P 的地方。');
        }
        place();
        redraw();
      },
    };
    let aimAt = 0;
    // Two squares cannot lie on top of each other: the same direction goes to the far side of the foot,
    // the next hour line (15°) to the one after it, where there is room; the guide shows it before he lets go.
    const apart = (i, a) => {
      const d = snapDir(a);
      if (i !== 1 || !S.sq[0].placed) return d;
      const e = Math.atan2(Math.sin(d - S.sq[0].dir), Math.cos(d - S.sq[0].dir));
      if (Math.abs(e) < 0.05) return S.sq[0].dir + PI;
      return Math.abs(e) < 0.3 ? S.sq[0].dir + (Math.sign(e) * PI) / 6 : d;
    };
    const squareDrag = (i) => ({
      obj: m.squares[i],
      plane: 'xy',
      offset: 0.02,
      enabled: () => (i === 0 ? live('square1') : live('square2')),
      hint: '把角尺拖上晷面，立边贴住晷针',
      onStart() {
        dragging[i] = true;
        S.ruler.on = false;
        S.sq[i].placed = false;
        if (S.n[2] < 0.999) back = { from: S.n.slice(), at: performance.now() };
        place();
      },
      onDrag(p) {
        if (!p) return;
        // Near the foot the square keeps the direction it came along, and is drawn home.
        const r = Math.hypot(p.x, p.y);
        if (r > 0.2 || !guide) aimAt = Math.atan2(p.y, p.x);
        const near = caught(r < 0.24),
          d = apart(i, aimAt);
        guide = r < 1.3 ? { i, dir: d, near: clamp(1.4 - r, 0, 1) } : null;
        m.squares[i].position.set(near ? 0.02 * Math.cos(d) : p.x, near ? 0.02 * Math.sin(d) : p.y, near ? 0 : 0.02);
        m.squares[i].quaternion.setFromEuler(new T.Euler(0, 0, near ? d : aimAt));
        redraw();
      },
      onEnd() {
        dragging[i] = false;
        const on = guide;
        guide = null;
        if (on) {
          const d = on.dir;
          S.sq[i] = { placed: true, dir: d };
          sfx.clink({ freq: 700, gain: 0.04 });
          if (S.step === 'square1') {
            place();
            return enter('wiggle1', '贴住了：晷针和这条线垂直。', '只量这一处，够不够？抓住针头晃一晃。');
          }
          const fr = freedom();
          say(
            fr.kind === 'locked' ? '两把角尺相交在针脚，方向不同。' : '两把角尺在一条直线上，方向相同。',
            fr.kind === 'locked' ? '再抓住针头晃晃看，还晃得动吗？' : '抓住针头晃晃看，挡住了没有？',
          );
        } else {
          S.sq[i].placed = false;
          say('角尺还没放到晷面上。', '拖到石盘上面再松手，它会靠到针脚。');
        }
        place();
        redraw();
      },
    });
    let push = [0, 0]; // the strongest push on the needle: along the free side, against the square
    const tipDrag = {
      obj: m.tip,
      plane: 'xy',
      offset: needleLen,
      enabled: () => live('wiggle1', 'square2'),
      hint: '抓住针头晃一晃',
      onStart(p) {
        back = null;
        push = [0, 0];
        grab = p ? [p.x, p.y] : [0, 0];
      },
      onDrag(p) {
        if (!p || !grab) return;
        const t = [(p.x - grab[0]) / needleLen, (p.y - grab[1]) / needleLen];
        const fr = freedom();
        const free = fr.v ? Math.abs(t[0] * fr.v[0] + t[1] * fr.v[1]) : 0;
        push = [Math.max(push[0], free), Math.max(push[1], fr.v ? Math.abs(t[0] * fr.v[1] - t[1] * fr.v[0]) : Math.hypot(...t))];
        if (fr.kind === 'locked') {
          // A tiny shudder, no tilt: the two squares hold it.
          const s = Math.min(0.03, Math.hypot(...t) * 0.05);
          S.n = [s * Math.sign(t[0] || 1) * 0.3, 0, 1];
        } else if (fr.kind === 'side') {
          const a = clamp(t[0] * fr.v[0] + t[1] * fr.v[1], -0.45, 0.45);
          S.n = [Math.sin(a) * fr.v[0], Math.sin(a) * fr.v[1], Math.cos(a)];
        }
        place();
        redraw();
      },
      onEnd(moved) {
        grab = null;
        if (!moved) return;
        const blocked = push[1] > 0.15 && push[1] > push[0];
        const n = S.n,
          first = S.step === 'wiggle1',
          leaned = Math.acos(clamp(n[2], -1, 1));
        const fr = freedom();
        // The first time it is found loose it stays leaning, as the words say, until the second square is picked up.
        if (!(first && leaned > 0.12)) back = { from: n.slice(), at: performance.now() };
        if (S.step === 'wiggle1') {
          if (leaned <= 0.12) say(...(blocked ? HELD : LIGHT));
          else {
            sfx.clink({ freq: 420, gain: 0.05 });
            note('one', '只量一条线', '晷针只和晷面内一条直线垂直时，还能朝角尺的两旁歪：定不住。');
            enter('square2', '晃得动：晷针歪了 ' + deg(leaned) + '，和这条线还是垂直的。', '只量一条线定不住。第二把角尺放在哪个方向，才能挡住？');
          }
        } else if (fr.kind === 'locked') {
          if (push[1] > 0.15) lockedNow();
          else say(...LIGHT);
        }
        else if (!S.sq[1].placed) say('还是晃得动。', '把第二把角尺也拖上晷面，再晃晃看。');
        else if (leaned > 0.12) {
          sfx.clink({ freq: 420, gain: 0.05 });
          S.parallelSeen = true;
          note(
            'parallel',
            '方向相同',
            '两把角尺在一条直线上，方向相同：晷针和它们都垂直，照样能歪。',
            '两把角尺方向相同，<br>还是定不住。',
          );
          say('照样晃得动：方向相同，挡的也是同一个方向。', '把第二把角尺换个方向放，再晃晃看。');
        } else say(...(blocked ? HELD : LIGHT));
        redraw();
      },
    };
    // The arrow u: turning it lights every direction the two squares can put together.
    const arrowDrag = {
      obj: arrowTip,
      plane: 'xy',
      offset: 0.075,
      enabled: () => live('lock'),
      hint: '拖着箭头 u 转',
      onStart() {},
      onDrag(p) {
        const a = Math.atan2(p.y, p.x),
          d = Math.atan2(Math.sin(a - S.u.a), Math.cos(a - S.u.a)),
          r = Math.hypot(p.x, p.y);
        if (r < 0.12) return;
        S.u = { a: S.u.a + d, r: clamp(r, 0.35, 0.8) };
        S.spun = [Math.min(S.spun[0], S.u.a), Math.max(S.spun[1], S.u.a)];
        const now = performance.now();
        HOURS.forEach((h, k) => {
          if ((litAt.get(k) ?? 0) < lockAt && spunOver(h)) {
            litAt.set(k, now);
            lastLit = now;
            sfx.clink({ freq: 1500, gain: 0.018 });
          }
        });
        place();
        redraw();
      },
      onEnd(moved) {
        if (!moved || !live('lock')) return;
        if (S.spun[1] - S.spun[0] > 0.95 * PI) spanned();
        else say('这些方向，m、n 都拼得出来。', '接着转，还有方向没有扫到。');
      },
    };
    const HELD = ['这个方向有角尺挡着。', '换个方向，再晃一晃。'],
      LIGHT = ['晃得太轻，看不出来。', '抓住针头，用力往一边拉。'];
    const drags = [sunDrag, rulerDrag, squareDrag(0), squareDrag(1), tipDrag, arrowDrag].map(held);
    const tap = (obj, step, onTap, hint) => ({
      release: true,
      obj,
      enabled: () => live(step),
      onTap: () => performance.now() - since > 450 && onTap(),
      hint,
      cuePulse(v) {
        breath = v / 0.09;
        dirty = true;
      },
    });
    const taps = [tap(m.linePick, 'why', defined, '点虚线，对一对'), tap(m.facePick, 'prove', reasoned, '点晷面，对一对'), tap(m.needlePick, 'sum', finished, '点晷针，对一对')];
    const api = draggable(m.dial, drags, { taps });
    const focus = { sun: m.sun, ruler: m.ruler, square1: m.squares[0], wiggle1: m.tip, why: m.linePick, lock: arrowTip, prove: m.facePick, sum: m.needlePick };
    cue = mathActionCue(camera, api, api, () => {
      if (page.done || page.reviewing) return null;
      if (S.step === 'square2') return S.sq[1].placed ? m.tip : m.squares[1];
      return focus[S.step];
    });

    // A right-angle mark between the needle n and a direction u in the face, at the foot.
    function corner(n, u, k = 0.24) {
      const a = [n[0] * k, n[1] * k, n[2] * k],
        b = [u[0] * k, u[1] * k, 0.008];
      const c = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      m.stick(a, c, white, 0.011);
      m.stick(b, c, white, 0.011);
    }
    const angleTo = (n, u) => Math.acos(clamp(n[0] * u[0] + n[1] * u[1] + n[2] * u[2], -1, 1));
    // The 3D marks: hour lines the shadow has crossed, the shadow, the ruler's line and its parallel
    // through P, the squares' lines, the right angles, the letters.
    function marks(now) {
      m.clearMarks();
      const s = [Math.cos(delta) * Math.cos(S.H), Math.cos(delta) * Math.sin(S.H), Math.sin(delta)];
      const end = m.castShadow(S.n, s);
      const sl = Math.hypot(...end),
        sd = [end[0] / sl, end[1] / sl, 0];
      const n = S.n,
        upright = Math.abs(n[2] - 1) < 0.002;
      const ray = (a, col, r, opt) => m.stick([Math.cos(a) * 0.07, Math.sin(a) * 0.07, 0.006], [Math.cos(a) * 0.93, Math.sin(a) * 0.93, 0.006], col, r, opt);
      // Hour lines: lit one by one under the passing shadow; after the lock, regrown from the two squares'
      // lines until the whole face is lit, then kept softly.
      if (S.spun) {
        const flash = Math.max(0, 1 - Math.abs((now - growAt) / 700 - 0.6));
        HOURS.forEach((a, k) => {
          if (!spunOver(a)) return;
          const p = Math.max(0, 1 - (now - (litAt.get(k) ?? -Infinity)) / 500);
          ray(a, amber, 0.009 + 0.008 * Math.max(p, flash), { op: 0.42 + 0.5 * Math.max(p, flash, S.step === 'prove' ? breath * 0.6 : 0), glow: 0.3 * Math.max(p, flash) });
        });
      } else if (['sun', 'ruler', 'why'].includes(S.step) && upright) {
        HOURS.forEach((a, k) => {
          if (!crossed(a)) return;
          const p = Math.max(0, 1 - (now - (litAt.get(k) ?? -Infinity)) / 500);
          ray(a, amber, 0.01 + 0.008 * p, { op: S.step === 'sun' ? 0.85 : 0.55, glow: 0.35 * p });
        });
      }
      // The shadow, as the bright line it is.
      const rul = S.ruler.on,
        shade = ['sun', 'ruler', 'why'].includes(S.step) || (S.step === 'square1' && !guide) || S.step === 'done';
      if (shade) m.stick([0, 0, 0.009], [end[0], end[1], 0.009], gold, 0.019, { glow: 0.3 });
      if (!rul && shade && S.step !== 'done') {
        corner(n, sd);
        const angle = angleTo(n, sd);
        const r = m.sprite(deg(angle), Math.abs(angle - PI / 2) < 0.02 ? gold : '#fc6255', 0.2);
        const k = sd[0] < 0 ? 1 : -1; // on the lower side of the shadow, away from the needle and its letter
        r.position.set(sd[0] * 0.6 - k * sd[1] * 0.26, sd[1] * 0.6 + k * sd[0] * 0.26, 0.06);
      }
      // The ruler's edge is a line not through P; the dashed line through P runs parallel to it.
      if (rul) {
        const a = S.ruler.a,
          w = [Math.cos(a), Math.sin(a), 0],
          u = [Math.cos(a - PI / 2), Math.sin(a - PI / 2)];
        const re = Math.max(0, Math.hypot(S.ruler.x, S.ruler.y) - EDGE),
          h = Math.sqrt(Math.max(0, 0.95 * 0.95 - re * re));
        const c = [u[0] * re, u[1] * re];
        const p = Math.max(0, 1 - (now - defAt) / 900);
        m.stick([c[0] - w[0] * h, c[1] - w[1] * h, 0.034], [c[0] + w[0] * h, c[1] + w[1] * h, 0.034], gold, 0.016, { glow: 0.3 + 0.3 * p });
        if (re > 0.02) m.dashed([-w[0] * 0.9, -w[1] * 0.9, 0.012], [w[0] * 0.9, w[1] * 0.9, 0.012], gold, 0.013 + (S.step === 'why' ? 0.014 * breath : 0));
        // The right angle at P, on the side away from the ruler so it never sits under it.
        const v = [-w[0], -w[1], 0];
        if (!S.known) return letters(n);
        corner(n, v);
        const r = m.sprite(deg(angleTo(n, w)), gold, 0.2);
        r.position.set(v[0] * 0.42 - u[0] * 0.16, v[1] * 0.42 - u[1] * 0.16, 0.24);
      }
      // Once squares are down, their lines are marked too, each with its right angle to the needle.
      S.sq.forEach((q, i) => {
        if (!q.placed) return;
        const u = [Math.cos(q.dir), Math.sin(q.dir), 0];
        m.stick([0, 0, ON], [u[0] * 0.92, u[1] * 0.92, ON], i ? violet : blue, 0.017, { glow: 0.3 });
        corner(n, u, 0.2);
        if (S.u) m.sprite(i ? 'n' : 'm', i ? violet : blue, 0.17).position.set(u[0] * 1.04, u[1] * 1.04, 0.09);
      });
      if (arrowTip.visible && S.step !== 'done') {
        const c = compose(),
          at = (k, w) => [w[0] * k, w[1] * k, ON + 0.012],
          px = at(c.x, c.m),
          py = at(c.y, c.n),
          u = [c.u[0], c.u[1], ON + 0.012];
        m.stick([0, 0, ON + 0.012], px, blue, 0.026);
        m.stick([0, 0, ON + 0.012], py, violet, 0.026);
        m.dashed(px, u, violet, 0.011);
        m.dashed(py, u, blue, 0.011);
        m.stick([0, 0, ON + 0.014], u, gold, 0.022, { glow: 0.3 });
        const L = Math.hypot(u[0], u[1]);
        m.sprite('u', gold, 0.18).position.set(u[0] * (1 + 0.17 / L), u[1] * (1 + 0.17 / L), 0.12);
      }
      if (guide) {
        const u = [Math.cos(guide.dir), Math.sin(guide.dir), 0];
        m.stick([0, 0, ON], [u[0] * 0.92, u[1] * 0.92, ON], guide.i ? violet : blue, 0.008 + 0.012 * guide.near, { op: 0.35 + 0.65 * guide.near });
      }
      // A white reference: the direction the needle should stand.
      if (!upright) {
        m.stick([0, 0, 0], [0, 0, needleLen * 1.05], white, 0.006);
        const lean = Math.acos(clamp(n[2], -1, 1));
        if (lean > 0.06) m.sprite(deg(lean), '#fc6255', 0.2).position.set(n[0] * needleLen * 0.5, n[1] * needleLen * 0.5, needleLen * 1.45);
      }
      const pulse = Math.max(0, 1 - (now - lockAt) / 1200);
      if (pulse > 0) m.stick([0, 0, 0], [0, 0, needleLen * 1.1], gold, 0.02 + 0.03 * pulse);
      if (S.step === 'sum' && breath > 0.02) m.stick([0, 0, 0], [0, 0, needleLen], gold, 0.012 + 0.03 * breath, { glow: 0.3 });
      letters(n);
    }
    function letters(n) {
      const L = m.sprite('l', white, 0.18);
      L.position.set(n[0] * needleLen * 1.15, n[1] * needleLen * 1.15, n[2] * needleLen * 1.15 + 0.05);
      const P = m.sprite('P', white, 0.16);
      P.position.set(-0.12, -0.14, 0.05);
      const al = m.sprite('α', white, 0.2);
      al.position.set(-0.78, 0.55, 0.05);
    }
    const V = (x, y) => new T.Vector3(x, y, 0);
    const add = page.test,
      check = page.check;
    function drag(d, path) {
      check(d.enabled(), '这一步还不能拖');
      d.onStart?.(V(...path[0]));
      for (const q of path.slice(1)) d.onDrag(V(...q));
      d.onEnd?.(true);
    }
    const touch = (i) => {
      check(taps[i].enabled(), '这一步还不能点');
      since = 0;
      taps[i].onTap();
    };
    const R = sunR * Math.cos(delta);
    const arc = (a0, a1) => {
      const out = [];
      for (let i = 0; i <= 14; i++) {
        const a = a0 + ((a1 - a0) * i) / 14;
        out.push([R * Math.cos(a), R * Math.sin(a)]);
      }
      return out;
    };
    add('开场先问问题', () => check(S.step === 'sun' && page.rowCount() === 1, '开场不对'));
    add(
      '拖太阳走：时刻线一条条亮',
      () => {
        drag(sunDrag, arc(PI, 0));
        check(page.has('shadow') && litAt.size >= 22, '影子扫过没有出结论');
      },
      0.3,
    );
    add('竹尺先放过 P', () => {
      check(S.step === 'ruler', '没有轮到竹尺');
      drag(rulerDrag, [[rulerHome.p.x, rulerHome.p.y], [0.2, 0.1], [0.03, 0.02]]);
      check(S.ruler.on && !page.has('def'), '过 P 的竹尺不该出定义');
    });
    add(
      '竹尺放在不过 P 的地方',
      () => {
        drag(rulerDrag, [[S.ruler.x, S.ruler.y], [0.2, 0.2], [0.32, 0.38]]);
        check(S.step === 'why' && !page.has('def'), '理由没有等学生想');
        touch(0);
        check(page.has('def') && S.ruler.on, '不过 P 的竹尺没有出定义');
      },
      0.3,
    );
    add('放第一把角尺', () => {
      drag(squareDrag(0), [[homes[0].p.x, homes[0].p.y], [0.3, -0.3], [0.6, -0.34]]);
      check(S.step === 'wiggle1' && !S.ruler.on, '角尺没放好');
    });
    add(
      '晃针：还能歪',
      () => {
        const v = freedom().v;
        drag(tipDrag, [[0, 0], [v[1] * 0.14, -v[0] * 0.14]]);
        check(S.step === 'wiggle1' && page.saying.includes('挡着'), '挡住的方向没有说清');
        drag(tipDrag, [[0, 0], [v[0] * 0.03, v[1] * 0.03]]);
        check(S.step === 'wiggle1' && page.saying.includes('太轻'), '轻晃说错了');
        drag(tipDrag, [[0, 0], [v[0] * 0.08, v[1] * 0.08], [v[0] * 0.16, v[1] * 0.16]]);
        check(page.has('one') && S.step === 'square2', '没晃出来');
      },
      0.5,
    );
    add('第二把放成同一方向，再晃', () => {
      const d = S.sq[0].dir;
      drag(squareDrag(1), [[homes[1].p.x, homes[1].p.y], [0.6 * Math.cos(d), 0.6 * Math.sin(d)]]);
      check(Math.abs(Math.cos(S.sq[1].dir - d) + 1) < 1e-6, '同方向的第二把没有挪到针脚另一侧');
      const v = freedom().v;
      drag(tipDrag, [[0, 0], [v[0] * 0.16, v[1] * 0.16]]);
      check(S.parallelSeen, '方向相同时没有晃出来');
    });
    add(
      '第二把换个方向，再晃',
      () => {
        const d = S.sq[0].dir + PI / 2;
        drag(squareDrag(1), [[0.6 * Math.cos(S.sq[1].dir), 0.6 * Math.sin(S.sq[1].dir)], [0.6 * Math.cos(d), 0.6 * Math.sin(d)]]);
        drag(tipDrag, [[0, 0], [0.1, 0.1]]);
        check(S.locked && S.step === 'lock' && !page.has('theorem'), '相交时没定住');
        const a = S.u.a;
        drag(arrowDrag, [0, 0.5, 1].map((t) => [0.6 * Math.cos(a + t), 0.6 * Math.sin(a + t)]));
        check(S.step === 'lock' && page.saying.includes('没有扫到'), '没转够就往下走');
        drag(arrowDrag, [1, 2, 3, 3.3].map((t) => [0.6 * Math.cos(a + t), 0.6 * Math.sin(a + t)]));
        check(S.step === 'prove' && !page.has('theorem'), '没有停下来等学生算 l·u');
        const c = compose();
        check(Math.hypot(c.x * c.m[0] + c.y * c.n[0] - c.u[0], c.x * c.m[1] + c.y * c.n[1] - c.u[1]) < 1e-9, 'u 不等于 xm + yn');
        touch(1);
        check(page.has('theorem') && S.step === 'sum', '点晷面没有对出定理');
        touch(2);
      },
      1.5,
    );
    add('答句', () => check(page.done && page.has('answer') && page.has('only'), '没有答完'));
    add('回看与重来', () => {
      const rows = [...document.querySelectorAll('.ac-row')];
      rows[2]?.click();
      check(page.reviewing && S.ruler.on, '点板书没有回到放竹尺那一刻');
      page.reset();
      check(S.step === 'sun' && page.rowCount() === 1 && !S.ruler.on && !S.spun && !S.u, '重来没有清空');
      sunDrag.onStart(V(...arc(PI, 0)[0]));
      sunDrag.onDrag(V(...arc(PI, 0)[14]));
      page.reset();
      sunDrag.onDrag(V(0, 1));
      sunDrag.onEnd(true);
      check(S.step === 'sun' && S.H === PI && page.rowCount() === 1, '重来以后，手里的拖动还在算');
    });
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.3, d: 0.26, h: 0.27 },
      view: { elev: 25, azim: 0, lookY: 0.5, frameMargin: 1.08, portraitBottomInset: 50 },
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
        later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        const now = performance.now();
        // A wobbled needle springs back upright when let go.
        if (back) {
          const t = clamp((now - back.at) / 320, 0, 1),
            e = T.MathUtils.smoothstep(t, 0, 1);
          const v = [back.from[0] * (1 - e), back.from[1] * (1 - e), 0];
          S.n = [v[0], v[1], Math.sqrt(Math.max(0, 1 - v[0] * v[0] - v[1] * v[1]))];
          place();
          if (t >= 1) {
            S.n = [0, 0, 1];
            back = null;
          }
          dirty = true;
        }
        const moving = back || now - defAt < 1000 || now - lockAt < 2400 || now - growAt < 2400 || now - lastLit < 600;
        if ((dirty || moving || now < drawUntil) && now - lastDraw > 30) {
          marks(now);
          dirty = false;
          lastDraw = now;
        }
        page.update();
        cue.update(S.step + S.sq.map((q) => q.placed).join());
      },
      dispose() {
        leaveMath?.();
        page.dispose();
        if (stage) stage.calm = wasCalm;
        cue.dispose();
        api.dispose();
        for (const o of arrowTip.children) o.geometry.dispose(), o.material.dispose();
        m.clearMarks();
        m.dispose();
      },
      debug: { S, qa: page.qa, m, parts: () => ({ ground: m.dial, drags }) },
    };
  },
};
