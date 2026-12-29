// 初中地理 七上 第一章第三节 地球的运动 · 地球的自转（课本第 21–23 页，图 1.18 昼与夜、图 1.19 演示、图 1.20 林林和妈妈互致问候、思与学“是天转还是地转”）。
//
// 一个问题：太阳每天东升西落，真的是太阳在绕着我们走吗？
// 上面是从太空看的地球，下面是从北京“揭”下来的一块地面：同一件事，两个地方看。课本这一段的因果按顺序演：
//   1. 地球不透明，太阳只照亮一半 → 地球自西向东转 → 北京从暗的一半转进亮的一半：在地上看，就是太阳从东边升起；转出去，就是太阳从西边落下；
//   2. 林林天亮出门、天黑睡觉（日出而作，日落而息）；倒着转，太阳就从西边出来；
//   3. 妈妈在纽约，几乎在地球另一边：同一时刻一个上午、一个晚上（图 1.20），打电话要找两个人都醒着的时候；
//   4. 换成“太阳绕着地球转”：站在地上看到的一模一样。所以古人分不出是天转还是地转。
// 教学示意：按春分、秋分画（太阳直射赤道，6 点日出、18 点日落）；这时地轴和太阳光垂直。从北极上空附近看（和图 1.20 一样），北京在北纬 40°，一整天都转不到背面去：日出、日落两头都看得见。算法在 kit/dayspin.js。
import * as THREE from 'three';
import { seg, buttons } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { liveLabel } from './kit/livelabel.js';
import { groundView } from './kit/groundview.js';
import { h } from '../ui/Panel.js';
import { ll2v } from './kit/plates.js';
import { earthMaps } from '../live/WorldEarth.js';
import * as T from './kit/dayspin.js';

const { D2R, BJ, NY } = T, R = 0.075, CY = 0.142, CZ = -0.034, ORB = 0.122, TILT = 50;
const PINK = '#d23f86', GREEN = '#4f8a22', INK = '#1c2a44', START = -3.6;          // 一打开：北京凌晨，还差一点天亮
const V = (lat, lon, r) => new THREE.Vector3(...ll2v(lat, lon)).multiplyScalar(r), wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180;
const az = (deg, r, y = 0) => new THREE.Vector3(Math.cos(deg * D2R) * r, y, -Math.sin(deg * D2R) * r);
const F = '"PingFang SC", "Songti SC", sans-serif';
const START_TXT = '上面是地球，从北极上空附近看；下面这块地面是从北京揭下来的，林林就住在这里。<b>按住地球往右拖</b>，看她的头顶上会发生什么。';

export default {
  id: 'dayspin',
  fig: '图1.18',
  title: '地球的自转和昼夜交替',
  flow: 'explore',
  ask: '太阳每天从东边升起，从西边落下。真的是太阳在绕着我们走吗？',
  need: '转地球，看林林那里日出、日落；给妈妈打通电话；再让太阳绕着地球转一圈，比一比',
  conclusion: {
    page: 25,
    quote: '太阳每天东升西落，昼夜也随之交替，这种自然现象是地球的自转造成的。地球的自转是指地球绕着地轴的旋转运动。地球自转的方向是自西向东，自转一周的时间是一天。……地球是一个不透明的球体，在任何时刻，太阳只能照亮地球的一半。被太阳照亮的半球处于白昼，是昼半球；未被太阳照亮的半球处于黑夜，是夜半球。地球不停地自西向东自转，昼夜也就不断交替。早晨自东方迎来黎明的曙光，傍晚由西方送走黄昏的落日。随着地球自转，地球上经度不同的地方，会出现时间的差异。',
    why: '太阳没有绕着我们走，是我们脚下的地在转。北京从暗的一半转进亮的一半，在地上看就是太阳从东边升起；转出去，就是太阳从西边落下。<br>地球不透明，所以总是一半亮、一半暗；地球在转，所以亮和暗才会轮换。少了哪一个，都没有现在的一天。<br>北京和纽约差不多在地球的两边，同一时刻多半一个在白天、一个在黑夜，所以妈妈说“林林，上午好”，林林说“妈妈，晚上好”。<br>站在地上，天转和地转看起来一模一样，所以光靠眼睛看日出日落，说服不了古人；后来有了望远镜，人们看到了更多的天文现象，“日心说”才逐渐被关注。',
    src: '课本第 21–23 页 · 第一章 第三节 地球的运动',
  },

  create({ tag, camera }) {
    const root = new THREE.Group(), fresh = () => ({ U: START, spin: 0, sun: 0, who: 'earth', call: false, saw: {}, sky: {}, used: false });
    const S = { ...fresh(), play: 0, drag: null, two: 0, in: 1 };
    let W = null, back = 0, skyRun = 0, backSaid = false;
    S.spin = (START - 12) * 15;          // spin：地球转到哪（0° 经线的方位）；sun：太阳在哪个方位。两个只有相对的角度决定几点

    // ---- 上面：从太空看的地球，和太阳 ----
    const rig = new THREE.Group(); rig.position.set(0, CY, CZ); root.add(rig);
    const M = earthMaps(), us = { value: new THREE.Vector3(1, 0, 0) };
    const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 88), new THREE.ShaderMaterial({
      uniforms: { day: { value: M.day }, night: { value: M.night }, s: us },
      vertexShader: 'varying vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D day; uniform sampler2D night; uniform vec3 s; varying vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          float d = dot(normalize(vP), s), k = smoothstep(-0.05, 0.07, d);
          vec3 base = texture2D(day, vUv).rgb, lights = texture2D(night, vUv).rgb;
          vec3 c = mix(base * vec3(0.13, 0.16, 0.26) + lights * vec3(1.0, 0.8, 0.5) * 1.3, base * (0.64 + 0.9 * max(d, 0.0)), k);
          c += vec3(1.0, 0.5, 0.18) * 0.2 * exp(-pow(d / 0.05, 2.0));
          float rim = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0); c += vec3(0.35, 0.6, 1.0) * rim * (0.15 + 0.5 * k);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    const spin = new THREE.Group(); rig.add(spin); spin.add(globe);
    const steel = new THREE.MeshStandardMaterial({ color: 0x8d95a3, metalness: 0.5, roughness: 0.35 });
    for (const y of [1, -1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.018, 12), steel); m.position.y = y * (R + 0.007); m.raycast = () => {}; rig.add(m); }
    // 自转方向：绕着地轴的弯箭头（和图 1.18 一样）
    const turnM = new THREE.MeshBasicMaterial({ color: 0xe0457d, transparent: true }), turn = new THREE.Group(); turn.position.y = R + 0.0085; rig.add(turn);
    { const a = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0009, 8, 60, 285 * D2R).rotateX(-Math.PI / 2), turnM), c = new THREE.Mesh(new THREE.ConeGeometry(0.0028, 0.0066, 16), turnM), e = 285; c.position.copy(az(e, 0.011)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), az(e + 90, 1)); a.raycast = c.raycast = () => {}; turn.add(a, c); }
    // 太阳和平行的光
    const glow = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [o, c] of [[0, 'rgba(255,252,236,1)'], [0.3, 'rgba(255,238,176,1)'], [0.36, 'rgba(255,206,98,0.75)'], [0.6, 'rgba(255,180,70,0.2)'], [1, 'rgba(255,170,60,0)']]) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const sunG = new THREE.Group(); rig.add(sunG);
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false })); sun.scale.setScalar(0.06); sun.position.x = ORB + 0.012; sun.raycast = () => {}; sunG.add(sun);
    const rayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float t; varying vec2 vUv; void main(){ float e = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y)); float f = 0.45 + 0.55 * smoothstep(0.55, 1.0, fract(vUv.y * 2.0 - t)); gl_FragColor = vec4(1.0, 0.68, 0.2, e * f * 0.95); }' });
    for (const [y, z] of [[0.045, 0], [0.022, 0.026], [0.022, -0.026], [-0.022, 0.026], [-0.022, -0.026], [-0.045, 0]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.034, 6, 1, true).rotateZ(Math.PI / 2), rayM); m.position.set(0.099, y, z); m.raycast = () => {}; sunG.add(m); }
    const orbitM = new THREE.MeshBasicMaterial({ color: 0xe0902a, transparent: true, opacity: 0, depthWrite: false }), orbit = new THREE.Mesh(new THREE.TorusGeometry(ORB + 0.012, 0.0005, 6, 160).rotateX(Math.PI / 2), orbitM); orbit.raycast = () => {}; rig.add(orbit);
    // 北京、纽约：两小块地面贴在地球上，和下面那两块是同一个颜色的边
    const spot = (c, col) => { const g = new THREE.Group(), n = V(c.lat, c.lon, 1); g.position.copy(n).multiplyScalar(R * 1.002); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.001, 28), new THREE.MeshBasicMaterial({ color: 0xfff6e2 })), t = new THREE.Mesh(new THREE.TorusGeometry(0.0044, 0.0009, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: col })); d.raycast = t.raycast = () => {}; g.add(d, t); spin.add(g); return g; };
    spot(BJ, PINK); const nySpot = spot(NY, GREEN);

    // ---- 下面：站在地上看。林林的北京，妈妈的纽约 ----
    const kid = groundView({ kind: 'home', lat: BJ.lat, color: PINK }), mom = groundView({ kind: 'city', lat: NY.lat, color: GREEN }); root.add(kid.group, mom.group);

    // 取景用的占位（看不见）：两块地面从小长出来，妈妈那块后来才有，镜头一开始就给它们留好地方
    { const w = innerWidth < 600 ? 0.284 : 0.336, m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.004, 0.17), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.set(innerWidth < 600 ? -0.012 : 0, 0.002, 0.088); m.raycast = () => {}; m.renderOrder = -5; root.add(m);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), m.material); t.position.set(0, 0, -(ORB + 0.012) * 0.8).applyAxisAngle(new THREE.Vector3(1, 0, 0), TILT * D2R).add(rig.position); t.raycast = () => {}; root.add(t); }          // 上面这一小块：太阳绕到地球后面时最高的地方

    // ---- 字 ----
    const kidT = liveLabel(root, 0.0125, { px: 56, paper: PINK }), momT = liveLabel(root, 0.0125, { px: 56, paper: GREEN }), kidS = liveLabel(root, 0.0125, { px: 56, paper: '#d9cfb8' }), momS = liveLabel(root, 0.0125, { px: 56, paper: '#d9cfb8' }), tHint = liveLabel(rig, 0.012, { px: 54, paper: '#d9cfb8' }), bjL = liveLabel(rig, 0.0095, { align: 0 }), nyL = liveLabel(rig, 0.0095, { align: 1 });
    bjL.set([['北京', PINK, 800]]); nyL.set([['纽约', GREEN, 800]]);
    const dayL = airLabel(rig, '白昼', { h: 0.0115, color: '#b4531a', dim: 0 }), nightL = airLabel(rig, '黑夜', { h: 0.0115, color: '#2c3f78', dim: 0 }), turnL = airLabel(rig, '自西向东转', { h: 0.0088, color: '#c2266f', dim: 0 });
    turnL.position.set(0, R + 0.01, -0.024);
        const live = [tHint, kidT, momT, kidS, momS, bjL, nyL], air = [dayL, nightL, turnL];
    const tScale = noteBadge(tag, '教学示意：大小、距离不按比例，地面和人放大了很多；从北极上空附近看，所以地轴朝着我们这边；按春分、秋分画，6 点左右日出、18 点左右日落，别的日子白天黑夜不一样长；时间按北京时间和纽约的标准时间，不算夏令时');

    const say = (t) => W?.ui.status(t);
    const drawLog = () => {
      if (!W) return; const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t))), s = S.saw;
      if (s.dawn) r('北京转进亮的一半：', '天亮了，太阳从东边升起');
      if (s.noon) r('北京正对着太阳：', '中午，太阳在南边天上最高，影子最短');
      if (s.dusk) r('北京转进暗的一半：', '天黑了，太阳从西边落下');
      if (s.round) r('地球自转一周：', '一个白天加一个黑夜，就是一天');
      if (s.back) r('倒着转：', '太阳从西边升起。所以地球是自西向东转的');
      if (s.call) r('同一时刻：', '北京和纽约一个在亮的一半，一个在暗的一半，一个上午、一个晚上');
      if (s.sky) { r('让太阳绕着地球转：', '站在地上看，和地球自转一模一样'); r('是天转还是地转：', '16 世纪，哥白尼认为地球在自转的同时又围绕太阳公转；直到后来，伽利略用望远镜发现了支持“日心说”的天文现象，“日心说”才逐渐被关注'); }
      if (!rows.length) rows.push(h('div', { class: 'tl-row' }, h('small', {}, '还没有。先转一转地球。')));
      W.log.replaceChildren(...rows); if (s.dawn && s.dusk && s.call && s.sky) W.ui.unlock();
    };
    const see = (k) => { if (!S.saw[k]) { S.saw[k] = true; drawLog(); } };
    const dayDiff = () => Math.floor(T.watch(S.U, BJ) / 24) - Math.floor(T.watch(S.U, NY) / 24), both = () => T.awake(T.watch(S.U, BJ)) && T.awake(T.watch(S.U, NY));

    // ---- 转：时间往后走 d 小时。地球转，或者太阳绕着走，相对的角度一样 ----
    let total = 0;
    /** 两种转法都看过日出和日落，才说得上“一模一样” */
    const same = () => { if (S.saw.sky || !S.sky.dawn || !S.sky.dusk || !S.saw.dawn || !S.saw.dusk) return false; see('sky'); say('看林林那块地面：太阳都是东边升、西边落，<b>和地球自转时一模一样</b>。光站在地上看，分不出是天在转还是地在转，所以古人以为是天在转。'); return true; };
    const go = (d) => {
      if (!d) return; const was = S.U, sky = S.who === 'sky'; S.U += d; if (sky) S.sun -= d * 15; else S.spin += d * 15;
      const a = T.solar(was, BJ), b = T.solar(S.U, BJ), pass = (x) => Math.floor((b - x) / 24) > Math.floor((a - x) / 24), rev = (x) => Math.floor((b - x) / 24) < Math.floor((a - x) / 24);
      if (d > 0) {
        back = 0; backSaid = false; if (sky) skyRun += d; else { total += d; if (total >= 24) see('round'); }
        const at = pass(6) ? 'dawn' : pass(12) ? 'noon' : pass(18) ? 'dusk' : pass(23.9) ? 'night' : ''; if (!at) return;
        if (sky) S.sky[at] = true; else if (at !== 'night') see(at);
        if (S.call) { same(); return; }
        if (sky) say({ dawn: '太阳绕到这边来，北京亮了：在地上看，太阳从<b>东边</b>升起。', noon: '太阳绕到正对着北京：中午，影子最短。', dusk: '太阳绕到那边去，北京暗了：在地上看，太阳从<b>西边</b>落下。', night: '太阳绕到地球的另一边去了：北京是半夜。' }[at]);
        else say({ dawn: '北京从暗的一半转进<b>亮的一半</b>：在地上看，就是太阳从<b>东边</b>升起，天亮了。接着转。', noon: '北京转到正对着太阳：中午，太阳在天上最高，影子最短。太阳没有动，动的是我们脚下的地。', dusk: '北京转进<b>暗的一半</b>：在地上看，就是太阳从<b>西边</b>落下，天黑了。林林回家，灯亮了。', night: '北京背对着太阳：半夜。地球不透明，太阳照不到这一面。' }[at]);
        same();
      } else {
        back -= d; if (sky) skyRun = Math.max(0, skyRun + d); else total = Math.max(0, total + d);
        if (S.call || back < 0.4) return; const up = rev(18), down = rev(6); if (!up && !down) { if (!backSaid) { backSaid = true; say(sky ? '现在是<b>倒着绕</b>，和真实的方向相反。看林林头顶的太阳往哪边走。' : '现在是<b>倒着转</b>，和真实的方向相反。看林林头顶的太阳往哪边走。'); } return; }
        if (down) say(`${sky ? '太阳倒着绕' : '地球倒着转'}：太阳往<b>东边</b>落下去了。再接着倒，看它从哪边升起来。`);
        else if (sky) say('太阳倒着绕：太阳从<b>西边</b>升起来了，和我们每天看到的相反。倒回去就对了。'); else { see('back'); say('地球倒着转：北京从另一边转进亮的一半，太阳从<b>西边</b>升起来了！现实里没有这样的事，地球是<b>自西向东</b>转的。往右拖就转回来。'); }
      }
    };
    const stop = () => { S.play = 0; if (W) W.acts.btns[0].textContent = S.who === 'sky' ? '让太阳绕一天' : '让地球转一天'; };
    const setWho = (w) => { S.who = w; skyRun = 0; back = 0; backSaid = false; stop(); };
    const setCall = (on) => { S.call = on; if (W) W.acts.btns[1].textContent = on ? '挂掉电话' : '给妈妈打电话'; if (W) W.head.textContent = on ? '同一时刻，两个地方' : '北京的一天'; };
    /** 打电话的时候：两个人醒没醒，说什么 */
    let callKey = '';
    const callText = () => {
      if (!S.call || !W) { callKey = ''; return; }
      const a = T.watch(S.U, BJ), b = T.watch(S.U, NY), A = T.awake(a), B = T.awake(b), lit = (c) => T.sunLocal(T.solar(S.U, c), c.lat)[1] > 0, la = lit(BJ), lb = lit(NY), turnIt = S.who === 'sky' ? '拖着太阳绕' : '转地球', key = `${A}${B}${T.greet(a)}${T.greet(b)}${la}${lb}${S.who}`; if (key === callKey) return; const first = !callKey; callKey = key;
      const half = (x) => (x ? '亮的一半' : '暗的一半');
      if (A && B && la !== lb) { see('call'); say(`打通了！同一时刻，北京在${half(la)}，是<b>${T.word(a)}</b>；纽约在${half(lb)}，是<b>${T.word(b)}</b>。妈妈说“林林，${T.greet(a)}！”，林林说“妈妈，${T.greet(b)}！”`); }
      else if (A && B) say(`打通了！这会儿两边都看得见太阳：北京${T.word(a)}，太阳刚升起；纽约${T.word(b)}，太阳快落山了。再${turnIt}一点，等纽约天黑。`);
      else say(`${first ? '妈妈在纽约出差，差不多在地球的另一边。' : ''}${!A && !B ? '两个人都睡着了' : A ? '林林醒着，可是妈妈那里已经是深夜，睡着了' : '妈妈醒着，可是林林已经睡着了'}，电话没人接。<b>${turnIt}</b>，找一个两个人都醒着的时候。`);
    };

    // ---- 侧栏：同一时刻，两个地方各是几点 ----
    const drawBar = () => {
      const c = W.bar, g = c.getContext('2d'), w = c.width, L = 92, x = (t) => L + (t / 24) * (w - L - 12), rows = S.call ? [[BJ, PINK], [NY, GREEN]] : [[BJ, PINK]], ch = 26 + rows.length * 66 - 8; if (c.height !== ch) c.height = ch; g.clearRect(0, 0, w, c.height);
      const U0 = Math.floor(T.watch(S.U, BJ) / 24) * 24 - BJ.zone; g.textBaseline = 'middle';          // 一整条是北京的一天
      rows.forEach(([p, col], i) => {
        const y = 26 + i * 66, H = 34; for (let q = 0; q < 240; q++) { const U = U0 + q / 10, s = T.sunLocal(T.solar(U, p), p.lat)[1]; g.fillStyle = s > 0.08 ? '#f8dc8a' : s > -0.08 ? '#f0a868' : '#2c3b66'; g.fillRect(x(q / 10), y, (w - L - 12) / 240 + 0.6, H); if (T.awake(T.watch(U, p))) { g.fillStyle = col; g.fillRect(x(q / 10), y + H + 3, (w - L - 12) / 240 + 0.6, 6); } }
        g.textAlign = 'left'; g.font = `700 25px ${F}`; g.fillStyle = col; g.fillText(p.who, 10, y + 10); g.font = `500 19px ${F}`; g.fillStyle = '#6b6454'; g.fillText(p.name, 10, y + 36);
        g.textAlign = 'center'; for (let q = 0; q < 24; q += 1) { const t = T.hod(T.watch(U0 + q, p)); if (t % 6) continue; if (t % 12 || q === 0) continue; const X = x(q), n = T.sunLocal(T.solar(U0 + q, p), p.lat)[1] < 0.05; g.font = `600 19px ${F}`; g.fillStyle = n ? '#dfe6fa' : '#6a4a12'; g.fillText(t ? '中午' : '半夜', X, y + H / 2 + 1); }
      });
      const X = x(S.U - U0), y1 = 26 + rows.length * 66 - 16; g.strokeStyle = '#c4201a'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, 14); g.lineTo(X, y1); g.stroke(); g.fillStyle = '#c4201a'; g.beginPath(); g.arc(X, 12, 7, 0, 7); g.fill();
      const a = T.watch(S.U, BJ), b = T.watch(S.U, NY), t = `<b>北京</b> ${T.clock(a)}${S.call ? `<br><b>纽约</b> ${T.clock(b)}${dayDiff() ? '（还是前一天）' : ''}<br>北京在东边，时间比纽约早 13 小时。` : ''}`; if (W.read.dataset.h !== t) { W.read.innerHTML = t; W.read.dataset.h = t; } W.key.textContent = S.call ? '红线是现在；色条下面的细线是醒着的时候' : '红线是现在；细线是林林醒着的时候';
    };

    const q = new THREE.Quaternion(), front = new THREE.Vector3(), tmp = new THREE.Vector3(), facing = (n, o) => { tmp.copy(n).applyQuaternion(o.getWorldQuaternion(q)); globe.getWorldPosition(front); front.subVectors(camera.position, front).normalize(); return tmp.dot(front); };
    let barKey = '';
    const layout = (dt) => {
      const k = Math.min(1, dt * 3); S.two += ((S.call ? 1 : 0) - S.two) * k; if (Math.abs((S.call ? 1 : 0) - S.two) < 0.002) S.two = S.call ? 1 : 0;
      rig.rotation.x = TILT * D2R; S.in = Math.min(1, S.in + dt / 0.7); const grow = Math.max(0.001, S.in * S.in * (3 - 2 * S.in)), narrow = innerWidth < 600; spin.rotation.y = S.spin * D2R; sunG.rotation.y = S.sun * D2R; us.value.copy(az(S.sun - S.spin, 1));
      const sky = S.who === 'sky'; orbitM.opacity += ((sky ? 0.9 : 0) - orbitM.opacity) * k; turnM.opacity += ((sky ? 0 : 1) - turnM.opacity) * k; turn.visible = turnM.opacity > 0.02; orbit.visible = orbitM.opacity > 0.02;
      // 两块地面：先只有林林的，在正前面；打电话时她让到右边，妈妈的在左边长出来（和图 1.20 一样，一左一右）
      { const w = 1 - 0.2 * (orbitM.opacity / 0.9); sunG.scale.setScalar(w); orbit.scale.setScalar(0.8); }          // 太阳绕着走的时候圈子收小一点，绕到后面也不出画
      const e = S.two, X = narrow ? 0.082 : 0.106, ox = narrow ? -0.012 : 0, kx = (X + ox) * e, ks = (1.16 - (narrow ? 0.44 : 0.3) * e) * grow; sun.material.opacity = grow; kid.group.position.set(kx, 0.006, 0.092 - 0.03 * e); kid.group.scale.setScalar(ks); mom.group.position.set(ox - X, 0.006, 0.062); mom.group.scale.setScalar(Math.max(0.001, e * (narrow ? 0.72 : 0.86) * grow)); mom.group.visible = e > 0.02; nySpot.visible = e > 0.02; nySpot.scale.setScalar(Math.max(0.01, e));
      const a = T.watch(S.U, BJ), b = T.watch(S.U, NY), A = T.awake(a), B = T.awake(b); kid.set(T.solar(S.U, BJ), { awake: A, out: A && (S.call || T.sunLocal(T.solar(S.U, BJ), BJ.lat)[1] > 0), phone: S.call }, dt); mom.set(T.solar(S.U, NY), { awake: B, out: B, phone: S.call }, dt);          // 天黑就进屋，灯亮着；9 点半睡了才关灯。打电话时在院子里
      const top = (g, y) => [g.position.x, g.position.y + kid.top * g.scale.x + y, g.position.z];
      const flat = e < 0.5; kidT.position.set(...(flat ? [kid.group.position.x - 0.112, 0.03, kid.group.position.z] : top(kid.group, 0.012))); kidT.set([[flat ? '北京' : '林林 · 北京', PINK, 800], [T.clock(a), INK, 700]]).show(S.in > 0.7); momT.position.set(...top(mom.group, 0.012)); momT.set([['妈妈 · 纽约', GREEN, 800], [T.clock(b), INK, 700]]).show(S.call && e > 0.6);
      const talk = A && B; kidS.position.set(...top(kid.group, 0.026)); momS.position.set(...top(mom.group, 0.026)); kidS.set(talk ? [[`“妈妈，${T.greet(b)}！”`, '#8a2358', 700]] : [[A ? '没人接' : '睡着了', '#7a7466', 600]]).show(S.call && e > 0.6); momS.set(talk ? [[`“林林，${T.greet(a)}！”`, '#365f16', 700]] : [[B ? '没人接' : '睡着了', '#7a7466', 600]]).show(S.call && e > 0.6);
      const at = (c, r) => V(c.lat, c.lon, r).applyAxisAngle(new THREE.Vector3(0, 1, 0), S.spin * D2R); bjL.position.copy(at(BJ, R * 1.07)); nyL.position.copy(at(NY, R * 1.07)); bjL.show(facing(V(BJ.lat, BJ.lon, 1), spin) > 0.1); nyL.show(S.call && facing(V(NY.lat, NY.lon, 1), spin) > 0.1);
      dayL.position.copy(az(S.sun - 22, R, R * 0.16)); nightL.position.copy(az(S.sun - 158, R, R * 0.16)); dayL.setOn(S.in > 0.7 && facing(az(S.sun - 22, 1, 0.16), rig) > 0.1); nightL.setOn(S.in > 0.7 && facing(az(S.sun - 158, 1, 0.16), rig) > 0.1); turnL.setOn(!sky);
      tHint.position.set(0, -R * 0.75, R * 0.62); tHint.set(sky ? [['按住太阳，绕着地球拖', INK, 700]] : [['按住地球往右拖', INK, 700], ['自西向东转', '#7a7466', 500]]).show(!S.call && !S.drag && !S.play && (sky ? skyRun < 1.5 : !S.used)); tScale.loc(root, innerWidth <= 760 ? -0.135 : -0.185, 0.004, 0.13);
      if (W) { callText(); const key = `${Math.round(S.U * 12)}|${S.call}`; if (key !== barKey) { barKey = key; drawBar(); } }
    };

    // ---- 手：按住地球左右拖是自转，按住的地方跟着手走（按在北极那一边，左右是反的）；换成“太阳绕着地球转”，就按住太阳绕圈拖 ----
    const sunPick = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); sunPick.position.copy(sun.position); sunPick.userData.pick = true; sunG.add(sunPick);
    const cv = () => document.getElementById('c'), plane = new THREE.Plane(), hit = new THREE.Vector3(); let x0 = 0, a0 = 0, perPx = 1 / 40;
    const angle = (rc) => { plane.setFromNormalAndCoplanarPoint(tmp.set(0, 1, 0).applyQuaternion(rig.getWorldQuaternion(q)), rig.getWorldPosition(front)); if (!rc.ray.intersectPlane(plane, hit)) return null; rig.worldToLocal(hit); return Math.hypot(hit.x, hit.z) < 0.02 ? null : Math.atan2(-hit.z, hit.x) / D2R; };
    const over = (rc) => rc.intersectObjects([globe, sunPick], false).length > 0;
    const pointer = {
      down(rc, e) { if (!over(rc)) return false; stop(); S.used = true; S.drag = S.who; x0 = e?.clientX ?? 0; a0 = angle(rc); { const d = globe.getWorldPosition(front).distanceTo(camera.position), hitG = rc.intersectObject(globe, false)[0], far = hitG && rig.worldToLocal(hitG.point.clone()).z < -R * 0.3; perPx = ((2 * d * Math.tan((camera.fov * D2R) / 2)) / innerHeight / (R * globe.getWorldScale(tmp).x) / D2R / 15) * (far ? -1 : 1); } if (cv()) cv().style.cursor = 'grabbing'; return true; },
      move(rc, e) {
        if (!S.drag) { if (cv()) cv().style.cursor = over(rc) ? 'grab' : ''; return false; }
        if (S.drag === 'sky') { const a = angle(rc); if (a != null && a0 != null) go(-wrap(a - a0) / 15); if (a != null) a0 = a; } else { const x = e?.clientX ?? x0; go((x - x0) * perPx); x0 = x; } return true;
      },
      up() { if (!S.drag) return false; S.drag = null; if (cv()) cv().style.cursor = ''; return true; },
    };
    const reset = () => { stop(); setCall(false); Object.assign(S, fresh()); stop(); S.spin = (START - 12) * 15; total = back = skyRun = 0; backSaid = false; callKey = ''; W?.ui.relock?.(); W?.who.set(0); drawLog(); say(START_TXT); };
    const skip = () => { if (!S.play) throw new Error('没有在转'); while (S.play > 0.2) { S.play -= 0.1; go(0.1); } };
    layout(0);

    return {
      debug: { S, T, go, setWho, setCall, reset, both, picks: { globe, sun: sunPick }, qa: [
        { name: '换成太阳，再重来', run: () => { W.who.el.querySelectorAll('button')[1].click(); reset(); W.ui.go?.(1); }, wait: 1 },
        { name: '核对：重来以后按钮说的是地球', run: () => { if (W.acts.btns[0].textContent !== '让地球转一天') throw new Error(W.acts.btns[0].textContent); } },
        { name: '让地球转一天', run: () => W.acts.btns[0].click(), wait: 6 },
        { name: '快进到转完', run: skip, wait: 1 },
        { name: '核对：日出、中午、日落都看到', run: () => { if (!S.saw.dawn || !S.saw.noon || !S.saw.dusk || !S.saw.round) throw new Error(JSON.stringify(S.saw)); } },
        { name: '给妈妈打电话', run: () => W.acts.btns[1].click(), wait: 2 },
        { name: '转到两个人都醒着', run: () => { for (let i = 0; i < 240 && !both(); i++) go(0.1); go(1); }, wait: 1 },
        { name: '核对：打通了', run: () => { if (!S.saw.call) throw new Error('没打通'); } },
        { name: '换成太阳绕着地球转', run: () => W.who.el.querySelectorAll('button')[1].click(), wait: 1 },
        { name: '核对：按钮说的是太阳', run: () => { if (W.acts.btns[0].textContent !== '让太阳绕一天') throw new Error(W.acts.btns[0].textContent); } },
        { name: '转一天', run: () => W.acts.btns[0].click(), wait: 6 },
        { name: '快进到转完', run: skip, wait: 1 },
        { name: '核对：看出一模一样', run: () => { if (!S.saw.sky) throw new Error('没有触发'); } },
      ] },
      group: root,
      globe,
      arrive: () => { S.in = 0; layout(0); },
      card: false,
      emerge: 'flat',
      size: { w: 0.42, d: 0.32, h: 0.225 },
      view: { elev: 26, azim: 0, lookY: 0.42, frameMargin: 1.02 },
      pointer,
      save: () => ({ U: S.U, spin: S.spin, sun: S.sun, who: S.who, call: S.call, saw: { ...S.saw }, sky: { ...S.sky }, used: S.used }),
      restore: (o) => { stop(); Object.assign(S, o, { saw: { ...o.saw }, sky: { ...o.sky } }); stop(); setCall(S.call); W?.who.set(S.who === 'sky' ? 1 : 0); drawLog(); if (!S.call) say('接着刚才的。'); },
      mount(ui) {
        const bar = h('canvas', { width: 680, height: 158, style: 'width:100%;display:block' }), key = h('small', { style: 'display:block;opacity:.7;margin:2px 0 8px' }), read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
        const acts = buttons([
          { text: '让地球转一天', onClick: () => { const on = !S.play; stop(); S.used = true; if (on) { S.play = 24; acts.btns[0].textContent = '停一下'; } } },
          { text: '给妈妈打电话', ghost: true, onClick: () => { setCall(!S.call); if (!S.call) say(S.who === 'sky' ? '电话挂了。接着拖着太阳绕，或者换回<b>地球自转</b>比一比。' : '电话挂了。接着转地球，或者换成<b>太阳绕着地球转</b>试试。'); } }, { text: '重来', ghost: true, onClick: reset },
        ]);
        const who = seg('是地在转，还是天在转', ['地球自转', '太阳绕着地球转'], (_, i) => { const w = i ? 'sky' : 'earth'; if (w === S.who) return; setWho(w); if (!S.call) say(i ? '古人是这样想的：地球不动，太阳绕着地球走。<b>按住太阳拖一圈</b>，看林林的头顶上有什么不一样。' : '地球自己转，太阳不动。'); }, { value: 0 });
        const head = h('div', { class: 'bar-title' }, '北京的一天'); ui.controls.append(acts.el, who.el, head, bar, key, read);
        ui.data.append(h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W = { ui, head, bar, key, read, log, acts, who }; barKey = callKey = ''; drawLog(); layout(0); say(START_TXT);
      },
      update(dt) {
        const d = Math.min(dt, 0.05); rayM.uniforms.t.value += d * 0.6;
        if (S.play) { const k = Math.min(S.play, d * 1.15); S.play -= k; go(k); if (S.play <= 1e-6) { stop(); if (!S.call) say(S.who === 'sky' ? (S.saw.sky ? '太阳绕了一圈，林林过了一天，<b>和地球自转时看到的一模一样</b>。光站在地上看，分不出是天在转还是地在转，所以古人以为是天在转。' : '太阳绕了一圈，林林过了一天。换回<b>地球自转</b>，也转一天，比一比她看到的有什么不一样。') : '地球自转一周，北京过了一个白天、一个黑夜，这就是<b>一天</b>。太阳一直没动。现在<b>给妈妈打电话</b>：她在地球的另一边。'); } }
        layout(d); live.forEach((l) => l.tick(d)); air.forEach((l) => l.tick(d));
      },
      dispose() {},
    };
  },
};
