// 高中地理 必修第一册 第六章第二节 地质灾害 · 滑坡（课本第 108 页，图 6.12 滑坡）。
//
// 一个问题：同样下了很久的雨，为什么这面坡滑了，旁边那面坡却好好的？
// 两面坡并排、前面切开：坡体里一道弧形的滑动面，上面是可能滑下来的坡体。学生亲手做的：
//   1. 给每面坡定条件：岩体完整还是破碎；坡陡还是坡缓；坡脚完好、被河流冲刷、还是切坡修了路（点坡上的按钮换）。
//   2. 下一场连续的雨（地下水涨起来），或者来一次地震：剖面上三支箭头——重力（竖直向下）、它沿滑动面向下分出来的下滑力、顶着它的抗滑力——跟着变；
//      下滑力超过抗滑力，坡体沿滑动面整体下滑，
//      盖住坡脚的路，或者冲进河里把河道堵上。
//   3. 并排比：两面坡只差一个条件，一面滑了、一面没滑；每一次的条件和结果记进侧栏的表。
// 教学示意：重力、下滑力、抗滑力是相对值，各项大小是示意（见 kit/slide.js）；坡体、房屋、树的大小和滑动的距离不成比例。
import * as THREE from 'three';
import { seg, buttons, table } from './kit/ui.js';
import { airLabel, faceLabel, noteBadge } from './kit/labels.js';
import { rockTextures } from './kit/strata.js';
import { cloudBank } from './kit/cloudbank.js';
import { small, smallPick, cloudAside } from './kit/smallpick.js';
import { h } from '../ui/Panel.js';
import { ROCKS, TOES, SLOPES, EDGE, weight, pull, drive, resist, safety, slides } from './kit/slide.js';
import { makeToeCut } from './kit/toecut.js';

const W = 0.188, GAP = 0.016, ZB = -0.065, ZF = 0.065, VMAX = 0.112, PXM = 3000;
const YR = 0.03, YBED = 0.019, YW = 0.0235;          // 路面（坡脚的平地）、河床、河水面
const UH = 0.04, UT = 0.122;          // 滑坡体的后缘、前缘
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** 一面坡的形状：坡陡还是坡缓、坡脚什么样；滑动面是过后缘、前缘、中间往坡里凹进去一点的一段圆弧 */
const geomOf = (slope, toe) => {
  const YP = slope === 'steep' ? 0.1 : 0.074, slope0 = (u) => (u < 0.03 ? YP : YP - (YP - YR) * Math.min(1, (u - 0.03) / 0.095));
  const far = (u) => (u < 0.172 ? YBED : YBED + (0.028 - YBED) * sm(0.172, 0.178, u));
  const surf = (u) => {
    if (toe === 'road') return u < 0.106 ? slope0(u) : u < 0.108 ? slope0(0.106) + (YR - slope0(0.106)) * (u - 0.106) / 0.002 : u < 0.141 ? YR : u < 0.147 ? YR + (YBED - YR) * (u - 0.141) / 0.006 : far(u);          // 切坡修路：坡脚挖掉一块，留下一道陡坎
    if (toe === 'river') return u < 0.118 ? slope0(u) : u < 0.124 ? slope0(0.118) + (YBED - slope0(0.118)) * (u - 0.118) / 0.006 : far(u);          // 河流冲刷：河岸掏到了坡脚
    return u < 0.125 ? slope0(u) : u < 0.141 ? YR : u < 0.147 ? YR + (YBED - YR) * (u - 0.141) / 0.006 : far(u);
  };
  const H = [UH, slope0(UH)], T = [UT, slope0(UT)], l = Math.hypot(T[0] - H[0], T[1] - H[1]), d = [(T[0] - H[0]) / l, (T[1] - H[1]) / l], M = [(H[0] + T[0]) / 2 + 0.015 * d[1], (H[1] + T[1]) / 2 - 0.015 * d[0]];
  const D = 2 * (H[0] * (T[1] - M[1]) + T[0] * (M[1] - H[1]) + M[0] * (H[1] - T[1])), q = (p) => p[0] * p[0] + p[1] * p[1];
  const cx = (q(H) * (T[1] - M[1]) + q(T) * (M[1] - H[1]) + q(M) * (H[1] - T[1])) / D, cy = (q(H) * (M[0] - T[0]) + q(T) * (H[0] - M[0]) + q(M) * (T[0] - H[0])) / D, r = Math.hypot(H[0] - cx, H[1] - cy);
  const arcY = (u) => cy - Math.sqrt(Math.max(0, r * r - (u - cx) ** 2));
  let uE = UH + 0.002; while (uE < UT && surf(uE + 0.0005) - arcY(uE + 0.0005) > 0.0005) uE += 0.0005;
  const sign = Math.sign((UH - cx) * (slope0(UT) - cy) - (slope0(UH) - cy) * (UT - cx));          // 往哪边转是往下滑
  return { YP, slope0, surf, arcY, cx, cy, d, mid: [(H[0] + T[0]) / 2, (H[1] + T[1]) / 2], uE, sign };
};
const ASK = ['先猜一下（可以不猜）：连续下很久的雨以后，一开始的这两面坡——', ['都会滑', '右边的滑、左边的不滑', '都不滑']];
const forces = (st, quake) => { const c = { ...st, quake }, D = drive(c), R = resist(c); return { G: weight(c), D, R, k: R / D }; };          // 一面坡现在的重力、下滑力、抗滑力、稳定系数
const before = (st) => { const c = st.cmp; return c && (c.a || forces(c.keepW ? c.old : { ...c.old, w: st.w }, false)); };          // 变化前的力：比下雨时用下雨前的水；比别的条件时两边用同样多的水，只差换掉的那一样
const FK = 0.00019;          // 箭头：1 个单位的力画多长
const RED = 0xd8342c, BLUE = 0x2f6fb0, INK = 0x231a14;
// 四种原因：课本说的“河流冲刷、地下水活动、地震及人类活动等”。[名字, 坡上的按钮, 开始时说的话, 对照表里怎么写, 滑下来以后说的话]
const CAUSES = {
  river: ['河流冲刷', '河水冲刷坡脚', '<b>河水一直冲着岸边</b>：先掏掉坡脚前面的路，这时抗滑力还没变；掏到坡脚，支撑一点点变小，<b>抗滑力</b>那支蓝箭头跟着变短。', '坡脚被掏掉，支撑变小', '河水掏掉了坡脚，支撑变小，<b>抗滑力</b>跟着变小'],
  water: ['地下水活动', '雨水渗下去，地下水上涨', '雨水渗进坡里，<b>地下水涨起来</b>（滑动面上那条蓝带）：坡体变重，下滑力变大；滑动面被泡软，抗滑力变小。', '坡体变重、滑动面泡软：下滑力变大，抗滑力变小', '地下水让坡体变重、滑动面变软，<b>两个力都变了</b>'],
  quake: ['地震', '来一次地震', '<b>地震了</b>：晃动在重力之外又给坡体添了一股力，看<b>下滑力</b>那支红箭头一下子变长。', '晃动添了一股力，下滑力变大', '地震的晃动给坡体添了一股力，<b>下滑力</b>变大'],
  road: ['人类活动', '挖坡脚修路', '要把路修宽，<b>挖机一口一口挖坡脚</b>。坡脚的支撑越来越少，看<b>抗滑力</b>那支蓝箭头变短。', '坡脚被挖掉，支撑变小', '坡脚被挖掉了，支撑变小，<b>抗滑力</b>跟着变小（挖坡脚只是人类活动的一种）'],
};
const START_C = '两面一样的坡，岩体<b>非常破碎</b>，本来就快撑不住了，再来一种原因就会滑。左边的不去动它，右边让一种原因起作用。先点<b>河水冲刷坡脚</b>，看它怎么一步步滑下来。';
const TOE_NAME = { none: '完好', river: '河流冲刷', road: '切坡修路' };
const START = '换两面<b>结实一些</b>的坡：左边岩体完整，右边岩体破碎。单独一种原因往往推不动它们，要看哪些条件<b>凑在一起</b>才会滑。先<b>下一场连续的雨</b>看看。';

export default {
  id: 'landslide',
  fig: '图6.12',
  title: '滑坡',
  flow: 'explore',
  ask: '好好的山坡，为什么会突然滑下来？同样下了很久的雨，为什么有的坡滑了，旁边的坡却好好的？',
  need: '先看河流冲刷、地下水活动、地震、人类活动这四种原因，各自怎么让坡滑下来；再给两面坡定条件（岩体、坡度、坡脚），下一场连续的雨，或者来一次地震；看重力分出来的下滑力和抗滑力谁大，哪面坡滑、哪面不滑',
  conclusion: {
    page: 112,
    quote: '滑坡是山地斜坡上的岩体或土体，因河流冲刷、地下水活动、地震及人类活动等原因，在重力作用下，沿一定的滑动面整体下滑的现象。岩体比较破碎、地势起伏较大的山地丘陵区以及工程建设频繁的地区，滑坡多发。……滑坡的危害主要表现为破坏或掩埋农田、道路和建筑物（图6.12），堵塞河道。',
    why: '滑坡是重力拉下来的。坡体稳不稳，看滑动面上两个力谁大：重力沿滑动面向下的分力（下滑力），和滑动面上的摩擦、岩土的黏结加上坡脚的支撑（抗滑力，指最多能顶住多少；没滑的时候，实际顶着的和下滑力一样大）。同样重的坡体，坡越陡，重力分到滑动面方向的那一份越大；岩体破碎，抗滑力本来就小；河流冲刷坡脚、切坡修路（人类活动），把坡脚的支撑拿掉了；雨水渗进去，地下水让坡体变重、滑动面变滑；地震再添一股晃动的力。坡本来就快撑不住的，一种原因就能让它滑；结实一些的坡，单独一样不一定滑，几样凑在一起，下滑力超过抗滑力，坡体就沿滑动面整体滑下来。',
    src: '课本第 108 页 · 第六章 第二节 地质灾害',
  },

  /** pair：“滑坡和泥石流”那一页借用左边这面坡，值是它一开始的条件；右边的不建，云、雨、影子不显示 */
  create({ tag, pair = null }) {
    const group = new THREE.Group(), block = new THREE.Group(), sky = new THREE.Group(); group.add(block); block.add(sky); sky.visible = !pair;
    let mode = pair ? 'compare' : 'cause';          // cause 四种原因（左边不动，右边演）；compare 两面坡比一比
    const calm = () => ({ rock: 'broken', slope: 'steep', toe: 'none', hold: EDGE, cut: 1, w: 0, slid: false, th: 0, back: null });
    const init = () => (mode === 'cause' ? [calm(), calm()] : pair ? [{ ...pair, w: 0, slid: false, th: 0, back: null }, { ...pair, w: 0, slid: true, th: 1, back: null }] : [{ rock: 'intact', slope: 'steep', toe: 'none', w: 0, slid: false, th: 0, back: null }, { rock: 'broken', slope: 'steep', toe: 'none', w: 0, slid: false, th: 0, back: null }]);
    const S = { causes: {}, cause: null, u: init(), rain: false, rainK: 0, rained: false, quake: 0, said: {}, guess: null, changed: 0, seen: new Set() };
    let W_ = null;
    const NAMES = ['左边这面坡', '右边这面坡'];
    const X0 = [-(W + GAP / 2), GAP / 2];

    // ---- 共用的贴图、小东西 ----
    const cv = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
    const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
    const rnd = (s0) => { let s = s0; return () => ((s = s * 16807 % 2147483647) / 2147483647); };
    const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uy) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uy; };
    const fbm = (x, y) => (vnoise(x, y) * 0.5 + vnoise(x * 2.03 + 7.1, y * 2.03 + 3.3) * 0.25 + vnoise(x * 4.1 + 1.7, y * 4.1 + 9.2) * 0.125) / 0.875;
    const soil = (broken) => {          // 坡体（风化的岩土）的剖面：破碎的满是裂隙
      const c = cv(256, 256), g = c.getContext('2d'), r = rnd(broken ? 23 : 57); g.fillStyle = '#b89468'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${90 + r() * 70},${66 + r() * 50},${40 + r() * 40},${0.18 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 3.4, 0.8 + r() * 2, r() * 3, 0, 6.3); g.fill(); }
      g.strokeStyle = 'rgba(52,36,22,0.62)'; g.lineWidth = 1.3;
      for (let i = 0; i < (broken ? 150 : 14); i++) { let x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; g.lineTo(x, y); } g.stroke(); }
      return tex(c, 1 / 0.07);
    };
    const SOIL = { intact: soil(false), broken: soil(true) };
    const houseGeo = [new THREE.BoxGeometry(0.0072, 0.0046, 0.006).translate(0, 0.0023, 0), new THREE.ConeGeometry(0.0058, 0.003, 4).rotateY(Math.PI / 4).scale(1, 1, 0.86).translate(0, 0.0061, 0)];
    const treeGeo = new THREE.ConeGeometry(0.0026, 0.0078, 6).translate(0, 0.0039, 0);
    const house = (parent, x, y, z, yaw) => { const g = new THREE.Group(), a = new THREE.Mesh(houseGeo[0], new THREE.MeshLambertMaterial({ color: 0xf0e8d8 })), b = new THREE.Mesh(houseGeo[1], new THREE.MeshLambertMaterial({ color: 0x9a5e48 })); a.raycast = b.raycast = () => {}; a.userData.shared = b.userData.shared = true; g.add(a, b); g.position.set(x, y - 0.0002, z); g.rotation.y = yaw; parent.add(g); return g; };
    const trees = (parent, sites, seed) => { const m = new THREE.InstancedMesh(treeGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), sites.length), o = new THREE.Object3D(), c = new THREE.Color(), r = rnd(seed); sites.forEach(([x, y, z], i) => { o.position.set(x, y - 0.0003, z); o.scale.setScalar(0.75 + r() * 0.6); o.rotation.y = r() * 6.28; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(0x3f6e46).multiplyScalar(0.82 + r() * 0.36)); }); m.raycast = () => {}; m.frustumCulled = false; m.userData.shared = true; parent.add(m); return m; };
    const arrow = (color) => {          // 剖面上的一支箭头（力）
      const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0024).translate(0.5, 0, 0), mat), sh = new THREE.Shape(); sh.moveTo(0, 0.0046); sh.lineTo(0.0085, 0); sh.lineTo(0, -0.0046); sh.closePath();
      const head = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); shaft.raycast = head.raycast = () => {}; g.add(shaft, head); g.renderOrder = 9;
      g.set = (x, y, ang, len) => { g.position.set(x, y, ZF + 0.0028); g.rotation.z = ang; const l = Math.max(0.001, len - 0.0085); shaft.scale.x = l; head.position.x = l; return g; };
      return g;
    };
    const dashTex = (() => { const c = cv(32, 4), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 19, 4); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; })();
    const dashLine = () => {          // 一段虚线：从重力箭头的尖，垂直引到滑动面的方向上——重力在这个方向上分出来多少
      const map = dashTex.clone(); map.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0011).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: INK, map, alphaMap: map, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.raycast = () => {}; m.renderOrder = 9;
      m.set = (x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0); m.position.set(x0, y0, ZF + 0.0027); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); m.scale.x = Math.max(0.0001, len); map.repeat.x = len / 0.0034; return m; };
      return m;
    };
    const NZ = 14;
    const grid = (u0, u1, n, yOf) => { const P = [], Uv = [], I = []; for (let k = 0; k <= n; k++) for (let j = 0; j <= NZ; j++) { const u = u0 + (u1 - u0) * k / n, z = ZB + (ZF - ZB) * j / NZ; P.push(u, yOf(u, z), z); Uv.push(u / W, 1 - j / NZ); if (k < n && j < NZ) { const a = k * (NZ + 1) + j, b = a + NZ + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); geo.setIndex(I); geo.computeVertexNormals(); return geo; };
    const wall = (n, at) => { const P = [], Uv = [], I = []; for (let k = 0; k <= n; k++) { const [u, z, y, y0 = 0] = at(k / n); P.push(u, y0, z, u, y, z); Uv.push(u / W, y0 / VMAX, u / W, y / VMAX); if (k < n) { const a = k * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); geo.setIndex(I); geo.computeVertexNormals(); return geo; };

    // ---- 一面坡 ----
    // b 开头的三支浅色箭头：变化前的力
    const units = [0, 1].map((i) => { const g = new THREE.Group(); g.position.x = X0[i]; block.add(g); const U = { i, g, parts: new THREE.Group(), aG: arrow(INK), aD: arrow(RED), aR: arrow(BLUE), dash: dashLine(), bG: arrow(0xb3a99f), bD: arrow(0xf2aaa2), bR: arrow(0xa3c4e6) }; g.add(U.aG, U.dash, U.aD, U.aR, U.bG, U.bD, U.bR); return U; });
    const shook = (i) => S.quake > 0 && !(mode === 'cause' && i === 0), seedOf = (U) => (mode === 'cause' ? 0 : U.i);          // 四种原因：只有右边那面坡受影响；两面坡长得一样
    const LANDS = {};          // 画过的地面（只留画布，显卡上的贴图照旧随坡一起收掉）
    const live = (U) => !pair || U.i === 0;          // 借用时只有左边这面坡是真的
    const build = (U) => {
      if (!live(U)) return;
      const st = S.u[U.i], toe = st.toe, G = (U.G = geomOf(st.slope, toe)), { surf, arcY, uE } = G;
      U.g.remove(U.parts); U.parts.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); if (o.userData.ownTex) o.material.map?.dispose(); });
      const P = (U.parts = new THREE.Group()); U.g.add(P);
      const inMass = (u) => u > UH && u < uE, bump = (u, z) => 0.0046 * (fbm(u * 38 + seedOf(U) * 5, z * 38) - 0.5) * sm(0.118, 0.098, u), hgt = (u, z) => surf(u) + bump(u, z), gs = (u, z) => (inMass(u) ? arcY(u) : hgt(u, z));          // 坡面有一点起伏（坡脚那一段是平的）
      const add = (geo, mat, parent = P, own = false) => { const m = new THREE.Mesh(geo, mat); m.raycast = () => {}; m.userData.ownTex = own; parent.add(m); return m; };
      // 剖面（不动的部分）：基岩，河水，虚线的滑动面
      { const c = cv(Math.round(W * PXM), Math.round(VMAX * PXM)), g = c.getContext('2d'), PX = (u) => u * PXM, PY = (y) => (VMAX - y) * PXM, r = rnd(st.rock === 'broken' ? 11 : 29);
        g.fillStyle = g.createPattern(rockTextures('sandstone').map.image, 'repeat'); g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = 'rgba(96,84,70,0.22)'; g.fillRect(0, 0, c.width, c.height);
        g.strokeStyle = 'rgba(52,40,28,0.5)'; g.lineWidth = 1.4;
        for (let k = 0; k < 8; k++) { g.beginPath(); for (let px = 0; px <= c.width; px += 6) g.lineTo(px, PY(0.012 + k * 0.0125 + 0.012 * (px / c.width)) + Math.sin(px * 0.03 + k) * 1.5); g.stroke(); }          // 层面
        if (st.rock === 'broken') { g.strokeStyle = 'rgba(40,28,18,0.6)'; g.lineWidth = 1.2; for (let k = 0; k < (st.hold ? 460 : 230); k++) { let x = r() * c.width, y = r() * c.height; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 3; q++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } }          // 破碎的岩体：满是裂隙
        g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2.4; g.setLineDash([9, 7]); g.beginPath(); for (let u = UH; u <= uE + 1e-6; u += 0.002) g.lineTo(PX(u), PY(arcY(u)) + 1.5); g.stroke(); g.setLineDash([]);
        U.faceTex = tex(c); }
      const fm = new THREE.MeshStandardMaterial({ map: U.faceTex, roughness: 0.95, emissive: 0xffffff, emissiveMap: U.faceTex, emissiveIntensity: 0.13, side: THREE.DoubleSide });
      add(wall(188, (t) => [W * t, ZF, gs(W * t, ZF)]), fm, P, true); add(wall(188, (t) => [W * t, ZB, gs(W * t, ZB)]), fm);
      add(wall(14, (t) => [0.00001, ZB + (ZF - ZB) * t, hgt(0, ZB + (ZF - ZB) * t)]), fm); add(wall(2, (t) => [W - 0.00001, ZB + (ZF - ZB) * t, surf(W)]), fm);
      { const m = add(new THREE.PlaneGeometry(W, ZF - ZB), new THREE.MeshBasicMaterial({ color: 0x4a3226, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(W / 2, 0.0004, 0); }
      // 地面：草坡、露出来的滑动面、路、河床、对岸的田（明暗先算好画进贴图）
      // 两张一起画：露出滑动面的（滑坡体那一段光秃秃的岩土）、没滑时的草坡；同样的坡只画一次，换来换去不重画
      const paint = () => {
        const w = 376, hh = 260, cs = [cv(w, hh), cv(w, hh)], ims = cs.map((c) => c.getContext('2d').createImageData(w, hh)), road = toe === 'river' ? [9, 9] : toe === 'road' ? [0.1085, 0.141] : [0.125, 0.141], riv = toe === 'river' ? [0.123, 0.174] : [0.146, 0.174];
        for (let j = 0; j < hh; j++) for (let k = 0; k < w; k++) {
          const u = W * (k + 0.5) / w, z = ZB + (ZF - ZB) * (j + 0.5) / hh, n = fbm(u * 150 + seedOf(U) * 9, z * 150), n2 = fbm(u * 40, z * 40 + 3), e = 0.0012, gx = (hgt(u + e, z) - hgt(u - e, z)) / (2 * e), gz = (hgt(u, z + e) - hgt(u, z - e)) / (2 * e), shade = clamp(0.74 + 0.34 * (0.45 * gx + 0.8 - 0.4 * gz) / Math.hypot(gx, 1, gz) + 0.1 * (n - 0.5), 0.62, 1.14);          // 光从左前上方来
          let r, gg, b;
          if (u > road[0] && u < road[1]) { r = 148; gg = 148; b = 152; if (Math.abs(u - (road[0] + road[1]) / 2) < 0.0005 && Math.floor((z - ZB) / 0.006) % 2 === 0) { r = gg = b = 236; } }
          else if (u > riv[0] && u < riv[1]) { r = 178; gg = 166; b = 132; }
          else if (u >= riv[1]) { const f = Math.floor((z - ZB) / 0.011 + hash2(Math.floor(u / 0.02), 3)) % 3; [r, gg, b] = [[176, 196, 124], [202, 200, 132], [150, 182, 110]][(f + 3) % 3]; }
          else { r = 92 + 46 * n2; gg = 136 + 30 * n2; b = 74 + 18 * n2; if (u < 0.03) { r += 14; gg += 8; } if (u > 0.056 && u < 0.094 && Math.abs(z) < 0.036 + 0.004 * Math.sin(u * 300)) { const band = Math.floor(u / 0.0042) % 2; r = band ? 186 : 160; gg = band ? 190 : 176; b = band ? 122 : 104; } }          // 房子周围一层层的梯田
          const q = (j * w + k) * 4, put = (d) => { d[q] = r * shade; d[q + 1] = gg * shade; d[q + 2] = b * shade; d[q + 3] = 255; };
          put(ims[1].data); if (inMass(u)) { const s2 = 0.85 + 0.3 * fbm(u * 60, z * 260); r = 168 * s2; gg = 128 * s2; b = 88 * s2; } put(ims[0].data);
        }
        return cs.map((c, k) => { c.getContext('2d').putImageData(ims[k], 0, 0); return c; });
      };
      const pk = `${st.slope}|${toe}|${seedOf(U)}`, [bare, grass] = (LANDS[pk] ||= paint()).map((c) => tex(c));
      add(grid(0, W, 188, gs), new THREE.MeshBasicMaterial({ map: bare, side: THREE.DoubleSide }), P, true);
      { const [a, b] = toe === 'river' ? [0.1215, 0.175] : [0.1445, 0.175]; U.water = add(new THREE.PlaneGeometry(b - a, ZF - ZB), new THREE.MeshLambertMaterial({ color: 0x6aa6cf, transparent: true, opacity: 0.86 })); U.water.rotation.x = -Math.PI / 2; U.water.position.set((a + b) / 2, YW, 0); }
      // 会滑下来的坡体：绕着滑动面那段圆弧的圆心转
      const mass = (U.mass = new THREE.Group()), inner = new THREE.Group(); mass.position.set(G.cx, G.cy, 0); inner.position.set(-G.cx, -G.cy, 0); mass.add(inner); P.add(mass);
      add(grid(UH, uE, 60, hgt), new THREE.MeshBasicMaterial({ map: (U.skin = grass), side: THREE.DoubleSide }), inner, true);
      U.lensMat = new THREE.MeshStandardMaterial({ map: SOIL[st.rock], roughness: 0.95, emissive: 0xffffff, emissiveMap: SOIL[st.rock], emissiveIntensity: 0.12, side: THREE.DoubleSide });
      for (const z of [ZF, ZB]) { const sh = new THREE.Shape(); for (let k = 0; k <= 60; k++) { const u = UH + (uE - UH) * k / 60; k ? sh.lineTo(u, hgt(u, z)) : sh.moveTo(u, hgt(u, z)); } for (let k = 60; k >= 0; k--) { const u = UH + (uE - UH) * k / 60; sh.lineTo(u, arcY(u)); } sh.closePath(); add(new THREE.ShapeGeometry(sh), U.lensMat, inner).position.z = z; }
      if (toe === 'road') { const hg = surf(0.1059) - arcY(uE); if (hg > 0.001) { const m = add(new THREE.PlaneGeometry(ZF - ZB, hg), U.lensMat, inner); m.rotation.y = Math.PI / 2; m.position.set(uE, arcY(uE) + hg / 2, 0); } }          // 切坡留下的陡坎：坡体的前缘露在外面
      // 地下水：贴着滑动面的一条蓝带，雨下得越久越厚
      { const n = 40, P2 = new Float32Array((n + 1) * 6), I = []; for (let k = 0; k < n; k++) { const a = k * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P2, 3)); geo.setIndex(I);
        U.gw = add(geo, new THREE.MeshBasicMaterial({ color: 0x3f93dc, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }), inner); U.gw.position.z = ZF + 0.0016; U.gw.renderOrder = 5; U.gw.frustumCulled = false;
        U.setGw = (w) => { for (let k = 0; k <= n; k++) { const u = UH + 0.003 + (uE - UH - 0.004) * k / n, y0 = arcY(u), top = y0 + Math.min(0.0095 * w, (hgt(u, ZF) - y0) * 0.9 * w); P2.set([u, y0, 0, u, top, 0], k * 6); } geo.attributes.position.needsUpdate = true; U.gw.visible = w > 0.03; }; }
      // 滑下来的土石：坡体前缘滑到哪里，就从哪里往外堆（坡体的底一直在滑动面那段圆弧上，圆弧和地面之间的空当由土石填满）
      { const n = 30, lump = (u, z) => 0.82 + 0.36 * fbm(u * 60 + 3, z * 45), topG = grid(0, 1, n, () => 0), fr = [ZF, ZB].map((z) => wall(n, (t) => [t, z, 0, 0])), cutM = new THREE.MeshLambertMaterial({ color: 0xa98764, side: THREE.DoubleSide }), cliff = Math.max(0, hgt(uE - 0.0004, 0) - arcY(uE));
        U.dep = [add(topG, new THREE.MeshLambertMaterial({ color: 0xb69470, side: THREE.DoubleSide })), add(fr[0], cutM), add(fr[1], cutM)]; U.dep.forEach((m) => (m.frustumCulled = false));
        U.setDep = (e) => {
          U.dep.forEach((m) => (m.visible = e > 0.02)); if (e <= 0.02) return;
          const a = G.sign * 0.26 * e, fx = G.cx + Math.cos(a) * (uE - G.cx) - Math.sin(a) * (arcY(uE) - G.cy), crest = Math.max(0.003, arcY(fx) + cliff * 0.6 - surf(fx)), u1 = Math.min(0.177, fx + 0.005 + crest * 1.7);
          const top = (u, z) => { const y = gs(u, z); return u <= fx ? Math.max(y, arcY(u) - 0.0003) : y + crest * (1 - (u - fx) / (u1 - fx)) ** 1.25 * lump(u, z); }, at = (k) => uE + (u1 - uE) * k / n;
          const p = topG.attributes.position; for (let k = 0; k <= n; k++) for (let q = 0; q <= NZ; q++) { const i = k * (NZ + 1) + q, u = at(k); p.setX(i, u); p.setY(i, top(u, p.getZ(i)) + 0.0003); } p.needsUpdate = true; topG.computeVertexNormals();
          fr.forEach((gq, f) => { const pp = gq.attributes.position, z = f ? ZB : ZF; for (let k = 0; k <= n; k++) { const u = at(k); pp.setXYZ(k * 2, u, gs(u, z), z); pp.setXYZ(k * 2 + 1, u, top(u, z) + 0.0003, z); } pp.needsUpdate = true; gq.computeVertexNormals(); });
        }; }
      const uN = geomOf(st.slope, 'none').uE, r = rnd(41 + seedOf(U)), ts = []; for (let k = 0; k < 400 && ts.length < 30; k++) { const u = UH + 0.004 + r() * (uN - UH - 0.012), z = ZB + 0.006 + r() * (ZF - ZB - 0.012); if (Math.abs(u - 0.074) < 0.014 && Math.abs(z) < 0.03) continue; ts.push([u, u < uE - 0.005 ? hgt(u, z) : 0.02, z]); }          // 坡脚挖掉以后没处长的树藏进土里，别的树不换位置
      trees(inner, ts, 7 + seedOf(U));
      U.homes = [[0.068, -0.016, 0.3], [0.079, 0.006, -0.2], [0.07, 0.024, 0.1]].map(([u, z, yaw]) => house(inner, u, hgt(u, z), z, yaw));
      const tp = []; for (let k = 0; k < 9; k++) { const u = 0.004 + r() * 0.03, z = ZB + 0.008 + r() * (ZF - ZB - 0.016); tp.push([u, hgt(u, z), z]); } trees(P, tp, 3 + seedOf(U));
      [[0.182, -0.03, 0.2], [0.181, 0.02, -0.3]].forEach(([u, z, yaw]) => house(P, u, surf(u), z, yaw));
      U.toe = null; if (st.cutting) {          // 坡脚还没被拿走的那一块：贴图用左边那面没动过的坡
        const none = geomOf(st.slope, 'none').surf, river = toe === 'river'; U.toe = makeToeCut({ kind: toe, W, ZB, ZF, VMAX, hN: (u, z) => none(u) + bump(u, z), hE: gs, uA: river ? 0.1182 : 0.1062, uB: river ? 0.1468 : 0.1248, skin: units[0].skin, face: units[0].faceTex, floor: river ? YW : YR }); P.add(U.toe.g); U.toe.step(0, 0, false); }
      pose(U);
    };
    const pose = (U) => { if (!live(U)) return;          // 按这面坡现在的状态摆：滑了多少、地下水多少、三支箭头多长
      const st = S.u[U.i], G = U.G, e = sm(0, 1, st.th ** 1.15); U.mass.rotation.z = G.sign * 0.26 * e;
      U.homes.forEach((g, k) => { g.rotation.z = e * [0.34, -0.3, 0.42][k]; g.children[0].material.color.setHex(e > 0.5 ? 0xc4b8a2 : 0xf0e8d8); });
      U.lensMat.color.setRGB(1 - 0.3 * st.w, 1 - 0.27 * st.w, 1 - 0.2 * st.w);          // 泡了水的坡体颜色深一些
      U.setGw(st.slid ? st.w * (1 - e) : st.w); U.setDep(e);
      U.water.material.color.setHex(st.toe === 'river' && st.th > 0.5 ? 0x9a8a62 : 0x6aa6cf);          // 冲进河里：河水浑了
      const D = drive({ ...st, quake: shook(U.i) }), R = resist(st), ang = Math.atan2(G.d[1], G.d[0]), [mx, my] = G.mid, on = !st.slid;
      U.aD.visible = U.aR.visible = U.aG.visible = U.dash.visible = on; U.aD.set(mx, my - 0.004, ang, D * FK); U.aR.set(mx, my - 0.004, ang + Math.PI, R * FK);
      const Lg = weight(st) * FK, Lp = pull(st) * FK; U.aG.set(mx, my - 0.004, -Math.PI / 2, Lg); U.dash.set(mx, my - 0.004 - Lg, mx + G.d[0] * Lp, my - 0.004 + G.d[1] * Lp);          // 重力竖直向下；虚线落在下滑力箭头上“重力分出来的那一份”的位置
      const a = pair ? null : before(st), now = forces(st, shook(U.i)), gh = (m, k, x, y, an) => { m.visible = !!a && on && Math.abs(a[k] - now[k]) > 1; if (m.visible) { m.set(x, y, an, a[k] * FK); m.position.z = ZF + 0.0022; } };          // 变化前的箭头：从同一处起、错开一点并排画，长短直接比
      const nx = -G.d[1] * 0.0062, ny = G.d[0] * 0.0062; gh(U.bG, 'G', mx + 0.0062, my - 0.004, -Math.PI / 2); gh(U.bD, 'D', mx + nx, my - 0.004 + ny, ang); gh(U.bR, 'R', mx + nx, my - 0.004 + ny, ang + Math.PI);
    };

    // ---- 云、雨 ----
    const cloud = cloudBank({ x0: -0.188, x1: 0.178, y0: 0.166, y1: 0.198, z0: -0.05, z1: 0.045, scale: 0.05 });          // 一长条乌云，一团一团的
    cloud.mesh.visible = false; sky.add(cloud.mesh);
    const NR = 240, rainM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.00045, 0.0075, 0.00045), new THREE.MeshBasicMaterial({ color: 0x9fc4e6, transparent: true, opacity: 0.75 }), NR), drops = Array.from({ length: NR }, (_, k) => ({ x: -0.2 + hash2(k, 1) * 0.4, z: ZB + hash2(k, 2) * (ZF - ZB), y: 0.02 + hash2(k, 3) * 0.155 })), o3 = new THREE.Object3D();
    rainM.raycast = () => {}; rainM.frustumCulled = false; rainM.userData.noFrame = true; rainM.count = 0; sky.add(rainM);

    // ---- 影子、标签、坡上的按钮 ----
    { const c = cv(256, 128), g = c.getContext('2d'), gr = g.createRadialGradient(128, 64, 0, 128, 64, 128); gr.addColorStop(0, 'rgba(60,45,30,0.4)'); gr.addColorStop(0.7, 'rgba(60,45,30,0.12)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry((2 * W + GAP) * 1.16, (ZF - ZB) * 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0006; m.raycast = () => {}; m.userData.noFrame = true; m.visible = !pair; group.add(m); }
    const tScale = noteBadge(tag, '教学示意：重力、下滑力、抗滑力是相对值（以坡陡、干燥时坡体的下滑力为 100），各项大小是示意，只用来比较哪些条件凑在一起坡会滑，不是哪一面坡的计算；抗滑力指滑动面最多能提供的阻力，坡没滑时实际的阻力等于下滑力；坡体、房屋、树的大小和滑动的距离不成比例；滑动面画成一段圆弧，真实的滑动面形状各不相同；地下水画成贴着滑动面的一条蓝带');
    const fT = { color: '#ffffff', stroke: 'rgba(30,22,14,0.7)' };
    const L = units.map((U) => ({
      slip: faceLabel(U.g, '滑动面', { z: ZF, h: 0.0078, ...fT }), rock: faceLabel(U.g, '基岩', { x: 0.03, y: 0.016, z: ZF, h: 0.009, ...fT }),
      tG: airLabel(U.g, '重力', { h: 0.0092, color: '#231a14', dim: 0 }), tD: airLabel(U.g, '下滑力', { h: 0.0092, color: '#c12f26', dim: 0 }), tR: airLabel(U.g, '抗滑力（最大）', { h: 0.0092, color: '#235a94', dim: 0 }), gw: airLabel(U.g, '地下水', { h: 0.0086, color: '#1f6fb5', dim: 0 }),
      say: airLabel(U.g, '', { h: 0.0098, color: '#a8341f', dim: 0, icon: 'warn' }), hold: airLabel(U.g, '', { h: 0.0094, color: '#2c5a34', dim: 0 }),
      bRock: tag('', 'view', () => cycle(U.i, 'rock')), bSlope: tag('', 'view', () => cycle(U.i, 'slope')), bToe: tag('', 'view', () => cycle(U.i, 'toe')),
    }));
    L.forEach((l) => [l.say, l.hold, l.gw].forEach((q) => { q.userData.on = q.userData.want = 0; q.material.opacity = 0; q.visible = false; }));
    const labels = L.flatMap((l) => [l.tG, l.tD, l.tR, l.gw, l.say, l.hold]);
    const bRain = tag('', 'view', () => setRain(!S.rain)), bQuake = tag('来一次地震', 'view', () => quake());
    const place = () => units.forEach((U) => {
      if (!live(U)) return;
      const st = S.u[U.i], l = L[U.i], G = U.G, D = drive({ ...st, quake: shook(U.i) }), R = resist(st), [mx, my] = G.mid, on = !st.slid;
      l.tD.position.set(mx + G.d[0] * (D * FK + 0.012), my - 0.004 + G.d[1] * (D * FK + 0.012) - 0.006, ZF + 0.004); l.tR.position.set(mx - G.d[0] * (R * FK + 0.004), my - 0.004 - G.d[1] * (R * FK + 0.004) + 0.007, ZF + 0.004); l.tD.setOn(on); l.tR.setOn(on); l.tG.position.set(mx - 0.0115, my - 0.004 - weight(st) * FK + 0.0045, ZF + 0.004); l.tG.setOn(on);
      l.slip.position.set(0.05, G.arcY(0.064) - 0.0068 - 0.0115, ZF + 0.0008);
      l.gw.position.set(0.064, G.arcY(0.064) - 0.0068, ZF + 0.004); l.gw.setOn(on && st.w > 0.3);
      l.bRock.loc(U.g, 0.026, G.YP + 0.024, ZB).text(`岩体：${st.rock === 'intact' ? '完整' : '破碎'} <i>换</i>`); l.bSlope.loc(U.g, 0.084, G.slope0(0.084) + 0.04, ZB).text(`坡度：${st.slope === 'steep' ? '陡' : '缓'} <i>换</i>`); l.bToe.loc(U.g, 0.15, YR + 0.03, ZB).text(`坡脚：${TOE_NAME[st.toe]} <i>换</i>`);
      l.say.position.set(0.062, G.slope0(0.1) + 0.05, ZF); l.hold.position.set(0.11, G.slope0(0.1) + 0.046, ZF);          // 写在坡面前沿的上方：不和后排的按钮叠在一起
    });
    const nm = units.map((U, i) => airLabel(U.g, i ? '受影响的坡' : '原来的坡（非常破碎）', { h: 0.0105, color: '#2c3245', dim: 0 })); nm.forEach((l) => { l.position.set(0.03, 0.128, ZB * 0.5); if (pair) { l.userData.on = l.userData.want = 0; l.material.opacity = 0; l.visible = false; } });
    const causeTags = Object.keys(CAUSES).map((k) => tag(CAUSES[k][1], 'view', () => cause(k)));
    const showMode = () => { const c = mode === 'cause'; nm.forEach((l) => l.setOn(c)); causeTags.forEach((t) => t.show(c)); [bRain, bQuake, ...L.flatMap((l) => [l.bRock, l.bSlope, l.bToe])].forEach((t) => t.show(!c)); sky.scale.x = c ? 0.48 : 1; sky.position.x = c ? X0[1] + W / 2 : 0; };
    const placeCause = () => { const x = X0[1], P = { river: [x + 0.165, 0.052, ZB], water: [x + 0.1, 0.152, ZB], quake: [x + 0.07, 0.004, ZF + 0.03], road: [x + 0.118, 0.08, ZB] }; Object.keys(CAUSES).forEach((k, i) => { causeTags[i].loc(block, ...P[k]).text(S.cause?.k === k ? `<b>${CAUSES[k][1]}</b>` : CAUSES[k][1]); }); };
    const placeTop = () => { bRain.loc(block, 0, 0.152, ZB).text(S.rain ? '让雨停下' : '下一场连续的雨'); bQuake.loc(block, 0, 0.006, ZF + 0.03); tScale.loc(block, X0[0] + 0.02, -0.006, ZF + 0.012); if (!pair) placeCause(); };
    units.forEach(build);

    // ---- 侧栏 ----
    const cond = (st) => `${ROCKS[st.rock].name}，${SLOPES[st.slope].name}，${TOES[st.toe].name}`;
    const condText = (st, quakeOn) => [ROCKS[st.rock].name, SLOPES[st.slope].name, TOES[st.toe].name, st.w > 0.95 ? '地下水涨满' : st.w > 0.3 ? `地下水涨到 ${Math.round(st.w * 10)} 成` : '', quakeOn ? '地震' : ''].filter(Boolean);
    const mark = (i, from, to, keepW) => { const { rock, slope, toe, w, hold, cut } = S.u[i]; S.u[i].cmp = { from, to, old: { rock, slope, toe, w, hold, cut }, keepW, b: null }; };          // 条件要变了：记下变化前的样子
    const freeze = (st, quakeOn) => { if (st.cmp) { st.cmp.a = before(st); st.cmp.b = forces(st, quakeOn); } };          // 这一次比完了：两边的数都定住
    const FROWS = [['G', '重力'], ['D', '下滑力'], ['R', '抗滑力'], ['k', '稳定系数']];
    const cell = (i, key) => { const st = S.u[i], c = st.cmp, a = before(st), f = (v) => (key === 'k' ? (v < 1 && v > 0.99 ? '刚低于 1' : v.toFixed(2)) : v.toFixed(0)), v = (c?.b ?? forces(st, shook(i)))[key]; return !c || f(a[key]) === f(v) ? `<b>${f(v)}</b>` : `${f(a[key])} → <b>${f(v)}</b>${f(v).startsWith('刚') ? '' : v > a[key] ? ' ↑' : ' ↓'}`; };
    const readNow = () => {
      if (!W_) return;
      W_.read.innerHTML = `<table class="data"><thead><tr><th></th>${[0, 1].map((i) => { const c = S.u[i].cmp; return `<th>${i ? '右边' : '左边'}${c ? `<br><small>${c.from} → ${c.to}</small>` : ''}</th>`; }).join('')}</tr></thead><tbody>${FROWS.map(([k, n]) => `<tr><td>${n}</td><td>${cell(0, k)}</td><td>${cell(1, k)}</td></tr>`).join('')}${S.u.some((st) => st.slid) ? `<tr><td>结果</td>${S.u.map((st) => `<td>${st.slid ? '<b>滑了</b>' : '没滑'}</td>`).join('')}</tr>` : ''}</tbody></table>下滑力是重力沿滑动面向下的那一份；抗滑力是最多能顶住多少，没滑时实际顶着的和下滑力一样大。稳定系数 = 抗滑力 ÷ 下滑力，小于 1 就滑。`;
    };
    const drawLog = () => {
      if (!W_) return;
      const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t)));
      if (S.said.rain) r('曾观察到·下雨：', S.said.rain);
      if (S.said.slide) r('曾观察到·滑坡：', S.said.slide);
      if (S.said.hold) r('曾观察到·没有滑：', S.said.hold);
      if (S.said.cmp) r('曾观察到·并排比：', S.said.cmp);
      if (S.guess != null && S.said.first) rows.push(h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：都没有滑，但雨把右边这面坡（岩体破碎）推到了快撑不住的地步`)));
      W_.log.replaceChildren(...rows);
      if (S.said.slide && S.said.hold && S.changed > 0) W_.ui.unlock();
    };
    const record = (i, result, quakeOn) => { const st = S.u[i], key = `${i}|${st.rock}|${st.slope}|${st.toe}|${st.w > 0.95 ? 1 : 0}|${quakeOn ? 1 : 0}|${result}`; if (S.seen.has(key)) return; S.seen.add(key); W_?.tb.add([i ? '右' : '左', condText(st, quakeOn).join('、'), result]); };

    // ---- 发生了什么 ----
    const slideNow = (i, both) => {          // 这面坡滑了；返回要说的话
      const st = S.u[i], quakeOn = S.quake > 0, by = condText(st, quakeOn).join('、'); if (st.cmp) { freeze(st, quakeOn); st.cmp.to = '滑的那一刻'; } st.slid = true; st.th = 0; st.ev = S.ev;
      record(i, '滑坡', quakeOn);
      const other = S.u[1 - i], l = L[i]; l.say.setText('坡体沿滑动面整体下滑'); l.hold.setOn(false);
      S.said.slide = `${NAMES[i]}（${by}）：下滑力超过了抗滑力，坡体沿滑动面整体下滑`;
      let msg = `<b>${NAMES[i]}滑了</b>：${by}，凑在一起，下滑力超过了抗滑力，坡体<b>沿滑动面整体下滑</b>，${st.toe === 'river' ? '冲进河里，把<b>河道堵上</b>了' : '<b>掩埋</b>了坡脚的道路'}，坡上的房子也毁了。`;
      return msg;
    };
    const better = (a, b) => { const good = [], bad = []; [['rock', ROCKS], ['slope', SLOPES], ['toe', TOES]].forEach(([k, T]) => { if (a[k] === b[k]) return; (safety({ ...b, [k]: a[k], w: 1 }) > safety({ ...b, w: 1 }) ? good : bad).push(T[a[k]].name); }); return { good, bad }; };          // a 比 b 有利的条件、不利的条件
    const compare = (quakeOn) => {          // 同一场雨（或同一次地震）过去以后才下结论：一面滑了、一面没滑，差在哪
      const i = S.u.findIndex((st) => st.slid && st.ev === S.ev), other = S.u[1 - i]; if (i < 0 || other.slid) return '';
      const { good, bad } = better(other, S.u[i]); if (!good.length) return ''; const same = [other.w > 0.3 ? '雨' : '', quakeOn ? '地震' : ''].filter(Boolean).join('和'), why = `${good.join('、')}${bad.length ? `（虽然它${bad.join('、')}，抗滑力还是比下滑力大）` : ''}`;
      S.said.cmp = `同样的${same}，${NAMES[i]}滑了，${NAMES[1 - i]}没有滑：差在它${why}`; return `同样的${same}，${NAMES[i]}滑了，${NAMES[1 - i]}没有滑：<b>差在它${why}</b>。`;
    };
    const held = (i, quakeOn) => {          // 雨下透了（或地震过去了），这面坡没滑
      const st = S.u[i], k = safety({ ...st, quake: quakeOn }); record(i, `没滑（${k.toFixed(2)}）`, quakeOn);
      S.said.hold = `${NAMES[i]}（${condText(st, quakeOn).join('、')}）没有滑：抗滑力还比下滑力大（稳定系数 ${k.toFixed(2)}）`;
      L[i].hold.setText(k < 1.1 ? '没滑，但快撑不住了' : '没滑').setOn(true);
    };
    const setRain = (on) => { S.rain = on; if (on) { S.rained = false; S.ev = (S.ev || 0) + 1; S.u.forEach((st, i) => { if (!st.slid && !st.back) mark(i, '下雨前', '现在', true); }); L.forEach((l) => l.hold.setOn(false)); W_?.ui.status('雨一直下，雨水渗进坡里，<b>地下水</b>涨起来（滑动面上那条蓝带）：坡体变重，重力变大，分出来的下滑力跟着变大；滑动面被泡软，抗滑力变小。看箭头：深色是现在，旁边浅色的是下雨前。'); } placeTop(); if (W_) W_.rainBtn.textContent = on ? '让雨停下' : '下一场连续的雨'; };
    const quake = () => { if (S.quake > 0 || S.u.some((st) => st.back)) return; S.u.forEach((st, i) => { if (!st.slid && !st.back) mark(i, '地震前', '地震时'); }); S.quake = 1.6; S.ev = (S.ev || 0) + 1; L.forEach((l) => l.hold.setOn(false)); W_?.ui.status('地震了：晃动在重力之外又给坡体添了一股力，下滑力一下子变大（红箭头比虚线落点多出来的那一截，就是地震添的）。'); };
    const SHORT = { rock: '岩体', slope: '坡度', toe: '坡脚' }, nameOf = (st, what) => (what === 'rock' ? (st.rock === 'intact' ? '完整' : '破碎') : what === 'slope' ? (st.slope === 'steep' ? '陡' : '缓') : TOE_NAME[st.toe]);
    const ORDER = { rock: ['intact', 'broken'], slope: ['steep', 'gentle'], toe: ['none', 'river', 'road'] };
    const apply = (i, what) => {
      const st = S.u[i]; mark(i, `${SHORT[what]}：${nameOf(st, what)}`, ''); st[what] = ORDER[what][(ORDER[what].indexOf(st[what]) + 1) % ORDER[what].length]; st.cmp.to = nameOf(st, what); st.slid = false; st.th = 0; S.changed++;
      L[i].say.setOn(false); L[i].hold.setOn(false); build(units[i]); place(); readNow();
      W_?.ui.status(`${NAMES[i]}换成了：${cond(st)}${st.toe === 'road' && what === 'toe' ? '（修路把坡脚挖掉了一块，是人类活动）' : ''}${what === 'slope' ? `（坡体一样重，坡${st.slope === 'steep' ? '陡了，重力沿滑动面向下的那一份变大，压在滑动面上的那一份变小，摩擦也小一些' : '缓了，重力沿滑动面向下的那一份变小，压在滑动面上的那一份变大，摩擦也大一些'}）` : ''}。${st.w > 0.9 ? '' : '再下一场连续的雨，或者来一次地震，看它滑不滑。'}`); drawLog();
    };
    const renew = (patch) => { S.rain = false; S.quake = 0; block.position.set(0, 0, 0); S.u[0].back = patch; L[0].say.setOn(false); L[0].hold.setOn(false); };          // pair 用：先退回滑之前、水退掉，再按 patch 换条件
    const put = (i, patch) => { const st = S.u[i], same = ['rock', 'slope', 'toe'].every((k) => st[k] === patch[k]); Object.assign(st, patch, { slid: false, th: 0, w: 0, cmp: null }); (same ? pose : build)(units[i]); place(); };          // 条件没变就不重建
    const cycle = (i, what) => { const st = S.u[i]; if (st.back) return; if (S.quake > 0) { S.quake = 0; block.position.set(0, 0, 0); S.u.forEach((q) => { if (!q.slid && q.cmp?.from === '地震前') freeze(q, true); }); } if (st.slid && st.th > 0) { st.back = what; L[i].say.setOn(false); } else apply(i, what); };          // 滑过的坡：先看它退回滑之前，再换条件
    const light = (k) => { const want = k || Object.keys(CAUSES).find((q) => !S.causes[q]); W_?.four.forEach((b, i) => b.classList.toggle('ghost', Object.keys(CAUSES)[i] !== want)); };          // 亮着的：正在演的，或者接下来该看的
    const drawCauses = () => { if (!W_) return; W_.causes.innerHTML = `<table class="data"><thead><tr><th>原因</th><th>变的是哪个力</th></tr></thead><tbody>${Object.keys(CAUSES).map((k) => { const d = S.causes[k]; return `<tr><td>${CAUSES[k][0]}</td><td>${d ? `${CAUSES[k][3]}<br><small>${d}</small>` : '<small>还没看</small>'}</td></tr>`; }).join('')}</tbody></table>`; if (Object.keys(S.causes).length === 4) W_.ui.unlock(); };
    const cause = (k) => {          // 右边那面坡：先退回原来的样子，再让这一种原因从头起作用
      if (mode !== 'cause') return; const st = S.u[1]; S.cause = { k }; S.rain = false; S.quake = 0; units[1].g.position.set(X0[1], 0, 0); L[1].say.setOn(false); placeTop(); light(k);
      st.back = () => {
        const toe = k === 'river' || k === 'road' ? k : 'none'; Object.assign(st, calm()); mark(1, '原来', '现在', true); Object.assign(st, { toe, cut: 0, dug: 0, cutting: toe !== 'none' }); build(units[1]); place(); readNow();
        if (k === 'water') { S.rain = true; S.soak = 9; } if (k === 'quake') S.quake = 2.8; W_?.ui.status(CAUSES[k][2]);
      };
    };
    const causeSlid = () => {
      const st = S.u[1], k = S.cause.k, a = before(st), b = forces(st, shook(1)); freeze(st, shook(1)); st.cmp.to = '滑的那一刻'; st.slid = true; st.th = 0; S.rain = false; L[1].say.setText('坡体沿滑动面整体下滑');
      const f = (n, x, y) => (Math.abs(x - y) < 0.5 ? '' : `${n} ${x.toFixed(0)} → ${y.toFixed(0)}`); S.causes[k] = [f('下滑力', a.D, b.D), f('抗滑力', a.R, b.R)].filter(Boolean).join('；'); drawCauses(); light();
      const left = Object.keys(CAUSES).filter((q) => !S.causes[q]).map((q) => CAUSES[q][0]);
      W_?.ui.status(`${CAUSES[k][4]}。抗滑力顶不住下滑力了，坡体在<b>重力</b>作用下<b>沿滑动面整体下滑</b>，${k === 'river' ? '冲进河里，把河道堵上了' : '掩埋了坡脚的路'}。` + (left.length ? `再看：${left.join('、')}。` : '四种原因都看过了：地震让下滑力变大，河流冲刷和挖坡脚让抗滑力变小，地下水两样都有；最后都是<b>下滑力超过抗滑力</b>。再去<b>两面坡比一比</b>，看哪些条件凑在一起才会滑。'));
    };
    const setMode = (m) => { if (m === mode) return; mode = m; clearAll(); W_?.sect.set(m === 'cause' ? 0 : 1); if (W_) { W_.paneC.forEach((e) => (e.hidden = m !== 'cause')); W_.paneP.forEach((e) => (e.hidden = m !== 'compare')); W_.ui.status(m === 'cause' ? START_C : START); } };
    const clearAll = () => { S.u = init(); S.rain = false; S.rained = false; S.quake = 0; S.cause = null; S.soak = 0; units[1].g.position.set(X0[1], 0, 0); block.position.set(0, 0, 0); L.forEach((l) => { l.say.setOn(false); l.hold.setOn(false); }); units.forEach(build); if (W_) W_.rainBtn.textContent = '下一场连续的雨'; showMode(); light(); place(); placeTop(); readNow(); };
    const resetAll = () => { if (mode === 'cause') S.causes = {}; light(); S.cause = null; units[1].g.position.set(X0[1], 0, 0); drawCauses(); S.u = init(); S.rain = false; S.rained = false; S.quake = 0; S.said = {}; S.guess = null; S.changed = 0; S.seen = new Set(); L.forEach((l) => { l.say.setOn(false); l.hold.setOn(false); }); units.forEach(build); block.position.set(0, 0, 0); if (W_) { W_.tb.clear(); const g = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 }); W_.guess.el.replaceWith(g.el); W_.guess = g; W_.ui.relock?.(); W_.rainBtn.textContent = '下一场连续的雨'; } place(); placeTop(); readNow(); drawLog(); };

    if (pair) units[1].g.visible = false; showMode(); place(); placeTop();

    return {
      debug: { cause, setMode, block, renew, S, setRain, quake, cycle, resetAll, units, qa: [
        { name: '原因：河流冲刷', run: () => cause('river'), wait: 9 },
        { name: '原因：地下水活动', run: () => cause('water'), wait: 7 },
        { name: '原因：地震', run: () => cause('quake'), wait: 5 },
        { name: '原因：挖坡脚修路', run: () => cause('road'), wait: 9 },
        { name: '换到两面坡比一比', run: () => setMode('compare'), wait: 1 },
        { name: '下一场连续的雨（两面坡都不滑）', run: () => setRain(true), wait: 8 },
        { name: '雨停', run: () => setRain(false), wait: 1 },
        { name: '右边的坡脚换成河流冲刷', run: () => cycle(1, 'toe'), wait: 1 },
        { name: '再下雨（右边滑）', run: () => setRain(true), wait: 8 },
        { name: '左边切坡修路', run: () => { cycle(0, 'toe'); cycle(0, 'toe'); }, wait: 1 },
        { name: '来一次地震（左边也滑）', run: () => quake(), wait: 4 },
        { name: '右边换成坡缓（先退回滑之前）', run: () => cycle(1, 'slope'), wait: 2 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.4, d: 0.13, h: 0.12 },
      view: { elev: 21, azim: 12, lookY: 0.42, frameMargin: 1.03 },
      mount(ui) {
        const acts = buttons([{ text: '下一场连续的雨', onClick: () => setRain(!S.rain) }, { text: '来一次地震', ghost: true, onClick: () => quake() }, { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START); } }]), four = buttons([...Object.keys(CAUSES).map((k, i) => ({ text: CAUSES[k][0], ghost: i > 0, onClick: () => cause(k) })), { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START_C); } }]);
        const guess = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 });
        const read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' }), tb = table(['坡', '条件', '结果<br><small>稳定系数</small>']);
        const sect = seg(null, ['四种原因', '两面坡比一比'], (_, i) => setMode(i ? 'compare' : 'cause'), { value: 0 }), [cC, cP, dC, dP] = [0, 1, 2, 3].map(() => h('div')), causes = h('div'); cP.hidden = dP.hidden = true;
        ui.controls.append(sect.el, cC, h('div', { class: 'bar-title' }, '两面坡现在'), read, cP); ui.data.append(dC, dP); cC.append(four.el); dC.append(h('div', { class: 'bar-title' }, '四种原因，各看一次'), causes);
        const pick = smallPick(units.map((U) => [NAMES[U.i], [L[U.i].bRock, L[U.i].bSlope, L[U.i].bToe]]), [bRain, bQuake, ...causeTags]); cP.append(acts.el, pick.el, guess.el, h('div', { class: 'note' }, `${small() ? '用上面的按钮' : '点坡上的按钮'}换条件：岩体完整或破碎；坡陡或坡缓；坡脚完好、河流冲刷、切坡修路。条件一变，剖面上深色箭头是现在的力，旁边浅色箭头是变化前的力。重力、下滑力、抗滑力的数值是示意，只用来比较哪些条件凑在一起坡会滑。`));
        dP.append(h('div', { class: 'bar-title' }, '试过的几次'), tb.el, h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W_ = { ui, pick, read, log, tb, guess, rainBtn: acts.btns[0], four: four.btns.slice(0, 4), sect, causes, paneC: [cC, dC], paneP: [cP, dP] };
        ui.status(START_C); readNow(); drawLog(); drawCauses();
      },
      update(dt) {
        labels.forEach((l) => l.tick(dt)); nm.forEach((l) => l.tick(dt));
        S.rainK += ((S.rain ? 1 : 0) - S.rainK) * Math.min(1, dt * 2.5); cloud.uni.cover.value = clamp(S.rainK * 1.1, 0, 1); cloud.mesh.visible = S.rainK > 0.02; cloud.uni.wet.value = 0.45 + 0.45 * S.rainK; cloud.uni.t.value += dt; if (cloud.mesh.visible) { cloud.pace(dt); cloudAside(cloud.mesh, mode === 'cause'); } W_?.pick.sync();
        rainM.count = Math.round(NR * S.rainK); if (rainM.count) { for (let k = 0; k < rainM.count; k++) { const d = drops[k]; d.y -= dt * 0.3; if (d.y < 0.02) d.y = 0.175; o3.position.set(d.x, d.y, d.z); o3.updateMatrix(); rainM.setMatrixAt(k, o3.matrix); } rainM.instanceMatrix.needsUpdate = true; }
        let dirty = false; const quakeOn = S.quake > 0;
        S.u.forEach((st, i) => {          // 滑过的坡要换条件：先退回滑之前
          if (!st.back) return; st.th = Math.max(0, st.th - dt / 0.4); if (pair || mode === 'cause') st.w = Math.max(0, st.w - dt / 0.4); dirty = true; pose(units[i]);
          if (st.th === 0 && ((!pair && mode === 'compare') || st.w === 0)) { const what = st.back; st.back = null; if (typeof what === 'function') what(); else if (pair) put(i, what); else apply(i, what); }
        });
        S.u.forEach((st, i) => { if (st.back) return; const w0 = st.w; st.w = clamp(st.w + (S.rain && !(mode === 'cause' && i === 0) ? dt / (S.soak || 5.5) : -dt / 16), 0, 1); if (st.w !== w0) dirty = true; });
        if (mode === 'cause') {          // 坡脚一点点被掏空、被挖掉；滑下来以后剩下的那点也一起带走
          const st = S.u[1]; if (st.cutting && !st.back && st.dug < 1) { const river = st.toe === 'river', near = 0.72; st.dug = Math.min(1, st.dug + dt / (st.slid ? 0.5 : river ? (st.dug < near ? 4 : 9) : 6)); st.cut = river ? clamp((st.dug - near) / (1 - near), 0, 1) : st.dug; dirty = true; }          // 河水先掏岸边和路，这时坡脚还在，抗滑力不变；掏到坡脚才变小
          units[1].toe?.step(st.dug ?? 0, dt, !!st.cutting && !st.slid && !st.back);
        }
        const now = S.u.map((st, i) => !st.slid && !st.back && slides({ ...st, quake: shook(i) }));
        if (mode === 'cause') { if (now[1] && !(S.quake > 1.7)) {          // 地震先摇一会儿，看得见下滑力变大，再滑
          causeSlid(); dirty = true; } }
        else if (now[0] || now[1]) { const msgs = [0, 1].filter((i) => now[i]).map((i) => slideNow(i, now[0] && now[1])); if (now[0] && now[1]) S.said.slide = `两面坡都滑了（${[0, 1].map((i) => `${NAMES[i]}：${condText(S.u[i], quakeOn).join('、')}`).join('；')}）：下滑力超过了抗滑力，坡体沿滑动面整体下滑`; W_?.ui.status(msgs.join('') + '点坡上的按钮换一个条件，滑下来的坡会先回到滑之前。'); drawLog(); dirty = true; }
        S.u.forEach((st, i) => { if (st.slid) L[i].say.setOn(!st.back && st.th > 0.35); if (st.slid && !st.back && st.th < 1) { st.th = Math.min(1, st.th + dt / 2.2); dirty = true; } });
        if (mode === 'compare' && S.rain && !S.rained && S.u.every((st) => st.w >= 1 || st.slid)) {
          S.rained = true; const stay = [0, 1].filter((i) => !S.u[i].slid); stay.forEach((i) => held(i, false));
          if (stay.length) { const drop = stay.map((i) => `${NAMES[i]}的稳定系数从 ${safety({ ...S.u[i], w: 0 }).toFixed(2)} 降到 ${safety(S.u[i]).toFixed(2)}`).join('，'); S.said.rain = `雨下透以后，${drop}：地下水让下滑力变大、抗滑力变小`; if (stay.length === 2) { if (S.changed === 0) S.said.first = true; W_?.ui.status(`雨下透了，两面坡这一次都没有滑，但雨已经把它们往“滑”推了一大步：${drop}。${stay.some((i) => safety(S.u[i]) < 1.1) ? '有一面已经快撑不住了，再添一样不利的条件就会滑。' : ''}点坡上的按钮<b>换一个条件</b>（比如坡脚），或者<b>来一次地震</b>。`); } }
          if (stay.length === 1) { const t = compare(false); if (t) W_?.ui.status(`雨下透了。${t}点坡上的按钮换一个条件，滑下来的坡会先回到滑之前。`); }
          drawLog();
        }
        if (quakeOn) {
          S.quake = Math.max(0, S.quake - dt); const a = 0.0022 * Math.min(1, S.quake * 2); (mode === 'cause' ? units[1].g : block).position.set((mode === 'cause' ? X0[1] : 0) + Math.sin(S.quake * 88) * a, 0, Math.cos(S.quake * 67) * a * 0.5); dirty = true;
          if (S.quake === 0 && mode === 'cause') units[1].g.position.set(X0[1], 0, 0);
          else if (S.quake === 0) { block.position.set(0, 0, 0); const stay = [0, 1].filter((i) => !S.u[i].slid), cmp = compare(true); stay.forEach((i) => { if (S.u[i].cmp?.from === '地震前') freeze(S.u[i], true); held(i, true); if (S.rain) S.u[i].cmp = null; }); if (cmp) W_?.ui.status(`地震过去了。${cmp}点坡上的按钮换一个条件，滑下来的坡会先回到滑之前。`); else if (stay.length && !S.u.some((st) => st.slid && st.th < 1)) W_?.ui.status(`地震过去了：${stay.map((i) => `${NAMES[i]}没有滑（地震时稳定系数 ${safety({ ...S.u[i], quake: true }).toFixed(2)}）`).join('，')}。再换一个条件，或者先下一场雨再震。`); drawLog(); }
        }
        if (dirty) { units.forEach(pose); place(); readNow(); }
      },
    };
  },
};
