// 初中地理 七年级上册 第四章第四节 世界的气候 · 世界气候类型的分布（课本第 85—87 页，图 4.24 分布图、图 4.25 自然景观、活动“读图认识世界气候类型的分布特征”）。
//
// 一个问题：世界上的气候类型那么多，分布有没有规律？
// 课本给的是一张涂好颜色的图。这里从地球上切下一条地，立在书上，一年十二个月在上面走：
//   雨带在赤道两边来回摆，草原一边黄、一边绿；北边的雪进进退退。
//   学生拖着气象站走，走到哪种气候，后面世界地图上这种气候的地方全亮起来，图是自己走出来的。
//   1. 东经 20°，从非洲南端到北极圈里的斯瓦尔巴群岛：由赤道到极地，热带、温带、寒带，赤道两边像照镜子；
//   2. 北纬 50°，从大西洋到太平洋：沿海湿润，内陆干，东岸和西岸又不一样；
//   3. 东经 110°：同样的纬度，亚洲东部不是沙漠，是季风气候。
// 真的数据：逐月降水、气温 CRU CL 2.0（1961—1990 年平均）。类型和世界地图上的颜色照课本图 4.24 描。
// 示意：一格是一度见方的平均；草木、雨、云都放大了很多；山的高低没有画。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buttons, seg, slider } from './kit/ui.js';
import { noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { cloudBank } from './kit/cloudbank.js';
import { sfx } from './kit/audio.js';
import * as K from './kit/climatezones.js';
import { h } from '../ui/Panel.js';

const XL = -0.21, XR = innerWidth <= 760 ? 0.135 : 0.21, /* 手机竖屏：右边让开角上的按钮，不然气象站走到头拖不回来 */ ZB = -0.035, ZF = 0.07, TOP = 0.016, W0 = XR - XL, YEAR = 14, IDS = ['africa', 'eurasia', 'asia'], PH = innerWidth <= 760, BIG = PH ? 1.4 : 1, TXT = PH ? 1.25 : 1, PZ = 0.0605;
const INK = '#24304a', BLUE = '#1f4f9e', RED = '#b3362a', GOLD = '#a8690a', F = '"PingFang SC", "Songti SC", sans-serif', clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const n0 = (v) => { const r = Math.round(v); return r < 0 ? `−${-r}` : String(r); };
const START = { africa: '这是从地球上切下来的一条地：左边是<b>非洲南端</b>，右边一直到<b>北极圈</b>里。气象站在赤道边。<b>按住它往右拖</b>，走到最北边，再回来往左走，看看会走进哪些气候。<b>月份</b>也可以拖，看雨什么时候下在哪里、草什么时候绿。', eurasia: '换了一条地：<b>北纬 50°</b>，左边是大西洋，右边是太平洋，中间是亚欧大陆的内部。从左边的海边往右拖，看<b>沿海和内陆</b>有什么不同。', asia: '第三条：<b>东经 110°</b>，从赤道附近的岛一直到北冰洋。撒哈拉沙漠那个纬度，在亚洲东部是什么样？拖过去看看。' };
const DONE = { africa: '<b>规律出来了：从赤道往两极，热带、亚热带、温带、寒带一样接一样。</b>热带雨林在赤道，两边是草原，再两边是沙漠，再两边是亚热带的地中海气候，像照镜子。', eurasia: '<b>同样是北纬 50°，沿海和内陆不一样：</b>两头靠海，雨多一些；中间离海远，又干，冬夏又差得大。西岸冬天不太冷，东岸是季风，冬天冷得多。', asia: '<b>同样的纬度，非洲是沙漠，亚洲东部却湿润多雨：</b>夏天的季风从海上带来雨。所以只看纬度还不够，还要看海陆。' };

export default {
  id: 'climatezones',
  fig: '图4.24',
  title: '世界气候类型的分布',
  flow: 'explore',
  ask: '世界上有热带雨林，有沙漠，也有冰雪覆盖的地方。这些不同的气候，在地球上是乱排的，还是有规律？',
  need: '拖着气象站，从赤道往北走到北极圈、往南走到非洲南端，再从大西洋岸边走到太平洋岸边，看气候类型怎么一种接一种',
  conclusion: {
    page: 90,
    quote: '虽然世界各地的气候类型复杂多样，但是它们的分布有一定的规律。例如，由赤道地区到极地地区，有规律地分布着热带、亚热带、温带和寒带的气候。……又如，在中纬度地区，由沿海到内陆，有规律地分布着不同的气候，大陆东西岸气候较湿润，大陆内部气候较干旱。',
    why: '<b>从赤道到极地</b>：纬度越高，得到的太阳光热越少，气温越低，所以热带、亚热带、温带、寒带依次排开。热带里面又按雨水分：热带雨林、热带草原、热带沙漠，还有亚洲南部的热带季风气候。<br><b>从沿海到内陆</b>：在温带的亚欧大陆，西岸是温带海洋性气候，内部是温带大陆性气候，东岸是温带季风气候。离海越远，雨越少，冬夏相差越大。<br>读气候类型分布图，就按这两个方向看：先从低纬到高纬，再从沿海到内陆。海拔很高的地方单独成一类：高原山地气候。<br>填课本第 87 页的表时，亚热带是温带和热带之间的过渡带；地中海气候、亚热带季风气候和湿润气候，都在回归线和极圈之间，可以归到温带那一格。',
    src: '课本第 85—86 页 · 第四章 第四节 世界的气候',
  },

  create({ tag }) {
    const group = new THREE.Group(), fresh = () => ({ line: 'africa', d: -0.5, m: 6.5, play: false, saw: { africa: [], eurasia: [], asia: [] }, done: {}, moved: false, south: false });
    const S = { ...fresh(), clock: 0, drag: null, grow: 1, next: null, said: '', kind: 1, sx: 0, flash: 0 };
    let W = null, L = K.line(S.line), N = L.cells.length; const O = new THREE.Object3D(), v = new THREE.Vector3(), c = new THREE.Color();
    const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647), rnd = rng(91);
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o }), still = (o) => { o.raycast = () => {}; return o; }, add = (g, m, p = group) => { const o = still(new THREE.Mesh(g, m)); p.add(o); return o; };
    const uOf = (d) => (d - L.from + 0.5) / N, xOf = (d) => XL + W0 * uOf(d), dOf = (x) => L.from - 0.5 + ((x - XL) / W0) * N;

    // ---------- 数据变成贴图：横着是地方，竖着是月份。地面、草木、雨都从这里取 ----------
    const MAXN = 160, mk = (hh) => { const t = new THREE.DataTexture(new Uint8Array(MAXN * hh * 4), MAXN, hh, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; return t; };
    const monT = mk(12), yrT = mk(1), U = { uMon: { value: monT }, uYr: { value: yrT }, uM: { value: 0.5 }, uN: { value: N / MAXN }, uG: { value: 1 } }, sea = new Uint8Array(MAXN);
    const GL = `uniform sampler2D uMon, uYr; uniform float uM, uN, uG;
      vec2 mon(float u, float m){ vec4 q = texture2D(uMon, vec2(u * uN, m / 12.0)); float s = q.g * 255.0 / 11.0; return vec2(q.r * 127.5 - 64.0, s * s); }
      vec4 yr(float u){ vec4 q = texture2D(uYr, vec2(u * uN, 0.5)); float s = q.r * 255.0 / 4.0; return vec4(s * s, q.g * 127.5 - 64.0, q.b * 127.5 - 64.0, q.a); }
      float wetOf(float u, float m){ return (mon(u, m).y + mon(u, m - 1.0).y + 0.6 * mon(u, m - 2.0).y) / 2.6; }
      float green(float u, float m){ return smoothstep(12.0, 75.0, wetOf(u, m)) * smoothstep(2.0, 11.0, mon(u, m).x); }
      float snowOf(float u, float m){ return smoothstep(0.0, -5.0, mon(u, m).x); }`;
    const NOI = 'float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }';
    const UX = `((x - (${XL})) / ${W0.toFixed(3)})`;
    const hook = (m, key, vh, vb, fh = '', fb = '') => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vh}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vb}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${fh}`).replace('#include <color_fragment>', `#include <color_fragment>\n${fb}`); }; m.customProgramCacheKey = () => key; m.fog = false; return m; };

    // ---------- 地 ----------
    const dune = 'float duneH(vec2 p){ return 0.5 + 0.5 * sin(p.x * 210.0 + 2.6 * sin(p.y * 60.0) + 1.3 * sin(p.x * 47.0)); }';
    const HGT = `${dune} float dry4(float u){ return 1.0 - smoothstep(90.0, 210.0, yr(u).x); } float topY(float x, float z){ float u = ${UX}; float s = yr(u).a; float y = ${TOP} + 0.0007 * sin(x * 60.0 + z * 40.0) + 0.0028 * dry4(u) * duneH(vec2(x, z)); return mix(y, 0.0125, smoothstep(0.35, 0.65, s)); }`;
    { const g = new THREE.PlaneGeometry(W0, ZF - ZB, 420, 60).rotateX(-Math.PI / 2).translate((XL + XR) / 2, 0, (ZF + ZB) / 2), m = hook(std(0xffffff), 'cz-land', `varying vec3 vL; ${GL} ${HGT}`, 'transformed.y = topY(position.x, position.z); vL = transformed;', `varying vec3 vL; ${GL} ${NOI} ${dune} uniform float uZ;`,
      `{ float x = vL.x, u = clamp(${UX} + 0.006 * (ns(vL.xz * 70.0) - 0.5), 0.0, 1.0), n = 0.55 * ns(vL.xz * 95.0) + 0.45 * ns(vL.xz * 420.0); vec4 y = yr(u); float g = green(u, uM), T = mon(u, uM).x;
        vec3 sand = mix(vec3(0.80, 0.58, 0.32), vec3(0.92, 0.74, 0.46), 0.5 * n + 0.5 * duneH(vL.xz)), straw = mix(vec3(0.66, 0.52, 0.24), vec3(0.80, 0.66, 0.34), n), cold = mix(vec3(0.42, 0.36, 0.24), vec3(0.54, 0.47, 0.32), n), lush = mix(vec3(0.16, 0.36, 0.10), vec3(0.34, 0.54, 0.17), n), tundra = mix(vec3(0.42, 0.42, 0.28), vec3(0.54, 0.50, 0.36), n);
        vec3 bare = mix(cold, straw, smoothstep(4.0, 14.0, y.y)); vec3 col = mix(bare, lush, g * smoothstep(120.0, 420.0, y.x)); col = mix(col, tundra, (1.0 - smoothstep(9.5, 13.0, y.z)) * (1.0 - 0.4 * g)); col = mix(sand, col, smoothstep(110.0, 300.0, y.x + 90.0 * (n - 0.5)));
        col = mix(col, vec3(0.93, 0.96, 0.99), smoothstep(0.25, 0.75, snowOf(u, uM) + 0.5 * (n - 0.5)));
        float ws = smoothstep(0.42, 0.58, y.a); vec3 wat = mix(vec3(0.06, 0.32, 0.47), vec3(0.16, 0.50, 0.62), ns(vL.xz * 160.0 + uM * 2.0)); col = mix(mix(col, vec3(0.88, 0.80, 0.60), smoothstep(0.25, 0.45, y.a) * (1.0 - ws)), wat, ws);
        col = mix(vec3(0.74, 0.66, 0.54), col, uG); diffuseColor.rgb = col; }`); add(g, m).frustumCulled = false;
      const side = hook(std(0xffffff, { side: THREE.DoubleSide }), 'cz-side', `attribute float aK; varying vec3 vL; varying float vT; ${GL} ${HGT}`, 'vT = topY(position.x, position.z); transformed.y = aK * vT; vL = vec3(position.x + position.z, transformed.y, 0.0);', `varying vec3 vL; varying float vT; ${NOI}`, '{ float d = vT - vL.y, n = 0.6 * ns(vL.xy * 170.0) + 0.4 * ns(vL.xy * 700.0), b = ns(vec2(vL.x * 9.0, vL.y * 430.0)); diffuseColor.rgb = mix(mix(vec3(0.34, 0.24, 0.15), vec3(0.47, 0.34, 0.21), n), mix(vec3(0.38, 0.33, 0.30), vec3(0.60, 0.53, 0.46), 0.5 * n + 0.5 * b), smoothstep(0.003, 0.0055, d + 0.0014 * (n - 0.5))); }');
      const row = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); for (const pts of [row(420, (u) => [XL + W0 * u, ZF]), row(420, (u) => [XR - W0 * u, ZB]), row(40, (u) => [XL, ZB + (ZF - ZB) * u]), row(40, (u) => [XR, ZF - (ZF - ZB) * u])]) { const p = [], a = [], id = []; pts.forEach(([x, z], i) => { for (const k of [1, 0]) { p.push(x, TOP * k, z); a.push(k); } if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('aK', new THREE.Float32BufferAttribute(a, 1)); q.setIndex(id); q.computeVertexNormals(); add(q, side).frustumCulled = false; } }

    // ---------- 草木：长什么由那里的气候定，叶子的颜色跟着月份变 ----------
    const tint = (g, col, leaf, k0 = 0.18) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3), l = new Float32Array(n).fill(leaf); for (let i = 0; i < n; i += 3) { const k = 1 + (rnd() - 0.5) * k0; for (let j = 0; j < 3; j++) a.set([c.r * k, c.g * k, c.b * k], (i + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aL', new THREE.BufferAttribute(l, 1)); return g; };
    const pole = (r, hh, col = 0x6b4a33) => tint(new THREE.CylinderGeometry(r * 0.7, r, hh, 5).translate(0, hh / 2, 0), col, 0), ball = (r, x, y, z, col, sy = 1) => tint(new THREE.IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(x, y, z), col, 1), cone = (r, hh, y, col) => tint(new THREE.ConeGeometry(r, hh, 7).translate(0, y, 0), col, 1);
    const twig = (a, b) => tint(new THREE.CylinderGeometry(0.00012, 0.00022, 0.0042, 4).translate(0, 0.0021, 0).rotateZ(a).rotateY(b).translate(0, 0.0036, 0), 0x6b4a33, 0);
    // 叶子的算法：0 常绿；1 雨季绿、干季黄；2 落叶（绿 → 橙 → 落光）；3 常绿、下雪时挂雪
    const PL = [
      { leaf: 0, g: [pole(0.0006, 0.0095, 0x7a6248), ball(0.0036, 0, 0.0118, 0, 0x1f7a34), ball(0.0027, 0.0028, 0.0100, 0.0008, 0x2c8f40), ball(0.0026, -0.0024, 0.0104, -0.0012, 0x17652b)] },
      { leaf: 1, g: [pole(0.00045, 0.0062), ball(0.0046, 0, 0.0072, 0, 0x5f8f35, 0.28), ball(0.0030, 0.0022, 0.0082, 0.0008, 0x74a040, 0.28)] },
      { leaf: 1, g: Array.from({ length: 6 }, (_, i) => tint(new THREE.ConeGeometry(0.0004, 0.0038, 3).translate(0, 0.0019, 0).rotateZ(0.34).rotateY(i * 1.05), 0x7fa03c, 1, 0.3)) },
      { leaf: 0, g: [pole(0.0004, 0.0022), ball(0.0025, 0, 0.0036, 0, 0x66803f, 0.85), ball(0.0017, 0.0017, 0.0029, 0.0006, 0x7b9150, 0.85)] },
      { leaf: 2, g: [pole(0.0005, 0.006), twig(0.5, 0), twig(-0.5, 1), twig(0.45, 2.2), twig(0.1, 4), ball(0.0031, 0, 0.0078, 0, 0x4c9a3b), ball(0.0023, 0.002, 0.0066, 0.0007, 0x62ad48), ball(0.0021, -0.0018, 0.0068, -0.0009, 0x3c8733)] },
      { leaf: 3, g: [pole(0.0004, 0.004), cone(0.0027, 0.005, 0.005, 0x2a5f42), cone(0.0020, 0.0044, 0.0078, 0x336d4e), cone(0.0013, 0.0034, 0.0102, 0x3f7d5c)] },
    ];
    const LEAF = ['float sc = 1.0; vec3 lc = color;', 'float gg = green(u, uM), sc = mix(0.78, 1.0, gg); vec3 lc = mix(vec3(0.62, 0.45, 0.16) * (0.75 + dot(color, vec3(0.6))), color, gg);', 'float t = mon(u, uM + 0.5 * (aI.w - 0.5)).x, sc = smoothstep(1.0, 7.0, t) * (1.0 - smoothstep(10.2, 11.2, uM + 0.6 * (aI.w - 0.5))) * smoothstep(2.6, 4.0, uM + 0.6 * (aI.w - 0.5)); vec3 lc = mix(vec3(0.78, 0.36, 0.08), color, uM > 1.0 && uM < 8.0 ? 1.0 : smoothstep(8.0, 14.0, t));', 'float sc = 1.0; vec3 lc = mix(color, vec3(0.88, 0.93, 0.97), 0.62 * snowOf(u, uM) * smoothstep(0.002, 0.006, position.y));'], CAP = [1500, 500, 3000, 700, 1300, 1500];
    PL.forEach((o, i) => { const g = mergeGeometries(o.g), m = hook(std(0xffffff, { vertexColors: true, flatShading: true }), `cz-plant${o.leaf}`, `attribute vec4 aI; attribute float aL; ${GL}`, `float u = aI.x; ${LEAF[o.leaf]} vColor.xyz = mix(color, lc, aL); vec3 mid = vec3(0.0, 0.006, 0.0); if (aL > 0.5) transformed = mix(${o.leaf === 1 ? 'vec3(0.0)' : 'mid'}, transformed, sc); transformed *= smoothstep(aI.w * 0.5, aI.w * 0.5 + 0.5, uG);`); o.im = still(new THREE.InstancedMesh(g, m, CAP[i])); o.at = new THREE.InstancedBufferAttribute(new Float32Array(CAP[i] * 4), 4); g.setAttribute('aI', o.at); o.im.frustumCulled = false; group.add(o.im); });
    /** 每一种气候里，一块地上长哪几样、多密（0—1） */
    const MIX = { 1: [1, 0, 0, 0, 0, 0], 2: [0, 0.16, 0.95, 0, 0, 0], 3: [0.5, 0, 0.35, 0, 0, 0], 4: [0, 0, 0, 0, 0, 0], 5: [0.75, 0, 0.1, 0, 0, 0], 6: [0, 0, 0.12, 0.6, 0, 0], 7: [0, 0, 0.3, 0, 0.5, 0], 8: [0, 0, 0.1, 0, 0.75, 0.08], 11: [0, 0, 0, 0, 0, 0] };
    const plant = () => {
      const r = rng(4177), cnt = PL.map(() => 0), gap = 0.0066; for (let x = XL + 0.004; x < XR - 0.003; x += gap) for (let z = ZB + 0.004; z < ZF - 0.003; z += gap) {
        const a = x + (r() - 0.5) * gap * 0.9, b = z + (r() - 0.5) * gap * 0.9, i = clamp(Math.floor(((a - XL) / W0) * N), 0, N - 1), s = K.info(S.line, i); if (!s.k || (sea[i] === 0 && (sea[i - 1] || sea[i + 1]) && r() < 0.5)) continue;
        let mix = MIX[s.k]; if (s.k === 9) { const f = ss(380, 560, s.year), cold = ss(-3, -9, s.cold); mix = [0, 0, 0.55 * (1 - f) * ss(150, 300, s.year), 0, 0.6 * f * (1 - cold), 0.62 * Math.max(f, 0.75 * ss(-14, -20, s.cold) * ss(250, 330, s.year)) * (0.25 + 0.75 * cold)]; } if (s.k === 2) { const w = ss(1150, 1550, s.year), t = ss(250, 700, s.year); mix = [0.5 * w, 0.05 + 0.2 * t, 0.35 + 0.6 * t, 0, 0, 0]; }
        mix.forEach((p, k) => { const reps = k === 2 ? 2 : 1; for (let q = 0; q < reps; q++) if (r() < p && cnt[k] < CAP[k] && (k === 2 || b < PZ - 0.009)) { const e = q ? gap * 0.5 : 0; O.position.set(a + e, TOP - 0.0006, clamp(b + e, ZB, ZF - 0.002)); O.rotation.set(0, r() * 6.28, 0); O.scale.setScalar(0.78 + r() * 0.45); O.updateMatrix(); PL[k].im.setMatrixAt(cnt[k], O.matrix); PL[k].at.setXYZW(cnt[k]++, (a - XL) / W0, 0, 0, r()); } });
      } PL.forEach((o, k) => { o.im.count = cnt[k]; o.im.instanceMatrix.needsUpdate = true; o.at.needsUpdate = true; });
    };

    // ---------- 雨、雪、云：这个月哪里雨多，就下在哪里 ----------
    const cxT = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1, THREE.RGBAFormat); cxT.minFilter = cxT.magFilter = THREE.LinearFilter; const cloud = cloudBank({ x0: XL, x1: XR, y0: 0, y1: 0.024, z0: ZB - 0.004, z1: ZF - 0.012, scale: 0.075 }); cloud.mesh.position.y = 0.062; group.add(cloud.mesh);
    { const m = cloud.mesh.material; m.uniforms.cx = { value: cxT }; m.fragmentShader = m.fragmentShader.replace('uniform float cover', 'uniform sampler2D cx; uniform float cover').replace('length(k)', 'length(vec2(pow(abs(k.x), 14.0), k.y))').replace('(1.0 - cover)', '(1.0 - cover * texture(cx, vec2(u.x, 0.5)).r)'); }
    const NR = 900, rs = Array.from({ length: NR }, () => [rnd(), ZB + 0.004 + rnd() * (ZF - ZB - 0.012), rnd(), rnd()]), drops = still(new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, fog: false }))); drops.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); drops.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); drops.frustumCulled = false; drops.renderOrder = 8; drops.userData.noFrame = true; group.add(drops);

    // ---------- 后面立着的世界地图：走到过的气候类型亮起来 ----------
    const MW = 0.31, MH = MW * (145 / 360), board = new THREE.Group(); board.position.set(0, 0.046, -0.082); board.rotation.x = -0.32; if (PH) { board.scale.setScalar(0.86); board.position.x = -0.02; }          // 手机竖屏：让开角上的地球和它的名字
    group.add(board);
    const zT = new THREE.DataTexture(K.zones(), 360, 180, THREE.RedFormat); zT.minFilter = zT.magFilter = THREE.NearestFilter; zT.unpackAlignment = 1; zT.needsUpdate = true;
    const mapU = { z: { value: zT }, on: { value: new Float32Array(12) }, cols: { value: K.TYPES.map((t) => { const q = new THREE.Color(t ? t[1] : '#cfe4f1'); return new THREE.Vector3(q.r, q.g, q.b); }) }, hot: { value: 0 }, fl: { value: 0 } };
    { const back = add(new THREE.BoxGeometry(MW + 0.012, MH + 0.012, 0.004).translate(0, MH / 2, -0.0026), std(0xefe4cb, { fog: false }), board); back.castShadow = true; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.0022, 0.0022, 0.051, 12).translate(s * MW * 0.36, -0.0198, -0.006), std(0x9a6b3f, { fog: false }), board);
      add(new THREE.PlaneGeometry(MW, MH).translate(0, MH / 2, 0), new THREE.ShaderMaterial({ uniforms: mapU, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform sampler2D z; uniform float on[12]; uniform vec3 cols[12]; uniform float hot, fl; varying vec2 vU;
        vec3 at(vec2 p){ int k = int(texture2D(z, p).r * 255.0 + 0.5); vec3 c = cols[0]; if (k > 0) { float o = 0.0; vec3 q = vec3(1.0); for (int i = 1; i < 12; i++) if (i == k) { o = on[i]; q = cols[i]; } c = mix(vec3(0.66, 0.60, 0.48), q, o); if (abs(float(k) - hot) < 0.5) c = mix(c, vec3(1.0, 0.95, 0.55), fl * 0.75); } return c; }
        void main(){ vec2 p = vec2(vU.x, (5.0 + (1.0 - vU.y) * 145.0) / 180.0), px = 0.25 / vec2(360.0, 180.0); vec3 c = 0.25 * (at(p + px * vec2(1, 1)) + at(p + px * vec2(-1, 1)) + at(p + px * vec2(1, -1)) + at(p + px * vec2(-1, -1))); float la = 85.0 - (1.0 - vU.y) * 145.0; float l = 0.0; l = max(l, 1.0 - smoothstep(0.0, 0.5, abs(la))); float ds = step(0.5, fract(vU.x * 60.0)); l = max(l, ds * (1.0 - smoothstep(0.0, 0.45, abs(abs(la) - 23.5)))); l = max(l, ds * (1.0 - smoothstep(0.0, 0.45, abs(la - 66.5)))); c = mix(c, vec3(0.28, 0.36, 0.44), l * 0.45); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}` }), board); }
    const mapXY = (lon, lat) => [(lon / 360) * MW, ((lat + 60) / 145) * MH], cut = add(new THREE.BoxGeometry(1, 1, 0.0008), new THREE.MeshBasicMaterial({ color: 0xd98a00, fog: false }), board), dot = add(new THREE.SphereGeometry(0.0036, 20, 14), new THREE.MeshBasicMaterial({ color: 0xd2382c, fog: false }), board);

    // ---------- 地边上的色条：走到过的气候，图例的颜色铺出来 ----------
    const strip = new THREE.Group(); group.add(strip); let slabs = []; const lay = () => { slabs.forEach((s) => { s.mesh.geometry.dispose(); s.mesh.material.dispose(); strip.remove(s.mesh); }); slabs = K.runs(S.line).filter(([k]) => k).map(([k, a, b]) => { const x0 = XL + (W0 * a) / N, x1 = XL + (W0 * (b + 1)) / N, m = add(new THREE.BoxGeometry(x1 - x0 - 0.0006, 0.0035, 0.0125).translate((x0 + x1) / 2, 0.0018, ZF + 0.0082), std(K.TYPES[k][1], { roughness: 0.7, fog: false }), strip); return { k, mesh: m, on: S.saw[S.line].includes(k) ? 1 : 0 }; }); };

    if (PH) add(new THREE.BoxGeometry(0.0004, 0.0004, 0.0004).translate(0.21, 0.0004, ZF), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));          // 手机竖屏：看不见的一点，把取景撑到右边，给角上的按钮留出地方

    // ---------- 气象站 ----------
    const post = new THREE.Group(); group.add(post); { const wh = std(0xf6f3ea, { roughness: 0.6, fog: false }), rd = std(0xd2382c, { roughness: 0.5, emissive: 0x5a0d08, emissiveIntensity: 0.4, fog: false }), b = (w, hh, d, x, y, z, m = wh) => { const o = add(new THREE.BoxGeometry(w, hh, d), m, post); o.position.set(x, y, z); o.castShadow = true; }; for (const x of [-0.0036, 0.0036]) for (const z of [-0.0028, 0.0028]) b(0.0009, 0.008, 0.0009, x, 0.003, z); b(0.0098, 0.0066, 0.0078, 0, 0.01, 0); for (let i = 0; i < 4; i++) b(0.0084, 0.0004, 0.0004, 0, 0.008 + i * 0.0014, 0.004, std(0xb9b3a4, { fog: false })); b(0.0118, 0.0009, 0.0098, 0, 0.0138, 0); add(new THREE.CylinderGeometry(0.0004, 0.0004, 0.016, 8).translate(0, 0.0215, 0), wh, post); add(new THREE.SphereGeometry(0.0036, 24, 16).translate(0, 0.031, 0), rd, post); }

    // ---------- 字 ----------
    const lab = (paper, hh = 0.0112) => { const l = liveLabel(group, hh * BIG * TXT, { px: 56, paper }); l.userData.noFrame = true; l.material.fog = false; return l; }, nSt = lab('#d2382c'), nK = lab('#d9cfb8', 0.0124), ends = [lab('#d9cfb8', 0.0102), lab('#d9cfb8', 0.0102)], marks = [0, 1, 2, 3].map(() => liveLabel(group, 0.0092 * BIG * TXT, { px: 56 })), nM = lab('#1f4f9e', 0.0134), all = [nSt, nK, nM, ...ends, ...marks];
    const lines = marks.map(() => { const m = add(new THREE.PlaneGeometry(0.0007, ZF - ZB).rotateX(-Math.PI / 2).translate(0, 0, (ZF + ZB) / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, fog: false })); return m; });
    const badge = noteBadge(tag, '示意：草木、云雨、气象站都放大了很多，山的高低没有画；数是真的，每一格是一度见方的多年平均（CRU，1961—1990 年）。气候类型照课本的分布图描，画成一格一格的，边界是大概的');

    // ---------- 换一条地 ----------
    const load = () => {
      L = K.line(S.line); N = L.cells.length; const fill = K.filled(S.line), A = monT.image.data, B = yrT.image.data;
      for (let i = 0; i < MAXN; i++) { const q = fill[Math.min(i, N - 1)], real = L.cells[Math.min(i, N - 1)][0]; sea[i] = real ? 0 : 1; const T = q.slice(1, 13), P = q.slice(13), y = P.reduce((a, b) => a + b); for (let m = 0; m < 12; m++) A.set([clamp((T[m] + 64) * 2, 0, 255), clamp(Math.sqrt(P[m]) * 11, 0, 255), 0, 255], (m * MAXN + i) * 4); B.set([clamp(Math.sqrt(y) * 4, 0, 255), clamp((Math.min(...T) + 64) * 2, 0, 255), clamp((Math.max(...T) + 64) * 2, 0, 255), sea[i] * 255], i * 4); }
      monT.needsUpdate = yrT.needsUpdate = true; U.uN.value = N / MAXN; plant(); lay();
      const ns = L.dir === 'n', T = ns ? [['赤道', 0], ['北回归线', 23.5], ['北极圈', 66.5], ['南回归线', -23.5]] : []; marks.forEach((l, i) => { const t = T[i], on = !!t && t[1] > L.from - 0.4; lines[i].visible = on; l.show(on); if (on) { l.set([[t[0], INK, 700]]); lines[i].position.set(xOf(t[1]), TOP + 0.0034, 0); l.position.set(xOf(t[1]), 0.004, ZF + 0.026); } });
      const E = { africa: ['非洲南端', '北极圈里'], eurasia: ['大西洋岸边', '太平洋岸边'], asia: ['爪哇岛', '北冰洋岸边'] }[S.line]; ends.forEach((l, i) => { l.set([[E[i], INK, 700]]).show(true); l.align = i; l.position.set(i ? XR : XL, 0.036, ZB - 0.02); });
      const a = mapXY(ns ? L.at : L.from, ns ? L.from : L.at), b = mapXY(ns ? L.at : L.to, ns ? L.to : L.at); cut.scale.set(Math.max(0.0016, b[0] - a[0]), Math.max(0.0016, b[1] - a[1]), 1); cut.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.0006); dirty = true;
    };
    let dirty = true;

    // ---------- 侧栏 ----------
    const here = () => { const i = K.cellAt(S.line, S.d); return { i, ...K.info(S.line, i) }; };
    const drawChart = () => {
      if (!W) return; const k = W.chart, g = k.getContext('2d'), w = k.width, H = k.height, x0 = 62, x1 = w - 62, B = H - 40, T0 = 18, y = (t) => B - ((clamp(t, -40, 40) + 40) / 80) * (B - T0), yp = (p) => (Math.min(p, 400) / 400) * (B - T0), x = (m) => x0 + ((m + 0.5) / 12) * (x1 - x0), s = here(); g.clearRect(0, 0, w, H); g.font = `500 19px ${F}`; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(31,79,158,0.10)'; g.fillRect(x(Math.floor(S.m) % 12) - (x1 - x0) / 24, T0, (x1 - x0) / 12, B - T0); g.lineWidth = 1.5; for (const t of [-40, -20, 0, 20, 40]) { g.strokeStyle = t ? '#e2dac8' : '#b9ab8c'; g.beginPath(); g.moveTo(x0, y(t)); g.lineTo(x1, y(t)); g.stroke(); g.fillStyle = RED; g.textAlign = 'right'; g.fillText(n0(t), x0 - 8, y(t)); } for (const p of [0, 100, 200, 300, 400]) { g.fillStyle = BLUE; g.textAlign = 'left'; g.fillText(String(p), x1 + 8, B - yp(p)); }
      g.fillStyle = '#4b5263'; g.textAlign = 'center'; for (const m of [0, 3, 6, 9]) g.fillText(`${m + 1} 月`, x(m), H - 16); if (!s.k) { g.fillStyle = '#6b6454'; g.fillText('这里是海', (x0 + x1) / 2, (T0 + B) / 2); W.read.innerHTML = '这里是海，没有量。接着往前拖。'; return; }
      const bw = ((x1 - x0) / 12) * 0.6; g.fillStyle = '#5b9bd5'; s.P.forEach((p, m) => g.fillRect(x(m) - bw / 2, B - yp(p), bw, yp(p))); g.fillStyle = BLUE; g.font = `600 17px ${F}`; g.textAlign = 'center'; s.P.forEach((p, m) => p > 400 && g.fillText(String(p), x(m), T0 - 9)); g.font = `500 19px ${F}`; g.strokeStyle = '#d2382c'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); s.T.forEach((t, m) => (m ? g.lineTo(x(m), y(t)) : g.moveTo(x(m), y(t)))); g.stroke();
      W.read.innerHTML = `<b>${K.where(S.line, S.d)}</b>　最热月 <b>${n0(s.hot)} ℃</b>，最冷月 <b>${n0(s.cold)} ℃</b><br>一年降水约 <b>${s.year < 15 ? '不到 20' : Math.round(s.year / 10) * 10} 毫米</b><br><span style="color:#6b6454">${K.local(s, S.line, S.d) || '&nbsp;'}</span>`.replace('约 <b>不到', '<b>不到');
    };
    const say = (k, t) => { if (S.said === k || !W) return; S.said = k; tell(W.ui, t, true); };
    const ROWS = [['africa', '从赤道到极地', '热带、亚热带、温带、寒带的气候一样接一样；赤道两边像照镜子'], ['eurasia', '温带，从沿海到内陆', '西岸温带海洋性，内部温带大陆性，东岸温带季风；沿海湿润，内陆干旱'], ['asia', '亚洲东部', '同样的纬度，不是沙漠，是热带季风、亚热带季风气候；再往北是温带季风气候']];
    const drawLog = () => { if (!W) return; const chip = (k, on) => `<span style="white-space:nowrap;margin-right:8px;${on ? '' : 'opacity:.4'}"><span style="display:inline-block;width:11px;height:11px;border-radius:2px;background:${on ? K.TYPES[k][1] : '#cfc4ab'};vertical-align:-1px;margin-right:3px;box-shadow:inset 0 0 0 1px rgba(60,50,30,.3)"></span>${on ? K.TYPES[k][0].replace('气候和湿润气候', '气候').replace('气候', '') : '？'}</span>`; W.log.replaceChildren(...ROWS.map(([id, a, b]) => h('div', { class: 'tl-row' }, h('b', {}, `${a}${S.done[id] ? '：' : '　'}`), S.done[id] ? h('span', {}, b) : h('span', { html: K.NEED[id].map((k) => chip(k, S.saw[id].includes(k))).join(' ') })))); W.seg.tick(0, !!S.done.africa); W.seg.tick(1, !!S.done.eurasia); W.seg.tick(2, !!S.done.asia); if (S.done.africa && S.done.eurasia) W.ui.unlock(); };
    const lit = (k) => k === 10 ? S.done.africa && S.done.eurasia : IDS.some((id) => S.saw[id].includes(k));
    const nextLine = (id) => (id === 'africa' && !S.done.eurasia ? '<br>换到<b>北纬 50°</b>那条，看看从沿海到内陆。' : id === 'eurasia' && !S.done.africa ? '<br>再换到<b>东经 20°</b>那条，从赤道往两头走。' : !S.done.africa ? '<br>接着看<b>东经 20°</b>那条，从赤道往两头走。' : !S.done.eurasia ? '<br>接着看<b>北纬 50°</b>那条，从沿海到内陆。' : !S.done.asia ? '<br>地图上新亮起来的蓝色，是高原山地气候，那里海拔高、气温低。还可以换到<b>东经 110°</b>，和非洲比一比。' : '<br>三条都走完了。地图上那片蓝色是高原山地气候，那里海拔高、气温低。');
    /** 气象站到了一个地方：新的气候就亮起来 */
    const visit = () => { const s = here(); if (S.line === 'africa' && S.d < -32) S.south = true; if (s.k === S.kind && S.saw[S.line].includes(s.k)) return; S.kind = s.k; if (!s.k) return; const l = S.saw[S.line], fresh1 = !l.includes(s.k); if (fresh1) { l.push(s.k); S.flash = 1; mapU.hot.value = s.k; sfx.ding(660 + 30 * l.length, { gain: 0.035 }); drawLog(); } say(`k${S.line}${s.k}`, `<b>${K.TYPES[s.k][0]}</b>：${K.TYPES[s.k][2]}`); };
    const finish = () => { const id = S.line; if (S.done[id] || !K.NEED[id].every((k) => S.saw[id].includes(k)) || (id === 'africa' && !S.south)) return false; S.done[id] = true; sfx.ding(880, { gain: 0.05 }); drawLog(); S.said = ''; say(`done${id}`, DONE[id] + nextLine(id)); return true; };
    const goLine = (id) => { if (id === S.line && !S.next) return; S.next = id; S.drag = null; };
    const swap = () => { S.line = S.next; S.next = null; S.d = { africa: -0.5, eurasia: -3.5, asia: 1.5 }[S.line]; S.kind = -1; S.sx = 0; load(); S.sx = xOf(S.d); S.said = ''; const s = here(); S.kind = s.k; if (!S.saw[S.line].includes(s.k)) { S.saw[S.line].push(s.k); S.flash = 1; mapU.hot.value = s.k; } drawLog(); say(`s${S.line}`, START[S.line]); };
    const reset = () => { Object.assign(S, fresh(), { drag: null, next: null, said: '', kind: 1, saw: { africa: [1], eurasia: [], asia: [] } }); load(); S.sx = xOf(S.d); W?.seg.set(0); W?.ui.relock?.(); drawLog(); drawPlay(); say('start', START.africa); };
    const drawPlay = () => { if (W) W.act.btns[0].textContent = S.play ? '停在这个月' : '让月份自己走'; };

    // ---------- 每一帧 ----------
    let key = '', mk0 = -1; const layout = (dt) => {
      const k = Math.min(1, dt * 7); if (S.next) { S.grow = Math.max(0, S.grow - dt / 0.45); if (S.grow === 0) swap(); } else S.grow = Math.min(1, S.grow + dt / 0.9); U.uG.value = S.grow; if (S.play && !S.next) S.m = (S.m + (dt * 12) / YEAR) % 12; U.uM.value = S.m;
      const X = xOf(S.d); S.sx += (X - S.sx) * (S.drag ? 1 : k); const s = here(); post.position.set(S.sx, TOP - 0.0005, PZ); post.scale.setScalar(BIG * (S.moved || S.drag ? 1 : 1 + 0.07 * Math.sin(S.clock * 4)));
      // 雨：每个地方这个月的降水，隔月之间平滑过去
      const m0 = Math.floor(S.m - 0.5 + 12) % 12, mf = (S.m - 0.5 + 12) % 1, A = monT.image.data, rainAt = (i) => { if (sea[i]) return 0; const f = (m) => (A[(m * MAXN + i) * 4 + 1] / 11) ** 2; return f(m0) * (1 - mf) + f((m0 + 1) % 12) * mf; }, tempAt = (i) => { const f = (m) => A[(m * MAXN + i) * 4] / 2 - 64; return f(m0) * (1 - mf) + f((m0 + 1) % 12) * mf; };
      { const D = cxT.image.data; for (let i = 0; i < 256; i++) { const u = (i + 0.5) / 256, a = clamp(Math.floor(u * N), 0, N - 1); D[i * 4] = 255 * ss(15, 190, rainAt(a)) * S.grow; } cxT.needsUpdate = true; cloud.uni.cover.value = 0.92; cloud.uni.t.value = S.clock; cloud.uni.wet.value = 0.55; }
      { const p = drops.geometry.attributes.position.array, q = drops.geometry.attributes.color.array, ty = 0.066; rs.forEach(([u, z, a, b], i) => { const j = clamp(Math.floor(u * N), 0, N - 1), on = a < (rainAt(j) / 260) * S.grow, sn = tempAt(j) < 0; if (!on) { p.set([0, -1, 0, 0, -1, 0], i * 6); return; } const y = ty - ((b + S.clock * (sn ? 0.25 : 1.2)) % 1) * (ty - TOP), x = XL + W0 * u; p.set([x, y, z, x, Math.min(ty, y + (sn ? 0.0014 : 0.0055)), z], i * 6); const C = sn ? 1 : 0; for (let e = 0; e < 2; e++) q.set([0.13 + 0.87 * C, 0.30 + 0.70 * C, 0.55 + 0.45 * C], i * 6 + e * 3); }); drops.geometry.attributes.position.needsUpdate = drops.geometry.attributes.color.needsUpdate = true; }
      // 地图
      S.flash = Math.max(0, S.flash - dt / 1.6); mapU.fl.value = S.flash * (0.6 + 0.4 * Math.sin(S.clock * 9)); for (let i = 1; i < 12; i++) mapU.on.value[i] += ((lit(i) ? 1 : 0) - mapU.on.value[i]) * k * 0.5; slabs.forEach((o) => { o.on += ((S.saw[S.line].includes(o.k) ? 1 : 0) - o.on) * k; o.mesh.scale.y = Math.max(0.02, o.on * S.grow); o.mesh.visible = o.on > 0.02 && S.grow > 0.05; });
      { const d = dOf(S.sx), ns1 = L.dir === 'n', [x, y] = mapXY(ns1 ? L.at : d, ns1 ? d : L.at); dot.position.set(x, y, 0.002); dot.scale.setScalar(BIG * (1 + 0.12 * Math.sin(S.clock * 4))); }
      const mi = Math.floor(S.m) % 12; nM.set([[`${mi + 1} 月`, BLUE, 800]]).show(S.grow > 0.5); nM.position.set(PH ? 0.15 : 0.198, PH ? 0.1 : 0.128, -0.075); nK.set([[s.k ? K.TYPES[s.k][0] : '海', INK, 800]]).show(S.grow > 0.5); nK.position.set(clamp(S.sx, XL + 0.04 * BIG, XR - 0.04 * BIG), 0.0205, ZF + 0.008); nK.renderOrder = 30;
      if (s.k) nSt.set([[`${n0(s.T[mi])} ℃`, RED, 800], [`${s.P[mi]} 毫米`, BLUE, 800]]); nSt.show(!!s.k && S.grow > 0.5); nSt.position.set(clamp(S.sx, XL + 0.03 * BIG, XR - 0.03 * BIG), TOP + 0.043 * (PH ? 1.4 : 1), PZ);
      badge.loc(group, XL + (PH ? 0.02 : 0.0), 0.1, -0.1); const kk = [S.line, s.i, mi].join(); if (kk !== key || dirty) { key = kk; dirty = false; drawChart(); } if (W && mi !== mk0) { mk0 = mi; if (Number(W.mon.input.value) !== mi + 1) W.mon.set(mi + 1); }
    };

    // ---------- 手 ----------
    const cv = () => document.getElementById('c'), cur = (s) => { const q = cv(); if (q) q.style.cursor = s; }, ray = new THREE.Ray(), inv = new THREE.Matrix4(), local = (rc) => { group.updateWorldMatrix(true, false); return ray.copy(rc.ray).applyMatrix4(inv.copy(group.matrixWorld).invert()); };
    const on = (r) => r.distanceToPoint(v.set(S.sx, TOP + 0.012 * BIG, PZ)) < 0.017 * (PH ? 1.7 : 1.2), land = (r) => { const t = (TOP - r.origin.y) / r.direction.y; if (!(t > 0)) return null; const p = r.at(t, new THREE.Vector3()); return p; }, onLand = (r) => { const p = land(r); return p && p.x > XL && p.x < XR && p.z > ZB && p.z < ZF + 0.016 ? p : null; };
    const pointer = {
      down(rc) { if (S.next) return true; const r = local(rc), p = land(r), a = on(r); if (!a && !onLand(r)) return false; S.drag = { off: a ? S.sx - p.x : 0, tap: !a }; S.moved = true; if (!a) { S.d = clamp(dOf(p.x), L.from, L.to); S.sx = xOf(S.d); visit(); } cur('grabbing'); return true; },
      move(rc) { const r = local(rc); if (!S.drag) { cur(on(r) ? 'grab' : onLand(r) ? 'pointer' : ''); return false; } const p = land(r); if (p) { const to = clamp(dOf(p.x + S.drag.off), L.from, L.to), n = Math.ceil(Math.abs(to - S.d)); for (let i = 1, a = S.d; i <= n; i++) { S.d = a + ((to - a) * i) / n; visit(); } S.d = to; } return true; },
      up() { if (!S.drag) return false; S.drag = null; cur(''); if (!finish() && !S.done[S.line]) { const s = here(), miss = K.NEED[S.line].filter((k) => !S.saw[S.line].includes(k)); if (s.k) { S.said = ''; say('u', miss.length ? `<b>${K.TYPES[s.k][0]}</b>：${K.TYPES[s.k][2]}<br>这条地上还有 ${miss.length} 种要看，接着拖。` : '<b>北边走完了</b>：雨林、草原、沙漠、地中海、大陆性、寒带。再往左拖过赤道，<b>一直拖到最左头</b>，看看南边是不是也这样排。'); } } return true; },
    };
    S.saw.africa = [1]; load(); S.sx = xOf(S.d); layout(0); group.traverse((o) => { for (const m of [].concat(o.material || [])) m.fog = false; });

    const go = (d) => { const n = Math.ceil(Math.abs(d - S.d)), a = S.d; for (let i = 1; i <= n; i++) { S.d = a + ((d - a) * i) / n; visit(); } S.d = d; S.moved = true; finish(); }, need = (t, f) => ({ name: `核对：${t}`, run: () => { if (!f()) throw new Error(JSON.stringify([S.saw, S.done, S.line])); } });
    return {
      debug: { S, K, go, goLine, post, qa: [
        { name: '走到热带草原', run: () => go(12), wait: 1.2 }, { name: '走到沙漠', run: () => go(25), wait: 1.2 }, need('还没走完', () => !S.done.africa), { name: '一直走到北极圈里', run: () => go(79), wait: 1.5 }, need('南边还没走', () => !S.done.africa),
        { name: '往南走', run: () => go(-34), wait: 1.2 }, need('第一条走完', () => S.done.africa), { name: '停在一月', run: () => { S.play = false; S.m = 0.5; drawPlay(); }, wait: 1 }, { name: '七月', run: () => { S.m = 6.5; }, wait: 1 },
        { name: '换到北纬 50°', run: () => W.seg.set(1, true), wait: 2.2 }, { name: '从西走到东', run: () => go(135), wait: 1.5 }, need('第二条走完', () => S.done.eurasia), { name: '换到东经 110°', run: () => W.seg.set(2, true), wait: 2.2 }, { name: '走到中国南方', run: () => go(28), wait: 1.2 }, { name: '一直往北', run: () => go(60), wait: 1.2 }, need('第三条走完', () => S.done.asia),
        { name: '重来', run: () => W.act.btns[1].click(), wait: 1.5 }, need('全部还原', () => S.line === 'africa' && !Object.keys(S.done).length && S.saw.africa.length === 1 && !S.saw.asia.length),
      ] },
      group, card: false, emerge: 'flat',
      size: { w: 0.44, d: 0.24, h: 0.18 }, view: { elev: 27, azim: 0, lookY: 0.4, frameMargin: PH ? 1.08 : 1.07 }, pointer,
      save: () => ({ line: S.next || S.line, d: S.d, m: S.m, play: S.play, saw: { africa: [...S.saw.africa], eurasia: [...S.saw.eurasia], asia: [...S.saw.asia] }, done: { ...S.done }, moved: S.moved, south: S.south }),
      restore: (o) => { Object.assign(S, { line: o.line, m: o.m, play: o.play, saw: { africa: [...o.saw.africa], eurasia: [...o.saw.eurasia], asia: [...o.saw.asia] }, done: { ...o.done }, moved: o.moved, south: o.south, next: null, drag: null, grow: 1, said: '' }); L = K.line(S.line); S.d = clamp(o.d, L.from, L.to); load(); S.sx = xOf(S.d); S.kind = here().k; W?.seg.set(IDS.indexOf(S.line)); drawLog(); drawPlay(); say('back', S.kind ? `接着刚才的。这里是<b>${K.TYPES[S.kind][0]}</b>。` : '接着刚才的，往前拖。'); },
      mount(ui) {
        const chart = h('canvas', { width: 680, height: 290, style: 'width:100%;display:block;margin:2px 0 4px' }), read = h('div', { style: 'font-size:14px;line-height:1.6;margin:0 0 6px' }), log = h('div', { class: 'timeline' }), sg = seg('', ['东经 20°', '北纬 50°', '东经 110°'], (_, i) => goLine(IDS[i]), { value: IDS.indexOf(S.line) });
        const mon = slider('月份', { min: 1, max: 12, step: 1, value: 1, fmt: (q) => `${q} 月`, onInput: (q) => { S.play = false; S.m = q - 0.5; mk0 = q - 1; drawPlay(); } }), act = buttons([{ text: '停在这个月', onClick: () => { S.play = !S.play; drawPlay(); } }, { text: '重来', ghost: true, onClick: reset }]);
        const key2 = h('div', { style: 'margin:0 0 4px;font-size:12.5px;color:#6b6454', html: '<span style="color:#d2382c">━</span> 气温（℃，左）　<span style="color:#5b9bd5">▆</span> 降水量（毫米，右）' });
        ui.controls.append(h('div', { class: 'bar-title' }, '气象站这里的一年'), mon.el, chart, key2, read, h('div', { class: 'bar-title' }, '看哪一条地'), sg.el, act.el); ui.data.append(h('div', { class: 'bar-title' }, '走到过的气候'), log); W = { ui, chart, read, log, seg: sg, mon, act }; dirty = true; drawLog(); drawPlay(); layout(0); ui.status(START[S.line]);
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; cloud.pace?.(dt); layout(d); all.forEach((l) => l.tick(d)); },
      dispose() { all.forEach((l) => l.material.map?.dispose()); [monT, yrT, cxT, zT].forEach((t) => t.dispose()); },
    };
  },
};
