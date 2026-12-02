// 英语 九年级上册 Unit 7 · Section B 阅读《Chopin: A Great Inspiration》第 5 段 · 书中间的一出戏（试做）。
// 不切换场景：就在打开的这本课本上（第 66–67 页）。书中间浮起几小块景：人和景是真的 3D，离开纸面浮着一点，
// 只占书中间一小块、不铺满纸面，第 5 段的字露在外面。像导演排一出戏：一次只有一个主角在光里，别的退到暗处；
// 读到哪，台上演到哪；每句读完定格（动作停在半截，主角亮着，书上这一句亮着）。
//   Polish folk music → 一块小舞台从书里浮起来，一束光：拉琴的人，一对跳舞的人
//   that some people looked down on → 右后方浮起一座阳台，三个人扶着栏杆往下看（光移到他们身上）
//   it was seen as too simple and common → 台上的光收窄，跳舞的人灰下去、停住
//   But it became … Chopin’s music → 左后方浮起钢琴和肖邦；拉琴人的曲子化成一道金线流进钢琴，光到肖邦身上
//   His use of … caused people to see it as a valuable art form → 一道光沿金线从钢琴回到舞台，舞台升起来、高过阳台，
//     跳舞的人重新有了颜色；阳台上的人直起身、抬头看、鼓掌
import * as THREE from 'three';

const AUD = '/audio/yingyu-9s/u7a/local/holo/';
const WORDS = {"page": 74, "words": [{"w": "Polish", "b": [188, 1402, 276, 1448], "s": 0.0, "e": 0.96}, {"w": "folk", "b": [288, 1402, 345, 1448], "s": 0.96, "e": 1.24}, {"w": "music", "b": [357, 1402, 441, 1448], "s": 1.24, "e": 1.64}, {"w": "was", "b": [453, 1402, 508, 1448], "s": 1.64, "e": 2.02}, {"w": "a", "b": [520, 1402, 536, 1448], "s": 2.02, "e": 2.12}, {"w": "kind", "b": [548, 1402, 610, 1448], "s": 2.12, "e": 2.32}, {"w": "of", "b": [622, 1402, 652, 1448], "s": 2.32, "e": 2.46}, {"w": "music", "b": [664, 1402, 748, 1448], "s": 2.46, "e": 2.74}, {"w": "that", "b": [760, 1402, 813, 1448], "s": 2.74, "e": 3.06}, {"w": "some", "b": [825, 1402, 899, 1448], "s": 3.06, "e": 3.38}, {"w": "people", "b": [911, 1402, 1005, 1448], "s": 3.38, "e": 3.72}, {"w": "looked", "b": [1017, 1402, 1113, 1448], "s": 3.72, "e": 4.0}, {"w": "down", "b": [1125, 1402, 1203, 1448], "s": 4.0, "e": 4.22}, {"w": "on", "b": [1215, 1402, 1250, 1448], "s": 4.22, "e": 4.46}, {"w": "at", "b": [188, 1446, 214, 1492], "s": 4.46, "e": 4.58}, {"w": "the", "b": [227, 1446, 272, 1492], "s": 4.58, "e": 4.66}, {"w": "time—it", "b": [285, 1446, 406, 1492], "s": 4.66, "e": 5.82}, {"w": "was", "b": [419, 1446, 475, 1492], "s": 5.82, "e": 5.96}, {"w": "seen", "b": [489, 1446, 553, 1492], "s": 5.96, "e": 6.26}, {"w": "as", "b": [566, 1446, 596, 1492], "s": 6.26, "e": 6.52}, {"w": "too", "b": [610, 1446, 656, 1492], "s": 6.52, "e": 6.8}, {"w": "simple", "b": [669, 1446, 766, 1492], "s": 6.8, "e": 7.36}, {"w": "and", "b": [780, 1446, 831, 1492], "s": 7.36, "e": 7.68}, {"w": "common.", "b": [845, 1446, 980, 1492], "s": 7.68, "e": 8.04}, {"w": "But", "b": [994, 1446, 1046, 1492], "s": 8.3, "e": 8.86}, {"w": "it", "b": [1059, 1446, 1079, 1492], "s": 8.86, "e": 8.96}, {"w": "became", "b": [1093, 1446, 1203, 1492], "s": 8.96, "e": 9.26}, {"w": "an", "b": [1216, 1446, 1250, 1492], "s": 9.26, "e": 9.48}, {"w": "important", "b": [188, 1491, 327, 1537], "s": 9.48, "e": 9.94}, {"w": "characteristic", "b": [339, 1491, 530, 1537], "s": 9.94, "e": 10.84}, {"w": "of", "b": [542, 1491, 571, 1537], "s": 10.84, "e": 11.42}, {"w": "Chopin’s", "b": [584, 1491, 712, 1537], "s": 11.42, "e": 11.98}, {"w": "music.", "b": [725, 1491, 819, 1537], "s": 11.98, "e": 12.42}, {"w": "His", "b": [831, 1491, 880, 1537], "s": 12.78, "e": 13.3}, {"w": "use", "b": [892, 1491, 940, 1537], "s": 13.3, "e": 13.54}, {"w": "of", "b": [952, 1491, 981, 1537], "s": 13.54, "e": 13.72}, {"w": "Polish", "b": [994, 1491, 1083, 1537], "s": 13.72, "e": 14.1}, {"w": "folk", "b": [1095, 1491, 1152, 1537], "s": 14.1, "e": 14.44}, {"w": "music", "b": [1165, 1491, 1249, 1537], "s": 14.44, "e": 14.86}, {"w": "caused", "b": [188, 1535, 283, 1581], "s": 14.86, "e": 15.4}, {"w": "people", "b": [291, 1535, 384, 1581], "s": 15.4, "e": 15.76}, {"w": "to", "b": [393, 1535, 420, 1581], "s": 15.76, "e": 15.94}, {"w": "see", "b": [428, 1535, 473, 1581], "s": 15.94, "e": 16.16}, {"w": "it", "b": [481, 1535, 501, 1581], "s": 16.16, "e": 16.34}, {"w": "as", "b": [509, 1535, 538, 1581], "s": 16.34, "e": 16.64}, {"w": "a", "b": [547, 1535, 563, 1581], "s": 16.64, "e": 16.74}, {"w": "valuable", "b": [571, 1535, 689, 1581], "s": 16.74, "e": 17.2}, {"w": "art", "b": [698, 1535, 734, 1581], "s": 17.2, "e": 17.52}, {"w": "form.", "b": [743, 1535, 819, 1581], "s": 17.52, "e": 17.82}]};          // 第 5 段：每个词在书页图上的框（1450×2048 像素）和朗读里的起止时间
const LEFT = 74;          // 第 66 页（PDF 页序号）
const SENT = [[0, 23], [24, 32], [33, 48]];
const V3 = THREE.Vector3;
const FLOAT = 0.075;          // 景离开纸面浮起来的高度（书高 2）
const RAISE = 0.5;          // 最后舞台再升起来这么高（高过阳台）
const DIR = { open: [0, 0.74, 0.67], play: [0, 0.66, 0.75], f0: [0.16, 0.62, 0.77], f1: [-0.16, 0.62, 0.77], f2: [0, 0.5, 0.87] };

export default {
  id: 'u7stage',
  fig: 'Section B 1b',
  title: 'Chopin: A Great Inspiration（书中间的一出戏）',
  flow: 'explore',
  ask: 'What is the power of music?',
  need: '读到哪，台上演到哪；读完一句，定格。',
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

    // ── 浮起来的景：从纸里长出来，浮到离纸面一点点的高度，轻轻地浮着
    const ISL = [];
    const blobTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(48,36,24,0.42)'); g.addColorStop(0.45, 'rgba(48,36,24,0.2)'); g.addColorStop(1, 'rgba(48,36,24,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const island = (x, z, y, r) => { const g = new THREE.Group(); g.position.set(x, 0.002, z); g.visible = false; g.scale.setScalar(0.001); Wd.add(g); const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(x, 0.004, z); blob.raycast = () => {}; blob.userData.noFrame = true; Wd.add(blob); const I = { g, x, z, y, r, blob, t: -1, dur: 1.3, lift: 0, liftTo: 0, ph: ISL.length * 1.7 }; ISL.push(I); return I; };          // 浮着的一组：底下不铺地面，纸上一团软影子
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x2a2520, transparent: true, opacity: 0, depthWrite: false });
    const ripples = [];
    const ripple = (x, z, r = 0.3) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 72), ringMat.clone()); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); m.userData = { t0: now(), r, noFrame: true }; m.raycast = () => {}; Wd.add(m); ripples.push(m); };
    const grow = (I) => { I.t = 0; I.g.visible = true; ripple(I.x, I.z, I.r || 0.3); };
    const pop = (P, delay = 0) => { P.pop.t = 0; P.pop.delay = delay; P.root.visible = true; };

    // ── 从书上那几个字拉到台上那样东西的一根细线（画出来，留一会儿，退掉）
    const THREADS = [];
    const thread = (from, to) => { const mid = from.clone().lerp(to, 0.5); mid.y = Math.max(from.y, to.y) + 0.22; const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 60, 0.0032, 6, false); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xd99a2b, transparent: true, opacity: 0.95, depthWrite: false })); m.raycast = () => {}; m.userData.noFrame = true; geo.setDrawRange(0, 0); Wd.add(m); THREADS.push({ m, t0: now(), n: geo.index ? geo.index.count : geo.attributes.position.count }); };
    const wordsAt = (i0, i1) => { const ws = WORDS.words.slice(i0, i1 + 1); const x0 = Math.min(...ws.map((w) => w.b[0])), x1 = Math.max(...ws.map((w) => w.b[2])), y0 = Math.min(...ws.map((w) => w.b[1])), y1 = Math.max(...ws.map((w) => w.b[3])); return pageAt(LEFT, (x0 + x1) / 2, (y0 + y1) / 2, 0.004); };

    // ── 灯：一束追光，跟着这一刻的主角走；别的退到暗处
    const spot = new THREE.SpotLight(0xffc27a, 0, 0, 0.3, 0.85, 0);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.006; spot.shadow.camera.near = 0.5; spot.shadow.camera.far = 4.5;
    Wd.add(spot, spot.target);
    const SP = { at: new V3(), follow: null, I: 0, Ito: 0, ang: 0.3, angTo: 0.3, off: new V3(0.35, 1.75, 0.8) };
    const SHADE = new THREE.Color(0xe9e1d2), TMP = new THREE.Color();          // 不是主角的退到纸色里（书页是亮的，退到暗处反而更扎眼）
    const ACT = {};
    const focus = (name, { ang = 0.3, I = 1 } = {}) => { SP.follow = name; SP.angTo = ang; SP.Ito = 0.95 * I; for (const k in ACT) ACT[k].dimTo = k === name ? 0 : 0.75; };

    // ── 搭景
    const OBJ = { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0, ang: 0 };
    const frames = {};
    const frameBox = (key, cx, cy, cz, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false })); m.position.set(cx, cy, cz); m.raycast = () => {}; m.userData.noFrame = true; Wd.add(m); frames[key] = m; };
    const setFrame = (key, dir) => { for (const k in frames) frames[k].userData.noFrame = k !== key; aim?.(dir); };
    const build = () => {
      frameBox('all', 0, 0.29, -0.02, 2.86, 0.55, 2.02);          // 取景用（看不见）：整个对开页
      frameBox('play', -0.22, 0.52, -0.06, 2.12, 1.0, 1.26);          // 读的时候：第 5 段和书中间的景
      // 民间乐手：书中间（稍靠书脊右边、往后一点，不压第 5 段），离开纸面浮着一点；底下不铺地面，只有影子
      const st = (OBJ.stage = island(0.05, -0.04, 0.05, 0.21));
      const fid = (OBJ.fiddler = figure('folkMan', 0.41, { feather: true, hair: 0x2e2016 }));
      fid.root.position.set(-0.17, 0, -0.08); fid.root.rotation.y = 0.6; st.g.add(fid.root);
      fid.violin = violin(0.41, fid.mats); fid.spine.add(fid.violin);
      fid.bow = bowStick(0.41, fid.mats); fid.spine.add(fid.bow);
      const cp = (OBJ.couple = joint(st.g, 0.03, 0, 0.03));
      const man = (OBJ.man = figure('folkMan', 0.42, { hair: 0x241912 })); man.root.position.set(-0.08, 0, 0); man.root.rotation.y = Math.PI / 2; cp.add(man.root);
      const wom = (OBJ.woman = figure('folkWoman', 0.39, { hair: 0x4a2c18 })); wom.root.position.set(0.08, 0, 0); wom.root.rotation.y = -Math.PI / 2; cp.add(wom.root);
      ACT.folk = { mats: [...fid.mats, ...man.mats, ...wom.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      // 阳台：右后方，高高浮着，正面朝着跳舞的人；三个人扶着栏杆往下看
      const bal = (OBJ.bal = island(0.54, -0.42, 0.32, 0.22)); bal.g.rotation.y = -0.95; bal.under = 0.1;
      const stone = M(0xebe0cb, 0.78), stoneD = M(0xd9cbb3, 0.8);
      const BW = 0.4, BD = 0.165;
      mesh(new THREE.BoxGeometry(BW, 0.022, BD), stoneD, bal.g);          // 阳台的石板
      mesh(new THREE.BoxGeometry(BW + 0.022, 0.008, BD + 0.016), stone, bal.g, 0, 0.015, 0.004);
      const belly = mesh(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), stone, bal.g, 0, -0.011, 0); belly.scale.set(BW * 0.47, 0.065, BD * 0.47);          // 底下一道圆鼓鼓的托
      const pend = mesh(new THREE.ConeGeometry(0.012, 0.03, 12), stoneD, bal.g, 0, -0.085, 0); pend.rotation.x = Math.PI;
      const balG = lathe([[0, 0], [0.34, 0], [0.34, 0.07], [0.22, 0.11], [0.2, 0.2], [0.38, 0.44], [0.2, 0.7], [0.16, 0.78], [0.27, 0.84], [0.27, 0.92], [0.32, 0.94], [0.32, 1], [0, 1]].map(([r, y]) => [r * 0.024, y * 0.155]), 10);
      const FY = 0.019, RZ = BD / 2 - 0.012, RX = BW / 2 - 0.014;
      for (let i = 0; i < 10; i++) mesh(balG, stone, bal.g, -RX + (i * 2 * RX) / 9, FY, RZ);
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) mesh(balG, stone, bal.g, s * RX, FY, RZ - (i * (BD - 0.03)) / 3);
      mesh(new THREE.BoxGeometry(2 * RX + 0.024, 0.013, 0.024), stoneD, bal.g, 0, FY + 0.161, RZ);          // 扶手
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.024, 0.013, BD - 0.006), stoneD, bal.g, s * RX, FY + 0.161, 0);
      const nb = (OBJ.nobles = [figure('nobleWoman', 0.36, { gown: 0x2c4170, hair: 0x5a3b22 }), figure('nobleMan', 0.38, { coat: 0x1b2238, hair: 0x9a948c }), figure('nobleWoman', 0.36, { gown: 0x3a2f55, hair: 0x7a5a32 })]);
      nb.forEach((P, i) => { P.root.position.set(-0.12 + i * 0.12, FY, RZ - 0.066); bal.g.add(P.root); P.rail = new V3(P.root.position.x, FY + 0.168, RZ); });
      OBJ.railY = FY + 0.168;
      ACT.bal = { mats: [stone, stoneD, ...nb.flatMap((P) => P.mats)], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      // 钢琴和肖邦：左后方，也浮着一点
      const pi = (OBJ.piano = island(-0.46, -0.3, 0.05, 0.19));
      const pg = joint(pi.g, 0.02, 0, 0.02); pg.rotation.y = -1.77;
      const blk = M(0x121215, 0.28), keys = M(0xffffff, 0.5, { map: keysTex }), brass = M(0xc9a24a, 0.35, { metalness: 0.7 });
      const CH = 0.37, Wp = 0.6 * CH, Lp = 0.8 * CH, LEG = 0.32 * CH, CASE = 0.13 * CH;          // 钢琴按肖邦的身高定大小
      const cg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: CASE, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 20 }); cg.rotateX(-Math.PI / 2); cg.translate(-Wp / 2, LEG, 0);
      mesh(cg, blk, pg);
      const lid = joint(pg, -Wp / 2, LEG + CASE + 0.004, 0); lid.rotation.z = 0.62;
      const lg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: 0.004, bevelEnabled: false, curveSegments: 20 }); lg.rotateX(-Math.PI / 2); mesh(lg, blk, lid);
      const prop = mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.13, 5), brass, pg, Wp * 0.3, LEG + CASE + 0.05, -Lp * 0.45); prop.rotation.z = 0.2;
      for (const [x, z] of [[-Wp * 0.4, -0.04], [Wp * 0.4, -0.04], [-Wp * 0.18, -Lp * 0.86]]) { mesh(new THREE.CylinderGeometry(0.009, 0.007, LEG, 10), blk, pg, x, LEG / 2 + 0.006, z); mesh(new THREE.SphereGeometry(0.007, 8, 6), brass, pg, x, 0.006, z); }
      mesh(new THREE.BoxGeometry(Wp * 0.92, 0.012, 0.05), keys, pg, 0, LEG + 0.022, 0.027);          // 琴键
      mesh(new THREE.BoxGeometry(Wp + 0.006, 0.03, 0.012), blk, pg, 0, LEG + 0.012, 0.055);
      const stand = mesh(new THREE.BoxGeometry(Wp * 0.5, 0.06, 0.004), blk, pg, 0, LEG + CASE + 0.03, -0.035); stand.rotation.x = -0.3;
      const SEAT = 0.25 * CH, BZ = 0.36 * CH;
      const bench = joint(pg, 0, 0, BZ); mesh(new THREE.BoxGeometry(0.12, 0.016, 0.06), blk, bench, 0, SEAT - 0.008, 0); for (const [x, z] of [[-0.05, -0.022], [0.05, -0.022], [-0.05, 0.022], [0.05, 0.022]]) mesh(new THREE.CylinderGeometry(0.005, 0.004, SEAT - 0.016, 6), blk, bench, x, (SEAT - 0.016) / 2, z);
      const ch = (OBJ.chopin = figure('chopin', CH, { hair: 0x6a4428 }));
      ch.root.position.set(0, SEAT + 0.012 - 0.5 * CH, BZ); ch.root.rotation.y = Math.PI; pg.add(ch.root);
      ch.thigh.forEach((t) => { t.rotation.x = -1.5; }); ch.shin.forEach((s) => { s.rotation.x = 1.45; });
      OBJ.keyLocal = [new V3(-0.05, LEG + 0.03, 0.03), new V3(0.05, LEG + 0.03, 0.03)]; OBJ.pg = pg; OBJ.lidTop = new V3(0, LEG + CASE + 0.12, -Lp * 0.45);
      ACT.chopin = { mats: [blk, keys, brass, ...ch.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      // 曲子：一道金线（第二句画出来），线上的光点
      OBJ.melMat = new THREE.MeshBasicMaterial({ color: 0xf3c35a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const glowTex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,228,1)'); g.addColorStop(0.35, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
      OBJ.glints = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); s.scale.setScalar(0.03); s.position.set(0, 0.3, 0); s.raycast = () => {}; Wd.add(s); return s; });
      // 书上正在读的词：荧光笔；定格时这一句亮着
      OBJ.hiMat = new THREE.MeshBasicMaterial({ color: 0xffd400, transparent: true, opacity: 0, depthWrite: false });
      OBJ.hi = new THREE.Mesh(new THREE.BufferGeometry(), OBJ.hiMat); OBJ.hi.raycast = () => {}; OBJ.hi.userData.noFrame = true; Wd.add(OBJ.hi);
      OBJ.sentMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, depthWrite: false });
      OBJ.sent = new THREE.Mesh(new THREE.BufferGeometry(), OBJ.sentMat); OBJ.sent.raycast = () => {}; OBJ.sent.userData.noFrame = true; Wd.add(OBJ.sent);
      OBJ.all = [fid, man, wom, ...nb, ch];
    };
    const quadGeo = (boxes, pad = 4) => { const pos = []; for (const b of boxes) { const a = pageAt(LEFT, b[0] - pad, b[1] - pad, 0.0025), c = pageAt(LEFT, b[2] + pad, b[1] - pad, 0.0025), d = pageAt(LEFT, b[2] + pad, b[3] + pad, 0.0025), e = pageAt(LEFT, b[0] - pad, b[3] + pad, 0.0025); pos.push(...a.toArray(), ...c.toArray(), ...d.toArray(), ...a.toArray(), ...d.toArray(), ...e.toArray()); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g; };

    // 曲子的金线：从拉琴人的琴到钢琴张开的琴盖上方
    const MEL = { m: null, t: -1, dir: 1, pulse: -1, fade: 0, curve: null, n: 0 };
    const melody = () => {
      Wd.updateMatrixWorld(true);
      const a = Wd.worldToLocal(wpos(OBJ.fiddler.violin, 0, 0.08 * 0.36, 0.01)), b = Wd.worldToLocal(OBJ.pg.localToWorld(OBJ.lidTop.clone()));
      const mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + 0.2;
      MEL.curve = new THREE.CatmullRomCurve3([a, a.clone().lerp(mid, 0.5).add(new V3(0, 0.07, 0)), mid, b.clone().lerp(mid, 0.45).add(new V3(0, 0.05, 0)), b]);
      const geo = new THREE.TubeGeometry(MEL.curve, 90, 0.0028, 6, false); geo.setDrawRange(0, 0);
      if (MEL.m) { Wd.remove(MEL.m); MEL.m.geometry.dispose(); }
      MEL.m = new THREE.Mesh(geo, OBJ.melMat); MEL.m.raycast = () => {}; MEL.m.userData.noFrame = true; Wd.add(MEL.m);
      MEL.n = geo.index ? geo.index.count : geo.attributes.position.count; MEL.t = 0; MEL.dir = 1; MEL.pulse = -1; MEL.fade = 0;
    };

    // ── 读到哪个词，台上演什么
    const top = (I, dy) => new V3(I.x, I.y + dy, I.z);
    const BEATS = [
      { at: 0, run: () => { grow(OBJ.stage); thread(wordsAt(0, 2), top(OBJ.stage, 0.43)); focus('folk', { ang: 0.18 }); pop(OBJ.fiddler, 0.55); OBJ.fiddleTo = 1; } },
      { at: 3, run: () => { pop(OBJ.man, 0); pop(OBJ.woman, 0.1); OBJ.spinTo = 1; } },
      { at: 9, run: () => { grow(OBJ.bal); thread(wordsAt(9, 10), top(OBJ.bal, 0.4)); OBJ.nobles.forEach((P, i) => pop(P, 0.6 + i * 0.14)); OBJ.leanTo = 0.4; } },
      { at: 11, run: () => { OBJ.leanTo = 1; focus('bal', { ang: 0.15 }); } },
      { at: 18, run: () => { focus('folk', { ang: 0.1, I: 0.5 }); ACT.folk.greyTo = 1; OBJ.spinTo = 0; OBJ.fiddleTo = 0; } },
      { at: 24, run: () => { grow(OBJ.piano); pop(OBJ.chopin, 0.6); } },
      { at: 26, run: () => { OBJ.fiddleTo = 0.55; melody(); } },
      { at: 31, run: () => { thread(wordsAt(31, 32), top(OBJ.piano, 0.33)); focus('chopin', { ang: 0.14 }); OBJ.plTo = 1; } },
      { at: 33, run: () => { OBJ.plTo = 1.6; MEL.dir = -1; } },
      { at: 39, run: () => { MEL.pulse = 0; } },
      { at: 40, run: () => { OBJ.stage.liftTo = RAISE; ACT.folk.greyTo = 0; OBJ.spinTo = 1.3; OBJ.fiddleTo = 1; focus('folk', { ang: 0.21, I: 1.2 }); } },
      { at: 42, run: () => { OBJ.leanTo = 0; OBJ.clapTo = 1; } },
      { at: 46, run: () => { OBJ.glowTo = 1; } },
    ];

    // ── 状态
    const S = { mode: 'idle', si: 0, wi: -1, bi: 0, ts: 1, tsTo: 1, t: 0 };
    const audio = new Audio(); audio.preload = 'auto'; audio.src = AUD + 'p5.m4a';
    let fake = null;
    const tNow = () => (fake ? fake.t : audio.currentTime);
    let btn = null;
    const setBtn = () => { if (!btn) return; btn.textContent = S.mode === 'idle' ? '▶ 朗读第 5 段（空格）' : S.mode === 'play' ? '❚❚ 定格（空格）' : S.si < SENT.length - 1 ? '▶ 接着读（空格）' : '↺ 从头再读'; };
    const resetAll = () => {
      for (const I of ISL) { I.t = -1; I.g.visible = false; I.g.scale.setScalar(0.001); I.g.position.y = 0.002; I.lift = I.liftTo = 0; }
      for (const P of OBJ.all) { P.pop.t = -1; P.root.visible = false; P.root.scale.setScalar(0.001); }
      for (const k in ACT) { ACT[k].dim = ACT[k].dimTo = 0; ACT[k].grey = ACT[k].greyTo = 0; }
      for (const th of THREADS) { Wd.remove(th.m); th.m.geometry.dispose(); } THREADS.length = 0;
      if (MEL.m) { Wd.remove(MEL.m); MEL.m.geometry.dispose(); MEL.m = null; } MEL.t = -1; MEL.pulse = -1; OBJ.melMat.opacity = 0; OBJ.glints.forEach((g) => { g.material.opacity = 0; });
      Object.assign(OBJ, { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0 });
      SP.follow = null; SP.Ito = 0; S.bi = 0; S.wi = -1; S.si = 0;
    };
    const play = () => { if (S.mode === 'idle') { resetAll(); S.mode = 'play'; S.ts = S.tsTo = 1; try { audio.currentTime = 0; } catch {} audio.play().catch(() => { fake = { t: 0 }; }); setFrame('play', DIR.play); } setBtn(); };
    const freeze = () => { S.mode = 'freeze'; S.tsTo = 0; audio.pause(); if (fake) fake.paused = true; const [a, b] = SENT[S.si]; OBJ.sent.geometry.dispose(); OBJ.sent.geometry = quadGeo(WORDS.words.slice(a, b + 1).map((w) => w.b), 5); setFrame('play', DIR['f' + S.si]); setBtn(); };
    const resume = () => { if (S.mode !== 'freeze') return; if (S.si >= SENT.length - 1) { S.mode = 'idle'; play(); return; } S.mode = 'play'; S.tsTo = 1; S.si++; setFrame('play', DIR.play); if (fake) fake.paused = false; else audio.play().catch(() => { fake = { t: audio.currentTime }; }); setBtn(); };
    const toggle = () => { if (!ready) return; if (S.mode === 'idle') play(); else if (S.mode === 'play') freeze(); else resume(); };
    const onKey = (e) => { if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } };
    addEventListener('keydown', onKey);

    // ── 每一帧摆姿势
    const pose = (t, dt) => {
      const F = OBJ.fiddler, Cp = OBJ.couple, Mn = OBJ.man, Wm = OBJ.woman, Ch = OBJ.chopin, H = F.H;
      OBJ.fiddle = damp(OBJ.fiddle, OBJ.fiddleTo, 2, dt); OBJ.spin = damp(OBJ.spin, OBJ.spinTo, 1.4, dt); OBJ.lean = damp(OBJ.lean, OBJ.leanTo, 2, dt); OBJ.clap = damp(OBJ.clap, OBJ.clapTo, 2.5, dt); OBJ.pl = damp(OBJ.pl, OBJ.plTo, 2, dt); OBJ.glow = damp(OBJ.glow, OBJ.glowTo, 1.5, dt);
      // 拉琴的人：琴架在左肩、下巴压着；左手握琴颈，右手运弓
      const fp = OBJ.fiddle, vdir = new V3(0.5, 0.18, 0.85).normalize(), vup = new V3(-0.45, 0.88, -0.15);
      vup.addScaledVector(vdir, -vup.dot(vdir)).normalize(); const vx = new V3().crossVectors(vdir, vup).normalize();
      _m.makeBasis(vx, vdir, vup); F.violin.quaternion.setFromRotationMatrix(_m);
      const chin = new V3(0.035 * H, 0.3 * H, 0.05 * H); F.violin.position.copy(chin).addScaledVector(vdir, F.violin.userData.len * 0.5);
      F.neck.rotation.set(0.15, 0.35, -0.3); F.spine.rotation.set(0.04 + Math.sin(t * 2.2) * 0.03 * fp, 0, Math.sin(t * 2.2) * 0.04 * fp);
      reach(F, 1, chin.clone().addScaledVector(vdir, F.violin.userData.len + 0.05 * H), new V3(0.2, -1, 0.1));
      const bridge = chin.clone().addScaledVector(vdir, F.violin.userData.len * 0.25).addScaledVector(vup, 0.02 * H), bowDir = new V3().crossVectors(vup, vdir).normalize().negate();
      const stroke = Math.sin(t * 6.5) * 0.06 * H * fp;
      const frog = bridge.clone().addScaledVector(bowDir, 0.11 * H + stroke);
      reach(F, 0, frog, new V3(-1, -0.4, -0.2));
      F.bow.position.copy(frog); F.bow.quaternion.setFromUnitVectors(new V3(0, 1, 0), bowDir.clone().negate());
      F.root.position.y = Math.abs(Math.sin(t * 3.25)) * 0.003 * fp;
      F.thigh[0].rotation.x = -Math.max(0, Math.sin(t * 3.25)) * 0.12 * fp; F.shin[0].rotation.x = Math.max(0, Math.sin(t * 3.25)) * 0.2 * fp;
      // 一对跳舞的人：近的两只手在头顶握着，绕着转；裙子转得越快张得越开
      const sp = OBJ.spin; OBJ.ang += dt * 2.5 * sp; Cp.rotation.y = OBJ.ang;
      const ph = t * 6.4;
      for (const [P, o] of [[Mn, 0], [Wm, 0.5]]) {
        P.root.position.y = Math.abs(Math.sin(ph + o)) * 0.014 * sp;
        P.thigh[0].rotation.x = Math.sin(ph + o) * 0.4 * sp; P.thigh[1].rotation.x = -Math.sin(ph + o) * 0.4 * sp;
        P.shin[0].rotation.x = Math.max(0, -Math.sin(ph + o)) * 0.6 * sp; P.shin[1].rotation.x = Math.max(0, Math.sin(ph + o)) * 0.6 * sp;
        P.spine.rotation.set(-0.05 * sp, 0, Math.sin(ph * 0.5 + o) * 0.05 * sp);
        P.neck.rotation.set(-0.1 * sp, 0, 0);
      }
      Cp.updateMatrixWorld(true);
      const meet = Cp.localToWorld(new V3(0.01, 0.4 + Math.sin(ph) * 0.004, -0.045 * (1 + 0.2 * sp)));
      reach(Mn, 1, toLocal(Mn.spine, meet), new V3(0.8, -0.6, 0));
      reach(Wm, 0, toLocal(Wm.spine, meet), new V3(-0.8, -0.6, 0));
      reach(Mn, 0, new V3(-0.075 * Mn.H, 0.03 * Mn.H, 0.0), new V3(-1, 0, -0.4));          // 男的另一只手叉腰
      reach(Wm, 1, new V3(0.26 * Wm.H, 0.2 * Wm.H + Math.sin(ph * 0.5) * 0.02 * Wm.H, 0.05 * Wm.H), new V3(0.2, -1, -0.5));          // 女的另一只手张开
      Wm.skirt.scale.set(1 + 0.22 * sp, 1 - 0.1 * sp, 1 + 0.22 * sp); Wm.skirt.rotation.y = -sp * 0.25;
      Wm.braid.rotation.x = 0.15 + 0.75 * sp; Mn.sash.rotation.x = 0.1 + 0.9 * sp;
      // 阳台上的人：扶着栏杆，往台上的人那里看（舞台升起来以后抬头看）；最后直起身鼓掌
      const stageHead = Wd.localToWorld(OBJ.stage.g.position.clone().add(new V3(0, 0.33 + 0.015, 0)));
      for (const [i, P] of OBJ.nobles.entries()) {
        const ln = OBJ.lean * (1 - OBJ.clap);
        P.spine.rotation.set(0.32 * ln, 0, 0);
        P.root.updateMatrixWorld(true);
        const eye = wpos(P.head), d = stageHead.clone().sub(eye), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
        const loc = toLocal(P.root, stageHead), yaw = Math.atan2(loc.x, loc.z);
        P.neck.rotation.set(THREE.MathUtils.clamp(-pitch - 0.32 * ln, -0.7, 0.9) * Math.min(1, OBJ.lean + OBJ.clap + 0.3), yaw * 0.6, 0);
        if (OBJ.clap > 0.02) { const c = Math.sin(t * 9 + i) * 0.5 + 0.5; for (const k of [0, 1]) reach(P, k, new V3((k ? 1 : -1) * (0.012 + c * 0.03) * P.H, 0.25 * P.H, 0.16 * P.H), new V3(k ? 1 : -1, -1, 0)); }
        else for (const k of [0, 1]) { const r = toLocal(P.spine, OBJ.bal.g.localToWorld(new V3(P.rail.x + (k ? 0.03 : -0.03), OBJ.railY, P.rail.z))); reach(P, k, r.lerp(new V3((k ? 1 : -1) * 0.07 * P.H, 0.05 * P.H, 0.02 * P.H), 1 - ln), new V3(k ? 1 : -1, -1, -0.3)); }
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
      mount(u) { btn = document.createElement('button'); btn.className = 'btn'; btn.style.cssText = 'font-size:15px;padding:10px 16px;border-radius:12px;cursor:pointer'; btn.onclick = toggle; u.controls?.append(btn); setBtn(); u.status?.('按空格（或上面的按钮）开始朗读第 5 段：读到哪，台上演到哪；每句读完定格。'); },
      dispose() { dead = true; removeEventListener('keydown', onKey); audio.pause(); audio.src = ''; spot.dispose?.(); },
      update(dtReal) {
        if (dead) return;
        if (!ready) { const b = bk(), A = globalThis.__lb?.live?.active; if (!b || !A?.to || A.inst?.group !== root) return; S1 = A.s; ORIGIN.copy(A.to); Wd.scale.setScalar(1 / S1); build(); ready = true; setFrame('all', DIR.open); prewarm?.(); }          // 按活页最后摆好的位置和缩放算（打开时它正从书上的那一处飞过来、放大，不能用当时的世界坐标）
        S.ts = damp(S.ts, S.tsTo, S.tsTo < S.ts ? 2.4 : 4, dtReal); const dt = dtReal * S.ts; S.t += dt; const t = S.t;
        // 读到哪
        if (S.mode === 'play') {
          if (fake && !fake.paused) fake.t += dtReal;
          const tt = tNow(), ws = WORDS.words; let wi = -1; for (let i = 0; i < ws.length; i++) if (tt >= ws[i].s - 0.02) wi = i;
          if (wi !== S.wi && wi >= 0) { S.wi = wi; OBJ.hi.geometry.dispose(); OBJ.hi.geometry = quadGeo([ws[wi].b], 3); }
          while (S.bi < BEATS.length && wi >= BEATS[S.bi].at) { BEATS[S.bi].run(); S.bi++; }
          const [, endW] = SENT[S.si]; if (wi >= endW && tt >= ws[endW].e + 0.15) freeze();
        }
        OBJ.hiMat.opacity = damp(OBJ.hiMat.opacity, S.mode === 'play' ? 0.42 : 0, 6, dtReal);
        OBJ.sentMat.opacity = damp(OBJ.sentMat.opacity, S.mode === 'freeze' ? 0.3 : 0, 3, dtReal);
        // 景：从纸里长出来、浮起来；舞台最后再升高
        for (const I of ISL) {
          if (I.t < 0) continue;
          if (I.t < 1) I.t = Math.min(1, I.t + dt / I.dur);
          I.lift = damp(I.lift, I.liftTo, 1.1, dt);
          I.g.scale.setScalar(Math.max(0.001, back(I.t)));
          I.g.position.y = Math.max(0.002 + (I.y - 0.002) * ease(I.t), (I.under || 0) * I.g.scale.x + 0.004) + I.lift + Math.sin(t * 1.1 + I.ph) * 0.003 * I.t;          // 底下有东西垂着的（阳台的托）一路都不碰到纸
          const hg = I.g.position.y; I.blob.scale.setScalar(I.r * 1.7 * (1 + hg * 1.2) * Math.max(0.05, Math.min(1, I.t * 1.3))); I.blob.material.opacity = clamp01(I.t - 0.3) * clamp01(1 - hg * 1.1) * 0.7;
        }
        for (const P of OBJ.all) { if (P.pop.t < 0) continue; if (P.pop.delay > 0) { P.pop.delay -= dt; continue; } if (P.pop.t < 1) P.pop.t = Math.min(1, P.pop.t + dt / 0.6); P.root.scale.setScalar(Math.max(0.001, back(P.pop.t))); }
        Wd.updateMatrixWorld(true);
        pose(t, dt);
        // 主角亮、配角退到暗处、被看低的灰下去
        for (const k in ACT) { const A = ACT[k]; A.dim = damp(A.dim, A.dimTo, 2.5, dtReal); A.grey = damp(A.grey, A.greyTo, 1.4, dt); for (const m of A.mats) { m.color.copy(m.userData.base); if (A.grey > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.grey * 0.85).multiplyScalar(1 - A.grey * 0.25); } if (A.dim > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.dim * 0.6).lerp(SHADE, A.dim * 0.6); } } }
        for (const m of ACT.folk.mats) m.emissive.setRGB(1, 0.78, 0.42).multiplyScalar(OBJ.glow * 0.08);          // 最后被托起来的那一刻：身上暖暖的一层光
        // 追光
        const tgt = SP.follow === 'folk' ? OBJ.stage.g.position.clone().add(new V3(0, 0.2, 0)) : SP.follow === 'bal' ? OBJ.bal.g.position.clone().add(new V3(0, 0.5, 0)) : SP.follow === 'chopin' ? OBJ.piano.g.position.clone().add(new V3(0, 0.18, 0)) : null;
        if (tgt) { if (SP.at.lengthSq() === 0) SP.at.copy(tgt); SP.at.lerp(tgt, Math.min(1, dtReal * 2.4)); }
        SP.I = damp(SP.I, SP.Ito, 2.2, dtReal); SP.ang = damp(SP.ang, SP.angTo, 2.2, dtReal);
        spot.target.position.copy(SP.at); spot.position.copy(SP.at).add(SP.off); spot.intensity = SP.I; spot.angle = SP.ang;
        // 曲子的金线：画出来；光点顺着流（第三句倒过来流回舞台）；caused 时一道光冲回舞台，线退掉
        if (MEL.m) {
          if (MEL.t < 1) MEL.t = Math.min(1, MEL.t + dt / 2.6);
          MEL.m.geometry.setDrawRange(0, Math.floor(MEL.n * ease(MEL.t)));
          if (MEL.pulse >= 0) { MEL.pulse = Math.min(1.6, MEL.pulse + dt / 0.8); if (MEL.pulse > 1) MEL.fade = Math.min(1, MEL.fade + dt / 0.6); }
          OBJ.melMat.opacity = (0.9 + (MEL.pulse >= 0 && MEL.pulse < 1 ? 0.1 : 0)) * (1 - MEL.fade);
          OBJ.glints.forEach((g, i) => { let k = ((t * 0.28 + i / OBJ.glints.length) % 1); if (MEL.dir < 0) k = 1 - k; if (MEL.pulse >= 0 && MEL.pulse <= 1 && i === 0) k = 1 - MEL.pulse; if (k > MEL.t) { g.material.opacity = 0; return; } g.position.copy(MEL.curve.getPointAt(k)); g.material.opacity = Math.sin(k * Math.PI) * (1 - MEL.fade) * (i === 0 && MEL.pulse >= 0 && MEL.pulse <= 1 ? 1 : 0.85); g.scale.setScalar(i === 0 && MEL.pulse >= 0 && MEL.pulse <= 1 ? 0.07 : 0.03); });
          if (MEL.fade >= 1) { Wd.remove(MEL.m); MEL.m.geometry.dispose(); MEL.m = null; OBJ.glints.forEach((g) => { g.material.opacity = 0; }); }
        }
        // 纸的波纹
        for (let i = ripples.length - 1; i >= 0; i--) { const m = ripples[i], a = now() - m.userData.t0; if (a > 1.3) { Wd.remove(m); m.geometry.dispose(); ripples.splice(i, 1); continue; } m.scale.setScalar(m.userData.r * (0.35 + a * 1.0)); m.material.opacity = 0.45 * (1 - a / 1.3); }
        // 细线：画出来、留一会儿、退掉
        for (let i = THREADS.length - 1; i >= 0; i--) { const th = THREADS[i], a = now() - th.t0; th.m.geometry.setDrawRange(0, Math.floor(th.n * clamp01(a / 0.45))); th.m.material.opacity = a < 1.6 ? 0.95 : Math.max(0, 0.95 - (a - 1.6) / 0.8); if (a > 2.5) { Wd.remove(th.m); th.m.geometry.dispose(); THREADS.splice(i, 1); } }
      },
      debug: {
        get S() { return S; },
        get at() { return { mode: S.mode, si: S.si, wi: S.wi }; },
        play, freeze, resume,
        qa: [
          { name: '书上', run: () => {}, wait: 2 },
          { name: '读第 5 段第一句', run: () => play(), wait: 10 },
          { name: '接着读', run: () => resume(), wait: 6 },
          { name: '接着读最后一句', run: () => resume(), wait: 8 },
        ],
      },
    };
  },
};
