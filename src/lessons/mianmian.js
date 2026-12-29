// 必修第二册 8.6.3 · 平面与平面垂直（第一课时，第 155–158 页）：门开到哪里，门面都和地面垂直。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage } from './kit/mathPage.js';
import { makeGate, BLUE, TEAL, WHITE, PETALS } from './kit/mianmianScene.js';
import { BEAM, DOOR_TOP, DOOR_LOW, LEAN, UP, leaf, pivot, edgeOnFloor, doorFloor, scrape, inDoor, inFrame, angle, plus, minus, mul, dot, unit } from './kit/mianmianMath.js';
import './kit/mianmian.css';

const PI = Math.PI,
  R = PI / 180,
  RIGHT = PI / 2;
const clamp = T.MathUtils.clamp,
  ease = (k) => T.MathUtils.smoothstep(k, 0, 1);
const deg = (v) => Math.round(v / R) + '°';
const it = (s, c) => '<i' + (c ? ' class="mm-' + c + '"' : '') + '>' + s + '</i>';
const al = it('α', 'a'),
  be = it('β', 'b'),
  ga = it('γ', 'g'),
  l = it('l'),
  O = it('O'),
  mm = it('m'),
  OA = it('OA', 'a'),
  OB = it('OB', 'b'),
  OC = it('OC', 'g');
const opening = '门开到哪里，门面都和地面垂直，为什么？';
const whole = (html) => '<span class="mm-n">' + html + '</span>';
const text = {
  dihedral: '从一条直线出发的两个半平面所组成的图形叫做<b>二面角</b>。这条直线叫做二面角的棱，这两个半平面叫做二面角的面。门轴 ' + l + ' 是棱，门面 ' + al + '、门框面 ' + be + ' 是两个面。',
  plane: '在棱 ' + l + ' 上任取一点 ' + O + '，以 ' + O + ' 为垂足，在 ' + al + '、' + be + ' 内分别作垂直于棱 ' + l + ' 的射线 ' + OA + '、' + OB + '，∠' + it('AOB') + ' 叫做二面角的<b>平面角</b>。',
  any: '∠' + it('AOB') + ' 的大小和 ' + O + ' 取在哪里无关。',
  square: '两个平面相交，如果它们所成的二面角是<b>直二面角</b>（平面角是直角），就说这两个平面<b>互相垂直</b>。',
  why: whole(l + ' ⊥ 地面 ' + ga) + '，所以 ' + whole(l + ' ⊥ ' + mm) + '，' + whole(l + ' ⊥ ' + OC) + '。又 ' + whole(OC + ' ⊥ ' + mm) + '，所以 ' + l + ' 和 ' + OC + ' 的夹角就是 ' + whole(al + '-' + mm + '-' + ga) + ' 的平面角：90°。',
  theorem: '如果一个平面过另一个平面的垂线，那么这两个平面垂直。' + whole(l + ' ⊂ ' + al + '，' + l + ' ⊥ ' + ga + ' ⇒ ' + al + ' ⊥ ' + ga),
  answer: '门面总过门轴，门轴垂直于地面。<br>所以门开到哪里，门面都和地面垂直。',
};
// Letters are printed italic wherever they are read, so that l is never taken for 1.
const slant = (s) => s.replace(/[A-Za-z]+(?![^<]*>)/g, '<i>$&</i>');
const REACH = { a: 0.66, b: 0.82, c: 0.8 };
const BIN = (2 * PI) / PETALS;
const fresh = () => ({
  step: 'open',
  th: 0.3,
  oy: 1.03,
  split: false,
  a: 0.6,
  b: -0.46,
  lo: 1.03,
  hi: 1.03,
  ghosts: [],
  from: RIGHT,
  to: RIGHT,
  tau: 0,
  leaned: false,
  left: false, // the line has been seen to leave the leaning door
  c: 0,
  seen: [],
  mark: '',
});

export default {
  id: 'mianmian',
  fig: '推门',
  title: '平面与平面垂直',
  flow: 'explore',
  ask: opening,
  conclusion: {
    page: 163,
    rect: [66, 604, 400, 772],
    crops: [
      { page: 162, rect: [54, 74, 533, 178] },
      { page: 162, rect: [54, 526, 533, 590] },
      { page: 162, rect: [54, 712, 533, 774] },
      { page: 163, rect: [66, 196, 540, 236] },
      { page: 163, rect: [66, 446, 420, 540] },
      { page: 163, rect: [66, 604, 400, 772] },
      { page: 164, rect: [78, 54, 410, 98] },
    ],
    quote: '如果一个平面过另一个平面的垂线，那么这两个平面垂直。',
    why:
      '门开大，大的是门面和门框面张成的二面角。量它，要在棱上取一点，在两个面里各作一条垂直于棱的射线。斜着作，门没动，读数也会变。<br><br>' +
      '门面和地面也成一个二面角，棱是两个面的交线 <i>m</i>。门轴 <i>l</i> 垂直于地面，就垂直于地面内的每一条直线，所以 <i>l</i> 和 <i>m</i> 垂直，也和地面上那条 <i>OC</i> 垂直。<i>OC</i> 又垂直于 <i>m</i>，它和门轴的夹角就是平面角，只能是 90°。理由里没有用到门开了多大，所以门转到哪里都成立。<br><br>' +
      '门轴歪了，门面一般就不再垂直于地面。只有转到门面里又含有一条铅垂线的位置，两个面才重新垂直。',
    src: '人教 A 版必修第二册，第 155 至 158 页。地面按水平的平面、门面按平面处理；课本讲的是用铅锤检查墙面，道理相同。',
  },
  create({ camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeGate(group);
    const S = fresh();
    let ui,
      stage,
      wasCalm,
      t = 0,
      last = 0;
    // Things in motion, never part of a snapshot.
    let events = [],
      hold = false,
      spin = 0,
      goal = 0,
      pushed = false,
      grab = null,
      bursts = [],
      shift = null;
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
        say(opening, '先推一推门。把门开大，大的是哪个角？');
      },
    });
    const say = (big, small = '') => page.say(slant(big), slant(small));
    const note = (id, head, html, comment) => page.note(id, head, html, comment.split('<br>').map(slant).join('<br>'));
    function settle(state) {
      grab = null; // a drag cut short finds nothing
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      events = [];
      bursts = [];
      hold = pushed = false;
      grab = shift = null;
      spin = 0;
      for (const k in since) delete since[k];
      Object.assign(S, state);
      goal = S.th;
      stage.resetView();
    }
    function beat(freq, p) {
      bursts.push({ t, p });
      sfx.ding(freq, { gain: 0.06, decay: 1.2 });
      sfx.ding(freq * 1.5, { gain: 0.03, decay: 1.4 });
    }
    const click = () => sfx.clink({ freq: 660, gain: 0.04 });
    const thud = (g) => sfx.clink({ freq: 150, gain: g });

    // ---- 一、推门 ----
    // Called once when a pushed door has come to rest.
    function rested() {
      if (hold || page.done || page.reviewing) return;
      if (S.step === 'open') {
        if (S.th < 100 * R) {
          say(S.th < 0.12 ? '门关上了，两个面贴在一起。' : '门开大了一些，是哪两个面张开了？', '再推大一些看看。');
          return;
        }
        hold = true;
        start('dihedral');
        S.split = true;
        beat(523, [0, 0.95, 0]);
        note('dihedral', '定义', text.dihedral, '门面和门框面，从同一条门轴张开。<br>门轴是棱，这两个半平面是二面角的面。');
        say('门面和门框面从门轴 l 张开，这个图形叫二面角。', '这个角有多大？在 l 上取一点 O 来量：拖动 A 和 B，门没动，读数变不变？');
        after(1.3, () => {
          hold = false;
          S.step = 'measure';
          start('measure');
        });
      } else if (S.step === 'plumb') {
        S.from = Math.min(S.from, S.th);
        S.to = Math.max(S.to, S.th);
        if (S.to - S.from < 55 * R) {
          say('这里，铅垂线贴着门面。', '再推远一点，换个位置看看。');
          return;
        }
        S.step = 'skew';
        start('skew');
        click();
        say('开到哪里，线都贴着门面。靠什么保证？', '把门轴上头的铜套往右拖，让门轴歪一点。');
      } else if (S.step === 'skew' && S.leaned) lean();
      else if (S.step === 'check') {
        S.from = Math.min(S.from, S.th);
        S.to = Math.max(S.to, S.th);
        if (S.th < 100 * R || S.to - S.from < 25 * R) {
          say('线又贴住门面了。', S.th < 100 * R ? '把门再推开一些。' : '再推远一点，换个位置看看。');
          return;
        }
        S.step = 'foot';
        start('foot');
        click();
        say('一条门轴，怎么管得住整个门面？', '把 O 拖到门轴脚下，量门面和地面的角。');
      } else if (S.step === 'turn') say('转过的每一面，都过同一条门轴。', '接着推，转满一圈。');
    }

    // ---- 二、平面角 ----
    const reading = () => angle(inDoor(S.th, S.a), inFrame(S.b));
    let held = 0; // how the ray stood when it was picked up
    function measured() {
      if (S.a || S.b) {
        if (held === S.a + S.b) return;
        const one = S.a === 0 ? '把 B 也摆到和门轴垂直的地方。' : S.b === 0 ? '把 A 也摆到和门轴垂直的地方。' : '把 OA、OB 都摆成和门轴垂直，看停在多少。';
        say(deg(reading()) === deg(S.th) ? '读数到了 ' + deg(S.th) + '，可还有一边没和门轴垂直。' : '门没动，读数却变成了 ' + deg(reading()) + '。', one);
        return;
      }
      beat(659, [0, S.oy, 0]);
      start('square');
      note('plane', '定义', text.plane, '两边都和棱垂直，角才定得下来。<br>这时的 ∠AOB 就是二面角的平面角。');
      S.step = 'slide';
      say('两边都垂直于棱，读数才定下来：' + deg(S.th) + '。', 'O 换个地方呢？把 O 沿门轴上下拖一拖。');
    }

    // ---- 三、直二面角 ----
    function squared() {
      hold = true;
      goal = S.th = RIGHT;
      spin = 0;
      start('square');
      beat(740, [0, S.oy, 0]);
      note('square', '定义', text.square, '平面角是直角，叫做直二面角。<br>这时门面和门框面互相垂直。');
      say('平面角是直角：门面和门框面互相垂直。', '门面和地面呢？这里挂下一条铅垂线：推着门走，看线离不离开门面。');
      after(1.5, () => {
        hold = false;
        S.step = 'plumb';
        S.from = S.to = S.th;
        start('plumb');
      });
    }

    // ---- 四、门轴一歪 ----
    function lean() {
      S.left = true;
      const flat = Math.abs(S.th - PI) < 0.03;
      say(
        flat ? '偏偏这里又贴上了：门面里又有一条铅垂线。' : '门轴一歪，门自己晃过去，线离开了门面。',
        flat ? '别处就不行。把铜套推回去，扶正门轴。' : '门面和地面只成 ' + deg(doorFloor(S.tau, S.th).angle) + '。把铜套推回去扶正。',
      );
    }

    // ---- 五、三条线两两垂直 ----
    const offSquare = () => {
      // How far OC is from square to the edge m, on whichever side it lies.
      const k = Math.cos(S.c - S.th);
      return Math.asin(clamp(k, -1, 1));
    };
    function footed() {
      S.step = 'oc';
      S.oy = 0;
      S.c = S.th - 38 * R;
      start('m');
      click();
      say('门面和地面的棱，是门底下这条线 m。', '在地面上转动 OC，让它和 m 垂直。');
    }
    function reasoned() {
      S.mark = 'why';
      start('triple');
      beat(784, [0, 0, 0]);
      say('l 和 OC 都垂直于棱 m，它们的夹角就是平面角。', '这个角正好是 90°，为什么？想好了，点门轴 l 对一对。');
    }
    function proved() {
      hold = true;
      S.mark = '';
      note('why', '证明', text.why, 'l 和 OC 都垂直于棱 m，夹角就是平面角。<br>l 垂直于地面，所以 l ⊥ OC，正好 90°。');
      S.mark = 'theorem';
      start('theorem');
      beat(880, [0, 0.8, 0]);
      note('theorem', '定理', text.theorem, '门面过地面的一条垂线，<br>这两个平面就垂直。');
      say('l 垂直于地面，就垂直于 OC：过垂线 l 的门面垂直于地面。', '门开到别处呢？理由变了没有？推着门转满一圈。');
      after(1.8, () => {
        S.step = 'turn';
        S.mark = '';
        S.seen = [];
        hold = false;
        pass15(S.th);
      });
    }
    const bin = (th) => ((Math.round(th / BIN) % PETALS) + PETALS) % PETALS;
    function pass15(th) {
      const k = bin(th);
      if (S.seen.some((q) => q === k)) return;
      S.seen.push(k);
      start('petal' + k);
      sfx.ding(392 * Math.pow(2, ((S.seen.length * 7) % 24) / 24), { gain: 0.014, decay: 0.5 });
      if (S.seen.length === PETALS) bloom();
    }
    function bloom() {
      hold = true;
      grab = null;
      // The door runs on and comes to rest wide open to the reader.
      const rest = 118 * R,
        turns = Math.ceil((S.th - rest) / (2 * PI));
      if (stage.viewChanged) stage.resetView();
      shift = { t0: t, from: S.th, to: rest + turns * 2 * PI };
      after(1.5, () => {
        if (stage.viewChanged) stage.resetView();
        shift = null;
        S.th = goal = rest;
        hold = false;
        S.step = 'done';
        start('bloom');
        beat(988, [0, DOOR_TOP, 0]);
        page.finish(text.answer);
      });
    }

    // The door is pushed again while a row of the board is being looked back at: the finished figure returns.
    function replay() {
      page.resume();
      Object.assign(S, { step: 'done', oy: 0, tau: 0, split: true, mark: '', seen: Array.from({ length: PETALS }, (_, k) => k) });
      goal = S.th;
      page.say(text.answer);
    }

    // ---- Dragging: everything is found from the line of sight itself ----
    let sight = null;
    const eyeRay = () => {
      m.gate.updateWorldMatrix(true, false);
      const o = m.gate.worldToLocal(sight.ray.origin.clone()),
        q = m.gate.worldToLocal(sight.ray.origin.clone().add(sight.ray.direction));
      return { o: o.toArray(), d: unit(q.sub(o).toArray()) };
    };
    const onPlane = (n, p0 = [0, 0, 0]) => {
      const { o, d } = eyeRay(),
        k = dot(d, n);
      if (Math.abs(k) < 1e-3) return null;
      const s = dot(minus(p0, o), n) / k;
      return s > 0 && s < 200 ? plus(o, mul(d, s)) : null;
    };
    const onLine = (p0, u) => {
      const { o, d } = eyeRay(),
        w = minus(p0, o),
        k = dot(u, d),
        q = 1 - k * k;
      return q < 1e-3 ? 0 : (k * dot(w, d) - dot(w, u)) / q;
    };
    // draggable() needs some plane it can always hit; the real point comes from the functions above.
    const facing = () => {
      if (!sight) return ['xz', 0];
      const { d } = eyeRay(),
        i = [0, 1, 2].reduce((p, q) => (Math.abs(d[q]) > Math.abs(d[p]) ? q : p), 0);
      return [['yz', 'xz', 'xy'][i], Math.sign(d[i]) * 60];
    };
    const drags = [];
    function drag(obj, steps, hint, { target, begin, read, move, end }) {
      const item = {
        obj,
        cueTarget: target,
        get plane() {
          return facing()[0];
        },
        get offset() {
          return facing()[1];
        },
        // After the answer the door still turns, so a hand that keeps pushing never drags the book instead.
        enabled: () => !hold && (page.done ? obj === m.door : steps.includes(S.step) && !(obj === m.beads.C && S.mark)),
        hint: () => (item.enabled() ? (typeof hint === 'function' ? hint() : hint) : ''),
        onStart() {
          if (page.done && (page.reviewing || S.step !== 'done')) replay();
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
          if (grab === item) {
            grab = null;
            if (item.enabled()) end?.();
          }
          grab = null;
        },
        begin,
        move,
        end,
      };
      drags.push(item);
      return item;
    }
    const range = () =>
      S.step === 'open' ? [0, 150 * R] : S.step === 'turn' || S.step === 'done' ? [-1e9, 1e9] : [scrape(S.tau), PI];
    let handY = 0.75,
      handTh = null;
    const hand = () => {
      const p = onPlane(UP, [0, handY, 0]);
      return p && Math.hypot(p[0], p[2]) > 0.14 && Math.hypot(p[0], p[2]) < 9 ? Math.atan2(p[2], p[0]) : null;
    };
    const doorDrag = drag(m.door, ['open', 'right', 'plumb', 'skew', 'check', 'turn', 'done'], '按住门推，门绕着门轴转', {
      target: m.panel,
      begin() {
        goal = S.th;
        spin = 0;
        pushed = true;
        if (!sight) return;
        const p = onPlane(leaf(S.tau, S.th).n);
        handY = p ? clamp(p[1], 0.1, DOOR_TOP) : 0.75;
        handTh = hand();
      },
      read() {
        const now = hand();
        if (now === null) return null;
        if (handTh === null) handTh = now;
        let d = now - handTh;
        d -= Math.round(d / (2 * PI)) * 2 * PI;
        handTh = now;
        // Leave no more than half a turn between the hand and the door, whichever way it goes.
        return clamp(goal + d, S.th - 2.6, S.th + 2.6);
      },
      move(v) {
        const [a, b] = range();
        goal = clamp(v, a - 0.2, b + 0.2);
      },
      end() {
        if (S.step === 'right') {
          const g = clamp(goal, 0, PI);
          if (Math.abs(g - RIGHT) < 2.6 * R || Math.abs(S.th - RIGHT) < 0.5 * R) squared();
          else {
            S.th = goal = g;
            spin = 0;
            pushed = false;
            say('现在是 ' + deg(g) + '，' + (g < RIGHT ? '还不到直角。' : '超过了直角。'), '推着门，让读数停在 90°。');
          }
        }
      },
    });
    const magnet = (e) => (Math.abs(e) < 4.5 * R ? 0 : e);
    const swing = (key, reach, point) => ({
      begin() {
        held = S.a + S.b;
      },
      read() {
        const p = point();
        return p ? Math.atan2(p[1], Math.max(0.12, p[0])) : null;
      },
      move(v) {
        // The end stays on its face: neither above the door nor into the floor.
        const e = magnet(clamp(v, -Math.asin(clamp((S.oy - 0.12) / reach, 0, 0.86)), Math.asin(clamp((1.42 - S.oy) / reach, 0, 0.86))));
        if (e === 0 && S[key] !== 0) click();
        S[key] = e;
      },
      end: measured,
    });
    const aDrag = drag(m.beads.A, ['measure'], '在门面上拖动 A', swing('a', REACH.a, () => {
      const p = onPlane(leaf(0, S.th).n);
      return p && [dot(p, inDoor(S.th, 0)), p[1] - S.oy];
    }));
    const bDrag = drag(m.beads.B, ['measure'], '在门框面上拖动 B', swing('b', REACH.b, () => {
      const p = onPlane([0, 0, 1]);
      return p && [p[0], p[1] - S.oy];
    }));
    const STEP = 0.2;
    const oDrag = drag(m.beads.O, ['slide', 'foot'], () => (S.step === 'foot' ? '沿门轴拖到最下面' : '沿门轴上下拖'), {
      read: () => onLine([0, 0, 0], UP),
      move(v) {
        const y = S.step === 'foot' ? (v < 0.09 ? 0 : clamp(v, 0, 1.3)) : clamp(v, 0.22, 1.36);
        if (S.step === 'slide') {
          const lo = Math.min(S.oy, y),
            hi = Math.max(S.oy, y);
          for (let k = Math.ceil(lo / STEP); k * STEP <= hi; k++) if (S.ghosts.indexOf(k) < 0) S.ghosts.push(k);
          S.lo = Math.min(S.lo, y);
          S.hi = Math.max(S.hi, y);
        }
        S.oy = y;
      },
      end() {
        if (S.step === 'foot') {
          if (S.oy > 0) say('O 还没到门轴脚下。', '接着往下拖，拖到地面。');
          else footed();
          return;
        }
        if (S.hi - S.lo < 0.5) {
          say('角还是 ' + deg(S.th) + '。', '再拖远一点，上下都走一走。');
          return;
        }
        click();
        note('any', '探究', text.any, 'OA、OB 只是平行移动，方向没有变。<br>所以 O 取在哪里，角都一样大。');
        S.step = 'right';
        start('right');
        say('OA、OB 只是平行移动，角一点没变。', '再推门，让这个角正好是 90°。');
      },
    });
    let slot = 0;
    const collarDrag = drag(m.collar, ['skew'], () => (S.leaned ? '往左推回去，扶正门轴' : '往右拖，门轴就歪了'), {
      begin() {
        slot = sight ? BEAM * Math.tan(S.tau) - onLine([0, BEAM - 0.06, 0], [1, 0, 0]) : 0;
      },
      read: () => onLine([0, BEAM - 0.06, 0], [1, 0, 0]) + slot,
      move(v) {
        const was = S.tau;
        S.tau = clamp(Math.atan(v / BEAM), 0, LEAN);
        if (S.tau < 0.9 * R) S.tau = 0;
        if (S.tau === 0 && was) click();
        if (was === 0 && S.tau) thud(0.05);
      },
      end() {
        if (S.tau >= 5 * R) {
          if (!S.leaned) {
            start('leaned');
            say('门轴歪了，门自己晃过去。', '等它停下，看线还贴不贴门面。');
          }
          S.leaned = true;
          pushed = true;
          // Wide open against the frame a leaning door could balance; a touch sets it going.
          if (S.th > PI - 0.3) spin = -0.35;
          return;
        }
        if (!S.leaned) {
          say('歪得还看不出来。', '把铜套再往右拖一点。');
          return;
        }
        if (S.tau > 0) {
          say('门轴还没有扶正。', '把铜套一直推到左头。');
          return;
        }
        S.step = 'check';
        start('check');
        spin = 0;
        goal = S.th;
        pushed = false;
        S.from = S.to = S.th;
        say(
          S.left ? '门轴扶正，又垂直于地面了，线也贴住了门面。' : '刚才一歪，线离开了门面；扶正门轴，垂直于地面，又贴住了。',
          S.th < 100 * R ? '把门推开，再看看这条线。' : '推着门走一走，再看看这条线。',
        );
      },
    });
    const cDrag = drag(m.beads.C, ['oc'], '在地面上转动 OC', {
      read() {
        const p = onPlane(UP);
        return p && Math.hypot(p[0], p[2]) > 0.06 ? Math.atan2(p[2], p[0]) : null;
      },
      move(v) {
        if (S.mark) return;
        const was = offSquare();
        S.c = v;
        const e = offSquare();
        if (Math.abs(e) < 4.5 * R) {
          S.c = S.th + (Math.sin(S.c - S.th) > 0 ? RIGHT : -RIGHT);
          if (Math.abs(was) > 1e-6) click();
        }
      },
      end() {
        if (S.mark) return;
        if (Math.abs(offSquare()) < 1e-6) reasoned();
        else say('OC 和棱 m 成 ' + deg(Math.acos(Math.cos(S.c - S.th))) + '，还没有垂直。', '平面角的两边，都要垂直于棱。再转一转。');
      },
    });

    const pivotTap = {
      obj: m.pivotPick,
      enabled: () => S.step === 'oc' && S.mark === 'why' && !hold && !page.reviewing,
      hint: '点门轴 l，对一对',
      release: true,
      onTap: proved,
      cuePulse: (v) => (m.pens.axis.k = 1 + v * 9),
    };
    const core = draggable(m.gate, drags, { taps: [pivotTap] });
    const see = (name) => (ray, e) => {
      sight = ray;
      return core[name](ray, e);
    };
    const pointer = { ...core, down: see('down'), move: see('move'), up: see('up') };
    function current() {
      if (page.done || page.reviewing || hold || grab) return null;
      return {
        open: m.door,
        measure: S.a ? m.beads.A : m.beads.B,
        slide: m.beads.O,
        right: m.door,
        plumb: m.door,
        skew: m.collar,
        check: m.door,
        foot: m.beads.O,
        oc: S.mark ? m.pivotPick : m.beads.C,
        turn: m.door,
      }[S.step];
    }
    const cue = mathActionCue(camera, pointer, core, current);

    // ---- The door's motion: heavy, and pulled by its own weight once the pivot leans ----
    function swingDoor(dt) {
      const [lo, hi] = range(),
        was = S.th;
      if (shift) {
        S.th = shift.from + (shift.to - shift.from) * ease((t - shift.t0) / 1.4);
      } else if (grab === doorDrag) {
        S.th += (goal - S.th) * (1 - Math.exp(-dt * 13));
        S.th = clamp(S.th, lo, hi);
        if (S.step === 'skew' && S.tau > 3 * R && S.th > PI - 1.6 * R) S.th = PI;
        spin = dt ? spin * 0.7 + (0.3 * (S.th - was)) / dt : spin;
      } else {
        spin -= 9 * Math.sin(S.tau) * Math.sin(S.th) * dt;
        spin *= Math.exp(-dt * (S.step === 'turn' ? 0.9 : S.tau ? 0.8 : 3.2));
        spin = clamp(spin, -5, 5);
        S.th += spin * dt;
        if (S.th < lo || S.th > hi) {
          S.th = clamp(S.th, lo, hi);
          if (Math.abs(spin) > 0.3) thud(Math.min(0.09, 0.03 * Math.abs(spin)));
          spin = Math.abs(spin) > 0.3 ? -0.22 * spin : 0;
        }
        goal = S.th;
        const pinned = !S.tau || S.th <= lo + 1e-3 || Math.abs(S.th - PI) < 1e-3;
        if (Math.abs(spin) < 0.04 && pinned) {
          spin = 0;
          if (pushed && !grab) {
            pushed = false;
            rested();
          }
        }
      }
      if (S.step === 'plumb') {
        S.from = Math.min(S.from, S.th);
        S.to = Math.max(S.to, S.th);
      }
      if (S.step === 'turn' && !hold) {
        const n = Math.ceil(Math.abs(S.th - was) / (BIN / 2));
        for (let i = 1; i <= n && !hold; i++) pass15(was + ((S.th - was) * i) / n);
      }
    }

    // ---- Drawing: everything comes from S and the clock ----
    const square = (pen, o, u, v, k = 0.1) => pen.path([plus(o, mul(u, k)), plus(o, plus(mul(u, k), mul(v, k))), plus(o, mul(v, k))]);
    const between2 = (u, v, k) => {
      const w = angle(u, v);
      if (w < 1e-3) return u;
      if (w > PI - 1e-3) return unit(plus(mul(u, 1 - 2 * k), [0, 0, 1]));
      return plus(mul(u, Math.sin((1 - k) * w) / Math.sin(w)), mul(v, Math.sin(k * w) / Math.sin(w)));
    };
    const arc = (pen, o, u, v, r) => pen.path(Array.from({ length: 25 }, (_, i) => plus(o, mul(between2(u, v, i / 24), r))));
    const box = (pen, u, v, k = 1) => {
      // The outline of a face hinged on the pivot, drawn from the pivot outwards.
      const y0 = mul(v, DOOR_LOW),
        y1 = mul(v, DOOR_TOP),
        w = mul(u, k);
      pen.path([y0, plus(y0, w)]);
      pen.path([y1, plus(y1, w)]);
      if (k >= 1) pen.path([plus(y0, w), plus(y1, w)]);
    };
    const wide = innerWidth < 760 ? 1.9 : 1; // arrow heads open wider on a phone, where lines are relatively thick
    // Small running chevrons beside the thing to move now.
    function chevrons(p, u, side) {
      const w = 0.05 * ease((t * 0.9) % 1),
        k = 0.036 * wide;
      for (let i = 0; i < 2; i++) {
        const c = plus(p, mul(u, 0.055 * wide * i + w));
        m.pens.white.path([plus(plus(c, mul(u, -k)), mul(side, k)), c, plus(plus(c, mul(u, -k)), mul(side, -k))]);
      }
    }
    function arcArrow(r, from, to) {
      const pts = [],
        f = (a, q = r) => [q * Math.cos(a), 0.012, q * Math.sin(a)],
        s = Math.sign(to - from),
        run = (t * 0.6) % 1;
      const a0 = from + (to - from) * ease(run) * 0.5,
        a1 = from + (to - from) * (0.35 + 0.65 * ease(run));
      for (let i = 0; i <= 14; i++) pts.push(f(a0 + ((a1 - a0) * i) / 14));
      m.pens.white.path(pts);
      m.pens.white.path([f(a1 - s * 0.055 * wide, r + 0.045 * wide), f(a1), f(a1 - s * 0.055 * wide, r - 0.045 * wide)]);
    }
    function draw() {
      const q = m.pens,
        { d, a, n } = leaf(S.tau, S.th),
        step = S.step,
        idle = !grab && !hold && !page.done && !page.reviewing && !pushed;
      m.clear();
      const inside = ['measure', 'slide', 'right'].includes(step),
        ground = ['plumb', 'skew', 'check', 'foot', 'oc', 'turn', 'done'].includes(step),
        proof = ['oc', 'turn', 'done'].includes(step);
      const seenDihedral = S.split;

      // Two faces hinged on one line.
      const k1 = ease(age('dihedral') / 0.9),
        flash = Math.max(0, 1 - age('dihedral') / 2.2),
        flash2 = Math.max(0, 1 - age('square') / 1.6);
      const between = seenDihedral && !ground;
      if (seenDihedral) q.axis.line([0, 0, 0], mul(a, (BEAM - 0.02) / a[1]));
      q.gold.k = 1;
      m.setVeil('beta', between ? 0.13 * k1 + 0.2 * flash + 0.14 * flash2 * (step === 'right' ? 1 : 0) : 0);
      m.setVeil('alpha', between ? 0.02 * k1 + 0.3 * flash + 0.2 * flash2 * (step === 'right' ? 1 : 0) : step === 'done' ? 0 : 0.26 * Math.max(0, 1 - age('theorem') / 2.4));
      if (between) {
        box(q.gold, mul([1, 0, 0], 1.1), UP, k1);
        box(q.blue, mul(d, 0.985), a, k1);
        if (k1 > 0.6) {
          m.at('al', plus(plus(mul(d, 0.86), mul(a, 1.36)), mul(n, 0.03)), k1);
          m.at('be', [0.94, 1.36, 0], k1);
          m.at('l', [-0.09, 1.58, 0], k1);
        }
      }

      // The angle at O.
      const o = [0, S.oy, 0],
        beads = m.beads;
      beads.A.visible = beads.B.visible = step === 'measure';
      beads.O.visible = inside || step === 'foot' || proof;
      m.place(beads.O, o);
      if (step === 'foot') m.at('O', plus(o, [-0.12, 0.02, 0]));
      if (inside) {
        const u = inDoor(S.th, S.a),
          v = inFrame(S.b),
          grow = ease(age('measure') / 0.7),
          w = angle(u, v);
        const A = plus(o, mul(u, REACH.a * grow)),
          B = plus(o, mul(v, REACH.b * grow));
        q.blue.line(o, A);
        q.gold.line(o, B);
        m.place(beads.A, A);
        m.place(beads.B, B);
        m.at('A', plus(A, [0, S.a < 0 ? -0.13 : 0.12, 0]), grow);
        m.at('B', plus(B, [0, S.b < 0 ? -0.13 : 0.12, 0]), grow);
        m.at('O', plus(o, [S.a > 0.2 ? 0.08 : -0.1, 0.12, 0]), grow);
        // The ray in the hand shows where square is, clearer the nearer it comes.
        const key = grab === aDrag ? 'a' : grab === bDrag ? 'b' : '';
        q.faint.k = 1;
        if (step === 'measure' && key && S[key]) {
          q.faint.k = 0.3 + 1.2 * Math.max(0, 1 - Math.abs(S[key]) / 0.5);
          const w0 = key === 'a' ? inDoor(S.th, 0) : inFrame(0);
          for (let i = 0; i < 6; i++) q.faint.line(plus(o, mul(w0, i * 0.13)), plus(o, mul(w0, i * 0.13 + 0.07)));
          square(q.faint, o, UP, w0);
        }
        if (S.a === 0) square(q.white, o, UP, u);
        if (S.b === 0) square(q.white, o, UP, v);
        const done = S.a === 0 && S.b === 0;
        m.fan(o, v, u, 0.36, (done ? 0.62 : 0.4) * grow);
        arc(q.white, o, v, u, 0.36);
        if (step === 'right' && S.th === RIGHT) square(q.white, o, u, v, 0.13);
        // The number leans to the opening's side, clear of the pivot line.
        m.read(grow > 0.8 ? deg(w) : '', plus(o, mul(between2(v, u, w > 2.4 ? 0.36 : 0.3), 0.6)));
        m.setDial(w);
        // Copies left behind while O slides: every pair of rays is parallel to every other.
        const keep = step === 'slide' ? 1 : step === 'right' ? (page.reviewing ? 1 : Math.max(0, 1 - Math.max(0, age('right') - 1.4) / 1)) : 0;
        if (keep > 0)
          for (const g of S.ghosts) {
            const c = [0, g * STEP, 0];
            if (Math.abs(c[1] - S.oy) < 0.05) continue;
            m.fan(c, v, u, 0.36, 0.24 * keep);
            q.faint.k = keep;
            q.faint.line(c, plus(c, mul(u, REACH.a)));
            q.faint.line(c, plus(c, mul(v, REACH.b)));
          }
      } else q.faint.k = 1;

      // Door and floor.
      const foot = [0, 0, 0],
        edge = edgeOnFloor(S.tau, S.th);
      const g1 = ground ? ease(age(step === 'plumb' ? 'plumb' : 'none') / 0.9) : 0;
      if (ground) {
        q.teal.k = 1;
        const ringR = 1.185;
        if (step !== 'done')
          q.teal.path(
            Array.from({ length: 73 }, (_, i) => {
              const u = (i / 72) * 2 * PI * g1;
              return [ringR * Math.cos(u), 0.003, ringR * Math.sin(u)];
            }),
          );
        // On the rim, just beyond the door's reach.
        m.at('ga', [1.275 * Math.cos(1.62), 0.03, 1.275 * Math.sin(1.62)], g1);
        if (!proof) {
          m.at('al', plus(plus(mul(d, 0.86), mul(a, 1.36)), mul(n, 0.03)), g1);
          m.at('l', plus(mul(a, 1.57), [S.tau > 0.02 ? 0.11 : -0.09, 0, 0]), g1);
        }
        box(q.blue, mul(d, 0.985), a);
      }
      m.setVeil('gamma', ground && step !== 'done' ? 0.05 + 0.1 * Math.max(0, 1 - age('plumb') / 2) + 0.14 * Math.max(0, 1 - age('theorem') / 2.4) : 0);

      const hang = ['plumb', 'skew', 'check'].includes(step);
      m.bob.visible = m.peg.visible = hang;
      if (hang) {
        // Upright, the door is watched from either side: the line hangs on the reader's side of it.
        const side = S.tau ? 1 : clamp((dot(n, m.eye.toArray()) * 6) / m.eye.length(), -1, 1);
        const drop = step === 'plumb' ? ease(age('plumb') / 0.8) : 1;
        const p = plus(plus(mul(a, DOOR_TOP - 0.035), mul(d, 0.41)), mul(n, 0.024 * side));
        const low = 0.17,
          y = p[1] - (p[1] - low) * drop,
          b = [p[0], y, p[2]];
        m.peg.position.set(...p);
        m.bob.position.set(...b);
        q.white.line(p, [b[0], b[1] + 0.03, b[2]]);
        // How far the line hangs from the door, shown level at the bob.
        const depth = -dot(b, n) + 0; // signed distance of the bob from the face, along its normal
        const away = Math.abs(depth) - 0.024;
        if (S.tau > 0.01 && away > 0.012) {
          const h = unit([n[0], 0, n[2]]),
            gap = -dot(b, n) / dot(h, n);
          const to = plus(b, mul(h, gap));
          q.red.line(b, to);
          for (const e of [0.25, 0.5, 0.75]) {
            const c = [p[0], low + (p[1] - low) * e, p[2]],
              w = -dot(c, n) / dot(h, n);
            q.red.line(c, plus(c, mul(h, w)));
          }
        }
      }
      if (step === 'skew' && S.tau > 1.5 * R) {
        const f = doorFloor(S.tau, S.th),
          c = mul(f.m, 0.86);
        q.white.line(foot, mul(f.m, 1.02));
        q.blue.line(c, plus(c, mul(f.inDoor, 0.34)));
        q.teal.line(c, plus(c, mul(f.inFloor, 0.34)));
        m.fan(c, f.inFloor, f.inDoor, 0.24, 0.6);
        arc(q.white, c, f.inFloor, f.inDoor, 0.24);
        m.read(deg(f.angle), plus(c, mul(unit(plus(f.inDoor, f.inFloor)), 0.42)), Math.abs(f.angle - RIGHT) < 0.004 ? WHITE : '#ffb09f');
        m.setDial(f.angle, TEAL, BLUE);
      } else if (!inside && !proof) m.setDial(null);

      // The reason: l, m and OC, square to one another at the foot.
      beads.C.visible = step === 'oc';
      if (proof) {
        const grow = step === 'oc' ? ease(age('m') / 0.8) : 1,
          late = step === 'oc' ? ease((age('m') - 0.7) / 0.6) : 1;
        // While the door turns, OC keeps to the reader's side of it, and is drawn in as it changes over.
        const front = -Math.cos(S.th),
          phi = step === 'oc' ? S.c : S.th + (front < 0 ? RIGHT : -RIGHT),
          out = step === 'oc' ? 1 : ease(Math.abs(front) / 0.2),
          u = [Math.cos(phi), 0, Math.sin(phi)],
          C = mul(u, REACH.c * late * out),
          lift = (p) => [p[0], p[1] + 0.006, p[2]];
        q.white.line(lift(foot), lift(mul(edge, 1.03 * grow)));
        q.teal.line(lift(foot), lift(C));
        m.place(beads.C, C);
        if (late > 0.5 && out > 0.45) {
          const is90 = step !== 'oc' || Math.abs(offSquare()) < 1e-6;
          if (is90) {
            square(q.white, foot, UP, u, 0.13);
            square(q.white, lift(foot), edge, u, 0.13);
            square(q.white, foot, UP, edge, 0.13);
          }
          if (is90) {
            m.fan(foot, u, UP, 0.34, 0.6);
            arc(q.white, foot, u, UP, 0.34);
            if (step !== 'done') m.read('90°', plus(plus(mul(u, 0.34), [0, 0.2, 0]), mul(m.right, dot(u, m.right) < -0.1 ? -0.24 : 0.24)));
            m.setDial(RIGHT, TEAL, WHITE);
          } else {
            // Still looking for it: the angle that changes is the one between OC and the edge m.
            const w = angle(u, edge);
            m.fan(lift(foot), u, edge, 0.34, 0.5);
            arc(q.white, lift(foot), u, edge, 0.34);
            m.read(deg(w), plus(mul(between2(u, edge, 0.5), 0.5), [0, 0.05, 0]));
            m.setDial(w, TEAL, WHITE);
          }
        }
        if (step === 'oc' || step === 'turn') {
          m.at('m', plus(mul(edge, 1.12), [0, 0.06, 0]), grow);
          m.at('C', plus(mul(u, REACH.c * out + 0.17), [0, 0.02, 0]), late * out);
          m.at('l', [-0.09, 1.58, 0]);
          m.at('al', plus(plus(mul(d, 0.86), mul(a, 1.36)), mul(n, 0.03)));
        } else m.at('l', [-0.1, 1.6, 0]);
        const aside = step === 'oc' && Math.abs(offSquare()) > 1e-6 ? 0.13 : -0.12;
        m.at('O', plus(mul(m.right, aside), [0, 0.11, 0]));
      }

      // The flower: the door's face, left at every place it has passed.
      const list = [];
      if (step === 'turn' || step === 'done') {
        const wave = age('bloom');
        for (const k of S.seen) {
          const near = Math.abs(((k * BIN - S.th) % (2 * PI)) + (Math.abs((k * BIN - S.th) % (2 * PI)) > PI ? -Math.sign((k * BIN - S.th) % (2 * PI)) * 2 * PI : 0));
          list.push({ th: k * BIN, k: ease(age('petal' + k) / 0.45) * (near < 0.03 ? 0 : 1), glow: Math.exp(-Math.pow((wave - 0.15 - (k / PETALS) * 0.9) * 3.4, 2)) });
          if (step === 'done') q.faint.line([0, 0.004, 0], [1.03 * Math.cos(k * BIN), 0.004, 1.03 * Math.sin(k * BIN)]);
        }
      }
      m.setPetals(list, m.eye);

      if (idle) {
        const after = age(step) > 1.2 || since[step] === undefined;
        if (after) {
          const on = step !== 'turn' && S.th > PI - 0.72 ? -1 : 1; // point where the door can still go
          if (step === 'open') arcArrow(1.115, S.th + 0.1, S.th + 0.75);
          else if (step === 'check') arcArrow(1.115, S.th + 0.1 * on, S.th + 0.7 * on);
          else if (step === 'plumb' || step === 'turn') arcArrow(1.115, S.th + 0.1 * on, S.th + 0.7 * on);
          else if (step === 'right') arcArrow(1.115, S.th + (S.th > RIGHT ? -0.1 : 0.1), S.th > RIGHT ? Math.max(RIGHT, S.th - 0.6) : Math.min(RIGHT, S.th + 0.6));
          else if (step === 'measure') {
            if (S.a) chevrons(plus(plus(o, mul(inDoor(S.th, S.a), REACH.a)), mul(unit([Math.sin(S.a) * Math.cos(S.th), -Math.cos(S.a), Math.sin(S.a) * Math.sin(S.th)]), Math.sign(S.a) * 0.1)), mul([Math.sin(S.a) * Math.cos(S.th), -Math.cos(S.a), Math.sin(S.a) * Math.sin(S.th)], Math.sign(S.a)), inDoor(S.th, S.a));
            if (S.b) {
              const v = mul([Math.sin(S.b), -Math.cos(S.b), 0], Math.sign(S.b));
              chevrons(plus(plus(o, mul(inFrame(S.b), REACH.b)), mul(v, 0.1)), v, inFrame(S.b));
            }
          } else if (step === 'slide') {
            chevrons(plus(o, [0, 0.12, 0]), UP, m.right);
            chevrons(plus(o, [0, -0.12, 0]), mul(UP, -1), m.right);
          } else if (step === 'foot') chevrons(plus(o, [0, -0.12, 0]), mul(UP, -1), m.right);
          else if (step === 'skew') {
            const s = S.leaned ? -1 : 1;
            chevrons([BEAM * Math.tan(S.tau) + 0.17 * s, BEAM - 0.07, 0.1], [s, 0, 0], UP);
          } else if (step === 'oc' && !S.mark) {
            const w = Math.sign(Math.sin(2 * (S.c - S.th))) || 1;
            // Turn towards the nearer square position.
            const a0 = S.c + 0.1 * w;
            arcArrow(REACH.c, a0, a0 + 0.4 * w);
          }
        }
      }

      bursts = bursts.filter((e) => t - e.t < 0.95);
      for (const e of bursts) {
        const k = (t - e.t) / 0.95,
          r0 = 0.12 + 0.34 * ease(k),
          r1 = r0 + 0.16 * Math.pow(1 - k, 0.6);
        for (let i = 0; i < 14; i++) {
          const u = (i / 14) * 2 * PI,
            w = plus(mul(m.right, Math.cos(u)), mul(m.up, Math.sin(u)));
          q.white.line(plus(e.p, mul(w, r0)), plus(e.p, mul(w, r1)));
        }
      }
      m.flush();
    }

    // ---- QA ----
    const gesture = (item, values) => {
      page.check(item.enabled(), '当前不能拖 ' + S.step);
      sight = null;
      if (page.reviewing) replay();
      grab = item;
      item.begin?.();
      for (const v of values) {
        item.move(v);
        pass(0.4);
      }
      grab = null;
      item.end?.();
    };
    const expect = (step, rows, words) => {
      page.check(S.step === step && page.rowCount() === rows, step + ' 的板书时机不对：' + S.step + ' ' + page.rowCount());
      page.check(page.saying.replace(/<[^>]+>/g, '').includes(words), '此刻那一句不对：' + page.saying);
      page.check(ui.now.querySelector('.status')?.textContent.includes(words), '提示未同步 ' + words);
    };
    const pass = (sec) => {
      for (let k = 0; k < sec * 50; k++) advance(0.02);
    };
    page.test('开场只有问题；门推得不够大再推', () => {
      expect('open', 1, '为什么');
      gesture(doorDrag, [40 * R]);
      pass(2);
      expect('open', 1, '哪两个面');
      gesture(doorDrag, [118 * R, 118 * R]);
      pass(1.5);
      pass(1);
      expect('measure', 2, '这个图形叫二面角');
    });
    page.test('斜着量读数会变，都垂直才定下来', () => {
      const r0 = reading();
      gesture(aDrag, [0.3]);
      expect('measure', 2, '读数却变成了 ' + deg(reading()));
      page.check(Math.abs(reading() - r0) > 2 * R, '斜着量没有变');
      gesture(aDrag, [0.05]);
      page.check(S.a === 0, 'A 没有吸到垂直');
      expect('measure', 2, '把 B 也摆');
      gesture(bDrag, [-0.02]);
      expect('slide', 3, '才定下来');
      page.check(Math.abs(reading() - S.th) < 1e-9, '平面角不等于门开的角');
    });
    page.test('O 上下走，角不变', () => {
      gesture(oDrag, [0.9]);
      expect('slide', 3, '再拖远');
      gesture(oDrag, [1.3, 0.5]);
      expect('right', 4, '平行移动');
      page.check(Math.abs(reading() - S.th) < 1e-9 && S.ghosts.length >= 4, '挪动 O 以后角变了');
    });
    page.test(
      '停在 90° 才写互相垂直',
      () => {
        gesture(doorDrag, [70 * R, 70 * R]);
        expect('right', 4, '还不到直角');
        gesture(doorDrag, [88.5 * R, 88.5 * R]);
        expect('right', 5, '互相垂直');
        page.check(S.th === RIGHT, '没有停在直角');
        pass(20);
        expect('plumb', 5, '铅垂线');
      },
      0.3,
    );
    page.test('推门线贴着；门轴一歪，门自己动，线离开', () => {
      gesture(doorDrag, [110 * R, 110 * R]);
      pass(2);
      expect('plumb', 5, '贴着门面');
      gesture(doorDrag, [160 * R, 160 * R]);
      pass(2.5);
      expect('skew', 5, '靠什么保证');
      gesture(collarDrag, [0.06]);
      expect('skew', 5, '看不出来');
      gesture(collarDrag, [0.4]);
      pass(12);
      expect('skew', 5, '线离开了门面');
      page.check(Math.abs(S.th - scrape(S.tau)) < 0.01 && doorFloor(S.tau, S.th).angle < 82 * R, '门没有停在碰地的地方 ' + S.th / R);
      gesture(doorDrag, [PI, PI, PI]);
      page.check(Math.abs(doorFloor(S.tau, PI).angle - RIGHT) < 1e-9, '门框面那一处应当垂直');
      pass(8);
    });
    page.test('扶正，再推开', () => {
      gesture(collarDrag, [0.1]);
      expect('skew', 5, '没有扶正');
      gesture(collarDrag, [0]);
      expect('check', 5, '也贴住');
      gesture(doorDrag, [122 * R, 122 * R]);
      pass(2.5);
      expect('foot', 5, '管得住');
    });
    page.test('O 到门轴脚，OC 摆正才说理由', () => {
      gesture(oDrag, [0.5]);
      expect('foot', 5, '还没到');
      gesture(oDrag, [0.04]);
      expect('oc', 5, '这条线 m');
      gesture(cDrag, [S.th - 60 * R]);
      expect('oc', 5, '还没有垂直');
      gesture(cDrag, [S.th - 88 * R]);
      expect('oc', 5, '夹角就是平面角');
      pass(20);
      expect('oc', 5, '点门轴');
      pivotTap.onTap();
      const q = doorFloor(0, S.th);
      page.check(Math.abs(dot(q.m, q.inFloor)) + Math.abs(dot(pivot(0), q.m)) < 1e-9 && Math.abs(q.angle - RIGHT) < 1e-9, '三条线不两两垂直');
      expect('oc', 7, '过垂线 l');
      pass(3);
      expect('turn', 7, '转满一圈');
    });
    page.test(
      '转满一圈才写答',
      () => {
        const a0 = S.th;
        gesture(doorDrag, [a0 + 1, a0 + 2]);
        pass(6);
        page.check(!page.done && S.step === 'turn', '没转满就写了答');
        let v = S.th;
        gesture(doorDrag, Array.from({ length: 9 }, () => (v += 0.8)));
        pass(2);
        page.check(page.done && page.rowCount() === 8 && S.seen.length === PETALS, '没有写答 ' + S.seen.length);
      },
      3,
    );
    page.test('板书回看和重来', () => {
      ui.go(1);
      const want = [
        ['open', () => S.th < 0.4 && !S.split],
        ['open', () => S.th > 1.6 && S.split],
        ['measure', () => S.a === 0 && S.b === 0],
        ['slide', () => S.ghosts.length > 3],
        ['right', () => S.th === RIGHT],
        ['oc', () => Math.abs(offSquare()) < 1e-6],
        ['oc', () => S.mark === 'theorem'],
        ['done', () => S.seen.length === PETALS],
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
      rows[4].click();
      gesture(doorDrag, [2, 2.4]);
      page.check(!page.reviewing && S.step === 'done', '点过板书，门推不动了');
      page.reset();
      expect('open', 1, '为什么');
      sight = null;
      doorDrag.onStart();
      page.reset();
      doorDrag.onEnd();
      expect('open', 1, '为什么');
    });

    function advance(dt) {
      t += dt;
      const due = events.filter((e) => e.when <= t);
      if (due.length) {
        events = events.filter((e) => due.indexOf(e) < 0);
        for (const e of due) e.fn();
      }
      if (!page.reviewing) swingDoor(dt);
    }

    const holder = new T.Group();
    group.scale.setScalar(0.1);
    holder.add(group);
    return {
      group: holder,
      card: false,
      place: 'spread',
      scale: 1,
      size: { w: 0.31, h: 0.2, d: 0.3 },
      view: { elev: 30, azim: 0, frameMargin: 1.05, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb.stage;
        wasCalm = stage.calm;
        stage.calm = true;
        stage.rig.parallax.set(0, 0);
        ui.controls.closest('.p-step')?.classList.add('mm-lesson');
        last = performance.now();
        leaveMath = mathOwn(group);
        page.mount(u);
      },
      update() {
        if (!ui) return;
        const now = performance.now();
        // A slow frame is taken in small bites, so the swinging door never jumps through its stop.
        for (let left = Math.min(0.25, (now - last) / 1000); left > 0; left -= 0.025) advance(Math.min(left, 0.025));
        last = now;
        envTick();
        page.update();
        m.look(camera);
        m.pose(S.tau, S.th);
        draw();
        m.frame(t);
        cue.update(S.step + (S.a ? 1 : 0) + (S.leaned ? 1 : 0));
      },
      dispose() {
        leaveMath?.();
        stage.calm = wasCalm;
        page.dispose();
        core.dispose();
        cue.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, parts: () => ({ ground: m.gate }), m, pass, gesture, drags: { doorDrag, aDrag, bDrag, oDrag, collarDrag, cDrag }, page },
    };
  },
};
