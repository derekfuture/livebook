// 英语 九年级上册 Unit 6 Beyond Earth · Section B 读写页：Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 读写页的活法：世界缺着，课文是唯一的来源；学生照课文把世界摆出来，摆错了回到原句。
// 这一篇：课文给了三个距离——人类到过的最远处（约 400,000 km，月球背面）、旅行者 1 号（2025 年超过 25 billion km）、
// 比邻星（4.2 光年，约 40 trillion km）。书上铺开一条量天尺，每格乘 10：上面一排是英文的数法（每三格换一个词：
// thousand → million → billion → trillion），下面一排是中文的数法（每四格换一个词：万 → 亿 → 万亿）。
// 学生照课文把三样东西拖到各自的位置；把 billion 当成“亿”的，旅行者就停在土星和天王星之间（25 亿千米），
// 尺子上的英文读数会说出 2.5 billion，和课文的 25 billion 对不上。三样都摆对以后，把尺子换成真实比例：
// 人类到过的地方、旅行者飞了 48 年的路，全挤在地球这一头——课文那句 farther away than anyone imagined。
// 数据：月球平均距离 384,400 km；行星到太阳的平均距离（木星 7.78 亿、土星 14.3 亿、天王星 28.7 亿、海王星 45 亿 km，
// 尺子上当作“离地球大约多远”，写明约数）；旅行者 1 号、比邻星、400,000 km 都照课文。
import * as THREE from 'three';
import { draggable } from './kit/interact.js';
import { sfx } from './kit/audio.js';
import earthUrl from './data/earth_relief.jpg';
import moonUrl from './data/moon.jpg';

const Y = 0.004;                                  // 尺子面高
const X0 = -0.185, K = 0.0405;                    // 尺子上 10^5 km 的位置、每一格（乘 10）的长度
const LOG0 = 5;                                   // 尺子从 10^5 km（100 thousand）开始
const XL = X0 + 9 * K;                            // 尺子末端（10^14 km）
const EARTH_X = X0 - 0.022;
const xOf = (km) => X0 + (Math.log10(km) - LOG0) * K;
const kmOf = (x) => 10 ** ((x - X0) / K + LOG0);
const LIN_L = XL - EARTH_X - 0.01;                // 真实比例时：从地球到 40 trillion 的长度
const xLin = (km) => EARTH_X + (km / 4e13) * LIN_L;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);

// 读数：英文、中文两种数法（两位有效数字）
function sig2(v) { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }
function trim(v) { return (Math.round(v * 10) / 10).toString(); }
export function enWords(km) {
  const v = sig2(km);
  if (v >= 1e12) return `${trim(v / 1e12)} trillion`;
  if (v >= 1e9) return `${trim(v / 1e9)} billion`;
  if (v >= 1e6) return `${trim(v / 1e6)} million`;
  if (v >= 1e3) return `${trim(v / 1e3)} thousand`;
  return trim(v);
}
export function zhWords(km) {
  const v = sig2(km);
  if (v >= 1e12) return `${trim(v / 1e12)} 万亿`;
  if (v >= 1e8) return `${trim(v / 1e8)} 亿`;
  if (v >= 1e4) return `${trim(v / 1e4)} 万`;
  return trim(v);
}

const BEATS = [
  { key: 'crew', km: 4e5, tol: 0.18, en: '400,000', quote: 'The farthest that any human has travelled in space is only about <b>400,000 kilometres</b>, to the far side of the moon.', ask: '人类到过的最远处：把载人飞船拖到课文说的地方。' },
  { key: 'voyager', km: 2.5e10, tol: 0.12, en: '25 billion', quote: 'By 2025, Voyager 1 was over <b>25 billion kilometres</b> from Earth.', ask: '旅行者 1 号：照课文的数，把它拖过去。' },
  { key: 'proxima', km: 4e13, tol: 0.12, en: '40 trillion', quote: 'That star is 4.2 light years away—about <b>40 trillion kilometres</b>!', ask: '比邻星：照课文的数，把它摆上去。' },
];
const PLANETS = [
  { name: 'Mars', zh: '火星', km: 2.28e8, r: 0.0026, color: 0xc1603a, h: 0.016 },
  { name: 'Jupiter', zh: '木星', km: 7.78e8, r: 0.0046, color: 0xd2b08a, h: 0.016 },
  { name: 'Saturn', zh: '土星', km: 1.43e9, r: 0.004, color: 0xe2c98f, ring: true, h: 0.03 },
  { name: 'Uranus', zh: '天王星', km: 2.87e9, r: 0.0032, color: 0x9fd3d8, h: 0.016 },
  { name: 'Neptune', zh: '海王星', km: 4.5e9, r: 0.0031, color: 0x5476c9, h: 0.03 },
];

export default {
  id: 'starreach',
  fig: 'Section B',
  title: '星星有多远',
  flow: 'explore',
  ask: '课文说，星星比任何人想象的都远（farther away than anyone imagined）。<br>到底有多远？照课文把它们摆出来。',
  need: '照课文里的数，把载人飞船、旅行者 1 号、比邻星拖到尺子上。',
  conclusion: {
    crops: [{ page: 64, rect: [60, 255, 505, 360] }, { page: 64, rect: [60, 640, 505, 700] }],
    quote: 'Since the beginning of human history, people have looked up at the stars and wondered what they were like. … They are real places like our own sun, and they are farther away than anyone imagined. This raises the question: Can we visit the stars one day?',
    why: '英文按“千”分组：thousand、million、billion、trillion，每个词比上一个大 1000 倍；中文按“万”分组：万、亿、万亿，每个词比上一个大 10000 倍。所以 billion 是十亿，25 billion 是 250 亿，不是 25 亿；40 trillion 是 40 万亿。<br><br>换成真实比例：如果地球到月球是 1 厘米，旅行者 1 号在约 650 米外，比邻星在约 1,040 千米外，差不多是北京到上海的直线距离。人类亲自到过的地方，只到月球背面。这就是课文第三段说的挑战：去火星要六到九个月，去别的恒星可能要几十万年；第四段的期待：让宇航员在路上“冬眠”，造快得多的飞船——难，但不完全是空想。',
    src: '课本 · Unit 6 Section B “Reaching for the Stars”；行星距离为到太阳的平均距离（约数），月球平均距离 384,400 km',
  },

  create({ tag, aim }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
    let ui = null, dead = false, last = now();
    const S = { beat: 0, placed: {}, real: 0, realTo: 0, realAt: -9, misread: false, done: false, hint: 0, beatAt: 0 };
    const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const lit = (o) => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0, ...o });
    const quiet = (m) => { m.raycast = () => {}; return m; };          // 点不中（取景照样算它）
    const EN = '#b8621c', ZH = '#5d6b78', INK = '#2b2620';

    // ================= 量天尺：一条纸带，每格乘 10；斜着铺，从近处的地球伸向远处 =================
    const ANG = 0.42;          // 纸带的方向：往右、往里
    const axis = new THREE.Group(); axis.rotation.y = ANG; axis.position.set(0.012, 0, 0.004); group.add(axis);
    const W = XL - (EARTH_X - 0.014), D = 0.08, XC = (XL + EARTH_X - 0.014) / 2;
    const px = (x) => ((x - (EARTH_X - 0.014)) / W);          // 尺子坐标 → 贴图横向比例
    const drawLog = (g, w, h) => {
      g.fillStyle = '#f6efdf'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(120,96,60,0.06)'; for (let i = 0; i < 1400; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      const yMid = h * 0.5;
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px(X0) * w, yMid); g.lineTo(w * 0.995, yMid); g.stroke();
      const EN_W = [['100', 'thousand'], ['1', 'million'], ['10', 'million'], ['100', 'million'], ['1', 'billion'], ['10', 'billion'], ['100', 'billion'], ['1', 'trillion'], ['10', 'trillion'], ['100', 'trillion']];
      const ZH_W = ['10 万', '100 万', '1000 万', '1 亿', '10 亿', '100 亿', '1000 亿', '1 万亿', '10 万亿', '100 万亿'];
      for (let i = 0; i <= 9; i++) {
        const x = px(X0 + i * K) * w;
        const enBig = i % 3 === 1, zhBig = i % 4 === 3;          // 英文每三格换一个词（million、billion、trillion）；中文每四格（亿、万亿）
        g.strokeStyle = INK; g.lineWidth = enBig || zhBig ? 5 : 3;
        g.beginPath(); g.moveTo(x, yMid - (enBig ? 70 : 38)); g.lineTo(x, yMid + (zhBig ? 70 : 38)); g.stroke();
        g.textAlign = 'center';
        g.fillStyle = EN; g.font = `700 ${enBig ? 84 : 72}px Georgia, "Times New Roman", serif`; g.fillText(EN_W[i][0], x, yMid - 168);
        g.font = `${enBig ? 700 : 500} ${enBig ? 70 : 58}px Georgia, "Times New Roman", serif`; g.fillText(EN_W[i][1], x, yMid - 92);
        g.fillStyle = ZH; g.font = `${zhBig ? 700 : 500} ${zhBig ? 74 : 62}px "Songti SC", "STSong", serif`; g.fillText(ZH_W[i], x, yMid + 140);
        if (i < 9) for (let k = 2; k <= 9; k++) { const xm = px(X0 + (i + Math.log10(k)) * K) * w; g.lineWidth = 2; g.beginPath(); g.moveTo(xm, yMid - 16); g.lineTo(xm, yMid + 16); g.stroke(); }
      }
      g.fillStyle = 'rgba(43,38,32,0.6)'; g.font = '500 50px "PingFang SC", sans-serif'; g.textAlign = 'left';
      g.fillText('每一格 × 10（千米）', px(X0) * w, h - 34);
    };
    const drawLin = (g, w, h) => {
      g.fillStyle = '#f6efdf'; g.fillRect(0, 0, w, h);
      const yMid = h * 0.5;
      g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px(EARTH_X) * w, yMid); g.lineTo(w * 0.995, yMid); g.stroke();
      for (let i = 0; i <= 4; i++) {
        const x = px(xLin(i * 1e13)) * w;
        g.lineWidth = 4; g.beginPath(); g.moveTo(x, yMid - 50); g.lineTo(x, yMid + 50); g.stroke();
        g.textAlign = 'center'; g.fillStyle = EN; g.font = '700 76px Georgia, serif'; g.fillText(i ? `${i * 10} trillion` : '0', x, yMid - 100);
        g.fillStyle = ZH; g.font = '500 66px "Songti SC", serif'; g.fillText(i ? `${i * 10} 万亿` : '0', x, yMid + 140);
      }
      g.fillStyle = 'rgba(43,38,32,0.6)'; g.font = '500 50px "PingFang SC", sans-serif'; g.textAlign = 'left';
      g.fillText('真实比例：每一段一样长', px(EARTH_X) * w, h - 34);
    };
    const TEXH = Math.round(4096 * D / W);          // 贴图的长宽比和纸带一样，字才不会被拉扁
    const logTex = tex(4096, TEXH, drawLog), linTex = tex(4096, TEXH, drawLin);
    const tapeMat = new THREE.MeshStandardMaterial({ map: logTex, roughness: 0.95 });
    const tapeLin = new THREE.MeshStandardMaterial({ map: linTex, roughness: 0.95, transparent: true, opacity: 0 });
    const tapeGeo = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2);
    const tape = quiet(new THREE.Mesh(tapeGeo, tapeMat)); tape.position.set(XC, Y, 0); tape.receiveShadow = true; axis.add(tape);
    const tape2 = quiet(new THREE.Mesh(tapeGeo, tapeLin)); tape2.position.set(XC, Y + 0.0004, 0); axis.add(tape2);
    // 纸带的厚度和卷起来的一头
    { const edge = quiet(new THREE.Mesh(new THREE.BoxGeometry(W, 0.0015, D), lit({ color: 0xe8dcc0 }))); edge.position.set(XC, Y - 0.0008, 0); edge.castShadow = true; axis.add(edge);
      const roll = quiet(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, D * 1.02, 32), lit({ color: 0xeee3c8, roughness: 0.9 }))); roll.rotation.x = Math.PI / 2; roll.position.set(XL + 0.012, Y + 0.008, 0); roll.castShadow = true; axis.add(roll); }

    // ================= 天体和器物：钉在尺子上的小模型 =================
    const pinMat = lit({ color: 0xb08d57, metalness: 0.6, roughness: 0.35 });
    const onPin = (obj, h) => { const g = new THREE.Group(); const pin = quiet(new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, h, 8), pinMat)); pin.position.y = h / 2; g.add(pin, obj); obj.position.y = h; g.userData.h = h; return g; };
    const L = new THREE.TextureLoader();
    // 地球
    const earthMat = lit({ color: 0xffffff, roughness: 0.8 });
    L.load(earthUrl, (t) => { if (dead) return; t.colorSpace = THREE.SRGBColorSpace; earthMat.map = t; earthMat.needsUpdate = true; });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.0078, 48, 32), earthMat); earth.castShadow = true; quiet(earth);
    const earthPin = onPin(earth, 0.022); earthPin.position.set(EARTH_X, Y, 0); axis.add(earthPin);
    // 月球
    const moonMat = lit({ color: 0xd8d4cc, roughness: 0.95 });
    L.load(moonUrl, (t) => { if (dead) return; t.colorSpace = THREE.SRGBColorSpace; moonMat.map = t; moonMat.needsUpdate = true; });
    const moon = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.0024, 32, 24), moonMat)); moon.castShadow = true;
    const moonPin = onPin(moon, 0.016); moonPin.position.set(xOf(384400), Y, 0); axis.add(moonPin);
    // 行星：照“离太阳的平均距离”立在尺子上，当作参照
    const planetPins = PLANETS.map((p) => {
      const m = quiet(new THREE.Mesh(new THREE.SphereGeometry(p.r, 32, 24), lit({ color: p.color, roughness: 0.75 }))); m.castShadow = true;
      if (p.ring) { const ring = quiet(new THREE.Mesh(new THREE.RingGeometry(p.r * 1.35, p.r * 2.1, 48), new THREE.MeshStandardMaterial({ color: 0xd9c49a, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }))); ring.rotation.x = -Math.PI / 2 + 0.45; m.add(ring); }
      const g = onPin(m, p.h); g.position.set(xOf(p.km), Y, 0); axis.add(g);          // 挨得近的几颗高低错开，名字不叠
      const t = tag(`${p.name}<small>${p.zh}</small>`, 'sr-planet'); t.loc(g, 0, p.h + p.r + 0.006, 0);
      return { ...p, g, t };
    });
    const moonTag = tag('the Moon<small>月球</small>', 'sr-planet'); moonTag.loc(moonPin, 0, 0.024, 0);
    const earthTag = tag('Earth<small>地球</small>', 'sr-planet'); earthTag.loc(earthPin, 0, 0.036, 0);

    // 载人飞船（小小的返回舱）
    const crew = new THREE.Group();
    { const cap = new THREE.Mesh(new THREE.ConeGeometry(0.0042, 0.0058, 24, 1, true), lit({ color: 0xece8de, roughness: 0.5, side: THREE.DoubleSide })); cap.position.y = 0.0029; crew.add(cap);
      const heat = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 24).rotateX(Math.PI / 2), lit({ color: 0x6b5a48 })); crew.add(heat);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.0018, 0.0012), new THREE.MeshBasicMaterial({ color: 0xd8322b, side: THREE.DoubleSide })); flag.position.set(0, 0.0032, 0.0034); crew.add(flag); }
    // 旅行者 1 号：碟形天线、仪器舱、长杆、金唱片
    const voyager = new THREE.Group();
    { const dish = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 32, 8, 0, Math.PI * 2, 0, 0.55), lit({ color: 0xf1efe9, roughness: 0.4, side: THREE.DoubleSide })); dish.rotation.x = Math.PI; dish.position.y = 0.0055; voyager.add(dish);
      const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.0018, 10), lit({ color: 0x9a8c6a, metalness: 0.5, roughness: 0.4 })); bus.position.y = 0.0022; voyager.add(bus);
      const rec = new THREE.Mesh(new THREE.CylinderGeometry(0.0013, 0.0013, 0.0003, 24), lit({ color: 0xe0b23a, metalness: 0.9, roughness: 0.25, emissive: 0x3a2a05 })); rec.rotation.z = Math.PI / 2; rec.position.set(0.003, 0.0022, 0); voyager.add(rec);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.00025, 0.00025, 0.016, 6), lit({ color: 0x4a4a4a })); boom.rotation.z = Math.PI / 2.4; boom.position.set(-0.006, 0.004, 0); voyager.add(boom); }
    // 比邻星：一颗红矮星
    const proxima = new THREE.Group();
    { const star = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 32, 24), new THREE.MeshBasicMaterial({ color: 0xff7a4a })); star.position.y = 0.0045; proxima.add(star);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,150,90,0.9)'); r.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(0.022); glow.position.y = 0.0045; proxima.add(glow); }
    const movers = {
      crew: { obj: crew, home: [EARTH_X + 0.022, 0.05], h: 0.02 },          // 先停在纸带前面，拖上去
      voyager: { obj: voyager, home: [EARTH_X + 0.06, 0.055], h: 0.022 },
      proxima: { obj: proxima, home: [EARTH_X + 0.1, 0.055], h: 0.02 },
    };
    const MOV = {};
    for (const [k, m] of Object.entries(movers)) {
      const pin = quiet(new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, m.h, 8), pinMat)); pin.position.y = m.h / 2;
      const g = new THREE.Group(); g.add(pin, m.obj); m.obj.position.y = m.h; m.obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
      const pick = new THREE.Mesh(new THREE.BoxGeometry(0.02, m.h + 0.014, 0.02), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = (m.h + 0.014) / 2; g.add(pick);
      g.position.set(m.home[0], Y, m.home[1]); axis.add(g);
      const read = tag('', 'sr-read'); read.loc(g, 0, m.h + 0.018, 0); read.show(false);
      MOV[k] = { ...m, g, pick, read, x: m.home[0], on: false, at: null };
    }
    const nameTags = { crew: tag('载人飞船', 'sr-planet'), voyager: tag('Voyager 1<small>旅行者 1 号</small>', 'sr-planet'), proxima: tag('Proxima Centauri<small>比邻星</small>', 'sr-planet') };
    for (const [k, t] of Object.entries(nameTags)) t.loc(MOV[k].g, 0, -0.008, 0.014);

    // ================= 此刻那一句（课文原句）和读数 =================
    const css = document.createElement('style');
    css.textContent = `.tag3d.sr-planet{font:600 11px/1.1 Georgia,serif;color:#3a3128;text-align:center;background:none;border:none;box-shadow:none;padding:0;pointer-events:none;text-shadow:0 0 3px #fff,0 0 6px #fff}
      .tag3d.sr-planet small{display:block;font:500 10px/1.15 "Songti SC",serif;color:#6d655c}
      .tag3d.sr-read{font:700 14px/1.2 Georgia,serif;color:${EN};background:rgba(255,252,244,.94);border:1px solid #e3d5b8;border-radius:6px;padding:4px 8px;white-space:nowrap;pointer-events:none}
      .tag3d.sr-read small{display:block;font:500 12px/1.3 "Songti SC",serif;color:${ZH}}
      .tag3d.sr-read.bad{color:#b33b2a;border-color:#e7b1a6}
      .sr-quote{font:16px/1.55 Georgia,"Times New Roman",serif;color:#2b2620;background:#fbf6ea;border-left:3px solid ${EN};padding:8px 12px;margin:8px 0}
      .sr-quote b{color:${EN}}
      .sr-ideas{display:grid;gap:6px;margin-top:10px}
      .sr-ideas div{font:14px/1.4 Georgia,serif;color:#9a9188;border:1px dashed #d8ccb4;border-radius:6px;padding:6px 8px;transition:all .4s}
      .sr-ideas div.on{color:#2b2620;border-style:solid;border-color:${EN};background:#fffaf0}
      .sr-ideas div b{font-family:"PingFang SC",sans-serif;font-size:12px;color:${EN};margin-right:6px}
      .sr-real{margin-top:10px}`;
    document.head.appendChild(css);
    const quoteEl = document.createElement('div'); quoteEl.className = 'sr-quote';
    const realBtn = document.createElement('button'); realBtn.className = 'go sr-real'; realBtn.textContent = '换成真实比例 →'; realBtn.hidden = true;
    const ideas = document.createElement('div'); ideas.className = 'sr-ideas';
    const IDEAS = [['P1', 'Humans have long been curious about the stars.'], ['P2', 'No spacecraft has travelled close to a star.'], ['P3', 'Long distance space travel is difficult for humans.'], ['P4', 'In the future, it may be possible to visit a star.']];
    const ideaEls = IDEAS.map(([p, t]) => { const d = document.createElement('div'); d.innerHTML = `<b>${p}</b>${t}`; ideas.append(d); return d; });

    const say = (msg) => ui?.status?.(msg);
    const beat = () => BEATS[S.beat];
    const showBeat = () => {
      const b = beat();
      if (!b) return;
      quoteEl.innerHTML = b.quote;
      say(b.ask);
      for (const [k, m] of Object.entries(MOV)) m.read.show(k === b.key);
      S.beatAt = now(); S.hint = 0;
    };
    const finish = () => {
      S.done = true; quoteEl.innerHTML = 'They are real places like our own sun, and they are <b>farther away than anyone imagined</b>.';
      say('三样都摆好了。再看一眼真实比例——课文那句话就在这里。');
      ideaEls[2].classList.add('on'); ideaEls[3].classList.add('on');
      ui?.unlock?.();
    };

    // ================= 拖：沿着尺子走 =================
    const placeAt = (k, x) => {
      const m = MOV[k]; m.x = clamp(x, X0 - 0.004, XL); m.on = true;
      m.g.position.set(m.x, Y, 0.045);
      const km = kmOf(m.x), b = beat();
      m.read.text(`${enWords(km)} km<small>${zhWords(km)} 千米</small>`);
      const bad = k === 'voyager' && Math.abs(Math.log10(km) - Math.log10(2.5e9)) < 0.08;          // 停在 25 亿（2.5 billion）附近：把 billion 当成了亿
      m.read.el.classList.toggle('bad', bad);
      return { km, b };
    };
    const tryDrop = (k) => {
      const m = MOV[k], b = beat();
      if (!b || b.key !== k) return;
      const km = kmOf(m.x);
      if (Math.abs(Math.log10(km) - Math.log10(b.km)) <= b.tol) {
        placeAt(k, xOf(b.km)); S.placed[k] = true; sfx.clink?.({ freq: 1320, gain: 0.04 });
        m.read.text(`${b.en} km<small>${zhWords(b.km)} 千米</small>`); m.read.el.classList.remove('bad');
        if (k === 'crew') { ideaEls[0].classList.add('on'); say('对：人类亲自到过的最远处，就在月球那里。'); }
        if (k === 'voyager') say(S.misread ? '对了：billion 是十亿，25 billion 是 250 亿千米，早就飞过了所有行星。' : '对：25 billion 是 250 亿千米，比海王星还远五倍多。');
        if (k === 'proxima') { ideaEls[1].classList.add('on'); say('比邻星在 40 trillion，也就是 40 万亿千米。旅行者飞了 48 年，还差得远。'); }
        setTimeout(() => { if (dead) return; S.beat++; if (S.beat < BEATS.length) showBeat(); else { realBtn.hidden = false; say('三样都摆好了。这条尺子每一格乘 10。换成真实比例看看？'); } }, 1400);
      } else if (k === 'voyager' && Math.abs(Math.log10(km) - Math.log10(2.5e9)) < 0.1) {
        S.misread = true; say('停在这里，读数是 2.5 billion——课文说的是 25 billion。billion 是“十亿”，不是“亿”：英文每 1000 倍换一个词。');
      } else {
        say(`读数是 ${enWords(km)}，课文说的是 ${b.en}。`);
      }
    };
    const drags = Object.entries(MOV).map(([k, m]) => ({
      obj: m.pick, plane: 'xz', offset: Y, keepOffset: true,
      enabled: () => !S.done && beat()?.key === k && !S.placed[k],
      hint: () => '沿着尺子拖',
      onDrag: (p) => { const q = axis.worldToLocal(root.localToWorld(p.clone())); placeAt(k, q.x); m.read.show(true); },          // 鼠标落在桌面上的点，换成纸带上的位置
      onEnd: (moved) => { if (moved) tryDrop(k); },
    }));
    const drag = draggable(root, drags, { highlight: true });

    realBtn.onclick = () => { S.realTo = S.realTo ? 0 : 1; S.realAt = now(); realBtn.textContent = S.realTo ? '回到每格 × 10' : '换成真实比例 →'; if (S.realTo && !S.done) setTimeout(() => { if (!dead) finish(); }, 2600); };

    return {
      group: root, card: false, place: 'spread', scale: 0.98,
      size: { w: 0.44, d: 0.2, h: 0.08 },
      view: { elev: 46, azim: 0, lookY: 0.2, frameMargin: 1.04 },
      pointer: drag,
      mount(u) {
        ui = u; u.controls?.append(quoteEl, realBtn, ideas);
        ui.go?.(1); showBeat();
        requestAnimationFrame(() => aim?.([0, 0.72, 0.69]));
      },
      dispose() { dead = true; drag.dispose?.(); css.remove(); for (const t of [...planetPins.map((p) => p.t), moonTag, earthTag, ...Object.values(nameTags), ...Object.values(MOV).map((m) => m.read)]) t.remove(); },
      update() {
        const t = now(), dt = Math.min(0.05, t - last); last = t;
        // 换成真实比例：每样东西从对数位置滑到真实位置
        const target = S.realTo, k0 = clamp((t - S.realAt) / 2.4, 0, 1), e = smooth(k0);
        S.real = target ? e : 1 - e;
        const r = S.real;
        tapeMat.opacity = 1; tapeLin.opacity = r;
        moonPin.position.x = THREE.MathUtils.lerp(xOf(384400), xLin(384400), r);
        for (const p of planetPins) { p.g.position.x = THREE.MathUtils.lerp(xOf(p.km), xLin(p.km), r); p.t.show(r < 0.35); }
        for (const [k, m] of Object.entries(MOV)) if (S.placed[k]) { const b = BEATS.find((x) => x.key === k); m.g.position.x = THREE.MathUtils.lerp(xOf(b.km), xLin(b.km), r); }
        moonTag.show(r < 0.35); nameTags.crew.show(r < 0.35);
        earth.rotation.y += dt * 0.15;
        // 卡住很久，才一级一级给提示
        const b = beat();
        if (b && !S.done && S.hint < 1 && t - S.beatAt > 18) { S.hint = 1; if (b.key === 'voyager') say('提示：英文每 1000 倍换一个词。1 billion = 1000 million，看尺子上面那一排。'); else say(`提示：在尺子上面那一排找 ${b.en}。`); }
        drag.update?.(dt);
      },
      debug: {
        get S() { return S; }, enWords, zhWords, xOf, kmOf,
        qa: [
          { name: '载人飞船拖到月球', run: () => { placeAt('crew', xOf(4e5)); tryDrop('crew'); }, wait: 1.8 },
          { name: '旅行者：先放到 25 亿（读错）', run: () => { placeAt('voyager', xOf(2.5e9)); tryDrop('voyager'); }, wait: 0.8 },
          { name: '旅行者：放到 25 billion', run: () => { placeAt('voyager', xOf(2.5e10)); tryDrop('voyager'); }, wait: 1.8 },
          { name: '比邻星放到 40 trillion', run: () => { placeAt('proxima', xOf(4e13)); tryDrop('proxima'); }, wait: 1.8 },
          { name: '换成真实比例', run: () => realBtn.click(), wait: 3.2 },
        ],
      },
    };
  },
};
