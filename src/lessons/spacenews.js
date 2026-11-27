// 英语 九年级上册 Unit 6 Beyond Earth · Section A 听说页（课本第 52–55 页，PDF 第 60–63 页）。
// 听说页的活法：世界摆好了，决定性的信息只在声音里；全班照听到的去动世界，世界照全班的理解演；听反了，
// 演出听反的那一版，再慢放那一句。
// 这一页的语法是被动语态（一般将来时 will be + 过去分词，也带一般过去时）。学生最常见的错：把句子里第一个名词
// 当成做事的人（VanPatten 的 First Noun Principle）。所以每一句都问同一件事：谁在动？
//   1. The Zhurong rover was carried to Mars by Tianwen-1.        天问一号带着祝融号去火星（选了祝融号：小小的火星车驮着大轨道器）
//   2. Samples from the far side of the moon were brought back by Chang'e-6.   嫦娥六号带着样品回来（选了样品：一小罐土拖着飞船）
//   3. The astronauts will be carried into space by a Long March rocket.       火箭带宇航员上天（选了宇航员：三个人举着火箭飞）
//   4. Will you be visited by other astronauts?（课本 2b 天宫课堂里的问题）       别的宇航员坐神舟来看“你”（选了“你”：你飞出空间站去找他们）
//   5. The Tiangong space station was completed in 2022.            谁建成的？句子没说——by thousands of people（升华：单元大问题 What does it take to explore space?）
// 光落在句子说的那一方（被动：被做的那一方）；做的人放在 by 后面，或者干脆不说。已经发生的留在世界里（祝融号留在火星上、
// 样品回到地球边），还没发生的（will be）是虚影，演完就淡去。
// 录音：Kokoro-82M（Apache-2.0）在制作时生成，public/audio/yingyu-9s/*.m4a；中国航天器的名字按拼音给英文发音拼写。
// 史实：祝融号 2021 年 5 月由天问一号送达火星着陆；嫦娥六号 2024 年 6 月从月球背面带回 1,935.3 克样品；天宫空间站 2022 年全面建成。
import * as THREE from 'three';
import { draggable } from './kit/interact.js';
import { sfx } from './kit/audio.js';
import earthUrl from './data/earth_relief.jpg';
import moonUrl from './data/moon.jpg';

const AUDIO = (k) => `/audio/yingyu-9s/${k}.m4a`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// 场景里的位置（实验单位，米；x 向右，y 向上，z 朝向镜头）
const E = V(-0.065, 0.06, -0.005), ER = 0.032;          // 地球
const M = V(0.07, 0.07, -0.085), MR = 0.0105;           // 月球
const R = V(0.172, 0.062, -0.02), RR = 0.019;           // 火星
const PAD = V(-0.172, 0, 0.07);                         // 发射台
const TG = V(-0.012, 0.098, 0.02);                      // 天宫（在地球右上方的轨道上）

const ITEMS = [
  {
    key: 'zhurong', time: 'past',
    text: 'The Zhurong rover <b>was carried</b> to Mars <b>by Tianwen-1</b>.',
    active: 'Tianwen-1 carried the Zhurong rover to Mars.',
    doer: 'tianwen', other: 'zhurong', subject: 'zhurong',
    ask: '谁在动？谁把谁带去了火星？点一下“在动的”那一个。',
  },
  {
    key: 'change6', time: 'past',
    text: 'Samples from the far side of the moon <b>were brought back by Chang’e-6</b>.',
    active: 'Chang’e-6 brought back samples from the far side of the moon.',
    doer: 'change6', other: 'samples', subject: 'samples',
    ask: '谁在动？谁把谁带回了地球？',
  },
  {
    key: 'rocket', time: 'future',
    text: 'The astronauts <b>will be carried</b> into space <b>by a Long March rocket</b>.',
    active: 'A Long March rocket will carry the astronauts into space.',
    doer: 'rocket', other: 'astros', subject: 'astros',
    ask: '这一句还没发生。谁带着谁上天？',
  },
  {
    key: 'visited', time: 'future',
    text: 'Will you <b>be visited by other astronauts</b>?',
    active: 'Will other astronauts visit you?',
    doer: 'visitors', other: 'you', subject: 'you',
    ask: '天宫课堂里的问题。“you”是空间站里的宇航员。谁去找谁？',
  },
  {
    key: 'tiangong', time: 'past', final: true,
    text: 'The Tiangong space station <b>was completed</b> in 2022.',
    active: '…… completed the Tiangong space station in 2022.',
    subject: 'tiangong',
    ask: '这一句：天宫是谁建成的？句子里说了吗？',
  },
];
const NAME = { tianwen: '天问一号', zhurong: '祝融号', change6: '嫦娥六号', samples: '月球样品', rocket: '长征火箭', astros: '宇航员', visitors: '来访的宇航员（神舟飞船）', you: '空间站里的“你”', tiangong: '天宫空间站' };

export default {
  id: 'spacenews',
  fig: 'Section A',
  title: '听新闻：谁在动',
  flow: 'explore',
  ask: '天问一号、祝融号、嫦娥六号、天宫……新闻里一句话，说的是谁做了什么？<br>不看字，只靠耳朵，你能听出谁在动吗？',
  need: '听一句，点一下在动的那一个。',
  conclusion: {
    page: 63, rect: [70, 60, 505, 232],
    quote: 'Will you be visited by other astronauts? More astronauts will be sent there. Exploration of the planet Mars and the moon will be continued. A new home for us human beings will be needed. It is believed that our understanding of the moon and the universe will be greatly improved.',
    why: '被动语态：句子先说被做的那一方（光照着的那个），动词用 be + 过去分词；做的人放在 by 后面。将来时就是 will be + 过去分词：More astronauts <b>will be sent</b> there.<br><br>听的时候别被第一个名词骗了：The Zhurong rover was carried … by Tianwen-1，先听到的是祝融号，带着它飞的却是天问一号。<br><br>做的人常常不说：不知道、不重要、或者大家都知道。The Tiangong space station was completed in 2022——没有说 by 谁。那个没说出来的 by，是成千上万的人。这也是单元的大问题：What does it take to explore space?',
    src: '课本 · Unit 6 Section A，Grammar Focus 4a（第 55 页）；2b 天宫课堂；史实：祝融号 2021 年着陆火星，嫦娥六号 2024 年带回月球背面样品，天宫 2022 年全面建成',
  },

  create({ tag, aim }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);
    const T0 = performance.now(), now = () => (performance.now() - T0) / 1000;
    let ui = null, dead = false, last = now();
    const S = { i: 0, phase: 'idle', choice: null, wrong: 0, right: 0, hint: 0, phaseAt: 0, done: false, tok: 0, revealed: false };
    const later = (ms, fn) => { const tok = S.tok; setTimeout(() => { if (!dead && tok === S.tok) fn(); }, ms); };          // 只在还是这一句的时候才做
    const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const lit = (o) => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o });
    const noray = (m) => { m.raycast = () => {}; return m; };
    const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = noray(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    const WHITE = lit({ color: 0xf1eee6, roughness: 0.45 }), GOLD = lit({ color: 0xd2a23c, metalness: 0.65, roughness: 0.32 }), DARK = lit({ color: 0x3a3a40, roughness: 0.5 });
    const RED = lit({ color: 0xc8352b, roughness: 0.5 }), BRASS = lit({ color: 0xb08d57, metalness: 0.6, roughness: 0.35 });
    const panelTex = tex(128, 64, (g, w, h) => { g.fillStyle = '#1f3d78'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,190,255,0.55)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const SOLAR = lit({ map: panelTex, roughness: 0.3, metalness: 0.3 });
    const L = new THREE.TextureLoader();

    // ================= 天体：书桌上的航天模型 =================
    const stand = (x, z, h, parent = group) => { mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.004, 32), BRASS, parent, x, 0.002, z); mesh(new THREE.CylinderGeometry(0.0011, 0.0011, h, 10), BRASS, parent, x, h / 2, z); };
    const earthMat = lit({ color: 0xffffff, roughness: 0.75 });
    L.load(earthUrl, (t) => { if (dead) return; t.colorSpace = THREE.SRGBColorSpace; earthMat.map = t; earthMat.needsUpdate = true; });
    const earth = mesh(new THREE.SphereGeometry(ER, 64, 40), earthMat, group, E.x, E.y, E.z); earth.rotation.y = 2.2;
    stand(E.x, E.z, E.y - ER);
    const moonMat = lit({ color: 0xd8d4cc, roughness: 0.95 });
    L.load(moonUrl, (t) => { if (dead) return; t.colorSpace = THREE.SRGBColorSpace; moonMat.map = t; moonMat.needsUpdate = true; });
    const moon = mesh(new THREE.SphereGeometry(MR, 48, 32), moonMat, group, M.x, M.y, M.z);
    stand(M.x, M.z, M.y - MR);
    const marsTex = tex(512, 256, (g, w, h) => { g.fillStyle = '#b5532f'; g.fillRect(0, 0, w, h); let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${90 + rnd() * 40},${40 + rnd() * 20},${25 + rnd() * 15},${0.15 + rnd() * 0.25})`; g.beginPath(); g.ellipse(rnd() * w, h * 0.2 + rnd() * h * 0.6, 10 + rnd() * 50, 6 + rnd() * 22, rnd() * 3, 0, 6.3); g.fill(); }
      g.fillStyle = 'rgba(250,240,230,0.85)'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 8, w, 8); });
    const mars = mesh(new THREE.SphereGeometry(RR, 48, 32), lit({ map: marsTex, roughness: 0.9 }), group, R.x, R.y, R.z);
    stand(R.x, R.z, R.y - RR);
    // 天宫的轨道（细铜丝环）
    { const ring = noray(new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.0004, 6, 120), BRASS)); ring.position.copy(E); ring.rotation.set(Math.PI / 2 - 0.5, 0.25, 0); group.add(ring); }

    // ================= 航天器 =================
    const makeTiangong = () => { const g = new THREE.Group();
      mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.02, 20), WHITE, g, 0, 0, 0).rotation.z = Math.PI / 2;          // 天和核心舱
      for (const s of [-1, 1]) { const lab = mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.017, 20), WHITE, g, 0.006, 0, s * 0.011); lab.rotation.x = Math.PI / 2;          // 问天、梦天实验舱（T 字形）
        const wing = mesh(new THREE.BoxGeometry(0.004, 0.0003, 0.02), SOLAR, g, 0.006, 0.0002, s * 0.03); void wing; }
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.014, 0.0003, 0.004), SOLAR, g, -0.007, 0, s * 0.006);
      return g; };
    const tiangong = makeTiangong(); tiangong.position.copy(TG); tiangong.rotation.y = 0.5; group.add(tiangong);
    const makeAstro = (suit = WHITE) => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.0013, 0.0015, 0.0034, 12), suit, g, 0, 0.0017, 0); mesh(new THREE.SphereGeometry(0.0013, 16, 12), suit, g, 0, 0.0045, 0); mesh(new THREE.SphereGeometry(0.0009, 12, 8, 0, Math.PI), DARK, g, 0, 0.0046, 0.0006).rotation.y = 0; return g; };
    // “你”：飘在空间站旁边招手的宇航员
    const you = makeAstro(); you.scale.setScalar(1.25); you.position.copy(TG).add(V(0.022, -0.006, 0.022)); group.add(you);          // 飘在空间站右前方，不被挡住
    // 天问一号（轨道器）和祝融号（火星车），一开始停在地球前面的小架子上
    const tianwen = new THREE.Group();
    { mesh(new THREE.BoxGeometry(0.009, 0.007, 0.009), GOLD, tianwen); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.018, 0.0003, 0.006), SOLAR, tianwen, s * 0.0135, 0, 0); const dish = mesh(new THREE.SphereGeometry(0.004, 16, 6, 0, Math.PI * 2, 0, 0.6), WHITE, tianwen, 0, 0.006, 0); dish.rotation.x = Math.PI; }
    const zhurong = new THREE.Group();
    { mesh(new THREE.BoxGeometry(0.0055, 0.0026, 0.004), WHITE, zhurong, 0, 0.0022, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.0042, 0.0002, 0.0022), SOLAR, zhurong, sx * 0.004, 0.0034, sz * 0.0016); w.rotation.z = sx * 0.35; }
      for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.0006, 10), DARK, zhurong, sx * 0.0021, 0.0008, sz * 0.0023).rotation.x = Math.PI / 2;
      mesh(new THREE.BoxGeometry(0.0006, 0.004, 0.0006), WHITE, zhurong, 0.0018, 0.0052, 0); }
    const TW0 = V(-0.03, 0.022, 0.085);
    tianwen.position.copy(TW0).add(V(0, 0.012, 0)); group.add(tianwen);
    zhurong.position.copy(TW0); group.add(zhurong);
    stand(TW0.x, TW0.z, TW0.y - 0.001);
    // 嫦娥六号：落在月球背面（远离地球的一侧）；样品罐在它旁边
    const change6 = new THREE.Group();
    { mesh(new THREE.CylinderGeometry(0.0034, 0.0038, 0.0026, 8), GOLD, change6, 0, 0.0032, 0); mesh(new THREE.BoxGeometry(0.003, 0.0022, 0.003), WHITE, change6, 0, 0.0056, 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const leg = mesh(new THREE.CylinderGeometry(0.00025, 0.00025, 0.0042, 6), BRASS, change6, Math.cos(a) * 0.0034, 0.0016, Math.sin(a) * 0.0034); leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); } }
    const samples = new THREE.Group();
    { mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.003, 14), lit({ color: 0xd9d9d9, metalness: 0.7, roughness: 0.25 }), samples, 0, 0.0015, 0); mesh(new THREE.SphereGeometry(0.0013, 10, 8), lit({ color: 0x6d6a65, roughness: 1 }), samples, 0, 0.0034, 0); }
    const moonUp = V(0.62, 0.56, 0.55).normalize();          // 背着地球（地球在左边）、朝着镜头的一点，看得见
    const C6 = M.clone().addScaledVector(moonUp, MR);
    const placeOnMoon = (g, offset) => { g.position.copy(C6).add(offset); g.quaternion.setFromUnitVectors(V(0, 1, 0), moonUp); };
    placeOnMoon(change6, V(0, 0, 0)); placeOnMoon(samples, V(0.004, -0.0005, 0.0035));
    group.add(change6, samples);
    // 长征火箭、发射台、宇航员
    const rocket = new THREE.Group();
    { mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.04, 20), WHITE, rocket, 0, 0.022, 0); mesh(new THREE.ConeGeometry(0.0046, 0.012, 20), WHITE, rocket, 0, 0.048, 0);
      mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.008, 6), WHITE, rocket, 0, 0.058, 0); mesh(new THREE.CylinderGeometry(0.0043, 0.0043, 0.003, 20), RED, rocket, 0, 0.03, 0);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; mesh(new THREE.CylinderGeometry(0.0022, 0.0024, 0.024, 12), WHITE, rocket, Math.cos(a) * 0.0062, 0.013, Math.sin(a) * 0.0062); mesh(new THREE.ConeGeometry(0.0022, 0.005, 12), WHITE, rocket, Math.cos(a) * 0.0062, 0.0275, Math.sin(a) * 0.0062); } }
    rocket.position.copy(PAD).add(V(0, 0.004, 0)); group.add(rocket);
    mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.004, 32), lit({ color: 0x8c8c86, roughness: 0.9 }), group, PAD.x, 0.002, PAD.z);
    mesh(new THREE.BoxGeometry(0.003, 0.064, 0.003), lit({ color: 0xa33a2a, metalness: 0.3, roughness: 0.6 }), group, PAD.x - 0.011, 0.034, PAD.z - 0.004);          // 发射塔
    const astros = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = makeAstro(); a.position.set((k - 1) * 0.0042, 0, 0); astros.add(a); }
    astros.position.copy(PAD).add(V(0.028, 0, 0.012)); group.add(astros);
    // 来访的宇航员：坐神舟飞船，一开始停在发射台旁边
    const visitors = new THREE.Group();
    { mesh(new THREE.SphereGeometry(0.0033, 16, 12), WHITE, visitors, 0, 0.012, 0); mesh(new THREE.ConeGeometry(0.0036, 0.004, 16), WHITE, visitors, 0, 0.0075, 0).rotation.x = Math.PI; mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.006, 16), lit({ color: 0x9aa3a8, metalness: 0.5, roughness: 0.4 }), visitors, 0, 0.0025, 0);
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.012, 0.0003, 0.0035), SOLAR, visitors, s * 0.0095, 0.0025, 0); }
    visitors.position.copy(PAD).add(V(0.05, 0, -0.022)); group.add(visitors);
    // 人：发射场和总装车间里成千上万的人（最后一句才亮起来）
    const crowd = new THREE.Group(); crowd.visible = false;
    { let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; const suits = [lit({ color: 0x2f5d9c }), lit({ color: 0xf2f2f2 }), lit({ color: 0xe0a33a })];
      for (let k = 0; k < 90; k++) { const a = makeAstro(suits[k % 3]); a.scale.setScalar(0.8); const r = 0.03 + rnd() * 0.05, t = rnd() * Math.PI * 1.2 + 1.6; a.position.set(PAD.x + 0.02 + Math.cos(t) * r * 0.9, 0, PAD.z - 0.05 + Math.sin(t) * r * 0.6); crowd.add(a); } }
    group.add(crowd);

    const OBJ = { tianwen, zhurong, change6, samples, rocket, astros, visitors, you, tiangong };
    const HOME = Object.fromEntries(Object.entries(OBJ).map(([k, o]) => [k, { p: o.position.clone(), q: o.quaternion.clone() }]));
    // 虚影（还没发生）：每件东西的材质各自克隆一份，才能单独变透明
    for (const o of Object.values(OBJ)) o.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); });
    const vbox = (o) => { const b = new THREE.Box3(); o.updateMatrixWorld(true); o.traverse((m) => { if (m.isMesh && !m.userData.pick && m.visible) b.expandByObject(m); }); return b; };          // 只算看得见的部分
    const ghost = (o, k) => o.traverse((m) => { if (m.isMesh) { m.material.transparent = k < 0.999; m.material.opacity = k; m.material.depthWrite = k > 0.6; } });

    // ================= 光：照在句子说的那一方 =================
    const beamTex = tex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,236,190,0)'); gr.addColorStop(1, 'rgba(255,226,160,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const beam = noray(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.02, 0.12, 40, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
    const pool = noray(new THREE.Mesh(new THREE.RingGeometry(0.004, 0.02, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })));
    beam.renderOrder = pool.renderOrder = 20; group.add(beam, pool);
    const light = { on: 0, to: 0, target: null, pos: V(0, 0, 0) };
    const lightOn = (key) => { light.target = key; light.to = key ? 1 : 0; };

    // 候选：两件东西底下一圈慢慢呼吸的光
    const halo = (color) => noray(new THREE.Mesh(new THREE.RingGeometry(0.009, 0.012, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: THREE.DoubleSide })));          // 平放在那件东西底下
    const halos = [halo(0xffa94d), halo(0xffa94d)]; for (const h of halos) { h.renderOrder = 26; group.add(h); }
    let cand = [];

    // ================= 动起来：沿一条弧飞过去 =================
    const anims = [];
    const fly = (obj, to, { dur = 2.6, lift = 0.05, rider = null, riderOff = V(0, 0.008, 0), wobble = 0, delay = 0, done } = {}) => {
      const a = { obj, from: obj.position.clone(), to: to.clone(), dur, lift, rider, riderOff, wobble, t0: now() + delay, done };
      anims.push(a); return a;
    };
    const resetAll = () => { anims.length = 0; for (const [k, o] of Object.entries(OBJ)) { o.position.copy(HOME[k].p); o.quaternion.copy(HOME[k].q); ghost(o, 1); o.visible = true; } };
    const keep = {};          // 已经发生的事：结果留在世界里
    const applyKept = () => {
      if (keep.zhurong) { tianwen.position.copy(R).add(V(-0.026, 0.016, 0.012)); zhurong.position.copy(R).addScaledVector(V(-0.6, 0.55, 0.58).normalize(), RR); zhurong.quaternion.setFromUnitVectors(V(0, 1, 0), V(-0.6, 0.55, 0.58).normalize()); }
      if (keep.change6) { samples.position.copy(E).add(V(0.025, -E.y + 0.004, 0.05)); samples.quaternion.identity(); change6.position.copy(samples.position).add(V(0.006, 0, 0)); change6.quaternion.identity(); }
    };

    // 每一句的两种演法：选对了（做的人带着被做的）／选反了（被做的那个反过来去做）
    const enact = (item, who) => {
      resetAll(); applyKept();
      const fut = item.time === 'future', g = (o) => fut && ghost(o, 0.45);
      const right = who === item.doer;
      if (item.key === 'zhurong') {
        const dest = R.clone().add(V(-0.03, 0.018, 0.014));
        if (right) { fly(tianwen, dest, { rider: zhurong, riderOff: V(0, -0.01, 0), done: () => fly(zhurong, R.clone().addScaledVector(V(-0.6, 0.55, 0.58).normalize(), RR), { dur: 1.2, lift: 0.004 }) }); }
        else fly(zhurong, dest, { rider: tianwen, riderOff: V(0, 0.011, 0), wobble: 1, dur: 3.2 });
      } else if (item.key === 'change6') {
        const dest = E.clone().add(V(0.025, -E.y + 0.004, 0.05));
        if (right) fly(change6, dest, { rider: samples, riderOff: V(0.0035, 0.004, 0), lift: 0.06, dur: 2.8 });
        else fly(samples, dest, { rider: change6, riderOff: V(0, 0.006, 0), wobble: 1, lift: 0.06, dur: 3.2 });
      } else if (item.key === 'rocket') {
        g(rocket); g(astros);
        const dest = TG.clone().add(V(-0.03, -0.004, 0.03));
        if (right) { fly(astros, rocket.position.clone().add(V(0, 0.04, 0)), { dur: 0.8, lift: 0.01, done: () => { astros.visible = false; fly(rocket, dest, { lift: 0.04, dur: 2.4 }); } }); }
        else fly(astros, dest, { rider: rocket, riderOff: V(0, 0.006, 0), wobble: 1, dur: 3.2 });
      } else if (item.key === 'visited') {
        g(visitors); g(you);
        if (right) fly(visitors, TG.clone().add(V(-0.014, 0, 0.004)), { lift: 0.04, dur: 2.6 });
        else fly(you, visitors.position.clone().add(V(0, 0.02, 0)), { lift: 0.03, dur: 2.6 });
      }
    };

    // ================= 面板：听、慢放、新闻板 =================
    const css = document.createElement('style');
    css.textContent = `.sn-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
      .sn-row button{font:600 15px/1 "PingFang SC",sans-serif;padding:9px 14px;border-radius:8px;border:1px solid #d9c9a6;background:#fffaf0;color:#3a3128;cursor:pointer}
      .sn-row button.main{background:#c9822c;border-color:#b06f1f;color:#fff}
      .sn-row button:disabled{opacity:.45;cursor:default}
      .sn-pick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}
      .sn-pick button{font:600 14px/1.3 "PingFang SC",sans-serif;padding:8px;border-radius:8px;border:1px dashed #c9822c;background:#fff;color:#7a4a14;cursor:pointer}
      .sn-board{display:grid;gap:8px;margin-top:6px}
      .sn-board .it{background:#fbf6ea;border-left:3px solid #c9822c;padding:7px 10px;font:15px/1.5 Georgia,"Times New Roman",serif;color:#2b2620}
      .sn-board .it b{color:#b8621c}
      .sn-board .it small{display:block;color:#8a8076;font-size:13px}
      .sn-board .it .fut{font:600 11px "PingFang SC",sans-serif;color:#5a7fb0;border:1px solid #9db6d6;border-radius:4px;padding:0 4px;margin-left:6px}
      .tag3d.sn-cap{font:600 20px/1.35 Georgia,"Times New Roman",serif;color:#2b2620;background:rgba(255,252,244,.95);border:1px solid #e3d5b8;border-radius:10px;padding:8px 14px;max-width:560px;text-align:center;pointer-events:none}
      .tag3d.sn-cap b{color:#b8621c}
      .tag3d.sn-cap small{display:block;font:14px/1.4 "PingFang SC",sans-serif;color:#8a8076;margin-top:2px}
      .tag3d.sn-name{font:600 12px/1.2 "PingFang SC",sans-serif;color:#7a4a14;background:rgba(255,250,240,.92);border:1px solid #e8c38a;border-radius:6px;padding:2px 6px;pointer-events:none}
      .tag3d.sn-by{font:700 14px/1.2 Georgia,serif;color:#5a7fb0;background:rgba(244,248,255,.95);border:1px solid #9db6d6;border-radius:6px;padding:3px 8px;pointer-events:none}`;
    document.head.appendChild(css);
    const row = document.createElement('div'); row.className = 'sn-row';
    const bPlay = document.createElement('button'); bPlay.className = 'main'; bPlay.textContent = '▶ 听这一句';
    const bAgain = document.createElement('button'); bAgain.textContent = '再听一遍';
    const bSlow = document.createElement('button'); bSlow.textContent = '慢放';
    const bNext = document.createElement('button'); bNext.textContent = '下一句 →'; bNext.hidden = true;
    row.append(bPlay, bAgain, bSlow, bNext);
    const pick = document.createElement('div'); pick.className = 'sn-pick'; pick.hidden = true;
    const board = document.createElement('div'); board.className = 'sn-board';
    const cap = tag('', 'sn-cap'); cap.loc(group, 0.0, 0.165, -0.06); cap.show(false);
    const names = {}; const by = tag('', 'sn-by'); by.show(false);
    const say = (m) => ui?.status?.(m);
    const item = () => ITEMS[S.i];

    // 录音
    let audio = null;
    const play = (slow = false) => { audio?.pause(); const it = item(); if (!it) return; audio = new Audio(AUDIO(it.key + (slow ? '-slow' : ''))); audio.play().catch(() => {}); return audio; };

    const showCandidates = (on) => {
      const it = item();
      cand = on && it && !it.final ? [it.doer, it.other] : [];
      taps.splice(0, taps.length, ...cand.map((k) => TAP[k]));
      for (const [k, t] of Object.entries(names)) t.show(false);
      cand.forEach((k) => { (names[k] ||= tag(NAME[k], 'sn-name')).loc(OBJ[k], 0, 0.016, 0).show(true); });
      pick.innerHTML = ''; pick.hidden = !cand.length;
      for (const k of cand) { const b = document.createElement('button'); b.textContent = NAME[k]; b.onclick = () => choose(k); pick.append(b); }
    };
    const startItem = () => {
      const it = item(); if (!it) return;
      S.tok++; S.phase = 'listen'; S.choice = null; S.phaseAt = now(); S.hint = 0; S.revealed = false; audio?.pause();
      cap.show(false); by.show(false); lightOn(null); bNext.hidden = true; bPlay.disabled = false;
      resetAll(); applyKept(); crowd.visible = false;
      bPlay.textContent = `▶ 听第 ${S.i + 1} 句`;
      say(`第 ${S.i + 1} 句。先听，不看字。`);
      showCandidates(false);
    };
    bPlay.onclick = () => { const it = item(); if (!it) return; play(false); if (S.phase !== 'listen' && S.phase !== 'decide') return; S.phase = 'decide'; S.phaseAt = now(); later(400, () => { say(it.ask); showCandidates(true); if (it.final) finalAsk(); }); };
    bAgain.onclick = () => play(false);
    bSlow.onclick = () => play(true);
    bNext.onclick = () => { const it = item(); if (it && !S.revealed && it.time === 'past' && it.doer) keep[it.key] = true; S.i++; if (S.i < ITEMS.length) startItem(); };          // 没看完就下一句：已经发生的照样留在世界里

    const reveal = (it) => {
      S.revealed = true;
      cap.text(`${it.text}<small>${it.active}</small>`).show(true);
      lightOn(it.subject);
      if (it.doer) by.text(`by ${NAME[it.doer].replace(/（.*）/, '')}`).loc(OBJ[it.doer], 0, 0.024, 0).show(true);
      const d = document.createElement('div'); d.className = 'it'; d.innerHTML = `${it.text}${it.time === 'future' ? '<span class="fut">还没发生</span>' : ''}<small>${it.active}</small>`; board.prepend(d);
    };
    function choose(k) {
      const it = item(); if (!it || S.phase !== 'decide' || it.final) return;
      S.phase = 'acting'; S.choice = k; showCandidates(false); sfx.clink?.({ freq: 900, gain: 0.03 });
      enact(it, k);
      const right = k === it.doer;
      if (right) {
        S.right++;
        say(`对：${NAME[it.doer]}在动，它带着${NAME[it.other]}。`);
        later(2800, () => { reveal(it); afterItem(it); });
      } else {
        S.wrong++;
        say(`你们听到的是“${NAME[k]}在动”……看看世界变成了什么样。`);
        later(3400, () => {
          say('再慢放一遍，注意 be + 过去分词 和 by 后面的那个：');
          cap.text(`${it.text}<small>先听到的是 ${NAME[it.subject]}，带着它的却是 by 后面的那个</small>`).show(true);
          const a = play(true);
          let went = false; const go = () => { if (went) return; went = true; enact(it, it.doer); later(2800, () => { reveal(it); afterItem(it); }); };
          if (a) { const tok = S.tok; a.onended = () => { if (tok === S.tok) go(); }; later(6500, go); } else go();
        });
      }
    }
    const afterItem = (it) => {
      S.phase = 'review';
      if (it.time === 'past') { keep[it.key] = true; }
      else later(2600, ghostFade);          // 还没发生：虚影慢慢淡去
      say(it.time === 'future' ? 'will be + 过去分词：还没发生，是计划、是预言。光照着的是被做的那一方。' : 'was / were + 过去分词：已经发生了。光照着的是被做的那一方，做的人在 by 后面。');
      bNext.hidden = S.i >= ITEMS.length - 1;
    };
    let fade = null;
    const ghostFade = () => { fade = { t0: now() }; };
    const finalAsk = () => {
      pick.innerHTML = ''; pick.hidden = false;
      for (const [label, said] of [['说了', true], ['没说', false]]) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => finalAnswer(said); pick.append(b); }
      lightOn('tiangong');
    };
    const finalAnswer = (said) => {
      const it = item(); if (S.phase !== 'decide') return;
      S.phase = 'review'; pick.hidden = true;
      say(said ? '再听一遍：The Tiangong space station was completed in 2022. 句子里没有 by。' : '对，句子里没有 by——做的人没说。');
      if (said) play(false);
      later(said ? 2600 : 900, () => {
        crowd.visible = true; crowd.userData.t0 = now();
        cap.text(`${it.text}<small>by …… thousands of people——那个没说出来的 by</small>`).show(true);
        by.text('by thousands of people').loc(group, PAD.x + 0.03, 0.03, PAD.z - 0.06).show(true);
        const d = document.createElement('div'); d.className = 'it'; d.innerHTML = `${it.text}<small>没说 by 谁：不知道、不重要，或者大家都知道。这里是成千上万的人。</small>`; board.prepend(d);
        say('被动语态常常不说做的人。What does it take to explore space? 这些没说出来的人。');
        S.done = true; ui?.unlock?.();
      });
    };

    // 点场景里的东西 = 选它
    const TAP = {};
    Object.entries(OBJ).forEach(([k, o]) => {
      const box = new THREE.Box3().setFromObject(o), size = box.getSize(V(0, 0, 0)), c = box.getCenter(V(0, 0, 0));
      const hit = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.016, size.x * 1.3), Math.max(0.016, size.y * 1.3), Math.max(0.016, size.z * 1.3)), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.pick = true; hit.position.copy(c).sub(o.position); o.add(hit);
      TAP[k] = { obj: hit, enabled: () => S.phase === 'decide' && cand.includes(k), hint: () => NAME[k], onTap: () => choose(k) };
    });
    const taps = [];          // 这一句的两个候选才能点（换句时就地换掉）
    const pointer = draggable(root, [], { taps, highlight: true });

    return {
      group: root, card: false, place: 'spread', scale: 1,
      size: { w: 0.4, d: 0.24, h: 0.14 },
      view: { elev: 30, azim: 0, lookY: 0.32, frameMargin: 1.04 },
      pointer,
      mount(u) {
        ui = u; u.controls?.append(row, pick); u.data?.append(board);
        ui.go?.(1); startItem();
        requestAnimationFrame(() => aim?.([0, 0.5, 0.87]));
      },
      dispose() { dead = true; audio?.pause(); pointer.dispose?.(); css.remove(); cap.remove(); by.remove(); for (const t of Object.values(names)) t.remove(); },
      update() {
        const t = now(), dt = Math.min(0.05, t - last); last = t;
        // 飞
        for (let k = anims.length - 1; k >= 0; k--) {
          const a = anims[k], e = clamp((t - a.t0) / a.dur, 0, 1); if (t < a.t0) continue;
          const s = smooth(e), p = a.from.clone().lerp(a.to, s); p.y += Math.sin(Math.PI * s) * a.lift;
          if (a.wobble) { p.y += Math.abs(Math.sin(t * 14)) * 0.003; a.obj.rotation.z = Math.sin(t * 9) * 0.15; }
          a.obj.position.copy(p);
          if (a.rider) a.rider.position.copy(p).add(a.riderOff);
          if (e >= 1) { anims.splice(k, 1); a.obj.rotation.z = 0; a.done?.(); }
        }
        // 还没发生的：演完慢慢淡去，回到原处
        if (fade) { const k = clamp((t - fade.t0) / 1.2, 0, 1); for (const o of Object.values(OBJ)) o.traverse((m) => { if (m.isMesh && m.material.transparent) m.material.opacity = 0.45 * (1 - k); }); if (k >= 1) { fade = null; resetAll(); applyKept(); } }
        // 光：跟着句子说的那一方
        light.on += (light.to - light.on) * Math.min(1, dt * 4);
        if (light.target) { const o = OBJ[light.target]; const w = vbox(o).getCenter(V(0, 0, 0)); group.worldToLocal(w); light.pos.lerp(w, Math.min(1, dt * 5)); }          // 包围盒是世界坐标，换回场景里的坐标
        beam.position.set(light.pos.x, light.pos.y + 0.055, light.pos.z); pool.position.set(light.pos.x, light.pos.y - 0.004, light.pos.z);
        beam.material.opacity = light.on; pool.material.opacity = 0.35 * light.on; beam.visible = pool.visible = light.on > 0.02;
        // 候选的呼吸光圈
        halos.forEach((h, j) => { const k = cand[j]; if (!k) { h.material.opacity = 0; return; } const box = vbox(OBJ[k]), c = box.getCenter(V(0, 0, 0)); c.y = box.min.y + 0.0005; group.worldToLocal(c); h.position.copy(c); h.material.opacity = 0.5 + 0.35 * Math.sin(t * 4 + j); });
        // 人：一个个亮起来
        if (crowd.visible) { const k = clamp((t - crowd.userData.t0) / 2.4, 0, 1); crowd.children.forEach((a, j) => { a.visible = j / crowd.children.length < k; }); }
        earth.rotation.y += dt * 0.08; tiangong.position.copy(HOME.tiangong.p);
        // 卡住很久，才给提示
        if (S.phase === 'decide' && !S.hint && t - S.phaseAt > 20 && !item()?.final) { S.hint = 1; say('提示：再慢放一遍，听 by 后面是谁——by 后面的才是做的人。'); }
        pointer.update?.(dt);
      },
      debug: {
        get S() { return S; }, ITEMS,
        qa: [
          { name: '第 1 句：听', run: () => bPlay.click(), wait: 1.2 },
          { name: '第 1 句：选反了（祝融号）', run: () => choose('zhurong'), wait: 12 },
          { name: '下一句', run: () => bNext.click(), wait: 0.5 },
          { name: '第 2 句：听、选对（嫦娥六号）', run: () => { bPlay.click(); setTimeout(() => choose('change6'), 600); }, wait: 4.5 },
          { name: '下一句', run: () => bNext.click(), wait: 0.5 },
          { name: '第 3 句：选对（火箭）', run: () => { bPlay.click(); setTimeout(() => choose('rocket'), 600); }, wait: 4.5 },
          { name: '下一句', run: () => bNext.click(), wait: 0.5 },
          { name: '第 4 句：选反了（你）', run: () => { bPlay.click(); setTimeout(() => choose('you'), 600); }, wait: 12 },
          { name: '下一句', run: () => bNext.click(), wait: 0.5 },
          { name: '第 5 句：没说', run: () => { bPlay.click(); setTimeout(() => finalAnswer(false), 600); }, wait: 3.5 },
        ],
      },
    };
  },
};
