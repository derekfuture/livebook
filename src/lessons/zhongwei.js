// 数学 八年级下册 21.2.3 三角形的中位线 · 图21.2-17（课本第 63–65 页）。
//
// 场景：园子里一池水，两座方亭隔水相对，要在 B、C 之间架一座桥；绳子拉不过水，只能在岸上量。A 是岸上能挪的测杆。
//   一、在 AB、AC 上找中点 D、E，拉上金绳 DE（中位线；三条中位线、中线）；
//   二、在图上把 DE 移到 BC 上铺两段：猜想平行、一半；
//   三、带着 A 走一圈：D、E 像两支笔，画出两条一模一样的小路；松手，左边那条平移过去，和右边重合；
//   四、△ADE 绕 E 转半圈，补成平行四边形，证出定理；
//   五、岸上量得 DE，得到够不着的 BC：两段桥面都照 DE 做，正好从 B 搭到 C。
// 岸线见 kit/pondShape.js：A 在能挪的范围里走遍，AB、AC、DE 都不过水。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makeGarden, YARD } from './kit/pondGarden.js';
import { B, C, ROOM } from './kit/pondShape.js';

const PI = Math.PI, clamp = T.MathUtils.clamp, smooth = (t) => t * t * (3 - 2 * t);
const GOLD = '#ffc02e', DARK = '#3d2405', SNOW = '#f7fbfb', NAVY = '#0b2f3d', TEAL = '#54e6cf', DEEP = '#0c3733', ROPE = '#efe6d0', NIGHT = '#20282a', CORAL = '#ff8d70';
const EL = 0.92, dir = [0, Math.sin(EL), Math.cos(EL)];
const PER = 36.8 / (C[0] - B[0]); // metres per cm
const opening = '两座亭子隔着水，要在中间架一座桥。绳子拉不过去，只在岸上量，能知道 B、C 相距多远吗？';
const answer = '答：能。在岸上量得中位线 DE = 18.4 m，BC 是它的 2 倍，36.8 m。两段桥面都照 DE 做，正好搭到对岸。';
const frac = '<span class="ac-fr"><span>1</span><span>2</span></span>';
const mix = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], len = (a) => Math.hypot(a[0], a[1]);
const G = mix(B, C), START = [-1.6, 8.6];

export default {
  id: 'zhongwei',
  fig: '图21.2-17',
  title: '三角形的中位线',
  flow: 'explore',
  ask: opening,
  need: '先在岸上的两条边上找中点。',
  conclusion: {
    quote: '连接三角形两边中点的线段叫作三角形的中位线。三角形的中位线平行于三角形的第三边，并且等于第三边的一半。',
    why: '延长 DE 到 F，使 EF＝DE。AC、DF 在 E 处互相平分，所以 ADCF 是平行四边形，CF 与 DA 平行且相等。A、D、B 共线，AD＝DB，所以 CF 也与 BD 平行且相等，DBCF 是平行四边形。于是 DF∥BC，DF＝BC。DE 是 DF 的一半，岸上量得 DE，长度加倍就得到 BC。',
    src: '人教版数学八年级下册 · 21.2.3 · 第 63–65 页。池塘、亭子和水平距离为本页示意，亭子放大了画。',
  },
  create({ aim, camera }) {
    let leave = null, stage = null, wasCalm = false, dirty = true, moves = [];
    const group = new T.Group(), m = makeGarden(group), { ink } = m;
    const strip = inkStrip({ parent: m.ground, position: new T.Vector3((YARD.x0 + YARD.x1) / 2, (YARD.y0 + YARD.slab) / 2, 0.06), width: 26, ink: '#4a1f0c', soft: '#5a4a38', halo: 'rgba(255,250,240,.6)' });
    const fresh = () => ({ step: 'd', A: [...START], d: 0.22, e: 0.22, one: [0, 0], two: [0, 0], laid: 0, way: [], box: null, join: 0, gone: 0, turn: 0, extra: 0, four: 0, solid: 0 });
    const S = fresh();
    const move = (ms, fn, end) => moves.push({ t0: performance.now(), ms, fn, end });

    const AB = ink.line(ROPE, 0.17, { edge: NIGHT }), AC = ink.line(ROPE, 0.17, { edge: NIGHT });
    const BC = ink.dashes(SNOW, 0.2, { edge: NAVY, z: 0.06 });
    const DE = ink.line(GOLD, 0.34, { edge: DARK, z: 0.12, order: 18 });
    const copies = [0, 1].map(() => ink.line('#ffd05e', 0.3, { edge: DARK, z: 0.15, order: 20 }));
    const spans = [0, 1].map(() => ink.line('#ffd05e', 0.3, { edge: DARK, z: 0.5, order: 20 })); // the two halves of the bridge
    const DG = ink.line(GOLD, 0.2, { edge: DARK, z: 0.1, order: 15 }), EG = ink.line(GOLD, 0.2, { edge: DARK, z: 0.1, order: 15 }), AG = ink.dashes(CORAL, 0.16, { edge: NIGHT, z: 0.1, order: 14 });
    const halo = ink.line('#fff3c4', 1.05, { z: 0.09, order: 11 }), AF = ink.dashes('#c9f7ee', 0.13, { edge: DEEP, z: 0.1, order: 15 }), DC = ink.dashes('#c9f7ee', 0.13, { edge: DEEP, z: 0.1, order: 15 });
    const ask = ink.area('#7ff0dc', 0.1, { z: 0.026, order: 4 }), asked = [0, 1].map(() => ink.dashes('#c9f7ee', 0.13, { edge: DEEP, z: 0.1, order: 15 })); // the quadrilateral to be tapped
    const rim = Array.from({ length: 4 }, () => ink.line('#fff3c4', 0.62, { z: 0.095, order: 12 }));
    // DE at three of the places passed: D's dot goes along its thread and comes to rest on E's.
    const threads = Array.from({ length: 3 }, () => ink.line(GOLD, 0.13, { edge: DARK, z: 0.068, order: 6.6 }));
    const dots = Array.from({ length: 6 }, () => {
      const g = new T.Group();
      m.ground.add(g);
      [[0.27, DARK], [0.18, '#fffbe6']].forEach(([r, col], i) => (ink.still(ink.put(new T.CircleGeometry(r, 24), ink.flat(col), 0, 0, 0.085 + i * 0.003, g)).renderOrder = 9.2 + i * 0.1));
      return g;
    });
    let glow = 0;
    const four = ink.area('#5fe0cb', 0.42, { z: 0.03, order: 5 }), fourAll = ink.area('#5fe0cb', 0.34, { z: 0.025, order: 4 });
    const CF = ink.line(TEAL, 0.24, { edge: DEEP, z: 0.11, order: 16 }), DF = ink.line(GOLD, 0.34, { edge: DARK, z: 0.115, order: 17 }), BD = ink.line(TEAL, 0.24, { edge: DEEP, z: 0.1, order: 16 }), AD = ink.line(TEAL, 0.24, { edge: DEEP, z: 0.1, order: 16 });
    const piece = ink.area('#ffc53d', 0.62, { z: 0.045, order: 7 });
    const pieceEdge = [0, 1, 2].map(() => ink.line(DARK, 0.1, { z: 0.05, order: 7.6 }));
    // Marks of equal lengths: one stroke on AD, DB (and CF), two on AE, EC.
    const ticks = Array.from({ length: 13 }, () => ink.line(CORAL, 0.15, { edge: NIGHT, z: 0.13, order: 19 }));
    const st = m.station(), pd = m.peg(), pe = m.peg(), pg = m.peg();
    const small = innerWidth < 760, Z = small ? 1.4 : 1; // on a phone the same ground carries larger letters
    const L = {};
    for (const k of 'ABCDEFG') L[k] = ink.word(k, { size: 1.5 * Z, italic: true, color: '#fff8e8', halo: NIGHT });
    const lenDE = ink.word('18.4 m', { size: 1.25 * Z, color: '#ffd873', halo: NIGHT }), lenBC = ink.word('36.8 m', { size: 1.7 * Z, color: '#ffffff', halo: NAVY });
    const half = [0, 1].map(() => ink.word('18.4 m', { size: 1.1, color: '#ffd873', halo: NIGHT, z: 0.6 }));
    const seg = Array.from({ length: 4 }, () => ink.word('', { size: 1.1 * Z, color: '#efe6d0', halo: NIGHT })); // AD, DB, AE, EC
    const metres = (p, q) => (len(sub(q, p)) * PER).toFixed(1) + ' m';
    // Where the pavilions stand in front, the figure is still seen whole.
    for (const x of [CF, DF, AF]) x.traverse((q) => q.material && (q.material.depthTest = false));
    const copyGrip = ink.grip(9, 2.6, 0.75), pieceGrip = ink.grip(1, 1, 0.72), bcGrip = ink.grip(14, 2.6, 0.7), fourGrip = ink.grip(15, 5, 0.65);

    const D = () => mix(S.A, B, S.d), E = () => mix(S.A, C, S.e);
    const rot = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
    const ORDER = ['d', 'e', 'g', 'one', 'two', 'move', 'turn', 'four', 'measure', 'end'];
    const past = (s) => ORDER.indexOf(S.step) > ORDER.indexOf(s);
    function place() {
      const A = S.A, d = D(), e = E(), f = [2 * e[0] - d[0], 2 * e[1] - d[1]];
      AB.set(A, B);
      AC.set(A, C);
      st.position.set(A[0], A[1], 0);
      pd.position.set(d[0], d[1], 0);
      pe.position.set(e[0], e[1], 0);
      pe.visible = past('d');
      pg.visible = S.step === 'g' || S.extra > 0;
      pg.position.set(G[0], G[1], 0);
      m.bridge(S.solid, d);
      if (S.solid) BC.visible = false;
      else BC.set(B, C);
      spans.forEach((x, i) => {
        x.visible = half[i].visible = false;
        if (S.solid < 1) return;
        x.set(i ? G : B, i ? C : G);
        if (small) return;
        half[i].text(metres(d, e)).at([(i ? G[0] + C[0] : B[0] + G[0]) / 2, G[1] - 1.85]);
      });
      const rope = past('e');
      if (rope) DE.set(d, e);
      else DE.visible = false;
      const three = S.step === 'g' || (S.step === 'one' && S.extra);
      for (const x of [DG, EG, AG]) x.visible = false;
      if (S.extra && S.step === 'one' && !S.one[0] && !S.one[1]) {
        const k = S.extra;
        DG.set(d, mix(d, G, k));
        EG.set(e, mix(e, G, k));
        AG.set(A, mix(A, G, Math.max(0.05, k)));
      }
      pg.visible = three;
      // laying two copies of DE along BC
      copies.forEach((c, i) => {
        const o = i ? S.two : S.one, on = (i ? S.step === 'two' || past('two') : past('g')) && !past('move') && !(S.step === 'move' && S.way.length > 0);
        c.visible = false;
        if (on) c.set(add(d, o), add(e, o));
      });
      const now = S.step === 'two' ? S.two : S.one;
      copyGrip.visible = S.step === 'one' || S.step === 'two';
      copyGrip.position.set((d[0] + e[0]) / 2 + now[0], d[1] + now[1], 0.75);
      // D and E draw as A walks; let go, D's path glides over on to E's, and each thread it leaves behind is DE at that moment.
      m.paths(['move', 'turn'].includes(S.step) ? S.way : [], S.join, 1 - S.gone);
      const kept = [];
      if (S.join) for (const a of S.way) if (kept.length < threads.length && kept.every((b) => Math.abs(a[1] - b[1]) > 1.5) && Math.abs(a[1] - A[1]) > 1.2) kept.push(a);
      threads.forEach((x, i) => {
        x.visible = dots[2 * i].visible = dots[2 * i + 1].visible = false;
        if (!kept[i] || S.gone >= 1) return;
        const p = mix(kept[i], B), q = mix(kept[i], C), to = mix(p, q, S.join);
        x.set(p, to).fade(1 - S.gone);
        [p, to].forEach((c, j) => {
          const g = dots[2 * i + j];
          g.visible = true;
          [g.position.x, g.position.y] = c;
          for (const y of g.children) y.material.opacity = 1 - S.gone;
        });
      });
      // half a turn about E
      const piecePts = [A, d, e].map((p) => rot(p, e, S.turn)), shown = ['turn', 'four', 'measure', 'end'].includes(S.step) && (S.step !== 'turn' || S.join >= 1);
      piece.visible = false;
      for (const x of pieceEdge) x.visible = false;
      if (shown) {
        piece.set(piecePts);
        piecePts.forEach((p, i) => pieceEdge[i].set(p, piecePts[(i + 1) % 3]));
      }
      pieceGrip.visible = S.step === 'turn';
      const c = piecePts.reduce((q, p) => [q[0] + p[0] / 3, q[1] + p[1] / 3], [0, 0]);
      pieceGrip.position.set(c[0], c[1], 0.72);
      pieceGrip.scale.set(len(sub(d, e)) + 1, (A[1] - d[1]) * 0.9, 1);
      pieceGrip.rotation.z = S.turn;
      const joined = S.turn >= PI;
      for (const x of [four, fourAll, CF, DF, BD, AD, AF, DC, ask, ...asked, halo, ...rim]) x.visible = false;
      if (joined) {
        if (S.four < 1) {
          four.set([A, d, C, f]);
          AD.set(A, d);
          AF.set(A, f);
          DC.set(d, C);
          if (S.step === 'four') {
            // What is asked about now is the other quadrilateral: its four sides light up and the first one steps back.
            const q = [d, B, C, f], away = glow > 0 ? 0.45 : 1;
            ask.set(q);
            asked[0].set(d, B);
            q.forEach((p, i) => rim[i].set(p, q[(i + 1) % 4]).fade(0.8 * glow));
            AF.children.concat(DC.children).forEach((x) => (x.material.opacity = away));
          }
        }
        CF.set(C, f);
        DF.set(d, f);
        if (S.four > 0) {
          fourAll.set([d, B, C, f]);
          fourAll.material.opacity = 0.4 * S.four;
          BD.set(d, B);
        }
      }
      fourGrip.visible = S.step === 'four';
      fourGrip.position.set((B[0] + f[0]) / 2, (B[1] + f[1]) / 2, 0.65);
      bcGrip.visible = S.step === 'measure';
      if (S.step === 'one' || S.step === 'two') halo.set(add(d, now), add(e, now));
      else if (S.step === 'measure') halo.set(B, C);
      halo.fade(0.85 * glow);
      ask.material.opacity = 0.06 + 0.3 * glow;
      bcGrip.position.set(G[0], G[1], 0.7);
      // equal marks
      const T1 = (i, p, q, n) => {
        const v = sub(q, p), k = len(v), u = [v[0] / k, v[1] / k], c0 = mix(p, q);
        for (let j = 0; j < n; j++) {
          const s = (j - (n - 1) / 2) * 0.36, o = [c0[0] + u[0] * s, c0[1] + u[1] * s];
          ticks[i + j].set([o[0] - u[1] * 0.42, o[1] + u[0] * 0.42], [o[0] + u[1] * 0.42, o[1] - u[0] * 0.42]);
        }
      };
      for (const t of ticks) t.visible = false;
      if (past('d')) {
        T1(0, A, d, 1);
        T1(1, d, B, 1);
      }
      if (past('e')) {
        T1(2, A, e, 2);
        T1(4, e, C, 2);
      }
      if (joined) {
        T1(6, C, f, 1);
        T1(7, d, e, 3);
        T1(10, e, f, 3);
      }
      // words
      L.A.at([A[0] - 1.05, A[1] + 0.85]);
      L.B.at([B[0] + 0.1, B[1] - 1.9]);
      L.C.at([C[0] - 0.1, C[1] - 1.9]);
      L.D.at(S.step === 'd' ? [d[0] + 1.25, d[1] - 0.35] : [d[0] - 1.15, d[1] + 0.55]);
      L.E.at(S.step === 'e' ? [e[0] - 1.2, e[1] - 0.35] : [e[0] + 0.5, e[1] + 1.15]);
      L.E.visible = past('d');
      L.F.at([f[0] + 0.55, f[1] + 1]);
      L.F.visible = joined;
      L.G.at([G[0], G[1] - 1.25]);
      L.G.visible = pg.visible;
      lenDE.text(metres(d, e)).at([mix(d, e)[0], d[1] + (small ? 1.35 : 1.1)]);
      lenDE.visible = past('two') && (!S.turn || S.step === 'measure' || S.step === 'end');
      lenBC.text(metres(B, C)).at([G[0], G[1] - (small ? 2.4 : 3.45)]);
      lenBC.visible = S.solid >= 1;
      // The two stretches of a side, written outside it; when they are equal both numbers stay until the next thing is taken up.
      const stretch = (o, P, q, side, on) => [[S.A, q], [q, P]].forEach(([a, b], j) => {
        seg[o + j].visible = false;
        if (!on) return;
        const c = mix(a, b);
        seg[o + j].text(metres(a, b)).at([c[0] - side * 0.75, c[1] + 0.45], side);
      });
      stretch(0, B, d, 1, ['d', 'e', 'g'].includes(S.step));
      stretch(2, C, e, -1, ['e', 'g'].includes(S.step));
    }

    const page = mathPage({
      question: opening,
      sentence: strip,
      // A row remembers the moment as it will look when the short motion is over.
      snapshot: () => JSON.parse(JSON.stringify({ ...S, extra: Math.ceil(S.extra), four: Math.ceil(S.four), solid: Math.ceil(S.solid), join: Math.ceil(S.join) })),
      restore(s) {
        moves = [];
        Object.assign(S, s);
        dirty = true;
      },
      leash: 0.16,
      onReset() {
        moves = [];
        Object.assign(S, fresh());
        dirty = true;
        page.say('隔着水，B、C 相距多远？', '先在岸上量：沿 AB 拖铜环 D，停在两段一样长的地方');
      },
    });
    const { say, note, held, caught, check, test } = page;
    // ---- 一：中点 ----
    let off = [0, 0];
    const peg = (key, end, obj) =>
      held({
        obj: obj.hold,
        cueTarget: obj,
        plane: 'xy',
        offset: 0.3,
        enabled: () => S.step === key,
        hint: '拖到两段一样长',
        onStart(p) {
          page.resume();
          if (p) off = sub(mix(S.A, end, S[key]), [p.x, p.y]);
        },
        onDrag(p) {
          if (S.step !== key) return;
          const v = sub(end, S.A), q = sub(add([p.x, p.y], off), S.A), k = clamp((q[0] * v[0] + q[1] * v[1]) / (v[0] ** 2 + v[1] ** 2), 0.08, 0.92);
          S[key] = k;
          if (Math.abs(k - 0.5) < 0.035) {
            S[key] = 0.5;
            caught(true, 700);
            sfx.clink({ freq: key === 'd' ? 760 : 860, gain: 0.05 });
            if (key === 'd') {
              S.step = 'e';
              say('AD = DB，D 是 AB 的中点。', '沿 AC 拖铜环 E，也找出中点');
            } else {
              S.step = 'g';
              note('def', '中位线', '连接三角形两边中点的线段叫作三角形的<b>中位线</b>。DE 是 △ABC 的中位线。');
              say('连接两边的中点，DE 就是中位线。', '一个三角形有几条中位线？点一下 BC 的中点 G');
            }
          }
          dirty = true;
        },
        onEnd() {
          if (S.step === key) say('两段还不一样长。', '接着拖，看两边的米数，停在相等的地方');
        },
      });
    const dragD = peg('d', B, pd), dragE = peg('e', C, pe);
    function mids() {
      if (S.step !== 'g') return;
      page.resume();
      S.step = 'one';
      S.extra = 0.01;
      sfx.clink({ freq: 900, gain: 0.05 });
      move(700, (k) => (S.extra = Math.max(0.01, smooth(k))));
      note('three', '中位线', 'G 是 BC 的中点。一个三角形有三条中位线：DE、DG、EG。中线 AG 连的是顶点和对边的中点，不是中位线。');
      say('中位线有三条：DE、DG、EG。', '虚线 AG 连着顶点，是中线。在图上把 DE 移到 BC 上比一比：拖到 B');
    }
    // ---- 二：铺两段 ----
    let laying = '';
    const pulse = (k) => { glow = k; dirty = true; };
    const lay = held({
      obj: copyGrip,
      cueStrength: 1,
      cuePulse: pulse,
      plane: 'xy',
      offset: 0.3,
      enabled: () => S.step === 'one' || S.step === 'two',
      hint: () => (S.step === 'one' ? '拖到 BC 上，从 B 起' : '接在第一段后面'),
      onStart(p) {
        page.resume();
        laying = S.step;
        if (p) off = sub(S.step === 'one' ? S.one : S.two, [p.x, p.y]);
      },
      onDrag(p) {
        if (S.step !== laying) return; // this piece has already gone home
        const key = S.step, d = D(), goal = sub(key === 'one' ? B : G, d);
        S[key] = add([p.x, p.y], off);
        if (S[key][1] > 0) S[key][1] = 0;
        if (len(sub(S[key], goal)) < 1.1) {
          S[key] = goal;
          caught(true, 700);
          if (key === 'one') {
            S.step = 'two';
            sfx.clink({ freq: 700, gain: 0.05 });
            say('没有转动就贴上了，铺到一半。', '再移一段，接在它后面');
          } else {
            S.step = 'move';
            sfx.ding(940, { gain: 0.05 });
            note('guess', '猜想', 'DE ∥ BC，DE = ' + frac + 'BC。');
            say('猜想：DE ∥ BC，DE 是 BC 的一半。', '换个三角形还这样吗？拖着测杆 A 走一圈，看 D、E 留下的路');
          }
        }
        dirty = true;
      },
      onEnd() {
        if (S.step === laying) say('还没对上。', S.step === 'one' ? '让它的左端贴到 B' : '让它的左端接上第一段的右端');
      },
    });
    // ---- 三：挪 A ----
    const station = held({
      obj: st,
      plane: 'xy',
      offset: 0.4,
      enabled: () => S.step === 'move' || S.step === 'end',
      hint: '拖着测杆走，看 DE',
      onStart(p) {
        page.resume();
        if (p) off = sub(S.A, [p.x, p.y]);
        if (S.step === 'move' && !S.way.length) S.way.push(S.A);
      },
      onDrag(p) {
        const w = add([p.x, p.y], off), q = [clamp(w[0], ROOM.x0, ROOM.x1), clamp(w[1], ROOM.y0, ROOM.y1)];
        S.A = q;
        if (S.step === 'move') {
          const w0 = S.box || [q[0], q[0], q[1], q[1]];
          S.box = [Math.min(w0[0], q[0]), Math.max(w0[1], q[0]), Math.min(w0[2], q[1]), Math.max(w0[3], q[1])];
          if (len(sub(q, S.way.at(-1))) > 0.16) {
            S.way.push(q);
            if (S.way.length > 420) S.way.shift();
            if (S.way.length % 9 === 0) sfx.clink({ freq: 700 + 90 * Math.sin(S.way.length / 14), gain: 0.012 });
          }
        }
        dirty = true;
      },
      onEnd() {
        if (S.step !== 'move') return;
        const [x0, x1, y0, y1] = S.box || [0, 0, 0, 0];
        if (x1 - x0 > 5 && y1 - y0 > 2.4) {
          S.step = 'turn';
          S.join = 0.001;
          caught(true, 1500);
          note('same', '猜想', '拖动 A，把 D 走出的路平移过去，每一刻的 D 都落在那一刻的 E 上：DE 的方向和长度都不变。');
          say('DE 的方向和长度都不变，为什么？', 'D 的路平移过去，每一刻都落在 E 上。按住三角形 ADE，绕 E 转半圈');
          move(1300, (k) => (S.join = Math.max(0.001, smooth(k))), () => [784, 1175].forEach((f, i) => page.later(i * 90, () => sfx.ding(f, { gain: 0.045, decay: 1.2 }))));
        } else say('DE 还是一样长。', x1 - x0 > 5 ? '远处近处也走一走' : '左右再走开一些');
        dirty = true;
      },
    });
    // ---- 四：转半圈 ----
    let last = 0, acc = 0;
    const spin = held({
      obj: pieceGrip,
      cueTarget: piece,
      plane: 'xy',
      offset: 0.3,
      enabled: () => S.step === 'turn',
      hint: '绕 E 转半圈',
      onStart(p) {
        page.resume();
        const e = E();
        if (p) last = Math.atan2(p.y - e[1], p.x - e[0]);
        acc = S.turn;
        // The paths have said what they had to say.
        if (S.way.length && !S.gone) {
          S.join = 1;
          move(400, (k) => (S.gone = Math.max(0.001, k)), () => (S.way = []));
        }
      },
      onDrag(p) {
        if (S.step !== 'turn') return;
        const e = E(), a = Math.atan2(p.y - e[1], p.x - e[0]);
        acc += Math.atan2(Math.sin(a - last), Math.cos(a - last));
        last = a;
        S.turn = clamp(Math.abs(acc), 0, PI) * (acc < 0 ? -1 : 1);
        if (Math.abs(acc) > 2.9) {
          S.turn = PI;
          S.step = 'four';
          caught(true, 900);
          sfx.ding(880, { gain: 0.05 });
          note('p1', '证明', '延长 DE 到 F，使 EF = DE。又 AE = EC，对角线互相平分，所以 ADCF 是平行四边形，CF ∥ DA，CF = DA。');
          say('对角线互相平分：ADCF 是平行四边形。', 'CF 和 DA 平行且相等，DA = BD。那 CF 和 BD 呢？点一下四边形 DBCF');
        }
        dirty = true;
      },
      onEnd() {
        if (S.step !== 'turn') return;
        const from = S.turn;
        if (Math.abs(from) > 0.01) move(260, (k) => (S.turn = from * (1 - k)));
        say('还没转到。', '绕着 E 接着转，转满半圈，A 就到 C');
      },
    });
    function prove() {
      if (S.step !== 'four') return;
      page.resume();
      S.step = 'measure';
      S.four = 0.01;
      sfx.ding(1175, { gain: 0.05 });
      move(700, (k) => (S.four = Math.max(0.01, smooth(k))));
      note('p2', '证明', 'D 是 AB 的中点，所以 CF ∥ BD，CF = BD，四边形 DBCF 是平行四边形，DF ∥ BC，DF = BC。');
      note('law', '定理', '<b>三角形的中位线平行于三角形的第三边，并且等于第三边的一半。</b>DE ∥ BC，DE = ' + frac + 'DF = ' + frac + 'BC。');
      say('DBCF 也是平行四边形。', 'DF ∥ BC，DF = BC，DE 是它的一半。量得 DE = 18.4 m，点一下 BC');
    }
    function measure() {
      if (S.step !== 'measure') return;
      page.resume();
      S.step = 'end';
      moves = [];
      S.four = 1;
      S.solid = 0.01;
      const land = () => {
        m.ring.set(G[0], G[1], 0);
        sfx.clink({ freq: 240, gain: 0.09 });
      };
      page.later(1110, land);
      page.later(2080, land);
      move(2100, (k) => (S.solid = Math.max(0.01, k)), () => sfx.ding(1320, { gain: 0.05 }));
      note('calc', '应用', 'BC = 2DE = 2 × 18.4 = 36.8（m）。');
      page.finish(answer);
      dirty = true;
    }
    const drags = [dragD, dragE, lay, station, spin];
    const taps = [
      { obj: pg.hold, cueTarget: pg, hint: '点中点 G', enabled: () => S.step === 'g', onTap: mids },
      { obj: fourGrip, cueStrength: 1, cuePulse: pulse, hint: '点四边形 DBCF', enabled: () => S.step === 'four', onTap: prove },
      { obj: bcGrip, cueStrength: 1, cuePulse: pulse, hint: '点 BC', enabled: () => S.step === 'measure', onTap: measure },
    ];
    const api = draggable(m.ground, drags, { taps });
    const cue = mathActionCue(camera, api, api, () => {
      if (page.reviewing || page.done) return null;
      return { d: pd, e: pe, g: pg, one: copyGrip, two: copyGrip, move: st, turn: pieceGrip, four: fourGrip, measure: bcGrip }[S.step];
    });

    // ---- QA ----
    const V = (p) => new T.Vector3(p[0], p[1], 0.3);
    const go = (d, ...pts) => {
      check(d.enabled(), '这一步拖不动');
      d.onStart(V(pts[0]));
      for (let i = 1; i < pts.length; i++) for (let k = 1; k <= 8; k++) d.onDrag(V(mix(pts[i - 1], pts[i], k / 8)));
      d.onEnd(true);
    };
    test('没到中点不算', () => { go(dragD, D(), mix(S.A, B, 0.3)); check(S.step === 'd', '不等也算了'); }, 0.4);
    test('两个中点', () => { go(dragD, D(), mix(S.A, B, 0.51)); go(dragE, E(), mix(S.A, C, 0.51)); check(S.step === 'g' && page.has('def'), '中点没找到'); }, 0.4);
    test('三条中位线', () => mids(), 0.9);
    test('铺两段', () => {
      const c = mix(D(), E());
      go(lay, c, add(c, sub(B, D())));
      check(S.step === 'two', '第一段没贴上');
      go(lay, c, add(c, sub(G, D())));
      check(S.step === 'move' && page.has('guess'), '第二段没接上');
    }, 0.5);
    test('挪测站，DE 不变', () => {
      const l0 = len(sub(E(), D()));
      go(station, S.A, [-5.6, 8], [-4, 5.6], [0, 5], [5, 6.4], [5.6, 9.4], [1, 10.8], [0, 9]);
      check(S.step === 'turn' && Math.abs(len(sub(E(), D())) - l0) < 1e-6, 'DE 变了');
    }, 0.6);
    test('转半圈', () => {
      const e = E(), c = mix(S.A, D());
      check(spin.enabled(), '转不动');
      spin.onStart(V(c));
      for (let i = 1; i <= 20; i++) spin.onDrag(V(rot(c, e, (PI * i) / 20)));
      spin.onEnd(true);
      check(S.step === 'four', '没转到');
    }, 0.6);
    test('证明和答', () => { prove(); check(page.has('law'), '没有定理'); measure(); check(page.done && page.has('answer'), '没答完'); }, 1.2);
    test('回看与重来', () => {
      document.querySelector('.ac-row:nth-of-type(3)')?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'd' && page.rowCount() === 1, '重来没有清空');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.355, d: 0.31, h: 0.06 },
      view: { elev: (EL * 180) / PI, azim: 0, lookY: 0.3, frameMargin: 0.96, portraitBottomInset: 50 },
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
        m.time.value += Math.min(dt, 0.05) * 0.6;
        if (m.ring.z < 3) m.ring.z += Math.min(dt, 0.05);
        envTick();
        const now = performance.now();
        for (const x of moves.slice()) {
          const k = clamp((now - x.t0) / x.ms, 0, 1);
          x.fn(k);
          dirty = true;
          if (k >= 1) {
            moves.splice(moves.indexOf(x), 1);
            x.end?.();
          }
        }
        if (dirty) {
          dirty = false;
          place();
        }
        page.update();
        cue.update(S.step);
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
