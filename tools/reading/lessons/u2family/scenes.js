    // ── Lily’s Family Photo（七上 Unit 2 Section B 1b）：爱尔兰女孩 Lily 介绍全家福。
    //   这一课的巧思：一张全家福就是这个地方。书页上立着一个木相框（课本上那张照片也装在一个立着的相框里），框里是爱尔兰的家：绿草地、干砌石墙、白墙小屋、远处的绿山。
    //   照片里的人平时是定住的（颜色淡一点，像印出来的照片）；说到谁，谁就从照片的姿势里活过来，跨出相框，在框边演出他常做的事，说完走回照片里的位置，又定住。
    //   -’s 所属：my dad’s parents——爷爷奶奶走到跪着的爸爸身后，手搭在他肩上；They have a dog——狗从小屋门口跑到爷爷脚边。
    //   一般现在时的“经常”：often、always 是一遍遍重复的事——网球来回打了一拍又一拍；妈妈夜里读书，台灯亮着、书页一页页翻过去。
    //   结尾：一家人在照片里挨着站好；爷爷奶奶先弯腰对 Lily 说悄悄话，同一个动作又对 Sam、Lucy 各做一遍；最后把三个孙辈都揽在怀里，Lily 冲我们眨眼。
    //   事实：爱尔兰在欧洲西部，乡间多绿色牧场、干砌石墙、白墙小屋（示意，课文只写 from Ireland）；Jack 和 Sarah 是爸爸的父母；Lucy 是堂（表）姐妹，不在原来的照片里，第 3 段从外面跑进来。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.4;
    const LESSON_ACCENT = 0xe0587e;          // 强调色：Lily 帽子的粉
    const SX = { pops: new Set(), all: [], glowM: new Set(), tintM: new Set(), pulses: [], padT: 0, fitGeos: [] };
    const fmV = (x, y, z) => new V3(x, y, z);
    globalThis.__u2f = { SX, TH: () => TH, toTH: (o, x, y, z) => toTH(o, x, y, z), V3 };          // TMPDEBUG
    const fmL = (a, b, k) => a + (b - a) * k;
    const fmSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const fmRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const FM = { DIR: [0, 0.36, 0.933], GY: 0.014 };
    const FR = { z: -0.07, hw: 0.19, y1: 0.255, bar: 0.026, d: 0.022 };          // 相框：框面所在的 z、内框半宽、内框上沿、框条宽、框条厚
    const FMWARM = new THREE.Color(0xffc477), FMPAPER = new THREE.Color(0xf2e8d6), FMTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const fmMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(fmV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), fmV(sx, sy, sz));
    const fmMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); uv.set(q.attributes.uv.array, o * 2); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
    };
    const FMVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const fmInk = (m) => { m.userData.inkFg = true; return m; };
    const fmGlowable = (m) => { m.emissive.copy(FMWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const fmProp = (parts, rough = 0.8, o = {}) => { const m = fmGlowable(fmInk(FMVC(rough, o.extra || {}))); const me = new THREE.Mesh(fmMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = !!o.noFrame; return me; };
    const fmEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(fmMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const FBOX = new THREE.BoxGeometry(1, 1, 1), FSPH = new THREE.SphereGeometry(1, 14, 10), FCYL = new THREE.CylinderGeometry(1, 1, 1, 12);
    const fb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [FBOX, fmMx(x, y, z, rx, ry, rz, w, h, d), c];
    const fc = (x, y, z, r, h, c, rx = 0, rz = 0) => [FCYL, fmMx(x, y, z, rx, 0, rz, r, h, r), c];
    const fs = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [FSPH, fmMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const fmTex = (base, draw, n = 512) => { const t = canvasTex(n, n, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw(x, w, h, fmRand(base.length * 7 + w)); }, [1, 1]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const fmGrassTex = () => fmTex('#9fb27e', (x, w, h, r) => { for (let i = 0; i < 1600; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(104,132,78,0.5)' : 'rgba(190,204,150,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); } });
    // ── 书页上的草地（相框立在上面；跨出照片的人在这里演）
    const fmLawn = () => {
      const B = pageBase({ rx: 0.7, rz: 0.24, h: () => FM.GY, wob: 0.06, seed: 4, rise: 0.12, mat: envM(0xffffff, 0.95, { map: fmGrassTex() }), washOp: 0.42 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 2.6; uv[i * 2 + 1] = p.getZ(i) * 2.6; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const o = new THREE.Group(); B.position.set(0.06, 0, 0.02); o.add(B); return o;
    };
    // ── 照片里的爱尔兰：草地一直铺到后面的绿山脚下；干砌石墙把田分成一块块；右后方一座白墙小屋（红门、两扇窗）。只在相框宽度以内，框外看不到
    const fmInGround = () => {
      const g = new THREE.Group(), t = fmGrassTex(); t.repeat.set(1.6, 1.8);
      const geo = new THREE.PlaneGeometry(FR.hw * 2 - 0.004, 0.56, 8, 12); geo.rotateX(-Math.PI / 2); geo.translate(0, FM.GY + 0.0018, FR.z - 0.28 - 0.002); SX.fitGeos.push([geo, geo.attributes.position.array.slice(), 'ground']);
      const top = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.95, { map: t }))); top.userData.noOutline = true; top.receiveShadow = true; top.raycast = () => {}; top.userData.noFrame = true; g.add(top); return g;
    };
    const fmHills = () => {          // 远处的绿山：几道起伏的山梁，一块块不同绿的田，田边是石墙的细线
      const g = new THREE.Group(), q = [], r = fmRand(11);
      const ridge = (z, h, c0, seed, x0 = -FR.hw + 0.004, x1 = FR.hw - 0.004) => {
        const N = 40, geo = new THREE.BufferGeometry(), pos = [], col = [], idx = [], C = new THREE.Color(c0), C2 = new THREE.Color();
        for (let i = 0; i <= N; i++) { const x = fmL(x0, x1, i / N), y = h * (0.62 + 0.25 * Math.sin(i * 0.33 + seed) + 0.13 * Math.sin(i * 0.9 + seed * 2)); for (const [yy, zz] of [[0, z + 0.06], [y * 0.55, z + 0.02], [y, z], [y * 0.7, z - 0.04], [0, z - 0.06]]) { pos.push(x, FM.GY + yy, zz); const f = Math.floor((x + 0.4) * 9 + seed) % 3; C2.copy(C).offsetHSL(0, 0, [0, 0.035, -0.03][f]); col.push(C2.r, C2.g, C2.b); } }
        for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.95, { vertexColors: true }))); m.receiveShadow = true; m.castShadow = false; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; g.add(m);
      };
      ridge(-0.47, 0.03, 0xa9be8c, 2.2);
      // 干砌石墙：一块块灰石头摞成的矮墙，沿着田边弯弯地走
      const wall = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 0.011)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = fmL(ax, bx, t), z = fmL(az, bz, t); for (const [y, s] of [[0.004, 1], [0.0105, 0.8]]) q.push(fs(x, FM.GY + y, z, 0.0065 * s * (0.8 + r() * 0.4), 0.0045 * s, 0.0055 * s, [0xb9b6ad, 0xa8a59c, 0xc6c2b7][Math.floor(r() * 3)], r(), r() * 3, r())); } } };
      wall([[-0.183, -0.33], [-0.082, -0.35], [0.02, -0.32]]); wall([[0.02, -0.32], [0.02, -0.44]]); wall([[-0.183, -0.43], [-0.034, -0.46], [0.02, -0.44]]); wall([[0.183, -0.29], [0.163, -0.33]]);
      // 树篱、几棵树
      for (const [x, z, s] of [[-0.165, -0.38, 1], [-0.048, -0.41, 0.8], [0.21, -0.48, 0.9]]) { q.push(fc(x, FM.GY + 0.012 * s, z, 0.003, 0.024 * s, 0x6d5d4a)); for (let i = 0; i < 4; i++) q.push(fs(x + (r() - 0.5) * 0.02 * s, FM.GY + (0.03 + r() * 0.012) * s, z + (r() - 0.5) * 0.012, 0.016 * s, 0.014 * s, 0.014 * s, [0x6f8f5c, 0x7d9a66, 0x668556][i % 3])); }
      { const me = fmEnv(q, 0.92); fmInk(me.material); g.add(me); }
      // 最后面的一道长坡：从田里慢慢升起来，顶边刚好藏在相框上框后面（高度按镜头算，见 fmFitBack）
      { const N = 48, M2 = 10, pos = [], col = [], idx = [], C = new THREE.Color(), z0 = -0.42, z1 = FMB.z;
        for (let i = 0; i <= N; i++) for (let j = 0; j <= M2; j++) { const x = fmL(-FR.hw + 0.003, FR.hw - 0.003, i / N), t = j / M2, z = fmL(z0, z1, t), y = Math.pow(t, 1.6) * (1 + 0.05 * Math.sin(i * 0.5) * t); pos.push(x, y, z); const f = (Math.floor((x + 0.5) * 7 + Math.floor(t * 3) * 2) % 3 + 3) % 3; C.setHex([0x93ad7a, 0x9fb886, 0x88a470][f]).offsetHSL(0, -0.04 * t, 0.03 * t); col.push(C.r, C.g, C.b); }
        for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * (M2 + 1) + j, b = a + M2 + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); SX.fitGeos.push([geo, geo.attributes.position.array.slice()]);
        const back = new THREE.Group(); back.position.y = FM.GY; g.add(back); const m = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.96, { vertexColors: true, side: THREE.DoubleSide }))); m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; back.add(m); back.scale.y = 0.06; SX.backSweep = back; }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = true; } }); return g;
    };
    const FMB = { z: -0.6 };          // 最后面那道长坡的顶边在哪
    // 长坡的顶边：放在“从镜头看过去，刚好被相框上框挡住”的高度（框里看得见坡顶，框外看不见）；只在镜头挪了以后重算
    const fmFitBack = () => {
      const cam = globalThis.__lb?.stage?.camera; if (!cam || !SX.backSweep) return; const c = TH.worldToLocal(cam.getWorldPosition(new V3()));
      if (SX.camKey && SX.camKey.distanceToSquared(c) < 1e-8) return; SX.camKey = c.clone();
      const at = (y, z) => { const k = (FMB.z - c.z) / (z - c.z); return c.y + (y - c.y) * k; };
      const yOpen = at(FR.y1, FR.z), yBar = at(FR.y1 + FR.bar, FR.z + FR.d / 2);
      SX.slabFit = Math.max(0.02, fmL(yOpen, yBar, 0.55) - FM.GY);
      // 镜头抬得高（比如拆句那一层从上往下看）时，相框后面离得远的草地会从上框上方露出来：地面只铺到“上框遮得住”的那么深，更远的（长坡、远山）收起来
      const Ty = FR.y1 + FR.bar, Tz = FR.z + FR.d / 2, zh = c.y > Ty ? c.z + (Tz - c.z) * (c.y - FM.GY) / (c.y - Ty) : -9;
      const z0 = FR.z - 0.002, zEnd = Math.max(zh + 0.01, z0 - 0.56), zk = Math.max(0.05, (z0 - zEnd) / 0.56);
      // 远处的东西（远山、石墙、树、小屋）也一样：从这个镜头看，哪样会越过相框的左右框或上框露出来，就让它慢慢沉回地面
      const leak = (pts) => pts.some(([x, y, z]) => { const k = (c.z - FR.z) / (c.z - z), xp = c.x + (x - c.x) * k, yp = c.y + (y - c.y) * k; return xp < -(FR.hw + FR.bar) + 0.003 || xp > FR.hw + FR.bar - 0.003 || yp > Ty - 0.002; });
      SX.farTo = { slab: zh < FMB.z - 0.02 ? 1 : 0, hills: leak([[-0.186, FM.GY + 0.03, -0.47], [0.186, FM.GY + 0.03, -0.47], [-0.165, FM.GY + 0.05, -0.38], [0.21, FM.GY + 0.05, -0.48], [0.183, FM.GY + 0.02, -0.29]]) ? 0 : 1, cottage: leak([[FMH.x - 0.07, FM.GY + 0.06, FMH.z], [FMH.x + 0.07, FM.GY + 0.06, FMH.z], [FMH.x, FM.GY + 0.095, FMH.z], [FMH.x + 0.04, FM.GY + 0.105, FMH.z - 0.008]]) ? 0 : 1 };
      for (const [geo, base, kind] of SX.fitGeos) { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const z = kind === 'ground' ? z0 + (base[i + 2] - z0) * zk : base[i + 2], f = (c.z - z) / (c.z - FR.z); if (kind === 'ground') a[i + 2] = z; a[i] = c.x + (base[i] - c.x) * f * 1.015; } geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox(); }          // 越往后越宽：透过相框看到的那一锥都铺满，框外看不到
    };
    const FMH = { x: 0.125, z: -0.4, door: [0.11, -0.37] };
    const fmCottage = () => {          // 白墙小屋：石板瓦屋顶、烟囱、红门、两扇窗（夜里窗里亮着暖光）
      const g = new THREE.Group(), W = 0.13, H = 0.055, D = 0.06, [x, z] = [FMH.x, FMH.z];
      g.add(fmProp([fb(x, FM.GY + H / 2, z, W, H, D, 0xf2efe6), fb(x, FM.GY + 0.003, z + D / 2 + 0.001, W + 0.004, 0.006, 0.004, 0xb7b1a5)], 0.95, { noFrame: true }));
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.016) / 2, 0); rs.lineTo((D + 0.016) / 2, 0); rs.lineTo(0, 0.038); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.014, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.014) / 2, 0, 0);
      g.add(fmProp([[rg, fmMx(x, FM.GY + H, z), 0x4e5562], fb(x + 0.04, FM.GY + H + 0.03, z - 0.008, 0.012, 0.03, 0.012, 0xe4e0d6), fb(x + 0.04, FM.GY + H + 0.046, z - 0.008, 0.015, 0.004, 0.015, 0x6b6660)], 0.85, { noFrame: true }));
      SX.doorM = fmGlowable(fmInk(M(0xb4473a, 0.7))); mesh(new THREE.BoxGeometry(0.018, 0.034, 0.003), SX.doorM, g, FMH.door[0], FM.GY + 0.017, z + D / 2 + 0.0015);
      const wm = (SX.winM = M(0x3b4250, 0.4, { emissive: new THREE.Color(0xffc070), emissiveIntensity: 0 })); wm.userData.inkFg = true;
      SX.wins = [];
      for (const wx of [x - 0.04, x + 0.032]) { const w = mesh(new THREE.BoxGeometry(0.018, 0.016, 0.003), wm, g, wx, FM.GY + 0.032, z + D / 2 + 0.0015); SX.wins.push(w); mesh(new THREE.BoxGeometry(0.022, 0.003, 0.004), fmInk(M(0xd8d2c4, 0.8)), g, wx, FM.GY + 0.0225, z + D / 2 + 0.002); }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = true; } }); return g;
    };
    // ── 相框：深棕色木框，内沿一道浅色的线；底边贴着地（人能跨过去）。框面朝镜头
    const fmFrame = () => {
      const g = new THREE.Group(), w = FR.bar, d = FR.d, x0 = -FR.hw - w / 2, x1 = FR.hw + w / 2, yb = FM.GY + 0.002, yt = FR.y1 + w / 2, z = FR.z;
      const wood = 0x6b4027, wood2 = 0x7d4c2e, lip = 0xd9c4a0;
      const parts = [
        fb(0, yt, z, FR.hw * 2 + w * 2, w, d, wood), fb(x0, (yb + yt) / 2, z, w, yt - yb + w, d, wood), fb(x1, (yb + yt) / 2, z, w, yt - yb + w, d, wood),
        fb(0, yb - 0.0005, z + 0.002, FR.hw * 2 + w * 2, 0.005, w * 0.9, wood2),          // 底边：贴地一条
        fb(0, yt - w / 2 - 0.0015, z + d / 2 - 0.004, FR.hw * 2 + 0.004, 0.003, 0.006, lip), fb(-FR.hw - 0.0015, (yb + yt) / 2, z + d / 2 - 0.004, 0.003, yt - yb - w, 0.006, lip), fb(FR.hw + 0.0015, (yb + yt) / 2, z + d / 2 - 0.004, 0.003, yt - yb - w, 0.006, lip),
        fb(0, yt + w / 2 - 0.004, z + d / 2 + 0.001, FR.hw * 2 + w * 2 - 0.006, 0.003, 0.004, wood2), fb(x0 - w / 2 + 0.004, (yb + yt) / 2, z + d / 2 + 0.001, 0.003, yt - yb + w - 0.01, 0.004, wood2), fb(x1 + w / 2 - 0.004, (yb + yt) / 2, z + d / 2 + 0.001, 0.003, yt - yb + w - 0.01, 0.004, wood2)];
      // 四条框各是一块（点照片里的人时，框的包围盒不会把整张照片都罩住）：上、左、右、下各带着自己的那几条细线
      const mat = fmGlowable(fmInk(FMVC(0.55))); SX.frameM = mat; SX.frameBars = [];
      for (const ids of [[0, 4, 7], [1, 5, 8], [2, 6, 9], [3]]) { const m = new THREE.Mesh(fmMerge(ids.map((i) => parts[i])), mat); m.castShadow = false; m.receiveShadow = true; m.raycast = THREE.Mesh.prototype.raycast; g.add(m); SX.frameBars.push(m); }
      // 玻璃上一道斜斜的反光：一看就是装在框里的照片
      const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }); SX.glintM = gm;
      for (const [x, wd] of [[-0.13, 0.035], [-0.1, 0.01]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(wd, 0.13), gm); s.position.set(x, 0.19, z + 0.004); s.rotation.z = -0.62; s.raycast = () => {}; s.userData.noFrame = true; s.userData.noOutline = true; s.renderOrder = 4; g.add(s); }
      return g;
    };
    // ── 人：一家人（照片里的爱尔兰一家）和堂（表）姐妹 Lucy
    const fmPerson = (o = {}) => {
      const H = o.H ?? 0.15, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; fmGlowable(m); m.userData.c0 = m.color.clone(); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c2a2, 0.62), top = mk(o.top ?? 0xe9e4da, 0.88), sleeve = o.sleeve != null ? mk(o.sleeve, 0.85) : top, pants = mk(o.pants ?? 0x3b4150, 0.8), shoe = mk(o.shoe ?? 0x3a2c22, 0.6), hair = mk(o.hair ?? 0x4a3322, 0.9);
      const P = body(H, { thigh: pants, shin: pants, foot: shoe, torso: top, upper: sleeve, fore: sleeve, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.088);
      P.mats = mats; P.kind = o.kind || 'adult'; if (P.faceM) P.faceM.userData.isFace = true;
      P.head.scale.setScalar(o.headK ?? 1.22);
      const cap = hairCap(P, hair, o.capK ?? 1.04);
      if (o.coat) { const cm = mk(o.coat, 0.82); const c = mesh(torso(H, o.girl ? WOMAN : MAN), cm, P.spine); c.scale.set(1.08, 0.99, 1.1); for (let i = 0; i < 2; i++) { mesh(limb(0.027 * H, 0.022 * H, 0.165 * H, 0.002 * H), cm, P.sh[i]); mesh(limb(0.021 * H, 0.017 * H, 0.15 * H, 0.002 * H), cm, P.el[i]); } if (o.collar) { const cl = mesh(new THREE.TorusGeometry(0.026 * H, 0.008 * H, 6, 16), mk(o.collar, 0.85), P.spine, 0, 0.31 * H, 0.004 * H); cl.rotation.x = Math.PI / 2; } }
      if (o.skirt) { const sk = mk(o.skirt, 0.86); sk.side = THREE.DoubleSide; const j = joint(P.hips, 0, 0.06 * H, 0); mesh(skirtGeo(H, 0, 0.062, 0.1, 0.3, 0.03), sk, j); }
      if (o.scarf) { const sm = mk(o.scarf, 0.85); const s = mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 8, 18), sm, P.spine, 0, 0.312 * H, 0.004 * H); s.rotation.x = Math.PI / 2 - 0.15; const t = mesh(new THREE.BoxGeometry(0.02 * H, 0.08 * H, 0.008 * H), sm, P.spine, 0.018 * H, 0.27 * H, 0.05 * H); t.rotation.z = 0.15; }
      // 头发
      if (o.hairStyle === 'long') { const b = mesh(new THREE.SphereGeometry(0.05 * H, 12, 10), hair, P.head, 0, -0.045 * H, -0.032 * H); b.scale.set(1.18, 1.75, 0.72); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.022 * H, 10, 8), hair, P.head, s * 0.05 * H, -0.035 * H, -0.004 * H); l.scale.set(0.7, 2.0, 0.9); } }
      if (o.hairStyle === 'bun') { mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0, 0.05 * H, -0.04 * H); }
      if (o.hairStyle === 'braid') { const br = (P.braid = joint(P.head, 0, -0.012 * H, -0.05 * H)); for (let i = 0; i < 6; i++) { const k = i / 5, bb = mesh(new THREE.SphereGeometry(0.014 * H * (1 - k * 0.3), 10, 8), hair, br, 0, -k * 0.15 * H, -Math.sin(k * Math.PI) * 0.012 * H); bb.scale.set(1, 1.3, 0.9); } }
      if (o.hairStyle !== 'cap' && o.hairStyle !== 'hat') { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.004 * H, 0.05 * H, 0.032 * H); f.scale.set(1.8, 0.48, 1.0); f.rotation.z = -0.12; }          // 刘海、额前的头发
      if (o.glasses) { const gm = mk(0x2a2622, 0.4); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.012 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.02 * H, 0.008 * H, 0.056 * H); r.rotation.y = s * 0.15; } mesh(new THREE.BoxGeometry(0.014 * H, 0.002 * H, 0.002 * H), gm, P.head, 0, 0.01 * H, 0.058 * H); }
      if (o.flatcap) { const cm = mk(o.flatcap, 0.9); const c = mesh(new THREE.SphereGeometry(0.064 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.022 * H, -0.002 * H); c.scale.set(1.0, 0.55, 1.08); c.rotation.x = -0.12; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.044 * H, 0.006 * H, 16, 1, false, -Math.PI / 2, Math.PI), cm, P.head, 0, 0.026 * H, 0.04 * H); br.rotation.x = 0.22; br.scale.set(1, 1, 0.7); }
      if (o.beanie) {          // Lily 的粉色毛线帽：帽身、一圈翻边、顶上一个绒球
        const hm = M(o.beanie, 0.92); hm.userData.inkFg = true; fmGlowable(hm); hm.userData.c0 = hm.color.clone(); SX.hatM = hm; const hg = (P.hat = joint(P.head, 0, 0.006 * H, -0.004 * H)); hg.rotation.x = -0.18;
        const c = mesh(new THREE.SphereGeometry(0.066 * H, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, hg, 0, 0.012 * H, 0); c.scale.set(0.98, 1.05, 1.02);
        const cf = mesh(new THREE.TorusGeometry(0.06 * H, 0.012 * H, 8, 24), hm, hg, 0, 0.02 * H, 0); cf.rotation.x = Math.PI / 2; cf.scale.set(1.0, 1.06, 1);
        mesh(new THREE.SphereGeometry(0.022 * H, 12, 10), hm, hg, 0, 0.083 * H, -0.004 * H);
        P.hatMeshes = []; hg.traverse((m) => { if (m.isMesh) P.hatMeshes.push(m); });
      }
      P.cap = cap; P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'smile'); P.baseY = FM.GY; P.seat = 0; P.tint = 0; P.tintTo = 0; SX.all.push(P); return P;
    };
    // ── 狗 Oscar：一只奶油色的拉布拉多（身子、头、耷拉的耳朵、四条腿、一条会摇的尾巴）
    const fmDog = () => {
      const g = new THREE.Group(), cm = fmGlowable(fmInk(M(0xead6ae, 0.85))), dk = fmInk(M(0x2a211c, 0.5)); cm.userData.c0 = cm.color.clone();
      const D = { root: g, mats: [cm, dk], H: 0.06 }, body = (D.body = joint(g, 0, 0.034, 0));
      mesh(new THREE.SphereGeometry(1, 16, 12), cm, body, 0, 0, 0).scale.set(0.017, 0.016, 0.036);
      mesh(new THREE.SphereGeometry(1, 14, 10), cm, body, 0, 0.004, 0.022).scale.set(0.016, 0.017, 0.016);
      const head = (D.head = joint(body, 0, 0.018, 0.036)); mesh(new THREE.SphereGeometry(0.0135, 14, 10), cm, head, 0, 0.004, 0);
      const sn = mesh(new THREE.SphereGeometry(1, 12, 8), cm, head, 0, -0.002, 0.014); sn.scale.set(0.0075, 0.0065, 0.011);
      mesh(new THREE.SphereGeometry(0.0034, 8, 6), dk, head, 0, 0.0004, 0.0245);
      for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.0018, 6, 5), dk, head, s * 0.0062, 0.0075, 0.0115); const e = mesh(new THREE.SphereGeometry(1, 10, 8), cm, head, s * 0.0125, 0.0015, -0.002); e.scale.set(0.004, 0.011, 0.007); e.rotation.z = s * 0.25; }
      D.legs = []; for (const [x, z] of [[-0.009, 0.024], [0.009, 0.024], [-0.009, -0.024], [0.009, -0.024]]) { const j = joint(g, x, 0.032, z); mesh(new THREE.CylinderGeometry(0.0042, 0.0036, 0.03, 8), cm, j, 0, -0.016, 0); mesh(new THREE.SphereGeometry(0.0045, 8, 6), cm, j, 0, -0.031, 0.002); D.legs.push(j); }
      const tail = (D.tail = joint(body, 0, 0.008, -0.034)); const tm = mesh(new THREE.CylinderGeometry(0.0022, 0.0035, 0.026, 6), cm, tail, 0, 0.012, -0.004); tm.rotation.x = -0.35;
      g.visible = false; g.scale.setScalar(0.001); TH.add(g); D.run = 0; D.sit = 0; D.wag = 0; D.ph = 0; return D;
    };
    // ── 小东西：网球拍、网球、球网；国际象棋盘；扶手椅、落地灯、书
    const FMSTR = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#e4e8d4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,96,80,0.75)'; x.lineWidth = 2; for (let i = 4; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });          // 网球拍的网线
    const fmRacket = () => { const g = new THREE.Group(), fm = fmGlowable(fmInk(M(0x3f5f8a, 0.45))), gm = fmInk(M(0x2a2a2e, 0.6)), sm = fmInk(M(0xffffff, 0.8, { map: FMSTR, side: THREE.DoubleSide })); mesh(new THREE.CylinderGeometry(0.0015, 0.0017, 0.014, 6), gm, g, 0, -0.004, 0); mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.014, 6), fm, g, 0, -0.017, 0);          // 握把（深色）和拍颈
      const hd = joint(g, 0, -0.034, 0); const ring = mesh(new THREE.TorusGeometry(0.0095, 0.0013, 6, 24), fm, hd, 0, 0, 0); ring.scale.set(0.78, 1.12, 1); const st = mesh(new THREE.CircleGeometry(0.009, 20), sm, hd, 0, 0, 0); st.scale.set(0.78, 1.12, 1); g.userData.head = hd; g.userData.mats = [fm]; g.visible = false; return g; };
    const fmChess = () => {          // 一张小矮桌，上面一副国际象棋（为了看得清，棋盘和棋子比实物大一点）
      const g = new THREE.Group(), tex = canvasTex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#5b4636' : '#efe4cf'; x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } x.strokeStyle = '#3c2c20'; x.lineWidth = 8; x.strokeRect(0, 0, w, h); });
      g.add(fmProp([fb(0, 0.036, 0, 0.056, 0.005, 0.044, 0x8a6446), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => fb(sx * 0.022, 0.017, sz * 0.016, 0.005, 0.034, 0.005, 0x6e4e36))], 0.7));
      const bm = fmGlowable(fmInk(M(0xffffff, 0.6, { map: tex }))); SX.boardM = bm; const bd = mesh(new THREE.BoxGeometry(0.042, 0.003, 0.042), bm, g, 0, 0.04, 0);
      const pw = fmInk(M(0xf4efe2, 0.5)), pb = fmInk(M(0x2a2420, 0.45)); fmGlowable(pw); fmGlowable(pb); SX.pieceM = [pw, pb];
      const pawn = lathe([[0.0045, 0], [0.0045, 0.0015], [0.0025, 0.003], [0.0018, 0.0065], [0.0032, 0.0075], [0.0001, 0.0105]], 12), king = lathe([[0.005, 0], [0.005, 0.0018], [0.0028, 0.0036], [0.0022, 0.011], [0.0036, 0.0125], [0.0026, 0.0145], [0.0001, 0.016]], 12);
      SX.pieces = [];
      for (const [i, j, k, wte] of [[1, 6, 0, 1], [3, 6, 0, 1], [4, 7, 1, 1], [2, 1, 0, 0], [4, 1, 0, 0], [3, 0, 1, 0], [5, 2, 0, 0]]) { const p = mesh(k ? king : pawn, wte ? pw : pb, g, -0.0184 + i * 0.00525, 0.0415, -0.0184 + j * 0.00525); p.scale.setScalar(0.8); SX.pieces.push(p); }
      SX.movePiece = SX.pieces[1]; SX.moveFrom = SX.movePiece.position.clone(); SX.moveTo = SX.moveFrom.clone().add(fmV(0, 0, -0.0105));          // Sam 走的那一步：白兵往前两格
      g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); return g;
    };
    const fmReadCorner = () => {          // 读书的角落：一块圆地毯、一把扶手椅、一张小脚凳、一盏落地灯
      const g = new THREE.Group(), rug = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b9a184'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.strokeStyle = '#8e7458'; x.lineWidth = 10; for (const r of [0.44, 0.34]) { x.beginPath(); x.arc(w / 2, h / 2, w * r, 0, 7); x.stroke(); } });
      const rm = new THREE.Mesh(new THREE.CircleGeometry(0.13, 40), envM(0xffffff, 0.95, { map: rug, transparent: true })); rm.rotation.x = -Math.PI / 2; rm.position.set(FMR.rug[0], FM.GY + 0.0012, FMR.rug[1]); rm.scale.set(1.15, 1, 0.8); rm.receiveShadow = true; rm.raycast = () => {}; rm.userData.noFrame = true; g.add(rm);
      { const c = new THREE.Group(); c.position.set(FMR.chair[0], FM.GY, FMR.chair[1]); c.rotation.y = FMR.chairYaw; g.add(c);          // 两人坐的小沙发：妈妈和 Lily 并排坐
        c.add(fmProp([fb(0, 0.022, 0, 0.1, 0.016, 0.054, 0x8a5a4a), fb(0, 0.05, -0.025, 0.1, 0.058, 0.012, 0x8a5a4a), ...[-1, 1].map((s2) => fb(s2 * 0.053, 0.034, 0.0, 0.01, 0.026, 0.054, 0x7e5244)), fb(-0.023, 0.033, 0.003, 0.045, 0.008, 0.044, 0x9a6a58), fb(0.023, 0.033, 0.003, 0.045, 0.008, 0.044, 0x9a6a58), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => fb(sx * 0.046, 0.007, sz * 0.022, 0.006, 0.014, 0.006, 0x4e3626))], 0.85)); }
      { const [lx, lz] = FMR.lamp; g.add(fmProp([fc(lx, FM.GY + 0.002, lz, 0.012, 0.004, 0x3d3a36), fc(lx, FM.GY + 0.06, lz, 0.0016, 0.12, 0x3d3a36)], 0.6));
        const sm = (SX.shadeM = M(0xf1e3c4, 0.8, { emissive: new THREE.Color(0xffc477), emissiveIntensity: 0, side: THREE.DoubleSide })); sm.userData.inkFg = true; SX.lampMesh = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.02, 16, 1, true), sm, g, lx, FM.GY + 0.124, lz);
        SX.lampHalo = glowHalo(0.05, 0xffc070, 0); SX.lampHalo.position.set(lx, FM.GY + 0.118, lz); g.add(SX.lampHalo);
        SX.lampPool = glowPool(0.15, 0xffcf8a, 0.6); SX.lampPool.position.set(FMR.rug[0] - 0.01, FM.GY + 0.0022, FMR.rug[1] - 0.01); SX.lampPool.material.opacity = 0; g.add(SX.lampPool); }
      g.traverse((o) => { if (o.isMesh && !o.isSprite) o.raycast = () => {}; }); return g;
    };
    const fmBook = () => {          // 打开的书：左右两页、一张会翻的书页
      const g = new THREE.Group(), pm = fmGlowable(fmInk(M(0xf6f1e4, 0.85))), cm = fmGlowable(fmInk(M(0x5d6f8c, 0.7))); SX.bookM = [pm, cm];
      for (const s of [-1, 1]) { const h = joint(g, 0, 0, 0); h.rotation.z = s * 0.28; mesh(new THREE.BoxGeometry(0.02, 0.0016, 0.026), cm, h, s * 0.01, -0.0012, 0); mesh(new THREE.BoxGeometry(0.019, 0.002, 0.024), pm, h, s * 0.0095, 0.0004, 0); }
      const pg = (SX.page = joint(g, 0, 0.0012, 0)); mesh(new THREE.BoxGeometry(0.019, 0.0006, 0.024), pm, pg, 0.0095, 0, 0);
      g.visible = false; TH.add(g); return g;
    };
    // ── 进出场、走路、坐
    const fmIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const fmOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const fmPut = (F, x, z, face, d = 0) => { F.root.position.set(x, FM.GY, z); F.mv = null; F.ride = false; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) fmIn(F, d); };
    const fmFace = (F, x, z) => { F.yaw = typeof x === 'number' && z === undefined ? x : Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const fmWalk = (F, pts, dur, d = 0, face = null, o = {}) => { F.ride = false; const P = [F.root.position.clone(), ...pts.map(([x, z]) => fmV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face: face == null ? null : typeof face === 'number' ? face : Math.atan2(face[0] - pts[pts.length - 1][0], face[1] - pts[pts.length - 1][1]), run: !!o.run }; };
    const fmGo = (F, pts, dur, face, d = 0, o = {}) => { const last = pts[pts.length - 1]; if (!F.root.visible || F.pop?.out) { fmPut(F, last[0], last[1], face, d); return; } fmWalk(F, pts, dur, d, face, o); };
    // ── 亮：常亮（暖光）、脉冲；照片里定住的人淡一点（像印出来的照片），活过来时颜色回来
    const fmPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const fmGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const fmMats = (F) => (F.mats || []).filter((m) => !m.userData.isFace);
    const fmFreeze = (F, on = true) => { F.frozen = on; F.tintTo = on ? 1 : 0; if (on) { F.pz = { ...(F.pz || {}) }; } };
    const fmAlive = (F) => { fmFreeze(F, false); fmPulse(fmMats(F), 0, 0.7, 0.8); };
    // ── 取景（全课一个）
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), FM.DIR);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), FM.DIR); };
    // ── 位置（TH 坐标：x 向右，z 朝镜头）
    const FMP = {          // 照片里的位置
      dad: [-0.125, -0.17], grandma: [-0.06, -0.225], grandpa: [0.01, -0.23], mum: [0.08, -0.215], lily: [0.055, -0.165],          // 挨着站，像课本那张全家福：爸爸单膝跪着、Sam 在他膝上，Lily 在妈妈身前
      gmBehind: [-0.16, -0.205], gpBehind: [-0.088, -0.207], dog: [-0.025, -0.19],
      // 第 3 段：三个孙辈站到爷爷奶奶跟前
      gm3: [-0.045, -0.212], gp3: [0.02, -0.212], sam3: [-0.067, -0.19], lily3: [-0.012, -0.19], lucy3: [0.054, -0.19], dad3: [-0.15, -0.24], mum3: [0.135, -0.245], dog3: [-0.15, -0.13],
    };
    const FMO = { lilyHi: [0.0, 0.1], lilyAside: [0.29, 0.06], dadT: [0.41, -0.1], lilyT: [0.28, 0.09], net: [0.345, -0.005], chess: [-0.14, -0.1], lucyFrom: [0.52, 0.12] };
    const FMR = { chair: [0.34, -0.005], chairYaw: -0.5, lamp: [0.43, -0.08], rug: [0.33, 0.012] };
    const fmSeat = (sx) => { const c = Math.cos(FMR.chairYaw), s2 = Math.sin(FMR.chairYaw), lx = sx, lz = 0.006; return [FMR.chair[0] + lx * c + lz * s2, FMR.chair[1] - lx * s2 + lz * c]; };          // 沙发上左右两个座位（世界坐标）
    const buildMore = () => {
      frameBox('stage', 0.05, 0.15, -0.06, 0.81, 0.28, 0.36, TH); frameBox('stageC', 0.05, 0.155, 0.0, 0.81, 0.3, 0.5, TH);          // 左边让出控制卡的位置；框边的戏在相框右边
      const pc = (SX.pc = {});
      pc.lawn = piece(fmLawn(), 0, 0, false);
      pc.inGround = piece(fmInGround(), 0, 0, false); pc.hills = piece(fmHills(), 0, 0, false); pc.cottage = piece(fmCottage(), 0, 0, false);
      pc.frame = piece(fmFrame(), 0, 0, false);
      pc.chess = piece((() => { const o = new THREE.Group(), c = fmChess(); c.position.set(FMO.chess[0], FM.GY, FMO.chess[1]); o.add(c); return o; })(), 0, 0, false);
      pc.read = piece(fmReadCorner(), 0, 0, false);
      pc.net = piece((() => { const o = new THREE.Group(), [nx, nz] = FMO.net, a = Math.atan2(FMO.lilyT[0] - FMO.dadT[0], FMO.lilyT[1] - FMO.dadT[1]) + Math.PI / 2, n = new THREE.Group(); n.position.set(nx, FM.GY, nz); n.rotation.y = a; o.add(n);
        n.add(fmProp([fc(-0.055, 0.02, 0, 0.0018, 0.04, 0x3d4048), fc(0.055, 0.02, 0, 0.0018, 0.04, 0x3d4048), fb(0, 0.037, 0, 0.11, 0.004, 0.002, 0xf2f0ea)], 0.6));
        const nt = canvasTex(128, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(40,44,52,0.85)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
        const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.024), new THREE.MeshStandardMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.3 })); nm.position.set(0, 0.023, 0); nm.raycast = () => {}; nm.userData.noFrame = true; nm.userData.noOutline = true; n.add(nm);
        SX.netG = n; return o; })(), 0, 0, false);
      // 人：Lily（粉帽子）、爸爸 Fred、弟弟 Sam、妈妈 Jane、爷爷 Jack、奶奶 Sarah；堂（表）姐妹 Lucy
      SX.lily = fmPerson({ H: 0.118, girl: true, headK: 1.32, kind: 'kid', top: 0xe8dcc6, pants: 0x3d3f4f, shoe: 0x5a3e2c, hair: 0x9a6a3e, hairStyle: 'long', beanie: 0xe8799a, face: 'smile' });
      SX.dad = fmPerson({ H: 0.156, top: 0xdedad2, coat: 0x34405a, collar: 0xe3e0d8, pants: 0x3a3f4a, shoe: 0x3a2c22, hair: 0x3b2a1e, face: 'smile' });
      SX.sam = fmPerson({ H: 0.09, headK: 1.45, kind: 'kid', top: 0x6c86a8, pants: 0x3c4352, shoe: 0x6a4a32, hair: 0x7a5234, scarf: 0x2f3a56, face: 'smile' });
      SX.mum = fmPerson({ H: 0.148, girl: true, top: 0xf0e8d8, pants: 0x3b4150, shoe: 0x6b4a32, hair: 0xb88a5a, hairStyle: 'long', face: 'smile' });
      SX.gp = fmPerson({ H: 0.15, top: 0xe6e2da, coat: 0x7a6e5e, pants: 0x4a4740, shoe: 0x2e2620, hair: 0xd8d6d0, hairStyle: 'cap', flatcap: 0x6e6658, face: 'smile' });
      SX.gm = fmPerson({ H: 0.142, girl: true, top: 0xe8e2d8, coat: 0x8a7e94, pants: 0x4a4650, skirt: 0x5e5a66, shoe: 0x3a2e28, hair: 0xd9d6d0, hairStyle: 'bun', face: 'smile' });
      SX.lucy = fmPerson({ H: 0.116, girl: true, headK: 1.32, kind: 'kid', top: 0x7f9a74, pants: 0x3d3f4f, shoe: 0x5a3e2c, hair: 0x3a2418, hairStyle: 'braid', face: 'smile' });
      SX.fam = [SX.dad, SX.sam, SX.mum, SX.gp, SX.gm, SX.lily]; SX.kids = [SX.sam, SX.lily, SX.lucy];
      SX.dog = fmDog();
      SX.racketD = fmRacket(); SX.racketL = fmRacket(); TH.add(SX.racketD); TH.add(SX.racketL); SX.racketD.userData.F = SX.dad; SX.racketL.userData.F = SX.lily; for (const r of [SX.racketD, SX.racketL]) { r.scale.setScalar(0.001); r.userData.k = 0; r.userData.want = 0; }
      SX.racketL.scale.multiplyScalar(1); SX.ball = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 12, 10), fmGlowable(fmInk(M(0xd9e45a, 0.6)))); SX.ball.visible = false; SX.ball.raycast = () => {}; TH.add(SX.ball);
      SX.book = fmBook();
      // 眨眼：照引擎画脸的样子，一只眼弯成笑眼、一只睁着（只有这一课用）
      FACE_TEX.wink = canvasTex(256, 216, (x) => {          // 眨眼要在小尺寸下也看得清：闭着的那只眼画成又粗又弯的笑眼，睁着的那只画大、带高光，眉毛一高一低，嘴咧开笑
        x.clearRect(0, 0, 256, 216); x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#2b1d18', lip = '#8e3b30', EX = 32, EY = 90;
        for (const sx of [-1, 1]) { const gg = x.createRadialGradient(128 + sx * 46, 124, 1, 128 + sx * 46, 124, 19); gg.addColorStop(0, 'rgba(226,100,100,0.7)'); gg.addColorStop(1, 'rgba(226,100,100,0)'); x.fillStyle = gg; x.fillRect(128 + sx * 46 - 20, 104, 40, 40); }
        x.fillStyle = ink; x.beginPath(); x.ellipse(128 - EX, EY, 10, 13, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(128 - EX + 3, EY - 5, 3.4, 0, 7); x.fill();
        x.strokeStyle = ink; x.lineWidth = 10; x.beginPath(); x.arc(128 + EX, EY + 9, 15, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
        x.lineWidth = 6; x.beginPath(); x.moveTo(128 - EX - 14, 56); x.lineTo(128 - EX + 14, 52); x.stroke(); x.beginPath(); x.moveTo(128 + EX - 14, 66); x.lineTo(128 + EX + 14, 60); x.stroke();
        x.fillStyle = lip; x.beginPath(); x.moveTo(104, 142); x.quadraticCurveTo(128, 190, 152, 142); x.closePath(); x.fill(); x.fillStyle = '#e08a80'; x.beginPath(); x.ellipse(128, 165, 11, 5, 0, 0, 7); x.fill();
      });
      // 颜色槽：bal = Lily；chopin = 爸爸；folk = 爷爷奶奶
      ACT.bal.mats.push(...fmMats(SX.lily)); ACT.chopin.mats.push(...fmMats(SX.dad)); ACT.folk.mats.push(...fmMats(SX.gp), ...fmMats(SX.gm));
      // 点画面：人和几样东西用真实表面判前后（挡在前面的先点到）
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && !m.userData.noOutline && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); ray(SX.dog.root); ray(SX.racketD); ray(SX.racketL); for (const k of ['chess', 'cottage']) ray(SX.pc[k].g); ray(SX.netG);
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const FMTO = { nightLampTo: 0, rallyOn: 0, readOn: 0, chessK: 0, wink: 0 };
    const fmReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, rally: null, readT: null, chessT: null, dogRun: null, hugK: 0, snap: null }, FMTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.armT = null; F.legs = null; F.tilt = 0; F.rate = 0; if (hard) { F.ride = false; F.seat = 0; F.seatK = 0; F.tint = F.tintTo = 0; F.frozen = false; } }
      for (const r of [SX.racketD, SX.racketL]) { r.userData.want = 0; if (hard) { r.userData.k = 0; r.visible = false; r.scale.setScalar(0.001); } }
      SX.ball.visible = false; SX.book.visible = false; SX.bookOn = 0;
      if (hard) { SX.lamp = 0; SX.movePiece.position.copy(SX.moveFrom); SX.dog.root.visible = false; SX.dog.root.scale.setScalar(0.001); SX.dog.pop = null; SX.dog.mv = null; SX.dog.sit = 0; SX.dog.run = 0; }
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.mv = null; F.yaw = null; F.ride = false; poseSet(F, {}); setFace(F, 'smile'); F.lookTo = 0; }
      SX.pops.clear(); fmReset(true); SX.on = CUR; SX.fwd = false; const G = SX.dog; G.root.visible = false; G.root.scale.setScalar(0.001); G.pop = null; G.mv = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 不换地方：七个布景一直在台上
    const FMALL = ['lawn', 'inGround', 'hills', 'cottage', 'frame'];
    const KEEP = { p1: ['lawn'], p2: FMALL, p3: FMALL };
    const sceneTo = (key) => {          // 换段：同一个地方，世界不清空；顺着读到下一段时，人都留在原地
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key;
      if (!fwd) { let n = 0; for (const F of SX.all) { if (F.root.visible) fmOut(F, Math.min(0.5, 0.05 * n++)); else fmOut(F); } if (SX.dog.root.visible) SX.dog.pop = { t: 0, out: true }; }
      SX.vz = null; SX.fwd = fwd;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const fmFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = fmFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const fmStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const fmTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) * (F.seatK || F.ride || F.pk?.kneel > 0.5 ? 0.72 : 1) + dy, 0);
    const fmAt = (x, y, z) => () => fmV(x, y, z);
    // ── 声音：网球击球的一声“啵”（只在打网球那几拍）
    const fmSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.01;
      if (kind === 'pock') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(240, t0 + 0.05); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.1); }
    };
    // ── 照片：一家人各回各的位置、摆好拍照的姿势
    const fmPose = {
      dad: () => { poseSet(SX.dad, { kneel: 1 }); SX.dad.armT = [{ i: 0, at: () => fmSamWaist(-1), w: 0.9, cond: () => SX.sam.rideK > 0.6 }, { i: 1, at: () => fmSamWaist(1), w: 0.6, cond: () => SX.sam.rideK > 0.6 }]; },
      sam: () => { poseSet(SX.sam, {}); SX.sam.ride = true; SX.sam.legs = 'dangle'; SX.sam.mv = null; },
      mum: () => { poseSet(SX.mum, {}); SX.mum.armT = [{ i: 0, at: () => fmShoulder(SX.lily, 1), w: 0.85, cond: fmLilyHome }]; },
      gp: () => { poseSet(SX.gp, { hold: 0.25 }); }, gm: () => { poseSet(SX.gm, { hold: 0.35 }); }, lily: () => { poseSet(SX.lily, {}); },
    };
    const fmLilyHome = () => { const L = SX.lily; return SX.lilyHome && !L.mv && L.root.visible && Math.hypot(L.root.position.x - FMP.lily[0], L.root.position.z - FMP.lily[1]) < 0.02; };
    const fmFaceCam = 0;          // 照片里的人朝镜头
    const fmHome = (F, x, z, d = 0, dur = 0.9) => { const [ax, az] = F.root.position.x !== undefined ? [F.root.position.x, F.root.position.z] : [x, z]; const out = az > FR.z - 0.005; fmGo(F, out ? [[THREE.MathUtils.clamp(fmL(ax, x, 0.35), -0.15, 0.15), FR.z + 0.05], [x, z]] : [[x, z]], dur, fmFaceCam, d); };          // 回照片里的位置（在框外的先走到框口再进去）
    const fmPhoto0 = (alive = false, withLily = true) => {          // 第 1、2 段开头的照片：爸爸单膝跪着、Sam 坐在他膝上，爷爷奶奶站在后面，妈妈和 Lily 在右边
      const p = FMP, pl = [[SX.dad, p.dad, 0.18], [SX.gm, p.grandma, 0.05], [SX.gp, p.grandpa, -0.05], [SX.mum, p.mum, -0.12], ...(withLily ? [[SX.lily, p.lily, -0.1]] : [])];
      pl.forEach(([F, [x, z], yaw], i) => { fmPut(F, x, z, yaw, alive ? 0.1 + i * 0.08 : 0); });
      SX.lilyHome = withLily; for (const k of ['dad', 'gp', 'gm', 'mum', ...(withLily ? ['lily'] : [])]) fmPose[k](); fmSamOn(alive ? 0.4 : 0);
    };
    const fmSamOn = (d = 0) => { const F = SX.sam; fmPose.sam(); F.root.visible = true; if (!F.pop || F.pop.out) { F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); } F.root.rotation.y = 0.15; F.yaw = null; };
    const fmMouth = (F, s) => { F.root.updateMatrixWorld(true); return toTH(F.head, s * 0.05 * F.H, -0.03 * F.H, 0.05 * F.H); };          // 说悄悄话：手拢在嘴边
    const fmShoulder = (F, i) => { F.root.updateMatrixWorld(true); return toTH(F.sh[i], 0, 0.01 * F.H, 0); };
    const fmSamWaist = (s) => { const F = SX.sam; F.root.updateMatrixWorld(true); return toTH(F.spine, s * 0.06 * F.H, 0.12 * F.H, 0.02 * F.H); };
    const fmHug = (F, sx = 0, y = 0.25, zf = 0.07) => { F.root.updateMatrixWorld(true); return toTH(F.spine, sx * F.H, y * F.H, zf * F.H); };          // 孩子胸前（身子坐标，单位是他的身高）：爷爷奶奶的手臂从身后弯过来，手搭在这里
    const fmKnee = () => { const D = SX.dad; D.root.updateMatrixWorld(true); const a = toTH(D.thigh[0], 0, 0, 0), b = toTH(D.shin[0], 0, 0, 0); return a.lerp(b, 0.62).add(fmV(0, 0.03 * D.H, 0)); };
    const fmFreezeAll = (except = []) => { for (const F of SX.fam) if (!except.includes(F)) fmFreeze(F, true); };
    const PX = {
      p1: {
        anchors: { bal: (t) => (/family/.test(t || '') ? fmV(0, 0.27, -0.2) : /photo/.test(t || '') ? fmV(0, 0.31, FR.z) : fmTop(SX.lily, 0.035)) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); rise(SX.pc.lawn, 0.1); rise(SX.pc.frame, 0.45); SX.photoOn = false; for (const k of ['inGround', 'hills', 'cottage']) sink(SX.pc[k], 0); const P = SX.lily; fmPut(P, ...FMO.lilyHi, 0, 0.35); poseSet(P, { wave: 1 }); setFace(P, 'joy'); look('bal', () => fmTop(P, -0.05), { ang: 0.3, I: 0.9 }); } },          // Hi：书页上铺开一片草地，Lily 站在中间朝我们挥手
          { at: 1, run: () => { const P = SX.lily; poseSet(P, {}); setFace(P, 'smile'); } },          // I’m Lily
          { at: 3, run: () => { rise(SX.pc.inGround, 0); rise(SX.pc.hills, 0.35); rise(SX.pc.cottage, 0.6); look('bal', () => fmV(0, 0.06, -0.35), { ang: 0.5, I: 0.7 }); } },          // from Ireland：后面长出爱尔兰的乡间：绿山、石墙、白墙小屋
          { at: 6, run: () => { fmPhoto0(true, false); for (const F of SX.fam) if (F !== SX.lily) setFace(F, 'joy'); poseSet(SX.gp, { wave: 1 }); poseSet(SX.gm, { wave: 0.8 }); const P = SX.lily; poseSet(P, { ask: 1 }); setFace(P, 'joy'); look('bal', () => fmV(-0.02, 0.1, -0.18), { ang: 0.6, I: 0.7 }); } },          // I love my big family：一家人在她身后站进来，笑着挥手；Lily 张开双手（就是他们）
          { at: 10, run: () => { SX.snap = 0; SX.photoOn = true; fmFreezeAll([SX.lily]); for (const F of SX.fam) if (F !== SX.lily) setFace(F, 'smile'); fmPose.gp(); fmPose.gm(); const P = SX.lily; poseSet(P, {}); fmWalk(P, [FMO.lilyAside], 0.7, 0, -0.5); setFace(P, 'smile'); } },          // Here’s a photo of us：相框从草地上立起来，一家人定成一张照片；Lily 让到右边
          { at: 12, run: () => { const P = SX.lily; P.pointI = 0; P.pointT = fmV(0.0, 0.14, FR.z); poseSet(P, { point: 1 }); look('bal', () => fmV(0, 0.14, FR.z), { ang: 0.7, I: 0.6 }); } },          // photo：她指着照片
          { at: 15, run: () => { const P = SX.lily; poseSet(P, {}); fmWalk(P, [[0.15, 0.0], FMP.lily], 0.75, 0, -0.1, { run: true }); SX.lilyIn = 0.85; look('bal', () => fmTop(SX.lily, -0.04), { ang: 0.3, I: 0.9 }); } },          // I’m the one：她小跑着跨进相框，站回自己的位置
          { at: 20, run: () => { fmPulse([SX.hatM], 0, 1.2, 1.6); } },          // the pink hat：粉帽子亮一下
        ],
        tableau: Array(4).fill(() => {}),
      },
      p2: {
        anchors: { chopin: (t) => (/tennis/.test(t || '') ? fmV(0.345, 0.2, -0.005) : fmTop(SX.dad, 0.035)), bal: () => fmV(FMR.chair[0] - 0.04, 0.2, FMR.chair[1] + 0.02), folk: () => fmV(-0.12, 0.27, -0.2) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); for (const k of FMALL) rise(SX.pc[k], 0); if (!SX.fwd || !SX.lily.root.visible) { fmPhoto0(false); } SX.lilyHome = true; fmFreezeAll(); look('chopin', () => fmTop(SX.dad, -0.05), { ang: 0.32, I: 0.9 }); fmPulse(fmMats(SX.dad), 0.2, 1, 1.2); } },          // This is my dad：照片里的爸爸亮起来
          { at: 3, run: () => { fmAlive(SX.dad); setFace(SX.dad, 'smile'); SX.dad.lookTo = 0.0; } },          // dad：他活过来，冲我们笑
          { at: 7, run: () => { const D = SX.dad; setFace(D, 'proud'); poseSet(D, { kneel: 1, up: 0.25 }); fmPulse(fmMats(D), 0, 0.6, 1.0); } },          // handsome：他挺起身子、抬起下巴
          { at: 8, run: () => { const D = SX.dad, K = SX.sam, L = SX.lily; fmAlive(K); K.ride = false; K.legs = null; fmWalk(K, [[FMP.dad[0] - 0.04, FMP.dad[1] + 0.04]], 0.35, 0, 0.2); SX.samDown = 0.6; D.armT = null; poseSet(D, {}); setFace(D, 'smile'); fmWalk(D, [[-0.11, -0.035], [0.25, -0.035], FMO.dadT], 0.8, 0.2, Math.atan2(FMO.lilyT[0] - FMO.dadT[0], FMO.lilyT[1] - FMO.dadT[1]), { run: true }); SX.racketD.userData.want = 1; rise(SX.pc.net, 0.3); fmAlive(L); SX.lilyHome = false; fmWalk(L, [[0.15, 0.0], FMO.lilyT], 0.75, 0.15, Math.atan2(FMO.dadT[0] - FMO.lilyT[0], FMO.dadT[1] - FMO.lilyT[1]), { run: true }); SX.racketL.userData.want = 1; setFace(L, 'joy'); SX.rally = { t: -0.95, n: -1 }; look('chopin', () => fmV(0.345, 0.08, -0.005), { ang: 0.5, I: 0.85 }); } },          // He often plays tennis with me：Sam 从膝上跳下来；爸爸和 Lily 走出相框，手里各一只球拍，一拍接一拍地打（often：一遍又一遍）
          { at: 9, run: () => {} },          // often：一拍接一拍（见上一拍）
          { at: 10, run: () => {} },          // plays tennis
          { at: 14, run: () => { if (SX.rally) SX.rally.stop = true; look('chopin', () => fmTop(SX.sam, -0.03), { ang: 0.35, I: 0.85 }); } },          // My little brother：这一拍打完，两人回到照片里
          { at: 17, run: () => { const K = SX.sam; fmWalk(K, [[FMP.dad[0] - 0.035, FMP.dad[1] + 0.04]], 0.3, 0.2, 0.2); SX.samUp = 0.65; } },          // Sam, is on his knee：Sam 爬回爸爸的膝上坐好
          { at: 22, run: () => { fmFreeze(SX.dad, true); rise(SX.pc.chess, 0); look('chopin', () => fmV(FMO.chess[0], 0.06, FMO.chess[1]), { ang: 0.35, I: 0.9 }); } },          // Sam is seven：他面前长出一张小矮桌，上面一副国际象棋
          { at: 25, run: () => { const K = SX.sam; poseSet(K, { think: 1, lean: 0.4 }); setFace(K, 'focus'); } },          // and he：他托着腮，盯着棋盘想
          { at: 28, run: () => { const K = SX.sam; poseSet(K, { lean: 0.5 }); K.armT = [{ i: 1, at: () => toTH(SX.movePiece, 0, 0.012, 0), w: 1 }]; SX.chessT = 0; setFace(K, 'joy'); } },          // likes chess：伸手走了一步，笑了
          { at: 30, run: () => { const K = SX.sam; K.armT = null; poseSet(K, {}); setFace(K, 'smile'); fmFreeze(K, true); sink(SX.pc.chess, 0.1); SX.lilyHome = true; fmPose.mum(); look('bal', () => fmTop(SX.mum, -0.05), { ang: 0.32, I: 0.9 }); fmPulse(fmMats(SX.mum), 0.2, 1, 1.2); } },          // This is my mum：棋桌收回去；照片里的妈妈亮起来
          { at: 33, run: () => { fmAlive(SX.mum); setFace(SX.mum, 'smile'); } },          // mum：她活过来
          { at: 38, run: () => { const U = SX.mum; U.armT = [{ i: 0, at: () => fmShoulder(SX.lily, 1), w: 1 }]; poseSet(U, { bow: 0.25 }); U.lookTo = -0.3; setFace(U, 'joy'); } },          // kind：她低头看着 Lily，手轻轻搭在她肩上
          { at: 39, run: () => { const U = SX.mum, L = SX.lily; mood('night', 1.1); U.armT = null; poseSet(U, {}); U.lookTo = 0; fmAlive(L); SX.lilyHome = false; rise(SX.pc.read, 0); const sU = fmSeat(0.024), sL = fmSeat(-0.024); fmWalk(U, [[0.15, -0.02], [sU[0] + 0.03 * Math.sin(FMR.chairYaw), sU[1] + 0.03 * Math.cos(FMR.chairYaw)], sU], 0.95, 0.05, FMR.chairYaw); fmWalk(L, [[0.12, 0.02], [sL[0] + 0.035 * Math.sin(FMR.chairYaw), sL[1] + 0.035 * Math.cos(FMR.chairYaw)], sL], 0.95, 0.12, FMR.chairYaw); SX.sitAt = 1.1; look('bal', () => fmV(FMR.chair[0] - 0.01, 0.06, FMR.chair[1] + 0.02), { ang: 0.45, I: 0.9 }); } },          // She always reads with me at night：天黑下来；妈妈和 Lily 走到框边的小沙发上并排坐下
          { at: 41, run: () => { SX.lampTo = 1; SX.readOn = 1; } },          // reads：台灯亮了，书一页一页翻过去（always：每天晚上都这样）
          { at: 46, run: () => { mood('day', 0.9); SX.readOn = 0; SX.lampTo = 0; SX.bookOn = 0; const U = SX.mum, L = SX.lily; U.legs = null; L.legs = null; U.seat = 0; L.seat = 0; poseSet(U, {}); poseSet(L, {}); fmHome(U, ...FMP.mum, 0.35, 1.0); fmHome(L, ...FMP.lily, 0.45, 1.0); sink(SX.pc.read, 1.2); SX.backHome = 1.5; look('folk', () => fmV(-0.01, 0.16, -0.245), { ang: 0.4, I: 0.9 }); fmPulse([...fmMats(SX.gp), ...fmMats(SX.gm)], 0.2, 1, 1.2); } },          // These are my grandparents：天亮回来；两人回到照片里；爷爷奶奶亮起来
          { at: 49, run: () => { fmAlive(SX.gp); fmAlive(SX.gm); setFace(SX.gp, 'joy'); setFace(SX.gm, 'joy'); } },          // grandparents：两人活过来
          { at: 50, run: () => { poseSet(SX.gp, { wave: 1 }); fmPulse(fmMats(SX.gp), 0, 0.8, 0.8); } },          // Jack：爷爷挥挥手
          { at: 52, run: () => { poseSet(SX.gp, { hold: 0.25 }); poseSet(SX.gm, { wave: 1 }); fmPulse(fmMats(SX.gm), 0, 0.8, 0.8); } },          // Sarah：奶奶挥挥手
          { at: 53, run: () => { poseSet(SX.gm, {}); poseSet(SX.gp, {}); fmWalk(SX.gm, [FMP.gmBehind], 0.6, 0, 0.25); fmWalk(SX.gp, [FMP.gpBehind], 0.75, 0, -0.2); SX.handsOn = 0.8; look('folk', () => fmV(-0.12, 0.12, -0.18), { ang: 0.4, I: 0.9 }); } },          // They’re my dad’s parents：爷爷奶奶走到跪着的爸爸身后
          { at: 55, run: () => { fmAlive(SX.dad); SX.dad.lookTo = 0; poseSet(SX.dad, { kneel: 1, up: 0.3 }); setFace(SX.dad, 'joy'); } },          // dad’s：手搭上他的肩，爸爸抬头笑（他是他们的儿子）
          { at: 58, run: () => { const G = SX.dog; G.root.visible = true; G.root.position.set(FMH.door[0], FM.GY, FMH.door[1] + 0.005); G.root.rotation.y = Math.PI; G.root.scale.setScalar(0.001); G.pop = { t: 0, out: false }; G.mv = { P: [fmV(FMH.door[0], 0, FMH.door[1] + 0.005), fmV(0.04, 0, -0.29), fmV(...[FMP.dog[0], 0, FMP.dog[1]])], t: -0.25, dur: 0.95 }; G.sit = 0; look('folk', () => fmV(FMP.dog[0], 0.04, FMP.dog[1]), { ang: 0.4, I: 0.9 }); } },          // They have a dog：狗从小屋门口跑出来，跑到爷爷脚边
          { at: 62, run: () => { const G = SX.dog; G.sitTo = 1; G.wagOn = 1; SX.gp.armT = [{ i: 1, at: () => toTH(SX.dog.head, 0, 0.012, 0), w: 1 }]; poseSet(SX.gp, { bow: 0.5, lean: 0.5, crouch: 0.25 }); SX.gp.lookTo = 0.4; } },          // His name is Oscar：它坐下、摇尾巴，爷爷弯腰摸摸它的头
        ],
        tableau: Array(12).fill(() => {}),
      },
      p3: {
        anchors: { folk: (t) => (/same/.test(t || '') ? fmV(0.0, 0.27, -0.22) : fmV(0.005, 0.26, -0.23)), bal: (t) => (/Lucy/.test(t || '') ? fmTop(SX.lucy, 0.035) : fmTop(SX.lily, 0.04)) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); for (const k of FMALL) rise(SX.pc[k], 0); const cont = SX.fwd && SX.gp.root.visible; const p = FMP;
              if (!cont) { fmPut(SX.dad, ...p.dad3, 0.12); fmPut(SX.mum, ...p.mum3, -0.12); fmPut(SX.gm, ...p.gm3, 0.08); fmPut(SX.gp, ...p.gp3, -0.08); fmPut(SX.sam, -0.1, -0.1, 0.1); fmPut(SX.lily, 0.15, -0.125, -0.1); const G = SX.dog; G.root.visible = true; G.root.scale.setScalar(1); G.pop = null; G.root.position.set(p.dog3[0], FM.GY, p.dog3[1]); G.root.rotation.y = 0.3; G.mv = null; G.sit = G.sitTo = 1; }
              else { const K = SX.sam; K.ride = false; K.legs = null; fmWalk(K, [[-0.1, -0.1]], 0.3, 0, 0.1); fmWalk(SX.dad, [p.dad3], 0.6, 0.2, 0.12); fmWalk(SX.gm, [p.gm3], 0.8, 0.1, 0.08); fmWalk(SX.gp, [p.gp3], 0.8, 0.1, -0.08); fmWalk(SX.mum, [p.mum3], 0.6, 0.2, -0.12); fmWalk(SX.lily, [[0.15, -0.125]], 0.5, 0.2, -0.1); const G = SX.dog; G.mv = { P: [G.root.position.clone().setY(0), fmV(-0.1, 0, -0.15), fmV(p.dog3[0], 0, p.dog3[1])], t: -0.3, dur: 0.7 }; G.sit = 0; G.sitTo = 1; }
              for (const F of SX.fam) { fmFreeze(F, false); F.armT = null; F.legs = null; F.ride = false; F.lookTo = 0; poseSet(F, {}); setFace(F, 'smile'); } SX.lilyHome = false; SX.dog.wagOn = 0;
              look('folk', () => fmV(0.005, 0.13, -0.235), { ang: 0.45, I: 0.9 }); } },          // My grandparents：一家人都活过来，爷爷奶奶走到照片中间
          { at: 3, run: () => { fmPulse([...fmMats(SX.sam), ...fmMats(SX.lily)], 0, 0.6, 1.0); } },          // three grandchildren
          { at: 5, run: () => { fmGo(SX.sam, [FMP.sam3], 0.45, 0, 0, { run: true }); setFace(SX.sam, 'joy'); look('bal', () => fmTop(SX.sam, -0.03), { ang: 0.3, I: 0.85 }); } },          // Sam：Sam 跑到爷爷奶奶跟前
          { at: 6, run: () => { const C = SX.lucy; fmPut(C, ...FMO.lucyFrom, -Math.PI / 2 - 0.4, 0); fmWalk(C, [[0.2, 0.01], [0.1, -0.09], FMP.lucy3], 1.05, 0.15, 0, { run: true }); setFace(C, 'joy'); look('bal', () => fmTop(SX.lucy, -0.03), { ang: 0.3, I: 0.85 }); } },          // my cousin Lucy：Lucy 从外面跑进来，跨进相框（她原来不在照片里）
          { at: 10, run: () => { fmGo(SX.lily, [[0.07, -0.13], FMP.lily3], 0.5, 0); setFace(SX.lily, 'joy'); look('bal', () => fmTop(SX.lily, -0.03), { ang: 0.3, I: 0.85 }); } },          // and me：Lily 站到中间
          { at: 11, run: () => { for (const F of [SX.gm, SX.gp]) { poseSet(F, { bow: 0.55, lean: 0.75, crouch: 0.2 }); } fmFace(SX.gm, 0.75); fmFace(SX.gp, -0.75); SX.gm.lookTo = 0.2; SX.gp.lookTo = -0.2; SX.gm.armT = [{ i: 1, at: () => fmMouth(SX.gm, 1), w: 1 }]; SX.gp.armT = [{ i: 0, at: () => fmMouth(SX.gp, -1), w: 1 }]; SX.lily.lookTo = 0; setFace(SX.lily, 'listen'); look('folk', () => fmTop(SX.lily, -0.02), { ang: 0.3, I: 0.9 }); } },          // They often say：爷爷奶奶一起弯下腰，凑到 Lily 耳边说悄悄话
          { at: 14, run: () => { setFace(SX.lily, 'joy'); fmPulse([SX.hatM, ...fmMats(SX.lily)], 0, 1, 1.4); poseSet(SX.lily, { up: 0.3 }); } },          // I’m their favourite grandchild：她乐得仰起头
          { at: 18, run: () => {} },          // but：悄悄话还没说完，Lily 还乐着（点 I’m their favourite grandchild 的词停在 but 之后 0.9 秒，要还看得到这一幕）；到下一句 they 才转向 Sam 和 Lucy
          { at: 21, run: () => { poseSet(SX.lily, {}); setFace(SX.lily, 'listen'); poseSet(SX.gm, { bow: 0.55, lean: 0.75, crouch: 0.2 }); poseSet(SX.gp, { bow: 0.55, lean: 0.75, crouch: 0.2 }); fmFace(SX.gm, -0.75); fmFace(SX.gp, 0.75); SX.gm.lookTo = -0.2; SX.gp.lookTo = 0.2; SX.gm.armT = [{ i: 0, at: () => fmMouth(SX.gm, -1), w: 1 }]; SX.gp.armT = [{ i: 1, at: () => fmMouth(SX.gp, 1), w: 1 }]; setFace(SX.sam, 'joy'); setFace(SX.lucy, 'joy'); fmPulse([...fmMats(SX.sam), ...fmMats(SX.lucy)], 0.15, 0.8, 1.0); look('folk', () => fmV(0, 0.1, -0.2), { ang: 0.5, I: 0.85 }); } },          // they say the same thing：奶奶转向 Sam、爷爷转向 Lucy，同样弯腰说悄悄话
          { at: 27, run: () => { const gm = SX.gm, gp = SX.gp;          // all of us：爷爷奶奶弯下腰，手臂从身后绕过来搂住身前的孩子们；孩子靠在他们身前；Lily 转过来冲我们眨眼
              fmFace(gm, 0); fmFace(gp, 0); for (const F of [gm, gp, ...SX.kids]) F.rate = 10; for (const F of [gm, gp]) { F.lookTo = 0; poseSet(F, { lean: 0.8, crouch: 0.3, bow: 0.35 }); setFace(F, 'joy'); }
              for (const K of SX.kids) { poseSet(K, { back: 0.7 }); setFace(K, 'joy'); }
              SX.sam.tilt = -0.18; SX.lucy.tilt = 0.18; SX.lily.tilt = 0;
              SX.hp ??= { a: [{ F: 'gm', i: 0, K: 'sam', tg: [-0.06, 0.27, 0.09], pole: [-1.5, -1, 0.5] }, { F: 'gm', i: 1, K: 'lily', tg: [-0.06, 0.27, 0.09], pole: [0.5, -1, 0.5] }, { F: 'gp', i: 0, K: 'lily', tg: [0.06, 0.27, 0.07], pole: [-0.5, -1, 0.5] }, { F: 'gp', i: 1, K: 'lucy', tg: [-0.06, 0.27, 0.09], pole: [0.5, -1, 0.5] }] };
              for (const F of [gm, gp]) F.armT = SX.hp.a.filter((a) => SX[a.F] === F).map((a) => ({ i: a.i, at: () => fmHug(SX[a.K], ...a.tg), pole: fmV(...a.pole), w: 1, r: 10 }));
              setFace(SX.dad, 'joy'); setFace(SX.mum, 'joy'); SX.wink = 1; look('folk', () => fmV(0, 0.12, -0.21), { ang: 0.55, I: 0.9 }); } },
        ],
        tableau: Array(2).fill(() => {}),
      },
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt; fmFitBack();
      { const F = SX.farTo || { slab: 1, hills: 1, cottage: 1 }, K = (SX.farK ??= { slab: 1, hills: 1, cottage: 1 }); for (const k in F) K[k] = damp(K[k], F[k], 5, dtR);          // 远景越过相框露出来的，慢慢沉回地面
        SX.backSweep.scale.y = SX.slabFit ?? 0.02; SX.backSweep.position.y = FM.GY - (1 - K.slab) * 0.15; SX.backSweep.visible = K.slab > 0.02; for (const ch of SX.pc.hills.g.children) if (ch !== SX.backSweep) { ch.userData.y0 ??= ch.position.y; ch.position.y = ch.userData.y0 - (1 - K.hills) * 0.12; ch.visible = K.hills > 0.02; } for (const ch of SX.pc.cottage.g.children) { ch.userData.y0 ??= ch.position.y; ch.position.y = ch.userData.y0 - (1 - K.cottage) * 0.12; ch.visible = K.cottage > 0.02; } }
      // 布景沉下去时也一起收小
      for (const k of ['chess', 'read', 'net', 'cottage', 'frame']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 定时的小动作（跟着朗读的时间走，快进时一样）
      const tick = (key, fn) => { if (SX[key] != null) { SX[key] -= dt; if (SX[key] <= 0) { SX[key] = null; fn(); } } };
      tick('samDown', () => { const K = SX.sam; setFace(K, 'smile'); fmFreeze(K, true); });
      tick('dadKneel', () => { fmPose.dad(); SX.dad.yaw = 0.18; });
      tick('lilyIn', () => { const L = SX.lily; poseSet(L, {}); fmFace(L, -0.1); setFace(L, 'smile'); SX.lilyHome = true; if (CUR !== 'p3') fmFreeze(L, true); if (CUR === 'p2') fmPose.mum(); });
      tick('samUp', () => { fmSamOn(0); fmPose.dad(); setFace(SX.sam, 'joy'); });
      tick('sitAt', () => { const U = SX.mum, L = SX.lily; poseSet(U, { sit: 1, hold: 1, bow: 0.25 }); U.seat = 0.034; U.legs = 'chair'; poseSet(L, { sit: 1, lean: 0.3, bow: 0.4 }); L.seat = 0.034; L.legs = 'chair'; L.lookTo = 0.7; U.lookTo = -0.15; setFace(U, 'smile'); setFace(L, 'smile'); SX.bookOn = 1; });
      tick('backHome', () => { fmFreeze(SX.mum, true); fmFreeze(SX.lily, true); SX.lilyHome = true; fmPose.mum(); fmPose.lily(); });
      tick('handsOn', () => { SX.gm.armT = [{ i: 1, at: () => fmShoulder(SX.dad, 0), w: 1 }]; SX.gp.armT = [{ i: 0, at: () => fmShoulder(SX.dad, 1), w: 1 }]; fmFace(SX.gm, 0.3); fmFace(SX.gp, -0.3); poseSet(SX.gm, { lean: 0.35, bow: 0.3 }); poseSet(SX.gp, { lean: 0.35, bow: 0.3 }); setFace(SX.gm, 'joy'); setFace(SX.gp, 'joy'); });
      // 人：走路、转身、坐下、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); F.walkOn = k < 1 ? (w.run ? 'run' : 'walk') : null; if (k >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.seatK = damp(F.seatK ?? 0, F.seat || 0, 6, dt);
        F.pz = F.pz || {}; if (F.walkOn) { const key = F.walkOn; if (!F.pz[key]) { F.pzKeep = F.pz.walk || F.pz.run ? F.pzKeep : F.pz; poseSet(F, { [key]: 1 }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.baseY = FM.GY + F.seatK; poseTick(F, t, dt, F.rate || 6);
        F.tiltK = damp(F.tiltK ?? 0, F.tilt || 0, F.rate ? 8 : 5, dt); if (Math.abs(F.tiltK) > 1e-3) F.neck.rotation.z += F.tiltK;          // 头歪向搂着自己的人
        F.rideK = F.ride ? Math.min(1, (F.rideK ?? 0) + dt / 0.4) : Math.max(0, (F.rideK ?? 0) - dt / 0.35);
        if (F.rideK > 0.001) { const k = fmKnee(), e = ease(F.rideK), tx = k.x + 0.004, ty = k.y - 0.5 * F.H + 0.012 * F.H, tz = k.z - 0.012; F.root.position.x = fmL(F.root.position.x, tx, F.rideK >= 1 ? 1 : Math.min(1, dt * 9)); F.root.position.z = fmL(F.root.position.z, tz, F.rideK >= 1 ? 1 : Math.min(1, dt * 9)); F.root.position.y = fmL(F.root.position.y, ty, e) + Math.sin(F.rideK * Math.PI) * 0.012; if (F.ride) F.yaw = 0.15; }
        // 腿：坐在椅子上、坐在膝上时小腿垂下来
        if (F.legs === 'chair' || (F.legs === 'dangle' && F.rideK > 0.5)) { for (const i of [0, 1]) { F.thigh[i].rotation.x = -1.45; F.shin[i].rotation.x = 1.4 + (F.legs === 'dangle' ? 0.12 * Math.sin(t * 2.2 + i) * (F.frozen ? 0 : 1) : 0); } if (F.legs === 'chair') F.root.position.y = FM.GY + F.seatK - 0.5 * F.H + 0.03 * F.H; }
        // 手：搭在肩上、摸狗、走棋子、凑在嘴边说悄悄话
        if (F.armT) { F.root.updateMatrixWorld(true); for (const a of F.armT) { a.k = damp(a.k ?? 0, !a.cond || a.cond() ? a.w : 0, a.r || 6, dt); if (a.k > 0.002) { const p = a.at(); if (p) poseArm(F, a.i, F.spine.worldToLocal(TH.localToWorld(p.clone())), a.pole || fmV(a.i ? 1 : -1, -1, 0), a.k); } } }
        if (F.braid) F.braid.rotation.x = 0.2 + Math.sin(t * (F.walkOn === 'run' ? 14 : 3)) * (F.walkOn === 'run' ? 0.25 : 0.03);
        // 照片里定住：不眨眼；颜色淡成照片的颜色
        if (F.frozen) { F.blinkT = 9; if (F.blinkNow) { F.blinkNow = false; F.faceM.map = faceTex(F.face); } }
        F.tint = damp(F.tint, F.tintTo, 3.5, dt);
      }
      // 网球：一拍接一拍（球在两只拍子之间来回，到谁那儿谁挥拍）；要停时打完这一拍才停，两人回到照片里
      { const D = SX.dad, Ly = SX.lily, R = SX.rally, T = 0.62;
        for (const r of [SX.racketD, SX.racketL]) { const u = r.userData; u.k = u.want > u.k ? Math.min(1, u.k + dt / 0.35) : Math.max(0, u.k - dt / 0.3); r.visible = u.k > 0.01; r.scale.setScalar(Math.max(0.001, ease(u.k))); }
        const head = (F) => { F.root.updateMatrixWorld(true); return toTH(F === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0); };
        if (R) { R.t += dt; if (R.t > 0) { const n = Math.floor(R.t / T), k = (R.t % T) / T;
            if (n !== R.n) { if (R.stop && R.n >= 0) { SX.rally = null; SX.ball.visible = false; SX.racketD.userData.want = 0; SX.racketL.userData.want = 0; sink(SX.pc.net, 0.2); fmHome(D, ...FMP.dad, 0.05, 1.0); fmHome(Ly, ...FMP.lily, 0.15, 0.8); SX.dadKneel = 1.06; SX.lilyIn = 0.97; } else { R.n = n; fmSnd('pock'); } }
            if (SX.rally) { const from = n % 2 ? Ly : D, to = n % 2 ? D : Ly, a = head(from), b = head(to); SX.ball.visible = true; SX.ball.position.lerpVectors(a, b, k); SX.ball.position.y += Math.sin(k * Math.PI) * 0.055;
              for (const F of [D, Ly]) { const H = F.H, z = F === to ? fmL(-0.06, 0.18, clamp01((k - 0.55) / 0.45)) : fmL(0.18, 0.04, clamp01(k / 0.35)); poseArm(F, 1, fmV(0.17 * H, 0.22 * H, z * H), fmV(1, -1, 0), 1); } } } }
        if (!SX.rally) { SX.ball.visible = false; for (const F of [D, Ly]) { const r = F === D ? SX.racketD : SX.racketL; if (r.userData.k > 0.01) { F.root.updateMatrixWorld(true); poseArm(F, 1, fmV(0.15 * F.H, 0.2 * F.H, 0.08 * F.H), fmV(1, -1, 0), r.userData.k); } } }
        // 球拍握在手里：拍柄在手心，拍头朝外上方伸出去，拍面朝着对面的人（不挡脸）
        for (const r of [SX.racketD, SX.racketL]) { if (!r.visible) continue; const F = r.userData.F, y = F.root.rotation.y; F.root.updateMatrixWorld(true); r.position.copy(toTH(F.hand[1], 0, -0.012 * F.H, 0));
          const side = fmV(Math.cos(y), 0, -Math.sin(y)), fwd = fmV(Math.sin(y), 0, Math.cos(y)), ax = side.clone().multiplyScalar(0.55).add(fmV(0, 0.75, 0)).addScaledVector(fwd, 0.3).normalize(), yA = ax.clone().negate(), zA = fwd.clone().addScaledVector(yA, -fwd.dot(yA)).normalize(), xA = new V3().crossVectors(yA, zA);
          r.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); }
        if (SX.rally && SX.ball.visible) { const R2 = SX.rally, n = Math.floor(Math.max(0, R2.t) / T), k = (Math.max(0, R2.t) % T) / T, from = n % 2 ? Ly : D, to = n % 2 ? D : Ly; SX.ball.position.lerpVectors(toTH(from === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0), toTH(to === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0), k); SX.ball.position.y += Math.sin(k * Math.PI) * 0.055; } }
      // 国际象棋：Sam 走的那一步
      if (SX.chessT != null) { SX.chessT += dt; const k = clamp01((SX.chessT - 0.25) / 0.5); SX.movePiece.position.lerpVectors(SX.moveFrom, SX.moveTo, ease(k)); SX.movePiece.position.y = SX.moveFrom.y + Math.sin(k * Math.PI) * 0.006; } else if (SX.pc.chess.to === 0) SX.movePiece.position.copy(SX.moveFrom);
      // 读书：书在妈妈手里，书页一页一页翻（always：每晚都这样）；台灯
      { const U = SX.mum, B = SX.book; if (SX.bookOn && U.root.visible) { B.visible = true; U.root.updateMatrixWorld(true); const a = toTH(U.hand[0], 0, -0.01 * U.H, 0), b = toTH(U.hand[1], 0, -0.01 * U.H, 0); B.position.copy(a).lerp(b, 0.5).add(fmV(0, 0.004, 0)); B.rotation.set(-0.5, U.root.rotation.y, 0, 'YXZ'); if (SX.readOn) { const ph = (SX.padT % 1.4) / 1.4; SX.page.rotation.z = ph < 0.55 ? 0 : -Math.PI * ease(clamp01((ph - 0.55) / 0.4)) * 0.92; } else SX.page.rotation.z = 0; } else B.visible = false; }
      SX.lamp = damp(SX.lamp ?? 0, SX.lampTo ?? 0, 2.2, dt); { const rk = SX.pc.read.g.visible ? clamp01(SX.pc.read.t) : 0, v = SX.lamp * rk; SX.lampPool.material.opacity = 0.6 * v; SX.lampHalo.material.opacity = 0.75 * v; SX.shadeM.emissiveIntensity = 0.9 * v; }
      // 小屋的窗：夜里亮着暖光
      { const n = nightness(); SX.winM.emissiveIntensity = 1.1 * n; }
      // 狗：跑、坐、摇尾巴
      { const G = SX.dog; if (G.root.visible) {
          if (G.pop) { G.pop.t += dtR / 0.35; const k = clamp01(G.pop.t); G.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { G.pop = null; G.root.scale.setScalar(1); } }
          if (G.mv) { const w = G.mv; w.t += dt / w.dur; const k = clamp01(w.t); if (w.t >= 0) { const segs = w.P.length - 1, s = Math.min(segs - 1, Math.floor(k * segs)), f = k * segs - s, a = w.P[s], b = w.P[s + 1]; G.root.position.x = fmL(a.x, b.x, f); G.root.position.z = fmL(a.z, b.z, f); const yaw = Math.atan2(b.x - a.x, b.z - a.z); G.root.rotation.y += Math.atan2(Math.sin(yaw - G.root.rotation.y), Math.cos(yaw - G.root.rotation.y)) * Math.min(1, dt * 10); G.run = 1; } if (k >= 1) { G.mv = null; G.run = 0; G.faceTo = SX.gp.root.visible ? Math.atan2(SX.gp.root.position.x - G.root.position.x, SX.gp.root.position.z - G.root.position.z) : 0; } }
          else if (G.faceTo != null) { const dd = Math.atan2(Math.sin(G.faceTo - G.root.rotation.y), Math.cos(G.faceTo - G.root.rotation.y)); G.root.rotation.y += dd * Math.min(1, dt * 5); if (Math.abs(dd) < 0.01) G.faceTo = null; }
          G.ph += dt * 16 * G.run; G.sit = damp(G.sit, G.mv ? 0 : G.sitTo || 0, 5, dt);
          G.legs.forEach((j, i) => { j.rotation.x = Math.sin(G.ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 0.6 * G.run + (i > 1 ? -1.35 * G.sit : -0.12 * G.sit); j.position.y = 0.032 - (i > 1 ? 0.016 * G.sit : 0); j.position.z = (i > 1 ? -0.024 + 0.012 * G.sit : 0.024); });
          G.body.rotation.x = -0.62 * G.sit; G.body.position.y = 0.034 - 0.006 * G.sit + Math.abs(Math.sin(G.ph)) * 0.004 * G.run; G.body.position.z = -0.006 * G.sit; G.head.rotation.x = 0.55 * G.sit - 0.12; G.tail.rotation.x = 0.9 * G.sit;
          G.tail.rotation.y = Math.sin(SX.padT * (G.wagOn ? 14 : 4)) * (G.wagOn ? 0.6 : 0.15); } }
      // 亮：常亮 + 脉冲；照片里定住的人淡成照片的颜色
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(FMWARM); m.emissiveIntensity = v; } }
      for (const F of SX.all) { const k = F.tint * 0.0; if (Math.abs(k - (F.tintK ?? -1)) < 1e-4) continue; F.tintK = k; for (const m of fmMats(F)) { if (!m.userData.c0) continue; FMTMP.copy(m.userData.c0).lerp(FMPAPER, k); m.color.copy(FMTMP); if (m.userData.base) m.userData.base.copy(FMTMP); } }
      // 眨眼（结尾）：Lily 转过来冲我们眨一下眼
      { const L = SX.lily; SX.winkK = damp(SX.winkK ?? 0, SX.wink && L.root.visible ? 1 : 0, 5, dt); if (SX.wink && L.root.visible) { if (L.face !== 'wink') setFace(L, 'wink'); L.lookTo = 0; } if (SX.winkK > 0.001) L.neck.rotation.z += -0.55 * SX.winkK; L.neck.rotation.x -= 0.12 * SX.winkK; }
      // 玻璃反光：跟着相框一起立起来
      if (SX.snap != null) { SX.snap += dt; if (SX.snap > 1.2) SX.snap = null; } SX.glintM.opacity = (1 - 0.7 * nightness()) * (0.1 + (SX.snap != null ? 0.22 * Math.sin(clamp01(SX.snap / 1.2) * Math.PI) : 0)) * (SX.pc.frame.g.visible ? clamp01(SX.pc.frame.t) : 0);          // 定成照片那一下：玻璃上的反光亮一下再回去
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠人站的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const r = (F) => F.root, fam = SX.fam.filter((F) => F.root.visible).map(r), pc = SX.pc;
      return {          // 顺序有用：点到画面但没认出是哪样时，引擎按这里的先后找第一个含它的东西，所以有名字的人和东西放前面，别名、成群的放后面
        lily: [r(SX.lily)], hat: SX.lily.hatMeshes, dad: [r(SX.dad)], sam: [r(SX.sam)], mum: [r(SX.mum)], grandpa: [r(SX.gp)], grandma: [r(SX.gm)], lucy: [r(SX.lucy)], dog: [SX.dog.root],
        grandparents: [r(SX.gp), r(SX.gm)], tennis: [SX.racketD, SX.racketL, SX.ball, SX.netG], chess: [pc.chess.g], frame: CUR !== 'p1' || SX.photoOn ? SX.frameBars : [], ireland: [pc.hills.g, pc.cottage.g],
        knee: [SX.dad.thigh[0]], night: [...SX.wins, SX.lampMesh], rally: [SX.racketD, SX.racketL, SX.ball], reading: [r(SX.mum), r(SX.lily), SX.book], samChess: [r(SX.sam), pc.chess.g],
        family: fam.length ? fam : SX.fam.map(r), photo: [...SX.frameBars, ...fam], us: fam.length ? fam : SX.fam.map(r), parents: [r(SX.gp), r(SX.gm)],
        grandkids: [r(SX.sam), r(SX.lily), r(SX.lucy)], whisperLily: [r(SX.gp), r(SX.gm), r(SX.lily)], whisperAll: [r(SX.gp), r(SX.gm), r(SX.sam), r(SX.lucy)],
        lilyA: [r(SX.lily)], lilyLove: [r(SX.lily)], lilyT: [r(SX.lily), SX.racketL], lilyR: [r(SX.lily)], dadA: [r(SX.dad)], dadPlay: [r(SX.dad), SX.racketD], samA: [r(SX.sam)], mumA: [r(SX.mum)], mumKind: [r(SX.mum)], lucyA: [r(SX.lucy)], dogA: [SX.dog.root],
      };
    };
