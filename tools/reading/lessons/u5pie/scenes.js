    // ── Food for Thought（八上 Unit 5 Section B 1b）：奶奶的南瓜派。课本版面：三段正文 → 南瓜派食谱框 → 翻到下一页还有一段正文（奶奶学做别国的菜）。
    //   段的顺序照课本：第 1–3 段正文，第 4 段是食谱，第 5 段是下一页那段。方案只写了三段正文，下一页的第五段照课本补上。
    //   台上是同一间剖开的厨房兼饭厅，往回走过三代人：现在我家（傍晚的暖灯）→ 奶奶秋天的厨房（窗外落叶，屋里更暖）→ 奶奶年轻时在美国寄宿家庭的感恩节厨房（更旧一层的暖色）→ 回到现在照食谱做 → 奶奶的回忆 → 现在的饭桌。
    //   每次换地方都是香味交接：一股暖金色的香气漫满屋子，屋子在里面换成另一个时候，香气散开，新的时候露出来。
    //   这一课的巧思：Cooking is love made visible——读到 visible，饭菜上冒的热气变成一缕看得见的暖金色，在一家人之间飘；connect us to each other 时这缕暖气散成一屋子的暖，把围坐的人都包进去。
    //   教的动作出现两次：寄宿家庭的女主人站在年轻的奶奶身边，手搭在她端着的碗上，一起把馅倒进派皮；Many years later 同一个位置、同一个动作换成奶奶和小时候的我。
    //   表顺序的副词：食谱五步，一步一个台位，从左往右：First 打蛋（留下蛋壳和打蛋器）→ Then 一样样加进去（留下糖罐、肉桂、盐、南瓜、奶油）→ Next 倒进派皮（留下空碗）→ After that 放进烤箱（墙上的钟走过 45 分钟）→ Finally 放在晾架上放凉（钟再走一小时）。做完一排看得出先后。
    //   感叹句 What wonderful memories I have!：饭桌那一刻最暖最亮，一家人一起笑。
    //   结尾：我把放凉的南瓜派端上自家饭桌，一家人围过来，暖金色的香气又满了屋子。
    //   事实：南瓜派是派皮里橙色的南瓜馅，烤好表面深橙、边上一圈金黄的派皮；肉桂是卷起来的棕色树皮条；感恩节（美国，11 月第四个星期四）的饭桌上是烤火鸡和南瓜派。出处见 词表.md。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe8892c;          // 强调色：南瓜派的橙、香气的暖金
    const SX = { pops: new Set(), all: [], glowM: new Set(), pulses: [], padT: 0, seqs: [], props: [], moves: [], wisps: [], adds: [], leaves: [], steamS: [] };
    const fpV = (x, y, z) => new V3(x, y, z);
    const fpInk = (m) => { m.userData.inkFg = true; return m; };
    const fpL = (a, b, k) => a + (b - a) * k;
    const fpSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const fpRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const FY = 0.012;          // 地板面的高度
    const FPWARM = new THREE.Color(0xffc477), FPGOLD = new THREE.Color(0xffb040), FPTMP = new THREE.Color(), FPTMP2 = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const fpMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(fpV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), fpV(sx, sy, sz));
    const fpMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return [q, new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const FPVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const fpGlowable = (m) => { m.emissive.copy(FPWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const fpProp = (parts, rough = 0.8, o = {}) => { const m = fpGlowable(fpInk(FPVC(rough, o.extra || {}))); const me = new THREE.Mesh(fpMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const fpEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(fpMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const FPBOX = new THREE.BoxGeometry(1, 1, 1), FPSPH = new THREE.SphereGeometry(1, 16, 12), FPCYL = new THREE.CylinderGeometry(1, 1, 1, 20), FPCONE = new THREE.ConeGeometry(1, 1, 16);
    const fb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [FPBOX, fpMx(x, y, z, rx, ry, rz, w, h, d), c];
    const fc = (x, y, z, r, h, c, rx = 0, rz = 0) => [FPCYL, fpMx(x, y, z, rx, 0, rz, r, h, r), c];
    const fs = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [FPSPH, fpMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const fpLathe = (pts, seg = 24) => lathe(pts, seg);
    const fpNoRay = (g) => { g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } }); return g; };
    const fpRR = (x, x0, y0, w, h, r) => { x.beginPath(); x.moveTo(x0 + r, y0); x.lineTo(x0 + w - r, y0); x.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); x.lineTo(x0 + w, y0 + h - r); x.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); x.lineTo(x0 + r, y0 + h); x.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); x.lineTo(x0, y0 + r); x.quadraticCurveTo(x0, y0, x0 + r, y0); x.closePath(); };
    // ── 屋子：三代人的厨房用同一个格局——左边做饭（后面一排灶台、前面一张长案台），右边吃饭（一张饭桌），后墙上有窗
    const FR = { ZB: -0.25, WX: 0.37, WH: 0.235, CH: 0.085, ISX: -0.135, ISZ: 0.03, ISW: 0.39, ISD: 0.064, TX: 0.2, TZ: -0.07, TW: 0.19, TD: 0.118, TH: 0.07, SEAT: 0.044 };
    FR.ST = [-0.29, -0.205, -0.12, -0.035, 0.025];          // 食谱的五个台位：第 1、2、3、5 个在长案台上从左到右，第 4 个是正后面灶台下的烤箱
    FR.TOP = FY + FR.CH;          // 案台面
    FR.TTOP = FY + FR.TH;          // 饭桌面
    FR.COOK = -0.02;          // 站在案台后面做饭的人（z）
    const FPSEAT = { mum: [0.155, -0.168, 0], dad: [0.245, -0.168, 0], bro: [0.332, -0.07, -Math.PI / 2], me: [0.068, -0.07, Math.PI / 2] };          // 饭桌边的座位（x、z、朝向）
    const FPOV = { x: -0.035, y: FY + 0.006, w: 0.06, h: 0.05, z: FR.ZB + 0.006 + 0.064 + 0.002 };          // 现在家里灶台下的烤箱（正对着长案台第四个台位的后面）
    const FPWING = [0.085, 0.09];
    const fpWings = (q, c, h = FR.WH) => { for (const s of [-1, 1]) q.push(fb(s * (FR.WX + FPWING[0] / 2), h / 2, FR.ZB + FPWING[1] / 2, Math.hypot(...FPWING) + 0.006, h, 0.012, c, -s * Math.atan2(FPWING[1], FPWING[0]))); };
    const FPRX = 0.48, FPRZ = 0.34, FPU = 0.6;
    const fpGround = (seed, base, paint) => {          // 地板：从书页上隆起一块，贴图按台上的真实位置画
      const t = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const X = (v) => (v + FPU) / (2 * FPU) * w, Z = (v) => (v + FPU) / (2 * FPU) * h, S = (v) => v / (2 * FPU) * w; paint(x, X, Z, S, fpRand(seed)); });
      const B = pageBase({ rx: FPRX, rz: FPRZ, h: () => FY, wob: 0.05, seed, rise: 0.14, mat: envM(0xffffff, 0.95, { map: t }), washOp: 0.45 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + FPU) / (2 * FPU); uv[i * 2 + 1] = 1 - (p.getZ(i) + FPU) / (2 * FPU); }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return B;
    };
    const fpWrap = (inner, y = FY - 0.001) => { const o = new THREE.Group(); inner.position.y += y; o.add(inner); return o; };          // piece() 会把外层放回原点，里面这一层留着自己的位置
    const fpPlanks = (x, X, Z, S, r, c0, v0 = 22) => { const PH = S(0.04); for (let j = 0; j < 1024 / PH + 1; j++) { let px = -r() * 200; while (px < 1024) { const L = 120 + r() * 220, v = r() * v0 - v0 / 2; x.fillStyle = `rgb(${c0[0] + v},${c0[1] + v},${c0[2] + v})`; x.fillRect(px + 2, j * PH + 2, L - 3, PH - 3); px += L; } } };
    const fpTable = (q, x, z, w, d, h, top, leg) => { q.push(fb(x, h - 0.003, z, w, 0.006, d, top)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(fb(x + sx * (w / 2 - 0.007), (h - 0.006) / 2, z + sz * (d / 2 - 0.007), 0.006, h - 0.006, 0.006, leg)); };
    const fpRot = (x, z, yaw, dx, dz) => [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];
    const fpChair = (q, x, z, yaw, c, h = FR.SEAT) => {          // 椅子：靠背在坐的人身后
      q.push(fb(x, h - 0.003, z, 0.04, 0.006, 0.038, c, yaw));
      for (const [dx, dz] of [[-0.016, -0.015], [0.016, -0.015], [-0.016, 0.015], [0.016, 0.015]]) { const [px, pz] = fpRot(x, z, yaw, dx, dz); q.push(fb(px, (h - 0.006) / 2, pz, 0.004, h - 0.006, 0.004, c, yaw)); }
      const [bx, bz] = fpRot(x, z, yaw, 0, -0.018); q.push(fb(bx, h + 0.032, bz, 0.04, 0.052, 0.005, c, yaw));
    };
    const fpCabinets = (q, x0, x1, c, top, door) => {          // 靠后墙的一排灶台柜（柜门、台面）
      const w = x1 - x0, cx = (x0 + x1) / 2, z = FR.ZB + 0.006 + 0.032;
      q.push(fb(cx, FR.CH / 2, z, w, FR.CH, 0.064, c), fb(cx, FR.CH + 0.003, z + 0.002, w + 0.004, 0.006, 0.068, top));
      for (let x = x0 + 0.03; x < x1 - 0.01; x += 0.06) q.push(fb(x, FR.CH * 0.46, z + 0.0325, 0.052, FR.CH * 0.78, 0.002, door), fb(x + 0.019, FR.CH * 0.7, z + 0.034, 0.002, 0.012, 0.002, 0x6a6560));
    };
    const fpWindow = (q, x, y, w, h, frame) => { q.push(fb(x, y + h / 2 + 0.004, FR.ZB + 0.008, w + 0.014, 0.008, 0.012, frame), fb(x, y - h / 2 - 0.004, FR.ZB + 0.012, w + 0.02, 0.008, 0.02, frame), fb(x - w / 2 - 0.004, y, FR.ZB + 0.008, 0.008, h, 0.012, frame), fb(x + w / 2 + 0.004, y, FR.ZB + 0.008, 0.008, h, 0.012, frame), fb(x, y, FR.ZB + 0.009, 0.004, h, 0.006, frame), fb(x, y, FR.ZB + 0.009, w, 0.004, 0.006, frame)); };
    const fpWallWithWindow = (q, wx, wy, ww, wh, wall) => {          // 后墙（留出窗洞）
      const x0 = -FR.WX, x1 = FR.WX, a = wx - ww / 2, b = wx + ww / 2, lo = wy - wh / 2, hi = wy + wh / 2, z = FR.ZB;
      q.push(fb((x0 + a) / 2, FR.WH / 2, z, a - x0, FR.WH, 0.012, wall), fb((b + x1) / 2, FR.WH / 2, z, x1 - b, FR.WH, 0.012, wall), fb(wx, lo / 2, z, ww, lo, 0.012, wall), fb(wx, (hi + FR.WH) / 2, z, ww, FR.WH - hi, 0.012, wall));
    };
    const FPGLASS = new Map();
    const fpGlass = (g, x, y, w, h, c, e, ei) => { const m = M(c, 0.5, { emissive: new THREE.Color(e), emissiveIntensity: ei }); const p = mesh(new THREE.PlaneGeometry(w + 0.1, h + 0.14), m, g, x, y - 0.04, FR.ZB - 0.07); p.castShadow = false; p.receiveShadow = false; p.userData.noOutline = true; FPGLASS.set(m, p); return m; };          // 窗外的天：一块幕布放在墙后面（窗洞里看得见，中间还能放树、旗杆）
    // ── 现在的家：浅色的厨房、木地板、饭桌上方一盏吊灯；后墙上奶奶的相框、一只钟
    const fpNowGround = () => fpGround(7, '#c7a982', (x, X, Z, S, r) => { fpPlanks(x, X, Z, S, r, [200, 170, 132]); x.fillStyle = 'rgba(170,150,120,0.25)'; fpRR(x, X(0.09), Z(-0.17), S(0.26), S(0.2), S(0.02)); x.fill(); });
    const fpNowSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xeae5dc;
      fpWallWithWindow(q, 0.2, 0.15, 0.13, 0.085, wall); fpWings(q, wall);
      fpWindow(q, 0.2, 0.15, 0.13, 0.085, 0xd6d0c4);
      fpCabinets(q, -0.36, 0.03, 0xdcdad4, 0x8c8a86, 0xe6e4de);
      q.push(fb(-0.27, FR.CH + 0.0072, FR.ZB + 0.04, 0.07, 0.0012, 0.044, 0x2b2d31));          // 灶
      q.push(fb(FPOV.x, FPOV.y - FY + FPOV.h / 2, FPOV.z - 0.0015, FPOV.w + 0.012, FPOV.h + 0.012, 0.003, 0x4a4c50));          // 灶台下面嵌着的烤箱（门框）
      q.push(fb(-0.205, 0.19, FR.ZB + 0.024, 0.3, 0.05, 0.035, 0xdcdad4), fb(-0.205, 0.164, FR.ZB + 0.042, 0.3, 0.003, 0.002, 0xc9c6bf));          // 吊柜
      // 长案台（前面那张，食谱在上面一步步做）
      q.push(fb(FR.ISX, FR.CH / 2, FR.ISZ, FR.ISW, FR.CH, FR.ISD, 0xd3d0c8), fb(FR.ISX, FR.CH + 0.003, FR.ISZ, FR.ISW + 0.008, 0.006, FR.ISD + 0.008, 0x9a958c));
      for (let x = FR.ISX - FR.ISW / 2 + 0.04; x < FR.ISX + FR.ISW / 2 - 0.02; x += 0.078) q.push(fb(x, FR.CH * 0.5, FR.ISZ + FR.ISD / 2 + 0.001, 0.07, FR.CH * 0.8, 0.002, 0xdedbd4));
      fpTable(q, FR.TX, FR.TZ, FR.TW, FR.TD, FR.TH, 0xb88c5e, 0x8a6643);
      for (const k of ['mum', 'dad', 'bro', 'me']) fpChair(q, FPSEAT[k][0], FPSEAT[k][1], FPSEAT[k][2], 0x9a7650);
      q.push(fc(0.33, 0.025, -0.205, 0.016, 0.05, 0xb07a52), ...[0, 1, 2, 3].map((i) => fs(0.33 + Math.cos(i * 1.6) * 0.012, 0.064 + (i % 2) * 0.016, -0.205 + Math.sin(i * 1.6) * 0.008, 0.02, 0.026, 0.018, i % 2 ? 0x6f8a5c : 0x7d9466)));          // 一盆绿植
      g.add(fpEnv(q, 0.88));
      SX.nowWinM = fpGlass(g, 0.2, 0.15, 0.13, 0.085, 0x7f8eb0, 0x3a4a78, 0.5);          // 窗外是傍晚
      const lamp = new THREE.Group(); lamp.position.set(FR.TX, 0.25, FR.TZ); g.add(lamp);          // 饭桌上方的吊灯（挂高一点：低了从镜头看灯罩正压在桌子后面爸爸的头上）
      lamp.add(fpProp([fc(0, 0.04, 0, 0.0008, 0.08, 0x3b3f46), [new THREE.ConeGeometry(0.03, 0.022, 24, 1, true), fpMx(0, 0, 0), 0xe9dcc0]], 0.7, { shadow: false, extra: { side: THREE.DoubleSide } }));
      SX.bulbM = M(0xfff2d0, 0.4, { emissive: new THREE.Color(0xffd890), emissiveIntensity: 1.2 }); mesh(new THREE.SphereGeometry(0.006, 12, 8), SX.bulbM, lamp, 0, -0.008, 0).castShadow = false;
      SX.lampHalo = glowHalo(0.12, 0xffc878, 0.4); lamp.add(SX.lampHalo); SX.lampHalo.position.y = -0.012;
      SX.lampPool = glowPool(0.2, 0xffc070, 0.35); SX.lampPool.position.set(FR.TX, 0.0005, FR.TZ); g.add(SX.lampPool);
      return fpWrap(fpNoRay(g));
    };
    // ── 奶奶秋天的厨房：木头的橱柜、老式的灶和烤箱、后墙一扇窗（窗外一棵秋天的树、叶子往下落）、方格桌布的小圆桌
    const fpGmaGround = () => fpGround(11, '#b98f62', (x, X, Z, S, r) => { fpPlanks(x, X, Z, S, r, [176, 132, 92], 26); x.fillStyle = 'rgba(150,70,50,0.28)'; x.beginPath(); x.ellipse(X(FR.TX), Z(FR.TZ + 0.02), S(0.15), S(0.1), 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(120,60,40,0.35)'; x.lineWidth = S(0.004); x.stroke(); });
    const fpGmaSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xe8d6bc;
      fpWallWithWindow(q, -0.03, 0.148, 0.15, 0.095, wall); fpWings(q, wall);
      fpWindow(q, -0.03, 0.148, 0.15, 0.095, 0x9a6a44);
      q.push(fb(-0.03, 0.093, FR.ZB + 0.03, 0.17, 0.006, 0.04, 0x9a6a44));          // 窗台
      fpCabinets(q, -0.14, 0.09, 0xb98a5a, 0x7a5a3c, 0xc6996a);
      // 老式的灶和烤箱（奶油色搪瓷，下面是烤箱门）
      { const x = -0.27, z = FR.ZB + 0.04; q.push(fb(x, 0.052, z, 0.11, 0.08, 0.07, 0xe9e0c8), fb(x, 0.094, z, 0.114, 0.006, 0.074, 0x3a3634), fb(x, 0.13, FR.ZB + 0.012, 0.114, 0.07, 0.01, 0xe9e0c8), fb(x, 0.046, z + 0.036, 0.08, 0.05, 0.003, 0xd8ccb0), fb(x, 0.074, z + 0.039, 0.07, 0.004, 0.005, 0x9aa0a4)); for (const dx of [-0.03, 0.03]) q.push(fc(x + dx, 0.099, z, 0.016, 0.003, 0x2a2826)); for (const dx of [-0.04, -0.013, 0.013, 0.04]) q.push(fc(x + dx, 0.082, z + 0.037, 0.004, 0.004, 0x5a5450, Math.PI / 2)); }
      q.push(fb(0.25, 0.15, FR.ZB + 0.016, 0.16, 0.004, 0.03, 0x8a6a4a), fb(0.25, 0.115, FR.ZB + 0.016, 0.16, 0.004, 0.03, 0x8a6a4a));          // 墙上两层搁板
      for (const [x, y, c, h] of [[0.19, 0.152, 0xc8b089, 0.024], [0.215, 0.152, 0xb07a52, 0.02], [0.24, 0.152, 0xd8c8a8, 0.026], [0.28, 0.117, 0x8aa0a8, 0.022], [0.305, 0.117, 0xc89a62, 0.018]]) q.push(fc(x, y + h / 2, FR.ZB + 0.02, 0.009, h, c));          // 罐子
      // 长案台：一张旧木头的大工作台（和现在家里的长案台同一个位置）
      q.push(fb(FR.ISX, FR.CH - 0.004, FR.ISZ, FR.ISW, 0.012, FR.ISD, 0xa77d52)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(fb(FR.ISX + sx * (FR.ISW / 2 - 0.01), (FR.CH - 0.01) / 2, FR.ISZ + sz * (FR.ISD / 2 - 0.008), 0.01, FR.CH - 0.01, 0.01, 0x8a6440)); q.push(fb(FR.ISX, 0.022, FR.ISZ, FR.ISW - 0.02, 0.005, FR.ISD - 0.012, 0x8a6440));
      // 小圆桌、两把椅子
      q.push(fc(FR.TX, FR.TH - 0.003, FR.TZ, 0.075, 0.006, 0xd9c8a8), fc(FR.TX, (FR.TH - 0.006) / 2, FR.TZ, 0.008, FR.TH - 0.006, 0x7a5a3c), fc(FR.TX, 0.003, FR.TZ, 0.035, 0.005, 0x7a5a3c));
      fpChair(q, FR.TX - 0.1, FR.TZ - 0.005, Math.PI / 2, 0x8a6440); fpChair(q, FR.TX + 0.1, FR.TZ - 0.005, -Math.PI / 2, 0x8a6440);
      g.add(fpEnv(q, 0.9));
      { const t = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(176,64,52,0.8)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 32 + 8, 0, 14, h); x.fillRect(0, i * 32 + 8, w, 14); } }); const cm = fpInk(M(0xffffff, 0.9, { map: t })); cm.userData.inkKeepTextures = true; const cl = mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.003, 40), cm, g, FR.TX, FR.TH + 0.0005, FR.TZ); cl.castShadow = false; }          // 红白方格的桌布
      // 窗外：一棵秋天的树（橙黄的叶子），远处的天是冷的灰蓝
      SX.gmaWinM = fpGlass(g, -0.03, 0.148, 0.15, 0.095, 0x9fb0c4, 0x6a7a96, 0.35);
      { const tq = [fc(0.0, 0.11, FR.ZB - 0.04, 0.006, 0.16, 0x5a4636), fc(-0.02, 0.17, FR.ZB - 0.04, 0.003, 0.05, 0x5a4636, 0, 0.6)]; const rr = fpRand(5); for (let i = 0; i < 16; i++) { const a = rr() * 6.28, d = rr() * 0.045; tq.push(fs(-0.01 + Math.cos(a) * d * 1.4, 0.18 + rr() * 0.03, FR.ZB - 0.045 + Math.sin(a) * d * 0.3, 0.024, 0.02, 0.014, [0xd8862c, 0xc8602a, 0xe0a83a, 0xb8502a][i % 4])); } SX.gmaTree = fpProp(tq, 0.9); g.add(SX.gmaTree); }          // 窗外一棵秋天的树（橙黄的叶子）
      // 烤箱里的光（烤着的时候亮）
      SX.ovenGlowM = M(0x3a2a20, 0.6, { emissive: new THREE.Color(0xff9a40), emissiveIntensity: 0 }); { const p = mesh(new THREE.PlaneGeometry(0.05, 0.022), SX.ovenGlowM, g, -0.27, 0.047, FR.ZB + 0.0765); p.castShadow = false; p.userData.noOutline = true; }
      SX.gmaPool = glowPool(0.26, 0xffb060, 0.3); SX.gmaPool.position.set(-0.05, 0.0005, -0.06); g.add(SX.gmaPool);
      return fpWrap(fpNoRay(g));
    };
    // ── 美国寄宿家庭的感恩节厨房：条纹墙纸、白色的柜子、黑白格地砖；饭桌上烤火鸡；墙上 11 月的月历
    const fpUsGround = () => fpGround(17, '#c8c2b4', (x, X, Z, S, r) => { const T = 0.04; for (let gx = -0.6; gx < 0.6; gx += T) for (let gz = -0.6; gz < 0.6; gz += T) { x.fillStyle = (Math.round(gx / T) + Math.round(gz / T)) & 1 ? '#5a5650' : '#ddd6c6'; x.fillRect(X(gx), Z(gz), S(T) + 1, S(T) + 1); } x.fillStyle = 'rgba(140,90,60,0.4)'; fpRR(x, X(0.09), Z(-0.16), S(0.26), S(0.2), S(0.01)); x.fill(); });
    const fpUsSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xe2d0b0;
      fpWallWithWindow(q, 0.2, 0.152, 0.12, 0.09, wall); fpWings(q, wall);
      fpWindow(q, 0.2, 0.152, 0.12, 0.09, 0xf2ece0);
      fpCabinets(q, -0.36, -0.05, 0xf0ebe0, 0x8a6a48, 0xf6f2ea);
      { const x = -0.23, z = FR.ZB + 0.04; q.push(fb(x, FR.CH * 0.46, z + 0.034, 0.07, FR.CH * 0.62, 0.003, 0xdedbd2), fb(x, FR.CH * 0.8, z + 0.036, 0.06, 0.004, 0.005, 0x9aa0a4)); }          // 烤箱门
      q.push(fb(-0.2, 0.19, FR.ZB + 0.022, 0.3, 0.05, 0.033, 0xf0ebe0));          // 吊柜
      q.push(fb(FR.ISX, FR.CH / 2, FR.ISZ, FR.ISW, FR.CH, FR.ISD, 0xf0ebe0), fb(FR.ISX, FR.CH + 0.003, FR.ISZ, FR.ISW + 0.008, 0.006, FR.ISD + 0.008, 0x8a6a48));          // 长案台：白柜子、木台面
      for (let x = FR.ISX - FR.ISW / 2 + 0.04; x < FR.ISX + FR.ISW / 2 - 0.02; x += 0.078) q.push(fb(x, FR.CH * 0.5, FR.ISZ + FR.ISD / 2 + 0.001, 0.07, FR.CH * 0.8, 0.002, 0xf6f2ea));
      fpTable(q, FR.TX, FR.TZ, FR.TW + 0.02, FR.TD, FR.TH, 0x8a5a3a, 0x6a4430);
      for (const k of ['mum', 'dad']) fpChair(q, FPSEAT[k][0], FPSEAT[k][1], FPSEAT[k][2], 0x6a4430);
      g.add(fpEnv(q, 0.88));
      { const t = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#e8d6b4'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(150,110,70,0.22)'; for (let i = 0; i < w; i += 24) x.fillRect(i, 0, 8, h); }); const wm = M(0xffffff, 0.92, { map: t }); const p = mesh(new THREE.PlaneGeometry(0.31, 0.07), wm, g, -0.205, 0.135, FR.ZB + 0.0065); p.castShadow = false; p.userData.noOutline = true; }          // 条纹墙纸（灶台上方那一段）
      { const cl = fpInk(M(0xf4efe4, 0.9)); const c = mesh(new THREE.BoxGeometry(FR.TW + 0.028, 0.002, FR.TD + 0.01), cl, g, FR.TX, FR.TH + 0.001, FR.TZ); c.castShadow = false; const r = mesh(new THREE.BoxGeometry(FR.TW + 0.03, 0.0022, 0.03), fpInk(M(0xb5652e, 0.85)), g, FR.TX, FR.TH + 0.0015, FR.TZ); r.castShadow = false; }          // 桌布和一条秋天颜色的桌旗
      SX.usWinM = fpGlass(g, 0.2, 0.152, 0.12, 0.09, 0x6a7290, 0x3a3f60, 0.4);          // 窗外：11 月的傍晚
      return fpWrap(fpNoRay(g));
    };
    // ── 东西（各放在一个地方，读到才出来）
    const fpReg = (o, place, x, y, z, s0 = 1) => { o.position.set(x, y, z); o.userData.place = place; o.userData.home = o.position.clone(); o.userData.s0 = s0; o.userData.want = 0; o.userData.k = 0; o.visible = false; o.scale.setScalar(0.001); fpNoRay(o); TH.add(o); SX.props.push(o); return o; };
    const fpShow = (o, on, d = 0) => { const u = o.userData; u.want = on ? 1 : 0; u.wd = d; if (on && !o.visible) { o.visible = true; u.k = u.k ?? 0; } };
    const fpShowTick = (o, dt) => { const u = o.userData; u.k = u.k ?? 0; if (u.wd > 0) { u.wd -= dt; return; } const to = u.want ? 1 : 0; u.k = to > u.k ? Math.min(1, u.k + dt / 0.35) : to < u.k ? Math.max(0, u.k - dt / 0.3) : u.k; o.visible = u.k > 0.005; o.scale.setScalar(Math.max(0.001, (u.k < 1 ? (to ? back(u.k) : ease(u.k)) : 1) * (u.s0 ?? 1))); };
    const fpG = (parts, rough = 0.7, o = {}) => { const g = new THREE.Group(), m = fpProp(parts, rough, o); g.add(m); g.userData.mats = [m.material]; return g; };
    const fpPlate = (q, x, y, z, r, c = 0xf2efe8) => q.push([fpLathe([[0.0001, 0], [r * 0.7, 0], [r * 0.78, 0.0012], [r, 0.0028], [r * 0.98, 0.0032]], 26), fpMx(x, y, z), c]);
    const fpBowlG = (q, x, y, z, r, c = 0xf2efe8, h = 0.62) => q.push([fpLathe([[r * 0.45, 0], [r * 0.5, 0.0012], [r * 0.92, r * h * 0.7], [r, r * h], [r * 0.95, r * h]], 22), fpMx(x, y, z), c], fc(x, y + 0.0007, z, r * 0.47, 0.0014, c));
    // 南瓜派：一圈金黄的派皮边（捏出的波浪），里面平平的橙色南瓜馅；烤好以后馅更深、皮更黄
    const fpPie = (r = 0.03, baked = true) => {
      const g = new THREE.Group(), crustC = baked ? 0xd9a45a : 0xe8d2a8, fillC = baked ? 0xc8662a : 0xe8923a;
      const tin = [[fpLathe([[0.0001, 0], [r * 0.82, 0], [r, r * 0.3], [r * 1.04, r * 0.3]], 32), null, 0xb8bcc0]];
      const crust = [[fpLathe([[r * 0.8, r * 0.04], [r * 0.98, r * 0.28], [r * 1.04, r * 0.36], [r * 0.96, r * 0.4], [r * 0.86, r * 0.3], [r * 0.82, r * 0.12]], 32), null, crustC]];
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; crust.push(fs(Math.cos(a) * r * 0.94, r * 0.37, Math.sin(a) * r * 0.94, r * 0.075, r * 0.06, r * 0.075, crustC)); }
      const pm = fpProp([...tin, ...crust], 0.75); g.add(pm);
      const fm = fpGlowable(fpInk(M(fillC, 0.6))); const fill = mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.8, r * 0.04, 32), fm, g, 0, r * 0.29, 0); fill.castShadow = false; fill.raycast = () => {};
      g.userData.mats = [pm.material, fm]; g.userData.fill = fill; g.userData.fillM = fm; g.userData.crustMats = [pm.material]; g.userData.r = r;
      return g;
    };
    const fpSetPieLevel = (P, k, baked) => { const f = P.userData.fill, r = P.userData.r; f.visible = k > 0.02; f.scale.set(1, Math.max(0.05, k), 1); f.position.y = r * (0.1 + 0.19 * k); if (baked != null) { P.userData.fillM.color.copy(FPTMP.set(0xe8923a).lerp(FPTMP2.set(0xc05a24), baked)); P.userData.fillM.userData.base?.copy(P.userData.fillM.color); P.userData.crustMats[0].color.setRGB(1, 1, 1).lerp(FPTMP.setRGB(1.06, 0.95, 0.78), baked); } };
    // 碗（里面的东西会变：蛋黄色 → 南瓜橙；多少会变）
    const fpMixBowl = () => {
      const g = new THREE.Group(), q = []; fpBowlG(q, 0, 0, 0, 0.022, 0xe9edf0, 0.7); const bm = fpProp(q, 0.5); g.add(bm);
      const cm = fpGlowable(fpInk(M(0xf0c84a, 0.55))); const c = mesh(new THREE.CylinderGeometry(0.0185, 0.012, 0.004, 24), cm, g, 0, 0.006, 0); c.castShadow = false; c.visible = false;
      g.userData.mats = [bm.material, cm]; g.userData.content = c; g.userData.cm = cm; g.userData.lvl = 0; return g;
    };
    const fpBowlLevel = (B, k) => { const c = B.userData.content; B.userData.lvl = k; c.visible = k > 0.03; c.position.y = 0.003 + 0.011 * k; const s = 0.6 + 0.4 * k; c.scale.set(s, 1, s); };
    const fpEggs = () => fpG([...(() => { const q = []; fpPlate(q, 0, 0, 0, 0.018, 0xe4e0d6); return q; })(), fs(-0.007, 0.007, -0.002, 0.0055, 0.0072, 0.0055, 0xf3ead8), fs(0.006, 0.007, -0.004, 0.0055, 0.0072, 0.0055, 0xeedfc4), fs(0.0, 0.007, 0.007, 0.0055, 0.0072, 0.0055, 0xf3ead8)], 0.5);
    const fpShells = () => fpG([...(() => { const q = []; fpPlate(q, 0, 0, 0, 0.018, 0xe4e0d6); return q; })(), [new THREE.SphereGeometry(0.0055, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), fpMx(-0.006, 0.006, 0, 0.3), 0xf3ead8], [new THREE.SphereGeometry(0.0055, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), fpMx(0.006, 0.006, 0.003, -0.4), 0xeedfc4]], 0.5);
    const fpWhisk = () => { const q = [fc(0, 0.014, 0, 0.0016, 0.026, 0x6a5a4a)]; for (let i = 0; i < 4; i++) q.push([new THREE.TorusGeometry(0.0065, 0.0004, 4, 16), fpMx(0, -0.004, 0, 0, i * Math.PI / 4, 0, 0.6, 1.4, 1), 0xb8bcc0]); return fpG(q, 0.4); };
    const fpSugar = () => fpG([fc(0, 0.011, 0, 0.0095, 0.022, 0xe9edf0), fc(0, 0.0235, 0, 0.0098, 0.003, 0x9aa8b4), fs(0, 0.019, 0, 0.0085, 0.003, 0.0085, 0xfbfaf6)], 0.4);
    const fpCinnamon = () => { const q = []; fpPlate(q, 0, 0, 0, 0.017, 0xe4e0d6); q.push(fc(0, 0.0008, 0, 0.0165, 0.0016, 0xe4e0d6)); for (const [x, z, ry] of [[-0.006, 0, 0.25], [0.001, 0.005, -0.12], [0.007, -0.004, 0.45]]) q.push([new THREE.CylinderGeometry(0.0034, 0.0034, 0.034, 12, 1, true, 0, Math.PI * 1.65), fpMx(x, 0.0042, z, Math.PI / 2, ry, 0), 0x8a4a24], fc(x, 0.0042, z, 0.0019, 0.034, 0x6a3416, Math.PI / 2, 0)); const g = fpG(q, 0.8); g.children[0].material.side = THREE.DoubleSide; return g; };          // 肉桂：卷起来的棕色树皮条，放在小碟子上
    const fpSalt = () => fpG([fc(0, 0.01, 0, 0.0055, 0.02, 0xeceee8), fs(0, 0.0205, 0, 0.0056, 0.004, 0.0056, 0xb8bcc0)], 0.4);
    const fpPumpkin = (r = 0.013) => { const geo = new THREE.SphereGeometry(r, 24, 14), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.08 * Math.cos(a * 8); p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, y * 0.72); } geo.computeVertexNormals(); return fpG([[geo, fpMx(0, r * 0.72, 0), 0xe0802c], fc(0, r * 1.5, 0, r * 0.12, r * 0.4, 0x5a6a34, 0.2, 0.1)], 0.7); };
    const fpPuree = () => { const q = []; fpBowlG(q, 0.0, 0, 0, 0.012, 0xd8d0c0, 0.6); q.push(fs(0, 0.006, 0, 0.0105, 0.003, 0.0105, 0xd8782a)); return fpG(q, 0.6); };
    const fpCream = () => fpG([[fpLathe([[0.0001, 0], [0.007, 0], [0.008, 0.016], [0.0066, 0.022], [0.0075, 0.024]], 18), null, 0xf4f2ec], fs(0.0095, 0.014, 0, 0.0035, 0.006, 0.0015, 0xf4f2ec)], 0.4);
    const fpOvenDoor = () => {          // 烤箱门（下沿是合页，往前放下来）；门里一块黑的炉膛，烤的时候门上的玻璃透出橙色的光
      const g = new THREE.Group(), cav = M(0x1e1a18, 0.9, { emissive: new THREE.Color(0xff8a30), emissiveIntensity: 0 }); const c = mesh(new THREE.PlaneGeometry(FPOV.w - 0.006, FPOV.h - 0.006), cav, g, 0, FPOV.h / 2, 0.0006); c.castShadow = false; c.userData.noOutline = true;
      const door = new THREE.Group(); g.add(door);
      const dm = fpProp([fb(0, FPOV.h / 2, 0.002, FPOV.w, FPOV.h, 0.004, 0x2e3034), fb(0, FPOV.h - 0.006, 0.006, FPOV.w * 0.7, 0.003, 0.004, 0xb8bcc0)], 0.45); door.add(dm);
      const gm = M(0x3a3430, 0.3, { emissive: new THREE.Color(0xff8a30), emissiveIntensity: 0 }); const gl = mesh(new THREE.PlaneGeometry(FPOV.w * 0.66, FPOV.h * 0.42), gm, door, 0, FPOV.h * 0.42, 0.0042); gl.castShadow = false; gl.userData.noOutline = true;
      g.userData.mats = [dm.material, gm]; g.userData.door = door; g.userData.glowMs = [cav, gm]; return g;
    };
    const fpRack = () => { const q = [fb(0, 0.006, 0, 0.07, 0.001, 0.07, 0x9aa0a6)]; for (let i = -3; i <= 3; i++) q.push(fb(i * 0.0105, 0.0065, 0, 0.0012, 0.0012, 0.068, 0x8a9096), fb(0, 0.0065, i * 0.0105, 0.068, 0.0012, 0.0012, 0x8a9096)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(fb(sx * 0.032, 0.003, sz * 0.032, 0.002, 0.006, 0.002, 0x8a9096)); return fpG(q, 0.4); };
    const fpPot = () => { const q = [fc(0, 0.012, 0, 0.02, 0.024, 0x5a6470), fc(0, 0.0245, 0, 0.0205, 0.002, 0x4a525c)]; for (const s of [-1, 1]) q.push(fb(s * 0.024, 0.02, 0, 0.008, 0.003, 0.004, 0x3a4048)); q.push(fs(0, 0.022, 0, 0.018, 0.003, 0.018, 0xb0743a)); return fpG(q, 0.5); };          // 一锅炖菜
    const fpDishes = () => {          // 饭桌上一家人的饭：中间一锅炖菜、一盘青菜、一盘鱼；每人一碗饭
      const q = []; const y = 0;
      q.push(fc(0, y + 0.01, 0, 0.022, 0.02, 0x5a6470), fs(0, y + 0.02, 0, 0.02, 0.003, 0.02, 0xb0743a));
      fpPlate(q, -0.05, y, 0.022, 0.02); q.push(fs(-0.05, y + 0.004, 0.022, 0.015, 0.004, 0.013, 0x6a9a48));
      fpPlate(q, 0.05, y, 0.022, 0.022); q.push(fs(0.05, y + 0.005, 0.022, 0.016, 0.004, 0.007, 0xc8b8a0), [FPCONE, fpMx(0.068, y + 0.005, 0.022, 0, 0, Math.PI / 2, 0.006, 0.01, 0.004), 0xc8b8a0]);
      for (const [x, z] of [[-0.045, -0.035], [0.047, -0.035], [0.088, 0.0], [-0.088, 0.0]]) { fpBowlG(q, x, y, z, 0.011, 0xf2efe8, 0.6); q.push(fs(x, y + 0.006, z, 0.009, 0.003, 0.009, 0xfbf9f2)); }
      const g = fpG(q, 0.6); return g;
    };
    const fpSushi = () => { const q = [fb(0, 0.002, 0, 0.05, 0.004, 0.026, 0x9a7048)]; for (let i = 0; i < 4; i++) { const x = -0.018 + i * 0.012; q.push(fc(x, 0.0075, 0, 0.005, 0.007, 0x1e2a22), fc(x, 0.0076, 0, 0.0042, 0.0072, 0xf6f4ee), fc(x, 0.0115, 0, 0.0022, 0.0006, 0xe8743a)); } return fpG(q, 0.6); };          // 寿司（日本）：木板上一排紫菜卷
    const fpSpaghetti = () => { const q = []; fpPlate(q, 0, 0, 0, 0.02); const rr = fpRand(3); for (let i = 0; i < 9; i++) q.push([new THREE.TorusGeometry(0.008 + rr() * 0.004, 0.0011, 4, 20), fpMx((rr() - 0.5) * 0.008, 0.004 + rr() * 0.003, (rr() - 0.5) * 0.008, Math.PI / 2 + (rr() - 0.5) * 0.6, rr() * 3, 0), 0xe8cf7a]); q.push(fs(0, 0.008, 0, 0.007, 0.0035, 0.007, 0xb8402a)); return fpG(q, 0.6); };          // 意大利面（意大利）：一盘面、上面一勺番茄酱
    const fpTacos = () => { const q = []; fpPlate(q, 0, 0, 0, 0.02); for (const [x, ry] of [[-0.007, 0.2], [0.007, -0.2]]) q.push([new THREE.CylinderGeometry(0.011, 0.011, 0.006, 20, 1, true, 0, Math.PI), fpMx(x, 0.009, 0, 0, ry, Math.PI / 2), 0xe8c87a], fs(x, 0.008, 0, 0.003, 0.006, 0.009, 0x7a9a48), fs(x, 0.011, 0.002, 0.0025, 0.003, 0.007, 0xb8402a)); const g = fpG(q, 0.7); g.children[0].material.side = THREE.DoubleSide; return g; };          // 墨西哥卷饼（墨西哥）：对折的玉米饼夹着菜和番茄
    const fpTurkey = () => { const q = []; fpPlate(q, 0, 0, 0, 0.032, 0xeeeae0); q.push(fs(0, 0.016, 0, 0.022, 0.016, 0.017, 0xb8743a), fs(0.016, 0.012, 0.012, 0.007, 0.006, 0.012, 0xb06a32, 0, 0.5), fs(0.016, 0.012, -0.012, 0.007, 0.006, 0.012, 0xb06a32, 0, -0.5), fc(0.026, 0.012, 0.016, 0.0018, 0.008, 0xf2ece0, 0, Math.PI / 2.4), fc(0.026, 0.012, -0.016, 0.0018, 0.008, 0xf2ece0, 0, Math.PI / 2.4)); for (let i = 0; i < 6; i++) q.push(fs(Math.cos(i) * 0.026, 0.006, Math.sin(i) * 0.026, 0.004, 0.004, 0.004, i % 2 ? 0x6a8a3a : 0xc8502a)); return fpG(q, 0.6); };          // 烤火鸡（感恩节的饭桌）
    const fpSides = () => { const q = []; fpBowlG(q, -0.06, 0, 0.0, 0.012, 0xeeeae0); q.push(fs(-0.06, 0.006, 0, 0.01, 0.004, 0.01, 0xf0e6c8)); fpBowlG(q, 0.065, 0, 0.0, 0.011, 0xeeeae0); q.push(fs(0.065, 0.006, 0, 0.009, 0.004, 0.009, 0x9a2a34)); for (const x of [-0.03, 0.03]) q.push(fc(x, 0.004, -0.03, 0.004, 0.008, 0xc8a870), fc(x, 0.02, -0.03, 0.0025, 0.026, 0xf2ece0)); return fpG(q, 0.6); };          // 土豆泥、蔓越莓酱、两支蜡烛
    const fpSuitcase = () => fpG([fb(0, 0.03, 0, 0.05, 0.06, 0.018, 0x6a5a48), fb(0, 0.064, 0, 0.018, 0.004, 0.004, 0x3a302a), fb(0, 0.03, 0.0095, 0.048, 0.004, 0.001, 0x8a7a64), fb(0.04, 0.008, 0, 0.026, 0.016, 0.02, 0x3a5a7a), fb(0.04, 0.019, 0, 0.026, 0.004, 0.02, 0x8a3a32)], 0.7);          // 一只旧皮箱、两本书（大学生）
    const fpCalendar = () => {          // 月历：11 月一页（只有数字），第四个星期四圈出来（那一年的感恩节）；按 11 月 1 日是星期四排，第四个星期四是 22 日
      const t = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a5a2e'; x.fillRect(0, 0, w, 56); x.fillStyle = '#f6f2e8'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('11', w / 2, 43);
        x.fillStyle = '#3a3634'; x.font = '18px sans-serif'; const c = w / 7, r0 = 84; let d = 1; for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) { if (row === 0 && col < 4) continue; if (d > 30) break; x.fillText(String(d), c * col + c / 2, r0 + row * 34); if (col === 4 && d === 22) { x.strokeStyle = '#c8502a'; x.lineWidth = 4; x.beginPath(); x.arc(c * col + c / 2, r0 + row * 34 - 6, 15, 0, 7); x.stroke(); } d++; } });
      const g = new THREE.Group(), m = fpGlowable(fpInk(M(0xffffff, 0.9, { map: t }))); m.userData.inkKeepTextures = true; const p = mesh(new THREE.PlaneGeometry(0.05, 0.05), m, g, 0, 0, 0); p.castShadow = false; g.userData.mats = [m]; return g;
    };
    const fpFlagUS = () => {          // 窗外一根旗杆上的美国国旗（13 道红白条、左上角蓝底白星）
      const t = canvasTex(190, 100, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f2ee' : '#b22234'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w * 0.4, h * 7 / 13); x.fillStyle = '#f4f2ee'; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { x.beginPath(); x.arc(6 + c * 12 + (r % 2) * 6, 6 + r * 10, 1.8, 0, 7); x.fill(); } });
      const g = new THREE.Group(), pm = fpProp([fc(0, 0.05, 0, 0.0012, 0.1, 0xdedad2)], 0.5); g.add(pm); const m = fpGlowable(fpInk(M(0xffffff, 0.8, { map: t, side: THREE.DoubleSide }))); m.userData.inkKeepTextures = true; const f = mesh(new THREE.PlaneGeometry(0.054, 0.0284), m, g, 0.028, 0.086, 0); f.castShadow = false; g.userData.mats = [pm.material, m]; return g;
    };
    const fpClock = () => {          // 墙上的钟：烤 40 到 50 分钟、放凉至少一小时，指针真的走过去
      const g = new THREE.Group(), cf = fpProp([fc(0, 0, 0, 0.022, 0.004, 0x2f3338, Math.PI / 2), fc(0, 0, 0.0021, 0.019, 0.001, 0xf6f3ea, Math.PI / 2), ...Array.from({ length: 12 }, (_, i) => fb(Math.sin(i * Math.PI / 6) * 0.015, Math.cos(i * Math.PI / 6) * 0.015, 0.003, 0.0012, i % 3 ? 0.002 : 0.004, 0.0006, 0x3b3f46, 0, 0, -i * Math.PI / 6))], 0.6); g.add(cf);
      const hand = (L, w) => { const h = new THREE.Group(); h.position.z = 0.0034; g.add(h); const m = mesh(new THREE.BoxGeometry(w, L, 0.0008), fpInk(M(0x24272c, 0.6)), h, 0, L / 2 - 0.002, 0); m.castShadow = false; return h; };
      g.userData.hourH = hand(0.01, 0.0022); g.userData.minH = hand(0.0145, 0.0014); g.userData.mats = [cf.material]; return g;
    };
    const fpRecipeBook = () => fpG([fb(-0.012, 0.0015, 0, 0.024, 0.003, 0.032, 0xf4efe2, 0, 0, 0.06), fb(0.012, 0.0015, 0, 0.024, 0.003, 0.032, 0xf4efe2, 0, 0, -0.06), fb(0, 0.0005, 0, 0.05, 0.001, 0.034, 0x7a4a2e), fb(-0.012, 0.0032, -0.004, 0.016, 0.0003, 0.012, 0xc8b89a), fb(0.012, 0.0032, 0.004, 0.016, 0.0003, 0.01, 0xd89a5a)], 0.8);          // 一本打开的菜谱（新学的菜）
    const fpMitts = () => fpG([fs(-0.008, 0, 0, 0.007, 0.004, 0.01, 0x8a9aaa), fs(0.008, 0, 0, 0.007, 0.004, 0.01, 0x8a9aaa)], 0.9);
    // ── 奶奶的相框：一只小小的立体相框，里面是奶奶（同一个人物，缩小），挂在现在家里的后墙上
    const fpPhoto = () => { const g = new THREE.Group(), q = [fb(0, 0.038, -0.004, 0.062, 0.076, 0.004, 0xd8ccb8), fb(0, 0.074, 0.003, 0.068, 0.007, 0.014, 0x7a5a3c), fb(0, 0.002, 0.003, 0.068, 0.007, 0.014, 0x7a5a3c), fb(-0.031, 0.038, 0.003, 0.007, 0.072, 0.014, 0x7a5a3c), fb(0.031, 0.038, 0.003, 0.007, 0.072, 0.014, 0x7a5a3c), fb(0, 0.014, 0.009, 0.056, 0.02, 0.002, 0x7a5a3c)]; const fm = fpProp(q, 0.7); g.add(fm); g.userData.mats = [fm.material]; return g; };
    // ── 香气：暖金色的一缕（能亮的实体），和漫满屋子的一团团暖光
    // 香气是一条软软的、两边虚的光带（像热气），始终正对着镜头；沿着它画出来，光带里的纹路慢慢往上流
    const FPVIEW = fpV(0, 0.6, 0.8).normalize();
    const FPRIB = canvasTex(64, 256, (x, w, h) => { const id = x.createImageData(w, h), d = id.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / (w - 1), v = j / h, edge = Math.pow(Math.sin(Math.PI * u), 1.6), streak = 0.72 + 0.28 * Math.sin(v * Math.PI * 6 + Math.sin(u * 9) * 0.8), k = (j * w + i) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = 255 * edge * streak; } x.putImageData(id, 0, 0); });
    FPRIB.wrapT = THREE.RepeatWrapping;
    const fpWispMat = () => { const t = FPRIB.clone(); t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; const m = new THREE.MeshStandardMaterial({ color: 0xffe0a0, map: t, emissive: new THREE.Color(0xffb040), emissiveIntensity: 1.0, roughness: 1, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); m.userData.base = m.color.clone(); m.userData.inkKeepTextures = true; return m; };
    const fpWisp = (pts, w0 = 0.014, seg = 120) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => fpV(...p)), false, 'catmullrom', 0.5), pos = new Float32Array((seg + 1) * 6), nor = new Float32Array((seg + 1) * 6), uv = new Float32Array((seg + 1) * 4), idx = [], side = fpV(0, 0, 0);
      for (let i = 0; i <= seg; i++) { const k = i / seg, p = curve.getPointAt(k), t = curve.getTangentAt(k); side.crossVectors(t, FPVIEW); if (side.lengthSq() < 1e-6) side.set(1, 0, 0); side.normalize(); const w = w0 * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.08))) * (0.85 + 0.15 * Math.sin(k * 19)) / 2;
        pos.set([p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w], i * 6); nor.set([FPVIEW.x, FPVIEW.y, FPVIEW.z, FPVIEW.x, FPVIEW.y, FPVIEW.z], i * 6); uv.set([0, k * 3, 1, k * 3], i * 4); if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeBoundingSphere();
      const m = fpWispMat(), me = new THREE.Mesh(geo, m); me.castShadow = false; me.receiveShadow = false; me.raycast = () => {}; me.userData.noFrame = true; me.userData.noOutline = true; me.renderOrder = 4;
      const g = new THREE.Group(); g.add(me); g.visible = false; TH.add(g);
      const W = { g, me, m, total: idx.length, k: 0, to: 0, op: 0, opTo: 0, ph: SX.wisps.length * 1.7 }; geo.setDrawRange(0, 0); SX.wisps.push(W); return W;
    };
    const fpWispOn = (W, on, o = {}) => { W.to = on ? 1 : W.to; W.opTo = on ? (o.op ?? 0.85) : 0; if (on) W.g.visible = true; if (o.k0 != null) W.k = o.k0; };
    const FPHAZE = { n: 30, s: [] };
    const fpHaze = () => { const rr = fpRand(31); for (let i = 0; i < FPHAZE.n; i++) { const s = glowHalo(0.07, 0xffc060, 0); s.visible = false; TH.add(s); s.userData.tg = fpV(fpL(-0.38, 0.38, rr()), fpL(0.03, 0.22, rr()), fpL(-0.22, 0.16, rr())); s.userData.ph = rr() * 6.28; s.userData.dl = rr() * 0.35; s.userData.sz = 0.7 + rr() * 0.8; FPHAZE.s.push(s); } };
    // 一次香味交接：香气从 src 漫开，满了以后（at 秒）屋子在里面换，再慢慢散开
    const fpAroma = (src, swap, o = {}) => { SX.ar = { t: 0, src: src.clone(), swap, at: o.at ?? 0.75, hold: o.hold ?? 0.55, op: o.op ?? 1, done: false }; };
    // ── 人
    const fpPerson = (o = {}) => {
      const H = o.H ?? 0.17, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; fpGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c3a0, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), sleeve = o.sleeve != null ? mk(o.sleeve, 0.85) : top;
      const thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin: thigh, foot: shoe, torso: top, upper: sleeve, fore: sleeve, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.skinM = skin; P.topM = top; P.hairM = hair;
      hairCap(P, hair, 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } if (o.tie != null) { const tm = mk(o.tie, 0.6); const t = mesh(new THREE.TorusGeometry(0.014 * H, 0.005 * H, 6, 14), tm, tl, 0, 0.004 * H, 0.002 * H); t.rotation.x = Math.PI / 2 - 0.3; } }
      if (o.bun) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 14, 10), hair, P.head, 0, 0.042 * H, -0.046 * H); b.scale.set(1, 0.9, 0.9); }          // 脑后挽起的发髻
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      if (o.curls) for (const [x, y, z] of [[-0.045, -0.01, -0.02], [0.045, -0.01, -0.02], [0, 0.0, -0.05], [-0.03, 0.035, -0.035], [0.03, 0.035, -0.035]]) mesh(new THREE.SphereGeometry(0.026 * H, 10, 8), hair, P.head, x * H, y * H, z * H);
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.05 * H, 0.034 * H); f.scale.set(1.9, 0.5, 1.0); if (o.part) f.scale.set(1.6, 0.42, 0.8); }          // 刘海
      if (o.beard != null) { const bm = mk(o.beard, 0.9); const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), bm, P.head, 0, -0.014 * H, 0.016 * H); b.scale.set(1.05, 1.1, 1.05); }
      if (o.apron != null) { const am = mk(o.apron, 0.85); am.side = THREE.DoubleSide; P.apron = mesh(new THREE.CylinderGeometry(0.074 * H, 0.084 * H, 0.27 * H, 14, 1, true, -0.95, 1.9), am, P.spine, 0, 0.1 * H, 0.002 * H); P.apron.scale.z = 0.8; P.apron.visible = o.apronOn !== false; }          // 围裙：顺着身子前面弯过来的一片
      if (o.skirt != null) { const sm = mk(o.skirt, 0.85); sm.side = THREE.DoubleSide; const sk = mesh(new THREE.CylinderGeometry(0.06 * H, 0.09 * H, 0.26 * H, 18, 1, true), sm, P.hips, 0, -0.1 * H, 0); sk.scale.z = 0.78; }
      if (o.scarf != null) { const sc = mk(o.scarf, 0.85); P.scarf = mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 8, 18), sc, P.spine, 0, 0.31 * H, 0.004 * H); P.scarf.rotation.x = Math.PI / 2; P.scarf.visible = false; }
      if (o.glasses) { const gm = mk(0x6a4a32, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.0125 * H, 0.0014 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }          /* 细细的棕色镜框：粗黑的圆框在暖光里像两个黑眼窝，吓人 */
      P.root.visible = false; P.root.scale.setScalar(0.001); (o.parent || TH).add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = FY; P.seat = 0; if (!o.parent) SX.all.push(P); return P;
    };
    const fpIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const fpOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const fpPut = (F, x, z, face, d = 0) => { F.root.position.set(x, F.baseY, z); F.mv = null; if (F.walkOn) { F.walkOn = null; if (F.pzKeep) poseSet(F, F.pzKeep); F.pzKeep = null; } if (face != null) F.root.rotation.y = face; F.yaw = null; if (!F.root.visible || F.pop?.out) fpIn(F, d); };
    const fpWalk = (F, pts, dur, d = 0, face = null) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => fpV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face }; };
    const fpSit = (F, on) => { F.chair = on ? 1 : 0; F.seat = on ? FR.SEAT : 0; poseSet(F, on ? { sit: 1 } : {}); };
    const fpSeatAt = (F, k, d = 0) => { const [x, z, y] = FPSEAT[k]; fpPut(F, x, z, y, d); fpSit(F, 1); };
    const fpSeq = (items) => { SX.seqs.push({ t: 0, items: items.map((x) => ({ ...x })) }); };          // 一串跟着时间走的小动作（快进、拨时间时也一样走）
    const fpPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const fpGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const fpSkin = (F) => F.mats.filter((m) => m !== F.faceM);
    const fpTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy - (F.chair ? 0.06 : 0), 0);
    const fpHand = (F, i = 1) => { F.root.updateMatrixWorld(true); return toTH(F.hand[i], 0, -0.022 * F.H, 0.004 * F.H); };
    // 手伸到一点（TH 坐标）：每帧在动作库之后叠上去
    const fpIK = (F, list) => { F.ik = list; };
    const fpMove = (o, pts, dur, d = 0, o2 = {}) => { const P = [o.position.clone(), ...pts.map((p) => (p.isVector3 ? p.clone() : fpV(...p)))]; SX.moves = SX.moves.filter((m) => m.o !== o); SX.moves.push({ o, P, t: -d / dur, dur, rot: o2.rot, r0: o.rotation.clone(), end: o2.end, arc: o2.arc ?? 0 }); };
    const fpPourStream = () => { const m = fpGlowable(fpInk(M(0xe8923a, 0.6))); const s = mesh(new THREE.CylinderGeometry(0.0016, 0.0024, 1, 8), m, TH, 0, 0, 0); s.visible = false; s.castShadow = false; s.userData.noOutline = true; return s; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const FPPLACE = { now: ['gnow', 'now'], gma: ['ggma', 'gma'], us: ['gus', 'us'] };
    const buildMore = () => {
      frameBox('stage', 0.0, 0.1, -0.05, 0.76, 0.2, 0.36, TH); frameBox('stageC', 0.0, 0.1, 0.02, 0.76, 0.2, 0.52, TH);
      const pc = (SX.pc = {});
      pc.gnow = piece(fpNowGround(), 0, 0, false); pc.now = piece(fpNowSet(), 0, 0, false);
      pc.ggma = piece(fpGmaGround(), 0, 0, false); pc.gma = piece(fpGmaSet(), 0, 0, false);
      pc.gus = piece(fpUsGround(), 0, 0, false); pc.us = piece(fpUsSet(), 0, 0, false);
      const T = FR.TOP, TT = FR.TTOP;
      // 现在的家
      SX.pot = fpReg(fpPot(), 'now', -0.27, T + 0.0014, FR.ZB + 0.04);
      SX.dishes = fpReg(fpDishes(), 'now', FR.TX, TT + 0.001, FR.TZ);
      SX.photo = fpReg(fpPhoto(), 'now', 0.075, 0.112, FR.ZB + 0.012);
      SX.clock = fpReg(fpClock(), 'now', FPOV.x + 0.02, 0.165, FR.ZB + 0.008);
      SX.eggs = fpReg(fpEggs(), 'now', FR.ST[0] - 0.008, T, FR.ISZ - 0.012);
      SX.whisk = fpReg(fpWhisk(), 'now', FR.ST[0] + 0.03, T + 0.002, FR.ISZ + 0.01); SX.whisk.rotation.z = Math.PI / 2 - 0.2;
      SX.sugar = fpReg(fpSugar(), 'now', FR.ST[1] - 0.047, T, FR.ISZ - 0.019);
      SX.cinn = fpReg(fpCinnamon(), 'now', FR.ST[1] - 0.0175, T + 0.005, FR.ISZ - 0.021);          // 案台面比台位高度高 5 毫米：碟子要抬上去才看得见
      SX.salt = fpReg(fpSalt(), 'now', FR.ST[1] + 0.008, T, FR.ISZ - 0.02);
      SX.pumpkin = fpReg(fpPuree(), 'now', FR.ST[1] + 0.0285, T, FR.ISZ - 0.019);
      SX.cream = fpReg(fpCream(), 'now', FR.ST[1] + 0.05, T, FR.ISZ - 0.017);
      SX.crust = fpReg(fpPie(0.026, false), 'now', FR.ST[2] + 0.006, T, FR.ISZ + 0.004);
      SX.bowl = fpReg(fpMixBowl(), 'now', FR.ST[0] + 0.006, T, FR.ISZ + 0.006);
      SX.shells = fpReg(fpShells(), 'now', FR.ST[0] - 0.008, T, FR.ISZ - 0.012);
      SX.ovenCt = fpReg(fpOvenDoor(), 'now', FPOV.x, FPOV.y, FPOV.z);
      SX.rack = fpReg(fpRack(), 'now', FR.ST[4] + 0.006, T, FR.ISZ + 0.002);
      SX.mitts = fpReg(fpMitts(), 'now', FR.ST[4] + 0.03, T + 0.003, FR.ISZ - 0.022);
      SX.book = fpReg(fpRecipeBook(), 'now', FR.ST[1], T + 0.001, FR.ISZ + 0.004);
      SX.sushiN = fpReg(fpSushi(), 'now', FR.TX - 0.05, TT + 0.001, FR.TZ + 0.03);
      SX.pastaN = fpReg(fpSpaghetti(), 'now', FR.TX + 0.052, TT + 0.001, FR.TZ + 0.03);
      SX.stream = fpPourStream();
      SX.steamS = Array.from({ length: 5 }, () => { const s = glowHalo(0.03, 0xf4f2ee, 0); s.visible = false; TH.add(s); return s; });          // 饭菜、刚出炉的派上冒的白气
      // 奶奶的厨房
      SX.gpie = fpReg(fpPie(0.03, true), 'gma', FR.TX, TT + 0.0015, FR.TZ);
      SX.gcinn = fpReg(fpCinnamon(), 'gma', FR.TX + 0.045, TT + 0.0015, FR.TZ - 0.03);
      SX.slice = fpReg(fpG((() => { const q = []; fpPlate(q, 0, 0, 0, 0.014); q.push([new THREE.CylinderGeometry(0.012, 0.012, 0.007, 12, 1, false, 0, 0.9), fpMx(0, 0.0045, 0, 0, -0.45 - Math.PI / 2, 0), 0xc8662a], [new THREE.CylinderGeometry(0.0123, 0.0123, 0.007, 12, 1, true, 0, 0.9), fpMx(0, 0.0045, 0, 0, -0.45 - Math.PI / 2, 0), 0xd9a45a]); return q; })(), 0.6), 'gma', FR.TX - 0.05, TT + 0.0015, FR.TZ + 0.02);
      SX.gbowl = fpReg(fpMixBowl(), 'gma', 0, 0, 0); SX.gcrust = fpReg(fpPie(0.026, false), 'gma', 0, 0, 0);
      SX.sushiG = fpReg(fpSushi(), 'gma', FR.TX - 0.035, TT + 0.0015, FR.TZ + 0.035); SX.pastaG = fpReg(fpSpaghetti(), 'gma', FR.TX + 0.04, TT + 0.0015, FR.TZ + 0.03); SX.tacosG = fpReg(fpTacos(), 'gma', FR.TX + 0.0, TT + 0.0015, FR.TZ - 0.04);
      // 寄宿家庭
      SX.turkey = fpReg(fpTurkey(), 'us', FR.TX, TT + 0.0015, FR.TZ + 0.005);
      SX.sides = fpReg(fpSides(), 'us', FR.TX, TT + 0.0015, FR.TZ + 0.006);
      SX.cal = fpReg(fpCalendar(), 'us', 0.04, 0.15, FR.ZB + 0.008);
      SX.flag = fpReg(fpFlagUS(), 'us', 0.17, 0.08, FR.ZB - 0.03);
      SX.suit = fpReg(fpSuitcase(), 'us', 0.035, FY, -0.115); SX.suit.rotation.y = 0.3;
      SX.ubowl = fpReg(fpMixBowl(), 'us', 0, 0, 0); SX.ucrust = fpReg(fpPie(0.026, false), 'us', 0, 0, 0);
      // 我做的那只派（食谱里一步步做出来，最后端上饭桌）
      SX.pie = fpReg(fpPie(0.026, false), 'now', FR.ST[2] + 0.006, T, FR.ISZ + 0.004); SX.pie.userData.s0 = 1;
      // 人
      SX.me = fpPerson({ H: 0.165, girl: true, tail: true, tie: 0xe8892c, top: 0xd6b25c, pants: 0x3d4a66, hair: 0x1c1410, apron: 0x7d8fa6, apronOn: false });
      SX.meKid = fpPerson({ H: 0.118, girl: true, tail: true, tie: 0xe8892c, top: 0xd6b25c, pants: 0x5a4a66, hair: 0x1c1410, scarf: 0xa8403a });
      SX.mum = fpPerson({ H: 0.178, girl: true, bob: true, top: 0x8a9a7a, pants: 0x4a4f5c, hair: 0x2a1c14 });
      SX.dad = fpPerson({ H: 0.19, top: 0x5f6f86, pants: 0x3a3f4a, hair: 0x18120f, glasses: true });
      SX.bro = fpPerson({ H: 0.128, top: 0x6a8fb0, pants: 0x4a4f5c, hair: 0x18120f });
      SX.gma = fpPerson({ H: 0.166, girl: true, bun: true, top: 0x3f6f6a, pants: 0x5a4a44, hair: 0xbdb8b0, apron: 0xe9e2d2, skin: 0xe6bf9e });          // 奶奶不戴眼镜：香气的暖光里脸会被洗白，眼镜框就成了两个空眼窝
      SX.gmaY = fpPerson({ H: 0.172, girl: true, bun: true, top: 0x3f6f6a, pants: 0x3a3e4a, hair: 0x1c1410 });
      SX.hostess = fpPerson({ H: 0.178, girl: true, curls: true, top: 0x9a5a5a, skirt: 0x6a4a4a, pants: 0x6a4a4a, hair: 0x8a5a3a, apron: 0xf0ece2, skin: 0xf0cdb2 });
      SX.hostDad = fpPerson({ H: 0.192, top: 0x7a6a50, pants: 0x3a3f4a, hair: 0x6a4a30, beard: 0x6a4a30, skin: 0xf0cdb2 });
      SX.fr1 = fpPerson({ H: 0.172, girl: true, tail: true, top: 0x7a8ab0, pants: 0x4a4f5c, hair: 0xd8c070, skin: 0xf2d2ba });
      SX.fr2 = fpPerson({ H: 0.184, top: 0xb07a4a, pants: 0x3a3f4a, hair: 0x141010, skin: 0x7a5236 });
      // 相框里的奶奶（同一个人物缩小，站在相框里）
      { const mini = fpPerson({ parent: SX.photo, H: 0.064, girl: true, bun: true, top: 0x3f6f6a, pants: 0x5a4a44, hair: 0xbdb8b0, skin: 0xe6bf9e, face: 'smile' }); mini.root.visible = true; mini.root.scale.setScalar(1); mini.root.position.set(0, 0.004, 0.0); SX.photo.userData.mats.push(...fpSkin(mini)); SX.mini = mini; }
      fpHaze();
      SX.stool = fpReg(fpG([fb(0, 0.026, 0, 0.05, 0.005, 0.032, 0xb08458), fb(-0.02, 0.012, 0, 0.005, 0.024, 0.03, 0x8a6440), fb(0.02, 0.012, 0, 0.005, 0.024, 0.03, 0x8a6440)], 0.8), 'gma', FR.ST[1] + 0.03, FY, FR.COOK);          // 小板凳：小时候的我踩在上面才够得着案台
      SX.gbook = fpReg(fpRecipeBook(), 'gma', FR.ISX - 0.01, FR.TOP + 0.001, FR.ISZ + 0.008);          // 奶奶的菜谱（学做别国的菜）
      { const lm = new THREE.MeshStandardMaterial({ color: 0xd8742c, roughness: 0.8, side: THREE.DoubleSide, transparent: true }); lm.userData.base = lm.color.clone(); const rr = fpRand(41); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.CircleGeometry(0.0045, 5), lm, SX.pc.gma.g.children[0], 0, 0, 0); l.scale.set(1, 0.6, 1); l.castShadow = false; l.userData.noOutline = true; l.userData.ph = rr() * 6; l.userData.x0 = -0.08 + rr() * 0.1; l.userData.x = l.userData.x0; l.userData.y = 0.1 + rr() * 0.1; l.userData.v = 0.7 + rr() * 0.6; l.visible = false; SX.leaves.push(l); } }          // 窗外飘落的叶子
      { const Me = SX.me, H = Me.H, mm = fpInk(M(0x8a9aaa, 0.9)); Me.mittM = [0, 1].map((i) => { const m = mesh(new THREE.SphereGeometry(0.026 * H, 10, 8), mm, Me.hand[i], 0, -0.018 * H, 0); m.scale.set(1.1, 1.6, 0.9); m.visible = false; return m; }); Me.mats.push(mm); fpGlowable(mm);          // 隔热手套
        const sm = fpInk(M(0x8a4a24, 0.8)); const st = mesh(new THREE.CylinderGeometry(0.004 * H * 1.2, 0.004 * H * 1.2, 0.1 * H, 8), sm, Me.hand[1], 0, -0.03 * H, 0.02 * H); st.rotation.x = 1.2; st.visible = false; Me.stickM = [st]; Me.mats.push(sm); }          // 手里的一根肉桂
      { const Y = SX.gmaY, H = Y.H, bm = fpInk(M(0x3a5a7a, 0.8)), b2 = fpInk(M(0x8a3a32, 0.8)); const b = mesh(new THREE.BoxGeometry(0.11 * H, 0.15 * H, 0.03 * H), bm, Y.hand[0], 0.0, -0.06 * H, 0.03 * H); const c = mesh(new THREE.BoxGeometry(0.1 * H, 0.14 * H, 0.025 * H), b2, Y.hand[0], 0.0, -0.06 * H, 0.058 * H); b.visible = c.visible = false; Y.booksM = [b, c]; Y.mats.push(bm, b2); }          // 年轻的奶奶抱着的书（大学生）
      // 香气：p1 饭桌上的一缕（读到 visible 才变成看得见的暖金色），p2 肉桂的几缕，结尾又一缕
      { const X = FR.TX, Z = FR.TZ, Y = FR.TTOP; SX.wispPts = [[X, Y + 0.02, Z], [X - 0.008, Y + 0.05, Z - 0.005], [X - 0.045, 0.13, Z - 0.035], [X - 0.03, 0.17, Z - 0.085], [X + 0.03, 0.18, Z - 0.075], [X + 0.085, 0.16, Z - 0.02], [X + 0.05, 0.19, Z + 0.035], [X - 0.025, 0.205, Z + 0.025], [X - 0.075, 0.225, Z - 0.02]];          // 从饭菜上升起来，在一家人的头之间绕
        SX.wisp1 = fpWisp(SX.wispPts, 0.024); SX.wispEnd = fpWisp(SX.wispPts.map(([x, y, z], i) => [x + 0.006 * Math.sin(i), y + 0.004, z]), 0.024);
        SX.cinnW = [[[X, Y + 0.02, Z], [X - 0.04, 0.12, Z - 0.03], [X - 0.13, 0.15, Z - 0.08], [X - 0.25, 0.17, Z - 0.05], [X - 0.38, 0.2, Z - 0.1], [X - 0.5, 0.22, Z - 0.06]],
          [[X + 0.01, Y + 0.02, Z], [X + 0.03, 0.12, Z + 0.02], [X - 0.04, 0.17, Z + 0.07], [X - 0.16, 0.2, Z + 0.05], [X - 0.28, 0.215, Z + 0.08]],
          [[X, Y + 0.02, Z + 0.01], [X + 0.04, 0.12, Z - 0.04], [X + 0.1, 0.165, Z - 0.09], [X + 0.07, 0.205, Z - 0.15], [X + 0.12, 0.225, Z - 0.17]]].map((p) => fpWisp(p, 0.014, 100)); }          // 肉桂的香气：从派上升起来，往屋子三个方向漫开
      SX.warmHalo = glowHalo(0.22, 0xffc070, 0); SX.warmHalo.position.set(FR.TX, 0.13, FR.TZ); SX.warmHalo.visible = false; TH.add(SX.warmHalo);          // 一屋子的暖：饭桌一圈暖光
      // 颜色槽：bal = 我（现在的我、小时候的我）；folk = 奶奶（老了的、年轻的、相框里的）；chopin = 南瓜派和香气
      ACT.bal.mats.push(...fpSkin(SX.me), ...fpSkin(SX.meKid));
      ACT.folk.mats.push(...fpSkin(SX.gma), ...fpSkin(SX.gmaY));
      ACT.chopin.mats.push(...SX.gpie.userData.mats, ...SX.pie.userData.mats);
      // 点画面：人和主要的东西用真实表面判前后
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !(m.material.transparent && !m.material.map) && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); for (const o of SX.props) ray(o);
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零
    const FPTO = { lampTo: 1, ovenTo: 0, gOvenTo: 0, warmTo: 0, clockTo: 0, steamTo: 0, steamAt: null, ar: null, fillTo: 0, coldTo: 0, leafTo: 0, leafV: 1, doorTo: 0, carry: null, eggStep: null, pourStep: null, teach: null, addsOn: false };
    const fpReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, seqs: [], moves: [] }, FPTO); SX.adds.length = 0;
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.act = null; F.ik = null; F.lookTo = 0; F.myYaw = null; if (hard) { F.chair = 0; F.chK = 0; F.seat = 0; } }
      for (const W of SX.wisps) { W.to = 0; W.opTo = 0; if (hard) { W.k = 0; W.op = 0; W.g.visible = false; W.me.geometry.setDrawRange(0, 0); W.spin = 0; } }
      if (hard) {
        Object.assign(SX, { hzK: 0, hzSrc: null, lamp: 1, ovenK: 0, door: 0, gOven: 0, warm: 0, clockK: 0, steam: 0, cold: 0, leafK: 0 });
        for (const o of SX.props) { o.visible = false; o.userData.k = 0; o.userData.want = 0; o.position.copy(o.userData.home); o.rotation.set(0, 0, 0); o.scale.setScalar(0.001); }
        SX.whisk.rotation.z = Math.PI / 2 - 0.2; for (const B of [SX.bowl, SX.gbowl, SX.ubowl]) { fpBowlLevel(B, 0); B.userData.cm.color.set(0xf0c84a); }
        for (const P of [SX.crust, SX.gcrust, SX.ucrust, SX.pie]) fpSetPieLevel(P, 0, 0); fpSetPieLevel(SX.gpie, 1, 1);
        SX.ovenCt.userData.door.rotation.x = 0; SX.stream.visible = false; for (const s of FPHAZE.s) { s.visible = false; s.material.opacity = 0; }
        SX.me.apron.visible = false; SX.meKid.scarf.visible = false; SX.me.mitts = SX.me.stick = SX.gmaY.books = false; SX.meKid.lift = 0; SX.pie.userData.inOven = false; SX.fillK = 0; SX.clockTo = 0;
        SX.clock.userData.minH.rotation.z = 0; SX.clock.userData.hourH.rotation.z = -Math.PI * 2 * (3 / 12);
      }
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; F.walkOn = null; F.pzKeep = null; F.held = null; }
      SX.pops.clear(); fpReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着文章走：接着读时上一段的地方先留着，这一段一开始香气漫满屋子，再在里面换
    const KEEP = { p1: [], p2: ['gnow', 'now'], p3: ['ggma', 'gma'], p4: ['ggma', 'gma'], p5: ['gnow', 'now'] };
    const FPSINK = { now: 0.05, gma: 0.05, us: 0.05 };
    const fpPlace = (key, d = 0) => {          // 换到一个地方：用不着的依次退场，新地面从中间铺开（盖住旧的），景再长出来
      const pc = SX.pc, want = new Set(FPPLACE[key].map((k) => pc[k])), name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { const k = name.get(P); if (k && !want.has(P) && P.to > 0) sink(P, FPSINK[k] ?? 0); });
      FPPLACE[key].forEach((k, i) => { const P = pc[k]; if (P.to < 1) rise(P, d + (i === 0 ? 0 : 0.3)); });
      for (const o of SX.props) if (o.userData.place !== key && o.userData.want) fpShow(o, 0, d);
      SX.place = key;
    };
    const sceneTo = (key) => {          // 换段：世界不清空，用不着的依次退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, FPSINK[name.get(P)] ?? 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.on = key; SX.vz = null;
      for (const W of SX.wisps) { W.to = 0; W.opTo = 0; }
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const fpFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = fpFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const fpStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const fpAt = (o, dy = 0) => () => o.position.clone().add(fpV(0, dy, 0));
    // ── 声音：香气漫开的一串轻响、窗外一阵风、打蛋、烤箱“叮”
    const fpSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const tone = (f, at, dur, type = 'sine', g0 = 0.04) => { const o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); gn.gain.setValueAtTime(0.0001, t0 + at); gn.gain.exponentialRampToValueAtTime(g0, t0 + at + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur); o.connect(gn).connect(SND.out); o.start(t0 + at); o.stop(t0 + at + dur + 0.05); };
      const noise = (len, f, q, a, type = 'bandpass', at = 0, pw = 2) => { const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / n), pw); const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = a; s.connect(fl).connect(g).connect(SND.out); s.start(t0 + at); };
      if (kind === 'aroma') [[784, 0], [988, 0.12], [1175, 0.24], [1568, 0.4]].forEach(([f, a]) => tone(f, a, 0.9, 'sine', 0.02));
      else if (kind === 'wind') noise(1.6, 500, 0.6, 0.09, 'bandpass', 0, 1);
      else if (kind === 'whisk') for (let i = 0; i < 5; i++) noise(0.07, 3200, 1.2, 0.05, 'bandpass', i * 0.16, 2);
      else if (kind === 'ding') tone(1568, 0, 1.2, 'sine', 0.05);
    };
    // ── 站位
    const FPW = { cook: (i) => [FR.ST[i], FR.COOK] };          // 站在第 i 个台位后面
    const fpFamily = (d = 0, withMe = true) => { fpSeatAt(SX.mum, 'mum', d); fpSeatAt(SX.dad, 'dad', d + 0.08); fpSeatAt(SX.bro, 'bro', d + 0.16); if (withMe) fpSeatAt(SX.me, 'me', d + 0.24); for (const F of [SX.mum, SX.dad, SX.bro]) setFace(F, 'smile'); };
    const fpEat = (F, ph = 0) => { F.act = { k: 'eat', t: 0, ph }; };
    const fpTalk = (F, on = 1) => { poseSet(F, { ...(F.chair ? { sit: 1 } : {}), talk: on }); };
    const fpHold2 = (F, o, wy = 0.004, half = 0.024) => fpIK(F, [{ i: 0, at: () => o.position.clone().add(fpV(-half, wy, 0).applyAxisAngle(fpV(0, 1, 0), F.root.rotation.y)), w: 1 }, { i: 1, at: () => o.position.clone().add(fpV(half, wy, 0).applyAxisAngle(fpV(0, 1, 0), F.root.rotation.y)), w: 1 }]);
    const fpFront = (F, d, y) => { F.root.updateMatrixWorld(true); return toTH(F.root, 0, y, d); };
    const fpGo = (F, x, z, face, dur = 0.8, d = 0) => { if (F.root.visible && !F.pop?.out) fpWalk(F, [[x, z]], dur, d, face); else fpPut(F, x, z, face, d); };          // 在场的人走过去，不在场的长出来
    // 教：学的人端着碗往派皮里倒，教的人站在她身边，一只手搭在碗上，另一只手扶着派皮的边（两次一模一样的站位和动作）
    const FPTEACH = FR.ST[1] + 0.03;
    const fpTeachPos = (T, L, d = 0, dur = 0.8) => { for (const F of [T, L]) { fpSit(F, 0); F.chK = 0; F.gy = null; F.pk = {}; F.act = null; } fpGo(L, FPTEACH, FR.COOK, 0, dur, d); fpGo(T, FPTEACH + 0.055, FR.COOK - 0.024, -0.55, dur, d + 0.05); };
    const fpTeachSet = (bowl, crust, d = 0) => {
      const x = FPTEACH; bowl.position.set(x - 0.012, FR.TOP, FR.ISZ + 0.002); bowl.userData.home = bowl.position.clone(); crust.position.set(x + 0.018, FR.TOP, FR.ISZ + 0.012); crust.userData.home = crust.position.clone(); bowl.rotation.set(0, 0, 0);
      fpBowlLevel(bowl, 1); bowl.userData.cm.color.set(0xe8923a); fpSetPieLevel(crust, 0, 0); fpShow(bowl, 1, d); fpShow(crust, 1, d + 0.05);
    };
    const fpTeachGo = (T, L, bowl, crust, d = 0) => {          // 一起倒：碗抬起来、倾过去，馅流进派皮
      const b0 = bowl.userData.home, up = fpV(b0.x + 0.006, b0.y + 0.026, b0.z - 0.002);
      fpMove(bowl, [up], 0.6, d, { rot: (k) => [0, 0, -0.95 * fpSS(0.2, 1, k)] });
      fpHold2(L, bowl, 0.008, 0.02);
      SX.teach = { T, L, bowl, crust, t: -d };
      fpIK(T, [{ i: 0, at: () => bowl.position.clone().add(fpV(0.016, 0.014, 0.004)), w: 1 }, { i: 1, at: () => crust.position.clone().add(fpV(0.022, 0.011, 0.008)), w: 1 }]);
      setFace(L, 'focus'); setFace(T, 'smile');
    };
    const fpCarry = (F, o, d = 0.045, y = 0.085) => { SX.carry = { F, o, d, y }; fpHold2(F, o, 0.006, 0.027); };
    const fpAddsDone = () => { for (const A of SX.adds) { A.o.position.copy(A.o.userData.home); A.o.rotation.set(0, 0, 0); } SX.adds.length = 0; SX.me.ik = null; };
    const fpEggDone = () => { const E = SX.eggStep; SX.eggStep = null; SX.me.ik = null; fpShow(SX.eggs, 0); fpShow(SX.shells, 1); SX.whisk.position.set(FR.ST[0] + 0.026, FR.TOP + 0.002, FR.ISZ + 0.016); SX.whisk.rotation.set(0, 0, Math.PI / 2 - 0.2); SX.whisk.userData.home = SX.whisk.position.clone(); SX.bowl.userData.cm.color.set(0xf0c84a); fpBowlLevel(SX.bowl, 0.4); void E; };
    const fpPourDone = () => { SX.pourStep = null; SX.me.ik = null; SX.stream.visible = false; const C = SX.crust; C.visible = false; C.userData.k = 0; C.userData.want = 0; SX.pie.position.copy(C.position); SX.pie.userData.home = SX.pie.position.clone(); fpSetPieLevel(SX.pie, 1, 0); SX.pie.visible = true; SX.pie.userData.k = 1; SX.pie.userData.want = 1; SX.pie.scale.setScalar(1); SX.bowl.position.set(FR.ST[2] - 0.046, FR.TOP, FR.ISZ + 0.016); SX.bowl.rotation.set(0, 0, 0); SX.bowl.userData.home = SX.bowl.position.clone(); fpBowlLevel(SX.bowl, 0.05); };
    const PX = {
      p1: {
        anchors: { bal: () => fpTop(SX.me, 0.03), folk: () => SX.photo.position.clone().add(fpV(0, 0.08, 0.02)), chopin: () => fpV(FR.TX, 0.2, FR.TZ) },
        beats: [
          { at: 0, run: () => { fpStart(); fpReset(); mood('candle', 0.8); fpPlace('now'); SX.lampTo = 1; fpFamily(0.4, false); fpShow(SX.photo, 1, 0.6); fpShow(SX.clock, 1, 0.6); fpShow(SX.ovenCt, 1, 0.6); fpShow(SX.pot, 1, 0.5); fpShow(SX.dishes, 1, 0.7); SX.steamTo = 1; SX.steamAt = fpV(FR.TX, FR.TTOP + 0.025, FR.TZ);
              const Me = SX.me; fpPut(Me, -0.27, FR.ZB + 0.105, Math.PI, 0.35); setFace(Me, 'focus'); Me.act = { k: 'stir', t: 0 };
              fpSeq([{ at: 1.25, fn: () => { Me.act = null; setFace(Me, 'smile'); fpWalk(Me, [[-0.06, -0.11]], 1.0, 0, 2.5); } }]);
              look('bal', () => fpTop(SX.me, -0.05), { ang: 0.4, I: 0.8 }); } },          // Cooking：我在灶台前搅着一锅炖菜，一家人坐在饭桌边；饭菜冒着白白的热气
          { at: 3, run: () => { look('chopin', () => fpV(FR.TX, FR.TTOP + 0.04, FR.TZ), { ang: 0.5, I: 0.9 }); } },
          { at: 4, run: () => { const W = SX.wisp1; fpWispOn(W, 1, { op: 1 }); W.speed = 0.75; SX.steamTo = 0; fpSnd('aroma'); for (const F of [SX.mum, SX.dad, SX.bro]) setFace(F, 'surprise'); fpSeq([{ at: 0.8, fn: () => { for (const F of [SX.mum, SX.dad, SX.bro]) setFace(F, 'joy'); } }]); } },          // visible：饭菜上的热气变成一缕看得见的暖金色，在一家人之间飘起来
          { at: 5, run: () => { fpPulse(SX.photo.userData.mats, 0.2, 1, 1.4); fpGlow(SX.photo.userData.mats, 0.3); look('folk', () => SX.photo.position.clone(), { ang: 0.4, I: 0.85 }); setFace(SX.me, 'smile'); } },          // That is what my grandmother always told me：墙上奶奶的相框亮起来，我回头看着它
          { at: 13, run: () => { fpGlow(SX.photo.userData.mats, 0.12); const Me = SX.me; Me.yaw = 0.2; setFace(Me, 'joy'); fpPulse(fpSkin(Me), 0, 0.8, 1.2); look('bal', () => fpTop(SX.me, -0.05), { ang: 0.35, I: 0.85 }); } },          // Thanks to her, I love cooking
          { at: 19, run: () => { const Me = SX.me; fpWalk(Me, [[FPSEAT.me[0], -0.03]], 0.8, 0, Math.PI / 2); setFace(Me, 'smile'); } },          // It’s a great way for me to share my love with others：我走到饭桌这一头
          { at: 26, run: () => { const Me = SX.me; Me.act = { k: 'serve', t: 0 }; for (const [F, d] of [[SX.mum, 0.2], [SX.dad, 0.55], [SX.bro, 0.9]]) fpSeq([{ at: d, fn: () => { setFace(F, 'joy'); fpPulse(fpSkin(F), 0, 0.7, 0.9); } }]); } },          // share … with others：给每个人添上一勺
          { at: 31, run: () => { const Me = SX.me; Me.act = null; poseSet(Me, {}); fpWalk(Me, [[FPSEAT.me[0], FPSEAT.me[1]]], 0.5, 0, Math.PI / 2); fpSeq([{ at: 0.55, fn: () => { fpSit(Me, 1); } }]); } },          // Every time I sit at the table：我在桌边坐下
          { at: 38, run: () => { fpPulse(SX.pot.userData.mats, 0, 0.9, 1.0); } },          // after cooking for my family：灶上那锅是我做的
          { at: 43, run: () => { for (const [F, ph] of [[SX.mum, 0], [SX.dad, 0.8], [SX.bro, 1.6], [SX.me, 0.4]]) { fpEat(F, ph); setFace(F, 'smile'); } } },          // we create memories：一家人一起吃
          { at: 46, run: () => { const W = SX.wisp1; W.speed = 1.2; fpGlow(SX.dishes.userData.mats, 0.35); fpPulse(SX.dishes.userData.mats, 0, 1, 1.0); } },          // The smells and the food’s taste
          { at: 52, run: () => { for (const F of [SX.mum, SX.dad]) { F.act = null; fpTalk(F, 1); setFace(F, 'joy'); } SX.bro.act = null; SX.bro.lookTo = 0.4; SX.dad.lookTo = -0.3; SX.mum.lookTo = 0.3; } },          // along with our conversations：说说笑笑
          { at: 56, run: () => { SX.warmTo = 1; fpWispOn(SX.wisp1, 0); fpGlow(SX.dishes.userData.mats, 0.15); fpGlow([SX.mum, SX.dad, SX.bro, SX.me].flatMap(fpSkin), 0.07); } },          // connect us to each other：这缕暖气散成一屋子的暖，把围坐的人都包进去
          { at: 61, run: () => { SX.warmTo = 1.5; SX.lampTo = 1.5; for (const F of [SX.mum, SX.dad, SX.bro, SX.me]) { F.act = null; poseSet(F, { sit: 1, back: F === SX.dad ? 0.1 : 0.5 }); setFace(F, 'joy'); F.lookTo = 0; } fpPulse([SX.mum, SX.dad, SX.bro, SX.me].flatMap(fpSkin), 0, 1, 1.4); look('chopin', () => fpV(FR.TX, 0.12, FR.TZ), { ang: 0.6, I: 1 }); } },          // What wonderful memories I have!：这一刻最暖最亮，一家人一起笑
        ],
        tableau: Array(7).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => fpTop(SX.gma, 0.03), bal: () => fpTop(SX.me.root.visible ? SX.me : SX.meKid, 0.03), chopin: () => SX.gpie.position.clone().add(fpV(0, 0.09, 0)) },
        beats: [
          { at: 0, run: () => { fpStart(); fpReset(); mood('gold', 0.6); const fromNow = SX.place === 'now';
              const go = () => { fpPlace('gma'); for (const F of [SX.me, SX.mum, SX.dad, SX.bro]) fpOut(F); SX.lampTo = 0; SX.warmTo = 0.3; fpShow(SX.gpie, 1, 0.5); fpShow(SX.gcinn, 1, 0.6); fpPut(SX.gma, FR.TX + 0.02, FR.TZ - 0.085, 0, 0.5); setFace(SX.gma, 'smile'); fpPut(SX.meKid, FR.TX - 0.1, FR.TZ - 0.005, Math.PI / 2, 0.6); fpSit(SX.meKid, 1); setFace(SX.meKid, 'joy'); SX.gOvenTo = 0.4; };
              if (fromNow) fpAroma(fpV(FR.TX, FR.TTOP + 0.03, FR.TZ), go); else { go(); fpAroma(fpV(FR.TX, FR.TTOP + 0.03, FR.TZ), null, { at: 0.1, hold: 0.2, op: 0.6 }); }
              fpSnd('aroma'); look('chopin', () => SX.gpie.position.clone(), { ang: 0.5, I: 0.9 }); } },          // One of my favourite memories：一股暖金色的香气漫满屋子，屋子在里面换成奶奶秋天的厨房
          { at: 8, run: () => { fpGlow(SX.gpie.userData.mats, 0.3); fpPulse(SX.gpie.userData.mats, 0, 1, 1.3); } },          // my grandmother’s pumpkin pie
          { at: 10, run: () => { const Gm = SX.gma; fpWalk(Gm, [[-0.21, FR.ZB + 0.11]], 0.9, 0, -2.2); fpSeq([{ at: 0.9, fn: () => { poseSet(Gm, { crouch: 0.35, lean: 0.3 }); SX.gOvenTo = 1; } }]); fpGlow(SX.gpie.userData.mats, 0); } },          // She always made it：她走到老烤箱前，烤箱里亮着
          { at: 14, run: () => { SX.leafTo = 1; SX.leafV = 1; fpPulse([SX.gmaTree.material], 0, 1, 1.2); } },          // in autumn：窗外一树秋叶，叶子一片片往下落
          { at: 16, run: () => { SX.coldTo = 1; SX.leafV = 2.6; fpSnd('wind'); const K = SX.meKid; K.scarf.visible = true; setFace(K, 'surprise'); poseSet(K, { sit: 1, hug: 0.7 }); } },          // when the weather got colder：起了一阵风，窗外更冷更灰；小时候的我缩着肩、围上围巾
          { at: 21, run: () => { const Gm = SX.gma; poseSet(Gm, {}); fpWalk(Gm, [[FR.TX + 0.02, FR.TZ - 0.085]], 0.9, 0, 0); setFace(Gm, 'smile'); SX.warmTo = 0.9; look('folk', () => fpTop(SX.gma, -0.05), { ang: 0.5, I: 0.85 }); } },          // Her friendly kitchen：屋里暖暖的（烤箱的光）
          { at: 29, run: () => { const K = SX.meKid; poseSet(K, { sit: 1 }); setFace(K, 'joy'); fpSeq([{ at: 0.35, fn: () => { K.scarf.visible = false; } }]); fpPulse(fpSkin(K), 0, 0.8, 1.0); } },          // to warm up：小时候的我暖和过来，摘下围巾
          { at: 32, run: () => { const Gm = SX.gma; fpShow(SX.slice, 1); Gm.pointT = SX.slice.userData.home.clone().add(fpV(0, 0.01, 0)); poseSet(Gm, { lean: 0.3, point: 0.7 }); fpSeq([{ at: 0.55, fn: () => { poseSet(Gm, {}); SX.meKid.act = { k: 'taste', t: 0 }; } }, { at: 1.1, fn: () => setFace(SX.meKid, 'joy') }]); } },          // enjoy a taste：奶奶切下一块给我，我尝了一口
          { at: 36, run: () => { fpPulse([SX.gmaTree.material], 0, 1, 1.2); SX.leafV = 1.4; } },          // the changing seasons：窗外的秋叶
          { at: 41, run: () => { const Gm = SX.gma; Gm.act = { k: 'cinn', t: 0 }; fpPulse(SX.gcinn.userData.mats, 0.2, 1, 1.0); } },          // I still remember the days：奶奶拿起一根肉桂
          { at: 46, run: () => { SX.cinnW.forEach((W, j) => fpSeq([{ at: j * 0.2, fn: () => { fpWispOn(W, 1, { op: 0.75 }); W.speed = 0.6; } }])); fpSnd('aroma'); } },          // the smell of cinnamon：肉桂的香气一缕缕升起来
          { at: 49, run: () => { SX.fillTo = 1; SX.fillAt = fpV(FR.TX, FR.TTOP + 0.04, FR.TZ); SX.warmTo = 1.3; for (const F of [SX.gma, SX.meKid]) setFace(F, 'joy'); look('chopin', () => fpV(0, 0.12, -0.05), { ang: 0.7, I: 0.9 }); } },          // filled the room with sweetness：香气漫满整间厨房
          { at: 54, run: () => { const Me = SX.me; fpPut(Me, 0.3, 0.04, -0.45, 0); setFace(Me, 'listen'); Me.act = { k: 'smell', t: 0 }; Me.stick = true; fpGlow(fpSkin(Me), 0.1); SX.fillTo = 0.5; look('bal', () => fpTop(SX.me, -0.05), { ang: 0.4, I: 0.9 }); } },          // Now, every time I smell cinnamon：现在的我站进回忆里的厨房，拿着一根肉桂闻
          { at: 60, run: () => { setFace(SX.me, 'smile'); fpGlow(SX.gpie.userData.mats, 0.45); fpPulse(SX.gpie.userData.mats, 0.5, 1, 1.3); look('chopin', () => SX.gpie.position.clone(), { ang: 0.45, I: 0.9 }); } },          // I think of my grandmother’s pumpkin pie：奶奶的南瓜派亮起来
        ],
        tableau: Array(5).fill(() => {}),
      },
      p3: {
        anchors: { folk: () => (SX.gmaY.root.visible ? fpTop(SX.gmaY, 0.03) : fpTop(SX.gma, 0.03)), bal: () => fpTop(SX.meKid, 0.03), chopin: () => fpV(FPTEACH, 0.17, FR.ISZ) },
        beats: [
          { at: 0, run: () => { fpStart(); fpReset(); mood('gold', 0.6); const was = SX.place === 'gma'; fpPlace('gma'); SX.gOvenTo = 0.3; SX.warmTo = 0.6; SX.fillTo = 0;
              SX.me.stick = false; fpOut(SX.me); for (const W of SX.cinnW) fpWispOn(W, 0); fpShow(SX.gpie, 1, was ? 0 : 0.5); fpShow(SX.gcinn, 1, was ? 0 : 0.5); fpShow(SX.slice, 0);
              fpGo(SX.gma, FR.TX + 0.1, FR.TZ - 0.005, -Math.PI / 2, 0.8, 0.1); fpSeq([{ at: was ? 0.95 : 0.6, fn: () => { fpSit(SX.gma, 1); fpTalk(SX.gma, 1); setFace(SX.gma, 'smile'); } }]);
              if (!was || !SX.meKid.root.visible) { fpPut(SX.meKid, FR.TX - 0.1, FR.TZ - 0.005, Math.PI / 2, 0.35); fpSit(SX.meKid, 1); } poseSet(SX.meKid, { sit: 1 }); SX.meKid.scarf.visible = false; setFace(SX.meKid, 'listen');
              look('folk', () => fpTop(SX.gma, -0.06), { ang: 0.4, I: 0.85 }); } },          // My grandmother told me about her first pumpkin pie：奶奶坐到桌边讲给我听
          { at: 9, run: () => { poseSet(SX.gma, { sit: 1 }); mood('candle', 0.6);
              fpAroma(SX.gpie.position.clone().add(fpV(0, 0.03, 0)), () => { fpPlace('us'); for (const F of [SX.gma, SX.meKid]) fpOut(F); for (const o of [SX.gpie, SX.gcinn]) fpShow(o, 0); SX.gOvenTo = 0; SX.warmTo = 0.4;
                const Y = SX.gmaY; fpPut(Y, 0.07, -0.07, Math.PI / 2, 0.35); setFace(Y, 'smile'); Y.books = true; fpShow(SX.suit, 1, 0.4); }); fpSnd('aroma'); } },          // When she was a college student：香气漫开，屋子换成美国一户人家的厨房；年轻的奶奶提着皮箱、抱着书
          { at: 15, run: () => { fpShow(SX.flag, 1, 0); fpPulse(SX.flag.userData.mats, 0.3, 1, 1.2); look('folk', () => fpTop(SX.gmaY, -0.06), { ang: 0.4, I: 0.85 }); } },          // in the US：窗外的旗杆上是美国国旗
          { at: 18, run: () => { fpPut(SX.hostess, FPSEAT.mum[0] - 0.01, -0.148, -0.9, 0); fpPut(SX.hostDad, FPSEAT.dad[0], -0.15, -0.35, 0.12); for (const F of [SX.hostess, SX.hostDad]) setFace(F, 'joy'); poseSet(SX.hostDad, { wave: 1 }); poseSet(SX.hostess, { ask: 0.7 }); fpSeq([{ at: 0.9, fn: () => { poseSet(SX.hostDad, {}); poseSet(SX.hostess, {}); } }]); } },          // she stayed with a host family：寄宿家庭的女主人和男主人在饭桌那边迎她
          { at: 22, run: () => { fpPulse([SX.hostess, SX.hostDad].flatMap(fpSkin), 0, 0.9, 1.2); } },          // host family
          { at: 24, run: () => { fpPulse(SX.cal.userData.mats, 0.05, 1, 1.3); fpGlow(SX.cal.userData.mats, 0.3); fpShow(SX.cal, 1, 0); SX.gmaY.books = false; fpShow(SX.suit, 0); fpTeachPos(SX.hostess, SX.gmaY, 0.2, 1.0); fpTeachSet(SX.ubowl, SX.ucrust, 0.9); } },          // One year around Thanksgiving：墙上的月历是 11 月，第四个星期四圈着；女主人和她走到案台前
          { at: 27, run: () => { fpShow(SX.turkey, 1, 0); fpShow(SX.sides, 1, 0.15); const D = SX.hostDad; fpWalk(D, [[FPSEAT.dad[0], FPSEAT.dad[1]]], 0.4, 0, 0); fpSeq([{ at: 0.45, fn: () => fpSit(D, 1) }]); fpGlow(SX.cal.userData.mats, 0); } },          // Thanksgiving：饭桌上摆出感恩节的烤火鸡
          { at: 30, run: () => { fpTeachGo(SX.hostess, SX.gmaY, SX.ubowl, SX.ucrust, 0.0); look('chopin', () => fpV(FPTEACH, FR.TOP + 0.03, FR.ISZ), { ang: 0.45, I: 0.9 }); } },          // taught her how to make a pumpkin pie：女主人一只手搭在她端着的碗上，一起把馅倒进派皮
          { at: 38, run: () => { mood('gold', 0.6); fpAroma(SX.ucrust.position.clone().add(fpV(0, 0.02, 0)), () => { fpPlace('gma'); SX.warmTo = 0.6; SX.gOvenTo = 0.3; for (const F of [SX.hostess, SX.gmaY, SX.hostDad]) fpOut(F); SX.teach = null; fpTeachPos(SX.gma, SX.meKid, 0.25); SX.meKid.lift = 0.03; fpShow(SX.stool, 1, 0.2); fpTeachSet(SX.gbowl, SX.gcrust, 0.3); fpSeq([{ at: 0.75, fn: () => { fpTeachGo(SX.gma, SX.meKid, SX.gbowl, SX.gcrust, 0.0); } }]); }, { at: 0.6 }); fpSnd('aroma'); } },          // Many years later, she taught me how to make it too：香气漫开，同一个位置、同一个动作，换成奶奶和小时候的我（我站在小板凳上）
          { at: 43, run: () => { fpPulse(fpSkin(SX.meKid), 0, 0.8, 1.2); look('bal', () => fpTop(SX.meKid, -0.04), { ang: 0.4, I: 0.9 }); } },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => fpTop(SX.me, 0.03), chopin: () => fpV(FR.ISX, 0.17, FR.ISZ) },
        beats: [
          { at: 0, run: () => { fpStart(); fpReset(); mood('candle', 0.6); const go = () => { fpPlace('now'); for (const F of [SX.gma, SX.meKid]) fpOut(F); SX.meKid.lift = 0; SX.teach = null; SX.lampTo = 0.7; SX.warmTo = 0; fpShow(SX.clock, 1, 0.4); fpShow(SX.photo, 1, 0.5); fpShow(SX.ovenCt, 1, 0.5);
                const Me = SX.me; fpPut(Me, ...FPW.cook(0), 0, 0.35); Me.apron.visible = true; setFace(Me, 'smile'); };
              if (SX.place === 'gma') fpAroma(fpV(FR.ISX, FR.TOP + 0.03, FR.ISZ), go, { at: 0.45 }); else { go(); }
              look('bal', () => fpTop(SX.me, -0.05), { ang: 0.4, I: 0.85 }); } },          // 香气散开，回到现在的厨房：我系着围裙，站在长案台后面
          { at: 1, run: () => { fpShow(SX.eggs, 1); fpShow(SX.bowl, 1, 0.1); look('chopin', () => fpV(FR.ISX, FR.TOP, FR.ISZ), { ang: 0.6, I: 0.8 }); } },          // eggs
          { at: 2, run: () => fpShow(SX.sugar, 1) }, { at: 3, run: () => fpShow(SX.cinn, 1) }, { at: 4, run: () => fpShow(SX.salt, 1) }, { at: 5, run: () => fpShow(SX.pumpkin, 1) }, { at: 6, run: () => fpShow(SX.cream, 1) },
          { at: 7, run: () => { fpShow(SX.crust, 1); } },          // pie crust：一只空的派皮
          { at: 10, run: () => { setFace(SX.me, 'focus'); fpPulse(SX.eggs.userData.mats, 0, 1, 0.9); } },          // First
          { at: 11, run: () => { SX.eggStep = { t: 0 }; fpSnd('whisk'); } },          // mix the eggs：鸡蛋打进碗里，我拿起打蛋器搅匀；蛋壳和打蛋器留在第一个台位
          { at: 14, run: () => { const Me = SX.me; fpEggDone(); fpWalk(Me, [FPW.cook(1)], 0.45, 0, 0); fpMove(SX.bowl, [[FR.ST[1], FR.TOP, FR.ISZ + 0.016]], 0.45, 0); } },          // Then：碗挪到第二个台位
          ...[[17, 'sugar', 0xf6ead0], [18, 'cinn', 0xc88a5a], [19, 'salt', 0xf0e2b8], [20, 'pumpkin', 0xe8923a], [22, 'cream', 0xec9a48]].map(([at, k, col], i) => ({ at, run: () => { SX.adds.push({ o: SX[k], t: 0, col, i }); } })),          // add the sugar, cinnamon, salt, pumpkin, and cream：一样一样拿起来倒进碗里，碗里一点点变成南瓜橙；空了的罐子放回原处
          { at: 23, run: () => { const Me = SX.me; fpAddsDone(); SX.bowl.userData.cm.color.set(0xe8923a); fpBowlLevel(SX.bowl, 1); fpWalk(Me, [FPW.cook(2)], 0.45, 0, 0); fpMove(SX.bowl, [[FR.ST[2] - 0.03, FR.TOP, FR.ISZ + 0.012]], 0.45, 0); } },          // Next：挪到第三个台位，派皮在这里
          { at: 24, run: () => { const Me = SX.me; SX.pourStep = { t: 0 }; fpHold2(Me, SX.bowl, 0.008, 0.02); setFace(Me, 'focus'); } },          // pour the mixture into the pie crust
          { at: 31, run: () => { fpPourDone(); } },          // After that：空碗放下，留在第三个台位
          { at: 33, run: () => { const Me = SX.me; SX.carry = null; fpHold2(Me, SX.pie, 0.006, 0.027); fpMove(SX.pie, [[FR.ST[2] + 0.02, FR.TOP + 0.03, FR.ISZ - 0.02], [FR.ST[3] + 0.02, FR.TOP - 0.01, -0.12], [FPOV.x + 0.012, FPOV.y + 0.03, FPOV.z + 0.045]], 0.9, 0); fpWalk(Me, [[0.0, -0.08], [0.035, -0.118]], 0.9, 0, -2.25); SX.doorTo = 1; } },          // place the pie in the oven：端起派、转身，烤箱门放下来
          { at: 37, run: () => { poseSet(SX.me, { lean: 0.35, crouch: 0.25 }); fpMove(SX.pie, [[FPOV.x, FPOV.y + 0.012, FPOV.z + 0.006]], 0.35, 0, { end: () => { SX.me.ik = null; SX.doorTo = 0; fpSeq([{ at: 0.32, fn: () => { SX.pie.userData.inOven = true; } }]); } }); } },          // in the oven：推进去，门关上
          { at: 40, run: () => { SX.ovenTo = 1; poseSet(SX.me, {}); fpPulse(SX.ovenCt.userData.mats, 0.1, 1, 1.0); look('chopin', () => fpV(FPOV.x, 0.06, FPOV.z), { ang: 0.5, I: 0.9 }); } },          // cook：烤箱门上的玻璃透出橙色的光
          { at: 41, run: () => { SX.clockTo = 45; SX.clockRate = 45 / 1.25; fpGlow(SX.clock.userData.mats, 0.35); } },          // for 40 to 50 minutes：墙上的钟走过 45 分钟
          { at: 45, run: () => { fpSeq([{ at: 0.25, fn: () => fpSnd('ding') }]); } },
          { at: 46, run: () => { const Me = SX.me; fpGlow(SX.clock.userData.mats, 0); SX.ovenTo = 0; SX.doorTo = 1; Me.mitts = true; fpSetPieLevel(SX.pie, 1, 1); fpSeq([{ at: 0.25, fn: () => { SX.pie.userData.inOven = false; fpHold2(Me, SX.pie, 0.006, 0.027); fpMove(SX.pie, [[FPOV.x + 0.012, FPOV.y + 0.03, FPOV.z + 0.05], [FR.ST[4] - 0.01, FR.TOP + 0.03, -0.06], [FR.ST[4] + 0.006, FR.TOP + 0.022, FR.ISZ + 0.0]], 0.85, 0, { end: () => { SX.doorTo = 0; } }); fpWalk(Me, [[0.03, -0.08], FPW.cook(4)], 0.8, 0.1, 0); } }]); } },          // Finally：戴上隔热手套，把烤好的派拿出来
          { at: 49, run: () => { fpMove(SX.pie, [[FR.ST[4] + 0.006, FR.TOP + 0.0075, FR.ISZ + 0.002]], 0.3, 0.05, { end: () => { SX.me.ik = null; SX.me.mitts = false; } }); SX.steamTo = 1; SX.steamAt = fpV(FR.ST[4] + 0.006, FR.TOP + 0.03, FR.ISZ + 0.002); } },          // let the pie cool：放在晾架上，冒着热气
          { at: 51, run: () => { SX.clockTo = 45 + 60; SX.clockRate = 60 / 1.4; SX.steamTo = 0; fpGlow(SX.clock.userData.mats, 0.35); poseSet(SX.me, {}); setFace(SX.me, 'smile'); look('chopin', () => SX.pie.position.clone(), { ang: 0.5, I: 0.9 }); } },          // for at least an hour：钟又走过一圈，热气慢慢没了
          { at: 56, run: () => { fpGlow(SX.clock.userData.mats, 0); fpGlow(SX.pie.userData.mats, 0.35); fpPulse(SX.pie.userData.mats, 0, 1, 1.2); setFace(SX.me, 'joy'); } },          // before serving：放凉的派等着端上桌
        ],
        tableau: Array(6).fill(() => {}),
      },
      p5: {
        anchors: { folk: () => fpTop(SX.gma, 0.03), bal: () => fpTop(SX.me.root.visible ? SX.me : SX.meKid, 0.03), chopin: () => fpV(FR.TX, 0.2, FR.TZ) },
        beats: [
          { at: 0, run: () => { fpStart(); fpReset(); mood('gold', 0.6);
              const go = () => { fpPlace('gma'); fpOut(SX.me); SX.lampTo = 0; SX.gOvenTo = 0.3; SX.warmTo = 0.6; fpShow(SX.gbook, 1, 0.4);
                fpPut(SX.gma, FR.ISX + 0.03, FR.COOK, 0, 0.35); poseSet(SX.gma, { bow: 0.6, think: 0.4 }); setFace(SX.gma, 'focus'); };
              if (SX.place === 'now') fpAroma(fpV(FR.ST[4], FR.TOP + 0.03, FR.ISZ), go, { at: 0.55 }); else go();
              fpSnd('aroma'); look('folk', () => fpTop(SX.gma, -0.05), { ang: 0.45, I: 0.85 }); } },          // My grandmother loved learning：香气漫开，回到奶奶的厨房；她对着一本菜谱看
          { at: 6, run: () => { const Gm = SX.gma; poseSet(Gm, {}); setFace(Gm, 'joy'); fpShow(SX.gbowl, 1, 0); SX.gbowl.position.set(FR.ISX + 0.035, FR.TOP, FR.ISZ + 0.006); SX.gbowl.userData.home = SX.gbowl.position.clone(); fpBowlLevel(SX.gbowl, 0.7); SX.gbowl.userData.cm.color.set(0xe8cf7a); Gm.act = { k: 'stir', t: 0 }; } },          // how to make food：她照着菜谱做
          { at: 7, run: () => { fpShow(SX.sushiG, 1, 0); fpSeq([{ at: 0.35, fn: () => fpShow(SX.pastaG, 1) }, { at: 0.7, fn: () => fpShow(SX.tacosG, 1) }]); look('chopin', () => fpV(FR.TX, FR.TTOP, FR.TZ), { ang: 0.5, I: 0.85 }); } },          // food from other cultures：桌上一样样摆出一盘寿司、一盘意大利面、一盘墨西哥卷饼
          { at: 11, run: () => { const Gm = SX.gma; Gm.act = null; fpWalk(Gm, [[0.02, -0.12], [FR.TX - 0.0, FR.TZ - 0.088]], 0.9, 0, 0); setFace(Gm, 'joy'); } },          // It’s my way of：她走到桌边
          { at: 15, run: () => { const a = SX.fr1, b = SX.fr2; fpPut(a, FR.TX - 0.1, FR.TZ - 0.005, Math.PI / 2, 0); fpPut(b, FR.TX + 0.1, FR.TZ - 0.005, -Math.PI / 2, 0.15); fpSit(a, 1); fpSit(b, 1); for (const F of [a, b]) setFace(F, 'joy'); fpSeq([{ at: 0.7, fn: () => { fpEat(a, 0); fpEat(b, 0.9); } }]); } },          // making friends from around the world：两位从世界各地来的朋友坐到桌边，一起吃
          { at: 21, run: () => { const Gm = SX.gma; fpTalk(Gm, 1); setFace(Gm, 'joy'); fpPulse(fpSkin(Gm), 0, 0.8, 1.0); } },          // she said
          { at: 23, run: () => { const Gm = SX.gma; for (const F of [SX.fr1, SX.fr2]) fpOut(F, 0.05); fpPut(SX.meKid, FR.TX - 0.1, FR.TZ - 0.005, Math.PI / 2, 0.35); fpSit(SX.meKid, 1); setFace(SX.meKid, 'listen'); fpSeq([{ at: 0.4, fn: () => { Gm.yaw = -0.7; fpTalk(Gm, 1); } }]); look('bal', () => fpTop(SX.meKid, -0.04), { ang: 0.4, I: 0.85 }); } },          // Grandmother taught me the secret to cooking
          { at: 30, run: () => { const W = SX.wispEnd; fpWispOn(W, 1, { op: 0.85, k0: 0 }); W.speed = 1.0; setFace(SX.meKid, 'joy'); fpSnd('aroma'); } },          // Cook with love：桌上的饭菜冒出那一缕暖金色
          { at: 33, run: () => { mood('candle', 0.6); fpAroma(fpV(FR.TX, FR.TTOP + 0.04, FR.TZ), () => { fpPlace('now'); fpWispOn(SX.wispEnd, 0); for (const F of [SX.gma, SX.meKid]) fpOut(F); SX.lampTo = 1.2; SX.gOvenTo = 0; SX.warmTo = 0.4; for (const o of [SX.clock, SX.photo, SX.ovenCt, SX.rack]) fpShow(o, 1, 0.2); fpShow(SX.book, 1, 0.5);
                fpFamily(1.0, false); SX.pie.userData.inOven = false; fpSetPieLevel(SX.pie, 1, 1); SX.pie.rotation.set(0, 0, 0); fpShow(SX.pie, 1, 0.8); fpShow(SX.sushiN, 1, 1.0); fpShow(SX.pastaN, 1, 1.1);
                const Me = SX.me; Me.apron.visible = false; fpPut(Me, FPSEAT.me[0], -0.03, Math.PI / 2, 0.8); setFace(Me, 'joy'); fpCarry(Me, SX.pie, 0.042, 0.088); fpPhotoGlow(0.25);
                fpSeq([{ at: 1.2, fn: () => { SX.carry = null; fpMove(SX.pie, [[FR.TX - 0.07, FR.TTOP + 0.0015, FR.TZ + 0.025]], 0.5, 0, { end: () => { SX.me.ik = null; } }); } }]); }, { at: 0.55 }); fpSnd('aroma'); } },          // Thanks to my grandmother：香气漫开，回到现在；我把放凉的南瓜派端上自家饭桌，奶奶的相框亮着
          { at: 37, run: () => { look('bal', () => fpTop(SX.me, -0.05), { ang: 0.4, I: 0.85 }); for (const F of [SX.mum, SX.dad, SX.bro]) { setFace(F, 'joy'); poseSet(F, { sit: 1, lean: 0.35 }); } } },          // I love to try：一家人围过来
          { at: 40, run: () => { const Me = SX.me; SX.carry = null; Me.ik = null; fpWalk(Me, [[FPSEAT.me[0], FPSEAT.me[1]]], 0.4, 0, Math.PI / 2); fpSeq([{ at: 0.45, fn: () => { fpSit(Me, 1); Me.act = { k: 'taste', t: 0 }; } }]); } },          // try new food：我坐下尝一口
          { at: 41, run: () => { for (const o of [SX.sushiN, SX.pastaN]) fpPulse(o.userData.mats, 0, 1, 1.0); } },          // new food
          { at: 45, run: () => { fpPulse(SX.book.userData.mats, 0, 1, 1.2); fpGlow(SX.book.userData.mats, 0.25); } },          // new recipes：案台上一本打开的菜谱
          { at: 47, run: () => { SX.warmTo = 1.4; const W = SX.wispEnd; fpWispOn(W, 1, { op: 0.85, k0: 0 }); W.speed = 1.1; for (const F of [SX.mum, SX.dad, SX.bro, SX.me]) { setFace(F, 'joy'); } fpGlow([SX.mum, SX.dad, SX.bro, SX.me].flatMap(fpSkin), 0.07); fpGlow(SX.pie.userData.mats, 0.4); look('chopin', () => fpV(FR.TX, 0.12, FR.TZ), { ang: 0.6, I: 1 }); } },          // from other countries and cultures：暖金色的香气又满了屋子
        ],
        tableau: Array(4).fill(() => {}),
      },
    };
    const fpPhotoGlow = (v) => fpGlow(SX.photo.userData.mats, v);
    // ── 每帧
    const fpArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const fpArmW = (F, i, p, w, pole) => { if (w <= 0.001) return; F.root.updateMatrixWorld(true); poseArm(F, i, F.spine.worldToLocal(TH.localToWorld(p.clone())), pole || poseV(i ? 1 : -1, -1, 0), w); };
    const fpDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const fpPose = (F, t, dt) => {          // 动作库之外的动作：吃、尝、搅锅、添菜、闻肉桂
      const H = F.H, A = F.act, sitK = F.pk?.sit || 0;
      F.chK = damp(F.chK ?? 0, F.chair || 0, 8, dt);
      if (F.chK > 0.01) for (const i of [0, 1]) F.shin[i].rotation.x += 1.4 * F.chK * sitK;          // 坐椅子：小腿垂下来
      if (A) { A.t += dt; const at = A.t;
        if (A.k === 'eat') { const c = 0.5 - 0.5 * Math.cos((at + A.ph) * 3.2), y = fpL(0.2, 0.44, c), z = fpL(0.3, 0.1, c); fpArm(F, 1, 0.05, y, z, 1); fpArm(F, 0, -0.07, 0.2, 0.22, 0.8); F.neck.rotation.x += 0.16 * (1 - c); }
        else if (A.k === 'taste') { const u = at < 0.5 ? fpSS(0, 1, at / 0.5) : at < 1.0 ? 1 : 1 - fpSS(0, 1, (at - 1.0) / 0.5); fpArm(F, 1, 0.03, fpL(0.22, 0.43, u), fpL(0.3, 0.1, u), 1); if (at > 1.6) F.act = null; }
        else if (A.k === 'stir') { const a = at * 4.5; fpArm(F, 1, 0.03 + Math.cos(a) * 0.03, 0.12 + Math.sin(a) * 0.015, 0.33, 1); fpArm(F, 0, -0.14, 0.13, 0.3, 1); F.neck.rotation.x += 0.25; }
        else if (A.k === 'serve') { const c = (at * 1.1) % 1, u = Math.sin(c * Math.PI); fpArm(F, 1, 0.05, 0.2 + 0.08 * u, 0.34, 1); fpArm(F, 0, -0.06, 0.2, 0.26, 0.9); F.neck.rotation.x += 0.2; F.spine.rotation.x += 0.08; }
        else if (A.k === 'smell') { const u = fpSS(0, 0.6, at); fpArm(F, 1, 0.01, fpL(0.22, 0.43, u), fpL(0.2, 0.13, u), 1); F.neck.rotation.x -= 0.1 * u; }
        else if (A.k === 'cinn') { const u = at < 0.6 ? fpSS(0, 1, at / 0.6) : 1; fpArm(F, 1, 0.06, fpL(0.2, 0.36, u), fpL(0.2, 0.18, u), 1); } }
      if (F.ik) for (const k of F.ik) fpArmW(F, k.i, k.at(), k.w, k.pole);
      const drop = fpDrop(F), onSeat = F.seat ? Math.max(0, F.seat + 0.037 * H - 0.5 * H + drop) : 0;          // 坐在椅子上：小腿垂下来、脚踩在地上（够不着地的小孩脚悬着），屁股落在椅面上（原来脚落在椅面高度，人整个浮起来、腿伸到饭桌上面）
      const p = F.root.position, base = FY + onSeat * F.chK + (F.lift || 0);
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * (0.006 * (F.pk?.walk || 0)) * H;
      F.gy = damp(F.gy ?? base, base, 14, dt);
      p.y = F.gy - drop + (sitK > 0.5 ? 0 : bob);
      for (const k of ['mittM', 'stickM', 'booksM']) if (F[k]) { const on = !!F[{ mittM: 'mitts', stickM: 'stick', booksM: 'books' }[k]]; for (const m of F[k]) m.visible = on; }
    };
    const FPQ = new THREE.Quaternion(), FPY = fpV(0, 1, 0);
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      for (const s of SX.seqs) { s.t += dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      for (const k of ['now', 'gma', 'us']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 香气：换地方时从一处漫开、满屋子，屋子在里面换，再散开往上飘走；肉桂那一句漫满了就停在屋里
      let hz = 0, src = null, held = 0;
      if (SX.ar) { const A = SX.ar; A.t += dt; if (!A.done && A.t >= A.at) { A.done = true; A.swap?.(); }
        hz = fpSS(-0.1, Math.max(A.at, 0.6) + 0.35, A.t) * (1 - fpSS(A.at + A.hold, A.at + A.hold + 1.4, A.t)) * A.op; src = A.src; held = Math.max(0, A.t - A.at - A.hold); if (A.t > A.at + A.hold + 1.5) SX.ar = null; }
      SX.fillK = damp(SX.fillK || 0, SX.fillTo || 0, 1.2, dt); if (SX.fillK > hz) { hz = SX.fillK * 0.85; src = SX.fillAt || fpV(FR.TX, FR.TTOP, FR.TZ); held = 0; }
      if (src) SX.hzSrc = src; else src = SX.hzSrc; SX.hzK = hz > (SX.hzK || 0) ? hz : damp(SX.hzK || 0, hz, 2.5, dt); hz = SX.hzK;          // 散开时慢慢淡下去，不会一帧没了
      if (hz > 0.004 && src) FPHAZE.s.forEach((s) => { const u = s.userData, e = ease(clamp01(hz * 1.4 - u.dl * 0.4)); s.visible = true; s.position.set(fpL(src.x, u.tg.x, e) + 0.01 * Math.sin(SX.padT * 1.3 + u.ph), fpL(src.y, u.tg.y, e) + held * 0.05 + 0.008 * Math.sin(SX.padT * 0.9 + u.ph), fpL(src.z, u.tg.z, e)); const r = (0.03 + 0.08 * e) * u.sz; s.scale.set(2 * r, 2 * r, 1); s.material.opacity = 0.23 * hz; });
      else for (const s of FPHAZE.s) if (s.visible) { s.visible = false; s.material.opacity = 0; }
      // 一屋子的暖：饭桌周围的暖光（connect us、What wonderful memories、结尾）
      SX.warm = damp(SX.warm || 0, SX.warmTo || 0, 1.6, dt);
      SX.lamp = damp(SX.lamp ?? 1, SX.lampTo ?? 1, 2.5, dt);
      SX.bulbM.emissiveIntensity = 1.2 * SX.lamp; SX.lampHalo.material.opacity = 0.3 * SX.lamp + 0.2 * SX.warm; SX.lampPool.material.opacity = 0.25 * SX.lamp + 0.22 * SX.warm; SX.lampPool.scale.setScalar(1 + 0.35 * SX.warm);
      SX.gmaPool.material.opacity = 0.15 + 0.2 * SX.warm;
      // 奶奶的烤箱、现在家里的烤箱、窗外的冷
      SX.gOven = damp(SX.gOven || 0, SX.gOvenTo || 0, 2, dt); SX.ovenGlowM.emissiveIntensity = 1.4 * SX.gOven;
      SX.ovenK = damp(SX.ovenK || 0, SX.ovenTo || 0, 3, dt); for (const m of SX.ovenCt.userData.glowMs) m.emissiveIntensity = 1.5 * SX.ovenK;
      SX.cold = damp(SX.cold || 0, SX.coldTo || 0, 1.5, dt); SX.gmaWinM.emissive.copy(FPTMP.set(0x6a7a96).lerp(FPTMP2.set(0x4a5a7a), SX.cold)); SX.gmaWinM.color.copy(FPTMP.set(0x9fb0c4).lerp(FPTMP2.set(0x7a8aa0), SX.cold));
      SX.door = damp(SX.door || 0, SX.doorTo || 0, 6, dt); SX.ovenCt.userData.door.rotation.x = 1.45 * SX.door;
      if (SX.clockTo > SX.clockK + 1e-4) SX.clockK = Math.min(SX.clockTo, SX.clockK + dt * (SX.clockRate || 30)); { const C = SX.clock.userData; C.minH.rotation.z = -Math.PI * 2 * SX.clockK / 60; C.hourH.rotation.z = -Math.PI * 2 * (3 + SX.clockK / 60) / 12; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.ik = null; F.act = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走路、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = fpSS(0, 1, k0) * 0.6 + k0 * 0.4, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz);
            F.walkOn = k0 < 1 ? 'walk' : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1 }); } } else if (F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt); fpPose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * 3) * 0.05;
      }
      // 东西的进出、按路线走、端在手里
      for (const o of SX.props) if (o.visible || o.userData.want) fpShowTick(o, dt);
      for (let i = SX.moves.length - 1; i >= 0; i--) { const m = SX.moves[i]; m.t += dt / m.dur; if (m.t < 0) continue; const k = ease(clamp01(m.t)), n = m.P.length - 1, f = k * n, j = Math.min(n - 1, Math.floor(f)), u = f - j; m.o.position.lerpVectors(m.P[j], m.P[j + 1], u); if (m.rot) { const r = m.rot(k); m.o.rotation.set(r[0], r[1], r[2]); } if (m.t >= 1) { m.o.userData.home = m.o.position.clone(); SX.moves.splice(i, 1); m.end?.(); } }
      if (SX.carry) { const C = SX.carry; C.o.position.copy(fpFront(C.F, C.d, C.y)); C.o.userData.home = C.o.position.clone(); }
      SX.pie.visible = SX.pie.visible && !SX.pie.userData.inOven;
      // 打蛋：三个鸡蛋跳进碗里，打蛋器在碗里转，碗里变成蛋黄色
      if (SX.eggStep) { const E = SX.eggStep, B = SX.bowl, Me = SX.me; E.t += dt;
        if (E.t < 0.45) { if (E.t > 0.3 && !E.sh) { E.sh = true; fpShow(SX.eggs, 0); fpShow(SX.shells, 1); } fpBowlLevel(B, 0.35 * fpSS(0.1, 0.45, E.t)); B.userData.cm.color.set(0xf2c440); fpIK(Me, [{ i: 1, at: () => B.position.clone().add(fpV(0.006, 0.026, 0.004)), w: 1 }]); }
        else { const a = (E.t - 0.45) * 11, wp = B.position.clone().add(fpV(Math.cos(a) * 0.007, 0.018, Math.sin(a) * 0.005)); SX.whisk.position.copy(wp); SX.whisk.rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); fpIK(Me, [{ i: 0, at: () => B.position.clone().add(fpV(-0.022, 0.008, 0.004)), w: 1 }, { i: 1, at: () => SX.whisk.position.clone().add(fpV(0, 0.017, 0)), w: 1 }]); B.userData.cm.color.set(0xf0c84a); fpBowlLevel(B, 0.4); }
        if (E.t > 1.05) fpEggDone(); }
      // 加东西：拿起来、倾到碗上、倒，再放回原处（空了的罐子留在台上）；碗里一点点变成南瓜橙
      for (let i = SX.adds.length - 1; i >= 0; i--) { const A = SX.adds[i], o = A.o, B = SX.bowl; A.t += dt; const k = A.t / 0.62, h = o.userData.home, tgt = B.position.clone().add(fpV(-0.013, 0.046, 0.0));
        o.position.lerpVectors(h, tgt, fpSS(0, 0.35, k) * (1 - fpSS(0.7, 1, k))); o.position.y += 0.008 * Math.sin(Math.PI * clamp01(k)); o.rotation.z = -1.3 * fpSS(0.3, 0.45, k) * (1 - fpSS(0.65, 0.8, k));
        if (k > 0.35 && k < 0.7) { const lv = 0.4 + 0.12 * (A.i + fpSS(0.35, 0.7, k)); if (lv > B.userData.lvl) fpBowlLevel(B, lv); B.userData.cm.color.lerp(FPTMP.set(A.col), Math.min(1, dt * 4)); }
        if (k >= 1) { o.position.copy(h); o.rotation.set(0, 0, 0); SX.adds.splice(i, 1); } }
      if (SX.adds.length) { const o = SX.adds[SX.adds.length - 1].o; fpIK(SX.me, [{ i: 1, at: () => o.position.clone().add(fpV(0.005, 0.01, 0.006)), w: 1 }]); SX.addsOn = true; } else if (SX.addsOn) { SX.addsOn = false; SX.me.ik = null; }
      // 倒进派皮：碗抬起来、倾过去，一股馅流下去，派皮里一点点满起来
      if (SX.pourStep) { const P = SX.pourStep, B = SX.bowl, C = SX.crust; P.t += dt; const k = clamp01(P.t / 1.5), b0 = fpV(FR.ST[2] - 0.03, FR.TOP, FR.ISZ + 0.012), up = fpV(C.position.x - 0.017, FR.TOP + 0.032, C.position.z);
        B.position.lerpVectors(b0, up, fpSS(0, 0.3, k) * (1 - fpSS(0.88, 1, k))); B.rotation.z = -1.0 * fpSS(0.2, 0.4, k) * (1 - fpSS(0.86, 1, k));
        const pour = fpSS(0.35, 0.82, k); fpSetPieLevel(C, pour, 0); fpBowlLevel(B, 1 - pour); fpStream(k > 0.36 && k < 0.84, B.position.clone().add(fpV(0.02, 0.008, 0)), C.position.clone().add(fpV(0.0, 0.009, 0))); }
      // 教：碗倾过去，馅流进派皮
      if (SX.teach) { const T = SX.teach; T.t += dt; const k = clamp01(T.t / 1.2), pour = fpSS(0.4, 0.95, k); fpSetPieLevel(T.crust, pour, 0); fpBowlLevel(T.bowl, 1 - 0.85 * pour); }
      else if (!SX.pourStep && SX.stream.visible) SX.stream.visible = false;
      // 热气：饭菜、刚出炉的派上冒的白气（几团淡淡的小光）
      SX.steam = damp(SX.steam || 0, SX.steamTo || 0, 2, dt); SX.steamS.forEach((s, i) => { const on = SX.steam > 0.01 && SX.steamAt; s.visible = !!on; if (!on) return; const c = (SX.padT * 0.45 + i / SX.steamS.length) % 1; s.position.set(SX.steamAt.x + Math.sin(i * 2.1 + SX.padT) * 0.008, SX.steamAt.y + c * 0.07, SX.steamAt.z + Math.cos(i * 1.7) * 0.006); s.scale.setScalar(0.02 + c * 0.04); s.material.opacity = 0.32 * SX.steam * Math.sin(c * Math.PI); });
      // 香气的几缕：画出来（从头往尾长）、慢慢转着飘
      for (const W of SX.wisps) { if (!W.g.visible) continue; W.k = W.to > W.k ? Math.min(1, W.k + dt * (W.speed || 0.6)) : W.k; W.op = damp(W.op, W.opTo, W.opTo > W.op ? 3 : 1.6, dt); W.m.opacity = W.op; W.m.emissiveIntensity = 0.85 + 0.25 * Math.sin(SX.padT * 2 + W.ph); W.m.map.offset.y = -SX.padT * 0.35; W.me.geometry.setDrawRange(0, Math.floor(W.total * W.k / 3) * 3); W.g.position.set(0, 0.003 * Math.sin(SX.padT * 1.3 + W.ph), 0); if (W.opTo === 0 && W.op < 0.01) { W.g.visible = false; W.k = 0; W.me.geometry.setDrawRange(0, 0); } }
      { const v = Math.max(0, SX.warm - (SX.place === 'gma' ? 0.6 : 0.3)); SX.warmHalo.visible = v > 0.01; SX.warmHalo.material.opacity = 0.2 * Math.min(1, v); const sc = 0.44 * (1 + 0.25 * Math.min(1, v)); SX.warmHalo.scale.set(sc, sc * 0.8, 1); }
      // 落叶：窗外的树叶往下落（只在奶奶的厨房、看得见时算）
      { const on = SX.place === 'gma' && SX.pc.gma.t > 0.9; SX.leafK = damp(SX.leafK || 0, on ? (SX.leafTo || 0) : 0, 2, dt); for (const l of SX.leaves) { l.visible = SX.leafK > 0.02; if (!l.visible) continue; const u = l.userData; u.y -= dt * 0.03 * (SX.leafV || 1) * u.v; u.x += dt * 0.012 * (SX.leafV || 1) * Math.sin(SX.padT + u.ph); if (u.y < 0.1) { u.y = 0.2; u.x = u.x0; } l.position.set(u.x, u.y, FR.ZB - 0.025); l.rotation.set(SX.padT * 2 + u.ph, SX.padT * 1.3, u.ph); l.material.opacity = SX.leafK; } }
      // 亮：常亮 + 脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(FPWARM); m.emissiveIntensity = v; } }
    };
    const fpStream = (on, top, bot) => { const S2 = SX.stream; S2.visible = on; if (!on) return; S2.position.copy(top).add(bot).multiplyScalar(0.5); S2.scale.set(1, Math.max(0.001, top.distanceTo(bot)), 1); S2.quaternion.copy(FPQ.setFromUnitVectors(FPY, top.clone().sub(bot).normalize())); };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root);
      return {
        bowlsOnly: [SX.ubowl, SX.gbowl],          // 没有词叫它：排在最前面，点到碗时不会被算成 teach1 / teach2（那样会弹出 taught）
        me: R([SX.me]), meKid: R([SX.meKid]), meAny: R([SX.me, SX.meKid]), family: R([SX.mum, SX.dad, SX.bro]), us: R([SX.mum, SX.dad, SX.bro, SX.me]), mum: [SX.mum.root], dad: [SX.dad.root], bro: [SX.bro.root],
        photo: [SX.photo], gma: R([SX.gma]), gmaY: R([SX.gmaY]), gmaYs: R([SX.gmaY]), familyO: R([SX.mum, SX.dad, SX.bro]), gmaAny: R([SX.gma, SX.gmaY]),
        pot: [SX.pot], dishes: [SX.dishes], table: [SX.dishes, ...R([SX.mum, SX.dad, SX.bro, SX.me])], love: [SX.wisp1.me, SX.dishes], wisp: [SX.wisp1.me], smells: [SX.wisp1.me, SX.dishes], warm: R([SX.mum, SX.dad, SX.bro, SX.me]),
        gpie: [SX.gpie], gcinn: [SX.gcinn], cinnW: SX.cinnW.map((W) => W.me), slice: [SX.slice], kitchen: [SX.pc.gma.g], window: [SX.gmaTree, FPGLASS.get(SX.gmaWinM)],
        meNow: R([SX.me]), meSmell: R([SX.me]),
        gmaTell: R([SX.gma, SX.meKid]), suit: [SX.suit], flag: [SX.flag], hostess: R([SX.hostess]), hostDad: R([SX.hostDad]), hostFam: R([SX.hostess, SX.hostDad]), cal: [SX.cal], turkey: [SX.turkey, SX.sides],
        teach1: [...R([SX.hostess, SX.gmaY]), SX.ubowl], pieUS: [SX.ucrust], teach2: [...R([SX.gma, SX.meKid]), SX.gbowl], pieG: [SX.gcrust],
        eggs: [SX.eggs, SX.shells, SX.bowl], sugar: [SX.sugar], cinn: [SX.cinn], salt: [SX.salt], pumpkin: [SX.pumpkin], cream: [SX.cream], crust: [SX.crust], ingr: [SX.eggs, SX.sugar, SX.cinn, SX.salt, SX.pumpkin, SX.cream, SX.crust],
        bowl: [SX.bowl], mix: [SX.bowl, SX.whisk], pie: [SX.pie], oven: [SX.ovenCt], clock: [SX.clock], rack: [SX.rack, SX.pie],
        cookMe: [...R([SX.me]), SX.pot], serve: [...R([SX.me]), SX.dishes], talkers: R([SX.mum, SX.dad]),
        autumn: [SX.gmaTree, ...SX.leaves.filter((l) => l.visible)], cold: [FPGLASS.get(SX.gmaWinM), ...R([SX.meKid])], gmaOven: R([SX.gma]), taste: [...R([SX.meKid]), SX.slice],
        stay: R([SX.gmaY, SX.hostess, SX.hostDad]), tg: [SX.cal, SX.turkey, SX.sides],
        step1: [SX.bowl, SX.whisk, SX.shells, SX.eggs], step2: [SX.sugar, SX.cinn, SX.salt, SX.pumpkin, SX.cream, SX.bowl], step3: [SX.bowl, SX.crust, SX.pie], step4: [SX.ovenCt, SX.pie], step5: [SX.rack, SX.pie],
        pour: [...R([SX.me]), SX.bowl, SX.crust], placePie: [...R([SX.me]), SX.pie, SX.ovenCt], cool: [SX.pie, SX.rack],
        gmaLearn: [...R([SX.gma]), SX.gbook], gmaCook: [...R([SX.gma]), SX.gbowl], gmaTeach: R([SX.gma, SX.meKid]), meTaste: R([SX.me]),
        otherFood: [SX.sushiG, SX.pastaG, SX.tacosG], friends: R([SX.fr1, SX.fr2]), newFood: [SX.sushiN, SX.pastaN, SX.pie], book: [SX.book], wispEnd: [SX.wispEnd.me],
      };
    };
