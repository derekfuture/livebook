    // ── Hobbies That Are Good for You（八下 Unit 1 Section B 1b）：台上跟着课文换三个地方——傍晚的屋子和小院 → 意大利 Luca 的房间 → 印度 Maya 的卧室。
    //   三块地的轮廓一样（同一个从书页上隆起的土台），新地铺满了旧地才收；用不着的东西和人依次退场，世界不清空。
    //   不定式由世界演出来：to 后面那件事是前面动作带来的结果——先做前面的事，结果接着在画面里出现（听音乐 → 肩膀落下来、灯变暖；打球、瑜伽 → 站得稳稳的；
    //     画画 → 天黑下去，画布上那片晚霞留着；用 app → 世界各地的学生结成学伴）。
    //   1 傍晚的屋子和小院：妈妈和孩子拎着公文包、书包进门，放下包；墙上的钟走过一段；爱好的东西出现；妈妈坐进扶手椅读书，孩子戴上耳机听唱片——肩膀落下来，落地灯变暖；
    //     院子里一个人对着墙打网球、一个人做瑜伽（树式，从摇晃到站稳）；画画的人在画架前把院外的晚霞、小桌上的花瓶画下来——太阳落下山，画上的晚霞还亮着；他舒一口气
    //   2 意大利 Luca 的房间（午后）：窗外是红瓦屋顶和钟楼；画具、故事本推到一边，打开电脑做 app，手机屏上的 app 一点点长出来；他想（thinks）；
    //     他缩回十岁在敲代码，旁边淡淡地是更早的他在读一本立体书，书上站起两个商人，他们旁边淡淡地是他们当初做程序员的样子；
    //     回到现在：四个角上长出世界各地学生的小桌（日本、巴西、法国、尼日利亚），每人桌上一部手机，屏上是同一个 app；两两转向对方挥手，屏上是同一句意大利语；Luca 站起来，转过来对我们说
    //   3 印度 Maya 的卧室：架上的硬币盘、邮票册、明信片盒；硬币和邮票推到一边，她拿出明信片；转过来对我们说看法（别人说过时：手里的明信片褪成旧色；她说不：颜色回来）；
    //     墙正中那张敦煌明信片亮起来，从墙上立起来长成莫高窟的崖壁和九层楼；倒回五岁：爸爸寄来明信片，她抱着它，钉到墙上；现在：明信片从它周围一圈圈铺满两面墙；
    //     最后她坐在床边抬头看，墙上的地方在她身边亮起来，敦煌那张在最中间亮着，停住
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd9452b;
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const hbV = (x, y, z) => new V3(x, y, z);
    const hbInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const hbKeep = (m) => { m.userData.inkKeepTextures = true; m.userData.inkFg = true; return m; };
    const hbOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const hbPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const hbSm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const hbRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const hbMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(hbV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), hbV(sx, sy, sz));
    const hbMerge = (parts) => {          // 静止的小零件合成一个网格画（可带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (parts.some((p) => p[2])) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const BOX = new THREE.BoxGeometry(1, 1, 1);
    const hbBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const HP = 0.14;          // 大人的身高（TH 单位）
    const FLR = 0.01;          // 三块地的地面高度一样：换地方时人不跳
    const CAMV = [0, 1.4];          // 朝着镜头

    // ═════ 地：三块地的轮廓一样，各自的地面、墙、家具不同 ═════
    const GO = { rx: 0.56, rz: 0.34, wob: 0.07, seed: 7, rise: 0.13 };
    const hbGround = (colFn) => {
      const g = pageBase({ ...GO, h: () => FLR, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const hbGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return 0; const h = q.surface.heightAt(x / o.scale.x, z / o.scale.z); return Math.max(0, h * o.scale.y + o.position.y); };
    const hbH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, hbGY(q, x, z)); return y; };
    const hbTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    // 地板：一块矩形，伸出土台的地方往里收（贴着土台的轮廓）
    const hbFloor = (x0, x1, z0, z1, mat, ppu) => {
      const s = new THREE.Shape(), pts = [], k = 0.95, push = (x, z) => { const r = Math.hypot(x / GO.rx, z / GO.rz); if (r > k) { x *= k / r; z *= k / r; } pts.push([x, z]); };
      const N = 40; for (let i = 0; i < N; i++) push(x0 + ((x1 - x0) * i) / N, z0); for (let i = 0; i < N; i++) push(x1, z0 + ((z1 - z0) * i) / N); for (let i = 0; i < N; i++) push(x1 - ((x1 - x0) * i) / N, z1); for (let i = 0; i < N; i++) push(x0, z1 - ((z1 - z0) * i) / N);
      pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z));
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) * ppu, -p.getZ(i) * ppu); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(geo, mat); m.position.y = FLR + 0.0008; m.receiveShadow = true; hbOff(m); return m;
    };
    // 一面墙，可以开一个窗洞（x0 … x1 宽，y0 … y1 高）
    const hbSlab = (g, mat, x, y, z, w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), mat, g, x, y, z);          // 墙用真尺寸的几何体（不靠缩放）
    const hbWall = (g, mat, xa, xb, z, h, hole) => {
      const t = 0.012;
      if (!hole) { hbSlab(g, mat, (xa + xb) / 2, FLR + h / 2, z, xb - xa, h, t); return; }
      const [x0, x1, y0, y1] = hole;
      hbSlab(g, mat, (xa + x0) / 2, FLR + h / 2, z, x0 - xa, h, t); hbSlab(g, mat, (x1 + xb) / 2, FLR + h / 2, z, xb - x1, h, t);
      hbSlab(g, mat, (x0 + x1) / 2, FLR + y0 / 2, z, x1 - x0, y0, t); hbSlab(g, mat, (x0 + x1) / 2, FLR + (y1 + h) / 2, z, x1 - x0, h - y1, t);
    };
    const hbSideWall = (g, mat, x, za, zb, h) => hbSlab(g, mat, x, FLR + h / 2, (za + zb) / 2, 0.012, h, zb - za);

    // ═════ 人 ═════
    const hbPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.top ?? 0x3c4a5e, 0.85), arm = o.sleeve != null ? mk(o.sleeve, 0.85) : top, legs = mk(o.legs ?? 0x4a4a52, 0.85), shoe = mk(o.shoe ?? 0x3a3028, 0.6);
      const P = body(H, { thigh: legs, shin: o.shin != null ? mk(o.shin, 0.7) : legs, foot: shoe, torso: top, upper: arm, fore: o.fore != null ? mk(o.fore, 0.62) : arm, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, o.child ? 1.04 : 1);
      if (o.short !== false) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.braid) for (let i = 0; i < 7; i++) { const b = mesh(new THREE.SphereGeometry(0.015 * H * (1 - i * 0.07), 10, 8), hair, P.head, 0, -0.01 * H - i * 0.027 * H, -0.058 * H - Math.sin(i * 0.5) * 0.008 * H); b.scale.set(1, 1.3, 0.9); }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.bun) mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, 0, 0.045 * H, -0.05 * H);
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.012 * H, -0.01 * H); b.scale.set(0.65, 1.3, 1.1); }
      if (o.glasses) { const gm = mk(0x141414, 0.4); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.0128 * H, 0.0024 * H, 6, 18), gm, P.head, s * 0.0205 * H, 0.008 * H, 0.0585 * H); r.rotation.y = s * 0.12; } mesh(new THREE.BoxGeometry(0.012 * H, 0.0022 * H, 0.002 * H), gm, P.head, 0, 0.01 * H, 0.0605 * H); }
      if (o.collar) { const c = mesh(new THREE.TorusGeometry(0.024 * H, 0.008 * H, 6, 14), mk(o.collar, 0.85), P.spine, 0, 0.318 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.tie) { const tm = mk(o.tie, 0.6); const t = mesh(new THREE.BoxGeometry(0.014 * H, 0.12 * H, 0.004 * H), tm, P.spine, 0, 0.24 * H, 0.05 * H); t.rotation.x = -0.12; const sh = mesh(new THREE.BoxGeometry(0.05 * H, 0.09 * H, 0.003 * H), mk(0xf4f1ea, 0.85), P.spine, 0, 0.262 * H, 0.046 * H); sh.rotation.x = -0.12; }
      if (o.hood) { const h = mesh(new THREE.TorusGeometry(0.034 * H, 0.014 * H, 6, 16), top, P.spine, 0, 0.31 * H, -0.012 * H); h.rotation.x = Math.PI / 2 - 0.4; }
      if (o.long) { const b = mesh(new THREE.SphereGeometry(0.05 * H, 12, 10), hair, P.head, 0, -0.03 * H, -0.035 * H); b.scale.set(1.15, 1.5, 0.7); }
      if (o.phones) { const pm = mk(0x2a2a30, 0.5), cup = mk(LESSON_ACCENT, 0.55); P.phonesG = joint(P.head); const band = mesh(new THREE.TorusGeometry(0.064 * H, 0.008 * H, 6, 20, Math.PI), pm, P.phonesG, 0, 0.0 * H, 0); band.rotation.y = 0; for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.022 * H, 0.022 * H, 0.016 * H, 14), cup, P.phonesG, s * 0.062 * H, -0.004 * H, 0); c.rotation.z = Math.PI / 2; } P.phonesG.visible = false; }
      for (const m of mats) m.userData.inkFg = true;
      P.size = new THREE.Group(); while (P.root.children.length) P.size.add(P.root.children[0]); P.root.add(P.size); P.sc = 1;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.op = 1;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const hbPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(hbV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(hbV(L[0], 0, L[1])); return out; };
    const hbGo = (F, pts, dur, d = 0, o = {}) => { const P = hbPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const hbStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = hbH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const hbTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const hbIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const hbOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const hbPut = (F, x, z, face, d = 0) => { hbStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) hbIn(F, d); };
    const hbOpacity = (F, k) => { F.op = k; for (const m of F.mats) { const tr = k < 0.999; if (m.transparent !== tr && m !== F.faceM) { m.transparent = tr; m.needsUpdate = true; } if (m !== F.faceM) { m.opacity = k; m.depthWrite = !tr; } } if (F.faceM) F.faceM.opacity = k; };
    // 东西长出来、收起来（不在一帧里出现或消失）
    const hbShow = (o, d = 0, s1 = 1) => { o.visible = true; if (!SX.tw.has(o)) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const hbHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const hbNow = (o, on, s1 = 1) => { SX.tw.delete(o); o.visible = on; o.scale.setScalar(on ? s1 : 0.001); };
    const hbHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const hbPlace = (o, x, y, z, ry = 0) => { TH.add(o); o.position.set(x, y, z); o.rotation.set(0, ry, 0); };

    // ═════ 1 傍晚的屋子和小院 ═════
    const HOME = { chair: { x: -0.31, z: -0.1 }, lamp: { x: -0.4, z: -0.17 }, cab: { x: -0.12, z: -0.18 }, cush: { x: -0.13, z: -0.075 }, bench: { x: -0.4, z: 0.03 },
      tennis: { x: 0.33, z: 0.0 }, rwall: { x: 0.47, z: 0.0 }, mat: { x: 0.15, z: 0.11 }, easel: { x: 0.1, z: -0.14 }, table: { x: 0.24, z: -0.18 }, clock: { x: -0.22, y: 0.15 } };
    const SEAT1 = FLR + 0.04;
    const hbPlankTex = () => hbTex(256, 256, (x, w, h) => { const r = hbRand(3); for (let j = 0; j < 8; j++) { const v = 150 + Math.floor(r() * 30); x.fillStyle = `rgb(${v + 30},${v},${v - 40})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(70,45,25,0.45)'; x.fillRect(0, j * 32, w, 2); const cut = Math.floor(r() * w); x.fillRect(cut, j * 32, 2, 32); } }, 1, 1);
    const hbHome = () => {
      const g = new THREE.Group();
      g.add(hbGround((c, x, y, z) => { c.setRGB(0.5, 0.6, 0.4); c.offsetHSL(0, 0, 0.035 * Math.sin(x * 37 + z * 29) * Math.sin(z * 53)); if (x < 0.0) c.setRGB(0.66, 0.55, 0.42); if (y < FLR * 0.5) c.setRGB(0.74, 0.74, 0.68); }));
      g.add(hbFloor(-0.6, 0.0, -0.21, 0.36, envM(0xffffff, 0.9, { map: hbPlankTex() }), 7));
      const wall = envM(0xe6d8c0, 0.9), trim = envM(0x9a7a5a, 0.8);
      hbWall(g, wall, -0.44, 0.006, -0.205, 0.19); hbSideWall(g, wall, 0.0, -0.205, -0.1, 0.19); hbBox(g, trim, -0.217, FLR + 0.006, -0.197, 0.45, 0.012, 0.006);
      // 扶手椅、落地灯、矮柜、坐垫、门口的长凳
      { const ch = joint(g, HOME.chair.x, 0, HOME.chair.z), cm = envM(0x5e7c84, 0.9); ch.rotation.y = 0.3; hbBox(ch, cm, 0, FLR + 0.02, 0, 0.062, 0.04, 0.06); hbBox(ch, cm, 0, FLR + 0.06, -0.026, 0.062, 0.08, 0.014); for (const s of [-1, 1]) hbBox(ch, cm, s * 0.034, FLR + 0.036, 0, 0.012, 0.03, 0.062); }
      { const L = joint(g, HOME.lamp.x, 0, HOME.lamp.z), dk = envM(0x3a3632, 0.6); mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.13, 6), dk, L, 0, FLR + 0.065, 0); mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.003, 14), dk, L, 0, FLR + 0.0015, 0);
        SX.shadeM = hbInk(M(0xf1dcae, 0.7)); SX.shadeM.emissive = C(0xffb860); SX.shadeM.emissiveIntensity = 0.3; mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.026, 16, 1, true), SX.shadeM, L, 0, FLR + 0.135, 0).material.side = THREE.DoubleSide;
        SX.lampHalo = glowHalo(0.06, 0xffc070, 0.25); SX.lampHalo.position.set(0, FLR + 0.13, 0); L.add(SX.lampHalo); SX.lampPool = glowPool(0.14, 0xffb860, 0.12); SX.lampPool.position.set(0.06, FLR + 0.0016, 0.05); L.add(SX.lampPool); }
      { const cb = joint(g, HOME.cab.x, 0, HOME.cab.z), wd = envM(0x8a6448, 0.8); hbBox(cb, wd, 0, FLR + 0.02, 0, 0.1, 0.04, 0.034);
        const pl = (SX.player = joint(cb, -0.018, FLR + 0.04, 0.0)); const pm = hbInk(M(0x6a4a38, 0.7)); hbBox(pl, pm, 0, 0.003, 0, 0.044, 0.006, 0.032);
        SX.disc = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.002, 24), hbInk(M(0x1c1a1c, 0.35)), pl, -0.004, 0.007, 0); mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.0025, 12), hbInk(M(LESSON_ACCENT, 0.6)), SX.disc, 0, 0.0006, 0);
        const arm = mesh(new THREE.BoxGeometry(0.002, 0.002, 0.02), hbInk(M(0xc9c4b8, 0.4)), pl, 0.015, 0.009, 0.002); arm.rotation.y = 0.5; hbPick(pl); }
      { const cu = mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.012, 16), envM(0xb4544a, 0.9), g, HOME.cush.x, FLR + 0.006, HOME.cush.z); cu.scale.z = 0.8; }
      { const b = joint(g, HOME.bench.x, 0, HOME.bench.z), wd = envM(0x7d644c, 0.8); b.rotation.y = 1.4; hbBox(b, wd, 0, FLR + 0.022, 0, 0.07, 0.005, 0.026); for (const s of [-1, 1]) hbBox(b, wd, s * 0.03, FLR + 0.011, 0, 0.005, 0.022, 0.024); }
      // 墙上的钟：时针、分针能转
      { const k = joint(g, HOME.clock.x, FLR + HOME.clock.y, -0.197), fm = hbInk(M(0xf4efe4, 0.7)), rim = hbInk(M(0x4a3a30, 0.6)), hm = hbInk(M(0x1e1a18, 0.5));
        const face = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 28), fm, k, 0, 0, 0.002); face.rotation.x = Math.PI / 2; const r = mesh(new THREE.TorusGeometry(0.02, 0.0022, 6, 28), rim, k, 0, 0, 0.004); void r;
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; hbBox(k, hm, Math.sin(a) * 0.016, Math.cos(a) * 0.016, 0.0045, 0.0014, i % 3 ? 0.002 : 0.004, 0.001).rotation.z = -a; }
        SX.hourH = joint(k, 0, 0, 0.0055); SX.minH = joint(k, 0, 0, 0.006); hbBox(SX.hourH, hm, 0, 0.005, 0, 0.0022, 0.01, 0.001); hbBox(SX.minH, hm, 0, 0.007, 0, 0.0016, 0.015, 0.001); SX.clock = k; hbPick(k); }
      // 院子：后面一道矮木栅栏，右边一面练球墙，栅栏外几座小山和落日
      { const parts = [], wd = C(0x9a8064); for (let x = 0.02; x < 0.42; x += 0.016) parts.push([BOX, hbMx(x, FLR + 0.025, -0.215, 0, 0, 0, 0.006, 0.05, 0.004), wd]); parts.push([BOX, hbMx(0.22, FLR + 0.035, -0.212, 0, 0, 0, 0.41, 0.005, 0.003), wd], [BOX, hbMx(0.22, FLR + 0.015, -0.212, 0, 0, 0, 0.41, 0.005, 0.003), wd]);
        const f = new THREE.Mesh(hbMerge(parts), envM(0xffffff, 0.85, { vertexColors: true })); f.castShadow = true; g.add(f); }
      { const bw = joint(g, HOME.rwall.x, 0, HOME.rwall.z), bm = envM(0xa86a52, 0.9); hbBox(bw, bm, 0, FLR + 0.045, 0, 0.014, 0.09, 0.13); hbBox(bw, envM(0xd9cfc0, 0.9), -0.0075, FLR + 0.06, 0, 0.001, 0.003, 0.12); }
      { const hill = (x, z, r, h, col) => { const m = mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), envM(col, 0.95), g, x, FLR - 0.002, z); m.scale.set(r, h, r * 0.45); m.castShadow = false; return m; };
        SX.hills = [hill(0.12, -0.29, 0.09, 0.045, 0x8d9f88), hill(0.27, -0.29, 0.1, 0.06, 0x7f9585), hill(0.4, -0.235, 0.06, 0.035, 0x93a48c)]; for (const h of SX.hills) h.raycast = THREE.Mesh.prototype.raycast;
        SX.sun = new THREE.Mesh(new THREE.SphereGeometry(0.017, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffa25a, toneMapped: false })); SX.sun.position.set(0.2, FLR + 0.08, -0.3); hbOff(SX.sun); g.add(SX.sun);
        SX.sunHalo = glowHalo(0.07, 0xffa060, 0.6); SX.sunHalo.position.copy(SX.sun.position); g.add(SX.sunHalo); }
      // 小圆桌和花瓶（object）
      { const t = joint(g, HOME.table.x, 0, HOME.table.z), wd = envM(0xe8e2d6, 0.8); mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.003, 18), wd, t, 0, FLR + 0.04, 0); mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.04, 6), wd, t, 0, FLR + 0.02, 0);
        const v = (SX.vase = joint(t, 0, FLR + 0.0415, 0)); mesh(lathe([[0.001, 0], [0.008, 0.002], [0.01, 0.01], [0.006, 0.02], [0.004, 0.024], [0.005, 0.027]], 16), hbInk(M(0x3f6f9a, 0.4)), v);
        const st = hbInk(M(0x6f8a52, 0.8)); [[0, 0.045, 0xf6f1e4], [0.008, 0.04, 0xf2c64a], [-0.007, 0.041, 0xe98a6a]].forEach(([x, y, c]) => { const s = mesh(new THREE.CylinderGeometry(0.0008, 0.0008, y - 0.02, 4), st, v, x * 0.5, 0.02 + (y - 0.02) / 2, 0); s.rotation.z = -x * 6; const f = mesh(new THREE.SphereGeometry(0.0055, 10, 8), hbInk(M(c, 0.7)), v, x, y, 0); f.scale.y = 0.6; });
        hbPick(v); }
      return g;
    };
    // 晚霞风景画（画布上的那张）：远山、落日、近处小桌上的花瓶
    const hbSunsetTex = () => canvasTex(320, 228, (x, w, h) => {
      const sky = x.createLinearGradient(0, 0, 0, h * 0.7); sky.addColorStop(0, '#4f5f8a'); sky.addColorStop(0.5, '#e9875a'); sky.addColorStop(1, '#f7c377'); x.fillStyle = sky; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffe2a0'; x.beginPath(); x.arc(w * 0.42, h * 0.56, 22, 0, 7); x.fill();
      x.fillStyle = '#6f7d74'; x.beginPath(); x.moveTo(0, h * 0.68); x.quadraticCurveTo(w * 0.25, h * 0.42, w * 0.5, h * 0.62); x.quadraticCurveTo(w * 0.72, h * 0.38, w, h * 0.6); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.fillStyle = '#4f6052'; x.beginPath(); x.moveTo(0, h * 0.8); x.quadraticCurveTo(w * 0.4, h * 0.66, w, h * 0.78); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.fillStyle = '#3f6f9a'; x.beginPath(); x.moveTo(w * 0.76, h * 0.95); x.quadraticCurveTo(w * 0.7, h * 0.76, w * 0.79, h * 0.66); x.lineTo(w * 0.83, h * 0.66); x.quadraticCurveTo(w * 0.92, h * 0.76, w * 0.86, h * 0.95); x.fill();
      for (const [dx, dy, c] of [[0, -0.1, '#f6f1e4'], [0.04, -0.07, '#f2c64a'], [-0.035, -0.06, '#e98a6a']]) { x.fillStyle = c; x.beginPath(); x.arc(w * (0.81 + dx), h * (0.66 + dy), 7, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 3; for (let i = 0; i < 40; i++) { const yy = Math.random() * h * 0.6; x.beginPath(); x.moveTo(Math.random() * w, yy); x.lineTo(Math.random() * w, yy + 2); x.stroke(); }
    });
    const hbEasel = () => {
      const g = new THREE.Group(), wd = hbInk(M(0x8a6a48, 0.8));
      for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(0.003, 0.1, 0.003), wd, g, s * 0.022, 0.05, 0.004); l.rotation.z = -s * 0.18; } const bk = mesh(new THREE.BoxGeometry(0.003, 0.095, 0.003), wd, g, 0, 0.046, -0.02); bk.rotation.x = 0.4; hbBox(g, wd, 0, 0.044, 0.007, 0.07, 0.004, 0.008);
      const cv = (SX.canvasG = joint(g, 0, 0.074, 0.006)); cv.rotation.x = -0.12;
      SX.canvasM = hbInk(M(0xf6f2ea, 0.85)); hbBox(cv, SX.canvasM, 0, 0, 0, 0.076, 0.054, 0.003);
      SX.paintM = hbKeep(new THREE.MeshStandardMaterial({ map: hbSunsetTex(), roughness: 0.85, transparent: true, opacity: 0, depthWrite: false })); SX.paintM.emissiveMap = SX.paintM.map; SX.paintM.emissive = C(0xffffff); SX.paintM.emissiveIntensity = 0; SX.paintM.userData.base = C(0xffffff);
      SX.paint = mesh(new THREE.PlaneGeometry(0.072, 0.05), SX.paintM, cv, 0, 0, 0.0017); SX.paint.userData.noOutline = true; SX.paint.castShadow = false;
      SX.canvasParts = [cv.children[0], SX.paint];
      hbPick(g); return g;
    };
    // 爱好的东西：一本书（扶手椅上）、一副耳机（矮柜上）、网球拍和球（练球墙边）、瑜伽垫（草地上）
    const hbBook = (col) => { const g = new THREE.Group(), cv = hbInk(M(col, 0.8)), pg = hbInk(M(0xf2eee2, 0.85)); for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.012, 0.0012, 0.016), cv, g, s * 0.0062, 0, 0); c.rotation.z = -s * 0.22; const p = mesh(new THREE.BoxGeometry(0.0112, 0.0018, 0.0148), pg, g, s * 0.006, 0.0012, 0); p.rotation.z = -s * 0.22; } hbPick(g); return g; };
    const hbRacket = () => { const g = new THREE.Group(), fm = hbInk(M(0x2f5f8a, 0.5)), st = hbInk(M(0xe9e4d6, 0.8)); const r = mesh(new THREE.TorusGeometry(0.009, 0.0013, 6, 20), fm, g, 0, 0.022, 0); r.scale.y = 1.25; const n = mesh(new THREE.CircleGeometry(0.0085, 16), st, g, 0, 0.022, 0); n.scale.y = 1.25; n.material.side = THREE.DoubleSide; n.userData.noOutline = true; mesh(new THREE.CylinderGeometry(0.0012, 0.0014, 0.012, 6), hbInk(M(0x2a2a2a, 0.6)), g, 0, 0.006, 0); hbPick(g); return g; };
    const hbBall = () => { const b = mesh(new THREE.SphereGeometry(0.0032, 10, 8), hbInk(M(0xd9e44a, 0.6)), TH); b.raycast = THREE.Mesh.prototype.raycast; b.visible = false; return b; };
    const hbMat = () => { const m = mesh(new THREE.BoxGeometry(0.05, 0.0012, 0.11), hbInk(M(0x8a5a9a, 0.85)), TH); m.raycast = THREE.Mesh.prototype.raycast; m.visible = false; return m; };
    const hbBag = (kind) => { const g = new THREE.Group(); if (kind === 'work') { const m = hbInk(M(0x5a3a2a, 0.6)); hbBox(g, m, 0, 0.011, 0, 0.03, 0.022, 0.008); const h = mesh(new THREE.TorusGeometry(0.005, 0.0012, 6, 12, Math.PI), m, g, 0, 0.022, 0); void h; } else { const m = hbInk(M(0x3f6a8a, 0.8)), f = hbInk(M(0xd9b44a, 0.7)); hbBox(g, m, 0, 0.016, 0, 0.026, 0.032, 0.012); hbBox(g, f, 0, 0.01, 0.0065, 0.018, 0.012, 0.002); } hbPick(g); g.visible = false; TH.add(g); return g; };

    // ═════ 2 意大利 Luca 的房间 ═════
    const ROOM2 = { desk: { x: 0.03, z: -0.1 }, chair: { x: 0.03, z: -0.158 }, bean: { x: -0.15, z: -0.05 }, book: { x: -0.125, z: 0.025 } };
    const DESKY = FLR + 0.05, SEAT2 = FLR + 0.038;
    const ISL = [{ x: -0.33, z: -0.15, flag: 'jp', rug: 0xd8c6b6 }, { x: 0.33, z: -0.15, flag: 'br', rug: 0xc4d2c0 }, { x: -0.31, z: 0.04, flag: 'fr', rug: 0xc6cad8 }, { x: 0.31, z: 0.04, flag: 'ng', rug: 0xd6cfae }];          // 几国学生的小桌往里收，台面不铺那么开，人大一点
    const hbTileTex = () => hbTex(256, 256, (x, w, h) => { const r = hbRand(11); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = Math.floor(r() * 18); x.fillStyle = `rgb(${190 + v},${112 + v},${78 + v})`; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(120,70,45,0.6)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
    const hbScreenTex = (kind) => canvasTex(160, 280, (x, w, h) => {          // 手机屏：同一个 app（强调色的顶栏、一个意大利语学习 app）
      x.fillStyle = '#1d1d22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f7f3ec'; x.fillRect(8, 8, w - 16, h - 16);
      if (kind === 'blank') return;
      if (kind === 'code') { x.fillStyle = '#26303a'; x.fillRect(8, 8, w - 16, h - 16); const cs = ['#e9a85a', '#8fc0e0', '#b5d98a', '#e0e0e0']; for (let i = 0; i < 16; i++) { x.fillStyle = cs[i % 4]; x.fillRect(18 + (i % 3) * 10, 22 + i * 15, 40 + ((i * 37) % 70), 6); } return; }
      x.fillStyle = '#d9452b'; x.fillRect(8, 8, w - 16, 46); x.fillStyle = '#fff'; x.font = 'bold 26px Georgia, serif'; x.textAlign = 'center'; x.fillText('Ciao!', w / 2, 41);
      if (kind === 'app') { for (let i = 0; i < 3; i++) { x.fillStyle = ['#f0c9bd', '#cfe0c6', '#c9d6ec'][i]; x.beginPath(); x.arc(42, 92 + i * 60, 18, 0, 7); x.fill(); x.fillStyle = '#c8c2b8'; x.fillRect(70, 84 + i * 60, 62, 7); x.fillRect(70, 98 + i * 60, 44, 6); } return; }
      if (kind === 'chat') { x.fillStyle = '#e8e2d8'; x.fillRect(18, 80, 100, 40); x.fillStyle = '#d9452b'; x.fillRect(42, 140, 100, 40); x.font = 'bold 20px Georgia, serif'; x.textAlign = 'left'; x.fillStyle = '#333'; x.fillText('Ciao!', 34, 107); x.fillStyle = '#fff'; x.fillText('Come stai?', 48, 167); x.fillStyle = '#e8e2d8'; x.fillRect(18, 200, 80, 34); x.fillStyle = '#333'; x.fillText('Bene!', 30, 224); }
    });
    const hbScreenMat = (tex) => { const m = hbKeep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); m.emissiveMap = tex; m.emissive = C(0xffffff); m.emissiveIntensity = 0.35; m.userData.base = C(0xffffff); return m; };
    const hbPhone = (tex) => { const g = new THREE.Group(); hbBox(g, hbInk(M(0x222226, 0.4)), 0, 0, 0, 0.018, 0.032, 0.0025); const m = hbScreenMat(tex); const s = mesh(new THREE.PlaneGeometry(0.0165, 0.029), m, g, 0, 0, 0.0014); s.userData.noOutline = true; g.userData.scr = s; g.userData.scrM = m; hbPick(g); return g; };
    const hbFlagTex = (k) => canvasTex(90, 60, (x, w, h) => {
      if (k === 'jp') { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#bc002d'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.3, 0, 7); x.fill(); }
      else if (k === 'fr') { ['#002654', '#ffffff', '#ce1126'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }); }
      else if (k === 'ng') { ['#008751', '#ffffff', '#008751'].forEach((c, i) => { x.fillStyle = c; x.fillRect((i * w) / 3, 0, w / 3 + 1, h); }); }
      else { x.fillStyle = '#009c3b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffdf00'; x.beginPath(); x.moveTo(w * 0.08, h / 2); x.lineTo(w / 2, h * 0.1); x.lineTo(w * 0.92, h / 2); x.lineTo(w / 2, h * 0.9); x.fill(); x.fillStyle = '#002776'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.24, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2 + 3, h * 0.78, h * 0.36, Math.PI * 1.2, Math.PI * 1.72); x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2);
    });
    const hbRoom2 = () => {
      const g = new THREE.Group();
      g.add(hbGround((c, x, y, z) => { c.setRGB(0.78, 0.74, 0.66); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 31 + z * 23)); if (y < FLR * 0.5) c.setRGB(0.8, 0.78, 0.72); }));
      g.add(hbFloor(-0.22, 0.22, -0.21, 0.1, envM(0xffffff, 0.9, { map: hbTileTex() }), 9));
      const wall = envM(0xead9bc, 0.9);
      hbWall(g, wall, -0.22, 0.22, -0.205, 0.11); hbSideWall(g, wall, -0.22, -0.205, -0.06, 0.11);          // 矮墙：窗外的小城从墙头上看得见
      // 窗外：红瓦屋顶和一座钟楼
      { const parts = [], walls = [0xdca57a, 0xe8c99a, 0xc98f6a, 0xe2b98a, 0xd6a07a], roof = C(0xb4553a); let n = 0;
        for (const [x, z, w, h, d] of [[-0.2, -0.25, 0.1, 0.13, 0.05], [-0.09, -0.27, 0.1, 0.16, 0.05], [0.02, -0.25, 0.09, 0.125, 0.05], [0.13, -0.27, 0.11, 0.15, 0.05], [0.24, -0.24, 0.08, 0.13, 0.05]]) {
          parts.push([BOX, hbMx(x, FLR + h / 2, z, 0, 0, 0, w, h, d), C(walls[n++ % walls.length])]); const rg = new THREE.ConeGeometry(0.71, 0.4, 4); rg.rotateY(Math.PI / 4); parts.push([rg, hbMx(x, FLR + h + 0.012, z, 0, 0, 0, w * 1.1, 0.06, d * 1.2), roof]); }
        parts.push([BOX, hbMx(0.07, FLR + 0.12, -0.295, 0, 0, 0, 0.034, 0.24, 0.034), C(0xd8b48a)]); const sp = new THREE.ConeGeometry(0.71, 1, 4); sp.rotateY(Math.PI / 4); parts.push([sp, hbMx(0.07, FLR + 0.262, -0.295, 0, 0, 0, 0.04, 0.045, 0.04), roof]);
        for (const s of [-1, 1]) parts.push([BOX, hbMx(0.07 + s * 0.0085, FLR + 0.212, -0.2778, 0, 0, 0, 0.007, 0.02, 0.002), C(0x5a4636)]);
        const m = new THREE.Mesh(hbMerge(parts), envM(0xffffff, 0.9, { vertexColors: true })); m.castShadow = true; g.add(m); }
      SX.winPool = glowPool(0.12, 0xffd79a, 0.18); SX.winPool.position.set(-0.03, FLR + 0.0016, -0.08); SX.winPool.scale.set(1.6, 0.8, 1); g.add(SX.winPool);
      // 书桌、椅子、豆袋沙发
      { const wd = envM(0x9a7452, 0.8); hbBox(g, wd, ROOM2.desk.x, DESKY - 0.0025, ROOM2.desk.z, 0.17, 0.005, 0.06); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hbBox(g, wd, ROOM2.desk.x + sx * 0.08, FLR + 0.024, ROOM2.desk.z + sz * 0.026, 0.004, 0.048, 0.004);
        const cm = envM(0x5a4a3c, 0.8); hbBox(g, cm, ROOM2.chair.x, SEAT2 - 0.002, ROOM2.chair.z, 0.04, 0.004, 0.036); hbBox(g, cm, ROOM2.chair.x, SEAT2 + 0.03, ROOM2.chair.z - 0.019, 0.04, 0.06, 0.004); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hbBox(g, cm, ROOM2.chair.x + sx * 0.017, FLR + 0.018, ROOM2.chair.z + sz * 0.015, 0.003, 0.036, 0.003);
        const bb = mesh(new THREE.SphereGeometry(0.035, 16, 12), envM(0x7a8a5a, 0.95), g, ROOM2.bean.x, FLR + 0.012, ROOM2.bean.z); bb.scale.set(1, 0.55, 0.9); }
      // 桌上：画具（调色盘、一张小画）、故事本和笔、电脑、手机支架
      { const art = (SX.art = joint(g, ROOM2.desk.x - 0.05, DESKY, ROOM2.desk.z + 0.008)); const pal = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.0015, 16), hbInk(M(0xc9a26a, 0.7)), art, 0, 0.001, 0.008); pal.scale.z = 0.7;
        [0xd9452b, 0x3f6f9a, 0xe9c650, 0x5f8f4a].forEach((c, i) => mesh(new THREE.SphereGeometry(0.0022, 8, 6), hbInk(M(c, 0.6)), art, -0.006 + i * 0.004, 0.0022, 0.006 + (i % 2) * 0.004).scale.y = 0.5);
        const cv = hbBox(art, hbInk(M(0xf4efe6, 0.8)), 0.006, 0.014, -0.01, 0.026, 0.026, 0.002); cv.rotation.x = -0.25; const pic = hbBox(art, hbInk(M(0x8fb0c8, 0.8)), 0.006, 0.014, -0.0088, 0.02, 0.012, 0.0005); pic.rotation.x = -0.25; hbPick(art);
        const st = (SX.story = joint(g, ROOM2.desk.x - 0.012, DESKY, ROOM2.desk.z + 0.012)); hbBox(st, hbInk(M(0x8a3a3a, 0.8)), 0, 0.002, 0, 0.022, 0.003, 0.028); hbBox(st, hbInk(M(0xf2eee2, 0.85)), 0.001, 0.0038, 0, 0.019, 0.0008, 0.025); const pen = hbBox(st, hbInk(M(0x2a2a30, 0.5)), 0.006, 0.0048, 0.002, 0.002, 0.002, 0.024); pen.rotation.y = 0.4; hbPick(st);
        const lp = (SX.laptop = joint(g, ROOM2.desk.x + 0.045, DESKY, ROOM2.desk.z - 0.004)); lp.rotation.y = Math.PI; const lm = hbInk(M(0x8f949a, 0.4)); hbBox(lp, lm, 0, 0.0015, 0, 0.04, 0.003, 0.026);
        SX.lid = joint(lp, 0, 0.003, -0.013); hbBox(SX.lid, lm, 0, 0.0, 0.013, 0.04, 0.002, 0.026); const lsc = mesh(new THREE.PlaneGeometry(0.036, 0.022), hbScreenMat(hbScreenTex('code')), SX.lid, 0, -0.0012, 0.013); lsc.rotation.x = Math.PI / 2; lsc.userData.noOutline = true; SX.lid.rotation.x = 0; SX.lidK = 0; hbPick(lp);
        const ps = (SX.stand = joint(g, ROOM2.desk.x + 0.005, DESKY, ROOM2.desk.z + 0.018)); hbBox(ps, hbInk(M(0x3a3a3e, 0.5)), 0, 0.002, 0, 0.016, 0.004, 0.01);
        SX.lphone = hbPhone(SX.scrTex.blank); hbHold(SX.lphone, ps, 0, 0.019, -0.001, -0.2, 0, 0); SX.lphone.scale.setScalar(1.3); }
      return g;
    };
    const hbIsland = (I, i) => {          // 世界各地一个学生的小角落：一块圆地毯、一张小桌、桌上的国旗和手机支架（手机斜对着镜头，学生站在屏幕前）
      const g = new THREE.Group(), s = Math.sign(I.x), ry = Math.atan2(s * 0.75, 0.66);
      const rug = mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.003, 28), envM(I.rug, 0.95), g, 0, FLR + 0.0015, 0); rug.scale.z = 0.8; rug.raycast = THREE.Mesh.prototype.raycast; SX.rugs.push(rug);
      const d = joint(g, 0, 0, -0.012); d.rotation.y = ry; const wd = envM(0x8a6a50, 0.8); hbBox(d, wd, 0, FLR + 0.045, 0, 0.058, 0.004, 0.032); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hbBox(d, wd, sx * 0.025, FLR + 0.022, sz * 0.013, 0.003, 0.044, 0.003);
      const fl = joint(d, -0.021, FLR + 0.047, -0.008); mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.03, 4), hbInk(M(0x6a6a6a, 0.4)), fl, 0, 0.015, 0); const fm = hbKeep(new THREE.MeshStandardMaterial({ map: hbFlagTex(I.flag), roughness: 0.8, side: THREE.DoubleSide })); fm.userData.base = C(0xffffff); const f = mesh(new THREE.PlaneGeometry(0.018, 0.012), fm, fl, 0.009, 0.024, 0); f.userData.noOutline = true; mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 10), hbInk(M(0x6a6a6a, 0.4)), fl, 0, 0.001, 0);
      const ps = joint(d, 0.008, FLR + 0.047, 0.002); hbBox(ps, hbInk(M(0x3a3a3e, 0.5)), 0, 0.002, 0, 0.014, 0.004, 0.009); const ph = hbPhone(SX.scrTex.app); hbHold(ph, ps, 0, 0.017, 0, -0.2, 0, 0); ph.scale.setScalar(1.15); SX.sphones.push(ph); void f;
      SX.islDesk.push(...d.children.filter((m) => m.isMesh)); return g;
    };
    // 立体书：两页上各站着人——右页两个商人，左页（更早的）他们当初做程序员的样子
    const hbPopBook = () => {
      const g = new THREE.Group(), cv = hbInk(M(0x3f5a7a, 0.8)), pg = hbInk(M(0xf4efe4, 0.85));
      for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(0.05, 0.002, 0.06), cv, g, s * 0.026, 0.001, 0); c.rotation.z = -s * 0.06; const p = mesh(new THREE.BoxGeometry(0.047, 0.002, 0.056), pg, g, s * 0.025, 0.003, 0); p.rotation.z = -s * 0.06; }
      hbPick(g); g.visible = false; TH.add(g); return g;
    };

    // ═════ 3 印度 Maya 的卧室 ═════
    const ROOM3 = { bed: { x: 0.24, z: -0.11 }, desk: { x: -0.3, z: -0.16 }, card: { x: -0.03, y: 0.11 }, shelfY: 0.11 };
    const WALLZ = -0.199;
    const hbRugTex = () => hbTex(256, 160, (x, w, h) => { const cs = ['#b8452e', '#e0a23a', '#7a2f3a', '#f2dcb0', '#2f5a6a']; for (let i = 0; i < 10; i++) { x.fillStyle = cs[i % cs.length]; x.fillRect(0, i * 16, w, 16); } x.fillStyle = 'rgba(242,220,176,0.9)'; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 16, 72); x.lineTo(i * 16 + 8, 80); x.lineTo(i * 16, 88); x.lineTo(i * 16 - 8, 80); x.fill(); } x.strokeStyle = '#5a2a20'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); });
    // 明信片上的画（自己画的）：莫高窟、穹顶建筑、钟楼、湖和雪山、海边的崖
    const hbCardTex = (k) => canvasTex(240, 170, (x, w, h) => {
      x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, w, h); const P = 10, iw = w - 2 * P, ih = h - 2 * P; x.save(); x.beginPath(); x.rect(P, P, iw, ih); x.clip(); x.translate(P, P);
      if (k === 'mogao') {
        const sky = x.createLinearGradient(0, 0, 0, ih); sky.addColorStop(0, '#7fb2d8'); sky.addColorStop(1, '#cfe2ee'); x.fillStyle = sky; x.fillRect(0, 0, iw, ih);
        x.fillStyle = '#c9a26a'; x.fillRect(0, ih * 0.2, iw, ih * 0.7); x.fillStyle = '#b58a55'; for (let i = 0; i < 10; i++) x.fillRect(i * iw * 0.1, ih * 0.2 - (i % 3) * 3, iw * 0.1, 6);
        x.fillStyle = '#3a2a1e'; for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const cx = 8 + i * (iw / 14); if (Math.abs(cx - iw / 2) < 38) continue; x.fillRect(cx, ih * (0.3 + r * 0.15), 7, 9); }
        x.fillStyle = '#e8d7b0'; x.fillRect(0, ih * 0.86, iw, ih * 0.14);
        const bx = iw / 2; for (let i = 0; i < 9; i++) { const ww = 74 - i * 6, y0 = ih * 0.88 - i * 14, hh = 12; x.fillStyle = '#f1e9d8'; x.fillRect(bx - ww / 2, y0 - hh, ww, hh); x.fillStyle = '#b03a2e'; for (let c = 0; c <= 4; c++) x.fillRect(bx - ww / 2 + (c * (ww - 3)) / 4, y0 - hh, 3, hh); x.fillStyle = '#4c4f4e'; x.beginPath(); x.moveTo(bx - ww / 2 - 7, y0 - hh + 2); x.lineTo(bx + ww / 2 + 7, y0 - hh + 2); x.lineTo(bx + ww / 2 - 2, y0 - hh - 4); x.lineTo(bx - ww / 2 + 2, y0 - hh - 4); x.fill(); }
        x.fillStyle = '#4c4f4e'; x.beginPath(); x.moveTo(bx - 20, ih * 0.88 - 126); x.lineTo(bx, ih * 0.88 - 150); x.lineTo(bx + 20, ih * 0.88 - 126); x.fill(); x.fillStyle = '#d9b24a'; x.fillRect(bx - 1.5, ih * 0.88 - 160, 3, 12);
      } else if (k === 'dome') { x.fillStyle = '#9cc4dc'; x.fillRect(0, 0, iw, ih); x.fillStyle = '#efe6d2'; x.fillRect(iw * 0.25, ih * 0.5, iw * 0.5, ih * 0.4); x.beginPath(); x.arc(iw / 2, ih * 0.5, iw * 0.17, Math.PI, 0); x.fill(); x.fillStyle = '#c9b48a'; for (let i = 0; i < 5; i++) x.fillRect(iw * 0.28 + i * iw * 0.1, ih * 0.6, 6, ih * 0.3); x.fillStyle = '#6f8a52'; x.fillRect(0, ih * 0.9, iw, ih * 0.1); }
      else if (k === 'tower') { x.fillStyle = '#f2c79a'; x.fillRect(0, 0, iw, ih); x.fillStyle = '#7a6a5a'; x.fillRect(iw * 0.44, ih * 0.15, iw * 0.12, ih * 0.75); x.beginPath(); x.moveTo(iw * 0.42, ih * 0.16); x.lineTo(iw / 2, 0); x.lineTo(iw * 0.58, ih * 0.16); x.fill(); x.fillStyle = '#f7f1e2'; x.beginPath(); x.arc(iw / 2, ih * 0.3, 8, 0, 7); x.fill(); x.fillStyle = '#5a4a3a'; x.fillRect(0, ih * 0.82, iw, ih * 0.18); }
      else if (k === 'lake') { x.fillStyle = '#b9d6ea'; x.fillRect(0, 0, iw, ih); x.fillStyle = '#7f8fa8'; x.beginPath(); x.moveTo(0, ih * 0.6); x.lineTo(iw * 0.3, ih * 0.18); x.lineTo(iw * 0.55, ih * 0.6); x.lineTo(iw * 0.75, ih * 0.3); x.lineTo(iw, ih * 0.6); x.fill(); x.fillStyle = '#f8f8f8'; x.beginPath(); x.moveTo(iw * 0.24, ih * 0.27); x.lineTo(iw * 0.3, ih * 0.18); x.lineTo(iw * 0.36, ih * 0.27); x.fill(); x.fillStyle = '#5f8fb4'; x.fillRect(0, ih * 0.6, iw, ih * 0.25); x.fillStyle = '#5f7f4a'; x.fillRect(0, ih * 0.85, iw, ih * 0.15); }
      else { x.fillStyle = '#f6d6a2'; x.fillRect(0, 0, iw, ih); x.fillStyle = '#3f7fa8'; x.fillRect(0, ih * 0.55, iw, ih * 0.45); x.fillStyle = '#b8895a'; x.beginPath(); x.moveTo(iw * 0.55, ih); x.lineTo(iw * 0.62, ih * 0.3); x.lineTo(iw, ih * 0.25); x.lineTo(iw, ih); x.fill(); x.fillStyle = '#fff2c8'; x.beginPath(); x.arc(iw * 0.25, ih * 0.3, 12, 0, 7); x.fill(); }
      x.restore();
    });
    const hbCard = (k, w = 0.03) => { const m = hbKeep(new THREE.MeshStandardMaterial({ map: hbCardTex(k), roughness: 0.8 })); m.userData.base = C(0xffffff); m.emissiveMap = m.map; m.emissive = C(0xffffff); m.emissiveIntensity = 0; const g = new THREE.Group(); const c = mesh(new THREE.BoxGeometry(w, w * 0.708, 0.0012), m, g); c.raycast = THREE.Mesh.prototype.raycast; g.userData.m = m; return g; };
    const hbRoom3 = () => {
      const g = new THREE.Group();
      g.add(hbGround((c, x, y, z) => { c.setRGB(0.74, 0.62, 0.5); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 29 + z * 31)); if (y < FLR * 0.5) c.setRGB(0.8, 0.76, 0.68); }));
      { const rug = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), envM(0xffffff, 0.95, { map: hbRugTex() })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.02, FLR + 0.001, 0.0); rug.receiveShadow = true; hbOff(rug); g.add(rug); }
      SX.wall3 = []; const wall = envM(0xeec9a0, 0.9), side = envM(0xe2b98e, 0.9);
      { const n0 = g.children.length; hbWall(g, wall, -0.42, 0.37, -0.205, 0.21); hbSideWall(g, side, -0.42, -0.205, 0.05, 0.21); SX.wall3.push(...g.children.slice(n0)); }
      hbBox(g, envM(0xb0785a, 0.8), -0.025, FLR + 0.006, -0.197, 0.78, 0.012, 0.004);
      // 床（右边）、书桌和架子（左边）
      { const b = joint(g, ROOM3.bed.x, 0, ROOM3.bed.z), wd = envM(0x7a5038, 0.8); hbBox(b, wd, 0, FLR + 0.012, 0, 0.21, 0.024, 0.13); hbBox(b, wd, 0, FLR + 0.045, -0.068, 0.21, 0.09, 0.01);
        hbBox(b, envM(0xa0605a, 0.9), 0, FLR + 0.03, 0.01, 0.214, 0.014, 0.115); hbBox(b, envM(0xc8a060, 0.85), 0, FLR + 0.0302, 0.068, 0.214, 0.0144, 0.006); hbBox(b, envM(0xf2e6cc, 0.9), -0.05, FLR + 0.042, -0.045, 0.06, 0.012, 0.026); hbBox(b, envM(0xd09a6a, 0.9), 0.05, FLR + 0.042, -0.045, 0.06, 0.012, 0.026); }
      { const wd = envM(0x8a6448, 0.8); hbBox(g, wd, ROOM3.desk.x, FLR + 0.048, ROOM3.desk.z, 0.14, 0.004, 0.06); for (const sx of [-1, 1]) for (const sz of [-1, 1]) hbBox(g, wd, ROOM3.desk.x + sx * 0.065, FLR + 0.023, ROOM3.desk.z + sz * 0.026, 0.004, 0.046, 0.004);
        hbBox(g, wd, ROOM3.desk.x, FLR + ROOM3.shelfY, -0.19, 0.16, 0.004, 0.026); for (const sx of [-1, 1]) hbBox(g, wd, ROOM3.desk.x + sx * 0.06, FLR + ROOM3.shelfY - 0.008, -0.195, 0.003, 0.014, 0.014); }
      // 架上：硬币盘、邮票册、明信片盒
      { const sy = FLR + ROOM3.shelfY + 0.002;
        const co = (SX.coins = joint(g, ROOM3.desk.x - 0.05, sy, -0.188)); mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.004, 18), hbInk(M(0x6a4a3a, 0.7)), co, 0, 0.002, 0); const gold = hbInk(M(0xd9b24a, 0.35)), silv = hbInk(M(0xc8c8c8, 0.35)); for (let i = 0; i < 7; i++) { const a = i * 0.9; mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0012, 12), i % 2 ? gold : silv, co, Math.cos(a) * 0.007 * (i ? 1 : 0), 0.0046 + i * 0.0002, Math.sin(a) * 0.006 * (i ? 1 : 0)); } hbPick(co);
        const stp = (SX.stamps = joint(g, ROOM3.desk.x, sy, -0.186)); const al = hbBox(stp, hbInk(M(0x2f4f6a, 0.8)), 0, 0.017, 0.002, 0.03, 0.034, 0.005); al.rotation.x = -0.15; const scs = [0xd9452b, 0xe9c650, 0x5f8f4a, 0x3f6f9a, 0xa86ab0, 0xe98a3a]; for (let i = 0; i < 6; i++) { const s = hbBox(stp, hbInk(M(scs[i], 0.7)), -0.007 + (i % 3) * 0.007, 0.01 + Math.floor(i / 3) * 0.011, 0.0035 + Math.floor(i / 3) * 0.0028, 0.005, 0.0065, 0.0008); s.rotation.x = -0.25; } hbPick(stp);
        const bx = (SX.pcbox = joint(g, ROOM3.desk.x + 0.05, sy, -0.188)); hbBox(bx, hbInk(M(0x9a6a3a, 0.75)), 0, 0.009, 0, 0.034, 0.018, 0.022); hbBox(bx, hbInk(M(0x7a4a2a, 0.75)), 0, 0.0185, 0, 0.036, 0.003, 0.024); for (let i = 0; i < 3; i++) hbBox(bx, hbInk(M([0xf4ead2, 0xe8f0f4, 0xf6e0d6][i], 0.8)), -0.008 + i * 0.008, 0.021, -0.003 + i * 0.001, 0.02, 0.006, 0.0012); hbPick(bx); }
      // 墙正中那张：Maya 的第一张明信片（敦煌莫高窟），一颗红图钉
      { const c = (SX.dh = hbCard('mogao', 0.05)); c.position.set(ROOM3.card.x, FLR + ROOM3.card.y, WALLZ); g.add(c); SX.dhM = c.userData.m; mesh(new THREE.SphereGeometry(0.0024, 8, 6), hbInk(M(0xc8302a, 0.5)), c, 0, 0.014, 0.0015); SX.dhHalo = glowHalo(0.05, 0xffb070, 0); SX.dhHalo.position.set(0, 0, 0.01); c.add(SX.dhHalo); }
      return g;
    };
    // 莫高窟：一面土黄的崖壁，一排排窟口和栈道；正中第 96 窟外的九层楼（红柱、白壁、层层的檐，往上收分；最上面八角攒尖顶和宝瓶）
    const hbMogao = () => {
      const g = new THREE.Group(), W = 0.32, Hc = 0.19, parts = [], r = hbRand(41);
      const sand = C(0xc9a46a), sand2 = C(0xb8925a), hole = C(0x3e2c20), walk = C(0xdccbaa);
      parts.push([BOX, hbMx(0, Hc / 2, -0.02, 0, 0, 0, W, Hc, 0.04), sand]);
      for (let i = 0; i < 16; i++) { const x = -W / 2 + (i + 0.5) * (W / 16), hh = 0.006 + 0.006 * Math.sin(i * 0.9) ** 2 + r() * 0.004; parts.push([BOX, hbMx(x, Hc + hh / 2 - 0.004, -0.025, 0, 0, 0, W / 16 + 0.002, hh, 0.03), i % 3 ? sand : sand2]); }
      for (let row = 0; row < 4; row++) { const y = 0.028 + row * 0.037; parts.push([BOX, hbMx(0, y - 0.0035, 0.002, 0, 0, 0, W, 0.0025, 0.008), walk]);
        for (let i = 0; i < 15; i++) { const x = -W / 2 + 0.012 + i * (W - 0.024) / 14 + (r() - 0.5) * 0.004; if (Math.abs(x) < 0.07) continue; if (r() < 0.15) continue; parts.push([BOX, hbMx(x, y + 0.008, 0.0005, 0, 0, 0, 0.009 + r() * 0.003, 0.013 + r() * 0.004, 0.002), hole]); } }
      const cliff = new THREE.Mesh(hbMerge(parts), hbInk(M(0xffffff, 0.95, { vertexColors: true, flatShading: true }))); cliff.castShadow = true; cliff.receiveShadow = true; cliff.raycast = THREE.Mesh.prototype.raycast; g.add(cliff);
      // 九层楼：每层一段白壁红柱的楼身，上面一道出挑的檐（灰瓦，檐角上翘），往上逐层收窄
      const bp = [], red = C(0xb8392a), white = C(0xf2e8d4), tile = C(0x474c50), trim = C(0x3f7a74), gold = C(0xd9b24a); let y = 0;
      const hs = [0.034, 0.029, 0.027, 0.025, 0.024, 0.023, 0.021, 0.02, 0.019];          // 九层，往上逐层矮一点；整体比崖壁高，竖着的楼才认得出
      hs.forEach((h, i) => { const w = 0.1 - i * 0.005, d = 0.032 - i * 0.001;
        bp.push([BOX, hbMx(0, y + h / 2, d / 2, 0, 0, 0, w, h, d), white]);          // 白壁
        for (let c = 0; c <= 5; c++) bp.push([BOX, hbMx(-w / 2 + 0.002 + (c * (w - 0.004)) / 5, y + h / 2, d + 0.0008, 0, 0, 0, 0.003, h, 0.002), red]);          // 丹楹：面阔五间，六根红柱
        bp.push([BOX, hbMx(0, y + h - 0.002, d + 0.0012, 0, 0, 0, w, 0.0034, 0.0022), red]); bp.push([BOX, hbMx(0, y + 0.0012, d + 0.0012, 0, 0, 0, w, 0.0024, 0.0022), red]);          // 上下的红梁
        const ew = w + 0.024, ed = d + 0.018; bp.push([BOX, hbMx(0, y + h + 0.003, ed / 2, -0.38, 0, 0, ew, 0.0042, ed * 0.92), tile]); /* 檐：深、厚、斜得缓一点，从上往下看也是一道道深色的檐 */ bp.push([BOX, hbMx(0, y + h - 0.0005, ed - 0.002, 0, 0, 0, ew - 0.004, 0.0014, 0.002), trim]);          // 出挑的檐（灰瓦），檐下一道青绿
        for (const s2 of [-1, 1]) bp.push([BOX, hbMx(s2 * (ew / 2 - 0.002), y + h + 0.006, ed - 0.004, 0, 0, s2 * 0.75, 0.013, 0.0035, 0.004), tile]);          // 檐角上翘
        y += h + 0.004; });
      { const cone = new THREE.ConeGeometry(1, 1, 8); bp.push([cone, hbMx(0, y + 0.012, 0.012, 0, 0, 0, 0.034, 0.026, 0.026), tile]); bp.push([new THREE.SphereGeometry(1, 8, 6), hbMx(0, y + 0.028, 0.012, 0, 0, 0, 0.0035, 0.005, 0.0035), gold]); bp.push([BOX, hbMx(0, y + 0.035, 0.012, 0, 0, 0, 0.0015, 0.01, 0.0015), gold]); }
      const bld = new THREE.Mesh(hbMerge(bp), hbInk(M(0xffffff, 0.75, { vertexColors: true }))); bld.castShadow = true; bld.raycast = THREE.Mesh.prototype.raycast; g.add(bld);
      g.visible = false; TH.add(g); return g;
    };
    // 两面墙上的明信片：按离正中那张的远近分成几圈，一圈圈铺出来；每张白边里一块天、一块地（不同地方的颜色）
    const hbWallCards = () => {
      const rings = [], r = hbRand(17), skies = [0x8fb8d8, 0xf2b07a, 0xb9d6ea, 0xf6d6a2, 0x9cc4dc, 0xe8a0a0, 0xc6b8e0, 0x7fa8c8], lands = [0x6f8a52, 0xc9a26a, 0x5f8fb4, 0xb8895a, 0xd9b48a, 0x8a6a8a, 0x4f7a5a, 0xa8a8a0, 0xe0c080, 0x5a6a8a, 0xb05a4a];
      const cards = []; const cw = 0.026, chh = 0.018;
      for (let row = 0; row < 7; row++) for (let col = 0; col < 13; col++) { const x = -0.33 + col * 0.03 + (row % 2) * 0.012 + (r() - 0.5) * 0.004, y = 0.04 + row * 0.024 + (r() - 0.5) * 0.004; if (x > 0.08 && y < 0.1) continue; if (x < -0.21 && Math.abs(y - ROOM3.shelfY) < 0.035) continue; if (x < -0.23 && y < 0.07) continue; if (Math.hypot(x - ROOM3.card.x, (y - ROOM3.card.y) * 1.3) < 0.036) continue; if (y > 0.19) continue; cards.push({ x, y, z: WALLZ + 0.0006, ry: 0, side: false }); }
      for (let row = 0; row < 6; row++) for (let col = 0; col < 7; col++) { const z = -0.17 + col * 0.03 + (row % 2) * 0.012, y = 0.045 + row * 0.026; if (z > 0.035) continue; cards.push({ x: -0.4135, y, z, ry: Math.PI / 2, side: true }); }
      cards.forEach((c) => { c.d = c.side ? 0.25 + Math.hypot(c.z + 0.2, c.y - 0.13) : Math.hypot(c.x - ROOM3.card.x, c.y - ROOM3.card.y); c.rot = (r() - 0.5) * 0.12; c.sky = C(skies[Math.floor(r() * skies.length)]); c.land = C(lands[Math.floor(r() * lands.length)]); c.h = 0.35 + r() * 0.3; });
      cards.sort((a, b) => a.d - b.d); SX.nCards = cards.length + 1;
      const NR = 7, per = Math.ceil(cards.length / NR), plane = new THREE.PlaneGeometry(1, 1), white = C(0xfbf8f1);
      for (let k = 0; k < NR; k++) { const parts = [];
        for (const c of cards.slice(k * per, (k + 1) * per)) { const B = (x, y, w, h, col, dz) => { const m = new THREE.Matrix4().makeRotationY(c.ry).multiply(hbMx(0, 0, 0, 0, 0, c.rot)).multiply(hbMx(x, y, dz, 0, 0, 0, w, h, 1)); m.premultiply(new THREE.Matrix4().makeTranslation(c.x, FLR + c.y, c.z)); parts.push([plane, m, col]); };
          B(0, 0, cw, chh, white, 0); const iw = cw - 0.003, ih = chh - 0.003; B(0, ih * (1 - c.h) / 2, iw, ih * c.h, c.sky, 0.0002); B(0, -ih * c.h / 2, iw, ih * (1 - c.h), c.land, 0.0002); }
        const m = hbInk(M(0xffffff, 0.8, { vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0 })); m.emissive = C(0xffc890); m.emissiveIntensity = 0; m.userData.noOutline = true;
        const ms = new THREE.Mesh(hbMerge(parts), m); ms.userData.noOutline = true; ms.raycast = THREE.Mesh.prototype.raycast; ms.visible = false; ms.renderOrder = 2; TH.add(ms); rings.push({ m: ms, mat: m, k: 0, to: 0, d: 0, glow: 0, glowTo: 0, gd: 0 }); }
      return rings;
    };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.14, -0.01, 0.88, 0.26, 0.56, TH); frameBox('stageC', 0.0, 0.14, 0.05, 0.92, 0.28, 0.68, TH);          // 取景收紧一点：主角大一点
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      SX.scrTex = { blank: hbScreenTex('blank'), code: hbScreenTex('code'), app: hbScreenTex('app'), chat: hbScreenTex('chat') };
      SX.rugs = []; SX.sphones = []; SX.islDesk = [];
      pc.home = piece(hbHome(), 0, 0, false); SX.grounds.push({ P: pc.home, surface: pc.home.g.children[0] });
      pc.room2 = piece(hbRoom2(), 0, 0, false); SX.grounds.push({ P: pc.room2, surface: pc.room2.g.children[0] });
      pc.room3 = piece(hbRoom3(), 0, 0, false); SX.grounds.push({ P: pc.room3, surface: pc.room3.g.children[0] });
      pc.easel = piece(hbEasel(), HOME.easel.x, HOME.easel.z, false); pc.easel.g.rotation.y = 0.22; pc.easel.g.position.y = FLR;
      SX.isl = ISL.map((I, i) => { const P = piece(hbIsland(I, i), I.x, I.z, false); return P; });
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9dbd6 }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 第 1 段的东西和人
      SX.bagW = hbBag('work'); SX.bagS = hbBag('school');
      SX.book = hbBook(0x3f6a5a); SX.book.visible = false; TH.add(SX.book);
      SX.phonesOff = new THREE.Group(); { const pm = hbInk(M(0x2a2a30, 0.5)), cup = hbInk(M(LESSON_ACCENT, 0.55)); const b = mesh(new THREE.TorusGeometry(0.009, 0.0012, 6, 16, Math.PI), pm, SX.phonesOff, 0, 0.002, 0); b.rotation.x = -Math.PI / 2; for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.0025, 12), cup, SX.phonesOff, s * 0.009, 0.0013, 0); hbPick(SX.phonesOff); } SX.phonesOff.visible = false; TH.add(SX.phonesOff);
      SX.racket = hbRacket(); SX.racket.visible = false; TH.add(SX.racket); SX.ball = hbBall(); SX.mat = hbMat();
      SX.mom = hbPerson(HP * 0.98, { woman: true, top: 0x7a5a6a, legs: 0x3e4250, hair: 0x3a2a20, bun: true, short: false, skin: 0xe0b794 });
      SX.teen = hbPerson(HP * 0.92, { top: 0x4f6d8a, legs: 0x3a3e48, hair: 0x1e1a18, hood: true, phones: true, skin: 0xe6c4a0 });
      SX.ten = hbPerson(HP * 0.97, { top: 0xf2f0ea, legs: 0x2f3442, shin: 0xe0b794, hair: 0x2a2018, skin: 0xd8a882 });
      SX.yog = hbPerson(HP * 0.96, { woman: true, top: 0x5f8f7f, legs: 0x2b2d36, hair: 0x2a1c14, pony: true, short: false, skin: 0xc99a74 });
      SX.pnt = hbPerson(HP, { top: 0xb08a5a, legs: 0x4a4a52, hair: 0x9a948c, glasses: true, collar: 0xf2eee4, skin: 0xe2bc98 });
      { const bm = hbInk(M(0x5a3a2a, 0.6)); SX.brush = joint(SX.pnt.hand[1], 0, -0.02 * HP, 0.004); const b = mesh(new THREE.CylinderGeometry(0.0009, 0.0007, 0.024, 5), bm, SX.brush, 0, 0, 0.008); b.rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(0.0016, 6, 5), hbInk(M(0xe9875a, 0.6)), SX.brush, 0, 0, 0.02); }
      // 第 2 段
      SX.luca = hbPerson(HP * 0.95, { top: 0x2f5a7a, legs: 0x3a3e48, hair: 0x3a2618, skin: 0xe8c29c, hood: true });
      SX.ghost = hbPerson(HP * 0.95, { top: 0x2f5a7a, legs: 0x3a3e48, hair: 0x3a2618, skin: 0xe8c29c, hood: true });
      SX.popbook = hbPopBook();
      const tiny = 0.05;
      SX.biz = [hbPerson(tiny, { top: 0x2a2e3a, legs: 0x2a2e3a, tie: 0x9a2a2a, hair: 0x2a2018 }), hbPerson(tiny * 0.97, { top: 0x3a3a40, legs: 0x3a3a40, tie: 0x2f4f8a, hair: 0x8a8278, woman: true, bob: true, short: false })];
      SX.prog = [hbPerson(tiny, { top: 0x6a7a5a, legs: 0x4a5a6a, hair: 0x2a2018 }), hbPerson(tiny * 0.97, { top: 0x8a5a4a, legs: 0x4a4a52, hair: 0x5a4a3a, woman: true, bob: true, short: false })];
      SX.tinyPC = []; for (let i = 0; i < 2; i++) { const g = new THREE.Group(), m = hbInk(M(0x8f949a, 0.4)); hbBox(g, m, 0, 0.0008, 0, 0.012, 0.0016, 0.008); const l = hbBox(g, m, 0, 0.004, -0.004, 0.012, 0.0075, 0.0008); l.rotation.x = -0.25; g.visible = false; SX.popbook.add(g); SX.tinyPC.push(g); }
      SX.stu = [{ top: 0x2f4f7f, legs: 0x3a3e48, hair: 0x15110f, skin: 0xeed2b4, woman: true, bob: true, short: false }, { top: 0xd9b23a, legs: 0x3a4a5a, hair: 0x1e1410, skin: 0xb98560 },
        { top: 0x8a4a5a, legs: 0x2e3440, hair: 0x6a4a2a, skin: 0xe8c6a8, woman: true, pony: true, short: false }, { top: 0x3f8a6a, legs: 0x3e3a36, hair: 0x120e0c, skin: 0x6e4a32 }].map((o) => hbPerson(HP * 0.93, o));
      // 第 3 段
      SX.maya = hbPerson(HP * 0.95, { woman: true, top: 0xd9a23a, legs: 0x3a4a6a, hair: 0x15110f, braid: true, short: false, skin: 0xb98560 });
      SX.dad = hbPerson(HP, { top: 0xa8c0d8, legs: 0x4a4a52, hair: 0x15110f, collar: 0xf2eee4, skin: 0xb07f5a });
      SX.fan = ['dome', 'tower', 'lake', 'sea'].map((k) => { const c = hbCard(k, 0.034); c.visible = false; TH.add(c); return c; });
      SX.mogao = hbMogao();
      SX.rings = hbWallCards();
      // 颜色槽：bal = 主人公（第 1 段读书、听音乐的两人，Luca，Maya）；folk = 院子里运动的人、世界各地的学生、墙上的明信片；chopin = 画布、Luca 的手机、敦煌那张
      BA.push(...SX.mom.mats, ...SX.teen.mats, ...SX.luca.mats, ...SX.maya.mats); FO.push(...SX.ten.mats, ...SX.yog.mats, ...SX.stu.flatMap((F) => F.mats)); CH.push(SX.canvasM, SX.dhM);
      for (const o of [...PIECES.map((P) => P.g), SX.book, SX.phonesOff, SX.racket, SX.ball, SX.mat, SX.bagW, SX.bagS, SX.popbook, SX.mogao, SX.wash, ...SX.fan, ...SX.rings.map((q) => q.m), ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const hbReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { lastRead: null, padT: 0, vz: null, clockT: 0, clockTo: 0, spin: false, lampTo: 0.25, sunTo: 1, paintTo: 0, paintGlow: 0, swing: false, steady: 0, dab: false, lidTo: SX.lidTo ?? 0, artTo: SX.artTo ?? 0, scr: SX.scr ?? 'blank', fanSepia: 0, fanSepiaTo: 0, fanGlow: [0, 0, 0, 0], mogaoTo: 0, dhGlowTo: 0, dhBigTo: 0, dhBig: 0, ringsTo: SX.ringsTo ?? 0, dream: 0, popTo: 0, progTo: 0, ghostTo: 0, stuGlowTo: 0 });
    };
    const hbPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); hbOpacity(F, 1); F.size.scale.setScalar(1); F.sc = 1; F.scTo = null; F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.seat = 0; F.seatK = 0; F.tense = 0; F.tenseK = 0; F.tree = 0; F.treeK = 0; F.fixY = null; F.pointT = null; };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) hbPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); SX.fanTo = SX.fanK = 0; SX.dhHand = false; SX.lidTo = 0; SX.artTo = 0; SX.scr = 'blank'; SX.ringsTo = 0; hbReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      for (const o of [SX.book, SX.phonesOff, SX.racket, SX.ball, SX.mat, SX.bagW, SX.bagS, SX.popbook, SX.mogao, ...SX.fan]) o.visible = false;
      for (const q of SX.rings) { q.k = q.to = 0; q.glow = q.glowTo = 0; q.m.visible = false; }
      if (SX.teen.phonesG) SX.teen.phonesG.visible = false;
      SX.dh.visible = true; SX.dhHid = false; hbLuca(false); SX.lidK = 0; SX.lid.rotation.x = 0; SX.artK = 0; hbScr('blank'); SX.mogaoK = 0; SX.paintK = 0; SX.paintM.opacity = 0; SX.dh.position.set(ROOM3.card.x, FLR + ROOM3.card.y, WALLZ); SX.pc.room3.g.add(SX.dh); SX.dh.rotation.set(0, 0, 0); SX.dh.scale.setScalar(1);
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p2: ['home'], p3: ['room2'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (F.root.visible) hbOut(F, Math.min(0.6, 0.08 * n++)); else hbOut(F); } }
      { let n = 0; for (const o of [SX.book, SX.phonesOff, SX.racket, SX.ball, SX.mat, SX.bagW, SX.bagS, SX.popbook, SX.mogao]) if (o.visible && o.parent === TH) hbHide(o, 0.06 * n++); } SX.fanTo = 0; SX.dhHand = false;
      for (const q of SX.rings) q.to = 0;
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const hbFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = hbFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的暖光跟着这一刻的主角
    const hbTop = (F, dy = 0.02) => toTH(F.root, 0, F.H * (F.sc || 1) + dy, 0);
    const hbMid = (F) => toTH(F.root, 0, F.H * 0.55 * (F.sc || 1), 0);
    const hbCenter = (Fs, dy = 0) => { const v = hbV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(hbTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : hbV(0, 0.2, -0.05); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const hbStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const seatAt = (F, x, z, y, face, d = 0) => { const was = F.root.visible && !F.sxPop?.out; hbPut(F, x, z, face, d); F.seat = 1; if (!was) F.seatK = 1; F.seatY = y; };
    // Luca 的手机屏：空白 → 代码 → app → 对话
    const hbScr = (k) => { SX.scr = k; const m = SX.lphone.userData.scrM; if (m.map !== SX.scrTex[k]) { m.map = m.emissiveMap = SX.scrTex[k]; m.needsUpdate = true; } };
    const hbStuScr = (k) => { for (const ph of SX.sphones) { const m = ph.userData.scrM; if (m.map !== SX.scrTex[k]) { m.map = m.emissiveMap = SX.scrTex[k]; m.needsUpdate = true; } } };
    const hbLuca = (inHand) => { if (inHand) { hbHold(SX.lphone, SX.luca.hand[1], 0, -0.03 * HP * 0.95, 0.012, -1.2, 0, 0); SX.lphone.scale.setScalar(1.6); } else { hbHold(SX.lphone, SX.stand, 0, 0.019, -0.001, -0.2, 0, 0); SX.lphone.scale.setScalar(1.3); } };
    const STU = ISL.map((I) => { const s = Math.sign(I.x); return [I.x + 0.008 + s * 0.75 * 0.055, I.z - 0.012 + 0.66 * 0.055]; });
    const PAIR = [1, 0, 3, 2];
    const BALL_R = hbV(HOME.tennis.x + 0.045, FLR + 0.075, HOME.tennis.z - 0.03), BALL_W = hbV(HOME.rwall.x - 0.009, FLR + 0.06, HOME.rwall.z - 0.012);
    const CANVAS = () => toTH(SX.canvasG, 0, 0, 0.003);
    const PX = {
      p1: {
        anchors: { bal: () => hbCenter([SX.mom, SX.teen], 0.03), folk: () => hbCenter([SX.ten, SX.yog], 0.03), chopin: () => CANVAS().add(hbV(0, 0.07, 0)) },
        beats: [
          { at: 0, run: () => { hbStart(); hbReset(); mood('dusk', 1.2); rise(SX.pc.home, 0);          // 傍晚：屋子和小院从书上铺开；妈妈和孩子拎着包从左边进门（累了，肩膀耸着）
              const M0 = SX.mom, T0 = SX.teen; hbStand(M0, -0.53, 0.16, [0, 0]); hbStand(T0, -0.5, 0.22, [0, 0]); hbIn(M0, 0.3); hbIn(T0, 0.4);
              hbHold(SX.bagW, M0.hand[0], 0, -0.03 * HP, 0, 0, Math.PI / 2, 0); SX.bagW.visible = true; SX.bagW.scale.setScalar(1); hbHold(SX.bagS, T0.spine, 0, 0.17 * HP, -0.06 * HP, 0, 0, 0); SX.bagS.visible = true; SX.bagS.scale.setScalar(1.1);
              for (const F of [M0, T0]) { F.tense = 1; F.tenseK = 1; setFace(F, 'sad'); poseSet(F, {}); }
              hbGo(M0, [[-0.37, 0.07]], 1.3, 0.5, { face: [-0.3, 0.3] }); hbGo(T0, [[-0.33, 0.12]], 1.3, 0.6, { face: [-0.2, 0.3] });
              look('bal', () => hbCenter([M0, T0]), { ang: 0.5, I: 0.6 }); } },
          { at: 5, run: () => { hbPlace(SX.bagW, -0.405, FLR + 0.025, 0.04, 1.4); hbPlace(SX.bagS, -0.39, FLR, 0.075, 0.6); poseSet(SX.mom, { bow: 0.3 }); poseSet(SX.teen, { bow: 0.3 }); } },          // over：包放下了（下班、放学了）
          { at: 11, run: () => { SX.clockTo += 1; look('bal', () => toTH(SX.clock, 0, 0, 0), { ang: 0.2, I: 0.8 }); } },          // to pass the time：墙上的钟走过一段
          { at: 16, run: () => {          // spend time on your hobbies：爱好的东西一样样出现（书、耳机、网球拍、瑜伽垫、画架）
              hbPlace(SX.book, HOME.chair.x + 0.03, SEAT1 + 0.004, HOME.chair.z + 0.01, 0.4); hbShow(SX.book, 0); hbPlace(SX.phonesOff, HOME.cab.x + 0.025, FLR + 0.041, HOME.cab.z, 0); hbShow(SX.phonesOff, 0.12);
              hbPlace(SX.racket, HOME.rwall.x - 0.012, FLR + 0.001, HOME.rwall.z + 0.03, Math.PI / 2); SX.racket.rotation.z = 0.25; hbShow(SX.racket, 0.24); hbPlace(SX.mat, HOME.mat.x, FLR + 0.0008, HOME.mat.z, 0); hbShow(SX.mat, 0.36); rise(SX.pc.easel, 0.48);
              look('chopin', () => hbV(0, 0.06, -0.1), { ang: 0.7, I: 0.55 }); } },
          { at: 21, run: () => { const F = SX.mom; poseSet(F, {}); hbGo(F, [[HOME.chair.x + 0.02, HOME.chair.z + 0.05]], 0.5, 0, { face: [0.1, 0.4], then: (Q) => { seatAt(Q, HOME.chair.x, HOME.chair.z + 0.004, SEAT1, [0.1, 0.4]); hbHold(SX.book, Q.hand[0], 0.012 * HP, -0.03 * HP, 0.03 * HP, -0.9, 0, 0); poseSet(Q, { hold: 1, bow: 0.6 }); setFace(Q, 'focus'); } });
              look('bal', () => hbMid(SX.mom), { ang: 0.3, I: 0.9 }); } },          // Reading：妈妈坐进扶手椅，翻开书
          { at: 23, run: () => { const F = SX.teen; poseSet(F, {}); hbGo(F, [[HOME.cush.x, HOME.cush.z + 0.01]], 0.45, 0, { face: [0, 0.4], then: (Q) => { Q.fixY = FLR + 0.012; poseSet(Q, { sit: 1, hold: 0.5 }); hbNow(SX.phonesOff, false); Q.phonesG.visible = true; setFace(Q, 'listen'); } });
              SX.spin = true; look('bal', () => toTH(SX.player, 0, 0.02, 0), { ang: 0.25, I: 0.9 }); } },          // listening to music：孩子坐到垫子上戴上耳机，唱片转起来
          { at: 30, run: () => { for (const F of [SX.mom, SX.teen]) { F.tense = 0; } setFace(SX.mom, 'smile'); setFace(SX.teen, 'focus'); poseSet(SX.teen, { sit: 1, hold: 0.3, back: 0.3 }); SX.lampTo = 1; look('bal', () => hbCenter([SX.mom, SX.teen]), { ang: 0.55, I: 0.95 }); } },          // calm down：肩膀落下来，灯变暖
          { at: 30, run: () => auto2('bal', 'calm down') },
          { at: 36, run: () => { hbPut(SX.ten, HOME.tennis.x, HOME.tennis.z, [1, HOME.tennis.z], 0); hbPut(SX.yog, HOME.mat.x, HOME.mat.z - 0.02, CAMV, 0.12); poseSet(SX.ten, {}); poseSet(SX.yog, {}); look('folk', () => hbCenter([SX.ten, SX.yog]), { ang: 0.6, I: 0.8 }); } },          // Physical hobbies：院子里两个人
          { at: 40, run: () => { hbHold(SX.racket, SX.ten.hand[1], 0, -0.012 * HP, 0, Math.PI, 0, 0); SX.racket.scale.setScalar(1); SX.swing = true; SX.swingT = 0; SX.ball.visible = true; setFace(SX.ten, 'focus'); look('folk', () => hbMid(SX.ten), { ang: 0.3, I: 0.9 }); } },          // playing tennis：对着墙打球
          { at: 43, run: () => { const F = SX.yog; F.tree = 1; poseSet(F, { reach: 1 }); setFace(F, 'focus'); SX.steady = 0; look('folk', () => hbMid(SX.yog), { ang: 0.3, I: 0.9 }); } },          // doing yoga：树式，先摇摇晃晃
          { at: 49, run: () => { SX.steady = 1; setFace(SX.yog, 'smile'); setFace(SX.ten, 'smile'); look('folk', () => hbCenter([SX.ten, SX.yog]), { ang: 0.6, I: 0.9 }); } },          // keep fit：站稳了，球一下下打得很稳
          { at: 49, run: () => auto2('folk', 'keep fit') },
          { at: 53, run: () => { const F = SX.pnt; hbPut(F, HOME.easel.x + 0.075, HOME.easel.z + 0.012, [HOME.easel.x, HOME.easel.z + 0.06], 0); F.tense = 1; F.tenseK = 1; poseSet(F, {}); setFace(F, 'neutral'); look('chopin', () => CANVAS(), { ang: 0.35, I: 0.8 }); } },          // some hobbies are creative：画架边来了一个画画的人
          { at: 56, run: () => { look('chopin', () => hbMid(SX.pnt), { ang: 0.3, I: 1.0 }); } },          // For example：从这几样爱好里举出画画
          { at: 60, run: () => { const F = SX.pnt; SX.dab = true; F.pointI = 1; F.pointT = CANVAS(); poseSet(F, { point: 1, lean: 0.2 }); setFace(F, 'focus'); SX.paintTo = 0.55; look('chopin', () => CANVAS(), { ang: 0.25, I: 1.0 }); } },          // paint pictures：一笔笔画
          { at: 63, run: () => { SX.paintTo = 1; SX.paintGlow = 1; SX.sunTo = 0; mood('night', 0.35); F_lookHills(); } },          // to remember：太阳落到山后，天暗下去；画上的晚霞留着、亮着
          { at: 63, run: () => auto2('chopin', 'to remember a beautiful landscape') },
          { at: 66, run: () => { look('chopin', () => hbV(0.24, 0.08, -0.25), { ang: 0.4, I: 0.7 }); } },
          { at: 68, run: () => { look('chopin', () => toTH(SX.vase, 0, 0.03, 0), { ang: 0.2, I: 0.9 }); } },          // object：小桌上的花瓶（画上也有）
          { at: 70, run: () => { const F = SX.pnt; SX.dab = false; F.tense = 0; poseSet(F, { back: 0.3 }); setFace(F, 'smile'); look('chopin', () => hbMid(F), { ang: 0.3, I: 0.95 }); } },          // reduce stress：放下笔，肩膀落下来，舒一口气
          { at: 70, run: () => auto2('chopin', 'reduce stress') },
        ],
        tableau: Array(6).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => hbTop(SX.luca, 0.04), folk: () => hbV(0, 0.2, -0.05), chopin: () => toTH(SX.lphone, 0, 0.03, 0) },
        beats: [
          { at: 0, run: () => { hbStart(); hbReset(); mood('day', 1.2); const fromHome = SX.prev === 'p1' && SX.fwd && up(SX.pc.home);          // 傍晚的屋子退下去，Luca 的房间铺开（窗外是意大利小城的红瓦屋顶和钟楼）
              if (fromHome) sink(SX.pc.home, 0.4); rise(SX.pc.room2, fromHome ? 0.5 : 0);
              SX.artTo = SX.artK = 0; SX.lidTo = SX.lidK = 0; hbLuca(false); hbScr('blank');
              const F = SX.luca; seatAt(F, ROOM2.chair.x, ROOM2.chair.z, SEAT2, CAMV, fromHome ? 1.0 : 0.3); poseSet(F, {}); setFace(F, 'smile');
              look('bal', () => hbMid(SX.luca), { ang: 0.4, I: 0.7 }); } },
          { at: 2, run: () => { poseSet(SX.luca, { think: 1 }); setFace(SX.luca, 'smile'); } },          // likes to be creative
          { at: 13, run: () => { const F = SX.luca; poseSet(F, { lean: 0.2 }); F.lookTo = -0.6; setFace(F, 'neutral'); look('bal', () => toTH(SX.art, 0, 0.02, 0), { ang: 0.2, I: 0.9 }); } },          // make art：他看一眼画具
          { at: 16, run: () => { const F = SX.luca; F.lookTo = -0.25; look('bal', () => toTH(SX.story, 0, 0.01, 0), { ang: 0.2, I: 0.9 }); } },          // write stories：看一眼故事本
          { at: 17, run: () => { SX.luca.lookTo = 0; } },
          { at: 18, run: () => { SX.artTo = 1; SX.lidTo = 1; hbScr('blank'); poseSet(SX.luca, { push: 0.5 }); look('chopin', () => toTH(SX.lphone, 0, 0, 0), { ang: 0.3, I: 0.9 }); } },          // Instead：画具、故事本推到一边，打开电脑
          { at: 22, run: () => { setFace(SX.luca, 'joy'); poseSet(SX.luca, {}); } },          // finds it fun
          { at: 26, run: () => { SX.typing = true; poseSet(SX.luca, { hold: 1, lean: 0.25 }); setFace(SX.luca, 'focus'); hbScr('code'); SX.scrAt = 0.7; } },          // to make mobile phone apps：敲代码，手机屏上 app 长出来
          { at: 26, run: () => auto2('chopin', 'make mobile phone apps') },
          { at: 31, run: () => { SX.typing = false; poseSet(SX.luca, { think: 1, up: 0.4 }); SX.luca.lookTo = 0.3; setFace(SX.luca, 'smile'); look('bal', () => hbTop(SX.luca, 0), { ang: 0.25, I: 0.9 }); } },          // He thinks：他想（看法）
          { at: 33, run: () => { look('chopin', () => toTH(SX.lphone, 0, 0, 0), { ang: 0.2, I: 0.9 }); } },
          { at: 43, run: () => { const F = SX.luca; F.lookTo = 0; SX.typing = true; poseSet(F, { hold: 1, lean: 0.25 }); setFace(F, 'focus'); hbScr('code'); look('bal', () => hbMid(F), { ang: 0.3, I: 0.9 }); } },          // He started programming：在电脑前敲代码
          { at: 45, run: () => { SX.luca.scTo = 0.78; } },          // when he was ten：他缩回十岁
          { at: 49, run: () => { const G0 = SX.ghost; hbPlace(SX.popbook, ROOM2.book.x, FLR + 0.0005, ROOM2.book.z, 0.15); hbShow(SX.popbook, 0); hbPut(G0, ROOM2.bean.x, ROOM2.bean.z - 0.004, [ROOM2.book.x, ROOM2.book.z + 0.06], 0.05); G0.sc = 0.78; G0.size.scale.setScalar(0.78); G0.fixY = FLR + 0.014; poseSet(G0, { sit: 1, bow: 0.8, lean: 0.4 }); SX.ghostTo = 1; setFace(G0, 'focus');
              look('bal', () => toTH(SX.popbook, 0, 0.03, 0), { ang: 0.3, I: 0.9 }); } },          // after he read about：更早的他（淡淡的）坐在豆袋上读一本立体书
          { at: 53, run: () => { SX.popTo = 1; SX.biz.forEach((F, i) => { const p = toTH(SX.popbook, 0.018 + i * 0.016, 0.004, -0.006 + i * 0.01); hbStand(F, p.x, p.z, CAMV); F.fixY = p.y; hbIn(F, 0.1 * i); poseSet(F, i ? { talk: 1 } : {}); setFace(F, 'smile'); }); } },          // famous businessmen：右页上站起两个商人
          { at: 56, run: () => { SX.progTo = 1; SX.prog.forEach((F, i) => { const p = toTH(SX.popbook, -0.02 - i * 0.014, 0.004, -0.004 + i * 0.012); hbStand(F, p.x, p.z, [p.x + 0.02, p.z - 0.02]); F.fixY = p.y; hbIn(F, 0.1 * i); poseSet(F, { sit: 1, hold: 1, lean: 0.4 }); setFace(F, 'focus'); const pc = SX.tinyPC[i]; pc.position.set(-0.02 - i * 0.014 + 0.008, 0.004, -0.004 + i * 0.012 - 0.003); pc.rotation.y = 0.8; hbShow(pc, 0.1 * i); }); look('bal', () => toTH(SX.popbook, -0.02, 0.02, 0), { ang: 0.25, I: 0.9 }); } },          // who started out as programmers：左页上（更早的）他们当初坐在电脑前的样子
          { at: 59, run: () => auto2('bal', 'started out as programmers') },
          { at: 60, run: () => { SX.luca.scTo = 1; SX.typing = false; hbHide(SX.popbook, 0.1); SX.ghostTo = 0; for (const F of [...SX.biz, ...SX.prog]) hbOut(F, 0); hbScr('app'); SX.appGlow = 1; poseSet(SX.luca, {}); setFace(SX.luca, 'smile'); look('chopin', () => toTH(SX.lphone, 0, 0, 0), { ang: 0.2, I: 1.0 }); } },          // His latest app：回到现在，手机上是他最新的 app
          { at: 63, run: () => { hbLuca(true); poseSet(SX.luca, { raise: 0.5 }); hbStuScr('app'); SX.isl.forEach((P, i) => rise(P, 0.12 * i)); SX.stu.forEach((F, i) => { hbPut(F, STU[i][0], STU[i][1], [ISL[i].x, ISL[i].z - 0.012], 0.35 + 0.12 * i); poseSet(F, { lean: 0.25, point: 0.6 }); F.pointI = 1; F.pointT = toTH(SX.sphones[i], 0, 0, 0); setFace(F, 'focus'); });
              look('folk', () => hbV(0, 0.12, -0.02), { ang: 0.9, I: 0.6 }); } },          // allows people around the world：四个角上长出世界各地学生的小桌，桌上的手机是同一个 app
          { at: 69, run: () => { SX.stu.forEach((F, i) => { const q = SX.stu[PAIR[i]]; hbTurn(F, q.root.position.x, q.root.position.z); poseSet(F, { wave: 1 }); setFace(F, 'smile'); }); } },          // to find study partners：两两转向对方挥手，结成学伴
          { at: 69, run: () => auto2('folk', 'find study partners') },
          { at: 73, run: () => { hbStuScr('chat'); hbScr('chat'); SX.stu.forEach((F, i) => { hbTurn(F, ISL[i].x, ISL[i].z - 0.012); poseSet(F, { lean: 0.25, point: 0.6 }); setFace(F, 'focus'); }); } },          // for learning Italian：屏上是同一句意大利语
          { at: 77, run: () => { SX.stu.forEach((F) => { poseSet(F, { talk: 1, lean: 0.15 }); setFace(F, 'listen'); }); } },          // learn Italian：对着手机说
          { at: 80, run: () => { SX.stu.forEach((F, i) => { const q = SX.stu[PAIR[i]]; hbTurn(F, q.root.position.x, q.root.position.z); poseSet(F, { wave: 1, talk: 0.6 }); setFace(F, 'joy'); }); } },          // make friends：笑着向学伴挥手
          { at: 86, run: () => { const F = SX.luca; F.seat = 0; hbGo(F, [[0.14, -0.14]], 0.7, 0.25, { face: [-0.3, 0.2] }); poseSet(F, { hold: 0.5 }); F.lookTo = -0.7; setFace(F, 'smile'); look('bal', () => hbMid(F), { ang: 0.3, I: 0.9 }); } },          // It gives me … ：他站起来看那几个学生
          { at: 91, run: () => { const F = SX.luca; F.lookTo = 0.7; setFace(F, 'proud'); poseSet(F, { raise: 0.7 }); } },          // a sense of achievement
          { at: 91, run: () => auto2('bal', 'a sense of achievement') },
          { at: 95, run: () => { SX.stuGlowTo = 1; SX.stu.forEach((F) => { poseSet(F, { lean: 0.25, point: 0.6 }); setFace(F, 'smile'); }); SX.luca.lookTo = -0.4; look('folk', () => hbV(0, 0.12, -0.02), { ang: 0.9, I: 0.6 }); } },          // to see people using the app
          { at: 100, run: () => { const F = SX.luca; F.lookTo = 0; hbTurn(F, ...CAMV); poseSet(F, { hold: 0.4 }); setFace(F, 'smile'); look('bal', () => hbMid(F), { ang: 0.3, I: 0.95 }); } },          // says Luca：转过来面向我们
          { at: 102, run: () => { const F = SX.luca; poseSet(F, { talk: 1 }); setFace(F, 'smile'); } },          // I believe：面向我们说出自己的看法
          { at: 105, run: () => { SX.stuGlowTo = 1; SX.stu.forEach((F) => { poseSet(F, { talk: 1, lean: 0.15 }); setFace(F, 'smile'); }); } },          // helping people around the world to learn Italian
        ],
        tableau: Array(9).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => hbTop(SX.maya, 0.04), folk: () => hbV(-0.05, 0.24, -0.18), chopin: () => toTH(SX.dh, 0, 0.05, 0.02) },
        beats: [
          { at: 0, run: () => { hbStart(); hbReset(); mood('day', 1.2); const fromRoom = SX.prev === 'p2' && SX.fwd && up(SX.pc.room2);          // Luca 的房间退下去，Maya 的卧室铺开
              if (fromRoom) sink(SX.pc.room2, 0.4); rise(SX.pc.room3, fromRoom ? 0.5 : 0); SX.dh.position.set(ROOM3.card.x, FLR + ROOM3.card.y, WALLZ); SX.dh.scale.setScalar(1);
              const F = SX.maya; hbPut(F, 0.12, -0.02, CAMV, fromRoom ? 1.0 : 0.3); poseSet(F, {}); setFace(F, 'neutral'); look('bal', () => hbMid(SX.maya), { ang: 0.5, I: 0.6 }); } },
          { at: 10, run: () => { SX.collGlow = 1; look('folk', () => hbV(ROOM3.desk.x, FLR + 0.13, -0.18), { ang: 0.3, I: 0.9 }); } },          // They prefer to collect them：架上收着的东西（硬币、邮票、明信片）
          { at: 14, run: () => { SX.collGlow = 0; const F = SX.maya; hbGo(F, [[ROOM3.desk.x + 0.06, -0.1]], 0.7, 0, { face: [ROOM3.desk.x, -0.2] }); look('bal', () => hbMid(F), { ang: 0.3, I: 0.85 }); } },          // Maya Badal：她走到架子前
          { at: 17, run: () => { const F = SX.maya; F.lookTo = 0.3; poseSet(F, { up: 0.4 }); hbSlide(SX.coins, -0.025); } },          // doesn’t collect coins：硬币盘推到一边
          { at: 20, run: () => { hbSlide(SX.stamps, -0.015); SX.dimOld = 1; } },          // or stamps
          { at: 21, run: () => { const F = SX.maya; F.lookTo = 0; poseSet(F, { reach: 0.6 }); look('chopin', () => toTH(SX.pcbox, 0, 0.02, 0), { ang: 0.25, I: 0.9 }); } },          // Instead：她伸手去拿明信片盒
          { at: 25, run: () => { const F = SX.maya; poseSet(F, { raise: 0.85 }); hbFan(true); setFace(F, 'smile'); hbGo(F, [[0.02, -0.03]], 0.7, 0.1, { face: [-0.2, -0.2] }); } },          // collects postcards：一把明信片拿在手里
          { at: 25, run: () => auto2('folk', 'collects postcards') },
          { at: 27, run: () => { const F = SX.maya; hbTurn(F, ...CAMV); poseSet(F, { raise: 0.85, talk: 0.4 }); setFace(F, 'smile'); look('bal', () => hbMid(F), { ang: 0.3, I: 0.95 }); } },          // “I know …”：她转过来面向我们说
          { at: 34, run: () => { SX.fanSepiaTo = 1; setFace(SX.maya, 'neutral'); } },          // rather old-fashioned：别人的看法——手里的明信片褪成旧色
          { at: 36, run: () => { SX.fanSepiaTo = 0; setFace(SX.maya, 'joy'); poseSet(SX.maya, { raise: 0.85, talk: 0.7 }); } },          // but I think：颜色回来了
          { at: 43, run: () => auto2('bal', 'a good way to learn about different places') },
          { at: 51, run: () => { poseSet(SX.maya, { raise: 0.85, talk: 0.5 }); setFace(SX.maya, 'smile'); } },          // I think：看法
          { at: 57, run: () => { SX.fanGlow = [1, 1, 0, 0]; look('bal', () => hbMid(SX.maya), { ang: 0.25, I: 0.95 }); } },          // the beautiful buildings
          { at: 60, run: () => { SX.fanGlow = [0.3, 0.3, 1, 1]; } },          // and landscapes
          { at: 62, run: () => { SX.fanGlow = [0.6, 0.6, 0.6, 0.6]; } },
          { at: 64, run: () => { SX.fanGlow = [0, 0, 0, 0]; const F = SX.maya; hbTurn(F, ROOM3.card.x, -0.25); poseSet(F, { up: 0.5 }); F.lookTo = 0; SX.dhGlowTo = 1; hbGo(F, [[0.15, 0.02]], 0.6, 0, { face: [ROOM3.card.x, -0.2] }); look('chopin', () => toTH(SX.dh, 0, 0, 0), { ang: 0.2, I: 1.0 }); } },          // Maya’s first postcard：墙正中那张亮起来
          { at: 70, run: () => { SX.mogaoTo = 1; SX.mogao.visible = true; setFace(SX.maya, 'surprise'); look('chopin', () => hbV(ROOM3.card.x, FLR + 0.12, -0.15), { ang: 0.6, I: 0.9 }); } },          // shows the Mogao Caves：明信片从墙上立起来，长成莫高窟的崖壁和九层楼
          { at: 70, run: () => auto2('chopin', 'the Mogao Caves') },
          { at: 73, run: () => { SX.mogaoTo = 0; SX.dhGlowTo = 0.4; hbFan(false); const D = SX.dad; hbPut(D, 0.46, 0.03, [0.0, 0.05], 0.2); poseSet(D, { hold: 0.6 }); setFace(D, 'smile'); look('bal', () => hbMid(SX.dad), { ang: 0.3, I: 0.9 }); } },          // Her dad：莫高窟收回明信片；爸爸（在别处）
          { at: 75, run: () => { const D = SX.dad, F = SX.maya; poseSet(D, { wave: 0.8 }); hbTurn(F, 0.46, 0.03); F.scTo = 0.7; poseSet(F, {}); setFace(F, 'surprise');
              SX.dhFly = { t: 0, a: toTH(D.hand[1], 0, 0, 0), b: null }; SX.dh.visible = true; } },          // sent it to her when she was five：明信片寄过来，她缩回五岁
          { at: 85, run: () => { const F = SX.maya; poseSet(F, { hug: 1 }); setFace(F, 'joy'); look('bal', () => hbMid(F), { ang: 0.25, I: 0.95 }); } },          // liked it so much：抱着它
          { at: 90, run: () => { const F = SX.maya; poseSet(F, {}); hbGo(F, [[ROOM3.card.x + 0.012, -0.165]], 0.55, 0, { face: [ROOM3.card.x + 0.012, -0.3], then: (Q) => poseSet(Q, { touch: 1, up: 0.6 }) }); look('chopin', () => toTH(SX.dh, 0, 0, 0), { ang: 0.25, I: 0.9 }); } },          // put it up on her bedroom wall：走到墙前，踮脚钉上
          { at: 94, run: () => { SX.dhFly = null; SX.dhHand = false; const c = SX.dh; SX.pc.room3.g.add(c); c.position.set(ROOM3.card.x, FLR + ROOM3.card.y, WALLZ); c.rotation.set(0, 0, 0); c.scale.setScalar(1); } },          // up：钉在墙正中
          { at: 98, run: () => { const F = SX.maya; F.scTo = 1; poseSet(F, {}); hbOut(SX.dad, 0); hbGo(F, [[0.12, 0.0]], 0.8, 0, { face: [-0.1, -0.2] }); setFace(F, 'smile'); SX.ringsTo = 1; SX.rings.forEach((q, k) => { q.to = 1; q.d = 0.25 + k * 0.32; q.m.visible = true; }); look('folk', () => hbV(-0.05, 0.12, -0.19), { ang: 0.9, I: 0.6 }); } },          // Now there are over one hundred postcards：她长回现在；明信片从那张周围一圈圈铺满两面墙
          { at: 101, run: () => auto2('folk', 'over one hundred postcards') },
          { at: 112, run: () => { const F = SX.maya; hbGo(F, [[0.2, -0.03]], 0.55, 0, { face: [0.2, 0.3], then: (Q) => { seatAt(Q, 0.2, -0.04, FLR + 0.044, [0.05, 0.3]); poseSet(Q, { up: 0.7, hold: 0.4 }); Q.lookTo = -0.5; setFace(Q, 'smile'); } }); SX.dream = 1; SX.rings.forEach((q, k) => { q.glowTo = 0.45; q.gd = 0.3 + (SX.rings.length - 1 - k) * 0.16; }); SX.dhGlowTo = 1.4; SX.dhBigTo = 1; mood('dusk', 0.6); look('chopin', () => toTH(SX.dh, 0, 0, 0), { ang: 0.9, I: 0.75 }); } },          // She dreams of travelling to these places：墙上的地方在她身边亮起来，敦煌那张在正中亮着
          { at: 112, run: () => auto2('bal', 'dreams of travelling') },
        ],
        tableau: Array(10).fill(() => {}),
      },
    };
    function F_lookHills() { look('chopin', () => CANVAS(), { ang: 0.25, I: 1.0 }); }
    const hbSlide = (o, dx) => { o.userData.x0 ??= o.position.x; o.userData.dx = dx; };
    const hbFan = (on) => { SX.fanTo = on ? 1 : 0; if (on) for (const c of SX.fan) { TH.add(c); c.visible = true; } };          // 手里的一把明信片（不挂在手上，每帧跟着手走：点它时弹出的是 postcards，不是 Maya）
    const _f4 = new THREE.Matrix4(), _l4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler();
    const hbFollow = (o, parent, x, y, z, rx, ry, rz, s) => { parent.updateWorldMatrix(true, false); _l4.compose(hbV(x, y, z), _q4.setFromEuler(_e4.set(rx, ry, rz)), hbV(s, s, s)); TH.updateWorldMatrix(true, false); _f4.copy(TH.matrixWorld).invert().multiply(parent.matrixWorld).multiply(_l4); _f4.decompose(o.position, o.quaternion, o.scale); };
    const hbTickPerson = (F, t, dt, dtR) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.scTo != null) { F.sc = damp(F.sc, F.scTo, 1.4, dt); F.size.scale.setScalar(F.sc); }
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : hbH(F.root.position.x, F.root.position.z);
      poseTick(F, t, dt, 5); if (!F.walking) F.root.position.y = F.baseY + (F.root.position.y - F.baseY) * F.sc;
      const H = F.H * F.sc;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = F.seatY * Math.max(0.2, Math.min(1, hbH(F.root.position.x, F.root.position.z) / FLR)) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      { const k = (F.tenseK = damp(F.tenseK ?? 0, F.tense ?? 0, 2.2, dt)); const sy = 0.285 * F.H; for (const i of [0, 1]) F.sh[i].position.y = sy + 0.03 * F.H * k; if (k > 0.002) { F.neck.rotation.x += 0.18 * k; F.spine.rotation.x += 0.12 * k; } }
      { const k = (F.treeK = damp(F.treeK ?? 0, F.tree ?? 0, 3, dt)); if (k > 0.002) { const wob = (1 - (SX.steady ?? 0)) * k; F.thigh[0].rotation.set(-0.35 * k, 0, -1.15 * k); F.shin[0].rotation.set(0.2 * k, 0, 2.3 * k); F.spine.rotation.z += 0.07 * wob * Math.sin(t * 3.1); F.root.rotation.z = 0.03 * wob * Math.sin(t * 2.3); } else F.root.rotation.z = 0; }
    };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos;
}
      SX.padT += dt;
      { let k = 0; for (const q of SX.grounds) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      // 人长出来、退场
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      // 东西长出来、收起来
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      // 走
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = hbH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * 8, 0.8); F.root.position.y = F.baseY + (F.root.position.y - F.baseY) * F.sc; }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) hbTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible) hbTickPerson(F, t, dt, dtR);
      // ── 第 1 段
      if (SX.pc.home.g.visible) {
        SX.clockT = damp(SX.clockT, SX.clockTo, 1.6, dt); SX.minH.rotation.z = -SX.clockT * Math.PI * 2 - 0.6; SX.hourH.rotation.z = -SX.clockT * Math.PI / 6 - 3.6;
        if (SX.spin) SX.disc.rotation.y -= dt * 3.5;
        SX.lampK = damp(SX.lampK ?? 0.25, SX.lampTo, 1.5, dt); SX.shadeM.emissiveIntensity = 0.25 + 0.7 * SX.lampK; SX.lampHalo.material.opacity = 0.15 + 0.55 * SX.lampK; SX.lampPool.material.opacity = 0.06 + 0.26 * SX.lampK;
        SX.sunK = damp(SX.sunK ?? 1, SX.sunTo, 0.9, dt); SX.sun.position.y = FLR + 0.025 + 0.055 * SX.sunK; SX.sunHalo.position.y = SX.sun.position.y; SX.sunHalo.material.opacity = 0.6 * SX.sunK; SX.sun.visible = SX.sunK > 0.03;
      }
      if (SX.pc.easel.g.visible) { SX.paintK = damp(SX.paintK ?? 0, SX.paintTo, 1.4, dt); SX.paintM.opacity = SX.paintK; SX.paint.visible = SX.paintK > 0.01; SX.paintM.emissiveIntensity = 0.45 * SX.paintGlow * SX.paintK; }
      if (SX.swing && SX.ten.root.visible) {          // 对着墙打网球：球在拍子和墙之间来回，拍子挥到前面正好碰到球
        SX.swingT += dt; const T = 1.1, u = (SX.swingT % T) / T, F = SX.ten, H = F.H, tri = u < 0.5 ? u * 2 : 2 - u * 2;
        SX.ball.position.lerpVectors(BALL_R, BALL_W, tri); SX.ball.position.y += 0.022 * Math.sin(Math.PI * tri) - (u > 0.5 ? 0.012 * Math.sin(Math.PI * (u - 0.5) * 2) : 0);
        const s0 = u > 0.85 ? (u - 0.85) / 0.3 : u < 0.15 ? (u + 0.15) / 0.3 : -1, a = s0 >= 0 ? -1.2 + 2.2 * ease(s0) : 1.0 - 2.2 * ease(clamp01((u - 0.15) / 0.6));          // 挥拍：从后往前一挥，碰球；再慢慢收回到后面
        reach(F, 1, hbV(0.17 * H, 0.13 * H, 0.24 * H * Math.sin(a)), hbV(1, -1, 0)); F.spine.rotation.y = 0.25 * Math.sin(a);
        if (SX.steady) F.root.position.y += Math.abs(Math.sin(t * 9)) * 0.002;
      }
      if (SX.dab && SX.pnt.root.visible) { const p = CANVAS(); p.x += 0.012 * Math.sin(t * 5.3); p.y += 0.008 * Math.sin(t * 7.1); SX.pnt.pointT = p; }
      // ── 第 2 段
      if (SX.pc.room2.g.visible) {
        SX.artK = damp(SX.artK ?? 0, SX.artTo, 2.2, dt); SX.art.position.x = ROOM2.desk.x - 0.05 - 0.025 * SX.artK; SX.story.position.x = ROOM2.desk.x - 0.012 - 0.048 * SX.artK; SX.story.position.z = ROOM2.desk.z + 0.012 - 0.01 * SX.artK; SX.story.rotation.y = 0.5 * SX.artK;
        SX.lidK = damp(SX.lidK ?? 0, SX.lidTo, 2.5, dt); SX.lid.rotation.x = -1.85 * SX.lidK;
        if (SX.typing) { const L = SX.luca; L.hand[0].rotation.x = 0.15 * Math.sin(t * 14); L.hand[1].rotation.x = 0.15 * Math.sin(t * 14 + 2); }
        if (SX.scr === 'code' && SX.scrAt != null) { SX.scrAt -= dt; if (SX.scrAt <= 0) { SX.scrAt = null; hbScr('app'); } }
        SX.lphone.userData.scrM.emissiveIntensity = 0.35 + 0.45 * (SX.scr === 'app' || SX.scr === 'chat' ? 1 : 0);
        SX.ghostK = damp(SX.ghostK ?? 0, SX.ghostTo, 2.5, dt); if (SX.ghost.root.visible) { hbOpacity(SX.ghost, 0.45 * SX.ghostK); if (SX.ghostK < 0.02 && !SX.ghostTo) SX.ghost.root.visible = false; }
        SX.progK = damp(SX.progK ?? 0, SX.progTo, 2.5, dt); for (const F of SX.prog) if (F.root.visible) hbOpacity(F, 0.25 + 0.3 * SX.progK);
        SX.stuGlow = damp(SX.stuGlow ?? 0, SX.stuGlowTo, 2, dt); for (const ph of SX.sphones) ph.userData.scrM.emissiveIntensity = 0.45 + 0.4 * SX.stuGlow;
      }
      // ── 第 3 段
      if (SX.pc.room3.g.visible) {
        for (const o of [SX.coins, SX.stamps]) if (o.userData.dx != null) o.position.x = damp(o.position.x, o.userData.x0 + o.userData.dx, 3, dt);
        SX.collK = damp(SX.collK ?? 0, SX.collGlow ?? 0, 3, dt);
        SX.sepK = damp(SX.sepK ?? 0, SX.fanSepiaTo, 2.2, dt); SX.fan.forEach((c, i) => { const m = c.userData.m; m.color.setRGB(1, 1, 1).lerp(C(0xb8a888), SX.sepK); m.emissiveIntensity = 0.5 * (SX.fanGlowK[i] = damp(SX.fanGlowK[i] ?? 0, SX.fanGlow[i], 3, dt)); });
        SX.dhGlow = damp(SX.dhGlow ?? 0, SX.dhGlowTo, 2, dt); SX.dhM.emissiveIntensity = 0.3 * Math.min(1, SX.dhGlow); SX.dhHalo.material.opacity = 0.22 * Math.max(0, SX.dhGlow - 0.3);
        SX.dhBig = damp(SX.dhBig ?? 0, SX.dhBigTo ?? 0, 2, dt); if (SX.dh.parent === SX.pc.room3.g && !SX.dhFly && !SX.dhHand && SX.dhBig > 0.001) SX.dh.scale.setScalar(1 + 0.8 * SX.dhBig); /* 结尾敦煌那张大一圈，一眼认出是它 */
        // 莫高窟：从明信片的位置长出来，落到地上；收回去时反过来
        SX.mogaoK = damp(SX.mogaoK ?? 0, SX.mogaoTo, 1.6, dt); { const k = SX.mogaoK, e = ease(clamp01(k)), g = SX.mogao; g.visible = k > 0.01; if (g.visible) { const c0 = hbV(ROOM3.card.x, FLR + ROOM3.card.y - 0.012, WALLZ + 0.002), c1 = hbV(ROOM3.card.x, FLR, -0.165); g.position.lerpVectors(c0, c1, e); g.scale.set(Math.max(0.001, 0.11 + 1.09 * e), Math.max(0.001, 0.11 + 1.09 * e), Math.max(0.001, 0.04 + 1.16 * e)); /* 立起来大一圈，是这一刻的主角 */ } }
        /* 九层楼立起来以后墙上那张明信片被它整个挡住：这时藏起来，免得点楼时弹出“postcard”；楼收回去再显出来 */
        if (SX.mogaoK > 0.8) { SX.dh.visible = false; SX.dhHid = true; } else if (SX.dhHid) { SX.dh.visible = true; SX.dhHid = false; }
        // 寄来的明信片：从爸爸手里飞到五岁的她手里
        if (SX.dhFly) { const f = SX.dhFly; f.t += dt / 1.3; const k = clamp01(f.t); if (!f.b) { TH.add(SX.dh); f.a0 = toTH(SX.pc.room3.g, ROOM3.card.x, FLR + ROOM3.card.y, WALLZ); }
          const M0 = SX.maya; M0.root.updateMatrixWorld(true); f.b = toTH(M0.hand[1], 0, -0.01, 0.01); const st = clamp01(k * 2), fly = clamp01(k * 2 - 1);
          const p = st < 1 ? f.a0.clone().lerp(f.a, ease(st)).add(hbV(0, 0.05 * Math.sin(Math.PI * st), 0)) : f.a.clone().lerp(f.b, ease(fly)).add(hbV(0, 0.06 * Math.sin(Math.PI * fly), 0));
          SX.dh.position.copy(p); SX.dh.rotation.set(-0.4 * Math.sin(Math.PI * k), 0.8 * Math.sin(Math.PI * k), 0); SX.dh.scale.setScalar(0.8);
          if (k >= 1) { SX.dhFly = null; SX.dhHand = true; } }
        SX.fanK = damp(SX.fanK ?? 0, SX.fanTo ?? 0, 3, dtR); { const Mr = SX.maya, on = SX.fanK > 0.01 && Mr.root.visible; if (on) { Mr.root.updateMatrixWorld(true); const h = toTH(Mr.hand[1], 0, -0.02 * Mr.H, 0), yaw = Mr.root.rotation.y, cy = Math.cos(yaw), sy = Math.sin(yaw);
          SX.fan.forEach((c, i) => { const dx = (i - 1.5) * 0.027, dy = 0.022 - Math.abs(i - 1.5) * 0.006, dz = 0.012; c.position.set(h.x + dx * cy + dz * sy, h.y + dy, h.z - dx * sy + dz * cy); c.rotation.set(0, yaw, -(i - 1.5) * 0.14); c.scale.setScalar(Math.max(0.001, SX.fanK)); c.visible = true; }); } else for (const c of SX.fan) c.visible = false; }          // 手里举着的一把明信片：跟着手，正面朝着她面对的方向
        if (SX.dhHand) hbFollow(SX.dh, SX.maya.hand[1], 0, -0.05 * HP, 0.016, -0.3, 0, 0, 1.1);
        // 墙上的明信片：一圈圈铺出来（从墙里贴出来、淡入），最后在她身边一圈圈亮起来
        for (const q of SX.rings) { if (q.to > 0) { if (q.d > 0) { q.d -= dt; } else q.k = Math.min(1, q.k + dt / 0.6); } else q.k = Math.max(0, q.k - dtR / 0.35);
          if (q.glowTo > 0) { if (q.gd > 0) q.gd -= dt; else q.glow = damp(q.glow, q.glowTo, 2.2, dt); } else q.glow = damp(q.glow, 0, 4, dtR);
          const vis = q.k > 0.002; q.m.visible = vis; if (vis) { const tr = q.k < 0.999; if (q.mat.transparent !== tr) { q.mat.transparent = tr; q.mat.needsUpdate = true; } q.mat.opacity = q.k; q.m.position.z = 0.006 * (1 - ease(q.k)); q.mat.emissiveIntensity = 0.6 * q.glow; } }
      }
    };
    SX.fanGlowK = [0, 0, 0, 0];
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const entities = {          // 画面里能点、能亮的东西
        bagW: [SX.bagW], bagS: [SX.bagS], bags: [SX.bagW, SX.bagS], clock: [SX.clock], things: [SX.book, SX.phonesOff, SX.racket, SX.mat, SX.pc.easel.g],
        mom: [SX.mom.root, SX.book], teen: [SX.teen.root], player: [SX.player], room2: roots([SX.mom, SX.teen]), yard2: roots([SX.ten, SX.yog]), tennis: [SX.ten.root, SX.racket, SX.ball], yoga: [SX.yog.root, SX.mat],
        painter: [SX.pnt.root], canvas: SX.canvasParts, land: SX.hills, vase: [SX.vase],
        luca: [SX.luca.root], lkid: [SX.luca.root], paints: [SX.art], stories: [SX.story], app: [SX.lphone], pc: [SX.laptop], popbook: [SX.popbook, SX.ghost.root], biz: roots(SX.biz),
        students: roots(SX.stu), world: SX.rugs, screens: SX.sphones,
        maya: [SX.maya.root], mkid: [SX.maya.root], colls: [SX.coins, SX.stamps, SX.pcbox], coins: [SX.coins], stamps: [SX.stamps], cards: [...SX.fan, SX.pcbox], disp: SX.fan, bld: SX.fan.slice(0, 2), lands: SX.fan.slice(2),
        dh: [SX.dh], mogao: [SX.mogao], dad: [SX.dad.root], wall: SX.wall3, wallCards: SX.rings.map((q) => q.m).reverse(),
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
