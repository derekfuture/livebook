    // ── Same or Different?（八上 Unit 3 Section B 1b）：论坛上三条帖子——朋友该相像还是该不同。
    //   一面镜子贯穿全课：朋友像不像一面镜子，就在镜子里看。
    //   1 Tom：镜子前。说“朋友该相像”时镜子里出现一个和他穿得一样、动作一样的朋友；说“该不同”时换成一个完全不一样的朋友；问 similar or different 时两个并排站在镜子里
    //   2 Matt：镜子里是 Stephen，他抬拍子，镜子里的 Stephen 也抬拍子；Stephen 从镜子后面走出来；两人并肩走；镜子前的屋子沉下去，羽毛球馆升起来；
    //     better than：Stephen 一记扣杀，Matt 没接住，记分牌上他 21；always wins：记分牌下面三场都是他 21；try harder：Matt 一个人对墙练，越打越快；getting better：Matt 接住了扣杀，比分差缩到一分
    //   3 Matt：读书角。两人隔着桌子坐成镜像（as serious as）；拍子靠在椅子边；Matt 的历史书一摞比 Stephen 的高，Stephen 那边一大摞小说；两人隔着桌子换书
    //   4 Diana：又回到镜子前——I don’t agree，她从镜子前转开，镜子淡出；两个和她不一样的朋友走过来；迎新会：她躲在盆栽后面，Yuan Lei 在人群中间说笑，大家都笑；
    //     Yuan Lei 回来拉着她的手，一步一步走到人群前面（more outgoing）；她和新同学握手
    //   5 Diana：做功课的桌边。Zhang Yong 直说；她在小白板上算错，他直直地指着那个错数；她犹豫，笑了，改过来；Yuan Lei 走过来，三个各不相同的人并肩站着
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd9452b;
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const sdV = (x, y, z) => new V3(x, y, z);
    const sdInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const sdOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const sdPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const sdRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const sdMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(sdV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), sdV(sx, sy, sz));
    const sdMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); if (!q.attributes.normal) q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const sdMerged = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(sdMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : sdInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), SPH = new THREE.SphereGeometry(1, 12, 9);
    const sdBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const HP = 0.135;          // 初二学生的身高（TH 单位，约 1.6 米）
    const UM = HP / 1.6;          // 1 米有多长（球场、球网照真实尺寸）
    const FLR = 0.01;          // 几块地的地面一样高：换地方时人不跳
    const CAMV = [0, 1.4];          // 朝着镜头

    // ═════ 地：几个地方的轮廓一样，地面、墙、光不同；新地铺满了旧地才收 ═════
    const GO = { rx: 0.58, rz: 0.4, wob: 0.06, seed: 9, rise: 0.13 };
    const sdGround = (colFn) => {
      const g = pageBase({ ...GO, h: () => FLR, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const sdGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return 0; const h = q.surface.heightAt(x / o.scale.x, z / o.scale.z); return Math.max(0, h * o.scale.y + o.position.y); };
    const sdH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, sdGY(q, x, z)); return y; };
    const sdTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const sdFloor = (x0, x1, z0, z1, mat, ppu, fit) => {          // 地板：一块矩形，伸出土台的地方往里收；fit = 贴图整张铺在这块矩形上（球场的线要对上位置）
      const s = new THREE.Shape(), pts = [], k = 0.95, push = (x, z) => { const r = Math.hypot(x / GO.rx, z / GO.rz); if (r > k) { x *= k / r; z *= k / r; } pts.push([x, z]); };
      const N = 40; for (let i = 0; i < N; i++) push(x0 + ((x1 - x0) * i) / N, z0); for (let i = 0; i < N; i++) push(x1, z0 + ((z1 - z0) * i) / N); for (let i = 0; i < N; i++) push(x1 - ((x1 - x0) * i) / N, z1); for (let i = 0; i < N; i++) push(x0, z1 - ((z1 - z0) * i) / N);
      pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z));
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = [];
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (fit) uv.push((x - x0) / (x1 - x0), 1 - (z - z0) / (z1 - z0)); else uv.push(x * ppu, -z * ppu); }
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const m = new THREE.Mesh(geo, mat); m.position.y = FLR + 0.0008; m.receiveShadow = true; sdOff(m); return m;
    };
    const sdSlab = (g, mat, x, y, z, w, h, d) => mesh(new THREE.BoxGeometry(w, h, d), mat, g, x, y, z);
    const sdWall = (g, mat, x0, x1, z, h, hole, t = 0.012) => {          // 一面后墙（沿 x），可以开一个窗洞 [x0, x1, y0, y1]
      if (!hole) { sdSlab(g, mat, (x0 + x1) / 2, FLR + h / 2, z, x1 - x0, h, t); return; }
      const [a, b, y0, y1] = hole; sdSlab(g, mat, (x0 + a) / 2, FLR + h / 2, z, a - x0, h, t); sdSlab(g, mat, (b + x1) / 2, FLR + h / 2, z, x1 - b, h, t);
      sdSlab(g, mat, (a + b) / 2, FLR + y0 / 2, z, b - a, y0, t); sdSlab(g, mat, (a + b) / 2, FLR + (y1 + h) / 2, z, b - a, h - y1, t);
    };
    const sdSky = (g, x, y, z, w, h, warm) => { const sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(128, 96, (c, cw, ch) => { const gr = c.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, warm ? '#f4d9a8' : '#c8dcee'); gr.addColorStop(1, warm ? '#fff0d0' : '#f4f1e4'); c.fillStyle = gr; c.fillRect(0, 0, cw, ch); c.fillStyle = warm ? '#c9b48a' : '#b4c4a8'; c.beginPath(); c.ellipse(cw * 0.7, ch * 1.05, cw * 0.4, ch * 0.32, 0, 0, 7); c.fill(); }), toneMapped: false })); sky.position.set(x, y, z); g.add(sky); sdOff(sky); return sky; };
    const sdPlank = (base, seed) => sdTex(256, 256, (x, w, h) => { const r = sdRand(seed); for (let j = 0; j < 8; j++) { const v = Math.floor(r() * 16); x.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(80,60,40,0.3)'; x.fillRect(0, j * 32, w, 2); x.fillRect(Math.floor(r() * w), j * 32, 2, 32); } });

    // ═════ 人 ═════
    const sdPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.top ?? 0x3c4a5e, 0.85), arm = o.sleeve != null ? mk(o.sleeve, 0.8) : top, legs = mk(o.legs ?? 0x4a4a52, 0.85), shoe = mk(o.shoe ?? 0x3a3028, 0.6);
      const fore = o.fore != null ? mk(o.fore, 0.62) : arm;
      const P = body(H, { thigh: legs, shin: o.shin != null ? mk(o.shin, 0.65) : legs, foot: shoe, torso: top, upper: arm, fore, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top;
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); const cap = hairCap(P, hair, o.curl ? 1.0 : 1.02); if (o.curl) cap.scale.set(1.0, 1.2, 1.05);
      if (o.fringe !== false) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.curl) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const b = mesh(new THREE.SphereGeometry(0.016 * H, 8, 6), hair, P.head, Math.cos(a) * 0.045 * H, 0.05 * H, Math.sin(a) * 0.04 * H - 0.004 * H); b.scale.set(1, 0.8, 1); }          // 卷发：一圈小卷
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.03 * H - i * 0.03 * H, -0.066 * H - i * 0.004 * H); b.scale.set(1, 1.35, 1); }
      if (o.bun) { const b = mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0, 0.055 * H, -0.04 * H); b.scale.set(1, 0.9, 1); }
      if (o.bow != null) { const bm = mk(o.bow, 0.6); for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.016 * H, 10, 8), bm, P.head, s * 0.016 * H, 0.075 * H, -0.02 * H); w.scale.set(1.2, 0.75, 0.5); w.rotation.z = s * 0.4; } mesh(new THREE.SphereGeometry(0.007 * H, 8, 6), bm, P.head, 0, 0.075 * H, -0.02 * H); }          // 头发上的蝴蝶结（Diana）
      if (o.glasses) { const gm = mk(0x22252c, 0.4); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.0125 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.02 * H, 0.004 * H, 0.056 * H); r.userData.noOutline = true; } const br = mesh(new THREE.BoxGeometry(0.012 * H, 0.002 * H, 0.002 * H), gm, P.head, 0, 0.006 * H, 0.06 * H); br.userData.noOutline = true; }
      if (o.collar != null) { const c = mesh(new THREE.TorusGeometry(0.026 * H, 0.006 * H, 6, 16), mk(o.collar, 0.8), P.spine, 0, 0.312 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.skirt != null) { const sm = mk(o.skirt, 0.85); const s = mesh(new THREE.CylinderGeometry(0.068 * H, 0.1 * H, 0.17 * H, 18, 1, true), sm, P.hips, 0, -0.07 * H, 0); s.scale.z = 0.8; sm.side = THREE.DoubleSide; }
      if (o.stripe != null) { const sm = mk(o.stripe, 0.8); const s = mesh(new THREE.TorusGeometry(0.072 * H, 0.008 * H, 6, 22), sm, P.spine, 0, 0.18 * H, 0); s.rotation.x = Math.PI / 2; s.scale.set(1, 0.72, 1); }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.op = 1; P.lift = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    const sdPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(sdV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(sdV(L[0], 0, L[1])); return out; };
    const sdGo = (F, pts, dur, d = 0, o = {}) => { const P = sdPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const sdStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = sdH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const sdTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const sdIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const sdOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const sdPut = (F, x, z, face, d = 0) => { sdStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) sdIn(F, d); };
    const sdOpacity = (F, k) => { F.op = k; for (const m of F.mats) { const tr = k < 0.999; if (m.transparent !== tr && m !== F.faceM) { m.transparent = tr; m.needsUpdate = true; } if (m !== F.faceM) { m.opacity = k; m.depthWrite = !tr; } } if (F.faceM) F.faceM.opacity = k; };
    const sdShow = (o, d = 0, s1 = 1) => { o.visible = true; if (!SX.tw.has(o)) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const sdHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const sdHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const sdTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const sdMid = (F) => toTH(F.root, 0, F.H * 0.55, 0);
    const sdCenter = (Fs, dy = 0) => { const v = sdV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(sdTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : sdV(0, 0.2, -0.05); };
    const sdHand = (F, i = 1) => { F.root.updateMatrixWorld(true); return toTH(F.hand[i], 0, -0.02 * F.H, 0.004); };
    const sdRel = (F, x, y, z) => { F.root.updateMatrixWorld(true); return toTH(F.root, x * F.H, y * F.H, z * F.H); };          // 人身上的一点（以身高为单位，人自己的朝向）
    const sdFace = (F, x, z, look) => { const yaw = Math.atan2(x - F.root.position.x, z - F.root.position.z), cur = F.sxYaw ?? F.root.rotation.y; F.lookTo = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(yaw - cur), Math.cos(yaw - cur)))) * (look ?? 1); };          // 身子不动，头转过去看
    const sdGrip = (F, pt, i = 1) => { F.pointI = i; F.pointFn = typeof pt === 'function' ? pt : () => pt; poseSet(F, { ...F.pz, point: 1 }); };          // 一只手伸到某一点（拉手、递书、指）
    const sdFree = (F) => { F.pointFn = null; F.pointT = null; const z = { ...F.pz }; delete z.point; poseSet(F, z); };

    // ═════ 道具 ═════
    const sdRacket = (frame = 0x2a2c32) => {          // 羽毛球拍：拍柄、拍杆、椭圆拍框、拍线（照真实比例：全长约 0.68 米，拍框宽约 0.23 米）
      const g = new THREE.Group(), fm = sdInk(M(frame, 0.45)), grip = sdInk(M(0xe9e4da, 0.8)), str = sdInk(new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.7, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
      const L = 0.68 * UM, hw = 0.115 * UM, hh = 0.14 * UM;
      const gp = mesh(new THREE.CylinderGeometry(0.0016, 0.0019, 0.2 * UM, 8), grip, g, 0, -0.07 * UM, 0);
      const sh = mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.28 * UM, 6), fm, g, 0, -(0.17 + 0.14) * UM, 0);
      const rim = mesh(new THREE.TorusGeometry(1, 0.06, 6, 28), fm, g, 0, -L + hh, 0); rim.scale.set(hw, hh, hw); rim.rotation.y = Math.PI / 2;
      const net = mesh(new THREE.CircleGeometry(1, 24), str, g, 0, -L + hh, 0); net.scale.set(hw * 0.95, hh * 0.95, 1); net.rotation.y = Math.PI / 2; net.userData.noOutline = true;
      g.userData.tip = sdV(0, -L + hh, 0); sdPick(g); gp.userData.noOutline = false; sh.userData.noOutline = true; return g;
    };
    const sdShuttle = () => {          // 羽毛球：半球形软木球托 + 一圈 16 根羽毛围成的裙（为了看得见，放大了一倍）
      const g = new THREE.Group(), s = 2.2, cork = sdInk(M(0xf4f2ec, 0.6)), band = sdInk(M(0x3a6aa8, 0.6)), skirt = sdInk(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: THREE.DoubleSide }));
      const c = mesh(new THREE.SphereGeometry(0.0135 * UM * s, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cork, g, 0, 0, 0); c.rotation.x = Math.PI / 2;
      const b = mesh(new THREE.CylinderGeometry(0.0135 * UM * s, 0.0135 * UM * s, 0.006 * UM * s, 14, 1, true), band, g, 0, 0, -0.002 * UM * s); b.rotation.x = Math.PI / 2; b.userData.noOutline = true;
      const k = mesh(new THREE.CylinderGeometry(0.031 * UM * s, 0.0125 * UM * s, 0.065 * UM * s, 16, 1, true), skirt, g, 0, 0, -0.037 * UM * s); k.rotation.x = -Math.PI / 2;
      g.visible = false; TH.add(g); sdPick(g); return g;
    };
    const sdBook = (col, w = 0.03, d = 0.022, t = 0.0045, spine = null) => { const g = new THREE.Group(); sdBox(g, sdInk(M(col, 0.75)), 0, t / 2, 0, w, t, d); sdBox(g, sdInk(M(0xf2eee2, 0.9)), 0.0015, t / 2, 0, w - 0.002, t * 0.75, d - 0.0015); if (spine != null) sdBox(g, sdInk(M(spine, 0.6)), -w / 2 - 0.0002, t / 2, 0, 0.0012, t * 0.6, d * 0.7); return g; };

    // ═════ 镜子 ═════
    //   落地穿衣镜：木框、两只脚；镜面是一层很淡的玻璃，“镜子里的人”站在镜框和背板之间一层薄薄的空间里（压扁、左右翻过来），从镜子前面看就是镜子里的像
    const MIR = { x: 0.075, z: -0.075, yaw: -0.6, w: 0.1, h: 0.19, b: 0.034 };
    const PM = [-0.07, -0.025];          // 照镜子的人站的地方（镜子左边，身子朝我们，头转向镜子）
    const sdMirror = () => {
      const g = new THREE.Group(), wood = sdInk(M(0x8a5e3c, 0.55)), back = sdInk(M(0xc9d3da, 0.9)), mats = [wood, back];
      const W = MIR.w, H = MIR.h, B = MIR.b, T = 0.007, D = 0.016;
      sdBox(g, wood, -W / 2 - T / 2, B + H / 2, -D / 2 + 0.004, T, H + 2 * T, D); sdBox(g, wood, W / 2 + T / 2, B + H / 2, -D / 2 + 0.004, T, H + 2 * T, D);
      sdBox(g, wood, 0, B + H + T / 2, -D / 2 + 0.004, W, T, D); sdBox(g, wood, 0, B - T / 2, -D / 2 + 0.004, W, T, D);
      sdBox(g, back, 0, B + H / 2, -D + 0.002, W + 2 * T, H + 2 * T, 0.003);          // 背板（镜子里那间屋子的颜色）
      { const t = canvasTex(64, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe7ec'); gr.addColorStop(1, '#b9c4cc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(150,120,90,0.35)'; x.fillRect(0, h * 0.86, w, h * 0.14); }); const bm = sdInk(M(0xffffff, 0.9, { map: t })); bm.userData.inkKeepTextures = true; mats.push(bm); mesh(new THREE.PlaneGeometry(W, H), bm, g, 0, B + H / 2, -D + 0.0038); }
      for (const s of [-1, 1]) { const leg = sdBox(g, wood, s * (W / 2 + 0.012), 0.008, -0.012, 0.007, 0.012, 0.07); leg.rotation.z = 0; sdBox(g, wood, s * (W / 2 + T / 2), B / 2 + 0.006, -0.012, 0.006, B, 0.006); }          // 两只脚
      // 镜面：很淡的玻璃，斜着两道亮光
      const gm = new THREE.MeshStandardMaterial({ map: canvasTex(64, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.6); x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(-w, -26, w * 2, 7); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(-w, -12, w * 2, 3); x.restore(); }), transparent: true, opacity: 1, roughness: 0.1, depthWrite: false, color: 0xe8f2f8 });
      gm.userData.inkKeepTextures = true; const glass = mesh(new THREE.PlaneGeometry(W, H), gm, g, 0, B + H / 2, 0.0015); glass.userData.noOutline = true; glass.renderOrder = 4; mats.push(gm);
      g.userData.mats = mats; g.userData.glass = glass;
      g.position.set(MIR.x, 0, MIR.z); g.rotation.y = MIR.yaw; g.visible = false; TH.add(g); sdPick(g); return g;
    };
    const sdRefl = (H, o) => {          // 镜子里的人：压扁、左右翻过来，站在镜框和背板之间
      const F = sdPerson(H, o); const hold = new THREE.Group(); hold.position.set(0, MIR.b, -0.0075); hold.scale.set(1, 1, 0.1); SX.mirror.add(hold); hold.add(F.root);
      F.refl = true; F.hold = hold; F.baseY = 0; for (const m of F.mats) if (m !== F.faceM) { m.userData.mirrorTint = true; } return F;
    };
    const sdRaiseR = (F) => sdGrip(F, () => sdRel(F, -0.1, 0.64, 0.06), 0);          // 镜子里的人举另一只手（像照镜子一样，左右相反）
    const sdReflAt = (F, x) => { F.hold.position.x = x; F.root.position.set(0, 0, 0); F.root.rotation.y = 0; F.root.scale.setScalar(1); F.root.visible = true; F.sxPop = null; };

    // ═════ A 镜子前的屋子（Tom、Matt、Diana 的帖子都从这里开始） ═════
    const sdRoomA = () => {
      const g = new THREE.Group();
      g.add(sdGround((c, x, y, z) => { c.setRGB(0.82, 0.78, 0.7); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 31 + z * 23)); if (y < FLR * 0.5) c.setRGB(0.84, 0.82, 0.76); }));
      g.add(sdFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.9, { map: sdPlank([206, 182, 146], 5) }), 8));
      const wall = envM(0xeee6d6, 0.9), trim = envM(0x9a8670, 0.8);
      sdWall(g, wall, -0.44, 0.44, -0.205, 0.21, [-0.33, -0.16, 0.07, 0.175]); sdBox(g, trim, 0, FLR + 0.006, -0.198, 0.88, 0.012, 0.003);
      sdSky(g, -0.245, FLR + 0.1225, -0.211, 0.17, 0.105, false);
      { const fm = envM(0xf4f0e6, 0.7); for (const x of [-0.33, -0.245, -0.16]) sdBox(g, fm, x, FLR + 0.1225, -0.205, 0.006, 0.105, 0.016); for (const y of [0.07, 0.175]) sdBox(g, fm, -0.245, FLR + y, -0.205, 0.176, 0.006, 0.016); }
      SX.winPoolA = glowPool(0.16, 0xfff0c8, 0.22); SX.winPoolA.position.set(-0.2, FLR + 0.0018, -0.02); SX.winPoolA.scale.set(1.2, 0.8, 1); g.add(SX.winPoolA);
      { const rug = mesh(new THREE.CircleGeometry(1, 40), envM(0x9fb0bc, 0.95), g, -0.01, FLR + 0.0012, -0.03); rug.rotation.x = -Math.PI / 2; rug.scale.set(0.15, 0.1, 1); rug.userData.noOutline = true; }
      { const parts = []; parts.push([CYL, sdMx(-0.38, FLR + 0.02, -0.15, 0, 0, 0, 0.022, 0.04, 0.022), C(0xb46a46)]); const r = sdRand(3); for (let i = 0; i < 9; i++) parts.push([SPH, sdMx(-0.38 + (r() - 0.5) * 0.03, FLR + 0.06 + r() * 0.05, -0.15 + (r() - 0.5) * 0.03, 0, r() * 3, 0.4, 0.016, 0.03, 0.012), C(0x6a8a5a)]); g.add(sdMerged(parts, 0.85)); }          // 屋角的一盆绿植
      { const parts = [], wd = C(0xb89a72); parts.push([BOX, sdMx(0.34, FLR + 0.045, -0.17, 0, 0, 0, 0.12, 0.09, 0.05), wd]); for (const y of [0.03, 0.06]) parts.push([BOX, sdMx(0.34, FLR + y, -0.144, 0, 0, 0, 0.11, 0.002, 0.002), C(0x8a7050)]); g.add(sdMerged(parts, 0.8)); }          // 一只矮柜
      return g;
    };
    // ═════ B 羽毛球馆 ═════
    //   球场斜着摆一点（转 CRT.a）：镜头从正前方看，网不会变成一条竖线；p 沿球场长边，n 沿球网
    const CRT = { c: [0, -0.09], a: 0.3 }, CP = [Math.cos(CRT.a), -Math.sin(CRT.a)], CN = [Math.sin(CRT.a), Math.cos(CRT.a)];
    const cw = (u, v) => [CRT.c[0] + u * CP[0] + v * CN[0], CRT.c[1] + u * CP[1] + v * CN[1]];          // 球场坐标（u 沿长边，v 沿网）→ 台上坐标
    const NETX = 0, CZ = 0.0, WALLV = -0.3;
    const MH = cw(-0.21, 0.0), SH = cw(0.21, 0.0), PRAC = cw(-0.25, -0.17), PRACW = cw(-0.27, WALLV + 0.012);          // Matt、Stephen 在场上的位置；Matt 对墙练的位置；球打到墙上的那一点
    const sdCourtTex = () => canvasTex(1024, 640, (x, w, h) => {          // 球场：绿色塑胶地垫、白线（照羽毛球规则：边线、前发球线距网 1.98 米、双打后发球线距底线 0.76 米、中线）
      const X0 = -0.62, X1 = 0.62, Z0 = -0.36, Z1 = 0.36, P = (u, v) => { const [a, b] = cw(u, v); return [((a - X0) / (X1 - X0)) * w, ((b - Z0) / (Z1 - Z0)) * h]; };
      x.fillStyle = '#8d9a92'; x.fillRect(0, 0, w, h);          // 场外的地
      const L = 6.7 * UM, Wd2 = 3.05 * UM, Ws = 2.59 * UM, sv = 1.98 * UM, ls = 5.94 * UM;
      const poly = (pts) => { x.beginPath(); pts.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](...P(u, v))); x.closePath(); };
      x.fillStyle = '#3f8a62'; poly([[-L, -Wd2], [L, -Wd2], [L, Wd2], [-L, Wd2]]); x.fill();
      x.strokeStyle = '#f4f4ee'; x.lineWidth = 3.2;
      const ln = (a, b, c, d) => { x.beginPath(); x.moveTo(...P(a, b)); x.lineTo(...P(c, d)); x.stroke(); };
      poly([[-L, -Wd2], [L, -Wd2], [L, Wd2], [-L, Wd2]]); x.stroke();
      for (const s of [-1, 1]) { ln(-L, s * Ws, L, s * Ws); ln(s * sv, -Wd2, s * sv, Wd2); ln(s * ls, -Wd2, s * ls, Wd2); ln(s * sv, 0, s * L, 0); }
    });
    const sdHall = () => {
      const g = new THREE.Group();
      g.add(sdGround((c, x, y, z) => { c.setRGB(0.62, 0.66, 0.64); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 29 + z * 19)); if (y < FLR * 0.5) c.setRGB(0.74, 0.76, 0.74); }));
      g.add(sdFloor(-0.62, 0.62, -0.36, 0.36, envM(0xffffff, 0.8, { map: sdCourtTex() }), 1, true));
      const wall = envM(0xc8ced2, 0.9);
      const wg = (SX.hallW = new THREE.Group()); const wp = cw(0, WALLV); wg.position.set(wp[0], 0, wp[1]); wg.rotation.y = CRT.a; g.add(wg);          // 球场后面的墙（和边线平行）
      sdWall(wg, wall, -0.34, 0.04, 0, 0.22); sdBox(wg, envM(0x7f8a92, 0.85), -0.15, FLR + 0.035, 0.007, 0.38, 0.07, 0.003);          // 体育馆的墙：下面一道深色护墙
      { const parts = []; for (let i = 0; i < 3; i++) parts.push([BOX, sdMx(-0.28 + i * 0.12, FLR + 0.205, 0.007, 0, 0, 0, 0.08, 0.02, 0.002), C(0xe8eef2)]); wg.add(sdMerged(parts, 0.6)); }          // 高处一排窗
      SX.tape = sdBox(wg, sdInk(M(0xf4f2ea, 0.7)), -0.26, FLR + 1.55 * UM, 0.008, 0.12, 0.004, 0.001); sdPick(SX.tape);          // 练习墙上贴的一道白胶带：和球网一样高
      // 球网：两根网柱（双打边线上，高 1.55 米），网中间高 1.524 米，网深 0.76 米，顶上一道白边
      { const N = (SX.netG = new THREE.Group()); N.position.set(CRT.c[0], 0, CRT.c[1]); N.rotation.y = CRT.a; g.add(N); const pm = sdInk(M(0x4a4e56, 0.5)), z0 = CZ - 3.05 * UM, z1 = CZ + 3.05 * UM, top = 1.524 * UM;
        for (const z of [z0, z1]) { mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 1.55 * UM, 8), pm, N, NETX, FLR + 0.775 * UM, z); mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.004, 12), pm, N, NETX, FLR + 0.002, z); }
        const nt = canvasTex(256, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(30,32,36,0.9)'; x.lineWidth = 1.2; for (let i = 0; i <= w; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 4) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, 4); });
        const nm = sdInk(new THREE.MeshStandardMaterial({ map: nt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 })); nm.userData.inkKeepTextures = true;
        const net = mesh(new THREE.PlaneGeometry(z1 - z0, 0.76 * UM), nm, N, NETX, FLR + top - 0.38 * UM, CZ); net.rotation.y = Math.PI / 2; net.userData.noOutline = true;
        const tp = sdBox(N, sdInk(M(0xf6f6f2, 0.6)), NETX, FLR + top, CZ, 0.0016, 0.0035, z1 - z0); tp.userData.noOutline = true; sdPick(N); }
      // 场边的长凳
      SX.hallPools = [MH, SH].map(([x, z]) => { const p = glowPool(0.17, 0xe6f0ff, 0.16); p.position.set(x, FLR + 0.0018, z); g.add(p); return p; });
      return g;
    };
    // 记分牌：左边 Matt（蓝），右边 Stephen（绿）；中间大字是这一场的比分；下面一排小字是前面几场的比分（只有数字）
    const BLUE = 0x6f9ccc, GREEN = 0x5f9a6a;
    const sdScoreTex = (st) => canvasTex(320, 200, (x, w, h) => {
      x.fillStyle = '#1b1d22'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#6f9ccc'; x.fillRect(12, 10, 140, 18); x.fillStyle = '#5f9a6a'; x.fillRect(168, 10, 140, 18);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 74px "Courier New", monospace';
      const acc = '#ff6a3c', dim = '#f2e6c8';
      x.fillStyle = st.hl === 'a' ? acc : dim; x.fillText(String(st.a), 82, 82); x.fillStyle = st.hl === 'b' ? acc : dim; x.fillText(String(st.b), 238, 82);
      x.fillStyle = '#5a5c62'; x.fillRect(158, 46, 4, 70);
      x.font = 'bold 26px "Courier New", monospace';
      (st.rows || []).forEach(([a, b], i) => { const cx = 58 + i * 102; x.fillStyle = '#9a9ca2'; x.fillText(String(a), cx - 20, 160); x.fillStyle = b > a ? acc : '#9a9ca2'; x.fillText(String(b), cx + 22, 160); x.fillStyle = '#5a5c62'; x.fillText(':', cx + 1, 158); });
      x.fillStyle = '#3a3c42'; x.fillRect(12, 132, 296, 2);
    });
    const sdBoard = () => {
      const g = new THREE.Group(); sdBox(g, sdInk(M(0x2a2c32, 0.6)), 0, 0, -0.004, 0.17, 0.106, 0.008);
      const fm = new THREE.MeshStandardMaterial({ map: sdScoreTex({ a: 15, b: 20 }), roughness: 0.6 }); fm.emissiveMap = fm.map; fm.emissive = C(0xffffff); fm.emissiveIntensity = 0.55; fm.userData.inkKeepTextures = true; fm.userData.inkFg = true; fm.userData.base = C(0xffffff); fm.userData.dyn = 'score';
      const face = mesh(new THREE.PlaneGeometry(0.16, 0.1), fm, g, 0, 0, 0.0002); face.userData.noOutline = true;
      g.userData.fm = fm; sdPick(g); return g;
    };
    // 点词时亮起来（或退成灰）的东西，引擎换的是材质的复制品，复制品只在第一次亮时抄一次贴图；记分牌、白板的贴图会变，要一起改过去，不然再点词时亮着的还是旧比分
    const sdDynClones = (tag, t) => { for (const cl of HL.clones.values()) if (cl.userData?.dyn === tag) { cl.map = cl.emissiveMap = t; cl.needsUpdate = true; } };
    const sdSetScore = (st) => { const k = JSON.stringify(st); if (SX.scoreK === k) return; SX.scoreK = k; SX.score = st; const t = (SX.scoreTex[k] ||= sdScoreTex(st)); const fm = SX.board.userData.fm; fm.map = fm.emissiveMap = t; fm.needsUpdate = true; sdDynClones('score', t); };
    // ═════ C 读书角 ═════
    const TAB = { x: 0, z: -0.055, y: FLR + 0.062, w: 0.2, d: 0.1 };
    const SEAT = FLR + 0.036, CHX = 0.135;
    const HISTM = [-0.072, -0.085], HISTS = [0.0, -0.085], NOVS = [0.074, -0.08];          // 两人站到桌前换书时站在 x = ±0.034：摞书不放在他们正后面（不然书看着像顶在头上）
    const sdCorner = () => {
      const g = new THREE.Group();
      g.add(sdGround((c, x, y, z) => { c.setRGB(0.8, 0.74, 0.64); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 27 + z * 17)); if (y < FLR * 0.5) c.setRGB(0.84, 0.8, 0.72); }));
      g.add(sdFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.9, { map: sdPlank([170, 132, 96], 7) }), 8));
      const wall = envM(0xe6dccb, 0.9); sdWall(g, wall, -0.44, 0.44, -0.205, 0.22, [0.2, 0.36, 0.08, 0.18]); sdSky(g, 0.28, FLR + 0.13, -0.211, 0.16, 0.1, true);
      { const fm = envM(0xf0e8d8, 0.7); for (const x of [0.2, 0.28, 0.36]) sdBox(g, fm, x, FLR + 0.13, -0.205, 0.006, 0.1, 0.016); for (const y of [0.08, 0.18]) sdBox(g, fm, 0.28, FLR + y, -0.205, 0.166, 0.006, 0.016); }
      // 靠墙的书架：一格一格摆满书（远景，合成一个网格）
      { const parts = [], r = sdRand(11), wd = C(0x8a6444), cols = [0x8a5a4a, 0x5a6a7a, 0x9a8a5a, 0x6a7a5a, 0x7a5a6a, 0xb0a080, 0x4a5a6a];
        for (const x0 of [-0.4, -0.12]) { parts.push([BOX, sdMx(x0 + 0.12, FLR + 0.11, -0.185, 0, 0, 0, 0.25, 0.22, 0.035), wd]);
          for (let row = 0; row < 4; row++) { const y = FLR + 0.012 + row * 0.052; parts.push([BOX, sdMx(x0 + 0.12, y - 0.002, -0.168, 0, 0, 0, 0.24, 0.004, 0.034), C(0x6a4a34)]); let x = x0 + 0.01; while (x < x0 + 0.23) { const bw = 0.006 + r() * 0.005, bh = 0.03 + r() * 0.012; parts.push([BOX, sdMx(x + bw / 2, y + bh / 2, -0.162, 0, 0, (r() < 0.08 ? 0.2 : 0), bw, bh, 0.022), C(cols[Math.floor(r() * cols.length)])]); x += bw + 0.0008; } } }
        g.add(sdMerged(parts, 0.85)); }
      // 桌子、两把椅子（两人隔着桌子对坐）
      { const parts = [], wd = C(0xb08a5e), leg = C(0x6a5040);
        parts.push([BOX, sdMx(TAB.x, TAB.y - 0.003, TAB.z, 0, 0, 0, TAB.w, 0.006, TAB.d), wd]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, sdMx(TAB.x + sx * (TAB.w / 2 - 0.008), FLR + (TAB.y - FLR) / 2, TAB.z + sz * (TAB.d / 2 - 0.008), 0, 0, 0, 0.005, TAB.y - FLR, 0.005), leg]);
        for (const s of [-1, 1]) { const cx = s * (CHX + 0.012), cz = TAB.z + 0.005; parts.push([BOX, sdMx(cx, SEAT - 0.002, cz, 0, 0, 0, 0.034, 0.004, 0.036), wd]); parts.push([BOX, sdMx(cx + s * 0.017, SEAT + 0.03, cz, 0, 0, 0, 0.004, 0.06, 0.036), wd]);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, sdMx(cx + sx * 0.014, FLR + (SEAT - FLR) / 2, cz + sz * 0.015, 0, 0, 0, 0.003, SEAT - FLR, 0.003), leg]); }
        g.add(sdMerged(parts, 0.75)); }
      // 桌子上方一盏灯：暖光照在桌上
      { const lm = sdInk(M(0xd8b070, 0.5)); const sh = mesh(new THREE.ConeGeometry(0.03, 0.022, 18, 1, true), lm, g, TAB.x, FLR + 0.2, TAB.z); lm.side = THREE.DoubleSide; lm.emissive = C(0xffc070); lm.emissiveIntensity = 0.4; sdBox(g, envM(0x3a3a3a, 0.6), TAB.x, FLR + 0.26, TAB.z, 0.001, 0.1, 0.001);
        SX.lampHalo = glowHalo(0.06, 0xffd08a, 0.4); SX.lampHalo.position.set(TAB.x, FLR + 0.19, TAB.z); g.add(SX.lampHalo);
        SX.lampPool = glowPool(0.15, 0xffc670, 0.35); SX.lampPool.position.set(TAB.x, TAB.y + 0.0012, TAB.z); SX.lampPool.scale.set(1.2, 0.8, 1); g.add(SX.lampPool); }
      return g;
    };
    // ═════ D 迎新会（学校礼堂） ═════
    const CROWD = [[0.15, -0.15], [0.21, -0.08], [0.18, 0.0], [0.07, -0.16]], LEIC = [0.1, -0.08], DSHY = [-0.215, -0.11], PLANT = [-0.165, -0.05];
    const sdParty = () => {
      const g = new THREE.Group();
      g.add(sdGround((c, x, y, z) => { c.setRGB(0.84, 0.76, 0.66); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 23 + z * 29)); if (y < FLR * 0.5) c.setRGB(0.86, 0.8, 0.72); }));
      g.add(sdFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.85, { map: sdPlank([198, 160, 118], 9) }), 8));
      const wall = envM(0xf0e2cc, 0.9); sdWall(g, wall, -0.44, 0.44, -0.205, 0.23); sdBox(g, envM(0xb88a64, 0.8), 0, FLR + 0.03, -0.198, 0.88, 0.06, 0.003);
      // 墙上两串彩旗（三角小旗）
      { const parts = [], cols = [0xe0a040, 0x6aa0c8, 0xd8705a, 0x88b070, 0xe8d070, 0xb080b8];
        for (const [x0, x1, y0, sag] of [[-0.42, 0.0, 0.2, 0.03], [0.0, 0.42, 0.2, 0.03]]) { const n = 11; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = FLR + y0 - sag * 4 * u * (1 - u); parts.push([new THREE.ConeGeometry(0.008, 0.02, 3), sdMx(x, y - 0.012, -0.19, Math.PI, 0, 0, 1, 1, 0.3), C(cols[i % cols.length])]); } }
        g.add(sdMerged(parts, 0.7)); }
      // 一串暖色小灯
      SX.bulbs = []; for (let i = 0; i < 9; i++) { const h = glowHalo(0.018, 0xffd690, 0.55); h.position.set(-0.36 + i * 0.09, FLR + 0.215 - 0.012 * Math.sin((i / 8) * Math.PI), -0.19); g.add(h); SX.bulbs.push(h); }
      // 靠墙一张长桌：桌布、点心、饮料
      { const parts = [], r = sdRand(5); parts.push([BOX, sdMx(0.3, FLR + 0.055, -0.17, 0, 0, 0, 0.2, 0.004, 0.05), C(0xf2ece0)]); parts.push([BOX, sdMx(0.3, FLR + 0.03, -0.146, 0, 0, 0, 0.2, 0.05, 0.002), C(0xe8dccb)]);
        for (let i = 0; i < 6; i++) { const x = 0.22 + i * 0.03; parts.push([CYL, sdMx(x, FLR + 0.063, -0.17 + (i % 2) * 0.01, 0, 0, 0, 0.005, 0.012, 0.005), C([0xd8603a, 0xe8c050, 0x7ab0d0][i % 3])]); parts.push([CYL, sdMx(x + 0.012, FLR + 0.058, -0.18, 0, 0, 0, 0.01, 0.002, 0.01), C(0xf4f2ec)]); parts.push([SPH, sdMx(x + 0.012, FLR + 0.061, -0.18, 0, 0, 0, 0.006, 0.003, 0.006), C(0xc89060)]); }
        g.add(sdMerged(parts, 0.8)); }
      // Diana 躲在后面的那盆大绿植
      { const parts = [], r = sdRand(8); parts.push([CYL, sdMx(PLANT[0], FLR + 0.018, PLANT[1], 0, 0, 0, 0.022, 0.036, 0.022), C(0xa86a48)]); for (let i = 0; i < 14; i++) parts.push([SPH, sdMx(PLANT[0] + (r() - 0.5) * 0.04, FLR + 0.05 + r() * 0.06, PLANT[1] + (r() - 0.5) * 0.03, 0, r() * 3, (r() - 0.5) * 0.8, 0.018, 0.034, 0.012), C(r() > 0.5 ? 0x5f8a52 : 0x6e9a5c)]); SX.plant = sdMerged(parts, 0.85); g.add(SX.plant); }
      SX.partyPool = glowPool(0.2, 0xffc880, 0.25); SX.partyPool.position.set(0.1, FLR + 0.0018, -0.05); SX.partyPool.scale.set(1.3, 0.8, 1); g.add(SX.partyPool);
      return g;
    };
    // ═════ E 做功课的桌边 ═════
    const DESK = { x: -0.1, z: -0.1, y: FLR + 0.062 }, WB = { x: 0.12, z: -0.11, yaw: -0.55, y: 0.125, w: 0.13, h: 0.085 };
    const DSEAT = [[-0.145, -0.15], [-0.055, -0.15]];
    const sdStudy = () => {
      const g = new THREE.Group();
      g.add(sdGround((c, x, y, z) => { c.setRGB(0.8, 0.79, 0.74); c.offsetHSL(0, 0, 0.02 * Math.sin(x * 33 + z * 21)); if (y < FLR * 0.5) c.setRGB(0.84, 0.83, 0.78); }));
      g.add(sdFloor(-0.5, 0.52, -0.21, 0.32, envM(0xffffff, 0.9, { map: sdPlank([188, 170, 140], 13) }), 8));
      const wall = envM(0xe4e6e0, 0.9); sdWall(g, wall, -0.44, 0.44, -0.205, 0.21, [-0.36, -0.2, 0.08, 0.18]); sdSky(g, -0.28, FLR + 0.13, -0.211, 0.16, 0.1, false);
      { const fm = envM(0xf2f2ec, 0.7); for (const x of [-0.36, -0.28, -0.2]) sdBox(g, fm, x, FLR + 0.13, -0.205, 0.006, 0.1, 0.016); for (const y of [0.08, 0.18]) sdBox(g, fm, -0.28, FLR + y, -0.205, 0.166, 0.006, 0.016); }
      { const parts = [], wd = C(0xc4a272), mt = C(0x5c6670), seat = C(0x8a7458);          // 课桌（两人并排）和椅子
        parts.push([BOX, sdMx(DESK.x, DESK.y - 0.002, DESK.z, 0, 0, 0, 0.17, 0.004, 0.06), wd]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, sdMx(DESK.x + sx * 0.08, FLR + (DESK.y - FLR) / 2, DESK.z + sz * 0.025, 0, 0, 0, 0.004, DESK.y - FLR, 0.004), mt]);
        for (const [x, z] of DSEAT) { parts.push([BOX, sdMx(x, SEAT - 0.002, z, 0, 0, 0, 0.034, 0.004, 0.032), seat]); parts.push([BOX, sdMx(x, SEAT + 0.026, z - 0.017, 0, 0, 0, 0.034, 0.03, 0.004), seat]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, sdMx(x + sx * 0.014, FLR + (SEAT - FLR) / 2, z + sz * 0.013, 0, 0, 0, 0.003, SEAT - FLR, 0.003), mt]); }
        parts.push([BOX, sdMx(-0.145, DESK.y + 0.002, DESK.z + 0.008, 0, 0.2, 0, 0.034, 0.003, 0.026), C(0xf4f0e6)]); parts.push([BOX, sdMx(-0.055, DESK.y + 0.002, DESK.z + 0.008, 0, -0.15, 0, 0.034, 0.003, 0.026), C(0xf4f0e6)]); parts.push([BOX, sdMx(-0.1, DESK.y + 0.006, DESK.z - 0.02, 0, 0.1, 0, 0.03, 0.01, 0.022), C(0x7a8aa0)]);
        g.add(sdMerged(parts, 0.75)); }
      // 小白板（立在支架上，斜着朝向桌子和我们）
      { const b = (SX.wbG = new THREE.Group()); b.position.set(WB.x, FLR, WB.z); b.rotation.y = WB.yaw; g.add(b); const fr = sdInk(M(0x8a8e96, 0.5));
        for (const s of [-1, 1]) { sdBox(b, fr, s * 0.05, 0.042, -0.012, 0.004, 0.084, 0.004); sdBox(b, fr, s * 0.05, 0.002, -0.012, 0.004, 0.004, 0.04); }
        sdBox(b, fr, 0, WB.y, -0.004, WB.w + 0.008, WB.h + 0.008, 0.005);
        SX.wbM = new THREE.MeshStandardMaterial({ map: sdWbTex(''), roughness: 0.5 }); SX.wbM.userData.inkKeepTextures = true; SX.wbM.userData.dyn = 'wb'; SX.wbM.userData.inkFg = true; SX.wbM.userData.base = C(0xffffff); SX.wbM.emissive = C(0xffffff); SX.wbM.emissiveMap = SX.wbM.map; SX.wbM.emissiveIntensity = 0.2;
        const face = mesh(new THREE.PlaneGeometry(WB.w, WB.h), SX.wbM, b, 0, WB.y, -0.0012); face.userData.noOutline = true; SX.wbFace = face;
        const wt = canvasTex(96, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = WBF; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText('32', w / 2, h / 2 + 2); x.strokeStyle = '#ffffff'; });
        SX.wrongM = sdInk(new THREE.MeshStandardMaterial({ map: wt, color: 0xd9452b, transparent: true, alphaTest: 0.2, roughness: 0.6, depthWrite: false })); SX.wrongM.userData.inkKeepTextures = true; SX.wrongM.userData.base = C(0xd9452b);
        SX.wrong = mesh(new THREE.PlaneGeometry(WB.w * 96 / 360, WB.h * 64 / 236), SX.wrongM, b, -WB.w / 2 + WB.w * WB32.u, WB.y + WB.h / 2 - WB.h * (100 / 236), 0.0004); SX.wrong.userData.noOutline = true; SX.wrong.visible = false; sdPick(SX.wrong);
        SX.strike = mesh(new THREE.PlaneGeometry(WB.w * (WB32.bw + 10) / 360, 0.0012), sdInk(M(0x2a3a6a, 0.6)), b, -WB.w / 2 + WB.w * WB32.u, WB.y + WB.h / 2 - WB.h * (100 / 236), 0.0008); SX.strike.rotation.z = 0.12; SX.strike.visible = false; SX.strike.userData.noOutline = true;
        sdPick(b); }
      return g;
    };
    const WBF = 'bold 46px "Chalkboard", "Comic Sans MS", sans-serif', WBQ = '15 + 27 = ';
    const WB32 = (() => { const c = document.createElement('canvas').getContext('2d'); c.font = WBF; const a = c.measureText(WBQ).width, b = c.measureText('32').width; return { u: (20 + a + b / 2) / 360, w: (b + 10) / 360, x0: 20 + a, bw: b }; })();          // 那个错数在白板上的位置
    function sdWbTex(txt, fix = '') {          // 小白板上的算式：只有数字和算术符号；错的 32 单独画在一小块上（点它弹出 mistake），改的时候在它上面划一道、下面写 42
      return canvasTex(360, 236, (x, w, h) => { x.fillStyle = '#f7f7f3'; x.fillRect(0, 0, w, h); x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = WBF; x.fillStyle = '#2a3a6a'; x.fillText(txt, 20, 100);
        if (fix) { x.fillText(fix, WB32.x0, 170); } });
    }
    const sdWb = (txt, fix = '') => { const k = txt + '/' + fix; if (SX.wbK === k) return; SX.wbK = k; const t = (SX.wbTex[k] ||= sdWbTex(txt, fix)); SX.wbM.map = SX.wbM.emissiveMap = t; SX.wbM.needsUpdate = true; sdDynClones('wb', t); };
    const WBPT = (u = 0.62, v = 0.48) => { const b = SX.wbG; b.updateMatrixWorld(true); return toTH(b, -WB.w / 2 + WB.w * u, WB.y + WB.h / 2 - WB.h * v, 0.002); };          // 白板上的一点（u 从左往右，v 从上往下）

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.125, -0.07, 0.74, 0.23, 0.32, TH); frameBox('stageC', 0.0, 0.125, -0.03, 0.76, 0.23, 0.42, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.A = piece(sdRoomA(), 0, 0, false); SX.grounds.push({ P: pc.A, surface: pc.A.g.children[0] });
      pc.B = piece(sdHall(), 0, 0, false); SX.grounds.push({ P: pc.B, surface: pc.B.g.children[0] });
      pc.C = piece(sdCorner(), 0, 0, false); SX.grounds.push({ P: pc.C, surface: pc.C.g.children[0] });
      pc.D = piece(sdParty(), 0, 0, false); SX.grounds.push({ P: pc.D, surface: pc.D.g.children[0] });
      pc.E = piece(sdStudy(), 0, 0, false); SX.grounds.push({ P: pc.E, surface: pc.E.g.children[0] });
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9d6cc }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      SX.scoreTex = {}; SX.wbTex = {};
      SX.board = sdBoard(); SX.board.position.set(-0.075, FLR + 0.15, 0.012); SX.hallW.add(SX.board);
      SX.mirror = sdMirror();
      // 人：Tom（白 T 恤、青绿领口）、Matt（卷发、浅蓝运动衫）、Stephen（浅棕头发、绿运动衫）、Diana（发髻、蓝蝴蝶结、浅橘上衣）、Yuan Lei（马尾、黄外套）、Zhang Yong（眼镜、深蓝衬衫）
      const TOM = { top: 0xf2f0ea, collar: 0x3aa38e, legs: 0x3a4a62, hair: 0x3a2a20, skin: 0xeac6a6 };
      SX.tom = sdPerson(HP, TOM);
      SX.rAlike = sdRefl(HP * 0.99, { ...TOM, hair: 0x5a3e28, skin: 0xe4bc98 });          // 和 Tom 穿得一样、一样的发型（脸不一样：是另一个人）
      SX.rDiff = sdRefl(HP * 1.08, { top: 0xc89a3a, legs: 0x5a4a42, hair: 0x1a1410, skin: 0x8a5a3c, glasses: true, curl: true, fringe: false });          // 不一样的朋友：高个子、卷发、眼镜、芥末黄毛衣，手里拿着一本书
      const SPORT = { shin: null, shoe: 0xf0eee8 };
      SX.matt = sdPerson(HP, { top: 0x8fb8d8, legs: 0x2e3a52, hair: 0x15110e, skin: 0x6e4a33, curl: true, fringe: false, ...SPORT });
      SX.steph = sdPerson(HP * 1.02, { top: GREEN, legs: 0x3a3e46, hair: 0x8a5a34, skin: 0xeac6a6, ...SPORT });
      SX.stephR = sdRefl(HP * 1.02, { top: GREEN, legs: 0x3a3e46, hair: 0x8a5a34, skin: 0xeac6a6, ...SPORT });
      const DIA = { woman: true, top: 0xf4efe4, collar: 0xf0a888, legs: 0xc08a64, skirt: 0x4a5a7a, hair: 0x15110e, skin: 0xc08a64, bun: true, bow: 0x3a8ad0, fringe: false };
      SX.diana = sdPerson(HP * 0.97, DIA);
      SX.dianaR = sdRefl(HP * 0.97, { ...DIA, skin: 0xb48058, hair: 0x2a1c14 });          // 和 Diana 一模一样打扮的女孩
      SX.lei = sdPerson(HP * 1.0, { woman: true, top: 0xe8b040, sleeve: 0xe8b040, legs: 0x3a4a6a, hair: 0x15110e, skin: 0xeac4a0, pony: true, fringe: false, stripe: 0xf4f0e4 });
      SX.yong = sdPerson(HP * 1.03, { top: 0x2e4a6e, legs: 0x5a5e66, hair: 0x15110e, skin: 0xe2bc98, glasses: true });
      SX.crowd = [{ woman: true, top: 0x8ab0a0, legs: 0x4a4e5a, hair: 0x2a1c14, skin: 0xe8c4a2, pony: true, fringe: false }, { top: 0xb87a6a, legs: 0x3a3e48, hair: 0x1a1412, skin: 0xd8ac84 }, { woman: true, top: 0x9a8ac0, legs: 0x5a4a42, hair: 0x5a3a24, skin: 0xf0d0b0, bun: true, fringe: false }, { top: 0x6a8ab8, legs: 0x4a4a52, hair: 0x15110e, skin: 0x8a5a3c, curl: true, fringe: false }].map((o, i) => sdPerson(HP * [0.98, 1.04, 0.96, 1.02][i], o));
      // 道具
      SX.racketM = sdRacket(0x2a3a5a); SX.racketS = sdRacket(0x2a3a5a); SX.racketR = sdRacket(0x2a3a5a);          // 一样的拍子（similar hobbies）
      sdHold(SX.racketM, SX.matt.hand[1], 0, -0.012 * HP, 0.004); sdHold(SX.racketS, SX.steph.hand[1], 0, -0.012 * HP, 0.004); sdHold(SX.racketR, SX.stephR.hand[0], 0, -0.012 * HP, 0.004);
      for (const r of [SX.racketM, SX.racketS, SX.racketR]) r.visible = false;
      SX.shut = sdShuttle();
      { const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3)); SX.trail = new THREE.Line(tg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); sdOff(SX.trail); SX.trail.visible = false; TH.add(SX.trail); SX.trailP = []; }
      SX.diffBook = sdBook(0x6a4a8a, 0.024, 0.017, 0.004); sdHold(SX.diffBook, SX.rDiff.hand[0], 0, -0.018 * HP, 0.006, Math.PI / 2, 0, 0);          // 不一样的朋友手里那本书
      // 读书角的书：Matt 的历史书（红书脊，强调色）一摞，Stephen 的历史书一摞，Stephen 的小说一大摞（颜色各不同）
      SX.histM = []; SX.histS = []; SX.novs = [];
      const HC = [0x8a3a2e, 0x9a4632, 0x7e3428], NC = [0x5a7aa8, 0x7aa07a, 0xd8b850, 0x6a9ab0, 0xb08ab8, 0x9ab070, 0xc88a5a, 0x5a8a8a, 0xa8a0d0, 0xd0a070, 0x7a8ab8];
      const stack = (arr, pos, n, mk) => { const g = new THREE.Group(); g.position.set(pos[0], TAB.y, pos[1]); for (let i = 0; i < n; i++) { const b = mk(i); b.position.y = i * 0.0047; b.rotation.y = (sdRand(i + pos[0] * 100)() - 0.5) * 0.25; b.visible = false; g.add(b); arr.push(b); } pc.C.g.add(g); sdPick(g); return g; };
      SX.histMG = stack(SX.histM, HISTM, 8, (i) => sdBook(HC[i % 3], 0.032, 0.024, 0.0047, LESSON_ACCENT));
      SX.histSG = stack(SX.histS, HISTS, 3, (i) => sdBook(HC[(i + 1) % 3], 0.032, 0.024, 0.0047, LESSON_ACCENT));
      SX.novG = stack(SX.novs, NOVS, 10, (i) => sdBook(NC[i % NC.length], 0.025, 0.018, 0.0042));
      SX.readM = sdBook(0x8a3a2e, 0.028, 0.02, 0.004); SX.readS = sdBook(0x5a7aa8, 0.024, 0.017, 0.004);          // 两人手里在读的书
      SX.giveM = sdBook(0x9a4632, 0.03, 0.022, 0.0045, LESSON_ACCENT); SX.giveS = sdBook(0xd8b850, 0.024, 0.018, 0.0042);          // 换的那两本：Matt 的历史书、Stephen 的小说
      for (const b of [SX.readM, SX.readS, SX.giveM, SX.giveS]) { b.visible = false; TH.add(b); sdPick(b); }
      SX.marker = new THREE.Group(); sdBox(SX.marker, sdInk(M(0x2a3a6a, 0.5)), 0, -0.006, 0, 0.003, 0.014, 0.003); sdHold(SX.marker, SX.diana.hand[1], 0, -0.012 * HP, 0.004); SX.marker.visible = false;
      // 光：最后三个人站着的地方一片暖光；Diana 往前走时脚下一圈暖光
      SX.endPool = glowPool(0.14, 0xffc880, 0); SX.endPool.material.blending = THREE.NormalBlending; SX.endPool.material.needsUpdate = true; TH.add(SX.endPool); SX.endPool.visible = false;
      SX.stepPool = glowPool(0.05, 0xffb070, 0); TH.add(SX.stepPool); SX.stepPool.visible = false;
      // 颜色槽：bal = 发帖的“我”；folk = 朋友；chopin = 这一刻比较的东西（镜子、记分牌、书、白板）
      BA.push(...[SX.tom, SX.matt, SX.diana].flatMap((F) => F.mats));
      FO.push(...[SX.rAlike, SX.rDiff, SX.steph, SX.stephR, SX.lei, SX.yong].flatMap((F) => F.mats));
      CH.push(SX.board.userData.fm, SX.wbM);
      for (const o of [...PIECES.map((P) => P.g), SX.wash, SX.mirror, SX.shut, ...SX.all.map((F) => F.root), SX.readM, SX.readS, SX.giveM, SX.giveS]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看取景框
    };
    const ensurePaper = () => {};
    const sdReset = () => { Object.assign(SX, { lastRead: null, vz: null, mirTo: 0, shutM: null, wallT: -1, wallRate: 0, tick: null, stackTo: { m: 0, s: 0, n: 0 }, wbT: null, endTo: 0, stepTo: 0, swap: null }); };
    const sdPersonReset = (F) => { if (F.refl) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; poseSet(F, {}); F.reflK = 0; F.reflTo = 0; sdOpacity(F, 0); F.pointFn = null; F.pointT = null; F.lookTo = 0; return; } F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.lookTo = 0; F.pk = {}; F.seat = 0; F.seatK = 0; F.fixY = null; F.pointT = null; F.pointFn = null; F.pointI = 1; F.lift = 0; F.sw = null; F.ready = 0; };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) sdPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); sdReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      SX.mirror.visible = false; SX.mirK = 0; sdMirOp(1); for (const r of [SX.racketM, SX.racketS, SX.racketR]) r.visible = false; SX.shut.visible = false; SX.trail.visible = false; SX.marker.visible = false;
      for (const b of [...SX.histM, ...SX.histS, ...SX.novs]) b.visible = false; SX.stackK = { m: 0, s: 0, n: 0 };
      for (const b of [SX.readM, SX.readS, SX.giveM, SX.giveS]) { b.visible = false; TH.add(b); }
      sdSetScore({ a: 15, b: 20 }); sdWb(''); SX.endK = 0; SX.stepK = 0; sdRacketsHome(); SX.pull = null; SX.reSeat = null; SX.headShake = null; Object.assign(SX, { wbT: null, wbWrong: 0, wbFix: 0, wbFixed: 0 }); SX.wrong.visible = false; SX.strike.visible = false; for (const F of SX.all) if (F.refl) F.hx = null;
    };
    const KEEP = { p2: ['A'], p3: ['B'], p4: ['C'], p5: ['D'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const STAY = { p2: [], p3: ['matt', 'steph'], p4: [], p5: [] };
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k])), stay = new Set((fwd ? STAY[key] || [] : []).map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F) || F.refl) continue; if (F.root.visible) sdOut(F, Math.min(0.6, 0.08 * n++)); else sdOut(F); } }
      for (const F of SX.all) if (F.refl) F.reflTo = 0;
      if (!fwd || !['p2', 'p4'].includes(key)) SX.mirTo = 0;
      SX.shutM = null; SX.shut.visible = false; SX.trail.visible = false; SX.wallT = -1; SX.swap = null; SX.vz = null;
      for (const b of [SX.readM, SX.readS, SX.giveM, SX.giveS]) if (b.visible) { if (key === 'p4' && fwd) sdHide(b, 0.1); else { b.visible = false; TH.add(b); } }
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const sdFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = sdFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const sdStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const sdMirOp = (k) => { for (const m of SX.mirror.userData.mats) { const tr = k < 0.999 || m === SX.mirror.userData.glass.material; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = k; if (m !== SX.mirror.userData.glass.material) m.depthWrite = k > 0.999; } };
    const sdMirShow = () => { SX.mirTo = 1; if (!SX.mirror.visible) { SX.mirK = 0; SX.mirror.visible = true; } };
    const sdReflTo = (F, k, x) => { if (x != null && (F.reflK ?? 0) < 0.05) sdReflAt(F, x); F.reflTo = k; if (k > 0) F.root.visible = true; };
    const sdSeat = (F, x, z, face, d = 0) => { const was = F.root.visible && !F.sxPop?.out; sdPut(F, x, z, face, d); F.seat = 1; if (!was) F.seatK = 1; F.seatY = SEAT; };
    // 打羽毛球：挥拍（手沿一条弧线走，拍子跟着手）、羽毛球沿弧线飞
    const SWING = { over: [[0.02, 0.66, -0.1], [0.1, 0.72, 0.05], [0.08, 0.5, 0.22], [0.04, 0.3, 0.16]], fore: [[0.16, 0.42, -0.04], [0.12, 0.44, 0.18], [-0.02, 0.4, 0.2]], back: [[-0.12, 0.42, 0.0], [0.02, 0.46, 0.2], [0.14, 0.42, 0.14]], lunge: [[0.1, 0.4, 0.12], [0.16, 0.12, 0.3], [0.14, 0.12, 0.3]] };
    const sdSwing = (F, kind, dur = 0.45, d = 0) => { F.sw = { kind, t: -d, dur }; F.pointI = 1; poseSet(F, { ...F.pz, point: 1 }); };
    const sdReady = (F, on = 1) => { F.ready = on; if (on) { F.pointI = 1; poseSet(F, { ...F.pz, point: 1 }); } };
    const sdRacketTip = (F) => { const r = F === SX.matt ? SX.racketM : SX.racketS; r.updateMatrixWorld(true); return toTH(r, 0, r.userData.tip.y, 0); };
    const sdFly = (a, b, h, dur, then, d = 0) => { SX.shutM = { a: a.clone(), b: b.clone(), h, dur, t: -d, then }; SX.shut.visible = true; SX.trailP.length = 0; };
    const sdTock = () => { if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.01, n = Math.floor(c.sampleRate * 0.06), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.15)); const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.2; const g = c.createGain(); g.gain.value = 0.09; s.connect(f).connect(g).connect(SND.out); s.start(t0); };          // 拍子击球的一声
    const sdFloorPt = (x, z) => sdV(x, FLR + 0.004, z);
    // 第 1、2、4 段开头：镜子前的屋子
    const sdRoomStart = (F, d = 0) => { rise(SX.pc.A, 0); sdMirShow(); sdPut(F, ...PM, [0.35, 0.6], d); poseSet(F, {}); sdFace(F, MIR.x, MIR.z); setFace(F, 'neutral'); };
    const sdRacketsHome = () => { SX.racketM.userData.mv = SX.racketS.userData.mv = null; sdHold(SX.racketM, SX.matt.hand[1], 0, -0.012 * HP, 0.004); sdHold(SX.racketS, SX.steph.hand[1], 0, -0.012 * HP, 0.004); };

    const PX = {
      p1: {
        anchors: { bal: () => sdTop(SX.tom, 0.03), folk: () => toTH(SX.mirror, 0, MIR.b + MIR.h + 0.03, 0), chopin: () => toTH(SX.mirror, 0, MIR.b + MIR.h + 0.03, 0) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.2); sdRoomStart(SX.tom, 0.3);          // 镜子前：Tom 站在一面落地镜旁边，转头看着镜子；镜子里只有屋子
              look('chopin', () => toTH(SX.mirror, 0, MIR.b + MIR.h / 2, 0), { ang: 0.5, I: 0.6 }); } },
          { at: 4, run: () => { sdReflTo(SX.rAlike, 1, 0); poseSet(SX.tom, { raise: 0.85 }); sdRaiseR(SX.rAlike); setFace(SX.tom, 'smile'); setFace(SX.rAlike, 'smile');          // friends should be alike：镜子里出现一个朋友——和 Tom 穿得一样、发型一样，Tom 抬手，他也抬手
              look('folk', () => toTH(SX.mirror, 0, MIR.b + MIR.h / 2, 0), { ang: 0.35, I: 0.95 }); } },
          { at: 4, run: () => auto2('folk', 'friends should be alike') },
          { at: 8, run: () => { poseSet(SX.tom, {}); sdFree(SX.rAlike); } },
          { at: 14, run: () => { sdReflTo(SX.rAlike, 0); sdReflTo(SX.rDiff, 1, 0); poseSet(SX.rDiff, { hold: 0.7 }); setFace(SX.rDiff, 'smile'); setFace(SX.tom, 'surprise'); poseSet(SX.tom, { back: 0.2 }); } },          // friends should be different：镜子里换成一个完全不一样的朋友（高个子、卷发、眼镜、拿着书）
          { at: 14, run: () => auto2('folk', 'friends should be different') },
          { at: 18, run: () => { const F = SX.tom; sdTurn(F, CAMV[0], CAMV[1]); F.lookTo = 0; poseSet(F, { ask: 0.9 }); setFace(F, 'listen'); look('bal', () => sdMid(SX.tom), { ang: 0.35, I: 0.9 }); } },          // What do you think?：Tom 转过来问我们
          { at: 18, run: () => auto2('bal', 'What do you think?') },
          { at: 25, run: () => { SX.rDiff.hx = 0.025; sdReflTo(SX.rAlike, 1, -0.025); poseSet(SX.tom, { ask: 0.6 }); sdFace(SX.tom, MIR.x, MIR.z, 0.7); look('folk', () => toTH(SX.mirror, 0, MIR.b + MIR.h / 2, 0), { ang: 0.4, I: 0.9 }); } },          // similar：镜子里又是那个相像的朋友
          { at: 25, run: () => auto2('folk', 'similar or different') },
        ],
        tableau: Array(3).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => sdTop(SX.matt, 0.03), folk: () => (SX.steph.root.visible ? sdTop(SX.steph, 0.03) : toTH(SX.mirror, 0, MIR.b + MIR.h + 0.03, 0)), chopin: () => (SX.pc.B.to > 0 ? toTH(SX.board, 0, 0.07, 0.01) : toTH(SX.mirror, 0, MIR.b + MIR.h + 0.03, 0)) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.2); const F = SX.matt; sdRoomStart(F, 0.35); sdRacketsHome(); SX.racketM.visible = true; SX.racketR.visible = true;          // 镜子前换成 Matt，手里拿着羽毛球拍；镜子里是 Stephen，也拿着一样的拍子
              sdReflTo(SX.stephR, 1, 0); setFace(SX.stephR, 'smile'); setFace(F, 'smile'); poseSet(F, { hold: 0.3 }); poseSet(SX.stephR, { hold: 0.3 }); look('bal', () => sdMid(SX.matt), { ang: 0.4, I: 0.8 }); } },
          { at: 4, run: () => { poseSet(SX.matt, { raise: 0.9 }); sdRaiseR(SX.stephR); look('folk', () => toTH(SX.mirror, 0, MIR.b + MIR.h / 2, 0), { ang: 0.35, I: 0.95 }); } },          // a good friend is like a mirror：Matt 抬起拍子，镜子里的 Stephen 也抬起拍子
          { at: 6, run: () => auto2('chopin', 'like a mirror') },
          { at: 9, run: () => { poseSet(SX.matt, { hold: 0.3 }); sdFree(SX.stephR); poseSet(SX.stephR, { hold: 0.3 }); } },
          { at: 13, run: () => { sdReflTo(SX.stephR, 0); const S2 = SX.steph; SX.racketS.visible = true; const mp = toTH(SX.mirror, 0.075, 0, -0.03); sdPut(S2, mp.x, mp.z, [PM[0], PM[1]], 0); poseSet(S2, {}); setFace(S2, 'smile'); sdGo(S2, [[mp.x - 0.01, mp.z + 0.06], [0.0, 0.01]], 1.0, 0.1, { face: [PM[0], PM[1] + 0.1] });          // by knowing their friends：Stephen 从镜子后面走出来，站到 Matt 旁边
              look('folk', () => sdMid(SX.steph), { ang: 0.4, I: 0.9 }); } },
          { at: 17, run: () => { const F = SX.matt; sdTurn(F, 0.0, 0.01); F.lookTo = 0; poseSet(F, { hold: 0.3 }); } },
          { at: 19, run: () => { const S2 = SX.steph; poseSet(S2, { wave: 0.9 }); setFace(S2, 'joy'); look('folk', () => sdMid(SX.steph), { ang: 0.3, I: 1.0 }); } },          // My friend, Stephen：他挥挥手
          { at: 19, run: () => auto2('folk', 'Stephen') },
          { at: 24, run: () => { const F = SX.matt, S2 = SX.steph; poseSet(S2, {}); setFace(S2, 'smile'); setFace(F, 'smile'); sdGo(F, [[-0.13, 0.02], [-0.21, 0.0]], 1.3, 0, { face: CAMV }); sdGo(S2, [[-0.06, 0.03], [-0.13, 0.01]], 1.3, 0.05, { face: CAMV });          // hang out together：两人并肩走
              look('bal', () => sdCenter([F, S2]), { ang: 0.6, I: 0.8 }); } },
          { at: 26, run: () => auto2('bal', 'hang out together') },
          { at: 32, run: () => { for (const F of [SX.matt, SX.steph]) { poseSet(F, { raise: 0.9 }); setFace(F, 'joy'); } look('chopin', () => sdCenter([SX.matt, SX.steph], 0.02), { ang: 0.5, I: 0.95 }); } },          // similar hobbies：两人同时举起一模一样的拍子
          { at: 36, run: () => { const pc = SX.pc; SX.mirTo = 0; rise(pc.B, 0.0); sink(pc.A, 0.25); for (const F of [SX.matt, SX.steph]) poseSet(F, { hold: 0.3 }); mood('day', 1.0); sdSetScore({ a: 15, b: 20 });          // For example, we both love sport：镜子前的屋子沉下去，羽毛球馆从书页上升起来，两人各自走到网两边
              sdGo(SX.matt, [MH], 1.3, 0.5, { face: SH }); sdGo(SX.steph, [[-0.02, 0.02], [0.1, -0.06], SH], 1.9, 0.5, { face: MH });
              look('bal', () => sdV(0, 0.08, 0), { ang: 1.2, I: 0.6 }); } },
          { at: 40, run: () => { for (const F of [SX.matt, SX.steph]) { sdReady(F, 1); setFace(F, 'focus'); } } },
          { at: 42, run: () => { const F = SX.matt; sdSwing(F, 'fore', 0.4); sdTock(); sdFly(sdRacketTip(F), sdRel(SX.steph, 0.05, 0.95, 0.12), 0.12, 1.1, null, 0.12); look('folk', () => sdMid(SX.steph), { ang: 0.4, I: 0.95 }); } },          // He plays badminton：Matt 回一个高球过网
          { at: 45, run: () => { const F = SX.steph; F.liftTo = 0.012; sdSwing(F, 'over', 0.36); sdTock(); const land = sdFloorPt(...cw(-0.27, 0.035)); sdFly(sdRacketTip(F), land, 0.0, 0.32, () => { SX.shutM = { rest: land }; }, 0.12);          // better than I do：Stephen 跳起来一记扣杀，球直直砸在 Matt 这边
              const M2 = SX.matt; sdSwing(M2, 'lunge', 0.5, 0.25); setFace(M2, 'surprise'); look('folk', () => sdMid(SX.steph), { ang: 0.45, I: 1.0 }); } },
          { at: 45, run: () => auto2('folk', 'better than I do') },
          { at: 47, run: () => { SX.steph.liftTo = 0; sdSetScore({ a: 15, b: 21, hl: 'b' }); look('chopin', () => toTH(SX.board, 0, 0, 0.02), { ang: 0.35, I: 0.9 }); } },          // 记分牌：Stephen 21
          { at: 52, run: () => { sdSetScore({ a: 15, b: 21, hl: 'b', rows: [[13, 21]] }); setFace(SX.matt, 'sad'); const F = SX.steph; F.ready = 0; F.sw = null; poseSet(F, { cheer: 0.8 }); setFace(F, 'joy'); } },          // always wins our matches：记分牌下面一场一场排出来，每一场都是他 21（从 wins 起排，点 do, 停住时还看不到后面的话）
          { at: 52, run: () => auto2('chopin', 'always wins') },
          { at: 53, run: () => { sdSetScore({ a: 15, b: 21, hl: 'b', rows: [[13, 21], [17, 21]] }); } },
          { at: 54, run: () => { sdSetScore({ a: 15, b: 21, hl: 'b', rows: [[13, 21], [17, 21], [15, 21]] }); look('chopin', () => toTH(SX.board, 0, -0.03, 0.02), { ang: 0.35, I: 1.0 }); } },
          { at: 55, run: () => { const F = SX.matt; F.ready = 0; F.sw = null; poseSet(F, {}); setFace(F, 'focus'); SX.shutM = null; SX.shut.visible = false; sdGo(F, [[-0.22, -0.08], PRAC], 0.9, 0, { face: cw(-0.25, -0.5) }); const S2 = SX.steph; poseSet(S2, { hold: 0.3 }); setFace(S2, 'smile'); sdTurn(S2, PRAC[0], PRAC[1]);          // Because of that, I try harder：Matt 走到墙边，一个人对着墙练
              look('bal', () => sdMid(SX.matt), { ang: 0.45, I: 0.9 }); } },
          { at: 58, run: () => { SX.wallT = 0; SX.wallRate = 1; sdReady(SX.matt, 1); } },
          { at: 59, run: () => auto2('bal', 'try harder') },
          { at: 60, run: () => { SX.wallRate = 1.6; poseSet(SX.matt, { ...SX.matt.pz, lean: 0.4 }); setFace(SX.matt, 'focus'); } },          // harder：越打越快、身子压低
          { at: 64, run: () => { SX.wallT = -1; SX.shutM = null; SX.shut.visible = false; const F = SX.matt; F.sw = null; sdGo(F, [[-0.22, -0.08], MH], 0.75, 0, { face: SH }); const S2 = SX.steph; sdReady(S2, 1); setFace(S2, 'focus'); sdTurn(S2, MH[0], MH[1]); } },          // and now：回到场上
          { at: 66, run: () => { const S2 = SX.steph; sdSwing(S2, 'over', 0.36); sdTock(); const F = SX.matt; sdReady(F, 1); setFace(F, 'focus'); const land = sdRel(F, 0.05, 0.52, 0.2); sdFly(sdRacketTip(S2), land, 0.01, 0.34, () => { sdSwing(F, 'fore', 0.36); sdTock(); sdFly(sdRacketTip(F), sdRel(S2, 0.0, 0.9, 0.1), 0.14, 0.8, null); }, 0.1);          // I’m getting better：Stephen 扣杀，这一次 Matt 接住了，回过网去
              look('bal', () => sdMid(SX.matt), { ang: 0.45, I: 0.95 }); } },
          { at: 67, run: () => { SX.tick = { a: 15, to: 20, t: 0 }; look('chopin', () => toTH(SX.board, 0, 0, 0.02), { ang: 0.35, I: 0.9 }); } },          // getting better：记分牌上的比分差一分一分缩小
          { at: 67, run: () => auto2('bal', 'getting better') },
          { at: 69, run: () => { setFace(SX.matt, 'joy'); } },
        ],
        tableau: Array(7).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => sdTop(SX.matt, 0.03), folk: () => sdTop(SX.steph, 0.03), chopin: () => sdV(0.0, TAB.y + 0.08, TAB.z) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('gold', 1.0); const pc = SX.pc, fromB = SX.prev === 'p2' && SX.fwd && up(pc.B);          // 读书角：球馆沉下去，读书角升起来；两人拿着拍子走到桌子两边
              if (fromB) sink(pc.B, 0.3); rise(pc.C, fromB ? 0.15 : 0); sdRacketsHome(); const F = SX.matt, S2 = SX.steph; SX.racketM.visible = SX.racketS.visible = true; for (const b of [SX.readM, SX.readS, SX.giveM, SX.giveS]) { b.visible = false; TH.add(b); } F.ready = S2.ready = 0; F.sw = S2.sw = null; F.liftTo = S2.liftTo = 0;
              if (!fromB) { sdPut(F, -0.22, 0.04, CAMV, 0.3); sdPut(S2, 0.22, 0.04, CAMV, 0.35); } poseSet(F, { hold: 0.3 }); poseSet(S2, { hold: 0.3 }); setFace(F, 'smile'); setFace(S2, 'smile');
              sdGo(F, [[-CHX - 0.01, TAB.z + 0.06], [-CHX, TAB.z + 0.005]], 1.2, fromB ? 0.4 : 0.6, { face: [0, TAB.z + 0.02] }); sdGo(S2, [[CHX + 0.01, TAB.z + 0.06], [CHX, TAB.z + 0.005]], 1.2, fromB ? 0.4 : 0.6, { face: [0, TAB.z + 0.02] });
              look('bal', () => sdV(0, 0.08, TAB.z), { ang: 1.0, I: 0.6 }); } },
          { at: 4, run: () => { for (const [F, s] of [[SX.matt, -1], [SX.steph, 1]]) { sdSeat(F, s * CHX, TAB.z + 0.005, [0, TAB.z + 0.02]); } look('bal', () => sdV(0, 0.1, TAB.z), { ang: 0.9, I: 0.7 }); } },          // similar：两人一起坐下，隔着桌子像镜子里的一对
          { at: 8, run: () => { for (const F of [SX.matt, SX.steph]) { poseSet(F, { hold: 0.7, lean: 0.3 }); setFace(F, 'focus'); } look('bal', () => sdV(0, 0.1, TAB.z), { ang: 0.85, I: 0.85 }); } },          // as serious as me：两人同一副认真的样子，平平地对着
          { at: 10, run: () => auto2('folk', 'as serious as me') },
          { at: 17, run: () => { for (const [F, r, s] of [[SX.matt, SX.racketM, -1], [SX.steph, SX.racketS, 1]]) { const tg = SX.pc.C.g; tg.updateMatrixWorld(true); r.updateMatrixWorld(true); tg.attach(r); r.userData.mv = { p0: r.position.clone(), q0: r.quaternion.clone(), p1: new V3(s * 0.1836, FLR + 0.004, TAB.z + 0.005), q1: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, -s * 0.3)), t: 0 }; } } },          // aren’t playing sport：拍子靠到椅子背上（柄脚落在椅子外侧的地上，拍头顶着椅背外面，朝椅子这边斜）
          { at: 21, run: () => { for (const [F, b] of [[SX.matt, SX.readM], [SX.steph, SX.readS]]) { b.visible = true; b.scale.setScalar(1); sdHold(b, F.hand[0], 0, -0.02 * HP, 0.004, Math.PI / 2, 0, 0); poseSet(F, { hold: 0.9, lean: 0.15 }); setFace(F, 'smile'); } } },          // enjoy reading together：两人各自翻开书
          { at: 21, run: () => auto2('bal', 'enjoy reading together') },
          { at: 24, run: () => { SX.stackTo.m = 8; look('chopin', () => sdV(HISTM[0], TAB.y + 0.04, HISTM[1]), { ang: 0.3, I: 1.0 }); } },          // I read more history books：Matt 这边的历史书一本本摞高
          { at: 25, run: () => auto2('chopin', 'more history books') },
          { at: 28, run: () => { SX.stackTo.s = 3; look('chopin', () => sdV((HISTM[0] + HISTS[0]) / 2, TAB.y + 0.03, HISTM[1]), { ang: 0.5, I: 1.0 }); } },          // than he does：Stephen 那边的历史书只有矮矮一摞
          { at: 34, run: () => { SX.stackTo.n = 10; look('folk', () => sdV(NOVS[0], TAB.y + 0.04, NOVS[1]), { ang: 0.35, I: 1.0 }); } },          // he reads a lot of novels：他那边的小说一大摞
          { at: 35, run: () => auto2('folk', 'a lot of novels') },
          { at: 38, run: () => { for (const b of [SX.readM, SX.readS]) sdHide(b, 0); for (const [F, x] of [[SX.matt, -0.034], [SX.steph, 0.034]]) { F.seat = 0; poseSet(F, {}); setFace(F, 'smile'); sdGo(F, [[x * 3, TAB.z + 0.07], [x, TAB.z + 0.07]], 0.7, 0, { face: [-x, TAB.z + 0.07] }); } } },          // We often share：两人站起来，走到桌子前面碰头
          { at: 40, run: () => { SX.swap = { t: -0.15 }; look('bal', () => sdV(0, TAB.y + 0.04, TAB.z), { ang: 0.6, I: 0.9 }); } },          // share interesting books with each other：两人隔着桌子换书（各自递出一本，手在桌子中间接上）
          { at: 40, run: () => auto2('bal', 'share … with each other') },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => sdTop(SX.diana, 0.03), folk: () => (SX.lei.root.visible ? sdTop(SX.lei, 0.03) : toTH(SX.mirror, 0, MIR.b + MIR.h + 0.03, 0)), chopin: () => sdCenter(SX.crowd, 0.02) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.2); const pc = SX.pc, fromC = SX.prev === 'p3' && SX.fwd && up(pc.C);          // 又是镜子前：Diana 站在镜子旁边，镜子里是一个和她打扮得一模一样的女孩
              if (fromC) sink(pc.C, 0.3); rise(pc.A, 0); sdMirShow(); SX.mirK = 1; SX.mirror.visible = true; const F = SX.diana; sdPut(F, ...PM, [0.35, 0.6], fromC ? 0.3 : 0.2); poseSet(F, {}); sdFace(F, MIR.x, MIR.z); setFace(F, 'neutral'); sdReflTo(SX.dianaR, 1, 0); SX.dianaR.reflK = 1; setFace(SX.dianaR, 'neutral');
              look('bal', () => sdMid(SX.diana), { ang: 0.45, I: 0.8 }); } },
          { at: 2, run: () => { const F = SX.diana; F.lookTo = 0; sdTurn(F, -0.2, 0.6); SX.headShake = 0; setFace(F, 'neutral'); SX.mirTo = 0; sdReflTo(SX.dianaR, 0); } },          // I don’t agree：她摇摇头，从镜子前转开；镜子淡出
          { at: 1, run: () => auto2('bal', 'I don’t agree') },
          { at: 4, run: () => { const F = SX.diana; sdGo(F, [[-0.04, 0.02]], 0.6, 0, { face: CAMV }); } },
          { at: 5, run: () => { const L = SX.lei, Y = SX.yong; sdPut(L, -0.3, 0.02, [1, 0], 0); sdPut(Y, 0.26, -0.04, [-1, 0], 0.1); setFace(L, 'joy'); setFace(Y, 'neutral'); sdGo(L, [[-0.13, 0.03]], 0.9, 0.1, { face: [-0.04, 0.03] }); sdGo(Y, [[0.06, 0.0]], 0.9, 0.15, { face: [-0.04, 0.02] });          // friends who are different：两个和她不一样的朋友走过来（马尾、黄外套的 Yuan Lei，戴眼镜的 Zhang Yong）
              look('folk', () => sdCenter([SX.lei, SX.yong]), { ang: 1.0, I: 0.7 }); } },
          { at: 5, run: () => auto2('folk', 'friends who are different') },
          { at: 9, run: () => { const F = SX.diana; setFace(F, 'smile'); poseSet(F, { up: 0.3 }); look('bal', () => sdMid(SX.diana), { ang: 0.4, I: 0.9 }); } },          // make me better：她抬起头，笑了
          { at: 16, run: () => { const F = SX.diana, L = SX.lei, Y = SX.yong; sdTurn(F, 0.0, -0.06); sdTurn(L, -0.04, 0.02); sdTurn(Y, -0.04, 0.02); for (const Q of [F, L, Y]) { poseSet(Q, { bow: 0.3 }); setFace(Q, 'smile'); } look('bal', () => sdCenter([F, L, Y]), { ang: 0.8, I: 0.8 }); } },          // respect each other’s differences：三个人互相点头
          { at: 20, run: () => { for (const Q of [SX.diana, SX.lei, SX.yong]) poseSet(Q, {}); poseSet(SX.lei, { talk: 0.8 }); setFace(SX.lei, 'joy'); } },          // learn from each other：你说我听，轮着说
          { at: 22, run: () => { poseSet(SX.lei, {}); poseSet(SX.yong, { talk: 0.8 }); setFace(SX.diana, 'listen'); } },
          { at: 25, run: () => { const pc = SX.pc; rise(pc.D, 0.0); sink(pc.A, 0.3); mood('gold', 1.0); sdOut(SX.yong, 0.0); poseSet(SX.yong, {});          // For example：迎新会——屋子沉下去，礼堂升起来；新同学围成一圈
              SX.crowd.forEach((Q, i) => { sdPut(Q, ...CROWD[i], LEIC, 0.3 + 0.1 * i); poseSet(Q, {}); setFace(Q, 'smile'); });
              const L = SX.lei; poseSet(L, {}); sdGo(L, [[0.0, -0.02], LEIC], 1.0, 0.3, { face: [0.15, -0.05] });
              const F = SX.diana; poseSet(F, {}); sdGo(F, [[-0.12, -0.04], DSHY], 1.1, 0.2, { face: [0.1, -0.06] }); look('folk', () => sdCenter(SX.crowd), { ang: 1.0, I: 0.6 }); } },
          { at: 29, run: () => { const F = SX.diana; poseSet(F, { hold: 0.6, bow: 0.35 }); setFace(F, 'neutral'); F.lookTo = -0.5; look('bal', () => sdMid(SX.diana), { ang: 0.35, I: 0.95 }); } },          // I am kind of shy：她躲在盆栽后面，手攥在一起，低着头
          { at: 29, run: () => auto2('bal', 'kind of shy') },
          { at: 36, run: () => { const L = SX.lei; poseSet(L, { wave: 1 }); setFace(L, 'joy'); look('folk', () => sdMid(SX.lei), { ang: 0.35, I: 1.0 }); } },          // Yuan Lei, is outgoing：她在人群中间，大大地挥手
          { at: 39, run: () => auto2('folk', 'outgoing') },
          { at: 41, run: () => { const L = SX.lei; poseSet(L, { talk: 0.9, back: 0.15 }); setFace(L, 'joy'); } },          // She has a great sense of humour：她说了句什么
          { at: 46, run: () => { SX.crowd.forEach((Q, i) => { setFace(Q, 'joy'); poseSet(Q, { back: 0.5, clap: i % 2 ? 0.6 : 0 }); }); look('folk', () => sdCenter([SX.lei, ...SX.crowd]), { ang: 0.9, I: 0.75 }); } },          // humour：大家都笑了
          { at: 44, run: () => auto2('folk', 'a great sense of humour') },
          { at: 48, run: () => { const L = SX.lei; poseSet(L, {}); for (const Q of SX.crowd) poseSet(Q, {}); const F = SX.diana; sdGo(L, [[-0.05, -0.1], [-0.14, -0.14]], 0.8, 0, { face: [DSHY[0], DSHY[1]], then: () => sdHandHold() }); look('folk', () => sdMid(SX.lei), { ang: 0.4, I: 0.95 }); } },          // Thanks to her：Yuan Lei 走回来，拉起她的手
          { at: 51, run: () => { SX.pull = { t: 0 }; look('bal', () => sdMid(SX.diana), { ang: 0.45, I: 1.0 }); } },          // I am becoming more outgoing：一步、一步，被拉着走到人群前面
          { at: 53, run: () => auto2('bal', 'more outgoing') },
          { at: 56, run: () => { sdHandFree(); const L = SX.lei; sdGo(L, [[0.03, -0.13]], 0.6, 0, { face: [0.08, -0.03] }); setFace(L, 'joy'); const Q = SX.crowd[2]; sdGo(Q, [[0.125, -0.02]], 0.7, 0, { face: [0.06, -0.06] }); setFace(Q, 'smile'); } },
          { at: 59, run: () => { const F = SX.diana, Q = SX.crowd[2]; sdHandFree(); sdTurn(F, Q.root.position.x, Q.root.position.z); sdTurn(Q, F.root.position.x, F.root.position.z); const m = () => sdV((F.root.position.x + Q.root.position.x) / 2, FLR + 0.052, (F.root.position.z + Q.root.position.z) / 2); sdGrip(F, m, 1); sdGrip(Q, m, 0); setFace(F, 'joy'); setFace(Q, 'joy');          // meeting new people：她和一位新同学握手
              for (const P2 of [SX.lei, ...SX.crowd]) if (P2 !== Q) setFace(P2, 'smile'); look('chopin', () => sdCenter([F, Q]), { ang: 0.5, I: 0.95 }); } },
          { at: 59, run: () => auto2('chopin', 'meeting new people') },
        ],
        tableau: Array(7).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => sdTop(SX.diana, 0.03), folk: () => sdTop(SX.yong, 0.03), chopin: () => WBPT(0.5, 0.0).add(sdV(0, 0.03, 0)) },
        beats: [
          { at: 0, run: () => { sdStart(); sdReset(); mood('day', 1.2); const pc = SX.pc, fromD = SX.prev === 'p4' && SX.fwd && up(pc.D);          // 做功课的桌边：礼堂沉下去，书房升起来；Diana 和 Zhang Yong 并排坐着做功课
              if (fromD) sink(pc.D, 0.3); rise(pc.E, fromD ? 0.15 : 0); sdHandFree(); sdWb(''); Object.assign(SX, { wbT: null, wbWrong: 0, wbFix: 0, wbFixed: 0 }); SX.wrong.visible = false; SX.strike.visible = false; SX.marker.visible = false;
              const Y = SX.yong;
              SX.reSeat = { t: 0, d: fromD ? 0.55 : 0.05 }; sdSeat(Y, ...DSEAT[0], [DSEAT[0][0], 1], 0.45); poseSet(Y, { hold: 0.35 }); setFace(Y, 'focus');
              look('folk', () => sdV(-0.1, 0.1, -0.12), { ang: 0.9, I: 0.6 }); } },
          { at: 4, run: () => { const Y = SX.yong; Y.seat = 0; poseSet(Y, {}); setFace(Y, 'smile'); sdFace(Y, DSEAT[1][0], DSEAT[1][1] + 0.1, 0.6); look('folk', () => sdMid(SX.yong), { ang: 0.35, I: 0.95 }); } },          // Zhang Yong
          { at: 6, run: () => { const Y = SX.yong; poseSet(Y, { talk: 0.9 }); setFace(Y, 'neutral'); sdFace(SX.diana, DSEAT[0][0], DSEAT[0][1]); setFace(SX.diana, 'listen'); sdFace(Y, DSEAT[1][0], DSEAT[1][1] + 0.1, 0.8); } },          // He is not afraid to give his opinion：他直直地说出自己的看法
          { at: 9, run: () => auto2('folk', 'not afraid to give his opinion') },
          { at: 15, run: () => { const F = SX.diana, Y = SX.yong; poseSet(Y, { hold: 0.5 }); Y.lookTo = 0; F.seat = 0; F.lookTo = 0; poseSet(F, {}); sdGo(F, [[0.0, -0.15], [0.055, -0.075]], 0.8, 0, { face: [WB.x, WB.z], then: (Q) => { SX.marker.visible = true; SX.wbT = 0; } }); look('bal', () => sdMid(SX.diana), { ang: 0.4, I: 0.85 }); } },          // especially when：她走到小白板前，写一道算式
          { at: 20, run: () => { const Y = SX.yong; Y.seat = 0; poseSet(Y, {}); Y.lookTo = 0; setFace(Y, 'focus'); sdGo(Y, [[-0.145, -0.19], [0.0, -0.19], [0.075, -0.02]], 1.0, 0, { face: [WB.x, WB.z], then: (Q) => { sdGrip(Q, () => WBPT(WB32.u, 0.42), 1); poseSet(Q, { point: 1, talk: 0.6 }); } }); SX.wbWrong = 1; const F = SX.diana; sdFree(F); SX.marker.visible = false; sdGo(F, [[0.0, -0.065]], 0.5, 0, { face: [WB.x, WB.z] }); look('chopin', () => WBPT(WB32.u, 0.42), { ang: 0.3, I: 1.0 }); } },          // making a mistake：15 + 27 写成了 32；Zhang Yong 站起来，手直直地指着那个错数
          { at: 20, run: () => auto2('chopin', 'making a mistake') },
          { at: 23, run: () => { const F = SX.diana; poseSet(F, { think: 1 }); setFace(F, 'listen'); F.lookTo = -0.6; look('bal', () => sdMid(SX.diana), { ang: 0.4, I: 0.95 }); } },          // I am less straightforward than he is：她没有马上说话，托着下巴，眼睛看到一边
          { at: 25, run: () => auto2('bal', 'less straightforward than he is') },
          { at: 30, run: () => { const F = SX.diana; F.lookTo = 0; sdFace(F, SX.yong.root.position.x, SX.yong.root.position.z, 0.6); poseSet(F, {}); setFace(F, 'smile'); const Y = SX.yong; sdFree(Y); poseSet(Y, {}); setFace(Y, 'smile'); sdGo(F, [[0.055, -0.075]], 0.4, 0, { face: [WB.x, WB.z], then: (Q) => { SX.marker.visible = true; sdGrip(Q, () => WBPT(WB32.u, 0.72), 1); SX.wbFix = 1; } });          // but I am glad：她笑了，把 32 改成 42
              const L = SX.lei; sdPut(L, -0.34, 0.04, [1, 0], 0); setFace(L, 'joy'); sdGo(L, [[-0.09, 0.0]], 1.2, 0.1, { face: CAMV }); } },
          { at: 33, run: () => { const F = SX.diana, Y = SX.yong; SX.marker.visible = false; sdGo(F, [[0.0, 0.005]], 0.9, 0, { face: CAMV }); sdGo(Y, [[0.09, 0.0]], 0.9, 0.05, { face: CAMV }); SX.endTo = 1; setFace(F, 'joy'); look('bal', () => sdCenter([SX.lei, SX.diana, SX.yong]), { ang: 0.7, I: 0.9 }); } },          // glad to have an honest friend：三个各不相同的人并肩站着
          { at: 36, run: () => auto2('folk', 'an honest friend') },
        ],
        tableau: Array(3).fill(() => {}),
      },
    };
    // Yuan Lei 拉着 Diana 的手：两只手伸到两人中间同一点；往前走时这一点跟着走
    const sdHandPt = () => { const F = SX.diana, L = SX.lei, a = toTH(F.root, -0.06 * F.H, 0.42 * F.H, 0.02 * F.H), b = toTH(L.root, 0.06 * L.H, 0.42 * L.H, 0.02 * L.H); return a.add(b).multiplyScalar(0.5); };
    const sdHandHold = () => { const F = SX.diana, L = SX.lei; sdGrip(F, sdHandPt, 0); sdGrip(L, sdHandPt, 1); F.lookTo = 0; setFace(F, 'smile'); setFace(L, 'joy'); };
    const sdHandFree = () => { for (const F of [SX.diana, SX.lei]) { if (F.pointFn) sdFree(F); } SX.pull = null; };
    const LESSON_VIZ = (name) => { SX.vz = name || null; if (name === 'yong') { SX.yzCol = WC.col; ACT.folk.dimTo = 0; } };          // 点 Zhang Yong 这个名字：人染成词性颜色，他自己不退暗（别的槽照常退暗）
    const sdTickPerson = (F, t, dt) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      // 挥拍：手沿弧线走；不挥的时候拍子端在身前
      if (F.sw) { const w = F.sw; w.t += dt; const k = clamp01(w.t / w.dur), P = SWING[w.kind], n = P.length - 1, u = k * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, a = P[i], b = P[i + 1];
        F.pointT = sdRel(F, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f); if (w.t >= w.dur + 0.15) F.sw = null; }
      else if (F.ready) F.pointT = sdRel(F, 0.1, 0.5, 0.16);
      else if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : sdH(F.root.position.x, F.root.position.z);
      if (F.refl) { F.baseY = 0; F.root.position.x = 0; F.root.position.z = 0; }
      poseTick(F, t, dt, 5);
      const H = F.H;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = F.seatY * Math.max(0.2, Math.min(1, sdH(F.root.position.x, F.root.position.z) / FLR)) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      F.lift = damp(F.lift ?? 0, F.liftTo ?? 0, 9, dt); F.root.position.y += F.lift;
    };
    const sdShutTick = (dt) => {
      const w = SX.shutM, s = SX.shut; if (!w) { if (!SX.shut.visible) SX.trail.visible = false; return; }
      if (w.rest) { s.position.copy(w.rest); s.rotation.set(-Math.PI / 2, 0, 0); s.visible = true; SX.trail.visible = false; return; }
      w.t += dt; if (w.t < 0) return; const k = clamp01(w.t / w.dur), p = sdV(0, 0, 0).lerpVectors(w.a, w.b, k); p.y += w.h * 4 * k * (1 - k);
      const k2 = clamp01(k + 0.02), q = sdV(0, 0, 0).lerpVectors(w.a, w.b, k2); q.y += w.h * 4 * k2 * (1 - k2); s.position.copy(p); if (q.distanceToSquared(p) > 1e-10) s.lookAt(TH.localToWorld(q.clone()));
      s.visible = true; SX.trailP.unshift(p.clone()); if (SX.trailP.length > 8) SX.trailP.length = 8; const a = SX.trail.geometry.attributes.position; for (let i = 0; i < 24; i++) { const v = SX.trailP[Math.min(i >> 1, SX.trailP.length - 1)]; a.setXYZ(i, v.x, v.y, v.z); } a.needsUpdate = true; SX.trail.visible = true;
      if (k >= 1) { SX.shutM = null; if (w.then) w.then(); else { s.visible = false; SX.trail.visible = false; } }
    };
    const sxUpdate = (t, dt, dtR) => {
      { SX.yzK = damp(SX.yzK ?? 0, SX.vz === 'yong' ? 1 : 0, 8, dtR); const k = SX.yzK > 0.002 ? SX.yzK : 0;
        if (k || SX.yzDirty) { SX.yzDirty = k > 0; const c = C(SX.yzCol || '#4a90e2'); for (const m of SX.yong.mats) { if (m === SX.yong.faceM) continue; m.userData.vb ??= m.userData.base.clone(); m.userData.base.copy(m.userData.vb).lerp(c, 0.7 * k); } } }          // 染的是人本身的材质（槽里的材质每帧从 base 重设颜色：改 base）
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const q of SX.grounds) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const r of [SX.racketM, SX.racketS]) { const w = r.userData.mv; if (!w) continue; w.t = Math.min(1, w.t + dt / 0.5); const e = ease(w.t); r.position.lerpVectors(w.p0, w.p1, e); r.position.y += Math.sin(Math.PI * w.t) * 0.015; r.quaternion.slerpQuaternions(w.q0, w.q1, e); if (w.t >= 1) r.userData.mv = null; }          // 拍子从手里放到椅子边：半秒里挪过去，不一帧跳过去
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; o.scale.setScalar(1); SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = sdH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * 8, 0.8); }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) sdTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible) { if (!F.walking) sdTickPerson(F, t, dt); else { const y = F.root.position.y; poseTick(F, t, dt, 5); F.root.position.y = y; if (F.pointFn) F.pointT = F.pointFn(); } }
      for (const [P, os] of [[SX.pc.A, [SX.winPoolA]], [SX.pc.B, SX.hallPools], [SX.pc.C, [SX.lampPool, SX.lampHalo]], [SX.pc.D, [SX.partyPool, ...SX.bulbs]]]) { const on = P.t > 0.85 && P.to > 0; for (const o of os) o.visible = on; }          // 地还没铺好、正在收的时候，地上的光斑不留着（不然会剩一块飘着的亮片）
      // ── 镜子：出现、淡出；镜子里的人淡入淡出（像镜子里的像慢慢变）
      { const k0 = SX.mirK ?? 0; SX.mirK = damp(k0, SX.mirTo, SX.mirTo ? 2.2 : 1.3, dtR); if (Math.abs(SX.mirK - k0) > 0.0005 || SX.mirOpDirty) { sdMirOp(SX.mirK); SX.mirOpDirty = SX.mirK < 0.999 && SX.mirK > 0.001; } SX.mirror.visible = SX.mirK > 0.004 && (SX.pc.A.g.visible); if (SX.mirror.visible) SX.mirror.scale.y = Math.min(1, SX.pc.A.t * 1.2 + 0.001); }
      for (const F of SX.all) if (F.refl) { const k0 = F.reflK ?? 0; F.reflK = damp(k0, F.reflTo ?? 0, 3.2, dtR); if (F.hx != null) { F.hold.position.x = damp(F.hold.position.x, F.hx, 4, dtR); if (Math.abs(F.hold.position.x - F.hx) < 1e-4) F.hx = null; } const k = F.reflK * (SX.mirK ?? 0); if (Math.abs(k - (F.reflE ?? -1)) > 0.003) { F.reflE = k; sdOpacity(F, Math.min(1, k * 0.92)); } F.root.visible = k > 0.01; }
      if (SX.headShake != null) { SX.headShake += dt; SX.diana.lookTo = 0.35 * Math.sin(SX.headShake * 14) * Math.max(0, 1 - SX.headShake / 0.7); if (SX.headShake > 0.7) { SX.headShake = null; SX.diana.lookTo = 0; } }
      // ── 球馆：羽毛球飞；对墙练（球在拍子和墙之间来回，越来越快）；记分牌一分一分往上跳
      if (SX.pc.B.g.visible) {
        if (SX.wallT >= 0 && SX.matt.root.visible && !SX.matt.walking) { const F = SX.matt; SX.wallT += dt * SX.wallRate; const per = 0.5, ph = (SX.wallT % per) / per, wallP = sdV(PRACW[0], FLR + 0.11, PRACW[1]), hand = sdRel(F, 0.1, 0.55, 0.22);
          const out = ph < 0.5, k = out ? ph * 2 : (ph - 0.5) * 2; const p = out ? sdV(0, 0, 0).lerpVectors(hand, wallP, k) : sdV(0, 0, 0).lerpVectors(wallP, hand, k); p.y += 0.02 * 4 * k * (1 - k);
          SX.shut.position.copy(p); SX.shut.lookAt(TH.localToWorld((out ? wallP : hand).clone())); SX.shut.visible = true; SX.trail.visible = false; SX.shutM = null;
          const hp = Math.max(0, Math.cos(ph * Math.PI * 2)); F.pointT = sdRel(F, 0.08 + 0.05 * hp, 0.48 + 0.06 * hp, 0.12 + 0.08 * hp); F.ready = 0; F.pointI = 1; F.pz.point = 1;
          if (ph < SX.wallPh) sdTock(); SX.wallPh = ph; }
        else sdShutTick(dt);
        if (SX.tick) { const w = SX.tick; w.t += dt; const a = Math.min(w.to, w.a + Math.floor(w.t / 0.18)); sdSetScore({ a, b: 21, hl: a >= w.to ? 'a' : '', rows: [[13, 21], [17, 21], [15, 21]] }); if (a >= w.to) SX.tick = null; }
      } else if (SX.shut.visible && SX.wallT < 0 && !SX.shutM) { SX.shut.visible = false; SX.trail.visible = false; }
      // ── 读书角：书一本本摞起来；换书
      { const st = SX.stackK || (SX.stackK = { m: 0, s: 0, n: 0 }); for (const [key, arr, rate] of [['m', SX.histM, 9], ['s', SX.histS, 6], ['n', SX.novs, 12]]) { const to = SX.stackTo?.[key] ?? 0; if (st[key] !== to) { st[key] = to > st[key] ? Math.min(to, st[key] + dt * rate) : to; arr.forEach((b, i) => { const on = i < Math.floor(st[key] + 0.001); if (on && !b.visible) { b.visible = true; b.scale.setScalar(1); b.position.y = i * 0.0047 + 0.012; b.userData.drop = 1; } else if (!on && b.visible) b.visible = false; }); } for (const b of arr) if (b.userData.drop > 0) { b.userData.drop = Math.max(0, b.userData.drop - dt * 6); b.position.y = arr.indexOf(b) * 0.0047 + 0.012 * b.userData.drop * b.userData.drop; } } }
      for (const [g, arr] of [[SX.histMG, SX.histM], [SX.histSG, SX.histS], [SX.novG, SX.novs]]) g.visible = arr.some((b) => b.visible);          // 一本都没摆上时整摞不算在场（名字标签不出来）
      if (SX.swap) { const w = SX.swap; w.t += dt; const M2 = SX.matt, S2 = SX.steph, mid = sdV(0, FLR + 0.072, TAB.z + 0.078);
        if (!w.a && w.t > 0) { w.a = 1; SX.giveM.visible = SX.giveS.visible = true; SX.giveM.scale.setScalar(1); SX.giveS.scale.setScalar(1); sdHold(SX.giveM, M2.hand[1], 0, -0.02 * HP, 0.004, Math.PI / 2, 0, 0); sdHold(SX.giveS, S2.hand[0], 0, -0.02 * HP, 0.004, Math.PI / 2, 0, 0); sdGrip(M2, mid.clone().add(sdV(-0.006, 0, 0)), 1); sdGrip(S2, mid.clone().add(sdV(0.006, 0, 0.004)), 0); setFace(M2, 'smile'); setFace(S2, 'smile'); }
        if (!w.b && w.t > 0.9) { w.b = 1; sdHold(SX.giveM, S2.hand[0], 0, -0.02 * HP, 0.012, Math.PI / 2, 0, 0); sdHold(SX.giveS, M2.hand[1], 0, -0.02 * HP, 0.012, Math.PI / 2, 0, 0); }          // 手在桌子中间接上：书换到对方手里
        if (!w.c && w.t > 1.3) { w.c = 1; sdFree(M2); sdFree(S2); poseSet(M2, { hold: 0.9 }); poseSet(S2, { hold: 0.9 }); setFace(M2, 'joy'); setFace(S2, 'joy'); } }
      // ── 迎新会：被拉着一步一步往前走（走一小步、停一下）
      if (SX.pull) { const w = SX.pull; w.t += dt; const steps = [[-0.12, -0.1], [-0.03, -0.08], [0.06, -0.06]], i = Math.min(steps.length - 1, Math.floor(w.t / 0.55)); if (w.i !== i) { w.i = i; const F = SX.diana, L = SX.lei, s = steps[i]; sdGo(F, [s], 0.38, 0, {}); sdGo(L, [[s[0] + 0.06, s[1] - 0.025]], 0.38, 0, {}); setFace(F, i < 2 ? 'smile' : 'joy'); SX.stepTo = (i + 1) / steps.length; } }
      { SX.stepK = damp(SX.stepK ?? 0, SX.pull || SX.stepTo ? (SX.stepTo || 0) : 0, 3, dt); const on = SX.stepK > 0.01 && SX.diana.root.visible && SX.pc.D.g.visible; SX.stepPool.visible = on; if (on) { const p = SX.diana.root.position; SX.stepPool.position.set(p.x, FLR + 0.002, p.z); SX.stepPool.material.opacity = 0.5 * SX.stepK; SX.stepPool.scale.setScalar(0.8 + 0.8 * SX.stepK); } }
      // ── 书房：重新坐下；小白板上一笔一笔写出来；错的那个数；改过来
      if (SX.reSeat) { const w = SX.reSeat; w.t += dtR; if (w.t > w.d) { SX.reSeat = null; const F = SX.diana; sdSeat(F, ...DSEAT[1], [DSEAT[1][0], 1], 0); poseSet(F, { hold: 0.6 }); setFace(F, 'focus'); F.lookTo = 0; } }
      if (SX.wbT != null) { SX.wbT += dt; const n = Math.min(WBQ.length + 2, Math.floor(SX.wbT / 0.08)), F = SX.diana;          // 一个字一个字写出来；写到 32 时它是错的那一块
        if (n <= WBQ.length) { if (!F.walking) sdGrip(F, () => WBPT(0.06 + 0.66 * (n / WBQ.length), 0.42), 1); sdWb(WBQ.slice(0, n)); } else if (!SX.wrong.visible) { SX.wrong.visible = true; SX.wrong.scale.setScalar(1); }
        sdWb(WBQ.slice(0, Math.min(n, WBQ.length)), SX.wbFix ? '42' : ''); SX.strike.visible = !!SX.wbFix; }
      { const k = SX.wbFix ? 0.4 : 1; if (SX.wrongM.opacity !== k) { SX.wrongM.opacity = k; } }
      if (SX.wbFix && SX.diana.walking && SX.diana.pointFn) { sdFree(SX.diana); SX.marker.visible = false; }
      { SX.endK = damp(SX.endK ?? 0, SX.endTo ?? 0, 1.4, dt); const on = SX.endK > 0.01 && SX.pc.E.g.visible; SX.endPool.visible = on; if (on) { SX.endPool.position.set(0.0, FLR + 0.002, 0.0); SX.endPool.scale.set(1.6, 0.7, 1); SX.endPool.material.opacity = 0.42 * SX.endK; } }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const entities = {          // 画面里能点、能亮的东西
        tom: [SX.tom.root], mirror: [SX.mirror], rAlike: [SX.rAlike.root], rDiff: [SX.rDiff.root], rFriends: roots([SX.rAlike, SX.rDiff]),
        matt: [SX.matt.root], steph: [SX.steph.root], stephR: [SX.stephR.root], pair: roots([SX.matt, SX.steph]), rackets: [SX.racketM, SX.racketS],
        court: [SX.netG], board: [SX.board], chips: [SX.board], practice: [SX.matt.root, SX.tape],
        histM: [SX.histMG], hist: [SX.histMG, SX.histSG], novels: [SX.novG], books: [SX.readM, SX.readS], swapB: [SX.giveM, SX.giveS],
        diana: [SX.diana.root], friends2: roots([SX.lei, SX.yong]), trio: roots([SX.diana, SX.lei, SX.yong]), lei: [SX.lei.root], laugh: roots([SX.lei, ...SX.crowd]), meet: [SX.diana.root, SX.crowd[2].root], crowd: roots(SX.crowd),
        yong: [SX.yong.root], wrong: [SX.wrong],
      };
      // 点人：引擎在一样东西的所有零件里取“包围盒最小的那一块”，侧身站着、坐着时身后的胳膊、腿比身体小又在身体后面，点中胸口会被判成“被挡住”，什么也弹不出来。
      // 所以 Zhang Yong 给一个看不见的整身盒子专门接点击（盒子是这样东西唯一的零件；sxUpdate 里跟着人的包围盒走）；
      // 叫他全名的两个词（Zhang、Yong）用这个盒子，亮起来靠 viz = 'yong' 把他染成词性颜色；别的指他的词仍然亮他本人（ent: yong）。
      SX.yongBox = sdOff(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }))); SX.yongBox.visible = false; TH.add(SX.yongBox);
      const yongBoxSync = () => { const B = SX.yongBox, F = SX.yong, on = F.root.visible && F.root.scale.x > 0.3; B.visible = on; if (!on) return; F.root.updateMatrixWorld(true); const bx = (SX.ybBx ||= new THREE.Box3()).setFromObject(F.root), ts = TH.getWorldScale(sdV(0, 0, 0)).x || 1; B.position.copy(TH.worldToLocal(bx.getCenter(sdV(0, 0, 0)))); const z = bx.getSize(sdV(0, 0, 0)).multiplyScalar(1 / ts).addScalar(0.004), o = B.userData.sz; if (!o || Math.abs(o.x - z.x) + Math.abs(o.y - z.y) + Math.abs(o.z - z.z) > 0.001) { B.userData.sz = z; B.geometry.dispose(); B.geometry = new THREE.BoxGeometry(z.x, z.y, z.z); } };          // 盒子大小写在几何体里（scale 保持 1）
      Object.defineProperty(entities, 'yongBox', { enumerable: true, get() { yongBoxSync(); return [SX.yongBox]; } });          // 取的时候才把盒子摆到人身上
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
