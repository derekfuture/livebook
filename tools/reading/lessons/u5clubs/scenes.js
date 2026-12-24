    // ── We Want You!（七上 Unit 5 Section B 1b）：招新板上三则广告，段的顺序照课本版面：左上 Cooking Club → 右上 Book Club → 下面 Nature Club。
    //   台上跟着广告换地方：Room 303 的烹饪教室（星期三下午四点半）→ 星期二放学后的图书馆 → 星期天下午的自然公园（山路、树、鸟、草丛）。
    //   这一课的巧思（单元语法 can）：每则广告先问你 Can you …?，再让世界演出在这里 can 做到什么——
    //     You can soon cook for your family：同一个孩子把做好的麻婆豆腐端上自家饭桌（右边升起的“将来”那一小块：家里的饭桌、一盏暖灯）；
    //     Books can open your mind：地上的大书打开，书里的故事（山坡上的城堡、树、云）从书页里立起来，戴纸王冠、拿木剑的两个社员就站在故事里；make you think：有人托着下巴想；
    //     Can you take good photos?：相机咔嚓一下，那只喜鹊停在一张照片里。
    //   给你留着的位置：灶台边一条空围裙、读书角一把空椅子、山路石头上一副多出来的望远镜；Join our …! 时社团的人转过来朝我们招手。结尾 Jenny 把那副望远镜递向我们。
    //   事实：麻婆豆腐（红油、豆腐块、肉末、葱花）、牛肉面（清汤、面条、牛肉片、红油、香菜）、饺子（月牙形、有褶）、包子（圆、顶上一圈褶、在蒸笼里）。菜放大了（示意），出处见 词表.md。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd8442c;          // 强调色：辣椒红
    const SX = { pops: new Set(), all: [], glowM: new Set(), pulses: [], padT: 0, seqs: [], items: [], held: [] };
    const ccV = (x, y, z) => new V3(x, y, z);
    const ccL = (a, b, k) => a + (b - a) * k;
    const ccSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const ccRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const CCWARM = new THREE.Color(0xffc477), CCTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块
    const ccMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(ccV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), ccV(sx, sy, sz));
    const ccMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); q.deleteAttribute('normal'); q.computeVertexNormals(); return [q, c == null ? null : new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } else col.set(q.attributes.color.array, o * 3); o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const ccGlowable = (m) => { m.emissive.copy(CCWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const ccMesh = (parts, mat, o = {}) => { const me = new THREE.Mesh(ccMerge(parts), mat); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = o.pick ? THREE.Mesh.prototype.raycast : () => {}; me.userData.noFrame = true; if (o.noOutline) me.userData.noOutline = true; else me.geometry.userData.inkCreases = true; return me; };
    const ccFgM = (rough = 0.8, extra = {}) => { const m = M(0xffffff, rough, { vertexColors: true, ...extra }); m.userData.inkFg = true; return ccGlowable(m); };
    const ccEnvM = (rough = 0.9, extra = {}) => ccGlowable(envM(0xffffff, rough, { vertexColors: true, ...extra }));
    const ccSolid = (c, r = 0.7, extra = {}) => { const m = M(c, r, extra); m.userData.inkFg = true; return ccGlowable(m); };
    const CBOX = new THREE.BoxGeometry(1, 1, 1), CSPH = new THREE.SphereGeometry(1, 14, 10), CCYL = new THREE.CylinderGeometry(1, 1, 1, 18), CCONE = new THREE.ConeGeometry(1, 1, 16);
    const cb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [CBOX, ccMx(x, y, z, rx, ry, rz, w, h, d), c];
    const ccy = (x, y, z, r, h, c, rx = 0, rz = 0, ry = 0) => [CCYL, ccMx(x, y, z, rx, ry, rz, r, h, r), c];
    const csp = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [CSPH, ccMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const cco = (x, y, z, r, h, c, rx = 0, ry = 0, rz = 0) => [CCONE, ccMx(x, y, z, rx, ry, rz, r, h, r), c];
    const ctube = (pts, r, c, seg = 8) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => ccV(...p))), seg, r, 6, false), null, c];
    const clathe = (pts, x, y, z, c, seg = 22) => [lathe(pts, seg), ccMx(x, y, z), c];
    const ccSign = (text, w, h, o = {}) => {          // 牌子：只写数字、星期几
      const tex = canvasTex(Math.round(256 * w / h), 256, (x, cw, ch) => { x.fillStyle = o.bg || '#f4f1e8'; x.fillRect(0, 0, cw, ch); if (o.border) { x.strokeStyle = o.border; x.lineWidth = 14; x.strokeRect(7, 7, cw - 14, ch - 14); } x.fillStyle = o.fg || '#2d2b2a'; x.font = `700 ${o.fs || 170}px system-ui, -apple-system, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cw / 2, ch / 2 + 8); });
      const m = M(0xffffff, 0.8, { map: tex }); m.userData.inkFg = true; m.userData.inkKeepTextures = true; ccGlowable(m);
      const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.castShadow = false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me;
    };
    // ── 尺寸：x 右、z 朝镜头、y 上。孩子高 CCH；地面 CCY
    const CCY = 0.012, CCH = { kid: 0.118, adult: 0.134 };
    // ── 东西出现：stand 从平躺立起来；pop 从小长大；drop 从上面落下（菜摆上台面）；spread 铺开
    const ccItem = (g, o = {}) => { const it = { g, k: 0, to: 0, d: 0, rate: o.rate ?? 1.6, lay: o.lay ?? -1, s0: o.s0 ?? 0.4, mode: o.mode || 'stand', y0: g.position.y }; g.visible = false; SX.items.push(it); return it; };
    const ccUp = (it, d = 0) => { it.to = 1; it.d = d; };
    const ccDown = (it, d = 0) => { if (it.to === 0) return; it.to = 0; it.d = d; };
    const ccItemTick = (it, dt) => {
      if (it.d > 0) { it.d -= dt; return; }
      it.k = it.to > it.k ? Math.min(1, it.k + dt * it.rate) : Math.max(0, it.k - dt * it.rate * 1.4);
      const e = it.to > 0.5 ? back(it.k) : ease(it.k); it.g.visible = it.k > 0.002;
      if (it.mode === 'spread') { const s = Math.max(0.001, clamp01(e)); it.g.scale.set(s, 1, s); }
      else if (it.mode === 'pop') it.g.scale.setScalar(Math.max(0.001, e));
      else if (it.mode === 'drop') { const u = ease(it.k); it.g.position.y = it.y0 + (1 - u) * 0.035; it.g.scale.setScalar(Math.max(0.001, it.s0 + (1 - it.s0) * u)); }
      else if (it.mode === 'grow') it.g.scale.set(1, Math.max(0.001, e), 1);
      else { it.g.rotation.x = it.lay * (1 - e) * Math.PI / 2; it.g.scale.setScalar(Math.max(0.001, it.s0 + (1 - it.s0) * e)); }
    };
    // ── 地台：一块圆角的板，面上一张画好的地面
    const ccSlab = (topTex, side, x0, x1, z0, z1) => {
      const g = new THREE.Group(), sh = new THREE.Shape(), rc = 0.06;
      sh.moveTo(x0 + rc, -z1); sh.lineTo(x1 - rc, -z1); sh.quadraticCurveTo(x1, -z1, x1, -z1 + rc); sh.lineTo(x1, -z0 - rc); sh.quadraticCurveTo(x1, -z0, x1 - rc, -z0); sh.lineTo(x0 + rc, -z0); sh.quadraticCurveTo(x0, -z0, x0, -z0 - rc); sh.lineTo(x0, -z1 + rc); sh.quadraticCurveTo(x0, -z1, x0 + rc, -z1);
      const body = new THREE.ExtrudeGeometry(sh, { depth: CCY, bevelEnabled: false }); body.rotateX(-Math.PI / 2);
      const bm = M(side, 0.9); bm.userData.inkFg = true; const b = new THREE.Mesh(body, bm); b.castShadow = true; b.receiveShadow = true; b.raycast = () => {}; b.userData.noFrame = true; g.add(b);
      topTex.repeat.set(1 / (x1 - x0), 1 / (z1 - z0)); topTex.offset.set(-x0 / (x1 - x0), z1 / (z1 - z0));
      const top = new THREE.ShapeGeometry(sh, 12); top.rotateX(-Math.PI / 2); const tm = M(0xffffff, 0.92, { map: topTex }); tm.userData.inkFg = true; tm.userData.inkKeepTextures = true;
      const t = new THREE.Mesh(top, tm); t.position.y = CCY + 0.0006; t.receiveShadow = true; t.raycast = () => {}; t.userData.noFrame = true; g.add(t);
      return g;
    };
    // ── 菜（放大了，示意）：每道菜一块网格、一个材质，点哪道亮哪道
    const ccDish = (kind) => {
      const q = [], rr = ccRand(kind.length * 7 + 3), bowl = (r, h, c = 0xf3f0e8, rim = 0x3f6fa8) => { q.push(clathe([[0.001, 0], [r * 0.55, 0], [r * 0.9, h * 0.6], [r, h], [r * 0.93, h], [r * 0.82, h * 0.55], [0.001, h * 0.2]], 0, 0, 0, c)); q.push([new THREE.TorusGeometry(r * 0.965, 0.0011, 4, 26), ccMx(0, h, 0, Math.PI / 2), rim]); };
      const plate = (r, c = 0xf3f0e8) => q.push(clathe([[0.001, 0], [r * 0.7, 0], [r, 0.004], [r * 0.95, 0.0046], [r * 0.7, 0.0016], [0.001, 0.0016]], 0, 0, 0, c, 26));
      if (kind === 'mapo') {          // 麻婆豆腐：一碗红油，豆腐块、肉末、葱花
        bowl(0.019, 0.013); q.push(ccy(0, 0.0105, 0, 0.0162, 0.002, 0xb8331c));
        for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.004 + (i % 3) * 0.0038; q.push(cb(Math.cos(a) * d, 0.0122, Math.sin(a) * d, 0.0042, 0.0034, 0.0042, i % 2 ? 0xf2dcc0 : 0xeccba8, a)); }
        for (let i = 0; i < 12; i++) { const a = rr() * 6.28, d = rr() * 0.012; q.push(csp(Math.cos(a) * d, 0.0123, Math.sin(a) * d, 0.0011, 0.0008, 0.0011, 0x5a2a1c)); }
        for (let i = 0; i < 7; i++) { const a = rr() * 6.28, d = rr() * 0.011; q.push(cb(Math.cos(a) * d, 0.0142, Math.sin(a) * d, 0.0016, 0.0006, 0.0016, 0x5e9a3c)); }
      } else if (kind === 'noodles') {          // 牛肉面：清汤、面条、牛肉片、一点红油、香菜
        bowl(0.021, 0.015, 0xf3f0e8, 0x9a3a2c); q.push(ccy(0, 0.0125, 0, 0.0185, 0.002, 0xc89a5a));
        for (let i = 0; i < 6; i++) q.push([new THREE.TorusGeometry(0.0055 + i * 0.0012, 0.0009, 4, 16, Math.PI * 1.4), ccMx(-0.002 + (i % 2) * 0.003, 0.0138, 0.003, Math.PI / 2, 0, i * 1.1), 0xf1dfa0]);
        for (let i = 0; i < 4; i++) q.push(cb(0.006 + (i % 2) * 0.004, 0.0145 + i * 0.0003, -0.006 + i * 0.003, 0.008, 0.0011, 0.0045, 0x7a4630, 0.4 + i * 0.3));
        for (let i = 0; i < 5; i++) { const a = rr() * 6.28, d = 0.009 + rr() * 0.006; q.push(ccy(Math.cos(a) * d, 0.0136, Math.sin(a) * d, 0.0022, 0.0004, 0xc8402a)); }
        for (let i = 0; i < 6; i++) q.push(csp(-0.008 + rr() * 0.006, 0.0152, -0.006 + rr() * 0.006, 0.0018, 0.0006, 0.0014, 0x4f8f3a, 0, rr() * 3));
      } else if (kind === 'jiaozi') {          // 饺子：一盘月牙形、边上捏着褶
        plate(0.023);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.cos(a) * 0.0115, z = Math.sin(a) * 0.0115, yaw = -a + Math.PI / 2;
          q.push([new THREE.SphereGeometry(1, 14, 8, 0, Math.PI), ccMx(x, 0.0046, z, -Math.PI / 2, yaw, 0, 0.0085, 0.0045, 0.006), 0xf4efe2]);
          for (let k = 0; k < 5; k++) { const u = (k - 2) / 2.3, ca = Math.cos(yaw), sa = Math.sin(yaw); q.push(csp(x + ca * u * 0.0068, 0.0092 - Math.abs(u) * 0.0018, z - sa * u * 0.0068, 0.0013, 0.0016, 0.0009, 0xece5d4, 0, yaw)); } }
      } else if (kind === 'baozi') {          // 包子：竹蒸笼里三个，顶上一圈褶
        q.push(clathe([[0.001, 0], [0.022, 0], [0.022, 0.011], [0.0205, 0.011], [0.0205, 0.002], [0.001, 0.002]], 0, 0, 0, 0xcfa86a, 28));
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.4, x = Math.cos(a) * 0.009, z = Math.sin(a) * 0.009; q.push(csp(x, 0.0075, z, 0.0085, 0.0062, 0.0085, 0xf6f2e8));
          for (let k = 0; k < 8; k++) { const b = k / 8 * Math.PI * 2; q.push(csp(x + Math.cos(b) * 0.0024, 0.0132, z + Math.sin(b) * 0.0024, 0.0014, 0.0011, 0.0008, 0xebe4d4, 0, -b)); } }
      } else if (kind === 'fish') { q.push(clathe([[0.001, 0], [0.02, 0], [0.026, 0.004], [0.001, 0.0016]], 0, 0, 0, 0xf3f0e8, 26)); q.push(csp(0, 0.006, 0, 0.018, 0.005, 0.0075, 0xd9c7a4), cco(0.021, 0.006, 0, 0.006, 0.009, 0xd9c7a4, 0, 0, Math.PI / 2)); for (let i = 0; i < 6; i++) q.push(cb(-0.01 + i * 0.004, 0.0108, 0, 0.0008, 0.0006, 0.009, i % 2 ? 0x5e9a3c : 0xe8d7a0)); }          // 清蒸鱼（盘子拉成椭圆）
      else if (kind === 'greens') { plate(0.018); for (let i = 0; i < 9; i++) { const a = rr() * 6.28, d = rr() * 0.009; q.push(csp(Math.cos(a) * d, 0.006, Math.sin(a) * d, 0.0055, 0.0022, 0.0028, i % 3 ? 0x4f8a3a : 0x6aa64a, 0, rr() * 3)); } }          // 一盘青菜
      else if (kind === 'tangyuan') { bowl(0.016, 0.012, 0xf3f0e8, 0x3f6fa8); q.push(ccy(0, 0.0095, 0, 0.0136, 0.0015, 0xe8e0cc)); for (let i = 0; i < 4; i++) q.push(csp(Math.cos(i * 1.6) * 0.0055, 0.0108, Math.sin(i * 1.6) * 0.0055, 0.0036, 0.0032, 0.0036, 0xfbf8f0)); }          // 汤圆
      else if (kind === 'rolls') { plate(0.019); for (let i = 0; i < 4; i++) q.push(ccy(-0.006 + i * 0.004, 0.0055, (i % 2) * 0.004 - 0.002, 0.0026, 0.017, 0xd9a050, Math.PI / 2, 0, 0.3)); }          // 春卷
      const m = ccSolid(0xffffff, 0.55, { vertexColors: true });
      if (kind === 'fish') { const me = ccMesh(q, m); me.scale.set(1, 1, 0.7); const g = new THREE.Group(); g.add(me); g.userData.m = m; return g; }
      const g = new THREE.Group(); g.add(ccMesh(q, m)); g.userData.m = m; return g;
    };
    // ── 第 1 段：Room 303 的烹饪教室（台面左边、后墙、门牌 303、钟 4:30、星期条）；右边留给“家里的饭桌”
    const CKX = 0.07;          // 整个教室往右挪（左边让出控制卡）
    const CCK = { x0: -0.42, x1: 0.13, top: 0.058, cz: -0.1, cx0: -0.25, cx1: 0.1, back: -0.15 };
    const CKDISH = { mapo: [0.06, -0.08], noodles: [0.012, -0.08], jiaozi: [-0.04, -0.08], baozi: [-0.092, -0.08], fish: [-0.145, -0.078], rolls: [-0.197, -0.08], tangyuan: [-0.0, -0.114] };
    const ccKitchen = () => {
      const tex = canvasTex(800, 512, (x, w, h) => { const T = 40; for (let r = 0; r * T < h; r++) for (let c = 0; c * T < w; c++) { x.fillStyle = (r + c) % 2 ? '#e2ded4' : '#d4cfc3'; x.fillRect(c * T, r * T, T, T); } });
      const g = ccSlab(tex, 0xa9a397, CCK.x0, CCK.x1, -0.28, 0.07);          // 地面只铺到灶台前面一点：前面不留一大片空地
      const q = [], WZ = -0.262, WH = 0.155;
      q.push(cb((CCK.x0 + CCK.x1) / 2, CCY + WH / 2, WZ, CCK.x1 - CCK.x0 - 0.02, WH, 0.012, 0xd5ddd2), cb((CCK.x0 + CCK.x1) / 2, CCY + 0.008, WZ + 0.007, CCK.x1 - CCK.x0 - 0.02, 0.016, 0.004, 0x8f9a92));          // 后墙、墙脚线
      q.push(cb(-0.345, CCY + 0.054, WZ + 0.007, 0.064, 0.108, 0.004, 0x7d8f9a), cb(-0.345, CCY + 0.054, WZ + 0.009, 0.056, 0.1, 0.004, 0xa9bac3), csp(-0.325, CCY + 0.052, WZ + 0.013, 0.0026, 0.0026, 0.0026, 0xd0b060));          // 教室门
      // 灶台：长长的台子，柜门、台面；台上一块案板（豆腐、葱）、一口炒锅在灶上、一摞蒸笼
      const cw = CCK.cx1 - CCK.cx0, cx = (CCK.cx0 + CCK.cx1) / 2;
      q.push(cb(cx, CCY + CCK.top / 2, CCK.cz, cw, CCK.top, 0.058, 0xe9e6de), cb(cx, CCY + CCK.top + 0.002, CCK.cz, cw + 0.008, 0.004, 0.064, 0xb7bcc0));
      for (let i = 0; i < 6; i++) q.push(cb(CCK.cx0 + 0.03 + i * (cw - 0.06) / 5, CCY + CCK.top * 0.5, CCK.cz + 0.0295, 0.05, CCK.top * 0.8, 0.002, 0xdedad0), cb(CCK.cx0 + 0.03 + i * (cw - 0.06) / 5, CCY + CCK.top * 0.82, CCK.cz + 0.031, 0.014, 0.002, 0.002, 0x8a8f94));
      const T = CCY + CCK.top + 0.004;
      q.push(cb(-0.17, T + 0.002, -0.112, 0.05, 0.004, 0.03, 0xc9a26a), cb(-0.182, T + 0.006, -0.112, 0.012, 0.006, 0.012, 0xf1ead8), cb(-0.168, T + 0.006, -0.108, 0.01, 0.006, 0.01, 0xf1ead8));
      for (let i = 0; i < 5; i++) q.push(ccy(-0.152, T + 0.0055, -0.118 + i * 0.0022, 0.0009, 0.014, 0x5e9a3c, 0, Math.PI / 2));
      q.push(ccy(0.05, T + 0.002, -0.112, 0.02, 0.004, 0x3a3c40), [new THREE.TorusGeometry(0.014, 0.0016, 6, 20), ccMx(0.05, T + 0.005, -0.112, Math.PI / 2), 0x2a2c30]);          // 灶
      q.push([lathe([[0.001, 0], [0.01, 0.001], [0.018, 0.008], [0.019, 0.011]], 22), ccMx(0.05, T + 0.006, -0.112), 0x2f3236], ccy(0.072, T + 0.016, -0.112, 0.0016, 0.024, 0x5a3a24, 0, Math.PI / 2 - 0.25));          // 炒锅和锅柄
      for (let i = 0; i < 3; i++) q.push(ccy(-0.124, T + 0.006 + i * 0.011, -0.118, 0.016, 0.0105, i === 2 ? 0xd8b67a : 0xcfa86a)); q.push(ccy(-0.124, T + 0.0345, -0.118, 0.0162, 0.003, 0xc39a5c), ccy(-0.124, T + 0.039, -0.118, 0.003, 0.004, 0xc39a5c));          // 一摞蒸笼
      // 墙上：一排碗碟的搁板（环境）
      q.push(cb(0.0, CCY + 0.125, WZ + 0.016, 0.13, 0.004, 0.02, 0xb59572)); for (let i = 0; i < 5; i++) q.push(ccy(-0.05 + i * 0.025, CCY + 0.134, WZ + 0.017, 0.008, 0.013, [0xe8e2d4, 0x9fb2c2, 0xd9c6a0][i % 3]));
      SX.ckM = ccFgM(0.85); g.add(ccMesh(q, SX.ckM));
      // 门牌 303、墙上的钟（4:30）、星期条（MON … FRI，读到 Wednesdays 时 WED 那一格亮）
      SX.plate = ccSign('303', 0.034, 0.016, { bg: '#2f4a5c', fg: '#f4f1e8', fs: 190 }); SX.plate.position.set(-0.345, CCY + 0.118, WZ + 0.007); g.add(SX.plate);
      { const cg = new THREE.Group(); cg.position.set(-0.245, CCY + 0.112, WZ + 0.008); g.add(cg); SX.clockG = cg;
        const ft = canvasTex(256, 256, (x, w) => { x.fillStyle = '#f6f3ea'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2f3438'; x.stroke(); x.fillStyle = '#2f3438'; x.font = '700 44px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(String(i), 128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); } });
        const fm = M(0xffffff, 0.7, { map: ft }); fm.userData.inkFg = true; fm.userData.inkKeepTextures = true; ccGlowable(fm); SX.clockM = fm;
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.021, 36), fm); face.raycast = () => {}; face.userData.noFrame = true; cg.add(face);
        const hm = ccSolid(0x22262a, 0.5); SX.handH = joint(cg, 0, 0, 0.001); SX.handM = joint(cg, 0, 0, 0.0016);
        mesh(new THREE.BoxGeometry(0.0022, 0.011, 0.0008), hm, SX.handH, 0, 0.0045, 0); mesh(new THREE.BoxGeometry(0.0016, 0.016, 0.0008), hm, SX.handM, 0, 0.007, 0); }
      { const wt = canvasTex(1000, 200, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6b7478'; x.lineWidth = 6; x.font = '700 70px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => { x.strokeRect(i * 200 + 3, 3, 194, h - 6); x.fillStyle = '#3a3f42'; x.fillText(d, i * 200 + 100, h / 2 + 4); }); });
        const wm = M(0xffffff, 0.8, { map: wt }); wm.userData.inkFg = true; wm.userData.inkKeepTextures = true; SX.week = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.018), wm); SX.week.raycast = () => {}; SX.week.userData.noFrame = true; SX.week.position.set(-0.14, CCY + 0.112, WZ + 0.008); g.add(SX.week);
        const hm2 = ccSolid(0xd8442c, 0.6, { transparent: true, opacity: 0 }); SX.wedM = hm2; SX.wed = new THREE.Mesh(new THREE.RingGeometry(0.0082, 0.0098, 32), hm2); SX.wed.scale.set(1.15, 1, 1); SX.wed.raycast = () => {}; SX.wed.userData.noFrame = true; SX.wed.position.set(-0.14, CCY + 0.112, WZ + 0.0095); g.add(SX.wed); }
      // 墙上挂钩上一条空围裙（给你留着的）
      { const ag = new THREE.Group(); ag.position.set(0.083, CCY + 0.095, WZ + 0.01); g.add(ag); const aq = [ccy(0, 0.018, 0.002, 0.0016, 0.006, 0x6b6f72, Math.PI / 2), ctube([[-0.006, 0.016, 0.003], [0, 0.021, 0.004], [0.006, 0.016, 0.003]], 0.0007, 0xd8442c, 6)];
        aq.push(cb(0, 0.006, 0.004, 0.017, 0.02, 0.0018, 0xd8442c), cb(0, -0.017, 0.0045, 0.026, 0.03, 0.0018, 0xd8442c), cb(0, -0.017, 0.0058, 0.012, 0.009, 0.0008, 0xb8361f), ctube([[-0.011, -0.002, 0.005], [-0.02, -0.006, 0.006], [-0.022, -0.02, 0.006]], 0.0007, 0xd8442c, 6), ctube([[0.011, -0.002, 0.005], [0.02, -0.006, 0.006], [0.022, -0.02, 0.006]], 0.0007, 0xd8442c, 6));
        SX.apronM = ccFgM(0.8); SX.apron = ccMesh(aq, SX.apronM); ag.add(SX.apron); }
      // 菜：读到哪道摆哪道（从上面落到台面上）
      SX.dish = {}; SX.dishIt = {};
      for (const [k, [x, z]] of Object.entries(CKDISH)) { const d = ccDish(k); d.position.set(x, T, z); g.add(d); SX.dish[k] = d; SX.dishIt[k] = ccItem(d, { mode: 'drop', rate: 2.6, s0: 0.55 }); }
      // 蒸笼、炒锅冒的热气
      const st = canvasTex(32, 128, (x, w, h) => { const gr = x.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
      SX.steam = [[-0.124, -0.118, 0.044], [-0.118, -0.118, 0.044], [0.05, -0.112, 0.02], [0.056, -0.112, 0.02]].map(([x, z, y]) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, fog: false })); sp.scale.set(0.014, 0.05, 1); sp.position.set(x, T + y, z); sp.userData.y0 = T + y; sp.raycast = () => {}; sp.userData.noFrame = true; sp.userData.noOutline = true; g.add(sp); return sp; });
      return g;
    };
    // ── “将来”：自家的饭桌（读到 soon 才从右边升起来）：一块木地板、圆桌、三把凳子、一盏暖灯
    const CCHM = { x: 0.32, z: -0.06, tx: 0.325, tz: -0.085, th: 0.05, r: 0.102 };
    const ccHome = () => {
      const g = new THREE.Group(), q = [];
      q.push(ccy(0, (CCY + 0.003) / 2, 0, CCHM.r, CCY + 0.003, 0xb08a64)); for (let i = -4; i <= 4; i++) q.push(cb(i * 0.022, CCY + 0.0036, 0, 0.0008, 0.0003, Math.sqrt(Math.max(0, CCHM.r ** 2 - (i * 0.022) ** 2)) * 2 - 0.004, 0x8f6c4c));
      const tx = CCHM.tx - CCHM.x, tz = CCHM.tz - CCHM.z, Y = CCY + 0.003;
      q.push(ccy(tx, Y + CCHM.th, tz, 0.038, 0.005, 0x8a5a3a), ccy(tx, Y + CCHM.th / 2, tz, 0.005, CCHM.th, 0x6a4529), ccy(tx, Y + 0.002, tz, 0.016, 0.004, 0x6a4529));
      for (const [sx, sz] of [[-0.055, -0.04], [0.055, -0.04], [0.062, 0.022]]) q.push(ccy(tx + sx, Y + 0.03, tz + sz, 0.012, 0.004, 0x8a5a3a), ccy(tx + sx, Y + 0.015, tz + sz, 0.003, 0.03, 0x6a4529));
      q.push(ccy(tx - 0.016, Y + CCHM.th + 0.004, tz - 0.012, 0.008, 0.005, 0xf3f0e8), ccy(tx + 0.018, Y + CCHM.th + 0.004, tz - 0.014, 0.008, 0.005, 0xf3f0e8), ccy(tx + 0.004, Y + CCHM.th + 0.004, tz + 0.02, 0.008, 0.005, 0xf3f0e8));          // 三只饭碗
      q.push(ccy(tx - 0.015, Y + CCHM.th + 0.0075, tz - 0.012, 0.007, 0.002, 0xf8f6ee), ccy(tx + 0.018, Y + CCHM.th + 0.0075, tz - 0.014, 0.007, 0.002, 0xf8f6ee), ccy(tx + 0.004, Y + CCHM.th + 0.0075, tz + 0.02, 0.007, 0.002, 0xf8f6ee));
      q.push(clathe([[0.001, 0], [0.009, 0], [0.011, 0.016], [0.001, 0.016]], 0.068, Y, 0.045, 0x9a6a4a), csp(0.068, Y + 0.03, 0.045, 0.013, 0.018, 0.013, 0x6f9658));          // 角落一盆绿植
      SX.homeM = ccFgM(0.85); g.add(ccMesh(q, SX.homeM));
      SX.lampM = M(0xf1e3c4, 0.7, { emissive: new THREE.Color(0xffc477), emissiveIntensity: 0, side: THREE.DoubleSide }); SX.lampM.userData.inkFg = true;
      const lp = mesh(new THREE.CylinderGeometry(0.008, 0.02, 0.014, 18, 1, true), SX.lampM, g, tx, Y + 0.165, tz); lp.castShadow = false; mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.06, 4), ccSolid(0x3a3632), g, tx, Y + 0.2, tz);
      SX.lampHalo = glowHalo(0.05, 0xffc070, 0); SX.lampHalo.position.set(tx, Y + 0.155, tz); g.add(SX.lampHalo);
      SX.lampPool = glowPool(0.11, 0xffcf8a, 0); SX.lampPool.position.set(tx, Y + 0.0015, tz + 0.01); g.add(SX.lampPool);
      return g;
    };
    // ── 第 2 段：图书馆（两排高书架、中间一扇亮着的窗、长桌、读书角一把空扶手椅、地上一本大书）
    const CCLB = { tx: -0.02, tz: -0.12, th: 0.05, book: [-0.14, 0.035], chair: [0.31, -0.06] };
    const ccLibrary = () => {
      const tex = canvasTex(1024, 512, (x, w, h) => { const rr = ccRand(11); for (let r = 0; r * 26 < h; r++) { let c = -rr() * 120; while (c < w) { const L = 90 + rr() * 140, v = rr() * 16 - 8; x.fillStyle = `rgb(${196 + v},${168 + v},${130 + v})`; x.fillRect(c, r * 26, L - 2, 24); c += L; } } });
      const g = ccSlab(tex, 0x9a7a58, -0.46, 0.46, -0.28, 0.2), q = [], WZ = -0.262, WH = 0.165, rr = ccRand(5);
      q.push(cb(0, CCY + WH / 2, WZ, 0.9, WH, 0.012, 0xe6dcc8));
      for (const [x0, x1] of [[-0.44, -0.125], [0.125, 0.44]]) { const sw = x1 - x0, sx = (x0 + x1) / 2, sh = 0.15;
        q.push(cb(sx, CCY + sh / 2, WZ + 0.022, sw, sh, 0.034, 0x7a5a3c)); for (let r = 0; r < 4; r++) { const y0 = CCY + 0.008 + r * 0.035; q.push(cb(sx, y0, WZ + 0.026, sw - 0.008, 0.004, 0.03, 0x6a4a30));
          let x = x0 + 0.006; while (x < x1 - 0.012) { const bw = 0.004 + rr() * 0.004, bh = 0.02 + rr() * 0.01, tilt = rr() < 0.06 ? 0.25 : 0; q.push(cb(x + bw / 2, y0 + 0.002 + bh / 2, WZ + 0.03, bw, bh, 0.022, [0xb5523e, 0x3f6f8f, 0xd8b45a, 0x5b8a5a, 0x8a5a8a, 0xe2ddd0, 0x6a7f9a][Math.floor(rr() * 7)], 0, 0, tilt)); x += bw + 0.0008; } } }
      q.push(cb(0, CCY + 0.095, WZ + 0.008, 0.13, 0.11, 0.006, 0x8a6a4a));          // 窗框
      // 长桌、三把椅子、桌上几本书
      q.push(cb(CCLB.tx, CCY + CCLB.th, CCLB.tz, 0.27, 0.005, 0.058, 0x9a6a42)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(cb(CCLB.tx + sx * 0.128, CCY + CCLB.th / 2, CCLB.tz + sz * 0.024, 0.005, CCLB.th, 0.005, 0x7a5232));
      for (const x of [-0.075, 0.045]) q.push(cb(CCLB.tx + x, CCY + 0.03, -0.17, 0.03, 0.004, 0.028, 0x8a5a3a), cb(CCLB.tx + x, CCY + 0.052, -0.184, 0.03, 0.04, 0.004, 0x8a5a3a), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cb(CCLB.tx + x + a * 0.013, CCY + 0.015, -0.17 + b * 0.012, 0.003, 0.03, 0.003, 0x6a4529)));
      q.push(cb(CCLB.tx + 0.1, CCY + CCLB.th + 0.006, CCLB.tz - 0.01, 0.022, 0.008, 0.028, 0x3f6f8f), cb(CCLB.tx + 0.1, CCY + CCLB.th + 0.013, CCLB.tz - 0.01, 0.02, 0.006, 0.026, 0xd8b45a), cb(CCLB.tx - 0.11, CCY + CCLB.th + 0.005, CCLB.tz + 0.005, 0.024, 0.006, 0.03, 0xb5523e, 0.3));
      // 读书角：扶手椅（空着）、落地灯、圆地毯
      q.push(ccy(CCLB.chair[0] - 0.005, CCY + 0.0008, CCLB.chair[1] + 0.01, 0.07, 0.0016, 0xb0896a));
      q.push(ccy(0.4, CCY + 0.002, -0.12, 0.012, 0.004, 0x3d3a36), ccy(0.4, CCY + 0.065, -0.12, 0.0016, 0.13, 0x3d3a36));
      // 演故事的地方：一块圆地毯
      q.push(ccy(CCLB.book[0], CCY + 0.0008, CCLB.book[1] - 0.01, 0.105, 0.0016, 0x8fa0b8));
      SX.lbM = ccFgM(0.88); SX.lbMesh = ccMesh(q, SX.lbM); g.add(SX.lbMesh);
      { const [ax, az] = CCLB.chair, cg = new THREE.Group(); cg.position.set(ax, CCY, az); cg.rotation.y = -0.45; g.add(cg); const c = 0x5f7f8a;          // 扶手椅（空着，给你留的）
        SX.chairM = ccFgM(0.85); SX.chair = ccMesh([cb(0, 0.022, 0, 0.06, 0.022, 0.05, c), cb(0, 0.05, -0.022, 0.06, 0.06, 0.012, c), cb(-0.033, 0.036, 0.0, 0.012, 0.03, 0.05, c), cb(0.033, 0.036, 0.0, 0.012, 0.03, 0.05, c), cb(0, 0.036, 0.003, 0.052, 0.008, 0.044, 0x7a98a2), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cb(a * 0.026, 0.005, b * 0.02, 0.005, 0.01, 0.005, 0x4e3626))], SX.chairM); cg.add(SX.chair); }
      SX.shadeM = M(0xf1e3c4, 0.8, { emissive: new THREE.Color(0xffc477), emissiveIntensity: 0.25, side: THREE.DoubleSide }); SX.shadeM.userData.inkFg = true; mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.02, 16, 1, true), SX.shadeM, g, 0.4, CCY + 0.132, -0.12);
      // 窗：午后的光（读到 after school 更暖），地上一片光
      SX.winM = M(0xe8eef0, 0.4, { emissive: new THREE.Color(0xffd89a), emissiveIntensity: 0.35 }); SX.winM.userData.inkFg = true; const wp = mesh(new THREE.PlaneGeometry(0.115, 0.095), SX.winM, g, 0, CCY + 0.095, WZ + 0.0115); wp.castShadow = false;
      mesh(new THREE.BoxGeometry(0.004, 0.095, 0.002), ccSolid(0x8a6a4a), g, 0, CCY + 0.095, WZ + 0.013); mesh(new THREE.BoxGeometry(0.115, 0.004, 0.002), ccSolid(0x8a6a4a), g, 0, CCY + 0.1, WZ + 0.013);
      SX.winPool = glowPool(0.16, 0xffd9a0, 0.16); SX.winPool.material.blending = THREE.NormalBlending; SX.winPool.position.set(0, CCY + 0.0018, -0.17); SX.winPool.scale.set(0.9, 1, 1.4); g.add(SX.winPool);
      // 墙上的小布告板：一张写着 TUE 的卡（读到 Tuesdays 亮）
      { const bg = new THREE.Group(); bg.position.set(-0.098, CCY + 0.098, WZ + 0.008); g.add(bg); mesh(new THREE.BoxGeometry(0.04, 0.05, 0.003), ccSolid(0xb08a5a, 0.9), bg); SX.tue = ccSign('TUE', 0.03, 0.018, { bg: '#fbf8ef', fg: '#2f4a5c', border: '#d8442c', fs: 150 }); SX.tue.position.set(0, 0.008, 0.002); bg.add(SX.tue); const n2 = ccSign('', 0.014, 0.012, { bg: '#e8e0c8' }); n2.position.set(-0.009, -0.014, 0.002); n2.rotation.z = 0.1; bg.add(n2); }
      // 地上的大书（合着），读到 open 打开；故事从书页里立起来（山坡、城堡、树、两朵云）
      { const bk = new THREE.Group(); bk.position.set(CCLB.book[0], CCY, CCLB.book[1]); g.add(bk); SX.bigBook = bk; const W = 0.085, D = 0.11;
        const cov = ccSolid(0x2f5a7a, 0.7), pag = ccSolid(0xf4efe2, 0.9); SX.bookMats = [cov, pag];
        mesh(new THREE.BoxGeometry(W, 0.004, D), cov, bk, -W / 2, 0.002, 0); mesh(new THREE.BoxGeometry(W - 0.004, 0.006, D - 0.006), pag, bk, -W / 2 + 0.001, 0.007, 0);          // 左半：底封面和书页
        const hinge = (SX.bookLid = joint(bk, 0, 0.01, 0)); mesh(new THREE.BoxGeometry(W, 0.004, D), cov, hinge, -W / 2, 0.0, 0); mesh(new THREE.BoxGeometry(W - 0.004, 0.006, D - 0.006), pag, hinge, -W / 2 + 0.001, -0.005, 0);          // 右半：合着时盖在左半上，打开时翻到右边
        mesh(new THREE.BoxGeometry(0.03, 0.0006, 0.02), ccSolid(0xd8b45a, 0.6), hinge, -W / 2, 0.0024, 0);
        const pop = new THREE.Group(); pop.position.set(0, 0.01, 0); bk.add(pop); SX.popG = pop; const pq = [];
        pq.push(csp(-0.012, 0, -0.02, 0.06, 0.03, 0.04, 0x8fb06e), csp(0.05, 0, 0.0, 0.04, 0.018, 0.035, 0x9fbe7a));          // 山坡
        const cx = -0.02, cz = -0.03, cy = 0.026; pq.push(cb(cx, cy + 0.014, cz, 0.05, 0.028, 0.022, 0xe9dfca)); for (let i = 0; i < 6; i++) pq.push(cb(cx - 0.022 + i * 0.0088, cy + 0.03, cz + 0.011, 0.004, 0.005, 0.002, 0xe9dfca));
        for (const [tx, th] of [[-0.028, 0.05], [0.028, 0.05], [0, 0.064]]) { pq.push(ccy(cx + tx, cy + th / 2, cz, 0.0085, th, 0xf1e8d4), cco(cx + tx, cy + th + 0.012, cz, 0.0115, 0.025, 0xd8442c)); }
        pq.push(cb(cx, cy + 0.008, cz + 0.0115, 0.012, 0.016, 0.002, 0x6a4a30));          // 城门
        pq.push(ccy(0.055, 0.03, 0.012, 0.003, 0.04, 0x6a4a30), csp(0.055, 0.058, 0.012, 0.018, 0.016, 0.016, 0x5f8f4e));          // 树
        for (let i = 0; i < 7; i++) pq.push(cb(-0.03 + i * 0.008, 0.0035, 0.03 - i * 0.004, 0.009, 0.001, 0.006, 0xd8c7a0, 0.4));          // 小路
        for (const [x, y] of [[-0.06, 0.1], [0.04, 0.11]]) { pq.push(csp(x, y, -0.04, 0.012, 0.007, 0.004, 0xf6f4ee), csp(x + 0.01, y + 0.002, -0.04, 0.009, 0.006, 0.004, 0xf6f4ee), ccy(x, y / 2, -0.042, 0.0006, y, 0xb0a890)); }          // 云挂在细杆上（立体书的样子）
        SX.storyM = ccFgM(0.8); SX.story = ccMesh(pq, SX.storyM); pop.add(SX.story); SX.popIt = ccItem(pop, { mode: 'grow', rate: 1.4 }); }
      // 放学后：扶手椅前面放下两只书包（读到 school 才放下；原先放在桌子后面，被桌面挡住看不见）
      { const bg = new THREE.Group(); bg.position.set(0.262, CCY, 0.0); g.add(bg); const bq = [];
        for (const [x, z, c, r] of [[0, 0, 0x34405a, 0.3], [0.03, 0.014, 0x8a3a4a, -0.2]]) { const ca = Math.cos(r), sa = Math.sin(r); bq.push(csp(x, 0.015, z, 0.012, 0.016, 0.0075, c, 0, r), csp(x + sa * 0.006, 0.009, z + ca * 0.006, 0.009, 0.0075, 0.004, c, 0, r), [new THREE.TorusGeometry(0.004, 0.0012, 6, 12, Math.PI), ccMx(x, 0.03, z, 0, r, 0), 0x2a2a30]); }
        SX.bagM = ccFgM(0.8); SX.bags = ccMesh(bq, SX.bagM); bg.add(SX.bags); SX.bagIt = ccItem(bg, { mode: 'pop', rate: 2 }); }
      return g;
    };
    // ── 第 3 段：自然公园（起伏的草坡、一条土路从左前方弯到右后方、三棵树、喜鹊、石头上一副多出来的望远镜、路口的小木牌 SUN）
    const ccPath = (x) => 0.1 - (x + 0.46) * 0.36 + 0.03 * Math.sin(x * 7);          // 路的中线：z = ccPath(x)
    const ccHt = (x, z) => CCY + 0.03 * ccSS(0.05, -0.27, z) + 0.006 * Math.sin(x * 13 + 1) * Math.sin(z * 11) + 0.004 * Math.cos(x * 7 - z * 5);
    const CCNT = { rock: [0.27, 0.045], sign: [-0.27, -0.085], tree2: [0.25, -0.16], plant: [0.09, 0.065] };
    const ccNature = () => {
      const g = new THREE.Group(), N = 72, M2 = 40, pos = [], col = [], idx = [], C = new THREE.Color(), CA = new THREE.Color(0x9ab879), CB = new THREE.Color(0x87a868), CP = new THREE.Color(0xcdb48a), rr = ccRand(9);
      const x0 = -0.5, x1 = 0.5, z0 = -0.3, z1 = 0.21, rho = (x, z) => { const u = x / 0.49, v = (z + 0.045) / 0.25, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.05 * Math.sin(3 * a + 0.7) + 0.035 * Math.sin(5 * a + 2) + 0.02 * Math.sin(9 * a)); }, inside = [];          // 边是弯的：rho < 1 在地里
      for (let j = 0; j <= M2; j++) for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, z = z0 + (z1 - z0) * j / M2, r = rho(x, z), edge = ccSS(1.0, 0.9, r);
        inside.push(r < 1.0); const k = r > 1 ? 1 / r : 1, px = x * k, pz = -0.045 + (z + 0.045) * k; pos.push(px, CCY * 0.3 + (ccHt(px, pz) - CCY * 0.3) * edge, pz); const p = 1 - ccSS(0.012, 0.024, Math.abs(z - ccPath(x))); C.copy(CA).lerp(CB, 0.5 + 0.5 * Math.sin(x * 23 + z * 17)).lerp(CP, p * 0.9); col.push(C.r, C.g, C.b); }
      for (let j = 0; j < M2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (inside[a] || inside[b] || inside[c] || inside[d]) idx.push(a, c, b, b, c, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      SX.groundM = ccFgM(0.95); const gm = new THREE.Mesh(geo, SX.groundM); gm.raycast = () => {}; gm.userData.noFrame = true; gm.receiveShadow = true; g.add(gm);
      const q = [];
      const tree = (x, z, h, s) => { const y = ccHt(x, z); q.push(ctube([[x, y - 0.003, z], [x - 0.004, y + h * 0.5, z + 0.002], [x + 0.003, y + h, z]], 0.006 * s, 0x6b5640, 8)); const r2 = ccRand(Math.round(x * 100 + 50)); for (let i = 0; i < 13; i++) { const a = r2() * 6.28, d = (0.02 + r2() * 0.035) * s, r = (0.022 + r2() * 0.014) * s; q.push(csp(x + Math.cos(a) * d, y + h + 0.01 * s + r2() * 0.05 * s - d * 0.3, z + Math.sin(a) * d * 0.7, r * 1.15, r * 0.85, r, i % 3 ? 0x6d9a58 : 0x80aa66)); } };
      tree(-0.3, -0.2, 0.13, 1.15); tree(CCNT.tree2[0], CCNT.tree2[1], 0.11, 1); tree(0.43, -0.1, 0.09, 0.85); tree(-0.08, -0.25, 0.08, 0.8);
      { const [x, z] = CCNT.tree2, y = ccHt(x, z); q.push(ctube([[x - 0.002, y + 0.06, z], [x - 0.04, y + 0.09, z + 0.018], [x - 0.085, y + 0.1, z + 0.04]], 0.0024, 0x6b5640, 6)); q.push(csp(x - 0.088, y + 0.104, z + 0.042, 0.008, 0.006, 0.007, 0x6d9a58)); }          // 伸出来的一根树枝（喜鹊落在上面）
      for (let i = 0; i < 26; i++) { let x = -0.44 + rr() * 0.88, z = -0.25 + rr() * 0.42; if (Math.abs(z - ccPath(x)) < 0.035) continue; const y = ccHt(x, z), r = 0.008 + rr() * 0.012; q.push(csp(x, y + r * 0.4, z, r * 1.3, r * 0.8, r, rr() < 0.5 ? 0x6f9658 : 0x7fa462)); }          // 草丛
      for (let i = 0; i < 18; i++) { const x = -0.4 + rr() * 0.8, z = -0.2 + rr() * 0.35; if (Math.abs(z - ccPath(x)) < 0.03) continue; const y = ccHt(x, z); const fc = [0xf2e6a0, 0xe8b0c0, 0xf4f1ea][i % 3]; q.push(csp(x, y + 0.003, z, 0.006, 0.003, 0.005, 0x7fa462)); for (let k = 0; k < 3; k++) q.push(csp(x + Math.cos(k * 2.1) * 0.003, y + 0.006, z + Math.sin(k * 2.1) * 0.003, 0.0022, 0.0016, 0.0022, fc)); }          // 野花：一小丛
      { const [x, z] = CCNT.rock, y = ccHt(x, z); q.push(csp(x, y + 0.008, z, 0.03, 0.017, 0.022, 0x9a9890, 0, 0.4), csp(x + 0.02, y + 0.004, z + 0.012, 0.014, 0.009, 0.012, 0x8a8880)); }          // 路边一块石头
      { const [x, z] = CCNT.sign, y = ccHt(x, z); q.push(cb(x, y + 0.03, z, 0.005, 0.06, 0.005, 0x7a5a3c), cb(x, y + 0.058, z + 0.003, 0.04, 0.022, 0.004, 0x9a7650)); }          // 路口的木牌
      { const [x, z] = CCNT.plant, y = ccHt(x, z); q.push(csp(x + 0.012, y + 0.004, z - 0.004, 0.012, 0.007, 0.01, 0x6f9658)); }
      SX.ntM = ccFgM(0.9); SX.ntMesh = ccMesh(q, SX.ntM); g.add(SX.ntMesh);
      SX.sun = ccSign('SUN', 0.034, 0.016, { bg: '#f1e4c4', fg: '#5a3a1c', fs: 170 }); SX.sun.position.set(CCNT.sign[0], ccHt(...CCNT.sign) + 0.058, CCNT.sign[1] + 0.0055); g.add(SX.sun);
      // 前面一片大叶子（瓢虫和蚂蚁在上面走；读到 wildlife 才看得到）
      { const [x, z] = CCNT.plant, y = ccHt(x, z), lg = new THREE.Group(); lg.position.set(x, y, z); g.add(lg); const lq = [csp(0, 0.006, 0, 0.026, 0.0016, 0.016, 0x5f9a48, 0, 0.3, 0.12), ctube([[-0.024, 0.006, 0.006], [0, 0.0075, 0], [0.024, 0.0068, -0.006]], 0.0006, 0x8ac06a, 6), ccy(-0.026, 0.003, 0.008, 0.0012, 0.008, 0x5f8a4a)];
        SX.leafM = ccFgM(0.8); lg.add(ccMesh(lq, SX.leafM));
        const bq = [], bug = (bx, bz, ry) => { bq.push(csp(bx, 0.0098, bz, 0.0042, 0.0026, 0.0048, 0xd8442c, 0, ry)); for (const [dx, dz] of [[0.0018, 0.001], [-0.0018, 0.001], [0, -0.002], [0.0016, -0.0025], [-0.0016, -0.0025]]) bq.push(csp(bx + dx * Math.cos(ry) + dz * Math.sin(ry), 0.0114, bz - dx * Math.sin(ry) + dz * Math.cos(ry), 0.0008, 0.0005, 0.0008, 0x1a1818)); bq.push(csp(bx + 0.0042 * Math.sin(ry), 0.0094, bz + 0.0042 * Math.cos(ry), 0.0019, 0.0016, 0.0016, 0x1a1818)); };
        bug(0.004, 0.002, 0.8); SX.bugM = ccSolid(0xffffff, 0.45, { vertexColors: true }); SX.bugs = ccMesh(bq, SX.bugM); SX.bugs.userData.noOutline = false; lg.add(SX.bugs);
        SX.ants = [0, 1, 2].map((i) => { const a = new THREE.Group(); lg.add(a); const am = SX.antM || (SX.antM = ccSolid(0x1c1a1a, 0.5)); for (const [dz, r] of [[-0.0024, 0.0013], [0, 0.0009], [0.0022, 0.0012]]) mesh(new THREE.SphereGeometry(r, 8, 6), am, a, 0, 0, dz).castShadow = false; a.userData.ph = i * 0.33; return a; });
        SX.bugG = lg; }
      // 树枝上的两只喜鹊（黑头、白肚、长尾）
      SX.birds = [0, 1].map((i) => { const b = ccBird(); const [x, z] = CCNT.tree2, y = ccHt(x, z); b.position.set(i ? x + 0.02 : x - 0.075, y + (i ? 0.165 : 0.0985), i ? z - 0.01 : z + 0.036); b.rotation.y = i ? -0.5 : 0.9; g.add(b); return b; });
      // 远处：读到 nature parks 时，后面升起一片湖和连着的山、树林，路的尽头一座木头门
      { const vg = new THREE.Group(); vg.position.set(0, 0, -0.33); g.add(vg); const vq = [];
        vq.push(csp(0.08, 0.001, 0.0, 0.3, 0.002, 0.04, 0xb4d0d8)); for (let i = 0; i < 5; i++) { const x = -0.4 + i * 0.2; vq.push(csp(x, -0.005, -0.08, 0.16, 0.028 + (i % 3) * 0.01, 0.045, [0xa6b9b4, 0xb2c4c0, 0x9cb0ac][i % 3])); }
        for (let i = 0; i < 22; i++) { const x = -0.44 + i * 0.042; vq.push(cco(x, 0.012, -0.035 + (i % 2) * 0.012, 0.009, 0.024, i % 2 ? 0x7f9a84 : 0x8aa58c)); }
        const vm = ccEnvM(0.95); vm.userData.far = true; SX.vista = ccMesh(vq, vm, { shadow: false }); vg.add(SX.vista); SX.vistaIt = ccItem(vg, { mode: 'grow', rate: 1.1 }); }
      { const x = 0.3, z = ccPath(0.3) - 0.004, y = ccHt(x, z), gg = new THREE.Group(); gg.position.set(x, y, z); gg.rotation.y = -0.35; g.add(gg);
        SX.gateM = ccFgM(0.85); SX.gate = ccMesh([cb(-0.03, 0.04, 0, 0.007, 0.08, 0.007, 0x7a5a3c), cb(0.03, 0.04, 0, 0.007, 0.08, 0.007, 0x7a5a3c), cb(0, 0.084, 0, 0.08, 0.01, 0.01, 0x6a4a30), cb(0, 0.072, 0, 0.066, 0.004, 0.006, 0x8a6a48), csp(0, 0.094, 0, 0.012, 0.006, 0.004, 0x5f8f4e)], SX.gateM); gg.add(SX.gate); SX.gateIt = ccItem(gg, { mode: 'stand', rate: 1.4, lay: 1 }); }
      // 石头上那副多出来的望远镜
      { const bn = ccBinoc(0x3a4a3a); const [x, z] = CCNT.rock; bn.position.set(x - 0.004, ccHt(x, z) + 0.024, z + 0.002); bn.rotation.set(0, 0.5, 0); g.add(bn); SX.spare = bn; }
      return g;
    };
    const ccBird = () => {          // 喜鹊：黑头黑背、白肚、翅上一块白、长长的黑尾巴
      const g = new THREE.Group(), q = [];
      q.push(csp(0, 0.009, 0, 0.0075, 0.0068, 0.012, 0x1c1c22, 0.2), csp(0, 0.0072, 0.003, 0.0058, 0.0052, 0.007, 0xf4f2ec), csp(0, 0.0165, 0.01, 0.0055, 0.0055, 0.0058, 0x1c1c22), cco(0, 0.016, 0.0175, 0.0018, 0.006, 0x1a1a1a, Math.PI / 2));
      for (const s of [-1, 1]) q.push(csp(s * 0.0068, 0.0102, -0.001, 0.0016, 0.0042, 0.008, 0xf4f2ec, 0.2));
      q.push(cb(0, 0.0095, -0.022, 0.0045, 0.0014, 0.024, 0x2a3050, -0.25)); for (const s of [-1, 1]) q.push(ccy(s * 0.002, 0.0015, 0.0, 0.0006, 0.006, 0x2a2a2a));
      const m = ccSolid(0xffffff, 0.5, { vertexColors: true }); const me = ccMesh(q, m); g.add(me); g.userData.m = m; return g;
    };
    const ccBinoc = (c) => { const g = new THREE.Group(), q = []; for (const s of [-1, 1]) q.push(ccy(s * 0.0042, 0, 0, 0.0034, 0.012, c, Math.PI / 2), ccy(s * 0.0042, 0, 0.0062, 0.0038, 0.002, 0x1e2226, Math.PI / 2)); q.push(cb(0, 0, 0, 0.005, 0.0022, 0.006, 0x2a2e32)); const m = ccSolid(0xffffff, 0.5, { vertexColors: true }); g.add(ccMesh(q, m)); g.userData.m = m; return g; };
    // ── 人
    const ccPerson = (o = {}) => {
      const H = o.H ?? CCH.kid, mats = [], mk = (c, r = 0.8) => { const m = M(c, r); m.userData.inkFg = true; ccGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c3a0, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin: o.shorts ? skin : thigh, foot: shoe, torso: top, upper: top, fore: o.short ? skin : top, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.H = H;
      hairCap(P, hair, 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      if (o.bun) mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0, 0.05 * H, -0.05 * H);
      if (o.pig) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.022 * H, 10, 8), hair, P.head, s * 0.055 * H, -0.02 * H, -0.03 * H); b.scale.set(0.8, 1.6, 0.8); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, o.swept ? 0.008 * H : 0, 0.058 * H, 0.03 * H); f.scale.set(1.8, 0.38, 1.0); if (o.swept) f.rotation.z = -0.2; }
      if (o.glasses) { const gm = mk(0x2a2a2e, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.014 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      if (o.cap != null) { const cm = mk(o.cap, 0.6); const c = mesh(new THREE.SphereGeometry(0.064 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.03 * H, -0.006 * H); c.scale.set(0.97, 0.92, 1.05); c.rotation.x = -0.18; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.042 * H, 0.004 * H, 16, 1, false, -0.8, 1.6), cm, P.head, 0, 0.04 * H, 0.034 * H); br.rotation.x = -0.12; br.scale.set(0.9, 1, 0.85); }
      if (o.chef) { const cm = mk(0xf8f6f0, 0.8); mesh(new THREE.CylinderGeometry(0.05 * H, 0.054 * H, 0.05 * H, 18), cm, P.head, 0, 0.07 * H, -0.004 * H); const t = mesh(new THREE.SphereGeometry(0.064 * H, 16, 10), cm, P.head, 0, 0.105 * H, -0.004 * H); t.scale.set(1, 0.6, 1); }          // 厨师帽
      if (o.apron != null) { const am = mk(o.apron, 0.85); const fz = (o.girl ? 0.046 : 0.05) * H; mesh(new THREE.BoxGeometry(0.075 * H, 0.12 * H, 0.004 * H), am, P.spine, 0, 0.2 * H, fz); const sk = mesh(new THREE.BoxGeometry(0.12 * H, 0.2 * H, 0.004 * H), am, P.hips, 0, -0.07 * H, 0.052 * H); sk.rotation.x = -0.05; }          // 围裙
      if (o.skirt != null) { const sm = mk(o.skirt, 0.85); const sk = mesh(lathe([[0.062 * H, 0.06 * H], [0.075 * H, 0.0], [0.09 * H, -0.12 * H]], 16), sm, P.hips, 0, 0.02 * H, 0); sk.material.side = THREE.DoubleSide; sk.scale.z = 0.85; }
      if (o.pack != null) { const pm = mk(o.pack, 0.75); const b = mesh(new THREE.BoxGeometry(0.1 * H, 0.14 * H, 0.05 * H), pm, P.spine, 0, 0.18 * H, -0.07 * H); b.rotation.x = 0.06; }
      if (o.sweater != null) { const sw = mk(o.sweater, 0.9); const v = mesh(new THREE.BoxGeometry(0.02 * H, 0.06 * H, 0.004 * H), sw, P.spine, 0, 0.27 * H, 0.052 * H); v.rotation.x = -0.1; }
      P.root.visible = false; P.root.scale.setScalar(0.001); P.root.rotation.order = 'YXZ'; TH.add(P.root); setFace(P, o.face ?? 'smile'); SX.all.push(P); P.seat = 0; return P;
    };
    // 拿在手里、挂在身上的东西（不在人那一组里：点人、点东西各是各的）。mode：two 两手中间，r / l 一只手，chest 胸前；k 在胸前和两手之间过渡
    const ccHold = (o, F, mode, opt = {}) => { o.visible = false; if (!o.parent) TH.add(o); const h = { o, F, mode, on: false, k: 0, kTo: 0, rx: opt.rx ?? 0, ry: opt.ry ?? 0, off: opt.off || ccV(0, 0, 0), chest: opt.chest || null, fixed: null }; SX.held.push(h); return h; };
    const CCA = new V3(), CCB = new V3(), CCC = new V3();
    const ccHeldTick = (dt) => {
      for (const h of SX.held) {
        const F = h.F; if (h.fixed) { h.o.visible = h.on; h.ft = Math.min(1, (h.ft ?? 1) + dt / 0.35); if (h.from) h.o.position.lerpVectors(h.from, h.fixed, ease(h.ft)); else h.o.position.copy(h.fixed); h.o.rotation.set(0, 0, 0); h.o.scale.setScalar(1); continue; }
        h.o.visible = h.on && F.root.visible; if (!h.o.visible) continue;
        h.k = damp(h.k, h.kTo, 5, dt); const H = F.H, s = F.root.scale.x;
        const hand = (i) => toTH(F.hand[i], 0, -0.016 * H, 0);
        if (h.mode === 'r') CCA.copy(hand(1)); else if (h.mode === 'l') CCA.copy(hand(0)); else CCA.copy(hand(0)).add(hand(1)).multiplyScalar(0.5);
        if (h.chest) { CCB.copy(toTH(F.spine, h.chest.x * H, h.chest.y * H, h.chest.z * H)); CCA.lerpVectors(CCB, CCA, h.k); }
        CCC.copy(h.off).applyAxisAngle(ccV(0, 1, 0), F.root.rotation.y); h.o.position.copy(CCA).add(CCC); if (h.from && (h.ft ?? 1) < 1) { h.ft = Math.min(1, h.ft + dt / 0.35); h.o.position.lerpVectors(h.from, h.o.position.clone(), ease(h.ft)); } h.o.rotation.set(h.rx * (h.chest ? h.k : 1), F.root.rotation.y + h.ry, 0, 'YXZ'); h.o.scale.setScalar(Math.max(0.001, s));
      }
    };
    // ── 人的进出、走动
    const ccIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const ccOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const ccPut = (F, x, z, face, d = 0) => { F.mv = null; F.root.position.set(x, CCY, z); F.gy = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) ccIn(F, d); };
    const ccWalk = (F, pts, dur, d = 0, face = null) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => ccV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face }; };
    const ccTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) * (F.seat ? 0.72 : 1) + dy, 0);
    const ccSeq = (items, real = false) => { SX.seqs.push({ t: 0, real, items: items.map((x) => ({ ...x })) }); };
    const ccFace = (F, x, z) => Math.atan2(x - F.root.position.x, z - F.root.position.z);
    const ccPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const ccSkin = (F) => F.mats.filter((m) => m !== F.faceM);
    const ccSit = (F, x, z, face, seat) => { ccPut(F, x, z, face); F.seat = seat; poseSet(F, { sit: 1 }); };
    const ccStand = (F) => { F.seat = 0; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', -0.03, 0.1, -0.09, 0.78, 0.2, 0.38, TH); frameBox('stageC', -0.03, 0.1, -0.05, 0.78, 0.2, 0.48, TH);          // 左边让出控制卡的位置
      const pc = (SX.pc = {});
      pc.ck = piece(ccKitchen(), CKX, 0, false); pc.home = piece(ccHome(), CCHM.x, CCHM.z, false); pc.lb = piece(ccLibrary(), 0, 0, false); pc.nt = piece(ccNature(), 0, 0, false);
      // 第 1 段：Ma Xiaohui（戴厨师帽的社长）、两个社员（男孩在炒锅边、女孩在案板边）；家里：爸爸、妈妈、奶奶
      SX.maxh = ccPerson({ girl: true, bob: true, chef: true, apron: 0xf3f1ea, top: 0x6f8faf, short: true, pants: 0x3d4250, hair: 0x1c1512 });
      SX.cook = ccPerson({ apron: 0x4f7fa8, top: 0xe8e4da, short: true, pants: 0x4a4f5c, hair: 0x18120f, swept: true });
      SX.chop = ccPerson({ girl: true, tail: true, apron: 0x6f9a6a, top: 0xf0d8b0, short: true, pants: 0x55505c, hair: 0x2a1c14 });
      SX.fam = [ccPerson({ H: 0.134, top: 0x6f7f8f, pants: 0x3d4048, hair: 0x18120f, glasses: true }), ccPerson({ H: 0.126, girl: true, bun: true, top: 0xc89a7a, pants: 0x55505c, hair: 0x18120f }), ccPerson({ H: 0.118, girl: true, bun: true, top: 0x9a8aa0, pants: 0x4e4b56, hair: 0xb8b4ac })];
      // 第 2 段：Bill（戴眼镜、毛衣）、桌边看书的男孩、演故事的两个（戴纸王冠的女孩、拿木剑的男孩）、新来的女孩
      SX.bill = ccPerson({ top: 0x8a5a4a, pants: 0x3d4250, hair: 0x5a3a24, glasses: true, swept: true });
      SX.reader = ccPerson({ top: 0x5f8faf, pants: 0x4a4f5c, hair: 0x18120f });
      SX.queen = ccPerson({ girl: true, tail: true, top: 0xe8c45a, short: true, skirt: 0x7a5a9a, pants: 0x7a5a9a, shorts: true, hair: 0x2a1c14 });
      SX.knight = ccPerson({ top: 0x6f9a8a, pants: 0x4a4f5c, hair: 0x18120f });
      SX.newbie = ccPerson({ girl: true, pig: true, top: 0xd8909a, pants: 0x3d4a60, hair: 0x18120f, pack: 0x4f7fa8 });
      // 第 3 段：Jenny（帽子、背包）、拿相机的女孩、挂望远镜的男孩
      SX.jenny = ccPerson({ girl: true, tail: true, cap: 0x4f7f5a, top: 0xf2efe6, pants: 0x5a6f7a, hair: 0x3a2418, pack: 0xc8743a });
      SX.photog = ccPerson({ girl: true, bob: true, top: 0x7a9ac8, pants: 0x4a4f5c, hair: 0x18120f });
      SX.watcher = ccPerson({ cap: 0xd8b45a, top: 0x8aa86a, short: true, pants: 0x6a5a48, shorts: true, hair: 0x18120f });
      // 道具
      { const cr = new THREE.Group(), q = [[new THREE.CylinderGeometry(0.06, 0.06, 0.035, 18, 1, true), ccMx(0, 0, 0), 0xe8c03a]]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; q.push(cco(Math.sin(a) * 0.06, 0.03, Math.cos(a) * 0.06, 0.012, 0.03, 0xe8c03a)); } const m = ccSolid(0xffffff, 0.4, { vertexColors: true, side: THREE.DoubleSide }); cr.add(ccMesh(q, m)); const H = SX.queen.H; cr.scale.setScalar(H); cr.position.set(0, 0.075 * H, -0.004 * H); SX.queen.head.add(cr); cr.visible = false; SX.crown = cr; SX.crownM = m; }          // 纸王冠
      { const sw = new THREE.Group(), m = ccSolid(0xffffff, 0.6, { vertexColors: true }); sw.add(ccMesh([cb(0, -0.02, 0, 0.003, 0.042, 0.0012, 0xd8d2c0), cb(0, 0.002, 0, 0.012, 0.0024, 0.0024, 0x8a5a3a), cb(0, 0.008, 0, 0.0026, 0.01, 0.0026, 0x8a5a3a)], m)); SX.sword = sw; SX.swordM = m; SX.swordH = ccHold(sw, SX.knight, 'r', { rx: 0.0 }); }          // 木剑
      const book = (c) => { const g = new THREE.Group(), m = ccSolid(0xffffff, 0.7, { vertexColors: true }); g.add(ccMesh([cb(-0.006, 0, 0, 0.012, 0.0016, 0.016, c, 0, 0, 0.25), cb(0.006, 0, 0, 0.012, 0.0016, 0.016, c, 0, 0, -0.25), cb(-0.0058, 0.0012, 0, 0.0112, 0.0012, 0.015, 0xf4efe2, 0, 0, 0.25), cb(0.0058, 0.0012, 0, 0.0112, 0.0012, 0.015, 0xf4efe2, 0, 0, -0.25)], m)); g.userData.m = m; return g; };
      SX.rBook = book(0x3f6f8f); SX.rBookH = ccHold(SX.rBook, SX.reader, 'two', { rx: -0.9, off: ccV(0, 0.004, 0) });
      SX.bBook = book(0xb5523e); SX.bBookH = ccHold(SX.bBook, SX.bill, 'two', { rx: -1.0, off: ccV(0, 0.004, 0) });
      SX.hugBook = book(0xd8b45a); SX.hugBookH = ccHold(SX.hugBook, SX.queen, 'two', { rx: -1.5, off: ccV(0, 0.0, -0.004) });
      SX.carry = ccDish('mapo'); SX.carryH = ccHold(SX.carry, SX.cook, 'two', { off: ccV(0, -0.004, 0.004) });
      // 菜刀：切菜时真的握在手里，不切时放回案板（以前刀是躺在案板上的一件死东西，切菜的手里是空的）
      { const kg = new THREE.Group(), km = ccSolid(0xffffff, 0.45, { vertexColors: true }); kg.add(ccMesh([cb(0, 0, 0, 0.003, 0.002, 0.007, 0x3a2e26), cb(0, -0.0003, 0.0105, 0.008, 0.0012, 0.014, 0xb4bac0)], km)); SX.knife = kg; SX.knifeH = ccHold(kg, SX.chop, 'r', { rx: 0.12, ry: Math.PI / 2, off: ccV(0, 0.004, 0) }); SX.knifeH.rest = [ccV(-0.141 + CKX, CCY + CCK.top + 0.0085, -0.104), [0, -Math.PI / 2, 0]]; }
      SX.cam = (() => { const g = new THREE.Group(), m = ccSolid(0xffffff, 0.45, { vertexColors: true }); g.add(ccMesh([cb(0, 0, 0, 0.018, 0.011, 0.008, 0x2a2e34), ccy(0, 0, 0.006, 0.0042, 0.006, 0x1a1c20, Math.PI / 2), ccy(0, 0, 0.0092, 0.003, 0.0008, 0x6a8aa8, Math.PI / 2), cb(-0.006, 0.0065, 0, 0.004, 0.002, 0.004, 0x4a4e54), cb(0.006, 0.0062, 0, 0.003, 0.0016, 0.003, 0xc8c8c8)], m)); g.userData.m = m; return g; })();
      SX.camH = ccHold(SX.cam, SX.photog, 'two', { chest: ccV(0, 0.2, 0.075), off: ccV(0, 0.0, 0.006) });
      SX.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTEX, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); SX.flash.scale.set(0.05, 0.05, 1); SX.flash.raycast = () => {}; SX.flash.userData.noFrame = true; SX.flash.userData.noOutline = true; SX.flash.visible = false; TH.add(SX.flash);
      SX.bin = ccBinoc(0x2a3a4a); SX.binH = ccHold(SX.bin, SX.watcher, 'two', { chest: ccV(0, 0.21, 0.07), off: ccV(0, 0.002, 0.004) });
      SX.give = ccBinoc(0x3a4a3a); SX.giveH = ccHold(SX.give, SX.jenny, 'two', { off: ccV(0, 0.004, 0.002) });
      SX.mag = (() => { const g = new THREE.Group(), m = ccSolid(0xffffff, 0.3, { vertexColors: true }); g.add(ccMesh([[new THREE.TorusGeometry(0.0085, 0.0009, 8, 24), ccMx(0, 0, 0, Math.PI / 2), 0x8a6a3a], ccy(0, 0, -0.015, 0.0014, 0.012, 0x6a4a2a, Math.PI / 2)], m)); const lm = new THREE.MeshStandardMaterial({ color: 0xdff2fa, roughness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }); lm.userData.base = lm.color.clone(); const l = new THREE.Mesh(new THREE.CircleGeometry(0.0088, 24), lm); l.rotation.x = -Math.PI / 2; l.raycast = () => {}; l.userData.noOutline = true; l.userData.noFrame = true; g.add(l); g.userData.m = m; return g; })();
      SX.magH = ccHold(SX.mag, SX.watcher, 'r', { off: ccV(0, 0.004, 0.012) });
      SX.mag.children.forEach((c) => c.scale.multiplyScalar(1.6));          // 放大镜做大一点，原尺寸下看得出是放大镜
      SX.note = (() => { const g = new THREE.Group(), m = ccSolid(0xffffff, 0.8, { vertexColors: true }); g.add(ccMesh([cb(-0.008, 0, 0, 0.016, 0.0016, 0.02, 0x5a7a4a), cb(0.008, 0, 0, 0.016, 0.0016, 0.02, 0x5a7a4a), cb(-0.0075, 0.0012, 0, 0.015, 0.001, 0.019, 0xf4efe2), cb(0.0075, 0.0012, 0, 0.015, 0.001, 0.019, 0xf4efe2)], m)); const lf = ccMesh([csp(0, 0, 0, 0.0055, 0.0006, 0.0034, 0x5f9a48, 0, 0.5), ccy(-0.005, 0, 0.003, 0.0004, 0.004, 0x5f8a4a, Math.PI / 2)], ccSolid(0xffffff, 0.8, { vertexColors: true })); lf.position.set(0.0075, 0.0024, 0); g.add(lf); g.userData.leaf = lf; g.userData.m = m; return g; })();
      SX.noteH = ccHold(SX.note, SX.jenny, 'two', { rx: -0.8, off: ccV(0, 0.003, 0) });
      SX.jar = (() => { const g = new THREE.Group(), jm = new THREE.MeshStandardMaterial({ color: 0xe0eef2, roughness: 0.15, transparent: true, opacity: 0.32, depthWrite: false }); jm.userData.base = jm.color.clone(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 18), jm); b.userData.noOutline = true; b.raycast = () => {}; g.add(b); const lid = ccSolid(0x5a8a5a, 0.6); const rim = mesh(new THREE.TorusGeometry(0.012, 0.0012, 6, 24), lid, g, 0, 0.011, 0); rim.rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.0122, 0.0122, 0.0015, 18), lid, g, 0, -0.011, 0); const bf = new THREE.Group(); g.add(bf); SX.bfly = bf; const wm = ccSolid(0xe8902a, 0.6, { side: THREE.DoubleSide }); SX.bflyM = wm; for (const s of [-1, 1]) { const w = joint(bf, 0, 0, 0); const wg = mesh(new THREE.CircleGeometry(0.0062, 12), wm, w, s * 0.0055, 0, 0); wg.rotation.x = -0.6; wg.scale.set(1, 1.3, 1); w.userData.s = s; } mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.006, 6), ccSolid(0x1a1a1a), bf, 0, 0, 0).rotation.x = 0; g.userData.m = lid; return g; })();
      SX.jarH = ccHold(SX.jar, SX.photog, 'two', { off: ccV(0, -0.006, 0.012) });
      // 照片：咔嚓一下，那只喜鹊停在照片里（白边相纸、天空的底、照片里的鸟）
      { const pg = new THREE.Group(), pm = ccSolid(0xf8f6f0, 0.7); SX.photoM = pm; mesh(new THREE.BoxGeometry(0.05, 0.058, 0.0015), pm, pg); const sm = M(0xbcd6e4, 0.9); sm.userData.inkFg = true; mesh(new THREE.PlaneGeometry(0.042, 0.042), sm, pg, 0, 0.004, 0.0009).castShadow = false;
        const br = ccMesh([ctube([[-0.021, 0.0, 0.001], [-0.004, -0.008, 0.001], [0.021, -0.012, 0.001]], 0.0012, 0x6b5640, 6)], ccSolid(0xffffff, 0.8, { vertexColors: true })); br.position.y = 0.004; pg.add(br);
        const b = ccBird(); b.scale.setScalar(1.6); b.position.set(-0.002, -0.006, 0.002); b.rotation.y = 1.25; pg.add(b); SX.photoBird = b;
        pg.visible = false; TH.add(pg); SX.photo = pg; }
      // 颜色槽：folk = 三位留邮箱的人
      ACT.folk.mats.push(...ccSkin(SX.maxh), ...ccSkin(SX.bill), ...ccSkin(SX.jenny));
      for (const me of [SX.plate, SX.week]) me.raycast = THREE.Mesh.prototype.raycast;
    };
    const ensurePaper = () => {};
    // ── 邮箱地址：读，但不出词卡、不能点（面板里那个词换成不能点的字；书页上的框已经挪到页外）
    const CCADDR = { p1: 50, p2: 49, p3: 40 };
    const ccAddrFix = () => {
      const p = CCADDR[CUR]; if (p == null) return;
      for (const box of [PC, PNL]) { const sp = box?.words?.get(p); if (!sp) continue; let t = sp.nextSibling && sp.nextSibling.dataset?.cc ? sp.nextSibling : null;
        if (!t) { t = document.createElement('i'); t.dataset.cc = '1'; t.textContent = sp.textContent; t.style.fontStyle = 'normal'; t.style.cursor = 'default'; t.onclick = (e) => e.stopPropagation(); sp.style.display = 'none'; sp.after(t); }
        const c = sp.className.replace(/\btap\b|\bpk\b|\brel\b/g, ''); if (t.className !== c) t.className = c; }
    };
    // ── 重置
    const CCTO = { finOn: false, steamTo: 0, wedTo: 0, clockTo: 25, lampTo: 0, story: 0, lidTo: 0, winTo: 0.35, flashT: -1, photoTo: 0, antsOn: 0, bflyOn: 0, stir: 0, chopOn: 0 };
    const ccReset = (hard = false) => {
      Object.assign(SX, { seqs: [] }, CCTO); SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.act = null; F.lookTo = 0; F.pointT = null; F.pointI = undefined; F.eye = 0; F.mag = 0; F.give = 0; F.chopK = 0; F.stirK = 0; }
      for (const h of SX.held) { h.on = false; h.kTo = 0; h.fixed = null; h.from = null; h.ft = 1; if (hard) { h.k = 0; h.o.visible = false; } }
      SX.crown.visible = false; SX.note.userData.leaf.visible = false;
      if (hard) { Object.assign(SX, { steamV: 0, wedK: 0, clockMin: 25, lampK: 0, storyK: 0, lidK: 0, winK: 0.35, photoK: 0 }); for (const it of SX.items) { it.k = 0; it.to = 0; it.d = 0; it.g.visible = false; } SX.photo.visible = false; SX.spare.visible = true; }
    };
    const sxReset = () => {
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; F.gy = null; poseSet(F, {}); setFace(F, 'smile'); F.lookTo = 0; F.ride = true; F.walkOn = null; F.pzKeep = null; F.seat = 0; F.seatK = 0; }
      SX.pops.clear(); ccReset(true); SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: ['ck', 'home', 'lb', 'nt'], p2: ['ck', 'home', 'lb', 'nt'], p3: ['ck', 'home', 'lb', 'nt'] };
    const CCSETS = { ck: () => Object.values(SX.dishIt), home: () => [], lb: () => [SX.bagIt, SX.popIt], nt: () => [SX.vistaIt, SX.gateIt] };
    const ccPlace = (key) => {          // 换地方：先把这一处冒出来的东西依次收掉，再让地台沉下去；新地台铺开
      const pc = SX.pc, was = SX.place && SX.place !== key;
      for (const k of ['ck', 'lb', 'nt']) if (k !== key && pc[k].to > 0) { CCSETS[k]().slice().reverse().forEach((it, i) => ccDown(it, i * 0.06)); sink(pc[k], 0.45); }
      if (pc.home.to > 0) sink(pc.home, 0.2);
      if (!was && pc[key].to > 0) CCSETS[key]().forEach((it) => ccDown(it));
      if (pc[key].to < 1) rise(pc[key], was ? 0.35 : 0);
      SX.place = key;
    };
    const sceneTo = (key) => {
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const ccFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = ccFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const ccStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    // ── 声音：炒锅滋啦、切菜、相机咔嚓、鸟叫、翻书
    const ccNoise = (c, dur) => { const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
    const ccSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'sizzle') { const s = ccNoise(c, 1.2), f = c.createBiquadFilter(), gn = c.createGain(); f.type = 'highpass'; f.frequency.value = 3000; gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.05, t0 + 0.08); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15); s.connect(f).connect(gn).connect(SND.out); s.start(t0); }
      else if (kind === 'click') { for (const dt of [0, 0.07]) { const s = ccNoise(c, 0.03), f = c.createBiquadFilter(), gn = c.createGain(); f.type = 'bandpass'; f.frequency.value = 2400; gn.gain.setValueAtTime(0.14, t0 + dt); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.03); s.connect(f).connect(gn).connect(SND.out); s.start(t0 + dt); } }
      else if (kind === 'chirp') { for (const [dt, f0, f1] of [[0, 2600, 3400], [0.16, 3200, 2400], [0.5, 2800, 3600]]) { const o = c.createOscillator(), gn = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0 + dt); o.frequency.exponentialRampToValueAtTime(f1, t0 + dt + 0.09); gn.gain.setValueAtTime(0.0001, t0 + dt); gn.gain.exponentialRampToValueAtTime(0.04, t0 + dt + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.11); o.connect(gn).connect(SND.out); o.start(t0 + dt); o.stop(t0 + dt + 0.13); } }
      else if (kind === 'page') { const s = ccNoise(c, 0.5), f = c.createBiquadFilter(), gn = c.createGain(); f.type = 'bandpass'; f.frequency.value = 1200; f.Q.value = 0.7; gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(0.06, t0 + 0.12); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45); s.connect(f).connect(gn).connect(SND.out); s.start(t0); }
    };
    // ── 站位
    const CCP = {
      maxh: [-0.08 + CKX, CCK.back], cook: [0.05 + CKX, CCK.back], chop: [-0.175 + CKX, CCK.back], cookHome: [0.262, -0.025],
      famSeat: [[CCHM.tx - 0.055, CCHM.tz - 0.04], [CCHM.tx + 0.055, CCHM.tz - 0.04], [CCHM.tx + 0.062, CCHM.tz + 0.022]],
      bill0: [0.155, -0.07], reader: [CCLB.tx + 0.045, -0.165], queen: [-0.245, -0.0], knight: [-0.035, 0.0], newbie0: [-0.37, 0.125], newbie1: [0.078, 0.022], billShake: [0.122, -0.008],
      jenny0: [-0.21, ccPath(-0.21) + 0.012], photog0: [-0.13, ccPath(-0.13) - 0.01], watcher0: [-0.28, ccPath(-0.28) - 0.016],
      jenny1: [-0.13, ccPath(-0.13) + 0.035], photog1: [-0.035, ccPath(-0.035) + 0.0], watcher1: [0.055, ccPath(0.055) + 0.0], watcherNose: [0.09, 0.012], jennyRock: [0.225, 0.062],
    };
    const ccLeave = (list) => { let n = 0; for (const F of list) if (F.root.visible && !F.pop?.out) ccOut(F, 0.05 + 0.04 * n++); return n > 0; };
    const ccThen = (was, fn) => ccSeq([{ at: was ? 0.8 : 0, fn }]);
    const ccP1 = () => [SX.maxh, SX.cook, SX.chop, ...SX.fam], ccP2 = () => [SX.bill, SX.reader, SX.queen, SX.knight, SX.newbie], ccP3 = () => [SX.jenny, SX.photog, SX.watcher];
    const ccAll = () => [...ccP1(), ...ccP2(), ...ccP3()];
    const ccAsk = (F) => { F.yaw = 0; poseSet(F, { ask: 1 }); setFace(F, 'smile'); };
    const ccBeckon = (F, d = 0) => ccSeq([{ at: d, fn: () => { F.yaw = 0; poseSet(F, { wave: 1 }); setFace(F, 'joy'); } }]);
    const ccDishUp = (k) => { ccUp(SX.dishIt[k]); ccPulse([SX.dish[k].userData.m], 0.15, 1, 1.2); };
    const PX = {
      p1: {
        anchors: { folk: () => ccTop(SX.maxh, 0.04), chopin: () => ccV(-0.06 + CKX, 0.13, -0.08), bal: () => ccV(CCHM.tx, 0.18, CCHM.tz) },
        beats: [
          { at: 0, run: () => { ccStart(); ccReset(); mood('day', 0.8); ccPlace('ck'); const was = ccLeave([...ccP2(), ...ccP3(), ...ccP1()]);
              ccThen(was, () => { ccPut(SX.maxh, ...CCP.maxh, 0, 0.0); ccAsk(SX.maxh); ccPut(SX.cook, ...CCP.cook, -0.15, 0.12); SX.cook.stirK = 1; SX.cook.lookTo = 0; ccPut(SX.chop, ...CCP.chop, 0.2, 0.22); SX.chop.chopK = 1; for (const h of [SX.knifeH]) { h.on = true; h.fixed = h.rest[0].clone(); h.from = null; h.ft = 1; } });
              SX.steamTo = 1; SX.stir = 1; look('folk', () => ccTop(SX.maxh, -0.05), { ang: 0.4, I: 0.8 }); } },          // Do you love Chinese food?：烹饪教室里蒸笼和炒锅冒着热气，Ma Xiaohui 转过来问我们
          { at: 3, run: () => { ccPulse([SX.ckM], 0, 0.5, 1.0); ccSnd('sizzle'); } },          // Chinese food
          { at: 5, run: () => { const F = SX.maxh; F.pointT = ccV(0.083 + CKX, CCY + 0.08, -0.25); poseSet(F, { point: 0.85 }); F.yaw = 0.5; SX.apronM.userData.glTo = 1; look('chopin', () => ccV(0.083 + CKX, 0.08, -0.25), { ang: 0.35, I: 0.9 }); } },          // Can you cook?：她指着灶台边那条空围裙（给你留着的）
          { at: 8, run: () => { SX.apronM.userData.glTo = 0.35; for (const [F, d] of [[SX.maxh, 0], [SX.cook, 0.12], [SX.chop, 0.22]]) { F.stirK = 0; F.chopK = 0; F.pointT = null; ccBeckon(F, d); } look('folk', () => ccV(-0.06 + CKX, 0.08, CCK.back), { ang: 0.6, I: 0.8 }); } },          // Join our cooking club!：三个人都转过来朝我们招手
          { at: 12, run: () => { const F = SX.maxh; F.yaw = 0.25; poseSet(F, { talk: 1 }); for (const G2 of [SX.cook, SX.chop]) { poseSet(G2, {}); setFace(G2, 'smile'); } SX.cook.yaw = -0.6; SX.chop.yaw = 0.5; SX.cook.lookTo = -0.3; SX.chop.lookTo = 0.3; } },          // Let’s：她说“我们一起”，两个社员转过去看她
          { at: 13, run: () => { SX.cook.yaw = -0.15; SX.chop.yaw = 0.15; SX.cook.lookTo = 0; SX.chop.lookTo = 0; ccSeq([{ at: 0.15, fn: () => { SX.cook.stirK = 1; SX.chop.chopK = 1; setFace(SX.cook, 'focus'); setFace(SX.chop, 'focus'); } }]); } },          // learn to cook：学着动手，炒、切
          { at: 15, run: () => { ccSnd('sizzle'); SX.steamTo = 1.6; } },
          { at: 16, run: () => { ccPulse([SX.ckM], 0, 0.6, 1.0); } },          // your favourite Chinese food
          { at: 20, run: () => { const F = SX.maxh; poseSet(F, {}); F.yaw = 0.3; setFace(F, 'joy'); ccDishUp('mapo'); SX.cook.stirK = 0; setFace(SX.cook, 'smile'); look('chopin', () => ccV(-0.02 + CKX, 0.07, -0.08), { ang: 0.6, I: 0.9 }); } },          // Mapo tofu：一碗麻婆豆腐落到台面上
          { at: 22, run: () => { ccDishUp('noodles'); } },          // beef noodles
          { at: 24, run: () => { ccDishUp('jiaozi'); SX.chop.chopK = 0; setFace(SX.chop, 'smile'); } },          // jiaozi
          { at: 25, run: () => { ccDishUp('baozi'); } },          // baozi …
          { at: 26, run: () => { ['fish', 'rolls', 'tangyuan'].forEach((k, i) => ccUp(SX.dishIt[k], 0.05 + i * 0.13)); SX.maxh.yaw = 0; poseSet(SX.maxh, { ask: 1 }); setFace(SX.maxh, 'joy'); } },          // You name it!：还在接着冒出来（你说得出的都有）
          { at: 29, run: () => { const F = SX.cook; F.yaw = 0; poseSet(F, { hold: 1 }); setFace(F, 'smile'); ccDown(SX.dishIt.mapo); SX.dishIt.mapo.k = 0; SX.dishIt.mapo.g.visible = false; SX.carryH.on = true; SX.carryH.fixed = null; SX.carryH.from = ccV(CKDISH.mapo[0] + CKX, CCY + CCK.top + 0.004, CKDISH.mapo[1]); SX.carryH.ft = 0; poseSet(SX.maxh, {}); rise(SX.pc.home, 0); SX.fam.forEach((P, i) => { const [x, z] = CCP.famSeat[i]; ccSit(P, x, z, [CCHM.tx, CCHM.tz], 0.033); P.onP = 'home'; setFace(P, 'smile'); P.pop = { t: -(0.6 + i * 0.1) / 0.5, out: false }; SX.pops.add(P); }); SX.lampTo = 1; look('bal', () => ccTop(SX.cook, -0.05), { ang: 0.5, I: 0.9 }); } },          // You can soon：他双手端起那碗麻婆豆腐；右边升起家里的饭桌、一盏暖灯（将来）
          { at: 31, run: () => { const F = SX.cook; ccWalk(F, [[0.19, -0.152], [0.232, -0.08], CCP.cookHome], 1.05, 0, ccFace(F, CCHM.tx, CCHM.tz)); F.onP = null; look('bal', () => ccV(CCHM.tx - 0.03, 0.08, CCHM.tz), { ang: 0.6, I: 1 }); } },          // soon cook for：他端着菜走回自己家
          { at: 34, run: () => { const F = SX.cook; ccSeq([{ at: 0.15, fn: () => { SX.carryH.on = true; SX.carryH.fixed = ccV(CCHM.tx - 0.024, CCY + 0.003 + CCHM.th + 0.003, CCHM.tz + 0.02); SX.carryH.ft = 0; SX.carryH.from = SX.carry.position.clone(); F.onP = 'home'; poseSet(F, {}); setFace(F, 'joy'); SX.fam.forEach((P) => { setFace(P, 'joy'); poseSet(P, { sit: 1, clap: 0.6 }); }); ccPulse(SX.fam.flatMap(ccSkin), 0, 0.8, 1.0); ccSeq([{ at: 0.9, fn: () => SX.fam.forEach((P) => poseSet(P, { sit: 1 })) }]); } }]); } },          // your family：菜放上饭桌，一家人笑着拍手
          { at: 36, run: () => { const F = SX.maxh; F.yaw = 0; ccBeckon(F); look('folk', () => ccV(-0.3 + CKX, 0.09, -0.25), { ang: 0.55, I: 0.85 }); } },          // Join us：Ma Xiaohui 招手
          { at: 39, run: () => { const F = SX.maxh; poseSet(F, { point: 0.9 }); F.pointT = ccV(-0.345 + CKX, CCY + 0.11, -0.25); F.yaw = -0.6; ccPulse([SX.plate.material], 0.1, 1.2, 1.4); } },          // in Room 303：她指着门，门牌 303 亮
          { at: 42, run: () => { SX.clockTo = 30; ccPulse([SX.clockM], 0.15, 1.2, 1.4); } },          // at 4:30 p.m.：钟的分针走到 6，四点半
          { at: 44, run: () => { SX.wedTo = 1; poseSet(SX.maxh, {}); SX.maxh.pointT = null; } },          // on Wednesdays：星期条上 WED 那一格圈出来
          { at: 46, run: () => { const F = SX.maxh; F.yaw = 0; poseSet(F, { wave: 1 }); setFace(F, 'joy'); ccPulse(ccSkin(F), 0.3, 0.9, 1.2); ccSeq([{ at: 1.3, fn: () => { poseSet(F, {}); setFace(F, 'smile'); } }]); look('folk', () => ccTop(SX.maxh, -0.05), { ang: 0.35, I: 0.9 }); } },          // Email Ma Xiaohui：她朝我们笑、挥手
        ],
        tableau: Array(9).fill(() => {}),
      },
      p2: {
        anchors: { folk: () => ccTop(SX.bill, 0.04), chopin: () => ccV(CCLB.book[0], 0.16, CCLB.book[1]), bal: () => ccV(0.1, 0.16, 0.0) },
        beats: [
          { at: 0, run: () => { ccStart(); ccReset(); mood('day', 0.8); ccPlace('lb'); const was = ccLeave([...ccP1(), ...ccP3(), ...ccP2()]); if (SX.carryH) SX.carryH.on = false;
              ccThen(was, () => { ccPut(SX.bill, ...CCP.bill0, 0, 0); ccAsk(SX.bill); SX.bBookH.on = false; ccSit(SX.reader, ...CCP.reader, 0, 0.034); poseSet(SX.reader, { sit: 1, hold: 1, bow: 0.4 }); SX.rBookH.on = true; setFace(SX.reader, 'focus');
                ccPut(SX.queen, ...CCP.queen, 0.5, 0.15); ccPut(SX.knight, ...CCP.knight, -0.4, 0.22); for (const F of [SX.queen, SX.knight]) { poseSet(F, {}); setFace(F, 'smile'); } });
              SX.chairM.userData.glTo = 0.6; look('folk', () => ccTop(SX.bill, -0.05), { ang: 0.4, I: 0.8 }); } },          // Do you like reading?：图书馆，Bill 转过来问我们；读书角那把扶手椅空着（给你留的）
          { at: 3, run: () => { const R2 = SX.reader; ccPulse([...SX.rBook.userData.m ? [SX.rBook.userData.m] : [], ...ccSkin(R2)], 0, 0.6, 1.0); } },          // reading
          { at: 4, run: () => { SX.chairM.userData.glTo = 0.3; ccBeckon(SX.bill); for (const [F, d] of [[SX.queen, 0.1], [SX.knight, 0.18]]) ccBeckon(F, d); ccSeq([{ at: 0.2, fn: () => { const R2 = SX.reader; R2.yaw = 0; poseSet(R2, { sit: 1, wave: 1 }); SX.rBookH.on = false; setFace(R2, 'joy'); } }]); look('folk', () => ccV(-0.05, 0.08, -0.07), { ang: 0.65, I: 0.8 }); } },          // Join our book club!：大家朝我们招手
          { at: 8, run: () => { const R2 = SX.reader; poseSet(R2, { sit: 1, hold: 1, bow: 0.35 }); SX.rBookH.on = true; setFace(R2, 'focus'); poseSet(SX.bill, { hold: 1 }); SX.bBookH.on = true; setFace(SX.bill, 'smile'); for (const F of [SX.queen, SX.knight]) { poseSet(F, {}); F.yaw = 0; } } },          // It’s more than reading：读书……
          { at: 12, run: () => { const Q = SX.queen, K = SX.knight; SX.crown.visible = true; SX.swordH.on = true; ccPulse([SX.crownM, SX.swordM], 0, 1, 1.2); Q.yaw = 0.9; K.yaw = -0.9; setFace(Q, 'proud'); setFace(K, 'smile'); look('chopin', () => ccV(-0.14, 0.07, 0.0), { ang: 0.55, I: 0.9 }); } },          // We act out stories：戴上纸王冠、拿起木剑
          { at: 13, run: () => { const Q = SX.queen, K = SX.knight; poseSet(Q, { raise: 1 }); poseSet(K, { bow: 1, lean: 0.6 }); ccSeq([{ at: 0.6, fn: () => { poseSet(K, { raise: 0.8 }); setFace(K, 'joy'); } }]); } },          // act out：她举手发令，他鞠躬、再举剑
          { at: 16, run: () => { const N2 = SX.newbie; ccPut(N2, ...CCP.newbie0, Math.PI / 2, 0); ccWalk(N2, [[-0.14, 0.135], CCP.newbie1], 1.45, 0, ccFace(N2, ...CCP.billShake)); setFace(N2, 'smile'); } },          // 一个新来的女孩从左边走进来
          { at: 16, run: () => { for (const F of [SX.queen, SX.knight]) { poseSet(F, {}); setFace(F, 'smile'); } const B = SX.bill, R2 = SX.reader; B.yaw = ccFace(B, R2.root.position.x, R2.root.position.z); poseSet(B, { talk: 1 }); SX.bBookH.on = false; R2.yaw = ccFace(R2, B.root.position.x, B.root.position.z); poseSet(R2, { sit: 1, hold: 1 }); SX.rBookH.on = true; setFace(R2, 'smile'); look('folk', () => ccV(-0.04, 0.08, -0.1), { ang: 0.55, I: 0.8 }); } },          // talk about books：Bill 和桌边的男孩聊手里的书
          { at: 20, run: () => { const B = SX.bill, N2 = SX.newbie; ccWalk(B, [CCP.billShake], 0.4, 0, ccFace(B, ...CCP.newbie1)); poseSet(B, {}); ccSeq([{ at: 0.45, fn: () => { const m = ccV((CCP.billShake[0] + CCP.newbie1[0]) / 2, CCY + 0.062, (CCP.billShake[1] + CCP.newbie1[1]) / 2); B.pointT = m; N2.pointT = m.clone(); B.pointI = 0; N2.pointI = 0; poseSet(B, { point: 1 }); poseSet(N2, { point: 1 }); setFace(B, 'joy'); setFace(N2, 'joy'); ccPulse([...ccSkin(B), ...ccSkin(N2)], 0.1, 0.8, 1.1); } }]); look('bal', () => ccV(0.1, 0.08, 0.0), { ang: 0.55, I: 0.9 }); } },          // make new friends：Bill 和她握手
          { at: 23, run: () => { const B = SX.bill, N2 = SX.newbie; poseSet(B, {}); poseSet(N2, {}); B.pointT = null; N2.pointT = null; B.yaw = 0.6; N2.yaw = 0.6; for (const F of [SX.queen, SX.knight]) { poseSet(F, {}); F.yaw = 0.2; } look('chopin', () => ccV(CCLB.book[0], 0.06, CCLB.book[1]), { ang: 0.5, I: 1 }); } },          // Books：大家看向地毯上的大书
          { at: 25, run: () => { SX.lidTo = 1; ccSnd('page'); } },          // can open：书打开
          { at: 26, run: () => { ccUp(SX.popIt, 0.1); ccPulse([SX.storyM], 0.4, 1, 1.4); for (const F of [SX.queen, SX.knight]) setFace(F, 'surprise'); ccSeq([{ at: 0.9, fn: () => { setFace(SX.queen, 'joy'); setFace(SX.knight, 'joy'); poseSet(SX.queen, { raise: 1 }); poseSet(SX.knight, { raise: 1 }); } }]); } },          // your mind：故事从书页里立起来，两个演故事的人就站在故事里
          { at: 29, run: () => { const R2 = SX.reader; R2.yaw = -0.6; poseSet(R2, { sit: 1, think: 1 }); SX.rBookH.on = false; setFace(R2, 'focus'); look('folk', () => ccTop(SX.reader, -0.04), { ang: 0.45, I: 0.9 }); } },          // make you think：桌边的男孩托着下巴想
          { at: 32, run: () => { for (const F of [SX.queen, SX.knight]) { poseSet(F, {}); setFace(F, 'smile'); } const B = SX.bill; B.yaw = 0; poseSet(B, { wave: 1 }); setFace(B, 'joy'); SX.chairM.userData.glTo = 0.9; ccPulse([SX.lbM], 0.2, 0.45, 1.2); look('folk', () => ccV(0.2, 0.08, -0.1), { ang: 0.7, I: 0.8 }); } },          // Come to the library：Bill 朝我们招手，空着的扶手椅亮着
          { at: 37, run: () => { poseSet(SX.bill, {}); ccPulse([SX.tue.material], 0.1, 1.2, 1.4); look('folk', () => ccV(-0.098, 0.1, -0.25), { ang: 0.4, I: 0.8 }); } },          // on Tuesdays：布告板上 TUE 那张卡
          { at: 39, run: () => { SX.winTo = 0.9; mood('gold', 0.9); ccUp(SX.bagIt); } },          // after school：窗外的光暖起来，椅子边放着书包
          { at: 41, run: () => { const Q = SX.queen; poseSet(Q, { hug: 1 }); SX.hugBookH.on = true; setFace(Q, 'joy'); Q.yaw = 0.15; ccPulse([SX.hugBook.userData.m], 0.3, 1, 1.3); look('chopin', () => ccTop(SX.queen, -0.06), { ang: 0.4, I: 1 }); } },          // fall in love with books：戴王冠的女孩把一本书抱在胸前
          { at: 46, run: () => { const B = SX.bill; B.yaw = 0; poseSet(B, { wave: 1 }); setFace(B, 'joy'); ccPulse(ccSkin(B), 0.3, 0.9, 1.2); ccSeq([{ at: 1.3, fn: () => { poseSet(B, {}); setFace(B, 'smile'); } }]); look('folk', () => ccTop(SX.bill, -0.05), { ang: 0.35, I: 0.9 }); } },          // Email Bill：Bill 朝我们笑、挥手
        ],
        tableau: Array(7).fill(() => {}),
      },
      p3: {
        anchors: { folk: () => ccTop(SX.jenny, 0.04), chopin: () => ccTop(SX.photog, 0.08), bal: () => ccV(0.02, 0.17, 0.0) },
        beats: [
          { at: 0, run: () => { ccStart(); ccReset(); mood('day', 0.8); ccPlace('nt'); SX.spare.visible = true; const was = ccLeave([...ccP1(), ...ccP2(), ...ccP3()]); if (SX.carryH) SX.carryH.on = false;
              ccThen(was, () => { for (const [F, k, d] of [[SX.jenny, 'jenny0', 0], [SX.photog, 'photog0', 0.12], [SX.watcher, 'watcher0', 0.22]]) { ccPut(F, ...CCP[k], 0.15, d); F.onP = 'nt'; poseSet(F, {}); setFace(F, 'smile'); } ccAsk(SX.jenny); SX.camH.on = true; SX.camH.kTo = 0; SX.binH.on = true; SX.binH.kTo = 0; });
              look('folk', () => ccTop(SX.jenny, -0.05), { ang: 0.45, I: 0.8 }); ccSeq([{ at: 0.9, fn: () => ccSnd('chirp') }]); } },          // Do you love nature?：星期天下午的山路，Jenny 转过来问我们；石头上放着一副多出来的望远镜
          { at: 3, run: () => { ccPulse([SX.groundM, SX.ntM], 0, 0.4, 1.0); ccPulse([SX.spare.userData.m], 0.3, 1, 1.4); } },          // nature
          { at: 4, run: () => { const K = SX.photog; poseSet(SX.jenny, {}); K.yaw = ccFace(K, CCNT.tree2[0] - 0.03, CCNT.tree2[1]); SX.camH.kTo = 1; poseSet(K, {}); K.eye = 1; setFace(K, 'focus'); look('chopin', () => ccV(0.0, 0.1, -0.1), { ang: 0.6, I: 0.9 }); } },          // Can you take good photos?：她举起相机对准树枝上的喜鹊
          { at: 8, run: () => { SX.flashT = 0; ccSnd('click'); ccSeq([{ at: 0.12, fn: () => { SX.photoTo = 1; setFace(SX.photog, 'joy'); } }]); } },          // photos?：咔嚓一下，喜鹊停在照片里
          { at: 9, run: () => { const J = SX.jenny; J.yaw = 0; ccBeckon(J); SX.photog.eye = 0; SX.camH.kTo = 0; SX.photoTo = 0; ccSeq([{ at: 0.35, fn: () => { for (const [F, k, d] of [[SX.jenny, 'jenny1', 0.1], [SX.photog, 'photog1', 0.0], [SX.watcher, 'watcher1', 0.05]]) ccWalk(F, [CCP[k]], 1.7, d, k === 'jenny1' ? 0 : 0.6); poseSet(J, {}); } }]); look('bal', () => ccV(-0.05, 0.08, 0.0), { ang: 0.7, I: 0.8 }); } },          // Come hiking with us：Jenny 招手，三个人顺着山路往上走
          { at: 14, run: () => { ccPulse([SX.sun.material], 0.1, 1.2, 1.4); } },          // every Sunday：路口木牌上的 SUN
          { at: 15, run: () => { mood('gold', 1.0); } },          // afternoon：下午的光
          { at: 17, run: () => { const L2 = SX.watcher; L2.yaw = ccFace(L2, CCNT.tree2[0] - 0.03, CCNT.tree2[1]) ; SX.binH.kTo = 1; L2.eye = 1; setFace(L2, 'focus'); ccPulse(SX.birds.map((b) => b.userData.m), 0.3, 1, 1.2); ccSnd('chirp'); look('chopin', () => ccV(0.13, 0.12, -0.12), { ang: 0.6, I: 0.9 }); } },          // We watch birds：他举起望远镜看树枝上的喜鹊
          { at: 19, run: () => { const K = SX.photog; K.yaw = ccFace(K, CCNT.tree2[0], CCNT.tree2[1]); SX.camH.kTo = 1; K.eye = 1; ccSeq([{ at: 0.25, fn: () => { SX.flashT = 0; ccSnd('click'); } }]); } },          // take photos：她又拍了一张
          { at: 22, run: () => { const J = SX.jenny; J.yaw = 0.5; poseSet(J, { crouch: 1 }); SX.noteH.on = true; setFace(J, 'focus'); look('folk', () => ccTop(SX.jenny, -0.06), { ang: 0.5, I: 0.9 }); } },          // collect plants：Jenny 蹲下来，打开本子
          { at: 23, run: () => { SX.note.userData.leaf.visible = true; ccPulse([SX.note.userData.m], 0.1, 1, 1.2); } },          // plants：一片叶子夹进本子里
          { at: 25, run: () => { const K = SX.photog; K.eye = 0; SX.camH.kTo = 0; poseSet(K, { hold: 1 }); SX.jarH.on = true; SX.bflyOn = 1; K.yaw = 0.2; setFace(K, 'joy'); ccPulse([SX.bflyM], 0.2, 1, 1.2); } },          // insects：她手里的小盒子里一只蝴蝶
          { at: 26, run: () => { const J = SX.jenny, L2 = SX.watcher, K = SX.photog; poseSet(J, {}); SX.noteH.on = false; SX.binH.kTo = 0; L2.eye = 0; SX.jarH.on = false; poseSet(K, {}); for (const F of [J, L2, K]) { F.yaw = -2.6; setFace(F, 'smile'); } } },          // We also visit：大家转身望向远处
          { at: 29, run: () => { ccUp(SX.vistaIt); ccUp(SX.gateIt, 0.15); ccPulse([SX.gateM], 0.6, 1, 1.4); look('bal', () => ccV(0.2, 0.08, -0.3), { ang: 0.7, I: 0.7 }); } },          // nature parks：远处升起一片湖、连着的山和树林，路的尽头一座木头门
          { at: 31, run: () => { const L2 = SX.watcher; ccWalk(L2, [CCP.watcherNose], 0.6, 0, 0); SX.antsOn = 1; for (const F of [SX.jenny, SX.photog]) F.yaw = ccFace(F, ...CCP.watcherNose); look('chopin', () => ccV(CCNT.plant[0], 0.05, CCNT.plant[1]), { ang: 0.4, I: 1 }); } },          // Discover：他走到前面那片大叶子跟前
          { at: 32, run: () => { const L2 = SX.watcher; ccSeq([{ at: 0.2, fn: () => { poseSet(L2, { crouch: 1, bow: 0.25 }); L2.mag = 1; SX.magH.on = true; setFace(L2, 'surprise'); } }]); ccPulse([SX.bugM, SX.antM], 0.6, 1.2, 1.4); } },          // wildlife：蹲下来，放大镜底下，瓢虫和蚂蚁在叶子上走
          { at: 34, run: () => { const L2 = SX.watcher; setFace(L2, 'joy'); } },          // right under your nose：就在他鼻子底下
          { at: 37, run: () => { const J = SX.jenny; ccWalk(J, [[0.05, -0.035], [0.16, -0.01], CCP.jennyRock], 1.4, 0, ccFace(J, ...CCNT.rock)); look('folk', () => ccTop(SX.jenny, -0.04), { ang: 0.4, I: 0.9 }); ccSeq([{ at: 1.45, fn: () => { poseSet(J, { lean: 0.6, bow: 0.5, reach: 0 }); J.give = 0.4; } }, { at: 1.9, fn: () => { SX.spare.visible = false; SX.giveH.on = true; J.yaw = 0; J.give = 1; poseSet(J, {}); setFace(J, 'joy'); ccPulse([SX.give.userData.m, ...ccSkin(J)], 0.2, 0.9, 1.3); } }]); } },          // Email Jenny：Jenny 走到石头边，拿起那副多出来的望远镜，转过来递向我们（停在这里）
        ],
        tableau: Array(7).fill(() => {}),
      },
    };
    // ── 每帧：人的高度、坐、动作库之外的姿势（举到眼前、炒、切、放大镜、递）
    const ccArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1, pz = 0) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, pz), w);
    const ccDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const ccGround = (F, sc) => { const p = F.root.position, k = F.onP || SX.place; if (k === 'nt') return ccHt(p.x, p.z) * sc; if (k === 'home') return (CCY + 0.003) * sc; return CCY * sc; };
    const ccPose = (F, t, dt) => {
      const H = F.H; F.eyeK = damp(F.eyeK ?? 0, F.eye || 0, 6, dt); F.magK = damp(F.magK ?? 0, F.mag || 0, 6, dt); F.giveK = damp(F.giveK ?? 0, F.give || 0, 5, dt); F.chopW = damp(F.chopW ?? 0, F.chopK || 0, 6, dt); F.stirW = damp(F.stirW ?? 0, F.stirK || 0, 6, dt);
      if (F.eyeK > 0.01) for (const i of [0, 1]) ccArm(F, i, (i ? 1 : -1) * 0.035, 0.39, 0.12, F.eyeK);          // 两手举到眼前（相机、望远镜）
      if (F.chopW > 0.01) { const u = Math.abs(Math.sin(t * 9)); ccArm(F, 1, 0.06, 0.06 + 0.06 * u, 0.25, F.chopW); ccArm(F, 0, -0.05, 0.06, 0.22, F.chopW); F.spine.rotation.x += 0.2 * F.chopW; }          // 切菜：右手一下下往下落，左手按着
      if (F.stirW > 0.01) { const a = t * 5; ccArm(F, 0, -0.04 + 0.03 * Math.cos(a), 0.1, 0.22 + 0.03 * Math.sin(a), F.stirW); ccArm(F, 1, 0.14, 0.1, 0.18, F.stirW); F.spine.rotation.x += 0.15 * F.stirW; }          // 炒：左手拿铲转圈，右手扶锅柄
      if (F.magK > 0.01) ccArm(F, 1, 0.03, 0.27, 0.2, F.magK, 1, -1, 0);          // 蹲着，放大镜伸到叶子上
      if (F.giveK > 0.01) for (const i of [0, 1]) ccArm(F, i, (i ? 1 : -1) * 0.03, 0.34, 0.28, F.giveK);          // 双手把望远镜递出来
      F.seatK = damp(F.seatK ?? 0, F.seat || 0, 6, dt);
      const P = SX.pc[F.onP || SX.place], sc = P ? Math.max(0, P.g.scale.y) : 1, gy = ccGround(F, sc);
      if (F.seatK > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x = -1.45; F.shin[i].rotation.x = 1.4; } F.root.position.y = gy + F.seatK - 0.5 * H + 0.03 * H; return; }
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * 0.006 * (F.pk?.walk || 0) * H;
      F.gy = F.gy == null ? gy : damp(F.gy, gy, 16, dt); F.root.position.y = F.gy - ccDrop(F) + bob;
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt; ccAddrFix();
      for (const s of SX.seqs) { s.t += s.real ? dtR : dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      for (const it of SX.items) ccItemTick(it, dt);
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); F.seat = 0; F.seatK = 0; F.onP = null; } }
        else { if (p.t > 0) F.root.visible = true; F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = ccSS(0, 1, k0) * 0.6 + k0 * 0.4, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); F.walkOn = k0 < 1 ? 'walk' : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1, ...(F.pz.hold ? { hold: 1 } : {}) }); } } else if (F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt); ccPose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * 3) * 0.05;
      }
      ccHeldTick(dt);
      for (const [h, F, w] of [[SX.knifeH, SX.chop, SX.chop.chopW]]) {          // 刀：切菜时拿在手里，歇下来就放回案板
        if (!h.on) continue;
        const want = F.root.visible && w > 0.3;
        if (want && h.fixed) { h.from = h.o.position.clone(); h.ft = 0; h.fixed = null; } else if (!want && !h.fixed && w < 0.15) { h.from = h.o.position.clone(); h.ft = 0; h.fixed = h.rest[0].clone(); }
        if (h.fixed) h.o.rotation.set(...h.rest[1]);
      }
      // 教室：热气、钟、WED 圈、家里的灯
      SX.steamV = damp(SX.steamV ?? 0, SX.pc.ck.to > 0 ? SX.steamTo : 0, 1.5, dt); for (let i = 0; i < SX.steam.length; i++) { const s = SX.steam[i], ph = (SX.padT * 0.45 + i * 0.37) % 1; s.material.opacity = 0.42 * Math.min(1, SX.steamV) * Math.sin(ph * Math.PI); s.visible = s.material.opacity > 0.004; s.position.y = s.userData.y0 + ph * 0.025; }
      SX.clockMin = damp(SX.clockMin ?? 25, SX.clockTo, 3, dt); SX.handM.rotation.z = -SX.clockMin / 60 * Math.PI * 2; SX.handH.rotation.z = -(4 + SX.clockMin / 60) / 12 * Math.PI * 2;
      SX.wedK = damp(SX.wedK ?? 0, SX.wedTo, 4, dt); SX.wedM.opacity = SX.wedK; SX.wed.visible = SX.wedK > 0.01; SX.wedM.emissiveIntensity = 0.4 * SX.wedK;
      SX.lampK = damp(SX.lampK ?? 0, SX.pc.home.to > 0 ? SX.lampTo : 0, 2, dt); SX.lampM.emissiveIntensity = 0.9 * SX.lampK; SX.lampHalo.material.opacity = 0.6 * SX.lampK; SX.lampPool.material.opacity = 0.45 * SX.lampK; SX.lampHalo.visible = SX.lampPool.visible = SX.lampK > 0.01;
      if (SX.carryH.fixed && SX.pc.home.to === 0) SX.carryH.on = false;
      // 图书馆：书打开、窗光
      SX.lidK = damp(SX.lidK ?? 0, SX.lidTo, 3.2, dt); SX.bookLid.rotation.z = -Math.PI * ease(clamp01(SX.lidK)) * 0.98;
      SX.winK = damp(SX.winK ?? 0.35, SX.winTo, 1.5, dt); SX.winM.emissiveIntensity = SX.winK; SX.winPool.material.opacity = 0.1 + 0.16 * SX.winK;
      // 公园：闪光灯、照片、蚂蚁、蝴蝶、喜鹊
      if (SX.flashT >= 0) { SX.flashT += dt; const K = SX.photog; SX.flash.visible = SX.flashT < 0.35; SX.flash.position.copy(SX.cam.position).add(ccV(0, 0.004, 0)); SX.flash.material.opacity = Math.max(0, 1 - SX.flashT / 0.3) * 0.9; if (SX.flashT > 0.4) SX.flashT = -1; void K; }
      SX.photoK = damp(SX.photoK ?? 0, SX.photoTo, 3.5, dt); { const P2 = SX.photo; P2.visible = SX.photoK > 0.01 && SX.photog.root.visible; if (P2.visible) { const K = SX.photog, base = toTH(K.root, 0.05, K.H * 1.32, 0.02); P2.position.copy(SX.cam.position).lerp(base, ease(clamp01(SX.photoK))); P2.rotation.set(0, -0.15, 0.08 * Math.sin(SX.padT * 1.5)); P2.scale.setScalar(Math.max(0.001, SX.photoK)); } }
      { const on = SX.antsOn && SX.pc.nt.to > 0; SX.bugZ = damp(SX.bugZ ?? 1, on && SX.magH.on ? 1.8 : 1, 4, dt); SX.bugG.scale.setScalar(SX.bugZ); SX.bugG.visible = true;          /* 放大镜伸过去时，叶子连同上面的瓢虫、蚂蚁一起放大（就是放大镜里看到的样子），原尺寸下看得见 */ SX.bugs.visible = !!on; for (const a of SX.ants) { a.visible = !!on; if (!on) continue; const u = (SX.padT * 0.12 + a.userData.ph) % 1, x = -0.02 + u * 0.04; a.position.set(x, 0.0098 + 0.0012 * Math.sin(u * Math.PI), -0.004 + 0.006 * Math.sin(u * 6 + a.userData.ph * 9)); a.rotation.y = Math.PI / 2 + 0.3 * Math.cos(u * 6); } }
      if (SX.jar.visible) for (const w of SX.bfly.children) if (w.userData.s) w.rotation.y = w.userData.s * (0.5 + 0.6 * Math.sin(SX.padT * 14));
      for (const [i, b] of SX.birds.entries()) b.children[0].rotation.x = 0.1 * Math.sin(SX.padT * (2 + i) + i);
      // 亮：常亮 + 脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(CCWARM); m.emissiveIntensity = v; } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root), on = (o) => (o.visible ? [o] : []);
      const d = (k) => (SX.dishIt[k].k > 0.05 ? [SX.dish[k]] : []);
      return {
        maxh: [SX.maxh.root], club1: R([SX.maxh, SX.cook, SX.chop]), cooks: R([SX.cook, SX.chop]), food0: R([SX.cook]).length ? [SX.cook.root] : [],
        mapo: d('mapo').length ? d('mapo') : on(SX.carry), noodles: d('noodles'), jiaozi: d('jiaozi'), baozi: d('baozi'), more: [...d('fish'), ...d('rolls'), ...d('tangyuan')],
        dishes: [...['noodles', 'jiaozi', 'baozi'].flatMap(d), ...on(SX.carry)], cookKid: [SX.cook.root], carry: [SX.cook.root, ...on(SX.carry)], family: R(SX.fam), home: R(SX.fam),
        room: [SX.plate], clock: [SX.clockG], wed: [SX.week, SX.wed],
        bill: [SX.bill.root], club2: R([SX.bill, SX.reader, SX.queen, SX.knight]), reader: [SX.reader.root], actors: R([SX.queen, SX.knight]), talkers: R([SX.bill, SX.reader]), books: [...on(SX.rBook), ...on(SX.bBook)], newbie: R([SX.newbie]), shake: R([SX.bill, SX.newbie]),
        bigbook: [SX.bigBook], story: SX.popIt.k > 0.05 ? [SX.popG] : [], thinker: [SX.reader.root], library: [SX.lbMesh], tue: [SX.tue], bags: SX.bagIt.k > 0.05 ? [SX.bags] : [], queen: [SX.queen.root], hugbook: on(SX.hugBook),
        nature: [SX.ntMesh], jenny: [SX.jenny.root], club3: R([SX.jenny, SX.photog, SX.watcher]), photog: [SX.photog.root], photo: SX.photo.visible ? [SX.photo] : [], camera: on(SX.cam), hikers: R([SX.jenny, SX.photog, SX.watcher]), sun: [SX.sun],
        watcher: [SX.watcher.root], birds: SX.birds, plants: SX.noteH.on ? [SX.note] : [], insects: SX.jar.visible ? [SX.jar] : [], parks: SX.vistaIt.k > 0.05 ? [SX.vista, SX.gate] : [], wildlife: SX.antsOn ? [SX.bugs, ...SX.ants] : [], nose: [SX.watcher.root], spare: SX.spare.visible ? [SX.spare] : on(SX.give),
      };
    };
