    // ── Making Resolutions（八上 Unit 6 Section B 1b）：说明文四段——什么是决心、决心关于什么、为什么坚持不下来、怎样做成。
    //   一间房、一年时间：全文都在一个学生的房间里，不换景；时间靠墙上的挂历翻页、窗外的季节（雪 → 花 → 绿 → 黄 → 雪）和房间里的东西。
    //   be going to（单元语法）：打算是一个还没到的将来——说到要去做的事，软木板上先出现一张它的小卡片（只有图），真做了，房间里那件事才发生。
    //   1 跨年夜：台灯下写本子；对自己拉钩（a promise that you make to yourself），本子上落下第一个勾；挂历 12 翻成 1，窗外烟花
    //   2 一月：决心一样样先成卡片上板，再落进房间：跑鞋、一盘水果；画架、相机（are going to take up a hobby）；站直（confident）、书摞整齐（organized）；学习计划表
    //   3 挂历哗哗翻过几个月：跑鞋落灰、画架被外套盖住、计划表滑到桌下；一摞书高得离谱（too difficult）；软木板上的卡片一张张淡下去（forget）
    //   4 重新来过：高得离谱的书摞缩到够得着；拆成挂历上每周一小格、一格格打勾（mini-goals）；写下来贴上墙，卡片重新亮；妈妈来问、朋友发来提醒（只用图标）；
    //     挂历一页页翻到年底，下面一排小勾连成一行；最后他转过来，把本子和笔递向我们
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe0562a;          // 朱红：这一刻说到的那一个决心、打勾的那一格
    MOODS.rsn = [0.56, 0.58, 0.74]; SKYS.rsn = [[0.74, 0.77, 0.9], [0.46, 0.49, 0.62], 0.55];          // 跨年夜：屋里台灯暖光，屋外冬夜
    const SX = { all: [], movers: [], pops: new Set(), tw: [], dust: [] };
    const rsV = (x, y, z) => new V3(x, y, z);
    const rsInk = (m) => { m.userData.inkFg = true; return m; };
    const rsPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && m.material && m.material.isMeshStandardMaterial) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const rsMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(rsV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), rsV(sx, sy, sz));
    const rsMerge = (parts) => {          // 静止的小零件合成一个网格（顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = new THREE.Color(parts[k][2] ?? 0xffffff); pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingSphere(); return g;
    };
    const rsMerged = (parts, fg = false, rough = 0.85) => { const mat = fg ? rsInk(M(0xffffff, rough, { vertexColors: true })) : envM(0xffffff, rough, { vertexColors: true }); const m = new THREE.Mesh(rsMerge(parts), mat); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 14, 10);
    const bx = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [BOX, rsMx(x, y, z, rx, ry, rz, w, h, d), c];
    const cy = (x, y, z, r, h, c, rx = 0, rz = 0) => [CYL, rsMx(x, y, z, rx, 0, rz, r, h, r), c];
    const sp = (x, y, z, sx, sy, sz, c) => [SPH, rsMx(x, y, z, 0, 0, 0, sx, sy, sz), c];
    const rsBox = (parent, mat, x, y, z, w, h, d) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); return m; };
    const C = (h) => new THREE.Color(h);
    const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const L01 = (a, b, k) => a + (b - a) * k;

    // ═════ 房间的尺寸（TH 坐标：x 向右，z 朝镜头，y 向上）═════
    const FY = 0.014, HH = 0.165, WH = 0.27, ZB = -0.214, XL = -0.36, XR = 0.36, ZF = 0.11;          // 地板面、学生身高、墙高、后墙面、左墙、右边、前沿
    const DESK = { x0: -0.235, x1: -0.105, z0: -0.212, z1: -0.062, y: 0.077 };          // 书桌：从后墙伸出来（人坐在右边，侧着朝镜头）
    const SEAT = { x: -0.078, z: -0.128, y: 0.052, yaw: -Math.PI / 2 + 0.32 };
    const BOARD = { x: -0.17, y: 0.172, w: 0.17, h: 0.112 }, CAL = { x: 0.045, y: 0.163, w: 0.09, h: 0.118 }, WIN = { x0: 0.12, x1: 0.295, y0: 0.088, y1: 0.236 };
    const BED = { x0: 0.115, x1: 0.34, z0: -0.212, z1: -0.096, y: 0.05 };
    const SPOT = { mid: [-0.03, -0.035], bed: [0.165, -0.076], tower: [-0.2, 0.004], end: [-0.06, 0.0], door: [-0.29, -0.072] };
    const TOWER = { x: -0.262, z: -0.006 };          // 书摞立在左前角的地上（不挡软木板）
    const FACE_CAM = 0.12;

    // ═════ 人 ═════
    const rsPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8) => { const m = M(c, r); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe6c09c, 0.62), top = mk(o.top ?? 0x46607a, 0.85), legs = mk(o.legs ?? 0x3a3e48, 0.85), shoe = mk(o.shoe ?? 0x2e2a26, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.088);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top;
      const hair = mk(o.hair ?? 0x1c1714, 0.92); hairCap(P, hair, 1.02);
      if (!o.woman) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.004 * H, 0.046 * H, 0.028 * H); f.scale.set(1.8, 0.5, 1.0); f.rotation.z = -0.1; }          // 额前的头发
      if (o.bun) { const b = mesh(new THREE.SphereGeometry(0.027 * H, 12, 10), hair, P.head, 0, 0.04 * H, -0.05 * H); b.scale.set(1, 0.9, 1); for (const s of [-1, 1]) { const c = mesh(new THREE.SphereGeometry(0.02 * H, 10, 8), hair, P.head, s * 0.05 * H, -0.004 * H, -0.006 * H); c.scale.set(0.6, 1.1, 1); } }
      if (o.collar != null) { const c = mesh(new THREE.TorusGeometry(0.025 * H, 0.007 * H, 6, 16), mk(o.collar, 0.8), P.spine, 0, 0.314 * H, 0.003 * H); c.rotation.x = Math.PI / 2; }
      if (o.cardigan != null) { const vm = mk(o.cardigan, 0.85); for (const s of [-1, 1]) { const j = mesh(BOX, vm, P.spine, s * 0.034 * H, 0.17 * H, 0.046 * H); j.scale.set(0.034 * H, 0.22 * H, 0.006 * H); j.rotation.set(-0.06, 0, s * 0.05); } }
      if (o.skirt != null) { const sm = mk(o.skirt, 0.85); sm.side = THREE.DoubleSide; const s = mesh(new THREE.CylinderGeometry(0.07 * H, 0.105 * H, 0.26 * H, 18, 1, true), sm, P.hips, 0, -0.1 * H, 0); s.scale.z = 0.8; }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookTo = 0; P.baseY = FY; P.seat = null; P.seatK = 0; P.seatY = 0; P.ps = 1;
      P.root.visible = false; P.root.scale.setScalar(1); TH.add(P.root); rsPick(P.root); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const rsPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.005)); for (let k = 0; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } out.push(pts[pts.length - 1]); return out; };
    const rsGo = (F, pts, dur, d = 0, o = {}) => { const P = rsPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const rsStand = (F, x, z, yaw) => { F.root.position.x = x; F.root.position.z = z; F.mv = null; F.walking = false; if (yaw != null) F.root.rotation.y = yaw; F.yawTo = null; };
    const rsYaw = (F, y) => { F.yawTo = y; };
    const rsFace = (F, x, z) => { F.yawTo = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const rsSit = (F, y) => { F.seat = y; F.seatY = y ?? F.seatY; };
    const rsIn = (F, d = 0) => { F.root.visible = true; F.ps = 0.001; F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const rsOut = (F, d = 0) => { if (!F.root.visible) return; F.pop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const rsTop = (F, dy = 0.03) => toTH(F.root, 0, F.H + dy - (F.seatK > 0.5 ? 0.022 : 0), 0);
    const rsMid = (F) => toTH(F.root, 0, F.H * 0.55 - (F.seatK > 0.5 ? 0.05 : 0), 0);

    // ═════ 补间（跟朗读的时间走：快进、暂停都对得上）═════
    const rsTw = (dur, fn, d = 0, e = ease) => { const w = { t: -d / dur, dur, fn, e }; SX.tw.push(w); return w; };
    const rsNow = (fn) => fn(1);

    // ═════ 画在纸上的小图（卡片、气泡里只有图，不写字）═════
    const rsIcon = (kind) => canvasTex(160, 180, (x, w, h) => {
      x.fillStyle = '#f7f3e8'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; x.lineCap = 'round';
      const ink = '#2c2a30'; x.strokeStyle = ink; x.lineWidth = 5;
      if (kind === 'shoe') {          // 一只跑鞋
        x.fillStyle = '#4f86b8'; x.beginPath(); x.moveTo(28, 118); x.lineTo(40, 70); x.quadraticCurveTo(62, 62, 76, 80); x.quadraticCurveTo(104, 96, 134, 104); x.quadraticCurveTo(142, 112, 136, 120); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#ffffff'; x.fillRect(26, 118, 112, 12); x.strokeRect(26, 118, 112, 12);
        x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(62 + i * 12, 78 + i * 4); x.lineTo(70 + i * 12, 70 + i * 4); x.stroke(); }
      } else if (kind === 'fruit') {          // 一个苹果、一根香蕉
        x.fillStyle = '#d24a36'; x.beginPath(); x.arc(64, 104, 34, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#6a9a4a'; x.beginPath(); x.ellipse(76, 62, 14, 7, -0.6, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(64, 72); x.lineTo(62, 56); x.stroke();
        x.fillStyle = '#f0c84a'; x.beginPath(); x.moveTo(98, 60); x.quadraticCurveTo(148, 90, 120, 142); x.quadraticCurveTo(132, 96, 96, 70); x.closePath(); x.fill(); x.stroke();
      } else if (kind === 'brush') {          // 画笔和调色板
        x.fillStyle = '#e2c8a0'; x.beginPath(); x.ellipse(70, 104, 48, 36, 0.2, 0, 7); x.fill(); x.stroke();
        for (const [cx, cy, c] of [[48, 92, '#d24a36'], [70, 82, '#f0c84a'], [94, 92, '#4f86b8'], [56, 118, '#6a9a4a']]) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); }
        x.lineWidth = 8; x.strokeStyle = '#8a5a3a'; x.beginPath(); x.moveTo(146, 26); x.lineTo(100, 118); x.stroke(); x.fillStyle = ink; x.beginPath(); x.moveTo(100, 112); x.lineTo(92, 136); x.lineTo(108, 122); x.fill();
      } else if (kind === 'camera') {          // 相机
        x.fillStyle = '#3c3e46'; x.fillRect(26, 66, 108, 70); x.strokeRect(26, 66, 108, 70); x.fillRect(50, 54, 30, 14);
        x.fillStyle = '#9ab0c4'; x.beginPath(); x.arc(80, 101, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#2c2a30'; x.beginPath(); x.arc(80, 101, 11, 0, 7); x.fill();
        x.fillStyle = '#f0c84a'; x.fillRect(112, 72, 14, 9);
      } else if (kind === 'plan') {          // 学习计划表：一格格排满
        x.lineWidth = 3; const c = ['#4f86b8', '#6a9a4a', '#f0c84a', '#d28a5a'];
        for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { const X = 24 + k * 23, Y = 40 + r * 24; if ((r * 3 + k) % 3 !== 1) { x.fillStyle = c[(r + k) % 4]; x.fillRect(X + 2, Y + 2, 19, 20); } x.strokeRect(X, Y, 23, 24); }
      } else if (kind === 'books') {          // 一本书（朋友发来的提醒、妈妈问的那一件）
        x.fillStyle = '#c86a4a'; x.beginPath(); x.moveTo(30, 60); x.lineTo(80, 72); x.lineTo(130, 60); x.lineTo(130, 132); x.lineTo(80, 144); x.lineTo(30, 132); x.closePath(); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(80, 72); x.lineTo(80, 144); x.stroke(); x.fillStyle = '#f7f3e8'; x.fillRect(38, 70, 36, 54); x.fillRect(86, 70, 36, 54);
      } else if (kind === 'list') {          // 写下来的那一页：三行、三个勾（不写字）
        x.lineWidth = 4; for (let i = 0; i < 3; i++) { const Y = 56 + i * 38; x.strokeStyle = '#2c2a30'; x.strokeRect(24, Y - 12, 18, 18); x.beginPath(); x.moveTo(54, Y); x.lineTo(136, Y); x.stroke(); x.strokeStyle = '#e0562a'; x.lineWidth = 6; x.beginPath(); x.moveTo(25, Y - 4); x.lineTo(33, Y + 5); x.lineTo(46, Y - 18); x.stroke(); x.lineWidth = 4; }
      }
    });

    // ═════ 挂历：月份只写数字；每页一张月历；下面一排 12 个小格是一年 ═════
    const YEAR = 2027;          // 跨年夜之后的那一年（只用来排日期，画面上不写年份）
    const CALW = 256, CALH = 328;
    const calTex = (() => { const cache = {}; return (m, yr = YEAR) => cache[yr * 100 + m] ||= canvasTex(CALW, CALH, (x, w, h) => {
      x.fillStyle = '#f8f5ee'; x.fillRect(0, 0, w, h);
      x.fillStyle = m === 1 ? '#c8432a' : '#3a3a44'; x.font = 'bold 84px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(m), w / 2, 58);
      x.fillStyle = '#c9c2b4'; x.fillRect(16, 104, w - 32, 2);
      const first = (new Date(yr, m - 1, 1).getDay() + 6) % 7, n = new Date(yr, m, 0).getDate(); x.font = '19px Georgia, serif';
      for (let d = 1; d <= n; d++) { const k = first + d - 1, c = k % 7, r = Math.floor(k / 7); x.fillStyle = c >= 5 ? '#b0503a' : '#4a4a52'; x.fillText(String(d), 30 + c * 32.6, 126 + r * 27); }
      x.fillStyle = '#c9c2b4'; x.fillRect(16, 286, w - 32, 2);
    }); })();
    const calCell = (m, d) => { const first = (new Date(YEAR, m - 1, 1).getDay() + 6) % 7, k = first + d - 1, c = k % 7, r = Math.floor(k / 7); return [30 + c * 32.6, 126 + r * 27]; };
    const calXY = (px, py) => [(px / CALW - 0.5) * CAL.w, (0.5 - py / CALH) * CAL.h];
    const stripXY = (i) => calXY(24 + i * ((CALW - 48) / 11), 308);
    const rsTick = (s, mat) => {          // 一个勾：短的一笔、长的一笔
      const g = new THREE.Group(); const a = mesh(BOX, mat, g, -0.18 * s, -0.05 * s, 0); a.scale.set(0.42 * s, 0.13 * s, 0.0012); a.rotation.z = -0.85; const b = mesh(BOX, mat, g, 0.17 * s, 0.12 * s, 0); b.scale.set(0.82 * s, 0.13 * s, 0.0012); b.rotation.z = 0.95; g.scale.setScalar(0.001); g.visible = false; return g;
    };

    // ═════ 房间 ═════
    const rsRoom = () => {
      const g = new THREE.Group(), p = [], T = 0.012;
      // 地板（木地板，一条条）和踢脚线
      for (let i = 0; i < 12; i++) { const z0 = ZB + i * ((ZF - ZB) / 12), c = [0xc9ab86, 0xc2a37e, 0xceb08c][i % 3]; p.push(bx((XL + XR) / 2, FY / 2, z0 + (ZF - ZB) / 24, XR - XL, FY, (ZF - ZB) / 12 - 0.0008, c)); }
      p.push(bx((XL + XR) / 2, FY / 2 - 0.002, (ZB + ZF) / 2, XR - XL + 0.004, FY - 0.004, ZF - ZB + 0.002, 0x8e7458));
      // 后墙（开一扇窗）、左墙（开一扇门）
      const wall = 0xe6e0d4, wz = ZB - T / 2;
      p.push(bx((XL + WIN.x0) / 2, WH / 2, wz, WIN.x0 - XL, WH, T, wall), bx((WIN.x1 + XR) / 2, WH / 2, wz, XR - WIN.x1, WH, T, wall));
      p.push(bx((WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, wz, WIN.x1 - WIN.x0, WIN.y0, T, wall), bx((WIN.x0 + WIN.x1) / 2, (WIN.y1 + WH) / 2, wz, WIN.x1 - WIN.x0, WH - WIN.y1, T, wall));
      const DZ0 = -0.175, DZ1 = -0.087, DH = 0.196, wx = XL - T / 2;
      p.push(bx(wx, WH / 2, (ZB - T + DZ0) / 2, T, WH, DZ0 - ZB + T, wall), bx(wx, (DH + WH) / 2, (DZ0 + DZ1) / 2, T, WH - DH, DZ1 - DZ0, wall), bx(wx, WH / 2, (DZ1 + ZF - 0.03) / 2, T, WH, ZF - 0.03 - DZ1, wall));
      p.push(bx((XL + XR) / 2, FY + 0.008, ZB + 0.002, XR - XL, 0.016, 0.004, 0xb5a690), bx(XL + 0.002, FY + 0.008, (ZB + DZ0) / 2, 0.004, 0.016, DZ0 - ZB, 0xb5a690));
      // 窗框、窗台
      p.push(bx((WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.003, ZB + 0.008, WIN.x1 - WIN.x0 + 0.016, 0.006, 0.02, 0xd8d0c2));
      for (const [x, y, w, h] of [[(WIN.x0 + WIN.x1) / 2, WIN.y1, WIN.x1 - WIN.x0 + 0.01, 0.006], [WIN.x0, (WIN.y0 + WIN.y1) / 2, 0.006, WIN.y1 - WIN.y0], [WIN.x1, (WIN.y0 + WIN.y1) / 2, 0.006, WIN.y1 - WIN.y0], [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, 0.004, WIN.y1 - WIN.y0], [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2 + 0.01, WIN.x1 - WIN.x0, 0.004]]) p.push(bx(x, y, ZB - 0.004, w, h, 0.008, 0xf0ebe2));
      // 门框
      for (const [z, w] of [[DZ0, 0.006], [DZ1, 0.006]]) p.push(bx(XL + 0.001, DH / 2, z, 0.008, DH, w, 0xb59a7a)); p.push(bx(XL + 0.001, DH + 0.003, (DZ0 + DZ1) / 2, 0.008, 0.006, DZ1 - DZ0 + 0.012, 0xb59a7a));
      g.add(rsMerged(p, false, 0.95));
      // 门扇（绕门轴转开）
      { const hinge = new THREE.Group(); hinge.position.set(XL + 0.003, 0, DZ0 + 0.002); g.add(hinge); const dm = envM(0x9c7a58, 0.75); const leaf = mesh(BOX, dm, hinge, 0.0, DH / 2, (DZ1 - DZ0) / 2 - 0.002); leaf.scale.set(0.006, DH - 0.004, DZ1 - DZ0 - 0.006); mesh(SPH, envM(0xd2b36a, 0.4), hinge, 0.006, 0.095, DZ1 - DZ0 - 0.012).scale.setScalar(0.0035); SX.door = hinge; }
      // 书桌、椅子、台灯
      const D = DESK, wood = 0xa7825c, dk = 0x86664a;
      const dp = [bx((D.x0 + D.x1) / 2, D.y - 0.003, (D.z0 + D.z1) / 2, D.x1 - D.x0, 0.006, D.z1 - D.z0, wood)];
      for (const [x, z] of [[D.x0 + 0.006, D.z0 + 0.006], [D.x1 - 0.006, D.z0 + 0.006], [D.x0 + 0.006, D.z1 - 0.006], [D.x1 - 0.006, D.z1 - 0.006]]) dp.push(bx(x, (D.y - 0.006 + FY) / 2, z, 0.007, D.y - 0.006 - FY, 0.007, dk));
      dp.push(bx(D.x0 + 0.03, D.y - 0.016, (D.z0 + D.z1) / 2, 0.05, 0.014, D.z1 - D.z0 - 0.02, 0x98764f));          // 抽屉
      dp.push(cy(D.x0 + 0.018, D.y + 0.002, D.z0 + 0.022, 0.012, 0.004, 0x5a5a62), cy(D.x0 + 0.018, D.y + 0.032, D.z0 + 0.022, 0.0018, 0.06, 0x5a5a62), bx(D.x0 + 0.0315, D.y + 0.0605, D.z0 + 0.022, 0.029, 0.0026, 0.0035, 0x5a5a62, 0, 0, -0.2));
      g.add(rsMerged(dp, false, 0.8));
      { const sh = new THREE.Group(); sh.position.set(D.x0 + 0.045, D.y + 0.054, D.z0 + 0.022); g.add(sh); const cm = envM(0x5a5a62, 0.6); const c = mesh(new THREE.ConeGeometry(0.014, 0.016, 16, 1, true), cm, sh, 0, 0, 0); c.material.side = THREE.DoubleSide;
        SX.bulbM = M(0xfff2d0, 0.4, { emissive: C(0xffc070), emissiveIntensity: 0 }); mesh(new THREE.SphereGeometry(0.0055, 10, 8), SX.bulbM, sh, 0, -0.006, 0);
        SX.lampHalo = glowHalo(0.05, 0xffc878, 0); SX.lampHalo.position.set(0, -0.006, 0); sh.add(SX.lampHalo);
        SX.lampPool = glowPool(0.14, 0xffc070, 0); SX.lampPool.position.set(-0.01, 0.0012 - 0.054, 0.07); sh.add(SX.lampPool);
        SX.lampFloor = glowPool(0.26, 0xffb860, 0); SX.lampFloor.position.set(0.12, FY + 0.001, -0.04); g.add(SX.lampFloor); }
      { const cp = [bx(0, 0.049, 0, 0.042, 0.005, 0.042, 0x6a7c8a), bx(0.02, 0.078, 0, 0.004, 0.056, 0.04, 0x6a7c8a)]; for (const [x, z] of [[-0.017, -0.017], [0.017, -0.017], [-0.017, 0.017], [0.017, 0.017]]) cp.push(bx(x, (0.047 + FY) / 2, z, 0.004, 0.047 - FY, 0.004, 0x4c5a66));
        const ch = rsMerged(cp, false, 0.8); ch.position.set(SEAT.x + 0.004, 0, SEAT.z); g.add(ch); SX.chair = ch; }
      // 床（窗下）
      { const B = BED, bp = [bx((B.x0 + B.x1) / 2, 0.022, (B.z0 + B.z1) / 2, B.x1 - B.x0, 0.022, B.z1 - B.z0, 0x8c6c4e), bx(B.x1 - 0.004, 0.05, (B.z0 + B.z1) / 2, 0.008, 0.07, B.z1 - B.z0, 0x7a5c40), bx((B.x0 + B.x1) / 2, 0.04, (B.z0 + B.z1) / 2, B.x1 - B.x0 - 0.012, 0.018, B.z1 - B.z0 - 0.006, 0xeeeae2)];
        bp.push(bx((B.x0 + B.x1) / 2 - 0.03, 0.051, (B.z0 + B.z1) / 2 + 0.002, B.x1 - B.x0 - 0.08, 0.006, B.z1 - B.z0 - 0.002, 0x8aa0b4), sp(B.x1 - 0.034, 0.054, (B.z0 + B.z1) / 2, 0.022, 0.009, 0.042, 0xf6f4ee));
        g.add(rsMerged(bp, false, 0.85)); }
      // 窗外：天、地、一棵树（四季）
      { const out = new THREE.Group(); g.add(out); const zz = ZB - 0.045;
        SX.skyM = M(0x000000, 1, { emissive: C(0xc8d4e0), emissiveIntensity: 1 }); const sky = mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 + 0.08, 0.2), SX.skyM, out, (WIN.x0 + WIN.x1) / 2, 0.1, zz - 0.02);          // 墙后的天：只从窗里看得到（镜头从上往下看，越往后越显得高，所以天要放低） sky.castShadow = false; sky.receiveShadow = false;
        SX.yardM = M(0xffffff, 0.95); const yard = mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0 + 0.06, 0.1), SX.yardM, out, (WIN.x0 + WIN.x1) / 2, 0.062, zz + 0.012); yard.rotation.x = -Math.PI / 2 + 0.3;
        const tr = []; const tx = WIN.x0 + 0.12, tz = zz + 0.01; tr.push(cy(tx, 0.105, tz, 0.0045, 0.11, 0x6a5848));
        for (const [a, l, y0] of [[-0.7, 0.05, 0.13], [0.6, 0.055, 0.14], [-0.3, 0.045, 0.165], [0.25, 0.04, 0.17], [1.0, 0.035, 0.12]]) tr.push([CYL, rsMx(tx + Math.sin(a) * l / 2, y0 + Math.cos(a) * l / 2, tz, 0, 0, -a, 0.0018, l, 0.0018), 0x6a5848]);
        out.add(rsMerged(tr, true, 0.9));
        SX.crownM = M(0x7fa063, 0.9); SX.crownM.userData.inkFg = true; SX.crown = new THREE.Group(); SX.crown.position.set(tx, 0.165, tz); out.add(SX.crown);
        for (const [x, y, s] of [[-0.028, -0.01, 0.026], [0.026, -0.004, 0.028], [0, 0.02, 0.03], [-0.012, -0.026, 0.02], [0.016, -0.03, 0.02]]) { const b = mesh(SPH, SX.crownM, SX.crown, x, y, 0); b.scale.set(s * 1.15, s, s * 0.7); b.castShadow = false; }
        SX.snowM = M(0xf8f8fa, 0.9); SX.snowM.userData.inkFg = true; SX.snowCap = new THREE.Group(); out.add(SX.snowCap);
        for (const [a, l, y0] of [[-0.7, 0.05, 0.13], [0.6, 0.055, 0.14], [-0.3, 0.045, 0.165], [0.25, 0.04, 0.17]]) { const s = mesh(BOX, SX.snowM, SX.snowCap, tx + Math.sin(a) * l * 0.55, y0 + Math.cos(a) * l * 0.55 + 0.003, tz); s.scale.set(0.004, l * 0.8, 0.004); s.rotation.z = -a; s.castShadow = false; }
        SX.out = out; }
      return g;
    };
    // 软木板和卡片
    const RSCARDS = ['shoe', 'fruit', 'brush', 'camera', 'plan', 'list'], CSLOT = [[-0.056, 0.026], [0, 0.026], [0.056, 0.026], [-0.056, -0.027], [0, -0.027], [0.056, -0.027]];
    const rsBoard = (parent) => {
      const g = new THREE.Group(); g.position.set(BOARD.x, BOARD.y, ZB + 0.004); parent.add(g);
      g.add(rsMerged([bx(0, 0, 0, BOARD.w, BOARD.h, 0.006, 0xb88a5c), bx(0, BOARD.h / 2, 0.001, BOARD.w + 0.008, 0.006, 0.008, 0x7a5a3c), bx(0, -BOARD.h / 2, 0.001, BOARD.w + 0.008, 0.006, 0.008, 0x7a5a3c), bx(-BOARD.w / 2, 0, 0.001, 0.006, BOARD.h, 0.008, 0x7a5a3c), bx(BOARD.w / 2, 0, 0.001, 0.006, BOARD.h, 0.008, 0x7a5a3c)], true, 0.95));
      SX.boardG = g; SX.cards = RSCARDS.map((k, i) => {
        const cg = new THREE.Group(), m = rsInk(M(0xffffff, 0.9, { map: rsIcon(k), emissive: C(LESSON_ACCENT), emissiveIntensity: 0 })); const pap = mesh(BOX, m, cg, 0, 0, 0); pap.scale.set(0.038, 0.043, 0.0016);
        const pin = mesh(SPH, rsInk(M([0xd24a36, 0x4f86b8, 0xf0c84a, 0x6a9a4a, 0xd24a36, LESSON_ACCENT][i], 0.5)), cg, 0, 0.017, 0.002); pin.scale.setScalar(0.0032);
        const [sx, sy] = CSLOT[i]; cg.position.set(sx, sy, 0.0045); cg.rotation.z = [0.05, -0.04, 0.03, -0.05, 0.04, -0.02][i]; cg.userData.home = cg.position.clone(); cg.userData.rz = cg.rotation.z; cg.visible = false; cg.scale.setScalar(0.001); g.add(cg); rsPick(cg);
        return { g: cg, m, pin, k: 0, fade: 0, glow: 0, glowTo: 0 }; });
    };
    // 挂历
    const rsCalendar = (parent) => {
      const g = new THREE.Group(); g.position.set(CAL.x, CAL.y, ZB + 0.004); parent.add(g);
      g.add(rsMerged([bx(0, CAL.h / 2 + 0.004, 0.001, CAL.w * 0.9, 0.007, 0.005, 0x6a7c96), cy(0, CAL.h / 2 + 0.012, 0.002, 0.0022, 0.004, 0x5a5a62, Math.PI / 2)], true, 0.7));
      SX.calM = rsInk(M(0xffffff, 0.9, { map: calTex(12) })); const base = mesh(new THREE.BoxGeometry(CAL.w, CAL.h, 0.002), SX.calM, g, 0, 0, 0);
      const hinge = new THREE.Group(); hinge.position.set(0, CAL.h / 2, 0.0022); g.add(hinge); SX.flipM = rsInk(M(0xffffff, 0.9, { map: calTex(12), transparent: true, opacity: 1 })); const fl = mesh(BOX, SX.flipM, hinge, 0, -CAL.h / 2, 0); fl.scale.set(CAL.w, CAL.h, 0.0012); hinge.visible = false; SX.flip = hinge; fl.raycast = () => {};
      SX.calBase = base; rsPick(base); SX.calG = g;
      // 每周的一小格（第 4 段）：一圈框 + 一个勾
      SX.accM = rsInk(M(LESSON_ACCENT, 0.55, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0.25 }));
      SX.weeks = [0, 1, 2, 3].map(() => { const wg = new THREE.Group(); g.add(wg); const box = new THREE.Group(); wg.add(box); for (const [x, y, w, h] of [[0, 0.0042, 0.0098, 0.0011], [0, -0.0042, 0.0098, 0.0011], [-0.0049, 0, 0.0011, 0.0095], [0.0049, 0, 0.0011, 0.0095]]) { const b = mesh(BOX, SX.accM, box, x, y, 0.0024); b.scale.set(w, h, 0.0008); b.castShadow = false; } box.visible = false; box.scale.setScalar(0.001); const tk = rsTick(0.0085, SX.accM); tk.position.z = 0.0032; wg.add(tk); rsPick(box); return { g: wg, box, tk, k: 0, t: 0 }; });
      // 一年的 12 个小格和小勾
      { const sm = rsInk(M(0xd6d0c4, 0.85)); SX.strip = []; for (let i = 0; i < 12; i++) { const [x, y] = stripXY(i); const sg = new THREE.Group(); sg.position.set(x, y, 0.0022); g.add(sg); const b = mesh(BOX, sm, sg, 0, 0, 0); b.scale.set(0.0052, 0.0052, 0.0006); b.castShadow = false; const tk = rsTick(0.0095, SX.accM); tk.position.set(0.0008, 0.0026, 0.0014); sg.add(tk); SX.strip.push({ g: sg, tk, k: 0 }); }
        SX.nowM = rsInk(M(0x3a3a44, 0.7)); SX.now = mesh(new THREE.TorusGeometry(0.0046, 0.0008, 6, 18), SX.nowM, g, 0, 0, 0.0026); SX.now.castShadow = false; }
    };
    const rsWeekAt = (i, m = 6) => { const sats = []; const n = new Date(YEAR, m, 0).getDate(); for (let d = 1; d <= n; d++) if (new Date(YEAR, m - 1, d).getDay() === 6) sats.push(d); const [px, py] = calCell(m, sats[i]); return calXY(px, py - 6); };

    // ═════ 房间里的东西：读到才出现 ═════
    const rsDusty = (mats) => { for (const m of mats) { m.userData.c0 = m.color.clone(); SX.dust.push(m); } return mats; };
    const rsThings = (R) => {
      const D = DESK, mk = (c, r = 0.8) => rsInk(M(c, r));
      // 本子（打开着，右页三行，第一行一个勾）
      { const g = new THREE.Group(), cv = mk(0x3e5f8a, 0.8), pg = mk(0xf6f2e8, 0.9); SX.nbM = [cv, pg];
        for (const s of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = s * 0.06; g.add(h); rsBox(h, cv, s * 0.0155, 0, 0, 0.031, 0.0016, 0.04); rsBox(h, pg, s * 0.0148, 0.0014, 0, 0.0285, 0.0014, 0.037); }
        const ink = (SX.nbInkM = mk(0x34343c, 0.8)); SX.nbLines = [0, 1, 2].map((i) => { const l = rsBox(g, ink, 0.017, 0.0024, -0.011 + i * 0.011, 0.018, 0.0007, 0.0014); l.userData.x0 = 0.008; l.scale.x = 0.0001; l.position.x = 0.008; return l; });
        SX.nbTicks = [0, 1, 2].map((i) => { const t = rsTick(0.006, SX.accM); t.rotation.x = -Math.PI / 2; t.position.set(0.0045, 0.0026, -0.011 + i * 0.011); g.add(t); return t; });
        g.position.set(-0.152, D.y + 0.001, -0.124); g.rotation.y = 0.32; R.add(g); g.scale.setScalar(0.82); SX.nb = g; rsPick(g);          /* 本子小一点：摊开不比人还宽 */ SX.nbHome = { p: g.position.clone(), q: g.quaternion.clone() }; }
      // 笔（在他右手里）
      SX.pen = new THREE.Group(); { const pm = mk(0x2c3a56, 0.5); const b = mesh(CYL, pm, SX.pen, 0, 0, 0); b.scale.set(0.0013, 0.026, 0.0013); const tip = mesh(new THREE.ConeGeometry(0.0013, 0.004, 8), mk(0xd8d0c0, 0.5), SX.pen, 0, -0.015, 0); tip.rotation.x = Math.PI; }
      // 跑鞋（床前地上）
      { const g = new THREE.Group(), up = mk(0x4f86b8, 0.7), sole = mk(0xf2f0ea, 0.8), lace = mk(0xf2f0ea, 0.7); SX.shoeM = rsDusty([up, lace]);
        for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(s * 0.011, 0, s * 0.004); o.rotation.y = 0.25 + s * 0.08; g.add(o); rsBox(o, sole, 0, 0.002, 0, 0.012, 0.004, 0.03); const b = mesh(SPH, up, o, 0, 0.007, 0.002); b.scale.set(0.0062, 0.0058, 0.0145); const h = mesh(SPH, up, o, 0, 0.009, -0.008); h.scale.set(0.006, 0.008, 0.007); rsBox(o, lace, 0, 0.0122, 0.004, 0.006, 0.0012, 0.009); }
        g.position.set(0.07, FY, -0.052); R.add(g); SX.shoes = g; rsPick(g); g.visible = false; g.scale.setScalar(0.001); }
      // 一盘水果（桌上）
      { const g = new THREE.Group(), plate = mk(0xf2efe8, 0.6), ap = mk(0xc8402e, 0.55), or = mk(0xe8922e, 0.6), ba = mk(0xe8c84a, 0.6); SX.fruitM = rsDusty([ap, or, ba]); SX.fruitC = [C(0x7a5a3a), C(0x8a6a3a), C(0x7a6a3a)];
        const pl = mesh(CYL, plate, g, 0, 0.0016, 0); pl.scale.set(0.02, 0.003, 0.02); mesh(SPH, ap, g, -0.006, 0.0085, 0.004).scale.setScalar(0.0068); mesh(SPH, or, g, 0.007, 0.0082, 0.003).scale.setScalar(0.0064); const b = mesh(new THREE.TorusGeometry(0.009, 0.0026, 8, 16, 2.2), ba, g, 0, 0.0055, -0.007); b.rotation.set(Math.PI / 2, 0, 0.4);
        g.position.set(-0.128, D.y, -0.19); R.add(g); SX.fruit = g; rsPick(g); g.visible = false; g.scale.setScalar(0.001); }
      // 画架（右前角）和画布上的画
      { const g = new THREE.Group(), wd = mk(0x9a7650, 0.8), cvs = mk(0xf6f2e8, 0.9); SX.easelM = rsDusty([wd, cvs]);
        g.add(rsMerged([bx(-0.022, 0.07, 0.006, 0.004, 0.14, 0.004, 0x9a7650, 0, -0.1, 0.12), bx(0.022, 0.07, 0.006, 0.004, 0.14, 0.004, 0x9a7650, 0, -0.1, -0.12), bx(0, 0.065, -0.022, 0.004, 0.13, 0.004, 0x8a6a48, 0, 0.32, 0), bx(0, 0.062, 0.008, 0.06, 0.004, 0.01, 0x8a6a48)], true, 0.8));
        const cg = new THREE.Group(); cg.position.set(0, 0.1, 0.006); cg.rotation.x = -0.1; g.add(cg); rsBox(cg, cvs, 0, 0, 0, 0.056, 0.07, 0.003);
        SX.paint = [[0x6a9ac4, -0.004, 0.012, 0.05, 0.026], [0x7fa063, 0.0, -0.012, 0.05, 0.02], [0xf0c84a, 0.015, 0.018, 0.012, 0.012], [0xc86a4a, -0.012, -0.004, 0.014, 0.012]].map(([c, x, y, w, h]) => { const s = rsBox(cg, mk(c, 0.85), x, y, 0.0018, w, h, 0.0006); s.scale.x = 0.0001; s.userData.w = w; SX.easelM.push(s.material); s.material.userData.c0 = s.material.color.clone(); SX.dust.push(s.material); return s; });
        g.position.set(0.255, FY, 0.03); g.rotation.y = -0.55; R.add(g); SX.easel = g; SX.canvas = cg; rsPick(g); g.visible = false; g.scale.setScalar(0.001); }
      // 盖在画架上的外套（第 3 段）
      { const g = new THREE.Group(), jm = mk(0x6a6474, 0.95); const b = rsBox(g, jm, 0, -0.006, 0.002, 0.062, 0.05, 0.008); b.rotation.set(0.12, 0, 0.06); const hd = mesh(SPH, jm, g, 0.004, 0.02, -0.002); hd.scale.set(0.022, 0.012, 0.012); for (const s of [-1, 1]) { const a = rsBox(g, jm, s * 0.027, -0.034, 0.006, 0.012, 0.046, 0.008); a.rotation.set(0.1, 0, s * 0.22); } SX.jacket = g; g.visible = false; SX.canvas.add(g); g.position.set(0, 0.008, 0.008); }
      // 相机（窗台上）
      { const g = new THREE.Group(), bm = mk(0x3c3e46, 0.5), lm = mk(0x9ab0c4, 0.3); SX.camM = rsDusty([bm]); rsBox(g, bm, 0, 0.008, 0, 0.026, 0.016, 0.012); const l = mesh(CYL, bm, g, 0.002, 0.008, 0.009); l.rotation.x = Math.PI / 2; l.scale.set(0.0062, 0.008, 0.0062); const gl = mesh(CYL, lm, g, 0.002, 0.008, 0.0132); gl.rotation.x = Math.PI / 2; gl.scale.set(0.0045, 0.001, 0.0045); rsBox(g, bm, -0.006, 0.018, 0, 0.008, 0.004, 0.008);
        SX.flash = glowHalo(0.04, 0xfff4d8, 0); SX.flash.position.set(0.002, 0.01, 0.016); g.add(SX.flash);
        g.position.set(0.16, WIN.y0, ZB + 0.012); g.rotation.y = -0.2; R.add(g); SX.camera = g; rsPick(g); g.visible = false; g.scale.setScalar(0.001); }
      // 学习计划表（桌上一张表 → 第 3 段滑到桌下）
      { const g = new THREE.Group(), m = rsInk(M(0xffffff, 0.9, { map: rsIcon('plan') })); SX.sheetM = rsDusty([m]); const s = rsBox(g, m, 0, 0.0006, 0, 0.03, 0.0012, 0.034); s.rotation.x = 0; g.position.set(-0.198, D.y, -0.152); g.rotation.y = 0.2; R.add(g); SX.sheet = g; rsPick(g); g.visible = false; g.scale.setScalar(0.001); SX.sheetA = { p: g.position.clone(), ry: 0.2 }; SX.sheetB = { p: rsV(-0.165, FY + 0.0008, -0.1), ry: 0.9 }; }
      // 桌上几本书：乱放 → 摞整齐（organized）
      { SX.desk3 = [[0x6a7a9a, [-0.176, -0.19, 0.45, 0.0, 0]], [0x9a6a5a, [-0.173, -0.19, -0.4, 0.0, 0.0071]], [0x6a8a6a, [-0.178, -0.19, 0.25, 0.0, 0.0142]]].map(([c, a], i) => { const g = new THREE.Group(), cv = mk(c, 0.8), pg = mk(0xf0ece2, 0.9); rsBox(g, cv, 0, 0.0035, 0, 0.026, 0.007, 0.034); rsBox(g, pg, 0.0012, 0.0035, 0, 0.024, 0.0056, 0.0322); R.add(g); rsPick(g); g.userData.mess = { x: a[0], z: a[1], ry: a[2], tilt: a[3], y: a[4] }; g.userData.tidy = { x: -0.176, z: -0.19, ry: 0.0, y: i * 0.0071 }; return g; }); }
      // 高得离谱的书摞（第 3 段）→ 缩到够得着、四本（第 4 段）
      { SX.tower = new THREE.Group(); SX.tower.position.set(TOWER.x, FY, TOWER.z); R.add(SX.tower); const cols = [0x6a7a9a, 0x9a6a5a, 0x6a8a6a, 0x8a7a5a, 0x7a5a7a, 0x5a7a8a, 0xa08a5a]; SX.tb = [];
        for (let i = 0; i < 44; i++) { const g = new THREE.Group(), cv = rsInk(M(cols[(i * 3) % 7], 0.8, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0 })), pg = mk(0xf0ece2, 0.9); const h = 0.0074 + 0.0012 * ((i * 7) % 3); rsBox(g, cv, 0, h / 2, 0, 0.034 - 0.003 * ((i * 5) % 3), h, 0.044 - 0.004 * ((i * 3) % 2)); rsBox(g, pg, 0.0016, h / 2, 0, 0.03 - 0.003 * ((i * 5) % 3), h * 0.78, 0.04 - 0.004 * ((i * 3) % 2)); g.userData.h = h; g.userData.ry = ((i * 37) % 11 - 5) * 0.02; g.userData.dx = ((i * 13) % 7 - 3) * 0.0006; g.rotation.y = g.userData.ry; g.position.x = g.userData.dx; g.visible = false; SX.tower.add(g); SX.tb.push({ g, m: cv }); }
        let y = 0; for (const b of SX.tb) { b.g.userData.y = y; y += b.g.userData.h; } rsPick(SX.tower); }
      // 手机（桌上）和它上面冒出的小气泡（只有图）
      { const g = new THREE.Group(), cm = mk(0x26282e, 0.4); SX.phoneScr = M(0x1c2028, 0.4, { emissive: C(0xcfe0ff), emissiveIntensity: 0 }); SX.phoneScr.userData.inkFg = true; rsBox(g, cm, 0, 0.0012, 0, 0.012, 0.0024, 0.022); rsBox(g, SX.phoneScr, 0, 0.0026, 0, 0.0104, 0.0006, 0.019); g.position.set(-0.122, D.y, -0.078); g.rotation.y = 0.5; R.add(g); SX.phone = g; rsPick(g); }
      const bubble = (kind) => { const g = new THREE.Group(), m = rsInk(M(0xffffff, 0.9, { map: rsIcon(kind), emissive: C(0xffffff), emissiveIntensity: 0.12 })); const b = rsBox(g, m, 0, 0, 0, 0.03, 0.033, 0.0016); const tail = rsBox(g, rsInk(M(0xf7f3e8, 0.9)), -0.008, -0.019, 0, 0.006, 0.008, 0.0014); tail.rotation.z = 0.6; g.visible = false; g.scale.setScalar(0.001); TH.add(g); rsPick(g); return { g, m, b }; };
      SX.phoneBub = bubble('books'); SX.momBub = bubble('books');
      // 窗外的烟花
      { const N = 420, pos = new Float32Array(N * 3), col = new Float32Array(N * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const fm = new THREE.PointsMaterial({ size: 0.014, vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }); const pts = new THREE.Points(geo, fm); pts.frustumCulled = false; pts.raycast = () => {}; pts.userData.noFrame = true; pts.userData.noOutline = true; pts.visible = false; SX.out.add(pts);
        SX.fw = { pts, pos, col, N, v: new Float32Array(N * 3), life: new Float32Array(N), c0: new Float32Array(N * 3), bursts: [], i: 0 }; }
    };
    const rsBurst = (x, y, hex, d = 0) => { SX.fw.bursts.push({ x, y, c: C(hex), t: -d }); };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', -0.03, 0.135, -0.07, 0.77, 0.25, 0.3, TH); frameBox('stageC', -0.03, 0.135, -0.03, 0.79, 0.26, 0.4, TH);          // 左边让出控制卡的位置
      const pc = (SX.pc = {}); SX.R = rsRoom(); pc.room = piece(SX.R, 0, 0, false);
      rsBoard(SX.R); rsCalendar(SX.R); rsThings(SX.R);
      SX.hero = rsPerson(HH, { top: 0x46607a, legs: 0x3a3e48, collar: 0xe8e4da, hair: 0x18130f });          // 学生：灰蓝毛衣、白领
      SX.mom = rsPerson(HH * 1.08, { woman: true, bun: true, top: 0xe6ddd0, cardigan: 0x9a7a62, legs: 0x4a4650, skirt: 0x5a5a66, hair: 0x2a1d16 });
      TH.add(SX.pen); SX.pen.visible = false;          // 笔：握在手里（写字、走路）或平放在摊开的本子左页上（本子捧在手里时，不插进本子）；换位置时慢慢滑过去
      SX.penAH = new THREE.Object3D(); SX.hero.hand[1].add(SX.penAH); SX.penAH.position.set(0, -0.016 * HH, 0.006 * HH); SX.penAH.rotation.set(0.6, 0, 0);
      SX.penAN = new THREE.Object3D(); SX.nb.add(SX.penAN); SX.penAN.position.set(-0.0165, 0.0047, 0.002); SX.penAN.quaternion.setFromEuler(new THREE.Euler(0, 0, -0.06)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)));
      SX.penBl = null; SX.penAnc = null;
      // 颜色槽：folk = 学生（people、you、student）；chopin = 决心（本子、卡片）；bal = 家人和朋友（妈妈、手机）
      ACT.folk.mats.push(...SX.hero.mats.filter((m) => m !== SX.hero.faceM));
      ACT.chopin.mats.push(...SX.nbM, ...SX.cards.map((c) => c.m));
      ACT.bal.mats.push(...SX.mom.mats.filter((m) => m !== SX.mom.faceM), SX.phoneScr);
      for (const o of [SX.R, ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });
      rsState('p1', true);
    };
    const ensurePaper = () => {};

    // ═════ 每一段开头世界的样子（直接跳到这一段、拨时间时用：前面几段做完的样子）═════
    const PK = ['p1', 'p2', 'p3', 'p4'], NO = (k) => PK.indexOf(k) + 1;
    const SEASON = { 1: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 2, 9: 3, 10: 3, 11: 3, 12: 0 };          // 冬、春、夏、秋
    const rsMonth = (m, inst = true, yr = YEAR) => { SX.month = m; SX.year = yr; SX.calM.map = calTex(m, yr); SX.calM.needsUpdate = true; SX.seasonTo = SEASON[m]; if (inst) SX.season = SX.seasonTo; const [x, y] = stripXY(m - 1); SX.now.position.set(x, y, 0.0026); };
    const rsFlipTo = (m, d = 0, dur = 0.42) => {          // 翻一页：旧的那页掀起来翻过去，下面是新的一页
      rsTw(dur, (k) => { if (k <= 0) return; if (!SX.flip.visible || SX.flip.userData.to !== m) { SX.flipM.map = calTex(SX.month, SX.year); SX.flipM.needsUpdate = true; SX.flip.userData.to = m; SX.flip.visible = true; rsMonth(m, false); }
        SX.flip.rotation.x = -2.9 * k; SX.flipM.opacity = 1 - ss(0.55, 1, k); if (k >= 1) SX.flip.visible = false; }, d, (k) => k * k * (3 - 2 * k));
    };
    const rsCardShow = (i, on, inst = false, from = null, d = 0) => {
      const c = SX.cards[i]; c.on = on;
      if (inst) { c.k = on ? 1 : 0; c.g.visible = on; c.g.scale.setScalar(on ? 1 : 0.001); c.g.position.copy(c.g.userData.home); return; }
      if (!on) { rsTw(0.3, (k) => { c.g.scale.setScalar(Math.max(0.001, 1 - k)); if (k >= 1) c.g.visible = false; }, d); return; }
      const p0 = from ? SX.boardG.worldToLocal(TH.localToWorld(from.clone())) : c.g.userData.home.clone().add(rsV(0, 0, 0.02));
      rsTw(0.75, (k) => { if (k <= 0) return; c.g.visible = true; const h = c.g.userData.home; c.g.position.lerpVectors(p0, h, k); c.g.position.z += 0.03 * Math.sin(Math.PI * k); c.g.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * k)); c.g.rotation.z = c.g.userData.rz + (1 - k) * 0.6; }, d);
    };
    const rsCardFade = (i, f, inst = false, d = 0) => { const c = SX.cards[i]; if (inst) { c.fade = f; return; } const a = c.fade; rsTw(0.55, (k) => { c.fade = L01(a, f, k); }, d); };
    const rsCardGlow = (i, v) => { SX.cards[i].glowTo = v; };
    const rsGrow = (o, on, inst = false, d = 0, dur = 0.5) => { if (inst) { o.visible = on; o.scale.setScalar(on ? 1 : 0.001); return; } if (on) rsTw(dur, (k) => { if (k <= 0) return; o.visible = true; o.scale.setScalar(Math.max(0.001, back(k))); }, d, (k) => k); else rsTw(0.35, (k) => { o.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) o.visible = false; }, d, (k) => k); };
    const rsDust = (v, inst = false, d = 0, dur = 1.6) => { const a = SX.dustK ?? 0; if (inst) { SX.dustK = v; rsDustApply(); return; } rsTw(dur, (k) => { SX.dustK = L01(a, v, k); rsDustApply(); }, d); };
    const DUSTC = C(0xb6b0a6);
    const rsDustApply = () => { const k = SX.dustK ?? 0; for (const m of SX.dust) { m.color.copy(m.userData.c0).lerp(DUSTC, 0.72 * k); if (m.userData.base) m.userData.base.copy(m.color); } SX.fruitM.forEach((m, i) => { m.color.copy(m.userData.c0).lerp(SX.fruitC[i], 0.75 * k); if (m.userData.base) m.userData.base.copy(m.color); }); };
    const rsTowerTo = (n, dur = 1.4, d = 0) => { const a = SX.towerN ?? 0; if (dur <= 0) { SX.towerN = n; rsTowerApply(); return; } rsTw(dur, (k) => { SX.towerN = L01(a, n, k); rsTowerApply(); }, d); };
    const rsTowerApply = () => { const n = SX.towerN ?? 0; SX.tb.forEach((b, i) => { const k = clamp01(n - i); b.g.visible = k > 0.001; if (!b.g.visible) { b.g.position.y = 0; return; } b.g.position.y = b.g.userData.y + (1 - k) * 0.02; b.g.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * k)); }); };
    const rsSheet = (under, inst = false, d = 0) => { const A = under ? SX.sheetA : SX.sheetB, B = under ? SX.sheetB : SX.sheetA, g = SX.sheet; const set = (k) => { g.position.lerpVectors(A.p, B.p, k); g.position.y += 0.012 * Math.sin(Math.PI * k); g.rotation.y = L01(A.ry, B.ry, k); g.rotation.z = (under ? 1 : -1) * 0.9 * Math.sin(Math.PI * k); }; if (inst) set(1); else rsTw(1.1, set, d); };
    const rsBooks = (tidy, inst = false, d = 0) => { SX.desk3.forEach((g, i) => { const a = g.userData.mess, b = g.userData.tidy, set = (k) => { const kk = tidy ? k : 1 - k; g.position.set(L01(a.x, b.x, kk), DESK.y + L01(a.y ?? 0, b.y, kk) + 0.008 * Math.sin(Math.PI * k), L01(a.z, b.z, kk)); g.rotation.set(0, L01(a.ry, b.ry, kk), L01(a.tilt * 30, 0, kk)); }; if (inst) set(1); else rsTw(0.7, set, d + 0.18 * i); }); };
    const rsPaint = (on, inst = false, d = 0) => { SX.paint.forEach((s, i) => { const set = (k) => { s.scale.x = Math.max(0.0001, (on ? k : 1 - k) * s.userData.w); s.position.x = s.position.x; }; if (inst) set(1); else rsTw(0.35, set, d + 0.18 * i); }); };
    const rsJacket = (on, inst = false, d = 0) => { const j = SX.jacket; if (inst) { j.visible = on; j.position.y = 0.008; return; } rsTw(0.6, (k) => { if (k <= 0) return; j.visible = true; const kk = on ? k : 1 - k; j.position.y = 0.008 + (1 - kk) * 0.06; j.scale.setScalar(Math.max(0.001, kk)); if (!on && k >= 1) j.visible = false; }, d); };
    const rsLines = (n, inst = false, d = 0) => { SX.nbLines.forEach((l, i) => { const on = i < n, cur = l.scale.x > 0.01; if (on === cur && !inst) return; const set = (k) => { const kk = on ? k : 1 - k; l.scale.x = Math.max(0.0001, kk * 0.018); l.position.x = 0.008 + kk * 0.009; }; if (inst) set(1); else rsTw(0.45, set, d + 0.5 * Math.max(0, i - (SX.linesN ?? 0))); }); SX.linesN = n; };
    const rsTickOn = (t, on, inst = false, d = 0, dur = 0.35) => { if (inst) { t.visible = on; t.scale.setScalar(on ? 1 : 0.001); return; } rsTw(dur, (k) => { if (k <= 0) return; t.visible = true; t.scale.setScalar(Math.max(0.001, on ? back(k) : 1 - k)); if (!on && k >= 1) t.visible = false; }, d, (k) => k); };
    const rsSeasonCol = { crown: [C(0x7fa063), C(0xf0c6cc), C(0x6f9a52), C(0xd89a48)], yard: [C(0xf2f3f6), C(0xb8c8a0), C(0x9ab880), C(0xc8b088)], sky: [C(0xd8e2ec), C(0xe2e8f0), C(0xd6e4ee), C(0xece2d2)] };
    const rsState = (key, inst = true) => {
      const n = NO(key), H = SX.hero;
      SX.tw.length = 0; SX.movers.length = 0; SX.night = n === 1 ? 1 : 0; SX.nightK = SX.night;
      rsMonth(n === 1 ? 12 : n === 2 || n === 3 ? 1 : 6, true, n === 1 ? YEAR - 1 : YEAR);
      SX.flip.visible = false; SX.calPulse = 0; SX.calG.scale.setScalar(1);
      SX.cards.forEach((c, i) => { rsCardShow(i, n >= 3 && i < 5, true); c.fade = n >= 4 && i < 5 ? 1 : 0; c.glow = c.glowTo = 0; });
      for (const o of [SX.shoes, SX.fruit, SX.easel, SX.camera, SX.sheet]) rsGrow(o, n >= 3, true);
      rsPaint(n >= 3, true); rsJacket(n >= 4, true); rsDust(n >= 4 ? 1 : 0, true); rsSheet(n >= 4, true); if (n < 4) { SX.sheet.position.copy(SX.sheetA.p); SX.sheet.rotation.set(0, SX.sheetA.ry, 0); }
      rsBooks(n >= 3, true); if (n < 3) rsBooks(false, true);
      rsTowerTo(n >= 4 ? 44 : 0, 0);
      SX.weeks.forEach((w) => { const [x, y] = rsWeekAt(SX.weeks.indexOf(w)); w.g.position.set(x, y, 0); rsTickOn(w.box, false, true); rsTickOn(w.tk, false, true); });
      SX.strip.forEach((s) => rsTickOn(s.tk, false, true));
      rsLines(n >= 2 ? 3 : 0, true); SX.nbTicks.forEach((t, i) => rsTickOn(t, n >= 2 && i === 0, true));
      SX.nbMode = 'desk'; SX.nbK = 1; SX.nb.position.copy(SX.nbHome.p); SX.nb.quaternion.copy(SX.nbHome.q);
      SX.phoneScr.emissiveIntensity = 0; for (const B of [SX.phoneBub, SX.momBub]) rsGrow(B.g, false, true);
      SX.door.rotation.y = 0; SX.penSnap = true; SX.penBl = null; SX.flashK = 0; SX.fw.bursts.length = 0; SX.fw.life.fill(0); SX.fw.pts.visible = false;
      SX.tb.forEach((b) => { b.m.emissiveIntensity = 0; }); SX.accM.emissiveIntensity = 0.25;
      // 人
      for (const F of SX.all) { F.mv = null; F.walking = false; F.pop = null; F.ps = 1; poseSet(F, {}); F.lookTo = 0; F.pointT = null; F.yawTo = null; F.nod = 0; F.write = 0; F.writeTo = 0; F.offer = 0; F.offerTo = 0; F.pinky = 0; F.pinkyTo = 0; F.reachUp = 0; F.reachTo = 0; F.seat = null; F.seatK = 0; }
      SX.mom.root.visible = false;
      H.root.visible = SX.pc.room.to > 0; H.root.scale.setScalar(1); SX.pen.visible = n === 1;
      if (n === 1) { rsStand(H, SEAT.x, SEAT.z, SEAT.yaw); rsSit(H, SEAT.y); H.seatK = 1; poseSet(H, {}); setFace(H, 'neutral'); }
      else if (n === 2) { rsStand(H, SEAT.x, SEAT.z, SEAT.yaw); rsSit(H, SEAT.y); H.seatK = 1; setFace(H, 'smile'); }
      else if (n === 3) { rsStand(H, ...SPOT.mid, 0.25); setFace(H, 'smile'); SX.nbMode = 'hands'; SX.pen.visible = true; poseSet(H, { hold: 1 }); }
      else { rsStand(H, ...SPOT.bed, 0.15); rsSit(H, BED.y); H.seatK = 1; poseSet(H, { back: 0.25 }); setFace(H, 'sad'); H.lookTo = -0.45; }
      SX.on = key;
    };
    const rsPersonReset = (F) => { F.root.visible = false; F.mv = null; F.walking = false; F.pop = null; poseSet(F, {}); F.pk = {}; };
    const sxReset = () => {          // 从头读：回到跨年夜，人和东西都在第一次打开的样子
      for (const F of SX.all) rsPersonReset(F);
      SX.pops.clear(); Object.assign(SX, { vz: null, prev: null, fwd: false, lastRead: null });
      rsState('p1', true); SX.on = CUR;
    };
    const KEEP = {};
    const sceneTo = (key) => {          // 换段：同一间屋子，不收；接着读时人留着走到新位置，跳着读时直接摆成这一段开头的样子
      const prev = SX.on, fwd = !!prev && NO(key) === NO(prev) + 1; SX.prev = prev; SX.fwd = fwd;
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
      SX.vz = null;
    };
    const rsFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = rsFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const rsStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    // 一段的开头：接着读时从上一段的样子演过来；跳着读（或拨时间）时直接摆成这一段开头的样子
    const rsEnter = (key) => {
      rsStart(); const up = SX.pc.room.to > 0; if (!up) rise(SX.pc.room, 0);
      const fwd = SX.fwd && SX.prev && up; SX.fwd = false;
      if (!fwd) { rsState(key, true); if (!up) rsIn(SX.hero, 0.6); }
      SX.on = key; return fwd;
    };
    const rsP = (x, y, z) => () => rsV(x, y, z);
    const rsCalTop = () => toTH(SX.calG, 0, 0.02, 0.01);
    const rsBoardTop = () => toTH(SX.boardG, 0, 0.02, 0.01);
    const rsNbPos = () => SX.nb.getWorldPosition(new V3()).applyMatrix4(new THREE.Matrix4().copy(TH.matrixWorld).invert());
    // ── 声音：跨年的烟花、翻挂历、手机响一下
    const rsSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const noise = (at, len, a, f0, f1) => { const n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.4); const s = c.createBufferSource(); s.buffer = buf; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f0, t0 + at); fl.frequency.exponentialRampToValueAtTime(f1, t0 + at + len); const g = c.createGain(); g.gain.value = a; s.connect(fl).connect(g).connect(SND.out); s.start(t0 + at); };
      if (kind === 'fw') { noise(0, 0.5, 0.05, 900, 120); noise(0.35, 0.6, 0.035, 700, 100); }
      else if (kind === 'page') noise(0, 0.18, 0.02, 3000, 900);
      else if (kind === 'ding') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 1320; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.03, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.55); }
    };
    // ── 本子：在桌上 / 在他两手之间 / 递向我们
    const rsNbTo = (mode, dur = 0.6, d = 0) => { rsTw(dur, (k) => { if (k <= 0) return; if (SX.nbMode !== mode) { SX.nbFrom = { p: SX.nb.position.clone(), q: SX.nb.quaternion.clone() }; SX.nbMode = mode; } SX.nbK = k; }, d); };
    const rsWrite = (F, on) => { F.writeTo = on ? 1 : 0; SX.pen.visible = true; };

    const PX = {
      p1: {
        anchors: { folk: () => rsTop(SX.hero), chopin: (t) => (/Year|year/.test(t || '') ? rsCalTop() : rsNbPos().add(rsV(-0.03, 0.05, 0.02))), bal: () => rsTop(SX.hero) },
        beats: [
          { at: 0, run: () => { const fw = rsEnter('p1'); mood('rsn', 2); SX.night = 1; const H = SX.hero; if (!fw) { rsStand(H, SEAT.x, SEAT.z, SEAT.yaw); rsSit(H, SEAT.y); H.seatK = 1; } poseSet(H, {}); setFace(H, 'neutral'); rsWrite(H, false); SX.pen.visible = true; look('folk', () => rsMid(SX.hero), { ang: 0.6, I: 0.7 }); } },          // 跨年夜：台灯下，桌上一本打开的本子
          { at: 5, run: () => { const H = SX.hero; poseSet(H, { think: 0.8 }); H.lookTo = 0.3; exprTo(H, 'focus'); } },          // what a resolution is：想一想
          { at: 11, run: () => { const H = SX.hero; poseSet(H, {}); H.lookTo = 0; H.pinkyTo = 1; rsYaw(H, -0.35); exprTo(H, 'smile'); H.nod = 1.2; look('folk', () => rsMid(SX.hero), { ang: 0.4, I: 1.0 }); } },          // a promise that you make to yourself：自己跟自己拉钩
          { at: 14, run: () => auto2('folk', 'make to yourself') },
          { at: 15, run: () => { const H = SX.hero; H.pinkyTo = 0; rsYaw(H, SEAT.yaw); rsWrite(H, true); rsLines(1, false, 0.15); rsTickOn(SX.nbTicks[0], true, false, 0.6); look('chopin', () => rsNbPos(), { ang: 0.35, I: 1.0 }); } },          // 本子上落下第一行、第一个勾
          { at: 18, run: () => { rsLines(3, false, 0.0); } },          // People make resolutions：接着写下第二、三行
          { at: 21, run: () => { const H = SX.hero; rsWrite(H, false); poseSet(H, { up: 0.35 }); exprTo(H, 'proud'); look('folk', () => rsMid(SX.hero), { ang: 0.4, I: 0.9 }); } },          // to improve their life：抬起头，坐直
          { at: 21, run: () => auto2('folk', 'improve their life') },
          { at: 30, run: () => { rsFlipTo(1, 0.1, 0.6); rsSnd('page'); SX.calPulse = 1; const H = SX.hero; poseSet(H, {}); rsYaw(H, 0.35); H.lookTo = 0.35; exprTo(H, 'joy'); look('chopin', rsCalTop, { ang: 0.4, I: 1.0 }); } },          // New Year’s resolution：挂历 12 翻成 1
          { at: 31, run: () => { SX.fw.pts.visible = true; rsBurst(0.17, 0.165, 0xff8a5a, 0.2); rsBurst(0.24, 0.18, 0xffd070, 0.55); rsBurst(0.2, 0.15, 0x8ad0ff, 0.9); rsSnd('fw'); } },          // 窗外放起烟花
          { at: 30, run: () => auto2('chopin', 'New Year’s resolution') },
          { at: 35, run: () => { SX.calPulse = 1; SX.fw.pts.visible = true; rsBurst(0.21, 0.17, 0xff6a8a, 0); rsBurst(0.155, 0.16, 0xfff0a0, 0.4); rsBurst(0.25, 0.155, 0xffa0d8, 0.8); look('chopin', rsCalTop, { ang: 0.35, I: 1.0 }); } },          // the start of the year：挂历上新年的第一页
          { at: 35, run: () => auto2('chopin', 'the start of the year') },
          { at: 45, run: () => { const H = SX.hero; rsYaw(H, SEAT.yaw); H.lookTo = 0; rsWrite(H, true); exprTo(H, 'smile'); SX.nbGlow = 1; SX.fw.pts.visible = true; rsBurst(0.235, 0.17, 0xffb060, 0.1); look('chopin', () => rsNbPos(), { ang: 0.35, I: 0.9 }); } },          // for making resolutions：回到本子上
        ],
        tableau: Array(5).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => rsTop(SX.hero), chopin: () => rsBoardTop(), bal: () => rsTop(SX.hero) },
        beats: [
          { at: 0, run: () => { const fw = rsEnter('p2'); mood('day', 1.2); SX.night = 0; const H = SX.hero; rsWrite(H, false); H.seat = null; rsNbTo('hands', 0.7, 0.5); poseSet(H, { hold: 1 }); exprTo(H, 'smile');          // 一月：天亮了，他拿起本子站起来
              rsGo(H, [SPOT.mid], 1.1, 0.45, { then: (F) => { rsYaw(F, 0.25); } }); if (fw) rsFlipTo(1, 0, 0.01); look('chopin', rsBoardTop, { ang: 0.8, I: 0.8 }); } },
          { at: 8, run: () => { look('folk', () => rsMid(SX.hero), { ang: 0.5, I: 0.9 }); } },          // physical health
          { at: 17, run: () => { rsCardShow(0, true, false, rsNbPos()); rsGrow(SX.shoes, true, false, 0.55); rsCardGlow(0, 1); look('chopin', rsBoardTop, { ang: 0.6, I: 1.0 }); } },          // exercise more：跑鞋的卡片上板，床前多了一双跑鞋
          { at: 17, run: () => auto2('folk', 'exercise more') },
          { at: 20, run: () => { rsCardGlow(0, 0); rsCardShow(1, true, false, rsNbPos()); rsGrow(SX.fruit, true, false, 0.55); rsCardGlow(1, 1); } },          // eat more healthily：水果的卡片上板，桌上多了一盘水果
          { at: 20, run: () => auto2('folk', 'eat more healthily') },
          { at: 24, run: () => { rsCardGlow(1, 0); const H = SX.hero; poseSet(H, { hold: 1, think: 0.3 }); H.lookTo = -0.3; exprTo(H, 'focus'); } },          // learning new things：想一想
          { at: 36, run: () => { const H = SX.hero; poseSet(H, { hold: 1 }); H.lookTo = 0; exprTo(H, 'smile'); SX.hero.lookTo = -0.2; look('chopin', rsBoardTop, { ang: 0.5, I: 1.0 }); } },          // are going to …：先是两张卡片上板——还没做，是打算
          { at: 39, run: () => auto2('folk', 'take up a hobby') },
          { at: 44, run: () => { rsCardShow(2, true, false, rsNbPos()); rsCardGlow(2, 1); rsGrow(SX.easel, true, false, 0.45); rsPaint(true, false, 0.85); rsFace(SX.hero, 0.255, 0.03); SX.hero.lookTo = 0.2; look('folk', () => toTH(SX.easel, 0, 0.1, 0), { ang: 0.4, I: 1.0 }); } },          // painting：真画起来，画架上落下几笔
          { at: 46, run: () => { rsCardGlow(2, 0); rsCardShow(3, true, false, rsNbPos()); rsCardGlow(3, 1); rsGrow(SX.camera, true, false, 0.4); rsTw(0.5, (k) => { if (k >= 1 && !SX.flashDone) { SX.flashDone = true; SX.flashK = 1.2; } }, 0.1); SX.flashDone = false; SX.hero.lookTo = 0.5; look('folk', () => toTH(SX.camera, 0, 0.02, 0), { ang: 0.4, I: 1.0 }); } },          // photography：窗台上的相机闪一下
          { at: 49, run: () => { rsCardGlow(3, 0); rsYaw(SX.hero, 0.25); SX.hero.lookTo = 0; look('folk', () => rsMid(SX.hero), { ang: 0.5, I: 0.9 }); } },
          { at: 56, run: () => { const H = SX.hero; poseSet(H, { hold: 1, up: 0.32 }); exprTo(H, 'proud'); } },          // becoming more confident：站直，抬起头
          { at: 57, run: () => auto2('folk', 'more confident or organized') },
          { at: 59, run: () => { rsBooks(true); look('folk', () => rsV(-0.2, DESK.y + 0.02, -0.19), { ang: 0.4, I: 1.0 }); } },          // organized：桌上乱放的书摞整齐
          { at: 64, run: () => { const H = SX.hero; poseSet(H, { hold: 1 }); exprTo(H, 'smile'); look('folk', () => rsMid(SX.hero), { ang: 0.4, I: 0.9 }); } },          // a student
          { at: 66, run: () => { rsCardShow(4, true, false, rsNbPos()); rsCardGlow(4, 1); look('chopin', rsBoardTop, { ang: 0.5, I: 1.0 }); } },          // may decide to start：计划表的卡片先上板
          { at: 70, run: () => { rsGrow(SX.sheet, true); auto2('chopin', 'a new study plan'); } },          // a new study plan：桌上多了一张计划表
        ],
        tableau: Array(7).fill(() => {}),
      },
      p3: {
        anchors: { folk: () => rsTop(SX.hero), chopin: (t) => (/difficult/.test(t || '') ? rsV(TOWER.x + 0.05, 0.25, TOWER.z) : /common/.test(t || '') ? rsCalTop() : rsBoardTop()), bal: () => rsTop(SX.hero) },
        beats: [
          { at: 0, run: () => { const fw = rsEnter('p3'); mood('day', 1.2); const H = SX.hero; SX.cards.forEach((c, i) => rsCardGlow(i, 0)); if (!fw) { rsStand(H, ...SPOT.mid, 0.25); SX.nbMode = 'hands'; poseSet(H, { hold: 1 }); }
              [SX.shoes, SX.fruit, SX.easel, SX.camera, SX.sheet].forEach((o, i) => { SX.pulseO = SX.pulseO || []; SX.pulseO.push({ o, t: -0.35 * i }); }); look('chopin', rsBoardTop, { ang: 1.0, I: 0.7 }); } },          // Although there are differences：几样东西各不相同，一样样轻轻一跳
          { at: 7, run: () => { const H = SX.hero; rsGo(H, [[-0.096, -0.05]], 0.6, 0.05, { then: (F) => { rsFace(F, -0.152, -0.124); rsNbTo('desk', 0.45); poseSet(F, {}); rsGo(F, [[0.04, 0.004], SPOT.bed], 1.4, 0.45, { then: (Q) => { rsYaw(Q, 0.15); rsSit(Q, BED.y); poseSet(Q, { back: 0.25 }); exprTo(Q, 'neutral'); } }); } }); look('chopin', rsCalTop, { ang: 0.5, I: 0.9 }); } },          // one thing in common：他把本子放下，走去床边
          { at: 8, run: () => { [2, 3, 4, 5, 6].forEach((m, i) => rsFlipTo(m, 0.55 * i + 0.2, 0.42)); } },          // 挂历哗哗翻过几个月，窗外雪化了、开花、长满叶子
          { at: 7, run: () => auto2('chopin', 'one thing in common') },
          { at: 12, run: () => { rsDust(1, false, 0.0, 1.3); rsJacket(true, false, 0.2); rsSheet(true, false, 0.4); exprTo(SX.hero, 'neutral'); look('folk', () => toTH(SX.shoes, 0, 0.02, 0), { ang: 0.9, I: 0.9 }); } },          // hardly ever keep them：跑鞋落灰、画架被外套盖住、计划表滑到桌下
          { at: 12, run: () => auto2('folk', 'hardly ever keep them') },
          { at: 19, run: () => { const H = SX.hero; H.lookTo = -0.35; look('folk', () => rsMid(SX.hero), { ang: 0.5, I: 0.8 }); } },          // good reasons for this
          { at: 27, run: () => { rsTowerTo(44, 1.3, 0.05); look('chopin', () => rsV(TOWER.x, 0.2, TOWER.z), { ang: 0.8, I: 1.0 }); } },          // the resolutions may be too difficult：桌前一摞书高得离谱
          { at: 28, run: () => { const H = SX.hero; poseSet(H, { back: 0.5 }); H.lookTo = -0.55; exprTo(H, 'surprise'); } },
          { at: 28, run: () => auto2('chopin', 'too difficult to keep') },
          { at: 30, run: () => { exprTo(SX.hero, 'sad'); } },
          { at: 33, run: () => { const H = SX.hero; H.lookTo = 0.5; poseSet(H, { back: 0.25 }); exprTo(H, 'neutral'); [0, 1, 2, 3, 4].forEach((i) => rsCardFade(i, 1, false, 0.22 * i)); look('chopin', rsBoardTop, { ang: 0.6, I: 1.0 }); } },          // just forget about them：他转开头，软木板上的卡片一张张淡下去
          { at: 36, run: () => auto2('folk', 'forget about them') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p4: {
        anchors: { folk: () => rsTop(SX.hero), chopin: (t) => (/possible/.test(t || '') ? rsV(TOWER.x + 0.06, 0.25, TOWER.z) : /mini/.test(t || '') ? rsCalTop() : rsBoardTop()), bal: () => (SX.mom.root.visible ? rsTop(SX.mom) : rsTop(SX.hero)) },
        beats: [
          { at: 0, run: () => { const fw = rsEnter('p4'); mood('day', 1.2); const H = SX.hero; if (!fw) { rsStand(H, ...SPOT.bed, 0.15); rsSit(H, BED.y); H.seatK = 1; }          // To make your resolutions work：重新来过——他站起来，屋里的灰一点点擦掉
              H.seat = null; poseSet(H, {}); H.lookTo = 0; exprTo(H, 'focus'); rsDust(0, false, 0.4, 1.8); rsJacket(false, false, 0.5); rsSheet(false, false, 0.9); look('folk', () => rsMid(SX.hero), { ang: 0.8, I: 0.8 }); } },
          { at: 7, run: () => { const H = SX.hero; rsGo(H, [[0.1, 0.004], [0.0, 0.01], SPOT.tower], 1.6, 0, { then: (F) => { rsYaw(F, -Math.PI / 2 + 0.45); } }); exprTo(H, 'neutral'); } },          // plan them wisely：走到书摞前
          { at: 8, run: () => auto2('folk', 'plan them wisely') },
          { at: 12, run: () => { const H = SX.hero; H.reachTo = 1; H.lookTo = 0; poseSet(H, { up: 0.6 }); exprTo(H, 'surprise'); look('chopin', () => rsV(TOWER.x, 0.22, TOWER.z), { ang: 0.8, I: 1.0 }); } },          // make sure … possible to achieve：伸手够——顶上远远够不着
          { at: 17, run: () => auto2('chopin', 'possible to achieve') },
          { at: 26, run: () => { const H = SX.hero; H.reachTo = 0; poseSet(H, {}); exprTo(H, 'focus'); rsTowerTo(4, 1.6, 0); look('chopin', () => rsV(TOWER.x, 0.05, TOWER.z), { ang: 0.5, I: 1.0 }); } },          // too difficult or too much：高得离谱的书摞缩到够得着，剩四本
          { at: 33, run: () => { const H = SX.hero; exprTo(H, 'smile'); rsYaw(H, 0.1); H.lookTo = 0.4; SX.weeks.forEach((w, i) => { rsTickOn(w.box, true, false, 0.3 * i, 0.4); SX.towerGlow = { t: 0 }; }); look('chopin', rsCalTop, { ang: 0.4, I: 1.0 }); } },          // Try to set mini-goals：四本书对上挂历上的四个星期，每周一小格
          { at: 36, run: () => auto2('chopin', 'mini-goals') },
          { at: 40, run: () => { rsTickOn(SX.weeks[0].tk, true, false, 0.1, 0.4); SX.tbDone = { t: 0 }; } },          // achieve：第一格打上勾，最上面那本读完了
          { at: 44, run: () => { const H = SX.hero; H.lookTo = 0; poseSet(H, {}); rsGo(H, [[-0.098, -0.05]], 0.7, 0, { then: (F) => { rsFace(F, -0.152, -0.124); rsNbTo('hands', 0.45); poseSet(F, { hold: 1 }); rsGo(F, [SPOT.mid], 0.7, 0.45, { then: (Q) => rsYaw(Q, 0.2) }); } }); SX.cards.forEach((c, i) => { if (i < 5) rsCardGlow(i, 0); }); look('folk', () => rsMid(SX.hero), { ang: 0.5, I: 0.9 }); } },          // if you don’t want to forget：拿起本子
          { at: 52, run: () => { const H = SX.hero; rsWrite(H, true); SX.nbGlow = 1; } },          // write them down：写下来
          { at: 52, run: () => auto2('folk', 'write them down') },
          { at: 53, run: () => { rsWrite(SX.hero, false); rsCardShow(5, true, false, rsNbPos()); [0, 1, 2, 3, 4].forEach((i) => rsCardFade(i, 0, false, 0.1 + 0.08 * i)); look('chopin', rsBoardTop, { ang: 0.6, I: 1.0 }); } },          // 写下的那一页贴上墙，淡掉的卡片重新亮起来
          { at: 56, run: () => { const M2 = SX.mom; rsStand(M2, XL + 0.012, -0.131, Math.PI / 2); rsIn(M2, 0); M2.root.visible = true; SX.doorTo = 1; rsGo(M2, [SPOT.door], 0.8, 0.2, { then: (F) => { rsFace(F, SX.hero.root.position.x, SX.hero.root.position.z); poseSet(F, { talk: 0.8 }); exprTo(F, 'smile'); } }); setFace(M2, 'smile');
              const H = SX.hero; rsFace(H, SPOT.door[0], SPOT.door[1]); poseSet(H, { hold: 1, talk: 0.6 }); exprTo(H, 'smile'); look('bal', () => rsMid(SX.mom), { ang: 0.6, I: 0.9 }); } },          // talk about them with your family：妈妈推门进来，两人说起来
          { at: 61, run: () => { const M2 = SX.mom; M2.nod = 1.2; } },
          { at: 63, run: () => { SX.phoneOn = 1; rsSnd('ding'); look('bal', () => toTH(SX.phone, 0, 0.02, 0), { ang: 0.4, I: 1.0 }); } },          // and friends：桌上的手机亮了，是朋友
          { at: 64, run: () => { const M2 = SX.mom; M2.pointT = rsCalTop().add(rsV(0, -0.05, 0)); poseSet(M2, { point: 0.9 }); rsBubbleAt(SX.momBub, () => rsTop(SX.mom, 0.035)); rsBubbleAt(SX.phoneBub, () => toTH(SX.phone, 0.0, 0.04, 0.0)); rsSnd('ding'); } },          // Encourage them to remind you：妈妈指着挂历，手机上冒出提醒——都是那摞书
          { at: 67, run: () => { const H = SX.hero; exprTo(H, 'surprise'); rsYaw(H, 0.4); H.lookTo = -0.3; poseSet(H, { hold: 1 }); auto2('folk', 'remind you of your goals'); } },
          { at: 69, run: () => { const H = SX.hero; exprTo(H, 'joy'); H.nod = 1.2; rsGrow(SX.momBub.g, false, false, 0.5); rsGrow(SX.phoneBub.g, false, false, 0.5); poseSet(SX.mom, { talk: 0.4 }); SX.mom.pointT = null;          // 他想起来了：挂历一页页翻到年底，下面那排小格一格一个勾
              rsTickOn(SX.weeks[1].tk, true, false, 0.05, 0.3); rsTickOn(SX.weeks[2].tk, true, false, 0.2, 0.3); rsTickOn(SX.weeks[3].tk, true, false, 0.35, 0.3); rsTickOn(SX.strip[5].tk, true, false, 0.5, 0.3);
              [7, 8, 9, 10, 11, 12].forEach((m, i) => { rsFlipTo(m, 0.65 + 0.3 * i, 0.28); rsTickOn(SX.strip[m - 1].tk, true, false, 0.85 + 0.3 * i, 0.28); }); SX.weeksHide = 0.62; look('chopin', rsCalTop, { ang: 0.4, I: 1.0 }); } },
          { at: 72, run: () => { const H = SX.hero, M2 = SX.mom; poseSet(M2, {}); exprTo(M2, 'smile'); rsYaw(H, FACE_CAM); H.lookTo = 0; poseSet(H, {}); H.offerTo = 1; rsNbTo('offer', 0.8, 0.15); exprTo(H, 'smile'); look('folk', () => rsMid(SX.hero), { ang: 0.5, I: 1.0 }); } },          // So what resolutions are you going to make?：他转过来，把本子和笔递向我们
          { at: 80, run: () => { SX.stripGlow = 1; } },          // How are you going to keep them?：挂历下面一整排小勾亮一下，停住
        ],
        tableau: Array(9).fill(() => {}),
      },
    };
    const rsBubbleAt = (B, fn) => { B.fn = fn; rsGrow(B.g, true, false, 0.05, 0.45); };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };

    // ═════ 每帧 ═════
    const _rsA = new V3();
    const rsTickPerson = (F, t, dt) => {
      if (F.yawTo != null) { const dd = Math.atan2(Math.sin(F.yawTo - F.root.rotation.y), Math.cos(F.yawTo - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.yawTo = null; }
      poseTick(F, t, dt, 5);
      const H = F.H;
      F.seatK = damp(F.seatK, F.seat != null ? 1 : 0, 5, dt);
      if (F.seatK > 0.001 && !F.walking) { const s = F.seatK; for (const i of [0, 1]) { F.thigh[i].rotation.x = L01(F.thigh[i].rotation.x, -1.5, s); F.shin[i].rotation.x = L01(F.shin[i].rotation.x, 1.5, s); } F.root.position.y = L01(F.root.position.y, F.seatY + 0.026 * H - 0.5 * H, s); }
      F.root.updateMatrixWorld(true);
      const toSp = (p) => F.spine.worldToLocal(TH.localToWorld(p.clone()));
      F.write = damp(F.write || 0, F.writeTo || 0, 6, dt); F.pinky = damp(F.pinky || 0, F.pinkyTo || 0, 6, dt); F.offer = damp(F.offer || 0, F.offerTo || 0, 5, dt); F.reachUp = damp(F.reachUp || 0, F.reachTo || 0, 5, dt);
      F.hb = damp(F.hb || 0, F === SX.hero && SX.nbMode === 'hands' && !(F.writeTo > 0.5) && !(F.offerTo > 0.5) ? 1 : 0, 6, dt);
      if (F.write > 0.001) {          // 写字：右手在本子上一下一下动，左手按着本子
        const nb = SX.nb.getWorldPosition(_rsA); const p = TH.worldToLocal(nb.clone()); const w = Math.sin(t * 9) * 0.003, wz = Math.sin(t * 3.1) * 0.003;
        poseArm(F, 1, toSp(rsV(p.x + 0.008 + w, p.y + 0.004 + 0.0025 * Math.max(0, Math.sin(t * 9)), p.z + wz)), poseV(1, -1, 0), F.write);
        poseArm(F, 0, toSp(rsV(p.x - 0.006, p.y + 0.004, p.z - 0.018)), poseV(-1, -1, 0), F.write * 0.8);
        F.spine.rotation.x += 0.18 * F.write; F.neck.rotation.x += 0.25 * F.write;
      }
      if (F.pinky > 0.001) { poseArm(F, 0, poseV(0.032 * H, 0.235 * H, 0.072 * H), poseV(-1, -0.7, 0.3), F.pinky); }          /* 对自己的承诺：右手按在心口（不是两手交叉在胸前，那样像发冷、像抱着自己） */          // 自己的两只手拉钩
      if (F.hb > 0.001) { poseArm(F, 0, poseV(-0.14 * H, 0.2 * H, 0.17 * H), poseV(-1, -1, 0), F.hb); poseArm(F, 1, poseV(0.14 * H, 0.2 * H, 0.17 * H), poseV(1, -1, 0), F.hb); }          // 本子捧在手里：两只手托在两页的下边缘，不是都挤在书脊下
      if (F.offer > 0.001) { poseArm(F, 0, poseV(-0.14 * H, 0.21 * H, 0.27 * H), poseV(-1, -1, 0), F.offer); poseArm(F, 1, poseV(0.14 * H, 0.21 * H, 0.27 * H), poseV(1, -1, 0), F.offer); }          // 两手把本子递出去
      if (F.reachUp > 0.001) { const tp = rsV(TOWER.x + 0.004, Math.min(0.3, F.root.position.y + 1.3 * H), TOWER.z); poseArm(F, 1, toSp(tp), poseV(1, -1, 0), F.reachUp); }          // 伸手够书摞的顶
      if (F.nod > 0) { F.nod -= dt; F.neck.rotation.x += 0.16 * Math.max(0, Math.sin(t * 9)) * Math.min(1, F.nod); }
    };
    const sxUpdate = (t, dt, dtR) => {
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      // 补间
      for (let i = 0; i < SX.tw.length; i++) { const w = SX.tw[i]; w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t); w.fn(w.e(k)); if (k >= 1) { SX.tw.splice(i, 1); i--; } }
      // 天色：夜里台灯亮
      SX.nightK = damp(SX.nightK ?? 0, SX.night ?? 0, 1.5, dt); { const n = SX.nightK; SX.bulbM.emissiveIntensity = 2.2 * n; SX.lampHalo.material.opacity = 0.8 * n; SX.lampPool.material.opacity = 0.5 * n; SX.lampFloor.material.opacity = 0.28 * n; SX.lampHalo.visible = SX.lampPool.visible = SX.lampFloor.visible = n > 0.01; }
      // 窗外四季
      { SX.season = SX.season ?? 0; const to = SX.seasonTo ?? 0; if (SX.season !== to) { SX.seasonK = (SX.seasonK ?? 0) + dt / 0.35; if (SX.seasonK >= 1) { SX.seasonPrev = to; SX.season = to; SX.seasonK = 0; } }
        const a = SX.seasonPrev ?? SX.season, b = SX.seasonTo ?? 0, k = SX.season === b ? 1 : SX.seasonK, n = SX.nightK;
        const sig = `${a}|${b}|${k.toFixed(3)}|${n.toFixed(3)}`; if (sig !== SX.outSig) { SX.outSig = sig; const R2 = rsSeasonCol;
          SX.crownM.color.copy(R2.crown[a]).lerp(R2.crown[b], k); const cs = L01(a === 0 ? 0 : 1, b === 0 ? 0 : 1, k); SX.crown.scale.setScalar(Math.max(0.001, cs)); SX.crown.visible = cs > 0.01;
          const sn = L01(a === 0 ? 1 : 0, b === 0 ? 1 : 0, k); SX.snowCap.scale.y = Math.max(0.001, sn); SX.snowCap.visible = sn > 0.01;
          SX.yardM.color.copy(R2.yard[a]).lerp(R2.yard[b], k).multiplyScalar(1 - 0.6 * n); SX.skyM.emissive.copy(R2.sky[a]).lerp(R2.sky[b], k).lerp(C(0x1e2a48), n); } }
      if (SX.flashK > 0) { SX.flashK = Math.max(0, SX.flashK - dt * 1.6); SX.flash.material.opacity = Math.max(0, Math.sin(Math.min(1, SX.flashK) * Math.PI)) * 0.9; } else SX.flash.material.opacity = 0;
      // 挂历上新年那一页亮一圈；一周一格的框跟着读
      if (SX.calPulse > 0) { SX.calPulse = Math.max(0, SX.calPulse - dt * 1.4); SX.calG.scale.setScalar(1 + 0.09 * Math.sin(Math.PI * SX.calPulse)); } else if (SX.calG.scale.x !== 1) SX.calG.scale.setScalar(1);          // 挂历鼓一下（新年第一页）
      if (SX.weeksHide != null) { SX.weeksHide -= dt; if (SX.weeksHide <= 0) { SX.weeksHide = null; SX.weeks.forEach((w) => { rsTickOn(w.box, false); rsTickOn(w.tk, false); }); } }          // 翻到下一个月：这个月的小格跟着翻走
      if (SX.stripGlow > 0) { SX.stripGlow = Math.max(0, SX.stripGlow - dt * 0.7); SX.accM.emissiveIntensity = 0.25 + 0.8 * Math.sin(Math.PI * SX.stripGlow); }
      // 卡片：淡下去、亮起来
      for (const c of SX.cards) { c.glow = damp(c.glow, c.glowTo, 4, dt); const sig = `${c.fade.toFixed(3)}|${c.glow.toFixed(3)}`; if (sig === c.sig) continue; c.sig = sig; c.m.color.setRGB(1, 1, 1).lerp(C(0xc4a682), 0.9 * c.fade); if (c.m.userData.base) c.m.userData.base.copy(c.m.color); c.m.emissiveIntensity = 0.35 * c.glow; c.pin.visible = c.fade < 0.9; }
      // 书摞：第 3 段高得晃；第 4 段剩下的四本跟着四格一本本亮，读完的那本放到一边
      if (SX.tower.visible) { const n = SX.towerN ?? 0, sw = n > 12 ? 0.012 * Math.min(1, (n - 12) / 20) : 0; SX.tower.rotation.z = sw * Math.sin(t * 1.7); SX.tower.rotation.x = sw * 0.6 * Math.sin(t * 1.3 + 1); }
      if (SX.towerGlow) { const w = SX.towerGlow; w.t += dt; for (let i = 0; i < 4; i++) { const k = clamp01((w.t - 0.3 * i) / 0.4); SX.tb[3 - i].m.emissiveIntensity = 0.35 * Math.sin(Math.PI * Math.min(1, k)) + (k >= 1 ? 0.12 : 0); } if (w.t > 2) SX.towerGlow = null; }
      if (SX.tbDone) { const w = SX.tbDone; w.t += dt; const b = SX.tb[3]; const k = ease(clamp01(w.t / 0.6)); b.g.position.set(L01(b.g.userData.dx, 0.03, k), L01(b.g.userData.y, 0, k) + 0.02 * Math.sin(Math.PI * k), L01(0, 0.03, k)); b.g.rotation.y = L01(b.g.userData.ry, 0.8, k); b.m.emissiveIntensity = 0.12 * (1 - k); if (w.t > 0.6) SX.tbDone = null; }
      // 门、手机
      SX.doorK = damp(SX.doorK ?? 0, SX.doorTo ?? 0, 3, dt); SX.door.rotation.y = 1.3 * SX.doorK;
      SX.phoneK = damp(SX.phoneK ?? 0, SX.phoneOn ?? 0, 4, dt); SX.phoneScr.emissiveIntensity = 1.1 * SX.phoneK;
      for (const B of [SX.phoneBub, SX.momBub]) if (B.g.visible && B.fn) { B.g.position.copy(B.fn()); B.g.position.y += 0.002 * Math.sin(t * 3); }
      // 本子的去处
      { const F = SX.hero, mode = SX.nbMode, k = SX.nbK ?? 1, nb = SX.nb;
        if (mode !== 'desk' || k < 1) {
          let tp, tq;
          if (mode === 'desk') { tp = SX.nbHome.p; tq = SX.nbHome.q; }
          else { F.root.updateMatrixWorld(true); const a = toTH(F.hand[0], 0, -0.012 * F.H, 0), b = toTH(F.hand[1], 0, -0.012 * F.H, 0); tp = a.add(b).multiplyScalar(0.5); tp.y += mode === 'offer' ? 0.004 : 0.002; tp = SX.R.worldToLocal(TH.localToWorld(tp));
            const yaw = F.root.rotation.y; tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(mode === 'offer' ? 0.95 : 0.55, yaw + Math.PI / 2, 0, 'YXZ')); tq = new THREE.Quaternion().setFromEuler(new THREE.Euler(mode === 'offer' ? 1.15 : -0.4, yaw, 0, 'YXZ'));          /* 拿在手里：斜着托在胸前，书页朝上朝他（几乎竖着时侧面看像一根棍） */ }
          if (k < 1 && SX.nbFrom) { nb.position.lerpVectors(SX.nbFrom.p, tp, k); nb.quaternion.slerpQuaternions(SX.nbFrom.q, tq, k); } else { nb.position.copy(tp); nb.quaternion.copy(tq); }
        } }
      if (SX.nbGlow > 0) { SX.nbGlow = Math.max(0, SX.nbGlow - dt * 0.8); SX.nbInkM.emissive?.set(LESSON_ACCENT); SX.nbInkM.emissiveIntensity = 0.6 * Math.sin(Math.PI * SX.nbGlow); }
      // 第 3 段开头：几样东西一样样轻轻一跳（各不相同）
      if (SX.pulseO && SX.pulseO.length) { for (const q of SX.pulseO) { q.t += dt; const k = clamp01(q.t / 0.45); if (q.t > 0) q.o.scale.setScalar(1 + 0.18 * Math.sin(Math.PI * k)); } if (SX.pulseO.every((q) => q.t > 0.45)) { for (const q of SX.pulseO) q.o.scale.setScalar(1); SX.pulseO = []; } }
      // 烟花
      { const W = SX.fw; if (W.pts.visible) { let alive = false;
          for (const b of W.bursts) { b.t += dt; if (b.t >= 0 && !b.done) { b.done = true; for (let j = 0; j < 64; j++) { const i = W.i; W.i = (W.i + 1) % W.N; const a = (j / 64) * Math.PI * 2 + Math.random() * 0.12, sp2 = 0.07 + Math.random() * 0.02; W.pos[i * 3] = b.x; W.pos[i * 3 + 1] = b.y; W.pos[i * 3 + 2] = ZB - 0.06; W.v[i * 3] = Math.cos(a) * sp2; W.v[i * 3 + 1] = Math.sin(a) * sp2; W.v[i * 3 + 2] = 0; W.life[i] = 1; W.c0[i * 3] = b.c.r; W.c0[i * 3 + 1] = b.c.g; W.c0[i * 3 + 2] = b.c.b; } } }
          W.bursts = W.bursts.filter((b) => !b.done);
          for (let i = 0; i < W.N; i++) { if (W.life[i] <= 0) { W.col[i * 3] = W.col[i * 3 + 1] = W.col[i * 3 + 2] = 0; continue; } alive = true; W.life[i] -= dt / 1.4; W.v[i * 3 + 1] -= 0.06 * dt; W.v[i * 3] *= 1 - 1.6 * dt; W.v[i * 3 + 1] *= 1 - 1.6 * dt; W.pos[i * 3] += W.v[i * 3] * dt; W.pos[i * 3 + 1] += W.v[i * 3 + 1] * dt; const l = Math.max(0, W.life[i]); for (let c = 0; c < 3; c++) W.col[i * 3 + c] = W.c0[i * 3 + c] * l; }
          W.pts.geometry.attributes.position.needsUpdate = true; W.pts.geometry.attributes.color.needsUpdate = true; if (!alive && !W.bursts.length) W.pts.visible = false; } }
      // 人：进出场、走路
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t); if (p.t < 0) continue;
        if (p.out) { F.ps = Math.max(0.001, 1 - ease(k)); if (k >= 1) { F.root.visible = false; F.ps = 1; F.pop = null; SX.pops.delete(F); } } else { F.ps = Math.max(0.001, back(k)); if (k >= 1) { F.ps = 1; F.pop = null; SX.pops.delete(F); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), d = ease(k) * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
        const moved = Math.hypot(x - F.root.position.x, z - F.root.position.z); F.root.position.x = x; F.root.position.z = z; F.walking = k < 1;
        if (k < 1 && moved > 1e-7) { F.root.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); F.yawTo = null; F.seat = null; }
        F.legPh = (F.legPh || 0) + moved / (0.62 * F.H) * Math.PI;
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.then) w.then(F); } }
      { const pen = SX.pen, F = SX.hero; if (pen.visible && F.root.visible) {
          const A = SX.nbMode !== 'desk' && !(F.writeTo > 0.5) ? SX.penAN : SX.penAH; A.updateWorldMatrix(true, false);
          const wp = A.getWorldPosition(new V3()), wq = A.getWorldQuaternion(new THREE.Quaternion()), thq = TH.getWorldQuaternion(new THREE.Quaternion()).invert(); const tp = TH.worldToLocal(wp), tq = wq.premultiply(thq);
          if (SX.penAnc !== A) { if (SX.penAnc && !SX.penSnap) SX.penBl = { t: 0, p: pen.position.clone(), q: pen.quaternion.clone() }; SX.penAnc = A; SX.penSnap = false; }
          if (SX.penBl) { SX.penBl.t += Math.max(dtR, 0) / 0.3; const k = ease(clamp01(SX.penBl.t)); pen.position.lerpVectors(SX.penBl.p, tp, k); pen.quaternion.slerpQuaternions(SX.penBl.q, tq, k); if (SX.penBl.t >= 1) SX.penBl = null; } else { pen.position.copy(tp); pen.quaternion.copy(tq); } } }
      for (const F of SX.all) { if (!F.root.visible) continue; F.baseY = FY; F.root.scale.setScalar(Math.max(0.001, F.ps ?? 1)); rsTickPerson(F, t, dt); if (F.walking) walkLegs(F, F.legPh, 0.85); }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const E = {
        hero: [SX.hero.root], mom: [SX.mom.root], nb: [SX.nb], cards: SX.cards.slice(0, 5).map((c) => c.g), list: [SX.cards[5].g], board: [SX.boardG], cal: [SX.calBase], weeks: SX.weeks.map((w) => w.box), week1: [SX.weeks[0].box], strip: SX.strip.map((s) => s.g),
        cShoe: [SX.cards[0].g], cFruit: [SX.cards[1].g], cHealth: [SX.cards[0].g, SX.cards[1].g], talk: [SX.hero.root, SX.mom.root], famFriends: [SX.mom.root, SX.phone], cHobby: [SX.cards[2].g, SX.cards[3].g], cBrush: [SX.cards[2].g], cCam: [SX.cards[3].g], cPlan: [SX.cards[4].g],
        shoes: [SX.shoes], fruit: [SX.fruit], easel: [SX.easel], camera: [SX.camera], hobby: [SX.easel, SX.camera], sheet: [SX.sheet], books3: SX.desk3, things: [SX.shoes, SX.fruit, SX.easel, SX.camera, SX.sheet], tower: [SX.tower], phone: [SX.phone], family: [SX.mom.root], friends: [SX.phone], bubbles: [SX.momBub.g, SX.phoneBub.g],
      };
      for (const k of Object.keys(E)) E[k + 'Context'] = E[k];
      SX.entities = E; return E;
    };
