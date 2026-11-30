// 英语 九年级上册 Unit 7 Feel the Rhythm · Section A 1a–1d 听说 What do you like about music?（课本第 62 页，PDF 第 70 页；听力原文第 101 页）。
// 单元大问题 Why do we need music?；这一节对应单元目标 1（谈论不同种类的音乐）和目标 2（用定语从句描述音乐）。
// 形式：课本上立起来的立体书（作者定的）。老师自己的课本翻到第 62–63 页平放在书桌上，一条手绘水彩的学校走廊从书页上立起来，
//   四个同学是画出来的立牌，右边一只手拿着话筒。全班就是拿话筒做采访的 Han Lin。课本的题（1b 打勾、1c 表格、1d 对话）就排在书页上，
//   人站在题的后面，答案揭晓时写到书页上的题里。
//   英语先到、画面后到：说到关键的那几个词，立体书停住，画上的颜色退回书页上的线稿（子弹时间），答案只在声音里；
//   老师按下一步才揭晓：颜色和那种音乐一起回来，那个人换上相应的姿势（Clarice 跳舞、Jack 跟拍子点头、Debbie 客气地摆手说不、说唱戛然而止、大家跟着流行歌摇）。
//   1a：课本第 62 页上 A、B、C 三张图先盖着纸翻盖，只听见音乐；说出是哪种，翻盖掀开，画出来的演员从那张图上站起来，课本的连线题就在原地活过来（这时走廊还没立起来）。1d：话筒转过来对着全班。最后回到这一节的问题和单元大问题。
// 渲染很轻：纸板都是平的贴图卡片（不打光、不算阴影贴图、不开辉光），普通教室电脑也跑得动。
// 声音：对话本机 Kokoro（public/audio/yingyu-9s/u7a/local，不上线）；音乐是六段录音节选（public/english/u7a/CREDITS.md），陕北民歌是合成占位。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildPopup, PW, PH } from './kit/u7popup.js';
import { u7music } from './kit/u7music.js';
import { createSfx } from './kit/sfx.js';
import { assetUrl } from './kit/assetUrl.js';

const IMG = '/english/u7a/';
const POP = '/english/u7a/pop/';
const AUD = '/audio/yingyu-9s/u7a/local/';
const PAGE_L = '/books/yingyu-9s/hi/070.jpg', PAGE_R = '/books/yingyu-9s/hi/071.jpg';          // 用户自己导入的课本第 62、63 页
// 立牌贴图：一条图里几个姿势（keycut 抠图时量出来的：每段的位置、脚的中心、身高）
const META = {"clarice":{"W":1231,"H":720,"foot":716.3,"bodyH":[668.7,657.6,659.3,712.9],"frames":[{"x":0.0,"w":224.6,"cx":117.0},{"x":224.6,"w":346.2,"cx":160.8},{"x":570.8,"w":359.0,"cx":93.6},{"x":929.8,"w":301.2,"cx":108.5}]},"jack":{"W":995,"H":720,"foot":717.1,"bodyH":[713.9,667.6,702.7,690.8],"frames":[{"x":0.0,"w":248.4,"cx":120.6},{"x":248.4,"w":262.7,"cx":131.0},{"x":511.1,"w":267.5,"cx":127.8},{"x":778.6,"w":216.4,"cx":100.6}]},"debbie":{"W":1137,"H":720,"foot":716.6,"bodyH":[713.2,711.6,712.4,709.9],"frames":[{"x":0.0,"w":203.5,"cx":107.2},{"x":203.5,"w":236.9,"cx":123.5},{"x":440.5,"w":222.7,"cx":121.0},{"x":663.2,"w":473.8,"cx":229.0}]},"tengfei":{"W":1134,"H":720,"foot":716.9,"bodyH":[713.7,707.1,711.2,710.4],"frames":[{"x":0.0,"w":221.2,"cx":103.6},{"x":221.2,"w":284.3,"cx":92.2},{"x":505.5,"w":325.3,"cx":152.8},{"x":830.8,"w":303.2,"cx":149.9}]},"perf":{"W":1290,"H":720,"foot":716.4,"bodyH":[661.7,582.9,712.7],"frames":[{"x":0.0,"w":316.9,"cx":143.2},{"x":316.9,"w":532.9,"cx":265.5},{"x":849.8,"w":440.2,"cx":245.6}]},"hands":{"W":1261,"H":515,"foot":511.0,"bodyH":[507.0,499.0],"frames":[{"x":0.0,"w":619.0,"cx":540.0},{"x":619.0,"w":642.0,"cx":558.5}]}};

const WHO = { han: 'Han Lin', teng: 'Teng Fei', clar: 'Clarice', jack: 'Jack', deb: 'Debbie' };
// 听力原文（课本第 101 页，我们自己排的字）：{ } 里是只在声音里给的词（揭晓前字幕上只留一道光）；b 是 1b 第一遍时的样子（只盖音乐种类）
const LINES = {
  h1: { who: 'han', en: 'Hey, everyone! The New Year School Concert is around the corner. We want to find out what kind of music everyone likes. How about you, Teng Fei?', zh: '大家好！新年校园音乐会快到了。我们想了解一下大家都喜欢什么样的音乐。你呢，滕飞？' },
  t1: { who: 'teng', en: 'I love traditional music that {tells a story}, for example, {folk music}.', zh: '我喜欢讲故事的传统音乐，比如民间音乐。', b: 'I love traditional music that tells a story, for example, {folk} music.' },
  h2: { who: 'han', en: 'Folk music is great. What’s your favourite, Clarice?', zh: '民间音乐很棒。你最喜欢什么，克拉丽斯？', b: '{Folk} music is great. What’s your favourite, Clarice?' },
  c1: { who: 'clar', en: 'Of course it’s {rock}. I like music that I can dance to.', zh: '当然是摇滚。我喜欢能跟着跳舞的音乐。', b: 'Of course it’s {rock}. I like music that I can dance to.' },
  h3: { who: 'han', en: 'What about you, Jack?', zh: '你呢，杰克？' },
  j1: { who: 'jack', en: 'Well, I need something that has a strong {rhythm}, like {rap}. Wouldn’t you agree, Debbie?', zh: '嗯，我需要节奏感强的，比如说唱。你不同意吗，黛比？', b: 'Well, I need something that has a strong rhythm, like {rap}. Wouldn’t you agree, Debbie?' },
  d1: { who: 'deb', en: 'Hmm … I’m not that into {rap}.', zh: '嗯……我不怎么喜欢说唱。', b: 'Hmm … I’m not that into {rap}.' },
  h4: { who: 'han', en: 'Then what kind of music do you like?', zh: '那你喜欢什么样的音乐？' },
  d2: { who: 'deb', en: 'I prefer music that I can sing along to, so it’s {pop} for me.', zh: '我更喜欢能跟着唱的音乐，所以我选流行音乐。', b: 'I prefer music that I can sing along to, so it’s {pop} for me.' },
  q1: { who: 'clar', en: 'What kind of music do you like?', zh: '你喜欢什么样的音乐？' },
};
const FALLBACK = { h1: { dur: 9.62 }, t1: { dur: 6.04, key: 2.1 }, h2: { dur: 3.37 }, c1: { dur: 4.37, key: 1.1 }, h3: { dur: 2.0 }, j1: { dur: 6.0, key: 2.36 }, d1: { dur: 2.97, key: 1.46 }, h4: { dur: 2.57 }, d2: { dur: 4.59, key: 2.92 }, q1: { dur: 2.6 } };
// 课本 1c 的表格：最喜欢的音乐、评论里的空
const TABLE = [
  { k: 'tengfei', name: 'Teng Fei', fav: 'folk', note: 'likes traditional music that ', blank: 'tells a story' },
  { k: 'clarice', name: 'Clarice', fav: 'rock', note: 'likes music that she can dance to', blank: '' },
  { k: 'jack', name: 'Jack', fav: 'rap', note: 'needs music that has a strong ', blank: 'rhythm' },
  { k: 'debbie', name: 'Debbie', fav: 'pop', note: 'is not that into ', blank: 'rap', note2: 'prefers music that she can sing along to' },
];
const KINDS = ['classical', 'folk', 'pop', 'jazz', 'rock', 'rap'];
const SAID = ['folk', 'rock', 'rap', 'pop'];
// 1d：今天听到的几种 music that…（加上课本 1d 的例句），点哪一句，立体书里就响起哪种音乐
const CHOICES = [
  { t: 'tells a story', kind: 'folk', who: 'tengfei' },
  { t: 'I can dance to', kind: 'rock', who: 'clarice' },
  { t: 'has a strong rhythm', kind: 'rap', who: 'jack' },
  { t: 'I can sing along to', kind: 'pop', who: 'debbie' },
  { t: 'has beautiful lyrics', kind: 'lyrics', who: null },
];

const CSS = `
.tk-sub{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);width:min(1180px,84vw);text-align:center;z-index:4;pointer-events:none;transition:opacity .45s}
.tk-sub.off{opacity:0}
.tk-sub .who{font:italic 500 clamp(14px,1.1vw,19px)/1.4 Georgia,serif;color:rgba(255,224,180,.95);letter-spacing:.02em;margin-bottom:6px;text-shadow:0 1px 10px rgba(0,0,0,.85)}
.tk-sub .en{font:400 clamp(22px,2.05vw,36px)/1.45 Georgia,"Times New Roman",serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7),0 2px 18px rgba(0,0,0,.8);pointer-events:auto;cursor:pointer}
.tk-sub .en .m{display:inline-block;position:relative;color:transparent;text-shadow:none;transition:color .6s}
.tk-sub .en .m::after{content:"";position:absolute;left:4%;right:4%;bottom:.16em;height:3px;border-radius:2px;background:#ffd59a;box-shadow:0 0 10px rgba(255,200,120,.9);transition:opacity .6s}
.tk-sub .en .m.on{color:#ffcf86;text-shadow:0 1px 3px rgba(0,0,0,.7),0 2px 18px rgba(0,0,0,.8)}
.tk-sub .en .m.on::after{opacity:0}
.tk-sub .zh{font:500 clamp(14px,1.1vw,18px)/1.6 "PingFang SC",sans-serif;color:rgba(244,239,230,.9);margin-top:8px;text-shadow:0 1px 10px rgba(0,0,0,.9)}
.tk-sub:not(.zhon) .zh{display:none}
.tk-sub .fr{font:400 clamp(24px,2.3vw,40px)/1.5 Georgia,serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7),0 2px 18px rgba(0,0,0,.8)}
.tk-sub .fr u{text-decoration:none;display:inline-block;min-width:5em;border-bottom:3px solid rgba(255,213,154,.9);margin:0 .15em}
.tk-scrim{position:absolute;left:0;right:0;bottom:0;height:30vh;z-index:3;pointer-events:none;background:linear-gradient(to top,rgba(22,14,8,.94),rgba(22,14,8,.86) 45%,rgba(22,14,8,.45) 78%,rgba(22,14,8,0));transition:opacity .6s}
.tk-scrim.off{opacity:0}
.tk-ask{position:absolute;left:50%;top:5%;transform:translateX(-50%);z-index:4;text-align:center;pointer-events:none;width:max-content;max-width:86vw;animation:tk-in 1.1s ease-out both}
.tk-ask .q{font:600 clamp(28px,3vw,52px)/1.25 Georgia,serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6),0 2px 26px rgba(0,0,0,.85)}
.tk-ask .zh{font:500 clamp(14px,1.15vw,19px)/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.9);margin-top:8px;text-shadow:0 1px 10px rgba(0,0,0,.8)}
@keyframes tk-in{from{opacity:0;transform:translate(-50%,14px)}}
.tk-name{transform:translate(-50%,-100%);text-align:center;font:italic 600 clamp(22px,2vw,34px)/1.2 Georgia,serif;color:#fff1d6;text-shadow:0 1px 3px rgba(0,0,0,.9),0 2px 18px rgba(0,0,0,.95),0 0 30px rgba(0,0,0,.7);white-space:nowrap;animation:tk-fade 1s ease-out both;pointer-events:none}
.tk-name small{display:block;font:italic 400 clamp(15px,1.25vw,21px)/1.5 Georgia,serif;color:#fff8ee;text-align:center;margin-top:2px}
.tk-name.tk-end{font-size:clamp(17px,1.55vw,27px);white-space:normal;width:9em}
@keyframes tk-fade{from{opacity:0}}
.tk-ctl{position:absolute;right:24px;bottom:22px;z-index:6;display:flex;align-items:center;gap:2px;padding:5px;border-radius:30px;background:rgba(20,12,6,.5);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:opacity .6s}
.tk-ctl button{height:40px;min-width:40px;padding:0 13px;border-radius:20px;border:0;background:none;color:rgba(255,255,255,.88);font:500 14px "PingFang SC",sans-serif;cursor:pointer;white-space:nowrap}
.tk-ctl button:hover{background:rgba(255,255,255,.1)}
.tk-ctl button:disabled{opacity:.28;cursor:default;background:none}
.tk-ctl .nx{background:rgba(255,255,255,.14);color:#fff;font-weight:600;padding:0 18px}
.tk-ctl .nx.wait{background:#ffcf86;color:#1a1206;animation:tk-go 1.8s ease-in-out infinite}
@keyframes tk-go{50%{box-shadow:0 0 0 6px rgba(255,207,134,.18)}}
.tk-ctl b{display:inline-block;width:12px;text-align:center;margin-right:6px;font-weight:600}
.tk-chap{position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:6;display:flex;gap:1px;transition:opacity .6s;padding:3px;border-radius:20px;background:rgba(20,12,6,.35)}
.tk-chap button{border:0;background:none;color:rgba(244,239,230,.75);font:500 13px/1 "PingFang SC",Georgia,sans-serif;padding:9px 10px;cursor:pointer;border-radius:16px;white-space:nowrap}
.tk-chap button:hover{color:#fff}
.tk-chap button.on{color:#ffcf86;background:rgba(255,255,255,.1)}
.ew-root .ew-top{transition:opacity .6s}
.ew-root.tk-idle .ew-top,.ew-root.tk-idle .tk-ctl,.ew-root.tk-idle .tk-chap{opacity:0;pointer-events:none}
.ew-root.tk-idle{cursor:none}
.tk-note{position:absolute;left:24px;bottom:10px;z-index:4;max-width:calc(100vw - 440px);font:11px/1.45 "PingFang SC",sans-serif;color:rgba(255,255,255,.42);pointer-events:none}
`;

// 左页上我们自己排的那一块（盖住课本原来 1b–1d 的位置，排法跟课本一样）：位置都是页面的比例
const L = { x0: 0.105, x1: 0.885, top: 0.392, bot: 0.9 };
const B1 = { y: 0.405, rows: [0.437, 0.463], cols: [0.14, 0.385, 0.61] };
const C1 = { y: 0.518, top: 0.537, head: 0.581, rows: [0.581, 0.622, 0.666, 0.711, 0.757], cols: [0.131, 0.236, 0.403, 0.868] };
const D1 = { y: 0.8, a: 0.838, b: 0.866 };

export default {
  id: 'u7talk',
  fig: 'Section A 1a',
  title: 'Feel the Rhythm：课本上立起来的立体书',
  flow: 'explore',
  ask: 'What do you like about music?',
  need: '答案只在声音里，听懂了，立体书才动起来。',
  conclusion: { crops: [{ page: 70, rect: [40, 40, 480, 600] }], quote: 'I like music that I can dance to.', src: '课本 · Unit 7 Section A 1b–1d' },

  create() {
    const group = new THREE.Group();
    let W = null, style = null;
    const S = {};
    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        W = englishWorld(u, { crumb: '人教版 英语 九年级上册 · Unit 7 Feel the Rhythm', title: 'What do you like about music? · Section A 1a–1d', unit: '', director: false, exposure: 1.0, vignette: 0.3, grain: 0.012 });
        W.composer.removePass(W.bloomPass);          // 立体书不需要辉光：少一遍全屏的计算
        style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
        const { camera, scene, root } = W;
        const V3 = THREE.Vector3;
        camera.near = 0.02; camera.far = 30; camera.fov = 40; camera.updateProjectionMatrix();
        scene.add(camera);
        W.renderer.toneMapping = THREE.NoToneMapping;          // 画是画好的颜色，原样显示

        // ── 书页上的题（1b、1c、1d）：我们自己排，答案揭晓时写进去
        const PG = { ticks: new Set(), shown: false, filled: new Set(), hover: -1, live: '' };
        const rows = [];          // 能点的地方：{ id, x0, x1, y0, y1 }（页面比例）
        const paintLeft = (x, w, h) => {
          const X = (f) => f * w, Y = (f) => f * h;
          rows.length = 0;
          x.fillStyle = '#ffffff'; x.fillRect(X(L.x0) - 10, Y(L.top), X(L.x1 - L.x0) + 20, Y(L.bot - L.top));
          const badge = (t, cx, cy) => { x.fillStyle = '#8a4d3c'; x.beginPath(); x.ellipse(cx, cy, 30, 26, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'italic 700 34px Georgia'; x.textAlign = 'center'; x.fillText(t, cx, cy + 12); x.textAlign = 'left'; };
          const hand = '#b23a24';
          // 1b
          badge('1b', X(0.1), Y(B1.y) - 12); x.fillStyle = '#231a14'; x.font = '700 38px Georgia'; x.fillText('Listen to the interview. Tick the kinds of music that are mentioned.', X(0.131), Y(B1.y));
          KINDS.forEach((k, i) => {
            const cx = X(B1.cols[i % 3]), cy = Y(B1.rows[Math.floor(i / 3)]);
            x.strokeStyle = '#555'; x.lineWidth = 2.5; x.strokeRect(cx, cy - 30, 32, 32);
            x.fillStyle = '#231a14'; x.font = '40px Georgia'; x.fillText(k, cx + 50, cy);
            if (PG.ticks.has(k)) { x.strokeStyle = hand; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + 4, cy - 14); x.lineTo(cx + 15, cy + 2); x.lineTo(cx + 42, cy - 40); x.stroke(); }
            if (PG.shown && !SAID.includes(k)) { x.strokeStyle = 'rgba(80,70,60,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 46, cy - 12); x.lineTo(cx + 54 + x.measureText(k).width, cy - 12); x.stroke(); }
            rows.push({ id: 'k:' + k, x0: B1.cols[i % 3] - 0.01, x1: B1.cols[i % 3] + 0.2, y0: B1.rows[Math.floor(i / 3)] - 0.022, y1: B1.rows[Math.floor(i / 3)] + 0.006 });
          });
          // 1c：表格
          badge('1c', X(0.1), Y(C1.y) - 12); x.fillStyle = '#231a14'; x.font = '700 38px Georgia'; x.fillText('Listen again and complete the table.', X(0.131), Y(C1.y));
          const [c0, c1, c2, c3] = C1.cols.map(X);
          x.fillStyle = '#e8dcd6'; x.fillRect(c0, Y(C1.top), c3 - c0, Y(C1.head - C1.top));
          x.strokeStyle = '#6b6058'; x.lineWidth = 2; x.strokeRect(c0, Y(C1.top), c3 - c0, Y(C1.rows[4] - C1.top));
          for (const c of [c1, c2]) { x.beginPath(); x.moveTo(c, Y(C1.top)); x.lineTo(c, Y(C1.rows[4])); x.stroke(); }
          for (const r of C1.rows.slice(0, 4)) { x.beginPath(); x.moveTo(c0, Y(r)); x.lineTo(c3, Y(r)); x.stroke(); }
          x.fillStyle = '#231a14'; x.font = '700 34px Helvetica, Arial, sans-serif'; x.textAlign = 'center';
          x.fillText('Student', (c0 + c1) / 2, Y((C1.top + C1.head) / 2) + 12); x.fillText('Favourite', (c1 + c2) / 2, Y((C1.top + C1.head) / 2) - 6); x.fillText('music', (c1 + c2) / 2, Y((C1.top + C1.head) / 2) + 30); x.fillText('Comment', (c2 + c3) / 2, Y((C1.top + C1.head) / 2) + 12);
          x.textAlign = 'left';
          TABLE.forEach((r, i) => {
            const y0 = Y(C1.rows[i]), y1 = Y(C1.rows[i + 1]), ym = (y0 + y1) / 2, fill = PG.filled.has(r.k);
            x.fillStyle = '#231a14'; x.font = '34px Helvetica, Arial, sans-serif'; x.fillText(r.name, c0 + 16, ym + 12);
            x.strokeStyle = '#444'; x.lineWidth = 2; x.beginPath(); x.moveTo(c1 + 24, ym + 18); x.lineTo(c2 - 30, ym + 18); x.stroke();
            if (fill) { x.fillStyle = hand; x.font = 'italic 700 40px Georgia'; x.fillText(r.fav, c1 + 40, ym + 10); }
            const line = (txt, blank, yy) => {
              x.fillStyle = '#8a4d3c'; x.beginPath(); x.arc(c2 + 26, yy - 10, 7, 0, 7); x.fill();
              x.fillStyle = '#231a14'; x.font = '32px Helvetica, Arial, sans-serif'; x.fillText(txt, c2 + 44, yy);
              if (blank != null) { const bx = c2 + 44 + x.measureText(txt).width; x.strokeStyle = '#444'; x.beginPath(); x.moveTo(bx, yy + 6); x.lineTo(bx + 190, yy + 6); x.stroke(); if (fill && blank) { x.fillStyle = hand; x.font = 'italic 700 36px Georgia'; x.fillText(blank, bx + 6, yy - 2); } }
            };
            if (r.note2) { line(r.note, r.blank, ym - 6); line(r.note2, null, ym + 34); } else line(r.note, r.blank || null, ym + 12);
          });
          // 1d：对话的骨架；B 后面是今天听到的几种 music that…（点一句就响那种音乐）
          badge('1d', X(0.1), Y(D1.y) - 12); x.fillStyle = '#231a14'; x.font = '700 38px Georgia'; x.fillText('What kind of music do you like?', X(0.131), Y(D1.y));
          x.font = '36px Georgia'; x.fillText('A:  What kind of music do you like?', X(0.131), Y(D1.a));
          x.fillText('B:  I like music that …', X(0.131), Y(D1.b));
          let cx = X(0.131) + 40; let cy = Y(D1.b) + 58;
          x.font = 'italic 34px Georgia';
          CHOICES.forEach((c, i) => {
            const tw = x.measureText(c.t).width;
            if (cx + tw > X(L.x1)) { cx = X(0.131) + 40; cy += 52; }
            if (PG.hover === i || PG.live === c.kind) { x.fillStyle = 'rgba(255,196,90,.45)'; x.fillRect(cx - 8, cy - 36, tw + 16, 48); }
            x.fillStyle = '#5a3020'; x.fillText(c.t, cx, cy); x.strokeStyle = 'rgba(90,48,32,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, cy + 8); x.lineTo(cx + tw, cy + 8); x.stroke();
            rows.push({ id: 'c:' + i, x0: (cx - 8) / w, x1: (cx + tw + 8) / w, y0: (cy - 38) / h, y1: (cy + 12) / h });
            cx += tw + 56;
          });
        };
        const B = buildPopup(W, { left: PAGE_L, right: PAGE_R, paintLeft });
        const repaint = () => B.redrawLeft();
        const sfx = createSfx();
        const ac = sfx.ctx || new (window.AudioContext || window.webkitAudioContext)();
        // 录音片段（各 25 秒，见 public/english/u7a/CREDITS.md）；速度和第一拍是从片段里量出来的。江河水是散板，给它一个固定的钟（每分钟 100 下）
        const MUSIC = IMG + 'music/';
        const mus = u7music(ac, ac.destination, { rec: {
          rock: { url: assetUrl(MUSIC + 'rock.m4a'), bpm: 129.0, beat0: 0.081 },
          rap: { url: assetUrl(MUSIC + 'rap.m4a'), bpm: 80.0, beat0: 0.708 },
          pop: { url: assetUrl(MUSIC + 'pop.m4a'), bpm: 99.95, beat0: 0.557 },
          lyrics: { url: assetUrl(MUSIC + 'pop.m4a'), bpm: 99.95, beat0: 0.557 },
          folk: { url: assetUrl(MUSIC + 'folk.m4a'), bpm: 100, beat0: 0 },
          opera: { url: assetUrl(MUSIC + 'opera.m4a') },
          pingtan: { url: assetUrl(MUSIC + 'pingtan.m4a') },
        } });
        const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; root.append(e); return e; };

        // ── 时间：子弹时间时立体书停下（人的动作），颜色退回线稿
        const T = { k: 1, to: 1 };
        const DR = { v: 0, to: 0 };
        W.tick((dt) => { T.k += (T.to - T.k) * Math.min(1, dt * 6); DR.v += (DR.to - DR.v) * Math.min(1, dt * (DR.to > DR.v ? 6 : 2.4)); B.DRAIN.value = DR.v; });

        // ── 四个同学（从左到右：Clarice、Jack、Debbie、Teng Fei），站在第 62 页上、题的后面
        const P = {
          clarice: B.person('clarice', POP + 'clarice.webp', META.clarice, { x: -0.84, z: -0.31, h: 0.42, yaw: 0.1 }),
          jack: B.person('jack', POP + 'jack.webp', META.jack, { x: -0.6, z: -0.37, h: 0.46, yaw: 0.04 }),
          debbie: B.person('debbie', POP + 'debbie.webp', META.debbie, { x: -0.37, z: -0.36, h: 0.42, yaw: -0.03 }),
          tengfei: B.person('tengfei', POP + 'tengfei.webp', META.tengfei, { x: -0.13, z: -0.31, h: 0.46, yaw: -0.1 }),
        };
        const PK = Object.keys(P);
        const head = (k) => new V3(P[k].g.position.x, 0.3, P[k].g.position.z);
        // 动作：每个人一个“正在做什么”；跟着音乐的拍子换姿势
        const ACT = Object.fromEntries(PK.map((k) => [k, 'idle'])), bob = Object.fromEntries(PK.map((k) => [k, 0]));
        let noT = 0, tNow = 0; W.tick((dt, t) => { tNow = t; });
        const act = (k, a) => { ACT[k] = a; if (a === 'no') noT = tNow; const p = P[k]; if (a === 'idle' || a === 'beat') p.set(0); else if (a === 'no') p.set(1); else if (a === 'slump') p.set(3); };
        const calm = () => PK.forEach((k) => act(k, 'idle'));
        mus.onBeat((i) => {
          if (T.to < 0.5) return;
          const b = (k, f, amt = 0.012) => { P[k].set(f); bob[k] = amt; };
          if (ACT.clarice === 'dance') b('clarice', 1 + (i % 3), 0.02);
          if (ACT.clarice === 'bounce' && i % 2 === 0) b('clarice', i % 4 === 0 ? 1 : 3, 0.012);
          if (ACT.jack === 'nod') b('jack', i % 2 ? 2 : 1, 0.014);
          if (ACT.debbie === 'sing' && i % 2 === 0) b('debbie', i % 4 === 0 ? 2 : 3, 0.008);
          if (ACT.tengfei === 'sway' && i % 4 === 0) b('tengfei', i % 8 === 0 ? 1 : 3, 0.006);
          for (const k of PK) if (ACT[k] === 'beat') bob[k] = 0.008;
        });
        const BASE = Object.fromEntries(PK.map((k) => [k, P[k].g.position.clone()]));
        W.tick((dt, t) => {
          for (const k of PK) {
            bob[k] *= Math.exp(-dt * 9 * T.k);
            const p = P[k];
            p.g.position.y = BASE[k].y + bob[k] * 1.6;
            p.g.position.x = BASE[k].x + (ACT[k] === 'no' ? Math.sin(t * 15) * 0.01 * Math.max(0, 1 - (t - noT) / 1.6) * T.k : 0);
            p.pivot.rotation.z = (ACT[k] === 'sway' || ACT[k] === 'sing' ? Math.sin(t * 1.4 + k.length) * 0.035 : 0) * T.k;
          }
        });

        // ── 话筒：画出来的手拿着话筒，从书的右边伸进来，指着正在说话的人；1d 转过来对着全班
        const handsT = new THREE.TextureLoader().load(assetUrl(POP + 'hands.webp')); handsT.colorSpace = THREE.SRGBColorSpace;
        const handCard = (fi, h) => {
          const m = META.hands, f = m.frames[fi], t = handsT.clone(); t.repeat.set(f.w / m.W, 1); t.offset.set(f.x / m.W, 0); t.needsUpdate = true;
          const s = h / m.H; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(f.w * s, m.H * s), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide }));
          return mesh;
        };
        const mic = handCard(0, 0.32); const micG = new THREE.Group(); micG.add(mic); B.root.add(micG);
        const you = handCard(1, 0.16); you.material.depthTest = false; you.renderOrder = 10; camera.add(you); you.material.transparent = true;
        const MIC = { aim: new V3(0.4, 0.4, -0.3), cur: new V3(0.4, 0.4, -0.3), you: 0, youTo: 0, hide: 0, hideTo: 0 };
        W.tick((dt, t) => {
          MIC.cur.lerp(MIC.aim, Math.min(1, dt * 2.2)); MIC.you += (MIC.youTo - MIC.you) * Math.min(1, dt * 2.4); MIC.hide += (MIC.hideTo - MIC.hide) * Math.min(1, dt * 2.4);
          const off = Math.max(MIC.you, MIC.hide);
          micG.position.set(0.2 + off * 0.8, 0.17 + Math.sin(t * 0.9) * 0.004 * T.k, 0.08);
          micG.lookAt(MIC.cur.x, micG.position.y, MIC.cur.z + 1.2); micG.rotateY(-0.35); micG.visible = off < 0.6;          // 1a 和结尾不拿话筒
          const ar = camera.aspect, yk = MIC.you;
          you.position.set((0.2 - yk * 0.12) * ar * 0.6, -0.3 + yk * 0.2, -0.5); you.rotation.z = 0.1 - yk * 0.1; you.material.opacity = Math.min(1, yk * 1.6); you.visible = yk > 0.01;
        });
        const aimAt = (k) => { if (k) MIC.aim.copy(head(k)); else MIC.aim.set(-0.5, 0.3, -0.3); };

        // ── 1a：课本上的三张图（A 评弹、B 京剧、C 陕北民歌）先盖着纸翻盖；音乐响，说出是哪种，翻盖掀开，画出来的演员从那张图上站起来
        const SLOTK = [{ kind: 'pingtan', name: 'Suzhou <i>pingtan</i>', f: 1, h: 0.24 }, { kind: 'opera', name: 'Beijing opera', f: 2, h: 0.33 }, { kind: 'xintianyou', name: 'Northern Shaanxi folk music', f: 0, h: 0.3 }];
        SLOTK.forEach((d, i) => B.placePerformer(i, POP + 'perf.webp', META.perf, d.f, d.h));
        const slotTags = [];
        const slotAt = (i) => { const F = B.flaps[i]; return new V3(F.xc, F.y + SLOTK[i].h + 0.05, F.zc); };

        // ── 镜头：看整本书；看某个人；低头看书页上的题；看 1a 的三张图
        const CAM = { pos: new V3(), tgt: new V3(), fov: 40, from: null, t0: 0, dur: 1, orbit: 0, orbitV: 0 };
        const cur = { pos: new V3(-0.48, 0.92, 1.42), tgt: new V3(-0.48, 0.2, -0.16), fov: 42 };
        CAM.pos.copy(cur.pos); CAM.tgt.copy(cur.tgt);
        const shoot = (pos, tgt, fov = 40, dur = 2.0) => { CAM.from = { pos: cur.pos.clone(), tgt: cur.tgt.clone(), fov: cur.fov }; CAM.pos.copy(pos); CAM.tgt.copy(tgt); CAM.fov = fov; CAM.t0 = performance.now(); CAM.dur = dur * 1000; };
        const WIDE = (dur) => shoot(new V3(-0.48, 0.92, 1.42), new V3(-0.48, 0.2, -0.16), 42, dur);          // 第 62 页在正中，人和题都在画面里
        const ON = (k, dur = 1.6, fov = 43) => { const h = head(k); shoot(new V3(-0.48 + (h.x + 0.48) * 0.25, 1.1, 1.3), new V3(-0.48 + (h.x + 0.48) * 0.4, 0.17, h.z + 0.3), fov, dur); aimAt(k); };          // 人在上半，题在中间（揭晓时答案写进去看得见），字幕带在最下面
        const PAGE = (dur = 1.8) => shoot(new V3(-0.5, 1.22, 0.95), new V3(-0.5, 0.0, 0.1), 40, dur);
        const SLOT = (i, dur = 1.8) => { const F = B.flaps[i]; shoot(new V3(F.xc * 0.7 - 0.15, 0.7, F.zc + 0.95), new V3(F.xc, 0.14, F.zc), 40, dur); };
        W.tick((dt, t) => {
          if (CAM.from) { const k = Math.min(1, (performance.now() - CAM.t0) / CAM.dur), e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; cur.pos.lerpVectors(CAM.from.pos, CAM.pos, e); cur.tgt.lerpVectors(CAM.from.tgt, CAM.tgt, e); cur.fov = CAM.from.fov + (CAM.fov - CAM.from.fov) * e; if (k >= 1) CAM.from = null; }
          else { cur.pos.copy(CAM.pos); cur.tgt.copy(CAM.tgt); cur.fov = CAM.fov; }
          CAM.orbitV += ((T.to < 0.5 ? 1 : 0) - CAM.orbitV) * Math.min(1, dt * 1.5);
          CAM.orbit += dt * CAM.orbitV * 0.035; if (T.to > 0.5) CAM.orbit *= Math.exp(-dt * 1.6);
          const off = cur.pos.clone().sub(cur.tgt), a = CAM.orbit;
          const p = new V3(off.x * Math.cos(a) - off.z * Math.sin(a), off.y, off.x * Math.sin(a) + off.z * Math.cos(a)).add(cur.tgt);
          p.x += Math.sin(t * 0.21) * 0.01 * T.k + W.pointer.x * 0.03; p.y += Math.sin(t * 0.33) * 0.006 * T.k - W.pointer.y * 0.015;
          camera.position.copy(p); camera.lookAt(cur.tgt);
          const fv = cur.fov * Math.max(1, 1.6 / camera.aspect) ** 0.85;          // 窄一点的屏幕（4:3）视野放宽，书不被裁掉
          if (Math.abs(camera.fov - fv) > 0.01) { camera.fov = fv; camera.updateProjectionMatrix(); }
        });

        // ── 点书页上的题：1b 打勾（老师替全班勾）；1d 点一句就响那种音乐
        const ray = new THREE.Raycaster();
        const pageHit = (e) => { const r = W.canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const hit = ray.intersectObject(B.pageL)[0]; if (!hit) return null; const u = hit.uv.x, v = 1 - hit.uv.y; return rows.find((q) => u >= q.x0 && u <= q.x1 && v >= q.y0 && v <= q.y1) || null; };
        const onMove = (e) => { const q = pageHit(e); const live = q && ((q.id.startsWith('k:') && CH[ci].k === '1b') || (q.id.startsWith('c:') && CH[ci].k === '1d')); W.canvas.style.cursor = live ? 'pointer' : ''; const hv = live && q.id.startsWith('c:') ? +q.id.slice(2) : -1; if (hv !== PG.hover) { PG.hover = hv; repaint(); } };
        const onClick = (e) => { const q = pageHit(e); if (!q) return; if (q.id.startsWith('k:') && CH[ci].k === '1b') { const k = q.id.slice(2); if (PG.ticks.has(k)) PG.ticks.delete(k); else PG.ticks.add(k); sfx.tick(); repaint(); } else if (q.id.startsWith('c:') && CH[ci].k === '1d') playChoice(+q.id.slice(2)); };
        W.canvas.addEventListener('pointermove', onMove); W.canvas.addEventListener('click', onClick);

        // ── 名字：揭晓以后在人头上方浮一下（英文原词）
        let tags = [];
        const clearTags = () => { tags.forEach((t) => W.untag(t)); tags = []; };
        const nameTag = (html, at, cls = 'tk-name') => { const t = W.tag(html, at, { cls }); tags.push(t); return t; };

        // ── 字幕
        const scrim = el('tk-scrim off');
        const sub = el('tk-sub off', '<div class="who"></div><div class="en"></div><div class="zh"></div>');
        const [subWho, subEn, subZh] = ['.who', '.en', '.zh'].map((q) => sub.querySelector(q));
        let SUBL = 0; const SUBS = ['英文', '英文+中文', '不显示'];
        const subLevel = () => { sub.classList.toggle('zhon', SUBL === 1); sub.style.visibility = SUBL === 2 ? 'hidden' : ''; };
        const fmt = (s) => s.replace(/\{([^}]+)\}/g, '<span class="m">$1</span>');
        const showLine = (id, variant = 'en') => { const Ln = LINES[id]; sub.classList.remove('off'); scrim.classList.remove('off'); subWho.textContent = WHO[Ln.who]; subEn.innerHTML = fmt(variant === 'b' ? (Ln.b || Ln.en) : Ln.en); subEn.dataset.id = id; subZh.textContent = Ln.zh; subLevel(); };
        const showFrame = (html, zh = '') => { sub.classList.remove('off'); scrim.classList.remove('off'); subWho.textContent = ''; subEn.innerHTML = `<div class="fr">${html}</div>`; subEn.dataset.id = ''; subZh.textContent = zh; subLevel(); };
        const unmask = () => subEn.querySelectorAll('.m').forEach((m) => m.classList.add('on'));
        const hideSub = () => { sub.classList.add('off'); scrim.classList.add('off'); };
        subEn.addEventListener('click', () => { const id = subEn.dataset.id; if (id && LINES[id]) replay(); });
        let askEl = null;
        const ask = (q, zh = '') => { askEl?.remove(); askEl = el('tk-ask', `<div class="q">${q}</div>${zh && SUBL === 1 ? `<div class="zh">${zh}</div>` : ''}`); };
        const clearAsk = () => { askEl?.remove(); askEl = null; };

        // ── 对话的声音：一句一个文件；cues.json 给出时长和关键词从第几秒开始
        let CUES = FALLBACK; fetch(assetUrl(`${AUD}cues.json`)).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) CUES = j; }).catch(() => {});
        const AUDS = {}; for (const id of Object.keys(LINES)) { const a = new Audio(assetUrl(`${AUD}${id}.m4a`)); a.preload = 'auto'; a.onerror = () => { a._bad = true; }; AUDS[id] = a; }
        const V = { id: null, a: null, ft: 0, fplay: false, onKey: null, onEnd: null, keyDone: false };
        const vt = () => (V.a && !V.a._bad ? V.a.currentTime : V.ft);
        const vPlaying = () => (V.a && !V.a._bad ? !V.a.paused && !V.a.ended : V.fplay);
        const stopVoice = () => { if (V.a) V.a.pause(); V.fplay = false; V.id = null; V.onEnd = null; V.onKey = null; };
        const say = (id, { onKey, onEnd } = {}) => {
          stopVoice();
          Object.assign(V, { id, a: AUDS[id], ft: 0, fplay: true, onKey, onEnd, keyDone: false });
          if (!V.a._bad) { V.a.currentTime = 0; V.a.play().catch(() => { V.a._bad = true; }); }
          mus.duck(true);
        };
        const pauseVoice = () => { if (V.a && !V.a._bad) V.a.pause(); V.fplay = false; };
        const resumeVoice = () => { if (!V.id) return; if (V.a && !V.a._bad) V.a.play().catch(() => {}); else V.fplay = true; };
        W.tick((dt) => {
          if (!V.id) return;
          if (V.fplay && V.a?._bad) V.ft += dt;
          const c = CUES[V.id] || FALLBACK[V.id], t = vt();
          if (!V.keyDone && c.key != null && t >= c.key) { V.keyDone = true; V.onKey?.(); }
          const ended = V.a && !V.a._bad ? V.a.ended || (V.a.duration && t >= V.a.duration - 0.02) : t >= c.dur;
          if (ended) { const f = V.onEnd; V.id = null; V.fplay = false; mus.duck(false); f?.(); }
        });

        // ── 放映：章节 → 镜头（shot）；line 的镜头说完自己接下一个，wait 的镜头等老师
        let ci = 0, si = 0, SID = 0, waiting = false;
        const stale = (my) => () => my !== SID;
        const gotoShot = (i, { seq = false } = {}) => {
          const ch = CH[ci]; si = i; const sh = ch.shots[i]; const my = ++SID; waiting = false;
          clearAsk();
          sh.run?.(stale(my), seq);
          if (sh.line) {
            showLine(sh.line, sh.variant);
            say(sh.line, {
              onKey: sh.freeze ? () => { if (my === SID) freeze(true); } : null,
              onEnd: () => { if (my !== SID) return; if (sh.wait || sh.freeze) { waiting = true; updCtl(); } else if (si < ch.shots.length - 1) setTimeout(() => { if (my === SID) gotoShot(si + 1, { seq: true }); }, sh.gap ?? 450); else { waiting = true; updCtl(); } },
            });
          } else { stopVoice(); waiting = !!sh.wait; }
          updCtl();
        };
        const enterChapter = (i, at = 0) => {
          CH[ci]?.leave?.(); stopVoice(); clearAsk(); freeze(false, true);
          ci = i; chap.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === ci));
          CH[ci].enter?.();
          gotoShot(at === 'last' ? CH[ci].shots.length - 1 : at);
        };
        const next = () => { const ch = CH[ci]; if (si < ch.shots.length - 1) gotoShot(si + 1, { seq: true }); else if (ci < CH.length - 1) enterChapter(ci + 1); };
        const prev = () => {
          const sh = CH[ci].shots[si];
          if (sh.line && V.id && vt() > 1.2) { replay(); return; }          // 正说到一半：这一句从头再说
          if (si > 0) gotoShot(si - 1); else if (ci > 0) enterChapter(ci - 1, 'last');
        };
        const replay = () => { const sh = CH[ci].shots[si]; const id = sh.line || subEn.dataset.id; if (!id) return; freeze(false, true); if (sh.line) gotoShot(si); else say(id); };
        const toggle = () => { if (V.id) { if (vPlaying()) pauseVoice(); else resumeVoice(); updCtl(); } else next(); };

        // ── 子弹时间：立体书停住，颜色退回线稿
        function freeze(on, instant = false) {
          T.to = on ? 0 : 1; DR.to = on ? 1 : 0; if (instant) { DR.v = DR.to; T.k = T.to; }
          if (on) sfx.swell?.(0.6);
        }
        // ── 揭晓：颜色和那种音乐一起回来，那个人换上相应的姿势
        const reveal = (k, kind, a, { tag, why } = {}) => {
          freeze(false); unmask();
          if (kind) mus.play(kind); else mus.stop(0.3);
          act(k, a); clearTags();
          if (tag) nameTag(`${tag}${why ? `<small>${why}</small>` : ''}`, () => new V3(P[k].g.position.x, 0.58, P[k].g.position.z));
        };

        // 1a 的翻盖
        const slotSound = (i) => { mus.play(SLOTK[i].kind, { vol: 0.55 }); };
        const slotOpen = (i) => { const F = B.flaps[i]; F.to = 1; B.rise([F.fold], 0); F.fold.delay = 0.45; mus.play(SLOTK[i].kind, { vol: 0.55 }); sfx.whoosh?.(0.8, 0.1); slotTags[i] && W.untag(slotTags[i]); slotTags[i] = W.tag(`<div class="tk-name">${SLOTK[i].name}</div>`, () => slotAt(i)); };
        const slotsReset = (n = 0) => B.flaps.forEach((F, i) => { const o = i < n; F.to = o ? 1 : 0; if (o) { F.fold.to = 1; } else { F.fold.to = 0; F.fold.k = 0; } if (!o && slotTags[i]) { W.untag(slotTags[i]); slotTags[i] = null; } });

        // 立体书立起来：墙先立，人后立（1a 时人还平躺在书页上）
        const peopleUp = (on, stagger = 0.15) => { const list = PK.map((k) => P[k].fold); if (on) B.rise(list, stagger); else B.flat(list); };
        let opened = false;
        const corridor = (on) => { if (on) { if (B.walls[0].k < 0.5 && B.walls[0].to < 0.5) B.rise(B.walls, 0.2); else B.walls.forEach((c) => { c.to = 1; }); } else B.snap(B.walls, 0); };          // 1a 只有书页；从 1b 起，走廊从第 62 页上立起来
        const openBook = () => { if (opened) return; opened = true; B.snap(PK.map((k) => P[k].fold), 0); };

        const base = (open = 0) => { clearTags(); calm(); MIC.youTo = 0; MIC.hideTo = 0; };
        const CH = [
          {
            k: '1a', name: '1a 课本上的三张图', enter: () => { openBook(); corridor(false); peopleUp(false); hideSub(); slotsReset(0); },
            leave: () => { slotsReset(0); mus.stop(0.4); },
            shots: [
              { run: () => { base(0); slotsReset(0); MIC.hideTo = 1; shoot(new V3(-0.5, 0.95, 0.75), new V3(-0.5, 0.0, -0.22), 40, 2.4); hideSub(); mus.stop(0.3); } },
              ...[0, 1, 2].flatMap((i) => [
                { wait: true, run: () => { base(0); slotsReset(i); MIC.hideTo = 1; SLOT(i); hideSub(); slotSound(i); } },
                { wait: true, run: (st, seq) => { base(0); slotsReset(i); MIC.hideTo = 1; SLOT(i, seq ? 0.6 : 1.8); slotOpen(i); } },
              ]),
              { wait: true, run: () => { base(0); slotsReset(3); MIC.hideTo = 1; mus.stop(1.2); shoot(new V3(-0.5, 0.72, 0.62), new V3(-0.5, 0.08, -0.3), 40, 2); ask('What other kinds of music do you know?', '你还知道哪些种类的音乐？'); } },
            ],
          },
          {
            k: '1b', name: '1b 第一遍', enter: () => { openBook(); corridor(true); peopleUp(true); mus.stop(0.3); PG.ticks.clear(); PG.shown = false; repaint(); },
            shots: [
              { line: 'h1', variant: 'b', run: () => { base(0); WIDE(); aimAt(null); } },
              { line: 't1', variant: 'b', run: () => { ON('tengfei'); } },
              { line: 'h2', variant: 'b', run: () => { aimAt('clarice'); } },
              { line: 'c1', variant: 'b', run: () => { ON('clarice'); } },
              { line: 'h3', variant: 'b', run: () => { aimAt('jack'); } },
              { line: 'j1', variant: 'b', run: () => { ON('jack'); } },
              { line: 'd1', variant: 'b', run: () => { ON('debbie'); } },
              { line: 'h4', variant: 'b', run: () => { aimAt('debbie'); } },
              { line: 'd2', variant: 'b', run: () => { ON('debbie'); } },
              { wait: true, run: () => { hideSub(); PAGE(); PG.shown = false; repaint(); } },
              { wait: true, run: () => { hideSub(); PAGE(); SAID.forEach((k) => PG.ticks.add(k)); KINDS.filter((k) => !SAID.includes(k)).forEach((k) => PG.ticks.delete(k)); PG.shown = true; repaint(); sfx.chime?.(); } },
            ],
          },
          {
            k: '1c', name: '1c 再听一遍', enter: () => { openBook(); corridor(true); peopleUp(true, 0); mus.stop(0.3); PG.filled.clear(); repaint(); },
            leave: () => { mus.stop(0.5); },
            shots: [
              { line: 'h1', run: () => { base(0); WIDE(); aimAt(null); mus.stop(0.4); } },
              { line: 't1', freeze: true, run: () => { base(0); ON('tengfei'); mus.stop(0.4); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('t1'); ON('tengfei', 0.1); } reveal('tengfei', 'folk', 'sway', { tag: 'folk music', why: 'music that tells a story' }); PG.filled.add('tengfei'); repaint(); } },
              { line: 'h2', run: () => { aimAt('clarice'); mus.stop(1.6); act('tengfei', 'idle'); clearTags(); } },
              { line: 'c1', freeze: true, run: () => { clearTags(); ON('clarice'); mus.stop(0.4); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('c1'); ON('clarice', 0.1); } reveal('clarice', 'rock', 'dance', { tag: 'rock', why: 'music that I can dance to' }); act('jack', 'beat'); PG.filled.add('clarice'); repaint(); } },
              { line: 'h3', run: () => { aimAt('jack'); mus.stop(1.4); calm(); clearTags(); } },
              { line: 'j1', freeze: true, run: () => { clearTags(); ON('jack'); mus.stop(0.4); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('j1'); ON('jack', 0.1); } reveal('jack', 'rap', 'nod', { tag: 'rap', why: 'music that has a strong rhythm' }); act('clarice', 'beat'); act('tengfei', 'beat'); PG.filled.add('jack'); repaint(); } },
              { line: 'd1', freeze: true, run: (st, seq) => { clearTags(); ON('debbie'); if (!seq) { mus.play('rap'); act('jack', 'nod'); } } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('d1'); ON('debbie', 0.1); } reveal('debbie', null, 'no', { tag: 'not that into rap' }); mus.cut(); sfx.crackle?.(0.4); act('jack', 'slump'); act('clarice', 'idle'); act('tengfei', 'idle'); } },
              { line: 'h4', run: () => { aimAt('debbie'); act('jack', 'idle'); act('debbie', 'idle'); clearTags(); } },
              { line: 'd2', freeze: true, run: () => { clearTags(); ON('debbie'); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('d2'); ON('debbie', 0.1); } reveal('debbie', 'pop', 'sing', { tag: 'pop', why: 'music that I can sing along to' }); act('clarice', 'bounce'); act('tengfei', 'sway'); act('jack', 'beat'); PG.filled.add('debbie'); repaint(); } },
              { wait: true, run: () => { hideSub(); clearTags(); PAGE(); aimAt(null); mus.stop(1.5); calm(); TABLE.forEach((r) => PG.filled.add(r.k)); repaint(); } },
            ],
          },
          {
            k: '1d', name: '1d 话筒给你', enter: () => { openBook(); corridor(true); peopleUp(true, 0); mus.stop(0.4); PG.live = ''; repaint(); },
            leave: () => { MIC.youTo = 0; mus.stop(0.4); PG.live = ''; repaint(); },
            shots: [
              { line: 'q1', wait: true, run: () => { base(0); ON('clarice', 1.6); setTimeout(() => { MIC.youTo = 1; }, 900); } },
              { wait: true, run: () => { base(0); MIC.youTo = 1; WIDE(1.6); showFrame('I like music that <u>&nbsp;</u> . How about you?', '我喜欢……的音乐。你呢？'); } },
              { wait: true, run: () => { base(0); MIC.youTo = 1; showFrame('Oh, I agree! &nbsp;/&nbsp; Well, I prefer …', '哦，我同意！／嗯，我更喜欢……'); } },
              { wait: true, run: () => { base(0); MIC.youTo = 0.35; hideSub(); shoot(new V3(-0.48, 1.05, 1.2), new V3(-0.48, 0.0, 0.42), 40, 1.8); } },
            ],
          },
          {
            k: 'why', name: 'Why do we need music?', enter: () => { openBook(); corridor(true); peopleUp(true, 0); mus.stop(0.6); },
            leave: () => { clearTags(); },
            shots: [
              { wait: true, run: () => { base(0); hideSub(); MIC.hideTo = 1; shoot(new V3(-0.48, 0.62, 0.95), new V3(-0.48, 0.24, -0.3), 44, 2.4); ask('What do you like about music?', '你喜欢音乐的什么？');
                setTimeout(() => { [['clarice', 'I can dance to'], ['jack', 'has a strong rhythm'], ['debbie', 'I can sing along to'], ['tengfei', 'tells a story']].forEach(([k, w], i) => nameTag(`<small style="font-size:.62em;letter-spacing:.1em;text-transform:uppercase;opacity:.85">music that</small>${w}`, () => new V3(P[k].g.position.x, 0.55, P[k].g.position.z), 'tk-name tk-end')); }, 1300); } },          // 每人头上一行，一排排开
              { wait: true, run: () => { base(0); hideSub(); MIC.hideTo = 1; WIDE(2.4); ask('Why do we need music?', '我们为什么需要音乐？'); } },
            ],
          },
        ];

        // 1d：点书页上的一句，立体书里就响起那种音乐，相应的人动起来
        const playChoice = (i) => {
          const c = CHOICES[i]; calm(); clearTags(); PG.live = c.kind; repaint();
          mus.play(c.kind);
          if (c.who) { act(c.who, { folk: 'sway', rock: 'dance', rap: 'nod', pop: 'sing' }[c.kind]); nameTag(`<small>music that</small>${c.t}`, () => new V3(P[c.who].g.position.x, 0.58, P[c.who].g.position.z)); }
          else PK.forEach((k) => act(k, 'sway'));
          PK.filter((k) => k !== c.who && c.kind !== 'lyrics').forEach((k) => act(k, 'beat'));
          sfx.tick();
        };

        // ── 控制：章节（上面一排）+ ◀ 声音 下一步 ▶ 字幕（右下）；鼠标不动几秒就隐去
        const chap = el('tk-chap', CH.map((c, i) => `<button data-i="${i}">${c.name}</button>`).join(''));
        chap.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) enterChapter(+b.dataset.i); });
        const ctl = el('tk-ctl', '<button class="pv" title="上一步 / 这一句再听一遍（←）">◀</button><button class="vo" title="暂停 / 接着说（空格）"></button><button class="nx" title="下一步（→ / 空格）">下一步 ▶</button><button class="sb" title="字幕：英文 / 英文+中文 / 不显示"></button>');
        const [bPrev, bVoice, bNext, bSub] = ['.pv', '.vo', '.nx', '.sb'].map((q) => ctl.querySelector(q));
        let dead = false;
        function updCtl() {
          const ch = CH[ci]; bPrev.disabled = ci === 0 && si === 0; bNext.disabled = ci === CH.length - 1 && si === ch.shots.length - 1;
          bVoice.hidden = !V.id; bVoice.innerHTML = vPlaying() ? '<b>❚❚</b>暂停' : '<b>▶</b>接着说';
          bNext.classList.toggle('wait', waiting);
          bNext.textContent = waiting && ch.shots[si].freeze ? '揭晓 ▶' : waiting ? '接着来 ▶' : '下一步 ▶';
          bSub.textContent = `字幕：${SUBS[SUBL]}`;
        }
        const ui = setInterval(() => { if (!dead) updCtl(); }, 400);
        bPrev.onclick = prev; bNext.onclick = next; bVoice.onclick = () => toggle();
        bSub.onclick = () => { SUBL = (SUBL + 1) % 3; subLevel(); updCtl(); };
        const onKey = (e) => {
          if (e.target?.closest?.('input,textarea,[contenteditable]')) return;
          if (['ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
          else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
          else if (e.key === ' ') { e.preventDefault(); toggle(); }
        };
        addEventListener('keydown', onKey);
        let idleT = 0;
        const wake = (e) => { root.classList.remove('tk-idle'); clearTimeout(idleT); if (e?.target?.closest?.('.tk-ctl,.tk-chap,.ew-top')) return; idleT = setTimeout(() => root.classList.add('tk-idle'), 2600); };
        addEventListener('pointermove', wake);
        const wakeAudio = () => { sfx.resume(); if (ac.state === 'suspended') ac.resume(); }; addEventListener('pointerdown', wakeAudio, true); addEventListener('keydown', wakeAudio, true);
        el('tk-note', '音乐：Kevin MacLeod《Cool Rock》《Chillin Hard》（CC BY 3.0）· Mseq《Harmony》，人声 Madam Snowflake（CC BY 3.0）· 《江河水》张培建演奏，David290 录音（CC BY-SA 4.0）· 梅兰芳《霸王别姬》1931 百代、魏钰卿《珍珠塔》1929 开明（公有领域）· 陕北民歌为合成占位 · 均为节选 · 对话：Kokoro 合成 · 立体书的画：AI 生成');

        S.dispose = () => { dead = true; clearInterval(ui); stopVoice(); mus.dispose(); sfx.dispose?.(); removeEventListener('keydown', onKey); removeEventListener('pointermove', wake); removeEventListener('pointerdown', wakeAudio, true); removeEventListener('keydown', wakeAudio, true); clearTimeout(idleT); };
        S.state = () => ({ ci, si, ch: CH[ci].k, waiting, voice: V.id, t: +vt().toFixed(2), frozen: T.to < 0.5, music: mus.kind });
        S.go = (c, s = 0) => enterChapter(c, s);
        S.B = B; S.P = P; S.PG = PG; S.freeze = freeze; S.mus = mus; S.MIC = MIC; S.repaint = repaint;
        enterChapter(0);
        wake();
      },
      dispose() { S.dispose?.(); W?.dispose(); style?.remove(); },
      update() {},
      debug: {
        get S() { return S; }, get at() { return S.state?.(); }, go: (c, s) => S.go?.(c, s),
        qa: [
          { name: '1a 翻盖盖着', run: () => S.go(0, 1), wait: 3 },
          { name: '1a 翻盖掀开', run: () => S.go(0, 2), wait: 3 },
          { name: '1b 第一遍', run: () => S.go(1, 0), wait: 3 },
          { name: '1b 打勾', run: () => S.go(1, 10), wait: 3 },
          { name: '1c 子弹时间', run: () => { S.go(2, 4); setTimeout(() => S.freeze(true), 200); }, wait: 3 },
          { name: '1c 揭晓', run: () => S.go(2, 5), wait: 3 },
          { name: '1c 摆手说不', run: () => S.go(2, 10), wait: 3 },
          { name: '1d 话筒给你', run: () => S.go(3, 1), wait: 3 },
          { name: '大问题', run: () => S.go(4, 0), wait: 3 },
        ],
      },
    };
  },
};
