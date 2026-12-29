// 高中地理 必修第一册 第五章第二节 土壤 · 土壤是怎么长出来的（课本第 89–92 页，图 5.17 森林土壤剖面示意及各土层特点）。
//
// 一个问题（课本这一节开头问的）：亚马孙雨林长得那么茂盛，林下的土壤拿来种地，为什么反而贫瘠？
// 两根土柱并排（从地面往下切出来的剖面，像课本图 5.17），一打开都只有成土母质（岩石风化出来的碎屑，下面是母岩）。学生亲手做的：
//   1. 拖时间：母质上长出植被，枯枝落叶变成腐殖质，水往下渗把矿物质从上面带到下面——土层一层层分出来，旁边写上名字。
//   2. 给每根土柱定条件：气候（冷湿、湿热、干旱高温）、有没有植被（点土柱上的按钮换）；两根并排比腐殖质层多厚、淋溶和淀积多强。
//   3. 砍掉森林、开垦种地：看腐殖质一年年少下去——湿热的那根几年就所剩无几，冷湿的那根慢得多。
// 教学示意：各层多厚、变得多快是示意的数（见 kit/soil.js），只保证课本说的关系成立；树、庄稼和土柱不成比例。
import { small, smallPick } from './kit/smallpick.js';
import * as THREE from 'three';
import { seg, slider, buttons } from './kit/ui.js';
import { airLabel, faceLabel, noteBadge, textTex } from './kit/labels.js';
import { rockTextures } from './kit/strata.js';
import { h } from '../ui/Panel.js';
import { CLIMATES, profile, solum } from './kit/soil.js';

const CW = 0.13, CD = 0.09, YG = 0.195, MM = 0.1, PXM = 3000;          // 土柱宽、进深；地面多高；1 米画多长
const X0 = [-0.2, 0.012], TMAX = 1200, TILL_D = 0.2;          // 两根土柱的左边在哪；时间最多拖到多少年；耕作层多厚（米）
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const TH = 0.005;          // 一层有半厘米厚才算“有了”：土柱上的名字、读数、提示都用这一个数
const lerpC = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const LOOK = {          // 各层的颜色（冷湿、湿热、干旱高温）
  coldwet: { A: [43, 38, 34], E: [200, 191, 168], B: [142, 96, 64] }, hotwet: { A: [60, 44, 34], E: [219, 186, 140], B: [181, 73, 47] }, dryhot: { A: [92, 74, 56], E: [214, 199, 160], B: [176, 138, 94] },
};
const NAMES = ['左边这根', '右边这根'];
const ASK = ['先猜一下（可以不猜）：把两边的森林都砍掉、开垦种地，哪边的土壤先变贫瘠？', ['湿热的那边', '冷湿的那边', '一样快']];
const START = '两根土柱，现在都只有岩石风化出来的碎屑——<b>成土母质</b>（下面是母岩）：左边在冷湿的地方，右边在湿热的地方。<b>拖时间</b>（或点“让时间过去”），看土壤怎么一层层长出来。';
const GOALS = [['time', '让时间过去 600 年以上'], ['climate', '两根都有植被、气候不同，并排比一比'], ['nobio', '把一根换成没有植被，看 300 年以后'], ['clear', '在湿热的那根上砍掉森林、开垦 20 年以上']];

export default {
  id: 'soil',
  fig: '图5.17',
  title: '土壤是怎么长出来的',
  flow: 'explore',
  ask: '亚马孙雨林长得那么茂盛，林下的土壤拿来种地，为什么反而贫瘠？',
  need: '从成土母质开始，拖时间看土层一层层长出来；给两根土柱换气候、换有没有植被，并排比；再砍掉森林开垦，看哪边的腐殖质少得快',
  conclusion: {
    page: 95,
    quote: '生物是影响土壤发育的最基本也是最活跃的因素，没有生物的作用，就不可能形成土壤。……冷湿环境有利于土壤有机质积累，而干旱、高温地区土壤有机质积累少。亚马孙河流域因高温多雨，自然土壤失去热带雨林保护时，有机质快速分解，营养元素被淋溶。……在上述成土因素综合作用下，土壤发育的时间越长，土壤层越厚，土层分化越明显。',
    why: '土壤是在岩石风化出的碎屑（成土母质）上，由生物、气候、地貌、时间共同作用长出来的。枯枝落叶变成腐殖质，同时又被微生物分解：冷湿的地方分解得慢，腐殖质越积越厚；湿热的地方长得旺、分解得更快，积不下多少，雨水又把养分往下淋。雨林的养分大多在活着的树和薄薄一层落叶里循环，森林一砍，来源断了，剩下的腐殖质很快分解、淋失掉，所以用来种地反而贫瘠。',
    src: '课本第 91–92 页 · 第五章 第二节 土壤',
  },

  create({ tag }) {
    const group = new THREE.Group(), block = new THREE.Group(); group.add(block);
    const init = () => [{ climate: 'coldwet', veg: 'forest', cleared: null }, { climate: 'hotwet', veg: 'forest', cleared: null }];
    const S = { u: init(), t: 0, play: false, said: {}, got: new Set(), guess: null, changed: 0 };
    let W_ = null;
    const prof = (i, t = S.t) => profile({ ...S.u[i], t });

    const rnd = (s0) => { let s = s0; return () => ((s = s * 16807 % 2147483647) / 2147483647); };
    const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    // ---- 一根土柱 ----
    const VH = YG + 0.002, cols = [0, 1].map((i) => {
      const g = new THREE.Group(); g.position.x = X0[i]; block.add(g);
      const c = document.createElement('canvas'); c.width = Math.round(CW * PXM); c.height = Math.round(VH * PXM); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14, side: THREE.DoubleSide });
      const face = (w, rotY, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, YG).translate(0, YG / 2, 0), mat); m.rotation.y = rotY; m.position.set(x, 0, z); m.raycast = () => {}; g.add(m); const uv = m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) * YG / VH); return m; };
      face(CW, 0, CW / 2, CD / 2); [face(CW, Math.PI, CW / 2, -CD / 2), face(CD, Math.PI / 2, CW, 0), face(CD, -Math.PI / 2, 0, 0)].forEach((m) => { const uv = m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, 0.36 + uv.getX(k) * 0.6); });          // 侧面、背面只取贴图中间那一段（左边那条刻度和字不带过去）
      const topC = document.createElement('canvas'); topC.width = 208; topC.height = 144; const topT = new THREE.CanvasTexture(topC); topT.colorSpace = THREE.SRGBColorSpace;
      const top = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), new THREE.MeshLambertMaterial({ map: topT })); top.rotation.x = -Math.PI / 2; top.position.set(CW / 2, YG, 0); top.raycast = () => {}; g.add(top);
      { const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CD), new THREE.MeshBasicMaterial({ color: 0x4a3226, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.set(CW / 2, 0.0004, 0); m.raycast = () => {}; g.add(m); }
      // 树、庄稼
      const r = rnd(13 + i * 7), sites = Array.from({ length: 12 }, (_, k) => [0.014 + (k % 4) * 0.034 + (r() - 0.5) * 0.012, -CD / 2 + 0.014 + Math.floor(k / 4) * 0.03 + (r() - 0.5) * 0.01, 0.8 + r() * 0.5]);
      const treeG = new THREE.Group(); g.add(treeG);
      const trees = sites.map(([x, z, k]) => { const t = new THREE.Group(), trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0018, 0.012, 6).translate(0, 0.006, 0), new THREE.MeshLambertMaterial({ color: 0x6b4a30 })), crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.011, 1).scale(1, 1.15, 1).translate(0, 0.021, 0), new THREE.MeshLambertMaterial({ color: 0x3f7a46 })); trunk.raycast = crown.raycast = () => {}; t.add(trunk, crown); t.position.set(x, YG, z); t.userData = { k, crown }; treeG.add(t); return t; });
      const crops = new THREE.InstancedMesh(new THREE.ConeGeometry(0.0022, 0.007, 5).translate(0, 0.0035, 0), new THREE.MeshLambertMaterial({ color: 0x8fb84a }), 40), o = new THREE.Object3D(); for (let k = 0; k < 40; k++) { o.position.set(0.01 + (k % 8) * 0.0158, YG, -CD / 2 + 0.012 + Math.floor(k / 8) * 0.0165); o.updateMatrix(); crops.setMatrixAt(k, o.matrix); } crops.raycast = () => {}; crops.visible = false; g.add(crops);
      // 往下渗的水：一颗颗小水珠，从腐殖质层往下走到淀积层
      const NP = 26, perc = new THREE.InstancedMesh(new THREE.CircleGeometry(0.0011, 10), new THREE.MeshBasicMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.85, depthWrite: false }), NP), drops = Array.from({ length: NP }, (_, k) => ({ x: 0.012 + hash2(k, i + 1) * (CW - 0.024), ph: hash2(k, i + 5), v: 0.7 + hash2(k, 9) * 0.6 })); perc.raycast = () => {}; perc.frustumCulled = false; perc.position.z = CD / 2 + 0.0012; perc.renderOrder = 6; g.add(perc);
      // 雨
      const NR = 70, rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0004, 0.007, 0.0004), new THREE.MeshBasicMaterial({ color: 0x9fc4e6, transparent: true, opacity: 0.7 }), NR), rd = Array.from({ length: NR }, (_, k) => ({ x: hash2(k, 21 + i) * CW, z: -CD / 2 + hash2(k, 23) * CD, y: hash2(k, 27) })); rain.raycast = () => {}; rain.frustumCulled = false; rain.userData.noFrame = true; g.add(rain);
      // 各层的名字：写在土柱右边，一道短线连到那一层（和课本那张图一样）
      const names = Array.from({ length: 7 }, () => { const l = faceLabel(g, '母岩层', { z: CD / 2, h: 0.0112, color: '#3a2a16', stroke: 'rgba(255,250,238,0.9)' }), tick = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0007).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: 0x5a4632 })); tick.raycast = () => {}; tick.position.z = CD / 2 + 0.0008; g.add(tick); return { l, tick, text: '' }; });
      return { i, g, c, tex, topC, topT, trees, treeG, crops, perc, drops, rain, rd, names, sig: '' };
    });
    // left：名字写在土柱左边（左边那根的右边紧挨着另一根土柱，写不下）
    const setName = (n, text, yMid, yAt, left) => { if (n.text !== text) { const { tex, aspect } = textTex(text, { color: '#3a2a16', stroke: 'rgba(255,250,238,0.9)', strokeW: 8 }); n.l.material.map = tex; n.l.material.needsUpdate = true; n.l.geometry.dispose(); n.l.geometry = new THREE.PlaneGeometry(0.0112 * aspect, 0.0112); n.w = 0.0112 * aspect; n.text = text; } n.l.visible = n.tick.visible = true; n.l.position.set(left ? -0.0085 - n.w / 2 : CW + 0.0085 + n.w / 2, yAt, CD / 2 + 0.0008); n.tick.position.set(left ? 0.004 : CW - 0.004, yMid, CD / 2 + 0.0008); n.tick.rotation.z = left ? Math.PI - Math.atan2(yAt - yMid, 0.0115) : Math.atan2(yAt - yMid, 0.0115); n.tick.scale.x = Math.hypot(0.0115, yAt - yMid); };

    const draw = (U) => {          // 按现在的年份、条件把这根土柱画出来
      const st = S.u[U.i], p = prof(U.i), L = LOOK[st.climate], g = U.c.getContext('2d'), w = U.c.width, hh = U.c.height, PY = (d) => (VH - YG) * PXM + d * MM * PXM, r = rnd(5 + U.i);
      const p0 = p.tilled ? profile({ ...st, t: st.cleared, cleared: null }) : p;          // 开垦以前长成的样子（耕作层下面的自然土层照旧）
      g.fillStyle = g.createPattern(rockTextures('granite').map.image, 'repeat'); g.fillRect(0, 0, w, hh); g.fillStyle = 'rgba(70,66,62,0.28)'; g.fillRect(0, 0, w, hh);          // 母岩
      const wav = (d, k) => PY(d) + Math.sin(k * 0.045 + d * 40) * 3 + Math.sin(k * 0.11 + d * 17) * 1.6, band = (d0, d1, fill) => { if (d1 - d0 < 0.002) return; g.fillStyle = fill; g.beginPath(); for (let k = 0; k <= w; k += 6) g.lineTo(k, d0 <= 0 ? PY(0) : wav(d0, k)); for (let k = w; k >= 0; k -= 6) g.lineTo(k, wav(d1, k)); g.closePath(); g.fill(); };
      const speck = (d0, d1, n, col, rmax, flat = 1) => { for (let k = 0; k < n; k++) { const x = r() * w, y = PY(d0) + r() * (PY(d1) - PY(d0)); g.fillStyle = col(r()); g.beginPath(); g.ellipse(x, y, 1 + r() * rmax, (1 + r() * rmax) * flat, r() * 3, 0, 6.3); g.fill(); } };
      let d = 0; const lay = [];          // [名字, 顶, 底]
      const cTop = p0.O + p0.A + p0.E + p0.B;
      if (p.depth > 0.004) { band(Math.min(cTop, p.depth), p.depth, css([184, 166, 136])); speck(Math.min(cTop, p.depth), p.depth, Math.round(260 * (p.depth - cTop)) + 4, (q) => css([120 + q * 50, 112 + q * 44, 100 + q * 36], 0.85), 7, 0.7); lay.push(['母质层', Math.min(cTop, p.depth), p.depth]); }          // 母质层：疏松的风化碎屑
      if (p0.A > 0.002) {
        const hk = clamp(p0.A / 0.06, 0.75, 1), Acol = lerpC(L.E, L.A, hk);
        d = p0.O + p0.A + p0.E; if (p0.B > 0.002) { band(d, d + p0.B, css(L.B)); speck(d, d + p0.B, 60, (q) => css(lerpC(L.B, [60, 30, 20], q * 0.5), 0.5), 2.2); if (p0.B >= TH) lay.push(['淀积层', d, d + p0.B]); }
        d = p0.O + p0.A; if (p0.E > 0.002) { band(d, d + p0.E, css(L.E)); speck(d, d + p0.E, 50, (q) => css(lerpC(L.E, [255, 255, 255], q * 0.5), 0.5), 2); if (p0.E >= TH) lay.push(['淋溶层', d, d + p0.E]); }
        band(p0.O, p0.O + p0.A, css(Acol)); speck(p0.O, p0.O + p0.A, 50, (q) => css(lerpC(Acol, [20, 16, 12], q * 0.6), 0.5), 2.4); if (p0.A >= TH) lay.push(['腐殖质层', p0.O, p0.O + p0.A]);
        if (!p.tilled && p0.O > 0.002) { band(0, p0.O, css([74, 52, 34])); speck(0, p0.O, 70, (q) => css([150 + q * 60, 96 + q * 40, 40 + q * 20], 0.9), 3.2, 0.45); if (p0.O >= TH) lay.push(['有机层', 0, p0.O]); }
        if (!p.tilled) { g.strokeStyle = 'rgba(58,38,22,0.75)'; const rd = Math.min(p.depth - 0.01, p0.O + p0.A + p0.E * 0.8 + 0.06); for (let k = 0; k < 9; k++) { let x = w * (0.08 + 0.105 * k) + (r() - 0.5) * 16, y = PY(0); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); for (let q = 1; q <= 6; q++) { x += (r() - 0.5) * 22; y = PY(rd * q / 6 * (0.6 + 0.4 * r())); g.lineTo(x, y); g.lineWidth = 2.4 - q * 0.3; } g.stroke(); } }          // 树根
        if (p.tilled) {          // 耕作层、犁底层盖在上面
          const td = Math.min(TILL_D, p.depth - 0.03), tcol = lerpC(L.E, L.A, clamp(p.A / td / 0.7, 0.1, 1));          // 耕作层：20 厘米厚的一层里掺着多少腐殖质，就有多深的颜色
          band(0, td, css(tcol)); speck(0, td, 70, (q) => css(lerpC(tcol, [30, 22, 16], q * 0.5), 0.45), 2.2); band(td, td + 0.03, css(lerpC(tcol, [234, 222, 200], 0.5))); g.strokeStyle = 'rgba(40,28,18,0.5)'; g.lineWidth = 1.2; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(0, PY(td + 0.004 + q * 0.007)); g.lineTo(w, PY(td + 0.004 + q * 0.007)); g.stroke(); }
          lay.length = 0;          // 开垦以后按课本图 5.18 的叫法：耕作层、犁底层，下面统称自然土层
          lay.push(['自然土层', td + 0.03, p.depth], ['犁底层', td, td + 0.03], ['耕作层', 0, td]);
        }
      }
      lay.push(['母岩层', p.depth, (YG - 0.002) / MM]);
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.fillStyle = '#fff'; g.lineWidth = 2; g.font = '600 17px "PingFang SC", sans-serif'; g.textBaseline = 'middle';          // 深度刻度：每 20 厘米一格
      for (let q = 1; q * 0.2 < YG / MM - 0.05; q++) { const y = PY(q * 0.2); g.beginPath(); g.moveTo(0, y); g.lineTo(q % 5 === 0 ? 18 : 10, y); g.stroke(); if (q === 1 || q % 5 === 0) { g.strokeStyle = 'rgba(30,22,14,0.8)'; g.lineWidth = 4; g.strokeText(q === 1 ? '20 厘米' : `${q / 5} 米`, 22, y); g.fillText(q === 1 ? '20 厘米' : `${q / 5} 米`, 22, y); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; } }
      U.tex.needsUpdate = true;
      // 名字：从上往下排，挤的时候往下错开
      lay.sort((a, b) => a[1] - b[1]); let lastY = 9; U.names.forEach((n) => (n.l.visible = n.tick.visible = false));
      const upper = lay.filter(([n]) => ['有机层', '腐殖质层', '淋溶层', '淀积层'].includes(n)); if (upper.length >= 3 && upper.reduce((s2, [, a, b]) => s2 + b - a, 0) < 0.06) { const a = Math.min(...upper.map((q) => q[1])), b = Math.max(...upper.map((q) => q[2])); upper.forEach((q) => lay.splice(lay.indexOf(q), 1)); lay.push(['上面几层都很薄', a, b]); lay.sort((x, y) => x[1] - y[1]); }
      lay.forEach(([name, a, b], k) => { const yMid = YG - (a + b) / 2 * MM, yAt = Math.min(yMid, lastY - 0.0138); lastY = yAt; setName(U.names[k], name, yMid, Math.max(0.006, yAt), U.i === 0); });
      // 地面、树、庄稼
      const tg = U.topC.getContext('2d'), mature = st.veg === 'forest' && !p.tilled ? 1 - Math.exp(-Math.max(0, S.t - 15) / 50) : 0, rr = rnd(3 + U.i), green = CLIMATES[st.climate].grow;
      tg.fillStyle = p.tilled ? '#a98a5c' : mature > 0.05 ? css(lerpC([150, 146, 140], st.climate === 'dryhot' ? [196, 176, 128] : [88, 70, 44], mature)) : '#96928c'; tg.fillRect(0, 0, 208, 144);
      for (let k = 0; k < 500; k++) { tg.fillStyle = p.tilled ? `rgba(90,70,44,${0.2 + rr() * 0.25})` : mature > 0.05 ? css([70 + rr() * 110, 80 + rr() * 60, 30 + rr() * 30], 0.5 * mature) : `rgba(70,68,66,${0.15 + rr() * 0.25})`; tg.fillRect(rr() * 208, rr() * 144, 2 + rr() * 5, 1.5 + rr() * 3); }
      if (p.tilled) { tg.strokeStyle = 'rgba(70,52,32,0.55)'; tg.lineWidth = 3; for (let k = 0; k < 6; k++) { tg.beginPath(); tg.moveTo(0, 12 + k * 26); tg.lineTo(208, 12 + k * 26); tg.stroke(); } }
      U.topT.needsUpdate = true;
      const n = Math.round(clamp(green, 0, 1.6) / 1.6 * 12);
      U.trees.forEach((t, k) => { const on = mature > 0.03 && k < Math.max(n, st.climate === 'dryhot' ? 2 : 0); t.visible = on; if (on) { const s = mature * t.userData.k * (st.climate === 'hotwet' ? 1.25 : st.climate === 'dryhot' ? 0.55 : 1); t.scale.set(Math.max(0.05, s), Math.max(0.05, s) * (st.climate === 'dryhot' ? 0.5 : 1), Math.max(0.05, s)); t.userData.crown.material.color.setHex(st.climate === 'hotwet' ? 0x2f7d3c : st.climate === 'dryhot' ? 0x8a9a5a : 0x3f6e56); } });
      U.crops.visible = p.tilled; if (p.tilled) U.crops.material.color.setHex(clamp(p.A / Math.max(0.02, p0.A), 0, 1) > 0.4 ? 0x7fb244 : 0xb8b060);          // 腐殖质少了，庄稼发黄
      U.p = p; U.p0 = p0;
    };

    // ---- 影子、标签、按钮 ----
    { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 64, 0, 128, 64, 128); gr.addColorStop(0, 'rgba(60,45,30,0.4)'); gr.addColorStop(0.7, 'rgba(60,45,30,0.12)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, CD * 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-0.01, 0.0006, 0); m.raycast = () => {}; m.userData.noFrame = true; group.add(m); }
    { const fb = new THREE.Mesh(new THREE.BoxGeometry(0.4, YG + 0.1, CD), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); fb.position.set(-0.01, (YG + 0.1) / 2, 0); fb.raycast = () => {}; group.add(fb); }          // 取景时把土柱上面放按钮、写年份的地方也算进去
    const tScale = noteBadge(tag, '教学示意：土柱是从地面往下切出来的剖面，深度按比例画（刻度一格 20 厘米）；一开始就有 1.3 米厚的成土母质（岩石风化成母质要长得多的时间，这里不演）；各层多厚、变得多快是示意的数，只保证课本说的关系成立（冷湿有利于有机质积累，湿热淋溶强、土壤形成得快，时间越长土层越厚、分化越明显，没有生物成不了土壤）；这里用“没有植被”代表没有生物的作用；树、庄稼和土柱不成比例；蓝色的小水珠表示往下渗的水');
    const tYear = airLabel(block, '', { h: 0.0125, color: '#2c3245', dim: 0 });
    const B_ = cols.map((U) => ({ clim: tag('', 'view', () => cycle(U.i, 'climate')), veg: tag('', 'view', () => cycle(U.i, 'veg')), cut: tag('', 'view', () => clear(U.i)), say: airLabel(U.g, '', { h: 0.0098, color: '#a8341f', dim: 0, icon: 'warn' }) }));
    B_.forEach((b) => { b.say.userData.on = b.say.userData.want = 0; b.say.material.opacity = 0; b.say.visible = false; });
    const bPlay = tag('', 'view', () => setPlay(!S.play));
    const place = () => {
      cols.forEach((U) => { const st = S.u[U.i], b = B_[U.i], p = U.p;
        b.clim.loc(U.g, 0.03, YG + 0.066, -CD / 2).text(`气候：${CLIMATES[st.climate].name} <i>换</i>`); b.veg.loc(U.g, 0.1, YG + 0.066, -CD / 2).text(`植被：${st.veg === 'none' ? '没有' : p.tilled ? '庄稼' : '有'} <i>换</i>`);
        b.cut.loc(U.g, CW / 2, YG + 0.05, CD / 2).text(p.tilled ? '回到开垦之前' : '砍掉森林，开垦种地').show(p.tilled || (p.soil && S.t >= 50));
        b.say.position.set(CW / 2, YG + 0.018, CD / 2 + 0.004); });
      tYear.position.set(-0.008, YG + 0.092, 0); tYear.setText(S.t ? `过了 ${S.t} 年` : '只有成土母质'); bPlay.loc(block, -0.008, YG + 0.08, 0).text(S.play ? '停一下' : '让时间过去'); tScale.loc(block, X0[0] + 0.02, -0.006, CD / 2 + 0.012);
    };

    // ---- 侧栏 ----
    const cm = (x) => (x * 100).toFixed(x > 0 && x < 0.0095 ? 1 : 0), cm1 = (x) => (x * 100).toFixed(1), tilledAt = (i) => cols[i].p.tilled;
    const cond = (i) => { const st = S.u[i]; return `${CLIMATES[st.climate].name}，${st.veg === 'none' ? '没有植被' : tilledAt(i) ? '已开垦' : '有植被'}`; };
    const line = (i) => {
      const st = S.u[i], p = cols[i].p, p0 = cols[i].p0;
      if (st.veg === 'none') return S.t ? '还是只有成土母质，没有腐殖质，<b>还不是土壤</b>' : '只有成土母质';
      if (p.tilled) { const yrs = S.t - st.cleared; return yrs ? `开垦 ${yrs} 年：土里的腐殖质只剩开垦时的 <b>${Math.round(p.A / Math.max(0.001, p0.A) * 100)}%</b>（相当于 ${cm1(p.A)} 厘米厚的腐殖质层，开垦时 ${cm1(p0.A)} 厘米）` : `刚开垦：腐殖质层 ${cm1(p0.A)} 厘米`; }
      if (p.A < TH) return S.t > 10 ? '成土母质上刚开始长植被' : '只有成土母质';
      return `腐殖质层 <b>${cm(p.A)} 厘米</b>${p.E >= TH ? `，淋溶层 ${cm(p.E)}、淀积层 ${cm(p.B)} 厘米，土层共 ${cm(solum(p))} 厘米` : '，淋溶层、淀积层还没有分出来'}`;
    };
    const readNow = () => { if (!W_) return; W_.read.innerHTML = `过了 <b>${S.t}</b> 年<br>` + [0, 1].map((i) => `${NAMES[i]}（${cond(i)}）：${line(i)}`).join('<br>') + '<br>厚度是示意的数，用来比较'; };
    const drawLog = () => {
      if (!W_) return;
      const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t)));
      if (S.said.time) r('曾观察到·时间：', S.said.time);
      if (S.said.climate) r('曾观察到·气候：', S.said.climate);
      if (S.said.nobio) r('曾观察到·生物：', S.said.nobio);
      if (S.said.clear) r('曾观察到·砍掉森林：', S.said.clear);
      if (S.guess != null && S.said.both) rows.push(h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：${S.said.both}`)));
      W_.log.replaceChildren(...rows);
      if (!GOALS.some(([k]) => !S.got.has(k))) W_.ui.unlock();
    };
    const need = () => { const left = GOALS.filter(([k]) => !S.got.has(k)).map(([, t]) => t); return left.length ? `还可以试：${left.join('；')}。` : '几种情形你都看过了，可以去<b>对照课本原文</b>了。'; };
    const check = () => {
      const [a, b] = S.u, grown = [0, 1].filter((i) => cols[i].p.soil && !cols[i].p.tilled);
      if (S.t >= 600 && grown.length) { const i = grown[0], q = profile({ ...S.u[i], t: 100, cleared: null }); S.got.add('time'); S.said.time = `${NAMES[i]}（${cond(i)}）100 年时土层 ${cm(solum(q))} 厘米，${S.t} 年时 ${cm(solum(cols[i].p))} 厘米：时间越长，土层越厚，分得越清楚`; }
      if (S.t >= 300 && grown.length === 2 && a.climate !== b.climate) { S.got.add('climate'); S.said.climate = `${S.t} 年：` + [0, 1].map((i) => `${CLIMATES[S.u[i].climate].name}的腐殖质层 ${cm(cols[i].p.A)} 厘米、淀积层 ${cm(cols[i].p.B)} 厘米`).join('，'); }
      if (S.t >= 300 && S.u.some((st) => st.veg === 'none')) { S.got.add('nobio'); S.said.nobio = `没有植被的那根过了 ${S.t} 年还是只有成土母质，成不了土壤`; }
      const till = [0, 1].filter((i) => tilledAt(i) && S.t - S.u[i].cleared >= 20);
      till.forEach((i) => { if (S.u[i].climate === 'hotwet') { S.got.add('clear'); S.said.clear = `湿热的那根开垦 ${S.t - S.u[i].cleared} 年，土里的腐殖质只剩开垦时的 ${Math.round(cols[i].p.A / Math.max(0.001, cols[i].p0.A) * 100)}%`; } });
      if (till.length === 2 && a.climate !== b.climate) { const m = Math.min(...till.map((i) => S.t - S.u[i].cleared)), pct = (i) => Math.round(profile({ ...S.u[i], t: S.u[i].cleared + m }).A / Math.max(0.001, cols[i].p0.A) * 100), hot = [0, 1].find((i) => S.u[i].climate === 'hotwet'); S.said.both = `同样开垦 ${m} 年，` + [0, 1].map((i) => `${CLIMATES[S.u[i].climate].name}的腐殖质还剩 ${pct(i)}%`).join('，') + (hot != null && pct(hot) < pct(1 - hot) ? '——湿热的那边先变贫瘠' : ''); }
      drawLog();
    };
    const describe = () => {
      if (S.t === 0) return `两根土柱，现在都只有岩石风化出来的碎屑——<b>成土母质</b>（土柱上的母质层，下面是母岩）：${[0, 1].map((i) => `${i ? '右边' : '左边'}在${CLIMATES[S.u[i].climate].name}的地方${S.u[i].veg === 'none' ? '、不让它长植被' : ''}`).join('，')}。<b>拖时间</b>（或点“让时间过去”），看土壤怎么一层层长出来。`;
      const [a, b] = S.u, P2 = [cols[0].p, cols[1].p], out = [`过了 ${S.t} 年。`], grown = [0, 1].filter((i) => P2[i].soil && !P2[i].tilled), layered = grown.filter((i) => P2[i].E >= TH), humus = [0, 1].filter((i) => !P2[i].tilled && P2[i].A >= TH);
      const veg = [0, 1].filter((i) => S.u[i].veg === 'forest' && !P2[i].tilled), till = [0, 1].filter((i) => P2[i].tilled), bare = [0, 1].filter((i) => S.u[i].veg === 'none');
      if (veg.length) {
        if (!humus.length) out.push(S.t <= 10 ? '成土母质上还没长出什么。' : '成土母质上刚开始长植被。');
        else if (!layered.length) out.push('母质上长出了植被，枯枝落叶变成<b>腐殖质</b>，最上面有了深色的一层；<b>淋溶层、淀积层还没有分出来</b>，要再过些年。');
        else out.push(`水往下渗，把上面的矿物质带到下面沉淀下来：${layered.length === veg.length ? '' : `${layered.map((i) => NAMES[i]).join('、')}已经`}分出了<b>淋溶层</b>和<b>淀积层</b>。时间越长，土层越厚、分得越清楚。`);
        if (grown.length === 2 && a.climate !== b.climate && S.t >= 300) out.push(`并排比：${[0, 1].map((i) => `${CLIMATES[S.u[i].climate].name}的腐殖质层 ${cm(P2[i].A)} 厘米、淀积层 ${cm(P2[i].B)} 厘米`).join('，')}。${a.climate === 'dryhot' || b.climate === 'dryhot' ? '干旱、高温的地方<b>有机质积累少</b>，腐殖质层很薄。' : '冷湿的环境有利于有机质积累，<b>腐殖质层厚</b>；湿热的地方淋溶作用强，<b>淀积层厚、发红</b>，腐殖质层比冷湿的薄。'}`);
      }
      bare.forEach((i) => out.push(`${NAMES[i]}没有植被：${S.t >= 300 ? `过了 ${S.t} 年还是只有成土母质，没有腐殖质，分不出土层。这里用“没有植被”代表没有生物的作用（植物、动物、微生物）——<b>没有生物的作用，就不可能形成土壤</b>。` : '只有成土母质。多过些年再看。'}`));
      till.forEach((i) => { const yrs = S.t - S.u[i].cleared, pc = Math.round(P2[i].A / Math.max(0.001, cols[i].p0.A) * 100), hot = S.u[i].climate === 'hotwet'; out.push(yrs ? `${NAMES[i]}（${CLIMATES[S.u[i].climate].name}）开垦 ${yrs} 年，土里的腐殖质只剩开垦时的 <b>${pc}%</b>${hot ? '：高温多雨，失去森林保护以后，有机质很快分解，养分被雨水淋走' : S.u[i].climate === 'coldwet' ? '：冷湿的地方分解得慢一些，少得比湿热的慢' : ''}。` : `${NAMES[i]}的森林砍掉了，开垦种地：没有了森林的保护，落到地里的枯枝落叶少了，土里的有机质分解得更快。<b>让时间过去</b>看腐殖质还剩多少（头几十年走得慢一些）；腐殖质少了，耕作层的深色也会跟着淡下去。`); });
      return out.join('');
    };
    const refresh = (pre = '') => { if (pre) S.keep = ''; cols.forEach(draw); place(); readNow(); check(); W_?.ui.status((pre || (S.t < 80 ? S.keep || '' : '')) + describe() + (S.t ? need() : '')); };          // S.keep：“从头再走一遍”这一句，走出几十年以前一直留着

    // ---- 动作 ----
    const setT = (t, ui, pre = '') => { S.t = clamp(Math.round(t / 5) * 5, 0, TMAX); if (ui) S.keep = ''; S.u.forEach((st, i) => { if (st.cleared != null && S.t < st.cleared) { st.cleared = null; B_[i].say.setOn(false); if (!pre) pre = '拖回了开垦以前，森林还在。'; } }); if (!ui) W_?.time.set(S.t); refresh(pre); };
    const setPlay = (on) => { if (on && S.t >= TMAX) { setT(0, false, '时间走到头了，从头再走一遍（开垦过的也回到了开头）。'); S.keep = '时间走到头了，从头再走一遍（开垦过的也回到了开头）。'; } S.play = on; if (W_) W_.playBtn.textContent = S.play ? '停一下' : '让时间过去'; place(); };
    const ORDER = { climate: ['coldwet', 'hotwet', 'dryhot'], veg: ['forest', 'none'] };
    const cycle = (i, what) => { const st = S.u[i], was = st.cleared != null; st[what] = ORDER[what][(ORDER[what].indexOf(st[what]) + 1) % ORDER[what].length]; st.cleared = null; S.changed++; B_[i].say.setOn(false); const like = CLIMATES[st.climate].like; refresh(`${NAMES[i]}换成了：${CLIMATES[st.climate].name}${like ? `（${like}）` : ''}，${st.veg === 'forest' ? '有植被' : '没有植被'}——按这个条件从头算到现在。${was ? '开垦取消了。' : ''}`); };
    const clear = (i) => { const st = S.u[i], p = cols[i].p; if (p.tilled) { st.cleared = null; B_[i].say.setOn(false); refresh(`${NAMES[i]}回到了开垦之前，森林还在。`); } else if (p.soil) { st.cleared = S.t; B_[i].say.setText('森林砍掉了，开垦种地').setOn(true); refresh(); } };
    const resetAll = () => { S.u = init(); S.t = 0; S.play = false; S.said = {}; S.got = new Set(); S.guess = null; S.changed = 0; S.keep = ''; B_.forEach((b) => b.say.setOn(false)); if (W_) { W_.time.set(0); W_.playBtn.textContent = '让时间过去'; const g = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 }); W_.guess.el.replaceWith(g.el); W_.guess = g; W_.ui.relock?.(); } refresh(); };

    refresh();

    return {
      debug: { S, setT, setPlay, cycle, clear, resetAll, cols, qa: [
        { name: '时间拖到 600 年', run: () => setT(600), wait: 1 },
        { name: '右边换成没有植被', run: () => { cycle(1, 'veg'); }, wait: 1 },
        { name: '右边换回有植被', run: () => cycle(1, 'veg'), wait: 1 },
        { name: '右边（湿热）砍掉森林', run: () => clear(1), wait: 1 },
        { name: '再过 30 年', run: () => setT(630), wait: 1 },
        { name: '让时间过去', run: () => setPlay(true), wait: 3 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.4, d: 0.1, h: 0.27 },
      view: { elev: 10, azim: 14, lookY: 0.46, frameMargin: 1.06 },
      mount(ui) {
        const time = slider('过了多少年', { min: 0, max: TMAX, step: 5, value: 0, fmt: (v) => `${v} 年`, onInput: (v) => { setPlay(false); setT(v, true); } });
        const acts = buttons([{ text: '让时间过去', onClick: () => setPlay(!S.play) }, { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START); } }]);
        const pick = smallPick(cols.map((U) => [NAMES[U.i], [B_[U.i].clim, B_[U.i].veg, B_[U.i].cut]]), [bPlay]);
        const guess = seg(...ASK, (_, k) => { S.guess = k; drawLog(); }, { value: -1 });
        const read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
        ui.controls.append(h('div', { class: 'bar-title' }, '两根土柱现在'), read, time.el, acts.el, pick.el, guess.el, h('div', { class: 'note' }, (small() ? '用上面的按钮' : '点土柱上的按钮') + '换条件：气候（冷湿、湿热、干旱高温）；有没有植被；砍掉森林开垦种地。土壤的形成因素还有成土母质和地貌，这里两根土柱的母岩、地形都一样，没有比；土壤的颜色、质地课本另有讲。'));
        ui.data.append(h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W_ = { ui, pick, read, log, time, guess, playBtn: acts.btns[0] };
        refresh();
      },
      update(dt) {
        W_?.pick.sync(); tYear.tick(dt); B_.forEach((b) => b.say.tick(dt));
        if (S.play) { const slow = S.u.some((st) => st.cleared != null && S.t - st.cleared < 60); S.acc = (S.acc || 0) + dt * (slow ? 6 : 60); if (S.acc >= 5) { const n = Math.floor(S.acc / 5) * 5; S.acc -= n; setT(S.t + n); if (S.t >= TMAX) setPlay(false); } }          // 刚开垦的头几十年走得慢一些，看得清
        const T = performance.now() / 1000, o = new THREE.Object3D();
        cols.forEach((U) => {
          const st = S.u[U.i], p = U.p, c = CLIMATES[st.climate], top = (p.tilled ? 0 : p.O), bot = p.O + p.A + p.E + p.B * 0.6, on = p.soil && bot - top > 0.02, n = on ? Math.round(U.drops.length * clamp(c.leach, 0.12, 1)) : 0;
          for (let k = 0; k < n; k++) { const d = U.drops[k], u = (T * 0.11 * d.v * (0.5 + c.leach) + d.ph) % 1; o.position.set(d.x, YG - (top + (bot - top) * u) * MM, 0); o.scale.setScalar(1 - 0.5 * u); o.updateMatrix(); U.perc.setMatrixAt(k, o.matrix); } U.perc.count = n; U.perc.instanceMatrix.needsUpdate = true;
          const nr = Math.round(U.rd.length * (st.climate === 'hotwet' ? 1 : st.climate === 'coldwet' ? 0.4 : 0.05)); o.scale.setScalar(1);
          for (let k = 0; k < nr; k++) { const d = U.rd[k]; d.y = (d.y + dt * 2.2) % 1; o.position.set(d.x, YG + 0.07 - d.y * 0.07, d.z); o.updateMatrix(); U.rain.setMatrixAt(k, o.matrix); } U.rain.count = nr; U.rain.instanceMatrix.needsUpdate = true;
        });
      },
    };
  },
};
