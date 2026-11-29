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
.sr-para{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);width:min(960px,66vw);z-index:5;padding:12px 16px 14px;border-radius:16px;background:rgba(250,246,236,.96);box-shadow:0 14px 44px rgba(0,0,0,.45);transition:opacity .5s,transform .5s}
.sr-para.off{opacity:0;pointer-events:none;transform:translate(-50%,16px)}
.sr-para .hd{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.sr-para .hd b{font:600 13px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:#9a6a2c;text-transform:uppercase}
.sr-para .hd .sp{flex:1}
.sr-para .hd button{font:600 14px "PingFang SC",sans-serif;border:0;border-radius:18px;padding:7px 16px;cursor:pointer;background:#e0913a;color:#fff}
.sr-para .hd button.min{background:none;color:#8a7a62;padding:7px 8px}
.sr-para .crop{width:100%;background-repeat:no-repeat;border-radius:6px}
.sr-para .crop + .crop{margin-top:2px}
.sr-para .bar{height:3px;border-radius:2px;background:#eadfcb;margin-top:8px;overflow:hidden}
.sr-para .bar i{display:block;height:100%;width:0;background:#e0913a}
.sr-para.mini .crop,.sr-para.mini .bar{display:none}
.sr-map{position:absolute;inset:0;z-index:5;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto 1fr;gap:18px 26px;padding:96px 6vw 110px;box-sizing:border-box}
.sr-map .c{grid-column:1/3;justify-self:center;align-self:center;font:600 clamp(24px,2.4vw,40px)/1.25 Georgia,serif;color:#fff;text-align:center;padding:14px 28px;border-radius:40px;border:1px solid rgba(255,213,154,.6);background:rgba(10,14,26,.7)}
.sr-map .br{padding:14px 18px;border-radius:14px;background:rgba(10,14,26,.78);border:1px solid rgba(255,255,255,.16);color:#fff;backdrop-filter:blur(8px)}
.sr-map .br h4{margin:0 0 8px;font:600 clamp(17px,1.4vw,22px) Georgia,serif;color:#ffcf86}
.sr-map .br p{margin:6px 0;font:clamp(15px,1.25vw,19px)/1.5 Georgia,serif}
.sr-map .bl{display:inline-block;min-width:4.5em;border-bottom:2px solid rgba(255,213,154,.8);text-align:center;color:transparent;cursor:pointer;transition:color .4s}
.sr-map .bl.on{color:#ffd59a}
.sr-map .tip{grid-column:1/3;justify-self:center;font:13px "PingFang SC",sans-serif;color:rgba(255,255,255,.6)}
.sr-ask{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:5;text-align:center;transition:opacity .8s}
.sr-ask .q{font:600 clamp(30px,3.4vw,58px)/1.25 Georgia,serif;color:#fff;text-shadow:0 2px 26px rgba(0,0,0,.85)}
.sr-ask .zh{font:500 clamp(15px,1.25vw,20px)/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.85);margin-top:10px}
.sr-ask button{margin-top:18px;font:600 15px "PingFang SC",sans-serif;border:1px solid rgba(255,213,154,.7);border-radius:20px;padding:9px 18px;cursor:pointer;background:rgba(224,145,58,.25);color:#fff}
.sr-steps{position:absolute;inset:0;z-index:5;pointer-events:none}
.sr-steps h2{position:absolute;left:50%;top:13%;transform:translateX(-50%);margin:0;font:600 clamp(30px,3.4vw,56px)/1.2 Georgia,serif;color:#fff;text-shadow:0 2px 26px rgba(0,0,0,.8);white-space:nowrap}
.sr-steps h2 small{display:block;text-align:center;font:500 clamp(14px,1.2vw,18px)/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.8);margin-top:6px}
.sr-steps .st{position:absolute;width:21vw;padding:16px 18px 18px;box-sizing:border-box;border-radius:12px 12px 0 0;background:linear-gradient(180deg,rgba(255,214,150,.20),rgba(20,24,40,.85) 38%);border:1px solid rgba(255,213,154,.45);border-bottom:0;color:#fff;opacity:0;transform:translateY(24px);transition:opacity .8s,transform .8s}
.sr-steps .st.on{opacity:1;transform:none}
.sr-steps .st b{display:block;font:600 clamp(20px,1.8vw,30px)/1.2 Georgia,serif;color:#ffcf86}
.sr-steps .st i{display:block;font:normal 600 12px/1.6 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,236,210,.7);text-transform:uppercase;margin-top:2px}
.sr-steps .st span{display:block;font:clamp(14px,1.15vw,17px)/1.5 Georgia,serif;color:rgba(255,255,255,.85);margin-top:8px}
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
        const apollo = sp.line(Array.from({ length: 201 }, (_, i) => { const a = (i / 200) * Math.PI * 2, R0 = RAD.earth + 190; return md.clone().multiplyScalar(R0 + (1 - Math.cos(a)) * 0.5 * (384400 + 14700 - R0)).add(mside.clone().multiplyScalar(Math.sin(a) * 21000)).add(POS.earth); }), POS.earth, { color: 0xffc27a, width: 2 });
        sp.dot('apollo', POS.earth.clone().add(md.clone().multiplyScalar(399100)), { color: 0xffd28a, px: 0, label: 'Apollo 13, 1970<small>人类到过的最远处 · 400,171 km</small>' }); sp.tags.apollo.dy = 26;

        // ── 往外飞：滚轮或在画面上往上拖；“下一步”跳到下一站
        const STOPS = [
          { S: 6761 / 2.2, km: 390, cap: { head: 'Section A · 我们学过的', en: 'The <span class="k">Tiangong</span> space station was completed in 2022.', keys: ['Tiangong', 'Xuntian'], zh: '天宫空间站离地面约 390 千米；巡天望远镜将和它在同一条轨道上。' }, what: 'Tiangong · 天宫离地面的高度', labels: ['earth', 'tiangong', 'xuntian'], tgo: true },
          { S: 384400 / 4.2, km: 384400, cap: { head: 'Section A · 我们学过的', en: "<span class=\"k\">Chang'e-6</span> collected 1,935.3 grams of moon samples.", keys: ["Chang'e-6", '1,935.3 grams'], zh: '嫦娥六号在月球背面取样带回地球。月球离地球约 38 万千米。' }, what: "the Moon · 月球（嫦娥六号）", labels: ['earth', 'moon', 'change6'] },
          { S: 2.6e8 / 5, km: 2.28e8, cap: { head: 'Section A · 我们学过的', en: 'The <span class="k">Zhurong</span> rover successfully landed on Mars.', keys: ['Zhurong', 'landed on Mars'], zh: '祝融号 2021 年在火星着陆。火星离太阳约 2.28 亿千米。' }, what: 'Mars · 火星（祝融号）', labels: ['earth', 'mars', 'sun', 'zhurong'] },
        ];
        const Z = { on: false, log: 0, target: 0, min: Math.log10(6761 / 2.2), max: Math.log10(2.6e8 / 5), stop: -1 };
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
          if (best >= 0) { if (Z.stop !== best) Z.stop = best; drawRead(STOPS[best].km, STOPS[best].what); }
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

        // ── 课文：每段一整段（取自本机课本那一页），点一下听这一段；画面跟着这段一句一句走
        const PAGE = (i) => `/books/yingyu-9s/hi/${String(i).padStart(3, '0')}.jpg`;
        const PW = 521.575, PH = 737.008;          // 课本这一页的大小（PDF 点）
        const PARAS = [
          { k: 'p1', head: 'Paragraph 1 · Imagination', crops: [[64, 64, 256, 458, 361]] },
          { k: 'p2', head: 'Paragraph 2 · Achievement', crops: [[64, 64, 359, 458, 510]] },
          { k: 'p3', head: 'Paragraph 3 · Challenge', crops: [[64, 64, 508, 458, 644]] },
          { k: 'p4', head: 'Paragraph 4 · Expectation', crops: [[64, 64, 642, 458, 698], [65, 92, 49, 486, 121]] },
        ];
        let CUES = null; fetch('/audio/yingyu-9s/u6/local/cues.json').then((r) => (r.ok ? r.json() : null)).then((j) => { CUES = j; }).catch(() => {});
        const para = el('sr-para off', '<div class="hd"><b></b><span class="sp"></span><button class="play">▶ 听这一段</button><button class="min" title="收起 / 展开课文">▾</button></div><div class="crops"></div><div class="bar"><i></i></div>');
        const paraHead = para.querySelector('b'), paraPlay = para.querySelector('.play'), paraCrops = para.querySelector('.crops'), paraBar = para.querySelector('.bar i');
        para.querySelector('.min').onclick = (e) => { para.classList.toggle('mini'); e.target.textContent = para.classList.contains('mini') ? '▴' : '▾'; };
        let audio = null, P = null;          // 正在讲的这一段：{ def, scene, sent2scene, at }
        const showPara = (def) => {
          paraHead.textContent = def.head; para.classList.remove('off');
          const w = Math.min(960, innerWidth * 0.66) - 32;
          paraCrops.innerHTML = def.crops.map(([pg, x0, y0, x1, y1]) => { const sc = w / (x1 - x0), bw = PW * sc, bh = PH * sc; return `<div class="crop" style="height:${Math.round((y1 - y0) * sc)}px;background-image:url(${PAGE(pg)});background-size:${bw}px ${bh}px;background-position:${-x0 * sc}px ${-y0 * sc}px"></div>`; }).join('');
          paraPlay.textContent = '▶ 听这一段'; paraBar.style.width = '0';
        };
        const hidePara = () => { para.classList.add('off'); stopAudio(); };
        const stopAudio = () => { if (audio) { audio.pause(); audio = null; } paraPlay.textContent = '▶ 听这一段'; };
        paraPlay.onclick = () => {
          if (!P) return;
          if (audio && !audio.paused) { audio.pause(); paraPlay.textContent = '▶ 继续听'; return; }
          if (!audio) { audio = new Audio(`/audio/yingyu-9s/u6/local/${P.def.k}.m4a`); audio.onended = () => { paraPlay.textContent = '↺ 再听一遍'; audio = null; }; const cue = CUES?.[P.def.k]; if (cue && P.scene > 0) audio.currentTime = cue[P.sent2scene.indexOf(P.scene)] ?? 0; }
          audio.play().catch(() => {}); paraPlay.textContent = '❚❚ 暂停';
        };
        // 跟着朗读走：读到第几句，画面就换到那一句的样子
        W.tick(() => {
          if (!P || !audio) return;
          const cue = CUES?.[P.def.k]; if (!cue) return;
          const t = audio.currentTime; let k = 0; for (let i = 0; i < cue.length; i++) if (t >= cue[i] - 0.05) k = i;
          paraBar.style.width = `${Math.min(100, (t / (audio.duration || 1)) * 100)}%`;
          const sc = P.sent2scene[k]; if (sc != null && sc !== P.scene) { P.scene = sc; P.scenes[sc](); }
        });
        // 段落在画面上占了下面一块：太空和画都往上挪一点，把主角留在上面
        const lift = (on) => { const hh = innerHeight, ww = innerWidth; if (on) camera.setViewOffset(ww, hh, 0, hh * 0.18, ww, hh); else camera.clearViewOffset(); };          // 课文在下面：太空往上挪，主角留在上半屏
        W.onResize.add(() => { if (P) lift(true); });

        // ── 一步一步
        let mapEl = null;
        const reset = () => { ask?.remove(); ask = null; S.dustOn = false; stopZoom(); sp.vis.labels = new Set(); sp.vis.dots = new Set(); sp.vis.orbits = 0; sp.vis.voyager = 1; for (const o of sp.lines) if (!o.orbit) o.on = false; choice?.remove(); choice = null; recPanel?.remove(); recPanel = null; if (recHit) { W.untag(recHit); recHit = null; } S.sailAt = null; S.extra = null; read.style.opacity = 0; for (const l of lines) l.classList.remove('hl'); };
        W.tick((dt, t) => { if (S.extra) S.extra(dt, t); });
        const labels = (...k) => { for (const x of k) sp.vis.labels.add(x); };
        const intoSky = () => new Promise((done) => {
          bloom.style.setProperty('--sx', '52%'); bloom.style.setProperty('--sy', '34%');
          cam.sp = 1.1; cam.ts = 2.2; cam.ty = 10;
          const t0 = performance.now();
          const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / 2300), e = k * k * k; bloom.style.setProperty('--a', Math.min(1, e * 1.2).toFixed(3)); bloom.style.setProperty('--r', (e * 70).toFixed(2)); if (k >= 1) { off(); done(); } });
        });
        const resetPainting = (s0 = 1) => { cam.sp = 0.45; bloom.style.setProperty('--a', 0); cam.s = s0; };
        const clean = () => { reset(); };          // 每个画面开始前先把上一个画面的东西收掉
        const voyagerView = () => { const ax = sp.vgAxes(); return { tgt: POS.voyager, S: 0.0022, dir: ax.z.clone().multiplyScalar(0.62).add(ax.x.clone().multiplyScalar(0.7)).add(ax.y.clone().multiplyScalar(0.28)).normalize(), dist: 9.5, fov: 40, up: ax.y }; };
        const marsTrip = (q) => { clean(); paintingOn(false); sp.vis.orbits = 1; hohLine.on = true; sp.vis.dots.add('craft'); labels('earth', 'mars', 'sun', 'craft'); const t0 = performance.now(); let shown = -1; S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 1800) / 6500)); craft.km.copy(hoh[Math.floor(k * (hoh.length - 1))]); const m = Math.floor(k * 8.5); if (m !== shown) { shown = m; sp.tags.craft.el.firstChild.innerHTML = `month ${m}<small>第 ${m} 个月</small>${q ? `<span style="display:block;font:italic 15px Georgia;color:#ffd59a;margin-top:4px">${q}</span>` : ''}`; } }; sp.fly({ tgt: POS.sun, S: (1.9 * AU) / 6, dir: new THREE.Vector3(0.0, 0.85, 0.52), dist: 12, fov: 45 }, 2.6); };
        const starView = () => lineView(POS.sun, POS.proxima);
        const dust = (() => {          // 飞船近景：细小的尘埃从前面迎过来，看得出它在飞
          const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, (Math.random() - 0.5) * 120], i * 3);
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.55, depthWrite: false })); pts.frustumCulled = false; pts.visible = false; sp.group.add(pts); return pts;
        })();
        const vgPath = (() => {          // 1977 从地球出发，1979 飞过木星，1980 飞过土星，然后离开行星所在的平面，一直往外
          const c = new THREE.CatmullRomCurve3([POS.earth.clone(), POS.earth.clone().lerp(POS.jupiter, 0.5).add(new THREE.Vector3(0, 0, 0.6 * AU)), POS.jupiter.clone(), POS.saturn.clone(), POS.saturn.clone().lerp(POS.voyager, 0.25), POS.voyager.clone()], false, 'centripetal');
          return { curve: c, line: sp.line(c.getPoints(240), POS.sun, { color: 0xffe3a6, width: 1.8, opacity: 0.85 }) };
        })();
        const vgMover = sp.dot('vgmove', POS.earth, { color: 0xffe3a6, px: 20, label: '', cls: 'u' }); sp.tags.vgmove.dy = -8;
        W.tick((dt) => {
          dust.visible = sp.group.visible && !!S.dustOn;
          if (dust.visible) {
            const a = dust.geometry.attributes.position, ax = sp.vgAxes(), m = 0.001 / sp.rig.S;
            for (let i = 0; i < a.count; i++) { let z = a.getZ(i) + dt * 26; if (z > 60) z -= 120; a.setZ(i, z); }
            a.needsUpdate = true; dust.position.copy(sp.place(POS.voyager, new THREE.Vector3())); dust.quaternion.copy(sp.vg.group.quaternion); dust.scale.setScalar(m);
          }
        });
        const innerSolar = { tgt: POS.sun, S: (1.75 * AU) / 6, dir: new THREE.Vector3(0.1, 0.62, 0.78).normalize(), dist: 13, fov: 45 };
        const moonOrbit = sp.line(Array.from({ length: 181 }, (_, i) => { const a = (i / 180) * Math.PI * 2; return md.clone().multiplyScalar(Math.cos(a) * 384400).add(mside.clone().multiplyScalar(Math.sin(a) * 384400)).add(POS.earth); }), POS.earth, { color: 0xbfd2ff, width: 1.4, opacity: 0.6 });
        let ask = null;
        const showAsk = () => { ask?.remove(); ask = el('sr-ask', '<div class="q">Can we visit the stars one day?</div><div class="zh">我们有一天能去星星那里吗？</div>'); ask.style.top = '30%'; };
        const LB = [
          () => { clean(); resetPainting(1.08); paintingOn(true); camera.clearViewOffset(); Object.assign(cam, { tx: 0, ty: 0, ts: 1.0 }); },
          () => { clean(); paintingOn(true); Object.assign(cam, { tx: 0, ty: 3, ts: 1.05 }); lines[3].classList.add('hl'); lines[1].classList.add('hl'); },
        ];
        const ORBITS = [
          async () => { clean(); const my = beat; if (pt.style.opacity !== '0') { paintingOn(true); await intoSky(); if (beat !== my || dead) return; } paintingOn(false); setTimeout(() => resetPainting(1), 1300); sp.jump({ tgt: POS.sun, S: 3e14, dir: new THREE.Vector3(0.1, 0.62, 0.78).normalize(), dist: 13, fov: 45 }); sp.vis.orbits = 1; labels('sun', 'earth', 'mars', 'venus', 'mercury'); sp.fly(innerSolar, 4.2); },
          () => { clean(); paintingOn(false); moonOrbit.on = true; tgOrbit.on = true; labels('earth', 'moon', 'tiangong', 'xuntian', 'change6'); sp.vis.dots = new Set(['tiangong', 'xuntian', 'change6']); sp.fly(earthMoonView, 3.6); },
          () => { clean(); paintingOn(false); sp.vis.orbits = 1; labels('mars', 'zhurong', 'earth', 'sun'); sp.vis.dots = new Set(['zhurong']); const n = sp.dots.zhurong.km.clone().sub(POS.mars).normalize(); sp.fly({ tgt: POS.mars, S: RAD.mars / 2.0, dir: n.add(new THREE.Vector3(0, 0.15, 0)).normalize(), dist: 10, fov: 45 }, 3.6); },
        ];
        const SC = {
          p1: [
            () => { clean(); paintingOn(false); sp.vis.orbits = 1; labels('sun', 'earth', 'mars', 'venus', 'mercury'); sp.fly(innerSolar, 2.6); },
            () => { clean(); paintingOn(false); sp.fly({ tgt: POS.sun, S: 3e15, dir: new THREE.Vector3(-0.35, 0.25, 1).normalize(), dist: 14, fov: 55 }, 3.4); },
            () => { clean(); paintingOn(false); labels('vega'); sp.fly({ tgt: POS.vega, S: RAD.vega / 0.75, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }, 4.2); },
            () => { clean(); paintingOn(false); labels('vega', 'sun'); drawRead(25 * LY, 'Vega · 织女星离我们 25 光年'); sp.fly(lineView(POS.sun, POS.vega), 3.6); },
            () => { clean(); paintingOn(false); labels('vega', 'sun'); sp.fly(lineView(POS.sun, POS.vega), 1.2); showAsk(); },
          ],
          p2: [
            () => { clean(); paintingOn(false); labels('voyager'); sp.vis.voyager = 0; S.dustOn = true; readText('<div class="n">Voyager 1</div><div class="z">飞得离地球最远的人造物体</div>'); sp.fly(voyagerView(), 3.6); },
            () => { clean(); paintingOn(false); labels('voyager'); sp.vis.voyager = 0; S.dustOn = true; readText('<div class="n">1977</div><div class="z">launched in 1977 · 1977 年发射</div>'); sp.fly(voyagerView(), 1.2); },
            () => { clean(); paintingOn(false); sp.vis.voyager = 0; S.dustOn = true; sp.fly(voyagerView(), 1.2); openRecord(); recPanel.style.top = '34%'; },
            () => {
              clean(); paintingOn(false); sp.vis.orbits = 1; sp.vis.voyager = 0; labels('sun', 'neptune', 'saturn', 'jupiter', 'vgmove'); vgPath.line.on = true; sp.vis.dots.add('vgmove');
              const t0 = performance.now(), len = vgPath.curve.getLength();
              S.extra = () => {
                const k = Math.min(1, Math.max(0, (performance.now() - t0 - 1500) / 7000)), e = 1 - (1 - k) ** 2;
                const p = vgPath.curve.getPointAt(e); vgMover.km.copy(p); const yr = Math.round(1977 + 48 * e); const d = p.distanceTo(POS.earth);
                sp.tags.vgmove.el.firstChild.innerHTML = `Voyager 1 · ${yr}<small>${(d / 1e9).toFixed(d < 1e10 ? 1 : 0)} billion km</small>`;
                drawRead(Math.max(1e6, d), k >= 1 ? 'Voyager 1 · 2025 年离地球' : `Voyager 1 · ${yr} 年`);
              };
              sp.fly({ tgt: POS.sun.clone().lerp(POS.voyager, 0.35), S: 2.5e10 / 4.6, dir: new THREE.Vector3(0.12, 0.72, 0.68), dist: 14, fov: 45 }, 2.8);
            },
            () => {
              clean(); paintingOn(false); starLine.on = true; labels('sun', 'proxima', 'light'); sp.vis.dots.add('light');
              const marks = [[1.496e8, '8 minutes to Earth · 到地球 8 分钟'], [2.5e10, 'about 23 hours to Voyager 1 · 到旅行者 1 号约 23 小时'], [4.0e13, '4.2 years to Proxima Centauri · 到比邻星 4.2 年']];
              const t0 = performance.now();
              S.extra = () => { const k = ((performance.now() - t0) / 9000) % 1, km = Math.exp(Math.log(1e7) + (Math.log(4.0e13) - Math.log(1e7)) * k); lightDot.km.copy(POS.proxima.clone().normalize().multiplyScalar(km)); const m = marks.filter(([d]) => km >= d).pop(); readText(`<div class="n">1 <small>light year</small></div><div class="z">= 光走一年的距离 ≈ 9.46 万亿千米</div><div class="w">light: 300,000 km a second · 光每秒走 30 万千米${m ? `<br>${m[1]}` : ''}<br>Proxima Centauri: 4.2 light years ≈ 40 trillion km = 40 万亿千米</div>`); };
              sp.fly(starView(), 3.6);
            },
          ],
          p3: [
            () => { clean(); paintingOn(false); labels('earth', 'moon'); sp.fly(earthMoonView, 3.6); },
            () => { clean(); paintingOn(false); apollo.on = true; labels('earth', 'moon', 'apollo'); drawRead(400000, 'the farthest any human has been · 人类到过的最远处'); sp.fly(earthMoonView, 1.2); },
            () => marsTrip(''),
            () => marsTrip('What will they eat and drink?'),
            () => marsTrip('How about their health and safety?'),
            () => { clean(); paintingOn(false); starLine.on = true; labels('proxima', 'sun'); const t0 = performance.now(); S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 1200) / 6000)); const yrs = Math.pow(10, 1 + k * 4); readText(`<div class="n">${yrs >= 100000 ? '100,000+' : Math.round(yrs).toLocaleString('en-US')} <small>years</small></div><div class="z">飞了这么多年，还在路上</div>`); }; sp.fly(starView(), 3.4); },
          ],
          p4: [
            () => { clean(); paintingOn(false); starLine.on = true; labels('proxima', 'sun'); sp.fly(starView(), 2.4); },
            () => { clean(); paintingOn(false); starLine.on = true; labels('proxima', 'sun'); readText(`<div class="n">about 75,000 <small>years</small></div><div class="z">按旅行者 1 号的速度到比邻星</div><div class="w">the crew sleep through it, like some animals do in winter · 宇航员一路睡着</div>`); sp.fly(starView(), 1.2); },
            () => { clean(); paintingOn(false); starLine.on = true; labels('proxima', 'sun', 'sail'); sp.vis.dots.add('sail'); S.sailAt = 0; S.sailV = 1; readText(`<div class="n">about 21 <small>years</small></div><div class="z">如果飞船达到光速的 20%</div>`); sp.fly(starView(), 1.2); },
            () => { clean(); paintingOn(false); labels('earth'); readText('<div class="n" style="font-size:28px">nations and scientists</div><div class="z">各国和科学家一起合作</div>'); sp.fly({ tgt: POS.earth, S: RAD.earth / 2.4, dir: POS.sun.clone().sub(POS.earth).normalize().add(new THREE.Vector3(0.35, 0.3, 0)).normalize(), dist: 10, fov: 45 }, 3.0); },
            async () => {
              clean(); paintingOn(false); const my = P;
              sp.vis.galaxy = 1; labels('galaxy'); const perp = new THREE.Vector3().crossVectors(galaxyDir, new THREE.Vector3(0, 1, 0)).normalize();
              await sp.fly({ tgt: POS.sun, S: 3e15, dir: galaxyDir.clone().negate().add(perp.multiplyScalar(0.32)).normalize(), dist: 14, fov: 50 }, 2.2); if (P !== my) return;
              await new Promise((r) => setTimeout(r, 900)); if (P !== my) return;
              sp.vis.galaxy = 0; sp.vis.labels = new Set(['moon']); await sp.fly({ tgt: POS.moon, S: RAD.moon / 2.2, dir: POS.sun.clone().sub(POS.moon).normalize().add(new THREE.Vector3(0, 0.2, 0.3)).normalize(), dist: 10, fov: 45 }, 2.2); if (P !== my) return;
              await new Promise((r) => setTimeout(r, 900)); if (P !== my) return;
              sp.vis.labels = new Set(['zhurong', 'mars']); sp.vis.dots = new Set(['zhurong']); const n = sp.dots.zhurong.km.clone().sub(POS.mars).normalize(); sp.fly({ tgt: POS.mars, S: RAD.mars / 2.2, dir: n.add(new THREE.Vector3(0, 0.15, 0)).normalize(), dist: 10, fov: 45 }, 2.2);
            },
            () => { clean(); resetPainting(1.06); paintingOn(true); camera.clearViewOffset(); Object.assign(cam, { tx: 0, ty: 1, ts: 1.0 }); lines[1].classList.add('hl'); para.classList.add('mini'); },
          ],
        };
        // 每一句对应哪个画面（句子的顺序就是课文的顺序）
        const SENT = { p1: [0, 1, 2, 3, 4], p2: [0, 1, 2, 2, 3, 4], p3: [0, 1, 2, 2, 3, 4, 5, 5], p4: [0, 1, 2, 3, 4, 5] };
        const paraBeat = (def) => ({
          para: def,
          enter: () => { P = { def, scenes: SC[def.k], sent2scene: SENT[def.k], scene: 0 }; para.classList.remove('mini'); para.querySelector('.min').textContent = '▾'; showPara(def); lift(true); SC[def.k][0](); },
          leave: () => { P = null; hidePara(); lift(false); },
          step: (d) => { const n = SC[def.k].length, next = P.scene + d; if (next < 0 || next >= n) return false; P.scene = next; SC[def.k][next](); if (audio && CUES?.[def.k]) audio.currentTime = CUES[def.k][SENT[def.k].indexOf(next)] ?? audio.currentTime; return true; },
        });
        const mindMap = () => {
          mapEl = el('sr-map', `
            <div class="br"><h4>Imagination</h4><p>Humans looked up at the stars and <span class="bl">wondered</span> what they were like.</p><p>People learnt the <span class="bl">truth</span> about stars as science and technology developed.</p></div>
            <div class="br"><h4>Achievement</h4><p>Voyager 1 was launched in <span class="bl">1977</span>.</p><p>Voyager 1 carried a special <span class="bl">record</span>.</p></div>
            <div class="c">Can we visit the stars one day?</div>
            <div class="br"><h4>Challenge</h4><p>Even a journey to the planet Mars will take around <span class="bl">six to nine</span> months.</p><p>Astronauts may face health and <span class="bl">safety</span> problems.</p></div>
            <div class="br"><h4>Expectation</h4><p>Astronauts can <span class="bl">sleep</span> during their journey.</p><p>We can <span class="bl">develop</span> much faster spacecraft.</p></div>
            <div class="tip">课本 1d · 先让学生说，点空格出答案；按“下一步”全部出来</div>`);
          mapEl.querySelectorAll('.bl').forEach((b) => { b.onclick = () => b.classList.toggle('on'); });
        };
        const sceneBeat = (list) => {          // 不放课文的几步：画面一步一步推
          let k = 0;
          return { enter: () => { k = 0; list[0](); }, step: (d) => { const n = k + d; if (n < 0 || n >= list.length) return false; k = n; list[k](); return true; }, cap: null };
        };
        let stepsEl = null;
        const staircase = () => {
          const S4 = [['Curiosity', 'Paragraph 1', 'looked up at the stars and wondered'], ['Experiment', 'Paragraph 2', 'Voyager 1 · 1977 · 25 billion km'], ['Challenge', 'Paragraph 3', '400,000 km · six to nine months · health and safety'], ['Expectation', 'Paragraph 4', 'sleep on the way · much faster spacecraft · one day']];
          stepsEl = el('sr-steps', `<h2>Every step counts.<small>每一步都算数：从好奇，到尝试，到挑战，到期待</small></h2>${S4.map(([a, p2, d], i) => `<div class="st" style="left:${7 + i * 21.8}vw;bottom:96px;height:${18 + i * 10}vh"><b>${a}</b><i>${p2}</i><span>${d}</span></div>`).join('')}`);
          [...stepsEl.querySelectorAll('.st')].forEach((d, i) => setTimeout(() => d.classList.add('on'), 400 + i * 700));
        };
        const BEATS = [
          sceneBeat(LB),          // 古人的想象和向往：李白仰望星空（不放课文）
          sceneBeat(ORBITS),      // 从李白的星空进入真正的太空：太阳、地球、月球、火星和它们的轨道；Section A 的天宫、巡天、嫦娥六号、祝融号
          paraBeat(PARAS[0]),     // 第 1 段：课文在下面，朗读；最后引出 Can we visit the stars one day?
          paraBeat(PARAS[1]),
          paraBeat(PARAS[2]),
          paraBeat(PARAS[3]),
          { // 课本 1d 的思维导图
            enter: () => { paintingOn(false); sp.vis.labels = new Set(); sp.fly({ tgt: POS.sun, S: 4e13 / 8, dir: new THREE.Vector3(0.2, 0.5, 1), dist: 14, fov: 45 }, 2); mindMap(); },
            leave: () => { mapEl?.remove(); mapEl = null; },
            step: () => { const hidden = mapEl ? [...mapEl.querySelectorAll('.bl:not(.on)')] : []; if (!hidden.length) return false; hidden.forEach((b) => b.classList.add('on')); return true; },
            cap: null,
          },
          { // 总结：一级一级往上的台阶
            enter: () => { paintingOn(false); sp.vis.labels = new Set(); sp.fly({ tgt: POS.sun, S: 3e15, dir: new THREE.Vector3(-0.35, 0.25, 1).normalize(), dist: 14, fov: 55 }, 2.4); staircase(); },
            leave: () => { stepsEl?.remove(); stepsEl = null; },
            cap: null,
          },
        ];

        let cur = null;
        const go = async (i, back = false) => {
          if (i < 0 || i >= BEATS.length) return;
          cur?.leave?.(); reset();
          beat = i; cur = BEATS[i];
          W.caption(cur.cap ?? null);
          W.nav({
            onPrev: () => { if (Z.on && prevStop()) return; if (cur.step?.(-1)) return; go(beat - 1, true); },
            onNext: () => { if (Z.on && nextStop()) return; if (cur.step?.(1)) return; go(beat + 1); },
            canPrev: i > 0, canNext: i < BEATS.length - 1, nextText: i === BEATS.length - 2 ? '出答案 ▶' : '下一步 ▶',
          });
          W.bloomPass.strength = 0.7;
          await cur.enter(back);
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
