// 英语 九年级上册 Unit 6 Beyond Earth · Section B 1a–1e 阅读 Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 这一版只做四个关键时刻，把时间花在纸上做不到的地方：
//   1. 开头：李白《夜宿山寺》的画面（生成的电影画：云海上的山顶高楼，诗人举手够向一颗亮星——手可摘星辰），镜头慢慢推，诗一句句浮出来。
//   2. 转场：推向诗人手边那颗星，星光铺满，切进真实的太空——那颗星是织女星，一颗真实的太阳，25 光年外。
//   3. 核心交互“多远才算远”：在画面上滚轮或上下拖，从地球一路往外飞（真实比例）；月亮、火星、旅行者 1 号、比邻星依次出现；
//      读数随时给出英文数词和中文单位（英文每千倍换一个词，中文每万倍换一个）。课文里的数字是停靠点，老师按“下一步”跳过去。
//   4. 结尾：回到那幅画，从“手可摘星辰”到 one day we will reach the stars，接 BIG Question。
// 另外保留：旅行者 1 号和金唱片（1e 第 2 问）、“在路上睡觉 / 更快的飞船”到比邻星要多少年（第 4 段、单元大问题）。
// 事实：人类最远 400,171 km（阿波罗 13 号）；火星轨道约 2.28 亿千米，去火星约 6–9 个月；旅行者 1 号 2025 年约 250 亿千米；
//   比邻星 4.24 光年 ≈ 40 万亿千米；织女星约 25 光年；旅行者 1 号约 17 km/s；金唱片有 115 幅图、55 种语言的问候。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildSpace, SPACE_CSS, POS, RAD, LY } from './kit/spaceScene.js';
import { distanceRail, RAIL_CSS, enNum, zhNum } from './kit/distanceRail.js';

const ART = '/english/space/';
const STAR = { x: 0.712, y: 0.19 };          // 画里诗人手边那颗星（在原图上的位置）
const CSS = `
${SPACE_CSS}
${RAIL_CSS}
.pt{position:absolute;inset:0;overflow:hidden;z-index:1;background:#03050b;transition:opacity 1.1s ease;pointer-events:none}
.pt img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;transform-origin:var(--ox,50%) var(--oy,50%);will-change:transform}
.pt canvas{position:absolute;inset:0;width:100%;height:100%}
.pt .mist{position:absolute;left:-10%;right:-10%;bottom:-4%;height:40%;background:radial-gradient(ellipse at 25% 85%,rgba(170,185,220,.18),transparent 60%),radial-gradient(ellipse at 70% 95%,rgba(170,185,220,.14),transparent 55%);animation:pt-mist 20s ease-in-out infinite alternate}
@keyframes pt-mist{from{transform:translateX(-3%)}to{transform:translateX(3%)}}
.pt .bloom{position:absolute;inset:0;background:radial-gradient(circle at var(--sx,70%) var(--sy,20%),rgba(240,245,255,var(--a,0)) 0,rgba(205,220,255,calc(var(--a,0) * .6)) calc(var(--r,0) * 1vmax),rgba(0,0,0,0) calc(var(--r,0) * 2.6vmax))}
.lb-poem{position:absolute;left:7vw;top:48%;transform:translateY(-50%);z-index:4;pointer-events:none;display:flex;gap:1.6vw;align-items:flex-start;transition:opacity 1s}
.lb-poem .cols{writing-mode:vertical-rl;white-space:nowrap;font:500 clamp(28px,2.9vw,50px)/2.1 "Kaiti SC","STKaiti","KaiTi","Songti SC",serif;color:#f7f1e4;letter-spacing:.22em;text-shadow:0 2px 26px rgba(0,0,0,.9)}
.lb-poem .cols span{display:block;opacity:0;filter:blur(10px);transform:translateY(-10px);transition:opacity 1.6s ease,filter 1.6s ease,transform 1.6s ease,color .8s}
.lb-poem .cols span.on{opacity:1;filter:blur(0);transform:none}
.lb-poem .cols span.hl{color:#ffd59a}
.lb-poem .ti{writing-mode:vertical-rl;font:500 clamp(14px,1.15vw,19px)/1.6 "Kaiti SC","STKaiti","KaiTi",serif;color:rgba(255,213,154,.8);letter-spacing:.25em;margin-top:.4em;opacity:0;transition:opacity 1.4s 3.2s}
.lb-poem.on .ti{opacity:1}
.sr-read{position:absolute;right:24px;top:72px;z-index:4;text-align:right;pointer-events:none;transition:opacity .4s}
.sr-read .n{font:600 clamp(26px,2.6vw,46px)/1.1 Georgia,serif;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.sr-read .n small{font-size:.55em;color:rgba(255,255,255,.75)}
.sr-read .z{font:500 clamp(14px,1.2vw,19px)/1.5 "PingFang SC",sans-serif;color:#ffd59a;margin-top:2px}
.sr-read .w{font:500 12px/1.5 "PingFang SC",sans-serif;color:rgba(255,255,255,.62);margin-top:2px}
.sr-hint{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;text-align:center;color:#fff;font:600 16px "PingFang SC",sans-serif;text-shadow:0 1px 10px rgba(0,0,0,.9);transition:opacity .8s}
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
.sr-line{position:absolute;left:41vw;top:40%;transform:translateY(-50%);display:flex;flex-direction:column;gap:18px;z-index:4;pointer-events:none;text-align:left}
.sr-line div{opacity:0;transform:translateX(-10px);transition:opacity 1s,transform 1s}
.sr-line div.on{opacity:1;transform:none}
.sr-line b{display:block;font:600 13px/1.5 "PingFang SC",sans-serif;letter-spacing:.12em;color:rgba(255,213,154,.9)}
.sr-line span{display:block;font:600 clamp(18px,1.6vw,26px)/1.35 Georgia,"Kaiti SC",serif;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.9)}
.sr-credit{position:absolute;left:24px;bottom:12px;z-index:4;font:11px "PingFang SC",sans-serif;color:rgba(255,255,255,.34);pointer-events:none}
`;

export default {
  id: 'starreach',
  fig: 'Section B 1b',
  title: 'Reaching for the Stars：多远才算远',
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
        el('sr-credit', '开头的画：AI 生成 · 行星贴图、银河：Solar System Scope（CC BY 4.0）· 旅行者 1 号模型：NASA');
        const sp = buildSpace(W);

        // ── 开头和结尾的画：慢慢推镜头，鼠标带一点视差，星星一闪一闪，云雾慢慢飘
        const pt = el('pt', `<img src="${ART}libai.jpg" alt=""><canvas></canvas><div class="mist"></div><div class="bloom"></div>`, root.querySelector('.ew-labels'));
        const img = pt.querySelector('img'), bloom = pt.querySelector('.bloom'), tw = pt.querySelector('canvas');
        const cam = { x: 0, y: 0, s: 1, tx: 0, ty: 0, ts: 1, sp: 0.5 };
        const starAt = () => { const r = img.getBoundingClientRect(), iw = r.width, ih = r.height, k = Math.max(iw / 16, ih / 9); const w = 16 * k, hh = 9 * k; return { x: r.left + (iw - w) / 2 + STAR.x * w, y: r.top + (ih - hh) / 2 + STAR.y * hh }; };
        const twk = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: Math.random() * 1.2 + 0.5, p: Math.random() * 6.28 }));
        W.tick((dt, t) => {
          if (pt.style.opacity === '0') return;
          const k = Math.min(1, dt * cam.sp);
          cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.s += (cam.ts - cam.s) * k;
          img.style.transform = `translate(${cam.x - W.pointer.x * 0.7}%, ${cam.y - W.pointer.y * 0.5}%) scale(${cam.s * 1.04})`;
          const w = (tw.width = tw.clientWidth), hh = (tw.height = tw.clientHeight), g = tw.getContext('2d'); g.clearRect(0, 0, w, hh);
          for (const s of twk) { const a = Math.max(0, Math.sin(t * 1.2 + s.p)) ** 8; if (a < 0.02) continue; g.fillStyle = `rgba(230,238,255,${a * 0.75})`; g.beginPath(); g.arc(s.x * w, s.y * hh, s.r, 0, 7); g.fill(); }
        });
        const paintingOn = (on) => { pt.style.opacity = on ? '1' : '0'; poem.style.opacity = on ? '1' : '0'; sp.group.visible = !on; };

        // ── 诗：一句一句浮出来
        const poem = el('lb-poem', '<div class="cols"><span>危楼高百尺，</span><span>手可摘星辰。</span><span>不敢高声语，</span><span>恐惊天上人。</span></div><div class="ti">夜宿山寺 · 李白</div>');
        const lines = [...poem.querySelectorAll('.cols span')];
        const showPoem = (instant = false) => { poem.classList.add('on'); lines.forEach((l, i) => setTimeout(() => l.classList.add('on'), instant ? 0 : 900 + i * 1300)); };

        // ── 右上角读数
        const read = el('sr-read'); read.style.opacity = 0;
        const drawRead = (km, what = '') => { const e = enNum(km).split(' '); read.innerHTML = `<div class="n">${e[0]} <small>${e[1] ? `${e[1]} ` : ''}km</small></div><div class="z">= ${zhNum(km)} 千米</div>${what ? `<div class="w">${what}</div>` : ''}`; read.style.opacity = 1; };
        const readText = (html) => { read.style.opacity = 1; read.innerHTML = html; };

        // ── “多远才算远”：在画面上滚轮或上下拖，从地球往外飞
        const STOPS = [
          { km: 400171, S: 400171 / 4.2, cap: { head: 'Paragraph 3 · Challenge', en: 'The farthest that any human has travelled … only about <span class="k">400,000 kilometres</span>', keys: ['only about 400,000 kilometres', 'the far side of the moon'], zh: '人类亲自到过的最远处，只有大约 40 万千米：阿波罗 13 号绕到了月球背面。' }, what: 'the farthest any human has been · 人类到过的最远处' },
          { km: 2.28e8, S: 2.6e8 / 5, cap: { head: 'Paragraph 3 · Challenge', en: 'even a journey to the planet Mars will take around <span class="k">six to nine months</span>', keys: ['six to nine months'], zh: '火星离太阳约 2.28 亿千米；就连去火星也要六到九个月：路上吃什么、喝什么？健康和安全呢？' }, what: 'Mars · 火星' },
          { km: 2.5e10, S: 2.5e10 / 5, cap: { head: 'Paragraph 2 · Achievement', en: 'By 2025, Voyager 1 was over <span class="k">25 billion kilometres</span> from Earth', keys: ['25 billion kilometres'], zh: '到 2025 年，旅行者 1 号离地球已经超过 250 亿千米，在海王星外很远的地方。' }, what: 'Voyager 1 · 飞得最远的人造物体' },
          { km: 4.0e13, S: 4.0e13 / 6.5, cap: { head: 'Paragraph 2 · Achievement', en: 'Proxima Centauri … <span class="k">4.2 light years</span> away—about <span class="k">40 trillion kilometres</span>!', keys: ['4.2 light years', '40 trillion kilometres'], zh: '比邻星在 4.2 光年外（光也要走 4.2 年），大约 40 万亿千米。旅行者 1 号才走到这片黑暗的最开头。' }, what: 'Proxima Centauri · 比邻星' },
        ];
        const Z = { on: false, log: 0, target: 0, min: Math.log10(2400), max: Math.log10(5e13 / 6.5), stop: -1 };
        const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
        let zoomRail = null, hint = null;
        const hideHint = () => { if (hint) { const h = hint; hint = null; h.style.opacity = '0'; setTimeout(() => h.remove(), 800); } };
        const setZ = (v) => { Z.target = Math.min(Z.max, Math.max(Z.min, v)); };
        const onWheel = (e) => { if (!Z.on) return; e.preventDefault(); setZ(Z.target + e.deltaY * 0.0022); hideHint(); };
        let dragY = null;
        const onDown = (e) => { if (!Z.on || e.target.closest('.ew-ctl,.ew-top,.dr,.sr-panel,.sr-choice')) return; dragY = e.clientY; hideHint(); };
        const onMove = (e) => { if (dragY == null) return; setZ(Z.target + (dragY - e.clientY) * 0.009); dragY = e.clientY; };
        const onUp = () => { dragY = null; };
        W.canvas.addEventListener('wheel', onWheel, { passive: false });
        root.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
        const md = POS.moon.clone().sub(POS.earth).normalize(), mside = new THREE.Vector3().crossVectors(md, new THREE.Vector3(0, 1, 0)).normalize();
        const apollo = sp.line(Array.from({ length: 201 }, (_, i) => { const a = (i / 200) * Math.PI * 2; return md.clone().multiplyScalar((1 - Math.cos(a)) * 0.5 * (384400 + 14700)).add(mside.clone().multiplyScalar(Math.sin(a * 2) * 26000)).add(POS.earth); }), POS.earth, { color: 0xffc27a, width: 2 });
        const apolloFar = POS.earth.clone().add(md.clone().multiplyScalar(399100));
        sp.dot('apollo', apolloFar, { color: 0xffd28a, px: 0, label: 'Apollo 13, 1970<small>人类到过的最远处 · 400,171 km</small>' }); sp.tags.apollo.dy = 26;
        W.tick((dt) => {
          if (!Z.on) return;
          Z.log += (Z.target - Z.log) * Math.min(1, dt * 3.2);
          const L = Z.log, Sx = 10 ** L;
          const wSun = sm(6.2, 8.2, L), wProx = sm(12.2, 13.0, L);
          const tgt = POS.earth.clone().lerp(POS.sun, wSun).lerp(POS.proxima.clone().multiplyScalar(0.5), wProx);
          const dir = new THREE.Vector3(0.42, 0.3, 1).lerp(new THREE.Vector3(0.1, 0.78, 0.62), sm(7, 9.5, L)).normalize();
          sp.rig.S = Sx; sp.rig.dist = 14; sp.rig.fov = 45; sp.rig.tgt.copy(tgt); sp.rig.dir.copy(dir); sp.rig.up.set(0, 1, 0);
          let best = -1, bd = 0.33; STOPS.forEach((s, i) => { const d = Math.abs(L - Math.log10(s.S)); if (d < bd) { bd = d; best = i; } });
          sp.vis.orbits = L > 6.6 && L < 10.6 ? 1 : 0;
          sp.vis.labels = new Set(['earth', ...(L < 6.4 ? ['moon'] : []), ...(L > 6.3 ? ['sun'] : []), ...(L > 7.4 && L < 9.4 ? ['mars', 'jupiter'] : []), ...(L > 8.4 && L < 10.8 ? ['saturn', 'neptune'] : []), ...(L > 8.9 && L < 11.8 ? ['voyager'] : []), ...(L > 11.4 ? ['proxima'] : []), ...(L < 5.6 && L > 4.3 ? ['apollo'] : [])]);
          apollo.on = L < 5.8;
          const camKm = Sx * 6;
          if (best >= 0) { if (Z.stop !== best) { Z.stop = best; W.caption(STOPS[best].cap); } drawRead(STOPS[best].km, STOPS[best].what); }
          else drawRead(camKm, 'the edge of the view · 画面边缘离地球的距离');
          if (zoomRail && !zoomRail.el.matches(':active')) zoomRail.set(best >= 0 ? STOPS[best].km : camKm);
        });
        const startZoom = () => {
          Z.on = true; Z.log = Z.target = Z.min; Z.stop = -1;
          zoomRail = distanceRail(root, { label: 'you · 你在这里', from: 1e4, to: 1e14, start: 1e4, onDrag: (km) => { setZ(Math.log10(km / 6)); hideHint(); } });
          hint = el('sr-hint', '<i></i>滚轮，或在画面上往上拖：往外飞');
          W.caption({ head: 'How far is far? · 多远才算远', en: '<span class="k">Can we visit the stars one day?</span>', keys: ['Can we visit the stars one day?'], zh: '从地球出发往外飞：课文里的每个数字，都会在路上出现。' });
        };
        const stopZoom = () => { Z.on = false; zoomRail?.remove(); zoomRail = null; hint?.remove(); hint = null; apollo.on = false; };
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

        // ── 在路上睡觉 / 更快的飞船 → 到比邻星要多少年
        let choice = null;
        const yearsAt = (kms) => 4.0e13 / kms / (3600 * 24 * 365.25);
        const sailDot = sp.dot('sail', POS.sun, { color: 0xbfe0ff, px: 30, label: 'a much faster spacecraft<small>更快的飞船（设想）</small>', cls: 'u' });
        const starLine = sp.line([POS.sun, POS.proxima], POS.sun, { color: 0xffd28a, width: 1.6, dashed: true, opacity: 0.75 }); starLine.dash = 4.0e13 / 90;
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

        // ── 一步一步
        let timeline = null;
        const reset = () => { stopZoom(); sp.vis.labels = new Set(); sp.vis.dots = new Set(); sp.vis.orbits = 0; sp.vis.voyager = 1; for (const o of sp.lines) if (!o.orbit) o.on = false; choice?.remove(); choice = null; recPanel?.remove(); recPanel = null; if (recHit) { W.untag(recHit); recHit = null; } timeline?.remove(); timeline = null; S.sailAt = null; read.style.opacity = 0; for (const l of lines) l.classList.remove('hl'); };
        const labels = (...k) => { for (const x of k) sp.vis.labels.add(x); };
        // 推向诗人手边那颗星：画慢慢放大、光从那颗星铺满整个画面
        const intoStar = () => new Promise((done) => {
          const p = starAt(), ox = (p.x / innerWidth) * 100, oy = (p.y / innerHeight) * 100;
          img.style.setProperty('--ox', `${ox}%`); img.style.setProperty('--oy', `${oy}%`); bloom.style.setProperty('--sx', `${ox}%`); bloom.style.setProperty('--sy', `${oy}%`);
          cam.sp = 1.2; cam.ts = 2.6;
          const t0 = performance.now();
          const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / 2400), e = k * k * k; bloom.style.setProperty('--a', Math.min(1, e * 1.25).toFixed(3)); bloom.style.setProperty('--r', (e * 70).toFixed(2)); if (k >= 1) { off(); done(); } });
        });
        const resetPainting = (zoomFrom = 1) => { cam.sp = 0.5; img.style.setProperty('--ox', '50%'); img.style.setProperty('--oy', '50%'); bloom.style.setProperty('--a', 0); cam.s = zoomFrom; };
        const BEATS = [
          { // 0 开头：李白的楼，诗一句句出来
            enter: (back) => { resetPainting(back ? 1.0 : 1.14); paintingOn(true); Object.assign(cam, { tx: 0, ty: 0, ts: 1.0 }); showPoem(back); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'people have <span class="k">looked up at the stars</span> and <span class="k">wondered</span> what they were like', keys: ['looked up at the stars', 'wondered'], zh: '人类一直抬头看星星，想知道它们是什么样子。' },
          },
          { // 1 古人以为那是神灵和神秘的世界：恐惊天上人
            enter: () => { resetPainting(1.0); paintingOn(true); showPoem(true); Object.assign(cam, { tx: -1.5, ty: 4, ts: 1.07 }); lines[3].classList.add('hl'); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'these points of light were from <span class="k">gods</span> or other <span class="k">mysterious worlds</span>', keys: ['gods', 'mysterious worlds'], zh: '许多古代文化认为，这些光点来自神灵或别的神秘世界——就像李白怕惊动“天上人”。' },
          },
          { // 2 推向那颗星：它是一颗真实的太阳（织女星）
            enter: async (back) => {
              if (back) { paintingOn(false); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.75, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega'); return; }
              paintingOn(true); showPoem(true); lines[1].classList.add('hl'); const my = beat;
              await intoStar(); if (beat !== my || dead) return;
              paintingOn(false); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.3, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega');
              W.bloomPass.strength = 1.6; const t0 = performance.now(); const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / 1600); W.bloomPass.strength = 1.6 - 0.9 * k; if (k >= 1) off(); });
              sp.fly({ S: RAD.vega / 0.75 }, 2.8);
              setTimeout(() => resetPainting(1.0), 1200);
            },
            cap: { head: 'Paragraph 1 · Imagination', en: 'as science and technology developed, we <span class="k">learnt the truth</span> … <span class="k">real places like our own sun</span>', keys: ['learnt the truth about stars', 'real places like our own sun'], zh: '随着科学技术发展，人们知道了真相：诗人手边那颗星（织女星）是一颗真实的太阳。' },
          },
          { // 3 比任何人想的都远
            enter: () => { paintingOn(false); labels('vega', 'sun'); drawRead(25 * LY, 'Vega · 织女星离我们'); return sp.fly(lineView(POS.sun, POS.vega), 4.2); },
            cap: { head: 'Paragraph 1 · Imagination', en: 'farther away than anyone imagined … <span class="k">Can we visit the stars one day?</span>', keys: ['farther away than anyone imagined', 'Can we visit the stars one day?'], zh: '它们比任何人想象的都远。我们有一天能去星星那里吗？' },
          },
          { // 4 多远才算远：自己往外飞
            enter: () => { paintingOn(false); startZoom(); },
            cap: null,
          },
          { // 5 旅行者 1 号和金唱片
            enter: (back) => {
              paintingOn(false); labels('voyager'); sp.vis.voyager = 0; const ax = sp.vgAxes();
              recHit = W.tag('<div class="sr-rec"></div>', () => sp.place(POS.voyager, new THREE.Vector3()), { click: openRecord });
              return sp.fly({ tgt: POS.voyager, S: 0.0022, dir: ax.z.clone().multiplyScalar(0.62).add(ax.x.clone().multiplyScalar(0.7)).add(ax.y.clone().multiplyScalar(0.28)).normalize(), dist: 9.5, fov: 40, up: ax.y }, back ? 1.8 : 4.2);
            },
            cap: { head: 'Paragraph 2 · Achievement', en: 'a <span class="k">special record</span> … It shows <span class="k">who we are</span> and <span class="k">where we are from</span>', keys: ['a special record', 'who we are', 'where we are from'], zh: '旅行者 1 号带着一张唱片，告诉可能遇到它的外星生命：我们是谁，从哪里来。点一下飞船。' },
          },
          { // 6 不完全是空想：在路上睡觉，或者造更快的飞船
            enter: () => { paintingOn(false); starLine.on = true; labels('proxima', 'sun'); choiceUI(); return sp.fly(lineView(POS.sun, POS.proxima), 3.0); },
            cap: { head: 'Paragraph 4 · Expectation', en: 'not a completely wild dream … <span class="k">sleep during their journey</span> … <span class="k">much faster spacecraft</span>', keys: ['sleep during their journey', 'much faster spacecraft'], zh: '这不完全是空想：让宇航员在路上睡觉，或者造出快得多的飞船。选一选，看到比邻星要多少年。' },
          },
          { // 7 回到那幅画：从李白到今天，到总有一天
            enter: () => {
              resetPainting(1.1); paintingOn(true); showPoem(true); Object.assign(cam, { tx: 0, ty: 1, ts: 1.0 }); lines[1].classList.add('hl');
              timeline = el('sr-line', [['8 世纪 · 李白', '手可摘星辰'], ['1977', 'Voyager 1 was launched.'], ['2025', '25 billion km from Earth'], ['one day', 'we will reach the stars.']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''));
              [...timeline.children].forEach((d, i) => setTimeout(() => d.classList.add('on'), 700 + i * 900));
            },
            cap: { head: 'Unit 6 · BIG Question', en: 'It seems likely that one day we will reach the stars. <span class="k">What does it take to explore space?</span>', keys: ['one day we will reach the stars', 'What does it take to explore space?'], zh: '“探索和发现新事物、新地方，是人之所以为人的一部分。”探索太空，需要什么？' },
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
      debug: { get beat() { return beat; }, go: (i) => S.go?.(i), qa: [{ name: '开头', run: () => {}, wait: 1.0 }, { name: '多远才算远', run: () => S.go(4), wait: 1.5 }, { name: '旅行者 1 号', run: () => S.go(5), wait: 4.8 }] },
    };
  },
};
