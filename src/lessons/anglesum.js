// 数学 八年级上册 13.3.1 三角形的内角 · 图13.3-1（课本第 11–12 页）。
//
// 场景：铺地。一堆一模一样的三角形釉面砖，能不能把地铺满、不留缝？砖就是三角形，砖缝就是平行线。
//   一、同样的砖绕 AB、AC 的中点各转半圈，∠B、∠C 和 ∠A 在 A 点拼到一起，上边看着是直的；
//   二、换个形状，还是直的——可三角形有无数个，试不完；
//   三、拿开拼上去的两块，把 BC 平移到 A 作出 l ∥ BC，内错角相等，三个角组成平角（课本的证明，编号照课本）；
//   四、上边是直的，下一排就贴得上：铺一排，再铺满；拖一个角，整片地跟着变，始终没有缝。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeFloor, BED, OUT, H, GOLD, BLUE, RED, add, sub, mid, len, angle } from './kit/pudiScene.js';

const PI = Math.PI, clamp = T.MathUtils.clamp, smooth = (t) => t * t * (3 - 2 * t);
const dir = [0, Math.sin(1.12), Math.cos(1.12)];
const opening = '工匠裁了一堆一模一样的三角形砖。不管裁成什么形状，都能把地铺满、不留缝吗？';
const theorem = '三角形的内角和等于 180°。';
const answer = '答：能铺满。三角形的内角和是 180°，一排的上边就是直的，下一排贴得上；每个点上六个角，正好 360°。';
const START = { A: [-1.6, 3.0], B: [-6.2, -4.2], C: [4.9, -4.2] };
// Corners stay where the tiles on both sides of A still lie inside the frame, and no angle gets too thin to see.
function allowed(t) {
  const u = t.C[0] - t.B[0];
  if (u < 5 || t.A[1] - t.B[1] < 3.6 || t.A[1] > 7.6) return false;
  if (t.A[0] - u < -BED.x + 0.1 || t.A[0] + u > BED.x - 0.1 || t.B[0] < -BED.x + 0.8 || t.C[0] > BED.x - 0.8) return false;
  return Math.min(angle(t.A, t.B, t.C), angle(t.B, t.A, t.C), angle(t.C, t.A, t.B)) > 0.4;
}

export default {
  id: 'anglesum',
  fig: '图13.3-1',
  title: '三角形的内角',
  flow: 'explore',
  ask: opening,
  need: '先看三个角在一个点上拼成什么。',
  conclusion: {
    quote: '三角形的内角和等于180°。',
    why: '课本的证明（图13.3-2）：过点 <i>A</i> 作直线 <i>l</i>，使 <i>l</i>∥<i>BC</i>。<br>∵ <i>l</i>∥<i>BC</i>，∴ ∠2＝∠4（两直线平行，内错角相等）。同理 ∠3＝∠5。<br>∵ ∠1，∠4，∠5 组成平角，∴ ∠1＋∠4＋∠5＝180°（平角定义）。<br>∴ ∠1＋∠2＋∠3＝180°（等量代换）。<br><br>量和拼只能发现规律，三角形有无数个，试不完；这样推出来，才对<b>任意</b>一个三角形都成立。',
    src: '课本第 11–12 页 · 第十三章 13.3.1 三角形的内角',
  },
  create({ aim, camera }) {
    let leave = null, stage = null, wasCalm = false, dirty = true;
    const group = new T.Group(), m = makeFloor(group);
    const strip = inkStrip({ parent: m.ground, position: new T.Vector3(0, (OUT.y0 + BED.y0) / 2 - 0.05, H + 0.13), width: 30, ink: '#7d3310', soft: '#352b21', halo: 'rgba(255,250,240,.6)', italic: /l/ });
    const fresh = () => ({ step: 'turn', t: JSON.parse(JSON.stringify(START)), l: 0, r: 0, inHand: '', path: 0, line: 0, four: 0, five: 0, row: 0, all: 0, gone: 0, grips: 0 });
    const S = fresh();
    // ---- small motions that end where the hand left off ----
    let moves = [];
    const move = (ms, fn, end) => moves.push({ t0: performance.now(), ms, fn, end });
    const pinL = m.pin(), pinR = m.pin(), l = m.bar('#1769a6', 0.2), bc = m.bar('#1769a6', 0.2), ab = m.bar(GOLD, 0.18);
    const knobs = { A: m.knob(), B: m.knob(), C: m.knob() };
    const four = m.put(new T.BufferGeometry(), m.flat(BLUE), H + 0.02), five = m.put(new T.BufferGeometry(), m.flat(RED), H + 0.02);
    for (const x of [four, five]) (x.renderOrder = 5), (x.raycast = () => {});
    const hit = (w, h) => {
      const p = m.put(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ visible: false }), H + 0.4);
      p.userData.pick = true;
      return p;
    };
    const linePick = hit(1, 1.8), bPick = hit(1, 1), cPick = hit(1, 1);
    const spark = Array.from({ length: 10 }, () => m.bar(GOLD, 0.12));
    let sparkAt = -9999, sparkP = [0, 0];
    const flash = (p) => {
      sparkAt = performance.now();
      sparkP = p;
    };
    let info = null;

    function place() {
      const t = S.t, st = S.step;
      info = m.shape(t);
      const { w, rad } = info;
      const floor = S.row > 0, proof = ['line', 'pair', 'row'].includes(st) && S.gone > 0 && !floor;
      const up = (th) => (th >= PI ? 0 : th > 0 ? H + 0.05 + 0.75 * Math.sin(th) : 0);
      for (const [x, th, a, b] of [[m.left, S.l, t.A, t.B], [m.right, S.r, t.A, t.C]]) {
        x.g.visible = th > 0.001 && S.gone < 1;
        m.turn(x.g, mid(a, b), th, up(th) + S.gone * 3);
      }
      for (const x of [m.main, m.left, m.right])
        for (const k of 'ABC') {
          const near = (x === m.main && k === 'A') || (x === m.left && k === 'B') || (x === m.right && k === 'C');
          const done = x === m.main ? (k === 'B' ? S.l >= PI : S.r >= PI) : (x === m.left ? S.l : S.r) >= PI;
          x.parts[k].material.opacity = (near || !done || proof ? 0.92 : 0) * (x === m.main ? 1 : 1 - S.gone);
        }
      pinL.visible = st === 'turn' && S.l < PI;
      pinR.visible = st === 'turn' && S.r < PI;
      pinL.position.x = mid(t.A, t.B)[0]; pinL.position.y = mid(t.A, t.B)[1];
      pinR.position.x = mid(t.A, t.C)[0]; pinR.position.y = mid(t.A, t.C)[1];
      for (const k of 'ABC') {
        knobs[k].visible = ['shape', 'morph', 'end'].includes(st) && S.grips > 0;
        knobs[k].position.set(t[k][0], t[k][1], 0);
      }
      const L = m.letters, c = [(t.A[0] + t.B[0] + t.C[0]) / 3, (t.A[1] + t.B[1] + t.C[1]) / 3];
      for (const k of 'ABC') {
        const d = sub(t[k], c);
        L[k].at(add(t[k], d, 1.05 / len(d)));
        L[k].visible = !floor;
      }
      // The proof: l is BC moved along to A.
      const half = Math.min(BED.x - 0.3, 13), y = t.B[1] + (t.A[1] - t.B[1]) * S.line;
      l.visible = bc.visible = ab.visible = false;
      if (proof) {
        if (st === 'line') l.set([clamp(t.B[0] - 2, -half, half), y], [clamp(t.C[0] + 2, -half, half), y]);
        else l.set([-half, t.A[1]], [half, t.A[1]]);
        bc.set(t.B, t.C);
      }
      L.l.visible = proof && S.line >= 1;
      L.l.at([half - 0.5, t.A[1] + 1]);
      const mark = (n, V, a, r2 = rad * 0.62) => L[n].at([V[0] + r2 * Math.cos(a), V[1] + r2 * Math.sin(a)]);
      const a0 = info.a0 - PI; // where ∠A starts, turning left from AB to AC
      mark('1', t.A, a0 + w.A / 2);
      mark('2', t.B, w.B / 2);
      mark('3', t.C, PI - w.C / 2);
      mark('4', t.A, a0 - w.B / 2);
      mark('5', t.A, a0 + w.A + w.C / 2);
      const num = proof && S.line >= 1;
      for (const n of '123') L[n].visible = num;
      L[4].visible = num && S.four >= 1;
      L[5].visible = num && S.five >= 1;
      four.visible = proof && S.four > 0;
      five.visible = proof && S.five > 0;
      if (four.visible) m.fan(four.geometry, t.A, a0 - w.B, w.B * S.four, rad);
      if (five.visible) m.fan(five.geometry, t.A, a0 + w.A + w.C * (1 - S.five), w.C * S.five, rad);
      if (proof && st === 'pair' && S.pair) {
        const V = S.pair === 4 ? t.B : t.C;
        ab.set(t.A, V);
      }
      m.above.visible = S.all >= 1;
      m.main.g.position.z = 0;
      linePick.visible = st === 'line';
      linePick.position.set((t.B[0] + t.C[0]) / 2, y, H + 0.4);
      linePick.scale.x = t.C[0] - t.B[0] + 4;
      for (const [x, V, on] of [[bPick, t.B, !S.four], [cPick, t.C, !S.five]]) {
        x.visible = st === 'pair' && on;
        x.position.set(V[0] + (x === bPick ? 1 : -1) * rad * 0.6, V[1] + rad * 0.35, H + 0.4);
        x.scale.set(rad * 1.9, rad * 1.7, 1);
      }
      m.lay(t, floor ? S.row : 0, floor ? S.all : 0, smooth);
    }

    const page = mathPage({
      question: opening,
      sentence: strip,
      // A row remembers the moment as it will look when the short motion is over.
      snapshot: () => JSON.parse(JSON.stringify({ ...S, four: Math.ceil(S.four), five: Math.ceil(S.five), grips: S.step === 'turn' ? 0 : 1, gone: S.step === 'row' || S.step === 'pair' ? 1 : S.gone })),
      restore(s) {
        moves = [];
        Object.assign(S, s, { inHand: '' });
        dirty = true;
      },
      leash: 0.16,
      onReset() {
        moves = [];
        Object.assign(S, fresh());
        dirty = true;
        page.say('一模一样的三角形砖，能把地铺满、不留缝吗？', '先拼上一块：按住砖靠 AB 的一边，绕铜钉转半圈');
      },
    });
    const { say, note, held, caught, check, test } = page;

    // ---- 一：同样的砖转半圈 ----
    function landed(side) {
      S[side] = PI;
      sfx.clink({ freq: side === 'l' ? 760 : 860, gain: 0.05 });
      dirty = true;
      if (S.l >= PI && S.r >= PI) {
        S.step = 'shape';
        S.path = 0;
        move(1500, () => {}, () => (S.grips = 1)); // first the three corners meeting at A, then the handles
        flash(S.t.A);
        sfx.ding(1040, { gain: 0.05 });
        note('found', '发现', '同样的砖绕 AB、AC 的中点各转半圈，∠B、∠C 就到了 A 点，和 ∠A 拼在一起，上边看着是一条直线。');
        say('三个角在 A 点拼到一起，上边看着是直的。', '碰巧吗？拖动砖的一个角，换个形状');
      } else say(side === 'l' ? '砖转了半圈，∠B 到了 A 点，紧挨着 ∠A。' : '砖转了半圈，∠C 到了 A 点，紧挨着 ∠A。', side === 'l' ? '另一边也拼上：按住砖靠 AC 的一边，绕铜钉转半圈' : '另一边也拼上：按住砖靠 AB 的一边，绕铜钉转半圈');
    }
    let from = 0, base = 0, startP = [0, 0];
    const xy = (p) => [p.x, p.y];
    const center = () => (S.inHand === 'l' ? mid(S.t.A, S.t.B) : mid(S.t.A, S.t.C));
    const tileDrag = held({
      obj: m.main.g,
      cueTarget: m.main.body,
      plane: 'xy',
      offset: H,
      enabled: () => ['turn', 'row', 'all'].includes(S.step),
      hint: () => (S.step === 'turn' ? '绕铜钉转半圈' : S.step === 'row' ? '往旁边拖，铺一排' : '往上拖，一排排铺满'),
      onStart(p) {
        page.resume();
        if (!p) return;
        startP = xy(p);
        rowFrom = S.row;
        allFrom = S.all;
        if (S.step === 'turn') {
          const a = mid(S.t.A, S.t.B), b = mid(S.t.A, S.t.C);
          S.inHand = S.l >= PI ? 'r' : S.r >= PI ? 'l' : S.l > 0 ? 'l' : S.r > 0 ? 'r' : len(sub(startP, a)) < len(sub(startP, b)) ? 'l' : 'r';
          const c = center();
          if (len(sub(startP, c)) < 0.7) startP = add(c, [S.inHand === 'l' ? 1 : -1, -0.8]);
          from = Math.atan2(startP[1] - c[1], startP[0] - c[0]);
          base = S[S.inHand] * (S.sign || 1); // goes on from where it was left
        }
      },
      onDrag(p) {
        const q = xy(p);
        if (S.step === 'turn' && S.inHand) {
          const c = center(), a = Math.atan2(q[1] - c[1], q[0] - c[0]);
          base += Math.atan2(Math.sin(a - from), Math.cos(a - from));
          from = a;
          const th = clamp(Math.abs(base), 0, PI);
          S.sign = Math.sign(base) || 1;
          if (th > 2.85) {
            const side = S.inHand;
            S.inHand = '';
            landed(side);
          } else S[S.inHand] = th;
        } else if (S.step === 'row') {
          S.row = clamp(rowFrom + Math.abs(q[0] - startP[0]) / 8, S.row, 1);
          S.gone = clamp(1 - S.row * 3, 0, S.gone);
          if (S.row >= 1) rowDone();
        } else if (S.step === 'all' && !spent) {
          S.all = clamp(allFrom + len(sub(q, startP)) / 7, S.all, 1);
          if (S.all >= 1) allDone();
        }
        dirty = true;
      },
      onEnd() {
        if (!spent && S.step === 'row' && S.row > 0) say('一块接一块，边都对得上。', '还没铺到头，接着往旁边拖');
        if (!spent && S.step === 'all' && S.all > 0) say('下一排的边也对得上。', '还没铺满，接着往上拖');
        spent = false;
        const side = S.inHand;
        S.inHand = '';
        if (!side || S[side] >= PI) return;
        say('还没转到位。', '按住这块砖，绕着铜钉接着转，转满半圈');
      },
    });
    let spent = false, rowFrom = 0, allFrom = 0;
    // ---- 二、四：拖动砖的角 ----
    let grab = [0, 0];
    const cornerDrag = (k) =>
      held({
        obj: knobs[k],
        plane: 'xy',
        offset: H,
        enabled: () => knobs[k].visible,
        hint: '拖动这个角，换个形状',
        onStart(p) {
          page.resume();
          if (p) grab = sub(S.t[k], xy(p));
        },
        onDrag(p) {
          const want = add(xy(p), grab), old = S.t[k];
          if (k !== 'A') want[1] = old[1];
          // As far toward the finger as the frame allows.
          for (const f of [1, 0.6, 0.3, 0.12, 0.04]) {
            const t = { ...S.t, [k]: add(old, sub(want, old), f) };
            if (!allowed(t)) continue;
            S.path += len(sub(t[k], old));
            S.t = t;
            break;
          }
          dirty = true;
        },
        onEnd() {
          if (S.step === 'shape' && S.path > 3) shapeDone();
          else if (S.step === 'shape') say('只变了一点。', '再拖远一些，换个明显不同的形状');
          else if (S.step === 'morph' && S.path > 3) {
            S.step = 'end';
            sfx.ding(1320, { gain: 0.05 });
            page.finish(answer);
          } else if (S.step === 'morph') say('整片地都跟着变了。', '再拖远一些，看有没有哪里裂开');
        },
      });
    function shapeDone() {
      S.step = 'line';
      S.line = 0;
      note('many', '发现', '换了形状，上边还是直的。可是形状不同的三角形有无数个，不可能一一验证。');
      say('换了形状还是直的。可三角形有无数个，试不完。', '要讲出道理：按住 BC 往上平移，过 A 作一条平行线');
      dirty = true;
    }
    // ---- 三：过 A 作 l ∥ BC ----
    let lineFrom = 0;
    const lineDrag = held({
      obj: linePick,
      cueTarget: bc,
      plane: 'xy',
      offset: H,
      enabled: () => S.step === 'line',
      hint: '往上平移，移到 A',
      onStart(p) {
        page.resume();
        if (p) lineFrom = p.y;
        if (!S.gone) move(420, (k) => (S.gone = Math.max(0.001, k)));
        S.gone = 0.001;
        dirty = true;
      },
      onDrag(p) {
        if (S.step !== 'line') return;
        S.line = clamp((p.y - lineFrom) / (S.t.A[1] - S.t.B[1]), 0, 1);
        if (S.line > 0.95) {
          S.line = 1;
          S.step = 'pair';
          S.pair = 0;
          S.gone = 1;
          moves = [];
          caught(true, 900);
          note('l', '证明', '过点 A 作直线 <i>l</i>，使 <i>l</i> ∥ BC。');
          say('l 是 BC 平移来的，l ∥ BC。', '找和 ∠2 相等的角：点一下 ∠2');
        }
        dirty = true;
      },
      onEnd() {
        if (S.step === 'line') say('还没移到 A。', '接着往上，移到 A 点为止');
      },
    });
    function pair(n) {
      if (S.step !== 'pair') return;
      const key = n === 4 ? 'four' : 'five';
      if (S[key]) return;
      page.resume();
      S.pair = n;
      S[key] = 0.01;
      sfx.clink({ freq: n === 4 ? 780 : 880, gain: 0.05 });
      move(620, (k) => (S[key] = Math.max(0.01, smooth(k))));
      note(key, '证明', n === 4 ? '∵ <i>l</i> ∥ BC，∴ ∠2 = ∠4（两直线平行，内错角相等）。' : '∵ <i>l</i> ∥ BC，∴ ∠3 = ∠5（两直线平行，内错角相等）。');
      if (S.four && S.five) {
        S.step = 'row';
        flash(S.t.A);
        sfx.ding(1175, { gain: 0.05 });
        note('sum', '证明', '∵ ∠1，∠4，∠5 组成平角，∴ ∠1 + ∠4 + ∠5 = 180°（平角定义）。∴ ∠1 + ∠2 + ∠3 = 180°（等量代换）。');
        note('law', '定理', '<b>' + theorem + '</b>');
        say('∠4、∠1、∠5 排在直线 l 上，是平角：三角形的内角和等于 180°。', '上边一定是直的，砖就接得下去：按住砖往旁边拖，铺一排');
      } else say(n === 4 ? '∠4 和 ∠2 是内错角，相等。' : '∠5 和 ∠3 是内错角，相等。', n === 4 ? '另一边呢？点一下 ∠3' : '另一边呢？点一下 ∠2');
      dirty = true;
    }
    function rowDone() {
      S.step = 'all';
      S.row = 1;
      S.gone = 0;
      spent = true;
      sfx.clink({ freq: 640, gain: 0.05 });
      say('一排铺好了：上边、下边都是直的，两条边平行。', '下一排贴得上吗？按住砖往上拖');
    }
    function allDone() {
      S.step = 'morph';
      S.all = 1;
      S.path = 0;
      spent = true;
      flash(S.t.A);
      sfx.ding(1320, { gain: 0.05 });
      move(1500, (k) => m.sweep(k < 1 ? 26 * k : -99)); // the full turns light up one after another, from A outwards
      note('six', '铺地', '一个点上有六个角，两组 180°，正好 360°；边和边等长，也对得上，所以不留缝。');
      say('一个点上六个角，两个 180°，正好一圈：满地没有缝。', '拖动砖的一个角，看整片地跟着变');
    }
    const drags = [tileDrag, cornerDrag('A'), cornerDrag('B'), cornerDrag('C'), lineDrag];
    const taps = [
      { obj: bPick, cueTarget: m.main.parts.B, hint: '点 ∠2', enabled: () => S.step === 'pair' && !S.four, onTap: () => pair(4) },
      { obj: cPick, cueTarget: m.main.parts.C, hint: '点 ∠3', enabled: () => S.step === 'pair' && !S.five, onTap: () => pair(5) },
    ];
    const api = draggable(m.ground, drags, { taps });
    const cue = mathActionCue(camera, api, api, () => {
      if (page.reviewing || page.done) return null;
      if (['turn', 'row', 'all'].includes(S.step)) return m.main.g;
      if (['shape', 'morph'].includes(S.step)) return S.grips ? knobs.A : null;
      if (S.step === 'line') return linePick;
      return S.four ? cPick : bPick;
    });

    // ---- QA ----
    const V = (p) => new T.Vector3(p[0], p[1], H);
    const go = (d, pts) => {
      check(d.enabled(), '这一步还不能拖');
      d.onStart(V(pts[0]));
      for (const p of pts.slice(1)) d.onDrag(V(p));
      d.onEnd(true);
    };
    const round = (c, p, n) => Array.from({ length: n + 1 }, (_, i) => {
      const d = sub(p, c), a = (PI * i) / n;
      return add(c, [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)]);
    });
    const mAB = () => mid(S.t.A, S.t.B), mAC = () => mid(S.t.A, S.t.C);
    test('转一半松手，不算', () => {
      const c = mAB();
      go(tileDrag, round(c, add(c, [1.5, -1]), 8).slice(0, 5));
      check(S.l < PI && S.step === 'turn', '半路就算到了');
    }, 0.5);
    test('两块砖各转半圈', () => {
      go(tileDrag, round(mAB(), add(mAB(), [1.5, -1]), 12));
      go(tileDrag, round(mAC(), add(mAC(), [-1.5, -1]), 12));
      check(S.step === 'shape' && page.has('found'), '三个角没拼上');
    }, 2);
    test('换形状', () => {
      go(tileDrag.enabled() ? tileDrag : drags[1], [S.t.A, [2, 5], [3.5, 6]]);
      check(S.step === 'line' && !page.has('law'), '没到作平行线');
    }, 0.6);
    test('平移 BC 到 A', () => {
      go(lineDrag, [[0, S.t.B[1]], [0, 0], [0, S.t.A[1] + 0.2]]);
      check(S.step === 'pair', 'l 没有过 A');
    }, 0.5);
    test('两对内错角', () => {
      pair(4);
      pair(5);
      check(page.has('law') && S.step === 'row', '定理没有写');
    }, 1);
    test('铺一排，再铺满', () => {
      go(tileDrag, [[0, 0], [4, 0], [9, 0]]);
      check(S.step === 'all', '一排没铺好');
      go(tileDrag, [[0, 0], [0, 4], [0, 8]]);
      check(S.step === 'morph', '没铺满');
    }, 0.8);
    test('整片地一起变', () => {
      go(drags[1], [S.t.A, [-2, 5], [-4.5, 5.2]]);
      check(page.done && page.has('answer'), '没有答完');
    }, 0.8);
    test('回看与重来', () => {
      document.querySelector('.ac-row:nth-of-type(3)')?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'turn' && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.35, d: 0.29, h: 0.02 },
      view: { elev: 64, azim: 0, lookY: 0.3, frameMargin: 1.04, portraitBottomInset: 12 },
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
      update() {
        const now = performance.now();
        envTick();
        if (moves.length) {
          for (const x of moves.slice()) {
            const k = clamp((now - x.t0) / x.ms, 0, 1);
            x.fn(k);
            if (k >= 1) {
              moves.splice(moves.indexOf(x), 1);
              x.end?.();
            }
          }
          dirty = true;
        }
        if (dirty) {
          dirty = false;
          place();
        }
        const f = clamp((now - sparkAt) / 620, 0, 1);
        spark.forEach((b, i) => {
          if (f >= 1) return void (b.visible = false);
          const a = (i * PI) / 5 + 0.2, r = 1.2 + 2.6 * (1 - (1 - f) ** 2), d = [Math.cos(a), Math.sin(a)];
          b.set(add(sparkP, d, r), add(sparkP, d, r + 0.9 * (1 - f)));
          b.material.opacity = 1 - f;
        });
        page.update();
        cue.update(S.step + S.l + S.r + S.four + S.five);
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
