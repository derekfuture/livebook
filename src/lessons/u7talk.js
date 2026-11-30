// 英语 九年级上册 Unit 7 Feel the Rhythm · Section A 1a–1d 听说 What do you like about music?（课本第 62 页，PDF 第 70 页；听力原文第 101 页）。
// 单元大问题 Why do we need music?；这一节对应单元目标 1（谈论不同种类的音乐）和目标 2（用定语从句描述音乐）。
// 形式（作者选定“话筒在你手里”）：新年音乐会前的学校走廊，冬天下午逆光；全班就是拿话筒做采访的 Han Lin，四个同学是逆光的剪影。
//   听说是第一人称在现场：英语先到、画面后到。每个人说到关键的那几个词，画面就停住（子弹时间：颜色退掉、世界停下、镜头慢慢绕），
//   答案只在声音里；老师按下一步才揭晓：颜色和那种音乐一起回来，那个人当场做出 that 后面那半句（跳舞、跟着拍子点头、摆手说不、跟着唱）。
//   1a：走廊里三间教室在排练，门关着只听见声音，说出是哪种音乐，门才开（门的顺序就是课本的 A、B、C 三张图）。
//   1b：第一遍整段听，音乐种类的词在字幕里先盖着；听完在手里的调查表上勾出提到了哪几种。
//   1c：第二遍一句一句听，四处停住；调查表上的表格跟着揭晓填上。
//   1d：话筒转过来对着全班。调查表上是今天听到的几种 music that…，学生说了哪种，老师点哪一行，走廊里就响起哪种，四个人跟着动。
//   最后回到这一节的问题 What do you like about music? 和单元大问题。
// 声音：对话是本机用 Kokoro 合成的（public/audio/yingyu-9s/u7a/local，已 gitignore，不上线）；音乐现在是 Web Audio 合成的占位（kit/u7music.js），等录音获准下载再换。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildCorridor, HALF, END } from './kit/u7corridor.js';
import { u7music } from './kit/u7music.js';
import { createSfx } from './kit/sfx.js';
import { assetUrl } from './kit/assetUrl.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const IMG = '/english/u7a/';
const AUD = '/audio/yingyu-9s/u7a/local/';
const META = {
  clarice: { W: 1436, H: 900, foot: 894.1, bodyH: [802.6, 776.0, 726.9, 888.2], frames: [{ x: 0.0, w: 254.7, cx: 124.4 }, { x: 254.7, w: 405.2, cx: 148.0 }, { x: 660.0, w: 338.3, cx: 183.4 }, { x: 998.3, w: 437.7, cx: 175.6 }] },
  jack: { W: 1210, H: 884, foot: 878.0, bodyH: [872.0, 800.0, 843.0, 812.0], frames: [{ x: 0.0, w: 272.0, cx: 132.5 }, { x: 272.0, w: 303.0, cx: 143.5 }, { x: 575.0, w: 372.0, cx: 171.5 }, { x: 947.0, w: 263.0, cx: 131.0 }] },
  debbie: { W: 1298, H: 772, foot: 766.0, bodyH: [759.0, 755.0, 732.0, 728.0], frames: [{ x: 0.0, w: 190.0, cx: 94.5 }, { x: 190.0, w: 238.0, cx: 120.0 }, { x: 428.0, w: 352.0, cx: 124.0 }, { x: 780.0, w: 518.0, cx: 199.0 }] },
  tengfei: { W: 1387, H: 900, foot: 893.8, bodyH: [886.9, 869.0, 875.0, 887.9], frames: [{ x: 0.0, w: 246.6, cx: 122.3 }, { x: 246.6, w: 288.3, cx: 139.7 }, { x: 534.9, w: 448.4, cx: 248.6 }, { x: 983.3, w: 403.7, cx: 188.4 }] },
  perf1a: { W: 1474, H: 809, foot: 803.0, bodyH: [714.0, 635.0, 789.0], frames: [{ x: 0.0, w: 323.0, cx: 156.5 }, { x: 323.0, w: 636.0, cx: 321.5 }, { x: 959.0, w: 515.0, cx: 254.0 }] },
  story: { W: 1336, H: 895, foot: 889.0, bodyH: [883.0, 718.0], frames: [{ x: 0.0, w: 863.0, cx: 561.5 }, { x: 863.0, w: 473.0, cx: 267.5 }] },
};

// 听力原文（课本第 101 页，我们自己排的字）：{ } 里是只在声音里给的词（揭晓前字幕上只留一道光），key 是画面停住的那个词
const WHO = { han: 'Han Lin', teng: 'Teng Fei', clar: 'Clarice', jack: 'Jack', deb: 'Debbie' };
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
// 1c 的表格（课本）：最喜欢的音乐、评论里的空
const TABLE = [
  { k: 'tengfei', name: 'Teng Fei', fav: 'folk', note: 'likes traditional music that ', blank: 'tells a story' },
  { k: 'clarice', name: 'Clarice', fav: 'rock', note: 'likes music that she can dance to', blank: '' },
  { k: 'jack', name: 'Jack', fav: 'rap', note: 'needs music that has a strong ', blank: 'rhythm' },
  { k: 'debbie', name: 'Debbie', fav: 'pop', note: 'is not that into ', blank: 'rap', note2: 'prefers music that she can sing along to' },
];
const KINDS = ['classical', 'folk', 'pop', 'jazz', 'rock', 'rap'];
const SAID = ['folk', 'rock', 'rap', 'pop'];
// 1d：今天听到的几种 music that…（加上课本 1d 的例句），点一行就响起那种音乐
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
.tk-sub .who{font:italic 500 clamp(14px,1.1vw,19px)/1.4 Georgia,serif;color:rgba(255,214,160,.9);letter-spacing:.02em;margin-bottom:6px;text-shadow:0 1px 10px rgba(0,0,0,.8)}
.tk-sub .en{font:400 clamp(22px,2.05vw,36px)/1.45 Georgia,"Times New Roman",serif;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.75);pointer-events:auto;cursor:pointer}
.tk-sub .en .m{display:inline-block;position:relative;color:transparent;transition:color .6s}
.tk-sub .en .m::after{content:"";position:absolute;left:4%;right:4%;bottom:.16em;height:3px;border-radius:2px;background:#ffd59a;box-shadow:0 0 10px rgba(255,200,120,.9);transition:opacity .6s}
.tk-sub .en .m.on{color:#ffcf86}
.tk-sub .en .m.on::after{opacity:0}
.tk-sub .zh{font:500 clamp(14px,1.1vw,18px)/1.6 "PingFang SC",sans-serif;color:rgba(244,239,230,.84);margin-top:8px;text-shadow:0 1px 10px rgba(0,0,0,.85)}
.tk-sub:not(.zhon) .zh{display:none}
.tk-sub .fr{font:400 clamp(24px,2.3vw,40px)/1.5 Georgia,serif;color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.8)}
.tk-sub .fr u{text-decoration:none;display:inline-block;min-width:5em;border-bottom:3px solid rgba(255,213,154,.85);margin:0 .15em}
.tk-sub .fr i{color:#ffcf86;font-style:normal}
.tk-scrim{position:absolute;left:0;right:0;bottom:0;height:34vh;z-index:3;pointer-events:none;background:linear-gradient(to top,rgba(6,4,2,.78),rgba(6,4,2,.35) 55%,rgba(6,4,2,0));transition:opacity .6s}
.tk-ask{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:4;text-align:center;pointer-events:none;width:max-content;max-width:86vw;animation:tk-in 1.1s ease-out both}
.tk-ask .q{font:600 clamp(30px,3.3vw,56px)/1.25 Georgia,serif;color:#fff;text-shadow:0 2px 26px rgba(0,0,0,.85)}
.tk-ask .zh{font:500 clamp(14px,1.15vw,19px)/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.85);margin-top:8px;text-shadow:0 1px 10px rgba(0,0,0,.8)}
@keyframes tk-in{from{opacity:0;transform:translate(-50%,14px)}}
.tk-name{transform:translate(-50%,-100%);text-align:center;font:italic 600 clamp(22px,2vw,34px)/1.2 Georgia,serif;color:#ffe2b0;text-shadow:0 1px 3px rgba(0,0,0,.9),0 2px 18px rgba(0,0,0,.95),0 0 30px rgba(0,0,0,.7);white-space:nowrap;animation:tk-fade 1s ease-out both;pointer-events:none}
.tk-name small{display:block;font:italic 400 clamp(15px,1.25vw,21px)/1.5 Georgia,serif;color:#fff8ee;text-align:center;margin-top:2px}
.tk-why{transform:translate(-50%,-100%);font:italic 500 clamp(17px,1.4vw,24px)/1.3 Georgia,serif;color:#ffe2b0;text-shadow:0 1px 12px rgba(0,0,0,1),0 0 3px rgba(0,0,0,.9);white-space:nowrap;text-align:center;animation:tk-fade 1.2s ease-out both;pointer-events:none}
.tk-why.tk-foot{transform:translate(-50%,6px);font-size:clamp(19px,1.75vw,30px);line-height:1.2;color:#fff3df;padding:.5em 1.4em;background:radial-gradient(ellipse at 50% 55%,rgba(8,5,2,.62),rgba(8,5,2,.35) 45%,rgba(8,5,2,0) 72%);text-shadow:0 0 2px rgba(0,0,0,.95),0 0 12px rgba(0,0,0,.9),0 0 26px rgba(0,0,0,.8),0 0 44px rgba(0,0,0,.6)}
.tk-why.tk-foot b{color:rgba(255,226,176,.9)}
.tk-why.tk-foot b{font-size:clamp(11px,.85vw,14px)}
.tk-why b{display:block;font:600 11px/1.5 "PingFang SC",sans-serif;font-style:normal;letter-spacing:.12em;color:rgba(255,255,255,.6);text-transform:uppercase}
@keyframes tk-fade{from{opacity:0}}
.tk-ctl{position:absolute;right:24px;bottom:22px;z-index:6;display:flex;align-items:center;gap:2px;padding:5px;border-radius:30px;background:rgba(10,8,6,.5);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:opacity .6s}
.tk-ctl button{height:40px;min-width:40px;padding:0 13px;border-radius:20px;border:0;background:none;color:rgba(255,255,255,.88);font:500 14px "PingFang SC",sans-serif;cursor:pointer;white-space:nowrap}
.tk-ctl button:hover{background:rgba(255,255,255,.1)}
.tk-ctl button:disabled{opacity:.28;cursor:default;background:none}
.tk-ctl .nx{background:rgba(255,255,255,.14);color:#fff;font-weight:600;padding:0 18px}
.tk-ctl .nx.wait{background:#ffcf86;color:#1a1206;animation:tk-go 1.8s ease-in-out infinite}
@keyframes tk-go{50%{box-shadow:0 0 0 6px rgba(255,207,134,.18)}}
.tk-ctl b{display:inline-block;width:12px;text-align:center;margin-right:6px;font-weight:600}
.tk-chap{position:absolute;left:50%;top:16px;transform:translateX(-50%);z-index:6;display:flex;gap:1px;transition:opacity .6s}
.tk-chap button{border:0;background:none;color:rgba(244,239,230,.6);font:500 13px/1 "PingFang SC",Georgia,sans-serif;padding:9px 10px;cursor:pointer;border-radius:16px;white-space:nowrap}
.tk-chap button:hover{color:#fff}
.tk-chap button.on{color:#ffcf86;background:rgba(255,255,255,.08)}
.ew-root .ew-top{transition:opacity .6s}
.ew-root.tk-idle .ew-top,.ew-root.tk-idle .tk-ctl,.ew-root.tk-idle .tk-chap{opacity:0;pointer-events:none}
.ew-root.tk-idle{cursor:none}
.tk-note{position:absolute;left:24px;bottom:10px;z-index:4;max-width:calc(100vw - 440px);font:11px/1.45 "PingFang SC",sans-serif;color:rgba(255,255,255,.34);pointer-events:none}
`;

export default {
  id: 'u7talk',
  fig: 'Section A 1a',
  title: 'Feel the Rhythm：话筒在你手里',
  flow: 'explore',
  ask: 'What do you like about music?',
  need: '答案只在声音里，听懂了，世界才动起来。',
  conclusion: { crops: [{ page: 70, rect: [40, 40, 480, 600] }], quote: 'I like music that I can dance to.', src: '课本 · Unit 7 Section A 1b–1d' },

  create() {
    const group = new THREE.Group();
    let W = null, style = null;
    const S = {};
    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        W = englishWorld(u, { crumb: '人教版 英语 九年级上册 · Unit 7 Feel the Rhythm', title: 'What do you like about music? · Section A 1a–1d', unit: '', director: false, exposure: 0.92, bloom: { strength: 0.32, radius: 0.45, threshold: 0.92 }, vignette: 0.4, grain: 0.03 });
        style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
        const { camera, scene, root } = W;
        const V3 = THREE.Vector3;
        camera.near = 0.05; camera.far = 80; camera.fov = 44; camera.updateProjectionMatrix();
        scene.add(camera);
        const C = buildCorridor(W);
        const sfx = createSfx();
        const ac = sfx.ctx || new (window.AudioContext || window.webkitAudioContext)();
        // 录音片段（各 25 秒，见 public/english/u7a/CREDITS.md）；速度和第一拍是从片段里量出来的。江河水是散板，没有固定拍子，给它一个固定的钟（每分钟 100 下），滕飞每 2.4 秒换一下姿势，慢慢摇
        const MUSIC = IMG + 'music/';
        const mus = u7music(ac, ac.destination, { rec: {
          rock: { url: assetUrl(MUSIC + 'rock.m4a'), bpm: 129.0, beat0: 0.081 },
          rap: { url: assetUrl(MUSIC + 'rap.m4a'), bpm: 80.0, beat0: 0.708 },
          pop: { url: assetUrl(MUSIC + 'pop.m4a'), bpm: 99.95, beat0: 0.557 },
          lyrics: { url: assetUrl(MUSIC + 'pop.m4a'), bpm: 99.95, beat0: 0.557 },          // 1d 的 has beautiful lyrics：同一首有歌词的 Harmony
          folk: { url: assetUrl(MUSIC + 'folk.m4a'), bpm: 100, beat0: 0 },
          opera: { url: assetUrl(MUSIC + 'opera.m4a') },
          pingtan: { url: assetUrl(MUSIC + 'pingtan.m4a') },
        } });
        const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; root.append(e); return e; };

        // ── 时间：子弹时间时世界停下（浮尘、人的动作），镜头还在慢慢绕
        const T = { k: 1, to: 1 };
        W.tick((dt) => { T.k += (T.to - T.k) * Math.min(1, dt * 6); C.dustT.s = T.k; });

        // ── 子弹时间的画面：颜色退掉、偏冷、暗角重一点
        const freezePass = new ShaderPass({
          uniforms: { tDiffuse: { value: null }, uF: { value: 0 } },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `uniform sampler2D tDiffuse; uniform float uF; varying vec2 vUv;
            void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
              vec3 g = vec3(l) * vec3(0.93, 0.97, 1.06); g = (g - 0.5) * 1.12 + 0.5;
              vec2 q = vUv - 0.5; float v = smoothstep(0.85, 0.3, length(q));
              c.rgb = mix(c.rgb, g * mix(0.78, 1.0, v), uF); gl_FragColor = c; }`,
        });
        W.composer.insertPass(freezePass, 2);
        const FZ = { v: 0, to: 0 };
        W.tick((dt) => { FZ.v += (FZ.to - FZ.v) * Math.min(1, dt * (FZ.to > FZ.v ? 7 : 2.6)); freezePass.uniforms.uF.value = FZ.v; });

        // ── 四个同学（从左到右：滕飞、克拉丽斯、杰克、黛比），站在窗前逆光里
        const P = {
          tengfei: C.person('tengfei', IMG + 'tengfei.png', META.tengfei, { x: -1.5, z: -3.25, h: 1.7 }),
          clarice: C.person('clarice', IMG + 'clarice.png', META.clarice, { x: -0.42, z: -2.85, h: 1.6 }),
          jack: C.person('jack', IMG + 'jack.png', META.jack, { x: 0.68, z: -3.15, h: 1.74 }),
          debbie: C.person('debbie', IMG + 'debbie.png', META.debbie, { x: 1.62, z: -2.95, h: 1.6 }),
        };
        P.clarice.mat.userData.u.uRim.value = 0;          // 她的剪影边上那圈亮边像描了一道白线，去掉
        const PK = Object.keys(P);
        const head = (k) => new V3(P[k].g.position.x, 1.32, P[k].g.position.z);
        const showPeople = (on) => PK.forEach((k) => { P[k].g.visible = on; });
        // 动作：每个人一个“正在做什么”；跟着音乐的拍子换姿势
        const ACT = { tengfei: 'idle', clarice: 'idle', jack: 'idle', debbie: 'idle' };
        const bob = { tengfei: 0, clarice: 0, jack: 0, debbie: 0 };
        const BASEX = Object.fromEntries(PK.map((k) => [k, P[k].g.position.x])); let noT = 0, tNow = 0; W.tick((dt, t) => { tNow = t; });
        const act = (k, a) => { ACT[k] = a; if (a === 'no') noT = tNow; const p = P[k]; if (a === 'idle') p.set(0); else if (a === 'no') p.set(1); else if (a === 'slump') p.set(3); else if (a === 'point') p.set(2); };
        const calm = () => PK.forEach((k) => act(k, 'idle'));
        mus.onBeat((i, kind) => {
          if (T.to < 0.5) return;
          const b = (k, f, amt = 0.035) => { P[k].set(f); bob[k] = amt; };
          if (ACT.clarice === 'dance') b('clarice', 1 + (i % 3), 0.05);
          if (ACT.clarice === 'bounce' && i % 2 === 0) b('clarice', i % 4 === 0 ? 1 : 3, 0.03);
          if (ACT.jack === 'nod') b('jack', i % 2 ? 2 : 1, 0.04);
          if (ACT.debbie === 'sing' && i % 2 === 0) b('debbie', i % 4 === 0 ? 2 : 3, 0.02);
          if (ACT.tengfei === 'sway' && i % 4 === 0) b('tengfei', i % 8 === 0 ? 1 : 3, 0.015);
          for (const k of PK) if (ACT[k] === 'beat') bob[k] = 0.02;
        });
        W.tick((dt, t) => {
          for (const k of PK) {
            bob[k] *= Math.exp(-dt * 9 * T.k);
            const p = P[k];
            p.mesh.position.y = -(META[k].H - META[k].foot) * (p.mesh.scale.y / META[k].H) + bob[k] * Math.sin(Math.min(1, bob[k] * 30) * 3.1);
            p.g.position.x = BASEX[k] + (ACT[k] === 'no' ? Math.sin(t * 16) * 0.025 * Math.max(0, 1 - (t - noT) / 1.6) * T.k : 0);
            p.g.rotation.z = (ACT[k] === 'sway' || ACT[k] === 'sing' ? Math.sin(t * 1.4 + k.length) * 0.025 : 0) * T.k;
          }
        });

        // ── 话筒（第一人称，我们自己的手）：平时朝前指着说话的人；1d 转过来对着全班
        const loadT = (u) => { const t = new THREE.TextureLoader().load(assetUrl(u)); t.colorSpace = THREE.SRGBColorSpace; return t; };
        const micM = new THREE.MeshBasicMaterial({ map: loadT(IMG + 'mic_fwd.png'), transparent: true, depthTest: false, depthWrite: false, fog: false, color: 0x9a8676 });
        const mic = new THREE.Mesh(new THREE.PlaneGeometry(1.05 * 0.2, 0.973 * 0.2), micM); mic.renderOrder = 10; camera.add(mic);
        const youM = new THREE.MeshBasicMaterial({ map: loadT(IMG + 'mic_out.png'), transparent: true, depthTest: false, depthWrite: false, fog: false, color: 0x9a8676, opacity: 0 });
        const you = new THREE.Mesh(new THREE.PlaneGeometry(0.7 * 0.27, 0.495 * 0.27), youM); you.renderOrder = 10; camera.add(you);          // 我们的手把话筒递出去，朝着全班
        const MIC = { aim: 0, aimTo: 0, you: 0, youTo: 0, low: 0, lowTo: 0 };
        W.tick((dt, t) => {
          MIC.aim += (MIC.aimTo - MIC.aim) * Math.min(1, dt * 2.4); MIC.you += (MIC.youTo - MIC.you) * Math.min(1, dt * 2.2); MIC.low += (MIC.lowTo - MIC.low) * Math.min(1, dt * 2.4);
          const ar = camera.aspect, hand = Math.sin(t * 0.9) * 0.004 * T.k, f = 1 - MIC.you;
          mic.position.set(-0.122 * ar + MIC.aim * 0.05, -0.1 - (1 - f) * 0.3 - MIC.low * 0.3 + hand, -0.5);
          mic.rotation.z = -MIC.aim * 0.22 + 0.04;
          const yk = MIC.you; you.position.set((0.2 - yk * 0.13) * ar * 0.62 + 0.02, -0.3 + yk * 0.2 + hand, -0.5); you.rotation.z = 0.12 - yk * 0.12; youM.opacity = Math.min(1, MIC.you * 1.6); micM.opacity = Math.min(1, f * 1.6);
        });
        const aimAt = (k) => { MIC.aimTo = k ? THREE.MathUtils.clamp(P[k].g.position.x / 1.6, -1, 0.35) : 0; };

        // ── 门后的排练（1a），门的顺序就是课本 A、B、C 三张图：评弹、京剧、陕北民歌
        const DOORK = [{ kind: 'pingtan', name: 'Suzhou <i>pingtan</i>', f: 1, h: 1.35 }, { kind: 'opera', name: 'Beijing opera', f: 2, h: 1.85 }, { kind: 'xintianyou', name: 'Northern Shaanxi folk music', f: 0, h: 1.72 }];
        DOORK.forEach((d, i) => C.placePerformer(i, IMG + 'perf1a.png', META.perf1a, d.f, d.h));
        const doorTags = [];

        // ── 窗外走过的皮影（滕飞说“讲故事的音乐”：太阳把一个故事的影子投进走廊）
        const storyT = loadT(IMG + 'story.png');
        const storyMk = (fi, h) => {
          const m = META.story, f = m.frames[fi], t = storyT.clone(); t.repeat.set(f.w / m.W, 1); t.offset.set(f.x / m.W, 0); t.needsUpdate = true;
          const s = h / m.bodyH[fi];
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(f.w * s, m.H * s), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }));
          mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
          mesh.visible = false; C.root.add(mesh); return mesh;
        };
        const story = { rider: storyMk(0, 1.0), walker: storyMk(1, 0.8), on: false, t0: 0 };
        W.tick((dt) => {
          if (!story.on) { story.rider.visible = story.walker.visible = false; return; }
          story.t0 += dt * T.k;
          const u = story.t0 * 0.32;
          story.rider.visible = story.walker.visible = true;
          story.rider.position.set(-3.2 + (u % 6.4), 1.95 + Math.abs(Math.sin(story.t0 * 5)) * 0.03, END - 0.9);
          story.walker.position.set(-3.2 + ((u + 2.6) % 6.4), 1.9, END - 0.9);
        });

        // ── 镜头：看向一个人（或整排）；子弹时间时绕着他慢慢转
        const CAM = { pos: new V3(0.1, 1.52, 4.6), tgt: new V3(0, 1.22, -3.6), fov: 44, from: null, t0: 0, dur: 1, orbit: 0, orbitV: 0 };
        const cur = { pos: CAM.pos.clone(), tgt: CAM.tgt.clone(), fov: 44 };
        const shoot = (pos, tgt, fov = 44, dur = 2.2) => { CAM.from = { pos: cur.pos.clone(), tgt: cur.tgt.clone(), fov: cur.fov }; CAM.pos.copy(pos); CAM.tgt.copy(tgt); CAM.fov = fov; CAM.t0 = performance.now(); CAM.dur = dur * 1000; };
        const WIDE = () => shoot(new V3(0.1, 1.52, 4.6), new V3(0, 1.22, -3.6), 44);
        const ON = (k, dur = 1.8, fov = 34) => { const h = head(k); shoot(new V3(h.x * 0.5 + 0.05, 1.5, 2.4), new V3(h.x * 0.97, 1.15, h.z), fov, dur); aimAt(k); };
        W.tick((dt, t) => {
          if (CAM.from) { const k = Math.min(1, (performance.now() - CAM.t0) / CAM.dur), e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; cur.pos.lerpVectors(CAM.from.pos, CAM.pos, e); cur.tgt.lerpVectors(CAM.from.tgt, CAM.tgt, e); cur.fov = CAM.from.fov + (CAM.fov - CAM.from.fov) * e; if (k >= 1) CAM.from = null; }
          else { cur.pos.copy(CAM.pos); cur.tgt.copy(CAM.tgt); cur.fov = CAM.fov; }
          CAM.orbitV += ((T.to < 0.5 ? 1 : 0) - CAM.orbitV) * Math.min(1, dt * 1.5);
          CAM.orbit += dt * CAM.orbitV * 0.05; if (T.to > 0.5) CAM.orbit *= Math.exp(-dt * 1.6);
          const off = cur.pos.clone().sub(cur.tgt), a = CAM.orbit;
          const p = new V3(off.x * Math.cos(a) - off.z * Math.sin(a), off.y, off.x * Math.sin(a) + off.z * Math.cos(a)).add(cur.tgt);
          p.x += Math.sin(t * 0.21) * 0.025 * T.k + W.pointer.x * 0.04; p.y += Math.sin(t * 0.33) * 0.012 * T.k - W.pointer.y * 0.02;
          camera.position.copy(p); camera.lookAt(cur.tgt);
          if (Math.abs(camera.fov - (cur.fov - CAM.orbitV * 2)) > 0.01) { camera.fov = cur.fov - CAM.orbitV * 2; camera.updateProjectionMatrix(); }
        });

        // ── 调查表（我们另一只手里的夹板）：1b 六种音乐打勾，1c 四个人的表格；1d 列出今天听到的 music that…，点一行就放那种音乐
        const CB = { up: 0, to: 0, mode: 'kinds', ticks: new Set(), shown: new Set(), filled: new Set(), hover: -1, rows: [] };
        const cbCan = document.createElement('canvas'); cbCan.width = 900; cbCan.height = 1200;
        const cbTex = new THREE.CanvasTexture(cbCan); cbTex.colorSpace = THREE.SRGBColorSpace; cbTex.anisotropy = 8;
        const cbBoard = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.34, 0.006), new THREE.MeshBasicMaterial({ color: 0x4a3524, fog: false, depthTest: false, transparent: true }));
        const cbPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.235, 0.313), new THREE.MeshBasicMaterial({ map: cbTex, fog: false, depthTest: false, color: 0xd8cfc0, transparent: true }));
        cbPaper.position.set(0, -0.008, 0.0035); const clip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.012), new THREE.MeshBasicMaterial({ color: 0x7d7a74, depthTest: false, transparent: true })); clip.position.set(0, 0.158, 0.006);
        const cb = new THREE.Group(); cb.add(cbBoard, cbPaper, clip); [cbBoard, cbPaper, clip].forEach((m, i) => { m.renderOrder = 11 + i; }); cb.scale.setScalar(0.62); camera.add(cb);
        const hand = 'Noteworthy, "Segoe Print", "Bradley Hand", "Comic Neue", cursive';
        const drawCB = () => {
          const x = cbCan.getContext('2d'), w = cbCan.width, h = cbCan.height;
          x.fillStyle = '#f2ece0'; x.fillRect(0, 0, w, h);
          for (let y = 150; y < h; y += 56) { x.strokeStyle = 'rgba(80,120,170,.18)'; x.lineWidth = 2; x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); }
          x.fillStyle = '#2c2620'; x.textAlign = 'left';
          x.font = '600 40px Georgia'; x.fillText('New Year School Concert', 56, 92);
          x.font = 'italic 30px Georgia'; x.fillStyle = '#6a5a48'; x.fillText(CB.mode === 'kinds' ? 'Which kinds of music are mentioned?' : CB.mode === 'table' ? 'Favourite music' : 'I like music that …', 56, 136);
          CB.rows = [];
          if (CB.mode === 'kinds') {
            KINDS.forEach((k, i) => {
              const cx = 90 + (i % 2) * 400, cy = 250 + Math.floor(i / 2) * 120;
              x.strokeStyle = '#3a332b'; x.lineWidth = 3; x.strokeRect(cx, cy - 34, 40, 40);
              x.fillStyle = '#2c2620'; x.font = '42px Georgia'; x.fillText(k, cx + 64, cy);
              if (CB.ticks.has(k)) { x.strokeStyle = SAID.includes(k) ? '#b0392a' : '#7d7466'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + 4, cy - 16); x.lineTo(cx + 18, cy + 2); x.lineTo(cx + 50, cy - 46); x.stroke(); }
              if (CB.shown.has('kinds') && !SAID.includes(k)) { x.strokeStyle = 'rgba(120,110,100,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 60, cy - 14); x.lineTo(cx + 64 + x.measureText(k).width, cy - 14); x.stroke(); }
              CB.rows.push({ id: k, y0: (cy - 60) / h, y1: (cy + 30) / h, x0: cx / w, x1: (cx + 360) / w });
            });
          } else if (CB.mode === 'table') {
            TABLE.forEach((r, i) => {
              const y = 230 + i * 220;
              x.fillStyle = '#2c2620'; x.font = '600 38px Georgia'; x.fillText(r.name, 56, y);
              x.font = '34px Georgia'; x.fillStyle = '#6a5a48'; x.fillText('favourite:', 300, y);
              const fill = CB.filled.has(r.k);
              x.strokeStyle = 'rgba(60,50,40,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(460, y + 8); x.lineTo(700, y + 8); x.stroke();
              if (fill) { x.fillStyle = '#b0392a'; x.font = `600 42px ${hand}`; x.fillText(r.fav, 474, y - 2); }
              x.fillStyle = '#3a332b'; x.font = '30px Georgia';
              const ny = y + 62; x.fillText(r.note, 80, ny);
              if (r.blank) { const bx = 80 + x.measureText(r.note).width; x.strokeStyle = 'rgba(60,50,40,.5)'; x.beginPath(); x.moveTo(bx, ny + 8); x.lineTo(bx + 220, ny + 8); x.stroke(); if (fill) { x.fillStyle = '#b0392a'; x.font = `600 36px ${hand}`; x.fillText(r.blank, bx + 8, ny - 2); } }
              if (r.note2) { x.fillStyle = '#3a332b'; x.font = '30px Georgia'; x.fillText(r.note2, 80, ny + 52); }
            });
          } else {
            CHOICES.forEach((c, i) => {
              const y = 240 + i * 150, on = CB.hover === i;
              if (on) { x.fillStyle = 'rgba(255,196,90,.35)'; x.fillRect(46, y - 62, w - 92, 96); }
              x.fillStyle = '#6a5a48'; x.font = 'italic 32px Georgia'; x.fillText('music that', 70, y - 18);
              x.fillStyle = '#2c2620'; x.font = '600 44px Georgia'; x.fillText(c.t, 70, y + 26);
              CB.rows.push({ id: i, y0: (y - 62) / h, y1: (y + 34) / h, x0: 0.05, x1: 0.95 });
            });
          }
          cbTex.needsUpdate = true;
        };
        drawCB();
        W.tick((dt) => {
          CB.up += (CB.to - CB.up) * Math.min(1, dt * 3.2);
          const ar = camera.aspect, e = CB.up;
          cb.visible = e > 0.01;
          cb.position.set(0.105 * ar, -0.36 + e * 0.27, -0.5); cb.rotation.set(-0.45 + e * 0.33, -0.16, 0.05);
        });
        const cbUp = (mode, on = true) => { if (mode && mode !== CB.mode) { CB.mode = mode; drawCB(); } CB.to = on ? 1 : 0; };
        // 点调查表：1b 打勾（老师替全班勾）、1d 点一行放那种音乐
        const ray = new THREE.Raycaster();
        const cbHit = (e) => { if (CB.up < 0.6) return null; const r = W.canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera); const h = ray.intersectObject(cbPaper)[0]; if (!h) return null; const u = h.uv; return CB.rows.find((row) => u.x >= row.x0 && u.x <= row.x1 && 1 - u.y >= row.y0 && 1 - u.y <= row.y1) || null; };
        const onCbMove = (e) => { const r = cbHit(e); W.canvas.style.cursor = r ? 'pointer' : ''; if (CB.mode === 'say') { const i = r ? r.id : -1; if (i !== CB.hover) { CB.hover = i; drawCB(); } } };
        const onCbClick = (e) => { const r = cbHit(e); if (!r) return; if (CB.mode === 'kinds') { if (CB.ticks.has(r.id)) CB.ticks.delete(r.id); else CB.ticks.add(r.id); sfx.tick(); drawCB(); } else if (CB.mode === 'say') { playChoice(r.id); } };
        W.canvas.addEventListener('pointermove', onCbMove); W.canvas.addEventListener('click', onCbClick);

        // ── 名字：揭晓以后在人头上方浮一下（英文原词）
        let tags = [];
        const clearTags = () => { tags.forEach((t) => W.untag(t)); tags = []; };
        const nameTag = (html, at, cls = 'tk-name') => { const t = W.tag(html, at, { cls }); tags.push(t); return t; };

        // ── 字幕
        const scrim = el('tk-scrim');
        const sub = el('tk-sub off', '<div class="who"></div><div class="en"></div><div class="zh"></div>');
        const [subWho, subEn, subZh] = ['.who', '.en', '.zh'].map((q) => sub.querySelector(q));
        let SUBL = 0; const SUBS = ['英文', '英文+中文', '不显示'];
        const subLevel = () => { sub.classList.toggle('zhon', SUBL === 1); sub.style.visibility = SUBL === 2 ? 'hidden' : ''; };
        const fmt = (s) => s.replace(/\{([^}]+)\}/g, '<span class="m">$1</span>');
        const showLine = (id, variant = 'en') => { const L = LINES[id]; sub.classList.remove('off'); subWho.textContent = WHO[L.who]; subEn.innerHTML = fmt(variant === 'b' ? (L.b || L.en) : L.en); subEn.dataset.id = id; subZh.textContent = L.zh; subLevel(); };
        const showFrame = (html, zh = '') => { sub.classList.remove('off'); subWho.textContent = ''; subEn.innerHTML = `<div class="fr">${html}</div>`; subEn.dataset.id = ''; subZh.textContent = zh; subLevel(); };
        const unmask = () => subEn.querySelectorAll('.m').forEach((m) => m.classList.add('on'));
        const hideSub = () => sub.classList.add('off');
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
        const say = (id, { onKey, onEnd } = {}) => {
          stopVoice();
          Object.assign(V, { id, a: AUDS[id], ft: 0, fplay: true, onKey, onEnd, keyDone: false });
          if (!V.a._bad) { V.a.currentTime = 0; V.a.play().catch(() => { V.a._bad = true; }); }
          mus.duck(true);
        };
        const stopVoice = () => { if (V.a) { V.a.pause(); } V.fplay = false; V.id = null; V.onEnd = null; V.onKey = null; };
        const pauseVoice = () => { if (V.a && !V.a._bad) V.a.pause(); V.fplay = false; };
        const resumeVoice = () => { if (!V.id) return; if (V.a && !V.a._bad) V.a.play().catch(() => {}); else V.fplay = true; };
        W.tick((dt) => {
          if (!V.id) return;
          if (V.fplay && (V.a?._bad)) V.ft += dt;
          const c = CUES[V.id] || FALLBACK[V.id], t = vt();
          if (!V.keyDone && c.key != null && t >= c.key) { V.keyDone = true; V.onKey?.(); }
          const ended = V.a && !V.a._bad ? V.a.ended || (V.a.duration && t >= V.a.duration - 0.02) : t >= c.dur;
          if (ended) { const f = V.onEnd; V.id = null; V.fplay = false; mus.duck(false); f?.(); }
        });

        // ── 放映：章节 → 镜头（shot）；line 的镜头读完自己接下一个，wait 的镜头等老师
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
        const next = () => {
          const ch = CH[ci];
          if (si < ch.shots.length - 1) gotoShot(si + 1, { seq: true });
          else if (ci < CH.length - 1) enterChapter(ci + 1);
        };
        const prev = () => {
          const sh = CH[ci].shots[si];
          if (sh.line && V.id && vt() > 1.2) { replay(); return; }          // 正说到一半：这一句从头再说
          if (si > 0) gotoShot(si - 1); else if (ci > 0) enterChapter(ci - 1, 'last');
        };
        const replay = () => { const sh = CH[ci].shots[si]; const id = sh.line || subEn.dataset.id; if (!id) return; freeze(false, true); if (sh.line) gotoShot(si); else say(id); };
        const toggle = () => { if (V.id) { if (vPlaying()) pauseVoice(); else resumeVoice(); updCtl(); } else next(); };

        // ── 子弹时间
        function freeze(on, instant = false) {
          T.to = on ? 0 : 1; FZ.to = on ? 1 : 0; if (instant) { FZ.v = FZ.to; T.k = T.to; }
          if (on) { sfx.swell?.(0.6); }
        }

        // ── 揭晓：颜色和那种音乐一起回来，那个人当场做出 that 后面那半句
        const reveal = (k, kind, a, { tag, why } = {}) => {
          freeze(false); unmask();
          if (kind) mus.play(kind); else mus.stop(0.3);
          act(k, a);
          clearTags();
          if (tag) nameTag(`${tag}${why ? `<small>${why}</small>` : ''}`, () => new V3(P[k].g.position.x, 1.98, P[k].g.position.z));
        };

        // 1a 的门
        const doorAt = (i) => new V3(-HALF + 0.05, 1.6, C.doors[i].z);
        const lookDoor = (i, dur = 2.2) => { const z = C.doors[i].z; shoot(new V3(0.6, 1.55, z + 2.6), new V3(-HALF, 1.35, z - 0.1), 40, dur); MIC.lowTo = 1; };
        const doorSound = (i) => { mus.play(DOORK[i].kind, { muffle: true, vol: 0.5 }); C.doors.forEach((d, j) => { d.hint = j === i ? 1 : 0; }); };
        const doorOpen = (i) => { C.doors[i].to = 1; mus.play(DOORK[i].kind, { muffle: false, vol: 0.55 }); sfx.whoosh?.(1.2, 0.15); doorTags[i] && W.untag(doorTags[i]); doorTags[i] = W.tag(`<div class="tk-name">${DOORK[i].name}</div>`, () => doorAt(i).add(new V3(0.35, 0.75, 0)), {}); };
        const doorsReset = (n = 0) => C.doors.forEach((d, i) => { d.to = i < n ? 1 : 0; d.hint = 0; if (i >= n && doorTags[i]) { W.untag(doorTags[i]); doorTags[i] = null; } });

        // 章节
        const base = (doorsOpen = 0) => { clearTags(); doorsReset(doorsOpen); story.on = false; calm(); MIC.youTo = 0; MIC.lowTo = 0; };
        const CH = [
          {
            k: '1a', name: '1a 门后的音乐', enter: () => { showPeople(false); hideSub(); cbUp(null, false); },
            leave: () => { doorsReset(0); mus.stop(0.4); },
            shots: [
              { run: () => { base(0); WIDE(); hideSub(); mus.stop(0.3); } },
              ...[0, 1, 2].flatMap((i) => [
                { wait: true, run: (st, seq) => { base(i); lookDoor(i); hideSub(); doorSound(i); } },
                { wait: true, run: (st, seq) => { base(i); lookDoor(i, seq ? 0.6 : 2); doorOpen(i); } },
              ]),
              { wait: true, run: () => { base(3); mus.stop(1.2); shoot(new V3(1.1, 1.6, 4.4), new V3(-1.4, 1.3, -1.2), 46, 2.6); ask('What other kinds of music do you know?', '你还知道哪些种类的音乐？'); } },
            ],
          },
          {
            k: '1b', name: '1b 第一遍', enter: () => { showPeople(true); mus.stop(0.3); cbUp('kinds', false); CB.ticks.clear(); CB.shown.clear(); drawCB(); },
            shots: [
              { line: 'h1', variant: 'b', run: () => { base(0); WIDE(); aimAt(null); cbUp('kinds', false); } },
              { line: 't1', variant: 'b', run: () => { ON('tengfei'); } },
              { line: 'h2', variant: 'b', run: () => { aimAt('clarice'); } },
              { line: 'c1', variant: 'b', run: () => { ON('clarice'); } },
              { line: 'h3', variant: 'b', run: () => { aimAt('jack'); } },
              { line: 'j1', variant: 'b', run: () => { ON('jack'); } },
              { line: 'd1', variant: 'b', run: () => { ON('debbie'); } },
              { line: 'h4', variant: 'b', run: () => { aimAt('debbie'); } },
              { line: 'd2', variant: 'b', run: () => { ON('debbie'); } },
              { wait: true, run: () => { hideSub(); WIDE(); aimAt(null); MIC.lowTo = 0.6; cbUp('kinds'); CB.shown.clear(); drawCB(); ask('Tick the kinds of music that are mentioned.', '勾出提到的音乐种类。'); } },
              { wait: true, run: () => { hideSub(); WIDE(); MIC.lowTo = 0.6; cbUp('kinds'); SAID.forEach((k) => CB.ticks.add(k)); KINDS.filter((k) => !SAID.includes(k)).forEach((k) => CB.ticks.delete(k)); CB.shown.add('kinds'); drawCB(); sfx.chime?.(); } },
            ],
            leave: () => { cbUp(null, false); },
          },
          {
            k: '1c', name: '1c 再听一遍', enter: () => { showPeople(true); mus.stop(0.3); CB.filled.clear(); cbUp('table', false); drawCB(); },
            leave: () => { mus.stop(0.5); cbUp(null, false); },
            shots: [
              { line: 'h1', run: () => { base(0); WIDE(); aimAt(null); mus.stop(0.4); } },
              { line: 't1', freeze: true, run: () => { base(0); ON('tengfei'); mus.stop(0.4); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('t1'); ON('tengfei', 0.1); } reveal('tengfei', 'folk', 'sway', { tag: 'folk music', why: 'music that tells a story' }); story.on = true; story.t0 = 0; CB.filled.add('tengfei'); drawCB(); } },
              { line: 'h2', run: () => { aimAt('clarice'); story.on = false; mus.stop(1.6); act('tengfei', 'idle'); } },
              { line: 'c1', freeze: true, run: () => { clearTags(); ON('clarice'); mus.stop(0.4); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('c1'); ON('clarice', 0.1); } reveal('clarice', 'rock', 'dance', { tag: 'rock', why: 'music that I can dance to' }); act('jack', 'beat'); CB.filled.add('clarice'); drawCB(); } },
              { line: 'h3', run: () => { aimAt('jack'); mus.stop(1.4); calm(); } },
              { line: 'j1', freeze: true, run: () => { clearTags(); ON('jack'); mus.stop(0.4); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('j1'); ON('jack', 0.1); } reveal('jack', 'rap', 'nod', { tag: 'rap', why: 'music that has a strong rhythm' }); act('clarice', 'beat'); act('tengfei', 'beat'); CB.filled.add('jack'); drawCB(); } },
              { line: 'd1', freeze: true, run: (st, seq) => { clearTags(); ON('debbie'); if (!seq) { mus.play('rap'); act('jack', 'nod'); } } },
              { wait: true, run: (st, seq) => { ON('debbie', seq ? 1.2 : 0.1, 27); if (!seq) showLine('d1'); reveal('debbie', null, 'no', { tag: 'not that into rap' }); mus.cut(); sfx.crackle?.(0.4); act('jack', 'slump'); act('clarice', 'idle'); act('tengfei', 'idle'); } },
              { line: 'h4', run: () => { aimAt('debbie'); act('jack', 'idle'); act('debbie', 'idle'); clearTags(); } },
              { line: 'd2', freeze: true, run: () => { clearTags(); ON('debbie'); calm(); } },
              { wait: true, run: (st, seq) => { if (!seq) { showLine('d2'); ON('debbie', 0.1); } reveal('debbie', 'pop', 'sing', { tag: 'pop', why: 'music that I can sing along to' }); act('clarice', 'bounce'); act('tengfei', 'sway'); act('jack', 'beat'); CB.filled.add('debbie'); drawCB(); } },
              { wait: true, run: () => { hideSub(); clearTags(); WIDE(); aimAt(null); MIC.lowTo = 0.6; mus.stop(1.5); calm(); cbUp('table'); } },
            ],
          },
          {
            k: '1d', name: '1d 话筒给你', enter: () => { showPeople(true); mus.stop(0.4); },
            leave: () => { MIC.youTo = 0; cbUp(null, false); mus.stop(0.4); },
            shots: [
              { line: 'q1', wait: true, run: () => { base(0); ON('clarice', 2); setTimeout(() => { MIC.youTo = 1; }, 900); cbUp(null, false); } },
              { wait: true, run: () => { base(0); MIC.youTo = 1; shoot(new V3(0.1, 1.5, 3.4), new V3(0, 1.25, -3.8), 42, 1.6); showFrame('I like music that <u>&nbsp;</u> . How about you?', '我喜欢……的音乐。你呢？'); } },
              { wait: true, run: () => { base(0); MIC.youTo = 1; showFrame('Oh, I agree! &nbsp;/&nbsp; Well, I prefer …', '哦，我同意！／嗯，我更喜欢……'); } },
              { wait: true, run: () => { base(0); MIC.youTo = 0.35; hideSub(); WIDE(); cbUp('say'); } },
            ],
          },
          {
            k: 'why', name: 'Why do we need music?', enter: () => { showPeople(true); mus.stop(0.6); cbUp(null, false); },
            leave: () => { clearTags(); },
            shots: [
              { wait: true, run: () => { base(0); hideSub(); shoot(new V3(0.05, 1.6, 2.2), new V3(0.05, 1.05, -3.0), 54, 3); MIC.lowTo = 1; ask('What do you like about music?', '你喜欢音乐的什么？');
                setTimeout(() => { [['tengfei', 'tells a story'], ['clarice', 'I can dance to'], ['jack', 'has a strong rhythm'], ['debbie', 'I can sing along to']].forEach(([k, w], i) => nameTag(`<b>music that</b>${w}`, () => new V3(P[k].g.position.x, i % 2 ? -0.62 : -0.02, P[k].g.position.z), 'tk-why tk-foot')); }, 1400); } },          // 每个人脚下一行，两排错开，投屏上不挤
              { wait: true, run: () => { base(0); hideSub(); shoot(new V3(0.0, 1.7, 6.2), new V3(0, 1.4, -3.6), 48, 3); ask('Why do we need music?', '我们为什么需要音乐？'); } },
            ],
          },
        ];

        // 1d：点调查表的一行，走廊里就响起那种音乐，相应的人动起来
        const playChoice = (i) => {
          const c = CHOICES[i]; calm(); clearTags();
          mus.play(c.kind);
          if (c.who) { act(c.who, { folk: 'sway', rock: 'dance', rap: 'nod', pop: 'sing' }[c.kind]); nameTag(`<b>music that</b>${c.t}`, () => new V3(P[c.who].g.position.x, 2.0, P[c.who].g.position.z), 'tk-why'); }
          else PK.forEach((k) => act(k, 'sway'));
          PK.filter((k) => k !== c.who && c.kind !== 'lyrics').forEach((k) => act(k, 'beat'));
          sfx.tick();
        };

        // ── 控制：章节（上面一排）+ ◀ 声音 下一步 ▶ 字幕（右下）；鼠标不动几秒就隐去
        const chap = el('tk-chap', CH.map((c, i) => `<button data-i="${i}">${c.name}</button>`).join(''));
        chap.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) enterChapter(+b.dataset.i); });
        const ctl = el('tk-ctl', '<button class="pv" title="上一步 / 这一句再听一遍（←）">◀</button><button class="vo" title="暂停 / 接着说（空格）"></button><button class="nx" title="下一步（→ / 空格）">下一步 ▶</button><button class="sb" title="字幕：英文 / 英文+中文 / 不显示"></button>');
        const [bPrev, bVoice, bNext, bSub] = ['.pv', '.vo', '.nx', '.sb'].map((q) => ctl.querySelector(q));
        function updCtl() {
          const ch = CH[ci]; bPrev.disabled = ci === 0 && si === 0; bNext.disabled = ci === CH.length - 1 && si === ch.shots.length - 1;
          bVoice.hidden = !V.id; bVoice.innerHTML = vPlaying() ? '<b>❚❚</b>暂停' : '<b>▶</b>接着说';
          const nx = ch.shots[si + 1];
          bNext.classList.toggle('wait', waiting);
          bNext.textContent = waiting && (ch.shots[si].freeze) ? '揭晓 ▶' : waiting ? '接着来 ▶' : '下一步 ▶';
          if (nx && !nx.line && ch.shots[si].freeze && waiting) bNext.textContent = '揭晓 ▶';
          bSub.textContent = `字幕：${SUBS[SUBL]}`;
        }
        setInterval(() => { if (!dead) updCtl(); }, 400);
        let dead = false;
        bPrev.onclick = prev; bNext.onclick = next; bVoice.onclick = () => { toggle(); };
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
        el('tk-note', '音乐：Kevin MacLeod《Cool Rock》《Chillin Hard》（CC BY 3.0）· Mseq《Harmony》，人声 Madam Snowflake（CC BY 3.0）· 《江河水》张培建演奏，David290 录音（CC BY-SA 4.0）· 梅兰芳《霸王别姬》1931 百代、魏钰卿《珍珠塔》1929 开明（公有领域）· 陕北民歌为合成占位 · 均为节选 · 对话：Kokoro 合成 · 剪影、窗外、窗花：AI 生成');

        S.dispose = () => { dead = true; stopVoice(); mus.dispose(); sfx.dispose?.(); removeEventListener('keydown', onKey); removeEventListener('pointermove', wake); removeEventListener('pointerdown', wakeAudio, true); removeEventListener('keydown', wakeAudio, true); clearTimeout(idleT); };
        S.state = () => ({ ci, si, ch: CH[ci].k, waiting, voice: V.id, t: +vt().toFixed(2), frozen: T.to < 0.5, music: mus.kind });
        S.go = (c, s = 0) => enterChapter(c, s);
        S.C = C; S.P = P; S.CB = CB; S.freeze = freeze; S.mus = mus; S.MIC = MIC; S.camState = () => ({ pos: camera.position.toArray().map((v) => +v.toFixed(2)) });
        enterChapter(0);
        wake();
      },
      dispose() { S.dispose?.(); W?.dispose(); style?.remove(); },
      update() {},
      debug: {
        get S() { return S; }, get at() { return S.state?.(); }, go: (c, s) => S.go?.(c, s),
        qa: [
          { name: '1a 门关着', run: () => S.go(0, 1), wait: 3 },
          { name: '1a 门开了', run: () => S.go(0, 2), wait: 3 },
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
