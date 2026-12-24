    // ── You Can’t Win Them All（八下 Unit 3 Section B 1b）：现在（周一早上的教室）和回忆（周六晚上的球场）用光分开，两块地轮廓一样，新地铺满了旧地才收，世界不清空。
    //   教室的左后角是“过去”：回忆的东西（记分牌、推人那一下）先在那里淡淡地浮出来；右边是窗，早上的太阳从那里照进来——look on the bright side 就是真的转向这一边。
    //   习语让字面成真：with a heavy heart 步子沉、肩往下压；the long face 脸真的拉长；feeling blue 他身边一层冷的灰蓝光，说出来、被安慰，一点点退，到 smiled 退尽；
    //     let everybody down 他的头一点点低下去；take it back 他伸手想把那一下收回来，那一刻定格、退不回去；pull together 全队的手叠在一起，一起往下一压。
    //   状语从句由世界演出来：although——推人那一下是真的（残影里伸出去的胳膊），也确实是意外（残影里他自己那张吃惊的脸），两样同时亮；
    //     until——记分牌一直咬得紧，到推人那一刻为止，比分才拉开；so that——学到教训（残影里推出去的手改成举直），为的是不再犯；if——齐心，下次就能赢（记分牌归零，下一场）。
    //   1 教室：铃响，Matt 拖着沉的步子从后门进来；Tom 招呼他；Matt 脸拉长、身边冷蓝；左后角浮出周六那场比赛的记分牌；他坐下不敢看 Tom；Tom 过来搭着他的肩；残影：推人那一下
    //   2 Tom 是好朋友；裁判不这么看——教室沉下去，周六晚上的球场从书页上升起来（偏冷、偏旧的光）；对方上篮，Matt 推了他，裁判吹哨、两根手指：两次罚球；
    //     Matt 和大家一样吃惊；两个罚球都进了，记分牌拉开；他伸手想收回来——定格；过了一会儿他朝裁判点头；记分牌倒回平分，到推人那一下才拉开；他抱着头
    //   3 回到教室：Tom 让他看光明的一面——他站起来转向窗，太阳照到他身上，冷蓝退了一层；记分牌：对手最强、比分很接近；Tom 骄傲；教练在门口、同学们都朝他笑；他好受了一点
    //   4 不可能场场都赢；残影里推出去的手举直、淡去；队友走过来，四个人围成一圈，手一只只叠上去，一起一压；记分牌归零、变暖；Matt 笑了，冷蓝退尽；他和 Tom 并肩站在暖光里
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd9452b;
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const guV = (x, y, z) => new V3(x, y, z);
    const guInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const guOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const guPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const guRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const guMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(guV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), guV(sx, sy, sz));
    const guMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const guMergedMesh = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(guMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : guInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
    const guBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const HP = 0.14;          // 大人的身高（TH 单位）
    const FLR = 0.01;          // 两块地的地面一样高：换地方时人不跳
    const CAMV = [0, 1.4];          // 朝着镜头

    // ═════ 地：两块地的轮廓一样，地面、墙、光不同 ═════
    const GO = { rx: 0.56, rz: 0.34, wob: 0.07, seed: 5, rise: 0.13 };
    const guGround = (colFn) => {
      const g = pageBase({ ...GO, h: () => FLR, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const guGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return 0; const h = q.surface.heightAt(x / o.scale.x, z / o.scale.z); return Math.max(0, h * o.scale.y + o.position.y); };
    const guH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, guGY(q, x, z)); return y; };
    const guTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    // 地板：一块矩形，伸出土台的地方往里收；fit = 贴图整张铺在这块矩形上（球场的线要对上位置）
    const guFloor = (x0, x1, z0, z1, mat, ppu, fit) => {
      const s = new THREE.Shape(), pts = [], k = 0.95, push = (x, z) => { const r = Math.hypot(x / GO.rx, z / GO.rz); if (r > k) { x *= k / r; z *= k / r; } pts.push([x, z]); };
      const N = 40; for (let i = 0; i < N; i++) push(x0 + ((x1 - x0) * i) / N, z0); for (let i = 0; i < N; i++) push(x1, z0 + ((z1 - z0) * i) / N); for (let i = 0; i < N; i++) push(x1 - ((x1 - x0) * i) / N, z1); for (let i = 0; i < N; i++) push(x0, z1 - ((z1 - z0) * i) / N);
      pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z));
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = [];
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (fit) uv.push((x - x0) / (x1 - x0), 1 - (z - z0) / (z1 - z0)); else uv.push(x * ppu, -z * ppu); }
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(geo, mat); m.position.y = FLR + 0.0008; m.receiveShadow = true; guOff(m); return m;
    };
    const guSlab = (g, mat, x, y, z, w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), mat, g, x, y, z);          // 墙用真尺寸的几何体（不靠缩放）
    // 一面墙（本地坐标沿 x 从 0 到 len），可以开一个洞：[x0, x1, y0, y1]，y0 = 0 就是门
    const guWallL = (g, mat, len, h, hole, t = 0.012) => {
      if (!hole) { guSlab(g, mat, len / 2, FLR + h / 2, 0, len, h, t); return; }
      const [x0, x1, y0, y1] = hole;
      guSlab(g, mat, x0 / 2, FLR + h / 2, 0, x0, h, t); guSlab(g, mat, (x1 + len) / 2, FLR + h / 2, 0, len - x1, h, t);
      if (y0 > 0) guSlab(g, mat, (x0 + x1) / 2, FLR + y0 / 2, 0, x1 - x0, y0, t); guSlab(g, mat, (x0 + x1) / 2, FLR + (y1 + h) / 2, 0, x1 - x0, h - y1, t);
    };

    // ═════ 人 ═════
    const guPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = o.topMap ? mk(0xffffff, 0.85, { map: o.topMap }) : mk(o.top ?? 0x3c4a5e, 0.85), arm = o.sleeve != null ? mk(o.sleeve, 0.8) : top, legs = mk(o.legs ?? 0x4a4a52, 0.85), shoe = mk(o.shoe ?? 0x3a3028, 0.6);
      if (o.topMap) top.userData.inkKeepTextures = true;
      const fore = o.fore != null ? mk(o.fore, 0.62) : arm;
      const P = body(H, { thigh: legs, shin: o.shin != null ? mk(o.shin, 0.65) : legs, foot: shoe, torso: top, upper: arm, fore, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.armM = [arm, fore].filter((m, i, a) => a.indexOf(m) === i); P.topM = top;
      P.handM = mk(o.skin ?? 0xe2bc98, 0.62); for (const h of P.hand) h.children[0].material = P.handM;          // 手单独一份材质：叠手时只让手亮
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, 1.02);
      if (o.short !== false) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.012 * H, -0.01 * H); b.scale.set(0.65, 1.3, 1.1); }
      if (o.collar) { const c = mesh(new THREE.TorusGeometry(0.024 * H, 0.008 * H, 6, 14), mk(o.collar, 0.85), P.spine, 0, 0.318 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.zip) { const z = mesh(new THREE.BoxGeometry(0.006 * H, 0.2 * H, 0.004 * H), mk(o.zip, 0.6), P.spine, 0, 0.19 * H, 0.05 * H); z.rotation.x = -0.1; }          // 队服外套的拉链（一道浅色）
      if (o.trim) { const tm = mk(o.trim, 0.7); const c = mesh(new THREE.TorusGeometry(0.026 * H, 0.005 * H, 6, 16), tm, P.spine, 0, 0.312 * H, 0.004 * H); c.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.03 * H, 0.004 * H, 6, 12), tm, P.sh[s < 0 ? 0 : 1], 0, -0.004 * H, 0); b.rotation.x = Math.PI / 2; b.scale.set(0.8, 1, 0.7); } }          // 球衣的领口、袖口滚边
      if (o.num) { const t = canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = o.numCol || '#f4f1ea'; x.font = 'bold 44px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.num, w / 2, h / 2 + 2); }); const nm = mk(0xffffff, 0.8, { map: t, transparent: true, alphaTest: 0.4 }); nm.userData.inkKeepTextures = true;
        for (const z of [1, -1]) { const q = mesh(new THREE.PlaneGeometry(0.07 * H, 0.07 * H), nm, P.spine, 0, 0.2 * H, z * 0.052 * H); if (z < 0) q.rotation.y = Math.PI; q.userData.noOutline = true; q.userData.numPlane = true; q.raycast = () => {}; } }          // 球衣前后的号码
      for (const m of mats) m.userData.inkFg = true;
      P.size = new THREE.Group(); while (P.root.children.length) P.size.add(P.root.children[0]); P.root.add(P.size); P.sc = 1;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.op = 1; P.lift = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const guPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(guV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(guV(L[0], 0, L[1])); return out; };
    const guGo = (F, pts, dur, d = 0, o = {}) => { const P = guPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const guStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = guH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const guTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const guIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const guOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const guPut = (F, x, z, face, d = 0) => { guStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) guIn(F, d); };
    const guOpacity = (F, k) => { F.op = k; for (const m of F.mats) { const tr = k < 0.999; if (m.transparent !== tr && m !== F.faceM) { m.transparent = tr; m.needsUpdate = true; } if (m !== F.faceM) { m.opacity = k; m.depthWrite = !tr; } } if (F.faceM) F.faceM.opacity = k; };
    const guShow = (o, d = 0, s1 = 1) => { o.visible = true; if (!SX.tw.has(o)) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const guHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const guHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };

    // ═════ 1 教室（周一早上） ═════
    const DESK = [{ x: 0.0, z: 0.0 }, { x: 0.165, z: 0.0 }, { x: 0.32, z: -0.035 }, { x: 0.15, z: -0.12 }, { x: 0.295, z: -0.125 }];          // 0 Matt、1 Tom、2 女生、3 4 队友（台面前面留空：段落卡挡着那一块）
    const CHZ = -0.045, SEAT = FLR + 0.034, DESKY = FLR + 0.053;          // 椅子在桌子后面（学生面朝镜头坐）
    const SEATP = (i) => [DESK[i].x, DESK[i].z + CHZ];
    const DOOR = { x: 0.06, z: -0.205 }, BELL = { x: 0.135, y: 0.17 }, WIN = { a: [0.33, -0.205], b: [0.45, 0.075] };
    const MEM = { mx: -0.135, ox: -0.19, z: -0.08 };          // 教室左后角：回忆浮出来的地方（推人那一下的残影）
    const BOARD = { x: -0.06, y: 0.155, z: -0.197 };          // 记分牌：教室里是回忆浮在墙上，球场里是真的挂在同一个位置
    const guPlankTex = (base, seed) => guTex(256, 256, (x, w, h) => { const r = guRand(seed); for (let j = 0; j < 8; j++) { const v = Math.floor(r() * 18); x.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(80,60,40,0.35)'; x.fillRect(0, j * 32, w, 2); const cut = Math.floor(r() * w); x.fillRect(cut, j * 32, 2, 32); } }, 1, 1);
    const guShaftTex = () => canvasTex(64, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const s = x.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(0.25, 'rgba(0,0,0,0)'); s.addColorStop(0.75, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = s; x.fillRect(0, 0, w, h); });
    const guClass = () => {
      const g = new THREE.Group();
      g.add(guGround((c, x, y, z) => { c.setRGB(0.8, 0.76, 0.68); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 31 + z * 23)); if (y < FLR * 0.5) c.setRGB(0.82, 0.8, 0.74); }));
      g.add(guFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.9, { map: guPlankTex([196, 168, 128], 3) }), 8));
      const wall = envM(0xe9e1d0, 0.9), trim = envM(0x8c7a64, 0.8);
      // 后墙：后门开在中间偏左，门上有电铃；门外是走廊（一面浅色的墙）
      { const X0 = -0.44, w = joint(g, X0, 0, -0.205), dx = DOOR.x - X0; guWallL(w, wall, WIN.a[0] - X0, 0.19, [dx - 0.045, dx + 0.045, 0, 0.152]); guBox(w, trim, (WIN.a[0] - X0) / 2, FLR + 0.006, 0.007, WIN.a[0] - X0, 0.012, 0.003);
        for (const ex of [-0.047, 0.047]) guBox(w, trim, dx + ex, FLR + 0.077, 0.007, 0.005, 0.154, 0.004); guBox(w, trim, dx, FLR + 0.154, 0.007, 0.099, 0.005, 0.004);
        guBox(w, envM(0xd8dccf, 0.9), dx, FLR + 0.08, -0.05, 0.16, 0.16, 0.006); }          // 门外走廊的墙：门洞里看到的是它，不是书页
      { const d = joint(g, DOOR.x - 0.045, FLR, DOOR.z + 0.004); d.rotation.y = -1.25; guBox(d, envM(0x9a7a58, 0.8), 0.045, 0.075, 0, 0.09, 0.15, 0.005); mesh(new THREE.SphereGeometry(0.0035, 8, 6), envM(0xc8b070, 0.4), d, 0.08, 0.075, 0.004); }          // 门开着，往里开
      { const b = (SX.bell = joint(g, BELL.x, FLR + BELL.y, -0.196)), bm = guInk(M(0xb08a48, 0.35)); const dome = mesh(new THREE.SphereGeometry(0.014, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), bm, b, 0, 0, 0.012); dome.rotation.x = Math.PI / 2;
        mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.006, 10), guInk(M(0x4a4038, 0.5)), b, 0, 0, 0.003).rotation.x = Math.PI / 2; SX.clapper = mesh(new THREE.SphereGeometry(0.003, 8, 6), guInk(M(0x3a3430, 0.5)), b, 0.0, -0.016, 0.014); guPick(b); }
      // 储物柜（一排，在门右边）
      { const parts = [], dk = C(0x6f8288); for (let i = 0; i < 5; i++) { const x = 0.135 + i * 0.04; parts.push([BOX, guMx(x, FLR + 0.03, -0.188, 0, 0, 0, 0.038, 0.06, 0.026), i % 2 ? C(0x8fa3a8) : C(0x98abb0)]); parts.push([BOX, guMx(x + 0.012, FLR + 0.045, -0.1745, 0, 0, 0, 0.004, 0.008, 0.002), dk]); }
        const r = guRand(7), cols = [0xf2efe6, 0xe8d9a8, 0xd8e2e8, 0xf0d8cc]; parts.push([BOX, guMx(0.24, FLR + 0.128, -0.198, 0, 0, 0, 0.15, 0.07, 0.004), C(0xb69a72)]);          // 储物柜上方的布告栏
        for (let i = 0; i < 6; i++) parts.push([BOX, guMx(0.19 + (i % 3) * 0.05, FLR + 0.112 + Math.floor(i / 3) * 0.032 + r() * 0.005, -0.1955, 0, 0, (r() - 0.5) * 0.12, 0.034, 0.024, 0.002), C(cols[i % 4])]);
        g.add(guMergedMesh(parts, 0.75)); }
      // 右边的墙斜着朝外开，墙上一扇大窗：外面是早上的天，太阳从这里照进来
      { const a = WIN.a, b = WIN.b, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
        const w = joint(g, a[0], 0, a[1]); w.rotation.y = -ang;          // 本地 x 轴沿着墙（从后往前），本地 z 朝屋里
        const h0 = 0.05, h1 = 0.17, x0 = 0.035, x1 = len - 0.035; guWallL(w, wall, len, 0.19, [x0, x1, h0, h1]);
        const fm = envM(0xf4f0e6, 0.7); for (const x of [x0, (x0 + x1) / 2, x1]) guBox(w, fm, x, FLR + (h0 + h1) / 2, 0, 0.006, h1 - h0, 0.016); for (const y of [h0, h1, (h0 + h1) / 2]) guBox(w, fm, (x0 + x1) / 2, FLR + y, 0, x1 - x0, 0.005, 0.016);
        const sky = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h1 - h0), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (x, cw, ch) => { const gr = x.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#c4dcf0'); gr.addColorStop(1, '#fff1cf'); x.fillStyle = gr; x.fillRect(0, 0, cw, ch); x.fillStyle = 'rgba(255,248,214,0.9)'; x.beginPath(); x.arc(cw * 0.3, ch * 0.32, 11, 0, 7); x.fill(); x.fillStyle = '#a9c19c'; x.beginPath(); x.ellipse(cw * 0.75, ch * 1.02, cw * 0.32, ch * 0.3, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cw * 0.2, ch * 1.08, cw * 0.28, ch * 0.22, 0, 0, 7); x.fill(); }), toneMapped: false }));
        sky.position.set((x0 + x1) / 2, FLR + (h0 + h1) / 2, -0.008); w.add(sky); guOff(sky); SX.winSky = sky;
        const mx = (x0 + x1) / 2; SX.winMid = guV(a[0] + ux * mx, FLR + (h0 + h1) / 2, a[1] + uz * mx);          // 窗的中心（TH 坐标；搭台时地还压扁着，不能用 toTH）
        // 光：窗框周围一圈亮，几道斜照进来的光，地上一片暖的光斑
        SX.winHalo = glowHalo(0.1, 0xfff0c8, 0.3); SX.winHalo.position.set(mx, FLR + (h0 + h1) / 2, 0.01); w.add(SX.winHalo);
        const st = guShaftTex(); SX.shafts = [];
        for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.26), new THREE.MeshBasicMaterial({ map: st, color: 0xffe2a8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false }));
          const xl = x0 + 0.05 + i * 0.075; m.position.set(xl, FLR + 0.075, 0.115); m.rotation.set(-1.0, 0, 0); m.renderOrder = 3; guOff(m); w.add(m); SX.shafts.push(m); }
        SX.sunPool = glowPool(0.2, 0xffc270, 0.2); SX.sunPool.position.set(0.2, FLR + 0.0018, 0.02); SX.sunPool.scale.set(1.5, 0.8, 1); g.add(SX.sunPool); }
      // 课桌和椅子（静止，合成一个网格）
      { const parts = [], wd = C(0xc8a676), mt = C(0x5c6670), seat = C(0x9b7a52);
        for (const D of DESK) { parts.push([BOX, guMx(D.x, DESKY - 0.002, D.z, 0, 0, 0, 0.072, 0.004, 0.044), wd]); parts.push([BOX, guMx(D.x, DESKY - 0.012, D.z - 0.004, 0, 0, 0, 0.068, 0.014, 0.034), C(0xb39468)]);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, guMx(D.x + sx * 0.031, FLR + (DESKY - FLR) / 2, D.z + sz * 0.018, 0, 0, 0, 0.003, DESKY - FLR, 0.003), mt]);
          const cz = D.z + CHZ; parts.push([BOX, guMx(D.x, SEAT - 0.002, cz, 0, 0, 0, 0.036, 0.004, 0.032), seat]); parts.push([BOX, guMx(D.x, SEAT + 0.026, cz - 0.017, 0, 0, 0, 0.036, 0.03, 0.004), seat]);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, guMx(D.x + sx * 0.015, FLR + (SEAT - FLR) / 2, cz + sz * 0.013, 0, 0, 0, 0.0026, SEAT - FLR, 0.0026), mt]);
          for (const sx of [-1, 1]) parts.push([BOX, guMx(D.x + sx * 0.015, SEAT + 0.012, cz - 0.016, 0, 0, 0, 0.0026, 0.026, 0.0026), mt]); }
        const m = guMergedMesh(parts, 0.75); g.add(m); }
      // 桌上的书本、笔袋（几样小东西，合起来）
      { const parts = [], r = guRand(9); for (const [i, c] of [[1, 0x6f8fa8], [2, 0xd8c08a], [3, 0x9a6a5a], [4, 0x7a9a7a]]) { const D = DESK[i]; parts.push([BOX, guMx(D.x - 0.012 + r() * 0.01, DESKY + 0.002, D.z + 0.002, 0, (r() - 0.5) * 0.5, 0, 0.026, 0.003, 0.034), C(c)]); }
        g.add(guMergedMesh(parts, 0.85)); }
      return g;
    };

    // ═════ 2 周六晚上的球场（回忆） ═════
    const HOOP = { x: -0.24, y: 0.2, z: 0 }, FT = { x: -0.075, z: 0 };          // 篮筐在左边（教室里回忆浮出来的那一角）；罚球线
    const guCourtTex = () => canvasTex(1024, 544, (x, w, h) => {
      const X = (u) => ((u + 0.5) / 1.02) * w, Z = (v) => ((v + 0.21) / 0.53) * h, r = guRand(4), BL = HOOP.x - 0.04;
      for (let j = 0; j < 34; j++) { const v = Math.floor(r() * 14); x.fillStyle = `rgb(${178 + v},${150 + v},${116 + v})`; x.fillRect(0, j * 16, w, 16); x.fillStyle = 'rgba(70,56,40,0.25)'; x.fillRect(0, j * 16, w, 1.5); for (let k = 0; k < 3; k++) x.fillRect(Math.floor(r() * w), j * 16, 1.5, 16); }          // 地板：旧一点、灰一点的木色
      x.fillStyle = 'rgba(52,78,128,0.5)'; x.fillRect(X(BL), Z(-0.06), X(FT.x) - X(BL), Z(0.06) - Z(-0.06));          // 罚球区（漆成队色）
      x.strokeStyle = 'rgba(248,246,240,0.92)'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(X(BL), Z(-0.21)); x.lineTo(X(BL), Z(0.32)); x.stroke();          // 底线
      x.strokeRect(X(BL), Z(-0.06), X(FT.x) - X(BL), Z(0.06) - Z(-0.06));          // 罚球区
      x.beginPath(); x.ellipse(X(FT.x), Z(0), X(0.055) - X(0), Z(0.055) - Z(0), 0, -Math.PI / 2, Math.PI / 2); x.stroke();          // 罚球圈
      x.beginPath(); x.ellipse(X(HOOP.x), Z(0), X(0.27) - X(0), Z(0.27) - Z(0), 0, -Math.PI / 2 + 0.12, Math.PI / 2 - 0.12); x.stroke();          // 三分线
      x.beginPath(); x.moveTo(X(0.36), Z(-0.21)); x.lineTo(X(0.36), Z(0.32)); x.stroke(); x.beginPath(); x.ellipse(X(0.36), Z(0), X(0.07) - X(0), Z(0.07) - Z(0), 0, Math.PI / 2, Math.PI * 1.5); x.stroke();          // 中线、中圈
    });
    const guScoreTex = (a, b, hl = '', ghost = false) => canvasTex(256, 112, (x, w, h) => {          // 记分牌：左边我们（队色），右边对手（白）；数字是灯。回忆里那块是浅的冷蓝
      x.fillStyle = ghost ? '#6f84a6' : '#1b1d22'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#34507f'; x.fillRect(10, 8, 110, 16); x.fillStyle = '#e8e6e0'; x.fillRect(136, 8, 110, 16);
      x.font = 'bold 66px "Courier New", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const dig = (s, cx, on) => { x.fillStyle = on ? '#ff5a3a' : ghost ? '#f2f6ff' : '#f6e7c4'; x.fillText(String(s), cx, 70); };
      dig(a, 65, hl === 'a' || hl === 'both'); dig(b, 191, hl === 'b' || hl === 'both');
      x.fillStyle = '#5a5c62'; x.fillRect(126, 34, 4, 66);
    });
    const guBoard = (ghost) => {
      const g = new THREE.Group(), fr = ghost ? new THREE.MeshStandardMaterial({ color: 0x8fa8cc, roughness: 0.8, transparent: true, opacity: 0, depthWrite: false }) : guInk(M(0x2a2c32, 0.6));
      fr.userData.inkFg = true; guBox(g, fr, 0, 0, -0.004, 0.13, 0.064, 0.008);
      const fm = new THREE.MeshStandardMaterial({ map: guScoreTex(50, 50, '', ghost), roughness: 0.6, transparent: !!ghost, opacity: ghost ? 0 : 1, depthWrite: !ghost }); fm.emissiveMap = fm.map; fm.emissive = C(ghost ? 0x9fc0ff : 0xffffff); fm.emissiveIntensity = ghost ? 0.5 : 0.55; fm.userData.inkKeepTextures = true; fm.userData.inkFg = true; fm.userData.base = C(ghost ? 0xb8cbe8 : 0xffffff); if (ghost) fm.color.set(0xb8cbe8);
      const face = mesh(new THREE.PlaneGeometry(0.122, 0.054), fm, g, 0, 0, 0.0002); face.userData.noOutline = true;
      g.userData.fm = fm; g.userData.fr = fr; g.userData.face = face; guPick(g); return g;
    };
    const guCourt = () => {
      const g = new THREE.Group();
      g.add(guGround((c, x, y, z) => { c.setRGB(0.58, 0.6, 0.64); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 29 + z * 19)); if (y < FLR * 0.5) c.setRGB(0.7, 0.72, 0.76); }));
      g.add(guFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.75, { map: guCourtTex() }), 1, true));
      const wall = envM(0xaab4c0, 0.9);
      { const w = joint(g, -0.46, 0, -0.205); guWallL(w, wall, 0.92, 0.21); guBox(w, envM(0x6f7a86, 0.8), 0.46, FLR + 0.03, 0.007, 0.92, 0.06, 0.003);          // 体育馆的墙：下面一道深色护墙
        const parts = []; for (let i = 0; i < 4; i++) parts.push([BOX, guMx(0.12 + i * 0.22, FLR + 0.19, 0.007, 0, 0, 0, 0.12, 0.026, 0.002), C(0x1e2536)]); w.add(guMergedMesh(parts, 0.6)); }          // 高处一排窗：外面是夜
      // 篮架：柱子、伸臂、篮板、篮筐、篮网（篮筐放在台面左边、取景框里）
      { const H = joint(g, 0, 0, 0), pm = guInk(M(0x5a6068, 0.5)), bm = guInk(M(0xf2f2ee, 0.4)), rm = guInk(M(0xc8582a, 0.4)), bx = HOOP.x - 0.024;
        mesh(new THREE.CylinderGeometry(0.0055, 0.0065, 0.255, 10), pm, H, bx - 0.05, FLR + 0.1275, 0); guBox(H, pm, bx - 0.026, FLR + 0.24, 0, 0.05, 0.006, 0.006);
        guBox(H, bm, bx, HOOP.y + 0.026 + FLR, 0, 0.004, 0.058, 0.094); guBox(H, guInk(M(0x2a2c30, 0.5)), bx + 0.0025, HOOP.y + 0.016 + FLR, 0, 0.0012, 0.028, 0.036);
        const rim = mesh(new THREE.TorusGeometry(0.0125, 0.0013, 6, 24), rm, H, HOOP.x, HOOP.y + FLR, 0); rim.rotation.x = Math.PI / 2; guBox(H, rm, (HOOP.x + bx) / 2, HOOP.y + FLR, 0, HOOP.x - bx - 0.01, 0.002, 0.004);
        const net = mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.024, 14, 3, true), guInk(new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.9, wireframe: true })), H, HOOP.x, HOOP.y + FLR - 0.012, 0); net.userData.noOutline = true; SX.net = net; SX.hoopG = H; guPick(H); }
      // 场边的长凳
      { const parts = [], wd = C(0x6d6458); parts.push([BOX, guMx(0.3, FLR + 0.022, -0.17, 0, 0, 0, 0.16, 0.005, 0.026), wd]); for (const dx of [-0.07, 0.07]) parts.push([BOX, guMx(0.3 + dx, FLR + 0.011, -0.17, 0, 0, 0, 0.005, 0.022, 0.022), C(0x4a4a4e)]); g.add(guMergedMesh(parts, 0.8)); }
      // 头顶的灯照在地上（冷白）
      SX.courtPools = [[-0.2, -0.02], [0.08, 0.02], [0.33, -0.02]].map(([x, z]) => { const p = glowPool(0.17, 0xcfe0ff, 0.2); p.position.set(x, FLR + 0.0018, z); g.add(p); return p; });
      return g;
    };
    const guBall = () => { const g = new THREE.Group(), m = guInk(M(0xd2702c, 0.7)); mesh(new THREE.SphereGeometry(0.0085, 16, 12), m, g); const sm = guInk(M(0x2a1e18, 0.6)); for (const r of [0, Math.PI / 2]) { const t = mesh(new THREE.TorusGeometry(0.0086, 0.0006, 4, 24), sm, g); t.rotation.y = r; } const t2 = mesh(new THREE.TorusGeometry(0.0086, 0.0006, 4, 24), sm, g); t2.rotation.x = Math.PI / 2; g.traverse((o) => { o.userData.noOutline = o !== g.children[0]; }); guPick(g); return g; };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const JACKET = 0x34507f, JZIP = 0xdfe4ea;          // 校队的颜色：教室里的队服外套、球场上的球衣是同一个蓝
    const buildMore = () => {
      frameBox('stage', 0.0, 0.12, -0.06, 0.76, 0.22, 0.34, TH); frameBox('stageC', 0.0, 0.12, -0.01, 0.78, 0.22, 0.44, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.cls = piece(guClass(), 0, 0, false); SX.grounds.push({ P: pc.cls, surface: pc.cls.g.children[0] });
      pc.crt = piece(guCourt(), 0, 0, false); SX.grounds.push({ P: pc.crt, surface: pc.crt.g.children[0] });
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9dbd6 }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 记分牌：球场上真的那块挂在球场的墙上；教室里那块是回忆（冷蓝、半透明），在同一个位置
      SX.board = guBoard(false); SX.board.position.set(BOARD.x, FLR + BOARD.y, BOARD.z + 0.006); pc.crt.g.add(SX.board);
      SX.gboard = guBoard(true); SX.gboard.position.set(BOARD.x, FLR + BOARD.y, BOARD.z + 0.012); TH.add(SX.gboard); SX.gboard.visible = false;
      SX.scoreTex = {}; SX.ball = guBall(); SX.ball.visible = false; TH.add(SX.ball);
      SX.tball = guBall(); SX.tball.visible = false; TH.add(SX.tball);          // Tom 手里的篮球（教室）
      // 冷蓝：feeling blue 时围着 Matt 的一层光（地上一圈、身边一团）
      SX.blueP = glowPool(0.075, 0x3f5f98, 0.0); TH.add(SX.blueP); SX.blueH = glowHalo(0.085, 0x4a6aa8, 0.0); TH.add(SX.blueH); for (const o of [SX.blueP, SX.blueH]) { o.material.blending = THREE.NormalBlending; o.material.needsUpdate = true; }          // 冷蓝是一层灰蓝的雾，不是发亮的光（白天的教室里加亮看不出来）
      SX.warmH = glowHalo(0.06, 0xffd59a, 0.0); TH.add(SX.warmH);          // 叠在一起的手上一团暖光
      SX.flash = glowHalo(0.1, 0xdfeaff, 0.0); TH.add(SX.flash);          // 定格那一下：一闪冷白
      // 教室里的人
      const skinA = 0xe6c4a0, skinB = 0xd9ac84, skinC = 0xc99a74;
      SX.matt = guPerson(HP * 0.93, { top: JACKET, zip: JZIP, legs: 0x3e4656, hair: 0x5a3a24, skin: skinA });
      SX.tom = guPerson(HP * 0.96, { top: JACKET, zip: JZIP, legs: 0x4a4a52, hair: 0x1a1614, skin: skinB });
      SX.tmA = guPerson(HP * 0.95, { top: JACKET, zip: JZIP, legs: 0x3a3e48, hair: 0x2a2018, skin: skinC });
      SX.tmB = guPerson(HP * 0.97, { top: JACKET, zip: JZIP, legs: 0x4e4a46, hair: 0x6a4a2a, skin: 0xe8c6a8 });
      SX.girl = guPerson(HP * 0.9, { woman: true, top: 0xb98a6a, legs: 0x4a4e5a, hair: 0x2a1c14, pony: true, short: false, skin: 0xe2bc98 });
      SX.coach = guPerson(HP, { top: 0x4a5e56, legs: 0x4a5e56, hair: 0x8a8278, collar: 0xe8e4da, skin: 0xd8b08a, shoe: 0xe8e4dc });
      { const cb = (SX.clip = new THREE.Group()); guBox(cb, guInk(M(0x8a6a4a, 0.7)), 0, 0, 0, 0.022, 0.03, 0.002); guBox(cb, guInk(M(0xf2efe6, 0.8)), 0, -0.002, 0.0015, 0.018, 0.022, 0.0006); guHold(cb, SX.coach.hand[0], 0.004, -0.02 * HP, 0.01, -0.3, 0.2, 0); }
      // 球场上的人（回忆）：我们穿蓝球衣，对手穿白球衣；裁判黑白竖条
      const jersey = (H, o) => guPerson(H, { sleeve: o.skin, fore: o.skin, shin: o.skin, legs: o.col, top: o.col, trim: o.trim, num: o.num, numCol: o.numCol, hair: o.hair, skin: o.skin, shoe: 0xf0eee8 });
      SX.mattJ = jersey(HP * 0.93, { col: JACKET, trim: 0xf2f0ea, num: '8', hair: 0x5a3a24, skin: skinA });
      SX.tmJA = jersey(HP * 0.95, { col: JACKET, trim: 0xf2f0ea, num: '5', hair: 0x2a2018, skin: skinC });
      SX.tmJB = jersey(HP * 0.97, { col: JACKET, trim: 0xf2f0ea, num: '11', hair: 0x6a4a2a, skin: 0xe8c6a8 });
      SX.oppA = jersey(HP * 0.96, { col: 0xeeede8, trim: 0x4a4e58, num: '12', numCol: '#3a3e48', hair: 0x2a1e16, skin: 0xb88a64 });
      SX.oppB = jersey(HP * 0.95, { col: 0xeeede8, trim: 0x4a4e58, num: '4', numCol: '#3a3e48', hair: 0x1a1412, skin: 0xe0b896 });
      const stripes = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1c1c20'; for (let i = 0; i < 8; i++) x.fillRect(i * 8, 0, 4, h); }); stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping; stripes.repeat.set(2, 1);
      SX.ref = guPerson(HP, { topMap: stripes, sleeve: 0x1c1c20, fore: 0xd8b08a, legs: 0x1c1c20, hair: 0x2a2420, skin: 0xd8b08a });
      { const fm = guInk(M(0xd8b08a, 0.62)); SX.refFing = joint(SX.ref.hand[1], 0, -0.03 * HP, 0); for (const dx of [-0.0025, 0.0025]) { const f = mesh(new THREE.CylinderGeometry(0.0013, 0.0013, 0.012, 6), fm, SX.refFing, dx, 0, 0); f.rotation.z = dx * 18; } SX.refFing.visible = false; SX.ref.mats.push(fm);          // 两根手指：两次罚球
        const wm = guInk(M(0xd9d4c8, 0.3)); SX.whistle = mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.006, 8), wm, SX.ref.head, 0, -0.03 * HP, 0.06 * HP); SX.whistle.rotation.z = Math.PI / 2; SX.whistle.visible = false; }
      // 残影：推人的那一下（冷蓝、半透明，回忆里的样子）；胳膊单独一份材质，推出去时是强调色
      const gh = (H, o) => { const F = guPerson(H, { top: 0x8ea6c8, legs: 0x8ea6c8, sleeve: 0xa9bcd8, fore: 0xa9bcd8, shin: 0xa9bcd8, hair: 0x5f7290, skin: 0xb4c4dc, shoe: 0xc8d4e4, num: o.num, numCol: '#eef3fa' }); for (const m of F.mats) if (m !== F.faceM) { m.emissive = C(0x2a4470); m.emissiveIntensity = 0.35; } return F; };
      SX.gMatt = gh(HP * 0.93, { num: '8' }); SX.gOpp = gh(HP * 0.96, { num: '12' });
      // 颜色槽：bal = Matt（教室里的、回忆里的）；folk = Tom；chopin = 这一刻的强调物（推人的残影、记分牌）
      BA.push(...SX.matt.mats.filter((m) => m !== SX.matt.handM), ...SX.mattJ.mats); FO.push(...SX.tom.mats.filter((m) => m !== SX.tom.handM)); CH.push(...SX.gMatt.mats, ...SX.gOpp.mats, SX.board.userData.fm, SX.gboard.userData.fm);          // 手不进颜色槽：叠手时手要自己亮（槽里的材质每帧会被引擎重设）
      for (const o of [...PIECES.map((P) => P.g), SX.ball, SX.tball, SX.gboard, SX.wash, ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const guReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { lastRead: null, vz: null, bellT: -1, longTo: 0, blueTo: 0, gbTo: 0, gbScore: [50, 52, ''], gbWarm: 0, ghostTo: 0, ghRed: 0, ghPulse: 0, sunTo: 0.35, scoreAB: [50, 50, ''], frozen: false, flashT: -1, handTo: 0, press: -1, refShake: -1, stack: null });
    };
    const guPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.size.scale.setScalar(1); F.sc = 1; F.scTo = null; F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.seat = 0; F.seatK = 0; F.heavy = 0; F.heavyK = 0; F.fixY = null; F.pointT = null; F.pointFn = null; F.lift = 0; F.liftTo = 0; F.tilt = 0; F.tiltTo = 0; F.root.rotation.x = F.root.rotation.z = 0; };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) guPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); guReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      for (const o of [SX.ball, SX.tball, SX.gboard]) o.visible = false; SX.ballM = null; SX.longK = 0; SX.blueK = 0; SX.gbK = 0; SX.ghostK = 0; SX.sunK = 0.35; SX.handK = 0;
      SX.refFing.visible = false; SX.whistle.visible = false; guGhostOp(0); guSetScore(SX.board, 50, 50, ''); guSetScore(SX.gboard, 50, 52, '');
    };
    const KEEP = { p2: ['cls'], p3: ['crt'], p4: ['cls'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const STAY = { p2: ['matt', 'tom', 'tmA', 'tmB', 'girl'], p3: [], p4: ['matt', 'tom', 'tmA', 'tmB', 'girl'] };          // 顺着往下读、还在同一个地方时，人留在原地不退场
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k])), stay = new Set((fwd ? STAY[key] || [] : []).map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) guOut(F, Math.min(0.6, 0.08 * n++)); else guOut(F); } }
      if (!fwd) { for (const o of [SX.ball, SX.tball]) if (o.visible) guHide(o); SX.ballM = null; }
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const guFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = guFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const guTop = (F, dy = 0.02) => toTH(F.root, 0, F.H * (F.sc || 1) + dy, 0);
    const guMid = (F) => toTH(F.root, 0, F.H * 0.55 * (F.sc || 1), 0);
    const guCenter = (Fs, dy = 0) => { const v = guV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(guTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : guV(0, 0.2, -0.05); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const guStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const seatAt = (F, x, z, y, face, d = 0) => { const was = F.root.visible && !F.sxPop?.out; guPut(F, x, z, face, d); F.seat = 1; if (!was) F.seatK = 1; F.seatY = y; };
    const guSit = (F, i, d = 0) => { const [x, z] = SEATP(i); seatAt(F, x, z, SEAT, [x, z + 1], d); };
    // 记分牌换数字（贴图按比分存起来，不每次重画）
    const guSetScore = (bd, a, b, hl) => { const gh = bd === SX.gboard, k = `${a}-${b}-${hl}-${gh}`; const t = (SX.scoreTex[k] ||= guScoreTex(a, b, hl, gh)); const fm = bd.userData.fm; if (fm.map !== t) { fm.map = fm.emissiveMap = t; fm.needsUpdate = true; } bd.userData.k = k; };
    const guGhostOp = (k) => { for (const F of [SX.gMatt, SX.gOpp]) { if (k > 0.004) F.root.visible = true; guOpacity(F, k); if (k <= 0.004) F.root.visible = false; } };
    // 残影摆成推人那一下：Matt 双手推出去，对方腾空、被推得往前扑
    const guGhostPose = (mx, ox, z, face) => {
      const A = SX.gMatt, B = SX.gOpp; guStand(A, mx, z, [ox - 1, z]); guStand(B, ox, z, [ox - 1, z]); A.root.scale.setScalar(1); B.root.scale.setScalar(1); A.sxPop = B.sxPop = null;
      poseSet(A, { push: 1, lean: 0.4 }); A.pk = { push: 1, lean: 0.4 }; setFace(A, face || 'focus');
      poseSet(B, { reach: 0.8, lean: 0.6, back: 0 }); B.pk = { reach: 0.8, lean: 0.6 }; B.lift = 0.016; B.tilt = 0.25; setFace(B, 'surprise');
    };
    const guSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'bell') { const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(); o.type = 'square'; o.frequency.value = 880; lfo.frequency.value = 22; lg.gain.value = 0.5; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 2;
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.022, t0 + 0.03); g.gain.setValueAtTime(0.022, t0 + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5); lfo.connect(lg).connect(g.gain); o.connect(f).connect(g).connect(SND.out); o.start(t0); lfo.start(t0); o.stop(t0 + 1.55); lfo.stop(t0 + 1.55); }
      else if (kind === 'whistle') { const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); o.type = 'sine'; o.frequency.value = 2900; lfo.frequency.value = 28; lg.gain.value = 140; lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.03, t0 + 0.02); g.gain.setValueAtTime(0.03, t0 + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7); o.connect(g).connect(SND.out); o.start(t0); lfo.start(t0); o.stop(t0 + 0.75); lfo.stop(t0 + 0.75); }
      else if (kind === 'swish') { const n = Math.floor(c.sampleRate * 0.35), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2400; const g = c.createGain(); g.gain.value = 0.035; s.connect(f).connect(g).connect(SND.out); s.start(t0); }
      else if (kind === 'beep') { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = 660; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.012, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.3); }
    };
    // 球：拿在手里 / 运球 / 沿一条弧线飞（a → b，顶点高出 h）
    const guBallHold = (F, i = 1) => { SX.ballM = { mode: 'hold', F, i }; SX.ball.visible = true; SX.ball.scale.setScalar(1); };
    const guBallFly = (a, b, h, dur, then) => { SX.ballM = { mode: 'fly', a: a.clone(), b: b.clone(), h, dur, t: 0, then }; SX.ball.visible = true; SX.ball.scale.setScalar(1); };
    const guHand = (F, i = 1) => { F.root.updateMatrixWorld(true); return toTH(F.hand[i], 0, -0.02 * F.H, 0.004); };
    const RIMP = guV(HOOP.x, FLR + HOOP.y + 0.006, HOOP.z);
    const guShoot = (F, then) => { const a = guHand(F, 1).add(guV(0, 0.01, 0)); guBallFly(a, RIMP, 0.06, 0.62, () => { guSnd('swish'); SX.netT = 0; guBallFly(RIMP, guV(HOOP.x + 0.01, FLR + 0.0085, 0.01), 0.0, 0.32, () => { SX.ballM = { mode: 'rest' }; then && then(); }); }); };
    const SHL = (F) => { const v = new V3(); F.sh[1].getWorldPosition(v); return TH.worldToLocal(v); };          // Matt 靠 Tom 那一侧的肩（Tom 的手搭在上面；取真的肩关节，坐着、站着都对）
    const MATTSEAT = SEATP(0), TOMBY = [MATTSEAT[0] + 0.046, MATTSEAT[1] + 0.006];          // Tom 站在 Matt 右边（过道里）
    const AISLE = { m: [0.055, 0.035], t: [0.17, 0.045] };          // 第 3、4 段：两人站到过道里、窗边的光里
    const RING = { c: [0.085, 0.028], m: [0.045, 0.038], t: [0.125, 0.038], a: [0.068, -0.002], b: [0.104, -0.002] };          // 圆圈在两张课桌之间的过道口（不穿课桌）          // 第 4 段：四个人围成一圈
    const guClassPeople = (d = 0) => {          // 教室里坐着的同学（直接跳到某一段时也是这样）
      guSit(SX.girl, 2, d); poseSet(SX.girl, { hold: 0.3 }); guSit(SX.tmA, 3, d + 0.08); poseSet(SX.tmA, { hold: 0.3 }); guSit(SX.tmB, 4, d + 0.16); poseSet(SX.tmB, { hold: 0.3 });
      for (const F of [SX.girl, SX.tmA, SX.tmB]) { setFace(F, 'neutral'); F.lookTo = 0; }
    };
    const guHandOn = (F, G2, i = 0) => { F.pointI = i; F.pointFn = () => SHL(G2); poseSet(F, { point: 1 }); };          // 一只手搭在对方肩上
    const PX = {
      p1: {
        anchors: { bal: () => guTop(SX.matt, 0.03), folk: () => guTop(SX.tom, 0.03), chopin: () => (SX.gMatt.root.visible ? guCenter([SX.gMatt, SX.gOpp], 0.02) : toTH(SX.gboard, 0, 0.05, 0.01)) },
        beats: [
          { at: 0, run: () => { guStart(); guReset(); mood('dawn', 1.2); rise(SX.pc.cls, 0);          // 周一早上：教室从书页上立起来；同学们坐着，Tom 站在过道里，手里拿着篮球
              guClassPeople(0.2); const T = SX.tom; guPut(T, 0.065, -0.012, [-0.3, -0.07], 0.35); poseSet(T, {}); setFace(T, 'neutral'); SX.tball.visible = true; SX.tball.scale.setScalar(1); guHold(SX.tball, T.hand[1], 0, -0.03 * T.H, 0.008);
              const F = SX.matt; guStand(F, DOOR.x, DOOR.z - 0.04, [DOOR.x, 0.3]); F.root.visible = false;
              look('folk', () => guV(-0.1, 0.1, -0.1), { ang: 0.8, I: 0.5 }); } },
          { at: 2, run: () => { SX.bellT = 0; guSnd('bell'); look('chopin', () => toTH(SX.bell, 0, 0, 0.01), { ang: 0.25, I: 0.9 }); } },          // the bell rang：门上的电铃响
          { at: 4, run: () => { const F = SX.matt; guIn(F, 0); F.heavy = 1; F.heavyK = 1; setFace(F, 'sad'); poseSet(F, {});          // Matt entered the classroom：从后门进来
              guGo(F, [[DOOR.x - 0.01, -0.14], [-0.055, -0.07], [-0.065, -0.022]], 3.6, 0, { face: [0.1, 0.3], heavy: true }); look('bal', () => guMid(SX.matt), { ang: 0.35, I: 0.85 }); } },
          { at: 8, run: () => auto2('bal', 'with a heavy heart') },
          { at: 12, run: () => { const T = SX.tom; guTurn(T, -0.065, -0.022); poseSet(T, { wave: 1 }); setFace(T, 'smile'); look('folk', () => guMid(SX.tom), { ang: 0.35, I: 0.85 }); } },          // “Hey, Matt,” Tom greeted him：Tom 朝他招手
          { at: 19, run: () => { const T = SX.tom; poseSet(T, { talk: 0.5 }); } },
          { at: 20, run: () => { look('bal', () => guCenter([SX.matt, SX.tom]), { ang: 0.55, I: 0.8 }); } },          // He and Tom
          { at: 26, run: () => { for (const F of [SX.tmA, SX.tmB]) { F.lookTo = -0.5; setFace(F, 'neutral'); } const T = SX.tom; poseSet(T, { raise: 0.7 }); look('bal', () => guCenter([SX.matt, SX.tom, SX.tmA, SX.tmB]), { ang: 0.9, I: 0.6 }); } },          // the school’s basketball team：四个人穿着同一件蓝色队服；Tom 举起篮球
          { at: 29, run: () => { const T = SX.tom; poseSet(T, { ask: 0.8 }); setFace(T, 'listen'); look('bal', () => guTop(SX.matt, -0.02), { ang: 0.25, I: 0.95 }); } },          // Why the long face?
          { at: 31, run: () => { SX.longTo = 1; const F = SX.matt; setFace(F, 'sad'); F.heavy = 0.35; guTurn(F, 0.0, 0.4); } },          // the long face：他的脸真的拉长了
          { at: 31, run: () => auto2('bal', 'the long face') },
          { at: 34, run: () => { SX.longTo = 0.35; } },
          { at: 36, run: () => { SX.blueTo = 1; look('bal', () => guMid(SX.matt), { ang: 0.35, I: 0.6 }); } },          // feeling blue：他身边一层冷的灰蓝光
          { at: 36, run: () => auto2('bal', 'feeling blue') },
          { at: 41, run: () => { SX.gbTo = 0.7; guSetScore(SX.gboard, 50, 52, ''); look('chopin', () => toTH(SX.gboard, 0, 0, 0.02), { ang: 0.3, I: 0.7 }); } },          // Saturday night’s game：左后角的墙上浮出那场比赛的记分牌（回忆）
          { at: 44, run: () => { const F = SX.matt; guGo(F, [[-0.05, -0.05], MATTSEAT], 0.7, 0, { face: [MATTSEAT[0], 1], then: (Q) => { guSit(Q, 0); poseSet(Q, { bow: 0.3, hold: 0.25 }); } }); setFace(F, 'sad'); look('bal', () => guMid(SX.matt), { ang: 0.3, I: 0.85 }); } },          // “Of course I am,” Matt said quietly：他坐下，轻轻点头
          { at: 47, run: () => { const T = SX.tom; poseSet(T, {}); guTurn(T, MATTSEAT[0], MATTSEAT[1]); } },
          { at: 51, run: () => { const F = SX.matt; F.lookTo = -0.85; poseSet(F, { bow: 0.45, hold: 0.25 }); } },          // He didn’t dare to look at Tom：头扭到另一边去
          { at: 61, run: () => { const F = SX.matt; poseSet(F, { bow: 0.6, hold: 0.25 }); } },          // I’m really sorry
          { at: 65, run: () => { const F = SX.matt; poseSet(F, { bow: 0.9, hold: 0.25 }); for (const Q of [SX.girl, SX.tmA, SX.tmB]) Q.lookTo = -0.4; look('bal', () => guCenter([SX.girl, SX.tmA, SX.tmB]), { ang: 0.9, I: 0.55 }); } },          // letting everybody down：他的头低下去；大家
          { at: 65, run: () => auto2('bal', 'letting everybody down') },
          { at: 68, run: () => { guSetScore(SX.gboard, 50, 52, 'b'); SX.gbTo = 1; look('chopin', () => toTH(SX.gboard, 0, 0, 0.02), { ang: 0.25, I: 0.85 }); } },          // The other team got those points：记分牌上对手的分亮起来
          { at: 74, run: () => { look('bal', () => guMid(SX.matt), { ang: 0.3, I: 0.85 }); } },          // because of me
          { at: 77, run: () => { const T = SX.tom; guGo(T, [TOMBY], 0.6, 0, { face: [MATTSEAT[0], MATTSEAT[1]], then: (Q) => { guHandOn(Q, SX.matt, 0); setFace(Q, 'smile'); } }); SX.blueTo = 0.85; look('folk', () => guCenter([SX.matt, SX.tom]), { ang: 0.4, I: 0.9 }); } },          // “Don’t be too hard on yourself!”：Tom 过来，手搭在他肩上
          { at: 79, run: () => auto2('folk', 'too hard on yourself') },
          { at: 85, run: () => { guGhostPose(MEM.mx, MEM.ox, MEM.z, 'focus'); SX.ghostTo = 0.6; SX.ghRed = 1; SX.matt.lookTo = -0.6; look('chopin', () => guCenter([SX.gMatt, SX.gOpp]), { ang: 0.35, I: 0.85 }); } },          // Although you pushed their player：左后角浮出推人那一下——伸出去的胳膊是红的
          { at: 90, run: () => { setFace(SX.gMatt, 'surprise'); SX.ghPulse = 1; } },          // it was just an accident：残影里他自己那张吃惊的脸——两样同时亮着
          { at: 92, run: () => auto2('chopin', 'just an accident') },
          { at: 95, run: () => { for (const Q of [SX.girl, SX.tmA, SX.tmB]) { setFace(Q, 'smile'); poseSet(Q, { hold: 0.3, bow: 0.25 }); } SX.ghPulse = 0; look('bal', () => guCenter([SX.girl, SX.tmA, SX.tmB, SX.tom]), { ang: 0.9, I: 0.6 }); } },          // Everyone knows that!：同学们朝他点头
        ],
        tableau: Array(12).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => (SX.mattJ.root.visible ? guTop(SX.mattJ, 0.03) : guTop(SX.matt, 0.03)), folk: () => guTop(SX.tom, 0.03), chopin: () => (SX.ref.root.visible ? guTop(SX.ref, 0.03) : guV(-0.1, 0.2, -0.1)) },
        beats: [
          { at: 0, run: () => { guStart(); guReset(); mood('dawn', 1.2); const fromP1 = SX.prev === 'p1' && SX.fwd && up(SX.pc.cls);          // 还在教室：Tom 搭着他的肩
              if (!fromP1) rise(SX.pc.cls, 0);
              const F = SX.matt, T = SX.tom; guSit(F, 0, 0.2); F.heavy = 1; F.heavyK = 1; poseSet(F, { bow: 0.6, hold: 0.25 }); F.lookTo = -0.5; setFace(F, 'sad'); SX.blueTo = 0.85; SX.blueK = fromP1 ? SX.blueK : 0.85; SX.longK = fromP1 ? SX.longK : 0.35; SX.longTo = 0.35;
              guPut(T, TOMBY[0], TOMBY[1], [MATTSEAT[0], MATTSEAT[1]], 0.3); guHandOn(T, F, 0); setFace(T, 'smile'); if (!SX.tball.visible) { SX.tball.visible = true; SX.tball.scale.setScalar(1); guHold(SX.tball, T.hand[1], 0, -0.03 * T.H, 0.008); }
              if (!fromP1) guClassPeople(0.3); else for (const Q of [SX.girl, SX.tmA, SX.tmB]) { setFace(Q, 'smile'); Q.lookTo = -0.4; }
              SX.gbTo = 0.8; SX.gbK = fromP1 ? SX.gbK : 0.8; guSetScore(SX.gboard, 50, 52, ''); SX.ghostTo = 0.3; if (!fromP1) guGhostPose(MEM.mx, MEM.ox, MEM.z, 'surprise');
              look('folk', () => guMid(SX.tom), { ang: 0.35, I: 0.85 }); } },
          { at: 5, run: () => { const F = SX.matt; F.lookTo = -0.7; poseSet(F, { bow: 0.75, hold: 0.25 }); SX.ghostTo = 0.5; look('chopin', () => guCenter([SX.gMatt, SX.gOpp]), { ang: 0.4, I: 0.7 }); } },          // But Matt knew：他又看向左后角那一下
          { at: 9, run: () => {          // the referee：教室沉下去，周六晚上的球场从书页上升起来（冷、旧一点的光）；记分牌从回忆变成真的挂在墙上
              mood('dawn', 0.9); sink(SX.pc.cls, 0.0); rise(SX.pc.crt, 0.25); SX.gbTo = 0; SX.ghostTo = 0; SX.blueTo = 0;
              { let n = 0; for (const F of [SX.girl, SX.tmA, SX.tmB, SX.tom]) guOut(F, 0.1 * n++); } guHide(SX.tball, 0.2); SX.tom.pointFn = null;
              { const F = SX.matt; F.seat = 0; poseSet(F, { bow: 0.5 }); F.lookTo = -0.4; guOut(F, 1.75); }          // Matt 站起来，最后一个退：球场在他脚下升起来，回忆里的他接着出场
              guSetScore(SX.board, 50, 50, '');
              const R0 = SX.ref; guPut(R0, 0.06, -0.12, [-0.05, 0.3], 0.55); poseSet(R0, {}); setFace(R0, 'focus'); SX.whistle.visible = true;
              guPut(SX.mattJ, 0.08, 0.04, [0.2, 0.0], 1.6); poseSet(SX.mattJ, { crouch: 0.25 }); setFace(SX.mattJ, 'focus');
              guPut(SX.oppA, 0.18, -0.0, [-0.2, -0.02], 0.75); poseSet(SX.oppA, { crouch: 0.2 }); setFace(SX.oppA, 'focus'); guBallHold(SX.oppA, 1); SX.dribble = true;
              guPut(SX.tmJA, 0.15, 0.06, [0, 0], 0.8); poseSet(SX.tmJA, { crouch: 0.2 }); guPut(SX.oppB, -0.2, 0.06, [0, 0], 0.85); poseSet(SX.oppB, { crouch: 0.2 }); guPut(SX.tmJB, 0.2, -0.08, [-0.2, 0], 0.9);
              guPut(SX.coach, 0.33, -0.12, [0, 0.2], 0.95); poseSet(SX.coach, { hold: 0.5 });
              for (const F of [SX.tmJA, SX.tmJB, SX.oppB, SX.coach]) setFace(F, 'focus');
              look('chopin', () => guMid(SX.ref), { ang: 0.3, I: 0.9 }); } },
          { at: 11, run: () => { SX.refShake = 0; } },          // didn’t share Tom’s opinion：裁判摇摇头
          { at: 14, run: () => { const A = SX.oppA, Mj = SX.mattJ; poseSet(A, { run: 0.6 }); guGo(A, [[0.02, -0.04], [MEM.ox, MEM.z]], 1.25, 0, { face: [-1, MEM.z] }); poseSet(Mj, { run: 0.6 }); guGo(Mj, [[0.0, -0.01], [MEM.mx, MEM.z + 0.002]], 1.25, 0.05, { face: [-1, MEM.z] });          // When：对方运球上篮，Matt 追着防
              look('bal', () => guCenter([SX.oppA, SX.mattJ]), { ang: 0.5, I: 0.9 }); } },
          { at: 17, run: () => { const A = SX.oppA; SX.dribble = false; poseSet(A, { reach: 0.9, lean: 0.1 }); A.liftTo = 0.018; guTurn(SX.ref, MEM.ox, MEM.z); } },          // saw：对方起跳投篮，裁判看着
          { at: 19, run: () => { const A = SX.oppA, Mj = SX.mattJ; poseSet(Mj, { push: 1, lean: 0.4 }); SX.armRed = 1;          // push another player：Matt 双手推了他——胳膊是红的；对方被推得往前扑，球飞偏了
              A.tiltTo = 0.5; A.liftTo = 0; poseSet(A, { kneel: 1, lean: 0.7 }); guGo(A, [[MEM.ox - 0.04, MEM.z - 0.01]], 0.35, 0.05, { face: [-1, MEM.z] }); setFace(A, 'surprise');
              guBallFly(guHand(A, 1), guV(HOOP.x + 0.02, FLR + HOOP.y + 0.03, -0.03), 0.03, 0.45, () => guBallFly(guV(HOOP.x + 0.02, FLR + HOOP.y + 0.03, -0.03), guV(HOOP.x + 0.03, FLR + 0.0085, 0.14), 0.02, 0.55, () => { SX.ballM = { mode: 'rest' }; }));
              guGhostPose(MEM.mx, MEM.ox, MEM.z, 'focus'); SX.ghostTo = 0; SX.ghostK = 0; look('chopin', () => guCenter([SX.oppA, SX.mattJ]), { ang: 0.35, I: 1.0 }); } },
          { at: 19, run: () => auto2('chopin', 'push another player') },
          { at: 20, run: () => { const R0 = SX.ref; guSnd('whistle'); poseSet(R0, { raise: 1 }); setFace(R0, 'focus'); SX.whistleT = 0; } },          // 裁判吹哨、举拳
          { at: 22, run: () => { const R0 = SX.ref; guTurn(R0, -0.1, 0.25); } },
          { at: 27, run: () => { const R0 = SX.ref; SX.refFing.visible = true; poseSet(R0, { raise: 1 }); look('chopin', () => toTH(SX.ref.hand[1], 0, 0, 0), { ang: 0.25, I: 1.0 }); } },          // two free throws：两根手指
          { at: 27, run: () => auto2('chopin', 'two free throws') },
          { at: 30, run: () => { const Mj = SX.mattJ; SX.armRed = 0; poseSet(Mj, { back: 0.6, ask: 0.6 }); setFace(Mj, 'surprise'); guGo(Mj, [[0.03, 0.07]], 0.5, 0, { face: [-0.3, -0.05] }); SX.ghostTo = 0.55; SX.ghRed = 1; setFace(SX.gMatt, 'focus');          // Matt was as shocked：他自己吓了一跳，往后退；原地留下推人那一下的残影
              look('bal', () => guMid(SX.mattJ), { ang: 0.3, I: 0.95 }); } },
          { at: 33, run: () => auto2('bal', 'as shocked as anyone else') },
          { at: 34, run: () => { for (const F of [SX.tmJA, SX.tmJB, SX.oppB, SX.coach]) { setFace(F, 'surprise'); poseSet(F, { back: 0.3, ask: 0.4 }); } poseSet(SX.coach, { back: 0.3, hold: 0.5 }); look('bal', () => guCenter([SX.mattJ, SX.tmJA, SX.tmJB, SX.oppB, SX.coach]), { ang: 0.95, I: 0.55 }); } },          // as anyone else：大家都吃了一惊
          { at: 37, run: () => { setFace(SX.gMatt, 'surprise'); SX.ghPulse = 1; look('chopin', () => guCenter([SX.gMatt, SX.gOpp]), { ang: 0.35, I: 0.9 }); } },          // when the accident happened：残影亮起来——推出去的胳膊（真的推了）和吃惊的脸（是意外）
          { at: 41, run: () => { const A = SX.oppA; SX.ghPulse = 0; A.tiltTo = 0; poseSet(A, { hold: 0.9 }); setFace(A, 'focus'); guStand(A, FT.x + 0.012, FT.z + 0.015, [-1, 0.015]); guBallHold(A, 1); SX.ballM.both = true;          // but it was too late：对方站到罚球线上，第一个罚球
              for (const F of [SX.tmJA, SX.oppB]) poseSet(F, { crouch: 0.15 }); look('chopin', () => toTH(SX.hoopG, HOOP.x + 0.06, FLR + 0.15, 0), { ang: 0.5, I: 0.85 }); } },
          { at: 43, run: () => { const A = SX.oppA; poseSet(A, { reach: 0.9 }); guShoot(A, () => { guSetScore(SX.board, 50, 51, 'b'); guSnd('beep'); guBallFly(guV(HOOP.x + 0.01, FLR + 0.0085, 0.01), guHand(A, 1), 0.04, 0.4, () => { guBallHold(A, 1); poseSet(A, { hold: 0.9 }); }); }); } },
          { at: 46, run: () => { const A = SX.oppA; poseSet(A, { reach: 0.9 }); guShoot(A, () => { guSetScore(SX.board, 50, 52, 'b'); guSnd('beep'); }); look('chopin', () => toTH(SX.board, 0, 0, 0.02), { ang: 0.4, I: 0.85 }); } },          // He couldn’t：第二个罚球也进了
          { at: 48, run: () => { const Mj = SX.mattJ; Mj.pointI = 1; Mj.pointFn = () => guMid(SX.gMatt); poseSet(Mj, { point: 1, lean: 0.25 }); setFace(Mj, 'sad'); look('bal', () => guCenter([SX.mattJ, SX.gMatt]), { ang: 0.45, I: 1.0 }); } },          // take it back：他伸手想把那一下收回来
          { at: 48, run: () => auto2('bal', 'take it back') },
          { at: 50, run: () => { SX.frozen = true; SX.flashT = 0; SX.ghostTo = 0.55; } },          // back：那一刻定格——人和球都停住，退不回去
          { at: 51, run: () => { SX.frozen = false; poseSet(SX.oppA, {}); } },          // “I guess …”：过了一会儿
          { at: 53, run: () => { const Mj = SX.mattJ; Mj.pointFn = null; poseSet(Mj, { bow: 0.3 }); guTurn(Mj, SX.ref.root.position.x, SX.ref.root.position.z); } },
          { at: 56, run: () => { const Mj = SX.mattJ; poseSet(Mj, { bow: 0.75 }); setFace(Mj, 'sad'); look('chopin', () => guCenter([SX.ref, SX.mattJ]), { ang: 0.5, I: 0.9 }); } },          // respect his decision：他朝裁判低头；裁判还举着两根手指
          { at: 64, run: () => { guSetScore(SX.board, 50, 50, ''); SX.ghostTo = 0.18; SX.ghRed = 0; const Mj = SX.mattJ; poseSet(Mj, {}); setFace(Mj, 'neutral'); guTurn(Mj, 0, 0.3); look('chopin', () => toTH(SX.board, 0, 0, 0.02), { ang: 0.3, I: 1.0 }); } },          // But we had a good chance to win：记分牌倒回平分
          { at: 76, run: () => { SX.ghostTo = 0.55; SX.ghRed = 1; SX.ghPulse = 1; guSetScore(SX.board, 50, 52, 'b'); look('chopin', () => guCenter([SX.gMatt, SX.gOpp]), { ang: 0.5, I: 1.0 }); } },          // until I made that mistake（读到 mistake）：推人那一下亮起来，到这一刻比分才拉开；放在 mistake 而不是 until，是因为点 chance、win 停下时（读完再多走一会儿）不该已经看到比分拉开
          { at: 74, run: () => auto2('chopin', 'made that mistake') },
          { at: 77, run: () => { const Mj = SX.mattJ; SX.ghPulse = 0; poseSet(Mj, { think: 1, bow: 0.5 }); setFace(Mj, 'sad'); look('bal', () => guMid(SX.mattJ), { ang: 0.3, I: 0.95 }); } },          // Why wasn’t I more careful?
        ],
        tableau: Array(8).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => guTop(SX.matt, 0.03), folk: () => guTop(SX.tom, 0.03), chopin: () => toTH(SX.gboard, 0, 0.05, 0.01) },
        beats: [
          { at: 0, run: () => { guStart(); guReset(); mood('dawn', 1.0); const fromCrt = SX.prev === 'p2' && SX.fwd && up(SX.pc.crt);          // 回到教室：球场沉下去，教室升起来；记分牌留在墙上（回忆还在他心里）
              if (fromCrt) sink(SX.pc.crt, 0.15); rise(SX.pc.cls, fromCrt ? 0.1 : 0); SX.ghostTo = 0; SX.ghostK = fromCrt ? SX.ghostK : 0;
              SX.dribble = false; if (SX.ball.visible) guHide(SX.ball, 0.2); SX.ballM = null; SX.refFing.visible = false; SX.whistle.visible = false;
              const F = SX.matt, T = SX.tom, d = fromCrt ? 0.55 : 0.2; guSit(F, 0, d); F.heavy = 1; F.heavyK = 1; poseSet(F, { bow: 0.6, hold: 0.25 }); F.lookTo = -0.5; setFace(F, 'sad'); SX.blueTo = 0.8; SX.blueK = 0; SX.longTo = 0.2; SX.longK = 0.2;
              guPut(T, TOMBY[0] + 0.02, TOMBY[1] - 0.025, [MATTSEAT[0], MATTSEAT[1]], d + 0.1); poseSet(T, { talk: 0.6 }); setFace(T, 'smile');
              guClassPeople(d + 0.15); SX.gbTo = 0.75; guSetScore(SX.gboard, 50, 52, ''); SX.sunTo = 0.35;
              look('folk', () => guMid(SX.tom), { ang: 0.35, I: 0.8 }); } },
          { at: 4, run: () => { const T = SX.tom; T.pointI = 1; T.pointT = SX.winMid.clone(); poseSet(T, { point: 1 }); setFace(T, 'smile'); look('folk', () => SX.winMid.clone(), { ang: 0.5, I: 0.8 }); } },          // try to look on the bright side：Tom 指着窗
          { at: 6, run: () => { const F = SX.matt; F.seat = 0; F.heavy = 0.5; poseSet(F, {}); F.lookTo = 0; guGo(F, [[MATTSEAT[0] + 0.02, MATTSEAT[1] - 0.04], AISLE.m], 0.9, 0.15, { face: [WIN.b[0], WIN.a[1]] }); const T = SX.tom; guGo(T, [[AISLE.t[0], AISLE.t[1] - 0.04]], 0.8, 0.1, { face: [WIN.b[0], WIN.a[1]] }); } },          // look：他站起来，转向窗那一边
          { at: 6, run: () => auto2('folk', 'look on the bright side') },
          { at: 9, run: () => { SX.sunTo = 1; mood('day', 0.7); SX.blueTo = 0.55; setFace(SX.matt, 'listen'); look('bal', () => guMid(SX.matt), { ang: 0.55, I: 0.7 }); } },          // the bright side：太阳照进来，照到他身上；冷蓝退了一层
          { at: 11, run: () => { guSetScore(SX.gboard, 50, 52, 'b'); SX.gbTo = 1; SX.matt.lookTo = 0.9; look('chopin', () => toTH(SX.gboard, 0, 0, 0.02), { ang: 0.3, I: 0.85 }); } },          // The other team is the best in our area：记分牌上对手那边亮
          { at: 20, run: () => { guSetScore(SX.gboard, 50, 52, 'both'); } },          // but our scores were really close：两边的分一起亮——只差两分
          { at: 22, run: () => auto2('chopin', 'really close') },
          { at: 26, run: () => { const T = SX.tom, F = SX.matt; F.lookTo = 0; guTurn(F, T.root.position.x, T.root.position.z); guTurn(T, F.root.position.x, F.root.position.z); poseSet(T, { back: 0.25, hold: 0.4 }); setFace(T, 'proud'); look('folk', () => guMid(SX.tom), { ang: 0.3, I: 0.95 }); } },          // I’m proud of us
          { at: 27, run: () => auto2('folk', 'proud of us') },
          { at: 33, run: () => { const Co = SX.coach; guPut(Co, DOOR.x + 0.012, DOOR.z + 0.05, [0.1, 0.2], 0); poseSet(Co, { raise: 0.9, hold: 0.4 }); setFace(Co, 'smile'); look('chopin', () => guMid(SX.coach), { ang: 0.3, I: 0.85 }); } },          // our coach：教练在后门口，朝他竖起手
          { at: 36, run: () => { for (const Q of [SX.girl, SX.tmA, SX.tmB]) { Q.lookTo = -0.35; setFace(Q, 'smile'); poseSet(Q, { clap: 0.8 }); } look('bal', () => guCenter([SX.girl, SX.tmA, SX.tmB]), { ang: 0.9, I: 0.6 }); } },          // everyone else in our school：同学们朝他笑、鼓掌
          { at: 42, run: () => { for (const Q of [SX.girl, SX.tmA, SX.tmB]) poseSet(Q, { hold: 0.3 }); } },
          { at: 44, run: () => { const F = SX.matt; SX.blueTo = 0.3; F.heavy = 0; setFace(F, 'neutral'); SX.gbTo = 0.6; guSetScore(SX.gboard, 50, 52, ''); look('bal', () => guMid(SX.matt), { ang: 0.3, I: 0.9 }); } },          // Matt felt a bit better：冷蓝又退了一层，肩膀起来了
          { at: 45, run: () => auto2('bal', 'felt a bit better') },
          { at: 49, run: () => { const F = SX.matt; guTurn(F, SX.tom.root.position.x, SX.tom.root.position.z); setFace(F, 'smile'); poseSet(F, { talk: 0.5 }); guOut(SX.coach, 0.2); } },          // “Thanks, Tom.”
          { at: 51, run: () => { const F = SX.matt; poseSet(F, { bow: 0.25 }); setFace(F, 'listen'); } },          // I guess it’s just hard to lose
        ],
        tableau: Array(6).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => guTop(SX.matt, 0.03), folk: () => guTop(SX.tom, 0.03), chopin: () => (SX.stack ? guV(RING.c[0], FLR + 0.19, RING.c[1] - 0.03) : SX.gMatt.root.visible ? guCenter([SX.gMatt, SX.gOpp], 0.02) : toTH(SX.gboard, 0, 0.05, 0.01)) },
        beats: [
          { at: 0, run: () => { guStart(); guReset(); mood('day', 1.0); const fromP3 = SX.prev === 'p3' && SX.fwd && up(SX.pc.cls);          // 还在教室、窗边的光里
              if (!fromP3) rise(SX.pc.cls, 0);
              const F = SX.matt, T = SX.tom; if (!fromP3) { guPut(F, ...AISLE.m, [AISLE.t[0], AISLE.t[1] - 0.04], 0.2); guPut(T, AISLE.t[0], AISLE.t[1] - 0.04, [AISLE.m[0], AISLE.m[1]], 0.3); guClassPeople(0.3); }
              F.seat = 0; F.heavy = 0; poseSet(F, {}); setFace(F, 'listen'); SX.blueTo = 0.3; SX.blueK = fromP3 ? SX.blueK : 0.3; SX.longTo = 0; SX.sunTo = 1; SX.sunK = fromP3 ? SX.sunK : 1; SX.gbTo = 0.6; SX.gbK = fromP3 ? SX.gbK : 0.6; guSetScore(SX.gboard, 50, 52, '');
              guTurn(T, F.root.position.x, F.root.position.z); poseSet(T, { ask: 0.8 }); setFace(T, 'smile'); look('folk', () => guMid(SX.tom), { ang: 0.35, I: 0.85 }); } },          // “Hey, you can’t win them all”：Tom 摊开手笑笑
          { at: 3, run: () => auto2('folk', 'can’t win them all') },
          { at: 8, run: () => { poseSet(SX.tom, { talk: 0.7 }); } },
          { at: 12, run: () => { guGhostPose(MEM.mx, MEM.ox, MEM.z, 'surprise'); SX.ghostTo = 0.6; SX.ghRed = 1; const F = SX.matt; guTurn(F, MEM.mx, MEM.z); look('chopin', () => guCenter([SX.gMatt, SX.gOpp]), { ang: 0.35, I: 0.9 }); } },          // learn from your mistakes：推人那一下又浮出来，他回头看着它
          { at: 12, run: () => auto2('chopin', 'learn from your mistakes') },
          { at: 16, run: () => { const A = SX.gMatt; poseSet(A, { reach: 1 }); SX.ghRed = 0; setFace(A, 'focus'); const F = SX.matt; poseSet(F, { reach: 0.9 }); } },          // so that you don’t repeat them：残影里推出去的手改成举直（防守不碰人），他自己也把手举直
          { at: 21, run: () => { SX.ghostTo = 0; poseSet(SX.matt, {}); guTurn(SX.matt, SX.tom.root.position.x, SX.tom.root.position.z); setFace(SX.matt, 'neutral'); } },          // in future：残影淡去，不再有
          { at: 24, run: () => { const A = SX.tmA, B = SX.tmB, F = SX.matt, T = SX.tom;          // We’ll keep working together as a team：两个队友站起来走过来，四个人围成一圈
              for (const Q of [A, B]) { Q.seat = 0; poseSet(Q, {}); setFace(Q, 'smile'); Q.lookTo = 0; }
              guGo(A, [[DESK[3].x - 0.045, DESK[3].z + CHZ], [RING.a[0], RING.a[1]]], 0.9, 0.1, { face: RING.c }); guGo(B, [[DESK[4].x + 0.045, DESK[4].z + CHZ], [RING.b[0], RING.b[1]]], 0.9, 0.2, { face: RING.c });
              guGo(F, [RING.m], 0.5, 0, { face: RING.c }); guGo(T, [RING.t], 0.5, 0, { face: RING.c }); setFace(F, 'listen'); poseSet(T, {});
              look('bal', () => guCenter([F, T, A, B]), { ang: 0.6, I: 0.8 }); } },
          { at: 31, run: () => { SX.stack = []; guStack(SX.tom); look('chopin', () => guV(RING.c[0], FLR + 0.075, RING.c[1]), { ang: 0.3, I: 0.95 }); } },          // One for all：Tom 把手伸到中间
          { at: 31, run: () => auto2('folk', 'One for all, and all for one') },
          { at: 34, run: () => { guStack(SX.tmA); } },          // and all for one
          { at: 39, run: () => { guStack(SX.matt); setFace(SX.matt, 'smile'); } },          // “You’re right.”：Matt 的手叠上去
          { at: 41, run: () => { guStack(SX.tmB); SX.handTo = 1; } },          // If we pull together：最后一只手叠上去，手亮起来
          { at: 43, run: () => { SX.press = 0; for (const Q of [SX.tom, SX.tmA, SX.tmB]) setFace(Q, 'joy'); } },          // pull together：一起往下一压
          { at: 43, run: () => auto2('chopin', 'pull together') },
          { at: 45, run: () => { guSetScore(SX.gboard, 0, 0, ''); SX.gbWarm = 1; SX.gbTo = 0.9; look('chopin', () => toTH(SX.gboard, 0, 0, 0.02), { ang: 0.3, I: 0.85 }); } },          // we should win next time：记分牌归零、变暖——下一场
          { at: 50, run: () => { SX.blueTo = 0; SX.gbTo = 0; setFace(SX.matt, 'joy'); SX.sunTo = 1.35; look('bal', () => guMid(SX.matt), { ang: 0.3, I: 1.0 }); } },          // Matt smiled：冷蓝退尽
          { at: 51, run: () => auto2('bal', 'smiled') },
          { at: 52, run: () => { const F = SX.matt, T = SX.tom; SX.stack = null; SX.handTo = 0; for (const Q of [F, T, SX.tmA, SX.tmB]) { Q.pointFn = null; poseSet(Q, {}); }          // He was lucky to have a friend like Tom!：两个人并肩，暖光里停住
              guGo(F, [[0.055, 0.03]], 0.6, 0, { face: CAMV }); guGo(T, [[0.115, 0.03]], 0.6, 0, { face: CAMV, then: (Q) => { guHandOn(Q, F, 0); } }); setFace(F, 'smile'); setFace(T, 'smile');
              guGo(SX.tmA, [[0.06, 0.012]], 0.6, 0, { face: CAMV }); guGo(SX.tmB, [[0.11, 0.012]], 0.6, 0, { face: CAMV }); for (const Q of [SX.tmA, SX.tmB]) setFace(Q, 'smile');
              look('bal', () => guCenter([F, T], -0.02), { ang: 0.5, I: 1.0 }); } },
          { at: 54, run: () => auto2('bal', 'lucky to have a friend like Tom') },
        ],
        tableau: Array(7).fill(() => {}),
      },
    };
    // 叠手：手一只一只叠到圆心，越后叠的越高
    const guStack = (F) => { const n = SX.stack.length; SX.stack.push(F); F.pointI = F === SX.tmB || F === SX.tom ? 0 : 1; const y0 = FLR + 0.084 + n * 0.007; F.pointFn = () => guV(RING.c[0] + (F === SX.matt ? -0.004 : F === SX.tom ? 0.004 : 0), y0 + SX.pressY, RING.c[1] + (F === SX.tmA ? -0.004 : F === SX.tmB ? 0.002 : 0.002)); poseSet(F, { point: 1, lean: 0.15 }); };
    SX.pressY = 0;
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const guTickPerson = (F, t, dt, dtR) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : guH(F.root.position.x, F.root.position.z);
      poseTick(F, t, dt, 5);
      const H = F.H;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = F.seatY * Math.max(0.2, Math.min(1, guH(F.root.position.x, F.root.position.z) / FLR)) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      { const k = (F.heavyK = damp(F.heavyK ?? 0, F.heavy ?? 0, 1.6, dt)); const sy = 0.285 * F.H; for (const i of [0, 1]) F.sh[i].position.y = sy - 0.022 * F.H * k; if (k > 0.002) { F.neck.rotation.x += 0.24 * k; F.spine.rotation.x += 0.14 * k; } }          // 心情沉：肩往下塌、头低、背弯
      F.lift = damp(F.lift ?? 0, F.liftTo ?? 0, 9, dt); F.root.position.y += F.lift;
      F.tilt = damp(F.tilt ?? 0, F.tiltTo ?? 0, 6, dt); F.root.rotation.x = 0; if (Math.abs(F.tilt) > 0.001) { F.spine.rotation.x += F.tilt; }
    };
    const guBallTick = (dt) => {
      const w = SX.ballM, b = SX.ball; if (!w || (!b.visible && w.mode !== 'hold')) return;
      if (w.mode === 'hold') { const F = w.F; b.visible = F.root.visible && F.root.scale.x > 0.3; if (!b.visible) return; const p = w.both ? toTH(F.root, 0, (SX.ballHoldY ?? 0.36) * F.H + 0.0 * F.H, 0.12 * F.H) : guHand(F, w.i); if (w.both) { F.root.updateMatrixWorld(true); const a = toTH(F.hand[0], 0, -0.02 * F.H, 0), c = toTH(F.hand[1], 0, -0.02 * F.H, 0); p.copy(a).add(c).multiplyScalar(0.5).add(guV(0, 0.004, 0)); }
        if (SX.dribble && F === SX.oppA) { SX.dribT = (SX.dribT ?? 0) + dt; const u = Math.abs(Math.sin(SX.dribT * 6)); p.y = FLR + 0.0085 + (p.y - FLR - 0.0085) * u; }
        b.position.copy(p); }
      else if (w.mode === 'fly') { w.t += dt / w.dur; const k = clamp01(w.t); b.position.lerpVectors(w.a, w.b, k); b.position.y += w.h * 4 * k * (1 - k); b.rotation.z -= dt * 8; if (k >= 1) { SX.ballM = { mode: 'rest' }; w.then && w.then(); } }
    };
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const q of SX.grounds) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      const dtc = SX.frozen ? 0 : dt;          // 定格时球场上的东西都停住
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        const d0 = SX.frozen && F !== SX.matt && F !== SX.tom ? 0 : dt; w.t += d0 / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = guH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } if (w.heavy) { walkLegs(F, t * 4.2, 0.55); F.root.position.y = F.baseY + (F.root.position.y - F.baseY) * 0.6 - 0.002 * Math.abs(Math.sin(t * 4.2)); } else walkLegs(F, t * (F.pz.run ? 11 : 8), F.pz.run ? 1 : 0.8); }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) guTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      const court = [SX.mattJ, SX.oppA, SX.oppB, SX.tmJA, SX.tmJB, SX.ref, SX.coach];
      for (const F of SX.all) if (F.root.visible && !F.walking) guTickPerson(F, t, SX.frozen && court.includes(F) ? 0 : dt, dtR);
      else if (F.root.visible && F.walking) { F.pointT = F.pointFn ? F.pointFn() : F.pointT; }
      // ── 习语：脸拉长、身边的冷蓝
      { SX.longK = damp(SX.longK ?? 0, SX.longTo, 3, dt); const h = SX.matt.head; h.scale.set(1.22 * (1 - 0.05 * SX.longK), 1.22 * (1 + 0.2 * SX.longK), 1.22); h.position.y = 0.085 * SX.matt.H * (1 - 0.06 * SX.longK); }
      { SX.blueK = damp(SX.blueK ?? 0, SX.blueTo, 1.2, dt); const k = SX.blueK, F = SX.matt, on = k > 0.01 && F.root.visible; SX.blueP.visible = SX.blueH.visible = on;
        if (on) { const p = toTH(F.root, 0, 0, 0); SX.blueP.position.set(p.x, FLR + 0.0022, p.z); SX.blueP.material.opacity = 0.45 * k; const m = guMid(F); SX.blueH.position.copy(m); SX.blueH.material.opacity = 0.32 * k; }
        const wk = clamp01((SX.sunK - 0.4) / 0.6) * (1 - k) * 0.35; if (Math.abs((SX.blueE ?? -1) - k) + Math.abs((SX.warmE ?? -1) - wk) > 0.004) { SX.blueE = k; SX.warmE = wk; for (const m of F.mats) if (m !== F.faceM && m !== F.handM) { m.emissive.setRGB(0.1 * k + 0.16 * wk, 0.17 * k + 0.1 * wk, 0.36 * k + 0.02 * wk); m.emissiveIntensity = 1; } } }          // 他自己也蒙上一层冷蓝；蓝退了、太阳照到身上时是暖的          // 他自己也蒙上一层冷蓝
      // ── 回忆的记分牌（教室墙上）
      { SX.gbK = damp(SX.gbK ?? 0, SX.gbTo, 1.4, dtR); const k = SX.gbK * clamp01((SX.pc.cls.t - 0.4) / 0.6), g = SX.gboard; g.visible = k > 0.01 && SX.pc.cls.g.visible; if (g.visible) { const fm = g.userData.fm, fr = g.userData.fr; fm.opacity = 0.85 * k; fr.opacity = 0.45 * k; SX.gbW = damp(SX.gbW ?? 0, SX.gbWarm ?? 0, 1.5, dtR); fm.emissive.setRGB(0.62 + 0.38 * SX.gbW, 0.75 + 0.1 * SX.gbW, 1 - 0.45 * SX.gbW); fm.color.setRGB(0.72 + 0.28 * SX.gbW, 0.8 + 0.1 * SX.gbW, 0.91 - 0.2 * SX.gbW); } }          // 墙立起来了，墙上的回忆才浮出来
      // ── 残影（推人那一下）
      { SX.ghostK = damp(SX.ghostK ?? 0, SX.ghostTo, 2.2, dtR); SX.ghRedK = damp(SX.ghRedK ?? 0, SX.ghRed ?? 0, 3, dtR); SX.ghPulseK = damp(SX.ghPulseK ?? 0, SX.ghPulse ?? 0, 3, dtR);
        const k = SX.ghostK * (1 + 0.45 * SX.ghPulseK); if (Math.abs((SX.ghostE ?? -1) - k) > 0.003) { SX.ghostE = k; guGhostOp(Math.min(0.92, k)); }
        if (SX.gMatt.root.visible) { for (const m of SX.gMatt.armM) { m.opacity = Math.min(1, SX.gMatt.op + 0.5 * SX.ghRedK); m.userData.base.setRGB(0.66, 0.74, 0.85).lerp(C(LESSON_ACCENT), SX.ghRedK); m.color.copy(m.userData.base); m.emissive.setRGB(0.16 + 0.3 * SX.ghRedK, 0.27 - 0.24 * SX.ghRedK, 0.44 - 0.41 * SX.ghRedK); m.emissiveIntensity = 0.6 + 0.4 * SX.ghPulseK; } } }
      // ── 球场上 Matt 推人的胳膊（推的那一刻是红的）
      { SX.armK = damp(SX.armK ?? 0, SX.armRed ?? 0, SX.armRed ? 10 : 2, dtc); for (const m of SX.mattJ.armM) { m.userData.sk ??= m.userData.base.clone(); m.userData.base.copy(m.userData.sk).lerp(C(LESSON_ACCENT), SX.armK); m.color.copy(m.userData.base); m.emissive.setRGB(0.3 * SX.armK, 0.03 * SX.armK, 0.02 * SX.armK); m.emissiveIntensity = 1; } }          // 槽里的材质每帧从 base 重设颜色：改 base
      // ── 电铃
      if (SX.bellT >= 0) { SX.bellT += dt; const k = SX.bellT < 1.3 ? 1 : Math.max(0, 1 - (SX.bellT - 1.3) / 0.2); SX.bell.rotation.z = 0.08 * k * Math.sin(SX.bellT * 70); SX.clapper.position.x = 0.006 * k * Math.sin(SX.bellT * 70); if (SX.bellT > 1.6) { SX.bellT = -1; SX.bell.rotation.z = 0; SX.clapper.position.x = 0; } }
      // ── 窗边的太阳
      { SX.sunK = damp(SX.sunK ?? 0.35, SX.sunTo, 1.1, dt); const k = SX.sunK; SX.sunPool.material.opacity = 0.08 + 0.36 * k; SX.sunPool.scale.set(0.9 + 0.8 * k, 0.55 + 0.3 * k, 1); SX.sunPool.position.x = 0.27 - 0.14 * k; SX.winHalo.material.opacity = 0.12 + 0.3 * k; for (const s of SX.shafts) s.material.opacity = 0.03 + 0.16 * k; }
      if (SX.pickBoxes) for (const { F, bx } of SX.pickBoxes) { bx.visible = F.root.visible && F.root.scale.x > 0.3; if (bx.visible) bx.position.set(F.root.position.x, FLR + 0.07, F.root.position.z); }
      // ── “anyone”：四个人染成代词的颜色（点这个词时；染的是人本身的材质，盒子只管接点击）
      { SX.vzK = damp(SX.vzK ?? 0, SX.vz === 'anyone' ? 1 : 0, 8, dtR); const dirty = SX.vzK > 0.002, k = dirty ? SX.vzK : 0;
        if (dirty || SX.vzDirty) { SX.vzDirty = dirty; const c = C(0xad5cc2); for (const F of [SX.tmJA, SX.tmJB, SX.oppB, SX.coach]) for (const m of F.mats) { if (m === F.faceM) continue; m.userData.vb ??= (m.userData.base || m.color).clone(); m.color.copy(m.userData.vb).lerp(c, 0.62 * k); m.emissive.copy(c).multiplyScalar(0.32 * k); } } }
      // ── 球场
      if (SX.pc.crt.g.visible) {
        guBallTick(dtc);
        if (SX.netT != null) { SX.netT += dtc; const k = clamp01(SX.netT / 0.5); SX.net.scale.y = 1 + 0.35 * Math.sin(Math.PI * k); SX.net.position.y = FLR + HOOP.y - 0.011 - 0.004 * Math.sin(Math.PI * k); if (k >= 1) SX.netT = null; }
        if (SX.refShake >= 0) { SX.refShake += dtc; SX.ref.lookTo = 0.35 * Math.sin(SX.refShake * 12) * Math.max(0, 1 - SX.refShake / 1.1); if (SX.refShake > 1.1) { SX.refShake = -1; SX.ref.lookTo = 0; } }
        for (const p of SX.courtPools) p.material.opacity = 0.16;
      }
      if (SX.flashT >= 0) { SX.flashT += dtR; const k = SX.flashT / 0.5; const g = SX.flash; g.visible = k < 1; if (g.visible) { g.position.copy(guMid(SX.gMatt)); g.scale.setScalar(0.18 + 0.12 * k); g.material.opacity = 0.7 * (1 - k); } else SX.flashT = -1; } else SX.flash.visible = false;
      // ── 叠手：一起往下一压
      if (SX.press >= 0) { SX.press += dt; const k = clamp01(SX.press / 0.9); SX.pressY = -0.012 * Math.sin(Math.PI * k); if (k >= 1) { SX.press = -1; SX.pressY = 0; } }
      { SX.handK = damp(SX.handK ?? 0, SX.handTo ?? 0, 2.5, dt); const k = SX.handK; for (const F of [SX.matt, SX.tom, SX.tmA, SX.tmB]) { const m = F.handM; m.userData.sk ??= m.userData.base.clone(); m.color.copy(m.userData.sk).lerp(C(LESSON_ACCENT), 0.75 * k); m.emissive.setRGB(0.35 * k, 0.06 * k, 0.03 * k); m.emissiveIntensity = 1; }
        SX.warmH.visible = k > 0.01 && !!SX.stack; if (SX.warmH.visible) { SX.warmH.position.set(RING.c[0], FLR + 0.096 + SX.pressY, RING.c[1]); SX.warmH.material.opacity = 0.55 * k; } }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const entities = {          // 画面里能点、能亮的东西
        bell: [SX.bell], classroom: [SX.pc.cls.g], matt: [SX.matt.root], tom: [SX.tom.root], both: roots([SX.matt, SX.tom]), team: roots([SX.matt, SX.tom, SX.tmA, SX.tmB]), ball: [SX.tball],
        gboard: [SX.gboard], mates: roots([SX.girl, SX.tmA, SX.tmB]), ghost: roots([SX.gMatt, SX.gOpp]), gpush: [SX.gMatt.root], gopp: [SX.gOpp.root],
        mattJ: [SX.mattJ.root], ref: [SX.ref.root], refSig: [SX.ref.root], opp: [SX.oppA.root], opps: roots([SX.oppA, SX.oppB]), mates2: roots([SX.tmJA, SX.tmJB]), all2: roots([SX.tmJA, SX.tmJB, SX.oppB, SX.coach]),
        board: [SX.board], hoop: [SX.hoopG], ftball: [SX.oppA.root, SX.ball], window: [SX.winSky], coach: [SX.coach.root], ring: roots([SX.matt, SX.tom, SX.tmA, SX.tmB]),
        us2: roots([SX.mattJ, SX.tmJA, SX.tmJB]), tms: roots([SX.tmA, SX.tmB]), untl: [SX.board, SX.gMatt.root, SX.gOpp.root],
      };
      // “anyone”这一组四个人：点画面时引擎取“包围盒最小、又在最前面”的那一块；侧身站着的人，身后的手、手臂、号码比身体小、又在身体后面，点中身体中段就被判成“被挡住”。
      // 所以这一组给每人一个看不见的整身盒子专门接点击（不转，四个一样大，sxUpdate 里跟着人走）；亮起来由 vz = 'anyone' 把四个人染成词性颜色。
      SX.pickBoxes = [SX.tmJA, SX.tmJB, SX.oppB, SX.coach].map((F) => { const bx = guOff(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); bx.visible = false; TH.add(bx); return { F, bx }; });
      entities.all2 = SX.pickBoxes.map((q) => q.bx);
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
