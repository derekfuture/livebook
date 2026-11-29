// 英语 九年级上册 Unit 6 Beyond Earth · Section B 1a–1e 阅读 Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 抓手：你读懂了，课本才活过来。整篇课文读学生手里的书；屏幕只在决定点上引出那一句原句，画面是一张睡着的铅笔星图。
// 一页的骨架：
//   读第 3 段：人类到过多远？→ 读懂了，地球和月亮活过来（约 400,000 km）
//   读第 2 段：旅行者 1 号在哪？25 billion km——billion 当成“亿”的，画面还睡着；读懂了，镜头拉远，它在海王星外五倍远
//   比邻星 40 trillion km，是旅行者的多少倍？→ 读懂了，整个太阳系缩成一个点，比邻星在尽头（真实比例）
//   → 课本 1c：四段的段意（想象、成就、挑战、期待）→ 一段没读过的同难度材料（新视野号）→ 回到单元大问题。
// 距离：月球平均 384,400 km；行星按到太阳的平均距离（约数）；旅行者 1 号、比邻星、人类最远处照课文；新视野号 2015 年飞越冥王星时距地球约 48 亿千米（约 5 billion）。
import * as THREE from 'three';
import { englishStage } from './kit/englishStage.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - (1 - t) ** 3;
const BODIES = [
  { name: 'the Moon', km: 384400, r: 4, c: '#c9c6bf' },
  { name: 'Mars', km: 2.28e8, r: 3.5, c: '#d06b45' },
  { name: 'Jupiter', km: 7.78e8, r: 6, c: '#d9b88f' },
  { name: 'Saturn', km: 1.43e9, r: 5, c: '#e6cf98' },
  { name: 'Uranus', km: 2.87e9, r: 4, c: '#9fd3d8' },
  { name: 'Neptune', km: 4.5e9, r: 4, c: '#5c80d6' },
];
const VIEW = { moon: 384400 / 0.42, solar: 2.5e10 / 0.72, star: 4e13 / 0.76 };          // 整个画面宽度对应多少千米
const QUOTE = {
  human: 'The farthest that any human has travelled in space is only about <span class="k">400,000 kilometres</span>, to the far side of the moon.',
  voyager: 'By 2025, Voyager 1 was over <span class="k">25 billion kilometres</span> from Earth.',
  proxima: 'That star is 4.2 light years away—about <span class="k">40 trillion kilometres</span>!',
};
function words(km) {
  if (km >= 1e12) return `${Math.round(km / 1e12)} trillion km`;
  if (km >= 1e9) return `${Math.round(km / 1e9)} billion km`;
  if (km >= 1e6) return `${Math.round(km / 1e6)} million km`;
  return `${Math.round(km / 1e3)} thousand km`;
}

export default {
  id: 'starreach',
  fig: 'Section B 1b',
  title: 'Reaching for the Stars：你读懂了，星图才活过来',
  flow: 'explore',
  ask: 'Can we visit the stars one day?',
  need: '读懂课文里的距离，星图才活过来。',
  conclusion: { crops: [{ page: 64, rect: [60, 255, 505, 360] }, { page: 64, rect: [60, 640, 505, 700] }], quote: 'They are real places like our own sun, and they are farther away than anyone imagined.', src: '课本 · Unit 6 Section B Reaching for the Stars' },

  create() {
    const group = new THREE.Group();
    let st = null, dead = false, cv = null, g = null, raf = 0;
    // 活过来的范围 = 读懂了的距离（千米，真实比例）：镜头拉远时它跟着缩小，看得出人类和探测器到过的地方有多小
    const V = { s: VIEW.moon, from: VIEW.moon, to: VIEW.moon, t0: 0, dur: 1, km: 0, kmFrom: 0, kmTo: 0, kt0: 0, kdur: 1.8 };
    const show = { human: false, voyager: false, proxima: false, nh: false };
    const later = (ms, fn) => setTimeout(() => { if (!dead) fn(); }, ms);
    let stars = [];

    const zoomTo = (k, dur = 2.6) => { V.from = V.s; V.to = VIEW[k]; V.t0 = performance.now() / 1000; V.dur = dur; };
    const wake = (km, dur = 1.8) => { V.kmFrom = V.km; V.kmTo = km; V.kt0 = performance.now() / 1000; V.kdur = dur; };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const t = performance.now() / 1000;
      const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); stars = Array.from({ length: 260 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.3 + 0.2, Math.random()]); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k = clamp((t - V.t0) / V.dur, 0, 1); V.s = Math.exp(Math.log(V.from) + (Math.log(V.to) - Math.log(V.from)) * ease(k));
      const a = clamp((t - V.kt0) / V.kdur, 0, 1); V.km = V.kmFrom + (V.kmTo - V.kmFrom) * ease(a);
      const ex = W * 0.1, ey = H * 0.55, kmpx = V.s / W;
      const X = (km) => ex + km / kmpx;
      const scene = (live) => {
        if (live) { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#070b18'); gr.addColorStop(1, '#101a36'); g.fillStyle = gr; g.fillRect(0, 0, W, H); for (const [x, y, r, p] of stars) { g.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.7 + p * 6)); g.fillStyle = '#fff'; g.fillRect(x, y, r, r); } g.globalAlpha = 1; }
        else { g.fillStyle = '#f3ece0'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,80,71,.08)'; g.lineWidth = 1; for (let y = 40; y < H; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
        const ink = live ? 'rgba(255,255,255,.85)' : '#5a5047', faint = live ? 'rgba(255,255,255,.18)' : 'rgba(90,80,71,.35)';
        g.setLineDash([6, 8]); g.strokeStyle = faint; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(W, ey); g.stroke(); g.setLineDash([]);
        const fs = Math.max(14, W * 0.012), fz = Math.max(12, W * 0.0095);
        const label = (x, y, txt, sub, color) => { g.fillStyle = color || ink; g.font = `${live ? '' : 'italic '}600 ${fs}px Georgia, serif`; g.textAlign = 'center'; g.fillText(txt, x, y); if (sub) { g.font = `500 ${fz}px "PingFang SC", sans-serif`; g.fillStyle = live ? 'rgba(255,220,170,.9)' : '#8a7c6c'; g.fillText(sub, x, y + fz * 1.4); } };
        const dot = (x, y, r, c) => { if (live) { const gl = g.createRadialGradient(x, y, 0, x, y, r * 3); gl.addColorStop(0, c); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } else { g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.stroke(); } };
        dot(ex, ey, 10, '#4f8fe0'); label(ex, ey + 40, 'Earth');
        for (const b of BODIES) { const x = X(b.km); if (x >= ex + 6 && x <= W + 40) dot(x, ey, b.r, b.c); }
        let lastX = W + 1e6;                    // 名字从最外面的往里写（挤的时候先保住海王星这样的参照）
        for (const b of [...BODIES].reverse()) { const x = X(b.km); if (x < ex + 60 || x > W - 30 || lastX - x < 80) continue; label(x, ey - 22, b.name); lastX = x; }
        if (show.human) { const x = X(384400); if (x - ex > 30) { g.strokeStyle = live ? '#ffb35a' : '#b8621c'; g.lineWidth = 2; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(ex, ey - 14); g.quadraticCurveTo((ex + x) / 2, ey - 90, x, ey - 10); g.stroke(); g.setLineDash([]); label((ex + x) / 2, ey - 104, 'humans: about 400,000 km', '人类亲自到过的最远处', live ? '#ffcf8a' : '#8a4f12'); } else label(ex + 70, ey - 64, 'humans: only here', '人类到过的地方，全挤在地球旁边', live ? '#ffcf8a' : '#8a4f12'); }
        if (show.nh) { const x = X(5e9); if (x > ex + 8 && x < W) { dot(x, ey, 3, '#e9e3d6'); label(x, ey + 46, 'New Horizons', '约 5 billion km'); } }
        if (show.voyager) { const x = X(2.5e10); if (x > ex + 8 && x < W) { dot(x, ey, 3, '#ffffff'); g.fillStyle = '#ffd36b'; g.fillRect(x + 5, ey - 2, 4, 4); label(x, ey - 28, 'Voyager 1', '25 billion km = 250 亿千米'); } else if (x <= ex + 8) label(ex + 70, ey + 70, 'Voyager 1: here too', '旅行者 1 号也挤在这里'); }
        if (show.proxima) { const x = X(4e13); if (x < W + 20) { dot(x, ey, 7, '#ff7a4a'); label(x, ey - 32, 'Proxima Centauri', '40 trillion km = 40 万亿千米'); } }
        g.fillStyle = live ? 'rgba(255,255,255,.7)' : '#8a7c6c'; g.font = `500 ${fz}px "PingFang SC", sans-serif`; g.textAlign = 'left';
        g.fillText(`画面宽度 ≈ ${words(V.s)}`, 22, H - 70);
      };
      scene(false);
      const rpx = V.km / kmpx;
      if (rpx > 0.5) {
        g.save(); g.beginPath(); g.arc(ex, ey, rpx, 0, 7); g.clip(); scene(true); g.restore();
        g.strokeStyle = 'rgba(255,179,90,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, rpx, 0, 7); g.stroke();      // 读懂了的边界
      }
      st.paper(rpx < Math.hypot(ex, ey));
    };

    const step = (n) => st.steps(7, n);
    const intro = () => {
      step(0); wake(0);
      st.card(`<div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em">先读课本第 56 页第 1 段</div>
        <div style="font:22px/1.6 Georgia,serif;margin-top:10px">“… they are farther away than anyone imagined. This raises the question: <b>Can we visit the stars one day?</b>”</div>
        <div style="margin-top:12px;font:15px/1.6 PingFang SC;color:#7a6f63">这张星图现在还睡着。读懂课文里的距离，它才一段段活过来。</div>`);
      st.buttons([{ id: 'go', text: '读第 3 段 →', main: true, onClick: qHuman }]);
    };
    const ask = (en, zh, options, right, onRight, wrongTip) => {
      st.card(null); st.subtitle(null); st.question(en, zh);
      st.options(options, (k) => { if (k !== right) { st.tip(wrongTip, 3600); return false; } later(300, () => { st.hideOptions(); st.question(null); onRight(); }); return true; });
    };
    const qHuman = () => {
      step(1); st.buttons([]);
      ask('How far have humans travelled in space?', '读第 3 段第 2 句。全班先判断，举 A、B、C。', [
        { key: 'mars', label: 'All the way to Mars.' },
        { key: 'moon', label: 'About 400,000 km, to the far side of the moon.' },
        { key: 'out', label: 'Beyond the solar system.' },
      ], 'moon', () => {
        show.human = true; wake(384400 * 1.3);
        st.subtitle(QUOTE.human, '人类亲自到过的最远处，只有约 40 万千米——月球背面。');
        st.buttons([{ id: 'go', text: '读第 2 段 →', main: true, onClick: qVoyager }]);
      }, '还没读懂，星图还睡着。再读一遍第 3 段：The farthest that any human has travelled …');
    };
    const qVoyager = () => {
      step(2); st.subtitle(null); zoomTo('solar', 2.8); st.buttons([]);
      later(1200, () => ask('Voyager 1 was over 25 billion kilometres from Earth. Where is it on our map?', '读第 2 段。地图上已经画出了行星。', [
        { key: 'mid', label: 'Between Saturn and Uranus.' },
        { key: 'far', label: 'Beyond Neptune — about five times as far.' },
        { key: 'star', label: 'Almost at Proxima Centauri.' },
      ], 'far', () => {
        show.voyager = true; wake(2.5e10 * 1.2);
        st.subtitle(QUOTE.voyager, '250 亿千米。billion 是“十亿”：英文每 1000 倍换一个词（thousand、million、billion、trillion），中文每 10000 倍换一个（万、亿、万亿）。');
        st.buttons([{ id: 'go', text: '比邻星 →', main: true, onClick: qProxima }]);
      }, '土星和天王星之间，是 25 亿千米。billion 是十亿，25 billion 是 250 亿。再读一遍这句。'));
    };
    const qProxima = () => {
      step(3); st.subtitle(null); zoomTo('star', 3.2); st.buttons([]);
      later(1500, () => ask('Proxima Centauri is about 40 trillion kilometres away. Compared with Voyager 1, it is about ___ times as far.', '40 trillion 和 25 billion 比一比。', [
        { key: '2', label: 'about 2 times' },
        { key: '16', label: 'about 16 times' },
        { key: '1600', label: 'about 1,600 times' },
      ], '1600', () => {
        show.proxima = true; wake(4e13 * 1.2);
        st.subtitle(QUOTE.proxima, '40 万亿千米，是旅行者 1 号的约 1,600 倍。如果地球到月球是 1 厘米，旅行者 1 号在约 650 米外，比邻星在约 1,040 千米外——差不多是北京到上海。');
        st.buttons([{ id: 'go', text: '对上课本 1c →', main: true, onClick: ideas }]);
      }, '1 trillion = 1000 billion。40 trillion 是 40,000 billion，再和 25 billion 比一比。'));
    };
    const ideas = () => {
      step(4); st.subtitle(null);
      const right = { 1: 'B', 2: 'D', 3: 'A', 4: 'C' };
      const card = st.card(`<div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em">课本 1c · 每段的段意</div>
        <div style="font:17px/1.7 Georgia,serif;margin:8px 0 12px;color:#5a5047">A. Long distance space travel is difficult for humans.<br>B. Humans have long been curious about the stars.<br>C. In the future, it may be possible to visit a star.<br>D. No spacecraft has travelled close to a star.</div>
        <div class="sr-rows"></div><div class="sr-path" style="margin-top:14px;font:600 18px Georgia;color:#b8621c"></div>`);
      const rows = card.querySelector('.sr-rows'), path = card.querySelector('.sr-path');
      const names = { B: 'imagination', D: 'achievement', A: 'challenge', C: 'expectation' };
      let ok = 0;
      for (let p = 1; p <= 4; p++) {
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;align-items:center;padding:6px 0';
        row.innerHTML = `<b style="font:700 18px Georgia;width:132px;white-space:nowrap">Paragraph ${p}</b>`;
        for (const L of 'ABCD') {
          const b = document.createElement('button'); b.textContent = L; b.style.cssText = 'width:44px;height:38px;border-radius:10px;border:1px solid #d8cdb9;background:#fff;font:700 17px Georgia;cursor:pointer';
          b.onclick = () => { if (row.dataset.done) return; if (L === right[p]) { b.style.background = '#ffe2b8'; b.style.borderColor = '#d8892c'; row.dataset.done = '1'; ok++; path.textContent = [1, 2, 3, 4].filter((q) => rows.children[q - 1]?.dataset.done).map((q) => names[right[q]]).join('  →  '); if (ok === 4) st.button('go').disabled = false; } else { b.style.opacity = '.35'; } };
          row.append(b);
        }
        rows.append(row);
      }
      st.buttons([{ id: 'go', text: '换一段新材料 →', main: true, onClick: transfer }]); st.button('go').disabled = true;
    };
    const transfer = () => {
      step(5); st.card(null); wake(0, 1.2); zoomTo('solar', 2.4); st.buttons([]);
      later(1200, () => {
        st.card(`<div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em">一段没读过的材料</div>
          <div style="font:24px/1.6 Georgia,serif;margin-top:10px">New Horizons was launched in 2006. In 2015, it flew past Pluto, about 5 billion kilometres from Earth.</div>`);
        st.question('Where does New Horizons go on our map?', '读这两句，全班先判断。');
        st.options([{ key: 'moon', label: 'Near the Moon.' }, { key: 'nep', label: 'A little beyond Neptune.' }, { key: 'far', label: 'Far beyond Voyager 1.' }], (k) => {
          if (k !== 'nep') { st.tip('5 billion 是 50 亿千米，比海王星（约 45 亿）远一点。', 3200); return false; }
          later(300, () => { st.hideOptions(); st.question(null); st.card(null); show.nh = true; wake(5e9 * 1.45); st.subtitle('New Horizons flew past Pluto, about <span class="k">5 billion kilometres</span> from Earth.', '约 50 亿千米：在海王星外面一点，离旅行者 1 号还远着。'); st.buttons([{ id: 'go', text: '回到单元大问题 →', main: true, onClick: big }]); });
          return true;
        });
      });
    };
    const big = () => {
      step(6); st.subtitle(null); zoomTo('star', 2.4); wake(4e13 * 1.2, 2.4);
      st.card(`<div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em">Unit 6 · BIG Question</div>
        <div style="font:600 34px/1.3 Georgia,serif;margin-top:8px">What does it take to explore space?</div>
        <div style="font:17px/1.7 PingFang SC;color:#5a5047;margin-top:12px">去火星要六到九个月，去比邻星可能要几十万年。课文最后一段说：Scientists believe that visiting the stars is <i>not a completely wild dream</i>.<br>你觉得还需要什么？用一句英语说说。</div>
        <div style="margin-top:14px;font:15px/1.6 PingFang SC;color:#7a6f63">对照课本：第 56–57 页，1c 段意、1d 思维导图。</div>`);
      st.buttons([{ id: 'back', text: '回到单元首页', main: true, onClick: () => { st.root.querySelector('.es-back').click(); setTimeout(() => { location.hash = '#live=u6open'; }, 600); } }]);
    };

    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        st = englishStage(u, { crumb: '人教版 英语 九年级上册 · Unit 6 Beyond Earth · Section B', title: 'Reaching for the Stars' });
        cv = document.createElement('canvas'); cv.className = 'es-canvas'; st.scene.append(cv); g = cv.getContext('2d');
        draw(); intro();
      },
      dispose() { dead = true; cancelAnimationFrame(raf); st?.dispose(); },
      update() {},
      debug: { get show() { return show; }, qa: [{ name: '开始读', run: () => qHuman(), wait: 0.6 }] },
    };
  },
};
