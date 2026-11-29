// 英语 九年级上册 Unit 6 Beyond Earth · Section B 1a–1e 阅读 Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 教学设计：课文在学生手里的书上读；屏幕是课文写的那个世界（真实比例的 3D）。老师读完一句，往前推一步，世界才动；
// 场景里有几处要动手的地方：点星星看古人怎么想、把旅行者 1 号拖到“25 billion km”该在的位置、打开金唱片、
// 选“路上睡觉”还是“更快的飞船”、把 1c 的段意放到四段路上、把新视野号拖到 50 亿千米。怎么提问、谁来答由老师定。
// 课文逐句都有着落（见 COVER），1c、1d、1e 也各有一处。
// 升华：一头一尾是李白《夜宿山寺》——手可摘星辰（Reaching for the Stars）、恐惊天上人（古人以为星星是神灵和神秘的世界）。
// 事实：月地平均 384,400 km；人类最远 400,171 km（阿波罗 13 号，1970）；旅行者 1 号 1977 年发射，2025 年约 250 亿千米；
//   比邻星 4.24 光年 ≈ 40 万亿千米；织女星约 25 光年；旅行者 1 号约 17 km/s，到比邻星约 7.5 万年；新视野号 2015 年飞越冥王星，约 50 亿千米；
//   去火星的霍曼转移约 8.5 个月；阿波罗 11 号 1969 年登月（静海）；祝融号 2021 年在乌托邦平原着陆；金唱片有 115 幅图、55 种语言的问候。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildSpace, SPACE_CSS, POS, RAD, AU, LY, ecl } from './kit/spaceScene.js';
import { buildTower } from './kit/ancientTower.js';
import { distanceRail, RAIL_CSS, enNum, zhNum } from './kit/distanceRail.js';

// 课文每一句、每个任务落在哪一步（做设计时先列这张表，做完再对一遍）
export const COVER = {
  'people have looked up at the stars and wondered': 0,
  'ancient cultures … gods or other mysterious worlds': 1,
  'science and technology developed, we learnt the truth': 2,
  'real places like our own sun, farther away than anyone imagined': 3,
  'Can we visit the stars one day?': 3,
  'Voyager 1 … travelled farthest … launched in 1977': 4,
  'a special record … who we are and where we are from': 5,
  'over 25 billion kilometres from Earth': 6,
  'Proxima Centauri … 4.2 light years … 40 trillion kilometres': 7,
  'farthest any human … 400,000 km … far side of the moon': 8,
  'Mars … six to nine months; eat and drink; health and safety': 9,
  'hundreds of thousands of years': 10,
  'sleep during their journey / much faster spacecraft': 11,
  'nations and scientists cooperating': 11,
  'photographed other galaxies': 12, 'set foot on the moon': 13, 'landed rovers on Mars': 14,
  'one day we will reach the stars': 19,
  '1c main ideas / 1d mind map': 15, '1e: ancient cultures (1), the record (5), farthest trip (8), the future (11)': 'each',
  'new text (transfer)': 16,
};

const AU_ = AU;
const CSS = `
${SPACE_CSS}
${RAIL_CSS}
.sr-read{position:absolute;right:24px;top:72px;z-index:4;text-align:right;pointer-events:none;transition:opacity .4s}
.sr-read .n{font:600 clamp(26px,2.6vw,46px)/1.1 Georgia,serif;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.sr-read .n small{font-size:.55em;color:rgba(255,255,255,.75)}
.sr-read .z{font:500 clamp(14px,1.2vw,19px)/1.5 "PingFang SC",sans-serif;color:#ffd59a;margin-top:2px}
.sr-read .lad{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}
.sr-read .lad span{font:500 12px/1 "PingFang SC",sans-serif;padding:5px 8px;border-radius:12px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.12)}
.sr-read .lad span.on{background:rgba(224,145,58,.35);border-color:rgba(255,200,130,.8);color:#fff}
.sr-read .lad b{font-family:Georgia,serif;font-weight:600;margin-right:4px}
.lb-poem{position:absolute;left:5.5vw;top:50%;transform:translateY(-54%);z-index:4;pointer-events:none;display:flex;gap:2.2vw;align-items:flex-start;transition:opacity .8s}
.lb-poem .cols{writing-mode:vertical-rl;font:500 clamp(26px,2.6vw,44px)/1.55 "Kaiti SC","STKaiti","KaiTi","Songti SC",serif;color:#f6efe2;letter-spacing:.18em;text-shadow:0 2px 18px rgba(0,0,0,.75)}
.lb-poem .ti{writing-mode:vertical-rl;font:500 clamp(14px,1.15vw,19px)/1.6 "Kaiti SC","STKaiti","KaiTi",serif;color:rgba(255,213,154,.85);letter-spacing:.2em;margin-top:.6em}
.lb-poem .en{position:absolute;left:0;top:calc(100% + 18px);width:min(330px,26vw);font:italic 500 clamp(13px,1.05vw,16px)/1.55 Georgia,serif;color:rgba(255,255,255,.72);text-shadow:0 1px 8px rgba(0,0,0,.8)}
.lb-hit{width:150px;height:150px;transform:translate(-50%,-50%);border-radius:50%;border:1px dashed rgba(255,213,154,.0);transition:border-color .3s}
.lb-hit:hover{border-color:rgba(255,213,154,.55)}
.lb-hit::after{content:"";position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;box-shadow:0 0 0 0 rgba(255,213,154,.5);animation:lb-ping 2.4s infinite}
.lb-hit.seen::after{animation:none}
@keyframes lb-ping{0%{box-shadow:0 0 0 0 rgba(255,213,154,.45)}100%{box-shadow:0 0 0 46px rgba(255,213,154,0)}}
.lb-myth{white-space:normal;transform:translate(-50%,calc(-100% - 70px));width:min(300px,26vw);padding:10px 14px 12px;border-radius:12px;background:rgba(8,10,18,.72);border:1px solid rgba(255,213,154,.35);backdrop-filter:blur(6px);color:#fff;animation:lb-in .5s ease-out}
.lb-myth .zh{font:600 18px/1.4 "Kaiti SC","STKaiti","KaiTi",serif;color:#ffd59a}
.lb-myth .en{font:15px/1.45 Georgia,serif;margin-top:4px}
.lb-myth.d{transform:translate(-50%,70px);animation:none}
@keyframes lb-in{from{opacity:0;transform:translate(-50%,calc(-100% - 56px))}to{opacity:1;transform:translate(-50%,calc(-100% - 70px))}}
.sr-scope{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) var(--r,140vmax),rgba(0,0,0,.96) calc(var(--r,140vmax) + 2px))}
.sr-panel{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);z-index:6;width:min(900px,84vw);padding:22px 26px;border-radius:18px;background:rgba(8,11,20,.86);border:1px solid rgba(255,213,154,.32);backdrop-filter:blur(10px);color:#fff;display:flex;gap:26px;align-items:center;animation:lb-pop .45s ease-out}
@keyframes lb-pop{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}
.sr-panel svg{flex:none;width:min(300px,30vw);height:auto}
.sr-panel h3{margin:0 0 6px;font:600 13px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-panel p{margin:4px 0 12px;font:17px/1.55 Georgia,serif}
.sr-panel p small{display:block;font:13px/1.6 "PingFang SC",sans-serif;color:rgba(255,236,210,.75)}
.sr-panel button,.sr-choice button{font:600 14px "PingFang SC",sans-serif;color:#fff;background:rgba(224,145,58,.85);border:0;border-radius:18px;padding:8px 16px;cursor:pointer}
.sr-panel .x{position:absolute;right:14px;top:10px;background:none;font-size:18px;padding:4px 8px;color:rgba(255,255,255,.6)}
.sr-rec{transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;cursor:pointer}
.sr-rec::after{content:"";position:absolute;inset:30px;border-radius:50%;box-shadow:0 0 0 0 rgba(255,213,154,.5);animation:lb-ping 2.2s infinite}
.sr-choice{position:absolute;left:50%;bottom:clamp(250px,31vh,300px);transform:translateX(-50%);z-index:5;display:flex;gap:12px;align-items:center}
.sr-choice button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.26);padding:10px 18px;font-size:15px}
.sr-choice button.on{background:rgba(224,145,58,.85);border-color:rgba(255,200,130,.9)}
.sr-crew{position:absolute;left:50%;bottom:calc(clamp(250px,31vh,300px) + 54px);transform:translateX(-50%);z-index:5;font:600 15px Georgia,serif;color:#fff;white-space:nowrap;text-shadow:0 1px 8px rgba(0,0,0,.8)}
.sr-q{position:absolute;left:50%;top:13%;transform:translateX(-50%);font:600 clamp(24px,2.4vw,40px)/1.3 Georgia,serif;color:#fff;text-align:center;white-space:nowrap;text-shadow:0 2px 16px rgba(0,0,0,.7);z-index:4}
.sr-q small{display:block;font:500 13px/1.6 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-lay{position:absolute;left:50%;top:24%;transform:translateX(-50%);width:min(1180px,92vw);display:flex;gap:1.4%;z-index:4;perspective:1400px}
.sr-card{flex:1;min-height:150px;padding:14px 14px 12px;border-radius:14px;background:rgba(10,14,26,.8);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);color:#fff;transition:transform .7s cubic-bezier(.2,.8,.2,1),border-color .3s,background .3s}
.sr-card.over{border-color:rgba(255,213,154,.9);background:rgba(40,30,16,.82)}
.sr-card .p{font:600 12px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-card .slot{min-height:44px;margin:8px 0;border:1px dashed rgba(255,255,255,.25);border-radius:10px;display:flex;align-items:center;justify-content:center;font:13px "PingFang SC",sans-serif;color:rgba(255,255,255,.4)}
.sr-card .slot.full{border:0;justify-content:flex-start;font:600 clamp(14px,1.15vw,17px)/1.35 Georgia,serif;color:#ffcf86}
.sr-card .q{font:italic clamp(13px,1.05vw,16px)/1.45 Georgia,serif;color:rgba(255,255,255,.82);display:none}
.sr-card .d{font:clamp(13px,1vw,15px)/1.5 Georgia,serif;color:rgba(255,255,255,.75);display:none;margin-top:8px}
.sr-card .d div::before{content:"–";margin-right:6px;color:rgba(255,213,154,.7)}
.sr-card.open .q,.sr-card.open .d{display:block}
.sr-chips{position:absolute;left:50%;bottom:clamp(110px,15vh,150px);transform:translateX(-50%);width:min(1180px,92vw);display:flex;flex-wrap:wrap;gap:10px;justify-content:center;z-index:5}
.sr-chip{font:600 clamp(14px,1.1vw,17px)/1.3 Georgia,serif;color:#fff;background:rgba(224,145,58,.22);border:1px solid rgba(255,200,130,.6);border-radius:12px;padding:9px 14px;cursor:grab;touch-action:none;user-select:none}
.sr-chip b{color:#ffcf86;margin-right:6px}
.sr-chip.drag{cursor:grabbing;position:fixed;z-index:20;pointer-events:none;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.sr-text{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(860px,80vw);z-index:4;padding:24px 28px;border-radius:18px;background:rgba(10,14,26,.82);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px)}
.sr-text .p{font:600 12px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-text .b{font:500 clamp(22px,2vw,34px)/1.5 Georgia,serif;color:#fff;margin-top:10px}
.sr-cmp{transform:translate(14px,-50%);font:600 14px/1.45 "PingFang SC",sans-serif;color:#fff;background:rgba(8,10,16,.72);padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.18);white-space:nowrap}
.sr-line{position:absolute;left:50%;top:18%;transform:translateX(-50%);display:flex;gap:2.4vw;align-items:flex-start;z-index:4;pointer-events:none}
.sr-line div{flex:none;width:clamp(150px,15vw,230px);text-align:center;opacity:0;transform:translateY(10px);transition:opacity .8s,transform .8s}
.sr-line div.on{opacity:1;transform:none}
.sr-line b{display:block;font:600 13px/1.5 "PingFang SC",sans-serif;letter-spacing:.12em;color:rgba(255,213,154,.85)}
.sr-line span{display:block;font:600 clamp(16px,1.4vw,22px)/1.35 Georgia,"Kaiti SC",serif;color:#fff}
.sr-credit{position:absolute;left:24px;bottom:14px;z-index:4;font:11px "PingFang SC",sans-serif;color:rgba(255,255,255,.38);pointer-events:none}
`;

export default {
  id: 'starreach',
  fig: 'Section B 1b',
  title: 'Reaching for the Stars：真实比例的飞行',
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
        const { scene, camera, root } = W;
        camera.near = 0.05; camera.far = 30000; camera.updateProjectionMatrix();
        const el = (cls, html = '', parent = root) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.append(e); return e; };
        el('sr-credit', '行星贴图、银河：Solar System Scope（CC BY 4.0）· 旅行者 1 号模型：NASA');

        // ── 两个世界：李白的那座楼（夜），真实比例的太空
        const tower = buildTower(); scene.add(tower.group);
        W.onResize.add((w, hh) => tower.resize(w, hh));
        const sp = buildSpace(W);
        const towerView = () => { tower.group.visible = true; sp.group.visible = false; camera.up.set(0, 1, 0); poem.style.opacity = '1'; };
        const spaceView = () => { tower.group.visible = false; sp.group.visible = true; poem.style.opacity = '0'; hideHits(); };
        // 楼下仰看：楼在右边，诗在左边，银河斜过天顶
        const tcam = { pos: new THREE.Vector3(-30, -6, -34), look: new THREE.Vector3(-15, 24.8, -70.5), fov: 55 };
        const tcur = { pos: tcam.pos.clone(), look: tcam.look.clone(), fov: tcam.fov };
        W.tick((dt, t) => {
          if (!tower.group.visible) return;
          const k = Math.min(1, dt * 2.5);
          tcur.pos.lerp(tcam.pos, k); tcur.look.lerp(tcam.look, k); tcur.fov += (tcam.fov - tcur.fov) * k;
          camera.position.copy(tcur.pos).add(new THREE.Vector3(W.pointer.x * 1.2, -W.pointer.y * 0.6, 0));
          camera.fov = tcur.fov; camera.updateProjectionMatrix(); camera.lookAt(tcur.look);
          tower.update(dt, t, camera);
          placeHits();
        });

        // ── 诗
        const poem = el('lb-poem', `<div class="cols">危楼高百尺，<br>手可摘星辰。<br>不敢高声语，<br>恐惊天上人。</div><div class="ti">夜宿山寺 · 李白</div><div class="en">The tower stands a hundred feet tall —<br>from here my hand could pick the stars.<br>I dare not raise my voice,<br>for fear of waking the people in the sky.</div>`);

        // ── 天上能点的三处：古人怎么想星星
        const MYTH = {
          dipper: ['北斗 · 斗为帝车', 'The ancient Chinese saw the Big Dipper as the carriage of the Emperor of Heaven.'],
          lovers: ['牛郎星 · 织女星', 'The Cowherd and the Weaver Girl, kept apart by the River of Heaven, meet once a year on 七夕.'],
          river: ['天河 · 恐惊天上人', 'They called the Milky Way the River of Heaven, and thought gods lived up there.'],
        };
        const hits = {};
        for (const k of Object.keys(MYTH)) {
          const t = W.tag('<div class="lb-hit"></div>', () => hits[k]._p, { click: () => myth(k) }); t._p = new THREE.Vector3(); t.hidden = true; hits[k] = t;
          const c = W.tag(`<div class="lb-myth${k === 'dipper' ? ' d' : ''}"><div class="zh">${MYTH[k][0]}</div><div class="en">${MYTH[k][1]}</div></div>`, () => hits[k]._p); c.hidden = true; hits[k].card = c;
        }
        let hitsOn = false;
        const placeHits = () => {
          for (const [k, t] of Object.entries(hits)) { t._p.copy(tower.groups[k].center).multiplyScalar(8000).add(camera.position); t.hidden = !hitsOn; t.card.hidden = !hitsOn || !t.shown; }
          const placed = [];          // 几张卡片互相让开：后来的往下挪
          for (const t of Object.values(hits)) {
            if (t.card.hidden) { t.card.dy = 0; continue; }
            const r = t.card.el.firstChild.getBoundingClientRect(); let top = r.top - (t.card.dy || 0), dy = 0;
            for (let i = 0; i < 4; i++) { const hit = placed.find((q) => r.left < q.right && r.right > q.left && top + dy < q.bottom + 8 && top + dy + r.height + 8 > q.top); if (!hit) break; dy = hit.bottom + 10 - top; }
            t.card.dy = (t.card.dy || 0) + (dy - (t.card.dy || 0)) * 0.3; placed.push({ left: r.left, right: r.right, top: top + dy, bottom: top + dy + r.height });
          }
        };
        const myth = (k) => { const t = hits[k]; t.shown = !t.shown; t.el.firstChild.classList.add('seen'); tower.show(k, t.shown); };
        const showHits = () => { hitsOn = true; };
        const hideHits = () => { hitsOn = false; for (const [k, t] of Object.entries(hits)) { t.shown = false; tower.show(k, false); t.el.firstChild.classList.remove('seen'); } };

        // ── 右上角的距离读数：英文数词和中文单位并排
        const read = el('sr-read'); read.style.opacity = 0;
        let readKm = 0, readTo = 0, readFrom = 0, readT = 1, readDur = 1;
        const drawRead = (km) => {
          const e = enNum(km).split(' '), lad = ['thousand', 'million', 'billion', 'trillion'], zhOf = { thousand: '千', million: '百万', billion: '十亿', trillion: '万亿' };
          read.innerHTML = `<div class="n">${e[0]} <small>${e[1] ? `${e[1]} ` : ''}km</small></div><div class="z">= ${zhNum(km)} 千米</div><div class="lad">${lad.map((w) => `<span class="${w === e[1] ? 'on' : ''}"><b>${w}</b>${zhOf[w]}</span>`).join('')}</div>`;
        };
        const readout = (km, dur = 2.4) => { if (km == null) { read.style.opacity = 0; readT = 1; return; } read.style.opacity = 1; readFrom = readKm || km; readTo = km; readT = 0; readDur = dur; };
        const readText = (html) => { read.style.opacity = 1; readT = 1; read.innerHTML = html; };
        W.tick((dt) => { if (readT < 1) { readT = Math.min(1, readT + dt / readDur); const e = readT < 0.5 ? 4 * readT ** 3 : 1 - (-2 * readT + 2) ** 3 / 2; readKm = Math.exp(Math.log(readFrom) + (Math.log(readTo) - Math.log(readFrom)) * e); drawRead(readKm); } });

        // ── 太空里用到的线、点和标签
        const moonDir = POS.moon.clone().sub(POS.earth).normalize();
        const side = new THREE.Vector3().crossVectors(moonDir, new THREE.Vector3(0, 1, 0)).normalize();
        const apolloPts = Array.from({ length: 201 }, (_, i) => { const a = (i / 200) * Math.PI * 2; const x = (1 - Math.cos(a)) * 0.5 * (384400 + 14700); return moonDir.clone().multiplyScalar(x).add(side.clone().multiplyScalar(Math.sin(a * 2) * 26000)).add(POS.earth); });
        const apollo = sp.line(apolloPts, POS.earth, { color: 0xffc27a, width: 2 });
        sp.tag('apollo', 'Apollo 13, 1970<small>人类到过的最远处 · 400,171 km</small>'); sp.tags.apollo.dy = 34;
        const hoh = (() => { const r1 = AU_, r2 = 1.524 * AU_, a = (r1 + r2) / 2, e = (r2 - r1) / (r2 + r1), ang0 = 0.4; const pts = []; for (let i = 0; i <= 160; i++) { const th = (i / 160) * Math.PI; const r = (a * (1 - e * e)) / (1 + e * Math.cos(th)); pts.push(new THREE.Vector3(Math.cos(ang0 + th) * r, 0, -Math.sin(ang0 + th) * r)); } return pts; })();
        const hohLine = sp.line(hoh, POS.sun, { color: 0xffc27a, width: 2 });
        const craft = sp.dot('craft', hoh[0], { color: 0xffd28a, px: 22, label: '', cls: 'u' }); sp.tags.craft.dy = -10;
        const starLine = sp.line([POS.sun, POS.proxima], POS.sun, { color: 0xffd28a, width: 1.6, dashed: true, opacity: 0.75 }); starLine.dash = 4.0e13 / 90;
        const lightDot = sp.dot('light', POS.sun, { color: 0xffffff, px: 26, label: 'light<small>光</small>', cls: 'u' });
        const sailDot = sp.dot('sail', POS.sun, { color: 0xbfe0ff, px: 30, label: 'a much faster spacecraft<small>更快的飞船（设想）</small>', cls: 'u' });
        const guess = sp.dot('guess', POS.sun, { color: 0x9fc4ff, px: 22, label: '', cls: 'l' });
        const nhDot = sp.dot('nh', POS.nh, { color: 0xffe3a6, px: 20, label: 'New Horizons<small>新视野号 · 2015 年飞过冥王星</small>' });
        const galaxyDir = ecl(30, -22, 1);
        const galaxy = (() => {          // 仙女座星系：一团旋涡状的光（只在远处看）
          const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
          g.save(); g.translate(128, 128); g.scale(1, 0.38);
          const halo = g.createRadialGradient(0, 0, 0, 0, 0, 125); halo.addColorStop(0, 'rgba(255,236,210,.55)'); halo.addColorStop(0.35, 'rgba(200,190,230,.16)'); halo.addColorStop(1, 'rgba(160,170,220,0)'); g.fillStyle = halo; g.beginPath(); g.arc(0, 0, 125, 0, 7); g.fill();
          for (let i = 0; i < 5200; i++) { const arm = Math.random() < 0.5 ? 0 : Math.PI, r = 8 + Math.pow(Math.random(), 0.8) * 112, a = arm + Math.log(r / 8) * 2.1 + (Math.random() - 0.5) * 0.55; const x = Math.cos(a) * r, y = Math.sin(a) * r; g.fillStyle = Math.random() < 0.08 ? `rgba(255,180,200,${0.35 * (1 - r / 125)})` : `rgba(${190 + Math.random() * 60},${200 + Math.random() * 40},255,${0.28 * (1 - r / 130)})`; g.fillRect(x, y, 1.4, 1.4); }
          const core = g.createRadialGradient(0, 0, 0, 0, 0, 34); core.addColorStop(0, 'rgba(255,246,228,1)'); core.addColorStop(1, 'rgba(255,230,200,0)'); g.fillStyle = core; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.restore();
          const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
          const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, rotation: 0.6 })); sp.group.add(s); return s;
        })();
        sp.tag('galaxy', 'the Andromeda Galaxy<small>仙女座星系 · 250 万光年 · 人类拍到的另一个星系</small>');
        sp.bodies.moon.mesh.rotation.y = Math.PI * 0.85;          // 让静海（阿波罗 11 号）落在白天那一面
        const onSurface = (bodyKm, r, lat, lon, rotY = 0) => { const phi = THREE.MathUtils.degToRad(lon + 180), th = THREE.MathUtils.degToRad(90 - lat); return new THREE.Vector3(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).multiplyScalar(r).add(bodyKm); };
        const apollo11 = sp.dot('apollo11', onSurface(POS.moon, RAD.moon, 0.67, 23.47, Math.PI * 0.85), { color: 0xffd28a, px: 16, label: 'Apollo 11, 1969<small>人类第一次踏上月球（静海）</small>' });
        const zhurong = sp.dot('zhurong', onSurface(POS.mars, RAD.mars, 25.1, 109.9), { color: 0xffd28a, px: 16, label: 'Zhurong, 2021<small>祝融号火星车（乌托邦平原）· Section A 的新闻</small>' });
        W.tick(() => {
          if (!sp.group.visible) return;
          const p = sp.place(galaxyDir.clone().multiplyScalar(1e30), new THREE.Vector3()); p.sub(camera.position).normalize().multiplyScalar(7000).add(camera.position);
          galaxy.position.copy(p); galaxy.scale.setScalar(7000 * 0.42); galaxy.material.opacity += ((sp.vis.galaxy ? 0.9 : 0) - galaxy.material.opacity) * 0.08; galaxy.visible = galaxy.material.opacity > 0.01;
          sp.tags.galaxy._p.copy(p); sp.tags.galaxy.hidden = !sp.vis.labels.has('galaxy');
        });

        // ── 视角
        const lineView = (a, b, frac = 10.5) => { const L = b.clone().sub(a).normalize(), Y = new THREE.Vector3(0, 1, 0); const up = Y.clone().sub(L.clone().multiplyScalar(Y.dot(L))).normalize(); let dir = new THREE.Vector3().crossVectors(up, L).add(up.clone().multiplyScalar(0.32)).normalize(); const right = new THREE.Vector3().crossVectors(dir.clone().negate(), up).normalize(); if (right.dot(L) < 0) dir = new THREE.Vector3().crossVectors(L, up).add(up.clone().multiplyScalar(0.32)).normalize(); return { tgt: a.clone().lerp(b, 0.5), S: a.distanceTo(b) / frac, dir, dist: 14, fov: 45, up }; };
        const starView = (() => { const L = POS.proxima.clone().normalize(), Y = new THREE.Vector3(0, 1, 0); const up = Y.clone().sub(L.clone().multiplyScalar(Y.dot(L))).normalize(); let dir = new THREE.Vector3().crossVectors(up, L).add(up.clone().multiplyScalar(0.32)).normalize(); const right = new THREE.Vector3().crossVectors(dir.clone().negate(), up).normalize(); if (right.dot(L) < 0) dir = new THREE.Vector3().crossVectors(L, up).add(up.clone().multiplyScalar(0.32)).normalize(); return { tgt: POS.proxima.clone().multiplyScalar(0.5), S: 4.0e13 / 10.5, dir, dist: 14, fov: 45, up }; })();
        const earthMoonView = (() => { const Sx = 12742; const tgt = POS.earth.clone().add(moonDir.clone().multiplyScalar(384400 * 0.18)).add(new THREE.Vector3(0, -0.32 * Sx, 0)); const cam = POS.earth.clone().add(moonDir.clone().multiplyScalar(-3.07 * Sx)).add(new THREE.Vector3(0, 0.66 * Sx, 0)).add(side.clone().multiplyScalar(2.18 * Sx)); const d = cam.clone().sub(tgt); return { tgt, S: Sx, dir: d.clone().normalize(), dist: d.length() / Sx, fov: 48 }; })();
        const solarView = (km, extra = {}) => ({ tgt: POS.sun.clone(), S: km / 7.5, dir: new THREE.Vector3(0.1, 0.75, 0.65), dist: 14, fov: 45, ...extra });
        const vgDir = POS.voyager.clone().normalize();
        const along = (dirN, km) => dirN.clone().multiplyScalar(km).add(POS.earth);          // 课文说的都是“离地球多远”
        const frameOut = (km, dirN) => ({ tgt: along(dirN, km * 0.45), S: Math.max(km, 4e5) / 6.5, dir: new THREE.Vector3().crossVectors(dirN, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(-0.3).add(new THREE.Vector3(0, 0.82, 0)).add(dirN.clone().multiplyScalar(-0.25)).normalize(), dist: 14, fov: 45 });

        // ── 拖到该在的位置：猜的放下以后，课文里的那个才出现
        let rail = null, cmpTag = null;
        const clearRail = () => { rail?.remove(); rail = null; if (cmpTag) { W.untag(cmpTag); cmpTag = null; } sp.vis.dots.delete('guess'); };
        const askDistance = ({ label, dirN, realKm, show, start = 1e4 }) => {
          clearRail();
          let dragged = false;
          rail = distanceRail(root, { label, from: 1e4, start, onDrag: (km) => { dragged = true; guess.km.copy(along(dirN, km)); sp.vis.dots.add('guess'); sp.jump(frameOut(km, dirN)); readout(km, 0.01); },
            onDrop: (km) => { rail.lock(); reveal(km); } });
          const reveal = (km) => {
            if (km != null) { guess.km.copy(along(dirN, km)); sp.vis.dots.add('guess'); sp.tags.guess.el.firstChild.innerHTML = `your guess<small>${enNum(km)} km = ${zhNum(km)} 千米</small>`; sp.vis.labels.add('guess'); }
            setTimeout(() => {
              if (dead) return; show(); if (rail) rail.el.style.opacity = '0';
              const far = Math.max(km ?? 0, realKm); sp.fly(frameOut(far, dirN), 2.2); readout(realKm, 1.6);
              let msg = '';
              if (km != null) { const r = realKm / km; msg = `<br>${Math.abs(Math.log10(r)) < 0.12 ? '和课文说的一样远' : r > 1 ? `课文里的还要远 ${r >= 10 ? Math.round(r) : r.toFixed(1)} 倍` : `课文里的近一些（只有你放的 1/${Math.round(1 / r)}）`}`; }
              cmpTag = W.tag(`<div class="sr-cmp">the text: ${enNum(realKm)} km = ${zhNum(realKm)} 千米${msg}</div>`, () => sp.place(along(dirN, realKm), new THREE.Vector3()).clone()); cmpTag.dy = 48;
            }, km != null ? 700 : 0);
          };
          S.revealNow = () => { if (rail && !rail.el.style.opacity) { rail.lock(); reveal(dragged ? rail.km : null); } };          // 老师直接按“下一步”：不猜，直接看课文说的
        };

        // ── 金唱片
        let recPanel = null, recHit = null;
        const pulsarSvg = () => { const L = [[0, 92], [22, 70], [40, 118], [65, 84], [90, 110], [118, 60], [140, 96], [165, 75], [190, 122], [215, 66], [240, 104], [262, 88], [290, 72], [325, 112]]; let s = '<svg viewBox="-150 -150 300 300"><circle r="146" fill="#d8a642"/><circle r="146" fill="none" stroke="#7a5514" stroke-width="2"/>'; for (const [a, l] of L) { const r = (a * Math.PI) / 180, x = Math.cos(r) * l, y = Math.sin(r) * l; s += `<line x1="0" y1="0" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#5a3d0c" stroke-width="1.6"/>`; for (let k = 0; k < 6; k++) { const f = 0.35 + k * 0.1, w = (k + a) % 3 === 0 ? 5 : 2.5; s += `<line x1="${(x * f - Math.sin(r) * w).toFixed(1)}" y1="${(y * f + Math.cos(r) * w).toFixed(1)}" x2="${(x * f + Math.sin(r) * w).toFixed(1)}" y2="${(y * f - Math.cos(r) * w).toFixed(1)}" stroke="#5a3d0c" stroke-width="1.2"/>`; } } s += '<line x1="0" y1="0" x2="140" y2="0" stroke="#5a3d0c" stroke-width="2.4"/><circle r="5" fill="#5a3d0c"/></svg>'; return s; };
        const openRecord = () => {
          if (recPanel) return;
          recPanel = el('sr-panel', `<button class="x">×</button>${pulsarSvg()}<div><h3>The Golden Record · 金唱片</h3><p>Where we are from<small>这张图用 14 颗脉冲星的方向和闪烁的快慢，标出太阳在银河里的位置。</small></p><p>Who we are<small>唱片里有 115 幅图、地球上的各种声音、55 种语言的问候和音乐。</small></p><button class="play">▶ Hello from the children of planet Earth.</button></div>`);
          recPanel.querySelector('.x').onclick = () => { recPanel.remove(); recPanel = null; };
          recPanel.querySelector('.play').onclick = () => { try { new Audio('/audio/yingyu-9s/u6/hello-earth.m4a').play(); } catch (e) { /* ignore */ } };
        };

        // ── 第 4 段：在路上睡觉 / 更快的飞船 → 到比邻星要多少年
        let choice = null, crew = null;
        const yearsAt = (kms) => 4.0e13 / kms / (3600 * 24 * 365.25);
        const choiceUI = () => {
          choice = el('sr-choice', '<button data-k="sleep">sleep during the journey · 在路上睡觉</button><button data-k="fast">much faster spacecraft · 更快的飞船</button>');
          crew = el('sr-crew', '👩‍🚀 👨‍🚀 👩‍🚀');
          const st = { sleep: false, fast: false, v: 17 };
          const show = () => { const y = yearsAt(st.v); readText(`<div class="n">${y >= 1000 ? `about ${(Math.round(y / 1000) * 1000).toLocaleString('en-US')}` : `about ${Math.round(y)}`} <small>years</small></div><div class="z">到比邻星 · 速度 ${st.v >= 1000 ? `光速的 ${Math.round((st.v / 299792) * 100)}%` : `${st.v} km/s（旅行者 1 号的速度）`}</div>`); crew.textContent = st.sleep ? '😴 😴 😴  sleeping, like some animals do in winter' : '👩‍🚀 👨‍🚀 👩‍🚀'; };
          choice.addEventListener('click', (e) => {
            const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; st[k] = !st[k]; b.classList.toggle('on', st[k]);
            if (k === 'fast') { const v0 = st.v, v1 = st.fast ? 0.2 * 299792 : 17, t0 = performance.now(); const off = W.tick(() => { const q = Math.min(1, (performance.now() - t0) / 1400); st.v = Math.round(Math.exp(Math.log(v0) + (Math.log(v1) - Math.log(v0)) * q)); show(); if (q >= 1) off(); }); sp.vis.dots.add('sail'); sp.vis.labels.add('sail'); S.sailAt = 0; S.sailV = st.fast ? 1 : 0.0003; }
            show();
          });
          show();
        };
        const clearChoice = () => { choice?.remove(); crew?.remove(); choice = null; crew = null; };
        W.tick((dt) => { if (S.sailAt == null || !sp.group.visible) return; S.sailAt = Math.min(0.82, S.sailAt + dt * (S.sailV ?? 0) * 0.18); sailDot.km.copy(POS.proxima).multiplyScalar(S.sailAt); });

        // ── 读完：四段路 + 1c 的段意（拖到段上，那一段就打开：课文里的那句和 1d 的细节）
        let lay = null, chips = null, qTitle = null;
        const PARAS = [
          ['Paragraph 1', '“…people have looked up at the stars and wondered…”', ['looked up at the stars and wondered', 'learnt the truth about stars']],
          ['Paragraph 2', '“…still a long way from Earth’s second-closest star…”', ['Voyager 1, launched in 1977', 'carried a special record', '25 billion km vs 40 trillion km']],
          ['Paragraph 3', '“…The challenge of visiting the stars gets even bigger…”', ['Mars: around six to nine months', 'health and safety problems']],
          ['Paragraph 4', '“…not a completely wild dream…”', ['sleep during their journey', 'develop much faster spacecraft']],
        ];
        const MAIN = [['A', 'Long distance space travel is difficult for humans.'], ['B', 'Humans have long been curious about the stars.'], ['C', 'In the future, it may be possible to visit a star.'], ['D', 'No spacecraft has travelled close to a star.']];
        const structureUI = () => {
          qTitle = el('sr-q', '<small>1c · 1d</small>Can we visit the stars one day?');
          lay = el('sr-lay', PARAS.map(([p, q, d], i) => `<div class="sr-card" data-i="${i}"><div class="p">${p}</div><div class="slot">把段意拖到这里</div><div class="q">${q}</div><div class="d">${d.map((x) => `<div>${x}</div>`).join('')}</div></div>`).join(''));
          chips = el('sr-chips', MAIN.map(([k, t]) => `<div class="sr-chip" data-k="${k}"><b>${k}</b>${t}</div>`).join(''));
          for (const c of chips.querySelectorAll('.sr-chip')) {
            c.addEventListener('pointerdown', (e) => {
              const r = c.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; const ghost = c.cloneNode(true); ghost.classList.add('drag'); ghost.style.width = `${r.width}px`; document.body.append(ghost);
              const mv = (ev) => { ghost.style.left = `${ev.clientX - ox}px`; ghost.style.top = `${ev.clientY - oy}px`; for (const card of lay.children) { const cr = card.getBoundingClientRect(); card.classList.toggle('over', ev.clientX > cr.left && ev.clientX < cr.right && ev.clientY > cr.top && ev.clientY < cr.bottom); } };
              const upH = (ev) => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upH); ghost.remove(); const card = [...lay.children].find((cd) => cd.classList.contains('over')); for (const cd of lay.children) cd.classList.remove('over'); if (card) { const slot = card.querySelector('.slot'); if (slot.dataset.k) chips.querySelector(`[data-k="${slot.dataset.k}"]`).style.visibility = ''; for (const other of lay.querySelectorAll('.slot')) if (other.dataset.k === c.dataset.k) { other.dataset.k = ''; other.classList.remove('full'); other.textContent = '把段意拖到这里'; other.closest('.sr-card').classList.remove('open'); } slot.classList.add('full'); slot.innerHTML = c.innerHTML; slot.dataset.k = c.dataset.k; card.classList.add('open'); c.style.visibility = 'hidden'; } };
              mv(e); addEventListener('pointermove', mv); addEventListener('pointerup', upH); e.preventDefault();
            });
          }
        };
        const clearStructure = () => { lay?.remove(); chips?.remove(); qTitle?.remove(); lay = chips = qTitle = null; };

        // ── 迁移材料
        let textCard = null;
        // ── 结尾：一条线从李白到今天
        let timeline = null;

        // ── 走进织女星：望远镜的圆框收拢，星越来越近，换成太空里那颗真实的太阳
        const scope = el('sr-scope'); scope.style.setProperty('--r', '140vmax');
        const scopeTo = (r, ms = 900) => new Promise((done) => { const r0 = parseFloat(scope.style.getPropertyValue('--r')) || 140, t0 = performance.now(); const off = W.tick(() => { const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); scope.style.setProperty('--r', `${r0 + (r - r0) * e}vmax`); if (k >= 1) { off(); done(); } }); });

        const PARA = ['Paragraph 1 · Imagination', 'Paragraph 2 · Achievement', 'Paragraph 3 · Challenge', 'Paragraph 4 · Expectation'];
        const reset = () => { sp.vis.labels = new Set(); sp.vis.dots = new Set(); sp.vis.orbits = 0; sp.vis.voyager = 1; sp.vis.galaxy = 0; for (const o of sp.lines) if (!o.orbit) o.on = false; S.extra = null; clearRail(); clearChoice(); clearStructure(); recPanel?.remove(); recPanel = null; if (recHit) { W.untag(recHit); recHit = null; } textCard?.remove(); textCard = null; timeline?.remove(); timeline = null; S.sailAt = null; S.revealNow = null; };
        const labels = (...k) => { for (const x of k) sp.vis.labels.add(x); };
        const tview = (o) => Object.assign(tcam, { pos: tcam.pos.clone(), look: tcam.look.clone(), fov: tcam.fov }, o);

        const BEATS = [
          { // 0 第 1 段：人们抬头看星星（李白的楼）
            enter: () => { towerView(); readout(null); tview({ fov: 55, look: new THREE.Vector3(-15, 24.8, -70.5) }); showHits(); },
            cap: { head: PARA[0], en: 'people have <span class="k">looked up at the stars</span> and <span class="k">wondered</span> what they were like', keys: ['looked up at the stars', 'wondered'], zh: '人类一直抬头看星星，想知道它们是什么样子。点一点天上，看古人怎么想。' },
          },
          { // 1 古人以为那是神灵、神秘的世界
            enter: () => { towerView(); readout(null); showHits(); for (const k of Object.keys(hits)) if (!hits[k].shown) myth(k); },
            cap: { head: PARA[0], en: 'these points of light were from <span class="k">gods</span> or other <span class="k">mysterious worlds</span>', keys: ['gods', 'mysterious worlds'], zh: '许多古代文化认为，这些光点来自神灵或别的神秘世界——恐惊天上人。' },
          },
          { // 2 科学发展，人们知道了真相：望远镜里，织女星是一颗真实的太阳
            enter: async (back) => {
              readout(null);
              if (back) { spaceView(); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.75, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega'); return; }
              towerView(); hideHits(); const my = beat;
              const vd = tower.vega.clone(); tview({ look: camera.position.clone().add(vd.clone().multiplyScalar(100)), fov: 55 });
              await scopeTo(34, 1100); if (beat !== my || dead) { scopeTo(140, 300); return; }
              tview({ fov: 4 }); await new Promise((r) => setTimeout(r, 1300)); if (beat !== my || dead) { scopeTo(140, 300); return; }
              spaceView(); sp.jump({ tgt: POS.vega, S: RAD.vega / 0.35, dir: new THREE.Vector3(0.3, 0.2, 1), dist: 10, fov: 45 }); labels('vega');
              sp.fly({ S: RAD.vega / 0.75 }, 2.4); await scopeTo(140, 1200);
            },
            cap: { head: PARA[0], en: 'as science and technology developed, we <span class="k">learnt the truth</span> about stars', keys: ['learnt the truth about stars', 'real places like our own sun'], zh: '随着科学技术发展，人们知道了星星的真相：织女星是一颗真实的太阳。' },
          },
          { // 3 比任何人想的都远：从织女星退回来，太阳只是远处的一颗星
            enter: () => { spaceView(); labels('vega', 'sun'); readout(25 * LY, 3); return sp.fly(lineView(POS.sun, POS.vega), 4.2); },
            cap: { head: PARA[0], en: 'farther away than anyone imagined … <span class="k">Can we visit the stars one day?</span>', keys: ['farther away than anyone imagined', 'Can we visit the stars one day?'], zh: '它们比任何人想象的都远。我们有一天能去星星那里吗？' },
          },
          { // 4 第 2 段：飞得最远的人造物体——旅行者 1 号（NASA 模型）
            enter: (back) => { spaceView(); labels('voyager'); sp.vis.voyager = 0; readout(null); const ax = sp.vgAxes(); return sp.fly({ tgt: POS.voyager, S: 0.0022, dir: ax.z.clone().multiplyScalar(0.62).add(ax.x.clone().multiplyScalar(0.7)).add(ax.y.clone().multiplyScalar(0.28)).normalize(), dist: 9.5, fov: 40, up: ax.y }, back ? 1.8 : 4.4); },
            cap: { head: PARA[1], en: 'The man-made object which has <span class="k">travelled farthest</span> from Earth is <span class="k">Voyager 1</span>', keys: ['travelled farthest', 'Voyager 1', 'launched in 1977'], zh: '飞得离地球最远的人造物体，是 1977 年发射的旅行者 1 号。' },
          },
          { // 5 金唱片：点开看“我们是谁、从哪里来”
            enter: () => {
              spaceView(); sp.vis.voyager = 0; readout(null); const ax = sp.vgAxes();
              recHit = W.tag('<div class="sr-rec"></div>', () => sp.place(POS.voyager, new THREE.Vector3()), { click: openRecord });
              return sp.fly({ tgt: POS.voyager, S: 0.0018, dir: ax.x.clone().multiplyScalar(0.9).add(ax.z.clone().multiplyScalar(0.55)).add(ax.y.clone().multiplyScalar(0.2)).normalize(), dist: 9.5, fov: 40, up: ax.y }, 2.4);
            },
            cap: { head: PARA[1], en: 'a <span class="k">special record</span> … It shows <span class="k">who we are</span> and <span class="k">where we are from</span>', keys: ['a special record', 'who we are', 'where we are from'], zh: '它带着一张唱片，告诉可能遇到它的外星生命：我们是谁，从哪里来。点一下唱片。' },
          },
          { // 6 25 billion km：把旅行者 1 号拖到该在的位置
            enter: () => {
              spaceView(); sp.vis.orbits = 1; labels('sun', 'neptune', 'uranus', 'saturn'); readout(null); sp.vis.voyager = 0;
              sp.fly(solarView(6e9), 2.6);
              askDistance({ label: 'Voyager 1', dirN: vgDir, realKm: 2.5e10, show: () => { sp.vis.voyager = 1; labels('voyager'); } });
            },
            cap: { head: PARA[1], en: 'By 2025, Voyager 1 was over <span class="k">25 billion kilometres</span> from Earth', keys: ['25 billion kilometres'], zh: '到 2025 年，旅行者 1 号离地球已经超过 250 亿千米。把它拖到你认为的位置。' },
          },
          { // 7 比邻星：40 trillion km（4.2 光年：光也要走 4.2 年）
            enter: () => {
              spaceView(); labels('sun'); readout(null);
              sp.fly(solarView(4e10), 2.4);
              const pdir = POS.proxima.clone().normalize();
              askDistance({ label: 'Proxima Centauri', dirN: pdir, realKm: 4.0e13, start: 2.5e10, show: () => { labels('proxima', 'light'); starLine.on = true; sp.vis.dots.add('light'); const t0 = performance.now(); S.extra = () => { const k = ((performance.now() - t0) / 6000) % 1; lightDot.km.copy(POS.proxima).multiplyScalar(k); sp.tags.light.el.firstChild.innerHTML = `light · ${(k * 4.24).toFixed(1)} years<small>光走了 ${(k * 4.24).toFixed(1)} 年</small>`; }; } });
            },
            cap: { head: PARA[1], en: 'That star is <span class="k">4.2 light years</span> away—about <span class="k">40 trillion kilometres</span>!', keys: ['4.2 light years', '40 trillion kilometres'], zh: '比邻星在 4.2 光年外（光也要走 4.2 年），大约 40 万亿千米。' },
          },
          { // 8 第 3 段：人类亲自到过的最远处（拉回地月，阿波罗 13 号）
            enter: () => { spaceView(); apollo.on = true; labels('earth', 'moon', 'apollo'); readout(400000, 3.6); return sp.fly(earthMoonView, 4.4); },
            cap: { head: PARA[2], en: 'The farthest that any human has travelled … only about <span class="k">400,000 kilometres</span>', keys: ['only about 400,000 kilometres', 'the far side of the moon'], zh: '人类亲自到过的最远处，只有大约 40 万千米，在月球背面。' },
          },
          { // 9 去火星六到九个月：吃什么喝什么？健康和安全呢？
            enter: () => {
              spaceView(); sp.vis.orbits = 1; hohLine.on = true; sp.vis.dots.add('craft'); labels('earth', 'mars', 'sun', 'craft'); readout(null);
              const t0 = performance.now(); let shown = -1;
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 2400) / 7000)); craft.km.copy(hoh[Math.floor(k * (hoh.length - 1))]); const m = Math.floor(k * 8.5); if (m !== shown) { shown = m; const qn = m >= 5 ? '<br>How about their health and safety?' : m >= 2 ? '<br>What will they eat and drink?' : ''; sp.tags.craft.el.firstChild.innerHTML = `month ${m}<small>第 ${m} 个月</small>${qn ? `<span style="display:block;font:italic 14px Georgia;color:#ffd59a;margin-top:4px">${qn.replace('<br>', '')}</span>` : ''}`; } };
              return sp.fly({ tgt: POS.sun, S: (1.9 * AU_) / 6, dir: new THREE.Vector3(0.0, 0.85, 0.52), dist: 12, fov: 45 }, 3.0);
            },
            cap: { head: PARA[2], en: 'even a journey to the planet Mars will take around <span class="k">six to nine months</span>', keys: ['six to nine months', 'eat and drink', 'health and safety'], zh: '就连去火星也要六到九个月：路上吃什么、喝什么？健康和安全呢？' },
          },
          { // 10 去另一颗恒星：几十万年
            enter: () => {
              spaceView(); starLine.on = true; labels('proxima', 'sun'); readout(null);
              const t0 = performance.now();
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 1800) / 6500)); const yrs = Math.pow(10, 1 + k * 4); readText(`<div class="n">${yrs >= 100000 ? '100,000+' : Math.round(yrs).toLocaleString('en-US')} <small>years</small></div><div class="z">飞了这么多年，还在路上</div>`); };
              return sp.fly(starView, 3.4);
            },
            cap: { head: PARA[2], en: 'It might take <span class="k">hundreds of thousands of years</span> to get there!', keys: ['hundreds of thousands of years'], zh: '去另一颗恒星，可能要几十万年。' },
          },
          { // 11 第 4 段：不是完全的空想——在路上睡觉 / 更快的飞船；各国和科学家合作
            enter: () => { spaceView(); starLine.on = true; labels('proxima', 'sun'); choiceUI(); return sp.fly(starView, 1.2); },
            cap: { head: PARA[3], en: 'not a completely wild dream … <span class="k">sleep during their journey</span> … <span class="k">much faster spacecraft</span>', keys: ['sleep during their journey', 'much faster spacecraft', 'nations and scientists cooperating'], zh: '这不完全是空想：让宇航员在路上睡觉，或造出快得多的飞船；各国和科学家一起合作。' },
          },
          { // 12 人类拍到了别的星系
            enter: () => { spaceView(); sp.vis.galaxy = 1; labels('galaxy'); readout(null); const perp = new THREE.Vector3().crossVectors(galaxyDir, new THREE.Vector3(0, 1, 0)).normalize(); return sp.fly({ tgt: POS.sun, S: 3e15, dir: galaxyDir.clone().negate().add(perp.multiplyScalar(0.32)).normalize(), dist: 14, fov: 50 }, 2.8); },
            cap: { head: PARA[3], en: 'Humans have <span class="k">photographed other galaxies</span>', keys: ['photographed other galaxies'], zh: '人类拍到了别的星系，' },
          },
          { // 13 踏上了月球
            enter: () => { spaceView(); sp.vis.dots.add('apollo11'); labels('apollo11'); readout(null); const n = sp.dots.apollo11.km.clone().sub(POS.moon).normalize(); return sp.fly({ tgt: POS.moon, S: RAD.moon / 2.2, dir: n.clone().add(new THREE.Vector3(0, 0.2, 0)).normalize(), dist: 10, fov: 45 }, 3.4); },
            cap: { head: PARA[3], en: '<span class="k">set foot on the moon</span>', keys: ['set foot on the moon'], zh: '登上了月球，' },
          },
          { // 14 把火星车送上了火星（祝融号：Section A 的新闻）
            enter: () => { spaceView(); sp.vis.dots.add('zhurong'); labels('zhurong'); readout(null); const n = sp.dots.zhurong.km.clone().sub(POS.mars).normalize(); return sp.fly({ tgt: POS.mars, S: RAD.mars / 2.2, dir: n.clone().add(new THREE.Vector3(0, 0.15, 0)).normalize(), dist: 10, fov: 45 }, 3.4); },
            cap: { head: PARA[3], en: 'and even successfully <span class="k">landed rovers on Mars</span>', keys: ['landed rovers on Mars'], zh: '还把火星车送上了火星。' },
          },
          { // 15 读完：1c 的段意放到四段上，1d 的细节跟着出来
            enter: () => { spaceView(); starLine.on = true; readout(null); structureUI(); return sp.fly({ ...starView, dir: new THREE.Vector3(0.02, 1, 0.12), up: new THREE.Vector3(0, 0, -1), S: 4.0e13 / 7 }, 2.2); },
            cap: null,
          },
          { // 16 一段没读过的材料：把新视野号拖到它该在的位置
            enter: () => {
              spaceView(); sp.vis.orbits = 1; labels('sun', 'neptune', 'uranus'); readout(null);
              textCard = el('sr-text', '<div class="p">New text · 课本外的同难度短文</div><div class="b">New Horizons was launched in 2006. In 2015, it flew past Pluto, about 5 billion kilometres from Earth.</div>');
              textCard.style.top = '30%';
              sp.fly(solarView(1.2e10), 2.4);
              askDistance({ label: 'New Horizons', dirN: POS.nh.clone().normalize(), realKm: 5.0e9, show: () => { sp.vis.dots.add('nh'); labels('nh'); textCard?.remove(); textCard = null; } });
            },
            cap: { head: 'New text', en: 'New Horizons flew past Pluto, about <span class="k">5 billion kilometres</span> from Earth', keys: ['5 billion kilometres'], zh: '读完这两句，把新视野号拖到你认为的位置。' },
          },
          { // 17 从旅行者 1 号回望：地球只是一个暗淡的蓝点
            enter: () => { spaceView(); labels('earth', 'sun'); sp.vis.voyager = 0; readout(null); return sp.fly({ tgt: POS.earth, S: POS.voyager.distanceTo(POS.earth) / 14, dir: POS.voyager.clone().sub(POS.earth).normalize(), dist: 14, fov: 1.6 }, 4.0); },
            cap: { head: 'From Voyager 1', en: 'From out here, Earth is just a <span class="k">pale blue dot</span>.', keys: ['a pale blue dot'], zh: '从旅行者 1 号那里回头看，地球只是一个暗淡的蓝点。' },
          },
          { // 18 回到那座楼：从李白到今天
            enter: () => {
              towerView(); readout(null); tview({ fov: 55, look: new THREE.Vector3(-15, 24.8, -70.5) });
              timeline = el('sr-line', [['8 世纪 · 李白', '手可摘星辰'], ['1977', 'Voyager 1 was launched.'], ['2025', '25 billion km from Earth'], ['one day', 'we will reach the stars.']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''));
              [...timeline.children].forEach((d, i) => setTimeout(() => d.classList.add('on'), 400 + i * 700));
            },
            cap: { head: PARA[3], en: 'It seems likely that <span class="k">one day we will reach the stars</span>.', keys: ['one day we will reach the stars'], zh: '看起来，总有一天我们会到达星星那里。' },
          },
          { // 19 单元大问题
            enter: () => { towerView(); readout(null); tview({ fov: 50, look: new THREE.Vector3(-12, 34, -70) }); },
            cap: { head: 'Unit 6 · BIG Question', en: '<span class="k">What does it take to explore space?</span>', keys: ['What does it take to explore space?'], zh: '“探索和发现新事物、新地方，是人之所以为人的一部分。”探索太空，需要什么？' },
          },
        ];

        const go = async (i, back = false) => {
          if (i < 0 || i >= BEATS.length) return;
          beat = i; reset();
          W.caption(BEATS[i].cap);
          W.nav({ onPrev: () => go(beat - 1, true), onNext: () => { if (S.revealNow && rail && !rail.el.style.opacity) { S.revealNow(); return; } go(beat + 1); }, canPrev: i > 0, canNext: i < BEATS.length - 1, nextText: i === BEATS.length - 1 ? '读完了' : '下一步 ▶' });
          W.bloomPass.strength = sp.group.visible || i >= 2 ? 0.7 : 0.45;
          await BEATS[i].enter(back);
        };
        W.tick((dt, t) => { if (S.extra) S.extra(dt, t); });
        S.go = go;
        go(0);
      },
      dispose() { dead = true; W?.dispose(); style?.remove(); },
      update() {},
      debug: { get beat() { return beat; }, go: (i) => S.go?.(i), qa: [{ name: '第 1 段', run: () => {}, wait: 1.0 }, { name: '旅行者 1 号', run: () => S.go(4), wait: 5.0 }, { name: '读完', run: () => S.go(15), wait: 2.6 }] },
    };
  },
};
