// 抛物线及其标准方程 (选择性必修第一册 3.3.1), redone 2026-12-10. Plan: docs/research/数学-抛物线/一页纸.md.
// A radio dish cut along its axial plane. Parallel light pushed in gathers at one point: the receiver goes
// there. Pushed again, the cut-away half of the light, going on straight, reaches a line l at the same
// instant: every ray's path to F equals its straight path to l. Then the textbook's construction gets its
// reason (the perpendicular bisector m of FH is the mirror at M), the axes, the example, and the four forms
// by turning the dish on its shaft.
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { boardRoot } from './kit/richText.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, inkStrip } from './kit/mathPage.js';
import { makeDish, dusk, fat, setSeg, P, F, RIM, DEPTH, AXIS_Y, X0, amber, ember, sky, ivory } from './kit/paowuScene.js';
import './kit/archNotes.css';

const clamp = T.MathUtils.clamp,
  PI = Math.PI;
const opening = '一面卫星接收天线，口径 4.8 m，深 1 m。高频头装在哪里，才能把沿着轴平行射来的信号全收进来？';
const answer =
  '答：装在焦点上，离碟底 1.44 m，比碟深 1 m 还远，要伸出碟口。天线的轴截面是抛物线 y² = 5.76x，沿着轴平行射来的信号经碟面反射，全聚到焦点 (1.44, 0)。';
const dir = [0, Math.sin(0.24), Math.cos(0.24)];
const f2 = (v) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));
const fr = (top, bottom) => `<span class="ac-fr"><span>${top}</span><span>${bottom}</span></span>`;
const nb = (t) => `<span style="white-space:nowrap">${t}</span>`;
const half = fr('p', '2');
// The four ways the dish can face with the axes held still: the dish turned by k quarter turns about O.
const FORMS = [
  { eq: 'y² = 2px', F: 'F(p/2, 0)', l: 'x = −p/2', row: `y² = 2px（p > 0）：焦点 ${nb(`(${half}, 0)`)}，${nb(`准线 x = −${half}`)}` },
  { eq: 'x² = 2py', F: 'F(0, p/2)', l: 'y = −p/2', row: `x² = 2py（p > 0）：焦点 ${nb(`(0, ${half})`)}，${nb(`准线 y = −${half}`)}` },
  { eq: 'y² = −2px', F: 'F(−p/2, 0)', l: 'x = p/2', row: `y² = −2px（p > 0）：焦点 ${nb(`(−${half}, 0)`)}，${nb(`准线 x = ${half}`)}` },
  { eq: 'x² = −2py', F: 'F(0, −p/2)', l: 'y = p/2', row: `x² = −2py（p > 0）：焦点 ${nb(`(0, −${half})`)}，${nb(`准线 y = ${half}`)}` },
];
const Mof = (y) => [(y * y) / (2 * P), y];
// The light the bowl sends back, cut by the plane through the horn's mouth at x: radius of its edge, and the
// share of it that enters the horn. Exact for the paraboloid; light that has not crossed the plane misses it.
const HORN = 0.25;
const lightEdge = (x) => (x < DEPTH ? Math.sqrt(2 * P * Math.max(0, x)) : (RIM * Math.abs(x - F)) / (F - DEPTH));
function caught(x) {
  let got = 0;
  const n = 240;
  for (let i = 0; i < n; i++) {
    const rr = (RIM * (i + 0.5)) / n,
      xm = (rr * rr) / (2 * P);
    if (xm < x && (rr * Math.abs(x - F)) / (F - xm) < HORN) got += rr;
  }
  return (got * 2) / (n * RIM);
}
const FEED0 = 0.3,
  SCREEN0 = -2.7;

export default {
  id: 'paowuxian',
  fig: '卫星天线',
  title: '抛物线及其标准方程',
  flow: 'explore',
  ask: opening,
  need: '先看整只天线怎么收光，再沿着轴把它剖开：留下的一半碟面把光折回去，剖掉的一半没有碟面，光一直往前走。剖面就是课本上画图的平面。',
  conclusion: {
    page: 134,
    rect: [54, 490, 530, 582],
    crops: [
      { page: 134, rect: [54, 490, 530, 582] },
      { page: 135, rect: [64, 48, 410, 237] },
      { page: 135, rect: [70, 362, 545, 748] },
      { page: 136, rect: [66, 68, 518, 138] },
      { page: 136, rect: [52, 345, 540, 737] },
    ],
    quote:
      '在点 M 随着点 H 运动的过程中，始终有 |MF| = |MH|……我们把平面内与一个定点 F 和一条定直线 l（l 不经过点 F）的距离相等的点的轨迹叫做抛物线。点 F 叫做抛物线的焦点，直线 l 叫做抛物线的准线……y² = 2px（p > 0）……所求抛物线的标准方程是 y² = 5.76x，焦点坐标是 (1.44, 0)。',
    why: '沿着轴平行射来的光从同一道波前出发，快慢一样：碰到碟面的折向 F，没有碟面的一直走到 l，两边同时到，所以剖口曲线上每一点到 F 和到 l 一样远，这条曲线就是抛物线。FH 的垂直平分线 m 只在 M 处碰到曲线，不穿过去，碟面在那里就像沿 m 放的一面小镜子；F 和 H 关于 m 对称，射向 H 的光正好折向 F。原点取在 KF 的中点（碟底），它到 F、到 l 一样远，也在抛物线上，方程是 y² = 2px；口沿上的点 A(1, 2.4) 代入，p = 2.88，焦点 (1.44, 0)。天线朝向变了，坐标轴不动，方程就换成另外三种形式。<br><br>和椭圆、双曲线是一家：平面内的点 M 到定点 F 的距离与到定直线 l（l 不经过 F）的距离之比是常数 k：k = 1 时，点 M 的轨迹是抛物线；0 < k < 1 时是椭圆；k > 1 时是双曲线。',
    src: '人教A版选择性必修第一册，第130至132页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const m = makeDish(group);
    const fresh = () => ({
      step: 'push1',
      cut: 0,
      X: X0,
      arrived: false,
      fx: FEED0,
      lx: SCREEN0,
      showL: false,
      y: 1.5,
      traced: false,
      lo: 1.5,
      hi: 1.5,
      ox: -F,
      axes: false,
      showA: false,
      rot: 0,
      forms: [0],
    });
    const S = fresh();
    let ui, stage, wasCalm, evening, eveningAt, leaving = 0;
    let dirty = true,
      grab = null,
      arrivedAt = -Infinity,
      feedAt = -Infinity,
      lAt = -Infinity,
      axesAt = -Infinity,
      originAt = -Infinity,
      turnAt = -Infinity,
      exAt = -Infinity,
      formAt = -Infinity,
      sliceAt = -Infinity;
    // The shared skeleton: prompt, board, R, the ending. 此刻那一句 in this world: a dark instrument plate
    // standing at the front of the page, like the plates on the dish's own mount.
    const page = mathPage({
      question: opening,
      sentence: inkStrip({
        parent: group,
        position: new T.Vector3(0.012, 0.0165, 0.112),
        rotation: new T.Euler(-0.3, 0, 0),
        width: 0.21,
        ink: '#fff3da',
        soft: '#e6d6b8',
        halo: 'rgba(8,12,24,0.95)',
      }),
      snapshot: () => JSON.parse(JSON.stringify(S)),
      restore(snap) {
        Object.assign(S, snap);
        arrivedAt = feedAt = lAt = axesAt = originAt = turnAt = exAt = formAt = sliceAt = -Infinity;
        dirty = true;
      },
      onReset() {
        cue.reset();
        Object.assign(S, fresh());
        stop = 0;
        stopped = false;
        arrivedAt = feedAt = lAt = axesAt = originAt = turnAt = exAt = formAt = sliceAt = -Infinity;
        say('平行射来的信号，经碟面反射以后去哪里？', '抓住这圈光，把它推进天线。');
        dirty = true;
        aim(dir);
      },
    });
    const later = page.later;
    const say = page.say,
      note = page.note;
    const records = { has: page.has };

    // ---- Lines: in the axial plane of the dish (inst) and the fixed axes (board). ----
    const Z = 0.04;
    const L = {};
    for (const [k, w, c, o, parent] of [
      ['glowIn', 13, ember, 0.22, m.inst],
      ['rayIn', 4.2, amber, 1, m.inst],
      ['rayOut', 4.2, amber, 1, m.inst],
      ['glowOut', 13, ember, 0.22, m.inst],
      ['mh', 3.4, sky, 1, m.inst],
      ['fh', 2, ivory, 0.75, m.inst],
      ['mline', 2.6, ivory, 0.95, m.inst],
      ['mAt', 5, '#fffaf0', 1, m.inst], // the piece of m at M, where the dish lies along it
      ['marks', 2, ivory, 0.9, m.inst],
      ['profile', 3.4, amber, 0.95, m.inst],
      ['edge', 3, '#fff6e2', 0.95, m.inst],
      ['dims', 2, ivory, 0.85, m.inst],
      ['kp', 2.2, ivory, 0.9, m.inst],
      ['catch', 5, '#ffe2ac', 1, m.inst],
      ['reach', 3.2, ivory, 1, m.inst],

      ['axes', 2.6, ivory, 0.95, m.board],
    ]) {
      L[k] = fat(w, c, o);
      parent.add(L[k]);
    }
    const rMF = m.reading(amber),
      rMH = m.reading(sky),
      rFeed = m.reading(ivory),
      rK = m.reading(ivory, 0.42),
      rP = m.reading(ivory, 0.55),
      rP2 = m.reading(ivory, 0.55),
      rA = m.reading(ivory, 0.45),
      rFl = m.reading(ivory, 0.45),
      rL = m.reading(ivory, 0.45);
    const xy = { x: m.reading(ivory, 0.42), y: m.reading(ivory, 0.42) };
    for (const k of ['x', 'y']) {
      m.inst.remove(xy[k]);
      m.board.add(xy[k]);
      xy[k].set(k);
    }
    const seg = (a, b, z = Z) => [a[0], a[1], z, b[0], b[1], z];
    const dashed = (a, b, dash = 0.13, gap = 0.09, z = Z) => {
      const out = [],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t < len; t += dash + gap) {
        const u = t / len,
          v = Math.min(len, t + dash) / len;
        out.push(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, z);
      }
      return out;
    };
    const curve = (y0, y1, n = 96) => {
      const out = [];
      for (let i = 0; i < n; i++) out.push(...seg(Mof(y0 + ((y1 - y0) * i) / n), Mof(y0 + ((y1 - y0) * (i + 1)) / n)));
      return out;
    };
    // The y axis itself is moved: a rod of light standing on the axis of the dish, on a small carriage.
    const origin = new T.Group();
    m.board.add(origin);
    {
      const gold = new T.MeshBasicMaterial({ color: '#ffc45e', toneMapped: false });
      origin.add(new T.Mesh(new T.CapsuleGeometry(0.1, 0.5, 6, 18), gold));
      for (const d of [-1, 1]) {
        const tip = new T.Mesh(new T.ConeGeometry(0.13, 0.22, 20).rotateZ((-d * PI) / 2), gold);
        tip.position.x = d * 0.34;
        origin.add(tip);
      }
      const g = new T.Mesh(new T.BoxGeometry(0.7, 5.8, 0.3), new T.MeshBasicMaterial({ visible: false }));
      g.userData.pick = true;
      origin.add(g);
      origin.position.z = 0.08;
    }
    const end = new T.Vector3();
    let gliding = false;
    const rEq = m.reading(ivory, 0.5);
    m.inst.remove(rEq);
    m.board.add(rEq);

    function draw(now) {
      const st = S.step;
      // The cut and the turn of the dish are one movement, in the student's hand.
      const whole = S.cut <= 0;
      m.pose(T.MathUtils.smoothstep(S.cut, 0, 1));
      m.cut(S.cut, st === 'slice' ? clamp((now - feedAt - 500) / 700, 0, 1) || (page.reviewing ? 1 : 0) : whole ? 0 : 1);
      m.sliceGrip.visible = st === 'slice';
      const pushing = st === 'push1' || st === 'push2';
      const gather = S.arrived ? Math.max(0, 1 - (now - arrivedAt) / 1600) : 0;
      // The light: held by the student while pushing; afterwards it keeps falling, softly, and keeps gathering.
      // While the horn is looking for the point the light is held low; it blazes when the horn has all of it.
      const seek = st === 'feed' && S.fx !== F ? (page.reviewing ? 1 : clamp((now - arrivedAt - 1200) / 700, 0, 1)) : 0,
        have = seek ? caught(S.fx) : 1;
      const fresh2 = st === 'push2' ? clamp((now - sliceAt) / 700, 0, 1) : 1;
      if (st === 'slice') m.light(-F, 1 - S.cut, { halved: !whole, rings: false });
      else if (st === 'push2') m.light(S.X, fresh2, { grip: true, halved: true });
      else if (pushing || st === 'feed' || st === 'found') m.light(S.X, 1 - seek * (0.62 - 0.4 * have), { grip: pushing, halved: !whole });
      else m.light(-F, st === 'answered' ? 0.85 : st === 'forms' ? 0.5 : 0.28, { halved: true, rings: false });
      // How much light has reached F: nothing until the front closes on it.
      m.starlight(st === 'slice' ? 0.55 * (1 - S.cut) + (S.cut > 0 ? 0 : 0.75 * gather) : pushing || st === 'feed' || st === 'found' ? (S.arrived ? (0.55 + 0.75 * gather) * (1 - seek * (0.72 - 0.4 * have)) : 0) : st === 'answered' ? 0.5 + 0.75 * gather : 0.3);
      m.setFeed(S.fx);
      const onF = Math.abs(S.fx - F) < 1e-6;
      m.glow(st === 'feed' && !onF ? 0.9 * caught(S.fx) : onF ? Math.max(0.45, gather, Math.max(0, 1 - (now - feedAt) / 900), Math.max(0, 1 - (now - exAt) / 1200)) : 0);
      const share = onF ? 1 : caught(S.fx);
      rFeed.visible = st === 'feed';
      rFeed.set('收到 ' + Math.round(share * 100) + '%');
      // The edge of the light where the horn now stands: it closes as the horn nears the point.
      const edge = lightEdge(S.fx),
        ringNow = [];
      if (st === 'feed' && !onF)
        for (let i = 0; S.fx >= DEPTH && i < 64; i++) {
          const a = (i * PI) / 32,
            b2 = ((i + 1) * PI) / 32;
          ringNow.push(S.fx, edge * Math.cos(a), edge * Math.sin(a), S.fx, edge * Math.cos(b2), edge * Math.sin(b2));
        }
      L.catch.material.depthTest = false;
      setSeg(L.catch, ringNow);
      // Caught: how far that is from the bottom of the bowl.
      setSeg(L.reach, st === 'slice' && onF ? [...seg([0, 0], [F, 0], 0), ...seg([0, -0.16], [0, 0.16], 0), ...seg([F, -0.16], [F, 0.16], 0)] : []);
      rFeed.position.set(S.fx + 0.35, 0.55, 0.1);
      m.screen.visible = S.showL;
      m.screen.position.x = S.lx;
      m.lineGlow(S.showL ? Math.max(0, 1 - (now - lAt) / 1400) : 0);
      // The construction with H.
      const trace = st === 'trace' || st === 'defined';
      const y = S.y,
        Mp = Mof(y),
        Hp = [-F, y],
        Fp = [F, 0];
      m.H.visible = trace || st === 'found';
      m.spot(Mp[0], Mp[1], trace ? 0.9 : 0);
      m.H.position.set(-F, y, 0);
      if (trace) {
        setSeg(L.rayIn, seg([X0, y], Mp));
        setSeg(L.glowIn, seg([X0, y], Mp));
        setSeg(L.rayOut, seg(Mp, Fp));
        setSeg(L.glowOut, seg(Mp, Fp));
        setSeg(L.mh, seg(Mp, Hp));
        setSeg(L.fh, dashed(Fp, Hp));
        const E = [0, y / 2];
        const u = [Mp[0] - E[0], Mp[1] - E[1]],
          k = Math.hypot(...u) || 1;
        u[0] /= k;
        u[1] = Math.abs(y) < 1e-6 ? 1 : u[1] / k;
        setSeg(L.mline, dashed([E[0] - u[0] * 0.7, E[1] - u[1] * 0.7], [Mp[0] + u[0] * 0.9, Mp[1] + u[1] * 0.9], 0.16, 0.1));
        setSeg(L.mAt, seg([Mp[0] - u[0] * 0.5, Mp[1] - u[1] * 0.5], [Mp[0] + u[0] * 0.5, Mp[1] + u[1] * 0.5], Z + 0.01));
        const w = [-2 * F / Math.hypot(2 * F, y), y / Math.hypot(2 * F, y)],
          q = 0.16,
          s = Math.sign(y) || 1;
        setSeg(L.marks, [
          ...seg([E[0] + w[0] * q, E[1] + w[1] * q], [E[0] + w[0] * q + u[0] * q, E[1] + w[1] * q + u[1] * q]),
          ...seg([E[0] + u[0] * q, E[1] + u[1] * q], [E[0] + w[0] * q + u[0] * q, E[1] + w[1] * q + u[1] * q]),
          ...seg([Hp[0] + q, Hp[1]], [Hp[0] + q, Hp[1] - s * q]),
          ...seg([Hp[0], Hp[1] - s * q], [Hp[0] + q, Hp[1] - s * q]),
        ]);
        m.mMirror.visible = true;
        m.mMirror.position.set(Mp[0] - 0.02, Mp[1], -0.17);
        m.mMirror.rotation.set(0, 0, Math.atan2(u[1], u[0]));
        rMF.visible = rMH.visible = S.traced;
        rMF.set(f2(Math.hypot(Mp[0] - F, Mp[1])));
        rMH.set(f2(Mp[0] + F));
        rMF.position.set((Mp[0] + F) / 2 + 0.28, Mp[1] / 2 + (y > 0 ? 0.3 : -0.3), 0.1);
        rMH.position.set((Mp[0] - F) / 2, y + (y > 0 ? 0.3 : -0.3), 0.1);
        m.letters.H.position.set(-F - 0.36, y, 0.05);
        m.letters.M.position.set(Mp[0] + 0.3, Mp[1] + (y > 0 ? 0.3 : -0.3), 0.05);
        // The letter keeps to the inner end of the line, clear of the page's buttons above and of the sentence below;
        // when H crosses the axis that end changes side, and the letter glides there.
        const at = m.letters.m.position;
        end.set(E[0] - u[0] * 0.95, E[1] - u[1] * 0.95, 0.05);
        if (!m.letters.m.visible || page.reviewing) at.copy(end);
        else at.lerp(end, 0.22);
        gliding = at.distanceTo(end) > 0.01;
      } else {
        for (const k of ['rayIn', 'glowIn', 'rayOut', 'glowOut', 'mh', 'fh', 'mline', 'mAt', 'marks']) setSeg(L[k], []);
        m.mMirror.visible = false;
        gliding = false;
        rMF.visible = rMH.visible = false;
      }
      m.letters.H.position.set(-F - 0.36, y, 0.05);
      m.letters.H.visible = trace || st === 'found';
      m.letters.M.visible = m.letters.m.visible = trace;
      // K and p: named before the first equation is written.
      const showKP = st === 'axes' || st === 'example';
      rK.visible = rP.visible = showKP;
      if (showKP) {
        rK.set('K');
        rK.position.set(-F - 0.3, -0.32, 0.1);
        // Once the origin has landed, p is seen as two equal halves.
        rP.set(S.axes ? 'p/2' : 'p');
        rP.position.set(S.axes ? -F / 2 : 0, 0.86, 0.1);
        rP2.visible = S.axes;
        rP2.set('p/2');
        rP2.position.set(F / 2, 0.86, 0.1);
        setSeg(L.kp, [...seg([-F, 0.5], [F, 0.5]), ...seg([-F, 0.38], [-F, 0.62]), ...seg([F, 0.38], [F, 0.62]), ...(S.axes ? seg([0, 0.38], [0, 0.62]) : [])]);
      } else {
        rP2.visible = false;
        setSeg(L.kp, []);
      }
      // The curve on the cut, once it has its name.
      const named = !['push1', 'feed', 'slice', 'push2', 'found', 'trace'].includes(st);
      // Bare, the cut is a pale line; the student's M turns it gold.
      setSeg(L.edge, S.cut >= 1 && !named ? curve(-RIM, RIM) : []);
      setSeg(L.profile, named ? curve(-RIM, RIM) : trace ? curve(S.lo, S.hi) : []);
      // Letters F, l, O.
      m.letters.F.visible = !['push1', 'feed'].includes(st) && !(st === 'forms' && squareTurn());
      m.letters.F.position.set(F + 0.05, -0.45, 0.05);
      m.letters.l.visible = S.showL;
      m.letters.l.position.set(S.lx, 3.02, 0.05);
      m.letters.O.visible = S.axes;
      // The origin marker and the equation for where it sits.
      const axesStep = st === 'axes';
      // The y axis stands ready on l as soon as the curve has its name.
      origin.visible = (axesStep || st === 'defined') && !S.axes;
      origin.position.x = S.ox;
      // Equations go in the line the scene is saying, not on the picture.
      // Fixed axes once the origin is set.
      if (S.axes || axesStep) {
        const e = S.axes ? 1 : page.reviewing ? 1 : clamp((now - axesAt) / 700, 0, 1),
          ease = 1 - (1 - e) ** 3,
          ox = S.axes ? 0 : S.ox;
        const x1 = -2.8 + 6.6 * ease,
          y1 = -2.9 + 5.8 * ease;
        const arrow = (p, q) => {
          const d = [q[0] - p[0], q[1] - p[1]],
            n = Math.hypot(...d),
            uu = [d[0] / n, d[1] / n],
            vv = [-uu[1], uu[0]];
          return [...seg(p, q, 0.06), ...seg(q, [q[0] - uu[0] * 0.24 + vv[0] * 0.11, q[1] - uu[1] * 0.24 + vv[1] * 0.11], 0.06), ...seg(q, [q[0] - uu[0] * 0.24 - vv[0] * 0.11, q[1] - uu[1] * 0.24 - vv[1] * 0.11], 0.06)];
        };
        setSeg(L.axes, [...arrow([-2.8, 0], [x1, 0]), ...arrow([ox, -2.9], [ox, y1])]);
        xy.x.visible = xy.y.visible = e > 0.95;
        xy.x.position.set(3.95, -0.3, 0.1);
        xy.y.position.set(ox + 0.3, 2.95, 0.1);
      } else {
        setSeg(L.axes, []);
        xy.x.visible = xy.y.visible = false;
      }
      // The equation belongs to the axis and rides on it.
      rEq.visible = axesStep || st === 'example' || st === 'solve';
      const extra = S.axes ? 0 : (2 * S.ox) / P;
      rEq.set(Math.abs(extra) < 0.005 ? 'y² = 2px' : `y² = 2px ${extra > 0 ? '+' : '−'} ${Math.abs(Math.abs(extra) - 1) < 0.005 ? '' : Math.abs(extra).toFixed(2)}p²`);
      rEq.position.set((S.axes ? 0 : S.ox) + 0.2, -2.45, 0.12);
      L.axes.material.linewidth = 2.6 + 6 * Math.max(0, 1 - (now - originAt) / 1000);
      // The example: A on the rim, with its two measures.
      m.A.visible = st === 'example' || S.showA;
      rA.visible = (S.showA || st === 'example') && st !== 'forms' && st !== 'answered';
      rA.set(S.showA ? 'A(1, 2.4)' : 'A');
      rA.position.set(DEPTH + 0.55, RIM + 0.35, 0.1);
      setSeg(L.dims, S.showA && st !== 'forms' && st !== 'answered' ? [...dashed([0, RIM], [DEPTH, RIM]), ...dashed([DEPTH, 0], [DEPTH, RIM])] : []);
      // Turning the dish: the readings of the form it lies in.
      m.feedTap.visible = st === 'solve';
      m.dishGrip.visible = st === 'solved' || st === 'forms';
      m.inst.rotation.z += S.rot;
      const t1 = page.reviewing ? 1 : clamp((now - turnAt) / 500, 0, 1),
        down = st === 'forms' ? t1 : st === 'answered' ? 1 - t1 : 0;
      m.mount.scale.y = Math.max(0.001, 1 - down);
      m.mount.position.y = -AXIS_Y * down;
      m.mount.visible = down < 1;
      const formsOn = st === 'forms' && squareTurn();
      rFl.visible = rL.visible = formsOn;
      if (formsOn) {
        const f = FORMS[formIndex()];
        rFl.set(f.F);
        rL.set(f.l);
        rFl.position.set(F + 0.1, 0.75, 0.1);
        rL.position.set(-F - 0.2, -1.2, 0.1);
      }
    }
    const formIndex = () => (((Math.round(S.rot / (PI / 2)) % 4) + 4) % 4);
    const squareTurn = () => Math.abs(S.rot - (Math.round(S.rot / (PI / 2)) * PI) / 2) < 0.1;

    // ---- 1. Push the light in: it gathers at one point. ----
    function gathered() {
      S.arrived = true;
      arrivedAt = performance.now();
      sfx.ding(880, { gain: 0.09, decay: 1.6 });
      later(80, () => sfx.ding(1318.5, { gain: 0.08, decay: 1.6 }));
      grab = null;
      if (S.step === 'push1') {
        S.step = 'feed';
        say('光聚到一点，高频头却不在那里。', '把高频头往外拖，一直拖到信号全收到。');
        note('gather', '问题', '沿着轴平行射来的光经碟面反射，聚到轴上的一点。');
      } else {
        S.step = 'found';
        lAt = performance.now();
        S.showL = true;
        S.lx = -F;
        later(160, () => sfx.ding(659.25, { gain: 0.08, decay: 1.8 }));
        say('那半折进 F，这半同时走到线 l。', '走的时间一样，路就一样长。在 l 上任取一点 H，拖动它看看。');
        note(
          'equal',
          '两条路一样长',
          '光从同一道波前出发，快慢一样。折向 F 的光到 F 时，没碰碟面的光正好走到碟底后面的线 l。时间一样，路就一样长：剖口曲线上每一点 M，到 F 和到 l 一样远。',
        );
      }
      dirty = true;
    }
    // How far along the dish's axis the pointer is (the axis is tilted in the opening pose).
    const along = (p) => p.x * Math.cos(m.inst.rotation.z) + p.y * Math.sin(m.inst.rotation.z);
    const pushDrag = {
      obj: m.sheetGrip,
      plane: 'xy',
      offset: 0,
      enabled: () => (S.step === 'push1' || S.step === 'push2') && !page.reviewing,
      hint: '抓住这圈光，往天线里推',
      onStart(p) {
        grab = p ? { x: along(p), X: S.X } : null;
      },
      onDrag(p) {
        if (!p || !grab) return;
        S.X = clamp(grab.X + along(p) - grab.x, -F, X0);
        dirty = true;
        if (S.X <= -F + 1e-6 && !S.arrived) gathered();
      },
      onEnd() {
        grab = null;
      },
    };
    // ---- 2. The receiver goes to the point; it is past the rim. ----
    const feedDrag = {
      obj: m.feed,
      plane: 'xy',
      offset: 0,
      enabled: () => S.step === 'feed' && !page.reviewing,
      hint: () => (S.step === 'feed' ? '沿轴拖动高频头' : ''),
      onStart(p) {
        grab = p ? along(p) - S.fx : 0;
      },
      onDrag(p) {
        if (!p || grab === null || S.step !== 'feed') return;
        const was = S.fx,
          to = clamp(along(p) - grab, 0.2, 2.4);
        // The point takes hold of the horn: close to it, or carried past it, the horn stays there.
        if (Math.abs(to - F) < 0.07 || (was - F) * (to - F) < 0) return feedCaught();
        S.fx = to;
        const n = Math.floor(caught(to) * 12);
        if (n !== feedTick) {
          if (n > feedTick) sfx.ding(330 * 2 ** (n / 9), { gain: 0.035, decay: 0.18 });
          feedTick = n;
        }
        dirty = true;
      },
      onEnd() {
        grab = null;
        if (S.step !== 'feed') return;
        say('别的光都从旁边漏掉了。', '接着往外拖，往光聚的那一点拖。');
        dirty = true;
      },
    };
    let feedTick = 0;
    function feedCaught() {
      S.fx = F;
      grab = null;
      feedTick = 0;
      feedAt = arrivedAt = performance.now();
      S.step = 'slice';
      navigator.vibrate?.(30);
      sfx.clink({ freq: 700, gain: 0.07 });
      sfx.ding(1046.5, { gain: 0.05, decay: 1.2 });
      say('信号全收到！把这一点记作 F。', '为什么偏偏是这里？抓住蓝色的切面，往天线里推。');
      note('feed', '问题', '光聚到一点，它在碟口外面：高频头要伸出碟口。离碟底到底多远，等有了方程再算。');
      dirty = true;
    }
    // ---- 2b. The student pushes the cutting plane to the axis; the dish turns its section to the reader. ----
    // The hand is followed on the screen, since the dish turns under it.
    const screenX = (p) => m.board.localToWorld(p.clone()).project(camera).x;
    function sliceTo(k) {
      if (S.step !== 'slice') return;
      const was = S.cut;
      S.cut = clamp(k, 0, 1);
      if (Math.floor(S.cut * 8) > Math.floor(was * 8)) sfx.clink({ freq: 1500 + 500 * S.cut, gain: 0.02 });
      if (S.cut > 0.93) {
        S.cut = 1;
        grab = null;
        sliceAt = performance.now();
        S.step = 'push2';
        S.X = X0;
        S.arrived = false;
        navigator.vibrate?.(20);
        sfx.clink({ freq: 620, gain: 0.06 });
        say('近处这一半碟面剖掉了，光会一直往前走。', '再推一次光：后面那半折进 F 的时候，近处这半走到了哪里？');
      }
      dirty = true;
    }
    const sliceDrag = {
      obj: m.sliceGrip,
      plane: 'xy',
      offset: 0,
      enabled: () => S.step === 'slice' && !page.reviewing,
      hint: '抓住切面，往天线里推',
      onStart(p) {
        grab = p ? { x: screenX(p), k: S.cut } : null;
      },
      onDrag(p) {
        if (p && grab) sliceTo(grab.k + (screenX(p) - grab.x) / 0.32);
      },
      onEnd() {
        grab = null;
        if (S.step === 'slice' && S.cut > 0) say('切口是一条曲线。', '接着推，一直推到天线的轴上。');
      },
    };
    // ---- 3. The textbook's construction: m is the mirror at M. ----
    function defined() {
      S.step = 'defined';
      S.ox = -F;
      grab = null;
      sfx.ding(880, { gain: 0.066, decay: 1.2 });
      later(90, () => sfx.ding(1174.7, { gain: 0.05, decay: 1.2 }));
      say('曲线上每一点到 F、到 l 一样远。', '它叫抛物线，F 是焦点，l 是准线。方程呢？抓住 l 上的 y 轴，往右推。');
      note('mfmh', '抛物线的定义', '拖动点 H，始终有 |MF| = |MH|：点 M 在 FH 的垂直平分线 m 上；又 MH ⊥ l，MH 就是点 M 到直线 l 的距离。');
      note(
        'def',
        '抛物线的定义',
        '平面内与一个定点 F 和一条定直线 l（l 不经过点 F）的距离相等的点的轨迹叫做<b>抛物线</b>。点 F 叫做抛物线的<b>焦点</b>，直线 l 叫做抛物线的<b>准线</b>。',
      );
    }
    function startAxes() {
      S.step = 'axes';
      axesAt = performance.now();
      say('x 轴取天线的轴，交 l 于 K，KF 长 p。', '把 y 轴往右推，推到哪里，方程多出的那一项才没有？');
      note('kp', '标准方程', '取经过点 F 且垂直于直线 l 的直线为 x 轴，垂足为 K。设 |KF| = p（p > 0）。');
      note('atK', '标准方程', `原点放在 K：${boardRoot('(x − p)² + y²')} = |x|，两边平方并化简，得 y² = 2px − p²，多出一项。`);
      dirty = true;
    }
    let stopped = false;
    const hDrag = {
      obj: m.H,
      plane: 'xy',
      offset: 0,
      enabled: () => (S.step === 'found' || S.step === 'trace') && !page.reviewing,
      hint: '沿 l 拖动 H',
      onStart(p) {
        grab = p ? p.y - S.y : 0;
        if (S.step === 'found') {
          S.step = 'trace';
          say('射向 H 的光，被 m 折到了哪里？', 'm 是 FH 的垂直平分线。上下都拖到头，把 M 走过的线画完。');
          dirty = true;
        }
      },
      onDrag(p) {
        if (!p || S.step !== 'trace') return;
        S.y = clamp(p.y - grab, -RIM, RIM);
        S.traced = true;
        const n = Math.floor((Math.max(S.hi, S.y) - Math.min(S.lo, S.y)) * 4);
        if (n > Math.floor((S.hi - S.lo) * 4)) sfx.ding(392 * 2 ** (n / 14), { gain: 0.03, decay: 0.16 });
        S.hi = Math.max(S.hi, S.y);
        S.lo = Math.min(S.lo, S.y);
        // At either lip of the bowl the carriage comes to a stop.
        if (Math.abs(S.y) > RIM - 0.1) {
          const end = Math.sign(S.y) * RIM;
          if (S.y !== end || !stopped) {
            navigator.vibrate?.(15);
            sfx.clink({ freq: 760, gain: 0.05 });
          }
          stopped = true;
          S.y = end;
          note(
            'mirror',
            '为什么聚到一点',
            'm 上别的点 N 都有 |NF| = |NH|，而 NH 比 N 到 l 的距离长，所以 N 都在曲线外侧，m 在 M 处与曲线相切。碟面在 M 处就像沿 m 放的小镜子，F 和 H 关于 m 对称，射向 H 的光就折向 F。',
          );
          if (end > 0) S.hi = RIM;
          else S.lo = -RIM;
        } else stopped = false;
        if (S.hi >= RIM && S.lo <= -RIM) defined();
        dirty = true;
      },
      onEnd() {
        grab = null;
        if (S.step !== 'trace') return;
        const left = [S.hi < RIM && '上面', S.lo > -RIM && '下面'].filter(Boolean).join('、');
        say('m 像一面小镜子，把光折进了 F。', `碟面在 M 处正好贴着 m。${left}还没画到头，接着拖。`);
      },
    };
    // ---- 4. Axes: the origin where the equation is simplest. ----
    let axisTick = 0;
    const originDrag = {
      obj: origin,
      plane: 'xy',
      offset: 0.08,
      enabled: () => (S.step === 'defined' || S.step === 'axes') && !page.reviewing,
      hint: '抓住 y 轴，左右推',
      onStart(p) {
        grab = p ? p.x - S.ox : 0;
        if (S.step === 'defined') startAxes();
      },
      onDrag(p) {
        if (!p || grab === null || S.step !== 'axes') return;
        const was = S.ox;
        S.ox = clamp(p.x - grab, -2.2, 2.6);
        if (Math.abs(S.ox) < 0.08 || was * S.ox < 0) return originCaught();
        const n = Math.floor(Math.abs(S.ox) * 5);
        if (n !== axisTick) {
          if (n < axisTick) sfx.ding(784 / 2 ** (n / 6), { gain: 0.035, decay: 0.18 });
          axisTick = n;
        }
        dirty = true;
      },
      onEnd() {
        grab = null;
        if (S.step !== 'axes') return;
        if (Math.abs(S.ox + F) < 0.12) S.ox = -F;
        say(`多出的一项还有 ${((2 * Math.abs(S.ox)) / P).toFixed(2)}p²。`, '接着往右推，让它变成 0。');
        dirty = true;
      },
    };
    function originCaught() {
      S.ox = 0;
      grab = null;
      S.axes = true;
      originAt = performance.now();
      navigator.vibrate?.(30);
      sfx.clink({ freq: 760, gain: 0.07 });
      sfx.ding(988, { gain: 0.05, decay: 1.2 });
      say('原点在 KF 的中点：y² = 2px。', '中点也在曲线上。这面天线的 p 是多少？点碟口上的 A。');
      note('axes', '标准方程', `原点与线段 KF 的中点重合，它也在抛物线上，多出的那一项就没有了。焦点 F(${half}, 0)，准线 l：x = −${half}。`);
      note(
        'eq',
        '标准方程',
        `设 M(x, y) 是抛物线上任意一点，点 M 到准线 l 的距离为 d。由 |MF| = d，得 ${nb(boardRoot(`(x − ${half})² + y²`))} = |x + ${half}|，两边平方并化简，得 <b>y² = 2px（p > 0）</b>，这就是抛物线的<b>标准方程</b>。`,
      );
      S.step = 'example';
      dirty = true;
    }
    // ---- 5. The example: A(1, 2.4) gives p = 2.88 and the focus 1.44. ----
    function example() {
      if (S.step !== 'example' || page.reviewing) return;
      S.showA = true;
      exAt = performance.now();
      sfx.ding(880, { gain: 0.06, decay: 1 });
      say('口径的一半是 2.4，深是 1：A(1, 2.4)。', '代入 y² = 2px，算算 p 是多少，焦点在哪里。算好了，点高频头对一对。');
      note('both', '标准方程', '抛物线上任意一点的坐标都是这个方程的解；以这个方程的解为坐标的点，也都在抛物线上。');
      S.step = 'solve';
      dirty = true;
    }
    function solved() {
      if (S.step !== 'solve' || page.reviewing) return;
      exAt = performance.now();
      sfx.ding(880, { gain: 0.06, decay: 1.2 });
      say('2.4² = 2p × 1，焦点 (1.44, 0)。', 'p = 2.88，正是高频头那一点。天线换个朝向呢？抓住碟沿，绕 O 转。');
      note(
        'example',
        '卫星天线',
        '顶点为原点，焦点在 x 轴上，设 y² = 2px（p > 0）。点 A 的坐标是 (1, 2.4)，代入得 2.4² = 2p × 1，即 p = 2.88。所以标准方程是 <b>y² = 5.76x</b>，焦点坐标是 <b>(1.44, 0)</b>。',
      );
      S.step = 'solved';
      dirty = true;
    }
    const fTap = { obj: m.feedTap, release: true, onTap: solved, enabled: () => S.step === 'solve' && !page.reviewing, hint: '点高频头，对一对' };
    const aTap = { obj: m.A, release: true, onTap: example, enabled: () => S.step === 'example' && !page.reviewing, hint: '点 A' };
    // ---- 6. Four forms: turn the dish on its shaft. ----
    let a0 = null,
      stop = 0;
    const turnDrag = {
      obj: m.dishGrip,
      plane: 'xy',
      offset: 0,
      enabled: () => (S.step === 'solved' || S.step === 'forms') && !page.reviewing,
      hint: '抓住碟沿，绕 O 转',
      onStart(p) {
        if (S.step === 'solved') {
          S.step = 'forms';
          turnAt = performance.now();
          say('坐标轴不动，天线朝天、朝西、朝地，方程变成什么样？');
          note('form0', '标准方程的四种形式', FORMS[0].row);
          dirty = true;
        }
        a0 = p && Math.hypot(p.x, p.y) > 0.4 ? Math.atan2(p.y, p.x) - S.rot : null;
      },
      onDrag(p) {
        if (!p || S.step !== 'forms' || Math.hypot(p.x, p.y) < 0.4) return;
        const a = Math.atan2(p.y, p.x);
        if (a0 === null) a0 = a - S.rot;
        let r = a - a0;
        while (r - S.rot > PI) r -= 2 * PI;
        while (r - S.rot < -PI) r += 2 * PI;
        const q = Math.round(r / (PI / 2)),
          near = (q * PI) / 2;
        // Every quarter turn is a stop: the dish drops into it and its equation is there at once.
        if (Math.abs(r - near) < 0.13) {
          S.rot = near;
          if (q !== stop) {
            stop = q;
            navigator.vibrate?.(20);
            sfx.clink({ freq: 620, gain: 0.07 });
            const k = formIndex();
            if (k === 0 && S.forms.length === 4) return finish();
            if (!S.forms.includes(k)) formFound(k);
            else again(k);
          }
        } else {
          S.rot = r;
          // Between two stops the last equation no longer holds.
          if (stop !== null) say('坐标轴不动，天线转过去。', S.forms.length === 4 ? '把天线转回朝东，收信号。' : '转到开口正对一条坐标轴，看方程变成什么样。');
          stop = null;
        }
        dirty = true;
      },
      onEnd() {
        a0 = null;
        if (S.step !== 'forms') return;
        S.rot = (Math.round(S.rot / (PI / 2)) * PI) / 2;
        const k = formIndex();
        if (stop === Math.round(S.rot / (PI / 2))) return void (dirty = true);
        stop = Math.round(S.rot / (PI / 2));
        sfx.clink({ freq: 620, gain: 0.04 });
        if (k === 0 && S.forms.length === 4) return finish();
        if (!S.forms.includes(k)) formFound(k);
        else again(k);
        dirty = true;
      },
    };
    const formLine = (k) =>
      ['朝东：焦点在 x 轴正半轴上，y² = 2px。', '朝天：焦点在 y 轴正半轴上，x² = 2py。', '朝西：焦点在 x 轴负半轴上，y² = −2px。', '朝地：焦点在 y 轴负半轴上，x² = −2py。'][k];
    const again = (k) => say(formLine(k), S.forms.length === 4 ? '四个朝向都有了，把天线转回朝东，收信号。' : '接着转，换个朝向。');
    function formFound(k) {
      formAt = performance.now();
      S.forms.push(k);
      sfx.ding([0, 784, 880, 988][k], { gain: 0.06, decay: 1 });
      note('form' + k, '标准方程的四种形式', FORMS[k].row);
      if (k === 1)
        note(
          'quad',
          '标准方程的四种形式',
          `二次函数 y = ax²（a ≠ 0）就是 ${nb(`x² = ${fr('1', 'a')}y`)}：2p = ${fr('1', '|a|')}，它的图象是抛物线，a > 0 时开口朝天，a < 0 时朝地；焦点 ${nb(`(0, ${fr('1', '4a')})`)}，${nb(`准线 y = −${fr('1', '4a')}。`)}`,
        );
      if (S.forms.length === 4) {
        say('焦点换了位置，方程换个样子。', '抛物线没变。四个朝向都有了，把天线转回朝东，收信号。');
        return;
      }
      say(formLine(k), k === 1 ? '眼熟吗？二次函数 y = ax²（a > 0）的图象就是这样的抛物线。接着转。' : '接着转。');
    }
    function finish() {
      S.rot = 0;
      a0 = null;
      S.step = 'answered';
      arrivedAt = performance.now();
      turnAt = performance.now();
      page.finish(answer);
      say('答：装在焦点上，离碟底 1.44 m。', '天线的轴截面是抛物线 y² = 5.76x，沿着轴射来的信号全聚到焦点 (1.44, 0)。');
      dirty = true;
    }

    const api = draggable(m.board, [pushDrag, feedDrag, sliceDrag, hDrag, originDrag, turnDrag], { taps: [aTap, fTap] });
    const focus = { push1: m.sheetGrip, push2: m.sheetGrip, feed: m.feed, slice: m.sliceGrip, found: m.H, trace: m.H, defined: origin, axes: origin, example: m.A, solve: m.feedTap, solved: m.dishGrip, forms: m.dishGrip };
    const cue = mathActionCue(camera, api, api, () => (page.reviewing ? null : focus[S.step] || null));

    const qa = page.qa,
      add = page.test,
      check = page.check;
    const V = (x, y) => new T.Vector3(x, y, 0);
    function drag(d, pts) {
      check(d.enabled(), '这一步还不能拖');
      d.onStart(V(...pts[0]));
      for (const q of pts.slice(1)) d.onDrag(V(...q));
      d.onEnd(true);
    }
    const line = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    add('开场先问问题', () => check(S.step === 'push1' && page.rowCount() === 1, '开场不对'));
    add(
      '推光幕：光聚到一点',
      () => {
        drag(pushDrag, line([X0, 0], [-F - 0.3, 0]));
        check(S.arrived && records.has('gather'), '光没有聚到一点');
      },
      2.2,
    );
    add('高频头先拖一段：没收全', () => {
      drag(feedDrag, line([FEED0, 0], [1.2, 0]));
      check(S.step === 'feed' && S.fx < F && caught(S.fx) < 0.6, '还没到就算收全了');
    });
    add(
      '高频头拖到光聚的点',
      () => {
        drag(feedDrag, line([1.2, 0], [2.3, 0], 6));
        check(S.fx === F && records.has('feed'), '高频头没有到焦点');
      },
      3,
    );
    add('推切面：先切一半会停住', () => {
      sliceTo(0.5);
      sliceDrag.onEnd();
      check(S.step === 'slice' && S.cut === 0.5, '切到一半没有停住');
    });
    add('推切面：剖到轴上', () => {
      sliceTo(0.95);
      check(S.step === 'push2' && S.cut === 1, '没有剖开');
    }, 1);
    add(
      '再推光幕：直走的光同时到 l',
      () => {
        drag(pushDrag, line([X0, 0], [-F - 0.3, 0]));
        check(S.showL && records.has('equal'), '没有找到 l');
      },
      3.8,
    );
    add('拖 H 往上', () => {
      drag(hDrag, line([-F, 1.5], [-F, 2.5]));
      check(S.step === 'trace', '不该这么早结束');
    });
    add(
      '拖 H 过轴到下面',
      () => {
        drag(hDrag, line([-F, 2.5], [-F, -2.5], 60));
        check(records.has('def'), '没有出定义');
      },
      3.8,
    );
    add('y 轴先推一段', () => {
      check(S.ox === -F, 'y 轴没有立在 K 上');
      drag(originDrag, line([-F, 0], [-0.6, 0]));
      check(!S.axes && records.has('atK'), '没推到就算完了');
    });
    add(
      'y 轴推到 KF 中点卡住',
      () => {
        drag(originDrag, line([-0.6, 0], [0.5, 0], 5));
        check(S.axes && records.has('eq'), '没有写出标准方程');
      },
      3.4,
    );
    add('点 A：只给坐标', () => {
      check(aTap.enabled(), '还不能点 A');
      aTap.onTap();
      check(S.step === 'solve' && !records.has('example'), '点 A 就把答案说完了');
    });
    add('点高频头：对答案', () => {
      check(fTap.enabled(), '还不能点高频头');
      fTap.onTap();
      check(records.has('example'), '没有算出焦点');
    });
    add(
      '转天线：四种形式',
      () => {
        const turn = (b0, b1) =>
          drag(
            turnDrag,
            Array.from({ length: 9 }, (_, i) => {
              const a = b0 + ((b1 - b0) * i) / 8;
              return [1.6 * Math.cos(a), 1.6 * Math.sin(a)];
            }),
          );
        turn(0, PI / 2);
        check(records.has('form1') && records.has('quad'), '朝天没有写出 x² = 2py');
        turn(PI / 2, PI);
        turn(PI, 1.5 * PI);
        check(S.forms.length === 4 && S.step === 'forms', '四种形式没有都找到，或者自己往下走了');
        turn(1.5 * PI, 2 * PI);
      },
      5.4,
    );
    add('答句', () => check(page.done && records.has('answer') && S.rot === 0, '没有答完'));
    add('回看与重来', () => {
      ui.controls.querySelector('.ac-board .ac-row:nth-of-type(3)')?.click();
      check(page.reviewing, '点板书没有回到那一刻');
      page.reset();
      check(S.step === 'push1' && page.rowCount() === 1, '重来没有清空');
    });
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.95,
      size: { w: 0.26, d: 0.18, h: 0.21 },
      view: { elev: 12, azim: 0, lookY: 0.5, frameMargin: 1.06, portraitBottomInset: 50 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
          evening = dusk(stage);
          stage.leash = 0.16; // a missed grab turns the view a little, never away from the page
          eveningAt = performance.now();
        }
        leaveMath = mathOwn(group);
        page.mount(u);
        later(700, () => {
          if (!stage?.viewChanged) aim(dir);
        });
      },
      update() {
        if (!ui) return;
        envTick();
        const now = performance.now();
        // Dusk falls as the page opens, and lifts while it goes back into the book.
        if (!leaving && window.__lb?.live?.active?.closing) leaving = now;
        evening?.set(T.MathUtils.smoothstep((now - eveningAt) / 1400, 0, 1) * (leaving ? 1 - T.MathUtils.smoothstep((now - leaving) / 700, 0, 1) : 1));
        m.tick(now / 1000);
        const moving =
          now - arrivedAt < 1700 || now - feedAt < 1000 || now - lAt < 1500 || now - axesAt < 800 || now - originAt < 1100 || now - exAt < 1300 || now - formAt < 700 || now - sliceAt < 900 || now - turnAt < 700;
        if (dirty || moving) {
          draw(now);
          dirty = gliding;
        }
        cue.update(S.step + S.forms.length);
        page.update();
      },
      dispose() {
        leaveMath?.();
        page.dispose();
        if (stage) stage.calm = wasCalm;
        evening?.dispose();
        if (stage) stage.leash = 0;
        cue.dispose();
        api.dispose();
        m.dispose();
      },
      debug: {
        S,
        qa,
        parts: () => ({ inst: m.inst, m }),
        setX(X) {
          S.X = X;
          dirty = true;
        },
      },
    };
  },
};
