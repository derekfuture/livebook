// 高中地理 必修第一册 第六章第一节 气象灾害 · 寒潮（课本第 104–105 页，图 6.7、图 6.8、图 6.9）。
//
// 一个问题：气温一天降了 10 ℃，算不算寒潮？
// 一长条从北到南的大地，从正中切开：左边是蒙古、西伯利亚一带的雪原，右边一直到南方。过程按先后演：
//   1. 攒：雪地不停往外散热，冷空气越来越冷、越来越重，下沉、堆厚（课本只说发源地，怎么攒的是补充）；
//   2. 冲：放它南下，冷锋扫过三座城——大风、下雪、温度计一截截掉下去；草场被雪埋、输电塔倒、菜地受冻（图 6.8）；
//   3. 判：用课本的两条标准看每座城：24 小时降 8 ℃ 以上，最低气温到 4 ℃ 以下，缺一条都不算；
//   4. 换：少攒几天、多攒几天再放，看能冲到哪、算不算。
// 教学示意：高度夸大了很多，城是虚构的，数值见 kit/coldwave.js。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import strataJpg from './data/tex/strata-side.jpg';
import { seg, slider, buttons } from './kit/ui.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { liveLabel } from './kit/livelabel.js';
import { coldAir } from './kit/coldair.js';
import * as T from './kit/coldwave.js';
import { h } from '../ui/Panel.js';

const BIG = innerWidth <= 760 ? 1.3 : 1, XL = -0.2, XR = 0.2, ZB = -0.085, ZF = 0.05, { CITY, sm, END } = T, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rnd = (() => { let s = 41; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const F = '"PingFang SC", "Songti SC", sans-serif', COL = { n: '#2f5fb0', m: '#8a5a9c', s: '#c0562a' }, INK = '#24304a';
const ASK = ['先猜一下（可以不猜）：有座城一天之内降了 10 ℃，这算寒潮吗？', ['算', '不算', '还要看降到多少度']];
const START_TXT = '左边是蒙古、西伯利亚一带的雪原，右边一直到我国南方。拖下面的<b>攒几天</b>，看冷空气怎么越堆越厚；再按<b>放它南下</b>。';
const landY = (x, z) => T.ground(x) + 0.0022 * (1 - sm(-0.13, -0.09, x)) * (Math.sin(x * 130 + z * 60) + Math.sin(z * 95 - x * 40)) * sm(ZF, ZF - 0.03, z) + 0.0006 * Math.sin(x * 70) * Math.sin(z * 60);

export default {
  id: 'coldwave',
  fig: '图6.9',
  title: '寒潮',
  flow: 'explore',
  ask: '天气预报说：明天气温要降 10 ℃。这算不算寒潮？',
  need: '让冷空气攒几天，放它南下，看三座城的温度计；再换个天数放一次，看哪座城算寒潮、哪座不算',
  conclusion: {
    page: 108,
    quote: '寒潮是因强冷空气迅速入侵造成某地大范围的剧烈降温，气温24小时内下降8℃及以上，且使得该地日最低气温下降到4℃及以下，并伴有大风、雨雪、冻害等现象的天气过程。寒潮主要发生在北半球中高纬度地区的深秋到初春时节，势力强大的寒潮甚至可影响到低纬度地区。寒潮带来的剧烈降温往往使农作物遭受冻害，造成农业损失；伴随的大风、大雪、冻雨会造成畜牧业损失，阻断交通，破坏通信设施和输电线路等。在我国，寒潮是冬半年主要的气象灾害。影响我国的寒潮主要发源于蒙古、西伯利亚地区。势力强大的寒潮，会自北向南影响我国大部分地区。',
    why: '只说降了 10 ℃，还不能断定。寒潮有两条标准：降得够快（24 小时降 8 ℃ 及以上），也降得够低（最低气温到 4 ℃ 及以下），缺一条都不算。同一股冷空气，北边的城两条都够，是寒潮；南边的城原来很暖，也许降了 10 ℃，最低还有五六度，就不算。<br>冷空气从哪里来，课本没有细讲，这里补充：冬天的蒙古、西伯利亚白天短、太阳低，雪又把阳光反射回去，地面不停散热，空气越来越冷、越来越重，下沉堆积，地面气压升高。攒到一定程度，遇上合适的高空气流，就一下子往南冲出来。攒得越久，冲得越远。它贴着地面走，像一把楔子插到暖空气底下，暖空气被抬起来成云下雪，这条分界就是冷锋。<br>课本的图上，寒潮进入我国有好几条路，有从西边、西北边来的，也有从北边来的；这张活页只画了从北往南这一个方向。',
    src: '课本第 104–105 页 · 第六章 第一节 气象灾害',
  },

  create({ tag }) {
    const group = new THREE.Group(), fresh = () => ({ D: 1, t: 0, out: false, play: false, tries: {}, guess: null, used: false });
    const S = { ...fresh(), clock: 0, drag: false, heap: 1, fall: 0, said: '', back: null };
    let W = null;
    const lit = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.16, roughness: 0.9, ...o });
    const add = (geo, m, x = 0, y = 0, z = 0, p = group) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };

    // ---- 大地：雪原 → 枯黄的草原 → 冬小麦 → 南方的绿。冷锋扫过、冻住的地方盖上雪 ----
    const snow = { xf: { value: -0.095 }, k: { value: 0 }, lim: { value: 0.09 } };
    const snowy = (m, up = 0.35) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uF: snow.xf, uK: snow.k, uL: snow.lim }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW2; varying float vU;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ mat4 im = mat4(1.0);\n#ifdef USE_INSTANCING\nim = instanceMatrix;\n#endif\nvW2 = (im * vec4(position, 1.0)).xyz; vU = normalize(mat3(im) * normal).y; }`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW2; varying float vU; uniform float uF, uK, uL;').replace('#include <color_fragment>', `#include <color_fragment>\n{ float w = 0.006 * sin(vW2.z * 90.0) + 0.004 * sin(vW2.x * 210.0 + vW2.z * 160.0), s = max(1.0 - smoothstep(-0.112, -0.082, vW2.x + w), uK * (1.0 - smoothstep(-0.05, -0.015, vW2.x - uF + w)) * (1.0 - smoothstep(-0.03, 0.02, vW2.x - uL + w))); s *= smoothstep(${up.toFixed(2)} - 0.2, ${up.toFixed(2)} + 0.2, vU); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.98), s * 0.92); }`); }; return m; };
    {
      const NX = 150, NZ = 50, geo = new THREE.PlaneGeometry(XR - XL, ZF - ZB, NX, NZ).rotateX(-Math.PI / 2).translate(0, 0, (ZF + ZB) / 2), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), c2 = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = (Math.floor(x * 70) + Math.floor(z * 60)) & 1; p.setY(i, landY(x, z)); c.set(0xb9a26a).lerp(c2.set(f ? 0x9bb35c : 0xa9a565), sm(-0.02, 0.02, x)).lerp(c2.set(f ? 0x5f9a4c : 0x79ad52), sm(0.085, 0.12, x)).offsetHSL(0, 0, (rnd() - 0.5) * 0.025); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); add(geo, snowy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
      const wall = (pts) => { const pos = [], uv = [], ix = []; pts.forEach(([x, z], i) => { pos.push(x, landY(x, z), z, x, 0, z); uv.push(i / 18, landY(x, z) / 0.045, i / 18, 0); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); w.setIndex(ix); w.computeVertexNormals(); return w; };
      const tex = new THREE.TextureLoader().load(strataJpg); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; const side = lit(0xc4b293, { map: tex, side: THREE.DoubleSide }), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), X = (u) => XL + (XR - XL) * u, Z = (u) => ZB + (ZF - ZB) * u;
      for (const g of [wall(line(NX, (u) => [X(u), ZF])), wall(line(NZ, (u) => [XL, Z(u)])), wall(line(NX, (u) => [X(1 - u), ZB])), wall(line(NZ, (u) => [XR, Z(1 - u)]))]) add(g, side);
    }
    // 树：北边针叶林，中间落叶的行道树，南边常绿
    const O = new THREE.Object3D(), forest = (n, x0, x1, geo, col, trunk, keep = () => true) => { const s = []; let q = 0; while (s.length < n && q++ < 4000) { const x = x0 + rnd() * (x1 - x0), z = ZB + 0.005 + rnd() * (ZF - ZB - 0.012); if (keep(x, z)) s.push([x, z, 0.7 + rnd() * 0.6]); } for (const [g, m] of [[geo, snowy(lit(col), 0.25)], [trunk, lit(0x6d5540)]]) { const im = new THREE.InstancedMesh(g, m, s.length); im.frustumCulled = false; im.raycast = () => {}; s.forEach(([x, z, k], i) => { O.position.set(x, landY(x, z) - 0.0003, z); O.rotation.set(0, i, 0); O.scale.setScalar(k); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); group.add(im); } };
    const fir = mergeGeometries([0, 1, 2].map((i) => new THREE.ConeGeometry(0.0031 - i * 0.0007, 0.0052, 8).translate(0, 0.0045 + i * 0.0026, 0))), round = new THREE.IcosahedronGeometry(0.0034, 1).scale(1, 1.1, 1).translate(0, 0.0072, 0), pole = new THREE.CylinderGeometry(0.0004, 0.0006, 0.005, 6).translate(0, 0.0025, 0);
    const free = (x, z) => z < -0.03 && CITY.every((c) => Math.abs(x - c.at) > 0.03 || z < -0.068);
    forest(70, XL + 0.006, -0.1, fir, 0x3f6b52, pole, (x, z) => z < 0.02); forest(22, 0.095, XR - 0.006, round, 0x3f8a46, pole, free); forest(14, 0.0, 0.09, round, 0x9a8f5e, pole, free);

    // ---- 三座城 ----
    const city = {}; for (const c of CITY) { const g = new THREE.Group(); g.position.set(c.at, landY(c.at, -0.01), -0.01); group.add(g); city[c.key] = { ...c, g }; }
    const house = (g, x, z, w, hh, wallC, roofC, ry = 0) => { const b = add(new THREE.BoxGeometry(w, hh, w * 0.8), lit(wallC), x, hh / 2, z, g), r = add(mergeGeometries([new THREE.CylinderGeometry(w * 0.5, w * 0.5, w * 0.94, 3, 1).toNonIndexed().rotateZ(Math.PI / 2).rotateX(Math.PI / 2 * 3).scale(1, 0.62, 1)]), snowy(lit(roofC, { flatShading: true }), 0.1), x, hh + w * 0.13, z, g); r.rotation.y = b.rotation.y = ry; };
    { const g = city.n.g; for (const [x, z, k] of [[-0.012, -0.012, 1], [0.004, -0.02, 0.85], [0.018, -0.01, 0.95]]) { add(new THREE.CylinderGeometry(0.0062 * k, 0.0064 * k, 0.0052 * k, 24), lit(0xf2ede2), x, 0.0026 * k, z, g); add(new THREE.CylinderGeometry(0.0064 * k, 0.0066 * k, 0.0007, 24), lit(0xb9583e), x, 0.0049 * k, z, g); add(new THREE.ConeGeometry(0.0067 * k, 0.0032 * k, 24), snowy(lit(0xe6dcc6), 0.2), x, 0.0068 * k, z, g); } }          // 草原上的蒙古包
    const sheepG = mergeGeometries([new THREE.SphereGeometry(0.0021, 10, 8).scale(1.35, 1, 0.9).translate(0, 0.0032, 0), ...[-0.0014, 0.0014].flatMap((x) => [-0.0008, 0.0008].map((z) => new THREE.CylinderGeometry(0.0003, 0.0003, 0.002, 5).translate(x, 0.001, z)))]), headG = new THREE.SphereGeometry(0.0011, 8, 6).scale(1.3, 1, 0.9).translate(0.0034, 0.0038, 0), flock = Array.from({ length: 11 }, (_, i) => ({ x: -0.022 + rnd() * 0.046, z: 0.008 + rnd() * 0.026, a: rnd() * 6, tx: -0.004 + (i % 4) * 0.0055, tz: 0.004 + Math.floor(i / 4) * 0.005 }));
    const sheep = new THREE.InstancedMesh(sheepG, lit(0xf4f0e6), flock.length), heads = new THREE.InstancedMesh(headG, lit(0x4a4038), flock.length); for (const m of [sheep, heads]) { m.frustumCulled = false; m.raycast = () => {}; city.n.g.add(m); }
    const placeSheep = (k) => { flock.forEach((f, i) => { O.position.set(f.x + (f.tx - f.x) * k, 0, f.z + (f.tz - f.z) * k); O.position.y = landY(city.n.at + O.position.x, city.n.g.position.z + O.position.z) - city.n.g.position.y - 0.0012 * k; O.rotation.set(0, f.a, 0); O.scale.setScalar(1); O.updateMatrix(); sheep.setMatrixAt(i, O.matrix); heads.setMatrixAt(i, O.matrix); }); sheep.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; };          // 大雪来了，羊挤在一起，草被埋住
    // 中间的城：楼房、麦田边的大棚，后面一排输电塔
    { const g = city.m.g; for (const [x, z, w, hh, c] of [[-0.016, -0.01, 0.009, 0.014, 0xd8c7ae], [-0.004, -0.016, 0.009, 0.019, 0xc3cbd4], [0.008, -0.01, 0.009, 0.012, 0xd9b9a0]]) { add(new THREE.BoxGeometry(w, hh, w), lit(c), x, hh / 2, z, g); add(new THREE.BoxGeometry(w * 1.04, 0.0008, w * 1.04), snowy(lit(0x9b8f82), 0.2), x, hh, z, g); for (let y = 0.003; y < hh - 0.002; y += 0.0032) for (const q of [-0.28, 0.02, 0.3]) add(new THREE.BoxGeometry(w * 0.18, 0.0015, 0.0002), lit(0x5f7d99), x + q * w, y, z + w / 2 + 0.0001, g); } 
      const arch = new THREE.CylinderGeometry(0.0042, 0.0042, 0.017, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2); for (const z of [0.012, 0.023]) add(arch, new THREE.MeshStandardMaterial({ color: 0xe9f1f2, roughness: 0.3, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), -0.008, 0.0002, z, g); }
    const steel = lit(0x6d7780, { roughness: 0.5 }), ice = new THREE.MeshStandardMaterial({ color: 0xf2f8ff, emissive: 0xbcd4ea, emissiveIntensity: 0.35, roughness: 0.15 });
    const strut = (a, b, r) => { const d = b.clone().sub(a), m = new THREE.CylinderGeometry(r, r, d.length(), 5); m.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return m.translate(...a.clone().add(b).multiplyScalar(0.5)); }, P3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const towerG = (r) => { const g = [], Hh = 0.032, wd = (y) => 0.0052 * (1 - y / Hh) + 0.0009; for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.push(strut(P3(sx * wd(0), 0, sz * wd(0)), P3(sx * wd(Hh), Hh, sz * wd(Hh)), r)); for (let i = 0; i < 5; i++) { const y = i * 0.006, y2 = y + 0.006, a = wd(y), b = wd(y2); for (const s of [-1, 1]) { g.push(strut(P3(-a, y, s * a), P3(b, y2, s * b), r * 0.7), strut(P3(a, y, s * a), P3(-b, y2, s * b), r * 0.7), strut(P3(s * a, y, -a), P3(s * b, y2, b), r * 0.7)); } } for (const y of [0.022, 0.0275]) g.push(strut(P3(0, y, -0.0082), P3(0, y, 0.0082), r * 1.2)); return mergeGeometries(g); };
    const T1 = towerG(0.0003), T2 = towerG(0.00056), towers = [0.012, 0.058, 0.104].map((x, i) => { const g = new THREE.Group(); g.position.set(x, landY(x, -0.055) - 0.0002, -0.055); group.add(g); const a = add(T1, steel, 0, 0, 0, g), b = add(T2, ice, 0, 0, 0, g); a.raycast = b.raycast = () => {}; return { g, a, b, x, mid: i === 1 }; });
    const wires = [], wire = (i, y, z, r) => { const A = towers[i], B = towers[i + 1], f = (u, sag) => P3(A.x + (B.x - A.x) * u, A.g.position.y + (B.g.position.y - A.g.position.y) * u + y - sag * 4 * u * (1 - u), -0.055 + z); return [0.004, 0.0085].map((sag, q) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => f(k / 8, sag))), 20, q ? r * 2.4 : r, 5), q ? ice : steel)); };
    for (const i of [0, 1]) for (const y of [0.022, 0.0275]) for (const z of [-0.0078, 0.0078]) { const w = wire(i, y, z, 0.00022); w.forEach((m) => { m.raycast = () => {}; m.userData.noFrame = true; }); wires.push(w); }
    // 南边的城：白墙的房子，一垄垄的菜
    { const g = city.s.g; for (const [x, z, w, hh] of [[-0.012, -0.01, 0.011, 0.008], [0.004, -0.016, 0.01, 0.007], [0.017, -0.008, 0.01, 0.0075]]) house(g, x, z, w, hh, 0xf6f3ea, 0x59636d); }
    const veg = [], vegM = new THREE.MeshStandardMaterial({ color: 0x4fa03f, emissive: 0x4fa03f, emissiveIntensity: 0.16, roughness: 0.9 }), vegIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0019, 0).scale(1.15, 0.8, 1.15).translate(0, 0.0013, 0), vegM, 60); for (let i = 0; i < 60; i++) { const x = city.s.at - 0.03 + (i % 10) * 0.0058, z = 0.006 + Math.floor(i / 10) * 0.0055; veg.push([x, z]); O.position.set(x, landY(x, z), z); O.rotation.set(0, i, 0); O.scale.setScalar(0.9 + rnd() * 0.3); O.updateMatrix(); vegIM.setMatrixAt(i, O.matrix); } vegIM.frustumCulled = false; vegIM.raycast = () => {}; group.add(vegIM);
    const vegN = vegIM.clone(); vegN.material = vegM.clone(); vegN.count = 25; for (let i = 0; i < 25; i++) { const x = city.m.at + 0.009 + (i % 5) * 0.0056, z = 0.007 + Math.floor(i / 5) * 0.0055; O.position.set(x, landY(x, z), z); O.rotation.set(0, i, 0); O.scale.setScalar(1); O.updateMatrix(); vegN.setMatrixAt(i, O.matrix); } vegN.raycast = () => {}; group.add(vegN);          // 中间的城：大棚旁边一块露天的菜地
    const vegA = new THREE.Color(0x4fa03f), vegB = new THREE.Color(0x8a7a45);

    // ---- 温度计：每座城一支，绿线是 4 ℃ ----
    const TH = 0.05, T0 = -25, T1c = 28, ty = (v) => 0.006 + ((clamp(v, T0, T1c) - T0) / (T1c - T0)) * (TH - 0.01), glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, roughness: 0.25 });
    const meters = CITY.map((c) => { const g = new THREE.Group(), x = c.x; g.position.set(x, landY(x, ZF) - 0.001, ZF + 0.004); group.add(g); const back = new THREE.Shape(); back.absarc(0, TH, 0.0046, 0, Math.PI); back.absarc(0, 0.004, 0.0046, Math.PI, 0); add(new THREE.ExtrudeGeometry(back, { depth: 0.0018, bevelEnabled: true, bevelSize: 0.0005, bevelThickness: 0.0005, bevelSegments: 2 }), glass, 0, 0, -0.0022, g).castShadow = true;
      const red = new THREE.MeshBasicMaterial({ color: 0xd2322a }), tube = add(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 12).translate(0, 0.5, 0), red, 0, 0.004, 0.0008, g); add(new THREE.SphereGeometry(0.0026, 16, 12), red, 0, 0.004, 0.0008, g);
      const tk = []; for (let v = -20; v <= 25; v += 5) tk.push(new THREE.BoxGeometry(v % 10 ? 0.0012 : 0.002, 0.00025, 0.0002).translate(v % 10 ? 0.0031 : 0.0027, ty(v), 0.0004)); add(mergeGeometries(tk), new THREE.MeshBasicMaterial({ color: 0x4a4f59 }), 0, 0, 0, g); add(new THREE.BoxGeometry(0.0088, 0.0007, 0.0004), new THREE.MeshBasicMaterial({ color: 0x1f8f4d }), 0, ty(4), 0.0006, g);
      const low = add(new THREE.BoxGeometry(0.0088, 0.0007, 0.0004), new THREE.MeshBasicMaterial({ color: 0x2350a8 }), 0, 0.02, 0.0007, g); low.visible = false;          // 蓝线：来了以后最低到过多少度
      const ghost = add(new THREE.BoxGeometry(0.0066, 0.0006, 0.0004), new THREE.MeshBasicMaterial({ color: 0xe58a2c, transparent: true }), 0, 0.02, 0.0005, g);          // 橙线：来之前是多少度
      g.traverse((o) => { o.raycast = () => {}; o.renderOrder = 11; }); return { ...c, g, tube, ghost, low, label3: liveLabel(group, 0.0115 * BIG, { px: 54, paper: '#d9cfb8' }), label: liveLabel(group, 0.0125 * BIG, { px: 56, paper: COL[c.key] }), res: liveLabel(group, 0.0125 * BIG, { px: 54, paper: '#d9cfb8' }) }; });
    // 旗：看得见风
    const flags = CITY.map((c) => { const g = new THREE.Group(), x = c.x - 0.022; g.position.set(x, landY(x, 0.03), 0.03); group.add(g); add(new THREE.CylinderGeometry(0.0004, 0.0004, 0.022, 6).translate(0, 0.011, 0), steel, 0, 0, 0, g); const geo = new THREE.PlaneGeometry(0.012, 0.006, 10, 1).translate(0.006, 0, 0), f = add(geo, lit(0xd8342c, { side: THREE.DoubleSide }), 0, 0.0188, 0, g); f.raycast = () => {}; return { ...c, x, geo, rest: geo.attributes.position.array.slice() }; });

    // ---- 冷空气、云、雪 ----
    const air = coldAir({ x0: XL, x1: XR, y1: 0.125, z0: ZB + 0.0006, z1: ZF }); group.add(air.mesh, air.face);
    const NS = 620, flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: 0.0022, transparent: true, opacity: 0.95, depthWrite: false })), fs = Array.from({ length: NS }, () => [rnd(), rnd(), rnd()]), ws = new THREE.Vector3(); flakes.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3)); flakes.frustumCulled = false; flakes.renderOrder = 10; flakes.raycast = () => {}; group.add(flakes);
    const NR = 200, drops = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x5f86b8, transparent: true, opacity: 0.7, depthWrite: false })); drops.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3)); drops.frustumCulled = false; drops.renderOrder = 10; drops.raycast = () => {}; group.add(drops);
    const freeze = (D) => { for (let x = -0.09; x < XR; x += 0.004) if (T.settled(x, D) > 0.5) return x; return XR; };          // 冷到能积雪的南边
    const snowTo = (xf) => { for (let x = Math.min(xf, XR); x > xf - 0.07; x -= 0.004) if (T.local(x, S.t, S.D) <= 2) return x; return xf - 0.07; };          // 此刻飘雪飘到哪里：再往南是雨
    const placeFall = (xf, on, lim) => {
      flakes.visible = drops.visible = on > 0.02; if (!flakes.visible) return; flakes.material.size = 0.0023 * group.getWorldScale(ws).x; flakes.material.opacity = 0.95 * on; drops.material.opacity = 0.7 * on; const A = flakes.geometry.attributes.position.array, B = drops.geometry.attributes.position.array;
      fs.forEach(([a, b, c], i) => { const p = (c + S.clock * 0.35 * (0.8 + 0.4 * a)) % 1, x = xf - 0.058 + a * 0.068 + p * 0.016, z = ZB + 0.004 + b * (ZF - ZB - 0.006), g = landY(x, z), y = g + (1 - p) * 0.05; if (x > lim || x < XL + 0.003 || x > XR - 0.003) A.set([0, -1, 0], i * 3); else A.set([x + 0.002 * Math.sin(S.clock * 2 + i), y, z], i * 3); });
      for (let i = 0; i < NR; i++) { const [a, b, c] = fs[i], p = (c + S.clock * 1.5) % 1, x = xf - 0.05 + a * 0.055, z = ZB + 0.004 + b * (ZF - ZB - 0.006), y = landY(x, z) + (1 - p) * 0.05; if (x <= lim || x > XR - 0.003 || x < XL) B.set([0, -1, 0, 0, -1, 0], i * 6); else B.set([x, y, z, x - 0.0014, y + 0.004, z], i * 6); }
      flakes.geometry.attributes.position.needsUpdate = drops.geometry.attributes.position.needsUpdate = true;
    };
    // 箭头：攒的时候，热从雪地往上散、空气往下沉；冲的时候，暖空气被抬起来
    const arrowM = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, depthTest: false }), hot = arrowM(0xd9622b), down = arrowM(0x2350a8), rise = arrowM(0xd9622b);
    const arrow = (pts, m, p) => { const cv = new THREE.CatmullRomCurve3(pts.map((q) => P3(...q))), hd = new THREE.ConeGeometry(0.0032, 0.0085, 12); hd.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(P3(0, 1, 0), cv.getTangent(1))).translate(...cv.getPoint(1)); const o = add(mergeGeometries([new THREE.TubeGeometry(cv, 24, 0.0009, 6), hd]), m, 0, 0, 0, p); o.renderOrder = 12; o.raycast = () => {}; o.userData.noFrame = true; return o; };
    const heat = [-0.185, -0.158, -0.131].map((x) => arrow([[x, 0.03, ZF], [x + 0.002, 0.045, ZF], [x - 0.002, 0.062, ZF]], hot, group)), sink = [-0.172, -0.145].map((x) => arrow([[x, 0.118, ZF], [x, 0.098, ZF], [x, 0.078, ZF]], down, group)), lift = new THREE.Group(); group.add(lift); arrow([[0.05, 0.022, ZF], [0.022, 0.026, ZF], [0.002, 0.052, ZF], [-0.02, 0.078, ZF]], rise, lift);

    // ---- 字 ----
    const L = (t, o) => airLabel(group, t, { h: 0.0118 * BIG, color: INK, dim: 0, ...o }), nHeat = L('雪地不停往外散热', { color: '#b5481c', icon: 'up' }), nSink = L('冷空气变重、下沉，越堆越厚', { color: '#1f4f9e', icon: 'down' }), nFront = liveLabel(group, 0.0125 * BIG, { px: 58, paper: '#1f3f8f' }).set([['冷锋', '#1f3f8f', 800]]), nLift = L('暖空气被抬起来，成云下雪', { color: '#b5481c', icon: 'up' }), nPast = liveLabel(group, 0.0118 * BIG, { px: 54, paper: '#33507e' }).set([['大雪埋了草场', '#33507e', 700]]), nTower = liveLabel(group, 0.0118 * BIG, { px: 54, paper: '#33507e' }).set([['电线裹冰，输电塔倒了', '#33507e', 700]]), nVeg = liveLabel(group, 0.0118 * BIG, { px: 54, paper: '#7a5a2a' }).set([['露天的菜冻坏了，大棚里的没事', '#7a5a2a', 700]]), src = liveLabel(group, 0.0125 * BIG, { px: 56, paper: '#3a5fa8' }), names = [nHeat, nSink, nLift]; names.forEach((n) => n.setOn(false));
    const lives = [src, nFront, nPast, nTower, nVeg, ...meters.flatMap((m) => [m.label, m.res, m.label3])], tHint = liveLabel(group, 0.0125 * BIG, { px: 56, paper: '#d9cfb8' }), tScale = noteBadge(tag, '教学示意：高度夸大了很多，城是虚构的，气温和气压是示意数值；冷空气怎么攒起来，课本没有讲，是补充'); tHint.set([['抓住冷空气往南推', INK, 700]]);

    // ---- 学生看到什么、说什么 ----
    const say = (k, t) => { if (S.said === k || !W) return; S.said = k; W.ui.status(t); };
    const judge = (c) => T.judge(c, S.t, S.D), n1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace('-', '−'), n0 = (v) => String(Math.round(v)).replace('-', '−');
    const verdict = (c, j) => (!j.hit ? '冷空气没到' : j.cold ? '是寒潮' : !j.ok1 ? '不是寒潮：降得不够' : '不是寒潮：不够冷');
    const seen = () => { const t = Object.values(S.tries).flat(); return { cold: t.some((x) => x.cold), half: t.some((x) => x.hit && x.ok1 && !x.cold) }; };          // 见过一座是的，也见过一座“降够了、可是不够冷”的，才算看懂
    const finish = () => {
      const r = CITY.map((c) => [c, T.judge(c, END, S.D)]); S.tries[S.D] = r.map(([c, j]) => ({ k: c.key, hit: j.hit, cold: !!j.cold, d: j.d24, min: j.min, ok1: j.ok1 })); drawLog();
      const [n, m, s] = r.map((x) => x[1]), k = seen(), half = k.half ? '' : ' 把天数调到 <b>5 天左右</b>，看南边的城降了 10 ℃ 会怎样。';
      say('end', !n.cold ? `这次只攒了 ${S.D} 天，势力弱，降温不到 8 ℃，<b>哪座城都不算寒潮</b>。多攒几天再放一次。` : !s.hit ? `北边、中间的城是寒潮，冷空气没冲到南边。再<b>多攒几天</b>，看能不能到。` : !s.cold ? `看南边的城：也降了 ${n1(s.d24)} ℃，可最低还有 ${n1(s.min)} ℃，高于 4 ℃，<b>不算寒潮</b>。两条标准缺一不可。${Object.keys(S.tries).length < 2 ? '再攒久一点，看它什么时候也算。' : '可以对照课本了。'}` : `攒了 ${S.D} 天，势力很强，从北到南<b>三座城都是寒潮</b>。${half || '可以对照课本了。'}`);
      if (k.cold && k.half) W?.ui.unlock();
    };
    // 该说哪句只看现在是几点：往前放、往回拖都对得上
    const tell = () => { if (S.t <= 0) return ready(); let hit = null; for (const c of CITY) if (S.t >= T.arrive(c, S.D)) hit = c; if (hit) say(hit.key + S.D, `冷锋到了<b>${hit.name}</b>：大风，${hit.key === 'n' ? '下雪' : hit.at < freeze(S.D) ? '先下雨，很快变成雪' : '下雨'}，气温直往下掉。橙线是来之前的气温，绿线是 4 ℃，蓝线是最低到过多少度。`); else say('go', '冷空气往南冲出来了。它又冷又重，贴着地面走，插到暖空气底下，前沿就是<b>冷锋</b>。'); };
    const ready = () => { const s = T.source(S.D); say('d' + S.D, `攒了 <b>${S.D} 天</b>：源地降到 ${n0(s.T)} ℃，地面气压升到 ${s.P} 百帕，冷空气堆得${S.D < 3 ? '还不厚' : S.D < 7 ? '很厚了' : '又厚又冷'}。按<b>放它南下</b>。`); };
    const setT = (t) => { const was = S.t; S.t = clamp(t, 0, END); S.used = true; if (S.t >= END - 1e-6) { S.t = END; S.play = false; if (was < END) finish(); } else tell(); btn(); };
    const btn = () => { if (!W) return; W.acts.btns[0].textContent = S.play ? '停一下' : S.t <= 0 ? '放它南下' : S.t >= END ? '收回来，重新攒' : '接着往南'; W.time.set(Math.round(S.t)); W.time.el.style.opacity = S.t > 0 ? 1 : 0.45; };
    const setD = (D) => { S.play = false; S.used = true; if (S.t > 0) { S.back = { D, v: Math.max(60, S.t / 0.7) }; return; } S.D = D; ready(); btn(); };          // 已经放出去了：先收回来（不到一秒），再重新攒
    const run = () => { if (S.back) return; if (S.play) { S.play = false; btn(); return; } if (S.t >= END) { setD(S.D); return; } S.play = true; S.used = true; btn(); };
    const drawLog = () => { if (!W) return; const ds = Object.keys(S.tries).map(Number).sort((a, b) => a - b); W.log.replaceChildren(...(ds.length ? ds.map((D) => h('div', { class: 'tl-row' }, h('b', {}, `攒 ${D} 天：`), h('span', {}, S.tries[D].map((x, i) => `${CITY[i].name.slice(0, 2)}${x.hit ? `降 ${n1(x.d)} ℃、最低 ${n1(x.min)} ℃，${x.cold ? '是寒潮' : '不是'}` : '没到'}`).join('；')))) : [h('div', { class: 'tl-row' }, h('small', {}, '还没有。先放一次。'))]), ...(S.guess != null && ds.length ? [h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：还要看降到多少度`))] : [])); };

    // ---- 侧栏：三座城的气温，从来之前到过去以后 ----
    let chartKey = '';
    const drawChart = () => {
      const key = `${S.D}|${S.t.toFixed(1)}`; if (key === chartKey || !W) return; chartKey = key; const c = W.chart, g = c.getContext('2d'), w = c.width, hh = c.height, x = (t) => 58 + (t / END) * (w - 72), y = (v) => 16 + ((27 - v) / 52) * (hh - 52); g.clearRect(0, 0, w, hh); g.font = `500 19px ${F}`; g.textBaseline = 'middle';
      for (let v = -20; v <= 20; v += 10) { g.strokeStyle = 'rgba(90,80,60,0.18)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(58, y(v)); g.lineTo(w - 14, y(v)); g.stroke(); g.fillStyle = '#6b6454'; g.textAlign = 'right'; g.fillText(`${v}`.replace('-', '−'), 50, y(v)); }
      for (let t = 10; t < END; t += 24) { g.strokeStyle = 'rgba(90,80,60,0.18)'; g.beginPath(); g.moveTo(x(t), 16); g.lineTo(x(t), hh - 36); g.stroke(); } g.textAlign = 'center'; g.fillStyle = '#6b6454'; [['第 2 天', 22], ['第 3 天', 46], ['第 4 天', 70]].forEach(([s, t]) => g.fillText(s, x(t), hh - 18));
      g.strokeStyle = '#1f8f4d'; g.lineWidth = 3; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(58, y(4)); g.lineTo(w - 14, y(4)); g.stroke(); g.setLineDash([]); g.fillStyle = '#1f8f4d'; g.textAlign = 'right'; g.fillText('4 ℃', w - 16, y(4) - 13);
      for (const p of CITY) { g.strokeStyle = COL[p.key]; g.lineWidth = 4; g.beginPath(); for (let t = 0; t <= S.t + 1e-6; t += 0.5) t ? g.lineTo(x(t), y(T.temp(p, t, S.D))) : g.moveTo(x(0), y(T.temp(p, 0, S.D))); g.stroke(); const v = T.temp(p, S.t, S.D); g.fillStyle = COL[p.key]; g.beginPath(); g.arc(x(S.t), y(v), 6, 0, 7); g.fill(); }
      W.table.replaceChildren(...CITY.map((p) => { const j = judge(p), ok = (b) => h('b', { style: `color:${b ? '#1f8f4d' : '#c2452d'}` }, b ? ' ✓' : j.done ? ' ✗' : ' …'); return h('div', { class: 'tl-row' }, h('b', { style: `color:${COL[p.key]}` }, `${p.name}：`), ...(j.hit ? [h('span', {}, `24 小时降了 ${n1(j.d24)} ℃`), ok(j.ok1), h('span', {}, `，最低 ${n1(j.min)} ℃`), ok(j.ok2), ...(j.done ? [h('b', {}, `　${verdict(p, j)}`)] : [])] : [h('span', {}, `${n1(T.temp(p, S.t, S.D))} ℃，冷空气还没到`)])); }));
    };

    // ---- 摆放 ----
    const layout = (dt) => {
      S.heap += (S.D - S.heap) * Math.min(1, dt * 3); if (Math.abs(S.D - S.heap) < 0.01) S.heap = S.D; const D = S.t > 0 ? S.D : S.heap, s = T.power(D), xf = S.t > 0 ? T.front(S.t, D) : -1, moving = S.t > 0 ? sm(0, 5, S.t) * (1 - sm(76, 92, S.t)) : 0, lim = (S.lim = freeze(S.D));
      air.profile((x) => T.thick(x, S.t, D)); const u = air.uni; u.cold.value = s; u.dens.value += ((S.t > 0 ? 0.6 : 1) - u.dens.value) * Math.min(1, dt * 3); u.t.value = S.clock; u.xf.value = xf; u.cloud.value = moving * (0.55 + 0.45 * s); u.flow.value += ((S.t > 0 && S.t < END ? 1 : 0.0) - u.flow.value) * Math.min(1, dt * 3); u.wet.value = moving; air.mesh.visible = air.face.visible = true;
      snow.xf.value = xf; snow.k.value = sm(0, 4, S.t) * sm(0.2, 0.5, s); snow.lim.value = lim - 0.012; placeFall(xf, moving, S.t > 0 ? snowTo(xf) : lim);
      const acc = S.t <= 0 ? 1 : 0; hot.opacity += (0.9 * acc - hot.opacity) * Math.min(1, dt * 5); down.opacity += (0.9 * acc * sm(1.5, 3, D) - down.opacity) * Math.min(1, dt * 5); heat.forEach((a, i) => { a.position.y = 0.004 * ((S.clock * 0.5 + i * 0.33) % 1); a.visible = hot.opacity > 0.02; }); sink.forEach((a, i) => { a.position.y = -0.036 * (1 - s) - 0.004 * ((S.clock * 0.5 + i * 0.5) % 1); a.visible = down.opacity > 0.02; });
      rise.opacity = 0.9 * moving * sm(-0.07, -0.04, xf); lift.visible = rise.opacity > 0.02 && xf < XR - 0.055; lift.position.x = xf;
      placeSheep(sm(0, 8, S.t - T.arrive(CITY[0], S.D)));
      const am = T.arrive(CITY[1], S.D), icy = lim > CITY[1].at ? sm(6, 20, S.t - am) : 0, tip = s > 0.78 ? sm(22, 25, S.t - am) : 0; for (const w of towers) { w.b.visible = icy > 0.5; w.g.rotation.set(w.mid ? tip * 1.42 : 0, 0, 0); } wires.forEach(([a, b]) => { a.visible = icy <= 0.5 && tip < 0.02; b.visible = icy > 0.5 && tip < 0.02; });
      const bad = (() => { const j = judge(CITY[1]); return j.hit && j.min <= -4 ? 1 : 0; })();          // 露天的菜：最低气温到零下 4 ℃ 左右才冻坏（大白菜），和寒潮的 4 ℃ 不是一回事
      S.fall += (bad - S.fall) * Math.min(1, dt * 2); vegN.material.color.copy(vegA).lerp(vegB, S.fall); vegN.material.emissive.copy(vegN.material.color);
      for (const f of flags) { const a = T.arrive(f, S.D), e = S.t - a, v = e > -3 ? Math.exp(-(((e - 4) / 9) ** 2)) * (0.5 + 0.5 * s) + (e > 0 ? 0.25 : 0) : 0.12, k = clamp(v, 0.1, 1), p = f.geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = f.rest[i * 3], y = f.rest[i * 3 + 1], q = x / 0.012; p.setXYZ(i, x * (0.25 + 0.75 * k), y - x * (1 - k) * 0.85, 0.0014 * q * (0.3 + k) * Math.sin(q * 7 - S.clock * (4 + 14 * k))); } p.needsUpdate = true; }
      for (const m of meters) { const v = T.temp(m, S.t, S.D), j = judge(m), a = T.arrive(m, S.D); m.tube.scale.y = Math.max(0.001, ty(v) - 0.004); m.ghost.visible = j.hit; m.ghost.position.y = ty(m.base + T.DAY * Math.cos((((S.t % 24) / 24)) * Math.PI * 2)); const y = m.g.position.y + TH + 0.013; m.low.visible = j.hit; if (j.hit) m.low.position.y = ty(j.min);
        const X = clamp(m.x + 0.004, XL + 0.05, XR - 0.026), tick = (b) => [b ? '✓' : '✗', b ? '#1f8f4d' : '#c2322a', 800], put = (l, k, parts) => { l.position.set(X, y + 0.0148 * BIG * k, ZF + 0.004); if (parts) l.set(parts); l.show(!!parts); };          // 还没判：现在多少度、已经降了多少；判了：两条标准各是多少，够不够
        if (j.done) { put(m.res, 2, [[m.name, COL[m.key], 800], [j.cold ? '是寒潮' : '不是寒潮', j.cold ? '#c2322a' : '#4f5a44', 800]]); put(m.label, 1, [['24 小时降', INK, 600], [`${n1(j.d24)} ℃`, INK, 800], tick(j.ok1)]); put(m.label3, 0, [['最低', INK, 600], [`${n1(j.min)} ℃`, INK, 800], tick(j.ok2)]); }
        else { put(m.label, 0, [[m.name, COL[m.key], 800], [`${n1(v)} ℃`, INK, 700]]); put(m.res, 1, j.hit ? [[`已经降了 ${n1(j.d24)} ℃`, '#33507e', 700]] : null); put(m.label3, 0, null); } void a; }
      const so = T.source(D); src.position.set(-0.15, T.ground(-0.15) + T.thick(-0.15, S.t, D) + 0.016, ZB); src.set([['源地', '#24509a', 800], [`${n0(so.T)} ℃　${so.P} 百帕`, INK, 700]]).show(S.t < 30);
      nHeat.position.set(-0.118, 0.07, ZF); nHeat.setOn(S.t <= 0 && S.D < 3); nSink.position.set(-0.075, 0.105, ZF); nSink.setOn(S.t <= 0 && S.D >= 3); nFront.position.set(xf + 0.004, 0.0, ZF + 0.01); nFront.show(moving > 0.3 && xf < XR - 0.02); nLift.position.set(clamp(xf + 0.03, -0.1, 0.12), 0.128, 0); nLift.setOn(moving > 0.5 && S.t < 30);
      const jn = judge(CITY[0]); nPast.position.set(CITY[0].at - 0.012, 0.0, ZF + 0.008); nPast.show(jn.hit && S.t - T.arrive(CITY[0], S.D) > 9 && snow.k.value > 0.6 && xf > CITY[0].x + 0.03); nTower.position.set(0.058, 0.0, ZF + 0.008); nTower.show(tip > 0.5); nVeg.position.set(CITY[1].at + 0.012, -0.013, ZF + 0.012); nVeg.show(S.fall > 0.6);
      tHint.position.set(-0.13, 0.012, ZF + 0.006); tHint.show(S.t <= 0 && S.D >= 3 && !S.play && !S.drag); tScale.loc(group, XL + 0.012, -0.004, ZF + 0.014); drawChart();
    };

    // ---- 手：抓住冷空气的前沿往南推 ----
    const pick = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, ZF - ZB), new THREE.MeshBasicMaterial({ visible: false })); pick.userData.pick = true; pick.userData.noFrame = true; group.add(pick); const cv = () => document.getElementById('c'), plane = new THREE.Plane(), hit = new THREE.Vector3(), nz = new THREE.Vector3(), a0 = new THREE.Vector3(); let grab = 0;
    const placePick = () => { pick.position.set((S.t > 0 ? T.front(S.t, S.D) : T.SRC) - 0.035, 0.05, (ZF + ZB) / 2); pick.updateMatrixWorld(); }, onFace = (ray) => { group.updateMatrixWorld(); group.localToWorld(a0.set(0, 0.03, ZF)); plane.setFromNormalAndCoplanarPoint(nz.set(0, 0, 1).transformDirection(group.matrixWorld), a0); return ray.intersectPlane(plane, hit) ? group.worldToLocal(hit.clone()).x : null; };
    const tAt = (x) => { let a = 0, b = END; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (T.front(m, S.D) < x) a = m; else b = m; } return b; };
    const pointer = {
      down(rc) { placePick(); if (!rc.intersectObject(pick, false).length) return false; const x = onFace(rc.ray); if (x == null || S.back) return false; S.drag = true; S.x0 = x; S.play = false; grab = x - (S.t > 0 ? T.front(S.t, S.D) : T.SRC); if (cv()) cv().style.cursor = 'grabbing'; return true; },
      move(rc) { if (!S.drag) { placePick(); if (cv()) cv().style.cursor = rc.intersectObject(pick, false).length ? 'grab' : ''; return false; } const x = onFace(rc.ray); if (x != null && S.x0 != null && Math.abs(x - S.x0) < 0.004) return true; S.x0 = null; if (x != null && !S.back) { const X = x - grab, lim = T.SRC + (T.reach(S.D) - T.SRC) * 0.9; S.rest = X >= lim; setT(X <= T.SRC + 0.001 ? 0 : tAt(Math.min(X, lim))); } return true; },
      up() { if (!S.drag) return false; S.drag = false; if (S.rest && S.t < END) S.play = true; S.rest = false;          // 推到头了：剩下的时间自己走完
        if (cv()) cv().style.cursor = ''; btn(); return true; },
    };
    const reset = () => { Object.assign(S, fresh(), { said: '', back: null }); if (W) { W.ui.relock?.(); W.days.set(1); W.guess.set(-1); W.ui.status(START_TXT); } drawLog(); btn(); };
    S.lim = freeze(1); layout(1);

    return {
      debug: { S, T, setD: (D) => { W.days.set(D); setD(D); }, setT, run, reset, judge, qa: [2, 5, 9].flatMap((D) => [
        { name: `攒 ${D} 天`, run: () => { W.days.set(D); setD(D); }, wait: 2 }, { name: '放它南下', run: () => W.acts.btns[0].click(), wait: 4 }, { name: '快进到看完', run: () => { while (S.t < END) setT(S.t + 1); }, wait: 1 },
        { name: '核对这一次的结论', wait: 1.2, run: () => { const r = S.tries[D].map((x) => +x.cold).join(''), want = { 2: '000', 5: '110', 9: '111' }[D]; if (r !== want) throw new Error(`${r} ≠ ${want}`); } }]) },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.15, h: 0.15 },
      view: { elev: 26, azim: 5, lookY: 0.42, frameMargin: innerWidth <= 760 ? 1.16 : 0.98 },
      pointer,
      save: () => ({ D: S.D, t: S.t, tries: { ...S.tries }, guess: S.guess, used: S.used }),
      restore: (o) => { Object.assign(S, o, { play: false, said: '', back: null, tries: { ...o.tries } }); W?.days.set(S.D); if (S.guess != null) W?.guess.set(S.guess); drawLog(); btn(); { const k = seen(); if (k.cold && k.half) W?.ui.unlock(); S.said = ''; if (S.t < END) tell(); else W?.ui.status('接着刚才的。换个天数，再放一次比一比。'); } },
      mount(ui) {
        const days = slider('冷空气攒几天（示意）', { min: 1, max: 10, value: 1, fmt: (v) => `${v} 天`, onInput: setD }), time = slider('放出去以后', { min: 0, max: END, value: 0, fmt: (v) => T.when(v), onInput: (v) => { S.play = false; S.said = ''; setT(v); } });
        const acts = buttons([{ text: '放它南下', onClick: run }, { text: '重来', ghost: true, onClick: reset }]), chart = h('canvas', { width: 680, height: 330, style: 'width:100%;display:block' }), table = h('div', { class: 'timeline' }), log = h('div', { class: 'timeline' }), guess = seg(...ASK, (_, i) => { S.guess = i; drawLog(); }, { value: -1 });
        ui.controls.append(days.el, acts.el, time.el, guess.el, h('div', { class: 'bar-title' }, '三座城的气温（℃）'), chart, h('p', { class: 'note', html: CITY.map((c) => `<span style="color:${COL[c.key]}">━</span> ${c.name}`).join('　') }), h('div', { class: 'bar-title' }, '算不算寒潮：两条都要够'), h('p', { class: 'note' }, '24 小时降 8 ℃ 及以上（同一钟点相比），最低气温 4 ℃ 及以下'), table);
        ui.data.append(h('div', { class: 'bar-title' }, '放过几次'), log); W = { ui, days, time, acts, chart, table, log, guess }; chartKey = ''; drawLog(); btn(); layout(0); ui.status(START_TXT);
      },
      update(dt) { const d = Math.min(dt, 0.05); S.clock += d; air.pace(dt); if (S.back) { S.t = Math.max(0, S.t - d * S.back.v); if (S.t <= 0) { S.D = S.back.D; S.back = null; S.heap = Math.min(S.heap, S.D); ready(); } btn(); } else if (S.play) setT(S.t + d * 5.5); layout(d); [...lives, tHint, ...names].forEach((l) => l.tick(d)); },
    };
  },
};
