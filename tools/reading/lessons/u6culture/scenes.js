    // ── How’s Life in France?（八下 Unit 6 Section B 1b，Nancy 从巴黎写给 Diana 的邮件）：台上跟着邮件换三个地方——
    //   Nancy 在巴黎的阁楼房间（右边是一片锌皮屋顶、远处的铁塔）→ 上个月那场聚会的公寓（四条建议的例子都在这一处，不来回换景）→ 结尾 Diana 走进巴黎街头。
    //   三块地的轮廓一样（同一个从书页上隆起的土台），新地铺满了旧地才收；用不着的人依次退场，世界不清空。
    //   主题句（策略框）：每段读到主题句时，那条建议“该怎么做”先在画面里亮出来（门边的钟、客人手里的礼物、对着镜子整理领带、熟人之间才问私事、说法语），随后她的例子演出来。
    //   状语从句由世界演出来：so … that——先看到原因（大家都穿得那么讲究，衣服一件件亮起来），再看到结果（她缩起来，觉得自己傻）；
    //     unless——左边两个不熟的人，一问私事对方就僵住；右边两个老朋友，问什么都笑着答；as soon as——Diana 的脚一踏上巴黎的街，街上的这一切同时亮起来。
    //   -ed / -ing：surprised、embarrassed 亮在人的脸上（人觉得）；surprising、embarrassing 亮在让人这样觉得的那件事上（大家讲究的衣着、上个月那场聚会）。
    //   1 阁楼房间：她坐在书桌前读邮件、笑；转头看窗外的巴黎；一开始一个人（屋里暗下来）；门开了，两个朋友进来；朋友给她讲这里的习俗；墙上的日历翻回上个月，圈着那场聚会；她坐回去打字
    //   2 聚会的公寓（夏天的晚上，暖灯）：门边的钟——准时到晚几分钟是一段暖色，早到是一段红色；她提前 10 分钟到，按门铃；“通常这样才礼貌，对吧？”；
    //     朋友系着围裙、捧着盘子开门，一脸吃惊；他赶回去摆桌子
    //   3 一位客人捧着礼物进门（该怎么做）；她空着两手站在屋里；别的客人一个个递上巧克力、花；她脸红
    //   4 一位客人对着镜子整理领带（该怎么做）；大家的衣着一件件亮起来；窗外是夏天；她的衬衫和短裤；大家穿得那么讲究——她缩起来
    //   5 左边两个不熟的人：一问私事（年龄、家庭、结婚没有、挣多少钱，一样样浮出来）对方就僵住、抱起胳膊；右边两个老朋友笑着聊；换成吃的和墙上的画，大家又笑了
    //   6 她用法语跟大家说话，大家围得更近；主人递给她一盘点心，她说 merci——这个词从她那儿飞出去，经过谁谁就笑起来；
    //     巴黎的街从书页上升起来：Diana 拖着箱子走来，脚一踏上街，街上的一切同时亮起来；Nancy 在咖啡馆门口朝我们挥手：Au revoir!
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd9452b;
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const ucV = (x, y, z) => new V3(x, y, z);
    const ucInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const ucOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const ucPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const ucRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const ucMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(ucV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), ucV(sx, sy, sz));
    const ucMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const ucMergedMesh = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(ucMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : ucInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
    const ucBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const HP = 0.14;          // 大人的身高（TH 单位）
    const FLR = 0.01;          // 两块地的地面一样高：换地方时人不跳
    const CAMV = [0, 1.4];          // 朝着镜头

    // ═════ 地：两块地的轮廓一样，地面、墙、光不同 ═════
    const GO = { rx: 0.56, rz: 0.34, wob: 0.07, seed: 5, rise: 0.13 };
    const ucGround = (colFn) => {
      const g = pageBase({ ...GO, h: () => FLR, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const ucGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return 0; const h = q.surface.heightAt(x / o.scale.x, z / o.scale.z); return Math.max(0, h * o.scale.y + o.position.y); };
    const ucH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, ucGY(q, x, z)); return y; };
    const ucTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    // 地板：一块矩形，伸出土台的地方往里收；fit = 贴图整张铺在这块矩形上（球场的线要对上位置）
    const ucFloor = (x0, x1, z0, z1, mat, ppu, fit) => {
      const s = new THREE.Shape(), pts = [], k = 0.95, push = (x, z) => { const r = Math.hypot(x / GO.rx, z / GO.rz); if (r > k) { x *= k / r; z *= k / r; } pts.push([x, z]); };
      const N = 40; for (let i = 0; i < N; i++) push(x0 + ((x1 - x0) * i) / N, z0); for (let i = 0; i < N; i++) push(x1, z0 + ((z1 - z0) * i) / N); for (let i = 0; i < N; i++) push(x1 - ((x1 - x0) * i) / N, z1); for (let i = 0; i < N; i++) push(x0, z1 - ((z1 - z0) * i) / N);
      pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z));
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = [];
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (fit) uv.push((x - x0) / (x1 - x0), 1 - (z - z0) / (z1 - z0)); else uv.push(x * ppu, -z * ppu); }
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(geo, mat); m.position.y = FLR + 0.0008; m.receiveShadow = true; ucOff(m); return m;
    };
    const ucSlab = (g, mat, x, y, z, w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), mat, g, x, y, z);          // 墙用真尺寸的几何体（不靠缩放）
    // 一面墙（本地坐标沿 x 从 0 到 len），可以开一个洞：[x0, x1, y0, y1]，y0 = 0 就是门
    const ucWallL = (g, mat, len, h, hole, t = 0.012) => {
      if (!hole) { ucSlab(g, mat, len / 2, FLR + h / 2, 0, len, h, t); return; }
      const [x0, x1, y0, y1] = hole;
      ucSlab(g, mat, x0 / 2, FLR + h / 2, 0, x0, h, t); ucSlab(g, mat, (x1 + len) / 2, FLR + h / 2, 0, len - x1, h, t);
      if (y0 > 0) ucSlab(g, mat, (x0 + x1) / 2, FLR + y0 / 2, 0, x1 - x0, y0, t); ucSlab(g, mat, (x0 + x1) / 2, FLR + (y1 + h) / 2, 0, x1 - x0, h - y1, t);
    };

    // ═════ 人 ═════
    // 脸红、低头的那张脸（embarrassed / silly）：和引擎的脸同一套画法，只是眼睛往下看、眉头皱、两颊红
    const ucShyTex = canvasTex(256, 216, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#2b1d18', lip = '#8e3b30', EX = 30, EY = 88;
      for (const sx of [-1, 1]) { const g = x.createRadialGradient(128 + sx * 44, 124, 1, 128 + sx * 44, 124, 24); g.addColorStop(0, 'rgba(222,96,88,0.85)'); g.addColorStop(1, 'rgba(222,96,88,0)'); x.fillStyle = g; x.fillRect(128 + sx * 44 - 26, 98, 52, 52); }
      for (const sx of [-1, 1]) { x.fillStyle = ink; x.beginPath(); x.ellipse(128 + sx * EX, EY + 6, 5.5, 5, 0, 0, 7); x.fill(); x.strokeStyle = ink; x.lineWidth = 4; x.beginPath(); x.arc(128 + sx * EX, EY + 5, 9, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      x.strokeStyle = ink; x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(128 + sx * (EX - 11), 60 - 2 - 1.6 * 6); x.lineTo(128 + sx * (EX + 11), 60 - 2 + 1.6 * 2); x.stroke(); }
      x.strokeStyle = lip; x.lineWidth = 4.5; x.beginPath(); x.moveTo(114, 160); x.quadraticCurveTo(121, 154, 128, 160); x.quadraticCurveTo(135, 166, 142, 160); x.stroke();
    });
    const ucFace = (P, e) => { if (e === 'shy') { P.face = 'focus'; P.blinkNow = false; P.faceM.map = ucShyTex; return; } setFace(P, e); };          // focus 这张脸不眨眼，贴图就一直是这张
    const ucPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.top ?? 0x3c4a5e, 0.85), arm = o.sleeve != null ? mk(o.sleeve, 0.8) : top, legs = o.legs === 'top' ? top : mk(o.legs ?? 0x4a4a52, 0.85), shoe = mk(o.shoe ?? 0x3a3028, 0.6);
      const fore = o.fore != null ? (o.fore === 'skin' ? skin : mk(o.fore, 0.62)) : arm, shin = o.shin != null ? (o.shin === 'skin' ? skin : mk(o.shin, 0.65)) : legs;
      const P = body(H, { thigh: legs, shin, foot: shoe, torso: top, upper: arm, fore, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top; P.legM = legs; P.clothM = new Set([top, arm, o.sleeve != null ? arm : top, o.fore != null && o.fore !== 'skin' ? fore : top, legs]);
      P.handM = mk(o.skin ?? 0xe2bc98, 0.62); for (const h of P.hand) h.children[0].material = P.handM;          // 手单独一份材质：空着的两只手可以单独亮
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, 1.02);
      if (o.short !== false) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.bob) { for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.047 * H, -0.016 * H, -0.006 * H); b.scale.set(0.62, 1.35, 1.15); } const fr = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, -0.01 * H, 0.044 * H, 0.03 * H); fr.scale.set(1.8, 0.55, 0.9); fr.rotation.z = 0.2; }
      if (o.bun) { const b = mesh(new THREE.SphereGeometry(0.024 * H, 12, 10), hair, P.head, 0, 0.03 * H, -0.06 * H); b.scale.set(1, 0.9, 0.9); }
      if (o.collar) { const c = mesh(new THREE.TorusGeometry(0.024 * H, 0.008 * H, 6, 14), mk(o.collar, 0.85), P.spine, 0, 0.318 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.tie) { const tm = mk(o.tie, 0.6); const t = mesh(new THREE.BoxGeometry(0.014 * H, 0.13 * H, 0.004 * H), tm, P.spine, 0, 0.235 * H, 0.052 * H); t.rotation.x = -0.14; P.tieM = tm; P.tie = t; P.clothM.add(tm); }          // 领带
      if (o.lapel) { const lm = mk(o.lapel, 0.8); for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(0.02 * H, 0.12 * H, 0.004 * H), lm, P.spine, s * 0.02 * H, 0.245 * H, 0.05 * H); l.rotation.set(-0.12, 0, -s * 0.28); } P.clothM.add(lm); }          // 西装的翻领（衬衫那一道浅色从中间露出来）
      if (o.dress != null) { const dm = mk(o.dress, 0.75); dm.side = THREE.DoubleSide; const sk = joint(P.hips, 0, 0.1 * H, 0); mesh(skirtGeo(H, 0, 0.055, o.flare ?? 0.12, o.len ?? 0.33, 0.035), dm, sk); P.clothM.add(dm); P.dressM = dm; }
      if (o.necklace) { const nm = mk(0xf2efe6, 0.3); const n = mesh(new THREE.TorusGeometry(0.03 * H, 0.004 * H, 6, 18), nm, P.spine, 0, 0.3 * H, 0.012 * H); n.rotation.x = Math.PI / 2 + 0.5; }
      if (o.apron) { const am = mk(o.apron, 0.85); P.apron = joint(P.spine, 0, 0, 0); const a = mesh(new THREE.BoxGeometry(0.11 * H, 0.3 * H, 0.004 * H), am, P.apron, 0, 0.12 * H, 0.06 * H); a.rotation.x = -0.05; const st = mesh(new THREE.BoxGeometry(0.012 * H, 0.1 * H, 0.003 * H), am, P.apron, 0, 0.3 * H, 0.05 * H); st.rotation.x = -0.4; }          // 围裙：还在准备
      for (const m of mats) m.userData.inkFg = true;
      P.cloth = []; P.root.traverse((q) => { if (q.isMesh && P.clothM.has(q.material)) P.cloth.push(q); });          // 衣着（surprising 亮的是衣服，不是人）
      P.size = new THREE.Group(); while (P.root.children.length) P.size.add(P.root.children[0]); P.root.add(P.size); P.sc = 1;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.op = 1; P.lift = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const ucPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(ucV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(ucV(L[0], 0, L[1])); return out; };
    const ucGo = (F, pts, dur, d = 0, o = {}) => { const P = ucPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const ucStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = ucH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const ucTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const ucIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const ucOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const ucPut = (F, x, z, face, d = 0) => { ucStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) ucIn(F, d); };
    const ucOpacity = (F, k) => { F.op = k; for (const m of F.mats) { const tr = k < 0.999; if (m.transparent !== tr && m !== F.faceM) { m.transparent = tr; m.needsUpdate = true; } if (m !== F.faceM) { m.opacity = k; m.depthWrite = !tr; } } if (F.faceM) F.faceM.opacity = k; };
    const ucShow = (o, d = 0, s1 = 1) => { o.visible = true; if (!SX.tw.has(o)) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const ucHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const ucHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const ucFly = (o, to, dur, h = 0.03, then, d = 0) => {          // 一样东西从它现在的地方沿一条弧线飞到 to（TH 坐标）
      const w = new V3(); o.getWorldPosition(w); const a = TH.worldToLocal(w); if (o.parent !== TH) { TH.add(o); o.rotation.set(0, o.rotation.y, 0); } o.position.copy(a); o.visible = true;
      SX.fly.set(o, { a: a.clone(), b: to.clone(), dur, h, t: -d / dur, then });
    };

    // ═════ 1 阁楼房间（Nancy 在巴黎） ═════
    const WZ = -0.135, DESK = { x: -0.17, z: -0.045 }, RSEAT = [-0.17, -0.088], RDOOR = { x: -0.03 }, CAL = { x: -0.098, y: 0.122 }, RAILX = 0.06;          // WZ：三处的后墙都在这一排（台面往前收，人大一些）
    const DESKY = FLR + 0.053, SEAT = FLR + 0.034;
    const ucPlankTex = (base, seed) => ucTex(256, 256, (x, w, h) => { const r = ucRand(seed); for (let j = 0; j < 8; j++) { const v = Math.floor(r() * 18); x.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(80,60,40,0.35)'; x.fillRect(0, j * 32, w, 2); const cut = Math.floor(r() * w); x.fillRect(cut, j * 32, 2, 32); } }, 1, 1);
    // 日历：只有数字（月份、日期），上个月那一页上圈着聚会那天
    const ucCalTex = (mon, circle) => canvasTex(128, 168, (x, w, h) => {
      x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#5d7387'; x.fillRect(0, 0, w, 44);
      x.fillStyle = '#f6f2e8'; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(mon), w / 2, 24);
      x.font = '13px Arial, sans-serif'; x.fillStyle = '#4a4440'; const first = mon === 7 ? 2 : 5, days = 31;
      for (let d = 1; d <= days; d++) { const k = d - 1 + first, cx = 10 + (k % 7) * 18, cy = 58 + Math.floor(k / 7) * 21; x.fillText(String(d), cx + 1, cy); if (d === circle) { x.strokeStyle = '#d9452b'; x.lineWidth = 3; x.beginPath(); x.arc(cx + 1, cy, 9, 0, 7); x.stroke(); } }
    });
    const ucCalendar = () => {
      const g = new THREE.Group(); ucBox(g, envM(0x7a6650, 0.6), 0, 0.034, 0.001, 0.006, 0.004, 0.004);          // 挂钉
      const back = M(0xffffff, 0.85, { map: ucCalTex(8, 0) }); back.userData.inkKeepTextures = true; back.userData.inkFg = true;
      const pg = mesh(new THREE.PlaneGeometry(0.044, 0.058), back, g, 0, 0, 0.003); SX.calNow = pg;
      const fm = M(0xffffff, 0.85, { map: ucCalTex(7, 20) }); fm.userData.inkKeepTextures = true; fm.userData.inkFg = true; SX.calFM = fm;
      const hinge = (SX.calHinge = joint(g, 0, 0.029, 0.0045)); const pf = mesh(new THREE.PlaneGeometry(0.044, 0.058), fm, hinge, 0, -0.029, 0.0004);
      const pb = mesh(new THREE.PlaneGeometry(0.044, 0.058), ucInk(M(0xe8e2d4, 0.9)), hinge, 0, -0.029, -0.0004); pb.rotation.y = Math.PI;
      SX.calPage = pf; hinge.rotation.x = -Math.PI; hinge.visible = false; for (const m of [pg, pf, pb]) m.userData.noOutline = true; ucPick(g); return g;
    };
    const ucEiffel = (H) => {          // 铁塔：四条腿、三层平台、交叉的钢架，塔身是它真实的铁塔棕
      const parts = [], col = C(0x7b6650), dk = C(0x5e4c3a), beam = (a, b, w, c = col) => { const d = new V3().subVectors(b, a), L = d.length(), m = new THREE.Matrix4(); const q = new THREE.Quaternion().setFromUnitVectors(ucV(0, 1, 0), d.clone().normalize()); m.compose(a.clone().add(b).multiplyScalar(0.5), q, ucV(w, L, w)); parts.push([BOX, m, c]); };
      const lv = [[0, 0.17], [0.2, 0.1], [0.38, 0.06], [0.62, 0.035], [0.93, 0.006]];          // 高度（占全高的比例）和半宽
      for (let i = 0; i < lv.length - 1; i++) { const [y0, r0] = lv[i], [y1, r1] = lv[i + 1]; for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) beam(ucV(sx * r0 * H, y0 * H, sz * r0 * H), ucV(sx * r1 * H, y1 * H, sz * r1 * H), (i < 2 ? 0.016 : 0.01) * H);
        if (i < 3) for (const [ax, az, bx, bz] of [[1, 1, 1, -1], [-1, 1, -1, -1], [1, 1, -1, 1], [1, -1, -1, -1]]) { beam(ucV(ax * r0 * H, y0 * H, az * r0 * H), ucV(bx * r1 * H, y1 * H, bz * r1 * H), 0.005 * H, dk); beam(ucV(bx * r0 * H, y0 * H, bz * r0 * H), ucV(ax * r1 * H, y1 * H, az * r1 * H), 0.005 * H, dk); } }
      for (const [y, r] of [[0.2, 0.115], [0.38, 0.07]]) parts.push([BOX, ucMx(0, y * H, 0, 0, 0, 0, 2 * r * H, 0.018 * H, 2 * r * H), col]);          // 第一、二层平台
      parts.push([BOX, ucMx(0, 0.9 * H, 0, 0, 0, 0, 0.03 * H, 0.03 * H, 0.03 * H), col]); parts.push([CYL, ucMx(0, 0.97 * H, 0, 0, 0, 0, 0.003 * H, 0.08 * H, 0.003 * H), dk]);
      for (const s of [0, Math.PI / 2]) parts.push([new THREE.TorusGeometry(0.1 * H, 0.008 * H, 4, 16, Math.PI), ucMx(0, 0.06 * H, 0, 0, s, 0, 1, 0.9, 1), col]);          // 底下的拱
      const m = ucMergedMesh(parts, 0.7, false); m.castShadow = true; return m;
    };
    const ucRoofs = () => {          // 窗外：一片巴黎的锌皮屋顶（芒萨尔式，斜面上开着老虎窗）、一排排烟囱，越往后越高，像从阁楼望出去
      const parts = [], wall = C(0xddd2bf), zinc = C(0x8e9aa6), zinc2 = C(0x7f8b98), brick = C(0xb59a84), pot = C(0xa77a62), win = C(0x4c5866);
      const blk = (x, z, w, d, h, ry) => {
        const c = Math.cos(ry), sn = Math.sin(ry), at = (dx, y, dz, sx, sy, sz, col, geo = BOX) => parts.push([geo, ucMx(x + dx * c + dz * sn, FLR + y, z - dx * sn + dz * c, 0, ry, 0, sx, sy, sz), col]);
        at(0, h / 2, 0, w, h, d, wall);
        const rh = 0.024, shape = new THREE.Shape(); shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(d / 2 - 0.009, rh); shape.lineTo(-d / 2 + 0.009, rh); shape.closePath();
        const rg = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }); rg.translate(0, 0, -w / 2); rg.rotateY(Math.PI / 2); parts.push([rg, ucMx(x, FLR + h, z, 0, ry, 0), zinc]);
        for (let dx = -w / 2 + 0.014; dx < w / 2 - 0.008; dx += 0.024) { at(dx, h + 0.01, d / 2 - 0.006, 0.009, 0.011, 0.008, zinc2); at(dx, h + 0.01, d / 2 - 0.0015, 0.005, 0.007, 0.002, win); }          // 老虎窗
        if (h > 0.02) for (let dx = -w / 2 + 0.012; dx < w / 2 - 0.006; dx += 0.02) at(dx, h * 0.55, d / 2 + 0.0005, 0.006, Math.min(0.012, h * 0.4), 0.002, win);          // 立面上一排窗
        for (const dx of [-w / 3, w / 4]) { at(dx, h + 0.03, 0, 0.016, 0.02, 0.008, brick); for (let k = 0; k < 3; k++) at(dx - 0.005 + k * 0.005, h + 0.043, 0, 0.0019, 0.008, 0.0019, pot, CYL); }          // 烟囱和一排陶土烟囱管
      };
      blk(0.135, -0.105, 0.1, 0.06, 0.045, 0); blk(0.235, -0.12, 0.09, 0.06, 0.055, 0.08);
      blk(0.15, -0.025, 0.1, 0.058, 0.028, 0.0); blk(0.26, -0.035, 0.1, 0.058, 0.036, -0.06);
      blk(0.14, 0.055, 0.1, 0.055, 0.012, 0.0); blk(0.25, 0.05, 0.1, 0.055, 0.018, 0.05);
      const g = new THREE.Group(); g.add(ucMergedMesh(parts, 0.8, false)); return g;
    };
    const ucRoom = () => {
      const g = new THREE.Group();
      g.add(ucGround((c, x, y, z) => { c.setRGB(0.8, 0.77, 0.7); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 31 + z * 23)); if (x > RAILX + 0.01) c.setRGB(0.74, 0.76, 0.78); if (y < FLR * 0.5) c.setRGB(0.83, 0.81, 0.76); }));
      g.add(ucFloor(-0.5, RAILX, -0.21, 0.32, envM(0xffffff, 0.9, { map: ucPlankTex([190, 160, 122], 3) }), 8));
      const wall = envM(0xe8e0d0, 0.9), trim = envM(0x8c7a64, 0.8);
      // 后墙：门开在右边（靠窗那一头），朋友从这里进来；门外是楼梯间的墙
      { const X0 = -0.38, w = joint(g, X0, 0, WZ), dx = RDOOR.x - X0, len = RAILX - X0; ucWallL(w, wall, len, 0.19, [dx - 0.042, dx + 0.042, 0, 0.15]); ucBox(w, trim, len / 2, FLR + 0.006, 0.007, len, 0.012, 0.003);
        for (const ex of [-0.044, 0.044]) ucBox(w, trim, dx + ex, FLR + 0.076, 0.007, 0.005, 0.152, 0.004); ucBox(w, trim, dx, FLR + 0.152, 0.007, 0.093, 0.005, 0.004);
        ucBox(w, envM(0xcfc8b8, 0.9), dx, FLR + 0.08, -0.05, 0.15, 0.16, 0.006); }
      { const d = (SX.rdoor = joint(g, RDOOR.x - 0.042, FLR, WZ + 0.004)); ucBox(d, envM(0x8a6a4c, 0.8), 0.042, 0.075, 0, 0.084, 0.15, 0.005); mesh(new THREE.SphereGeometry(0.0035, 8, 6), envM(0xc8b070, 0.4), d, 0.074, 0.075, 0.004); }
      // 床、书桌、椅子、台灯、书架上几本书（静止，合成一个网格）
      { const parts = [], wd = C(0xa8865e), dk = C(0x6a5440), sheet = C(0xeeeae0), quilt = C(0x8fa3b4), mt = C(0x5c6670);
        parts.push([BOX, ucMx(-0.31, FLR + 0.016, -0.075, 0, 0, 0, 0.1, 0.024, 0.11), wd]); parts.push([BOX, ucMx(-0.31, FLR + 0.033, -0.075, 0, 0, 0, 0.094, 0.012, 0.104), sheet]);
        parts.push([BOX, ucMx(-0.31, FLR + 0.041, -0.055, 0, 0, 0, 0.096, 0.006, 0.075), quilt]); parts.push([BOX, ucMx(-0.31, FLR + 0.045, -0.111, 0, 0, 0, 0.05, 0.012, 0.022), C(0xf6f3ea)]); parts.push([BOX, ucMx(-0.31, FLR + 0.05, WZ + 0.006, 0, 0, 0, 0.1, 0.05, 0.008), dk]);
        parts.push([BOX, ucMx(DESK.x, DESKY - 0.002, DESK.z, 0, 0, 0, 0.11, 0.005, 0.052), wd]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, ucMx(DESK.x + sx * 0.05, FLR + (DESKY - FLR) / 2, DESK.z + sz * 0.021, 0, 0, 0, 0.004, DESKY - FLR, 0.004), dk]);
        const cz = RSEAT[1]; parts.push([BOX, ucMx(DESK.x, SEAT - 0.002, cz, 0, 0, 0, 0.036, 0.004, 0.032), dk]); parts.push([BOX, ucMx(DESK.x, SEAT + 0.026, cz - 0.017, 0, 0, 0, 0.036, 0.03, 0.004), dk]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, ucMx(DESK.x + sx * 0.015, FLR + (SEAT - FLR) / 2, cz + sz * 0.013, 0, 0, 0, 0.0026, SEAT - FLR, 0.0026), mt]);
        parts.push([CYL, ucMx(DESK.x - 0.042, DESKY + 0.016, DESK.z - 0.012, 0, 0, 0, 0.0015, 0.03, 0.0015), mt]); parts.push([new THREE.ConeGeometry(0.012, 0.014, 12, 1, true), ucMx(DESK.x - 0.042, DESKY + 0.034, DESK.z - 0.012), C(0xe8dcc0)]);          // 台灯
        for (let i = 0; i < 5; i++) parts.push([BOX, ucMx(-0.215 + i * 0.008, FLR + 0.165, WZ + 0.009, 0, 0, i === 3 ? 0.2 : 0, 0.006, 0.03 - (i % 2) * 0.004, 0.018), C([0x7a5a4a, 0x5a6a7a, 0xb89a6a, 0x6a7a5a, 0x9a6a5a][i])]); parts.push([BOX, ucMx(-0.2, FLR + 0.148, WZ + 0.013, 0, 0, 0, 0.06, 0.004, 0.024), wd]);          // 墙上一块搁板，几本书
        g.add(ucMergedMesh(parts, 0.8)); }
      // 法式落地窗外的小阳台：一道铁栏杆（窗开着，后面就是屋顶）
      { const parts = [], ir = C(0x2e2c2c); for (let i = 0; i <= 21; i++) parts.push([BOX, ucMx(RAILX, FLR + 0.024, WZ + 0.004 + i * 0.0105, 0, 0, 0, 0.0016, 0.048, 0.0016), ir]); parts.push([BOX, ucMx(RAILX, FLR + 0.049, WZ + 0.114, 0, 0, 0, 0.004, 0.003, 0.224), ir]); parts.push([BOX, ucMx(RAILX, FLR + 0.006, WZ + 0.114, 0, 0, 0, 0.003, 0.003, 0.224), ir]);
        for (let i = 0; i < 7; i++) parts.push([new THREE.TorusGeometry(0.006, 0.0012, 4, 10), ucMx(RAILX, FLR + 0.036, WZ + 0.02 + i * 0.03, 0, Math.PI / 2, 0), ir]);          // 栏杆上的小卷花
        parts.push([CYL, ucMx(RAILX - 0.012, FLR + 0.006, 0.04, 0, 0, 0, 0.012, 0.012, 0.012), C(0x9a6a4a)]); g.add(ucMergedMesh(parts, 0.5)); }
      { const pm = envM(0x5f7a4c, 0.85); for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(0.009, 8, 6), pm, g, RAILX - 0.012 + (i % 2) * 0.006 - 0.003, FLR + 0.022 + (i > 1 ? 0.006 : 0), 0.04 + (i - 1.5) * 0.006); }          // 栏杆边一盆小盆栽
      SX.cal = ucCalendar(); SX.cal.position.set(CAL.x, FLR + CAL.y, WZ + 0.007); g.add(SX.cal);
      // 笔记本电脑：屏幕朝着她（她坐在书桌后面、朝着我们）；屏幕的光照在她脸上
      { const lp = (SX.laptop = joint(g, DESK.x + 0.01, DESKY + 0.001, DESK.z - 0.004)), lm = ucInk(M(0xb8bcc2, 0.35)); ucBox(lp, lm, 0, 0.0012, 0, 0.044, 0.0024, 0.03);
        const lid = joint(lp, 0, 0.0024, 0.015); lid.rotation.x = 0.18; ucBox(lid, lm, 0, 0.015, 0, 0.044, 0.03, 0.0022);
        const sm = new THREE.MeshBasicMaterial({ color: 0xe8f0ff, toneMapped: false }); const scr = mesh(new THREE.PlaneGeometry(0.04, 0.026), sm, lid, 0, 0.015, -0.0013); scr.rotation.y = Math.PI; scr.userData.noOutline = true; SX.screenM = sm;
        SX.scrGlow = glowHalo(0.05, 0xcfe0ff, 0.0); SX.scrGlow.position.set(0, 0.02, -0.02); lid.add(SX.scrGlow); ucPick(lp); }
      g.add(SX.roofs = ucRoofs());
      SX.eiffel = ucEiffel(0.21); SX.eiffel.position.set(0.31, FLR, -0.2); SX.eiffel.rotation.y = 0.5; g.add(SX.eiffel);
      SX.sunR = glowPool(0.2, 0xffd08a, 0.0); SX.sunR.position.set(0.22, FLR + 0.05, -0.05); SX.sunR.scale.set(1.2, 0.8, 1); g.add(SX.sunR);          // 一道午后的阳光扫过屋顶
      return g;
    };

    // ═════ 2 聚会的公寓（上个月，夏天的晚上） ═════
    const DOOR = { x: -0.215 }, CLOCK = { x: -0.125, y: 0.15 }, CONSOLE = { x: -0.12, z: WZ + 0.022 }, PAINT = { x: 0.0, y: 0.122 }, FP = { x: 0.11 }, TABLE = { x: 0.205, z: -0.05 };
    const WIN = { a: [0.27, WZ], b: [0.38, 0.07] };
    const ucParquetTex = () => ucTex(256, 256, (x, w, h) => { const r = ucRand(8); x.fillStyle = '#b38a5e'; x.fillRect(0, 0, w, h);
      for (let i = -8; i < 16; i++) for (let j = 0; j < 16; j++) { const v = Math.floor(r() * 26) - 10, X0 = i * 32 + (j % 2) * 16, Y0 = j * 16; x.save(); x.translate(X0, Y0); x.rotate((j % 2 ? 1 : -1) * Math.PI / 4); x.fillStyle = `rgb(${176 + v},${136 + v},${92 + v})`; x.fillRect(0, 0, 30, 10); x.strokeStyle = 'rgba(70,48,28,0.35)'; x.lineWidth = 1; x.strokeRect(0, 0, 30, 10); x.restore(); } }, 1, 1);          // 人字拼的木地板
    const ucClockTex = () => canvasTex(160, 160, (x, w, h) => { x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(80, 80, 78, 0, 7); x.fill(); x.strokeStyle = '#3a332c'; x.lineCap = 'round';
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 66 : 60; x.lineWidth = i % 5 ? 1.5 : 3.5; x.beginPath(); x.moveTo(80 + Math.sin(a) * r0, 80 - Math.cos(a) * r0); x.lineTo(80 + Math.sin(a) * 72, 80 - Math.cos(a) * 72); x.stroke(); }
      x.fillStyle = '#3a332c'; x.font = 'bold 22px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [n, a] of [[12, 0], [3, 0.25], [6, 0.5], [9, 0.75]]) x.fillText(String(n), 80 + Math.sin(a * Math.PI * 2) * 46, 82 - Math.cos(a * Math.PI * 2) * 46); });
    const ucClock = () => {          // 门边的挂钟：聚会八点开始（分针在 12）；准时到晚几分钟是一段暖色，早到是一段红色
      const g = new THREE.Group(), R = 0.036, fr = ucInk(M(0x6a5034, 0.45)); const ring = mesh(new THREE.TorusGeometry(R, 0.0035, 8, 40), fr, g); ring.userData.clk = true;
      const fm = M(0xffffff, 0.8, { map: ucClockTex() }); fm.userData.inkKeepTextures = true; fm.userData.inkFg = true; const face = mesh(new THREE.CircleGeometry(R, 40), fm, g, 0, 0, 0.0005); face.userData.noOutline = true;
      const zone = (a0, len, col) => { const m = new THREE.Mesh(new THREE.RingGeometry(R * 0.2, R * 0.86, 32, 1, Math.PI / 2 - a0 - len, len), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.position.z = 0.0011; m.userData.noOutline = true; m.raycast = () => {}; g.add(m); return m; };
      SX.zoneOk = zone(0, (10 / 60) * Math.PI * 2, 0xe9b44c); SX.zoneEarly = zone(-(10 / 60) * Math.PI * 2, (10 / 60) * Math.PI * 2, LESSON_ACCENT);          // 12 到 2：准时、晚几分钟；10 到 12：早到
      const hm = ucInk(M(0x2a2420, 0.5)); SX.hourH = joint(g, 0, 0, 0.0022); ucBox(SX.hourH, hm, 0, 0.008, 0, 0.0028, 0.018, 0.001); SX.minH = joint(g, 0, 0, 0.0028); ucBox(SX.minH, hm, 0, 0.012, 0, 0.0018, 0.026, 0.001);
      mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.002, 10), hm, g, 0, 0, 0.0032).rotation.x = Math.PI / 2; ucPick(g); return g;
    };
    const ucPaintTex = () => canvasTex(180, 128, (x, w, h) => {          // 墙上一幅印象派风格的画：池塘、睡莲、岸边的柳
      const r = ucRand(21), gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb0b8'); gr.addColorStop(1, '#4f7a86'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const cx = r() * w, cy = r() * h; x.fillStyle = ['rgba(120,160,150,0.5)', 'rgba(190,210,200,0.45)', 'rgba(70,110,120,0.5)', 'rgba(150,180,120,0.45)'][i % 4]; x.fillRect(cx, cy, 6 + r() * 8, 2 + r() * 2); }
      for (let i = 0; i < 22; i++) { const cx = 10 + r() * (w - 20), cy = h * 0.45 + r() * h * 0.5; x.fillStyle = 'rgba(90,130,80,0.85)'; x.beginPath(); x.ellipse(cx, cy, 9 + r() * 5, 3 + r() * 2, 0, 0, 7); x.fill(); if (i % 3 === 0) { x.fillStyle = '#e9c6cf'; x.beginPath(); x.arc(cx + 2, cy - 1, 2.6, 0, 7); x.fill(); } }
      for (let i = 0; i < 40; i++) { const cx = r() * w; x.strokeStyle = 'rgba(70,100,60,0.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 0); x.quadraticCurveTo(cx + 6, 20, cx + 2 + r() * 6, 30 + r() * 26); x.stroke(); }
    });
    const ucDuskTex = () => canvasTex(128, 160, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9dbcd8'); gr.addColorStop(0.6, '#e9d8bc'); gr.addColorStop(1, '#f6dcae'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(120,130,150,0.45)'; for (let i = 0; i < 8; i++) { const bx = i * 17, bh = 18 + ((i * 37) % 22); x.fillRect(bx, h - bh, 15, bh); x.beginPath(); x.moveTo(bx, h - bh); x.lineTo(bx + 7.5, h - bh - 8); x.lineTo(bx + 15, h - bh); x.fill(); } });          // 夏天傍晚的天，远处一排屋顶
    const ucSalon = () => {
      const g = new THREE.Group();
      g.add(ucGround((c, x, y, z) => { c.setRGB(0.78, 0.72, 0.64); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 29 + z * 19)); if (y < FLR * 0.5) c.setRGB(0.82, 0.78, 0.72); }));
      g.add(ucFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.75, { map: ucParquetTex() }), 7));
      const wall = envM(0xece3d2, 0.9), mould = envM(0xf6f0e4, 0.85), trim = envM(0xd9cfbc, 0.8);
      // 后墙：线脚围成的墙板（奥斯曼式公寓），左边一扇高门
      { const X0 = -0.38, w = joint(g, X0, 0, WZ), dx = DOOR.x - X0, len = WIN.a[0] - X0; ucWallL(w, wall, len, 0.2, [dx - 0.045, dx + 0.045, 0, 0.165]); ucBox(w, trim, len / 2, FLR + 0.008, 0.007, len, 0.016, 0.003); ucBox(w, mould, len / 2, FLR + 0.194, 0.008, len, 0.012, 0.006);
        const parts = []; for (const [cx, wd] of [[DOOR.x - X0 - 0.11, 0.1], [PAINT.x - X0, 0.12], [TABLE.x - X0 + 0.0, 0.12]]) { for (const [y, hh] of [[0.03, 0.04], [0.105, 0.09]]) { const y0 = FLR + y; for (const [ox, oy, sw, sh] of [[0, -hh / 2, wd, 0.003], [0, hh / 2, wd, 0.003], [-wd / 2, 0, 0.003, hh], [wd / 2, 0, 0.003, hh]]) parts.push([BOX, ucMx(cx + ox, y0 + hh / 2 + oy, 0.0075, 0, 0, 0, sw, sh, 0.003), C(0xf8f3e8)]); } }
        w.add(ucMergedMesh(parts, 0.85));
        for (const ex of [-0.047, 0.047]) ucBox(w, mould, dx + ex, FLR + 0.083, 0.007, 0.006, 0.166, 0.005); ucBox(w, mould, dx, FLR + 0.166, 0.007, 0.1, 0.007, 0.005);
        ucBox(w, envM(0xd8cdb6, 0.9), dx, FLR + 0.085, -0.05, 0.16, 0.17, 0.006); }          // 门外楼道的墙
      { const d = (SX.door = joint(g, DOOR.x - 0.045, FLR, WZ + 0.004)); ucBox(d, envM(0xe4dccb, 0.8), 0.045, 0.082, 0, 0.09, 0.164, 0.006); for (const y of [0.045, 0.12]) ucBox(d, envM(0xd4cab4, 0.8), 0.045, y, 0.0035, 0.06, 0.05, 0.002); mesh(new THREE.SphereGeometry(0.0038, 8, 6), envM(0xc8a850, 0.35), d, 0.08, 0.08, 0.006); }
      SX.clock = ucClock(); SX.clock.position.set(CLOCK.x, FLR + CLOCK.y, WZ + 0.009); g.add(SX.clock);
      // 门边的小桌（礼物放在这里）
      { const parts = [], wd = C(0x7a5a3e); parts.push([BOX, ucMx(CONSOLE.x, FLR + 0.044, CONSOLE.z, 0, 0, 0, 0.1, 0.005, 0.03), wd]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, ucMx(CONSOLE.x + sx * 0.046, FLR + 0.022, CONSOLE.z + sz * 0.011, 0, 0, 0, 0.003, 0.044, 0.003), wd]); g.add(ucMergedMesh(parts, 0.6)); }
      // 墙上的画（culture）
      { const pg = (SX.paint = joint(g, PAINT.x, FLR + PAINT.y, WZ + 0.008)), gm = ucInk(M(0xb89a52, 0.35)); for (const [ox, oy, sw, sh] of [[0, 0.034, 0.1, 0.008], [0, -0.034, 0.1, 0.008], [-0.046, 0, 0.008, 0.076], [0.046, 0, 0.008, 0.076]]) ucBox(pg, gm, ox, oy, 0.002, sw, sh, 0.005);
        const pm = M(0xffffff, 0.85, { map: ucPaintTex() }); pm.userData.inkKeepTextures = true; pm.userData.inkFg = true; const cv = mesh(new THREE.PlaneGeometry(0.088, 0.062), pm, pg, 0, 0, 0.001); cv.userData.noOutline = true; ucPick(pg); }
      // 壁炉和上面的大镜子
      { const parts = [], mb = C(0xe9e4da), dk = C(0x4a4440); parts.push([BOX, ucMx(FP.x, FLR + 0.052, WZ + 0.013, 0, 0, 0, 0.11, 0.007, 0.03), mb]); for (const sx of [-1, 1]) parts.push([BOX, ucMx(FP.x + sx * 0.045, FLR + 0.026, WZ + 0.012, 0, 0, 0, 0.016, 0.05, 0.024), mb]); parts.push([BOX, ucMx(FP.x, FLR + 0.025, WZ + 0.006, 0, 0, 0, 0.075, 0.048, 0.008), dk]); g.add(ucMergedMesh(parts, 0.4)); }
      { const mr = (SX.mirror = joint(g, FP.x, FLR + 0.118, WZ + 0.007)), gm = ucInk(M(0xc2a45c, 0.3)); for (const [ox, oy, sw, sh] of [[0, 0.06, 0.084, 0.008], [0, -0.06, 0.084, 0.008], [-0.038, 0, 0.008, 0.128], [0.038, 0, 0.008, 0.128]]) ucBox(mr, gm, ox, oy, 0.002, sw, sh, 0.006);
        const gl = ucInk(M(0xffffff, 0.15, { map: canvasTex(64, 104, (x, w, h) => { const g2 = x.createLinearGradient(0, 0, w, h); g2.addColorStop(0, '#d9e2e6'); g2.addColorStop(0.5, '#aebcc4'); g2.addColorStop(1, '#c8d2d8'); x.fillStyle = g2; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.moveTo(8, 0); x.lineTo(22, 0); x.lineTo(2, 40); x.lineTo(-12, 40); x.fill(); x.beginPath(); x.moveTo(30, 0); x.lineTo(35, 0); x.lineTo(15, 40); x.lineTo(10, 40); x.fill(); }) })); gl.userData.inkKeepTextures = true; SX.glassM = gl; mesh(new THREE.PlaneGeometry(0.07, 0.114), gl, mr, 0, 0, 0.001).userData.noOutline = true; ucPick(mr); }
      // 右边斜着朝外开的墙：两扇高窗，外面是夏天傍晚的天
      { const a = WIN.a, b = WIN.b, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const w = joint(g, a[0], 0, a[1]); w.rotation.y = -ang; const h0 = 0.03, h1 = 0.175; const holes = [[0.035, 0.1], [0.13, 0.195]];
        ucSlab(w, wall, 0.0175, FLR + 0.1, 0, 0.035, 0.2, 0.012); ucSlab(w, wall, 0.115, FLR + 0.1, 0, 0.03, 0.2, 0.012); ucSlab(w, wall, (0.195 + len) / 2, FLR + 0.1, 0, len - 0.195, 0.2, 0.012);
        for (const [x0, x1] of holes) { ucSlab(w, wall, (x0 + x1) / 2, FLR + h0 / 2, 0, x1 - x0, h0, 0.012); ucSlab(w, wall, (x0 + x1) / 2, FLR + (h1 + 0.2) / 2, 0, x1 - x0, 0.2 - h1, 0.012);
          const fm = envM(0xf4f0e6, 0.7); for (const x of [x0, (x0 + x1) / 2, x1]) ucBox(w, fm, x, FLR + (h0 + h1) / 2, 0, 0.005, h1 - h0, 0.014); for (const y of [h0, h1, h0 + (h1 - h0) * 0.62]) ucBox(w, fm, (x0 + x1) / 2, FLR + y, 0, x1 - x0, 0.004, 0.014);
          const sky = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, h1 - h0), new THREE.MeshBasicMaterial({ map: ucDuskTex(), toneMapped: false })); sky.position.set((x0 + x1) / 2, FLR + (h0 + h1) / 2, -0.008); w.add(sky); ucOff(sky);
        }
        SX.winHalo = glowHalo(0.12, 0xffd2a0, 0.0); SX.winHalo.position.set(0.115, FLR + 0.1, 0.02); w.add(SX.winHalo); SX.winWall = w; }
      // 餐桌：白桌布、靠墙那边三把椅子、两支蜡烛；盘子、杯子在第 2 段摆上去
      { const parts = [], cloth = C(0xf3efe6), wd = C(0x6e4e36); parts.push([BOX, ucMx(TABLE.x, FLR + 0.048, TABLE.z, 0, 0, 0, 0.14, 0.004, 0.066), cloth]); parts.push([BOX, ucMx(TABLE.x, FLR + 0.036, TABLE.z + 0.033, 0, 0, 0, 0.14, 0.024, 0.002), cloth]); parts.push([BOX, ucMx(TABLE.x - 0.07, FLR + 0.036, TABLE.z, 0, 0, 0, 0.002, 0.024, 0.066), cloth]); parts.push([BOX, ucMx(TABLE.x + 0.07, FLR + 0.036, TABLE.z, 0, 0, 0, 0.002, 0.024, 0.066), cloth]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, ucMx(TABLE.x + sx * 0.06, FLR + 0.012, TABLE.z + sz * 0.026, 0, 0, 0, 0.004, 0.024, 0.004), wd]);
        for (const dx of [-0.045, 0, 0.045]) { const cz = TABLE.z - 0.048; parts.push([BOX, ucMx(TABLE.x + dx, FLR + 0.03, cz, 0, 0, 0, 0.032, 0.004, 0.03), wd]); parts.push([BOX, ucMx(TABLE.x + dx, FLR + 0.055, cz - 0.014, 0, 0, 0, 0.032, 0.05, 0.004), wd]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, ucMx(TABLE.x + dx + sx * 0.013, FLR + 0.015, cz + sz * 0.012, 0, 0, 0, 0.003, 0.03, 0.003), wd]); }
        for (const dx of [-0.03, 0.03]) { parts.push([CYL, ucMx(TABLE.x + dx, FLR + 0.058, TABLE.z - 0.015, 0, 0, 0, 0.0035, 0.016, 0.0035), C(0xc2a45c)]); parts.push([CYL, ucMx(TABLE.x + dx, FLR + 0.074, TABLE.z - 0.015, 0, 0, 0, 0.0022, 0.018, 0.0022), C(0xf6f1e4)]); }
        g.add(ucMergedMesh(parts, 0.8)); SX.flames = [-0.03, 0.03].map((dx) => { const f = glowHalo(0.018, 0xffc070, 0.0); f.position.set(TABLE.x + dx, FLR + 0.088, TABLE.z - 0.015); g.add(f); return f; }); }
      // 落地灯、灯下一圈暖光
      { const parts = [], br = C(0xb89a5a); parts.push([CYL, ucMx(-0.35, FLR + 0.07, -0.1, 0, 0, 0, 0.002, 0.14, 0.002), br]); parts.push([CYL, ucMx(-0.35, FLR + 0.002, -0.1, 0, 0, 0, 0.014, 0.004, 0.014), br]); parts.push([new THREE.CylinderGeometry(0.014, 0.022, 0.024, 16, 1, true), ucMx(-0.35, FLR + 0.145, -0.1), C(0xf2e2c2)]); g.add(ucMergedMesh(parts, 0.7));
        SX.lampH = glowHalo(0.06, 0xffd08a, 0.0); SX.lampH.position.set(-0.35, FLR + 0.145, -0.1); g.add(SX.lampH); }
      SX.salonPools = [[-0.25, -0.05], [-0.03, 0.02], [0.2, -0.03]].map(([x, z]) => { const p = glowPool(0.18, 0xffc078, 0.0); p.position.set(x, FLR + 0.0018, z); g.add(p); return p; });
      return g;
    };
    // 餐具：盘子、杯子（第 2 段他一样样摆上去）
    const PLACES = [[-0.045, -0.008], [0, -0.008], [0.045, -0.008], [-0.045, 0.02], [0.045, 0.02]];
    const ucPlate = () => { const g = new THREE.Group(), pm = ucInk(M(0xfbf8f0, 0.35)); mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.002, 18), pm, g); const gl = ucInk(M(0xdfe8ee, 0.1, { transparent: true, opacity: 0.7 })); mesh(new THREE.CylinderGeometry(0.0028, 0.0022, 0.012, 10), gl, g, 0.012, 0.006, -0.006); return g; };

    // ═════ 道具：礼物、私事、吃的 ═════
    const ucGiftBox = () => { const g = new THREE.Group(); ucBox(g, ucInk(M(0x5f7f9a, 0.6)), 0, 0.009, 0, 0.022, 0.018, 0.018); const rb = ucInk(M(LESSON_ACCENT, 0.5)); ucBox(g, rb, 0, 0.009, 0, 0.0232, 0.0185, 0.004); ucBox(g, rb, 0, 0.009, 0, 0.004, 0.0185, 0.0192); for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.004, 0.0013, 5, 10), rb, g, s * 0.004, 0.0195, 0); b.rotation.y = Math.PI / 2; } ucPick(g); return g; };
    const ucChocs = () => { const g = new THREE.Group(); ucBox(g, ucInk(M(0x5a3626, 0.55)), 0, 0.004, 0, 0.03, 0.008, 0.02); ucBox(g, ucInk(M(0xc8a04a, 0.35)), 0, 0.0082, 0, 0.031, 0.0006, 0.004); ucBox(g, ucInk(M(0xc8a04a, 0.35)), 0, 0.0082, 0, 0.004, 0.0006, 0.021); const k = mesh(new THREE.SphereGeometry(0.0034, 8, 6), ucInk(M(0xc8a04a, 0.35)), g, 0, 0.0088, 0); k.scale.y = 0.5; ucPick(g); return g; };          // 一盒巧克力：深棕的盒子、金色的丝带
    const ucFlowers = (cols) => { const g = new THREE.Group(), wr = ucInk(M(0xd9c9a6, 0.85)); wr.side = THREE.DoubleSide; const c = mesh(new THREE.ConeGeometry(0.011, 0.03, 10, 1, true), wr, g, 0, 0.0, 0); c.rotation.x = Math.PI;
      const lf = ucInk(M(0x5e8050, 0.8)); for (let i = 0; i < 4; i++) { const a = i * 1.6, l = mesh(new THREE.SphereGeometry(0.004, 6, 5), lf, g, Math.cos(a) * 0.007, 0.016, Math.sin(a) * 0.007); l.scale.set(1, 0.5, 1.6); }
      cols.forEach((col, i) => { const a = (i / cols.length) * Math.PI * 2, r = i === 0 ? 0 : 0.0065; mesh(new THREE.SphereGeometry(0.0045, 10, 8), ucInk(M(col, 0.6)), g, Math.cos(a) * r, 0.02 + (i === 0 ? 0.003 : 0), Math.sin(a) * r); }); ucPick(g); return g; };          // 一束花：牛皮纸包着
    const ucQMark = () => { const g = new THREE.Group(), m = ucInk(M(LESSON_ACCENT, 0.5)); const t = mesh(new THREE.TorusGeometry(0.0075, 0.0022, 8, 20, Math.PI * 1.5), m, g, 0, 0.012, 0); t.rotation.z = -Math.PI / 2; mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.006, 8), m, g, 0, 0.0018, 0); mesh(new THREE.SphereGeometry(0.0026, 8, 6), m, g, 0, -0.0072, 0); ucPick(g); return g; };          // 立体的问号：私人问题
    const ucCake = () => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.009, 16), ucInk(M(0xf2e6d2, 0.7)), g, 0, 0.0045, 0); mesh(new THREE.CylinderGeometry(0.0112, 0.0112, 0.002, 16), ucInk(M(0xe6a9a4, 0.6)), g, 0, 0.009, 0);
      for (let i = 0; i < 3; i++) { const a = i * 2.1; mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.008, 6), ucInk(M(0xf6f0e0, 0.6)), g, Math.cos(a) * 0.005, 0.014, Math.sin(a) * 0.005); const f = mesh(new THREE.SphereGeometry(0.0016, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffc860, toneMapped: false }), g, Math.cos(a) * 0.005, 0.0195, Math.sin(a) * 0.005); f.scale.y = 1.6; f.userData.noOutline = true; } ucPick(g); return g; };          // 年龄：插着蜡烛的蛋糕（几岁了？）
    const ucFamily = () => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.0016, 20), ucInk(M(0xd8cdb8, 0.8)), g); for (const [x, h, c] of [[-0.008, 0.018, 0x5a6a86], [0.008, 0.017, 0xa86a5a], [0.0, 0.011, 0xd8b04a]]) { mesh(new THREE.CylinderGeometry(0.0032, 0.0042, h * 0.7, 10), ucInk(M(c, 0.7)), g, x, h * 0.35, x === 0 ? 0.006 : 0); mesh(new THREE.SphereGeometry(0.0033, 10, 8), ucInk(M(0xe2bc98, 0.6)), g, x, h * 0.7 + 0.003, x === 0 ? 0.006 : 0); } ucPick(g); return g; };          // 家庭：一家三口
    const ucRings = () => { const g = new THREE.Group(), gm = ucInk(M(0xd8b45a, 0.25, { metalness: 0.4 })); const a = mesh(new THREE.TorusGeometry(0.0062, 0.0016, 8, 24), gm, g, -0.0032, 0.008, 0); const b = mesh(new THREE.TorusGeometry(0.0062, 0.0016, 8, 24), gm, g, 0.0032, 0.008, 0); b.rotation.y = Math.PI / 2; a.rotation.x = 0.2; ucPick(g); return g; };          // 结婚了没有：两枚套在一起的戒指
    const ucMoney = () => { const g = new THREE.Group(), gm = ucInk(M(0xc8a656, 0.35, { metalness: 0.3 })); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.0018, 14), gm, g, 0.006, 0.001 + i * 0.002, 0); const n = ucBox(g, ucInk(M(0x8aa882, 0.8)), -0.006, 0.002, 0.002, 0.02, 0.0012, 0.011); n.rotation.y = 0.3; ucPick(g); return g; };          // 挣多少钱：一摞硬币、一张钞票
    const ucCheese = () => { const g = new THREE.Group(); ucBox(g, ucInk(M(0xa07850, 0.7)), 0, 0.0015, 0, 0.034, 0.003, 0.018); const cm = ucInk(M(0xf0d48a, 0.6)); for (const [x, z] of [[-0.009, -0.003], [0.002, 0.004]]) { const w = mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.005, 3), cm, g, x, 0.0055, z); w.rotation.y = 0.4; } const br = mesh(new THREE.CapsuleGeometry(0.0028, 0.026, 4, 8), ucInk(M(0xc89a5a, 0.7)), g, 0.006, 0.0055, -0.005); br.rotation.z = Math.PI / 2; br.rotation.y = 0.2; return g; };          // 吃的：不接射线（Nancy 双手捧着它时，不挡住点她身子；点它靠包围盒）：一块木板上的奶酪和长棍面包

    // ═════ 3 巴黎的街（结尾） ═════
    const ucCobbleTex = () => ucTex(256, 256, (x, w, h) => { const r = ucRand(31); x.fillStyle = '#8c8a86'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = Math.floor(r() * 30) - 12; x.fillStyle = `rgb(${164 + v},${160 + v},${152 + v})`; const ox = (j % 2) * 8; x.beginPath(); x.roundRect ? x.roundRect(i * 16 + ox + 1, j * 16 + 1, 14, 14, 4) : x.rect(i * 16 + ox + 1, j * 16 + 1, 14, 14); x.fill(); } }, 1, 1);          // 石块铺的路
    const ucStreet = () => {
      const g = new THREE.Group();
      g.add(ucGround((c, x, y, z) => { c.setRGB(0.74, 0.74, 0.72); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 27 + z * 17)); if (y < FLR * 0.5) c.setRGB(0.8, 0.8, 0.78); }));
      g.add(ucFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.85, { map: ucCobbleTex() }), 3.2));
      { const parts = [], stone = C(0xe2d6bf), stone2 = C(0xd6c9b0), zinc = C(0x8d99a5), win = C(0x55606c), wf = C(0xf2ece0), ir = C(0x2e2c2c), X0 = -0.38, X1 = 0.2, Z = WZ, len = X1 - X0;
        parts.push([BOX, ucMx((X0 + X1) / 2, FLR + 0.075, Z - 0.02, 0, 0, 0, len, 0.15, 0.04), stone]);          // 奥斯曼式的石头立面
        for (const y of [0.075, 0.147]) parts.push([BOX, ucMx((X0 + X1) / 2, FLR + y, Z + 0.002, 0, 0, 0, len, 0.006, 0.006), stone2]);          // 每层之间一道石檐
        for (let i = 0; i < 6; i++) { const x = X0 + 0.05 + i * 0.096; for (const y of [0.115]) { parts.push([BOX, ucMx(x, FLR + y - 0.004, Z + 0.0005, 0, 0, 0, 0.034, 0.05, 0.002), win]); parts.push([BOX, ucMx(x, FLR + y - 0.004, Z + 0.0015, 0, 0, 0, 0.002, 0.05, 0.002), wf]); parts.push([BOX, ucMx(x, FLR + y + 0.022, Z + 0.003, 0, 0, 0, 0.04, 0.004, 0.004), stone2]); }
          parts.push([BOX, ucMx(x, FLR + 0.088, Z + 0.006, 0, 0, 0, 0.042, 0.003, 0.01), ir]); for (let k = 0; k <= 6; k++) parts.push([BOX, ucMx(x - 0.021 + k * 0.007, FLR + 0.095, Z + 0.011, 0, 0, 0, 0.0012, 0.014, 0.0012), ir]); parts.push([BOX, ucMx(x, FLR + 0.102, Z + 0.011, 0, 0, 0, 0.042, 0.0018, 0.0018), ir]); }          // 二楼的窗都带一个小铁阳台
        const sh = new THREE.Shape(); sh.moveTo(-0.02, 0); sh.lineTo(0.022, 0); sh.lineTo(0.0, 0.05); sh.lineTo(-0.02, 0.05); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); rg.translate(0, 0, -len / 2); rg.rotateY(Math.PI / 2);
        parts.push([rg, ucMx((X0 + X1) / 2, FLR + 0.15, Z - 0.02, 0, 0, 0), zinc]);          // 锌皮的芒萨尔屋顶
        for (let i = 0; i < 5; i++) { const x = X0 + 0.1 + i * 0.12; parts.push([BOX, ucMx(x, FLR + 0.172, Z - 0.003, 0, 0, 0, 0.02, 0.026, 0.012), stone]); parts.push([BOX, ucMx(x, FLR + 0.17, Z + 0.0035, 0, 0, 0, 0.012, 0.016, 0.002), win]); }
        for (const x of [X0 + 0.15, X1 - 0.12]) { parts.push([BOX, ucMx(x, FLR + 0.212, Z - 0.03, 0, 0, 0, 0.03, 0.03, 0.014), C(0xb59a84)]); for (let k = 0; k < 3; k++) parts.push([CYL, ucMx(x - 0.008 + k * 0.008, FLR + 0.232, Z - 0.03, 0, 0, 0, 0.003, 0.012, 0.003), C(0xa77a62)]); }
        // 底层：左边一扇蓝门，右边是咖啡馆的门面（深绿）
        parts.push([BOX, ucMx(-0.24, FLR + 0.035, Z + 0.001, 0, 0, 0, 0.04, 0.07, 0.003), C(0x2f4766)]); parts.push([BOX, ucMx(-0.24, FLR + 0.074, Z + 0.002, 0, 0, 0, 0.046, 0.006, 0.004), stone2]);
        parts.push([BOX, ucMx(0.075, FLR + 0.035, Z + 0.002, 0, 0, 0, 0.22, 0.07, 0.004), C(0x2f4a3e)]); for (let i = 0; i < 4; i++) parts.push([BOX, ucMx(-0.008 + i * 0.055, FLR + 0.038, Z + 0.0045, 0, 0, 0, 0.044, 0.05, 0.002), C(0xe6c98e)]);          // 咖啡馆亮着暖灯的玻璃窗
        const m = ucMergedMesh(parts, 0.85); g.add(m); }
      // 咖啡馆的遮阳篷（深绿，白边）
      { const aw = envM(0x3f6b55, 0.85), ed = envM(0xf2ece0, 0.85); const a = mesh(new THREE.BoxGeometry(0.23, 0.003, 0.05), aw, g, 0.075, FLR + 0.086, WZ + 0.024); a.rotation.x = 0.32; ucBox(g, ed, 0.075, FLR + 0.077, WZ + 0.048, 0.23, 0.01, 0.002); }
      // 门上挂着的法国国旗（真实的颜色）
      { const fl = joint(g, -0.24, FLR + 0.1, WZ + 0.004); const pole = mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.07, 6), envM(0x6a6460, 0.5), fl, 0, 0.02, 0.025); pole.rotation.x = 1.0;
        const ft = canvasTex(96, 64, (x, w, h) => { x.fillStyle = '#1f3f8f'; x.fillRect(0, 0, w / 3, h); x.fillStyle = '#f4f2ee'; x.fillRect(w / 3, 0, w / 3, h); x.fillStyle = '#d6332e'; x.fillRect((2 * w) / 3, 0, w / 3, h); });
        const fm = M(0xffffff, 0.85, { map: ft, side: THREE.DoubleSide }); fm.userData.inkKeepTextures = true; fm.userData.inkFg = true; const f = mesh(new THREE.PlaneGeometry(0.036, 0.024), fm, fl, 0.012, 0.034, 0.036); f.rotation.set(0, Math.PI / 2 - 0.75, 0); f.userData.noOutline = true; SX.flag = f; }
      // 咖啡馆门口两张小圆桌、几把藤椅；路灯
      { const parts = [], ir = C(0x3a3836), top = C(0xd8d2c4), rat = C(0xb08a5a);
        for (const [x, z] of [[0.035, -0.06], [0.16, -0.07]]) { parts.push([CYL, ucMx(x, FLR + 0.05, z, 0, 0, 0, 0.018, 0.003, 0.018), top]); parts.push([CYL, ucMx(x, FLR + 0.025, z, 0, 0, 0, 0.0018, 0.05, 0.0018), ir]); parts.push([CYL, ucMx(x, FLR + 0.002, z, 0, 0, 0, 0.01, 0.003, 0.01), ir]);
          for (const dx of [-0.03, 0.03]) { parts.push([BOX, ucMx(x + dx, FLR + 0.03, z - 0.006, 0, 0, 0, 0.022, 0.004, 0.02), rat]); parts.push([BOX, ucMx(x + dx, FLR + 0.048, z - 0.016, 0, 0, 0, 0.022, 0.034, 0.003), rat]); for (const sx of [-1, 1]) parts.push([BOX, ucMx(x + dx + sx * 0.009, FLR + 0.015, z - 0.006, 0, 0, 0, 0.002, 0.03, 0.002), ir]); }
          parts.push([CYL, ucMx(x - 0.006, FLR + 0.055, z, 0, 0, 0, 0.0032, 0.006, 0.0032), C(0xf6f2e8)]); parts.push([CYL, ucMx(x + 0.007, FLR + 0.055, z + 0.004, 0, 0, 0, 0.0032, 0.006, 0.0032), C(0xf6f2e8)]); }
        parts.push([CYL, ucMx(-0.34, FLR + 0.09, -0.07, 0, 0, 0, 0.0025, 0.18, 0.0025), ir]); parts.push([CYL, ucMx(-0.34, FLR + 0.004, -0.07, 0, 0, 0, 0.008, 0.008, 0.008), ir]); parts.push([new THREE.CylinderGeometry(0.006, 0.012, 0.022, 6), ucMx(-0.34, FLR + 0.19, -0.07), C(0x3a3836)]);
        g.add(ucMergedMesh(parts, 0.75)); }
      SX.tower2 = ucEiffel(0.22); SX.tower2.position.set(0.3, FLR, -0.21); SX.tower2.rotation.y = 0.5; g.add(SX.tower2);
      SX.cafeH = glowHalo(0.14, 0xffd49a, 0.0); SX.cafeH.position.set(0.08, FLR + 0.05, WZ + 0.04); g.add(SX.cafeH);
      SX.streetPool = glowPool(0.22, 0xffe0b0, 0.0); SX.streetPool.position.set(-0.06, FLR + 0.0018, 0.02); g.add(SX.streetPool);
      return g;
    };
    const ucSuitcase = () => { const g = new THREE.Group(), m = ucInk(M(0x6f8fa8, 0.5)); ucBox(g, m, 0, 0.022, 0, 0.026, 0.036, 0.012); const hm = ucInk(M(0x3a3a3e, 0.5)); for (const s of [-1, 1]) ucBox(g, hm, s * 0.006, 0.05, -0.004, 0.0016, 0.024, 0.0016); ucBox(g, hm, 0, 0.062, -0.004, 0.014, 0.002, 0.002); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.002, 8), hm, g, s * 0.009, 0.003, 0).rotation.z = Math.PI / 2; ucPick(g); return g; };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', -0.01, 0.115, -0.015, 0.62, 0.19, 0.24, TH); frameBox('stageC', -0.01, 0.115, 0.025, 0.64, 0.19, 0.31, TH);          // 往左挪一点：让开左上角的控制卡
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      SX.fly = new Map();
      pc.room = piece(ucRoom(), 0, 0, false); SX.grounds.push({ P: pc.room, surface: pc.room.g.children[0] });
      pc.salon = piece(ucSalon(), 0, 0, false); SX.grounds.push({ P: pc.salon, surface: pc.salon.g.children[0] });
      pc.street = piece(ucStreet(), 0, 0, false); SX.grounds.push({ P: pc.street, surface: pc.street.g.children[0] });
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9dbd6 }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 道具
      SX.plates = PLACES.map(([dx, dz]) => { const p = ucPlate(); p.position.set(TABLE.x + dx, FLR + 0.0515, TABLE.z + dz); p.visible = false; TH.add(p); return p; });
      SX.pstack = new THREE.Group(); for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.002, 18), ucInk(M(0xfbf8f0, 0.35)), SX.pstack, 0, i * 0.0024, 0); SX.pstack.visible = false; TH.add(SX.pstack);          // 他手里捧着的一摞盘子
      SX.gift = ucGiftBox(); SX.chocs = ucChocs(); SX.flowers = ucFlowers([0xf2f0ea, 0xe7b8c4, 0xf2f0ea, 0xe9cf6a, 0xe7b8c4]); SX.flowers2 = ucFlowers([0xe9cf6a, 0xf2f0ea, 0xc7b6e0, 0xf2f0ea]); SX.flowers3 = ucFlowers([0xe7b8c4, 0xf2f0ea, 0xe7b8c4, 0xe9cf6a]);
      SX.qL = ucQMark(); SX.qR = ucQMark(); SX.age = ucCake(); SX.family = ucFamily(); SX.married = ucRings(); SX.money = ucMoney(); SX.cheese = ucCheese(); SX.suit = ucSuitcase();
      SX.props = [SX.gift, SX.chocs, SX.flowers, SX.flowers2, SX.flowers3, SX.qL, SX.qR, SX.age, SX.family, SX.married, SX.money, SX.cheese, SX.suit];
      for (const o of SX.props) { o.visible = false; TH.add(o); }
      SX.warm = glowPool(0.16, 0xffc078, 0.0); TH.add(SX.warm);          // 说法语时大家围过来的那一圈暖光
      SX.ring = glowHalo(0.06, 0xffe0a0, 0.0); TH.add(SX.ring);
      // 人
      const skA = 0xe8c4a2, skB = 0xd9ac84, skC = 0xc99a74, skD = 0xf0d2b8;
      const NAN = { woman: true, hair: 0x8a4a2a, bob: true, short: false, skin: skA };
      SX.nancyR = ucPerson(HP * 0.9, { ...NAN, top: 0x8fa38c, legs: 0x4d5d78, shoe: 0x6a5a4a });          // 现在的 Nancy（房间里、街上）
      SX.nancy = ucPerson(HP * 0.9, { ...NAN, top: 0xf1ece0, fore: 'skin', legs: 0xc6ae7c, shin: 'skin', shoe: 0xa07a5a });          // 上个月聚会上的 Nancy：一件简单的衬衫、一条短裤
      SX.hostR = ucPerson(HP * 0.98, { top: 0x6f7f9a, legs: 0x3e4250, hair: 0x3a2a1e, skin: skB });          // 她的朋友（聚会的主人）
      SX.host = ucPerson(HP * 0.98, { top: 0xf2efe8, legs: 0x34363c, hair: 0x3a2a1e, skin: skB, collar: 0xf2efe8, apron: 0xe2d6bc });
      SX.frB = ucPerson(HP * 0.9, { woman: true, top: 0xc9a86a, legs: 0x4a4e5a, hair: 0xc8a060, bob: true, short: false, skin: skD });
      SX.g1 = ucPerson(HP * 0.91, { woman: true, top: 0x2f5a4a, fore: 'skin', legs: 0x2f5a4a, shin: 'skin', shoe: 0x2a2624, dress: 0x2f5a4a, hair: 0x1a1412, bun: true, short: false, skin: 0xe6c0a0 });          // 不熟的那位女士（深绿裙子）
      SX.g2 = ucPerson(HP * 0.9, { woman: true, top: 0x2c3858, fore: 'skin', legs: 0x2c3858, shin: 'skin', shoe: 0x2a2624, dress: 0x2c3858, hair: 0xc8a060, bob: true, short: false, skin: skD, necklace: true });          // 主人的老朋友（深蓝裙子）
      SX.g3 = ucPerson(HP * 0.97, { top: 0x5c6068, legs: 0x5c6068, hair: 0x6a4a2e, skin: skC, collar: 0xf2efe8, lapel: 0x4a4e56, tie: 0x2c3c5c });          // 灰西装、领带（问私事的那位）
      SX.g4 = ucPerson(HP * 0.99, { top: 0x2a2c34, legs: 0x383a42, hair: 0x15110f, skin: 0xe0b896, collar: 0xe6ecf2, lapel: 0x22242a, tie: 0x3a5a4a });          // 深色西装（对着镜子整理领带）
      SX.fman = ucPerson(HP * 0.98, { top: 0x4a4e5c, legs: 0x3a3c44, hair: 0x6a5a4a, skin: 0xe6c2a2, collar: 0xeeeae2 });          // 街上蓝门前捧着花的先生
      SX.diana = ucPerson(HP * 0.9, { woman: true, top: 0x5a6f8f, legs: 0xd8d0c0, hair: 0x2a1c14, pony: true, short: false, skin: 0xeccaa8, shoe: 0xf0eee8 });
      SX.guests = [SX.g1, SX.g2, SX.g3, SX.g4]; SX.party = [SX.nancy, SX.host, ...SX.guests]; SX.out3 = [SX.nancyR, SX.hostR, SX.frB, SX.diana];
      // 颜色槽：bal = Nancy；folk = 她的朋友（聚会的主人）；chopin = 这一刻的强调物（钟、礼物）
      BA.push(...SX.nancyR.mats.filter((m) => m !== SX.nancyR.handM), ...SX.nancy.mats.filter((m) => m !== SX.nancy.handM)); FO.push(...SX.hostR.mats, ...SX.host.mats);
      SX.clock.traverse((m) => { if (m.isMesh && m.userData.clk) CH.push(m.material); });
      for (const o of [...PIECES.map((P) => P.g), ...SX.props, ...SX.plates, SX.pstack, SX.wash, ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const ucReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { lastRead: null, vz: null, chimeT: -1, sweepT: -1, lonelyTo: 0, calTo: 0, calPulse: 0, rdoorTo: 0, doorTo: 0, minTo: 0, hourBase: 8, zOkTo: 0, zEarlyTo: 0, clkPulse: 0, sheenTo: [0, 0, 0, 0], plainTo: 0, shyTo: 0, shrinkTo: 0, mirrorTo: 0, winTo: 0, paintTo: 0, warmTo: 0, warmAt: null, arrive: 0, carry: null, flamesTo: 0, scrTo: 0.6, nodT: -1, nodWho: null, sheenStag: null, lookSweep: -1, lookSweepD: -1, merciT: -1, giftGlow: 0, bellT: -1 });
    };
    const ucPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.size.scale.setScalar(1); F.sc = 1; F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.seat = 0; F.seatK = 0; F.fixY = null; F.pointT = null; F.pointFn = null; F.lift = 0; F.liftTo = 0; F.tilt = 0; F.tiltTo = 0; F.shrink = 0; F.shrinkK = 0; F.root.rotation.x = F.root.rotation.z = 0; if (F.apron) F.apron.visible = true; };
    const ucPropsOff = () => { SX.suitF = null; for (const o of SX.props) { o.visible = false; o.scale.setScalar(1); if (o.parent !== TH) TH.add(o); } for (const p of SX.plates) p.visible = false; SX.pstack.visible = false; SX.fly.clear(); SX.tw.clear(); };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) ucPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; ucPropsOff(); ucReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      SX.calK = 0; SX.calHinge.rotation.x = -Math.PI; SX.calHinge.visible = false; SX.rdoorK = 0; SX.rdoor.rotation.y = 0; SX.doorK = 0; SX.door.rotation.y = 0; SX.minK = 0; SX.lonelyK = 0; SX.arriveK = 0; SX.warmK = 0;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p2: ['room'], p3: ['salon'], p4: ['salon'], p5: ['salon'], p6: ['salon'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const STAY = { p3: ['nancy', 'host', 'g1', 'g2', 'g3', 'g4'], p4: ['nancy', 'host', 'g1', 'g2', 'g3', 'g4'], p5: ['nancy', 'host', 'g1', 'g2', 'g3', 'g4'], p6: ['nancy', 'host', 'g1', 'g2', 'g3', 'g4'] };          // 同一个地方顺着往下读：人留在原地，接着走到下一段的位置
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k])), stay = new Set((fwd ? STAY[key] || [] : []).map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) ucOut(F, Math.min(0.6, 0.08 * n++)); else ucOut(F); } }
      if (!fwd || !stay.size) { let n = 0; for (const o of [...SX.props, SX.pstack]) if (o.visible) ucHide(o, 0.05 * n++); for (const p of SX.plates) if (p.visible && !keep.has(pc.salon)) ucHide(p); SX.fly.clear(); SX.carry = null; }
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const ucFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = ucFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const ucTop = (F, dy = 0.02) => toTH(F.root, 0, F.H * (F.sc || 1) + dy, 0);
    const ucMid = (F) => toTH(F.root, 0, F.H * 0.55 * (F.sc || 1), 0);
    const ucCenter = (Fs, dy = 0) => { const v = ucV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(ucTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : ucV(0, 0.15, -0.05); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const ucStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const live = (F) => F.root.visible && !F.sxPop?.out;
    // 走到一个位置：已经在台上的人走过去，不在的从那里冒出来
    const ucPlace = (F, x, z, face, d = 0, dur) => { if (live(F)) { const dd = Math.hypot(x - F.root.position.x, z - F.root.position.z); if (dd < 0.004) { if (face) ucTurn(F, face[0], face[1]); return; } F.seat = 0; ucGo(F, [[x, z]], dur ?? Math.max(0.4, dd / 0.2), d, { face }); } else ucPut(F, x, z, face, d); };
    const seatAt = (F, x, z, y, face, d = 0) => { const was = live(F); ucPut(F, x, z, face, d); F.seat = 1; if (!was) F.seatK = 1; F.seatY = y; };
    const ucHandMid = (F) => { F.root.updateMatrixWorld(true); const a = toTH(F.hand[0], 0, -0.02 * F.H, 0), b = toTH(F.hand[1], 0, -0.02 * F.H, 0); return a.add(b).multiplyScalar(0.5); };
    const ucInHand = (o, F, i = 1) => { SX.tw.delete(o); SX.fly.delete(o); ucHold(o, F.hand[i], 0, -0.03 * F.H, 0.01); o.visible = true; o.scale.setScalar(1); };
    const ucAway = (o, d = 0) => { if (o.visible) ucHide(o, d); };
    const ucSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const tone = (f, t, len, g0, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(g0, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(SND.out); o.start(t); o.stop(t + len + 0.05); };
      if (kind === 'chime') { tone(1318, t0, 0.5, 0.012); tone(1760, t0 + 0.12, 0.6, 0.01); }          // 收到邮件：叮一声
      else if (kind === 'bell') { tone(784, t0, 0.7, 0.02, 'triangle'); tone(622, t0 + 0.38, 0.9, 0.02, 'triangle'); }          // 门铃：叮——咚
    };
    // 各段开头的位置（顺着读时走过去，跳着读时直接站好）
    const PPOS = {
      p3: { nancy: [0.06, 0.055, CAMV], host: [-0.2, 0.0, [-0.05, 0.12]] },
      p4: { nancy: [0.0, 0.07, CAMV], host: [0.22, 0.015, [0, 0.2]], g1: [-0.19, 0.005, [0, 0.2]], g2: [-0.1, -0.04, [0, 0.2]], g3: [0.13, 0.03, [0, 0.2]], g4: [FP.x - 0.01, WZ + 0.06, [FP.x, WZ - 0.1]] },
      p5: { nancy: [0.035, -0.05, CAMV], host: [0.125, 0.06, [0.245, 0.2]], g1: [-0.16, 0.05, [-0.03, 0.2]], g2: [0.21, 0.04, [0.085, 0.2]], g3: [-0.05, 0.04, [-0.19, 0.2]], g4: [0.285, 0.015, [0.15, 0.13]] },
      p6: { nancy: [-0.02, 0.04, CAMV], host: [0.09, 0.005, [-0.02, 0.04]], g1: [-0.14, 0.005, [-0.02, 0.04]], g2: [0.11, 0.075, [-0.02, 0.04]], g3: [-0.12, 0.085, [-0.02, 0.04]], g4: [0.0, -0.07, [-0.02, 0.04]] },
    };
    const NEAR = { nancy: [-0.02, 0.04], host: [0.045, 0.01], g1: [-0.085, 0.01], g2: [0.055, 0.07], g3: [-0.075, 0.075], g4: [-0.015, -0.03] };          // 说法语时大家围近一些
    const ucParty = (k, d = 0) => { const P = PPOS[k]; let n = 0; for (const [nm, v] of Object.entries(P)) { const F = SX[nm]; ucPlace(F, v[0], v[1], v[2], d + 0.06 * n++); if (!live(F)) F.seat = 0; } };
    const ucGiftsOnConsole = () => {          // 礼物都放在门边的小桌上（跳到第 4 段以后时）
      const spots = [[SX.gift, -0.036, 0, 0], [SX.chocs, -0.007, 0, 0], [SX.flowers, 0.026, 0.0, 1], [SX.flowers2, 0.036, 0.008, 1]];
      for (const [o, dx, dz, lie] of spots) { if (o.parent !== TH) TH.add(o); o.position.set(CONSOLE.x + dx, FLR + 0.047 + (lie ? 0.004 : 0), CONSOLE.z + dz); o.rotation.set(0, 0, lie ? Math.PI / 2 - 0.2 : 0); if (!o.visible) ucShow(o); }
    };
    const ucPartyBase = () => {          // 聚会正在进行：桌子摆好了、蜡烛点上了、主人解下了围裙
      for (const p of SX.plates) if (!p.visible) ucShow(p, 0.1); SX.flamesTo = 1; if (SX.host.apron) SX.host.apron.visible = false; if (SX.pstack.visible) ucHide(SX.pstack); SX.carry = null;
      for (const F of SX.party) { F.shrink = 0; F.pointFn = null; } SX.shyTo = 0; SX.lonelyTo = 0;
    };
    const ucSalonUp = (k) => { const was = up(SX.pc.salon) && SX.fwd; if (!was) rise(SX.pc.salon, 0); mood('gold', was ? 1.2 : 3); return was; };          // 巴黎的夏天，晚上八点天还亮着：金色的傍晚光
    const ucAsk = (F, on) => { poseSet(F, on ? { talk: 0.9, lean: 0.25 } : {}); };
    const ucPropPop = (o, at, d = 0, s = 2.0) => { if (o.parent !== TH) TH.add(o); o.position.copy(at); o.rotation.set(0, 0, 0); o.userData.home = at.clone(); ucShow(o, d, s); };
    const PX = {
      p1: {
        anchors: { bal: () => ucTop(SX.nancyR, 0.03), folk: () => (SX.hostR.root.visible ? ucTop(SX.hostR, 0.03) : ucV(0, 0.2, -0.15)), chopin: () => toTH(SX.cal, 0, 0.04, 0.01) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); mood('gold', 3); rise(SX.pc.room, 0);          // 巴黎的阁楼：她坐在书桌前，屏幕的光照在脸上；右边是一片屋顶、远处的铁塔
              const F = SX.nancyR; seatAt(F, RSEAT[0], RSEAT[1], SEAT, [RSEAT[0], 1], 0.4); poseSet(F, { hold: 0.55 }); ucFace(F, 'neutral'); F.lookTo = 0;
              look('bal', () => ucMid(SX.nancyR), { ang: 0.5, I: 0.7 }); } },
          { at: 4, run: () => { SX.chimeT = 0; ucSnd('chime'); SX.scrTo = 1; ucFace(SX.nancyR, 'joy'); } },          // great to hear from you：叮一声，屏幕亮起来，她笑了
          { at: 7, run: () => { const F = SX.nancyR; F.lookTo = 0.95; ucFace(F, 'smile'); SX.sweepT = 0; look('chopin', () => ucV(0.28, 0.1, -0.1), { ang: 0.7, I: 0.7 }); } },          // Life in Paris：她转头看窗外，一道午后的阳光扫过屋顶和铁塔
          { at: 13, run: () => { const F = SX.nancyR; F.lookTo = -0.15; poseSet(F, { bow: 0.45, hold: 0.3 }); ucFace(F, 'sad'); SX.lonelyTo = 1; SX.scrTo = 0.3; look('bal', () => ucMid(SX.nancyR), { ang: 0.3, I: 0.6 }); } },          // a little lonely at first：一开始，屋里只有她一个，暗下来
          { at: 17, run: () => auto2('bal', 'a little lonely') },
          { at: 20, run: () => { SX.lonelyTo = 0; SX.rdoorTo = 1; const A = SX.hostR; ucPut(A, RDOOR.x, WZ - 0.04, [RDOOR.x, 0], 0); ucGo(A, [[RDOOR.x - 0.005, WZ + 0.05], [-0.035, -0.06]], 1.0, 0.1, { face: [-0.17, -0.06], then: (Q) => { poseSet(Q, { wave: 1 }); } }); ucFace(A, 'smile');          // but I'm starting to make some friends：门开了，一个朋友进来招手
              look('folk', () => ucMid(SX.hostR), { ang: 0.45, I: 0.85 }); } },
          { at: 22, run: () => { const F = SX.nancyR; F.seat = 0; F.lookTo = 0; poseSet(F, {}); ucFace(F, 'joy'); ucGo(F, [[-0.115, -0.025]], 0.55, 0.1, { face: [-0.03, -0.07] }); } },          // 她站起来
          { at: 24, run: () => { const B = SX.frB; ucPut(B, RDOOR.x, WZ - 0.04, [RDOOR.x, 0], 0); ucGo(B, [[RDOOR.x, WZ + 0.04], [0.012, -0.085]], 0.9, 0.05, { face: [-0.11, -0.03], then: (Q) => poseSet(Q, { wave: 1 }) }); ucFace(B, 'smile'); look('folk', () => ucCenter([SX.nancyR, SX.hostR, SX.frB]), { ang: 0.8, I: 0.7 }); } },          // 又一个
          { at: 24, run: () => auto2('bal', 'make some friends') },
          { at: 27, run: () => { const A = SX.hostR, B = SX.frB; poseSet(A, { talk: 1 }); poseSet(B, { talk: 0.6 }); ucFace(A, 'smile'); ucFace(B, 'smile'); ucFace(SX.nancyR, 'listen'); ucTurn(SX.nancyR, -0.03, -0.075); } },          // They helped me to learn：朋友给她讲，她听
          { at: 31, run: () => { SX.nodT = 0; } },          // learn：她点头
          { at: 34, run: () => { const A = SX.hostR; A.pointI = 1; A.pointFn = () => ucV(0.2, 0.08, -0.03); poseSet(A, { point: 1, talk: 0.3 }); A.lookTo = 0.6; } },          // the customs here：朋友指着窗外的巴黎
          { at: 37, run: () => { const A = SX.hostR; A.pointFn = null; poseSet(A, { talk: 0.5 }); A.lookTo = 0; SX.calTo = 1; SX.nancyR.lookTo = 0; ucTurn(SX.nancyR, CAL.x, WZ - 0.05); look('chopin', () => toTH(SX.cal, 0, 0, 0.01), { ang: 0.25, I: 0.9 }); } },          // after：墙上的日历翻回上个月
          { at: 41, run: () => { const F = SX.nancyR; ucTurn(F, -0.1, 0.3); poseSet(F, { think: 1, bow: 0.4 }); ucFace(F, 'shy'); SX.calPulse = 1; } },          // embarrassing experiences：圈着的那一天；她捂着脸
          { at: 41, run: () => auto2('chopin', 'embarrassing experiences') },
          { at: 45, run: () => { SX.calPulse = 1; } },          // a party last month
          { at: 48, run: () => { const F = SX.nancyR; ucFace(F, 'smile'); poseSet(F, {}); SX.calPulse = 0; ucGo(F, [RSEAT], 0.6, 0, { face: [RSEAT[0], 1], then: (Q) => { seatAt(Q, RSEAT[0], RSEAT[1], SEAT, [RSEAT[0], 1]); poseSet(Q, { hold: 0.55 }); } }); SX.scrTo = 1.2;          // I'd like to share some tips with you：她坐回去，打字
              for (const Q of [SX.hostR, SX.frB]) poseSet(Q, {}); ucTurn(SX.hostR, -0.17, -0.07); ucTurn(SX.frB, -0.17, -0.07); look('bal', () => ucMid(SX.nancyR), { ang: 0.4, I: 0.9 }); } },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => ucTop(SX.nancy, 0.03), folk: () => ucTop(SX.host, 0.03), chopin: () => toTH(SX.clock, 0, 0.045, 0.01) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); ucSalonUp('p2'); if (up(SX.pc.room)) sink(SX.pc.room, 0.3);          // 上个月那场聚会的公寓（夏天的傍晚）；门边的钟：八点开始
              const H = SX.host; ucPut(H, TABLE.x - 0.02, TABLE.z + 0.05, [TABLE.x, TABLE.z], 0.6); if (H.apron) H.apron.visible = true; poseSet(H, { hold: 0.8, bow: 0.3 }); ucFace(H, 'focus'); SX.pstack.visible = true; SX.carry = { F: H, o: SX.pstack };
              SX.minK = SX.minTo = 0; SX.clkPulse = 1; look('chopin', () => toTH(SX.clock, 0, 0, 0.01), { ang: 0.25, I: 0.9 }); } },
          { at: 3, run: () => { SX.zEarlyTo = 0.75; } },          // shouldn't arrive early：钟上早到的那一段红起来
          { at: 3, run: () => auto2('chopin', 'arrive early') },
          { at: 11, run: () => { SX.zEarlyTo = 0.2; SX.zOkTo = 0.85; SX.clkPulse = 0; } },          // be on time：准时到（分针在 12）那一段亮起来
          { at: 12, run: () => auto2('chopin', 'on time') },
          { at: 15, run: () => { SX.minTo = 5; } },          // a few minutes late：分针走过几分钟，还在暖色那一段里
          { at: 20, run: () => { SX.minTo = -10; SX.zEarlyTo = 0.9; SX.zOkTo = 0.3; } },          // arriving early can cause problems：分针倒回十点（早到十分钟）
          { at: 25, run: () => { SX.zEarlyTo = 0.6; SX.zOkTo = 0.25; const N = SX.nancy; ucPut(N, DOOR.x, WZ - 0.04, [DOOR.x, 0.3], 0); ucFace(N, 'smile'); poseSet(N, {});          // Once, I arrived 10 minutes early：门铃响，他捧着盘子赶去开门
              SX.bellT = 0; ucSnd('bell'); const H = SX.host; H.lookTo = -0.6; ucGo(H, [[-0.06, -0.04], [DOOR.x + 0.065, WZ + 0.06]], 2.0, 0.25, { face: [DOOR.x, WZ] }); look('folk', () => ucMid(SX.host), { ang: 0.5, I: 0.8 }); } },
          { at: 28, run: () => { look('chopin', () => toTH(SX.clock, 0, 0, 0.01), { ang: 0.25, I: 0.9 }); SX.clkPulse = 1; } },          // 10 minutes early：钟停在七点五十
          { at: 32, run: () => { SX.doorTo = 1; SX.clkPulse = 0; const N = SX.nancy, H = SX.host; ucGo(H, [[DOOR.x + 0.08, WZ + 0.075]], 0.4, 0.05, { face: [DOOR.x - 0.04, 0.12] }); ucGo(N, [[DOOR.x - 0.01, WZ + 0.06]], 0.7, 0.3, { face: [DOOR.x + 0.08, WZ + 0.075] }); look('bal', () => ucCenter([SX.nancy, SX.host]), { ang: 0.45, I: 0.85 }); } },          // 门开了：她站在门口
          { at: 34, run: () => { const N = SX.nancy; ucTurn(N, -0.15, 0.4); poseSet(N, { ask: 0.9 }); ucFace(N, 'smile'); } },          // Usually that’s the polite thing to do, right?：她转过来问我们
          { at: 42, run: () => { const N = SX.nancy; poseSet(N, {}); ucTurn(N, DOOR.x + 0.08, WZ + 0.075); ucFace(N, 'smile'); } },
          { at: 45, run: () => { const H = SX.host; ucFace(H, 'surprise'); H.lookTo = 0; poseSet(H, { hold: 0.8, back: 0.6 }); look('folk', () => ucTop(SX.host, -0.03), { ang: 0.25, I: 1.0 }); } },          // looked so surprised：他吓了一跳，往后一仰
          { at: 46, run: () => auto2('folk', 'so surprised') },
          { at: 51, run: () => { const H = SX.host; poseSet(H, { hold: 0.8 }); ucFace(H, 'focus'); ucGo(H, [[-0.05, -0.04], [TABLE.x - 0.02, TABLE.z + 0.05]], 1.6, 0, { face: [TABLE.x, TABLE.z] }); look('folk', () => ucMid(SX.host), { ang: 0.6, I: 0.8 }); } },          // He was still getting everything ready：他赶回桌边
          { at: 54, run: () => { SX.plates.forEach((p, i) => ucShow(p, 0.5 + i * 0.1)); ucHide(SX.pstack, 0.5); } },          // 盘子一个个摆上桌
          { at: 54, run: () => auto2('folk', 'getting everything ready') },
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => ucTop(SX.nancy, 0.03), folk: () => ucTop(SX.host, 0.03), chopin: () => (SX.gift.visible ? ucCenter([SX.g1], 0.0) : ucTop(SX.host, 0.03)) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); const was = ucSalonUp('p3'); ucPartyBase(); SX.doorTo = 1;          // 聚会开始了：一位客人捧着礼物进门（该怎么做）
              ucParty('p3'); ucFace(SX.host, 'smile'); poseSet(SX.host, {}); ucFace(SX.nancy, 'neutral'); poseSet(SX.nancy, {});
              for (const F of SX.guests) if (live(F)) ucOut(F);
              const G1 = SX.g1; ucPut(G1, DOOR.x, WZ - 0.04, [DOOR.x, 0], 0.2); ucGo(G1, [[DOOR.x, WZ + 0.05], [-0.125, 0.015]], 1.1, 0.5, { face: [-0.2, 0.0] }); ucInHand(SX.gift, G1, 1); poseSet(G1, { hold: 0.6 }); ucFace(G1, 'smile');
              look('chopin', () => ucMid(SX.g1), { ang: 0.35, I: 0.9 }); } },
          { at: 4, run: () => { SX.giftGlow = 1; } },          // bring a gift：她手里的礼物亮起来
          { at: 4, run: () => auto2('chopin', 'bring a gift') },
          { at: 9, run: () => { const H = SX.host; poseSet(H, { hold: 0.8 }); ucFace(H, 'joy'); poseSet(SX.g1, {}); ucFly(SX.gift, ucHandMid(H).add(ucV(0, 0.004, 0)), 0.45, 0.01, () => { SX.carry = { F: H, o: SX.gift }; }); } },          // visit someone：礼物递到他手里
          { at: 11, run: () => { const H = SX.host; SX.carry = null; poseSet(H, {}); ucFly(SX.gift, ucV(CONSOLE.x - 0.036, FLR + 0.047, CONSOLE.z), 0.5, 0.02); SX.giftGlow = 0;          // When I attended my friend's party：别的客人一个个进门，手里都拿着东西
              const G1 = SX.g1; ucGo(G1, [[-0.02, -0.06]], 0.8, 0.2, { face: [0, 0.2] });
              [[SX.g2, SX.chocs, [-0.13, 0.055]], [SX.g3, SX.flowers, [-0.135, -0.035]], [SX.g4, SX.flowers2, [-0.07, 0.01]]].forEach(([F, o, p], i) => { ucPut(F, DOOR.x, WZ - 0.04, [DOOR.x, 0], 0.05 + i * 0.3); ucInHand(o, F, 1); poseSet(F, { hold: 0.5 }); ucFace(F, 'smile'); ucGo(F, [[DOOR.x + 0.02, WZ + 0.05], p], 0.9, 0.15 + i * 0.3, { face: [-0.2, 0.0] }); });
              look('bal', () => ucMid(SX.nancy), { ang: 0.4, I: 0.85 }); } },
          { at: 17, run: () => { const N = SX.nancy; poseSet(N, { ask: 1 }); ucFace(N, 'listen'); N.lookTo = 0; SX.handsT = 0; ucTurn(N, 0.06, 0.4); look('bal', () => ucMid(SX.nancy), { ang: 0.3, I: 1.0 }); } },          // I didn't bring anything：她摊开两只空手
          { at: 18, run: () => auto2('bal', 'didn’t bring anything') },
          { at: 21, run: () => { const N = SX.nancy; poseSet(N, { hold: 0.2 }); ucTurn(N, -0.2, 0.0); } },
          { at: 28, run: () => { const F = SX.g2, H = SX.host; ucGo(F, [[-0.15, 0.04]], 0.3, 0, { face: [-0.2, 0.0] }); poseSet(F, { hold: 0.8 }); ucFly(SX.chocs, ucV(CONSOLE.x - 0.007, FLR + 0.047, CONSOLE.z), 0.55, 0.03, null, 0.25); poseSet(H, { hold: 0.6 }); ucFace(H, 'joy'); look('chopin', () => ucCenter([SX.g2, SX.host]), { ang: 0.4, I: 0.9 }); } },          // everyone else brought gifts like chocolates：巧克力递过去
          { at: 31, run: () => { const F = SX.g3; poseSet(SX.g2, { talk: 0.6 }); poseSet(F, { hold: 0.8 }); ucFly(SX.flowers, ucV(CONSOLE.x + 0.026, FLR + 0.051, CONSOLE.z), 0.55, 0.03, () => { SX.flowers.rotation.set(0, 0, Math.PI / 2 - 0.2); }, 0.2); } },          // or flowers：花递过去
          { at: 31, run: () => auto2('chopin', 'chocolates or flowers') },
          { at: 34, run: () => { const F = SX.g4; poseSet(SX.g3, { talk: 0.6 }); poseSet(F, { hold: 0.8 }); ucFly(SX.flowers2, ucV(CONSOLE.x + 0.036, FLR + 0.051, CONSOLE.z + 0.008), 0.55, 0.03, () => { SX.flowers2.rotation.set(0, 0, Math.PI / 2 - 0.2); }); ucFace(SX.host, 'joy'); poseSet(SX.host, { bow: 0.3 }); } },          // to thank him for the party：他笑着谢大家
          { at: 40, run: () => { const N = SX.nancy; ucTurn(N, 0.06, 0.4); poseSet(N, { bow: 0.12, hold: 0.25 }); N.shrink = 1; ucFace(N, 'shy'); for (const F of SX.guests) poseSet(F, {}); look('bal', () => ucTop(SX.nancy, -0.03), { ang: 0.25, I: 1.0 }); } },          // I was so embarrassed!：她脸红了
          { at: 42, run: () => auto2('bal', 'so embarrassed') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => ucTop(SX.nancy, 0.03), folk: () => ucTop(SX.host, 0.03), chopin: () => ucTop(SX.g4, 0.03) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); ucSalonUp('p4'); ucPartyBase(); ucGiftsOnConsole(); SX.doorTo = 0;          // 一位客人走到镜子前整理领带（该怎么做）
              ucParty('p4'); for (const F of SX.party) { poseSet(F, {}); ucFace(F, 'smile'); F.lookTo = 0; } ucFace(SX.nancy, 'neutral');
              look('chopin', () => ucMid(SX.g4), { ang: 0.4, I: 0.85 }); } },
          { at: 6, run: () => { const F = SX.g4; F.pointI = 1; F.pointFn = () => toTH(F.spine, 0.004, 0.27 * F.H, 0.07 * F.H); poseSet(F, { point: 1 }); SX.mirrorTo = 1; } },          // dress for the occasion：他对着镜子把领带整理好
          { at: 6, run: () => auto2('chopin', 'dress for the occasion') },
          { at: 10, run: () => { const F = SX.g4; F.pointFn = null; poseSet(F, {}); SX.mirrorTo = 0; ucGo(F, [[0.075, -0.02]], 0.6, 0, { face: [0.075, 0.3] }); look('folk', () => ucCenter(SX.guests), { ang: 0.9, I: 0.6 }); } },          // At that party
          { at: 15, run: () => { SX.sheenTo = [1, 1, 1, 1]; SX.sheenStag = 0; const N = SX.nancy; ucFace(N, 'surprise'); SX.lookSweep = 0; } },          // it was surprising to see how nicely everyone was dressed：大家的衣着一件件亮起来，她看来看去
          { at: 15, run: () => auto2('chopin', 'surprising') },
          { at: 23, run: () => { SX.winTo = 1; SX.lookSweep = -1; SX.nancy.lookTo = 0.5; ucFace(SX.nancy, 'neutral'); look('chopin', () => toTH(SX.winWall, 0.115, FLR + 0.1, 0), { ang: 0.4, I: 0.7 }); } },          // It was summer：窗外夏天的傍晚，暖暖的
          { at: 26, run: () => { const N = SX.nancy; N.lookTo = 0; ucGo(N, [[0.0, 0.085]], 0.5, 0, { face: CAMV }); poseSet(N, { bow: 0.35 }); SX.winTo = 0.4; look('bal', () => ucMid(SX.nancy), { ang: 0.35, I: 0.9 }); } },          // so I was just wearing：她低头看看自己
          { at: 33, run: () => { SX.plainTo = 1; } },          // a simple blouse and shorts
          { at: 33, run: () => auto2('bal', 'a simple blouse and shorts') },
          { at: 36, run: () => { SX.plainTo = 0; const N = SX.nancy; poseSet(N, {}); for (const F of SX.guests) poseSet(F, { up: 0.25 }); look('folk', () => ucCenter(SX.guests), { ang: 0.9, I: 0.7 }); } },          // But everyone else
          { at: 40, run: () => { SX.sheenTo = [1.6, 1.6, 1.6, 1.6]; } },          // was dressed so well：原因——大家的衣着更亮了
          { at: 43, run: () => { const N = SX.nancy; N.shrink = 1; poseSet(N, { bow: 0.15, hold: 0.35 }); ucFace(N, 'shy'); SX.sheenTo = [1, 1, 1, 1]; look('bal', () => ucMid(SX.nancy), { ang: 0.3, I: 1.0 }); } },          // that I felt silly：结果——她缩起来
          { at: 41, run: () => auto2('bal', 'so well that I felt silly') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => ucTop(SX.nancy, 0.03), folk: () => ucCenter([SX.host, SX.g2], 0.03), chopin: () => ucCenter([SX.g1, SX.g3], 0.04) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); ucSalonUp('p5'); ucPartyBase(); ucGiftsOnConsole(); SX.doorTo = 0;          // 左边两个不熟的人，右边两个老朋友
              ucParty('p5'); for (const F of SX.party) { poseSet(F, {}); ucFace(F, 'neutral'); F.lookTo = 0; } ucFace(SX.host, 'smile'); ucFace(SX.g2, 'smile');
              look('chopin', () => ucCenter([SX.g1, SX.g3]), { ang: 0.5, I: 0.8 }); } },
          { at: 5, run: () => { ucAsk(SX.g3, true); ucFace(SX.g3, 'smile'); ucPropPop(SX.qL, ucCenter([SX.g1, SX.g3], 0.045).add(ucV(0, 0, 0.02))); } },          // ask personal questions：他一问，问号浮出来
          { at: 6, run: () => { const F = SX.g1; ucFace(F, 'listen'); poseSet(F, { back: 0.5 }); } },          // 她僵住，往后一仰
          { at: 6, run: () => auto2('chopin', 'personal questions') },
          { at: 8, run: () => { const H = SX.host, F = SX.g2; ucPropPop(SX.qR, ucCenter([H, F], 0.045).add(ucV(0, 0, 0.02))); F.pointI = 0; F.pointFn = () => { const v = new V3(); H.sh[0].getWorldPosition(v); return TH.worldToLocal(v); }; poseSet(F, { point: 1 }); poseSet(H, { talk: 0.8 }); ucFace(H, 'joy'); ucFace(F, 'joy'); ucAsk(SX.g3, false);          // unless you know the person well：右边两个老朋友，问什么都笑着答
              look('folk', () => ucCenter([SX.host, SX.g2]), { ang: 0.5, I: 0.95 }); } },
          { at: 9, run: () => auto2('folk', 'unless you know the person well') },
          { at: 14, run: () => { ucAway(SX.qR); ucAway(SX.qL); const F = SX.g1; poseSet(F, { hug: 0.9, back: 0.2 }); F.lookTo = -0.4; ucFace(F, 'neutral'); poseSet(SX.host, {}); look('chopin', () => ucMid(SX.g1), { ang: 0.35, I: 0.9 }); } },          // Many French people are quite private：她抱起胳膊
          { at: 24, run: () => { ucAsk(SX.g3, true); SX.g1.lookTo = 0; ucFace(SX.g1, 'listen'); look('chopin', () => ucCenter([SX.g1, SX.g3], 0.0), { ang: 0.5, I: 0.9 }); } },          // when others ask them about：他接着问
          { at: 30, run: () => { const c = ucCenter([SX.g1, SX.g3], 0.0).add(ucV(0, 0, 0.035)); ucPropPop(SX.age, c.clone().add(ucV(-0.063, 0.05, -0.01)), 0, 1.5); } },          // their age
          { at: 32, run: () => { const c = ucCenter([SX.g1, SX.g3], 0.0).add(ucV(0, 0, 0.035)); ucPropPop(SX.family, c.clone().add(ucV(-0.021, 0.066, -0.01)), 0, 1.5); } },          // their family
          { at: 36, run: () => { const c = ucCenter([SX.g1, SX.g3], 0.0).add(ucV(0, 0, 0.035)); ucPropPop(SX.married, c.clone().add(ucV(0.021, 0.066, -0.01)), 0, 1.5); poseSet(SX.g1, { hug: 0.9, back: 0.6 }); } },          // whether they are married
          { at: 40, run: () => { const c = ucCenter([SX.g1, SX.g3], 0.0).add(ucV(0, 0, 0.035)); ucPropPop(SX.money, c.clone().add(ucV(0.063, 0.05, -0.01)), 0, 1.5); ucFace(SX.g1, 'sad'); SX.g1.lookTo = -0.5; } },          // how much money they make
          { at: 43, run: () => { let n = 0; for (const o of [SX.age, SX.family, SX.married, SX.money]) ucAway(o, 0.05 * n++); SX.cheese.visible = true; ucShow(SX.cheese); SX.carry = { F: SX.g3, o: SX.cheese }; poseSet(SX.g3, { hold: 0.7 }); ucFace(SX.g3, 'smile');          // Food：他端起一盘奶酪和面包
              SX.g1.lookTo = 0; poseSet(SX.g1, {}); ucFace(SX.g1, 'smile'); look('chopin', () => ucCenter([SX.g1, SX.g3]), { ang: 0.5, I: 0.95 }); } },
          { at: 45, run: () => { SX.paintTo = 1; for (const F of [SX.g1, SX.g3]) { F.lookTo = F === SX.g1 ? 0.35 : -0.35; poseSet(F, F === SX.g3 ? { hold: 0.5, up: 0.4 } : { up: 0.4 }); } } },          // and culture：两人一起抬头看墙上的画
          { at: 47, run: () => { SX.paintTo = 0.4; for (const F of [SX.g1, SX.g3]) { F.lookTo = 0; ucFace(F, 'joy'); } poseSet(SX.g1, { talk: 0.7 }); poseSet(SX.g3, { hold: 0.5 }); } },          // are safe conversation topics：两人聊开了
          { at: 48, run: () => auto2('chopin', 'safe conversation topics') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p6: {
        anchors: { bal: () => (SX.nancy.root.visible && !SX.nancy.sxPop?.out ? ucTop(SX.nancy, 0.03) : ucTop(SX.nancyR, 0.03)), folk: () => ucTop(SX.host, 0.03), chopin: () => (SX.diana.root.visible ? ucTop(SX.diana, 0.03) : ucTop(SX.nancy, 0.06)) },
        beats: [
          { at: 0, run: () => { ucStart(); ucReset(); ucSalonUp('p6'); ucPartyBase(); ucGiftsOnConsole(); SX.doorTo = 0; for (const o of [SX.cheese]) ucAway(o);          // 大家围着她站成一圈
              ucParty('p6'); for (const F of SX.party) { poseSet(F, {}); ucFace(F, 'smile'); F.lookTo = 0; } ucFace(SX.nancy, 'smile');
              look('bal', () => ucMid(SX.nancy), { ang: 0.6, I: 0.8 }); } },
          { at: 4, run: () => { const N = SX.nancy; poseSet(N, { talk: 1 }); ucFace(N, 'joy'); } },          // make sure you use French：她用法语跟大家说
          { at: 5, run: () => auto2('bal', 'use French') },
          { at: 12, run: () => { poseSet(SX.nancy, {}); ucFace(SX.nancy, 'smile'); poseSet(SX.g1, { talk: 0.5 }); poseSet(SX.g3, { talk: 0.5 }); } },          // Lots of people speak English here
          { at: 18, run: () => { poseSet(SX.g1, {}); poseSet(SX.g3, {}); } },
          { at: 26, run: () => { const N = SX.nancy; poseSet(N, { talk: 1 }); ucFace(N, 'joy'); for (const [nm, p] of Object.entries(NEAR)) { if (nm === 'nancy') continue; const F = SX[nm]; ucGo(F, [p], 0.7, 0.05, { face: NEAR.nancy }); ucFace(F, 'joy'); } SX.warmAt = ucV(NEAR.nancy[0], FLR + 0.002, NEAR.nancy[1]); SX.warmTo = 1;          // if you use French：她说法语，大家围得更近
              look('bal', () => ucCenter(SX.party), { ang: 0.8, I: 0.9 }); } },
          { at: 22, run: () => auto2('folk', 'closer relationships') },
          { at: 30, run: () => { poseSet(SX.nancy, {}); SX.nodT = 0; SX.nodWho = SX.guests; } },          // It's very important in their culture：大家点头
          { at: 37, run: () => { const H = SX.host; ucInHand(SX.cheese, H, 1); poseSet(H, { hold: 0.7, lean: 0.2 }); look('folk', () => ucCenter([SX.nancy, SX.host]), { ang: 0.45, I: 0.9 }); } },          // I found that：主人递给她一盘吃的
          { at: 41, run: () => { const N = SX.nancy; ucFly(SX.cheese, ucHandMid(N).add(ucV(0, 0.004, 0)), 0.4, 0.01, () => { SX.carry = { F: N, o: SX.cheese }; }); poseSet(N, { hold: 0.7 }); poseSet(SX.host, {}); } },          // a simple：她接过来
          { at: 42, run: () => { const N = SX.nancy; ucFace(N, 'joy'); const a = ucTop(N, 0.0); const pts = [a, ...['g2', 'host', 'g4', 'g1', 'g3'].map((k) => ucTop(SX[k], 0.025))];          // “merci”：这个词从她那儿飞出去，经过谁谁就笑起来
              const it = glowWord('merci', 0xffd27a, { path: new THREE.CatmullRomCurve3(pts), dur: 1.5, hold: 0.4, h: 0.04, col1: 0xffe7b0 }); SX.merciT = 0; SX.merci = it; SX.warmTo = 1.4; look('bal', () => ucCenter(SX.party), { ang: 0.9, I: 1.0 }); } },
          { at: 47, run: () => {          // You'll see what I mean as soon as you get here!：聚会的公寓沉下去，巴黎的街升起来；Diana 拖着箱子走来
              SX.warmTo = 0; SX.carry = null; mood('gold', 2.5); rise(SX.pc.street, 0); sink(SX.pc.salon, 0.25); { let n = 0; for (const F of SX.party) ucOut(F, 0.05 * n++); } for (const o of [SX.cheese, SX.gift, SX.chocs, SX.flowers, SX.flowers2]) ucAway(o); for (const p of SX.plates) ucAway(p); SX.flamesTo = 0;
              const N = SX.nancyR, A = SX.hostR, B = SX.frB, G4 = SX.g4; ucPut(N, 0.02, 0.01, [0.1, 0.02], 0.95); ucPut(A, 0.1, 0.018, [0.02, 0.01], 1.02); ucPut(B, 0.07, -0.03, [0.04, 0.01], 1.08); for (const F of [N, A, B]) { poseSet(F, {}); ucFace(F, 'smile'); F.seat = 0; }
              const D = SX.diana; ucPut(D, -0.46, 0.075, [1, 0.075], 0.1); ucFace(D, 'neutral'); poseSet(D, {}); SX.suit.visible = true; SX.suit.scale.setScalar(1); SX.suitF = D; ucGo(D, [[-0.15, 0.065]], 1.7, 0.15, { face: [0.05, 0.3] });
              look('chopin', () => ucMid(SX.diana), { ang: 0.6, I: 0.8 }); } },
          { at: 48, run: () => { const G4 = SX.fman; ucPut(G4, -0.175, WZ + 0.045, [-0.175, WZ - 0.1], 0.6); poseSet(G4, { hold: 0.5 }); ucInHand(SX.flowers3, G4, 1); ucFace(G4, 'smile'); } },          // 蓝门前一位先生捧着花
          { at: 53, run: () => auto2('chopin', 'as soon as') },
          { at: 56, run: () => { SX.arrive = 1; const D = SX.diana; ucFace(D, 'joy'); SX.lookSweepD = 0; for (const F of [SX.nancyR, SX.hostR, SX.frB]) ucFace(F, 'joy'); poseSet(SX.hostR, { talk: 0.6 }); poseSet(SX.frB, { talk: 0.5 }); look('chopin', () => ucCenter([SX.diana, SX.nancyR]), { ang: 0.9, I: 0.9 }); } },          // get here：她的脚一踏上这条街，街上的这一切同时亮起来，她看来看去
          { at: 58, run: () => { const N = SX.nancyR; ucTurn(N, -0.05, 0.4); poseSet(N, { wave: 1 }); ucFace(N, 'joy'); look('bal', () => ucMid(SX.nancyR), { ang: 0.45, I: 1.0 }); } },          // Au revoir!：Nancy 转过来朝我们挥手
          { at: 58, run: () => auto2('bal', 'Au revoir!') },
        ],
        tableau: Array(6).fill(() => {}),
      },
    };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const ucTickPerson = (F, t, dt) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : ucH(F.root.position.x, F.root.position.z);
      poseTick(F, t, dt, 5);
      const H = F.H;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = F.seatY * Math.max(0.2, Math.min(1, ucH(F.root.position.x, F.root.position.z) / FLR)) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      { const k = (F.shrinkK = damp(F.shrinkK ?? 0, F.shrink ?? 0, 2.2, dt)); if (Math.abs(k - (F.shrinkE ?? -1)) > 0.002) { F.shrinkE = k; F.size.scale.setScalar(1 - 0.07 * k); } const sy = 0.285 * F.H; if (k > 0.002) { for (const i of [0, 1]) F.sh[i].position.y = sy - 0.018 * F.H * k; F.neck.rotation.x += 0.18 * k; } else for (const i of [0, 1]) F.sh[i].position.y = sy; }          // 缩起来：肩往里收、头低、人小一圈
      F.lift = damp(F.lift ?? 0, F.liftTo ?? 0, 9, dt); F.root.position.y += F.lift;
    };
    const ucSheen = (F, k) => { for (const m of F.clothM) { if (Math.abs((m.userData.shE ?? -1) - k) < 0.003) continue; m.userData.shE = k; m.emissive.setRGB(0.11 * k, 0.085 * k, 0.035 * k); m.emissiveIntensity = 1; } };          // 衣着上一层暖暖的光泽
    const ucEm = (m, r, g, b) => { if (Math.abs((m.userData.emE ?? -1) - (r + g + b)) < 0.003) return; m.userData.emE = r + g + b; m.emissive.setRGB(r, g, b); m.emissiveIntensity = 1; };
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const q of SX.grounds) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (const [o, w] of SX.fly) { w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), e = ease(k); o.position.lerpVectors(w.a, w.b, e); o.position.y += w.h * 4 * e * (1 - e); if (k >= 1) { SX.fly.delete(o); w.then && w.then(); } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = ucH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * 8, 0.8); }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) ucTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible && !F.walking) ucTickPerson(F, t, dt);
      else if (F.root.visible && F.walking) { F.pointT = F.pointFn ? F.pointFn() : F.pointT; }
      // 捧在手里的东西（两只手中间）
      if (SX.carry) { const { F, o } = SX.carry; if (F.root.visible && o.visible) { if (o.parent !== TH) TH.add(o); o.position.copy(ucHandMid(F)).add(ucV(0, 0.004, 0)); o.rotation.set(0, F.root.rotation.y, 0); } }
      if (SX.suitF && SX.suit.visible) { const F = SX.suitF, ry = F.root.rotation.y, c = Math.cos(ry), sn = Math.sin(ry), ox = -0.022, oz = -0.018; SX.suit.position.set(F.root.position.x + ox * c + oz * sn, FLR, F.root.position.z - ox * sn + oz * c); SX.suit.rotation.set(0, ry, F.walking ? -0.25 : -0.12); }          // 拉着的箱子：立在地上，跟在她身后一侧
      if (SX.pickBoxes) for (const { F, bx } of SX.pickBoxes) { bx.visible = F.root.visible && F.root.scale.x > 0.3; if (bx.visible) bx.position.set(F.root.position.x, FLR + 0.068, F.root.position.z); }
      // 点头
      if (SX.nodT != null && SX.nodT >= 0) { SX.nodT += dt; const k = Math.sin(clamp01(SX.nodT / 0.8) * Math.PI * 2); for (const F of SX.nodWho || [SX.nancyR]) if (F.root.visible) F.neck.rotation.x += 0.18 * Math.max(0, k); if (SX.nodT > 0.8) { SX.nodT = -1; SX.nodWho = null; } }
      // ── 第 1 段：屏幕的光、扫过屋顶的阳光、一个人时屋里暗下来、日历翻回上个月
      if (SX.pc.room.g.visible) {
        SX.scrK = damp(SX.scrK ?? 0, SX.scrTo ?? 0.6, 3, dtR); if (SX.chimeT >= 0) { SX.chimeT += dt; if (SX.chimeT > 1.2) SX.chimeT = -1; } const ch = SX.chimeT >= 0 ? Math.sin(Math.PI * clamp01(SX.chimeT / 1.2)) : 0;
        SX.scrGlow.material.opacity = 0.18 * SX.scrK + 0.4 * ch; SX.scrGlow.scale.setScalar(0.08 + 0.05 * ch);
        { let k = 0; if (SX.sweepT >= 0) { SX.sweepT += dt; k = clamp01(SX.sweepT / 2.4); if (SX.sweepT > 2.4) SX.sweepT = -1; } const s = Math.sin(Math.PI * k); SX.sunR.material.opacity = 0.32 * s; SX.sunR.position.x = 0.12 + 0.3 * k; SX.sunR.visible = s > 0.01; ucEm(SX.eiffel.material, 0.22 * s, 0.15 * s, 0.05 * s); ucEm(SX.roofs.children[0].material, 0.16 * s, 0.11 * s, 0.03 * s); }
        SX.lonelyK = damp(SX.lonelyK ?? 0, SX.lonelyTo, 1.4, dt); { const F = SX.nancyR, k = SX.lonelyK; for (const m of F.mats) if (m !== F.faceM && m !== F.handM) ucEm(m, 0.04 * k, 0.07 * k, 0.16 * k); }          // 一个人时她身上一层冷的灰蓝
        SX.rdoorK = damp(SX.rdoorK ?? 0, SX.rdoorTo, 3, dt); SX.rdoor.rotation.y = -1.5 * SX.rdoorK;
        SX.calK = damp(SX.calK ?? 0, SX.calTo, 2.6, dt); SX.calHinge.visible = SX.calK > 0.01; SX.calHinge.rotation.x = -Math.PI * (1 - ease(clamp01(SX.calK)));
        { SX.calPK = damp(SX.calPK ?? 0, SX.calPulse ?? 0, 3, dt); const p = SX.calPK * (0.6 + 0.4 * Math.sin(t * 5)); ucEm(SX.calFM, 0.35 * p, 0.12 * p, 0.08 * p); }
      }
      // ── 聚会的公寓：钟、门、蜡烛、镜子、窗、画、衣着
      if (SX.pc.salon.g.visible) {
        SX.minK = damp(SX.minK ?? 0, SX.minTo, 2.2, dt); SX.minH.rotation.z = -((SX.minK / 60) * Math.PI * 2); SX.hourH.rotation.z = -(((8 + SX.minK / 60) / 12) * Math.PI * 2);
        SX.zOkK = damp(SX.zOkK ?? 0, SX.zOkTo, 3, dt); SX.zEarlyK = damp(SX.zEarlyK ?? 0, SX.zEarlyTo, 3, dt); SX.zoneOk.material.opacity = 0.75 * SX.zOkK; SX.zoneEarly.material.opacity = 0.7 * SX.zEarlyK * (0.85 + 0.15 * Math.sin(t * 6));
        { SX.clkK = damp(SX.clkK ?? 0, SX.clkPulse ?? 0, 3, dtR); const p = SX.clkK * (0.6 + 0.4 * Math.sin(t * 4)); SX.clock.scale.setScalar(1 + 0.12 * SX.clkK); for (const m of ACT.chopin.mats) ucEm(m, 0.3 * p, 0.08 * p, 0.05 * p); }
        SX.doorK = damp(SX.doorK ?? 0, SX.doorTo, 3, dt); SX.door.rotation.y = -1.5 * SX.doorK;
        if (SX.bellT != null && SX.bellT >= 0) { SX.bellT += dt; if (SX.bellT > 1.2) SX.bellT = -1; }
        SX.flK = damp(SX.flK ?? 0, SX.flamesTo, 2, dtR); for (const f of SX.flames) { f.material.opacity = 0.75 * SX.flK * (0.9 + 0.1 * Math.sin(t * 13 + f.position.x * 50)); f.visible = SX.flK > 0.01; }
        SX.lampH.material.opacity = 0.4; for (const p of SX.salonPools) p.material.opacity = 0.18;
        SX.mirK = damp(SX.mirK ?? 0, SX.mirrorTo, 3, dt); ucEm(SX.glassM, 0.25 * SX.mirK, 0.22 * SX.mirK, 0.16 * SX.mirK);
        SX.winK = damp(SX.winK ?? 0, SX.winTo, 2, dt); SX.winHalo.material.opacity = 0.12 + 0.45 * SX.winK;
        SX.paintK = damp(SX.paintK ?? 0, SX.paintTo, 3, dt); SX.paint.traverse((m) => { if (m.isMesh && m.material.map) ucEm(m.material, 0.3 * SX.paintK, 0.26 * SX.paintK, 0.2 * SX.paintK); });
        SX.giftK = damp(SX.giftK ?? 0, SX.giftGlow ?? 0, 4, dt); SX.gift.scale.setScalar(SX.gift.visible && !SX.tw.has(SX.gift) ? 1 + 0.25 * SX.giftK : SX.gift.scale.x);
        // 衣着的光泽：一件一件亮起来（surprising）；她的衬衫、短裤淡淡地亮（a simple blouse and shorts）
        if (SX.sheenStag != null && SX.sheenStag >= 0) SX.sheenStag += dt;
        SX.guests.forEach((F, i) => { const on = SX.sheenStag == null || SX.sheenStag < 0 || SX.sheenStag > i * 0.6; const to = on ? SX.sheenTo[i] : 0; F.shK = damp(F.shK ?? 0, to, 3, dt); ucSheen(F, F.shK); });
        { SX.plainK = damp(SX.plainK ?? 0, SX.plainTo, 3, dt); const N = SX.nancy; for (const m of N.clothM) ucEm(m, 0.2 * SX.plainK, 0.22 * SX.plainK, 0.26 * SX.plainK); }
        if (SX.lookSweep != null && SX.lookSweep >= 0) { SX.lookSweep += dt; SX.nancy.lookTo = 0.7 * Math.sin(SX.lookSweep * 2.2); if (SX.lookSweep > 3.2) { SX.lookSweep = -1; SX.nancy.lookTo = 0; } }
      }
      // 小道具：浮在两人之间的问号、私事，上下轻轻浮动
      for (const o of [SX.qL, SX.qR, SX.age, SX.family, SX.married, SX.money]) if (o.visible && o.userData.home) { o.position.y = o.userData.home.y + 0.003 * Math.sin(t * 2.4 + o.userData.home.x * 40); o.rotation.y = 0.4 * Math.sin(t * 1.2 + o.userData.home.x * 30); }
      // 说法语：围过来的一圈暖光
      { SX.warmK = damp(SX.warmK ?? 0, SX.warmTo ?? 0, 2, dt); const on = SX.warmK > 0.01 && !!SX.warmAt; SX.warm.visible = SX.ring.visible = on; if (on) { SX.warm.position.copy(SX.warmAt); SX.warm.material.opacity = 0.3 * Math.min(1, SX.warmK); SX.warm.scale.setScalar(0.8 + 0.3 * SX.warmK); SX.ring.position.copy(SX.warmAt).add(ucV(0, 0.09, 0)); SX.ring.material.opacity = 0.12 * Math.max(0, SX.warmK - 0.9) * 2; } }
      // merci 飞过谁，谁就笑起来
      if (SX.merciT != null && SX.merciT >= 0) { SX.merciT += dt; const ks = ['g2', 'host', 'g4', 'g1', 'g3']; ks.forEach((k, i) => { const F = SX[k]; if (SX.merciT > 0.2 + i * 0.28 && F.face !== 'joy') { ucFace(F, 'joy'); poseSet(F, { back: 0.35, clap: i % 2 ? 0.6 : 0 }); } }); if (SX.merciT > 3.2) SX.merciT = -1; }
      // ── 街上：她一到，街上的一切同时亮起来
      if (SX.pc.street.g.visible) {
        SX.arriveK = damp(SX.arriveK ?? 0, SX.arrive ?? 0, 4, dt); const k = SX.arriveK; SX.cafeH.material.opacity = 0.1 + 0.5 * k; SX.streetPool.material.opacity = 0.25 * k; SX.streetPool.visible = k > 0.01;
        ucEm(SX.tower2.material, 0.18 * k, 0.12 * k, 0.04 * k); for (const o of [SX.flowers3]) o.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) ucEm(m.material, 0.25 * k, 0.18 * k, 0.12 * k); });
        if (SX.flag) SX.flag.rotation.x = 0.08 * Math.sin(t * 3);
        if (SX.lookSweepD != null && SX.lookSweepD >= 0) { SX.lookSweepD += dt; SX.diana.lookTo = 0.6 * Math.sin(SX.lookSweepD * 2.6); if (SX.lookSweepD > 2.4) { SX.lookSweepD = -1; SX.diana.lookTo = 0.3; } }
      }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root), N = SX.nancy, NR = SX.nancyR;
      const cloth = (F, ms) => { const out = []; F.root.traverse((q) => { if (q.isMesh && ms.includes(q.material)) out.push(q); }); return out; };
      const entities = {          // 画面里能点、能亮的东西
        nancyR: [NR.root], nancyRFace: [NR.head], laptop: [SX.laptop], paris: [SX.roofs, SX.eiffel], friends: roots([SX.hostR, SX.frB]), hostR: [SX.hostR.root], calendar: [SX.cal], calPage: [SX.calPage],
        nancy: [N.root], nancyFace: [N.head], hands: [N.hand[0], N.hand[1]], blouse: cloth(N, [N.topM]), shorts: cloth(N, [N.legM]),
        host: [SX.host.root], hostFace: [SX.host.head], clock: [SX.clock], door: [SX.door], plates: [...SX.plates, SX.host.root], ready: [SX.host.root, ...SX.plates],
        gift: [SX.gift], giver: [SX.g1.root], chocs: [SX.chocs], flowers: [SX.flowers, SX.flowers2], gifts: [SX.chocs, SX.flowers, SX.flowers2], guests: roots(SX.guests), givers: roots([SX.g2, SX.g3, SX.g4]),
        mirror: [SX.mirror, SX.g4.root], g4: [SX.g4.root], clothes: SX.guests.flatMap((F) => F.cloth), party: roots([SX.host, ...SX.guests]), summer: [SX.winWall],
        asker: [SX.g3.root], stranger: [SX.g1.root], pairL: roots([SX.g1, SX.g3]), pairR: roots([SX.host, SX.g2]), qL: [SX.qL], qR: [SX.qR], age: [SX.age], family: [SX.family], married: [SX.married], money: [SX.money], food: [SX.cheese], culture: [SX.paint],
        people: roots([SX.host, ...SX.guests]), circle: roots(SX.party), merci: [N.root],
        diana: [SX.diana.root], suitcase: [SX.suit], street: [SX.tower2], cafe: roots([NR, SX.hostR, SX.frB]),
      };
      // 几个人合成的一样东西（everyone、people）：每人再配一个看不见的整身盒子接点击（侧身站着时，点中身体中段也算点到这个人；亮起来的仍是人本身）
      SX.pickBoxes = [...SX.guests, SX.host].map((F) => { const bx = ucOff(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.045), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); bx.raycast = THREE.Mesh.prototype.raycast; bx.visible = false; TH.add(bx); return { F, bx }; });
      const boxOf = (Fs) => SX.pickBoxes.filter((q) => Fs.includes(q.F)).map((q) => q.bx);
      entities.givers.push(...boxOf([SX.g2, SX.g3, SX.g4])); entities.guests.push(...boxOf(SX.guests)); entities.people.push(...boxOf([SX.host, ...SX.guests]));
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
