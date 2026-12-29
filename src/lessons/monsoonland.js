// 初中地理 八年级上册 第二章第二节 气候（课本第 31—41 页，图 2.6—2.9、2.15）。
//
// 一个问题：为什么冬天南北差得多、夏天差得少？为什么雨大多下在夏天，又偏偏少去西北？
// 课本这一节讲的几样，画面里怎么看见：
//   气温：拖月份，地面的颜色和 0 ℃ 线从南往北走，夏天大部分地方都热，高原还凉。
//   降水：换成看降水，雨一个月一个月往北推，再退回来，南方雨季长、北方短，西北一直干。
//   为什么：冬季风从陆地往海上吹，又冷又干；夏季风从海上来，又暖又湿，到不了西北，上不了高原。
//   比：气象站拖到哪里，侧栏就画那里的一年，和上一处叠着比。
// 温度带、干湿区的划分和降水的年际变化这张不做。底图是东亚一带的真实地形，不画国界、不写国名。数据和推算在 kit/monsoonland.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buttons, slider, seg } from './kit/ui.js';
import { noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { sfx } from './kit/audio.js';
import * as X from './kit/monsoonland.js';
import { h } from '../ui/Panel.js';

const PH = innerWidth <= 760, BIG = PH ? 1.3 : 1, XL = -0.18, XR = 0.18, ZB = -0.145, ZF = 0.121, TOP = 0.018, KZ = 0.04 / 7000;
const INK = '#24304a', HOT = '#c23a22', WET = '#1f6fb2', COLD = '#3f5fb0', F = '"PingFang SC", "Songti SC", sans-serif';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const xOf = (lon) => mix(XL, XR, (lon - X.W) / (X.E - X.W)), zOf = (lat) => mix(ZF, ZB, (lat - X.S) / (X.N - X.S)), lonOf = (x) => mix(X.W, X.E, (x - XL) / (XR - XL)), latOf = (z) => mix(X.S, X.N, (z - ZF) / (ZB - ZF));
const yOf = (lon, lat) => { const e = X.elev(lon, lat); return TOP + (e > 0 ? 0.0006 + e * KZ : Math.max(-0.003, e * 0.00003)); };
const SEEN = [['cold', '冬天南北差得多'], ['hot', '夏天大多都热'], ['push', '雨从南往北推'], ['nw', '西北少雨'], ['high', '高原夏天也凉']];
const START = '现在是 1 月，颜色是气温，箭头是风。<b>拖月份</b>走到 7 月，看颜色怎么变，风从哪边吹来。再把<b>气象站</b>拖到想看的地方。';

export default {
  id: 'monsoonland',
  fig: '图2.15',
  title: '冬季风和夏季风',
  flow: 'explore',
  ask: '1 月，哈尔滨零下十几度，广州还有十几度；到了 7 月，两地却都有二十多度。为什么冬天差得多，夏天差得少？为什么雨大多下在夏天，西北却总是很少？',
  need: '拖月份看气温和雨怎么走，风从哪边来；再把气象站拖到不同的地方，比一比那里的一年',
  conclusion: {
    page: 42,
    quote: '我国位于亚欧大陆东部，濒临太平洋。冬季，风从陆地吹向海洋（图2.15）。寒冷干燥的冬季风从较高纬度地区南下，影响程度自北向南逐渐减弱。冬季风加剧了我国北方的严寒，加大了南北温差。……夏季，风从海洋吹向陆地（图2.15）。温暖湿润的夏季风挟带着太平洋和印度洋的水汽，给我国东部带来丰沛的降水……',
    why: '<b>冬天为什么南北差得多</b>：北方太阳照得斜、白天短，本来就冷；冬季风又从北方大陆吹来，先冷北方，越往南越弱，把差距拉得更大。1 月 0 ℃ 线大致在秦岭—淮河一带。<b>夏天为什么差得少</b>：太阳直射北半球，北方白天更长，南北得到的热量差不多，大部分地方都热；青藏高原和高山海拔高，夏天也凉。<br><b>雨为什么多在夏天</b>：夏季风从海上带来水汽。它先到南方，后到北方，退的时候先离开北方，所以南方雨季开始早、结束晚，北方雨季短。雨和热在同一个季节来，叫雨热同期，对种庄稼有利。<br><b>西北为什么干</b>：深居内陆，离海远，夏季风很难到，一年到头雨都少。<br><b>三个因素</b>：海陆位置、纬度位置、地形，一起造成了各地不同的气候。',
    src: '课本第 31—41 页 · 第二章 第二节 气候',
  },

  create({ tag }) {
    const group = new THREE.Group(), v = new THREE.Vector3(), O = new THREE.Object3D(), c = new THREE.Color(), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(73);
    const fresh = () => ({ m: 0.5, mode: 'temp', lon: 126.57, lat: 45.77, old: null, saw: {}, play: false, said: '', done: false, drag: null, moved: false });
    const S = { ...fresh(), clock: 0, k: 0, sm: 0.5 }; let P = X.place(S.lon, S.lat), W = null;
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, fog: false, ...o }), still = (o) => { o.raycast = () => {}; return o; }, add = (g, m, p = group) => { const o = still(new THREE.Mesh(g, m)); p.add(o); return o; };

    // ---------- 地面：真实地形，颜色是这个月的气温或降水 ----------
    const tex = (() => { const a = new Uint8Array(X.nx * X.ny * 12 * 4); for (let i = 0; i < X.nx * X.ny * 12; i++) { a[i * 4] = X.TR[i]; a[i * 4 + 1] = X.PR[i]; a[i * 4 + 3] = 255; } const t = new THREE.DataTexture(a, X.nx, X.ny * 12, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; })();
    const U = { uD: { value: tex }, uM: { value: 0 }, uK: { value: 0 }, uC: { value: 0 } };
    const GL = `uniform sampler2D uD; uniform float uM, uK, uC; float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      vec2 lay(vec2 uv, float k){ float y = clamp(uv.y * ${X.ny.toFixed(1)}, 0.5, ${(X.ny - 0.5).toFixed(1)}); return texture2D(uD, vec2(uv.x, (mod(k, 12.0) * ${X.ny.toFixed(1)} + y) / ${(X.ny * 12).toFixed(1)})).rg; } vec2 now(vec2 uv){ float q = uM - 0.5 + 12.0, i = floor(q); return mix(lay(uv, i), lay(uv, i + 1.0), q - i); }
      vec3 tc(float t){ vec3 a = mix(vec3(0.36, 0.38, 0.70), vec3(0.55, 0.64, 0.85), smoothstep(-28.0, -16.0, t)); a = mix(a, vec3(0.70, 0.86, 0.88), smoothstep(-16.0, -7.0, t)); a = mix(a, vec3(0.95, 0.95, 0.80), smoothstep(-7.0, 1.0, t)); a = mix(a, vec3(0.98, 0.84, 0.58), smoothstep(1.0, 10.0, t)); a = mix(a, vec3(0.96, 0.64, 0.38), smoothstep(10.0, 19.0, t)); a = mix(a, vec3(0.87, 0.36, 0.22), smoothstep(19.0, 28.0, t)); return a; }
      vec3 rc(float p){ vec3 a = mix(vec3(0.88, 0.76, 0.54), vec3(0.87, 0.85, 0.64), smoothstep(4.0, 22.0, p)); a = mix(a, vec3(0.66, 0.82, 0.70), smoothstep(22.0, 55.0, p)); a = mix(a, vec3(0.42, 0.71, 0.83), smoothstep(55.0, 110.0, p)); a = mix(a, vec3(0.20, 0.50, 0.80), smoothstep(110.0, 200.0, p)); a = mix(a, vec3(0.10, 0.30, 0.64), smoothstep(200.0, 330.0, p)); return a; }`;
    const hook = (m, key, vh, vb, fb, fh) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vh}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vb}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${fh}`).replace('#include <color_fragment>', `#include <color_fragment>\n${fb}`); }; m.customProgramCacheKey = () => key; return m; };
    const GX = PH ? 230 : 396, GZ = PH ? 160 : 264;
    { const g = new THREE.PlaneGeometry(XR - XL, ZF - ZB, GX, GZ).rotateX(-Math.PI / 2).translate(0, 0, (ZF + ZB) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, yOf(lonOf(p.getX(i)), latOf(p.getZ(i)))); g.computeVertexNormals();
      const o = add(g, hook(std(0xffffff), 'ml-land', 'varying vec3 vL;', 'vL = position;', `{ vec2 uv = vec2((vL.x - (${XL.toFixed(3)})) / ${(XR - XL).toFixed(3)}, (vL.z - (${ZB.toFixed(3)})) / ${(ZF - ZB).toFixed(3)}); vec2 d = now(uv); float t = d.r * 255.0 / 3.0 - 45.0, p = pow(d.g * 255.0 / 8.0, 2.0), n = ns(vL.xz * 500.0); vec3 a = tc(t), b = rc(p);
        float w = max(fwidth(t), 1e-4), l0 = (1.0 - smoothstep(1.0, 2.2, abs(t) / w)) * (1.0 - uK) * (1.0 - 0.85 * smoothstep(${(TOP + 0.010).toFixed(4)}, ${(TOP + 0.018).toFixed(4)}, vL.y)); a = mix(a, vec3(0.10, 0.22, 0.62), 0.92 * l0); diffuseColor.rgb = mix(a, b, uK) * (0.95 + 0.08 * n); }`, `varying vec3 vL; ${GL}`)); o.receiveShadow = o.castShadow = true;
      const side = hook(std(0xffffff, { side: THREE.DoubleSide }), 'ml-side', 'varying vec3 vL;', 'vL = position;', `{ float u = vL.x + vL.z, n = ns(vec2(u, vL.y) * 420.0), b = ns(vec2(u * 22.0, vL.y * 620.0)); diffuseColor.rgb = mix(vec3(0.52, 0.42, 0.32), vec3(0.74, 0.62, 0.47), 0.4 * n + 0.6 * b); }`, `varying vec3 vL; ${GL}`);
      for (const [ax, az, bx, bz, n] of [[XL, ZF, XR, ZF, 300], [XR, ZB, XL, ZB, 300], [XL, ZB, XL, ZF, 220], [XR, ZF, XR, ZB, 220]]) { const q = [], id = []; for (let i = 0; i <= n; i++) { const x = mix(ax, bx, i / n), z = mix(az, bz, i / n); q.push(x, yOf(lonOf(x), latOf(z)), z, x, 0, z); if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); b.setIndex(id); b.computeVertexNormals(); add(b, side); }
      const sea = add(new THREE.BoxGeometry(XR - XL - 0.0004, 0.0032, ZF - ZB - 0.0004).translate(0, TOP - 0.0016 - 0.0002, (ZF + ZB) / 2), hook(std(0xffffff, { roughness: 0.3 }), 'ml-sea', 'varying vec3 vL;', 'vL = position;', `{ float r = ns(vL.xz * 210.0 + vec2(uC * 0.35, uC * 0.2)); diffuseColor.rgb = mix(vec3(0.60, 0.72, 0.74), vec3(0.70, 0.80, 0.81), r); }`, `varying vec3 vL; ${GL}`)); sea.receiveShadow = true; }

    // ---------- 风 ----------
    const NW = PH ? 170 : 280, wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -0.35, 0.35, 0, -0.35, 0.35, 0, 0.35, -1, 0, -0.35, 0.35, 0, 0.35, -1, 0, 0.35, 0.35, 0, -1, 1, 0, 0, 0.35, 0, 1], 3)); const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, depthWrite: false, fog: false, side: THREE.DoubleSide }), wd = still(new THREE.InstancedMesh(wg, wm, NW)); wd.renderOrder = 6; wd.frustumCulled = false; wd.userData.noFrame = true; wd.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NW * 3), 3); group.add(wd);
    const born = (q) => { for (let i = 0; i < 8; i++) { q.lon = mix(X.W + 2, X.E - 2, Math.random()); q.lat = mix(X.S + 1, X.N - 1, Math.random()); if (X.wind(q.lon, q.lat, S.sm).k > 0.2) break; } q.t = 0; q.life = 1.6 + Math.random() * 1.6; q.a = null; return q; }, ws = Array.from({ length: NW }, () => { const q = born({}); q.t = rnd() * q.life; return q; }), C1 = new THREE.Color(0x3d56ad), C2 = new THREE.Color(0xd9481f);
    const blow = (d) => { ws.forEach((q, i) => { q.t += d; if (q.t > q.life || q.lon < X.W + 0.6 || q.lon > X.E - 0.6 || q.lat < X.S + 0.6 || q.lat > X.N - 0.6) born(q); const w = X.wind(q.lon, q.lat, S.sm), sp = 5.4 * w.k; q.lon += (w.x * sp * d) / 0.82; q.lat += w.y * sp * d; const a = Math.atan2(w.y, w.x); if (q.a === null) q.a = a; q.a += Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) * Math.min(1, d * 5); const f = ss(0, 0.35, q.t) * ss(q.life, q.life - 0.5, q.t) * ss(0.1, 0.3, w.k), x = xOf(q.lon), z = zOf(q.lat); O.position.set(x, Math.max(yOf(q.lon, q.lat), TOP) + 0.0055, z); O.rotation.set(0, q.a, 0); O.scale.set(Math.max(1e-5, f * 0.0052 * (0.55 + 0.6 * w.k) * BIG), 1, Math.max(1e-5, f * 0.0017 * BIG)); O.updateMatrix(); wd.setMatrixAt(i, O.matrix); wd.setColorAt(i, w.s ? C2 : C1); }); wd.instanceMatrix.needsUpdate = wd.instanceColor.needsUpdate = true; O.rotation.set(0, 0, 0); };

    // ---------- 雨：只在看降水的时候下，疏密跟着实测的月降水量 ----------
    const NR = PH ? 700 : 1300, rs = []; while (rs.length < NR) { const lon = mix(X.W + 0.4, X.E - 0.4, rnd()), lat = mix(X.S + 0.4, X.N - 0.4, rnd()); if (X.isLand(lon, lat)) rs.push([lon, lat, rnd(), rnd(), yOf(lon, lat)]); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); const rain = still(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x1d4f8f, transparent: true, opacity: 0.75, depthWrite: false, fog: false }))); rain.frustumCulled = false; rain.renderOrder = 5; rain.userData.noFrame = true; group.add(rain);
    let wet = new Float32Array(NR), wm0 = -9; const pour = () => { rain.visible = S.k > 0.05; if (!rain.visible) return; if (Math.abs(S.sm - wm0) > 0.03) { wm0 = S.sm; rs.forEach((q, i) => { wet[i] = X.rain(q[0], q[1], S.sm); }); } const A = rg.attributes.position.array; rs.forEach(([lon, lat, a, b, y0], i) => { if (wet[i] < 18 || a > ((wet[i] - 12) / 300) * S.k) { A.set([0, -1, 0, 0, -1, 0], i * 6); return; } const x = xOf(lon), z = zOf(lat), y = y0 + 0.030 * (1 - ((b + S.clock * 1.5) % 1)); A.set([x, y, z, x + 0.0003, y + 0.0042, z], i * 6); }); rg.attributes.position.needsUpdate = true; };

    // ---------- 气象站 ----------
    const tint = (g, col) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, vm = std(0xffffff, { vertexColors: true });
    const post = add(mergeGeometries([tint(new THREE.CylinderGeometry(0.0007, 0.0007, 0.021, 10).translate(0, 0.0105, 0), 0xf6f3ea), tint(new THREE.SphereGeometry(0.0042, 22, 16).translate(0, 0.0235, 0), 0xd2382c), tint(new THREE.CylinderGeometry(0.0032, 0.0036, 0.0012, 20).translate(0, 0.0006, 0), 0xf6f3ea)]), vm); post.castShadow = true; post.scale.setScalar(BIG);
    const ghost = add(mergeGeometries([tint(new THREE.CylinderGeometry(0.0006, 0.0006, 0.012, 8).translate(0, 0.006, 0), 0xf6f3ea), tint(new THREE.SphereGeometry(0.0026, 16, 12).translate(0, 0.0135, 0), 0x8a8f99)]), vm); ghost.scale.setScalar(BIG);
    const dots = add(mergeGeometries([...X.CITY, { lon: 112.33, lat: 16.83 }].map((q) => tint(new THREE.CylinderGeometry(0.0017 * BIG, 0.0017 * BIG, 0.0014, 16).translate(xOf(q.lon), Math.max(TOP, yOf(q.lon, q.lat)) + 0.001, zOf(q.lat)), 0x24304a))), vm);

    // ---------- 字 ----------
    const lab = (paper, hh = 0.0108) => { const l = liveLabel(group, hh * BIG * (PH ? 1.12 : 1) * (innerHeight < 500 ? 1.3 : 1), { px: 56, paper }); l.userData.noFrame = true; l.material.fog = false; return l; };
    const nM = lab('#1f4f9e', 0.0134), nS = lab('#d9a39a', 0.0118), nW = lab('#a9b6dc', 0.0116), nZ = lab('#a9b6dc'), nN = lab('#d9c79a'), nH = lab('#d9c79a'), nE = lab('#d9cfb8', 0.0098), nX = lab(null, 0.0096), nC = X.CITY.map(() => lab(null, 0.0096)), all = [nE, nX, nM, nS, nW, nZ, nN, nH, ...nC];
    const badge = noteBadge(tag, '地形、气温、降水是真实资料（CRU CL 2.0，1961—1990 年平均，约 50 千米一格），高低夸大了很多；漠河、哈尔滨、北京、武汉、乌鲁木齐、拉萨用课本给的数校准过。风的方向大致照课本图 2.15 画，强弱和每个月吹到哪里是示意');

    // ---------- 说的话 ----------
    const MON = () => (Math.floor(S.m) % 12) + 1, say = (k, t) => { if (S.said === k || !W) return; S.said = k; tell(W.ui, t, true); };
    const talk = () => {
      if (!S.moved) return; const m = MON(); let t; if (S.mode === 'temp') t = m === 1 ? '<b>北方很冷，南方不太冷</b>。冬季风从北方大陆吹来，又冷又干，越往南越弱。深蓝的 <b>0 ℃ 线</b>大致在秦岭—淮河一带。课本上，漠河和三沙这时相差 52 ℃ 以上。' : m === 12 || m === 2 ? '冬天，风从陆地往海上吹，又冷又干。南北差得很多，深蓝的线是 0 ℃。' : m === 3 ? '天暖了，冬季风开始减弱，<b>0 ℃ 线往北退</b>。' : m <= 5 ? `${m === 4 ? '<b>0 ℃ 线退到了东北</b>' : '东部已经没有 0 ℃ 线了'}。海上来的风先到南方。` : m <= 8 ? `<b>大部分地方都热了</b>，南北差得不多。${m === 7 ? '课本上，漠河和三沙这时相差不到 11 ℃。' : ''}青藏高原和高山海拔高，还凉。风从海上吹来，又暖又湿。` : m === 9 ? '北方先凉下来，南方还热。海上来的风往南退，北方开始刮冬季风。' : '冬季风又从北方大陆吹来，<b>北方先冷</b>，0 ℃ 线往南走。';
      else t = m === 12 || m <= 2 ? '冬季风从陆地来，水汽少，<b>大部分地方雨雪都很少</b>。' : m === 3 ? '冬季风开始减弱，<b>江南先下起春雨</b>，北方还是干的。' : m === 4 || m === 5 ? '夏季风从海上带来水汽，<b>先到南方，南方先下雨</b>。北方的雨还没来。' : m === 6 ? '夏季风往北走，雨也往北推，<b>长江流域一带雨多了</b>。' : m <= 8 ? '<b>夏季风到了北方</b>，华北、东北的雨大多集中在这时候。西北离海远，夏季风到不了，还是很干。' : m === 9 ? '夏季风往南退，<b>北方的雨先少下来</b>，南方沿海还多。' : '夏季风退走了，<b>大部分地方雨少了</b>，海南、台湾等地雨还不少。';
      say(`${S.mode}${m}`, t);
    };
    const where = (q) => q.name || `${Math.round(q.lat)}°N，${Math.round(q.lon)}°E`;
    const mark = () => { const see = (k) => { if (!S.saw[k]) { S.saw[k] = 1; drawLog(); } }, m = MON(); if (S.mode === 'temp') { if (m === 1 && S.moved) see('cold'); if (m === 7) see('hot'); } else { if (m >= 4 && m <= 5) S.south = true; if (m >= 7 && m <= 8 && S.south) see('push'); } if (S.placed) { const k = X.why(P).k; if (k) see(k); } if (!S.done && S.saw.hot && S.saw.push && (S.saw.nw || S.saw.high)) { S.done = true; W?.ui.unlock(); } };

    // ---------- 侧栏 ----------
    const drawChart = () => {
      if (!W) return; const k = W.chart, g = k.getContext('2d'), w = k.width, H = k.height, x0 = 62, x1 = w - 62, B = H - 34, T0 = 14, x = (i) => mix(x0, x1, i / 12), yt = (t) => B - ((t + 32) / 68) * (B - T0), yp = (p) => B - (Math.min(p, 340) / 340) * (B - T0); g.clearRect(0, 0, w, H); g.font = `500 20px ${F}`; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const t of [-30, -15, 0, 15, 30]) { g.strokeStyle = t ? '#e4dcc9' : 'rgba(63,95,176,0.55)'; g.lineWidth = t ? 1.5 : 2.5; g.beginPath(); g.moveTo(x0, yt(t)); g.lineTo(x1, yt(t)); g.stroke(); g.fillStyle = HOT; g.textAlign = 'right'; g.fillText(`${t}`, x0 - 8, yt(t)); } for (const p of [0, 100, 200, 300]) { g.fillStyle = WET; g.textAlign = 'left'; g.fillText(`${p}`, x1 + 8, yp(p)); }
      const bw = (x1 - x0) / 12; P.P.forEach((p, i) => { g.fillStyle = 'rgba(47,125,196,0.72)'; g.fillRect(x(i) + 5, yp(p), bw - 10, B - yp(p)); }); if (S.old) { g.strokeStyle = 'rgba(70,80,100,0.75)'; g.lineWidth = 2; g.setLineDash([5, 4]); S.old.P.forEach((p, i) => g.strokeRect(x(i) + 5, yp(p), bw - 10, B - yp(p))); }
      const line = (T, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); T.forEach((t, i) => g.lineTo(x(i + 0.5), yt(t))); g.stroke(); }; if (S.old) line(S.old.T, 'rgba(70,80,100,0.75)', 3); g.setLineDash([]); line(P.T, HOT, 5);
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x(S.m), T0); g.lineTo(x(S.m), B); g.stroke(); g.fillStyle = '#4b5263'; g.textAlign = 'center'; for (let i = 0; i < 12; i++) g.fillText(`${i + 1}`, x(i + 0.5), H - 15);
      const num = (t) => `${Math.round(t)}`.replace('-', '−').replace(/^−0$/, '0'), row = (q, b) => `<span style="${b ? 'font-weight:700' : 'color:#6b6454'}">${where(q)}</span>　1 月 ${num(q.T[0])} ℃，7 月 ${num(q.T[6])} ℃，相差 ${(q.T[6] - q.T[0]).toFixed(0)} ℃；一年 ${X.CITY.find((e) => e.n === q.name)?.p || Math.round(q.sum / 10) * 10} 毫米`; W.read.innerHTML = `${row(P, true)}<br>${X.why(P).t}${S.old ? `<br>${row(S.old)}（虚线）` : ''}`; const a = X.sun(45.77, S.m), b = X.sun(23.15, S.m), f = (q) => `正午太阳高 ${Math.round(q.alt)}°，白天 ${q.day.toFixed(1)} 小时`; W.sun.innerHTML = `<b>${MON()} 月的太阳</b>　哈尔滨：${f(a)}<br>　　　　　　　广州：${f(b)}`; W.sun.style.display = S.mode === 'temp' ? '' : 'none';
    };
    const drawLog = () => { if (W) W.log.replaceChildren(...SEEN.map(([k, t]) => h('span', { style: `display:inline-block;margin:0 10px 2px 0;font-size:13px;${S.saw[k] ? '' : 'opacity:.45'}` }, `${S.saw[k] ? '✓' : '○'} ${t}`))); }, drawAct = () => { if (W) W.act.btns[0].textContent = S.play ? '停一停' : '往后走'; };

    // ---------- 学生做的事 ----------
    const setM = (m) => { const from = S.m, to = clamp(m, 0, 11.99), n = Math.max(1, Math.ceil(Math.abs(to - from) / 0.5)); S.moved = true; for (let i = 1; i <= n; i++) { S.m = from + ((to - from) * i) / n; mark(); } drawChart(); talk(); };
    const setMode = (k) => { if (k === S.mode) return; S.mode = k; S.moved = true; S.said = ''; mark(); drawChart(); talk(); sfx.ding(560, { gain: 0.03 }); };
    const setAt = (lon, lat, keep = false) => { const q = X.place(lon, lat); if (!keep) S.old = S.base || P; S.lon = q.lon; S.lat = q.lat; P = q; S.placed = true; mark(); drawChart(); };
    const city = (q) => { if (Math.hypot(q.lon - S.lon, q.lat - S.lat) < 0.3) return; S.base = P; setAt(q.lon, q.lat); S.base = null; sfx.ding(660, { gain: 0.03 }); };
    const reset = () => { Object.assign(S, fresh(), { south: false, placed: false, base: null }); P = X.place(S.lon, S.lat); W?.seg.set(0); W?.ui.relock?.(); drawLog(); drawAct(); drawChart(); say('start', START); };

    // ---------- 每一帧 ----------
    const layout = (d) => {
      if (S.play) { const m = S.m + d * 0.8; if (m >= 12) { S.m = 0; setM(0); } else setM(m); } if (W && (S.play || document.activeElement !== W.time.input)) W.time.set(Math.round(S.m * 100));
      { let e = S.m - S.sm; if (S.play && e < -6) S.sm = S.m; else S.sm += e * Math.min(1, d ? d * 7 : 1); } S.k += ((S.mode === 'rain' ? 1 : 0) - S.k) * Math.min(1, d * 5); U.uM.value = S.sm; U.uK.value = S.k; U.uC.value = S.clock; blow(d); pour();
      const px = xOf(S.lon), pz = zOf(S.lat), py = yOf(S.lon, S.lat); post.position.set(px, S.drag ? py + 0.004 : py, pz); ghost.visible = !!S.old; if (S.old) ghost.position.set(xOf(S.old.lon), yOf(S.old.lon, S.old.lat), zOf(S.old.lat));
      const i = Math.min(11, Math.floor(S.m)), val = S.mode === 'temp' ? `${Math.round(P.T[i])} ℃`.replace('-', '−') : `${Math.round(P.P[i])} 毫米`; nM.set([[`${MON()} 月`, '#1f4f9e', 800], [S.mode === 'temp' ? '气温' : '降水', INK, 600]]).show(true); nM.position.set(0, 0.108, ZB); nS.set([[S.placed ? `${P.name || ''} ${val}`.trim() : `${P.name} ${val}　拖我`, S.mode === 'temp' ? HOT : WET, 800]]).show(true); nS.align = P.name === '哈尔滨' ? 0.22 : 0.5; nS.position.set(px, py + (P.name === '哈尔滨' ? 0.031 : 0.0345) * BIG, pz);
      const w = X.winter(S.sm); nW.set([[w > 0.5 ? '冬季风：冷、干' : '夏季风：暖、湿', w > 0.5 ? COLD : HOT, 800]]).show(w > 0.55 || (w < 0.2 && X.front(S.sm) > 24 && S.sm < 8.9)); if (w > 0.5) nW.position.set(xOf(108), TOP + 0.034, zOf(45)); else nW.position.set(xOf(126), TOP + 0.02, zOf(26));
      nZ.set([['0 ℃ 线', '#1a389e', 800]]); const z0 = X.zero(118, S.sm); nZ.show(S.mode === 'temp' && z0 !== null && z0 < 50 && w > 0.3); if (z0) nZ.position.set(xOf(119.5), TOP + 0.014, zOf(z0)); nN.set([['夏季风到不了', '#7a5618', 800]]).show(S.mode === 'rain' && X.front(S.sm) > 33); nN.position.set(xOf(93), TOP + 0.03, zOf(40.5)); nH.set([['高原，海拔高', '#7a5618', 800]]).show(S.mode === 'temp' && w < 0.2 && X.front(S.sm) > 28 && P.z < 3000); nH.position.set(xOf(89), TOP + 0.044, zOf(33.5));
      nE.align = 0; nE.set([['东亚局部地形示意，不是中国地图', '#4b5263', 600]]).show(true); nE.position.set(XL + (PH ? 0.045 : 0.004), 0.001, ZF + 0.02); nX.align = -0.04; nX.set([['三沙（永兴岛）', INK, 700]]).show(!PH || (S.mode === 'temp' && [1, 7].includes(MON()))); nX.position.set(xOf(112.33), TOP + 0.004, zOf(16.83));
      X.CITY.forEach((q, j) => { const near = Math.hypot(q.lon - S.lon, q.lat - S.lat) < 0.8; nC[j].align = ['北京', '乌鲁木齐', '漠河'].includes(q.n) ? 1.06 : -0.04; nC[j].set([[q.n, INK, 700]]).show(!near && (!PH || ['北京', '广州'].includes(q.n) || (q.n === '漠河' && S.mode === 'temp' && [1, 7].includes(MON())))); nC[j].position.set(xOf(q.lon), yOf(q.lon, q.lat) + 0.0035, zOf(q.lat)); }); badge.loc(group, PH ? XL + 0.01 : XR - 0.006, PH ? 0.002 : 0.03, PH ? ZF + 0.02 : ZB + 0.004);
    };

    // ---------- 手 ----------
    const cv = () => document.getElementById('c'), cur = (s) => { const q = cv(); if (q) q.style.cursor = s; }, ray = new THREE.Ray(), inv = new THREE.Matrix4(), local = (rc) => { group.updateWorldMatrix(true, false); return ray.copy(rc.ray).applyMatrix4(inv.copy(group.matrixWorld).invert()); }, land = (r) => { let y = TOP + 0.01, p = null; for (let i = 0; i < 7; i++) { const t = (y - r.origin.y) / r.direction.y; p = r.at(t, new THREE.Vector3()); y = mix(y, yOf(clamp(lonOf(p.x), X.W, X.E), clamp(latOf(p.z), X.S, X.N)), 0.75); } return p; };
    const onPost = (r) => r.distanceToPoint(v.set(xOf(S.lon), yOf(S.lon, S.lat) + 0.017 * BIG, zOf(S.lat))) < 0.0125 * BIG || r.distanceToPoint(v.set(xOf(S.lon), yOf(S.lon, S.lat) + 0.0345 * BIG, zOf(S.lat))) < 0.009 * BIG, onCity = (r) => X.CITY.find((q) => r.distanceToPoint(v.set(xOf(q.lon), yOf(q.lon, q.lat) + 0.002, zOf(q.lat))) < 0.0075 * BIG);
    const pointer = {
      down(rc) { const r = local(rc); if (onPost(r)) { S.drag = true; S.base = P; cur('grabbing'); return true; } const q = onCity(r); if (q) { city(q); return true; } return false; },
      move(rc) { const r = local(rc); if (!S.drag) { cur(onPost(r) ? 'grab' : onCity(r) ? 'pointer' : ''); return false; } r.origin.y -= 0; const p = land(r), lon = clamp(lonOf(p.x), X.W + 0.6, X.E - 0.6), lat = clamp(latOf(p.z), X.S + 0.6, X.N - 0.6); if (X.isLand(lon, lat)) setAt(lon, lat); return true; },
      up() { if (!S.drag) return false; S.drag = null; S.base = null; cur(''); return true; },
    };
    layout(0); group.traverse((o) => { for (const m of [].concat(o.material || [])) m.fog = false; });

    const need = (t, f) => ({ name: `核对：${t}`, run: () => { if (!f()) throw new Error(JSON.stringify([S.m, S.mode, P.name, S.saw])); } }), go = (n) => city(X.CITY.find((q) => q.n === n));
    return {
      debug: { S, X, setM, setMode, setAt, go, P: () => P, at: (lon, lat, up = 0) => [xOf(lon), yOf(lon, lat) + up, zOf(lat)], qa: [
        { name: '拖到 7 月', run: () => setM(6.5), wait: 1.4 }, need('夏天都热', () => S.saw.hot && P.T[6] > 20), { name: '看降水，4 月', run: () => { setMode('rain'); setM(3.6); }, wait: 1.4 }, { name: '7 月', run: () => setM(6.6), wait: 1.4 }, need('雨往北推', () => S.saw.push), { name: '到乌鲁木齐', run: () => go('乌鲁木齐'), wait: 1 }, { name: '到拉萨', run: () => go('拉萨'), wait: 1 }, need('高原', () => S.saw.high && S.old.name === '乌鲁木齐'),
        { name: '到吐鲁番一带', run: () => setAt(89.2, 42.9), wait: 1 }, need('西北少雨，可以对照课本了', () => S.saw.nw && S.done), { name: '1 月气温', run: () => { setMode('temp'); setM(0.5); }, wait: 1.4 }, { name: '重来', run: () => W.act.btns[1].click(), wait: 1.2 }, need('全部还原', () => S.m === 0.5 && P.name === '哈尔滨' && !S.old && !Object.keys(S.saw).length),
      ] },
      group, card: false, emerge: 'flat',
      size: { w: 0.38, d: 0.28, h: 0.1 }, view: { elev: PH ? 42 : 38, azim: PH ? 0 : 8, lookY: 0.3, frameMargin: PH ? 1.1 : 1.04 }, pointer,
      save: () => ({ m: S.m, mode: S.mode, lon: S.lon, lat: S.lat, old: S.old, saw: { ...S.saw }, done: S.done, moved: S.moved, south: S.south, placed: S.placed }),
      restore: (o) => { Object.assign(S, { ...o, saw: { ...o.saw }, play: false, said: '', base: null }); P = X.place(S.lon, S.lat); W?.seg.set(S.mode === 'rain' ? 1 : 0); drawLog(); drawChart(); talk(); if (S.done) W?.ui.unlock(); },
      mount(ui) {
        const chart = h('canvas', { width: 680, height: 250, style: 'width:100%;display:block;margin:2px 0 2px' }), read = h('div', { style: 'font-size:12.5px;line-height:1.55;margin:0 0 8px;letter-spacing:0' }), log = h('div', { style: 'margin:8px 0 0' }), sunRow = h('div', { style: 'font-size:12.5px;line-height:1.5;margin:0 0 8px;color:#4b5263;letter-spacing:0' }), time = slider('月份', { min: 0, max: 1199, value: 50, fmt: (q) => `${Math.floor(q / 100) + 1} 月`, onInput: (q) => { S.play = false; drawAct(); setM(q / 100); } }), sg = seg('', ['看气温', '看降水'], (_, i) => setMode(i ? 'rain' : 'temp'), { value: 0 });
        const act = buttons([{ text: '往后走', ghost: true, onClick: () => { S.play = !S.play; drawAct(); } }, { text: '重来', ghost: true, onClick: reset }]);
        ui.controls.append(sg.el, time.el, h('div', { style: 'font-size:12.5px;color:#6b6454', html: `气象站这里的一年　<span style="color:${HOT}">━</span> 气温（℃）　<span style="color:${WET}">▆</span> 降水（毫米）` }), chart, read, sunRow, act.el, log); W = { ui, sun: sunRow, chart, read, log, time, act, seg: sg }; drawLog(); drawAct(); drawChart(); layout(0); ui.status(START); S.said = 'start';
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; layout(d); all.forEach((l) => l.tick(d)); },
      dispose() { all.forEach((l) => l.material.map?.dispose()); tex.dispose(); },
    };
  },
};
