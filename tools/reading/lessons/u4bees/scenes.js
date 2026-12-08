    // ── We Can’t Live Without Bees（八上 Unit 4 Section B 1b）：一个巧思——超市货架和花田连成一条链。
    //   台上一块从书页隆起的草地。第 1、4 段左边是超市的一排货架（前面两筐水果、蔬菜，架上蜂蜜、牛奶、鸡蛋、巧克力），右边是花田、果苗、蜂箱，后面一头奶牛，前面一只母鸡。
    //   链条靠东西本身的位置和动作连起来：花田里的蜜蜂 → 果苗 → 水果筐 → 买东西的人；奶牛 → 牛奶；母鸡 → 鸡蛋。不画连线，读到 connected 时一环接一环亮一下、动一下。
    //   画面不说每样东西都是蜜蜂直接传粉：牛奶、鸡蛋各连着奶牛、母鸡；巧克力不连蜜蜂（可可花主要靠一种小蠓传粉，见词表）。
    //   1 货架摆满，买东西的人（代表“你”）提着空篮子走进来；读到 fruits、vegetables… 货架一样样空掉（almost no：每样只剩一件）；他转过来：失望、生气、难过；
    //     读到 you realize，右边的花田、果苗、蜂箱、奶牛、母鸡长出来；connected 一环接一环亮；one of the best examples：蜜蜂最亮，奶牛、母鸡两条链淡淡地亮
    //   2 台面换成一片花地：前面一排十株植物（八株靠蜜蜂传粉，两株小麦靠风），后面一片花；一只蜜蜂（强调色）一趟飞过一朵朵花，花心一朵朵沾上花粉；
    //     它带着花粉从一朵草莓花飞到另一朵；那朵花谢了结出草莓，其余七株也结果；without：蜜蜂都回蜂箱，十株里八株蔫下去，两株小麦还立着；
    //     For this reason：蜜蜂回来，植物缓过来；科学家来了；the most important animals：场上的几种动物里蜜蜂最亮
    //   3 开头还是那片花地（one of the most interesting animals：蜜蜂最亮，蝴蝶淡淡地亮）；接着花地沉下去，一块巢脾立起来：蜜蜂一起从上往下造蜂房；
    //     采蜜回来的蜜蜂带着蜜滴，为了存蜜，下面几排蜂房造出来，蜜一排排灌进去；身后升起太阳，远处一片新花开了，找到它的那只蜜蜂飞回来跳摆尾舞：
    //     摆尾跑的方向和竖直向上的夹角 = 新花和太阳方向的夹角，跑得越久食物越远；其余几只跟着跳完，照着这个方向飞出去
    //   4 回到货架和花田（货架还空着）；However：光冷下来，蜜蜂一只只少下去，花田褪色、果子缩回去；科学家发愁；读到 protect，蜜蜂飞回来，花田、果苗、货架、篮子一环接一环满起来
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.38;
    const LESSON_ACCENT = 0xf0a32a;
    const SX = { pops: new Set(), all: [], bees: [], padT: 0, pulses: [], hops: [], glowM: new Set() };
    const bzV = (x, y, z) => new V3(x, y, z);
    const bzInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const bzOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const bzL = (a, b, k) => a + (b - a) * k;
    const bzRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const GY = 0.012;          // 草地顶面的高度
    const WARM = new THREE.Color(0xffb640);
    // ── 几何：几块小零件合成一块，每块带自己的颜色（顶点色）；静止的东西按材质合成一个网格画
    const bzMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(bzV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), bzV(sx, sy, sz));
    const bzMerge = (parts) => {          // parts: [几何, 矩阵, 颜色]；返回带 position/normal/color 的几何，userData.ranges 记每块的顶点范围
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), ranges = []; let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } ranges.push([o, k]); o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.userData.ranges = ranges; g.computeBoundingSphere(); return g;
    };
    const bzPaint = (geo, idx, hex) => { const [o, k] = geo.userData.ranges[idx], c = new THREE.Color(hex), a = geo.attributes.color; for (let i = o; i < o + k; i++) a.setXYZ(i, c.r, c.g, c.b); a.needsUpdate = true; };
    const VC = (rough = 0.8, extra = {}) => bzInk(M(0xffffff, rough, { vertexColors: true, ...extra }));
    const bzGlowable = (m) => { m.emissive.copy(WARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; SX.glowM.add(m); return m; };
    const SPH = new THREE.SphereGeometry(1, 10, 8), SPH6 = new THREE.SphereGeometry(1, 7, 5), CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6), CYL10 = new THREE.CylinderGeometry(1, 1, 1, 10), BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 8);
    // ── 草地：从书页上隆起的一块
    const bzBase = () => pageBase({ rx: 0.52, rz: 0.33, h: () => GY, wob: 0.1, seed: 4, color: 0xc4c9b4, rise: 0.22 });
    // ── 花：五片花瓣一朵（花瓣、花心、茎分开合成，花心的颜色能改：被蜜蜂碰过的花心沾上花粉）
    const bzPetals = (parts, x, y, z, r, col, tilt = 0.35, yaw = 0, n = 5, pw = 0.6) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + yaw, m = new THREE.Matrix4().compose(bzV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw * 0.3, 0)), bzV(1, 1, 1)); const pm = new THREE.Matrix4().compose(bzV(Math.cos(a) * r * 0.62, 0, Math.sin(a) * r * 0.62), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0)), bzV(r * 0.62, r * 0.16, r * 0.62 * pw)); parts.push([SPH6, m.multiply(pm), col]); } };
    const FLCOL = [0xf3d24a, 0xf2f0ea, 0xe97aa0, 0xb68ad8, 0xf29a4a, 0xf6f2f4, 0xec6f6a, 0xf5e07a];
    const bzMeadow = (pts, seed, sc = 1) => {          // pts: [[x, z], …]；返回 { g, flowers: [V3 花心], cen: 花心网格 }
      const r = bzRand(seed), stems = [], pets = [], cens = [], tops = [];
      for (const [x, z] of pts) { const h = (0.022 + r() * 0.022) * sc, fr = (0.0065 + r() * 0.003) * sc, lean = (r() - 0.5) * 0.25, tx = x + Math.sin(lean) * h, ty = GY + h, col = FLCOL[Math.floor(r() * FLCOL.length)];
        stems.push([CYL6, bzMx(x + Math.sin(lean) * h * 0.5, GY + h / 2, z, 0, 0, -lean, 0.0008 * sc, h, 0.0008 * sc), 0x6f8d52]);
        if (r() < 0.6) stems.push([SPH6, bzMx(x + 0.004 * sc, GY + h * 0.35, z, 0, r() * 3, 0.6, 0.006 * sc, 0.0012 * sc, 0.0025 * sc), 0x7a9a5c]);
        bzPetals(pets, tx, ty, z, fr, col, 0.35 + r() * 0.2, r() * 6.28); cens.push([SPH6, bzMx(tx, ty + 0.0016, z, 0, 0, 0, fr * 0.55, fr * 0.36, fr * 0.55), 0x5d4a22]); tops.push(bzV(tx, ty + 0.004 * sc, z)); }
      const g = new THREE.Group(), sm = new THREE.Mesh(bzMerge(stems), bzGlowable(VC(0.9))), pm = new THREE.Mesh(bzMerge(pets), bzGlowable(VC(0.7))), cm = new THREE.Mesh(bzMerge(cens), bzGlowable(VC(0.6)));
      for (const m of [sm, pm, cm]) { m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; g.add(m); }
      return { g, flowers: tops, cen: cm, pet: pm, stem: sm, mats: [sm.material, pm.material, cm.material] };
    };
    const bzScatter = (cx, cz, rx, rz, n, seed, avoid = []) => { const r = bzRand(seed), out = []; let tries = 0; while (out.length < n && tries++ < n * 40) { const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = cx + Math.cos(a) * rx * d, z = cz + Math.sin(a) * rz * d; if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue; if (out.some(([px, pz]) => Math.hypot(px - x, pz - z) < (bzScatter.gap || 0.022))) continue; out.push([x, z]); } return out; };
    // ── 植物：茎和叶一块、花一块、果一块；八株靠蜜蜂传粉，两株小麦靠风
    const KIND = {
      straw: { h: 0.05, leaf: [[0.012, 0.012], [0.013, 0.02], [0.011, 0.03]], fl: [0xf7f5ee, 0xf2c23a], fr: 0.0075, fruit: 'straw' },
      pumpkin: { h: 0.048, leaf: [[0.022, 0.012], [0.02, 0.022]], fl: [0xf6b02c, 0xe08a1a], fr: 0.011, fruit: 'pumpkin' },
      blue: { h: 0.06, leaf: [], bush: true, fl: [0xf4e8ee, 0xe8c66a], fr: 0.006, fruit: 'blue' },
      egg: { h: 0.07, leaf: [[0.015, 0.025], [0.014, 0.04], [0.012, 0.055]], fl: [0xa77ad0, 0xf2c94a], fr: 0.0085, fruit: 'egg' },
      wheat: { h: 0.095, wheat: true },
    };
    const bzPlant = (kind, seed, sc = 1) => {
      const K = KIND[kind], r = bzRand(seed), P = { kind, g: new THREE.Group(), sway: null, bloom: 1, bloomTo: 1, fruitK: 0, fruitTo: 0, wilt: 0, wiltTo: 0, wind: !!K.wheat };
      P.sway = joint(P.g); P.g.scale.setScalar(sc);
      P.leafM = bzGlowable(bzInk(M(0x6e9a4e, 0.85))); P.leafM.userData.c0 = P.leafM.color.clone();
      const st = [];
      if (K.wheat) {
        P.earM = bzGlowable(bzInk(M(0x9fb35a, 0.7))); P.earM.userData.c0 = new THREE.Color(0x9fb35a); P.earM.userData.c1 = new THREE.Color(0xe0b54a);
        const ears = []; for (let i = 0; i < 3; i++) { const dx = (i - 1) * 0.006, h = K.h * (0.9 + r() * 0.15), lean = (i - 1) * 0.12; st.push([CYL6, bzMx(dx + Math.sin(lean) * h * 0.5, h / 2, (r() - 0.5) * 0.004, 0, 0, -lean, 0.0011, h, 0.0011)]); st.push([SPH6, bzMx(dx + 0.006 * (i - 1), h * 0.45, 0.002, 0.2, 0, -0.8 * (i - 1) - 0.3, 0.012, 0.0012, 0.003)]);
          for (let k = 0; k < 7; k++) ears.push([SPH6, bzMx(dx + Math.sin(lean) * h + (k % 2 ? 0.0018 : -0.0018), h + 0.002 + k * 0.0026, 0, 0, 0, -lean, 0.0022, 0.003, 0.0022)]); }
        P.ear = mesh(bzMerge(ears.map(([g, m]) => [g, m, 0xffffff])), P.earM, P.sway); P.ear.geometry.deleteAttribute('color');
        P.top = bzV(0, K.h + 0.012, 0);
      } else {
        st.push([CYL6, bzMx(0, K.h / 2, 0, 0, 0, 0, 0.0016, K.h, 0.0016)]);
        for (const [i, [lr, ly]] of K.leaf.entries()) { const a = i * 2.4 + r(); st.push([SPH, bzMx(Math.cos(a) * lr * 0.7, ly, Math.sin(a) * lr * 0.5, 0, -a, 0.35, lr, lr * 0.14, lr * 0.55)]); }
        if (K.bush) for (let i = 0; i < 5; i++) { const a = i * 1.3; st.push([SPH, bzMx(Math.cos(a) * 0.012, 0.03 + (i % 3) * 0.008, Math.sin(a) * 0.009, 0, 0, 0, 0.015, 0.012, 0.013)]); }
        const fp = [], fy = K.h + 0.004; P.top = bzV(0, fy + 0.004, 0.003);
        if (K.bush) { for (let i = 0; i < 3; i++) fp.push([SPH6, bzMx((i - 1) * 0.008, fy - 0.004 * (i % 2), 0.008, 0, 0, 0, 0.0042, 0.005, 0.0042), K.fl[0]]); }
        else { bzPetals(fp, 0, fy, 0.002, K.fr, K.fl[0], 0.55, 0.3); fp.push([SPH6, bzMx(0, fy + 0.0012, 0.003, 0.55, 0, 0, K.fr * 0.34, K.fr * 0.24, K.fr * 0.34), K.fl[1]]); }
        P.flM = bzGlowable(VC(0.7)); P.flower = mesh(bzMerge(fp), P.flM, P.sway); P.flower.userData.y0 = 0;
        const fq = []; let fx = 0, fyy = fy - 0.008, fz = 0.004;
        if (K.fruit === 'straw') { fq.push([CONE, bzMx(0, -0.0025, 0, Math.PI, 0, 0, 0.0065, 0.013, 0.0065), 0xd8343a]); fq.push([SPH6, bzMx(0, 0.0045, 0, 0, 0, 0, 0.0055, 0.0015, 0.0055), 0x5c8c3c]); }
        else if (K.fruit === 'pumpkin') { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; fq.push([SPH, bzMx(Math.cos(a) * 0.006, 0, Math.sin(a) * 0.006, 0, -a, 0, 0.009, 0.0125, 0.008), 0xe8822a]); } fq.push([CYL6, bzMx(0, 0.013, 0, 0, 0, 0.2, 0.0015, 0.005, 0.0015), 0x6a7a3a]); fx = 0.016; fyy = 0.0125; fz = 0.008; }
        else if (K.fruit === 'blue') { for (let i = 0; i < 4; i++) fq.push([SPH, bzMx((i - 1.5) * 0.0065, (i % 2) * 0.004, 0.006, 0, 0, 0, 0.0042, 0.0042, 0.0042), 0x4a5aa8]); fyy = fy - 0.004; }
        else if (K.fruit === 'egg') { fq.push([SPH, bzMx(0, -0.01, 0, 0, 0, 0.15, 0.0068, 0.014, 0.0068), 0x5a2e6e]); fq.push([CONE, bzMx(0, 0.003, 0, 0, 0, 0, 0.005, 0.005, 0.005), 0x5c8c3c]); }
        P.frM = bzGlowable(VC(0.45)); P.fruit = mesh(bzMerge(fq), P.frM, P.sway, fx, fyy, fz); P.fruit.scale.setScalar(0.001); P.fruit.visible = false;
      }
      P.stem = mesh(bzMerge(st.map(([g, m]) => [g, m, 0xffffff])), P.leafM, P.sway); P.stem.geometry.deleteAttribute('color');
      P.mats = [P.leafM, P.flM, P.frM, P.earM].filter(Boolean);
      return P;
    };
    // 花心接住的花粉留在柱头上，花瓣收起时一起退场。
    const bzStigmaPollen = (plant) => {
      const grains = [[-0.0015, 0.001], [0.0011, 0.0028], [0.0023, -0.001]];
      const cluster = mesh(bzMerge(grains.map(([x, z]) => [
        SPH6, bzMx(x, 0, z, 0, 0, 0, 0.0016, 0.0016, 0.0016), 0xffbd2e,
      ])), VC(), plant.flower, 0, plant.top.y, plant.top.z);
      cluster.visible = false;
      return cluster;
    };
    const bzPlantTick = (P, dt, t) => {
      P.bloom = damp(P.bloom, P.bloomTo, 3, dt); P.fruitK = damp(P.fruitK, P.fruitTo, 2.6, dt); P.wilt = damp(P.wilt, P.wiltTo, 2.2, dt);
      if (P.flower) { const b = Math.max(0.001, P.bloom * (1 - 0.45 * P.wilt)); P.flower.scale.setScalar(b); P.flower.position.y = -(1 - P.bloom) * 0.012 - P.wilt * 0.01; P.flower.visible = P.bloom > 0.01; P.flower.rotation.z = P.wilt * 0.9; }
      if (P.fruit) { P.fruit.visible = P.fruitK > 0.01; P.fruit.scale.setScalar(Math.max(0.001, back(clamp01(P.fruitK)) * (1 - 0.6 * P.wilt))); }
      P.sway.rotation.z = P.wilt * (P.kind === 'pumpkin' ? 0.25 : 0.55) + Math.sin(t * 1.3 + P.g.position.x * 20) * 0.025 * (1 - P.wilt);
      P.sway.scale.y = 1 - 0.3 * P.wilt;
      if (P.wilt > 0.002 || P.leafM.userData.dirty) { P.leafM.userData.base = P.leafM.userData.c0.clone().lerp(TMPC.set(0x9c8a5c), P.wilt); P.leafM.color.copy(P.leafM.userData.base); P.leafM.userData.dirty = P.wilt > 0.002; }
      if (P.earM) { P.earM.userData.base = P.earM.userData.c0.clone().lerp(P.earM.userData.c1, P.fruitK); P.earM.color.copy(P.earM.userData.base); }
    };
    const TMPC = new THREE.Color();
    // ── 蜂箱：两层木箱、灰绿屋顶、门口一块落脚板
    const bzHive = () => {
      const g = new THREE.Group(), p = [];
      p.push([BOX, bzMx(0, 0.022, 0, 0, 0, 0, 0.066, 0.036, 0.056), 0xcfa86e], [BOX, bzMx(0, 0.059, 0, 0, 0, 0, 0.066, 0.036, 0.056), 0xc49b62]);
      p.push([BOX, bzMx(0, 0.0405, 0.0282, 0, 0, 0, 0.066, 0.0025, 0.0015), 0x8d6a40], [BOX, bzMx(0, 0.081, 0, 0, 0, 0, 0.076, 0.008, 0.066), 0x7f8f82], [BOX, bzMx(0, 0.002, 0, 0, 0, 0, 0.07, 0.006, 0.06), 0x8a6b45]);
      p.push([BOX, bzMx(0, 0.009, 0.0285, 0, 0, 0, 0.034, 0.005, 0.002), 0x2a2018], [BOX, bzMx(0, 0.006, 0.036, 0.25, 0, 0, 0.05, 0.002, 0.016), 0xb48c56]);
      for (const s of [-1, 1]) p.push([BOX, bzMx(s * 0.034, 0.03, 0, 0, 0, 0, 0.003, 0.006, 0.012), 0x8d6a40]);
      const m = mesh(bzMerge(p), bzGlowable(VC(0.85)), g); m.castShadow = true; g.userData.door = bzV(0, 0.012, 0.04);
      SX.hiveM = m; return g;
    };
    // ── 超市：一排货架（上层巧克力、中层蜂蜜和鸡蛋、下层牛奶），前面两筐水果、蔬菜；每一样“其余的”合成一块，另留一件（almost no）
    const SHOP = { x: -0.285, z: -0.085, s: 1.12 };
    const bzShop = () => {
      const g = new THREE.Group(), sh = [], SW = 0.27, SD = 0.07, sz = -0.08;
      const tile = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e4e3dc'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,150,140,0.55)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } });
      const fl = mesh(new THREE.BoxGeometry(0.33, 0.003, 0.27), envM(0xffffff, 0.8, { map: tile }), g, 0, GY + 0.0015, -0.005); fl.castShadow = false;
      const Y = [0.006, 0.062, 0.118];
      for (const y of Y) sh.push([BOX, bzMx(0, GY + y - 0.002, sz, 0, 0, 0, SW, 0.004, SD), 0xd9dad6], [BOX, bzMx(0, GY + y + 0.006, sz + SD / 2, 0, 0, 0, SW, 0.008, 0.002), 0xf0efe8]);
      sh.push([BOX, bzMx(0, GY + 0.085, sz - SD / 2 + 0.002, 0, 0, 0, SW, 0.17, 0.004), 0xc9cbc8]);
      for (const s of [-1, 1]) sh.push([BOX, bzMx(s * (SW / 2 + 0.003), GY + 0.085, sz, 0, 0, 0, 0.006, 0.17, SD + 0.004), 0xb9bcbb]);
      sh.push([BOX, bzMx(0, GY + 0.178, sz + 0.01, 0, 0, 0, SW + 0.02, 0.018, 0.012), 0x5d7894]);
      for (const cx of [-0.075, 0.06]) { sh.push([BOX, bzMx(cx, GY + 0.012, 0.075, 0, 0, 0, 0.1, 0.024, 0.062), 0xb98d5a]); sh.push([BOX, bzMx(cx, GY + 0.034, 0.075, -0.18, 0, 0, 0.104, 0.016, 0.066), 0xa47a4a]); }
      const shelf = mesh(bzMerge(sh), M(0xffffff, 0.75, { vertexColors: true }), g); shelf.castShadow = true; SX.shelfM = shelf;
      // 货：每样一个“其余的”网格 + 留下的一件
      const r = bzRand(21), G = {};
      const add = (key, parts, lone, at) => { const rest = mesh(bzMerge(parts), bzGlowable(VC(0.55)), g); rest.geometry.computeBoundingBox();
        const box = rest.geometry.boundingBox, pivot = box.getCenter(bzV(0, 0, 0));
        pivot.y = box.min.y; rest.geometry.translate(-pivot.x, -pivot.y, -pivot.z); rest.position.copy(pivot);
        const ln = mesh(bzMerge(lone), bzGlowable(VC(0.55)), g); ln.userData.y0 = 0; G[key] = { rest, lone: ln, k: 1, to: 1, at }; };
      { const p = [], l = []; for (let i = 0; i < 8; i++) { const x = -0.115 + i * 0.03, part = i === 6 ? l : p; part.push([BOX, bzMx(x, GY + 0.006 + 0.016, sz + 0.012, 0, 0, 0, 0.017, 0.032, 0.017), 0xf3f3ee], [BOX, bzMx(x, GY + 0.006 + 0.026, sz + 0.0207, 0, 0, 0, 0.017, 0.01, 0.0005), 0x4f7fc0], [CONE, bzMx(x, GY + 0.006 + 0.036, sz + 0.012, 0, Math.PI / 4, 0, 0.012, 0.008, 0.012), 0xe8e8e2]); } add('milk', p, l, [0.065, 0.05, -0.08]); }
      { const p = [], l = []; for (let i = 0; i < 6; i++) { const x = 0.02 + (i % 3) * 0.036, y = GY + 0.062 + 0.008 + Math.floor(i / 3) * 0.017, part = i === 0 ? l : p; part.push([BOX, bzMx(x, y, sz + 0.012, 0, 0, 0, 0.032, 0.015, 0.024), 0xd9c9a3]); for (let k = 0; k < 3; k++) part.push([SPH6, bzMx(x - 0.01 + k * 0.01, y + 0.008, sz + 0.012, 0, 0, 0, 0.0045, 0.0035, 0.0045), 0xf2e6cf]); } add('eggs', p, l, [0.02, 0.1, -0.07]); }
      { const p = [], l = []; for (let i = 0; i < 5; i++) { const x = -0.11 + i * 0.024, part = i === 1 ? l : p; part.push([CYL10, bzMx(x, GY + 0.062 + 0.012, sz + 0.012, 0, 0, 0, 0.009, 0.022, 0.009), 0xe39b23], [CYL10, bzMx(x, GY + 0.062 + 0.025, sz + 0.012, 0, 0, 0, 0.0095, 0.005, 0.0095), 0xf2ece0]); } add('honey', p, l, [-0.086, 0.1, -0.07]); }
      { const p = [], l = []; for (let i = 0; i < 9; i++) { const x = -0.115 + i * 0.029, part = i === 4 ? l : p; part.push([BOX, bzMx(x, GY + 0.118 + 0.015, sz + 0.012, -0.12, 0, 0, 0.02, 0.028, 0.005), 0x6a3f24], [BOX, bzMx(x, GY + 0.118 + 0.02, sz + 0.0152, -0.12, 0, 0, 0.0205, 0.009, 0.0006), 0xb23a33]); } add('chocolate', p, l, [0.0, 0.16, -0.07]); }
      { const p = [], l = []; const cx = 0.06, cz = 0.075; for (let i = 0; i < 12; i++) { const x = cx - 0.038 + (i % 6) * 0.015, z = cz - 0.012 + Math.floor(i / 6) * 0.022, y = GY + 0.047 + (z - cz) * Math.tan(0.18), part = i === 8 ? l : p; const c = i % 6 === 5 || i % 6 === 4 ? 0xf0b43a : i % 3 === 1 ? 0xe5872c : 0xc8322e; if (c === 0xf0b43a) { for (let k = 0; k < 3; k++) part.push([SPH6, bzMx(x - 0.003 + k * 0.003, y + 0.002, z, 0, 0.3, 0.6 + k * 0.1, 0.0035, 0.011, 0.0035), c]); } else part.push([SPH, bzMx(x, y + 0.002, z, 0, 0, 0, 0.0075, 0.007, 0.0075), c]); if (c === 0xc8322e) part.push([CYL6, bzMx(x, y + 0.009, z, 0, 0, 0.2, 0.0007, 0.004, 0.0007), 0x5a4026]); } add('fruits', p, l, [cx, 0.07, cz]); }
      { const p = [], l = []; const cx = -0.075, cz = 0.075; for (let i = 0; i < 10; i++) { const x = cx - 0.036 + (i % 5) * 0.018, z = cz - 0.012 + Math.floor(i / 5) * 0.022, y = GY + 0.047 + (z - cz) * Math.tan(0.18), part = i === 3 ? l : p; if (i % 5 < 2) { part.push([CONE, bzMx(x, y, z, Math.PI / 2, 0, 0.3, 0.0045, 0.024, 0.0045), 0xe9792a], [CONE, bzMx(x - 0.003, y + 0.001, z - 0.013, -Math.PI / 2, 0, 0, 0.003, 0.008, 0.003), 0x5c9a3e]); } else if (i % 5 < 4) part.push([SPH, bzMx(x, y + 0.002, z, 0, 0, 0, 0.0075, 0.0068, 0.0075), 0xd23f34]); else part.push([SPH, bzMx(x, y + 0.004, z, 0, 0, 0, 0.0105, 0.0095, 0.0105), 0x8fb663]); } add('vegetables', p, l, [cx, 0.07, cz]); }
      SX.goods = G; return g;
    };
    // ── 人：今天的衣服；买东西的人提着篮子，科学家穿白大褂、拿夹板
    const bzPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c4a0, 0.62), top = mk(o.top ?? 0x4a6a8c, 0.8), legs = mk(o.legs ?? 0x2f3a52, 0.8), shoe = mk(o.shoe ?? 0xeeece6, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.077 : 0.088);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      const hair = mk(o.hair ?? 0x2a1d16, 0.9); hairCap(P, hair);
      if (o.pony) for (let i = 0; i < 4; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.14), 10, 8), hair, P.head, 0, 0.025 * H - i * 0.03 * H, -0.062 * H - i * 0.006 * H); b.scale.set(1, 1.3, 1); }
      if (o.short) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.012 * H, 0.045 * H, 0.03 * H); f.scale.set(1.7, 0.55, 1.0); f.rotation.z = -0.2; }
      if (o.coat) { top.side = THREE.DoubleSide; const c = mesh(lathe([[0.072, 0.02], [0.078, -0.06], [0.086, -0.17]].map(([rr, y]) => [rr * H, y * H]), 20), top, P.hips); c.scale.z = 0.78; for (const s of [-1, 1]) { const lp = mesh(new THREE.BoxGeometry(0.012 * H, 0.09 * H, 0.004 * H), mk(0xdedcd4, 0.8), P.spine, s * 0.02 * H, 0.24 * H, 0.052 * H); lp.rotation.z = s * 0.25; } }
      if (o.jacket) { const z = mk(0xe9e6de, 0.7); mesh(new THREE.BoxGeometry(0.01 * H, 0.2 * H, 0.004 * H), z, P.spine, 0, 0.19 * H, 0.05 * H).rotation.x = -0.06; }
      for (const m of mats) m.userData.inkFg = true;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face || 'neutral'); P.baseY = GY; SX.all.push(P); return P;
    };
    // 两张自己画的脸：失望（眼皮耷拉、嘴角平平往下）、生气（眉毛压成八字倒过来、嘴抿紧）
    { const ink = '#2b1d18', lip = '#8e3b30', EX = 30, EY = 88;
      const draw = (kind) => canvasTex(256, 216, (x) => { x.clearRect(0, 0, 256, 216); x.lineCap = 'round'; x.lineJoin = 'round';
        for (const sx of [-1, 1]) { x.fillStyle = ink; x.beginPath(); x.ellipse(128 + sx * EX, EY + 2, 6.5, kind === 'disappointed' ? 6 : 8, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(128 + sx * EX + 2, EY - 1, 2, 0, 7); x.fill(); }
        x.strokeStyle = ink; x.lineWidth = 5;
        if (kind === 'disappointed') { for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(128 + sx * (EX - 9), EY - 3); x.lineTo(128 + sx * (EX + 9), EY - 3); x.stroke(); x.beginPath(); x.moveTo(128 + sx * (EX - 11), 60); x.lineTo(128 + sx * (EX + 11), 64); x.stroke(); } x.strokeStyle = lip; x.beginPath(); x.moveTo(114, 162); x.quadraticCurveTo(128, 156, 142, 162); x.stroke(); }
        else { for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(128 + sx * (EX - 12), 68); x.lineTo(128 + sx * (EX + 11), 56); x.stroke(); } x.strokeStyle = lip; x.lineWidth = 6; x.beginPath(); x.moveTo(112, 164); x.quadraticCurveTo(128, 154, 144, 164); x.stroke(); }
      });
      FACE_TEX.disappointed = draw('disappointed'); FACE_TEX.angry = draw('angry'); }
    // ── 蜜蜂：身子（胸、腹部黄黑条纹、头、触角、腿）合成一块；翅膀一块；花粉团一块
    const bzBeeGeo = (() => {
      const p = [];
      p.push([SPH, bzMx(0, 0, 0, 0, 0, 0, 0.0046, 0.0044, 0.005), 0xb8863a]);
      for (let i = 0; i < 5; i++) { const z = -0.0055 - i * 0.0024, r = 0.0056 * Math.sin(((i + 0.7) / 5.6) * Math.PI) + 0.0012; p.push([CYL10, bzMx(0, -0.0008 - i * 0.0003, z, Math.PI / 2, 0, 0, r, 0.0025, r), i % 2 ? 0x2a2420 : 0xf0b932]); }
      p.push([SPH, bzMx(0, -0.0016, -0.0178, 0, 0, 0, 0.0018, 0.0018, 0.0016), 0x2a2420]);
      p.push([SPH, bzMx(0, 0.0004, 0.0062, 0, 0, 0, 0.0034, 0.0032, 0.0028), 0x2a2420]);
      for (const s of [-1, 1]) { p.push([SPH6, bzMx(s * 0.0024, 0.0012, 0.0068, 0, 0, 0, 0.0014, 0.0022, 0.0016), 0x141210]); p.push([CYL6, bzMx(s * 0.0016, 0.0042, 0.0084, -0.7, 0, s * 0.35, 0.00045, 0.0055, 0.00045), 0x1e1a18]); }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.push([CYL6, bzMx(s * 0.0042, -0.0042, 0.0026 - k * 0.0034, 0.25 * (k - 1), 0, s * 0.5, 0.0005, 0.0062, 0.0005), 0x2a2420]);
      return bzMerge(p);
    })();
    const bzWingGeo = (() => { const p = []; for (const s of [-1, 1]) { p.push([new THREE.CircleGeometry(1, 14), bzMx(s * 0.0072, 0.0046, -0.003, -Math.PI / 2 + 0.12, 0, s * 0.18, 0.0074, 0.0034, 1)]); p.push([new THREE.CircleGeometry(1, 12), bzMx(s * 0.0055, 0.0041, -0.0068, -Math.PI / 2 + 0.12, 0, s * 0.42, 0.0048, 0.0024, 1)]); } const g = bzMerge(p.map(([a, b]) => [a, b, 0xffffff])); g.deleteAttribute('color'); return g; })();
    const pollenGrain = SPH6.clone().scale(0.0028, 0.0026, 0.0032);
    const WINGM = new THREE.MeshStandardMaterial({ color: 0xeef4f8, roughness: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const POLM = bzGlowable(bzInk(M(0xf5b52a, 0.6, { emissive: 0xf5b52a, emissiveIntensity: 0.25 })));
    const bzBee = (mat, sc = 1) => {
      const B = { root: new THREE.Group(), pos: bzV(0, 0.1, 0), prev: bzV(0, 0.1, 0), mode: 'off', home: bzV(0, 0.1, 0), hov: 0.012, ph: SX.bees.length * 1.7, pol: 0, polTo: 0, sc, k: 0, kTo: 0, fl: null, flI: 0, wait: 0, speed: 1, flying: true };
      B.tilt = joint(B.root); B.body = new THREE.Mesh(bzBeeGeo, mat); B.body.castShadow = true; B.tilt.add(B.body);
      B.wing = new THREE.Mesh(bzWingGeo, WINGM); B.wing.userData.noOutline = true; B.wing.raycast = () => {}; B.tilt.add(B.wing);
      B.polM = joint(B.tilt);
      for (const side of [-1, 1]) {
        mesh(pollenGrain, POLM, B.polM, side * 0.006, -0.003, -0.005);
      }
      B.polM.scale.setScalar(0.001);
      B.root.scale.setScalar(0.001); B.root.visible = false; TH.add(B.root); SX.bees.push(B); return B;
    };
    // 蜜蜂的动作：hover 在一点附近绕；fly 沿一条曲线飞；busy 在一组花之间一朵接一朵地采；crawl 在巢脾上爬；dance 跳摆尾舞
    const bzShow = (B, d = 0) => { B.kTo = 1; B.kDelay = d; B.root.visible = true; };
    const bzHide = (B, d = 0) => { B.kTo = 0; B.kDelay = d; };
    const bzAt = (B, p) => { B.pos.copy(p); B.prev.copy(p); B.home.copy(p); B.mode = 'hover'; B.root.position.copy(p); };
    const bzFly = (B, pts, dur, d = 0, then = 'hover', o = {}) => { const P = [B.pos.clone(), ...pts.map((q) => (q.isVector3 ? q.clone() : bzV(...q)))]; B.path = { c: new THREE.CatmullRomCurve3(P, false, 'centripetal'), dur, t: -d / dur, then, ...o }; B.mode = 'fly'; };
    const bzBusy = (B, flowers, rate = 1, seed = 1) => { B.mode = 'busy'; B.hop = null; B.fl = flowers; B.rng = bzRand(seed + B.ph * 13); B.flI = Math.floor(B.rng() * flowers.length); B.wait = B.rng() * 0.6; B.speed = rate; B.home.copy(B.pos); };
    const bzBeeTick = (B, t, dt) => {
      if (B.kDelay > 0) B.kDelay -= dt; else B.k = damp(B.k, B.kTo, B.kTo > B.k ? 5 : 4, dt);
      if (B.kTo === 0 && B.k < 0.02) { B.root.visible = false; B.k = 0; }
      if (!B.root.visible) return;
      B.root.scale.setScalar(Math.max(0.001, B.k * B.sc));
      B.prev.copy(B.pos);
      let fly = true;
      if (B.mode === 'fly') { const w = B.path; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), u = w.lin ? k : ease(k) * 0.5 + k * 0.5; w.c.getPoint(u, B.pos); if (w.onU) w.onU(u, B); } if (w.t >= 1) { B.home.copy(B.pos); B.mode = w.then; if (w.done) w.done(B); } }
      else if (B.mode === 'busy') {
        if (B.hop) { const h = B.hop; h.t += (dt * B.speed) / h.dur; const k = clamp01(h.t); h.c.getPoint(ease(k), B.pos); if (k >= 1) { B.hop = null; B.wait = (0.35 + B.rng() * 0.5) / B.speed; B.home.copy(B.pos); } }
        else { B.wait -= dt; B.pos.set(B.home.x + Math.sin(t * 9 + B.ph) * 0.0015, B.home.y + 0.004 + Math.sin(t * 13 + B.ph) * 0.001, B.home.z + Math.cos(t * 9 + B.ph) * 0.0015);
          if (B.wait <= 0) { let j = Math.floor(B.rng() * B.fl.length); if (j === B.flI) j = (j + 1) % B.fl.length; const a = B.pos.clone(), b = B.fl[j].clone().add(bzV(0, 0.004, 0)), m = a.clone().lerp(b, 0.5); m.y += 0.02 + a.distanceTo(b) * 0.3; B.hop = { c: new THREE.QuadraticBezierCurve3(a, m, b), t: 0, dur: 0.35 + a.distanceTo(b) * 2.2 }; B.flI = j; } }
      }
      else if (B.mode === 'hover') B.pos.set(B.home.x + Math.sin(t * 2.3 + B.ph) * B.hov, B.home.y + Math.sin(t * 3.1 + B.ph * 2) * B.hov * 0.5, B.home.z + Math.cos(t * 2.3 + B.ph) * B.hov * 0.6);
      else if (B.mode === 'crawl') { fly = false; const c = B.crawl; c.a += (Math.sin(t * 0.7 + B.ph) * 1.4) * dt; const v = 0.006 * c.sp; c.u += Math.cos(c.a) * v * dt; c.v += Math.sin(c.a) * v * dt; if (c.u < c.u0 || c.u > c.u1) { c.a = Math.PI - c.a; c.u = THREE.MathUtils.clamp(c.u, c.u0, c.u1); } if (c.v < c.v0 || c.v > c.v1) { c.a = -c.a; c.v = THREE.MathUtils.clamp(c.v, c.v0, c.v1); } B.pos.set(c.u, c.v, c.z); }
      else if (B.mode === 'dance' || B.mode === 'follow' || B.mode === 'still') fly = false;
      B.root.position.copy(B.pos);
      const dx = B.pos.x - B.prev.x, dy = B.pos.y - B.prev.y, dz = B.pos.z - B.prev.z;
      if (fly) { if (dx * dx + dz * dz > 1e-10) { const yaw = Math.atan2(dx, dz), d = Math.atan2(Math.sin(yaw - B.root.rotation.y), Math.cos(yaw - B.root.rotation.y)); B.root.rotation.y += d * Math.min(1, dt * 12); } B.root.rotation.x = 0; B.root.rotation.z = 0; B.tilt.rotation.set(THREE.MathUtils.clamp(-dy / Math.max(1e-5, dt) * 0.8, -0.5, 0.5), 0, 0); }
      else if (B.mode === 'crawl' || B.mode === 'still') { const dd = Math.hypot(dx, dy); if (dd > 1e-7) B.face2 = Math.atan2(dx, -dy); B.root.rotation.set(Math.PI / 2, 0, 0); B.tilt.rotation.set(0, B.face2 ?? 0, 0); }
      B.flying = fly;
      B.wing.scale.x = fly ? 0.55 + 0.45 * Math.sin(t * 88 + B.ph) : B.mode === 'dance' && B.waggle ? 0.7 + 0.3 * Math.sin(t * 60) : 0.62;
      B.pol = damp(B.pol, B.polTo, 4, dt); B.polM.visible = B.pol > 0.01; B.polM.scale.setScalar(Math.max(0.001, B.pol));
    };
    // ── 奶牛（白底黑斑，低头吃草）、母鸡（啄食）、蝴蝶（扑着翅膀）
    const bzCow = () => {
      const F = { kind: 'cow', root: new THREE.Group(), graze: 0, grazeTo: 0, H: 0.1, mats: [] };
      const patch = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f2efe8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2624'; const r = bzRand(5); for (let i = 0; i < 7; i++) { x.beginPath(); const cx = r() * w, cy = r() * h, rr = 14 + r() * 22; for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI * 2, q = rr * (0.7 + 0.3 * Math.sin(a * 3 + i)); x.lineTo(cx + Math.cos(a) * q * 1.3, cy + Math.sin(a) * q); } x.fill(); } });
      const hide = bzGlowable(bzInk(M(0xffffff, 0.85, { map: patch }))), dk = bzGlowable(bzInk(M(0x2e2a28, 0.7))), pink = bzGlowable(bzInk(M(0xe2a69a, 0.7))), horn = bzGlowable(bzInk(M(0xe8dcc0, 0.5))), wh = bzGlowable(bzInk(M(0xeeebe4, 0.85)));
      F.mats.push(hide, dk, pink, horn, wh);
      F.bob = joint(F.root); F.bob.scale.setScalar(1.05); F.H = 0.105;          // 奶牛比原来小一圈：它只是“一起连着的动物”里的一个，不抢蜜蜂
      const b = mesh(SPH, hide, F.bob, 0, 0.062, 0); b.scale.set(0.03, 0.028, 0.058);
      for (const [x, z] of [[-0.016, 0.034], [0.016, 0.034], [-0.016, -0.036], [0.016, -0.036]]) { mesh(CYL6, wh, F.bob, x, 0.022, z).scale.set(0.006, 0.044, 0.006); mesh(CYL6, dk, F.bob, x, 0.002, z).scale.set(0.0062, 0.005, 0.0062); }
      mesh(SPH, pink, F.bob, 0, 0.04, -0.03).scale.set(0.012, 0.009, 0.012);
      const tl = mesh(CYL6, wh, F.bob, 0, 0.055, -0.06); tl.scale.set(0.0018, 0.045, 0.0018); tl.rotation.x = 0.25;
      F.neck = joint(F.bob, 0, 0.07, 0.048);
      const nk = mesh(SPH, hide, F.neck, 0, 0, 0.01); nk.scale.set(0.017, 0.019, 0.024);
      const hd = joint(F.neck, 0, 0.004, 0.03); F.head = hd;
      mesh(SPH, wh, hd, 0, 0, 0.008).scale.set(0.014, 0.015, 0.022);
      mesh(SPH, pink, hd, 0, -0.006, 0.026).scale.set(0.012, 0.009, 0.008);
      for (const s of [-1, 1]) { const h = mesh(CONE, horn, hd, s * 0.009, 0.014, 0.0); h.scale.set(0.0025, 0.009, 0.0025); h.rotation.z = -s * 0.6; const e = mesh(SPH6, dk, hd, s * 0.016, 0.006, -0.002); e.scale.set(0.008, 0.003, 0.005); mesh(SPH6, dk, hd, s * 0.0105, 0.004, 0.018).scale.setScalar(0.0022); }
      F.root.visible = false; F.root.scale.setScalar(0.001); TH.add(F.root); SX.all.push(F); return F;
    };
    const bzHen = () => {
      const F = { kind: 'hen', root: new THREE.Group(), peck: 0, H: 0.05, mats: [] };
      const wh = bzGlowable(bzInk(M(0xb5703e, 0.85))), red = bzGlowable(bzInk(M(0xc8352c, 0.6))), yel = bzGlowable(bzInk(M(0xe2a83a, 0.5))), dk = bzGlowable(bzInk(M(0x1a1614, 0.4))), tail = bzGlowable(bzInk(M(0x5a3420, 0.8)));
      F.mats.push(wh, red, yel, dk, tail);
      F.bob = joint(F.root); F.bob.scale.setScalar(1.5); F.H = 0.075;
      const b = mesh(SPH, wh, F.bob, 0, 0.026, 0); b.scale.set(0.015, 0.014, 0.02);
      for (let i = 0; i < 3; i++) { const t = mesh(SPH6, tail, F.bob, (i - 1) * 0.004, 0.04, -0.018); t.scale.set(0.003, 0.011, 0.006); t.rotation.x = -0.6; }
      for (const s of [-1, 1]) mesh(SPH6, wh, F.bob, s * 0.013, 0.028, -0.002).scale.set(0.004, 0.009, 0.014);
      for (const s of [-1, 1]) mesh(CYL6, yel, F.bob, s * 0.005, 0.007, 0.002).scale.set(0.0012, 0.014, 0.0012);
      F.head = joint(F.bob, 0, 0.034, 0.014);
      mesh(SPH, wh, F.head, 0, 0.008, 0.004).scale.set(0.0075, 0.009, 0.008);
      for (let i = 0; i < 3; i++) mesh(SPH6, red, F.head, 0, 0.018, 0.0 + i * 0.004).scale.setScalar(0.0028);
      mesh(SPH6, red, F.head, 0, 0.002, 0.011).scale.set(0.002, 0.004, 0.002);
      const bk = mesh(CONE, yel, F.head, 0, 0.007, 0.013); bk.scale.set(0.0024, 0.006, 0.0024); bk.rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) mesh(SPH6, dk, F.head, s * 0.0068, 0.01, 0.007).scale.setScalar(0.0013);
      F.root.visible = false; F.root.scale.setScalar(0.001); TH.add(F.root); SX.all.push(F); return F;
    };
    const bzFlyer = () => {
      const F = { kind: 'fly', root: new THREE.Group(), H: 0.02, mats: [], c: bzV(0, 0.07, 0) };
      const wm = bzGlowable(bzInk(M(0xffffff, 0.6, { vertexColors: true, side: THREE.DoubleSide }))), bm = bzGlowable(bzInk(M(0x2a2420, 0.6)));
      F.mats.push(wm, bm);
      const wing = (s) => { const p = [[new THREE.CircleGeometry(1, 12), bzMx(s * 0.008, 0, 0.003, -Math.PI / 2, 0, 0, 0.009, 0.007, 1), 0xe9892a], [new THREE.CircleGeometry(1, 12), bzMx(s * 0.008, 0.0002, 0.003, -Math.PI / 2, 0, 0, 0.0098, 0.0078, 1), 0x2a2420], [new THREE.CircleGeometry(1, 10), bzMx(s * 0.006, 0, -0.006, -Math.PI / 2, 0, 0, 0.0065, 0.0055, 1), 0xe9892a]]; const j = joint(F.root); mesh(bzMerge(p), wm, j); return j; };
      F.wl = wing(-1); F.wr = wing(1);
      const b = mesh(SPH6, bm, F.root, 0, 0, 0); b.scale.set(0.0018, 0.0018, 0.009);
      F.root.visible = false; F.root.scale.setScalar(0.001); TH.add(F.root); SX.all.push(F); return F;
    };
    // ── 巢脾（第 3 段）：木框里一面蜂蜡的巢，蜂房一排排从上往下造出来，蜜一排排灌进去
    const COMB = { x: -0.04, z: 0.06, y0: 0.045, y1: 0.235, w: 0.5, r: 0.0118, rows: 0, cols: 0, bz: 0.0145 };
    const bzComb = () => {
      const g = new THREE.Group(), r = COMB.r, hx = Math.sqrt(3) * r, vy = 1.5 * r, W = COMB.w;
      const cols = Math.floor((W - 0.016) / hx), rows = Math.floor((COMB.y1 - COMB.y0 - 0.014) / vy); COMB.rows = rows; COMB.cols = cols;
      const fr = [];
      fr.push([BOX, bzMx(0, COMB.y1 + 0.006, 0, 0, 0, 0, W + 0.03, 0.01, 0.014), 0xb8925c], [BOX, bzMx(0, COMB.y0 - 0.005, 0, 0, 0, 0, W + 0.01, 0.006, 0.012), 0xb8925c]);
      for (const s of [-1, 1]) { fr.push([BOX, bzMx(s * (W / 2 + 0.004), (COMB.y0 + COMB.y1) / 2, 0, 0, 0, 0, 0.008, COMB.y1 - COMB.y0 + 0.016, 0.012), 0xa8824e]); fr.push([BOX, bzMx(s * (W / 2 - 0.02), GY + (COMB.y0 - GY) / 2, 0, 0, 0, 0, 0.012, COMB.y0 - GY, 0.03), 0x8f6d42]); }
      const frame = mesh(bzMerge(fr), VC(0.8), g); frame.castShadow = true;
      // 观察箱：巢脾两面装上玻璃，外面一圈木条。看蜜蜂跳摆尾舞，真实的办法就是这种玻璃观察箱；玻璃不挡点击
      { const GZ = 0.040, gh = COMB.y1 - COMB.y0 + 0.032, gw = W + 0.006, cy = (COMB.y0 + COMB.y1) / 2 + 0.010, gm = M(0xe6eef2, 0.05, { transparent: true, opacity: 0.12, depthWrite: false });
        for (const z of [GZ, -0.012]) { const gl = mesh(new THREE.PlaneGeometry(gw, gh), gm, g, 0, cy, z); gl.castShadow = false; gl.raycast = () => {}; }
        const sm = M(0xffffff, 0.1, { transparent: true, opacity: 0.3, depthWrite: false });
        for (const [x, w] of [[-W * 0.3, 0.012], [-W * 0.22, 0.005], [W * 0.31, 0.009]]) { const st = mesh(new THREE.PlaneGeometry(w, gh * 0.95), sm, g, x, cy, GZ + 0.0005); st.rotation.z = -0.5; st.castShadow = false; st.raycast = () => {}; }
        const rim = []; for (const [x, y, w, h] of [[0, COMB.y1 + 0.0255, gw + 0.012, 0.006], [0, COMB.y0 - 0.0055, gw + 0.012, 0.006], [-(gw / 2 + 0.003), cy, 0.006, gh + 0.006], [gw / 2 + 0.003, cy, 0.006, gh + 0.006]]) rim.push([BOX, bzMx(x, y, GZ, 0, 0, 0, w, h, 0.004), 0xa8824e]);
        const rm = mesh(bzMerge(rim), VC(0.8), g); rm.castShadow = false; }
      SX.combBack = mesh(new THREE.PlaneGeometry(W, COMB.y1 - COMB.y0), bzInk(M(0xb98a2e, 0.9)), g, 0, (COMB.y0 + COMB.y1) / 2, -0.004);
      SX.combBack.scale.y = 0.001; SX.combBack.userData.k = 0;
      const ring = new THREE.CylinderGeometry(r, r, 0.008, 6, 1, true); ring.rotateX(Math.PI / 2);
      const cap = new THREE.CircleGeometry(r * 0.9, 6); cap.rotateZ(Math.PI / 6);
      const wax = bzGlowable(bzInk(M(0xf0cd72, 0.55, { side: THREE.DoubleSide }))), hon = bzGlowable(bzInk(M(0xe0921a, 0.25, { emissive: 0xffa21a, emissiveIntensity: 0.12 })));
      SX.cells = []; SX.honey = [];
      for (let j = 0; j < rows; j++) {
        const y = COMB.y1 - 0.007 - r - j * vy, off = j % 2 ? hx / 2 : 0, rp = [], hp = [];
        for (let i = 0; i < cols - (j % 2 ? 1 : 0); i++) { const x = -W / 2 + 0.008 + hx / 2 + i * hx + off; rp.push([ring, bzMx(x, y, 0), 0xffffff]); hp.push([cap, bzMx(x, y, -0.0005), 0xffffff]); }
        const rg = bzMerge(rp); rg.deleteAttribute('color'); const hg = bzMerge(hp); hg.deleteAttribute('color');
        const rm = mesh(rg, wax, g); rm.castShadow = false; rm.scale.setScalar(0.001); rm.visible = false; rm.userData.k = 0; rm.userData.to = 0; rm.userData.y = y;
        const hm = mesh(hg, hon, g); hm.castShadow = false; hm.scale.setScalar(0.001); hm.visible = false; hm.userData.k = 0; hm.userData.to = 0;
        rm.position.set(0, y, 0); rm.geometry.translate(0, -y, 0); hm.position.set(0, y, 0); hm.geometry.translate(0, -y, 0);
        SX.cells.push(rm); SX.honey.push(hm);
      }
      SX.waxM = wax; SX.honM = hon; SX.combFrame = frame;
      return g;
    };
    const bzCombY = (j) => COMB.y1 - 0.007 - COMB.r - j * 1.5 * COMB.r;
    // 远处那片新花（第 3 段的 new food）和太阳
    const PATCH = { x: 0.32, z: -0.187 };
    const bzPatch = () => {
      const g = new THREE.Group(), pts = bzScatter(-0.01, 0, 0.048, 0.032, 8, 77);
      const m = bzMeadow(pts, 33, 1.35), front = bzMeadow([[0.053, 0.024]], 34, 1.35);
      g.add(m.g, front.g);
      SX.patchMeadow = m; SX.foodFlower = front.g; SX.patchMats = [...m.mats, ...front.mats];
      return g;
    };
    const patchLanding = (i, height) => SX.patchMeadow.flowers[i].clone().add(bzV(PATCH.x, height, PATCH.z));
    const bzSun = () => { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.CircleGeometry(0.018, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); bzOff(d); g.add(d); const h = glowHalo(0.05, 0xffc46a, 0); bzOff(h); g.add(h); g.visible = false; SX.sunD = d; SX.sunH = h; return g; };
    // ── 进出场
    const bzIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const bzOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; F.mv = null; SX.pops.add(F); };
    const bzPut = (F, x, z, face, d = 0) => { F.root.position.set(x, GY, z); F.mv = null; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) bzIn(F, d); };
    const bzTurn = (F, x, z) => { F.yaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const bzWalk = (F, pts, dur, d = 0, face = null) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => bzV(x, GY, z))], cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face }; };
    // ── 亮一下、跳一下：链条一环接一环
    const bzPulse = (mats, d = 0, a = 1, dur = 0.9) => SX.pulses.push({ mats, t: -d, dur, a });
    const bzHop = (o, d = 0, h = 0.012, dur = 0.45) => { if (!o) return; if (o.userData.hy0 == null) o.userData.hy0 = o.position.y; SX.hops.push({ o, t: -d, dur, h }); };
    const bzGlow = (mats, v) => { for (const m of mats) if (m) m.userData.glTo = v; };
    // ── 取景（四段同一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    // 位置
    const FARM = { mx: 0.265, mz: 0.0, mrx: 0.17, mrz: 0.165, hive: [0.385, -0.2], cow: [0.05, -0.2], hen: [0.165, 0.225], fly: [0.26, 0.07] };
    const PATCH1 = [[0.045, 0.035, 'straw'], [0.105, 0.11, 'pumpkin'], [0.0, 0.13, 'straw']];
    const ROWX = (i) => -0.39 + i * 0.086, ROWZ = 0.105, ROWK = ['pumpkin', 'egg', 'wheat', 'blue', 'straw', 'straw', 'blue', 'wheat', 'egg', 'pumpkin'], FA = 4, FB = 5;
    const GARDEN = { cow: [-0.335, -0.146], hen: [0.21, 0.205], sci: [[0.305, -0.03], [0.39, -0.08]], fly: [0.05, -0.06] };
    const SHOPPER = { in: [0.12, 0.27], at: [-0.105, 0.1] };
    const SCI4 = [[0.415, 0.135], [0.455, 0.04]];
    const buildMore = () => {
      frameBox('stage', -0.05, 0.12, 0.0, 0.96, 0.24, 0.6, TH); frameBox('stageC', -0.05, 0.12, 0.08, 0.96, 0.26, 0.76, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.base = piece(bzBase(), 0, 0, false);
      pc.shop = piece(bzShop(), SHOP.x, SHOP.z, false); pc.shop.s = SHOP.s;
      pc.hive = piece(bzHive(), FARM.hive[0], FARM.hive[1], false); pc.hive.g.rotation.y = -0.35; pc.hive.s = 1.35;
      // 第 1、4 段：花田、果苗
      { bzScatter.gap = 0.028; const g = new THREE.Group(), pts = bzScatter(FARM.mx, FARM.mz, FARM.mrx, FARM.mrz, 46, 11, [[FARM.hive[0], FARM.hive[1], 0.08], [FARM.cow[0] + 0.05, FARM.cow[1], 0.1], [FARM.hen[0], FARM.hen[1], 0.045], [0.1, 0.11, 0.05], [0.43, 0.09, 0.075]]); bzScatter.gap = 0.022; SX.mA = bzMeadow(pts, 12, 1.4); g.add(SX.mA.g);
        SX.fp = PATCH1.map(([x, z, k], i) => { const P = bzPlant(k, 40 + i, 1.75); P.g.position.set(x, GY, z); g.add(P.g); P.fruitTo = P.fruitK = 1; P.bloomTo = P.bloom = 0; return P; });
        pc.farm = piece(g, 0, 0, false); }
      // 第 2 段：一排十株植物、后面一片花
      { const g = new THREE.Group(), pts = bzScatter(-0.03, -0.115, 0.31, 0.095, 60, 19, [[FARM.hive[0], FARM.hive[1], 0.07], [GARDEN.cow[0], GARDEN.cow[1], 0.08]]); SX.mB = bzMeadow(pts, 20, 1.2); g.add(SX.mB.g);
        SX.row = ROWK.map((k, i) => { const P = bzPlant(k, 60 + i, 1.5); P.g.position.set(ROWX(i), GY, ROWZ + (i % 2 ? -0.012 : 0.008)); g.add(P.g); return P; });
        SX.stigmas = [bzStigmaPollen(SX.row[FA]), bzStigmaPollen(SX.row[FB])];
        pc.garden = piece(g, 0, 0, false); }
      pc.comb = piece(bzComb(), COMB.x, COMB.z, false);
      pc.patch = piece(bzPatch(), PATCH.x, PATCH.z, false);
      SX.sun = bzSun(); SX.sun.position.set(COMB.x, 0.095, -0.34); TH.add(SX.sun);
      // 人、动物
      SX.shopper = bzPerson(0.21, { top: 0x4f6f8f, legs: 0x2f3a52, hair: 0x2a1d16, short: true, jacket: true });
      { const bm = bzInk(M(0x6f8a5e, 0.7)), p = []; p.push([BOX, bzMx(0, -0.012, 0, 0, 0, 0, 0.042, 0.022, 0.028), 0xffffff]); const bg = bzMerge(p); bg.deleteAttribute('color'); SX.basket = joint(SX.shopper.hand[1], 0, -0.028, 0.004); mesh(bg, bm, SX.basket); const hd = mesh(new THREE.TorusGeometry(0.014, 0.0016, 6, 16, Math.PI), bm, SX.basket, 0, 0, 0); hd.rotation.y = Math.PI / 2; SX.shopper.mats.push(bm);
        const fill = [[SPH, bzMx(-0.009, 0.002, 0.002, 0, 0, 0, 0.0085, 0.008, 0.0085), 0xc8322e], [CYL10, bzMx(0.009, 0.004, 0, 0, 0, 0, 0.0085, 0.02, 0.0085), 0xe39b23], [CYL10, bzMx(0.009, 0.015, 0, 0, 0, 0, 0.009, 0.004, 0.009), 0xf2ece0], [CONE, bzMx(0.0, 0.003, -0.008, 0.4, 0, Math.PI / 2, 0.004, 0.022, 0.004), 0xe9792a]];
        SX.bfill = mesh(bzMerge(fill), bzGlowable(VC(0.55)), SX.basket); SX.bfill.scale.setScalar(0.001); SX.bfill.visible = false; SX.bfK = 0; SX.bfTo = 0; }
      SX.sci = [bzPerson(0.19, { top: 0xf2f1ec, legs: 0x3a3e48, hair: 0x2a1d16, woman: true, pony: true, coat: true }), bzPerson(0.2, { top: 0xf2f1ec, legs: 0x2f3440, hair: 0x4a3a2a, coat: true, short: true })];
      for (const P of SX.sci) { const cb = bzInk(M(0x8a6a44, 0.7)), pa = bzInk(M(0xf6f4ee, 0.9)); const j = joint(P.hand[0], 0, -0.012, 0.008); j.rotation.x = -1.0; mesh(BOX, cb, j).scale.set(0.026, 0.034, 0.002); mesh(BOX, pa, j, 0, -0.002, 0.0014).scale.set(0.022, 0.026, 0.001); P.mats.push(cb, pa); }
      SX.cow = bzCow(); SX.hen = bzHen(); SX.flyer = bzFlyer();
      // 蜜蜂：一群（金色槽），强调色的那一只（带花粉飞的），第 3 段跳舞的那一只（蓝色槽）
      SX.beeM = bzGlowable(VC(0.6)); SX.heroM = bzGlowable(VC(0.6)); SX.danceM = bzGlowable(VC(0.6));
      SX.swarm = Array.from({ length: 12 }, () => bzBee(SX.beeM, 1.5));
      SX.hero = bzBee(SX.heroM, 1.9); SX.dancer = bzBee(SX.danceM, 2.3);
      SX.heroHalo = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color: LESSON_ACCENT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); bzOff(SX.heroHalo); SX.heroHalo.visible = false; TH.add(SX.heroHalo);
      // 颜色槽：chopin = 蜜蜂；bal = 人（第 3 段是跳舞的那只蜜蜂）；folk = 植物（第 3 段是那片新花）
      CH.push(SX.beeM, SX.heroM); BA.push(...SX.shopper.mats, ...SX.sci.flatMap((P) => P.mats), SX.danceM);
      FO.push(...SX.fp.flatMap((P) => P.mats), ...SX.row.flatMap((P) => P.mats), ...SX.patchMats);
      SX.animals = [SX.cow, SX.hen, SX.flyer];
    };
    const ensurePaper = () => {};
    const bzGoodsFull = () => { for (const k in SX.goods) { const G = SX.goods[k]; G.k = G.to = 1; G.d = 0; G.rest.scale.setScalar(1); G.rest.visible = true; } };
    const bzCombReset = () => { for (const c of [...SX.cells, ...SX.honey]) { c.userData.k = c.userData.to = 0; c.scale.setScalar(0.001); c.visible = false; } SX.combBack.userData.k = SX.combBack.userData.to = 0; SX.combBack.scale.y = 0.001; SX.sun.visible = false; SX.sunK = SX.sunTo = 0; };
    const bzReset = () => {
      Object.assign(SX, { padT: 0, vz: null, beeG: 0, relay: -1, relayN: 0, fade: 0, fadeTo: 0, fadeK: -1, bfK: 0, bfTo: 0, bfD: 0, followers: null, slump: 0, slumpK: 0, fists: 0, fistK: 0, cool: false, tour: null, danceT: -1, coldTo: 0 });
      SX.pulses.length = 0; for (const h of SX.hops) h.o.position.y = h.o.userData.hy0; SX.hops.length = 0;
      for (const m of SX.glowM) { m.userData.gl = m.userData.glTo = 0; m.emissiveIntensity = m === POLM ? 0.25 : m === SX.honM ? 0.12 : 0; }
      for (const P of SX.fp) { P.fruitTo = P.fruitK = 1; P.bloomTo = P.bloom = 0; P.wiltTo = P.wilt = 0; P.leafM.userData.dirty = true; }
      for (const P of SX.row) { P.gd = P.wd = null; P.wiltQ = false; P.fruitTo = P.fruitK = 0; P.bloomTo = P.bloom = 1; P.wiltTo = P.wilt = 0; P.leafM.userData.dirty = true; }
      for (const m of [SX.mA, SX.mB]) { m.cen.geometry.userData.ranges.forEach((_, i) => bzPaint(m.cen.geometry, i, 0x5d4a22)); m.visited = new Set(); }
      bzMeadowFade(SX.mA, 0, true);
      for (const grains of SX.stigmas) grains.visible = false;
      SX.bfill.visible = false; SX.bfill.scale.setScalar(0.001); SX.heroHalo.visible = false;
      for (const B of SX.bees) { if (B.kTo === 0 && B.root.visible) continue; B.root.visible = false; B.k = B.kTo = 0; B.kDelay = 0; B.mode = 'off'; B.pol = B.polTo = 0; B.path = null; B.hop = null; B.waggle = false; B.root.scale.setScalar(0.001); }
      SX.cow.grazeTo = SX.cow.graze = 0; SX.hen.peck = 0; SX.hen.peckOn = false;
    };
    const sxReset = () => {          // 从头读：人和动物都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.mv = null; F.yaw = null; if (F.spine) { poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; } }
      SX.pops.clear(); for (const B of SX.bees) { B.kTo = 0; B.root.visible = false; } bzReset(); bzGoodsFull(); bzCombReset(); SX.on = CUR;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: ['base'], p2: ['base', 'hive'], p3: ['base', 'garden', 'hive'], p4: ['base', 'hive'] };
    const sceneTo = (key) => {          // 换段：草地一直在；用不着的布景依次沉回去，用不着的人和动物一个个退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key;
      const stay = new Set(fwd && key === 'p3' ? SX.animals : []);
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) bzOut(F, Math.min(0.5, 0.08 * n++)); else bzOut(F); } }
      { const keepBees = fwd && key === 'p3'; SX.bees.forEach((B, i) => { if (!(keepBees && SX.swarm.includes(B))) bzHide(B, Math.min(0.5, 0.03 * i)); }); }
      SX.sunTo = 0; SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const bzFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = bzFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的暖光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的东西上升起来
    const bzStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const bzTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) * F.root.scale.y + dy, 0);
    const bzBeesC = (list) => { const v = bzV(0, 0, 0); let n = 0; for (const B of list) if (B.root.visible && B.kTo > 0) { v.add(B.pos); n++; } return n ? v.multiplyScalar(1 / n) : bzV(0.2, 0.08, 0); };
    const bzGoodsAt = (k) => { const a = SX.goods[k].at; return bzV(SHOP.x + a[0], a[1], SHOP.z + a[2]); };
    // ── 蜜蜂放到花田里、蜂箱门口
    const hiveDoor = () => toTH(SX.pc.hive.g, 0, 0.014, 0.045);
    const bzSwarmTo = (flowers, n, rate = 1, d = 0, seed = 3) => { SX.swarm.forEach((B, i) => { if (i >= n) { bzHide(B); return; } if (!B.root.visible || B.kTo === 0) { bzAt(B, flowers[(i * 7) % flowers.length].clone().add(bzV(0, 0.01, 0))); bzShow(B, d + i * 0.06); } bzBusy(B, flowers, rate, seed + i); }); };
    const bzMeadowFade = (m, f, force) => {          // 花田褪色（第 4 段蜜蜂少了）：花瓣的顶点色往灰褐里拉
      const q = Math.round(f * 20) / 20; if (!force && m.fq === q) return; m.fq = q;
      const pg = m.pet.geometry, a = pg.attributes.color; if (!m.c0) m.c0 = Float32Array.from(a.array);
      const grey = new THREE.Color(0xa59a86); for (let i = 0; i < a.count; i++) { a.setXYZ(i, bzL(m.c0[i * 3], grey.r, q * 0.85), bzL(m.c0[i * 3 + 1], grey.g, q * 0.85), bzL(m.c0[i * 3 + 2], grey.b, q * 0.85)); } a.needsUpdate = true;
    };
    // ── 链条：一环接一环亮一下、动一下（不画线）
    const bzChain = (d0 = 0, k = 1) => {
      const fpM = SX.fp.flatMap((P) => P.mats), G = SX.goods;
      bzPulse([SX.beeM, SX.heroM, ...SX.mA.mats], d0, k); SX.swarm.forEach((B, i) => { if (B.root.visible) bzHopBee(B, d0 + 0.02 * i); });
      bzPulse(fpM, d0 + 0.35, k); for (const P of SX.fp) bzHop(P.sway, d0 + 0.35, 0.006);
      bzPulse([G.fruits.lone.material, G.fruits.rest.material, G.vegetables.lone.material, G.vegetables.rest.material, G.honey.lone.material, G.honey.rest.material], d0 + 0.7, k); bzHop(G.fruits.lone, d0 + 0.7); bzHop(G.vegetables.lone, d0 + 0.78); bzHop(G.honey.lone, d0 + 0.86);
      bzPulse(SX.shopper.mats.filter((m) => m !== SX.shopper.faceM), d0 + 1.05, k * 0.8);
      bzPulse(SX.cow.mats, d0 + 0.2, k * 0.8); bzHop(SX.cow.bob, d0 + 0.2, 0.006); bzPulse([G.milk.lone.material, G.milk.rest.material], d0 + 0.6, k); bzHop(G.milk.lone, d0 + 0.6);
      bzPulse(SX.hen.mats, d0 + 0.3, k * 0.8); bzHop(SX.hen.bob, d0 + 0.3, 0.008); bzPulse([G.eggs.lone.material, G.eggs.rest.material], d0 + 0.7, k); bzHop(G.eggs.lone, d0 + 0.7);
    };
    const bzHopBee = (B, d) => { B.bump = -d; };
    // ── 第 2 段一趟飞过的花：从左到右蛇形走一遍，挑出五六十朵
    const bzTour = (m, n) => { const F = m.flowers.map((p, i) => ({ p, i })).sort((a, b) => a.p.x - b.p.x); const band = 3, cols = []; const step = Math.max(1, Math.floor(F.length / n)); const pick = F.filter((_, k) => k % step === 0).slice(0, n); const N = Math.ceil(pick.length / band); for (let c = 0; c < N; c++) { const s = pick.slice(c * band, c * band + band).sort((a, b) => (c % 2 ? b.p.z - a.p.z : a.p.z - b.p.z)); cols.push(...s); } return cols; };
    // 第 3 段的摆尾舞：方向 = 新花相对太阳的方位角（太阳在巢脾正后方，所以竖直向上 = 太阳的方向）
    const DANCE = (() => { const dx = PATCH.x - COMB.x, dz = PATCH.z - COMB.z, sunDx = 0, sunDz = -1, a = Math.atan2(dx, -dz) - Math.atan2(sunDx, -sunDz); return { ang: a, c: bzV(COMB.x + 0.04, (COMB.y0 + COMB.y1) / 2 - 0.01, COMB.z + 0.0205), run: 0.08 }; })();
    const combDoor = (y, beyond = 0) => bzV(COMB.x + COMB.w / 2 + 0.045 + beyond, y, COMB.z + 0.024);
    const PX = {
      p1: {
        anchors: { bal: (t) => (/connected/.test(t || '') ? bzV(0.02, 0.30, -0.035) : bzTop(SX.shopper, 0.02)), folk: (t) => (/almost/.test(t || '') ? bzV(SHOP.x, 0.27, SHOP.z - 0.05) : bzV(0.02, 0.14, 0.04)), chopin: () => bzV(FARM.mx - 0.02, 0.21, FARM.mz - 0.06) },
        beats: [
          { at: 0, run: () => { bzStart(); bzReset(); bzGoodsFull(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.shop, 0.25); look('bal', () => bzV(SHOP.x, 0.06, SHOP.z), { ang: 0.5, I: 0.6 }); } },          // Imagine：草地从书上隆起，超市的货架立起来，摆得满满的
          { at: 1, run: () => { const P = SX.shopper; P.root.position.set(SHOPPER.in[0], GY, SHOPPER.in[1]); bzIn(P); bzWalk(P, [[-0.1, 0.15], SHOPPER.at], 1.8, 0.2, [SHOP.x, SHOP.z - 0.05]); look('bal', () => bzTop(P, -0.06), { ang: 0.3, I: 0.8 }); } },          // you go to the supermarket：买东西的人提着空篮子走到货架前
          { at: 9, run: () => { const P = SX.shopper; P.lookTo = 0.35; look('folk', () => bzV(SHOP.x, 0.06, SHOP.z), { ang: 0.5, I: 0.85 }); } },          // but there are almost no …：他抬头看货架
          { at: 12, run: () => auto2('folk', 'almost no') },
          { at: 14, run: () => { SX.goods.fruits.to = 0; } }, { at: 15, run: () => { SX.goods.vegetables.to = 0; } }, { at: 16, run: () => { SX.goods.honey.to = 0; } },
          { at: 17, run: () => { SX.goods.milk.to = 0; } }, { at: 18, run: () => { SX.goods.eggs.to = 0; SX.shopper.lookTo = -0.3; } }, { at: 20, run: () => { SX.goods.chocolate.to = 0; SX.shopper.lookTo = 0; } },          // fruits, vegetables, honey, milk, eggs, chocolate：一样样空掉，每样只剩一件
          { at: 21, run: () => { const P = SX.shopper; bzTurn(P, P.root.position.x + 0.1, P.root.position.z + 1); P.lookTo = 0; setFace(P, 'listen'); look('bal', () => bzTop(P, -0.05), { ang: 0.25, I: 0.95 }); } },          // How would you feel?：他转过来对着我们
          { at: 25, run: () => { const P = SX.shopper; setFace(P, 'disappointed'); poseSet(P, { bow: 0.5 }); SX.slump = 1; } },          // Disappointed?：肩膀垮下来、篮子耷拉着
          { at: 26, run: () => { const P = SX.shopper; setFace(P, 'angry'); poseSet(P, { brace: 0.5, lean: 0.2 }); SX.slump = 0; SX.fists = 1; } },          // Angry?：身子往前一顶、攥着拳
          { at: 27, run: () => { const P = SX.shopper; setFace(P, 'sad'); poseSet(P, { bow: 1 }); SX.fists = 0; SX.slump = 0.6; } },          // Sad?：低下头
          { at: 28, run: () => { const P = SX.shopper; poseSet(P, {}); SX.slump = 0; setFace(P, 'listen'); } },          // At this moment：他抬起头
          { at: 32, run: () => { const P = SX.shopper; setFace(P, 'surprise'); bzTurn(P, 0.3, 0.0); rise(SX.pc.farm, 0); rise(SX.pc.hive, 0.25); bzPut(SX.cow, ...FARM.cow, [0.4, -0.2], 0.3); SX.cow.grazeTo = 1; bzPut(SX.hen, ...FARM.hen, [0.0, 0.1], 0.45); SX.hen.peckOn = true; SX.flyer.c.set(FARM.fly[0], 0.075, FARM.fly[1]); bzIn(SX.flyer, 0.6); bzSwarmTo(SX.mA.flowers, 9, 0.8, 0.5, 5); look('folk', () => bzV(0.15, 0.05, -0.03), { ang: 0.6, I: 0.6 }); } },          // you realize：右边的花田、果苗、蜂箱长出来，奶牛、母鸡、蜜蜂都在
          { at: 33, run: () => { bzPulse(SX.shopper.mats.filter((m) => m !== SX.shopper.faceM), 0, 0.8); } },          // people
          { at: 34, run: () => { bzPulse([...SX.fp.flatMap((P) => P.mats), ...SX.mA.mats], 0, 0.9); } },          // plants
          { at: 36, run: () => { bzPulse([...SX.cow.mats, ...SX.hen.mats, SX.beeM, ...SX.flyer.mats], 0, 0.9); } },          // animals
          { at: 37, run: () => { bzChain(0.15, 1); look('folk', () => bzV(-0.05, 0.05, 0.0), { ang: 0.6, I: 0.5 }); } },          // are all connected：一环接一环亮、动
          { at: 38, run: () => auto2('bal', 'all connected') },
          { at: 40, run: () => { bzChain(0.1, 0.7); setFace(SX.shopper, 'smile'); } },          // We need each other to live
          { at: 47, run: () => { bzGlow([SX.beeM], 0.55); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.4, I: 0.9 }); } },          // bees
          { at: 49, run: () => { bzGlow([SX.beeM], 0.75); bzGlow([...SX.cow.mats, ...SX.hen.mats], 0.22); bzGlow(SX.fp.flatMap((P) => P.mats), 0.25); auto2('chopin', 'one of the best examples'); } },          // one of the best examples：蜜蜂这一环最亮，奶牛、母鸡两环淡淡地亮
        ],
        tableau: Array(7).fill(() => {}),
      },
      p2: {
        anchors: { chopin: (t) => (/from/.test(t || '') ? SX.row[FA].g.position.clone().lerp(SX.row[FB].g.position, 0.5).add(bzV(0, 0.17, 0)) : /most/.test(t || '') ? bzBeesC(SX.swarm).add(bzV(0, 0.075, 0)) : bzBeesC(SX.swarm).add(bzV(0, 0.06, 0))), folk: () => bzV(-0.02, 0.2, ROWZ), bal: () => bzTop(SX.sci[0], 0.02) },
        beats: [
          { at: 0, run: () => { bzStart(); bzReset(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.garden, 0.15); rise(SX.pc.hive, 0.3); bzPut(SX.cow, ...GARDEN.cow, [0.0, -0.2], 0.3); SX.cow.grazeTo = 1; bzPut(SX.hen, ...GARDEN.hen, [0.0, 0.25], 0.4); SX.hen.peckOn = true; SX.flyer.c.set(GARDEN.fly[0], 0.075, GARDEN.fly[1]); bzIn(SX.flyer, 0.5);
              bzSwarmTo([...SX.mB.flowers, ...SX.row.filter((P) => !P.wind).map((P) => P.g.position.clone().add(P.top.clone().multiplyScalar(1.5)))], 10, 1, 0.4, 7); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.6, I: 0.6 }); } },          // Bees are very hard-working animals：花地长出来，十只蜜蜂一朵接一朵地忙
          { at: 3, run: () => { for (const B of SX.swarm) B.speed = 1.8; auto2('chopin', 'hard-working'); } },          // hard-working：飞得更勤
          { at: 6, run: () => { const H = SX.hero, A = SX.row[FA], p = A.g.position.clone().add(A.top.clone().multiplyScalar(1.5)); const source = SX.row[FB], from = source.g.position.clone().addScaledVector(source.top, 1.5).add(bzV(0, 0.011, 0));
              bzAt(H, from); H.polTo = 0.8; bzShow(H); bzFly(H, [from.clone().lerp(p, 0.5).add(bzV(0, 0.035, 0.015)), p.clone().add(bzV(0, 0.011, 0))], 1.1, 0, 'hover', { done: () => { SX.stigmas[0].visible = true; } }); H.hov = 0.002; bzGlow([SX.heroM], 0.45); SX.swarm.forEach((B, i) => { if (i >= 6 && i < 10) bzHide(B, 0.1 * (i - 6)); else B.speed = 0.6; }); look('chopin', () => SX.hero.pos, { ang: 0.22, I: 1.0 }); } },          // their greatest work：一只蜜蜂（强调色）从一朵草莓花把花粉带到另一朵
          { at: 9, run: () => { SX.hero.polTo = 0.8; bzGlow([SX.heroM], 0.6); bzGlow([SX.row[FA].flM], 0.35); } },          // is pollination：蜜蜂抵达，柱头上留下花粉
          { at: 13, run: () => { const H = SX.hero, T = bzTour(SX.mB, 56), m = SX.mB; SX.tour = { m, T }; bzGlow([SX.row[FA].flM], 0); bzFly(H, [H.pos.clone().add(bzV(0.01, 0.04, -0.04)), ...T.map((f) => m.flowers[f.i].clone().add(bzV(0, 0.010, 0))), SX.row[FA].g.position.clone().add(SX.row[FA].top.clone().multiplyScalar(1.5)).add(bzV(0, 0.011, 0))], 2.3, 0, 'hover', { lin: true, onU: (u) => { const n = T.length, k = Math.floor(u * (n + 1)) - 1; for (let i = 0; i <= Math.min(k, n - 1); i++) { const f = T[i].i; if (!m.visited.has(f)) { m.visited.add(f); bzPaint(m.cen.geometry, f, 0xffd21a); } } } }); look('chopin', () => SX.hero.pos, { ang: 0.4, I: 0.9 }); } },          // On one trip, they often visit 50 to 100 flowers：它一趟飞过五十多朵花，每碰一朵，花心就沾上花粉
          { at: 21, run: () => { const H = SX.hero; H.hov = 0.0015; H.polTo = 1; look('chopin', () => SX.hero.pos, { ang: 0.22, I: 1.0 }); } },          // As they fly：回到那朵草莓花
          { at: 24, run: () => { const H = SX.hero, a = H.pos.clone(), B = SX.row[FB], b = B.g.position.clone().add(B.top.clone().multiplyScalar(1.5)).add(bzV(0, 0.011, 0)); bzFly(H, [a.clone().lerp(b, 0.5).add(bzV(0, 0.035, 0.015)), b], 1.2, 0, 'hover', { done: () => { SX.stigmas[1].visible = true; } }); bzGlow([SX.row[FA].flM], 0.2); bzSnd('buzz', 1.2); } },          // from one flower to another：带着花粉，从一朵飞到另一朵
          { at: 27, run: () => { bzGlow([SX.row[FB].flM], 0.45); bzGlow([SX.row[FA].flM], 0.12); } },
          { at: 30, run: () => { SX.hero.polTo = 1.25; bzGlow([POLM], 0.9); } },          // they take pollen with them：花粉团亮起来
          { at: 33, run: () => { bzGlow([POLM], 0.25); bzGlow([SX.row[FB].flM, SX.row[FA].flM], 0); } },
          { at: 35, run: () => { const B = SX.row[FB]; B.bloomTo = 0; B.fruitTo = 1; bzGlow([B.frM], 0.35); look('folk', () => B.g.position.clone().add(bzV(0, 0.05, 0)), { ang: 0.25, I: 1.0 }); } },          // This action helps plants grow：那朵花谢了，结出草莓
          { at: 37, run: () => { bzGlow([SX.row[FB].frM], 0); const H = SX.hero; bzFly(H, [H.pos.clone().add(bzV(0.02, 0.05, -0.04)), bzV(0.12, 0.13, -0.02)], 1.0, 0.1, 'hover'); SX.row.forEach((P, i) => { if (i === FB) return; if (P.wind) P.fruitTo = 1; else { P.bloomTo = 0; P.fruitTo = 1; P.gd = 0.12 * Math.abs(i - FB); } }); look('folk', () => bzV(-0.02, 0.06, ROWZ), { ang: 0.7, I: 0.6 }); } },          // plants grow：一排植物都结了果（小麦自己抽穗）
          { at: 41, run: () => { const door = hiveDoor(); [...SX.swarm, SX.hero].forEach((B, i) => { if (!B.root.visible) return; bzFly(B, [B.pos.clone().lerp(door, 0.5).add(bzV(0, 0.06, 0)), door], 0.9 + (i % 4) * 0.12, i * 0.03, 'still', { done: (Bb) => bzHide(Bb) }); }); look('chopin', () => hiveDoor(), { ang: 0.3, I: 0.8 }); } },          // without their work：蜜蜂都回蜂箱，台上没有蜜蜂了
          { at: 44, run: () => { let n = 0; SX.row.forEach((P, i) => { if (P.wind) return; P.wd = 0.16 * n++; P.wiltQ = true; }); auto2('folk', 'about 80 per cent'); look('folk', () => bzV(-0.02, 0.05, ROWZ), { ang: 0.75, I: 0.6 }); } },          // about 80 per cent：没有蜜蜂，十株里八株的花一株接一株谢掉、结不出果
          { at: 54, run: () => { for (const P of SX.row) if (!P.wind) { P.wiltTo = 0; P.fruitTo = 0; P.bloomTo = 0; } } },          // cannot grow：八株的花谢光了也结不出果（没有传粉就没有果和种子，不演成枯死）；两株小麦（风传粉）照样抽穗
          { at: 56, run: () => { for (const P of SX.row) { P.wd = null; P.wiltQ = false; if (!P.wind) { P.wiltTo = 0; P.fruitTo = 1; P.bloomTo = 0; } } const door = hiveDoor(); bzSwarmTo([...SX.mB.flowers, ...SX.row.filter((P) => !P.wind).map((P) => P.g.position.clone().add(P.top.clone().multiplyScalar(1.5)))], 10, 1, 0, 9); SX.swarm.forEach((B, i) => { if (i < 10) { bzAt(B, door); B.kTo = 1; B.kDelay = i * 0.05; B.root.visible = true; bzBusy(B, B.fl, 1, 9 + i); } }); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.6, I: 0.6 }); } },          // For this reason：真实的情形——蜜蜂又出来干活，植物缓过来
          { at: 59, run: () => { SX.sci.forEach((P, i) => { const [x, z] = GARDEN.sci[i]; P.root.position.set(x + 0.04, GY, z + 0.07); bzIn(P, i * 0.15); bzWalk(P, [[x, z]], 1.2, i * 0.15, [-0.05, 0.03]); setFace(P, 'focus'); }); look('bal', () => bzTop(SX.sci[0], -0.06), { ang: 0.3, I: 0.85 }); } },          // many scientists：两位科学家走过来
          { at: 61, run: () => { SX.sci.forEach((P) => { setFace(P, 'listen'); poseSet(P, { hold: 0.6 }); }); } },          // believe
          { at: 63, run: () => { const c = bzV(-0.02, 0.19, 0.07); SX.swarm.forEach((B, i) => { if (i >= 10) return; const a = (i / 10) * Math.PI * 2; bzFly(B, [c.clone().add(bzV(Math.cos(a) * 0.1, Math.sin(a * 2) * 0.012, Math.sin(a) * 0.03))], 0.8, i * 0.03, 'hover'); B.hov = 0.005; }); look('chopin', () => c, { ang: 0.4, I: 0.9 }); } },          // bees：蜜蜂都飞到台前
          { at: 65, run: () => { bzGlow([SX.beeM], 0.85); SX.sci[0].pointT = bzV(-0.02, 0.19, 0.07); poseSet(SX.sci[0], { point: 1 }); auto2('chopin', 'the most important animals'); } },          // the most important animals：场上的几种动物（奶牛、母鸡、蝴蝶、蜜蜂）里，蜜蜂最亮
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { chopin: (t) => (/order/.test(t || '') ? bzV(COMB.x + 0.1, 0.3, COMB.z) : /interesting/.test(t || '') ? bzV(0.0, 0.22, -0.1) : bzBeesC(SX.swarm).add(bzV(0, 0.07, 0))), bal: () => bzV(0.22, 0.29, -0.12), folk: () => bzV(PATCH.x, 0.12, PATCH.z) },
        beats: [
          { at: 0, run: () => { bzStart(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.hive, 0); const fresh = !SX.pc.garden.g.visible || SX.pc.garden.to === 0; rise(SX.pc.garden, 0); bzCombReset();
              if (fresh) { bzReset(); for (const P of SX.row) { P.bloomTo = P.bloom = 0; P.fruitTo = P.fruitK = 1; } }
              if (!SX.cow.root.visible || SX.cow.pop?.out) { bzPut(SX.cow, ...GARDEN.cow, [0.0, -0.2], 0.2); bzPut(SX.hen, ...GARDEN.hen, [0.0, 0.25], 0.3); SX.flyer.c.set(GARDEN.fly[0], 0.075, GARDEN.fly[1]); bzIn(SX.flyer, 0.4); } SX.cow.grazeTo = 1; SX.hen.peckOn = true;
              bzSwarmTo(SX.mB.flowers, 10, 1, 0.2, 13); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.6, I: 0.6 }); } },          // Bees are also：还是那片花地
          { at: 3, run: () => { bzGlow([SX.beeM], 0.8); bzGlow(SX.flyer.mats, 0.35); auto2('chopin', 'one of the most interesting animals'); } },          // one of the most interesting animals：蜜蜂最亮，蝴蝶也淡淡地亮
          { at: 12, run: () => { bzGlow([SX.beeM, ...SX.flyer.mats], 0); sink(SX.pc.garden, 0); sink(SX.pc.hive, 0.1); rise(SX.pc.comb, 0.3); for (const F of SX.animals) bzOut(F, 0.1); SX.combBack.userData.to = 0; look('chopin', () => bzV(COMB.x, 0.12, COMB.z), { ang: 0.5, I: 0.7 }); } },          // For example：花地沉下去，一块巢脾的木框立起来
          { at: 14, run: () => { SX.combBack.userData.to = 1; SX.swarm.forEach((B, i) => { const u = COMB.x + ((i % 4) - 1.5) * COMB.w * 0.22, v = bzCombY(1 + Math.floor(i / 4) * 2); bzFly(B, [combDoor(v + 0.012, 0.04), combDoor(v + 0.012), bzV(u, v, COMB.z + COMB.bz)], 1.0, 0.05 * i, 'crawl', { done: (Bb) => { Bb.crawl = { u: Bb.pos.x, v: Bb.pos.y, z: COMB.z + COMB.bz, a: i * 1.3, sp: 1, u0: COMB.x - COMB.w * 0.44, u1: COMB.x + COMB.w * 0.44, v0: bzCombY(6) , v1: bzCombY(0) }; } }); B.kTo = 1; B.root.visible = true; }); } },          // they work hard together：蜜蜂都飞到巢脾上
          { at: 15, run: () => { for (let j = 0; j < 6; j++) { SX.cells[j].userData.to = 1; SX.cells[j].userData.d = 0.3 + j * 0.28; } } },          // to make their homes：一起从上往下造蜂房
          { at: 22, run: () => { [SX.swarm[10], SX.swarm[11]].forEach((B, i) => { const a = bzV(0.35, 0.16 + i * 0.03, 0.12 - i * 0.05); bzAt(B, a); bzShow(B, i * 0.15); bzFly(B, [combDoor(0.15 + i * 0.025), bzV(COMB.x + 0.10 - i * 0.22, bzCombY(4), COMB.z + 0.022)], 1.4, 0.1 + i * 0.15, 'hover'); B.hov = 0.004; }); bzGlow([POLM], 0.6); } },          // In order to store honey：两只采集蜂回到巢脾
          { at: 25, run: () => { for (let j = 3; j < 6; j++) { SX.honey[j].userData.to = 1; SX.honey[j].userData.d = (j - 3) * 0.10; } auto2('chopin', 'in order to store honey'); } },
          { at: 27, run: () => { for (let j = 6; j < COMB.rows; j++) { SX.cells[j].userData.to = 1; SX.cells[j].userData.d = (j - 6) * 0.22; } for (const B of SX.swarm.slice(0, 10)) if (B.crawl) B.crawl.v0 = bzCombY(COMB.rows - 1); } },          // they create honeycombs：下面几排蜂房也造出来
          { at: 29, run: () => { for (let j = 6; j < COMB.rows; j++) { SX.honey[j].userData.to = 1; SX.honey[j].userData.d = 0.25 + (COMB.rows - 1 - j) * 0.12; } [SX.swarm[10], SX.swarm[11]].forEach((B, i) => { bzFly(B, [bzV(B.pos.x, B.pos.y, COMB.z + COMB.bz)], 0.4, 0.1, 'crawl', { done: (Bb) => { Bb.crawl = { u: Bb.pos.x, v: Bb.pos.y, z: COMB.z + COMB.bz, a: 2 + i, sp: 0.8, u0: COMB.x - COMB.w * 0.44, u1: COMB.x + COMB.w * 0.44, v0: bzCombY(COMB.rows - 1), v1: bzCombY(0) }; } }); }); bzGlow([POLM], 0.25); look('chopin', () => bzV(COMB.x, 0.1, COMB.z), { ang: 0.45, I: 0.85 }); } },          // honeycombs：下方新造好的巢房也渐渐存满蜂蜜
          { at: 30, run: () => { for (const B of SX.swarm) if (B.crawl) B.crawl.sp = 1.6; } },          // Another interesting thing about bees：巢脾上的蜜蜂动起来
          { at: 36, run: () => { const c = DANCE.c; SX.swarm.slice(0, 10).forEach((B, i) => { if (B.crawl) { B.crawl.u0 = c.x - 0.09; B.crawl.u1 = c.x + 0.09; B.crawl.v0 = c.y - 0.05; B.crawl.v1 = c.y + 0.05; } }); } },          // how they communicate：蜜蜂往巢脾中间凑过来
          { at: 39, run: () => { SX.sun.visible = true; SX.sunTo = 1; rise(SX.pc.patch, 0.1); for (const P of SX.patchMats) P.userData.glTo = 0.3; const D = SX.dancer; bzAt(D, patchLanding(0, 0.013)); D.home.copy(D.pos); bzShow(D, 0.4); D.polTo = 0.9; look('folk', () => bzV(PATCH.x, 0.04, PATCH.z), { ang: 0.3, I: 0.9 }); } },          // When a bee finds new food：太阳在巢脾后面；远处开了一片新花，一只蜜蜂在那里
          { at: 44, run: () => { for (const P of SX.patchMats) P.userData.glTo = 0; SX.swarm.slice(4).forEach((B, i) => bzHide(B, 0.08 * i)); bzGlow([SX.danceM], 0.5); const D = SX.dancer; bzFly(D, [combDoor(DANCE.c.y, 0.06), combDoor(DANCE.c.y), DANCE.c.clone()], 1.0, 0, 'dance'); look('bal', () => DANCE.c, { ang: 0.25, I: 1.0 }); } },          // food → it：它飞回巢脾
          { at: 46, run: () => { SX.danceT = 0; const c = DANCE.c; SX.followers = SX.swarm.slice(0, 4); SX.followers.forEach((B, i) => { B.mode = 'follow'; B.fi = i; }); } },          // uses a dance：摆尾舞（直着跑一段、身子左右摆，绕回来再跑）；四只跟在后面
          { at: 53, run: () => auto2('bal', 'where and how far away') },
          { at: 57, run: () => { SX.danceT = -1; SX.dancer.mode = 'still'; SX.followers.forEach((B, i) => { const a = B.pos.clone(); bzFly(B, [combDoor(a.y, 0), combDoor(a.y + 0.012, 0.055), patchLanding([1, 3, 5, 7][i], 0.010)], 0.8, i * 0.04, 'hover'); B.hov = 0.004; }); look('folk', () => bzV(PATCH.x, 0.04, PATCH.z), { ang: 0.4, I: 0.85 }); } },          // where and how far away the food is：其余几只照着这个方向飞出去，落到那片花上
        ],
        tableau: Array(5).fill(() => {}),
      },
      p4: {
        anchors: { chopin: (t) => (/most/.test(t || '') ? bzV(FARM.mx - 0.045, 0.30, FARM.mz - 0.03) : /dropping/.test(t || '') ? bzV(FARM.mx, 0.16, FARM.mz) : bzBeesC(SX.swarm).add(bzV(0, 0.065, 0))), bal: () => bzTop(SX.shopper, 0.02) },
        beats: [
          { at: 0, run: () => { bzStart(); bzReset(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.shop, 0.15); rise(SX.pc.farm, 0.2); rise(SX.pc.hive, 0.3); for (const k in SX.goods) SX.goods[k].k = SX.goods[k].to = 0;
              const P = SX.shopper; bzPut(P, ...SHOPPER.at, [0.3, 0.0], 0.2); setFace(P, 'neutral'); bzPut(SX.cow, ...FARM.cow, [0.4, -0.2], 0.3); SX.cow.grazeTo = 1; bzPut(SX.hen, ...FARM.hen, [0.0, 0.1], 0.4); SX.hen.peckOn = true; SX.flyer.c.set(FARM.fly[0], 0.075, FARM.fly[1]); bzIn(SX.flyer, 0.5); bzSwarmTo(SX.mA.flowers, 12, 1, 0.4, 21); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.6, I: 0.6 }); } },          // Bees：还是货架和花田（货架还空着）
          { at: 1, run: () => { bzChain(0.2, 0.8); bzGlow([SX.beeM], 0.4); } },          // play an important part：链条转一圈，蜜蜂在中间
          { at: 3, run: () => auto2('chopin', 'an important part') },
          { at: 7, run: () => { bzGlow([SX.beeM], 0); } },          // ecosystem of our planet
          { at: 11, run: () => { mood('dawn', 1.2); look('chopin', () => bzBeesC(SX.swarm), { ang: 0.6, I: 0.45 }); } },          // However：光冷下来
          { at: 13, run: () => { SX.swarm.forEach((B, i) => { if (i >= 2) { const door = hiveDoor(); bzHide(B, 0.18 * (i - 2) + 0.4); } }); SX.fadeTo = 1; for (const P of SX.fp) { P.fruitTo = 0.25; P.wiltTo = 0.5; } } },          // the number of bees is dropping：蜜蜂一只只少下去，花田褪色，果子缩回去
          { at: 16, run: () => auto2('chopin', 'is dropping') },
          { at: 19, run: () => { SX.sci.forEach((P, i) => { const [x, z] = SCI4[i]; P.root.position.set(x + 0.02, GY, z + 0.06); bzIn(P, i * 0.15); bzWalk(P, [[x, z]], 1.0, i * 0.15, [FARM.mx, FARM.mz]); setFace(P, 'sad'); poseSet(P, { think: i ? 0 : 1, bow: 0.5, hold: i ? 0.6 : 0 }); }); look('bal', () => bzTop(SX.sci[0], -0.06), { ang: 0.35, I: 0.8 }); } },          // and scientists are worried：两位科学家来了，发愁
          { at: 22, run: () => { SX.swarm.slice(0, 2).forEach((B) => { B.speed = 0.4; }); look('chopin', () => bzBeesC(SX.swarm.slice(0, 2)), { ang: 0.3, I: 0.9 }); } },          // Bees need our help：剩下的两只飞得很慢
          { at: 24, run: () => { const P = SX.shopper; bzTurn(P, FARM.mx, FARM.mz); setFace(P, 'sad'); look('bal', () => bzTop(P, -0.06), { ang: 0.3, I: 0.8 }); } },          // our help：他转过身看着花田
          { at: 31, run: () => { setFace(SX.shopper, 'listen'); for (const P of SX.sci) setFace(P, 'listen'); } },          // we can do
          { at: 34, run: () => { poseSet(SX.shopper, { think: 1 }); setFace(SX.shopper, 'focus'); } },          // Think about what you can do：他托着下巴想
          { at: 41, run: () => { mood('day', 1.6); poseSet(SX.shopper, {}); setFace(SX.shopper, 'smile'); const door = hiveDoor(); SX.swarm.forEach((B, i) => { if (i < 2) { B.speed = 1; return; } bzAt(B, door); B.root.visible = true; B.kTo = 1; B.kDelay = 0.05 * i; bzBusy(B, SX.mA.flowers, 1.2, 30 + i); }); SX.fadeTo = 0; for (const P of SX.fp) { P.fruitTo = 1; P.wiltTo = 0; }
              ['fruits', 'vegetables', 'honey', 'milk', 'eggs', 'chocolate'].forEach((k, i) => { SX.goods[k].to = 1; SX.goods[k].d = 0.5 + i * 0.16; }); SX.bfTo = 1; SX.bfD = 1.5; for (const P of SX.sci) { setFace(P, 'smile'); poseSet(P, { hold: 0.6 }); } bzChain(0.1, 0.9); bzSnd('buzz', 1.6); auto2('bal', 'protect'); look('folk', () => bzV(-0.05, 0.06, 0.0), { ang: 0.7, I: 0.55 }); } },          // protect：蜜蜂从蜂箱里飞回来，花田、果苗、货架、篮子一环接一环满起来
          { at: 43, run: () => { bzGlow([SX.beeM], 0.8); bzGlow([...SX.cow.mats, ...SX.hen.mats, ...SX.flyer.mats], 0.25); } },          // one of the most amazing animals：蜜蜂最亮，奶牛、母鸡、蝴蝶淡淡地亮
          { at: 46, run: () => auto2('chopin', 'one of the most amazing animals') },
        ],
        tableau: Array(4).fill(() => {}),
      },
    };
    // ── 声音：蜜蜂嗡嗡（只在带着花粉飞、蜜蜂飞回来的那一下）
    const bzSnd = (kind, len = 1.2) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'buzz') { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 228; o2.type = 'sawtooth'; o2.frequency.value = 233; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.2; lfo.frequency.value = 7; lg.gain.value = 18; lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.022, t0 + 0.2); g.gain.setValueAtTime(0.022, t0 + len - 0.35); g.gain.linearRampToValueAtTime(0.0001, t0 + len); o.connect(f); o2.connect(f); f.connect(g).connect(SND.out); for (const q of [o, o2, lfo]) { q.start(t0); q.stop(t0 + len + 0.05); } }
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人走路、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); if (F.spine) { F.pz = F.pz || {}; F.walkOn = k < 1; } if (k >= 1) { F.mv = null; F.walkOn = false; if (w.face) bzTurn(F, w.face[0], w.face[1]); } } }
        if (F !== SX.flyer) F.root.position.y = SX.pc.base.g.heightAt(F.root.position.x, F.root.position.z);
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 6); if (Math.abs(dd) < 0.002) F.yaw = null; }
        if (F.spine) { F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1 }); } } else if (F.pz && F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; } F.baseY = GY; poseTick(F, t, dt); }
      }
      { const P = SX.shopper; if (P.root.visible) { const s = SX.slumpK = damp(SX.slumpK ?? 0, SX.slump ?? 0, 4, dt), f = SX.fistK = damp(SX.fistK ?? 0, SX.fists ?? 0, 5, dt); if (s > 0.01) { for (const sj of P.sh) sj.rotation.x += 0.05 * s; P.spine.rotation.x += 0.12 * s; } if (f > 0.01) { for (const [i, sj] of P.sh.entries()) { sj.rotation.z += (i ? 1 : -1) * 0.25 * f; P.el[i].rotation.x -= 0.5 * f; } } } }
      // 奶牛低头吃草、母鸡啄食、蝴蝶飞
      { const C = SX.cow; if (C.root.visible) { C.graze = damp(C.graze, C.grazeTo, 2, dt); C.neck.rotation.x = C.graze * (0.75 + 0.12 * Math.sin(t * 2.2)); C.head.rotation.x = C.graze * 0.25; }
        const H = SX.hen; if (H.root.visible) { const pk = H.peckOn ? Math.max(0, Math.sin(t * 3.4)) ** 6 : 0; H.head.rotation.x = pk * 1.1; H.head.position.z = 0.014 + pk * 0.006; H.bob.rotation.x = pk * 0.2; }
        const Fl = SX.flyer; if (Fl.root.visible) { const a = t * 0.8; Fl.root.position.set(Fl.c.x + Math.sin(a) * 0.06, Fl.c.y + Math.sin(a * 2.3) * 0.015 + 0.01 * Math.sin(t * 9), Fl.c.z + Math.cos(a * 0.7) * 0.04); Fl.root.rotation.y = Math.atan2(Math.cos(a) * 0.06, -Math.sin(a * 0.7) * 0.028); const w = Math.sin(t * 18) * 0.9; Fl.wl.rotation.z = -w - 0.2; Fl.wr.rotation.z = w + 0.2; } }
      // 蜜蜂
      for (const B of SX.bees) { bzBeeTick(B, t, dt); if (B.bump != null) { B.bump += dt; if (B.bump >= 0 && B.bump < 0.5) B.root.position.y += Math.sin((B.bump / 0.5) * Math.PI) * 0.012; else if (B.bump >= 0.5) B.bump = null; } }
      { const H = SX.hero, on = H.root.visible && H.k > 0.3; SX.heroHalo.visible = false; }
      // 摆尾舞：直着跑（身子左右摆）→ 绕半圈回到起点 → 再跑 → 绕另一边；跑的方向和竖直向上的夹角 = DANCE.ang
      if (SX.danceT >= 0) { SX.danceT += dt; const D = SX.dancer, T = 1.15, run = 0.62, k = (SX.danceT % T) / T, lap = Math.floor(SX.danceT / T), side = lap % 2 ? 1 : -1, c = DANCE.c, L = DANCE.run, ux = Math.sin(DANCE.ang), uy = Math.cos(DANCE.ang), px = -uy, py = ux;
        let u, v, hx, hy;
        if (k < run / T) { const s = k / (run / T), w = Math.sin(SX.danceT * 55) * 0.0055; D.waggle = true; u = c.x + ux * (s - 0.5) * L + px * w; v = c.y + uy * (s - 0.5) * L + py * w; hx = ux; hy = uy; }
        else { const s = (k - run / T) / (1 - run / T), r0 = L / 2; D.waggle = false; u = c.x + ux * Math.cos(Math.PI * s) * r0 + side * px * Math.sin(Math.PI * s) * r0 * 0.75; v = c.y + uy * Math.cos(Math.PI * s) * r0 + side * py * Math.sin(Math.PI * s) * r0 * 0.75; hx = -ux * Math.sin(Math.PI * s) + side * px * Math.cos(Math.PI * s); hy = -uy * Math.sin(Math.PI * s) + side * py * Math.cos(Math.PI * s); }
        if (D.mode === 'dance') { D.pos.set(u, v, c.z); D.hd = [hx, hy]; D.root.position.copy(D.pos); D.root.rotation.set(Math.PI / 2, 0, 0); D.tilt.rotation.set(0, Math.atan2(hx, -hy), 0); D.face2 = Math.atan2(hx, -hy); }
        // 跟随蜂分站在摆尾直道两侧，朝向舞蜂；给折返弧和腹部留出空间。
        (SX.followers || []).forEach((B, i) => { if (B.mode !== 'follow') return; const side = i % 2 ? 1 : -1, row = i < 2 ? -1 : 1;
          const tx = c.x + side * 0.091 + (D.pos.x - c.x) * 0.16, ty = c.y + row * 0.029 + (D.pos.y - c.y) * 0.16; B.pos.x = damp(B.pos.x, tx, 5, dt); B.pos.y = damp(B.pos.y, ty, 5, dt); B.pos.z = COMB.z + COMB.bz; B.root.position.copy(B.pos); B.root.rotation.set(Math.PI / 2, 0, 0); const a = Math.atan2(D.pos.x - B.pos.x, -(D.pos.y - B.pos.y)); B.face2 = a; B.tilt.rotation.set(0, a, 0); });
      }
      // 植物
      for (const P of [...SX.fp, ...SX.row]) { if (P.gd != null) { P.gd -= dt; if (P.gd > 0) { P.fruitK = Math.min(P.fruitK, 0.001); P.bloom = Math.max(P.bloom, 0.999); } else P.gd = null; } if (P.wiltQ && P.wd != null) { P.wd -= dt; if (P.wd <= 0) { P.wiltTo = 0; P.fruitTo = 0; P.bloomTo = 0.25; P.wd = null; } } if (P.g.parent?.visible !== false) bzPlantTick(P, dt, t); }
      // 货架：一样样空掉 / 摆满；篮子
      for (const k in SX.goods) { const G = SX.goods[k]; if (G.d > 0) { G.d -= dt; continue; } G.k = damp(G.k, G.to, G.to > G.k ? 6 : 7, dt); const s = G.to > 0.5 ? back(clamp01(G.k)) : ease(clamp01(G.k)); G.rest.scale.setScalar(Math.max(0.001, s)); G.rest.visible = G.k > 0.01; }
      if (SX.bfD > 0) SX.bfD -= dt; else { SX.bfK = damp(SX.bfK, SX.bfTo, 5, dt); SX.bfill.visible = SX.bfK > 0.01; SX.bfill.scale.setScalar(Math.max(0.001, back(clamp01(SX.bfK)))); }
      // 巢脾：蜂房一排排造出来，蜜一排排灌进去
      { const cb = SX.combBack; cb.userData.k = damp(cb.userData.k, cb.userData.to, 2.5, dt); cb.scale.y = Math.max(0.001, cb.userData.k); cb.position.y = COMB.y1 - (COMB.y1 - COMB.y0) * cb.userData.k / 2; cb.visible = cb.userData.k > 0.01;
        for (const arr of [SX.cells, SX.honey]) for (const m of arr) { const u = m.userData; if (u.d > 0 && u.to > 0) { u.d -= dt; continue; } u.k = damp(u.k, u.to, 6, dt); m.visible = u.k > 0.01; m.scale.set(Math.max(0.001, u.k), Math.max(0.001, u.k), 1); } }
      SX.sunK = damp(SX.sunK, SX.sunTo, 1.5, dt); if (SX.sun.visible) { SX.sunD.material.opacity = SX.sunK; SX.sunH.material.opacity = 0.7 * SX.sunK; if (SX.sunK < 0.01 && SX.sunTo === 0) SX.sun.visible = false; }
      // 花田褪色
      SX.fade = damp(SX.fade, SX.fadeTo, 1.4, dt); if (SX.pc.farm.g.visible) bzMeadowFade(SX.mA, SX.fade);
      // 亮：常亮的目标 + 一阵阵的脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.55 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { const u = m.userData, base = m === POLM ? 0.25 : m === SX.honM ? 0.12 : 0; m.emissiveIntensity = base + u.gl * 0.55 + u.pl; }
      for (let i = SX.hops.length - 1; i >= 0; i--) { const h = SX.hops[i]; h.t += dt; if (h.t < 0) continue; const k = h.t / h.dur; if (k >= 1) { h.o.position.y = h.o.userData.hy0; SX.hops.splice(i, 1); continue; } h.o.position.y = h.o.userData.hy0 + Math.sin(k * Math.PI) * h.h; }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const G = SX.goods, vis = (B) => B.root.visible && B.kTo > 0, bees = [...SX.swarm, SX.hero].filter(vis).map((B) => B.body), row = SX.row, fp = SX.fp;
      const gd = (k) => [G[k].rest, G[k].lone];
      return {
        shopper: [SX.shopper.root], shop: [SX.pc.shop.g], fruits: gd('fruits'), vegetables: gd('vegetables'), honey: gd('honey'), milk: gd('milk'), eggs: gd('eggs'), chocolate: gd('chocolate'),
        goods: Object.keys(G).flatMap(gd), people: [SX.shopper.root, ...SX.sci.map((P) => P.root)], plants: [...fp.map((P) => P.g), SX.mA.pet, SX.mA.stem, SX.mA.cen], bees, hive: [SX.pc.hive.g],
        animals: [SX.cow.root, SX.hen.root, SX.flyer.root, ...bees, ...(SX.dancer.root.visible ? [SX.dancer.body] : [])], cow: [SX.cow.root], hen: [SX.hen.root], flyer: [SX.flyer.root],
        examples: [...bees, SX.cow.root, SX.hen.root], chain: [...bees, ...fp.map((P) => P.g), SX.mA.pet, SX.cow.root, SX.hen.root, G.fruits.lone, G.vegetables.lone, G.honey.lone, G.milk.lone, G.eggs.lone, SX.shopper.root],
        hero: [SX.hero.root], pollination: [SX.hero.root, row[FA].flower], pollen: [...SX.hero.polM.children].sort((a, b) => toTH(b, 0, 0, 0).z - toTH(a, 0, 0, 0).z), pollentrip: [SX.hero.body, SX.hero.polM], flowerA: [row[FA].flower], flowerB: [row[FB].flower], fruitB: [row[FB].fruit], flowersAB: [row[FA].flower, row[FB].flower],
        meadow: [SX.mB.pet, SX.mB.cen, row[FA].flower, row[FB].flower], plants10: CUR === 'p2' && S.wi < 37 ? [] : row.map((P) => P.g), plants8: row.filter((P) => !P.wind).map((P) => P.g), wheat: row.filter((P) => P.wind).map((P) => P.g), fruitsRow: row.map((P) => P.fruit || P.ear).filter(Boolean),
        scientists: SX.sci.map((P) => P.root), planet: [SX.pc.base.g], world: [SX.pc.base.g, SX.pc.garden.g.visible ? SX.pc.garden.g : SX.pc.farm.g],
        comb: [...SX.cells.filter((m, j) => !SX.honey[j].visible), SX.combBack], honeyC: SX.honey.filter(m => m.visible), homes: [...SX.cells, SX.combBack, SX.combFrame], carriers: [SX.swarm[10].root, SX.swarm[11].root],
        dancer: [SX.dancer.body], others: (SX.followers || SX.swarm.slice(0, 4)).map((B) => B.root), food: [SX.foodFlower, SX.patchMeadow.g], combBees: SX.swarm.slice(0, 10).filter(vis).map((B) => B.root),
        ecosystem: [SX.pc.farm.g, SX.cow.root, SX.hen.root, SX.flyer.root, ...bees, SX.pc.hive.g], few: SX.swarm.slice(0, 2).filter(vis).map((B) => B.root),
      };
    };
