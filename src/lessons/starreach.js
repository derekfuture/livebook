// 英语 九年级上册 Unit 6 Beyond Earth · Section B 1a–1e 阅读 Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 顺序（按老师的思路）：
//   1. 古人的想象：李白在山顶仰望星空（真实数据做的银河 + 剪影），《夜宿山寺》整首出现。
//   2. 现代人知道了真相：星星是真实的太阳，比想象的远得多 → 提出真正的问题 Can we visit the stars one day?
//   3. 往外飞（滚轮或在画面上往上拖）：先经过 Section A 学过的天宫、巡天、嫦娥六号、祝融号，看它们在哪条轨道上；
//      再到旅行者 1 号（1977 年发射，带着地球的声音和图片，2025 年离地球 250 亿千米）；再到比邻星：4.2 光年，
//      一光年是光走一年的距离（约 9.46 万亿千米）：光从太阳到地球 8 分钟，到旅行者 1 号约 23 小时，到比邻星 4.2 年。
//   4. 现在的挑战是时间：人类只到过 40 万千米（月球背面），去火星也要六到九个月——吃喝怎么办？健康和安全呢？留给课堂讨论。
//   5. 期待（在路上睡觉 / 更快的飞船）→ 回到李白，接单元大问题。
// 事实：天宫轨道高约 390 km；巡天（中国空间站望远镜）计划与天宫共轨；嫦娥六号 2024 年在月球背面取回 1,935.3 克样品；
//   祝融号 2021 年在火星乌托邦平原着陆；人类最远 400,171 km（阿波罗 13 号）；旅行者 1 号约 17 km/s；光速约 30 万 km/s。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildSpace, SPACE_CSS, POS, RAD, AU, LY } from './kit/spaceScene.js';
import { distanceRail, RAIL_CSS, enNum, zhNum } from './kit/distanceRail.js';

const ART = '/english/space/';
const CSS = `
${SPACE_CSS}
${RAIL_CSS}
.pt{position:absolute;inset:0;overflow:hidden;z-index:1;background:#02040a;transition:opacity 1.2s ease;pointer-events:none}
.pt .lay{position:absolute;left:-4%;top:-4%;width:108%;height:108%;will-change:transform}
.pt .lay img{position:absolute;display:block}
.pt .sky img{left:0;top:0;width:100%;height:100%;object-fit:cover}
.pt .tower img{right:-6%;bottom:-5%;width:78%;height:auto}
.pt .poet img{left:2%;bottom:2%;width:52%;height:auto}
.pt .glow{position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(to top,rgba(92,112,150,.62),rgba(60,78,118,.32) 38%,rgba(30,40,70,0));pointer-events:none}
.pt .glow::after{content:"";position:absolute;left:-10%;width:70%;bottom:-10%;height:70%;background:radial-gradient(ellipse at 40% 80%,rgba(150,165,200,.35),transparent 65%)}
.pt canvas{position:absolute;inset:0;width:100%;height:100%}
.pt .bloom{position:absolute;inset:0;background:radial-gradient(circle at var(--sx,55%) var(--sy,30%),rgba(240,245,255,var(--a,0)) 0,rgba(205,220,255,calc(var(--a,0) * .6)) calc(var(--r,0) * 1vmax),rgba(0,0,0,0) calc(var(--r,0) * 2.6vmax))}
.lb-poem{position:absolute;left:38vw;top:14vh;z-index:4;pointer-events:none;display:flex;gap:1.4vw;align-items:flex-start;transition:opacity 1.2s}
.lb-poem .cols{writing-mode:vertical-rl;white-space:nowrap;font:500 clamp(26px,2.6vw,44px)/2.05 "Kaiti SC","STKaiti","KaiTi","Songti SC",serif;color:rgba(247,241,228,.94);letter-spacing:.24em;text-shadow:0 2px 22px rgba(0,0,0,.9)}
.lb-poem .cols span{display:block;transition:color .8s}
.lb-poem .cols span.hl{color:#ffd59a}
.lb-poem .ti{writing-mode:vertical-rl;font:500 clamp(13px,1.05vw,17px)/1.6 "Kaiti SC","STKaiti","KaiTi",serif;color:rgba(255,213,154,.78);letter-spacing:.28em;margin-top:.4em}
.sr-read{position:absolute;right:24px;top:72px;z-index:4;text-align:right;pointer-events:none;transition:opacity .4s}
.sr-read .n{font:600 clamp(26px,2.6vw,46px)/1.1 Georgia,serif;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.sr-read .n small{font-size:.55em;color:rgba(255,255,255,.75)}
.sr-read .z{font:500 clamp(14px,1.2vw,19px)/1.5 "PingFang SC",sans-serif;color:#ffd59a;margin-top:2px}
.sr-read .w{font:500 12px/1.55 "PingFang SC",sans-serif;color:rgba(255,255,255,.66);margin-top:3px}
.sr-hint{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;text-align:center;color:#fff;font:600 16px "PingFang SC",sans-serif;text-shadow:0 1px 10px rgba(0,0,0,.9);transition:opacity .8s}
.sr-hint i{display:block;margin:0 auto 10px;width:26px;height:42px;border:2px solid rgba(255,255,255,.8);border-radius:14px;position:relative}
.sr-hint i::after{content:"";position:absolute;left:50%;top:8px;width:4px;height:8px;margin-left:-2px;border-radius:2px;background:#fff;animation:sr-wheel 1.6s infinite}
@keyframes sr-wheel{0%{transform:translateY(0);opacity:1}100%{transform:translateY(14px);opacity:0}}
.sr-panel{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:6;width:min(900px,84vw);padding:22px 26px;border-radius:18px;background:rgba(8,11,20,.86);border:1px solid rgba(255,213,154,.32);backdrop-filter:blur(10px);color:#fff;display:flex;gap:26px;align-items:center;animation:sr-pop .45s ease-out}
@keyframes sr-pop{from{opacity:0;transform:translate(-50%,-44%)}to{opacity:1;transform:translate(-50%,-50%)}}
.sr-panel svg{flex:none;width:min(280px,28vw);height:auto}
.sr-panel h3{margin:0 0 6px;font:600 13px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-panel p{margin:4px 0 12px;font:17px/1.55 Georgia,serif}
.sr-panel p small{display:block;font:13px/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.75)}
.sr-panel button,.sr-choice button{font:600 14px "PingFang SC",sans-serif;color:#fff;background:rgba(224,145,58,.85);border:0;border-radius:18px;padding:8px 16px;cursor:pointer}
.sr-panel .x{position:absolute;right:14px;top:10px;background:none;font-size:18px;padding:4px 8px;color:rgba(255,255,255,.6)}
.sr-rec{transform:translate(-50%,-50%);width:160px;height:160px;border-radius:50%;cursor:pointer}
.sr-rec::after{content:"";position:absolute;inset:44px;border-radius:50%;box-shadow:0 0 0 0 rgba(255,213,154,.5);animation:sr-ping 2.2s infinite}
@keyframes sr-ping{0%{box-shadow:0 0 0 0 rgba(255,213,154,.45)}100%{box-shadow:0 0 0 46px rgba(255,213,154,0)}}
.sr-choice{position:absolute;left:50%;bottom:clamp(250px,31vh,300px);transform:translateX(-50%);z-index:5;display:flex;gap:12px}
.sr-choice button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.26);padding:10px 18px;font-size:15px}
.sr-choice button.on{background:rgba(224,145,58,.85);border-color:rgba(255,200,130,.9)}
.sr-credit{position:absolute;left:24px;bottom:12px;z-index:4;font:11px "PingFang SC",sans-serif;color:rgba(255,255,255,.34);pointer-events:none}
`;

export default {
  id: 'starreach',
  fig: 'Section B 1b',
  title: 'Reaching for the Stars：从李白到旅行者 1 号',
  flow: 'explore',
  ask: 'Can we visit the stars one day?',
  need: '课文里的数字就是飞过的距离。',
  conclusion: { crops: [{ page: 64, rect: [60, 255, 505, 360] }, { page: 64, rect: [60, 640, 505, 700] }], quote: 'They are real places like our own sun, and they are farther away than anyone imagined.', src: '课本 · Unit 6 Section B Reaching for the Stars' },

  create() {
    const group = new THREE.Group();
    let W = null, style = null, dead = false, beat = -1;
    const S = {};

    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        W = englishWorld(u, { crumb: '人教版 英语 九年级上册 · Unit 6 Beyond Earth', title: 'Reaching for the Stars · Section B 1a–1e', unit: 'u6open', exposure: 1.0, bloom: { strength: 0.7, radius: 0.5, threshold: 0.72 } });
        style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
        const { camera, root } = W;
        camera.near = 0.05; camera.far = 30000; camera.updateProjectionMatrix();
        const el = (cls, html = '', before = null) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; if (before) root.insertBefore(e, before); else root.append(e); return e; };
        el('sr-credit', '银河、行星贴图：Solar System Scope（CC BY 4.0）· 旅行者 1 号模型：NASA · 剪影：AI 生成');
        const sp = buildSpace(W);

        // ── 李白仰望星空：真实的银河（同一张全景，后面太空里也是它）+ 山顶高楼和诗人的剪影
        const pt = el('pt', `<div class="lay sky"><img src="${ART}sky-ground.jpg" alt=""></div><canvas></canvas><div class="glow"></div><div class="lay tower"><img src="${ART}tower-sil.png" alt=""></div><div class="lay poet"><img src="${ART}libai-sil.png" alt=""></div><div class="bloom"></div>`, root.querySelector('.ew-labels'));
        const [laySky, layTower, layPoet] = ['.sky', '.tower', '.poet'].map((q) => pt.querySelector(q));
        const bloom = pt.querySelector('.bloom'), tw = pt.querySelector('canvas');
        const cam = { x: 0, y: 0, s: 1, tx: 0, ty: 0, ts: 1, sp: 0.45 };
        const twk = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: Math.random() * 1.1 + 0.5, p: Math.random() * 6.28 }));
        W.tick((dt, t) => {
          if (pt.style.opacity === '0') return;
          const k = Math.min(1, dt * cam.sp);
          cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.s += (cam.ts - cam.s) * k;
          const px = W.pointer.x, py = W.pointer.y;
          const put = (e, f) => { e.style.transform = `translate(${(cam.x - px * 0.8) * f}%, ${(cam.y - py * 0.5) * f}%) scale(${1 + (cam.s - 1) * f})`; };
          put(laySky, 0.35); put(layTower, 0.8); put(layPoet, 1.15);
          const w = (tw.width = tw.clientWidth), hh = (tw.height = tw.clientHeight), g = tw.getContext('2d'); g.clearRect(0, 0, w, hh);
          for (const s of twk) { const a = Math.max(0, Math.sin(t * 1.1 + s.p)) ** 10; if (a < 0.02) continue; g.fillStyle = `rgba(232,240,255,${a * 0.7})`; g.beginPath(); g.arc(s.x * w, s.y * hh, s.r, 0, 7); g.fill(); }
        });
        const paintingOn = (on) => { pt.style.opacity = on ? '1' : '0'; poem.style.opacity = on ? '1' : '0'; sp.group.visible = !on; };
        const poem = el('lb-poem', '<div class="cols"><span>危楼高百尺，</span><span>手可摘星辰。</span><span>不敢高声语，</span><span>恐惊天上人。</span></div><div class="ti">夜宿山寺 · 李白</div>');
        const lines = [...poem.querySelectorAll('.cols span')];

        // ── 右上角读数
        const read = el('sr-read'); read.style.opacity = 0;
        const drawRead = (km, what = '') => { const e = enNum(km).split(' '); read.innerHTML = `<div class="n">${e[0]} <small>${e[1] ? `${e[1]} ` : ''}km</small></div><div class="z">= ${zhNum(km)} 千米</div>${what ? `<div class="w">${what}</div>` : ''}`; read.style.opacity = 1; };
        const readText = (html) => { read.style.opacity = 1; read.innerHTML = html; };

        // ── Section A 学过的：天宫、巡天绕着地球，嫦娥六号在月球背面，祝融号在火星
        const orbitPts = (r, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.35, -Math.sin(a) * r).add(POS.earth); });
        const tgOrbit = sp.line(orbitPts(6761), POS.earth, { color: 0x9fd0ff, width: 1.6, opacity: 0.85 });
        const tg = sp.dot('tiangong', POS.earth, { color: 0xffffff, px: 16, label: 'Tiangong · 天宫<small>空间站 · 离地约 390 km · Section A</small>' });
        const xt = sp.dot('xuntian', POS.earth, { color: 0xffe3a6, px: 13, label: 'Xuntian · 巡天<small>中国空间站望远镜（计划发射）· Section A</small>', cls: 'l' });
        const onSurface = (bodyKm, r, lat, lon) => { const phi = THREE.MathUtils.degToRad(lon + 180), th = THREE.MathUtils.degToRad(90 - lat); return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)).multiplyScalar(r).add(bodyKm); };
        sp.dot('change6', onSurface(POS.moon, RAD.moon * 1.02, -41.6, -154), { color: 0xffd28a, px: 12, label: "Chang'e-6 · 嫦娥六号<small>2024 · 月球背面 · 取回 1,935.3 克样品</small>" });
        sp.dot('zhurong', onSurface(POS.mars, RAD.mars * 1.02, 25.1, 109.9), { color: 0xffd28a, px: 12, label: 'Zhurong · 祝融号<small>2021 · 在火星着陆</small>' });
        W.tick((dt, t) => { if (!sp.group.visible) return; const a = t * 0.9; const p = (ph) => new THREE.Vector3(Math.cos(a + ph) * 6761, Math.sin(a + ph) * 6761 * 0.35, -Math.sin(a + ph) * 6761).add(POS.earth); tg.km.copy(p(0)); xt.km.copy(p(-0.35)); });
        const md = POS.moon.clone().sub(POS.earth).normalize(), mside = new THREE.Vector3().crossVectors(md, new THREE.Vector3(0, 1, 0)).normalize();
        const apollo = sp.line(Array.from({ length: 201 }, (_, i) => { const a = (i / 200) * Math.PI * 2; return md.clone().multiplyScalar((1 - Math.cos(a)) * 0.5 * (384400 + 14700)).add(mside.clone().multiplyScalar(Math.sin(a * 2) * 26000)).add(POS.earth); }), POS.earth, { color: 0xffc27a, width: 2 });
        sp.dot('apollo', POS.earth.clone().add(md.clone().multiplyScalar(399100)), { color: 0xffd28a, px: 0, label: 'Apollo 13, 1970<small>人类到过的最远处 · 400,171 km</small>' }); sp.tags.apollo.dy = 26;

        // ── 往外飞：滚轮或在画面上往上拖；“下一步”跳到下一站
        const STOPS = [
          { S: 6761 / 2.2, km: 390, cap: { head: 'Section A · 我们学过的', en: 'The <span class="k">Tiangong</span> space station was completed in 2022.', keys: ['Tiangong', 'Xuntian'], zh: '天宫空间站离地面约 390 千米；巡天望远镜将和它在同一条轨道上。' }, what: 'Tiangong · 天宫离地面的高度', labels: ['earth', 'tiangong', 'xuntian'], tgo: true },
          { S: 384400 / 4.2, km: 384400, cap: { head: 'Section A · 我们学过的', en: "<span class=\"k\">Chang'e-6</span> collected 1,935.3 grams of moon samples.", keys: ["Chang'e-6", '1,935.3 grams'], zh: '嫦娥六号在月球背面取样带回地球。月球离地球约 38 万千米。' }, what: "the Moon · 月球（嫦娥六号）", labels: ['earth', 'moon', 'change6'] },
          { S: 2.6e8 / 5, km: 2.28e8, cap: { head: 'Section A · 我们学过的', en: 'The <span class="k">Zhurong</span> rover successfully landed on Mars.', keys: ['Zhurong', 'landed on Mars'], zh: '祝融号 2021 年在火星着陆。火星离太阳约 2.28 亿千米。' }, what: 'Mars · 火星（祝融号）', labels: ['earth', 'mars', 'sun', 'zhurong'] },
          { S: 2.5e10 / 5, km: 2.5e10, cap: { head: 'Paragraph 2 · Achievement', en: 'By 2025, <span class="k">Voyager 1</span> was over <span class="k">25 billion kilometres</span> from Earth', keys: ['Voyager 1', '25 billion kilometres'], zh: '旅行者 1 号是飞得最远的人造物体：2025 年，它离地球已经超过 250 亿千米，在海王星外很远的地方。' }, what: 'Voyager 1 · 旅行者 1 号', labels: ['sun', 'neptune', 'voyager', 'saturn'] },
        ];
        const Z = { on: false, log: 0, target: 0, min: Math.log10(6761 / 2.2), max: Math.log10(2.5e10 / 5), stop: -1 };
        const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
        let zoomRail = null, hint = null;
        const hideHint = () => { if (hint) { const hEl = hint; hint = null; hEl.style.opacity = '0'; setTimeout(() => hEl.remove(), 800); } };
        const setZ = (v) => { Z.target = Math.min(Z.max, Math.max(Z.min, v)); };
        const onWheel = (e) => { if (!Z.on) return; e.preventDefault(); setZ(Z.target + e.deltaY * 0.0022); hideHint(); };
        let dragY = null;
        const onDown = (e) => { if (!Z.on || e.target.closest('.ew-ctl,.ew-top,.dr,.sr-panel,.sr-choice')) return; dragY = e.clientY; hideHint(); };
        const onMove = (e) => { if (dragY == null) return; setZ(Z.target + (dragY - e.clientY) * 0.009); dragY = e.clientY; };
        const onUp = () => { dragY = null; };
        W.canvas.addEventListener('wheel', onWheel, { passive: false });
        root.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
        W.tick((dt) => {
          if (!Z.on) return;
          Z.log += (Z.target - Z.log) * Math.min(1, dt * 3.2);
          const L = Z.log, Sx = 10 ** L;
          const wSun = sm(6.4, 8.2, L);
          const tgt = POS.earth.clone().lerp(POS.sun, wSun);
          const dir = new THREE.Vector3(0.42, 0.34, 1).lerp(new THREE.Vector3(0.1, 0.78, 0.62), sm(7, 9.5, L)).normalize();
          sp.rig.S = Sx; sp.rig.dist = 14; sp.rig.fov = 45; sp.rig.tgt.copy(tgt); sp.rig.dir.copy(dir); sp.rig.up.set(0, 1, 0);
          let best = -1, bd = 0.33; STOPS.forEach((s, i) => { const d = Math.abs(L - Math.log10(s.S)); if (d < bd) { bd = d; best = i; } });
          sp.vis.orbits = L > 6.8 && L < 10.6 ? 1 : 0;
          tgOrbit.on = L < 4.6;
          const base = ['earth', ...(L < 4.6 ? ['tiangong', 'xuntian'] : []), ...(L > 4.4 && L < 6.3 ? ['moon', 'change6'] : []), ...(L > 6.3 ? ['sun'] : []), ...(L > 7.3 && L < 9.4 ? ['mars', 'zhurong'] : []), ...(L > 8.4 && L < 10.8 ? ['saturn', 'neptune'] : []), ...(L > 8.9 ? ['voyager'] : [])];
          sp.vis.labels = new Set(base); sp.vis.dots = new Set(base.filter((k) => ['tiangong', 'xuntian', 'change6', 'zhurong'].includes(k)));
          const camKm = Sx * 6;
          if (best >= 0) { if (Z.stop !== best) { Z.stop = best; W.caption(STOPS[best].cap); } drawRead(STOPS[best].km, STOPS[best].what); }
          else drawRead(camKm, 'the edge of the view · 画面边缘离地球的距离');
          if (zoomRail && !zoomRail.el.matches(':active')) zoomRail.set(Math.max(1e4, best >= 0 ? STOPS[best].km : camKm));
        });
        const startZoom = () => {
          Z.on = true; Z.log = Z.target = Z.min; Z.stop = -1;
          zoomRail = distanceRail(root, { label: 'you · 你在这里', from: 1e4, to: 1e14, start: 1e4, onDrag: (km) => { setZ(Math.log10(km / 6)); hideHint(); } });
          hint = el('sr-hint', '<i></i>滚轮，或在画面上往上拖：往外飞');
        };
        const stopZoom = () => { Z.on = false; zoomRail?.remove(); zoomRail = null; hint?.remove(); hint = null; tgOrbit.on = false; };
        const nextStop = () => { const i = STOPS.findIndex((s) => Math.log10(s.S) > Z.target + 0.05); if (i < 0) return false; setZ(Math.log10(STOPS[i].S)); hideHint(); return true; };
        const prevStop = () => { const arr = STOPS.map((s) => Math.log10(s.S)).filter((x) => x < Z.target - 0.05); if (!arr.length) return false; setZ(arr[arr.length - 1]); return true; };

        // ── 金唱片
        let recPanel = null, recHit = null;
        const pulsarSvg = () => { const L = [[0, 92], [22, 70], [40, 118], [65, 84], [90, 110], [118, 60], [140, 96], [165, 75], [190, 122], [215, 66], [240, 104], [262, 88], [290, 72], [325, 112]]; let s = '<svg viewBox="-150 -150 300 300"><circle r="146" fill="#d8a642"/><circle r="146" fill="none" stroke="#7a5514" stroke-width="2"/>'; for (const [a, l] of L) { const r = (a * Math.PI) / 180, x = Math.cos(r) * l, y = Math.sin(r) * l; s += `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#5a3d0c" stroke-width="1.6"/>`; for (let k = 0; k < 6; k++) { const f = 0.35 + k * 0.1, w = (k + a) % 3 === 0 ? 5 : 2.5; s += `<line x1="${(x * f - Math.sin(r) * w).toFixed(1)}" y1="${(y * f + Math.cos(r) * w).toFixed(1)}" x2="${(x * f + Math.sin(r) * w).toFixed(1)}" y2="${(y * f - Math.cos(r) * w).toFixed(1)}" stroke="#5a3d0c" stroke-width="1.2"/>`; } } s += '<line x1="0" y1="0" x2="140" y2="0" stroke="#5a3d0c" stroke-width="2.4"/><circle r="5" fill="#5a3d0c"/></svg>'; return s; };
        const openRecord = () => {
          if (recPanel) return;
          recPanel = el('sr-panel', `<button class="x">×</button>${pulsarSvg()}<div><h3>The Golden Record · 金唱片</h3><p>Where we are from<small>这张图用 14 颗脉冲星的方向和闪烁的快慢，标出太阳在银河里的位置。</small></p><p>Who we are<small>唱片里有 115 幅图、地球上的各种声音、55 种语言的问候和音乐。</small></p><button class="play">▶ Hello from the children of planet Earth.</button></div>`);
          recPanel.querySelector('.x').onclick = () => { recPanel.remove(); recPanel = null; };
          recPanel.querySelector('.play').onclick = () => { try { new Audio('/audio/yingyu-9s/u6/hello-earth.m4a').play(); } catch (e) { /* ignore */ } };
        };

        // ── 光年：一个光点从太阳出发，路上标出 8 分钟、23 小时、4.2 年
        const lightDot = sp.dot('light', POS.sun, { color: 0xffffff, px: 26, label: 'light · 光', cls: 'u' });
        const starLine = sp.line([POS.sun, POS.proxima], POS.sun, { color: 0xffd28a, width: 1.6, dashed: true, opacity: 0.75 }); starLine.dash = 4.0e13 / 90;

        // ── 去火星六到九个月
        const hoh = (() => { const r1 = AU, r2 = 1.524 * AU, a = (r1 + r2) / 2, e = (r2 - r1) / (r2 + r1), ang0 = 0.4; return Array.from({ length: 161 }, (_, i) => { const th = (i / 160) * Math.PI; const r = (a * (1 - e * e)) / (1 + e * Math.cos(th)); return new THREE.Vector3(Math.cos(ang0 + th) * r, 0, -Math.sin(ang0 + th) * r); }); })();
        const hohLine = sp.line(hoh, POS.sun, { color: 0xffc27a, width: 2 });
        const craft = sp.dot('craft', hoh[0], { color: 0xffd28a, px: 22, label: '', cls: 'u' }); sp.tags.craft.dy = -10;

        // ── 在路上睡觉 / 更快的飞船
        let choice = null;
        const yearsAt = (kms) => 4.0e13 / kms / (3600 * 24 * 365.25);
        const sailDot = sp.dot('sail', POS.sun, { color: 0xbfe0ff, px: 30, label: 'a much faster spacecraft<small>更快的飞船（设想）</small>', cls: 'u' });
        const choiceUI = () => {
          choice = el('sr-choice', '<button data-k="sleep">sleep during the journey · 在路上睡觉</button><button data-k="fast">much faster spacecraft · 更快的飞船</button>');
          const st = { sleep: false, fast: false, v: 17 };
          const show = () => { const y = yearsAt(st.v); readText(`<div class="n">${y >= 1000 ? `about ${(Math.round(y / 1000) * 1000).toLocaleString('en-US')}` : `about ${Math.round(y)}`} <small>years</small></div><div class="z">到比邻星 · ${st.v >= 1000 ? `光速的 ${Math.round((st.v / 299792) * 100)}%` : `${st.v} km/s（旅行者 1 号的速度）`}</div><div class="w">${st.sleep ? 'the crew sleep through it, like some animals do in winter · 宇航员一路睡着' : ''}</div>`); };
          choice.addEventListener('click', (e) => {
            const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; st[k] = !st[k]; b.classList.toggle('on', st[k]);
            if (k === 'fast') { const v0 = st.v, v1 = st.fast ? 0.2 * 299792 : 17, t0 = performance.now(); const off = W.tick(() => { const q = Math.min(1, (performance.now() - t0) / 1400); st.v = Math.round(Math.exp(Math.log(v0) + (Math.log(v1) - Math.log(v0)) * q)); show(); if (q >= 1) off(); }); sp.vis.dots.add('sail'); sp.vis.labels.add('sail'); S.sailAt = 0; S.sailV = st.fast ? 1 : 0.0003; }
            show();
          });
          show();
        };
        W.tick((dt) => { if (S.sailAt == null || !sp.group.visible) return; S.sailAt = Math.min(0.8, S.sailAt + dt * (S.sailV ?? 0) * 0.18); sailDot.km.copy(POS.proxima).multiplyScalar(S.sailAt); });
        const lineView = (a, b, frac = 10.5) => { const Lv = b.clone().sub(a).normalize(), Y = new THREE.Vector3(0, 1, 0), upv = Y.clone().sub(Lv.clone().multiplyScalar(Y.dot(Lv))).normalize(); let dir = new THREE.Vector3().crossVectors(upv, Lv).add(upv.clone().multiplyScalar(0.3)).normalize(); if (new THREE.Vector3().crossVectors(dir.clone().negate(), upv).dot(Lv) < 0) dir = new THREE.Vector3().crossVectors(Lv, upv).add(upv.clone().multiplyScalar(0.3)).normalize(); return { tgt: a.clone().lerp(b, 0.5), S: a.distanceTo(b) / frac, dir, dist: 14, fov: 45, up: upv }; };
        const earthMoonView = (() => { const Sx = 12742; const tgt = POS.earth.clone().add(md.clone().multiplyScalar(384400 * 0.18)).add(new THREE.Vector3(0, -0.32 * Sx, 0)); const c = POS.earth.clone().add(md.clone().multiplyScalar(-3.07 * Sx)).add(new THREE.Vector3(0, 0.66 * Sx, 0)).add(mside.clone().multiplyScalar(2.18 * Sx)); const d = c.clone().sub(tgt); return { tgt, S: Sx, dir: d.clone().normalize(), dist: d.length() / Sx, fov: 48 }; })();

        // ── 一步一步
        const reset = () => { stopZoom(); sp.vis.labels = new Set(); sp.vis.dots = new Set(); sp.vis.orbits = 0; sp.vis.voyager = 1; for (const o of sp.lines) if (!o.orbit) o.on = false; choice?.remove(); choice = null; recPanel?.remove(); recPanel = null; if (recHit) { W.untag(recHit); recHit = null; } S.sailAt = null; S.extra = null; read.style.opacity = 0; for (const l of lines) l.classList.remove('hl'); };
        W.tick((dt, t) => { if (S.extra) S.extra(dt, t); });
        const labels = (...k) => { for (const x of k) sp.vis.labels.add(x); };
        const intoSky = () => new Promise((done) => {
          bloom.style.setProperty('--sx', '52%'); bloom.style.setProperty('--sy', '34%');
          cam.sp = 1.1; cam.ts = 2.2; cam.ty = 10;
          const t0 = performance.now();
          const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / 2300), e = k * k * k; bloom.style.setProperty('--a', Math.min(1, e * 1.2).toFixed(3)); bloom.style.setProperty('--r', (e * 70).toFixed(2)); if (k >= 1) { off(); done(); } });
        });
        const resetPainting = (s0 = 1) => { cam.sp = 0.45; bloom.style.setProperty('--a', 0); cam.s = s0; };
        const BEATS = [
          { // 0 古人的想象：李白仰望星空
            enter: (back) => { resetPainting(back ? 1 : 1.1); paintingOn(true); Object.assign(cam, { tx: 0, ty: 0, ts: 1.0 }); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'people have <span class="k">looked up at the stars</span> and <span class="k">wondered</span> what they were like', keys: ['looked up at the stars', 'wondered'], zh: '自古以来，人们就抬头看星星，想知道它们是什么样子。' },
          },
          { // 1 古人以为那是神灵和神秘的世界
            enter: () => { resetPainting(1); paintingOn(true); Object.assign(cam, { tx: 0, ty: 3, ts: 1.05 }); lines[3].classList.add('hl'); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'these points of light were from <span class="k">gods</span> or other <span class="k">mysterious worlds</span>', keys: ['gods', 'mysterious worlds'], zh: '许多古代文化认为，这些光点来自神灵或别的神秘世界——就像李白怕惊动“天上人”。' },
          },
          { // 2 现代人知道了真相：飞进星空，星星是真实的太阳
            enter: async (back) => {
              if (back) { paintingOn(false); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.75, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega'); return; }
              paintingOn(true); const my = beat;
              await intoSky(); if (beat !== my || dead) return;
              paintingOn(false); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.3, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega');
              W.bloomPass.strength = 1.5; const t0 = performance.now(); const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / 1600); W.bloomPass.strength = 1.5 - 0.8 * k; if (k >= 1) off(); });
              sp.fly({ S: RAD.vega / 0.75 }, 2.8); setTimeout(() => resetPainting(1), 1300);
            },
            cap: { head: 'Paragraph 1 · Imagination', en: 'as science and technology developed, we <span class="k">learnt the truth</span>: they are <span class="k">real places like our own sun</span>', keys: ['learnt the truth about stars', 'real places like our own sun'], zh: '随着科学技术发展，人们知道了真相：星星是真实存在的地方，就像我们的太阳（这是织女星）。' },
          },
          { // 3 比想象的远得多：真正的问题
            enter: () => { paintingOn(false); labels('vega', 'sun'); drawRead(25 * LY, 'Vega · 织女星离我们'); return sp.fly(lineView(POS.sun, POS.vega), 4.2); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'farther away than anyone imagined … <span class="k">Can we visit the stars one day?</span>', keys: ['farther away than anyone imagined', 'Can we visit the stars one day?'], zh: '它们比任何人想象的都远。这就引出一个问题：我们有一天能去星星那里吗？' },
          },
          { // 4 往外飞：天宫、巡天 → 嫦娥六号 → 祝融号 → 旅行者 1 号
            enter: () => { paintingOn(false); startZoom(); },
            cap: { head: 'Section A · 我们学过的', en: 'The <span class="k">Tiangong</span> space station was completed in 2022.', keys: ['Tiangong', 'Xuntian'], zh: '先看我们学过的：天宫、巡天绕着地球。滚轮或往上拖，往外飞。' },
          },
          { // 5 旅行者 1 号：1977 年发射，带着金唱片
            enter: (back) => {
              paintingOn(false); labels('voyager'); sp.vis.voyager = 0; const ax = sp.vgAxes(); drawRead(2.5e10, 'Voyager 1 · 2025 年离地球');
              recHit = W.tag('<div class="sr-rec"></div>', () => sp.place(POS.voyager, new THREE.Vector3()), { click: openRecord });
              return sp.fly({ tgt: POS.voyager, S: 0.0022, dir: ax.z.clone().multiplyScalar(0.62).add(ax.x.clone().multiplyScalar(0.7)).add(ax.y.clone().multiplyScalar(0.28)).normalize(), dist: 9.5, fov: 40, up: ax.y }, back ? 1.8 : 4.0);
            },
            cap: { head: 'Paragraph 2 · Achievement', en: 'launched in <span class="k">1977</span> … a <span class="k">special record</span> with sounds and pictures from Earth', keys: ['launched in 1977', 'a special record', 'in case it is found by alien life'], zh: '旅行者 1 号 1977 年发射，带着一张唱片，录着地球上的声音和图片，以防被外星生命发现。点一下飞船，打开唱片。' },
          },
          { // 6 比邻星：4.2 光年。一光年是光走一年的距离
            enter: () => {
              paintingOn(false); starLine.on = true; labels('sun', 'proxima', 'light'); sp.vis.dots.add('light');
              const marks = [[1.496e8, '8 minutes to Earth · 到地球 8 分钟'], [2.5e10, 'about 23 hours to Voyager 1 · 到旅行者 1 号约 23 小时'], [4.0e13, '4.2 years to Proxima Centauri · 到比邻星 4.2 年']];
              const t0 = performance.now();
              S.extra = () => {
                const k = ((performance.now() - t0) / 9000) % 1, km = Math.exp(Math.log(1e7) + (Math.log(4.0e13) - Math.log(1e7)) * k);
                lightDot.km.copy(POS.proxima.clone().normalize().multiplyScalar(km));
                const m = marks.filter(([d]) => km >= d).pop();
                readText(`<div class="n">1 <small>light year</small></div><div class="z">= 光走一年的距离 ≈ 9.46 万亿千米</div><div class="w">light: 300,000 km a second · 光每秒走 30 万千米${m ? `<br>${m[1]}` : ''}</div>`);
              };
              return sp.fly(lineView(POS.sun, POS.proxima), 4.0);
            },
            cap: { head: 'Paragraph 2 · Achievement', en: 'Proxima Centauri … <span class="k">4.2 light years</span> away—about <span class="k">40 trillion kilometres</span>!', keys: ['4.2 light years', '40 trillion kilometres'], zh: '比邻星是离地球第二近的恒星（最近的是太阳），在 4.2 光年外：光要走 4.2 年，大约 40 万亿千米。' },
          },
          { // 7 挑战：人类只到过 40 万千米
            enter: () => { paintingOn(false); apollo.on = true; labels('earth', 'moon', 'apollo'); drawRead(400000, 'the farthest any human has been · 人类到过的最远处'); return sp.fly(earthMoonView, 4.2); },
            cap: { head: 'Paragraph 3 · Challenge', en: 'The farthest that any human has travelled … only about <span class="k">400,000 kilometres</span>', keys: ['only about 400,000 kilometres', 'the far side of the moon'], zh: '挑战首先是时间和距离：人类亲自到过的最远处，只有大约 40 万千米，在月球背面。' },
          },
          { // 8 去火星也要六到九个月：吃喝怎么办？健康呢？
            enter: () => {
              paintingOn(false); sp.vis.orbits = 1; hohLine.on = true; sp.vis.dots.add('craft'); labels('earth', 'mars', 'sun', 'craft');
              const t0 = performance.now(); let shown = -1;
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 2200) / 7000)); craft.km.copy(hoh[Math.floor(k * (hoh.length - 1))]); const m = Math.floor(k * 8.5); if (m !== shown) { shown = m; const q = m >= 5 ? 'How about their health and safety?' : m >= 2 ? 'What will they eat and drink?' : ''; sp.tags.craft.el.firstChild.innerHTML = `month ${m}<small>第 ${m} 个月</small>${q ? `<span style="display:block;font:italic 15px Georgia;color:#ffd59a;margin-top:4px">${q}</span>` : ''}`; } };
              return sp.fly({ tgt: POS.sun, S: (1.9 * AU) / 6, dir: new THREE.Vector3(0.0, 0.85, 0.52), dist: 12, fov: 45 }, 3.0);
            },
            cap: { head: 'Paragraph 3 · Challenge', en: 'even a journey to the planet Mars will take around <span class="k">six to nine months</span>', keys: ['six to nine months', 'eat and drink', 'health and safety'], zh: '就连去火星也要六到九个月：路上吃什么、喝什么？身体和安全怎么办？这些问题，我们接下来讨论。' },
          },
          { // 9 期待：在路上睡觉 / 更快的飞船
            enter: () => { paintingOn(false); starLine.on = true; labels('proxima', 'sun'); choiceUI(); return sp.fly(lineView(POS.sun, POS.proxima), 3.0); },
            cap: { head: 'Paragraph 4 · Expectation', en: 'not a completely wild dream … <span class="k">sleep during their journey</span> … <span class="k">much faster spacecraft</span>', keys: ['sleep during their journey', 'much faster spacecraft'], zh: '这不完全是空想：让宇航员在路上睡觉，或者造出快得多的飞船。选一选，看到比邻星要多少年。' },
          },
          { // 10 回到李白：一千多年前的“手可摘星辰”，今天的旅行者 1 号，总有一天
            enter: () => { resetPainting(1.08); paintingOn(true); Object.assign(cam, { tx: 0, ty: 1, ts: 1.0 }); lines[1].classList.add('hl'); },
            cap: { head: 'Unit 6 · BIG Question', en: 'It seems likely that one day we will reach the stars. <span class="k">What does it take to explore space?</span>', keys: ['one day we will reach the stars', 'What does it take to explore space?'], zh: '从李白的“手可摘星辰”到今天的旅行者 1 号。“探索和发现新事物、新地方，是人之所以为人的一部分。”探索太空，需要什么？' },
          },
        ];

        const go = async (i, back = false) => {
          if (i < 0 || i >= BEATS.length) return;
          beat = i; reset();
          W.caption(BEATS[i].cap);
          W.nav({
            onPrev: () => { if (Z.on && prevStop()) return; go(beat - 1, true); },
            onNext: () => { if (Z.on && nextStop()) return; go(beat + 1); },
            canPrev: i > 0, canNext: i < BEATS.length - 1, nextText: i === BEATS.length - 1 ? '读完了' : '下一步 ▶',
          });
          W.bloomPass.strength = 0.7;
          await BEATS[i].enter(back);
        };
        S.go = go;
        S.cleanup = () => { W.canvas.removeEventListener('wheel', onWheel); root.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); };
        go(0);
      },
      dispose() { dead = true; S.cleanup?.(); W?.dispose(); style?.remove(); },
      update() {},
      debug: { get beat() { return beat; }, go: (i) => S.go?.(i), qa: [{ name: '李白', run: () => {}, wait: 1.0 }, { name: '往外飞', run: () => S.go(4), wait: 1.5 }, { name: '旅行者 1 号', run: () => S.go(5), wait: 4.6 }] },
    };
  },
};
