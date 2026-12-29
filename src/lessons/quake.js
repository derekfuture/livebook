// 高中地理 必修第一册 第六章第二节 地质灾害 · 地震（课本第 106–107 页，图 6.11 地震构造示意）。
//
// 两段：一、地震是怎么发生的（kit/stressview.js）：挤压、拉张、水平错动三种地应力，学生自己加力，岩层弯曲、积累，超过限度断裂、错位，放出地震波。
// 二、震级和烈度（这个文件）：同一次地震，震级只有一个，为什么有的地方房倒屋塌，有的地方只是晃了晃？
// 课本的图就是模型：图 6.11 那样一块剖开的地块——前面这一面正好切过震源，震中在地面的前沿上。学生亲手做的：
//   1. 拖震源定深浅、选震级，点一下让岩层断开：地震波从震源传开，到哪里哪里的房子晃、坏；震后把破坏程度相近的地方连起来——等震线。
//   2. 两个村子离震中一样远（都是 30 千米）：山村建在基岩上，河边村建在松软的冲积层上，并排比烈度。断层埋在平原的冲积层下面，震中也在冲积层上。
//   3. “你家”可以搬到任何地方，读那里的震中距和烈度。
//   4. 震级不变换震源深度、深度不变换震级，各震一次：每一次记进侧栏的表，规律从自己的记录里看出来。
// 教学示意：烈度怎么算、参照了哪些资料，见 kit/quake.js。水平、竖直同一个比例；房屋、树、地形起伏和断层两侧的错动放大了。
import * as THREE from 'three';
import { seg, slider, buttons, table } from './kit/ui.js';
import { airLabel, faceLabel, groundLabel, noteBadge, textTex } from './kit/labels.js';
import { rockTextures } from './kit/strata.js';
import { h } from '../ui/Panel.js';
import { createStress } from './kit/stressview.js';
import { KM, M_MIN, M_MAX, H_MIN, H_MAX, TANGSHAN, intensityRaw, degree, roman, isoLevel, houseState, FEEL, STATE_NAME } from './kit/quake.js';

const XL = -0.19, XR = 0.19, ZB = -0.09, ZF = 0.09, HB = 0.116;          // 地块：前面这一面（z = ZF）切过震源；HB 是平原的地面（往下 29 千米）
const XF = -0.03;          // 断层（竖直的）：埋在平原的冲积层下面；它西边的岩层相对抬升、东边的相对下降
const XM = (z) => -0.088 - 0.012 * Math.sin(z * 17 + 0.5);          // 山前：往西是基岩露在外面的山地，往东是盖着冲积层的平原
const VMAX = 0.152, PXM = 4000;          // 剖面贴图：画到多高、每米多少像素
const OFF0 = 0.012, SLIP = 0.0046, LBEND = 0.034;          // 断层两侧原来就错开的、这次再错开的（都放大了）、断层附近岩层被拖弯的范围
const E_BOT = [0.026, 0.05, 0.086];          // 东盘各层底面在平原地面以下多深：砂岩、石灰岩、片麻岩；再往下是花岗岩
const KINDS = ['sandstone', 'limestone', 'gneiss', 'granite'];
const VILL = { a: { x: XF - 26 * KM, z: ZF - 15 * KM, name: '山村' }, b: { x: XF + 26 * KM, z: ZF - 15 * KM, name: '河边村' } };          // 两个村子离震中都是 30 千米
const HOME0 = { x: 0.146, z: -0.036 };
const WAVE_V = 0.062, LAMBDA = 0.017;          // 画面里地震波传得多快（米/秒，放快了）、一圈圈隔多远
const RED = 0xd8342c, ISO = 0xffd84a;
const START_S = '岩层在地应力的长期作用下已经弯了。<b>拖震源</b>定深浅、选好震级，再<b>点一下震源</b>，让岩层断开。';
const M0 = 6.8, H0 = 12;          // 一打开的震级、震源深度：这样大小的地震，地块里正好看得到两三圈等震线；震源拖浅、拖深，震中烈度都会变
const ASK = ['先猜一下（可以不猜）：震级不变，震源浅一些，震中的破坏会——', ['更重', '更轻', '一样']];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- 地形：西边的山、山前的缓坡、东边的平原和河 ----
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uy) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uy; };
const fbm = (x, y) => (vnoise(x, y) * 0.5 + vnoise(x * 2.03 + 7.1, y * 2.03 + 3.3) * 0.25 + vnoise(x * 4.1 + 1.7, y * 4.1 + 9.2) * 0.125 + vnoise(x * 8.2 + 5.5, y * 8.2 + 2.1) * 0.0625) / 0.9375;
const riverX = (z) => 0.116 + 0.015 * Math.sin(z * 40 + 0.6) + 0.005 * Math.sin(z * 97 + 2);
const ground = (x, z) => {
  const xm = XM(z);
  if (x >= xm) {          // 平原：山前一道缓坡（洪积扇），河道略低
    const riv = Math.exp(-(((x - riverX(z)) / 0.0042) ** 2));
    return HB + 0.0018 * Math.exp(-(x - xm) / 0.011) + 0.00025 * (fbm(x * 70, z * 70) - 0.5) - 0.0013 * riv;
  }
  const u = (xm - x) / (xm - XL), wx = x + 0.012 * (fbm(x * 18 + 3, z * 18) - 0.5), wz = z + 0.012 * (fbm(x * 18, z * 18 + 5) - 0.5);
  const r = 1 - Math.abs(2 * fbm(wx * 26, wz * 26) - 1), ridge = r * r;          // 一道道山脊、一条条沟
  let y = HB + 0.0018 + sm(0, 0.3, u) * (0.006 + 0.025 * ridge * (0.7 + 0.3 * sm(0.1, 0.7, u)) + 0.003 * fbm(x * 90, z * 90));
  const flat = 1 - sm(0.014, 0.027, Math.hypot(x - VILL.a.x, z - VILL.a.z));          // 山村坐的那块基岩台地
  y = y * (1 - flat) + (HB + 0.0125) * flat;
  return y;
};
const sedThick = (x, z) => sm(0, 0.034, x - XM(z)) * (x < XF ? 0.0055 : 0.009);          // 画面上冲积层画多厚：从山前往平原变厚，断层东边（下降的一盘）更厚。厚度放大了：松软的土层实际只有几十到几百米，按比例画不出来
const softAt = (x, z) => Math.min(1, sedThick(x, z) / 0.0035);          // 场地松软的程度：0 基岩 … 1 厚的冲积层
const epiKm = (x, z) => Math.hypot(x - XF, z - ZF) / KM;

export default {
  id: 'quake',
  fig: '图6.11',
  title: '地震：成因和破坏',
  flow: 'explore',
  ask: '地震是怎么发生的？同一次地震，震级只有一个，为什么有的地方房倒屋塌，有的地方只是晃了晃？',
  need: '先给岩层加力，看它弯到什么时候突然断开；再让岩层断开，看地震波传到哪里、等震线怎么圈；比一比离震中一样远的两个村子；再换震源深度、换震级，各震一次',
  conclusion: {
    page: 110,
    quote: '地壳中的岩层在地应力的长期作用下，会发生倾斜或弯曲。当积累起来的地应力超过岩层所能承受的限度时，岩层便会突然发生断裂或错位，使长期积聚起来的能量急剧地释放出来，并以地震波的形式向四周传播，使地面发生震动，称为地震。地震能量的大小用震级表示。地震时某一地区地面受到的影响和破坏程度用地震烈度表示。一次地震只有一个震级，但可以有多个烈度。地震烈度的大小与震级、震源深度等有直接关系。受地质构造、地面建筑等影响，在震中距相同的地方，地震烈度有时相差很大。',
    why: '岩层受力会慢慢弯曲，能量就攒在弯着的岩层里；力超过了限度，岩层突然断开、弹直，攒的能量一下子放出来，以地震波的形式传向四周（也有一部分用在岩石破裂和摩擦生热上）。挤压、拉张、水平错动，错开的方向不同，积累再突然释放的过程是一样的。震级说的是这一次地震释放了多少能量，只有一个数；烈度说的是某一个地方被破坏成什么样，各处不同。地震波从震源向四周传开，离震源越远越弱，所以一般是震中附近烈度最高、越往外越低，把破坏程度相近的地方连起来就是一圈圈等震线。震级越大、震源越浅，震中附近的烈度越高。松软的冲积层会把震动放大：离震中一样远，建在冲积层上的村子比建在基岩上的破坏更重；房屋结不结实也有影响。',
    src: '课本第 106–107 页 · 第六章 第二节 地质灾害',
  },

  create({ tag }) {
    const group = new THREE.Group(), block = new THREE.Group(); group.add(block);
    const S = { M: M0, h: H0, m0: M0, h0: H0, phase: 'pre', strain: 1, crack: 0, t: 0, ta: 0, shake: 0, home: { ...HOME0 }, drag: null, moved: 0, rec: [], said: {}, guess: null, n: 0, field: null, faceDirty: true, hinted: false };
    let W = null;
    const V = { now: 'form', k: 1 };          // 现在看哪一段：form 怎么发生的，scale 震级和烈度；k 换过去几成了
    const SF = createStress({ tag, goOn: () => show('scale'), onReset: () => { resetAll(); SF.start(); } }); group.add(SF.group); block.visible = false;
    const show = (v) => { if (v === V.now) return; V.now = v; V.k = 0; if (!W) return; W.sect.set(v === 'form' ? 0 : 1); W.paneF.forEach((e) => (e.hidden = v !== 'form')); W.paneS.forEach((e) => (e.hidden = v !== 'scale')); if (v === 'form') SF.start(); else W.ui.status(START_S); };
    const yF = () => HB - S.h * KM;          // 震源在剖面上多高
    const yEpi = ground(XF, ZF);

    // ---- 剖面：岩层一层层，断层两侧错开；断开以前断层附近的岩层被拖弯 ----
    const shift = (x) => (x < XF ? 1 : -1) * (SLIP / 2) * (1 - S.strain * Math.exp(-Math.abs(x - XF) / LBEND));
    const bound = (k, x, st = true) => HB - E_BOT[k] + (x < XF ? OFF0 : 0) + (st ? shift(x) : (x < XF ? 1 : -1) * SLIP / 2) + 0.0007 * Math.sin(x * 55 + k * 2.1);
    const sedBot = (x, st = true, z = ZF) => (x < XM(z) ? VMAX + 0.01 : HB - sedThick(x, z) + (st ? shift(x) : (x < XF ? 1 : -1) * SLIP / 2));
    const alluvium = (() => {          // 冲积层的样子：一层层的沙、泥，夹着卵石
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); let s = 91; const r = () => ((s = s * 16807 % 2147483647) / 2147483647);
      g.fillStyle = '#d8c9a0'; g.fillRect(0, 0, 256, 256);
      for (let y = 6; y < 256; y += 9 + r() * 7) { g.strokeStyle = `rgba(150,128,88,${0.25 + r() * 0.3})`; g.lineWidth = 0.8 + r() * 1.4; g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 1.6); g.stroke(); }
      for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(${120 + r() * 60},${104 + r() * 50},${78 + r() * 40},${0.35 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 2.6, 0.8 + r() * 1.5, 0, 0, 6.3); g.fill(); }
      return c;
    })();
    const mkFace = (wm) => { const c = document.createElement('canvas'); c.width = Math.round(wm * PXM); c.height = Math.round(VMAX * PXM); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t, g: c.getContext('2d') }; };
    const paintLayers = ({ c, g }, top, lines) => {          // top(k)(px) 给出第 k 层顶面在这一列的高度（米）；从最深的画起
      const pat = (img) => g.createPattern(img, 'repeat'), PY = (y) => (VMAX - y) * PXM;
      g.fillStyle = pat(rockTextures('granite').map.image); g.fillRect(0, 0, c.width, c.height);
      const fills = [alluvium, ...KINDS.slice(0, 3).map((k) => rockTextures(k).map.image)];
      for (let k = 3; k >= 0; k--) {
        g.fillStyle = pat(fills[k]); g.beginPath(); g.moveTo(0, 0);
        for (let px = 0; px <= c.width; px += 3) g.lineTo(px, PY(top[k](px)));
        g.lineTo(c.width, PY(top[k](c.width))); g.lineTo(c.width, 0); g.closePath(); g.fill();          // 这一层的底面往上全涂上，上面的层再盖过去
      }
      const heat = g.createLinearGradient(0, PY(HB), 0, c.height); heat.addColorStop(0, 'rgba(120,52,30,0)'); heat.addColorStop(0.45, 'rgba(120,52,30,0.12)'); heat.addColorStop(1, 'rgba(150,50,24,0.42)'); g.fillStyle = heat; g.fillRect(0, 0, c.width, c.height);          // 越深越热，颜色越暖（和课本的图一样）
      g.strokeStyle = 'rgba(46,34,24,0.5)'; g.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) lines(k, (pts) => { g.beginPath(); pts.forEach(([px, y], i) => (i ? g.lineTo(px, PY(y)) : g.moveTo(px, PY(y)))); g.stroke(); });
    };
    const front = mkFace(XR - XL), west = mkFace(ZF - ZB), east = mkFace(ZF - ZB);
    const pxF = (x) => (x - XL) * PXM, xOf = (px) => XL + px / PXM, pxFault = pxF(XF);
    const cracks = Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + 0.3, l = 14 + ((i * 37) % 22); return [Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a + 0.25) * l, Math.sin(a + 0.25) * l * 0.8, Math.cos(a - 0.1) * l * 1.7, Math.sin(a - 0.1) * l * 1.5]; });
    const drawFront = () => {
      const { c, g, t } = front, PY = (y) => (VMAX - y) * PXM;
      const side = (px) => (px <= pxFault ? Math.min(xOf(px), XF - 1e-5) : xOf(px));          // 断层这一列：左边算西盘
      paintLayers(front, [(px) => sedBot(side(px)), (px) => bound(0, side(px)), (px) => bound(1, side(px)), (px) => bound(2, side(px))], (k, stroke) => {
        for (const [a, b] of [[k === 3 ? Math.ceil(pxF(XM(ZF))) + 2 : 0, pxFault - 1], [pxFault + 1, c.width]]) { const pts = []; for (let px = a; px <= b; px += 3) pts.push([px, k === 3 ? sedBot(side(px)) : bound(k, side(px))]); stroke(pts); }
      });
      // 断层：断开以前是一道闭合的细缝；断开以后是一道明显的破碎带
      const yTop = PY(sedBot(XF - 1e-5)), broke = S.strain < 0.5;
      g.strokeStyle = broke ? 'rgba(28,20,14,0.9)' : 'rgba(40,30,22,0.6)'; g.lineWidth = broke ? 4 : 2; g.setLineDash(broke ? [] : [10, 7]); g.beginPath(); g.moveTo(pxFault, yTop); g.lineTo(pxFault, c.height); g.stroke(); g.setLineDash([]);
      if (broke) { g.strokeStyle = 'rgba(255,246,230,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(pxFault + 3, yTop); g.lineTo(pxFault + 3, c.height); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; for (let km = 5; km <= 25; km += 5) { g.beginPath(); g.moveTo(pxFault - 13, PY(HB - km * KM)); g.lineTo(pxFault - 3, PY(HB - km * KM)); g.stroke(); }          // 深度刻度：每 5 千米一格
      if (S.crack > 0) { g.strokeStyle = `rgba(20,14,10,${0.85 * S.crack})`; g.lineWidth = 1.6; const cy = PY(yF()); for (const [a, b, cx, cyy, e, f] of cracks) { g.beginPath(); g.moveTo(pxFault + a, cy + b); g.lineTo(pxFault + cx * S.crack, cy + cyy * S.crack); g.lineTo(pxFault + e * S.crack, cy + f * S.crack); g.stroke(); } }          // 快断开时震源周围先出现细小的裂纹
      t.needsUpdate = true; S.faceDirty = false;
    };
    const drawSide = (f, x, hasSed) => {          // 东、西两个侧面：离断层远，岩层是平的
      paintLayers(f, [() => (hasSed ? sedBot(x, false, 0) : VMAX + 0.01), () => bound(0, x, false), () => bound(1, x, false), () => bound(2, x, false)], (k, stroke) => { if (k === 3 && !hasSed) return; stroke([[0, k === 3 ? sedBot(x, false, 0) : bound(k, x, false)], [f.c.width, k === 3 ? sedBot(x, false, 0) : bound(k, x, false)]]); });
      f.t.needsUpdate = true;
    };
    // paintLayers 的 top 数组顺序是 [冲积层底, 砂岩底, 石灰岩底, 片麻岩底]：第 k 层从它的底面往上涂
    drawSide(west, XL, false); drawSide(east, XR, true);
    const wallMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.14, side: THREE.DoubleSide });
    const wall = (n, at, uOf) => {          // 一面墙：下边贴着台面，上边跟着地形
      const P = [], U = [], I = [];
      for (let i = 0; i <= n; i++) { const [x, z] = at(i / n), y = ground(x, z); P.push(x, 0, z, x, y, z); U.push(uOf(i / n), 0, uOf(i / n), y / VMAX); if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); return geo;
    };
    const frontGeo = wall(190, (t) => [XL + (XR - XL) * t, ZF], (t) => t);
    const walls = [[frontGeo, front.t], [wall(190, (t) => [XL + (XR - XL) * t, ZB], (t) => t), front.t], [wall(90, (t) => [XL, ZB + (ZF - ZB) * t], (t) => t), west.t], [wall(90, (t) => [XR, ZB + (ZF - ZB) * t], (t) => 1 - t), east.t]];
    for (const [geo, t] of walls) { const m = new THREE.Mesh(geo, wallMat(t)); m.raycast = () => {}; block.add(m); }
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(XR - XL, ZF - ZB), new THREE.MeshBasicMaterial({ color: 0x4a3226, side: THREE.DoubleSide })); m.rotation.x = Math.PI / 2; m.position.y = 0.0004; m.raycast = () => {}; block.add(m); }

    // ---- 地面：山、缓坡、田、河，明暗先算好画进贴图 ----
    const land = (() => {
      const w = 760, hh = 360, c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'), im = g.createImageData(w, hh), d = im.data;
      const L = new THREE.Vector3(-0.42, 0.8, 0.43).normalize(), e = 0.0011, FIELD = [[186, 201, 138], [168, 192, 122], [214, 207, 143], [196, 185, 122], [157, 181, 111], [207, 213, 156]];
      for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
        const x = XL + (XR - XL) * (i + 0.5) / w, z = ZB + (ZF - ZB) * (j + 0.5) / hh, y = ground(x, z);
        const gx = (ground(x + e, z) - ground(x - e, z)) / (2 * e), gz = (ground(x, z + e) - ground(x, z - e)) / (2 * e), il = 1 / Math.hypot(gx, 1, gz), slope = Math.hypot(gx, gz);
        const shade = clamp(0.6 + 0.62 * (-gx * L.x + L.y - gz * L.z) * il, 0.42, 1.16), n = fbm(x * 140, z * 140);
        let r, gg, b;
        const xm = XM(z);
        if (x >= xm) {
          const cs = 0.0052, ux = (x * 0.94 - z * 0.34) / cs, uz = (x * 0.34 + z * 0.94) / cs, ci = Math.floor(ux), cj = Math.floor(uz); let d1 = 9, d2 = 9, id = 0;          // 一块块大小不一的田（按最近的种子点分块）
          for (let b2 = -1; b2 <= 1; b2++) for (let a2 = -1; a2 <= 1; a2++) { const sx = ci + a2 + 0.15 + 0.7 * hash2(ci + a2, cj + b2), sz = cj + b2 + 0.15 + 0.7 * hash2(cj + b2 + 31, ci + a2 + 17), dd = Math.hypot((ux - sx) * 0.62, uz - sz); if (dd < d1) { d2 = d1; d1 = dd; id = hash2(ci + a2 + 5, cj + b2 + 9); } else if (dd < d2) d2 = dd; }
          const f = FIELD[Math.floor(id * 6) % 6], big = fbm(x * 30 + 4, z * 30), edge = d2 - d1 < 0.07 ? 0.9 : 1, mixT = 0.55;          // 块和块之间颜色差得不多，远看是一片有深有浅的田野
          const base = [172 + 22 * big, 188 + 10 * big, 128 + 6 * big], fan = Math.exp(-(x - xm) / 0.012);
          r = ((f[0] * mixT + base[0] * (1 - mixT)) * (1 - fan) + 176 * fan) * edge; gg = ((f[1] * mixT + base[1] * (1 - mixT)) * (1 - fan) + 168 * fan) * edge; b = ((f[2] * mixT + base[2] * (1 - mixT)) * (1 - fan) + 118 * fan) * edge;          // 山前的缓坡：干一些的草地
          const dr = Math.abs(x - riverX(z)), wat = 1 - sm(0.0026, 0.0036, dr), bank = (1 - sm(0.0036, 0.0075, dr)) * (1 - wat);
          r = r * (1 - bank) + 122 * bank; gg = gg * (1 - bank) + 160 * bank; b = b * (1 - bank) + 98 * bank;
          r = r * (1 - wat) + 104 * wat; gg = gg * (1 - wat) + 160 * wat; b = b * (1 - wat) + 196 * wat;
          const vb = 1 - sm(0.008, 0.016, Math.hypot(x - VILL.b.x, z - VILL.b.z)); r = r * (1 - vb * 0.6) + 214 * vb * 0.6; gg = gg * (1 - vb * 0.6) + 202 * vb * 0.6; b = b * (1 - vb * 0.6) + 172 * vb * 0.6;
        } else {
          const rock = sm(0.75, 1.5, slope) * 0.85 + sm(HB + 0.026, HB + 0.034, y) * 0.3, t = clamp(rock, 0, 1), k = 0.85 + 0.3 * n;
          r = (70 * k) * (1 - t) + 150 * t; gg = (112 * k) * (1 - t) + 140 * t; b = (64 * k) * (1 - t) + 122 * t;
          const va = 1 - sm(0.009, 0.02, Math.hypot(x - VILL.a.x, z - VILL.a.z)); r = r * (1 - va * 0.7) + 186 * va * 0.7; gg = gg * (1 - va * 0.7) + 174 * va * 0.7; b = b * (1 - va * 0.7) + 150 * va * 0.7;          // 山村脚下露出的基岩台地
        }
        const q = (j * w + i) * 4, m = shade * (0.95 + 0.1 * n); d[q] = r * m; d[q + 1] = gg * m; d[q + 2] = b * m; d[q + 3] = 255;
      }
      g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const NX = 150, NZ = 72, topGeo = new THREE.PlaneGeometry(XR - XL, ZF - ZB, NX, NZ); topGeo.rotateX(-Math.PI / 2);
    { const p = topGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i))); topGeo.computeVertexNormals(); }
    const top = new THREE.Mesh(topGeo, new THREE.MeshBasicMaterial({ map: land })); top.raycast = () => {}; block.add(top);
    // 树：山上的林子、河边的几丛
    { const geo = new THREE.ConeGeometry(0.0017, 0.0052, 6).translate(0, 0.0026, 0), trees = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), 420), o = new THREE.Object3D(), col = new THREE.Color(); let s = 53, n = 0; const r = () => ((s = s * 16807 % 2147483647) / 2147483647);
      for (let k = 0; k < 2600 && n < 420; k++) {
        const x = XL + 0.004 + r() * (XR - XL - 0.008), z = ZB + 0.004 + r() * (ZF - ZB - 0.008), e = 0.001, slope = Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);
        const mount = x < XM(z) - 0.003, riverside = x >= XM(z) && Math.abs(Math.abs(x - riverX(z)) - 0.0058) < 0.0016;
        if (!(mount ? slope < 1.2 && r() < 0.75 : riverside && r() < 0.5)) continue;
        if (Math.hypot(x - VILL.a.x, z - VILL.a.z) < 0.019 || Math.hypot(x - VILL.b.x, z - VILL.b.z) < 0.016) continue;
        o.position.set(x, ground(x, z) - 0.0002, z); o.scale.setScalar(0.7 + r() * 0.7); o.rotation.y = r() * 6.28; o.updateMatrix(); trees.setMatrixAt(n, o.matrix); trees.setColorAt(n++, col.setHex(mount ? 0x3d6a45 : 0x5f8f4a).multiplyScalar(0.8 + r() * 0.4));
      }
      trees.count = n; trees.raycast = () => {}; block.add(trees); }

    // ---- 村子和你家 ----
    const WALL = [0xf0e8d8, 0xe2d6c0, 0xc4b8a2, 0x9a938a], ROOF = [0x9a5e48, 0x8f5a47, 0x7c5a4c, 0x7a746c];
    const houses = [];
    for (const key of ['a', 'b']) { const v = VILL[key]; let s = key === 'a' ? 7 : 19, k = 0; const r = () => ((s = s * 16807 % 2147483647) / 2147483647), fr = Array.from({ length: 14 }, (_, i) => (i + 0.5) / 14).sort(() => r() - 0.5);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { if ((i === 0 && j === 0) || (i === 3 && j === 3)) continue; houses.push({ v: key, x: v.x + (i - 1.5) * 0.0074 + (r() - 0.5) * 0.002, z: v.z + (j - 1.5) * 0.0066 + (r() - 0.5) * 0.002, yaw: (r() - 0.5) * 0.5, frag: fr[k++], state: 0, want: 0, hit: -1, ph: r() * 6.28, sc: 0.9 + r() * 0.25 }); } }
    const HW = 0.0052, HH = 0.0034, HD = 0.0044;
    const wallGeo = new THREE.BoxGeometry(HW, HH, HD).translate(0, HH / 2, 0), roofGeo = new THREE.ConeGeometry(0.0043, 0.0024, 4).rotateY(Math.PI / 4).scale(1, 1, 0.86).translate(0, 0.0012, 0);
    const wallsI = new THREE.InstancedMesh(wallGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), houses.length), roofsI = new THREE.InstancedMesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), houses.length);
    wallsI.raycast = roofsI.raycast = () => {}; wallsI.frustumCulled = roofsI.frustumCulled = false; block.add(wallsI, roofsI);
    const homeG = new THREE.Group(), homeWall = new THREE.Mesh(wallGeo, new THREE.MeshLambertMaterial({ color: WALL[0] })), homeRoof = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0xc0463a }));
    homeWall.raycast = homeRoof.raycast = () => {}; homeG.add(homeWall, homeRoof); homeG.scale.setScalar(1.5); block.add(homeG);
    const homePick = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.014), new THREE.MeshBasicMaterial({ visible: false })); homePick.userData.pick = true; block.add(homePick);
    const home = { v: 'home', frag: 0.5, state: 0, want: 0, hit: -1, ph: 1.1 };
    const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(214,196,160,0.85)'); gr.addColorStop(0.6, 'rgba(204,186,150,0.35)'); gr.addColorStop(1, 'rgba(204,186,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const dust = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.raycast = () => {}; s.userData.t = 9; block.add(s); return s; });          // 房子严重破坏、毁坏的那一下，扬起一团尘土
    const puff = (x, z) => { const s = dust.find((q) => q.userData.t > 1.4); if (!s) return; s.userData.t = 0; s.position.set(x, ground(x, z) + 0.004, z); s.visible = true; };
    const o3 = new THREE.Object3D(), col3 = new THREE.Color();
    const LEAN = [0, 0.05, 0.17, 0], WSY = [1, 1, 0.82, 0.2], WSX = [1, 1, 1, 1.25];
    const pose = (obj, part, s, x, y, z, yaw, k) => {          // 一座房子按它坏成什么样摆出来：part 0 墙、1 屋顶；s 0 基本完好、1 轻微或中等破坏（屋顶歪了）、2 严重破坏（墙斜了、屋顶塌下一半）、3 毁坏（一堆瓦砾）
      if (part === 0) { obj.position.set(x, y, z); obj.rotation.set(0, yaw, LEAN[s]); obj.scale.set(WSX[s] * k, WSY[s] * k, WSX[s] * k); }
      else { obj.position.set(x + (s === 2 ? 0.0006 : 0), y + [HH, HH - 0.0002, HH * 0.55, 0.0005][s] * k, z + (s === 3 ? 0.0008 : 0)); obj.rotation.set(s === 3 ? 0.2 : 0, yaw + (s === 3 ? 0.6 : 0), [0, 0.13, 0.46, 0.1][s]); obj.scale.set(k * (s === 3 ? 1.15 : 1), k * (s === 3 ? 0.3 : s === 2 ? 0.8 : 1), k * (s === 3 ? 1.15 : 1)); }
    };
    const jitter = (hs) => { if (hs.hit < 0 || S.phase !== 'wave' && S.phase !== 'after') return [0, 0]; const tau = S.t - hs.hit; if (tau < 0 || tau > 1.5) return [0, 0]; const a = 0.0002 * clamp(hs.deg - 3, 0, 7) * (1 - tau / 1.5); return [a * Math.sin(tau * 62 + hs.ph), a * Math.cos(tau * 49 + hs.ph)]; };
    const drawHouses = () => {
      houses.forEach((hs, i) => { const [jx, jz] = jitter(hs), y = ground(hs.x, hs.z) - 0.0002; pose(o3, 0, hs.state, hs.x + jx, y, hs.z + jz, hs.yaw, hs.sc); o3.updateMatrix(); wallsI.setMatrixAt(i, o3.matrix); wallsI.setColorAt(i, col3.setHex(WALL[hs.state])); pose(o3, 1, hs.state, hs.x + jx, y, hs.z + jz, hs.yaw, hs.sc); o3.updateMatrix(); roofsI.setMatrixAt(i, o3.matrix); roofsI.setColorAt(i, col3.setHex(ROOF[hs.state])); });
      wallsI.instanceMatrix.needsUpdate = roofsI.instanceMatrix.needsUpdate = true; wallsI.instanceColor.needsUpdate = roofsI.instanceColor.needsUpdate = true;
      const [jx, jz] = jitter(home), gy = ground(S.home.x, S.home.z);
      homeG.position.set(S.home.x + jx, gy - 0.0002, S.home.z + jz); homePick.position.set(S.home.x, gy + 0.006, S.home.z);
      pose(homeWall, 0, home.state, 0, 0, 0, 0, 1); pose(homeRoof, 1, home.state, 0, 0, 0, 0, 1);
      homeWall.material.color.setHex(WALL[home.state]); homeRoof.material.color.setHex(home.state === 3 ? ROOF[3] : 0xc0463a);
    };

    // ---- 震源、震中、震源深度、震中距（都照课本图上的画法：红点、红线） ----
    const lineMat = new THREE.MeshBasicMaterial({ color: RED, side: THREE.DoubleSide });
    const depthLine = new THREE.Mesh(new THREE.PlaneGeometry(0.0012, 1).translate(0, 0.5, 0), lineMat); depthLine.raycast = () => {}; depthLine.position.set(XF, 0, ZF + 0.0007); block.add(depthLine);
    const focus = new THREE.Group(); block.add(focus);
    { const core = new THREE.Mesh(new THREE.CircleGeometry(0.0026, 28), new THREE.MeshBasicMaterial({ color: 0xffffff })), rim = new THREE.Mesh(new THREE.RingGeometry(0.0026, 0.0036, 28), new THREE.MeshBasicMaterial({ color: RED })); core.raycast = rim.raycast = () => {}; focus.add(core, rim); }
    const pulse = new THREE.Mesh(new THREE.RingGeometry(0.0052, 0.0061, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false })); pulse.raycast = () => {}; focus.add(pulse);
    const focusPick = new THREE.Mesh(new THREE.CircleGeometry(0.011, 20), new THREE.MeshBasicMaterial({ visible: false })); focusPick.userData.pick = true; focusPick.position.z = 0.0016; focus.add(focusPick);
    const epi = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 20, 14), new THREE.MeshBasicMaterial({ color: RED })); epi.raycast = () => {}; epi.position.set(XF, yEpi + 0.0012, ZF); block.add(epi);
    const ribbon = (n, mat) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * 6), 3)); const I = []; for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(I); const m = new THREE.Mesh(geo, mat); m.raycast = () => {}; m.frustumCulled = false; block.add(m); return m; };
    const setRibbon = (m, n, at, w, lift) => {          // 一条贴着地面的带子：at(t) 给出 (x, z)，出了地块就收成一点
      const p = m.geometry.attributes.position;
      for (let i = 0; i <= n; i++) { const [x, z, nx, nz] = at(i / n), inside = x > XL + 0.001 && x < XR - 0.001 && z > ZB + 0.001 && z <= ZF + 1e-6, hw = inside ? w / 2 : 0, cx = clamp(x, XL, XR), cz = clamp(z, ZB, ZF), y = ground(cx, cz) + lift; p.setXYZ(i * 2, cx - nx * hw, y, cz - nz * hw); p.setXYZ(i * 2 + 1, cx + nx * hw, y, cz + nz * hw); }
      p.needsUpdate = true;
    };
    const distLine = ribbon(28, new THREE.MeshBasicMaterial({ color: RED, side: THREE.DoubleSide }));
    const eqArc = (() => {          // 离震中 30 千米的一圈（虚线）：两个村子都在这一圈上
      const P = [], I = [], R0 = 30 * KM, w = 0.0009, at = (a, r) => { const x = XF + r * Math.cos(a), z = ZF - r * Math.sin(a); return [x, ground(x, z) + 0.0011, z]; };
      for (let k = 0; k < 60; k++) { if (k % 2) continue; const a0 = Math.PI * k / 60, a1 = Math.PI * (k + 1) / 60, n0 = P.length / 3; P.push(...at(a0, R0 - w / 2), ...at(a0, R0 + w / 2), ...at(a1, R0 - w / 2), ...at(a1, R0 + w / 2)); I.push(n0, n0 + 1, n0 + 2, n0 + 1, n0 + 3, n0 + 2); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.raycast = () => {}; block.add(m); return m;
    })();

    // ---- 地震波：剖面上一圈圈从震源传开；地面上一圈圈从震中传开 ----
    const waveMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uF: { value: new THREE.Vector2(XF, 0.07) }, uR: { value: 0 }, uA: { value: 0 }, uS: { value: 0 }, uL: { value: LAMBDA } },
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vP; uniform vec2 uF; uniform float uR; uniform float uA; uniform float uS; uniform float uL;
        float ring(float d, float r, float w){ return 1.0 - smoothstep(w * 0.45, w * 1.5, abs(d - r)); }
        void main(){ float d = distance(vP, uF), a = 0.0;
          for (int k = 0; k < 4; k++) { float r = uR - float(k) * uL; if (r > 0.0) a += ring(d, r, 0.0011) * (1.0 - float(k) * 0.2); }
          a *= uA * clamp(1.25 - d / 0.3, 0.3, 1.0);
          for (int k = 1; k <= 4; k++) a += uS * ring(d, 0.0048 * float(k), 0.0007) * (1.0 - float(k) * 0.14);
          if (a < 0.01) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, min(a, 1.0) * 0.92); }`,
    });
    const waveFace = new THREE.Mesh(frontGeo, waveMat); waveFace.position.z = 0.0011; waveFace.raycast = () => {}; waveFace.renderOrder = 6; block.add(waveFace);
    const rings = [0, 1, 2, 3].map(() => ribbon(72, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })));

    // ---- 等震线和烈度的底色（震后才画出来） ----
    const GX = 153, GZ = 73, isoGeo = new THREE.BufferGeometry(), isoMesh = (color, order) => { const m = new THREE.Mesh(isoGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = order; block.add(m); return m; };
    const isoEdge = isoMesh(0x3a2a10, 3), iso = isoMesh(ISO, 4); isoEdge.scale.set(1, 1, 1); iso.position.y = 0.0003;          // 黄色虚线（和课本一样），底下衬一道深色的边，压在什么颜色的地面上都看得清
    const washC = document.createElement('canvas'); washC.width = GX; washC.height = GZ; const washT = new THREE.CanvasTexture(washC); washT.colorSpace = THREE.SRGBColorSpace;
    const washGeo = topGeo.clone(); { const p = washGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.0005); }
    const wash = new THREE.Mesh(washGeo, new THREE.MeshBasicMaterial({ map: washT, transparent: true, opacity: 0, depthWrite: false })); wash.raycast = () => {}; block.add(wash);
    const WASH = { 5: [255, 246, 170, 0.1], 6: [255, 232, 120, 0.14], 7: [255, 204, 96, 0.19], 8: [252, 164, 72, 0.24], 9: [238, 112, 60, 0.3], 10: [214, 62, 50, 0.35], 11: [168, 32, 60, 0.4], 12: [124, 22, 72, 0.44] };          // 烈度的颜色：越红越重，只薄薄一层，底下的山、田、村子照样看得清
    const isoTags = Array.from({ length: 8 }, () => { const l = groundLabel(block, 'Ⅴ度', { h: 0.0138, color: '#5a2a0a', opacity: 0.95, stroke: 'rgba(255,250,225,0.95)' }); l.visible = false; return l; });
    const IAt = (x, z) => intensityRaw(S.M, S.h, epiKm(x, z), softAt(x, z));
    const buildIso = () => {
      const F = new Float32Array(GX * GZ), X = (i) => XL + (XR - XL) * i / (GX - 1), Z = (j) => ZB + (ZF - ZB) * j / (GZ - 1);
      for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) F[j * GX + i] = IAt(X(i), Z(j));
      const g = washC.getContext('2d'), im = g.createImageData(GX, GZ);
      for (let q = 0; q < GX * GZ; q++) { const c = WASH[degree(F[q])]; if (c) { im.data[q * 4] = c[0]; im.data[q * 4 + 1] = c[1]; im.data[q * 4 + 2] = c[2]; im.data[q * 4 + 3] = c[3] * 255; } }
      g.putImageData(im, 0, 0); washT.needsUpdate = true;
      const P = [], I = [], w = 0.0019;
      for (let dgr = 5; dgr <= 12; dgr++) { const lv = isoLevel(dgr), at = (a, b, fa, fb) => a + (b - a) * ((lv - fa) / (fb - fa));
        for (let j = 0; j < GZ - 1; j++) for (let i = 0; i < GX - 1; i++) {
          const a = F[j * GX + i], b = F[j * GX + i + 1], c = F[(j + 1) * GX + i + 1], d = F[(j + 1) * GX + i], A = a > lv, B = b > lv, C = c > lv, D = d > lv; if (A === B && B === C && C === D) continue;
          const pts = []; if (A !== B) pts.push([at(X(i), X(i + 1), a, b), Z(j)]); if (B !== C) pts.push([X(i + 1), at(Z(j), Z(j + 1), b, c)]); if (C !== D) pts.push([at(X(i + 1), X(i), c, d), Z(j + 1)]); if (D !== A) pts.push([X(i), at(Z(j + 1), Z(j), d, a)]);
          for (let k = 0; k + 1 < pts.length; k += 2) { const [p, q] = [pts[k], pts[k + 1]], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, rad = Math.hypot(mx - XF, mz - ZF), u = Math.atan2(ZF - mz, mx - XF) * rad / 0.0085; if (u - Math.floor(u) > 0.62) continue;          // 虚线：顺着这一圈每隔一小段空一段
            const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, n0 = P.length / 3;
            P.push(p[0] - nx, ground(p[0], p[1]) + 0.0012, p[1] - nz, p[0] + nx, ground(p[0], p[1]) + 0.0012, p[1] + nz, q[0] - nx, ground(q[0], q[1]) + 0.0012, q[1] - nz, q[0] + nx, ground(q[0], q[1]) + 0.0012, q[1] + nz); I.push(n0, n0 + 1, n0 + 2, n0 + 1, n0 + 3, n0 + 2); }
        } }
      isoGeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); isoGeo.setIndex(I); isoGeo.computeBoundingSphere(); iso.scale.set(1, 1, 1);
      // 每一片写上是几度：顺着贴近前沿、从震中往东的一条线，每一度占的那一段中间写一个
      const ca = Math.cos(0.17), sa = Math.sin(0.17); let k = 0, t0 = 0.012, d0 = degree(IAt(XF + ca * t0, ZF - sa * t0));
      const put = (ta, tb, dgr) => { if (tb - ta < 0.02 || dgr < 5 || k >= isoTags.length) return; const tm = (ta + tb) / 2, x = XF + ca * tm, z = ZF - sa * tm, l = isoTags[k++]; l.setText(roman(dgr) + '度'); l.position.set(x, ground(x, z) + 0.0014, z); l.userData.on = true; };
      for (let tt = t0; ; tt += 0.001) { const x = XF + ca * tt, end = x > XR - 0.006, dg = end ? -1 : degree(IAt(x, ZF - sa * tt)); if (dg !== d0) { put(t0, tt, d0); t0 = tt; d0 = dg; } if (end) break; }
      for (; k < isoTags.length; k++) isoTags[k].userData.on = false;
      S.isoAt = null; { const cb = Math.cos(2.25), sb = Math.sin(2.25); let dp = degree(IAt(XF + cb * 0.004, ZF - sb * 0.004)); for (let tt = 0.005; tt < 0.2; tt += 0.001) { const x = XF + cb * tt, z = ZF - sb * tt; if (z < ZB + 0.012 || x < XM(z) + 0.012) break; const dg = degree(IAt(x, z)); if (dg !== dp && dp >= 5) S.isoAt = [x, z]; dp = dg; } }          // “等震线”三个字指着哪一圈：震中西北、山前平地上的那一段
    };

    // ---- 影子、标签 ----
    { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 64, 0, 128, 64, 128); gr.addColorStop(0, 'rgba(60,45,30,0.4)'); gr.addColorStop(0.7, 'rgba(60,45,30,0.12)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
      const m = new THREE.Mesh(new THREE.PlaneGeometry((XR - XL) * 1.16, (ZF - ZB) * 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0006; m.raycast = () => {}; m.userData.noFrame = true; group.add(m); }
    const tScale = noteBadge(tag, '教学示意：水平方向和深度是同一个比例（剖面上的刻度一格 5 千米）；冲积层的厚度、房屋、树、地形起伏和断层两侧岩层的错动都放大了（松软的土层实际只有几十到几百米厚）；把震源当成一个点，烈度只按震级和到震源的距离估算，基岩上比松软的冲积层上低 1 度，不是哪一次地震的预测；村里的房子按没有抗震设防的砖木房屋算；地震波的传播放快了；前面这一面正好切过震源，所以等震线只看得到后半圈');
    const fTxt = { color: '#ffffff', stroke: 'rgba(30,22,14,0.7)' };
    const tFocus = faceLabel(block, '震源', { h: 0.011, ...fTxt }), tDepth = faceLabel(block, '震源深度', { h: 0.0098, ...fTxt }), tFault = faceLabel(block, '断层', { h: 0.0092, ...fTxt });
    const setFace = (m, text, hgt) => { const { tex, aspect } = textTex(text, { ...fTxt, strokeW: 8 }); if (m.material.map === tex) return; m.material.map = tex; m.material.needsUpdate = true; m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(hgt * aspect, hgt); };
    const tSed = faceLabel(block, '冲积层（松软，厚度放大了）', { x: 0.092, y: HB - 0.0047, z: ZF, h: 0.0078, color: '#4d3a1c', stroke: 'rgba(255,250,235,0.75)' }), tRock = faceLabel(block, '基岩', { x: -0.14, y: HB - 0.02, z: ZF, h: 0.011, ...fTxt }), tRock2 = faceLabel(block, '基岩', { x: 0.098, y: HB - 0.03, z: ZF, h: 0.011, ...fTxt });
    for (let km = 10; km <= 20; km += 10) faceLabel(block, `${km} 千米`, { x: XF - 0.0185, y: HB - km * KM, z: ZF, h: 0.0078, ...fTxt });
    const tEpi = airLabel(block, '震中', { h: 0.0112, color: '#c12f26', dim: 0 }), tDist = airLabel(block, '', { h: 0.0096, color: '#c12f26', dim: 0 }), tHome = airLabel(block, '你家', { h: 0.011, color: '#2c3245', dim: 0, icon: 'home' });
    const tVa = airLabel(block, '', { h: 0.0104, color: '#2c3245', dim: 0 }), tVb = airLabel(block, '', { h: 0.0104, color: '#2c3245', dim: 0 }), tWave = airLabel(block, '地震波', { h: 0.0104, color: '#2c3245', dim: 0 }), callout = airLabel(block, '', { h: 0.0104, color: '#a8341f', dim: 0, icon: 'warn' });
    [tWave, callout].forEach((l) => { l.userData.on = l.userData.want = 0; l.material.opacity = 0; l.visible = false; });
    const tIso = airLabel(block, '等震线', { h: 0.0104, color: '#7a4a00', dim: 0 }); tIso.userData.on = tIso.userData.want = 0; tIso.material.opacity = 0; tIso.visible = false;
    const tHint = [airLabel(block, '上下拖：定震源的深浅', { h: 0.0098, color: '#2c3245', dim: 0 }), airLabel(block, '点一下：让岩层断开', { h: 0.0098, color: '#2c3245', dim: 0 })];          // 开场的提示：写在震源旁边，动过一次就收
    const labels = [tEpi, tDist, tHome, tVa, tVb, tWave, tIso, callout, ...tHint];
    let calloutT = 0; const say1 = (text, x, y, z, sec = 5) => { callout.position.set(x, y, z); callout.setText(text).setOn(true); calloutT = sec; };

    // ---- 这一处是几度 ----
    const degAt = (x, z) => degree(IAt(x, z)), homeKm = () => epiKm(S.home.x, S.home.z);
    const where = (x, z) => (softAt(x, z) <= 0 ? '基岩上' : softAt(x, z) > 0.75 ? '冲积层上' : '山前，冲积层还薄');

    const layout = () => {
      const y = yF();
      focus.position.set(XF, y, ZF + 0.0012); depthLine.scale.y = yEpi - y; depthLine.position.y = y; waveMat.uniforms.uF.value.set(XF, y);
      tFocus.position.set(XF + 0.0005, y - 0.0112, ZF + 0.0009); setFace(tDepth, `震源深度 ${S.h} 千米`, 0.0098);
      tDepth.position.set(XF + 0.043, Math.min((y + HB) / 2, HB - 0.021), ZF + 0.0009); tFault.position.set(XF - 0.014, S.h > 20 ? 0.052 : 0.012, ZF + 0.0009);
      tEpi.position.set(XF - 0.016, yEpi + 0.0105, ZF);
      const hx = S.home.x, hz = S.home.z, n = Math.hypot(hx - XF, hz - ZF) || 1, px = -(hz - ZF) / n, pz = (hx - XF) / n;
      setRibbon(distLine, 28, (t) => [XF + (hx - XF) * t, ZF + (hz - ZF) * t, px, pz], 0.0012, 0.0015);
      { const k = 0.3, dx = XF + (hx - XF) * k, dz = ZF + (hz - ZF) * k; tDist.position.set(dx, ground(dx, dz) + 0.0085, dz); tDist.setText(`震中距 ${Math.round(homeKm())} 千米`).setOn(homeKm() >= 16); }          // 写在连线靠震中的一段（不压着村子的名字）；你家离震中很近时只在侧栏写
      const after = S.phase === 'after', dh = degAt(hx, hz);
      const nearV = Math.min(Math.hypot(hx - VILL.a.x, hz - VILL.a.z), Math.hypot(hx - VILL.b.x, hz - VILL.b.z)) < 0.034;          // 你家搬到村子旁边：名字抬高一截，不和村子的名字叠在一起
      tHome.position.set(hx, ground(hx, hz) + (nearV ? 0.031 : 0.0165), hz); tHome.setText(after || (S.phase === 'wave' && home.hit >= 0 && S.t > home.hit + 0.5) ? `你家 ${roman(dh)}度` : '你家');
      const seen = after || (S.phase === 'wave' && S.vshown);
      tVa.position.set(VILL.a.x, HB + 0.0125 + 0.0135, VILL.a.z); tVb.position.set(VILL.b.x, HB + 0.0135, VILL.b.z);
      tVa.setText(`山村（基岩上）${seen ? ` ${roman(degAt(VILL.a.x, VILL.a.z))}度` : ''}`); tVb.setText(`河边村（冲积层上）${seen ? ` ${roman(degAt(VILL.b.x, VILL.b.z))}度` : ''}`);
      tHint.forEach((l, i) => { l.position.set(XF + 0.058, y + 0.0035 - i * 0.0125, ZF + 0.003); l.setOn(S.phase === 'pre' && !S.hinted); });
      tScale.loc(block, XL + 0.02, -0.006, ZF + 0.012);
      if (S.faceDirty) drawFront();
      if (after) { home.deg = dh; home.state = houseState(dh, home.frag); }
      drawHouses(); readNow();
    };

    // ---- 侧栏 ----
    const readNow = () => {
      if (!W) return;
      const i0 = degAt(XF, ZF), after = S.phase === 'after', dh = degAt(S.home.x, S.home.z);
      W.read.innerHTML = `震级 <b>${S.M.toFixed(1)} 级</b>　震源深度 <b>${S.h} 千米</b><br>` + (after ? `震中烈度 <b>${roman(i0)}度</b>；你家（${where(S.home.x, S.home.z)}，震中距 ${Math.round(homeKm())} 千米）<b>${roman(dh)}度</b>，房子${STATE_NAME[home.state]}<br>${roman(dh)}度：${FEEL[dh][0]}；没有抗震设防的砖木房屋${FEEL[dh][1]}` : '<small>烈度要等地震发生以后，看各处的破坏才定得出来</small>');
    };
    const drawLog = () => {
      if (!W) return;
      const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t)));
      if (S.said.first) r('曾观察到·一个震级，多个烈度：', S.said.first);
      if (S.said.site) r('曾观察到·震中距相同，烈度不同：', S.said.site);
      if (S.said.depth) r('曾观察到·震源深度：', S.said.depth);
      if (S.said.mag) r('曾观察到·震级：', S.said.mag);
      if (S.guess != null && S.said.depth) rows.push(h('div', { class: 'tl-row' }, h('small', {}, `你猜：震源浅一些，震中的破坏${ASK[1][S.guess]}　实际：更重`)));
      W.log.replaceChildren(...rows);
      if (S.said.first && S.said.depth && S.said.mag) W.ui.unlock();
    };
    const record = () => {          // 这一次记进表里，再和以前的几次比
      const i0 = degAt(XF, ZF), da = degAt(VILL.a.x, VILL.a.z), db = degAt(VILL.b.x, VILL.b.z), dh = degAt(S.home.x, S.home.z), me = { M: S.M, h: S.h, i0, da, db };
      W?.tb.add([S.M.toFixed(1), `${S.h} 千米`, `${roman(i0)}度`, `${roman(da)}度`, `${roman(db)}度`, `${roman(dh)}度`]);
      const lines = [];
      if (!S.said.first) { S.said.first = `${S.M.toFixed(1)} 级这一次，震中 ${roman(i0)} 度，越往外越低；把破坏程度相近的地方连起来，就是等震线`; lines.push(`这一次地震只有一个震级（<b>${S.M.toFixed(1)} 级</b>），各处的烈度却不一样：震中 <b>${roman(i0)} 度</b>，越往外越低。把破坏程度相近的地方连起来，就是一圈圈<b>等震线</b>。`); }
      const firstSite = da !== db && !S.said.site;
      if (da !== db) { if (!S.said.site) lines.push(`再看两个村子：离震中都是 30 千米，建在冲积层上的河边村 <b>${roman(db)} 度</b>，建在基岩上的山村 <b>${roman(da)} 度</b>——松软的冲积层把震动放大了。`); S.said.site = `离震中都是 30 千米，河边村（冲积层上）${roman(db)} 度，山村（基岩上）${roman(da)} 度`; }
      const sameM = S.rec.filter((q) => q.M === me.M && q.h !== me.h && q.i0 !== me.i0).pop(), sameH = S.rec.filter((q) => q.h === me.h && q.M !== me.M && q.i0 !== me.i0).pop();
      if (sameM) { const [sh, dp] = sameM.h < me.h ? [sameM, me] : [me, sameM]; S.said.depth = `同样是 ${me.M.toFixed(1)} 级，震源深 ${dp.h} 千米时震中 ${roman(dp.i0)} 度，深 ${sh.h} 千米时震中 ${roman(sh.i0)} 度：震源越浅，震中附近破坏越重`; lines.push(`和刚才比：同样是 <b>${me.M.toFixed(1)} 级</b>，震源深 ${dp.h} 千米时震中 ${roman(dp.i0)} 度，深 ${sh.h} 千米时震中 <b>${roman(sh.i0)} 度</b>——震源越浅，震中附近破坏越重。`); }
      if (sameH) { const [sml, big] = sameH.M < me.M ? [sameH, me] : [me, sameH]; S.said.mag = `震源深度都是 ${me.h} 千米，${sml.M.toFixed(1)} 级震中 ${roman(sml.i0)} 度，${big.M.toFixed(1)} 级震中 ${roman(big.i0)} 度：震级越大，烈度越高，等震线也圈得越大`; lines.push(`和刚才比：震源深度都是 <b>${me.h} 千米</b>，${sml.M.toFixed(1)} 级震中 ${roman(sml.i0)} 度，${big.M.toFixed(1)} 级震中 <b>${roman(big.i0)} 度</b>——震级越大，烈度越高，等震线也圈得越大。`); }
      const eqM = !sameM && S.rec.filter((q) => q.M === me.M && q.h !== me.h).pop(), eqH = !sameH && S.rec.filter((q) => q.h === me.h && q.M !== me.M).pop();
      if (eqM && !S.said.depth) lines.push(`和刚才比：同样是 ${me.M.toFixed(1)} 级，震源深度从 ${eqM.h} 千米换成 ${me.h} 千米，震中都是 ${roman(i0)} 度——差得还不到 1 度，把震源多拖一些再试。`);
      if (eqH && !S.said.mag) lines.push(`和刚才比：震源深度都是 ${me.h} 千米，${eqH.M.toFixed(1)} 级和 ${me.M.toFixed(1)} 级震中都是 ${roman(i0)} 度——差得还不到 1 度，震级多换一些再试。`);
      S.rec.push(me);
      const next = !S.said.depth ? '接下来：<b>震级不动</b>，把震源拖浅或拖深一些，再让岩层断开一次，比一比震中。' : !S.said.mag ? '再试试：<b>震源深度不动</b>，换一个震级。' : '也可以把<b>你家</b>搬到别处，看那里是几度。';
      if (!lines.length) lines.push(`这一次：${S.M.toFixed(1)} 级，震源深 ${S.h} 千米，震中 <b>${roman(i0)} 度</b>。`);
      W?.ui.status(lines.join('') + next); drawLog();
      if (firstSite) say1(`都离震中 30 千米，烈度差了 ${Math.abs(db - da)} 度`, XF + 0.02, HB + 0.04, VILL.b.z - 0.035, 6);
    };

    // ---- 这一次地震的经过 ----
    const restore = () => {          // 回到震前：同一块地方，重新设一次
      S.phase = 'pre'; S.strain = 1; S.crack = 0; S.t = 0; S.ta = 0; S.shake = 0; S.faceDirty = true; block.position.set(0, 0, 0);
      [...houses, home].forEach((q) => { q.state = 0; q.want = 0; q.hit = -1; }); dust.forEach((s) => { s.visible = false; s.userData.t = 9; });
      waveMat.uniforms.uA.value = 0; waveMat.uniforms.uS.value = 0; waveMat.uniforms.uR.value = 0; rings.forEach((m) => (m.material.opacity = 0)); iso.material.opacity = 0; isoEdge.material.opacity = 0; wash.material.opacity = 0; isoTags.forEach((l) => (l.visible = false));
      S.vshown = false; S.isoT = 0; tWave.setOn(false); tIso.setOn(false); callout.setOn(false); calloutT = 0; if (W) W.go.textContent = '让岩层断开';
      layout();
    };
    const trigger = () => {
      if (S.phase === 'crack' || S.phase === 'wave') return;
      if (S.phase === 'after') restore();
      S.hinted = true; S.phase = 'crack'; S.crack = 0; W?.ui.status('地应力越积越多，震源周围的岩层快撑不住了……'); layout();
    };
    const rupture = () => {
      S.phase = 'wave'; S.t = 0; S.shake = 1; S.n++; buildIso();
      const dist = (x, z) => Math.hypot(Math.hypot(x - XF, z - ZF), S.h * KM);
      houses.forEach((q) => { q.deg = degAt(q.x, q.z); q.want = houseState(q.deg, q.frag); q.at = dist(q.x, q.z) / WAVE_V; q.hit = -1; });
      home.deg = degAt(S.home.x, S.home.z); home.want = houseState(home.deg, home.frag); home.at = dist(S.home.x, S.home.z) / WAVE_V; home.hit = -1;
      S.tEnd = (Math.hypot(Math.max(XR - XF, XF - XL), ZF - ZB, HB) + LAMBDA * 3.2) / WAVE_V;
      say1('岩层断开了', XF + 0.034, yF() - 0.012, ZF + 0.002, 2.2); tWave.setOn(true);
      W?.ui.status('超过了岩层能承受的限度，<b>突然断开、错位</b>，积聚的能量一下子放出来，以<b>地震波</b>的形式向四周传开。看它先到哪里。');
    };
    const setM = (v, ui) => { v = clamp(Math.round(v * 10) / 10, M_MIN, M_MAX); if (v === S.M) return; S.M = v; if (!ui) W?.mag.set(Math.round(v * 10)); if (S.phase !== 'pre') { restore(); W?.ui.status('换了震级，回到震前。<b>点一下震源</b>，让岩层再断开一次。'); } else layout(); };
    const setH = (v, ui) => { v = clamp(Math.round(v), H_MIN, H_MAX); if (v === S.h) return; S.h = v; if (!ui) W?.dep.set(v); S.faceDirty = S.crack > 0; if (S.phase !== 'pre') { restore(); W?.ui.status('换了震源深度，回到震前。<b>点一下震源</b>，让岩层再断开一次。'); } else layout(); };
    const moveHome = (x, z) => {
      x = clamp(x, XL + 0.01, XR - 0.01); z = clamp(z, ZB + 0.01, ZF - 0.012); const rx = riverX(z); if (Math.abs(x - rx) < 0.007) x = rx + (x < rx ? -0.007 : 0.007);          // 不让房子落进河里
      S.home.x = x; S.home.z = z;
      if (S.phase === 'wave') { home.deg = degAt(x, z); home.want = houseState(home.deg, home.frag); home.at = Math.hypot(Math.hypot(x - XF, z - ZF), S.h * KM) / WAVE_V; if (home.hit >= 0 && S.t < home.at) { home.hit = -1; home.state = 0; } }
      layout();
    };

    // ---- 指针：拖震源（上下）、拖你家（地面上） ----
    const plane = new THREE.Plane(), hit = new THREE.Vector3(), wq = new THREE.Vector3(), nrm = new THREE.Vector3();
    const onFace = (ray) => { block.updateMatrixWorld(); block.localToWorld(wq.set(0, 0, ZF)); plane.setFromNormalAndCoplanarPoint(nrm.set(0, 0, 1).transformDirection(block.matrixWorld), wq); return ray.intersectPlane(plane, hit) ? block.worldToLocal(hit.clone()) : null; };
    const onGround = (ray) => { let y = HB + 0.004, p = null; block.updateMatrixWorld(); for (let k = 0; k < 4; k++) { block.localToWorld(wq.set(0, y, 0)); plane.setFromNormalAndCoplanarPoint(nrm.set(0, 1, 0).transformDirection(block.matrixWorld), wq); if (!ray.intersectPlane(plane, hit)) return p; p = block.worldToLocal(hit.clone()); y = ground(clamp(p.x, XL, XR), clamp(p.z, ZB, ZF)) + 0.004; } return p; };
    let p0 = null, h0 = 0, hm0 = null;
    const cv = () => document.getElementById('c');
    const pointS = {
      down(rc) {
        const hp = rc.intersectObjects([homePick, focusPick], false)[0]; if (!hp) return false;
        S.drag = hp.object === homePick ? 'home' : 'focus'; S.moved = 0; p0 = S.drag === 'home' ? onGround(rc.ray) : onFace(rc.ray); h0 = S.h; hm0 = { ...S.home }; if (cv()) cv().style.cursor = 'grabbing'; return true;
      },
      move(rc) {
        if (!S.drag) { if (cv()) cv().style.cursor = rc.intersectObjects([homePick, focusPick], false).length ? 'grab' : ''; return false; }
        const p = S.drag === 'home' ? onGround(rc.ray) : onFace(rc.ray); if (!p || !p0) return true;
        S.moved = Math.max(S.moved, Math.hypot(p.x - p0.x, p.y - p0.y, p.z - p0.z));
        if (S.drag === 'focus') { if (S.moved > 0.0025) { S.hinted = true; setH(h0 + (p0.y - p.y) / KM); } } else moveHome(hm0.x + p.x - p0.x, hm0.z + p.z - p0.z);
        return true;
      },
      up() { if (!S.drag) return false; const tap = S.drag === 'focus' && S.moved <= 0.0025; S.drag = null; if (cv()) cv().style.cursor = ''; if (tap) trigger(); return true; },
    };

    const pointer = { down: (rc) => (V.now === 'form' ? SF.pointer : pointS).down(rc), move: (rc) => (V.now === 'form' ? SF.pointer : pointS).move(rc), up: () => (V.now === 'form' ? SF.pointer : pointS).up() };

    const TS = '课本开头的例子：1976 年河北唐山 <b>7.8 级</b>大地震，极震区烈度 Ⅺ 度。震源深度各家测定的结果在 9—22 千米之间，这里取 11 千米。下面的地块是教学示意，不是唐山的真实地质；等震线的形状和大小也是按模型估算的。<b>点一下震源</b>，让岩层断开。';
    const resetAll = () => { SF.reset(); S.M = S.m0; S.h = S.h0; S.home = { ...HOME0 }; S.rec = []; S.said = {}; S.guess = null; S.n = 0; S.hinted = false; eqArc.material.opacity = 0; if (W) { W.mag.set(Math.round(S.m0 * 10)); W.dep.set(S.h0); W.tb.clear(); const g = seg(...ASK, (_, i) => { S.guess = i; drawLog(); }, { value: -1 }); W.guess.el.replaceWith(g.el); W.guess = g; W.ui.relock?.(); } restore(); drawLog(); };

    drawFront(); layout();

    return {
      debug: { S, SF, V, show, layout, trigger, restore, setM, setH, moveHome, degAt, houses, home, qa: [
        { name: '挤压：一直加力到断开', run: () => SF.load(), wait: 9 },
        { name: '换成拉张', run: () => { SF.setType('pull'); SF.load(); }, wait: 9 },
        { name: '换成水平错动', run: () => { SF.setType('shear'); SF.load(); }, wait: 9 },
        { name: '接着看震级和烈度', run: () => show('scale'), wait: 1.5 },
        { name: '让岩层断开（6.8 级，深 12 千米）', run: () => trigger(), wait: 9 },
        { name: '震源拖浅到 8 千米', run: () => setH(8), wait: 0.5 },
        { name: '再震一次', run: () => trigger(), wait: 9 },
        { name: '震级换成 7.5', run: () => setM(7.5), wait: 0.5 },
        { name: '再震一次', run: () => trigger(), wait: 9 },
        { name: '把你家搬到山里', run: () => moveHome(-0.1, -0.02), wait: 0.5 },
      ] },
      group,
      card: false,
      emerge: 'flat',
      size: { w: 0.38, d: 0.18, h: 0.15 },
      view: { elev: 31, azim: 20, lookY: 0.42, frameMargin: 1.08 },
      pointer,
      mount(ui) {
        const mag = slider('震级', { min: M_MIN * 10, max: M_MAX * 10, value: M0 * 10, fmt: (v) => `${(v / 10).toFixed(1)} 级`, onInput: (v) => setM(v / 10, true) });
        const dep = slider('震源深度', { min: H_MIN, max: H_MAX, value: H0, fmt: (v) => `${v} 千米`, onInput: (v) => { S.hinted = true; setH(v, true); } });
        const acts = buttons([
          { text: '让岩层断开', onClick: () => trigger() },
          { text: '回到震前', ghost: true, onClick: () => { if (S.phase !== 'pre') { restore(); ui.status('回到了震前。换一个震级或震源深度，再让岩层断开。'); } } },
          { text: '重来', ghost: true, onClick: () => { resetAll(); ui.status(START_S); } },
        ]);
        const preset = buttons([{ text: '课本的例子：1976 年唐山，7.8 级', ghost: true, onClick: () => { setM(TANGSHAN.M); setH(TANGSHAN.h); ui.status(TS); } }]);
        const guess = seg(...ASK, (_, i) => { S.guess = i; drawLog(); }, { value: -1 });
        const read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
        const tb = table(['震级', '震源深度', '震中', '山村<br><small>基岩上</small>', '河边村<br><small>冲积层上</small>', '你家<br><small>当时在的地方</small>']);
        const sect = seg(null, ['怎么发生的', '震级和烈度'], (_, i) => show(i ? 'scale' : 'form'), { value: 0 }), [cF, cS, dF, dS] = [0, 1, 2, 3].map(() => h('div')); ui.controls.append(sect.el, cF, cS); ui.data.append(dF, dS); cS.hidden = dS.hidden = true;
        cS.append(h('div', { class: 'bar-title' }, '这一次地震'), read, mag.el, dep.el, acts.el, preset.el, guess.el, h('div', { class: 'note' }, '烈度是按一个简化的模型估算的（把震源当成一个点；基岩上比松软的冲积层上低 1 度），用来比较各种条件，不是哪一次地震的预测。真实的等震线还受断层走向、地形、房屋结不结实的影响，形状更不规则。'));
        dS.append(h('div', { class: 'bar-title' }, '震过的几次'), tb.el, h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W = { ui, read, log, tb, mag, dep, guess, go: acts.btns[0], sect, paneF: [cF, dF], paneS: [cS, dS] };
        SF.mount(ui, cF, dF); SF.start();
        layout(); drawLog();
      },
      update(dt) {
        if (V.k < 1) {          // 换一段：前一块沉回书里，后一块从书里升起来
          V.k = Math.min(1, V.k + dt / 0.8); const [from, to] = V.now === 'form' ? [block, SF.group] : [SF.group, block], a = 1 - sm(0, 0.45, V.k), b = sm(0.45, 1, V.k);
          from.visible = a > 0.01; to.visible = b > 0.01; from.scale.setScalar(Math.max(0.01, a)); to.scale.setScalar(Math.max(0.01, b)); if (V.k >= 1) from.scale.setScalar(1);
        }
        if (SF.group.visible) SF.update(dt);
        if (!block.visible) return;
        labels.forEach((l) => l.tick(dt));
        if (calloutT > 0) { calloutT -= dt; if (calloutT <= 0) callout.setOn(false); }
        if (S.isoT > 0) { S.isoT -= dt; if (S.isoT <= 0) tIso.setOn(false); }
        for (const s of dust) if (s.visible) { const u = (s.userData.t += dt) / 1.4; if (u >= 1) { s.visible = false; continue; } s.scale.setScalar(0.006 + 0.016 * Math.sqrt(u)); s.position.y += dt * 0.004; s.material.opacity = 0.9 * (1 - u) * Math.min(1, u * 8); }
        const T = performance.now() / 1000;
        pulse.visible = S.phase === 'pre' || S.phase === 'crack'; if (pulse.visible) { const k = S.phase === 'crack' ? 9 : 2.2, u = (T * k / 6.28) % 1; pulse.scale.setScalar(1 + u * 1.1); pulse.material.opacity = 0.85 * (1 - u); }
        if (S.phase === 'crack') { const c0 = S.crack; S.crack = Math.min(1, S.crack + dt / 0.55); if (Math.floor(S.crack * 6) !== Math.floor(c0 * 6)) drawFront(); if (S.crack >= 1) rupture(); }
        if (S.phase === 'wave') {
          S.t += dt;
          if (S.strain > 0) { S.strain = Math.max(0, 1 - S.t / 0.14); S.crack = S.strain; drawFront(); }          // 断开：弯着的岩层一下子弹直、错开
          const R = S.t * WAVE_V, hm = S.h * KM, fade = 1 - sm(S.tEnd - 0.5, S.tEnd, S.t);
          waveMat.uniforms.uR.value = R; waveMat.uniforms.uA.value = fade; waveMat.uniforms.uS.value = sm(0.1, 0.8, S.t);
          rings.forEach((m, k) => { const rho = R - k * LAMBDA, rs = rho > hm ? Math.sqrt(rho * rho - hm * hm) : 0; m.material.opacity = rs > 0 ? 0.85 * (1 - k * 0.2) * fade * clamp(1.25 - rho / 0.3, 0.3, 1) : 0; if (rs > 0) setRibbon(m, 72, (t) => { const a = Math.PI * t, c = Math.cos(a), s = Math.sin(a); return [XF + rs * c, ZF - rs * s, c, -s]; }, 0.0015, 0.0013); });
          tWave.position.set(clamp(XF + R * 0.76, XL, XR - 0.03), clamp(yF() + R * 0.5, 0.01, HB - 0.006), ZF + 0.002); if (S.t > 1.7) tWave.setOn(false);
          let dirty = false;
          for (const q of [...houses, home]) { if (q.hit < 0 && S.t >= q.at) { q.hit = S.t; dirty = true; } if (q.hit >= 0 && q.state !== q.want && S.t >= q.hit + 0.45) { q.state = q.want; dirty = true; if (q.state >= 2) puff(q === home ? S.home.x : q.x, q === home ? S.home.z : q.z); } if (q.hit >= 0 && S.t - q.hit < 1.5) dirty = true; }
          if (!S.vshown && S.t >= Math.hypot(30 * KM, hm) / WAVE_V + 0.6) { S.vshown = true; dirty = true; }          // 地震波过了两个村子：写上各是几度
          if (dirty) layout();
          if (S.t >= S.tEnd) { S.phase = 'after'; S.ta = 0; rings.forEach((m) => (m.material.opacity = 0)); waveMat.uniforms.uA.value = 0; isoTags.forEach((l) => { l.visible = !!l.userData.on; l.material.opacity = 0; }); if (W) W.go.textContent = '再震一次'; if (S.isoAt) { tIso.position.set(S.isoAt[0], ground(...S.isoAt) + 0.008, S.isoAt[1]); tIso.setOn(true); S.isoT = 8; } record(); layout(); }
        }
        if (S.phase === 'after' && S.ta < 1.2) { S.ta += dt; const k = sm(0, 0.9, S.ta); iso.material.opacity = k; isoEdge.material.opacity = 0.5 * k; wash.material.opacity = k; isoTags.forEach((l) => (l.material.opacity = 0.95 * k)); eqArc.material.opacity = Math.max(eqArc.material.opacity, 0.75 * k); }
        if (S.shake > 0) { S.shake = Math.max(0, S.shake - dt * 1.3); const a = 0.0007 * (S.M - 4) / 3 * S.shake; block.position.set(Math.sin(S.shake * 95) * a, 0, Math.cos(S.shake * 71) * a * 0.6); }
      },
    };
  },
};
