    // ── Making New Friends（七上 Unit 1 Section B 1b）：Making new friends 下的两条帖子。段的顺序照课本版面：Pauline Lee（11:35）在上，Peter Brown（13:40）在下。
    //   台上跟着帖子换地方：新加坡 Pauline 家的院子（热带的午后，海湾对面是滨海湾金沙、鱼尾狮、摩天观景轮）→ 北京 Peter 家的四合院（晴天，红漆院门、正房、老槐树，正房后面北边山上的长城）。
    //   这一课的巧思（单元语法 be 说身份）：每说一句“我是 / 我的……是 / 我住在……”，那样东西就像课本那块照片板上的一张照片，从地上一下立起来，留在人身边；
    //   说完了，人就站在自己的这些信息中间。不加文字标签。
    //   from 和 live：说 I’m from London 时，伦敦（大本钟、议会大厦、红色双层巴士、英国国旗）淡淡地立在远处；说 Now, I live in Beijing 时，眼前的四合院亮起来、上了色（院门、灯笼、红柱、老槐树），他走到院子当中。
    //   两个问句（Do you want … / Would you like …）：人物转过来面向我们问。结尾 Pauline 的那一小块（棕榈、Coco、球拍）在左边立起来，两人并排朝我们挥手，停在最后一句。
    //   事实：新加坡在赤道附近，午后热；滨海湾金沙是三座塔楼顶上架着一条“船”；鱼尾狮是狮头鱼身、嘴里喷水；北京烤鸭枣红色、皮亮，片成片配薄饼、葱丝、甜面酱；北京北面山上的长城有垛口和敌楼。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd8442c;          // 强调色：Coco 的红
    const SX = { pops: new Set(), all: [], glowM: new Set(), pulses: [], padT: 0, seqs: [], items: [], tints: [] };
    const pfV = (x, y, z) => new V3(x, y, z);
    const pfL = (a, b, k) => a + (b - a) * k;
    const pfSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const pfRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const PFWARM = new THREE.Color(0xffc477), PFTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const pfMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(pfV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), pfV(sx, sy, sz));
    const pfMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); q.deleteAttribute('normal'); q.computeVertexNormals(); return [q, c == null ? null : new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } else col.set(q.attributes.color.array, o * 3); o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const pfGlowable = (m) => { m.emissive.copy(PFWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const pfMesh = (parts, mat, o = {}) => { const me = new THREE.Mesh(pfMerge(parts), mat); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = o.frame ? false : true; if (o.noOutline) me.userData.noOutline = true; else me.geometry.userData.inkCreases = true; return me; };          // 合成的一块也画折角线（屋顶、墙角看得出棱）
    const pfFgM = (rough = 0.8, extra = {}) => { const m = M(0xffffff, rough, { vertexColors: true, ...extra }); m.userData.inkFg = true; return pfGlowable(m); };          // 主角：雾灰里保住颜色、有描线
    const pfEnvM = (rough = 0.9, extra = {}) => pfGlowable(envM(0xffffff, rough, { vertexColors: true, ...extra }));
    const PFBOX = new THREE.BoxGeometry(1, 1, 1), PFSPH = new THREE.SphereGeometry(1, 14, 10), PFCYL = new THREE.CylinderGeometry(1, 1, 1, 14), PFCONE = new THREE.ConeGeometry(1, 1, 14);
    const pb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [PFBOX, pfMx(x, y, z, rx, ry, rz, w, h, d), c];
    const pcy = (x, y, z, r, h, c, rx = 0, rz = 0, ry = 0) => [PFCYL, pfMx(x, y, z, rx, ry, rz, r, h, r), c];
    const psp = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [PFSPH, pfMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const pco = (x, y, z, r, h, c, rx = 0, ry = 0, rz = 0) => [PFCONE, pfMx(x, y, z, rx, ry, rz, r, h, r), c];
    const ptube = (pts, r, c, seg = 8) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => pfV(...p))), seg, r, 6, false), null, c];
    // ── 灰 ↔ 本色（北京的院子：读到 Now 才上色）：预先算好一份灰的顶点色，变的时候才重算
    const pfTintPrep = (me) => { const c = me.geometry.attributes.color, a0 = Float32Array.from(c.array), g = new Float32Array(c.array.length); for (let i = 0; i < c.count; i++) { const l = 0.3 * a0[i * 3] + 0.59 * a0[i * 3 + 1] + 0.11 * a0[i * 3 + 2], v = l * 0.86 + 0.06; g[i * 3] = v; g[i * 3 + 1] = v * 1.01; g[i * 3 + 2] = v * 1.04; } me.userData.c0 = a0; me.userData.cg = g; me.userData.tk = -1; SX.tints.push(me); return me; };
    // ── 尺寸：x 右、z 朝镜头、y 上。人高 PFH；地面 PFY
    const PFY = 0.012, PFH = { kid: 0.118, adult: 0.132 };
    const PFX0 = -0.46, PFX1 = 0.46, PFZ0 = -0.28, PFZ1 = 0.22;
    // ── 照片立起来：一样东西从地上平躺着一下立起来（绕它脚下那条线转起来，略过头再落定）；收的时候躺回去
    const pfItem = (g, o = {}) => { const it = { g, k: 0, to: 0, d: 0, rate: o.rate ?? 1.5, lay: o.lay ?? -1, s0: o.s0 ?? 0.5, mode: o.mode || 'stand' }; g.visible = false; SX.items.push(it); return it; };
    const pfUp = (it, d = 0) => { it.to = 1; it.d = d; };
    const pfDown = (it, d = 0) => { if (it.to === 0) return; it.to = 0; it.d = d; };
    const pfItemTick = (it, dt) => {
      if (it.d > 0) { it.d -= dt; return; }
      it.k = it.to > it.k ? Math.min(1, it.k + dt * it.rate) : Math.max(0, it.k - dt * it.rate * 1.4);
      const e = it.to > 0.5 ? back(it.k) : ease(it.k);
      it.g.visible = it.k > 0.002;
      if (it.mode === 'spread') { const s = Math.max(0.001, clamp01(e)); it.g.scale.set(s, 1, s); }
      else { it.g.rotation.x = it.lay * (1 - e) * Math.PI / 2; it.g.scale.setScalar(Math.max(0.001, it.s0 + (1 - it.s0) * e)); }
    };
    // ── 地台：一块圆角的板，面上一张画好的地面（草地、铺地）
    const pfSlab = (topTex, side, o = {}) => {
      const g = new THREE.Group(), sh = new THREE.Shape(), x0 = o.x0 ?? PFX0, x1 = o.x1 ?? PFX1, z0 = o.z0 ?? PFZ0, z1 = o.z1 ?? PFZ1, rc = 0.07;
      sh.moveTo(x0 + rc, -z1); sh.lineTo(x1 - rc, -z1); sh.quadraticCurveTo(x1, -z1, x1, -z1 + rc); sh.lineTo(x1, -z0 - rc); sh.quadraticCurveTo(x1, -z0, x1 - rc, -z0); sh.lineTo(x0 + rc, -z0); sh.quadraticCurveTo(x0, -z0, x0, -z0 - rc); sh.lineTo(x0, -z1 + rc); sh.quadraticCurveTo(x0, -z1, x0 + rc, -z1);
      const body = new THREE.ExtrudeGeometry(sh, { depth: PFY, bevelEnabled: false }); body.rotateX(-Math.PI / 2);
      const bm = M(side, 0.9); bm.userData.inkFg = true; pfGlowable(bm); const b = new THREE.Mesh(body, bm); b.castShadow = true; b.receiveShadow = true; b.raycast = () => {}; b.userData.noFrame = true; g.add(b);
      topTex.repeat.set(1 / (x1 - x0), 1 / (z1 - z0)); topTex.offset.set(-x0 / (x1 - x0), z1 / (z1 - z0));
      const top = new THREE.ShapeGeometry(sh, 12); top.rotateX(-Math.PI / 2); const tm = M(0xffffff, 0.92, { map: topTex }); tm.userData.inkFg = true; tm.userData.inkKeepTextures = true; pfGlowable(tm);
      const t = new THREE.Mesh(top, tm); t.position.y = PFY + 0.0006; t.receiveShadow = true; t.raycast = () => {}; t.userData.noFrame = true; g.add(t);
      g.userData.top = t; g.userData.topM = tm; return g;
    };
    const pfU = (x, w) => (x - PFX0) / (PFX1 - PFX0) * w, pfVz = (z, h) => (z - PFZ0) / (PFZ1 - PFZ0) * h;          // 地面贴图上的点（画布上边 = 台子后面）
    // ── 棕榈：弯一点的树干，一圈垂下来的羽状叶
    const pfPalm = (q, x, z, h, lean = 0.3, seed = 1) => {
      const rr = pfRand(seed), tx = x + Math.cos(lean * 3) * h * 0.12 * lean, tz = z - h * 0.06 * lean, top = [tx, PFY + h, tz];
      q.push(ptube([[x, PFY - 0.002, z], [x + (tx - x) * 0.3, PFY + h * 0.45, z + (tz - z) * 0.3], top], 0.0048, 0x8b7660, 10));
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rr() * 0.3, L = h * (0.42 + rr() * 0.12), droop = 0.55 + rr() * 0.3;
        for (let k = 1; k <= 6; k++) { const s = k / 6, r = L * s, px = top[0] + Math.cos(a) * r, pz = top[2] + Math.sin(a) * r, py = top[1] + L * 0.25 * Math.sin(s * Math.PI * 0.7) - L * droop * s * s * 0.6;
          q.push(psp(px, py, pz, 0.016 * (1 - s * 0.55) * (h / 0.2), 0.0016, 0.006 * (1 - s * 0.4) * (h / 0.2), i % 2 ? 0x5f8b50 : 0x6b9858, 0, -a, -0.5 * s)); } }
      for (let i = 0; i < 3; i++) q.push(psp(top[0] + Math.cos(i * 2.1) * 0.006, top[1] - 0.006, top[2] + Math.sin(i * 2.1) * 0.006, 0.0045, 0.005, 0.0045, 0x7a5a32));          // 椰子
    };
    const pfHip = (w, d, h) => {          // 四坡屋顶：底是 w × d 的长方形，屋脊沿 x，长 w − d
      const a = w / 2, b = d / 2, r = Math.max(0.001, a - b), P = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-r, h, 0], [r, h, 0]], T = [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4]], pos = [];
      for (const t of T) for (const i of t) pos.push(...P[i]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    };
    // ── 新加坡：Pauline 家的院子（草地、门前的铺地、白墙红瓦的平房、棕榈），台子后面是海湾
    const PFHOUSE = { x: -0.32, z: -0.205, w: 0.2, d: 0.1, h: 0.068 };
    const PFCOURT = { x0: 0.08, x1: 0.44, z0: -0.12, z1: 0.08, net: 0.26 };
    const PFPERCH = { x: -0.02, z: 0.005, h: 0.1 };
    const pfSgSet = () => {
      const tex = canvasTex(1024, 540, (x, w, h) => {
        x.fillStyle = '#9fb889'; x.fillRect(0, 0, w, h); const rr = pfRand(3);
        for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${70 + rr() * 40},${110 + rr() * 40},${60 + rr() * 30},${0.08 + rr() * 0.1})`; x.fillRect(rr() * w, rr() * h, 2 + rr() * 5, 1 + rr() * 2); }
        const tx0 = pfU(-0.455, w), tx1 = pfU(-0.05, w), tz0 = pfVz(-0.16, h), tz1 = pfVz(0.205, h);          // 门前一片浅色铺地（方砖）
        x.fillStyle = '#d8d0bf'; x.fillRect(tx0, tz0, tx1 - tx0, tz1 - tz0); x.strokeStyle = 'rgba(120,110,96,0.35)'; x.lineWidth = 1.5;
        for (let u = tx0; u <= tx1; u += 26) { x.beginPath(); x.moveTo(u, tz0); x.lineTo(u, tz1); x.stroke(); } for (let v = tz0; v <= tz1; v += 26) { x.beginPath(); x.moveTo(tx0, v); x.lineTo(tx1, v); x.stroke(); }
      });
      const g = pfSlab(tex, 0xb7a990); SX.sgTopM = g.userData.topM;
      // 海湾：台子后面一条水，再后面是对岸
      { const wt = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#9cbccb'; x.fillRect(0, 0, w, h); const rr = pfRand(5); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,255,${0.08 + rr() * 0.14})`; x.fillRect(rr() * w, rr() * h, 6 + rr() * 22, 1); } });
        const wm = envM(0xffffff, 0.35, { map: wt }); wm.userData.inkKeepTextures = true; SX.waterM = wm; const wp = mesh(new THREE.PlaneGeometry(1.1, 0.16), wm, g, 0, 0.003, -0.355); wp.rotation.x = -Math.PI / 2; wp.castShadow = false; }
      { const sm = envM(0xc9cbc2, 0.9); const sp = mesh(new THREE.PlaneGeometry(1.1, 0.07), sm, g, 0, 0.0045, -0.465); sp.rotation.x = -Math.PI / 2; sp.castShadow = false; }
      // 房子：白墙、深色百叶窗、木门，红瓦的四坡屋顶，宽宽的屋檐（热带的房子遮阳挡雨）
      const q = [], { x: hx, z: hz, w: hw, d: hd, h: hh } = PFHOUSE;
      q.push(pb(hx, PFY + hh / 2, hz, hw, hh, hd, 0xefeadf));
      for (const wx of [-0.065, 0.065]) q.push(pb(hx + wx, PFY + 0.05, hz + hd / 2 + 0.001, 0.05, 0.036, 0.003, 0x56483c), pb(hx + wx, PFY + 0.05, hz + hd / 2 + 0.0026, 0.056, 0.004, 0.003, 0xefeadf));
      q.push(pb(hx, PFY + 0.034, hz + hd / 2 + 0.001, 0.034, 0.066, 0.003, 0x7a5236), pb(hx + 0.01, PFY + 0.036, hz + hd / 2 + 0.003, 0.003, 0.003, 0.002, 0xd9b45a));
      q.push(pb(hx, PFY + 0.003, hz + hd / 2 + 0.018, 0.07, 0.006, 0.036, 0xcfc6b5));          // 门口的台阶
                // 门廊的柱子
      q.push([pfHip(hw + 0.04, hd + 0.06, 0.065), pfMx(hx, PFY + hh, hz + 0.01), 0xb5684e]);          // 四坡屋顶，屋檐伸出来
      SX.houseM = pfFgM(0.85); SX.house = pfMesh(q, SX.houseM); g.add(SX.house);
      // 棕榈、几丛灌木（环境）
      const pq = []; pfPalm(pq, -0.06, -0.245, 0.2, 0.5, 2); pfPalm(pq, 0.43, -0.22, 0.18, -0.4, 3); pfPalm(pq, 0.44, 0.17, 0.14, 0.6, 4);
      for (const [x, z, r] of [[-0.18, -0.25, 0.02], [-0.44, -0.24, 0.018], [0.04, -0.25, 0.016]]) pq.push(psp(x, PFY + r * 0.6, z, r * 1.3, r * 0.9, r, 0x6f9658));
      SX.palmM = pfFgM(0.85); SX.palms = pfMesh(pq, SX.palmM); g.add(SX.palms);
      // 网球场（读到 tennis 才铺开）：绿色的硬地，白线，中间的网
      { const C = PFCOURT, cw = C.x1 - C.x0, cd = C.z1 - C.z0, cg = new THREE.Group(); cg.position.set((C.x0 + C.x1) / 2, PFY + 0.0012, (C.z0 + C.z1) / 2); g.add(cg);
        const ct = canvasTex(840, 440, (x, w, h) => { x.fillStyle = '#4f7f62'; x.fillRect(0, 0, w, h); const m = 40; x.fillStyle = '#5c9a6c'; x.fillRect(m, m, w - 2 * m, h - 2 * m); x.strokeStyle = '#f4f2ea'; x.lineWidth = 5; x.strokeRect(m, m, w - 2 * m, h - 2 * m);
          const sy = h * 0.13; x.beginPath(); x.moveTo(m, m + sy); x.lineTo(w - m, m + sy); x.moveTo(m, h - m - sy); x.lineTo(w - m, h - m - sy); x.moveTo(w * 0.27, m + sy); x.lineTo(w * 0.27, h - m - sy); x.moveTo(w * 0.73, m + sy); x.lineTo(w * 0.73, h - m - sy); x.moveTo(w * 0.27, h / 2); x.lineTo(w * 0.73, h / 2); x.stroke(); });
        const cm = M(0xffffff, 0.8, { map: ct }); cm.userData.inkFg = true; cm.userData.inkKeepTextures = true; pfGlowable(cm); SX.courtM = cm;
        SX.court = mesh(new THREE.PlaneGeometry(cw, cd), cm, cg, 0, 0, 0); SX.court.rotation.x = -Math.PI / 2; SX.court.castShadow = false; SX.court.raycast = THREE.Mesh.prototype.raycast; SX.court.userData.noFrame = false;
        SX.courtIt = pfItem(cg, { mode: 'spread', rate: 1.6 });
        const ng = new THREE.Group(); ng.position.set(C.net, PFY, (C.z0 + C.z1) / 2); g.add(ng); const nq = [];
        for (const s of [-1, 1]) nq.push(pcy(0, 0.024, s * (cd / 2 + 0.008), 0.0025, 0.048, 0x3d4a40));
        nq.push(pb(0, 0.0455, 0, 0.002, 0.004, cd + 0.016, 0xf6f4ee));
        SX.netPostM = pfFgM(0.6); ng.add(pfMesh(nq, SX.netPostM));
        const nt = canvasTex(256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(40,46,44,0.9)'; x.lineWidth = 1.4; for (let u = 0; u <= w; u += 6) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v <= h; v += 6) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); } });
        const nm = new THREE.MeshStandardMaterial({ map: nt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }); nm.userData.inkKeepTextures = true; nm.userData.base = nm.color.clone();
        SX.net = mesh(new THREE.PlaneGeometry(cd + 0.016, 0.04), nm, ng, 0, 0.0235, 0); SX.net.rotation.y = Math.PI / 2; SX.net.castShadow = false; SX.net.userData.noOutline = true;
        SX.netIt = pfItem(ng, { rate: 1.7 }); }
      // 书包（放学后）：两只书包放在球场边上
      { const bg = new THREE.Group(); bg.position.set(0.25, PFY, 0.135); g.add(bg); const bq = [];
        for (const [x, z, c, r] of [[-0.02, 0, 0x34405a, 0.2], [0.02, 0.006, 0x6b4a5c, -0.3]]) { const ca = Math.cos(r), sa = Math.sin(r); bq.push(psp(x, 0.015, z, 0.012, 0.016, 0.0075, c, 0, r), psp(x + sa * 0.006, 0.009, z + ca * 0.006, 0.009, 0.0075, 0.004, c, 0, r), [new THREE.TorusGeometry(0.004, 0.0012, 6, 12, Math.PI), pfMx(x, 0.03, z, 0, r, 0), 0x2a2a30]); for (const s2 of [-1, 1]) bq.push(pb(x + ca * s2 * 0.006 - sa * 0.008, 0.016, z - sa * s2 * 0.006 - ca * 0.008, 0.0025, 0.024, 0.0015, 0x2a2a30, r)); }          // 书包：鼓鼓的包身、前面的小口袋、提手和背带
        SX.bagM = pfFgM(0.8); SX.bags = pfMesh(bq, SX.bagM); bg.add(SX.bags); SX.bagIt = pfItem(bg, { rate: 1.8 }); }
      // Coco 的架子：一根立杆、一根横杆、一只食杯
      { const pg = new THREE.Group(); pg.position.set(PFPERCH.x, PFY, PFPERCH.z); g.add(pg); SX.perchG = pg; SX.perchIt = pfItem(pg, { rate: 1.8 }); pg.add(pfPerchMesh()); }
      return g;
    };
    const pfPerchMesh = () => { const q = [], h = PFPERCH.h; q.push(pcy(0, 0.002, 0, 0.016, 0.004, 0x6e5a44), pcy(0, h / 2, 0, 0.0028, h, 0x9a7a55), pcy(0, h, 0, 0.0024, 0.05, 0x9a7a55, 0, Math.PI / 2), pcy(0.019, h + 0.004, 0, 0.005, 0.006, 0xd8d2c4)); SX.perchM = SX.perchM || pfFgM(0.8); return pfMesh(q, SX.perchM); };
    // ── 新加坡的天际线（读到 Singapore 才从对岸立起来）：滨海湾金沙（三座塔楼顶上架着一条船）、鱼尾狮（狮头鱼身，嘴里喷水）、摩天观景轮；后面一排淡淡的高楼
    const PFSKY = { z: -0.47 };
    const pfSkyline = () => {
      const g = new THREE.Group(); g.position.set(0, 0.005, PFSKY.z); const q = [], fq = [];
      // 滨海湾金沙：每座塔楼是两片，靠外的一片底下张开；顶上一条长长的“船”，一头伸出去
      const MX = 0.07; for (const tx of [MX - 0.055, MX, MX + 0.055]) { q.push(pb(tx - 0.008, 0.1, 0, 0.016, 0.2, 0.014, 0xc9d3d9)); const leg = pb(tx + 0.009, 0.098, 0.002, 0.016, 0.198, 0.012, 0xbcc7ce, 0, 0, 0.07); q.push(leg); }
      q.push(pb(MX - 0.012, 0.206, 0, 0.2, 0.008, 0.018, 0xeeeeea), pco(MX - 0.116, 0.206, 0, 0.009, 0.012, 0xeeeeea, 0, 0, Math.PI / 2), pb(MX - 0.012, 0.212, 0, 0.17, 0.004, 0.012, 0xa9b9a0));
      // 鱼尾狮：立在对岸水边，面朝海湾，嘴里一道水
      { const mx = -0.14, mz = 0.07, s = 1, m0 = q.length; q.push(pcy(mx, 0.006, mz, 0.014, 0.012, 0xd6d1c6));
        q.push(ptube([[mx + 0.004, 0.012, mz - 0.01], [mx - 0.008, 0.02, mz - 0.004], [mx - 0.004, 0.035, mz + 0.002], [mx, 0.05, mz + 0.004]], 0.0085 * s, 0xf1efe9, 10));          // 鱼身（往上卷）
        q.push(ptube([[mx + 0.004, 0.012, mz - 0.01], [mx + 0.014, 0.012, mz - 0.016], [mx + 0.02, 0.02, mz - 0.02]], 0.004, 0xf1efe9, 6), pco(mx + 0.022, 0.026, mz - 0.021, 0.006, 0.012, 0xf1efe9, 0, 0, -0.4));          // 尾巴
        q.push(psp(mx, 0.062, mz + 0.006, 0.0115, 0.0115, 0.0115, 0xf3f1eb), psp(mx, 0.059, mz + 0.016, 0.006, 0.005, 0.0065, 0xf3f1eb));          // 狮头、嘴
        for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; q.push(psp(mx + Math.cos(a) * 0.012, 0.062 + Math.sin(a) * 0.012, mz + 0.001, 0.0055, 0.0055, 0.004, 0xe3dfd6)); }          // 鬃毛
        SX.jet = ptube([[mx, 0.058, mz + 0.02], [mx + 0.004, 0.066, mz + 0.05], [mx + 0.008, 0.04, mz + 0.08], [mx + 0.01, 0.006, mz + 0.095]], 0.0022, 0xdff0f6, 16);
        const S2 = pfMx(mx, 0, mz).multiply(pfMx(0, 0, 0, 0, 0, 0, 1.7, 1.7, 1.7)).multiply(pfMx(-mx, 0, -mz)); for (let i = m0; i < q.length; i++) q[i][1] = q[i][1] ? q[i][1].clone().premultiply(S2) : S2; SX.jet[1] = S2; }          // 鱼尾狮放大一些，远处也认得出
      // 摩天观景轮
      { const fx = 0.27, fy = 0.09, R = 0.065, ring = new THREE.TorusGeometry(R, 0.0022, 6, 48); q.push([ring, pfMx(fx, fy, -0.01), 0xe6e8e8]);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; q.push(pb(fx + Math.cos(a) * R / 2, fy + Math.sin(a) * R / 2, -0.01, R, 0.0012, 0.0012, 0xd9dcdc, 0, 0, a)); q.push(psp(fx + Math.cos(a) * R, fy + Math.sin(a) * R, -0.006, 0.0045, 0.0035, 0.0045, 0xf2f2ee)); }
        for (const s of [-1, 1]) q.push(pb(fx + s * 0.018, fy / 2, -0.01, 0.004, fy * 1.08, 0.004, 0xcfd2d2, 0, 0, s * 0.2)); }
      SX.skyM = pfFgM(0.55); SX.skyMain = pfMesh(q, SX.skyM); g.add(SX.skyMain);
      { const jm = new THREE.MeshStandardMaterial({ color: 0xe6f3f7, roughness: 0.2, transparent: true, opacity: 0.8 }); jm.userData.base = jm.color.clone(); SX.jetMesh = new THREE.Mesh(pfMerge([SX.jet]), jm); SX.jetMesh.raycast = () => {}; SX.jetMesh.userData.noFrame = true; SX.jetMesh.userData.noOutline = true; g.add(SX.jetMesh); }
      // 后面一排高楼（环境，远处更淡）
      const rr = pfRand(8); for (let i = 0; i < 12; i++) { const x = -0.44 + i * 0.08 + rr() * 0.02; if (x > -0.2 && x < 0.36) continue; const hh = 0.035 + rr() * 0.05, w = 0.03 + rr() * 0.025; fq.push(pb(x, hh / 2, -0.06 - rr() * 0.03, w, hh, 0.02, [0xd4d8db, 0xc9ced2, 0xdadcd8][i % 3])); }
      for (let i = 0; i < 4; i++) pfPalm(fq, -0.3 + i * 0.12 - 0.01, 0.02 + (i % 2) * 0.012, 0.045, 0.2, 20 + i);
      const fm = pfEnvM(0.9); fm.userData.far = true; g.add(pfMesh(fq, fm, { shadow: false }));
      return g;
    };
    // ── 鹦鹉 Coco（金刚鹦鹉：红身子，翅膀上一道黄、翅尖和尾尖蓝，脸上一块白，上喙浅、下喙黑）
    const pfParrot = () => {
      const g = new THREE.Group(), mats = [], mk = (c, r = 0.6) => { const m = M(c, r); m.userData.inkFg = true; pfGlowable(m); mats.push(m); return m; };
      const red = mk(0xd23a2a), yel = mk(0xefc13a), blue = mk(0x2f69c2), white = mk(0xf4efe6, 0.7), beakU = mk(0xeae2d0, 0.5), dark = mk(0x252324, 0.5);
      const B = (g.userData.body = joint(g, 0, 0, 0)); B.scale.setScalar(1.55);
      const bd = mesh(new THREE.SphereGeometry(0.0115, 16, 12), red, B, 0, 0.019, 0); bd.scale.set(1, 1.6, 1.05); bd.rotation.x = -0.25;
      const hd = (g.userData.head = joint(B, 0, 0.037, 0.004)); mesh(new THREE.SphereGeometry(0.0095, 16, 12), red, hd);
      for (const s of [-1, 1]) { const f = mesh(new THREE.SphereGeometry(0.006, 10, 8), white, hd, s * 0.0055, -0.001, 0.0045); f.scale.set(0.7, 1, 0.8); mesh(new THREE.SphereGeometry(0.0016, 8, 6), dark, hd, s * 0.0068, 0.001, 0.0062); }
      const bu = mesh(new THREE.ConeGeometry(0.0045, 0.011, 10), beakU, hd, 0, -0.002, 0.009); bu.rotation.x = 2.0;
      const jl = (g.userData.jaw = joint(hd, 0, -0.004, 0.006)); const bl = mesh(new THREE.ConeGeometry(0.0032, 0.007, 8), dark, jl, 0, -0.001, 0.002); bl.rotation.x = 2.3;
      g.userData.wings = [-1, 1].map((s) => { const w = joint(B, s * 0.0095, 0.027, -0.002); const a = mesh(new THREE.SphereGeometry(1, 12, 8), red, w, 0, -0.004, 0); a.scale.set(0.0035, 0.009, 0.009); const b = mesh(new THREE.SphereGeometry(1, 12, 8), yel, w, 0, -0.011, -0.002); b.scale.set(0.0032, 0.007, 0.008); const c = mesh(new THREE.SphereGeometry(1, 12, 8), blue, w, 0, -0.02, -0.004); c.scale.set(0.003, 0.011, 0.0065); w.userData.s = s; return w; });
      const tl = joint(B, 0, 0.006, -0.008); tl.rotation.x = 0.35; const t1 = mesh(new THREE.SphereGeometry(1, 10, 8), red, tl, 0, -0.016, 0); t1.scale.set(0.0035, 0.018, 0.002); const t2 = mesh(new THREE.SphereGeometry(1, 10, 8), blue, tl, 0, -0.034, -0.001); t2.scale.set(0.0028, 0.012, 0.0018);
      for (const s of [-1, 1]) { const ft = mesh(new THREE.SphereGeometry(0.0025, 8, 6), dark, B, s * 0.004, 0.0015, 0.003); ft.scale.set(1, 0.6, 1.6); }
      g.userData.mats = mats; g.visible = false; TH.add(g);
      g.traverse((m) => { if (m.isMesh) m.castShadow = false; });          // 不挡点画面的“第一层”：Coco 身上的小零件很多，点它按包围盒算
      return g;
    };
    // ── 北京：Peter 家的四合院。左后是院墙和红漆院门（墙外胡同里一排灰瓦房），右后是正房，右边一棵老槐树，院里一口鱼缸、一盆石榴；正房后面北边的山上是长城
    const PFGATE = { x: -0.26, z: -0.19 };
    const PFTABLE = { x: 0.25, z: 0.02 };
    const pfRoof = (q, x0, x1, zf, zb, y0, rise, c, ridge = 0x6f7173) => {          // 一面灰瓦屋顶（前后两坡，坡面略凹），沿 x 拉长
      const sh = new THREE.Shape(), zm = (zf + zb) / 2, d = (zf - zb) / 2; sh.moveTo(-d - 0.008, 0); sh.quadraticCurveTo(-d * 0.45, rise * 0.4, 0, rise); sh.quadraticCurveTo(d * 0.45, rise * 0.4, d + 0.008, 0); sh.lineTo(d * 0.8, -0.006); sh.lineTo(-d * 0.8, -0.006); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false, curveSegments: 6 }); geo.rotateY(Math.PI / 2); q.push([geo, pfMx(x0, y0, zm), c]);
      q.push(pb((x0 + x1) / 2, y0 + rise + 0.003, zm, x1 - x0 + 0.01, 0.007, 0.008, ridge));
      for (const ex of [x0 - 0.004, x1 + 0.004]) q.push(pb(ex, y0 + rise + 0.008, zm, 0.006, 0.01, 0.01, ridge));          // 屋脊两头翘起来
    };
    const pfBjSet = () => {
      const tex = canvasTex(1024, 540, (x, w, h) => {
        x.fillStyle = '#a9a7a1'; x.fillRect(0, 0, w, h); const rr = pfRand(7), T = 34;
        for (let r = 0; r * T < h; r++) for (let c0 = 0; c0 < w; c0 += T) { const v = rr() * 18 - 9; x.fillStyle = `rgb(${178 + v},${175 + v},${168 + v})`; x.fillRect(c0 + 1.5, r * T + 1.5, T - 3, T - 3); }          // 院子里铺的方砖
      });
      const g = pfSlab(tex, 0x8f8b84); SX.bjTopM = g.userData.topM;
      const q = [];
      // 左后一道院墙（灰砖、瓦檐），墙上开着院门（门楼、两根柱、灰瓦顶），门朝着我们
      const WH = 0.068, GX = PFGATE.x, GZ = PFGATE.z, gw = 0.05;
      for (const [xa, xb] of [[-0.455, GX - gw], [GX + gw, -0.05]]) { q.push(pb((xa + xb) / 2, PFY + WH / 2, GZ, xb - xa, WH, 0.016, 0x9c9a95)); q.push(pb((xa + xb) / 2, PFY + WH + 0.004, GZ, xb - xa + 0.004, 0.008, 0.028, 0x6f7173)); }
      for (const xx of [GX - gw + 0.004, GX + gw - 0.004]) q.push(pb(xx, PFY + 0.054, GZ, 0.012, 0.108, 0.02, 0x8e3a2e));
      pfRoof(q, GX - 0.064, GX + 0.064, GZ + 0.034, GZ - 0.034, PFY + 0.108, 0.026, 0x7b7d80);
      q.push(pb(GX, PFY + 0.101, GZ + 0.008, 2 * gw, 0.012, 0.006, 0x7a3329));          // 门楣
      for (const xx of [GX - 0.03, GX + 0.03]) q.push(pcy(xx, PFY + 0.008, GZ + 0.02, 0.007, 0.016, 0x8a8884, Math.PI / 2));          // 门墩
      q.push(pb(GX, PFY + 0.003, GZ + 0.02, 2 * gw + 0.01, 0.006, 0.03, 0x9a9790));          // 门前的台阶
      // 正房：台基、红柱、格子门窗、灰瓦顶
      const HZ = -0.215, HX0 = -0.02, HX1 = 0.44;
      q.push(pb((HX0 + HX1) / 2, PFY + 0.008, HZ, HX1 - HX0, 0.016, 0.1, 0x9e9b94));
      q.push(pb((HX0 + HX1) / 2, PFY + 0.016 + 0.045, HZ - 0.012, HX1 - HX0 - 0.02, 0.09, 0.07, 0x8f8c86));
      for (let i = 0; i <= 5; i++) q.push(pcy(HX0 + 0.02 + i * (HX1 - HX0 - 0.04) / 5, PFY + 0.016 + 0.045, HZ + 0.03, 0.0045, 0.09, 0x9a3b2c));
      SX.houseDoor = pfV(0.22, PFY, HZ + 0.04);
      pfRoof(q, HX0 - 0.01, HX1 + 0.01, HZ + 0.06, HZ - 0.07, PFY + 0.106, 0.05, 0x7b7d80);
      // 胡同对面一排灰瓦房（左后）
      q.push(pb(-0.255, PFY + 0.04, -0.255, 0.39, 0.08, 0.045, 0x9c9a95)); pfRoof(q, -0.45, -0.06, -0.227, -0.283, PFY + 0.08, 0.03, 0x7b7d80);          // 墙外胡同里的一排灰瓦房
      // 院子里：一口鱼缸、一盆石榴树（北京四合院里常见）
      q.push([lathe([[0.001, 0], [0.02, 0.002], [0.027, 0.014], [0.029, 0.026], [0.026, 0.03], [0.001, 0.03]], 20), pfMx(0.02, PFY, -0.1), 0x5e7c9a], pcy(0.02, PFY + 0.0285, -0.1, 0.0245, 0.002, 0x6f8f86));
      q.push([lathe([[0.001, 0], [0.012, 0.0], [0.016, 0.018], [0.001, 0.018]], 14), pfMx(-0.11, PFY, -0.13), 0x8a5a3c], ptube([[-0.11, PFY + 0.016, -0.13], [-0.108, PFY + 0.05, -0.128]], 0.002, 0x5b4a3c, 4));
      { const rr = pfRand(31); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; q.push(psp(-0.11 + Math.cos(a) * 0.012, PFY + 0.058 + rr() * 0.012, -0.13 + Math.sin(a) * 0.01, 0.012, 0.009, 0.011, 0x5f8a4e)); } for (let i = 0; i < 4; i++) { const a = i * 1.7; q.push(psp(-0.11 + Math.cos(a) * 0.014, PFY + 0.054 + (i % 2) * 0.01, -0.124 + Math.sin(a) * 0.01, 0.003, 0.003, 0.003, 0xc8473a)); } }          // 石榴
      for (let x = HX0 - 0.004; x <= HX1 + 0.004; x += 0.011) for (const sd of [1, -1]) { const zf = HZ + sd * 0.068, zr = HZ, y0 = PFY + 0.106, ym = y0 + 0.05 * 0.4 + 0.006, yr = y0 + 0.05; q.push(ptube([[x, y0 + 0.001, zf], [x, ym, HZ + sd * 0.03], [x, yr - 0.001, zr + sd * 0.004]], 0.0016, 0x6c6e71, 4)); }          // 一垄垄的瓦
      for (let x = HX0; x <= HX1; x += 0.011) q.push(pcy(x, PFY + 0.104, HZ + 0.07, 0.0028, 0.003, 0x5f6164, Math.PI / 2));          // 檐口的瓦当
      SX.bjM = pfFgM(0.88); SX.bjHouse = pfMesh(q, SX.bjM); g.add(SX.bjHouse); pfTintPrep(SX.bjHouse);
      // 门窗格子（贴图）
      { const lt = canvasTex(512, 96, (x, w, h) => { x.fillStyle = '#6d2a22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3d6a5c'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { const x0 = 8 + i * (w - 16) / 5; x.fillStyle = '#e8dcc0'; x.fillRect(x0 + 6, 10, (w - 16) / 5 - 12, h - 20); x.strokeStyle = '#7a2f26'; x.lineWidth = 2.5; for (let u = x0 + 12; u < x0 + (w - 16) / 5 - 8; u += 9) { x.beginPath(); x.moveTo(u, 10); x.lineTo(u, h - 10); x.stroke(); } for (let v = 18; v < h - 12; v += 9) { x.beginPath(); x.moveTo(x0 + 6, v); x.lineTo(x0 + (w - 16) / 5 - 6, v); x.stroke(); } } });
        const lm = M(0xffffff, 0.8, { map: lt }); lm.userData.inkFg = true; lm.userData.inkKeepTextures = true; pfGlowable(lm); SX.latticeM = lm; SX.latticeC = lm.color.clone();
        const lp = mesh(new THREE.PlaneGeometry(HX1 - HX0 - 0.04, 0.075), lm, g, (HX0 + HX1) / 2, PFY + 0.06, HZ + 0.024); lp.castShadow = false; SX.lattice = lp; }
      // 两扇红漆院门（关着）、门上的铜门环；门楼下一对红灯笼（读到 Now 才亮）
      SX.doors = [-1, 1].map((s2) => { const dm = M(0xa8342a, 0.6); dm.userData.inkFg = true; pfGlowable(dm); const d = mesh(new THREE.BoxGeometry(0.046, 0.088, 0.005), dm, g, PFGATE.x + s2 * 0.0235, PFY + 0.05, PFGATE.z + 0.004); const km = M(0xc9a24a, 0.4); km.userData.inkFg = true; mesh(new THREE.TorusGeometry(0.0032, 0.0008, 6, 12), km, g, PFGATE.x + s2 * 0.008, PFY + 0.052, PFGATE.z + 0.0075); return { m: dm, d }; });
      SX.lanterns = [-1, 1].map((s2) => { const lm = new THREE.MeshStandardMaterial({ color: 0xc23b2c, roughness: 0.5, emissive: new THREE.Color(0xff6a3a), emissiveIntensity: 0 }); lm.userData.inkFg = true; lm.userData.base = lm.color.clone(); const l = mesh(new THREE.SphereGeometry(0.0095, 14, 10), lm, g, PFGATE.x + s2 * 0.034, PFY + 0.088, PFGATE.z + 0.03); l.scale.set(1, 1.15, 1); const cap = M(0x2f2a26, 0.6); cap.userData.inkFg = true; mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.003, 10), cap, l, 0, 0.011, 0); mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.003, 10), cap, l, 0, -0.011, 0); mesh(new THREE.CylinderGeometry(0.0004, 0.0004, 0.01, 4), cap, l, 0, 0.017, 0); return lm; });
      SX.sunPool = glowPool(0.22, 0xffd9a0, 0); SX.sunPool.material.blending = THREE.NormalBlending; SX.sunPool.position.set(0.1, PFY + 0.002, 0.0); SX.sunPool.scale.set(1.6, 1, 1); g.add(SX.sunPool);          // 院子里一片暖暖的阳光（读到 Now 才有）
      // 老槐树（院子右后）
      { const tq = [], tx = 0.4, tz = -0.115; tq.push(ptube([[tx, PFY - 0.002, tz], [tx - 0.006, PFY + 0.06, tz + 0.004], [tx + 0.004, PFY + 0.12, tz]], 0.0085, 0x5b4a3c, 10), ptube([[tx - 0.004, PFY + 0.09, tz], [tx - 0.04, PFY + 0.15, tz + 0.01]], 0.004, 0x5b4a3c, 6), ptube([[tx + 0.002, PFY + 0.1, tz], [tx + 0.04, PFY + 0.16, tz - 0.01]], 0.004, 0x5b4a3c, 6));
        const rr = pfRand(17); for (let i = 0; i < 16; i++) { const a = rr() * 6.28, d = 0.03 + rr() * 0.045, r = 0.026 + rr() * 0.016; tq.push(psp(tx + Math.cos(a) * d, PFY + 0.16 + rr() * 0.06 - d * 0.3, tz + Math.sin(a) * d * 0.7, r * 1.15, r * 0.85, r, i % 3 ? 0x6d8f58 : 0x7d9c62)); }
        SX.treeM = pfFgM(0.9); SX.tree = pfMesh(tq, SX.treeM); g.add(SX.tree); pfTintPrep(SX.tree); }
      // 北边的山（右后，环境）和山上的长城（读到 the Great Wall 一段段砌出来）
      { const N = 48, M2 = 14, pos = [], col = [], idx = [], C = new THREE.Color(), CA = new THREE.Color(0xb3c0a0), CB = new THREE.Color(0x8ea57c); const ridge = (x) => 0.12 + 0.04 * Math.sin(x * 11 + 0.6) + 0.025 * Math.sin(x * 23 + 2.1);
        const prof = (t) => (t < 0.68 ? Math.sin(t / 0.68 * Math.PI / 2) : Math.cos((t - 0.68) / 0.32 * Math.PI / 2));          // 从后往前：慢慢升到山脊，再往前落下来
        for (let j = 0; j <= M2; j++) for (let i = 0; i <= N; i++) { const x = -0.04 + 0.56 * i / N, t = j / M2; pos.push(x, Math.max(0, ridge(x) * prof(t)), -0.53 + 0.23 * t); C.copy(CA).lerp(CB, t > 0.68 ? 1 : t / 0.68); col.push(C.r, C.g, C.b); }
        for (let j = 0; j < M2; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const hm = pfEnvM(0.95); SX.hillM = hm; const h1 = new THREE.Mesh(geo, hm); h1.raycast = () => {}; h1.userData.noFrame = true; h1.receiveShadow = true; g.add(h1);
        // 长城：沿着山脊前坡走，城墙顶上一排垛口，三座敌楼
        const path = []; for (let i = 0; i <= 26; i++) { const x = -0.01 + 0.49 * i / 26, t = 0.71 + 0.02 * Math.sin(x * 9); path.push([x, ridge(x) * prof(t), -0.53 + 0.23 * t]); }
        SX.wallSegs = []; SX.wallM = pfFgM(0.85); const towers = [3, 12, 21];
        for (let i = 0; i < path.length - 1; i++) { const [ax, ay, az] = path[i], [bx, by, bz] = path[i + 1], L = Math.hypot(bx - ax, by - ay, bz - az), mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2, ang = Math.atan2(by - ay, bx - ax), yaw = -Math.atan2(bz - az, bx - ax);
          const wq = [pb(0, 0.006, 0, L + 0.002, 0.012, 0.009, 0xbcb19a), pb(0, 0.013, 0.004, L + 0.002, 0.003, 0.002, 0xb0a48c)]; for (let k = 0; k < 3; k++) wq.push(pb(-L / 2 + (k + 0.5) * L / 3, 0.0145, 0.0042, L / 6, 0.004, 0.002, 0xb0a48c));
          if (towers.includes(i)) wq.push(pb(0, 0.012, 0, 0.022, 0.026, 0.02, 0xc2b8a2), pb(0, 0.027, 0, 0.025, 0.004, 0.023, 0xa99d86), pb(0, 0.016, 0.0102, 0.004, 0.006, 0.001, 0x4b4540));
          const sg = new THREE.Group(); sg.position.set(mx, my - 0.004, mz); sg.rotation.set(0, yaw, 0); const inner = new THREE.Group(); inner.rotation.z = ang * (towers.includes(i) ? 0 : 1); sg.add(inner); const me = pfMesh(wq, SX.wallM); inner.add(me); sg.scale.y = 0.001; sg.visible = false; g.add(sg); SX.wallSegs.push(sg); } }
      // 院子里的桌子和北京烤鸭（读到 favourite food 才立起来）：一只整鸭（枣红、皮亮），一盘片好的鸭肉，一笼薄饼，葱丝和甜面酱
      { const tg = new THREE.Group(); tg.position.set(PFTABLE.x, PFY, PFTABLE.z); g.add(tg); const q2 = [], T = 0.046;
        q2.push(pb(0, T, 0, 0.078, 0.005, 0.066, 0x7a5232)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q2.push(pb(sx * 0.034, T / 2, sz * 0.028, 0.005, T, 0.005, 0x6a4529));
        for (const [sx, sz] of [[-0.06, 0.0], [0.0, 0.055]]) q2.push(pcy(sx, 0.016, sz, 0.012, 0.004, 0x7a5232), pcy(sx, 0.008, sz, 0.004, 0.016, 0x6a4529));          // 两只圆凳
        q2.push(pcy(-0.012, T + 0.004, 0.004, 0.019, 0.002, 0xf4f1ea), pcy(0.022, T + 0.004, -0.014, 0.012, 0.002, 0xf4f1ea), pcy(0.024, T + 0.007, 0.018, 0.01, 0.006, 0xc8a46a), pcy(0.024, T + 0.0105, 0.018, 0.0085, 0.0012, 0xf1e6cc));          // 盘子、小碟、蒸笼和薄饼
        q2.push(pcy(-0.03, T + 0.004, -0.02, 0.006, 0.003, 0x3a2a22), pcy(-0.03, T + 0.0058, -0.02, 0.0048, 0.0008, 0x5a2f1c));          // 甜面酱
        for (let i = 0; i < 6; i++) q2.push(pcy(0.016 + i * 0.002, T + 0.0058, -0.014 + (i % 2) * 0.002, 0.0007, 0.012, i % 3 ? 0x7fae5a : 0xeef0dc, 0, Math.PI / 2, 0.3));          // 葱丝
        SX.tableM = pfFgM(0.8); tg.add(pfMesh(q2, SX.tableM));
        const dm = M(0x8c3a1c, 0.3, { metalness: 0.05 }); dm.userData.inkFg = true; pfGlowable(dm); SX.duckM = dm; const dq = [];
        dq.push(psp(-0.016, T + 0.012, 0.004, 0.015, 0.0085, 0.0105, 0xffffff), psp(-0.003, T + 0.015, 0.004, 0.006, 0.005, 0.006, 0xffffff), pco(0.006, T + 0.017, 0.004, 0.0035, 0.01, 0xffffff, 0, 0, -1.2));          // 整只烤鸭（鸭身、鸭胸、伸出的鸭脖）
        for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; dq.push(pb(-0.012 + Math.cos(a) * 0.012, T + 0.0058, 0.004 + Math.sin(a) * 0.012, 0.009, 0.0016, 0.005, 0xffffff, -a)); }          // 一圈片好的鸭肉
        SX.duck = pfMesh(dq, dm); tg.add(SX.duck);
        const st = canvasTex(32, 128, (x, w, h) => { const gr = x.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
        SX.steamSp = [0, 1].map((i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, fog: false })); sp.scale.set(0.012, 0.04, 1); sp.position.set(-0.016 + i * 0.012, T + 0.03, 0.004); sp.raycast = () => {}; sp.userData.noFrame = true; sp.userData.noOutline = true; tg.add(sp); return sp; });          // 刚出炉，冒着热气
        SX.tableIt = pfItem(tg, { rate: 1.6 }); }
      // 伦敦（读到 from London 才在远处淡淡地立起来）：大本钟（钟楼）、议会大厦、红色双层巴士、英国国旗
      { const lg = new THREE.Group(); lg.position.set(-0.31, 0.004, -0.46); g.add(lg); const q3 = [], bx = -0.07, li = new THREE.Group(); li.scale.setScalar(0.82); lg.add(li);
        q3.push(pb(bx, 0.1, 0, 0.026, 0.2, 0.026, 0xd8cfb4), pb(bx, 0.22, 0, 0.032, 0.04, 0.032, 0xd2c8ab), pb(bx, 0.248, 0, 0.026, 0.016, 0.026, 0xd8cfb4), pco(bx, 0.278, 0, 0.022, 0.044, 0xbcb4a0, 0, Math.PI / 4), pb(bx, 0.302, 0, 0.002, 0.012, 0.002, 0xbcb4a0));
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, cx = Math.sin(a) * 0.0165, cz = Math.cos(a) * 0.0165; q3.push(pcy(bx + cx, 0.222, cz, 0.0115, 0.0015, 0xf4f2ea, Math.PI / 2, 0, a), pb(bx + cx * 1.07, 0.226, cz * 1.07, 0.0012, 0.008, 0.0012, 0x2f2c2a, 0, a), pb(bx + cx * 1.07 + Math.cos(a) * 0.003, 0.222, cz * 1.07 - Math.sin(a) * 0.003, 0.006, 0.0012, 0.0012, 0x2f2c2a, a)); }          // 四面钟
        q3.push(pb(0.07, 0.035, 0.0, 0.25, 0.07, 0.04, 0xd8cfb4), pb(0.07, 0.074, 0, 0.25, 0.008, 0.036, 0x9a9488)); for (let i = 0; i < 9; i++) q3.push(pco(-0.045 + i * 0.029, 0.086, 0.017, 0.0035, 0.018, 0xcfc6aa));          // 议会大厦，屋顶一排尖塔
        q3.push(pb(0.12, 0.088, 0.0, 0.03, 0.03, 0.03, 0xd2c8ab), pco(0.12, 0.112, 0, 0.022, 0.02, 0xbcb4a0, 0, Math.PI / 4), pcy(0.12, 0.13, 0, 0.0009, 0.03, 0x6a6660));          // 一座方塔，上面是旗杆
        SX.ldnM = pfEnvM(0.85); SX.ldnM.userData.far = true; SX.ldn = pfMesh(q3, SX.ldnM); li.add(SX.ldn);
        const busq = [pb(0, 0.019, 0, 0.064, 0.034, 0.02, 0xc8392e), pb(0, 0.012, 0.0102, 0.058, 0.007, 0.001, 0xeae6dc), pb(0, 0.028, 0.0102, 0.058, 0.007, 0.001, 0xeae6dc), pcy(-0.02, 0.005, 0.009, 0.005, 0.004, 0x2a2a2a, Math.PI / 2), pcy(0.02, 0.005, 0.009, 0.005, 0.004, 0x2a2a2a, Math.PI / 2)];
        SX.busM = pfEnvM(0.7); SX.busM.userData.far = true; SX.bus = pfMesh(busq, SX.busM); SX.bus.position.set(0.0, 0, 0.055); li.add(SX.bus);
        const ft = canvasTex(120, 60, (x, w, h) => { x.fillStyle = '#1f3f8a'; x.fillRect(0, 0, w, h); x.lineCap = 'butt'; const cr = (c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); }; cr('#ffffff', 12); cr('#c8202e', 4); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 10, 0, 20, h); x.fillRect(0, h / 2 - 10, w, 20); x.fillStyle = '#c8202e'; x.fillRect(w / 2 - 6, 0, 12, h); x.fillRect(0, h / 2 - 6, w, 12); });
        const fm = envM(0xffffff, 0.8, { map: ft, side: THREE.DoubleSide }); fm.userData.inkKeepTextures = true; fm.userData.far = true; pfGlowable(fm); SX.flagM = fm;
        SX.flag = mesh(new THREE.PlaneGeometry(0.03, 0.015, 6, 1), fm, li, 0.135, 0.137, 0); SX.flag.castShadow = false; SX.flagG = SX.flag.geometry; SX.flagX0 = Float32Array.from(SX.flagG.attributes.position.array);
        SX.ldnIt = pfItem(lg, { rate: 1.3, s0: 0.6 }); SX.ldnG = lg; }
      return g;
    };
    // ── 结尾：Pauline 的那一小块（一片草地、一棵棕榈、Coco 的架子）
    const PFMINI = { x: -0.3, z: 0.055 };
    const pfMiniSet = () => {
      const g = new THREE.Group(), q = [], R = 0.115;
      q.push([new THREE.CylinderGeometry(R, R, PFY + 0.004, 48), pfMx(0, (PFY + 0.004) / 2, 0), 0x9fb889]);          // 比北京的地面高一点，压在上面
      pfPalm(q, -0.07, -0.05, 0.16, 0.4, 9); q.push(psp(0.075, PFY + 0.012, -0.065, 0.022, 0.015, 0.018, 0x6f9658));
      SX.miniM = pfFgM(0.85); const me = pfMesh(q, SX.miniM); me.position.set(0, 0, 0); g.add(me);
      const pg = new THREE.Group(); pg.position.set(0.065, 0.004, -0.01); g.add(pg); pg.add(pfPerchMesh()); SX.miniPerch = pg;
      return g;
    };
    // ── 人
    const pfPerson = (o = {}) => {
      const H = o.H ?? PFH.kid, mats = [], mk = (c, r = 0.8) => { const m = M(c, r); m.userData.inkFg = true; pfGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c3a0, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh, shin: o.shorts ? skin : thigh, foot: shoe, torso: top, upper: top, fore: o.short ? skin : top, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.skinM = skin; P.topM = top;
      hairCap(P, hair, 1.04);
      if (o.long) { const b = mesh(new THREE.SphereGeometry(1, 16, 12), hair, P.head, 0, -0.05 * H, -0.03 * H); b.scale.set(0.058 * H, 0.1 * H, 0.03 * H); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(1, 12, 10), hair, P.head, s * 0.047 * H, -0.03 * H, 0.0); l.scale.set(0.014 * H, 0.06 * H, 0.03 * H); } }          // 披肩的直发
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      if (o.bun) mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0, 0.05 * H, -0.05 * H);
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, o.swept ? 0.008 * H : 0, 0.058 * H, 0.03 * H); f.scale.set(1.8, 0.38, 1.0); if (o.swept) f.rotation.z = -0.2; }          // 刘海
      if (o.glasses) { const gm = mk(0x2a2a2e, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.014 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      if (o.cap != null) { const cm = mk(o.cap, 0.6); const c = mesh(new THREE.SphereGeometry(0.064 * H, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.03 * H, -0.006 * H); c.scale.set(0.97, 0.92, 1.05); c.rotation.x = -0.18; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.042 * H, 0.004 * H, 16, 1, false, -0.8, 1.6), cm, P.head, 0, 0.04 * H, 0.034 * H); br.rotation.x = -0.12; br.scale.set(0.9, 1, 0.85); }
      if (o.skirt != null) { const sm = mk(o.skirt, 0.85); const sk = mesh(lathe([[0.062 * H, 0.06 * H], [0.075 * H, 0.0], [0.09 * H, -0.12 * H]], 16), sm, P.hips, 0, 0.02 * H, 0); sk.material.side = THREE.DoubleSide; sk.scale.z = 0.85; }
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = PFY; SX.all.push(P); return P;
    };
    // 球拍（拿在右手）、吉他（背带挂在身上）
    const pfProp = (F, parent, x, y, z) => { const a = joint(parent, x, y, z), v = new THREE.Group(); v.matrixAutoUpdate = false; v.visible = false; TH.add(v); (SX.props ||= []).push({ a, v, F }); return v; };          // 拿在手里、挂在身上的东西：跟着手（身子）走，但不算在人的那一组里（点人、点东西各是各的）
    const pfRacket = (F, frame = 0x2f5f9a) => {
      const g = pfProp(F, F.hand[0], 0, -0.012 * F.H, 0.004 * F.H), m = M(frame, 0.5); m.userData.inkFg = true; pfGlowable(m); const gm = M(0x2a2a2e, 0.7); gm.userData.inkFg = true;
      mesh(new THREE.CylinderGeometry(0.0022, 0.0024, 0.022, 8), gm, g, 0, -0.008, 0); mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.012, 6), m, g, 0, -0.024, 0);
      const hd = mesh(new THREE.TorusGeometry(0.0125, 0.0018, 6, 24), m, g, 0, -0.043, 0); hd.scale.set(0.8, 1.15, 1);
      const sm = new THREE.MeshStandardMaterial({ color: 0xe9e6da, roughness: 0.8, transparent: true, opacity: 0.55, side: THREE.DoubleSide }); sm.userData.base = sm.color.clone(); const st = mesh(new THREE.CircleGeometry(0.0118, 20), sm, g, 0, -0.043, 0); st.scale.set(0.8, 1.15, 1); st.userData.noOutline = true;
      F.racket = g; F.racketM = m; F.rk = 0; F.rkTo = 0; return g;
    };
    const pfGuitar = (F) => {
      const H = F.H, g = pfProp(F, F.spine, -0.02 * H, 0.165 * H, 0.085 * H), mats = [], mk = (c, r = 0.55) => { const m = M(c, r); m.userData.inkFg = true; pfGlowable(m); mats.push(m); return m; };
      const wood = mk(0xc98a4a, 0.45), dark = mk(0x4a2e1e, 0.6), top = mk(0xe0b47a, 0.5), metal = mk(0xd7d2c4, 0.3);
      const inner = joint(g, 0, 0, 0); inner.rotation.z = 0.5;          // 琴颈斜着朝他的左上方
      const sh = new THREE.Shape(); { const wA = (x) => Math.sqrt(Math.max(0, 0.015 ** 2 - (x + 0.0075) ** 2)), wB = (x) => Math.sqrt(Math.max(0, 0.0105 ** 2 - (x - 0.0105) ** 2)), w = (x) => Math.max(wA(x), wB(x)), top = [], N = 36; for (let i = 0; i <= N; i++) { const x = -0.0225 + 0.0435 * (1 - Math.cos(i / N * Math.PI)) / 2; top.push(new THREE.Vector2(x, w(x))); } sh.setFromPoints([...top, ...top.slice(1, -1).reverse().map((p) => new THREE.Vector2(p.x, -p.y))]); }          // 吉他的“8”字形琴身：下面大、上面小、中间收腰
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.001, bevelSegments: 2, curveSegments: 24 }); geo.translate(0, 0, -0.004);
      const bodyM = mesh(geo, wood, inner, -0.006, 0, 0); bodyM.rotation.set(0, 0, 0);
      mesh(new THREE.CircleGeometry(0.0045, 18), dark, inner, -0.001, 0, 0.0055);          // 音孔
      mesh(new THREE.BoxGeometry(0.006, 0.0022, 0.001), dark, inner, -0.016, 0, 0.0055);          // 琴桥
      mesh(new THREE.BoxGeometry(0.034, 0.0042, 0.003), dark, inner, 0.03, 0, 0.003);          // 琴颈
      mesh(new THREE.BoxGeometry(0.01, 0.006, 0.003), top, inner, 0.051, 0, 0.003);          // 琴头
      for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.05, 0.0003, 0.0003), metal, inner, 0.008, -0.0016 + i * 0.00064, 0.0058);          // 琴弦
      F.guitar = g; F.guitarMats = mats; F.gt = 0; F.gtTo = 0; return g;
    };
    // ── 人的进出、走动
    const pfIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const pfOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const pfPut = (F, x, z, face, d = 0) => { F.mv = null; F.root.position.set(x, PFY, z); F.gy = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) pfIn(F, d); };
    const pfWalk = (F, pts, dur, d = 0, face = null) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => pfV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face }; };
    const pfAct = (F, k, o = {}) => { F.act = k ? { k, t: 0, ...o } : null; };
    const pfTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy, 0);
    const pfSeq = (items, real = false) => { SX.seqs.push({ t: 0, real, items: items.map((x) => ({ ...x })) }); };          // 一串跟着时间走的小动作（快进、拨时间时也一样走）；real：按真实时间走（结尾读完以后世界已经定住，动作还要演完）
    const pfFace = (F, x, z) => Math.atan2(x - F.root.position.x, z - F.root.position.z);
    // ── 亮：常亮（暖光）、脉冲
    const pfPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const pfSkin = (F) => F.mats.filter((m) => m !== F.faceM);
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', -0.07, 0.12, -0.09, 0.98, 0.26, 0.56, TH); frameBox('stageC', -0.07, 0.13, -0.02, 0.98, 0.28, 0.7, TH);
      const pc = (SX.pc = {});
      const sg = pfSgSet(); SX.skyG = pfSkyline(); sg.add(SX.skyG); SX.skyIt = pfItem(SX.skyG, { rate: 1.3, s0: 0.6 });
      pc.sg = piece(sg, 0, 0, false); pc.bj = piece(pfBjSet(), 0, 0, false); pc.mini = piece(pfMiniSet(), PFMINI.x, PFMINI.z, false);
      // 人：Pauline（黑色直发、青绿色短袖、深蓝短裤）和她一大家子；两个打网球的朋友；Peter（金发、浅蓝衬衫）和他爸爸妈妈
      SX.pauline = pfPerson({ H: PFH.kid, girl: true, long: true, top: 0x4f9f95, short: true, pants: 0x34405a, shorts: true, shoe: 0xf2efe8, hair: 0x1c1512 });
      pfRacket(SX.pauline);
      SX.fam = [
        pfPerson({ H: 0.124, top: 0xd9d3c5, pants: 0x6a6a6e, hair: 0xe4e0d8, glasses: true }),          // 爷爷
        pfPerson({ H: 0.116, girl: true, bob: true, top: 0xb89ab0, pants: 0x4e4b56, hair: 0x9a9894 }),          // 奶奶
        pfPerson({ H: 0.134, top: 0x6f8faf, short: true, pants: 0x3d4250, hair: 0x18120f }),          // 爸爸
        pfPerson({ H: 0.124, girl: true, bun: true, top: 0xd9b874, short: true, pants: 0x5a5560, hair: 0x18120f }),          // 妈妈
        pfPerson({ H: 0.088, top: 0xe39a52, short: true, pants: 0x3d4a60, shorts: true, hair: 0x18120f }),          // 弟弟
      ];
      SX.friends = [pfPerson({ H: 0.116, girl: true, tail: true, top: 0xf2f0ea, short: true, skirt: 0x5a6f9a, pants: 0x5a6f9a, shorts: true, shoe: 0xf2efe8, hair: 0x2a1c14 }),
        pfPerson({ H: 0.122, top: 0x6d9bd1, short: true, pants: 0xe9e6de, shorts: true, shoe: 0xf2efe8, hair: 0x18120f, cap: 0x2f3f58 })];
      pfRacket(SX.friends[0], 0x8a3a6a); pfRacket(SX.friends[1], 0x3a7a5a);
      SX.peter = pfPerson({ H: PFH.kid + 0.002, top: 0x86a9cf, pants: 0x857a62, shoe: 0x5a4636, hair: 0xd6b35e, swept: true, skin: 0xf0cdb2 });
      pfGuitar(SX.peter);
      SX.bjFam = [pfPerson({ H: 0.128, girl: true, bob: true, top: 0xc8b392, pants: 0x55505c, hair: 0x7a5a3a, skin: 0xf0cdb2 }),          // 妈妈
        pfPerson({ H: 0.138, top: 0x5f6f78, pants: 0x3d4048, hair: 0x8a6a48, skin: 0xf0cdb2, glasses: true })];          // 爸爸
      SX.coco = pfParrot();
      // 球
      { const bm = M(0xd8e04a, 0.6); bm.userData.inkFg = true; SX.ball = mesh(new THREE.SphereGeometry(0.0055, 12, 10), bm, TH, 0, 0, 0); SX.ball.visible = false; SX.ball.castShadow = true; }
      // 颜色槽：folk = Pauline；bal = Peter；chopin = Coco
      ACT.folk.mats.push(...pfSkin(SX.pauline)); ACT.bal.mats.push(...pfSkin(SX.peter)); ACT.chopin.mats.push(...SX.coco.userData.mats);
      // 点画面：人按包围盒算（人身上不设射线，免得身子挡住它背后那只手的包围盒）；抱着吉他时，点人只算头、身子和腿（手在琴上，点琴弹出 guitar）
      { const P = SX.peter; P.noArms = [P.neck, P.spine.children.find((c) => c.isMesh), P.thigh[0], P.thigh[1]]; }
      for (const me of [SX.skyMain, SX.house, SX.bags, SX.bjHouse, SX.duck, SX.ldn, SX.bus, SX.flag, SX.tree]) me.raycast = THREE.Mesh.prototype.raycast;
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const PFTO = { finOn: false, litTo: 1, lantTo: 0, wallTo: 0, doorTo: 0, steamTo: 0, rally: null, strumTo: 0, cocoNamed: false, cocoLook: 0, cocoSpread: 0, cocoNod: 0, cocoTalk: 0 };
    const pfReset = (hard = false) => {
      Object.assign(SX, { vz: null, seqs: [] }, PFTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.act = null; F.myYaw = null; F.lookTo = 0; F.pointT = null; F.strum = 0; if (hard) { F.rk = 0; F.gt = 0; } }
      if (SX.ball) SX.ball.visible = false;
      if (hard && SX.coco) { Object.assign(SX, { lit: 1, lant: 0, wallK: 0, door: 0, steamV: 0, strum: 0, cocoPop: 1 }); for (const it of SX.items) { it.k = 0; it.to = 0; it.d = 0; it.g.visible = false; } const C = SX.coco; C.visible = false; SX.cocoS = null; }
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; F.gy = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; F.walkOn = null; F.pzKeep = null; F.rkTo = 0; F.gtTo = 0; }
      SX.pops.clear(); pfReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着文章走：换段时两处地方都先留着，读的时候再换（世界不清空）
    const KEEP = { p1: ['sg', 'bj', 'mini'], p2: ['sg', 'bj', 'mini'] };
    const PFSETS = { sg: () => [SX.skyIt, SX.perchIt, SX.courtIt, SX.netIt, SX.bagIt], bj: () => [SX.tableIt, SX.ldnIt] };
    const pfPlace = (key) => {          // 换到一个地方：先把这一处立起来的东西一样样放倒，再让地台沉下去；新地台从中间铺开
      const pc = SX.pc, was = SX.place && SX.place !== key;
      for (const k of ['sg', 'bj']) if (k !== key && pc[k].to > 0) { PFSETS[k]().slice().reverse().forEach((it, i) => pfDown(it, i * 0.08)); sink(pc[k], 0.5); }
      if (pc.mini.to > 0) sink(pc.mini, 0);
      if (!was && pc[key].to > 0) PFSETS[key]().forEach((it) => pfDown(it));
      if (pc[key].to < 1) rise(pc[key], was ? 0.35 : 0);
      if (key === 'bj') SX.wallK = 0;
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
    const pfFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = pfFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const pfStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    // ── 声音：鹦鹉学舌（几声短促的叫）、网球拍击球、吉他扫弦
    const pfSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      if (kind === 'chirp') { for (const [dt, f0, f1] of [[0, 1500, 2300], [0.2, 2100, 1400], [0.42, 1700, 2500]]) { const o = c.createOscillator(), gn = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f0, t0 + dt); o.frequency.exponentialRampToValueAtTime(f1, t0 + dt + 0.12); gn.gain.setValueAtTime(0.0001, t0 + dt); gn.gain.exponentialRampToValueAtTime(0.06, t0 + dt + 0.02); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.15); o.connect(gn).connect(SND.out); o.start(t0 + dt); o.stop(t0 + dt + 0.17); } }
      else if (kind === 'pok') { const o = c.createOscillator(), gn = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(260, t0 + 0.06); gn.gain.setValueAtTime(0.09, t0); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08); o.connect(gn).connect(SND.out); o.start(t0); o.stop(t0 + 0.1); }
      else if (kind === 'strum') { [98, 123.5, 146.8, 196, 246.9, 392].forEach((f, i) => { const sr = c.sampleRate, N = Math.round(sr / f), len = Math.floor(sr * 1.4), b = c.createBuffer(1, len, sr), d = b.getChannelData(0), buf = new Float32Array(N); for (let k = 0; k < N; k++) buf[k] = Math.random() * 2 - 1; for (let k = 0; k < len; k++) { const j = k % N, v = buf[j]; d[k] = v; buf[j] = 0.996 * 0.5 * (v + buf[(j + 1) % N]); } const s = c.createBufferSource(), gn = c.createGain(); s.buffer = b; gn.gain.value = 0.05; s.connect(gn).connect(SND.out); s.start(t0 + i * 0.018); }); }          // 一下扫弦（G 和弦）
    };
    // ── 站位
    const PFPOS = {
      pauline: [-0.13, 0.07], fam: [[-0.4, -0.085], [-0.345, -0.105], [-0.255, -0.095], [-0.3, -0.035], [-0.225, -0.02]],
      base: [0.12, -0.005], fr: [[0.41, -0.05], [0.41, 0.04]],
      peter0: [-0.15, 0.075], peter1: [0.07, 0.075], bjFam: [[0.17, -0.1], [0.3, -0.12]], mini: [PFMINI.x - 0.02, PFMINI.z + 0.03],
    };
    const pfLeave = (list) => { let n = 0; for (const F of list) if (F.root.visible && !F.pop?.out) pfOut(F, 0.05 + 0.04 * n++); return n > 0; };
    const pfThen = (was, fn) => pfSeq([{ at: was ? 0.75 : 0, fn }]);          // 上一处的人收完了再进新地方
    const pfCocoTo = (mode, at) => { const C = SX.coco; SX.cocoS = { mode, t: 0, from: C.visible ? C.position.clone() : pfV(0.62, 0.24, 0.12), at: at.clone(), dur: 1.05 }; C.visible = true; };
    const pfPerchTop = (mini) => (mini ? pfV(PFMINI.x + 0.065, PFY + 0.004 + PFPERCH.h + 0.0026, PFMINI.z - 0.01) : pfV(PFPERCH.x, PFY + PFPERCH.h + 0.0026, PFPERCH.z));
    const PX = {
      p1: {
        anchors: { folk: () => pfTop(SX.pauline, 0.03), chopin: (t) => (/Singapore/.test(t || '') ? pfV(0.06, 0.27, -0.45) : SX.coco.visible ? SX.coco.position.clone().add(pfV(0, 0.06, 0)) : pfV(-0.03, 0.17, 0.0)) },
        beats: [
          { at: 0, run: () => { pfStart(); pfReset(); mood('day', 0.8); pfPlace('sg'); const was = pfLeave([SX.peter, ...SX.bjFam, ...SX.fam, ...SX.friends, SX.pauline]); if (SX.coco.visible) SX.cocoS = { mode: 'off', t: 0 };
              pfThen(was, () => { const P = SX.pauline; pfPut(P, ...PFPOS.pauline, 0, 0.15); P.rkTo = 0; poseSet(P, { wave: 1 }); setFace(P, 'joy'); });
              look('folk', () => pfTop(SX.pauline, -0.06), { ang: 0.35, I: 0.8 }); } },          // Hi, I’m Pauline Lee：她站在自己家门前的铺地上，朝我们挥手
          { at: 2, run: () => { const P = SX.pauline; poseSet(P, {}); setFace(P, 'smile'); pfPulse(pfSkin(P), 0, 0.8, 1.2); } },          // Pauline Lee
          { at: 10, run: () => { pfUp(SX.skyIt, 0.15); const P = SX.pauline; P.lookTo = -0.5; poseSet(P, { talk: 0.6 }); look('chopin', () => pfV(0.06, 0.14, -0.45), { ang: 0.6, I: 0.6 }); } },          // I live in Singapore：海湾对岸，新加坡的天际线一下立起来
          { at: 13, run: () => { const P = SX.pauline; P.lookTo = 0.35; poseSet(P, {}); SX.fam.forEach((F, i) => { pfPut(F, ...PFPOS.fam[i], pfFace(F, PFPOS.fam[i][0], 0.4), 0.1 + i * 0.13); setFace(F, 'smile'); }); look('folk', () => pfV(-0.33, 0.08, -0.05), { ang: 0.5, I: 0.75 }); } },          // with my big family：一家人一个个从屋里出来，站在她身边
          { at: 16, run: () => { pfPulse(SX.fam.flatMap(pfSkin), 0, 0.8, 1.2); } },
          { at: 17, run: () => { const P = SX.pauline; pfUp(SX.perchIt); P.lookTo = 0; P.yaw = 0.7; setFace(P, 'smile'); pfSeq([{ at: 0.1, fn: () => pfCocoTo('fly', pfPerchTop(false)) }]); look('chopin', () => pfV(PFPERCH.x, 0.12, PFPERCH.z), { ang: 0.4, I: 0.9 }); } },          // I have a pet：架子立起来，鹦鹉从右边飞过来落在架子上
          { at: 23, run: () => { SX.cocoSpread = 1.0; pfPulse(SX.coco.userData.mats, 0, 0.9, 1.2); } },          // It’s a parrot：张开翅膀，红、黄、蓝
                    { at: 27, run: () => { SX.cocoNamed = true; const P = SX.pauline; P.pointT = toTH(SX.coco, 0, 0.04, 0); poseSet(P, { point: 0.8 }); SX.cocoNod = 1.2; pfPulse(SX.coco.userData.mats, 0, 0.8, 1.0); } },          // Her name is Coco：她伸手指着 Coco，Coco 点点头
          { at: 30, run: () => { const P = SX.pauline; poseSet(P, {}); P.pointT = null; SX.cocoTalk = 1.3; pfSnd('chirp'); } },          // She can speak some Chinese!：Coco 张嘴说话（不出字幕）
          { at: 32, run: () => { const P = SX.pauline; setFace(P, 'joy'); poseSet(P, { back: 0.5, clap: 0.6 }); pfSeq([{ at: 1.0, fn: () => poseSet(P, {}) }]); } },          // Pauline 笑了
          { at: 34, run: () => { pfUp(SX.courtIt); pfUp(SX.netIt, 0.35); const P = SX.pauline; P.yaw = 1.2; setFace(P, 'smile'); look('chopin', () => pfV(0.26, 0.05, -0.02), { ang: 0.6, I: 0.75 }); } },          // My favourite sport is tennis：草地上铺开一片网球场，网立起来
          { at: 37, run: () => { const P = SX.pauline; P.rkTo = 1; pfPulse([SX.courtM, SX.netPostM, P.racketM], 0, 0.9, 1.2); } },          // tennis：球拍到了她手里
          { at: 38, run: () => { const P = SX.pauline; pfWalk(P, [PFPOS.base], 0.9, 0, Math.PI / 2); SX.friends.forEach((F, i) => { pfPut(F, ...PFPOS.fr[i], -Math.PI / 2, 0.1 + i * 0.15); F.rkTo = 1; setFace(F, 'smile'); }); look('folk', () => pfV(0.26, 0.06, -0.01), { ang: 0.7, I: 0.7 }); } },          // I often play it with my friends：她走到底线，两个朋友在对面
          { at: 40, run: () => { SX.rally = { t: -0.15, n: 0 }; setFace(SX.pauline, 'joy'); } },          // play it：一来一回地打
          { at: 44, run: () => { pfPulse(SX.friends.flatMap(pfSkin), 0, 0.8, 1.2); } },
          { at: 45, run: () => { mood('gold', 0.9); pfUp(SX.bagIt); } },          // after school：午后的光变暖，场边放着两只书包
          { at: 47, run: () => { SX.rally = null; SX.ball.visible = false; const P = SX.pauline; P.act = null; pfWalk(P, [[PFPOS.base[0] - 0.02, 0.135]], 0.8, 0, 0); pfSeq([{ at: 0.85, fn: () => { poseSet(P, { ask: 1 }); setFace(P, 'smile'); } }]); SX.friends.forEach((F) => { F.yaw = pfFace(F, PFPOS.base[0], 0.135); }); SX.cocoLook = 1; look('folk', () => pfTop(SX.pauline, -0.06), { ang: 0.35, I: 0.9 }); } },          // Do you want to be my friend?：她转过来面向我们问
        ],
        tableau: Array(9).fill(() => {}),
      },
      p2: {
        anchors: { bal: (t) => (/London/.test(t || '') ? pfV(-0.3, 0.27, -0.46) : /Beijing/.test(t || '') ? pfV(PFGATE.x, 0.17, PFGATE.z) : pfTop(SX.peter, 0.03)), chopin: (t) => (/Wall/.test(t || '') ? pfV(0.22, 0.28, -0.38) : pfV(PFTABLE.x, 0.14, PFTABLE.z)) },
        beats: [
          { at: 0, run: () => { pfStart(); pfReset(); mood('day', 0.8); pfPlace('bj'); SX.litTo = 0; SX.lit = SX.pc.bj.to > 0 && SX.pc.bj.t > 0.5 ? SX.lit : 0; const was = pfLeave([SX.pauline, ...SX.fam, ...SX.friends, ...SX.bjFam, SX.peter]); if (SX.coco.visible) SX.cocoS = { mode: 'off', t: 0 };
              pfThen(was, () => { const P = SX.peter; pfPut(P, ...PFPOS.peter0, 0, 0.1); poseSet(P, { wave: 1 }); setFace(P, 'joy'); P.gtTo = 0; });
              look('bal', () => pfTop(SX.peter, -0.06), { ang: 0.35, I: 0.8 }); } },          // Hi there!：胡同里，院门还关着，颜色还是灰的；Peter 朝我们挥手
          { at: 2, run: () => { const P = SX.peter; poseSet(P, {}); setFace(P, 'smile'); } },
          { at: 5, run: () => { pfPulse(pfSkin(SX.peter), 0, 0.8, 1.2); } },          // Peter Brown
          { at: 12, run: () => { pfUp(SX.ldnIt, 0.05); const P = SX.peter; P.yaw = -2.3; P.lookTo = 0; look('bal', () => pfV(-0.3, 0.12, -0.46), { ang: 0.55, I: 0.5 }); } },          // I’m from London：远处淡淡地立起伦敦（大本钟、议会大厦、红色巴士），他回头望一眼
          { at: 15, run: () => { pfPulse([SX.flagM], 0, 0.9, 1.3); } },          // in the UK：英国国旗
          { at: 17, run: () => { const P = SX.peter; P.lookTo = 0; SX.litTo = 1; SX.lantTo = 1; pfWalk(P, [PFPOS.peter1], 1.2, 0.2, 0); setFace(P, 'joy'); look('bal', () => pfV(0.15, 0.08, -0.05), { ang: 0.6, I: 0.75 }); } },          // Now, I live in Beijing：眼前的院子亮起来、上了色，院门打开，他走进去
          { at: 22, run: () => { SX.bjFam.forEach((F, i) => { pfPut(F, SX.houseDoor.x - 0.02 + i * 0.05, SX.houseDoor.z, 0, 0.05 + i * 0.15); pfWalk(F, [PFPOS.bjFam[i]], 0.8, 0.25 + i * 0.15, pfFace(F, PFPOS.peter1[0], PFPOS.peter1[1] + 0.05)); setFace(F, 'smile'); }); } },          // with my family：爸爸妈妈从正房里出来
          { at: 24, run: () => { pfPulse(SX.bjFam.flatMap(pfSkin), 0, 0.8, 1.2); } },
          { at: 29, run: () => { pfUp(SX.tableIt); SX.steamTo = 1; const P = SX.peter; P.yaw = pfFace(P, PFTABLE.x, PFTABLE.z); setFace(P, 'joy'); look('chopin', () => pfV(PFTABLE.x, 0.06, PFTABLE.z), { ang: 0.4, I: 0.9 }); } },          // Beijing roast duck：读到名字，桌子立起来，上面是一只刚出炉的烤鸭
          { at: 31, run: () => { pfPulse([SX.duckM], 0, 1, 1.3); } },
          { at: 33, run: () => { const P = SX.peter; P.yaw = -0.35; P.lookTo = 0; P.pointT = pfV(0.2, 0.2, -0.36); poseSet(P, { point: 0.9 }); look('chopin', () => pfV(0.2, 0.17, -0.38), { ang: 0.6, I: 0.75 }); } },          // and my favourite place is：他转身指向后面的山
          { at: 36, run: () => { SX.wallTo = 1; } },          // is the Great Wall：读到名字，山上的长城一段段砌出来（读完 Wall 刚好砌完）
          { at: 39, run: () => { pfPulse([SX.wallM], 0.1, 1, 1.4); } },
          { at: 40, run: () => { const P = SX.peter; poseSet(P, {}); P.pointT = null; P.yaw = 0; setFace(P, 'smile'); look('bal', () => pfTop(SX.peter, -0.06), { ang: 0.35, I: 0.85 }); } },          // I like music
          { at: 44, run: () => { const P = SX.peter; P.gtTo = 1; } },          // and I play the guitar：吉他到了他身上
          { at: 45, run: () => { SX.strumTo = 1; setFace(SX.peter, 'joy'); pfSnd('strum'); pfSeq([{ at: 0.55, fn: () => pfSnd('strum') }, { at: 1.0, fn: () => pfSnd('strum') }]); } },          // play：弹起来
          { at: 47, run: () => { pfPulse(SX.peter.guitarMats, 0, 0.9, 1.2); } },
          { at: 48, run: () => { SX.strumTo = 0; const P = SX.peter; P.yaw = 0; poseSet(P, { ask: 1 }); setFace(P, 'smile'); pfDown(SX.ldnIt);
              look('bal', () => pfTop(SX.peter, -0.06), { ang: 0.35, I: 0.9 }); } },          // Would you like to be my friend?：他转过来面向我们问（问完以前左边不动）
          { at: 54, run: () => { SX.finOn = true; SX.rtc = null; pfSeq([{ at: 0.3, fn: () => { rise(SX.pc.mini, 0); const Q = SX.pauline; pfPut(Q, ...PFPOS.mini, 0, 0.45); Q.rkTo = 1; setFace(Q, 'smile'); } },
              { at: 1.1, fn: () => { SX.cocoS = { mode: 'perch', t: 0 }; SX.coco.visible = true; SX.coco.position.copy(pfPerchTop(true)); SX.coco.rotation.y = -0.3; SX.cocoPop = 0; } },
              { at: 1.6, fn: () => { poseSet(SX.peter, { wave: 1 }); poseSet(SX.pauline, { wave: 1 }); setFace(SX.peter, 'joy'); setFace(SX.pauline, 'joy'); } }], true); } },          // friend? 读完：左边 Pauline 的那一小块立起来，两个人一起朝我们挥手（停在这里，之后不再加动作）
        ],
        tableau: Array(8).fill(() => {}),
      },
    };
    // ── 每帧
    const pfArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const pfDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const pfPose = (F, t, dt) => {          // 动作库之外的：拿球拍、挥拍、抱吉他扫弦；站的高度
      const H = F.H, A = F.act;
      F.rk = damp(F.rk ?? 0, F.rkTo || 0, 6, dt); F.gt = damp(F.gt ?? 0, F.gtTo || 0, 6, dt);
      const busy = (F.pk?.wave || 0) + (F.pk?.ask || 0) + (F.pk?.point || 0) + (F.pk?.clap || 0);
      if (A && A.k === 'swing') { A.t += dt; const u = clamp01(A.t / 0.42), s = Math.sin(u * Math.PI), sw = -0.5 + u * 1.5; pfArm(F, 0, -0.18 + 0.22 * u, 0.32 + 0.05 * s, 0.02 + 0.16 * s, Math.max(0.2, s)); F.spine.rotation.y += 0.3 * sw * s; if (A.t > 0.5) F.act = null; }          // 挥拍：从身后往前一扫
      if (F.guitar && F.gt > 0.05 && busy < 0.3) { const st = SX.strum || 0, sp = Math.sin(t * 11); pfArm(F, 0, -0.02, 0.18 + 0.025 * sp * st, 0.15, F.gt); pfArm(F, 1, 0.22, 0.33, 0.1, F.gt, 1, -0.5); }          // 抱着吉他：右手在音孔上扫弦，左手按着琴颈
      const p = F.root.position, key = F.onP || SX.place, P = key === 'mini' ? SX.pc.mini : SX.pc[key], sc = P ? Math.max(0, P.g.scale.y) : 1;
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * 0.006 * (F.pk?.walk || 0) * H;
      const gy0 = (key === 'mini' ? PFY + 0.004 : PFY) * sc; F.gy = F.gy == null ? gy0 : damp(F.gy, gy0, 16, dt);
      p.y = F.gy - pfDrop(F) + bob;
    };
    const PFINV = new THREE.Matrix4(), PFSC = new THREE.Matrix4();
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt; const dtF = SX.finOn ? dtR : dt; SX.rtc = SX.finOn ? (SX.rtc ?? t) + dtR : t;          // 结尾读完 friend 以后朗读一停世界就定住：结尾那几个动作改按真实时间走
      if (SX.finOn) { const P = SX.pc.mini; if (P.to > 0 && P.t < P.to && !(P.delay > 0)) P.t = Math.min(P.to, P.t + Math.max(0, dtR - dt) / 1.1); }
      for (const s of SX.seqs) { s.t += s.real ? dtR : dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      for (const it of SX.items) pfItemTick(it, dt);
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        F.onP = F === SX.pauline && SX.pc.mini.to > 0 ? 'mini' : null;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = pfSS(0, 1, k0) * 0.6 + k0 * 0.4, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz);
            F.walkOn = k0 < 1 ? 'walk' : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1 }); } } else if (F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, SX.rtc, dtF); pfPose(F, t, dtF);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * 3) * 0.05;
      }
      { TH.updateWorldMatrix(true, false); PFINV.copy(TH.matrixWorld).invert(); for (const q of SX.props) { const F = q.F, k = q.v === F.racket ? F.rk : F.gt; q.v.visible = F.root.visible && k > 0.01; if (!q.v.visible) continue; q.a.updateWorldMatrix(true, false); q.v.matrix.multiplyMatrices(PFINV, q.a.matrixWorld).multiply(PFSC.makeScale(k, k, k)); } }          // 手里的球拍、身上的吉他跟着走
      // Coco：飞过来、落在架子上；张翅膀、点头、张嘴说话、转头看我们
      { const C = SX.coco, S2 = SX.cocoS, U = C.userData; let fly = 0;
        if (S2 && S2.mode === 'fly') { S2.t += dtF; const u = clamp01(S2.t / S2.dur), e = pfSS(0, 1, u), mid = S2.from.clone().lerp(S2.at, 0.5); mid.y += 0.08; const a = S2.from, b = S2.at; C.position.set((1 - e) ** 2 * a.x + 2 * (1 - e) * e * mid.x + e * e * b.x, (1 - e) ** 2 * a.y + 2 * (1 - e) * e * mid.y + e * e * b.y, (1 - e) ** 2 * a.z + 2 * (1 - e) * e * mid.z + e * e * b.z); C.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) * (1 - pfSS(0.75, 1, u)) + (-0.35) * pfSS(0.75, 1, u); fly = 1 - pfSS(0.82, 1, u); if (u >= 1) S2.mode = 'perch'; }
        if (S2 && S2.mode === 'off') { S2.t += dtF; const k = clamp01(1 - S2.t / 0.4); C.scale.setScalar(Math.max(0.001, k)); if (k <= 0) { C.visible = false; SX.cocoS = null; C.scale.setScalar(1); } }
        else if (C.visible) { SX.cocoPop = Math.min(1, (SX.cocoPop ?? 1) + dtF * 2.5); C.scale.setScalar(Math.max(0.001, back(SX.cocoPop))); }
        if (C.visible) {
          U.body.rotation.x = 1.15 * fly;
          SX.cocoSpread = Math.max(0, (SX.cocoSpread || 0) - dtF); const sp = Math.max(fly, Math.sin(clamp01(SX.cocoSpread / 1.0) * Math.PI));
          for (const w of U.wings) { const s = w.userData.s; w.rotation.z = s * sp * (1.2 + 0.55 * Math.sin(SX.padT * (fly > 0.2 ? 30 : 9))); w.rotation.x = -0.15 * sp; }
          SX.cocoNod = Math.max(0, (SX.cocoNod || 0) - dtF); SX.cocoTalk = Math.max(0, (SX.cocoTalk || 0) - dtF);
          U.head.rotation.x = 0.35 * Math.sin(clamp01(SX.cocoNod / 1.2) * Math.PI * 3) * (SX.cocoNod > 0 ? 1 : 0) + 0.04 * Math.sin(SX.padT * 1.7);
          U.jaw.rotation.x = SX.cocoTalk > 0 ? 0.55 * Math.abs(Math.sin(SX.cocoTalk * 11)) : 0;
          const lookY = SX.cocoLook ? -C.rotation.y : 0.25 * Math.sin(SX.padT * 0.6); U.head.rotation.y = damp(U.head.rotation.y, lookY, 4, dtF);
        } }
      // 网球：一来一回（Pauline ↔ 两个朋友轮流），球过网、落地弹一下再被打回去
      if (SX.rally) { const R = SX.rally, T = 0.8; R.t += dt; const P = SX.pauline, F0 = SX.friends;
        if (R.t >= 0) { const n = Math.floor(R.t / T), u = (R.t - n * T) / T; if (n !== R.n || R.first == null) { R.n = n; R.first = 1; const hitter = n % 2 === 0 ? P : F0[(n >> 1) % 2]; pfAct(hitter, 'swing', { t: 0.12 }); pfSnd('pok'); }
          const A = n % 2 === 0 ? P : F0[(n >> 1) % 2], B = n % 2 === 0 ? F0[(n >> 1) % 2] : P, ax = A.root.position.x + (A === P ? 0.02 : -0.02), az = A.root.position.z + (A === P ? 0.025 : -0.025), bx = B.root.position.x + (B === P ? 0.02 : -0.02), bz = B.root.position.z + (B === P ? 0.025 : -0.025);
          let y; if (u < 0.7) { const s = u / 0.7; y = (1 - s) * 0.055 + s * 0.005 + 4 * 0.055 * s * (1 - s); } else { const s = (u - 0.7) / 0.3; y = 0.005 + 0.05 * (1 - (1 - s) ** 2); }
          SX.ball.position.set(pfL(ax, bx, u), PFY + y, pfL(az, bz, u)); SX.ball.visible = true; } }
      // 北京的院子：灰 → 本色；灯笼、院门、热气、长城、扫弦
      SX.lit = damp(SX.lit ?? 1, SX.litTo, 1.3, dt);
      for (const me of SX.tints) { const k = 1 - SX.lit; if (Math.abs(k - me.userData.tk) > 0.008) { me.userData.tk = k; const c = me.geometry.attributes.color, a = c.array, a0 = me.userData.c0, g = me.userData.cg; for (let i = 0; i < a.length; i++) a[i] = a0[i] + (g[i] - a0[i]) * k; c.needsUpdate = true; } }
      { const k = 1 - SX.lit; for (const j of SX.doors) j.m.color.copy(j.m.userData.base).lerp(PFTMP.setRGB(0.6, 0.6, 0.62), k * 0.85); SX.latticeM.color.setRGB(1, 1, 1).lerp(PFTMP.setRGB(0.62, 0.62, 0.64), k); SX.bjTopM.color.setScalar(1 - 0.2 * k); SX.sunPool.material.opacity = 0.22 * SX.lit * (SX.pc.bj.to > 0 ? 1 : 0); SX.sunPool.visible = SX.sunPool.material.opacity > 0.004; for (const m of SX.lanterns) m.color.copy(m.userData.base).lerp(PFTMP.setRGB(0.55, 0.55, 0.57), k * 0.9); }
      SX.lant = damp(SX.lant ?? 0, SX.lantTo, 2, dt); for (const m of SX.lanterns) m.emissiveIntensity = 0.35 * SX.lant;
      SX.steamV = damp(SX.steamV ?? 0, SX.steamTo * (SX.tableIt.k > 0.9 ? 1 : 0), 1.5, dt); for (let i = 0; i < SX.steamSp.length; i++) { const s = SX.steamSp[i], ph = (SX.padT * 0.5 + i * 0.5) % 1; s.material.opacity = 0.5 * SX.steamV * Math.sin(ph * Math.PI); s.visible = s.material.opacity > 0.004; s.position.y = 0.072 + ph * 0.02; }
      SX.wallK = damp(SX.wallK ?? 0, SX.wallTo, 2.6, dt); { const n = SX.wallSegs.length; SX.wallSegs.forEach((sg, i) => { const k = clamp01(SX.wallK * 1.25 * n - i * 1.0 * (n * 1.25 - 1) / n * 0.95); const y = Math.max(0.001, ease(clamp01(k))); sg.scale.y = y; sg.visible = y > 0.002; }); }
      SX.strum = damp(SX.strum ?? 0, SX.strumTo, 4, dt);
      // 英国国旗：轻轻飘
      if (SX.ldnIt.k > 0.01) { const a = SX.flagG.attributes.position, a0 = SX.flagX0; for (let i = 0; i < a.count; i++) { const x = a0[i * 3]; a.array[i * 3 + 2] = a0[i * 3 + 2] + Math.sin(SX.padT * 4 + x * 200) * 0.0015 * (x + 0.015) / 0.03; } a.needsUpdate = true; }
      // 鱼尾狮的水：一直在喷
      if (SX.skyIt.k > 0.01) SX.jetMesh.material.opacity = 0.65 + 0.15 * Math.sin(SX.padT * 9);
      // 亮：常亮 + 脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(PFWARM); m.emissiveIntensity = v; } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root);
      const pau = [SX.pauline.root], pet = [SX.peter.root], coco = SX.coco.visible ? [SX.coco] : [];
      return {
        pauline: pau, live: [...pau, SX.house], sg: [SX.skyMain], family: R(SX.fam), paulinePet: [...pau, ...coco], pet: coco, parrot: coco, coco: SX.cocoNamed ? coco : [], cocoSay: coco,
        tennis: [SX.court, SX.net, ...(SX.pauline.racket?.visible ? [SX.pauline.racket] : [])].filter((o) => o && o.visible !== false), rally: [...pau, ...R(SX.friends), ...(SX.ball.visible ? [SX.ball] : [])], friends: R(SX.friends), bags: [SX.bags], paulineAsk: pau,
        peter: SX.peter.gt > 0.5 && !(SX.peter.pk?.ask > 0.3 || SX.peter.pk?.wave > 0.3) ? SX.peter.noArms : pet, london: [SX.ldn, SX.bus], uk: [SX.flag], beijing: [SX.bjHouse, SX.lattice], live2: [...pet, SX.bjHouse], family2: R(SX.bjFam), duck: [SX.duck], wall: SX.wallSegs, strum: [...pet], guitar: SX.peter.guitar ? [SX.peter.guitar] : [], peterAsk: pet,
      };
    };
