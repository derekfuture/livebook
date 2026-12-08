    // ── The Inspiring Seed Scientist（九上 Unit 2 Section B 1b）：一个巧思——左边是种子库，一面一格格存着种子瓶的墙；右边是一条从平地升到高原的路。
    //   墙一共 44 列 × 30 排 = 1,320 只瓶：下面 6 排是种子库原有的；第 7 排是西藏那一排（先是空的）；再往上 23 排是他和团队后来收的（加西藏那排共 1,056 只，一瓶一种植物，比 1,000 种多）。
    //   路也是他一生的路：起点立着 1964 的石碑，爬坡处立着 2001 的石碑，路一直通进雪山。
    //   1 2017：报纸飘下来落在书上（照片是他），整面墙的灯暗下去、轻轻一颤；路上显出他一生的脚印，种子顺着路流回墙里，他收的那些排重新亮起；
    //     全墙亮（各种种子），粮食那几格更亮、墙边的稻麦玉米长出来；空地上一株花消失了，库里飞出一粒种子，它又长回来
    //   2 时间倒回：种子逆着飞回路上，他收的那些排一排排暗回去，脚印从高处往回收；1964 的石碑亮起，一个孩子出现在路的起点；读书、长大、走进大学的门、修收音机、转向植物；
    //     复旦的楼升起，他长成戴眼镜的教授，手心里一把种子
    //   3 他走到墙边：下面几排种着各种种子；西藏那一排是空的；他背上包自己去；2001 的石碑亮起，顶着风雪一步步爬上高原；跪倒、又站起来；采到的种子飞回墙里，西藏那一排一格格亮
    //   4 他招手，当地的学生来了；他蹲下示范，学生跟着学；站起来成了科学家；一起采，种子一股股飞回去，墙一排排往上亮满；学生打开记录本
    //   5 他回头看了一眼，慢慢淡去；墙和学生都还在；学生们沿着路往雪山里走；库里一粒种子飞到空地上，几轮昼夜里长成一棵大树，树下站着后来的人
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe8a23a;
    const SX = { pops: new Set(), movers: [], all: [], motes: [] };
    const sdV = (x, y, z) => new V3(x, y, z);
    const sdInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const sdOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const sdSm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const sdL = (a, b, k) => a + (b - a) * k;
    const sdRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const sdMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(sdV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), sdV(sx, sy, sz));
    const sdMerge = (parts) => {          // 几块静止的小零件合成一个网格画
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
      for (const q of gs) { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
    };
    const HP = 0.135;          // 大人的身高（TH 单位）

    // ═════ 地：左边一片平地（种子库），右边一面坡一直升到高原，后面是雪山 ═════
    const PLAT = 0.135, LOW = 0.012;
    const sdNz = (x, z) => 0.003 * Math.sin(x * 41 + z * 23) + 0.002 * Math.sin(x * 97 - z * 61 + 1.3);
    const sdHraw = (x, z) => { const s = sdSm(0.12, 0.2, x), u = sdSm(0.15, -0.11, z); return LOW + s * (PLAT - LOW) * u + sdNz(x, z) * (0.35 + 0.65 * s * u); };
    const sdH = (x, z) => (SX.ground ? SX.ground.heightAt(x, z) : sdHraw(x, z));
    const sdGround = () => {
      const g = pageBase({ rx: 0.57, rz: 0.36, h: sdHraw, wob: 0.07, seed: 5, rise: 0.13, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: 0xd9dbd6 });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color(), low = new THREE.Color(0x93a184), low2 = new THREE.Color(0x87977a), tan = new THREE.Color(0x9a8a6c), top = new THREE.Color(0xaea48c), snow = new THREE.Color(0xf4f6f8);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = sdSm(0.12, 0.2, x), u = sdSm(0.15, -0.11, z), k = s * u;
        c.copy(low).lerp(low2, 0.5 + 0.5 * Math.sin(x * 37 + z * 29) * Math.sin(z * 53));
        c.lerp(tan, sdSm(0.05, 0.5, k)); c.lerp(top, sdSm(0.75, 0.98, k));
        const patch = Math.sin(x * 61 + 1.7) * Math.sin(z * 47 - 0.6) + 0.4 * Math.sin(x * 140 + z * 90);
        if (k > 0.9 && patch > 0.35) c.lerp(snow, 0.85); if (y < 0.004) c.lerp(new THREE.Color(0xc9c3b4), 0.6);
        col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    };
    // 雪山：几座多面的山，平涂的一块块面；高处、朝上的面是雪
    const sdPeak = (r, h, seed) => {
      const g0 = new THREE.ConeGeometry(r, h, 11, 6, true); g0.translate(0, h / 2, 0); const g = g0.toNonIndexed(); g0.dispose();
      const p = g.attributes.position, key = (x, y, z) => Math.sin(x * 431.7 + y * 913.1 + z * 277.3 + seed * 17.1);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = y / h, n = key(Math.round(x * 2000) / 2000, Math.round(y * 2000) / 2000, Math.round(z * 2000) / 2000);
        const sc = 1 + 0.16 * n * (1 - t) * (t < 0.98 ? 1 : 0); p.setXYZ(i, x * sc, y + 0.012 * n * (t > 0.05 ? 1 : 0) * h * 3, z * sc); }
      g.computeVertexNormals();
      const nr = g.attributes.normal, col = [], rock = new THREE.Color(0x8e97a4), rock2 = new THREE.Color(0x7d8794), snow = new THREE.Color(0xf2f4f6), c = new THREE.Color();
      for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / h, ny = nr.getY(i); c.copy(i % 2 ? rock : rock2); if (y > 0.62 || (y > 0.32 && ny > 0.55)) c.copy(snow); for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, envM(0xffffff, 0.92, { vertexColors: true, flatShading: true })); m.castShadow = true; m.receiveShadow = true; m.raycast = THREE.Mesh.prototype.raycast; return m;
    };
    const sdMistTex = () => canvasTex(256, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h * 0.6, 4, w / 2, h * 0.6, w * 0.5); gr.addColorStop(0, 'rgba(246,248,250,0.95)'); gr.addColorStop(0.6, 'rgba(246,248,250,0.45)'); gr.addColorStop(1, 'rgba(246,248,250,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    const sdMist = (w, h, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SX.mistTex ??= sdMistTex(), transparent: true, opacity: op, depthWrite: false, toneMapped: false })); sdOff(m); m.userData.op = op; return m; };
    const sdPeaks = () => { const g = new THREE.Group(), list = [];
      for (const [x, z, r, h, s] of [[0.165, -0.3, 0.1, 0.2, 1], [0.365, -0.275, 0.09, 0.15, 2], [0.03, -0.31, 0.08, 0.12, 3], [0.475, -0.2, 0.07, 0.1, 4]]) { const m = sdPeak(r, h, s); m.position.set(x, sdH(x, z) - 0.02, z); g.add(m); list.push(m); }
      SX.peakList = list;
      const mi = sdMist(0.6, 0.08, 0.55); mi.position.set(0.26, PLAT + 0.03, -0.2); g.add(mi); const mi2 = sdMist(0.35, 0.06, 0.4); mi2.position.set(0.3, PLAT + 0.07, -0.29); g.add(mi2);
      return g; };
    // ── 路：从左前方的平地起，向右沿着书边走，三折爬上坡，过高原，再通进两座雪山之间
    const RD = [[-0.25, 0.125], [-0.14, 0.133], [-0.03, 0.135], [0.08, 0.135], [0.25, 0.132], [0.36, 0.122], [0.415, 0.097], [0.39, 0.066], [0.3, 0.052], [0.22, 0.038], [0.19, 0.015], [0.21, -0.012], [0.29, -0.03], [0.37, -0.052], [0.415, -0.077], [0.395, -0.107], [0.33, -0.125], [0.255, -0.14], [0.215, -0.165], [0.19, -0.19], [0.205, -0.215]];
    const RDK = { stone64: 0, uni: 1, fudan: 2, climb: 3, top: 16, plat: 17, end: 20 };
    const sdRoadCurve = () => new THREE.CatmullRomCurve3(RD.map(([x, z]) => sdV(x, 0, z)), false, 'centripetal', 0.5);
    const sdRoad = () => {
      const cv = sdRoadCurve(), N = 420, w = 0.021, pos = [], idx = [], pts = cv.getSpacedPoints(N); SX.roadPts = pts.map((q) => [q.x, q.z]);
      SX.roadAt = RD.map(([x, z]) => { let b = 0, bd = 1e9; pts.forEach((q, i) => { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b; });
      for (let i = 0; i <= N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, q = pts[i], fade = i > N - 40 ? (N - i) / 40 : 1, ww = w * (0.55 + 0.45 * fade);
        for (const s of [-1, 1]) { const x = q.x + nx * ww * 0.5 * s, z = q.z + nz * ww * 0.5 * s; pos.push(x, sdH(x, z) + 0.0045, z); } }
      for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const road = new THREE.Group(), mat = sdInk(M(0xd2bd92, 0.95));
      // 各小段共用材质，拾取范围沿弯路走。
      for (let a = 0; a < N; a += 12) {
        const b = Math.min(a + 12, N), geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos.slice(a * 6, (b + 1) * 6), 3));
        geo.setIndex(idx.slice(a * 6, b * 6).map(i => i - a * 2)); geo.computeVertexNormals();
        const strip = new THREE.Mesh(geo, mat); strip.receiveShadow = true;
        strip.userData.noFrame = strip.userData.noOutline = true; road.add(strip);
      }
      return road;          // 路是这篇的主角之一（the road of scientific exploration）：保住颜色、有描线
    };
    // 他一生的脚印：沿着路一左一右（按路的先后排好，可以一点点显出来、一点点收回去）
    const sdTrail = () => {
      const pts = SX.roadPts, parts = [], disc = new THREE.CircleGeometry(0.0032, 8); disc.rotateX(-Math.PI / 2);
      for (let i = 4, k = 0; i < SX.roadAt[RDK.end] - 30; i += 7, k++) { const a = pts[i], b = pts[i + 1], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, s = k % 2 ? 1 : -1, x = a[0] + nx * 0.0035 * s, z = a[1] + nz * 0.0035 * s;
        parts.push([disc, sdMx(x, sdH(x, z) + 0.0056, z, 0, Math.atan2(tx, tz), 0, 0.8, 1, 1.5)]); }
      const geo = sdMerge(parts); SX.trailN = parts.length; SX.trailVerts = 24;
      const m = new THREE.Mesh(geo, sdInk(M(0x5e5852, 0.9))); m.raycast = THREE.Mesh.prototype.raycast; m.userData.noOutline = true; geo.setDrawRange(0, 0); return m;
    };
    // 路边的高原小草（一丛丛开小花的垫状植物）：他和学生在这里采种子
    const PLANTS = [[0.3, -0.15], [0.36, -0.152], [0.25, -0.118], [0.43, -0.13], [0.231, -0.191], [0.37, 0.03], [0.25, 0.0], [0.3, 0.09], [0.24, 0.062], [0.4, -0.02]];
    const sdCushions = () => { const parts = [], fl = [], r = sdRand(31), cone = new THREE.ConeGeometry(0.0022, 1, 4), dot = new THREE.IcosahedronGeometry(1, 0);          // 一丛丛高原上的草（细叶子），上面几朵小花
      for (const [x, z] of PLANTS) { const y = sdH(x, z); for (let k = 0; k < 9; k++) { const a = r() * 6.3, d = r() * 0.006, h = 0.008 + r() * 0.008, tl = 0.15 + r() * 0.45; parts.push([cone, sdMx(x + Math.cos(a) * d, y + h / 2, z + Math.sin(a) * d, Math.sin(a) * tl, 0, -Math.cos(a) * tl, 1, h, 1)]); }
        for (let k = 0; k < 4; k++) { const a = r() * 6.3; fl.push([dot, sdMx(x + Math.cos(a) * 0.005, y + 0.013 + r() * 0.004, z + Math.sin(a) * 0.004, 0, 0, 0, 0.0016, 0.0016, 0.0016)]); } }
      const g = new THREE.Group(), a = new THREE.Mesh(sdMerge(parts), sdInk(M(0x6f8458, 0.9))), b = new THREE.Mesh(sdMerge(fl), sdInk(M(0xc9a7d6, 0.7))); b.userData.noOutline = true; for (const m of [a, b]) { m.castShadow = true; m.raycast = THREE.Mesh.prototype.raycast; g.add(m); } return g; };

    // ═════ 种子库：一面墙，44 列 × 30 排瓶子（一瓶一种植物的种子）═════
    const BK = { x0: -0.475, z: -0.13, y0: 0.02, cols: 44, rows: 30, px: 0.0088, py: 0.0094, base: 6, xz: 6 };
    BK.x1 = BK.x0 + BK.cols * BK.px; BK.y1 = BK.y0 + BK.rows * BK.py; BK.N = BK.cols * BK.rows;
    const jarRow = (i) => Math.floor(i / BK.cols), jarCol = (i) => i % BK.cols;
    const isFood = (i) => { const r = jarRow(i), c = jarCol(i); return (r === 1 || r === 2) && c >= 17 && c <= 26; };
    const sdBank = () => {
      const g = new THREE.Group(), W = BK.x1 - BK.x0, cx = (BK.x0 + BK.x1) / 2, H = BK.y1 - BK.y0, parts = [], box = new THREE.BoxGeometry(1, 1, 1);
      parts.push([box, sdMx(cx, BK.y0 + H / 2, BK.z - 0.014, 0, 0, 0, W + 0.022, H + 0.022, 0.01)]);          // 背板
      for (let r = 0; r <= BK.rows; r++) parts.push([box, sdMx(cx, BK.y0 + r * BK.py - 0.0007, BK.z - 0.002, 0, 0, 0, W + 0.004, 0.0014, 0.02)]);          // 一层层隔板
      for (const s of [-1, 1]) parts.push([box, sdMx(cx + s * (W / 2 + 0.008), BK.y0 + H / 2 - 0.006, BK.z - 0.003, 0, 0, 0, 0.012, H + 0.03, 0.026)]);          // 两边的立柱
      parts.push([box, sdMx(cx, BK.y1 + 0.012, BK.z - 0.003, 0, 0, 0, W + 0.04, 0.012, 0.03)]); parts.push([box, sdMx(cx, BK.y1 + 0.021, BK.z - 0.005, 0, 0, 0, W + 0.03, 0.006, 0.024)]);          // 顶上的檐
      parts.push([box, sdMx(cx, LOW + 0.003, BK.z + 0.002, 0, 0, 0, W + 0.05, 0.012, 0.04)]);          // 底座
      const fm = (SX.frameM = sdInk(M(0x5a4a3c, 0.85))); const frame = new THREE.Mesh(sdMerge(parts), fm); frame.castShadow = true; frame.receiveShadow = true; frame.raycast = THREE.Mesh.prototype.raycast; g.add(frame); SX.frame = frame;
      // 西藏那一排的隔板沿（空着时亮强调色）
      SX.rowM = M(0x5a4a3c, 0.6); SX.rowM.emissive = new THREE.Color(LESSON_ACCENT); SX.rowM.emissiveIntensity = 0; sdInk(SX.rowM);
      SX.rowStrip = mesh(new THREE.BoxGeometry(W + 0.004, 0.0022, 0.003), SX.rowM, g, cx, BK.y0 + BK.xz * BK.py - 0.0004, BK.z + 0.0085); SX.rowStrip.raycast = THREE.Mesh.prototype.raycast; SX.rowStrip.castShadow = false;
      // 瓶子：玻璃、种子、盖子各一个 InstancedMesh
      const N = BK.N, glassG = new THREE.CylinderGeometry(0.0031, 0.0031, 0.0068, 8, 1, true), fillG = new THREE.CylinderGeometry(0.0026, 0.0026, 0.0058, 8), lidG = new THREE.CylinderGeometry(0.0033, 0.0033, 0.0013, 8);
      glassG.translate(0, 0.0034, 0); fillG.translate(0, 0.0029, 0); lidG.translate(0, 0.0074, 0);
      const glass = new THREE.InstancedMesh(glassG, new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false }), N);
      const fill = new THREE.InstancedMesh(fillG, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N);
      const lid = new THREE.InstancedMesh(lidG, new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 0.6 }), N);
      const m4 = new THREE.Matrix4(); SX.jarPos = [];
      for (let i = 0; i < N; i++) { const x = BK.x0 + (jarCol(i) + 0.5) * BK.px, y = BK.y0 + jarRow(i) * BK.py, z = BK.z + 0.001; SX.jarPos.push(sdV(x, y, z)); m4.makeTranslation(x, y, z); glass.setMatrixAt(i, m4); lid.setMatrixAt(i, m4); fill.setMatrixAt(i, m4); fill.setColorAt(i, new THREE.Color(0, 0, 0)); }
      for (const im of [glass, fill, lid]) { im.frustumCulled = false; sdOff(im); g.add(im); }
      SX.fill = fill; SX.glass = glass;
      const pal = [0xffc864, 0xf6ad4c, 0xffd894, 0xe9963a, 0xffbe72, 0xf2a85a, 0xfbd06e, 0xd98a34];
      SX.hue = []; const r = sdRand(77); for (let i = 0; i < N; i++) SX.hue.push(new THREE.Color(isFood(i) ? 0xffd25a : pal[Math.floor(r() * pal.length)]).multiplyScalar(0.82 + 0.25 * r()));
      SX.jK = new Float32Array(N); SX.jT = new Float32Array(N); SX.jD = new Float32Array(N); SX.jDirty = true;
      SX.bankPool = glowPool(0.24, 0xffc070, 0); SX.bankPool.position.set(cx, LOW + 0.0015, BK.z + 0.09); SX.bankPool.scale.set(1.4, 0.7, 1); g.add(SX.bankPool);
      return g;
    };
    // 瓶子的状态：rowsOn(r0, r1, k, 依次的间隔) 一排排点亮或熄灭；一个个往目标走
    const jarsSet = (pred, k, delayOf) => { for (let i = 0; i < BK.N; i++) if (pred(i)) { SX.jT[i] = k; SX.jD[i] = delayOf ? delayOf(i) : 0; } SX.jDirty = true; };
    const jarsNow = (pred, k) => { for (let i = 0; i < BK.N; i++) if (pred(i)) { SX.jT[i] = SX.jK[i] = k; SX.jD[i] = 0; } SX.jDirty = true; };
    const inRows = (a, b) => (i) => { const r = jarRow(i); return r >= a && r <= b; };
    const jarsState = (stage) => {          // 某一刻墙上应有的样子（跳着读时直接到位）：base 原有的六排；xz 西藏那一排；team 后来的二十三排
      jarsNow(inRows(0, BK.base - 1), 1); jarsNow(inRows(BK.xz, BK.xz), stage >= 2 ? 1 : 0); jarsNow(inRows(BK.xz + 1, BK.rows - 1), stage >= 3 ? 1 : 0);
    };
    const C1 = new THREE.Color(), M1 = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), P1v = new V3(), S1v = new V3();
    const sdJars = (dt, dtR, vz) => {
      let moving = false; const K = SX.jK, T = SX.jT, D = SX.jD;
      for (let i = 0; i < BK.N; i++) { if (D[i] > 0) { D[i] -= dt; moving = true; continue; } if (K[i] !== T[i]) { const d = T[i] - K[i], st = dt * 2.6; K[i] = Math.abs(d) <= st ? T[i] : K[i] + Math.sign(d) * st; moving = true; } }
      const shake = SX.shakeT >= 0 ? Math.sin(clamp01(SX.shakeT / 1.1) * Math.PI) : 0; if (SX.shakeT >= 0) { SX.shakeT += dt; if (SX.shakeT > 1.1) SX.shakeT = -1; moving = true; }
      const bb = (SX.bankB = damp(SX.bankB, SX.bankBTo, 2.2, dt)); if (Math.abs(bb - (SX.bankBDrawn ?? -1)) > 0.002) moving = true;
      if (vz !== SX.vzDrawn) moving = true;
      if (!moving && !SX.jDirty) return; SX.jDirty = false; SX.bankBDrawn = bb; SX.vzDrawn = vz;
      const fill = SX.fill;
      for (let i = 0; i < BK.N; i++) { const k = K[i], p = SX.jarPos[i], r = jarRow(i);
        let mul = bb;
        if (vz === 'food') mul *= isFood(i) ? 1.35 : 0.35; else if (vz === 'xz') mul *= r === BK.xz ? 1.4 : 0.35; else if (vz === 'team') mul *= r >= BK.xz ? 1.25 : 0.35; else if (vz === 'base') mul *= r < BK.base ? 1.3 : 0.4; else if (vz === 'lit') mul *= 1.25;
        const j = shake ? 0.0007 * shake * Math.sin(i * 12.9898 + SX.padT * 60) : 0;
        P1v.set(p.x + j, p.y, p.z); S1v.set(1, Math.max(0.001, k), 1); M1.compose(P1v, Q1, S1v); fill.setMatrixAt(i, M1); S1v.setScalar(k < 0.98 ? 1 : 0.001); M1.compose(P1v, Q1, S1v); SX.glass.setMatrixAt(i, M1);
        C1.copy(SX.hue[i]).multiplyScalar((0.18 + 0.82 * k) * mul); fill.setColorAt(i, C1); }
      fill.instanceMatrix.needsUpdate = true; fill.instanceColor.needsUpdate = true; SX.glass.instanceMatrix.needsUpdate = true;
      let lit = 0; for (let i = 0; i < BK.N; i += 7) lit += K[i]; SX.bankPool.material.opacity = 0.32 * (lit / (BK.N / 7)) * bb;
    };
    // ── 种子的光点：从一处飞到另一处（采到的种子送回墙里、倒回时飞回路上）
    const sdMoteMake = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 10, 8), new THREE.MeshBasicMaterial({ color: LESSON_ACCENT, toneMapped: false })), h = glowHalo(0.013, LESSON_ACCENT, 0.75); g.add(m, h); sdOff(g); g.visible = false; TH.add(g); return { g, t: 2, dur: 1, cv: null, on: null }; };
    const moteFly = (a, b, dur, d = 0, on = null, lift = 0.08) => { let M0 = SX.motes.find((q) => q.t >= 1 && !q.g.visible); if (!M0) { M0 = sdMoteMake(); SX.motes.push(M0); } const mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + lift; M0.cv = new THREE.QuadraticBezierCurve3(a.clone(), mid, b.clone()); M0.t = -d / dur; M0.dur = dur; M0.on = on; M0.g.visible = false; return M0; };
    const sdMotes = (dt) => { for (const M0 of SX.motes) { if (M0.t >= 1) { M0.g.visible = false; continue; } M0.t += dt / M0.dur; if (M0.t < 0) { M0.g.visible = false; continue; } const k = clamp01(M0.t); M0.g.visible = k < 1; M0.cv.getPoint(ease(k), M0.g.position); if (k >= 1 && M0.on) { const f = M0.on; M0.on = null; f(); } } };
    const motesClear = () => { for (const M0 of SX.motes) { M0.t = 2; M0.on = null; M0.g.visible = false; } };
    const jarTop = (i) => SX.jarPos[i].clone().add(sdV(0, 0.004, 0.003));

    // ═════ 第 1 段的东西：报纸、粮食、空地上的一株花 ═════
    const sdPortraitTex = () => canvasTex(160, 192, (x, w, h) => {          // 报纸上的黑白照片：短发、眼镜、深色外套
      x.fillStyle = '#d9d9d6'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c4c0'; x.fillRect(0, 0, w, h * 0.55);
      x.fillStyle = '#3a3a3a'; x.beginPath(); x.ellipse(w / 2, h * 1.02, w * 0.48, h * 0.36, 0, 0, 7); x.fill();
      x.fillStyle = '#f0f0ee'; x.beginPath(); x.moveTo(w * 0.42, h * 0.68); x.lineTo(w / 2, h * 0.8); x.lineTo(w * 0.58, h * 0.68); x.fill();
      x.fillStyle = '#a9a9a6'; x.beginPath(); x.ellipse(w / 2, h * 0.44, w * 0.22, h * 0.21, 0, 0, 7); x.fill();
      x.fillStyle = '#262626'; x.beginPath(); x.ellipse(w / 2, h * 0.3, w * 0.24, h * 0.11, 0, Math.PI, 0); x.fill(); x.fillRect(w * 0.27, h * 0.27, w * 0.05, h * 0.1); x.fillRect(w * 0.68, h * 0.27, w * 0.05, h * 0.1);
      x.strokeStyle = '#1c1c1c'; x.lineWidth = 3.5; for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * w * 0.09, h * 0.43, w * 0.065, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(w * 0.475, h * 0.43); x.lineTo(w * 0.525, h * 0.43); x.stroke();
      x.strokeStyle = '#5a5a58'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h * 0.5, w * 0.06, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
    });
    const sdPaperTex = () => canvasTex(512, 368, (x, w, h) => {          // 报纸：报头一条粗线、几栏灰色的字、照片的位置留出来（照片另放一块，能单独亮）
      x.fillStyle = '#efece4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2b2b'; x.fillRect(24, 18, w - 48, 30); x.fillStyle = '#efece4'; x.fillRect(30, 26, 140, 14);
      x.fillStyle = '#3a3a3a'; x.fillRect(24, 56, w - 48, 3); x.fillStyle = '#2f2f2f'; for (let k = 0; k < 2; k++) x.fillRect(200, 72 + k * 22, w - 230, 14);
      x.fillStyle = 'rgba(70,70,70,0.55)'; for (let col = 0; col < 3; col++) for (let l = 0; l < 13; l++) { const x0 = col === 0 ? 24 : 200 + (col - 1) * 150, y0 = col === 0 ? 210 + l * 11 : 130 + l * 15; if (y0 > h - 20) continue; x.fillRect(x0, y0, (col === 0 ? 150 : 135) * (l % 5 === 4 ? 0.6 : 1), 5); }
    });
    const sdPaper = () => { const g = new THREE.Group(), pm = sdInk(M(0xffffff, 0.9, { map: sdPaperTex() })), em = sdInk(M(0xe6e2d8, 0.9));
      const surface = mesh(new THREE.PlaneGeometry(0.104, 0.075), pm, g, 0, 0.00085, 0); surface.rotation.x = -Math.PI / 2; surface.userData.noOutline = true; const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.0016, 0.075), em); sheet.castShadow = true; sheet.receiveShadow = true; sheet.raycast = THREE.Mesh.prototype.raycast; g.add(sheet);
      const ph = (SX.photo = mesh(new THREE.PlaneGeometry(0.029, 0.035), sdInk(M(0xffffff, 0.85, { map: sdPortraitTex() })), g, -0.03, 0.0014, 0.007)); ph.rotation.x = -Math.PI / 2; ph.castShadow = false; ph.raycast = THREE.Mesh.prototype.raycast;
      g.visible = false; TH.add(g); SX.paperM = [pm, em, ph.material]; return g; };
    const SDP = { x: -0.2, z: 0.055, ry: 0.22 };
    const sdCrops = () => { const g = new THREE.Group(), stalk = sdInk(M(0xb9a25c, 0.85)), ear = sdInk(M(0xe2bd5a, 0.7)), leaf = sdInk(M(0x93a06a, 0.85)), cob = sdInk(M(0xf0c44a, 0.6));
      for (let k = 0; k < 5; k++) { const x = -0.012 + k * 0.006, h = 0.05 + (k % 2) * 0.006; mesh(new THREE.CylinderGeometry(0.0008, 0.001, h, 4), stalk, g, x, h / 2, 0.012); const e = mesh(new THREE.CylinderGeometry(0.0024, 0.0016, 0.014, 6), ear, g, x, h + 0.006, 0.012); e.rotation.z = 0.1; }          // 小麦
      for (let k = 0; k < 4; k++) { const x = 0.022 + k * 0.006, h = 0.042; const s = mesh(new THREE.CylinderGeometry(0.0008, 0.001, h, 4), stalk, g, x, h / 2, -0.004); s.rotation.z = -0.15; const e = mesh(new THREE.ConeGeometry(0.0028, 0.016, 6), ear, g, x + 0.007, h - 0.004, -0.004); e.rotation.z = -2.4; }          // 稻穗低着头
      const cs = mesh(new THREE.CylinderGeometry(0.0018, 0.0024, 0.08, 6), leaf, g, -0.03, 0.04, -0.008); void cs; for (let k = 0; k < 4; k++) { const l = mesh(new THREE.ConeGeometry(0.004, 0.04, 3), leaf, g, -0.03 + (k % 2 ? 0.009 : -0.009), 0.03 + k * 0.012, -0.008); l.rotation.z = (k % 2 ? -1 : 1) * 0.9; l.scale.z = 0.25; }
      const c = mesh(new THREE.CylinderGeometry(0.0042, 0.0034, 0.02, 8), cob, g, -0.024, 0.05, -0.004); c.rotation.z = -0.35;          // 玉米
      mesh(new THREE.BoxGeometry(0.075, 0.006, 0.03), envM(0x8e7c66, 0.9), g, 0, 0.003, 0.002);
      g.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return g; };
    const sdWild = () => { const g = new THREE.Group(), st = sdInk(M(0x7f9466, 0.85)), pet = sdInk(M(0xd9a6c8, 0.7)), mid = sdInk(M(0xf1d27a, 0.6));          // 一株开花的植物（重要的植物）
      mesh(new THREE.CylinderGeometry(0.0012, 0.0018, 0.05, 5), st, g, 0, 0.025, 0); for (let k = 0; k < 5; k++) { const a = k * 1.3, l = mesh(new THREE.SphereGeometry(0.006, 8, 6), st, g, Math.cos(a) * 0.007, 0.01 + k * 0.007, Math.sin(a) * 0.007); l.scale.set(1.5, 0.35, 0.8); l.rotation.y = -a; }
      for (const [x, y, z] of [[0, 0.054, 0], [0.012, 0.044, 0.004], [-0.011, 0.04, -0.003]]) { for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2, p = mesh(new THREE.SphereGeometry(0.0034, 8, 6), pet, g, x + Math.cos(a) * 0.004, y, z + Math.sin(a) * 0.004); p.scale.set(1, 0.4, 1); } mesh(new THREE.SphereGeometry(0.002, 6, 5), mid, g, x, y + 0.001, z); if (x) mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.02, 4), st, g, x * 0.5, y - 0.009, z * 0.5).rotation.z = -Math.sign(x) * 0.7; }
      g.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return g; };
    const WILD = { x: -0.03, z: 0.025 };

    // ═════ 第 2 段的东西：石碑、大学的门和收音机、复旦的楼 ═════
    const sdStone = (txt) => { const g = new THREE.Group(), t = canvasTex(256, 192, (x, w, h) => { x.fillStyle = '#b9b4aa'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4640'; x.font = 'bold 104px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 6); x.strokeStyle = 'rgba(80,74,66,0.5)'; x.lineWidth = 5; x.strokeRect(10, 10, w - 20, h - 20); });
      const sm = sdInk(M(0xb3ada2, 0.9)), fm = sdInk(M(0xffffff, 0.9, { map: t })); const s = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.012), sm); s.position.y = 0.014; s.castShadow = true; s.raycast = THREE.Mesh.prototype.raycast; g.add(s);
      const cap = mesh(new THREE.BoxGeometry(0.038, 0.003, 0.014), sm, g, 0, 0.0295, 0); cap.raycast = THREE.Mesh.prototype.raycast;
      const face = mesh(new THREE.PlaneGeometry(0.035, 0.024), fm, g, 0, 0.014, 0.0062); face.castShadow = false; face.userData.noOutline = true; g.userData.face = fm; return g; };
    const UNI = { x: -0.1, z: 0.064 }, FUD = { x: 0.07, z: 0.058 };
    const DESK = { x: UNI.x + 0.12, z: UNI.z + 0.046 };
    const sdUni = () => { const g = new THREE.Group(), wall = sdInk(M(0xd8d2c6, 0.85)), dark = sdInk(M(0x7a6a5a, 0.8)), roof = sdInk(M(0x6e6a68, 0.8));          // 一座大学的门：两根柱子、门楣，后面一排房子
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.01, 0.075, 0.01), wall, g, s * 0.045, 0.0375, 0.0);
      mesh(new THREE.BoxGeometry(0.108, 0.013, 0.014), wall, g, 0, 0.081, 0); mesh(new THREE.BoxGeometry(0.06, 0.008, 0.004), dark, g, 0, 0.081, 0.0075);
      mesh(new THREE.BoxGeometry(0.16, 0.055, 0.035), wall, g, 0, 0.0275, -0.045); { const sh = new THREE.Shape(); sh.moveTo(-0.024, 0); sh.lineTo(0.024, 0); sh.lineTo(0, 0.018); sh.lineTo(-0.024, 0); const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.168, bevelEnabled: false }); eg.translate(0, 0, -0.084); eg.rotateY(Math.PI / 2); mesh(eg, roof, g, 0, 0.055, -0.045); }
      for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(0.014, 0.022, 0.002), sdInk(M(0x9fb0bc, 0.4)), g, -0.06 + k * 0.03, 0.032, -0.027);
      g.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return g; };
    const sdRadioDesk = () => { const g = new THREE.Group(), wood = sdInk(M(0x8a6a4c, 0.8)), body = sdInk(M(0x6d5a48, 0.7)), face = sdInk(M(0xe8dcc0, 0.6)), knob = sdInk(M(0x2a2420, 0.5));          // 桌子和一台老式收音机（旋钮、刻度盘、天线）
      mesh(new THREE.BoxGeometry(0.062, 0.004, 0.026), wood, g, 0, 0.04, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.BoxGeometry(0.003, 0.04, 0.003), wood, g, sx * 0.027, 0.02, sz * 0.01);
      const rg = (SX.radio = joint(g, -0.008, 0.042, 0)); mesh(new THREE.BoxGeometry(0.03, 0.019, 0.014), body, rg, 0, 0.0095, 0); mesh(new THREE.BoxGeometry(0.016, 0.009, 0.001), face, rg, -0.004, 0.011, 0.0072);
      for (const x of [0.008, 0.0115]) { const k = mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.002, 10), knob, rg, x, 0.009, 0.0075); k.rotation.x = Math.PI / 2; }
      const an = mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.03, 4), knob, rg, 0.01, 0.033, -0.003); an.rotation.z = -0.35;
      SX.radioParts = [...rg.children];
      SX.waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 4, 24, Math.PI * 0.5), new THREE.MeshBasicMaterial({ color: 0x3d3a36, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); w.rotation.z = Math.PI / 4; w.position.set(0.016, 0.046, 0.0); sdOff(w); rg.add(w); return w; });
      const pot = (SX.pot = joint(g, 0.024, 0.042, 0.002)); mesh(new THREE.CylinderGeometry(0.0055, 0.004, 0.009, 10), sdInk(M(0xa66a4a, 0.8)), pot, 0, 0.0045, 0); const pl = sdInk(M(0x7f9a62, 0.8));          // 桌角一盆植物
      for (let k = 0; k < 6; k++) { const a = k * 1.05, l = mesh(new THREE.SphereGeometry(0.006, 8, 6), pl, pot, Math.cos(a) * 0.004, 0.013 + (k % 3) * 0.004, Math.sin(a) * 0.004); l.scale.set(0.5, 1.3, 0.9); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
      rg.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) m.raycast = THREE.Mesh.prototype.raycast; }); pot.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; });
      return g; };
    const sdFudan = () => { const g = new THREE.Group(), wall = sdInk(M(0xe2dccf, 0.85)), col = sdInk(M(0xf0ebe0, 0.8)), roof = sdInk(M(0x5f6670, 0.75)), win = sdInk(M(0x9fb0bc, 0.4));          // 复旦：一座带柱廊、三角楣的大楼
      mesh(new THREE.BoxGeometry(0.15, 0.085, 0.05), wall, g, 0, 0.0425, -0.012); mesh(new THREE.BoxGeometry(0.16, 0.008, 0.06), col, g, 0, 0.004, -0.008);
      for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.07, 8), col, g, -0.055 + k * 0.022, 0.043, 0.018);
      mesh(new THREE.BoxGeometry(0.14, 0.008, 0.016), col, g, 0, 0.082, 0.018); { const sh = new THREE.Shape(); sh.moveTo(-0.072, 0); sh.lineTo(0.072, 0); sh.lineTo(0, 0.026); sh.lineTo(-0.072, 0); const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false }); mesh(eg, col, g, 0, 0.086, 0.01); }
      const r = mesh(new THREE.BoxGeometry(0.155, 0.006, 0.055), roof, g, 0, 0.088, -0.014); void r;
      for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) mesh(new THREE.BoxGeometry(0.012, 0.016, 0.002), win, g, -0.055 + k * 0.022, 0.03 + j * 0.028, 0.0135);
      g.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return g; };

    // ═════ 人 ═════
    const sdPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.top ?? 0x3c4a5e, 0.85), arm = o.sleeve != null ? mk(o.sleeve, 0.85) : top, legs = mk(o.legs ?? 0x8a7a62, 0.85), shoe = mk(o.shoe ?? 0x3a3028, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: arm, fore: o.fore != null ? mk(o.fore, 0.62) : arm, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, o.child ? 1.04 : 1);
      if (o.short !== false) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.braid) for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(0.014 * H * (1 - i * 0.08), 10, 8), hair, P.head, 0, -0.01 * H - i * 0.026 * H, -0.058 * H - Math.sin(i * 0.5) * 0.008 * H); b.scale.set(1, 1.3, 0.9); }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.glasses) { const gm = mk(0x141414, 0.4); P.glasses = joint(P.head); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.0128 * H, 0.0024 * H, 6, 18), gm, P.glasses, s * 0.0205 * H, 0.008 * H, 0.0585 * H); r.rotation.y = s * 0.12; } mesh(new THREE.BoxGeometry(0.012 * H, 0.0022 * H, 0.002 * H), gm, P.glasses, 0, 0.01 * H, 0.0605 * H); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.002 * H, 0.002 * H, 0.05 * H), gm, P.glasses, s * 0.034 * H, 0.009 * H, 0.034 * H); }          // 细黑框眼镜
      if (o.jacket) { const zp = mk(o.zip ?? 0x2a2e34, 0.7); mesh(new THREE.BoxGeometry(0.008 * H, 0.2 * H, 0.004 * H), zp, P.spine, 0, 0.18 * H, 0.052 * H).rotation.x = -0.05; const col = mesh(new THREE.TorusGeometry(0.028 * H, 0.011 * H, 6, 14), top, P.spine, 0, 0.315 * H, 0); col.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.084 * H, 12, 8), top, P.spine, 0, 0.2 * H, 0.004 * H).scale.set(1.04, 1.25, 0.8); }          // 户外夹克：立领、拉链，鼓一点
      if (o.shirt) { const sh = mk(o.shirt, 0.85); const c = mesh(new THREE.TorusGeometry(0.024 * H, 0.008 * H, 6, 14), sh, P.spine, 0, 0.318 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.pack != null) { const pm = mk(o.pack, 0.85); P.pack = joint(P.spine, 0, 0.2 * H, -0.075 * H); mesh(new THREE.BoxGeometry(0.11 * H, 0.16 * H, 0.06 * H), pm, P.pack); mesh(new THREE.BoxGeometry(0.1 * H, 0.05 * H, 0.03 * H), pm, P.pack, 0, -0.04 * H, -0.04 * H); const st = mk(0x4a4434, 0.8); for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.014 * H, 0.15 * H, 0.012 * H), st, P.spine, s * 0.045 * H, 0.22 * H, 0.03 * H); b.rotation.x = -0.25; } P.packStraps = true; }          // 背包和两条肩带
      if (o.note) { const nm = mk(0xf3efe4, 0.85), cv = mk(o.note, 0.8); P.note = joint(P.hand[1], 0, -0.03 * H, 0.012 * H); mesh(new THREE.BoxGeometry(0.05 * H, 0.004 * H, 0.065 * H), cv, P.note, 0, 0, 0); P.notePg = mesh(new THREE.BoxGeometry(0.046 * H, 0.004 * H, 0.06 * H), nm, P.note, 0, 0.003 * H, 0); P.note.rotation.x = 0.5; }          // 手里的野外记录本
      for (const m of mats) m.userData.inkFg = true;
      P.size = new THREE.Group(); while (P.root.children.length) P.size.add(P.root.children[0]); P.root.add(P.size); P.sc = 1;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = LOW; P.op = 1;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const sdBook = () => { const g = new THREE.Group(), cv = sdInk(M(0x6a4a3a, 0.8)), pg = sdInk(M(0xf2eee2, 0.85)); for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.011, 0.0012, 0.015), cv, g, s * 0.0058, 0, 0); c.rotation.z = -s * 0.25; const p = mesh(new THREE.BoxGeometry(0.0102, 0.0018, 0.0138), pg, g, s * 0.0056, 0.0012, 0); p.rotation.z = -s * 0.25; } g.traverse((m) => { if (m.isMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return g; };
    // ── 走：沿一串点走，高度贴着地；o: face=[x,z]、then、slope（上坡的姿势）
    const sdPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; out.push(sdV(x, sdH(x, z), z)); } } const L = pts[pts.length - 1]; out.push(sdV(L[0], sdH(L[0], L[1]), L[1])); return out; };
    const sdGo = (F, pts, dur, d = 0, o = {}) => { const P = sdPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const roadPts = (a, b) => { const i0 = SX.roadAt[a], i1 = SX.roadAt[b], out = [], st = i1 >= i0 ? 3 : -3; for (let i = i0; st > 0 ? i < i1 : i > i1; i += st) out.push(SX.roadPts[i]); out.push(SX.roadPts[i1]); return out; };
    const sdStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = sdH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const sdTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const sdIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const sdOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const sdPut = (F, x, z, face, d = 0) => { sdStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) sdIn(F, d); };
    const sdOpacity = (F, k) => { F.op = k; for (const m of F.mats) { const tr = k < 0.999; if (m.transparent !== tr && m !== F.faceM) { m.transparent = tr; m.needsUpdate = true; } if (m !== F.faceM) { m.opacity = k; m.depthWrite = !tr; } } if (F.faceM) F.faceM.opacity = k; };
    const CAMV = [0, 1.4];          // 朝着镜头

    // ═════ 树（第 5 段）：一粒种子长成一棵大树，树下站着后来的人 ═════
    const sdTree = () => { const g = new THREE.Group(), bark = sdInk(M(0x7a6a58, 0.9)), leaf = sdInk(M(0x8fa07e, 0.92)), r = sdRand(19), parts = [];
      const tr = mesh(lathe([[0.016, 0], [0.012, 0.03], [0.0095, 0.09], [0.007, 0.14]], 10), bark, g); void tr;
      for (const [a, y, l, t] of [[0.4, 0.1, 0.07, 0.8], [2.4, 0.115, 0.06, 0.75], [4.2, 0.105, 0.065, 0.85], [5.5, 0.13, 0.05, 0.7]]) { const b = mesh(new THREE.CylinderGeometry(0.0035, 0.006, l, 6), bark, g, Math.cos(a) * Math.sin(t) * l * 0.5, y + Math.cos(t) * l * 0.5, Math.sin(a) * Math.sin(t) * l * 0.5); b.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); }
      const ico = new THREE.IcosahedronGeometry(1, 0);
      for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2 * 2.3 + r(), d = k < 6 ? 0.02 + r() * 0.02 : 0.05 + r() * 0.05, s = 0.028 + r() * 0.02; parts.push([ico, sdMx(Math.cos(a) * d * 1.1, 0.165 + (k < 6 ? 0.06 : 0.02) + r() * 0.035 - d * 0.25, Math.sin(a) * d * 0.75, r(), r(), r(), s * 1.25, s * 0.85, s)]); }
      const cr = new THREE.Mesh(sdMerge(parts), leaf); cr.castShadow = true; g.add(cr); SX.crown = cr;
      const dk = []; for (let k = 0; k < 10; k++) { const a = r() * 6.3, d = 0.03 + r() * 0.05, s = 0.022 + r() * 0.012; dk.push([ico, sdMx(Math.cos(a) * d, 0.15 + r() * 0.02, Math.sin(a) * d * 0.7, r(), r(), r(), s * 1.3, s * 0.7, s)]); } mesh(sdMerge(dk), sdInk(M(0x6f8460, 0.92)), g);          // 树冠底下一层深一点的叶子
      g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.raycast = THREE.Mesh.prototype.raycast; } }); g.visible = false; g.scale.setScalar(0.001); TH.add(g); return g; };
    const TREE = { x: 0.02, z: 0.03 };

    // ═════ 雪、风 ═════
    const SNOWN = 240;
    const sdSnow = () => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0016, 0), sdInk(M(0xffffff, 1)), SNOWN); im.frustumCulled = false; sdOff(im); im.visible = false; TH.add(im);
      const r = sdRand(5); SX.snowP = Array.from({ length: SNOWN }, () => sdV(0.1 + r() * 0.36, 0.03 + r() * 0.3, -0.24 + r() * 0.36)); return im; };
    // ── 声音：风雪（一阵带呼啸的噪声）、种子落进瓶子（几声很轻的玻璃声）
    const sdSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'wind') { const len = 3.2, n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(380, t0); f.frequency.linearRampToValueAtTime(900, t0 + 1.4); f.frequency.linearRampToValueAtTime(500, t0 + len);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.06, t0 + 0.8); g.gain.setValueAtTime(0.06, t0 + len - 1); g.gain.linearRampToValueAtTime(0.0001, t0 + len); s.connect(f).connect(g).connect(SND.out); s.start(t0); s.stop(t0 + len); }
      else if (kind === 'chime') { for (let i = 0; i < 5; i++) { const o = c.createOscillator(), g = c.createGain(), t = t0 + i * 0.16, f0 = [1568, 1760, 2093, 1976, 2349][i]; o.type = 'sine'; o.frequency.value = f0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.012, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g).connect(SND.out); o.start(t); o.stop(t + 0.65); } }
    };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', -0.02, 0.16, 0.0, 0.98, 0.3, 0.62, TH); frameBox('stageC', -0.02, 0.16, 0.05, 1.06, 0.31, 0.77, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      SX.ground = sdGround(); pc.ground = piece(SX.ground, 0, 0, false);
      SX.road = sdRoad(); SX.ground.add(SX.road); SX.trail = sdTrail(); SX.ground.add(SX.trail); SX.cush = sdCushions(); SX.ground.add(SX.cush);
      SX.peaks = sdPeaks(); pc.peaks = piece(SX.peaks, 0, 0, false);
      SX.bank = sdBank(); pc.bank = piece(SX.bank, 0, 0, false);
      SX.crops = sdCrops(); pc.crops = piece(SX.crops, -0.058, -0.095, false);
      SX.wild = sdWild(); SX.wild.position.set(WILD.x, sdH(WILD.x, WILD.z), WILD.z); SX.wild.visible = false; SX.wild.scale.setScalar(0.001); TH.add(SX.wild);
      SX.paper = sdPaper();
      SX.stone64 = sdStone('1964'); pc.s64 = piece(SX.stone64, -0.262, 0.1, false); SX.stone64.rotation.y = 0.15;
      SX.stone01 = sdStone('2001'); pc.s01 = piece(SX.stone01, 0.16, 0.158, false); SX.stone01.rotation.y = -0.1;
      SX.uni = sdUni(); pc.uni = piece(SX.uni, UNI.x, UNI.z, false);
      SX.desk = sdRadioDesk(); pc.desk = piece(SX.desk, DESK.x, DESK.z, false);
      SX.fudan = sdFudan(); pc.fudan = piece(SX.fudan, FUD.x, FUD.z, false);
      for (const key of ['crops', 's64', 's01', 'uni', 'desk', 'fudan']) { const pos = pc[key].g.position; pos.y = sdH(pos.x, pos.z); }
      SX.tree = sdTree();
      SX.snow = sdSnow();
      // 人：孩子（长成少年）、教授钟扬、四个当地学生、树下后来的三个人
      SX.boy = sdPerson(HP, { top: 0xeeeae0, legs: 0x3e4656, shoe: 0x3a3028, hair: 0x1a1614, child: true, skin: 0xe6c4a0 });
      SX.book = sdBook(); SX.boy.hand[1].add(SX.book); SX.book.position.set(-0.008, -0.02, 0.012); SX.book.rotation.set(-0.9, 0, 0.4); SX.book.visible = false;
      SX.zy = sdPerson(HP, { top: 0x37465c, legs: 0x8b7b60, shoe: 0x3a3028, hair: 0x1c1816, glasses: true, jacket: true, zip: 0x23272e, pack: 0x7d7454, skin: 0xe0b994 });
      SX.zy.pack.visible = false;
      { const pm = sdInk(M(0xffffff, 0.6)); pm.color.set(LESSON_ACCENT); pm.userData.base = pm.color.clone(); pm.emissive = new THREE.Color(LESSON_ACCENT); pm.emissiveIntensity = 0.35; SX.palm = joint(SX.zy.hand[0], 0, -0.03 * HP, 0.008); const dot = new THREE.IcosahedronGeometry(0.0016, 0); for (let k = 0; k < 7; k++) { const a = k * 0.9; const s = mesh(dot, pm, SX.palm, Math.cos(a) * 0.0028 * (k % 3 ? 1 : 0.4), 0.001 * (k % 2), Math.sin(a) * 0.0028 * (k % 3 ? 1 : 0.4)); s.scale.set(1.3, 0.8, 1); s.raycast = THREE.Mesh.prototype.raycast; } SX.palm.visible = false; SX.palm.scale.setScalar(0.001); }          // 手心里的一小把种子
      const ST = [{ top: 0x8a3b3b, legs: 0x3a3e48, pack: 0x5a5e44, hair: 0x15110f, skin: 0xc99a74, note: 0x4f6a7a }, { top: 0x3f6a6a, legs: 0x4a4038, pack: 0x7a5a3a, hair: 0x15110f, skin: 0xbf8f6a, braid: true, woman: true, short: false, note: 0x8a5a3a },
        { top: 0xb48a3a, legs: 0x2e3440, pack: 0x4e5a6a, hair: 0x1a1412, skin: 0xc4946e, note: 0x5a6a4a }, { top: 0x5a4a6e, legs: 0x3e3a36, pack: 0x6a6a5a, hair: 0x15110f, skin: 0xcf9f78, pony: true, woman: true, short: false, note: 0x7a4a4a }];
      SX.team = ST.map((o) => sdPerson(HP * (o.woman ? 0.96 : 1), { ...o, jacket: true, zip: 0x2a2a2a }));
      for (const F of SX.team) { F.pack.visible = false; F.note.visible = false; }
      SX.later = [sdPerson(HP, { top: 0xd9cfbf, legs: 0x5a6070, hair: 0x2a2018, shirt: 0xf3efe6 }), sdPerson(HP * 0.62, { top: 0xc98a6a, legs: 0x4a5a6a, hair: 0x2a2018, child: true }), sdPerson(HP * 0.58, { top: 0x8fa6b8, legs: 0x6a5a4a, hair: 0x241c16, child: true, woman: true, pony: true, short: false })];
      // 颜色槽：bal = 钟扬（孩子、教授、报纸上的照片）；folk = 学生；chopin = 种子库
      BA.push(...SX.zy.mats, ...SX.boy.mats, SX.photo.material); FO.push(...SX.team.flatMap((F) => F.mats)); CH.push(SX.frameM);
      jarsState(3); SX.bankB = SX.bankBTo = 1;
      for (const o of [SX.ground, SX.peaks, SX.bank, SX.crops, SX.wild, SX.paper, SX.stone64, SX.stone01, SX.uni, SX.desk, SX.fudan, SX.tree, SX.snow, ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const sdReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { lastRead: null, padT: 0, vz: null, shakeT: -1, bankBTo: 1, vzBeat: null, rowTo: 0, rowK: SX.rowK ?? 0, paperK: 0, paperTo: 0, paperLift: 0, trailK: SX.trailK ?? 0, trailTo: SX.trailTo ?? 0, wildK: SX.wildK ?? 0, wildTo: 0, wildFast: false,
        wavesOn: false, showScientistsAt: null, palmTo: 0, snowTo: 0, snowK: SX.snowK ?? 0, treeK: SX.treeK ?? 0, treeTo: 0, lapseT: -1, fadeT: -1, rewT: -1, growT: -1, glowTeam: 0, glowTeamTo: 0 });
      motesClear();
    };
    const sxReset = () => {          // 从头读：人都收起来，墙回到 2017 年的样子
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); sdOpacity(F, 1); F.size.scale.setScalar(1); F.sc = 1; F.scTo = null; F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.armUp = null; F.armK = 0; F.noteOpen = 0; }
      SX.pops.clear(); SX.movers.length = 0; sdReset(); SX.on = CUR; SX.trailK = SX.trailTo = 0; SX.rowK = 0; SX.wildK = 0; SX.treeK = 0; SX.snowK = 0;
      SX.paper.visible = false; SX.wild.visible = false; SX.tree.visible = false; SX.book.visible = false; SX.zy.pack.visible = false; SX.palm.visible = false; jarsState(3); SX.bankB = SX.bankBTo = 1;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: ['ground', 'peaks', 'bank', 'crops'], p2: ['ground', 'peaks', 'bank', 's64', 'uni', 'desk', 'fudan'], p3: ['ground', 'peaks', 'bank', 's64', 's01'], p4: ['ground', 'peaks', 'bank', 's64', 's01'], p5: ['ground', 'peaks', 'bank', 's64', 's01'] };
    const sceneTo = (key) => {          // 换段：地、雪山、种子库一直在；用不着的布景依次沉回去；人按段退场（顺着往下读时钟扬留着接着演）
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const stay = new Set(fwd ? (key === 'p3' ? [SX.zy] : key === 'p4' ? [SX.zy] : key === 'p5' ? [SX.zy, ...SX.team] : []) : []);
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) sdOut(F, Math.min(0.5, 0.08 * n++)); else sdOut(F); } }
      SX.vz = null; motesClear();
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const sdFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = sdFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的暖光跟着这一刻的主角
    const sdTop = (F, dy = 0.02) => toTH(F.root, 0, F.H * (F.sc || 1) + dy, 0);
    const sdMid = (F) => toTH(F.root, 0, F.H * 0.55 * (F.sc || 1), 0);
    const sdCenter = (Fs, dy = 0) => { const v = sdV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(sdTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : sdV(0.3, 0.3, -0.1); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const sdStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; const pc = SX.pc; rise(pc.ground, 0); rise(pc.peaks, 0.2); rise(pc.bank, 0.15); };
    const BANKC = () => sdV((BK.x0 + BK.x1) / 2, BK.y1 + 0.03, BK.z);
    const PLAT_TOP = () => sdV(0.3, PLAT + 0.02, -0.11);
    // 采到的种子：从手里飞回墙里的某一格
    const handPos = (F) => { F.root.updateMatrixWorld(true); return toTH(F.hand[0], 0, 0, 0); };
    const sendSeeds = (from, idxs, d0 = 0, gap = 0.05, dur = 1.0) => { idxs.forEach((i, n) => { moteFly(from(), jarTop(i), dur, d0 + n * gap, () => { SX.jT[i] = 1; SX.jD[i] = 0; SX.jDirty = true; }, 0.12); }); };
    const rowIdx = (r, rev = false) => { const a = []; for (let c = 0; c < BK.cols; c++) a.push(r * BK.cols + (rev ? BK.cols - 1 - c : c)); return a; };
    // 站位
    const ZY3 = { bank: [-0.07, -0.062], top: [0.34, -0.125], plant: [0.31, -0.142] };
    const teamPlants = [2, 4, 1, 3];
    const seedHead = (i) => { const [x, z] = PLANTS[i]; return sdV(x, sdH(x, z) + 0.014, z); };
    const gather = (F, i) => {
      const q = seedHead(i);
      sdTurn(F, q.x, q.z);
      F.pointT = q; F.pointI = 0;
      poseSet(F, { crouch: 1, lean: 0.85, bow: 0.8, hold: 0.5, point: 1 });
      setFace(F, 'focus');
    };
    const TEAM4 = [[0.21, -0.122], [0.25, -0.199], [0.374, -0.156], [0.432, -0.103]], TEAM4S = [[0.175, -0.155], [0.239, -0.183], [0.36, -0.173], [0.457, -0.083]];
    const PX = {
      p1: {
        anchors: { bal: () => sdV(SDP.x - 0.02, 0.06, SDP.z), chopin: (t) => (/food/.test(t || '') ? sdV(-0.06, 0.12, -0.09) : /forever/.test(t || '') ? sdV(WILD.x, 0.12, WILD.z) : BANKC()) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day'); rise(SX.pc.crops, 0.4); jarsState(3); SX.bankBTo = 1; SX.trailK = SX.trailTo = 0; SX.wild.visible = true; SX.wildK = SX.wildTo = 1;
              SX.paper.visible = false; SX.paperK = 0; look('chopin', () => BANKC(), { ang: 0.5, I: 0.5 }); } },          // 2017 年：地、雪山和种子库从书里长出来，墙上的瓶子都亮着
          { at: 4, run: () => { SX.paper.visible = true; SX.paperK = 0; SX.paperTo = 1; look('bal', () => sdV(SDP.x, 0.02, SDP.z), { ang: 0.3, I: 0.9 }); } },          // the scientific world was shaken by the news：一张报纸飘下来，落在种子库前面
          { at: 8, run: () => { SX.shakeT = 0; SX.bankBTo = 0.38; } },          // shaken：整面墙轻轻一颤，灯暗下去
          { at: 9, run: () => auto2('chopin', 'shaken by the news') },
          { at: 13, run: () => { look('bal', () => sdV(SDP.x - 0.03, 0.01, SDP.z + 0.007), { ang: 0.18, I: 1.0 }); } },          // Chinese professor Zhong Yang：报纸上的照片
          { at: 26, run: () => { SX.trailTo = 1; look('bal', () => sdV(0.2, 0.1, 0.05), { ang: 0.7, I: 0.6 }); } },          // had spent his whole life：路上显出他一生的脚印，从起点一直到雪山
          { at: 38, run: () => { const idx = []; for (let r = BK.rows - 1; r >= BK.xz; r -= 2) idx.push(r * BK.cols + ((r * 7) % BK.cols)); idx.forEach((i, n) => { const q = SX.roadPts[SX.roadAt[RDK.top] - n * 12]; moteFly(sdV(q[0], sdH(q[0], q[1]) + 0.02, q[1]), jarTop(i), 1.1, n * 0.09, null, 0.1); });
              SX.bankBTo = 0.8; for (let i = 0; i < BK.N; i++) if (jarRow(i) >= BK.xz) { SX.jK[i] = 0.25; SX.jT[i] = 1; SX.jD[i] = 0.7 + (jarRow(i) - BK.xz) * 0.06 + jarCol(i) * 0.004; } SX.jDirty = true; look('chopin', () => BANKC(), { ang: 0.55, I: 0.8 }); } },          // he collected many important seeds：种子顺着路流回墙里，他收的那些排重新亮起来
          { at: 40, run: () => auto2('chopin', 'collected many important seeds') },
          { at: 47, run: () => { SX.bankBTo = 1; SX.vz = null; } },          // These special banks protect all kinds of plant seeds：整面墙都亮回来
          { at: 56, run: () => { SX.vzBeat = 'food'; look('chopin', () => sdV(-0.06, 0.04, -0.09), { ang: 0.3, I: 0.95 }); } },          // including the ones we need for food：粮食那几格更亮，墙边的稻、麦、玉米
          { at: 58, run: () => auto2('chopin', 'the ones we need for food') },
          { at: 63, run: () => { SX.vzBeat = null; look('chopin', () => sdV(WILD.x, 0.03, WILD.z), { ang: 0.3, I: 0.9 }); } },
          { at: 73, run: () => { SX.wildTo = 0; SX.wildFast = true; const i = 2 * BK.cols + 21; moteFly(jarTop(i), sdV(WILD.x, LOW + 0.01, WILD.z), 0.45, 0.25, () => { SX.wildTo = 1; }, 0.06); } },          // disappear from the world forever：空地上那株花消失了，库里飞出一粒种子落到那里，花又长回来（不会永远消失）
          { at: 74, run: () => auto2('chopin', 'not disappear … forever') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => (SX.zy.root.visible && !SX.zy.sxPop?.out ? sdTop(SX.zy, 0.03) : sdTop(SX.boy, 0.03)) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.2); rise(SX.pc.s64, 1.0); jarsState(3);
              if (SX.prev === 'p1' && SX.fwd) {          // 从第 1 段接着读：时间倒回——种子逆着飞回路上，他收的那些排一排排暗回去，脚印从高处往回收，报纸飞走
                SX.rewT = 0; SX.trailK = SX.trailTo = 1; SX.paper.visible = true; SX.paperK = 1; SX.paperTo = 0; SX.paperLift = 1;
                for (let i = 0; i < BK.N; i++) if (jarRow(i) >= BK.xz) { SX.jT[i] = 0; SX.jD[i] = (BK.rows - 1 - jarRow(i)) * 0.035 + (BK.cols - 1 - jarCol(i)) * 0.002; } SX.jDirty = true;
                for (let n = 0; n < 12; n++) { const r = BK.rows - 1 - n * 2, i = r * BK.cols + ((n * 11) % BK.cols), q = SX.roadPts[Math.max(0, SX.roadAt[RDK.top] - n * 18)]; moteFly(jarTop(i), sdV(q[0], sdH(q[0], q[1]) + 0.02, q[1]), 0.9, n * 0.06, null, 0.1); }
              } else { jarsState(1); SX.trailK = SX.trailTo = 0; }
              SX.trailTo = 0; SX.wildTo = 0; look('chopin', () => BANKC(), { ang: 0.6, I: 0.5 }); } },          // 倒回 1964
          { at: 2, run: () => { const F = SX.boy; sdPut(F, -0.232, 0.127, CAMV); F.sc = 0.62; F.size.scale.setScalar(0.62); poseSet(F, {}); setFace(F, 'smile'); look('bal', () => sdMid(F), { ang: 0.22, I: 0.9 }); } },          // was born in 1964：1964 的石碑亮起，路的起点出现一个小孩
          { at: 4, run: () => auto2('bal', 'born in 1964') },
          { at: 6, run: () => { const F = SX.boy; F.scTo = 0.7; SX.book.visible = true; poseSet(F, { crouch: 0.7, hold: 1 }); F.lookTo = 0; setFace(F, 'focus'); } },          // When he was young：他蹲在路边捧着一本书
          { at: 18, run: () => { const F = SX.boy; setFace(F, 'surprise'); F.lookTo = 0.4; poseSet(F, { crouch: 0.7, hold: 1, up: 0.5 }); } },          // a curiosity about the things he studied：抬起头、侧过脸，好奇
          { at: 19, run: () => auto2('bal', 'a curiosity') },
          { at: 24, run: () => { const F = SX.boy; SX.book.visible = false; poseSet(F, {}); setFace(F, 'smile'); F.lookTo = 0; F.scTo = 0.9; sdGo(F, [[-0.17, 0.134], [-0.15, 0.116], [UNI.x - 0.018, UNI.z + 0.022]], 1.65, 0.1, { face: CAMV }); look('bal', () => sdMid(F), { ang: 0.3, I: 0.9 }); } },          // He was an excellent student：他一边走一边长大
          { at: 29, run: () => { rise(SX.pc.uni, 0); rise(SX.pc.desk, 0.25); sdGo(SX.boy, [[UNI.x, UNI.z - 0.006]], 0.85, 0.28, { face: CAMV }); look('bal', () => sdV(UNI.x, 0.06, UNI.z), { ang: 0.3, I: 0.9 }); } },          // entering university：走进大学的门
          { at: 33, run: () => auto2('bal', 'the early age of 15') },
          { at: 38, run: () => { const F = SX.boy; sdGo(F, [[UNI.x + 0.019, UNI.z + 0.021], [DESK.x - 0.034, DESK.z - 0.024]], 0.72, 0, { face: CAMV }); F.pointI = 0; F.pointT = sdV(DESK.x - 0.022, sdH(DESK.x, DESK.z) + 0.059, DESK.z - 0.002); poseSet(F, { hold: 1, lean: 0.3, point: 1 }); setFace(F, 'focus'); SX.wavesOn = true; look('bal', () => sdV(DESK.x - 0.008, 0.05, DESK.z), { ang: 0.22, I: 0.95 }); } },          // There, he studied radio engineering：他在校门旁的桌前摆弄收音机，电波一圈圈出来
          { at: 45, run: () => { const F = SX.boy; SX.wavesOn = false; F.lookTo = 0.6; poseSet(F, { lean: 0.35, think: 1 }); setFace(F, 'smile'); look('bal', () => sdV(DESK.x + 0.024, 0.05, DESK.z), { ang: 0.2, I: 0.95 }); } },          // and later became interested in plants：转向桌角那盆植物
          { at: 46, run: () => auto2('bal', 'interested in plants') },
          { at: 48, run: () => { rise(SX.pc.fudan, 0); const F = SX.boy; poseSet(F, {}); F.lookTo = 0; sdGo(F, [[DESK.x + 0.04, DESK.z - 0.021], [FUD.x + 0.051, FUD.z + 0.058]], 1.1, 0.25, { face: CAMV, then: () => { const Z = SX.zy; sdPut(Z, FUD.x + 0.051, FUD.z + 0.058, CAMV, 0.05); poseSet(Z, {}); setFace(Z, 'neutral'); sdOut(F, 0); } }); look('bal', () => sdV(FUD.x, 0.07, FUD.z + 0.05), { ang: 0.4, I: 0.85 }); } },          // The research and study of plants … after he became a professor at Fudan University：复旦的楼升起，他走到楼前，长成戴眼镜的教授
          { at: 54, run: () => { const Z = SX.zy; SX.palmTo = 1; poseSet(Z, { bow: 0.6 }); Z.armUp = 1; setFace(Z, 'focus'); look('bal', () => toTH(Z.hand[0], 0, 0, 0), { ang: 0.16, I: 1.0 }); } },          // especially the seeds：手心里托着一小把种子，他低头看
          { at: 59, run: () => auto2('bal', 'the focus of his life') },
          { at: 63, run: () => { look('bal', () => sdMid(SX.zy), { ang: 0.3, I: 0.9 }); } },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => sdTop(SX.zy, 0.035), chopin: (t) => (/not enough/.test(t || '') ? sdV(-0.16, BK.y0 + BK.xz * BK.py + 0.05, BK.z + 0.02) : BANKC()) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.5); rise(SX.pc.s64, 0); jarsState(1); SX.trailK = SX.trailTo = 0; SX.palmTo = 0; SX.vzBeat = 'base';
              const Z = SX.zy; if (!Z.root.visible || Z.sxPop?.out) sdPut(Z, FUD.x + 0.051, FUD.z + 0.058, CAMV); poseSet(Z, {}); Z.armUp = 0; setFace(Z, 'neutral'); sdGo(Z, [[0.0, 0.05], ZY3.bank], 2.4, 0.2, { face: [-0.2, -0.13] }); look('chopin', () => BANKC(), { ang: 0.55, I: 0.7 }); } },          // It is important for seed banks to include many different kinds of seeds：下面几排各种颜色的种子亮着；他走到墙边
          { at: 9, run: () => auto2('chopin', 'many different kinds of seeds') },
          { at: 13, run: () => { SX.vzBeat = null; } },
          { at: 16, run: () => { const Z = SX.zy; SX.rowTo = 1; Z.lookTo = 0; poseSet(Z, { up: 0.7 }); setFace(Z, 'surprise'); look('chopin', () => sdV(-0.28, BK.y0 + BK.xz * BK.py, BK.z), { ang: 0.4, I: 0.95 }); } },          // discovered that there was not enough research on the seeds from Xizang：西藏那一排是空的，隔板沿亮起来，他抬头看
          { at: 21, run: () => auto2('chopin', 'not enough research') },
          { at: 28, run: () => { const Z = SX.zy; poseSet(Z, {}); setFace(Z, 'focus'); Z.pack.visible = true; Z.packK = 0; sdTurn(Z, 0.3, 0.2); sdGo(Z, [[0.03, 0.1], [0.07, 0.152]], 1.9, 0.35, { face: [0.4, 0.15] }); look('bal', () => sdMid(Z), { ang: 0.24, I: 1.0 }); } },          // he went there to collect seeds himself：他背上包，一个人往路那边去
          { at: 34, run: () => auto2('bal', 'himself') },
          { at: 36, run: () => { rise(SX.pc.s01, 0); look('bal', () => sdV(0.16, 0.05, 0.158), { ang: 0.25, I: 0.9 }); } },          // In 2001：路边的 2001 石碑立起来
          { at: 38, run: () => { const Z = SX.zy; poseSet(Z, { slope: 0.6 }); sdGo(Z, [...roadPts(RDK.climb, RDK.top)], 5.8, 0.1, { face: [0.2, -0.13] }); look('bal', () => sdMid(Z), { ang: 0.35, I: 0.9 }); } },          // he began his travels across Xizang：沿着三折的山路往高原上走
          { at: 43, run: () => { const Z = SX.zy; SX.snowTo = 1; mood('dusk', 1.0); poseSet(Z, { slope: 1, brace: 1 }); setFace(Z, 'focus'); } },          // It was very difficult：风雪起来，天色压下来，他弓着身子顶着风
          { at: 50, run: () => { SX.snowTo = 1.4; sdSnd('wind'); } },          // brave the cold weather and great heights
          { at: 51, run: () => auto2('bal', 'brave the cold weather and great heights') },
          { at: 59, run: () => { const Z = SX.zy; Z.mv = null; Z.walking = false; walkLegs(Z, 0, 0); poseSet(Z, { kneel: 1, pant: 1 }); setFace(Z, 'sad'); look('bal', () => sdMid(Z), { ang: 0.22, I: 1.0 }); } },          // He sometimes fell sick：他停下来，跪倒在雪里喘气
          { at: 61, run: () => { SX.snowTo = 0.8; } },          // but：风雪稍歇，到 continued 时再起身
          { at: 64, run: () => { const Z = SX.zy; poseSet(Z, {}); setFace(Z, 'focus'); sdGo(Z, [ZY3.plant], 0.28, 0, { face: [0.3, -0.15], then: (F) => gather(F, 0) }); } },          // he always continued with his work：走到一丛小草前蹲下采种子
          { at: 64, run: () => { sendSeeds(() => seedHead(0), rowIdx(BK.xz), 0.30, 0.005, 0.24); sdSnd('chime'); mood('day', 1.0); } },          // 采到的种子飞回墙里，西藏那一排一格格亮起来
          { at: 65, run: () => { auto2('bal', 'always continued'); look('chopin', () => sdV(-0.28, BK.y0 + BK.xz * BK.py, BK.z), { ang: 0.45, I: 0.9 }); } },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => sdTop(SX.zy, 0.035), folk: () => sdCenter(SX.team, 0.03), chopin: () => BANKC() },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.5); rise(SX.pc.s64, 0); rise(SX.pc.s01, 0.1); jarsState(2); SX.rowTo = 0;
              const Z = SX.zy; if (!Z.root.visible || Z.sxPop?.out) sdPut(Z, ...ZY3.plant, [0.3, -0.15]); Z.pack.visible = true; Z.packK = 1; poseSet(Z, { think: 1 }); setFace(Z, 'focus'); Z.lookTo = 0; sdTurn(Z, ...CAMV); look('bal', () => sdMid(Z), { ang: 0.3, I: 0.85 }); } },          // Zhong Yang knew：他站在高原上想
          { at: 6, run: () => { const Z = SX.zy; poseSet(Z, { wave: 1 }); setFace(Z, 'smile'); SX.team.forEach((F, i) => { sdPut(F, ...TEAM4S[i], [0.3, -0.12], 0.1 + i * 0.12); poseSet(F, {}); setFace(F, 'neutral'); }); look('folk', () => sdCenter([Z, ...SX.team]), { ang: 0.6, I: 0.75 }); } },          // it was better to include more people：他招手，远处出现几个当地的年轻人
          { at: 8, run: () => auto2('folk', 'include more people') },
          { at: 19, run: () => { const Z = SX.zy; poseSet(Z, {}); SX.team.forEach((F, i) => { sdGo(F, [TEAM4[i]], 1.3, i * 0.1, { face: [Z.root.position.x, Z.root.position.z] }); }); } },          // to find：学生们走到他身边
          { at: 21, run: () => { const Z = SX.zy; gather(Z, 0); look('bal', () => sdMid(Z), { ang: 0.3, I: 0.95 }); } },          // and train：他蹲下示范怎么采种子
          { at: 22, run: () => auto2('folk', 'find and train local students') },
          { at: 24, run: () => { SX.team.forEach((F, i) => gather(F, teamPlants[i])); look('folk', () => sdCenter(SX.team), { ang: 0.5, I: 0.85 }); } },          // in field research：学生们跟着蹲到小草前
          { at: 28, run: () => { SX.showScientistsAt = startOf(29) + 0.26; } },          // to become scientists：站起来，背上包、拿着记录本，成了科学家
          { at: 30, run: () => { const Z = SX.zy; gather(Z, 0); SX.team.forEach((F, i) => gather(F, teamPlants[i])); look('folk', () => sdCenter([Z, ...SX.team]), { ang: 0.6, I: 0.85 }); } },          // Together, he and his team：五个人一起蹲下采
          { at: 31, run: () => auto2('folk', 'Together') },
          { at: 35, run: () => { const who = [SX.zy, ...SX.team]; for (let k = 0; k < 30; k++) { const F = who[k % 5], r = BK.xz + 1 + Math.floor((k / 30) * (BK.rows - BK.xz - 1)), i = r * BK.cols + ((k * 17) % BK.cols); moteFly(handPos(F), jarTop(i), 1.0, k * 0.07, null, 0.13); }
              for (let i = 0; i < BK.N; i++) if (jarRow(i) > BK.xz) { SX.jT[i] = 1; SX.jD[i] = 0.9 + (jarRow(i) - BK.xz - 1) * 0.16 + Math.abs(jarCol(i) - 22) * 0.006; } SX.jDirty = true;  look('chopin', () => BANKC(), { ang: 0.65, I: 0.9 }); } },          // collected more than 40 million seeds from over 1,000 types of plants：种子一股股飞回去，墙从下往上一排排亮满（1,056 只瓶，一瓶一种）
          { at: 38, run: () => { sdSnd('chime'); auto2('chopin', 'more than 40 million seeds'); } },
          { at: 44, run: () => auto2('chopin', 'over 1,000 types of plants') },
          { at: 47, run: () => { [SX.zy, ...SX.team].forEach((F) => { poseSet(F, F === SX.zy ? {} : { hold: 1 }); setFace(F, 'smile'); sdTurn(F, ...CAMV); }); SX.team.forEach((F) => { F.noteOpen = 1; }); look('folk', () => sdCenter(SX.team), { ang: 0.55, I: 0.85 }); } },          // Their hard work provided the world with lots of new information：学生们站起来，翻开记录本
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { folk: (t) => (/road/.test(t || '') ? sdV(0.25, PLAT + 0.09, -0.2) : sdCenter(SX.team, 0.03)), chopin: (t) => (/hundreds/.test(t || '') ? sdV(TREE.x, 0.33, TREE.z) : BANKC()) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.5); rise(SX.pc.s64, 0); rise(SX.pc.s01, 0); jarsState(3);
              const Z = SX.zy; if (!Z.root.visible || Z.sxPop?.out) sdPut(Z, ...ZY3.top, CAMV); Z.pack.visible = true; Z.packK = 1; poseSet(Z, {}); setFace(Z, 'neutral'); sdOpacity(Z, 1);
              SX.team.forEach((F, i) => { if (!F.root.visible || F.sxPop?.out) sdPut(F, ...TEAM4[i], CAMV, 0.1 * i); poseSet(F, { hold: 0.6 }); F.pack.visible = true; F.packK = 1; F.note.visible = true; F.noteOpen = 0; setFace(F, 'neutral'); });
              look('bal', () => sdMid(Z), { ang: 0.3, I: 0.85 }); } },
          { at: 2, run: () => { const Z = SX.zy; sdTurn(Z, -0.3, -0.05); SX.fadeT = 0; } },          // left behind：他回头望了一眼种子库，慢慢淡去
          { at: 4, run: () => { SX.glowTeamTo = 1; look('folk', () => sdCenter(SX.team), { ang: 0.55, I: 0.85 }); } },          // more than just：学生们还在（暖光照着他们）
          { at: 8, run: () => { look('chopin', () => BANKC(), { ang: 0.6, I: 0.85 }); SX.vzBeat = 'lit'; } },          // a huge collection of seeds：整面墙
          { at: 9, run: () => auto2('chopin', 'a huge collection of seeds') },
          { at: 12, run: () => { SX.vzBeat = null; look('folk', () => sdCenter(SX.team), { ang: 0.55, I: 0.9 }); } },          // His love for his job and research
          { at: 19, run: () => { SX.team.forEach((F, i) => { poseSet(F, {}); sdGo(F, [RD[18 - i]], 1.0, i * 0.08, { face: [0.22, -0.2] }); }); } },          // lives on in his students：他们沿着路往雪山里走
          { at: 20, run: () => auto2('folk', 'lives on in his students') },
          { at: 30, run: () => { SX.team.forEach((F, i) => { const from = 18 - i, path = roadPts(from, from + 1);
                const steps = i === 0 ? path : path.slice(0, Math.max(2, Math.ceil(path.length * 0.35)));
                sdGo(F, steps, 1.5, i * 0.08, { face: [0.27, -0.24] }); }); } },          // continue on the road of scientific exploration：一直走进两座雪山之间
          { at: 34, run: () => auto2('folk', 'the road of scientific exploration') },
          { at: 38, run: () => { const i = 20 * BK.cols + 14; moteFly(jarTop(i), sdV(TREE.x, LOW + 0.004, TREE.z), 0.8, 0, () => { SX.tree.visible = true; }, 0.1); look('chopin', () => sdV(TREE.x, 0.05, TREE.z), { ang: 0.45, I: 0.9 }); } },          // the seeds we have collected：库里一粒种子飞出来，落在空地上
          { at: 44, run: () => { SX.growT = 0; SX.lapseT = 0; } },          // may grow hundreds of years from now：几轮昼夜里，它长成一棵大树
          { at: 46, run: () => auto2('chopin', 'hundreds of years from now') },
          { at: 47, run: () => { SX.later.forEach((F, i) => { sdPut(F, ...[[TREE.x - 0.05, TREE.z + 0.04], [TREE.x + 0.035, TREE.z + 0.05], [TREE.x - 0.005, TREE.z + 0.075]][i], CAMV, 0.05 * i); poseSet(F, i === 1 ? { point: 1, up: 0.5 } : { up: 0.55 }); F.pointT = sdV(TREE.x, 0.22, TREE.z); setFace(F, 'smile'); }); look('chopin', () => sdV(TREE.x, 0.12, TREE.z), { ang: 0.6, I: 0.8 }); } },          // 树下站着后来的人
        ],
        tableau: Array(3).fill(() => {}),
      },
    };
    const ROWC0 = new THREE.Color(0x5a4a3c), ROWC1 = new THREE.Color(LESSON_ACCENT);
    const sdTickPerson = (F, t, dt, dtR) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.scTo != null) { F.sc = damp(F.sc, F.scTo, 1.1, dt); F.size.scale.setScalar(F.sc); }
      poseTick(F, t, dt, 5); if (!F.walking) F.root.position.y = F.baseY + (F.root.position.y - F.baseY) * F.sc;
      if (F.pack && F.packK != null && F.pack.visible) { F.packK = Math.min(1, F.packK + dtR / 0.5); F.pack.scale.setScalar(Math.max(0.001, back(F.packK))); }
      if (F.note) { const k = (F.noteK = damp(F.noteK ?? 0, F.noteOpen ?? 0, 3, dt)); F.note.rotation.x = 0.5 + 0.8 * k; F.notePg.position.y = 0.003 * F.H + 0.004 * F.H * k; }
      if (F === SX.zy && F.armUp != null) { const k = (F.armK = damp(F.armK ?? 0, F.armUp, 4, dt)); if (k > 0.01) { const P0 = F.sh[0].quaternion.clone(); reach(F, 0, sdV(-0.24 * F.H, 0.32 * F.H, 0.2 * F.H), sdV(-1, -1, 0)); F.sh[0].quaternion.copy(P0.slerp(F.sh[0].quaternion, k)); } }
    };
    const sxUpdate = (t, dt, dtR) => {
      // 拆句镜头给左侧控制卡留出空间。每次打开只取一次景，拖动拆句时保持稳定。
      if (EXP.on && SX.expToken !== EXP.tok) {
        SX.expToken = EXP.tok;
        const f = frames.exp, occupied = Math.min(0.3, (TB.el?.getBoundingClientRect().right || 0) / innerWidth);
        f.position.x -= f.scale.x * occupied * 0.68;
        f.scale.x *= 1 + occupied * 0.6;
        setFrame('exp', CAMDIR);
      }
      // 跟随朗读的时间差，低帧率或倍速时，过程也在同一个词结束。
      if (S.mode === 'play' || S.mode === 'freeze') {
        const pos = S.mode === 'play' ? tNow() : S.readPos;
        dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos;
        if (SX.showScientistsAt != null && pos >= SX.showScientistsAt) {
          SX.showScientistsAt = null;
          SX.team.forEach((F, i) => { poseSet(F, { hold: 0.6 }); F.pack.visible = true; F.packK = 0; F.note.visible = true; setFace(F, 'smile'); sdTurn(F, ...CAMV); }); const Z = SX.zy; poseSet(Z, {}); setFace(Z, 'smile'); sdTurn(Z, ...CAMV);
        }
      }
      SX.padT += dt;
      // 人长出来、退场
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      // 走
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = y;
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * (F.pk.slope ? 6 : 8), 0.8); F.root.position.y = F.baseY + (F.root.position.y - F.baseY) * F.sc; }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) sdTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible) sdTickPerson(F, t, dt, dtR);
      // 第 2 段开头：时间倒回（天色快速地往回翻一下）
      if (SX.rewT >= 0) { const w0 = SX.rewT; SX.rewT += dt; if (w0 === 0) mood('dusk', 5); if (w0 < 0.6 && SX.rewT >= 0.6) mood('dawn', 5); if (w0 < 1.2 && SX.rewT >= 1.2) mood('day', 2.5); if (SX.rewT > 1.6) SX.rewT = -1; }
      // 报纸：飘下来落地（倒回时飞起来走）
      { const tgt = SX.paperTo; SX.paperK = tgt > SX.paperK ? Math.min(tgt, SX.paperK + dt / 1.2) : Math.max(tgt, SX.paperK - dt / 0.8); const P0 = SX.paper; if (P0.visible) { const k = SX.paperK, e = ease(k), fall = 1 - e;
          P0.position.set(SDP.x + 0.05 * Math.sin(fall * 5) * fall + (SX.paperLift ? 0.2 * fall : 0), LOW + 0.002 + 0.26 * fall, SDP.z - 0.03 * fall); P0.rotation.set(0.6 * Math.sin(fall * 6) * fall, SDP.ry + fall * 1.2, 0.4 * Math.sin(fall * 4.3) * fall); if (k <= 0.001 && tgt === 0) P0.visible = false; } }
      // 脚印：一点点显出来、收回去
      SX.trailK = SX.trailTo > SX.trailK ? Math.min(SX.trailTo, SX.trailK + dt / 3.2) : Math.max(SX.trailTo, SX.trailK - dt / 1.2); SX.trail.geometry.setDrawRange(0, Math.round(SX.trailK * SX.trailN) * SX.trailVerts);
      // 空地上的花：消失、长回来
      SX.wildK = SX.wildTo > SX.wildK ? Math.min(1, SX.wildK + dt / (SX.wildFast ? 0.5 : 0.9)) : Math.max(0, SX.wildK - dt / (SX.wildFast ? 0.4 : 1.2)); SX.wild.visible = SX.wildK > 0.002; SX.wild.scale.set(Math.max(0.001, SX.wildK), Math.max(0.001, SX.wildTo ? back(SX.wildK) : SX.wildK), Math.max(0.001, SX.wildK));
      // 西藏那一排的隔板沿
      SX.rowK = damp(SX.rowK, SX.rowTo, 3, dt); { let empty = 0; for (let c = 0; c < BK.cols; c++) if (SX.jK[BK.xz * BK.cols + c] < 0.5) empty++; const k = SX.rowK * (empty / BK.cols); SX.rowM.emissiveIntensity = 0.9 * k; SX.rowM.userData.base.copy(ROWC0).lerp(ROWC1, k); SX.rowM.color.copy(SX.rowM.userData.base); }
      // 收音机的电波
      SX.waves.forEach((w, i) => { const u = ((t * 0.9 + i / 3) % 1); w.scale.setScalar(0.006 + 0.022 * u); w.material.opacity = SX.wavesOn && SX.desk.visible !== false && SX.pc.desk.g.visible ? 0.6 * (1 - u) : 0; });
      // 手心的种子
      { const k = (SX.palmK = damp(SX.palmK ?? 0, SX.palmTo, 3, dt)); SX.palm.visible = k > 0.01; SX.palm.scale.setScalar(Math.max(0.001, k)); }
      // 墙
      sdJars(dt, dtR, SX.vz || SX.vzBeat || null);
      sdMotes(dt);
      // 雪、风
      SX.snowK = damp(SX.snowK, CUR === 'p3' ? SX.snowTo : 0, 1.2, dt); { const on = SX.snowK > 0.02; SX.snow.visible = on; if (on && dt > 0) { const vx = 0.12 + 0.18 * SX.snowK, M4 = M1, Q0 = Q1, sc = S1v; SX.snowP.forEach((p, i) => { p.x -= vx * dt * (0.7 + (i % 5) * 0.12); p.y -= dt * (0.05 + (i % 3) * 0.02); if (p.x < 0.1) p.x += 0.36; if (p.y < 0.03) p.y += 0.3; sc.setScalar(i / SNOWN < SX.snowK * 0.75 ? 1 : 0.001); M4.compose(p, Q0, sc); SX.snow.setMatrixAt(i, M4); }); SX.snow.instanceMatrix.needsUpdate = true; } }
      // 第 5 段：他慢慢淡去（跟着朗读走）
      if (SX.fadeT >= 0) { SX.fadeT += dt; const k = clamp01(SX.fadeT / 1.8); sdOpacity(SX.zy, 1 - ease(k)); if (k >= 1) { SX.zy.root.visible = false; SX.fadeT = -1; } }
      SX.glowTeam = damp(SX.glowTeam, SX.glowTeamTo, 2, dt); for (const F of SX.team) for (const m of F.mats) if (m !== F.faceM) { m.emissive?.setRGB(0.55, 0.38, 0.12); m.emissiveIntensity = 0.28 * SX.glowTeam; }
      // 树：长出来（几轮昼夜里）
      if (SX.growT >= 0) { SX.growT += dt; } const gk = SX.growT >= 0 ? clamp01(SX.growT / 1.35) : 0; SX.treeOut = damp(SX.treeOut ?? 1, CUR === 'p5' ? 1 : 0, 3, dtR); if (SX.tree.visible) { const s = Math.max(0.001, (0.04 + 0.96 * ease(gk)) * SX.treeOut); SX.tree.scale.setScalar(s); SX.tree.position.set(TREE.x, sdH(TREE.x, TREE.z), TREE.z); if (CUR !== 'p5' && SX.treeOut < 0.01) SX.tree.visible = false; }
      if (SX.lapseT >= 0) { const w0 = SX.lapseT; SX.lapseT += dt; for (let k = 0; k < 3; k++) { const tn = k * 0.6, td = tn + 0.3; if (w0 < tn + 0.01 && SX.lapseT >= tn + 0.01) mood('night', 7); if (w0 < td && SX.lapseT >= td) mood('day', 7); } if (SX.lapseT > 2.0) SX.lapseT = -1; }
    };
    const LESSON_VIZ = (name) => { SX.vz = name || null; SX.jDirty = true; };          // 点词时墙上的瓶子：粮食那几格、西藏那一排、后来的那些排、原有的那些排、整面墙
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const entities = {          // 画面里能点、能亮的东西
        photo: [SX.photo], paper: [SX.paper], bank: [SX.frame], row: [SX.rowStrip], crops: [SX.crops], wild: [SX.wild], trail: [SX.trail], road: SX.road.children, cush: [SX.cush],
        boy: [SX.boy.root], book: [SX.book], s64: [SX.stone64], s01: [SX.stone01], uni: SX.uni.children, radio: SX.radioParts, pot: [SX.pot], fudan: [SX.fudan], zy: [SX.zy.root], palm: [SX.palm],
        snow: [SX.snow], xizang: SX.peakList, zyGo: [SX.zy.root, SX.stone01], team: SX.team.map((F) => F.root), zyTeam: [SX.zy.root, ...SX.team.map((F) => F.root)], notes: SX.team.map((F) => F.note),
        tree: [SX.tree], later: SX.later.map((F) => F.root), bankTeam: [SX.frame, ...SX.team.map((F) => F.root)],
      };
      // 同一实物也可解释动作与关系；从名字标签点回时只取正文里叫这个名字的词。
      for (const key of ['photo', 'bank', 'crops', 'zy', 'row', 'team']) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
