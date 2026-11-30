// Unit 7 Section A 听说的立体书（只给 u7talk 用）：老师自己那本课本翻到第 62–63 页，平放在暖色的书桌上；
// 一条手绘水彩的学校走廊像立体书一样从书页上立起来：后墙、左边带窗花的窗、右边三间教室，都是画好的纸板，第 62 页（左页）正中；1a 的三张图上盖着纸翻盖，
// 四个同学是画出来的立牌（白色纸边），右边一只手拿着话筒。纸板都是平的贴图卡片，不打光、不算阴影，普通电脑也跑得动。
// 子弹时间：画上的颜色退掉，只剩书页上铅笔/墨线那样的线稿（uDrain 0→1）；揭晓时颜色回来。
// 坐标：书页宽 1（一页），书脊在 x = 0；页面上沿在 z = -PH/2（远），下沿在 z = +PH/2（近）；书页面 y ≈ 0。
import * as THREE from 'three';
import { assetUrl } from './assetUrl.js';

export const PW = 1, PH = 2048 / 1450;          // 一页的宽和高（按页图的比例）
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const rnd = (() => { let s = 11; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

// 画上去的纸板：贴图原样显示；uDrain 把颜色退成纸上的线稿（边缘深、其余是纸色），子弹时间用
const DRAIN = { value: 0 };
function cardMaterial(map, { texel = [1 / 1024, 1 / 1024], side = THREE.DoubleSide } = {}) {
  const m = new THREE.MeshBasicMaterial({ map, side, alphaTest: 0.4 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDrain = DRAIN; sh.uniforms.uTexel = { value: new THREE.Vector2(...texel) };
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uDrain; uniform vec2 uTexel;\nvoid main() {')
      .replace('#include <map_fragment>', `#include <map_fragment>
        if (uDrain > 0.001) {
          vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11));
          float lx = dot(texture2D(map, vMapUv + vec2(uTexel.x * 1.5, 0.0)).rgb - texture2D(map, vMapUv - vec2(uTexel.x * 1.5, 0.0)).rgb, vec3(0.33));
          float ly = dot(texture2D(map, vMapUv + vec2(0.0, uTexel.y * 1.5)).rgb - texture2D(map, vMapUv - vec2(0.0, uTexel.y * 1.5)).rgb, vec3(0.33));
          float e = clamp(length(vec2(lx, ly)) * 3.2, 0.0, 1.0);
          vec3 paper = vec3(0.955, 0.94, 0.905), ink = vec3(0.30, 0.29, 0.28);
          vec3 pencil = mix(paper, ink, clamp(e * 0.95 + (1.0 - l) * 0.16, 0.0, 1.0));
          diffuseColor.rgb = mix(c, pencil, uDrain);
        }`);
  };
  return m;
}

/** W：englishWorld；pages：{ left: 页图地址, right: 页图地址 }；paintLeft(ctx, w, h)：在左页上排我们自己的字（1b、1c、1d 那一块） */
export function buildPopup(W, { left, right, paintLeft }) {
  const { scene } = W;
  scene.background = new THREE.Color(0x2b1d14);
  const loader = new THREE.TextureLoader();
  const load = (u, cb) => { const t = loader.load(assetUrl(u), cb); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const root = new THREE.Group(); scene.add(root);

  // 书桌：暖色木纹，四周暗一点
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: (() => { const t = new THREE.CanvasTexture(cv(1024, 1024, (x, w, h) => {
    x.fillStyle = '#7a4a2c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = rnd() * h, a = rnd() * 0.18; x.strokeStyle = `rgba(${rnd() > 0.5 ? '40,20,8' : '160,100,60'},${a})`; x.lineWidth = 1 + rnd() * 5; x.beginPath(); x.moveTo(0, y); for (let xx = 0; xx <= w; xx += 64) x.lineTo(xx, y + Math.sin(xx * 0.004 + i) * 10 + rnd() * 3); x.stroke(); }
    const g = x.createRadialGradient(w / 2, h * 0.45, h * 0.1, w / 2, h / 2, h * 0.75); g.addColorStop(0, 'rgba(255,200,140,.16)'); g.addColorStop(1, 'rgba(10,5,2,.6)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })() }));
  desk.rotation.x = -Math.PI / 2; desk.position.y = -0.045; root.add(desk);

  // 书：两页（有一点弧度，往书脊那里沉下去），下面是纸的厚度
  const pageGeo = (side) => {
    const g = new THREE.PlaneGeometry(PW, PH, 40, 1); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + PW / 2, u = side < 0 ? 1 - x / PW : x / PW;          // u：0 在书脊，1 在外沿
      p.setZ(i, 0.03 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - Math.exp(-u * 14)) - 0.012 * Math.exp(-u * 18)); }
    g.computeVertexNormals(); return g;
  };
  const pageCan = cv(1450, 2048, (x, w, h) => { x.fillStyle = '#f4efe3'; x.fillRect(0, 0, w, h); });
  const leftTex = new THREE.CanvasTexture(pageCan); leftTex.colorSpace = THREE.SRGBColorSpace; leftTex.anisotropy = 8;
  let leftImg = null;
  const redrawLeft = () => { const x = pageCan.getContext('2d'); x.fillStyle = '#f4efe3'; x.fillRect(0, 0, 1450, 2048); if (leftImg) x.drawImage(leftImg, 0, 0, 1450, 2048); paintLeft?.(x, 1450, 2048, !!leftImg); leftTex.needsUpdate = true; };
  { const img = new Image(); img.onload = () => { leftImg = img; redrawLeft(); }; img.onerror = () => redrawLeft(); img.src = assetUrl(left); }
  const rightTex = new THREE.CanvasTexture(cv(1450, 2048, (x, w, h) => { x.fillStyle = '#f4efe3'; x.fillRect(0, 0, w, h); })); rightTex.colorSpace = THREE.SRGBColorSpace; rightTex.anisotropy = 8;
  { const img = new Image(); img.onload = () => { const x = rightTex.image.getContext('2d'); x.drawImage(img, 0, 0, 1450, 2048); rightTex.needsUpdate = true; }; img.src = assetUrl(right); }
  const shade = (tex, side) => new THREE.MeshBasicMaterial({ map: tex, color: 0xf2e9da });
  const pageL = new THREE.Mesh(pageGeo(-1), shade(leftTex)); pageL.rotation.x = -Math.PI / 2; pageL.position.set(-PW / 2, 0, 0); root.add(pageL);
  const pageR = new THREE.Mesh(pageGeo(1), shade(rightTex)); pageR.rotation.x = -Math.PI / 2; pageR.position.set(PW / 2, 0, 0); root.add(pageR);
  // 书脊的阴影（书页往里沉的地方暗一条）
  const gut = new THREE.Mesh(new THREE.PlaneGeometry(0.16, PH), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: new THREE.CanvasTexture(cv(64, 4, (x, w) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(60,40,20,0)'); g.addColorStop(0.5, 'rgba(60,40,20,.35)'); g.addColorStop(1, 'rgba(60,40,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, 4); })) }));
  gut.rotation.x = -Math.PI / 2; gut.position.set(0, 0.003, 0); root.add(gut);
  const edgeT = new THREE.CanvasTexture(cv(256, 32, (x, w, h) => { x.fillStyle = '#e9e0cc'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { x.fillStyle = `rgba(120,100,70,${0.08 + rnd() * 0.12})`; x.fillRect(0, y, w, 1); } }));
  edgeT.colorSpace = THREE.SRGBColorSpace;
  const block = new THREE.Mesh(new THREE.BoxGeometry(PW * 2 + 0.02, 0.04, PH + 0.02), [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshBasicMaterial(i === 2 ? { color: 0xe9e0cc } : { map: edgeT, color: i === 4 ? 0xffffff : 0xd8ccb4 })));
  block.position.y = -0.022; root.add(block);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(PW * 2 + 0.07, 0.012, PH + 0.06), new THREE.MeshBasicMaterial({ color: 0x24497a })); cover.position.y = -0.046; root.add(cover);

  // 纸板贴图（立起来的部分）
  const cards = [];
  // 立起来：绕着底边从平躺转到竖直（k 0→1）；纸板的“底边”在 group 原点
  const fold = (g, flatAxis = 'x', dir = -1) => { const c = { g, k: 0, to: 0, axis: flatAxis, dir, delay: 0 }; cards.push(c); return c; };
  const card = (tex, w, h, { u0 = 0, u1 = 1, v0 = 0, v1 = 1, texel } = {}) => {
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(u1 - u0, v1 - v0); t.offset.set(u0, v0);
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    return new THREE.Mesh(geo, cardMaterial(t, { texel }));
  };

  // 立体书立在第 62 页（左页）正中；书页表面的高度（书页有一点弧度）
  const CX = -PW / 2;
  const pageY = (x) => { const u = Math.abs(x) / PW; return 0.03 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - Math.exp(-u * 14)) - 0.012 * Math.exp(-u * 18); };
  // 后墙：一条走廊往里看；两边的墙：左边窗户（窗花），右边三间教室
  const BACK_Z = -PH / 2 + 0.07, BW = 0.92, BH = BW / 1.5;
  const back = card(load('/english/u7a/pop/back.webp'), BW, BH); const backG = new THREE.Group(); backG.position.set(CX, pageY(CX) + 0.002, BACK_Z); backG.add(back); root.add(backG);
  const backC = fold(backG);
  const SIDE_H = 0.4, SIDE = SIDE_H * 1.5;          // 两边的墙矮一些，整张画都露出来
  const sideCard = (url) => card(load(url), SIDE, SIDE_H);
  const leftWall = sideCard('/english/u7a/pop/left.webp'); const leftG = new THREE.Group(); root.add(leftG);
  leftWall.position.x = -SIDE / 2; leftG.add(leftWall);
  leftG.position.set(CX - BW / 2, pageY(CX - BW / 2) + 0.002, BACK_Z); leftG.rotation.y = 1.35;          // 从后墙左角往前、稍稍往外张开，画面朝里
  const rightWall = sideCard('/english/u7a/pop/right.webp'); const rightG = new THREE.Group(); root.add(rightG);
  rightWall.position.x = SIDE / 2; rightG.add(rightWall);
  rightG.position.set(CX + BW / 2, pageY(CX + BW / 2) + 0.002, BACK_Z); rightG.rotation.y = -1.35;
  const leftC = fold(leftG), rightC = fold(rightG);

  // 1a：课本上 A、B、C 三张图各盖一张纸翻盖（角上留着字母）；翻开时，画出来的演员从这张图的位置站起来
  const flaps = [];
  const flapTex = (letter) => { const t = new THREE.CanvasTexture(cv(512, 270, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#efe6d2'); g.addColorStop(1, '#f7f1e4'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '150,120,80'},${rnd() * 0.07})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3); }
    x.strokeStyle = 'rgba(150,120,80,.45)'; x.lineWidth = 3; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = 'rgba(150,120,80,.18)'; x.fillRect(0, 0, w, 10);          // 合页那一边的折痕
    x.fillStyle = '#2f4f8f'; x.beginPath(); x.arc(40, h - 38, 22, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = '700 28px Helvetica, Arial, sans-serif'; x.textAlign = 'center'; x.fillText(letter, 40, h - 28);
    x.fillStyle = 'rgba(90,70,50,.55)'; x.font = 'italic 600 64px Georgia'; x.fillText('?', w / 2, h / 2 + 22);
  })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  /** rect：页面比例 { u0, u1, v0, v1 }（左页，从页面左上角量） */
  const addFlap = (rect, letter) => {
    const x0 = -PW + rect.u0 * PW, x1 = -PW + rect.u1 * PW, z0 = -PH / 2 + rect.v0 * PH, z1 = -PH / 2 + rect.v1 * PH;
    const w = x1 - x0 + 0.012, d = z1 - z0 + 0.012, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    let y = 0; for (let k = 0; k <= 8; k++) y = Math.max(y, pageY(x0 + (x1 - x0) * k / 8)); y += 0.003;          // 书页是弯的：翻盖按它盖住那一段最高的地方放，不陷进纸里
    const hinge = new THREE.Group(); hinge.position.set(xc, y, z0 - 0.006); root.add(hinge);
    const geo = new THREE.PlaneGeometry(w, d); geo.translate(0, -d / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: flapTex(letter), side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; hinge.add(m);
    const stand = new THREE.Group(); stand.position.set(xc, y - 0.002, zc + d * 0.2); root.add(stand);
    const F = { hinge, stand, open: 0, to: 0, w, d, xc, zc, y, perf: null, fold: fold(stand) };
    flaps.push(F); return F;
  };
  // 课本第 62 页 1a 三张图的位置（页面比例）：A 评弹、B 京剧、C 陕北民歌
  [[0.131, 0.367, 'A'], [0.38, 0.616, 'B'], [0.629, 0.868, 'C']].forEach(([u0, u1, l]) => addFlap({ u0, u1, v0: 0.237, v1: 0.347 }, l));
  // 演员：站在翻开的那张图上（高度按图的大小，太宽的按宽度缩）
  const placePerformer = (i, url, meta, k, h = 0.3) => {
    const F = flaps[i], t = load(url), f = meta.frames[k];
    const c = t.clone(); c.repeat.set(f.w / meta.W, 1); c.offset.set(f.x / meta.W, 0); c.needsUpdate = true;
    const scale = Math.min(h / meta.bodyH[k], (F.w * 1.05) / f.w);
    const geo = new THREE.PlaneGeometry(f.w * scale, meta.H * scale); geo.translate((f.w / 2 - f.cx) * scale, meta.H * scale / 2 - (meta.H - meta.foot) * scale, 0);
    const m = new THREE.Mesh(geo, cardMaterial(c, { texel: [1 / meta.W, 1 / meta.H] }));
    F.stand.add(m); F.perf = m;
  };

  // 地上的影子：每个立牌底下一团淡淡的影子（不算阴影贴图）
  const blobT = new THREE.CanvasTexture(cv(128, 64, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(70,45,25,.45)'); g.addColorStop(1, 'rgba(70,45,25,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }));
  const blob = (w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.35), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; return m; };

  // 人：一条贴图里几个姿势，换姿势就换贴图的那一段；底边站在书页上
  const people = {};
  const person = (key, url, meta, { x, z, h, yaw = 0 }) => {
    const t = load(url);
    const scale = h / meta.bodyH[0];
    const g = new THREE.Group(); g.position.set(x, pageY(x) + 0.004, z); g.rotation.y = yaw; root.add(g);
    const sh = blob(0.22); sh.position.z = 0.02; g.add(sh);
    const tex = meta.frames.map((f) => { const c = t.clone(); c.repeat.set(f.w / meta.W, 1); c.offset.set(f.x / meta.W, 0); c.needsUpdate = true; return c; });
    const mat = cardMaterial(tex[0], { texel: [1 / meta.W, 1 / meta.H] });
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const mesh = new THREE.Mesh(geo, mat); const pivot = new THREE.Group(); pivot.add(mesh); g.add(pivot);
    const P = {
      key, g, pivot, mesh, mat, frame: 0, n: meta.frames.length, fold: fold(pivot),
      set(i) { i = Math.max(0, Math.min(meta.frames.length - 1, i)); P.frame = i; const f = meta.frames[i]; mat.map = tex[i];
        mesh.scale.set(f.w * scale, meta.H * scale, 1); mesh.position.set((f.w / 2 - f.cx) * scale, -(meta.H - meta.foot) * scale, 0); },
    };
    P.set(0); people[key] = P; return P;
  };
  // 动画：立起来 / 倒下；翻盖开合
  const ease = (k) => 1 - (1 - k) ** 3;
  W.tick((dt) => {
    for (const c of cards) {
      if (c.delay > 0) { c.delay -= dt; continue; }
      c.k += Math.sign(c.to - c.k) * Math.min(Math.abs(c.to - c.k), dt * 1.4);
      const e = ease(c.k);
      if (c.g === leftG || c.g === rightG) { c.g.rotation.x = 0; c.g.scale.y = Math.max(0.001, e); }          // 两边的墙：从书页里“长”出来（压扁 → 竖直）
      else c.g.rotation.x = -(1 - e) * Math.PI / 2;
      c.g.visible = c.k > 0.002;
    }
    for (const F of flaps) { F.open += (F.to - F.open) * Math.min(1, dt * 2.4); F.hinge.rotation.x = -F.open * 2.55; }
  });
  const rise = (list, stagger = 0.12) => list.forEach((c, i) => { c.to = 1; c.delay = i * stagger; });
  const flat = (list) => list.forEach((c) => { c.to = 0; c.delay = 0; });
  const snap = (list, v) => list.forEach((c) => { c.to = v; c.k = v; c.delay = 0; });

  return { root, people, person, flaps, placePerformer, pageY, CX, pageL, pageR, redrawLeft, DRAIN, rise, flat, snap, walls: [backC, leftC, rightC], rightG, leftG, backG, BACK_Z };
}
