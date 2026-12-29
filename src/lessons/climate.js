// 初中地理 七年级上册 第四章第四节 世界的气候 · 影响气候的主要因素（课本第 88—89 页，图 4.26 地形对气候的影响示意、活动“认识影响气候的主要因素”）。
//
// 一个问题：为什么有的地方终年如夏，有的地方冬季漫长，有的地方整年不见几场雨？
// 一块从海边到内陆的地立在书上，三样能动，各是课本说的一个因素：
//   太阳：拉低＝纬度变高，同样一束光斜着照、摊开得更大 → 冷，森林退成针叶林、苔原、雪原；
//   气象站：从海边拖到内陆 → 降水变少、冬夏差得更大；拖上山 → 每高 100 米低约 0.6 ℃；
//   山：拔高 → 海上来的湿润气流往上爬，迎风坡下雨，背风坡变干。
// 每动一下，侧栏的气温曲线和降水柱跟着变，“刚才”的留着比。数是示意，算式见 kit/climate.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buttons } from './kit/ui.js';
import { noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { cloudBank } from './kit/cloudbank.js';
import * as Q from './kit/climate.js';
import { h } from '../ui/Panel.js';

const { XL, XR, ZB, ZF, SHORE, PEAK, M, sm, base, ridge, lee, inland, shoreX } = Q, PH = innerWidth <= 760, BIG = PH ? 1.35 : 1, TXT = PH ? 1.4 : 1, D2R = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const INK = '#24304a', BLUE = '#1f4f9e', RED = '#b3362a', EARTH = '#8a5a1c', GOLD = '#a8690a', F = '"PingFang SC", "Songti SC", sans-serif', FULL = 4000, SUN = [0.118, 0.02, 0.055], SR = 0.118;
const rnd = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })(), n0 = (v) => { const r = Math.round(v); return r < 0 ? `−${-r}` : String(r); };
const START_TXT = '左边是海，右边是内陆，海风从左边吹来。地上立着一个<b>气象站</b>，侧栏画的是它那里一年的气温和降水。先<b>按住太阳往下拉</b>，看这块地搬到纬度更高的地方会怎样。';

export default {
  id: 'climate',
  fig: '图4.26',
  title: '影响气候的主要因素',
  flow: 'explore',
  ask: '海南岛终年如夏，黑龙江省北部冬季漫长；塔里木盆地气候干燥，同纬度的北京却湿润得多。各地的气候为什么这么不一样？',
  need: '拉一拉太阳，把气象站从海边拖到内陆、拖上山，再把山拔高，看气温和降水各跟着什么变',
  conclusion: {
    page: 92,
    quote: '纬度位置对气温影响很大。纬度不同，所接受的太阳光热不同。通常，纬度低的地方，接受的太阳光热多，气温就高；纬度高的地方，接受的太阳光热少，气温就低。海陆位置是影响气候的重要因素。一般说来，距海近的地方，降水多，气温变化幅度小；距海远的地方，降水少，气温变化幅度大。地形也是影响气候的重要因素（图4.26）。一般情况下，海拔高的地方，气温低；海拔低的地方，气温高。山地迎风坡多雨，背风坡少雨。',
    why: '<b>纬度</b>：同样一束阳光，纬度低的地方照得直，光热集中；纬度高的地方斜着照，摊在更大的地面上，每一块分到的就少。所以海南岛终年如夏，黑龙江省北部冬季漫长。<br><b>海陆</b>：雨水大多从海上来，越往内陆，带到的水汽越少；海水热得慢、冷得也慢，海边的冬夏就差得小。所以塔里木盆地干燥，同纬度的北京相对湿润。<br><b>地形</b>：海拔每升高 100 米，气温约下降 0.6 ℃，青藏高原纬度不高，却很寒冷。湿润的气流遇到山往上爬，遇冷就下雨，翻过去的时候已经干了：迎风坡多雨，背风坡少雨。<br>真的地方往往几样因素一起起作用，先想纬度，再想离海远近，再看地形。',
    src: '课本第 88—89 页 · 第四章 第四节 世界的气候',
  },

  create({ tag }) {
    const group = new THREE.Group(), fresh = () => ({ lat: 30, H: 0, sx: -0.092, sz: 0.045, saw: {}, was: null });
    const S = { ...fresh(), eLat: 30, eH: 0, clock: 0, drag: null, off: 0, said: '', nice: 0, lo: 30, hi: 30, dmin: 1, dmax: 0, wet: false, dry: false };
    let W = null; const O = new THREE.Object3D(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), c = new THREE.Color();
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o }), add = (g, m, p = group) => { const o = new THREE.Mesh(g, m); p.add(o); return o; }, still = (o) => { o.raycast = () => {}; return o; };
    const U = { uH: { value: 0 }, uLat: { value: 30 }, uT: { value: 0 }, uSun: { value: new THREE.Vector4() } };
    const NOI = 'float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }';
    const DD = `float dOf(float x){ return clamp((x - (${SHORE})) / ${(XR - SHORE).toFixed(3)}, 0.0, 1.0); }`;

    // ---------- 地：山有多高、长什么颜色，都由同一套气候算式决定 ----------
    const NX = 300, NZ = 165, land = new THREE.PlaneGeometry(XR - XL, ZF - ZB, NX, NZ).rotateX(-Math.PI / 2), info = (x, z) => { const e = 6e-4; return { b: base(x, z), r: ridge(x, z), l: lee(x, z), g: [(base(x + e, z) - base(x - e, z)) / (2 * e), (base(x, z + e) - base(x, z - e)) / (2 * e), (ridge(x + e, z) - ridge(x - e, z)) / (2 * e), (ridge(x, z + e) - ridge(x, z - e)) / (2 * e)] }; };
    { const p = land.attributes.position, n = p.count, A = new Float32Array(n * 2), G = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const o = info(p.getX(i), p.getZ(i)); p.setY(i, o.b); A.set([o.r, o.l], i * 2); G.set(o.g, i * 4); } land.setAttribute('aR', new THREE.BufferAttribute(A, 2)); land.setAttribute('aG', new THREE.BufferAttribute(G, 4)); }
    const hook = (m, o) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${o.vh}`).replace('#include <beginnormal_vertex>', o.vn || '#include <beginnormal_vertex>').replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vb}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${o.fh || ''}`).replace('#include <color_fragment>', `#include <color_fragment>\n${o.fb || ''}`); }; m.customProgramCacheKey = () => o.vb + (o.fb || ''); return m; };          // 三种植物长的条件不一样，不能共用一份着色器
    const topM = hook(std(0xffffff), { vh: `attribute vec2 aR; attribute vec4 aG; uniform float uH; varying vec2 vR; varying vec3 vL; varying float vS;`, vn: `vec3 objectNormal = normalize(vec3(-(aG.x + uH * ${M} * aG.z), 1.0, -(aG.y + uH * ${M} * aG.w)));`, vb: `transformed.y += uH * ${M} * aR.x; vR = aR; vL = transformed; vS = length(aG.xy + uH * ${M} * aG.zw);`,
      fh: `varying vec2 vR; varying vec3 vL; varying float vS; uniform float uH, uLat; uniform vec4 uSun; ${NOI} ${DD} ${Q.GLSL}`,
      fb: `{ vec2 p = vL.xz; float d = dOf(p.x), T = Rmean(uLat) - 0.006 * uH * vR.x, P = Rrain(uLat, d, vR.x, vR.y, uH), n = 0.55 * ns(p * 85.0) + 0.45 * ns(p * 380.0), k = (n - 0.5) * 0.5; P *= 1.0 + k; T += k * 5.0;
        vec3 sand = mix(vec3(0.78, 0.60, 0.36), vec3(0.88, 0.72, 0.47), n), steppe = mix(vec3(0.56, 0.54, 0.24), vec3(0.68, 0.64, 0.32), n), lush = mix(vec3(0.13, 0.34, 0.10), vec3(0.30, 0.50, 0.17), n), cool = mix(vec3(0.24, 0.36, 0.22), vec3(0.36, 0.46, 0.28), n), tundra = mix(vec3(0.42, 0.40, 0.30), vec3(0.54, 0.52, 0.42), n), snow = vec3(0.93, 0.96, 0.99);
        vec3 col = mix(sand, steppe, smoothstep(170.0, 330.0, P)); col = mix(col, lush, smoothstep(480.0, 800.0, P)); col = mix(col, cool, smoothstep(9.0, 3.0, T) * smoothstep(230.0, 420.0, P)); col = mix(col, tundra, smoothstep(-2.0, -6.0, T));
        float rk = smoothstep(0.45, 0.95, vS + 0.35 * (n - 0.5)) * smoothstep(0.1, 0.3, vR.x); col = mix(col, mix(vec3(0.36, 0.31, 0.27), vec3(0.58, 0.51, 0.45), n), rk * 0.75); col = mix(col, snow, smoothstep(-8.5, -13.0, T - 9.0 * min(1.0, uH / 2500.0) * smoothstep(0.45, 0.85, vR.x)) * (1.0 - 0.35 * rk));
        col = mix(col, vec3(0.86, 0.77, 0.56), smoothstep(0.0138, 0.0122, vL.y)); vec2 s = (p - uSun.xy) / uSun.zw; float spot = 1.0 - smoothstep(0.85, 1.05, max(abs(s.x), abs(s.y))); vec2 e2 = (1.0 - abs(s)) * uSun.zw; float rim = 1.0 - smoothstep(0.0004, 0.0009, abs(min(e2.x, e2.y))); col += spot * vec3(1.0, 0.78, 0.35) * 0.5 * uSun.w / uSun.z; col = mix(col, vec3(0.88, 0.50, 0.04), rim * 0.8); diffuseColor.rgb = col; }` });
    still(add(land, topM)).frustumCulled = false;
    { const m = hook(std(0xffffff, { side: THREE.DoubleSide }), { vh: 'attribute vec4 aS; uniform float uH; varying vec3 vS3;', vb: `float topY = aS.x + uH * ${M} * aS.y; transformed.y = aS.z * topY; vS3 = vec3(aS.w, transformed.y, topY);`, fh: `varying vec3 vS3; ${NOI}`, fb: '{ float d = vS3.z - vS3.y, n = 0.6 * ns(vS3.xy * 150.0) + 0.4 * ns(vS3.xy * 700.0), bd = ns(vec2(vS3.x * 9.0, vS3.y * 420.0 + 2.0 * ns(vS3.xy * 30.0))); vec3 rock = mix(vec3(0.34, 0.30, 0.28), vec3(0.58, 0.52, 0.46), 0.5 * n + 0.5 * bd); diffuseColor.rgb = mix(mix(vec3(0.33, 0.23, 0.14), vec3(0.46, 0.33, 0.20), n), rock, smoothstep(0.002, 0.0045, d + 0.0014 * (n - 0.5))); }' }), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), X = (u) => XL + (XR - XL) * u, Z = (u) => ZB + (ZF - ZB) * u;
      for (const pts of [line(NX, (u) => [X(u), ZF]), line(NZ, (u) => [XL, Z(u)]), line(NX, (u) => [X(1 - u), ZB]), line(NZ, (u) => [XR, Z(1 - u)])]) { const p = [], a = [], id = []; pts.forEach(([x, z], i) => { const b = base(x, z), r = ridge(x, z); for (const k of [1, 0]) { p.push(x, b * k, z); a.push(b, r, k, x + z); } if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(id); g.computeVertexNormals(); still(add(g, m)).frustumCulled = false; } }
    // 海
    { const g = new THREE.BoxGeometry(SHORE + 0.012 - XL, 0.0112, ZF - ZB - 0.0008, 40, 1, 40).translate((SHORE + 0.012 + XL) / 2 + 0.0002, 0.0058, 0), m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform float uT, uLat; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOI} void main(){ float up = step(0.5, vN.y), n = ns(vP.xz * 120.0 + vec2(uT * 0.7, uT * 0.2)) * 0.6 + ns(vP.xz * 330.0 + vec2(uT, -uT * 0.4)) * 0.4, f = pow(1.0 - clamp(vV.y, 0.0, 1.0), 2.0); vec3 c = mix(vec3(0.05, 0.30, 0.44), vec3(0.12, 0.44, 0.55), smoothstep(${XL.toFixed(2)}, ${SHORE.toFixed(3)}, vP.x)); c = mix(c, vec3(0.75, 0.88, 0.94), up * (0.10 + 0.4 * f + 0.25 * smoothstep(0.60, 0.80, n))); float ice = smoothstep(62.0, 74.0, uLat) * step(0.42, ns(floor(vP.xz * 90.0 + 2.0 * ns(vP.xz * 60.0)) * 0.7)); c = mix(c, vec3(0.93, 0.96, 0.98), up * ice * 0.9); gl_FragColor = vec4(c * (0.75 + 0.25 * up), 0.94);\n#include <colorspace_fragment>\n}` }); const o = still(add(g, m)); o.renderOrder = 2; }

    // ---------- 长在地上的：阔叶树、针叶树、草，由那里的气温和降水决定长不长 ----------
    const tint = (g, col, k0 = 0.16) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i += 3) { const k = 1 + (rnd() - 0.5) * k0; for (let j = 0; j < 3; j++) a.set([c.r * k, c.g * k, c.b * k], (i + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, cone = (r, hh, y, col) => tint(new THREE.ConeGeometry(r, hh, 7).translate(0, y, 0), col), ball = (r, x, y, z, col) => tint(new THREE.IcosahedronGeometry(r, 1).translate(x, y, z), col), pole = (r, hh) => tint(new THREE.CylinderGeometry(r * 0.7, r, hh, 5).translate(0, hh / 2, 0), 0x6b4a33);
    const GEO = [mergeGeometries([pole(0.0005, 0.005), ball(0.0031, 0, 0.0072, 0, 0x3f8a36), ball(0.0023, 0.002, 0.006, 0.0007, 0x55a043), ball(0.0021, -0.0018, 0.0063, -0.0009, 0x327a30)]), mergeGeometries([pole(0.0004, 0.004), cone(0.0028, 0.005, 0.005, 0x2a5a3c), cone(0.0021, 0.0044, 0.0078, 0x33694a), cone(0.0014, 0.0034, 0.0102, 0x3f7a58)]), mergeGeometries(Array.from({ length: 5 }, (_, i) => tint(new THREE.ConeGeometry(0.00034, 0.0028, 3).translate(0, 0.0014, 0).rotateZ(0.35).rotateY(i * 1.26), 0xa39a45, 0.3)))];
    const COND = ['smoothstep(480.0, 700.0, P) * smoothstep(6.5, 9.5, T)', 'smoothstep(230.0, 340.0, P) * smoothstep(-6.5, -3.5, T) * (1.0 - smoothstep(6.0, 9.0, T))', 'smoothstep(150.0, 260.0, P) * (1.0 - smoothstep(620.0, 800.0, P)) * smoothstep(-5.0, -1.0, T)'];
    const spots = (gap) => { const o = []; for (let x = SHORE + 0.012; x < XR - 0.004; x += gap) for (let z = ZB + 0.005; z < ZF - 0.004; z += gap) { const a = x + (rnd() - 0.5) * gap * 0.8, b = z + (rnd() - 0.5) * gap * 0.8; if (a > shoreX(b) + 0.009 && a < XR - 0.003 && Math.abs(b) < ZF - 0.003) o.push([a, b]); } return o; };
    GEO.forEach((g, i) => { const l = spots(i === 2 ? 0.0078 : 0.0088), im = new THREE.InstancedMesh(g, hook(std(0xffffff, { vertexColors: true, flatShading: true }), { vh: `attribute vec4 aI; uniform float uH, uLat; ${Q.GLSL}`, vb: `float T = Rmean(uLat) - 0.006 * uH * aI.y, P = Rrain(uLat, aI.x, aI.y, aI.z, uH) * (0.85 + 0.3 * aI.w), kk = ${COND[i]}; transformed *= smoothstep(aI.w * 0.55, aI.w * 0.55 + 0.4, kk); transformed.y += uH * ${M} * aI.y / length(instanceMatrix[1].xyz);` }), l.length), a = new Float32Array(l.length * 4); l.forEach(([x, z], j) => { O.position.set(x, base(x, z) - 0.0004, z); O.rotation.set(0, rnd() * 6.28, 0); O.scale.setScalar(0.8 + rnd() * 0.45); O.updateMatrix(); im.setMatrixAt(j, O.matrix); a.set([inland(x), ridge(x, z), lee(x, z), rnd()], j * 4); }); im.geometry.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); im.frustumCulled = false; still(im); group.add(im); });

    // ---------- 太阳：在天上的一道弧上，拉低就是纬度变高；一束同样宽的光照到地上 ----------
    const sunAt = (lat, o = v) => o.set(SUN[0] + SR * Math.sin(lat * D2R), SUN[1] + SR * Math.cos(lat * D2R), SUN[2]), sun = still(add(new THREE.SphereGeometry(0.0098, 32, 20), new THREE.MeshBasicMaterial({ color: 0xffc53d })));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,110,0.95)'); r.addColorStop(0.35, 'rgba(255,196,80,0.35)'); r.addColorStop(1, 'rgba(255,190,70,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(k); })(), transparent: true, depthWrite: false })); halo.scale.setScalar(0.055); halo.raycast = () => {}; halo.userData.noFrame = true; group.add(halo);
    const arc = still(add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => sunAt(i * 2, new THREE.Vector3()).clone())), 80, 0.00045, 6), new THREE.MeshBasicMaterial({ color: 0xd79a2b, transparent: true, opacity: 0.55 })));
    const BW = 0.017, beam = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute([1, 1, 1, 1, 0, 0, 0, 0], 1)); g.setIndex([0, 4, 1, 1, 4, 5, 1, 5, 2, 2, 5, 6, 2, 6, 3, 3, 6, 7, 3, 7, 0, 0, 7, 4]); const o = still(add(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float k; varying float vK; void main(){ vK = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float vK; void main(){ gl_FragColor = vec4(1.0, 0.80, 0.36, mix(0.20, 0.34, vK)); }' }))); o.frustumCulled = false; o.renderOrder = 5; o.userData.noFrame = true; return o; })();

    // ---------- 湿润气流、云、雨 ----------
    const flow = new THREE.Group(); group.add(flow); { const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec3 aW; uniform float uH; varying vec3 vW; varying float vY; void main(){ vW = aW; vec3 p = position; p.y += uH * ${M} * aW.z; vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`, fragmentShader: `uniform float uT, uH; varying vec3 vW; varying float vY; void main(){ float w = min(1.0, uH / 2500.0), past = vW.y * w, e = 1.0 - pow(abs(vY * 2.0 - 1.0), 2.0), d = fract(vW.x * 3.2 - uT * 0.22), s = smoothstep(0.0, 0.5, d) * (1.0 - smoothstep(0.82, 1.0, d)); float wet = exp(-1.5 * vW.x) * (1.0 - 0.75 * past); vec3 c = mix(vec3(0.93, 0.80, 0.56), vec3(0.42, 0.72, 0.96), smoothstep(0.15, 0.75, wet)); gl_FragColor = vec4(c, e * (0.16 + 0.55 * s) * smoothstep(0.0, 0.06, vW.x) * (1.0 - smoothstep(0.92, 1.0, vW.x))); }` });
      for (const z of [-0.07, -0.015, 0.04]) { const n = 90, p = [], uv = [], a = [], id = []; for (let i = 0; i <= n; i++) { const u = i / n, x = XL + 0.01 + (XR - XL - 0.02) * u; let r = 0; for (let k = -8; k <= 8; k++) r += Math.max(ridge(x + k * 0.0035, z), 0); r /= 17; for (const k of [0, 1]) { p.push(x, base(x, z) * 0.3 + 0.036 + 0.002 * Math.sin(u * 11 + z * 50), z + (k - 0.5) * 0.009); uv.push(u, k); a.push(u, lee(x, z), r * 1.08); } if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aW', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(id); const o = still(add(g, m, flow)); o.frustumCulled = false; o.renderOrder = 6; } }
    const cloud = cloudBank({ x0: -0.135, x1: 0.042, y0: 0.0, y1: 0.03, z0: -0.1, z1: 0.075 }); group.add(cloud.mesh); cloud.mesh.traverse((o) => { o.userData.noFrame = true; });
    const NR = 620, rs = Array.from({ length: NR }, () => { const x = -0.102 + rnd() * 0.137, z = -0.084 + rnd() * 0.144; return [x, z, rnd(), rnd()]; }), drops = still(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)), new THREE.LineBasicMaterial({ color: 0x4f7fb0, transparent: true, opacity: 0.6, depthWrite: false }))); drops.frustumCulled = false; drops.renderOrder = 8; drops.userData.noFrame = true; group.add(drops);

    // ---------- 气象站、山顶的把手 ----------
    const post = new THREE.Group(); group.add(post); { const wh = std(0xf6f3ea, { roughness: 0.6 }), rd = std(0xd2382c, { roughness: 0.5, emissive: 0x5a0d08, emissiveIntensity: 0.4 }), b = (w, hh, d, x, y, z, m = wh) => { const o = still(add(new THREE.BoxGeometry(w, hh, d), m, post)); o.position.set(x, y, z); o.castShadow = true; return o; }; for (const x of [-0.0036, 0.0036]) for (const z of [-0.0028, 0.0028]) b(0.0009, 0.008, 0.0009, x, 0.003, z); b(0.0098, 0.0066, 0.0078, 0, 0.0100, 0); for (let i = 0; i < 4; i++) b(0.0084, 0.0004, 0.0004, 0, 0.0080 + i * 0.0014, 0.0040, std(0xb9b3a4)); b(0.0118, 0.0009, 0.0098, 0, 0.0138, 0); const p = still(add(new THREE.CylinderGeometry(0.0004, 0.0004, 0.012, 8).translate(0, 0.0195, 0), wh, post)), s = still(add(new THREE.SphereGeometry(0.0034, 24, 16).translate(0, 0.027, 0), rd, post)); p.castShadow = s.castShadow = true; }
    const knob = new THREE.Group(); group.add(knob); { const g = std(0xe0a02c, { roughness: 0.35, metalness: 0.3, emissive: 0x6b4300, emissiveIntensity: 0.35 }); still(add(new THREE.SphereGeometry(0.0042, 24, 16), g, knob)); for (const s of [1, -1]) { const a = still(add(new THREE.ConeGeometry(0.0032, 0.0058, 20).rotateX(s > 0 ? 0 : Math.PI), g, knob)); a.position.y = s * 0.0092; } }
    const hy = (x, z) => base(x, z) + S.eH * M * ridge(x, z), top = [PEAK + 0.008 * Math.sin(0.6), 0];

    // ---------- 字 ----------
    const lab = (paper, k = 1) => { const l = liveLabel(group, 0.0116 * BIG * TXT * k, { px: 56, paper }); l.userData.noFrame = true; return l; }, nSt = lab('#d2382c'), nSun = lab('#d79a2b'), nTop = lab('#d79a2b'), nWind = lab(BLUE), nLee = lab(EARTH), nLight = lab('#d79a2b'), names = [['海', -0.165, 0.09], ['海边', -0.098, ZF + 0.006], ['内陆', 0.165, ZF + 0.006]].map(([t, x, z]) => { const l = liveLabel(group, 0.0108 * BIG * TXT, { px: 58 }).set([[t, INK, 700]]).show(true); l.position.set(x, 0.006, z); if (t === '海') l.position.y = 0.017; return l; }), all = [nSt, nSun, nTop, nWind, nLee, nLight, ...names];
    const badge = noteBadge(tag, '教学示意：这是一块虚构的地，山的高度夸大了很多；气温、降水是按课本说的规律算出来的，不是某个地方的实测；一年分冷热，按北半球；太阳的高低按春分、秋分的正午画；赤道附近的内陆，真的地方往往也多雨，这里只为比出离海远近；风一直从海上吹来，真的地方风向会变');

    // ---------- 侧栏：这个气象站的十二个月 ----------
    const now = () => Q.station(S.lat, S.sx, S.sz, S.H);
    const drawChart = () => {
      if (!W) return; const k = W.chart, g = k.getContext('2d'), w = k.width, H = k.height, L = 62, R = w - 62, B = H - 40, T0 = 18, y = (t) => B - ((clamp(t, -60, 40) + 60) / 100) * (B - T0), yp = (p) => (Math.min(p, 400) / 400) * (B - T0), x = (m) => L + ((m + 0.5) / 12) * (R - L), s = Q.station(S.eLat, S.sx, S.sz, S.eH), o = S.was && Q.station(S.was.lat, S.was.sx, S.was.sz, S.was.H);
      g.clearRect(0, 0, w, H); g.font = `500 19px ${F}`; g.textBaseline = 'middle'; g.lineWidth = 1.5; for (const t of [-60, -40, -20, 0, 20, 40]) { g.strokeStyle = t ? '#e2dac8' : '#b9ab8c'; g.beginPath(); g.moveTo(L, y(t)); g.lineTo(R, y(t)); g.stroke(); g.fillStyle = RED; g.textAlign = 'right'; g.fillText(n0(t), L - 8, y(t)); } for (const p of [0, 100, 200, 300, 400]) { g.fillStyle = BLUE; g.textAlign = 'left'; g.fillText(String(p), R + 8, B - yp(p)); }
      const bw = ((R - L) / 12) * 0.6; for (let m = 0; m < 12; m++) { g.fillStyle = '#5b9bd5'; g.fillRect(x(m) - bw / 2, B - yp(s.P[m]), bw, yp(s.P[m])); if (o) { g.strokeStyle = 'rgba(40,60,90,0.55)'; g.setLineDash([5, 4]); g.lineWidth = 2; g.strokeRect(x(m) - bw / 2, B - yp(o.P[m]), bw, yp(o.P[m])); g.setLineDash([]); } }
      const curve = (q, col, wd, dash) => { g.strokeStyle = col; g.lineWidth = wd; g.lineJoin = 'round'; g.setLineDash(dash); g.beginPath(); q.T.forEach((t, m) => (m ? g.lineTo(x(m), y(t)) : g.moveTo(x(m), y(t)))); g.stroke(); g.setLineDash([]); }; if (o) curve(o, 'rgba(60,50,40,0.6)', 3, [8, 6]); curve(s, '#d2382c', 5, []);
      g.fillStyle = '#4b5263'; g.textAlign = 'center'; for (const m of [0, 3, 6, 9]) g.fillText(`${m + 1} 月`, x(m), H - 16);
      const r2 = Math.round(s.year / 10) * 10; W.read.innerHTML = `最热月 <b>${n0(s.hot)} ℃</b>，最冷月 <b>${n0(s.cold)} ℃</b>，相差 ${Math.round(s.hot) - Math.round(s.cold)} ℃<br>一年降水约 <b>${r2} 毫米</b>${s.h > 60 ? `　海拔约 ${Math.round(s.h / 50) * 50} 米` : ''}`;
    };

    // ---------- 学生看到什么、说什么 ----------
    const say = (k, t) => { if (S.said === k || !W) return; S.said = k; tell(W.ui, t, true); };
    const ROWS = [['lat', '纬度', '纬度低，气温高；纬度高，气温低。海南岛终年如夏，黑龙江省北部冬季漫长', '拉一拉太阳'], ['sea', '离海远近', '近海降水多、冬夏相差小；内陆降水少、冬夏相差大。塔里木盆地干燥，同纬度的北京相对湿润', '把气象站从海边拖到内陆'], ['high', '海拔', '越高越冷，每升高 100 米约下降 0.6 ℃。青藏高原纬度较低，但是气候寒冷', '拔高山，把气象站拖上去'], ['side', '迎风坡、背风坡', '迎风坡多雨，背风坡少雨', '让气象站在山的两边各待一次']];
    const drawLog = () => { if (!W) return; W.log.replaceChildren(...ROWS.map(([k, a, b, todo]) => h('div', { class: 'tl-row' }, h('b', {}, S.saw[k] ? `${a}：` : `${a}　`), S.saw[k] ? h('span', {}, b) : h('small', {}, todo)))); if (ROWS.every(([k]) => S.saw[k])) W.ui.unlock(); };
    const next = () => (!S.saw.lat ? '<b>按住太阳往下拉</b>，换到纬度更高的地方。' : !S.saw.sea ? (S.H >= 600 ? '中间隔着山，比不出离海远近。先按住<b>金色把手</b>，把山按下去。' : S.far ? '再把<b>气象站</b>从内陆一直拖回海边。' : '再把<b>气象站</b>从海边一直拖到最右边的内陆。') : !S.saw.high ? (S.H < 2500 ? '再按住中间的<b>金色把手</b>往上拔，拔出一道高山。' : '把<b>气象站</b>拖到山顶上去。') : !S.saw.side ? (S.H < 2000 ? '再按住中间的<b>金色把手</b>往上拔，拔出一道高山，比一比山的两边。' : S.wet ? '再把<b>气象站</b>放到山的右边，背风坡上。' : S.dry ? '再把<b>气象站</b>放到山的左边，迎风坡上。' : '把<b>气象站</b>放到山的左边、右边各量一次。') : '三样因素都看到了。随便换，猜一猜曲线会怎么变，再动手。');
    const mark = (k, t) => { if (S.saw[k]) return; S.saw[k] = true; drawLog(); S.said = ''; say('m' + k, `${t}<br>${next()}`); };
    /** 气象站现在待的地方，记一笔。纬度、山变了就重新记：要在同样的条件下比 */
    const note = () => { const s = now(); if (S.H < 600) { if (s.d < 0.18) S.near = true; if (s.d > 0.82) S.far = true; } if (S.H > 2000) { if (s.slope && s.lee < 0.2) S.wet = true; if (s.lee > 0.9 && S.sx < 0.13) S.dry = true; } };
    const check = (moved) => {
      if (moved) S.near = S.far = S.wet = S.dry = false; note(); const s = now(); S.lo = Math.min(S.lo, S.lat); S.hi = Math.max(S.hi, S.lat);
      if (S.hi > 58) mark('lat', '<b>纬度高了，全年都冷下来</b>，森林变了样，再高就只剩冰雪。同样一束阳光斜着照，摊在更大的地面上，每一块分到的光热就少。');
      if (S.near && S.far) mark('sea', (S.lat > 20 ? '<b>离海远近，差得很多</b>：内陆雨少，夏天更热、冬天更冷。' : '<b>离海远近，差得很多</b>：内陆雨少。这里靠近赤道，冬夏本来就差不多；把太阳拉低一些再比，冬夏的差别更明显。') + '海上来的水汽，走到内陆已经不多；海水热得慢、冷得慢，海边冬夏就差得小。');
      if (s.h > 1800) mark('high', `<b>山上冷得多</b>：这里海拔约 ${Math.round(s.h / 100) * 100} 米，比山脚低约 ${Math.round(s.h * 0.006)} ℃。每升高 100 米，气温约下降 0.6 ℃。`);
      if (S.wet && S.dry) mark('side', '<b>一山之隔，两边差得远</b>：湿润的气流顺着坡往上爬，遇冷下雨；翻过山，水汽已经不多，这边就干。');
    };
    const live = () => { const s = now(); if (S.drag === 'sun') say('sun' + Q.zone(S.lat) + (s.h > 1500), { 热带: '太阳照得很直，一小块地上光热集中。这是<b>热带</b>的纬度，全年都热。', 温带: '太阳斜了一些，光摊开了。这是<b>温带</b>的纬度，冬夏分明。', 寒带: '太阳很低，一束光摊成长长一条。这是<b>寒带</b>的纬度，冬天又长又冷，夏天也热不起来。' }[Q.zone(S.lat)] + (s.h > 1500 ? '说的是山下；气象站在山上，还要冷得多。' : '')); else if (S.drag === 'top') say('top' + (S.H > 1500), S.H > 1500 ? '山高了，海上来的气流只好往上爬。看雨下在哪一边。' : '山还不高，气流没怎么往上爬。再拔高一些。'); else say('st' + (s.h > 1800 ? 'h' : S.H > 2000 && s.slope ? (s.lee > 0.5 ? 'l' : 'w') : s.d > 0.6 ? 'i' : s.d > 0.3 ? (S.sx < S.was.sx ? 'n' : 'm') : 'c'), s.h > 1800 ? '上山了，看气温曲线整条往下掉。' : S.H > 2000 && s.slope ? (s.lee > 0.5 ? '到了背风坡，看降水柱剩多少。' : '到了迎风坡，看降水柱长高了多少。') : s.d > 0.6 ? '到内陆了，看降水柱矮了多少，冬夏差了多少。' : s.d > 0.3 ? (S.sx < S.was.sx ? '离海越来越近，看降水柱长高了多少。' : '离海越来越远，接着往右拖。') : '这里靠着海。看曲线平不平，雨多不多。'); };
    const reset = () => { Object.assign(S, fresh(), { said: '', drag: null, hi: 30, lo: 30, near: false, far: false, wet: false, dry: false }); W?.ui.relock?.(); drawLog(); say('start', START_TXT); };

    // ---------- 每一帧 ----------
    let key = ''; const place = (l, x, y, z) => l.position.set(x, y, z);
    const layout = (dt) => {
      const k = dt >= 1 ? 1 : Math.min(1, dt * 7); S.eLat += (S.lat - S.eLat) * k; S.eH += (S.H - S.eH) * k; if (Math.abs(S.lat - S.eLat) < 0.01) S.eLat = S.lat; if (Math.abs(S.H - S.eH) < 0.5) S.eH = S.H; U.uH.value = S.eH; U.uLat.value = S.eLat; U.uT.value = S.clock; const w = Q.lift(S.eH), pk = base(...top) + S.eH * M * ridge(...top);
      sunAt(S.eLat, sun.position); halo.position.copy(sun.position); { const e = Math.max(12, 90 - S.eLat) * D2R, len = BW / Math.sin(e), gy = base(SUN[0], SUN[2]) + 0.0008; U.uSun.value.set(SUN[0], SUN[2], len / 2, BW / 2); const q = beam.geometry.attributes.position.array, s = sun.position, uy = Math.sin(S.eLat * D2R), uz = Math.cos(S.eLat * D2R); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { q.set([s.x + (b * BW * uz) / 2, s.y - (b * BW * uy) / 2, s.z + (a * BW) / 2], i * 3); q.set([SUN[0] + (b * len) / 2, gy, SUN[2] + (a * BW) / 2], 12 + i * 3); }); beam.geometry.attributes.position.needsUpdate = true; }
      cloud.mesh.position.y = Math.max(0.062, pk * 0.55 + 0.052); const cv0 = clamp((1.2 - S.eLat / 75) * (0.45 + 0.6 * w), 0.12, 1); cloud.uni.cover.value += (cv0 - cloud.uni.cover.value) * (dt >= 1 ? 1 : Math.min(1, dt * 2)); cloud.uni.t.value = S.clock; cloud.uni.wet.value = 0.25 + 0.5 * w;
      const snowy = Q.mean(S.eLat) - 0.0018 * S.eH < 0; drops.material.color.set(snowy ? 0xffffff : 0x4f7fb0); drops.material.opacity = snowy ? 0.95 : 0.6;
      { const q = drops.geometry.attributes.position.array, sp = snowy ? 0.3 : 1.3, ln = snowy ? 0.0016 : 0.006, ty = cloud.mesh.position.y + 0.004; rs.forEach(([x, z, p, u], i) => { const g = base(x, z) + S.eH * M * ridge(x, z), on = u < Q.rain(S.eLat, x, z, S.eH) / 2300 && g < ty - 0.004; if (!on) { q.set([0, -1, 0, 0, -1, 0], i * 6); return; } const y = ty - ((p + S.clock * sp) % 1) * (ty - g); q.set([x, y, z, x - 0.0012, Math.min(ty, y + ln), z], i * 6); }); drops.geometry.attributes.position.needsUpdate = true; }
      post.position.set(S.sx, hy(S.sx, S.sz), S.sz); const by = sm(0.034, 0.016, Math.hypot(S.sx - top[0], S.sz - top[1])); knob.position.set(top[0] + 0.028 * BIG * by, pk + 0.017, top[1]);          // 气象站在山顶时，把手让到旁边
      const pu = 1 + 0.12 * Math.sin(S.clock * 4), want = !S.saw.lat ? 'sun' : !S.saw.sea ? (S.H >= 600 ? 'top' : 'post') : !S.saw.high && S.H < 2500 ? 'top' : 'post'; sun.scale.setScalar(want === 'sun' && !S.drag ? pu : 1); knob.scale.setScalar(want === 'top' && !S.drag ? pu * 1.15 : 1); post.scale.setScalar(BIG * (want === 'post' && !S.drag && !ROWS.every(([q]) => S.saw[q]) ? 1 + 0.06 * Math.sin(S.clock * 4) : 1));
      const s = Q.station(S.eLat, S.sx, S.sz, S.eH), idle = !S.drag; nSt.set([[`年平均 ${n0(s.avg)} ℃`, RED, 800], [`${Math.round(s.year / 10) * 10} 毫米`, BLUE, 800]]).show(S.drag !== 'sun' || true); place(nSt, S.sx, post.position.y + 0.041 * (PH ? 1.35 : 1), S.sz);
      nSun.set([[S.drag === 'sun' || S.saw.lat ? `北纬 ${Math.round(S.eLat)}° · ${Q.zone(S.eLat)}` : '往下拉：纬度变高', GOLD, 800]]).show(true); nSun.align = 0.5 + 0.4 * sm(0.13, 0.2, sun.position.x); place(nSun, sun.position.x + 0.004, sun.position.y + (PH ? (S.eLat > 52 && S.sx > -0.02 ? (S.sx > 0.12 ? 0.054 : -0.025) : 0.026) : 0.021), sun.position.z); nTop.set([[S.eH < 60 ? '往上拔：拔出一道山' : `山高约 ${Math.round(S.eH / 100) * 100} 米`, GOLD, 800]]).show(S.drag === 'top' || (idle && S.saw.sea && !S.saw.high)); place(nTop, top[0] + 0.075 * BIG * by, pk + 0.040, top[1]);
      nWind.set([[w > 0.6 ? `湿润气流爬坡，下${snowy ? '雪' : '雨'}` : '湿润气流 →', BLUE, 800]]).show(S.drag !== 'post' || S.sx > 0); place(nWind, w > 0.6 ? -0.085 : PH ? -0.125 : -0.155, w > 0.6 ? cloud.mesh.position.y + 0.043 : 0.07, w > 0.6 ? -0.03 : -0.04); nLee.set([['翻过山，变干了', EARTH, 800]]).show(w > 0.6 && S.eLat < 62 && ((S.drag !== 'post' && !PH) || S.sx < 0.02)); PH ? place(nLee, 0.12, 0.02, 0.098) : place(nLee, 0.098, 0.052, -0.02);
      nLight.set([[S.eLat < 23.5 ? '光照得直，集中' : S.eLat < 66.5 ? '光斜了，摊开一些' : '光很斜，摊得很开', GOLD, 800]]).show(S.drag === 'sun'); place(nLight, SUN[0], 0.012, SUN[2] + 0.044);
      badge.loc(group, XL + (PH ? 0.03 : 0.008), 0.0, ZF + 0.022); const kk = [S.eLat.toFixed(1), S.eH.toFixed(0), S.sx.toFixed(4), S.sz.toFixed(4), !!S.was].join(); if (kk !== key) { key = kk; drawChart(); }
    };

    // ---------- 手 ----------
    const cv = () => document.getElementById('c'), cur = (s) => { const q = cv(); if (q) q.style.cursor = s; }, ray = new THREE.Ray(), inv = new THREE.Matrix4(), local = (rc) => { group.updateWorldMatrix(true, false); return ray.copy(rc.ray).applyMatrix4(inv.copy(group.matrixWorld).invert()); };
    const over = (r) => { const G = PH ? 1.7 : 1.2, d = (p, q) => r.distanceToPoint(p) / q; const l = [['sun', d(sun.position, 0.016 * G)], ['top', d(v2.copy(knob.position), 0.013 * G)], ['post', d(v2.copy(post.position).setY(post.position.y + 0.014), 0.016 * G)]].filter((o) => o[1] < 1).sort((a, b) => a[1] - b[1]); return l[0]?.[0] || ''; };
    const onLand = (r) => { let a = 0, prev = null; const p = new THREE.Vector3(); const far = r.origin.length() + 0.6; for (let t = Math.max(0, r.origin.length() - 0.6); t < far; t += 0.0025) { r.at(t, p); const g = p.y - (Math.abs(p.x) <= 0.23 && Math.abs(p.z) <= 0.16 ? hy(p.x, p.z) : 0.0135); if (g < 0) { a = prev === null ? t : t - 0.0025 * (g / (g - prev)); return r.at(a, p); } prev = g; } return null; };
    const pointer = {
      down(rc) { const r = local(rc), k = over(r); if (!k) return false; S.was = { lat: S.lat, H: S.H, sx: S.sx, sz: S.sz }; S.drag = k; S.off = null; if (k === 'post') note(); if (k === 'post') { const p = onLand(r); S.grab = p ? [S.sx - p.x, S.sz - p.z] : [0, 0]; } S.said = ''; live(); cur('grabbing'); return true; },
      move(rc) { const r = local(rc); if (!S.drag) { cur(over(r) ? 'grab' : ''); return false; }
        if (S.drag === 'sun') { const n = v.set(r.direction.x, 0, r.direction.z).normalize(), t = v2.copy(sun.position).sub(r.origin).dot(n) / r.direction.dot(n), y = r.origin.y + r.direction.y * t; if (S.off === null) S.off = y - sun.position.y; S.lat = clamp(Math.acos(clamp((y - S.off - SUN[1]) / SR, 0, 1)) / D2R, 0, 78); }
        else if (S.drag === 'top') { const n = v.set(r.direction.x, 0, r.direction.z).normalize(), t = v2.set(top[0], 0, top[1]).sub(r.origin).dot(n) / r.direction.dot(n), y = r.origin.y + r.direction.y * t; if (S.off === null) S.off = y - knob.position.y; S.H = clamp((y - S.off - 0.017 - base(...top)) / M / ridge(...top), 0, FULL); }
        else { const p = onLand(r); if (p) { S.sz = clamp(p.z + S.grab[1], ZB + 0.008, ZF - 0.008); S.sx = clamp(p.x + S.grab[0], shoreX(S.sz) + 0.012, XR - 0.01); } }
        live(); return true; },
      up() { if (!S.drag) return false; const k = S.drag; S.drag = null; cur(''); const was = Object.keys(S.saw).length; check(k !== 'post'); if (Object.keys(S.saw).length === was) { S.said = ''; say('n' + S.clock, next()); } return true; },
    };
    layout(1); group.traverse((o) => { for (const m of [].concat(o.material || [])) m.fog = false; });          // 竖屏手机镜头退得远，舞台的雾会把模型罩白

    const go = (o) => { note(); S.was = { lat: S.lat, H: S.H, sx: S.sx, sz: S.sz }; Object.assign(S, o); check('lat' in o || 'H' in o); };
    return {
      debug: { S, Q, U, go, sun, knob, post, qa: [
        { name: '拉到高纬度', run: () => go({ lat: 70 }), wait: 1.5 }, { name: '拉到赤道边', run: () => go({ lat: 4 }), wait: 1.5 }, { name: '回到温带', run: () => go({ lat: 34 }), wait: 1.5 },
        { name: '气象站拖到内陆', run: () => go({ sx: 0.185, sz: 0.03 }), wait: 1.2 }, { name: '核对：两条看到了', run: () => { if (!S.saw.lat || !S.saw.sea || S.saw.high) throw new Error(JSON.stringify(S.saw)); } },
        { name: '拔出高山', run: () => go({ H: 4000 }), wait: 1.8 }, { name: '气象站上山', run: () => go({ sx: 0.036, sz: 0.0 }), wait: 1.2 }, { name: '放到迎风坡', run: () => go({ sx: -0.012, sz: 0.04 }), wait: 1.2 }, { name: '放到背风坡', run: () => go({ sx: 0.085, sz: 0.05 }), wait: 1.2 },
        { name: '核对：都看到了', run: () => { if (!ROWS.every(([k]) => S.saw[k])) throw new Error(JSON.stringify(S.saw)); } }, { name: '高纬度的高山', run: () => go({ lat: 60 }), wait: 1.5 },
        { name: '重来', run: reset, wait: 1.5 }, { name: '核对：全部还原', run: () => { if (Object.keys(S.saw).length || S.H || S.lat !== 30 || S.was) throw new Error('没有还原'); } },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.26, h: 0.18 },
      view: { elev: 25, azim: PH ? 8 : 20, lookY: 0.42, frameMargin: PH ? 1.12 : 1.02 },
      pointer,
      save: () => ({ lat: S.lat, H: S.H, sx: S.sx, sz: S.sz, saw: { ...S.saw }, near: S.near, far: S.far, wet: S.wet, dry: S.dry }),
      restore: (o) => { Object.assign(S, o, { saw: { ...o.saw }, was: null, drag: null, said: '' }); S.eLat = S.lat; S.eH = S.H; drawLog(); say('back', next()); },
      mount(ui) {
        const chart = h('canvas', { width: 680, height: 330, style: 'width:100%;display:block;margin:2px 0 4px' }), read = h('div', { style: 'font-size:14px;line-height:1.6;margin:0 0 4px' }), act = buttons([{ text: '重来', ghost: true, onClick: reset }]), log = h('div', { class: 'timeline' });
        const key2 = h('div', { style: 'margin:0 0 6px;font-size:12.5px;color:#6b6454', html: '<span style="color:#d2382c">━</span> 气温（℃，左）　<span style="color:#5b9bd5">▆</span> 降水量（毫米，右）　<span style="color:#6b6454">┅</span> 动之前' });
        ui.controls.append(h('div', { class: 'bar-title' }, '气象站这里的一年（示意）'), chart, key2, read); ui.data.append(h('div', { class: 'bar-title' }, '气候跟着什么变'), log, act.el); W = { ui, chart, read, log }; key = ''; drawLog(); layout(0); ui.status(START_TXT);
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; cloud.pace?.(dt); layout(d); all.forEach((l) => l.tick(d)); },
      dispose() { all.forEach((l) => l.material.map?.dispose()); halo.material.map.dispose(); },
    };
  },
};
