// 英语 九年级上册 Unit 7 Feel the Rhythm · Section B 1a–1e 阅读 Chopin: A Great Inspiration（课本第 66–67 页，PDF 第 74–75 页）。
// 单元大问题 Why do we need music?，这一节的问题 What is the power of music?，对应单元目标 4（音乐的力量、伟大音乐家的影响）和目标 2（定语从句）。
// 一卷肖邦的手稿在黑暗里展开（纸是他《英雄》波兰舞曲 Op. 53 的亲笔手稿）：卷轴的长度就是他的一生，1810 在开头，1849 在后面；
// 纸上立起纸做的村子、维也纳、巴黎，人是 19 世纪铜版画上色风格的纸人（今天的人用现代淡彩）。开场先是课本第 66 页，推近后化开成这卷乐谱。读到哪一年，金光就沿着谱线走到哪。
//   读前：先听（夜曲 Op. 9 No. 2），卷轴展开，再问 1a；1b 快速读全文填人物档案，点空格出答案，课文里出处跟着亮。
//   第 1–7 段：整段课文排成字幕，朗读到哪句，画面就是那句。三处先停住等学生（课本 1d 判断题考的地方）：
//     only around 30 concerts（画面先不点灯）、1829 年他几岁（要拿 1810 去算：19 岁，不是孩子）、葬礼来了多少人（thousands）。
//   大意（1c）：七段排开，按课本的方法看段首段尾句、或者抓关键词，大意先盖着，点开；判断（1d）：五句各回到它说的那一幕；
//   讨论（1e）：课本两问；复述：整卷总览，点一处回到那一幕，朗读静音、只留关键词。
// 音乐都是公版录音（public/english/chopin/CREDITS.md）：开头和第 7 段是夜曲，第 5–6 段是《英雄》波兰舞曲（波兰舞曲本身就是波兰的民间舞），
//   第 7 段葬礼是《葬礼进行曲》（他的葬礼上奏过）。朗读只在本机（public/audio/yingyu-9s/u7/local，已 gitignore）。
// 事实：舒曼 1831 年评论肖邦的 Op. 2 变奏曲，写下“先生们，脱帽致敬，一位天才！”；1826 年他 16 岁进华沙音乐学院；
//   1829 年去维也纳（19 岁），1831 年秋到巴黎；葬礼 1849 年 10 月在巴黎玛德莲教堂。那时的巴黎还没有埃菲尔铁塔（1889）。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildScoreScroll, sOfYear, PW, LIFE_END, TOTAL } from './kit/scoreScroll.js';
import { village, school, vienna, parisRow, notreDame, pantheon, madeleine, popup, figure } from './kit/paperTown.js';
import { readingFilm, FILM_CSS, plainOf } from './kit/readingFilm.js';
import { createSfx } from './kit/sfx.js';
import { assetUrl } from './kit/assetUrl.js';

const MUS = '/english/chopin/';
const AUD = '/audio/yingyu-9s/u7/local/';
const FIG = { gentA: { w: 152, h: 500 }, gentB: { w: 160, h: 500 }, gentC: { w: 152, h: 500 }, gentD: { w: 164, h: 500 }, gentA2: { w: 180, h: 514 }, gentB2: { w: 180, h: 514 }, gentC2: { w: 184, h: 514 }, gentD2: { w: 188, h: 514 }, schumann: { w: 540, h: 448 }, pianist: { w: 660, h: 440 }, lesson: { w: 700, h: 524 }, lady: { w: 380, h: 544 }, lady2: { w: 316, h: 448 }, fiddler: { w: 300, h: 444 }, piper: { w: 248, h: 460 }, dancers: { w: 516, h: 460 }, walkers: { w: 572, h: 452 }, student: { w: 340, h: 468 }, concert: { w: 684, h: 496 }, students: { w: 788, h: 432 }, listeners: { w: 712, h: 476 }, tv: { w: 792, h: 452 } };          // 人物图的像素宽高（public/english/chopin/fig）

// 课文（我们自己排的字）：[ ] 里是关键词
const TEXT = {
  p1: [['When the great composer [Robert Schumann] first heard a work which was written by [young Chopin], he said, “[Hats off, gentlemen! A genius!]”', '伟大的作曲家罗伯特·舒曼第一次听到年轻的肖邦写的一部作品时，说：“先生们，脱帽致敬！一位天才！”']],
  p2: [
    ['Frédéric Chopin (1810–1849) is considered [one of the greatest musicians] in history.', '弗雷德里克·肖邦（1810—1849）被认为是历史上最伟大的音乐家之一。'],
    ['During his [short lifetime], he was celebrated as one of the world’s [greatest pianists]—[even though] he only gave [around 30 concerts]!', '在他短暂的一生中，他被誉为世界上最伟大的钢琴家之一——尽管他只开过大约 30 场音乐会！'],
    ['He was also a [gifted composer] who [left behind] more than [200 musical works].', '他还是一位天才作曲家，留下了两百多部音乐作品。'],
  ],
  p3: [
    ['Chopin was [born in a village in Poland].', '肖邦出生在波兰的一个村子里。'],
    ['He didn’t attend [music school] until he was [16], but soon [outdid his teachers].', '他直到 16 岁才上音乐学校，但很快就超过了他的老师们。'],
    ['His parents sent him to [Vienna in 1829] to [widen his musical experience].', '1829 年，父母送他去维也纳，开阔音乐上的眼界。'],
    ['By 1832, he had [made his way to Paris], the city that he would [call home] for [the rest of his life].', '到 1832 年，他辗转来到巴黎，从此一生都把这座城市当作自己的家。'],
  ],
  p4: [
    ['Chopin was [not only] a great pianist, [but also] a [respected piano teacher].', '肖邦不仅是一位伟大的钢琴家，还是一位受人尊敬的钢琴老师。'],
    ['He often told his students, “[Put all your soul into it]! [Play the way you feel]!”', '他常对学生说：“把你整个灵魂放进去！照你的感受去弹！”'],
    ['This is [advice] that is [still followed] by musicians [today].', '这是今天的音乐家们仍在遵循的建议。'],
  ],
  p5: [
    ['[Polish folk music] was a kind of music that some people [looked down on] at the time—it was seen as [too simple and common].', '波兰民间音乐在当时是一种有些人看不起的音乐——人们觉得它太简单、太普通。'],
    ['But it became [an important characteristic] of Chopin’s music.', '但它成了肖邦音乐的一个重要特点。'],
    ['His use of Polish folk music caused people to see it as [a valuable art form].', '他对波兰民间音乐的运用，让人们把它看作一种有价值的艺术形式。'],
  ],
  p6: [
    ['His music also [helped build a nation] which was [divided up] by other countries.', '他的音乐还帮助一个被别国瓜分的民族凝聚起来。'],
    ['By using Polish folk music, Chopin seemed to be saying to the world, “[We are our own country] with [our own culture]! [We are our own people]!”', '通过运用波兰民间音乐，肖邦仿佛在向世界宣告：“我们是有自己文化的国家！我们是我们自己的人民！”'],
    ['Chopin’s music [encouraged his people] and helped them [keep going] through [years of difficulty].', '肖邦的音乐鼓舞了他的同胞，帮他们撑过了多年的艰难岁月。'],
    ['Today, the Polish people [proudly] think of Poland as [the country of Chopin].', '今天，波兰人骄傲地把波兰看作肖邦的国度。'],
  ],
  p7: [
    ['When Chopin [died from ill health at 39], [thousands of people] travelled from [faraway countries] to attend his funeral.', '肖邦 39 岁因病去世时，成千上万的人从遥远的国家赶来参加他的葬礼。'],
    ['Today, people [around the world] still listen to his [moving and often sad] music.', '今天，世界各地的人仍在听他动人、常常带着忧伤的音乐。'],
    ['It is [studied in music schools], [played by pianists], [heard in films and on TV], and [loved by listeners young and old].', '它在音乐学校里被学习，被钢琴家演奏，在电影和电视里被听到，被老老少少的听众喜爱。'],
  ],
};
// 指代：读到这个词时，一道光连回它指的那一块
const REFS = {
  p1: [{ s: 0, w: 'he said', to: [[0, '[Robert Schumann]']] }],
  p4: [{ s: 2, w: 'This', to: [[1, '[Put all your soul into it]! [Play the way you feel]!']] }],
  p5: [{ s: 0, w: 'it was seen', to: [[0, '[Polish folk music]']] }, { s: 1, w: 'But it', to: [[0, '[Polish folk music]']] }, { s: 2, w: 'see it', to: [[2, 'Polish folk music']] }],
  p6: [{ s: 2, w: 'them', to: [[2, 'his people']] }],
  p7: [{ s: 2, w: 'It is', to: [[1, 'his [moving and often sad] music']] }],
};
// 长难句拆开（这一单元的语法正好是定语从句）
const ANAT = {
  'p1:0': {
    nodes: [
      { id: 'when', t: 'When the great composer Robert Schumann first heard a work', kind: 'clause', head: 'said', q: 'When?', qz: '什么时候？', g: '伟大的作曲家罗伯特·舒曼第一次听到一部作品时，', gl: '时间状语从句' },
      { id: 'which', t: 'which was written by young Chopin,', kind: 'mod', head: 'when', q: 'Which work?', qz: '哪一部作品？', g: '它是年轻的肖邦写的，', gl: '定语从句 · 被动' },
      { id: 'said', t: 'he said,', kind: 'trunk', g: '他说：', gl: '主语 + 谓语' },
      { id: 'quote', t: '“Hats off, gentlemen! A genius!”', kind: 'trunk', g: '“先生们，脱帽致敬！一位天才！”', gl: '直接引语（说的内容）' },
    ],
    en: ['when', 'which', 'said', 'quote'],
  },
  'p3:3': {
    nodes: [
      { id: 'by', t: 'By 1832,', kind: 'mod', head: 'made', q: 'By when?', qz: '到什么时候？', g: '到 1832 年，', gl: '介词短语 · 时间状语' },
      { id: 'made', t: 'he had made his way to', kind: 'trunk', g: '他已经辗转来到', gl: '主干 · 过去完成时' },
      { id: 'paris', t: 'Paris,', kind: 'trunk', g: '巴黎，', gl: '地点' },
      { id: 'city', t: 'the city', kind: 'mod', head: 'paris', q: 'What was Paris to him?', qz: '巴黎对他是什么？', g: '这座城市', gl: '同位语' },
      { id: 'that', t: 'that he would call home', kind: 'mod', head: 'city', q: 'What kind of city?', qz: '什么样的城市？', g: '他会把它当作家', gl: '定语从句' },
      { id: 'rest', t: 'for the rest of his life.', kind: 'mod', head: 'that', q: 'For how long?', qz: '多久？', g: '在他余下的一生里。', gl: '介词短语 · 时间状语' },
    ],
    en: ['by', 'made', 'paris', 'city', 'that', 'rest'],
  },
  'p5:0': {
    nodes: [
      { id: 'pfm', t: 'Polish folk music', kind: 'trunk', g: '波兰民间音乐', gl: '主语' },
      { id: 'was', t: 'was a kind of music', kind: 'trunk', g: '是一种音乐', gl: '系动词 + 表语' },
      { id: 'that', t: 'that some people looked down on', kind: 'mod', head: 'was', q: 'What kind of music?', qz: '什么样的音乐？', g: '有些人看不起它', gl: '定语从句 · look down on 看不起' },
      { id: 'time', t: 'at the time', kind: 'mod', head: 'that', q: 'When?', qz: '什么时候？', g: '在当时', gl: '介词短语 · 时间状语' },
      { id: 'seen', t: '—it was seen as too simple and common.', kind: 'clause', head: 'was', q: 'Why?', qz: '为什么？', g: '——人们觉得它太简单、太普通。', gl: '破折号后补充说明 · 被动' },
    ],
    en: ['pfm', 'was', 'that', 'time', 'seen'],
  },
};
// 课本 1c：每段的大意，大意从哪里来（段首句 / 段尾句 / 自己用关键词概括），概括时抓的关键词
const MAIN = [
  { t: 'A comment from Schumann', from: 'key', keys: ['Robert Schumann', 'he said'] },
  { t: 'Chopin as one of the greatest musicians', from: 'first' },
  { t: 'Chopin’s life experiences across countries', from: 'key', keys: ['Poland', 'Vienna', 'Paris'] },
  { t: 'Chopin as a piano teacher', from: 'first' },
  { t: 'Chopin’s contribution to Polish folk music', from: 'last' },
  { t: 'Chopin’s music to help build a nation', from: 'first' },
  { t: 'Chopin’s death and influence', from: 'key', keys: ['died', 'funeral', 'Today'] },
];
// 课本 1d：五句判断，答案，课文里的出处
const TF = [
  { q: 'Robert Schumann really liked Chopin’s work.', a: 'T', ev: '“Hats off, gentlemen! A genius!”' },
  { q: 'Chopin gave many concerts in his lifetime.', a: 'F', ev: 'He only gave around 30 concerts.' },
  { q: 'Chopin was sent to Vienna when he was a child.', a: 'F', ev: '1810 → 1829: he was 19.' },
  { q: 'Chopin’s use of Polish folk music made people value it more.', a: 'T', ev: 'It caused people to see it as a valuable art form.' },
  { q: 'Only a few close friends attended Chopin’s funeral.', a: 'F', ev: 'Thousands of people travelled from faraway countries.' },
];

const CSS = `
${FILM_CSS}
.cp-year{transform:translate(-50%,10px);font:italic 600 clamp(15px,1.25vw,21px)/1 Georgia,serif;color:#ffd59a;text-shadow:0 1px 10px rgba(0,0,0,.9);white-space:nowrap;transition:opacity .8s}
.cp-year small{display:block;font:500 12px/1.6 "PingFang SC",sans-serif;font-style:normal;color:rgba(255,236,210,.75);text-align:center}
.cp-big{transform:translate(-50%,-100%);text-align:center;white-space:nowrap;transition:opacity .8s}
.cp-big b{display:block;font:600 clamp(40px,4.4vw,74px)/1 Georgia,serif;color:#ffe2b0;text-shadow:0 2px 24px rgba(0,0,0,.85),0 0 30px rgba(255,190,110,.35)}
.cp-big i{display:block;font:italic 500 clamp(16px,1.4vw,24px)/1.4 Georgia,serif;color:#fff;text-shadow:0 1px 14px rgba(0,0,0,.9)}
.cp-title{position:absolute;left:6vw;top:14vh;z-index:4;pointer-events:none;transition:opacity 1.2s}
.cp-title b{display:block;font:600 clamp(36px,4vw,68px)/1.12 Georgia,serif;color:#fff;text-shadow:0 2px 26px rgba(0,0,0,.8)}
.cp-title i{display:block;font:italic 400 clamp(16px,1.4vw,24px)/1.5 Georgia,serif;color:#ffd59a;margin-top:10px;text-shadow:0 1px 12px rgba(0,0,0,.8)}
.cp-page{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%) perspective(1800px) rotateX(4deg);z-index:4;width:min(1400px,94vw);display:grid;grid-template-columns:1.55fr 1fr;gap:30px;padding:30px 36px 28px;border-radius:4px;background:linear-gradient(180deg,rgba(242,232,206,.97),rgba(226,212,178,.97));box-shadow:0 40px 90px rgba(0,0,0,.65);color:#2c2216;pointer-events:auto;animation:cp-page 1s ease-out both}
@keyframes cp-page{from{opacity:0;transform:translate(-50%,-46%) perspective(1800px) rotateX(10deg)}}
.cp-page h1{margin:0 0 10px;font:600 clamp(22px,2vw,34px)/1.15 Georgia,serif;color:#5a2f1c}
.cp-page .tx{columns:2;column-gap:26px;font:clamp(13px,1.06vw,17px)/1.48 Georgia,serif;text-align:justify}
.cp-page .tx p{margin:0 0 .6em;break-inside:avoid-column}
.cp-page mark{background:none;color:inherit;transition:background .6s,box-shadow .6s}
.cp-page mark.on{background:rgba(255,196,90,.55);box-shadow:0 0 0 2px rgba(255,196,90,.55)}
.cp-prof{border-left:1px solid rgba(90,47,28,.3);padding-left:26px}
.cp-prof h2{margin:2px 0 12px;font:600 clamp(18px,1.5vw,24px)/1.2 Georgia,serif;color:#5a2f1c}
.cp-prof dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:9px 14px;font:clamp(14px,1.2vw,20px)/1.45 Georgia,serif}
.cp-prof dt{color:#7a5a3c}
.cp-prof dd{margin:0}
.cp-prof dd p{margin:0 0 6px}
.cp-prof u{text-decoration:none;display:inline-block;min-width:4.2em;border-bottom:2px solid rgba(122,74,32,.7);color:transparent;cursor:pointer;text-align:center;transition:color .4s;line-height:1.2}
.cp-prof u.on{color:#8a3d12;font-weight:600}
.cp-main{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);z-index:4;width:min(1320px,92vw);display:grid;grid-template-columns:repeat(4,1fr);gap:22px 26px;pointer-events:auto}
.cp-main .pb{font:clamp(11px,.86vw,14px)/1.45 Georgia,serif;color:rgba(255,255,255,.5);text-shadow:0 1px 8px rgba(0,0,0,.9)}
.cp-main .pb b{display:block;font:600 11px/1.6 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,236,210,.6);text-transform:uppercase;margin-bottom:4px}
.cp-main .pb .s{transition:color .6s}
.cp-main.strat .pb{color:rgba(255,255,255,.32)}
.cp-main.strat .pb .s.key{color:#fff}
.cp-main.strat .pb .kw{color:#ffcf86}
.cp-main .mi{display:block;margin-top:8px;font:italic 600 clamp(14px,1.15vw,19px)/1.3 Georgia,serif;color:transparent;border-bottom:2px solid rgba(255,213,154,.55);cursor:pointer;transition:color .45s,border-color .45s;min-height:1.3em}
.cp-main .mi.on{color:#ffd59a;border-color:transparent}
.cp-dim{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(6,4,3,.62),rgba(4,3,2,.86) 75%);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:cp-fade .8s ease-out both}
@keyframes cp-fade{from{opacity:0}}
.cp-tip{position:absolute;left:50%;top:9vh;transform:translateX(-50%);z-index:4;text-align:center;pointer-events:none;transition:opacity .8s;font:italic 400 clamp(17px,1.5vw,25px)/1.4 Georgia,serif;color:#fff;text-shadow:0 1px 14px rgba(0,0,0,.9);width:min(1100px,86vw)}
.cp-tip b{color:#ffcf86}
.cp-tf{position:absolute;left:50%;top:20%;transform:translate(-50%,-50%);z-index:4;text-align:center;pointer-events:none;width:min(1200px,86vw);animation:rf-in 1s ease-out both}
.cp-tf .q{font:600 clamp(26px,2.8vw,48px)/1.25 Georgia,serif;color:#fff;text-shadow:0 2px 26px rgba(0,0,0,.85)}
.cp-tf .tf{margin-top:12px;font:600 clamp(24px,2.2vw,38px)/1 Georgia,serif;color:rgba(255,255,255,.7)}
.cp-tf .tf span{display:inline-block;width:1.6em;height:1.6em;line-height:1.6em;border-radius:50%;margin:0 .5em;transition:box-shadow .5s,color .5s}
.cp-tf .tf span.on{color:#ffd59a;box-shadow:0 0 0 3px #ffd59a,0 0 24px rgba(255,200,120,.6)}
.cp-tf .ev{margin-top:14px;font:italic 400 clamp(17px,1.5vw,25px)/1.4 Georgia,serif;color:#ffe2b0;text-shadow:0 1px 14px rgba(0,0,0,.9);opacity:0;transition:opacity .8s}
.cp-tf.shown .ev{opacity:1}
.cp-frames{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;width:min(1000px,80vw);text-align:left;font:400 clamp(22px,2vw,34px)/1.7 Georgia,serif;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.9)}
.cp-frames p{margin:0}
.cp-frames u{text-decoration:none;display:inline-block;min-width:3.4em;border-bottom:2px solid rgba(255,213,154,.7)}
.cp-frames .kw{color:#ffcf86}
.cp-node{transform:translate(-50%,calc(-100% - 14px));text-align:center;font:600 clamp(14px,1.15vw,19px)/1.25 Georgia,serif;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.95);white-space:nowrap;pointer-events:auto;cursor:pointer}
.cp-node small{display:block;font:500 11px/1.5 "PingFang SC",sans-serif;color:rgba(255,224,180,.85)}
.cp-node:hover{color:#ffcf86}
.cp-node.dn{transform:translate(-50%,14px);display:flex;flex-direction:column-reverse}
.cp-node.dn::after{margin:0 auto 6px}
.cp-node::after{content:"";display:block;width:9px;height:9px;margin:6px auto 0;border-radius:50%;background:#ffd59a;box-shadow:0 0 14px rgba(255,200,120,.9)}
`;

export default {
  id: 'chopin',
  fig: 'Section B 1b',
  title: 'Chopin: A Great Inspiration：一卷乐谱里的一生',
  flow: 'explore',
  ask: 'What is the power of music?',
  need: '卷轴的长度就是他的一生。',
  conclusion: { crops: [{ page: 74, rect: [60, 160, 505, 360] }], quote: 'Today, people around the world still listen to his moving and often sad music.', src: '课本 · Unit 7 Section B Chopin: A Great Inspiration' },

  create() {
    const group = new THREE.Group();
    let W = null, style = null;
    const S = {};
    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        W = englishWorld(u, { crumb: '人教版 英语 九年级上册 · Unit 7 Feel the Rhythm', title: 'Chopin: A Great Inspiration · Section B 1a–1e', unit: '', director: false, exposure: 0.95, bloom: { strength: 0.5, radius: 0.6, threshold: 0.82 }, vignette: 0.42 });
        style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
        const { camera, scene } = W;
        const V3 = THREE.Vector3;
        const now = () => performance.now();
        const clamp01 = (x) => Math.min(1, Math.max(0, x));
        scene.background = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 26, 2, 32, 32, 46); r.addColorStop(0, '#2a1d12'); r.addColorStop(0.45, '#120c08'); r.addColorStop(1, '#040302'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();          // 暗处带一点暖色，不是纯黑
        scene.fog = new THREE.FogExp2(0x0a0705, 0.028);
        camera.near = 0.05; camera.far = 400; camera.fov = 34; camera.updateProjectionMatrix();
        const sc = buildScoreScroll(W);
        const sfx = createSfx();

        // ── 镜头：看卷轴上的一点（s 沿卷轴，v 横跨纸面，h 高度，el 俯角，az 偏角，dist 距离）；飞的时候走一道弧线，不穿过纸
        const viewOf = (s, { v = 0, h = 0, el = 26, az = -10, dist = 4.2 } = {}) => {
          const f = sc.frame(s), tgt = sc.at(s, v, h);
          const e = THREE.MathUtils.degToRad(el), a = THREE.MathUtils.degToRad(az);
          const dir = f.a.clone().negate().multiplyScalar(Math.cos(e) * Math.cos(a)).addScaledVector(f.t, Math.cos(e) * Math.sin(a)).addScaledVector(f.n, Math.sin(e)).normalize();
          return { tgt, pos: tgt.clone().addScaledVector(dir, dist) };
        };
        const R = { s: 3, o: {}, drift: 0, from: null, t0: 0, dur: 1, pos: new V3(), tgt: new V3() };
        const go = (s, o = {}, dur = 2.6, drift = 0.05) => { R.from = { pos: R.pos.clone(), tgt: R.tgt.clone() }; const far = R.from.tgt.distanceTo(sc.at(s)); R.s = s; R.o = o; R.t0 = now(); R.dur = dur * 1000; R.drift = drift; if (dur > 0.6 && far > 1) sfx.whoosh(Math.min(3, dur), 0.15 + 0.45 * clamp01(far / 30)); };
        const cut = (s, o = {}, drift = 0.05) => { R.s = s; R.o = o; R.from = null; R.drift = drift; const v = viewOf(s, o); R.pos.copy(v.pos); R.tgt.copy(v.tgt); };
        W.tick((dt) => {
          R.s = Math.min(TOTAL - 1, Math.max(0, R.s + R.drift * dt));
          const v = R.o.fixed || viewOf(R.s, R.o);
          if (R.from) {
            const k = clamp01((now() - R.t0) / R.dur), e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
            const arc = Math.sin(Math.PI * e) * Math.min(7, R.from.tgt.distanceTo(v.tgt) * 0.22);
            R.pos.lerpVectors(R.from.pos, v.pos, e); R.pos.y += arc; R.tgt.lerpVectors(R.from.tgt, v.tgt, e);
            if (k >= 1) R.from = null;
          } else { R.pos.copy(v.pos); R.tgt.copy(v.tgt); }
          camera.position.copy(R.pos); camera.lookAt(R.tgt);
          sc.aimKey(R.tgt, R.o.light ?? 3.2); sc.dustAt(R.tgt);
          const dd = R.pos.distanceTo(R.tgt); scene.fog.density += (Math.min(0.028, 0.12 / Math.max(4, dd)) - scene.fog.density) * Math.min(1, dt * 2);          // 远景时雾淡一些，整卷看得清
        });

        // ── 卷轴：卷起 / 展开（开场从一卷纸里放出来；第 4、7 段读到 today 再往后展开）；墨迹在他去世以后淡下去
        const ROLL_LIFE = LIFE_END + 1.4, ROLL_TODAY1 = 57.5;
        const RL = { s: TOTAL, to: TOTAL, v: 4 };
        const rollTo = (s, speed = 4, snap = 'auto') => { if (snap === 'auto') snap = speed === 4 && Math.abs(RL.s - s) > 8; RL.to = s; RL.v = speed; if (snap) { RL.s = s; sc.setRoll(s); } };          // 跳章节过来、离得很远时直接到位；要“展开”的画面自己给速度
        const INK = { s: 1e9, to: 1e9 };
        W.tick((dt) => {
          if (RL.s !== RL.to) { const d = RL.to - RL.s, st = RL.v * dt; RL.s = Math.abs(d) <= st ? RL.to : RL.s + Math.sign(d) * st; sc.setRoll(RL.s); }
          if (INK.to > 1e8) INK.s = INK.to; else { if (INK.s > 1e8) INK.s = INK.to + 6; INK.s += (INK.to - INK.s) * Math.min(1, dt * 0.9); }
          sc.U.uInkEnd.value = INK.s;
        });

        // ── 纸上立起来的地方和人（每个都会从平躺“立起来”，不要的时候倒下去）
        const ITEMS = {};
        const add = (k, obj, s, v, { yaw = 0, flip = false, h = 0 } = {}) => {
          const P = popup(obj); if (flip) obj.scale.x *= -1;
          sc.put(P.root, s, v, h, yaw); scene.add(P.root); P.s = s; P.vel = 0; P.inner = obj; ITEMS[k] = P; return P;
        };
        const fig = (names, h, o) => figure(names, h, FIG, o);
        add('village', village(), sOfYear(1810) + 0.6, 0.42);
        add('school', school(), sOfYear(1826), 0.45);
        add('vienna', vienna(), sOfYear(1829) + 0.9, 0.4);
        add('paris1', parisRow(6, 1), sOfYear(1833), 0.45);
        add('notre', notreDame(), sOfYear(1836.5), 0.2, { yaw: Math.PI / 2 - 0.35 });
        add('paris2', parisRow(5, 2), sOfYear(1840), 0.48);
        add('pantheon', pantheon(), sOfYear(1843.5), 0.45);
        add('paris3', parisRow(6, 3), sOfYear(1846.5), 0.48);
        add('madeleine', madeleine(), sOfYear(1849) + 0.25, 0.42);
        const PARIS = ['paris1', 'notre', 'paris2', 'pantheon', 'paris3'];
        // 第 1 段：舒曼坐着看那份谱，后面一排绅士戴着高礼帽，读到 Hats off 一个接一个把帽子举起来
        add('reader', fig('schumann', 0.5), 1.0, -0.05);
        const hats = ['gentA', 'gentB', 'gentC', 'gentD'].map((g, i) => { const f = fig([g, `${g}2`], 0.62); add(`gent${i}`, f, 1.95 + i * 0.42, 0.32 - (i % 2) * 0.08); return { f, d: i * 0.16, tm: 0 }; });
        const GENT_KEYS = hats.map((_, i) => `gent${i}`);
        // 第 4 段：巴黎，弹琴的他、教学生的他
        add('pianist', fig('pianist', 0.5), sOfYear(1838.6), -0.12);
        add('lesson', fig('lesson', 0.56), sOfYear(1839.6) + 0.5, -0.12);
        // 第 5 段：村子边上的民间乐手和跳舞的人；高处台子上的人往下看
        add('fiddler', fig('fiddler', 0.46), sOfYear(1810) + 2.3, -0.2);
        add('piper', fig('piper', 0.47), sOfYear(1810) + 2.75, -0.24);
        add('dancers', fig('dancers', 0.47), sOfYear(1810) + 3.45, -0.18);
        const balTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#eadcc0'; g.fillRect(0, 0, 512, 96); g.strokeStyle = 'rgba(52,36,24,.85)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 10); g.lineTo(512, 10); g.moveTo(0, 86); g.lineTo(512, 86); g.stroke(); g.lineWidth = 1.6; for (let x = 12; x < 512; x += 22) { g.beginPath(); g.moveTo(x, 14); g.bezierCurveTo(x - 7, 34, x + 7, 52, x, 82); g.stroke(); g.beginPath(); g.ellipse(x, 48, 4, 9, 0, 0, 7); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();          // 栏杆：高处那一层是沙龙的阳台
        const stage = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.24, 0.42), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial({ color: 0xffffff, map: i === 4 || i === 0 || i === 1 ? balTex : null, roughness: 0.95 })));
        stage.material.forEach((m) => { if (!m.map) m.color.set(0xe6d8bc); });
        stage.position.y = 0.12; stage.castShadow = stage.receiveShadow = true;
        stage.add(new THREE.LineSegments(new THREE.EdgesGeometry(stage.geometry), new THREE.LineBasicMaterial({ color: 0x2b1e14, transparent: true, opacity: 0.7 })));
        const stageG = new THREE.Group(); stageG.add(stage);
        add('stage', stageG, sOfYear(1810) + 5.0, 0.12);
        add('lady', fig(['lady', 'lady2'], 0.52, { flip: [false, true], each: true }), sOfYear(1810) + 5.0, 0.12, { h: 0.24 });          // 台上的贵妇：先是仰着下巴看不起，后来转过身来听得入神
        add('walkers', fig('walkers', 0.44), sOfYear(1810) + 1.6, -0.35);
        add('student', fig('student', 0.46), sOfYear(1826) - 0.45, -0.22);          // 16 岁进音乐学校的他
        // 第 7 段：今天（卷轴接着展开的那一段）
        add('concert', fig('concert', 0.52), 53.6, 0.0);
        add('students', fig('students', 0.44), 57.2, 0.05);
        add('tv', fig('tv', 0.5), 61.0, 0.0);
        add('listeners', fig('listeners', 0.5), 64.8, 0.0);
        // 剪影后面立一张纸当底（剪影要衬在亮的纸上才看得清；立体书里也都有这一层）
        const bdTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#ecdfc2'; g.fillRect(0, 0, 1024, 256); for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${i % 2 ? '120,90,50' : '255,250,235'},${0.03 + ((i * 0.37) % 1) * 0.05})`; g.fillRect((i * 467) % 1024, (i * 211) % 256, 2, 2); } g.strokeStyle = 'rgba(92,64,40,.16)'; g.lineWidth = 1.2; for (const y0 of [40, 140]) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(0, y0 + l * 9); g.lineTo(1024, y0 + l * 9); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
        const backdrop = (k, s0, s1, v, h) => {
          const N = 64, pos = new Float32Array((N + 1) * 2 * 3), uv = new Float32Array((N + 1) * 2 * 2), idx = [];
          for (let i = 0; i <= N; i++) { uv.set([((s1 - s0) * i) / N / 4, 0, ((s1 - s0) * i) / N / 4, 1], i * 4); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
          const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: bdTex, roughness: 0.95, side: THREE.DoubleSide })); mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
          const P = { root: mesh, k: 0, to: 0, vel: 0, last: -1, apply() { const e = Math.max(0, Math.min(1.05, P.k)); mesh.visible = e > 0.002; if (Math.abs(e - P.last) < 0.001) return; P.last = e; for (let i = 0; i <= N; i++) { const s = s0 + ((s1 - s0) * i) / N, b = sc.at(s, v, 0), t = sc.at(s, v + 0.02 * (1 - e), h * e); pos.set([b.x, b.y, b.z, t.x, t.y, t.z], i * 6); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); } };
          ITEMS[k] = P; return P;
        };
        backdrop('bd1', 0.3, 4.3, 0.66, 1.05);
        backdrop('bd5', 5.6, 9.8, 0.66, 1.15);
        backdrop('bd7', 52.4, 66.6, 0.62, 0.95);
        W.tick((dt) => {
          for (const P of Object.values(ITEMS)) {
            P.vel += (P.to - P.k) * 60 * dt; P.vel *= Math.exp(-9 * dt);
            P.k += P.vel * dt; if (P.to === 0 && P.k < 0.002 && Math.abs(P.vel) < 0.01) { P.k = 0; P.vel = 0; }
            P.apply();
          }
          for (const P of Object.values(ITEMS)) if (P.inner && P.inner.scale.y < 1) P.inner.scale.y += (1 - P.inner.scale.y) * Math.min(1, dt * 12);
        });
        let shownKeys = new Set();
        const show = (...keys) => {          // 只留这些立着，别的倒下去；新立起来的一个接一个
          const want = new Set(keys.flat()); let n = 0;
          for (const [k, P] of Object.entries(ITEMS)) {
            const on = want.has(k);
            if (on && P.to !== 1) { const d = n++ * 140; P.to = 0; setTimeout(() => { if (want === shownKeys && shownKeys.has(k)) { P.to = 1; if (P.k < 0.2) sfx.blip(0.4); } }, d); }
            if (!on) P.to = 0;
          }
          shownKeys = want;
        };
        const popNow = (k) => { if (ITEMS[k]) { ITEMS[k].to = 1; shownKeys.add(k); sfx.blip(0.6); } };
        const hatsOff = (on) => hats.forEach((h) => { clearTimeout(h.tm); if (!on) { h.f.userData.pose(0); return; } h.tm = setTimeout(() => { h.f.userData.pose(1); sfx.blip(0.3); }, h.d * 1000); });

        // ── 年份：写在纸的近边上；大字（数到 30、200+、thousands）
        const yearTag = (y, small = '') => { const t = W.tag(`<div class="cp-year">${y}${small ? `<small>${small}</small>` : ''}</div>`, sc.at(sOfYear(y), -PW / 2 - 0.02, 0)); t.hidden = true; return t; };
        const YEARS = { 1810: yearTag(1810, 'born'), 1826: yearTag(1826, 'age 16'), 1829: yearTag(1829), 1832: yearTag(1832), 1849: yearTag(1849, 'age 39') };
        const years = (...ys) => { for (const [y, t] of Object.entries(YEARS)) t.hidden = !ys.includes(+y); };
        const ageTag = W.tag('<div class="cp-big"><b></b><i></i></div>', () => sc.at(sc.play.s, 0.1, 0.62)); ageTag.hidden = true;
        const big = W.tag('<div class="cp-big"><b></b><i></i></div>', () => S.bigAt); big.hidden = true;
        const setBig = (b, i, at) => { big.el.querySelector('b').textContent = b; big.el.querySelector('i').textContent = i; S.bigAt = at; big.hidden = false; };
        const ticks = new Set();          // 画面里临时的逐帧任务，换画面时一起收掉
        const during = (f) => { const off = W.tick((dt) => { if (f(dt) === false) { off(); ticks.delete(off); } }); ticks.add(off); return off; };

        // ── 音乐会：30 盏小烛光，散在他 8 岁到 38 岁之间
        const flameTex = sc.sparkTex;
        const flames = Array.from({ length: 30 }, (_, i) => {
          const y = 1818 + ((i * 7.31 + Math.sin(i * 12.9) * 3 + 30) % 30), m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, color: 0xffc27a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
          m.position.copy(sc.at(sOfYear(y), -0.3 + ((i * 37) % 9) * 0.07, 0.12)); m.scale.setScalar(0.7); scene.add(m); return { m, y, on: false, a: 0 };
        }).sort((a, b) => a.y - b.y);
        W.tick((dt, t) => { for (const f of flames) { f.a += ((f.on ? 1 : 0) - f.a) * Math.min(1, dt * 5); f.m.material.opacity = f.a * (0.75 + 0.25 * Math.sin(t * 9 + f.y)); f.m.visible = f.a > 0.01; } });
        const lightFlames = (on, step = 0, st = null) => { S.count = 0; flames.forEach((f, i) => { f.on = false; if (on) { if (step) setTimeout(() => { if (st?.()) return; f.on = true; sfx.tick(0.25 + i / 60); S.count = i + 1; }, 400 + i * step); else f.on = true; } }); };

        // ── 两百多部作品：一页一页从卷轴上飞起来，停在上方
        const sheets = (() => {
          const n = 210, tex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 84; const g = c.getContext('2d'); g.fillStyle = '#efe2c4'; g.fillRect(0, 0, 64, 84); g.strokeStyle = 'rgba(70,45,25,.55)'; g.lineWidth = 1; for (let s = 0; s < 3; s++) for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(5, 12 + s * 24 + l * 3); g.lineTo(59, 12 + s * 24 + l * 3); g.stroke(); } g.fillStyle = 'rgba(50,32,18,.8)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(6 + Math.random() * 52, 10 + Math.floor(Math.random() * 3) * 24 + Math.random() * 14, 1.4, 0, 7); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
          const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.17), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }), n);
          mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
          const P = Array.from({ length: n }, (_, i) => { const s = sOfYear(1822 + ((i * 0.1291) % 1) * 27), a = sc.at(s, (((i * 0.6180) % 1) - 0.5) * PW * 0.8, 0.01); const b = sc.at(s + (((i * 0.37) % 1) - 0.5) * 3, (((i * 0.731) % 1) - 0.2) * 1.5, 1.2 + ((i * 0.917) % 1) * 2.6); return { a, b, d: ((i * 0.53) % 1) * 1.6 + (s - sOfYear(1822)) * 0.03, r: new THREE.Euler(i * 1.3, i * 2.1, i * 0.7), w: ((i * 0.29) % 1) * 2 + 0.5 }; });
          const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new V3(1, 1, 1), p = new V3(), E = new THREE.Euler();
          const S2 = { mesh, P, t0: 0, on: false };
          W.tick((dt, t) => {
            mesh.visible = S2.on; if (!S2.on) return;
            const el2 = (now() - S2.t0) / 1000;
            P.forEach((q, i) => { const k = clamp01((el2 - q.d) / 2.2), e = 1 - (1 - k) ** 3; p.lerpVectors(q.a, q.b, e); p.y += Math.sin(t * q.w + i) * 0.04 * e; Q.setFromEuler(E.set(q.r.x * e + t * 0.2 * e, q.r.y * e + t * 0.3 * e, q.r.z * e)); SC.setScalar(k > 0 ? 1 : 0.001); M4.compose(p, Q, SC); mesh.setMatrixAt(i, M4); });
            mesh.instanceMatrix.needsUpdate = true;
          });
          return S2;
        })();

        // ── 一条会长的光（他超过老师：金色那条越过银色那条；民间音乐从村子流到巴黎；音乐把撕开的 POLAND 连着）
        const threads = [];
        const thread = (pts, color, width = 2.2, parent = scene) => {
          const curve = new THREE.CatmullRomCurve3(pts);
          const geo = new THREE.TubeGeometry(curve, 200, 0.0042 * width, 6, false);
          const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
          const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; parent.add(mesh); geo.setDrawRange(0, 0);
          const T = { mesh, geo, k: 0, to: 0, speed: 0.5, total: geo.index.count };
          threads.push(T); return T;
        };
        W.tick((dt) => { for (const T of threads) { T.k += Math.sign(T.to - T.k) * Math.min(Math.abs(T.to - T.k), dt * T.speed); T.geo.setDrawRange(0, Math.floor((T.total * T.k) / 6) * 6); T.mesh.visible = T.k > 0.001; } });
        const sch = sOfYear(1826);
        // 超过老师：从学校门口出来两条线，银色的是老师们，金色的是他；金色的很快爬到银色上面去
        const tTeach = thread([sc.at(sch + 0.55, -0.3, 0.03), sc.at(sch + 1.3, -0.4, 0.2), sc.at(sch + 2.1, -0.45, 0.34), sc.at(sch + 2.9, -0.5, 0.4)], 0x8f9bb3, 1.6);
        const tChopin = thread([sc.at(sch + 0.55, -0.25, 0.03), sc.at(sch + 1.3, -0.35, 0.16), sc.at(sch + 2.1, -0.42, 0.52), sc.at(sch + 2.9, -0.48, 0.92)], 0xffb45a, 2.2);
        tTeach.speed = tChopin.speed = 0.45;
        const tTeachTag = W.tag('<div class="cp-year" style="font-size:15px;color:#c9d3ea">his teachers</div>', sc.at(sch + 2.95, -0.5, 0.36)), tChopinTag = W.tag('<div class="cp-year" style="font-size:15px">Chopin</div>', sc.at(sch + 2.95, -0.48, 0.98));
        tTeachTag.hidden = tChopinTag.hidden = true;
        W.tick(() => { tTeachTag.hidden = tTeach.k < 0.95; tChopinTag.hidden = tChopin.k < 0.95; });
        const flowPts = []; for (let i = 0; i <= 24; i++) { const s = sOfYear(1810) + 2.8 + (sOfYear(1838.6) - sOfYear(1810) - 2.8) * (i / 24); flowPts.push(sc.at(s, -0.1, 0.5 + Math.sin(i * 0.9) * 0.12 + Math.sin((i / 24) * Math.PI) * 1.4)); }
        const tFolk = thread(flowPts, 0xffc27a, 3.4); tFolk.speed = 0.22;
        const advPts = []; for (let i = 0; i <= 24; i++) { const s = sOfYear(1839.6) + 0.5 + (53.6 - sOfYear(1839.6) - 0.5) * (i / 24); advPts.push(sc.at(s, -0.2, 0.35 + Math.sin((i / 24) * Math.PI) * 0.9)); }
        const tAdvice = thread(advPts, 0xffc27a, 2.6); tAdvice.speed = 0.3;          // 这条建议从他的课一路传到今天的钢琴家

        // ── POLAND：一张写着国名的纸，被撕成三块拉开；音乐的金线把三块连着（第 6 段）
        const poland = (() => {
          const g = new THREE.Group(); scene.add(g); g.visible = false;
          const c = document.createElement('canvas'); c.width = 1200; c.height = 460; const x = c.getContext('2d');
          x.fillStyle = '#eadcbc'; x.fillRect(0, 0, 1200, 460);
          for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(110,80,40,${((i * 0.37) % 1) * 0.06})`; x.fillRect((i * 467) % 1200, (i * 211) % 460, 2, 2); }
          x.strokeStyle = 'rgba(70,40,20,.75)'; x.lineWidth = 3; x.strokeRect(26, 26, 1148, 408); x.lineWidth = 1; x.strokeRect(38, 38, 1124, 384);
          x.fillStyle = '#3a2416'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 210px Georgia, "Times New Roman", serif'; x.fillText('POLAND', 600, 238);
          const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
          const W0 = 3.0, H0 = 1.15;
          const tear = (x0) => Array.from({ length: 41 }, (_, i) => [x0 + Math.sin(i * 0.9 + x0 * 9) * 0.03 + Math.sin(i * 2.3 + x0 * 3) * 0.012 + Math.sin(i * 5.7) * 0.006, i / 40]);          // 不齐的撕口
          const piece = (L, Rr) => {
            const sh = new THREE.Shape(); const pts = [...L, ...Rr.slice().reverse()];
            pts.forEach(([u, v], i) => { const X = (u - 0.5) * W0, Y = (v - 0.5) * H0; if (i) sh.lineTo(X, Y); else sh.moveTo(X, Y); });
            const geo = new THREE.ShapeGeometry(sh); const pos = geo.attributes.position, uv = new Float32Array(pos.count * 2);
            for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / W0 + 0.5; uv[i * 2 + 1] = pos.getY(i) / H0 + 0.5; }
            geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
            const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide })); m.castShadow = true; g.add(m); return m;
          };
          const c1 = tear(0.33), c2 = tear(0.64), L0 = Array.from({ length: 41 }, (_, i) => [0, i / 40]), R1 = Array.from({ length: 41 }, (_, i) => [1, i / 40]);
          const pieces = [piece(L0, c1), piece(c1, c2), piece(c2, R1)];
          return { g, pieces, apart: [new V3(-0.9, 0.25, -0.5), new V3(0.05, 0.55, -0.9), new V3(0.95, -0.15, -0.4)], tilt: [0.25, -0.12, -0.3], k: 0, to: 0 };
        })();
        const polAt = sOfYear(1810) + 2.6;
        sc.put(poland.g, polAt, 0.2, 1.0); poland.g.rotateX(-0.12);
        const polThreads = [0, 1, 2, 3, 4].map((i) => { const y = -0.47 + i * 0.045; const T = thread([new V3(-1.42, y, 0.02), new V3(-0.5, y - 0.02, 0.05), new V3(0.5, y + 0.02, 0.05), new V3(1.42, y, 0.02)], 0xffc27a, 1.1, poland.g); T.speed = 0.6; return T; });          // 一行五线谱从撕口上横过去，把三块连着
        W.tick((dt) => {
          poland.k += (poland.to - poland.k) * Math.min(1, dt * 1.8);
          poland.pieces.forEach((p, i) => { p.position.copy(poland.apart[i]).multiplyScalar(poland.k); p.rotation.z = poland.tilt[i] * poland.k; });
          polThreads.forEach((T) => { T.mesh.scale.x = 1 + poland.k * 0.55; });
        });

        // ── 葬礼：成千上万的小灯从远处的黑暗里朝玛德莲教堂聚过来
        const crowd = (() => {
          const n = 2600, pos = new Float32Array(n * 3), from = [], tgt = sc.at(sOfYear(1849) + 0.25, 0.42, 0.25), jit = [];
          for (let i = 0; i < n; i++) { const a = (i * 2.399963) % (Math.PI * 2), r = 14 + ((i * 0.618) % 1) * 26; from.push(new V3(Math.cos(a) * r, (((i * 0.377) % 1) - 0.3) * 8, Math.sin(a) * r).add(tgt)); jit.push(new V3(((i * 0.71) % 1) - 0.5, ((i * 0.13) % 1) * 0.4, ((i * 0.29) % 1) - 0.5).multiplyScalar(1.6)); }
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          const m = new THREE.PointsMaterial({ map: flameTex, color: 0xffcf8a, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 });
          const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.visible = false; scene.add(pts);
          const C = { pts, from, tgt, d: from.map((_, i) => ((i * 0.917) % 1) * 7), on: false, t0: 0 };
          W.tick(() => {
            pts.visible = C.on; if (!C.on) return;
            const t = (now() - C.t0) / 1000, a = g.attributes.position;
            for (let i = 0; i < n; i++) { const k = clamp01((t - C.d[i]) / 9), e = k * k * (3 - 2 * k), f = from[i], j = jit[i]; a.setXYZ(i, f.x + (tgt.x + j.x - f.x) * e, f.y + (tgt.y + j.y - f.y) * e, f.z + (tgt.z + j.z - f.z) * e); }
            a.needsUpdate = true;
          });
          return C;
        })();

        // ── 读前：标题；1b 人物档案（左边全文，右边档案，点空格出答案，课文里出处跟着亮）
        const title = W.root.appendChild(Object.assign(document.createElement('div'), { className: 'cp-title', innerHTML: '<b>Chopin: A Great Inspiration</b><i>What is the power of music?</i>' })); title.style.opacity = 0;
        let page = null;
        const fadeOut = (e, ms = 450) => { if (!e) return; e.style.pointerEvents = 'none'; const a = e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); a.onfinish = () => e.remove(); };          // 收起亮的纸面时淡出，不一下子黑掉
        const MARK = { birth: ['p2', 0, '1810'], death: ['p2', 0, '1849'], job: ['p4', 0, 'a respected piano teacher'], works: ['p2', 2, 'more than 200 musical works'], advice: ['p4', 2, 'This is advice that is still followed by musicians today'], folk: ['p5', 2, 'His use of Polish folk music'], nation: ['p6', 0, 'helped build a nation which was divided up by other countries'] };
        const pageHtml = () => {
          const paras = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'].map((k) => TEXT[k].map(([en], i) => { let t = plainOf(en); for (const [m, [mk, ms, ph]] of Object.entries(MARK)) if (mk === k && ms === i) t = t.replace(ph, `<mark data-m="${m}">${ph}</mark>`); return t; }).join(' '));
          const u = (m, t) => `<u data-m="${m}">${t}</u>`;
          return `<div><h1>Chopin: A Great Inspiration</h1><div class="tx">${paras.map((p) => `<p>${p}</p>`).join('')}</div></div>
            <div class="cp-prof"><h2>Chopin’s profile</h2><dl>
              <dt>Name</dt><dd>Frédéric Chopin</dd><dt>Country</dt><dd>Poland</dd>
              <dt>Birth year</dt><dd>${u('birth', '1810')}</dd><dt>Death year</dt><dd>${u('death', '1849')}</dd>
              <dt>Profession</dt><dd>composer, pianist, ${u('job', 'piano teacher')}</dd>
              <dt>Contribution</dt><dd><p>He left behind over ${u('works', '200')} musical works.</p><p>His ${u('advice', 'advice')} is followed by musicians today.</p><p>His use of ${u('folk', 'Polish folk music')} caused people to see its value.</p><p>His music helped build ${u('nation', 'a nation')}.</p></dd>
            </dl></div>`;
        };
        const openPage = () => {
          page?.remove(); page = film.el('cp-page', pageHtml());
          page.addEventListener('click', (e) => { const b = e.target.closest('u[data-m]'); if (!b) return; const on = b.classList.toggle('on'); page.querySelector(`mark[data-m="${b.dataset.m}"]`)?.classList.toggle('on', on); if (on) sfx.chime(); });
        };
        const revealPage = () => { if (!page) openPage(); page.querySelectorAll('u[data-m]').forEach((b, i) => { if (!b.classList.contains('on')) setTimeout(() => sfx.chime(), 80 * i); b.classList.add('on'); page.querySelector(`mark[data-m="${b.dataset.m}"]`)?.classList.add('on'); }); };
        const closePage = () => { fadeOut(page); page = null; };

        // ── 大意（1c）
        let mainEl = null, tipEl = null, dimEl = null;
        const openMain = (strat = false, all = false) => {
          mainEl?.remove(); tipEl?.remove(); dimEl?.remove();
          dimEl = film.el('cp-dim');
          tipEl = film.el('cp-tip', 'Main ideas are often found in the <b>first</b> or <b>last</b> sentence of a paragraph. Sometimes you need to summarize them based on <b>key words</b>.'); tipEl.style.opacity = strat ? 1 : 0;
          mainEl = film.el(`cp-main${strat ? ' strat' : ''}`, ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'].map((k, i) => {
            const M = MAIN[i], n = TEXT[k].length;
            const sents = TEXT[k].map(([en], j) => { let t = plainOf(en); if (M.from === 'key') for (const w of M.keys) t = t.replace(new RegExp(`\\b${w}\\b`), `<span class="kw">${w}</span>`); const key = (M.from === 'first' && j === 0) || (M.from === 'last' && j === n - 1); return `<span class="s${key ? ' key' : ''}">${t}</span>`; }).join(' ');
            return `<div class="pb"><b>Paragraph ${i + 1}</b>${sents}<span class="mi${all ? ' on' : ''}">${M.t}</span></div>`;
          }).join(''));
          mainEl.addEventListener('click', (e) => { const m = e.target.closest('.mi'); if (m) { m.classList.toggle('on'); if (m.classList.contains('on')) sfx.chime(); } });
        };
        const closeMain = () => { fadeOut(mainEl); fadeOut(tipEl); fadeOut(dimEl); mainEl = tipEl = dimEl = null; };

        // ── 判断（1d）
        let tfEl = null;
        const tfShow = (i, shown) => { tfEl?.remove(); const d = TF[i]; tfEl = film.el(`cp-tf${shown ? ' shown' : ''}`, `<div class="q">${i + 1}. ${d.q}</div><div class="tf"><span class="${shown && d.a === 'T' ? 'on' : ''}">T</span><span class="${shown && d.a === 'F' ? 'on' : ''}">F</span></div><div class="ev">${d.ev}</div>`); if (shown) sfx.chime(); };

        // ── 讨论（1e）第 2 问：用这篇课文的句子骨架讲另一位音乐家（两档：句子骨架 / 只给关键词）
        let framesEl = null, framesDim = null;
        const FRAMES = [['<u></u> was born in <u></u>.', 'born in'], ['He / She didn’t <u></u> until <u></u>, but soon <u></u>.', 'until … but soon'], ['In <u></u>, he / she <u></u>.', 'In 19__'], ['<u></u> is considered one of the greatest <u></u>.', 'is considered'], ['His / Her music <u></u>.', 'helped … / encouraged …']];
        const showFrames = (lv) => { framesEl?.remove(); framesDim?.remove(); framesDim = film.el('cp-dim'); framesEl = film.el('cp-frames', FRAMES.map(([f, k]) => `<p>${lv === 1 ? f : `<span class="kw">${k}</span>`}</p>`).join('')); };          // 句子骨架下面压暗，字不跟纸面打架

        // ── 每个画面开始前先把上一个画面的东西收掉
        const clean = () => {
          film.clearAsk(); closePage(); closeMain(); fadeOut(tfEl, 300); tfEl = null; fadeOut(framesEl); framesEl = null; fadeOut(framesDim); framesDim = null;
          for (const off of ticks) off(); ticks.clear();
          title.style.opacity = 0; big.hidden = true; ageTag.hidden = true; years(); bookPage.on = false;
          lightFlames(false); sheets.on = false; for (const T of threads) { T.to = 0; T.k = 0; } poland.g.visible = false; poland.to = 0; crowd.on = false;
          hatsOff(false); sc.lit(0, 0, 0); film.view.liftK = 0.42; film.view.xs = 0;
          ITEMS.lady.inner.userData.pose(0);
        };
        const life = () => { rollTo(ROLL_LIFE, 4, Math.abs(RL.s - ROLL_LIFE) > 3); INK.to = 1e9; };          // 跳章节过来时卷轴直接是展开的样子
        const music = (name, at = 0, vol = 0.85, fade = 1.6) => (name ? film.music(`${MUS}${name}.m4a`, { at, vol, fade }) : film.musicStop(fade));
        // 读到这一句的第 frac 处（按朗读的时间；暂停时按 fallback 秒）再做 fn
        const atFrac = (st, frac, fn, fallback = 4) => {
          const t0 = now(), my = film.state();
          during(() => {
            if (st()) return false;
            const n = film.narr, sh = CH[my.ci].shots[my.si]; let hit;
            if (n && n.playing && sh.s != null) { const c0 = n.cues[sh.s], c1 = n.cues[sh.s + 1] ?? n.dur; hit = (n.t - c0) / Math.max(0.5, c1 - c0) >= frac; } else hit = (now() - t0) / 1000 >= fallback;
            if (hit) { fn(); return false; }
            return true;
          });
        };

        // ── 课本这一页（老师导入的自己那本课本，第 66 页）：开场先是这一页，书页底下那条淡淡的手稿花边推近、化开，变成这卷乐谱
        const bookPage = (() => {
          const m = new THREE.MeshBasicMaterial({ color: 0xc8bfae, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false });          // 压暗一点：白纸不能亮过辉光的门槛
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1450 / 2048, 1), m); mesh.renderOrder = 10; mesh.visible = false; scene.add(mesh);
          const B = { mesh, ok: false, k: 0, t0: 0, on: false };
          B.ready = new Promise((done) => {
            setTimeout(() => done(B.ok), 2500);
            new THREE.TextureLoader().load(assetUrl('/books/yingyu-9s/hi/074.jpg'), (t) => { t.colorSpace = THREE.SRGBColorSpace; m.map = t; m.needsUpdate = true; B.ok = true; done(true); }, undefined, () => done(false));          // 没有导入课本时就跳过这一页
          });
          W.tick(() => {
            if (!B.on || !B.ok) { mesh.visible = false; return; }
            const t = (now() - B.t0) / 1000, push = clamp01((t - 1.8) / 1.6), e = push * push * (3 - 2 * push);
            const fwd = new V3(0, 0, -1).applyQuaternion(camera.quaternion), up = new V3(0, 1, 0).applyQuaternion(camera.quaternion);
            const d = 1.25 - 0.85 * e, hgt = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.92;
            mesh.visible = true; mesh.quaternion.copy(camera.quaternion);
            mesh.position.copy(camera.position).addScaledVector(fwd, d).addScaledVector(up, hgt * 0.36 * e);          // 推向书页下面那条手稿花边
            mesh.scale.setScalar(hgt);
            m.opacity = clamp01(t / 0.6) * (1 - clamp01((t - 2.6) / 0.9));
            if (t > 3.6) B.on = false;
          });
          return B;
        })();

        // ── 画面
        // 读前：先是课本第 66 页，推近书页下面的手稿花边，化开成一卷纸，夜曲响起，纸放开；然后问 1a；1b 人物档案
        const preOpen = (st) => {
          clean(); show(); sc.playOff(); RL.s = 0.4; sc.setRoll(0.4); INK.to = 1e9; film.view.liftK = 0;
          cut(0.2, { el: 20, az: -26, dist: 5.4, h: 0.2 }, 0);
          bookPage.ready.then((fromPage) => {
            if (st()) return;
            bookPage.on = fromPage; bookPage.t0 = now(); music('nocturne', 0, 0.9);
            const lead = fromPage ? 3000 : 0;
            setTimeout(() => { if (!st()) { rollTo(ROLL_LIFE, 2.4); R.drift = 2.3; } }, lead);
            setTimeout(() => { if (!st()) title.style.opacity = 1; }, lead + 2600);
            setTimeout(() => { if (!st()) R.drift = 0.15; }, lead + 17000);
          });
        };
        const pre1a = (st, seq) => { if (!seq) { clean(); show(); life(); cut(24, { el: 30, az: -20, dist: 9.5 }, 0.15); music('nocturne', 20, 0.9); } film.view.liftK = 0; title.style.opacity = 0; film.ask('Have you ever heard the music of Chopin?<br>What do you know about him?', '你听过肖邦的音乐吗？你对他了解多少？', '22%'); };
        const pre1b = () => { clean(); show(); life(); music(null, 0, 0, 3); film.view.liftK = 0; go(22, { el: 40, az: -10, dist: 14 }, 2.4, 0.05); openPage(); };
        const pre1bAll = (st, seq) => { if (!seq || !page) pre1b(); revealPage(); };

        // 第 1 段：卷轴的开头，舒曼坐着看他的谱；后面一排绅士，读到 Hats off 一起摘帽
        const P1a = (st) => { clean(); life(); music(null); show('bd1', 'reader', GENT_KEYS); sc.playTo(1.4, 0); go(2.15, { el: 13, az: -6, dist: 3.9, h: 0.3 }, 2.6, 0.02); atFrac(st, 0.66, () => { hatsOff(true); sfx.chime(); }, 6.5); };

        // 第 2 段：整卷就是他的一生 → 只开过 30 场音乐会（先停）→ 两百多部作品飞起来
        const wide = { el: 40, az: 0, dist: 52, v: 0.4, light: 30 };
        const P2a = (st) => { clean(); life(); music(null); show('village', 'vienna', 'madeleine', PARIS); years(1810, 1849); sc.lit(sOfYear(1810), sOfYear(1849), 1); go(25, wide, 3.2, 0); sc.playTo(sOfYear(1810), 0); setTimeout(() => { if (!st()) sc.playTo(sOfYear(1849), 4); }, 600); };
        const P2b = (st, seq) => { if (!seq) P2a(st); };
        const P2hold = (st, seq) => { if (!seq) P2a(st); years(1810); film.ask('He only gave around ____ concerts.', '他一生只开过大约多少场音乐会？', '16%'); };
        const P2flames = (st, seq) => { if (!seq) P2a(st); film.clearAsk(); lightFlames(true, 110, st); during(() => { if (st()) return false; setBig(`${S.count || 0}`, 'concerts in his lifetime', sc.at(25, 0.3, 2.4)); return S.count < 30; }); };
        const P2works = (st, seq) => { if (!seq) P2a(st); lightFlames(true); big.hidden = true; sheets.on = true; sheets.t0 = now(); setTimeout(() => { if (!st()) { setBig('200+', 'musical works', sc.at(25, 0.3, 3.6)); sfx.shimmer(0.8); } }, 2400); };

        // 第 3 段：村子（1810）→ 16 岁才上音乐学校，很快超过老师 → 1829 维也纳（先停：那年他几岁？）→ 1832 巴黎，往后一生都在巴黎
        const counter = (st, to, label, done, dur) => { ageTag.hidden = false; const t0 = now(); during(() => { if (st()) return false; const a = Math.min(to, Math.floor(clamp01((now() - t0 - 400) / (dur * 1000)) * to)); ageTag.el.querySelector('b').textContent = a; ageTag.el.querySelector('i').textContent = a >= to ? done : label; if (a >= to) { sfx.chime(); return false; } return true; }); };
        const P3a = () => { clean(); life(); music(null); show('village'); years(1810); sc.playTo(sOfYear(1810), 1.2); go(sOfYear(1810) + 0.5, { el: 22, az: -10, dist: 3.8, h: 0.25 }, 2.8, 0.04); };
        const P3b = (st) => {
          clean(); life(); show('village', 'school', 'student'); years(1810, 1826); sc.playTo(sOfYear(1810), 0); setTimeout(() => { if (!st()) sc.playTo(sOfYear(1826), 3.4); }, 200);
          counter(st, 16, 'age', 'music school', 3.4);
          go(sOfYear(1826) + 1.2, { el: 18, az: -12, dist: 5.2, h: 0.3 }, 3.4, 0.02);
          atFrac(st, 0.62, () => { tTeach.to = 1; tChopin.to = 1; }, 4);
        };
        const P3c = (st) => { clean(); life(); show('school', 'vienna'); years(1826, 1829); sc.playTo(sOfYear(1829), 2.2); go(sOfYear(1829) + 0.9, { el: 20, az: -12, dist: 4.6, h: 0.35 }, 2.8, 0.03); sc.lit(sOfYear(1829) - 0.6, sOfYear(1829) + 0.6, 0.7); atFrac(st, 0.55, () => sc.lit(sOfYear(1829) - 2.6, sOfYear(1829) + 3.4, 1), 2.4); };
        const P3hold = (st, seq) => { if (!seq) P3c(st); film.ask('In 1829, Chopin was ____ years old.', '1829 年肖邦几岁？', '11%'); };
        const P3age = (st, seq) => {
          if (!seq) P3c(st); film.clearAsk(); years(1810, 1829); show('village', 'school', 'vienna'); sc.lit(sOfYear(1810), sOfYear(1829), 1);
          go((sOfYear(1810) + sOfYear(1829)) / 2, { el: 48, az: 0, dist: 34, v: 0.3, light: 16 }, 2.6, 0);
          sc.playTo(sOfYear(1810), 0); setTimeout(() => { if (!st()) sc.playTo(sOfYear(1829), 3); }, 400);
          const t0 = now(), mid = sc.at((sOfYear(1810) + sOfYear(1829)) / 2, 0.3, 3.2);
          during(() => { if (st()) return false; const a = Math.min(19, Math.floor(clamp01((now() - t0 - 400) / 3000) * 19)); setBig(`${a}`, a >= 19 ? 'years old in 1829 · not a child' : 'years old', mid); if (a >= 19) { sfx.chime(); return false; } return true; });
        };
        const P3d = (st) => { clean(); life(); show('vienna', PARIS); years(1829, 1832, 1849); sc.playTo(sOfYear(1832), 2); go(sOfYear(1832) + 0.6, { el: 22, az: -14, dist: 4.6, h: 0.3 }, 2.6, 0.05); atFrac(st, 0.45, () => { sc.lit(sOfYear(1832), sOfYear(1849), 1); go(sOfYear(1840.5), { el: 34, az: -6, dist: 17, light: 10 }, 4.2, 0.02); }, 3.2); };

        // 第 4 段：巴黎，弹琴的他 → 教学生的他 → 把整个灵魂放进去（琴声里谱线发亮）→ 这条建议今天还在（卷轴往后展开到今天的钢琴家）
        const P4a = (st) => { clean(); life(); show(PARIS, 'pianist'); music(null); sc.playTo(sOfYear(1838.6), 1.2); go(sOfYear(1839) + 0.3, { el: 14, az: -8, dist: 3.6, h: 0.28 }, 2.6, 0.03); atFrac(st, 0.5, () => popNow('lesson'), 2.6); };
        const P4b = () => { clean(); life(); show(PARIS, 'pianist', 'lesson'); music('nocturne', 34, 0.7); sc.playTo(sOfYear(1839.6) + 0.5, 1); go(sOfYear(1839.6) + 0.5, { el: 12, az: -12, dist: 2.6, h: 0.24 }, 2.2, 0.02); sc.lit(sOfYear(1839.6) - 0.4, sOfYear(1839.6) + 1.6, 1); };
        const P4c = () => { clean(); rollTo(ROLL_TODAY1, 3.4); INK.to = 1e9; show(PARIS, 'pianist', 'lesson', 'bd7', 'concert'); music('nocturne', 34, 0.6); sc.playTo(53.6, 5); tAdvice.to = 1; go(47.5, { el: 26, az: -10, dist: 15, h: 0.4, light: 9 }, 3.6, 0.2); };

        // 第 5 段：民间音乐（村边的乐手），台子上的人往下看 → 成了他音乐的特点（金线从村子流到巴黎）→ 有价值的艺术（台上的人转过身来）
        const FOLK = ['village', 'bd5', 'fiddler', 'piper', 'dancers', 'stage', 'lady'];
        const P5a = () => { clean(); life(); music(null); show(FOLK); go(sOfYear(1810) + 3.6, { el: 16, az: -10, dist: 4.4, h: 0.3 }, 2.8, 0.03); sc.playTo(sOfYear(1810) + 2.8, 1.2); };
        const P5b = () => { clean(); life(); music('polonaise', 0, 0.75); show(FOLK, PARIS, 'pianist'); tFolk.to = 1; go(sOfYear(1823), { el: 40, az: -8, dist: 22, light: 12 }, 3.6, 0.6); sc.playTo(sOfYear(1838.6), 6); };
        const P5c = (st) => { clean(); life(); music('polonaise', 10, 0.75); show(FOLK); go(sOfYear(1810) + 3.8, { el: 18, az: -10, dist: 4.2, h: 0.3 }, 2.6, 0.02); sc.lit(sOfYear(1810) + 2, sOfYear(1810) + 4.2, 1); atFrac(st, 0.55, () => { ITEMS.lady.inner.userData.pose(1); sfx.chime(); }, 1.6); };

        // 第 6 段：POLAND 被撕成三块 → 我们是我们自己的人民（金线连着三块）→ 撑过艰难的年月 → 今天，肖邦的国度（三块合上）
        const P6base = (apart = 1) => { clean(); life(); show('village', 'walkers'); poland.g.visible = true; poland.to = apart; };
        const P6a = (st) => { P6base(1); music('polonaise', 20, 0.7); go(polAt, { el: 8, az: -6, dist: 4.6, h: 1.0, light: 4 }, 2.6, 0); setTimeout(() => { if (!st()) sfx.crackle(1.2); }, 600); };
        const P6b = () => { P6base(1); music('polonaise', 30, 0.8); polThreads.forEach((T, i) => setTimeout(() => { T.to = 1; }, i * 160)); go(polAt, { el: 8, az: -6, dist: 4.4, h: 1.0, light: 4 }, 1.6, 0); };
        const P6c = () => { P6base(1); music('polonaise', 40, 0.8); polThreads.forEach((T) => { T.to = 1; T.k = 1; }); show('village', 'walkers', 'fiddler', 'piper', 'dancers'); go(polAt + 0.6, { el: 12, az: -16, dist: 5.2, h: 0.5, light: 5 }, 2.2, 0.08); };
        const P6d = (st) => { P6base(0); music('polonaise', 50, 0.8); polThreads.forEach((T) => { T.to = 1; T.k = 1; }); go(polAt, { el: 6, az: -4, dist: 4.4, h: 1.0, light: 4 }, 2, 0); setTimeout(() => { if (!st()) sfx.shimmer(1); }, 900); };

        // 第 7 段：39 岁，墨迹停在 1849（先停：多少人来送他？）→ 成千上万的光聚过来 → 今天全世界还在听（卷轴接着展开）→ 学校、钢琴家、电影电视、老老少少
        const P7a = (st) => { clean(); rollTo(ROLL_LIFE); show(PARIS, 'madeleine'); years(1849); music('funeral', 0, 0.85, 2.4); sc.playTo(sOfYear(1849), 2.4); setTimeout(() => { if (!st()) INK.to = sOfYear(1849) + 0.1; }, 1800); go(sOfYear(1849) + 0.3, { el: 16, az: -12, dist: 4.4, h: 0.3 }, 2.8, 0.02); };
        const P7hold = (st, seq) => { if (!seq) P7a(st); film.ask('____ of people travelled from faraway countries to attend his funeral.', '有多少人从遥远的国家赶来参加他的葬礼？', '14%'); };
        const P7crowd = (st, seq) => { if (!seq) P7a(st); film.clearAsk(); INK.to = sOfYear(1849) + 0.1; crowd.on = true; crowd.t0 = now(); go(sOfYear(1849), { el: 34, az: -16, dist: 16, h: 0.3, light: 8 }, 4.5, 0.02); setTimeout(() => { if (!st()) setBig('thousands', 'travelled from faraway countries', sc.at(sOfYear(1849), 0.4, 2.2)); }, 5200); };
        const P7b = () => { clean(); INK.to = sOfYear(1849) + 0.1; rollTo(TOTAL - 0.2, 3.2); show('madeleine', 'bd7', 'concert'); music('nocturne', 0, 0.75, 2.4); sc.lit(50, TOTAL, 1); sc.playTo(TOTAL - 1, 7); go(57, { el: 38, az: -8, dist: 20, light: 12 }, 4, 0.12); };
        const P7c = (st) => {
          clean(); INK.to = sOfYear(1849) + 0.1; rollTo(TOTAL - 0.2, 6, RL.s < 56); show('madeleine', 'bd7'); music('nocturne', 12, 0.7); sc.lit(50, TOTAL, 1);
          cut(55.5, { el: 16, az: -10, dist: 3.6, h: 0.24 }, 0.05);
          [['students', 57.2, 0.02], ['concert', 53.6, 0.27], ['tv', 61.0, 0.52], ['listeners', 64.8, 0.76]].forEach(([k, s, f]) => atFrac(st, f, () => { popNow(k); go(s, { el: 16, az: -10, dist: 3.4, h: 0.24 }, 1.4, 0.05); }, 0.3 + f * 7));          // 读到哪个短语，哪个立起来
        };

        // 讨论（1e）
        const T1 = () => { clean(); life(); show('village', 'walkers'); poland.g.visible = true; poland.to = 0; polThreads.forEach((T) => { T.to = 1; T.k = 1; }); music(null); film.view.liftK = 0; go(polAt, { el: 10, az: -8, dist: 6, h: 0.9 }, 2.4, 0.03); film.ask('What did Chopin’s music bring to<br>his nation and the world?', '肖邦的音乐给他的国家和世界带来了什么？', '14%'); };
        const T2 = () => { clean(); INK.to = sOfYear(1849) + 0.1; rollTo(TOTAL - 0.2, 4, true); show('bd7', 'concert', 'students', 'tv', 'listeners'); music(null); film.view.liftK = 0; sc.lit(50, TOTAL, 1); go(60, { el: 30, az: -6, dist: 16 }, 2.6, 0.05); film.ask('Do you know any other inspiring musicians?<br>Tell his or her story.', '你还知道哪些鼓舞人心的音乐家？讲讲他（她）的故事。', '16%'); };
        const T2f = (lv) => () => { T2(); showFrames(lv); };          // 问题留在上面，下面是句子骨架

        // 复述：整卷总览，点一处回到那一幕
        const RETELL = [
          { k: 'p1', s: 0, at: 2.4, t: 'Hats off, gentlemen!', dy: -64 }, { k: 'p3', s: 0, at: sOfYear(1810), t: 'a village in Poland', z: '1810', dn: true },
          { k: 'p3', s: 1, at: sOfYear(1826), t: 'music school at 16', z: '1826', dy: -30 }, { k: 'p3', s: 2, at: sOfYear(1829) + 0.9, t: 'Vienna', z: '1829', dn: true },
          { k: 'p3', s: 3, at: sOfYear(1833), t: 'Paris', z: '1832' }, { k: 'p4', s: 1, at: sOfYear(1839.6) + 0.5, t: 'piano teacher' },
          { k: 'p5', s: 0, at: sOfYear(1810) + 3.4, t: 'Polish folk music', dy: -14 }, { k: 'p6', s: 0, at: polAt + 1.2, t: 'a nation divided up', dn: true, dy: 56 },
          { k: 'p7', s: 0, at: sOfYear(1849) + 0.25, t: 'his funeral', z: '1849' }, { k: 'p7', s: 1, at: 60, t: 'today' },
        ];
        const nodes = RETELL.map((n) => { const t = W.tag(`<div class="cp-node${n.dn ? ' dn' : ''}">${n.t}${n.z ? `<small>${n.z}</small>` : ''}</div>`, sc.at(n.at, 0.2, 0.3), { dy: n.dy || 0 }); t.hidden = true; t.el.style.pointerEvents = 'auto'; t.el.addEventListener('click', () => film.retellAt(n.k, n.s)); return t; });          // 挤在一起的几处，标签分到上下两边
        const retellShot = (st) => { clean(); film.exitRetell(); rollTo(TOTAL - 0.2); INK.to = sOfYear(1849) + 0.1; show('village', 'school', 'vienna', PARIS, 'madeleine', 'reader', 'concert', 'students', 'tv', 'listeners'); music(null); film.view.liftK = 0; sc.lit(0, TOTAL, 0.5); const mid = sc.at(TOTAL / 2 - 2, 0, 0); go(TOTAL / 2 - 2, { fixed: { tgt: mid, pos: mid.clone().add(new V3(0, 40, 52)) }, light: 44 }, 3, 0); setTimeout(() => { if (!st()) nodes.forEach((t) => { t.hidden = false; }); }, 1600); };

        // 判断的每一句回到它说的那一幕（不放朗读）
        const tfScene = (i) => {
          clean(); music(null); film.view.liftK = 0;
          if (i === 0) { life(); show('bd1', 'reader', GENT_KEYS); go(2.0, { el: 14, az: -8, dist: 3.4, h: 0.32 }, 2, 0.02); setTimeout(() => hatsOff(true), 1600); }
          else if (i === 1) { life(); show('village', 'vienna', 'madeleine', PARIS); sc.lit(sOfYear(1810), sOfYear(1849), 1); go(25, wide, 2.4, 0); lightFlames(true); }
          else if (i === 2) { life(); show('village', 'school', 'vienna'); years(1810, 1829); sc.lit(sOfYear(1810), sOfYear(1829), 1); go((sOfYear(1810) + sOfYear(1829)) / 2, { el: 48, az: 0, dist: 34, v: 0.3, light: 16 }, 2.4, 0); }
          else if (i === 3) { life(); show(FOLK); go(sOfYear(1810) + 3.8, { el: 18, az: -10, dist: 4.2, h: 0.3 }, 2.2, 0.02); }
          else { rollTo(ROLL_LIFE); INK.to = sOfYear(1849) + 0.1; show(PARIS, 'madeleine'); crowd.on = true; crowd.t0 = now() - 12000; go(sOfYear(1849), { el: 34, az: -16, dist: 16, h: 0.3, light: 8 }, 2.4, 0.02); }
        };

        const CH = [
          { k: 'pre', name: '读前', leave: closePage, shots: [{ run: preOpen }, { run: pre1a }, { run: pre1b }, { run: pre1bAll }] },
          { k: 'p1', name: '第1段', audio: true, shots: [{ s: 0, run: P1a }] },
          { k: 'p2', name: '第2段', audio: true, shots: [{ s: 0, run: P2a }, { s: 1, run: P2b }, { hold: true, lit: [1], run: P2hold }, { lit: [1], run: P2flames }, { s: 2, run: P2works }] },
          { k: 'p3', name: '第3段', audio: true, shots: [{ s: 0, run: P3a }, { s: 1, run: P3b }, { s: 2, run: P3c }, { hold: true, lit: [2], run: P3hold }, { lit: [2], run: P3age }, { s: 3, run: P3d }] },
          { k: 'p4', name: '第4段', audio: true, shots: [{ s: 0, run: P4a }, { s: 1, run: P4b }, { s: 2, run: P4c }] },
          { k: 'p5', name: '第5段', audio: true, shots: [{ s: 0, run: P5a }, { s: 1, run: P5b }, { s: 2, run: P5c }] },
          { k: 'p6', name: '第6段', audio: true, shots: [{ s: 0, run: P6a }, { s: 1, run: P6b }, { s: 2, run: P6c }, { s: 3, run: P6d }] },
          { k: 'p7', name: '第7段', audio: true, shots: [{ s: 0, run: P7a }, { hold: true, lit: [0], run: P7hold }, { lit: [0], run: P7crowd }, { s: 1, run: P7b }, { s: 2, run: P7c }] },
          { k: 'main', name: '大意', leave: closeMain, shots: [{ run: () => { clean(); life(); show(); music(null); film.view.liftK = 0; go(25, wide, 2.4, 0); openMain(false, false); } }, { run: () => { clean(); life(); film.view.liftK = 0; go(25, wide, 0.1, 0); openMain(true, false); } }, { run: () => { clean(); life(); film.view.liftK = 0; go(25, wide, 0.1, 0); openMain(true, true); } }] },
          { k: 'tf', name: '判断', shots: TF.flatMap((d, i) => [{ run: () => { tfScene(i); tfShow(i, false); } }, { run: (st, seq) => { if (!seq) tfScene(i); tfShow(i, true); } }]) },
          { k: 'talk', name: '讨论', shots: [{ run: T1 }, { run: T2 }, { run: T2f(1) }, { run: T2f(2) }] },
          { k: 'retell', name: '复述', leave: () => nodes.forEach((t) => { t.hidden = true; }), shots: [{ run: retellShot }] },
        ];

        const film = readingFilm(W, { TEXT, REFS, ANAT, audio: AUD, sfx, chapters: CH, retellBack: '回到卷轴' });
        film.setRetellChapter('retell');
        film.el('rf-credit', '纸：肖邦《英雄》波兰舞曲 Op. 53 亲笔手稿（公有领域）· 录音：Frank Levy、Luke Faulkner 等（公有领域 / CC0）· 人物：AI 生成');

        S.film = film; S.sc = sc; S.ITEMS = ITEMS; S.go = go; S.viewOf = viewOf; S.sOfYear = sOfYear; S.R = R; S.poland = poland; S.crowd = crowd; S.RL = RL;
        S.jumpTo = (c, s = 0) => film.enter(c, s);
        film.start();
      },
      dispose() { S.film?.dispose(); W?.dispose(); style?.remove(); },
      update() {},
      debug: { get S() { return S; }, get at() { return S.film?.state(); }, go: (c, s) => S.jumpTo?.(c, s), view: (s, o) => { S.R.from = null; S.R.s = s; S.R.o = o || {}; S.R.drift = 0; }, qa: [{ name: '读前', run: () => {}, wait: 3 }, { name: '第 3 段', run: () => S.jumpTo(3, 0), wait: 4 }, { name: '第 7 段', run: () => S.jumpTo(7, 2), wait: 6 }] },
    };
  },
};
