// 高中地理 必修第二册 第三章第一节 农业区位因素及其变化（课本第 56 页，图 3.4 江西省千烟洲的立体农业、“思考”）。
//
// 一个问题：千烟洲为什么丘上种林、缓坡种果、沟谷种粮、丘间蓄水？
// 一座光秃秃的红土丘陵摆在书上，六样东西（用材林、毛竹、人工草地、果树、水稻、鱼塘）由学生自己拖上去，放哪都行；再过一年：
//   春夏多雨 → 雨水顺坡往下冲，护不住的地方红土跟着走 → 泥淤进塘里
//   → 伏秋旱 → 只有洼地里蓄着的水能浇田浇果树 → 秋收，每块地各是什么结果。
// 放错了不拦，让它过完这一年。规则和实测数据见 kit/hillfarm.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buttons } from './kit/ui.js';
import { noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { cloudBank } from './kit/cloudbank.js';
import { sfx } from './kit/audio.js';
import * as Q from './kit/hillfarm.js';
import { h } from '../ui/Panel.js';

const { XL, XR, ZB, ZF, DAM, HALF, ZONES, USES, sm, mid, floor, up, height, zoneAt } = Q;
const PH = innerWidth <= 760, BIG = PH ? 1.35 : 1, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), INK = '#24304a', GREEN = '#2f6b35', RED = '#b3362a', EARTH = '#8a5a1c', BLUE = '#1f4f9e';
const rnd = (() => { let s = 31; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const KEYS = ['timber', 'bamboo', 'grass', 'fruit', 'rice', 'pond'], SHORT = { timber: '用材林', bamboo: '毛竹', grass: '人工草地', fruit: '果树', rice: '水稻', pond: '鱼塘' };
const START_TXT = '山上几乎没有树，草也稀稀拉拉，只有沟底那块平地种着稻子。先按<b>过一年</b>，看看这样的山，一年里会发生什么。';
const TAG = { good: ['', GREEN], dry: ['旱了', EARTH], wash: ['土冲走了', RED], drown: ['泡水了', BLUE], empty: ['塘干了', EARTH], none: ['没收成', '#6d6558'], silt: ['塘淤浅了', EARTH], mid: ['能用，不划算', '#6d6558'] };
const GOOD = { timber: '林子长住了', bamboo: '竹林长住了', grass: '草长密了', fruit: '果子丰收', rice: '稻子丰收', pond: '有水，养了鱼' };

export default {
  id: 'hillfarm',
  fig: '图3.4',
  title: '立体农业',
  flow: 'explore',
  ask: '江西千烟洲原来是一片几乎没有树的红土荒丘。同一座山，后来丘上种林、缓坡种果、沟谷种粮，丘间还挖了塘。为什么要这样安排？',
  need: '把林、竹、草、果树、水稻、鱼塘自己安排到山上，过一年，看哪一块留得住；再改，直到每一块都有好收成',
  conclusion: {
    page: 60,
    quote: '不同的地形，适宜发展不同类型的农业（图3.4）。平原地区地形平坦，土层深厚，适宜发展种植业；山地、丘陵地区地表起伏大，耕作不便，适宜发展林业或畜牧业。……我国江西省千烟洲是一个典型的亚热带红壤丘陵地区。当地的农民采取“丘上林草丘间塘，缓坡沟谷鱼果粮”的立体农业布局模式。',
    why: '一座山从上到下，坡度、土层、水都不一样，适合种的东西也就不一样。<b>丘上</b>坡陡土薄，雨一冲红土就走，种上林和草，把土护住；<b>缓坡</b>土厚一些，种果树或人工草地；<b>沟谷</b>平坦，土层厚，离水近，种水稻；<b>丘间洼地</b>两边的雨水都往这里流，筑坝蓄成塘，养鱼，还能浇地。<br>这几块是连着的：当地春夏多雨、伏秋干旱，雨季存下的水要留到旱季用；山上的林护住了土，塘才不会被泥淤浅，下面的田和果树才有水浇。少了一块，别的也做不好。<br>1983 年中国科学院在这里建试验点时，几乎没有森林；修了二十多座塘、造了林以后，森林覆盖率提高到七成以上。（气候、水塘和前后变化，是活页根据中国科学院千烟洲站的资料补充的。）',
    src: '课本第 56 页 · 第三章第一节 农业区位因素及其变化',
  },

  create({ tag }) {
    const group = new THREE.Group(), fresh = () => ({ plan: [...Q.START], year: 0, play: false, done: false, runs: 0, last: null, first: null, best: 0, pick: null });
    const S = { ...fresh(), clock: 0, drag: null, over: -1, said: '', grow: [0, 0, 0, 0, 1], ghost: new THREE.Vector3(), silt: 0, pond: 0 };
    let W = null; const O = new THREE.Object3D(), c = new THREE.Color(), v3 = new THREE.Vector3();
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...o }), add = (g, m, p = group) => { const o = new THREE.Mesh(g, m); p.add(o); return o; }, still = (o) => { o.raycast = () => {}; return o; };

    // ---------- 地 ----------
    const arr = () => ({ value: [0, 0, 0, 0, 0] }), U = { uCover: arr(), uCrop: arr(), uPaddy: arr(), uSel: arr(), uMud: arr(), uRun: { value: 0 }, uWet: { value: 0 }, uDry: { value: 0 }, uT: { value: 0 }, uSilt: { value: 0 }, uRipe: { value: 0 }, uIrr: { value: 0 } };
    const NX = 260, NZ = 150, land = new THREE.PlaneGeometry(XR - XL, ZF - ZB, NX, NZ).rotateX(-Math.PI / 2);
    { const p = land.attributes.position, u = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); u[i] = up(x, z); p.setY(i, floor(z) + u[i]); } land.setAttribute('aUp', new THREE.BufferAttribute(u, 1)); land.computeVertexNormals(); }
    const NOI = 'float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }';
    const topM = std(0xffffff); topM.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aUp; varying float vUp; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = aUp; vL = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying float vUp; varying vec3 vL; uniform float uCover[5], uCrop[5], uPaddy[5], uSel[5], uMud[5]; uniform float uRun, uWet, uDry, uT, uSilt, uIrr; ${NOI}`).replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = vL.xz; int k = vUp > ${Q.B1} ? 0 : vUp > ${Q.B2} ? 1 : vUp > ${Q.B3} ? 2 : vL.z < ${DAM} ? 3 : 4; float cov = uCover[k], crop = uCrop[k], pad = uPaddy[k], mud = uMud[k], slope = smoothstep(0.001, 0.008, vUp);
          float n = 0.55 * ns(p * 70.0) + 0.45 * ns(p * 330.0); vec3 red = mix(vec3(0.60, 0.25, 0.13), vec3(0.76, 0.40, 0.22), n), thin = mix(vec3(0.52, 0.50, 0.24), vec3(0.63, 0.55, 0.30), n), lush = mix(vec3(0.20, 0.36, 0.13), vec3(0.36, 0.50, 0.20), n);
          vec3 col = mix(red, thin, smoothstep(0.42, 0.62, ns(p * 38.0 + 5.0)) * 0.75 * (1.0 - crop)); col = mix(col, lush, cov);
          float row = 0.0; if (crop > 0.01) { row = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(vUp * 2100.0)); col = mix(col, mix(vec3(0.66, 0.34, 0.19), vec3(0.50, 0.50, 0.24), row), crop * 0.75); }          // 一行行沿着坡绕
          vec2 g = vec2(p.x * 36.0 + 0.3 * sin(p.y * 40.0), p.y * 30.0), f = fract(g); float bund = 1.0 - smoothstep(0.03, 0.08, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y))); vec3 field = mix(mix(vec3(0.36, 0.44, 0.30), vec3(0.62, 0.50, 0.32), uDry * (1.0 - uIrr)), vec3(0.47, 0.42, 0.22), bund);
          if (k > 2) col = mix(col, field, pad); else col = mix(col, vec3(0.57, 0.28, 0.16) * (0.85 + 0.3 * row), pad * 0.85);
          float bare = 1.0 - cov, wob = p.y * 150.0 + 5.0 * ns(p * 42.0) + 2.0 * ns(p * 110.0), gl = smoothstep(0.80, 0.97, ns(vec2(wob * 0.55, vUp * 22.0 + floor(p.x * 5.0)))) * slope * bare; col = mix(col, vec3(0.42, 0.15, 0.08), gl * 0.75);          // 冲沟
          if (uRun > 0.01) { float lane = floor(wob * 1.3), a = fract(vUp * 95.0 + uT * 1.9 + h1(vec2(lane, 3.0))), dash = smoothstep(0.0, 0.45, a) * (1.0 - smoothstep(0.6, 1.0, a)) * step(0.45, h1(vec2(lane, 8.0))); vec3 w = mix(vec3(0.66, 0.80, 0.90), vec3(0.88, 0.46, 0.22), clamp(mud * 1.6, 0.0, 1.0)); col = mix(col, w, uRun * slope * dash * (0.18 + 0.75 * mud)); }
          if (uIrr > 0.01) { float lane, a; if (k == 4) { lane = floor(p.x * 36.0 + 0.3 * sin(p.y * 40.0) + 0.5); float d = abs(fract(p.x * 36.0 + 0.3 * sin(p.y * 40.0) + 0.5) - 0.5); a = (1.0 - smoothstep(0.05, 0.10, d)) * (0.55 + 0.45 * smoothstep(0.2, 0.6, fract(p.y * 34.0 - uT * 1.1 + lane * 0.37))) * pad; } else { float q = vUp * 2100.0 / 6.2832; lane = floor(q + 0.25); a = (1.0 - smoothstep(0.08, 0.16, abs(fract(q + 0.25) - 0.5))) * (0.35 + 0.65 * smoothstep(0.2, 0.6, fract(p.y * 26.0 - uT * 0.9 + lane * 0.41))) * crop * step(1.5, float(k)) * step(float(${DAM}), vL.z) * (1.0 - smoothstep(0.0240, 0.0252, vL.y)); } col = mix(col, vec3(0.30, 0.62, 0.80), a * uIrr); }          // 塘水顺着渠流进田、流到果树行间
          if (k > 2) col = mix(col, vec3(0.74, 0.40, 0.23), uSilt * (0.35 + 0.65 * smoothstep(0.35, 0.65, ns(p * 60.0 + 9.0))) * 0.8);
          col *= 1.0 - 0.28 * uWet; col = mix(col, vec3(dot(col, vec3(0.33))) * vec3(1.22, 1.02, 0.72), uDry * 0.22);
          float e = 1e3; e = min(e, abs(vUp - ${Q.B1}) / fwidth(vUp)); e = min(e, abs(vUp - ${Q.B2}) / fwidth(vUp)); e = min(e, abs(vUp - ${Q.B3}) / fwidth(vUp)); if (vUp < ${Q.B3}) e = min(e, abs(vL.z - ${DAM}) / fwidth(vL.z));
          float any = max(max(uSel[0], uSel[1]), max(max(uSel[2], uSel[3]), uSel[4])); col = mix(col, vec3(1.0, 0.96, 0.82), (1.0 - smoothstep(0.7, 1.7, e)) * (0.30 + 0.45 * min(1.0, any * 4.0))); col = mix(col, vec3(1.0, 0.90, 0.45), uSel[k] * 0.45);
          diffuseColor.rgb = col; }`); };
    const ground = add(land, topM);
    { const m = std(0xffffff, { side: THREE.DoubleSide }); m.onBeforeCompile = (q) => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aS; varying vec3 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS;');          // 上面薄薄一层表土，中间红土，底下红色的砂岩
        q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vS; ${NOI}`).replace('#include <color_fragment>', `#include <color_fragment>
          { vec2 p = vec2(vS.x, vS.y); float d = vS.z - vS.y, n = 0.5 * ns(p * 130.0) + 0.3 * ns(p * 420.0) + 0.2 * ns(p * 1300.0), rk = 0.020 * vS.z / 0.05 + 0.005 + 0.004 * ns(vec2(p.x * 30.0, 2.0)); vec3 clay = mix(vec3(0.55, 0.20, 0.10), vec3(0.74, 0.36, 0.20), n), rock = mix(vec3(0.38, 0.17, 0.13), vec3(0.58, 0.31, 0.24), 0.45 * n + 0.55 * ns(vec2(p.x * 14.0, p.y * 640.0 + 2.0 * ns(p * 40.0))));
            float peb = smoothstep(0.72, 0.80, ns(p * 330.0 + 40.0)); clay = mix(clay, vec3(0.80, 0.62, 0.46), peb * smoothstep(0.004, 0.012, d) * 0.6); vec3 col = mix(clay, rock, smoothstep(-0.0012, 0.0012, rk - vS.y + 0.003 * (n - 0.5))); col = mix(vec3(0.40, 0.24, 0.13) * (0.8 + 0.4 * n), col, smoothstep(0.0010, 0.0021, d)); diffuseColor.rgb = col; }`); }; const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), X = (u) => XL + (XR - XL) * u, Z = (u) => ZB + (ZF - ZB) * u;
      for (const pts of [line(NX, (u) => [X(u), ZF]), line(NZ, (u) => [XL, Z(u)]), line(NX, (u) => [X(1 - u), ZB]), line(NZ, (u) => [XR, Z(1 - u)])]) { const p = [], uv = [], id = []; pts.forEach(([x, z], i) => { const y = height(x, z); p.push(x, y, z, x, 0, z); uv.push(x + z, y, y, x + z, 0, y); if (i) id.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(uv, 3)); g.setIndex(id); g.computeVertexNormals(); still(add(g, m)); } }

    // ---------- 长在地上的 ----------
    const tint = (g, col, v = 0.12) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); c.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i += 3) { const k = 1 + (rnd() - 0.5) * v; for (let j = 0; j < 3; j++) a.set([c.r * k, c.g * k, c.b * k], (i + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }, merge = (l) => mergeGeometries(l);
    const cone = (r, hh, y, col) => tint(new THREE.ConeGeometry(r, hh, 8).translate(0, y, 0), col), ball = (r, x, y, z, col, d = 1) => tint(new THREE.IcosahedronGeometry(r, d).translate(x, y, z), col), pole = (r, hh, col) => tint(new THREE.CylinderGeometry(r * 0.7, r, hh, 6).translate(0, hh / 2, 0), col);
    const G = {
      pine: merge([pole(0.0005, 0.006, 0x6b4a33), cone(0.0036, 0.0064, 0.0066, 0x2f6238), cone(0.0029, 0.0056, 0.0099, 0x387042), cone(0.002, 0.0046, 0.0131, 0x458050)]),
      broad: merge([pole(0.0006, 0.006, 0x6b4a33), ball(0.0036, 0, 0.0088, 0, 0x4d8a3f), ball(0.0027, 0.0024, 0.0073, 0.0008, 0x5b9a48), ball(0.0025, -0.0021, 0.0077, -0.001, 0x427d39)]),
      bamboo: merge(Array.from({ length: 6 }, (_, i) => { const a = i * 1.05, lean = 0.10 + 0.05 * (i % 3), hh = 0.0115 + 0.0016 * (i % 3), one = merge([pole(0.00028, hh, 0x9db84e), ...[0.5, 0.64, 0.78, 0.9, 1].map((k, j) => tint(new THREE.ConeGeometry(0.0014 - j * 0.00016, 0.0034, 5).rotateX(2.2).translate(0, hh * k, 0.0011).rotateY(j * 2.3), 0x7fae3f, 0.25))]); return one.rotateZ(lean).rotateY(a).translate(Math.cos(a) * 0.0012, 0, -Math.sin(a) * 0.0012); })),
      fruit: merge([pole(0.0006, 0.0028, 0x6b4a33), ball(0.0034, 0, 0.0052, 0, 0x3d7a35, 2), ...Array.from({ length: 11 }, (_, i) => { const y = -0.35 + 1.2 * ((i * 0.37) % 1), r = Math.sqrt(1 - Math.min(0.95, y * y)), a = i * 2.4; return ball(0.00062, Math.cos(a) * r * 0.0034, 0.0052 + y * 0.0034, Math.sin(a) * r * 0.0034, 0xf0862a, 1); })]),
      rice: merge(Array.from({ length: 5 }, (_, i) => tint(new THREE.ConeGeometry(0.00042, 0.0044, 3).translate(0, 0.0022, 0).rotateZ(0.32).rotateY(i * 1.26), 0x86ad3c, 0.2))),
      sward: merge(Array.from({ length: 7 }, (_, i) => tint(new THREE.ConeGeometry(0.00042, 0.0036 + 0.0008 * (i % 3), 3).translate(0, 0.0018, 0).rotateZ(0.42).rotateY(i * 0.9).translate(Math.cos(i * 0.9) * 0.0007, 0, -Math.sin(i * 0.9) * 0.0007), 0x5fa03c, 0.3))),
      grass: merge(Array.from({ length: 4 }, (_, i) => tint(new THREE.ConeGeometry(0.0003, 0.0024, 3).translate(0, 0.0012, 0).rotateZ(0.4).rotateY(i * 1.6), 0x8e8b4a, 0.2))),
    };
    const spots = (z, gap, seed) => { const o = []; for (let a = XL + gap * 0.6; a < XR - gap * 0.4; a += gap) for (let b = ZB + gap * 0.6; b < ZF - gap * 0.4; b += gap) { const x = a + (rnd() - 0.5) * gap * seed, q = b + (rnd() - 0.5) * gap * seed, u = up(x, q); if (zoneAt(x, q) !== z || Math.abs(q - DAM) < 0.006 && u < 0.006 || Math.abs(x) > 0.197 || Math.abs(q) > 0.112) continue; if (z === 2 && Math.abs(q - 0.1) < 0.006 && u < 0.008) continue; if (z === 2 && u < (q < DAM ? 0.0062 : 0.0018)) continue; o.push([x, q]); } return o; };
    const plantM = () => { const uG = { value: 0 }, uD = { value: 0 }, uR = { value: 1 }, m = std(0xffffff, { vertexColors: true, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uG, uD, uR }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uG;').replace('#include <begin_vertex>', 'vec3 transformed = position * uG;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uD, uR;').replace('#include <color_fragment>', '#include <color_fragment>\nif (diffuseColor.r > 0.6 && diffuseColor.g < 0.4 && diffuseColor.b < 0.12) diffuseColor.rgb = mix(vec3(0.20, 0.36, 0.08), diffuseColor.rgb, uR); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.66, 0.30) * (0.55 + 1.2 * dot(diffuseColor.rgb, vec3(0.33))), uD);'); }; return { m, uG, uD, uR }; };
    const inst = (geo, list, k0, k1) => { const M = plantM(), im = new THREE.InstancedMesh(geo, M.m, Math.max(1, list.length)); im.count = list.length; list.forEach(([x, z], i) => { O.position.set(x, height(x, z) - 0.0003, z); O.rotation.set(0, rnd() * 6.28, 0); O.scale.setScalar(k0 + rnd() * (k1 - k0)); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.frustumCulled = false; im.castShadow = list.length < 700; im.visible = false; still(im); group.add(im); return { im, ...M }; };
    const PLANT = ZONES.map((_, z) => { const t = spots(z, 0.0098, 0.7), odd = (l, k) => l.filter((_, i) => (i % 3 === 0) === k); return { timber: [inst(G.pine, odd(t, false), 0.8, 1.15), inst(G.broad, odd(t, true), 0.85, 1.2)], bamboo: [inst(G.bamboo, spots(z, 0.0095, 0.6), 0.8, 1.15)], grass: [inst(G.sward, spots(z, 0.0056, 0.9), 0.8, 1.2)], fruit: [inst(G.fruit, spots(z, 0.0104, 0.15), 0.9, 1.1)], rice: [inst(G.rice, spots(z, 0.0056, 0.25), 0.85, 1.1)], wild: [inst(G.grass, spots(z, 0.0125, 1).filter(() => rnd() < 0.7), 0.7, 1.3)], pond: [] }; });
    const A = ZONES.map(() => Object.fromEntries([...KEYS, 'wild'].map((k) => [k, 0])));          // 每块地上每样东西长到几成

    // ---------- 塘 ----------
    const waterM = () => new THREE.ShaderMaterial({ uniforms: { t: U.uT, mud: { value: 0 }, a: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP; varying vec3 vV; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `uniform float t, mud, a; varying vec3 vP; varying vec3 vV; ${NOI} void main(){ float n = ns(vP.xz * 190.0 + vec2(t * 0.5, t * 0.3)) * 0.6 + ns(vP.xz * 420.0 - t * 0.6) * 0.4, f = pow(1.0 - clamp(vV.y, 0.0, 1.0), 2.0); vec3 col = mix(mix(vec3(0.09, 0.34, 0.42), vec3(0.62, 0.36, 0.20), mud), vec3(0.72, 0.86, 0.92), (0.12 + 0.35 * f + 0.16 * smoothstep(0.55, 0.8, n)) * (1.0 - 0.6 * mud)); gl_FragColor = vec4(col, a * 0.93);\n#include <colorspace_fragment>\n} ` });
    const DEEP = 0.0048, pond = (z0, z1, zd) => { const w = still(add(new THREE.PlaneGeometry(0.17, z1 - z0, 2, 2).rotateX(-Math.PI / 2).translate(mid((z0 + z1) / 2), 0, (z0 + z1) / 2), waterM())); w.renderOrder = 3; const N = 40, p = [], id = []; for (let i = 0; i <= N; i++) { const x = mid(zd) + (i / N - 0.5) * 0.112, y = floor(zd) + DEEP + 0.0018, b = height(x, zd) - 0.003; [[y, -0.0016], [y, 0.0016], [b, 0.0062], [b, -0.0058]].forEach(([yy, dz]) => p.push(x, Math.max(yy, b), zd + dz)); if (i) for (let k = 0; k < 4; k++) { const a = (i - 1) * 4 + k, a2 = (i - 1) * 4 + ((k + 1) % 4); id.push(a, a + 4, a2, a2, a + 4, a2 + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); const dam = still(add(g, std(0x8d8a55, { side: THREE.DoubleSide }))); dam.castShadow = true; return { w, dam, y: floor(zd), k: 0, lev: 1, hgt: 0 }; };
    const PD = { 3: pond(ZB + 0.0004, DAM, DAM), 4: pond(DAM + 0.006, 0.1, 0.1) };
    const basin = ZONES.slice(0, 3).map((_, z) => { const l = spots(z, 0.03, 0.4).filter((q, i, a) => i % Math.max(1, Math.round(a.length / 7)) === 0), g = new THREE.Group(); group.add(g); const wm = waterM(), ws = l.map(([x, q]) => { const y = height(x, q), rim = still(add(new THREE.LatheGeometry([[0.0064, -0.001], [0.0076, 0.0010], [0.0088, 0.0008], [0.0150, -0.0085]].map(([a, b]) => new THREE.Vector2(a, b)), 32), std(0xb0623c, { side: THREE.DoubleSide }), g)); rim.position.set(x, y + 0.0012, q); const bed = still(add(new THREE.CylinderGeometry(0.0074, 0.0074, 0.006, 28).translate(0, -0.0028, 0), std(0x7d432a), g)); bed.position.set(x, y + 0.0008, q); const w = still(add(new THREE.CircleGeometry(0.0072, 28).rotateX(-Math.PI / 2), wm, g)); w.position.set(x, y + 0.0016, q); w.renderOrder = 3; return w; }); return { g, wm, ws, k: 0 }; });
    const fishG = (() => { const s = new THREE.SphereGeometry(0.0019, 12, 8).scale(1.6, 0.8, 0.6), t = new THREE.ConeGeometry(0.0012, 0.0022, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.4).translate(-0.0036, 0, 0); return merge([tint(s, 0xe8edf0), tint(t, 0xb9c6cc)]); })(), fish = Array.from({ length: 5 }, (_, i) => { const f = still(add(fishG, std(0xffffff, { vertexColors: true, roughness: 0.4 }))); f.userData.o = i; return f; });

    // ---------- 雨、云、太阳 ----------
    const cloud = cloudBank({ x0: -0.19, x1: 0.19, y0: 0.142, y1: 0.18, z0: ZB - 0.01, z1: 0.05 }); group.add(cloud.mesh); cloud.mesh.traverse((o) => { o.userData.noFrame = true; });
    const NR = 700, rs = Array.from({ length: NR }, () => { const x = XL + 0.004 + rnd() * 0.392, z = ZB + 0.004 + rnd() * 0.2; return [x, z, rnd(), height(x, z)]; }), drops = still(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)), new THREE.LineBasicMaterial({ color: 0x5b7fa8, transparent: true, opacity: 0.55, depthWrite: false }))); drops.frustumCulled = false; drops.renderOrder = 8; drops.visible = false; drops.userData.noFrame = true; group.add(drops);

    // ---------- 可以拿来种的六样：摆在山前面 ----------
    const TZ = ZF + 0.034, TX = (i) => (i - 2.5) * 0.066 - (innerWidth <= 760 ? 0.02 : 0), plate = std(0xead9b8), tray = KEYS.map((k, i) => { const g = new THREE.Group(); g.position.set(TX(i), 0, TZ); group.add(g); const d = still(add(new THREE.CylinderGeometry(0.0205, 0.0215, 0.005, 40).translate(0, 0.0025, 0), plate, g)); d.receiveShadow = true; const top = new THREE.Group(); top.position.y = 0.005; g.add(top);
      const put = (geo, x, z, s) => { const m = plantM(); m.uG.value = 1; const o = still(add(geo, m.m, top)); o.position.set(x, 0, z); o.scale.setScalar(s); o.castShadow = true; };
      if (k === 'timber') { put(G.pine, -0.006, 0, 1.35); put(G.broad, 0.007, 0.003, 1.35); put(G.pine, 0.002, -0.008, 1.2); } else if (k === 'bamboo') { put(G.bamboo, -0.005, 0.002, 1.3); put(G.bamboo, 0.006, -0.003, 1.4); } else if (k === 'grass') { for (let a = 0; a < 24; a++) { const r = 0.0036 * Math.sqrt(a) * 0.85, th = a * 2.4; put(G.sward, Math.cos(th) * r, Math.sin(th) * r, 1.3); } } else if (k === 'fruit') { put(G.fruit, -0.007, 0.002, 1.6); put(G.fruit, 0.007, 0, 1.6); } else if (k === 'rice') { for (let a = 0; a < 19; a++) { const r = 0.0042 * Math.sqrt(a) * 0.85, th = a * 2.4; put(G.rice, Math.cos(th) * r, Math.sin(th) * r, 1.35); } } else { const m = waterM(); m.uniforms.a.value = 1; const w = still(add(new THREE.CircleGeometry(0.0165, 40).rotateX(-Math.PI / 2).translate(0, 0.0004, 0), m, top)); w.renderOrder = 3; const f = still(add(fishG, std(0xffffff, { vertexColors: true, roughness: 0.4 }), top)); f.position.set(0, 0.0032, 0.002); f.scale.setScalar(2); f.rotation.y = 0.5; }
      const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.032, 12).translate(0, 0.014, 0), new THREE.MeshBasicMaterial({ visible: false })); pk.userData.pick = true; pk.userData.noFrame = true; g.add(pk); const l = liveLabel(group, 0.0105 * BIG, { px: 58 }).set([[SHORT[k], INK, 700]]).show(true); l.position.set(TX(i), 0.002, TZ + 0.03); return { k, g, top, pk, l, x: TX(i) }; });

    // ---------- 字 ----------
    const lab = (paper = '#d9cfb8', k = 1) => { const l = liveLabel(group, 0.0118 * BIG * k, { px: 56, paper }); l.userData.noFrame = true; return l; }, nRes = ZONES.map(() => lab()), nTime = lab('#1f4f9e', 1.1), nHint = lab('#c2322a'), nZone = lab('#b8862f'), nMud = lab('#b3362a'), nPond = lab('#1f4f9e'), all = [...nRes, nTime, nHint, nZone, nMud, nPond, ...tray.map((t) => t.l)];
    const AT = [[-0.135, -0.02, 0.024], [-0.062, 0.03, 0.02], [-0.012, 0.085, 0.015], [0.052, -0.05, 0.016], [0.066, 0.06, 0.012]].map(([x, z, u]) => [x, height(x, z) + u, z]);
    const tScale = noteBadge(tag, '教学示意：山和塘是按课本那张图做的一座典型丘陵，不是千烟洲的真实地形；竖直方向夸大了；树和人家的大小、泥沙的多少、多到什么程度塘会淤浅，都是示意；荒草坡是稀稀拉拉、有冲沟的坡，和种密了的人工草地不一样。侧栏里的实测数来自同在泰和县的径流小区');

    // ---------- 学生看到什么、说什么 ----------
    const say = (k, t) => { if (S.said === k || !W) return; S.said = k; tell(W.ui, t); }, bookish = () => Q.score(S.plan) === 5;
    const advice = () => { const p = S.plan, r = (z) => Q.result(p, z);
      if (bookish()) return `五块地都留住了。上面的${p[0] === 'grass' && p[1] === 'grass' ? '草' : p[0] === 'grass' || p[1] === 'grass' ? '林和草' : '林'}护住土，中间的塘蓄住水，下面的${p[2] === 'fruit' ? '田和果树' : '田'}才有好收成。`;
      const bare = [0, 1].filter((z) => !['timber', 'bamboo', 'grass'].includes(p[z])); if (bare.length) return `雨季里，<b>${bare.map((z) => ZONES[z].name).join('和')}</b>的红土被冲了下来${Q.works(p) ? (Q.silted(p) ? '，把塘也淤浅了' : '，好在别处护住了，塘还没有淤') : ''}。坡这么陡，种什么能把土护住？`;
      if (!Q.works(p)) return '土护住了，可是伏秋旱一来，田里没有水。雨季明明下了那么多雨，<b>能存在哪里</b>？';
      const z = [4, 3, 2].find((i) => r(i).k !== 'good'); return z === undefined ? '再看看哪一块还不好。' : `<b>${ZONES[z].name}</b>：${r(z).why}。换一样试试。`; };
    const draw = () => { if (!W) return; const p = S.plan; W.rows.replaceChildren(...ZONES.map((o, z) => { const r = S.done ? Q.result(p, z) : null, u = p[z]; return h('div', { class: 'timeline-row', style: `display:flex;gap:8px;padding:5px 0;border-top:1px solid rgba(60,50,30,.12);font-size:14px;line-height:1.5` }, h('b', { style: 'flex:0 0 5em' }, o.name), h('span', {}, h('b', { style: `color:${r ? (r.k === 'good' ? GREEN : r.k === 'mid' ? '#6d6558' : RED) : INK}` }, USES[u].name), r ? `：${r.why}` : `：${o.say}`)); }));
      const now = Math.round(Q.percent(p)), bar = (t, v, col, txt) => h('div', { style: 'display:grid;grid-template-columns:5.2em 1fr 6.6em;gap:8px;align-items:center;font-size:13px;margin:3px 0' }, h('span', {}, t), h('span', { style: `height:10px;border-radius:5px;background:${col};width:${Math.max(1.5, Math.min(100, v))}%` }), h('span', { style: 'text-align:right' }, txt));
      W.mud.style.display = S.first ? '' : 'none'; if (S.first) W.mud.replaceChildren(h('div', { class: 'bar-title' }, '一年冲下来的泥沙（示意）'), bar('开头', 100 / 1.5, '#b5562f', '100'), ...(S.last !== null && Math.round(S.last) !== 100 ? [bar(S.done ? '这一次' : '上一次', S.last / 1.5, '#d08a4a', String(Math.round(S.last)))] : []), h('div', { class: 'bar-title', style: 'margin-top:8px' }, '泰和县实测：8° 的坡'), ...['bare', 'orchard', 'grass', 'forest'].map((k) => bar(Q.PLOT[k].name, Q.PLOT[k].t / 39.88, k === 'forest' ? '#3f8047' : '#b5562f', `${Math.round(Q.PLOT[k].t)} 吨`)), h('p', { class: 'note', style: 'margin:4px 0 0' }, '每平方千米一年流失的泥沙，2019—2020 年平均。'));
      W.act.btns[0].textContent = S.play ? '停一下' : S.year > 0 && !S.done ? '接着过' : S.done ? '再过一年' : '过一年'; };
    const back = () => { S.year = 0; S.play = false; S.done = false; };
    const place = (k, z) => { if (S.plan[z] === k) { S.said = ''; say('same' + k + z, `${ZONES[z].name}现在种的就是${SHORT[k]}。按<b>过一年</b>，看它怎么样。`); return; } S.plan[z] = k; back(); sfx.ding(k === 'pond' ? 420 : 560, { gain: 0.05, decay: 0.4 }); S.said = ''; say('put' + z + k, `${ZONES[z].name}：${k === 'pond' ? '挖了塘' : `种上了${SHORT[k]}`}。${S.plan.includes('wild') ? '接着安排别的地方，也可以直接按<b>过一年</b>。' : '五块地都安排了，按<b>过一年</b>，看看结果。'}`); draw(); };
    const finish = () => { S.play = false; S.done = true; S.year = 1; S.runs++; S.last = Q.percent(S.plan); S.first ??= 1; S.said = ''; const n = Q.score(S.plan); S.best = Math.max(S.best, n); if (S.plan.join() === Q.START.join()) say('end0', '春夏的雨把山上的红土冲了下来；雨停了，水也流光了，伏秋旱时稻子没有水浇。<b>把下面这几样拖到山上去</b>，你来重新安排。'); else say('end' + S.runs, advice()); if (n === 5) { sfx.ding(780, { gain: 0.06, decay: 0.9 }); W?.ui.unlock(); } draw(); };
    const go = () => { if (S.play) S.play = false; else { if (S.done) { S.year = 0; S.done = false; } S.play = true; S.pick = null; S.said = ''; say('go', '三月到六月，雨一场接一场。看雨水往哪里流、带走了什么。'); } draw(); };
    const reset = () => { Object.assign(S, fresh(), { said: '', drag: null, over: -1 }); W?.ui.relock?.(); S.said = ''; say('start', START_TXT); draw(); };

    // ---------- 每一帧 ----------
    const layout = (dt) => {
      const e = (v, to, r = 3) => v + (to - v) * (dt >= 1 ? 1 : Math.min(1, dt * r)), t = S.year, rain = S.play || t > 0 ? sm(0.03, 0.09, t) * (1 - sm(0.42, 0.48, t)) : 0, dry = t > 0 ? sm(0.5, 0.72, t) * (S.done ? 1 : 1) : 0, wet = Q.watered(S.plan), pct = Q.percent(S.plan) / 100;
      U.uT.value = S.clock; U.uRun.value = e(U.uRun.value, rain); U.uWet.value = e(U.uWet.value, rain, 2); U.uDry.value = e(U.uDry.value, dry * 0.9, 2); S.silt = e(S.silt, sm(0.1, 0.45, t) * clamp(pct, 0, 1.2) * 0.8, 2); U.uSilt.value = S.silt; U.uIrr.value = e(U.uIrr.value, wet ? sm(0.5, 0.58, t) * (1 - sm(0.84, 0.9, t)) : 0, 4);
      ZONES.forEach((_, z) => { const u = S.plan[z], a = A[z]; for (const k in a) { a[k] = dt >= 1 ? (k === u ? 1 : 0) : clamp(a[k] + (k === u ? dt / 1.3 : -dt / 0.35), 0, 1); } const r = Q.result(S.plan, z).k, sick = r === 'dry' || r === 'wash' ? 1 : r === 'drown' ? 0.6 : 0;
        for (const k in PLANT[z]) for (const m of PLANT[z][k]) { const g = a[k] * a[k] * (3 - 2 * a[k]); m.im.visible = g > 0.01; m.uG.value = g * (k === 'wild' ? 1 : 1 - 0.28 * sick * dry); m.uR.value = S.done ? 1 : sm(0.68, 0.9, t); m.uD.value = k === 'rice' ? Math.max(sick * dry, sm(0.86, 0.97, t) * 0.65) : k === 'wild' ? 0.5 * dry : sick * dry * 0.85; }
        U.uCover.value[z] = Math.max(a.timber, a.bamboo, a.grass) * 0.92; U.uCrop.value[z] = a.fruit; U.uPaddy.value[z] = a.rice; U.uMud.value[z] = z < 3 ? clamp(Q.COVER[u === 'pond' ? 'wild' : u] * (u === 'fruit' ? 0.8 : 1), 0, 1) : 0; U.uSel.value[z] = e(U.uSel.value[z], S.over === z ? 1 : 0, 12); });
      for (const z of [3, 4]) { const P = PD[z], a = A[z].pond, mud = clamp(pct * 1.1, 0, 1), full = t > 0 ? 0.35 + 0.65 * sm(0.05, 0.42, t) : 0.6, use = 1 - dry * (z === 3 && Q.silted(S.plan) ? 0.6 : 0.4); P.k = a; P.w.visible = P.dam.visible = a > 0.01; P.lev = e(P.lev, full * use, 3); P.w.position.y = P.hgt = P.y + DEEP * P.lev * a; P.w.material.uniforms.a.value = sm(0.3, 1, a); P.w.material.uniforms.mud.value = e(P.w.material.uniforms.mud.value, mud * (0.25 + 0.6 * sm(0.05, 0.3, t)), 2); P.dam.position.y = -(1 - a) * 0.009; }
      basin.forEach((b, z) => { const a = A[z].pond; b.g.visible = a > 0.01; if (!b.g.visible) return; const lev = (t > 0 ? 0.35 + 0.65 * rain : 0.5) * (1 - dry); b.k = e(b.k, lev, 3); b.wm.uniforms.a.value = a; b.wm.uniforms.mud.value = 0.6; b.g.children.forEach((o) => o.scale.setScalar(Math.max(0.001, a))); b.ws.forEach((w) => w.scale.setScalar(Math.max(0.001, a * b.k))); });
      { const z = PD[3].k > 0.5 ? 3 : PD[4].k > 0.5 ? 4 : 0, P = PD[z], live = z ? sm(0.6, 1, P.k) * (z === 3 && Q.silted(S.plan) && dry > 0.4 ? 0 : 1) : 0, z0 = z === 3 ? -0.032 : 0.055; fish.forEach((f, i) => { f.visible = live > 0.02; if (!f.visible) return; const a = S.clock * (0.5 + i * 0.06) + i * 1.3, r = 0.35 + 0.16 * i, x = mid(z0) + Math.cos(a) * 0.026 * r, q = z0 + Math.sin(a) * 0.016 * r, j = (S.clock * 0.22 + i * 0.2) % 1, up1 = j < 0.16 ? Math.sin((j / 0.16) * Math.PI) : 0; f.position.set(x, P.hgt - 0.0002 + up1 * 0.0085, q); f.rotation.set(0, -a - Math.PI / 2, 0); f.rotateZ(up1 ? Math.cos((j / 0.16) * Math.PI) * 0.8 : 0); f.scale.setScalar(live * 1.1); }); }
      cloud.uni.cover.value = e(cloud.uni.cover.value, rain > 0.02 ? 1 : 0, 2); cloud.mesh.visible = cloud.uni.cover.value > 0.02; cloud.uni.t.value = S.clock; cloud.uni.wet.value = 0.7; const rk = cloud.uni.cover.value * rain; drops.visible = rk > 0.02; if (drops.visible) { const q = drops.geometry.attributes.position.array; rs.forEach(([x, z, p, y0], i) => { if (i / NR > rk) { q.set([0, -1, 0, 0, -1, 0], i * 6); return; } const y = 0.14 - ((p + S.clock * 1.5) % 1) * (0.14 - y0); q.set([x, y, z, x + 0.001, Math.min(0.14, y + 0.009), z], i * 6); }); drops.geometry.attributes.position.needsUpdate = true; }
      PH ? tScale.loc(group, XL + 0.03, 0.105, ZB) : tScale.loc(group, XL + 0.004, 0.002, ZF + 0.012);
      // 台子上的六样
      const calm = !S.play; tray.forEach((o, i) => { const on = S.pick === o.k || S.drag?.k === o.k; o.top.position.y = e(o.top.position.y, 0.005 + (S.drag?.moved && S.drag.k === o.k ? 0 : on ? 0.006 : 0), 10); o.top.visible = !(S.drag?.moved && S.drag.k === o.k); o.l.set([[SHORT[o.k], on ? RED : INK, 700]]); void i; }); held.visible = !!S.drag?.moved; if (held.visible) held.position.copy(S.ghost);
      // 字
      const mon = clamp(Math.floor(3 + t * 9), 3, 11); nTime.set([[t < 0.48 ? `${mon} 月 · 雨季` : t < 0.86 ? `${mon} 月 · 伏秋旱` : `${mon} 月 · 秋收`, t < 0.48 ? BLUE : EARTH, 800]]).show(S.play || (t > 0 && !S.done)); nTime.position.set(0.12, 0.126, 0);
      { const bad = [0, 1, 2].filter((z) => (z < 2 || S.plan[2] === 'wild' || S.plan[2] === 'rice' || S.plan[2] === 'pond') && Q.COVER[S.plan[z] === 'pond' ? 'wild' : S.plan[z]] > 0.3), all2 = pct > 0.45 || bad.length > 1; nMud.set([[all2 ? '红土跟着水往下走' : bad.length ? `${ZONES[bad[0]].name}还在流土` : '草木护住了土，流下来的水清多了', all2 || bad.length ? RED : GREEN, 800]]); } nMud.show(rain > 0.6 && t > 0.14 && t < 0.42); nMud.position.set(-0.075, 0.1, 0.02);
      const wt = t > 0.55 && t < 0.86; nPond.set([[wet ? (S.plan[3] !== 'pond' ? '水存住了，可是占了种粮的地' : S.plan[4] === 'rice' && S.plan[2] === 'fruit' ? '塘水放下去浇田，提上去浇果树' : S.plan[4] === 'rice' ? '塘里的水，放下去浇田' : S.plan[2] === 'fruit' ? '塘里的水，提上去浇果树' : '雨季的水存在塘里') : Q.works(S.plan) ? '塘淤浅了，水不够用' : '雨季的水都流走了', wet ? BLUE : EARTH, 800]]).show(wt); nPond.position.set(0.05, 0.062, -0.06);
      nRes.forEach((l, z) => { const u = S.plan[z], r = Q.result(S.plan, z).k; const [tx, col] = r === 'good' ? [GOOD[u], GREEN] : TAG[r]; if (S.done) l.set([[tx, col, 800]]); l.show(S.done && !S.drag && !S.pick); l.position.set(...AT[z]); });
      nZone.set([[S.over >= 0 ? `${ZONES[S.over].name}：${ZONES[S.over].say}` : '', INK, 700]]).show(S.over >= 0); if (S.over >= 0) nZone.position.set(AT[S.over][0] * 0.8, 0.112, 0);
      nHint.set([[S.pick ? '点山上的一块地，种上去' : '拖到山上去', RED, 800]]).show(calm && S.runs > 0 && !S.drag && (S.pick || S.plan.join() === Q.START.join())); nHint.position.set(0, 0.034, TZ);
    };

    // ---------- 手 ----------
    const held = new THREE.Group(); held.visible = false; held.traverse((o) => { o.userData.noFrame = true; }); group.add(held); const heldM = {}; tray.forEach((o) => { const g = o.top.clone(true); g.position.set(0, 0, 0); g.visible = true; g.scale.setScalar(0.8); g.traverse((q) => { q.raycast = () => {}; q.userData = { noFrame: true }; }); held.add(g); heldM[o.k] = g; });
    const cv = () => document.getElementById('c'), cur = (s) => { const q = cv(); if (q) q.style.cursor = s; }, pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const token = (rc) => { const l = rc.intersectObjects(tray.map((o) => o.pk), false); return l.length ? tray.find((o) => o.pk === l[0].object).k : null; }, where = (rc) => { const l = rc.intersectObject(ground, false); if (!l.length) return null; const p = group.worldToLocal(l[0].point.clone()); return { p, z: zoneAt(p.x, p.z) }; };
    const pointer = {
      down(rc) { const k = token(rc); if (S.play && !k) return false; if (k) { if (S.play) { S.play = false; draw(); } S.drag = { k, moved: false, x: rc.ray.direction.clone() }; for (const q in heldM) heldM[q].visible = q === k; cur('grabbing'); return true; } if (S.pick) { const w = where(rc); if (w) { S.drag = { k: S.pick, tap: w.z }; S.over = w.z; return true; } } return false; },
      move(rc) { const D = S.drag; if (!D) { const k = token(rc), w = S.pick && where(rc); S.over = w ? w.z : -1; cur(k ? 'grab' : w ? 'pointer' : ''); return false; } if (D.tap !== undefined) return true; if (!D.moved && D.x.distanceTo(rc.ray.direction) < 0.012) return true; D.moved = true; S.pick = null; const w = where(rc); S.over = w ? w.z : -1; if (w) S.ghost.copy(w.p).add(v3.set(0, 0.004, 0)); else { pl.constant = -group.getWorldPosition(new THREE.Vector3()).y - 0.02 * group.getWorldScale(new THREE.Vector3()).y; const q = rc.ray.intersectPlane(pl, new THREE.Vector3()); if (q) S.ghost.copy(group.worldToLocal(q)); } return true; },
      up() { const D = S.drag; if (!D) return false; const z = S.over; S.drag = null; S.over = -1; cur(''); if (D.tap !== undefined) { S.pick = null; place(D.k, D.tap); } else if (!D.moved) { S.pick = S.pick === D.k ? null : D.k; if (S.pick) { S.said = ''; say('pick' + D.k, `拿起了${SHORT[D.k]}。点山上的一块地，种上去；也可以直接拖过去。`); } else { S.said = ''; say('put', `把${SHORT[D.k]}放下了。再点一样拿起来，或者直接拖到山上去。`); } } else if (z >= 0) place(D.k, z); else { S.said = ''; say('miss', '拖到山上，哪一块亮起来，就种在哪一块。'); } return true; },
    };
    layout(1); group.traverse((o) => { for (const m of [].concat(o.material || [])) m.fog = false; });          // 竖屏手机镜头退得远，舞台的雾会把模型罩白

    return {
      debug: { S, Q, U, place, finish, go, tray, AT, qa: [
        { name: '先过一年', run: () => W.act.btns[0].click(), wait: 4 }, { name: '伏秋旱', run: () => { S.year = 0.62; }, wait: 1.6 }, { name: '过完', run: () => { S.year = 0.98; }, wait: 2 },
        { name: '核对：开头的山留不住', run: () => { if (!S.done || S.best !== 0) throw new Error(JSON.stringify([S.done, S.best])); } },
        { name: '山顶种稻、洼地挖塘', run: () => { place('rice', 0); place('fruit', 1); place('pond', 3); }, wait: 2 }, { name: '过一年：雨季', run: () => { go(); S.year = 0.2; }, wait: 2 }, { name: '过完', run: () => { S.year = 0.98; }, wait: 2.5 },
        { name: '核对：塘淤了', run: () => { if (!Q.silted(S.plan) || Q.result(S.plan, 4).k !== 'dry') throw new Error('塘应该淤浅'); } },
        { name: '坡上挖塘', run: () => place('pond', 1), wait: 2 },
        { name: '照课本布局', run: () => Q.BOOK.forEach((u, z) => place(u, z)), wait: 2.5 }, { name: '过一年：雨季', run: () => { go(); S.year = 0.2; }, wait: 2 }, { name: '伏秋旱', run: () => { S.year = 0.62; }, wait: 1.6 }, { name: '过完', run: () => { S.year = 0.98; }, wait: 2.5 },
        { name: '核对：五块都好', run: () => { if (S.best !== 5) throw new Error(String(S.best)); } },
        { name: '重来', run: reset, wait: 1.5 }, { name: '核对：全部还原', run: () => { if (S.runs || S.plan.join() !== Q.START.join() || S.first) throw new Error('没有还原'); } },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.31, h: 0.13 },
      view: { elev: 30, azim: PH ? 8 : 18, lookY: 0.4, frameMargin: PH ? 1.1 : 1.0 },
      pointer,
      save: () => ({ plan: [...S.plan], runs: S.runs, first: S.first, last: S.last, best: S.best, done: S.done, year: S.year }),
      restore: (o) => { Object.assign(S, o, { plan: [...o.plan], year: o.done ? 1 : o.year || 0, play: false, drag: null, pick: null, said: '' }); layout(1); say('back', o.done ? advice() : S.year > 0 ? '这一年才过了一半，按<b>接着过</b>。' : '接着刚才的安排。'); draw(); if (S.best === 5) W?.ui.unlock(); },
      mount(ui) {
        const act = buttons([{ text: '过一年', onClick: go }, { text: '重来', ghost: true, onClick: reset }]), rows = h('div'), mud = h('div', { style: 'margin-top:10px' });
        ui.controls.append(act.el, h('div', { class: 'bar-title' }, '这座山，从上到下'), rows, mud); W = { ui, act, rows, mud }; draw(); layout(0); ui.status(START_TXT);
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; cloud.pace?.(dt); if (S.play) { S.year = Math.min(1, S.year + d / 11); if (S.year > 0.5) say('dry', '七月以后雨少了，太阳一天天晒。看哪里还有水。'); if (S.year >= 1) finish(); } layout(d); all.forEach((l) => l.tick(d)); },
      dispose() { all.forEach((l) => l.material.map?.dispose()); },
    };
  },
};
