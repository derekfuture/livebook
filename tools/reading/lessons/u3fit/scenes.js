    // ── Keep Fit（七下 Unit 3 Section B 1b，三个学生怎么健身）：段的顺序照课本这一页从上到下：Xia Tian → Jenny → Steve。
    //   名词性物主代词由世界演出来：so are theirs —— 他自己那块滑板之后，朋友们各自不一样的滑板一块块亮起来；ours is the best —— 先亮别的队，再亮 Steve 他们同一种队服、同一个队徽的一队。
    //   频度由世界演出来：twice a week —— 滑板场门口日程牌上的两天亮起来；three times a week —— 球队训练白板上的三天亮起来；every day —— Jenny 的健身 app 里每天的打卡一格格亮起来。
    //   台上跟着文章换地方：滑板场（午后）→ 公园跑道（清晨）→ 泳池 → Jenny 家的垫子（白天，app 和朋友）→ 学校棒球场（傍晚）。
    //   最后一句 We work as a team, and we win or lose as a team：一队一起欢呼、一起搭着肩；台边淡淡地还在动的是前两段的人（滑板的、跟着 app 跳的），停住。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xef6a32;
    const SX = { pops: new Set(), all: [], glowM: new Set(), tintM: new Set(), pulses: [], padT: 0 };
    const kfV = (x, y, z) => new V3(x, y, z);
    const kfInk = (m) => { m.userData.inkFg = true; return m; };
    const kfL = (a, b, k) => a + (b - a) * k;
    const kfSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const kfRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const KFY = 0.014;          // 各块地面平处的高度
    const KFWARM = new THREE.Color(0xffc477), KFACC = new THREE.Color(0xef6a32), KFTMP = new THREE.Color(), KFFOG = new THREE.Color(0xd3d6dc);
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const kfMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(kfV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), kfV(sx, sy, sz));
    const kfMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); uv.set(q.attributes.uv.array, o * 2); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
    };
    const KFVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const kfGlowable = (m) => { m.emissive.copy(KFWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; SX.glowM.add(m); return m; };
    const kfTintable = (m) => { m.userData.c0 = m.color.clone(); m.userData.tk = 0; m.userData.tkTo = 0; SX.tintM.add(m); return m; };
    const kfProp = (parts, rough = 0.8, o = {}) => { const m = kfGlowable(kfInk(KFVC(rough, o.extra || {}))); if (o.tint) kfTintable(m); const me = new THREE.Mesh(kfMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = !!o.noFrame; return me; };
    const kfEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(kfMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const KFBOX = new THREE.BoxGeometry(1, 1, 1), KFSPH = new THREE.SphereGeometry(1, 16, 12), KFCYL = new THREE.CylinderGeometry(1, 1, 1, 14), KFCONE = new THREE.ConeGeometry(1, 1, 10);
    const kb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [KFBOX, kfMx(x, y, z, rx, ry, rz, w, h, d), c];
    const kc = (x, y, z, r, h, c, rx = 0, rz = 0, seg = KFCYL) => [seg, kfMx(x, y, z, rx, 0, rz, r, h, r), c];
    const ks = (x, y, z, sx, sy, sz, c) => [KFSPH, kfMx(x, y, z, 0, 0, 0, sx, sy, sz), c];
    const kfTree = (x, z, h, q, r, cols = [0x7d9466, 0x8aa070, 0x6f8a5c]) => { q.push(kc(x, h * 0.3, z, 0.008, h * 0.6, 0x6d6152)); for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(), d = i ? 0.035 : 0; q.push([KFSPH, kfMx(x + Math.cos(a) * d, h * 0.7 + (i ? r() * 0.03 : 0.03), z + Math.sin(a) * d * 0.7, r(), r(), r(), 0.045, 0.04, 0.045), cols[i % 3]]); } };
    // ── 地面：都从书页上隆起，一样大；贴图按台上的真实位置画（跑道、内场、泳池底的线落在该在的地方）
    const KFRX = 0.6, KFRZ = 0.39, KFU = 0.68;
    const kfGround = (seed, base, paint) => {
      const t = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const X = (v) => (v + KFU) / (2 * KFU) * w, Z = (v) => (v + KFU) / (2 * KFU) * h, S = (v) => v / (2 * KFU) * w; paint(x, X, Z, S, kfRand(seed)); });
      const B = pageBase({ rx: KFRX, rz: KFRZ, h: () => KFY, wob: 0.05, seed, rise: 0.14, mat: envM(0xffffff, 0.95, { map: t }), washOp: 0.45 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + KFU) / (2 * KFU); uv[i * 2 + 1] = 1 - (p.getZ(i) + KFU) / (2 * KFU); }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return B;
    };
    const kfWrap = (inner, y = KFY - 0.001) => { const o = new THREE.Group(); if (y != null) inner.position.y += y; o.add(inner); return o; };          // piece() 会把外层放回原点，里面这一层留着自己的位置
    const kfNoRay = (g) => { g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } }); return g; };
    // ── 第 1 段：滑板场（午后）。左后是一道 U 形池的半边（四分之一管），右边是带扶手的三级台阶，门口一块日程牌
    const KFST = { x0: 0.05, x1: 0.17, z0: -0.25, z1: -0.1, H: 0.045 };          // 台阶顶上的平台；往右下两级
    const kfSkateH = (x, z) => { if (z < KFST.z0 || z > KFST.z1) return 0; if (x >= KFST.x0 && x < KFST.x1) return KFST.H; if (x >= KFST.x1 && x < KFST.x1 + 0.04) return KFST.H * 0.66; if (x >= KFST.x1 + 0.04 && x < KFST.x1 + 0.08) return KFST.H * 0.33; return 0; };
    const kfSkateGround = () => kfGround(3, '#cdcac2', (x, X, Z, S, r) => {
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${150 + r() * 40},${148 + r() * 40},${140 + r() * 40},${0.05 + r() * 0.06})`; x.beginPath(); x.ellipse(r() * 1024, r() * 1024, 6 + r() * 40, 4 + r() * 24, r() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(110,108,100,0.28)'; x.lineWidth = 2; for (let v = -0.66; v < 0.7; v += 0.14) { x.beginPath(); x.moveTo(X(v), 0); x.lineTo(X(v), 1024); x.stroke(); x.beginPath(); x.moveTo(0, Z(v)); x.lineTo(1024, Z(v)); x.stroke(); }          // 一块块水泥板的缝
      for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(70,70,74,${0.08 + r() * 0.08})`; x.lineWidth = 1.5; x.beginPath(); const a = X(-0.3 + r() * 0.6), b = Z(0.0 + r() * 0.15); x.moveTo(a, b); x.lineTo(a + 30 + r() * 60, b + (r() - 0.5) * 10); x.stroke(); }          // 滑过的轮子印
    });
    const kfRamp = () => {          // 弯面朝右（朝着场子），正面看得见它四分之一圆的侧面
      const g = new THREE.Group(), R = 0.1, xb = -0.17, xt = xb - R, xd = -0.38, z0 = -0.33, z1 = -0.1, sh = new THREE.Shape();
      sh.moveTo(xb, 0); for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; sh.lineTo(xb - R * Math.sin(a), R - R * Math.cos(a)); } sh.lineTo(xd, R); sh.lineTo(xd, 0); sh.lineTo(xb, 0);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, z0);
      const m = new THREE.Mesh(geo, kfGlowable(kfInk(M(0xb8b4aa, 0.85, { side: THREE.DoubleSide })))); m.castShadow = true; m.receiveShadow = true; g.add(m); SX.rampM = m.material;
      const q = [kc(xt - 0.002, R + 0.003, (z0 + z1) / 2, 0.004, z1 - z0, 0x8e939a, Math.PI / 2, 0)];          // 钢管边沿
      for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI / 2; q.push(kb(xb - R * Math.sin(a) + 0.0006, R - R * Math.cos(a) + 0.0006, (z0 + z1) / 2, 0.0012, 0.0012, z1 - z0 - 0.004, 0x9c988e)); }          // 弯面上几道接缝，看得出是弯的
      q.push(kb(xd + 0.004, R + 0.03, (z0 + z1) / 2, 0.004, 0.004, z1 - z0, 0x6d7278), ...[z0 + 0.01, (z0 + z1) / 2, z1 - 0.01].map((z) => kb(xd + 0.004, R + 0.015, z, 0.004, 0.03, 0.004, 0x6d7278)));          // 平台后面的栏杆
      g.add(kfProp(q, 0.5));
      return kfWrap(kfNoRay(g));
    };
    const kfStairs = () => {
      const g = new THREE.Group(), { x0, x1, z0, z1, H } = KFST, c = 0xc2beb4, d = 0xaaa69c;
      g.add(new THREE.Mesh(kfMerge([kb((x0 + x1) / 2, H / 2, (z0 + z1) / 2, x1 - x0, H, z1 - z0, c), kb(x1 + 0.02, H * 0.33, (z0 + z1) / 2, 0.04, H * 0.66, z1 - z0, d), kb(x1 + 0.06, H * 0.165, (z0 + z1) / 2, 0.04, H * 0.33, z1 - z0, c), kb(x0 - 0.02, H * 0.5, (z0 + z1) / 2, 0.04, H, z1 - z0, d)]), kfGlowable(kfInk(KFVC(0.85)))));
      SX.stairM = g.children[0].material; g.children[0].castShadow = true; g.children[0].receiveShadow = true;
      const rz = z0 + 0.012, rail = [[x0 + 0.01, H + 0.035], [x1, H + 0.035], [x1 + 0.08, 0.035]];          // 扶手：沿平台再顺着台阶斜下去
      const q = []; for (let i = 0; i < rail.length - 1; i++) { const [ax, ay] = rail[i], [bx2, by] = rail[i + 1], L = Math.hypot(bx2 - ax, by - ay); q.push(kc((ax + bx2) / 2, (ay + by) / 2, rz, 0.0025, L, 0x8e939a, 0, -Math.atan2(by - ay, bx2 - ax) + Math.PI / 2)); }
      for (const [x, y] of rail) { const y0 = x <= x1 ? H : 0; q.push(kc(x, (y0 + y) / 2, rz, 0.002, y - y0, 0x8e939a)); }          // 扶手的立柱
      g.add(kfProp(q, 0.45));
      return kfWrap(kfNoRay(g));
    };
    const kfDayTex = () => canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#3d4d63'; x.fillRect(0, 0, w, 78); x.textAlign = 'center'; x.fillStyle = '#5b6474'; x.font = 'bold 30px sans-serif'; ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => x.fillText(d, (i + 0.5) * w / 7, 156)); });
    const kfWeek = (g, w, y, z, n = 7) => { const cells = []; for (let i = 0; i < n; i++) { const m = kfTintable(kfGlowable(kfInk(M(0xd9d6cd, 0.7)))); const c = mesh(new THREE.BoxGeometry(w * 0.105, w * 0.105, 0.002), m, g, (i - 3) * w / 7, y, z); c.userData.noFrame = true; cells.push({ m, c }); } return cells; };
    const kfSign = () => {          // 滑板场门口的日程牌：一周七格，他们练的那两天（周三、周六）会亮起来
      const g = new THREE.Group(), W = 0.15, Hb = 0.085, y0 = 0.07; g.position.set(-0.3, 0, 0.02); g.rotation.y = 0.35;
      g.add(kfProp([kc(-W / 2 + 0.008, (y0 + Hb) / 2, -0.004, 0.003, y0 + Hb, 0x5d636b), kc(W / 2 - 0.008, (y0 + Hb) / 2, -0.004, 0.003, y0 + Hb, 0x5d636b), kb(0, y0 + Hb / 2, -0.002, W + 0.006, Hb + 0.006, 0.004, 0x4e5866)], 0.6));
      const face = mesh(new THREE.PlaneGeometry(W, Hb), kfGlowable(kfInk(M(0xffffff, 0.8, { map: kfDayTex() }))), g, 0, y0 + Hb / 2, 0.0005); SX.signM = face.material;
      SX.signDays = kfWeek(g, W, y0 + Hb * 0.2, 0.0016); SX.sign = g;
      return kfWrap(kfNoRay(g));
    };
    const kfParkDeco = () => {          // 后面一道铁丝网、两棵树、一条长椅
      const g = new THREE.Group(), r = kfRand(11), q = [];
      for (let i = 0; i <= 10; i++) q.push(kc(-0.05 + i * 0.06, 0.06, -0.345, 0.0025, 0.12, 0x7b8088));
      q.push(kb(0.25, 0.118, -0.345, 0.61, 0.003, 0.003, 0x7b8088));
      kfTree(0.48, -0.25, 0.22, q, r); kfTree(-0.56, -0.2, 0.2, q, r); kfTree(0.56, 0.02, 0.18, q, r);
      q.push(kb(0.42, 0.025, -0.06, 0.1, 0.006, 0.03, 0x9a7a58), kb(0.42, 0.044, -0.074, 0.1, 0.026, 0.005, 0x9a7a58), ...[-1, 1].map((s) => kb(0.42 + s * 0.042, 0.012, -0.06, 0.006, 0.024, 0.028, 0x5b5f66)));
      g.add(kfEnv(q, 0.9));
      const net = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.11), envM(0x9aa0a8, 0.9, { transparent: true, opacity: 0.25, side: THREE.DoubleSide })); net.position.set(0.25, 0.06, -0.345); g.add(net);
      return kfWrap(kfNoRay(g));
    };
    // ── 第 2 段（一）：Jenny 的一周（清晨）：左边公园的小跑道，中间一个泳池，右边她家的一角和垫子。读到哪样，那一处的她就动起来；做过的那几处她淡下去，还在动
    const KFOV = { cx: -0.24, cz: -0.03, rx: 0.13, rz: 0.09 };          // 跑道中线（椭圆）
    const KFPL = { x0: -0.02, x1: 0.24, z0: -0.17, z1: 0.04, lane: -0.065 };          // 泳池
    const KFRM = { x: 0.46, z: 0.02, L: 0.16, W: 0.065 };          // 她家一角的垫子
    const kfRoutineGround = () => kfGround(7, '#a8b48a', (x, X, Z, S, r) => {
      for (let i = 0; i < 2400; i++) { const px = r() * 1024, py = r() * 1024; x.strokeStyle = r() < 0.5 ? 'rgba(118,140,88,0.5)' : 'rgba(196,204,160,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); }
      const ov = (w, c) => { x.beginPath(); x.ellipse(X(KFOV.cx), Z(KFOV.cz), S(KFOV.rx), S(KFOV.rz), 0, 0, 7); x.strokeStyle = c; x.lineWidth = S(w); x.stroke(); };
      ov(0.052, '#f2efe6'); ov(0.046, '#c47e62'); ov(0.0025, 'rgba(242,239,230,0.9)');          // 跑道：两条道
      x.fillStyle = '#f2efe6'; x.fillRect(X(KFOV.cx) - S(0.003), Z(KFOV.cz + KFOV.rz) - S(0.024), S(0.006), S(0.048));          // 起跑线
      x.fillStyle = '#dde1e3'; x.fillRect(X(KFPL.x0 - 0.05), Z(KFPL.z0 - 0.05), S(KFPL.x1 - KFPL.x0 + 0.1), S(KFPL.z1 - KFPL.z0 + 0.1));          // 池边的地砖
      x.strokeStyle = 'rgba(160,168,172,0.6)'; x.lineWidth = 1; for (let v = KFPL.x0 - 0.05; v <= KFPL.x1 + 0.05; v += 0.03) { x.beginPath(); x.moveTo(X(v), Z(KFPL.z0 - 0.05)); x.lineTo(X(v), Z(KFPL.z1 + 0.05)); x.stroke(); } for (let v = KFPL.z0 - 0.05; v <= KFPL.z1 + 0.05; v += 0.03) { x.beginPath(); x.moveTo(X(KFPL.x0 - 0.05), Z(v)); x.lineTo(X(KFPL.x1 + 0.05), Z(v)); x.stroke(); }
      x.fillStyle = '#7fb0c9'; x.fillRect(X(KFPL.x0), Z(KFPL.z0), S(KFPL.x1 - KFPL.x0), S(KFPL.z1 - KFPL.z0)); x.fillStyle = 'rgba(40,70,110,0.55)'; for (const z of [KFPL.lane - 0.05, KFPL.lane + 0.05]) x.fillRect(X(KFPL.x0 + 0.03), Z(z) - 3, S(KFPL.x1 - KFPL.x0 - 0.06), 6);          // 池底
      const PH = S(0.04); x.save(); x.beginPath(); x.rect(X(0.31), Z(-0.27), S(0.36), S(0.47)); x.clip(); for (let j = 0; j < 30; j++) { let px = X(0.31) - r() * 80; while (px < X(0.68)) { const L = 90 + r() * 120, v = r() * 22 - 11; x.fillStyle = `rgb(${200 + v},${170 + v},${130 + v})`; x.fillRect(px + 2, Z(-0.27) + j * PH + 2, L - 3, PH - 3); px += L; } } x.restore();          // 她家的木地板
    });
    const kfRoutineSet = () => {
      const g = new THREE.Group(), r = kfRand(5), q = [], wall = 0xe9e4da, zb = -0.26;
      kfTree(-0.42, -0.26, 0.2, q, r); kfTree(-0.08, -0.31, 0.22, q, r); kfTree(-0.46, 0.13, 0.16, q, r);
      q.push(kb(0.47, 0.08, zb, 0.32, 0.16, 0.012, wall), kb(0.31, 0.08, zb + 0.05, 0.012, 0.16, 0.1, wall));          // 她家的一角：后墙、侧墙
      q.push(kb(0.5, 0.022, zb + 0.045, 0.15, 0.026, 0.06, 0xb9b1a2), kb(0.5, 0.058, zb + 0.016, 0.15, 0.05, 0.014, 0xb9b1a2));          // 沙发
      g.add(kfEnv(q, 0.9));
      const glass = mesh(new THREE.PlaneGeometry(0.12, 0.07), M(0xdce8f0, 0.3, { emissive: new THREE.Color(0xe6f0f6), emissiveIntensity: 0.6 }), g, 0.43, 0.1, zb + 0.0065); glass.castShadow = false;
      const mm = kfGlowable(kfInk(M(0x5f8fa0, 0.85))); SX.rmMatM = mm; mesh(new THREE.BoxGeometry(KFRM.L, 0.004, KFRM.W), mm, g, KFRM.x, 0.002, KFRM.z).receiveShadow = true;
      const { x0, x1, z0, z1 } = KFPL, c = 0xeef0f0;
      g.add(kfProp([kb((x0 + x1) / 2, 0.004, z0 - 0.007, x1 - x0 + 0.028, 0.008, 0.014, c), kb((x0 + x1) / 2, 0.004, z1 + 0.007, x1 - x0 + 0.028, 0.008, 0.014, c), kb(x0 - 0.007, 0.004, (z0 + z1) / 2, 0.014, 0.008, z1 - z0, c), kb(x1 + 0.007, 0.004, (z0 + z1) / 2, 0.014, 0.008, z1 - z0, c), kb(x0 - 0.026, 0.012, KFPL.lane, 0.022, 0.024, 0.026, 0xdfe4e8), kb(x0 - 0.026, 0.0255, KFPL.lane, 0.024, 0.003, 0.028, 0x4f7fa8)], 0.6));          // 池边、出发台
      const wm = new THREE.MeshStandardMaterial({ color: 0x9fd0e6, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.62, emissive: new THREE.Color(0x6aa8c8), emissiveIntensity: 0.15, depthWrite: false }); SX.waterM = wm;
      const water = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), wm, g, (x0 + x1) / 2, 0.006, (z0 + z1) / 2); water.rotation.x = -Math.PI / 2; water.userData.noOutline = true; water.castShadow = false; SX.water = water;
      const lr = []; for (const z of [KFPL.lane - 0.05, KFPL.lane + 0.05]) for (let i = 0; i < 26; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / 26; lr.push(ks(x, 0.0075, z, 0.0055, 0.0035, 0.0035, i % 6 < 3 ? 0xd85a4a : 0xf2f0ea)); }
      g.add(kfProp(lr, 0.5, { shadow: false }));          // 泳道线（红白浮子）
      SX.poolG = g;
      return kfWrap(kfNoRay(g));
    };
    // ── 第 2 段（三）：Jenny 家：木地板、后墙一扇大窗、沙发、一盆绿植；垫子在中间，平板立在垫子右前方
    const KFMAT = { x: -0.07, z: 0.075, L: 0.2, W: 0.075 };
    const KFTAB = { x: 0.14, z: 0.13, yaw: -0.55, y: 0.03, s: 1.18 };
    const kfHomeGround = () => kfGround(13, '#c9ad88', (x, X, Z, S, r) => { const PH = S(0.05); for (let j = 0; j < 1024 / PH; j++) { let px = -r() * 200; while (px < 1024) { const L = 140 + r() * 180, v = r() * 22 - 11; x.fillStyle = `rgb(${200 + v},${170 + v},${130 + v})`; x.fillRect(px + 2, j * PH + 2, L - 3, PH - 3); px += L; } } x.fillStyle = 'rgba(214,206,190,0.75)'; x.beginPath(); x.ellipse(X(-0.02), Z(0.06), S(0.27), S(0.12), 0, 0, 7); x.fill(); });
    const kfHomeSet = () => {
      const g = new THREE.Group(), wall = 0xe9e4da, q = [], zb = -0.27;
      q.push(kb(-0.33, 0.1, zb, 0.4, 0.2, 0.012, wall), kb(0.39, 0.1, zb, 0.3, 0.2, 0.012, wall), kb(0.06, 0.03, zb, 0.4, 0.06, 0.012, wall), kb(0.06, 0.185, zb, 0.4, 0.03, 0.012, wall), kb(0.06, 0.062, zb + 0.008, 0.42, 0.006, 0.014, 0xd9d0c0));          // 后墙和大窗
      q.push(kb(0.06, 0.12, zb + 0.004, 0.004, 0.11, 0.006, 0xd8d0c2));
      q.push(kb(-0.3, 0.025, zb + 0.05, 0.2, 0.03, 0.075, 0xb9b1a2), kb(-0.3, 0.065, zb + 0.018, 0.2, 0.06, 0.016, 0xb9b1a2), ...[-1, 1].map((s) => kb(-0.3 + s * 0.094, 0.045, zb + 0.05, 0.014, 0.04, 0.075, 0xaba393)), ks(-0.35, 0.05, zb + 0.045, 0.03, 0.016, 0.022, 0xe9e2d2), ks(-0.25, 0.05, zb + 0.045, 0.03, 0.016, 0.022, 0xe9e2d2));          // 沙发和两个靠垫
      q.push(kc(0.33, 0.02, zb + 0.06, 0.022, 0.04, 0xb07a52), ...[0, 1, 2, 3, 4].map((i) => ks(0.33 + Math.cos(i * 1.3) * 0.016, 0.06 + (i % 2) * 0.02, zb + 0.06 + Math.sin(i * 1.3) * 0.01, 0.024, 0.03, 0.02, i % 2 ? 0x6f8a5c : 0x7d9466)));          // 绿植
      q.push(kc(0.47, 0.08, zb + 0.07, 0.002, 0.16, 0x5b5f66), [KFCONE, kfMx(0.47, 0.165, zb + 0.07, 0, 0, 0, 0.025, 0.03, 0.025), 0xe9e2cf]);          // 落地灯
      q.push(kb(-0.47, 0.07, zb + 0.06, 0.03, 0.14, 0.1, 0xa98262), ...[0.03, 0.065, 0.1].flatMap((y, j) => [0, 1, 2, 3].map((i) => kb(-0.455, y + 0.012, zb + 0.025 + i * 0.022, 0.014, 0.022, 0.012 + (i + j) % 2 * 0.004, [0x8a6f9a, 0xb26e5a, 0x5b8a7a, 0x9a8a5a][(i + j) % 4]))));          // 书架
      g.add(kfEnv(q, 0.9));
      const glass = mesh(new THREE.PlaneGeometry(0.38, 0.1), M(0xdce8f0, 0.3, { emissive: new THREE.Color(0xe6f0f6), emissiveIntensity: 0.6 }), g, 0.06, 0.122, zb + 0.0065); glass.castShadow = false;
      // 垫子
      const mm = kfTintable(kfGlowable(kfInk(M(0x5f8fa0, 0.85)))); SX.matM = mm; const mt = mesh(new THREE.BoxGeometry(KFMAT.L, 0.004, KFMAT.W), mm, g, KFMAT.x, 0.002, KFMAT.z); mt.receiveShadow = true; SX.mat = mt;
      // 平板：立在小支架上，屏幕上是健身 app（标题条、一个跟练的小人、三条练习、七天打卡、进度条）
      const tg = (SX.tab = joint(g, KFTAB.x, KFTAB.y, KFTAB.z)); tg.rotation.y = KFTAB.yaw; tg.scale.setScalar(KFTAB.s); const TW = 0.078, TH2 = 0.054;
      g.add(kfProp([kb(KFTAB.x, KFTAB.y - 0.003, KFTAB.z - 0.006, 0.12, 0.006, 0.07, 0xa98262, KFTAB.yaw), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => { const c = Math.cos(KFTAB.yaw), sn = Math.sin(KFTAB.yaw), lx = sx * 0.052, lz = sz * 0.028 - 0.006; return kb(KFTAB.x + lx * c + lz * sn, (KFTAB.y - 0.006) / 2, KFTAB.z - lx * sn + lz * c, 0.005, KFTAB.y - 0.006, 0.005, 0x8a6a4e); }), kb(KFTAB.x, KFTAB.y + 0.003, KFTAB.z - 0.012, 0.05, 0.004, 0.03, 0x4b5462, KFTAB.yaw)], 0.6));          // 矮几和平板支架
      const body2 = joint(tg, 0, 0.008, 0); body2.rotation.x = -0.28; SX.tabBody = body2;
      const cm = kfGlowable(kfInk(M(0x2b2f36, 0.4))); SX.tabCase = cm; mesh(new THREE.BoxGeometry(TW + 0.006, TH2 + 0.006, 0.004), cm, body2, 0, TH2 / 2 + 0.003, 0);
      const scr = (SX.scr = joint(body2, 0, TH2 / 2 + 0.003, 0.0022)); const sm = M(0x1b2230, 0.3, { emissive: new THREE.Color(0x26324a), emissiveIntensity: 0 }); sm.userData.inkFg = true; SX.scrM = sm; mesh(new THREE.BoxGeometry(TW, TH2, 0.0006), sm, scr, 0, 0, 0);
      const em = (c) => { const m = M(c, 0.4, { emissive: new THREE.Color(c), emissiveIntensity: 0 }); m.userData.inkFg = true; m.userData.noOutline = true; return m; };
      const bar = (w, h, x, y, m, par = scr) => { const o = mesh(new THREE.BoxGeometry(w, h, 0.0008), m, par, x, y, 0.0006); o.userData.noOutline = true; o.castShadow = false; return o; };
      SX.appHeadM = kfGlowable(em(0xef6a32)); bar(TW, 0.008, 0, TH2 / 2 - 0.004, SX.appHeadM);
      SX.appFigM = em(0xf4f1e8); const fig = (SX.appFig = joint(scr, -0.024, 0.0045, 0.0006)); fig.scale.setScalar(0.85); SX.appFigP = { head: bar(0.0055, 0.0055, 0, 0.012, SX.appFigM, fig), body: bar(0.0022, 0.011, 0, 0.003, SX.appFigM, fig), arms: [-1, 1].map((sx) => { const j = joint(fig, sx * 0.0016, 0.008, 0); bar(0.0018, 0.009, 0, -0.0045, SX.appFigM, j); return j; }), legs: [-1, 1].map((sx) => { const j = joint(fig, sx * 0.0012, -0.0025, 0); bar(0.002, 0.011, 0, -0.0055, SX.appFigM, j); return j; }) };
      SX.appRows = [0, 1, 2].map((i) => { const m = kfGlowable(em(0x8d9bb0)); const o = bar(0.03, 0.0055, 0.018, 0.012 - i * 0.0085, m); return { m, o }; });
      SX.appDays = Array.from({ length: 7 }, (_, i) => { const m = kfTintable(kfGlowable(em(0x4a5468))); const o = bar(0.0085, 0.0085, -TW / 2 + 0.0075 + i * 0.0105, -0.0135, m); return { m, o }; });
      SX.appBarBgM = em(0x3a4458); bar(TW - 0.012, 0.005, 0, -0.0215, SX.appBarBgM); SX.appBarM = kfGlowable(em(0xef6a32)); SX.appBar = bar(TW - 0.012, 0.0052, 0, -0.0215, SX.appBarM); SX.appBar.userData.w = TW - 0.012; SX.appBar.scale.x = 0.001;
      SX.appAll = [SX.appHeadM, SX.appFigM, ...SX.appRows.map((r) => r.m), ...SX.appDays.map((d) => d.m), SX.appBarBgM, SX.appBarM]; for (const m of SX.appAll) m.userData.selfLit = true;          // 屏幕上的东西自己发光，不归“亮”管
      return kfWrap(kfNoRay(g));
    };
    // ── 第 3 段：学校棒球场（傍晚）。本垒在右前，二垒在左后；一垒线右边、三垒线前面是界外：右边的长凳、训练白板就在场外
    const KFH = [0.22, 0.1], KFA = [-0.7, -0.71], KFB = [0.71, -0.7], KFh = 0.17;
    const kfBase = (u, v) => [KFH[0] + KFh * (u * KFA[0] + v * KFB[0]), KFH[1] + KFh * (u * KFA[1] + v * KFB[1])];
    const KF1 = kfBase(1, 1), KF2 = kfBase(2, 0), KF3 = kfBase(1, -1), KFMD = kfBase(0.95, 0), KFBAT = [KFH[0] + 0.036 * KFB[0], KFH[1] + 0.036 * KFB[1]];
    const kfFieldGround = () => kfGround(17, '#7d9363', (x, X, Z, S, r) => {
      for (let i = -12; i < 12; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,240,0.06)' : 'rgba(40,60,20,0.05)'; x.save(); x.translate(512, 512); x.rotate(Math.atan2(KFA[1], KFA[0])); x.fillRect(-900, i * 70, 1800, 70); x.restore(); }          // 割草留下的一道道
      for (let i = 0; i < 1600; i++) { const px = r() * 1024, py = r() * 1024; x.strokeStyle = r() < 0.5 ? 'rgba(110,132,80,0.4)' : 'rgba(190,200,150,0.35)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 3 - r() * 5); x.stroke(); }
      const P = (u, v) => { const [a, b] = kfBase(u, v); return [X(a), Z(b)]; };
      x.fillStyle = '#ead6b6'; x.beginPath(); x.moveTo(...P(-0.25, 0)); x.lineTo(...P(1.05, 1.3)); x.quadraticCurveTo(...P(2.55, 0.0), ...P(1.05, -1.3)); x.closePath(); x.fill();          // 内场的土
      x.fillStyle = '#86a06a'; x.beginPath(); x.moveTo(...P(0.32, 0)); x.lineTo(...P(1, 0.68)); x.lineTo(...P(1.68, 0)); x.lineTo(...P(1, -0.68)); x.closePath(); x.fill();          // 垒线里面的草
      x.fillStyle = '#ead6b6'; x.beginPath(); x.arc(...P(0.95, 0), S(0.028), 0, 7); x.fill(); x.beginPath(); x.arc(...P(0, 0), S(0.045), 0, 7); x.fill();          // 投手丘、本垒周围
      x.strokeStyle = '#ffffff'; x.lineWidth = S(0.006); for (const v of [1, -1]) { x.beginPath(); x.moveTo(...P(0, 0)); x.lineTo(...P(4, 4 * v)); x.stroke(); }          // 一垒线、三垒线
      x.lineWidth = S(0.0025); for (const s of [1, -1]) { const c = [KFH[0] + s * 0.036 * KFB[0], KFH[1] + s * 0.036 * KFB[1]]; x.save(); x.translate(X(c[0]), Z(c[1])); x.rotate(Math.atan2(KFA[1], KFA[0])); x.strokeRect(-S(0.03), -S(0.016), S(0.06), S(0.032)); x.restore(); }          // 击球区
    });
    const kfFieldSet = () => {
      const g = new THREE.Group(), q = [];
      for (const [x, z] of [KF1, KF2, KF3]) q.push(kb(x, 0.003, z, 0.016, 0.006, 0.016, 0xf6f4ee, Math.PI / 4));
      { const s = new THREE.Shape(); s.moveTo(-0.01, 0.01); s.lineTo(0.01, 0.01); s.lineTo(0.01, -0.002); s.lineTo(0, -0.012); s.lineTo(-0.01, -0.002); s.lineTo(-0.01, 0.01); const pg = new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: false }); pg.rotateX(-Math.PI / 2); q.push([pg, kfMx(KFH[0], 0.0005, KFH[1], 0, Math.atan2(KFA[0], KFA[1]) + Math.PI, 0), 0xf6f4ee]); }          // 本垒板
      q.push([new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), kfMx(KFMD[0], -0.001, KFMD[1], 0, 0, 0, 0.03, 0.008, 0.03), 0xc8a27c], kb(KFMD[0], 0.0075, KFMD[1], 0.012, 0.002, 0.004, 0xf6f4ee, Math.atan2(KFA[0], KFA[1])));          // 投手丘和投手板
      g.add(kfProp(q, 0.8)); SX.fieldM = g.children[0].material;
      const e = [], r = kfRand(23);
      e.push(kb(-0.33, 0.06, -0.37, 0.34, 0.1, 0.05, 0xd9d3c6), kb(-0.33, 0.115, -0.37, 0.36, 0.01, 0.06, 0xb8b0a0));          // 外野后面的教学楼
      kfTree(-0.56, -0.15, 0.2, e, r); kfTree(0.0, -0.37, 0.18, e, r);
      g.add(kfEnv(e, 0.9));
      SX.schoolWin = []; { const wm = M(0x8ea0b4, 0.4, { emissive: new THREE.Color(0xffc46e), emissiveIntensity: 0 }); SX.schoolWinM = wm; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const w = mesh(new THREE.BoxGeometry(0.03, 0.022, 0.002), wm, g, -0.47 + i * 0.056, 0.035 + j * 0.04, -0.344); w.castShadow = false; SX.schoolWin.push(w); } }
      // 记分牌（场外后面）：主队、客队；比赛时亮，赢了、输了换一张
      const sb = (SX.score = joint(g, 0.2, 0, -0.335)); sb.rotation.y = -0.1; sb.add(kfProp([kc(-0.05, 0.06, -0.004, 0.003, 0.12, 0x5b5f66), kc(0.05, 0.06, -0.004, 0.003, 0.12, 0x5b5f66), kb(0, 0.135, -0.002, 0.13, 0.07, 0.004, 0x2c3a34)], 0.6));
      SX.scoreTex = { off: kfScoreTex('', ''), on: kfScoreTex('0', '0'), win: kfScoreTex('6', '3', 'win'), lose: kfScoreTex('2', '4', 'lose') };
      const sm = M(0xffffff, 0.6, { map: SX.scoreTex.off, emissive: new THREE.Color(0xffffff), emissiveMap: SX.scoreTex.off, emissiveIntensity: 0.0 }); sm.userData.inkFg = true; sm.userData.inkKeepTextures = true; kfGlowable(sm); sm.emissive.setRGB(1, 1, 1); SX.scoreM = sm; mesh(new THREE.PlaneGeometry(0.12, 0.062), sm, sb, 0, 0.135, 0.0005);
      return kfWrap(kfNoRay(g));
    };
    const kfInfield = (g) => {          // 内场的土和白线放在球场地面那一组里：跟着地面一起从中间铺开
      { const P2 = (u, v) => { const [a, b] = kfBase(u, v); return new THREE.Vector2(a, -b); }, sh = new THREE.Shape(), p0 = P2(-0.25, 0), p1 = P2(1.05, 1.3), pc = P2(2.55, 0), p2 = P2(1.05, -1.3);          // 内场的土（一块平的，雾灰里也认得出菱形）：垒线里面留出草
        sh.moveTo(p0.x, p0.y); sh.lineTo(p1.x, p1.y); sh.quadraticCurveTo(pc.x, pc.y, p2.x, p2.y); sh.lineTo(p0.x, p0.y);
        const hole = new THREE.Path(); const h0 = P2(0.32, 0), h1 = P2(1, -0.68), h2 = P2(1.68, 0), h3 = P2(1, 0.68); hole.moveTo(h0.x, h0.y); hole.lineTo(h1.x, h1.y); hole.lineTo(h2.x, h2.y); hole.lineTo(h3.x, h3.y); hole.lineTo(h0.x, h0.y); sh.holes.push(hole);
        const dg = new THREE.ShapeGeometry(sh, 16); dg.rotateX(-Math.PI / 2); const dm = kfGlowable(kfInk(M(0xd9b98f, 0.95))); dm.userData.noOutline = true; SX.dirtM = dm; const dirt = mesh(dg, dm, g, 0, KFY + 0.0012, 0); dirt.castShadow = false; dirt.userData.noOutline = true;
        const disc = (u, v, r) => { const [a, b] = kfBase(u, v), d = mesh(new THREE.CircleGeometry(r, 24), dm, g, a, KFY + 0.0016, b); d.rotation.x = -Math.PI / 2; d.castShadow = false; d.userData.noOutline = true; }; disc(0.95, 0, 0.03); disc(0, 0, 0.045);
        const lm = kfInk(M(0xffffff, 0.8)); lm.userData.noOutline = true; const lines = [];
        for (const v of [1, -1]) { const dx = KFA[0] + v * KFB[0], dz = KFA[1] + v * KFB[1], n = Math.hypot(dx, dz); let L = 0; while (L < 1.2) { const x = KFH[0] + dx / n * L, z = KFH[1] + dz / n * L; if (Math.hypot(x / (KFRX * 0.93), z / (KFRZ * 0.93)) > 1) break; L += 0.005; } const ln = mesh(new THREE.BoxGeometry(0.004, 0.0008, L), lm, g, KFH[0] + dx / n * L / 2, KFY + 0.002, KFH[1] + dz / n * L / 2); ln.rotation.y = Math.atan2(dx, dz); ln.castShadow = false; ln.userData.noOutline = true; lines.push(ln); }          // 一垒线、三垒线
        for (const sgn of [1, -1]) { const c = [KFH[0] + sgn * 0.036 * KFB[0], KFH[1] + sgn * 0.036 * KFB[1]], yaw = Math.atan2(KFA[0], KFA[1]); for (const [w, d, ox, oz] of [[0.032, 0.003, 0, 0.0295], [0.032, 0.003, 0, -0.0295], [0.003, 0.06, 0.0155, 0], [0.003, 0.06, -0.0155, 0]]) { const o = mesh(new THREE.BoxGeometry(w, 0.0008, d), lm, g, c[0] + Math.cos(yaw) * ox + Math.sin(yaw) * oz, KFY + 0.002, c[1] - Math.sin(yaw) * ox + Math.cos(yaw) * oz); o.rotation.y = yaw; o.castShadow = false; o.userData.noOutline = true; } }          // 击球区
      }
      return g;
    };
    const kfScoreTex = (h, gst, res) => canvasTex(512, 256, (x, w, hh) => { x.fillStyle = '#22302a'; x.fillRect(0, 0, w, hh); x.fillStyle = '#d9e2d4'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('HOME', w * 0.28, 66); x.fillText('GUEST', w * 0.72, 66); x.font = 'bold 120px sans-serif'; x.fillStyle = res === 'win' ? '#ffb05a' : '#f2efe0'; x.fillText(h, w * 0.28, 200); x.fillStyle = res === 'lose' ? '#ffb05a' : '#f2efe0'; x.fillText(gst, w * 0.72, 200); x.fillStyle = '#d9e2d4'; x.fillRect(w / 2 - 2, 90, 4, 130); });
    const kfBench = () => {          // 场外：长凳（带一块挡雨的顶）、训练白板
      const g = new THREE.Group(), q = [], bx0 = 0.35, bz0 = -0.03;
      q.push(kb(bx0, 0.024, bz0, 0.03, 0.005, 0.2, 0x6f7a86), ...[-1, 0, 1].map((s) => kb(bx0, 0.011, bz0 + s * 0.085, 0.026, 0.022, 0.005, 0x5b5f66)), kb(bx0 + 0.016, 0.042, bz0, 0.004, 0.03, 0.2, 0x6f7a86));
      q.push(kc(bx0 - 0.005, 0.012, bz0 + 0.11, 0.008, 0.024, 0x3f6fa8), kc(bx0 - 0.005, 0.026, bz0 + 0.11, 0.0085, 0.004, 0xf2f0ea));          // 一桶水
      g.add(kfEnv(q, 0.85));
      return kfWrap(kfNoRay(g));
    };
    const kfWhiteboard = () => {          // 场外的训练白板：一周七格，练球的那三天（周一、三、五）会亮起来
      const g = new THREE.Group(), wb = (SX.wb = joint(g, 0.44, 0, 0.1)); wb.rotation.y = -0.5; const W = 0.13, Hb = 0.08, y0 = 0.05;
      wb.add(kfProp([kb(-W / 2 + 0.004, (y0 + Hb) / 2, -0.008, 0.004, y0 + Hb, 0.004, 0x8a939c, 0, 0.15), kb(W / 2 - 0.004, (y0 + Hb) / 2, -0.008, 0.004, y0 + Hb, 0.004, 0x8a939c, 0, 0.15), kb(0, y0 + Hb / 2, -0.002, W + 0.006, Hb + 0.006, 0.003, 0xc9ccd0)], 0.5));
      const face = mesh(new THREE.PlaneGeometry(W, Hb), kfGlowable(kfInk(M(0xffffff, 0.8, { map: kfDayTex() }))), wb, 0, y0 + Hb / 2, 0.0005); SX.wbM = face.material;
      SX.wbDays = kfWeek(wb, W, y0 + Hb * 0.2, 0.0016);
      return kfWrap(kfNoRay(g));
    };
    // ── 人：七年级学生
    const kfPerson = (o = {}) => {
      const H = o.H ?? 0.165, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; kfGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe4bb98, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), sleeve = o.sleeve != null ? mk(o.sleeve, 0.85) : top, fore = o.fore === 'skin' ? skin : o.fore != null ? mk(o.fore, 0.85) : sleeve;
      const thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shin = o.shin === 'skin' ? skin : o.shin != null ? mk(o.shin, 0.85) : thigh, shoe = mk(o.shoe ?? 0xf0eee8, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin, foot: shoe, torso: top, upper: sleeve, fore, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; P.kind = 'kid'; if (P.faceM) mats.push(P.faceM); P.uni = [...new Set([top, sleeve, thigh, ...(o.shin != null && o.shin !== 'skin' ? [shin] : [])])]; P.skinM = skin;
      hairCap(P, hair, o.long ? 1.07 : 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }          // 马尾
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.05 * H, 0.034 * H); f.scale.set(1.9, 0.5, 1.0); }          // 刘海
      if (o.helmet != null) { const hm = mk(o.helmet, 0.5); P.helmetM = hm; const h = mesh(new THREE.SphereGeometry(0.068 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, P.head, 0, 0.026 * H, -0.006 * H); h.scale.set(0.97, 1.05, 1.08); h.rotation.x = -0.32; for (const sx of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.003 * H, 0.05 * H, 0.003 * H), mk(0x2a2a2e, 0.8), P.head, sx * 0.052 * H, -0.006 * H, -0.004 * H); st.rotation.x = 0.25; } }          // 滑板头盔
      if (o.cap != null) { const cm = mk(o.cap, 0.6); P.capM = cm; const c = mesh(new THREE.SphereGeometry(0.064 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.03 * H, -0.006 * H); c.scale.set(0.97, 0.92, 1.05); c.rotation.x = -0.18; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.042 * H, 0.004 * H, 16, 1, false, -0.8, 1.6), cm, P.head, 0, 0.04 * H, 0.034 * H); br.rotation.x = -0.12; br.scale.set(0.9, 1, 0.85); P.capMs = [c, br];
        if (o.badge != null) { const bm = mk(o.badge, 0.5); P.badgeM = [bm]; const b = mesh(new THREE.CircleGeometry(0.013 * H, 16), bm, P.head, 0, 0.06 * H, 0.056 * H); b.rotation.x = -0.6; P.capMs.push(b); } }          // 棒球帽和帽子上的队徽
      if (o.batHelm != null) {          // 击球头盔：深色（和队服同色系）、帽檐很短、朝投手那一侧（本地 -x）有护耳；击球时戴它，不戴棒球帽（sxUpdate 里切换）
        const hm = mk(o.batHelm, 0.45), hd = mesh(new THREE.SphereGeometry(0.07 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hm, P.head, 0, 0.024 * H, -0.006 * H); hd.scale.set(0.99, 1.0, 1.07); hd.rotation.x = -0.2;
        const bl = mesh(new THREE.CylinderGeometry(0.043 * H, 0.043 * H, 0.004 * H, 16, 1, false, -0.7, 1.4), hm, P.head, 0, 0.036 * H, 0.036 * H); bl.rotation.x = -0.1; bl.scale.set(0.9, 1, 0.7);
        const fl = mesh(new THREE.SphereGeometry(0.048 * H, 14, 10), hm, P.head, -0.054 * H, -0.01 * H, -0.004 * H); fl.scale.set(0.5, 1.0, 0.95);
        P.helmMs = [hd, bl, fl]; for (const m of P.helmMs) m.visible = false; }
      if (o.badge != null) { const bm = P.badgeM?.[0] ?? mk(o.badge, 0.5); P.badgeM = [bm]; const b = mesh(new THREE.CylinderGeometry(0.017 * H, 0.017 * H, 0.004 * H, 16), bm, P.spine, -0.026 * H, 0.235 * H, (o.girl ? 0.044 : 0.047) * H); b.rotation.x = Math.PI / 2 - 0.12; const s = mesh(new THREE.CylinderGeometry(0.008 * H, 0.008 * H, 0.0042 * H, 5), mk(0xf6f2e6, 0.6), P.spine, -0.026 * H, 0.235 * H, (o.girl ? 0.0455 : 0.0485) * H); s.rotation.x = Math.PI / 2 - 0.12; }          // 胸前的队徽
      if (o.num) { const nm = mk(0xf6f2e6, 0.7); mesh(new THREE.BoxGeometry(0.03 * H, 0.004 * H, 0.002 * H), nm, P.spine, 0, 0.29 * H, 0.04 * H).rotation.x = -0.2; }          // 球衣领口的白边
      if (o.glove != null) { const gm = mk(o.glove, 0.7); P.gloveM = gm; const gl = (P.glove = mesh(new THREE.SphereGeometry(0.032 * H, 12, 10), gm, P.hand[0], 0, -0.022 * H, 0.004 * H)); gl.scale.set(0.95, 1.25, 0.6); }          // 手套（左手）
      if (o.swimCap) { const sm = mk(o.swimCap, 0.4); const sc = (P.swimCap = mesh(new THREE.SphereGeometry(0.067 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), sm, P.head, 0, 0.008 * H, -0.006 * H)); sc.scale.set(0.96, 1.1, 1.05); sc.rotation.x = -0.25; const gg = (P.goggles = mesh(new THREE.TorusGeometry(0.06 * H, 0.006 * H, 6, 24, Math.PI * 0.7), mk(0x2a3a4a, 0.3), P.head, 0, 0.01 * H, 0.0)); gg.rotation.set(0, 0, Math.PI * 0.15 + Math.PI); sc.visible = gg.visible = false; }
      P.uniMesh = []; P.root.traverse((m) => { if (m.isMesh && P.uni.includes(m.material)) P.uniMesh.push(m); });
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = KFY; P.seat = 0; P.gh = 0; SX.all.push(P); return P;
    };
    // ── 滑板：板面（上面黑色砂纸，下面各人自己的颜色和图案）、两副桥、四个轮子
    const kfBoardTex = (col, kind, seed) => canvasTex(512, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); const r = kfRand(seed); x.fillStyle = 'rgba(255,255,255,0.85)';
      if (kind === 'star') { const st = (cx, cy, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }; st(w * 0.5, h * 0.5, 46); x.fillStyle = 'rgba(255,240,200,0.9)'; st(w * 0.24, h * 0.42, 18); st(w * 0.76, h * 0.6, 18); }
      else if (kind === 'wave') { x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 9; for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(i * w / 40, h * (0.3 + k * 0.2) + Math.sin(i * 0.6 + k) * 10); x.stroke(); } }
      else if (kind === 'check') { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * w / 16, j * h / 4, w / 16, h / 4); }
      else if (kind === 'bolt') { x.fillStyle = 'rgba(255,236,120,0.95)'; x.beginPath(); x.moveTo(w * 0.3, h * 0.15); x.lineTo(w * 0.55, h * 0.45); x.lineTo(w * 0.47, h * 0.5); x.lineTo(w * 0.72, h * 0.88); x.lineTo(w * 0.42, h * 0.56); x.lineTo(w * 0.5, h * 0.5); x.closePath(); x.fill(); } });
    const kfBoard = (col, kind, seed, sticker) => {
      const g = new THREE.Group(), L = 0.082, Wd2 = 0.021, s = new THREE.Shape();
      s.moveTo(-L / 2 + Wd2 / 2, -Wd2 / 2); s.lineTo(L / 2 - Wd2 / 2, -Wd2 / 2); s.absarc(L / 2 - Wd2 / 2, 0, Wd2 / 2, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L / 2 + Wd2 / 2, Wd2 / 2); s.absarc(-L / 2 + Wd2 / 2, 0, Wd2 / 2, Math.PI / 2, Math.PI * 1.5, false);
      const dg = new THREE.ExtrudeGeometry(s, { depth: 0.0022, bevelEnabled: false, curveSegments: 10 }); dg.rotateX(-Math.PI / 2);
      const grip = kfGlowable(kfInk(M(0x2c2c30, 0.9))); const deck = mesh(dg, grip, g, 0, 0.0075, 0);
      const bg = new THREE.ShapeGeometry(s, 10); bg.rotateX(Math.PI / 2); { const p = bg.attributes.position, uv = bg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L + 0.5, p.getZ(i) / Wd2 + 0.5); }
      const gm = kfGlowable(kfInk(M(0xffffff, 0.7, { map: kfBoardTex(col, kind, seed) }))); gm.userData.inkKeepTextures = true; const bot = mesh(bg, gm, g, 0, 0.0074, 0); bot.userData.noOutline = true;
      const top = new THREE.ShapeGeometry(s, 10); top.rotateX(-Math.PI / 2); { const p = top.attributes.position, uv = top.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / L + 0.5, p.getZ(i) / Wd2 + 0.5); }
      const edge = kfGlowable(kfInk(M(col, 0.7))); g.add(new THREE.Mesh(new THREE.BoxGeometry(L - Wd2, 0.0016, Wd2 * 1.002), edge)); g.children[g.children.length - 1].position.y = 0.0083;          // 板边露出的颜色
      if (sticker) { const st = mesh(new THREE.CircleGeometry(0.0055, 5), kfGlowable(kfInk(M(sticker, 0.6))), g, -0.018, 0.0099, 0); st.rotation.x = -Math.PI / 2; st.userData.noOutline = true; }
      const tm = M(0x9aa0a8, 0.4), wm = M(0xf1eee4, 0.6); for (const m of [tm, wm]) m.userData.inkFg = true;
      for (const sx of [-1, 1]) { mesh(new THREE.BoxGeometry(0.006, 0.003, 0.016), tm, g, sx * 0.026, 0.0055, 0); for (const sz of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.0035, 10), wm, g, sx * 0.026, 0.0028, sz * 0.0085); w.rotation.x = Math.PI / 2; } }
      g.userData.mats = [grip, gm, edge]; g.visible = false; g.scale.setScalar(0.001); g.userData.k = 0; kfNoRay(g); TH.add(g); return g;
    };
    // ── 小东西：棒球、球棒、手机
    const kfPhone = (scr) => { const g = new THREE.Group(), cm = kfInk(M(0x2e323a, 0.5)), sm = M(0x1a2230, 0.3, { emissive: new THREE.Color(scr), emissiveIntensity: 0 }); sm.userData.inkFg = true; kfGlowable(cm);
      mesh(new THREE.BoxGeometry(0.012, 0.022, 0.0025), cm, g); mesh(new THREE.BoxGeometry(0.0104, 0.019, 0.0006), sm, g, 0, 0, 0.0014); const hb = mesh(new THREE.BoxGeometry(0.0104, 0.004, 0.0007), M(0xef6a32, 0.4, { emissive: new THREE.Color(0xef6a32), emissiveIntensity: 0 }), g, 0, 0.0075, 0.0016); hb.material.userData.inkFg = true;
      g.userData.scr = [sm, hb.material]; g.userData.cm = cm; g.visible = false; g.scale.setScalar(0.001); g.userData.k = 0; kfNoRay(g); TH.add(g); return g; };
    // ── 进出场、走路（滑板上就是滑行）
    const kfIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const kfOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const kfPut = (F, x, z, face, d = 0) => { F.root.position.set(x, F.baseY, z); F.mv = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) kfIn(F, d); };
    const kfFace = (F, x, z) => { F.yaw = typeof x === 'number' && z === undefined ? x : Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const kfWalk = (F, pts, dur, d = 0, face = null, o = {}) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => kfV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face: face == null ? null : typeof face === 'number' ? face : Math.atan2(face[0] - pts[pts.length - 1][0], face[1] - pts[pts.length - 1][1]), run: !!o.run, ease: !!o.ease }; };
    const kfGo = (F, x, z, dur, face, d = 0, o = {}) => { if (!F.root.visible || F.pop?.out) { kfPut(F, x, z, face, d); return; } kfWalk(F, [[x, z]], dur, d, face, o); };
    const kfAct = (F, k, o = {}) => { F.act = k ? { k, t: 0, ...o } : null; };
    const kfShow = (o, on) => { o.userData.want = on ? 1 : 0; if (on && !o.visible) { o.visible = true; o.userData.k = o.userData.k ?? 0; } };
    const kfShowTick = (o, ok, dt) => { const u = o.userData; u.k = u.k ?? 0; const to = u.want && ok ? 1 : 0; u.k = to > u.k ? Math.min(1, u.k + dt / 0.3) : Math.max(0, u.k - dt / 0.3); o.visible = u.k > 0.005; o.scale.setScalar(Math.max(0.001, (u.k < 1 ? ease(u.k) : 1) * (u.s0 ?? 1))); };
    // ── 亮：常亮（暖光）、脉冲、强调色；台边淡淡的人
    const kfPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const kfGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const kfTint = (mats, v) => { for (const m of mats) if (m && m.userData.tk != null) m.userData.tkTo = v; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', -0.04, 0.11, -0.05, 1.04, 0.22, 0.56, TH); frameBox('stageC', -0.04, 0.12, 0.03, 1.04, 0.24, 0.74, TH);          // 左边让出控制卡的位置
      const pc = (SX.pc = {});
      SX.bases = { skate: kfSkateGround(), routine: kfRoutineGround(), home: kfHomeGround(), field: kfInfield(kfFieldGround()) };
      for (const k in SX.bases) pc['g' + k] = piece(SX.bases[k], 0, 0, false);
      pc.ramp = piece(kfRamp(), 0, 0, false); pc.stairs = piece(kfStairs(), 0, 0, false); pc.sign = piece(kfSign(), 0, 0, false); pc.parkdeco = piece(kfParkDeco(), 0, 0, false);
      pc.routine = piece(kfRoutineSet(), 0, 0, false); pc.homeset = piece(kfHomeSet(), 0, 0, false);
      pc.fieldset = piece(kfFieldSet(), 0, 0, false); pc.bench = piece(kfBench(), 0, 0, false); pc.wb = piece(kfWhiteboard(), 0, 0, false);
      // 人：Xia Tian 和三个滑板的朋友（都戴头盔）
      SX.xia = kfPerson({ H: 0.165, top: 0xeef1f4, sleeve: 0xeef1f4, fore: 'skin', pants: 0xb7a98c, shoe: 0x3a3e46, helmet: 0x9aa3ad, hair: 0x18120f });
      SX.sk = [kfPerson({ H: 0.16, top: 0x5f8f8a, fore: 'skin', pants: 0x3e4250, helmet: 0x2f3a44 }), kfPerson({ H: 0.168, girl: true, tail: true, top: 0xd9a35a, fore: 'skin', pants: 0x4a4f5c, helmet: 0xf0eee8, hair: 0x2a1c14 }), kfPerson({ H: 0.162, top: 0x7a6aa0, fore: 'skin', pants: 0x2e3440, helmet: 0x55606e })];
      SX.boardX = kfBoard('#ef6a32', 'star', 3, 0xffe28a); SX.boardsF = [kfBoard('#3f9a9a', 'wave', 5), kfBoard('#e2c33a', 'check', 7), kfBoard('#7c5bb0', 'bolt', 9)];
      SX.xia.board = SX.boardX; SX.sk.forEach((F, i) => { F.board = SX.boardsF[i]; });
      for (const F of [SX.xia, ...SX.sk]) { F.board.userData.rider = F; F.board.userData.mode = 'ride'; }
      // Jenny（马尾、深灰 T 恤、绿灰紧身裤）和两个朋友
      SX.jenny = kfPerson({ H: 0.168, girl: true, tail: true, top: 0x3f4550, fore: 'skin', pants: 0x8d9a8a, shoe: 0xf0eee8, hair: 0x5a3a24 });
      SX.jRun = kfPerson({ H: 0.168, girl: true, tail: true, top: 0x3f4550, fore: 'skin', pants: 0x8d9a8a, shoe: 0xf0eee8, hair: 0x5a3a24 }); SX.jSwim = kfPerson({ H: 0.168, girl: true, tail: true, top: 0x3f4550, fore: 'skin', pants: 0x8d9a8a, shoe: 0xf0eee8, hair: 0x5a3a24, swimCap: 0xef6a32 }); SX.jSwim.tail.visible = false;
      SX.jf = [kfPerson({ H: 0.165, girl: true, bob: true, top: 0xd98a7a, fore: 'skin', pants: 0x4a5a7a }), kfPerson({ H: 0.17, top: 0x7fa0c8, fore: 'skin', pants: 0x3e3e46, shoe: 0x2a2a2e })];
      SX.phones = SX.jf.map(() => kfPhone(0x26324a));
      // Steve 的球队（藏青球衣、白裤子、藏青袜子、同一个队徽），两个别的队（绿、酒红）
      const navy = 0x27355a, badge = 0xef6a32;
      const tm = (o) => kfPerson({ top: navy, fore: navy, pants: 0xeceae4, shin: navy, shoe: 0x22262e, cap: navy, badge, glove: 0x8a5a34, num: true, ...o });
      SX.steve = tm({ H: 0.17, batHelm: 0x1b2744 }); SX.team = [tm({ H: 0.166 }), tm({ H: 0.172, hair: 0x2a1c14 }), tm({ H: 0.164 }), tm({ H: 0.168, hair: 0x2a1c14 })];
      const ot = (c, b, o) => kfPerson({ top: c, fore: c, pants: 0xdcdad2, shin: c, shoe: 0x22262e, cap: c, badge: b, glove: 0x8a5a34, ...o });
      SX.green = [ot(0x3d7a52, 0xf2f0ea, { H: 0.168 }), ot(0x3d7a52, 0xf2f0ea, { H: 0.164, hair: 0x2a1c14 })];
      SX.maroon = [ot(0x8a3440, 0xe8d8a0, { H: 0.17 }), ot(0x8a3440, 0xe8d8a0, { H: 0.165 })];
      SX.ours = [SX.steve, ...SX.team];
      { const bm = kfGlowable(kfInk(M(0xc9a26a, 0.6))); SX.batM = bm; const b = (SX.bat = new THREE.Group()); const m = mesh(lathe([[0.0016, 0], [0.002, 0.006], [0.0016, 0.012], [0.0018, 0.03], [0.0032, 0.05], [0.0042, 0.065], [0.0042, 0.072], [0.001, 0.074]], 10), bm, b); m.userData.noFrame = true; b.visible = false; kfNoRay(b); TH.add(b); }
      { const bm = kfInk(M(0xf6f4ee, 0.6)); const b = (SX.ball = mesh(new THREE.SphereGeometry(0.0045, 12, 8), bm, TH)); b.visible = false; b.userData.noFrame = true; }
      // 颜色槽：bal = 写这一段的人（Xia Tian、Jenny、Steve）；chopin = 这一段的主角东西（他的滑板、app、他们一队）；folk = 别的人（朋友们、别的队）
      ACT.bal.mats.push(...[SX.xia, SX.jenny, SX.jRun, SX.jSwim, SX.steve].flatMap((P) => P.mats.filter((m) => m !== P.faceM)));
      ACT.folk.mats.push(...[...SX.sk, ...SX.jf, ...SX.green, ...SX.maroon].flatMap((P) => P.mats.filter((m) => m !== P.faceM)));
      ACT.chopin.mats.push(...SX.boardX.userData.mats, SX.tabCase, SX.appHeadM, ...SX.team.flatMap((P) => P.uni));
      // 点画面：人和几样主要道具用真实表面判前后（挡在前面的先点到）
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); for (const o of [SX.boardX, ...SX.boardsF, SX.sign, SX.tab, SX.wb, SX.score, SX.bat, ...SX.phones]) ray(o); for (const k of ['ramp', 'stairs', 'bench']) ray(SX.pc[k].g);
      SX.fadeMats = [SX.xia, ...SX.sk, SX.jenny, ...SX.jf, SX.jRun, SX.jSwim].flatMap((P) => P.mats.filter((m) => m !== P.faceM)).concat(...[SX.boardX, ...SX.boardsF].map((b) => b.userData.mats)); for (const m of SX.fadeMats) { m.userData.f0 = m.color.clone(); }
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const KFTO = { signTo: 0, wbTo: 0, appTo: 0, rowsTo: 0, daysTo: 0, progTo: 0, phonesTo: 0, schoolTo: 0, fadeTo: 0, rowHot: -1, fadeOthers: 0 };
    const KFK0 = { signN: 0, wbN: 0, app: 0, rowsN: 0, daysN: 0, prog: 0, phonesK: 0, school: 0, fade: 0 };
    const kfReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, seqs: [], fly: null, ballHold: null, batOn: 0, appFig: SX.appFig, figMode: null, score: SX.score, scoreKey: 'off', syncJack: false }, KFTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const m of SX.tintM) { m.userData.tkTo = 0; if (hard) { m.userData.tk = 0; m.color.copy(m.userData.c0); if (m.userData.base) m.userData.base.copy(m.userData.c0); } }
      if (hard) { Object.assign(SX, KFK0); for (const m of SX.fadeMats) { m.color.copy(m.userData.f0); if (m.userData.base) m.userData.base.copy(m.userData.f0); } }
      for (const b of [SX.boardX, ...SX.boardsF]) { b.userData.mode = 'ride'; b.userData.want = 0; b.userData.hk = 0; b.userData.free = null; if (hard || !b.visible) { b.visible = false; b.userData.k = 0; } }
      for (const o of SX.phones) { o.userData.want = 0; if (hard || !o.visible) { o.visible = false; o.userData.k = 0; } }
      for (const F of SX.all) { F.act = null; F.jump = null; F.sk = 0; F.loop = null; F.seatY = 0; F.matAt = null; F.fadeTo = 0; if (hard) { F.skK = 0; F.root.rotation.x = 0; F.fk = 0; } F.myYaw = null; }
      SX.ball.visible = false; SX.bat.visible = false; kfScore('off');
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; }
      SX.pops.clear(); kfReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着文章走
    const KEEP = { p1: [], p2: [], p3: [] };
    const KFSINK = { ramp: 0.05, stairs: 0, sign: 0.1, parkdeco: 0.15, routine: 0.05, homeset: 0.05, fieldset: 0.05, bench: 0, wb: 0 };          // 换地方：东西先退，地面最后（新地面铺满了才收）
    const KFPLACE = { skate: ['gskate', 'ramp', 'stairs', 'sign', 'parkdeco'], routine: ['groutine', 'routine'], home: ['ghome', 'homeset'], field: ['gfield', 'fieldset', 'bench'] };
    const kfPlace = (key, d = 0) => {          // 换到一个地方：用不着的依次退场，新地面从中间铺开（盖住旧的），景再一样样长出来
      const pc = SX.pc, want = new Set(KFPLACE[key].map((k) => pc[k])), name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { const k = name.get(P); if (k && !want.has(P) && P.to > 0) sink(P, KFSINK[k] ?? 0); });
      const fresh = SX.place && SX.place !== key; KFPLACE[key].forEach((k, i) => { const P = pc[k]; if (P.to < 1) rise(P, d + (fresh ? 0.15 : 0) + (i === 0 ? 0 : 0.35 + i * 0.08)); });
      SX.place = key;
    };
    const sceneTo = (key) => {          // 换段：世界不清空，用不着的依次退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, KFSINK[name.get(P)] ?? 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.on = key;
      { let n = 0; for (const F of SX.all) { if (F.root.visible) kfOut(F, Math.min(0.5, 0.05 * n++)); else kfOut(F); } }
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const kfFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = kfFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const kfStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const kfTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy, 0);
    const kfAt = (x, y, z) => () => kfV(x, y, z);
    const kfSeq = (items) => { SX.seqs.push({ t: 0, items: items.map((x) => ({ ...x })) }); };          // 一串跟着时间走的小动作（快进、拨时间时也一样走）
    const kfScore = (k) => { SX.scoreKey = k; const t = SX.scoreTex?.[k]; if (t && SX.scoreM) { SX.scoreM.map = t; SX.scoreM.emissiveMap = t; SX.scoreM.needsUpdate = true; } };
    // ── 声音：轮子落地的一声、球棒击球、入水、几下掌声
    const kfSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const noise = (len, f, q, a, type = 'bandpass') => { const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = a; s.connect(fl).connect(g).connect(SND.out); s.start(t0); };
      if (kind === 'clack') noise(0.09, 1800, 1.2, 0.18);
      else if (kind === 'crack') { noise(0.06, 2600, 0.8, 0.3); noise(0.12, 900, 1.5, 0.12); }
      else if (kind === 'splash') noise(0.5, 1200, 0.5, 0.12, 'lowpass');
      else if (kind === 'clap') for (let i = 0; i < 6; i++) { const n = Math.floor(c.sampleRate * 0.05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let j = 0; j < n; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / n, 3); const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = 1400 + Math.random() * 600; g.gain.value = 0.08; s.connect(fl).connect(g).connect(SND.out); s.start(t0 + i * 0.13 + Math.random() * 0.03); }
    };
    // ── 位置（TH 坐标：x 向右，z 朝镜头）
    const KFP1 = { x0: [-0.34, 0.1], x1: [-0.1, 0.1], f: [[0.07, 0.14], [0.27, 0.05], [0.42, 0.13]], plat: [0.075, -0.175] };
    const KFFACE = 0;          // 朝镜头
    const kfOn = (F, on = 1) => { F.sk = on; const b = F.board; if (!b) return; if (on) { b.userData.mode = 'ride'; b.userData.free = null; } kfShow(b, 1); };          // 站上滑板
    const kfDown = (F) => { const b = F.board; F.sk = 0; if (!b) return; const p = F.root.position, y = F.root.rotation.y; b.userData.mode = 'ground'; b.userData.gp = kfV(p.x + Math.cos(y) * 0.045, 0, p.z - Math.sin(y) * 0.045 + 0.012); b.userData.gy = y; };          // 下来，滑板放在脚边
    const kfHand = (F) => { const b = F.board; F.sk = 0; if (!b) return; b.userData.mode = 'hand'; kfShow(b, 1); };          // 把滑板踢起来拿在手里，板底朝外
    const kfJump = (F, o = {}) => { F.jump = { t: 0, dur: o.dur ?? 0.72, h: o.h ?? 0.03, flip: o.flip ?? 0, fail: !!o.fail, y0: null, y1: o.y1 ?? null, land: false }; };
    const kfSwim = (F) => { F.act = { k: 'swim', t: 0 }; F.swimCap.visible = F.goggles.visible = true; };
    const kfBall = (a, b, dur, h = 0.04, then = null) => { SX.fly = { a: a.clone(), b: b.clone(), t: 0, dur, h, then }; SX.ballHold = null; SX.ball.visible = true; };
    const kfHandAt = (F, i = 1) => toTH(F.hand[i], 0, -0.02 * F.H, 0.006 * F.H);
    const kfChest = (F) => toTH(F.spine, 0, 0.24 * F.H, 0.06 * F.H);
    const kfPitch = (P, B, target, o = {}) => {          // 投手投球、Steve 挥棒、球飞到 target（接球的人举手套）
      kfAct(P, 'pitch'); SX.ballHold = P; SX.ball.visible = true; B.act = { k: 'bat', t: 0, sw: null };
      kfSeq([{ at: 0.5, fn: () => { kfBall(kfHandAt(P), kfV(KFH[0] - 0.01, KFY + 0.07, KFH[1] - 0.005), 0.32, 0.015); } },
        { at: 0.68, fn: () => { B.act = { k: 'bat', t: 0, sw: 0 }; } },
        { at: 0.82, fn: () => { kfSnd('crack'); const C = o.catcher; kfBall(SX.ball.position, target, o.dur ?? 1.0, o.h ?? 0.12, C ? () => { SX.ballHold = C; } : () => { SX.ball.visible = false; }); if (C) { kfAct(C, 'catch', { hi: o.hi ?? 0.5 }); } } },
        { at: 0.82 + (o.dur ?? 1.0) + 0.6, fn: () => { if (o.catcher) kfAct(o.catcher, null); } }]);
    };
    const KFPOS = { pit: KFMD, first: [0.245, -0.15], ss: [-0.03, -0.02], second: [0.0, -0.17], of: [-0.14, -0.3] };
    const kfTeamPos = () => { const [P0, P1, P2, P3] = SX.team; return [[SX.steve, KFBAT], [P0, KFPOS.pit], [P1, KFPOS.first], [P2, KFPOS.ss], [P3, KFPOS.of]]; };
    const kfYawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    const PX = {
      p1: {
        anchors: { bal: () => kfTop(SX.xia, 0.02), chopin: () => kfTop(SX.xia, 0.05), folk: () => kfTop(SX.sk[1], 0.03) },
        beats: [
          { at: 0, run: () => { kfStart(); kfReset(); mood('day'); kfPlace('skate'); const P = SX.xia; P.baseY = KFY; kfPut(P, ...KFP1.x0, KFFACE, 0.2); kfOn(P); setFace(P, 'smile'); kfWalk(P, [KFP1.x1], 1.7, 0.45, null, { ease: true }); look('bal', () => kfTop(P, -0.06), { ang: 0.35, I: 0.9 }); } },          // I like skateboarding：滑板场铺开，他踩着滑板从左边滑进来
          { at: 5, run: () => { SX.sk.forEach((F, i) => { kfPut(F, 0.6, KFP1.f[i][1] - 0.02, KFFACE, i * 0.15); kfOn(F); setFace(F, 'smile'); kfWalk(F, [KFP1.f[i]], 1.1, 0.25 + i * 0.15, null, { ease: true }); }); look('folk', () => kfV(0.27, 0.1, 0.08), { ang: 0.5, I: 0.8 }); } },          // My friends：三个朋友踩着各自的滑板滑进来
          { at: 9, run: () => { const P = SX.xia; kfWalk(P, [[-0.12, -0.05], [-0.02, 0.03], KFP1.x1], 2.2, 0, null, { ease: true }); kfWalk(SX.sk[0], [[0.17, 0.05], [0.0, 0.08], KFP1.f[0]], 2.0, 0.1, null, { ease: true }); kfWalk(SX.sk[2], [[0.5, 0.03], [0.36, 0.08], KFP1.f[2]], 2.0, 0.2, null, { ease: true }); } },          // practise：都在场子里滑起来
          { at: 13, run: () => { kfPulse([SX.rampM, SX.stairM], 0, 1, 1.4); look('chopin', () => kfV(-0.1, 0.08, -0.2), { ang: 0.7, I: 0.6 }); } },          // a special park：U 形池和台阶
          { at: 14, run: () => { SX.signTo = 2; look('chopin', () => kfV(-0.3, 0.12, 0.03), { ang: 0.35, I: 0.9 }); } },          // twice a week：日程牌上周三、周六两格亮起来
          { at: 17, run: () => { const P = SX.xia; P.mv = null; kfFace(P, KFFACE); kfHand(P); kfAct(P, 'show'); setFace(P, 'proud'); kfGlow(SX.boardX.userData.mats, 0.55); kfPulse(SX.boardX.userData.mats, 0.3, 1, 1.2); look('chopin', () => kfTop(P, -0.07), { ang: 0.35, I: 0.9 }); } },          // My skateboard is really cool：他把滑板踢起来拿在手里，板底的图案朝外
          { at: 24, run: () => { kfGlow(SX.boardX.userData.mats, 0.15); SX.sk.forEach((F, i) => { kfSeq([{ at: i * 0.22, fn: () => { F.mv = null; kfFace(F, KFFACE); kfHand(F); kfAct(F, 'show'); setFace(F, 'joy'); kfGlow(F.board.userData.mats, 0.5); kfPulse(F.board.userData.mats, 0.15, 1, 1.1); } }]); }); look('folk', () => kfV(0.26, 0.12, 0.1), { ang: 0.6, I: 0.8 }); } },          // and so are theirs：朋友们各自的滑板一块块亮起来，每块都不一样
          { at: 26, run: () => { const T = SX.sk[1]; for (const F of [SX.xia, SX.sk[0], SX.sk[2]]) { kfAct(F, null); kfDown(F); } kfAct(T, 'carry'); kfWalk(T, [[0.32, -0.04], [0.33, -0.17], KFP1.plat], 1.2, 0.05, 1.5708); kfGlow([...SX.boardX.userData.mats, ...SX.boardsF.flatMap((b) => b.userData.mats)], 0); } },          // We：滑板放下；她抱着滑板走上台阶
          { at: 27, run: () => { for (const F of [SX.xia, SX.sk[0], SX.sk[2]]) { poseSet(F, { clap: 1 }); setFace(F, 'joy'); F.myYaw = () => kfYawTo(F.root.position.x, F.root.position.z, SX.sk[1].root.position.x, SX.sk[1].root.position.z); } kfSnd('clap'); look('folk', () => kfTop(SX.sk[1], -0.06), { ang: 0.4, I: 0.85 }); } },          // encourage one another：大家拍手给她鼓劲
          { at: 30, run: () => { const T = SX.sk[1]; kfAct(T, null); kfFace(T, KFFACE); kfOn(T); setFace(T, 'focus'); kfWalk(T, [[0.162, -0.175], [0.4, -0.16], [0.47, -0.12]], 1.45, 0.05); kfSeq([{ at: 0.42, fn: () => kfJump(T, { dur: 0.6, h: 0.035, y1: KFY }) }, { at: 1.02, fn: () => { kfSnd('clack'); setFace(T, 'joy'); } }]); } },          // to do tricks：她从台阶上一跃而下
          { at: 33, run: () => { const P = SX.xia; for (const F of [P, SX.sk[0], SX.sk[2]]) { poseSet(F, {}); F.myYaw = null; } kfOn(P); setFace(P, 'focus'); kfFace(P, KFFACE); kfWalk(P, [[0.17, 0.1]], 1.0, 0.05); for (const F of SX.sk) { F.myYaw = () => kfYawTo(F.root.position.x, F.root.position.z, SX.xia.root.position.x, SX.xia.root.position.z); setFace(F, 'listen'); }
              kfSeq([{ at: 0.48, fn: () => kfJump(P, { dur: 0.6, h: 0.03, flip: 1, fail: true }) }]); look('bal', () => kfTop(P, -0.07), { ang: 0.4, I: 0.9 }); } },          // Some tricks are difficult：他试一个踢翻板，板翻出去了，人没站上去
          { at: 38, run: () => { const P = SX.xia, b = P.board.userData; kfSeq([{ at: 0.15, fn: () => { kfAct(P, null); setFace(P, 'focus'); const g = b.free ? kfV(b.free.x, 0, b.free.z) : P.root.position.clone(); kfWalk(P, [[g.x - 0.012, g.z]], 0.3, 0); } }, { at: 0.5, fn: () => { kfOn(P); kfWalk(P, [[0.1, 0.03]], 1.1, 0.02); } },
              { at: 0.85, fn: () => kfJump(P, { dur: 0.6, h: 0.032, flip: 1 }) }, { at: 1.45, fn: () => { kfSnd('clack'); } }, { at: 1.55, fn: () => { poseSet(P, { cheer: 1 }); setFace(P, 'joy'); for (const F of SX.sk) { poseSet(F, { cheer: 1 }); setFace(F, 'joy'); } kfPulse(SX.xia.mats, 0, 0.8, 1.2); kfSnd('clap'); } }]); } },          // once you succeed, you feel great!：走过去把板翻正，再来一次，这回稳稳落在板上，高兴地举起双手
          { at: 44, run: () => { const P = SX.xia; poseSet(P, {}); setFace(P, 'smile'); kfWalk(P, [[0.06, 0.12]], 1.2, 0.05, null, { ease: true }); for (const F of SX.sk) { poseSet(F, {}); F.myYaw = null; setFace(F, 'smile'); } kfOn(SX.sk[0]); kfOn(SX.sk[2]); kfWalk(SX.sk[0], [[0.22, 0.02], [0.36, 0.05]], 2.4, 0.2); kfWalk(SX.sk[2], [[0.5, 0.03], [0.54, -0.1]], 2.4, 0.3); } },          // I like skateboarding：大家又滑起来
          { at: 47, run: () => { const P = SX.xia; kfWalk(P, [[0.24, 0.12]], 1.0, 0); kfJump(P, { dur: 0.6, h: 0.03 }); kfPulse([...SX.xia.mats, ...SX.boardX.userData.mats], 0, 1, 1.3); } },          // because：他一跳（理由和滑板同时亮）
          { at: 49, run: () => { const P = SX.xia; kfSeq([{ at: 0.25, fn: () => { kfSnd('clack'); } }, { at: 0.7, fn: () => { kfDown(P); kfFace(P, KFFACE); poseSet(P, { up: 0.35 }); setFace(P, 'proud'); kfGlow(SX.xia.mats, 0.35); } }]); look('bal', () => kfTop(SX.xia, -0.07), { ang: 0.35, I: 0.9 }); } },          // keeps me fit：落地站稳，挺直身子，精神很好
        ],
        tableau: Array(6).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => kfTop(SX.jenny.root.visible ? SX.jenny : SX.jRun, 0.02), chopin: () => toTH(SX.tab, 0, 0.1, 0), folk: () => kfTop(SX.jf[0], 0.03) },
        beats: [
          { at: 0, run: () => { kfStart(); kfReset(); mood('gold', 0.9); kfPlace('routine'); const P = SX.jRun; kfPut(P, KFOV.cx + 0.02, KFOV.cz + KFOV.rz, 0.6, 0.35); poseSet(P, { reach: 1, up: 0.3 }); setFace(P, 'smile'); look('bal', () => kfTop(P, -0.06), { ang: 0.35, I: 0.9 }); } },          // This year：清晨，她的一周摆在台上：公园的小跑道、泳池、她家的一角；她在起跑线边上伸展
          { at: 3, run: () => { const P = SX.jRun; poseSet(P, {}); kfFace(P, 1.4); setFace(P, 'focus'); } },          // my goal：她看向跑道
          { at: 8, run: () => { const P = SX.jRun; poseSet(P, { up: 0.25 }); setFace(P, 'proud'); } },          // to be really fit
          { at: 10, run: () => { const P = SX.jRun; poseSet(P, { run: 1 }); setFace(P, 'smile'); P.loop = { kind: 'oval', a: Math.PI / 2 }; } },          // jog：沿着跑道慢跑
          { at: 11, run: () => { const P = SX.jSwim; P.loop = { kind: 'lap', hx: KFPL.x0 + 0.06, dir: 1 }; kfPut(P, KFPL.x0, KFPL.lane, 1.5708, 0); kfSwim(P); kfSnd('splash'); SX.jRun.fadeTo = 1; SX.jRun.fadeAt = 0.9; look('bal', () => kfV(-0.01, 0.06, KFPL.lane), { ang: 0.4, I: 0.85 }); } },          // swim：泳池里的她游起来（跑道上的她淡下去，还在跑）
          { at: 13, run: () => { const P = SX.jenny; P.matAt = { x: KFRM.x - 0.04, z: KFRM.z }; kfPut(P, P.matAt.x + 0.5 * P.H, KFRM.z, 1.5708, 0); kfAct(P, 'situp'); setFace(P, 'focus'); SX.jSwim.fadeTo = 1; SX.jSwim.fadeAt = 0.9; look('bal', () => kfV(KFRM.x, 0.06, KFRM.z), { ang: 0.4, I: 0.85 }); } },          // do sit-ups：她家垫子上的她做仰卧起坐
          { at: 15, run: () => { const P = SX.jenny; kfPlace('home', 0.2); mood('day', 0.8); kfOut(SX.jRun, 0.1); kfOut(SX.jSwim, 0.2); kfAct(P, 'getup', { c0: P.act?.c0 }); kfSeq([{ at: 0.8, fn: () => { P.matAt = null; kfWalk(P, [[KFMAT.x + 0.02, KFMAT.z]], 1.0, 0, kfYawTo(KFMAT.x + 0.02, KFMAT.z, KFTAB.x, KFTAB.z)); setFace(P, 'smile'); } }]); look('bal', () => kfTop(P, -0.07), { ang: 0.5, I: 0.8 }); } },          // But my favourite way：她家铺满整个台子，她起身走到垫子中间
          { at: 24, run: () => { const P = SX.jenny; P.pointT = toTH(SX.scr, 0, 0, 0); poseSet(P, { point: 1, lean: 0.2 }); SX.appTo = 1; look('chopin', () => toTH(SX.tab, 0, 0.04, 0), { ang: 0.35, I: 0.9 }); } },          // use an exercise app：她点开平板上的健身 app
          { at: 27, run: () => { kfGlow([SX.tabCase, SX.appHeadM], 0.5); kfPulse([SX.tabCase, SX.appHeadM], 0, 1, 1.2); } },          // app
          { at: 29, run: () => { const P = SX.jenny; poseSet(P, {}); kfAct(P, 'squat'); SX.figMode = 'squat'; setFace(P, 'focus'); kfGlow([SX.tabCase, SX.appHeadM], 0.15); look('bal', () => kfTop(P, -0.07), { ang: 0.4, I: 0.85 }); } },          // to work out：跟着 app 里的小人一起深蹲
          { at: 31, run: () => { SX.rowsTo = 3; SX.rowHot = 0; look('chopin', () => toTH(SX.tab, 0, 0.04, 0), { ang: 0.35, I: 0.9 }); } },          // The app gives me exercises：屏幕上一条条练习亮出来
          { at: 35, run: () => { const P = SX.jenny; kfAct(P, 'jack'); SX.figMode = 'jack'; SX.rowHot = 1; setFace(P, 'smile'); } },          // exercises：换下一个动作：开合跳
          { at: 38, run: () => { SX.daysTo = 7; } },          // every day：七天的打卡一格格亮起来
          { at: 40, run: () => { const P = SX.jenny; kfAct(P, null); SX.figMode = null; SX.rowHot = -1; SX.progTo = 1; poseSet(P, { lean: 0.25 }); setFace(P, 'joy'); kfGlow([SX.appBarM], 0.6); } },          // It can show my progress：进度条往前走；她凑过去看，很高兴
          { at: 45, run: () => { const P = SX.jenny; poseSet(P, {}); kfGlow([SX.appBarM], 0.2); const [a, b] = SX.jf; kfPut(a, -0.46, -0.04, 1.2, 0); kfPut(b, 0.52, -0.2, -1.4, 0.15); for (const F of SX.jf) { setFace(F, 'smile'); poseSet(F, { hold: 0.8 }); } kfWalk(a, [[-0.24, 0.0]], 1.0, 0.15, 0.6); kfWalk(b, [[0.1, -0.04]], 1.0, 0.3, -0.25); SX.phones.forEach((o) => kfShow(o, 1)); look('folk', () => kfV(-0.06, 0.1, 0.0), { ang: 0.7, I: 0.7 }); } },          // My friends：两个朋友拿着手机进来
          { at: 47, run: () => { SX.phonesTo = 1; kfPulse(SX.phones.flatMap((o) => [o.userData.cm, ...o.userData.scr]), 0, 1, 1.2); kfPulse([SX.tabCase, SX.appHeadM], 0, 0.8, 1.2); } },          // use the app too：她们手机上是同一个 app
          { at: 51, run: () => { SX.syncJack = true; for (const F of [SX.jenny, ...SX.jf]) { poseSet(F, {}); kfAct(F, 'jack'); setFace(F, 'joy'); F.myYaw = () => 0.35; } SX.phones.forEach((o) => kfShow(o, 0)); look('bal', () => kfV(-0.05, 0.1, -0.03), { ang: 0.8, I: 0.6 }); } },          // We have fun when we keep fit together!：三个人跟着 app 一起开合跳，笑着
          { at: 53, run: () => { for (const F of [SX.jenny, ...SX.jf]) kfPulse(F.mats, 0, 0.6, 1.0); } },
        ],
        tableau: Array(7).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => kfTop(SX.steve, 0.03), chopin: () => kfV(0.05, 0.27, 0.0), folk: () => kfV(0.46, 0.26, -0.1) },
        beats: [
          { at: 0, run: () => { kfStart(); kfReset(); mood('gold', 0.9); kfPlace('field'); kfScore('off'); kfTeamPos().forEach(([F, p], i) => { kfPut(F, p[0], p[1], [KFH[0], KFH[1]], 0.75 + i * 0.08); setFace(F, 'smile'); }); const S0 = SX.steve; kfPut(S0, ...KFBAT, kfYawTo(...KFBAT, KFBAT[0] - KFB[0], KFBAT[1] - KFB[1]), 0.6); S0.act = { k: 'bat', t: 0, sw: null }; SX.batOn = 1; SX.ballHold = SX.team[0]; look('bal', () => kfTop(S0, -0.06), { ang: 0.4, I: 0.9 }); } },          // I’m in my school’s baseball club：傍晚的学校棒球场，一队人一样的队服
          { at: 5, run: () => { kfPulse(SX.ours.flatMap((F) => F.uni), 0, 0.9, 1.3); } },          // club：一个俱乐部的人
          { at: 8, run: () => { kfPitch(SX.team[0], SX.steve, kfV(KFPOS.of[0] + 0.01, KFY + 0.14, KFPOS.of[1] + 0.02), { catcher: SX.team[3], dur: 1.0, h: 0.14, hi: 1 }); } },          // play baseball：投手投球，他一棒打出去，外野接住
          { at: 12, run: () => { const S0 = SX.steve; S0.act = { k: 'rest', t: 0 }; setFace(S0, 'proud'); kfFace(S0, 0.0); kfSeq([{ at: 0.5, fn: () => { kfAct(SX.team[3], 'throw'); kfBall(kfHandAt(SX.team[3]), kfHandAt(SX.team[0], 1), 0.8, 0.08, () => { SX.ballHold = SX.team[0]; }); } }]); look('bal', () => kfTop(S0, -0.06), { ang: 0.35, I: 0.9 }); } },          // It’s my favourite sport：他把球棒扛在肩上，朝我们笑
          { at: 16, run: () => { kfScore('on'); kfGlow([SX.scoreM], 0.5); SX.green.forEach((F, i) => { kfPut(F, 0.64, 0.08 - i * 0.07, -1.5708, i * 0.12); setFace(F, 'smile'); kfWalk(F, [[0.45 + i * 0.06, 0.07 - i * 0.07]], 1.0, 0.2 + i * 0.12, -1.0); }); look('folk', () => kfV(0.45, 0.12, 0.02), { ang: 0.5, I: 0.8 }); } },          // We play many matches：记分牌亮起来，别的队来比赛
          { at: 20, run: () => { SX.maroon.forEach((F, i) => { kfPut(F, 0.64, -0.1 - i * 0.07, -1.5708, i * 0.12); setFace(F, 'smile'); kfWalk(F, [[0.47 + i * 0.06, -0.11 - i * 0.06]], 0.9, 0.05 + i * 0.1, -1.0); }); kfSeq([{ at: 0.45, fn: () => { const os = [...SX.green, ...SX.maroon]; kfGlow(os.flatMap((F) => [...F.uni, ...F.badgeM]), 0.25); kfPulse(os.flatMap((F) => F.uni), 0, 0.5, 1.3); } }]); look('folk', () => kfV(0.49, 0.1, -0.04), { ang: 0.5, I: 0.85 }); } },          // The other teams：另外两个队（绿、酒红）亮起来
          { at: 23, run: () => { const G0 = SX.green[0]; kfAct(G0, 'catch', { hi: 1, jump: 1 }); kfBall(kfV(0.36, KFY + 0.22, 0.12), kfHandAt(G0, 0), 0.5, 0.03, () => { SX.ball.visible = false; }); for (const F of [SX.green[1], ...SX.maroon]) { poseSet(F, { clap: 1 }); setFace(F, 'joy'); } } },          // are great：绿队的人跳起来接住一个高球，大家拍手
          { at: 25, run: () => { const os = [...SX.green, ...SX.maroon]; kfGlow(os.flatMap((F) => [...F.uni, ...F.badgeM]), 0); for (const F of os) { if (F !== SX.green[0]) poseSet(F, {}); setFace(F, 'neutral'); } SX.batOn = 0; SX.ourRow = true; const ord = [...SX.ours].sort((a, b) => a.root.position.x - b.root.position.x); SX.ours.forEach((F) => { const i = ord.indexOf(F); F.act = null; kfGo(F, -0.12 + i * 0.065, 0.06 - Math.abs(i - 2) * 0.012, 0.85, 0.0, i * 0.04, { run: true }); setFace(F, 'smile'); }); look('chopin', () => kfV(0.01, 0.1, 0.06), { ang: 0.6, I: 0.75 }); } },          // but：他们一队按各自站的左右顺序跑到一排（不互相穿过）
          { at: 28, run: () => { kfGlow(SX.ours.flatMap((F) => F.badgeM), 1); kfGlow(SX.ours.flatMap((F) => F.uni), 0.12); kfPulse(SX.ours.flatMap((F) => F.badgeM), 0, 1, 1.4); kfPulse(SX.ours.flatMap((F) => F.uni), 0, 0.3, 1.4); for (const F of SX.ours) kfAct(F, 'hop'); kfTint(SX.ours.flatMap((F) => F.badgeM), 1); SX.fadeOthers = 1; for (const F of SX.ours) setFace(F, 'proud'); } },          // ours is the best!：同一种队服、同一个队徽的一队一起亮起来
          { at: 32, run: () => { kfGlow(SX.ours.flatMap((F) => [...F.uni, ...F.badgeM]), 0); for (const F of SX.ours) kfAct(F, null); kfTint(SX.ours.flatMap((F) => F.badgeM), 0); SX.fadeOthers = 0; [...SX.green, ...SX.maroon].forEach((F, i) => { kfAct(F, null); poseSet(F, {}); kfWalk(F, [[0.66, F.root.position.z]], 1.0, 0.05 * i, 1.5708); kfOut(F, 0.9 + 0.05 * i); }); kfScore('off'); kfGlow([SX.scoreM], 0); rise(SX.pc.wb, 1.0); look('chopin', () => toTH(SX.wb, 0, 0.09, 0), { ang: 0.4, I: 0.9 }); } },          // We usually practise：别的队走了，场外长出训练白板：别的队走了
          { at: 35, run: () => { SX.wbTo = 3; } },          // three times a week：训练白板上周一、周三、周五三格亮起来
          { at: 39, run: () => { SX.schoolTo = 1; mood('dusk', 0.7); kfPulse([SX.schoolWinM], 0, 1, 1.2); } },          // after school：天暗下来，教学楼的窗亮了
          { at: 41, run: () => { const route = [KF1, KF2, KF3, KFH]; kfTeamPos().forEach(([F, p], i) => { F.act = null; kfWalk(F, [...route.slice(i % 4), ...route.slice(0, i % 4), p], 1.9, i * 0.08, null, { run: true }); setFace(F, 'focus'); }); look('chopin', () => kfV(0.1, 0.08, -0.02), { ang: 0.8, I: 0.6 }); } },          // We also exercise a lot：全队绕着垒跑圈
          { at: 48, run: () => { kfTeamPos().forEach(([F, p]) => { kfSeq([{ at: 0.25, fn: () => { kfFace(F, kfYawTo(p[0], p[1], KFH[0], KFH[1])); poseSet(F, { up: 0.3 }); setFace(F, 'proud'); } }]); }); kfPulse(SX.ours.flatMap((F) => F.uni), 0.3, 0.35, 1.3); } },          // keeps us fit：跑完站好，个个精神
          { at: 52, run: () => { for (const F of SX.ours) poseSet(F, {}); const S0 = SX.steve; kfFace(S0, kfYawTo(...KFBAT, KFBAT[0] - KFB[0], KFBAT[1] - KFB[1])); SX.batOn = 1; SX.ballHold = SX.team[0]; kfPitch(SX.team[0], S0, kfV(-0.5, KFY + 0.05, -0.36), { dur: 1.1, h: 0.2 }); kfSeq([{ at: 1.0, fn: () => { setFace(S0, 'joy'); for (const F of SX.team) setFace(F, 'joy'); } }]); look('bal', () => kfTop(S0, -0.05), { ang: 0.5, I: 0.85 }); } },          // helps us play better：这一棒打得又高又远
          { at: 56, run: () => { SX.batOn = 0; const c = [KFMD[0] + 0.02, KFMD[1] + 0.02]; SX.ours.forEach((F, i) => { F.act = null; const a = i / 5 * Math.PI * 2 + 0.6, x = c[0] + Math.sin(a) * 0.05, z = c[1] + Math.cos(a) * 0.05; kfGo(F, x, z, 0.8, kfYawTo(x, z, c[0], c[1]), i * 0.04, { run: true }); }); kfSeq([{ at: 0.95, fn: () => { for (const F of SX.ours) { kfAct(F, 'huddle'); setFace(F, 'smile'); } kfGlow(SX.ours.flatMap((F) => F.badgeM), 0.9); kfPulse(SX.ours.flatMap((F) => F.uni), 0, 0.3, 1.2); } }]); look('chopin', () => kfV(c[0], 0.1, c[1]), { ang: 0.35, I: 0.9 }); } },          // Baseball also builds team spirit：围成一圈，手搭在一起
          { at: 61, run: () => { kfGlow(SX.ours.flatMap((F) => F.badgeM), 0); SX.ours.forEach((F, i) => { kfAct(F, null); poseSet(F, i % 2 ? { raise: 1 } : { cheer: 0.6 }); setFace(F, 'joy'); }); } },          // All of us are good friends：散开，击掌、笑
          { at: 67, run: () => { kfPulse([SX.fieldM], 0, 1, 1.2); } },          // both on … the field：在场上
          { at: 70, run: () => { SX.ours.forEach((F, i) => { poseSet(F, {}); kfSeq([{ at: 0.5 + i * 0.03, fn: () => { kfGo(F, 0.285 + (i % 2) * 0.025, -0.1 + i * 0.04, 0.5, -1.5708, 0); } }, { at: 1.05 + i * 0.03, fn: () => { poseSet(F, i % 2 ? { talk: 1 } : {}); setFace(F, 'joy'); kfFace(F, kfYawTo(F.root.position.x, F.root.position.z, 0.31, -0.02)); } }]); }); look('chopin', () => kfV(0.3, 0.08, -0.03), { ang: 0.45, I: 0.85 }); } },          // and off the field：走到场外（一垒线外、长凳边）说说笑笑
          { at: 73, run: () => { kfTeamPos().forEach(([F, p], i) => { poseSet(F, {}); F.seatY = 0; kfWalk(F, [p], 0.7, 0.02 * i, kfYawTo(p[0], p[1], KFH[0], KFH[1]), { run: true }); setFace(F, 'focus'); });
              kfSeq([{ at: 0.75, fn: () => { kfFace(SX.steve, kfYawTo(...KFBAT, KFBAT[0] - KFB[0], KFBAT[1] - KFB[1])); SX.ball.visible = true; kfBall(kfV(KFH[0], KFY + 0.01, KFH[1]), kfHandAt(SX.team[2], 0), 0.45, 0.02, () => { SX.ballHold = SX.team[2]; }); kfAct(SX.team[2], 'catch', { hi: 0 }); } },
                { at: 1.25, fn: () => { kfAct(SX.team[2], 'throw'); kfBall(kfHandAt(SX.team[2], 1), kfHandAt(SX.team[1], 0), 0.4, 0.03, () => { SX.ballHold = SX.team[1]; }); kfAct(SX.team[1], 'catch', { hi: 0.4 }); } },
                { at: 1.7, fn: () => { kfAct(SX.team[2], null); setFace(SX.team[1], 'joy'); setFace(SX.team[2], 'joy'); } }]);
              look('chopin', () => kfV(0.1, 0.08, -0.06), { ang: 0.8, I: 0.6 }); kfFaint(); } },          // We work as a team：一个传一个，把球传到一垒；台边淡淡地出现前两段的人
          { at: 80, run: () => { kfScore('win'); kfGlow([SX.scoreM], 0.6); SX.ball.visible = false; SX.ballHold = null; const c = [KFMD[0] + 0.03, KFMD[1] + 0.04]; SX.ours.forEach((F, i) => { kfAct(F, null); const a = i / 5 * Math.PI * 2 + 0.3, x = c[0] + Math.sin(a) * 0.055, z = c[1] + Math.cos(a) * 0.04; kfGo(F, x, z, 0.4, 0, 0, { run: true }); kfSeq([{ at: 0.4, fn: () => { kfAct(F, 'hop'); poseSet(F, { cheer: 1 }); setFace(F, 'joy'); } }]); }); kfSnd('clap'); } },          // win：赢了，一起跳起来欢呼
          { at: 82, run: () => { kfSeq([{ at: 0.7, fn: () => { kfScore('lose'); const xs = [-0.1, -0.035, 0.03, 0.095, 0.16]; [SX.team[0], SX.team[1], SX.steve, SX.team[2], SX.team[3]].forEach((F, i) => { kfAct(F, 'pat', { side: i < 2 ? 1 : i > 2 ? -1 : 0 }); poseSet(F, {}); kfGo(F, xs[i], 0.03, 0.35, 0, 0); setFace(F, 'smile'); }); } }]); } },          // or lose：输了，也一起搭着肩
        ],
        tableau: Array(9).fill(() => {}),
      },
    };
    const kfFaint = () => {          // 最后一句：台边淡淡地还在动的，是前两段的人（滑板的、跟着 app 跳的）
      SX.fadeTo = 1; SX.fade = SX.fade || 0.999;
      const X = SX.xia, [a, , c] = SX.sk; kfPut(X, -0.4, -0.15, 0.3, 0.2); kfPut(a, -0.3, -0.24, 0.3, 0.35); for (const F of [X, a]) { kfOn(F); F.loop = { kind: 'skate', x0: F.root.position.x, z0: F.root.position.z }; setFace(F, 'smile'); }
      const J = SX.jenny, [j1, j2] = SX.jf; [[J, 0.41, -0.2], [j1, 0.48, -0.14], [j2, 0.545, -0.07]].forEach(([F, x, z], i) => { if (F.swimCap) F.swimCap.visible = F.goggles.visible = false; kfPut(F, x, z, -0.2, 0.25 + i * 0.1); kfAct(F, 'jack'); setFace(F, 'joy'); });
      SX.syncJack = true;
    };
    // ── 每帧
    const kfFlyPos = (f) => { const k = clamp01(f.t / f.dur); const p = f.a.clone().lerp(f.b, k); p.y += Math.sin(k * Math.PI) * f.h; return p; };
    const KFQ = new THREE.Quaternion(), KFUP = new V3(0, 1, 0), KFM4 = new THREE.Matrix4(), KFD = new V3();
    const kfArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const kfDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x, c = Math.cos(F.thigh[i].rotation.z); l = Math.max(l, (0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)) * c); } return (0.467 - l) * F.H; };
    const kfGH = (x, z) => (SX.place === 'skate' && SX.pc.gskate.to > 0 ? kfSkateH(x, z) : 0);
    const kfBatDir = (s) => { const th = s < 0.5 ? kfL(2.1, 0, s / 0.5) : kfL(0, -2.5, (s - 0.5) / 0.5), el = s < 0.5 ? kfL(0.95, 0.12, s / 0.5) : kfL(0.12, 0.75, (s - 0.5) / 0.5); return KFD.set(Math.cos(el) * Math.sin(th), Math.sin(el), Math.cos(el) * Math.cos(th)); };
    const kfPose = (F, t, dt) => {          // 动作库之外的动作：滑板上的站姿、跳、游泳、仰卧起坐、深蹲、开合跳、挥棒、投球、接球、围成一圈、搭肩
      const H = F.H, A = F.act, k = F.skK || 0, arms = F.pz && (F.pz.cheer || F.pz.clap || F.pz.raise || F.pz.hold || F.pz.wave);
      let jy = 0, rx = 0, own = null;
      if (k > 0.01) { for (const i of [0, 1]) { F.thigh[i].rotation.z += (i ? 1 : -1) * 0.27 * k; F.thigh[i].rotation.x -= 0.22 * k; F.shin[i].rotation.x += 0.45 * k; } F.spine.rotation.x += 0.12 * k; if (!arms) { kfArm(F, 0, -0.21, 0.27, 0.03, 0.85 * k); kfArm(F, 1, 0.21, 0.25, -0.02, 0.85 * k); } }
      const J = F.jump;
      if (J) { const q = J.t / J.dur, air = clamp01((q - 0.15) / 0.7), pre = q < 0.15 ? q / 0.15 : q < 0.85 ? 1 - air * 0.6 : (1 - q) / 0.15 * 0.6, tuck = Math.sin(air * Math.PI);
        for (const i of [0, 1]) { F.thigh[i].rotation.x -= 0.45 * pre + 0.8 * tuck; F.shin[i].rotation.x += 0.8 * pre + 1.3 * tuck; }
        F.spine.rotation.x += 0.15 * pre; if (!arms) { kfArm(F, 0, -0.18, 0.36, 0.06, tuck); kfArm(F, 1, 0.18, 0.34, 0.0, tuck); }
        jy = Math.sin(air * Math.PI) * J.h; }
      if (A) { const at = A.t;
        if (A.k === 'show') { kfArm(F, 1, 0.13, 0.3, 0.1, 1, 1, -0.6); }
        else if (A.k === 'carry') { kfArm(F, 1, 0.08, 0.28, 0.07, 1); }
        else if (A.k === 'stumble') { const s = Math.min(1, at / 0.12) * Math.max(0, 1 - Math.max(0, at - 0.9) / 0.6), w = Math.sin(at * 13) * 0.06; F.thigh[0].rotation.x -= 1.0 * s; F.shin[0].rotation.x += 1.6 * s; F.thigh[1].rotation.x -= 0.4 * s; F.shin[1].rotation.x += 0.7 * s; F.thigh[1].rotation.z += 0.3 * s; F.spine.rotation.x += 0.15 * s; F.spine.rotation.z += 0.18 * s; F.neck.rotation.x -= 0.25 * s; kfArm(F, 0, -0.22, 0.5 + w, 0.08, s); kfArm(F, 1, 0.24, 0.44 - w, 0.12, s); }
        else if (A.k === 'swim') { const ph = t * 5.5; rx = Math.PI / 2; for (const i of [0, 1]) { const s = i ? 1 : -1; F.sh[i].quaternion.setFromEuler(new THREE.Euler(-(ph + i * Math.PI) % (Math.PI * 2), 0, s * 0.12)); F.el[i].rotation.set(-0.35, 0, 0); F.thigh[i].rotation.set(0.25 * Math.sin(t * 13 + i * Math.PI), 0, 0); F.shin[i].rotation.set(0.25, 0, 0); } F.spine.rotation.set(0, 0.12 * Math.sin(ph), 0); F.neck.rotation.set(-0.35, 0.7 * Math.max(0, Math.sin(ph)), 0); own = 'swim'; }
        else if (A.k === 'situp' || A.k === 'getup') { const u = A.k === 'getup' ? ease(clamp01(at / 0.75)) : 0, c = A.k === 'situp' ? (0.5 - 0.5 * Math.cos(at * 4.4)) * 1.15 : (1 - u) * (A.c0 ?? 0.6); if (A.k === 'situp') A.c0 = c;
          rx = -Math.PI / 2 * (1 - u); for (const i of [0, 1]) { F.thigh[i].rotation.set(-0.9 * (1 - u), 0, 0); F.shin[i].rotation.set(2.33 * (1 - u), 0, 0); } F.spine.rotation.set(c, 0, 0); F.neck.rotation.set(-0.15 * (1 - u), 0, 0); kfArm(F, 0, -0.025, 0.27, 0.07, 1 - u); kfArm(F, 1, 0.025, 0.27, 0.07, 1 - u); own = A.k; A.u = u; }
        else if (A.k === 'squat') { const c = 0.5 - 0.5 * Math.cos(at * 4.6); for (const i of [0, 1]) { F.thigh[i].rotation.x -= 1.2 * c; F.shin[i].rotation.x += 1.85 * c; F.thigh[i].rotation.z += (i ? 1 : -1) * 0.12; } F.spine.rotation.x += 0.42 * c; kfArm(F, 0, -0.05, 0.3, 0.23, 1); kfArm(F, 1, 0.05, 0.3, 0.23, 1); }
        else if (A.k === 'jack') { const T = SX.syncJack ? SX.padT : at, c = 0.5 - 0.5 * Math.cos(T * 7.0); for (const i of [0, 1]) F.thigh[i].rotation.z += (i ? 1 : -1) * 0.3 * c; kfArm(F, 0, kfL(-0.09, -0.11, c), kfL(0.03, 0.63, c), 0.03, 1); kfArm(F, 1, kfL(0.09, 0.11, c), kfL(0.03, 0.63, c), 0.03, 1); jy = Math.abs(Math.sin(T * 7.0)) * 0.012 * H; }
        else if (A.k === 'bat' || A.k === 'rest') { if (A.k === 'rest') { kfArm(F, 1, 0.09, 0.4, 0.03, 1); kfArm(F, 0, -0.06, 0.15, 0.06, 0.5); } else { const s = A.sw == null ? 0 : clamp01(A.sw / 0.3); const hx = s < 0.5 ? kfL(0.08, 0.0, s / 0.5) : kfL(0.0, -0.08, (s - 0.5) / 0.5), hy = s < 0.5 ? kfL(0.38, 0.27, s / 0.5) : kfL(0.27, 0.38, (s - 0.5) / 0.5), hz = s < 0.5 ? kfL(0.02, 0.17, s / 0.5) : kfL(0.17, 0.04, (s - 0.5) / 0.5);
            F.spine.rotation.y = s < 0.5 ? kfL(0.3, -0.35, s / 0.5) : kfL(-0.35, -0.85, (s - 0.5) / 0.5); kfArm(F, 0, hx - 0.012, hy - 0.02, hz, 1); kfArm(F, 1, hx + 0.012, hy, hz, 1); for (const i of [0, 1]) { F.thigh[i].rotation.z += (i ? 1 : -1) * 0.14; F.thigh[i].rotation.x -= 0.15; F.shin[i].rotation.x += 0.3; } F.neck.rotation.y = -1.0 - F.spine.rotation.y * 0.6; if (A.sw != null) A.sw += dt; } }
        else if (A.k === 'pitch' || A.k === 'throw') { const q = A.k === 'pitch' ? at : at + 0.3, wind = clamp01(q / 0.35), rel = clamp01((q - 0.35) / 0.25), fol = clamp01((q - 0.6) / 0.4) * (1 - clamp01((q - 1.2) / 0.4));
          if (A.k === 'pitch') { F.thigh[0].rotation.x -= 1.1 * Math.sin(wind * Math.PI) * (1 - rel); F.shin[0].rotation.x += 1.0 * Math.sin(wind * Math.PI) * (1 - rel); }
          if (rel < 1 && q < 0.35) { kfArm(F, 0, -0.02, 0.28, 0.12, wind); kfArm(F, 1, 0.02, 0.28, 0.12, wind); }
          else { kfArm(F, 1, kfL(0.12, 0.02, rel), kfL(0.58, 0.3, rel), kfL(-0.12, 0.22, rel), 1 - clamp01((q - 1.2) / 0.4)); kfArm(F, 0, -0.12, 0.34, 0.1, (1 - clamp01((q - 1.2) / 0.4)) * 0.8); }
          F.spine.rotation.x += 0.35 * fol; F.spine.rotation.y += kfL(0.4, -0.3, rel); if (q > 1.8) F.act = null; }
        else if (A.k === 'catch') { const hi = A.hi ?? 0.5; kfArm(F, 0, -0.05, kfL(0.25, 0.62, hi), 0.16, clamp01(at / 0.25)); if (A.jump) jy = Math.max(0, Math.sin(clamp01((at - 0.15) / 0.5) * Math.PI)) * 0.035; }
        else if (A.k === 'huddle') { F.spine.rotation.x += 0.4; kfArm(F, 0, -0.02, 0.3, 0.25, 1); kfArm(F, 1, 0.02, 0.31, 0.25, 1); }
        else if (A.k === 'hop') { jy = Math.abs(Math.sin(at * 6.5)) * 0.03; }
        else if (A.k === 'pat') { if (A.side) kfArm(F, A.side > 0 ? 1 : 0, A.side * 0.2, 0.34, -0.02, 1); else { kfArm(F, 0, -0.2, 0.34, -0.02, 1); kfArm(F, 1, 0.2, 0.34, -0.02, 1); } }
        A.t += dt; }
      // 站的高度：地面（台阶）+ 滑板 + 跳起来的高度 − 腿弯下去的那一截
      const p = F.root.position, b = F.board?.userData;
      let base;
      if (own === 'swim') { F.root.rotation.x = rx; p.y = KFY - 0.0015; return; }
      if (own === 'situp' || own === 'getup') { const u = A.u || 0, h = 0.5 * H, MA = F.matAt || { x: KFMAT.x + 0.02, z: KFMAT.z }, hx = MA.x, hy = kfL(KFY + 0.004 + 0.047 * H, KFY + h, u), r = -Math.PI / 2 * (1 - u); F.root.rotation.x = r; F.root.rotation.y = 1.5708; p.x = hx - h * Math.sin(r); p.z = MA.z; p.y = hy - h * Math.cos(r); if (A.k === 'getup' && u >= 1) { F.act = null; F.root.rotation.x = 0; } return; }
      F.root.rotation.x = 0;
      const onB = F.sk && b && b.mode === 'ride';
      if (J) { if (J.y0 == null) J.y0 = KFY + kfGH(p.x, p.z) + (onB ? 0.0098 : 0); const q = clamp01((J.t / J.dur - 0.15) / 0.7), y1 = J.y1 != null ? J.y1 + (J.fail ? 0 : 0.0098) : J.y0 - (J.fail ? 0.0098 : 0); base = kfL(J.y0, y1, q); }
      else base = KFY + kfGH(p.x, p.z) + (onB ? 0.0098 : 0) + (F.seatY || 0);
      F.baseY = base;
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * (0.006 * (F.pk?.walk || 0) + 0.02 * (F.pk?.run || 0)) * H;
      F.gy = damp(F.gy ?? base, base, J ? 60 : 14, dt);
      p.y = F.gy + jy - kfDrop(F) + (F.pk?.sit ? 0 : bob);
    };
    const kfBoardTick = (B, dt) => {          // 滑板在哪：脚下、手里、放在地上、翻出去滚走
      const u = B.userData, F = u.rider; if (!F) return;
      const ok = F.root.visible && !(F.pop?.out && F.pop.t > 0.6);
      if (u.mode === 'ride') { const J = F.jump, p = F.root.position; let fl = 0, y = KFY + kfGH(p.x, p.z) - 0.0004;
        if (J) { const q = clamp01((J.t / J.dur - 0.15) / 0.7); y = (J.y0 ?? y) - 0.0004 + kfL(0, (J.y1 != null ? J.y1 - J.y0 : 0), q) + Math.sin(q * Math.PI) * J.h; if (J.flip) fl = Math.PI * 2 * clamp01((q - 0.1) / 0.6) * J.flip;
          if (J.fail && q > 0.42 && !u.free) { u.free = { x: p.x, z: p.z, y, vx: Math.sin(F.mvDir ?? 1.5708) * 0.42, vz: Math.cos(F.mvDir ?? 1.5708) * 0.42, fl, vf: 9, vy: 0.08 }; u.mode = 'free'; F.sk = 0; } }
        if (u.mode === 'ride') { B.position.set(p.x, y, p.z); B.rotation.order = 'YXZ'; B.rotation.set(fl, F.root.rotation.y, 0); u.hk = Math.max(0, (u.hk || 0) - dt / 0.3); } }
      if (u.mode === 'free') { const f = u.free; f.x += f.vx * dt; f.z += f.vz * dt; f.vx *= Math.pow(0.12, dt); f.vz *= Math.pow(0.12, dt); f.vy -= 0.5 * dt; f.y = Math.max(KFY - 0.0004, f.y + f.vy * dt); if (f.y <= KFY - 0.0004) f.vy = 0; const fgo = Math.PI * 3; f.fl = Math.min(fgo, f.fl + f.vf * dt); B.position.set(f.x, f.y + (f.fl < fgo ? 0.004 : 0.0085), f.z); B.rotation.order = 'YXZ'; B.rotation.set(f.fl, F.root.rotation.y, 0); }
      if (u.mode === 'ground') { B.position.set(u.gp.x, KFY + kfGH(u.gp.x, u.gp.z) - 0.0004, u.gp.z); B.rotation.order = 'YXZ'; B.rotation.set(0, u.gy, 0); }
      if (u.mode === 'hand') { u.hk = Math.min(1, (u.hk || 0) + dt / 0.35); const y = F.root.rotation.y, f = KFD.set(Math.sin(y), 0, Math.cos(y)), hp = kfHandAt(F, 1), k = ease(u.hk);
        const sd = kfV(Math.cos(y), 0, -Math.sin(y)), tgt = kfV(hp.x + f.x * 0.01 + sd.x * 0.022, hp.y + 0.01, hp.z + f.z * 0.01 + sd.z * 0.022); const ride = kfV(F.root.position.x, F.baseY, F.root.position.z); B.position.lerpVectors(ride, tgt, k);
        KFM4.makeBasis(KFUP, kfV(-f.x, 0, -f.z), kfV(-f.z, 0, f.x)); KFQ.setFromRotationMatrix(KFM4); const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, y, 0, 'YXZ')); B.quaternion.copy(q0.slerp(KFQ, k)); }
      const s = F.root.scale.x; u.want = ok ? 1 : 0; kfShowTick(B, ok, dt); if (B.visible) B.scale.setScalar(Math.max(0.001, B.scale.x * Math.min(1, s / 1)));
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      // 一串串小动作
      for (const s of SX.seqs) { s.t += dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      // 布景沉下去时也一起收小，不剩一块扁的最后一下消失
      for (const k of ['ramp', 'stairs', 'sign', 'parkdeco', 'routine', 'homeset', 'fieldset', 'bench', 'wb']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走路（滑板上是滑行）、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        const riding = F.sk > 0.5, swim = F.act?.k === 'swim';
        if (F.loop && F.loop.kind === 'oval') { const L = F.loop; L.a -= dt * Math.PI * 2 / 3.2; const x = KFOV.cx + KFOV.rx * Math.cos(L.a), z = KFOV.cz + KFOV.rz * Math.sin(L.a); F.root.position.x = x; F.root.position.z = z; F.root.rotation.y = Math.atan2(KFOV.rx * Math.sin(L.a), -KFOV.rz * Math.cos(L.a)); }
        if (F.loop && F.loop.kind === 'lap') { const L = F.loop; L.hx += L.dir * dt * 0.085; if (L.hx > KFPL.x1 - 0.05) L.dir = -1; if (L.hx < KFPL.x0 + 0.05) L.dir = 1; F.yaw = L.dir > 0 ? Math.PI / 2 : -Math.PI / 2; const hh = 0.5 * F.H; F.root.position.x = L.hx - Math.sin(F.root.rotation.y) * hh; F.root.position.z = KFPL.lane - Math.cos(F.root.rotation.y) * hh; }
        if (F.loop && F.loop.kind === 'skate' && !F.mv) { const L = F.loop, a = SX.padT * 0.9 + L.x0 * 7; F.root.position.x = L.x0 + Math.sin(a) * 0.05; F.root.position.z = L.z0 + Math.sin(a * 2) * 0.012; F.yaw = Math.cos(a) > 0 ? 0.25 : 0.25; }
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = w.ease ? kfSS(0, 1, k0) * 0.6 + k0 * 0.4 : k0, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8 && !w.keepYaw) { const dir = Math.atan2(dx, dz); F.mvDir = dir; if (riding) { const y1 = dir - Math.PI / 2, y2 = dir + Math.PI / 2; F.yaw = Math.cos(y1) >= Math.cos(y2) ? y1 : y2; } else F.yaw = dir; }
            F.walkOn = k0 < 1 && !riding && !swim ? (w.run ? 'run' : 'walk') : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.myYaw) F.yaw = F.myYaw();
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002 && !F.myYaw) F.yaw = null; }
        F.skK = damp(F.skK ?? 0, F.sk || 0, 9, dt);
        if (F.jump) { F.jump.t += dt; if (F.jump.t >= F.jump.dur) { const J = F.jump; F.jump = null; if (J.fail) { kfAct(F, 'stumble'); setFace(F, 'surprise'); kfSnd('clack'); } } }
        F.pz = F.pz || {}; if (F.walkOn) { const key = F.walkOn; if (!F.pz[key]) { F.pzKeep = F.pz.walk || F.pz.run ? F.pzKeep : F.pz; poseSet(F, { [key]: 1, ...(F.pzKeep?.hold ? { hold: F.pzKeep.hold } : {}) }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt); kfPose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * (F.walkOn === 'run' ? 14 : 3)) * (F.walkOn === 'run' ? 0.3 : 0.05);
      }
      for (const B of [SX.boardX, ...SX.boardsF]) kfBoardTick(B, dt);
      // 日程牌、训练白板：那几天一格格亮起来
      { SX.signN = Math.min(SX.signTo, (SX.signN || 0) + dt * 3); const on = [2, 5]; SX.signDays.forEach((d, i) => { const j = on.indexOf(i), v = j >= 0 ? clamp01(SX.signN - j) : 0; d.m.userData.tkTo = v; d.m.userData.glTo = v * 0.6; }); }
      { SX.wbN = Math.min(SX.wbTo, (SX.wbN || 0) + dt * 2.6); const on = [0, 2, 4]; SX.wbDays.forEach((d, i) => { const j = on.indexOf(i), v = j >= 0 ? clamp01(SX.wbN - j) : 0; d.m.userData.tkTo = v; d.m.userData.glTo = v * 0.6; }); }
      // 健身 app：屏幕亮、跟练的小人、三条练习、七天打卡、进度条
      if (SX.pc.homeset.g.visible) { SX.app = damp(SX.app || 0, SX.appTo, 4, dt); SX.scrM.emissiveIntensity = 0.55 * SX.app; SX.appHeadM.emissiveIntensity = Math.max(SX.appHeadM.emissiveIntensity, 0) * 0 + 0.9 * SX.app + (SX.appHeadM.userData.gl || 0) * 0.45 + (SX.appHeadM.userData.pl || 0) * 0.8; SX.appFigM.emissiveIntensity = 0.9 * SX.app; SX.appBarBgM.emissiveIntensity = 0.5 * SX.app;
        SX.rowsN = Math.min(SX.rowsTo, (SX.rowsN || 0) + dt * 4); SX.appRows.forEach((r, i) => { const v = clamp01(SX.rowsN - i); r.o.visible = v > 0.01; r.o.scale.x = Math.max(0.001, v); r.m.emissiveIntensity = (0.5 + (SX.rowHot === i ? 0.9 * (0.6 + 0.4 * Math.sin(SX.padT * 6)) : 0) + (r.m.userData.pl || 0)) * SX.app; r.m.emissive.set(SX.rowHot === i ? 0xffb37a : 0x8d9bb0); });
        SX.daysN = Math.min(SX.daysTo, (SX.daysN || 0) + dt * 9.5); SX.appDays.forEach((d, i) => { const v = clamp01(SX.daysN - i); d.m.emissive.copy(KFTMP.set(0x4a5468).lerp(KFACC, v)); d.m.emissiveIntensity = (0.45 + 1.0 * v) * SX.app; d.o.scale.setScalar(1 + 0.25 * Math.sin(clamp01(v) * Math.PI)); });
        SX.prog = SX.progTo > (SX.prog || 0) ? Math.min(SX.progTo, SX.prog + dt / 1.4) : SX.progTo; { const k = 0.18 + 0.72 * ease(SX.prog); SX.appBar.scale.x = Math.max(0.001, SX.app > 0.05 ? k : 0.001); SX.appBar.position.x = -SX.appBar.userData.w / 2 * (1 - SX.appBar.scale.x); SX.appBarM.emissiveIntensity = (0.9 + (SX.appBarM.userData.gl || 0) * 0.6) * SX.app; }
        const P = SX.appFigP, T = SX.padT, mode = SX.figMode; if (mode === 'squat') { const c = 0.5 - 0.5 * Math.cos(T * 4.6); SX.appFig.position.y = 0.0045 - 0.003 * c; P.legs.forEach((l) => { l.scale.y = 1 - 0.4 * c; }); P.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 1.4 * c; }); } else if (mode === 'jack') { const c = 0.5 - 0.5 * Math.cos(T * 7); SX.appFig.position.y = 0.0045 + 0.0015 * Math.abs(Math.sin(T * 7)); P.legs.forEach((l, i) => { l.rotation.z = (i ? -1 : 1) * 0.4 * c; l.scale.y = 1; }); P.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (0.3 + 2.4 * c); }); } else { SX.appFig.position.y = 0.0045; P.legs.forEach((l) => { l.rotation.z = 0; l.scale.y = 1; }); P.arms.forEach((a) => { a.rotation.z = 0; }); } }
      // 朋友的手机：拿在手里，屏幕朝外
      SX.phonesK = damp(SX.phonesK || 0, SX.phonesTo, 4, dt); SX.phones.forEach((o, i) => { const F = SX.jf[i], ok = F.root.visible && !F.pop?.out && F.act?.k !== 'jack'; if (ok) { o.position.copy(kfHandAt(F, 1)); o.position.y += 0.012; o.rotation.set(-0.3, F.root.rotation.y, 0); } kfShowTick(o, ok, dt); for (const m of o.userData.scr) m.emissiveIntensity = 0.9 * SX.phonesK + (m.userData.pl || 0); });
      // 球、球棒
      if (SX.fly) { const f = SX.fly; f.t += dt; SX.ball.position.copy(kfFlyPos(f)); if (f.t >= f.dur) { SX.fly = null; f.then?.(); } }
      else if (SX.ballHold && SX.ballHold.root.visible) { SX.ball.position.copy(kfHandAt(SX.ballHold, SX.ballHold.act?.k === 'catch' || SX.ballHold.gloveHold ? 0 : 1)); SX.ball.visible = true; }
      // 击球（站在本垒板上）戴头盔，其余时候戴棒球帽
      { const S0 = SX.steve, on = SX.batOn && S0.root.visible; SX.bat.visible = !!on;
        { const hm = !!(SX.batOn && (S0.act?.k === 'bat' || S0.act?.k === 'rest')); if (hm !== S0.helmOn) { S0.helmOn = hm; for (const m of S0.helmMs) m.visible = hm; for (const m of S0.capMs) m.visible = !hm; } } if (on) { const A = S0.act, s = A?.k === 'bat' && A.sw != null ? clamp01(A.sw / 0.3) : 0; const a = toTH(S0.hand[0], 0, -0.014 * S0.H, 0), b2 = toTH(S0.hand[1], 0, -0.014 * S0.H, 0), mid = a.add(b2).multiplyScalar(0.5);
          let d; if (A?.k === 'rest') d = KFD.set(0.15, 0.35, -0.92); else d = kfBatDir(s); const p0 = toTH(S0.spine, 0, 0, 0), p1 = toTH(S0.spine, d.x, d.y, d.z).sub(p0).normalize(); SX.bat.position.copy(mid).addScaledVector(p1, -0.012); SX.bat.quaternion.setFromUnitVectors(KFUP, p1); SX.bat.scale.setScalar(S0.root.scale.x); } }
      // 光：教学楼的窗
      SX.school = damp(SX.school || 0, SX.schoolTo, 1.5, dt); if (SX.schoolWinM) SX.schoolWinM.emissiveIntensity = 0.9 * SX.school + (SX.schoolWinM.userData.pl || 0);
      if (SX.scoreM) SX.scoreM.emissiveIntensity = SX.scoreKey === 'off' ? 0 : 0.55 + (SX.scoreM.userData.gl || 0) * 0.4;
      // 水面轻轻晃
      if (SX.water && SX.pc.routine.g.visible) { SX.waterM.emissiveIntensity = 0.15 + 0.04 * Math.sin(SX.padT * 2); }
      // 亮：常亮 + 脉冲；强调色
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { if (m.userData.selfLit || m === SX.scoreM) continue; const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(KFWARM); m.emissiveIntensity = v; } }
      for (const m of SX.tintM) { const u = m.userData; const old = u.tk; u.tk = damp(u.tk, u.tkTo, 4, dt); if (Math.abs(u.tk - old) > 1e-4 || u.tk > 0.001) { KFTMP.copy(u.c0).lerp(KFACC, u.tk * 0.85); m.color.copy(KFTMP); if (u.base) u.base.copy(KFTMP); } }
      for (const F of [SX.jRun, SX.jSwim]) { if (F.fadeAt > 0) { F.fadeAt -= dt; continue; } const old = F.fk || 0; F.fk = damp(old, F.root.visible ? F.fadeTo || 0 : 0, 2, dt); if (F.fk > 0.001 || old > 0.001) for (const m of F.mats) { if (m === F.faceM || !m.userData.f0) continue; KFTMP.copy(m.userData.f0).lerp(KFFOG, 0.55 * F.fk); m.color.copy(KFTMP); if (m.userData.base) m.userData.base.copy(KFTMP); } }
      // 别的队退下去（ours 那一刻）；最后一句台边淡淡的人
      { SX.othersK = damp(SX.othersK || 0, SX.fadeOthers || 0, 3, dt); if (SX.othersK > 0.001 || SX.othersWas) { for (const F of [...SX.green, ...SX.maroon]) for (const m of F.mats) { if (m === F.faceM) continue; m.userData.o0 ??= m.color.clone(); KFTMP.copy(m.userData.o0).lerp(KFFOG, 0.5 * SX.othersK); m.color.copy(KFTMP); if (m.userData.base) m.userData.base.copy(KFTMP); } SX.othersWas = SX.othersK > 0.001; } }
      { const old = SX.fade || 0; SX.fade = damp(old, SX.fadeTo || 0, 2.5, dt); if (SX.fade > 0.001 || old > 0.001) for (const m of SX.fadeMats) { KFTMP.copy(m.userData.f0).lerp(KFFOG, 0.62 * SX.fade); m.color.copy(KFTMP); if (m.userData.base) m.userData.base.copy(KFTMP); } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const vis = (F) => F.root.visible && !F.pop?.out, R = (L) => L.filter(vis).map((F) => F.root), pc = SX.pc;
      const sk = R(SX.sk), jf = R(SX.jf), ours = R(SX.ours), others = R([...SX.green, ...SX.maroon]);
      return {
        xia: [SX.xia.root], skaters: sk.length ? sk : SX.sk.map((F) => F.root), we1: [SX.xia.root, ...sk], board: [SX.boardX], boards: SX.boardsF.filter((b) => b.visible), skate: [SX.xia.root, SX.boardX],
        park: [pc.ramp.g, pc.stairs.g], sign: [SX.sign], trick: [SX.sk[1].root, SX.boardsF[1]], xiaTrick: [SX.xia.root, SX.boardX],
        jenny: [SX.jenny.root], jRun: [SX.jRun.root], jSwim: [SX.jSwim.root], pool: [SX.water, SX.jSwim.root], mat: [SX.mat, SX.jenny.root], app: [SX.tab], appRows: SX.appRows.map((r) => r.o), appDays: SX.appDays.map((d) => d.o), appBar: [SX.appBar], jf: jf.length ? jf : SX.jf.map((F) => F.root), phones: [...SX.phones, ...SX.jf.map((F) => F.root)], together: [SX.jenny.root, ...jf],
        steve: [SX.steve.root], club: ours, ours, bat: [SX.bat, SX.steve.root], score: [SX.score], others: others.length ? others : [...SX.green, ...SX.maroon].map((F) => F.root), green0: [SX.green[0].root], wb: [SX.wb], school: SX.schoolWin, field: [pc.fieldset.g], win: [...ours, SX.score], lose: [...ours, SX.score], bench: [pc.bench.g, ...ours],
      };
    };
