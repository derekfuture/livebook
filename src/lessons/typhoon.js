// 高中地理 必修第一册 第六章第一节 气象灾害 · 台风（课本第 103 页，图 6.5 台风、图 6.6 西北太平洋台风移动的主要路径示意）。
//
// 一个问题：刮台风的时候，狂风暴雨突然停了，天也亮了，是台风过去了吗？
// 一块热带的海连着一段海岸，台风从正中切开：上面看是课本图 6.5 a 的样子，前面的切面是图 6.5 b。学生亲手做的：
//   1. 让时间走：暖海水蒸发 → 上升、凝结、放热 → 中心气压降低，四周空气流进来 → 向右偏，转起来 → 长出台风眼。一步步都看得见，可以来回拖。
//   2. 抓住台风往西推，从你家上空过去：外围大风区、旋涡风雨区、台风眼，再是旋涡风雨区；风、雨、气压记成一条线，风向前后相反；登陆时海水涌上岸。
//   3. 换条件：海水不够暖、就在赤道上，再让时间走，看长不长得成。
// 课本没有写台风怎么形成，这一段是补充，出处见 kit/typhoon.js。教学示意：高度夸大了很多，台风眼画大了，时间压缩了。
import * as THREE from 'three';
import strataJpg from './data/tex/strata-side.jpg';
import { seg, slider, buttons, table } from './kit/ui.js';
import { airLabel, faceLabel, noteBadge } from './kit/labels.js';
import { canvasTex } from './kit/props.js';
import { windName } from './kit/pressure.js';
import { makeStorm, makeSea } from './kit/typhoonview.js';
import * as T from './kit/typhoon.js';
import { h } from '../ui/Panel.js';

const XL = -0.2, XR = 0.2, ZB = -0.11, ZF = 0.045, G = 0.03, YB = 0.052, YT = 0.15, HZ = 0.004;          // 地块；海面高度；云底、云顶；你家就在切面这条线上
const { sm, COAST, HOME, START } = T, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (() => { let s = 77; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const DAYS = 6;
const ASK = ['先猜一下（可以不猜）：台风正从头顶过，狂风暴雨突然停了，天也亮了。接下来会——', ['台风过去了，天气好起来', '狂风暴雨再来一次', '一直没有风']];
const START_TXT = '一片热带的海，海水很暖，左边是一段海岸，你家在岸上。按<b>让时间走</b>，或者拖下面的时间，看台风怎么一步步长出来。';
/** 陆地的高低：沙滩、海堤、低平的田，往里是你家所在的缓坡和山丘 */
const coastX = (z) => COAST + 0.005 * Math.sin(z * 42 + 0.6);
const landY = (x, z) => {
  const d = coastX(z) - x; if (d < 0) return G + Math.max(-G + 0.0004, d * 0.62);
  const flat = 0.0032 * sm(0, 0.01, d) + 0.0036 * Math.exp(-(((d - 0.0125) / 0.0028) ** 2)), up = 0.0062 * sm(0.034, 0.046, d), hill = sm(0.066, 0.13, d) * (0.008 + 0.005 * Math.sin(x * 60 + z * 35) + 0.003 * Math.sin(z * 90 - x * 40));
  return G + flat + up + hill;
};

export default {
  id: 'typhoon',
  fig: '图6.5',
  title: '台风',
  flow: 'explore',
  ask: '刮台风的时候，狂风暴雨突然停了，天也亮了。是台风过去了吗？',
  need: '让时间走，看台风从暖海面上长出来；再抓住台风往西推，让它整个从你家上空过去，看风、雨、气压怎么变',
  conclusion: {
    page: 107,
    quote: '台风是在热带或副热带洋面上形成并强烈发展的大气旋涡（图6.5），中心附近最大风力在12级以上。……一个发展成熟的台风，由外围大风区、旋涡风雨区和台风眼三部分组成。外围大风区的风速从外向内增加；最强烈的降水产生在旋涡风雨区；台风眼的天气表现为无风、少云和干暖。台风天气常伴随着狂风、暴雨、风暴潮等，并带来严重的自然灾害。……我国受台风灾害影响严重。影响我国的台风主要源于西北太平洋（图6.6），台风灾害主要分布在东南沿海地区，多发于夏秋季节。',
    why: '狂风暴雨突然停了，很可能是到了台风眼里：那里空气下沉，云散开，几乎没有风。台风眼一过去，另一边的云墙马上就到，狂风暴雨再来一次，风向和刚才相反。所以这时候不能出门。课本没有写台风怎么形成，这里补充：热带、副热带的海水很暖，大量蒸发；湿热空气上升，水汽凝结成云、放出热量，空气变暖，中心气压降低；四周的空气流过来补充，受地转偏向力影响转起来，北半球是逆时针。所以海水一般要在 26.5 ℃ 以上，离赤道一般要有 5 个纬度以上；这两条是必要条件，不是有了就一定长成。登陆以后没有了暖海水供给水汽，地面摩擦又大，台风就慢慢变弱，但暴雨还会引发洪水、滑坡、泥石流。',
    src: '课本第 103 页 · 第六章 第一节 气象灾害',
  },

  create({ tag }) {
    const group = new THREE.Group(), block = new THREE.Group(); group.add(block);
    const S = { t: 0, warm: true, equator: false, cx: START, want: null, play: false, go: false, spin: 0, clock: 0, drag: false, seen: [], passed: new Set(), step: -1, tried: new Set(), guess: null, said: '', full: false };
    let W = null, g = T.grow(0), pw = 0;
    const cond = () => ({ warm: S.warm, equator: S.equator }), power = () => g.low * g.org * T.landing(S.cx), ripe = () => S.t >= 0.97 && g.eye > 0.9;
    const lit = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.16, roughness: 0.9, ...o });

    // ---- 海和陆地 ----
    const sea = makeSea({ x0: COAST - 0.056, x1: XR, z0: ZB + 0.0006, z1: ZF - 0.0006, y: G, coast: COAST }); block.add(sea.mesh);
    const shade = { cx: sea.uni.cx, k: sea.uni.k, eye: sea.uni.eye };
    const dimmed = (m) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uCx: shade.cx, uK: shade.k, uEye: shade.eye }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ; uniform float uCx, uK, uEye;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat rr = length(vec2(vQ.x - uCx, vQ.z)); diffuseColor.rgb *= 1.0 - 0.4 * uK * (1.0 - smoothstep(0.05, 0.125, rr)) * (1.0 - uEye * (1.0 - smoothstep(0.008, 0.017, rr)));'); }; return m; };          // 台风底下的地暗下来，台风眼里亮
    {
      const X1 = COAST + 0.05, NX = 90, NZ = 60, geo = new THREE.PlaneGeometry(X1 - XL, ZF - ZB, NX, NZ).rotateX(-Math.PI / 2).translate((XL + X1) / 2, 0, (ZF + ZB) / 2), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), d = coastX(z) - x; p.setY(i, landY(x, z));
        const field = (Math.floor(x * 95) + Math.floor(z * 80)) & 1;
        c.set(d < 0.008 ? 0xe3d3a8 : d < 0.018 ? 0xb9ad93 : d < 0.036 ? (field ? 0x9fb86a : 0x86a95f) : d < 0.07 ? 0x8aa864 : 0x6d9257).offsetHSL(0, 0, (rnd() - 0.5) * 0.03); col.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); block.add(new THREE.Mesh(geo, dimmed(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))));
      const wall = (pts) => { const pos = [], uv = [], ix = []; pts.forEach(([x, z], i) => { pos.push(x, landY(x, z), z, x, 0, z); uv.push(i / 18, landY(x, z) / 0.045, i / 18, 0); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); w.setIndex(ix); w.computeVertexNormals(); return w; };
      const tex = new THREE.TextureLoader().load(strataJpg); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; const side = lit(0xc4b293, { map: tex, side: THREE.DoubleSide }), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
      block.add(new THREE.Mesh(wall(line(NX, (u) => [XL + (X1 - XL) * u, ZF])), side), new THREE.Mesh(wall(line(NZ, (u) => [XL, ZB + (ZF - ZB) * u])), side), new THREE.Mesh(wall(line(NX, (u) => [X1 + (XL - X1) * u, ZB])), side));
    }
    // ---- 树、你家 ----
    const spots = []; while (spots.length < 110) { const x = XL + 0.006 + rnd() * 0.13, z = ZB + 0.006 + rnd() * (ZF - ZB - 0.012), d = coastX(z) - x; if (d > 0.04 && Math.hypot(x - HOME, z - HZ) > 0.017) spots.push([x, z, 0.7 + rnd() * 0.6, rnd() * 6]); }
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0004, 0.0006, 0.005, 5).translate(0, 0.0025, 0), lit(0x735a40), spots.length), crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0031, 1).scale(1, 1.25, 1).translate(0, 0.0068, 0), lit(0x4f7f46), spots.length); trunk.frustumCulled = crown.frustumCulled = false; block.add(trunk, crown);
    const O = new THREE.Object3D(), axis = new THREE.Vector3();
    const blow = (x, z) => { const dx = x - S.cx, n = -z, r = Math.hypot(dx, n), v = T.wind(r, pw), [u, w] = T.windDir(dx, n); return [u, w, v, r]; };
    const placeTrees = () => { spots.forEach(([x, z, s, a], i) => { const [u, w, v] = blow(x, z), f = v / T.VMAX, lean = f * 0.95 + f * 0.14 * Math.sin(S.clock * 9 + a); O.position.set(x, landY(x, z) - 0.0004, z); axis.set(-w, 0, -u).normalize(); O.quaternion.setFromAxisAngle(axis, lean); O.scale.setScalar(s); O.updateMatrix(); trunk.setMatrixAt(i, O.matrix); crown.setMatrixAt(i, O.matrix); }); trunk.instanceMatrix.needsUpdate = crown.instanceMatrix.needsUpdate = true; };
    const home = new THREE.Group(); home.position.set(HOME, landY(HOME, HZ), HZ); block.add(home);
    for (const [x, z, w, hh] of [[-0.006, 0.003, 0.008, 0.007], [0.005, 0.006, 0.008, 0.0055], [0.002, -0.006, 0.007, 0.006]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh + 0.002, w * 0.9), lit(0xf3ede1)); b.position.set(x, hh / 2 - 0.001, z); const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, 0.0042, 4).rotateY(Math.PI / 4), lit(0xc7503c)); r.position.set(x, hh + 0.0021, z); home.add(b, r); }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.0004, 0.0004, 0.02, 6).translate(0, 0.01, 0), lit(0x555a62)); pole.position.set(-0.001, 0, 0.014); home.add(pole);
    const flagGeo = new THREE.PlaneGeometry(0.012, 0.0055, 10, 1).translate(0.006, 0, 0), flag = new THREE.Mesh(flagGeo, lit(0xd8342c, { side: THREE.DoubleSide })), flag0 = flagGeo.attributes.position.array.slice(); flag.position.set(-0.001, 0.0172, 0.014); home.add(flag);
    const placeFlag = () => { const [u, w, v] = blow(HOME, HZ), f = clamp(v / 15, 0, 1), p = flagGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = flag0[i * 3], y = flag0[i * 3 + 1], q = x / 0.012; p.setXYZ(i, x * (0.25 + 0.75 * f), y - x * (1 - f) * 0.85, 0.0012 * q * (0.3 + f) * Math.sin(q * 7 - S.clock * (4 + 14 * f))); } p.needsUpdate = true; flag.rotation.y = Math.atan2(w, u); };

    // ---- 台风 ----
    const storm = makeStorm(new THREE.Vector3(XL, YB, ZB), new THREE.Vector3(XR, YT, 0)); block.add(storm.mesh);
    const core = new THREE.Group(); block.add(core);          // 跟着台风中心走的东西：箭头、分区、光
    // 切面上的气流：红的是暖湿空气流进来、沿云墙上升、在高处往外流；蓝的是台风眼里往下沉（课本图 6.5 b）
    const flowMat = (color) => new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color).convertLinearToSRGB() }, t: { value: 0 }, a: { value: 0 }, cx: sea.uni.cx }, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'uniform float cx; varying vec2 u; varying float X; void main(){ u = uv; X = position.x + cx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; uniform float t, a; varying vec2 u; varying float X; void main(){ if (abs(X) > 0.197) discard; float p = fract(u.x * 3.0 - t); gl_FragColor = vec4(c, a * (0.38 + 0.62 * smoothstep(0.0, 0.75, p) * (1.0 - smoothstep(0.86, 1.0, p))) * smoothstep(0.0, 0.08, u.x)); }' });
    const red = flowMat(0xd0432c), blue = flowMat(0x2a5cb0), headMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, depthTest: false }), redH = headMat(0xd0432c), blueH = headMat(0x2a5cb0);
    const arrows = new THREE.Group(); core.add(arrows); arrows.position.y = G;
    const pipe = (pts, mat, hm) => { const cv = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y - G, 0.003))), m = new THREE.Mesh(new THREE.TubeGeometry(cv, 50, 0.00105, 6), mat), end = cv.getPoint(1), hd = new THREE.Mesh(new THREE.ConeGeometry(0.0034, 0.009, 12), hm); hd.position.copy(end); hd.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cv.getTangent(1)); hd.userData.x = end.x; for (const o of [m, hd]) { o.raycast = () => {}; o.renderOrder = 10; arrows.add(o); } };
    for (const s of [-1, 1]) { pipe([[s * 0.104, G + 0.011], [s * 0.07, G + 0.012], [s * 0.036, G + 0.015], [s * 0.0225, G + 0.034], [s * 0.0215, 0.09], [s * 0.026, 0.118], [s * 0.046, 0.133], [s * 0.082, 0.136]], red, redH); }
    pipe([[0, YT + 0.006], [0, 0.12], [0, 0.085], [0, 0.056]], blue, blueH);
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, YB + 0.03 - G, 20, 1, true, Math.PI / 2, Math.PI).translate(0, (YB + 0.03 + G) / 2, 0), new THREE.ShaderMaterial({ uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float a; varying vec2 u; void main(){ gl_FragColor = vec4(vec3(1.0, 0.94, 0.76) * a * (0.05 + 0.16 * (1.0 - u.y)), 1.0); }' })); ray.raycast = () => {}; ray.renderOrder = 7; core.add(ray);          // 台风眼里漏下来的阳光
    // 前面的分区尺：外围大风区、旋涡风雨区、台风眼（课本图 6.5 b 下面那一排）
    const zones = [[0, '台风眼'], [(T.EYE + T.RAINY) / 2, '旋涡风雨区'], [-(T.EYE + T.RAINY) / 2, '旋涡风雨区'], [(T.RAINY + T.OUTER) / 2, '外围大风区'], [-(T.RAINY + T.OUTER) / 2, '外围大风区']].map(([x, s]) => { const m = faceLabel(core, s, { x, y: 0.0085, z: ZF + 0.0004, h: 0.0092 }); m.userData.x = x; m.userData.qaSupport = true; return m; });
    const tickM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }), ticks = [T.EYE, T.RAINY, T.OUTER].flatMap((x) => [-x, x]).map((x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.0009, 0.014), tickM); m.position.set(x, 0.0085, ZF + 0.0012); m.raycast = () => {}; m.renderOrder = 12; m.userData.x = x; core.add(m); return m; });

    // ---- 海面附近的空气、水汽、雨 ----
    const lines = (n, color, order) => { const m = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); m.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = order; block.add(m); return m; };
    const NA = 190, air = lines(NA, 0xffffff, 6), airP = Array.from({ length: NA }, () => ({ r: 0.02 + rnd() * 0.12, a: rnd() * 6.283 }));
    const moveAir = (dt) => {
      const on = sm(0.03, 0.25, g.low) * T.landing(S.cx); air.material.opacity = 0.75 * on; air.visible = on > 0.01; if (!air.visible) return;
      const A = air.geometry.attributes.position, v = 0.018 + 0.075 * pw;
      airP.forEach((p, i) => {
        const [u, w] = T.windDir(Math.cos(p.a), Math.sin(p.a), 0), [u1, w1] = T.windDir(Math.cos(p.a), Math.sin(p.a), 1), k = g.org, ux = u + (u1 - u) * k, wx = w + (w1 - w) * k, l = Math.hypot(ux, wx) || 1, x = p.r * Math.cos(p.a) + ux / l * v * dt, n = p.r * Math.sin(p.a) + wx / l * v * dt;
        p.r = Math.hypot(x, n); p.a = Math.atan2(n, x); if (p.r < T.WALL * 0.8) { p.r = 0.07 + rnd() * 0.075; p.a = rnd() * 6.283; }
        const X = S.cx + x, Z = -n, bad = Z > ZF - 0.002 || Z < ZB + 0.002 || X < XL + 0.004 || X > XR - 0.004, y = Math.max(G, landY(X, Z)) + 0.008, L = 0.006 + 0.009 * pw;
        A.array.set(bad ? [0, -1, 0, 0, -1, 0] : [X, y, Z, X - ux / l * L, y, Z + wx / l * L], i * 6);
      }); A.needsUpdate = true;
    };
    const dot = canvasTex(64, 64, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,0.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
    // 水汽：一缕缕从暖海面升起来，进到云里（海水不够暖，只有稀稀的几缕）
    const COLS = 26, PER = 13, NV = COLS * PER, vap = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: dot, color: 0xfff4ea, size: 0.01, transparent: true, opacity: 0, depthWrite: false })), cols = Array.from({ length: COLS }, (_, i) => [i * 2.4, Math.sqrt((i + 0.5) / COLS), rnd()]); vap.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NV * 3), 3)); vap.frustumCulled = false; vap.raycast = () => {}; vap.renderOrder = 7; block.add(vap); const ws = new THREE.Vector3();
    const placeVapor = () => {
      vap.material.opacity = 0.85 * sm(0, 0.2, g.vapor) * (1 - 0.8 * g.org); vap.visible = vap.material.opacity > 0.01; if (!vap.visible) return; vap.material.size = 0.0105 * block.getWorldScale(ws).x;          // 点的大小不跟着模型放大，自己乘上
      const A = vap.geometry.attributes.position, few = S.warm ? COLS : 5;
      for (let i = 0; i < COLS; i++) { const [a, q, o] = cols[i], r0 = 0.078 * q, z0 = -0.028 + r0 * 0.75 * Math.sin(a), len = S.warm ? 0.55 : 0.3; for (let j = 0; j < PER; j++) { const n = i * PER + j, k = ((o + S.clock * 0.16) % 1) * (1 + len) - (j / PER) * len, x = S.cx + r0 * Math.cos(a) * (1 - 0.3 * k) + 0.003 * Math.sin(k * 9 + i * 2 + S.clock); if (i >= few || k < 0 || k > 1 || x < COAST + 0.006 || x > XR - 0.004) A.setXYZ(n, 0, -1, 0); else A.setXYZ(n, x, G + 0.001 + k * (S.warm ? 0.042 : 0.02), z0); } }
      A.needsUpdate = true;
    };
    // 四股流进来的空气：开始直直冲向中心，转起来以后向右偏，绕着中心走（赤道上一直是直的）
    const PN = 46, trails = [0.35, 1.9, 3.5, 5.05].map((a0) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, a: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float s; varying float v; void main(){ v = s; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float t, a; varying float v; void main(){ float p = fract(v * 2.0 - t); gl_FragColor = vec4(1.0, 0.93, 0.55, a * (0.35 + 0.65 * smoothstep(0.2, 0.9, p)) * smoothstep(0.0, 0.12, v)); }' })), ix = []; for (let i = 0; i < PN - 1; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } m.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN * 6), 3)); m.geometry.setAttribute('s', new THREE.Float32BufferAttribute(Array.from({ length: PN * 2 }, (_, i) => (i >> 1) / (PN - 1)), 1)); m.geometry.setIndex(ix); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 6; m.userData.a0 = a0; block.add(m); return m; });
    let bent = -1; const placeTrails = () => {
      const on = sm(0.02, 0.14, g.low) * (S.cx === START ? 1 : 0) * (1 - 0.6 * g.eye); for (const m of trails) { m.visible = on > 0.01; m.material.uniforms.a.value = 0.95 * on; m.material.uniforms.t.value = S.clock * 0.6; } if (on < 0.01 || Math.abs(bent - g.org) < 1e-4) return; bent = g.org;
      for (const m of trails) { let x = 0.1 * Math.cos(m.userData.a0), n = 0.068 * Math.sin(m.userData.a0) + 0.022; const A = m.geometry.attributes.position, st = 0.0036; for (let i = 0; i < PN; i++) { const r = Math.hypot(x, n), [u, w] = T.windDir(x, n, 0), [u1, w1] = T.windDir(x, n, 1), dx = u + (u1 - u) * g.org, dn = w + (w1 - w) * g.org, l = Math.hypot(dx, dn) || 1, wd = 0.0013 * (0.4 + 0.6 * i / PN); A.setXYZ(i * 2, START + x - dn / l * wd, G + 0.0045, -n - dx / l * wd); A.setXYZ(i * 2 + 1, START + x + dn / l * wd, G + 0.0045, -n + dx / l * wd); if (r > T.WALL * 0.95) { x += dx / l * st; n += dn / l * st; } } A.needsUpdate = true; }
    };
    const NR = 520, drops = lines(NR, 0xcfe0f0, 7), dropS = Array.from({ length: NR }, () => [rnd() * 2 - 1, rnd(), rnd()]);
    const placeRain = () => { const on = sm(0.15, 0.6, g.tower) * (0.35 + 0.65 * g.org); drops.visible = on > 0.02; drops.material.opacity = 0.62 * on; if (!drops.visible) return; const A = drops.geometry.attributes.position.array; dropS.forEach(([a, b, c], i) => { const r = a * 0.1, x = S.cx + r, z = -0.075 * b * b + 0.003, q = T.rain(Math.hypot(r, z), T.landing(S.cx)) * (g.org > 0.3 ? 1 : 0.5); if (c > q || x < XL + 0.003 || x > XR - 0.003) { A.set([0, -1, 0, 0, -1, 0], i * 6); return; } const gy = Math.max(G, landY(x, z)), y = YB + 0.006 - ((b * 7 + c * 3 + S.clock * 1.5) % 1) * (YB + 0.006 - gy), [u] = blow(x, z), sl = u * pw * 0.003; A.set([x, y, z, x - sl, Math.min(YB + 0.006, y + 0.0055), z], i * 6); }); drops.geometry.attributes.position.needsUpdate = true; };

    // ---- 画面里的字 ----
    const air1 = (s, o) => { const l = airLabel(block, s, { h: 0.0122, color: '#24304a', dim: 0, ...o }); l.userData.on = l.userData.want = 0; l.material.opacity = 0; l.visible = false; return l; };
    const nVap = air1('暖海水蒸发', { icon: 'vapor', color: '#b0532a' }), nUp = air1('上升、凝结成云，放出热量', { icon: 'up', color: '#b03a26' }), nLow = air1('中心气压降低，四周空气流进来', { icon: 'wind', color: '#1f4f86' }), nSpin = air1('向右偏，逆时针转起来', { icon: 'ccw', color: '#1f4f86' }), nEye = air1('空气下沉，云散开', { icon: 'down', color: '#2a5cb0' }), nNo = air1('', { color: '#6a4a2a' }), nSurge = air1('风暴潮：海水涌上岸', { icon: 'flow', color: '#1f4f86' }), nP = air1('1008 百帕', { color: '#6a3f8a' }), nHome = airLabel(block, '你家', { h: 0.0122, color: '#a8341f', icon: 'home' });
    const wall2 = faceLabel(core, '云墙', { x: 0.037, y: 0.088, z: 0.003, h: 0.0105, color: '#24304a', stroke: 'rgba(255,255,255,0.85)' });
    const labels = [nVap, nUp, nLow, nSpin, nEye, nNo, nSurge, nP, nHome];
    const hot = faceLabel(block, '暖海水（约 29 ℃）', { x: 0.13, y: G - 0.0075, z: ZF + 0.0002, h: 0.0088 }), cold = faceLabel(block, '海水不够暖（约 23 ℃）', { x: 0.13, y: G - 0.0075, z: ZF + 0.0002, h: 0.0088 });
    const tHint = tag('<span>抓住台风，往西推</span><small>让它从你家上空过去</small>', 'hint'), tScale = noteBadge(tag, '教学示意：台风的直径有几百到上千千米，高只有十几千米，这里高度夸大了很多；台风眼平均直径约 40 千米，这里画大了；时间压缩了；风速、气压取一次强台风的样子，海岸是虚构的。暖海水和离赤道够远是必要条件，不是有了就一定长成，真实情形还要有原先的扰动、高低空的风差别小等。风吹坏房屋、暴雨引发山洪没有画');

    // ---- 你家这时候的天气 ----
    const hereAt = (cx) => { const k = g.low * g.org * T.landing(cx), dx = HOME - cx, r = Math.abs(dx), v = T.wind(r, k), q = T.rain(r, k), d = windName(...T.windDir(dx, 0)).name; return { r, v, q, p: T.pressure(r, k), zone: k <= 0.3 || r > T.OUTER ? (cx < HOME ? '台风过去了' : '还没影响到') : T.zone(r), wind: T.beaufort(v) < 1 ? '无风' : `${d} ${T.beaufort(v)} 级`, rain: T.rainWord(q), dir: d }; };
    const drawChart = () => {
      if (!W) return; const c = W.chart, q = c.getContext('2d'), w = c.width, hh = c.height, L = 8, R = w - 8, B = hh - 40, X = (cx) => L + (START - cx) / (START - T.END) * (R - L), top = 34; q.clearRect(0, 0, w, hh);
      const bands = [[T.OUTER, '#e8eef6'], [T.RAINY, '#c9d6e6'], [T.EYE, '#fff3cf']]; q.fillStyle = '#f7f4ec'; q.fillRect(L, top, R - L, B - top);
      const far = Math.min(START, ...S.seen.map((s) => s[0])); q.save(); q.beginPath(); q.rect(L, 0, X(far) - L, hh); q.clip();
      for (const [r, col] of bands) { q.fillStyle = col; q.fillRect(X(HOME + r), top, X(HOME - r) - X(HOME + r), B - top); }
      q.fillStyle = '#5b6578'; q.font = '24px "PingFang SC", sans-serif'; q.textAlign = 'center'; q.fillText('台风眼', X(HOME), top - 10); q.fillText('旋涡风雨区', X(HOME + 0.044), B + 24); q.fillText('旋涡风雨区', X(HOME - 0.044), B + 24); q.fillText('外围大风区', X(HOME + 0.107), B + 24); q.fillText('外围', X(HOME - 0.106), B + 24);
      const curve = (f, a, b, col) => { q.strokeStyle = col; q.lineWidth = 5; q.lineJoin = 'round'; q.beginPath(); S.seen.forEach(([cx, s], i) => { const y = B - 6 - (f(s) - a) / (b - a) * (B - top - 14); i ? q.lineTo(X(cx), y) : q.moveTo(X(cx), y); }); q.stroke(); }; curve((s) => s.p, 940, 1010, '#8a5aa0'); curve((s) => s.v, 0, 45, '#c8402c'); q.restore();
      q.strokeStyle = '#9aa3b2'; q.lineWidth = 2; q.strokeRect(L, top, R - L, B - top); if (S.seen.length > 1) { const s = [S.cx, hereAt(S.cx)]; q.fillStyle = '#c8402c'; q.beginPath(); q.arc(X(s[0]), B - 6 - s[1].v / 45 * (B - top - 14), 8, 0, 7); q.fill(); } else { q.fillStyle = '#8a8fa0'; q.font = '24px "PingFang SC", sans-serif'; q.textAlign = 'center'; q.fillText('台风长成以后，往西推，这里记下你家的风和气压', w / 2, (top + B) / 2 + 8); }
    };
    // 你家的天空：站在家门口抬头看，和主画面同一时刻
    const RD = Array.from({ length: 90 }, () => [rnd(), rnd()]);
    const drawSky = () => {
      if (!W || W.pass.hidden) return; const c = W.sky, q = c.getContext('2d'), w = c.width, hh = c.height, s = hereAt(S.cx), eye = s.zone === '台风眼' ? 1 - sm(T.EYE * 0.5, T.EYE, s.r) : 0, dark = clamp(s.q * 1.5, 0, 1) * (1 - eye), cloudy = s.zone === '还没影响到' ? 0.25 : s.zone === '台风过去了' ? 0.5 : 0.75, f = s.v / T.VMAX, mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = (a) => `rgb(${a})`;
      const gr = q.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, rgb(mix(mix([104, 160, 212], [150, 165, 182], cloudy * (1 - eye)), [52, 60, 74], dark))); gr.addColorStop(1, rgb(mix(mix([214, 232, 244], [205, 212, 220], cloudy * (1 - eye)), [112, 121, 134], dark))); q.fillStyle = gr; q.fillRect(0, 0, w, hh);
      if (eye > 0.05) { const g2 = q.createRadialGradient(w * 0.55, 46, 0, w * 0.55, 46, 110); g2.addColorStop(0, `rgba(255,247,205,${eye})`); g2.addColorStop(0.2, `rgba(255,236,160,${0.75 * eye})`); g2.addColorStop(1, 'rgba(255,236,160,0)'); q.fillStyle = g2; q.fillRect(0, 0, w, hh); for (const [x, sg] of [[0, 1], [w, -1]]) { q.fillStyle = `rgba(238,242,247,${0.95 * eye})`; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(x + sg * (20 + 22 * Math.sin(i * 2)), 10 + i * 30, 46, 0, 7); q.fill(); } } }          // 四周是一圈云墙
      else for (let i = 0; i < 9; i++) { const x = ((i * 97 + S.clock * (12 + 160 * f) * (s.dir === '南风' ? -1 : 1)) % (w + 160) + w + 160) % (w + 160) - 80, k = 1 - dark; q.fillStyle = `rgba(${Math.round(70 + 170 * k)},${Math.round(78 + 165 * k)},${Math.round(92 + 156 * k)},${0.35 + 0.5 * cloudy})`; q.beginPath(); q.ellipse(x, 26 + (i % 3) * 20, 80, 26, 0, 0, 7); q.fill(); }
      const sgn = s.dir === '南风' ? -1 : 1; if (s.q > 0.03 && eye < 0.5) { q.strokeStyle = 'rgba(222,233,245,0.75)'; q.lineWidth = 2; q.beginPath(); for (let i = 0; i < 90 * clamp(s.q * 1.4, 0.1, 1); i++) { const y = (RD[i][1] * hh + S.clock * 620) % hh, x = (RD[i][0] * w + S.clock * 500 * f * sgn) % w, X = x < 0 ? x + w : x; q.moveTo(X, y); q.lineTo(X + 26 * f * sgn, y + 20); } q.stroke(); }
      q.fillStyle = rgb(mix([110, 150, 84], [66, 88, 62], dark)); q.fillRect(0, hh - 26, w, 26); for (const x of [70, 150, 520, 590]) { const b = sgn * (f * 62 + f * 9 * Math.sin(S.clock * 9 + x)); q.strokeStyle = '#6b5138'; q.lineWidth = 7; q.beginPath(); q.moveTo(x, hh - 24); q.quadraticCurveTo(x, hh - 62, x + b, hh - 92 + Math.abs(b) * 0.5); q.stroke(); q.fillStyle = rgb(mix([84, 134, 70], [48, 78, 52], dark)); q.beginPath(); q.ellipse(x + b * 1.15, hh - 98 + Math.abs(b) * 0.55, 34, 26, sgn * f * 0.6, 0, 7); q.fill(); }
      q.fillStyle = '#f3ede1'; q.fillRect(290, hh - 68, 74, 46); q.fillStyle = '#c7503c'; q.beginPath(); q.moveTo(278, hh - 66); q.lineTo(327, hh - 98); q.lineTo(376, hh - 66); q.fill();
    };
    const GOT = [['before', '外围大风区', (s) => `风越来越大，${s.dir}`], ['in', '旋涡风雨区', (s) => `狂风暴雨，${s.dir}，最大 ${s.max} 级`], ['eye', '台风眼', () => '风停了，雨停了，天亮了，气压最低'], ['out', '旋涡风雨区', (s) => `狂风暴雨又来了，变成${s.dir}，最大 ${s.max} 级`], ['after', '外围大风区', () => '风雨慢慢变小']];
    const logs = {}; const drawLog = () => { if (!W) return; W.log.replaceChildren(...GOT.filter(([k]) => logs[k]).map(([k, z, f]) => h('div', { class: 'tl-row' }, h('b', {}, `${z}：`), h('span', {}, f(logs[k])))), ...(S.guess != null && logs.out ? [h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：狂风暴雨又来了一次，风向相反`))] : [])); };
    const read = () => { if (!W) return; const s = hereAt(S.cx), txt = ripe() ? `你家现在：<b>${s.zone}</b>　风 <b>${s.wind}</b>　<b>${s.rain}</b>　气压 <b>${Math.round(s.p)}</b> 百帕` : `海水约 <b>${S.warm ? T.SST.warm : T.SST.cool} ℃</b>　位置 <b>${S.equator ? '赤道上' : '北纬 15° 附近'}</b>　中心气压 <b>${Math.round(T.PN - (T.PN - T.PC) * g.low)}</b> 百帕`; if (W.read._h !== txt) W.read.innerHTML = W.read._h = txt; W.stepBox.hidden = S.seen.length > 0; W.pass.hidden = !W.stepBox.hidden; const nt = ripe() && !/台风过去|还没/.test(s.zone) ? `你家：${s.wind}，${s.rain}` : '你家'; if (nHome._t !== nt) nHome.setText(nHome._t = nt); };
    const drawSteps = () => { if (!W) return; const k = T.stepAt(S.t); W.steps.replaceChildren(...T.STEPS.map(([, n, s], i) => { const weak = !S.warm && i < 2, stop = (!S.warm && i > 1) || (S.equator && i > 2), on = k >= i && !stop; return h('div', { class: 'tl-row', style: `opacity:${on ? 1 : 0.38}` }, h('b', {}, `${i + 1} ${n}`), h('span', {}, on ? `：${weak ? ['蒸发少，进到空气里的水汽少', '只有零散的云，长不高，放出的热量少'][i] : s}` : k >= i && stop ? '：没有发生' : '')); })); };

    // ---- 时间、位置、条件 ----
    const say = (k, s) => { if (S.said === k) return; S.said = k; W?.ui.status(s); };
    const SAYS = ['海水很暖，<b>大量蒸发</b>，水汽进到空气里。这是台风的燃料。', '湿热的空气往上升，越升越冷，水汽<b>凝结成云</b>，同时<b>放出热量</b>，把周围的空气加热。', '空气变暖，往上走，中心的<b>气压降低</b>，四周的空气流过来补充。它们又带来新的水汽，云越长越旺。', '流进来的空气受<b>地转偏向力</b>影响向右偏（北半球），到不了正中心，就绕着中心<b>逆时针转</b>起来。', '越转越快，云在中心外面围成一圈<b>云墙</b>；正中间的空气往下沉，云散开，长出了<b>台风眼</b>。'];
    const refresh = () => {
      g = T.grow(S.t, cond()); const k = T.stepAt(S.t);
      if (k !== S.step) { S.step = k; drawSteps(); }
      if (k >= 0 && !S.warm) { if (k < 2 && S.t < 0.97) say(`c${k}`, ['海水不够暖，<b>蒸发少</b>，进到空气里的水汽也少。', '有一点空气上升，凝结成零散的云，放出的热量不多。'][k]); } else if (k >= 0 && S.t < 0.97 && !(S.equator && k > 2)) say(`s${k}`, SAYS[k]);
      if (S.t >= 0.97 && !S.full) { S.full = true; const id = `${+S.warm}${+S.equator}`; if (!S.tried.has(id)) { S.tried.add(id); W?.tb.add([`${S.warm ? '暖' : '不够暖'}`, S.equator ? '赤道上' : '北纬 15° 附近', ripe() ? '<b>长成台风</b>' : S.warm ? '有云有雨，转不起来' : '只有零散的云']); }
        say(`f${id}`, ripe() ? '台风长成了。前面切开的这一面，中间没有云的是<b>台风眼</b>，两边直立的是<b>云墙</b>。<b>抓住台风往西推</b>，让它从你家上空过去。' : S.warm ? '云长起来了，空气也往中间流，可是<b>赤道上没有地转偏向力</b>，空气直直流到中心，把低气压填上了，转不起来，长不成台风。所以台风一般在离赤道 5 个纬度以外形成。' : '海水不够暖，蒸发少，凝结放出的热量也少，云长不高，<b>长不成台风</b>。海水一般要在 26.5 ℃ 以上。这也是我国台风多发于夏秋季节的原因之一。'); }
      if (S.t < 0.97) S.full = false; if (W) W.go.textContent = S.play && S.t < 1 ? '停一下' : '让时间走'; if (W) W.time.set(Math.round(S.t * 100)); read();
    };
    const setT = (t) => { S.t = clamp(t, 0, 1); if (S.t < 0.97 && S.cx !== START) { S.want = START; S.go = false; clearPass(); } refresh(); };
    const clearPass = () => { S.seen = []; S.passed.clear(); S.said = ''; for (const k in logs) delete logs[k]; drawChart(); drawLog(); };
    const setCond = (o) => { Object.assign(S, o); S.play = false; S.go = false; S.want = START; S.t = 0; S.said = ''; S.step = -2; clearPass(); refresh(); W?.sea.set(S.warm ? 0 : 1); W?.lat.set(S.equator ? 1 : 0); W?.ui.status(`换成了：${S.warm ? '海水很暖' : '海水不够暖'}，${S.equator ? '就在赤道上' : '北纬 15° 附近'}。按<b>让时间走</b>，看还长不长得成。`); };
    const run = () => { if (S.play) { S.play = false; refresh(); return; } if (S.t >= 0.97) setT(0); S.said = ''; S.play = true; S.go = false; refresh(); };
    const west = () => { if (!ripe()) { W?.ui.status('先让台风<b>长成</b>，再往西推。'); return; } if (S.cx <= T.END + 0.002) { S.want = START; clearPass(); } S.go = true; };
    const where = (c) => { const d = c - HOME; return Math.abs(d) < T.EYE * 0.6 ? 'eye' : Math.abs(d) < T.EYE ? null : d > 0 ? (d > T.OUTER ? 'far' : d > T.RAINY ? 'before' : 'in') : d < -T.RAINY ? 'after' : 'out'; };
    const PASS = { far: '台风还在海上，没影响到你家。接着<b>往西推</b>。', before: '外围先到：雨一阵一阵，<b>风越来越大</b>，刮的是北风。', in: '进了<b>旋涡风雨区</b>：狂风、暴雨，云墙底下最猛。看树和海浪。', eye: '风停了，雨停了，天也亮了：你家在<b>台风眼</b>里。气压降到最低。先别出门，接着往西推。', out: '另一边的云墙到了，<b>狂风暴雨又来一次</b>，这回刮南风，和刚才<b>相反</b>。', after: '风雨慢慢变小，台风才算真的过去。它离开了暖海水，没有水汽供给，已经变弱了；山区还要防洪水、滑坡和泥石流。看侧栏记下的线：风大了两次，中间是台风眼。' };
    /** 台风中心挪到 cx：把路上你家经历的都记下来 */
    const moveTo = (cx) => {
      cx = clamp(cx, T.END, START + 0.015); const from = S.cx, n = Math.max(1, Math.ceil(Math.abs(cx - from) / 0.002)); S.want = null;
      for (let i = 1; i <= n; i++) {
        const c = from + (cx - from) * i / n; if (S.seen.length && c >= S.seen[S.seen.length - 1][0]) continue;          // 往回推不重记
        const s = hereAt(c), b = T.beaufort(s.v), k = where(c); S.seen.push([c, s]);
        if (k && k !== 'far') { const L = logs[k] || (logs[k] = { dir: s.dir, max: 0 }); if (b > L.max) L.max = b; S.passed.add(k); }
      }
      S.cx = cx; const kk = where(cx); if (kk) say(kk, PASS[kk]); drawChart(); drawLog(); read(); if (S.passed.has('eye') && S.passed.has('after')) W?.ui.unlock();
    };
    const resetAll = () => { Object.assign(S, { t: 0, warm: true, equator: false, cx: START, want: null, play: false, go: false, step: -2, guess: null, said: '', full: false }); S.tried.clear(); clearPass(); refresh(); if (W) { W.tb.clear(); W.sea.set(0); W.lat.set(0); const q = newGuess(); W.guess.el.replaceWith(q.el); W.guess = q; W.ui.relock?.(); W.ui.status(START_TXT); } };
    const newGuess = () => seg(...ASK, (_, i) => { S.guess = i; drawLog(); }, { value: -1 });

    // ---- 抓着台风走 ----
    const pick = new THREE.Mesh(new THREE.BoxGeometry(0.17, YT - G, 0.09), new THREE.MeshBasicMaterial({ visible: false })); pick.position.set(0, (YT + G) / 2, -0.045); pick.userData.pick = true; pick.userData.noFrame = true; core.add(pick);
    const plane = new THREE.Plane(), hit = new THREE.Vector3(), a = new THREE.Vector3(), nz = new THREE.Vector3(), cv = () => document.getElementById('c'); let grab = 0;
    const onFace = (ray2) => { block.updateMatrixWorld(); block.localToWorld(a.set(0, 0.09, 0)); plane.setFromNormalAndCoplanarPoint(nz.set(0, 0, 1).transformDirection(block.matrixWorld), a); return ray2.intersectPlane(plane, hit) ? block.worldToLocal(hit.clone()).x : null; };
    const pointer = {
      down(rc) { if (!ripe() || !rc.intersectObject(pick, false).length) return false; const x = onFace(rc.ray); if (x == null) return false; S.drag = true; S.go = false; grab = x - S.cx; if (cv()) cv().style.cursor = 'grabbing'; return true; },
      move(rc) { if (!S.drag) { if (cv()) cv().style.cursor = ripe() && rc.intersectObject(pick, false).length ? 'grab' : ''; return false; } const x = onFace(rc.ray); if (x != null) moveTo(x - grab); return true; },
      up() { if (!S.drag) return false; S.drag = false; if (cv()) cv().style.cursor = ''; return true; },
    };

    const layout = (dt) => {
      pw = power(); const land = T.landing(S.cx), u = storm.uni; u.cx.value = S.cx; u.tower.value = g.tower * (0.72 + 0.28 * land); u.org.value = g.org; u.eye.value = g.eye * sm(0.35, 0.75, land); u.dim.value = 0.62 + 0.38 * land; S.spin += dt * (0.1 + 0.75 * pw) * g.org; u.spin.value = S.spin; storm.mesh.visible = g.tower > 0.01;
      const m = sea.uni; m.t.value = S.clock; m.cx.value = S.cx; m.k.value = Math.max(pw, 0.35 * g.tower); m.eye.value = g.eye; m.surge.value = T.surge(S.cx, pw / Math.max(0.01, land)); m.warm.value += ((S.warm ? 1 : 0) - m.warm.value) * Math.min(1, dt * 4);
      u.heat.value = S.warm ? sm(0.14, 0.24, S.t) * (1 - sm(0.55, 0.75, S.t)) : 0; arrows.visible = u.cam.value.z > 0.01;
      core.position.x = S.cx; const up = sm(0.35, 0.7, g.tower) * (S.warm ? 1 : 0), sink = g.eye * land, out = sm(XL - 0.004, XL + 0.02, S.cx); red.uniforms.a.value = redH.opacity = up * (S.cx === START ? 0.9 : 0.6) * out; red.uniforms.t.value = blue.uniforms.t.value = S.clock * 0.8; blue.uniforms.a.value = blueH.opacity = sink * 0.95 * out; ray.material.uniforms.a.value = g.eye * land * out;
      arrows.scale.y = 0.42 + 0.58 * sm(0.3, 1, g.tower); arrows.children.forEach((o) => { if (o.material === red || o.material === redH) o.visible = up * out > 0.02 && (o.material === red || Math.abs(S.cx + o.userData.x) < XR - 0.004); if (o.material === blue || o.material === blueH) o.visible = sink > 0.02 && out > 0; }); ray.visible = out > 0 && g.eye > 0.02;
      const zo = g.eye; zones.forEach((z) => { z.material.opacity = 0.95 * zo; z.visible = zo > 0.02 && S.cx + z.userData.x > XL + 0.018 && S.cx + z.userData.x < XR - 0.018; }); tickM.opacity = 0.9 * zo; ticks.forEach((z) => { z.visible = zo > 0.02 && S.cx + z.userData.x > XL && S.cx + z.userData.x < XR; });
      wall2.visible = arrows.visible && g.eye > 0.3 && S.cx > XL && S.cx < XR - 0.04; wall2.material.opacity = 0.9 * g.eye; hot.visible = S.warm && g.eye < 0.4; cold.visible = !S.warm;
      const k = T.stepAt(S.t), still = S.cx === START, ok = S.warm && still && !(S.equator && k > 2); nVap.position.set(S.cx + 0.06, G + 0.012, ZF - 0.006); nUp.position.set(S.cx, YB + (YT - YB) * g.tower * 0.92 + 0.034, -0.02); nLow.position.set(S.cx, YB + (YT - YB) * g.tower * 0.95 + 0.026, -0.02); nSpin.position.set(S.cx, YT + 0.012, -0.03); nEye.position.set(S.cx, YT + 0.016, 0); nNo.position.set(S.cx, S.warm ? 0.158 : 0.105, -0.02); nSurge.position.set(COAST + 0.022, G + 0.018, ZF - 0.008); nHome.position.set(HOME - 0.004, G + 0.038, ZF - 0.012);
      nVap.setOn(ok && k === 0); nUp.setOn(ok && k === 1); nLow.setOn(ok && k === 2); nSpin.setOn(ok && k === 3); nEye.setOn((ok && k === 4 && S.t < 0.97) || (ripe() && Math.abs(S.cx - HOME) < T.EYE)); nSurge.setOn(m.surge.value > 0.55); const no = S.full && !ripe() && still; if (no) { const s = S.warm ? '直直流到中心，转不起来' : '水汽少，云长不高'; if (nNo._t !== s) nNo.setText(nNo._t = s); } nNo.setOn(no); const pv = Math.round((T.PN - (T.PN - T.PC) * g.low) / 2) * 2, pt = `中心气压 ${pv} 百帕`; if (nP._t !== pt) nP.setText(nP._t = pt); nP.position.set(S.cx, G + 0.006, ZF - 0.004); nP.setOn(still && S.warm && S.t > 0.36 && S.t < 0.97);
      tHint.loc(block, S.cx, YT + 0.03, -0.03).show(ripe() && !S.go && !S.drag && !S.seen.length);
    };
    tScale.loc(group, XL + 0.012, -0.004, ZF + 0.014); refresh(); placeTrees(); layout(0);

    return {
      debug: { S, T, storm, setT, setCond, moveTo, run, west, resetAll, hereAt, logs, qa: [
        { name: '让时间走，长成台风', run: () => run(), wait: 17 },
        { name: '往西推，从你家上空过去', run: () => west(), wait: 17 },
        { name: '换成海水不够暖，再让时间走', run: () => { setCond({ warm: false }); run(); }, wait: 17 },
        { name: '换回暖海水，放到赤道上，再让时间走', run: () => { setCond({ warm: true, equator: true }); run(); }, wait: 17 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.16, h: 0.17 },
      view: { elev: 35, azim: 6, lookY: 0.42, frameMargin: 1.04 },
      pointer,
      mount(ui) {
        const time = slider('台风长成用的时间（示意）', { min: 0, max: 100, value: 0, fmt: (v) => `第 ${(v / 100 * DAYS).toFixed(1)} 天`, onInput: (v) => { S.play = false; S.said = ''; setT(v / 100); } });
        const acts = buttons([{ text: '让时间走', onClick: run }, { text: '让台风往西走', ghost: true, onClick: west }, { text: '重来', ghost: true, onClick: resetAll }]);
        const seaS = seg('海水', ['暖（约 29 ℃）', '不够暖（约 23 ℃）'], (_, i) => setCond({ warm: !i }), { value: 0 }), lat = seg('在哪里', ['北纬 15° 附近', '赤道上'], (_, i) => setCond({ equator: !!i }), { value: 0 });
        const guess = newGuess(), readEl = h('div', { class: 'read-out' }), steps = h('div', { class: 'timeline' }), stepBox = h('div', {}, h('div', { class: 'bar-title' }, '怎么长出来的（课本没有讲，这里补充）'), steps), sky = h('canvas', { width: 640, height: 200, style: 'width:100%;display:block;border-radius:6px' }), chart = h('canvas', { width: 680, height: 300, style: 'width:100%;display:block' }), log = h('div', { class: 'timeline' }), tb = table(['海水', '在哪里', '结果']);
        const pass = h('div', {}, h('div', { class: 'bar-title' }, '你家的天空（抬头看）'), sky, h('div', { class: 'bar-title' }, '台风从你家上空过去'), chart, h('p', { class: 'note', html: '<span style="color:#c8402c">━</span> 风速　<span style="color:#8a5aa0">━</span> 气压　从左到右是时间先后' }), log);
        ui.controls.append(readEl, time.el, acts.el, stepBox, pass, guess.el, h('div', { class: 'bar-title' }, '换个条件，还长得成吗'), seaS.el, lat.el);
        ui.data.append(h('div', { class: 'bar-title' }, '试过的条件'), tb.el);
        W = { ui, go: acts.btns[0], stepBox, sky, time, read: readEl, steps, pass, chart, log, tb, guess, sea: seaS, lat }; S.step = -2; S.said = ''; refresh(); drawChart(); drawLog(); ui.status(START_TXT);
      },
      update(dt) {
        const d = Math.min(dt, 0.05); S.clock += d; storm.pace(dt);
        if (S.play) { setT(S.t + d / 14.5); if (S.t >= 1) { S.play = false; refresh(); } }
        if (S.go && !S.drag && S.want == null) { const near = Math.abs(S.cx - HOME) < T.EYE; moveTo(S.cx - d * (near ? 0.0095 : 0.024)); if (S.cx <= T.END + 0.001) S.go = false; }
        if (S.want != null) { S.cx += (S.want - S.cx) * Math.min(1, d * 4); if (Math.abs(S.cx - S.want) < 0.001) { S.cx = S.want; S.want = null; } read(); }
        layout(d); moveAir(d); placeVapor(); placeTrails(); placeRain(); drawSky(); placeTrees(); placeFlag(); labels.forEach((l) => l.tick(d));
      },
    };
  },
};
