    // ── Helen and Peter at Mount Huangshan（七下 Unit 6 Section B 1b）：兄妹俩 5 月 1 日在黄山发的六条帖子。段的顺序照课本版面：Helen 的三条（7:22、9:18、10:36）在上，Peter 的三条（6:35、9:15、10:40）在下。
    //   台子脚下是一片云海，黄山从云里长出来：山道（石阶、石栏、石缝里的黄山松）→ 休息区（铺石平台、导览图、游客）→ 光明顶（宽宽的圆顶）。往上走时前一段沉回云里、新的山头升起来。
    //   这一课的巧思：同一个地方、同一片雾，两种心情。读 Helen 的帖子时，雾是流动的白色云海，远处的峰和松从云里露出来，像一幅画；
    //   读 Peter 的帖子时，同一片雾灰灰地压下来，远处什么也看不见，石阶湿得发亮。不换地方，只换光、雾的颜色和看得见的东西。
    //   两种时态由世界演出来：现在进行时是正在发生的动作（一级级往上爬、游客正在说笑、阳光正从云缝里照下来、光束在动）；一般现在时是停着的样子（雾、湿地、山）。
    //   收尾停在 Peter 最后一句：光明顶上太阳照透云海，兄妹俩都在笑，云海、松、石就是一幅山水画。
    //   事实：黄山（安徽）以奇松、怪石、云海出名；光明顶是黄山第二高峰，海拔约 1860 米，宽而平，是看云海的好地方；黄山松长在花岗岩石缝里，顶平、枝横着伸。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe9a13a;          // 强调色：阳光的暖金
    const SX = { pops: new Set(), all: [], glowM: new Set(), pulses: [], padT: 0, seqs: [], desat: [] };
    const hsV = (x, y, z) => new V3(x, y, z);
    const hsL = (a, b, k) => a + (b - a) * k;
    const hsSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const hsRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const hsHash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
    const HSWARM = new THREE.Color(0xffc477), HSTMP = new THREE.Color(), HSTMP2 = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const hsMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(hsV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), hsV(sx, sy, sz));
    const hsMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); q.deleteAttribute('normal'); q.computeVertexNormals(); return [q, c == null ? null : new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } else col.set(q.attributes.color.array, o * 3); o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const hsGlowable = (m) => { m.emissive.copy(HSWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const hsMesh = (parts, mat, o = {}) => { const me = new THREE.Mesh(hsMerge(parts), mat); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = o.frame ? false : true; if (o.noOutline) me.userData.noOutline = true; return me; };
    const hsFgM = (rough = 0.88, extra = {}) => { const m = M(0xffffff, rough, { vertexColors: true, flatShading: true, ...extra }); m.userData.inkFg = true; return hsGlowable(m); };          // 主角（山石、松）：雾灰里保住颜色、有描线
    const hsEnvM = (rough = 0.92, extra = {}) => envM(0xffffff, rough, { vertexColors: true, ...extra });
    const HSBOX = new THREE.BoxGeometry(1, 1, 1), HSSPH = new THREE.SphereGeometry(1, 12, 8), HSCYL = new THREE.CylinderGeometry(1, 1, 1, 10);
    const hb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [HSBOX, hsMx(x, y, z, rx, ry, rz, w, h, d), c];
    const hc = (x, y, z, r, h, c, rx = 0, rz = 0) => [HSCYL, hsMx(x, y, z, rx, 0, rz, r, h, r), c];
    const hsph = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [HSSPH, hsMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    // ── 黄山的花岗岩：一根根竖着的石柱，顶是圆的，身上一道道竖着的节理
    const HSG = [0xc9c3b6, 0xbdb6a8, 0xd3cdc0, 0xb3ac9f];
    const hsColGeo = (r, h, seed) => {
      const g = new THREE.CylinderGeometry(r * 0.82, r * 1.12, h, 8, 6, true), p = g.attributes.position, rr = hsRand(seed), fac = Array.from({ length: 9 }, () => 0.84 + rr() * 0.3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = (Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * 8, k = fac[Math.round(a) % 8] * (1 + 0.05 * Math.sin(y * 90 + seed)); p.setXYZ(i, x * k, y + h / 2, z * k); }
      const cap = new THREE.SphereGeometry(r * 0.9, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), cp = cap.attributes.position; for (let i = 0; i < cp.count; i++) { const a = (Math.atan2(cp.getZ(i), cp.getX(i)) + Math.PI) / (Math.PI * 2) * 8, k = fac[Math.round(a) % 8]; cp.setXYZ(i, cp.getX(i) * k, h + cp.getY(i) * 0.55, cp.getZ(i) * k); }
      return [g, cap];
    };
    const hsCol = (q, x, y0, z, r, h, seed, ci = 0) => { const [g, cap] = hsColGeo(r, h, seed), c = HSG[(seed + ci) % 4]; q.push([g, hsMx(x, y0, z, 0, seed * 0.7), c], [cap, hsMx(x, y0, z, 0, seed * 0.7), c]); };
    const hsCluster = (q, x, z, h, w, seed, y0 = -0.01) => {          // 一座石峰：中间最高的一根，旁边几根矮一些的
      const rr = hsRand(seed); hsCol(q, x, y0, z, w * 0.5, h, seed);
      for (let i = 0; i < 2; i++) { const a = rr() * 6.28, d = w * (0.42 + rr() * 0.35); hsCol(q, x + Math.cos(a) * d, y0, z + Math.sin(a) * d * 0.7, w * (0.28 + rr() * 0.16), h * (0.45 + rr() * 0.4), seed * 7 + i, i); }
    };
    // ── 黄山松：长在石缝里，树干先歪着长出来再往上，枝条横着伸，针叶一层层平平的，顶是平的
    const HSPINE = { trunk: 0x56463a, pad: 0x355240, top: 0x46654e };
    const hsPine = (q, x, y, z, s, lean = 1, arm = 1) => {
      const T = [hsV(x, y, z), hsV(x + 0.012 * s * lean, y + 0.03 * s, z), hsV(x + 0.006 * s * lean, y + 0.065 * s, z + 0.004 * s), hsV(x - 0.004 * s * lean, y + 0.095 * s, z)];
      const curve = new THREE.CatmullRomCurve3(T); q.push([new THREE.TubeGeometry(curve, 10, 0.0045 * s, 6, false), null, HSPINE.trunk]);
      const pad = (px, py, pz, r) => { q.push(hsph(px, py, pz, r, r * 0.26, r * 0.72, HSPINE.pad), hsph(px + r * 0.08, py + r * 0.12, pz, r * 0.78, r * 0.18, r * 0.56, HSPINE.top)); };
      const br = (k, dx, dy, dz, r) => { const a = curve.getPointAt(k), b = hsV(a.x + dx * 0.55, a.y + dy * 0.6 + 0.004 * s, a.z + dz * 0.55), c = hsV(a.x + dx, a.y + dy, a.z + dz); q.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c]), 6, 0.0022 * s, 5, false), null, HSPINE.trunk]); pad(c.x, c.y + 0.003 * s, c.z, r); };
      br(0.45, -0.075 * s * arm, 0.004 * s, 0.012 * s, 0.034 * s);          // 横着伸出去的长枝（迎着客人的那一枝）
      br(0.6, 0.05 * s * lean, 0.012 * s, -0.008 * s, 0.03 * s);
      br(0.78, -0.03 * s * arm, 0.018 * s, 0.006 * s, 0.03 * s);
      br(0.9, 0.022 * s, 0.02 * s, 0.004 * s, 0.026 * s);
      const t = curve.getPointAt(1); pad(t.x, t.y + 0.008 * s, t.z, 0.04 * s);          // 平平的树顶
    };
    // ── 云：一团团压扁的球
    const hsPuffs = (q, list, c) => { for (const [x, y, z, r, k = 0.42] of list) q.push(hsph(x, y, z, r * 1.2, r * Math.max(k, 0.6) * 1.1, r, c)); };
    const hsDesatPrep = (me) => { const c = me.geometry.attributes.color, a0 = Float32Array.from(c.array), g = new Float32Array(c.array.length); for (let i = 0; i < c.count; i++) { const l = 0.3 * a0[i * 3] + 0.59 * a0[i * 3 + 1] + 0.11 * a0[i * 3 + 2], v = l * 0.92 + 0.06; g[i * 3] = v; g[i * 3 + 1] = v; g[i * 3 + 2] = v * 1.02; } me.userData.c0 = a0; me.userData.cg = g; me.userData.dk = 0; SX.desat.push(me); };          // 灰掉：预先算好一份灰的顶点色，变的时候才重算
    const hsSoftTex = (seed, grey = 255) => canvasTex(128, 128, (x, w, h) => { const rr = hsRand(seed); for (let i = 0; i < 14; i++) { const cx = 30 + rr() * 68, cy = 40 + rr() * 48, r = 18 + rr() * 30, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${grey},${grey},${grey},0.6)`); g.addColorStop(1, `rgba(${grey},${grey},${grey},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); } });
    // ── 地方和尺寸：x 右、z 朝镜头、y 上。人高 HSH；台子脚下的云海面在 HSY
    const HSY = 0.028, HSH = { kid: 0.118, adult: 0.132 };
    // 山道：石阶从左前方一级级往右后方爬（Catmull-Rom 曲线，按弧长取点）
    const HSP = { pts: [[-0.3, 0.15], [-0.14, 0.09], [0.0, 0.03], [0.12, -0.03], [0.2, -0.1]], y0: 0.035, y1: 0.165, n: 20, W: 0.074 };
    HSP.curve = new THREE.CatmullRomCurve3(HSP.pts.map(([x, z]) => hsV(x, 0, z)), false, 'centripetal');
    const hsAt = (s) => { const p = HSP.curve.getPointAt(Math.min(1, Math.max(0, s))), t = HSP.curve.getTangentAt(Math.min(1, Math.max(0, s))); return { x: p.x, z: p.z, yaw: Math.atan2(t.x, t.z), fx: -t.z, fz: t.x }; };          // f：朝镜头这一侧
    const hsStep = (s) => { const i = Math.min(HSP.n - 1, Math.max(0, Math.floor(s * HSP.n))); return HSP.y0 + (i + 1) * (HSP.y1 - HSP.y0) / HSP.n; };          // 站在第几级上：那一级的面
    // 休息区：铺石平台
    const HR = { y: 0.085, x0: -0.42, x1: 0.38, z0: -0.2, z1: 0.16, bench: [0.17, 0.018], bench2: [-0.3, -0.13], board: [-0.03, -0.15], entry: [-0.44, 0.06] };
    // 光明顶：宽宽的圆顶
    const HSD = { cx: 0.08, cz: -0.1, rx: 0.29, rz: 0.17, h: 0.155 };
    const hsDome = (x, z) => { const u = (x - HSD.cx) / HSD.rx, v = (z - HSD.cz) / HSD.rz, d = 1 - u * u - v * v; return d <= 0 ? -0.012 + d * 0.08 : HSD.h * Math.pow(d, 0.38) + 0.004 * Math.sin(x * 41 + 1) * Math.sin(z * 37) * Math.min(1, d * 4); };
    const hsGroundOf = (key, x, z) => key === 'rest' ? HR.y : key === 'top' ? Math.max(0, hsDome(x, z)) : HSY;
    const hsGround = (x, z) => hsGroundOf(SX.place, x, z);
    // ── 云海（一直在台上）：一大片白色的云面，上面起伏的云头；还有几团在慢慢飘
    const hsSea = () => {
      const g = new THREE.Group();
      SX.seaM = envM(0xf4f3ef, 0.95); SX.seaM.userData.c0 = new THREE.Color(0xf4f3ef); hsGlowable(SX.seaM);
      const B = pageBase({ rx: 0.68, rz: 0.45, wob: 0.07, seed: 6, rise: 0.2, mat: SX.seaM, wash: 0xe2e6ea, washOp: 0.55, h: (x, z) => 0.022 + 0.006 * Math.sin(x * 17 + 1.3) * Math.sin(z * 13 + 0.2) + 0.004 * Math.sin(x * 37 + z * 29) });
      g.add(B); SX.seaTop = B.top;
      const q = [], rr = hsRand(11); for (let i = 0; i < 70; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()), x = Math.cos(a) * 0.62 * d, z = Math.sin(a) * 0.4 * d, r = 0.035 + rr() * 0.04; if (((x - HSD.cx) / (HSD.rx * 1.12)) ** 2 + ((z - HSD.cz) / (HSD.rz * 1.15)) ** 2 < 1 || (x > HR.x0 + 0.03 && x < HR.x1 - 0.03 && z > HR.z0 + 0.02 && z < HR.z1 - 0.02)) continue; q.push([x, 0.016 + r * 0.15, z, r, 0.5]); }
      const pq = [], r2 = hsRand(12); for (const [x, y, z, r] of q) { pq.push(hsph(x, y, z, r * 1.25, r * 0.62, r * 0.95, 0xffffff)); for (let k = 0; k < 3; k++) { const a = r2() * 6.28, d = r * (0.55 + r2() * 0.4), rr2 = r * (0.45 + r2() * 0.3); pq.push(hsph(x + Math.cos(a) * d, y + rr2 * 0.1, z + Math.sin(a) * d * 0.8, rr2 * 1.15, rr2 * 0.66, rr2, 0xffffff)); } }          // 一团团积云：中间一个大的，旁边几个小的堆着
      SX.billowM = envM(0xf6f5f2, 0.98, { vertexColors: true }); SX.billowM.userData.c0 = new THREE.Color(0xf6f5f2); hsGlowable(SX.billowM);
      SX.billows = hsMesh(pq, SX.billowM, { shadow: false, noOutline: true }); { const P = SX.billows.geometry.attributes.position, Cc = SX.billows.geometry.attributes.color; for (let i = 0; i < P.count; i++) { const k = hsSS(0.012, 0.06, P.getY(i)), v = 0.9 + 0.1 * k; Cc.setXYZ(i, v, v, v * 1.01); } }          // 云头：底下略灰、顶上白
      SX.billows.receiveShadow = true; g.add(SX.billows);
      return g;
    };
    const hsDrift = () => {          // 飘着的云团：一个实例网格（成片的零件合起来画），读 Helen 的帖子时流得快些
      const N = 30, m = envM(0xf8f7f4, 0.98); SX.driftM = m; m.userData.c0 = new THREE.Color(0xf8f7f4); m.transparent = true; m.opacity = 0.6; m.depthWrite = false;
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), m, N); im.castShadow = false; im.receiveShadow = false; im.raycast = () => {}; im.userData.noFrame = true; im.userData.noOutline = true; im.frustumCulled = false;
      const rr = hsRand(23); SX.driftP = Array.from({ length: N }, (_, i) => { const back = i % 3 !== 0; return { x: -0.7 + rr() * 1.4, z: back ? -0.28 - rr() * 0.16 : 0.18 + rr() * 0.12, y: back ? 0.06 + rr() * 0.09 : 0.04 + rr() * 0.03, r: 0.03 + rr() * 0.035, v: 0.6 + rr() * 0.8, ph: rr() * 6 }; });          // 大多在群峰之间绕着走，少数在台前
      return im;
    };
    // 远处的群峰（一直在台上）：五座石峰，两座上有松；远处更淡
    const HSFAR = [[-0.44, -0.3, 0.24, 0.07, 31], [-0.25, -0.4, 0.34, 0.08, 32], [-0.04, -0.45, 0.27, 0.07, 33], [0.5, -0.38, 0.3, 0.075, 34], [0.62, -0.22, 0.2, 0.06, 35]];
    const hsFar = () => {
      const g = new THREE.Group(), q = [], pq = [];
      for (const [x, z, h, w, s] of HSFAR) hsCluster(q, x, z, h, w, s);
      hsPine(pq, -0.235, 0.34 * 0.9, -0.38, 0.6, 1, 1); hsPine(pq, 0.49, 0.3 * 0.88, -0.36, 0.55, -1, -1); hsPine(pq, -0.43, 0.24 * 0.85, -0.28, 0.45, 1, 1);
      const m = envM(0xffffff, 0.92, { vertexColors: true, flatShading: true }); m.userData.far = true; hsGlowable(m); SX.farM = m; const me = hsMesh(q, m); g.add(me); SX.farRock = me;
      const pm = envM(0xffffff, 0.9, { vertexColors: true }); pm.userData.far = true; hsGlowable(pm); SX.farPineM = pm; SX.farPine = hsMesh(pq, pm); g.add(SX.farPine);
      return g;
    };
    // ── 第 1、4 段：山道。石阶沿着一道花岗岩山脊从左前方爬向右后方，靠镜头这边一排石柱拴着铁链；右边一座高高的石峰，肩上一棵黄山松，长枝伸向云海
    const HSHERO = [0.3, -0.19];
    const hsRidge = (x, z) => {          // 石阶下面那道山脊：沿着石阶，两边落进云里
      let best = 9, bs = 0; for (let i = 0; i <= 48; i++) { const s = i / 48, a = hsAt(s), d = Math.hypot(x - a.x, z - a.z); if (d < best) { best = d; bs = s; } }
      const top = HSP.y0 + (HSP.y1 - HSP.y0) * bs, n = 0.006 * Math.sin(x * 47 + 1.1) * Math.sin(z * 39 + 0.3);
      return top - 0.004 - 1.5 * Math.max(0, best - HSP.W / 2 - 0.012) + n * Math.min(1, Math.max(0, best - HSP.W / 2) * 30);
    };
    const hsPathSet = () => {
      const g = new THREE.Group(), q = [], qr = [], st = [], rail = [], pq = [], pq2 = [];
      { const X0 = -0.46, X1 = 0.46, Z0 = -0.3, Z1 = 0.26, N = 70, M2 = 44, V = [], pos = [], col = [], C = new THREE.Color();          // 山脊：一整块花岗岩（扁平着色，一面一个深浅）
        for (let j = 0; j <= M2; j++) for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * j / M2; V.push(hsV(x, hsRidge(x, z), z)); }
        for (let j = 0; j < M2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; for (const t of [[a, c, b], [b, c, d]]) { const P3 = t.map((k) => V[k]); if (Math.max(...P3.map((p) => p.y)) < 0.0) continue; const h = hsHash(Math.floor(i / 6), Math.floor(j / 4)); C.setHex(HSG[Math.floor(h * 4) % 4]).lerp(new THREE.Color(0x9c958a), Math.max(0, 0.4 - P3[0].y * 3)); for (const p of P3) { pos.push(p.x, Math.max(-0.02, p.y), p.z); col.push(C.r, C.g, C.b); } } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); q.push([geo, null, null]); }
      for (let i = 0; i < HSP.n; i++) { const s = (i + 0.5) / HSP.n, a = hsAt(s), top = hsStep(s), L = HSP.curve.getLength() / HSP.n; st.push(hb(a.x, top / 2, a.z, HSP.W, top, L * 1.12, i % 2 ? 0xb9b2a5 : 0xb0a99b, a.yaw)); }          // 石阶：每一级都实心落到底
      for (let i = 0; i <= HSP.n; i += 3) { const s = Math.min(0.995, i / HSP.n), a = hsAt(s), top = hsStep(s), px = a.x + a.fx * (HSP.W / 2 + 0.006), pz = a.z + a.fz * (HSP.W / 2 + 0.006); rail.push(hb(px, (top + 0.032) / 2, pz, 0.008, 0.032 + top, 0.008, 0x8d877c, a.yaw), hb(px, top + 0.033, pz, 0.011, 0.004, 0.011, 0x7f796f, a.yaw)); }          // 石栏的柱
      for (let i = 0; i + 3 <= HSP.n; i += 3) { const s0 = Math.min(0.995, i / HSP.n), s1 = Math.min(0.995, (i + 3) / HSP.n), a0 = hsAt(s0), a1 = hsAt(s1), o = HSP.W / 2 + 0.006;
        const A0 = hsV(a0.x + a0.fx * o, hsStep(s0) + 0.028, a0.z + a0.fz * o), A1 = hsV(a1.x + a1.fx * o, hsStep(s1) + 0.028, a1.z + a1.fz * o), mid = A0.clone().lerp(A1, 0.5); mid.y -= 0.007; rail.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A0, mid, A1]), 8, 0.0011, 4, false), null, 0x3c3e42]); }          // 铁链
      hsCol(qr, HSHERO[0], -0.01, HSHERO[1], 0.055, 0.34, 51); hsCol(qr, HSHERO[0] + 0.07, -0.01, HSHERO[1] + 0.02, 0.04, 0.22, 52, 1); hsCol(qr, HSHERO[0] - 0.06, -0.01, HSHERO[1] - 0.03, 0.035, 0.26, 53, 2); hsCol(qr, HSHERO[0] + 0.03, -0.01, HSHERO[1] + 0.07, 0.035, 0.16, 54, 3);          // 右边的高石峰
      hsCol(qr, -0.1, -0.01, -0.2, 0.045, 0.2, 55, 1); hsCol(qr, -0.05, -0.01, -0.24, 0.035, 0.26, 56, 2);          // 石阶后面一座矮些的石峰
      hsPine(pq, HSHERO[0] - 0.035, 0.29, HSHERO[1] + 0.03, 1.35, -1, 1);
      hsPine(pq2, -0.06, 0.22, -0.22, 0.6, 1, 1);
      SX.pathRockM = hsFgM(); SX.ridge = hsMesh(q, SX.pathRockM); g.add(SX.ridge); SX.heroRock = hsMesh(qr, SX.pathRockM); g.add(SX.heroRock);
      SX.stepM = hsFgM(0.8); SX.steps = hsMesh(st, SX.stepM); g.add(SX.steps);
      SX.railM = hsFgM(0.7); g.add(hsMesh(rail, SX.railM));
      SX.pineM = hsFgM(0.9); SX.pine = hsMesh(pq, SX.pineM); g.add(SX.pine); hsDesatPrep(SX.pine); SX.pine2 = hsMesh(pq2, SX.pineM); g.add(SX.pine2); hsDesatPrep(SX.pine2);
      // 石阶上的水洼：湿了才亮（Peter 的帖子）
      SX.puddleM = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0 }); SX.puddleM.userData.inkFg = true; SX.puddleM.userData.base = SX.puddleM.color.clone(); hsGlowable(SX.puddleM);
      const pd = []; for (const s of [0.12, 0.27, 0.41, 0.55, 0.7, 0.84]) { const a = hsAt(s), top = hsStep(s); pd.push(hsph(a.x + (hsHash(s * 9, 1) - 0.5) * 0.03, top + 0.0006, a.z, 0.012 + hsHash(s, 3) * 0.008, 0.0004, 0.007, 0xffffff, 0, a.yaw)); }
      SX.puddles = hsMesh(pd, SX.puddleM, { shadow: false, noOutline: true }); g.add(SX.puddles);
      return g;
    };
    // ── 第 2、5 段：休息区。一块铺石平台，后面是石壁和一棵松；左边几级台阶上来；导览图（只有路线和一个点，不写字）；两条石凳；靠外一圈石栏和铁链
    const hsRestSet = () => {
      const g = new THREE.Group(), sh = new THREE.Shape(), { x0, x1, z0, z1 } = HR, rc = 0.05;
      sh.moveTo(x0 + rc, -z1); sh.lineTo(x1 - rc, -z1); sh.quadraticCurveTo(x1, -z1, x1, -z1 + rc); sh.lineTo(x1, -z0 - rc); sh.quadraticCurveTo(x1, -z0, x1 - rc, -z0); sh.lineTo(x0 + rc, -z0); sh.quadraticCurveTo(x0, -z0, x0, -z0 - rc); sh.lineTo(x0, -z1 + rc); sh.quadraticCurveTo(x0, -z1, x0 + rc, -z1);
      const body = new THREE.ExtrudeGeometry(sh, { depth: HR.y, bevelEnabled: false }); body.rotateX(-Math.PI / 2);
      SX.platM = hsGlowable(M(0xa9a397, 0.9)); SX.platM.userData.inkFg = true; const bm = new THREE.Mesh(body, SX.platM); bm.castShadow = true; bm.receiveShadow = true; bm.raycast = () => {}; bm.userData.noFrame = true; g.add(bm);
      const tex = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#c6c0b3'; x.fillRect(0, 0, w, h); const rr = hsRand(9); for (let j = 0; j < 8; j++) { let px = -rr() * 80; while (px < w) { const L = 70 + rr() * 90, v = rr() * 16 - 8; x.fillStyle = `rgb(${196 + v},${190 + v},${178 + v})`; x.fillRect(px + 2, j * 64 + 2, L - 4, 60); px += L; } } for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(110,104,96,${0.04 + rr() * 0.05})`; x.beginPath(); x.ellipse(rr() * w, rr() * h, 3 + rr() * 14, 2 + rr() * 8, rr() * 3, 0, 7); x.fill(); } });
      tex.repeat.set(1 / (x1 - x0), 1 / (z1 - z0)); tex.offset.set(-x0 / (x1 - x0), z1 / (z1 - z0));
      const top = new THREE.ShapeGeometry(sh); top.rotateX(-Math.PI / 2); SX.platTopM = hsGlowable(M(0xffffff, 0.92, { map: tex })); SX.platTopM.userData.inkFg = true; SX.platTopM.userData.inkKeepTextures = true;
      const tm = new THREE.Mesh(top, SX.platTopM); tm.position.y = HR.y + 0.0006; tm.receiveShadow = true; tm.raycast = () => {}; tm.userData.noFrame = true; g.add(tm); SX.plat = [bm, tm];
      const q = [], pq = [], fur = [];
      for (const [i, x, h] of [[0, -0.4, 0.2], [1, -0.32, 0.27], [2, -0.2, 0.17], [3, 0.02, 0.15], [4, 0.13, 0.22], [5, 0.24, 0.3], [6, 0.33, 0.24]]) { const rr = hsRand(80 + i); hsCol(q, x, -0.01, z0 - 0.04 - rr() * 0.04, 0.042 + rr() * 0.015, h, 80 + i, i); }          // 后面几根石柱，中间留着缝看得见远处的峰
      hsPine(pq, 0.26, 0.26, -0.22, 0.9, -1, -1);
      for (let i = 0; i < 4; i++) fur.push(hb(x0 - 0.012 - i * 0.022, HR.y - (i + 1) * 0.016 + 0.008, HR.entry[1], 0.024, 0.016 * (4 - i) + 0.002, 0.07, 0xaba496));          // 左边上来的几级台阶
      for (const [bx, bz] of [HR.bench, HR.bench2]) fur.push(hb(bx, HR.y + 0.034, bz, 0.1, 0.008, 0.032, 0x9c968b), hb(bx - 0.036, HR.y + 0.015, bz, 0.012, 0.03, 0.026, 0x8f897e), hb(bx + 0.036, HR.y + 0.015, bz, 0.012, 0.03, 0.026, 0x8f897e));          // 石凳
      { const [mx, mz] = HR.board; fur.push(hb(mx - 0.045, HR.y + 0.05, mz, 0.007, 0.1, 0.007, 0x6d5f50), hb(mx + 0.045, HR.y + 0.05, mz, 0.007, 0.1, 0.007, 0x6d5f50), hb(mx, HR.y + 0.098, mz - 0.002, 0.104, 0.074, 0.005, 0x6d5f50), hb(mx, HR.y + 0.139, mz, 0.11, 0.008, 0.016, 0x5c5045)); }          // 导览图的木架
      const railAt = (pts) => { for (let i = 0; i < pts.length; i++) { const [px, pz] = pts[i]; fur.push(hb(px, HR.y + 0.017, pz, 0.008, 0.034, 0.008, 0x8d877c), hb(px, HR.y + 0.035, pz, 0.011, 0.004, 0.011, 0x7f796f)); if (i) { const [qx, qz] = pts[i - 1], A0 = hsV(qx, HR.y + 0.03, qz), A1 = hsV(px, HR.y + 0.03, pz), mid = A0.clone().lerp(A1, 0.5); mid.y -= 0.006; fur.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A0, mid, A1]), 8, 0.0011, 4, false), null, 0x3c3e42]); } } };
      railAt([[-0.36, z1 - 0.012], [-0.24, z1 - 0.012], [-0.12, z1 - 0.012], [0.0, z1 - 0.012], [0.12, z1 - 0.012], [0.24, z1 - 0.012], [x1 - 0.03, z1 - 0.02], [x1 - 0.012, 0.05], [x1 - 0.012, -0.06]]);
      SX.restRockM = hsFgM(); g.add(hsMesh(q, SX.restRockM)); SX.restPineM = hsFgM(0.9); SX.restPine = hsMesh(pq, SX.restPineM); g.add(SX.restPine); hsDesatPrep(SX.restPine); g.add(hsMesh(fur, hsFgM(0.8)));
      // 导览图：画着几座山和一条之字形的路，一个点（我们在这里）沿路往上走（make good progress）
      { const [mx, mz] = HR.board, bt = canvasTex(256, 192, (x, w, h) => { x.fillStyle = '#e9e2cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9cbc0'; x.beginPath(); x.moveTo(0, h); x.lineTo(40, 90); x.lineTo(70, 120); x.lineTo(120, 30); x.lineTo(150, 80); x.lineTo(200, 20); x.lineTo(256, 100); x.lineTo(256, h); x.fill(); x.strokeStyle = '#7a8070'; x.lineWidth = 3; x.stroke(); });
        bt.colorSpace = THREE.SRGBColorSpace; const fm = M(0xffffff, 0.85, { map: bt }); fm.userData.inkFg = true; fm.userData.inkKeepTextures = true; SX.boardM = hsGlowable(fm);
        const face = mesh(new THREE.PlaneGeometry(0.096, 0.066), fm, g, mx, HR.y + 0.098, mz + 0.0008); face.castShadow = false;
        const R = [[-0.04, -0.026], [-0.012, -0.018], [-0.03, -0.006], [0.0, 0.002], [-0.014, 0.012], [0.016, 0.02], [0.032, 0.027]].map(([u, v]) => hsV(mx + u, HR.y + 0.098 + v, mz + 0.002)); SX.routeC = new THREE.CatmullRomCurve3(R, false, 'centripetal');
        const rt = inkLine(R, 0.0011, 0x4b4a46); g.add(rt);
        const pm = new THREE.MeshStandardMaterial({ color: LESSON_ACCENT, roughness: 0.6, emissive: new THREE.Color(LESSON_ACCENT), emissiveIntensity: 0.25 }); pm.userData.inkFg = true; SX.progM = hsGlowable(pm);
        SX.progLine = new THREE.Mesh(new THREE.TubeGeometry(SX.routeC, 60, 0.0016, 5, false), pm); SX.progLine.position.z = 0.0004; SX.progLine.raycast = () => {}; SX.progLine.userData.noFrame = true; SX.progLine.userData.noOutline = true; g.add(SX.progLine);
        SX.progN = SX.progLine.geometry.index.count; SX.progLine.geometry.setDrawRange(0, 0);
        SX.dot = mesh(new THREE.SphereGeometry(0.0042, 12, 8), pm, g, 0, 0, 0); SX.dot.userData.noOutline = true; }
      // 平台外沿的雾（天气不好）：几团贴着平台边的雾
      return g;
    };
    // ── 第 3、6 段：光明顶。宽宽的圆顶（黄山第二高峰，顶上平而宽），边上几块圆石，靠外一段石栏
    const hsTopSet = () => {
      const g = new THREE.Group(), N = 72, M2 = 44, X0 = HSD.cx - HSD.rx * 1.12, X1 = HSD.cx + HSD.rx * 1.12, Z0 = HSD.cz - HSD.rz * 1.15, Z1 = HSD.cz + HSD.rz * 1.15, pos = [], col = [], idx = [], C = new THREE.Color();
      for (let j = 0; j <= M2; j++) for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * j / M2, y = hsDome(x, z); pos.push(x, Math.max(-0.02, y), z); const h = hsHash(Math.floor(x * 14), Math.floor(z * 14)) * 0.6 + hsHash(Math.floor(x * 31 + 3), Math.floor(z * 31)) * 0.4; C.setHex(0xcdc7ba).lerp(new THREE.Color(0xa9a295), h * 0.55 + Math.max(0, 0.3 - y * 3)); col.push(C.r, C.g, C.b); }
      for (let j = 0; j < M2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]) < -0.015) continue; idx.push(a, c, b, b, c, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      SX.domeM = hsGlowable(M(0xffffff, 0.92, { vertexColors: true })); SX.domeM.userData.inkFg = true; const dm = new THREE.Mesh(geo, SX.domeM); dm.castShadow = true; dm.receiveShadow = true; dm.raycast = () => {}; dm.userData.noFrame = true; g.add(dm); SX.dome = dm;          // 光明顶：圆圆的花岗岩顶，平而宽
      const q = [], fur = [], pq = [];
      for (const [x, z, r, s, hh] of [[HSD.cx + 0.27, HSD.cz - 0.12, 0.04, 94, 0.17], [HSD.cx + 0.31, HSD.cz - 0.05, 0.028, 95, 0.1], [HSD.cx - 0.31, HSD.cz - 0.09, 0.03, 91, 0.08]]) hsCol(q, x, -0.01, z, r, hh, s);          // 右边一块石头（上面长着松）、左边一块矮的
      hsPine(pq, HSD.cx + 0.255, 0.16, HSD.cz - 0.1, 0.85, -1, -1);
      const edge = (x) => HSD.cz + HSD.rz * 0.8 * Math.sqrt(Math.max(0, 1 - ((x - HSD.cx) / (HSD.rx * 0.9)) ** 2));
      for (let i = 0; i < 6; i++) { const x = HSD.cx - 0.2 + i * 0.08, z = edge(x), y = Math.max(0, hsDome(x, z)); fur.push(hb(x, y + 0.012, z, 0.008, 0.034, 0.008, 0x8d877c), hb(x, y + 0.03, z, 0.011, 0.004, 0.011, 0x7f796f)); if (i) { const xp = x - 0.08, zp = edge(xp), yp = Math.max(0, hsDome(xp, zp)); const A0 = hsV(xp, yp + 0.025, zp), A1 = hsV(x, y + 0.025, z), mid = A0.clone().lerp(A1, 0.5); mid.y -= 0.006; fur.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A0, mid, A1]), 8, 0.0011, 4, false), null, 0x3c3e42]); } }          // 靠外一段石栏
      g.add(hsMesh(q, hsFgM())); g.add(hsMesh(fur, hsFgM(0.8))); SX.topPineM = hsFgM(0.9); SX.topPine = hsMesh(pq, SX.topPineM); g.add(SX.topPine); hsDesatPrep(SX.topPine);
      return g;
    };
    // ── 天上的云和太阳（第 3、6 段）：后上方一片云，云缝里透出太阳，光一束束照下来，在云海上慢慢扫过
    const HSUN = hsV(0.17, 0.27, -0.62);
    const hsSky = () => {
      const g = new THREE.Group(), q = [];
      hsPuffs(q, [[0.02, 0.25, -0.6, 0.045, 0.8], [0.07, 0.28, -0.62, 0.05, 0.8], [0.0, 0.29, -0.63, 0.035, 0.8], [0.27, 0.25, -0.6, 0.045, 0.8], [0.32, 0.28, -0.62, 0.05, 0.8], [0.37, 0.25, -0.6, 0.035, 0.8], [0.12, 0.235, -0.58, 0.03, 0.7], [0.22, 0.235, -0.58, 0.03, 0.7]], 0xffffff);          // 两团云，太阳在中间的云缝里
      SX.skyCloudM = hsGlowable(envM(0xeceae6, 0.98, { vertexColors: true, transparent: true, opacity: 0 })); SX.skyCloudM.userData.c0 = new THREE.Color(0xeceae6);
      SX.skyCloud = hsMesh(q, SX.skyCloudM, { shadow: false, noOutline: true }); g.add(SX.skyCloud);
      const sm = new THREE.MeshStandardMaterial({ color: 0xffe2a0, roughness: 0.6, emissive: new THREE.Color(0xffc860), emissiveIntensity: 1.2, transparent: true, opacity: 0 }); sm.userData.inkFg = true; sm.userData.base = sm.color.clone(); SX.sunM = sm;
      SX.sun = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), sm); SX.sun.position.copy(HSUN); SX.sun.raycast = () => {}; SX.sun.userData.noFrame = true; SX.sun.userData.noOutline = true; g.add(SX.sun);
      SX.halo = glowHalo(0.22, 0xffcf7a, 0); SX.halo.position.copy(HSUN); g.add(SX.halo);
      const bt = canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.1, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0.0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); });
      SX.beams = []; for (const [tx, tz, w] of [[-0.4, -0.12, 0.09], [-0.24, 0.02, 0.11], [-0.14, -0.22, 0.08], [0.42, 0.04, 0.09]]) {
        const m = new THREE.MeshBasicMaterial({ map: bt, color: 0xffc85a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });          // 普通混合：白云上也看得见金色的光
        const L = 0.46, geo = new THREE.PlaneGeometry(1, L, 1, 1); geo.translate(0, -L / 2, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > -1e-4) p.setX(i, p.getX(i) * 0.12);          // 上窄下宽
        const b = new THREE.Mesh(geo, m); b.position.set(HSUN.x, HSUN.y - 0.06, HSUN.z + 0.02); b.scale.set(w, 1, 1); b.raycast = () => {}; b.userData.noFrame = true; b.userData.noOutline = true; b.renderOrder = 4; g.add(b);
        const dir = hsV(tx, HSY + 0.02, tz).sub(b.position); b.userData = { ...b.userData, dir, len: dir.length(), m }; b.scale.y = dir.length() / L; SX.beams.push(b); }
      SX.mHalo = glowHalo(0.3, 0xffd9a0, 0); SX.mHalo.position.set(-0.12, 0.2, -0.62); TH.add(SX.mHalo);          // 早上的太阳藏在远处的云后面，透出一片暖光（Helen 眼里）
      SX.sunPool = glowPool(0.16, 0xffc86a, 0); SX.sunPool.material.blending = THREE.NormalBlending; SX.sunPool.position.set(-0.28, HSY + 0.03, -0.06); SX.sunPool.scale.set(1.6, 1, 1); g.add(SX.sunPool);
      return g;
    };
    // ── 雾：一团团贴着山、挡在远处的柔光片（Peter 眼里浓，Helen 眼里淡）
    const hsFog = () => {
      const g = new THREE.Group(); SX.fogS = [];
      const L = [[-0.32, 0.06, 0.2, 0.26, 0.35], [-0.05, 0.07, 0.18, 0.24, 0.3], [0.22, 0.09, 0.1, 0.24, 0.6], [0.05, 0.14, -0.12, 0.26, 0.8], [0.3, 0.18, -0.2, 0.26, 1], [-0.45, 0.13, -0.03, 0.26, 0.85], [-0.4, 0.15, -0.3, 0.3, 1], [-0.12, 0.16, -0.36, 0.32, 1], [0.2, 0.17, -0.36, 0.32, 1], [0.42, 0.14, -0.28, 0.24, 1], [-0.26, 0.19, -0.4, 0.2, 0.9], [0.36, 0.19, -0.38, 0.2, 0.9], [-0.2, 0.12, -0.18, 0.3, 0.9], [0.4, 0.12, 0.02, 0.26, 0.7], [-0.5, 0.08, 0.12, 0.24, 0.7], [0.5, 0.08, 0.14, 0.22, 0.6]];
      L.forEach(([x, y, z, s, w], i) => { const m = new THREE.SpriteMaterial({ map: hsSoftTex(100 + i), color: 0xa7acb0, transparent: true, opacity: 0, depthWrite: false, fog: false }); const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(s * 1.6, s, 1); sp.raycast = () => {}; sp.userData.noFrame = true; sp.userData.noOutline = true; sp.renderOrder = 5; g.add(sp); SX.fogS.push({ sp, m, x, y, z, w, ph: i * 1.7 }); });
      // 能亮的雾团（the heavy fog、the weather）：贴着石阶和平台边的几团
      const q = []; hsPuffs(q, [[-0.46, 0.1, 0.13, 0.055, 0.6], [-0.4, 0.16, -0.24, 0.06, 0.6], [0.44, 0.13, 0.06, 0.055, 0.6], [0.36, 0.2, -0.26, 0.06, 0.6], [0.06, 0.09, 0.24, 0.05, 0.55], [-0.1, 0.2, -0.27, 0.055, 0.6], [-0.22, 0.08, 0.22, 0.045, 0.55]], 0xffffff);
      SX.bankM = hsGlowable(new THREE.MeshStandardMaterial({ color: 0xb3b8bc, roughness: 1, vertexColors: true, transparent: true, opacity: 0, depthWrite: false })); SX.bankM.userData.base = SX.bankM.color.clone();
      SX.bank = new THREE.Group(); SX.bankParts = q.map((pt) => { const me = hsMesh([pt], SX.bankM, { shadow: false, noOutline: true }); me.renderOrder = 4; SX.bank.add(me); return me; }); g.add(SX.bank);          // 一团一个网格：点哪一团都认得出是雾
      return g;
    };
    // ── 画：读到 painting、最后站在山顶时，石峰和松上一笔笔的墨线（皴）画出来
    const hsInkLines = () => {
      const g = new THREE.Group(); SX.inks = [];
      const add = (pts, w) => { const l = inkLine(pts, w, 0x2a2a2e); l.geometry.setDrawRange(0, 0); l.userData.n = l.geometry.index.count; g.add(l); SX.inks.push(l); };
      for (const [x, z, h, w, s] of HSFAR) for (let k = 0; k < 3; k++) { const ox = (k - 1) * w * 0.32, top = h * (k === 1 ? 0.96 : 0.7), pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(hsV(x + ox + Math.sin(t * 7 + s) * 0.004, top - t * (top - 0.06), z + w * 0.6)); } add(pts, 0.0009); }
      return g;
    };
    // ── 人
    const hsPerson = (o = {}) => {
      const H = o.H ?? HSH.adult, mats = [], mk = (c, r = 0.8) => { const m = M(c, r); m.userData.inkFg = true; hsGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe4bb98, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin: thigh, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.skinM = skin; P.topM = top; P.shoeM = shoe;
      P.feet = P.shin.map((s) => s.children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry'));
      hairCap(P, hair, 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.058 * H, 0.03 * H); f.scale.set(1.8, 0.38, 1.0); }          // 刘海（往上收一点，不压住眼睛）
      if (o.pack != null) { const pm = mk(o.pack, 0.8); mesh(new THREE.BoxGeometry(0.11 * H, 0.15 * H, 0.055 * H), pm, P.spine, 0, 0.18 * H, -0.075 * H); }          // 背包
      if (o.collar) { const cm = mk(o.collar, 0.85); const c = mesh(new THREE.TorusGeometry(0.03 * H, 0.011 * H, 6, 16), cm, P.spine, 0, 0.312 * H, 0.002 * H); c.rotation.x = Math.PI / 2; }          // 冲锋衣的领子
      if (o.poncho != null) {          // 雨衣（黄山上起雾下雨，游客常穿）：从肩上垂下来，帽兜戴在头上
        const pm = mk(o.poncho, 0.55); const cape = mesh(lathe([[0.03 * H, 0.33 * H], [0.085 * H, 0.27 * H], [0.11 * H, 0.12 * H], [0.125 * H, -0.05 * H], [0.13 * H, -0.13 * H]], 18), pm, P.spine, 0, -0.04 * H, 0); cape.material.side = THREE.DoubleSide; cape.scale.z = 0.82;
        const hd = mesh(new THREE.SphereGeometry(0.066 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), pm, P.head, 0, 0.012 * H, -0.02 * H); hd.scale.set(1.0, 1.05, 1.08); hd.rotation.x = -0.85;          // 帽兜戴在后脑勺上，脸露出来
        for (const i of [0, 1]) mesh(limb(0.026 * H, 0.022 * H, 0.15 * H, 0.002 * H), pm, P.sh[i]); }
      if (o.cap != null) { const cm = mk(o.cap, 0.6); const c = mesh(new THREE.SphereGeometry(0.064 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.03 * H, -0.006 * H); c.scale.set(0.97, 0.92, 1.05); c.rotation.x = -0.18; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.042 * H, 0.004 * H, 16, 1, false, -0.8, 1.6), cm, P.head, 0, 0.04 * H, 0.034 * H); br.rotation.x = -0.12; br.scale.set(0.9, 1, 0.85); }
      if (o.glasses) { const gm = mk(0x2a2a2e, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.014 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = HSY; P.seat = 0; P.sOn = null; SX.all.push(P); return P;
    };
    // ── 人的进出、走动（平地上和石阶上）
    const hsIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const hsOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) { F.mv = null; F.st = null; } SX.pops.add(F); };
    const hsStop = (F) => { F.mv = null; F.st = null; if (F.walkOn) { F.walkOn = null; if (F.pzKeep) poseSet(F, F.pzKeep); F.pzKeep = null; } };
    const hsPut = (F, x, z, face, d = 0) => { hsStop(F); F.sOn = null; F.onP = SX.place; F.root.position.set(x, hsGround(x, z), z); F.gy = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) hsIn(F, d); };
    const hsPutS = (F, s, d = 0, back = false) => { hsStop(F); const a = hsAt(s); F.sOn = s; F.onP = 'path'; F.root.position.set(a.x, hsStep(s), a.z); F.gy = null; F.root.rotation.y = a.yaw + (back ? Math.PI : 0); F.yaw = null; if (!F.root.visible || F.pop?.out) hsIn(F, d); };
    const hsWalk = (F, pts, dur, d = 0, face = null, o = {}) => { F.st = null; const P = [F.root.position.clone(), ...pts.map(([x, z]) => hsV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face, ease: o.ease !== false }; };
    const hsClimb = (F, s1, dur, d = 0, face = null) => { F.mv = null; F.st = { a: F.sOn ?? 0, b: s1, t: -d / dur, dur, face }; };          // 沿石阶一级级往上（或往下）
    const hsSit = (F, on, seat = 0) => { F.chair = on ? 1 : 0; F.seat = on ? seat : 0; poseSet(F, on ? { sit: 1 } : {}); };
    const hsAct = (F, k, o = {}) => { F.act = k ? { k, t: 0, ...o } : null; };
    const hsTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy, 0);
    const hsSeq = (items) => { SX.seqs.push({ t: 0, items: items.map((x) => ({ ...x })) }); };          // 一串跟着时间走的小动作（快进、拨时间时也一样走）
    // ── 亮：常亮（暖光）、脉冲
    const hsPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const hsGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const hsSkin = (F) => F.mats.filter((m) => m !== F.faceM);
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', 0.0, 0.16, -0.06, 1.06, 0.3, 0.52, TH); frameBox('stageC', 0.0, 0.17, 0.03, 1.06, 0.32, 0.7, TH);
      const pc = (SX.pc = {});
      pc.sea = piece(hsSea(), 0, 0, false); pc.far = piece(hsFar(), 0, 0, false);
      pc.path = piece(hsPathSet(), 0, 0, false); pc.rest = piece(hsRestSet(), 0, 0, false); pc.top = piece(hsTopSet(), 0, 0, false);
      SX.drift = hsDrift(); TH.add(SX.drift); SX.sky = hsSky(); TH.add(SX.sky); SX.fog = hsFog(); TH.add(SX.fog); SX.ink = hsInkLines(); TH.add(SX.ink);
      // 人：Helen（紫色冲锋衣、马尾、小背包）、Peter（蓝色冲锋衣、白球鞋）、爸爸妈妈；休息区里四个穿雨衣的游客
      SX.helen = hsPerson({ H: HSH.kid, girl: true, tail: true, top: 0x86598c, collar: 0x6e4874, pants: 0x3e3f4a, shoe: 0x4a4650, hair: 0x221812, pack: 0x5a5f6e });
      SX.peter = hsPerson({ H: HSH.kid + 0.004, top: 0x3d6db0, collar: 0x2f5a96, pants: 0x3a3f4a, shoe: 0xeeebe4, hair: 0x18120f, pack: 0x4f5a4a });
      SX.mum = hsPerson({ H: HSH.adult - 0.004, girl: true, bob: true, top: 0xb39a7c, pants: 0x4e4b56, hair: 0x2a1c14 });
      SX.dad = hsPerson({ H: HSH.adult + 0.006, top: 0x6f7b6a, pants: 0x3a3f4a, hair: 0x18120f, cap: 0x4a5546 });
      SX.tour = [[0xd8b44a, true], [0x4f9a94, false], [0xc8604e, true], [0x6f8fc0, false]].map(([c, girl], i) => hsPerson({ H: HSH.adult - 0.006 + (i % 2) * 0.006, girl, tail: girl && i === 0, bob: girl && i === 2, poncho: c, top: 0xe6e2da, pants: 0x3e424c, hair: i === 3 ? 0x5a4a3a : 0x18120f }));
      SX.family = [SX.dad, SX.mum, SX.helen, SX.peter];
      SX.peterShoeM = SX.peter.shoeM; SX.peterShoeM.userData.c0 = SX.peterShoeM.color.clone();
      // 颜色槽：bal = Peter；folk = Helen；chopin = 山上的松和太阳
      ACT.bal.mats.push(...hsSkin(SX.peter).filter((m) => m !== SX.peterShoeM));
      ACT.folk.mats.push(...hsSkin(SX.helen));
      ACT.chopin.mats.push(SX.pineM, SX.sunM);
      // 点画面：人用真实表面判前后
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root);
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const HSTO = { fogTo: 0, greyTo: 0, warmTo: 0, inkTo: 0, sunTo: 0, skyTo: 0, wetTo: 0, flowTo: 0.3, mudTo: 0, progTo: 0.25, sweep: 0, farHideTo: 0, bankTo: 0, slow: 0 };
    const hsReset = (hard = false) => {
      Object.assign(SX, { vz: null, seqs: [] }, HSTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.act = null; F.myYaw = null; F.lookTo = 0; F.pointT = null; F.belly = 0; if (hard) { F.chair = 0; F.chK = 0; F.seat = 0; } }
      if (hard) Object.assign(SX, { fogK: 0, grey: 0, warm: 0, inkK: 0, sunK: 0, skyK: 0, wet: 0, flow: 0.3, mud: 0, prog: 0.25, farHide: 0, bankK: 0 });
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.st = null; F.sOn = null; F.yaw = null; F.gy = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; F.walkOn = null; F.pzKeep = null; }
      SX.pops.clear(); hsReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着文章走：换段时云海和三处地方都先留着，读的时候再换（世界不清空）
    const KEEP = { p1: ['sea', 'far', 'path', 'rest', 'top'], p2: ['sea', 'far', 'path', 'rest', 'top'], p3: ['sea', 'far', 'path', 'rest', 'top'], p4: ['sea', 'far', 'path', 'rest', 'top'], p5: ['sea', 'far', 'path', 'rest', 'top'], p6: ['sea', 'far', 'path', 'rest', 'top'] };
    const HSPLACES = ['path', 'rest', 'top'];
    const hsPlace = (key, d = 0) => {          // 换到一个地方：前一处沉回云里，新的山头从云里升起来（云海、远山一直在）
      const pc = SX.pc, fresh = SX.place && SX.place !== key;
      for (const k of ['sea', 'far']) if (pc[k].to < 1) rise(pc[k], k === 'far' ? 0.2 : 0);
      for (const k of HSPLACES) if (k !== key && pc[k].to > 0) sink(pc[k], 0);
      if (pc[key].to < 1) rise(pc[key], d + (fresh ? 0.65 : 0.3));          // 前一处的人先收起来，新的山头再升（不从人脚下穿过去）
      SX.place = key;
    };
    const sceneTo = (key) => {          // 换段：世界不清空，用不着的依次退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.on = key;
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const hsFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = hsFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const hsStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    // ── 两种眼光：Helen 眼里雾是流动的白云海、远处的峰和松看得清；Peter 眼里同一片雾灰灰地压着、远处什么也看不见
    const hsHelen = () => { SX.fogTo = 0.12; SX.greyTo = 0; SX.warmTo = 1; SX.flowTo = 1; SX.farHideTo = 0; };
    const hsPeter = () => { SX.fogTo = 0.55; SX.greyTo = 0.8; SX.warmTo = 0; SX.flowTo = 0.25; SX.farHideTo = 0.6; };
    // ── 声音：一阵湿冷的风（雾涌上来时）
    const hsSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'wind') { const len = 2.2, n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const u = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * u) ** 1.5; } const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.setValueAtTime(380, t0); fl.frequency.linearRampToValueAtTime(620, t0 + 1.1); fl.frequency.linearRampToValueAtTime(300, t0 + len); fl.Q.value = 0.8; g.gain.value = 0.09; s.connect(fl).connect(g).connect(SND.out); s.start(t0); }
    };
    // ── 站位
    const HSPOS = {
      path1: { dad: 0.86, mum: 0.76, helen: 0.47, peter: 0.2 },          // 第 1 段（7:22）：已经爬了一段
      rest: { helen: [0.27, 0.05], peterSeat: HR.bench, dad: [0.07, -0.1], mum: [0.13, -0.075] },
      tour: [[-0.31, 0.03, 0.9], [-0.2, 0.06, -1.9], [-0.26, -0.05, 0.5], [-0.1, 0.0, -1.3]],          // 两两对着说话
      top: { helen: [0.03, -0.06], peter: [0.12, -0.04], mum: [0.2, -0.15], dad: [0.27, -0.11] },
    };
    const hsView = () => hsV(-0.45, 0.08, 0.3);          // 往左前方看：云海和那棵大松
    const hsLeave = (list) => { let n = 0; for (const F of list) if (F.root.visible && !F.pop?.out) { if (F.sOn != null) hsClimb(F, Math.min(1, F.sOn + 0.2), 1.0); else hsWalk(F, [[F.root.position.x + 0.07, F.root.position.z - 0.05]], 0.8); hsOut(F, 0.05 + 0.03 * n++); } return n > 0; };          // 离开这一处：往前（往上）走几步、慢慢收起
    const hsThen = (was, fn) => hsSeq([{ at: was ? 1.0 : 0, fn }]);          // 上一处的人收完了再进新地方
    const hsRestIn = (who, d0) => { who.forEach(([F, x, z, face, dl], i) => { hsPut(F, HR.entry[0] + 0.02, HR.entry[1], Math.PI / 2, d0 + dl); hsWalk(F, [[x, z]], 0.9 + i * 0.12, d0 + dl + 0.15, face); }); };
    const hsTopIn = (who, d0) => { who.forEach(([F, x, z, face, dl], i) => { hsPut(F, HSD.cx + 0.24, HSD.cz - 0.02, -Math.PI / 2, d0 + dl); hsWalk(F, [[x, z]], 1.0 + i * 0.1, d0 + dl + 0.15, face); }); };
    const hsTourists = (d = 0) => { SX.tour.forEach((T, i) => { const [x, z, f] = HSPOS.tour[i]; hsPut(T, x, z, f, d + i * 0.08); setFace(T, 'smile'); }); };
    const HSLAUGH = [{ back: 0.9, talk: 1 }, { back: 1, clap: 1 }, { back: 0.8, ask: 1 }, { back: 0.9, talk: 1 }];          // 说笑：头仰起来，手比划、拍手、摊手（一对一对面对面）
    const hsLaugh = (on) => { SX.tour.forEach((T, i) => { if (on) { hsAct(T, 'laugh', { ph: i * 0.9, arm: i === 0 || i === 3 }); setFace(T, 'joy'); poseSet(T, HSLAUGH[i]); } else { T.act = null; poseSet(T, {}); setFace(T, 'smile'); } }); };
    const PX = {
      p1: {
        anchors: { folk: (t) => hsTop(SX.helen, 0.03), chopin: (t) => (/painting/.test(t || '') ? hsV(-0.42, 0.33, -0.1) : /Mount/.test(t || '') ? hsV(-0.2, 0.38, -0.35) : hsV(-0.32, 0.2, 0.1)) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.8); hsPlace('path'); hsHelen(); const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { const { dad, mum, helen, peter } = HSPOS.path1; hsPutS(SX.dad, dad - 0.12, 0.2); hsClimb(SX.dad, dad, 1.6, 0.3); hsPutS(SX.mum, mum - 0.12, 0.25); hsClimb(SX.mum, mum, 1.6, 0.35);
                hsPutS(SX.helen, helen - 0.1, 0.3); hsClimb(SX.helen, helen, 1.1, 0.4, () => ({ face: hsView() })); setFace(SX.helen, 'joy'); hsPutS(SX.peter, peter - 0.06, 0.4); hsClimb(SX.peter, peter, 1.4, 0.5); setFace(SX.peter, 'neutral'); });
              look('folk', () => hsTop(SX.helen, -0.06), { ang: 0.35, I: 0.8 }); } },          // We’re here at Mount Huangshan!：一家人在云里的石阶上往上爬，Helen 停下来转向云海
          { at: 3, run: () => { hsPulse([SX.pathRockM, SX.farM], 0, 0.7, 1.3); } },          // Mount Huangshan：山
          { at: 5, run: () => { const H = SX.helen; poseSet(H, { up: 0.3 }); H.lookTo = 0.2; SX.flowTo = 1.6; hsPulse([SX.seaM, SX.billowM], 0.1, 0.9, 1.4); look('chopin', () => hsV(-0.35, 0.06, 0.05), { ang: 0.45, I: 0.85 }); } },          // The clouds look amazing：云海流起来
          { at: 8, run: () => { const H = SX.helen; setFace(H, 'surprise'); poseSet(H, { up: 0.35, hug: 0.5 }); hsSeq([{ at: 0.7, fn: () => setFace(H, 'joy') }]); } },          // amazing：看呆了
          { at: 9, run: () => { const H = SX.helen; poseSet(H, { up: 0.2 }); SX.flowTo = 2.4; SX.sweep = 1; } },          // It feels like a magical place：一股云从两座峰之间流过去，远处的峰一会儿隐进去、一会儿又露出来
          { at: 15, run: () => { SX.flowTo = 1.0; SX.sweep = 0; hsPulse([SX.pineM], 0, 1, 1.3); hsGlow([SX.pineM], 0.25); look('chopin', () => hsV(-0.42, 0.2, -0.1), { ang: 0.4, I: 0.9 }); } },          // The trees：石缝里的那棵大松
          { at: 18, run: () => { hsPulse([SX.pathRockM, SX.farM], 0, 1, 1.3); } },          // and rocks：一根根石柱
          { at: 22, run: () => { SX.inkTo = 1; hsGlow([SX.pineM], 0); SX.warmTo = 0.6; look('chopin', () => hsV(-0.3, 0.18, -0.25), { ang: 0.55, I: 0.7 }); } },          // a part of a painting：石峰上一笔笔墨线画出来，松、石、留白的云，像一幅山水画
        ],
        tableau: Array(4).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => hsTop(SX.helen, 0.03), bal: () => hsTop(SX.peter, 0.03), chopin: () => hsV(-0.22, 0.28, 0.0) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.8); hsPlace('rest'); hsHelen(); SX.fogTo = 0.2; SX.progTo = 0.25; const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { hsTourists(0.2); hsLaugh(false);
                const R = HSPOS.rest; hsRestIn([[SX.dad, ...R.dad, 0, 0], [SX.mum, ...R.mum, 0.2, 0.15], [SX.peter, R.peterSeat[0], R.peterSeat[1] + 0.03, 0, 0.3], [SX.helen, ...R.helen, -0.3, 0.45]], 0.1);
                hsSeq([{ at: 1.6, fn: () => { SX.peter.root.position.z = R.peterSeat[1]; hsSit(SX.peter, 1, 0.034); SX.peter.yaw = 0; poseSet(SX.peter, { sit: 1, bow: 0.4 }); } }]); });
              look('folk', () => hsV(0.0, HR.y + 0.05, 0.0), { ang: 0.55, I: 0.75 }); } },          // We’re at a rest area now：前一段沉回云里，休息区升起来；一家人从左边台阶上来
          { at: 6, run: () => { const H = SX.helen; poseSet(H, { pant: 0.6 }); hsSeq([{ at: 0.9, fn: () => poseSet(H, {}) }]); look('folk', () => hsTop(SX.helen, -0.06), { ang: 0.35, I: 0.85 }); } },          // Climbing is hard：喘口气
          { at: 9, run: () => { const H = SX.helen; H.pointT = hsV(HR.board[0], HR.y + 0.1, HR.board[1]); poseSet(H, { point: 1 }); setFace(H, 'smile'); H.myYaw = null; H.yaw = Math.atan2(HR.board[0] - H.root.position.x, HR.board[1] - H.root.position.z); look('chopin', () => hsV(HR.board[0], HR.y + 0.1, HR.board[1]), { ang: 0.3, I: 0.9 }); } },          // but we’re making：她指着导览图
          { at: 11, run: () => { SX.progTo = 0.68; hsPulse([SX.progM], 0.2, 1, 1.6); } },          // making good progress：路线上的点一路往上走，走过的一段亮起来
          { at: 14, run: () => { const H = SX.helen; poseSet(H, {}); H.yaw = -0.3; SX.fogTo = 0.42; SX.bankTo = 0.75; SX.greyTo = 0.35; hsSnd('wind'); SX.tour.forEach((T) => poseSet(T, {})); look('chopin', () => hsV(-0.1, 0.12, -0.05), { ang: 0.6, I: 0.6 }); } },          // Although the weather is bad：雾从平台边上涌上来
          { at: 19, run: () => { hsLaugh(true); hsPulse(SX.tour.flatMap(hsSkin), 0.1, 0.9, 1.4); look('chopin', () => hsV(-0.2, HR.y + 0.08, 0.03), { ang: 0.4, I: 0.95 }); } },          // many people here are still in high spirits：雾里的游客照样有说有笑
          { at: 27, run: () => { const P = SX.peter; poseSet(P, { sit: 1, bow: 0.8, pant: 0.4 }); setFace(P, 'sad'); const H = SX.helen; H.yaw = Math.atan2(P.root.position.x - H.root.position.x, P.root.position.z - H.root.position.z); setFace(H, 'listen'); look('bal', () => hsTop(SX.peter, -0.06), { ang: 0.35, I: 0.9 }); } },          // I don’t think my brother Peter is enjoying the experience：Peter 坐在石凳上，垂着头
          { at: 39, run: () => { const H = SX.helen, P = SX.peter; hsWalk(H, [[P.root.position.x + 0.055, P.root.position.z + 0.02]], 0.5, 0, -Math.PI / 2 - 0.2); hsSeq([{ at: 0.55, fn: () => { H.pointT = toTH(P.spine, 0.04 * P.H, 0.3 * P.H, 0); poseSet(H, { point: 0.9, lean: 0.3 }); setFace(H, 'smile'); } }, { at: 1.3, fn: () => { poseSet(H, { raise: 1 }); setFace(H, 'joy'); poseSet(P, { sit: 1, up: 0.3 }); setFace(P, 'listen'); } }]); look('folk', () => hsV(0.2, HR.y + 0.08, 0.03), { ang: 0.35, I: 0.9 }); } },          // so I’m encouraging him：她走过去，手搭在他肩上，再握拳给他打气
        ],
        tableau: Array(4).fill(() => {}),
      },
      p3: {
        anchors: { chopin: (t) => (/shining/.test(t || '') ? hsV(-0.2, 0.31, -0.4) : hsV(0.1, 0.22, -0.25)), folk: () => hsTop(SX.helen, 0.03) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.6); hsPlace('top'); hsHelen(); SX.skyTo = 1; SX.sunTo = 0.08; const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { const T = HSPOS.top; hsTopIn([[SX.dad, ...T.dad, 0.3, 0], [SX.mum, ...T.mum, 0.2, 0.15], [SX.helen, ...T.helen, -0.35, 0.3], [SX.peter, ...T.peter, -0.5, 0.45]], 0.1); setFace(SX.helen, 'smile'); setFace(SX.peter, 'neutral'); });
              look('chopin', () => hsV(-0.2, 0.3, -0.4), { ang: 0.6, I: 0.6 }); } },          // The sun：休息区沉下去，光明顶升起来；天上一片云
          { at: 1, run: () => { SX.sunTo = 0.6; hsGlow([SX.sunM], 0.3); } },          // sun：云缝里透出太阳
          { at: 3, run: () => { SX.sunTo = 1; SX.warmTo = 1; SX.helen.lookTo = 0.25; poseSet(SX.helen, { up: 0.45 }); } },          // is shining through the clouds：光一束束穿过云照下来，在云海上慢慢扫过
          { at: 7, run: () => { const H = SX.helen; setFace(H, 'joy'); poseSet(H, { up: 0.3, hug: 0.6 }); hsPulse([SX.seaM, SX.billowM, SX.farM], 0, 0.9, 1.4); look('chopin', () => hsV(0.0, 0.08, -0.15), { ang: 0.6, I: 0.75 }); } },          // It’s a lovely sight：云海一片金
          { at: 11, run: () => { const H = SX.helen; poseSet(H, { cheer: 1 }); setFace(H, 'joy'); look('folk', () => hsTop(SX.helen, -0.06), { ang: 0.35, I: 0.9 }); } },          // I’m so glad：她举起双手
          { at: 16, run: () => { hsPulse([SX.domeM], 0, 0.8, 1.3); } },          // at Bright Peak：脚下的光明顶
        ],
        tableau: Array(3).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => hsTop(SX.peter, 0.03), folk: () => hsTop(SX.mum, 0.03), chopin: () => hsV(-0.05, 0.22, 0.02) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.7); hsPlace('path'); hsPeter(); SX.fogTo = 0.4; const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { hsPutS(SX.dad, 0.3, 0.2); hsClimb(SX.dad, 0.42, 3.2, 0.35); hsPutS(SX.mum, 0.22, 0.25); hsClimb(SX.mum, 0.34, 3.2, 0.4); hsPutS(SX.helen, 0.12, 0.3); hsClimb(SX.helen, 0.25, 3.0, 0.45); hsPutS(SX.peter, 0.0, 0.35); hsClimb(SX.peter, 0.08, 2.6, 0.55);
                setFace(SX.peter, 'neutral'); setFace(SX.helen, 'smile'); }); look('bal', () => hsTop(SX.peter, -0.06), { ang: 0.4, I: 0.8 }); } },          // Today I’m visiting Mount Huangshan：回到早上 6:35，还是这条石阶，一家人一级级往上爬
          { at: 5, run: () => { hsPulse([SX.dad, SX.mum, SX.helen].flatMap(hsSkin), 0, 0.9, 1.3); } },          // with my family
          { at: 8, run: () => { const P = SX.peter; setFace(P, 'sad'); poseSet(P, { bow: 0.45 }); look('bal', () => hsTop(SX.peter, -0.06), { ang: 0.35, I: 0.9 }); } },          // I’m not really enjoying the experience：Peter 垂着头
          { at: 14, run: () => { SX.fogTo = 0.85; SX.greyTo = 1; SX.farHideTo = 1; mood('day', 0.7); look('bal', () => hsV(-0.1, 0.1, -0.05), { ang: 0.65, I: 0.5 }); } },          // Everything looks grey：雾压下来，什么都灰了
          { at: 17, run: () => { const P = SX.peter; poseSet(P, { lean: 0.35 }); P.lookTo = 0.25; setFace(P, 'focus'); } },          // and you can’t see much：往前看，看不到几步远
          { at: 22, run: () => { SX.bankTo = 1; SX.fogTo = 1; hsSnd('wind'); hsPulse([SX.bankM], 0.1, 1, 1.4); } },          // because of the heavy fog：一团团浓雾涌过石阶
          { at: 27, run: () => { const P = SX.peter; P.lookTo = 0; poseSet(P, { bow: 0.6 }); SX.wetTo = 1; hsPulse([SX.stepM, SX.puddleM], 0.1, 0.9, 1.3); look('bal', () => hsV(-0.15, 0.06, 0.08), { ang: 0.4, I: 0.85 }); } },          // The ground is very wet：石阶湿得发亮，有一汪汪的水
          { at: 32, run: () => { const s = (F) => F.sOn ?? 0; hsClimb(SX.dad, s(SX.dad) + 0.05, 3.5); hsClimb(SX.mum, s(SX.mum) + 0.05, 3.5, 0.1); hsClimb(SX.helen, s(SX.helen) + 0.05, 3.5, 0.2); hsClimb(SX.peter, s(SX.peter) + 0.05, 3.5, 0.3); SX.slow = 1; poseSet(SX.peter, { bow: 0.3 }); } },          // so we have to climb slowly：一家人一小步一小步地挪
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => hsTop(SX.peter, 0.03), folk: () => hsTop(SX.helen, 0.03), chopin: () => hsV(-0.22, 0.28, 0.0) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.7); hsPlace('rest'); hsPeter(); SX.fogTo = 0.5; SX.bankTo = 0.6; SX.progTo = 0.6; const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { hsTourists(0.2); hsLaugh(false); const R = HSPOS.rest; hsRestIn([[SX.dad, ...R.dad, 0, 0], [SX.mum, ...R.mum, 0.2, 0.1], [SX.helen, ...R.helen, -0.3, 0.2], [SX.peter, R.peterSeat[0], R.peterSeat[1] + 0.03, 0, 0.45]], 0.1);
                hsSeq([{ at: 1.7, fn: () => { const P = SX.peter; P.root.position.z = R.peterSeat[1]; hsSit(P, 1, 0.034); P.yaw = 0; poseSet(P, { sit: 1, pant: 0.6 }); setFace(P, 'sad'); } }]); });
              look('bal', () => hsV(0.1, HR.y + 0.06, 0.02), { ang: 0.5, I: 0.8 }); } },          // Climbing is tiring!：Peter 最后一个上来，一屁股坐在石凳上直喘
          { at: 3, run: () => { const P = SX.peter; poseSet(P, { sit: 1, bow: 0.9 }); SX.mudTo = 1; hsPulse([SX.peterShoeM], 0.1, 1, 1.4); look('bal', () => toTH(SX.peter.root, 0, 0.01, 0.03), { ang: 0.25, I: 0.95 }); } },          // My shoes are all wet and dirty：低头看鞋：白球鞋又湿又沾满泥
          { at: 11, run: () => { const P = SX.peter; poseSet(P, { sit: 1, up: 0.1 }); P.lookTo = 0.5; hsPulse(SX.tour.flatMap(hsSkin), 0.1, 0.9, 1.3); look('chopin', () => hsV(-0.2, HR.y + 0.08, 0.03), { ang: 0.45, I: 0.85 }); } },          // There are many other tourists：他抬头看别的游客
          { at: 20, run: () => { SX.tour.forEach((T) => poseSet(T, { up: 0.3 })); hsAct(SX.tour[1], 'stretch'); } },          // but they don’t seem tired at all：一个个挺直了腰，有人伸个懒腰
          { at: 27, run: () => { hsLaugh(true); } },          // Instead, they’re talking and laughing!：又说又笑
          { at: 32, run: () => { const H = SX.helen; hsWalk(H, [[-0.05, 0.08]], 0.9, 0, -2.4); hsSeq([{ at: 0.95, fn: () => { hsAct(H, 'laugh', { ph: 0.4 }); setFace(H, 'joy'); poseSet(H, { talk: 1 }); } }]); look('folk', () => hsTop(SX.helen, -0.06), { ang: 0.35, I: 0.9 }); } },          // My sister Helen is also in high spirits：Helen 走过去和他们一起说笑
        ],
        tableau: Array(5).fill(() => {}),
      },
      p6: {
        anchors: { bal: () => hsTop(SX.peter, 0.03), chopin: (t) => (/sunlight/.test(t || '') ? hsV(0.15, 0.3, -0.3) : hsV(-0.2, 0.3, -0.3)) },
        beats: [
          { at: 0, run: () => { hsStart(); hsReset(); mood('day', 0.6); hsPlace('top'); SX.fogTo = 0.1; SX.greyTo = 0.15; SX.warmTo = 0.5; SX.flowTo = 0.6; SX.skyTo = 1; SX.sunTo = 0.55; const was = hsLeave([...SX.family, ...SX.tour]);
              hsThen(was, () => { const T = HSPOS.top; hsTopIn([[SX.dad, ...T.dad, 0.3, 0], [SX.mum, ...T.mum, 0.2, 0.1], [SX.helen, ...T.helen, -0.35, 0.2], [SX.peter, ...T.peter, -0.5, 0.45]], 0.1); setFace(SX.helen, 'smile'); setFace(SX.peter, 'neutral');
                hsSeq([{ at: 1.7, fn: () => { poseSet(SX.peter, { bow: 0.3 }); } }]); }); look('bal', () => hsTop(SX.peter, -0.06), { ang: 0.4, I: 0.85 }); } },          // We’re here at Bright Peak：光明顶，Peter 最后一个走上来
          { at: 3, run: () => { hsPulse([SX.domeM], 0, 0.8, 1.3); } },          // Bright Peak
          { at: 5, run: () => { const P = SX.peter; poseSet(P, { up: 0.4 }); P.lookTo = 0.3; setFace(P, 'surprise'); SX.sunTo = 1; SX.warmTo = 1; SX.greyTo = 0; hsPulse([SX.farM, SX.pathRockM, SX.domeM], 0.2, 0.8, 1.5); look('chopin', () => hsV(0.0, 0.12, -0.2), { ang: 0.65, I: 0.75 }); } },          // Mount Huangshan is beautiful in the sunlight：他抬起头：阳光铺满了云海和群峰
          { at: 12, run: () => { const P = SX.peter; P.lookTo = 0; poseSet(P, { pant: 0.8 }); setFace(P, 'sad'); hsSeq([{ at: 0.9, fn: () => { poseSet(P, { pant: 0.3 }); P.belly = 1; } }]); look('bal', () => hsTop(SX.peter, -0.06), { ang: 0.35, I: 0.9 }); } },          // I’m tired and hungry：双手撑着膝盖喘气，摸摸肚子
          { at: 16, run: () => { const P = SX.peter, H = SX.helen; P.belly = 0; poseSet(P, { up: 0.3 }); setFace(P, 'joy'); H.yaw = Math.atan2(P.root.position.x - H.root.position.x, P.root.position.z - H.root.position.z) * 0.5; setFace(H, 'joy'); SX.inkTo = 1; look('chopin', () => hsV(-0.02, 0.16, -0.1), { ang: 0.6, I: 0.8 }); } },          // but it feels good：他直起身笑了，Helen 也笑；云海、松石成了一幅山水画
          { at: 22, run: () => { const P = SX.peter; poseSet(P, { up: 0.35 }); P.lookTo = 0.15; } },          // to be at the top!：停在这里
        ],
        tableau: Array(3).fill(() => {}),
      },
    };
    // ── 每帧
    const hsArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const hsDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const hsPose = (F, t, dt) => {          // 动作库之外的：坐石凳（小腿垂下来）、笑得前仰后合、伸懒腰、摸肚子；站的高度
      const H = F.H, A = F.act, sitK = F.pk?.sit || 0;
      F.chK = damp(F.chK ?? 0, F.chair || 0, 8, dt);
      if (F.chK > 0.01) for (const i of [0, 1]) F.shin[i].rotation.x += 1.4 * F.chK * sitK;
      if (A) { A.t += dt; const at = A.t;
        if (A.k === 'laugh') { const k = Math.min(1, at * 2), c = Math.sin((at + A.ph) * 9) * k, c2 = Math.sin((at + A.ph) * 4.3) * k; F.spine.rotation.x += 0.02 + 0.07 * c; F.spine.rotation.z += 0.07 * c2; F.neck.rotation.x -= 0.14 + 0.09 * c; F.neck.rotation.z += 0.08 * c2;          // 笑得前仰后合、左右晃
          if (A.arm) hsArm(F, 1, 0.14, 0.4 + 0.07 * c2, 0.13, k * 0.9); }          // 一边笑一边比划
        else if (A.k === 'stretch') { const u = Math.sin(Math.min(1, at / 1.6) * Math.PI); hsArm(F, 0, -0.08, 0.66, 0.02, u); hsArm(F, 1, 0.08, 0.66, 0.02, u); F.neck.rotation.x -= 0.2 * u; if (at > 1.6) F.act = null; } }
      F.bellyK = damp(F.bellyK ?? 0, F.belly || 0, 6, dt); if (F.bellyK > 0.01) hsArm(F, 1, 0.01, 0.23, 0.1, F.bellyK);
      // 站的高度：石阶那一级的面 / 平台 / 圆顶 + 坐的高度 − 腿弯下去的那一截
      const p = F.root.position, key = F.onP || SX.place, sc = SX.pc[key] ? Math.max(0, SX.pc[key].g.scale.y) : 1, base = (F.sOn != null ? hsStep(F.sOn) : hsGroundOf(key, p.x, p.z)) * sc + (F.seat || 0) * F.chK;          // 站在哪一处就跟着那一处升起、沉下
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * 0.006 * (F.pk?.walk || 0) * H;
      F.gy = F.gy == null ? base : damp(F.gy, base, 16, dt);
      p.y = F.gy - hsDrop(F) + (sitK > 0.5 ? 0 : bob);
    };
    const HSBY = new V3(), HSBX = new V3(), HSBZ = new V3(), HSUP = new V3(0, 1, 0), HSCAMZ = new V3(0, 0.6, 0.8).normalize(), HSBM = new THREE.Matrix4();
    const HSQ = new THREE.Object3D(), HSFOGC = new THREE.Color(0xa7acb0), HSWHITE = new THREE.Color(0xf6f5f1), HSGREY = new THREE.Color(0xaeb2b5), HSWARMC = new THREE.Color(0xfbe7c4), HSMUD = new THREE.Color(0x6e5a44);
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      for (const s of SX.seqs) { s.t += dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：平地上走、石阶上爬、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = w.ease ? hsSS(0, 1, k0) * 0.6 + k0 * 0.4 : k0, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz);
            F.walkOn = k0 < 1 ? 'walk' : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.st) { const w = F.st; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), s = hsL(w.a, w.b, k0), a = hsAt(s); F.sOn = s; F.root.position.x = a.x; F.root.position.z = a.z; F.yaw = a.yaw + (w.b < w.a ? Math.PI : 0); F.walkOn = k0 < 1 ? 'walk' : null;
            if (k0 >= 1) { F.st = null; F.walkOn = null; const fc = typeof w.face === 'function' ? w.face() : w.face; if (fc && fc.face) F.yaw = Math.atan2(fc.face.x - a.x, fc.face.z - a.z); else if (fc != null) F.yaw = fc; } } }
        if (F.myYaw) F.yaw = F.myYaw();
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002 && !F.myYaw) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1, ...(F.sOn != null ? { slope: 0.5 } : {}) }); } } else if (F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt * (F.st && SX.slow ? 0.45 : 1)); hsPose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * 3) * 0.05;
      }
      // 两种眼光：雾、云海的颜色、远处看不看得见、暖光
      SX.fogK = damp(SX.fogK ?? 0, SX.fogTo, 1.1, dt); SX.grey = damp(SX.grey ?? 0, SX.greyTo, 1.1, dt); SX.warm = damp(SX.warm ?? 0, SX.warmTo, 1.0, dt); SX.flow = damp(SX.flow ?? 0.3, SX.flowTo, 1.2, dt); SX.farHide = damp(SX.farHide ?? 0, SX.farHideTo, 1.0, dt); SX.bankK = damp(SX.bankK ?? 0, SX.bankTo, 1.2, dt);
      { const c = HSTMP.copy(HSWHITE).lerp(HSWARMC, 0.2 * SX.warm + 0.45 * (SX.sunK || 0) * (SX.place === 'top' ? 1 : 0)).lerp(HSGREY, SX.grey); SX.seaM.userData.base.copy(c); SX.billowM.userData.base.copy(c); SX.driftM.userData.base.copy(c).lerp(HSWHITE, 0.15 * (1 - SX.grey)); SX.skyCloudM.userData.base.copy(c); }
      { const fh = SX.farHide; SX.farM.userData.base.setRGB(1, 1, 1).lerp(HSFOGC, fh * 0.85); SX.farPineM.userData.base.setRGB(1, 1, 1).lerp(HSFOGC, fh * 0.9); }
      for (const f of SX.fogS) { const breathe = 0.85 + 0.15 * Math.sin(SX.padT * 0.35 + f.ph); f.m.opacity = Math.min(0.92, SX.fogK * f.w * breathe); f.sp.visible = f.m.opacity > 0.004; f.m.color.copy(HSFOGC).lerp(HSWHITE, 1 - SX.grey); f.sp.position.x = f.x + Math.sin(SX.padT * 0.12 + f.ph) * 0.03; }
      SX.bankM.opacity = 0.55 * SX.bankK; SX.bank.visible = SX.bankK > 0.01; SX.bank.position.x = Math.sin(SX.padT * 0.2) * 0.02;
      // 飘着的云团：流动的快慢随说话的人变；靠近边上时缩小（不在一帧里出现或消失）
      if (SX.pc.sea.g.visible) { SX.drift.visible = true; const sp = SX.pc.sea.g.scale.y; for (let i = 0; i < SX.driftP.length; i++) { const d = SX.driftP[i]; d.x += dt * 0.012 * d.v * SX.flow; if (d.x > 0.72) d.x -= 1.44; const edge = clamp01((0.7 - Math.abs(d.x)) / 0.12) * clamp01((0.95 - Math.hypot(d.x / 0.68, (d.z + 0.05) / 0.45)) / 0.2) * clamp01((Math.hypot(d.x / 0.47, (d.z + 0.02) / 0.24) - 1) / 0.18);          /* 不飘进台中间（人站的地方） */ let y = d.y + Math.sin(SX.padT * 0.5 + d.ph) * 0.004; if (SX.sweep && d.z < -0.2) y += 0.05 * Math.max(0, Math.sin(d.x * 4 + SX.padT * 0.6)); HSQ.position.set(d.x, y * sp, d.z); HSQ.scale.set(d.r * 1.25 * edge, d.r * 0.8 * edge * sp, d.r * edge); HSQ.updateMatrix(); SX.drift.setMatrixAt(i, HSQ.matrix); } SX.drift.instanceMatrix.needsUpdate = true; } else SX.drift.visible = false;
      // 天上的云、太阳、光束（光一束束在云海上慢慢扫过）
      SX.skyK = damp(SX.skyK ?? 0, SX.place === 'top' ? SX.skyTo : 0, 1.2, dt); SX.sunK = damp(SX.sunK ?? 0, SX.place === 'top' ? SX.sunTo : 0, 1.0, dt);
      SX.sky.visible = SX.skyK > 0.003; if (SX.sky.visible) { SX.skyCloudM.opacity = 0.95 * SX.skyK; SX.sunM.opacity = clamp01(SX.sunK * 1.4) * SX.skyK; SX.halo.material.opacity = 0.75 * SX.sunK; SX.sunPool.material.opacity = 0.5 * clamp01(SX.sunK * 1.3 - 0.3);
        SX.beams.forEach((b, i) => { const u = b.userData, sw = Math.sin(SX.padT * 0.22 + i * 1.7) * 0.06, Y = HSBY.copy(u.dir).applyAxisAngle(HSUP, sw).normalize().negate(), X = HSBX.crossVectors(Y, HSCAMZ).normalize(), Z = HSBZ.crossVectors(X, Y); HSBM.makeBasis(X, Y, Z); b.quaternion.setFromRotationMatrix(HSBM);          /* 光束沿着太阳到云海的方向，面朝看的人，左右慢慢扫 */ u.m.opacity = 0.62 * clamp01(SX.sunK * 1.5 - 0.4) * (0.8 + 0.2 * Math.sin(SX.padT * 0.7 + i)); });
        SX.sunPool.position.x = -0.28 + Math.sin(SX.padT * 0.22) * 0.06; }
      for (const me of SX.desat) { const k = SX.grey * 0.8; if (Math.abs(k - me.userData.dk) > 0.01) { me.userData.dk = k; const c = me.geometry.attributes.color, a = c.array, a0 = me.userData.c0, g = me.userData.cg; for (let i = 0; i < a.length; i++) a[i] = a0[i] + (g[i] - a0[i]) * k; c.needsUpdate = true; } }          // 松：Peter 眼里也灰了
      SX.mh = damp(SX.mh ?? 0, SX.place === 'path' && SX.pc.path.to > 0 ? SX.warm * (1 - SX.grey) : 0, 1.5, dt); SX.mHalo.material.opacity = 0.5 * SX.mh; SX.mHalo.visible = SX.mHalo.material.opacity > 0.003;
      // 湿石阶、水洼；Peter 的鞋沾了泥
      SX.wet = damp(SX.wet ?? 0, SX.wetTo, 1.5, dt); SX.puddleM.opacity = 0.75 * SX.wet; SX.puddles.visible = SX.wet > 0.01; SX.stepM.roughness = 0.8 - 0.45 * SX.wet; SX.stepM.color.setRGB(1, 1, 1).multiplyScalar(1 - 0.22 * SX.wet);
      SX.mud = damp(SX.mud ?? 0, SX.mudTo, 1.5, dt); SX.peterShoeM.color.copy(SX.peterShoeM.userData.c0).lerp(HSMUD, 0.75 * SX.mud); if (SX.peterShoeM.userData.base) SX.peterShoeM.userData.base.copy(SX.peterShoeM.color);
      // 导览图上的点往上走
      SX.prog = damp(SX.prog ?? 0.25, SX.progTo, 1.4, dt); SX.progLine.geometry.setDrawRange(0, Math.floor(SX.progN * SX.prog / 6) * 6); SX.dot.position.copy(SX.routeC.getPointAt(clamp01(SX.prog))); SX.dot.position.z += 0.002;
      // 画：墨线一笔笔画出来
      SX.inkK = damp(SX.inkK ?? 0, SX.inkTo, 0.9, dt); SX.ink.visible = SX.inkK > 0.005 && SX.pc.far.g.visible; if (SX.ink.visible) { const sy = SX.pc.far.g.scale.y; SX.ink.scale.set(1, sy, 1); SX.inks.forEach((l, i) => { const k = clamp01(SX.inkK * 1.6 - (i % 5) * 0.12); l.geometry.setDrawRange(0, Math.floor(l.userData.n * k / 6) * 6); }); }
      // 亮：常亮 + 脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (m === SX.progM) { m.emissiveIntensity = 0.25 + v; continue; } if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(HSWARM); m.emissiveIntensity = v; } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root);
      const place = SX.place === 'rest' ? SX.plat : SX.place === 'top' ? [SX.dome] : [SX.steps, SX.ridge];
      // 点人时引擎取“这个东西第一个读到的名词或代词”：名字、I、we 留在 helen、peter、we 上；爬山、brother、my sister 这类词挂在别名上（同一个人），点人弹出的才是他的名字
      const alias = { helenDo: [SX.helen.root], peterDo: [SX.peter.root], peterKin: [SX.peter.root], helenKin: [SX.helen.root], weDo: R(SX.family) };
      const ppl = { helen: [SX.helen.root], peter: [SX.peter.root] }, grp = { we: R(SX.family), family: R([SX.dad, SX.mum, SX.helen]) };
      return {
        ...ppl, ...(CUR === 'p4' ? { family: grp.family, we: grp.we } : grp), parents: R([SX.dad, SX.mum]), ...alias,
        mtn: [SX.farRock, ...(SX.place === 'path' ? [SX.heroRock, SX.ridge] : [])], clouds: [SX.seaTop, SX.billows], place: [SX.heroRock, SX.farRock, SX.ridge, SX.seaTop, SX.billows],
        pine: [SX.pine, SX.pine2, SX.farPine], rocks: [SX.heroRock, SX.farRock], scene: [SX.pine, SX.pine2, SX.farPine, SX.heroRock, SX.farRock, SX.seaTop, SX.billows],
        rest: SX.plat, board: [SX.progLine, SX.dot], fogbank: SX.bankParts, tourists: R(SX.tour),
        sun: [SX.sun], skyCloud: [SX.skyCloud], sunShine: [SX.sun, SX.seaTop, SX.billows], sight: [SX.seaTop, SX.billows, SX.farRock], top: [SX.dome], here: place,
        steps: [SX.steps], wet: [SX.steps, SX.puddles], shoes: SX.peter.feet,
        everything: [SX.farRock, SX.heroRock, SX.ridge, SX.pine, SX.pine2, SX.steps, SX.seaTop, SX.billows],
      };
    };
