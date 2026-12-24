    // ── How to Become a Successful Learner（九上 Unit 3 Section B 1b）：六段，总起 + 五条做法。
    //   一条路就是文章的组织：学生沿一条路往前走，每段课文是路上的一段；镜头不动，路和两边的景往后退（地形按路上的位置算，台面的轮廓不动，边上的东西从书页里长出来、退回书页里去）。
    //   宾语从句由世界演出来：Experts will tell you that … / Studies show that … / Research also shows that …：路口的路标先亮，读到 that，它指着的那一段路从路标往前铺开。
    //   1 起点：每个人手里一点光（ability）；路标亮，前面的路铺开；有几个人坐在起点不动，手里的光暗着
    //   2 上坡：光亮起来（believing in yourself）；坡顶插上小旗；迈步；大石头挡路，爬过去；被一块石头绊倒，那块石头变成往上的一级台阶，他站上去
    //   3 台阶：练一次，长出一级，上一级；台阶变陡；教练走上来，先示范，再点头说话
    //   4 同伴：几个边走边看书的同学走过来；一起走到小沟前，互相拉一把过去；一起往坡上赶；手里的光都亮起来
    //   5 歇脚处：桌上有课本、平板、电脑、地球仪和词典；网上的屏幕从电脑里涌出来；他想一想，挑几样放进背包，背上走
    //   6 白发老人边走边读；他放慢，看风景；前方的路伸进一道道山和谷，远山一层层淡下去，路的尽头有光
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe8902a;          // 暖琥珀：学生手里的光、小旗、台阶、背包、路尽头的光（这一段路上那一条的主角）
    MOODS.ln1 = [0.8, 0.81, 0.88]; SKYS.ln1 = [[0.93, 0.93, 0.98], [0.79, 0.81, 0.9], 0.14];          // 路上的光一段比一段亮：起点是清早的冷灰
    MOODS.ln2 = [0.85, 0.85, 0.9]; SKYS.ln2 = [[0.95, 0.95, 0.98], [0.83, 0.84, 0.9], 0.09];
    MOODS.ln3 = [0.9, 0.9, 0.92]; SKYS.ln3 = [[0.97, 0.97, 0.98], [0.87, 0.88, 0.91], 0.05];
    MOODS.ln4 = [0.95, 0.94, 0.92]; SKYS.ln4 = [[1, 0.99, 0.97], [0.91, 0.91, 0.91], 0.02];
    MOODS.ln5 = [1, 0.97, 0.92]; SKYS.ln5 = [[1, 0.98, 0.94], [0.94, 0.92, 0.89], 0];
    MOODS.ln6 = [1, 0.95, 0.86]; SKYS.ln6 = [[1, 0.96, 0.88], [0.96, 0.91, 0.82], 0];
    MOODS.ln7 = [1, 0.92, 0.8]; SKYS.ln7 = [[1, 0.94, 0.84], [0.98, 0.9, 0.76], 0];          // 最后一句：暖光
    const SX = { pops: new Set(), movers: [], all: [], tw: new Map(), props: [], lamps: [] };
    const lnV = (x, y, z) => new V3(x, y, z);
    const lnInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const lnOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const lnPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const lnRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const lnMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(lnV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), lnV(sx, sy, sz));
    const lnMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const lnMerged = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(lnMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : lnInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 14, 10), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), CONE = new THREE.ConeGeometry(1, 1, 10);
    const lnBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const BAGS = new V3(0.54, 0.64, 0.63);          // 书包的大小：比两肩窄（夹在两条胳膊中间），上沿不过肩，背在后腰到肩胛之间
    const HH = 0.13;          // 学生的身高（台上的单位）

    // ═════ 路：世界坐标 u 沿着路往前；台上 x = u − scroll ═════
    const RX = 0.7, RZ = 0.34, ZC = -0.04, RISE = 0.16, WOB = 0.04, SEED = 7, BASE = 0.012;
    const lnNz = (a) => { let v = 0; for (let k = 1; k <= 4; k++) v += Math.sin(a * (k * 2 + 1) + SEED * (k * 1.7 + 0.3)) / (k * 1.6); return v; };
    const lnT = (x, z) => { const qx = x / RX, qz = (z - ZC) / RZ, a = Math.atan2(qz, qx); return Math.hypot(qx, qz) / (1 + WOB * lnNz(a)); };
    const lnE = (x, z) => 1 - ss(1 - RISE, 1, lnT(x, z));          // 台面边上落回书页（1 = 台面中间）
    const lnZR = (u) => 0.03 + 0.012 * Math.sin(u * 2.3 + 0.4) - 0.19 * ss(3.86, 4.24, u);          // 路的中线（最后一段拐向远山）
    const lnRp = (u) => 0.05 * ss(0.66, 1.1, u) + 0.104 * ss(1.68, 1.705, u) + 0.03 * ss(2.34, 2.62, u);          // 路面高度：上坡、台阶上面的平台、小坡
    const STREAM = 2.222;
    const lnHw = (u, z) => {          // 地形（世界里的绝对高度）
      const d = lnZR(u) - z; let h = lnRp(u);
      h += 0.05 * ss(0.05, 0.22, d) * (0.55 + 0.45 * Math.sin(u * 6.1 + 1) * Math.cos(u * 2.3)) * (1 - ss(3.7, 3.9, u));          // 路后面起伏的小丘
      h -= 0.006 * ss(0.06, 0.16, -d);
      h -= 0.016 * Math.exp(-(((u - STREAM) / 0.013) ** 2));          // 横过路的小沟
      return h;
    };
    // 远处的山：三道山梁，越远越高、越淡（山水画那样一层层淡下去）；路经过的地方是垭口
    const RIDGE = [{ z: -0.04, h: 0.05, pk: [[3.93, 0.7], [4.13, 0.5]] }, { z: -0.1, h: 0.075, pk: [[4.02, 0.9], [4.29, 0.6]] }, { z: -0.16, h: 0.1, pk: [[3.97, 0.6], [4.15, 1.0], [4.34, 0.7]] }];
    const lnRidge = (i, u, z, cut = true) => {
      const R = RIDGE[i], dz = z - R.z; if (Math.abs(dz) > 0.11) return 0;
      let al = ss(3.76, 3.92, u) * (1 - ss(4.32, 4.44, u)) * (0.72 + 0.28 * Math.sin(u * 17 + i * 1.9));
      for (const [p, a] of R.pk) al += a * Math.exp(-(((u - p) / 0.028) ** 2)) * ss(3.76, 3.9, u) * (1 - ss(4.32, 4.44, u));
      let h = R.h * al * Math.exp(-((dz / (0.03 + 0.006 * i)) ** 2) * (dz > 0 ? 1.4 : 1));
      if (cut) h *= 1 - 0.62 * Math.exp(-(((z - lnZR(u)) / 0.026) ** 2));
      return h;
    };
    const lnRk = (i) => { const P = SX.ridges?.[i]; return P && P.g.visible ? Math.max(0, P.inner.scale.y - 0.001) : 0; };
    const lnMtn = (u, z) => (SX.mtnK > 0.001 && u > 3.7 && u < 4.5 ? lnRidge(0, u, z) * lnRk(0) + lnRidge(1, u, z) * lnRk(1) + lnRidge(2, u, z) * lnRk(2) : 0);
    // 台阶（第 3 段）：练一次长出一级
    const STEPS = [[1.42, 1.47, 0.063], [1.47, 1.52, 0.076], [1.52, 1.57, 0.089], [1.57, 1.62, 0.102], [1.62, 1.66, 0.128], [1.66, 1.7, 0.154]];
    const SST = { u0: 0.915, u1: 0.955 };          // 第 2 段：绊脚石变成的那一级台阶
    const lnSurf = (u, z) => {          // 脚下的高度（地形、长出来的台阶、山）
      let h = lnHw(u, z) + lnMtn(u, z); const dz = Math.abs(z - lnZR(u));
      if (u > 1.4 && u < 1.72 && dz < 0.068) STEPS.forEach((s, i) => { const P = SX.steps?.[i]; if (P && u >= s[0] && u <= s[1]) h = Math.max(h, 0.05 + (s[2] - 0.05) * P.k); });
      if (SX.sst && u >= SST.u0 - 0.004 && u <= SST.u1 && dz < 0.045) h = Math.max(h, lnRp(0.935) + 0.014 * SX.sst.k);
      return h;
    };
    const lnSH = (h, x, z) => Math.max(0.002, h - SX.hoff + BASE) * lnE(x, z);          // 世界高度 → 台上高度
    const lnFoot = (u, z) => lnSH(lnSurf(u, z), u - SX.scroll, z) * (SX.pc ? SX.pc.W.g.scale.y : 1);

    const lnLand = () => {          // 台面：轮廓不动，高度和颜色按路上的位置算（换段时一起往后退）
      const NS = 150, NR = 48, pos = [0, 0, ZC], X = [0], Z = [ZC], E = [1], idx = [];
      for (let r = 1; r <= NR; r++) for (let i = 0; i < NS; i++) { const a = (i / NS) * Math.PI * 2, t = r / NR, b = 1 + WOB * lnNz(a), x = Math.cos(a) * RX * b * t, z = ZC + Math.sin(a) * RZ * b * t; pos.push(x, 0, z); X.push(x); Z.push(z); E.push(1 - ss(1 - RISE, 1, t)); }
      for (let i = 0; i < NS; i++) idx.push(0, 1 + ((i + 1) % NS), 1 + i);
      for (let r = 1; r < NR; r++) for (let i = 0; i < NS; i++) { const a0 = 1 + (r - 1) * NS + i, a1 = 1 + (r - 1) * NS + ((i + 1) % NS), b0 = a0 + NS, b1 = a1 + NS; idx.push(a0, a1, b1, a0, b1, b0); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(X.length * 3), 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, lnInk(M(0xffffff, 0.97, { vertexColors: true }))); m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true;
      m.userData.X = X; m.userData.Z = Z; m.userData.E = E; return m;
    };
    const LC = { mead: new THREE.Color(0.66, 0.76, 0.54), hill: new THREE.Color(0.55, 0.68, 0.47),          /* 草地是活的绿：一条学习的路走在春天的草地上，不是灰的 */ page: new THREE.Color(0.88, 0.87, 0.83), rock: new THREE.Color(0.6, 0.58, 0.55), wet: new THREE.Color(0.48, 0.6, 0.68) };
    const lnLandUpdate = () => {
      const m = SX.land, geo = m.geometry, P = geo.attributes.position, Cc = geo.attributes.color, { X, Z, E } = m.userData, c = new THREE.Color();
      for (let i = 0; i < X.length; i++) { const u = X[i] + SX.scroll; P.setY(i, Math.max(0.002, lnHw(u, Z[i]) - SX.hoff + BASE) * E[i] + 0.0006); }
      P.needsUpdate = true; geo.computeVertexNormals(); const N = geo.attributes.normal;
      for (let i = 0; i < X.length; i++) {
        const u = X[i] + SX.scroll, z = Z[i], d = lnZR(u) - z; c.copy(LC.mead).lerp(LC.hill, 0.8 * ss(0.05, 0.24, d)); c.offsetHSL(0, 0, 0.02 * Math.sin(u * 37 + z * 23) * Math.sin(z * 17 - u * 9));
        if (u > 1.66 && u < 1.73) c.lerp(LC.rock, 0.75 * Math.sin(Math.PI * clamp01((u - 1.66) / 0.07)));
        if (Math.abs(u - STREAM) < 0.026) c.lerp(LC.wet, 0.9 * (1 - ss(0.008, 0.026, Math.abs(u - STREAM))));
        const sh = clamp01(0.55 + 0.45 * (N.getY(i) * 1.6 - 0.6) - 0.35 * N.getX(i) + 0.15 * N.getZ(i));          // 坡面明暗（画进颜色里：雾灰里也看得出上坡、台地）
        c.multiplyScalar(0.78 + 0.26 * sh); c.lerp(LC.page, 0.8 * (1 - E[i])); Cc.setXYZ(i, c.r, c.g, c.b);
      }
      Cc.needsUpdate = true;
    };
    const ROADN = 170, ROADW = 0.036;
    const lnRoad = () => {
      const pos = new Float32Array((ROADN + 1) * 3 * 3), col = new Float32Array((ROADN + 1) * 3 * 3), idx = [];
      for (let i = 0; i < ROADN; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, a + 1, b + 1, a, b + 1, b); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, lnInk(M(0xffffff, 0.95, { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; return m;
    };
    const RC = { mid: new THREE.Color(0.88, 0.79, 0.6), edge: new THREE.Color(0.74, 0.64, 0.46) };
    const lnRoadUpdate = () => {
      const m = SX.road, P = m.geometry.attributes.position, Cc = m.geometry.attributes.color, sc = SX.scroll;
      let lim = 0; while (lim < RX * 1.05 && lnT(lim, lnZR(lim + sc)) < 0.975) lim += 0.004;
      let liml = 0; while (liml < RX * 1.05 && lnT(-liml, lnZR(-liml + sc)) < 0.975) liml += 0.004;
      const x0 = Math.max(-liml, -0.4 - sc), x1 = Math.min(lim, SX.rev - sc);
      m.visible = x1 > x0 + 0.004; if (!m.visible) return; const c = new THREE.Color();
      for (let i = 0; i <= ROADN; i++) {
        const x = x0 + (x1 - x0) * (i / ROADN), u = x + sc, z = lnZR(u), dz = (lnZR(u + 0.003) - lnZR(u - 0.003)) / 0.006, n = Math.hypot(1, dz), nx = -dz / n, nz = 1 / n;
        const fade = Math.min(1, (x1 - x) / 0.02, (x - x0) / 0.02);
        for (let j = 0; j < 3; j++) { const o = (j - 1) * ROADW, px = x + nx * o, pz = z + nz * o, pu = px + sc;
          const h = lnSH(lnHw(pu, pz) + lnMtn(pu, pz), px, pz) + 0.0016 * lnE(px, pz) - (Math.abs(pu - STREAM) < 0.013 ? 0.008 : 0);          // 过沟的地方路断开
          P.setXYZ(i * 3 + j, px, h, pz); c.copy(j === 1 ? RC.mid : RC.edge); c.offsetHSL(0, 0, 0.02 * Math.sin(pu * 53 + j)); c.lerp(LC.mead, 1 - clamp01(fade)); Cc.setXYZ(i * 3 + j, c.r, c.g, c.b); }
      }
      P.needsUpdate = true; Cc.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
    };

    // ═════ 路边的东西：挂在世界的 u 上，跟着路一起往后退；到台面边上就缩回书页 ═════
    const lnProp = (obj, u, z, o = {}) => {
      const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.add(obj); SX.W.add(g);
      const P = { g, inner, obj, u, z, dy: o.dy || 0, surf: !!o.surf, k: o.on === false ? 0 : 1, kTo: o.on === false ? 0 : 1, up: o.up || 'y', name: o.name };
      if (P.k === 0) { inner.scale.set(1, 0.001, 1); if (P.up === 'all') inner.scale.setScalar(0.001); g.visible = false; }
      SX.props.push(P); return P;
    };
    const lnPropOn = (P, on, inst = false) => { P.kTo = on ? 1 : 0; if (inst) P.k = P.kTo; };
    const lnPropPlace = (P) => {
      const x = P.u - SX.scroll, e = lnE(x, P.z), vis = e > 0.02 && lnT(x, P.z) < 1 && P.k > 0.002;
      P.g.visible = vis; if (!vis) return;
      const h = P.surf ? lnSH(lnSurf(P.u, P.z), x, P.z) : lnSH(lnHw(P.u, P.z) + (P.flat ? 0 : lnMtn(P.u, P.z)), x, P.z);
      P.g.position.set(x, h + P.dy * e, P.z); P.g.scale.setScalar(Math.max(0.001, Math.min(1, e * 1.25)));
    };
    const lnPropK = (P) => { const k = P.kTo > 0.5 ? back(clamp01(P.k)) : ease(clamp01(P.k)); if (P.up === 'all') P.inner.scale.setScalar(Math.max(0.001, k)); else P.inner.scale.set(1, Math.max(0.001, k), 1); };

    const lnTree = (s, seed, bloom = false) => {
      const parts = [], r = lnRand(seed), leaf = bloom ? [0xe8b8bc, 0xdca8b0, 0xf0d0d0] : [0x7fa063, 0x6f9256, 0x8aac6c];
      parts.push([CYL, lnMx(0, 0.035 * s, 0, 0, 0, 0.05, 0.004 * s, 0.07 * s, 0.004 * s), C(0x6a5a4a)]);
      for (let i = 0; i < 4; i++) parts.push([SPH, lnMx((r() - 0.5) * 0.035 * s, (0.075 + r() * 0.03) * s, (r() - 0.5) * 0.025 * s, 0, r() * 3, 0, (0.026 + r() * 0.01) * s, (0.022 + r() * 0.008) * s, (0.024 + r() * 0.008) * s), C(leaf[i % 3])]);
      return lnMerged(parts, 0.9, false);          // 树用前景材质：雾灰里也保住绿色，不被洗成灰
    };
    const lnRock = (r, seed, col = 0x8e8a82, env = true, o = {}) => {
      const geo = new THREE.SphereGeometry(1, 14, 10), p = geo.attributes.position, q = lnRand(seed);
      const f = [q() * 6, q() * 6, q() * 6]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.16 * Math.sin(x * 3 + f[0]) * Math.sin(y * 4 + f[1]) + 0.1 * Math.sin(z * 5 + f[2]); p.setXYZ(i, x * k * r, Math.max(-0.05, y) * k * r * (o.hy ?? 0.8), z * k * r * (o.dz ?? 0.9)); } geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, env ? envM(col, 0.9) : lnInk(M(col, 0.85))); m.castShadow = true; m.receiveShadow = true; return m;
    };
    const lnSignpost = () => {          // 路标：一根木桩，一块指着前方的木牌（牌上不写字）
      const g = new THREE.Group(), wood = lnInk(M(0x7a5c40, 0.85)), bm = lnInk(M(0xa58662, 0.8, { emissive: C(0xfff2d8), emissiveIntensity: 0 }));
      const post = mesh(CYL, wood, g, 0, 0.042, 0); post.scale.set(0.0042, 0.084, 0.0042);
      const s = new THREE.Shape(); s.moveTo(-0.026, -0.009); s.lineTo(0.017, -0.009); s.lineTo(0.03, 0); s.lineTo(0.017, 0.009); s.lineTo(-0.026, 0.009); s.closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 1 }); geo.translate(0, 0, -0.002);
      const b = mesh(geo, bm, g, 0.012, 0.072, 0.0035); b.castShadow = true;
      const b2 = mesh(BOX, bm, g, 0.0, 0.0725, 0.0035); b2.scale.set(0.001, 0.001, 0.001); b2.visible = false;
      g.rotation.y = -0.35; lnPick(g); g.userData.bm = bm; return g;
    };
    const lnFlag = () => {
      const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.034, -0.011); s.lineTo(0, -0.022); s.closePath();
      const cg = new THREE.ExtrudeGeometry(s, { depth: 0.0008, bevelEnabled: false }); cg.translate(0.0012, 0.079, -0.0004);
      const m = new THREE.Mesh(lnMerge([[CYL, lnMx(0, 0.04, 0, 0, 0, 0, 0.0016, 0.08, 0.0016), C(0x5a4a3a)], [cg, null, C(LESSON_ACCENT)]]), lnInk(M(0xffffff, 0.7, { vertexColors: true }))); m.castShadow = true; g.add(m);          // 旗杆和小旗合成一块（点得准）
      g.userData.cloth = m; lnPick(g); return g;
    };

    // ═════ 人 ═════
    const lnPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe4bf9a, 0.62), top = mk(o.top ?? 0x5a6474, 0.85), legs = mk(o.legs ?? 0x3e4450, 0.85), shoe = mk(o.shoe ?? 0x2a2622, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      const hair = mk(o.hair ?? 0x1a1612, 0.95);
      const cap = hairCap(P, hair, o.curl ? 0.99 : 1.02); if (o.bald) cap.scale.set(0.9, 0.7, 0.95);
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.014 * H, -0.01 * H); b.scale.set(0.65, 1.35, 1.1); }
      if (o.tail) { const t = mesh(new THREE.SphereGeometry(0.024 * H, 12, 10), hair, P.head, 0, 0.0, -0.066 * H); t.scale.set(0.8, 1.6, 0.9); t.rotation.x = 0.5; }
      if (o.collar != null) { const cm = mk(o.collar, 0.8); const c = mesh(new THREE.TorusGeometry(0.026 * H, 0.008 * H, 6, 18), cm, P.spine, 0, 0.312 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.stripe != null) { const sm = mk(o.stripe, 0.8); for (const i of [0, 1]) { const st = mesh(BOX, sm, P.sh[i], (i ? 1 : -1) * 0.018 * H, -0.08 * H, 0); st.scale.set(0.004 * H, 0.15 * H, 0.03 * H); } }
      if (o.cap != null) { const km = mk(o.cap, 0.6); const c = mesh(new THREE.SphereGeometry(0.064 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), km, P.head, 0, 0.018 * H, -0.004 * H); c.scale.set(0.98, 0.8, 1.04); const br = mesh(BOX, km, P.head, 0, 0.022 * H, 0.06 * H); br.scale.set(0.07 * H, 0.006 * H, 0.05 * H); br.rotation.x = 0.15; }
      if (o.cardigan != null) { const vm = mk(o.cardigan, 0.85); for (const s of [-1, 1]) { const j = mesh(BOX, vm, P.spine, s * 0.036 * H, 0.18 * H, 0.046 * H); j.scale.set(0.036 * H, 0.2 * H, 0.006 * H); j.rotation.set(-0.08, 0, s * 0.06); } }
      if (o.whistle) { const wm = mk(0xd8d8d0, 0.4); const w = mesh(SPH, wm, P.spine, 0.012 * H, 0.22 * H, 0.05 * H); w.scale.setScalar(0.008 * H); }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookTo = 0; P.baseY = 0; P.u = 0; P.z = 0; P.ps = 0; P.legPh = 0; P.ey = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const lnBook = (H, col = 0x5a6a8a, open = true) => {          // 一本书（打开着）
      const g = new THREE.Group(), cv = lnInk(M(col, 0.8)), pg = lnInk(M(0xf2eee4, 0.9));
      if (open) for (const s of [-1, 1]) { const h = new THREE.Group(); h.rotation.z = s * 0.35; g.add(h); lnBox(h, cv, s * 0.026 * H, 0, 0, 0.052 * H, 0.004 * H, 0.072 * H); lnBox(h, pg, s * 0.025 * H, 0.003 * H, 0, 0.048 * H, 0.003 * H, 0.066 * H); }
      else { lnBox(g, cv, 0, 0, 0, 0.055 * H, 0.012 * H, 0.075 * H); lnBox(g, pg, 0.002 * H, 0, 0, 0.052 * H, 0.009 * H, 0.07 * H); }
      return g;
    };
    const lnHoldBook = (F, B) => { F.spine.add(B); B.position.set(0, 0.215 * F.H, 0.16 * F.H); B.rotation.set(-0.9, 0, 0); };
    // 走路、站、转身、进出场（世界坐标：u 沿着路，z 前后）
    const lnPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.005)); for (let k = 0; k < n; k++) { const t = k / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } out.push(pts[pts.length - 1]); return out; };
    const lnGo = (F, pts, dur, d = 0, o = {}) => { const P = lnPath([[F.u, F.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ease: 'walk', amp: 0.85, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const lnStand = (F, u, z, face) => { F.u = u; F.z = z; F.snapY = true; F.mv = null; F.walking = false; F.ey = 0; if (face) F.root.rotation.y = Math.atan2(face[0] - u, face[1] - z); F.sxYaw = null; };
    const lnTurn = (F, u, z) => { F.sxYaw = Math.atan2(u - F.u, z - F.z); };
    const lnTurnY = (F, y) => { F.sxYaw = y; };
    const lnIn = (F, d = 0) => { F.root.visible = true; F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const lnOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const lnPut = (F, u, z, face, d = 0) => { lnStand(F, u, z, face); if (!F.root.visible || F.sxPop?.out) { F.ps = 0.001; lnIn(F, d); } };
    const lnTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const lnMid = (F) => toTH(F.root, 0, F.H * 0.55, 0);
    const FRONT = 0.25;          // 转过来朝着读者（一点四分之三侧脸）

    // ═════ 手里的光（ability）═════
    const LSPH = new THREE.SphereGeometry(0.0062, 14, 10);
    const lnLamp = (F, hand = 0) => {
      const g = new THREE.Group(), cm = M(0xffd896, 0.35, { emissive: C(0xffa03a), emissiveIntensity: 0 });
      const core = mesh(LSPH, cm, g); core.castShadow = false; core.raycast = THREE.Mesh.prototype.raycast;
      const halo = glowHalo(0.03, 0xffc070, 0); g.add(halo);
      g.visible = false; TH.add(g);
      const L = { F, g, core, cm, halo, k: 0, kTo: 0, s: 0, sTo: 0, big: 1, bigTo: 1, hand, mode: 'hand', mb: 1, from: new V3(), pulse: 0 };
      SX.lamps.push(L); return L;
    };
    const lnLampSet = (L, k, o = {}) => { L.kTo = k; if (o.s != null) L.sTo = o.s; if (o.big != null) L.bigTo = o.big; if (o.inst) { L.k = k; if (o.s != null) L.s = o.s; if (o.big != null) L.big = o.big; } };
    const lnLampMode = (L, mode) => { if (L.mode === mode) return; L.from.copy(L.g.position); L.mode = mode; L.mb = 0; };
    const LDIM = C(0x5e636c), LON = C(0xffd896), _lt = new V3();
    const lnLampAt = (L, out) => { const F = L.F, H = F.H; if (L.mode === 'hand') { out.copy(toTH(F.hand[L.hand], 0, -0.03 * H, 0.0)); out.y += 0.006; } else out.copy(toTH(F.spine, 0.0, 0.25 * H, 0.085 * H)); return out; };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const SEG = { p1: { U: 0, xs: -0.08, hoff: 0, rev: 0.13 }, p2: { U: 0.5, xs: -0.2, hoff: 0, rev: 0.58 }, p3: { U: 1.32, xs: -0.2, hoff: 0.04, rev: 1.32 },
      p4: { U: 1.93, xs: -0.3, hoff: 0.154, rev: 1.42 }, p5: { U: 3.0, xs: -0.18, hoff: 0.184, rev: 2.75 }, p6: { U: 3.45, xs: -0.36, hoff: 0.184, rev: 3.3 } };
    const lnSc = (k) => SEG[k].U - SEG[k].xs;
    const buildMore = () => {
      frameBox('stage', -0.05, 0.1, -0.06, 0.98, 0.2, 0.4, TH); frameBox('stageC', -0.05, 0.1, 0.0, 1.0, 0.2, 0.54, TH);          // 左边让出控制卡的位置
      Object.assign(SX, { scroll: lnSc('p1'), hoff: 0, rev: SEG.p1.rev, revTo: SEG.p1.rev, mtnK: 0, sig: '' });
      const pc = (SX.pc = {}); SX.W = new THREE.Group(); pc.W = piece(SX.W, 0, 0, false); pc.W.fl = null;
      SX.land = lnLand(); SX.W.add(SX.land); SX.road = lnRoad(); SX.W.add(SX.road);
      { const wb = pageBase({ rx: RX, rz: RZ, wob: WOB, seed: SEED, h: () => 0, wash: 0xd9d8cf }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); SX.wash.position.z = ZC; TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 起点：一道石门槛横过路
      { const g = new THREE.Group(), st = lnInk(M(0xe4ded0, 0.9)); const b = lnBox(g, st, 0, 0.0018, 0, 0.01, 0.0036, 0.078); b.userData.noOutline = true; SX.start = lnProp(g, 0.05, lnZR(0.05)); }          // 起点：路上一道浅色石条
      // 路标（四个宾语从句：Experts will tell you that / Studies show that / Research also shows that / studies show that）
      SX.signs = [0.12, 0.6, 1.36, 2.0].map((u) => lnProp(lnSignpost(), u, lnZR(u) - 0.05));
      for (const P of SX.signs) P.lit = 0, P.litTo = 0;
      // 第 2 段：大石头、绊脚石、绊脚石变成的台阶、坡顶的小旗
      SX.boulder = lnProp(lnRock(0.034, 3, 0x8a857c, false, { hy: 1.18, dz: 0.88 }), 0.79, lnZR(0.79), { on: false, up: 'all', dy: 0.006 }); lnPick(SX.boulder.obj);
      SX.stone = lnProp(lnRock(0.011, 8, 0x86827a, false), 0.935, lnZR(0.935) + 0.005, { on: false, up: 'all', dy: 0.004 }); lnPick(SX.stone.obj);
      { const g = new THREE.Group(), sm = lnInk(M(0xb8b2a6, 0.85)), am = lnInk(M(LESSON_ACCENT, 0.6, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0.25 })); lnBox(g, sm, 0, 0.0, 0, 0.04, 0.028, 0.08); lnBox(g, am, -0.0185, 0.0135, 0, 0.004, 0.0016, 0.08); g.position.y = 0.0; SX.sst = lnProp(g, 0.935, lnZR(0.935), { on: false, dy: 0 }); lnPick(g); g.userData.am = am; }
      SX.flag = lnProp(lnFlag(), 1.18, lnZR(1.18) - 0.045, { on: false });
      // 第 3 段：台阶（练一次长出一级）
      SX.steps = STEPS.map((s, i) => { const g = new THREE.Group(), h = s[2] - 0.05 + 0.012, w = s[1] - s[0], sm = lnInk(M(0xbcb8ae, 0.85, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0 })); const b = lnBox(g, sm, 0, h / 2 - 0.012, 0, w + 0.0015, h, 0.13); b.castShadow = true; b.receiveShadow = true; const P = lnProp(g, (s[0] + s[1]) / 2, lnZR((s[0] + s[1]) / 2), { on: false }); P.sm = sm; P.glow = 0; lnPick(g); return P; });
      // 第 4 段：一道小沟（水），两边几块石头
      { const g = new THREE.Group(), parts = [], r = lnRand(21); for (let i = 0; i < 8; i++) { const zz = -0.13 + i * 0.034 + (r() - 0.5) * 0.012, s = i % 2 ? 1 : -1; if (Math.abs(zz - 0.03) < 0.045) continue; parts.push([SPH, lnMx(s * 0.016, 0.002, zz, 0, r() * 3, 0, 0.006 + r() * 0.003, 0.004, 0.007), C(0x8a867c)]); } g.add(lnMerged(parts, 0.9));          // 小沟两岸几块石头（沟本身画在地上）
        SX.ditch = lnProp(g, STREAM, 0, { dy: 0.0 }); SX.ditch.flat = true; }
      // 第 5 段：歇脚处——一棵大树、一张木桌、一个树桩；桌上的学习材料读到才出现
      { const T = lnTree(1.7, 31); SX.bigTree = lnProp(T, 3.16, -0.2); }
      { const g = new THREE.Group(), wd = envM(0x8c6c4c, 0.85), top = lnInk(M(0x9a7a56, 0.8)); lnBox(g, top, 0, 0.052, 0, 0.14, 0.006, 0.062); for (const sx of [-1, 1]) for (const sz of [-1, 1]) lnBox(g, wd, sx * 0.062, 0.025, sz * 0.025, 0.006, 0.05, 0.006);
        SX.table = lnProp(g, 3.1, -0.042); SX.tg = g; lnPick(g);
        const stump = new THREE.Group(); const sm = envM(0x7a6046, 0.9); const st = mesh(CYL, sm, stump, 0, 0.011, 0); st.scale.set(0.016, 0.022, 0.016); SX.stump = lnProp(stump, 2.95, -0.04); }
      { const mk = (c) => lnInk(M(c, 0.8)), it = (SX.items = {}), g = SX.tg, y0 = 0.055;
        const one = (parent, parts) => { const m = new THREE.Mesh(lnMerge(parts), lnInk(M(0xffffff, 0.8, { vertexColors: true }))); m.castShadow = true; parent.add(m); return m; };          // 一样东西合成一块（画得省，点得准）
        const book = (y, c, r) => [[BOX, lnMx(0, y + 0.004, 0, 0, r, 0, 0.026, 0.007, 0.034), C(c)], [BOX, lnMx(0.0012 * Math.cos(r), y + 0.004, -0.0012 * Math.sin(r), 0, r, 0, 0.024, 0.0056, 0.0322), C(0xf0ece2)]];
        const books = new THREE.Group(); g.add(books); books.position.set(-0.046, y0, 0.004); one(books, [...book(0, 0x6a7a9a, -0.1), ...book(0.008, 0x9a6a5a, 0.02), ...book(0.016, 0x6a8a6a, 0.14)]); it.books = books;
        const top = new THREE.Group(); g.add(top); top.position.set(-0.046, y0 + 0.024, 0.004); one(top, book(0, 0x8a7a5a, 0.18)); it.top = top;
        const scrM = (SX.scrM = M(0x2a3038, 0.4, { emissive: C(0xcfe0ff), emissiveIntensity: 0 })); scrM.userData.inkFg = true;
        const tab = new THREE.Group(); g.add(tab); tab.position.set(-0.012, y0 + 0.002, 0.012); lnBox(tab, mk(0x2e3238), 0, 0, 0, 0.022, 0.002, 0.03, 0.2); const ts = lnBox(tab, scrM, 0, 0.0012, 0, 0.019, 0.0008, 0.026, 0.2); it.tab = tab;
        const lap = new THREE.Group(); g.add(lap); lap.position.set(0.024, y0 + 0.001, 0.002); lap.rotation.y = -0.15; lnBox(lap, mk(0x8a8e94), 0, 0.001, 0.006, 0.04, 0.003, 0.026); const lid = new THREE.Group(); lid.position.set(0, 0.003, -0.007); lid.rotation.x = -0.3; lap.add(lid); lnBox(lid, mk(0x8a8e94), 0, 0.014, 0, 0.04, 0.028, 0.0025); lnBox(lid, scrM, 0, 0.014, 0.0015, 0.036, 0.024, 0.0008); it.lap = lap; it.lid = lid;
        const glo = new THREE.Group(); g.add(glo); glo.position.set(0.055, y0, -0.012); const gs = new THREE.Group(); glo.add(gs); one(gs, [[CYL, lnMx(0, 0.002, 0, 0, 0, 0, 0.0065, 0.004, 0.0065), C(0x6a5a4a)], [CYL, lnMx(0, 0.0045, 0, 0, 0, 0, 0.0012, 0.005, 0.0012), C(0x6a5a4a)], [SPH, lnMx(0, 0.016, 0, 0, 0, 0, 0.011, 0.011, 0.011), C(0x6a8aa8)], [SPH, lnMx(0.004, 0.02, 0.0075, 0, 0, 0, 0.005, 0.005, 0.004), C(0x8aa26a)], [SPH, lnMx(-0.006, 0.013, 0.0075, 0, 0, 0, 0.004, 0.004, 0.0035), C(0x8aa26a)]]); it.globe = glo; it.gs = gs;          // 地球仪合成一块，圆底座跟着转看不出来
        const dic = new THREE.Group(); g.add(dic); dic.position.set(0.054, y0, 0.018); one(dic, [[BOX, lnMx(0, 0.007, 0, 0, 0.3, 0, 0.022, 0.014, 0.016), C(0x7a3a3a)], [BOX, lnMx(0.0012, 0.007, 0.0004, 0, 0.3, 0, 0.02, 0.012, 0.0163), C(0xeee8dc)]]); it.dic = dic;
        for (const k of ['books', 'top', 'tab', 'lap', 'globe', 'dic']) { const o = it[k]; o.userData.p0 = o.position.clone(); o.userData.r0 = o.rotation.clone(); o.scale.setScalar(0.001); o.visible = false; lnPick(o); }
        // 网上的学习材料：一块块屏幕从电脑里涌出来
        SX.scr = []; const r = lnRand(44); const sgeo = new THREE.BoxGeometry(0.02, 0.014, 0.0012), fm = M(0x3a4048, 0.5); fm.userData.inkFg = true;
        for (let i = 0; i < 26; i++) { const sm = M(0x2a3038, 0.4, { emissive: C([0xcfe0ff, 0xd8f0e0, 0xf0e2c8][i % 3]), emissiveIntensity: 0.9 }); sm.userData.inkFg = true; const s = new THREE.Mesh(sgeo, sm); g.add(s);
          const a = (i / 26) * Math.PI * 2 + r(), rr = 0.035 + r() * 0.06; s.userData.to = lnV(Math.cos(a) * rr * 1.25, y0 + 0.035 + r() * 0.085, Math.sin(a) * rr * 0.6 - 0.01); s.userData.ry = (r() - 0.5) * 0.9; s.userData.ph = r() * 6; s.userData.dl = r() * 0.6; s.visible = false; s.scale.setScalar(0.001); s.castShadow = false; SX.scr.push(s); }
        { const zs = SX.scr.map((q) => q.userData.to.z), z0 = Math.min(...zs), z1 = Math.max(...zs); for (const q of SX.scr) q.userData.k = 1 - 0.22 * (q.userData.to.z - z0) / (z1 - z0); }          // 靠前的屏幕略小一点：点画面时最前面那块先被点到
        SX.pickScr = SX.scr[3]; SX.pickScr.userData.to.set(-0.04, y0 + 0.05, 0.03);
        SX.bag = new THREE.Group(); { const bm = (SX.bagM = lnInk(M(LESSON_ACCENT, 0.7, { emissive: C(LESSON_ACCENT), emissiveIntensity: 0 }))), dm = lnInk(M(0x8a4a1a, 0.7)); const b = lnBox(SX.bag, bm, 0, 0.018, 0, 0.026, 0.036, 0.016); b.castShadow = true; lnBox(SX.bag, bm, 0, 0.036, 0, 0.024, 0.006, 0.014); lnBox(SX.bag, dm, 0, 0.013, 0.0085, 0.018, 0.013, 0.003); for (const s of [-1, 1]) lnBox(SX.bag, dm, s * 0.008, 0.02, -0.0085, 0.003, 0.032, 0.002); }
        SX.stumpBag = () => { SX.stump.obj.add(SX.bag); SX.bag.position.set(0, 0.022, 0); SX.bag.rotation.set(0, 0.5, 0); SX.bag.scale.copy(BAGS); };
        SX.stumpBag(); lnPick(SX.bag); }
      // 第 6 段：远处的三道山梁（越远越高、越淡）、山谷里的雾、路尽头的光
      SX.ridges = RIDGE.map((R, i) => {
        const U0 = 3.72, U1 = 4.52, Z0 = R.z - 0.1, Z1 = R.z + 0.06, NU = 100, NZ = 26, pos = [], col = [], idx = [], c = new THREE.Color(), crest = [new THREE.Color(0.36, 0.42, 0.44), new THREE.Color(0.5, 0.56, 0.6), new THREE.Color(0.64, 0.69, 0.73)][i], foot = [new THREE.Color(0.8, 0.82, 0.8), new THREE.Color(0.85, 0.86, 0.86), new THREE.Color(0.9, 0.9, 0.9)][i];
        for (let a = 0; a <= NU; a++) for (let b = 0; b <= NZ; b++) { const u = U0 + (U1 - U0) * a / NU, z = Z0 + (Z1 - Z0) * b / NZ, h = lnRidge(i, u, z); pos.push(u - 4.1, h - 0.003, z); c.copy(foot).lerp(crest, ss(0.15, 0.85, h / (R.h * 1.5))); col.push(c.r, c.g, c.b); }
        for (let a = 0; a < NU; a++) for (let b = 0; b < NZ; b++) { const p = a * (NZ + 1) + b, q = p + NZ + 1; idx.push(p, p + 1, q + 1, p, q + 1, q); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const mm = lnInk(M(0xffffff, 0.95, { vertexColors: true })); const m = new THREE.Mesh(geo, mm); m.receiveShadow = true; m.userData.noOutline = true;
        { const pts = []; for (let a = 0; a <= 60; a++) { const u = 3.8 + 0.6 * a / 60; let bz = R.z, bh = 0; for (let b = -8; b <= 6; b++) { const z = R.z + b * 0.005, h = lnRidge(i, u, z); if (h > bh) { bh = h; bz = z; } } if (bh > R.h * 0.25) pts.push(lnV(u - 4.1, bh + 0.0008, bz)); else if (pts.length > 2) break; } if (pts.length > 3) { const ln = inkLine(pts, 0.0011 - 0.0002 * i, [0x3a4246, 0x5a6468, 0x7a8488][i]); m.add(ln); } }          // 山脊一道墨线（越远越淡）
        const P = lnProp(m, 4.1, 0, { on: false }); P.flat = true; lnPick(m); return P; });
      const mistTex = (() => { const TW = 128, TH2 = 32, cv = document.createElement('canvas'); cv.width = TW; cv.height = TH2; const cx = cv.getContext('2d'), im = cx.createImageData(TW, TH2); for (let j = 0; j < TH2; j++) for (let i = 0; i < TW; i++) { const dx = ((i + 0.5) / TW) * 2 - 1, dy = ((j + 0.5) / TH2) * 2 - 1, a = 1 - ss(0.25, 1, Math.hypot(dx, dy)), o = (j * TW + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.round(255 * a); im.data[o + 3] = 255; } cx.putImageData(im, 0, 0); return new THREE.CanvasTexture(cv); })();          // 雾的边要软：椭圆形渐隐的透明贴图，不然是一块有硬边的方片
      SX.mists = [[-0.066, 0.55], [-0.126, 0.6]].map(([z, w]) => { const mm = M(0xf4f2ee, 1, { transparent: true, opacity: 0, depthWrite: false, emissive: C(0xffffff), emissiveIntensity: 0.35, alphaMap: mistTex }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.05), mm); m.rotation.x = -Math.PI / 2 + 0.35; m.renderOrder = 2; m.userData.noOutline = true; m.castShadow = false; const P = lnProp(m, 4.12, z, { dy: 0.014 }); P.mm = mm; P.flat = true; P.mk = 0; P.mkTo = 0; return P; });
      { const g = new THREE.Group(), cm = (SX.endM = M(0xfff0c8, 0.3, { emissive: C(0xffb040), emissiveIntensity: 0 })); const core = mesh(new THREE.SphereGeometry(0.014, 16, 12), cm, g, 0, 0.016, 0); SX.endHalo = glowHalo(0.12, 0xffc870, 0); SX.endHalo.position.y = 0.014; g.add(SX.endHalo); SX.endCore = core;
        SX.endPool = glowPool(0.14, 0xffc070, 0); SX.endPool.position.y = 0.002; g.add(SX.endPool); SX.end = lnProp(g, 4.22, lnZR(4.22) - 0.012, { surf: true }); SX.end.endK = 0; lnPick(core); }
      // 路边的树、几块石头（风景）
      for (const [u, z, s, sd, bl] of [[-0.42, -0.17, 1, 1], [0.3, -0.2, 0.9, 2], [-0.2, -0.26, 0.8, 3], [0.98, -0.22, 1, 4], [1.55, -0.24, 0.9, 5], [2.02, -0.23, 1, 6], [2.55, -0.21, 0.9, 7], [2.72, 0.14, 0.6, 8], [3.42, -0.17, 1.1, 9, 1], [3.6, -0.24, 0.9, 10, 1], [0.6, 0.15, 0.55, 11], [1.9, 0.15, 0.6, 12]]) lnProp(lnTree(s, sd, !!bl), u, z);
      for (const [u, z, r, sd] of [[-0.3, 0.12, 0.012, 1], [0.42, 0.11, 0.01, 2], [1.25, 0.12, 0.012, 3], [2.4, 0.12, 0.01, 4], [3.3, 0.12, 0.011, 5]]) lnProp(lnRock(r, sd), u, z, { dy: 0.003 });
      // 人：学生（主角）、起点上的同学、教练、同伴、白发老人
      SX.hero = lnPerson(HH, { top: 0x34405a, legs: 0x4e535c, collar: 0xe8e4da, hair: 0x15120f });          // 深蓝校服、白领
      SX.lamp = lnLamp(SX.hero, 0);
      SX.st = [{ top: 0x7a6a8a, woman: true, bob: true }, { top: 0x6a7a6a }, { top: 0x8a6a5a, woman: true, tail: true }, { top: 0x5a6a7e }, { top: 0x8a8068, woman: true, bob: true }].map((o, i) => lnPerson(HH * (0.94 + 0.02 * (i % 3)), { legs: 0x4a4e56, ...o }));
      SX.stLamps = SX.st.map((F) => lnLamp(F, 0));
      SX.sitters = [SX.st[0], SX.st[2], SX.st[4]];          // 前排坐下的三个（站着的两个在后排）
      SX.coach = lnPerson(HH * 1.14, { top: 0x2e5a50, legs: 0x2e4a44, stripe: 0xeeeae0, cap: 0x2a3a36, whistle: true });          // 教练：运动服、帽子、哨子
      SX.peers = [{ top: 0x6a5a7a, woman: true, tail: true }, { top: 0x5a6e5a }, { top: 0x8a6a4e, woman: true, bob: true }].map((o, i) => lnPerson(HH * (0.96 + 0.02 * i), { legs: 0x4a4e56, ...o }));
      SX.pLamps = SX.peers.map((F) => lnLamp(F, 0));
      SX.pBooks = SX.peers.map((F, i) => { const B = lnBook(F.H, [0x6a7a9a, 0x9a6a5a, 0x6a8a6a][i]); lnHoldBook(F, B); B.visible = false; return B; });
      SX.old = lnPerson(HH * 1.04, { top: 0x8a7c68, legs: 0x4a4a50, hair: 0xeeece6, cardigan: 0x9a8c74, skin: 0xe2c2a2 });          // 白发老人
      SX.oldBook = lnBook(SX.old.H, 0x7a4a3a); lnHoldBook(SX.old, SX.oldBook);
      // 颜色槽：folk = 学生；bal = 路标；chopin = 教练、学习材料、路尽头
      ACT.folk.mats.push(...SX.hero.mats); ACT.bal.mats.push(...SX.signs.map((P) => P.obj.userData.bm)); ACT.chopin.mats.push(...SX.coach.mats);
      for (const o of [SX.W, SX.wash, ...SX.all.map((F) => F.root), ...SX.lamps.map((L) => L.g)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看取景框
      lnLandUpdate(); lnRoadUpdate(); for (const P of SX.props) lnPropPlace(P);
    };
    const ensurePaper = () => {};
    const lnResetState = () => { Object.assign(SX, { lastRead: null, vz: null, glide: null, scr0: 0, scrK: 0, scrKTo: 0, scrDim: 0, scrDimTo: 0, picks: [], bagOn: false, unroll: null, endTo: 0, sweep: null }); };
    const lnPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.ps = 1; F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.lookTo = 0; F.pk = {}; F.pointT = null; F.grip = null; F.nod = 0; F.ey = 0; F.pose2 = null; };
    const sxReset = () => {          // 从头读：人和东西都收起来，回到起点
      for (const F of SX.all) lnPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); lnResetState(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      Object.assign(SX, { scroll: lnSc('p1'), hoff: 0, rev: SEG.p1.rev, revTo: SEG.p1.rev, mtnK: 0, sig: '', moved: true });
      for (const P of SX.props) P.placed = false;
      for (const L of SX.lamps) { L.k = L.kTo = 0; L.s = L.sTo = 0; L.big = L.bigTo = 1; L.mode = 'hand'; L.mb = 1; L.g.visible = false; L.pulse = 0; }
      lnState('p1', true);
      for (const B of SX.pBooks) B.visible = false;
      lnLandUpdate(); lnRoadUpdate();
    };
    // 一段开头时世界的样子（直接跳到这一段时用；前面几段做完的样子，后面几段还没发生）
    const PK = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'], NO = (k) => PK.indexOf(k) + 1;
    const lnState = (key, inst = false) => {
      const n = NO(key);
      SX.revTo = SEG[key].rev; if (inst) SX.rev = SX.revTo;
      SX.signs.forEach((P, i) => { P.litTo = i + 1 < n ? 0.22 : 0; if (inst) P.lit = P.litTo; });
      for (const [P, on] of [[SX.flag, n > 2], [SX.boulder, n > 2], [SX.sst, n > 2], [SX.stone, false]]) lnPropOn(P, on, inst);
      for (const P of SX.steps) lnPropOn(P, n > 3, inst);
      for (const P of SX.ridges) lnPropOn(P, false, inst); for (const P of SX.mists) { P.mk = 0; P.mkTo = 0; P.mm.opacity = 0; } SX.mtnK = 0; SX.endTo = 0; if (inst) SX.end.endK = 0;
      SX.steps.forEach((P) => { P.glow = n > 3 ? 0.06 : 0; });
      SX.sst.obj.userData.am.emissiveIntensity = 0.25;
      const it = SX.items, done = n > 5;
      for (const k of ['books', 'top', 'tab', 'lap', 'globe', 'dic']) { const o = it[k]; o.visible = done; o.scale.setScalar(done ? 1 : 0.001); o.position.copy(o.userData.p0); o.rotation.copy(o.userData.r0); }
      it.lid.rotation.x = -0.3; SX.scrM.emissiveIntensity = done ? 0.6 : 0; it.gs.rotation.y = 0;
      for (const s of SX.scr) { const on = done && s !== SX.pickScr; s.visible = on; s.scale.setScalar(on ? s.userData.k : 0.001); if (on) { s.position.copy(s.userData.to); s.position.y -= 0.02; s.rotation.set(0, s.userData.ry, 0); } }
      SX.scrK = SX.scrKTo = done ? 1 : 0; SX.scrDim = SX.scrDimTo = done ? 1 : 0; SX.picks = [];
      if (done) { it.top.visible = false; it.tab.visible = false; }
      if (n > 5) { lnBagOnBack(); SX.bagM.emissiveIntensity = 0.15; } else { SX.stumpBag(); SX.bagM.emissiveIntensity = 0; }
      lnLampSet(SX.lamp, n > 2 ? 1 : 0.45, { s: n > 1 ? 1 : 0, big: n > 4 ? 1.3 : 1, inst: inst });
    };
    const lnBagOnBack = () => { const F = SX.hero; F.spine.add(SX.bag); SX.bag.position.set(0, 0.06 * F.H, -0.08 * F.H); SX.bag.rotation.set(0.08, Math.PI, 0); SX.bag.scale.copy(BAGS); };
    const KEEP = {};
    const sceneTo = (key) => {          // 换段：世界是同一条路，不收；接着读时人也都留着（跟着路往后退）；跳着读时人依次退场
      const prev = SX.on, fwd = !!prev && NO(key) === NO(prev) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      if (!fwd) { let n = 0; for (const F of SX.all) { if (F.root.visible) lnOut(F, Math.min(0.5, 0.05 * n++)); } }
      for (const F of SX.all) { F.mv = null; F.walking = false; walkLegs(F, 0, 0); } SX.movers.length = 0; SX.glide = null; SX.unroll = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const lnFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = lnFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const lnStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const lnPropXYZ = (P, dy = 0) => lnV(P.u - SX.scroll, lnSH(lnHw(P.u, P.z) + lnMtn(P.u, P.z), P.u - SX.scroll, P.z) + dy, P.z);
    const lnUnroll = (to, dur, d = 0) => { SX.unroll = { a: SX.rev, b: to, t: -d / dur, dur }; SX.revTo = to; };
    const lnGlide = (sc, hoff, dur, d = 0, e = 'inout') => { SX.glide = { s0: SX.scroll, s1: sc, h0: SX.hoff, h1: hoff, t: -d / dur, dur, e }; };
    const lnLit = (i, k) => { SX.signs[i].litTo = k; };
    // 一段的开头：接着读时学生走过去、路往后退；跳着读时世界滑到这一段，人再出来
    const lnEnter = (key, from, dur = 2.0) => {
      lnStart(); mood('ln' + NO(key), 0.8);
      const H = SX.hero, s = SEG[key], up = SX.pc.W.to > 0, fwd = SX.fwd && SX.prev && up && H.root.visible && !H.sxPop?.out;
      if (!up) rise(SX.pc.W, 0);
      if (fwd) { lnGo(H, [[s.U, lnZR(s.U) + 0.004]], dur, 0, { ease: 'inout', amp: 0.9 }); lnGlide(lnSc(key), s.hoff, dur); return true; }
      lnState(key, !up);
      if (!up) { SX.scroll = lnSc(key); SX.hoff = s.hoff; } else lnGlide(lnSc(key), s.hoff, 1.6);
      lnPut(H, s.U, lnZR(s.U) + 0.004, [s.U + 1, lnZR(s.U)], up ? 1.0 : 0.3); poseSet(H, { lamp: 1 }); setFace(H, 'neutral');
      lnLampSet(SX.lamp, SX.lamp.kTo, { s: 1 }); lnLampMode(SX.lamp, 'hand');
      return false;
    };

    const PX = {
      p1: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnPropXYZ(SX.signs[0], 0.11), chopin: () => lnTop(SX.st[1], 0.02) },
        beats: [
          { at: 0, run: () => { lnEnter('p1');          // Everyone：起点上站着一群学生
              const H = SX.hero; lnPut(H, 0.0, lnZR(0) + 0.004, [1, lnZR(0)], 0.3); poseSet(H, {}); setFace(H, 'neutral');
              [[-0.105, 0.085], [-0.11, -0.014], [-0.185, 0.07], [-0.2, -0.024], [-0.27, 0.06]].forEach(([u, z], i) => { const F = SX.st[i]; lnPut(F, u, z, [u + 1, z + 0.1], 0.4 + 0.08 * i); poseSet(F, {}); setFace(F, 'neutral'); });
              look('folk', () => lnV(-0.32, 0.06, 0.02), { ang: 1.1, I: 0.6 }); } },
          { at: 3, run: () => { for (const L of [SX.lamp, ...SX.stLamps]) { L.mode = 'hand'; L.mb = 1; lnLampSet(L, 0.45, { s: 1 }); } for (const F of [SX.hero, ...SX.st]) poseSet(F, { lamp: 1 }); setFace(SX.hero, 'smile'); look('folk', () => lnV(-0.32, 0.07, 0.03), { ang: 1.1, I: 0.8 }); } },          // the ability to learn：每个人手里亮起一点光
          { at: 3, run: () => auto2('folk', 'the ability to learn') },
          { at: 6, run: () => { lnLit(0, 1); look('bal', () => lnPropXYZ(SX.signs[0], 0.07), { ang: 0.35, I: 1.0 }); } },          // Experts …：路口的路标亮起来
          { at: 13, run: () => { lnTurn(SX.hero, 0.12, lnZR(0.12) - 0.05); SX.hero.lookTo = 0.2; } },          // tell you：学生转向路标
          { at: 13, run: () => auto2('bal', 'will tell you that') },
          { at: 15, run: () => { lnUnroll(SEG.p2.rev, 1.6); look('bal', () => lnV(0.2, 0.03, 0.03), { ang: 1.1, I: 0.7 }); } },          // that …：它指着的那一段路铺开
          { at: 16, run: () => { for (const L of [SX.lamp, ...SX.stLamps]) L.pulse = 1; for (const F of SX.st) lnTurn(F, F.u + 1, lnZR(F.u + 0.5)); } },          // anyone：每个人的光都闪一下
          { at: 18, run: () => { lnTurn(SX.hero, 1, lnZR(0.3)); SX.hero.lookTo = 0; look('folk', () => lnTop(SX.hero, 0), { ang: 0.35, I: 0.9 }); } },
          { at: 20, run: () => auto2('folk', 'a successful learner') },
          { at: 23, run: () => { SX.sitters.forEach((F, i) => { poseSet(F, { sit: 1, hold: 0.8, bow: 0.6 }); lnLampSet(SX.stLamps[SX.st.indexOf(F)], 0.06); lnLampMode(SX.stLamps[SX.st.indexOf(F)], 'chest'); exprTo(F, 'sad'); }); look('folk', () => lnV(-0.2, 0.04, 0.03), { ang: 1.0, I: 0.8 }); } },          // many students do not realize this：坐在起点不动，手里的光暗下去
          { at: 26, run: () => auto2('chopin', 'do not realize') },
          { at: 31, run: () => { SX.sitters.forEach((F) => { poseSet(F, { sit: 1, hold: 0.8, bow: 0.9 }); }); poseSet(SX.st[2], { sit: 1, think: 1, bow: 0.3 }); lnLampMode(SX.stLamps[2], 'chest'); } },          // have trouble learning：低着头，托着腮发愁
        ],
        tableau: Array(3).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnPropXYZ(SX.signs[1], 0.11), chopin: () => lnTop(SX.hero, 0.03) },
        beats: [
          { at: 0, run: () => { lnEnter('p2', 0, 2.2); lnLit(1, 1); for (const L of SX.stLamps) if (L.kTo > 0.2) L.kTo = 0.45; look('bal', () => lnPropXYZ(SX.signs[1], 0.07), { ang: 0.4, I: 0.9 }); } },          // Studies show：学生往前走，下一个路标迎上来、亮起来
          { at: 1, run: () => auto2('bal', 'show that') },
          { at: 2, run: () => { lnUnroll(1.32, 1.8, 0.1); look('bal', () => lnV(0.2, 0.05, 0.03), { ang: 1.1, I: 0.7 }); } },          // that …：上坡那一段路从路标往前铺开
          { at: 15, run: () => { lnLampSet(SX.lamp, 0.62, { big: 1.15 }); look('folk', () => lnMid(SX.hero), { ang: 0.3, I: 1.0 }); } },          // a growth mindset：手里的光长大一点
          { at: 15, run: () => auto2('folk', 'a growth mindset') },
          { at: 21, run: () => { lnLampSet(SX.lamp, 1, { big: 1 }); SX.lamp.pulse = 1; poseSet(SX.hero, { lamp: 1, up: 0.25 }); exprTo(SX.hero, 'proud'); } },          // believing in yourself：光亮起来
          { at: 22, run: () => auto2('folk', 'believing in yourself') },
          { at: 27, run: () => { lnPropOn(SX.flag, true); const H = SX.hero; H.pointT = lnPropXYZ(SX.flag, 0.07); poseSet(H, { lamp: 1, point: 0.9, up: 0.3 }); look('chopin', () => lnPropXYZ(SX.flag, 0.06), { ang: 0.35, I: 1.0 }); } },          // setting goals：坡顶插上一面小旗
          { at: 28, run: () => auto2('chopin', 'setting goals') },
          { at: 29, run: () => { const H = SX.hero; poseSet(H, { lamp: 1 }); exprTo(H, 'focus'); lnGo(H, [[0.74, lnZR(0.74) + 0.004]], 1.2, 0.05, { ease: 'lin' }); look('folk', () => lnMid(SX.hero), { ang: 0.4, I: 0.9 }); } },          // taking action：迈步
          { at: 32, run: () => { lnPropOn(SX.boulder, true); look('chopin', () => lnPropXYZ(SX.boulder, 0.03), { ang: 0.4, I: 1.0 }); } },          // meeting challenges：一块大石头挡在路上
          { at: 33, run: () => { const H = SX.hero; poseSet(H, { climb: 1 }); lnLampMode(SX.lamp, 'chest'); lnGo(H, [[0.79, lnZR(0.79) + 0.004], [0.835, lnZR(0.835) + 0.004]], 1.0, 0.05, { ease: 'inout', pose: true, yFn: (u) => 0.042 * Math.sqrt(Math.max(0, 1 - ((u - 0.79) / 0.04) ** 2)), then: (F) => { poseSet(F, { lamp: 1 }); lnLampMode(SX.lamp, 'hand'); lnGo(F, [[0.895, lnZR(0.895) + 0.004]], 0.7, 0, { ease: 'lin' }); } }); } },          // 爬过去
          { at: 33, run: () => auto2('chopin', 'meeting challenges') },
          { at: 39, run: () => { lnPropOn(SX.stone, true); } },          // mistakes：路上一块小石头
          { at: 40, run: () => { const H = SX.hero; lnGo(H, [[0.9, lnZR(0.9) + 0.004]], 0.2, 0, { ease: 'lin', then: (F) => { poseSet(F, { kneel: 1, push: 0.6, lean: 0.4 }); exprTo(F, 'surprise'); lnLampMode(SX.lamp, 'chest'); } }); look('chopin', () => lnPropXYZ(SX.stone, 0.03), { ang: 0.35, I: 1.0 }); } },          // 被绊了一下
          { at: 45, run: () => { lnPropOn(SX.stone, false); lnPropOn(SX.sst, true); SX.sst.obj.userData.am.emissiveIntensity = 0.9; poseSet(SX.hero, { kneel: 0.6, lean: 0.2 }); exprTo(SX.hero, 'neutral'); } },          // as chances for learning：那块石头变成往上的一级台阶
          { at: 42, run: () => auto2('folk', 'see mistakes as chances') },
          { at: 45, run: () => { const H = SX.hero; poseSet(H, { lamp: 1 }); lnLampMode(SX.lamp, 'hand'); exprTo(H, 'smile'); lnGo(H, [[0.936, lnZR(0.936) + 0.004]], 0.8, 0.55, { ease: 'inout', then: (F) => { poseSet(F, { lamp: 1, up: 0.35 }); exprTo(F, 'proud'); } }); look('folk', () => lnMid(SX.hero), { ang: 0.4, I: 1.0 }); } },          // they teach us how to improve：他站上这一级，抬头看小旗
        ],
        tableau: Array(4).fill(() => {}),
      },
      p3: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnPropXYZ(SX.signs[2], 0.11), chopin: () => (SX.coach.root.visible ? lnTop(SX.coach, 0.03) : lnTop(SX.hero, 0.03)) },
        beats: [
          { at: 0, run: () => { const fw = lnEnter('p3', 0, 1.9); SX.sst.obj.userData.am.emissiveIntensity = 0.25; lnLit(2, 1); if (fw) { poseSet(SX.hero, { lamp: 1 }); exprTo(SX.hero, 'neutral'); } look('bal', () => lnPropXYZ(SX.signs[2], 0.07), { ang: 0.4, I: 0.9 }); } },          // Research also shows：走上坡顶，路标亮
          { at: 2, run: () => auto2('bal', 'shows that') },
          { at: 3, run: () => { lnUnroll(1.42, 0.5); } },          // that …：路铺到崖下
          { at: 4, run: () => { lnStepUp(0); look('chopin', () => lnPropXYZ(SX.steps[0], 0.03), { ang: 0.5, I: 0.9 }); } },          // practice：第一级台阶长出来
          { at: 6, run: () => lnClimb(0, 0.55) },          // 上第一级
          { at: 9, run: () => { lnStepUp(1); lnClimb(1, 0.5, 0.25); look('folk', () => lnMid(SX.hero), { ang: 0.5, I: 1.0 }); } },          // The more we practise：练一次，长一级，上一级
          { at: 10, run: () => auto2('folk', 'the more we practise') },
          { at: 12, run: () => { lnStepUp(2); lnClimb(2, 0.45, 0.2); } },
          { at: 13, run: () => { lnStepUp(3); lnClimb(3, 0.45, 0.3); } },          // the better we learn：越上越高
          { at: 14, run: () => auto2('folk', 'the better we learn') },
          { at: 16, run: () => { lnLampSet(SX.lamp, 1); SX.lamp.pulse = 1; exprTo(SX.hero, 'smile'); } },
          { at: 21, run: () => { lnStepUp(4); look('chopin', () => lnPropXYZ(SX.steps[4], 0.06), { ang: 0.4, I: 1.0 }); } },          // practising new and difficult things：台阶变陡
          { at: 23, run: () => auto2('folk', 'new and difficult things') },
          { at: 24, run: () => { exprTo(SX.hero, 'focus'); lnClimb(4, 0.9, 0, true); } },          // 费劲地爬上去
          { at: 36, run: () => { const F = SX.coach; lnPut(F, 1.5, lnZR(1.5) - 0.04, [2, lnZR(1.5) - 0.04], 0); poseSet(F, {}); setFace(F, 'smile'); lnGo(F, [[1.585, lnZR(1.585) - 0.062]], 1.0, 0.15, { face: [SX.hero.u, SX.hero.z] }); look('chopin', () => lnMid(SX.coach), { ang: 0.4, I: 1.0 }); } },          // a teacher or a coach：教练走上来，走在旁边
          { at: 33, run: () => auto2('chopin', 'get guidance') },
          { at: 42, run: () => { lnStepUp(5); const F = SX.coach; poseSet(F, { climb: 1 }); lnGo(F, [[1.64, lnZR(1.64) - 0.062], [1.68, lnZR(1.68) - 0.06], [1.765, lnZR(1.765) - 0.05]], 1.2, 0.1, { ease: 'inout', pose: true, then: (Q) => { poseSet(Q, {}); lnTurn(Q, SX.hero.u, SX.hero.z + 0.1); Q.pointT = lnV(1.675 - SX.scroll, lnFoot(1.675, lnZR(1.675)) + 0.004, lnZR(1.675) + 0.01); poseSet(Q, { point: 0.9 }); } }); } },          // show us the right way to practise：教练先爬上一级做给他看，指着落脚的地方
          { at: 49, run: () => { lnClimb(5, 0.8, 0.1, true, () => { const Q = SX.coach; lnTurn(Q, SX.hero.u, SX.hero.z + 0.06); poseSet(Q, { talk: 0.9 }); Q.nod = 1.6; exprTo(Q, 'joy'); exprTo(SX.hero, 'joy'); lnTurn(SX.hero, Q.u, Q.z); }); look('chopin', () => lnMid(SX.coach), { ang: 0.4, I: 1.0 }); } },          // give us important feedback and advice：他照着爬上来，教练点头、跟他说
          { at: 53, run: () => auto2('chopin', 'feedback and advice') },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p4: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnPropXYZ(SX.signs[3], 0.11), chopin: () => lnTop(SX.hero, 0.03) },
        beats: [
          { at: 0, run: () => { const fw = lnEnter('p4', 0, 2.0); if (fw) { const Q = SX.coach; poseSet(Q, { wave: 0.8 }); Q.nod = 0; lnTurn(Q, 2.2, 0.2); lnUnroll(2.0, 1.4); } else lnUnroll(2.0, 0.6);
              poseSet(SX.hero, { lamp: 1 }); exprTo(SX.hero, 'neutral'); look('folk', () => lnMid(SX.hero), { ang: 0.6, I: 0.7 }); } },          // In addition：走上平台，教练在后面挥手
          { at: 2, run: () => { lnLit(3, 1); look('bal', () => lnPropXYZ(SX.signs[3], 0.07), { ang: 0.4, I: 0.9 }); } },          // studies show：路标亮
          { at: 3, run: () => auto2('bal', 'show that') },
          { at: 4, run: () => { lnUnroll(2.75, 1.6); } },          // that …：前面的路铺开（一道小沟，一个小坡）
          { at: 13, run: () => { SX.peers.forEach((F, i) => { const z0 = -0.24 - 0.02 * i; lnPut(F, 2.08 + 0.035 * i, z0, [2.0, lnZR(2.0)], 0.1 * i); poseSet(F, { hold: 0.6, bow: 0.5 }); SX.pBooks[i].visible = true; setFace(F, 'focus'); lnLampSet(SX.pLamps[i], 0.5, { s: 1, inst: true }); SX.pLamps[i].mode = 'chest'; SX.pLamps[i].mb = 1;
                lnGo(F, [[2.04 + 0.04 * i, lnZR(2.0) - 0.04 - 0.012 * i]], 1.6, 0.2 + 0.12 * i, { amp: 0.6, face: [2.4, lnZR(2.2)] }); }); look('folk', () => lnV(2.06 - SX.scroll, 0.06, -0.12), { ang: 0.9, I: 0.9 }); } },          // other students：几个同学边走边看书，从小路走过来
          { at: 10, run: () => auto2('folk', 'hang out with') },
          { at: 17, run: () => auto2('folk', 'serious about study') },
          { at: 20, run: () => { SX.peers.forEach((F, i) => { SX.pBooks[i].visible = false; poseSet(F, {}); exprTo(F, 'smile'); }); exprTo(SX.hero, 'smile');          // First, by being together：合上书，一起走到小沟前
              lnGo(SX.hero, [[2.19, lnZR(2.19) + 0.006]], 1.5, 0.1); lnGo(SX.peers[0], [[2.19, lnZR(2.19) - 0.03]], 1.3, 0.0); lnGo(SX.peers[1], [[2.14, lnZR(2.14) - 0.045]], 1.5, 0.1); lnGo(SX.peers[2], [[2.12, lnZR(2.12) + 0.03]], 1.6, 0.15); look('folk', () => lnV(STREAM - SX.scroll, 0.06, 0.0), { ang: 0.8, I: 0.9 }); } },
          { at: 24, run: () => { const A = SX.peers[0]; poseSet(A, {}); lnGo(A, [[2.255, lnZR(2.255) - 0.01]], 0.45, 0, { ease: 'inout', hop: 0.022, then: (F) => { lnTurn(F, SX.hero.u, SX.hero.z); } }); } },          // learn from each other：前面的同学先跳过去，回身伸手
          { at: 27, run: () => { const A = SX.peers[0], H = SX.hero; lnLampMode(SX.lamp, 'chest'); lnGrip(A, 1, H, 0, 0.25); lnGo(A, [[2.3, lnZR(2.3) - 0.012]], 0.55, 0.3, { ease: 'inout', keep: true, amp: 0.5 }); lnGo(H, [[2.248, lnZR(2.248) + 0.004]], 0.55, 0.3, { ease: 'inout', hop: 0.022, then: (F) => { lnGripOff(A, F, 0.2); lnTurn(F, SX.peers[1].u, SX.peers[1].z); } }); look('folk', () => lnMid(SX.hero), { ang: 0.4, I: 1.0 }); } },          // 拉他一把，跳过沟
          { at: 27, run: () => auto2('folk', 'learn from each other') },
          { at: 29, run: () => { const B = SX.peers[1], H = SX.hero; lnGo(B, [[2.19, lnZR(2.19) + 0.0]], 0.3, 0); lnGrip(H, 1, B, 0, 0.45); lnGo(H, [[2.285, lnZR(2.285) + 0.0]], 0.55, 0.65, { ease: 'inout', keep: true, amp: 0.5 }); lnGo(B, [[2.255, lnZR(2.255) + 0.036]], 0.55, 0.65, { ease: 'inout', hop: 0.022, then: (F) => { lnGripOff(H, F, 0.15); } }); } },          // 他再拉后面的同学一把
          { at: 30, run: () => { const Cc = SX.peers[2]; lnGo(Cc, [[2.19, lnZR(2.19) + 0.03]], 0.4, 0.2, { then: (F) => lnGo(F, [[2.252, lnZR(2.252) + 0.05]], 0.45, 0.05, { ease: 'inout', hop: 0.02 }) }); } },
          { at: 31, run: () => { const all = [SX.hero, ...SX.peers], sp = [[2.55, 0.0, 2.9, 0.15], [2.5, -0.045, 2.5, 0.0], [2.455, 0.035, 2.8, 0.35], [2.41, -0.035, 3.0, 0.3]];          // Second, challenged to do better by each other：一起往坡上赶，你追我赶
              all.forEach((F, i) => { const [u, dz, dur, d] = sp[i]; poseSet(F, { run: 0.8 }); exprTo(F, 'focus'); lnGo(F, [[u, lnZR(u) + dz]], dur, d, { ease: 'inout', pose: true, then: (Q) => { poseSet(Q, Q === SX.hero ? { lamp: 1, pant: 0.4 } : { pant: 0.5 }); lnTurnY(Q, FRONT * (i % 2 ? -1 : 1)); } }); });
              lnLampMode(SX.lamp, 'chest'); look('folk', () => lnV(2.5 - SX.scroll, 0.09, 0.0), { ang: 1.0, I: 0.9 }); } },
          { at: 34, run: () => auto2('folk', 'challenged to do better') },
          { at: 41, run: () => { lnLampMode(SX.lamp, 'hand'); poseSet(SX.hero, { lamp: 1 }); } },
          { at: 46, run: () => { for (const L of [SX.lamp, ...SX.pLamps]) { lnLampSet(L, 1, { big: 1.3 }); L.pulse = 1; } for (const F of [SX.hero, ...SX.peers]) exprTo(F, 'joy'); look('folk', () => lnV(2.48 - SX.scroll, 0.1, 0.0), { ang: 0.8, I: 1.0 }); } },          // encourage learner growth：每个人手里的光都长大、亮起来
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnTop(SX.hero, 0.03), chopin: () => lnPropXYZ(SX.table, 0.2) },
        beats: [
          { at: 0, run: () => { const fw = lnEnter('p5', 0, 2.1); lnUnroll(3.3, fw ? 1.6 : 0.6); if (fw) { SX.peers.forEach((F, i) => { poseSet(F, { wave: 0.7 }); lnTurn(F, 3, 0.2); }); }          // Successful learners also use …：走到路边的歇脚处
              const H = SX.hero; poseSet(H, { lamp: 1 }); exprTo(H, 'neutral'); lnLampMode(SX.lamp, 'hand'); if (fw) H.mv.face = [3.1, -0.042]; else lnTurn(H, 3.1, -0.042); look('chopin', () => lnPropXYZ(SX.table, 0.06), { ang: 0.6, I: 0.8 }); } },
          { at: 6, run: () => { ['books', 'top', 'tab', 'lap', 'globe', 'dic'].forEach((k, i) => lnItemIn(SX.items[k], 0.1 * i)); look('chopin', () => lnPropXYZ(SX.table, 0.07), { ang: 0.45, I: 1.0 }); } },          // learning materials：桌上一样样出现
          { at: 6, run: () => auto2('chopin', 'learning materials') },
          { at: 18, run: () => { SX.scrOn = 1; look('chopin', () => lnPropXYZ(SX.table, 0.07), { ang: 0.4, I: 1.0 }); } },          // new technology：平板、电脑的屏幕亮起来
          { at: 18, run: () => auto2('chopin', 'new technology') },
          { at: 21, run: () => { SX.spin = 1.4; } },          // resources：地球仪转一下
          { at: 22, run: () => { SX.bookPulse = 1; } },          // not just textbooks：课本那一摞闪一下
          { at: 22, run: () => auto2('chopin', 'not just textbooks') },
          { at: 29, run: () => { SX.scrKTo = 1; SX.scr0 = 0; poseSet(SX.hero, { lamp: 1, back: 0.3 }); exprTo(SX.hero, 'surprise'); look('chopin', () => lnPropXYZ(SX.table, 0.1), { ang: 1.0, I: 0.9 }); } },          // so many learning materials on the internet：屏幕从电脑里一块块涌出来
          { at: 29, run: () => auto2('chopin', 'so many') },
          { at: 39, run: () => { poseSet(SX.hero, { think: 1 }); lnLampMode(SX.lamp, 'chest'); exprTo(SX.hero, 'focus'); SX.hero.lookTo = 0.25; } },          // think carefully：想一想
          { at: 42, run: () => { SX.hero.lookTo = 0; lnPickSeq([SX.pickScr, SX.items.tab, SX.items.top], 0.0); look('folk', () => lnMid(SX.hero), { ang: 0.45, I: 1.0 }); } },          // choose wisely：挑几样放进背包，其余的留下
          { at: 42, run: () => auto2('folk', 'choose wisely') },
          { at: 49, run: () => { SX.scrDimTo = 1; lnBagLift(); } },          // Take advantage of：背上背包
          { at: 50, run: () => auto2('folk', 'take advantage of') },
          { at: 54, run: () => { SX.bagM.emissiveIntensity = 0.5; SX.bagGlow = 1; } },          // the best tools and resources：背包里装着挑好的东西
          { at: 57, run: () => { const H = SX.hero; poseSet(H, { lamp: 1 }); lnLampMode(SX.lamp, 'hand'); exprTo(H, 'smile'); lnGo(H, [[3.16, lnZR(3.16) + 0.006]], 1.3, 0.1, { ease: 'inout', face: [3.6, lnZR(3.3)] }); look('folk', () => lnMid(SX.hero), { ang: 0.6, I: 0.9 }); } },          // to learn wisely and efficiently：利落地上路
        ],
        tableau: Array(4).fill(() => {}),
      },
      p6: {
        anchors: { folk: () => lnTop(SX.hero, 0.03), bal: () => lnTop(SX.hero, 0.03), chopin: () => lnPropXYZ(SX.end, 0.12) },
        beats: [
          { at: 0, run: () => { const fw = lnEnter('p6', 0, 2.4); lnUnroll(3.66, fw ? 2.2 : 0.6); poseSet(SX.hero, { lamp: 1 }); exprTo(SX.hero, 'smile'); look('folk', () => lnMid(SX.hero), { ang: 0.6, I: 0.7 }); } },          // Finally：接着往前走
          { at: 26, run: () => { const F = SX.old; lnPut(F, 3.7, -0.16, [3.66, lnZR(3.66)], 0); poseSet(F, { hold: 0.8, bow: 0.45, lean: 0.15 }); setFace(F, 'smile'); lnGo(F, [[3.66, lnZR(3.66) - 0.02], [3.76, lnZR(3.76) - 0.012]], 4.6, 0.1, { amp: 0.55, ease: 'lin' }); look('folk', () => lnMid(SX.old), { ang: 0.4, I: 1.0 }); } },          // even when they are old：白发老人从小路上来，边走边读
          { at: 22, run: () => auto2('folk', 'even when they are old') },
          { at: 29, run: () => { lnGo(SX.hero, [[3.56, lnZR(3.56) + 0.004]], 3.6, 0, { amp: 0.6, ease: 'lin' }); look('folk', () => lnMid(SX.hero), { ang: 0.45, I: 0.9 }); } },          // continue on your learning journey：接着走（自己的步子，不急）
          { at: 40, run: () => auto2('folk', 'at your own speed') },
          { at: 44, run: () => { const H = SX.hero; H.lookTo = 0.45; lnTurnY(H, Math.PI / 2 - 0.6); exprTo(H, 'joy'); } },          // enjoy the trip：看看路边的风景
          { at: 47, run: () => { const H = SX.hero; poseSet(H, { lamp: 1, up: 0.3 }); H.lookTo = 0; lnTurnY(H, Math.PI / 2 - 0.55); lnLampSet(SX.lamp, 1, { big: 1.4 }); SX.lamp.pulse = 1; exprTo(H, 'proud'); } },          // Never lose heart：抬起头，光更亮
          { at: 48, run: () => auto2('folk', 'Never lose heart') },
          { at: 51, run: () => { lnUnroll(4.23, 1.9); look('chopin', () => lnV(4.0 - SX.scroll, 0.06, -0.06), { ang: 1.1, I: 0.8 }); } },          // The road ahead of you may be long：前面的路一直铺下去
          { at: 62, run: () => { for (const [i, P] of SX.ridges.entries()) { P.kTo = 1; P.dl = 0.2 * i; } look('chopin', () => lnV(4.05 - SX.scroll, 0.1, -0.1), { ang: 1.2, I: 0.8 }); } },          // many mountains：一道道山梁从书页里长出来
          { at: 61, run: () => auto2('chopin', 'mountains and valleys') },
          { at: 64, run: () => { for (const P of SX.mists) P.mkTo = 1; } },          // valleys：山谷里起了雾
          { at: 69, run: () => { SX.endTo = 1; look('chopin', () => lnPropXYZ(SX.end, 0.05), { ang: 0.4, I: 1.0 }); } },          // great treasure：路的尽头亮起光
          { at: 69, run: () => auto2('chopin', 'great treasure') },
          { at: 73, run: () => { mood('ln7', 1.6); exprTo(SX.hero, 'joy'); SX.lamp.pulse = 1; SX.endPulse = 1; exprTo(SX.old, 'joy'); look('folk', () => lnMid(SX.hero), { ang: 1.2, I: 0.8 }); } },          // You will find more joy：暖光照过来
        ],
        tableau: Array(6).fill(() => {}),
      },
    };
    // ── 台阶长出来、学生上一级（第 3 段）
    const lnStepUp = (i) => { const P = SX.steps[i]; lnPropOn(P, true); P.glow = 1; for (let j = 0; j < i; j++) SX.steps[j].glow = Math.min(SX.steps[j].glow, 0.12); };
    const lnClimb = (i, dur, d = 0, hard = false, then = null) => {
      const H = SX.hero, s = STEPS[i], u = s[0] + 0.022;
      if (hard) { poseSet(H, { climb: 1 }); lnLampMode(SX.lamp, 'chest'); } else poseSet(H, { lamp: 1, slope: 0.6 });
      lnGo(H, [[u, lnZR(u) + 0.008]], dur, d, { ease: 'inout', pose: true, hop: hard ? 0.014 : 0.007, then: (F) => { poseSet(F, { lamp: 1 }); lnLampMode(SX.lamp, 'hand'); SX.steps[i].glow = 0.12; if (then) then(F); } });
    };
    // ── 两个人的手真的拉在一起：两只手都够到两人肩膀中间的同一个点
    const lnGrip = (A, ia, B, ib, d = 0) => { const T = () => { const a = toTH(A.sh[ia], 0, 0, 0), b = toTH(B.sh[ib], 0, 0, 0); return a.add(b).multiplyScalar(0.5).add(lnV(0, -0.035 * A.H, 0.004)); }; A.grip = { T, i: ia, k: 0, kTo: 1, d }; B.grip = { T, i: ib, k: 0, kTo: 1, d }; };
    const lnGripOff = (A, B, d = 0) => { for (const F of [A, B]) if (F.grip) { F.grip.kTo = 0; F.grip.d = d; } };
    // ── 桌上的东西：一样样长出来；挑的东西飞进背包
    const lnItemIn = (o, d) => { o.visible = true; SX.tw.set(o, { t: -d / 0.45, out: false, s1: 1, s0: 0.001 }); };
    const lnPickSeq = (list, d) => { SX.picks = list.map((o, i) => ({ o, t: -(d + 0.82 * i), from: o.position.clone(), done: false })); };
    const lnBagLift = () => { SX.bagLift = { t: 0 }; };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const lnTickPerson = (F, t, dt) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      poseTick(F, t, dt, 5);
      const k = (q) => F.pk[q] || 0, H = F.H;
      if (k('lamp') > 0.001) poseArm(F, 0, poseV(-0.07 * H, 0.27 * H, 0.17 * H), poseV(-1, -1, 0), k('lamp'));          // 托着光的那只手（靠读者这边）
      if (F.grip) { const g = F.grip; if (g.d > 0) g.d -= dt; else g.k = damp(g.k, g.kTo, 7, dt); if (g.k > 0.002) { F.root.updateMatrixWorld(true); poseArm(F, g.i, F.spine.worldToLocal(TH.localToWorld(g.T())), poseV(g.i ? 1 : -1, -1, 0.3), Math.min(1, g.k)); } else if (g.kTo === 0) F.grip = null; }
      if (F.nod > 0) { F.nod -= dt; F.neck.rotation.x += 0.16 * Math.max(0, Math.sin(t * 9)) * Math.min(1, F.nod); }
    };
    const EASE = { lin: (k) => k, in: (k) => k * k, out: (k) => 1 - (1 - k) * (1 - k), inout: (k) => ease(k), walk: (k) => k * (0.85 + 0.15 * k) };
    const _hp = new V3();
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { const k = SX.pc.W.t; SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      // ── 世界往后退：滑动、路铺开、山长出来
      if (SX.glide) { const w = SX.glide; w.t += dt / w.dur; if (w.t >= 0) { const k = EASE[w.e](clamp01(w.t)); SX.scroll = w.s0 + (w.s1 - w.s0) * k; SX.hoff = w.h0 + (w.h1 - w.h0) * k; if (w.t >= 1) SX.glide = null; } }
      if (SX.unroll) { const w = SX.unroll; w.t += dt / w.dur; if (w.t >= 0) { const k = ease(clamp01(w.t)); SX.rev = w.a + (w.b - w.a) * k; if (!FF && w.t < 1 && SX.road.visible) { const x = SX.rev - SX.scroll; if (Math.abs(x) < RX * 0.9) emit(lnV(x, lnSH(lnHw(SX.rev, lnZR(SX.rev)) + lnMtn(SX.rev, lnZR(SX.rev)), x, lnZR(SX.rev)) + 0.006, lnZR(SX.rev)), C(0xffe0a0), 1); } if (w.t >= 1) SX.unroll = null; } } else SX.rev = SX.revTo;
      SX.mtnK = lnRk(0) + lnRk(1) + lnRk(2);
      { const sig = `${SX.scroll.toFixed(5)}|${SX.hoff.toFixed(5)}|${SX.rev.toFixed(4)}|${SX.mtnK.toFixed(4)}`; if (sig !== SX.sig) { const landSig = `${SX.scroll.toFixed(5)}|${SX.hoff.toFixed(5)}`; if (landSig !== SX.landSig) { SX.landSig = landSig; lnLandUpdate(); } SX.sig = sig; lnRoadUpdate(); SX.moved = true; } }
      // ── 路边的东西
      for (const P of SX.props) {
        if (P.dl > 0) { P.dl -= dt; continue; }
        const k0 = P.k; P.k = P.kTo > P.k ? Math.min(P.kTo, P.k + dt / 0.5) : Math.max(P.kTo, P.k - dt / 0.4);
        if (P.k !== k0 || !P.placed) lnPropK(P);
        if (P.k !== k0 || SX.moved || !P.placed) { lnPropPlace(P); P.placed = true; }
      }
      for (const P of SX.mists) { P.mk = damp(P.mk ?? 0, P.mkTo ?? 0, 1.2, dt); P.mm.opacity = 0.5 * P.mk; P.g.visible = P.g.visible && P.mk > 0.01; }
      for (const P of SX.signs) { P.lit = damp(P.lit, P.litTo, 3, dt); if (P.litTo === 1 && P.lit > 0.97) P.litTo = 0.22; P.obj.userData.bm.emissiveIntensity = 0.75 * P.lit; }
      for (const P of SX.steps) { P.sm.emissiveIntensity = damp(P.sm.emissiveIntensity, 0.55 * P.glow, 4, dt); }
      { const e = SX.end; e.endK = damp(e.endK, SX.endTo, 1.6, dt); if (SX.endPulse > 0) SX.endPulse = Math.max(0, SX.endPulse - dt * 0.8); const k = e.endK, p = (SX.endPulse || 0); SX.endM.emissiveIntensity = 2.4 * k + 1.2 * p; SX.endHalo.material.opacity = 0.85 * k; SX.endHalo.scale.setScalar((0.06 + 0.13 * k + 0.05 * p) * 2); SX.endPool.material.opacity = 0.35 * k; SX.endCore.visible = k > 0.01; }
      if (SX.flag.g.visible) SX.flag.obj.userData.cloth.rotation.y = 0.25 * Math.sin(t * 2.4) + 0.1 * Math.sin(t * 5.1);
      // ── 人：进出场、走路（世界坐标）、站在地上
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.ps = Math.max(0.001, 1 - ease(k)); if (k >= 1) { F.root.visible = false; F.ps = 1; F.sxPop = null; SX.pops.delete(F); } }
        else { F.ps = Math.max(0.001, back(k)); if (k >= 1) { F.ps = 1; F.sxPop = null; SX.pops.delete(F); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), d = EASE[w.ease](k) * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), u = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
        const moved = Math.hypot(u - F.u, z - F.z); F.u = u; F.z = z; F.ey = (w.yFn ? w.yFn(u) : 0) + (w.hop ? w.hop * Math.sin(Math.PI * k) : 0);
        F.walking = k < 1 && !w.pose && !w.hop; if (k < 1 && moved > 1e-7 && !w.keep) { const dx = b[0] - a[0], dz = b[1] - a[1]; if (dx * dx + dz * dz > 1e-9) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } }
        if (F.walking) F.legPh += moved / (0.62 * F.H) * Math.PI;
        if (k >= 1) { F.mv = null; F.walking = false; F.ey = 0; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) lnTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      const gy = SX.pc.W.g.scale.y;
      for (const F of SX.all) { if (!F.root.visible) continue;
        const x = F.u - SX.scroll, e = lnE(x, F.z), tg = lnFoot(F.u, F.z) + F.ey * gy; if (F.snapY || !(F.yS > -1)) { F.yS = tg; F.snapY = false; } else F.yS = F.mv && F.ey ? tg : damp(F.yS, tg, 16, dt); F.baseY = F.yS; F.root.position.x = x; F.root.position.z = F.z;
        const es = clamp01((e - 0.15) * 1.6); F.root.scale.setScalar(Math.max(0.001, F.ps * es));
        lnTickPerson(F, t, dt);
        if (F.walking) walkLegs(F, F.legPh, F.mv?.amp ?? 0.85);
        if (es <= 0.001 && !F.mv && !F.sxPop) F.root.visible = false; }
      // ── 手里的光
      for (const L of SX.lamps) { const F = L.F; L.g.visible = F.root.visible && L.s > 0.003; if (!L.g.visible) { L.s = damp(L.s, L.sTo, 6, dt); continue; }
        L.k = damp(L.k, L.kTo, 3, dt); L.s = damp(L.s, L.sTo, 6, dt); L.big = damp(L.big, L.bigTo, 3, dt); if (L.pulse > 0) L.pulse = Math.max(0, L.pulse - dt * 1.4);
        lnLampAt(L, _hp); if (L.mb < 1) { L.mb = Math.min(1, L.mb + dt / 0.3); L.g.position.copy(L.from).lerp(_hp, ease(L.mb)); } else L.g.position.copy(_hp);
        const k = L.k, p = Math.sin(Math.PI * L.pulse) * 0.6, sc = F.root.scale.x;
        L.cm.color.copy(LDIM).lerp(LON, k); L.cm.emissiveIntensity = 0.1 + 2.4 * k + 1.5 * p; L.core.scale.setScalar(Math.max(0.001, L.big * L.s * (1 + 0.3 * p) * sc));
        L.halo.material.opacity = (0.04 + 0.6 * k + 0.3 * p) * L.s; L.halo.scale.setScalar((0.014 + 0.026 * k + 0.02 * p) * 2 * L.big * sc); }
      // ── 第 5 段：桌上的东西、屏幕、挑东西、背包
      if (SX.table.g.visible) {
        const it = SX.items; if (SX.scrOn) { SX.scrM.emissiveIntensity = damp(SX.scrM.emissiveIntensity, 0.9, 4, dt); if (SX.scrM.emissiveIntensity > 0.88) SX.scrOn = 0; }
        if (SX.spin > 0) { SX.spin -= dt; it.gs.rotation.y += dt * 3.2; }
        if (SX.bookPulse > 0) { SX.bookPulse = Math.max(0, SX.bookPulse - dt * 1.5); const s = 1 + 0.12 * Math.sin(Math.PI * SX.bookPulse); it.books.scale.setScalar(s); if (it.top.visible) it.top.scale.setScalar(s); }
        if (SX.scrKTo > 0 || SX.scrK > 0) { SX.scr0 += dt; SX.scrDim = damp(SX.scrDim, SX.scrDimTo, 1.5, dt);
          SX.scr.forEach((s, i) => { if (SX.picks.some((q) => q.o === s && q.t > 0)) return; const k = clamp01((SX.scr0 - s.userData.dl - i * 0.03) / 0.9), lp = lnV(0.022, 0.075, -0.006), to = s.userData.to;
            if (SX.scrK >= 1 && SX.scrKTo >= 1 && SX.scr0 > 3) { if (s.visible) { s.position.y = to.y - 0.02 * SX.scrDim + 0.003 * Math.sin(t * 1.3 + s.userData.ph); } return; }
            s.visible = k > 0; if (!s.visible) return; const e = ease(k); s.position.set(lp.x + (to.x - lp.x) * e, lp.y + (to.y - lp.y) * e + 0.012 * Math.sin(Math.PI * k), lp.z + (to.z - lp.z) * e); s.rotation.set(0, s.userData.ry * e, 0); s.scale.setScalar(Math.max(0.001, (0.3 + 0.7 * e) * s.userData.k)); });
          if (SX.scr0 > 3.2) SX.scrK = 1; }
        for (const s of SX.scr) if (s.visible) s.material.emissiveIntensity = 0.9 - 0.55 * SX.scrDim;
        // 挑：手伸过去 → 东西到手上 → 放进背包
        for (const q of SX.picks) { if (q.done) continue; q.t += dt; if (q.t < 0) continue; const H = SX.hero, o = q.o, k = q.t;
          if (k < 0.08) { o.visible = true; H.pointT = toTH(o, 0, 0, 0); H.pointI = 1; poseSet(H, { point: 1 }); lnTurn(H, 3.1, -0.045); }
          const hand = SX.tg.worldToLocal(TH.localToWorld(toTH(H.hand[1], 0, -0.02 * H.H, 0))), bag = SX.tg.worldToLocal(SX.bag.localToWorld(lnV(0, 0.05, 0)));
          if (k < 0.3) { const e = ease(k / 0.3); o.position.copy(q.from).lerp(hand, e * 0.9); }
          else if (k < 0.75) { const e = ease((k - 0.3) / 0.45); o.position.copy(hand).lerp(bag, e); o.position.y += 0.02 * Math.sin(Math.PI * e); H.pointT = toTH(SX.bag, 0, 0.04, 0); o.scale.setScalar(Math.max(0.001, 1 - 0.6 * e)); }
          else { o.visible = false; q.done = true; SX.bagM.emissiveIntensity = 0.35; poseSet(H, {}); } }
        if (SX.picks.length && SX.picks.every((q) => q.done) && !SX.picksDone) { SX.picksDone = true; }
        if (SX.bagLift) { const w = SX.bagLift; w.t += dt; const H = SX.hero; if (w.t < 0.05) { poseSet(H, { hold: 0.8, crouch: 0.15 }); lnTurn(H, 2.95, -0.04); } if (w.t > 0.4 && !SX.bagOn) { SX.bagOn = true; const wp = SX.bag.getWorldPosition(new V3()); lnBagOnBack(); SX.bagFrom = H.spine.worldToLocal(wp); SX.bagLiftK = 0; } if (SX.bagOn && SX.bagLiftK < 1) { SX.bagLiftK = Math.min(1, SX.bagLiftK + dt / 0.5); const to = lnV(0, 0.06 * H.H, -0.08 * H.H); SX.bag.position.copy(SX.bagFrom).lerp(to, ease(SX.bagLiftK)); } if (w.t > 1.0) { poseSet(H, { lamp: 1 }); SX.bagLift = null; } }
        if (SX.bagGlow > 0) { SX.bagGlow = Math.max(0, SX.bagGlow - dt * 0.8); SX.bagM.emissiveIntensity = 0.15 + 0.45 * Math.sin(Math.PI * SX.bagGlow); }
      }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      SX.moved = false;
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root), it = SX.items;
      const entities = {          // 画面里能点、能亮的东西
        hero: [SX.hero.root], lamp: [SX.lamp.core], lamps: [SX.lamp.core, ...SX.stLamps.map((L) => L.core)], sitters: roots(SX.sitters), starters: roots(SX.st), everyone: roots([SX.hero, ...SX.st]), sitLamps: SX.sitters.map((F) => SX.stLamps[SX.st.indexOf(F)].core),
        s1: [SX.signs[0].obj], s2: [SX.signs[1].obj], s3: [SX.signs[2].obj], s4: [SX.signs[3].obj], road: [SX.road], start: [SX.start.obj],
        flag: [SX.flag.obj], boulder: [SX.boulder.obj], stone: [SX.stone.obj], sst: [SX.sst.obj], steps: SX.steps.map((P) => P.obj), step0: [SX.steps[0].obj], steep: [SX.steps[4].obj, SX.steps[5].obj],
        coach: [SX.coach.root], heroCoach: roots([SX.hero, SX.coach]),
        peers: roots(SX.peers), group: roots([SX.hero, ...SX.peers]), pLamps: [SX.lamp.core, ...SX.pLamps.map((L) => L.core)], pBooks: SX.pBooks, grip: roots([SX.hero, SX.peers[0], SX.peers[1]]),
        mats: [it.books, it.top, it.tab, it.lap, it.globe, it.dic], tech: [it.tab, it.lap], res: [it.globe, it.dic], books: [it.books, it.top], screens: SX.scr, bag: [SX.bag], table: [SX.tg],
        old: [SX.old.root], oldBook: [SX.oldBook], mtn: SX.ridges.map((P) => P.obj), valleys: SX.mists.map((P) => P.obj), end: [SX.endCore],
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
