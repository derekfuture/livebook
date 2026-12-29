// 高中地理 必修第一册 第六章第二节 地质灾害 · 泥石流（课本第 108 页，图 6.13 泥石流）。
//
// 一个问题：同一场暴雨，为什么这条沟冲出了泥石流，旁边那条沟冲下来的却是山洪？
// 两条沟并排，各是顺着沟底切开的半边山谷：前面这一面是沟底的纵剖面，沟口外是一片扇形的平地，上面有村子和田。学生亲手做的：
//   1. 给每条沟定条件：沟谷陡还是缓；沟里松散物质多还是少（点沟上的按钮换）。
//   2. 下一场短时暴雨，或者一场连绵小雨：看每条沟里流下来的是什么——泥石流、山洪、浑水，还是只涨了一点水。
//   3. 并排比：两条沟只差一个条件；每一次的条件和结果记进侧栏的表。课本说的三个主要条件，各缺一样会怎样，都要自己试出来。
// 教学示意：按课本的三个条件判断（见 kit/slide.js 的 gully）；沟、房屋、树、石块的大小和水流的快慢不成比例。
import * as THREE from 'three';
import { seg, buttons, table } from './kit/ui.js';
import { airLabel, faceLabel, noteBadge } from './kit/labels.js';
import { rockTextures } from './kit/strata.js';
import { cloudBank } from './kit/cloudbank.js';
import { small, smallPick, cloudAside } from './kit/smallpick.js';
import { h } from '../ui/Panel.js';
import { gully, RAINS } from './kit/slide.js';

const W = 0.188, GAP = 0.016, ZB = -0.065, ZF = 0.065, VMAX = 0.118, PXM = 3000;
const UM = 0.118, YM = 0.03, YEND = 0.024, CH = 0.012;          // 沟口在哪、沟口多高、扇缘多高、沟底多宽
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const CW = 0.0165, LOBE = 0.0092;          // 泥石流在沟里铺多宽（切开的一半）、堆在沟口外多厚
const headY = (steep) => (steep ? 0.104 : 0.058);
/** 沟底的纵剖面：从沟头一路降到沟口，出了沟口是平缓的扇形地 */
const bedY = (u, steep) => (u < UM ? YM + (headY(steep) - YM) * (1 - u / UM) ** 1.5 : YM + (YEND - YM) * (u - UM) / (W - UM));
const KIND = {          // 流下来的东西长什么样：颜色、厚度、多快、带不带石块
  stream: { color: 0x7fb4d8, thick: 0.0011, v: 0.03, name: '溪水略涨' }, rise: { color: 0x6aa6cf, thick: 0.0022, v: 0.04, name: '沟水上涨' }, muddy: { color: 0xa98244, thick: 0.0038, v: 0.036, name: '浑水流下' },
  flood: { color: 0x93a8a4, thick: 0.0042, v: 0.075, name: '山洪' }, debris: { color: 0x8a6a48, thick: 0.0074, v: 0.05, name: '泥石流' },
};
const ASK = ['先猜一下（可以不猜）：同一场暴雨，这两条沟（左边沟里松散物质多，右边少）——', ['都冲出泥石流', '左边泥石流，右边是山洪', '都是山洪']];
const START = '两条沟并排，各是顺着沟底切开的半边山谷；沟口外的平地上有村子。两条沟都很陡，左边沟里堆着很多<b>松散的泥沙、石块</b>，右边很少。先<b>下一场短时暴雨</b>看看。';
const GOALS = [['debris', '看到一次泥石流'], ['noLoose', '暴雨下在陡、但松散物质少的沟'], ['noSteep', '暴雨下在松散物质多、但平缓的沟'], ['noStorm', '连绵小雨下在又陡、松散物质又多的沟']];

export default {
  id: 'debrisflow',
  fig: '图6.13',
  title: '泥石流',
  flow: 'explore',
  ask: '同一场暴雨，为什么这条沟冲出了泥石流，旁边那条沟冲下来的却是山洪？',
  need: '给两条沟定条件（沟谷陡不陡、松散物质多不多），下一场短时暴雨或连绵小雨，看每条沟里流下来的是什么；课本说的三个主要条件，各缺一样试一次',
  conclusion: {
    page: 112,
    quote: '泥石流是山区沟谷中由暴雨或冰雪消融等激发的，含有大量泥沙、石块的特殊洪流。地形陡峻、具有丰富的松散物质以及短时间内有大量水流是发生泥石流的主要条件。……泥石流多与山洪相伴，来势凶猛，破坏力大，能够摧毁聚落，破坏森林、农田、道路（图6.13），淤塞江河等。',
    why: '泥石流是水裹着大量泥沙、石块一起冲下来。要有东西可带——沟里有丰富的松散物质；要带得动——沟谷陡峻，水流得急；要有足够的水一下子来——短时间内大量水流（暴雨，或者冰雪消融）。这是课本说的三个主要条件：沟里没有多少泥沙石块，冲下来的主要是水，是山洪；沟谷平缓，水带不动大量石块；雨下得慢，水一边下一边渗走、流走，一时聚不起来。真实的情形更复杂：泥石流常和山洪一起来；雨下久了把土泡透，再来一场急雨，也容易引发泥石流。',
    src: '课本第 108 页 · 第六章 第二节 地质灾害',
  },

  /** pair：“滑坡和泥石流”那一页借用右边这条沟，值是它一开始的条件；左边的不建 */
  create({ tag, pair = null }) {
    const group = new THREE.Group(), block = new THREE.Group(); group.add(block);
    const init = () => (pair ? [0, 1].map(() => ({ ...pair, o: null, f: 0, s: 0, ebb: 1 })) : [{ steep: true, loose: true, o: null, f: 0, s: 0, ebb: 1 }, { steep: true, loose: false, o: null, f: 0, s: 0, ebb: 1 }]);
    const S = { u: init(), rain: null, t: 0, rainK: 0, storm: 0, said: {}, got: new Set(), guess: null, changed: 0, seen: new Set(), first: true };
    let W_ = null;
    const NAMES = ['左边这条沟', '右边这条沟'];
    const X0 = [-(W + GAP / 2), GAP / 2];

    // ---- 共用的贴图、小东西 ----
    const cv = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
    const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const rnd = (s0) => { let s = s0; return () => ((s = s * 16807 % 2147483647) / 2147483647); };
    const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uy) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uy; };
    const fbm = (x, y) => (vnoise(x, y) * 0.5 + vnoise(x * 2.03 + 7.1, y * 2.03 + 3.3) * 0.25 + vnoise(x * 4.1 + 1.7, y * 4.1 + 9.2) * 0.125) / 0.875;
    const houseGeo = [new THREE.BoxGeometry(0.0072, 0.0046, 0.006).translate(0, 0.0023, 0), new THREE.ConeGeometry(0.0058, 0.003, 4).rotateY(Math.PI / 4).scale(1, 1, 0.86).translate(0, 0.0061, 0)];
    const treeGeo = new THREE.ConeGeometry(0.0026, 0.0078, 6).translate(0, 0.0039, 0), rockGeo = new THREE.IcosahedronGeometry(0.0022, 0);
    const house = (parent, x, y, z, yaw) => { const g = new THREE.Group(), a = new THREE.Mesh(houseGeo[0], new THREE.MeshLambertMaterial({ color: 0xf0e8d8 })), b = new THREE.Mesh(houseGeo[1], new THREE.MeshLambertMaterial({ color: 0x9a5e48 })); a.raycast = b.raycast = () => {}; a.userData.shared = b.userData.shared = true; g.add(a, b); g.position.set(x, y - 0.0002, z); g.rotation.y = yaw; g.userData.at = [x, y, z]; parent.add(g); return g; };
    const inst = (parent, geo, sites, color, seed, scale = [0.75, 0.6]) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, sites.length)), o = new THREE.Object3D(), c = new THREE.Color(), r = rnd(seed); sites.forEach(([x, y, z], i) => { o.position.set(x, y - 0.0003, z); o.scale.setScalar(scale[0] + r() * scale[1]); o.rotation.set(r() * 6.28 * (geo === rockGeo ? 1 : 0), r() * 6.28, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(color).multiplyScalar(0.8 + r() * 0.4)); }); m.count = sites.length; m.raycast = () => {}; m.frustumCulled = false; m.userData.shared = true; parent.add(m); return m; };
    const NZ = 22;
    const grid = (u0, u1, n, yOf, z0 = ZB, z1 = ZF, nz = NZ) => { const P = [], Uv = [], I = []; for (let k = 0; k <= n; k++) for (let j = 0; j <= nz; j++) { const u = u0 + (u1 - u0) * k / n, z = z0 + (z1 - z0) * j / nz; P.push(u, yOf(u, z), z); Uv.push(u / W, 1 - (z - ZB) / (ZF - ZB)); if (k < n && j < nz) { const a = k * (nz + 1) + j, b = a + nz + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); geo.setIndex(I); geo.computeVertexNormals(); return geo; };
    const wall = (n, at) => { const P = [], Uv = [], I = []; for (let k = 0; k <= n; k++) { const [u, z, y, y0 = 0] = at(k / n); P.push(u, y0, z, u, y, z); Uv.push(u / W, y0 / VMAX, u / W, y / VMAX); if (k < n) { const a = k * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); geo.setIndex(I); geo.computeVertexNormals(); return geo; };

    const waterC = (() => {          // 水面：顺着水流的一道道流纹和白色的浪花
      const c = cv(512, 128), g = c.getContext('2d'), r = rnd(37); g.fillStyle = '#d9dde0'; g.fillRect(0, 0, 512, 128);
      for (let k = 0; k < 150; k++) { const x = r() * 512, y = r() * 128, l = 30 + r() * 110, w = r() < 0.3; g.strokeStyle = w ? `rgba(255,255,255,${0.5 + r() * 0.5})` : `rgba(96,110,120,${0.12 + r() * 0.25})`; g.lineWidth = w ? 1.5 + r() * 3 : 1 + r() * 3; for (const dx of [0, -512]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + l / 2, y + (r() - 0.5) * 10, x + dx + l, y); g.stroke(); } }
      return c;
    })();
    const mudC = (() => {          // 泥浆：稠的泥里裹着大大小小的砂石，不分层
      const c = cv(512, 256), g = c.getContext('2d'), r = rnd(71); g.fillStyle = '#a5835c'; g.fillRect(0, 0, 512, 256);
      const blob = (x, y, a, b, t, f) => { for (const dx of [-512, 0, 512]) for (const dy of [-256, 0, 256]) { g.fillStyle = f; g.beginPath(); g.ellipse(x + dx, y + dy, a, b, t, 0, 6.3); g.fill(); } };
      for (let k = 0; k < 90; k++) blob(r() * 512, r() * 256, 14 + r() * 36, 5 + r() * 10, 0, r() < 0.5 ? 'rgba(112,82,52,0.22)' : 'rgba(196,164,122,0.2)');
      for (let k = 0; k < 420; k++) { const q = r() ** 3, a = 1.6 + q * 13, x = r() * 512, y = r() * 256, t = r() * 3, v = 118 + r() * 62; blob(x, y + a * 0.22, a * 1.08, a * 0.8, t, 'rgba(60,42,26,0.55)'); blob(x, y, a, a * 0.72, t, `rgb(${v},${v - 8},${v - 22})`); }
      return c;
    })();
    const flowTex = (c, rx, ry) => { const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };

    // ---- 一条沟 ----
    const units = [0, 1].map((i) => { const g = new THREE.Group(); g.position.x = X0[i]; block.add(g); return { i, g, parts: new THREE.Group() }; });
    const live = (U) => !pair || U.i === 1;          // 借用时只有右边这条沟是真的
    const build = (U) => {
      if (!live(U)) return;
      const st = S.u[U.i], steep = st.steep, loose = st.loose;
      U.g.remove(U.parts); U.parts.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); if (o.userData.ownTex) o.material.map?.dispose(); });
      const P = (U.parts = new THREE.Group()); U.g.add(P);
      let cutU = 0; const looseTh = (u) => (loose && u > 0.008 && u < UM - 0.002 ? 0.0085 * Math.sin(Math.PI * clamp((u - 0.008) / (UM - 0.01), 0, 1)) ** 0.5 : 0);          // 沟底的松散物质有多厚
      const scour = (u, d) => (cutU > 0 ? 0.62 * looseTh(u) * sm(0, 0.034, cutU - u) * (1 - sm(CH * 0.8, CW * 1.05, d)) : 0);          // 泥石流经过以后，沟底被冲走了多深
      const bed0 = (u) => bedY(u, steep), bed = (u) => bed0(u) - scour(u, 0), sideH = (u) => 0.047 * (1 - sm(0.1, 0.142, u)) + 0.0035;
      const hgt = (u, z) => { const d = ZF - z, s = sm(CH * 0.7, 0.088, d) ** 0.85; const rg = 1 - Math.abs(2 * fbm(u * 21 + U.i * 7, z * 21 + 2) - 1); return bed0(u) - scour(u, d) + sideH(u) * s + (0.013 * (rg * rg - 0.35) + 0.004 * (fbm(u * 60, z * 60) - 0.5)) * s * (1 - sm(0.1, 0.136, u)); };          // 沟底在前沿，山坡往后越来越高；出了沟口是平地
      U.hgt = hgt; U.bed = bed;
      const add = (geo, mat, parent = P, own = false) => { const m = new THREE.Mesh(geo, mat); m.raycast = () => {}; m.userData.ownTex = own; parent.add(m); return m; };
      // 前面这一面：沟底的纵剖面——基岩，沟底的松散堆积物，沟口外的扇形地
      { const c = cv(Math.round(W * PXM), Math.round(VMAX * PXM)), g = c.getContext('2d'), PX = (u) => u * PXM, PY = (y) => (VMAX - y) * PXM;
        g.fillStyle = g.createPattern(rockTextures('sandstone').map.image, 'repeat'); g.fillRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(96,84,70,0.22)'; g.fillRect(0, 0, c.width, c.height);
        g.strokeStyle = 'rgba(52,40,28,0.45)'; g.lineWidth = 1.4; for (let k = 0; k < 9; k++) { g.beginPath(); for (let px = 0; px <= c.width; px += 6) g.lineTo(px, PY(0.01 + k * 0.012) + Math.sin(px * 0.03 + k) * 1.5); g.stroke(); }
        const layer = (u0, u1, th, img) => { g.fillStyle = g.createPattern(img, 'repeat'); g.beginPath(); for (let u = u0; u <= u1 + 1e-6; u += 0.002) g.lineTo(PX(u), PY(bed(u)) - 2); for (let u = u1; u >= u0 - 1e-6; u -= 0.002) g.lineTo(PX(u), PY(bed(u) - th(u))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(46,34,22,0.55)'; g.lineWidth = 1.3; g.beginPath(); for (let u = u0; u <= u1 + 1e-6; u += 0.002) g.lineTo(PX(u), PY(bed(u) - th(u))); g.stroke(); };
        layer(UM - 0.004, W, (u) => 0.0075 * sm(UM - 0.004, UM + 0.02, u), rockTextures('conglomerate').map.image);          // 沟口外的扇形地：以前冲出来堆下的
        if (loose) layer(0.008, UM - 0.002, (u) => Math.max(0.0002, looseTh(u)), rockTextures('conglomerate').map.image);          // 沟底的松散物质
        U.faceTex = tex(c); }
      const fm = new THREE.MeshStandardMaterial({ map: U.faceTex, roughness: 0.95, emissive: 0xffffff, emissiveMap: U.faceTex, emissiveIntensity: 0.13, side: THREE.DoubleSide });
      const frontW = add(wall(188, (t) => [W * t, ZF, hgt(W * t, ZF)]), fm, P, true); add(wall(188, (t) => [W * t, ZB, hgt(W * t, ZB)]), fm);
      add(wall(NZ, (t) => [0.00001, ZB + (ZF - ZB) * t, hgt(0, ZB + (ZF - ZB) * t)]), fm); add(wall(NZ, (t) => [W - 0.00001, ZB + (ZF - ZB) * t, hgt(W, ZB + (ZF - ZB) * t)]), fm);
      { const m = add(new THREE.PlaneGeometry(W, ZF - ZB), new THREE.MeshBasicMaterial({ color: 0x4a3226, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(W / 2, 0.0004, 0); }
      // 地面：山坡上的林子、沟底的碎石、沟口外的田（明暗先算好画进贴图）
      { const w = 376, hh = 260, c = cv(w, hh), g = c.getContext('2d'), im = g.createImageData(w, hh), d = im.data;
        for (let j = 0; j < hh; j++) for (let k = 0; k < w; k++) {
          const u = W * (k + 0.5) / w, z = ZB + (ZF - ZB) * (j + 0.5) / hh, dz = ZF - z, n = fbm(u * 150 + U.i * 9, z * 150), n2 = fbm(u * 40, z * 40 + 3), e = 0.0012, gx = (hgt(u + e, z) - hgt(u - e, z)) / (2 * e), gz = (hgt(u, z + e) - hgt(u, z - e)) / (2 * e), slope = Math.hypot(gx, gz), shade = clamp(0.72 + 0.36 * (0.45 * gx + 0.8 - 0.4 * gz) / Math.hypot(gx, 1, gz) + 0.1 * (n - 0.5), 0.6, 1.14);
          let r, gg, b;
          if (dz < CH * (0.9 + 0.5 * n2)) { const s2 = 0.82 + 0.36 * n; r = 150 * s2; gg = 143 * s2; b = 130 * s2; if (loose && u < UM && hash2(Math.floor(u * 900), Math.floor(z * 900)) > 0.55) { r *= 0.72; gg *= 0.72; b *= 0.74; } }          // 沟底：碎石
          else if (u > UM + 0.006) { const f = Math.floor(dz / 0.012 + hash2(Math.floor(u / 0.022), 3)) % 3; [r, gg, b] = [[176, 196, 124], [202, 200, 132], [150, 182, 110]][(f + 3) % 3]; const edge = sm(UM + 0.006, UM + 0.02, u); r = 150 * (1 - edge) + r * edge; gg = 150 * (1 - edge) + gg * edge; b = 120 * (1 - edge) + b * edge; }          // 扇形地上的田
          else { const rock = clamp(sm(0.9, 1.6, slope) + (loose ? 0.3 * sm(0.5, 0.75, fbm(u * 70, z * 70)) * (1 - sm(0.02, 0.05, dz)) : 0), 0, 1); r = (88 + 44 * n2) * (1 - rock) + 150 * rock; gg = (132 + 30 * n2) * (1 - rock) + 138 * rock; b = (72 + 18 * n2) * (1 - rock) + 118 * rock; }
          const q = (j * w + k) * 4; d[q] = r * shade; d[q + 1] = gg * shade; d[q + 2] = b * shade; d[q + 3] = 255;
        }
        g.putImageData(im, 0, 0); const land = add(grid(0, W, 150, hgt), new THREE.MeshBasicMaterial({ map: tex(c), side: THREE.DoubleSide }), P, true);
        U.setScour = (uF) => { if (uF === cutU || !loose) return; cutU = uF; const a = land.geometry.attributes.position, b = frontW.geometry.attributes.position, t = frontW.geometry.attributes.uv; for (let q = 0; q < a.count; q++) if (a.getZ(q) > ZF - CW * 1.6) a.setY(q, hgt(a.getX(q), a.getZ(q))); for (let q = 1; q < b.count; q += 2) { const y = hgt(b.getX(q), ZF); b.setY(q, y); t.setY(q, y / VMAX); } a.needsUpdate = b.needsUpdate = t.needsUpdate = true; }; }          // 沟底被冲深：地面和剖面一起降下去
      const r = rnd(31 + U.i * 3), ts = [], bs = [];
      for (let k = 0; k < 700 && ts.length < 46; k++) { const u = 0.004 + r() * (UM + 0.014), z = ZB + 0.005 + r() * (ZF - ZB - 0.03); if (ZF - z < 0.028) continue; ts.push([u, hgt(u, z), z]); }
      inst(P, treeGeo, ts, 0x3f6e46, 5 + U.i);
      for (let k = 0; k < (loose ? 54 : 7); k++) { const u = 0.01 + r() * (UM - 0.014), z = ZF - 0.001 - r() * (loose ? 0.02 : 0.009); bs.push([u, hgt(u, z) + 0.0008, z]); }          // 沟里的石块
      const bedRocks = inst(P, rockGeo, bs, 0x9a9488, 9 + U.i, [0.5, 0.9]), keep = bedRocks.instanceMatrix.array.slice(); let swept = -1;
      U.sweep = (uF) => { if (uF === swept) return; swept = uF; const m = bedRocks.instanceMatrix.array; m.set(keep); bs.forEach(([u, , z], k) => { if (u < uF && ZF - z < CW) for (let q = 0; q < 12; q++) m[k * 16 + q] = 0; }); bedRocks.instanceMatrix.needsUpdate = true; };          // 泥石流经过的地方：沟里原来的石块被卷走
      U.homes = [[0.146, 0.035, 0.2], [0.158, 0.02, -0.3], [0.168, 0.04, 0.1], [0.152, 0.004, 0.4], [0.172, 0.012, -0.1]].map(([u, z, yaw]) => house(P, u, hgt(u, z), z, yaw));
      // 流下来的水（溪水、浑水、山洪）：沟底上一条带子，流纹顺着水走；剖面上看得见它有多厚
      { const n = 90, wt = flowTex(waterC, 1, 1), mat = new THREE.MeshPhongMaterial({ color: 0xffffff, map: wt, transparent: true, opacity: 0.9, specular: 0x9aa6aa, shininess: 80, side: THREE.DoubleSide }), mk = () => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); const I = [], uv = []; for (let k = 0; k <= n; k++) uv.push(0, 0, 0, 1); for (let k = 0; k < n; k++) { const a = k * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(I); const m = add(geo, mat); m.frustumCulled = false; m.renderOrder = 4; return m; };
        const top = mk(), face = mk(), foam = mk(); foam.material = new THREE.MeshBasicMaterial({ color: 0xf6f8f2, transparent: true, opacity: 0.9, side: THREE.DoubleSide }); U.flowMat = mat; U.foamMat = foam.material;          // foam：剖面上水面那条白色的浪花线
        U.setFlow = (f, thick, adv) => {          // f：流到了全程的几成；thick：多厚；adv：水面往下游走了多远
          const uF = f * W, pt = top.geometry.attributes.position, pf = face.geometry.attributes.position, rough = thick > 0.004 ? 0.22 : 0.08; wt.offset.x = -(adv / 0.05) % 1;
          for (let k = 0; k <= n; k++) { const u = Math.min(W * k / n, uF), th = thick * Math.min(1, (uF - u) / 0.012 + 0.25) * (f > 0 ? 1 : 0) * (1 + rough * Math.sin((u - adv) * 420) * Math.sin(u * 137)), y = bed(u) + th + 0.0006; pt.setXYZ(k * 2, u, y, ZF); pt.setXYZ(k * 2 + 1, u, hgt(u, ZF - CH) + th * 0.3 + 0.0006, ZF - CH); pf.setXYZ(k * 2, u, bed(u), ZF + 0.0012); pf.setXYZ(k * 2 + 1, u, y, ZF + 0.0012); const fo = foam.geometry.attributes.position, wd = thick * (0.1 + 0.16 * (0.5 + 0.5 * Math.sin((u - adv) * 300 + 2 * Math.sin(u * 90)))); fo.setXYZ(k * 2, u, y - wd, ZF + 0.0015); fo.setXYZ(k * 2 + 1, u, y + 0.0001, ZF + 0.0015); for (const m of [top, face]) { m.geometry.attributes.uv.setX(k * 2, u / 0.05); m.geometry.attributes.uv.setX(k * 2 + 1, u / 0.05); } }
          pt.needsUpdate = pf.needsUpdate = foam.geometry.attributes.position.needsUpdate = true; foam.visible = f > 0.002; for (const m of [top, face]) m.geometry.attributes.uv.needsUpdate = true; top.geometry.computeVertexNormals(); top.visible = face.visible = f > 0.002;
        }; }
      // 沟里的泥石流：一股稠的泥浆，前头鼓起来、又陡又高，后面一阵一阵地涌；大石块多半挤在最前头，半埋在泥浆里往下滚
      { const nu = 120, nz = 9, mt = flowTex(mudC, 1, 1), mat = new THREE.MeshPhongMaterial({ map: mt, color: 0xffffff, specular: 0x8a7c68, shininess: 70, side: THREE.DoubleSide }), uEnd = UM + 0.006;
        const mk = (rows) => { const geo = new THREE.BufferGeometry(), N = (nu + 1) * (rows + 1), I = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); for (let k = 0; k < nu; k++) for (let j = 0; j < rows; j++) { const a = k * (rows + 1) + j, b = a + rows + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } geo.setIndex(I); const m = add(geo, mat); m.frustumCulled = false; return m; };
        const top = mk(nz), face = mk(1), NB = 96, bm = new THREE.InstancedMesh(rockGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), NB), o = new THREE.Object3D(), c3 = new THREE.Color(); bm.raycast = () => {}; bm.frustumCulled = false; bm.userData.shared = true; P.add(bm);
        const rs = Array.from({ length: NB }, (_, k) => { const h0 = hash2(k, 21), front = k < 52, cutF = k % 4 === 0; return { back: front ? 0.0015 + 0.024 * h0 ** 1.5 : 0.02 + 0.1 * h0, d: cutF ? 0 : CW * 0.86 * hash2(k, 23), rise: cutF ? 0.12 + 0.75 * hash2(k, 25) : 0.72 + 0.3 * hash2(k, 25), sc: (front ? 0.75 + 1.25 * hash2(k, 27) ** 2 : 0.45 + 0.7 * hash2(k, 27) ** 2) * (cutF ? 0.72 : 1), ph: hash2(k, 29) * 6.28 }; });
        rs.forEach((q, k) => bm.setColorAt(k, c3.setHex(0x9c8c74).multiplyScalar(0.72 + 0.45 * hash2(k, 31))));
        const thick = (u, d, uF, th, adv) => {          // 离沟底中线 d 的地方，泥浆多厚
          const x = uF - u; if (x <= 0) return 0;
          const snout = Math.sqrt(Math.min(1, x / 0.007)), head = 1 + 0.6 * Math.exp(-(((x - 0.013) / 0.013) ** 2)), surge = 0.62 + 0.42 * Math.max(0, Math.sin((u - adv * 0.8) * 125)) ** 3, body = head * (1 - sm(0.02, 0.045, x)) + surge * sm(0.02, 0.045, x);
          return th * snout * body * Math.sqrt(Math.max(0, 1 - (d / CW) ** 2)) * (0.8 + 0.4 * fbm((u - adv) * 150, d * 170));
        };
        U.setMud = (f, th, adv) => {
          const uF = f * W, on = f > 0.002 && th > 0, uM = Math.min(uF, uEnd), pt = top.geometry.attributes, pf = face.geometry.attributes; top.visible = face.visible = bm.visible = on; if (!on) return; mt.offset.x = -(adv / 0.06) % 1;
          for (let k = 0; k <= nu; k++) { const u = uM * (1 - (1 - k / nu) ** 1.6), sc = u / 0.06;
            for (let j = 0; j <= nz; j++) { const d = CW * Math.sin(Math.PI / 2 * j / nz), i = k * (nz + 1) + j, t = thick(u, d, uF, th, adv); pt.position.setXYZ(i, u, hgt(u, ZF - d) + t + 0.0005 - 0.0012 * (j / nz) ** 6, ZF - d); pt.uv.setXY(i, sc, d / 0.03); }
            const t0 = thick(u, 0, uF, th, adv); pf.position.setXYZ(k * 2, u, bed(u), ZF + 0.0013); pf.position.setXYZ(k * 2 + 1, u, bed(u) + t0 + 0.0005, ZF + 0.0013); pf.uv.setXY(k * 2, sc, 0); pf.uv.setXY(k * 2 + 1, sc, (t0 + 0.0005) / 0.03); }
          for (const a of [pt, pf]) { a.position.needsUpdate = a.uv.needsUpdate = true; } top.geometry.computeVertexNormals(); face.geometry.computeVertexNormals();
          rs.forEach((q, k) => { const u = uF - q.back - 0.0012 * Math.sin(adv * 160 + q.ph), vis = u > 0.004 && u < uEnd - 0.002; const t = vis ? thick(u, q.d, uF, th, adv) : 0; o.position.set(u, hgt(Math.max(0, u), ZF - q.d) + t * q.rise, ZF - q.d + (q.d ? 0 : 0.0012)); o.rotation.set(q.ph, q.ph * 2, -u * (90 + 60 * (q.ph / 6.28)) + q.ph); o.scale.setScalar(vis && t > 0.0008 ? q.sc : 0); o.updateMatrix(); bm.setMatrixAt(k, o.matrix); }); bm.instanceMatrix.needsUpdate = true;
        }; }
      // 冲出沟口以后：泥石流一股往外推，边缘又厚又陡，停下来堆成扇形，泥沙和大小石块混在一起，埋掉村子和田；山洪是一片漫开的浑水
      { const u0 = UM - 0.004, u1 = W - 0.002, zr = [ZF - 0.082, ZF], n = 34, lobe = grid(u0, u1, n * 2, hgt, zr[0], zr[1], 34), lump = (u, z) => 0.72 + 0.56 * fbm(u * 95, z * 95);
        const pile = (u, z, s) => {          // 推到这一步（s）时，这里堆了多厚：前沿是弧形的，边上陡
          const d = ZF - z, far = (u1 - 0.004 - u0) * s, e1 = u0 + far - 0.034 * s * (d / 0.07) ** 2 + 0.012 * (fbm(d * 60 + U.i * 3, 4.2) - 0.5) - u, e2 = CW + (0.012 + 0.05 * s) * sm(0, 0.03, u - u0) + 0.016 * (fbm(u * 60 + U.i * 3, 1.7) - 0.5) - d;
          const e = Math.min(e1, e2); return e <= 0 ? 0 : LOBE * Math.sqrt(Math.min(1, e / 0.008)) * (0.72 + 0.28 * Math.exp(-(((e - 0.008) / 0.012) ** 2))) * lump(u, z);
        };
        lobe.attributes.uv.array.forEach((_, q, a) => { if (q % 2 === 0) { a[q] = lobe.attributes.position.getX(q / 2) / 0.06; a[q + 1] = (ZF - lobe.attributes.position.getZ(q / 2)) / 0.03; } });
        const lm = add(lobe, new THREE.MeshPhongMaterial({ map: flowTex(mudC, 1, 1), color: 0xffffff, specular: 0x6e6252, shininess: 55, side: THREE.DoubleSide })), fr = add(wall(n * 2, (t) => { const u = u0 + (u1 - u0) * t; return [u, ZF, hgt(u, ZF), hgt(u, ZF)]; }), new THREE.MeshLambertMaterial({ map: flowTex(mudC, 1, 1), color: 0xffffff, side: THREE.DoubleSide })); lm.frustumCulled = fr.frustumCulled = false; fr.position.z = 0.0014; { const q = fr.geometry.attributes.position; for (let k = 0; k <= n * 2; k++) q.setZ(k * 2 + 1, ZF - 0.0014); }          // 切面上边和堆积体的边对齐，不留缝
       
        const sheet = add(grid(u0, u1, 12, (u, z) => hgt(u, z) + 0.0012, zr[0] + 0.02, zr[1], 6), new THREE.MeshLambertMaterial({ color: 0x93a8a4, map: flowTex(waterC, 3, 2), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); sheet.renderOrder = 3;
        const rocks = inst(P, rockGeo, Array.from({ length: 70 }, () => [0, -1, 0]), 0x9c8c74, 17 + U.i, [0.7, 1.3]), rs = Array.from({ length: 70 }, (_, k) => ({ a: hash2(k, 5 + U.i) ** 0.6, z: ZF - 0.001 - hash2(k, 9) * 0.064, lag: hash2(k, 11) ** 2 })), o = new THREE.Object3D();
        U.setFan = (s, kind) => {          // s：摊开了几成
          const deb = kind === 'debris' ? s : 0, p = lobe.attributes.position; lm.visible = fr.visible = deb > 0.01;
          if (deb > 0.01) { for (let q = 0; q < p.count; q++) { const u = p.getX(q), z = p.getZ(q), t = pile(u, z, deb); p.setY(q, hgt(u, z) + (t > 0 ? t + 0.0005 : -0.0006)); } p.needsUpdate = true; lobe.computeVertexNormals();
            const pf = fr.geometry.attributes.position, uf = fr.geometry.attributes.uv; for (let k = 0; k <= n * 2; k++) { const u = u0 + (u1 - u0) * k / (n * 2), t = pile(u, ZF, deb); pf.setY(k * 2 + 1, hgt(u, ZF) + t + (t > 0 ? 0.0005 : 0)); uf.setXY(k * 2, u / 0.06, 0); uf.setXY(k * 2 + 1, u / 0.06, t / 0.03); } pf.needsUpdate = uf.needsUpdate = true; fr.geometry.computeVertexNormals(); }
          sheet.material.opacity = kind === 'flood' ? 0.62 * s : 0; sheet.visible = sheet.material.opacity > 0.01;
          rs.forEach((q, k) => { const u = u0 + 0.004 + q.a * (u1 - u0 - 0.012) * deb, t = deb > 0.05 ? pile(u, q.z, deb) : 0, on = t > LOBE * 0.4; o.position.set(u, on ? hgt(u, q.z) + t * 0.92 : -1, q.z); o.scale.setScalar(on ? 0.55 + q.lag * 1.9 * (0.5 + 0.5 * q.a) : 0); o.rotation.set(q.lag * 5, k, -u * 120 + k); o.updateMatrix(); rocks.setMatrixAt(k, o.matrix); }); rocks.instanceMatrix.needsUpdate = true; rocks.visible = deb > 0.05;          // 石块跟着往外推，大的多在前沿
          U.homes.forEach((g) => { const [x, y, z] = g.userData.at, t = deb > 0.01 ? pile(x, z, deb) : 0, hit = t > LOBE * 0.35; g.scale.set(1, hit ? 0.55 : 1, 1); g.rotation.z = hit ? 0.35 : 0; g.position.y = y - 0.0002 + (hit ? t * 0.55 : 0); g.children[0].material.color.setHex(hit ? 0x8f8478 : 0xf0e8d8); g.children[1].material.color.setHex(hit ? 0x7a5a4a : 0x9a5e48); });
        }; }
      pose(U);
    };
    const pose = (U) => { if (!live(U)) return;          // ebb：雨过去以后水退下去（泥石流堆下的土石留着，沟里剩薄薄一层泥）
      const st = S.u[U.i], k = st.o ? KIND[st.o.kind] : null, ebb = st.ebb ?? 1, deb = st.o?.kind === 'debris', adv = st.adv || 0; U.flowMat.color.setHex(k ? k.color : 0xffffff); U.flowMat.opacity = 0.92 * (0.45 + 0.55 * ebb);
      U.setFlow(k && !deb ? st.f : 0, k ? k.thick * ebb : 0, adv); U.setScour(deb ? st.f * W : 0); U.setMud(deb ? st.f : 0, deb ? k.thick * (0.1 + 0.9 * ebb) : 0, adv); U.sweep(deb ? st.f * W : 0); U.setFan(k ? (st.o.kind === 'flood' ? st.s * ebb : st.s) : 0, st.o?.kind); if (st.o?.kind === 'flood' && st.s > 0.3) U.homes.forEach((g) => g.children[0].material.color.setHex(0xb39a78));          // 山洪淹过：墙上糊了泥水
    };

    // ---- 云、雨 ----
    const cloud = cloudBank({ x0: -0.188, x1: 0.178, y0: 0.176, y1: 0.206, z0: -0.05, z1: 0.045, scale: 0.05 });
    cloud.mesh.visible = false; block.add(cloud.mesh);
    const NR = 420, rainM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.00045, 0.008, 0.00045), new THREE.MeshBasicMaterial({ color: 0x9fc4e6, transparent: true, opacity: 0.75 }), NR), drops = Array.from({ length: NR }, (_, k) => ({ x: -0.2 + hash2(k, 1) * 0.4, z: ZB + hash2(k, 2) * (ZF - ZB), y: 0.03 + hash2(k, 3) * 0.15 })), o3 = new THREE.Object3D();
    rainM.raycast = () => {}; rainM.frustumCulled = false; rainM.userData.noFrame = true; rainM.count = 0; block.add(rainM);

    // ---- 影子、标签、沟上的按钮 ----
    { const c = cv(256, 128), g = c.getContext('2d'), gr = g.createRadialGradient(128, 64, 0, 128, 64, 128); gr.addColorStop(0, 'rgba(60,45,30,0.4)'); gr.addColorStop(0.7, 'rgba(60,45,30,0.12)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry((2 * W + GAP) * 1.16, (ZF - ZB) * 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0006; m.raycast = () => {}; m.userData.noFrame = true; group.add(m); }
    const tScale = noteBadge(tag, '教学示意：每条沟只画了顺着沟底切开的半边山谷；流下来的是什么，按课本的三个条件判断（沟谷陡、松散物质多、短时间内大量水流），实际还要看流域多大、雨下了多少；泥石流画的是裹着大量石块的一种，也有石块少、泥多的；沟、房屋、树、石块的大小和水流的快慢不成比例');
    const fT = { color: '#ffffff', stroke: 'rgba(30,22,14,0.7)' };
    const L = units.map((U) => ({
      loose: faceLabel(U.g, '松散物质', { z: ZF, h: 0.0082, color: '#3a2a16', stroke: 'rgba(255,248,232,0.85)' }), fan: faceLabel(U.g, '以前冲出来堆下的', { z: ZF, h: 0.0066, ...fT }), rock: faceLabel(U.g, '基岩', { x: 0.03, y: 0.022, z: ZF, h: 0.009, ...fT }),
      out: airLabel(U.g, '', { h: 0.0104, color: '#2c3245', dim: 0 }), bad: airLabel(U.g, '', { h: 0.0104, color: '#a8341f', dim: 0, icon: 'warn' }),
      bSteep: tag('', 'view', () => cycle(U.i, 'steep')), bLoose: tag('', 'view', () => cycle(U.i, 'loose')),
    }));
    L.forEach((l) => [l.out, l.bad].forEach((q) => { q.userData.on = q.userData.want = 0; q.material.opacity = 0; q.visible = false; }));
    const labels = L.flatMap((l) => [l.out, l.bad]);
    const bStorm = tag('下一场短时暴雨', 'view', () => rain('storm')), bDrizzle = tag('下一场连绵小雨', 'view', () => rain('drizzle'));
    const place = () => {
      units.forEach((U) => { if (!live(U)) return; const st = S.u[U.i], l = L[U.i];
        l.loose.visible = st.loose; l.loose.position.set(0.064, U.bed(0.064) - 0.0135, ZF + 0.0008); l.fan.position.set(0.15, U.bed(0.15) - 0.0125, ZF + 0.0008);
        l.bSteep.loc(U.g, 0.03, U.hgt(0.03, ZB) + 0.022, ZB).text(`沟谷：${st.steep ? '陡' : '平缓'} <i>换</i>`); l.bLoose.loc(U.g, 0.092, U.hgt(0.092, ZB) + 0.022, ZB).text(`松散物质：${st.loose ? '多' : '少'} <i>换</i>`);
        l.out.position.set(0.15, U.bed(0.15) + 0.056, ZF - 0.03); l.bad.position.set(0.15, U.bed(0.15) + 0.056, ZF - 0.03); });
      bStorm.loc(block, -0.05, 0.186, ZB); bDrizzle.loc(block, 0.05, 0.186, ZB); [bStorm, bDrizzle, ...L.flatMap((l) => [l.bSteep, l.bLoose])].forEach((q) => (q.el.style.filter = S.rain ? 'opacity(0.4)' : ''));tScale.loc(block, X0[0] + 0.02, -0.006, ZF + 0.012);          // 下雨的时候不能换条件：按钮变淡
    };
    units.forEach(build);

    // ---- 侧栏 ----
    const cond = (st) => `沟谷${st.steep ? '陡' : '平缓'}，松散物质${st.loose ? '多' : '少'}`;
    const readNow = () => { if (!W_) return; W_.read.innerHTML = [0, 1].map((i) => `${NAMES[i]}（${cond(S.u[i])}）${S.u[i].o ? `：<b>${S.u[i].o.name}</b>` : ''}`).join('<br>') + '<br>泥石流的三个条件：地形陡峻、有丰富的松散物质、短时间内有大量水流'; };
    const drawLog = () => {
      if (!W_) return;
      const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t)));
      if (S.said.debris) r('曾观察到·泥石流：', S.said.debris);
      if (S.said.noLoose) r('曾观察到·缺松散物质：', S.said.noLoose);
      if (S.said.noSteep) r('曾观察到·沟谷不陡：', S.said.noSteep);
      if (S.said.noStorm) r('曾观察到·雨下得慢：', S.said.noStorm);
      if (S.guess != null && S.said.first) rows.push(h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：左边泥石流，右边是山洪`)));
      W_.log.replaceChildren(...rows);
      const left = GOALS.filter(([k]) => !S.got.has(k)); if (!left.length) W_.ui.unlock();
    };
    const need = () => { const left = GOALS.filter(([k]) => !S.got.has(k)).map(([, t]) => t); return left.length ? `还可以试：${left.join('；')}。` : '课本说的三个主要条件，各缺一样的情形你都试过了，可以去<b>对照课本原文</b>了。'; };

    // ---- 下雨 ----
    const rain = (kind) => {
      if (S.rain) return;
      S.rain = kind; S.t = 0; S.u.forEach((st, i) => { st.o = gully({ steep: st.steep, loose: st.loose, rain: kind }); st.f = 0; st.s = 0; st.ebb = 1; st.adv = 0; st.shown = false; L[i].out.setOn(false); L[i].bad.setOn(false); units[i] && pose(units[i]); });
      W_?.ui.status(kind === 'storm' ? '<b>短时暴雨</b>：很短的时间里下了很多雨，水来不及渗下去，一下子都往沟里汇。看两条沟里流下来的是什么。' : '<b>连绵小雨</b>：雨下得慢，水一边下一边渗进地里、一边流走。看沟里的水。'); place(); readNow();
    };
    const finish = () => {          // 这场雨过去了：记下两条沟各发生了什么，再和要找的几种情形对一对
      const kind = S.rain, lines = [];
      S.u.forEach((st, i) => {
        const o = st.o, key = `${i}|${st.steep}|${st.loose}|${kind}`; if (!S.seen.has(key)) { S.seen.add(key); W_?.tb.add([i ? '右' : '左', `${cond(st)}，${RAINS[kind].name}`, o.name]); }
        if (o.kind === 'debris') { S.got.add('debris'); S.said.debris = `${RAINS[kind].name}下在${cond(st)}的沟里：水裹着泥沙、石块冲出沟口，埋了村子和田（真实里泥石流常和山洪一起来）`; }
        if (kind === 'storm' && st.steep && !st.loose) { S.got.add('noLoose'); S.said.noLoose = `暴雨下在陡、但松散物质少的沟里：冲下来的主要是水，是${o.name}，没有形成泥石流`; }
        if (kind === 'storm' && !st.steep && st.loose) { S.got.add('noSteep'); S.said.noSteep = `暴雨下在松散物质多、但平缓的沟里：水流得慢，带不动大量石块，${o.name}，没有形成泥石流`; }
        if (kind === 'drizzle' && st.steep && st.loose) { S.got.add('noStorm'); S.said.noStorm = `连绵小雨下在又陡、松散物质又多的沟里：一时聚不起大量水流，${o.name}（这里只比雨下得急不急；雨下久了把土泡透，再来急雨也容易引发泥石流）`; }
      });
      if (S.first && S.changed === 0 && kind === 'storm') S.said.first = true; S.first = false;
      const [a, b] = S.u, tail = (o) => `${o.why}${o.kind === 'debris' ? '；沟底的松散物质被卷走一大截，堆到了沟口外，埋了村子和田' : ''}`;
      if (a.o.kind === b.o.kind) lines.push(`两条沟都是<b>${a.o.name}</b>——${tail(a.o)}。`); else S.u.forEach((st, i) => lines.push(`${NAMES[i]}：<b>${st.o.name}</b>——${tail(st.o)}。`));
      S.rain = null; W_?.ui.status(lines.join('') + need()); place(); readNow(); drawLog();
    };
    const cycle = (i, what) => { if (S.rain) return; const st = S.u[i]; st[what] = !st[what]; st.o = null; st.f = 0; st.s = 0; S.changed++; L[i].out.setOn(false); L[i].bad.setOn(false); build(units[i]); place(); readNow(); W_?.ui.status(`${NAMES[i]}换成了：${cond(st)}。再下一场雨看看。`); };
    const renew = (patch) => { const same = S.u[1].steep === patch.steep && S.u[1].loose === patch.loose; S.rain = null; S.t = 0; S.u.forEach((st) => Object.assign(st, patch, { o: null, f: 0, s: 0, ebb: 1, adv: 0, shown: false })); L.forEach((l) => { l.out.setOn(false); l.bad.setOn(false); }); (same ? pose : build)(units[1]); place(); };          // pair 用；条件没变就不重建
    const resetAll = () => { S.u = init(); S.rain = null; S.t = 0; S.said = {}; S.got = new Set(); S.guess = null; S.changed = 0; S.seen = new Set(); S.first = true; L.forEach((l) => { l.out.setOn(false); l.bad.setOn(false); }); units.forEach(build); if (W_) { W_.tb.clear(); const g = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 }); W_.guess.el.replaceWith(g.el); W_.guess = g; W_.ui.relock?.(); } place(); readNow(); drawLog(); };

    place(); if (pair) units[0].g.visible = false;

    return {
      debug: { renew, S, rain, cycle, resetAll, units, qa: [
        { name: '短时暴雨（左边泥石流，右边山洪）', run: () => rain('storm'), wait: 10 },
        { name: '左边换成平缓', run: () => cycle(0, 'steep'), wait: 1 },
        { name: '再下暴雨（左边浑水流下）', run: () => rain('storm'), wait: 10 },
        { name: '左边换回陡', run: () => cycle(0, 'steep'), wait: 1 },
        { name: '连绵小雨', run: () => rain('drizzle'), wait: 10 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.4, d: 0.13, h: 0.15 },
      view: { elev: 24, azim: -11, lookY: 0.42, frameMargin: 1.03 },
      mount(ui) {
        const acts = buttons([{ text: '下一场短时暴雨', onClick: () => rain('storm') }, { text: '下一场连绵小雨', ghost: true, onClick: () => rain('drizzle') }, { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START); } }]);
        const guess = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 });
        const read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' }), tb = table(['沟', '条件', '结果']);
        const pick = smallPick(units.map((U) => [NAMES[U.i], [L[U.i].bSteep, L[U.i].bLoose]]), [bStorm, bDrizzle]);
        ui.controls.append(h('div', { class: 'bar-title' }, '两条沟现在'), read, acts.el, pick.el, guess.el, h('div', { class: 'note' }, (small() ? '用上面的按钮' : '点沟上的按钮') + '换条件：沟谷陡或平缓；松散物质多或少。课本说暴雨或冰雪消融都能激发泥石流，这里只做了下雨。'));
        ui.data.append(h('div', { class: 'bar-title' }, '试过的几次'), tb.el, h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W_ = { ui, pick, read, log, tb, guess };
        ui.status(START); readNow(); drawLog();
      },
      update(dt) {
        labels.forEach((l) => l.tick(dt));
        const storm = S.rain === 'storm', on = S.rain && S.t < (storm ? 4.2 : 6.5);
        S.rainK += ((on ? (storm ? 1 : 0.32) : 0) - S.rainK) * Math.min(1, dt * 2.2); S.storm += ((on && storm ? 1 : 0) - S.storm) * Math.min(1, dt * 2.2); cloud.uni.cover.value = clamp(S.rainK * 2.2, 0, 1); cloud.mesh.visible = S.rainK > 0.01; cloud.uni.wet.value = 0.35 + 0.6 * S.storm; cloud.uni.t.value += dt; if (cloud.mesh.visible) { cloud.pace(dt); cloudAside(cloud.mesh); } W_?.pick.sync();
        rainM.count = Math.round(NR * S.rainK); if (rainM.count) { const v = 0.2 + 0.2 * S.storm; for (let k = 0; k < rainM.count; k++) { const d = drops[k]; d.y -= dt * v; if (d.y < 0.03) d.y = 0.18; o3.position.set(d.x, d.y, d.z); o3.updateMatrix(); rainM.setMatrixAt(k, o3.matrix); } rainM.instanceMatrix.needsUpdate = true; }
        if (!S.rain) { S.u.forEach((st, i) => { if (st.o && st.ebb > 0.3) { if (st.o.kind !== 'debris') st.adv += dt * KIND[st.o.kind].v * 0.6; st.ebb = Math.max(0.3, st.ebb - dt / 2.5); pose(units[i]); } }); return; }
        S.t += dt; const t0 = storm ? 1.1 : 2.2;          // 雨下了一会儿，沟里才有水
        S.u.forEach((st, i) => {
          const k = KIND[st.o.kind], U = units[i]; if (S.t < t0) return;
          const deb = st.o.kind === 'debris', v = k.v * (st.steep ? 1 : 0.8) * (deb ? 0.8 + 0.55 * Math.max(0, Math.sin(S.t * 3.4)) : 1);          // 泥石流一阵一阵地往下涌
          st.adv += dt * v; if (st.f < 1) st.f = Math.min(1, st.f + dt * v / W);
          const reach = st.f * W > UM; if (reach && (st.o.kind === 'debris' || st.o.kind === 'flood') && st.s < 1) st.s = Math.min(1, st.s + dt / (deb ? 2.4 * (0.5 + st.s) : 1.6));
          if (reach && !st.shown) { st.shown = true; (st.o.kind === 'debris' ? L[i].bad : L[i].out).setText(st.o.name).setOn(true); }
          pose(U);
        });
        if (S.u.every((st) => st.f >= 1 && (st.s >= 1 || (st.o.kind !== 'debris' && st.o.kind !== 'flood'))) && S.t > t0 + 1) { S.u.forEach((st) => (st.shown = false)); finish(); }
      },
    };
  },
};
