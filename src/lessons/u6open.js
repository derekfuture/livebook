// 英语 九年级上册 Unit 6 Beyond Earth · 单元首页（课本第 51 页，PDF 第 59 页）。
// 单元首页给整个单元定调：主题图（这个单元的世界和色调）、BIG Question（主线）、In this unit, you will（每一页的目的）、
// Look and share（第一节课的导入）。这一页就是这个单元的入口和地图：
//   Look and share 三问：说出图里的东西，说到哪样，哪样先活过来；说出感受；联系自己 → BIG Question 浮现，整幅画活过来
//   → 单元地图：四条目标各对着哪几页活页（做好的能直接进，没做的标出来）。
// 主题图是我们按课本同一场景自己生成的插画（发射塔、长征火箭、黄昏），不用课本照片。
import * as THREE from 'three';
import { englishStage, playClip } from './kit/englishStage.js';

const IMG = (k) => `/english/u6/${k}.jpg`;
const AU = (k) => `/audio/yingyu-9s/u6/${k}.m4a`;
// 图里的东西：hot 是能点的椭圆 [x%, y%, 半宽（画面宽度 %）, 半高（画面高度 %）]，lab 是标签位置（标签底边中点）
const THINGS = [
  { en: 'a rocket', hot: [[65, 42, 4.5, 33]], lab: [57, 17] },
  { en: 'a launch tower', hot: [[78.5, 41, 6.5, 38]], lab: [90.5, 30] },
  { en: 'floodlights', hot: [[47.5, 66, 2.4, 15], [93.8, 66, 2.4, 15]], lab: [47.5, 51] },
  { en: 'clouds in the evening sky', hot: [[22, 38, 20, 16]], lab: [26, 37] },
  { en: 'hills', hot: [[24, 71, 22, 5]], lab: [12, 67] },
];
const FEELINGS = [['excited', 10, 84], ['proud', 21, 90], ['curious', 32, 84], ['amazed', 43, 90], ['nervous', 54, 84]];
const GOALS = [
  { en: 'talk about space achievements', pages: [{ t: '新闻 1a–1d', ready: false }] },
  { en: 'make predictions about space exploration using the passive voice', pages: [{ t: '天宫课堂 2b–2d', id: 'tiangong', ready: true }, { t: 'Grammar Focus 4a', ready: false }] },
  { en: 'describe your space dream', pages: [{ t: '写作 3a–3c', ready: false }] },
  { en: 'explore the meaning of and reasons for space exploration', pages: [{ t: '采访 3a', ready: false }, { t: 'Reaching for the Stars', id: 'starreach', ready: true }] },
];

export default {
  id: 'u6open',
  fig: 'Unit 6',
  title: 'Beyond Earth · 单元首页',
  flow: 'explore',
  ask: 'What does it take to explore space?',
  need: '说出图里的东西，说到哪样，哪样活过来。',
  conclusion: { page: 59, rect: [40, 40, 480, 640], quote: 'BIG Question: What does it take to explore space?', src: '课本 · Unit 6 单元首页' },

  create() {
    const group = new THREE.Group();
    let st = null, dead = false;
    const found = new Set(); const labels = [];
    const later = (ms, fn) => setTimeout(() => { if (!dead) fn(); }, ms);

    const q1 = () => {
      st.steps(4, 0); st.card(null);
      st.question('What does the photo show?', '全班说出图里的东西。说到哪样，老师点哪样，它就活过来。');
      playClip(AU('o-q1'));
      for (const t of THINGS) {
        const els = [];
        const tap = () => {
          if (found.has(t.en)) return;
          found.add(t.en); for (const e of els) e.remove();
          for (const [x, y, rx, ry] of t.hot) st.revealSpot(IMG('opener'), x, y, rx * 1.2, 900, ry * 1.15);
          labels.push(st.label(t.lab[0], t.lab[1], t.en));
          if (found.size >= 3) st.button('next').disabled = false;
        };
        for (const [x, y, rx, ry] of t.hot) { const e = st.hotspot(x, y, rx, tap, ry); e.title = '学生说到它，点一下'; els.push(e); }
      }
      st.buttons([
        { id: 'play', text: '再听', onClick: () => playClip(AU('o-q1')) },
        { id: 'next', text: '下一问 →', main: true, onClick: q2 },
      ]);
      st.button('next').disabled = true;
    };
    const q2 = () => {
      st.steps(4, 1); st.root.querySelectorAll('.es-hot').forEach((e) => e.remove());
      st.question('How does this photo make you feel?', '学生说出的词，老师点一下，它就写到画面上。');
      playClip(AU('o-q2'));
      const chips = FEELINGS.map(([w, x, y], k) => ({ id: `f${k}`, text: w, onClick: () => { labels.push(st.label(x, y, w)); st.button(`f${k}`).disabled = true; } }));
      st.buttons([...chips, { id: 'next', text: '下一问 →', main: true, onClick: q3 }]);
    };
    const q3 = () => {
      st.steps(4, 2);
      st.question('Would you like to experience space travel one day?', '举手：Yes 还是 No？请两位同学说说为什么。');
      playClip(AU('o-q3'));
      st.buttons([
        { id: 'yes', text: 'Yes', onClick: () => st.tip('多数同学：Yes! Why?') },
        { id: 'no', text: 'No', onClick: () => st.tip('多数同学：No. Why not?') },
        { id: 'next', text: '这个单元的大问题 →', main: true, onClick: big },
      ]);
    };
    const big = () => {
      st.steps(4, 3); st.question(null); st.tip(null);
      for (const l of labels) l.remove(); labels.length = 0;
      st.reveal(IMG('opener'), { x: 62, y: 42, dur: 1800 });
      playClip(AU('o-big'));
      later(900, () => {
        const card = st.card(`<div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em">Unit 6 · BIG Question</div>
          <div style="font:600 36px/1.25 Georgia,serif;margin:6px 0 16px">What does it take to explore space?</div>
          <div style="font:600 14px PingFang SC;color:#9a8a76;letter-spacing:.08em;margin-bottom:8px">In this unit, you will …</div>
          <div class="u6-goals"></div>
          <div style="margin-top:12px;font:14px/1.6 PingFang SC;color:#7a6f63">每一页活页都对着上面的一条目标；带 → 的已经做好，可以直接打开。</div>`);
        const box = card.querySelector('.u6-goals');
        GOALS.forEach((g, k) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;gap:14px;align-items:baseline;padding:9px 0;border-top:1px solid #eadfcb';
          row.innerHTML = `<b style="font:700 18px Georgia;color:#b8621c;width:22px">${k + 1}</b><div style="flex:1;font:19px/1.4 Georgia,serif">${g.en}</div>`;
          const pages = document.createElement('div'); pages.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:46%';
          for (const p of g.pages) {
            const b = document.createElement('button');
            b.textContent = p.ready ? `${p.t} →` : `${p.t}（待做）`;
            b.disabled = !p.ready;
            b.style.cssText = `font:600 14px PingFang SC;padding:6px 12px;border-radius:16px;border:1px solid ${p.ready ? '#d8892c' : '#d8cdb9'};background:${p.ready ? '#fff4e4' : '#f6f1e7'};color:${p.ready ? '#8a4f12' : '#a89c88'};cursor:${p.ready ? 'pointer' : 'default'}`;
            if (p.ready) b.onclick = () => { st.root.querySelector('.es-back').click(); setTimeout(() => { location.hash = `#live=${p.id}`; }, 600); };
            pages.append(b);
          }
          row.append(pages); box.append(row);
        });
      });
      st.buttons([{ id: 'play', text: '再听', onClick: () => playClip(AU('o-big')) }]);
    };

    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        st = englishStage(u, { crumb: '人教版 英语 九年级上册 · Unit 6', title: 'Beyond Earth', qAt: 'left' });
        st.sleep(IMG('opener-sketch')); new Image().src = IMG('opener');
        st.question('Look and share', '先看图，再用英语说。');
        st.steps(4, -1);
        st.buttons([{ id: 'start', text: '开始 →', main: true, onClick: q1 }]);
      },
      dispose() { dead = true; st?.dispose(); },
      update() {},
      debug: { qa: [{ name: '开始', run: () => q1(), wait: 0.6 }, { name: '大问题', run: () => big(), wait: 3.0 }] },
    };
  },
};
