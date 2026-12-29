// 高中地理 必修第一册 第六章第一节 气象灾害 · 洪涝（课本第 100–101 页，图 6.1、图 6.2、图 6.3 和望谟山洪案例）。
//
// 一个问题：武汉连着下了一周的雨，城泡了好多天；望谟的暴雨只下了两个小时，房子就被冲垮。同样是洪涝，为什么这么不一样？
// 一整块地从山里到平原，正面切开。过程按先后演：
//   雨落在山坡上 → 顺着一条条沟往谷底汇 → 山溪猛涨、流得很快（山洪）→ 水出了山汇进大江，江面一天天涨高
//   → 江面高过了堤后的低地，城里的雨水流不出去（内涝）→ 再涨就漫过低岸、漫过大堤（江河泛滥）。
// 学生把“你家”放在不同的地方，再下两种雨，自己看出：降水和地形一起决定水怎么来、来多快、泡多久。
// 教学示意：竖直方向夸大了很多，城和村子是虚构的，数值见 kit/flood.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import strataJpg from './data/tex/strata-side.jpg';
import { seg, slider, buttons } from './kit/ui.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { liveLabel } from './kit/livelabel.js';
import { cloudBank } from './kit/cloudbank.js';
import * as F from './kit/flood.js';
import { M, XL, XR, ZB, ZF, LINE, TAN, LENGTH, near, base, FLAT, height, rise, isCity, gullyK, sm, DIKE_D, levelAt, upAt } from './kit/floodland.js';
import { h } from '../ui/Panel.js';

const rnd = (() => { let s = 23; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const FN = '"PingFang SC", "Songti SC", sans-serif', INK = '#24304a', BLUE = '#1f4f9e', RED = '#c2322a', COL = { mt: '#c0562a', pl: '#2f5fb0', city: '#7b4fa0' };
const START_TXT = '左边是山，右边是平原。先按<b>开始下雨</b>：山里突然下两个小时的暴雨，看水往哪里去。', HOME0 = [-0.105, -0.0185];
const BIG = innerWidth <= 760 ? 1.3 : 1, spd = (v) => (v >= 3 ? `每秒约 ${Math.round(v)} 米，人站不住` : v >= 0.6 ? `每秒约 ${Math.round(v)} 米` : '几乎不动');

export default {
  id: 'flood',
  fig: '图6.1',
  title: '洪涝',
  flow: 'explore',
  ask: '2016 年，武汉一周下了 580 多毫米的雨，大水围城，有些低洼的地方泡了好多天；2011 年，贵州望谟的暴雨 2 小时超过 300 毫米，沿河的房子被冲倒。都是洪涝，为什么这么不一样？',
  need: '山里的暴雨、连着下的雨，各下一场，看水从哪里来、来得多快、泡多久；把“你家”换个地方再试',
  conclusion: {
    page: 104,
    quote: '洪涝灾害是因连续性的降水或短时强降水导致江河洪水泛滥，或积水淹没低洼土地，造成财产损失和人员伤亡的一种灾害。洪涝灾害多发区的分布主要受气候因素和地形因素的影响。……从地形因素看，沿河、沿海地势低洼地区常受洪涝威胁。……与平原地区洪涝相比，山洪历时短，洪水流速快，危害更严重。',
    why: '课本说，洪涝多发区主要看气候和地形：季风气候区这样雨多又集中的地方容易有，沿河、沿海的低洼地方常受威胁。水往低处走，雨怎么下、地是什么样，决定了水怎么来。<b>山里</b>坡陡、路短，两个小时的暴雨几乎同时汇到窄窄的谷底，水一下子涨几米，流得又急，能冲倒房子；雨停以后很快也就退了，所以历时短、流速快。<b>平原</b>上地势低平，大江接着整个流域的水，连着下好几天，江面才一天天涨上来，雨停了还会接着涨。江面一旦高过堤后的低地，城里的雨水就流不进江里，只能靠水泵一点点抽，低洼的地方一泡就是好多天；再涨，就会漫过江岸、漫过大堤。<br>课本点出了武汉在汉江和长江交汇处、地势低平、人口密集；江水顶住城里排水这一步，是活页的补充。',
    src: '课本第 100–101 页 · 第六章 第一节 气象灾害',
  },

  create({ tag }) {
    const group = new THREE.Group(), fresh = () => ({ k: 'flash', D: 7, t: 0, play: false, home: [...HOME0], runs: [], guess: null, used: false });
    const S = { ...fresh(), clock: 0, held: false, said: '', near: 0, crash: 0, stage: 0 };
    let W = null, R = F.solve('flash');
    const lit = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.9, ...o }), box = (w, hh, d) => new THREE.BoxGeometry(w, hh, d);
    const add = (geo, m, x = 0, y = 0, z = 0, p = group) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; }, H = (x, z) => height(x, z), DOWN = Math.PI;

    // ---- 地：一张网格，每个点记着离河多远、归哪片水 ----
    const NX = 280, NZ = 175, pos = [], aW = [], aF = [], col = [], ix = [], c = new THREE.Color(), c2 = new THREE.Color();
    const info = (x, z) => { const q = near(x, z), y = height(x, z, q); return { q, y, w: [y, q.b, q.m, isCity(q) ? 1 : 0], f: [q.s * LENGTH, q.d, gullyK(x, q.d)] }; };
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = XL + ((XR - XL) * i) / NX, z = ZB + ((ZF - ZB) * j) / NZ, o = info(x, z), q = o.q, a = Math.abs(q.d), mt = o.w[2], up = rise(x, z, q); pos.push(x, o.y, z); aW.push(...o.w); aF.push(...o.f);
      const plain = q.d > 0 ? ((Math.floor(x * 95) + Math.floor(z * 70)) & 1 ? 0x9cbf56 : 0xc3c667) : 0xb9c792; c.set(plain).lerp(c2.set(up > 12 ? 0x4f8a4a : 0x74a457), mt); if (a < (mt > 0.5 ? 0.0055 : 0.0125)) c.set(q.d < 0 && mt < 0.5 ? 0xb9b3a2 : 0xa08a62); else if (!isCity(q) && q.d < 0 && mt < 0.4) c.set(0xa9a48c); if (q.d < 0 && Math.abs(a - DIKE_D) < 0.0062) c.lerp(c2.set(Math.abs(a - DIKE_D) < 0.0016 ? 0xd8d2c2 : a - DIKE_D > -0.0015 ? 0x86a95a : 0xb9b3a2), 1 - sm(0.2, 0.55, mt));
      c.offsetHSL(0, 0, (rnd() - 0.5) * 0.02); col.push(c.r, c.g, c.b); if (i && j) { const n = NX + 1, k = j * n + i; ix.push(k - n - 1, k - 1, k - n, k - n, k - 1, k); }
    }
    const land = new THREE.BufferGeometry(); land.setIndex(ix); land.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); land.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); land.setAttribute('aW', new THREE.Float32BufferAttribute(aW, 4)); land.setAttribute('aF', new THREE.Float32BufferAttribute(aF, 3)); land.computeVertexNormals();
    const U = { mt: { value: 0 }, pl: { value: 0 }, ci: { value: 0 }, mark: { value: new THREE.Vector3() }, t: { value: 0 }, run: { value: new THREE.Vector2() }, fast: { value: 0 }, mud: { value: 0 }, rain: { value: 0 } };
    const LV = `float lvl(vec4 w){ return mix(w.y + ${M} * mix(pl, mt, w.z), ${(FLAT + F.LOW * M).toFixed(5)} + ${M} * ci, w.w); }`;
    const ground = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }); ground.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uMark: U.mark, uT: U.t, uRun: U.run, uMt: U.mt }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; attribute vec3 aF; varying vec4 vW4; varying vec3 vF3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW4 = aW; vF3 = aF;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW4; varying vec3 vF3; uniform vec3 uMark; uniform float uT, uMt; uniform vec2 uRun;').replace('#include <color_fragment>', `#include <color_fragment>
        { float a = abs(vF3.y), top = mix(vW4.y + ${M} * mix(uMark.y, uMark.x, vW4.z), ${(FLAT + F.LOW * M).toFixed(5)} + ${M} * uMark.z, vW4.w), wetd = (1.0 - smoothstep(top - 0.0006, top + 0.0004, vW4.x)) * step(0.0125 * (1.0 - vW4.z) + 0.005 * vW4.z, a);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.37, 0.24), wetd * 0.85);          // 水退了留下泥沙
          float run = mix(uRun.y, uRun.x, vW4.z), g = smoothstep(0.55, 0.95, vF3.z), row = floor(vF3.x * 500.0), f = fract(a * 45.0 + uT * 1.6 + fract(sin(row * 12.9) * 437.5)), dash = smoothstep(0.0, 0.5, f) * (1.0 - smoothstep(0.7, 1.0, f));
          float sheet = smoothstep(0.35, 1.0, fract(a * 80.0 + uT * 2.2 + fract(sin(row * 7.7) * 91.3))) * 0.4;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.80, 0.92), clamp(run * vW4.z * smoothstep(0.02, 0.03, a) * (g * (0.45 + 0.55 * dash) + sheet), 0.0, 0.95)); }`); };          // 雨水顺着坡往下流，进了小沟汇成一股股
    const landMesh = add(land, ground);
    // 四面的土，前面这一面能看见江和城的高低
    { const tex = new THREE.TextureLoader().load(strataJpg); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; const side = lit(0xc4b293, { map: tex, side: THREE.DoubleSide }), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), X = (u) => XL + (XR - XL) * u, Z = (u) => ZB + (ZF - ZB) * u;
      const wall = (pts) => { const p = [], uv = [], id = []; pts.forEach(([x, z], i) => { const y = H(x, z); p.push(x, y, z, x, 0, z); uv.push(i / 24, y / 0.06, i / 24, 0); if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); w.setIndex(id); w.computeVertexNormals(); return w; };
      for (const w of [line(NX, (u) => [X(u), ZF]), line(NZ, (u) => [XL, Z(u)]), line(NX, (u) => [X(1 - u), ZB]), line(NZ, (u) => [XR, Z(1 - u)])]) add(wall(w), side); }

    // 大堤单独沿着江扫一遍，边是顺的
    { const p = [], cc = [], id = [], K = 19, i0 = 84; for (let i = i0; i <= 240; i++) for (let k = 0; k <= K; k++) { const d = -(0.0082 + (0.0182 * k) / K), t = TAN[i], x = LINE[i].x - t.z * d, z = LINE[i].z + t.x * d, q = near(x, z), a = Math.abs(d) - DIKE_D; p.push(x, height(x, z, { ...q, d }) + (z <= ZF && k > 0 && k < K ? 0.0006 * sm(0.75, 0.4, q.m) - 0.0009 * sm(0.4, 0.75, q.m) : -0.0014), Math.min(z, ZF)); { const dk = Math.abs(a) < 0.0022 ? 0xd8d2c2 : a > 0 ? 0x86a95a : 0xb9b3a2; c.set(0xb9c792).lerp(c2.set(0x74a457), q.m).lerp(c2.set(dk), 1 - sm(0.2, 0.55, q.m)); } cc.push(c.r, c.g, c.b); if (i > i0 && k) { const n = K + 1, v = (i - i0) * n + k; id.push(v - n - 1, v - n, v - 1, v - n, v, v - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.setIndex(id); g.computeVertexNormals(); add(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })).raycast = () => {}; }

    // ---- 水：同一张网格抬到水位那么高，比地低的地方不画 ----
    const wm = (cut) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: cut ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: cut, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `uniform float mt, pl, ci; attribute vec4 aW; attribute vec3 aF; ${cut ? 'attribute float aTop;' : ''} varying float vD; varying vec4 vW4; varying vec3 vF3; varying vec3 vP; ${LV} void main(){ float L = lvl(aW); vD = L - aW.x; vW4 = aW; vF3 = aF; vec3 p = position; p.y = ${cut ? 'mix(aW.x, max(L, aW.x), aTop)' : 'max(L, aW.x - 0.004)'}; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float t, fast, mud, rain; varying float vD; varying vec4 vW4; varying vec3 vF3; varying vec3 vP;
        float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
        void main(){ if (vD < ${cut ? '0.00012' : '-0.0015'}) discard; float m = vW4.z, city = vW4.w, dm = vD / ${M};
          vec3 clear = mix(vec3(0.35, 0.60, 0.70), vec3(0.16, 0.38, 0.55), smoothstep(0.5, 4.0, dm)), dirty = mix(vec3(0.72, 0.58, 0.40), vec3(0.55, 0.41, 0.27), smoothstep(0.3, 4.0, dm)); vec3 c = mix(clear, dirty, mud * mix(mix(0.75, 1.0, m), 0.35, city));
          float v = mix(0.02, 0.05 + 0.16 * fast, m) * (1.0 - city), s = ns(vec2((vF3.x - t * v) * mix(90.0, 55.0, m), vF3.y * mix(420.0, 700.0, m))), s2 = ns(vec2((vF3.x - t * v * 1.3) * 190.0, vF3.y * 900.0 + 7.0));
          float foam = smoothstep(0.62, 0.9, s * 0.65 + s2 * 0.45) * (1.0 - city) * mix(0.35, 0.35 + 0.65 * fast, m); c = mix(c, vec3(0.97, 0.96, 0.93), foam); c += city * 0.05 * (ns(vP.xz * 220.0 + t * 0.4) - 0.5);
          ${cut ? 'c *= 0.86;' : `if (rain > 0.0) { vec2 g = vP.xz * 260.0, i = floor(g), f = fract(g) - 0.5; float k = fract(t * 1.4 + h1(i)), r = length(f - 0.2 * (vec2(h1(i + 3.0), h1(i + 9.0)) - 0.5)); c += rain * 0.35 * (1.0 - k) * (1.0 - smoothstep(0.02, 0.07, abs(r - k * 0.4))); }`}
          float a = ${cut ? '0.92' : 'mix(0.55, 0.94, smoothstep(0.1, 1.6, max(dm, 0.0)))'}; float edge = ${cut ? '0.0' : '1.0 - smoothstep(0.0, 0.25, dm)'}; c = mix(c, vec3(0.95), edge * 0.35); gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }` });
    const water = new THREE.Mesh(land, wm(false)); water.renderOrder = 3; water.raycast = () => {}; group.add(water);
    { const strip = (pts) => { const p = [], w = [], f = [], tp = [], id = []; pts.forEach(([x, z], i) => { const o = info(x, z); for (const k of [0, 1]) { p.push(x, o.y, z); w.push(...o.w); f.push(...o.f); tp.push(k); } if (i) id.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 4)); g.setAttribute('aF', new THREE.Float32BufferAttribute(f, 3)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(tp, 1)); g.setIndex(id); return g; };
      for (const p of [Array.from({ length: 461 }, (_, i) => [XL + ((XR - XL) * i) / 460, ZF + 0.0002]), Array.from({ length: 200 }, (_, i) => [XR + 0.0002, ZB + ((ZF - ZB) * i) / 199])]) { const o = new THREE.Mesh(strip(p), wm(true)); o.renderOrder = 4; o.frustumCulled = false; o.raycast = () => {}; group.add(o); } }

    // 江面有多高：切面上拉一条虚线，一直拉到城那边
    const lineM = new THREE.MeshBasicMaterial({ color: 0x1f4f9e, transparent: true, opacity: 0, depthTest: false }), levelL = add(mergeGeometries(Array.from({ length: 26 }, (_, i) => box(0.0036, 0.0009, 0.0004).translate(0.034 + i * 0.0062, 0, 0))), lineM, 0, 0, ZF + 0.001); levelL.renderOrder = 6; levelL.raycast = () => {}; levelL.userData.noFrame = true;
    // ---- 树、村子、城、农田 ----
    const O = new THREE.Object3D(), inst = (geo, m, list) => { const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach(([x, z, k = 1, y = H(x, z), ry = 0], i) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(k); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.frustumCulled = false; im.raycast = () => {}; group.add(im); return im; };
    const crown = mergeGeometries([new THREE.IcosahedronGeometry(0.0031, 1).translate(0, 0.0058, 0), new THREE.IcosahedronGeometry(0.0022, 1).translate(0.0016, 0.0044, 0.0008)]), trunk = new THREE.CylinderGeometry(0.00035, 0.0005, 0.004, 5).translate(0, 0.002, 0), T1 = [], T2 = [];
    for (let i = 0; i < 2200 && T1.length < 230; i++) { const x = XL + 0.004 + rnd() * 0.2, z = ZB + 0.004 + rnd() * (ZF - ZB - 0.008), q = near(x, z), a = Math.abs(q.d); if (q.m > 0.6 && a > 0.034 && gullyK(x, q.d) < 0.55) T1.push([x, z, 0.65 + rnd() * 0.5]); }
    for (let i = 0; i < 400 && T2.length < 34; i++) { const x = 0.07 + rnd() * 0.126, z = ZB + 0.006 + rnd() * 0.24, q = near(x, z); if (isCity(q) && q.d < -0.03 && (rise(x, z, q) > 3.4 || rnd() < 0.12) && z < 0.115) T2.push([x, z, 0.6 + rnd() * 0.4]); }
    for (const [l, cc] of [[T1, 0x3f8047], [T2, 0x5b9a4e]]) { inst(crown, lit(cc), l); inst(trunk, lit(0x6d5540), l); }
    const roofG = (w, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.0004, 0); s.lineTo(0, w * 0.42); s.lineTo(w / 2 + 0.0004, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d + 0.0008, bevelEnabled: false }).translate(0, 0, -d / 2 - 0.0004); };
    const house = (wallC, roofC, k = 1, hh = 0.0046) => { const g = new THREE.Group(), w = 0.0068 * k, d = 0.0084 * k; add(box(w, hh + 0.004, d), lit(wallC), 0, hh / 2 - 0.002, 0, g); add(roofG(w, d), lit(roofC), 0, hh, 0, g); add(box(0.0016, 0.0026, 0.0003), lit(0x6d4a34), 0, 0.0013, d / 2 + 0.0001, g); for (const x of [-0.0022, 0.0022]) add(box(0.0012, 0.0012, 0.0003), lit(0x7fa3bd), x * k, 0.0027, d / 2 + 0.0001, g); g.traverse((o) => { o.raycast = () => {}; }); return g; };
    const alongAt = (s, d) => { const i = clamp(Math.round(s * 240), 0, 240), p = LINE[i], t = TAN[i]; return [p.x - t.z * d, p.z + t.x * d, Math.atan2(-t.z, t.x)]; };          // 河边：第 s 段、离河 d
    const village = [[0.15, -0.012], [0.19, -0.0165], [0.225, -0.0115], [0.302, -0.0125], [0.325, -0.0215], [0.24, -0.037, 1], [0.33, -0.037, 1]].map(([s, d, high]) => { const [x, z, a] = alongAt(s, d), g = house(0xf1e9da, 0x5f6470, 0.95); g.position.set(x, H(x, z), z); g.rotation.y = a + (d < 0 ? 0 : Math.PI); group.add(g); return { g, x, z, y: g.position.y, a: g.rotation.y, high, s, d, q: near(x, z), up: upAt(x, z) }; });
    const bridge = (() => { const [x, z, a] = alongAt(0.265, 0), g = new THREE.Group(); g.position.set(x, base(LINE[64].x) + 3.6 * M, z); g.rotation.y = a; group.add(g); add(box(0.0062, 0.0008, 0.03), lit(0xcfc6b4), 0, 0, 0, g); for (const s of [-1, 1]) add(box(0.0005, 0.0014, 0.03), lit(0xa9a08e), s * 0.0029, 0.001, 0, g); for (const p of [-0.0062, 0.0062]) add(box(0.004, 0.009, 0.0012), lit(0xb8ae9a), 0, -0.0045, p, g); return { g, y: g.position.y, k: 0 }; })();
    // 城：楼房一排排，最低的地方是体育场（图 6.1）
    const wins = new THREE.InstancedMesh(box(0.0011, 0.0011, 0.0002), lit(0x6f8ba6), 700); let wn = 0; const STAD = [0.112, 0.052], put = (x, z, w, hh, d, cc) => { const y = Math.min(H(x - w / 2, z), H(x + w / 2, z), H(x, z - d / 2), H(x, z + d / 2)); add(box(w, hh + 0.002, d), lit(cc), x, y + hh / 2 - 0.001, z); add(box(w + 0.0005, 0.0006, d + 0.0005), lit(0x9a948a), x, y + hh, z); for (let yy = 0.0024; yy < hh - 0.001; yy += 0.0026) for (let u = -w / 2 + 0.0014; u < w / 2 - 0.0008 && wn < 700; u += 0.0023) { O.position.set(x + u, y + yy, z + d / 2 + 0.0001); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); wins.setMatrixAt(wn++, O.matrix); } };
    const blds = [], cols = [0xd9cdb8, 0xc9d2da, 0xe0c3a8, 0xd2d0c2, 0xbfcbd6]; for (let x = 0.076; x < 0.194; x += 0.0232) for (let z = -0.076; z < 0.105; z += 0.0245) { const q = near(x, z); if (!isCity(q) || q.d > -0.032 || Math.hypot((x - STAD[0]) / 0.028, (z - STAD[1]) / 0.024) < 1 || rnd() < 0.12) continue; const far = z < 0, bx = x + (rnd() - 0.5) * 0.002, bz = z + (rnd() - 0.5) * 0.002; blds.push([bx, bz]); put(bx, bz, 0.0085 + rnd() * 0.003, (far ? 0.011 : 0.006) + rnd() * (far ? 0.013 : 0.007), 0.0085, cols[Math.floor(rnd() * 5)]); }
    wins.count = wn; wins.frustumCulled = false; wins.raycast = () => {}; group.add(wins);
    { const g = new THREE.Group(); g.position.set(STAD[0], H(...STAD) + 0.0001, STAD[1]); g.scale.set(1.25, 1, 1); group.add(g); const ring = new THREE.LatheGeometry([[0.0125, 0], [0.0125, 0.0012], [0.0175, 0.0052], [0.0182, 0.0052], [0.0182, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 56), cc = []; const p = ring.attributes.position; for (let i = 0; i < p.count; i++) { const an = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); c.set(r > 0.0178 ? 0xe8e4da : Math.floor((an + Math.PI) * 5) & 1 ? 0xb9473c : 0x4d7fb0); cc.push(c.r, c.g, c.b); } ring.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); add(ring, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), 0, 0, 0, g); add(new THREE.CircleGeometry(0.0124, 48).rotateX(-Math.PI / 2), lit(0x6fae52), 0, 0.00025, 0, g); add(new THREE.RingGeometry(0.0098, 0.0122, 48).rotateX(-Math.PI / 2), lit(0xb9573f), 0, 0.0004, 0, g); g.traverse((o) => { o.raycast = () => {}; }); }

    // ---- 你家：抓起来，放到别处 ----
    const home = house(0xfff7ea, 0xd2382c, 1.35, 0.006), pad = add(box(0.0125, 0.012, 0.0145), lit(0xbdb199), 0, -0.0062, 0, home); pad.raycast = () => {}; group.add(home); const pick = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = 0.006; pick.userData.pick = true; pick.userData.noFrame = true; home.add(pick);
    let hq = null, hUp = 0, hRot = 0;
    const setHome = (x, z) => { S.home = [x, z]; hq = near(x, z); hUp = upAt(x, z, hq); hRot = hq.m > 0.5 && hq.d < 0 ? alongAt(hq.s, hq.d)[2] : 0; }, inCity = () => isCity(hq), onMt = () => hq.m > 0.5;
    const memo = { key: '', arr: null }, homeArr = (r) => { const key = `${r.k}${r.D}${S.home}`; if (memo.key !== key) { memo.key = key; memo.arr = r.mt.map((_, i) => levelAt(hq, r, i, F.LOW)); } return memo.arr; }, homeWet = (r, end) => F.wet(homeArr(r), hUp, end), depthNow = () => Math.max(0, F.at(homeArr(R), S.t) - hUp);
    const speedAt = (r, t) => (inCity() ? (r.over >= 0 && t > r.over && t < r.over + 30 ? 1.2 : 0.1) : 0.9 + (F.at(r.v, t) - 0.9) * hq.m);
    const place = () => (inCity() ? (hUp < 3.4 ? '城里的低地' : '城里地势高的地方') : hq.m > 0.3 && hUp >= 6 ? (hq.m > 0.75 ? '高处的山坡上' : '山脚的坡上') : onMt() ? '山谷里的河边' : hUp < 4.6 ? '江边的农田' : '离江远一点的高处');
    setHome(...HOME0);

    // ---- 云和雨 ----
    const cA = cloudBank({ x0: -0.205, x1: 0.0, y0: 0.15, y1: 0.205, z0: ZB - 0.02, z1: 0.07 }), cB = cloudBank({ x0: -0.03, x1: 0.205, y0: 0.125, y1: 0.175, z0: ZB - 0.02, z1: 0.05 }); group.add(cA.mesh, cB.mesh);
    const NR = 900, drops = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x5b7fa8, transparent: true, opacity: 0.55, depthWrite: false })), rs = Array.from({ length: NR }, () => [rnd(), rnd(), rnd()]).map(([a, b, p]) => ({ x: XL + 0.004 + a * (XR - XL - 0.008), z: ZB + 0.004 + b * (ZF - ZB - 0.02), p })); rs.forEach((r) => { r.y = H(r.x, r.z); }); drops.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); drops.frustumCulled = false; drops.renderOrder = 8; drops.raycast = () => {}; group.add(drops);
    const rainFall = (a, b) => { const A = drops.geometry.attributes.position.array; drops.visible = a > 0.02 || b > 0.02; if (!drops.visible) return; rs.forEach((r, i) => { const k = r.x < -0.015 ? a : b, top = r.x < -0.015 ? 0.155 : 0.13; if ((i % 100) / 100 > k || r.y > top) { A.set([0, -1, 0, 0, -1, 0], i * 6); return; } const y = top - ((r.p + S.clock * 1.5) % 1) * (top - r.y), len = 0.006 + 0.005 * k; A.set([r.x, y, r.z, r.x + 0.001, Math.min(top, y + len), r.z], i * 6); }); drops.geometry.attributes.position.needsUpdate = true; };

    // ---- 字 ----
    const L = (t, o) => { const l = airLabel(group, t, { h: 0.0125 * BIG, color: INK, dim: 0, ...o }); l.setOn(false); return l; }, P = (t, cc) => liveLabel(group, 0.0125 * BIG, { px: 56, paper: cc }).set([[t, cc, 700]]);
    const nRun = L('雨水顺着坡往谷底汇', { color: BLUE, icon: 'rain' }), nFlash = P('山洪：涨得猛，流得快', RED), nBack = P('江面比城里还高，雨水流不出去', BLUE), nField = P('漫过低岸，农田淹了', '#7a5a2a'), nDike = P('江水漫过大堤', RED), nUp = P('雨停了，江面还在涨', BLUE), names = [nRun], lives = [nFlash, nBack, nField, nDike, nUp];
    const hLab = liveLabel(group, 0.013 * BIG, { px: 58, paper: RED }), sLab = [['山谷里的村子', -0.168, -0.062, 0.012], ['大江', 0.047, 0.1, 0.004], ['大堤', 0.066, 0.108, 0.012], ['城', 0.182, -0.092, 0.012], ['农田', -0.012, 0.062, 0.006]].map(([t, x, z, up]) => { const l = airLabel(group, t, { h: 0.0105 * BIG, color: INK, dim: 0.75 }); l.position.set(x, H(x, z) + up, z); return l; });
    const tHint = liveLabel(group, 0.0125 * BIG, { px: 56, paper: '#d9cfb8' }).set([['抓住“你家”，换个地方放', INK, 700]]), tScale = noteBadge(tag, '教学示意：竖直方向夸大了很多，村子、江和城是虚构的；水位、流速、积水是按道理算的示意数，不是望谟、武汉的实测');
    const pins = new THREE.Mesh(new THREE.ConeGeometry(0.0032, 0.008, 4).rotateX(Math.PI).translate(0, 0.021, 0), new THREE.MeshBasicMaterial({ color: 0xd2382c })); pins.raycast = () => {}; pins.userData.noFrame = true; home.add(pins);

    // ---- 学生看到什么、说什么 ----
    const say = (k, t) => { if (S.said === k || !W) return; S.said = k; W.ui.status(t); }, n1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
    const clockText = (t = S.t) => (S.k === 'flash' ? (t < 1 ? `${Math.round(t * 60)} 分钟` : `${n1(t).replace('.0', '')} 小时`) : `第 ${Math.min(16, Math.floor(t / 24) + 1)} 天`), durText = (hrs) => (hrs >= 36 ? `${Math.round(hrs / 24)} 天` : `${Math.max(1, Math.round(hrs))} 小时`);
    const peakAt = (q, up, r = R, t = Infinity) => { if (q.m < 0.5 || Math.max(...r.v) < 3) return -1; for (let i = 0; i < r.v.length && i * F.DT <= t; i++) if (levelAt(q, r, i, F.LOW) - up > 1.2 && r.v[i] > 3) return i * F.DT; return -1; };          // 又深（1.2 米以上）又急（每秒 3 米以上），房子就倒
    const result = (r = R) => { const w = homeWet(r), wash = peakAt(hq, hUp, r) >= 0; let v = 0; if (w.from >= 0) homeArr(r).forEach((l, i) => { if (l - hUp > 0.15) v = Math.max(v, speedAt(r, i * F.DT)); }); return { ...w, wash, v }; };
    const record = () => { const r = result(), row = { k: S.k, D: S.D, at: place(), max: r.max, hrs: r.hrs, from: r.from, wash: r.wash, v: r.v, cut: r.from >= 0 && r.from + r.hrs >= F.LEN(S.k) - 1 }; const i = S.runs.findIndex((x) => x.k === row.k && x.D === row.D && x.at === row.at); if (i >= 0) S.runs.splice(i, 1); S.runs.push(row); drawLog(); return row; };
    const has = (k) => S.runs.some((x) => x.k === k && x.max > 0.15), both = () => has('flash') && has('long');          // 两种水都在自己家里碰上过，才算看全
    const finish = () => {
      const r = record(), what = r.max < 0.03 ? `你家在${r.at}，<b>没有淹到</b>。` : r.max <= 0.15 ? `你家在${r.at}，<b>门口积了浅浅一层水</b>，还没进屋。` : r.wash ? `你家在${r.at}，水来得又快又急，<b>房子冲倒了</b>；可半天不到，水就退了。` : `你家在${r.at}，最深 ${n1(r.max)} 米，<b>泡了${r.cut ? '超过' : ''} ${durText(r.hrs)}</b>。`;
const next = both() ? '看看下面的记录：哪里怕哪种雨？可以对照课本了，也可以再换个地方。' : !has('flash') ? (S.k === 'flash' ? (onMt() && hUp < 6 ? '把你家往<b>河边再靠近一点</b>，再下一场。' : '把你家放到<b>山谷里的河边</b>，再下一场。') : '再换成<b>山里一场暴雨</b>，把你家放在山谷里的河边。') : S.k === 'flash' ? '再换成<b>全流域连着下雨</b>，把你家放到堤后的城里。' : !inCity() ? '把你家放到<b>堤后的城里</b>，再下一场。' : hUp >= 3.4 ? '城里这一处地势高。把你家往<b>大堤那边挪</b>，放到低的地方，再下一场。' : S.D < 7 ? `才下了 ${S.D} 天，水泵还抽得及。把雨拖到<b>7 天</b>，再下一场。` : '把你家往<b>大堤那边挪</b>，放到更低的地方，再下一场。';
      say('end' + S.runs.length + r.at + S.k + S.D, `${what}${next}`); if (both()) W?.ui.unlock();
    };
    const EV = { flash: [[0.01, 'r', '山里下起暴雨。坡很陡，雨水来不及渗，顺着一条条沟往谷底冲。'], [1.1, 'up', '四面山坡的水<b>几乎同时汇到窄窄的谷底</b>，山溪一下子涨了好几米，流得又急——这就是<b>山洪</b>。'], [3.2, 'down', '雨停了，山溪很快就退下去，留下一地泥沙。<b>来得快，去得也快</b>。'], [9, 'pl', '水流到平原，大江接住了：江面几乎没有动。']] };
    const events = () => { if (S.k === 'flash') return EV.flash; const T = (f, from = 0) => { const i = R.pl.findIndex((v, i) => i * F.DT >= from && f(v)); return i < 0 ? -1 : i * F.DT; }, top = R.pl.indexOf(Math.max(...R.pl)) * F.DT, pond = Math.max(...R.city) > 0.15, e = [[1, 'r', '整个流域都在下雨，下得不算猛，山溪只涨了一点。水都往大江里汇。']], put = (t, k, x) => t > 0 && e.push([t, k, x]);
      put(T((v) => v > F.LOW), 'low', `看切面：<b>江面涨得比堤后的城还高</b>了。城里的雨水流不进江里，闸门只好关上，靠水泵往外抽${pond ? '，抽不及，低的地方就积起来' : '。这回雨下得不久，还抽得及'}。`); put(T((v) => v > F.BANK), 'bank', '江水漫过了左边的低岸，<b>农田淹了</b>。'); put(R.over, 'over', '江水<b>漫过大堤</b>，往城里灌。');
      if (R.rainEnd < top - 6) put(R.rainEnd, 'stop', '雨停了，可<b>江面还在涨</b>：上游的水还在路上。'); put(top + 8, 'top', `江面到顶了，开始慢慢退。${pond && F.at(R.city, top + 8) > 0.1 ? '城里的积水还得一点点往外抽。' : ''}`); if (pond) { const pk = R.city.indexOf(Math.max(...R.city)) * F.DT, dry = R.city.findIndex((v, i) => i * F.DT > pk && v <= 0.03) * F.DT; if (dry > 0) put(Math.max(dry, top + 9), 'dry', F.at(R.pl, dry) > F.LOW ? '城里的积水抽干了。可江面<b>还比城里高</b>，闸门还不能开。' : '城里的积水抽干了。'); } put(T((v) => v < F.LOW, top), 'open', '江面降到比城里低了，闸门打开，水又能自己流进江里。'); return e.sort((x, y) => x[0] - y[0]); };
    const setT = (t) => { const was = S.t; S.t = clamp(t, 0, F.LEN(S.k)); S.used ||= S.t > 0; if (S.t < was) S.said = ''; const e = events().filter((x) => S.t >= x[0]).pop(); if (S.play && e && ['low', 'over', 'up'].includes(e[1]) && S.said !== S.k + S.D + e[1]) S.slow = 3.2;          // 关键的一步放慢看
      if (e && S.t < F.LEN(S.k)) say(S.k + S.D + e[1], e[2]); if (S.t >= F.LEN(S.k) - 1e-6) { S.play = false; if (was < S.t) finish(); } btn(); };
    const btn = () => { if (!W) return; W.acts.btns[0].textContent = S.play ? '停一下' : S.t <= 0 ? '开始下雨' : S.t >= F.LEN(S.k) - 1e-6 ? '再下一场' : '接着看'; W.time.set(Math.round((S.t / F.LEN(S.k)) * 200)); W.days.el.style.display = S.k === 'long' ? '' : 'none'; };
    const load = (k, D, keep = false) => { S.k = k; S.D = D; R = F.solve(k, D); S.play = false; if (!keep) { S.t = 0; S.said = ''; } chartKey = ''; btn(); };
    const run = () => { if (S.play) { S.play = false; btn(); return; } if (S.t >= F.LEN(S.k)) { S.t = 0; S.said = ''; } S.play = true; btn(); };
    const drawLog = () => { if (!W) return; W.log.replaceChildren(...(S.runs.length ? S.runs.map((r) => h('div', { class: 'tl-row' }, h('b', { style: `color:${r.k === 'flash' ? COL.mt : COL.pl}` }, r.k === 'flash' ? '山里暴雨 2 小时：' : `连着下 ${r.D} 天：`), h('span', {}, r.max < 0.03 ? `${r.at}，没有淹到` : r.max <= 0.15 ? `${r.at}，门口积了浅水，没进屋` : `${r.at}，${r.k === 'flash' ? `雨开始后约 ${Math.max(1, Math.round(r.from))} 小时` : `第 ${Math.floor(r.from / 24) + 1} 天`}水就到了，最深 ${n1(r.max)} 米，${r.cut ? '过了 ' + durText(r.hrs) + '还没退' : '泡了 ' + durText(r.hrs)}${r.wash ? '，房子冲倒了' : ''}`))) : [h('div', { class: 'tl-row' }, h('small', {}, '还没有。先下一场雨。'))])); };

    // ---- 侧栏：水位怎么涨、怎么退 ----
    let chartKey = '';
    const drawChart = () => {
      const key = `${S.k}|${S.D}|${S.t.toFixed(1)}|${S.home.map((v) => v.toFixed(3))}`; if (key === chartKey || !W) return; chartKey = key; const cv = W.chart, g = cv.getContext('2d'), w = cv.width, hh = cv.height, E = F.LEN(S.k), x = (t) => 52 + (t / E) * (w - 68), y = (v) => hh - 38 - (v / 8) * (hh - 90); g.clearRect(0, 0, w, hh); g.font = `500 19px ${FN}`; g.textBaseline = 'middle'; g.lineWidth = 1.5;
      for (let v = 0; v <= 8; v += 2) { g.strokeStyle = 'rgba(90,80,60,0.18)'; g.beginPath(); g.moveTo(52, y(v)); g.lineTo(w - 16, y(v)); g.stroke(); g.fillStyle = '#6b6454'; g.textAlign = 'right'; g.fillText(v, 42, y(v)); } g.textAlign = 'center'; for (let i = 1; i <= 4; i++) g.fillText(S.k === 'flash' ? `${i * 6} 时` : `${i * 4} 天`, Math.min(w - 30, x((E * i) / 4)), hh - 16);
      g.fillStyle = 'rgba(70,120,190,0.55)'; const n = S.k === 'flash' ? 48 : 64; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * E, r = F.rainAt(S.k, S.D, t); if (r > 0 && t <= S.t) g.fillRect(x(t) - 3, 6, 6, S.k === 'flash' ? 34 : 5 + r * 2.6); } if (S.t > 0) { g.textAlign = 'left'; g.fillStyle = '#4672b0'; g.fillText('雨', x(R.rainEnd) + 10, 18); }
      if (S.k === 'long') { g.strokeStyle = '#8a7a5a'; g.setLineDash([9, 7]); g.lineWidth = 2; for (const [v, t] of [[F.DIKE, '大堤顶'], [F.LOW, '城里低地']]) { g.beginPath(); g.moveTo(52, y(v)); g.lineTo(w - 16, y(v)); g.stroke(); g.fillStyle = '#7a6a4a'; g.textAlign = 'right'; g.fillText(t, w - 18, y(v) - 13); } g.setLineDash([]); }
      for (const [a, cc, off] of [[R.mt, COL.mt, 0], [R.pl, COL.pl, 0], ...(S.k === 'long' ? [[R.city, COL.city, F.LOW]] : [])]) { g.strokeStyle = cc; g.lineWidth = 4; g.beginPath(); const st = E / 192; let on = false; for (let t = 0; t <= S.t + 1e-6; t += st) { const v = F.at(a, t); if (off && v < 0.02) { on = false; continue; } on ? g.lineTo(x(t), y(v + off)) : g.moveTo(x(t), y(v + off)); on = true; } g.stroke(); }
      const d = depthNow(), r = result(); W.read.innerHTML = `<b>你家</b>在${place()}：${S.t <= 0 ? '还没下雨' : d > 0.15 ? `水深 <b>${n1(d)} 米</b>，水流${spd(speedAt(R, S.t))}` : d > 0.03 ? '门口有浅浅的水' : r.from >= 0 && S.t > r.from ? '水已经退了' : '没有淹到'}`;
    };

    // ---- 摆放 ----
    const setU = () => { const t = S.t, i = Math.floor(t / F.DT); U.mt.value = F.at(R.mt, t); U.pl.value = F.at(R.pl, t); { const v = F.at(R.city, t); U.ci.value = v > 0.03 ? v : -2; } const up = (a) => { let m = 0; for (let j = 0; j <= i && j < a.length; j += 2) if (a[j] > m) m = a[j]; return m; }; U.mark.value.set(up(R.mt) - 0.05, up(R.pl) - 0.05, up(R.city) - 0.08); U.fast.value = clamp((F.at(R.v, t) - 1) / 4.5, 0, 1); U.mud.value = clamp(Math.max(U.mt.value / 2.5, U.pl.value / 2.2), 0, 1); };
    const layout = (dt) => {
      const t = S.t, rn = t > 0 ? F.rainAt(S.k, S.D, t) : 0, e = (o, k, v, r = 3) => { o[k] += (v - o[k]) * Math.min(1, dt * r); }, flash = S.k === 'flash'; setU(); U.t.value = S.clock; e(U.run.value, 'x', rn > 0 ? (flash ? 1 : 0.45) : 0, 2.5); e(U.run.value, 'y', rn > 0 && !flash ? 0.4 : 0); e(U.rain, 'value', rn > 0 && !flash ? 1 : 0);
      e(cA.uni.cover, 'value', rn > 0 ? 1 : 0, 2); e(cB.uni.cover, 'value', rn > 0 && !flash ? 1 : 0, 2); cA.mesh.visible = cA.uni.cover.value > 0.02; cB.mesh.visible = cB.uni.cover.value > 0.02; cA.uni.t.value = cB.uni.t.value = S.clock; cA.uni.wet.value = flash ? 1 : 0.7; cB.uni.wet.value = 0.7; rainFall(flash ? cA.uni.cover.value : cA.uni.cover.value * 0.5, cB.uni.cover.value * 0.5);
      // 房子：水又深又急就倒，倒了就回不来（往回拖时间才立起来）
      for (const v of village) { const b = peakAt(v.q, v.up, R, t), k = b >= 0 ? sm(0, 0.8, t - b) : 0; v.g.position.set(v.x + TAN[Math.round(v.s * 240)].x * 0.012 * k, v.y - 0.0035 * k, v.z + TAN[Math.round(v.s * 240)].z * 0.012 * k); v.g.rotation.set(0.5 * k, v.a + 0.7 * k, -0.75 * k); }
      { const b = peakAt({ m: 1, d: 0, s: 0.265 }, 2.2, R, t), k = b >= 0 ? sm(0, 0.6, t - b) : 0, T0 = TAN[64]; bridge.g.position.y = bridge.y - 0.006 * k; bridge.g.rotation.z = -0.9 * k; bridge.g.position.x = LINE[64].x + T0.x * 0.016 * k; bridge.g.position.z = LINE[64].z + T0.z * 0.016 * k; }
      { const [x, z] = S.home, b = peakAt(hq, hUp, R, t), k = b >= 0 ? sm(0, 0.8, t - b) : 0, T0 = TAN[Math.round(hq.s * 240)]; S.crash = k; home.position.set(x + T0.x * 0.01 * k, H(x, z) + (S.held && S.moved ? 0.012 : 0) - 0.003 * k, z + T0.z * 0.01 * k); home.rotation.set(0.45 * k, hRot + 0.6 * k, -0.7 * k); pad.visible = k < 0.05 && !S.held; pins.position.y = 0.0015 * Math.sin(S.clock * 3); pins.visible = k < 0.3; }
      const d = depthNow(), hw = result(); hLab.position.set(home.position.x, H(...S.home) + 0.036, home.position.z); hLab.set([['你家', RED, 800], ...(t <= 0 ? [] : S.crash > 0.5 ? [['冲倒了', INK, 700]] : d > 0.15 ? [[`水深 ${n1(d)} 米`, INK, 700]] : d > 0.03 ? [['门口有浅水', INK, 700]] : hw.from >= 0 && t > hw.from ? [['水退了', INK, 700]] : [['没淹到', INK, 700]])]).show(true);
      nRun.position.set(-0.1, 0.112, -0.05); nRun.setOn(flash && t > 0.05 && t < 1.2); nFlash.position.set(-0.115, 0.016, ZF + 0.004); nFlash.show(flash && U.mt.value > 3); nBack.position.set(0.1, 0.004, ZF + 0.006); nBack.show(!flash && U.pl.value > F.LOW && t < R.rainEnd && !(R.over >= 0 && t > R.over)); nField.position.set(-0.055, 0.008, ZF + 0.006); nField.show(!flash && U.pl.value > F.BANK); nDike.position.set(0.09, 0.004, ZF + 0.006); nDike.show(!flash && R.over >= 0 && t > R.over && t < R.over + 48); const pk = R.pl.indexOf(Math.max(...R.pl)) * F.DT; nUp.position.set(0.1, 0.004, ZF + 0.006); nUp.show(!flash && t > R.rainEnd && t < pk && !(R.over >= 0 && t < R.over + 48 && t > R.over));
      for (const l of sLab) l.setOn(true); levelL.position.y = FLAT + M * U.pl.value; e(lineM, 'opacity', !flash && U.pl.value > F.LOW ? 0.95 : 0); levelL.visible = lineM.opacity > 0.02; tHint.position.set(S.home[0], H(...S.home) + 0.055, S.home[1]); tHint.show(S.t <= 0 && !S.held && !S.play && S.runs.length > 0 && S.runs.length < 3); tScale.loc(group, XL + (innerWidth <= 760 ? 0.05 : 0.012), -0.002, ZF + 0.014); drawChart();
    };

    // ---- 手 ----
    const cv = () => document.getElementById('c'), rc2 = new THREE.Raycaster(), inv = new THREE.Matrix4(), o0 = new THREE.Vector3(), d0 = new THREE.Vector3();
    const onLand = (ray) => { group.updateMatrixWorld(); inv.copy(group.matrixWorld).invert(); o0.copy(ray.origin).applyMatrix4(inv); d0.copy(ray.direction).transformDirection(inv); const tTop = (0.13 - o0.y) / d0.y, st = 0.0025 / Math.abs(d0.y); for (let i = 0, k = Math.max(0, tTop); i < 90; i++, k += st) { const x = o0.x + d0.x * k, y = o0.y + d0.y * k, z = o0.z + d0.z * k; if (y < 0) return null; if (x < XL || x > XR || z < ZB || z > ZF) continue; if (H(x, z) >= y) return [x, z]; } return null; };
    const others = () => [...blds.map(([x, z]) => [x, z, 0.0115]), ...village.map((v) => [v.x, v.z, 0.0105])], free = (p0) => { let [x, z] = p0; const O2 = others(), hitB = () => O2.some(([a, b, w]) => Math.abs(x - a) < w - 1e-5 && Math.abs(z - b) < w - 1e-5); for (let n = 0; n < 14; n++) { const px = x, pz = z;
        for (const [a, b, w] of O2) { const dx = x - a, dz = z - b; if (Math.abs(dx) < w && Math.abs(dz) < w) { if ((Math.abs(dx) > Math.abs(dz)) !== n > 6) x = a + Math.sign(dx || 1) * w; else z = b + Math.sign(dz || 1) * w; } }
        x = clamp(x, XL + 0.01, XR - 0.01); z = clamp(z, ZB + 0.012, ZF - 0.009); { const u = (x - STAD[0]) / 0.031, w = (z - STAD[1]) / 0.026, l = Math.hypot(u, w); if (l < 1) { x = STAD[0] + (u / (l || 1)) * 0.031; z = STAD[1] + (w / (l || 1)) * 0.026; } }
        const q = near(x, z), lim = q.m > 0.5 ? 0.0105 : q.d < 0 ? 0.031 : 0.022; if (Math.abs(q.d) < lim) { const [a, b] = alongAt(q.s, (q.d < 0 ? -1 : 1) * lim); x = clamp(a, XL + 0.01, XR - 0.01); z = clamp(b, ZB + 0.012, ZF - 0.009); }
        if (Math.hypot(x - px, z - pz) < 1e-5) break; } { const q = near(x, z), lim = q.m > 0.5 ? 0.0105 : q.d < 0 ? 0.031 : 0.022; if (hitB() || Math.abs(q.d) < lim - 0.0006 || Math.hypot((x - STAD[0]) / 0.031, (z - STAD[1]) / 0.026) < 0.995) return S.home.slice(); } return [x, z]; };          // 河里、大堤上、楼里都不能盖房：放到最近的空地；几样避让一起反复算，实在挤不下就留在原处
    const pointer = {
      down(r) { if (!r.intersectObject(pick, false).length) return false; S.held = true; S.h0 = [...S.home]; S.moved = false; if (cv()) cv().style.cursor = 'grabbing'; return true; },
      move(r) { if (!S.held) { if (cv()) cv().style.cursor = r.intersectObject(pick, false).length ? 'grab' : ''; return false; } const p = onLand(r.ray); if (p) { const [x, z] = free(p); if (!S.moved && Math.hypot(x - S.h0[0], z - S.h0[1]) < 0.004) return true; if (!S.moved) { S.moved = true; if (S.t > 0) { S.t = 0; S.play = false; S.said = ''; btn(); } } setHome(x, z); } return true; },
      up() { if (!S.held) return false; S.held = false; if (cv()) cv().style.cursor = ''; if (S.moved) say('home' + S.home.join(), `你家搬到了<b>${place()}</b>。按<b>开始下雨</b>，看它怎么样。`); return true; },
    };
    const reset = () => { Object.assign(S, fresh(), { said: '' }); setHome(...HOME0); load('flash', 7); if (W) { W.ui.relock?.(); W.kind.set(0); W.days.set(7); W.ui.status(START_TXT); } drawLog(); btn(); };
    layout(1);
    const skip = () => { const E = F.LEN(S.k); while (S.t < E) setT(S.t + E / 200); };

    return {
      debug: { S, F, setT, load: (k, D = 7) => { W.kind.set(k === 'flash' ? 0 : 1); W.days.set(D); load(k, D); }, setHome, skip, result, place, U, qa: [
        { name: '山里一场暴雨', run: () => W.acts.btns[0].click(), wait: 5 }, { name: '快进到看完', run: skip, wait: 1 }, { name: '核对：河边的家冲倒了', run: () => { if (!S.runs[0]?.wash) throw new Error(JSON.stringify(S.runs)); } },
        { name: '换成连着下雨', run: () => W.kind.el.querySelectorAll('button')[1].click(), wait: 1 }, { name: '你家放到城里', run: () => setHome(0.09, 0.09), wait: 1 }, { name: '开始下雨', run: () => W.acts.btns[0].click(), wait: 5 }, { name: '快进到看完', run: skip, wait: 1 },
        { name: '核对：泡了好几天、没冲倒', run: () => { const r = S.runs.at(-1); if (r.wash || r.hrs < 72 || r.max < 0.4) throw new Error(JSON.stringify(r)); } }] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.27, h: 0.16 },
      view: { elev: 31, azim: 4, lookY: 0.42, frameMargin: innerWidth <= 760 ? 1.1 : 0.98 },
      pointer,
      save: () => ({ k: S.k, D: S.D, t: S.t, home: [...S.home], runs: S.runs.map((r) => ({ ...r })), guess: S.guess, used: S.used }),
      restore: (o) => { Object.assign(S, o, { play: false, said: '', home: [...o.home], runs: o.runs.map((r) => ({ ...r })) }); setHome(...S.home); load(S.k, S.D, true); W?.kind.set(S.k === 'flash' ? 0 : 1); W?.days.set(S.D); drawLog(); btn(); { if (both()) W?.ui.unlock(); W?.ui.status('接着刚才的。'); } },
      mount(ui) {
        const kind = seg('下哪种雨', ['山里一场暴雨', '全流域连着下雨'], (_, i) => { load(i ? 'long' : 'flash', S.D); say('kind' + i, i ? '这回整个流域都下，一天约 80 毫米，连着下好几天。按<b>开始下雨</b>。' : '只有山里下，2 小时下 300 毫米。按<b>开始下雨</b>。'); }, { value: 0 });
        const days = slider('连着下几天', { min: 2, max: 12, value: 7, fmt: (v) => `${v} 天${v === 7 ? '（雨量照武汉那次）' : ''}`, onInput: (v) => load('long', v) }), time = slider('时间', { min: 0, max: 200, value: 0, fmt: () => clockText(), onInput: (v) => { S.play = false; S.said = ''; setT((v / 200) * F.LEN(S.k)); } });
        const acts = buttons([{ text: '开始下雨', onClick: run }, { text: '重来', ghost: true, onClick: reset }]), chart = h('canvas', { width: 680, height: 330, style: 'width:100%;display:block' }), read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
        ui.controls.append(kind.el, days.el, acts.el, time.el, read, h('div', { class: 'bar-title' }, '水比平时高多少（米）'), chart, h('p', { class: 'note', html: [['mt', '山溪'], ['pl', '大江'], ['city', '城里的积水']].map(([k, n]) => `<span style="color:${COL[k]}">━</span> ${n}`).join('　') }));
        ui.data.append(h('div', { class: 'bar-title' }, '下过的雨'), log); W = { ui, kind, days, time, acts, chart, read, log }; chartKey = ''; drawLog(); btn(); layout(0); ui.status(START_TXT);
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; S.slow = Math.max(0, (S.slow || 0) - d); cA.pace(dt); if (S.play) setT(S.t + d * (S.slow > 0 ? 0.25 : 1) * (S.k === 'flash' ? (S.t < 4.5 ? 0.5 : 2.6) : 21)); layout(d); [...lives, hLab, tHint, ...names, ...sLab].forEach((l) => l.tick(d)); },
    };
  },
};
