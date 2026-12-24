    // ── A Speech about Blue Sky Rescue（八下 Unit 8 Section B 1b）：一位蓝天救援队志愿者站在讲台上演讲。
    //   现在完成时由世界演出来：他做过的事一件件在讲台四周长成小场景（一块块从书页上隆起的小台子），留着不收——到现在为止都做过；ever since 是他从 2009 年那一刻穿上、一直穿到现在的那身蓝队服。不画时间轴、不加年份。
    //   1 讲台：他穿着蓝队服，台下四位听众（女士、先生）；讲到 Blue Sky Rescue，身后易拉宝上的队标亮
    //   2 钩子：讲台沉下去，2008 年夜里的山路从书页上升起来（冷蓝）；他穿着当年的登山外套；朋友摔倒、抱着头；打急救电话（手机一点冷光）；天黑透了；
    //     狗叫、人声由远及近，手电的光从山下上来（全场唯一的暖色）；差点哭出来；光落到他们身上——找到了
    //   3 回到讲台（手电那圈暖光留在他脚下，成了讲台的光）；signed up：登山外套变成蓝队服、反光条和队标长上去，以后一直穿着；
    //     学校和社区 → 洪水里救人 → 菲律宾台风后的医疗救助 → 雅安地震后搜救失踪的人 → 远在土耳其；读到雅安、菲律宾、土耳其时那一处亮一下
    //   4 学到的：几处的本领各演一下；四个队员一起抬起担架（teamwork），抬出废墟（successful rescues）；每个被救的人身上一圈暖光，最后是他自己（他也被救过）
    //   5 很辛苦：入夜，队员们还在找（没拆的干粮、没打开的睡袋）；冲进危险；亲人；他们是英雄；天亮——值得；他转过来面向我们问 Will you join us?；Together：台下一个人站起来，穿上蓝背心
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0x2366c8;          // 蓝天救援队的蓝：颜色带意思，雾灰里留着
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const brV = (x, y, z) => new V3(x, y, z);
    const brInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const brOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const brPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const brRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const brMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(brV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), brV(sx, sy, sz));
    const brMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const brMerged = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(brMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : brInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 12, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CONE = new THREE.ConeGeometry(1, 1, 9), ROCK = new THREE.DodecahedronGeometry(1, 0);
    const brBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const HP = 0.14, HV = HP * 0.7;          // 讲台上的人；四周小场景里的人（小一号）
    const FLR = 0.01, PLH = 0.012;          // 地面；讲台高出地面多少
    const BLUE = 0x2366c8, BLUE2 = 0x27344c, HIKE = 0x7c6a48, REFL = 0xdfe3e6;          // 队服蓝、深色裤子、当年的登山外套、反光条
    const STG = { x: -0.02, z: -0.075, w: 0.17, d: 0.09 };          // 讲台
    const SPK = [-0.025, -0.08], AUDF = [-0.22, 0.08];          // 他站的地方；他朝听众那边看
    const SEATS = [[-0.085, 0.035], [-0.15, 0.03], [-0.215, 0.022], [-0.28, 0.012]];          // 台下四个座位（左前方）
    const CAMV = [0.0, 1.4];          // 朝着镜头（读者）
    const ISL = { A: [0.335, -0.015], B: [-0.28, -0.185], C: [0.245, -0.2], D: [0.085, -0.27], E: [-0.215, -0.335] };          // 四周的小场景：A 学校和社区、B 洪水、C 雅安地震、D 菲律宾台风、E 土耳其（最远）

    // ═════ 地：讲台的厅和山里的地轮廓一样，新地铺满了旧地才收 ═════
    const GO = { rx: 0.58, rz: 0.37, wob: 0.06, seed: 8, rise: 0.12 };
    const brGround = (hf, colFn) => {
      const g = pageBase({ ...GO, h: hf, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const brGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return -1; const lx = (x - o.position.x) / o.scale.x, lz = (z - o.position.z) / o.scale.z, h = q.surface.heightAt(lx, lz); return h > 0 ? h * o.scale.y + o.position.y : -1; };
    const brH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, brGY(q, x, z)); const pc = SX.pc; if (pc && pc.hall.g.visible && Math.abs(x - STG.x) < STG.w / 2 && Math.abs(z - STG.z) < STG.d / 2) y = Math.max(y, FLR + PLH * pc.hall.g.scale.y); return Math.max(0, y); };
    const brTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };

    // ═════ 人 ═════
    const brPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.uni ? BLUE : o.top ?? 0x5a6474, 0.85), legs = mk(o.uni ? BLUE2 : o.legs ?? 0x3e4450, 0.85), shoe = mk(o.shoe ?? 0x2e2a26, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top; P.skinM = skin;
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, 1.02);
      if (o.short !== false && !o.helmet) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.012 * H, -0.01 * H); b.scale.set(0.65, 1.3, 1.1); }
      P.uniParts = [];
      if (o.uni || o.uniLater) {          // 队服：胸前、腰上两道反光条，两只胳膊各一道；左胸一枚圆队标
        const rm = mk(REFL, 0.4, { emissive: 0x404448, emissiveIntensity: 0.4 }), add = (m) => { m.userData.s0 = m.scale.clone(); P.uniParts.push(m); return m; };
        for (const y of [0.205, 0.13]) { const b = add(mesh(new THREE.TorusGeometry((y > 0.15 ? 0.074 : 0.061) * H, 0.0045 * H, 6, 24), rm, P.spine, 0, y * H, 0)); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.68, 1.4); b.userData.s0 = b.scale.clone(); }
        for (const s of [0, 1]) { const a = add(mesh(new THREE.TorusGeometry(0.023 * H, 0.004 * H, 6, 14), rm, P.sh[s], 0, -0.11 * H, 0)); a.rotation.x = Math.PI / 2; a.userData.s0 = a.scale.clone(); const f = add(mesh(new THREE.TorusGeometry(0.017 * H, 0.0035 * H, 6, 12), rm, P.el[s], 0, -0.09 * H, 0)); f.rotation.x = Math.PI / 2; f.userData.s0 = f.scale.clone(); }
        P.badgeM = mk(0xffffff, 0.6, { map: SX.emblemTex }); P.badgeM.userData.inkKeepTextures = true;
        const bd = add(mesh(new THREE.CircleGeometry(0.016 * H, 18), P.badgeM, P.spine, 0.034 * H, 0.252 * H, 0.052 * H)); bd.rotation.x = -0.25; bd.rotation.y = 0.35; bd.userData.noOutline = true; bd.userData.s0 = bd.scale.clone();
        if (o.uniLater) for (const m of P.uniParts) m.scale.setScalar(0.001);
      }
      if (o.helmet) { const hm = mk(o.helmet, 0.45); const h = mesh(new THREE.SphereGeometry(0.066 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, P.head, 0, 0.012 * H, -0.002 * H); h.scale.set(0.96, 0.95, 1.06); const br = mesh(new THREE.CylinderGeometry(0.07 * H, 0.072 * H, 0.006 * H, 20), hm, P.head, 0, 0.012 * H, 0.006 * H); br.scale.set(1, 1, 1.12); }
      if (o.pack) { const pm = mk(o.pack, 0.8); brBox(P.spine, pm, 0, 0.21 * H, -0.06 * H, 0.1 * H, 0.14 * H, 0.05 * H); }
      if (o.vest) {          // 蓝背心（台下那个人站起来时穿上）
        P.vestM = mk(BLUE, 0.85); const v = mesh(lathe([[0.075, 0.1], [0.068, 0.15], [0.08, 0.225], [0.083, 0.262], [0.06, 0.3]].map(([r, y]) => [r * H * 1.04, y * H]), 22, 0.45, Math.PI * 2 - 0.9), P.vestM, P.spine); v.scale.z = 0.72; P.vestM.side = THREE.DoubleSide;
        const rm = mk(REFL, 0.4); const b = mesh(new THREE.TorusGeometry(0.08 * H, 0.0045 * H, 6, 24), rm, P.spine, 0, 0.19 * H, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.72, 1.4);
        P.vest = joint(P.spine); P.vest.add(v, b); v.position.set(0, 0, 0); b.position.set(0, 0.19 * H, 0); P.vest.scale.setScalar(0.001); P.vest.visible = false;
      }
      for (const m of mats) m.userData.inkFg = true;
      P.size = new THREE.Group(); while (P.root.children.length) P.size.add(P.root.children[0]); P.root.add(P.size); P.sc = 1;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.lift = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    // 狗：搜救犬（德国牧羊犬的毛色：黄褐、背上一块黑），穿一件蓝色搜救背带
    const brDog = (H) => {
      const g = new THREE.Group(), tan = brInk(M(0xb4874e, 0.85)), dark = brInk(M(0x2e241c, 0.85)), harness = brInk(M(BLUE, 0.8)), D = { root: g, legs: [], H, mats: [tan, dark, harness] };
      const bodyG = (D.body = joint(g, 0, 0.55 * H, 0));
      const b = mesh(SPH, tan, bodyG); b.scale.set(0.22 * H, 0.22 * H, 0.5 * H); const sad = mesh(SPH, dark, bodyG, 0, 0.06 * H, -0.04 * H); sad.scale.set(0.2 * H, 0.15 * H, 0.38 * H);
      const hv = mesh(CYL, harness, bodyG, 0, 0.02 * H, 0.05 * H); hv.scale.set(0.235 * H, 0.16 * H, 0.235 * H); hv.rotation.x = Math.PI / 2; hv.scale.set(0.235 * H, 0.18 * H, 0.235 * H);
      const head = (D.head = joint(bodyG, 0, 0.18 * H, 0.46 * H)); const hd = mesh(SPH, tan, head); hd.scale.set(0.15 * H, 0.15 * H, 0.17 * H);
      const sn = mesh(SPH, tan, head, 0, -0.04 * H, 0.17 * H); sn.scale.set(0.08 * H, 0.07 * H, 0.13 * H); mesh(SPH, dark, head, 0, -0.02 * H, 0.29 * H).scale.setScalar(0.035 * H);
      for (const s of [-1, 1]) { const e = mesh(CONE, dark, head, s * 0.08 * H, 0.15 * H, -0.02 * H); e.scale.set(0.05 * H, 0.14 * H, 0.03 * H); e.rotation.z = -s * 0.25; }
      for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = joint(g, x * 0.11 * H, 0.5 * H, z * 0.32 * H); const m = mesh(CYL, tan, l, 0, -0.25 * H, 0); m.scale.set(0.05 * H, 0.5 * H, 0.05 * H); D.legs.push(l); }
      const tl = (D.tail = joint(bodyG, 0, 0.08 * H, -0.48 * H)); const t = mesh(CONE, tan, tl, 0, -0.1 * H, -0.08 * H); t.scale.set(0.05 * H, 0.3 * H, 0.05 * H); t.rotation.x = -0.9;
      D.root.visible = false; D.root.scale.setScalar(0.001); TH.add(g); brPick(g); D.walk = 0; D.bark = -1; D.ph = 0; D.mv = null; SX.dogs.push(D); return D;
    };

    // 走路、站、转身、进出场
    const brPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(brV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(brV(L[0], 0, L[1])); return out; };
    const brGo = (F, pts, dur, d = 0, o = {}) => { const P = brPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const brStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = brH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const brTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const brIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const brOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const brPut = (F, x, z, face, d = 0) => { brStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) brIn(F, d); };
    const brShow = (o, d = 0, s1 = 1) => { const was = o.visible && !SX.tw.get(o)?.out; o.visible = true; if (was && !SX.tw.has(o)) return; if (!was) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const brHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const brHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const brTop = (F, dy = 0.02) => toTH(F.root, 0, F.H * (F.sc || 1) + dy, 0);
    const brMid = (F) => toTH(F.root, 0, F.H * 0.55 * (F.sc || 1), 0);
    const brCenter = (Fs, dy = 0) => { const v = brV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(brTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : brV(0, 0.2, -0.05); };
    const brIsl = (k, dy = 0.07) => brV(ISL[k][0], FLR + dy, ISL[k][1]);

    // ═════ 队标（示意：蓝底圆标，白色一圈，中间白色的天和翅膀，不写字） ═════
    const brEmblem = () => canvasTex(128, 128, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.fillStyle = '#f4f6f8'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.fillStyle = '#2366c8'; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill();
      x.strokeStyle = '#f4f6f8'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 44, 0, 7); x.stroke();
      x.fillStyle = '#f4f6f8'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64, 70); x.quadraticCurveTo(64 + s * 18, 40, 64 + s * 36, 46); x.quadraticCurveTo(64 + s * 22, 56, 64 + s * 30, 62); x.quadraticCurveTo(64 + s * 16, 66, 64, 82); x.fill(); }
      x.beginPath(); x.arc(64, 60, 7, 0, 7); x.fill();
    });

    // ═════ 1 讲台的厅 ═════
    const brHall = () => {
      const g = new THREE.Group();
      g.add(brGround(() => FLR, (c, x, y, z) => { c.setRGB(0.72, 0.73, 0.75); c.offsetHSL(0, 0, 0.015 * Math.sin(x * 37 + z * 23)); if (y < FLR * 0.5) c.setRGB(0.8, 0.81, 0.82); }));
      const wood = envM(0xffffff, 0.85, { map: brTex(256, 256, (x, w, h) => { const r = brRand(4); for (let j = 0; j < 8; j++) { const v = Math.floor(r() * 16); x.fillStyle = `rgb(${172 + v},${136 + v},${96 + v})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(70,50,30,0.35)'; x.fillRect(0, j * 32, w, 2); } }, 2, 1) });
      const pl = mesh(BOX, wood, g, STG.x, FLR + PLH / 2, STG.z); pl.scale.set(STG.w, PLH, STG.d);          // 讲台（木台面）
      brBox(g, envM(0x6d5a44, 0.8), STG.x, FLR + PLH / 2, STG.z + STG.d / 2 + 0.0008, STG.w, PLH, 0.0016);
      { const st = brInk(M(0x2c2c30, 0.4)), x = SPK[0] + 0.026, z = SPK[1] + 0.026; SX.micX = [x, z];          // 话筒架：底座、杆、话筒
        mesh(CYL, st, g, x, FLR + PLH + 0.001, z).scale.set(0.01, 0.002, 0.01); const pole = mesh(CYL, st, g, x, FLR + PLH + 0.05, z); pole.scale.set(0.0012, 0.1, 0.0012);
        const arm = mesh(CYL, st, g, x - 0.004, FLR + PLH + 0.1, z - 0.003); arm.scale.set(0.001, 0.022, 0.001); arm.rotation.set(0.5, 0, 0.6);
        const mic = mesh(SPH, st, g, x - 0.011, FLR + PLH + 0.106, z - 0.008); mic.scale.set(0.004, 0.004, 0.009); mic.rotation.set(0.5, -0.6, 0); }
      { const bn = (SX.banner = joint(g, -0.115, FLR, -0.115)); bn.rotation.y = 0.25;          // 易拉宝：蓝底，上面一枚队标（不写字）
        const bm = brInk(M(0x2366c8, 0.8)); brBox(bn, bm, 0, 0.075, 0, 0.056, 0.14, 0.003); brBox(bn, brInk(M(0x3a3a40, 0.5)), 0, 0.003, 0, 0.064, 0.006, 0.012);
        brBox(bn, brInk(M(0xf2f4f6, 0.8)), 0, 0.03, 0.0018, 0.056, 0.022, 0.0005);
        SX.embM = brInk(M(0xffffff, 0.6, { map: SX.emblemTex, transparent: true, alphaTest: 0.3 })); SX.embM.userData.inkKeepTextures = true; SX.embM.emissive = C(0xffffff); SX.embM.emissiveMap = SX.emblemTex; SX.embM.emissiveIntensity = 0.15;
        const em = mesh(new THREE.CircleGeometry(0.021, 28), SX.embM, bn, 0, 0.105, 0.0018); em.userData.noOutline = true; SX.emb = bn; brPick(bn); }
      { const parts = [], seat = C(0x8a2f35), mt = C(0x45474c);          // 台下的椅子（合成一个网格）
        for (const [x, z] of SEATS) { const a = Math.atan2(SPK[0] - x, SPK[1] - z), ca = Math.cos(a), sa = Math.sin(a), lp = (dx, dz) => [x + dx * ca + dz * sa, z - dx * sa + dz * ca];
          const [sx, sz] = lp(0, -0.004); parts.push([BOX, brMx(sx, FLR + 0.033, sz, 0, a, 0, 0.034, 0.005, 0.032), seat]); const [bx, bz] = lp(0, -0.022); parts.push([BOX, brMx(bx, FLR + 0.055, bz, -0.12, a, 0, 0.034, 0.04, 0.005), seat]);
          for (const dx of [-0.014, 0.014]) for (const dz of [-0.016, 0.01]) { const [lx, lz] = lp(dx, dz); parts.push([BOX, brMx(lx, FLR + 0.016, lz, 0, a, 0, 0.0025, 0.032, 0.0025), mt]); } }
        g.add(brMerged(parts, 0.8)); }
      SX.stagePool = glowPool(0.09, 0xffc77a, 0.0); SX.stagePool.position.set(SPK[0], FLR + PLH + 0.0015, SPK[1] + 0.01); SX.stagePool.scale.set(1.2, 0.8, 1); g.add(SX.stagePool);          // 讲台上的暖光
      return g;
    };

    // ═════ 2 2008 年夜里的山 ═════
    const PATH = [[-0.42, -0.2], [-0.22, -0.12], [-0.06, -0.06], [0.1, -0.01], [0.26, 0.05], [0.44, 0.14]];          // 山路：从左后方下来，往右前方是山下
    const brPathD = (x, z) => { let d = 9; for (let i = 0; i < PATH.length - 1; i++) { const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], vx = bx - ax, vz = bz - az, t = clamp01(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
    const mtH = () => FLR;          // 山里的地和讲台的地一样高、一样的轮廓：换地方时新地盖住旧地，不露边；山势交给后面的山脊和松树
    const brMount = () => {
      const g = new THREE.Group();
      g.add(brGround(mtH, (c, x, y, z) => { const d = brPathD(x, z); c.setRGB(0.5, 0.56, 0.5); c.offsetHSL(0, 0, 0.03 * Math.sin(x * 41 + z * 29) * Math.sin(z * 19)); if (d < 0.03) c.lerp(C(0x9a907c), 1 - d / 0.03); if (y < FLR * 0.5) c.setRGB(0.62, 0.66, 0.66); }));
      return g;
    };
    const brRidges = () => {          // 后面的山脊和松树：从地里长起来
      const g = new THREE.Group(), r = brRand(12), parts = [], rk = [];
      const ridge = (x0, x1, z, hh, col, seed) => { const pts = []; const n = 16; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u; pts.push(new THREE.Vector2(x, Math.max(0, hh * Math.sin(Math.PI * u) * (0.75 + 0.25 * Math.sin(u * 9 + seed))))); } const s = new THREE.Shape(); s.moveTo(x0, 0); for (const p of pts) s.lineTo(p.x, p.y); s.lineTo(x1, 0); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); geo.translate(0, 0, z - 0.02); parts.push([geo, null, C(col)]); };
      ridge(-0.4, 0.02, -0.27, 0.11, 0x6a7482, 1); ridge(-0.16, 0.34, -0.3, 0.14, 0x626c7a, 3); ridge(0.2, 0.44, -0.235, 0.08, 0x707a86, 5);          // 都在地面的轮廓里：长出来、沉下去时贴地的那一片被地面盖住
      SX.ridge = brMerged(parts, 0.95); g.add(SX.ridge); SX.ridge.raycast = THREE.Mesh.prototype.raycast;
      const pine = (x, z, s) => { if (Math.hypot(x / GO.rx, z / GO.rz) > 0.86) return; const y = mtH(x, z); rk.push([CYL, brMx(x, y + 0.012 * s, z, 0, 0, 0, 0.003 * s, 0.024 * s, 0.003 * s), C(0x4a3a2c)]); for (let k = 0; k < 3; k++) rk.push([CONE, brMx(x, y + (0.03 + k * 0.022) * s, z, 0, r() * 3, 0, (0.03 - k * 0.007) * s, 0.04 * s, (0.03 - k * 0.007) * s), C(k ? 0x3f5a48 : 0x36503f)]); };
      for (const [x, z, s] of [[-0.48, -0.08, 1.3], [-0.42, 0.02, 1.0], [-0.36, -0.2, 1.4], [-0.5, 0.12, 0.9], [0.34, -0.14, 1.4], [0.44, -0.04, 1.1], [0.27, -0.22, 1.5], [0.5, 0.05, 0.9], [-0.15, -0.22, 1.2], [0.06, -0.2, 1.3], [-0.3, 0.16, 0.9], [0.18, -0.16, 1.0]]) pine(x, z, s);
      for (let i = 0; i < 14; i++) { const x = -0.5 + r(), z = -0.25 + r() * 0.45; if (brPathD(x, z) < 0.05 || Math.hypot(x, z + 0.03) < 0.12) continue; const s = 0.008 + r() * 0.012; rk.push([ROCK, brMx(x, mtH(x, z) + s * 0.3, z, r(), r(), r(), s * 1.3, s * 0.8, s), C(0x7a7c78)]); }
      g.add(brMerged(rk, 0.9));
      return g;
    };

    // ═════ 3 四周的小场景（一块块小台子） ═════
    const brIsle = (rx, rz, seed, col, hf) => { const b = pageBase({ rx, rz, wob: 0.1, seed, rise: 0.4, h: hf || (() => 0.016), mat: envM(col, 0.95), wash: 0xcfc6b4, washOp: 0.5 }); return b; };
    const brSchool = () => {          // A 学校（左）和社区的楼（右），中间一块空地；学校门口有国旗
      const g = new THREE.Group(); g.add((SX.isA = brIsle(0.09, 0.06, 3, 0xcdb894)));
      { const parts = [], wall = C(0xf0e6d0), win = C(0x5f7a90), roof = C(0xa86a4e);
        parts.push([BOX, brMx(-0.045, 0.016 + 0.03, -0.035, 0, 0.15, 0, 0.06, 0.06, 0.022), wall]); parts.push([BOX, brMx(-0.045, 0.016 + 0.062, -0.035, 0, 0.15, 0, 0.064, 0.005, 0.026), roof]);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) parts.push([BOX, brMx(-0.065 + i * 0.019 + 0.0, 0.016 + 0.02 + j * 0.022, -0.023 + i * 0.003, 0, 0.15, 0, 0.011, 0.012, 0.002), win]);
        SX.schoolB = brMerged(parts, 0.85, false); g.add(SX.schoolB); brPick(SX.schoolB); }
      { const parts = [], wall = C(0xc8a888), win = C(0x5f7a90);
        parts.push([BOX, brMx(0.05, 0.016 + 0.045, -0.04, 0, -0.2, 0, 0.04, 0.09, 0.024), wall]); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) parts.push([BOX, brMx(0.04 + i * 0.018, 0.016 + 0.018 + j * 0.02, -0.027 + i * 0.004, 0, -0.2, 0, 0.009, 0.01, 0.002), win]);
        SX.commB = brMerged(parts, 0.85, false); g.add(SX.commB); brPick(SX.commB); }
      { const fp = brInk(M(0xb8bcc0, 0.4)); const pole = mesh(CYL, fp, g, -0.003, 0.016 + 0.05, -0.04); pole.scale.set(0.0012, 0.1, 0.0012);
        const fm = brInk(M(0xffffff, 0.8, { map: canvasTex(60, 40, (x, w, h) => { x.fillStyle = '#d42a20'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd83a'; const star = (cx, cy, r, a0) => { x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.38 : r, a = a0 + (i * Math.PI) / 5; x.lineTo(cx + rr * Math.sin(a), cy - rr * Math.cos(a)); } x.fill(); }; star(10, 10, 6, 0); for (const [cx, cy] of [[20, 4], [24, 8], [24, 14], [20, 18]]) star(cx, cy, 2, Math.atan2(10 - cy, 10 - cx) + Math.PI / 2); }), side: THREE.DoubleSide }));
        fm.userData.inkKeepTextures = true; const fl = mesh(new THREE.PlaneGeometry(0.03, 0.02), fm, g, 0.012, 0.016 + 0.088, -0.04); fl.userData.noOutline = true; }
      SX.kit = new THREE.Group(); brBox(SX.kit, brInk(M(0xd2702c, 0.8)), 0, 0, 0, 0.012, 0.016, 0.008); brBox(SX.kit, brInk(M(0xf2f2ee, 0.6)), 0, 0.002, 0.0042, 0.006, 0.002, 0.0005); brPick(SX.kit);          // 应急包（橙色）
      return g;
    };
    const WATERY = 0.017;
    const brFlood = () => {          // B 洪水：屋顶露在水面上，一只橡皮艇
      const g = new THREE.Group(); g.add((SX.isB = brIsle(0.085, 0.058, 5, 0x9c9a86, (x, z) => 0.016 - 0.008 * clamp01(1 - Math.hypot(x / 0.07, z / 0.046)))));
      SX.waterM = envM(0x6f8aa0, 0.3, { transparent: true, opacity: 0.88 }); const w = mesh(new THREE.CircleGeometry(1, 32), SX.waterM, g, 0, WATERY, 0); w.rotation.x = -Math.PI / 2; w.scale.set(0.072, 0.05, 1); w.userData.noOutline = true; SX.water = w; brPick(w);
      { const parts = []; parts.push([BOX, brMx(-0.04, WATERY + 0.008, -0.028, 0, 0.3, 0, 0.034, 0.016, 0.022), C(0xd8d0c0)]); const rf = new THREE.CylinderGeometry(0.02, 0.02, 0.04, 3); parts.push([rf, brMx(-0.04, WATERY + 0.02, -0.028, 0, 0.3, Math.PI / 2, 1, 1, 0.8), C(0x8a5a44)]); g.add(brMerged(parts, 0.85, false)); }
      { const bt = (SX.boat = joint(g, 0.012, WATERY, 0.008)); bt.rotation.y = -0.4; const bm = brInk(M(0xd06a32, 0.7)); const tube = mesh(new THREE.TorusGeometry(0.024, 0.0055, 8, 24), bm, bt, 0, 0.004, 0); tube.rotation.x = Math.PI / 2; tube.scale.set(1, 1.55, 1); brBox(bt, brInk(M(0x3c3c40, 0.8)), 0, 0.0, 0, 0.034, 0.002, 0.066); brPick(bt); }
      SX.ring = new THREE.Group(); { const rm = brInk(M(0xf0f0ec, 0.6)); const t = mesh(new THREE.TorusGeometry(0.008, 0.0028, 6, 16), rm, SX.ring); t.rotation.x = Math.PI / 2; }          // 救生圈
      return g;
    };
    const brQuake = () => {          // C 雅安地震：倒塌的楼板、断墙，一处缝里有人
      const g = new THREE.Group(); g.add((SX.isC = brIsle(0.09, 0.064, 7, 0xa49a88)));
      const parts = [], r = brRand(21), con = [C(0x9c968c), C(0x857f76), C(0xb0a99c)];
      for (let i = 0; i < 9; i++) { const x = -0.06 + r() * 0.09, z = -0.045 + r() * 0.05; parts.push([BOX, brMx(x, 0.02 + r() * 0.012, z, (r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.6, 0.03 + r() * 0.02, 0.005, 0.02 + r() * 0.01), con[i % 3]]); }
      for (let i = 0; i < 14; i++) { const x = -0.07 + r() * 0.12, z = -0.05 + r() * 0.07, s = 0.003 + r() * 0.005; parts.push([ROCK, brMx(x, 0.018, z, r(), r(), r(), s, s * 0.7, s), con[(i + 1) % 3]]); }
      parts.push([BOX, brMx(-0.03, 0.016 + 0.03, -0.05, 0, 0.2, 0.12, 0.05, 0.06, 0.008), C(0xb8b0a2)]);          // 一面斜着的断墙
      SX.rubble = brMerged(parts, 0.9, false); g.add(SX.rubble);          // 不挡点击：废墟里的人、狗点得到（废墟本身按包围盒也点得到）
      SX.gap = brV(ISL.C[0] + 0.022, 0, ISL.C[1] - 0.026);          // 缝（失踪的人在这里）
      return g;
    };
    const brTyphoon = () => {          // D 菲律宾台风过后：两棵被风吹弯的椰子树、一顶帐篷前的医疗箱
      const g = new THREE.Group(); g.add((SX.isD = brIsle(0.085, 0.055, 9, 0xdcc89a)));
      SX.palms = [];
      for (const [x, z, s] of [[-0.055, -0.03, 1], [0.05, -0.035, 0.85]]) { const p = joint(g, x, 0.016, z), tm = brInk(M(0x7a6046, 0.9)), lm = brInk(M(0x4f7a46, 0.8)); const tr = joint(p); { const N = 6, TX = (y) => 5.58 * y * y; for (let k = 0; k < N; k++) { const y0 = (0.112 * k) / N, y1 = (0.112 * (k + 1)) / N, x0 = TX(y0), x1 = TX(y1), L = Math.hypot(x1 - x0, y1 - y0); const seg = mesh(CYL, tm, tr, ((x0 + x1) / 2) * s, ((y0 + y1) / 2) * s, 0); seg.scale.set(0.0028 * s, L * 1.18 * s, 0.0028 * s); seg.rotation.z = -Math.atan2(x1 - x0, y1 - y0); } }          // 树干沿一条弯曲的线接成一整根（段与段相接，不断开）
        const crown = joint(tr, 0.07 * s, 0.11 * s, 0); for (let k = 0; k < 6; k++) { const lf = mesh(SPH, lm, crown); lf.scale.set(0.028 * s, 0.003, 0.008 * s); lf.rotation.y = (k * Math.PI) / 3; lf.position.set(Math.cos((k * Math.PI) / 3) * 0.022 * s, -0.004, -Math.sin((k * Math.PI) / 3) * 0.022 * s); lf.rotation.z = -0.35; }
        p.userData.crown = crown; SX.palms.push(p); }
      { const tm = envM(0x8aa0a8, 0.85); const tent = mesh(new THREE.ConeGeometry(0.03, 0.035, 4), tm, g, 0.0, 0.016 + 0.0175, -0.032); tent.rotation.y = Math.PI / 4; tent.scale.set(1.3, 1, 0.9); }
      SX.aidKit = new THREE.Group(); { const km = brInk(M(0x3f9a5a, 0.7)); brBox(SX.aidKit, km, 0, 0.005, 0, 0.016, 0.01, 0.011); const wm = brInk(M(0xf6f6f2, 0.6)); brBox(SX.aidKit, wm, 0, 0.0055, 0.0057, 0.008, 0.0024, 0.0005); brBox(SX.aidKit, wm, 0, 0.0055, 0.0057, 0.0024, 0.007, 0.0005); brPick(SX.aidKit); }          // 急救箱（绿底白十字）
      g.add(SX.aidKit); SX.aidKit.position.set(0.012, 0.016, 0.014);
      SX.crate = new THREE.Group(); brBox(SX.crate, envM(0x9a8a6a, 0.9), 0, 0.009, 0, 0.022, 0.018, 0.016); g.add(SX.crate); SX.crate.position.set(-0.018, 0.016, 0.008);          // 病人坐的箱子
      return g;
    };
    const brTurkey = () => {          // E 土耳其（最远）：废墟，后面一座细高的宣礼塔
      const g = new THREE.Group(); g.add((SX.isE = brIsle(0.07, 0.045, 13, 0xb4aa96)));
      const parts = [], r = brRand(31), con = [C(0xa8a298), C(0x8f897f)];
      for (let i = 0; i < 7; i++) { const x = -0.04 + r() * 0.07, z = -0.03 + r() * 0.04; parts.push([BOX, brMx(x, 0.02 + r() * 0.01, z, (r() - 0.5) * 0.6, r() * 3, (r() - 0.5) * 0.5, 0.025 + r() * 0.015, 0.005, 0.018), con[i % 2]]); }
      parts.push([CYL, brMx(0.045, 0.016 + 0.06, -0.03, 0, 0, 0, 0.0045, 0.12, 0.0045), C(0xe2ddd2)]); parts.push([CYL, brMx(0.045, 0.016 + 0.1, -0.03, 0, 0, 0, 0.0065, 0.004, 0.0065), C(0xd8d2c6)]); parts.push([CONE, brMx(0.045, 0.016 + 0.132, -0.03, 0, 0, 0, 0.005, 0.024, 0.005), C(0x7a8a96)]);
      SX.turkM = brMerged(parts, 0.9, false); g.add(SX.turkM); brPick(SX.turkM);
      return g;
    };
    // 担架（橙色），上面躺着从缝里救出来的人
    const brStretcher = () => { const g = new THREE.Group(), pm = brInk(M(0x6a6c70, 0.5)), cm = brInk(M(0xd27a36, 0.8)); for (const s of [-1, 1]) { const p = mesh(CYL, pm, g, s * 0.02, 0, 0); p.scale.set(0.0014, 0.125, 0.0014); p.rotation.x = Math.PI / 2; } brBox(g, cm, 0, -0.001, 0, 0.04, 0.002, 0.098); g.visible = false; TH.add(g); return g; };
    const brFood = () => { const g = new THREE.Group(); brBox(g, brInk(M(0xc8a060, 0.8)), 0, 0.006, 0, 0.022, 0.012, 0.016); brBox(g, brInk(M(0x8a5a2a, 0.8)), 0, 0.0125, 0, 0.0225, 0.0015, 0.0165); g.visible = false; TH.add(g); brPick(g); return g; };          // 一盒没拆的干粮
    const brBag = () => { const g = new THREE.Group(), m = brInk(M(0x4a6a8a, 0.8)); const c = mesh(CYL, m, g, 0, 0.009, 0); c.scale.set(0.009, 0.032, 0.009); c.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(0.0093, 0.0011, 4, 12), brInk(M(0x2a2a2e, 0.6)), g, s * 0.009, 0.009, 0); t.rotation.y = Math.PI / 2; } g.visible = false; TH.add(g); brPick(g); return g; };          // 卷着没打开的睡袋

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.09, -0.17, 0.8, 0.18, 0.44, TH); frameBox('stageC', 0.0, 0.09, -0.08, 0.84, 0.18, 0.64, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {}); SX.dogs = [];
      SX.emblemTex = brEmblem();
      pc.hall = piece(brHall(), 0, 0, false); SX.grounds.push({ P: pc.hall, surface: pc.hall.g.children[0] });
      pc.mtn = piece(brMount(), 0, 0, false); SX.grounds.push({ P: pc.mtn, surface: pc.mtn.g.children[0] });
      pc.rid = piece(brRidges(), 0, 0, false);
      for (const [k, fn] of [['A', brSchool], ['B', brFlood], ['C', brQuake], ['D', brTyphoon], ['E', brTurkey]]) { pc[k] = piece(fn(), ISL[k][0], ISL[k][1], false); SX.grounds.push({ P: pc[k], surface: pc[k].g.children[0] }); }
      pc.E.s = 0.85; SX.hiPool = {}; for (const k of 'ABCDE') { const q = glowPool(0.11, 0xffb050, 0); q.material.blending = THREE.NormalBlending; q.material.needsUpdate = true; q.position.set(ISL[k][0], 0.0215, ISL[k][1]); q.scale.set(1, 0.72, 1); q.visible = false; TH.add(q); SX.hiPool[k] = q; }          // 读到这一处（雅安、菲律宾、土耳其）时，那一块台子上泛起一片暖光
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9dbd6 }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 讲台上的他（登山外套 ↔ 蓝队服是同一件衣服的颜色；反光条和队标在 signed up 时长上去）
      SX.me = brPerson(HP, { top: BLUE, legs: BLUE2, uniLater: true, hair: 0x221a16, skin: 0xdcb48e });
      SX.phone = new THREE.Group(); { const pm = brInk(M(0x1c1c20, 0.4)); brBox(SX.phone, pm, 0, 0, 0, 0.004, 0.008, 0.0012); SX.phoneScr = new THREE.Mesh(new THREE.PlaneGeometry(0.0032, 0.0062), new THREE.MeshBasicMaterial({ color: 0xd8ecff, toneMapped: false })); SX.phoneScr.position.z = 0.0007; brOff(SX.phoneScr); SX.phone.add(SX.phoneScr); brPick(SX.phone); }
      SX.phone.visible = false; brHold(SX.phone, SX.me.hand[1], 0, -0.02 * HP, 0.006, 0, 0, 0);
      SX.phoneH = glowHalo(0.03, 0xcfe4ff, 0); TH.add(SX.phoneH);
      // 台下的听众：两位女士、两位先生
      SX.audW1 = brPerson(HP * 0.95, { woman: true, top: 0x8a6e6a, legs: 0x3e4250, hair: 0x2a1c14, bob: true, short: false });
      SX.audM1 = brPerson(HP, { top: 0x5e6a5a, legs: 0x3a3e46, hair: 0x2a2420, skin: 0xd8b08a });
      SX.audW2 = brPerson(HP * 0.94, { woman: true, top: 0x6a7488, legs: 0x444652, hair: 0x1a1412, pony: true, short: false, vest: true, skin: 0xe6c4a0 });          // 最后站起来、穿上蓝背心的那一位
      SX.audM2 = brPerson(HP * 1.0, { top: 0x7a6a58, legs: 0x3a3a40, hair: 0x6a6058, skin: 0xd8b08a });
      SX.aud = [SX.audW2, SX.audM1, SX.audW1, SX.audM2];
      // 2008 年山里：三个朋友（登山外套）、两名救援队员（打着手电）、一只搜救犬
      SX.f1 = brPerson(HP * 0.97, { top: 0x8a4a3a, legs: 0x3a3e46, hair: 0x2a1e16, pack: 0x5a5a48 });
      SX.f2 = brPerson(HP * 0.95, { top: 0x4a6a6a, legs: 0x444040, hair: 0x1a1412, pack: 0x6a5a40 });
      SX.f3 = brPerson(HP * 0.92, { woman: true, top: 0x8a7a50, legs: 0x3e4250, hair: 0x2a1c14, pony: true, short: false, pack: 0x4a5a6a });
      SX.r1 = brPerson(HP, { uni: true, helmet: 0xf2f0ea, hair: 0x2a2018, skin: 0xd2a880 }); SX.r2 = brPerson(HP * 0.97, { uni: true, helmet: 0xf2f0ea, hair: 0x1a1412, skin: 0xdcb48e });
      SX.dog2 = brDog(HP * 0.28); SX.dog2b = brDog(HP * 0.26);          // dogs：两只搜救犬
      SX.torch = []; for (const R of [SX.r1, SX.r2]) { const t = new THREE.Group(); const tb = mesh(CYL, brInk(M(0x2e2e32, 0.4)), t, 0, 0, 0); tb.scale.set(0.0025, 0.016, 0.0025);
        const beam = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.16, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false }));
        brOff(beam); TH.add(beam); t.userData.beam = beam; const halo = glowHalo(0.016, 0xffd08a, 0); halo.position.y = -0.008; t.add(halo); t.userData.halo = halo;          // 光束在台上的坐标里每帧对准照的地方（不跟着手的朝向）
        brHold(t, R.hand[1], 0, -0.018 * R.H, 0.004, 0, 0, 0); SX.torch.push(t); }
      SX.torchPool = glowPool(0.085, 0xffc06a, 0); TH.add(SX.torchPool);          // 手电照到的一圈暖光（落到他们身上就是“找到了”）
      // 四周小场景里的人（小一号）
      const V = (o = {}) => brPerson(HV * (o.k || 1), { uni: true, helmet: o.helmet ?? 0xf2f0ea, hair: o.hair ?? 0x221a16, skin: o.skin ?? 0xd8b08a, woman: o.woman, short: o.woman ? false : undefined, pony: o.woman });
      SX.vTeach = V({ helmet: null, hair: 0x2a1c14 }); SX.vBoat = V({ skin: 0xd2a880 }); SX.vMed = V({ woman: true, helmet: null, skin: 0xe2bc98, hair: 0x2a1c14 }); SX.vSearch = V({ skin: 0xcfa27c });
      SX.vC1 = V({ k: 0.98, skin: 0xd8b08a }); SX.vC2 = V({ k: 1.02, skin: 0xdcb48e }); SX.vC3 = V({ k: 0.97, skin: 0xc99a74 }); SX.vTurk = V({ k: 0.85 });
      SX.kid1 = brPerson(HV * 0.62, { top: 0xe8e4da, legs: 0x3a4a6a, hair: 0x1a1412 }); SX.kid2 = brPerson(HV * 0.6, { woman: true, top: 0xe8e4da, legs: 0x3a4a6a, hair: 0x1a1412, pony: true, short: false });
      SX.adult = brPerson(HV, { woman: true, top: 0x7a6a8a, legs: 0x444650, hair: 0x2a1c14, bob: true, short: false });
      SX.saved1 = brPerson(HV * 0.95, { top: 0x7a5a4a, legs: 0x3a3e46, hair: 0x2a2420 });
      SX.patD = brPerson(HV * 0.95, { top: 0x6a8a7a, legs: 0x3e4044, hair: 0x1a1412, skin: 0xb88a64 }); SX.famD = brPerson(HV * 0.9, { woman: true, top: 0x9a6a5a, legs: 0x3e4044, hair: 0x1a1412, skin: 0xb88a64, bob: true, short: false });
      SX.trapped = brPerson(HV * 0.95, { top: 0x6a6a7a, legs: 0x3a3e46, hair: 0x3a2a20, skin: 0xd8b08a }); SX.onStr = brPerson(HV * 0.95, { top: 0x6a6a7a, legs: 0x3a3e46, hair: 0x3a2a20, skin: 0xd8b08a });
      SX.dogC = brDog(HV * 0.28); SX.dogE = brDog(HV * 0.85 * 0.28);
      SX.str = brStretcher(); SX.onStr.root.rotation.set(-Math.PI / 2, 0, 0); SX.onStr.noTick = true;
      SX.food = brFood(); SX.bag = brBag();
      brHold(SX.kit, SX.adult.hand[1], 0, -0.03 * HV, 0.006); SX.kit.visible = false;
      SX.ringHold = SX.ring; brHold(SX.ring, SX.vBoat.hand[1], 0, -0.02 * HV, 0.004); SX.ring.visible = false;
      // 光：被救的人身上一圈暖光（every life）；队员们头上的头灯（夜里）
      SX.lifeH = []; for (let i = 0; i < 5; i++) { const h = glowPool(i === 4 ? 0.075 : 0.055, 0xffa838, 0); h.material.blending = THREE.NormalBlending; h.material.needsUpdate = true; TH.add(h); SX.lifeH.push(h); }          // 被救的人脚下一圈暖光（亮底上加亮看不出来，用正常混合）
      SX.lamps = []; for (const F of [SX.vSearch, SX.vC1, SX.vC2, SX.vC3, SX.vBoat, SX.vTurk]) { const h = glowHalo(0.014, 0xffd08a, 0); h.position.set(0, 0.105 * F.H, 0.05 * F.H); F.head.add(h); SX.lamps.push(h); }
      SX.memPool = glowPool(0.06, 0xffc06a, 0); TH.add(SX.memPool);          // 第 3 段开头：手电那圈暖光还留在他脚下
      // 颜色槽：bal = 他；folk = 被帮的人、台下的人；chopin = 救援队、四周的小场景（这一刻的强调物）
      BA.push(...SX.me.mats); FO.push(...SX.aud.flatMap((F) => F.mats)); CH.push(SX.embM);
      for (const o of [...PIECES.map((P) => P.g), SX.wash, SX.str, SX.food, SX.bag, ...SX.all.map((F) => F.root), ...SX.dogs.map((D) => D.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const brReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { lastRead: null, vz: null, searchLook: null, medT: null, vestOn: null, volHi: 0, uniTo: 1, embTo: 0, poolTo: 0, phoneTo: 0, beamTo: 0, tpTo: 0, memTo: 0, lifeTo: [0, 0, 0, 0, 0], lampTo: 0, hiTo: {}, windT: -1, shakeT: -1, carry: null, strUp: 0, grip: 0 });
    };
    const brPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.size.scale.setScalar(1); F.sc = 1; F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.seat = 0; F.seatK = 0; F.fixY = null; F.pointT = null; F.pointFn = null; F.lift = 0; F.liftTo = 0; F.handsHead = 0; F.hhK = 0; F.phoneEar = 0; F.peK = 0; F.torchK = 0; F.torchTo = 0; if (F.vest) { F.vest.visible = false; F.vest.scale.setScalar(0.001); } if (F !== SX.onStr) F.root.rotation.x = F.root.rotation.z = 0; };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) brPersonReset(F);
      for (const D of SX.dogs) { D.root.visible = false; D.root.scale.setScalar(0.001); D.mv = null; D.walk = 0; D.bark = -1; D.sit = 0; D.pop = null; }
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); brReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      for (const o of [SX.str, SX.food, SX.bag, SX.kit, SX.ring, SX.phone]) { o.visible = false; o.scale.setScalar(1); }
      SX.uniK = 1; SX.embK = 0; SX.poolK = 0; SX.phoneK = 0; SX.beamK = 0; SX.tpK = 0; SX.memK = 0; SX.lifeK = [0, 0, 0, 0, 0]; SX.lampK = 0; SX.hiK = {};
      brUni(1); SX.boat.position.set(0.012, WATERY, 0.008); for (const p of SX.palms) { p.rotation.set(0, 0, 0); p.userData.crown.rotation.set(0, 0, 0); }
    };
    const KEEP = { p2: ['hall'], p3: ['mtn', 'rid'], p4: ['hall', 'A', 'B', 'C', 'D', 'E'], p5: ['hall', 'A', 'B', 'C', 'D', 'E'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const VIGF = () => [SX.vTeach, SX.kid1, SX.kid2, SX.adult, SX.vBoat, SX.saved1, SX.vMed, SX.patD, SX.famD, SX.vSearch, SX.trapped, SX.vC1, SX.vC2, SX.vC3, SX.onStr, SX.vTurk];
    const STAY = { p2: ['me'], p3: ['me'], p4: 'all', p5: 'all' };          // 顺着往下读、还在同一个地方时，人留在原地不退场
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k])), st = fwd ? STAY[key] || [] : [], stay = new Set(st === 'all' ? SX.all : st.map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) brOut(F, Math.min(0.6, 0.06 * n++)); else brOut(F); } }
      if (st !== 'all') { for (const D of SX.dogs) if (D.root.visible) D.pop = { t: 0, out: true }; for (const o of [SX.str, SX.food, SX.bag]) if (o.visible) brHide(o); }
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const brFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = brFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const brStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const brUni = (k) => { SX.uniK = k; const m = SX.me.topM; m.userData.base.copy(C(HIKE)).lerp(C(BLUE), k); m.color.copy(m.userData.base); for (const p of SX.me.uniParts) p.scale.copy(p.userData.s0).multiplyScalar(Math.max(0.001, k)); };          // 他身上的衣服：0 = 当年的登山外套，1 = 蓝队服
    const brSeat = (F, i, d = 0) => { const [x, z] = SEATS[i]; brPut(F, x, z, SPK, d); F.seat = 1; if (!F.seatK) F.seatK = 1; F.seatY = FLR + 0.035; };
    const brAud = (d = 0) => { SX.aud.forEach((F, i) => { brSeat(F, i, d + 0.06 * i); poseSet(F, {}); setFace(F, 'listen'); F.lookTo = 0; }); };          // 台下四位听众坐好
    const brSpeaker = (d = 0, face = AUDF) => { const F = SX.me; brPut(F, SPK[0], SPK[1], face, d); poseSet(F, {}); setFace(F, 'neutral'); };
    // 四周的小场景：每一处的人摆到这一处做事的样子（now = 直接摆好，不长）
    const isl = (k, x, z) => [ISL[k][0] + x, ISL[k][1] + z];
    const VIG = {
      A: (d) => { rise(SX.pc.A, d); const t = isl('A', 0.0, 0.012); brPut(SX.vTeach, ...t, [ISL.A[0], ISL.A[1] + 0.2], d + 0.2); poseSet(SX.vTeach, { talk: 0.6 }); setFace(SX.vTeach, 'smile'); },
      Akids: (d) => { brPut(SX.kid1, ...isl('A', -0.035, 0.03), [ISL.A[0], ISL.A[1]], d); brPut(SX.kid2, ...isl('A', -0.012, 0.038), [ISL.A[0], ISL.A[1]], d + 0.1); brPut(SX.adult, ...isl('A', 0.038, 0.022), [ISL.A[0], ISL.A[1]], d + 0.2); for (const F of [SX.kid1, SX.kid2, SX.adult]) { setFace(F, 'listen'); poseSet(F, {}); } brTurn(SX.vTeach, ISL.A[0] - 0.02, ISL.A[1] + 0.05); },
      Asafe: () => { for (const F of [SX.kid1, SX.kid2]) { poseSet(F, { crouch: 1 }); F.handsHead = 1; setFace(F, 'focus'); } poseSet(SX.vTeach, { crouch: 0.6 }); SX.vTeach.handsHead = 1; },
      Akit: () => { SX.kit.visible = true; poseSet(SX.adult, { raise: 0.8 }); setFace(SX.adult, 'smile'); poseSet(SX.vTeach, { point: 1 }); SX.vTeach.handsHead = 0; SX.vTeach.pointI = 1; SX.vTeach.pointT = brV(SX.adult.root.position.x, 0.016 + 0.6 * HV, SX.adult.root.position.z); },
      B: (d) => { rise(SX.pc.B, d); brPut(SX.vBoat, ...isl('B', 0.005, 0.025), [ISL.B[0] - 0.025, ISL.B[1]], d + 0.2); SX.vBoat.fixY = WATERY + 0.002; poseSet(SX.vBoat, { kneel: 0.9, reach: 0.4 }); setFace(SX.vBoat, 'focus');
        brPut(SX.saved1, ...isl('B', -0.028, 0.004), [ISL.B[0] + 0.005, ISL.B[1] + 0.025], d + 0.3); SX.saved1.fixY = WATERY - 0.42 * SX.saved1.H; poseSet(SX.saved1, { reach: 0.8 }); setFace(SX.saved1, 'sad'); },
      Brescue: () => { const S1 = SX.saved1; brGo(S1, [isl('B', 0.019, -0.009)], 1.0, 0, { face: [ISL.B[0], ISL.B[1] + 0.3], then: (F) => { F.fixY = WATERY + 0.002; poseSet(F, { kneel: 0.9 }); setFace(F, 'smile'); } }); S1.fixY = WATERY - 0.35 * S1.H; poseSet(SX.vBoat, { kneel: 0.9, pull: 1 }); },
      Bdone: () => { const S1 = SX.saved1; brStand(S1, ...isl('B', 0.019, -0.009), [ISL.B[0], ISL.B[1] + 0.3]); S1.fixY = WATERY + 0.002; poseSet(S1, { kneel: 0.9 }); setFace(S1, 'smile'); poseSet(SX.vBoat, { kneel: 0.9 }); },
      D: (d) => { rise(SX.pc.D, d); brPut(SX.patD, ...isl('D', -0.018, 0.008), [ISL.D[0], ISL.D[1] + 0.3], d + 0.25); SX.patD.seat = 1; SX.patD.seatK = 1; SX.patD.seatY = 0.035; setFace(SX.patD, 'sad');
        brPut(SX.vMed, ...isl('D', 0.008, 0.022), [ISL.D[0] - 0.018, ISL.D[1] + 0.008], d + 0.35); poseSet(SX.vMed, { kneel: 1 }); setFace(SX.vMed, 'focus'); SX.vMed.pointI = 1; SX.vMed.pointFn = () => toTH(SX.patD.hand[1], 0, 0, 0); poseSet(SX.vMed, { kneel: 1, point: 1 }); },
      C: (d) => { rise(SX.pc.C, d); brPut(SX.trapped, SX.gap.x, SX.gap.z, [ISL.C[0], ISL.C[1] + 0.3], d + 0.3); poseSet(SX.trapped, { crouch: 1 }); setFace(SX.trapped, 'sad'); SX.trapped.fixY = FLR + 0.008;
        brPut(SX.vSearch, ...isl('C', 0.058, -0.008), [SX.gap.x, SX.gap.z], d + 0.35); poseSet(SX.vSearch, { crouch: 0.6 }); SX.vSearch.torchTo = 1; setFace(SX.vSearch, 'focus');
        brDogPut(SX.dogC, ...isl('C', -0.004, 0.0), [SX.gap.x, SX.gap.z], d + 0.4); },
      E: (d) => { rise(SX.pc.E, d); brPut(SX.vTurk, ...isl('E', -0.01, 0.018), [ISL.E[0] - 0.04, ISL.E[1]], d + 0.25); poseSet(SX.vTurk, { crouch: 0.5 }); setFace(SX.vTurk, 'focus'); brDogPut(SX.dogE, ...isl('E', -0.035, 0.022), [ISL.E[0] - 0.06, ISL.E[1]], d + 0.3); },
    };
    const brDogPut = (D, x, z, face, d = 0) => { D.root.position.set(x, brH(x, z), z); if (face) D.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); D.mv = null; if (!D.root.visible || D.pop?.out) { D.root.visible = true; D.root.scale.setScalar(0.001); D.pop = { t: -d / 0.5, out: false }; } };
    const brDogGo = (D, to, dur, d = 0, then) => { D.root.visible = true; D.mv = { a: D.root.position.clone(), b: brV(to[0], 0, to[1]), t: -d / dur, dur, then }; D.root.rotation.y = Math.atan2(to[0] - D.root.position.x, to[1] - D.root.position.z); };
    // 第 4、5 段直接跳过来：四周的小场景都摆好（第 3 段读完时的样子）
    const brVigAll = (d = 0) => { for (const k of ['A', 'B', 'C', 'D', 'E']) VIG[k](d); VIG.Akids(d); VIG.Asafe(); VIG.Akit(); VIG.Bdone(); for (const k of 'ABCDE') if (SX.pc[k].t < 0.99) SX.pc[k].t = SX.pc[k].t; };
    // 担架：四个人抬着走（缝 → 废墟前的空地）
    const STR0 = [ISL.C[0] + 0.012, ISL.C[1] - 0.008], STRY = Math.atan2(-0.072, 0.078), STR1 = [ISL.C[0] - 0.06, ISL.C[1] + 0.065];
    const brStrAt = (x, z, yaw, lift) => { const g = SX.str; g.position.set(x, brH(x, z) + 0.004 + lift, z); g.rotation.y = yaw; };
    const brCarriers = () => [SX.vSearch, SX.vC1, SX.vC2, SX.vC3];
    const brCarryPos = (k) => { const g = SX.str, c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y), dx = [-0.028, 0.028, -0.028, 0.028][k], dz = [0.068, 0.068, -0.068, -0.068][k]; return [g.position.x + dx * c + dz * s, g.position.z - dx * s + dz * c]; };
    const brStrSetup = (lifted) => { const g = SX.str; g.visible = true; g.scale.setScalar(1); if (!SX.onStr.root.parent || SX.onStr.root.parent !== g) { g.add(SX.onStr.root); } SX.onStr.root.visible = true; SX.onStr.root.scale.setScalar(1); SX.onStr.root.position.set(0, 0.006, 0.046); SX.onStr.root.rotation.set(-Math.PI / 2, 0, 0); setFace(SX.onStr, 'neutral'); };
    const brGlow = (k, v) => { SX.hiTo[k] = v; };          // 让一处小场景亮一下（地面泛暖、浮起一点光）
    const brSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const noise = (dur) => { const n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
      if (kind === 'bark') { for (let k = 0; k < 3; k++) { const ts = t0 + k * 0.42 + (k === 2 ? 0.15 : 0), o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), nz = noise(0.18), ng = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, ts); o.frequency.exponentialRampToValueAtTime(260, ts + 0.14); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.4;
          g.gain.setValueAtTime(0.0001, ts); g.gain.linearRampToValueAtTime(0.028, ts + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, ts + 0.16); ng.gain.setValueAtTime(0.012, ts); ng.gain.exponentialRampToValueAtTime(0.0001, ts + 0.12); o.connect(f); nz.connect(ng).connect(f); f.connect(g).connect(SND.out); o.start(ts); o.stop(ts + 0.2); nz.start(ts); } }
      else if (kind === 'voices') { const nz = noise(2.4), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 3; lfo.frequency.value = 3.4; lg.gain.value = 0.006; lfo.connect(lg).connect(g.gain);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.01, t0 + 0.8); g.gain.linearRampToValueAtTime(0.014, t0 + 1.8); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4); nz.connect(f).connect(g).connect(SND.out); nz.start(t0); lfo.start(t0); lfo.stop(t0 + 2.4); }
      else if (kind === 'wind') { const nz = noise(2.2), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t0); f.frequency.linearRampToValueAtTime(1300, t0 + 0.9); f.frequency.linearRampToValueAtTime(600, t0 + 2.2);
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.03, t0 + 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2); nz.connect(f).connect(g).connect(SND.out); nz.start(t0); }
    };
    const PX = {
      p1: {
        anchors: { bal: () => brTop(SX.me, 0.03), folk: () => brCenter(SX.aud, 0.02), chopin: () => toTH(SX.emb, 0, 0.16, 0.01) },
        beats: [
          { at: 0, run: () => { brStart(); brReset(); mood('day', 1.2); rise(SX.pc.hall, 0); brUni(1); SX.poolTo = 1;          // 讲台从书页上立起来；他穿着蓝队服站在话筒后面，台下四位听众
              brSpeaker(0.2); brAud(0.3); const F = SX.me; poseSet(F, { ask: 0.55 }); setFace(F, 'smile'); look('folk', () => brCenter(SX.aud), { ang: 0.8, I: 0.6 }); } },
          { at: 0, run: () => auto2('folk', 'Ladies and gentlemen') },
          { at: 3, run: () => { const F = SX.me; poseSet(F, { bow: 0.35 }); setFace(F, 'smile'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },          // thank you：微微鞠一躬
          { at: 9, run: () => { poseSet(SX.me, { talk: 0.7 }); for (const F of SX.aud) setFace(F, 'smile'); } },          // speak to you
          { at: 13, run: () => { SX.embTo = 1; const F = SX.me; F.pointI = 0; F.pointT = toTH(SX.emb, 0, 0.1, 0); poseSet(F, { point: 0.8 }); F.lookTo = -0.5; look('chopin', () => toTH(SX.emb, 0, 0.1, 0), { ang: 0.3, I: 0.9 }); } },          // Blue Sky Rescue：他身后的易拉宝，队标亮起来
          { at: 13, run: () => auto2('chopin', 'Blue Sky Rescue') },
          { at: 17, run: () => { const F = SX.me; F.lookTo = 0; poseSet(F, { talk: 0.5 }); SX.embTo = 0.3; look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },          // Let me begin
          { at: 21, run: () => { const F = SX.me; F.pointI = 1; F.pointT = toTH(F.root, 0, 0.27 * HP, 0.06 * HP); poseSet(F, { point: 0.9 }); setFace(F, 'neutral'); } },          // my own story：手放到胸口
          { at: 21, run: () => auto2('bal', 'my own story') },
        ],
        tableau: Array(2).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => brTop(SX.me, 0.03), folk: () => brCenter([SX.f1, SX.f2, SX.f3], 0.02), chopin: () => (SX.r1.root.visible ? brTop(SX.r2, 0.075).add(brV(0.035, 0, 0)) : brV(0.3, 0.12, 0.08)) },
        beats: [
          { at: 0, run: () => { brStart(); brReset(); mood('dusk', 0.9); const fromP1 = SX.prev === 'p1' && SX.fwd && up(SX.pc.hall);          // Back in 2008：讲台沉下去，夜里的山从书页上升起来；他身上的队服退回当年的登山外套
              if (fromP1) sink(SX.pc.hall, 0.0); rise(SX.pc.mtn, fromP1 ? 0.25 : 0); rise(SX.pc.rid, fromP1 ? 0.55 : 0.1); SX.uniTo = 0; if (!fromP1) brUni(0);
              const F = SX.me; if (fromP1) brGo(F, [[-0.1, -0.075]], 1.1, 0.3, { face: [0.4, 0.1] }); else brPut(F, -0.1, -0.075, [0.4, 0.1], 0.2); setFace(F, 'smile');
              SX.f1.pk = {}; for (const [Q, x, z, d] of [[SX.f1, -0.16, -0.1, 0.5], [SX.f2, -0.21, -0.125, 0.6], [SX.f3, -0.26, -0.145, 0.7]]) { brPut(Q, x, z, [0.4, 0.1], fromP1 ? d + 0.4 : d * 0.5); poseSet(Q, {}); setFace(Q, 'smile'); }
              look('bal', () => brV(-0.1, 0.1, -0.08), { ang: 0.8, I: 0.6 }); } },
          { at: 3, run: () => { const F = SX.me; poseSet(F, { slope: 0.6 }); setFace(F, 'smile');          // I was hiking：四个人沿着山路往下走
              brGo(F, [[0.05, -0.035]], 2.3, 0, { face: [0.3, 0.1] }); brGo(SX.f1, [[-0.01, -0.025]], 2.3, 0.05, { face: [0.3, 0.1] }); brGo(SX.f2, [[-0.06, -0.07]], 2.3, 0.1, { face: [0.3, 0.1] }); brGo(SX.f3, [[-0.11, -0.085]], 2.3, 0.15, { face: [0.3, 0.1] });
              look('bal', () => brCenter([SX.me, SX.f1, SX.f2, SX.f3]), { ang: 0.8, I: 0.7 }); } },
          { at: 8, run: () => { look('chopin', () => brV(0, 0.18, -0.3), { ang: 1.0, I: 0.5 }); } },          // in the mountains
          { at: 11, run: () => { look('folk', () => brCenter([SX.f1, SX.f2, SX.f3]), { ang: 0.6, I: 0.8 }); } },          // with some friends
          { at: 13, run: () => { const Q = SX.f1; Q.mv && (Q.mv.t = 1); brStand(Q, -0.01, -0.025, [0.3, 0.1]); poseSet(Q, { kneel: 1, lean: 0.5 }); Q.liftTo = 0; Q.tiltTo = 0.5; setFace(Q, 'surprise'); look('folk', () => brMid(SX.f1), { ang: 0.35, I: 0.95 }); } },          // when one of them fell：他一脚踩空，扑倒
          { at: 16, run: () => auto2('folk', 'fell') },
          { at: 18, run: () => { const Q = SX.f1; Q.tiltTo = 0; poseSet(Q, { kneel: 1, bow: 0.4 }); Q.handsHead = 1; setFace(Q, 'sad'); for (const F of [SX.me, SX.f2, SX.f3]) { F.mv = null; F.walking = false; } brTurn(SX.me, -0.01, -0.025); brTurn(SX.f2, -0.01, -0.025); brTurn(SX.f3, -0.01, -0.025); poseSet(SX.me, { crouch: 0.4 }); poseSet(SX.f2, { crouch: 0.5 }); setFace(SX.me, 'surprise'); setFace(SX.f2, 'surprise'); setFace(SX.f3, 'surprise'); } },          // got a bad head injury：他抱着头跪坐着；大家围过来
          { at: 20, run: () => auto2('folk', 'a bad head injury') },
          { at: 23, run: () => { const F = SX.me; poseSet(F, {}); setFace(F, 'focus'); F.lookTo = 0.6; look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },          // We had to find help quickly
          { at: 31, run: () => { const F = SX.me; F.lookTo = 0; F.phoneEar = 1; SX.phone.visible = true; SX.phoneTo = 1; setFace(F, 'focus'); look('bal', () => toTH(SX.phone, 0, 0, 0), { ang: 0.3, I: 0.9 }); } },          // called an emergency number：手机贴到耳边，屏幕一点冷光
          { at: 31, run: () => auto2('bal', 'called an emergency number') },
          { at: 35, run: () => { mood('night', 0.6); look('bal', () => brMid(SX.me), { ang: 0.6, I: 0.35 }); } },          // It was already dark：天黑透了，手机的光是身边唯一的光
          { at: 43, run: () => { SX.searchLook = 0; for (const F of [SX.f2, SX.f3]) setFace(F, 'sad'); } },          // couldn’t even see where we were：他转着头四处看
          { at: 47, run: () => { SX.searchLook = -1; SX.me.lookTo = 0; } },
          { at: 51, run: () => { const F = SX.me; F.phoneEar = 0; SX.phoneTo = 0.4; brTurn(F, 0.35, 0.1); setFace(F, 'surprise'); for (const Q of [SX.f2, SX.f3]) { brTurn(Q, 0.35, 0.1); setFace(Q, 'surprise'); } brSnd('bark');          // we heard dogs barking：山下传来狗叫
              brDogPut(SX.dog2, 0.34, 0.07, [0, 0], 0); SX.dog2.bark = 0; brDogGo(SX.dog2, [0.22, 0.03], 2.2, 0); brDogPut(SX.dog2b, 0.37, 0.03, [0, 0], 0.15); SX.dog2b.bark = 0.3; brDogGo(SX.dog2b, [0.25, -0.01], 2.2, 0.2); look('chopin', () => toTH(SX.dog2.root, 0, 0.03, 0), { ang: 0.3, I: 0.9 }); } },
          { at: 52, run: () => auto2('chopin', 'dogs barking') },
          { at: 56, run: () => { brSnd('voices'); for (const [R, x, z, d] of [[SX.r1, 0.38, 0.09, 0], [SX.r2, 0.42, 0.05, 0.25]]) { brPut(R, x, z, [0, -0.03], d); R.torchTo = 1; setFace(R, 'focus'); poseSet(R, { slope: 0.6 }); }          // the voices of the Blue Sky Rescue team：两束手电的光从山下上来
              SX.beamTo = 1; brGo(SX.r1, [[0.2, 0.04]], 3.2, 0.2, { face: [0, -0.03] }); brGo(SX.r2, [[0.24, 0.0]], 3.2, 0.45, { face: [0, -0.03] }); look('chopin', () => brCenter([SX.r1, SX.r2]), { ang: 0.6, I: 0.9 }); } },
          { at: 63, run: () => { const F = SX.me; setFace(F, 'sad'); poseSet(F, { bow: 0.45 }); F.pointI = 0; F.pointT = toTH(F.head, 0, 0, 0.06 * HP); poseSet(F, { bow: 0.4, point: 0.8 }); look('bal', () => brMid(SX.me), { ang: 0.3, I: 0.95 }); } },          // I nearly started crying：手抹了一下眼睛
          { at: 65, run: () => auto2('bal', 'nearly started crying') },
          { at: 67, run: () => { brGo(SX.r1, [[0.052, 0.03]], 0.9, 0, { face: [-0.01, -0.025], then: (R) => { poseSet(R, { kneel: 0.9 }); setFace(R, 'smile'); } }); brGo(SX.r2, [[0.105, -0.03]], 0.9, 0.1, { face: [0.05, -0.035] }); brDogGo(SX.dog2, [0.105, 0.045], 0.9, 0, () => { SX.dog2.bark = 0; }); brDogGo(SX.dog2b, [0.15, -0.005], 0.9, 0.1);          // We were so thankful：救援队到了跟前
              const F = SX.me; poseSet(F, {}); setFace(F, 'joy'); for (const Q of [SX.f2, SX.f3]) setFace(Q, 'joy'); look('bal', () => brCenter([SX.me, SX.f1, SX.r1]), { ang: 0.6, I: 0.9 }); } },
          { at: 72, run: () => { SX.tpTo = 1; const F = SX.me; F.pointI = 1; F.pointFn = () => toTH(SX.r2.hand[1], 0, 0, 0); poseSet(F, { point: 1 }); setFace(SX.f1, 'smile'); look('chopin', () => brCenter([SX.me, SX.f1, SX.r1, SX.r2]), { ang: 0.7, I: 1.0 }); } },          // they found us：手电的光落到他们身上；他握住队员的手
          { at: 73, run: () => auto2('chopin', 'found us') },
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => brTop(SX.me, 0.03), folk: () => brV(-0.1, 0.18, -0.12), chopin: () => (SX.on === 'p3' && SX.lastIsl ? brIsl(SX.lastIsl, 0.1) : toTH(SX.emb, 0, 0.16, 0.01)) },
        beats: [
          { at: 0, run: () => { brStart(); brReset(); mood('day', 1.0); const fromP2 = SX.prev === 'p2' && SX.fwd && up(SX.pc.mtn); SX.lastIsl = null;          // 回到讲台：山沉下去，讲台升起来；手电那圈暖光还留在他脚下
              if (fromP2) { sink(SX.pc.mtn, 0.65); sink(SX.pc.rid, 0.6); } rise(SX.pc.hall, fromP2 ? 0.6 : 0); brUni(0); SX.uniTo = 0; SX.phone.visible = false;          // 换地等接上朗读以后再开始（衔接那一下朗读的钟会跳一小步）
              const F = SX.me; if (fromP2) { F.mv = null; brGo(F, [SPK], 1.0, 0.35, { face: AUDF }); } else brSpeaker(0.2); brAud(fromP2 ? 0.9 : 0.3); SX.memTo = 1; SX.memK = 1; SX.poolTo = 0.4;
              poseSet(F, {}); setFace(F, 'neutral'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },
          { at: 5, run: () => { const F = SX.me; poseSet(F, { ask: 0.5 }); F.lookTo = 0; setFace(F, 'smile'); look('folk', () => brCenter(SX.aud), { ang: 0.8, I: 0.6 }); } },          // Since then, I’ve wanted to help others too
          { at: 13, run: () => { const F = SX.me; poseSet(F, {}); SX.uniTo = 1; SX.embTo = 0.8; setFace(F, 'proud'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 1.0 }); } },          // I signed up with Blue Sky Rescue：登山外套变成蓝队服，反光条、队标长上去
          { at: 14, run: () => auto2('bal', 'signed up with Blue Sky Rescue') },
          { at: 22, run: () => { SX.embTo = 0.3; SX.memTo = 0; SX.poolTo = 1; } },          // and I’ve been a volunteer ever since：这身队服一直穿着（之后每一段都穿着）
          { at: 27, run: () => auto2('bal', 'ever since') },
          { at: 29, run: () => { VIG.A(0); SX.lastIsl = 'A'; const F = SX.me; brTurn(F, ISL.A[0], ISL.A[1]); poseSet(F, { talk: 0.6 }); look('chopin', () => brIsl('A', 0.06), { ang: 0.5, I: 0.85 }); } },          // We’ve been to schools and other communities：右前方长出学校和社区
          { at: 32, run: () => auto2('chopin', 'schools') },
          { at: 36, run: () => { VIG.Akids(0); } },          // to teach children and adults
          { at: 41, run: () => { VIG.Asafe(); } },          // how to stay safe：蹲下、护住头
          { at: 46, run: () => { VIG.Akit(); } },          // prepare for the worst：大人举起应急包
          { at: 50, run: () => { VIG.B(0); SX.lastIsl = 'B'; const F = SX.me; brTurn(F, AUDF[0], AUDF[1]); look('chopin', () => brIsl('B', 0.05), { ang: 0.5, I: 0.85 }); } },          // We’ve also rescued people during emergencies：左后方长出洪水
          { at: 52, run: () => { VIG.Brescue(); } },
          { at: 52, run: () => auto2('chopin', 'rescued people') },
          { at: 56, run: () => { VIG.D(0); SX.lastIsl = 'D'; look('chopin', () => brIsl('D', 0.05), { ang: 0.5, I: 0.85 }); } },          // We’ve provided medical aid：后面长出一处帐篷、急救箱，队员给人包扎
          { at: 58, run: () => auto2('chopin', 'medical aid') },
          { at: 60, run: () => { VIG.C(0); SX.lastIsl = 'C'; look('chopin', () => brIsl('C', 0.05), { ang: 0.5, I: 0.85 }); } },          // and searched for missing people：右后方长出废墟，队员和搜救犬在找人
          { at: 61, run: () => { SX.dogC.bark = 0; } },
          { at: 61, run: () => auto2('chopin', 'searched for missing people') },
          { at: 65, run: () => { brGlow('C', 0.6); brGlow('D', 0.6); } },          // after natural disasters
          { at: 69, run: () => { brGlow('D', 0); brGlow('C', 1); SX.shakeT = 0; look('chopin', () => brIsl('C', 0.05), { ang: 0.45, I: 1.0 }); } },          // the 2013 earthquake in Ya’an：那一处亮起来
          { at: 74, run: () => { brGlow('C', 0.3); brGlow('D', 1); SX.windT = 0; brSnd('wind'); look('chopin', () => brIsl('D', 0.05), { ang: 0.45, I: 1.0 }); } },          // the typhoon in the Philippines：椰子树被风吹弯
          { at: 80, run: () => { brGlow('C', 0.7); brGlow('D', 0.7); } },          // in the same year：两处一起
          { at: 84, run: () => { brGlow('C', 0); brGlow('D', 0); VIG.E(0); SX.lastIsl = 'E'; look('chopin', () => brIsl('E', 0.05), { ang: 0.45, I: 0.9 }); } },          // In 2023, we even helped in places as far away as Türkiye：最远的后面长出一处
          { at: 88, run: () => { brDogGo(SX.dogE, isl('E', -0.02, 0.0), 0.9, 0); poseSet(SX.vTurk, { crouch: 0.8 }); } },
          { at: 91, run: () => { brGlow('E', 1); const F = SX.me; F.lookTo = 0; brTurn(F, ISL.E[0], ISL.E[1]); } },
          { at: 92, run: () => auto2('chopin', 'as far away as Türkiye') },
        ],
        tableau: Array(7).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => brTop(SX.me, 0.03), folk: () => brIsl('B', 0.15).add(brV(0.095, 0, 0)), chopin: () => (SX.str.visible ? toTH(SX.str, 0, 0.1, 0) : brIsl('C', 0.1)) },
        beats: [
          { at: 0, run: () => { brStart(); brReset(); mood('day', 1.0); const fromP3 = SX.prev === 'p3' && SX.fwd && up(SX.pc.hall);          // 还在讲台：四周的小场景都在
              if (!fromP3) rise(SX.pc.hall, 0); brUni(1); SX.poolTo = 1; brSpeaker(0.2, AUDF); brAud(0.3); brVigAll(fromP3 ? 0 : 0.2); brGlow('E', 0);
              const F = SX.me; poseSet(F, { talk: 0.6 }); setFace(F, 'neutral'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },
          { at: 7, run: () => { poseSet(SX.vMed, { kneel: 1, point: 1 }); SX.medT = 0; SX.vBoat.ringT = 0; SX.ring.visible = true; poseSet(SX.vBoat, { kneel: 0.9, raise: 1 }); poseSet(SX.vTeach, { crouch: 0.6 }); SX.vTeach.handsHead = 1; SX.dogC.bark = 0; look('chopin', () => brV(0.05, 0.1, -0.1), { ang: 1.1, I: 0.55 }); } },          // many practical life-saving skills：几处的本领各演一下
          { at: 8, run: () => auto2('bal', 'practical life-saving skills') },
          { at: 11, run: () => { SX.ring.visible = false; poseSet(SX.vBoat, { kneel: 0.9 }); SX.vTeach.handsHead = 0; poseSet(SX.vTeach, { talk: 0.5 }); const F = SX.me; brTurn(F, ISL.C[0], ISL.C[1]); poseSet(F, { talk: 0.6 }); } },
          { at: 17, run: () => { brStrSetup(false); brStrAt(...STR0, STRY, 0); SX.trapped.root.visible = false; SX.grip = 1;          // the power of teamwork：三名队员过来，和搜救的那位一起，四个人把担架抬起来
              brCarriers().forEach((F, k) => { const [x, z] = brCarryPos(k); brPut(F, x, z, [x + Math.sin(STRY), z + Math.cos(STRY)], k ? 0.1 * k : 0); poseSet(F, { crouch: 1 }); F.torchTo = 0; setFace(F, 'focus'); });
              look('chopin', () => toTH(SX.str, 0, 0.05, 0), { ang: 0.45, I: 1.0 }); } },
          { at: 20, run: () => { SX.strUp = 1; brCarriers().forEach((F) => { poseSet(F, { hold: 0.6 }); }); } },          // teamwork：一起站起来，担架离了地
          { at: 18, run: () => auto2('chopin', 'the power of teamwork') },
          { at: 21, run: () => { SX.carry = { t: 0, dur: 1.6 }; brCarriers().forEach((F) => { poseSet(F, { hold: 0.6 }); }); } },          // because it’s the key to successful rescues：抬出废墟，放到空地上
          { at: 24, run: () => auto2('chopin', 'the key to successful rescues') },
          { at: 26, run: () => { SX.strUp = 0; brCarriers().forEach((F) => { poseSet(F, { crouch: 1 }); setFace(F, 'smile'); }); setFace(SX.onStr, 'smile'); } },
          { at: 31, run: () => { const F = SX.me; brTurn(F, AUDF[0], AUDF[1]); poseSet(F, { talk: 0.5 }); } },          // being a volunteer
          { at: 37, run: () => { SX.lifeTo = [1, 0, 0, 0, 0]; look('folk', () => brV(0.05, 0.1, -0.1), { ang: 1.1, I: 0.6 }); } },          // the value of every life：被救的人身上一个个亮起暖光
          { at: 38, run: () => auto2('folk', 'the value of every life') },
          { at: 39, run: () => { SX.lifeTo = [1, 1, 0, 0, 0]; } },
          { at: 40, run: () => { SX.lifeTo = [1, 1, 1, 0, 0]; } },
          { at: 41, run: () => { SX.lifeTo = [1, 1, 1, 0, 1]; } },          // 最后是他自己脚下：他也被救过
        ],
        tableau: Array(3).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => brTop(SX.me, 0.03), folk: () => (SX.audW2.root.visible ? brTop(SX.audW2, 0.17) : brV(-0.2, 0.15, 0.06)), chopin: () => brV(0.05, 0.16, -0.14) },
        beats: [
          { at: 0, run: () => { brStart(); brReset(); mood('day', 1.0); const fromP4 = SX.prev === 'p4' && SX.fwd && up(SX.pc.hall);          // The work is difficult：四周的队员都在使劲
              if (!fromP4) rise(SX.pc.hall, 0); brUni(1); SX.poolTo = 1; brSpeaker(0.2, AUDF); brAud(0.3); brVigAll(fromP4 ? 0 : 0.2);
              brStrSetup(false); brStrAt(...STR1, STRY, 0); SX.grip = 1; SX.trapped.root.visible = false; brCarriers().forEach((F, k) => { const [x, z] = brCarryPos(k); brPut(F, x, z, [x + Math.sin(STRY), z + Math.cos(STRY)], 0.1 * k); poseSet(F, { crouch: 1 }); F.torchTo = 0; });
              const F = SX.me; poseSet(F, { talk: 0.5 }); setFace(F, 'neutral'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },
          { at: 1, run: () => { poseSet(SX.vTurk, { crouch: 0.8, pull: 0.8 }); poseSet(SX.vSearch, { crouch: 0.3, pull: 0.8 }); setFace(SX.vSearch, 'focus'); brGo(SX.vSearch, [isl('C', 0.0, -0.01)], 0.8, 0, { face: [ISL.C[0], ISL.C[1] - 0.2] }); look('chopin', () => brV(0.05, 0.1, -0.1), { ang: 1.1, I: 0.55 }); } },          // 搜救的那位回到废墟里接着找
          { at: 5, run: () => { const F = SX.me; poseSet(F, { ask: 0.8 }); setFace(F, 'smile'); look('bal', () => brMid(SX.me), { ang: 0.35, I: 0.85 }); } },          // It’s voluntary, so we aren’t paid：他摊开空着的两只手
          { at: 10, run: () => { mood('night', 0.7); SX.lampTo = 1; const x = ISL.C[0] + 0.05, z = ISL.C[1] + 0.035; SX.food.position.set(x, brH(x, z), z); SX.bag.position.set(x + 0.03, brH(x + 0.03, z - 0.008), z - 0.008); brShow(SX.food, 0.3); brShow(SX.bag, 0.4); poseSet(SX.me, { talk: 0.4 }); look('chopin', () => toTH(SX.food, 0, 0.02, 0), { ang: 0.4, I: 0.9 }); } },          // We often go without food or sleep：入夜，头灯亮着还在找；干粮没拆，睡袋没打开
          { at: 13, run: () => auto2('chopin', 'without food or sleep') },
          { at: 17, run: () => { SX.lifeTo = [0.7, 0.7, 0.7, 0, 0]; look('folk', () => brV(0.05, 0.1, -0.1), { ang: 1.1, I: 0.55 }); } },          // to save as many people as we can
          { at: 32, run: () => { const F = SX.me; poseSet(F, {}); F.lookTo = 0; setFace(F, 'neutral'); SX.lifeTo = [0.3, 0.3, 0.3, 0, 0]; look('bal', () => brMid(SX.me), { ang: 0.3, I: 1.0 }); } },          // I’m just an ordinary person
          { at: 35, run: () => auto2('bal', 'an ordinary person') },
          { at: 39, run: () => { SX.grip = 0; const F = SX.me; poseSet(F, { run: 0.5, lean: 0.4 }); brGo(F, [[SPK[0] + 0.02, SPK[1] - 0.02]], 0.5, 0, { face: [ISL.C[0], ISL.C[1]], then: (Q) => poseSet(Q, { lean: 0.3 }) }); setFace(F, 'focus');          // but I’ll rush into danger：他往前冲一步；废墟里的队员一起冲进去
              brCarriers().forEach((Q, k) => { if (k) { poseSet(Q, { run: 0.6 }); brGo(Q, [isl('C', -0.03 + 0.025 * k, -0.025)], 0.7, 0.05 * k, { face: [ISL.C[0], ISL.C[1] - 0.2], then: (P) => poseSet(P, { crouch: 0.5, pull: 0.8 }) }); } }); poseSet(SX.vBoat, { kneel: 0.9, pull: 1 }); } },
          { at: 39, run: () => auto2('chopin', 'rush into danger') },
          { at: 44, run: () => { SX.volHi = 1; look('chopin', () => brV(0.05, 0.12, -0.12), { ang: 1.2, I: 0.6 }); } },          // just like everyone else in Blue Sky Rescue
          { at: 50, run: () => { SX.volHi = 0; SX.lifeTo = [1, 1, 1, 0, 0]; const x = ISL.D[0] - 0.035, z = ISL.D[1] + 0.025; brPut(SX.famD, x, z, [SX.patD.root.position.x, SX.patD.root.position.z], 0.2); poseSet(SX.famD, { hug: 0.7 }); setFace(SX.famD, 'joy');          // To the people we’ve saved and their loved ones：亲人赶来
              look('folk', () => brIsl('D', 0.05), { ang: 0.5, I: 0.9 }); } },
          { at: 59, run: () => { for (const F of [SX.saved1, SX.patD, SX.famD, SX.onStr, SX.kid1, SX.kid2, SX.adult]) setFace(F, 'smile'); SX.volHi = 1; look('chopin', () => brV(0.05, 0.12, -0.12), { ang: 1.2, I: 0.6 }); } },          // I know we’re their heroes：队员们亮起来
          { at: 63, run: () => auto2('chopin', 'heroes') },
          { at: 64, run: () => { SX.volHi = 0; mood('dawn', 0.8); SX.lampTo = 0.3; for (const F of brCarriers()) setFace(F, 'smile'); } },          // And that makes everything we do worth it：天亮了
          { at: 72, run: () => { const F = SX.me; brGo(F, [SPK], 0.5, 0, { face: AUDF }); poseSet(F, { talk: 0.6 }); look('folk', () => brCenter(SX.aud), { ang: 0.8, I: 0.6 }); } },          // We want to do even more
          { at: 85, run: () => { const F = SX.me; brTurn(F, CAMV[0], CAMV[1]); poseSet(F, { ask: 0.9 }); setFace(F, 'smile'); F.lookTo = 0; look('bal', () => brMid(SX.me), { ang: 0.35, I: 1.0 }); } },          // Will you join us as a volunteer?：他转过来面向我们问
          { at: 87, run: () => auto2('bal', 'Will you join us?') },
          { at: 92, run: () => { const Q = SX.audW2; Q.seat = 0; poseSet(Q, {}); setFace(Q, 'smile'); SX.vestOn = 0; Q.vest.visible = true; brGo(Q, [[SEATS[0][0] + 0.022, SEATS[0][1] - 0.022]], 0.9, 0.25, { face: SPK }); look('folk', () => brMid(SX.audW2), { ang: 0.4, I: 1.0 }); } },          // Together：台下的她站起来，穿上蓝背心
          { at: 92, run: () => auto2('folk', 'Together') },
          { at: 95, run: () => { SX.volHi = 0.6; mood('day', 0.8); for (const F of SX.aud) setFace(F, 'smile'); const F = SX.me; poseSet(F, { ask: 0.6 }); setFace(F, 'joy'); } },          // we can make a difference：四周都亮起来
        ],
        tableau: Array(10).fill(() => {}),
      },
    };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const brTickPerson = (F, t, dt, dtR) => {
      if (F.noTick) return;
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : brH(F.root.position.x, F.root.position.z);
      poseTick(F, t, dt, 5);
      const H = F.H;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = (F.seatY ?? FLR + 0.035) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      { const k = (F.hhK = damp(F.hhK ?? 0, F.handsHead ?? 0, 6, dt)); if (k > 0.01) for (const i of [0, 1]) { const s = i ? 1 : -1; poseArm(F, i, brV(s * 0.03 * H, 0.44 * H, 0.035 * H), brV(s, 0, 0.4), k); } }          // 双手护住头（抱着头；演练时蹲下护头）
      { const k = (F.peK = damp(F.peK ?? 0, F.phoneEar ?? 0, 6, dt)); if (k > 0.01) poseArm(F, 1, brV(0.05 * H, 0.41 * H, 0.025 * H), brV(1, -1, 0), k); }          // 手机贴在耳边
      { const k = (F.torchK = damp(F.torchK ?? 0, F.torchTo ?? 0, 6, dt)); if (k > 0.01) poseArm(F, 1, brV(0.06 * H, 0.27 * H, 0.17 * H), brV(1, -1, 0), k); }          // 打着手电往前照
      { if (F.gripI === undefined) F.gripI = brCarriers().indexOf(F);          // 抬担架的四位：手一直扶在自己这一头的担架杆上（抬着走、放下以后也不松）
        const k = (F.gripK = damp(F.gripK ?? 0, F.gripI >= 0 && SX.grip && SX.str.visible ? 1 : 0, 6, dt));
        if (k > 0.01) { SX.str.updateMatrixWorld(true); F.root.updateMatrixWorld(true); const sx = F.gripI % 2 ? 1 : -1, sz = F.gripI < 2 ? 1 : -1;
          for (const i of [0, 1]) { const w = SX.str.localToWorld(brV(sx * 0.02, 0.002, sz * (0.0625 - i * 0.02))); poseArm(F, i, F.spine.worldToLocal(w), brV(i ? 1 : -1, -1, 0), k); } } }
      F.lift = damp(F.lift ?? 0, F.liftTo ?? 0, 9, dt); F.root.position.y += F.lift;
      F.tilt = damp(F.tilt ?? 0, F.tiltTo ?? 0, 6, dt); if (Math.abs(F.tilt) > 0.001) F.spine.rotation.x += F.tilt;
    };
    const brDogTick = (D, t, dt, dtR) => {
      if (D.pop) { D.pop.t += dtR / (D.pop.out ? 0.4 : 0.5); const k = clamp01(D.pop.t); if (D.pop.t >= 0) D.root.scale.setScalar(Math.max(0.001, D.pop.out ? 1 - ease(k) : back(k))); if (k >= 1) { if (D.pop.out) D.root.visible = false; D.root.scale.setScalar(D.pop.out ? 0.001 : 1); D.pop = null; } }
      if (!D.root.visible) return;
      let moving = false; if (D.mv) { const w = D.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t); D.root.position.lerpVectors(w.a, w.b, k); moving = k < 1; if (k >= 1) { D.mv = null; w.then && w.then(); } } }
      D.root.position.y = brH(D.root.position.x, D.root.position.z);
      D.ph += dt * (moving ? 16 : 0); D.legs.forEach((l, i) => { l.rotation.x = moving ? Math.sin(D.ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.6 : 0; });
      D.sitK = damp(D.sitK ?? 0, D.sit ?? 0, 5, dt); D.body.rotation.x = -0.45 * D.sitK; D.body.position.y = D.H * (0.55 - 0.12 * D.sitK); for (const k of [2, 3]) D.legs[k].rotation.x += 1.2 * D.sitK;
      D.tail.rotation.x = 0.3 * Math.sin(t * 9);
      if (D.bark >= 0) { D.bark += dt; const b = D.bark; D.head.rotation.x = -0.25 * Math.max(0, Math.sin(b * 18)) * (b < 1.3 ? 1 : 0); if (b > 1.4) { D.bark = -1; D.head.rotation.x = 0; } }
    };
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const q of SX.grounds.slice(0, 2)) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = F.fixY != null ? F.fixY : brH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * (F.pz.run ? 11 : 8), F.pz.run ? 1 : 0.8); if (F.fixY != null) F.root.position.y = F.fixY; }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) brTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible && !F.walking) brTickPerson(F, t, dt, dtR);
      for (const D of SX.dogs) brDogTick(D, t, dt, dtR);
      { const g = SX.pc.rid.g; if (g.visible) { const k = Math.min(1, g.scale.y * 2); g.scale.x = g.scale.z = Math.max(0.001, k); } }          // 山脊长出来、沉下去时连底一起缩：不留一片贴地的影子
      // ── 衣服：登山外套 ↔ 蓝队服（signed up 那一下长上去）
      { const k0 = SX.uniK; const k = damp(k0, SX.uniTo, SX.uniTo > k0 ? 2.2 : 3, dt); if (Math.abs(k - k0) > 0.0005) brUni(k); }
      // ── 队标、讲台的暖光、手机、手电
      { SX.embK = damp(SX.embK, SX.embTo, 3, dt); SX.embM.emissiveIntensity = 0.15 + 0.85 * SX.embK; }
      { SX.poolK = damp(SX.poolK, SX.poolTo, 1.5, dt); SX.stagePool.material.opacity = 0.32 * SX.poolK; SX.stagePool.visible = SX.poolK > 0.01; }
      { SX.memK = damp(SX.memK, SX.memTo, 1.2, dt); const on = SX.memK > 0.01 && SX.me.root.visible; SX.memPool.visible = on; if (on) { const p = SX.me.root.position; SX.memPool.position.set(p.x, brH(p.x, p.z) + 0.0018, p.z); SX.memPool.material.opacity = 0.5 * SX.memK; } }
      { SX.phoneK = damp(SX.phoneK, SX.phoneTo, 4, dt); const on = SX.phone.visible && SX.phoneK > 0.01 && SX.me.root.visible; SX.phoneH.visible = on; if (on) { SX.phoneH.position.copy(toTH(SX.phone, 0, 0, 0)); SX.phoneH.material.opacity = 0.55 * SX.phoneK; } }
      if (SX.pc.mtn.g.visible || SX.r1.root.visible) {
        SX.beamK = damp(SX.beamK, SX.beamTo, 2, dt); SX.tpK = damp(SX.tpK, SX.tpTo, 1.6, dt);
        SX.torch.forEach((tc, i) => { const R = [SX.r1, SX.r2][i], on = R.root.visible && SX.beamK > 0.01, bm = tc.userData.beam; tc.visible = on; bm.visible = on;
          if (on) { bm.material.opacity = 0.2 * SX.beamK * (1 - 0.3 * SX.tpK); tc.userData.halo.material.opacity = 0.8 * SX.beamK; R.root.updateMatrixWorld(true); const a = toTH(R.hand[1], 0, -0.02 * R.H, 0);          // 手电照向哪儿：走在路上时照前面的路（左右扫一扫），找到了就照着他们
            let tg; if (SX.tpK > 0.3) tg = brCenter([SX.me, SX.f1], -0.11); else { const yw = R.root.rotation.y + 0.35 * Math.sin(t * 1.3 + i * 2); tg = brV(a.x + Math.sin(yw) * 0.16, 0, a.z + Math.cos(yw) * 0.16); tg.y = brH(tg.x, tg.z); }
            const d = tg.sub(a); const L = Math.min(0.2, d.length()); d.normalize(); bm.scale.set(1, L / 0.16, 1); bm.position.copy(a).addScaledVector(d, L / 2); bm.quaternion.setFromUnitVectors(brV(0, 1, 0), d.negate()); } });
        const on = SX.tpK > 0.01; SX.torchPool.visible = on; if (on) { const c = brCenter([SX.me, SX.f1]); SX.torchPool.position.set(c.x, brH(c.x, c.z) + 0.002, c.z); SX.torchPool.material.opacity = 0.7 * SX.tpK; }
      } else { SX.torchPool.visible = false; for (const tc of SX.torch) tc.userData.beam.visible = false; }
      if (SX.searchLook != null && SX.searchLook >= 0) { SX.searchLook += dt; SX.me.lookTo = 0.7 * Math.sin(SX.searchLook * 3); }
      // ── 四周小场景：亮一下（地面泛暖）
      for (const k of 'ABCDE') { const to = SX.hiTo[k] || 0, k0 = SX.hiK[k] || 0, v = damp(k0, to, 3, dtR); SX.hiK[k] = v; const isle = SX['is' + k]; if (Math.abs(v - (isle.userData.hiE ?? -1)) > 0.003) { isle.userData.hiE = v; isle.top.material.emissive.setRGB(0.34 * v, 0.24 * v, 0.1 * v); const q = SX.hiPool[k]; q.visible = v > 0.01 && SX.pc[k].g.visible; q.material.opacity = 0.45 * v; } }
      if (SX.shakeT >= 0) { SX.shakeT += dt; const k = Math.max(0, 1 - SX.shakeT / 1.0); SX.rubble.position.x = 0.0015 * k * Math.sin(SX.shakeT * 60); if (SX.shakeT > 1) { SX.shakeT = -1; SX.rubble.position.x = 0; } }
      if (SX.windT >= 0) { SX.windT += dt; const k = Math.sin(Math.PI * clamp01(SX.windT / 2.2)); SX.palms.forEach((p, i) => { p.rotation.z = -0.35 * k * (1 + 0.15 * Math.sin(t * 7 + i)); p.userData.crown.rotation.z = -0.3 * k; }); if (SX.windT > 2.2) SX.windT = -1; }
      // ── 担架：抬起来、抬着走
      if (SX.str.visible) {
        SX.strUpK = damp(SX.strUpK ?? 0, SX.strUp ?? 0, 4, dt);
        if (SX.carry) { const w = SX.carry; w.t += dt / w.dur; const k = ease(clamp01(w.t)); const x = STR0[0] + (STR1[0] - STR0[0]) * k, z = STR0[1] + (STR1[1] - STR0[1]) * k; brStrAt(x, z, STRY, 0.045 * SX.strUpK); brCarriers().forEach((F, i) => { const [cx, cz] = brCarryPos(i); F.root.position.x = cx; F.root.position.z = cz; F.walking = w.t < 1; if (F.walking) { walkLegs(F, t * 8 + i, 0.7); F.baseY = brH(cx, cz); } }); if (w.t >= 1) { SX.carry = null; brCarriers().forEach((F) => { F.walking = false; walkLegs(F, 0, 0); }); } }
        else { const p = SX.str.position; brStrAt(p.x, p.z, SX.str.rotation.y, 0.045 * SX.strUpK); }
      }
      // ── 被救的人身上的暖光（every life）；最后一个在他自己脚下
      { const who = [SX.saved1, SX.patD, SX.onStr, SX.trapped]; for (let i = 0; i < 5; i++) { SX.lifeK[i] = damp(SX.lifeK[i], SX.lifeTo[i], 2.5, dt); const h = SX.lifeH[i], k = SX.lifeK[i]; let F = i < 3 ? who[i] : i === 3 ? SX.famD : SX.me; if (i === 3 && !SX.famD.root.visible) F = SX.kid1; const on = k > 0.01 && F.root.visible; h.visible = on; if (on) { const q = i === 2 ? SX.str.position : F.root.position; h.position.set(q.x, Math.max(brH(q.x, q.z), i === 0 ? WATERY : 0) + 0.0025, q.z); h.material.opacity = 0.85 * k; } } }
      // ── 头灯（夜里）
      { SX.lampK = damp(SX.lampK, SX.lampTo, 1.5, dt); for (const h of SX.lamps) { h.visible = SX.lampK > 0.01; h.material.opacity = 0.9 * SX.lampK; } }
      // ── 队员们亮起来（everyone else in Blue Sky Rescue / heroes）
      { SX.volK = damp(SX.volK ?? 0, SX.volHi ?? 0, 3, dtR); const v = SX.volK; if (Math.abs(v - (SX.volE ?? -1)) > 0.004) { SX.volE = v; for (const F of [SX.vTeach, SX.vBoat, SX.vMed, SX.vSearch, SX.vC1, SX.vC2, SX.vC3, SX.vTurk]) F.topM.emissive.setRGB(0.12 * v, 0.2 * v, 0.42 * v); } }
      // ── 台下的她穿上蓝背心
      { const Q = SX.audW2; if (Q.vest && Q.vest.visible && SX.vestOn != null) { SX.vestOn = Math.min(1, SX.vestOn + dt / 0.8); const k = back(clamp01(SX.vestOn)); Q.vest.scale.set(Math.max(0.001, k), Math.max(0.001, k), Math.max(0.001, k)); } }
      // ── 小场景里每个本领演一下：急救的包扎（手一下下绕）、救生圈抛出去
      if (SX.medT != null && SX.medT >= 0) { SX.medT += dt; SX.vMed.pointFn = () => toTH(SX.patD.hand[1], 0.01 * Math.sin(SX.medT * 8), 0, 0.01 * Math.cos(SX.medT * 8)); if (SX.medT > 2) { SX.medT = -1; SX.vMed.pointFn = () => toTH(SX.patD.hand[1], 0, 0, 0); } }
      if (SX.pickBoxes) for (const { F, bx } of SX.pickBoxes) { bx.visible = F.root.visible && F.root.scale.x > 0.3; if (bx.visible) bx.position.set(F.root.position.x, F.root.position.y + F.H * 0.5, F.root.position.z); }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const VOLS = [SX.vTeach, SX.vBoat, SX.vMed, SX.vSearch, SX.vC1, SX.vC2, SX.vC3, SX.vTurk];
      const entities = {          // 画面里能点、能亮的东西
        me: [SX.me.root], aud: roots(SX.aud), ladies: roots([SX.audW1, SX.audW2]), gents: roots([SX.audM1, SX.audM2]), bsr: [SX.emb], banner: [SX.emb],
        mtn: [SX.ridge], friends: roots([SX.f2, SX.f3, SX.f1]), hurt: [SX.f1.root], head: [SX.f1.head], phone: [SX.phone], dog2: [SX.dog2.root, SX.dog2b.root], resc: roots([SX.r1, SX.r2]), us2: roots([SX.me, SX.f1, SX.f2, SX.f3]),
        school: [SX.schoolB], comm: [SX.commB], kids: roots([SX.kid1, SX.kid2]), adult: [SX.adult.root], teach: [SX.vTeach.root], kit: [SX.kit], learners: roots([SX.kid1, SX.kid2, SX.adult]),
        water: [SX.water], boatV: [SX.vBoat.root], saved1: [SX.saved1.root], medic: [SX.vMed.root], aidKit: [SX.aidKit], patD: [SX.patD.root], searcher: [SX.vSearch.root], dogC: [SX.dogC.root], trapped: [SX.trapped.root],
        quake: [SX.rubble], palms: SX.palms, turk: [SX.turkM], vTurk: [SX.vTurk.root], disasters: [SX.rubble, ...SX.palms],
        team4: roots([SX.vSearch, SX.vC1, SX.vC2, SX.vC3]), str: [SX.str], rescueOK: [SX.str, SX.onStr.root], food: [SX.food], bag: [SX.bag], fam: [SX.famD.root],
        vols: roots(VOLS), saved: roots([SX.saved1, SX.patD, SX.onStr]), skills: roots([SX.vTeach, SX.vBoat, SX.vMed, SX.vSearch]), usAll: roots([SX.me, ...VOLS]), newV: [SX.audW2.root], together: roots([SX.me, ...VOLS, SX.audW2]), everything: [SX.schoolB, SX.water, SX.rubble, SX.aidKit, SX.turkM],
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
