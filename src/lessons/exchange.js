// 高中地理 选择性必修1 第四章第一节 陆地水体及其相互关系（课本第 64—67 页，图 4.4—4.6）。
//
// 一个问题：河、湖、地下水，谁给谁水？为什么一年里会反过来？
// 课本这一节讲的几样，画面里怎么看见：
//   河与湖：一条河连着一个湖。拖月份，雨季河水高，往湖里流，湖变大；旱季河水低，湖水流回来（洞里萨湖案例）。
//   河与地下水：地块前面切开，河边的地下水位跟着变，水往两边渗或往河里渗（图 4.5）。
//   冰川、积雪补给河：换这条河的水从哪来，冰川河夏天涨，有积雪的河春天先涨一次（图 4.6 的两条线）。
//   湖调节径流：把湖口堵上再过一年，雨季村子进水，旱季船搁浅。
// 咸海萎缩、胡佛大坝是另外的问题，这张不做，只在对照课本时说一句。推算在 kit/exchange.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buttons, slider, seg } from './kit/ui.js';
import { noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { cloudBank } from './kit/cloudbank.js';
import { sfx } from './kit/audio.js';
import * as X from './kit/exchange.js';
import { h } from '../ui/Panel.js';

const PH = innerWidth <= 760, BIG = PH ? 1.3 : 1, XL = PH ? -0.15 : -0.18, XR = PH ? 0.15 : 0.18, ZB = -0.12, ZF = 0.1, SX = (XR - XL) / 0.36;
const INK = '#24304a', RIVER = '#1f6fb2', LAKE = '#1d8f86', GROUND = '#8a5a1c', RED = '#b3362a', F = '"PingFang SC", "Songti SC", sans-serif';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const yh = (v) => 0.008 + 0.006 * v;          // 水位 → 画面里的高低（河、湖、地下水同一把尺）
// ---- 地形：后面两座山夹一条河，左前方河边低处是村子，右边一个浅湖，湖和河有一条口子连着 ----
const cx = (z) => SX * (-0.035 + 0.016 * Math.sin((z + 0.03) * 34) * ss(-0.12, -0.03, z)), lift = (z) => 0.052 * ss(-0.035, -0.125, z), LX = SX * 0.098, LZ = -0.002, LA = SX * 0.07, LB = 0.058, GX = SX * 0.012, linkZ = (x) => 0.022 - 0.012 * ss(GX, LX, x);
const noise = (x, z) => Math.sin(x * 71 + Math.sin(z * 43) * 2) * 0.5 + Math.sin(z * 97 - x * 37) * 0.5;
const ter = (x, z) => {
  const d = Math.abs(x - cx(z)), up = lift(z), bed = yh(1.5) + up, left = x < cx(z), vill = left ? Math.exp(-(((x - SX * -0.098) / 0.05) ** 2) - ((z - 0.052) / 0.05) ** 2) : 0;
  let y = yh(7.75) + 0.0012 * noise(x, z) + 0.05 * Math.max(0, d - 0.075) * (left ? 1 : 0.25); y = mix(y, yh(X.FLOOD) + 0.02 * Math.max(0, d - 0.075), vill);
  const m = 0.082 * Math.exp(-(((x - SX * -0.125) / 0.058) ** 2) - ((z + 0.108) / 0.044) ** 2) + 0.07 * Math.exp(-(((x - SX * 0.045) / 0.05) ** 2) - ((z + 0.12) / 0.036) ** 2) + 0.034 * Math.exp(-(((x - SX * 0.15) / 0.045) ** 2) - ((z + 0.118) / 0.034) ** 2);
  y += m * (1 + 0.13 * noise(x * 1.7, z * 1.7)); y = mix(Math.min(y, bed + 0.036), y, ss(0.012, 0.05, d) * 0.999 + 0.001 * 0);
  if (z > -0.05) y = Math.min(y, mix(mix(yh(1.5), yh(7.4), ss(0.006, 0.024, d)), y, ss(0.02, 0.03, d)));
  if (left && z > 0) y = Math.min(y, mix(yh(X.FLOOD - 0.04), y, Math.max(ss(0.012, 0.03, Math.abs(z - 0.052)), ss(0.06, 0.075, d))));          // 村口的岸最低：河水先从这里漫进去
  y = Math.min(y, mix(bed, y, ss(0.0045, 0.021, d)));
  const e = Math.hypot((x - LX) / LA, (z - LZ) / LB) * (1 + 0.05 * Math.sin(Math.atan2(z - LZ, x - LX) * 5)); y = Math.min(y, mix(yh(2.4), Math.max(y, yh(7.5)), clamp((e - 0.22) / 0.78, 0, 1)));
  if (x > cx(z) && x < LX) { const q = Math.abs(z - linkZ(x)); y = Math.min(y, mix(yh(2.5), y, ss(0.004, 0.012, q))); }
  return y;
};

const ROWS = [['in', '河补湖', '河水位高过湖面'], ['back', '湖补河', '湖面高过河水位'], ['down', '河补地下水', '河水位高过地下水位'], ['up', '地下水补河', '地下水位高过河水位']];
const START = '这条河连着一个湖，前面切开，能看见地下。<b>拖月份</b>走完一年，看水往哪边流：河水涨起来时去了哪，枯水时又从哪来。';

export default {
  id: 'exchange',
  fig: '图4.5',
  title: '河、湖、地下水互相补水',
  flow: 'explore',
  ask: '湄公河边的洞里萨湖，雨季能涨到 1.6 万平方千米，旱季只剩 2 400 平方千米。湖里多出来的水从哪来，后来又去了哪？旱季几个月不怎么下雨，河为什么没有断流？',
  need: '拖月份看一年里水往哪边流；再把湖口堵上，看河边的村子和船会怎样',
  conclusion: {
    page: 70,
    quote: '当河流处于丰水期时，河流水位高于地下水位，河流补给地下水，把部分河水暂时储存在地下；当河流处于枯水期时，河流水位低于地下水位，则地下水补给河流（图4.5）。河流与地下水的相互补给，使得部分河流在丰水期时水位不至于过高，在枯水期时也能长流不断。',
    why: '<b>往哪边流</b>：水从水位高的一边流向水位低的一边。河水涨得快、落得也快，湖和地下水慢半拍：河涨起来时它最高，往湖里流、往地下渗；河落下去以后，湖面和地下水位反而高了，水又回到河里。<br><b>湖的作用</b>：雨季存一部分洪水，下游的洪峰变低、来得也晚一些；旱季把水还给河，船还能走，田还能浇。水库就是人造的湖，由人来决定什么时候存、什么时候放。<br><b>河水从哪来</b>：主要靠冰川融水的河，夏天气温最高时水最大；冬天有积雪的地方，春天雪一化，河先涨一次，叫春汛。<br><b>湖也可能只收不还</b>：内流区的湖在河的尽头，主要靠河水补给。咸海就是这样：20 世纪 60 年代以后，流域里大量修渠引水灌溉，流进咸海的水快速减少，湖就急剧缩小。',
    src: '课本第 64—67 页 · 第四章 第一节 陆地水体及其相互关系',
  },

  create({ tag }) {
    const group = new THREE.Group(), v = new THREE.Vector3(), O = new THREE.Object3D(), c = new THREE.Color(), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(91);
    const fresh = () => ({ m: 1.5, src: 'rain', open: true, play: false, saw: {}, shut: { flood: false, boat: false }, srcs: ['rain'], old: null, said: '', done: false });
    const S = { ...fresh(), clock: 0, gate: 1, hover: false }; let Y = X.year(S.src, S.open), W = null, now = X.at(Y, S.m), vis = { ...now };
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, fog: false, ...o }), still = (o) => { o.raycast = () => {}; return o; }, add = (g, m, p = group) => { const o = still(new THREE.Mesh(g, m)); p.add(o); return o; };
    const U = { uH: { value: 5 }, uL: { value: 5 }, uG: { value: 5 }, uC: { value: 0 }, uSnow: { value: 1 }, uWet: { value: 0 }, uDry: { value: 0 }, uV: { value: 0 } };
    const NS = `float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }`;
    const hook = (m, key, vh, vb, fb, fh) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${vh}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vb}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${fh}`).replace('#include <color_fragment>', `#include <color_fragment>\n${fb}`); }; m.customProgramCacheKey = () => key; return m; };

    // ---------- 地面 ----------
    const NX = PH ? 200 : 260, NZ = PH ? 120 : 160;
    { const g = new THREE.PlaneGeometry(XR - XL, ZF - ZB, NX, NZ).rotateX(-Math.PI / 2).translate(0, 0, (ZF + ZB) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ter(p.getX(i), p.getZ(i))); g.computeVertexNormals();
      const o = add(g, hook(std(0xffffff), 'ex-land', 'varying vec3 vL; varying vec3 vNo;', 'vL = position; vNo = normal;', `{ vec2 p = vL.xz; float n = 0.5 * ns(p * 140.0) + 0.5 * ns(p * 520.0), big = ns(p * 30.0), steep = 1.0 - normalize(vNo).y;
        vec3 lush = mix(vec3(0.24, 0.42, 0.14), vec3(0.45, 0.61, 0.24), 0.6 * n + 0.4 * big), dry = mix(vec3(0.55, 0.50, 0.26), vec3(0.72, 0.66, 0.38), 0.6 * n + 0.4 * big), rock = mix(vec3(0.42, 0.37, 0.31), vec3(0.62, 0.56, 0.48), n), mud = mix(vec3(0.56, 0.45, 0.30), vec3(0.72, 0.60, 0.42), n);
        vec3 col = mix(lush, dry, uDry * 0.75); col = mix(col, rock, smoothstep(0.10, 0.30, steep + 0.12 * (n - 0.5)) * smoothstep(${(yh(8) + 0.004).toFixed(4)}, ${(yh(8) + 0.022).toFixed(4)}, vL.y)); col = mix(mud, col, smoothstep(${(yh(6.4)).toFixed(4)}, ${(yh(7.1)).toFixed(4)}, vL.y + 0.0016 * (n - 0.5)));
        float sn = smoothstep(uSnow - 0.004, uSnow + 0.004, vL.y + 0.014 * (big - 0.5) + 0.006 * (n - 0.5)) * (1.0 - 0.55 * smoothstep(0.30, 0.55, steep)); col = mix(col, vec3(0.94, 0.96, 0.99), sn); diffuseColor.rgb = col * (1.0 - 0.14 * uWet * (1.0 - sn)); }`, `varying vec3 vL; varying vec3 vNo; uniform float uSnow, uWet, uDry; ${NS}`)); o.receiveShadow = true; }

    // ---------- 切面：上面是能存水的沙土，下面是不透水的岩层；地下水位以下是湿的 ----------
    { const m = hook(std(0xffffff, { side: THREE.DoubleSide }), 'ex-side', 'attribute vec2 aD; varying vec3 vL; varying vec2 vD;', 'vL = position; vD = aD;', `{ float u = vL.x + vL.z, n = 0.5 * ns(vec2(u, vL.y) * 420.0) + 0.5 * ns(vec2(u, vL.y) * 1300.0), peb = smoothstep(0.72, 0.80, ns(vec2(u * 300.0, vL.y * 420.0)));
        vec3 sandy = mix(vec3(0.72, 0.57, 0.37), vec3(0.88, 0.74, 0.52), n); sandy = mix(sandy, vec3(0.60, 0.50, 0.38), 0.5 * peb); vec3 base = mix(vec3(0.33, 0.31, 0.31), vec3(0.46, 0.43, 0.42), 0.6 * n + 0.4 * ns(vec2(u * 30.0, vL.y * 900.0)));
        float tb = 0.008 + 0.006 * (uG + (uH - uG) * exp(-vD.x / 0.034)) + vD.y, wet = smoothstep(tb + 0.0005, tb - 0.0005, vL.y); vec3 col = mix(sandy, mix(vec3(0.30, 0.50, 0.66), vec3(0.44, 0.64, 0.78), n), 0.72 * wet); float rk = smoothstep(0.0125, 0.0115, vL.y + 0.0012 * ns(vec2(u * 60.0, 1.0))); col = mix(col, base, rk);
        float ln = (1.0 - smoothstep(0.00030, 0.00055, abs(vL.y - tb))) * step(0.42, fract(u * 130.0)) * (1.0 - step(0.03, vD.y)); col = mix(col, vec3(0.10, 0.24, 0.52), ln); diffuseColor.rgb = mix(vec3(0.40, 0.30, 0.18), col, smoothstep(0.0, 0.0016, vD.y < 0.0 ? 1.0 : 1.0)); }`, `varying vec3 vL; varying vec2 vD; uniform float uH, uL, uG; ${NS}`);
      const row = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); for (const pts of [row(NX, (u) => [mix(XL, XR, u), ZF]), row(NX, (u) => [mix(XR, XL, u), ZB]), row(NZ, (u) => [XL, mix(ZB, ZF, u)]), row(NZ, (u) => [XR, mix(ZF, ZB, u)])]) { const p = [], a = [], id = []; pts.forEach(([x, z], i) => { const y = ter(x, z), d = Math.max(0, Math.abs(x - cx(z)) - 0.012); for (const k of [1, 0]) { p.push(x, y * k, z); a.push(d, lift(z) * 1.1); } if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('aD', new THREE.Float32BufferAttribute(a, 2)); q.setIndex(id); q.computeVertexNormals(); add(q, m); } }

    // ---------- 水：整张水面，河这边用河的水位、湖那边用湖的水位；岸线由地形自己切出来 ----------
    const WX = PH ? 150 : 200, WZ = PH ? 96 : 130, wg = new THREE.PlaneGeometry(XR - XL, ZF - ZB, WX, WZ).rotateX(-Math.PI / 2).translate(0, 0, (ZF + ZB) / 2), wp = wg.attributes.position, wn = wp.count, wT = new Float32Array(wn), wA = new Float32Array(wn), wLf = new Float32Array(wn), wDp = new THREE.BufferAttribute(new Float32Array(wn), 1), wRv = new Float32Array(wn), wMt = new Float32Array(wn);
    for (let i = 0; i < wn; i++) { const x = wp.getX(i), z = wp.getZ(i); wT[i] = ter(x, z); const nr = ss(0.034, 0.024, Math.abs(x - cx(z))); wLf[i] = lift(z) * nr; wMt[i] = ss(-0.035, -0.085, z) * nr; wA[i] = x - GX; wRv[i] = ss(0.05, 0.03, Math.abs(x - cx(z))); } wg.setAttribute('aDp', wDp); wg.setAttribute('aRv', new THREE.BufferAttribute(wRv, 1));
    /** 这一处的水面高（shut：闸关着，两边断开；开着时在口子里平缓过渡） */
    const wAt = (dx, up, H, L, k) => yh(mix(H, L, k > 0.5 ? ss(-0.012, 0.022, dx) : dx > 0 ? 1 : 0)) + up;
    const waterM = hook(std(0xffffff, { roughness: 0.16, metalness: 0.02, transparent: true, depthWrite: false }), 'ex-water', 'attribute float aDp; attribute float aRv; varying float vDp; varying float vRv; varying vec3 vL;', 'vDp = aDp; vRv = aRv; vL = position;', `{ float k = clamp(vDp / 0.022, 0.0, 1.0), r = ns(vec2(vL.x * 420.0, vL.z * 130.0 - uC * 2.6)), l = ns(vL.xz * 240.0 + vec2(uC * 0.5, uC * 0.3)), w = mix(l, r, vRv); vec3 col = mix(vec3(0.42, 0.68, 0.74), vec3(0.09, 0.33, 0.52), smoothstep(0.0, 1.0, k)); col = mix(col, vec3(0.90, 0.96, 0.98), 0.35 * smoothstep(0.64, 0.92, w)); diffuseColor = vec4(col, smoothstep(0.0, 0.0016, vDp) * mix(0.72, 0.95, k)); }`, `varying float vDp; varying float vRv; varying vec3 vL; uniform float uC; ${NS}`);
    const water = add(wg, waterM); water.renderOrder = 3; water.receiveShadow = true; water.frustumCulled = false;
    // 切面上露出来的河水
    const FN = 80, fx = Array.from({ length: FN + 1 }, (_, i) => cx(ZF) + (i / FN - 0.5) * 0.1), fT = fx.map((x) => ter(x, ZF)), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((FN + 1) * 6), 3)); { const id = []; for (let i = 0; i < FN; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); fg.setIndex(id); } const face = add(fg, new THREE.MeshBasicMaterial({ color: 0x2f7fae, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); face.frustumCulled = false;
    const pourWater = () => { const H = vis.h, L = vis.L, a = wp.array, d = wDp.array; for (let i = 0; i < wn; i++) { const y = wAt(wA[i], wLf[i], mix(H, 2.6 + (H - 3) * 0.16, wMt[i]), L, S.gate); a[i * 3 + 1] = y; d[i] = y - wT[i]; } wp.needsUpdate = wDp.needsUpdate = true; const b = fg.attributes.position.array; for (let i = 0; i <= FN; i++) { const y = Math.max(fT[i], yh(H)); b.set([fx[i], fT[i], ZF + 0.0002, fx[i], y, ZF + 0.0002], i * 6); } fg.attributes.position.needsUpdate = true; };

    // ---------- 房子、树、船、闸 ----------
    const tint = (g, col) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, box = (w, hh, d, x, y, z, col) => tint(new THREE.BoxGeometry(w, hh, d).translate(x, y, z), col), vm = std(0xffffff, { vertexColors: true, flatShading: true });
    { const q = []; for (const [x, z, r, s, col] of [[-0.094, 0.036, 0.2, 1, 0xb5553a], [-0.081, 0.053, -0.1, 1.05, 0x9d4a35], [-0.104, 0.058, 0.35, 0.95, 0xb5553a], [-0.09, 0.075, 0.05, 1.1, 0xa85038], [-0.118, 0.04, -0.2, 0.95, 0x9d4a35], [-0.117, 0.076, 0.25, 1, 0xb5553a], [-0.079, 0.022, 0.1, 0.9, 0xa85038]]) { const X0 = x * SX, y = Math.min(ter(X0, z), ter(X0 + 0.004, z), ter(X0 - 0.004, z)) - 0.0006, w = 0.0105 * s, d = 0.0078 * s, hh = 0.0062 * s, roof = new THREE.CylinderGeometry(d * 0.68, d * 0.68, w * 1.1, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2); roof.scale(1, 0.62, 1).translate(0, hh + d * 0.2, 0); const g = mergeGeometries([box(w, hh, d, 0, hh / 2, 0, 0xf1e9d8), tint(roof, col), box(0.0018, 0.0034, 0.0004, 0.0012, 0.0017, d / 2, 0x6b4a30)]); g.rotateY(r).translate(X0, y, z); q.push(g); } const o = add(mergeGeometries(q), vm); o.castShadow = o.receiveShadow = true; }
    { const tg = mergeGeometries([tint(new THREE.CylinderGeometry(0.0006, 0.0009, 0.004, 6).translate(0, 0.002, 0), 0x6b5440), tint(new THREE.IcosahedronGeometry(0.0034, 1).scale(1, 1.15, 1).translate(0, 0.0066, 0), 0x4f7f38), tint(new THREE.IcosahedronGeometry(0.0024, 1).translate(0.002, 0.005, 0.001), 0x5f9143)]), P = []; for (let t = 0; t < 900 && P.length < (PH ? 90 : 130); t++) { const x = mix(XL + 0.006, XR - 0.006, rnd()), z = mix(ZB + 0.012, ZF - 0.006, rnd()), y = ter(x, z), d = Math.abs(x - cx(z)); if (y < yh(7.45) || y > 0.095 || d < 0.03 || rnd() < ss(0.06, 0.03, d) || (Math.abs(x - SX * -0.098) < 0.034 && z > 0.01 && z < 0.092) || Math.hypot((x - LX) / LA, (z - LZ) / LB) < 1.06 || (x < GX + 0.012 && x > GX - 0.012 && Math.abs(z - 0.022) < 0.016)) continue; P.push([x, y - 0.0006, z]); } const m = still(new THREE.InstancedMesh(tg, vm, P.length)); P.forEach(([x, y, z], i) => { O.position.set(x, y, z); O.rotation.set(0, rnd() * 6, 0); O.scale.setScalar(0.75 + rnd() * 0.6); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.castShadow = true; m.userData.noFrame = true; group.add(m); }
    const BZ = 0.083, boat = add(mergeGeometries([(() => { const g = new THREE.CylinderGeometry(0.0036, 0.0022, 0.0036, 4, 1).rotateY(Math.PI / 4); g.scale(1, 1, 2.5); return tint(g, 0x8a4f2c); })(), box(0.0036, 0.0026, 0.006, 0, 0.003, -0.001, 0xf0e6cf), box(0.0044, 0.0006, 0.0072, 0, 0.0045, -0.001, 0xb5553a)]), vm); boat.scale.setScalar(BIG); boat.castShadow = true;
    const gate = new THREE.Group(); { const gy = yh(7.5), q = []; for (const s of [-1, 1]) q.push(box(0.0044, 0.02, 0.0044, 0, gy - 0.004, s * 0.0125, 0x9a948a)); q.push(box(0.0054, 0.0024, 0.032, 0, gy + 0.0072, 0, 0x857f76), box(0.0026, 0.0036, 0.0026, 0, gy + 0.01, 0, 0xb3362a)); const fr = add(mergeGeometries(q), vm, gate); fr.castShadow = true; } const leaf = add(tint(new THREE.BoxGeometry(0.0022, 0.031, 0.0215), 0x8b5f30), vm, gate); leaf.castShadow = true; gate.position.set(GX, 0, linkZ(GX)); group.add(gate);
    const ring = add(new THREE.RingGeometry(0.019, 0.0212, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); ring.position.set(GX, yh(8.6), linkZ(GX)); ring.renderOrder = 9; ring.userData.noFrame = true;
    // 冰川：挂在河源头的山谷里
    const ice = (() => { const g = new THREE.PlaneGeometry(0.05, 0.05, 40, 40).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 1.1 + cx(-0.105), z = p.getZ(i) - 0.0955, d = Math.abs(x - cx(z)), t = ss(-0.074, -0.096, z), hh = 0.024 * t * (1 - (d / 0.023) ** 2) + 0.0011 * Math.sin(z * 900 + d * 160) * t; p.setXYZ(i, x, z < ZB ? ter(x, ZB) - 0.001 : Math.max(ter(x, z) - 0.002, yh(2.2) + lift(z) + hh), Math.max(z, ZB)); } g.computeVertexNormals(); const o = add(g, std(0xdceef7, { roughness: 0.35, emissive: 0x5b8fae, emissiveIntensity: 0.18 })); o.visible = false; return o; })();

    // ---------- 水流：口子里的流线、河面上的流线、切面里的渗水 ----------
    const NQ = 26, NV = 34, NP = PH ? 60 : 90, dash = (n, col, w, l) => { const g = new THREE.PlaneGeometry(l, w).rotateX(-Math.PI / 2), m = still(new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, depthWrite: false, fog: false }), n)); m.renderOrder = 6; m.frustumCulled = false; m.userData.noFrame = true; group.add(m); return m; }, qD = dash(NQ, 0xffffff, 0.0011 * BIG, 0.0062), rD = dash(NV, 0xffffff, 0.0008 * BIG, 0.006), qs = Array.from({ length: NQ }, () => [rnd(), rnd()]), rs = Array.from({ length: NV }, () => [rnd(), rnd()]);
    const dropG = new THREE.CircleGeometry(0.00095 * BIG, 12), pD = still(new THREE.InstancedMesh(dropG, new THREE.MeshBasicMaterial({ color: 0x0f4f8f, transparent: true, opacity: 0.95, fog: false, depthWrite: false }), NP)); pD.renderOrder = 7; pD.frustumCulled = false; pD.userData.noFrame = true; group.add(pD); const ps = Array.from({ length: NP }, (_, i) => [rnd(), rnd(), i % 2 ? 1 : -1]);
    const flow = (d) => {
      const { ql, qg, h: H, L, G } = vis, sg = clamp(ql / 0.35, -1, 1), open = S.gate > 0.5; O.rotation.set(0, 0, 0);
      qs.forEach((q, i) => { q[0] = (q[0] + d * sg * 0.7 + 1) % 1; const x = mix(cx(0.022) + 0.012, LX - LA * 0.42, q[0]), z = linkZ(x) + (q[1] - 0.5) * mix(0.008, 0.02, ss(0.6, 1, q[0])), f = open ? ss(0, 0.12, q[0]) * ss(1, 0.86, q[0]) * ss(0.06, 0.2, Math.abs(sg)) : 0; O.position.set(x, wAt(x - GX, 0, H, L, S.gate) + 0.0008, z); O.scale.set(Math.max(1e-4, f * (0.6 + 0.7 * Math.abs(sg))), 1, Math.max(1e-4, f)); O.updateMatrix(); qD.setMatrixAt(i, O.matrix); }); qD.instanceMatrix.needsUpdate = true;
      const sp = 0.10 + 0.16 * clamp(vis.out / 2, 0, 1.3); rs.forEach((q, i) => { q[0] = (q[0] + d * sp) % 1; const z = mix(-0.095, ZF - 0.003, q[0]), wd = mix(0.0075, 0.004, ss(-0.035, -0.085, z)), x = cx(z) + (q[1] - 0.5) * wd * 2; O.position.set(x, yh(mix(H, 2.6 + (H - 3) * 0.16, ss(-0.035, -0.085, z))) + lift(z) + 0.0007, z); O.rotation.set(0, Math.PI / 2 + Math.atan((cx(z + 0.002) - cx(z - 0.002)) / 0.004) * 1, 0); const f = ss(0, 0.08, q[0]) * ss(1, 0.95, q[0]); O.scale.set(f * (0.7 + 0.4 * clamp(vis.out, 0, 2)), 1, f); O.updateMatrix(); rD.setMatrixAt(i, O.matrix); }); rD.instanceMatrix.needsUpdate = true; O.rotation.set(0, 0, 0);
      const s2 = clamp(qg / 0.1, -1, 1); ps.forEach((q, i) => { q[0] = (q[0] + d * s2 * 0.34 + 1) % 1; const dd = 0.006 + 0.06 * q[0], x = cx(ZF) + q[2] * (0.010 + dd), tb = yh(G + (H - G) * Math.exp(-dd / 0.034)), y = mix(0.0145, tb - 0.0014, 0.25 + 0.75 * q[1]), f = ss(0, 0.1, q[0]) * ss(1, 0.8, q[0]) * ss(0.05, 0.25, Math.abs(s2)); O.position.set(x, y, ZF + 0.0009); O.scale.setScalar(x < XL + 0.003 || x > XR - 0.003 || y > ter(x, ZF) - 0.0015 ? 1e-4 : Math.max(1e-4, f)); O.updateMatrix(); pD.setMatrixAt(i, O.matrix); }); pD.instanceMatrix.needsUpdate = true;
    };

    // ---------- 雨 ----------
    const cloud = cloudBank({ x0: XL + 0.02, x1: XR - 0.03, y0: 0, y1: 0.024, z0: ZB, z1: ZB + 0.07, scale: 0.07 }); cloud.mesh.position.y = 0.152; group.add(cloud.mesh);
    const NR = 260, rr = Array.from({ length: NR }, () => [rnd(), rnd(), rnd(), rnd()]), rain = still(new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x4d79a8, transparent: true, opacity: 0.6, depthWrite: false, fog: false }))); rain.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); rain.frustumCulled = false; rain.renderOrder = 8; rain.userData.noFrame = true; group.add(rain);
    const pour = (k) => { const A = rain.geometry.attributes.position.array; rr.forEach(([u, w, a, b], i) => { if (a > k) { A.set([0, -1, 0, 0, -1, 0], i * 6); return; } const x = mix(XL + 0.03, XR - 0.04, u), z = mix(ZB + 0.005, ZB + 0.075, w), y0 = ter(x, z), y = 0.152 - ((b + S.clock * 1.2) % 1) * (0.152 - y0); A.set([x, y, z, x + 0.0004, y + 0.006, z], i * 6); }); rain.geometry.attributes.position.needsUpdate = true; rain.visible = k > 0.01; };
    /** 这个月的天气：雨多大、雪线在哪、草黄不黄（示意） */
    const sky = (m) => { const q = X.inflow(S.src, m) / X.SRC[S.src].k, sum = ss(3.6, 5.4, m) * ss(10.4, 9, m); if (S.src === 'rain') return { rain: ss(0.45, 2.2, q), snow: 1, dry: 1 - ss(4.2, 6, m) * ss(12, 10.4, m) }; if (S.src === 'glacier') return { rain: 0, snow: mix(0.062, 0.093, ss(4.5, 7, m) * ss(10.5, 8.5, m)), dry: 0.55 + 0.35 * (1 - sum) }; const melt = ss(2.6, 5, m) * ss(11.6, 10.6, m); return { rain: ss(1, 2, q) * ss(5.4, 6.6, m), snow: mix(0.0, 0.17, melt), dry: 1 - sum }; };

    // ---------- 字 ----------
    const lab = (paper, hh = 0.0112) => { const l = liveLabel(group, hh * BIG * (PH ? 1.15 : 1) * (innerHeight < 500 ? 1.3 : 1), { px: 56, paper }); l.userData.noFrame = true; l.material.fog = false; return l; };
    const nM = lab('#1f4f9e', 0.0134), nG = lab('#d9cfb8'), nQ = lab('#8fc4bd'), nS = lab('#cdb48a'), nV = lab('#d9a39a'), nB = lab('#d9a39a'), nT = lab(null, 0.0094), nR = lab(null, 0.0094), nK = lab('#9cc3da', 0.0104), all = [nM, nG, nQ, nS, nV, nB, nT, nR, nK];
    const badge = noteBadge(tag, '示意：竖直方向夸大了。冰川河、有积雪的河，一年里各月来水的比重取自课本图 4.6；雨水河的各月来水、水位的高低、湖和地下水反应的快慢，是照课本的规律推的，不是湄公河的实测；三条河的大小是为了用同一个村子比，调成差不多的');

    // ---------- 说的话：只看这个月是什么情况，不留旧话 ----------
    const MON = (m) => (Math.floor(m) % 12) + 1, D = 0.05, dir = (a) => (Math.abs(a) < D ? 0 : Math.sign(a)), say = (k, t) => { if (S.said === k || !W) return; S.said = k; tell(W.ui, t, true); };
    const talk = () => {
      const a = now, m = MON(S.m), l = S.open ? dir(a.h - a.L) : 0, g = dir(a.h - a.G), flood = a.h > X.FLOOD, stuck = a.h < X.BOAT, back = Math.max(0, -a.ql) + Math.max(0, -a.qg), part = Math.round((back / a.out) * 10); let t;
      const why = S.src === 'glacier' ? (m >= 6 && m <= 8 ? '夏天气温最高，山上的冰川化得最多。' : m >= 11 || m <= 4 ? '天冷，冰川几乎不化。' : '') : S.src === 'snow' ? (m === 4 || m === 5 ? '<b>天暖了，冬天的积雪化成水，河先涨了一次，这叫春汛。</b>' : m >= 7 && m <= 8 ? '夏天雨多，河接着涨，比春汛更大。' : m === 9 || m === 10 ? '雨慢慢少了，河水开始退。' : m === 12 || m <= 3 ? '冬天的降水积成了雪，暂时不进河。' : '') : m >= 6 && m <= 9 ? '雨季，上游来的水多。' : m === 10 ? '雨季快结束，上游来的水少了。' : m >= 11 || m <= 3 ? '旱季，上游来的水很少。' : m === 4 ? '雨季还没到，上游来的水还很少。' : '雨季开始了。';
      if (flood) t = `${why}<b>村子进水了。</b>湖口堵着，水进不了湖，全挤在河里，水位还很高。`;
      else if (stuck) t = `${why}<b>河水太浅，船搁浅了。</b>湖口堵着，没有湖水来补。河里只有上游来的一点水${g < 0 ? '和地下水补的水，所以很浅，但还没有断' : ''}。`;
      else if (!S.open) t = `${why}湖口堵着，河和湖不来往。${g > 0 ? '河水位比地下水位高，水往两边地下渗。' : g < 0 ? '河水位比地下水位低，地下水往河里渗。' : '河水位和地下水位差不多高。'}`;
      else if (l > 0 && g > 0) t = `${why}<b>河水位比湖面、地下水位都高</b>：一部分水流进湖里存起来，一部分渗到两边的地下。${a.h > 5.6 ? '下游的洪水就没那么大。' : ''}`;
      else if (l > 0) t = `${why}河水涨过了湖面，开始<b>往湖里流</b>。${g < 0 ? '地下水位还比河高一点，还在往河里渗。' : ''}`;
      else if (l < 0 && g > 0) t = `${why}河水落得快，已经低过湖面，<b>湖水开始流回河里</b>。${'河水位还比地下水位高，还在往地下渗。'}`;
      else if (l < 0) t = `${why}<b>河水位比湖面、地下水位都低</b>，湖水和地下水都往河里补。${part >= 2 ? `这时河里流的水，约有${'零一二三四五六七八九十'[part]}成是它们给的（示意）。` : ''}`;
      else t = `${why}河面和湖面差不多一样高，水快要<b>掉头</b>了。`;
      const n = Object.keys(S.saw).length; if (n === 4 && S.open && !S.shut.flood && !S.shut.boat) t += '<br>四种都看到了。<b>点一下湖口的闸</b>，把它堵上，再拖一年看看。'; else if (!S.open && S.shut.flood !== S.shut.boat) t += `<br>再拖到<b>${S.shut.flood ? '水小的月份，看看船' : '水大的月份，看看村子'}</b>。`; else if (!S.open && S.shut.flood && S.shut.boat) t += '<br>水大的时候、水小的时候都看过了。把湖口<b>打开</b>，比一比。'; else if ((S.shut.flood || S.shut.boat) && S.open && S.srcs.length < 2) t += '<br>再<b>换一换这条河的水从哪来</b>。';
      say(`${S.src}${S.open}${m}${l}${g}${flood}${stuck}${n === 4}${S.srcs.length}${S.shut.flood}${S.shut.boat}`, t);
    };
    const mark = () => { const a = now; const see = (k) => { if (!S.saw[k]) { S.saw[k] = MON(S.m); drawLog(); } }; if (S.open) { if (a.h - a.L > 0.15) see('in'); if (a.L - a.h > 0.15) see('back'); } if (a.h - a.G > 0.15) see('down'); if (a.G - a.h > 0.15) see('up'); if (a.h > X.FLOOD && !S.shut.flood) { S.shut.flood = true; drawLog(); } if (a.h < X.BOAT && !S.shut.boat) { S.shut.boat = true; drawLog(); } if (!S.done && Object.keys(S.saw).length === 4) { S.done = true; W?.ui.unlock(); } };

    // ---------- 侧栏 ----------
    const drawChart = () => {
      if (!W) return; const k = W.chart, g = k.getContext('2d'), w = k.width, H = k.height, x0 = 20, x1 = w - 20, B = H - 38, T0 = 14, lo = 2.4, hi = 7.8, y = (q) => B - ((q - lo) / (hi - lo)) * (B - T0), x = (m) => x0 + (m / 12) * (x1 - x0); g.clearRect(0, 0, w, H); g.font = `500 21px ${F}`; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(36,48,74,0.05)'; for (let i = 0; i < 12; i += 2) g.fillRect(x(i), T0, x(1) - x(0), B - T0); g.strokeStyle = '#b9ab8c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, B); g.lineTo(x1, B); g.stroke(); g.setLineDash([8, 6]); for (const [q, t] of [[X.FLOOD, '高过这里，村子进水'], [X.BOAT, '低过这里，船走不了']]) { g.strokeStyle = 'rgba(179,54,42,0.6)'; g.beginPath(); g.moveTo(x0, y(q)); g.lineTo(x1, y(q)); g.stroke(); g.fillStyle = 'rgba(179,54,42,0.85)'; g.textAlign = q > 5 ? 'left' : 'center'; g.font = `500 21px ${F}`; g.fillText(t, q > 5 ? x0 + 6 : (x0 + x1) / 2 + 40, y(q) + (q > 5 ? -13 : 14)); } g.font = `500 21px ${F}`;
      const line = (Z, key, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); Z.forEach((a, i) => (i ? g.lineTo(x(a.m), y(a[key])) : g.moveTo(x(a.m), y(a[key])))); g.stroke(); }; if (S.old) line(S.old, 'h', 'rgba(31,111,178,0.45)', 3); g.setLineDash([]); line(Y, 'G', GROUND, 4); if (S.open) line(Y, 'L', LAKE, 4); line(Y, 'h', RIVER, 5.5);
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x(S.m), T0); g.lineTo(x(S.m), B); g.stroke(); for (const [key, col] of [['G', GROUND], ...(S.open ? [['L', LAKE]] : []), ['h', RIVER]]) { g.fillStyle = col; g.beginPath(); g.arc(x(S.m), y(now[key]), 7, 0, 7); g.fill(); }
      g.fillStyle = '#4b5263'; g.textAlign = 'center'; for (let i = 0; i < 12; i += PH ? 2 : 1) g.fillText(`${i + 1}`, x(i + 0.5), H - 18);
    };
    const drawLog = () => { if (!W) return; W.log.replaceChildren(...ROWS.map(([k, a, b]) => h('span', { style: `display:inline-block;margin:0 10px 2px 0;font-size:13px;${S.saw[k] ? '' : 'opacity:.45'}` }, `${S.saw[k] ? '✓' : '○'} ${a}`)), h('span', { style: `display:inline-block;font-size:13px;${S.shut.flood || S.shut.boat ? '' : 'opacity:.45'}` }, `${S.shut.flood || S.shut.boat ? '✓' : '○'} 堵上湖口会怎样`)); };
    const drawAct = () => { if (!W) return; W.act.btns[0].textContent = S.open ? '堵上湖口' : '打开湖口'; W.act.btns[1].textContent = S.play ? '停一停' : '往后走'; W.key.innerHTML = `<span style="color:${RIVER}">━</span> 河水位　${S.open ? `<span style="color:${LAKE}">━</span> 湖水位　` : ''}<span style="color:${GROUND}">━</span> 地下水位${S.old ? `　<span style="color:${RIVER};opacity:.6">┅</span> 刚才的河水位` : ''}`; };

    // ---------- 学生做的事 ----------
    const redo = () => { Y = X.year(S.src, S.open); now = X.at(Y, S.m); S.said = ''; drawAct(); drawChart(); mark(); talk(); };
    const setM = (m) => { const from = S.m; S.m = clamp(m, 0, 11.99); const n = Math.max(1, Math.ceil(Math.abs(S.m - from) / 0.25)); for (let i = 1; i <= n; i++) { const to = S.m; S.m = from + ((to - from) * i) / n; now = X.at(Y, S.m); mark(); S.m = to; } now = X.at(Y, S.m); drawChart(); talk(); };
    const toggle = () => { S.old = Y; S.open = !S.open; sfx.ding(S.open ? 640 : 420, { gain: 0.05 }); redo(); S.said = ''; say('gate' + S.open, S.open ? '湖口打开了，又过了几年，河和湖重新连起来。<b>再拖月份</b>比一比。' : '假设湖口<b>早就堵上了，已经过了好几年</b>：河水进不来，湖里的水慢慢蒸发掉，只剩一小片。<b>再拖一年</b>，看看雨季和旱季。'); };
    const setSrc = (k) => { if (k === S.src) return; S.old = null; S.src = k; if (!S.srcs.includes(k)) S.srcs.push(k); redo(); };
    const reset = () => { Object.assign(S, fresh()); W?.seg.set(0); W?.ui.relock?.(); redo(); S.saw = {}; drawLog(); S.said = ''; say('start', START); };

    // ---------- 每一帧 ----------
    const layout = (d) => {
      if (S.play) { const m = S.m + d * 0.75; if (m >= 12) S.m = 0; setM(m >= 12 ? 0 : m); } if (W && (S.play || document.activeElement !== W.time.input)) W.time.set(Math.round(S.m * 100));
      const k = Math.min(1, d * 7); for (const q in vis) vis[q] = d ? vis[q] + (now[q] - vis[q]) * k : now[q]; S.gate += ((S.open ? 1 : 0) - S.gate) * Math.min(1, d * 5); U.uH.value = vis.h; U.uL.value = vis.L; U.uG.value = vis.G; U.uC.value = S.clock; const q = sky(S.m), e = Math.min(1, d ? d * 4 : 1); U.uSnow.value += (q.snow - U.uSnow.value) * e; U.uDry.value += (q.dry - U.uDry.value) * e; U.uWet.value += (q.rain - U.uWet.value) * e;
      pourWater(); flow(d); pour(U.uWet.value * 0.9); cloud.uni.cover.value = 0.95 * U.uWet.value; cloud.uni.t.value = S.clock; cloud.uni.wet.value = 0.5; cloud.mesh.visible = U.uWet.value > 0.03; ice.visible = S.src === 'glacier'; { const w = S.src === 'glacier' ? ss(4.5, 7, S.m) * ss(10.5, 8.5, S.m) : 0; ice.material.roughness = 0.55 - 0.45 * w; ice.material.color.setRGB(0.80 - 0.16 * w, 0.90 - 0.06 * w, 0.95); ice.scale.y = 1 - 0.07 * w; }
      leaf.position.y = yh(4.2) + 0.026 * S.gate; const bx = cx(BZ) - 0.002, dry = ss(X.BOAT + 0.05, X.BOAT - 0.15, vis.h); boat.position.set(bx + 0.002 * dry, Math.max(yh(vis.h) + 0.0006 * BIG, yh(X.BOAT) - 0.0006), BZ); boat.rotation.set(0.02 * Math.sin(S.clock * 1.3) * (1 - dry), 0.1, 0.34 * dry + 0.03 * Math.sin(S.clock * 1.7) * (1 - dry));
      const hint = S.open && Object.keys(S.saw).length === 4 && !S.shut.flood && !S.shut.boat; ring.material.opacity = hint || S.hover ? 0.55 + 0.35 * Math.sin(S.clock * 5) : 0; ring.visible = ring.material.opacity > 0.02;
      const l = S.open ? dir(vis.h - vis.L) : 0, g = dir(vis.h - vis.G); nM.set([[`${MON(S.m)} 月`, '#1f4f9e', 800], ...(U.uWet.value > 0.3 ? [[S.src === 'rain' ? '雨季' : '多雨', '#1f4f9e', 600]] : [])]).show(true); nM.position.set(0, PH ? 0.176 : 0.196, ZB);
      nG.set([[S.open ? (S.shut.flood || S.shut.boat ? '湖口' : '湖口：点一下堵上') : '湖口堵了好几年', S.open ? INK : RED, 800]]).show(true); nG.position.set(GX + 0.004, yh(8.8) + 0.018, linkZ(GX)); nQ.set([[l > 0 ? '河水流进湖' : l < 0 ? '湖水流回河' : '不来往', LAKE, 800]]).show(l !== 0); nQ.position.set(LX + 0.006, yh(7.6) + 0.012, LZ + 0.03); nS.set([[g > 0 ? '河水往两边地下渗' : g < 0 ? '地下水往河里渗' : '差不多高', GROUND, 800]]).show(g !== 0); nS.position.set(cx(ZF) + 0.002, 0.0035, ZF + 0.003);
      nV.set([['村子进水了', RED, 800]]).show(vis.h > X.FLOOD); nV.position.set(SX * -0.1, yh(8) + 0.026, 0.05); nB.set([['船搁浅了', RED, 800]]).show(vis.h < X.BOAT); nB.position.set(bx, yh(7.4) + 0.014, BZ + 0.01); nT.align = 1; nT.set([['地下水位', '#16406f', 700]]).show(true); nT.position.set(XR - 0.004, yh(vis.G) + 0.0052, ZF + 0.002); nR.align = 1; nR.set([['不透水的岩层', '#3c3838', 700]]).show(!PH); nR.position.set(XR - 0.004, 0.0055, ZF + 0.002); nK.set([['冰川', '#2f6f95', 800]]).show(S.src === 'glacier'); nK.position.set(cx(-0.1) + 0.002, 0.118, -0.1);
      badge.loc(group, XR - 0.004, 0.09, ZB + 0.02);
    };

    // ---------- 手 ----------
    const cv = () => document.getElementById('c'), cur = (s) => { const q = cv(); if (q) q.style.cursor = s; }, ray = new THREE.Ray(), inv = new THREE.Matrix4(), local = (rc) => { group.updateWorldMatrix(true, false); return ray.copy(rc.ray).applyMatrix4(inv.copy(group.matrixWorld).invert()); }, onGate = (r) => r.distanceToPoint(v.set(GX, yh(8), linkZ(GX))) < 0.02 * BIG || r.distanceToPoint(v.set(GX + 0.004, yh(8.8) + 0.018, linkZ(GX))) < 0.011 * BIG;
    const pointer = { down(rc) { if (!onGate(local(rc))) return false; toggle(); return true; }, move(rc) { S.hover = onGate(local(rc)); cur(S.hover ? 'pointer' : ''); return false; }, up() { return false; } };
    layout(0); group.traverse((o) => { for (const m of [].concat(o.material || [])) m.fog = false; });

    const need = (t, f) => ({ name: `核对：${t}`, run: () => { if (!f()) throw new Error(JSON.stringify([S.m, S.src, S.open, now, S.saw])); } });
    return {
      debug: { S, X, setM, toggle, setSrc, now: () => now, Y: () => Y, GATE: [GX, yh(8), linkZ(GX)], ter, qa: [
        { name: '拖到 8 月', run: () => setM(7.6), wait: 1.4 }, need('雨季河水往湖里流、往地下渗', () => now.ql > 0 && now.qg > 0 && now.h < X.FLOOD), { name: '拖到 12 月', run: () => setM(11.5), wait: 1.4 }, need('旱季湖水、地下水补河', () => now.ql < 0 && now.qg < 0 && Object.keys(S.saw).length === 4),
        { name: '堵上湖口', run: toggle, wait: 1 }, { name: '堵着，8 月', run: () => setM(7.7), wait: 1.4 }, need('村子进水', () => S.shut.flood), need('村子的水是从河里漫过来的：一路不高过漫水的水位', () => { for (let x = cx(0.052) - 0.012; x > SX * -0.095; x -= 0.001) if (ter(x, 0.052) > yh(X.FLOOD) + 0.0012) return false; return true; }), { name: '堵着，3 月', run: () => setM(2.6), wait: 1.4 }, need('船搁浅', () => S.shut.boat),
        { name: '打开，换冰川河，7 月', run: () => { toggle(); setSrc('glacier'); setM(7); }, wait: 1.6 }, { name: '有积雪的河，1 月', run: () => { setSrc('snow'); setM(0.6); }, wait: 1.6 }, { name: '有积雪的河，5 月', run: () => setM(4.4), wait: 1.6 }, need('春汛：5 月比 3 月水大', () => X.at(Y, 4.5).h > X.at(Y, 2.5).h + 0.5),
        { name: '重来', run: () => W.act.btns[2].click(), wait: 1.2 }, need('全部还原', () => S.src === 'rain' && S.open && !Object.keys(S.saw).length && !S.old && !S.done),
      ] },
      group, card: false, emerge: 'flat',
      size: { w: 0.38, d: 0.25, h: 0.17 }, view: { elev: PH ? 32 : 26, azim: PH ? 14 : 24, lookY: 0.36, frameMargin: PH ? 1.1 : 1.06 }, pointer,
      save: () => ({ m: S.m, src: S.src, open: S.open, saw: { ...S.saw }, shut: { ...S.shut }, srcs: [...S.srcs], done: S.done }),
      restore: (o) => { Object.assign(S, { ...o, saw: { ...o.saw }, shut: { ...o.shut }, srcs: [...o.srcs], play: false, old: null }); W?.seg.set(['rain', 'glacier', 'snow'].indexOf(S.src)); redo(); drawLog(); if (S.done) W?.ui.unlock(); },
      mount(ui) {
        const chart = h('canvas', { width: 680, height: 280, style: 'width:100%;display:block;margin:2px 0 2px' }), key = h('div', { style: 'margin:0 0 8px;font-size:12.5px;color:#6b6454' }), log = h('div', { style: 'margin:8px 0 0' }), time = slider('月份', { min: 0, max: 1199, value: Math.round(S.m * 100), fmt: (q) => `${Math.floor(q / 100) + 1} 月`, onInput: (q) => { S.play = false; drawAct(); setM(q / 100); } });
        const act = buttons([{ text: '堵上湖口', onClick: toggle }, { text: '往后走', ghost: true, onClick: () => { S.play = !S.play; drawAct(); } }, { text: '重来', ghost: true, onClick: reset }]), sg = seg('', ['雨水', '冰川融水', '积雪和雨水'], (_, i) => setSrc(['rain', 'glacier', 'snow'][i]), { value: 0 });
        ui.controls.append(time.el, chart, key, act.el, h('div', { class: 'bar-title' }, '这条河的水主要从哪来'), sg.el, log); W = { ui, chart, key, log, time, act, seg: sg }; drawLog(); drawAct(); drawChart(); layout(0); ui.status(START); S.said = 'start';
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; cloud.pace?.(dt); layout(d); all.forEach((l) => l.tick(d)); },
      dispose() { all.forEach((l) => l.material.map?.dispose()); },
    };
  },
};
