// 英语 九年级上册 Unit 7 · Section B 阅读《Chopin: A Great Inspiration》第 5 段 · 书中间长出来的一座小剧场（试做）。
// 不切换场景：就在打开的这本课本上（第 66–67 页）。书中间稍微浮起一座小剧场，从空书页开始，跟着朗读一步步长出来：
//   第一句：Polish folk music → 地面从书中间一圈圈铺开（石板广场、四周是草地），村舍和一棵椴树长起来，拉琴的人走进来，
//           跳舞的一对转着进来；that some people looked down on → 后面升起一座庄园，三个人走上二楼阳台、扶着栏杆往下看；
//           it was seen as too simple and common → 天色暗下去（黄昏），跳舞的人灰下去、停住。
//   第二句：But it became … Chopin’s music → 世界变过去：村舍和树沉回地里，地面从中间换成沙龙的拼花地板，后墙和高窗长起来，
//           吊灯降下来，烛光亮起；钢琴和肖邦升起来，拉琴的人放下琴，曲子到了钢琴上，跳舞的人跟着琴声慢慢跳。
//   第三句：His use of … caused people to see it as a valuable art form → 钢琴推出一圈暖光的波，碰到乐手，一座圆台从地板里升起，
//           把他们托到阳台之上，重新有了颜色；阳台上的人直起身、抬头看、鼓掌。
// 人不画脸（细节放在衣服的轮廓和手里的东西上）；地面、墙、屋顶、地板是真材质；光跟着故事从下午、黄昏走到烛光。
// 书和戏之间不拉线，靠颜色对上：读的时候一道琥珀色荧光笔扫过正在读的这一组词；书上说到谁，谁的词留下他的颜色
// （民间音乐红、那些人蓝、肖邦金），同一刻戏里他脚下亮起同色的光圈。每句读完停下来（也可以随时按空格停）：书上这一句
// 画出铅笔记号；点书上的词，戏里那样东西亮起来，旁边浮出一张小纸条（读音、词性、这句里的意思），点纸条听原朗读里的这个词；
// 点戏里的人，书上说他的词一起加深。停下来时可以拖着转着看。
import * as THREE from 'three';

const AUD = '/audio/yingyu-9s/u7a/local/holo/';
const WORDS = {"page": 74, "words": [{"w": "Polish", "b": [188, 1402, 276, 1448], "s": 0.0, "e": 0.96}, {"w": "folk", "b": [288, 1402, 345, 1448], "s": 0.96, "e": 1.24}, {"w": "music", "b": [357, 1402, 441, 1448], "s": 1.24, "e": 1.64}, {"w": "was", "b": [453, 1402, 508, 1448], "s": 1.64, "e": 2.02}, {"w": "a", "b": [520, 1402, 536, 1448], "s": 2.02, "e": 2.12}, {"w": "kind", "b": [548, 1402, 610, 1448], "s": 2.12, "e": 2.32}, {"w": "of", "b": [622, 1402, 652, 1448], "s": 2.32, "e": 2.46}, {"w": "music", "b": [664, 1402, 748, 1448], "s": 2.46, "e": 2.74}, {"w": "that", "b": [760, 1402, 813, 1448], "s": 2.74, "e": 3.06}, {"w": "some", "b": [825, 1402, 899, 1448], "s": 3.06, "e": 3.38}, {"w": "people", "b": [911, 1402, 1005, 1448], "s": 3.38, "e": 3.72}, {"w": "looked", "b": [1017, 1402, 1113, 1448], "s": 3.72, "e": 4.0}, {"w": "down", "b": [1125, 1402, 1203, 1448], "s": 4.0, "e": 4.22}, {"w": "on", "b": [1215, 1402, 1250, 1448], "s": 4.22, "e": 4.46}, {"w": "at", "b": [188, 1446, 214, 1492], "s": 4.46, "e": 4.58}, {"w": "the", "b": [227, 1446, 272, 1492], "s": 4.58, "e": 4.66}, {"w": "time—it", "b": [285, 1446, 406, 1492], "s": 4.66, "e": 5.82}, {"w": "was", "b": [419, 1446, 475, 1492], "s": 5.82, "e": 5.96}, {"w": "seen", "b": [489, 1446, 553, 1492], "s": 5.96, "e": 6.26}, {"w": "as", "b": [566, 1446, 596, 1492], "s": 6.26, "e": 6.52}, {"w": "too", "b": [610, 1446, 656, 1492], "s": 6.52, "e": 6.8}, {"w": "simple", "b": [669, 1446, 766, 1492], "s": 6.8, "e": 7.36}, {"w": "and", "b": [780, 1446, 831, 1492], "s": 7.36, "e": 7.68}, {"w": "common.", "b": [845, 1446, 980, 1492], "s": 7.68, "e": 8.04}, {"w": "But", "b": [994, 1446, 1046, 1492], "s": 8.3, "e": 8.86}, {"w": "it", "b": [1059, 1446, 1079, 1492], "s": 8.86, "e": 8.96}, {"w": "became", "b": [1093, 1446, 1203, 1492], "s": 8.96, "e": 9.26}, {"w": "an", "b": [1216, 1446, 1250, 1492], "s": 9.26, "e": 9.48}, {"w": "important", "b": [188, 1491, 327, 1537], "s": 9.48, "e": 9.94}, {"w": "characteristic", "b": [339, 1491, 530, 1537], "s": 9.94, "e": 10.84}, {"w": "of", "b": [542, 1491, 571, 1537], "s": 10.84, "e": 11.42}, {"w": "Chopin’s", "b": [584, 1491, 712, 1537], "s": 11.42, "e": 11.98}, {"w": "music.", "b": [725, 1491, 819, 1537], "s": 11.98, "e": 12.42}, {"w": "His", "b": [831, 1491, 880, 1537], "s": 12.78, "e": 13.3}, {"w": "use", "b": [892, 1491, 940, 1537], "s": 13.3, "e": 13.54}, {"w": "of", "b": [952, 1491, 981, 1537], "s": 13.54, "e": 13.72}, {"w": "Polish", "b": [994, 1491, 1083, 1537], "s": 13.72, "e": 14.1}, {"w": "folk", "b": [1095, 1491, 1152, 1537], "s": 14.1, "e": 14.44}, {"w": "music", "b": [1165, 1491, 1249, 1537], "s": 14.44, "e": 14.86}, {"w": "caused", "b": [188, 1535, 283, 1581], "s": 14.86, "e": 15.4}, {"w": "people", "b": [291, 1535, 384, 1581], "s": 15.4, "e": 15.76}, {"w": "to", "b": [393, 1535, 420, 1581], "s": 15.76, "e": 15.94}, {"w": "see", "b": [428, 1535, 473, 1581], "s": 15.94, "e": 16.16}, {"w": "it", "b": [481, 1535, 501, 1581], "s": 16.16, "e": 16.34}, {"w": "as", "b": [509, 1535, 538, 1581], "s": 16.34, "e": 16.64}, {"w": "a", "b": [547, 1535, 563, 1581], "s": 16.64, "e": 16.74}, {"w": "valuable", "b": [571, 1535, 689, 1581], "s": 16.74, "e": 17.2}, {"w": "art", "b": [698, 1535, 734, 1581], "s": 17.2, "e": 17.52}, {"w": "form.", "b": [743, 1535, 819, 1581], "s": 17.52, "e": 17.82}]};          // 第 5 段：每个词在书页图上的框（1450×2048 像素）和朗读里的起止时间
const LEFT = 74;          // 第 66 页（PDF 页序号）
const SENT = [[0, 23], [24, 32], [33, 48]];
const V3 = THREE.Vector3;
const RAISE = 0.5;          // 最后乐手升起来这么高（高过阳台）
const DIR = { open: [0, 0.74, 0.67], play: [0, 0.6, 0.8], f0: [0.12, 0.58, 0.81], f1: [-0.12, 0.58, 0.81], f2: [0, 0.5, 0.87] };
const PIECE = { a16: { b: [285, 1446, 352, 1492], s: 4.66, e: 5.05 }, b16: { b: [382, 1446, 407, 1492], s: 5.5, e: 5.82 } };          // 书上 time—it 是一个框：拆成 time 和 it（分属两组意思）
const CHUNKS = [[0, 1, 2], [3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13], [14, 15, 'a16'], ['b16', 17, 18, 19], [20, 21, 22, 23], [24, 25, 26], [27, 28, 29], [30, 31, 32], [33, 34, 35, 36, 37, 38], [39, 40], [41, 42, 43], [44, 45, 46, 47, 48]];          // 意群：荧光笔一组一组地扫
const REFS = {          // 书上说到谁：民间音乐（红）、那些人（蓝）、肖邦（金）
  folk: { color: '#e05a4e', hex: 0xe05a4e, spans: [[0, 1, 2], [4, 5, 6, 7], ['b16'], [25], [36, 37, 38], [43]] },
  bal: { color: '#4d7fd8', hex: 0x4d7fd8, spans: [[9, 10], [40]] },
  chopin: { color: '#e0a21c', hex: 0xe0a21c, spans: [[31, 32], [33]] },
};
const NOTE = {          // 词卡：词（短语按整个短语）、读音、词性、在这句里的意思
  polish: ['Polish', '/ˈpəʊlɪʃ/', 'adj.', '波兰的'],
  folkmusic: ['folk music', '/fəʊk ˈmjuːzɪk/', 'n.', '民间音乐'],
  was: ['was', '/wɒz/', 'v.', '是（be 的过去式）'],
  kind: ['a kind of', '/kaɪnd/', '', '一种……'],
  music: ['music', '/ˈmjuːzɪk/', 'n.', '音乐'],
  that: ['that', '/ðæt/', 'pron.', '指前面的 music，引出后面半句，说明是哪一种音乐'],
  some: ['some', '/sʌm/', 'det.', '一些'],
  people: ['people', '/ˈpiːpl/', 'n.', '人们'],
  lookdownon: ['look down on', '/lʊk daʊn ɒn/', 'v.', '看不起（字面：从高处往下看）'],
  atthetime: ['at the time', '/ət ðə taɪm/', '', '当时'],
  it: ['it', '/ɪt/', 'pron.', '它，指 Polish folk music'],
  seenas: ['be seen as', '/siːn əz/', '', '被看作（see … as … 的被动）'],
  too: ['too', '/tuː/', 'adv.', '太'],
  simple: ['simple', '/ˈsɪmpl/', 'adj.', '简单的'],
  and: ['and', '/ənd/', 'conj.', '和；又'],
  common: ['common', '/ˈkɒmən/', 'adj.', '普通的；平常的'],
  but: ['but', '/bʌt/', 'conj.', '但是（意思转过来）'],
  became: ['became', '/bɪˈkeɪm/', 'v.', '成为（become 的过去式）'],
  an: ['an', '/ən/', 'art.', '一个（用在元音开头的词前）'],
  important: ['important', '/ɪmˈpɔːtnt/', 'adj.', '重要的'],
  characteristic: ['characteristic', '/ˌkærəktəˈrɪstɪk/', 'n.', '特点；特征'],
  of: ['of', '/əv/', 'prep.', '……的'],
  chopins: ['Chopin’s', '/ˈʃɒpænz/', '', '肖邦的'],
  his: ['his', '/hɪz/', 'det.', '他的，指肖邦'],
  use: ['use', '/juːs/', 'n.', '使用；运用（名词读 /juːs/）'],
  caused: ['cause sb to do', '/kɔːz/', 'v.', '使某人做某事；导致'],
  see: ['see … as …', '/siː/', 'v.', '把……看作……'],
  a: ['a', '/ə/', 'art.', '一个'],
  valuable: ['valuable', '/ˈvæljuəbl/', 'adj.', '有价值的；宝贵的'],
  artform: ['art form', '/ˈɑːt fɔːm/', 'n.', '艺术形式'],
};
const WORLD_OF = { polish: ['folk'], folkmusic: ['folk'], kind: ['folk'], that: ['folk'], lookdownon: ['bal', ['bal', 'folk']], atthetime: ['bal', ['bal', 'folk']], seenas: ['folk'], too: ['folk'], simple: ['folk'], common: ['folk'], but: ['chopin'], became: ['both'], important: ['both'], characteristic: ['both'], use: ['chopin', ['chopin', 'folk']], caused: ['chopin', ['chopin', 'folk']], see: ['bal', ['bal', 'folk']], valuable: ['folk'], artform: ['folk'] };          // 点了不是指人指物的词，戏里亮哪一组（look down on：往下看的人亮，被看的那一圈也框着）
const NOTE_OF = { 0: 'polish', 1: 'folkmusic', 2: 'folkmusic', 3: 'was', 4: 'kind', 5: 'kind', 6: 'kind', 7: 'music', 8: 'that', 9: 'some', 10: 'people', 11: 'lookdownon', 12: 'lookdownon', 13: 'lookdownon', 14: 'atthetime', 15: 'atthetime', a16: 'atthetime', b16: 'it', 17: 'seenas', 18: 'seenas', 19: 'seenas', 20: 'too', 21: 'simple', 22: 'and', 23: 'common', 24: 'but', 25: 'it', 26: 'became', 27: 'an', 28: 'important', 29: 'characteristic', 30: 'of', 31: 'chopins', 32: 'music', 33: 'his', 34: 'use', 35: 'of', 36: 'polish', 37: 'folkmusic', 38: 'folkmusic', 39: 'caused', 40: 'people', 41: 'caused', 42: 'see', 43: 'it', 44: 'see', 45: 'a', 46: 'valuable', 47: 'artform', 48: 'artform' };

export default {
  id: 'u7stage',
  fig: 'Section B 1b',
  title: 'Chopin: A Great Inspiration（书中间长出来的小剧场）',
  flow: 'explore',
  ask: 'What is the power of music?',
  need: '跟着朗读，书中间长出一座小剧场；每句读完停下来，点书上的词、点戏里的人。',
  conclusion: { crops: [{ page: 74, rect: [60, 360, 470, 570] }], quote: 'His use of Polish folk music caused people to see it as a valuable art form.', src: '课本 · Unit 7 Section B' },

  create({ aim, prewarm }) {
    const root = new THREE.Group();
    const Wd = new THREE.Group(); root.add(Wd);          // 里面用世界的尺寸（书高 2）：第一帧按书的缩放换算
    let dead = false, ready = false, S1 = 1; const ORIGIN = new V3();
    const now = () => performance.now() / 1000;
    const clamp01 = (x) => Math.min(1, Math.max(0, x));
    const back = (k) => { const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const damp = (a, b, r, dt) => a + (b - a) * Math.min(1, dt * r);
    const bk = () => globalThis.__lb?.book;
    const pageAt = (page, x, y, lift = 0.002) => { const b = bk(); const w = b.pageToWorld(page, (x * b.PW) / 1450, (y * b.PH) / 2048, lift); const v = w.sub(ORIGIN); v.y = Math.max(v.y, 0.002); return v; };          // 课本页图上的一点（1450×2048 像素）→ Wd 里的坐标（相对活页摆放的原点）

    // ── 材质：每个人、每样东西各用各的；主角亮、配角退到暗处、被看低时灰，都从它本来的颜色算
    const M = (color, rough = 0.8, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra }); m.userData.base = m.color.clone(); return m; };
    const solid = (m) => { m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = solid(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); parent.add(m); return m; };
    const joint = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    const lathe = (pts, seg = 18, p0 = 0, pl = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg, p0, pl);
    const limb = (r0, r1, len, bulge = 0) => {          // 一节胳膊/腿：从关节往下垂，上粗下细，两头圆
      const p = [];
      for (let i = 0; i <= 4; i++) { const a = (Math.PI / 2) * (1 - i / 4); p.push([r1 * Math.cos(a), -len - 0.8 * r1 * Math.sin(a)]); }
      for (let i = 1; i <= 9; i++) { const t = 1 - i / 10; p.push([r0 + (r1 - r0) * t + bulge * Math.sin(Math.PI * t), -len * t]); }
      for (let i = 0; i <= 4; i++) { const a = (Math.PI / 2) * (i / 4); p.push([r0 * Math.cos(a), 0.8 * r0 * Math.sin(a)]); }
      return lathe(p, 14);
    };
    const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    const roseTex = canvasTex(1024, 256, (x, w, h) => {          // 民间舞裙：深色裙面，裙边一圈红玫瑰、绿叶
      x.fillStyle = '#1f1c27'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#b8262d'; x.fillRect(0, h - 16, w, 9);
      const rose = (cx, cy, r) => { x.fillStyle = '#3f6a3c'; for (const a of [-0.8, 0.8, 2.5]) { x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.9, r * 0.8, r * 0.4, a, 0, Math.PI * 2); x.fill(); } x.fillStyle = '#c8323a'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#7e161d'; x.lineWidth = r * 0.17; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx, cy, r * (0.72 - k * 0.22), k, k + 4.3); x.stroke(); } };
      for (let i = 0; i < 9; i++) { rose(((i + 0.5) * w) / 9, h - 62, 25); rose(((i + 1) * w) / 9, h - 118, 13); }
    });
    const stripeTex = canvasTex(64, 8, (x, w, h) => { x.fillStyle = '#efe8da'; x.fillRect(0, 0, w, h); x.fillStyle = '#b52a2f'; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 8, h); }, [3, 1]);          // 民间男子的红白条纹裤
    const floorTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#1e2843'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)'; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(0, i * 32, w, 1.5); } });          // 舞台地板：深蓝的木条
    const keysTex = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); const n = 52, kw = w / n; x.fillStyle = '#2a2622'; for (let i = 1; i < n; i++) x.fillRect(i * kw - 0.6, 0, 1.2, h); const pat = [1, 1, 0, 1, 1, 1, 0]; for (let i = 0; i < n - 1; i++) if (pat[(i + 5) % 7]) x.fillRect((i + 1) * kw - kw * 0.3, 0, kw * 0.6, h * 0.62); });

    // ── 人：八个头高，关节一节一节能转；衣服、帽子、头发、手里的东西是关键处，做细
    const torso = (H, s) => { const p = [[0, -0.035], [s.hip * 0.85, -0.03], [s.hip, -0.004], [s.hip * 0.97, 0.035], [s.waist, 0.11], [s.chest * 0.96, 0.19], [s.chest, 0.228], [s.sho, 0.268], [s.sho * 0.8, 0.3], [s.neck * 1.5, 0.322], [s.neck, 0.333], [0, 0.336]]; const g = lathe(p.map(([r, y]) => [r * H, y * H]), 22); g.scale(1, 1, s.depth); return g; };
    const MAN = { hip: 0.066, waist: 0.058, chest: 0.074, sho: 0.08, neck: 0.022, depth: 0.66 }, WOMAN = { hip: 0.07, waist: 0.045, chest: 0.064, sho: 0.064, neck: 0.019, depth: 0.7 };
    const body = (H, L, shX) => {
      const P = { H, root: new THREE.Group(), upperLen: 0.165 * H, foreLen: 0.15 * H };
      const hips = (P.hips = joint(P.root, 0, 0.5 * H, 0));
      P.thigh = []; P.shin = []; P.sh = []; P.el = []; P.hand = [];
      for (const s of [-1, 1]) {
        const th = joint(hips, s * 0.04 * H, 0, 0); mesh(limb(0.037 * H, 0.028 * H, 0.235 * H, 0.004 * H), L.thigh, th);
        const sn = joint(th, 0, -0.235 * H, 0); mesh(limb(0.028 * H, 0.02 * H, 0.215 * H, 0.004 * H), L.shin, sn);
        const ft = mesh(new THREE.SphereGeometry(0.027 * H, 12, 8), L.foot, sn, 0, -0.232 * H, 0.02 * H); ft.scale.set(0.8, 0.5, 1.8);
        P.thigh.push(th); P.shin.push(sn);
      }
      const spine = (P.spine = joint(hips, 0, 0, 0));
      mesh(torso(H, L.shape), L.torso, spine);
      const neck = (P.neck = joint(spine, 0, 0.315 * H, 0)); neck.rotation.order = 'YXZ';
      mesh(limb(0.02 * H, 0.022 * H, 0.05 * H), L.skin, neck, 0, 0.05 * H, 0);
      const head = (P.head = joint(neck, 0, 0.085 * H, 0));
      const sk = mesh(new THREE.SphereGeometry(0.058 * H, 22, 16), L.skin, head); sk.scale.set(0.9, 1.12, 0.98);
      const nose = mesh(new THREE.ConeGeometry(0.009 * H, 0.024 * H, 6), L.skin, head, 0, -0.006 * H, 0.056 * H); nose.rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.0072 * H, 10, 8), L.eye, head, s * 0.02 * H, 0.009 * H, 0.0505 * H); e.scale.set(1, 1.25, 0.6); const br = mesh(new THREE.BoxGeometry(0.02 * H, 0.0035 * H, 0.004 * H), L.eye, head, s * 0.021 * H, 0.024 * H, 0.05 * H); br.rotation.z = -s * 0.12; }          // 眼睛、眉毛：脸是关键处，不能是一张白板
      for (const s of [-1, 1]) {
        const sj = joint(spine, s * shX * H, 0.285 * H, 0); mesh(limb(0.024 * H, 0.019 * H, 0.165 * H, 0.002 * H), L.upper, sj);
        const ej = joint(sj, 0, -0.165 * H, 0); mesh(limb(0.018 * H, 0.014 * H, 0.15 * H, 0.002 * H), L.fore, ej);
        const hj = joint(ej, 0, -0.15 * H, 0); const hd = mesh(new THREE.SphereGeometry(0.017 * H, 10, 8), L.skin, hj, 0, -0.014 * H, 0); hd.scale.set(0.75, 1.4, 0.55);
        P.sh.push(sj); P.el.push(ej); P.hand.push(hj);
      }
      return P;
    };
    const hairCap = (P, mat, k = 1) => { const c = mesh(new THREE.SphereGeometry(0.061 * P.H * k, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mat, P.head, 0, 0.004 * P.H, -0.005 * P.H); c.scale.set(0.94, 1.12, 1.0); c.rotation.x = -0.38; return c; };
    const pleat = (geo, H, len, k = 0.07, n = 11) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = clamp01(-y / len), a = Math.atan2(x, z), f = 1 + k * t * Math.sin(n * a); p.setX(i, x * f); p.setZ(i, z * f); } geo.computeVertexNormals(); return geo; };
    const skirtGeo = (H, top, r0, r1, len, wave) => { const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push([(r0 + (r1 - r0) * Math.pow(t, 0.8)) * H, -t * len * H]); } prof.reverse(); return pleat(lathe(prof, 48), H, len * H, wave); };

    const figure = (kind, H, o = {}) => {
      const mats = [];
      const mk = (c, r = 0.82, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const woman = kind === 'folkWoman' || kind === 'nobleWoman', folk = kind === 'folkMan' || kind === 'folkWoman', gent = kind === 'nobleMan' || kind === 'chopin';
      const skin = mk(0xe6bf9c, 0.62), shirt = mk(0xefe9dd, 0.9), boot = mk(0x1a1614, 0.45);
      const coat = gent ? mk(o.coat ?? 0x1e2740, 0.72) : kind === 'nobleWoman' ? mk(o.gown ?? 0x26365c, 0.6) : null;
      const pants = kind === 'folkMan' ? mk(0xffffff, 0.88, { map: stripeTex }) : kind === 'folkWoman' ? mk(0xece6da, 0.9) : mk(kind === 'chopin' ? 0x4a4a52 : 0x353740, 0.8);
      const L = { thigh: pants, shin: folk ? boot : pants, foot: boot, torso: coat || shirt, upper: coat || shirt, fore: kind === 'nobleWoman' ? mk(0xf3efe6, 0.85) : coat || shirt, skin, eye: mk(0x2a1d16, 0.5), shape: woman ? WOMAN : MAN };
      const P = body(H, L, woman ? 0.077 : 0.09);
      P.mats = mats; P.kind = kind;
      const hair = mk(o.hair ?? 0x3a2518, 0.92);
      const red = mk(0xbd272d, 0.68);
      if (kind === 'folkMan') {
        const vest = mk(0x1c1a21, 0.72); vest.side = THREE.DoubleSide;
        mesh(lathe([[0.071, 0.0], [0.064, 0.08], [0.077, 0.18], [0.08, 0.232], [0.073, 0.272]].map(([r, y]) => [r * H, y * H]), 22, 0.5, Math.PI * 2 - 1.0), vest, P.spine).scale.z = 0.72;          // 黑背心，前面敞开露出白衬衫
        for (const s of [-1, 1]) { const pf = mesh(new THREE.SphereGeometry(0.034 * H, 14, 10), shirt, P.sh[s < 0 ? 0 : 1], 0, -0.05 * H, 0); pf.scale.set(1, 1.5, 1); const cu = mesh(new THREE.SphereGeometry(0.024 * H, 12, 8), shirt, P.el[s < 0 ? 0 : 1], 0, -0.12 * H, 0); cu.scale.set(1, 1.2, 1); }          // 宽袖子
        const sash = mesh(new THREE.TorusGeometry(0.064 * H, 0.012 * H, 8, 28), red, P.spine, 0, 0.03 * H, 0); sash.rotation.x = Math.PI / 2; sash.scale.set(1, 0.74, 1.7);          // 红腰带
        const tail = (P.sash = joint(P.spine, 0.05 * H, 0.03 * H, 0.025 * H)); for (const dx of [0, 0.014]) { const b = mesh(new THREE.BoxGeometry(0.018 * H, 0.13 * H, 0.004 * H), red, tail, dx * H, -0.065 * H, 0); b.rotation.z = dx ? 0.12 : -0.05; }
        hairCap(P, hair);
        const hatM = mk(0x161419, 0.55), hat = (P.hat = joint(P.head, 0, 0.048 * H, -0.004 * H)); hat.rotation.x = -0.1;
        mesh(new THREE.CylinderGeometry(0.09 * H, 0.092 * H, 0.007 * H, 30), hatM, hat);
        mesh(new THREE.CylinderGeometry(0.05 * H, 0.056 * H, 0.052 * H, 24), hatM, hat, 0, 0.028 * H, 0);
        mesh(new THREE.CylinderGeometry(0.0568 * H, 0.0578 * H, 0.013 * H, 24), red, hat, 0, 0.011 * H, 0);
        if (o.feather) { const fw = mk(0xf3eee4, 0.9); for (const [m, x, rz, len] of [[fw, -0.035, 0.55, 0.15], [red, -0.045, 0.85, 0.12]]) { const f = mesh(new THREE.ConeGeometry(0.012 * H, len * H, 6), m, hat, x * H, 0.05 * H, -0.02 * H); f.scale.z = 0.3; f.rotation.set(-0.45, 0, rz); } }
      } else if (kind === 'folkWoman') {
        const bod = mk(0x1b1920, 0.65);
        mesh(lathe([[0, 0.02], [0.073, 0.022], [0.05, 0.1], [0.05, 0.125], [0.066, 0.19], [0.068, 0.214], [0, 0.216]].map(([r, y]) => [r * H, y * H]), 22), bod, P.spine).scale.z = 0.74;          // 黑色紧身背心，胸口以上是白衬衫
        const trim = mesh(new THREE.TorusGeometry(0.068 * H, 0.004 * H, 6, 28), red, P.spine, 0, 0.212 * H, 0); trim.rotation.x = Math.PI / 2; trim.scale.y = 0.75;
        for (const s of [0, 1]) { const pf = mesh(new THREE.SphereGeometry(0.036 * H, 14, 10), shirt, P.sh[s], 0, -0.035 * H, 0); pf.scale.set(1, 1.25, 1); }          // 泡泡袖
        const skirt = (P.skirt = joint(P.hips, 0, 0.1 * H, 0));
        const skm = mk(0xffffff, 0.86, { map: roseTex }); skm.side = THREE.DoubleSide;
        const pet = mk(0xf4f0e7, 0.92); pet.side = THREE.DoubleSide;
        mesh(skirtGeo(H, 0, 0.056, 0.205, 0.37, 0.05), pet, skirt, 0, -0.012 * H, 0);          // 白衬裙，裙边露一点
        mesh(skirtGeo(H, 0, 0.055, 0.2, 0.36, 0.07), skm, skirt);
        hairCap(P, hair);
        const br = (P.braid = joint(P.head, 0, -0.012 * H, -0.05 * H));
        for (let i = 0; i < 8; i++) { const k = i / 7, bb = mesh(new THREE.SphereGeometry(0.0135 * H * (1 - k * 0.3), 10, 8), hair, br, 0, -k * 0.21 * H, -Math.sin(k * Math.PI) * 0.018 * H); bb.scale.set(1, 1.35, 0.9); }          // 一根长辫子（一节一节编起来的）
        for (const s of [-1, 1]) { const rb = mesh(new THREE.BoxGeometry(0.013 * H, 0.08 * H, 0.003 * H), red, br, s * 0.008 * H, -0.25 * H, -0.01 * H); rb.rotation.z = s * 0.28; }          // 辫梢的红丝带
        const fl = mk(0xe6b23a, 0.7);
        for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35; mesh(new THREE.SphereGeometry((i % 2 ? 0.012 : 0.014) * H, 10, 8), i % 2 ? fl : red, P.head, Math.sin(a) * 0.054 * H, 0.046 * H, Math.cos(a) * 0.036 * H - 0.006 * H); }          // 头上一圈小花
      } else if (kind === 'nobleMan' || kind === 'chopin') {
        for (const s of [-1, 1]) { const t = mesh(new THREE.BoxGeometry(0.05 * H, 0.25 * H, 0.008 * H), coat, P.hips, s * 0.03 * H, -0.105 * H, -0.047 * H); t.rotation.set(0.1, 0, s * 0.06); }          // 燕尾服的后摆
        const front = mesh(new THREE.BoxGeometry(0.05 * H, 0.08 * H, 0.004 * H), shirt, P.spine, 0, 0.255 * H, 0.05 * H); front.rotation.x = -0.25;          // 白衬衫的前胸
        const col = mesh(new THREE.TorusGeometry(0.024 * H, 0.007 * H, 6, 18), shirt, P.spine, 0, 0.318 * H, 0.003 * H); col.rotation.x = Math.PI / 2;          // 立领
        if (kind === 'chopin') {
          const tie = mk(0x121014, 0.5);
          for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.016 * H, 10, 8), tie, P.spine, s * 0.016 * H, 0.3 * H, 0.046 * H); w.scale.set(1.2, 0.7, 0.5); }          // 黑领结
          mesh(new THREE.SphereGeometry(0.008 * H, 8, 6), tie, P.spine, 0, 0.3 * H, 0.05 * H);
          hairCap(P, hair, 1.04);
          for (const s of [-1, 1]) { const v = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, 0.0, -0.01 * H); v.scale.set(0.7, 1.15, 1.1); }          // 往两边蓬的头发
          const q = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, 0.012 * H, 0.05 * H, 0.03 * H); q.scale.set(1.5, 0.6, 1.0);
        } else {
          const cr = mesh(new THREE.ConeGeometry(0.019 * H, 0.05 * H, 8), shirt, P.spine, 0, 0.29 * H, 0.043 * H); cr.rotation.x = Math.PI;          // 白领巾
          hairCap(P, hair);
          for (const s of [-1, 1]) { const v = mesh(new THREE.SphereGeometry(0.022 * H, 10, 8), hair, P.head, s * 0.05 * H, -0.01 * H, -0.012 * H); v.scale.set(0.6, 1.0, 1.0); }
        }
      } else if (kind === 'nobleWoman') {
        const skirt = (P.skirt = joint(P.hips, 0, 0.13 * H, 0));
        coat.side = THREE.DoubleSide;
        mesh(skirtGeo(H, 0, 0.052, 0.25, 0.63, 0.035), coat, skirt);          // 长裙到地
        for (const s of [0, 1]) { const pf = mesh(new THREE.SphereGeometry(0.046 * H, 14, 10), coat, P.sh[s], 0, -0.05 * H, 0); pf.scale.set(1, 1.45, 1); }          // 羊腿袖
        const neckline = mesh(new THREE.SphereGeometry(0.05 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.3), skin, P.spine, 0, 0.24 * H, 0); neckline.scale.set(1.2, 1, 0.75);          // 领口露出的肩颈
        hairCap(P, hair);
        mesh(new THREE.SphereGeometry(0.032 * H, 12, 10), hair, P.head, 0, 0.04 * H, -0.045 * H);          // 盘起来的发髻
        for (const s of [-1, 1]) { const c = mesh(new THREE.SphereGeometry(0.018 * H, 10, 8), hair, P.head, s * 0.05 * H, 0.0, 0.01 * H); c.scale.set(0.7, 1.2, 0.9); }          // 两边的卷发
      }
      P.pop = { t: -1, delay: 0 };
      P.root.scale.setScalar(0.001); P.root.visible = false;
      return P;
    };

    // ── 两节胳膊够到一个点（身子坐标里），肘往 pole 那边弯
    const _a = new V3(), _b = new V3(), _m = new THREE.Matrix4();
    const reach = (P, i, target, pole) => {
      const sj = P.sh[i], ej = P.el[i], A = P.upperLen, B = P.foreLen + 0.016 * P.H;
      const d = _a.copy(target).sub(sj.position); const D = THREE.MathUtils.clamp(d.length(), Math.abs(A - B) + 1e-4, (A + B) * 0.998); d.normalize();
      const elbow = Math.PI - Math.acos(THREE.MathUtils.clamp((A * A + B * B - D * D) / (2 * A * B), -1, 1));
      const sAng = Math.acos(THREE.MathUtils.clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1));
      const pn = _b.copy(pole).addScaledVector(d, -pole.dot(d)); if (pn.lengthSq() < 1e-8) pn.set(0, 0, 1); pn.normalize();
      const up = d.clone().multiplyScalar(Math.cos(sAng)).addScaledVector(pn, Math.sin(sAng)).normalize();          // 肩 → 肘
      const yAx = up.clone().negate(), zAx = d.clone().addScaledVector(up, -d.dot(up)).normalize(), xAx = new V3().crossVectors(yAx, zAx).normalize();
      _m.makeBasis(xAx, yAx, zAx); sj.quaternion.setFromRotationMatrix(_m); ej.rotation.set(-elbow, 0, 0);
    };
    const toLocal = (obj, w) => obj.worldToLocal(w.clone());
    const wpos = (obj, x = 0, y = 0, z = 0) => obj.localToWorld(new V3(x, y, z));

    // ── 道具
    const violin = (H, mats) => {
      const g = new THREE.Group(), wood = M(0x8f4518, 0.34), dark = M(0x1a1210, 0.45); mats.push(wood, dark);
      const L = 0.17 * H, w = 0.05 * H, s = new THREE.Shape();
      s.moveTo(0, -L / 2); s.bezierCurveTo(w * 1.1, -L / 2, w * 1.15, -L * 0.18, w * 0.62, -L * 0.06); s.bezierCurveTo(w * 0.5, 0, w * 0.5, L * 0.06, w * 0.62, L * 0.1); s.bezierCurveTo(w * 1.0, L * 0.22, w * 0.9, L / 2, 0, L / 2);
      s.bezierCurveTo(-w * 0.9, L / 2, -w * 1.0, L * 0.22, -w * 0.62, L * 0.1); s.bezierCurveTo(-w * 0.5, L * 0.06, -w * 0.5, 0, -w * 0.62, -L * 0.06); s.bezierCurveTo(-w * 1.15, -L * 0.18, -w * 1.1, -L / 2, 0, -L / 2);
      const bg = new THREE.ExtrudeGeometry(s, { depth: 0.014 * H, bevelEnabled: true, bevelSize: 0.003 * H, bevelThickness: 0.003 * H, bevelSegments: 2, curveSegments: 10 }); bg.translate(0, 0, -0.007 * H);
      mesh(bg, wood, g);
      mesh(new THREE.BoxGeometry(0.011 * H, 0.15 * H, 0.006 * H), dark, g, 0, L * 0.32, 0.012 * H);          // 指板
      mesh(new THREE.BoxGeometry(0.009 * H, 0.07 * H, 0.011 * H), wood, g, 0, L / 2 + 0.035 * H, 0.004 * H);
      const sc = mesh(new THREE.TorusGeometry(0.008 * H, 0.0038 * H, 6, 14), wood, g, 0, L / 2 + 0.078 * H, 0.004 * H); sc.rotation.y = Math.PI / 2;
      g.userData.len = L;
      return g;
    };
    const bowStick = (H, mats) => { const g = new THREE.Group(), m = M(0x3a2618, 0.5), hairM = M(0xf0ebe0, 0.9); mats.push(m, hairM); mesh(new THREE.CylinderGeometry(0.0024 * H, 0.0032 * H, 0.3 * H, 6), m, g, 0, 0.15 * H, 0); mesh(new THREE.CylinderGeometry(0.0012 * H, 0.0012 * H, 0.28 * H, 4), hairM, g, 0.006 * H, 0.15 * H, 0); return g; };
    const pianoShape = (Wp, Lp) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(Wp, 0); s.lineTo(Wp, Lp * 0.3); s.bezierCurveTo(Wp, Lp * 0.55, Wp * 0.45, Lp * 0.5, Wp * 0.4, Lp * 0.78); s.bezierCurveTo(Wp * 0.36, Lp * 0.96, Wp * 0.2, Lp, 0, Lp); s.lineTo(0, 0); return s; };


    // ── 小剧场：书中间稍微浮起来；地面从中间一圈圈铺开（边缘不规则，像长出来的），上面的景一样一样长起来
    const FLOAT = 0.05, R = 0.5;
    const TH = new THREE.Group(); Wd.add(TH);
    const ENV = [];          // 景的材质：跟着天色变
    const envM = (color, rough = 0.85, extra = {}) => { const m = M(color, rough, extra); ENV.push(m); return m; };
    const loader = new THREE.TextureLoader();
    const loadTex = (name, rx = 1, ry = 1) => { const t = loader.load(`/english/u7c/stage/${name}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rx, ry); return t; };
    const grassTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#6c8c43'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const g = 95 + Math.random() * 70; x.fillStyle = `rgba(${45 + Math.random() * 45},${g},${30 + Math.random() * 28},${0.35 + Math.random() * 0.4})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.6, 2 + Math.random() * 4); } for (let i = 0; i < 70; i++) { x.fillStyle = ['#f4ecd0', '#e9c650', '#e08a9a', '#ffffff'][i % 4]; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1.3, 0, 7); x.fill(); } }, [1, 1]);
    const GU = { uGrow: { value: 0 }, uFloor: { value: 0 }, uR: { value: R }, tGrass: { value: grassTex }, tCob: { value: loadTex('cobble') }, tPar: { value: loadTex('parquet') } };
    const groundMat = envM(0xffffff, 0.9);
    groundMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP = position.xy;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGP;\nuniform float uGrow, uFloor, uR;\nuniform sampler2D tGrass, tCob, tPar;\nfloat lbH(float n) { return fract(sin(n) * 43758.5453); }\nfloat lbN(float x) { float i = floor(x), f = fract(x); return mix(lbH(i), lbH(i + 1.0), f * f * (3.0 - 2.0 * f)); }')
        .replace('#include <map_fragment>', [
          'float gr = length(vGP), ga = atan(vGP.y, vGP.x) + 3.1416;',
          'float edge = uGrow * (0.86 + 0.14 * (lbN(ga * 2.6 + 1.7) * 0.6 + lbN(ga * 8.0) * 0.4));',
          'if (gr > edge) discard;',
          'vec2 guv = vGP * 3.0;',
          'vec3 gcol = mix(texture2D(tGrass, guv * 1.3).rgb, texture2D(tCob, guv).rgb, smoothstep(uR * 0.66, uR * 0.5, gr + 0.035 * lbN(ga * 6.0)));',
          'gcol = mix(gcol, texture2D(tPar, guv * 0.8).rgb, smoothstep(uFloor + 0.015, uFloor - 0.015, gr));',
          'gcol *= mix(0.62, 1.0, smoothstep(edge, edge - min(0.035, edge * 0.25), gr));',
          'diffuseColor.rgb *= gcol;',
        ].join('\n'));
    };
    const blobTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(48,36,24,0.5)'); g.addColorStop(0.6, 'rgba(48,36,24,0.25)'); g.addColorStop(1, 'rgba(48,36,24,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const G = { grow: 0, growTo: 0, floor: 0, floorTo: 0 };
    // 立起来、沉下去的景（布景片）：从地面里长出来（竖着拉长、稍微过头再回来），沉回去时反过来
    const PIECES = [];
    const piece = (g, x, z, face = true) => { g.position.set(x, 0, z); if (face) g.rotation.y = Math.atan2(-x, -z); g.scale.set(1, 0.001, 1); g.visible = false; TH.add(g); const P = { g, t: 0, to: 0, delay: 0 }; PIECES.push(P); return P; };
    const rise = (P, delay = 0) => { P.to = 1; P.delay = delay; P.g.visible = true; };
    const sink = (P, delay = 0) => { P.to = 0; P.delay = delay; };
    const OBJ = { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0, ang: 0, dais: 0, daisTo: 0, chand: 0, chandTo: 0, wins: [], flames: [] };
    const cottage = () => {          // 村舍的门面：白灰墙、黑木梁、绿百叶窗、茅草屋顶
      const g = new THREE.Group(), W = 0.34, H = 0.25, D = 0.1;
      const wall = envM(0xffffff, 0.92, { map: loadTex('wall', 1.2, 1) }), timber = envM(0x4a3526, 0.8), thatch = envM(0xffffff, 0.95, { map: loadTex('thatch', 2.4, 1.2) });
      const winM = envM(0x2b3140, 0.35, { emissive: 0xffb860, emissiveIntensity: 0 }); OBJ.wins.push(winM);
      mesh(new THREE.BoxGeometry(W, H, D), wall, g, 0, H / 2, 0);
      for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.016, H, 0.016), timber, g, sx * (W / 2 - 0.006), H / 2, D / 2 + 0.002);
      mesh(new THREE.BoxGeometry(W + 0.01, 0.016, 0.018), timber, g, 0, H - 0.008, D / 2 + 0.003);
      mesh(new THREE.BoxGeometry(0.09, 0.19, 0.012), envM(0x6b4a2e, 0.7), g, -0.075, 0.095, D / 2 + 0.004);
      mesh(new THREE.BoxGeometry(0.075, 0.07, 0.008), winM, g, 0.085, 0.15, D / 2 + 0.004);
      const shut = envM(0x5f7f5a, 0.7); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.03, 0.078, 0.006), shut, g, 0.085 + sx * 0.056, 0.15, D / 2 + 0.007);
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.1) / 2, 0); rs.lineTo((D + 0.1) / 2, 0); rs.lineTo(0, 0.16); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.07, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.07) / 2, 0, 0);
      mesh(rg, thatch, g, 0, H - 0.004, 0);
      mesh(new THREE.BoxGeometry(0.04, 0.09, 0.04), envM(0x9a6b4a, 0.85), g, 0.09, H + 0.11, -0.01);          // 烟囱
      return g;
    };
    const tree = () => {          // 一棵椴树
      const g = new THREE.Group(), bark = envM(0x5b4330, 0.9), lf = [envM(0x5c8a3c, 0.85), envM(0x77a04a, 0.85), envM(0x4f7a35, 0.85)];
      mesh(lathe([[0.032, 0], [0.026, 0.08], [0.02, 0.2], [0.013, 0.3], [0, 0.31]], 10), bark, g);
      [[0, 0.34, 0, 0.13], [-0.085, 0.29, 0.03, 0.09], [0.085, 0.3, -0.02, 0.1], [0.02, 0.43, 0.02, 0.1], [-0.04, 0.37, -0.075, 0.09], [0.06, 0.38, 0.065, 0.085]].forEach(([x, y, z, r], i) => {
        const geo = new THREE.SphereGeometry(r, 16, 12), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = 1 + 0.12 * Math.sin(p.getX(k) * 61 + i) * Math.sin(p.getY(k) * 53) * Math.sin(p.getZ(k) * 47 + i); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * 0.88, p.getZ(k) * f); } geo.computeVertexNormals();
        mesh(geo, lf[i % 3], g, x, y, z);
      });
      return g;
    };
    const manor = () => {          // 庄园的门面：两层石墙，二楼一座阳台
      const g = new THREE.Group(), W = 0.42, H = 0.5, D = 0.1;
      const stone = envM(0xefe5d2, 0.85, { map: loadTex('wall', 1.4, 1.6) }), trim = envM(0xdcd0b8, 0.8), slate = envM(0x5d6670, 0.7);
      const winM = envM(0x2b3140, 0.3, { emissive: 0xffc070, emissiveIntensity: 0 }); OBJ.wins.push(winM);
      mesh(new THREE.BoxGeometry(W, H, D), stone, g, 0, H / 2, 0);
      mesh(new THREE.BoxGeometry(W + 0.024, 0.018, D + 0.024), trim, g, 0, H, 0);
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.04) / 2, 0); rs.lineTo((D + 0.04) / 2, 0); rs.lineTo(0, 0.09); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.02, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.02) / 2, 0, 0); const roof = mesh(rg, slate, g, 0, H + 0.009, 0);          // 屋顶（变成沙龙时收掉：阳台成了沙龙里的楼座）
      mesh(new THREE.BoxGeometry(0.085, 0.18, 0.01), envM(0x5a4030, 0.6), g, 0, 0.09, D / 2 + 0.004);
      for (const x of [-0.14, 0.14]) { mesh(new THREE.BoxGeometry(0.06, 0.1, 0.008), winM, g, x, 0.12, D / 2 + 0.004); mesh(new THREE.BoxGeometry(0.06, 0.12, 0.008), winM, g, x, 0.37, D / 2 + 0.004); }
      mesh(new THREE.BoxGeometry(0.1, 0.16, 0.008), winM, g, 0, 0.35, D / 2 + 0.004);
      const BY = 0.26, BD = 0.11, BW = 0.32, front = D / 2 + BD;
      mesh(new THREE.BoxGeometry(BW, 0.018, BD), trim, g, 0, BY, D / 2 + BD / 2);
      const belly = mesh(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), trim, g, 0, BY - 0.009, D / 2 + BD / 2); belly.scale.set(BW * 0.48, 0.045, BD * 0.46);
      const balG = lathe([[0, 0], [0.34, 0], [0.34, 0.07], [0.22, 0.11], [0.2, 0.2], [0.38, 0.44], [0.2, 0.7], [0.16, 0.78], [0.27, 0.84], [0.27, 0.92], [0.32, 0.94], [0.32, 1], [0, 1]].map(([r, y]) => [r * 0.02, y * 0.13]), 10);
      for (let i = 0; i < 11; i++) mesh(balG, trim, g, -BW / 2 + 0.012 + (i * (BW - 0.024)) / 10, BY + 0.009, front - 0.01);
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) mesh(balG, trim, g, s * (BW / 2 - 0.012), BY + 0.009, front - 0.01 - (i * (BD - 0.02)) / 3);
      mesh(new THREE.BoxGeometry(BW, 0.012, 0.02), trim, g, 0, BY + 0.145, front - 0.01);
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.02, 0.012, BD), trim, g, s * (BW / 2 - 0.012), BY + 0.145, D / 2 + BD / 2);
      return { g, BY, front, rail: BY + 0.151, roof };
    };
    const salon = () => {          // 沙龙的后墙：一段弧墙，奶油色墙板、金色线脚、两扇高窗
      const g = new THREE.Group(), panel = envM(0xf3e8d6, 0.7), gold = envM(0xc9a24a, 0.32, { metalness: 0.6 }), glass = envM(0xa8bccc, 0.15, { emissive: 0xffe6b8, emissiveIntensity: 0.25 });
      const RW = 0.43, a0 = Math.PI * 0.92, a1 = Math.PI * 1.58, H = 0.46, n = 5;
      for (let i = 0; i < n; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / n, segW = ((a1 - a0) / n) * RW * 1.04, seg = new THREE.Group();
        seg.position.set(Math.cos(a) * RW, 0, Math.sin(a) * RW); seg.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); g.add(seg);
        mesh(new THREE.BoxGeometry(segW, H, 0.022), panel, seg, 0, H / 2, 0);
        mesh(new THREE.BoxGeometry(segW, 0.02, 0.03), gold, seg, 0, H, 0.004); mesh(new THREE.BoxGeometry(segW, 0.04, 0.026), panel, seg, 0, 0.02, 0.004);
        if (i % 2) { const ws = new THREE.Shape(), ww = segW * 0.32; ws.moveTo(-ww, 0); ws.lineTo(ww, 0); ws.lineTo(ww, 0.24); ws.absarc(0, 0.24, ww, 0, Math.PI, false); ws.closePath(); const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.004, bevelEnabled: false, curveSegments: 16 }); mesh(wg, glass, seg, 0, 0.08, 0.012); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.008, 0.26, 0.012), gold, seg, sx * ww, 0.2, 0.014); }
        else for (const [w2, h2, y2] of [[segW * 0.62, 0.2, 0.26], [segW * 0.62, 0.1, 0.1]]) { for (const sy of [-1, 1]) mesh(new THREE.BoxGeometry(w2, 0.006, 0.006), gold, seg, 0, y2 + (sy * h2) / 2, 0.013); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.006, h2, 0.006), gold, seg, (sx * w2) / 2, y2, 0.013); }
      }
      return g;
    };
    const chandelier = () => {          // 吊灯：一圈金环、八支蜡烛，烛光是真的光
      const g = new THREE.Group(), gold = envM(0xd4af55, 0.3, { metalness: 0.7 }), wax = envM(0xfff6e0, 0.5);
      const ring = mesh(new THREE.TorusGeometry(0.075, 0.005, 8, 48), gold, g); ring.rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.3, 6), gold, g, 0, 0.15, 0); mesh(new THREE.SphereGeometry(0.014, 12, 10), gold, g, 0, -0.01, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 6), wax, g, Math.cos(a) * 0.075, 0.013, Math.sin(a) * 0.075); const f = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf80, transparent: true, opacity: 0, toneMapped: false })); f.position.set(Math.cos(a) * 0.075, 0.03, Math.sin(a) * 0.075); f.raycast = () => {}; f.userData.noFrame = true; g.add(f); OBJ.flames.push(f); }
      return g;
    };

    // ── 光圈：戏里和书上那几个字同一种颜色的光——字和东西靠颜色对上，不拉线
    const ringTex = canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.62, 'rgba(255,255,255,0.14)'); g.addColorStop(0.82, 'rgba(255,255,255,0.95)'); g.addColorStop(0.9, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const RINGS = {};
    const ringOn = (key, parent, x, y, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, color: REFS[key].hex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.setScalar(r * 2); m.raycast = () => {}; m.userData.noFrame = true; parent.add(m); RINGS[key] = { m, r, hold: 0, holdTo: 0, pulse: -1 }; };
    const pulseRing = (key) => { if (RINGS[key]) RINGS[key].pulse = 0; };
    const WAVE = { m: null, t: -1, hit: false };          // caused：从钢琴推出去的一圈暖光的波

    // ── 书上：一张贴在第 5 段上的透明纸（荧光笔、各人的颜色、停下来时的铅笔记号、点到的词）
    const boxOf = (p) => (PIECE[p] ? PIECE[p].b : WORDS.words[p].b);
    const startOf = (p) => (PIECE[p] ? PIECE[p].s : WORDS.words[p].s);
    const endOf = (p) => (PIECE[p] ? PIECE[p].e : WORDS.words[p].e);
    const sentOf = (p) => (typeof p === 'string' || p <= 23 ? 0 : p <= 32 ? 1 : 2);
    const ORDER = CHUNKS.flat();          // 朗读的先后
    const refOf = (p) => { for (const k in REFS) for (const sp of REFS[k].spans) if (sp.includes(p)) return k; return null; };
    const X0 = 150, Y0 = 1384, X1 = 1300, Y1 = 1604, CS = 2;          // 透明纸盖住第 5 段（页图像素），画布 2 倍
    const ov = document.createElement('canvas'); ov.width = (X1 - X0) * CS; ov.height = (Y1 - Y0) * CS; const og = ov.getContext('2d');
    const ovTex = new THREE.CanvasTexture(ov); ovTex.colorSpace = THREE.SRGBColorSpace; ovTex.anisotropy = 8;
    let overlay = null;
    const OV = { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null, sig: '' };
    const lines = (pieces) => { const out = []; for (const p of pieces) { const b = boxOf(p), L = out.find((l) => Math.abs(l.y0 - b[1]) < 10); if (L) { L.x0 = Math.min(L.x0, b[0]); L.x1 = Math.max(L.x1, b[2]); } else out.push({ x0: b[0], x1: b[2], y0: b[1], y1: b[3] }); } return out; };
    const P2 = (x, y) => [(x - X0) * CS, (y - Y0) * CS];
    const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
    const mark = (pieces, color, alpha) => { og.globalAlpha = alpha; og.fillStyle = color; for (const l of lines(pieces)) { const [x, y] = P2(l.x0 - 4, l.y0 + 5), [x2, y2] = P2(l.x1 + 4, l.y1 - 3); rrect(og, x, y, x2 - x, y2 - y, 7 * CS); og.fill(); } og.globalAlpha = 1; };
    const pencil = (pts, { dash = null, w = 2.2 } = {}) => { og.save(); og.strokeStyle = '#46567a'; og.globalAlpha = 0.85; og.lineWidth = w * CS; og.lineCap = 'round'; og.lineJoin = 'round'; if (dash) og.setLineDash(dash.map((d) => d * CS)); og.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = P2(x, y); if (i) og.lineTo(px, py); else og.moveTo(px, py); }); og.stroke(); og.restore(); };
    const under = (pieces, dy = 0, opt) => { for (const l of lines(pieces)) { const y = l.y1 - 6 + dy, pts = []; for (let x = l.x0; x < l.x1; x += 12) pts.push([x, y + Math.sin(x * 0.07) * 0.8]); pts.push([l.x1, y]); pencil(pts, opt); } };
    const boxAround = (pieces, opt) => { for (const l of lines(pieces)) pencil([[l.x0 - 5, l.y0 + 6], [l.x1 + 5, l.y0 + 6], [l.x1 + 5, l.y1 - 4], [l.x0 - 5, l.y1 - 4], [l.x0 - 5, l.y0 + 6]], opt); };
    const hook = (fromP, toP) => { const a = boxOf(fromP), b = boxOf(toP), x0 = a[0] + 6, x1 = (b[0] + b[2]) / 2, y = Math.min(a[1], b[1]) + 5, pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * 21]); } pencil(pts); pencil([[x1 - 6, y - 6], [x1, y + 1], [x1 + 6, y - 6]]); };          // 从 that 勾回它说明的那个词
    const nReadRefs = () => { let n = 0; for (const k in REFS) for (const sp of REFS[k].spans) if (startOf(sp[0]) <= OV.readT + 0.01) n++; return n; };
    const drawOverlay = () => {
      og.clearRect(0, 0, ov.width, ov.height);
      for (const k in REFS) for (const sp of REFS[k].spans) if (startOf(sp[0]) <= OV.readT + 0.01) mark(sp, REFS[k].color, OV.sel === k ? 0.55 : OV.sel ? 0.14 : 0.3);          // 说到谁，谁的颜色（读到了才有）
      if (OV.chunk >= 0 && OV.upto != null) { const C = CHUNKS[OV.chunk]; mark(C.slice(0, C.indexOf(OV.upto) + 1), '#ffc93a', 0.42); }          // 荧光笔：正在读的这一组
      if (OV.marks === 0) { under([8, 9, 10, 11, 12, 13]); hook(8, 5); boxAround([17, 18, 19], { dash: [5, 4] }); }          // 第一句：定语从句勾回 a kind of music；被动 was seen as
      if (OV.marks === 1) { boxAround([24]); boxAround([26]); }          // 第二句：But 转过来；became
      if (OV.marks === 2) { under([33, 34, 35, 36, 37, 38]); boxAround([39]); under([40, 41, 42, 43, 44, 45, 46, 47, 48]); under([19, 20, 21, 22, 23]); under([19, 20, 21, 22, 23], 4, { w: 1.6 }); under([44, 45, 46, 47, 48], 4, { w: 1.6 }); }          // 第三句：原因 caused 结果；两处 as 对上
      if (OV.tap) for (const l of lines(OV.tap)) { const [x, y] = P2(l.x0 - 6, l.y0 + 3), [x2, y2] = P2(l.x1 + 6, l.y1 - 1); og.save(); og.strokeStyle = '#b23a2e'; og.globalAlpha = 0.9; og.lineWidth = 2.4 * CS; rrect(og, x, y, x2 - x, y2 - y, 8 * CS); og.stroke(); og.restore(); }
      ovTex.needsUpdate = true;
    };
    const syncOverlay = () => { const sig = [nReadRefs(), OV.chunk, OV.upto, OV.marks, OV.tap ? OV.tap.join(',') : '', OV.sel].join('|'); if (sig !== OV.sig) { OV.sig = sig; drawOverlay(); } };
    const gridGeo = (x0, y0, x1, y1, nx, ny, lift) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; pos.push(...pageAt(LEFT, x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, lift).toArray()); uv.push(u, 1 - v); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
    const pieceAt = (px, py) => { for (const p of ORDER) { const b = boxOf(p); if (px >= b[0] - 3 && px <= b[2] + 3 && py >= b[1] && py <= b[3]) return p; } return null; };

    // ── 光：一束暖光跟着这一刻的主角走；天色（下午、黄昏、烛光）把整座小剧场的颜色一起带过去
    const spot = new THREE.SpotLight(0xffc27a, 0, 0, 0.3, 0.85, 0);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.006; spot.shadow.camera.near = 0.5; spot.shadow.camera.far = 4.5;
    Wd.add(spot, spot.target);
    const candle = new THREE.PointLight(0xffc27a, 0, 1.3, 2); Wd.add(candle);          // 吊灯的烛光（先放好、不亮，免得中途加灯卡一下）
    const SP = { at: new V3(), follow: null, I: 0, Ito: 0, ang: 0.3, angTo: 0.3, off: new V3(0.35, 1.75, 0.8) };
    const MOODS = { day: [1, 1, 1], dusk: [0.6, 0.64, 0.82], candle: [1.0, 0.86, 0.72], gold: [1.0, 0.9, 0.78] };
    const MOOD = new THREE.Color(1, 1, 1), MOOD_TO = new THREE.Color(1, 1, 1);
    let moodKey = 'day';
    const mood = (k) => { moodKey = k; MOOD_TO.setRGB(...MOODS[k]); };
    const GREY = new THREE.Color(0x6e6a66), TMP = new THREE.Color();
    const ACT = {};
    const MAIN = ['folk', 'bal', 'chopin'];
    const focus = (name, { ang = 0.3, I = 1 } = {}) => { SP.follow = name; SP.angTo = ang; SP.Ito = 1.1 * I; for (const k of MAIN) if (ACT[k]) ACT[k].dimTo = k === name ? 0 : 0.7; };

    // ── 搭景
    const frames = {};
    const frameBox = (key, cx, cy, cz, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false })); m.position.set(cx, cy, cz); m.raycast = () => {}; m.userData.noFrame = true; Wd.add(m); frames[key] = m; };
    const setFrame = (key, dir) => { for (const k in frames) frames[k].userData.noFrame = k !== key; aim?.(dir); };
    const PICK = [];          // 戏里能点的三组人（看不见的范围盒）
    const pickBox = (key, parent, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { pick: true, noFrame: true, key }; parent.add(m); PICK.push(m); };
    let blob = null, label = null, labelCv = null, labelTex = null, labelSpan = null, labelFor = null;
    const build = () => {
      const C = pageAt(LEFT, 1450, 1024, 0); C.x += 0.04; C.z -= 0.2;          // 书脊正中（稍靠右、往后一点，不压第 5 段）
      TH.position.set(C.x, FLOAT, C.z); TH.scale.setScalar(1.2);          // 比上一版整体大一点（照作者给的参考图的比例）
      frameBox('all', 0, 0.29, -0.02, 2.86, 0.55, 2.02);          // 取景用（看不见）：整个对开页
      frameBox('play', -0.25, 0.6, -0.1, 2.05, 1.16, 1.36);          // 读的时候：第 5 段和书中间的小剧场
      blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(C.x + 0.03, 0.004, C.z + 0.03); blob.scale.setScalar(R * 2.3 * 1.2); blob.raycast = () => {}; blob.userData.noFrame = true; Wd.add(blob);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(R, 120), groundMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.raycast = () => {}; ground.userData.noFrame = true; TH.add(ground);
      OBJ.cot = piece(cottage(), -0.29, -0.27); OBJ.tree = piece(tree(), -0.03, -0.39, false); OBJ.tree2 = piece(tree(), 0.42, 0.02, false); OBJ.tree2.g.scale.set(0.8, 0.001, 0.8); OBJ.tree2.s = 0.8;
      const mn = manor(); OBJ.man0 = mn; OBJ.manor = piece(mn.g, 0.27, -0.31);
      OBJ.salon = piece(salon(), 0, 0, false);
      const ch = chandelier(); ch.position.set(-0.04, 0.95, -0.06); ch.visible = false; TH.add(ch); OBJ.chand0 = ch;
      // 民间乐手：一整组（最后站在升起来的圆台上）
      const FG = (OBJ.FG = joint(TH, 0, 0, 0.07));
      const daisM = envM(0x6e2330, 0.4), daisGold = envM(0xc9a24a, 0.3, { metalness: 0.6 });
      const dcol = (OBJ.dcol = mesh(lathe([[0, 0], [0.215, 0], [0.215, 0.05], [0.198, 0.09], [0.185, 0.12], [0.185, 0.86], [0.198, 0.9], [0.21, 0.95], [0.21, 1], [0, 1]], 64), daisM, TH, 0, 0, 0.07)); dcol.scale.y = 0.001; dcol.visible = false;          // 托起乐手的圆台：上下有线脚，中间收一点
      const drim = (OBJ.drim = mesh(new THREE.TorusGeometry(0.21, 0.006, 8, 72), daisGold, TH, 0, 0, 0.07)); drim.rotation.x = Math.PI / 2; drim.visible = false;
      OBJ.dband = mesh(new THREE.TorusGeometry(0.216, 0.005, 8, 72), daisGold, dcol, 0, 0.05, 0); OBJ.dband.rotation.x = Math.PI / 2;
      const fid = (OBJ.fiddler = figure('folkMan', 0.37, { feather: true, hair: 0x2e2016 }));
      fid.home = new V3(-0.13, 0, -0.07); fid.root.position.set(-0.5, 0, 0.05); fid.root.rotation.y = 0.6; FG.add(fid.root);
      fid.violin = violin(0.37, fid.mats); fid.spine.add(fid.violin); fid.bow = bowStick(0.37, fid.mats); fid.spine.add(fid.bow);
      const cp = (OBJ.couple = joint(FG, 0.46, 0, 0.1)); OBJ.cpHome = new V3(0.04, 0, 0.03);
      const man = (OBJ.man = figure('folkMan', 0.38, { hair: 0x241912 })); man.root.position.set(-0.08, 0, 0); man.root.rotation.y = Math.PI / 2; cp.add(man.root);
      const wom = (OBJ.woman = figure('folkWoman', 0.355, { hair: 0x4a2c18 })); wom.root.position.set(0.08, 0, 0); wom.root.rotation.y = -Math.PI / 2; cp.add(wom.root);
      ACT.folk = { mats: [...fid.mats, ...man.mats, ...wom.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('folk', FG, 0, 0.004, 0, 0.27); pickBox('folk', FG, 0.5, 0.46, 0.4, -0.05, 0.23, 0);
      // 阳台上的三个人：从落地窗里走出来，扶着栏杆
      const nb = (OBJ.nobles = [figure('nobleWoman', 0.32, { gown: 0x2c4170, hair: 0x5a3b22 }), figure('nobleMan', 0.34, { coat: 0x1b2238, hair: 0x9a948c }), figure('nobleWoman', 0.32, { gown: 0x3a2f55, hair: 0x7a5a32 })]);
      nb.forEach((P, i) => { P.baseY = mn.BY + 0.009; P.root.position.set(-0.1 + i * 0.1, P.baseY, 0.06); mn.g.add(P.root); P.rail = new V3(P.root.position.x, mn.rail, mn.front - 0.01); P.stepT = -1; });
      ACT.bal = { mats: nb.flatMap((P) => P.mats), dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('bal', mn.g, 0, mn.BY + 0.011, 0.11, 0.17); pickBox('bal', mn.g, 0.34, 0.36, 0.16, 0, mn.BY + 0.17, 0.1);
      // 钢琴和肖邦（第二句从地板里升起来）
      const pg0 = new THREE.Group(), pg = joint(pg0, 0, 0, 0); pg.rotation.y = -1.77;
      const blk = M(0x121215, 0.28), keys = M(0xffffff, 0.5, { map: keysTex }), brass = M(0xc9a24a, 0.35, { metalness: 0.7 });
      const CH = 0.36, Wp = 0.6 * CH, Lp = 0.8 * CH, LEG = 0.32 * CH, CASE = 0.13 * CH;
      const cg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: CASE, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 20 }); cg.rotateX(-Math.PI / 2); cg.translate(-Wp / 2, LEG, 0); mesh(cg, blk, pg);
      const lid = joint(pg, -Wp / 2, LEG + CASE + 0.004, 0); lid.rotation.z = 0.62;
      const lg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: 0.004, bevelEnabled: false, curveSegments: 20 }); lg.rotateX(-Math.PI / 2); mesh(lg, blk, lid);
      const prop = mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.13, 5), brass, pg, Wp * 0.3, LEG + CASE + 0.05, -Lp * 0.45); prop.rotation.z = 0.2;
      for (const [x, z] of [[-Wp * 0.4, -0.04], [Wp * 0.4, -0.04], [-Wp * 0.18, -Lp * 0.86]]) { mesh(new THREE.CylinderGeometry(0.009, 0.007, LEG, 10), blk, pg, x, LEG / 2 + 0.006, z); mesh(new THREE.SphereGeometry(0.007, 8, 6), brass, pg, x, 0.006, z); }
      mesh(new THREE.BoxGeometry(Wp * 0.92, 0.012, 0.05), keys, pg, 0, LEG + 0.022, 0.027);
      mesh(new THREE.BoxGeometry(Wp + 0.006, 0.03, 0.012), blk, pg, 0, LEG + 0.012, 0.055);
      const stand = mesh(new THREE.BoxGeometry(Wp * 0.5, 0.06, 0.004), blk, pg, 0, LEG + CASE + 0.03, -0.035); stand.rotation.x = -0.3;
      const SEAT = 0.25 * CH, BZ = 0.36 * CH;
      const bench = joint(pg, 0, 0, BZ); mesh(new THREE.BoxGeometry(0.12, 0.016, 0.06), blk, bench, 0, SEAT - 0.008, 0); for (const [x, z] of [[-0.05, -0.022], [0.05, -0.022], [-0.05, 0.022], [0.05, 0.022]]) mesh(new THREE.CylinderGeometry(0.005, 0.004, SEAT - 0.016, 6), blk, bench, x, (SEAT - 0.016) / 2, z);
      const chp = (OBJ.chopin = figure('chopin', CH, { hair: 0x6a4428 }));
      chp.root.position.set(0, SEAT + 0.012 - 0.5 * CH, BZ); chp.root.rotation.y = Math.PI; pg.add(chp.root);
      chp.thigh.forEach((t) => { t.rotation.x = -1.5; }); chp.shin.forEach((s) => { s.rotation.x = 1.45; });
      OBJ.keyLocal = [new V3(-0.05, LEG + 0.03, 0.03), new V3(0.05, LEG + 0.03, 0.03)]; OBJ.pg = pg;
      OBJ.piano = piece(pg0, -0.27, -0.16, false);
      ACT.chopin = { mats: [blk, keys, brass, ...chp.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('chopin', pg0, 0, 0.005, 0, 0.22); pickBox('chopin', pg0, 0.36, 0.34, 0.36, 0, 0.17, 0);
      WAVE.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, color: 0xffc46a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); WAVE.m.rotation.x = -Math.PI / 2; WAVE.m.position.set(-0.27, 0.006, -0.16); WAVE.m.raycast = () => {}; WAVE.m.userData.noFrame = true; TH.add(WAVE.m);
      // 点词时浮在那样东西旁边的小纸条
      labelCv = document.createElement('canvas'); labelCv.width = 760; labelCv.height = 230; labelTex = new THREE.CanvasTexture(labelCv); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
      label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); label.scale.set(0.5, 0.151, 1); label.renderOrder = 20; label.userData = { a: 0, aTo: 0 }; Wd.add(label);
      // 书页上那张透明纸
      overlay = new THREE.Mesh(gridGeo(X0, Y0, X1, Y1, 16, 3, 0.0026), new THREE.MeshBasicMaterial({ map: ovTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); overlay.userData.noFrame = true; Wd.add(overlay);
      drawOverlay();
      OBJ.all = [fid, man, wom, ...nb, chp];
      buildForms(mn);
    };

    // ── 两种小样：停下来时英语在世界里长什么样（地址里 form=words：实体字落在它说的东西上；form=light：只用光和颜色）
    const FORM = new URLSearchParams(location.search).get('form') === 'light' ? 'light' : 'words';
    const RED = '#c8463c', BLUE = '#3f6fc6', INKC = '#3b3027', GREYC = '#7c7770';
    const W3 = [];          // 世界里立着的英文字：每块记下哪一段是哪个词（点它跟点书上的词一样）
    const word3D = (parts, h, parent, x, y, z, ry = 0) => {          // parts: [[字, 颜色, 书上的词号]]；前面一层是字，后面几层叠出厚度，像立着的铅字
      const fs = 120, pad = 16, gap = fs * 0.3, font = `600 ${fs}px Georgia, "Times New Roman", serif`;
      const mc = document.createElement('canvas').getContext('2d'); mc.font = font; const ws = parts.map(([t]) => mc.measureText(t).width);
      const W = Math.ceil(ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1) + pad * 2), Hc = Math.ceil(fs * 1.3);
      const spans = []; { let cx = pad; parts.forEach(([, , piece], i) => { spans.push({ u0: cx / W, u1: (cx + ws[i]) / W, piece }); cx += ws[i] + gap; }); }
      const tex = (side) => canvasTex(W, Hc, (cx2) => { cx2.font = font; cx2.textBaseline = 'middle'; let cx = pad; parts.forEach(([t, col], i) => { cx2.fillStyle = side ? '#3a2a1e' : col; cx2.fillText(t, cx, Hc * 0.54); cx += ws[i] + gap; }); });
      const front = tex(false), sideT = tex(true), ph = h * (Hc / fs), pw = (ph * W) / Hc, g = new THREE.Group();
      const mk = (map, z, rough) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.45, roughness: rough, metalness: 0.15, side: THREE.DoubleSide })); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.45 }); m.castShadow = true; m.position.z = z; m.userData.noFrame = true; g.add(m); return m; };
      for (let k = 5; k >= 1; k--) { const sm = mk(sideT, -k * 0.0016, 0.7); sm.raycast = () => {}; }
      const fm = mk(front, 0, 0.45); fm.userData.spans = spans;
      g.position.set(x, y + ph / 2, z); g.rotation.y = ry; g.scale.setScalar(0.001); g.visible = false; parent.add(g);
      const it = { g, fm, t: 0, to: 0, delay: 0 }; W3.push(it); return it;
    };
    let gaze = null;
    const buildForms = (mn) => {
      if (FORM === 'words') {
        word3D([['Polish folk music', RED, 1], ['was', INKC, 3], ['a kind of music', RED, 5]], 0.034, TH, 0.0, 0, 0.4);          // 主语和表语立在跳舞的人前面
        OBJ.thatWords = word3D([['that', INKC, 8], ['some people', BLUE, 9]], 0.042, TH, 0, 0, 0);          // 从句从阳台上那些人开始（位置停下来时按阳台算，正对镜头）
        OBJ.lookWords = [['looked', 11], ['down', 12], ['on', 13]].map(([t, p]) => word3D([[t, BLUE, p]], 0.04, TH, 0, 0, 0));          // looked down on 顺着往下看的方向一路排下来（位置停下来时按人算）
        word3D([['it', RED, 'b16'], ['was seen as', INKC, 18], ['too simple and common', GREYC, 21]], 0.028, TH, -0.37, 0, 0.12, 0.6);          // 被看成什么：立在灰下去的乐手右前方（太普通的那几个字是灰的）
      } else {
        gaze = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x7aa2ec, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); gaze.raycast = () => {}; gaze.userData = { noFrame: true, a: 0, to: 0 }; TH.add(gaze);          // 阳台上的人往下看：一束淡蓝的视线罩住那一圈乐手
      }
    };
    const placeLookWords = () => { const a = TH.worldToLocal(OBJ.man0.g.localToWorld(new V3(0, OBJ.man0.rail + 0.02, OBJ.man0.front + 0.03))), b = TH.worldToLocal(OBJ.FG.localToWorld(new V3(0.04, 0.46, 0.02))); OBJ.thatWords.g.position.copy(TH.worldToLocal(OBJ.man0.g.localToWorld(new V3(-0.02, OBJ.man0.BY + 0.42, OBJ.man0.front + 0.06)))); const mid = a.clone().lerp(b, 0.45).add(new V3(0.02, 0.02, 0.14)); OBJ.lookWords.forEach((w, i) => { w.g.position.copy(mid).add(new V3(0.07 - i * 0.075, 0.07 - i * 0.065, 0)); }); };          // that some people 在阳台上那些人头顶；looked down on 像台阶一样从阳台往左下，一级一级落向乐手          // that some people 在阳台上方；looked down on 从阳台往下，一个词一个词落向乐手
    const placeGaze = () => { const a = TH.worldToLocal(OBJ.man0.g.localToWorld(new V3(0, OBJ.man0.BY + 0.27, 0.09))), b = TH.worldToLocal(OBJ.FG.localToWorld(new V3(0, 0.16, 0))), d = a.clone().sub(b), L = d.length(); gaze.position.copy(b).addScaledVector(d, 0.5); gaze.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); gaze.scale.set(0.2, L, 0.2); };
    const showForm = (on) => { if (FORM === 'words') { if (on && OBJ.lookWords) placeLookWords(); W3.forEach((w, i) => { w.to = on ? 1 : 0; w.delay = on ? i * 0.12 : 0; if (on) w.g.visible = true; }); } else if (gaze) { if (on) placeGaze(); gaze.userData.to = on ? 0.2 : 0; } };

    // ── 读到哪个词，戏里长出什么、演什么（演）
    const walkIn = (P, delay = 0) => { P.walk = { t: -delay, from: P.root.position.clone() }; P.root.visible = true; P.pop.t = 1; P.root.scale.setScalar(1); };
    const lift = () => { OBJ.daisTo = 0.3; OBJ.dcol.visible = OBJ.drim.visible = true; ACT.folk.greyTo = 0; OBJ.spinTo = 1.3; OBJ.fiddleTo = 1; OBJ.leanTo = 0; focus('folk', { ang: 0.22, I: 0.85 }); ACT.bal.dimTo = 0.35; ACT.chopin.dimTo = 0.4; };          // 波到了：圆台把乐手托起来，重新有了颜色；阳台上的人直起身
    const BEATS = [
      { at: 0, run: () => { G.growTo = R; blob.userData.to = 0.6; focus('folk', { ang: 0.2, I: 0.8 }); } },          // Polish folk music：地面从书中间铺开
      { at: 1, run: () => { rise(OBJ.cot, 0); rise(OBJ.tree, 0.3); rise(OBJ.tree2, 0.5); } },          // 村舍、椴树长起来
      { at: 2, run: () => { walkIn(OBJ.fiddler); } },          // 拉琴的人走进来
      { at: 4, run: () => { OBJ.cpIn = 0; OBJ.man.root.visible = OBJ.woman.root.visible = true; OBJ.man.pop.t = OBJ.woman.pop.t = 1; OBJ.man.root.scale.setScalar(1); OBJ.woman.root.scale.setScalar(1); OBJ.spinTo = 1; } },          // 跳舞的一对转着进来
      { at: 9, run: () => { rise(OBJ.manor, 0); OBJ.nobles.forEach((P, i) => { P.stepT = -(0.9 + i * 0.18); P.root.visible = true; P.pop.t = 1; P.root.scale.setScalar(1); }); OBJ.leanTo = 0.3; } },          // some people：庄园升起来，三个人走上阳台
      { at: 11, run: () => { OBJ.leanTo = 1; focus('bal', { ang: 0.16 }); } },          // looked down on：扶着栏杆往下看
      { at: 17, run: () => { focus('folk', { ang: 0.13, I: 0.6 }); } },          // it was seen as …：光对着被看的一方
      { at: 18, run: () => { mood('dusk'); ACT.folk.greyTo = 1; OBJ.spinTo = 0; OBJ.fiddleTo = 0; } },          // too simple and common：天色暗下去，他们灰下去、停住
      { at: 24, run: () => { mood('candle'); OBJ.roofTo = 0; sink(OBJ.cot); sink(OBJ.tree, 0.15); sink(OBJ.tree2, 0.25); G.floorTo = R; rise(OBJ.salon, 0.3); OBJ.chandTo = 1; SP.Ito = 0.4; } },          // But：世界变过去——村子沉回地里，长出沙龙
      { at: 26, run: () => { rise(OBJ.piano, 0); OBJ.chopin.root.visible = true; OBJ.chopin.pop.t = 1; OBJ.chopin.root.scale.setScalar(1); OBJ.plTo = 1; focus('chopin', { ang: 0.15 }); } },          // became：钢琴和肖邦升起来，他弹起来
      { at: 28, run: () => { OBJ.spinTo = 0.5; ACT.folk.greyTo = 0.65; SP.follow = 'both'; SP.angTo = 0.26; ACT.folk.dimTo = 0.25; } },          // an important characteristic：跳舞的人在他的光里跟着琴声跳
      { at: 33, run: () => { OBJ.plTo = 1.6; } },
      { at: 39, run: () => { WAVE.t = 0; WAVE.hit = false; } },          // caused：钢琴推出一圈波
      { at: 42, run: () => { OBJ.clapTo = 1; } },
      { at: 46, run: () => { OBJ.glowTo = 1; mood('gold'); } },
    ];
    const TABLEAU = [          // 每句读完停下来时摆着的样子（讲）
      () => { for (const k of MAIN) ACT[k].dimTo = k === 'folk' ? 0 : 0.7; RINGS.folk.holdTo = 1; RINGS.bal.holdTo = FORM === 'light' ? 0.7 : 0; SP.follow = 'folk'; showForm(true); },
      () => { ACT.chopin.dimTo = 0; ACT.folk.dimTo = 0.25; ACT.bal.dimTo = 0.7; RINGS.chopin.holdTo = 0.85; RINGS.folk.holdTo = 0.6; SP.follow = 'both'; },
      () => { ACT.folk.dimTo = 0; ACT.bal.dimTo = 0.3; ACT.chopin.dimTo = 0.35; RINGS.folk.holdTo = 0.85; SP.follow = 'folk'; },
    ];

    // ── 状态
    const S = { mode: 'idle', si: 0, wi: -1, bi: 0, ts: 1, tsTo: 1, t: 0, endFreeze: false, readPos: 0, sayEnd: 0, hover: false, pulsed: new Set() };
    const audio = new Audio(); audio.preload = 'auto'; audio.src = AUD + 'p5.m4a';
    let fake = null;
    const tNow = () => (fake ? fake.t : audio.currentTime);
    let btn = null;
    let FZ = null;          // 停下来那一刻的样子（点完词再点空白处，回到这个样子）
    const snap = () => { FZ = { dims: Object.fromEntries(MAIN.map((k) => [k, ACT[k].dimTo])), rings: Object.fromEntries(MAIN.map((k) => [k, RINGS[k].holdTo])), follow: SP.follow }; };
    const setBtn = () => { if (!btn) return; btn.textContent = S.mode === 'idle' ? '▶ 朗读第 5 段（空格）' : S.mode === 'play' ? '❚❚ 停下来（空格）' : S.endFreeze && S.si >= SENT.length - 1 ? '↺ 从头再读' : '▶ 接着读（空格）'; };
    // 点词浮出来的小纸条：读音、词性、这句里的意思；点它听原朗读里的这个词
    const say = (span) => { if (fake || !span) return; const s = Math.min(...span.map(startOf)), e = Math.max(...span.map(endOf)); try { audio.currentTime = Math.max(0, s - 0.03); } catch {} S.sayEnd = e + 0.05; audio.play().catch(() => {}); };
    const drawLabel = (key) => {
      const [w, ipa, pos, zh] = NOTE[key], c = labelCv.getContext('2d'), W = labelCv.width, H = labelCv.height;
      c.clearRect(0, 0, W, H); c.save(); c.shadowColor = 'rgba(40,30,20,0.28)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#fffaf0'; rrect(c, 14, 10, W - 28, H - 30, 22); c.fill(); c.restore();
      c.strokeStyle = 'rgba(120,100,70,0.35)'; c.lineWidth = 2; rrect(c, 14, 10, W - 28, H - 30, 22); c.stroke();
      c.fillStyle = '#2a2520'; c.font = '600 54px Georgia, "Times New Roman", serif'; c.textBaseline = 'alphabetic'; c.fillText(w, 44, 82); const ww = c.measureText(w).width;
      c.fillStyle = '#7a6f62'; c.font = '36px "Times New Roman", "Lucida Grande", serif'; c.fillText(ipa, 44 + ww + 18, 80);
      let x = 44; if (pos) { c.fillStyle = '#5a6b8c'; c.font = 'italic 36px Georgia, serif'; c.fillText(pos, x, 150); x += c.measureText(pos).width + 16; }
      c.fillStyle = '#2a2520'; c.font = '36px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'; let line = '', y = 150; for (const ch of zh) { if (c.measureText(line + ch).width > W - x - 110) { c.fillText(line, x, y); line = ''; y += 44; x = 44; } line += ch; } c.fillText(line, x, y);
      c.fillStyle = '#b08a3a'; c.font = '38px sans-serif'; c.fillText(fake ? '' : '🔊', W - 86, 82);
      labelTex.needsUpdate = true;
    };
    const labelAnchor = (k) => { const p = new V3(); if (k === 'bal') OBJ.man0.g.localToWorld(p.set(0, OBJ.man0.BY + 0.47, 0.1)); else if (k === 'chopin') OBJ.piano.g.localToWorld(p.set(0, 0.42, 0)); else OBJ.FG.localToWorld(p.set(-0.02, 0.5, 0)); return Wd.worldToLocal(p); };
    const showLabel = (key, span, k) => { drawLabel(key); labelSpan = span; labelFor = k || 'folk'; label.userData.aTo = 1; };
    const hideLabel = () => { if (label) label.userData.aTo = 0; labelSpan = null; };
    const focusTap = (ref, rings) => {
      if (!FZ) return;
      if (ref) { const lit = ref === 'both' ? ['chopin', 'folk'] : [ref]; for (const k of MAIN) { ACT[k].dimTo = lit.includes(k) ? 0 : 0.75; RINGS[k].holdTo = (rings || lit).includes(k) ? 1 : 0; } SP.follow = ref; }
      else { for (const k of MAIN) { ACT[k].dimTo = FZ.dims[k]; RINGS[k].holdTo = FZ.rings[k]; } SP.follow = FZ.follow; }
    };
    const tapSpan = (p) => { const key = NOTE_OF[p], s = sentOf(p); return ORDER.filter((q) => NOTE_OF[q] === key && sentOf(q) === s); };
    const tapPiece = (p) => { const span = tapSpan(p), ref = refOf(p), w = WORLD_OF[NOTE_OF[p]]; OV.tap = span; OV.sel = ref; if (ref) focusTap(ref); else focusTap(w ? w[0] : null, w ? w[1] : null); const k = ref || (w ? (w[0] === 'both' ? 'chopin' : w[0]) : 'folk'); showLabel(NOTE_OF[p], span, k); syncOverlay(); };
    const tapActor = (k) => { const main = { folk: ['folkmusic', [1, 2]], bal: ['people', [10]], chopin: ['chopins', [31]] }[k]; OV.tap = null; OV.sel = k; focusTap(k); showLabel(main[0], main[1], k); syncOverlay(); };
    const clearTap = () => { OV.tap = null; OV.sel = null; focusTap(null); hideLabel(); syncOverlay(); };
    const hitTest = (ray) => {
      if (!overlay) return null;
      const objs = [overlay, ...W3.filter((w) => w.g.visible && w.t > 0.5).map((w) => w.fm), ...PICK.filter((m) => { let o = m.parent; while (o && o !== Wd) { if (!o.visible) return false; o = o.parent; } return true; })]; if (label && label.userData.a > 0.5) objs.unshift(label);
      for (const h of ray.intersectObjects(objs, false)) {
        if (h.object === label) return { label: true };
        if (h.object.userData.spans) { const sp = h.object.userData.spans.find((q) => h.uv.x >= q.u0 - 0.01 && h.uv.x <= q.u1 + 0.01); if (sp) return { piece: sp.piece }; continue; }          // 点世界里立着的字，跟点书上那个词一样
        if (h.object !== overlay) return { actor: h.object.userData.key };
        const p = pieceAt(X0 + h.uv.x * (X1 - X0), Y0 + (1 - h.uv.y) * (Y1 - Y0)); if (p != null && startOf(p) <= OV.readT + 0.01) return { piece: p };          // 读到了的词才能点
      }
      return null;
    };
    const resetAll = () => {
      G.grow = G.growTo = 0; G.floor = G.floorTo = 0; GU.uGrow.value = 0; GU.uFloor.value = 0; if (blob) { blob.material.opacity = 0; blob.userData.to = 0; }
      for (const P of PIECES) { P.t = P.to = 0; P.delay = 0; P.g.visible = false; P.g.scale.set(P.s || 1, 0.001, P.s || 1); }
      OBJ.chand0.visible = false; OBJ.dcol.visible = OBJ.drim.visible = false; OBJ.dcol.scale.y = 0.001;
      for (const P of OBJ.all) { P.pop.t = -1; P.pop.out = false; P.root.visible = false; P.root.scale.setScalar(0.001); P.walk = null; }
      OBJ.fiddler.root.position.set(-0.5, 0, 0.05); OBJ.couple.position.set(0.46, 0, 0.1); OBJ.cpIn = -1; OBJ.nobles.forEach((P) => { P.stepT = -1; P.root.position.set(P.root.position.x, P.baseY, 0.06); });
      for (const k in ACT) { ACT[k].dim = ACT[k].dimTo = 0; ACT[k].grey = ACT[k].greyTo = 0; }
      for (const k in RINGS) { RINGS[k].hold = RINGS[k].holdTo = 0; RINGS[k].pulse = -1; }
      WAVE.t = -1; WAVE.hit = false; WAVE.m.material.opacity = 0;
      Object.assign(OBJ, { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0, dais: 0, daisTo: 0, chand: 0, chandTo: 0, roof: 1, roofTo: 1 });
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
      mood('day'); MOOD.setRGB(1, 1, 1);
      SP.follow = null; SP.Ito = 0; S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; hideLabel(); syncOverlay();
    };
    const play = () => { if (S.mode === 'idle') { resetAll(); S.mode = 'play'; S.ts = S.tsTo = 1; try { audio.currentTime = 0; } catch {} audio.play().catch(() => { fake = { t: 0 }; }); setFrame('play', DIR.play); } setBtn(); };
    const stopAt = (end) => { S.mode = 'freeze'; S.endFreeze = end; S.tsTo = 0; S.readPos = tNow(); audio.pause(); if (fake) fake.paused = true; OV.chunk = -1; OV.upto = null; };
    const freeze = () => { stopAt(true); OV.marks = S.si; TABLEAU[S.si](); snap(); syncOverlay(); setFrame('play', DIR['f' + S.si]); setBtn(); };          // 一句读完：讲
    const pause = () => { stopAt(false); snap(); syncOverlay(); setBtn(); };          // 读到一半按了空格：也能点词
    const resume = () => {
      if (S.mode !== 'freeze') return;
      clearTap(); OV.marks = -1; S.sayEnd = 0; showForm(false);
      if (S.endFreeze && S.si >= SENT.length - 1) { S.mode = 'idle'; play(); return; }
      if (S.endFreeze) { S.si++; setFrame('play', DIR.play); }
      for (const k of MAIN) RINGS[k].holdTo = 0;
      if (FZ) { for (const k of MAIN) ACT[k].dimTo = FZ.dims[k]; SP.follow = FZ.follow; }
      S.mode = 'play'; S.tsTo = 1; syncOverlay();
      if (fake) { fake.t = S.readPos; fake.paused = false; } else { try { audio.currentTime = S.readPos; } catch {} audio.play().catch(() => { fake = { t: S.readPos }; }); }
      setBtn();
    };
    const toggle = () => { if (!ready) return; if (S.mode === 'idle') play(); else if (S.mode === 'play') pause(); else resume(); };
    const onKey = (e) => { if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } };
    addEventListener('keydown', onKey);

    // ── 每一帧摆姿势
    const fiddlePose = (F, t, fp) => {          // 拉琴：琴架在左肩、下巴压着；左手握琴颈，右手运弓
      const H = F.H, vdir = new V3(0.5, 0.18, 0.85).normalize(), vup = new V3(-0.45, 0.88, -0.15);
      vup.addScaledVector(vdir, -vup.dot(vdir)).normalize(); const vx = new V3().crossVectors(vdir, vup).normalize();
      _m.makeBasis(vx, vdir, vup); F.violin.quaternion.setFromRotationMatrix(_m);
      const chin = new V3(0.035 * H, 0.3 * H, 0.05 * H); F.violin.position.copy(chin).addScaledVector(vdir, F.violin.userData.len * 0.5);
      F.neck.rotation.set(0.15, 0.35, -0.3); F.spine.rotation.set(0.04 + Math.sin(t * 2.2) * 0.03 * fp, 0, Math.sin(t * 2.2) * 0.04 * fp);
      reach(F, 1, chin.clone().addScaledVector(vdir, F.violin.userData.len + 0.05 * H), new V3(0.2, -1, 0.1));
      const bridge = chin.clone().addScaledVector(vdir, F.violin.userData.len * 0.25).addScaledVector(vup, 0.02 * H), bowDir = new V3().crossVectors(vup, vdir).normalize().negate();
      const frog = bridge.clone().addScaledVector(bowDir, 0.11 * H + Math.sin(t * 6.5) * 0.06 * H * fp);
      reach(F, 0, frog, new V3(-1, -0.4, -0.2));
      F.bow.position.copy(frog); F.bow.quaternion.setFromUnitVectors(new V3(0, 1, 0), bowDir.clone().negate());
    };
    const walkLegs = (P, ph, a) => { P.thigh[0].rotation.x = Math.sin(ph) * 0.45 * a; P.thigh[1].rotation.x = -Math.sin(ph) * 0.45 * a; P.shin[0].rotation.x = Math.max(0, -Math.sin(ph)) * 0.7 * a; P.shin[1].rotation.x = Math.max(0, Math.sin(ph)) * 0.7 * a; P.root.position.y = (P.baseY || 0) + Math.abs(Math.cos(ph)) * 0.006 * a; };          // 走路时一上一下（在自己站的高度上）
    const pose = (t, dt) => {
      const F = OBJ.fiddler, Cp = OBJ.couple, Mn = OBJ.man, Wm = OBJ.woman, Ch = OBJ.chopin;
      OBJ.fiddle = damp(OBJ.fiddle, OBJ.fiddleTo, 2, dt); OBJ.spin = damp(OBJ.spin, OBJ.spinTo, 1.4, dt); OBJ.lean = damp(OBJ.lean, OBJ.leanTo, 2, dt); OBJ.clap = damp(OBJ.clap, OBJ.clapTo, 2.5, dt); OBJ.pl = damp(OBJ.pl, OBJ.plTo, 2, dt); OBJ.glow = damp(OBJ.glow, OBJ.glowTo, 1.5, dt);
      // 拉琴的人：先走进来，到了位置转身、架起琴拉
      if (F.walk) { F.walk.t += dt / 1.4; const k = clamp01(F.walk.t), e = ease(k); F.root.position.lerpVectors(F.walk.from, F.home, e); const dir = F.home.clone().sub(F.walk.from); F.root.rotation.y = k < 1 ? Math.atan2(dir.x, dir.z) : F.root.rotation.y + (0.6 - F.root.rotation.y) * Math.min(1, dt * 4); walkLegs(F, t * 9, k < 1 ? 1 : 0); if (k >= 1 && !F.walk.done) { F.walk.done = true; OBJ.fiddleTo = S.si === 0 && S.bi < 8 ? 1 : OBJ.fiddleTo; } }
      fiddlePose(F, t, OBJ.fiddle);
      if (F.walk && F.walk.t < 1) { reach(F, 0, new V3(-0.09 * F.H, 0.06 * F.H, 0.03 * F.H + Math.sin(t * 9) * 0.04 * F.H), new V3(-1, 0, 0)); }
      else { F.root.position.y = Math.abs(Math.sin(t * 3.25)) * 0.003 * OBJ.fiddle; F.thigh[0].rotation.x = -Math.max(0, Math.sin(t * 3.25)) * 0.12 * OBJ.fiddle; F.shin[0].rotation.x = Math.max(0, Math.sin(t * 3.25)) * 0.2 * OBJ.fiddle; }
      // 一对跳舞的人：从右边转着进来；近的两只手在头顶握着，绕着转；裙子转得越快张得越开
      if (OBJ.cpIn >= 0 && OBJ.cpIn < 1) { OBJ.cpIn = Math.min(1, OBJ.cpIn + dt / 1.8); Cp.position.lerpVectors(new V3(0.46, 0, 0.1), OBJ.cpHome, ease(OBJ.cpIn)); }
      const sp = OBJ.spin; OBJ.ang += dt * 2.5 * sp; Cp.rotation.y = OBJ.ang;
      const ph = t * 6.4;
      for (const [P, o] of [[Mn, 0], [Wm, 0.5]]) {
        P.root.position.y = Math.abs(Math.sin(ph + o)) * 0.014 * sp;
        P.thigh[0].rotation.x = Math.sin(ph + o) * 0.4 * sp; P.thigh[1].rotation.x = -Math.sin(ph + o) * 0.4 * sp;
        P.shin[0].rotation.x = Math.max(0, -Math.sin(ph + o)) * 0.6 * sp; P.shin[1].rotation.x = Math.max(0, Math.sin(ph + o)) * 0.6 * sp;
        P.spine.rotation.set(-0.05 * sp, 0, Math.sin(ph * 0.5 + o) * 0.05 * sp); P.neck.rotation.set(-0.1 * sp, 0, 0);
      }
      Cp.updateMatrixWorld(true);
      const meet = Cp.localToWorld(new V3(0.01, 0.4 + Math.sin(ph) * 0.004, -0.045 * (1 + 0.2 * sp)));
      reach(Mn, 1, toLocal(Mn.spine, meet), new V3(0.8, -0.6, 0)); reach(Wm, 0, toLocal(Wm.spine, meet), new V3(-0.8, -0.6, 0));
      reach(Mn, 0, new V3(-0.075 * Mn.H, 0.03 * Mn.H, 0.0), new V3(-1, 0, -0.4));
      reach(Wm, 1, new V3(0.26 * Wm.H, 0.2 * Wm.H + Math.sin(ph * 0.5) * 0.02 * Wm.H, 0.05 * Wm.H), new V3(0.2, -1, -0.5));
      Wm.skirt.scale.set(1 + 0.22 * sp, 1 - 0.1 * sp, 1 + 0.22 * sp); Wm.skirt.rotation.y = -sp * 0.25;
      Wm.braid.rotation.x = 0.15 + 0.75 * sp; Mn.sash.rotation.x = 0.1 + 0.9 * sp;
      // 阳台上的人：从落地窗里走出来，扶着栏杆往跳舞的人那里看（乐手升起来以后抬头看）；最后直起身鼓掌
      const stageHead = OBJ.FG.localToWorld(new V3(0, 0.34, 0));
      for (const [i, P] of OBJ.nobles.entries()) {
        if (P.stepT < 1 && P.root.visible) { P.stepT = Math.min(1, P.stepT + dt / 0.8); const k = clamp01(P.stepT); P.root.position.z = 0.0 + (OBJ.man0.front - 0.07) * ease(k); walkLegs(P, t * 8, k > 0 && k < 1 ? 0.8 : 0); }
        const ln = OBJ.lean * (1 - OBJ.clap);
        P.spine.rotation.set(0.32 * ln, 0, 0);
        P.root.updateMatrixWorld(true);
        const eye = wpos(P.head), d = stageHead.clone().sub(eye), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
        const loc = toLocal(P.root, stageHead), yaw = Math.atan2(loc.x, loc.z);
        P.neck.rotation.set(THREE.MathUtils.clamp(-pitch - 0.32 * ln, -0.7, 0.9) * Math.min(1, OBJ.lean + OBJ.clap + 0.3), yaw * 0.6, 0);
        if (OBJ.clap > 0.02) { const c = Math.sin(t * 9 + i) * 0.5 + 0.5; for (const k of [0, 1]) reach(P, k, new V3((k ? 1 : -1) * (0.012 + c * 0.03) * P.H, 0.25 * P.H, 0.16 * P.H), new V3(k ? 1 : -1, -1, 0)); }
        else for (const k of [0, 1]) { const r = toLocal(P.spine, OBJ.man0.g.localToWorld(new V3(P.rail.x + (k ? 0.03 : -0.03), P.rail.y, P.rail.z))); reach(P, k, r.lerp(new V3((k ? 1 : -1) * 0.07 * P.H, 0.05 * P.H, 0.02 * P.H), 1 - ln * clamp01(P.stepT)), new V3(k ? 1 : -1, -1, -0.3)); }
      }
      // 肖邦：坐着弹，身子跟着乐句前后起伏
      const pl = OBJ.pl;
      Ch.spine.rotation.set(0.14 + Math.sin(t * 1.7) * 0.06 * pl, 0, Math.sin(t * 0.9) * 0.03 * pl); Ch.neck.rotation.set(0.25 + Math.sin(t * 1.7 + 0.7) * 0.08 * pl, 0, 0);
      OBJ.pg.updateMatrixWorld(true);
      for (const k of [0, 1]) { const kp = OBJ.keyLocal[k].clone(); kp.x += Math.sin(t * 2.1 + k * 2) * 0.02 * pl; kp.y += Math.max(0, Math.sin(t * 11 + k * 1.3)) * 0.006 * pl; reach(Ch, k, toLocal(Ch.spine, OBJ.pg.localToWorld(kp)), new V3(k ? 1 : -1, -0.6, -0.3)); }
    };

    return {
      group: root, card: false, place: 'spread', scale: 1.15,
      size: { w: 0.5, d: 0.34, h: 0.1 },
      view: { elev: 48, azim: 0, lookY: 0.15, margin: 1.0 },
      mount(u) {
        btn = document.createElement('button'); btn.className = 'btn'; btn.style.cssText = 'font-size:15px;padding:10px 16px;border-radius:12px;cursor:pointer'; btn.onclick = toggle; u.controls?.append(btn); setBtn();
        u.status?.('按空格（或上面的按钮）开始朗读第 5 段：书中间会跟着朗读一点点长出一座小剧场。每句读完会停下来：这时点书上的词，看读音和意思；点戏里的人，看书上说的是谁；也可以拖着转着看。');
      },
      pointer: {
        down(ray) { if (!ready || S.mode !== 'freeze') return false; const h = hitTest(ray); if (!h) { if (OV.tap || OV.sel) clearTap(); return false; } if (h.label) say(labelSpan); else if (h.piece != null) tapPiece(h.piece); else tapActor(h.actor); return true; },
        move(ray) {
          const c = document.getElementById('c'); if (!c) return false;
          const h = ready && S.mode === 'freeze' ? hitTest(ray) : null, on = !!h;
          if (on !== S.hover || on) { c.style.cursor = on ? 'pointer' : ''; if (on) c.dataset.tip = h.label ? '点一下：听原朗读' : h.piece != null ? '点一下：读音、意思' : '点一下：书上说的是谁'; else delete c.dataset.tip; S.hover = on; }
          return false;
        },
      },
      dispose() { dead = true; removeEventListener('keydown', onKey); audio.pause(); audio.src = ''; spot.dispose?.(); candle.dispose?.(); const c = document.getElementById('c'); if (c && S.hover) { c.style.cursor = ''; delete c.dataset.tip; } },
      update(dtReal) {
        if (dead) return;
        if (!ready) { const b = bk(), A = globalThis.__lb?.live?.active; if (!b || !A?.to || A.inst?.group !== root) return; S1 = A.s; ORIGIN.copy(A.to); Wd.scale.setScalar(1 / S1); build(); ready = true; setFrame('all', DIR.open); prewarm?.(); }          // 按活页最后摆好的位置和缩放算（打开时它正从书上的那一处飞过来、放大，不能用当时的世界坐标）
        S.ts = damp(S.ts, S.tsTo, S.tsTo < S.ts ? 2.4 : 4, dtReal); const dt = dtReal * S.ts; S.t += dt; const t = S.t;
        // 读到哪
        if (S.mode === 'play') {
          if (fake && !fake.paused) fake.t += dtReal;
          const tt = tNow(), ws = WORDS.words; let wi = -1; for (let i = 0; i < ws.length; i++) if (tt >= ws[i].s - 0.02) wi = i;
          S.wi = wi; OV.readT = Math.max(OV.readT, tt);
          let cur = null; for (const p of ORDER) if (startOf(p) <= tt + 0.02) cur = p;
          if (cur != null) { OV.upto = cur; OV.chunk = CHUNKS.findIndex((C) => C.includes(cur)); }
          for (const k in REFS) REFS[k].spans.forEach((sp, j) => { const id = k + j; if (!S.pulsed.has(id) && startOf(sp[0]) <= tt + 0.02) { S.pulsed.add(id); pulseRing(k); } });          // 说到谁，谁脚下的光圈亮一下
          while (S.bi < BEATS.length && wi >= BEATS[S.bi].at) { BEATS[S.bi].run(); S.bi++; }
          const [, endW] = SENT[S.si]; if (wi >= endW && tt >= ws[endW].e + 0.15) freeze();
        } else if (S.sayEnd && !fake && audio.currentTime >= S.sayEnd) { audio.pause(); S.sayEnd = 0; }
        syncOverlay();
        // 地面铺开、换成地板；影子
        G.grow = damp(G.grow, G.growTo, 1.6, dt); G.floor = damp(G.floor, G.floorTo, 1.1, dt); GU.uGrow.value = G.grow; GU.uFloor.value = G.floor;
        TH.position.y = FLOAT + Math.sin(t * 0.9) * 0.0025;
        if (blob) blob.material.opacity = damp(blob.material.opacity, (blob.userData.to || 0) * clamp01(G.grow / R), 2, dt);
        // 布景片：从地里长出来、沉回去
        for (const P of PIECES) { if (P.delay > 0) { P.delay -= dt; continue; } P.t = damp(P.t, P.to, P.to > P.t ? 2.2 : 2.6, dt); const s = P.s || 1, k = P.to > 0.5 ? back(clamp01(P.t)) : P.t; P.g.scale.set(s, Math.max(0.001, k * s), s); if (P.to === 0 && P.t < 0.01) P.g.visible = false; }
        OBJ.roof = damp(OBJ.roof ?? 1, OBJ.roofTo ?? 1, 2, dt); OBJ.man0.roof.scale.y = Math.max(0.001, OBJ.roof); OBJ.man0.roof.visible = OBJ.roof > 0.01;
        OBJ.chand = damp(OBJ.chand, OBJ.chandTo, 1.4, dt); OBJ.chand0.visible = OBJ.chand > 0.01; OBJ.chand0.position.y = 0.95 - OBJ.chand * 0.36;
        OBJ.dais = damp(OBJ.dais, OBJ.daisTo, 1.2, dt); OBJ.dcol.scale.y = Math.max(0.001, OBJ.dais); OBJ.dcol.position.y = OBJ.dais / 2; OBJ.drim.position.y = OBJ.dais + 0.002; OBJ.FG.position.y = OBJ.dais;
        Wd.updateMatrixWorld(true);
        pose(t, dt);
        // 天色：整座小剧场的颜色一起带过去；主角本色，配角退暗；被看低的灰下去
        MOOD.lerp(MOOD_TO, Math.min(1, dt * 1.6));
        for (const m of ENV) m.color.copy(m.userData.base).multiply(MOOD);
        for (const k in ACT) { const A = ACT[k]; A.dim = damp(A.dim, A.dimTo, 2.5, dtReal); A.grey = damp(A.grey, A.greyTo, 1.4, dt); for (const m of A.mats) { m.color.copy(m.userData.base); if (A.grey > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.grey * 0.85).lerp(GREY, A.grey * 0.15); } if (A.dim > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.dim * 0.55).multiplyScalar(1 - A.dim * 0.3); } m.color.multiply(MOOD); } }
        for (const m of ACT.folk.mats) m.emissive.setRGB(1, 0.78, 0.42).multiplyScalar(OBJ.glow * 0.08);
        const night = moodKey === 'dusk' ? 1 : moodKey === 'day' ? 0 : 0.6; for (const m of OBJ.wins) m.emissiveIntensity = damp(m.emissiveIntensity, night * 0.9, 1.5, dt);
        const cand = OBJ.chand; for (const f of OBJ.flames) f.material.opacity = cand; OBJ.chand0.updateMatrixWorld(true); candle.position.copy(Wd.worldToLocal(OBJ.chand0.localToWorld(new V3(0, 0.02, 0)))); candle.intensity = cand * 0.9 * (0.95 + Math.sin(t * 13) * 0.05);
        // 光圈
        for (const k in RINGS) { const Rg = RINGS[k]; Rg.hold = damp(Rg.hold, Rg.holdTo, 3, dtReal); let p = 0; if (Rg.pulse >= 0) { Rg.pulse += dtReal / 1.4; p = Rg.pulse < 1 ? Math.sin(Rg.pulse * Math.PI) : 0; if (Rg.pulse >= 1) Rg.pulse = -1; } Rg.m.material.opacity = Math.max(Rg.hold * 0.8, p * 0.9); Rg.m.scale.setScalar(Rg.r * 2 * (1 + p * 0.08)); }
        // caused：钢琴推出去的一圈波，碰到乐手就把他们托起来
        if (WAVE.t >= 0) { WAVE.t = Math.min(1, WAVE.t + dt / 1.1); const r = 0.1 + WAVE.t * 0.9; WAVE.m.scale.setScalar(r * 2); WAVE.m.material.opacity = (1 - WAVE.t) * 0.85; if (!WAVE.hit && r >= Math.hypot(OBJ.piano.g.position.x - OBJ.FG.position.x, OBJ.piano.g.position.z - OBJ.FG.position.z) - 0.05) { WAVE.hit = true; lift(); } if (WAVE.t >= 1) { WAVE.t = -1; WAVE.m.material.opacity = 0; } }
        // 追光
        const tgt = SP.follow === 'folk' ? Wd.worldToLocal(OBJ.FG.localToWorld(new V3(0, 0.2, 0))) : SP.follow === 'bal' ? Wd.worldToLocal(OBJ.man0.g.localToWorld(new V3(0, OBJ.man0.BY + 0.2, 0.1))) : SP.follow === 'chopin' ? Wd.worldToLocal(OBJ.piano.g.localToWorld(new V3(0, 0.18, 0))) : SP.follow === 'both' ? Wd.worldToLocal(OBJ.piano.g.localToWorld(new V3(0, 0.15, 0))).lerp(Wd.worldToLocal(OBJ.FG.localToWorld(new V3(0, 0.15, 0))), 0.5) : null;
        if (tgt) { if (SP.at.lengthSq() === 0) SP.at.copy(tgt); SP.at.lerp(tgt, Math.min(1, dtReal * 2.4)); }
        SP.I = damp(SP.I, SP.Ito, 2.2, dtReal); SP.ang = damp(SP.ang, SP.angTo, 2.2, dtReal);
        spot.target.position.copy(SP.at); spot.position.copy(SP.at).add(SP.off); spot.intensity = SP.I; spot.angle = SP.ang;
        // 小样：世界里的字长出来 / 视线的光
        for (const w of W3) { if (w.delay > 0) { w.delay -= dtReal; continue; } w.t = damp(w.t, w.to, w.to > w.t ? 5 : 6, dtReal); w.g.scale.set(1, Math.max(0.001, w.to > 0.5 ? back(clamp01(w.t)) : w.t), 1); if (w.to === 0 && w.t < 0.01) w.g.visible = false; }
        if (gaze) { gaze.userData.a = damp(gaze.userData.a, gaze.userData.to, 3, dtReal); gaze.material.opacity = gaze.userData.a; gaze.visible = gaze.userData.a > 0.005; }
        // 小纸条
        if (label) { label.userData.a = damp(label.userData.a, label.userData.aTo, 6, dtReal); label.material.opacity = label.userData.a; label.visible = label.userData.a > 0.01; if (label.visible) label.position.copy(labelAnchor(labelFor)); }
      },
      debug: {
        get S() { return S; },
        get at() { return { mode: S.mode, si: S.si, wi: S.wi }; },
        play, freeze, resume, pause,
        tap: (p) => tapPiece(p), tapActor: (k) => tapActor(k), clearTap,
        qa: [
          { name: '书上', run: () => {}, wait: 2 },
          { name: '读第 5 段第一句', run: () => play(), wait: 10 },
          { name: '停下来点 looked', run: () => tapPiece(11), wait: 1.5 },
          { name: '点阳台上的人', run: () => tapActor('bal'), wait: 1.5 },
          { name: '接着读', run: () => resume(), wait: 6 },
          { name: '接着读最后一句', run: () => resume(), wait: 8 },
        ],
      },
    };
  },
};
