    // ── How to Boost Your Memory（九上 Unit 4 Section B 1b）：七段（课本 36–37 页）。全课在一个学生的书房里，不换景。
    //   这一课的巧思：学到的东西是一张张卡片。书桌后面一整面书架是长时记忆，桌角的小便签板是短时记忆；
    //   卡片先落在便签板上，记住了就飞上书架、留下来；没记住的淡掉。
    //   宾语从句由世界演出来：what you learn 就是那张卡片；make sure what you learn enters your long-term memory：它从便签板往书架飞；how memory works：便签板到书架那条路亮一下。
    //   1 他坐在书桌前；improve your memory：书架和便签板一起亮；how memory works：一串光从便签板飘到书架
    //   2 short-term 便签板亮、long-term 书架亮；电话号码写在便签上，打完电话就淡掉；days / years / a lifetime：书架上一张比一张旧的卡片（最旧的带着童年的颜色）；
    //     what you learn：一张新卡片落到便签板上；enters your long-term memory：它往书架飞，停在半路（真正的问题，还没回答）；great results：书架亮一下
    //   3 一整页密密的字落到桌上；细节一小片一小片掉下去；他只抄下几行要点，成一张小卡片；小卡片飞上书架；整页没处放，淡掉
    //   4 他回头看一次，那张卡片亮一次、往书架里推深一点；没人碰的卡片褪色；钟上 40 分钟走满，伸个懒腰看窗外；同学来了，一起讨论；他讲给同学听，同学点头，卡片又亮
    //   5 便签板上的卡片飞到墙上，表格、图表、思维导图长出来；头上一条胶片，卡片一格格亮（像一段电影）；戴上耳机，卡片跟着节奏亮，飞上书架
    //   6 入夜他睡着，书架上的卡片自己排整齐；睡不好时新卡片飞不上去；天亮吃早饭，书架一层层亮起来（像发动机加满了油）；窗边原地跑，书架和他一起亮
    //   7 桌上的书和电脑；他一样样试，最适合他的那一个让卡片稳稳飞上书架；书架满满地亮着，他坐在书桌前
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe0663a;          // 强调色：这一刻说到的那一张卡片
    const SX = { pops: new Set(), movers: [], all: [], tws: [], cards: [] };
    const mmV = (x, y, z) => new V3(x, y, z);
    const C = (h) => new THREE.Color(h);
    const mmInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const mmPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const mmOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; }); return o; };
    const mmRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const mmMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(mmV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), mmV(sx, sy, sz));
    const mmMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const mmMerged = (parts, rough = 0.85, fg = false) => { const mt = M(0xffffff, rough, { vertexColors: true }); if (fg) mt.userData.inkFg = true; else ENV.push(mt); const m = new THREE.Mesh(mmMerge(parts), mt); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 16, 12);
    const bx = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => [BOX, mmMx(x, y, z, rx, ry, rz, w, h, d), C(c)];
    const cy = (x, y, z, r, h, c, rx = 0, ry = 0, rz = 0) => [CYL, mmMx(x, y, z, rx, ry, rz, r, h, r), C(c)];
    const sp = (x, y, z, rx, ry, rz, c) => [SPH, mmMx(x, y, z, 0, 0, 0, rx, ry, rz), C(c)];
    const mmBox = (parent, mat, x, y, z, w, h, d) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); return m; };
    const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

    // ═════ 尺寸（台上的单位；人高 HH，约 1.6 米） ═════
    const HH = 0.15, FLR = 0.006;
    const WALLZ = -0.224;          // 后墙的前面
    const SHF = { x0: -0.235, x1: 0.105, z: -0.2, d: 0.046, y0: FLR + 0.004, rows: 4, cols: 6, rh: 0.054 };
    SHF.cw = (SHF.x1 - SHF.x0) / SHF.cols; SHF.front = SHF.z + SHF.d / 2;
    const DESK = { x0: -0.165, x1: 0.065, z0: -0.108, z1: -0.036, top: 0.072 };
    const CHAIR = { x: -0.05, z: -0.146, seat: 0.045 };
    const BED = { x0: 0.135, x1: 0.345, z0: -0.075, z1: 0.015, top: 0.042 };
    const WIN = { x0: 0.272, x1: 0.345, y0: 0.1, y1: 0.235 };
    const BOARD = { x: 0.03, z: -0.078, w: 0.072, h: 0.05, tilt: 0.2, ry: -0.38 };
    const CARD = { w: 0.0115, h: 0.02, t: 0.0014 };
    const SPOT = { run: [0.1, -0.075], friend: [0.105, -0.1], friendIn: [0.42, -0.13], bedSide: [0.2, -0.1] };

    // ═════ 卡片 ═════
    const CARDGEO = new THREE.BoxGeometry(1, 1, 1);
    const mmCard = (col, o = {}) => {
      const mat = mmInk(M(col, 0.85, { emissive: C(0xffd38a), emissiveIntensity: 0 }));
      if (o.map) { mat.map = o.map; mat.userData.inkKeepTextures = true; }
      const g = new THREE.Group(), m = new THREE.Mesh(CARDGEO, mat); m.scale.set(o.w || CARD.w, o.h || CARD.h, CARD.t); m.userData.noFrame = true; m.castShadow = true; m.receiveShadow = true; g.add(m); m.raycast = THREE.Mesh.prototype.raycast;
      const K = { g, m, mat, w0: o.w || CARD.w, h0: o.h || CARD.h, col: C(col), at: mmV(0, 0, 0), rot: new THREE.Euler(), k: 0, kTo: 0, glow: 0, glowTo: 0, pulse: 0, fade: 0, fadeTo: 0, fly: null, name: o.name || '' };
      g.visible = false; g.scale.setScalar(0.001); SX.RM.add(g); SX.cards.push(K); return K;
    };
    const mmCardSet = (K, at, rot, inst = false) => { K.at.copy(at); if (rot) K.rot.copy(rot); if (inst) { K.g.position.copy(K.at); K.g.rotation.copy(K.rot); } };
    const mmCardOn = (K, on, inst = false) => { K.kTo = on ? 1 : 0; if (inst) K.k = K.kTo; };
    // 飞：沿一条往上拱的弧线；stop 是停在半路（0…1）
    const mmFly = (K, to, rot, dur, o = {}) => { K.fly = { a: K.g.position.clone(), b: to.clone(), r0: K.g.rotation.clone(), r1: rot.clone(), t: -(o.d || 0) / dur, dur, arc: o.arc ?? 0.07, stop: o.stop ?? 1, wob: o.wob || 0, then: o.then }; mmCardOn(K, true); };
    // 便签板上的一点（板子坐标 u,v：-0.5…0.5）→ 房间坐标；卡片朝着板子的方向
    const BM = mmMx(BOARD.x, DESK.top + 0.004 + BOARD.h / 2 + 0.004, BOARD.z, -BOARD.tilt, BOARD.ry, 0, 1, 1, 1);
    const mmBoardAt = (u, v, dz = 0.0035) => mmV(u * BOARD.w, v * BOARD.h, dz).applyMatrix4(BM);
    const BROT = new THREE.Euler(-BOARD.tilt, BOARD.ry, 0, 'YXZ');
    // 书架上的一格（r 行 c 列 j 第几张）
    const mmMess = (r, c, j) => { const q = mmRand(r * 31 + c * 7 + j * 3 + 5); return { dx: (q() - 0.5) * 0.004, rz: (q() - 0.5) * 0.7, ry: (q() - 0.5) * 0.6, dz: (q() - 0.5) * 0.012, dy: q() < 0.2 ? 0.002 : 0 }; };
    const mmSlot = (r, c, j, neat = 0) => { const ms = mmMess(r, c, j), k = 1 - neat; return { p: mmV(SHF.x0 + (c + 0.5) * SHF.cw + (j - 1.5) * 0.0125 + ms.dx * k, SHF.y0 + r * SHF.rh + 0.006 + CARD.h / 2 + ms.dy * k, SHF.z + 0.004 + ms.dz * k), r: new THREE.Euler(0, ms.ry * k, ms.rz * k) }; };
    // 留给今天学到的东西的位置
    const SLOT = { lost: [2, 1, 1], sum: [2, 5, 1], q: [1, 5, 2], n6: [3, 1, 2], n7: [3, 4, 1], days: [3, 0, 2], years: [1, 0, 1], life: [0, 0, 1] };
    const RESERVED = new Set(Object.values(SLOT).map(([r, c, j]) => `${r},${c},${j}`));

    // ═════ 人 ═════
    const mmPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c4a0, 0.62), top = mk(o.top ?? 0x3d5480, 0.85), legs = mk(o.legs ?? 0x2f3a52, 0.85), shoe = mk(o.shoe ?? 0xdcd8d0, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.088);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      const hair = mk(o.hair ?? 0x17130f, 0.95); P.hairM = hair;
      hairCap(P, hair, 1.02);
      if (o.fringe) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.008 * H, 0.045 * H, 0.036 * H); f.scale.set(1.9, 0.6, 0.9); f.rotation.set(0.25, 0, -0.15); }
      if (o.tail) { const t = mesh(new THREE.SphereGeometry(0.024 * H, 12, 10), hair, P.head, 0, 0.0, -0.068 * H); t.scale.set(0.8, 1.7, 0.9); t.rotation.x = 0.45; }
      { const wm = mk(0xeeeae2, 0.85); const c = mesh(new THREE.TorusGeometry(0.025 * H, 0.008 * H, 6, 18), wm, P.spine, 0, 0.312 * H, 0.004 * H); c.rotation.x = Math.PI / 2;          // 校服：白领口、袖子上一道白条
        for (const i of [0, 1]) { const st = mesh(BOX, wm, P.sh[i], (i ? 1 : -1) * 0.019 * H, -0.08 * H, 0); st.scale.set(0.004 * H, 0.15 * H, 0.028 * H); } }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookTo = 0; P.baseY = 0; P.x = 0; P.z = 0; P.ps = 0; P.legPh = 0; P.ride = true; P.arms = [null, null]; P.sit = 0; P.sitTo = 0; P.twist = 0; P.twistTo = 0; P.lie = null;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.rotation.order = 'YXZ';
      P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) m.raycast = THREE.Mesh.prototype.raycast; m.userData.noFrame = true; });
      setFace(P, 'neutral'); SX.all.push(P); return P;
    };
    const mmPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.005)); for (let k = 0; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } out.push(pts[pts.length - 1]); return out; };
    const mmGo = (F, pts, dur, d = 0, o = {}) => { const P = mmPath([[F.x, F.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const mmStand = (F, x, z, face) => { F.x = x; F.z = z; F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.yaw = null; };
    const mmTurn = (F, x, z) => { F.yaw = Math.atan2(x - F.x, z - F.z); };
    const mmIn = (F, d = 0) => { F.root.visible = true; F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const mmOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const mmTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const mmHead = (F) => toTH(F.head, 0, 0.02 * F.H, 0);
    const mmArm = (F, i, T, pole, kTo = 1) => { F.arms[i] = { T, pole: pole || poseV(i ? 1 : -1, -1, 0.2), k: F.arms[i]?.k || 0, kTo }; };
    const mmArmOff = (F, i) => { if (F.arms[i]) F.arms[i].kTo = 0; };
    const mmSitNow = (F) => { F.x = CHAIR.x; F.z = CHAIR.z; F.root.rotation.y = 0; F.yaw = null; F.sit = F.sitTo = 1; };
    const mmHold = (o, F, i, x = 0, y = -0.03, z = 0.004, rx = 0, ry = 0, rz = 0) => { F.hand[i].add(o); o.position.set(x * F.H, y * F.H, z * F.H); o.rotation.set(rx, ry, rz); o.visible = true; };

    // ═════ 通用的过程：从“读到这里”开始算，倍速、快进都在同一个词完成 ═════
    const mmTw = (dur, f, d = 0, start = null) => { const w = { t: -d / dur, dur, f, start, on: false }; SX.tws.push(w); return w; };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const mmPaperTex = (lines, seed, o = {}) => canvasTex(o.w || 192, o.h || 256, (x, w, h) => { x.fillStyle = o.bg || '#f6f2e8'; x.fillRect(0, 0, w, h); const q = mmRand(seed); x.fillStyle = o.ink || 'rgba(60,62,70,0.55)'; const m = o.m ?? 14; for (let i = 0; i < lines; i++) { const y = m + i * ((h - 2 * m) / lines); const L = (w - 2 * m) * (i % 7 === 6 ? 0.45 + 0.3 * q() : 0.85 + 0.15 * q()); x.fillRect(m, y, L, o.lh || 3); } });
    const buildMore = () => {
      frameBox('stage', -0.005, 0.125, -0.1, 0.6, 0.23, 0.22, TH); frameBox('stageC', -0.005, 0.125, -0.06, 0.62, 0.23, 0.3, TH);
      const RM = (SX.RM = new THREE.Group());
      SX.pc = piece(RM, 0, 0, false); SX.pc.fl = null;
      // 地板、后墙（左边一扇窗）、踢脚线
      { const ft = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#c9b49a'; x.fillRect(0, 0, w, h); const q = mmRand(3); for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${q() < 0.5 ? '120,90,60' : '255,250,240'},${0.05 + 0.06 * q()})`; x.fillRect(0, i * 16, w, 16); x.fillStyle = 'rgba(90,70,50,0.25)'; x.fillRect(0, i * 16, w, 1.2); const o = q() * w; x.fillRect(o, i * 16, 1.2, 16); } }, [2, 2]);
        const fm = envM(0xffffff, 0.9, { map: ft }); fm.userData.inkKeepTextures = true; const fl = mesh(BOX, fm, RM, 0, FLR / 2, -0.065); fl.scale.set(0.71, FLR, 0.33); fl.castShadow = false; }
      { const wm = envM(0xe6e1d6, 0.95), parts = [[-0.355, WIN.x0], [WIN.x1, 0.355]].map(([a, b]) => [a, b]);
        for (const [a, b] of parts) { const m = mmBox(RM, wm, (a + b) / 2, 0.14, WALLZ - 0.006, b - a, 0.28, 0.012); m.castShadow = false; }
        mmBox(RM, wm, (WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, WALLZ - 0.006, WIN.x1 - WIN.x0, WIN.y0, 0.012).castShadow = false;
        mmBox(RM, wm, (WIN.x0 + WIN.x1) / 2, (WIN.y1 + 0.28) / 2, WALLZ - 0.006, WIN.x1 - WIN.x0, 0.28 - WIN.y1, 0.012).castShadow = false;
        const sk = mmMerged([bx(0.0, FLR + 0.006, WALLZ + 0.002, 0.71, 0.012, 0.004, 0xb8ad9c)]); RM.add(sk);
        // 窗框、窗台、窗帘
        const wf = [bx(WIN.x0 - 0.003, (WIN.y0 + WIN.y1) / 2, WALLZ, 0.006, WIN.y1 - WIN.y0 + 0.012, 0.01, 0xf2efe8), bx(WIN.x1 + 0.003, (WIN.y0 + WIN.y1) / 2, WALLZ, 0.006, WIN.y1 - WIN.y0 + 0.012, 0.01, 0xf2efe8),
          bx((WIN.x0 + WIN.x1) / 2, WIN.y1 + 0.003, WALLZ, WIN.x1 - WIN.x0 + 0.012, 0.006, 0.01, 0xf2efe8), bx((WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.003, WALLZ + 0.006, WIN.x1 - WIN.x0 + 0.02, 0.006, 0.022, 0xf2efe8),
          bx((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WALLZ - 0.004, 0.003, WIN.y1 - WIN.y0, 0.004, 0xf2efe8), bx((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2 + 0.01, WALLZ - 0.004, WIN.x1 - WIN.x0, 0.003, 0.004, 0xf2efe8),
          bx(WIN.x0 - 0.012, (WIN.y0 + WIN.y1) / 2 + 0.006, WALLZ + 0.007, 0.016, WIN.y1 - WIN.y0 + 0.03, 0.006, 0x9fb3c4), bx(WIN.x1 + 0.012, (WIN.y0 + WIN.y1) / 2 + 0.006, WALLZ + 0.007, 0.016, WIN.y1 - WIN.y0 + 0.03, 0.006, 0x9fb3c4)];
        RM.add(mmMerged(wf, 0.85));
        // 窗外的天：白天浅蓝，夜里深蓝、一轮月亮，早上暖
        SX.skyM = new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8d8d8'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), color: 0xd8e6f2, fog: false });
        const sky = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 + 0.02, WIN.y1 - WIN.y0 + 0.02), SX.skyM); sky.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WALLZ - 0.02); RM.add(mmOff(sky));
        SX.moon = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0, fog: false })); SX.moon.position.set(WIN.x0 + 0.03, WIN.y1 - 0.03, WALLZ - 0.018); RM.add(mmOff(SX.moon));
        SX.moonHalo = glowHalo(0.04, 0xcfe0ff, 0); SX.moonHalo.position.copy(SX.moon.position); RM.add(SX.moonHalo);
        SX.winPool = glowPool(0.12, 0xfff0d0, 0.0); SX.winPool.position.set((WIN.x0 + WIN.x1) / 2 - 0.02, FLR + 0.0015, -0.15); SX.winPool.scale.set(1, 1.6, 1); RM.add(SX.winPool); }
      // 书架（长时记忆）：一整面墙，四层六格
      { const q = [], wd = 0x8a6a4c, t = 0.005, H2 = SHF.rows * SHF.rh + t;
        q.push(bx((SHF.x0 + SHF.x1) / 2, SHF.y0 + H2 / 2, SHF.z - SHF.d / 2 + 0.002, SHF.x1 - SHF.x0, H2, 0.003, 0xa48a6e));
        for (let r = 0; r <= SHF.rows; r++) q.push(bx((SHF.x0 + SHF.x1) / 2, SHF.y0 + r * SHF.rh + t / 2, SHF.z, SHF.x1 - SHF.x0 + t, t, SHF.d, wd));
        for (let c = 0; c <= SHF.cols; c++) q.push(bx(SHF.x0 + c * SHF.cw, SHF.y0 + H2 / 2, SHF.z, t, H2, SHF.d, wd));
        q.push(bx((SHF.x0 + SHF.x1) / 2, SHF.y0 + H2 + 0.004, SHF.z + 0.002, SHF.x1 - SHF.x0 + 0.014, 0.007, SHF.d + 0.006, 0x7a5c40));
        SX.shelf = mmMerged(q, 0.8, true); SX.shelf.raycast = THREE.Mesh.prototype.raycast; SX.shelfM = SX.shelf.material; SX.shelfM.emissive = C(0xffd38a); SX.shelfM.emissiveIntensity = 0; RM.add(SX.shelf);
        // 每层一束柔光（夜里排整齐、早上一层层亮起来时用）
        SX.rowHalo = []; for (let r = 0; r < SHF.rows; r++) { const hm = new THREE.Mesh(new THREE.PlaneGeometry(SHF.x1 - SHF.x0 - 0.01, SHF.rh - 0.008), new THREE.MeshBasicMaterial({ color: 0xffd896, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); hm.position.set((SHF.x0 + SHF.x1) / 2, SHF.y0 + (r + 0.5) * SHF.rh + 0.002, SHF.z - SHF.d / 2 + 0.005); RM.add(mmOff(hm)); hm.userData.noOutline = true; SX.rowHalo.push(hm); } }
      // 书架上的旧卡片：每层一组（夜里一张张排整齐时才动）
      { const cols = [0xf1ead8, 0xe8dcc0, 0xdde2e4, 0xe9d7c9, 0xd9e0cc, 0xeee3c6, 0xd6dbe6];
        const child = [0xf2c94c, 0xf2a0a8, 0x8ec5e8, 0xa8d08d];          // 小时候的卡片：蜡笔的颜色（褪了一点）
        SX.rows = []; const q = mmRand(11);
        for (let r = 0; r < SHF.rows; r++) {
          const list = [];
          for (let c = 0; c < SHF.cols; c++) { const n = 2 + Math.floor(q() * 3); for (let j = 0; j < 4; j++) { if (RESERVED.has(`${r},${c},${j}`)) continue; if (j >= n && !(r === 0 && c < 2)) continue; list.push([c, j]); } }
          const mt = mmInk(M(0xffffff, 0.85, { emissive: C(0xffd38a), emissiveIntensity: 0 }));
          const im = new THREE.InstancedMesh(CARDGEO, mt, list.length); im.castShadow = true; im.receiveShadow = true; im.raycast = () => {}; im.userData.noOutline = true; im.userData.noFrame = true;
          list.forEach(([c, j], i) => { const old = r === 0 || (r === 1 && c < 2); const col = C(old && c < 3 ? child[(c + j) % 4] : cols[Math.floor(q() * cols.length)]); if (old) col.lerp(C(0xd8cbb0), 0.3); im.setColorAt(i, col); });
          RM.add(im); SX.rows.push({ im, mt, list, r, glow: 0, glowTo: 0 });
        }
        SX.neat = 0; SX.neatTo = 0; mmRowsPlace(); }
      // 书桌、椅子、台灯、床
      { const wd = 0xa07c58, dk = 0x7a5a3e, q = [bx((DESK.x0 + DESK.x1) / 2, DESK.top - 0.003, (DESK.z0 + DESK.z1) / 2, DESK.x1 - DESK.x0, 0.006, DESK.z1 - DESK.z0, wd)];
        for (const xx of [DESK.x0 + 0.004, DESK.x1 - 0.004]) for (const zz of [DESK.z0 + 0.004, DESK.z1 - 0.004]) q.push(bx(xx, (DESK.top - 0.006) / 2 + FLR / 2, zz, 0.006, DESK.top - 0.006 - FLR, 0.006, dk));
        q.push(bx((DESK.x0 + DESK.x1) / 2, DESK.top - 0.01, DESK.z1 - 0.003, DESK.x1 - DESK.x0 - 0.01, 0.008, 0.003, dk));
        q.push(bx(DESK.x0 + 0.03, DESK.top - 0.022, DESK.z1 - 0.003, 0.05, 0.02, 0.004, 0x8e6a4a), bx(DESK.x0 + 0.03, DESK.top - 0.022, DESK.z1 - 0.0005, 0.012, 0.002, 0.002, 0xd8cfc0));          // 抽屉
        SX.desk = mmMerged(q, 0.8); RM.add(SX.desk);
        const ch = [bx(CHAIR.x, CHAIR.seat - 0.003, CHAIR.z, 0.04, 0.006, 0.038, 0x6f5a48), bx(CHAIR.x, CHAIR.seat + 0.028, CHAIR.z - 0.02, 0.04, 0.03, 0.004, 0x6f5a48)];
        for (const xx of [-0.017, 0.017]) for (const zz of [-0.016, 0.016]) ch.push(bx(CHAIR.x + xx, (CHAIR.seat - 0.006 + FLR) / 2, CHAIR.z + zz, 0.004, CHAIR.seat - 0.006 - FLR, 0.004, 0x5a4838));
        RM.add(mmMerged(ch));
        const bd = [bx((BED.x0 + BED.x1) / 2, 0.012, (BED.z0 + BED.z1) / 2, BED.x1 - BED.x0, 0.02, BED.z1 - BED.z0, 0x8a7a68), bx((BED.x0 + BED.x1) / 2, BED.top - 0.006, (BED.z0 + BED.z1) / 2, BED.x1 - BED.x0 - 0.006, 0.014, BED.z1 - BED.z0 - 0.006, 0xe8e4da),
          bx(BED.x1 - 0.003, 0.05, (BED.z0 + BED.z1) / 2, 0.006, 0.07, BED.z1 - BED.z0, 0x7a6a58), [SPH, mmMx(BED.x1 - 0.024, BED.top + 0.006, (BED.z0 + BED.z1) / 2, 0, 0, 0, 0.018, 0.008, 0.032), C(0xf4f2ec)],
          bx((BED.x0 + BED.x1) / 2 - 0.03, BED.top + 0.001, (BED.z0 + BED.z1) / 2 + 0.002, 0.13, 0.006, BED.z1 - BED.z0 - 0.002, 0x8aa0b8)];
        RM.add(mmMerged(bd, 0.9));
        const lm = mmInk(M(0x4a5560, 0.6)); SX.lampG = new THREE.Group(); SX.lampG.position.set(DESK.x0 + 0.026, DESK.top, DESK.z0 + 0.022); RM.add(SX.lampG);
        mesh(CYL, lm, SX.lampG, 0, 0.002, 0).scale.set(0.012, 0.004, 0.012); const arm = mesh(CYL, lm, SX.lampG, 0.004, 0.03, 0); arm.scale.set(0.0018, 0.058, 0.0018); arm.rotation.z = -0.15;
        SX.shadeM = mmInk(M(0x4a5560, 0.5, { emissive: C(0xffc070), emissiveIntensity: 0, side: THREE.DoubleSide })); const sh = mesh(new THREE.ConeGeometry(0.014, 0.014, 16, 1, true), SX.shadeM, SX.lampG, 0.012, 0.058, 0.004); sh.rotation.z = -0.5;
        SX.lampHalo = glowHalo(0.04, 0xffd08a, 0); SX.lampHalo.position.set(0.016, 0.05, 0.006); SX.lampG.add(SX.lampHalo);
        SX.lampPool = glowPool(0.07, 0xffc670, 0); SX.lampPool.position.set(0.045, 0.0012, 0.012); SX.lampG.add(SX.lampPool);
        // 摊开的书（他在看的书）
        const bk = [bx(-0.06, DESK.top + 0.0015, DESK.z0 + 0.04, 0.032, 0.003, 0.03, 0xf4f0e6, 0, 0, 0.06), bx(-0.028, DESK.top + 0.0015, DESK.z0 + 0.04, 0.032, 0.003, 0.03, 0xf4f0e6, 0, 0, -0.06), bx(-0.044, DESK.top + 0.0002, DESK.z0 + 0.04, 0.068, 0.0015, 0.034, 0x5a7a8a)];
        SX.openBook = mmMerged(bk, 0.9); RM.add(SX.openBook);
        // 笔筒
        RM.add(mmMerged([cy(DESK.x1 - 0.012, DESK.top + 0.009, DESK.z0 + 0.012, 0.006, 0.018, 0x6a7a8a), cy(DESK.x1 - 0.013, DESK.top + 0.022, DESK.z0 + 0.011, 0.0012, 0.018, 0xc8503a, 0.1), cy(DESK.x1 - 0.01, DESK.top + 0.021, DESK.z0 + 0.013, 0.0012, 0.016, 0x3a5a8a, -0.12)])); }
      // 便签板（短时记忆）：桌角一块软木板
      { const g = (SX.board = new THREE.Group()); g.position.set(BOARD.x, DESK.top + 0.004 + BOARD.h / 2 + 0.004, BOARD.z); g.rotation.order = 'YXZ'; g.rotation.set(-BOARD.tilt, BOARD.ry, 0); RM.add(g);
        const fm = mmInk(M(0x8a6a4c, 0.7)), cm = (SX.corkM = mmInk(M(0xc8a070, 0.95, { emissive: C(0x9ec4ff), emissiveIntensity: 0 })));
        mmBox(g, fm, 0, 0, -0.0015, BOARD.w + 0.006, BOARD.h + 0.006, 0.003); mmBox(g, cm, 0, 0, 0.0005, BOARD.w, BOARD.h, 0.0015);
        for (const s of [-1, 1]) { const leg = mmBox(g, fm, s * (BOARD.w / 2 - 0.006), -BOARD.h / 2 - 0.004, -0.004, 0.004, 0.012, 0.012); leg.rotation.x = 0.2; }
        mmPick(g); }
      // 钟（40 分钟）：桌上一只小圆钟，走过的那一段填上颜色
      { const g = (SX.clock = new THREE.Group()); g.position.set(DESK.x0 + 0.062, DESK.top + 0.0145, DESK.z0 + 0.016); g.rotation.y = 0.25; g.scale.setScalar(0.78); RM.add(g);
        const rim = mmInk(M(0x5a6a7a, 0.5)), face = mmInk(M(0xf6f3ea, 0.8)); const r1 = mesh(CYL, rim, g, 0, 0, 0); r1.scale.set(0.017, 0.007, 0.017); r1.rotation.x = Math.PI / 2;
        const f = mesh(new THREE.CircleGeometry(0.0145, 32), face, g, 0, 0, 0.0036); f.castShadow = false;
        const tk = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; tk.push(bx(Math.sin(a) * 0.0125, Math.cos(a) * 0.0125, 0.0039, i % 3 ? 0.0008 : 0.0014, 0.0022, 0.0004, 0x3a3e46, 0, 0, -a)); } g.add(mmMerged(tk, 0.6, true));
        SX.wedgeM = mmInk(M(LESSON_ACCENT, 0.7, { transparent: true, opacity: 0.85 })); SX.wedge = mesh(new THREE.CircleGeometry(0.0125, 2, Math.PI / 2, 0.001), SX.wedgeM, g, 0, 0, 0.0038); SX.wedge.castShadow = false; SX.wedgeV = 0;
        const hm = mmInk(M(0x2a2e36, 0.5)); SX.hand = new THREE.Group(); SX.hand.position.z = 0.0042; g.add(SX.hand); mmBox(SX.hand, hm, 0, 0.005, 0, 0.0012, 0.011, 0.0005); mesh(SPH, hm, g, 0, 0, 0.0043).scale.setScalar(0.0014);
        const legs = mesh(BOX, rim, g, 0, -0.016, -0.003); legs.scale.set(0.02, 0.004, 0.01); mmPick(g); }
      // 手机（打电话；后来放录下的内容）
      { const g = (SX.phone = new THREE.Group()), pm = mmInk(M(0x2a2e36, 0.4)); SX.phoneScr = mmInk(M(0x30363e, 0.4, { emissive: C(0xcfe0ff), emissiveIntensity: 0 }));
        mmBox(g, pm, 0, 0, 0, 0.011, 0.0018, 0.021); mmBox(g, SX.phoneScr, 0, 0.001, 0, 0.0095, 0.0006, 0.018); RM.add(g); mmPick(g); }
      // 手里的东西：笔、写要点的小卡片、杯子、面包
      { const pm = mmInk(M(0x3a5a8a, 0.5)); SX.pen = new THREE.Group(); const p1 = mesh(CYL, pm, SX.pen, 0, 0, 0); p1.scale.set(0.0012, 0.016, 0.0012); p1.rotation.x = 0.4; SX.pen.visible = false; RM.add(SX.pen); }
      // 第 3 段：一整页密密的字（passage）
      { const pm = mmInk(M(0xffffff, 0.95, { map: mmPaperTex(24, 7, { lh: 4, ink: 'rgba(40,42,50,0.8)', bg: '#f3eee2' }), transparent: true, opacity: 1 })); pm.userData.inkKeepTextures = true; SX.pageM = pm;
        SX.page = new THREE.Group(); const m = mesh(BOX, pm, SX.page, 0, 0, 0); m.scale.set(0.07, 0.095, 0.0012); SX.page.visible = false; RM.add(SX.page); mmPick(SX.page);
        SX.bits = []; const q = mmRand(17); for (let i = 0; i < 10; i++) { const bm = mmInk(M(0xf2eee4, 0.9, { transparent: true, opacity: 1 })); const b = new THREE.Mesh(new THREE.BoxGeometry(0.012 + q() * 0.008, 0.0035, 0.001), bm); b.visible = false; b.castShadow = false; RM.add(b); b.userData.q = [q(), q(), q()]; SX.bits.push(b); } }
      // 卡片
      SX.c = {};
      SX.c.b0 = mmCard(0xf3e7a8, { name: 'b0' }); SX.c.b1 = mmCard(0xcfe1ee, { name: 'b1' });
      SX.c.num = mmCard(0xf6e08a, { name: 'num', w: 0.03, h: 0.018, map: canvasTex(192, 112, (x, w, h) => { x.fillStyle = '#f6e08a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2a30'; x.font = '600 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('138 0571', w / 2, 48); x.fillText('2946', w / 2, 86); }) });
      SX.c.days = mmCard(0xf4eee0, { name: 'days' }); SX.c.years = mmCard(0xe2d2a8, { name: 'years' }); SX.c.life = mmCard(0xf0b8a8, { name: 'life', map: canvasTex(64, 96, (x, w, h) => { x.fillStyle = '#f0c4b4'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8b830'; x.beginPath(); x.arc(46, 22, 10, 0, 7); x.fill(); x.fillStyle = '#7aa0c8'; x.fillRect(12, 52, 30, 26); x.fillStyle = '#c85a4a'; x.beginPath(); x.moveTo(8, 54); x.lineTo(27, 36); x.lineTo(46, 54); x.fill(); x.fillStyle = '#7aaa5a'; x.fillRect(0, 80, w, 16); }) });          // 小时候画的房子和太阳（只有画，没有字）
      SX.c.q = mmCard(LESSON_ACCENT, { name: 'q' });
      SX.c.sum = mmCard(0xfbf8ef, { name: 'sum', map: canvasTex(64, 96, (x, w, h) => { x.fillStyle = '#fbf8ef'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0663a'; for (const [y, L] of [[24, 44], [46, 36], [68, 40]]) { x.fillRect(10, y, L, 6); } }) });          // 写着三行要点的小卡片
      SX.c.lost = mmCard(0xdfe8d4, { name: 'lost' }); SX.c.n6 = mmCard(0xbfd8c8, { name: 'n6' }); SX.c.n7 = mmCard(0xf2d48a, { name: 'n7' });
      SX.c.f = [0, 1, 2, 3].map((i) => mmCard([0xf2d48a, 0xcfe1ee, 0xf3c2b0, 0xd2e4c4][i], { name: 'f' + i, w: 0.024, h: 0.018 }));          // 第 5 段：一条胶片上的四格
      // 第 5 段：墙上的表格、图表、思维导图
      { const mk = (x, y, w, h) => { const g = new THREE.Group(); g.position.set(x, y, WALLZ + 0.003); RM.add(g); const pm = mmInk(M(0xf8f5ec, 0.9)); mmBox(g, pm, 0, 0, 0, w, h, 0.002); g.visible = false; g.scale.setScalar(0.001); return g; };
        SX.table = mk(0.143, 0.112, 0.07, 0.05); { const q = []; for (let i = 0; i < 4; i++) q.push(bx(0, -0.02 + i * 0.0133, 0.0016, 0.06, 0.0012, 0.0008, 0x3a3e46)); for (let j = 0; j < 4; j++) q.push(bx(-0.03 + j * 0.02, 0, 0.0016, 0.0012, 0.04, 0.0008, 0x3a3e46)); for (const [a, b, c] of [[0, 0, 0xf2d48a], [1, 1, 0xcfe1ee], [2, 0, 0xf3c2b0], [1, 2, 0xd2e4c4], [0, 2, 0xcfe1ee]]) q.push(bx(-0.02 + a * 0.02, 0.0133 - b * 0.0133, 0.0012, 0.018, 0.012, 0.0008, c)); SX.table.add(mmMerged(q, 0.8, true)); }
        SX.graph = mk(0.214, 0.112, 0.07, 0.05); { const q = [bx(-0.027, 0, 0.0016, 0.0014, 0.04, 0.0008, 0x3a3e46), bx(0, -0.02, 0.0016, 0.056, 0.0014, 0.0008, 0x3a3e46)]; SX.graph.add(mmMerged(q, 0.8, true)); SX.bars = [0.016, 0.026, 0.021, 0.034].map((h, i) => { const bm = mmInk(M([0x6a9ac8, 0xe0663a, 0x8ab86a, 0xe8b830][i], 0.7)); const b = mesh(BOX, bm, SX.graph, -0.017 + i * 0.013, -0.02, 0.002); b.scale.set(0.008, 0.001, 0.0016); b.userData.h = h; b.geometry = b.geometry.clone(); b.geometry.translate(0, 0.5, 0); return b; }); }
        SX.mmap = mk(0.19, 0.196, 0.11, 0.085); { SX.mmNodes = []; const cm = mmInk(M(LESSON_ACCENT, 0.6, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0 })); const ctr = mesh(new THREE.CircleGeometry(0.011, 28), cm, SX.mmap, 0, 0, 0.0016); ctr.castShadow = false; SX.mmCtr = cm;
          [[-0.034, 0.022, 0x6a9ac8], [0.034, 0.022, 0x8ab86a], [-0.034, -0.022, 0xe8b830], [0.034, -0.022, 0xc87aa8]].forEach(([x, y, c], i) => { const lm = mmInk(M(0x3a3e46, 0.6)); const br = mesh(BOX, lm, SX.mmap, x / 2, y / 2, 0.0014); br.scale.set(Math.hypot(x, y), 0.0012, 0.0006); br.rotation.z = Math.atan2(y, x); br.castShadow = false; const nm = mmInk(M(c, 0.7, { emissive: C(c), emissiveIntensity: 0 })); const n = mesh(BOX, nm, SX.mmap, x, y, 0.0018); n.scale.set(0.022, 0.012, 0.0014); n.castShadow = false; SX.mmNodes.push({ br, n, nm }); }); }
        for (const g of [SX.table, SX.graph, SX.mmap]) mmPick(g); }
      // 胶片（头上一条，四格）
      { const fm = mmInk(M(0x2a2a30, 0.6)); SX.film = new THREE.Group(); SX.film.position.set(CHAIR.x + 0.005, 0.205, -0.11); RM.add(SX.film); const st = mesh(BOX, fm, SX.film, 0, 0, -0.0012); st.scale.set(0.118, 0.026, 0.0012); const hl = []; for (let i = 0; i < 14; i++) for (const s of [-1, 1]) hl.push(bx(-0.055 + i * 0.0085, s * 0.0108, -0.0004, 0.0035, 0.0022, 0.0008, 0xe8e4da)); SX.film.add(mmMerged(hl, 0.6, true)); SX.film.visible = false; SX.film.scale.setScalar(0.001);
        SX.dot = mesh(new THREE.SphereGeometry(0.0032, 12, 10), mmInk(M(0x2a2e36, 0.5)), SX.film, 0, 0, 0.003); mmPick(SX.film); }
      // 耳机（第 5 段戴上）
      { const hm = mmInk(M(0x2e3440, 0.5)), cm = mmInk(M(0xe0663a, 0.6)); SX.phones = new THREE.Group(); const PR = 0.067 * HH; const band = mesh(new THREE.TorusGeometry(PR, 0.1 * PR, 8, 24, Math.PI), hm, SX.phones, 0, 0, 0); SX.phonesBand = band;
        for (const s of [-1, 1]) { const cup = mesh(CYL, cm, SX.phones, s * PR, -0.05 * PR, 0); cup.scale.set(0.32 * PR, 0.22 * PR, 0.32 * PR); cup.rotation.z = Math.PI / 2; }
        SX.phones.visible = false; RM.add(SX.phones); mmPick(SX.phones); }
      // 早饭：盘子里的面包和鸡蛋、一杯牛奶
      { SX.food = new THREE.Group(); SX.food.position.set(CHAIR.x + 0.004, DESK.top, DESK.z0 + 0.04); RM.add(SX.food);
        SX.plate = mmMerged([cy(0, 0.0012, 0, 0.022, 0.0024, 0xf6f4ee), bx(-0.007, 0.0048, 0.002, 0.016, 0.005, 0.014, 0xd8a868, 0, 0.3, 0), cy(0.009, 0.003, -0.004, 0.008, 0.0016, 0xfbfaf6), cy(0.009, 0.0042, -0.004, 0.0036, 0.0016, 0xf0b830)], 0.8, true); SX.food.add(SX.plate); SX.plate.raycast = THREE.Mesh.prototype.raycast;
        SX.bread = mmMerged([bx(0, 0, 0, 0.008, 0.004, 0.007, 0xd8a868)], 0.8, true); SX.bread.visible = false; RM.add(SX.bread);
        SX.glass = new THREE.Group(); SX.glass.add(mmMerged([cy(0, 0.009, 0, 0.0055, 0.018, 0xf6f4ee), cy(0, 0.0185, 0, 0.0058, 0.001, 0xdfe6ea)], 0.5, true)); SX.glass.children[0].raycast = THREE.Mesh.prototype.raycast;
        // 点画面：杯子端到嘴边时，脸和手的零件包围盒比整只杯子小，点杯子会被认成他；杯子身上放三个看不见的小方块（只管被点，不画、不挡），它们的包围盒比脸上的零件还小
        for (const y of [0.003, 0.009, 0.015]) { const pb = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); SX.glass.add(pb); pb.position.y = y; pb.scale.setScalar(0.0022); pb.raycast = () => {}; pb.userData.noFrame = true; pb.userData.noOutline = true; pb.castShadow = false; pb.receiveShadow = false; }
        RM.add(SX.glass);
        SX.food.visible = false; SX.glass.visible = false; }
      // 第 7 段：一摞书、笔记本电脑
      { SX.books = new THREE.Group(); SX.books.position.set(DESK.x0 + 0.03, DESK.top, DESK.z1 - 0.018); RM.add(SX.books); SX.books.add(mmMerged([bx(0, 0.004, 0, 0.034, 0.008, 0.024, 0x7a4a3a, 0, 0.1), bx(0.001, 0.004, 0, 0.032, 0.0066, 0.0226, 0xf0ece2, 0, 0.1), bx(0, 0.012, 0, 0.032, 0.008, 0.023, 0x3a5a7a, 0, -0.08), bx(0.001, 0.012, 0, 0.03, 0.0066, 0.0216, 0xf0ece2, 0, -0.08), bx(0, 0.0195, 0, 0.03, 0.007, 0.022, 0x5a7a4a, 0, 0.18)], 0.8, true)); SX.books.children[0].raycast = THREE.Mesh.prototype.raycast; SX.books.visible = false; SX.books.scale.setScalar(0.001);
        SX.lap = new THREE.Group(); SX.lap.position.set(-0.112, DESK.top, DESK.z0 + 0.03); SX.lap.rotation.y = Math.PI - 1.0; RM.add(SX.lap); const lm = mmInk(M(0x9aa0a8, 0.5)); mmBox(SX.lap, lm, 0, 0.0015, 0, 0.04, 0.003, 0.026);
        SX.lid = new THREE.Group(); SX.lid.position.set(0, 0.003, -0.012); SX.lap.add(SX.lid); mmBox(SX.lid, lm, 0, 0.013, 0, 0.04, 0.026, 0.0022); SX.lapScr = mmInk(M(0x2a3038, 0.4, { emissive: C(0xcfe0ff), emissiveIntensity: 0 })); mmBox(SX.lid, SX.lapScr, 0, 0.013, 0.0013, 0.036, 0.022, 0.0006);
        SX.lap.visible = false; SX.lap.scale.setScalar(0.001); mmPick(SX.lap); }
      // 人：他（主角）、同学
      SX.hero = mmPerson(HH, { fringe: true });
      SX.friend = mmPerson(HH * 0.96, { woman: true, tail: true, hair: 0x2a1c14 });
      { const L0 = 0.126, W0 = (BED.z1 - BED.z0) + 0.016, geo = new THREE.PlaneGeometry(L0, W0, 30, 16); geo.rotateX(-Math.PI / 2); geo.translate(L0 / 2, 0, 0);          // 被子：一层软的盖被，盖在身上鼓起来、两边垂下床沿，靠胸口那头翻出一道白边（不是方盒子：方盒子像棺材）
        const P = geo.attributes.position, col = new Float32Array(P.count * 3), cB = C(0x8aa0b8), cW = C(0xece8de), zc = 0.006;          /* 身子躺在床中线偏外一点（和 LIE.z 一致） */
        for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), dz = Math.abs(z - zc), over = Math.max(0, Math.abs(z) - (BED.z1 - BED.z0) / 2);
          const ramp = THREE.MathUtils.smoothstep(x, 0, 0.012), bump = 0.019 * (1 - THREE.MathUtils.smoothstep(dz, 0.012, 0.04)) * ramp;
          P.setY(i, BED.top + 0.0055 + bump - over * 2.2 + 0.001 * Math.sin(x * 160 + z * 90)); const c = x > L0 - 0.014 ? cW : cB; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
        SX.blanket = new THREE.Mesh(geo, mmInk(M(0xffffff, 0.9, { vertexColors: true, side: THREE.DoubleSide }))); SX.blanket.visible = false; SX.blanket.castShadow = true; SX.blanket.receiveShadow = true; SX.blanket.raycast = () => {}; RM.add(SX.blanket); }
      SX.slotHalo = glowHalo(0.028, 0xffd896, 0); RM.add(SX.slotHalo);          // 书架上空着、等着的那一格
      // 颜色槽：folk = 他；bal = 便签板；chopin = 书架
      ACT.folk.mats.push(...SX.hero.mats); ACT.bal.mats.push(SX.corkM); ACT.chopin.mats.push(SX.shelfM);
      RM.traverse((m) => { m.userData.noFrame = true; });
    };
    // 旧卡片放到位置上（neat：0 乱放，1 排整齐）
    const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(CARD.w, CARD.h, CARD.t);
    function mmRowsPlace() {
      for (const R of SX.rows) { R.list.forEach(([c, j], i) => { const S2 = mmSlot(R.r, c, j, SX.neat); _q.setFromEuler(S2.r); _m4.compose(S2.p, _q, _s); R.im.setMatrixAt(i, _m4); }); R.im.instanceMatrix.needsUpdate = true; R.im.computeBoundingSphere(); }
    }
    const ensurePaper = () => {};

    // ═════ 每一段开头世界的样子（直接跳到这一段时用；前面几段做完的样子） ═════
    const mmSlotOf = (k, neat) => { const [r, c, j] = SLOT[k]; return mmSlot(r, c, j, neat); };
    const mmBoardSpots = { b0: [-0.33, 0.24, -0.12], b1: [-0.15, 0.28, 0.1], num: [0.22, -0.12, 0.05], q: [-0.2, -0.16, 0.06], n6: [0.25, 0.16, -0.08], n7: [0.08, -0.24, 0.04] };
    const mmOnBoard = (K, key, inst) => { const [u, v, rz] = mmBoardSpots[key]; mmCardSet(K, mmBoardAt(u, v), new THREE.Euler(-BOARD.tilt, BOARD.ry, rz, 'YXZ'), inst); K.g.rotation.order = 'YXZ'; K.rot.order = 'YXZ'; };
    const mmOnShelf = (K, key, neat, inst) => { const S2 = mmSlotOf(key, neat); mmCardSet(K, S2.p, S2.r, inst); K.g.rotation.order = 'XYZ'; K.rot.order = 'XYZ'; };
    const PK = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'], NO = (k) => PK.indexOf(k) + 1;
    const mmState = (key, inst) => {
      const n = NO(key), c = SX.c, neat = n >= 7 ? 1 : 0;
      SX.neat = SX.neatTo = neat; mmRowsPlace();
      for (const K of SX.cards) { K.fly = null; K.glowTo = 0; K.pulse = 0; if (inst) K.glow = 0; K.fadeTo = 0; if (inst) K.fade = 0; K.wob = 0; }
      // 便签板
      for (const k of ['b0', 'b1']) { mmOnBoard(c[k], k, inst); mmCardOn(c[k], n <= 5, inst); }
      mmOnBoard(c.num, 'num', inst); mmCardOn(c.num, false, inst);
      if (n >= 6) mmOnShelf(c.q, 'q', neat, inst); else mmOnBoard(c.q, 'q', inst); mmCardOn(c.q, n >= 3, inst);
      if (n >= 7) mmOnShelf(c.n6, 'n6', neat, inst); else mmOnBoard(c.n6, 'n6', inst); mmCardOn(c.n6, n >= 7, inst);
      mmOnBoard(c.n7, 'n7', inst); mmCardOn(c.n7, false, inst);
      // 书架上的几张
      for (const k of ['days', 'years', 'life', 'lost']) { mmOnShelf(c[k], k, neat, inst); mmCardOn(c[k], true, inst); }
      c.lost.fadeTo = n >= 5 ? 1 : 0; if (inst) c.lost.fade = c.lost.fadeTo;
      mmOnShelf(c.sum, 'sum', neat, inst); mmCardOn(c.sum, n >= 4, inst); c.sum.glowTo = n >= 5 ? 0.35 : 0; if (inst) c.sum.glow = c.sum.glowTo;
      for (const f of c.f) mmCardOn(f, false, inst);
      // 墙上的图
      for (const g of [SX.table, SX.graph, SX.mmap]) { g.userData.kTo = n >= 6 ? 1 : 0; if (inst) { g.userData.k = g.userData.kTo; } }
      for (const b of SX.bars) { b.userData.kTo = n >= 6 ? 1 : 0; if (inst) b.userData.k = b.userData.kTo; }
      SX.mmLit = n >= 6 ? 4 : 0; SX.mmGlow = 0;
      SX.filmTo = 0; if (inst) SX.filmK = 0;
      // 钟
      SX.wedgeTo = n >= 5 ? 40 : 0; if (inst) SX.wedgeV = SX.wedgeTo;
      // 书架发光
      for (const R of SX.rows) { R.glowTo = n >= 7 ? 0.5 : 0; if (inst) R.glow = R.glowTo; }
      SX.shelfGlowTo = 0; SX.boardGlowTo = 0;
      // 灯、天色
      SX.lampTo = n <= 6 ? 1 : 0; if (inst) SX.lampK = SX.lampTo;
      mood('day', inst ? 50 : 1.2);
      // 桌上的东西
      if (inst) { SX.page.visible = false; for (const b of SX.bits) b.visible = false; } else { const pg = SX.page.visible, bs = SX.bits.filter((b) => b.visible), o0 = SX.pageM.opacity; if (pg || bs.length) mmTw(0.45, (k) => { SX.pageM.opacity = o0 * (1 - k); for (const b of bs) b.material.opacity = Math.min(b.material.opacity, 1 - k); if (k >= 1) { SX.page.visible = false; for (const b of bs) b.visible = false; } }); }
      SX.food.visible = n >= 7; SX.foodK = n >= 7 ? 1 : 0; SX.glass.visible = n >= 7; if (n >= 7) { SX.glass.position.set(CHAIR.x + 0.04, DESK.top, DESK.z0 + 0.036); SX.glass.rotation.set(0, 0, 0); RM_add(SX.glass); }
      SX.bread.visible = false; SX.pen.visible = false; SX.openBook.visible = n !== 7; SX.openBook.scale.setScalar(1);
      for (const g of [SX.books, SX.lap]) { g.userData.kTo = 0; if (inst) g.userData.k = 0; } SX.lid.rotation.x = 0.5 - Math.PI / 2; SX.lapScr.emissiveIntensity = 0;
      mmPhoneDesk(); SX.phoneScr.emissiveIntensity = 0;
      if (n >= 6) mmPhonesDesk(); else SX.phones.visible = false;
      SX.blanket.visible = false;
      // 人
      const H = SX.hero; H.lie = null; H.arms = [null, null]; H.twistTo = 0; H.lookTo = 0; poseSet(H, {}); setFace(H, n >= 7 ? 'smile' : 'neutral');
      if (n === 7) { mmStand(H, ...SPOT.run, [0, 1]); H.sit = H.sitTo = 0; } else mmSitNow(H);
      if (inst || !H.root.visible) { H.root.visible = true; H.ps = inst ? 0.001 : H.ps; mmIn(H, inst ? 0.6 : 0.2); }
      const Fr = SX.friend; if (Fr.root.visible) { Fr.arms = [null, null]; mmGo(Fr, [[...SPOT.friendIn]], 1.2, 0, { then: (F) => mmOut(F) }); poseSet(Fr, {}); } else { Fr.root.visible = false; }
    };
    const mmPhoneDesk = () => { RM_add(SX.phone); SX.phone.position.set(DESK.x1 - 0.038, DESK.top + 0.001, DESK.z1 - 0.016); SX.phone.rotation.set(0, 0.4, 0); };
    const mmPhonesDesk = () => { RM_add(SX.phones); SX.phones.visible = true; SX.phones.scale.setScalar(0.75); SX.phones.position.set(DESK.x1 - 0.06, DESK.top + 0.004, DESK.z1 - 0.02); SX.phones.rotation.set(-Math.PI / 2 + 0.25, 0, 0.6); };
    const RM_add = (o) => { if (o.parent !== SX.RM) { SX.RM.add(o); } };
    const mmPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.ps = 1; F.pop = null; F.mv = null; F.walking = false; F.yaw = null; poseSet(F, {}); F.lookTo = 0; F.pk = {}; F.arms = [null, null]; F.sit = F.sitTo = 0; F.twist = F.twistTo = 0; F.lie = null; F.nod = 0; F.run = 0; F.root.rotation.set(0, 0, 0); };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) mmPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tws.length = 0; SX.on = CUR; SX.prev = null; SX.vz = null; SX.lastRead = null;
      Object.assign(SX, { slotGlow: null, slotK: 0, pathT: -1, shelfGlow: 0, shelfGlowTo: 0, boardGlow: 0, boardGlowTo: 0, lampK: 1, lampTo: 1, filmK: 0, filmTo: 0, filmT: 0, beat: 0, beatK: 0, runK: 0 });
      mmState('p1', true); for (const F of SX.all) { F.root.visible = false; F.pop = null; } SX.pops.clear();
      for (const K of SX.cards) { K.k = 0; K.g.visible = false; K.g.scale.setScalar(0.001); }
    };
    const KEEP = {};
    const sceneTo = (key) => {          // 换段：同一间书房，不收
      const prev = SX.on; SX.on = key; SX.prev = prev; SX.fwd = !!prev && NO(key) === NO(prev) + 1;
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const mmFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = mmFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    // 一段的开头：接着往下读时世界已经是这个样子；跳着读时摆到这一段开头的样子
    const mmEnter = (key) => {
      G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0;
      const up = SX.pc.to > 0; if (!up) rise(SX.pc, 0);
      if (!(SX.fwd && up)) mmState(key, !up);
      SX.fwd = false;
    };
    // ── 声音：卡片进书架时轻轻一声；拨号；钟到点
    const mmSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const tone = (f, at, dur, type = 'sine', g0 = 0.04) => { const o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); gn.gain.setValueAtTime(0.0001, t0 + at); gn.gain.exponentialRampToValueAtTime(g0, t0 + at + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur); o.connect(gn).connect(SND.out); o.start(t0 + at); o.stop(t0 + at + dur + 0.05); };
      if (kind === 'in') { tone(1046, 0, 0.5, 'sine', 0.03); tone(1568, 0.07, 0.6, 'sine', 0.02); }
      else if (kind === 'dial') [0, 0.12, 0.24, 0.36, 0.48].forEach((a, i) => tone([941, 852, 770, 941, 697][i], a, 0.08, 'sine', 0.02));
      else if (kind === 'ding') { tone(1318, 0, 0.7, 'triangle', 0.03); tone(1318, 0.35, 0.7, 'triangle', 0.025); }
    };
    // ── 卡片的几种动作
    const SHELFUP = (K, key, dur = 0.9, o = {}) => { const S2 = mmSlotOf(key, SX.neat); K.g.rotation.order = 'XYZ'; K.rot.order = 'XYZ'; mmFly(K, S2.p, S2.r, dur, { arc: 0.09, ...o, then: () => { K.at.copy(S2.p); K.rot.copy(S2.r); K.pulse = 1; mmSnd('in'); o.then?.(); } }); };
    const mmGlow = (K, v = 1) => { K.pulse = 1; K.pulseA = v; };
    const mmShelfPulse = (v = 1) => { SX.shelfPulse = 1; SX.shelfPulseA = v; };
    const mmHeroLookBack = (on, x = 0.09) => { const H = SX.hero; if (on) { H.twistTo = x > CHAIR.x ? -0.75 : 0.75; H.lookTo = x > CHAIR.x ? 1.0 : -1.0; } else { H.twistTo = 0; H.lookTo = 0; } };
    const mmStandUp = (F, pts, dur, d = 0, o = {}) => { F.sitTo = 0; mmGo(F, pts, dur, d + 0.35, o); };
    const mmSitDown = (F, d = 0) => { mmGo(F, [[CHAIR.x + 0.06, CHAIR.z], [CHAIR.x, CHAIR.z]], 0.5, d, { then: (G2) => { G2.root.rotation.y = G2.root.rotation.y; G2.yaw = 0; G2.sitTo = 1; } }); };

    const PX = {
      p1: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => mmV(-0.07, 0.26, SHF.z) },
        beats: [
          { at: 0, run: () => { mmEnter('p1'); const H = SX.hero; poseSet(H, { hold: 0.6, bow: 0.4 }); look('folk', () => mmHead(SX.hero), { ang: 0.5, I: 0.7 }); } },          // 书房：他坐在书桌前看书
          { at: 4, run: () => { const H = SX.hero; poseSet(H, { hold: 0.3 }); exprTo(H, 'listen'); SX.shelfGlowTo = 0.6; SX.boardGlowTo = 0.6; look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); } },          // improve your memory：书架和便签板一起亮
          { at: 4, run: () => auto2('folk', 'improve your memory') },
          { at: 7, run: () => { SX.shelfGlowTo = 0; SX.boardGlowTo = 0; } },
          { at: 14, run: () => { exprTo(SX.hero, 'focus'); } },
          { at: 15, run: () => { SX.pathT = 0; SX.boardGlowTo = 0.5; look('chopin', () => mmV(0.0, 0.17, -0.14), { ang: 1.1, I: 0.8 }); } },          // how memory works：一串光从便签板飘到书架
          { at: 15, run: () => auto2('chopin', 'how memory works') },
          { at: 17, run: () => { SX.shelfGlowTo = 0.45; SX.boardGlowTo = 0; exprTo(SX.hero, 'neutral'); } },
        ],
        tableau: Array(2).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => mmV(-0.07, 0.26, SHF.z) },
        beats: [
          { at: 0, run: () => { mmEnter('p2'); poseSet(SX.hero, { hold: 0.3 }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.6 }); } },
          { at: 7, run: () => { SX.boardGlowTo = 1; look('bal', () => toTH(SX.board, 0, 0, 0), { ang: 0.35, I: 1.0 }); } },          // short-term memory：便签板亮
          { at: 7, run: () => auto2('bal', 'short-term memory') },
          { at: 10, run: () => { SX.boardGlowTo = 0; SX.shelfGlowTo = 1; look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 1.0 }); } },          // long-term memory：书架亮
          { at: 10, run: () => auto2('chopin', 'long-term memory') },
          { at: 12, run: () => { SX.shelfGlowTo = 0; SX.boardGlowTo = 0.6; look('bal', () => toTH(SX.board, 0, 0, 0), { ang: 0.35, I: 0.9 }); } },
          { at: 17, run: () => { SX.boardGlowTo = 0; } },
          { at: 28, run: () => { const K = SX.c.num; mmOnBoard(K, 'num', true); K.k = 0.001; mmCardOn(K, true); K.glowTo = 0.5; } },          // phone numbers：便签上写着一个电话号码
          { at: 28, run: () => auto2('bal', 'phone numbers') },
          { at: 34, run: () => { const H = SX.hero; mmArm(H, 1, () => toTH(SX.phone, 0, 0, 0), poseV(1, -1, 0.3)); mmTw(0.3, () => {}, 0.25, () => { mmHold(SX.phone, H, 1, 0, -0.04, 0.012, 0.1, 0, Math.PI / 2); H.arms[1] = null; poseSet(H, { phone: 1 }); SX.phoneScr.emissiveIntensity = 0.8; mmSnd('dial'); }); H.lookTo = 0.25; } },          // make a phone call：拿起手机，看着号码拨出去
          { at: 37, run: () => { const H = SX.hero; mmTw(0.3, () => {}, 0.35, () => { poseSet(H, { hold: 0.3 }); mmPhoneDesk(); SX.phoneScr.emissiveIntensity = 0; H.lookTo = 0; }); SX.c.num.glowTo = 0; SX.c.num.fadeTo = 1; mmTw(0.01, () => {}, 0.85, () => mmCardOn(SX.c.num, false)); } },          // 打完了：号码淡掉
          { at: 38, run: () => { SX.shelfGlowTo = 0.4; look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); } },
          { at: 43, run: () => { SX.shelfGlowTo = 0.15; } },
          { at: 47, run: () => { mmGlow(SX.c.days); SX.c.days.glowTo = 0.6; look('chopin', () => SX.c.days.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // days
          { at: 48, run: () => { SX.c.days.glowTo = 0.3; mmGlow(SX.c.years); SX.c.years.glowTo = 0.6; look('chopin', () => SX.c.years.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // years
          { at: 50, run: () => { SX.c.years.glowTo = 0.3; mmGlow(SX.c.life); SX.c.life.glowTo = 0.7; look('chopin', () => SX.c.life.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // or even a lifetime：小时候的那一张
          { at: 50, run: () => auto2('chopin', 'even a lifetime') },
          { at: 53, run: () => { SX.c.life.glowTo = 0; SX.c.days.glowTo = 0; SX.c.years.glowTo = 0; SX.shelfGlowTo = 0; exprTo(SX.hero, 'listen'); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },
          { at: 63, run: () => { const K = SX.c.q; mmOnBoard(K, 'q', false); K.g.position.copy(K.at).add(mmV(0, 0.03, 0.02)); K.g.rotation.copy(K.rot); K.k = 0.001; mmCardOn(K, true); K.glowTo = 0.6; look('folk', () => SX.c.q.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // what you learn：一张新卡片落到便签板上
          { at: 63, run: () => auto2('folk', 'what you learn') },
          { at: 66, run: () => { const K = SX.c.q, S2 = mmSlotOf('q', 0); SX.slotGlow = 'q'; mmFly(K, S2.p, S2.r, 1.2, { arc: 0.12, stop: 0.42, wob: 1 }); SX.hero.lookTo = 0.0; poseSet(SX.hero, { hold: 0.3, up: 0.3 }); look('chopin', () => SX.c.q.g.position.clone(), { ang: 0.6, I: 1.0 }); } },          // enters your long-term memory：往书架飞，停在半路——问题还没回答
          { at: 66, run: () => auto2('chopin', 'enters your long-term memory') },
          { at: 70, run: () => { const K = SX.c.q; SX.slotGlow = null; K.wob = 0; mmOnBoard(K, 'q', false); mmFly(K, K.at, K.rot, 0.8, { arc: 0.02 }); K.glowTo = 0; poseSet(SX.hero, { hold: 0.3 }); exprTo(SX.hero, 'neutral'); } },          // 先回到便签板上
          { at: 85, run: () => { mmShelfPulse(1); look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); exprTo(SX.hero, 'smile'); } },          // great results：书架亮一下
          { at: 87, run: () => { poseSet(SX.hero, { hold: 0.7, lean: 0.4, bow: 0.4 }); exprTo(SX.hero, 'focus'); look('folk', () => mmHead(SX.hero), { ang: 0.5, I: 0.7 }); } },          // Let’s take a look：他凑近书
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => SX.page.position.clone().add(mmV(0, 0.06, 0)), chopin: () => mmV(-0.07, 0.26, SHF.z) },
        beats: [
          { at: 0, run: () => { mmEnter('p3'); poseSet(SX.hero, { hold: 0.4 }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },
          { at: 1, run: () => { const H = SX.hero; poseSet(H, { hold: 0.2, up: 0.15 }); exprTo(H, 'focus'); const P = SX.page; P.visible = true; P.scale.setScalar(1); P.position.set(-0.115, 0.24, -0.06); P.rotation.set(-0.2, 0.55, 0.05); SX.pageM.opacity = 1; SX.pageM.color.setRGB(1, 1, 1); mmTw(1.0, (k) => { const e = ease(k); P.position.set(-0.115, 0.24 - 0.11 * e, -0.06 + 0.005 * e); P.rotation.set(-0.2 * (1 - e) - 0.12 * e, 0.55, 0.05 * (1 - e)); }); look('folk', () => mmV(-0.1, 0.11, -0.07), { ang: 0.8, I: 0.9 }); } },          // pay attention：一整页密密的字落下来，他坐直了看
          { at: 1, run: () => auto2('folk', 'pay attention') },
          { at: 6, run: () => { SX.bits.forEach((b, i) => { const q = b.userData.q; b.visible = true; b.material.opacity = 1; const a = SX.page.position.clone().add(mmV((q[0] - 0.5) * 0.05, (q[1] - 0.5) * 0.07, 0.012)), m = a.clone().add(mmV(0.04 + q[2] * 0.06, 0.02 + 0.03 * q[0], 0.03)), z = mmV(-0.15 + q[1] * 0.07, DESK.top + 0.002, DESK.z0 + 0.012 + q[2] * 0.055);
                mmTw(1.4, (k) => { const e = k; const p1 = a.clone().lerp(m, Math.min(1, e * 2)); const p = e < 0.5 ? p1 : m.clone().lerp(z, (e - 0.5) * 2); b.position.copy(p); b.rotation.set(e * 4 * q[0], e * 3, e * 5 * q[1]); b.material.opacity = 1 - 0.35 * ss(0.55, 1, e); }, i * 0.08); }); look('folk', () => mmV(-0.06, 0.12, -0.04), { ang: 1.0, I: 0.8 }); } },          // fail to remember all the details：细节一小片一小片掉下去
          { at: 9, run: () => { exprTo(SX.hero, 'sad'); } },
          { at: 13, run: () => { mmTw(0.5, (k) => { for (const b of SX.bits) { b.material.opacity = 0.65 * (1 - k); if (k >= 1) b.visible = false; } }); const H = SX.hero; exprTo(H, 'focus'); poseSet(H, { bow: 0.5, lean: 0.25 }); mmHold(SX.pen, H, 1, 0, -0.035, 0.01, 0.5, 0, 0); const K = SX.c.sum; K.fly = null; K.g.rotation.order = 'XYZ'; K.rot.order = 'XYZ'; mmCardSet(K, mmV(0.001, DESK.top + 0.0012, DESK.z0 + 0.04), new THREE.Euler(-Math.PI / 2 + 0.25, 0, 0.2), true); K.k = 0.001; mmCardOn(K, true); K.mat.map.offset.set(0, 0); SX.sumLines = 0; SX.sumTo = 0; mmArm(H, 1, () => SX.c.sum.g.position.clone().add(mmV(0.004 + 0.003 * Math.sin(SX.wT * 14), 0.01, 0.006 * Math.sin(SX.wT * 7))), poseV(1, -1, 0.2)); SX.writing = true; look('folk', () => SX.c.sum.g.position.clone(), { ang: 0.4, I: 1.0 }); } },          // taking notes：拿起笔，在一张小卡片上写
          { at: 14, run: () => auto2('folk', 'taking notes') },
          { at: 19, run: () => { SX.c.sum.glowTo = 0.6; } },          // key points：卡片上三行要点
          { at: 19, run: () => auto2('folk', 'key points') },
          { at: 21, run: () => { const H = SX.hero; SX.writing = false; mmArmOff(H, 1); SX.pen.visible = false; poseSet(H, { hold: 0.3 }); exprTo(H, 'neutral'); SX.c.sum.glowTo = 0.3; } },
          { at: 28, run: () => { const K = SX.c.sum; K.glowTo = 0.8; SHELFUP(K, 'sum', 0.85); look('chopin', () => SX.c.sum.g.position.clone(), { ang: 0.5, I: 1.0 }); exprTo(SX.hero, 'smile'); } },          // a summary：小卡片飞上书架，留下来
          { at: 28, run: () => auto2('chopin', 'a summary') },
          { at: 30, run: () => { const P = SX.page, a = P.position.clone(), r0 = P.rotation.clone(); SX.c.sum.glowTo = 0.2; mmTw(1.4, (k) => { const up = ease(clamp01(k / 0.4)), dn = ease(clamp01((k - 0.62) / 0.38)), e = up * (1 - dn), bump = k > 0.4 && k < 0.66 ? Math.sin((k - 0.4) / 0.26 * Math.PI * 3) : 0; P.position.set(a.x + 0.035 * e, a.y + 0.075 * e, a.z - 0.05 * e - 0.004 * bump); P.rotation.set(r0.x, r0.y - 0.45 * e, r0.z + 0.07 * bump); SX.pageM.color.setRGB(1, 1, 1).lerp(C(0xa4a6a8), dn); }); look('bal', () => SX.page.position.clone(), { ang: 0.6, I: 0.9 }); } },          // than every word in a passage：整页往书架凑，太大放不下，又灰灰地落回桌上
          { at: 31, run: () => auto2('bal', 'every word in a passage') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p4: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => SX.c.sum.g.position.clone().add(mmV(0, 0.04, 0)) },
        beats: [
          { at: 0, run: () => { mmEnter('p4'); poseSet(SX.hero, { hold: 0.3 }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },
          { at: 1, run: () => { mmHeroLookBack(true); mmTw(0.5, () => {}, 0.25, () => { mmGlow(SX.c.sum, 1); SX.c.sum.glowTo = 0.5; }); look('chopin', () => SX.c.sum.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // use it：他回头看一眼，那张卡片亮了
          { at: 1, run: () => auto2('chopin', 'use it or lose it') },
          { at: 3, run: () => { mmHeroLookBack(false); SX.c.lost.fadeTo = 1; look('chopin', () => SX.c.lost.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // or lose it：没人碰的那张卡片褪色
          { at: 9, run: () => { mmHeroLookBack(true); mmTw(0.4, () => {}, 0.2, () => { mmGlow(SX.c.sum, 1); SX.c.sum.glowTo = 0.6; SX.sumDeep = (SX.sumDeep || 0) + 1; }); look('chopin', () => SX.c.sum.g.position.clone(), { ang: 0.3, I: 1.0 }); } },          // The more you review：又回头看一次，卡片亮一次、往里推深一点
          { at: 9, run: () => auto2('folk', 'review what you learn') },
          { at: 12, run: () => { mmHeroLookBack(false); } },
          { at: 14, run: () => { mmHeroLookBack(true); mmTw(0.4, () => {}, 0.2, () => { mmGlow(SX.c.sum, 1); SX.c.sum.glowTo = 0.75; SX.sumDeep = (SX.sumDeep || 0) + 1; }); } },          // the more likely：再看一次，更亮
          { at: 15, run: () => auto2('chopin', 'the more likely') },
          { at: 17, run: () => { mmHeroLookBack(false); SX.c.sum.glowTo = 0.6; exprTo(SX.hero, 'smile'); } },          // remember it：它稳稳地亮在书架上
          { at: 21, run: () => { SX.c.sum.glowTo = 0.35; const H = SX.hero; poseSet(H, { bow: 0.7, lean: 0.35, think: 0.7 }); exprTo(H, 'sad'); look('folk', () => mmHead(SX.hero), { ang: 0.5, I: 0.9 }); } },          // wear out your brain：他累得趴下来，托着头
          { at: 28, run: () => { const H = SX.hero; poseSet(H, { hold: 0.5, bow: 0.4 }); exprTo(H, 'focus'); SX.wedgeV = 0; SX.wedgeTo = 0; mmTw(1.6, (k) => { SX.wedgeV = 40 * ease(k); }, 0.4); look('folk', () => toTH(SX.clock, 0, 0, 0), { ang: 0.3, I: 1.0 }); } },          // Try studying for 40 minutes：钟上 40 分钟一点点填满
          { at: 29, run: () => auto2('folk', 'studying for 40 minutes') },
          { at: 33, run: () => { SX.wedgeTo = 40; mmSnd('ding'); } },
          { at: 35, run: () => { const H = SX.hero; poseSet(H, { reach: 1, back: 0.35 }); exprTo(H, 'joy'); mmTw(0.01, () => {}, 0.5, () => { H.lookTo = 0.9; }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.8 }); } },          // take a break：伸个懒腰，看看窗外
          { at: 35, run: () => auto2('folk', 'take a break') },
          { at: 38, run: () => { const H = SX.hero; poseSet(H, { hold: 0.3 }); H.lookTo = 0; exprTo(H, 'neutral'); } },
          { at: 42, run: () => { SX.c.q.glowTo = 0.5; mmGlow(SX.c.q, 0.8); } },          // review information：便签板上那张卡片
          { at: 43, run: () => { const Fr = SX.friend; mmStand(Fr, ...SPOT.friendIn, [SPOT.friend[0], SPOT.friend[1]]); Fr.ps = 0.001; mmIn(Fr); mmGo(Fr, [SPOT.friend], 1.1, 0, { then: (F) => { mmTurn(F, CHAIR.x, CHAIR.z); poseSet(F, { talk: 1 }); exprTo(F, 'smile'); } }); look('folk', () => mmV(0.06, 0.1, -0.07), { ang: 1.0, I: 0.8 }); } },          // discussing it with others：同学走过来
          { at: 44, run: () => { const H = SX.hero; poseSet(H, { talk: 1, hold: 0.2 }); H.lookTo = 0.7; exprTo(H, 'smile'); mmGlow(SX.c.q, 1); } },
          { at: 50, run: () => { const H = SX.hero; poseSet(H, { point: 1 }); H.pointT = SX.c.q.g.position.clone(); H.lookTo = 0.55; poseSet(SX.friend, {}); SX.friend.nod = 1.4; SX.friend.lookTo = 0.35; mmTw(0.01, () => {}, 0.3, () => { mmGlow(SX.c.q, 1); SX.c.q.glowTo = 0.8; }); look('folk', () => SX.c.q.g.position.clone(), { ang: 0.5, I: 1.0 }); } },          // teaching others：他指着卡片讲，同学点头，卡片又亮
          { at: 50, run: () => auto2('folk', 'teaching others') },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p5: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => mmV(0.19, 0.27, WALLZ) },
        beats: [
          { at: 0, run: () => { mmEnter('p5'); const H = SX.hero; poseSet(H, { hold: 0.3 }); H.lookTo = 0; SX.c.q.glowTo = 0; look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },
          { at: 5, run: () => { exprTo(SX.hero, 'listen'); } },
          { at: 10, run: () => { [['b0', SX.table], ['b1', SX.graph]].forEach(([k, g], i) => { const K = SX.c[k]; K.g.rotation.order = 'XYZ'; K.rot.order = 'XYZ'; mmFly(K, g.position.clone().add(mmV(0, 0, 0.004)), new THREE.Euler(0, 0, 0), 0.9, { d: i * 0.15, arc: 0.06, then: () => { mmCardOn(K, false); } }); }); look('chopin', () => mmV(0.19, 0.16, WALLZ), { ang: 1.0, I: 0.9 }); } },          // Create images：便签板上的卡片飞到墙上
          { at: 14, run: () => { SX.table.userData.kTo = 1; } },          // tables
          { at: 15, run: () => { SX.graph.userData.kTo = 1; for (const b of SX.bars) b.userData.kTo = 1; } },          // graphs：柱子一根根长起来
          { at: 17, run: () => { SX.mmap.userData.kTo = 1; SX.mmLit = 0; } },          // mind maps
          { at: 17, run: () => auto2('chopin', 'mind maps') },
          { at: 20, run: () => { for (let i = 0; i < 4; i++) mmTw(0.01, () => {}, i * 0.18, () => { SX.mmLit = i + 1; }); SX.mmGlow = 1; } },          // to organize information：思维导图一枝枝亮起来
          { at: 25, run: () => { const H = SX.hero; poseSet(H, { hold: 0.2, up: 0.3 }); SX.filmTo = 1; SX.filmT = 0; SX.film.visible = true; look('folk', () => SX.film.position.clone(), { ang: 0.6, I: 0.9 }); } },          // create a story with information：头上出现一条胶片
          { at: 27, run: () => { SX.c.f.forEach((K, i) => { mmCardSet(K, SX.film.position.clone().add(mmV(-0.042 + i * 0.028, 0, 0.0015)), new THREE.Euler(0, 0, 0), true); K.k = 0.001; mmTw(0.01, () => {}, i * 0.12, () => mmCardOn(K, true)); }); } },
          { at: 31, run: () => { exprTo(SX.hero, 'focus'); SX.filmRun = true; SX.filmT = 0; } },          // view it in your mind like a film：闭上眼，四格一格格亮，像在放电影
          { at: 31, run: () => auto2('chopin', 'like a film') },
          { at: 40, run: () => { SX.filmTo = 0; SX.filmRun = false; for (const K of SX.c.f) mmCardOn(K, false); exprTo(SX.hero, 'neutral'); poseSet(SX.hero, { hold: 0.3 }); } },
          { at: 49, run: () => { const H = SX.hero; SX.phones.visible = true; RM_add(SX.phones); mmTw(0.5, (k) => { const e = ease(k); SX.phones.scale.setScalar(Math.max(0.001, e)); }, 0, () => { H.head.add(SX.phones); SX.phones.position.set(0, 0.012 * H.H, -0.004 * H.H); SX.phones.rotation.set(0, 0, 0); SX.phones.userData.s = 1; }); SX.phoneScr.emissiveIntensity = 0.7; exprTo(H, 'focus'); SX.beat = 1; look('folk', () => mmHead(SX.hero), { ang: 0.5, I: 0.9 }); } },          // listening to recorded information：戴上耳机听，便签板上的卡片跟着节奏亮
          { at: 49, run: () => auto2('folk', 'listening') },
          { at: 55, run: () => { SX.beat = 0; SX.c.q.glowTo = 0.8; SHELFUP(SX.c.q, 'q', 0.6); look('chopin', () => SX.c.q.g.position.clone(), { ang: 0.5, I: 1.0 }); exprTo(SX.hero, 'smile'); } },          // can be very effective：卡片飞上书架
        ],
        tableau: Array(5).fill(() => {}),
      },
      p6: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => mmV(-0.07, 0.26, SHF.z) },
        beats: [
          { at: 0, run: () => { mmEnter('p6'); const H = SX.hero; poseSet(H, { hold: 0.3 }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },
          { at: 4, run: () => { mmShelfPulse(0.8); } },          // boost your memory
          { at: 5, run: () => { const ph = SX.phones; if (ph.parent !== SX.hero.head) return; ph.userData.s = 0; mmTw(0.35, (k) => { ph.scale.setScalar(Math.max(0.001, 1 - ease(k))); }); mmTw(0.35, (k) => { ph.scale.setScalar(Math.max(0.001, 0.75 * ease(k))); }, 0.35, () => { mmPhonesDesk(); ph.scale.setScalar(0.001); }); } },          // 第 5 段戴着的耳机：站起来睡觉以前先摘下来放回桌上（接着读和跳着读到这一段，桌上都是这个样子）
          { at: 7, run: () => { const H = SX.hero; exprTo(H, 'neutral'); mmStandUp(H, [[0.1, CHAIR.z], [0.13, -0.1], SPOT.bedSide], 0.9, 0, { then: (F) => { mmLie(F); } }); look('folk', () => mmV(0.24, 0.06, -0.03), { ang: 1.0, I: 0.8 }); } },          // Sleep well：入夜，他走到床边躺下
          { at: 8, run: () => auto2('folk', 'staying healthy') },
          { at: 10, run: () => { mood('night', 1.4); SX.lampTo = 0; } },          // Sleep well：入夜
          { at: 12, run: () => { SX.neatTo = 1; SX.nightGlow = 1; look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); } },          // While you sleep, your brain organizes your memories：书架上的卡片自己排整齐
          { at: 17, run: () => auto2('chopin', 'organizes your memories') },
          { at: 20, run: () => { const H = SX.hero; exprTo(H, 'sad'); SX.toss = 1; } },          // Bad sleep：他翻来覆去
          { at: 26, run: () => { const K = SX.c.n6; mmOnBoard(K, 'n6', true); K.k = 0.001; mmCardOn(K, true); K.glowTo = 0.4; look('bal', () => SX.c.n6.g.position.clone(), { ang: 0.4, I: 0.9 }); } },          // new information：便签板上一张新卡片
          { at: 29, run: () => { const K = SX.c.n6, S2 = mmSlotOf('n6', 1); mmFly(K, S2.p, S2.r, 1.3, { arc: 0.06, stop: 0.42, wob: 1, back: true }); look('bal', () => SX.c.n6.g.position.clone(), { ang: 0.6, I: 0.9 }); } },          // harder … to enter：它飞不上去，又落回便签板
          { at: 31, run: () => { SX.toss = 0; } },
          { at: 32, run: () => { exprTo(SX.hero, 'focus'); } },
          { at: 33, run: () => { const H = SX.hero; mood('dawn', 2); SX.nightGlow = 0; mmUnlie(H, () => { mmGo(H, [[0.12, -0.105], [0.1, CHAIR.z], [CHAIR.x, CHAIR.z]], 1.1, 0, { then: (F) => { F.yaw = 0; F.sitTo = 1; poseSet(F, { hold: 0.4 }); } }); }); exprTo(H, 'smile'); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },          // Eat well：天亮，起床，坐回书桌前
          { at: 33, run: () => auto2('folk', 'Eat well') },
          { at: 38, run: () => { const ob = SX.openBook; mmTw(0.35, (k) => { ob.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) ob.visible = false; }); SX.food.visible = true; SX.foodK = 0; SX.glass.visible = true; RM_add(SX.glass); SX.glass.position.set(CHAIR.x + 0.04, DESK.top, DESK.z0 + 0.036); SX.glass.rotation.set(0, 0, 0); mmTw(0.4, (k) => { const s = Math.max(0.001, back(k)); SX.food.scale.setScalar(s); SX.glass.scale.setScalar(s); }); SX.eat = 1; look('folk', () => mmV(CHAIR.x, DESK.top + 0.02, DESK.z0 + 0.04), { ang: 0.4, I: 0.9 }); } },          // food：早饭端上桌，他吃起来
          { at: 39, run: () => { SX.rows.forEach((R, i) => mmTw(0.01, () => {}, 0.15 + i * 0.32, () => { R.glowTo = 0.55; R.pulse = 1; })); look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); } },          // like an engine needs fuel：书架一层层亮起来
          { at: 39, run: () => auto2('chopin', 'like an engine needs fuel') },
          { at: 44, run: () => { mood('day', 0.8); } },
          { at: 47, run: () => { SX.eat = 0; SX.drink = 1; } },          // drink：端起牛奶喝
          { at: 53, run: () => { SX.drink = 0; const K = SX.c.n6; K.fly = null; K.wob = 0; K.glowTo = 0.6; SHELFUP(K, 'n6', 0.45); look('chopin', () => SX.c.n6.g.position.clone(), { ang: 0.5, I: 1.0 }); } },          // work much better：那张卡片一下就飞上书架了
          { at: 55, run: () => { const H = SX.hero; SX.c.n6.glowTo = 0; poseSet(H, {}); mmStandUp(H, [[0.09, CHAIR.z], SPOT.run], 0.9, 0, { then: (F) => { mmTurn(F, F.x + 0.1, F.z + 1); SX.runTo = 1; } }); look('folk', () => mmV(0.1, 0.08, -0.075), { ang: 1.0, I: 0.8 }); } },          // Exercise：走到窗边原地跑
          { at: 55, run: () => auto2('folk', 'Exercise') },
          { at: 61, run: () => { mmShelfPulse(1); SX.rows.forEach((R) => { R.glowTo = 0.7; }); look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.8 }); } },          // boosts both your memory …
          { at: 61, run: () => auto2('chopin', 'boosts both your memory and your mind') },
          { at: 66, run: () => { exprTo(SX.hero, 'joy'); look('folk', () => mmHead(SX.hero), { ang: 0.5, I: 1.0 }); SX.rows.forEach((R) => { R.glowTo = 0.55; }); } },          // … and your mind：他的脸亮起来
          { at: 71, run: () => { const H = SX.hero; SX.runTo = 0; poseSet(H, { pant: 0.6 }); exprTo(H, 'neutral'); mmTw(0.01, () => {}, 0.6, () => { poseSet(H, { up: 0.3 }); exprTo(H, 'smile'); }); } },          // reduce stress and anxiety：停下来，长出一口气，松快了
        ],
        tableau: Array(10).fill(() => {}),
      },
      p7: {
        anchors: { folk: () => mmTop(SX.hero, 0.06), bal: () => toTH(SX.board, 0, 0.04, 0), chopin: () => mmV(-0.07, 0.26, SHF.z) },
        beats: [
          { at: 0, run: () => { mmEnter('p7'); const H = SX.hero; poseSet(H, {}); SX.runTo = 0; mmTw(0.6, (k) => { const s = Math.max(0.001, 1 - ease(k)); SX.food.scale.setScalar(s); SX.glass.scale.setScalar(s); if (k >= 1) { SX.food.visible = false; SX.glass.visible = false; } }); { const ob = SX.openBook; if (!ob.visible) { ob.visible = true; mmTw(0.4, (k) => { ob.scale.setScalar(Math.max(0.001, back(k))); }, 0.5); } } mmGo(H, [[0.09, CHAIR.z], [CHAIR.x, CHAIR.z]], 1.3, 0.1, { then: (F) => { F.yaw = 0; F.sitTo = 1; poseSet(F, { hold: 0.3 }); } }); look('folk', () => mmHead(SX.hero), { ang: 0.6, I: 0.7 }); } },          // 他坐回书桌前
          { at: 8, run: () => { SX.books.userData.kTo = 1; look('folk', () => toTH(SX.books, 0, 0.02, 0), { ang: 0.4, I: 1.0 }); } },          // books
          { at: 8, run: () => auto2('chopin', 'in books or online') },
          { at: 10, run: () => { SX.phoneGlow = 1; look('folk', () => toTH(SX.phone, 0, 0.01, 0), { ang: 0.4, I: 1.0 }); } },          // online：手机屏幕亮了，网上的东西
          { at: 12, run: () => { SX.phoneGlow = 0; mmGlow(SX.c.sum, 1); SX.trySeq = 1; } },          // some different methods：他一样样试：要点卡片、耳机、思维导图
          { at: 12, run: () => auto2('folk', 'try some different methods') },
          { at: 13, run: () => { SX.trySeq = 2; } },
          { at: 14, run: () => { SX.trySeq = 3; SX.mmGlow = 1; look('chopin', () => SX.mmap.position.clone(), { ang: 0.4, I: 0.9 }); } },
          { at: 16, run: () => { const K = SX.c.n7; mmOnBoard(K, 'n7', true); K.k = 0.001; mmCardOn(K, true); K.glowTo = 0.6; } },
          { at: 17, run: () => auto2('folk', 'which ones work best') },
          { at: 19, run: () => { SX.trySeq = 0; SHELFUP(SX.c.n7, 'n7', 0.8); look('chopin', () => SX.c.n7.g.position.clone(), { ang: 0.5, I: 1.0 }); } },          // which ones work best for you：最适合他的那一个，卡片稳稳飞上书架
          { at: 24, run: () => { SX.c.n7.glowTo = 0; SX.rows.forEach((R, i) => mmTw(0.01, () => {}, i * 0.15, () => { R.glowTo = 1; R.pulse = 1; })); SX.shelfGlowTo = 0.5; const H = SX.hero; poseSet(H, { hold: 0.2, back: 0.15 }); exprTo(H, 'joy'); look('chopin', () => mmV(-0.07, 0.12, SHF.z), { ang: 1.1, I: 0.9 }); } },          // You are sure to improve your memory：书架满满地亮着
          { at: 26, run: () => auto2('chopin', 'improve your memory') },
          { at: 28, run: () => { exprTo(SX.hero, 'smile'); poseSet(SX.hero, { hold: 0.4 }); } },
        ],
        tableau: Array(3).fill(() => {}),
      },
    };
    // 躺下、起床
    const LIE = { x: BED.x1 - 0.026 - 0.92 * HH, y: BED.top + 0.0085, z: (BED.z0 + BED.z1) / 2 + 0.006 };
    const QUP = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 0, 1), new V3(1, 0, 0), new V3(0, 1, 0))), _qs = new THREE.Quaternion(), _qt = new THREE.Quaternion(), _eu = new THREE.Euler(), _ax = new V3(1, 0, 0);          // 仰面躺：头朝枕头（+x），脸朝上
    const mmLie = (F) => { const x0 = F.x, z0 = F.z, r0 = F.root.rotation.y; F.yaw = null; poseSet(F, {}); F.arms = [null, null]; F.lie = { k: 0 }; SX.blanket.visible = false; SX.blanket.position.set(LIE.x - 0.012, 0, (BED.z0 + BED.z1) / 2); SX.blanket.scale.set(0.001, 1, 1);
      mmTw(0.8, (k) => { const e = ease(k); F.lie.k = e; F.lie.x = x0 + (LIE.x - x0) * e; F.lie.z = z0 + (LIE.z - z0) * e; F.lie.ry = r0 * (1 - e); }); mmTw(0.6, (k) => { SX.blanket.visible = ease(k) > 0.04; SX.blanket.scale.set(Math.max(0.001, ease(k)), 1, 1); }, 0.7);          /* 被子从脚那头拉上来，盖到胸口 */ exprTo(F, 'focus'); };
    const mmUnlie = (F, then) => { mmTw(0.4, (k) => { SX.blanket.scale.set(Math.max(0.001, 1 - ease(k)), 1, 1); if (1 - ease(k) < 0.04) SX.blanket.visible = false; }); const x1 = SPOT.bedSide[0], z1 = SPOT.bedSide[1];
      mmTw(0.7, (k) => { const e = ease(k); F.lie.k = 1 - e; F.lie.x = LIE.x + (x1 - LIE.x) * e; F.lie.z = LIE.z + (z1 - LIE.z) * e; F.lie.ry = Math.PI * 0.85 * e; if (k >= 1) { F.lie = null; F.x = x1; F.z = z1; F.root.rotation.set(0, Math.PI * 0.85, 0); then(); } }, 0.2); };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const EASE = { lin: (k) => k, inout: (k) => ease(k), walk: (k) => k * (0.85 + 0.15 * k) };
    const SEATY = CHAIR.seat + 0.004 - 0.5 * HH;
    const mmTickPerson = (F, t, dt) => {
      if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 5); if (Math.abs(dd) < 0.002) F.yaw = null; }
      F.sit = damp(F.sit, F.sitTo, 5, dt); F.twist = damp(F.twist, F.twistTo, 5, dt); F.run = damp(F.run || 0, F === SX.hero ? (SX.runTo || 0) : 0, 5, dt);
      if (F.run > 0.01) { F.pz.run = F.run; F.stepPh = (F.stepPh ?? 0); } else if (F.pz.run) delete F.pz.run;
      poseTick(F, t, dt, 5);
      const k = (q) => F.pk[q] || 0, H = F.H;
      // 坐：大腿平放、小腿垂下，屁股落在椅面上
      const sk = F.sit; if (sk > 0.001) for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.5 - F.thigh[i].rotation.x) * sk; F.shin[i].rotation.x += (1.5 - F.shin[i].rotation.x) * sk; }
      // 原地跑：膝盖抬高、胳膊前后摆
      if (F.run > 0.01) { const ph = t * 11; for (const i of [0, 1]) { const s = Math.sin(ph + i * Math.PI); F.thigh[i].rotation.x = (-0.9 * Math.max(0, s)) * F.run; F.shin[i].rotation.x = 1.3 * Math.max(0, s) * F.run; F.sh[i].rotation.x = 0.7 * Math.sin(ph + (1 - i) * Math.PI) * F.run; F.el[i].rotation.x = -1.4 * F.run; } }
      F.spine.rotation.y = F.twist;
      if (k('phone') > 0.001) poseArm(F, 1, poseV(0.06 * H, 0.42 * H, 0.03 * H), poseV(1, -0.6, -0.3), k('phone'));          // 手机贴着耳朵
      F.root.updateMatrixWorld(true);
      for (const i of [0, 1]) { const A = F.arms[i]; if (!A) continue; A.k = damp(A.k, A.kTo, 7, dt); if (A.k > 0.002) poseArm(F, i, F.spine.worldToLocal(TH.localToWorld(A.T())), A.pole, Math.min(1, A.k)); else if (A.kTo === 0) F.arms[i] = null; }
      if (F.nod > 0) { F.nod -= dt; F.neck.rotation.x += 0.18 * Math.max(0, Math.sin(t * 8)) * Math.min(1, F.nod); }
    };
    const _cp = new V3();
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      SX.wT = (SX.wT || 0) + dt;
      // ── 通用过程
      for (let i = 0; i < SX.tws.length; i++) { const w = SX.tws[i]; w.t += dt / w.dur; if (w.t < 0) continue; if (!w.on) { w.on = true; w.start?.(); } w.f(clamp01(w.t)); if (w.t >= 1) { SX.tws.splice(i, 1); i--; } }
      // ── 卡片
      for (const K of SX.cards) {
        if (K.kTo > 0 || K.k > 0) { const k0 = K.k; K.k = K.kTo > K.k ? Math.min(K.kTo, K.k + dt / 0.35) : Math.max(K.kTo, K.k - dt / 0.35); if (K.k !== k0 || K.g.scale.x < 0.002 !== K.k < 0.002) { K.g.scale.setScalar(Math.max(0.001, K.kTo > 0.5 ? back(K.k) : ease(K.k))); } K.g.visible = K.k > 0.002; }
        if (!K.g.visible) continue;
        if (K.fly) { const f = K.fly; f.t += dt / f.dur; if (f.t >= 0) { const u = clamp01(f.t), e = ease(u), s = f.stop;
            let k = s < 1 ? (f.back ? (u < 0.6 ? s * ease(u / 0.6) : s * (1 - ease((u - 0.6) / 0.4))) : s * e) : e;
            _cp.copy(f.a).lerp(f.b, k); _cp.y += f.arc * 4 * k * (1 - k) * (s < 1 ? 1.4 : 1);
            if (f.wob) { _cp.x += 0.003 * Math.sin(SX.wT * 17) * Math.sin(Math.PI * Math.min(1, k * 2)); _cp.y += 0.002 * Math.sin(SX.wT * 13); }
            K.g.position.copy(_cp); K.g.rotation.set(f.r0.x + (f.r1.x - f.r0.x) * k, f.r0.y + (f.r1.y - f.r0.y) * k, f.r0.z + (f.r1.z - f.r0.z) * k + (f.wob ? 0.15 * Math.sin(SX.wT * 9) : 0));
            if (u >= 1) { if (s >= 1) { K.fly = null; f.then?.(); } else if (f.back) { K.fly = null; } else { f.t = 1; } } } }
        else { if (K.g.position.distanceToSquared(K.at) > 1e-10) K.g.position.lerp(K.at, Math.min(1, dt * 6)); K.g.rotation.set(K.g.rotation.x + (K.rot.x - K.g.rotation.x) * Math.min(1, dt * 6), K.g.rotation.y + (K.rot.y - K.g.rotation.y) * Math.min(1, dt * 6), K.g.rotation.z + (K.rot.z - K.g.rotation.z) * Math.min(1, dt * 6)); }
        K.glow = damp(K.glow, K.glowTo, 4, dt); if (K.pulse > 0) K.pulse = Math.max(0, K.pulse - dt * 1.3); K.fade = damp(K.fade, K.fadeTo, 1.2, dt);
        const p = Math.sin(Math.PI * K.pulse) * 0.9 * (K.pulseA ?? 1) + (K === SX.c.q && SX.beat ? 0.5 * Math.max(0, Math.sin(SX.wT * 9)) : 0);
        K.mat.emissiveIntensity = 0.9 * K.glow + 1.2 * p; { const lift = Math.min(1, K.glow + 0.6 * p); K.m.position.z = 0.008 * lift; K.m.scale.set(K.w0 * (1 + 0.3 * lift), K.h0 * (1 + 0.3 * lift), CARD.t); } K.mat.color.copy(K.col).lerp(C(0x8e908e), 0.85 * K.fade);
        if (K === SX.c.sum && SX.sumDeep) { const S2 = mmSlotOf('sum', SX.neat); K.at.z = S2.p.z - 0.004 * Math.min(2, SX.sumDeep); }
        if (K.at && SX.neatTo !== SX.neat && !K.fly) { for (const key of ['days', 'years', 'life', 'lost', 'sum', 'q', 'n6', 'n7']) if (SX.c[key] === K && mmOnShelfNow(K, key)) { const S2 = mmSlotOf(key, SX.neat); K.at.copy(S2.p); if (key === 'sum' && SX.sumDeep) K.at.z -= 0.004 * Math.min(2, SX.sumDeep); K.rot.copy(S2.r); } }
      }
      // ── 书架：夜里排整齐、每层的光、整面亮一下
      if (SX.neatTo !== SX.neat) { SX.neat = SX.neatTo > SX.neat ? Math.min(SX.neatTo, SX.neat + dt / 2.2) : Math.max(SX.neatTo, SX.neat - dt / 0.6); mmRowsPlace(); }
      SX.shelfGlow = damp(SX.shelfGlow, SX.shelfGlowTo, 3, dt); if (SX.shelfPulse > 0) SX.shelfPulse = Math.max(0, SX.shelfPulse - dt * 0.9);
      SX.nightK = damp(SX.nightK || 0, SX.nightGlow || 0, 1.2, dt);
      const sp2 = Math.sin(Math.PI * (SX.shelfPulse || 0)) * (SX.shelfPulseA ?? 1);
      SX.shelfM.emissiveIntensity = 0.45 * SX.shelfGlow + 0.5 * sp2 + 0.25 * SX.nightK;
      SX.rows.forEach((R, i) => { R.glow = damp(R.glow, R.glowTo, 3, dt); if (R.pulse > 0) R.pulse = Math.max(0, R.pulse - dt * 1.2); const pp = Math.sin(Math.PI * (R.pulse || 0)); R.mt.emissiveIntensity = 0.55 * R.glow + 0.5 * SX.shelfGlow + 0.6 * sp2 + 0.35 * SX.nightK + 0.5 * pp; SX.rowHalo[i].material.opacity = 0.22 * R.glow + 0.18 * SX.shelfGlow + 0.2 * sp2 + 0.28 * SX.nightK + 0.2 * pp; SX.rowHalo[i].visible = SX.rowHalo[i].material.opacity > 0.004; });
      SX.boardGlow = damp(SX.boardGlow, SX.boardGlowTo, 3, dt); SX.corkM.emissiveIntensity = 0.35 * SX.boardGlow;
      // ── 便签板 → 书架那条路（how memory works）
      if (SX.pathT >= 0) { SX.pathT += dt; if (!FF && SX.pathT < 1.6) { const a = mmBoardAt(0, 0.2, 0.01), b = mmV(-0.04, 0.17, SHF.front), u = clamp01(SX.pathT / 1.3); for (const uu of [u, u - 0.08]) { if (uu < 0) continue; const p = a.clone().lerp(b, uu); p.y += 0.09 * 4 * uu * (1 - uu); emit(p, C(0xffe0a0), 1); } } if (SX.pathT > 1.6) SX.pathT = -1; }
      // ── 空格子等着（问题还没回答）
      { const on = SX.slotGlow ? 1 : 0; SX.slotK = damp(SX.slotK || 0, on, 3, dt); if (SX.slotGlow) SX.slotHalo.position.copy(mmSlotOf(SX.slotGlow, SX.neat).p).add(mmV(0, 0, 0.012)); SX.slotHalo.material.opacity = 0.8 * SX.slotK * (0.8 + 0.2 * Math.sin(SX.wT * 4)); SX.slotHalo.visible = SX.slotK > 0.01; }
      // ── 钟
      SX.wedgeV = SX.wedgeV ?? 0; if (Math.abs((SX.wedgeShown ?? -1) - SX.wedgeV) > 0.05) { SX.wedgeShown = SX.wedgeV; const L = Math.max(0.001, (SX.wedgeV / 60) * Math.PI * 2); SX.wedge.geometry.dispose(); SX.wedge.geometry = new THREE.CircleGeometry(0.0125, Math.max(2, Math.ceil(L * 10)), Math.PI / 2 - L, L); SX.wedge.visible = SX.wedgeV > 0.05; SX.hand.rotation.z = -L; }
      // ── 灯、天、窗
      SX.lampK = damp(SX.lampK ?? 1, SX.lampTo ?? 1, 3, dt); SX.shadeM.emissiveIntensity = 0.9 * SX.lampK; SX.lampHalo.material.opacity = 0.5 * SX.lampK; SX.lampPool.material.opacity = 0.3 * SX.lampK;
      { const nt = nightness(), dawn = moodKey === 'dawn' ? 1 : 0; SX.dawnK = damp(SX.dawnK || 0, dawn, 1.2, dt); SX.skyM.color.setRGB(0.85, 0.91, 0.96).lerp(C(0x23304e), nt).lerp(C(0xf6d2a8), SX.dawnK * (1 - nt)); SX.moon.material.opacity = nt; SX.moonHalo.material.opacity = 0.6 * nt; SX.winPool.material.opacity = 0.18 * (1 - nt) + 0.12 * nt + 0.15 * SX.dawnK; SX.winPool.material.color.setRGB(1, 0.95, 0.85).lerp(C(0xbcd0ff), nt).lerp(C(0xffcf96), SX.dawnK); }
      // ── 墙上的图
      for (const g of [SX.table, SX.graph, SX.mmap, SX.books, SX.lap]) { const u = g.userData; u.k = u.k ?? 0; const k0 = u.k; u.k = (u.kTo ?? 0) > u.k ? Math.min(u.kTo, u.k + dt / 0.5) : Math.max(u.kTo ?? 0, u.k - dt / 0.4); if (u.k !== k0 || g.visible !== u.k > 0.002) { g.scale.setScalar(Math.max(0.001, (u.kTo ?? 0) > 0.5 ? back(u.k) : ease(u.k))); g.visible = u.k > 0.002; } }
      for (const [i, b] of SX.bars.entries()) { const u = b.userData; u.k = u.k ?? 0; const tg = u.kTo ?? 0; if (u.k !== tg) { u.k = tg > u.k ? Math.min(tg, u.k + dt / (0.5 + i * 0.12)) : Math.max(tg, u.k - dt / 0.3); b.scale.y = Math.max(0.0005, u.h * ease(u.k)); } }
      SX.mmGlowK = damp(SX.mmGlowK || 0, SX.mmGlow || 0, 2, dt); if (SX.mmGlow > 0 && SX.mmGlowK > 0.95) SX.mmGlow = 0.35;
      SX.mmap.visible && SX.mmNodes.forEach((N, i) => { const on = i < (SX.mmLit ?? 0); N.n.visible = on || (SX.mmap.userData.kTo > 0 && SX.mmLit >= 4); N.br.visible = N.n.visible; N.nm.emissiveIntensity = 0.5 * SX.mmGlowK * (on ? 1 : 0); });
      if (SX.mmap.visible) SX.mmCtr.emissiveIntensity = 0.6 * SX.mmGlowK;
      // ── 胶片
      SX.filmK = damp(SX.filmK || 0, SX.filmTo || 0, 5, dt); if (SX.film.visible || SX.filmK > 0.002) { SX.film.visible = SX.filmK > 0.002; SX.film.scale.setScalar(Math.max(0.001, SX.filmK)); if (SX.filmRun) { SX.filmT += dt; const fi = Math.floor(SX.filmT / 0.45) % 4; SX.c.f.forEach((K, i) => { K.glowTo = i === fi ? 0.9 : 0.05; }); SX.dot.position.set(-0.042 + (SX.filmT / 0.45 % 4) * 0.028, 0.002 * Math.abs(Math.sin(SX.filmT * 7)), 0.003); } else SX.dot.position.set(-0.042, 0, 0.003); }
      // ── 耳机戴在头上
      if (SX.phones.parent === SX.hero.head && SX.phones.userData.s) { SX.phones.scale.setScalar(1); }
      // ── 第 7 段：电脑打开、几样方法轮流亮
      SX.lidK = damp(SX.lidK || 0, SX.lidTo || 0, 3, dt); SX.lid.rotation.x = (0.5 - Math.PI / 2) * (1 - SX.lidK) - 0.25 * SX.lidK; SX.lapScr.emissiveIntensity = 0.8 * SX.lidK;
      if (SX.trySeq) { const glowOf = { 1: SX.c.sum, 2: null, 3: null }; SX.c.sum.glowTo = SX.trySeq === 1 ? 0.8 : 0.2; SX.phoneGlow = SX.trySeq === 2 ? 1 : 0; void glowOf; }
      // ── 人
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.ps = Math.max(0.001, 1 - ease(k)); if (k >= 1) { F.root.visible = false; F.ps = 1; F.pop = null; SX.pops.delete(F); } }
        else { F.ps = Math.max(0.001, back(k)); if (k >= 1) { F.ps = 1; F.pop = null; SX.pops.delete(F); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), d = EASE.walk(k) * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
        const moved = Math.hypot(x - F.x, z - F.z); F.x = x; F.z = z; F.walking = k < 1 && F.sit < 0.3;
        if (k < 1 && moved > 1e-7) { const dx = b[0] - a[0], dz = b[1] - a[1]; if (dx * dx + dz * dz > 1e-9) { const yw = Math.atan2(dx, dz); const dd = Math.atan2(Math.sin(yw - F.root.rotation.y), Math.cos(yw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 10); F.yaw = null; } }
        if (F.walking) F.legPh += moved / (0.62 * F.H) * Math.PI;
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.then) w.then(F); } }
      for (const F of SX.all) { if (!F.root.visible) continue;
        if (F.lie) { const L = F.lie, e = L.k; F.root.position.set(L.x, FLR + (LIE.y - FLR) * e + 0.006 * Math.sin(Math.PI * e), L.z); _qs.setFromEuler(_eu.set(0, L.ry ?? 0, 0)); F.root.quaternion.slerpQuaternions(_qs, QUP, e); if (SX.toss) F.root.quaternion.premultiply(_qt.setFromAxisAngle(_ax, 0.2 * Math.sin(SX.wT * 3.2) * e)); F.sit = F.sitTo = 0; }          /* 翻来覆去：绕身子的长轴左右翻 */
        else { F.root.position.set(F.x, FLR + (SEATY - FLR) * F.sit + (F.run > 0.01 ? 0.004 * Math.abs(Math.sin(SX.wT * 11)) * F.run : 0), F.z); F.root.rotation.x = 0; F.root.rotation.z = 0; if (F.sit > 0.5 && !F.mv) { F.x += (CHAIR.x - F.x) * Math.min(1, dt * 6); F.z += (CHAIR.z - F.z) * Math.min(1, dt * 6); } }
        F.root.scale.setScalar(Math.max(0.001, F.ps));
        mmTickPerson(F, t, dt);
        if (F.walking) walkLegs(F, F.legPh, 0.85);
        if (F.lie) { for (const i of [0, 1]) { F.thigh[i].rotation.x = -0.06 * F.lie.k; F.shin[i].rotation.x = 0.1 * F.lie.k; } }          /* 腿伸直，盖在被子底下 */
        if (!F.walking && !F.lie) F.root.position.y = F.root.position.y; }
      // 坐着的时候腿的位置由 mmTickPerson 定，走路时 walkLegs 改了 root.y，再按地面放回去
      for (const F of SX.all) if (F.root.visible && F.walking) F.root.position.y += FLR - (F.baseY || 0);
      // ── 写字、吃饭、喝牛奶
      { const H = SX.hero;
        if (SX.writing && SX.pen.parent !== H.hand[1]) mmHold(SX.pen, H, 1, 0, -0.035, 0.01, 0.5, 0, 0);
        if (SX.writing) { SX.sumW = Math.min(1, (SX.sumW || 0) + dt / 1.8); }
        if (SX.eat) { const ph = (SX.wT * 1.6) % 1; mmArm(H, 1, () => { const pl = mmV(CHAIR.x - 0.004, DESK.top + 0.008, DESK.z0 + 0.04), mo = toTH(H.head, 0.01 * H.H, -0.03 * H.H, 0.05 * H.H); return pl.lerp(mo, Math.sin(Math.PI * ((SX.wT * 0.8) % 1))); }, poseV(1, -1, 0.3)); if (!SX.bread.visible) { H.hand[1].add(SX.bread); SX.bread.position.set(0, -0.03 * H.H, 0.01 * H.H); SX.bread.visible = true; } void ph; }
        else if (SX.bread.visible) { SX.bread.visible = false; RM_add(SX.bread); if (!SX.drink) mmArmOff(H, 1); }
        if (SX.drink && SX.glass.parent !== H.hand[1]) { mmArm(H, 1, () => toTH(H.head, 0.012 * H.H, -0.035 * H.H, 0.06 * H.H), poseV(1, -1, 0.1)); mmTw(0.01, () => {}, 0.3, () => { mmHold(SX.glass, H, 1, 0, -0.03, 0.025, -0.6, 0, 0); SX.glass.scale.setScalar(1); }); SX.drinkOn = true; }
        if (!SX.drink && SX.drinkOn) { SX.drinkOn = false; RM_add(SX.glass); SX.glass.position.set(CHAIR.x + 0.04, DESK.top, DESK.z0 + 0.036); SX.glass.rotation.set(0, 0, 0); mmArmOff(H, 1); }
        if (SX.food.visible) { SX.foodK = Math.min(1, (SX.foodK || 0) + (SX.eat ? dt / 3 : 0)); SX.plate.children; }
      }
      SX.phoneScr.emissiveIntensity = SX.phoneGlow ? 0.9 : SX.phoneScr.emissiveIntensity;
    };
    const mmOnShelfNow = (K) => { const S2 = K.at; return S2.z < SHF.front && S2.y > SHF.y0 - 0.01 && K.g.position.z < SHF.front + 0.01; };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const c = SX.c;
      const entities = {          // 画面里能点、能亮的东西
        hero: [SX.hero.root], friend: [SX.friend.root], heroFriend: [SX.hero.root, SX.friend.root],
        memory: [SX.shelf, SX.board], board: [SX.board], shelf: [SX.shelf],
        num: [c.num.g], phone: [SX.phone], notes: [c.b0.g, c.b1.g], days: [c.days.g], years: [c.years.g], life: [c.life.g], oldCards: [c.days.g, c.years.g, c.life.g],
        q: [c.q.g], qShelf: [c.q.g, SX.shelf], sum: [c.sum.g], sumPen: [c.sum.g, SX.pen], page: [SX.page], bits: SX.bits, lost: [c.lost.g], sumLost: [c.sum.g, c.lost.g],
        clock: [SX.clock], table: [SX.table], graph: [SX.graph], mmap: [SX.mmap], images: [SX.table, SX.graph, SX.mmap], film: [SX.film, ...c.f.map((K) => K.g)], frames: c.f.map((K) => K.g),
        phones: [SX.phones], recorder: [SX.phone, SX.phones], food: [SX.food], glass: [SX.glass], foodDrink: [SX.food, SX.glass], blanket: [SX.blanket], n6: [c.n6.g],
        books: [SX.books], lap: [SX.lap], booksLap: [SX.books, SX.lap], methods: [c.sum.g, SX.phones, SX.mmap], n7: [c.n7.g],
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
