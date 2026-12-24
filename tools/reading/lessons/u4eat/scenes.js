    // ── Improve Your Eating Habits（七下 Unit 4 Section B 1b，Joy Clinic 通讯里的文章）：段的顺序照课本：总起 → 快餐 → 不吃早饭 → 甜食 → Remember。
    //   可数和不可数由世界演出来：hamburgers 柜台上一个个摆出来、three meals 三份饭一份份放上桌、an apple 一个；salt、fat、sugar 是托盘上的一小撮、一块、一小堆，fruit 是一碗，不一个个数。
    //   每个坏习惯都是“习惯 → 结果 → 建议”：快餐（盐油糖、长胖、心脏）→ 改成在家做饭；空着的早餐 → 课上犯困；甜食（糖、牙疼）→ 换成水果、一个苹果，门口的医生转身走了。
    //   台上跟着文章换地方：快餐店一角（冷光）→ 家里的厨房（傍晚暖光）→ 早上的家 → 上午的教室 → 下午的家（沙发边）→ 晚饭的饭桌（暖灯）。
    //   收尾 You are what you eat：一家人围着一桌荤素搭配的家常饭，吃得香、精神好，停住。
    //   食物比真实尺寸放大一些（示意），盐、脂肪、糖三堆之间的多少照常识（脂肪最多、糖次之、盐最少），不夸大吓人。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe0473a;
    const SX = { pops: new Set(), all: [], glowM: new Set(), tintM: new Set(), pulses: [], padT: 0, seqs: [], props: [] };
    const ueV = (x, y, z) => new V3(x, y, z);
    const ueInk = (m) => { m.userData.inkFg = true; return m; };
    const ueL = (a, b, k) => a + (b - a) * k;
    const ueSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const ueRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const UEY = 0.014;          // 各块地面平处的高度
    const UEWARM = new THREE.Color(0xffc477), UEACC = new THREE.Color(0xe0473a), UETMP = new THREE.Color(), UEFOG = new THREE.Color(0xd3d6dc);
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const ueMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(ueV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), ueV(sx, sy, sz));
    const ueMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return [q, new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const UEVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const ueGlowable = (m) => { m.emissive.copy(UEWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const ueTintable = (m) => { m.userData.c0 = m.color.clone(); m.userData.tk = 0; m.userData.tkTo = 0; SX.tintM.add(m); return m; };
    const ueProp = (parts, rough = 0.8, o = {}) => { const m = ueGlowable(ueInk(UEVC(rough, o.extra || {}))); if (o.tint) ueTintable(m); const me = new THREE.Mesh(ueMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const ueEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(ueMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const UEBOX = new THREE.BoxGeometry(1, 1, 1), UESPH = new THREE.SphereGeometry(1, 16, 12), UECYL = new THREE.CylinderGeometry(1, 1, 1, 18), UECONE = new THREE.ConeGeometry(1, 1, 14);
    const ub = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [UEBOX, ueMx(x, y, z, rx, ry, rz, w, h, d), c];
    const uc = (x, y, z, r, h, c, rx = 0, rz = 0, seg = UECYL) => [seg, ueMx(x, y, z, rx, 0, rz, r, h, r), c];
    const us = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [UESPH, ueMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const ueLathe = (pts, seg = 22) => lathe(pts, seg);
    const ueRot = (x, z, yaw, dx, dz) => [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];          // 本地（右、前）→ 台上
    // ── 地面：都从书页上隆起，一样大；贴图按台上的真实位置画
    const UERX = 0.6, UERZ = 0.39, UEU = 0.68;
    const ueGround = (seed, base, paint) => {
      const t = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); const X = (v) => (v + UEU) / (2 * UEU) * w, Z = (v) => (v + UEU) / (2 * UEU) * h, S = (v) => v / (2 * UEU) * w; paint(x, X, Z, S, ueRand(seed)); });
      const B = pageBase({ rx: UERX, rz: UERZ, h: () => UEY, wob: 0.05, seed, rise: 0.14, mat: envM(0xffffff, 0.95, { map: t }), washOp: 0.45 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + UEU) / (2 * UEU); uv[i * 2 + 1] = 1 - (p.getZ(i) + UEU) / (2 * UEU); }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return B;
    };
    const ueWrap = (inner, y = UEY - 0.001) => { const o = new THREE.Group(); if (y != null) inner.position.y += y; o.add(inner); return o; };          // piece() 会把外层放回原点，里面这一层留着自己的位置
    const ueNoRay = (g) => { g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } }); return g; };
    const ueSpots = (x, r, n, a, b2, c, rgb) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${rgb},${a + r() * b2})`; x.beginPath(); x.ellipse(r() * 1024, r() * 1024, 4 + r() * c, 3 + r() * c * 0.6, r() * 3, 0, 7); x.fill(); } };
    // ── 家具（合进景里）
    const ueTable = (q, x, z, w, d, h, top, leg) => { q.push(ub(x, h - 0.003, z, w, 0.006, d, top)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) q.push(ub(x + sx * (w / 2 - 0.006), (h - 0.006) / 2, z + sz * (d / 2 - 0.006), 0.006, h - 0.006, 0.006, leg)); };
    const ueChair = (q, x, z, yaw, c, h = 0.046) => {          // 椅子：靠背在坐的人身后
      q.push(ub(x, h - 0.003, z, 0.042, 0.006, 0.04, c, yaw));
      for (const [dx, dz] of [[-0.017, -0.016], [0.017, -0.016], [-0.017, 0.016], [0.017, 0.016]]) { const [px, pz] = ueRot(x, z, yaw, dx, dz); q.push(ub(px, (h - 0.006) / 2, pz, 0.004, h - 0.006, 0.004, c, yaw)); }
      const [bx, bz] = ueRot(x, z, yaw, 0, -0.019); q.push(ub(bx, h + 0.03, bz, 0.042, 0.05, 0.005, c, yaw));
    };
    const ueStool = (q, x, z, h = 0.047, c = 0x8f969c) => { q.push(uc(x, h - 0.003, z, 0.017, 0.006, 0x5c7068), uc(x, h / 2, z, 0.003, h, c), uc(x, 0.002, z, 0.013, 0.004, c)); };
    const UEWX = 0.38, UEWING = [0.1, 0.09], UEWA = Math.atan2(0.09, 0.1);          // 后墙只到 ±0.38，两头各折一小段往前（地面是椭圆，墙不出界）
    const ueWings = (q, c, h = 0.22) => { for (const s of [-1, 1]) q.push(ub(s * (UEWX + UEWING[0] / 2), h / 2, -0.3 + UEWING[1] / 2, Math.hypot(...UEWING) + 0.006, h, 0.012, c, -s * UEWA)); };
    const ueRR = (x, x0, y0, w, h, r) => { x.beginPath(); x.moveTo(x0 + r, y0); x.lineTo(x0 + w - r, y0); x.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); x.lineTo(x0 + w, y0 + h - r); x.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); x.lineTo(x0 + r, y0 + h); x.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); x.lineTo(x0, y0 + r); x.quadraticCurveTo(x0, y0, x0 + r, y0); x.closePath(); };          // 圆角矩形（不用 roundRect，老浏览器没有）
    // ── 第 1、2 段：快餐店的一角（冷光）。后墙上一排灯箱菜单（画着汉堡和比萨，没有字）、右边一张月历；柜台后面一个店员；前面一张小桌，男孩坐在这里
    const UF = { table: [0.02, 0.092], th: 0.072, seat: [0.02, 0.028], tray: [0.02, 0.098], side: [0.36, -0.07], c1: [0.32, -0.126], c2: [0.4, -0.126], staff: [-0.25, -0.255], cz: -0.2, cy: 0.103, cal: [0.235, 0.155] };
    const ueFastGround = () => ueGround(5, '#dfe1e0', (x, X, Z, S, r) => {
      const T = 0.05; for (let gx = -0.7; gx < 0.7; gx += T) for (let gz = -0.7; gz < 0.7; gz += T) { const odd = (Math.round(gx / T) + Math.round(gz / T)) & 1; x.fillStyle = odd ? '#cdd1d1' : '#e7e9e8'; x.fillRect(X(gx), Z(gz), S(T) + 1, S(T) + 1); }
      ueSpots(x, r, 260, 0.03, 0.04, 30, '120,125,128');
    });
    const ueMenuTex = () => canvasTex(1024, 192, (x, w, h) => {          // 灯箱菜单：三格图，画汉堡、比萨、一份套餐；不写字
      x.fillStyle = '#2d3a38'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) { const x0 = 18 + i * (w - 36) / 3, cw = (w - 36) / 3 - 14; x.fillStyle = '#f6f2e6'; x.fillRect(x0, 16, cw, h - 32); const cx = x0 + cw / 2, cy = h / 2 + 8;
        const burger = (bx, by, s) => { x.fillStyle = '#d9a05a'; x.beginPath(); x.ellipse(bx, by - 18 * s, 54 * s, 34 * s, 0, Math.PI, 0); x.fill(); x.fillStyle = '#7fae4e'; x.fillRect(bx - 58 * s, by - 18 * s, 116 * s, 9 * s); x.fillStyle = '#6b3f2a'; x.fillRect(bx - 54 * s, by - 9 * s, 108 * s, 16 * s); x.fillStyle = '#d9a05a'; x.fillRect(bx - 52 * s, by + 7 * s, 104 * s, 15 * s); };
        const pizza = (px, py, s) => { x.fillStyle = '#d99a4e'; x.beginPath(); x.arc(px, py, 50 * s, 0, 7); x.fill(); x.fillStyle = '#e8c45a'; x.beginPath(); x.arc(px, py, 42 * s, 0, 7); x.fill(); x.fillStyle = '#b8473a'; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(px + Math.cos(k * 0.9) * 26 * s * (k % 2 ? 1 : 0.5), py + Math.sin(k * 0.9) * 26 * s * (k % 2 ? 1 : 0.5), 7 * s, 0, 7); x.fill(); } };
        if (i === 0) burger(cx, cy + 6, 1.1); else if (i === 1) pizza(cx, cy - 6, 1.2); else { burger(cx - 46, cy + 8, 0.75); pizza(cx + 52, cy - 4, 0.8); } }
    });
    const ueCalTex = () => canvasTex(512, 448, (x, w, h) => { x.fillStyle = '#f5f3ec'; x.fillRect(0, 0, w, h); x.fillStyle = '#5d6f80'; x.fillRect(0, 0, w, 70); x.strokeStyle = 'rgba(90,100,110,0.35)'; x.lineWidth = 2; for (let i = 0; i <= 7; i++) { x.beginPath(); x.moveTo(i * w / 7, 84); x.lineTo(i * w / 7, h); x.stroke(); } for (let j = 0; j <= 5; j++) { x.beginPath(); x.moveTo(0, 84 + j * (h - 84) / 5); x.lineTo(w, 84 + j * (h - 84) / 5); x.stroke(); } x.fillStyle = '#6e7a86'; x.font = 'bold 22px sans-serif'; x.textAlign = 'left'; let d = 1; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { if (d <= 30) x.fillText(String(d), i * w / 7 + 8, 84 + j * (h - 84) / 5 + 26); d++; } });
    const ueFastSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xd9dfe3;
      q.push(ub(0, 0.11, -0.3, UEWX * 2, 0.22, 0.012, wall), ub(0, 0.035, -0.293, UEWX * 2, 0.07, 0.004, 0xc2cbd1)); ueWings(q, wall);          // 后墙、墙裙
      q.push(ub(-0.18, 0.05, UF.cz, 0.4, 0.1, 0.07, 0xe8eaeb), ub(-0.18, 0.03, UF.cz + 0.036, 0.4, 0.024, 0.002, 0x4f7466), ub(-0.18, UF.cy - 0.002, UF.cz, 0.41, 0.006, 0.082, 0x8e979d), ub(-0.34, UF.cy + 0.012, UF.cz - 0.01, 0.034, 0.02, 0.026, 0x3b3f46));          // 柜台、收银机
      ueTable(q, ...UF.table, 0.15, 0.085, UF.th, 0xc9b08e, 0x7d848b); ueChair(q, ...UF.seat, 0, 0xb4533c);
      ueTable(q, ...UF.side, 0.15, 0.075, UF.th, 0xc9b08e, 0x7d848b); ueChair(q, ...UF.c1, 0, 0xb4533c); ueChair(q, ...UF.c2, 0, 0xb4533c);
      g.add(ueEnv(q, 0.85));
      const menu = mesh(new THREE.PlaneGeometry(0.38, 0.072), M(0xffffff, 0.6, { map: ueMenuTex(), emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.55 }), g, -0.18, 0.19, -0.2925); menu.material.emissiveMap = menu.material.map; menu.castShadow = false; menu.material.userData.inkKeepTextures = true;
      const cal = new THREE.Group(); cal.position.set(UF.cal[0], UF.cal[1], -0.2925); g.add(cal); SX.cal = cal;
      const face = mesh(new THREE.PlaneGeometry(0.12, 0.105), ueGlowable(ueInk(M(0xffffff, 0.8, { map: ueCalTex() }))), cal, 0, 0, 0); face.material.userData.inkKeepTextures = true; face.castShadow = false;
      SX.calCells = []; const cw = 0.12 / 7, ch = (0.105 - 0.105 * 84 / 448) / 5, y0 = 0.105 / 2 - 0.105 * 84 / 448;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const m = ueGlowable(ueInk(M(0xd9a05a, 0.6, { transparent: true, opacity: 0 }))); const c = mesh(new THREE.CircleGeometry(Math.min(cw, ch) * 0.34, 16), m, cal, -0.06 + (i + 0.62) * cw, y0 - (j + 0.55) * ch, 0.0012); c.castShadow = false; c.userData.noFrame = true; SX.calCells.push({ m, c, i, j }); }
      return ueWrap(ueNoRay(g));
    };
    // ── 吃的东西（每样自己一个材质，能亮）。尺寸比真实的放大一些
    const ueBurger = (s = 1) => {          // 汉堡：下层面包、生菜、肉饼、芝士；上层面包单独一块，能掀起来
      const g = new THREE.Group(), r = 0.0135 * s;
      const lo = ueProp([uc(0, 0.003 * s, 0, r, 0.006 * s, 0xd9a35e), uc(0, 0.0068 * s, 0, r * 1.07, 0.0014 * s, 0x7fae4e), uc(0, 0.0094 * s, 0, r * 0.98, 0.0042 * s, 0x6b3f2a), ub(0, 0.0119 * s, 0, r * 1.45, 0.0009 * s, r * 1.45, 0xf0c040, 0.6)], 0.7); g.add(lo);
      const top = new THREE.Group(); top.position.y = 0.0122 * s; g.add(top);
      const tg = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), sd = []; const rr = ueRand(3); for (let i = 0; i < 9; i++) { const a = rr() * 6.28, d = 0.25 + rr() * 0.5; sd.push(us(Math.cos(a) * r * d, r * 0.62 * Math.sqrt(1 - d * d) + 0.0002, Math.sin(a) * r * d, 0.0012 * s, 0.0006 * s, 0.0008 * s, 0xf6ecd2, 0, a)); }
      const tp = ueProp([[tg, ueMx(0, 0, 0, 0, 0, 0, r, r * 0.62, r), 0xd99a52], ...sd], 0.6); top.add(tp);
      g.userData.top = top; g.userData.mats = [lo.material, tp.material]; return g;
    };
    const uePizzaSlice = () => {          // 一角比萨：饼边、芝士、几片香肠
      const g = new THREE.Group(), sh = new THREE.Shape(), L = 0.032, W = 0.024; sh.moveTo(0, 0); sh.lineTo(W / 2, L); sh.quadraticCurveTo(0, L * 1.08, -W / 2, L); sh.lineTo(0, 0);
      const base = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: false }); base.rotateX(-Math.PI / 2);
      const q = [[base, null, 0xe6c057], uc(0, 0.0034, -L * 1.0, 0.003, W * 1.02, 0xcf8f48, 0, Math.PI / 2)];
      for (const [px, pz] of [[0, -0.01], [0.004, -0.02], [-0.004, -0.022], [0.001, -0.028]]) q.push(uc(px, 0.0033, pz, 0.0028, 0.0007, 0xb4473a));
      const m = ueProp(q, 0.6); g.add(m); g.userData.mats = [m.material]; return g;
    };
    const uePizza = () => {          // 一整张比萨，放在木板上，切成几块
      const g = new THREE.Group(), r = 0.026, q = [uc(0, 0.0015, 0, r + 0.004, 0.003, 0xa77d55), uc(0, 0.0045, 0, r, 0.003, 0xcf8f48), uc(0, 0.0058, 0, r * 0.86, 0.0012, 0xe6c057)];
      const rr = ueRand(8); for (let i = 0; i < 11; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r * 0.7; q.push(uc(Math.cos(a) * d, 0.0066, Math.sin(a) * d, 0.0032, 0.0006, 0xb4473a)); }
      for (let i = 0; i < 3; i++) q.push(ub(0, 0.0068, 0, r * 1.7, 0.0004, 0.0006, 0x8a6a40, i * Math.PI / 3));
      const m = ueProp(q, 0.6); g.add(m); g.userData.mats = [m.material]; return g;
    };
    const ueHeapGeo = (r, h, seed) => { const geo = new THREE.ConeGeometry(r, h, 18, 4); const p = geo.attributes.position, rr = ueRand(seed); for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < h / 2 - 1e-5) { const k = 1 + (rr() - 0.5) * 0.18; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } geo.translate(0, h / 2, 0); geo.computeVertexNormals(); return geo; };
    const ueSaucer = (q, r) => q.push(uc(0, 0.0008, 0, r, 0.0016, 0xe0473a), uc(0, 0.0018, 0, r * 0.8, 0.0006, 0xc93d31));          // 强调色的小碟子：托着这一刻的主角
    const ueHeap = (kind) => {          // 盐：一小撮；糖：一小堆，亮晶晶；脂肪：一块淡黄的油脂。都放在强调色的小碟上
      const g = new THREE.Group(), q = []; let m;
      if (kind === 'fat') { ueSaucer(q, 0.0145); q.push(us(0, 0.005, 0, 0.0112, 0.0042, 0.0088, 0xf1dc96), us(0.0035, 0.0072, -0.001, 0.0065, 0.0028, 0.0052, 0xf5e4a8)); m = ueProp(q, 0.28); }
      else { const salt = kind === 'salt', r = salt ? 0.0068 : 0.0092, h = salt ? 0.0072 : 0.0094; ueSaucer(q, r + 0.0035); q.push([ueHeapGeo(r, h, salt ? 11 : 13), ueMx(0, 0.0016, 0), salt ? 0xf0f1f2 : 0xfbf8ee]);
        const rr = ueRand(salt ? 5 : 9); for (let i = 0; i < 10; i++) { const a = rr() * 6.28, d = r * (1.02 + rr() * 0.25); q.push(ub(Math.cos(a) * d, 0.0022, Math.sin(a) * d, 0.0008, 0.0008, 0.0008, salt ? 0xe9ebec : 0xfffdf4, rr() * 3, rr() * 3)); }
        m = ueProp(q, salt ? 0.85 : 0.35); }
      g.add(m); g.userData.mats = [m.material]; return g;
    };
    const ueTray = (food = true) => {          // 快餐托盘：垫纸、汉堡、一角比萨；盐、脂肪、糖的三个小碟藏着，读到才出来
      const g = new THREE.Group(), tm = ueProp([ub(0, 0.002, 0, 0.088, 0.004, 0.058, 0x4f6f64), ub(0, 0.0043, 0, 0.074, 0.0006, 0.046, 0xf1ead8)], 0.7); g.add(tm);
      const B = ueBurger(); B.position.set(-0.019, 0.0046, -0.004); B.userData.home = B.position.clone(); g.add(B); const Z = uePizzaSlice(); Z.position.set(0.022, 0.0046, 0.014); Z.rotation.y = 0.35; g.add(Z);
      g.userData = { tray: tm, burger: B, pizza: Z, mats: [tm.material, ...B.userData.mats, ...Z.userData.mats] }; return g;
    };
    // ── 第 2 段后半到第 5 段：家。左边厨房（灶台岛、后面的橱柜和冰箱），中间饭桌，右边沙发和茶几；后墙一扇窗、一面钟、一扇门
    const UH = { isl: [-0.33, -0.078], ih: 0.095, cook: [-0.33, -0.14], table: [0.07, 0.03], th: 0.072, mum: [0.025, -0.046], boy: [0.115, -0.046], dad: [0.197, 0.03], sofa: [0.32, -0.17], sofaSeat: [0.32, -0.163], coffee: [0.32, -0.082], ch: 0.038, door: [-0.13, -0.3], clock: [0.07, 0.198], win: [0.24, 0.145] };
    const ueHomeGround = () => ueGround(13, '#c9ad88', (x, X, Z, S, r) => {
      const PH = S(0.045); for (let j = 0; j < 1024 / PH + 1; j++) { let px = -r() * 200; while (px < 1024) { const L = 120 + r() * 200, v = r() * 22 - 11; x.fillStyle = `rgb(${196 + v},${166 + v},${128 + v})`; x.fillRect(px + 2, j * PH + 2, L - 3, PH - 3); px += L; } }
      const T = 0.05; for (let gx = -0.7; gx < -0.21; gx += T) for (let gz = -0.7; gz < 0.06; gz += T) { x.fillStyle = (Math.round(gx / T) + Math.round(gz / T)) & 1 ? '#d6d4cd' : '#e4e2dc'; x.fillRect(X(gx), Z(gz), S(T) + 1, S(T) + 1); }          // 厨房的地砖
      x.fillStyle = '#9fa6a0'; ueRR(x, X(0.21), Z(-0.235), S(0.22), S(0.2), S(0.02)); x.fill(); x.strokeStyle = 'rgba(240,236,226,0.6)'; x.lineWidth = S(0.004); ueRR(x, X(0.22), Z(-0.225), S(0.2), S(0.18), S(0.016)); x.stroke();          // 沙发前的地毯
    });
    const ueHomeSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xe9e3d8, zb = -0.3, [dx] = UH.door, dw = 0.07, dh = 0.195;
      q.push(ub((-UEWX + dx - dw / 2) / 2, 0.11, zb, dx - dw / 2 + UEWX, 0.22, 0.012, wall), ub((UEWX + dx + dw / 2) / 2, 0.11, zb, UEWX - dx - dw / 2, 0.22, 0.012, wall), ub(dx, (0.22 + dh) / 2, zb, dw, 0.22 - dh, 0.012, wall)); ueWings(q, wall);          // 后墙（门洞留出来）
      q.push(ub(dx - dw / 2 - 0.003, dh / 2, zb + 0.005, 0.006, dh, 0.014, 0xbfb3a0), ub(dx + dw / 2 + 0.003, dh / 2, zb + 0.005, 0.006, dh, 0.014, 0xbfb3a0), ub(dx, dh + 0.003, zb + 0.005, dw + 0.012, 0.006, 0.014, 0xbfb3a0));          // 门框
      q.push(ub(dx, 0.105, zb - 0.07, 0.16, 0.21, 0.004, 0xcfd8d8), ub(dx, 0.004, zb - 0.035, 0.09, 0.004, 0.07, 0xb7bcb4));          // 门外：淡淡的楼道
      const [wx, wy] = UH.win; q.push(ub(wx, wy, zb + 0.007, 0.2, 0.1, 0.004, 0xbfb3a0), ub(wx, wy - 0.052, zb + 0.012, 0.21, 0.006, 0.016, 0xd8cfc0));          // 窗框、窗台
      q.push(ub(-0.285, UH.ih / 2, -0.262, 0.19, UH.ih, 0.06, 0xdcd6cb), ub(-0.285, UH.ih, -0.262, 0.194, 0.006, 0.064, 0x8f8a82), ub(-0.285, 0.195, -0.276, 0.19, 0.06, 0.035, 0xd3ccbf));          // 后面的橱柜、上柜
      { const fx = -0.432, fz = -0.215; q.push(ub(fx, 0.098, fz, 0.068, 0.196, 0.06, 0xe4e7e7, UEWA), ub(fx + 0.024, 0.13, fz + 0.03, 0.003, 0.05, 0.004, 0x9aa0a4, UEWA)); }          // 冰箱（贴着左边折过来的墙）
      q.push(ub(UH.isl[0], UH.ih / 2, UH.isl[1], 0.165, UH.ih, 0.066, 0xd9d3c7), ub(UH.isl[0], UH.ih, UH.isl[1], 0.172, 0.006, 0.072, 0x8f8a82), ub(UH.isl[0], UH.ih + 0.0035, UH.isl[1], 0.07, 0.0012, 0.046, 0x2b2d31));          // 灶台岛（台面、灶）
      ueTable(q, ...UH.table, 0.205, 0.112, UH.th, 0xb58a5c, 0x8a6643);
      ueChair(q, ...UH.mum, 0, 0x9a7650); ueChair(q, ...UH.boy, 0, 0x9a7650); ueChair(q, ...UH.dad, -Math.PI / 2, 0x9a7650);
      { const [sx, sz] = UH.sofa, c = 0x8c9aa6, c2 = 0x7d8b97; q.push(ub(sx, 0.024, sz, 0.16, 0.03, 0.062, c2), ub(sx, 0.042, sz + 0.004, 0.15, 0.012, 0.056, c), ub(sx, 0.07, sz - 0.03, 0.16, 0.07, 0.016, c2), ub(sx - 0.083, 0.05, sz, 0.014, 0.05, 0.064, c2), ub(sx + 0.083, 0.05, sz, 0.014, 0.05, 0.064, c2)); }          // 沙发
      ueTable(q, ...UH.coffee, 0.11, 0.052, UH.ch, 0xa88a68, 0x6f5a44);
      q.push(uc(-0.045, 0.025, -0.268, 0.016, 0.05, 0xb07a52), ...[0, 1, 2, 3].map((i) => us(-0.045 + Math.cos(i * 1.6) * 0.012, 0.065 + (i % 2) * 0.016, -0.268 + Math.sin(i * 1.6) * 0.008, 0.02, 0.026, 0.018, i % 2 ? 0x6f8a5c : 0x7d9466)));          // 门边一盆绿植
      g.add(ueEnv(q, 0.88));
      SX.tableRunM = ueTintable(ueGlowable(ueInk(M(0xe9e2d2, 0.85)))); { const r = mesh(new THREE.BoxGeometry(0.19, 0.0008, 0.042), SX.tableRunM, g, UH.table[0], UH.th + 0.0004, UH.table[1] + 0.034); r.castShadow = false; }          // 饭桌上的桌旗：收尾那一桌饭时换成强调色
      SX.winM = M(0xfff4dc, 0.4, { emissive: new THREE.Color(0xfff1d6), emissiveIntensity: 0.6 }); const gl = mesh(new THREE.PlaneGeometry(0.19, 0.09), SX.winM, g, wx, wy, zb + 0.0095); gl.castShadow = false; SX.winMesh = gl;
      g.add(ueProp([ub(wx, wy, zb + 0.0105, 0.004, 0.09, 0.002, 0xf3efe6), ub(wx, wy, zb + 0.0105, 0.19, 0.004, 0.002, 0xf3efe6)], 0.6));          // 窗格
      const [cx, cy] = UH.clock, clk = new THREE.Group(); clk.position.set(cx, cy, zb + 0.008); g.add(clk); SX.clock = clk;
      const cf = ueProp([uc(0, 0, 0, 0.024, 0.004, 0x2f3338, Math.PI / 2), uc(0, 0, 0.0021, 0.021, 0.001, 0xf6f3ea, Math.PI / 2), ...Array.from({ length: 12 }, (_, i) => ub(Math.sin(i * Math.PI / 6) * 0.017, Math.cos(i * Math.PI / 6) * 0.017, 0.003, 0.0012, i % 3 ? 0.002 : 0.004, 0.0006, 0x3b3f46, 0, 0, -i * Math.PI / 6))], 0.6); clk.add(cf);
      const hand = (L, w, c) => { const h = new THREE.Group(); h.position.z = 0.0034; clk.add(h); const m = mesh(new THREE.BoxGeometry(w, L, 0.0008), ueInk(M(c, 0.6)), h, 0, L / 2 - 0.002, 0); m.castShadow = false; return h; };
      SX.hourH = hand(0.011, 0.0022, 0x24272c); SX.minH = hand(0.016, 0.0014, 0x24272c); SX.clockM = cf.material;
      const door = new THREE.Group(); door.position.set(dx - dw / 2, 0, zb + 0.004); g.add(door); SX.door = door;
      door.add(ueProp([ub(dw / 2, dh / 2, 0, dw - 0.002, dh - 0.002, 0.006, 0xa7876a), ub(dw * 0.82, dh * 0.5, 0.005, 0.004, 0.012, 0.006, 0xd9c79a), ub(dw / 2, dh * 0.72, 0.0032, dw * 0.7, dh * 0.3, 0.0008, 0x96785d), ub(dw / 2, dh * 0.3, 0.0032, dw * 0.7, dh * 0.34, 0.0008, 0x96785d)], 0.75));
      const lamp = new THREE.Group(); lamp.position.set(UH.table[0], 0.2, UH.table[1]); g.add(lamp); SX.lamp = lamp;          // 饭桌上方的吊灯
      lamp.add(ueProp([uc(0, 0.04, 0, 0.0008, 0.08, 0x3b3f46), [new THREE.ConeGeometry(0.03, 0.022, 24, 1, true), ueMx(0, 0, 0), 0xe9dcc0]], 0.7, { shadow: false, extra: { side: THREE.DoubleSide } }));
      SX.bulbM = M(0xfff2d0, 0.4, { emissive: new THREE.Color(0xffd890), emissiveIntensity: 0 }); mesh(new THREE.SphereGeometry(0.006, 12, 8), SX.bulbM, lamp, 0, -0.008, 0).castShadow = false;
      SX.lampHalo = glowHalo(0.12, 0xffc878, 0); SX.lampHalo.position.set(0, -0.01, 0); lamp.add(SX.lampHalo);
      SX.lampPool = glowPool(0.17, 0xffc070, 0); SX.lampPool.position.set(UH.table[0], 0.0004, UH.table[1]); g.add(SX.lampPool);
      return ueWrap(ueNoRay(g));
    };
    const ueBowl = (q, x, z, r, c = 0xf2efe8, h = 0.62) => q.push([ueLathe([[r * 0.45, 0], [r * 0.5, 0.0012], [r * 0.92, r * h * 0.7], [r, r * h]], 22), ueMx(x, 0, z), c], uc(x, 0.0007, z, r * 0.47, 0.0014, c));
    const uePlate = (q, x, z, r, c = 0xf2efe8) => q.push([ueLathe([[0.0001, 0], [r * 0.7, 0], [r * 0.78, 0.0012], [r, 0.0026], [r * 0.98, 0.003]], 26), ueMx(x, 0, z), c]);
    const ueDish = (kind) => {          // 家常菜：一盘青菜、一条鱼、一盘番茄炒蛋、一碗汤、一碗米饭
      const g = new THREE.Group(), q = [], rr = ueRand(kind.length * 7 + 3);
      if (kind === 'rice') { ueBowl(q, 0, 0, 0.0115); q.push(us(0, 0.0068, 0, 0.0103, 0.0042, 0.0103, 0xfbf9f2)); }
      else if (kind === 'soup') { ueBowl(q, 0, 0, 0.016, 0xf2efe8, 0.6); q.push(uc(0, 0.0082, 0, 0.0148, 0.0008, 0xe8cf90)); for (let i = 0; i < 6; i++) q.push(us((rr() - 0.5) * 0.018, 0.0088, (rr() - 0.5) * 0.018, 0.0032, 0.0008, 0.002, i % 2 ? 0x6f9a4e : 0xe2c14e, 0, rr() * 3)); }
      else { uePlate(q, 0, 0, 0.019);
        if (kind === 'greens') for (let i = 0; i < 14; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * 0.011; q.push(us(Math.cos(a) * d, 0.004 + rr() * 0.003, Math.sin(a) * d, 0.0062, 0.0016, 0.0032, i % 3 ? 0x5f9a48 : 0x86b85a, 0, a)); }
        if (kind === 'fish') { q.push(us(-0.002, 0.0048, 0, 0.0135, 0.0036, 0.0058, 0xc9a06a), [UECONE, ueMx(0.0135, 0.0048, 0, 0, 0, Math.PI / 2, 0.005, 0.008, 0.0015), 0xb88e5a], uc(-0.009, 0.0068, 0, 0.0018, 0.0008, 0x7cae58)); for (let i = 0; i < 4; i++) q.push(ub(-0.008 + i * 0.004, 0.0082, 0, 0.0006, 0.0006, 0.007, 0x6a9a4a)); }
        if (kind === 'tomegg') for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * 0.011; q.push(us(Math.cos(a) * d, 0.0045 + rr() * 0.002, Math.sin(a) * d, 0.0042, 0.0026, 0.0036, i % 2 ? 0xd8584a : 0xf0cd4e, rr() * 3, rr() * 3)); } }
      const m = ueProp(q, 0.55, { extra: { side: THREE.DoubleSide } }); g.add(m); g.userData.mats = [m.material]; return g;
    };
    const ueChop = () => { const g = new THREE.Group(); g.add(ueProp([ub(-0.0012, 0, 0, 0.0008, 0.0008, 0.03, 0x8a5a34), ub(0.0012, 0, 0, 0.0008, 0.0008, 0.03, 0x8a5a34)], 0.6, { shadow: false })); return g; };
    const ueMealTray = (kind) => {          // 三餐各一份：早饭（面包、鸡蛋、一杯牛奶）、午饭（米饭和菜）、晚饭（一碗面）
      const g = new THREE.Group(), q = [ub(0, 0.0015, 0, 0.052, 0.003, 0.04, kind === 'b' ? 0xe0473a : 0xc6c9c4)];
      if (kind === 'b' || kind === 'b2') { uePlate(q, -0.006, 0.002, 0.016); q.push(ub(-0.011, 0.006, 0.002, 0.012, 0.004, 0.013, 0xe9cc93, 0.3), ub(-0.009, 0.0095, 0.0, 0.012, 0.004, 0.013, 0xf0d9a6, -0.2), uc(0.0005, 0.0048, 0.008, 0.0055, 0.0008, 0xfbfaf4), us(0.0005, 0.0056, 0.008, 0.0024, 0.0012, 0.0024, 0xf2b43a));
        q.push([ueLathe([[0.0001, 0], [0.0052, 0], [0.0058, 0.018], [0.0055, 0.0185]], 18), ueMx(0.016, 0.003, -0.008), 0xe4eef0], uc(0.016, 0.0115, -0.008, 0.0052, 0.015, 0xfbfbf6)); }          // 牛奶：杯里的一层白
      else if (kind === 'l') { ueBowl(q, -0.01, 0.0, 0.0105); q.push(us(-0.01, 0.0095, 0, 0.0095, 0.0038, 0.0095, 0xfbf9f2)); uePlate(q, 0.011, 0.002, 0.012); for (let i = 0; i < 6; i++) q.push(us(0.011 + (i % 3 - 1) * 0.005, 0.0055, 0.002 + (i > 2 ? 0.004 : -0.003), 0.004, 0.0015, 0.0025, i % 2 ? 0x5f9a48 : 0xa8673f)); }
      else { ueBowl(q, 0, 0, 0.016); for (let i = 0; i < 9; i++) q.push(uc((i % 3 - 1) * 0.004, 0.0088, (Math.floor(i / 3) - 1) * 0.004, 0.0035, 0.0015, 0xf0e2b8, 0, Math.PI / 2 * (i % 2))); q.push(us(0.004, 0.0098, -0.003, 0.004, 0.0012, 0.003, 0x6f9a4e)); }
      const m = ueProp(q, 0.6, { extra: { side: THREE.DoubleSide } }); g.add(m); g.userData.mats = [m.material]; return g;
    };
    const ueWok = () => {          // 炒锅：锅里的青菜和肉片
      const g = new THREE.Group(), q = [[ueLathe([[0.0001, 0], [0.012, 0.0005], [0.022, 0.006], [0.025, 0.011]], 24), null, 0x34373c], uc(-0.034, 0.009, 0, 0.0018, 0.022, 0x5a4636, 0, Math.PI / 2)];
      const rr = ueRand(21); for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * 0.013; q.push(us(Math.cos(a) * d, 0.0052 + rr() * 0.002, Math.sin(a) * d, 0.0048, 0.0014, 0.0028, i % 3 ? 0x5f9a48 : 0xb86f4a, 0, a)); }
      const m = ueProp(q, 0.5, { extra: { side: THREE.DoubleSide } }); g.add(m); g.userData.mats = [m.material];
      g.userData.steam = [0, 1, 2].map((i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.userData.noFrame = true; s.raycast = () => {}; g.add(s); return s; });
      return g;
    };
    const ueSpatula = () => { const g = new THREE.Group(); g.add(ueProp([ub(0, 0.012, 0, 0.0016, 0.026, 0.0016, 0x5a4636), ub(0, -0.003, 0, 0.007, 0.007, 0.0008, 0x9aa0a6)], 0.5, { shadow: false })); return g; };
    // ── 第 4 段的零食和水果
    const ueIce = () => { const g = new THREE.Group(), q = [[ueLathe([[0.0001, 0], [0.004, 0], [0.0075, 0.009], [0.0078, 0.0095]], 18), null, 0xe9eef0], us(-0.0025, 0.011, 0, 0.0052, 0.0045, 0.0052, 0xf3b9c4), us(0.003, 0.0112, 0.001, 0.005, 0.0043, 0.005, 0xfaf3e2), ub(0.005, 0.016, -0.002, 0.0012, 0.012, 0.0006, 0xc9cdd0, 0, 0.3, 0.4)]; const m = ueProp(q, 0.4, { extra: { side: THREE.DoubleSide } }); g.add(m); g.userData.mats = [m.material]; return g; };
    const ueSweets = () => { const g = new THREE.Group(), q = [], cols = [0xe2c14e, 0x6fa8d8, 0xe48ab0, 0x8fc46a, 0xf0a24a, 0xb48ae0]; const P = [[-0.008, 0.002], [0.004, -0.004], [0.012, 0.005], [-0.002, 0.009], [0.006, 0.013], [-0.012, 0.012]];
      P.forEach(([x, z], i) => { const a = i * 1.1; q.push(us(x, 0.003, z, 0.0042, 0.0028, 0.0028, cols[i], 0, a)); for (const s of [-1, 1]) q.push([UECONE, ueMx(x + Math.cos(a) * s * 0.0055, 0.003, z - Math.sin(a) * s * 0.0055, 0, a, s * Math.PI / 2, 0.0026, 0.0035, 0.0018), cols[i]]); });
      const m = ueProp(q, 0.35); g.add(m); g.userData.mats = [m.material]; return g; };
    const ueChoc = () => { const g = new THREE.Group(), q = [ub(0, 0.0022, 0, 0.034, 0.0044, 0.016, 0x5b3624), ub(0.012, 0.0026, 0, 0.012, 0.0052, 0.0172, 0xc9d0d4)]; for (let i = 0; i < 4; i++) q.push(ub(-0.014 + i * 0.006, 0.0045, 0, 0.0007, 0.0005, 0.016, 0x4a2b1c)); q.push(ub(0, 0.0045, 0, 0.022, 0.0005, 0.0007, 0x4a2b1c)); const m = ueProp(q, 0.45); g.add(m); g.userData.mats = [m.material]; return g; };
    const ueAppleGeo = () => { const geo = new THREE.SphereGeometry(0.0085, 18, 14); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.0085, k = 1 - 0.25 * Math.exp(-((1 - Math.abs(y)) * 6)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * 0.9); } geo.computeVertexNormals(); return geo; };
    const ueApple = (c = 0xd2402f) => { const g = new THREE.Group(), q = [[ueAppleGeo(), ueMx(0, 0.0077, 0), c], uc(0, 0.016, 0, 0.0007, 0.004, 0x5a4030, 0.2), us(0.0022, 0.0168, 0, 0.0028, 0.0007, 0.0014, 0x6a9a4a, 0, 0, 0.5)]; const m = ueProp(q, 0.42); g.add(m); g.userData.mats = [m.material]; return g; };
    const ueFruit = () => { const g = new THREE.Group(), q = []; ueBowl(q, 0, 0, 0.024, 0xd9cdb6, 0.42);          // 一碗水果：苹果、橙子、香蕉、一串葡萄
      q.push([ueAppleGeo(), ueMx(-0.008, 0.012, 0.004), 0xc8443a], [ueAppleGeo(), ueMx(0.009, 0.0125, 0.006), 0x9cc04e], us(0.001, 0.013, -0.01, 0.0085, 0.0085, 0.0085, 0xf0a23a));
      const ban = new THREE.TorusGeometry(0.016, 0.0034, 8, 16, 1.4); q.push([ban, ueMx(-0.006, 0.006, -0.002, Math.PI / 2 - 0.25, 0, 0.6), 0xf0d25a]);
      for (let i = 0; i < 7; i++) q.push(us(0.012 + (i % 3) * 0.0035, 0.017 - Math.floor(i / 3) * 0.003, -0.006 + (i % 2) * 0.003, 0.0028, 0.0028, 0.0028, 0x7d5a8e));
      const m = ueProp(q, 0.45, { extra: { side: THREE.DoubleSide } }); g.add(m); g.userData.mats = [m.material]; return g; };
    const ueBag = (c, w, h, d) => { const g = new THREE.Group(); g.add(ueProp([ub(0, 0, 0, w, h, d, c), ub(0, h / 2 + 0.002, 0, w * 0.4, 0.002, 0.002, 0x2a2a2e)], 0.7)); return g; };
    const ueHeart = () => { const g = new THREE.Group(), q = [us(-0.0042, 0.0035, 0, 0.0055, 0.0055, 0.0045, 0xcf4a44), us(0.0042, 0.0035, 0, 0.0055, 0.0055, 0.0045, 0xcf4a44), [UECONE, ueMx(0, -0.004, 0, Math.PI, 0, 0, 0.0088, 0.012, 0.0062), 0xcf4a44]];
      const m = ueGlowable(ueInk(UEVC(0.5, { transparent: true, opacity: 0.94, depthTest: false }))); const me = new THREE.Mesh(ueMerge(q), m); me.renderOrder = 12; me.raycast = () => {}; me.userData.noFrame = true; me.userData.noOutline = true; g.add(me); g.userData.mats = [m]; ueTintable(m); return g; };
    // ── 第 3 段：上午的教室。黑板在左边（学生侧着身朝它坐），后墙两扇窗，阳光照进来
    const UC = { seats: [[-0.08, -0.14], [0.14, -0.14], [0.36, -0.14], [-0.08, 0.06], [0.14, 0.06]], boy: 4, board: [-0.35, -0.03], teacher: [-0.27, 0.095] };
    const ueClassGround = () => ueGround(17, '#c9cfc6', (x, X, Z, S, r) => { const T = 0.06; x.strokeStyle = 'rgba(120,130,118,0.28)'; x.lineWidth = 2; for (let v = -0.7; v < 0.7; v += T) { x.beginPath(); x.moveTo(X(v), 0); x.lineTo(X(v), 1024); x.stroke(); x.beginPath(); x.moveTo(0, Z(v)); x.lineTo(1024, Z(v)); x.stroke(); } ueSpots(x, r, 200, 0.03, 0.04, 30, '110,120,108'); });
    const ueBoardTex = () => canvasTex(512, 192, (x, w, h) => { x.fillStyle = '#2f4a3e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(240,240,228,0.9)'; x.font = '34px sans-serif'; x.fillText('12 + 8 = 20', 40, 64); x.fillText('36 ÷ 4 = 9', 40, 124); x.strokeStyle = 'rgba(240,240,228,0.85)'; x.lineWidth = 4; x.beginPath(); x.moveTo(330, 150); x.lineTo(450, 150); x.lineTo(390, 50); x.closePath(); x.stroke(); x.fillText('3', 300, 110); });
    const ueClassSet = () => {
      const g = new THREE.Group(), q = [], wall = 0xe3e6df;
      q.push(ub(0, 0.11, -0.3, UEWX * 2, 0.22, 0.012, wall)); ueWings(q, wall);          // 后墙
      for (const wx of [-0.02, 0.24]) q.push(ub(wx, 0.15, -0.293, 0.15, 0.11, 0.004, 0xc0c4bc), ub(wx, 0.094, -0.288, 0.16, 0.006, 0.014, 0xd2d5cd));
      q.push(ub(UC.board[0] - 0.006, 0.14, UC.board[1], 0.008, 0.115, 0.3, 0x6b5a46), ub(UC.board[0] + 0.006, 0.08, UC.board[1], 0.016, 0.005, 0.28, 0x8a7a64));          // 活动黑板：框、粉笔槽、两条腿
      for (const dz of [-0.12, 0.12]) q.push(ub(UC.board[0] - 0.006, 0.042, UC.board[1] + dz, 0.006, 0.084, 0.006, 0x6b5a46), ub(UC.board[0] - 0.006, 0.003, UC.board[1] + dz, 0.05, 0.006, 0.008, 0x6b5a46));
      q.push(ub(-0.27, 0.035, -0.17, 0.06, 0.07, 0.09, 0xb59a72));          // 讲台
      UC.seats.forEach(([sx, sz]) => { ueTable(q, sx - 0.05, sz, 0.04, 0.072, 0.066, 0xc9ab80, 0x7a7f86); ueChair(q, sx, sz, -Math.PI / 2, 0x7a7f86); });
      g.add(ueEnv(q, 0.88));
      const bd = mesh(new THREE.PlaneGeometry(0.28, 0.1), M(0xffffff, 0.85, { map: ueBoardTex() }), g, UC.board[0] - 0.0015, 0.14, UC.board[1]); bd.rotation.y = Math.PI / 2; bd.material.userData.inkKeepTextures = true; bd.castShadow = false; SX.boardM = ueGlowable(bd.material);
      SX.classWinM = M(0xfff6e0, 0.4, { emissive: new THREE.Color(0xfff3d8), emissiveIntensity: 0.75 }); for (const wx of [-0.02, 0.24]) { const w = mesh(new THREE.PlaneGeometry(0.14, 0.1), SX.classWinM, g, wx, 0.15, -0.2905); w.castShadow = false; }
      for (const [px, pz] of [[0.0, -0.17], [0.26, -0.17]]) { const p = glowPool(0.09, 0xfff0c8, 0.32); p.position.set(px, 0.0006, pz); p.scale.set(1, 1.6, 1); g.add(p); }          // 窗里照进来的光落在地上
      const books = []; UC.seats.forEach(([sx, sz], i) => { const bq = [ub(-0.004, 0, 0, 0.022, 0.0016, 0.03, 0xf3efe2, 0, 0, 0.05), ub(0.004, 0, 0, 0.022, 0.0016, 0.03, 0xf3efe2, 0, 0, -0.05), ub(0, -0.001, 0, 0.046, 0.0012, 0.032, i === UC.boy ? 0x4f7fa8 : 0x8a9aa8)]; const b = ueProp(bq, 0.8); b.position.set(sx - 0.05, 0.0675, sz); b.rotation.y = Math.PI / 2; g.add(b); books.push(b); if (i === UC.boy) SX.bookM = b.material; });
      SX.books = books;
      return ueWrap(ueNoRay(g));
    };
    // ── 人
    const uePerson = (o = {}) => {
      const H = o.H ?? 0.17, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; ueGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe4bb98, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), sleeve = o.sleeve != null ? mk(o.sleeve, 0.85) : top, fore = o.fore === 'skin' ? skin : o.fore != null ? mk(o.fore, 0.85) : sleeve;
      const thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin: thigh, foot: shoe, torso: top, upper: sleeve, fore, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.skinM = skin; P.topM = top;
      hairCap(P, hair, o.long ? 1.07 : 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.05 * H, 0.034 * H); f.scale.set(1.9, 0.5, 1.0); }          // 刘海
      if (o.cap != null) { const cm = mk(o.cap, 0.6); const c = mesh(new THREE.SphereGeometry(0.064 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.03 * H, -0.006 * H); c.scale.set(0.97, 0.92, 1.05); c.rotation.x = -0.18; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.042 * H, 0.004 * H, 16, 1, false, -0.8, 1.6), cm, P.head, 0, 0.04 * H, 0.034 * H); br.rotation.x = -0.12; br.scale.set(0.9, 1, 0.85); }
      if (o.apron != null) { const am = mk(o.apron, 0.85); mesh(new THREE.BoxGeometry(0.12 * H, 0.3 * H, 0.006 * H), am, P.spine, 0, 0.1 * H, (o.girl ? 0.05 : 0.053) * H); }
      if (o.coat != null) { const cm = mk(o.coat, 0.85); const sk = mesh(new THREE.CylinderGeometry(0.075 * H, 0.092 * H, 0.2 * H, 16, 1, true), cm, P.spine, 0, -0.09 * H, 0); sk.material.side = THREE.DoubleSide; }          // 白大褂的下摆
      if (o.stetho) { const sm = mk(0x2a2e34, 0.5); const t = mesh(new THREE.TorusGeometry(0.036 * H, 0.0035 * H, 6, 20, Math.PI * 1.2), sm, P.spine, 0, 0.27 * H, 0.02 * H); t.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI * 0.4 + Math.PI); mesh(new THREE.SphereGeometry(0.008 * H, 8, 6), mk(0xb9c0c6, 0.3), P.spine, 0.03 * H, 0.18 * H, 0.05 * H); }
      if (o.glasses) { const gm = mk(0x2a2a2e, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.014 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = UEY; P.seat = 0; SX.all.push(P); return P;
    };
    // ── 人的进出、走动
    const ueIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const ueOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const uePut = (F, x, z, face, d = 0) => { F.root.position.set(x, F.baseY, z); F.mv = null; if (F.walkOn) { F.walkOn = null; if (F.pzKeep) poseSet(F, F.pzKeep); F.pzKeep = null; } if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) ueIn(F, d); };
    const ueFace = (F, y) => { F.yaw = y; };
    const ueWalk = (F, pts, dur, d = 0, face = null, o = {}) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => ueV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face, run: !!o.run, ease: o.ease !== false }; };
    const ueAct = (F, k, o = {}) => { F.act = k ? { k, t: 0, ...o } : null; };
    const ueSit = (F, on, seat = 0) => { F.chair = on ? 1 : 0; F.seat = on ? seat : 0; poseSet(F, on ? { sit: 1 } : {}); };
    const ueShow = (o, on, d = 0) => { const u = o.userData; u.want = on ? 1 : 0; u.wd = d; if (on && !o.visible) { o.visible = true; u.k = u.k ?? 0; } };
    const ueShowTick = (o, dt) => { const u = o.userData; u.k = u.k ?? 0; if (u.wd > 0) { u.wd -= dt; return; } const to = u.want ? 1 : 0; u.k = to > u.k ? Math.min(1, u.k + dt / 0.35) : to < u.k ? Math.max(0, u.k - dt / 0.3) : u.k; o.visible = u.k > 0.005; o.scale.setScalar(Math.max(0.001, (u.k < 1 ? (to ? back(u.k) : ease(u.k)) : 1) * (u.s0 ?? 1))); };
    const ueReg = (o, place, x, y, z, s0 = 1) => { o.position.set(x, y, z); o.userData.place = place; o.userData.home = o.position.clone(); o.userData.s0 = s0; o.userData.want = 0; o.userData.k = 0; o.visible = false; o.scale.setScalar(0.001); ueNoRay(o); TH.add(o); SX.props.push(o); return o; };
    // ── 亮：常亮（暖光）、脉冲、强调色
    const uePulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const ueGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const ueTint = (mats, v) => { for (const m of mats) if (m && m.userData.tk != null) m.userData.tkTo = v; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', -0.03, 0.1, -0.06, 1.02, 0.2, 0.5, TH); frameBox('stageC', -0.03, 0.11, 0.02, 1.02, 0.22, 0.68, TH);
      const pc = (SX.pc = {});
      SX.bases = { fast: ueFastGround(), home: ueHomeGround(), class: ueClassGround() };
      for (const k in SX.bases) pc['g' + k] = piece(SX.bases[k], 0, 0, false);
      pc.fastset = piece(ueFastSet(), 0, 0, false); pc.homeset = piece(ueHomeSet(), 0, 0, false); pc.classset = piece(ueClassSet(), 0, 0, false);
      // 快餐店：男孩的托盘、旁边两位客人的托盘、店员递出来的一份、柜台上的比萨和三个汉堡、托盘上的盐脂肪糖
      const ty = UEY + UF.th;
      SX.tray = ueReg(ueTray(), 'fast', UF.tray[0], ty, UF.tray[1]);
      SX.heaps = { salt: ueHeap('salt'), fat: ueHeap('fat'), sugar: ueHeap('sugar') };
      [['salt', -0.036], ['fat', 0.0], ['sugar', 0.038]].forEach(([k, dx]) => ueReg(SX.heaps[k], 'fast', UF.tray[0] + dx, ty + 0.0005, UF.tray[1] + 0.045));
      SX.trayC = [ueReg(ueTray(), 'fast', UF.side[0] - 0.04, ty, UF.side[1] + 0.004, 0.85), ueReg(ueTray(), 'fast', UF.side[0] + 0.04, ty, UF.side[1] + 0.004, 0.85)];
      SX.trayS = ueReg(ueTray(), 'fast', -0.12, UEY + UF.cy, UF.cz + 0.012);
      SX.pizzaC = ueReg(uePizza(), 'fast', -0.25, UEY + UF.cy, UF.cz + 0.006);
      SX.burgers = [-0.04, 0.0, 0.04].map((dx) => ueReg(ueBurger(1.0), 'fast', -0.03 + dx - 0.06, UEY + UF.cy, UF.cz + 0.012));
      SX.heart = ueHeart(); SX.heart.visible = false; SX.heart.userData.k = 0; SX.heart.userData.want = 0; ueNoRay(SX.heart);
      // 家：锅、锅铲、一桌菜、三餐、早饭、零食、水果、苹果、医生的药箱
      SX.wok = ueReg(ueWok(), 'home', UH.isl[0], UEY + UH.ih + 0.002, UH.isl[1] - 0.004);
      SX.spatula = ueSpatula(); ueNoRay(SX.spatula); SX.spatula.visible = false; TH.add(SX.spatula);
      const dt0 = UEY + UH.th;
      SX.dishes = { fish: ueReg(ueDish('fish'), 'home', 0.022, dt0, 0.062), greens: ueReg(ueDish('greens'), 'home', 0.07, dt0, 0.066), tomegg: ueReg(ueDish('tomegg'), 'home', 0.118, dt0, 0.062), soup: ueReg(ueDish('soup'), 'home', 0.07, dt0, 0.018) };
      SX.rice = [ueReg(ueDish('rice'), 'home', 0.027, dt0, 0.008), ueReg(ueDish('rice'), 'home', 0.115, dt0, 0.008), ueReg(ueDish('rice'), 'home', 0.152, dt0, 0.034)];
      SX.chops = [[0.04, 0.008], [0.128, 0.008], [0.152, 0.05]].map(([x, z], i) => { const c = ueReg(ueChop(), 'home', x, dt0 + 0.001, z); c.rotation.y = i === 2 ? Math.PI / 2 : 0; return c; });
      SX.meals = ['b', 'l', 'd'].map((k, i) => ueReg(ueMealTray(k), 'home', 0.012 + i * 0.058, dt0, 0.04));
      SX.bfast = SX.meals[0];
      SX.dadB = ueReg(ueMealTray('b2'), 'home', 0.153, dt0, 0.032); SX.dadB.rotation.y = -Math.PI / 2;
      const ct = UEY + UH.ch;
      SX.ice = ueReg(ueIce(), 'home', UH.coffee[0] - 0.03, ct, UH.coffee[1] + 0.006, 1.15); SX.sweets = ueReg(ueSweets(), 'home', UH.coffee[0] + 0.004, ct, UH.coffee[1] + 0.004, 1.15); SX.choc = ueReg(ueChoc(), 'home', UH.coffee[0] + 0.03, ct, UH.coffee[1] - 0.008, 1.15);
      SX.sugar2 = ueReg(ueHeap('sugar'), 'home', UH.coffee[0] + 0.008, ct + 0.0005, UH.coffee[1] + 0.02);
      SX.fruit = ueReg(ueFruit(), 'home', UH.coffee[0] + 0.012, ct, UH.coffee[1] + 0.002, 1.1);
      SX.apple = ueReg(ueApple(), 'home', UH.coffee[0] - 0.025, ct, UH.coffee[1] + 0.012, 1.15);
      SX.dbag = ueBag(0x5b3a2a, 0.022, 0.016, 0.01); ueNoRay(SX.dbag); SX.dbag.visible = false; TH.add(SX.dbag);
      SX.pack = null;
      // 人
      SX.boy = uePerson({ H: 0.17, top: 0x56789a, pants: 0x3c414c, shoe: 0xf0eee8, hair: 0x18120f });
      { const pm = ueInk(M(0x3f5a74, 0.8)); ueGlowable(pm); SX.packM = pm; const pk = mesh(new THREE.BoxGeometry(0.11 * 0.17, 0.15 * 0.17, 0.05 * 0.17), pm, SX.boy.spine, 0, 0.19 * 0.17, -0.072 * 0.17); pk.visible = false; pk.scale.setScalar(0.001); pk.userData.noFrame = true; SX.pack = pk; }          // 书包（跑出门前一把背上）
      SX.mum = uePerson({ H: 0.176, girl: true, bob: true, top: 0xb98f72, pants: 0x55505c, hair: 0x2a1c14 });
      SX.dad = uePerson({ H: 0.19, top: 0x6f7d66, pants: 0x3a3f4a, hair: 0x18120f, glasses: true });
      SX.staff = uePerson({ H: 0.18, top: 0x3f6b5a, cap: 0x3f6b5a, apron: 0x2f4f44, pants: 0x2e3238, fore: 'skin' });
      SX.c1 = uePerson({ H: 0.174, girl: true, tail: true, top: 0x9a8fb0, pants: 0x4a4f5c, hair: 0x2a1c14 }); SX.c2 = uePerson({ H: 0.186, top: 0xb5a27c, pants: 0x3e4250 });
      SX.teacher = uePerson({ H: 0.178, girl: true, bob: true, top: 0x7d8aa0, pants: 0x3e3e46, hair: 0x2a1c14, glasses: true });
      SX.kids = [[0x18120f, 0], [0x2a1c14, 1], [0x18120f, 0], [0x2a1c14, 1]].map(([h, girl], i) => uePerson({ H: 0.166 + (i % 2) * 0.006, girl: !!girl, tail: !!girl, top: 0xf2f2ee, sleeve: 0x2f4a7a, pants: 0x2f4a7a, hair: h }));
      SX.doctor = uePerson({ H: 0.184, top: 0xf4f4f0, coat: 0xf4f4f0, pants: 0x4a4f5c, hair: 0x6e6a66, stetho: true });
      SX.boy.spine.add(SX.heart); SX.heart.position.set(0.007, 0.235 * 0.17, 0.05 * 0.17); SX.heart.userData.s0 = 0.85;
      // 颜色槽：bal = 男孩（some people、we、us、you）；chopin = 吃的东西；folk = 别的人
      const skinless = (P) => P.mats.filter((m) => m !== P.faceM);
      ACT.bal.mats.push(...skinless(SX.boy));
      ACT.folk.mats.push(...[SX.c1, SX.c2, SX.staff, SX.doctor, SX.dad].flatMap(skinless));
      ACT.chopin.mats.push(...SX.tray.userData.mats, ...SX.dishes.fish.userData.mats, ...SX.dishes.greens.userData.mats, ...SX.dishes.tomegg.userData.mats, ...SX.dishes.soup.userData.mats, ...SX.bfast.userData.mats, ...SX.apple.userData.mats);
      // 点画面：人和主要的东西用真实表面判前后
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); for (const o of SX.props) ray(o); ray(SX.cal); ray(SX.clock); ray(SX.door);
      SX.boyMats = skinless(SX.boy); SX.boyTorso = SX.boy.spine.children.find((o) => o.isMesh); SX.boyThighs = SX.boy.thigh.map((t) => t.children.find((o) => o.isMesh));
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const UETO = { calTo: 0, calSet: 'none', lidTo: 0, wideTo: 0, heartTo: 0, heartBad: 0, clockSpin: 0, doorTo: 0, lampTo: 0, steamTo: 0, nod: 0 };
    const ueReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, seqs: [], hold: null, mvB: null, dbagOn: false, packTo: 0 }, UETO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const m of SX.tintM) { m.userData.tkTo = 0; if (hard) { m.userData.tk = 0; m.color.copy(m.userData.c0); if (m.userData.base) m.userData.base.copy(m.userData.c0); } }
      for (const F of SX.all) { F.act = null; F.myYaw = null; F.lookTo = 0; F.hold2 = null; if (hard) { F.chair = 0; F.chK = 0; F.seat = 0; } }
      if (hard) { Object.assign(SX, { calN: 0, lid: 0, wide: 0, doorK: 0, lamp: 0, steam: 0, packK: 0 }); const Bg = SX.tray.userData.burger; Bg.position.copy(Bg.userData.home); for (const o of SX.props) { o.visible = false; o.userData.k = 0; o.userData.want = 0; o.position.copy(o.userData.home); } SX.heart.visible = false; SX.heart.userData.k = 0; SX.boy.root.scale.set(1, 1, 1); SX.pack.visible = false; SX.pack.scale.setScalar(0.001); SX.spatula.visible = false; SX.dbag.visible = false; SX.door.rotation.y = 0; SX.minH.rotation.z = 0; SX.hourH.rotation.z = -Math.PI * 2 * (7.25 / 12); }
      SX.heart.userData.want = 0;
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; F.shake = 0; F.upK = 0; F.walkOn = null; F.pzKeep = null; }
      SX.pops.clear(); ueReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着文章走
    const KEEP = { p1: [], p2: ['gfast', 'fastset'], p3: ['ghome', 'homeset'], p4: [], p5: ['ghome', 'homeset'] };
    const UESINK = { fastset: 0.05, homeset: 0.05, classset: 0.05 };          // 换地方：东西先退，地面最后（新地面铺满了才收）
    const UEPLACE = { fast: ['gfast', 'fastset'], home: ['ghome', 'homeset'], class: ['gclass', 'classset'] };
    const uePlace = (key, d = 0) => {          // 换到一个地方：用不着的依次退场，新地面从中间铺开（盖住旧的），景再长出来
      const pc = SX.pc, want = new Set(UEPLACE[key].map((k) => pc[k])), name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { const k = name.get(P); if (k && !want.has(P) && P.to > 0) sink(P, UESINK[k] ?? 0); });
      const fresh = SX.place && SX.place !== key; UEPLACE[key].forEach((k, i) => { const P = pc[k]; if (P.to < 1) rise(P, d + (fresh ? 0.15 : 0) + (i === 0 ? 0 : 0.35)); });
      for (const o of SX.props) if (o.userData.place !== key && o.userData.want) ueShow(o, 0, d + 0.3);
      SX.place = key;
    };
    const sceneTo = (key) => {          // 换段：世界不清空，用不着的依次退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, UESINK[name.get(P)] ?? 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.on = key;
      { let n = 0; for (const F of SX.all) { if (F.root.visible) ueOut(F, Math.min(0.5, 0.05 * n++)); else ueOut(F); } }
      { let n = 0; for (const o of SX.props) if (o.userData.want) ueShow(o, 0, Math.min(0.4, 0.04 * n++)); }
      SX.heart.userData.want = 0; SX.lampTo = 0; SX.steamTo = 0; SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const ueFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = ueFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const ueStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const ueTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy - (F.chair ? 0.06 : 0), 0);
    const ueAt = (o, dy = 0) => () => o.position.clone().add(ueV(0, dy, 0));
    const ueSeq = (items) => { SX.seqs.push({ t: 0, items: items.map((x) => ({ ...x })) }); };          // 一串跟着时间走的小动作（快进、拨时间时也一样走）
    const ueHandAt = (F, i = 1) => toTH(F.hand[i], 0, -0.02 * F.H, 0.006 * F.H);
    // ── 声音：锅里的滋啦声、咬苹果的一声、开门
    const ueSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const noise = (len, f, q, a, type = 'bandpass', at = 0, pw = 2) => { const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, pw); const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = a; s.connect(fl).connect(g).connect(SND.out); s.start(t0 + at); };
      if (kind === 'sizzle') noise(1.4, 5200, 0.6, 0.05, 'highpass', 0, 0.6);
      else if (kind === 'crunch') { noise(0.07, 2400, 0.9, 0.22); noise(0.06, 1500, 0.9, 0.14, 'bandpass', 0.07); }
      else if (kind === 'door') noise(0.12, 300, 1.2, 0.22, 'lowpass');
    };
    // ── 位置、动作
    const UEFRONT = 0;          // 朝镜头
    const ueYawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
    const ueSeatBoy = (d = 0) => { const B = SX.boy; uePut(B, ...UF.seat, UEFRONT, d); ueSit(B, 1, 0); };
    const ueBite = (F, obj, o = {}) => { ueAct(F, 'bite', { obj, i: o.i ?? 1, keep: !!o.keep, dur: o.dur ?? 1.3, crunch: !!o.crunch }); };
    const ueEat = (F, o = {}) => ueAct(F, 'eat', { ph: o.ph ?? 0, chop: o.chop });
    const ueFamily = (d = 0) => {          // 一家人在饭桌边坐好：妈妈、男孩在桌后，爸爸在桌子右头
      const B = SX.boy, Mu = SX.mum, Da = SX.dad; B.root.scale.set(1, 1, 1); SX.packTo = 0;
      uePut(Mu, ...UH.mum, 0, d); ueSit(Mu, 1); uePut(B, ...UH.boy, 0, d + 0.08); ueSit(B, 1); uePut(Da, ...UH.dad, -Math.PI / 2, d + 0.16); ueSit(Da, 1, 0.002);
    };
    const PX = {
      p1: {
        anchors: { bal: () => ueTop(SX.boy, 0.03), chopin: () => ueV(UF.tray[0], 0.14, UF.tray[1]) },
        beats: [
          { at: 0, run: () => { ueStart(); ueReset(); mood('day'); uePlace('fast'); const B = SX.boy; B.root.scale.set(1, 1, 1); uePut(B, -0.5, 0.16, Math.PI / 2, 0.3); setFace(B, 'smile'); ueWalk(B, [[-0.16, 0.12]], 1.6, 0.45, UEFRONT);
              uePut(SX.staff, ...UF.staff, UEFRONT, 0.5); setFace(SX.staff, 'smile'); [SX.c1, SX.c2].forEach((F, i) => { uePut(F, ...(i ? UF.c2 : UF.c1), UEFRONT, 0.6 + i * 0.1); ueSit(F, 1); ueEat(F, { ph: i * 0.8 }); setFace(F, 'smile'); }); SX.trayC.forEach((o, i) => ueShow(o, 1, 0.7 + i * 0.1));
              look('bal', () => ueTop(SX.boy, -0.06), { ang: 0.35, I: 0.8 }); } },          // Healthy eating is important：快餐店的一角铺开，男孩走进来
          { at: 6, run: () => { const B = SX.boy; poseSet(B, { up: 0.35 }); setFace(B, 'proud'); uePulse(SX.boyMats, 0, 0.9, 1.3); } },          // a healthy body：站得直直的，精神
          { at: 10, run: () => { const B = SX.boy; poseSet(B, {}); setFace(B, 'smile'); ueShow(SX.tray, 1); ueWalk(B, [[-0.07, 0.03], UF.seat], 0.75, 0, UEFRONT, { ease: false }); ueSeq([{ at: 0.35, fn: () => { ueGlow(SX.tray.userData.mats, 0.5); uePulse(SX.tray.userData.mats, 0, 1, 1.2); } }, { at: 0.8, fn: () => ueSit(B, 1) }]); look('chopin', () => ueV(UF.tray[0], UEY + UF.th + 0.01, UF.tray[1]), { ang: 0.3, I: 0.9 }); } },          // Both what we eat：桌上的托盘：吃的是什么；他坐下来
          { at: 13, run: () => { const B = SX.boy; ueGlow(SX.tray.userData.mats, 0.12); ueBite(B, SX.tray.userData.burger, { dur: 1.1 }); ueSeq([{ at: 0.5, fn: () => setFace(B, 'joy') }]); look('bal', () => ueTop(SX.boy, -0.05), { ang: 0.35, I: 0.8 }); } },          // we eat：拿起汉堡咬一口
          { at: 15, run: () => { setFace(SX.boy, 'smile'); } },          // and how we eat
        ],
        tableau: Array(2).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => ueTop(SX.boy, 0.03), chopin: () => ueV(UF.tray[0], 0.15, UF.tray[1]), folk: () => ueTop(SX.c1, 0.03) },
        beats: [
          { at: 0, run: () => { ueStart(); ueReset(); mood('day'); uePlace('fast'); const B = SX.boy; B.root.scale.set(1, 1, 1); ueSeatBoy(0.15); setFace(B, 'smile'); ueShow(SX.tray, 1, 0.2);
              uePut(SX.staff, ...UF.staff, UEFRONT, 0.3); setFace(SX.staff, 'smile'); [SX.c1, SX.c2].forEach((F, i) => { uePut(F, ...(i ? UF.c2 : UF.c1), UEFRONT, 0.35 + i * 0.1); ueSit(F, 1); setFace(F, 'smile'); }); SX.trayC.forEach((o, i) => ueShow(o, 1, 0.4 + i * 0.1)); } },          // For example：还是快餐店
          { at: 2, run: () => { [SX.c1, SX.c2].forEach((F, i) => ueEat(F, { ph: i * 0.8 })); uePulse([SX.c1, SX.c2].flatMap((F) => F.mats), 0.1, 0.8, 1.2); look('folk', () => ueV(UF.side[0], 0.1, UF.side[1]), { ang: 0.5, I: 0.8 }); } },          // some people have fast food：旁边桌上的两个人在吃快餐
          { at: 7, run: () => { SX.calSet = 'week'; SX.calTo = 4; look('folk', () => ueV(UF.cal[0], UF.cal[1], -0.29), { ang: 0.35, I: 0.9 }); } },          // every week：墙上的月历，每周六一格一格印上
          { at: 9, run: () => { const T = SX.staff; poseSet(T, { push: 0.8 }); ueShow(SX.trayS, 1); ueSeq([{ at: 0.6, fn: () => poseSet(T, {}) }]); look('folk', () => ueTop(T, -0.05), { ang: 0.4, I: 0.8 }); } },          // It is easy：店员一转身，一份就端出来了
          { at: 13, run: () => { const B = SX.boy; ueBite(B, SX.tray.userData.burger, { dur: 1.1 }); ueSeq([{ at: 0.55, fn: () => setFace(B, 'joy') }]); look('bal', () => ueTop(SX.boy, -0.05), { ang: 0.35, I: 0.85 }); } },          // and delicious!：咬一口，香
          { at: 17, run: () => { SX.lidTo = 1; setFace(SX.boy, 'neutral'); ueGlow(SX.tray.userData.mats, 0.2); look('chopin', () => ueV(UF.tray[0], UEY + UF.th + 0.012, UF.tray[1] + 0.02), { ang: 0.3, I: 0.95 }); } },          // But it often has：汉堡的上层面包掀起来
          { at: 20, run: () => { ueShow(SX.heaps.salt, 1); ueSeq([{ at: 0.3, fn: () => uePulse(SX.heaps.salt.userData.mats, 0, 1, 1.0) }]); } },          // salt：一小撮盐
          { at: 21, run: () => { ueShow(SX.heaps.fat, 1); ueSeq([{ at: 0.3, fn: () => uePulse(SX.heaps.fat.userData.mats, 0, 1, 1.0) }]); } },          // fat：一块脂肪
          { at: 23, run: () => { ueShow(SX.heaps.sugar, 1); ueSeq([{ at: 0.3, fn: () => uePulse(SX.heaps.sugar.userData.mats, 0, 1, 1.0) }]); setFace(SX.boy, 'surprise'); } },          // sugar：一小堆糖
          { at: 24, run: () => { const B = SX.boy; SX.lidTo = 0; ueSit(B, 0); B.act = null; setFace(B, 'neutral'); ueWalk(B, [[-0.075, 0.03], [-0.095, 0.11]], 0.8, 0.15, UEFRONT); look('bal', () => ueTop(SX.boy, -0.06), { ang: 0.35, I: 0.85 }); } },          // That makes us：站起来，走到桌边
          { at: 27, run: () => { const B = SX.boy; SX.wideTo = 0.45;          /* 长胖只轻轻宽一点，不把孩子画胖 */ poseSet(B, { bow: 0.6 }); setFace(B, 'surprise'); } },          // put on weight：身子慢慢宽了一圈，低头看看自己
          { at: 32, run: () => { const B = SX.boy; poseSet(B, {}); setFace(B, 'neutral'); [SX.c1, SX.c2].forEach((F) => { F.act = null; }); } },
          { at: 34, run: () => { ueShow(SX.pizzaC, 1); ueSeq([{ at: 0.3, fn: () => uePulse(SX.pizzaC.userData.mats, 0, 1, 1.1) }]); look('chopin', () => ueV(-0.16, UEY + UF.cy + 0.01, UF.cz), { ang: 0.4, I: 0.9 }); } },          // like pizza：柜台上一张比萨
          { at: 36, run: () => { SX.burgers.forEach((o, i) => { ueShow(o, 1, i * 0.22); ueSeq([{ at: 0.3 + i * 0.22, fn: () => uePulse(o.userData.mats, 0, 1, 0.9) }]); }); } },          // and hamburgers：汉堡一个、两个、三个摆出来（可数）
          { at: 37, run: () => { SX.calSet = 'often'; SX.calTo = 13; look('folk', () => ueV(UF.cal[0], UF.cal[1], -0.29), { ang: 0.35, I: 0.9 }); } },          // too often：月历上一格又一格，太多了
          { at: 41, run: () => { look('bal', () => toTH(SX.boy.spine, 0, 0.24 * 0.17, 0.05 * 0.17), { ang: 0.25, I: 0.9 }); } },          // heart problems later：不画心形符号（主代理定：是图示，只给词卡）
          { at: 42, run: () => { setFace(SX.boy, 'sad'); } },          // problems：只是神情，心脏问题交给词卡
          { at: 44, run: () => { const B = SX.boy; uePlace('home', 0.1); mood('gold', 0.8); for (const F of [SX.c1, SX.c2, SX.staff]) ueOut(F, 0.1); ueOut(B, 0); ueShow(SX.heart, 0); SX.heartTo = 0; SX.heartBad = 0;
              ueSeq([{ at: 0.55, fn: () => { SX.wideTo = 0; SX.wide = 0; ueSit(B, 0); uePut(B, ...UH.cook, UEFRONT, 0); setFace(B, 'focus'); ueShow(SX.wok, 1, 0.15); } }, { at: 1.0, fn: () => { ueAct(B, 'cook'); SX.steamTo = 1; ueSnd('sizzle'); } }]);
              look('bal', () => ueTop(SX.boy, -0.06), { ang: 0.4, I: 0.85 }); } },          // If you cook your own meals instead：换到家里的厨房，傍晚的暖光，他在灶台边炒菜
          { at: 51, run: () => { const B = SX.boy; setFace(B, 'smile'); ['fish', 'greens', 'tomegg', 'soup'].forEach((k, i) => ueShow(SX.dishes[k], 1, i * 0.25)); SX.rice.slice(0, 2).forEach((o, i) => ueShow(o, 1, 1.0 + i * 0.12)); look('chopin', () => ueV(UH.table[0], UEY + UH.th + 0.01, UH.table[1] + 0.03), { ang: 0.45, I: 0.85 }); } },          // you can make healthy … meals：一盘盘菜摆上饭桌
          { at: 55, run: () => { const B = SX.boy; B.act = null; SX.steamTo = 0.3; poseSet(B, { up: 0.2 }); setFace(B, 'proud'); const ms = Object.values(SX.dishes).flatMap((o) => o.userData.mats); ueGlow(ms, 0.45); uePulse(ms, 0, 1, 1.3); } },          // balanced：荤素一起亮：有鱼、有青菜、有蛋、有汤
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => ueTop(SX.boy, 0.03), chopin: () => ueV(UH.table[0], 0.14, UH.table[1]), folk: () => ueTop(SX.dad, 0.03) },
        beats: [
          { at: 0, run: () => { ueStart(); ueReset(); mood('day', 0.8); uePlace('home'); SX.minH.rotation.z = 0; SX.hourH.rotation.z = -Math.PI * 2 * (7 / 12); SX.bfast.position.copy(SX.bfast.userData.home);
              const D = SX.dad; uePut(D, ...UH.dad, -Math.PI / 2, 0.4); ueSit(D, 1, 0.002); setFace(D, 'smile'); ueShow(SX.dadB, 1, 0.5); ueSeq([{ at: 0.9, fn: () => ueEat(D) }]);
              look('chopin', () => ueV(UH.table[0], UEY + UH.th + 0.01, UH.table[1] + 0.01), { ang: 0.4, I: 0.8 }); } },          // Eating：早上的家，窗里是晨光，爸爸在桌边吃早饭
          { at: 1, run: () => { SX.meals.forEach((o, i) => { ueShow(o, 1, i * 0.3); ueSeq([{ at: 0.3 + i * 0.3, fn: () => uePulse(o.userData.mats, 0, 1, 0.9) }]); }); } },          // three meals a day：早饭、午饭、晚饭一份一份摆上桌（可数）
          { at: 7, run: () => { const B = SX.boy; B.root.scale.set(1, 1, 1); ueShow(SX.meals[1], 0); ueShow(SX.meals[2], 0); SX.mvB = { o: SX.bfast, a: SX.bfast.position.clone(), b: ueV(UH.boy[0], UEY + UH.th, 0.014), t: 0 };
              uePut(B, -0.22, -0.13, Math.PI / 2, 0); ueWalk(B, [[0.05, -0.1], [0.072, -0.052]], 1.5, 0.1, UEFRONT); setFace(B, 'neutral'); ueSeq([{ at: 1.65, fn: () => { ueWalk(B, [UH.boy], 0.35, 0, UEFRONT); ueSit(B, 1); } }]); look('bal', () => ueTop(SX.boy, -0.06), { ang: 0.4, I: 0.85 }); } },          // But some people：午饭、晚饭收起来，早饭挪到他的位子上；他走过来坐下
          { at: 10, run: () => { ueTint(SX.bfast.userData.mats, 0.4); ueGlow(SX.bfast.userData.mats, 0.35); } },          // don’t have breakfast：早饭一口没动
          { at: 13, run: () => { const B = SX.boy; B.shake = 1.4; setFace(B, 'listen'); poseSet(B, { sit: 1, push: 0.5 }); ueSeq([{ at: 0.9, fn: () => poseSet(B, { sit: 1 }) }]); } },          // Maybe they don’t feel hungry：看看早饭，摇摇头，推开
          { at: 18, run: () => { uePulse([SX.winM], 0, 1, 1.2); } },          // in the morning：窗里的晨光
          { at: 21, run: () => { const B = SX.boy; SX.clockSpin = 1; B.lookTo = 0.35; poseSet(B, { sit: 1, up: 0.4 }); setFace(B, 'surprise'); uePulse([SX.clockM], 0.1, 1, 1.2); look('bal', () => ueV(UH.clock[0], UH.clock[1], -0.29), { ang: 0.3, I: 0.85 }); } },          // or they are too busy：墙上的钟一下转过去，来不及了
          { at: 25, run: () => { const B = SX.boy; B.lookTo = 0; SX.clockSpin = 0; ueSit(B, 0); SX.packTo = 1; ueWalk(B, [[0.072, -0.1], [-0.05, -0.16], [UH.door[0], -0.262], [UH.door[0], -0.36]], 1.6, 0.12, null, { run: true, ease: false });
              ueSeq([{ at: 0.3, fn: () => { SX.doorTo = 1; ueSnd('door'); } }, { at: 1.6, fn: () => ueOut(B, 0) }, { at: 1.9, fn: () => { SX.doorTo = 0; } }]); look('chopin', () => ueV(UH.boy[0], UEY + UH.th + 0.01, 0.014), { ang: 0.3, I: 0.85 }); } },          // to eat anything：一把背上书包，跑出门去，早饭还在桌上
          { at: 29, run: () => { const D = SX.dad; ueGlow(SX.dadB.userData.mats, 0.5); uePulse(SX.dadB.userData.mats, 0, 1, 1.0); look('folk', () => ueTop(SX.dad, -0.05), { ang: 0.4, I: 0.85 }); } },          // But food：爸爸的那份早饭
          { at: 31, run: () => { ueSeq([{ at: 0.3, fn: () => { uePulse(SX.dad.mats, 0, 1, 1.4); ueGlow(SX.dad.mats.filter((m) => m !== SX.dad.faceM), 0.3); } }]); } },          // gives us energy：吃下去，暖暖的一股劲
          { at: 33, run: () => { const D = SX.dad; D.act = null; ueSit(D, 0); ueWalk(D, [[UH.dad[0] + 0.045, UH.dad[1] + 0.01]], 0.35, 0, -Math.PI / 2 + 0.6); ueSeq([{ at: 0.4, fn: () => { poseSet(D, { reach: 1, up: 0.3 }); setFace(D, 'joy'); } }]); ueGlow(SX.dadB.userData.mats, 0); } },          // energy：站起来，伸个懒腰，有精神
          { at: 34, run: () => { const D = SX.dad; ueSeq([{ at: 0.5, fn: () => { poseSet(D, {}); setFace(D, 'smile'); } }]); ueGlow(D.mats, 0); ueTint(SX.bfast.userData.mats, 1); ueGlow(SX.bfast.userData.mats, 0.6); uePulse(SX.bfast.userData.mats, 0, 1, 1.2); look('chopin', () => ueV(UH.boy[0], UEY + UH.th + 0.01, 0.014), { ang: 0.3, I: 0.95 }); } },          // If we don’t eat breakfast：没动的早饭和空椅子
          { at: 39, run: () => { uePlace('class', 0.05); mood('day', 0.7); ueOut(SX.dad, 0); const B = SX.boy; SX.packTo = 0; SX.packK = 0;
              ueSeq([{ at: 0.5, fn: () => { const [x, z] = UC.seats[UC.boy]; uePut(B, x, z, -Math.PI / 2, 0); ueSit(B, 1); poseSet(B, { sit: 1, hold: 0.5 }); setFace(B, 'neutral');
                SX.kids.forEach((K, i) => { const [kx, kz] = UC.seats[i]; uePut(K, kx, kz, -Math.PI / 2, 0.05 + i * 0.05); ueSit(K, 1); poseSet(K, { sit: 1, hold: 0.5 }); setFace(K, 'focus'); });
                uePut(SX.teacher, ...UC.teacher, 1.1, 0.2); setFace(SX.teacher, 'smile'); } }]);
              look('bal', () => ueTop(SX.boy, -0.05), { ang: 0.4, I: 0.85 }); } },          // it is easy：换到上午的教室
          { at: 43, run: () => { const B = SX.boy; ueAct(B, 'yawn'); ueSeq([{ at: 1.0, fn: () => { B.act = null; SX.nod = 1; setFace(B, 'focus'); } }]); } },          // feel sleepy：打个哈欠，头一点一点
          { at: 45, run: () => { const T = SX.teacher; T.pointT = ueV(UC.board[0] - 0.01, 0.14, UC.board[1] + 0.04); poseSet(T, { point: 1 }); SX.kids.forEach((K) => { K.lookTo = -0.15; }); uePulse([SX.boardM], 0, 0.8, 1.2); } },          // It is also hard：老师指着黑板，同学们都看着
          { at: 50, run: () => { const B = SX.boy; SX.nod = 0; poseSet(B, { sit: 1, hold: 0.5, up: 0.3 }); setFace(B, 'listen'); ueSeq([{ at: 0.7, fn: () => { poseSet(B, { sit: 1, hold: 0.5 }); SX.nod = 1; setFace(B, 'focus'); } }]); look('bal', () => ueTop(SX.boy, -0.05), { ang: 0.35, I: 0.9 }); } },          // to focus：他抬起头想专心，没撑住，头又垂下去
          { at: 53, run: () => { ueGlow([SX.bookM], 0.5); uePulse([SX.bookM], 0, 1, 1.2); } },          // our work or studies：桌上的课本
        ],
        tableau: Array(6).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => ueTop(SX.boy, 0.03), chopin: () => ueV(UH.coffee[0], 0.13, UH.coffee[1]), folk: () => ueTop(SX.doctor.root.visible ? SX.doctor : SX.mum, 0.03) },
        beats: [
          { at: 0, run: () => { ueStart(); ueReset(); mood('gold', 0.8); uePlace('home'); const B = SX.boy; B.root.scale.set(1, 1, 1); uePut(B, ...UH.sofaSeat, UEFRONT, 0.45); ueSit(B, 1, 0); setFace(B, 'smile');
              [SX.ice, SX.sweets, SX.choc].forEach((o, i) => ueShow(o, 1, 0.7 + i * 0.35)); look('bal', () => ueTop(SX.boy, -0.05), { ang: 0.4, I: 0.85 }); } },          // Some people also eat too many sweet things：下午，他坐在沙发上，茶几上冰激凌、糖果、巧克力一样样摆出来
          { at: 8, run: () => { uePulse(SX.ice.userData.mats, 0, 1, 1.0); ueGlow(SX.ice.userData.mats, 0.3); look('chopin', () => ueV(UH.coffee[0], UEY + UH.ch + 0.01, UH.coffee[1]), { ang: 0.3, I: 0.9 }); } },          // Ice cream
          { at: 10, run: () => { uePulse(SX.sweets.userData.mats, 0, 1, 1.0); ueGlow(SX.sweets.userData.mats, 0.3); } },          // sweets
          { at: 12, run: () => { uePulse(SX.choc.userData.mats, 0, 1, 1.0); ueGlow(SX.choc.userData.mats, 0.3); } },          // chocolate
          { at: 14, run: () => { const B = SX.boy; ueGlow([SX.ice, SX.sweets, SX.choc].flatMap((o) => o.userData.mats), 0); ueBite(B, SX.ice, { dur: 1.2 }); ueSeq([{ at: 0.6, fn: () => setFace(B, 'joy') }]); } },          // are delicious：拿起冰激凌吃一口，甜
          { at: 19, run: () => { ueShow(SX.sugar2, 1); ueSeq([{ at: 0.3, fn: () => uePulse(SX.sugar2.userData.mats, 0, 1, 1.0) }]); setFace(SX.boy, 'neutral'); } },          // lots of sugar：茶几上一小堆糖
          { at: 22, run: () => { const B = SX.boy; poseSet(B, { sit: 1, think: 1 }); setFace(B, 'sad'); look('bal', () => ueTop(SX.boy, -0.06), { ang: 0.35, I: 0.9 }); } },          // This can cause tooth problems：捂着腮帮子，牙疼
          { at: 28, run: () => { const B = SX.boy; B.pointT = ueV(UH.coffee[0] + 0.01, UEY + UH.ch + 0.01, UH.coffee[1]); poseSet(B, { sit: 1, lean: 0.4, point: 0.8 }); setFace(B, 'listen'); const Mu = SX.mum; SX.hold = { F: Mu, o: SX.fruit }; ueShow(SX.fruit, 1, 0.3); uePut(Mu, 0.12, -0.115, Math.PI / 2, 0.2); poseSet(Mu, { hold: 1 }); setFace(Mu, 'smile'); ueWalk(Mu, [[0.235, -0.06]], 1.1, 0.5, 1.2); } },          // When you want a snack：他又伸手拿零食；妈妈端着一碗水果过来
          { at: 32, run: () => { const Mu = SX.mum; poseSet(Mu, { hold: 1, lean: 0.3 }); look('folk', () => ueTop(SX.mum, -0.05), { ang: 0.4, I: 0.85 }); } },          // why don’t you have some fruit：递过来
          { at: 35, run: () => { const Mu = SX.mum, B = SX.boy; poseSet(Mu, { lean: 0.5, hold: 0.8 }); poseSet(B, { sit: 1 }); setFace(B, 'smile'); ueGlow(SX.fruit.userData.mats, 0.45); uePulse(SX.fruit.userData.mats, 0.3, 1, 1.2); look('chopin', () => ueV(UH.coffee[0], UEY + UH.ch + 0.01, UH.coffee[1]), { ang: 0.3, I: 0.9 }); } },          // have some fruit：一碗水果放在茶几上（不可数，一碗）
          { at: 38, run: () => { const Mu = SX.mum; [SX.ice, SX.sweets, SX.choc, SX.sugar2].forEach((o, i) => ueShow(o, 0, i * 0.1)); ueShow(SX.apple, 1, 0.2); ueSeq([{ at: 0.45, fn: () => { SX.hold = { F: Mu, o: SX.fruit, put: 0 }; } }, { at: 1.0, fn: () => { SX.hold = null; SX.fruit.position.copy(SX.fruit.userData.home); poseSet(Mu, {}); } }]); } },          // instead：零食和糖收走，换成水果
          { at: 39, run: () => { SX.doorTo = 1; ueSnd('door'); uePut(SX.doctor, UH.door[0], -0.34, UEFRONT, 0.1); SX.dbagOn = true; ueWalk(SX.doctor, [[UH.door[0], -0.25]], 0.7, 0.25, 0.7); setFace(SX.doctor, 'neutral'); ueGlow(SX.fruit.userData.mats, 0); } },          // After all：门开了，医生站在门口
          { at: 41, run: () => { const B = SX.boy; ueBite(B, SX.apple, { keep: true, dur: 1.2, crunch: true }); ueSeq([{ at: 0.65, fn: () => setFace(B, 'joy') }]); ueGlow(SX.apple.userData.mats, 0.5); look('chopin', () => ueTop(SX.boy, -0.07), { ang: 0.35, I: 0.9 }); } },          // an apple：他拿起一个苹果，咬一口
          { at: 45, run: () => { const Dc = SX.doctor; setFace(Dc, 'smile'); poseSet(Dc, { wave: 0.8 }); look('folk', () => ueTop(SX.doctor, -0.06), { ang: 0.35, I: 0.85 }); } },          // keeps the doctor：医生看见了，笑着摆摆手
          { at: 47, run: () => { const Dc = SX.doctor; poseSet(Dc, {}); ueWalk(Dc, [[UH.door[0] - 0.005, -0.335], [UH.door[0] - 0.035, -0.352]], 1.1, 0.15, -Math.PI / 2 - 0.3, { ease: false }); } },          // away：转身出门，走远了
        ],
        tableau: Array(5).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => ueTop(SX.boy, 0.03), chopin: () => ueV(UH.table[0], 0.15, UH.table[1]) },
        beats: [
          { at: 0, run: () => { ueStart(); ueReset(); mood('dusk', 0.8); uePlace('home'); SX.lampTo = 1; ueFamily(0.3);
              Object.values(SX.dishes).forEach((o, i) => ueShow(o, 1, 0.4 + i * 0.12)); SX.rice.forEach((o, i) => ueShow(o, 1, 0.5 + i * 0.1)); SX.chops.forEach((o, i) => ueShow(o, 1, 0.6 + i * 0.1));
              look('chopin', () => ueV(UH.table[0], UEY + UH.th + 0.01, UH.table[1] + 0.02), { ang: 0.55, I: 0.85 }); } },          // Remember：晚上，饭桌上方的灯亮了，一家人围着一桌菜坐好
          { at: 1, run: () => { [SX.mum, SX.boy, SX.dad].forEach((F, i) => { ueEat(F, { ph: i * 0.6, chop: true }); setFace(F, 'joy'); }); const ms = Object.values(SX.dishes).flatMap((o) => o.userData.mats); ueGlow(ms, 0.35); ueTint([SX.tableRunM], 1); uePulse(ms, 0.2, 1, 1.4); } },          // You are what you eat：吃得香，个个精神
          { at: 6, run: () => { [SX.mum, SX.boy, SX.dad].forEach((F) => setFace(F, 'smile')); SX.boy.upK = 0.25; } },
          { at: 10, run: () => { const ms = Object.values(SX.dishes).flatMap((o) => o.userData.mats); uePulse(ms, 0, 1, 1.2); } },          // healthy food：荤素搭配的菜
          { at: 13, run: () => { uePulse([SX.mum, SX.boy, SX.dad].flatMap((F) => F.mats.filter((m) => m !== F.faceM)), 0, 0.7, 1.3); [SX.mum, SX.boy, SX.dad].forEach((F) => setFace(F, 'joy')); } },          // having good eating habits：一家人按时坐在一起，好好吃饭
        ],
        tableau: Array(2).fill(() => {}),
      },
    };
    // ── 每帧
    const UEQ = new THREE.Quaternion(), UED = new V3();
    const ueArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const ueDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const ueMouth = (F) => toTH(F.head, 0, -0.03 * F.H, 0.06 * F.H);
    const uePose = (F, t, dt) => {          // 动作库之外的动作：吃（手在碗和嘴之间）、咬一口、炒菜、打哈欠、犯困点头、摇头
      const H = F.H, A = F.act, sitK = F.pk?.sit || 0;
      F.chK = damp(F.chK ?? 0, F.chair || 0, 8, dt);
      if (F.chK > 0.01) for (const i of [0, 1]) F.shin[i].rotation.x += 1.4 * F.chK * sitK;          // 坐椅子：小腿垂下来
      if (A) { A.t += dt; const at = A.t;
        if (A.k === 'eat') { const c = 0.5 - 0.5 * Math.cos((at + A.ph) * 3.6), y = ueL(0.2, 0.44, c), z = ueL(0.3, 0.1, c); ueArm(F, 1, 0.05, y, z, 1); ueArm(F, 0, -0.07, 0.2, 0.22, 0.8); F.neck.rotation.x += 0.18 * (1 - c); }
        else if (A.k === 'bite') { const k = A.dur, u = at < k * 0.35 ? ueSS(0, 1, at / (k * 0.35)) : at < k * 0.65 ? 1 : A.keep ? 1 : 1 - ueSS(0, 1, (at - k * 0.65) / (k * 0.35)); const y = ueL(0.24, 0.42, u), z = ueL(0.3, 0.1, u); ueArm(F, A.i, A.i ? 0.03 : -0.03, y, z, 1);
          const o = A.obj; if (o) { F.root.updateMatrixWorld(true); const hp = ueHandAt(F, A.i).add(ueV(0, -0.004, 0)), tg = o.parent === TH ? hp : o.parent.worldToLocal(TH.localToWorld(hp)); const w = A.keep ? ueSS(0, 1, at / (k * 0.35)) : u; o.position.lerpVectors(o.userData.home, tg, w); }
          if (A.crunch && !A.cr && at > k * 0.4) { A.cr = true; ueSnd('crunch'); }
          if (at > k * 0.35 && at < k * 0.7) F.neck.rotation.x += 0.12 * Math.sin((at - k * 0.35) / (k * 0.35) * Math.PI);
          if (!A.keep && at >= k) { if (o) o.position.copy(o.userData.home); F.act = null; } }
        else if (A.k === 'cook') { const a = at * 5.5; ueArm(F, 1, 0.04 + Math.cos(a) * 0.035, 0.12 + Math.sin(a) * 0.02, 0.36, 1); ueArm(F, 0, -0.16, 0.13, 0.32, 1); F.neck.rotation.x += 0.25; F.spine.rotation.x += 0.08; }
        else if (A.k === 'yawn') { const u = Math.sin(Math.min(1, at / 1.0) * Math.PI); ueArm(F, 1, 0.01, 0.44, 0.1, u); F.neck.rotation.x -= 0.25 * u; if (at > 0.1 && at < 0.9) setFace(F, 'sing'); } }
      if (SX.nod && F === SX.boy && SX.place === 'class') { const c = (SX.padT * 0.6) % 1, d = c < 0.8 ? ueSS(0, 0.8, c) : 1 - ueSS(0.8, 0.9, c); F.neck.rotation.x += 0.55 * d; F.spine.rotation.x += 0.12 * d; }
      if (F.shake > 0) { F.shake -= dt; F.neck.rotation.y += Math.sin(F.shake * 14) * 0.32 * Math.min(1, F.shake); }
      if (F.upK) F.neck.rotation.x -= 0.1 * F.upK;
      // 站的高度：地面 + 坐的高度 − 腿弯下去的那一截
      const p = F.root.position, base = UEY + (F.seat || 0) * F.chK;
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * (0.006 * (F.pk?.walk || 0) + 0.02 * (F.pk?.run || 0)) * H;
      F.gy = damp(F.gy ?? base, base, 14, dt);
      p.y = F.gy - ueDrop(F) + (sitK > 0.5 ? 0 : bob);
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      for (const s of SX.seqs) { s.t += dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      for (const k of ['fastset', 'homeset', 'classset']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走路、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = w.ease ? ueSS(0, 1, k0) * 0.6 + k0 * 0.4 : k0, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz);
            F.walkOn = k0 < 1 ? (w.run ? 'run' : 'walk') : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.myYaw) F.yaw = F.myYaw();
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002 && !F.myYaw) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { const key = F.walkOn; if (!F.pz[key]) { F.pzKeep = F.pz.walk || F.pz.run ? F.pzKeep : F.pz; poseSet(F, { [key]: 1, ...(F.pzKeep?.hold ? { hold: F.pzKeep.hold } : {}) }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt); uePose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * (F.walkOn === 'run' ? 14 : 3)) * (F.walkOn === 'run' ? 0.3 : 0.05);
      }
      // 东西的进出
      for (const o of SX.props) if (o.visible || o.userData.want) ueShowTick(o, dt);
      if (SX.heart.visible || SX.heart.userData.want) { ueShowTick(SX.heart, dt); const bad = SX.heartBad, ph = SX.padT * (bad ? 5.5 : 7.5), beat = bad ? Math.max(0, Math.sin(ph)) * (0.5 + 0.5 * Math.sin(ph * 0.37)) : Math.pow(Math.max(0, Math.sin(ph)), 3); SX.heart.scale.multiplyScalar(1 + 0.18 * beat); const m = SX.heart.userData.mats[0]; m.color.copy(UETMP.set(0xcf4a44).lerp(UEFOG, 0.5 * bad)); m.emissive.set(0xff6a50); m.emissiveIntensity = 0.35 * beat * (1 - 0.6 * bad); }
      // 汉堡的上层面包、男孩长胖
      SX.lid = damp(SX.lid || 0, SX.lidTo, 5, dt); { const T = SX.tray.userData.burger.userData.top; T.position.y = 0.0122 + 0.012 * SX.lid; T.rotation.z = 0.45 * SX.lid; T.position.x = -0.006 * SX.lid; }
      SX.wide = damp(SX.wide || 0, SX.wideTo, 1.6, dt); { const w = SX.wide; SX.boyTorso.scale.set(1 + 0.38 * w, 1, 1 + 0.55 * w); for (const m of SX.boyThighs) m.scale.set(1 + 0.25 * w, 1, 1 + 0.25 * w); }          // 长胖：肚子、腿粗了一圈，头不变
      // 月历：这几天一格一格印上
      { SX.calN = Math.min(SX.calTo, (SX.calN || 0) + dt * (SX.calSet === 'often' ? 14 : 5)); const order = [[0, 5], [1, 5], [2, 5], [3, 5], [0, 1], [0, 3], [1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3], [4, 1]];          // 每周六（这个月有四个）；太常吃：再加上每周二、周四
        SX.calCells.forEach((c) => { const n = order.findIndex(([j, i]) => j === c.j && i === c.i), v = n >= 0 ? clamp01(SX.calN - n) : 0; c.m.opacity = 0.85 * v; c.m.userData.glTo = v * 0.5; c.c.visible = v > 0.01; }); }
      // 锅、锅铲、热气
      { const B = SX.boy, cooker = SX.mum.act?.k === 'cook' && SX.mum.root.visible ? SX.mum : B.act?.k === 'cook' && B.root.visible ? B : null; SX.spatula.visible = !!cooker; if (cooker) { cooker.root.updateMatrixWorld(true); SX.spatula.position.copy(ueHandAt(cooker, 1)); SX.spatula.rotation.set(0.5, cooker.root.rotation.y, 0); SX.spatula.scale.setScalar(cooker.root.scale.x); }
        SX.steam = damp(SX.steam || 0, SX.steamTo, 2, dt); if (SX.wok.visible) SX.wok.userData.steam.forEach((s, i) => { const c = (SX.padT * 0.5 + i / 3) % 1; s.position.set(Math.sin(i * 2.1) * 0.006, 0.012 + c * 0.05, Math.cos(i * 1.7) * 0.004); s.scale.setScalar(0.6 + c * 1.4); s.material.opacity = 0.35 * SX.steam * Math.sin(c * Math.PI); }); }
      // 妈妈端着水果（放下时慢慢落到茶几上）、医生拎着药箱、早饭挪到他的位子、书包
      if (SX.hold) { const H0 = SX.hold, { F, o } = H0; F.root.updateMatrixWorld(true); const a = ueHandAt(F, 0), b2 = ueHandAt(F, 1), hp = a.add(b2).multiplyScalar(0.5).add(ueV(0, -0.012, 0)); if (H0.put != null) { H0.put = Math.min(1, H0.put + dt / 0.5); o.position.lerpVectors(hp, o.userData.home, ease(H0.put)); } else o.position.copy(hp); }
      if (SX.mvB) { const m = SX.mvB; m.t = Math.min(1, m.t + dt / 0.8); m.o.position.lerpVectors(m.a, m.b, ease(m.t)); if (m.t >= 1) SX.mvB = null; }
      { SX.packK = damp(SX.packK || 0, SX.packTo || 0, 8, dt); SX.pack.visible = SX.packK > 0.01; SX.pack.scale.setScalar(Math.max(0.001, SX.packK)); }
      { const Dc = SX.doctor, on = SX.dbagOn && Dc.root.visible; SX.dbag.visible = !!on; if (on) { Dc.root.updateMatrixWorld(true); SX.dbag.position.copy(ueHandAt(Dc, 0)).add(ueV(0, -0.012, 0)); SX.dbag.rotation.y = Dc.root.rotation.y; SX.dbag.scale.setScalar(Dc.root.scale.x); } }
      // 钟、门、灯、窗
      if (SX.clockSpin) { SX.minH.rotation.z -= dt * 4; SX.hourH.rotation.z -= dt * 4 / 12; }
      SX.doorK = damp(SX.doorK || 0, SX.doorTo, 5, dt); SX.door.rotation.y = -1.25 * SX.doorK;
      SX.lamp = damp(SX.lamp || 0, SX.lampTo, 2.5, dt); SX.bulbM.emissiveIntensity = 1.6 * SX.lamp; SX.lampHalo.material.opacity = 0.55 * SX.lamp; SX.lampPool.material.opacity = 0.42 * SX.lamp;
      { const night = nightness(); SX.winM.emissive.copy(UETMP.set(0xfff1d6).lerp(new THREE.Color(0x52608a), night)); SX.winM.emissiveIntensity = 0.6 - 0.25 * night + (SX.winM.userData.pl || 0); }
      // 亮：常亮 + 脉冲；强调色
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { if (m === SX.heart.userData.mats[0]) continue; const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(UEWARM); m.emissiveIntensity = v; } }
      for (const m of SX.tintM) { if (m === SX.heart.userData.mats[0]) continue; const u = m.userData; const old = u.tk; u.tk = damp(u.tk, u.tkTo, 4, dt); if (Math.abs(u.tk - old) > 1e-4 || u.tk > 0.001) { UETMP.copy(u.c0).lerp(UEACC, u.tk * 0.85); m.color.copy(UETMP); if (u.base) u.base.copy(UETMP); } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root), T = SX.tray.userData, D = Object.values(SX.dishes);
      return {
        boy: [SX.boy.root], boyB: [SX.boy.root], tray: [SX.tray], burger: [T.burger], pizza: [T.pizza], boyEat: [SX.boy.root, T.burger],
        custs: [SX.c1.root, SX.c2.root], people: [SX.c1.root, SX.c2.root, SX.boy.root], fastfood: [SX.tray], staff: [SX.staff.root], easy: [SX.staff.root, SX.trayS], cal: [SX.cal], calWeek: [SX.cal],
        salt: [SX.heaps.salt], fat: [SX.heaps.fat], sugar: [SX.heaps.sugar], heaps: Object.values(SX.heaps), pizzaC: [SX.pizzaC], burgers: SX.burgers, pizzaBurgers: [SX.pizzaC, ...SX.burgers],
        cook: [SX.boy.root, SX.wok], wok: [SX.wok], dishes: D, rice: SX.rice,
        meals3: SX.meals, bfast: [SX.bfast], clock: [SX.clock], door: [SX.door], win: [SX.winMesh], busy: [SX.boy.root, SX.clock], dad: [SX.dad.root], dadEat: [SX.dad.root, SX.dadB], dadFood: [SX.dadB],
        kids: R(SX.kids), teacher: [SX.teacher.root], book: SX.books, board: [SX.teacher.root],
        sweetAll: [SX.ice, SX.sweets, SX.choc], boySweets: [SX.boy.root, SX.ice, SX.sweets, SX.choc], boyIce: [SX.boy.root, SX.ice], ice: [SX.ice], sweets: [SX.sweets], choc: [SX.choc], sugar2: [SX.sugar2], fruit: [SX.fruit], apple: [SX.apple], boyApple: [SX.boy.root, SX.apple], doctor: [SX.doctor.root], mum: [SX.mum.root],
        family: [SX.mum.root, SX.boy.root, SX.dad.root], dinner: [...D, ...SX.rice], table: [...D, ...SX.rice, SX.mum.root, SX.boy.root, SX.dad.root],
      };
    };
