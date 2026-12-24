    // ── Vincent’s Diary: Moscow（八上 Unit 1 Section B 1b）：Vincent 在莫斯科的两篇日记（7 月 17 日四段、18 日三段）。台上跟着日记换地方，世界不清空，新地铺满了旧地才收。
    //   不定代词由世界演出来（单元语法）：everyone——一行人一个个都亮起来、都兴奋；someone——人群里有一个人（不必是谁）拿出手风琴；soon everyone got together——大家一个个围拢过来，手拉手转成一圈。
    //   1 旅馆门前的街（晴天的早上）：四个人从旅馆门里出来站成一行；The weather was fine——阳光照亮楼面；everyone felt excited——一个个亮起来
    //   2 胜利博物馆的展厅：从左边的门进来；纪念墙上一枚金星；讲解员边走边讲，大家跟着走过展厅
    //   3 纪念与哀悼大厅：暗红、黑色的石墙，墙边蜡烛形的灯；成千上万串玻璃“泪滴”从天花板一串串垂下来；大家抬头看，静下来；We should not forget that——低头
    //   4 公园边的餐馆（中午）：长桌、白桦；冰淇淋一杯接一杯，空杯子摞起来；晚饭（天黑下来，串灯亮）他把盘子推开、手按着肚子；So now——旅馆房间，他坐在床边写日记，看着枕头
    //   5 夜里下雨，雨停了，旅馆门前的街一地水洼；早上清凉，他走出门深吸一口气，伸个懒腰
    //   6 地铁站：列车进站，大家走进宫殿一样的大厅（拱顶、吊灯、大理石柱）；他仰头走着，吊灯一盏盏在他头顶亮起来；After that——红场：克里姆林宫红墙、斯帕斯塔、圣瓦西里大教堂
    //   7 学校的活动室（下午）：遇见俄罗斯学生；传球做游戏；混在一起成了朋友；someone 拿出手风琴；大家一个个围拢、手拉手转圈唱跳；窗外天暗下来、墙上的钟转过去，没人看；停在 such a good experience
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const SX = { pops: new Set(), movers: [], all: [], tw: new Map() };
    const moV = (x, y, z) => new V3(x, y, z);
    const moInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const moOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const moPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const moRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const moMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(moV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), moV(sx, sy, sz));
    const moMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2] || C(0xffffff); pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const moMerged = (parts, rough = 0.85, env = true, extra = {}) => { const m = new THREE.Mesh(moMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true, ...extra }) : moInk(M(0xffffff, rough, { vertexColors: true, ...extra }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const C = (h) => new THREE.Color(h);
    const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 12, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8), CONE = new THREE.ConeGeometry(1, 1, 10), CONE4 = new THREE.ConeGeometry(1, 1, 4);
    const moBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const HP = 0.13;          // 人的身高
    const FLR = 0.01;          // 地面
    const GO = { rx: 0.58, rz: 0.37, wob: 0.06, seed: 8, rise: 0.12 };          // 每一处的地都是同一个轮廓：换地方时新地盖住旧地，不露边
    const ROW = [[-0.135, 0.03], [-0.045, 0.045], [0.045, 0.045], [0.135, 0.03]];          // 一行四个人：cA、Vincent、cB、cC
    const DOOR = [0.0, -0.2];          // 旅馆的门
    const CAMV = [0.0, 1.5];

    // ═════ 地：带纹理的同一块土台 ═════
    const moTex = (w, h, draw, rx = 1, ry = 1) => { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
    const moGround = (tex, col = 0xffffff, rough = 0.95) => {
      const g = pageBase({ ...GO, h: () => FLR, mat: envM(col, rough, tex ? { map: tex } : {}), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, uv = [];
      for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / (2 * GO.rx * 1.2) + 0.5, p.getZ(i) / (2 * GO.rz * 1.2) + 0.5);
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
    };
    const SETS = {};          // 每一处的布景片（piece）
    const moSet = (name, g) => { const P = piece(g, 0, 0, false); SETS[name] = P; return P; };

    // ═════ 人 ═════
    const moPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe2bc98, 0.62), top = mk(o.top ?? 0x5a6474, 0.85), legs = mk(o.legs ?? 0x3e4450, 0.85), shoe = mk(o.shoe ?? 0x2e2a26, 0.6);
      const P = body(H, { thigh: legs, shin: o.skirt ? skin : legs, foot: shoe, torso: top, upper: top, fore: o.short ? skin : top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top; P.legsM = legs;
      const hair = mk(o.hair ?? 0x1e1a18, 0.9); hairCap(P, hair, 1.02);
      if (!o.long) { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.006 * H, 0.046 * H, 0.026 * H); f.scale.set(1.75, 0.5, 1.0); f.rotation.z = -0.12; }
      if (o.pony) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.018 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.02 * H - i * 0.028 * H, -0.064 * H); b.scale.set(1, 1.35, 1); }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.012 * H, -0.01 * H); b.scale.set(0.65, 1.3, 1.1); }
      if (o.braid) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = mesh(new THREE.SphereGeometry(0.014 * H, 8, 6), hair, P.head, s * 0.05 * H, -0.03 * H - i * 0.022 * H, -0.03 * H); b.scale.set(1, 1.3, 1); }
      if (o.skirt) { const sk = mk(o.skirt, 0.85); const s = mesh(new THREE.CylinderGeometry(0.068 * H, 0.1 * H, 0.17 * H, 16), sk, P.hips, 0, -0.06 * H, 0); s.scale.z = 0.8; }
      if (o.pack) { const pm = mk(o.pack, 0.8); moBox(P.spine, pm, 0, 0.21 * H, -0.06 * H, 0.1 * H, 0.13 * H, 0.045 * H); }
      if (o.jacket) { const jm = mk(o.jacket, 0.85); jm.side = THREE.DoubleSide; const v = mesh(lathe([[0.076, 0.06], [0.07, 0.14], [0.082, 0.225], [0.084, 0.262], [0.062, 0.3]].map(([r, y]) => [r * H * 1.04, y * H]), 22, 0.35, Math.PI * 2 - 0.7), jm, P.spine); v.scale.z = 0.74; }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = FLR; P.lift = 0; P.glow = 0; P.glowTo = 0;
      P.pool = glowPool(0.045, 0xffc46a, 0); P.pool.visible = false; TH.add(P.pool);          // 亮起来时脚下一圈暖光
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.userData.noOutline) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };

    // 走路、站、转身、进出场（和前几课同样的做法）
    const moPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(moV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(moV(L[0], 0, L[1])); return out; };
    const moGo = (F, pts, dur, d = 0, o = {}) => { const P = moPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.seat = 0; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const moStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = FLR; F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const moTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const moIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const moOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const moPut = (F, x, z, face, d = 0) => { moStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) moIn(F, d); };
    const moShow = (o, d = 0, s1 = 1) => { const was = o.visible && !SX.tw.get(o)?.out; o.visible = true; if (was && !SX.tw.has(o)) return; if (!was) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const moHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const moHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const moTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const moMid = (F) => toTH(F.root, 0, F.H * 0.55, 0);
    const moCenter = (Fs, dy = 0) => { const v = moV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(moTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : moV(0, 0.2, -0.05); };
    const moSeat = (F, x, z, face, d = 0, y = FLR + 0.034) => { moPut(F, x, z, face, d); F.seat = 1; F.seatK = 1; F.seatY = y; };

    // ═════ 1、5 旅馆门前的街（莫斯科常见的黄墙白线脚的老楼） ═════
    const moStreet = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { x.fillStyle = '#b9b6ae'; x.fillRect(0, 0, w, h); const r = moRand(3); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const v = Math.floor(r() * 22); x.fillStyle = `rgb(${160 + v},${157 + v},${150 + v})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } x.fillStyle = 'rgba(120,116,108,0.5)'; x.fillRect(0, h * 0.18, w, 6); }, 2, 2)));
      const parts = [], wall = C(0xe8cf8a), trim = C(0xf4f1e8), win = C(0x5c6a78), roof = C(0x7e8a86), dark = C(0x4a3a30);
      const FZ = -0.255, FW = 0.7, FH = 0.25;
      parts.push([BOX, moMx(0, FLR + FH / 2, FZ, 0, 0, 0, FW, FH, 0.05), wall]);          // 楼身
      parts.push([BOX, moMx(0, FLR + FH + 0.004, FZ + 0.002, 0, 0, 0, FW + 0.01, 0.008, 0.058), trim]);          // 檐口
      parts.push([BOX, moMx(0, FLR + FH + 0.02, FZ - 0.01, 0, 0, 0, FW - 0.02, 0.03, 0.04), roof]);
      parts.push([BOX, moMx(0, FLR + 0.07, FZ + 0.026, 0, 0, 0, FW, 0.006, 0.006), trim]);          // 一层上面的白线脚
      for (const x of [-0.33, -0.11, 0.11, 0.33]) parts.push([BOX, moMx(x, FLR + FH / 2, FZ + 0.026, 0, 0, 0, 0.012, FH, 0.006), trim]);          // 白壁柱
      for (let f = 0; f < 3; f++) for (let i = 0; i < 12; i++) { const x = -0.31 + i * 0.0565; if (Math.abs(x) < 0.035 && f === 0) continue; const y = FLR + 0.1 + f * 0.052; parts.push([BOX, moMx(x, y, FZ + 0.026, 0, 0, 0, 0.022, 0.032, 0.004), win]); parts.push([BOX, moMx(x, y + 0.02, FZ + 0.028, 0, 0, 0, 0.028, 0.005, 0.006), trim]); }
      for (let i = 0; i < 10; i++) { const x = -0.3 + i * 0.0667; if (Math.abs(x) < 0.05) continue; parts.push([BOX, moMx(x, FLR + 0.038, FZ + 0.026, 0, 0, 0, 0.03, 0.04, 0.004), win]); }          // 一层的大窗
      parts.push([BOX, moMx(DOOR[0], FLR + 0.03, FZ + 0.027, 0, 0, 0, 0.04, 0.06, 0.004), dark]);          // 旅馆的门
      parts.push([BOX, moMx(DOOR[0], FLR + 0.068, FZ + 0.05, 0, 0, 0, 0.07, 0.004, 0.05), C(0x6a3a34)]);          // 门上的雨棚
      for (const s of [-1, 1]) parts.push([CYL8, moMx(DOOR[0] + s * 0.032, FLR + 0.034, FZ + 0.072, 0, 0, 0, 0.0015, 0.068, 0.0015), C(0x3a3a3e)]);
      SX.facade = moMerged(parts, 0.85); g.add(SX.facade); moPick(SX.facade);
      const tr = [];          // 两棵椴树、一盏路灯
      for (const [x, z] of [[-0.36, -0.12], [0.37, -0.1]]) { tr.push([CYL8, moMx(x, FLR + 0.05, z, 0, 0, 0, 0.006, 0.1, 0.006), C(0x5a4a3c)]); for (const [dx, dy, dz, r] of [[0, 0.13, 0, 0.055], [-0.03, 0.11, 0.015, 0.04], [0.03, 0.115, -0.01, 0.042], [0.01, 0.16, 0.01, 0.038]]) tr.push([SPH, moMx(x + dx, FLR + dy, z + dz, 0, 0, 0, r, r * 0.9, r), C(0x6f8a5c)]); }
      tr.push([CYL8, moMx(0.22, FLR + 0.07, 0.0, 0, 0, 0, 0.0025, 0.14, 0.0025), C(0x2e2e32)]); tr.push([SPH, moMx(0.22, FLR + 0.145, 0.0, 0, 0, 0, 0.009, 0.012, 0.009), C(0xf2ead6)]);
      SX.trees = moMerged(tr, 0.9); g.add(SX.trees);
      SX.puddles = []; SX.pudM = moInk(M(0x5d7184, 0.06, { emissive: 0x3a5068, emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }));          // 雨后的水洼（第 5 段才有）
      for (const [x, z, sx, sz] of [[-0.24, 0.08, 0.07, 0.035], [0.1, 0.13, 0.09, 0.04], [-0.05, -0.06, 0.06, 0.025], [0.3, 0.02, 0.05, 0.03], [-0.38, -0.02, 0.04, 0.02]]) { const pg = new THREE.CircleGeometry(1, 28); pg.scale(sx, sz, 1); const p = mesh(pg, SX.pudM, g, x, FLR + 0.0012, z); p.rotation.x = -Math.PI / 2; p.userData.s0 = p.scale.clone(); p.visible = false; p.userData.noOutline = true; SX.puddles.push(p); }
      return g;
    };

    // ═════ 2 胜利博物馆的展厅 ═════
    const moHalls = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#a89c94' : '#bdb2a8'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(80,70,64,0.4)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, 3, 3), 0xffffff, 0.5));
      const parts = [], wall = C(0xd8cfc0), trim = C(0xb8a888), dark = C(0x6a5a50);
      parts.push([BOX, moMx(0.02, FLR + 0.11, -0.27, 0, 0, 0, 0.66, 0.22, 0.03), wall]);          // 后墙
      parts.push([BOX, moMx(0.02, FLR + 0.223, -0.265, 0, 0, 0, 0.67, 0.01, 0.04), trim]);
      parts.push([BOX, moMx(-0.36, FLR + 0.11, -0.12, 0, 0, 0, 0.03, 0.22, 0.26), wall]);          // 左墙，中间开一道门
      for (const s of [-1, 1]) parts.push([BOX, moMx(-0.345, FLR + 0.06, -0.075 + s * 0.035, 0, 0, 0, 0.012, 0.12, 0.012), trim]);
      parts.push([BOX, moMx(-0.345, FLR + 0.125, -0.075, 0, 0, 0, 0.014, 0.012, 0.085), trim]);
      parts.push([BOX, moMx(-0.36, FLR + 0.06, -0.075, 0, 0, 0, 0.034, 0.12, 0.06), C(0x3a322e)]);          // 门洞（深色）
      for (const [x, cw] of [[-0.2, 0.09], [0.22, 0.09]]) { parts.push([BOX, moMx(x, FLR + 0.125, -0.253, 0, 0, 0, cw + 0.012, 0.075, 0.004), trim]); }          // 两幅画的画框
      SX.hallWall = moMerged(parts, 0.85); g.add(SX.hallWall); moPick(SX.hallWall);
      const pm = (col) => envM(0xffffff, 0.85, { map: canvasTex(128, 96, (x, w, h) => { x.fillStyle = col[0]; x.fillRect(0, 0, w, h); x.fillStyle = col[1]; x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = col[2]; x.beginPath(); x.moveTo(0, h * 0.6); x.quadraticCurveTo(w * 0.4, h * 0.35, w, h * 0.55); x.lineTo(w, h * 0.7); x.lineTo(0, h * 0.75); x.fill(); }) });
      for (const [x, col] of [[-0.2, ['#c9cdd0', '#8a8c70', '#6c7a66']], [0.22, ['#d4c8b0', '#7a7462', '#9a8a6a']]]) { const p = mesh(new THREE.PlaneGeometry(0.09, 0.063), pm(col), g, x, FLR + 0.125, -0.25); p.userData.noOutline = true; }          // 画（风景、旧城）
      SX.plaqueM = moInk(M(0xffffff, 0.6, { map: canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#7a2e2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b25a'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#e8c66a'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 15 : 36; x.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + 2 + Math.sin(a) * rr); } x.closePath(); x.fill(); }) }));
      SX.plaqueM.userData.inkKeepTextures = true; SX.plaqueM.emissive = C(0xffffff); SX.plaqueM.emissiveMap = SX.plaqueM.map; SX.plaqueM.emissiveIntensity = 0;
      SX.plaque = mesh(new THREE.PlaneGeometry(0.11, 0.041), SX.plaqueM, g, 0.01, FLR + 0.14, -0.253); SX.plaque.userData.noOutline = true; moPick(SX.plaque);          // 纪念墙：一枚金色的星，不写年份（课文说的是 World War II，墙上的年份会让学生对不上）
      SX.cases = new THREE.Group(); g.add(SX.cases);          // 两个展柜：旧信、军帽、一枚勋章（不演战争画面）
      for (const [x, z] of [[-0.12, -0.15], [0.17, -0.15]]) { const c = new THREE.Group(); c.position.set(x, FLR, z); SX.cases.add(c);
        moBox(c, moInk(M(0x5a4636, 0.7)), 0, 0.022, 0, 0.09, 0.044, 0.05); moBox(c, moInk(M(0xe9e2d2, 0.9)), -0.018, 0.0455, 0.004, 0.026, 0.001, 0.032).rotation.y = 0.2; moBox(c, moInk(M(0xe0d8c4, 0.9)), 0.0, 0.0458, -0.006, 0.024, 0.001, 0.03).rotation.y = -0.15;
        const cap = mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.007, 14), moInk(M(0x5a6248, 0.8)), c, 0.024, 0.049, 0.004); cap.scale.z = 1.15;
        const star = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.001, 5), moInk(M(0xc8a24a, 0.4)), c, -0.032, 0.0462, -0.01);
        const gl = mesh(BOX, new THREE.MeshStandardMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.18, roughness: 0.1, depthWrite: false }), c, 0, 0.065, 0); gl.scale.set(0.088, 0.04, 0.048); gl.userData.noOutline = true; gl.raycast = () => {}; }
      moPick(SX.cases);
      return g;
    };

    // ═════ 3 纪念与哀悼大厅：暗红、黑色的石墙；天花板垂下成千上万串玻璃“泪滴” ═════
    const CEIL = 0.315;
    const moTearsHall = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(256, 256, (x, w, h) => { x.fillStyle = '#4a3c3a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(20,14,14,0.6)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, 3, 3), 0xffffff, 0.35));
      const parts = [], red = C(0x6a2a26), blk = C(0x262224), gold = C(0x9a7a44);
      parts.push([BOX, moMx(0, FLR + 0.09, -0.3, 0, 0, 0, 0.66, 0.18, 0.03), red]);          // 后墙：暗红花岗石，上下黑色
      parts.push([BOX, moMx(0, FLR + 0.012, -0.284, 0, 0, 0, 0.66, 0.024, 0.006), blk]); parts.push([BOX, moMx(0, FLR + 0.174, -0.284, 0, 0, 0, 0.66, 0.014, 0.006), blk]);
      for (const s of [-1, 1]) { parts.push([BOX, moMx(s * 0.345, FLR + 0.09, -0.16, 0, 0, 0, 0.03, 0.18, 0.26), red]); parts.push([BOX, moMx(s * 0.33, FLR + 0.012, -0.16, 0, 0, 0, 0.004, 0.024, 0.26), blk]); }
      SX.lampPos = [];
      for (const x of [-0.24, -0.08, 0.08, 0.24]) { parts.push([CYL8, moMx(x, FLR + 0.085, -0.278, 0, 0, 0, 0.007, 0.05, 0.007), C(0xd8cfc0)]); parts.push([CYL8, moMx(x, FLR + 0.058, -0.278, 0, 0, 0, 0.011, 0.006, 0.011), gold]); SX.lampPos.push([x, FLR + 0.118, -0.272]); }          // 蜡烛形的灯
      for (const z of [-0.22, -0.08]) for (const s of [-1, 1]) { parts.push([CYL8, moMx(s * 0.325, FLR + 0.085, z, 0, 0, 0, 0.007, 0.05, 0.007), C(0xd8cfc0)]); SX.lampPos.push([s * 0.322, FLR + 0.118, z]); }
      SX.hall3 = moMerged(parts, 0.5); g.add(SX.hall3); moPick(SX.hall3);
      return g;
    };
    const moTears = () => {          // 三层，每层一个网格：一串串从上往下垂下来，层与层错开一点
      const r = moRand(17), layers = [[], [], []], bead = new THREE.OctahedronGeometry(1, 0), thr = new THREE.BoxGeometry(1, 1, 1);
      for (let i = 0; i < 1000; i++) {
        const x = -0.31 + r() * 0.62, z = -0.28 + r() * 0.29; if (Math.hypot(x / 0.36, (z + 0.13) / 0.2) > 1.08) continue;
        const L = 0.055 + r() * 0.06 + 0.015 * Math.cos(x * 6), n = Math.floor(L / 0.0135), k = Math.floor(r() * 3);
        layers[k].push([thr, moMx(x, -L / 2, z, 0, 0, 0, 0.00035, L, 0.00035)]);
        for (let j = 1; j <= n; j++) { const s = 0.0016 + 0.0007 * r(); layers[k].push([bead, moMx(x, -j * 0.0135 + 0.003 * r(), z, 0, r() * 3, 0, s, s * 1.5, s)]); }
      }
      SX.tearM = new THREE.MeshStandardMaterial({ color: 0xe6edf4, roughness: 0.15, metalness: 0.2, emissive: 0xaec4dc, emissiveIntensity: 0.55 }); SX.tearM.userData.base = SX.tearM.color.clone(); SX.tearM.userData.inkFg = true;
      SX.tears = new THREE.Group(); SX.tears.position.y = CEIL; SX.tearL = [];
      for (const ps of layers) { const g = moMerge(ps); g.deleteAttribute('color'); const m = new THREE.Mesh(g, SX.tearM); m.userData.noOutline = true; m.castShadow = false; m.scale.y = 0.001; m.visible = false; SX.tears.add(m); SX.tearL.push(m); }
      moPick(SX.tears); SX.tears.visible = false; TH.add(SX.tears);
      SX.tearHalo = []; for (let i = 0; i < 7; i++) { const h = glowHalo(0.1, 0xc8dcf4, 0); h.position.set(-0.27 + i * 0.09, CEIL - 0.06 - 0.02 * Math.sin(i * 1.7), -0.13 - 0.04 * Math.cos(i * 2.1)); h.visible = false; TH.add(h); SX.tearHalo.push(h); }          // 玻璃反出来的一层微光
    };

    // ═════ 4 公园边的餐馆（中午、晚饭）；旅馆房间（夜里） ═════
    const TBL = { x: 0.0, z: 0.07, w: 0.36, d: 0.075, h: 0.05 }, DT = { x: -0.15, z: -0.07, h: 0.045 };          // 餐馆的长桌；旅馆房间窗边的小桌
    const SEAT4 = [[-0.135, 0.015], [-0.045, 0.01], [0.045, 0.01], [0.135, 0.015]];          // 长桌后面四个座位（朝着我们）
    const moCafe = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { x.fillStyle = '#8f9a7c'; x.fillRect(0, 0, w, h); const r = moRand(5); for (let i = 0; i < 2600; i++) { const v = Math.floor(r() * 40); x.fillStyle = `rgba(${90 + v},${110 + v},${80 + v},0.5)`; x.fillRect(r() * w, r() * h * 0.62, 2, 4); } x.fillStyle = '#c4bcae'; x.fillRect(0, h * 0.58, w, h * 0.42); x.strokeStyle = 'rgba(120,110,96,0.45)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 32, h * 0.58); x.lineTo(i * 32, h); x.stroke(); } for (let j = 0; j < 7; j++) { x.beginPath(); x.moveTo(0, h * 0.58 + j * 32); x.lineTo(w, h * 0.58 + j * 32); x.stroke(); } })));
      const parts = [], birch = C(0xeeeae2), bk = C(0x3a3634), leaf = C(0x93a66a), leaf2 = C(0x7f9658), r = moRand(9);
      for (const [x, z, s] of [[-0.34, -0.24, 0.75], [-0.2, -0.29, 0.85], [-0.04, -0.28, 0.7], [0.12, -0.29, 0.82], [0.26, -0.25, 0.72], [-0.42, -0.12, 0.6], [0.05, -0.22, 0.6]]) {          // 公园里的白桦：白树干、黑斑、浅绿的树冠
        parts.push([CYL8, moMx(x, FLR + 0.11 * s, z, 0, 0, 0.04, 0.0045 * s, 0.22 * s, 0.0045 * s), birch]); for (let k = 0; k < 4; k++) parts.push([BOX, moMx(x + 0.004 * s, FLR + (0.03 + k * 0.045) * s, z + 0.002, 0, 0, 0, 0.004 * s, 0.006 * s, 0.006 * s), bk]);
        for (let k = 0; k < 5; k++) { const rr = (0.03 + r() * 0.02) * s; parts.push([SPH, moMx(x + (r() - 0.5) * 0.05 * s, FLR + (0.17 + r() * 0.08) * s, z + (r() - 0.5) * 0.03, 0, 0, 0, rr, rr * 1.2, rr), k % 2 ? leaf : leaf2]); } }
      for (let i = 0; i < 15; i++) { const x = -0.42 + i * 0.06; parts.push([BOX, moMx(x, FLR + 0.02, -0.17, 0, 0, 0, 0.003, 0.04, 0.003), C(0x2e2e30)]); }          // 公园的铁栏杆
      parts.push([BOX, moMx(0, FLR + 0.036, -0.17, 0, 0, 0, 0.86, 0.003, 0.003), C(0x2e2e30)]); parts.push([BOX, moMx(0, FLR + 0.008, -0.17, 0, 0, 0, 0.86, 0.003, 0.003), C(0x2e2e30)]);
      SX.park = moMerged(parts, 0.9); g.add(SX.park); moPick(SX.park);
      const rp = [], wood = C(0x8a6a4a), cloth = C(0xf0ece2), awn = C(0x3f6a52);          // 餐馆：右边一座小亭子，绿白条纹的遮阳篷；一张长桌
      rp.push([BOX, moMx(0.36, FLR + 0.06, -0.05, 0, -0.4, 0, 0.1, 0.12, 0.08), C(0xe8dcc4)]); rp.push([BOX, moMx(0.36, FLR + 0.04, 0.0, 0, -0.4, 0, 0.04, 0.07, 0.004), C(0x4a3a30)]);
      for (let i = 0; i < 6; i++) rp.push([BOX, moMx(0.33 + i * 0.012 * Math.cos(0.4), FLR + 0.128, -0.005 + i * 0.012 * Math.sin(0.4) - 0.0, 0.5, -0.4, 0, 0.012, 0.003, 0.07), i % 2 ? cloth : awn]);
      SX.rest = moMerged(rp, 0.85); g.add(SX.rest); moPick(SX.rest); rp.length = 0;          // 餐馆的小亭子（点它弹 restaurant）
      rp.push([BOX, moMx(TBL.x, FLR + TBL.h, TBL.z, 0, 0, 0, TBL.w, 0.004, TBL.d), cloth]); rp.push([BOX, moMx(TBL.x, FLR + TBL.h - 0.012, TBL.z + TBL.d / 2, 0, 0, 0, TBL.w, 0.022, 0.002), cloth]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) rp.push([BOX, moMx(TBL.x + sx * (TBL.w / 2 - 0.01), FLR + TBL.h / 2, TBL.z + sz * (TBL.d / 2 - 0.008), 0, 0, 0, 0.004, TBL.h, 0.004), wood]);
      for (const [x, z] of SEAT4) { rp.push([BOX, moMx(x, FLR + 0.03, z - 0.004, 0, 0, 0, 0.034, 0.004, 0.03), wood]); rp.push([BOX, moMx(x, FLR + 0.055, z - 0.021, 0, 0, 0, 0.034, 0.045, 0.004), wood]); for (const dx of [-0.014, 0.014]) for (const dz of [-0.016, 0.01]) rp.push([BOX, moMx(x + dx, FLR + 0.015, z + dz, 0, 0, 0, 0.003, 0.03, 0.003), wood]); }
      SX.table = moMerged(rp, 0.85); g.add(SX.table);          // 长桌和椅子（不弹词）
      SX.bulbs = []; for (let i = 0; i < 9; i++) { const x = -0.2 + i * 0.05, y = FLR + 0.16 - 0.012 * Math.sin((i / 8) * Math.PI); const b = glowHalo(0.016, 0xffd08a, 0); b.position.set(x, y, -0.13); b.visible = false; g.add(b); SX.bulbs.push(b); }          // 晚饭时亮起的一串小灯
      { const wire = []; for (let i = 0; i <= 8; i++) wire.push([-0.2 + i * 0.05, FLR + 0.16 - 0.012 * Math.sin((i / 8) * Math.PI), -0.13]); const wl = inkLine(wire, 0.0006, 0x3a3634); g.add(wl); for (const x of [-0.22, 0.22]) { const p = mesh(CYL8, envM(0x3a3634, 0.6), g, x, FLR + 0.08, -0.13); p.scale.set(0.0018, 0.16, 0.0018); } }
      return g;
    };
    const moPlate = (food) => { const g = new THREE.Group(), pm = moInk(M(0xf4f2ec, 0.5)); const p = mesh(new THREE.CylinderGeometry(0.014, 0.011, 0.003, 18), pm, g); p.position.y = 0.0015; if (food) { const f = mesh(SPH, moInk(M(food, 0.8)), g, 0, 0.004, 0); f.scale.set(0.009, 0.004, 0.007); } g.visible = false; TH.add(g); return g; };
    const moIceCream = () => {          // 一杯冰淇淋：玻璃杯、两个白球、一颗红莓（这一刻的强调色）
      const g = new THREE.Group(), glass = moInk(M(0xdfe6ea, 0.2)), cream = moInk(M(0xf6f0e4, 0.7)), berry = moInk(M(0xc8283a, 0.5));
      mesh(new THREE.CylinderGeometry(0.0025, 0.005, 0.004, 10), glass, g, 0, 0.002, 0); mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.008, 6), glass, g, 0, 0.007, 0); const cup = mesh(lathe([[0.002, 0], [0.008, 0.004], [0.0095, 0.009]], 16), glass, g, 0, 0.011, 0); cup.material.side = THREE.DoubleSide;
      g.userData.scoops = [mesh(SPH, cream, g, -0.003, 0.021, 0), mesh(SPH, cream, g, 0.003, 0.022, 0.001)]; for (const s of g.userData.scoops) s.scale.setScalar(0.0055);
      g.userData.berry = mesh(SPH, berry, g, 0, 0.027, 0.0005); g.userData.berry.scale.setScalar(0.0025);
      g.visible = false; TH.add(g); moPick(g); return g;
    };
    const moRoom = () => {          // 旅馆房间：床、床头柜和台灯、后墙一扇夜里的窗
      const g = new THREE.Group();
      g.add(moGround(moTex(256, 256, (x, w, h) => { x.fillStyle = '#a69482'; x.fillRect(0, 0, w, h); const r = moRand(2); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${130 + r() * 30},${112 + r() * 24},${96 + r() * 20},0.4)`; x.fillRect(r() * w, r() * h, 2, 2); } }, 4, 4)));
      const parts = [], wall = C(0xcfc4b0), wood = C(0x6a4e38), sheet = C(0xeeeae0), blanket = C(0x6e8098);
      parts.push([BOX, moMx(0.0, FLR + 0.11, -0.25, 0, 0, 0, 0.6, 0.22, 0.02), wall]); parts.push([BOX, moMx(-0.3, FLR + 0.11, -0.13, 0, 0, 0, 0.02, 0.22, 0.24), wall]);
      parts.push([BOX, moMx(0.1, FLR + 0.025, -0.13, 0, 0, 0, 0.12, 0.03, 0.2), wood]); parts.push([BOX, moMx(0.1, FLR + 0.043, -0.13, 0, 0, 0, 0.116, 0.012, 0.196), sheet]); parts.push([BOX, moMx(0.1, FLR + 0.051, -0.1, 0, 0, 0, 0.12, 0.006, 0.14), blanket]);          // 床
      parts.push([BOX, moMx(0.1, FLR + 0.06, -0.235, 0, 0, 0, 0.12, 0.07, 0.008), wood]);          // 床头
      parts.push([BOX, moMx(-0.02, FLR + 0.025, -0.215, 0, 0, 0, 0.04, 0.05, 0.035), wood]);          // 床头柜
      parts.push([BOX, moMx(-0.17, FLR + 0.12, -0.238, 0, 0, 0, 0.12, 0.1, 0.004), C(0xe8e2d4)]);          // 窗框
      parts.push([BOX, moMx(DT.x, FLR + DT.h, DT.z, 0, 0, 0, 0.07, 0.004, 0.05), wood]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push([BOX, moMx(DT.x + sx * 0.03, FLR + DT.h / 2, DT.z + sz * 0.02, 0, 0, 0, 0.003, DT.h, 0.003), wood]);          // 窗边的小桌
      parts.push([BOX, moMx(DT.x, FLR + 0.026, DT.z - 0.05, 0, 0, 0, 0.032, 0.004, 0.028), wood]); parts.push([BOX, moMx(DT.x, FLR + 0.05, DT.z - 0.066, 0, 0, 0, 0.032, 0.045, 0.004), wood]); for (const dx of [-0.013, 0.013]) for (const dz of [-0.012, 0.012]) parts.push([BOX, moMx(DT.x + dx, FLR + 0.013, DT.z - 0.05 + dz, 0, 0, 0, 0.003, 0.026, 0.003), wood]);          // 椅子
      SX.roomM = moMerged(parts, 0.85); g.add(SX.roomM);
      SX.pillow = mesh(SPH, moInk(M(0xf4f1ea, 0.85)), g, 0.1, FLR + 0.056, -0.2); SX.pillow.scale.set(0.04, 0.009, 0.022); moPick(SX.pillow);
      SX.bed = new THREE.Group(); g.add(SX.bed); { const b = mesh(BOX, moInk(M(0x6e8098, 0.9)), SX.bed, 0.1, FLR + 0.052, -0.1); b.scale.set(0.121, 0.007, 0.141); } moPick(SX.bed);
      SX.winM = new THREE.MeshBasicMaterial({ color: 0x26304a, toneMapped: false }); const wn = mesh(new THREE.PlaneGeometry(0.11, 0.09), SX.winM, g, -0.17, FLR + 0.12, -0.235); wn.userData.noOutline = true; wn.raycast = () => {};
      { const wf = envM(0xe8e2d4, 0.8); moBox(g, wf, -0.17, FLR + 0.12, -0.234, 0.004, 0.09, 0.003); moBox(g, wf, -0.17, FLR + 0.12, -0.234, 0.11, 0.004, 0.003); }
      const lamp = new THREE.Group(); g.add(lamp); lamp.position.set(-0.02, FLR + 0.05, -0.215); { const lm = moInk(M(0xe8d8b0, 0.8, { emissive: 0xffd8a0, emissiveIntensity: 0.6 })); const sh = mesh(new THREE.CylinderGeometry(0.008, 0.013, 0.016, 12, 1, true), lm, lamp, 0, 0.03, 0); sh.material.side = THREE.DoubleSide; const st = mesh(CYL8, moInk(M(0x5a4a3a, 0.6)), lamp, 0, 0.012, 0); st.scale.set(0.0015, 0.024, 0.0015); }
      SX.lampH = glowHalo(0.05, 0xffc880, 0.0); SX.lampH.position.set(-0.02, FLR + 0.085, -0.21); g.add(SX.lampH);
      SX.roomPool = glowPool(0.12, 0xffb860, 0.0); SX.roomPool.position.set(0.02, FLR + 0.0015, -0.14); g.add(SX.roomPool);
      return g;
    };

    // ═════ 6 地铁站（像宫殿：黄色拱顶、白色线脚、吊灯、大理石柱和拱）；红场 ═════
    const moMetro = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { x.fillStyle = '#c9bfae'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#d8d0c0' : '#a89070'; x.save(); x.translate(i * 64 + 32, j * 64 + 32); x.rotate(Math.PI / 4); x.fillRect(-18, -18, 36, 36); x.restore(); } }, 3, 3), 0xffffff, 0.35));
      const parts = [], marb = C(0xe6dccb), gold = C(0xc8a04a), yel = C(0xe8cc7a), dark = C(0x4a4040);
      for (let i = 0; i < 7; i++) { const x = -0.3 + i * 0.1; parts.push([CYL8, moMx(x, FLR + 0.065, -0.2, 0, 0, 0, 0.011, 0.13, 0.011), marb]); parts.push([BOX, moMx(x, FLR + 0.135, -0.2, 0, 0, 0, 0.028, 0.01, 0.028), gold]); parts.push([BOX, moMx(x, FLR + 0.004, -0.2, 0, 0, 0, 0.026, 0.008, 0.026), dark]); }          // 一排大理石柱（柱头金色）
      for (let i = 0; i < 6; i++) { const x = -0.25 + i * 0.1; const arc = new THREE.TorusGeometry(0.05, 0.007, 6, 16, Math.PI); parts.push([arc, moMx(x, FLR + 0.14, -0.2, 0, 0, 0, 1, 0.7, 1.4), marb]); }          // 柱子之间的拱
      parts.push([BOX, moMx(0, FLR + 0.2, -0.2, 0, 0, 0, 0.64, 0.03, 0.02), marb]);
      parts.push([BOX, moMx(0, FLR + 0.075, -0.3, 0, 0, 0, 0.62, 0.15, 0.02), C(0xd8ccb4)]);          // 拱后面站台那一侧的墙
      parts.push([BOX, moMx(0, FLR + 0.006, -0.255, 0, 0, 0, 0.62, 0.012, 0.09), C(0x8a8680)]);          // 站台边、轨道
      SX.arcade = moMerged(parts, 0.5); g.add(SX.arcade);
      // 拱顶：从后墙顶上往前弯过来的一大片黄色，白色的线脚框住一块块马赛克（不写字）
      const vt = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#e8c86e'; x.fillRect(0, 0, w, h); const cx = w / 2, cy = h, R = (a, r) => [cx + Math.cos(a) * r * w / 2, cy - Math.sin(a) * r * h];          // 半圆拱墙：从底边中点放射出去的白色线脚，几块彩色马赛克，边上一圈白色的珠串
        x.strokeStyle = '#f8f2e2'; x.lineWidth = 6; for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, [x0, y0] = R(a, 0.3), [x1, y1] = R(a, 0.96); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); }
        for (const r of [0.3, 0.62, 0.96]) { x.beginPath(); x.ellipse(cx, cy, r * w / 2, r * h, 0, Math.PI, 2 * Math.PI); x.stroke(); }
        for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI, [px, py] = R(a, 0.79); x.fillStyle = ['#6f93ad', '#c27a4c', '#6f8f5e', '#b8505a'][i % 4]; x.beginPath(); x.ellipse(px, py, 15, 22, -a + Math.PI / 2, 0, 7); x.fill(); x.strokeStyle = '#f8f2e2'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#f2dc96'; x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill(); }
        x.fillStyle = '#c89a3e'; x.beginPath(); x.ellipse(cx, cy, 0.28 * w / 2, 0.28 * h, 0, Math.PI, 2 * Math.PI); x.fill(); x.fillStyle = '#7a8fb0'; x.beginPath(); x.ellipse(cx, cy - 4, 0.18 * w / 2, 0.18 * h, 0, Math.PI, 2 * Math.PI); x.fill();
        x.fillStyle = '#f8f2e2'; for (let i = 0; i <= 60; i++) { const [px, py] = R((i / 60) * Math.PI, 0.985); x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill(); } });
      vt.colorSpace = THREE.SRGBColorSpace;
      SX.vaultM = moInk(M(0xffffff, 0.55, { map: vt, side: THREE.DoubleSide })); SX.vaultM.userData.inkKeepTextures = true; SX.vaultM.emissive = C(0xffe0a0); SX.vaultM.emissiveMap = vt; SX.vaultM.emissiveIntensity = 0;
      { const sh = new THREE.Shape(), HW = 0.32, H0 = 0.1; sh.moveTo(-HW, 0); for (let i = 0; i <= 32; i++) { const a = Math.PI - (i / 32) * Math.PI; sh.lineTo(Math.cos(a) * HW, Math.sin(a) * H0); } sh.lineTo(-HW, 0);          // 拱顶：柱廊上面一面半圆的拱墙（镜头从前上方看，天花板看不见，拱顶的样子画在这面墙上）
        const geo = new THREE.ShapeGeometry(sh, 24), pp = geo.attributes.position, uv = []; for (let i = 0; i < pp.count; i++) uv.push((pp.getX(i) + HW) / (2 * HW), pp.getY(i) / H0); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        const v = new THREE.Mesh(geo, SX.vaultM); v.position.set(0, FLR + 0.214, -0.205); v.userData.noOutline = true; g.add(v); SX.vault = v; moPick(v); }
      SX.chand = []; SX.chandM = moInk(M(0xb08a3a, 0.35, { emissive: 0xffc860, emissiveIntensity: 0 }));
      for (let i = 0; i < 4; i++) { const c = new THREE.Group(), x = -0.24 + i * 0.16; c.position.set(x, FLR + 0.235, -0.12); g.add(c);          // 吊灯：一圈金色的灯架、一圈灯泡，吊在拱顶下
        const ring = mesh(new THREE.TorusGeometry(0.022, 0.0025, 6, 20), SX.chandM, c, 0, 0, 0); ring.rotation.x = Math.PI / 2; const ring2 = mesh(new THREE.TorusGeometry(0.013, 0.002, 6, 16), SX.chandM, c, 0, 0.014, 0); ring2.rotation.x = Math.PI / 2;
        mesh(CONE, SX.chandM, c, 0, -0.012, 0).scale.set(0.008, 0.02, 0.008); const ch = mesh(CYL8, SX.chandM, c, 0, 0.035, 0); ch.scale.set(0.0012, 0.07, 0.0012);
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const b = mesh(SPH, SX.chandM, c, Math.cos(a) * 0.022, 0.005, Math.sin(a) * 0.022); b.scale.setScalar(0.0028); }
        const h = glowHalo(0.06, 0xffd89a, 0); c.add(h); c.userData.h = h; SX.chand.push(c); }
      SX.train = new THREE.Group(); g.add(SX.train); SX.train.position.set(0.0, FLR + 0.012, -0.262);          // 列车：蓝色车身、白色腰线、一排窗
      { const bm = moInk(M(0x2a5a9a, 0.6)), wm = moInk(M(0xeef0f0, 0.6)), gm = moInk(M(0x26303a, 0.3)); for (const s of [0, 1]) { const cx = -0.08 + s * 0.16; moBox(SX.train, bm, cx, 0.028, 0, 0.155, 0.05, 0.04); moBox(SX.train, wm, cx, 0.022, 0.0205, 0.155, 0.006, 0.001); for (let k = 0; k < 6; k++) moBox(SX.train, gm, cx - 0.06 + k * 0.024, 0.04, 0.0205, 0.014, 0.014, 0.001); } }
      moPick(SX.train);
      return g;
    };
    const moOnion = (r, h, tex) => { const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; const rr = r * (t < 0.55 ? 0.75 + 0.5 * Math.sin((t / 0.55) * Math.PI * 0.6) : 1.25 * Math.pow(Math.cos(((t - 0.55) / 0.45) * Math.PI / 2), 1.4)); prof.push([Math.max(0.0003, rr), t * h]); } const m = moInk(M(0xffffff, 0.55, { map: tex })); m.userData.inkKeepTextures = true; return new THREE.Mesh(lathe(prof, 20), m); };
    const moStripe = (a, b, n = 6, diag = 1) => { const t = canvasTex(128, 128, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let i = -n; i < n * 2; i++) { x.beginPath(); x.moveTo(i * (w / n), 0); x.lineTo(i * (w / n) + w / n / 2, 0); x.lineTo(i * (w / n) + w / n / 2 + diag * w * 0.6, h); x.lineTo(i * (w / n) + diag * w * 0.6, h); x.fill(); } }); return t; };
    const moDiamond = (a, b) => canvasTex(128, 128, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const cx = i * 22 + (j % 2) * 11, cy = j * 22; x.beginPath(); x.moveTo(cx, cy - 8); x.lineTo(cx + 7, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 7, cy); x.fill(); } });
    const moSquare = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { x.fillStyle = '#6a6866'; x.fillRect(0, 0, w, h); const r = moRand(7); for (let j = 0; j < 48; j++) for (let i = 0; i < 48; i++) { const v = Math.floor(r() * 26); x.fillStyle = `rgb(${88 + v},${86 + v},${84 + v})`; x.fillRect(i * 11 + (j % 2) * 5 + 1, j * 11 + 1, 9, 9); } }, 2, 2), 0xffffff, 0.85));
      // 克里姆林宫的红墙（燕尾形垛口）沿着右后方；斯帕斯塔（红砖、白线脚、钟、绿色尖顶、红星）
      const kw = [], brick = C(0xa8442e), whiteT = C(0xeee6d6), green = C(0x3e6a50);
      for (let i = 0; i < 9; i++) { const x = -0.06 + i * 0.05; if (x > 0.42) break; kw.push([BOX, moMx(x, FLR + 0.03, -0.27, 0, 0, 0, 0.05, 0.06, 0.02), brick]); for (const dx of [-0.0125, 0.0125]) { kw.push([BOX, moMx(x + dx, FLR + 0.066, -0.27, 0, 0, 0, 0.012, 0.012, 0.018), brick]); } }
      const TX = 0.3, TZ = -0.25;
      kw.push([BOX, moMx(TX, FLR + 0.055, TZ, 0, 0, 0, 0.06, 0.11, 0.06), brick]); kw.push([BOX, moMx(TX, FLR + 0.113, TZ, 0, 0, 0, 0.066, 0.006, 0.066), whiteT]);
      kw.push([BOX, moMx(TX, FLR + 0.14, TZ, 0, 0, 0, 0.046, 0.05, 0.046), brick]); kw.push([BOX, moMx(TX, FLR + 0.168, TZ, 0, 0, 0, 0.05, 0.005, 0.05), whiteT]);
      kw.push([CYL8, moMx(TX, FLR + 0.185, TZ, 0, Math.PI / 8, 0, 0.018, 0.03, 0.018), brick]); kw.push([CONE4, moMx(TX, FLR + 0.24, TZ, 0, Math.PI / 4, 0, 0.022, 0.08, 0.022), green]);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kw.push([CONE4, moMx(TX + dx * 0.022, FLR + 0.178, TZ + dz * 0.022, 0, Math.PI / 4, 0, 0.004, 0.02, 0.004), whiteT]);
      SX.kremlin = moMerged(kw, 0.8, false); g.add(SX.kremlin); moPick(SX.kremlin);
      { const cf = moInk(M(0xffffff, 0.6, { map: canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#1e2230'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.strokeStyle = '#d8b25a'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 27, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.moveTo(32 + Math.sin(a) * 20, 32 - Math.cos(a) * 20); x.lineTo(32 + Math.sin(a) * 25, 32 - Math.cos(a) * 25); x.stroke(); } x.lineWidth = 3; x.beginPath(); x.moveTo(32, 32); x.lineTo(32, 14); x.moveTo(32, 32); x.lineTo(44, 36); x.stroke(); }), transparent: true, alphaTest: 0.3 })); cf.userData.inkKeepTextures = true;
        const c = mesh(new THREE.CircleGeometry(0.016, 20), cf, g, TX, FLR + 0.14, TZ + 0.0235); c.userData.noOutline = true; }          // 钟面（只有刻度和指针）
      { const sm = moInk(M(0xd2202a, 0.4, { emissive: 0x801018, emissiveIntensity: 0.5 })); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, rr = i % 2 ? 0.004 : 0.01; const px = Math.sin(a) * rr, py = Math.cos(a) * rr; if (i) sh.lineTo(px, py); else sh.moveTo(px, py); } const st = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: false }), sm, g, TX, FLR + 0.292, TZ); st.userData.noOutline = true; SX.star = st; }          // 塔顶的红星
      // 圣瓦西里大教堂：红砖的底座、白色线脚；中间高高的帐篷顶，四周几个彩色的洋葱顶各不一样
      const cb = new THREE.Group(); cb.position.set(-0.06, FLR, -0.2); g.add(cb); SX.basil = cb;
      const cp = [];
      cp.push([BOX, moMx(0, 0.025, 0, 0, 0, 0, 0.2, 0.05, 0.12), brick]); cp.push([BOX, moMx(0, 0.051, 0, 0, 0, 0, 0.204, 0.004, 0.124), whiteT]);
      cp.push([CYL8, moMx(0, 0.11, 0, 0, Math.PI / 8, 0, 0.026, 0.12, 0.026), brick]); cp.push([CYL8, moMx(0, 0.172, 0, 0, Math.PI / 8, 0, 0.029, 0.006, 0.029), whiteT]);
      cp.push([CONE, moMx(0, 0.25, 0, 0, 0, 0, 0.02, 0.15, 0.02), C(0xd6c08a)]); cp.push([CYL8, moMx(0, 0.328, 0, 0, 0, 0, 0.004, 0.01, 0.004), C(0xd6b04a)]);          // 中间的帐篷顶（米黄、绿格）
      const TOW = [[-0.07, -0.03, 0.08, 0.02], [0.07, -0.03, 0.085, 0.021], [-0.075, 0.035, 0.075, 0.019], [0.075, 0.035, 0.07, 0.019], [0, 0.05, 0.065, 0.018], [0, -0.05, 0.07, 0.018]];
      for (const [x, z, h, r] of TOW) { cp.push([CYL8, moMx(x, 0.05 + h / 2, z, 0, Math.PI / 8, 0, r * 0.85, h, r * 0.85), brick]); cp.push([CYL8, moMx(x, 0.05 + h, z, 0, 0, 0, r * 0.95, 0.004, r * 0.95), whiteT]); }
      cb.add(moMerged(cp, 0.8, false)); SX.basilBody = cb.children[0];
      const domeTex = [moStripe('#2f7a4a', '#e8c43a'), moStripe('#c8302e', '#f2ece0'), moDiamond('#e8c43a', '#2f7a4a'), moStripe('#2a62a8', '#f2ece0', 7, -1), moDiamond('#3a8a5a', '#d84a30'), moStripe('#e06a2a', '#f2ece0', 5)];
      TOW.forEach(([x, z, h, r], i) => { const d = moOnion(r * 1.05, r * 2.3, domeTex[i]); d.position.set(x, 0.05 + h + 0.002, z); cb.add(d); const sp = mesh(CYL8, moInk(M(0xd6b04a, 0.4)), cb, x, 0.05 + h + r * 2.3 + 0.006, z); sp.scale.set(0.0012, 0.014, 0.0012); });
      { const d = moOnion(0.007, 0.018, moDiamond('#e8c43a', '#c89a2a')); d.position.set(0, 0.332, 0); cb.add(d); }
      moPick(cb);
      return g;
    };

    // ═════ 7 学校的活动室：木地板、后墙三扇大窗、墙上的钟、一张长凳上放着手风琴的盒子 ═════
    const MX = { x: 0.0, z: -0.06 };          // 围成一圈的中心
    const moSchool = () => {
      const g = new THREE.Group();
      g.add(moGround(moTex(512, 512, (x, w, h) => { const r = moRand(4); for (let j = 0; j < 16; j++) { const v = Math.floor(r() * 18); x.fillStyle = `rgb(${176 + v},${140 + v},${98 + v})`; x.fillRect(0, j * 32, w, 32); x.fillStyle = 'rgba(80,56,36,0.35)'; x.fillRect(0, j * 32, w, 2); for (let i = 0; i < 4; i++) x.fillRect(((j * 97 + i * 131) % w), j * 32, 2, 32); } }, 3, 3)));
      const parts = [], wall = C(0xe2dccd), trim = C(0xf4f0e6), panel = C(0x8aa0a8);
      parts.push([BOX, moMx(0, FLR + 0.12, -0.27, 0, 0, 0, 0.66, 0.24, 0.02), wall]); parts.push([BOX, moMx(0, FLR + 0.025, -0.258, 0, 0, 0, 0.66, 0.05, 0.006), panel]);
      for (const x of [-0.2, 0.0, 0.2]) { parts.push([BOX, moMx(x, FLR + 0.14, -0.258, 0, 0, 0, 0.13, 0.13, 0.006), trim]); }
      SX.schoolM = moMerged(parts, 0.85); g.add(SX.schoolM); moPick(SX.schoolM); parts.length = 0;          // 后墙（点它弹 school）
      parts.push([BOX, moMx(-0.35, FLR + 0.12, -0.13, 0, 0, 0, 0.02, 0.24, 0.26), wall]); parts.push([BOX, moMx(-0.34, FLR + 0.055, -0.06, 0, 0, 0, 0.006, 0.11, 0.05), C(0x7a5a40)]);          // 左墙和门
      parts.push([BOX, moMx(0.3, FLR + 0.03, -0.2, 0, 0, 0, 0.11, 0.006, 0.03), C(0x8a6a4a)]); for (const dx of [-0.045, 0.045]) parts.push([BOX, moMx(0.3 + dx, FLR + 0.015, -0.2, 0, 0, 0, 0.005, 0.03, 0.026), C(0x8a6a4a)]);          // 长凳
      g.add(moMerged(parts, 0.85));
      SX.winSky = new THREE.MeshBasicMaterial({ color: 0xdfe8ec, toneMapped: false }); SX.wins = [];
      for (const x of [-0.2, 0.0, 0.2]) { const w = mesh(new THREE.PlaneGeometry(0.118, 0.118), SX.winSky, g, x, FLR + 0.14, -0.254); w.userData.noOutline = true; w.raycast = () => {}; SX.wins.push(w); const wf = envM(0xf4f0e6, 0.8); moBox(g, wf, x, FLR + 0.14, -0.253, 0.004, 0.118, 0.002); moBox(g, wf, x, FLR + 0.14, -0.253, 0.118, 0.004, 0.002); }
      { const ct = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#f8f6f0'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#2a2622'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.stroke(); x.fillStyle = '#2a2622'; x.font = 'bold 22px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [n, a] of [[12, 0], [3, 1], [6, 2], [9, 3]]) x.fillText(String(n), 64 + Math.sin((a * Math.PI) / 2) * 42, 64 - Math.cos((a * Math.PI) / 2) * 42); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; x.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 2, 4, 4); } });
        const cm = moInk(M(0xffffff, 0.6, { map: ct })); cm.userData.inkKeepTextures = true; const c = new THREE.Group(); c.position.set(0.1, FLR + 0.225, -0.258); g.add(c); SX.clock = c; const f = mesh(new THREE.CircleGeometry(0.019, 24), cm, c); f.userData.noOutline = true;
        const hm = moInk(M(0x1e1a18, 0.5)); SX.hourH = joint(c, 0, 0, 0.001); moBox(SX.hourH, hm, 0, 0.006, 0, 0.002, 0.012, 0.0008); SX.minH = joint(c, 0, 0, 0.0016); moBox(SX.minH, hm, 0, 0.0085, 0, 0.0014, 0.017, 0.0008); moPick(c); }          // 墙上的钟：只写 12、3、6、9
      SX.casePos = [0.28, FLR + 0.033, -0.2]; SX.accCase = new THREE.Group(); { const m = moInk(M(0x3a2e28, 0.7)); moBox(SX.accCase, m, 0, 0.012, 0, 0.04, 0.024, 0.026); } SX.accCase.position.set(...SX.casePos); g.add(SX.accCase);          // 手风琴的盒子
      SX.lightPools = []; for (const x of [-0.15, 0.15]) { const p = glowPool(0.16, 0xffc070, 0); p.position.set(x, FLR + 0.0015, -0.04); p.visible = false; g.add(p); SX.lightPools.push(p); }
      return g;
    };
    const moAccordion = () => {          // 手风琴：两头红色的琴身（右手一侧白色琴键）、中间一节节的风箱
      const g = new THREE.Group(), red = moInk(M(0xc0242e, 0.4)), wk = moInk(M(0xf4f2ea, 0.5)), bel = moInk(M(0x2a2426, 0.7));
      g.userData.L = moBox(g, red, -0.014, 0, 0, 0.008, 0.032, 0.022); g.userData.R = moBox(g, red, 0.014, 0, 0, 0.008, 0.032, 0.022); moBox(g.userData.R, wk, 0.6, 0, 0.1, 0.25, 0.9, 0.6);
      g.userData.bel = joint(g, 0, 0, 0); for (let i = 0; i < 5; i++) { const b = moBox(g.userData.bel, i % 2 ? red : bel, -0.008 + i * 0.004, 0, 0, 0.004, 0.03, 0.02); b.userData.x0 = -0.008 + i * 0.004; }
      moPick(g); return g;
    };

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.15, -0.1, 0.74, 0.3, 0.36, TH); frameBox('stageC', 0.0, 0.15, -0.04, 0.78, 0.3, 0.5, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats;
      moSet('street', moStreet()); moSet('halls', moHalls()); moSet('hall3', moTearsHall()); moSet('cafe', moCafe()); moSet('room', moRoom()); moSet('metro', moMetro()); moSet('square', moSquare()); moSet('school', moSchool());
      moTears();
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9dbd6 }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 我们：Vincent 和三个同学
      SX.V = moPerson(HP, { top: 0xf2f0ea, legs: 0x3a4660, jacket: 0x3a6aa8, hair: 0x1a1412, skin: 0xe0b890, pack: 0x4a4a52 });
      SX.cA = moPerson(HP * 0.96, { woman: true, top: 0xb86a5a, legs: 0x3e4250, hair: 0x1a1412, pony: true, long: true, skin: 0xe6c4a0 });
      SX.cB = moPerson(HP * 1.02, { top: 0x5a7a6a, legs: 0x3a3e46, hair: 0x221a16, skin: 0xdcb48e });
      SX.cC = moPerson(HP * 0.95, { woman: true, top: 0xd8c48a, legs: 0x4a4a58, hair: 0x221812, bob: true, long: true, skin: 0xe6c4a0 });
      SX.G = [SX.cA, SX.V, SX.cB, SX.cC];
      SX.guide = moPerson(HP * 1.08, { woman: true, top: 0x3a3e4a, legs: 0x2e3038, skirt: 0x3a3e4a, hair: 0xc8a46a, bob: true, long: true, skin: 0xf0d2b8 });          // 博物馆的讲解员
      // 俄罗斯学生（四个）和拿出手风琴的那一个（someone：不必是谁，混在他们中间）
      SX.r1 = moPerson(HP * 0.98, { top: 0xe8e4da, legs: 0x2e3a5a, hair: 0xb8945a, skin: 0xf2d6be });
      SX.r2 = moPerson(HP * 0.95, { woman: true, top: 0x9a6a8a, legs: 0x2e3a5a, skirt: 0x2e3a5a, hair: 0xd8b878, braid: true, long: true, skin: 0xf2d6be });
      SX.r3 = moPerson(HP * 1.0, { top: 0x6a8aa8, legs: 0x3a3a40, hair: 0x5a3e2a, skin: 0xeed0b6 });
      SX.r4 = moPerson(HP * 0.94, { woman: true, top: 0xe8e4da, legs: 0x4a3a3a, skirt: 0x6a3a3a, hair: 0x8a5a36, pony: true, long: true, skin: 0xf0d2b8 });
      SX.acc = moPerson(HP * 0.99, { top: 0x7a8a6a, legs: 0x2e3a5a, hair: 0x6a4a30, skin: 0xf0d2b8 });
      SX.RU = [SX.r1, SX.r2, SX.acc, SX.r3, SX.r4];
      // 道具
      SX.plates = SX.G.map(() => moPlate(0xc89a5a)); SX.dinner = SX.G.map((_, i) => moPlate(i === 1 ? 0xb85a3a : 0x9a7a4a));
      SX.ice = moIceCream(); SX.cups = [0, 1, 2].map(() => { const c = moIceCream(); for (const s of c.userData.scoops) s.visible = false; c.userData.berry.visible = false; return c; });          // 吃空的杯子
      SX.spoon = new THREE.Group(); moBox(SX.spoon, moInk(M(0xd8dade, 0.3)), 0, -0.008, 0, 0.0012, 0.016, 0.001); moHoldFix(SX.spoon, SX.V.hand[1]);
      SX.diary = new THREE.Group(); { const dm = moInk(M(0x8a3a30, 0.7)), pm = moInk(M(0xf2eee2, 0.9)); moBox(SX.diary, dm, 0, 0, 0, 0.026, 0.003, 0.02); moBox(SX.diary, pm, 0, 0.002, 0, 0.024, 0.001, 0.018); } SX.diary.visible = false; TH.add(SX.diary); moPick(SX.diary);
      SX.ball = mesh(new THREE.SphereGeometry(0.008, 14, 10), moInk(M(0xd8442e, 0.6)), TH, 0, 0, 0); SX.ball.visible = false; moPick(SX.ball);
      SX.accord = moAccordion(); SX.accord.visible = false; SX.accCase.add(SX.accord); SX.accord.position.set(0, 0.03, 0);
      // 雨、雨后的雾气
      { const N = 420, pos = new Float32Array(N * 6), r = moRand(23); SX.rainP = []; for (let i = 0; i < N; i++) SX.rainP.push([-0.5 + r() * 1.0, r() * 0.5, -0.32 + r() * 0.5]); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); SX.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb8c8dc, transparent: true, opacity: 0, toneMapped: false })); moOff(SX.rain); SX.rain.visible = false; SX.rain.frustumCulled = false; TH.add(SX.rain); }
      SX.mist = []; for (let i = 0; i < 6; i++) { const h = glowHalo(0.12, 0xdce8f4, 0); h.visible = false; TH.add(h); SX.mist.push(h); }
      SX.sun = glowHalo(0.22, 0xfff0c8, 0); SX.sun.position.set(-0.3, 0.42, -0.3); SX.sun.visible = false; TH.add(SX.sun);
      // 颜色槽：bal = Vincent；folk = 同学和俄罗斯学生；chopin = 这一刻的强调物（玻璃泪滴、冰淇淋、手风琴）
      BA.push(...SX.V.mats); FO.push(...[SX.cA, SX.cB, SX.cC, ...SX.RU].flatMap((F) => F.mats)); CH.push(SX.tearM);
      for (const o of [...PIECES.map((P) => P.g), SX.wash, SX.tears, SX.diary, SX.ball, SX.ice, ...SX.cups, ...SX.plates, ...SX.dinner, ...SX.all.map((F) => F.root)]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    function moHoldFix(o, parent) { parent.add(o); o.position.set(0, -0.012, 0.004); o.visible = false; }
    const ensurePaper = () => {};
    const moReset = () => { Object.assign(SX, { lastRead: null, vz: null, sunTo: 0, tearsTo: 0, tearGlowTo: 0.55, lampTo: 0, bulbTo: 0, rainTo: 0, mistTo: 0, pudTo: 0, chandTo: [0, 0, 0, 0], vaultTo: 0, trainGo: null, plaqueTo: 0, roomTo: 0, skyTo: 0, clockGo: 0, ring: null, ballT: null, eatT: null, writeT: null, playAcc: 0, poolTo: 0, buildHi: 0, diaryOn: 0, dinnerPush: null, glowRun: null, accTake: null, palaceWalk: false }); };
    const moPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.lookTo = 0; F.pk = {}; F.stepPh = 0; F.seat = 0; F.seatK = 0; F.fixY = null; F.pointT = null; F.pointFn = null; F.lift = 0; F.glow = 0; F.glowTo = 0; F.glowAt = null; F.ringI = -1; F.handTo = null; F.pool.visible = false; F.root.rotation.x = F.root.rotation.z = 0; for (const m of [F.topM, F.legsM]) m.emissive.setRGB(0, 0, 0); };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) moPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); moReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      for (const o of [SX.diary, SX.ball, SX.ice, ...SX.cups, ...SX.plates, ...SX.dinner, SX.spoon, SX.accord]) { o.visible = false; o.scale.setScalar(1); } TH.add(SX.ball);
      SX.accCase.add(SX.accord); SX.accord.position.set(0, 0.03, 0); SX.accord.rotation.set(0, 0, 0);
      for (const m of SX.tearL) { m.scale.y = 0.001; m.visible = false; } SX.tears.visible = false; SX.tearsK = [0, 0, 0];
      for (const p of SX.puddles) { p.visible = false; p.scale.copy(p.userData.s0); }
      SX.sunK = 0; SX.lampK = 0; SX.bulbK = 0; SX.rainK = 0; SX.mistK = 0; SX.pudK = 0; SX.chandK = [0, 0, 0, 0]; SX.chandTo = [0, 0, 0, 0]; SX.vaultK = 0; SX.plaqueK = 0; SX.roomK = 0; SX.skyK = 0; SX.clockT = 0; SX.tearGlowK = 0.55; SX.poolK = 0;
      SX.train.position.x = 0.0; SX.hourH.rotation.z = -Math.PI / 2 * 1; SX.minH.rotation.z = 0;
    };
    const KEEP = { p2: ['street'], p3: ['halls'], p4: ['hall3'], p5: ['room'], p6: ['street'], p7: ['square'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const GROUP = ['cA', 'V', 'cB', 'cC'];
    const STAY = { p2: GROUP, p3: [...GROUP, 'guide'], p4: GROUP, p5: ['V'], p6: ['V'], p7: GROUP };          // 顺着往下读：人留着，接着走到下一处
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => SETS[k])), stay = new Set((fwd ? STAY[key] || [] : []).map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) moOut(F, Math.min(0.6, 0.06 * n++)); else moOut(F); } }
      for (const o of [SX.diary, SX.ball, SX.ice, ...SX.cups, ...SX.plates, ...SX.dinner]) if (o.visible) moHide(o);
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const moFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = moFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const moStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const moFrom = (pk, set) => SX.prev === pk && SX.fwd && up(SETS[set]);          // 是不是顺着上一段读过来的（上一段的地还在）
    const moArrive = (set, oldSet, delay = 0.25) => { const was = oldSet && up(SETS[oldSet]); if (was) sink(SETS[oldSet], delay); rise(SETS[set], was ? delay + 0.25 : 0); return was; };          // 旧景先沉下去，新景跟着升起来（高的东西不互相穿过）          // 新地升起来，旧地等它铺开了再收
    const moRowAt = (pts, face, d0 = 0, walk = false, dur = 1.2) => { SX.G.forEach((F, i) => { const [x, z] = pts[i]; if (walk && F.root.visible && !F.sxPop?.out) { F.seat = 0; moGo(F, [[x, z]], dur, d0 + 0.08 * i, { face }); } else moPut(F, x, z, face, d0 + 0.08 * i); poseSet(F, {}); }); };
    const moGlow = (F, v) => { F.glowTo = v; };
    const moFaces = (Fs, e) => { for (const F of Fs) setFace(F, e); };
    const PX = {
      p1: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moCenter([SX.cA, SX.cB, SX.cC], 0.02), chopin: () => moV(0, 0.3, -0.22) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('day', 1.2); rise(SETS.street, 0);          // 旅馆门前的街从书页上立起来；四个人从门里出来，站成一行
              SX.G.forEach((F, i) => { moPut(F, DOOR[0] + (i - 1.5) * 0.02, DOOR[1] + 0.05, [0, 1], 0.25 + 0.15 * i); poseSet(F, {}); setFace(F, 'smile'); moGo(F, [ROW[i]], 1.2, 0.45 + 0.15 * i, { face: CAMV }); });
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 3, run: () => { const F = SX.V; F.lookTo = 0.5; setFace(F, 'smile'); look('bal', () => moMid(SX.V), { ang: 0.4, I: 0.8 }); } },          // our first day visiting Moscow：他转头看街上
          { at: 6, run: () => { SX.V.lookTo = -0.3; look('chopin', () => moV(0, 0.15, -0.25), { ang: 1.0, I: 0.6 }); } },
          { at: 6, run: () => auto2('bal', 'our first day visiting Moscow') },
          { at: 8, run: () => { SX.sunTo = 1; mood('gold', 1.0); SX.V.lookTo = 0; for (const F of SX.G) F.lookTo = -0.25; look('chopin', () => moV(-0.1, 0.2, -0.22), { ang: 1.1, I: 0.7 }); } },          // The weather was fine：阳光从左上方照过来，楼面亮起暖色
          { at: 10, run: () => auto2('chopin', 'fine') },
          { at: 12, run: () => { SX.G.forEach((F, i) => { F.glowAt = 0.22 * i; F.lookTo = 0; }); SX.glowRun = 0; look('folk', () => moCenter(SX.G), { ang: 0.9, I: 0.9 }); } },          // everyone felt excited：一行人从左到右一个个都亮起来、都兴奋
          { at: 12, run: () => auto2('folk', 'everyone felt excited') },
          { at: 15, run: () => { SX.G.forEach((F, i) => { F.lookTo = 0.4; poseSet(F, { cheer: 0.3 }); }); const F = SX.cB; F.pointI = 1; F.pointT = moV(0.5, 0.1, 0.1); poseSet(F, { point: 0.9 }); look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },          // to visit some famous places in Russia：大家朝街那头望，一个同学指着
          { at: 17, run: () => auto2('bal', 'some famous places') },
        ],
        tableau: Array(2).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moTop(SX.guide, 0.03), chopin: () => toTH(SX.plaque, 0, 0.05, 0.01) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('day', 1.2); const was = moArrive('halls', moFrom('p1', 'street') ? 'street' : null, 0.2);          // In the morning, we went to the Victory Museum：街沉下去，展厅升起来；大家从左边的门走进来
              const IN = [[-0.3, -0.04], [-0.3, -0.0], [-0.3, 0.04], [-0.3, 0.08]];
              SX.G.forEach((F, i) => { F.glowTo = 0; if (was && F.root.visible) { moGo(F, [[-0.38, -0.075], [-0.22 - 0.0 * i, -0.075 + 0.045 * i]], 2.2, 0.15 * i, { face: [0.3, 0] }); } else { moPut(F, -0.24, -0.075 + 0.045 * i, [0.3, 0], 0.2 + 0.1 * i); } poseSet(F, {}); setFace(F, 'listen'); });
              moPut(SX.guide, -0.08, -0.07, [-0.3, 0.0], 0.6); poseSet(SX.guide, {}); setFace(SX.guide, 'smile');
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 7, run: () => auto2('chopin', 'the Victory Museum') },
          { at: 9, run: () => { const F = SX.guide; poseSet(F, { talk: 0.7 }); look('folk', () => moMid(SX.guide), { ang: 0.4, I: 0.8 }); } },          // The Russian people built this museum：讲解员给大家介绍
          { at: 15, run: () => { SX.plaqueTo = 1; const F = SX.guide; F.pointI = 0; F.pointT = toTH(SX.plaque, 0, 0, 0); poseSet(F, { point: 0.9 }); F.lookTo = 0.6; for (const Q of SX.G) { moTurn(Q, 0.01, -0.25); } look('chopin', () => toTH(SX.plaque, 0, 0, 0.02), { ang: 0.35, I: 1.0 }); } },          // to remember their fight … during World War II：纪念墙上的金星亮起来
          { at: 16, run: () => auto2('chopin', 'to remember') },
          { at: 26, run: () => { SX.plaqueTo = 0.35; const F = SX.guide; poseSet(F, { talk: 0.6 }); F.lookTo = 0; moGo(F, [[0.1, -0.075]], 2.6, 0, { face: [-0.3, 0.05] });          // As we walked through the halls：讲解员领着大家走过展厅，边走边讲
              const T = [[-0.11, 0.03], [-0.05, -0.01], [0.0, 0.05], [-0.06, 0.08]]; SX.G.forEach((Q, i) => { moGo(Q, [T[i]], 2.6, 0.1 + 0.08 * i, { face: [0.1, -0.075] }); setFace(Q, 'listen'); });
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 28, run: () => auto2('bal', 'walked through the halls') },
          { at: 32, run: () => { const F = SX.guide; F.pointI = 0; F.pointT = toTH(SX.cases.children[1], 0, 0.05, 0); poseSet(F, { talk: 0.5, point: 0.6 }); look('folk', () => moMid(SX.guide), { ang: 0.45, I: 0.9 }); } },          // the tour guide told us stories about the war：她站在展柜边讲，大家听
          { at: 35, run: () => { const F = SX.guide; poseSet(F, { talk: 0.8 }); moTurn(F, -0.1, 0.05); for (const Q of SX.G) { moTurn(Q, 0.1, -0.075); setFace(Q, 'listen'); } } },
          { at: 37, run: () => auto2('folk', 'told us stories') },
        ],
        tableau: Array(3).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moCenter([SX.cA, SX.cB, SX.cC], 0.02), chopin: () => moV(0.0, CEIL - 0.03, -0.12) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('dim', 0.9); const was = moArrive('hall3', moFrom('p2', 'halls') ? 'halls' : null, 0.2);          // In one hall：展厅沉下去，暗下来的大厅升起来（暗红、黑色的石墙，墙边蜡烛形的灯）
              SX.lampTo = 1; const POS = [[-0.2, 0.0], [-0.08, 0.05], [0.06, 0.06], [0.18, 0.02]];
              SX.G.forEach((F, i) => { if (was && F.root.visible) moGo(F, [POS[i]], 1.6, 0.3 + 0.08 * i, { face: [0, -0.14] }); else moPut(F, ...POS[i], [0, -0.14], 0.3 + 0.08 * i); poseSet(F, {}); setFace(F, 'listen'); });
              if (was && SX.guide.root.visible) moGo(SX.guide, [[0.24, 0.0]], 1.6, 0.2, { face: [0, -0.1] }); else moPut(SX.guide, 0.24, 0.0, [0, -0.1], 0.4); poseSet(SX.guide, {}); setFace(SX.guide, 'neutral');
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.5 }); } },
          { at: 3, run: () => { const F = SX.V; F.lookTo = 0; poseSet(F, { up: 0.4 }); look('bal', () => moMid(SX.V), { ang: 0.4, I: 0.7 }); } },          // I saw an artwork
          { at: 8, run: () => { SX.tearsTo = 1; for (const F of SX.G) poseSet(F, { up: 0.7 }); look('chopin', () => moV(0, CEIL - 0.06, -0.13), { ang: 1.1, I: 0.9 }); } },          // with thousands of glass “tears” falling down：一串串从天花板垂下来，闪着光
          { at: 10, run: () => auto2('chopin', 'glass “tears”') },
          { at: 12, run: () => { SX.tearGlowTo = 0.9; for (const F of SX.G) { setFace(F, 'surprise'); poseSet(F, { up: 1 }); } } },
          { at: 14, run: () => { SX.tearGlowTo = 0.65; SX.lampTo = 0.7; mood('dim', 0.4); for (const F of SX.G) { setFace(F, 'listen'); poseSet(F, { up: 0.8 }); } look('folk', () => moCenter(SX.G), { ang: 1.0, I: 0.55 }); } },          // It reminds us that war is terrible：大厅静下来，大家仰着头看
          { at: 18, run: () => { for (const F of SX.G) setFace(F, 'sad'); } },
          { at: 21, run: () => auto2('bal', 'peace does not come easily') },
          { at: 22, run: () => { SX.tearGlowTo = 1.0; for (const F of SX.G) setFace(F, 'listen'); } },          // and peace does not come easily：泪滴的光慢慢亮一点
          { at: 27, run: () => { SX.tearGlowTo = 0.7; SX.G.forEach((F) => { poseSet(F, { bow: 0.55 }); setFace(F, 'neutral'); }); const F = SX.V; F.pointI = 1; F.pointT = toTH(F.root, 0.02 * HP, 0.36 * HP, 0.06 * HP); poseSet(F, { bow: 0.55, point: 0.9 }); look('bal', () => moCenter(SX.G), { ang: 0.8, I: 0.7 }); } },          // We should not forget that：大家低下头，他把手放在胸口
          { at: 29, run: () => auto2('bal', 'should not forget') },
        ],
        tableau: Array(3).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moCenter([SX.cA, SX.cB, SX.cC], 0.02), chopin: () => (SX.ice.visible ? toTH(SX.ice, 0, 0.05, 0) : moTop(SX.V, 0.04)) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('day', 1.0); const was = moArrive('cafe', moFrom('p3', 'hall3') ? 'hall3' : null, 0.2);          // At noon, we had lunch at a restaurant near the park：公园边的餐馆；四个人在长桌后面坐下
              SX.G.forEach((F, i) => { const [x, z] = SEAT4[i]; if (was && F.root.visible) moGo(F, [[x, z + 0.012]], 1.2, 0.25 + 0.08 * i, { face: CAMV, then: (Q) => { Q.seat = 1; Q.seatY = FLR + 0.034; moStand(Q, x, z, CAMV); } }); else moSeat(F, x, z, CAMV, 0.3 + 0.08 * i); poseSet(F, {}); setFace(F, 'smile'); });
              SX.plates.forEach((p, i) => { p.position.set(SEAT4[i][0], FLR + TBL.h + 0.002, TBL.z - 0.006); moShow(p, 1.0 + 0.1 * i); });
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 7, run: () => auto2('chopin', 'a restaurant near the park') },
          { at: 11, run: () => { const p = SX.plates[1]; moHide(p); SX.ice.position.set(SEAT4[1][0], FLR + TBL.h + 0.002, TBL.z - 0.004); moShow(SX.ice, 0.1); for (const s of SX.ice.userData.scoops) s.visible = true; SX.ice.userData.berry.visible = true; setFace(SX.V, 'joy'); look('chopin', () => toTH(SX.ice, 0, 0.02, 0), { ang: 0.35, I: 1.0 }); } },          // I liked the ice cream there：他面前一杯冰淇淋
          { at: 14, run: () => auto2('chopin', 'the ice cream') },
          { at: 18, run: () => { SX.eatT = 0; SX.spoon.visible = true; setFace(SX.V, 'smile'); } },          // so I ate a lot of it：一勺一勺，吃空的杯子一个个摞起来
          { at: 20, run: () => { const c = SX.cups[0]; c.position.set(SEAT4[1][0] + 0.03, FLR + TBL.h + 0.002, TBL.z + 0.0); moShow(c); } },
          { at: 21, run: () => { const c = SX.cups[1]; c.position.set(SEAT4[1][0] + 0.03, FLR + TBL.h + 0.0175, TBL.z + 0.0); moShow(c); } },
          { at: 22, run: () => { const c = SX.cups[2]; c.position.set(SEAT4[1][0] + 0.054, FLR + TBL.h + 0.002, TBL.z + 0.002); moShow(c); auto2('bal', 'ate a lot of it'); } },
          { at: 24, run: () => { SX.eatT = null; SX.spoon.visible = false; mood('candle', 0.9); sink(SETS.cafe, 0.0); rise(SETS.room, 0.3); SX.roomTo = 1;          // But, during dinner：天黑了，回到旅馆房间；窗边小桌上摆着他的晚饭
              moHide(SX.ice); for (const c of SX.cups) moHide(c); SX.plates.forEach((p) => { if (p.visible) moHide(p); });
              [SX.cA, SX.cB, SX.cC].forEach((F, i) => moOut(F, 0.1 * i));
              const F = SX.V; F.pointT = null; poseSet(F, {}); setFace(F, 'neutral'); moGo(F, [[DT.x, DT.z - 0.04]], 1.1, 0.25, { face: CAMV, then: (Q) => { Q.seat = 1; Q.seatY = FLR + 0.03; moStand(Q, DT.x, DT.z - 0.045, CAMV); } });
              const p = SX.dinner[1]; p.position.set(DT.x, FLR + DT.h + 0.002, DT.z + 0.004); moShow(p, 0.8); look('bal', () => moMid(SX.V), { ang: 0.5, I: 0.7 }); } },
          { at: 27, run: () => { const F = SX.V; poseSet(F, { push: 0.7 }); setFace(F, 'sad'); SX.dinnerPush = 0; look('bal', () => moMid(SX.V), { ang: 0.35, I: 1.0 }); } },          // I didn’t feel like eating：他把盘子推开
          { at: 28, run: () => auto2('bal', 'didn’t feel like eating') },
          { at: 32, run: () => { const F = SX.V; F.pointI = 1; F.pointT = toTH(F.root, 0.01 * HP, 0.18 * HP, 0.07 * HP); poseSet(F, { point: 1, bow: 0.35 }); setFace(F, 'sad'); } },          // because I felt sick：手按着肚子，低着头
          { at: 34, run: () => auto2('bal', 'felt sick') },
          { at: 36, run: () => { const F = SX.V; F.pointT = null; poseSet(F, {}); F.seat = 0; moGo(F, [[0.07, -0.02]], 1.2, 0.1, { face: CAMV, then: (Q) => { Q.seat = 1; Q.seatY = FLR + 0.046; moStand(Q, 0.07, -0.025, CAMV); SX.writeT = 0; SX.diaryOn = 1; } }); setFace(F, 'sad');          // So now：他走到床边坐下，日记摊在膝盖上（这篇日记就是这时写的）
              look('bal', () => moMid(SX.V), { ang: 0.5, I: 0.7 }); } },
          { at: 38, run: () => { const F = SX.V; poseSet(F, { hold: 0.8, bow: 0.3 }); } },          // I just want to…：他在写今天的日记
          { at: 42, run: () => { SX.writeT = null; const F = SX.V; poseSet(F, { hold: 0.5 }); F.lookTo = 0.9; setFace(F, 'focus'); look('bal', () => toTH(SX.pillow, 0, 0.02, 0), { ang: 0.6, I: 0.8 }); } },          // get a good night’s sleep：他回头看看枕头，眼皮沉下来
          { at: 42, run: () => auto2('bal', 'a good night’s sleep') },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moV(0, 0.2, 0), chopin: () => moV(0.0, 0.22, -0.05) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('night', 0.8); const was = moArrive('street', moFrom('p4', 'room') ? 'room' : null, 0.3);          // It rained last night：房间沉下去，夜里的街升起来，下着雨
              if (SX.V.root.visible) moOut(SX.V, 0.0); SX.rainTo = 1; SX.pudGrow = 0; look('chopin', () => moV(0, 0.15, -0.05), { ang: 1.2, I: 0.4 }); } },
          { at: 1, run: () => { SX.pudTo = 1; } },          // 地上积起水洼
          { at: 1, run: () => auto2('chopin', 'It rained last night') },
          { at: 5, run: () => { SX.rainTo = 0; mood('dawn', 0.7); SX.mistTo = 1;          // so this morning：雨停了，天亮了；他从旅馆门里走出来
              moPut(SX.V, DOOR[0], DOOR[1] + 0.05, [0, 1], 0.3); poseSet(SX.V, {}); setFace(SX.V, 'neutral'); moGo(SX.V, [[0.02, 0.03]], 1.4, 0.6, { face: CAMV }); look('bal', () => moMid(SX.V), { ang: 0.5, I: 0.8 }); } },
          { at: 7, run: () => { mood('day', 0.5); const F = SX.V; poseSet(F, { up: 0.6, ask: 0.8 }); setFace(F, 'joy'); } },          // the air was fresh and cool：他张开手深吸一口气
          { at: 9, run: () => auto2('chopin', 'fresh and cool') },
          { at: 13, run: () => { const F = SX.V; poseSet(F, { cheer: 1 }); setFace(F, 'smile'); look('bal', () => moMid(SX.V), { ang: 0.35, I: 1.0 }); } },          // I felt much better today：伸个懒腰，笑了
          { at: 15, run: () => auto2('bal', 'much better') },
        ],
        tableau: Array(2).fill(() => {}),
      },
      p6: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moCenter([SX.cA, SX.cB, SX.cC], 0.02), chopin: () => (up(SETS.square) && SETS.square.to > 0 && SX.on === 'p6' && SX.inSquare ? moV(-0.06, 0.32, -0.2) : moV(0.0, 0.3, -0.12)) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('day', 1.0); SX.inSquare = false; const was = moArrive('metro', moFrom('p5', 'street') ? 'street' : null, 0.2);          // We took the Moscow Metro：街沉下去，地铁站升起来；列车开进站
              SX.chand.forEach((c) => { SX.tw.delete(c); c.visible = true; c.scale.setScalar(1); }); SX.chandTo = [0.25, 0.25, 0.25, 0.25]; SX.vaultTo = 0.2; SX.trainGo = { t: 0, from: 0.18, to: 0.0, dur: 2.0, d: 0.4 }; SX.train.position.x = 0.18;
              SX.G.forEach((F, i) => { F.glowTo = 0; if (F === SX.V && was && F.root.visible) { F.seat = 0; } else moPut(F, -0.04 + 0.05 * i - 0.06, -0.16, [0, 1], 1.8 + 0.12 * i); poseSet(F, {}); setFace(F, 'smile'); });
              if (was) moGo(SX.V, [[0.03, -0.16]], 1.0, 0.1, { face: [0, 1] });
              look('chopin', () => toTH(SX.train, 0, 0.03, 0), { ang: 0.6, I: 0.8 }); } },
          { at: 3, run: () => auto2('chopin', 'the Moscow Metro') },
          { at: 5, run: () => { const T = [[-0.2, -0.06], [-0.12, -0.02], [-0.05, -0.07], [0.02, -0.03]]; SX.G.forEach((F, i) => moGo(F, [T[i]], 1.6, 0.1 * i, { face: [0.3, 0.1] })); look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },          // to travel around：大家走进大厅
          { at: 8, run: () => { SX.chandTo = [1, 1, 1, 1]; SX.vaultTo = 0.45; for (const F of SX.G) { poseSet(F, { up: 0.5 }); setFace(F, 'surprise'); } look('chopin', () => moV(0, 0.26, -0.1), { ang: 1.1, I: 0.8 }); } },          // The metro stations are really beautiful：吊灯全亮了，拱顶上的马赛克亮起来
          { at: 12, run: () => auto2('chopin', 'really beautiful') },
          { at: 14, run: () => { SX.chandTo = [0.5, 0.5, 0.5, 0.5]; SX.vaultTo = 0.3; for (const F of [SX.cA, SX.cB, SX.cC]) { poseSet(F, {}); setFace(F, 'smile'); }          // Sometimes I felt like I was walking inside a palace：他仰着头慢慢往右走，吊灯一盏盏在他头顶亮起来
              const F = SX.V; poseSet(F, { up: 0.9 }); setFace(F, 'joy'); moGo(F, [[0.26, -0.06]], 3.4, 0.0, { face: [0.3, 0.2] }); SX.palaceWalk = true; look('bal', () => moMid(SX.V), { ang: 0.5, I: 0.85 }); } },
          { at: 20, run: () => { SX.vaultTo = 1; } },
          { at: 20, run: () => auto2('bal', 'walking inside a palace') },
          { at: 24, run: () => { SX.palaceWalk = false; mood('day', 0.8); SX.inSquare = true; sink(SETS.metro, 0.0); rise(SETS.square, 0.3); SX.chandTo = [0, 0, 0, 0]; SX.chand.forEach((c, i) => moHide(c, 0.04 * i));          // After that, we went to Red Square：地铁站沉下去，红场升起来
              const Q = [[-0.2, 0.06], [-0.1, 0.09], [0.0, 0.09], [0.1, 0.06]]; SX.G.forEach((F, i) => { poseSet(F, {}); moGo(F, [Q[i]], 1.6, 0.2 + 0.08 * i, { face: [-0.06, -0.2] }); setFace(F, 'smile'); }); look('folk', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 29, run: () => auto2('chopin', 'Red Square') },
          { at: 31, run: () => { for (const F of SX.G) { poseSet(F, { up: 0.4 }); setFace(F, 'surprise'); } } },          // We saw some fantastic buildings there：大家仰头看；大教堂、钟楼一座座被阳光照亮
          { at: 33, run: () => { SX.buildHi = 1; const F = SX.cA; F.pointI = 1; F.pointT = moV(-0.06, 0.2, -0.2); poseSet(F, { point: 0.9 }); look('chopin', () => moV(-0.06, 0.2, -0.2), { ang: 0.8, I: 1.0 }); } },
          { at: 34, run: () => { SX.buildHi = 2; const F = SX.cC; F.pointI = 1; F.pointT = moV(0.3, 0.2, -0.25); poseSet(F, { point: 0.9 }); setFace(SX.V, 'joy'); } },
          { at: 34, run: () => auto2('chopin', 'fantastic buildings') },
        ],
        tableau: Array(5).fill(() => {}),
      },
      p7: {
        anchors: { bal: () => moTop(SX.V, 0.03), folk: () => moCenter(SX.RU, 0.02), chopin: () => (SX.accord.visible && SX.accord.parent !== SX.accCase ? toTH(SX.accord, 0, 0.06, 0) : moTop(SX.acc, 0.05)) },
        beats: [
          { at: 0, run: () => { moStart(); moReset(); mood('day', 1.0); SX.skyTo = 0; const was = moArrive('school', moFrom('p6', 'square') ? 'square' : null, 0.2);          // In the afternoon, we arrived at a school：红场沉下去，学校的活动室升起来；大家从左边的门走进来
              SX.G.forEach((F, i) => { if (was && F.root.visible) moGo(F, [[-0.3, -0.06], [-0.22 + 0.0, -0.08 + 0.045 * i]], 1.8, 0.1 * i, { face: [0.3, 0] }); else moPut(F, -0.22, -0.08 + 0.045 * i, [0.3, 0], 0.3 + 0.1 * i); poseSet(F, {}); setFace(F, 'smile'); F.glowTo = 0; });
              look('bal', () => moCenter(SX.G), { ang: 0.9, I: 0.6 }); } },
          { at: 9, run: () => { const P = [[0.1, -0.12], [0.16, -0.07], [0.2, -0.02], [0.13, -0.0], [0.22, -0.12]]; SX.RU.forEach((F, i) => { moPut(F, ...P[i], [-0.3, 0], 0.1 * i); poseSet(F, i === 1 ? { wave: 0.9 } : {}); setFace(F, 'smile'); }); poseSet(SX.V, { wave: 0.9 }); look('folk', () => moCenter(SX.RU), { ang: 0.9, I: 0.8 }); } },          // and met a group of Russian students：右边一群俄罗斯学生，招手
          { at: 11, run: () => auto2('folk', 'a group of Russian students') },
          { at: 15, run: () => { for (const F of [...SX.G, ...SX.RU]) poseSet(F, {}); moGame(); look('chopin', () => moV(0, 0.08, -0.06), { ang: 1.0, I: 0.7 }); } },          // We played games：大家围成一圈传球
          { at: 16, run: () => auto2('chopin', 'played games') },
          { at: 20, run: () => { SX.ballT = null; moHold(SX.ball, SX.r1.hand[1], 0, -0.012, 0.006); SX.ball.scale.setScalar(1); SX.tw.delete(SX.ball); SX.ball.visible = true; const ORD = [SX.cA, SX.r1, SX.V, SX.r2, SX.cB, SX.r3, SX.cC, SX.r4]; const P = [[-0.2, -0.04], [-0.14, -0.08], [-0.08, -0.05], [-0.02, -0.09], [0.04, -0.05], [0.1, -0.09], [0.16, -0.05], [0.22, -0.09]];          // and soon became friends：混在一起，肩并肩笑着
              ORD.forEach((F, i) => { moGo(F, [P[i]], 1.2, 0.05 * i, { face: CAMV }); poseSet(F, {}); setFace(F, 'joy'); }); moGo(SX.acc, [[0.26, -0.16]], 1.2, 0.1, { face: [0, 0] }); poseSet(SX.acc, {}); setFace(SX.acc, 'smile'); look('bal', () => moCenter([SX.V, SX.r2]), { ang: 1.0, I: 0.6 }); } },
          { at: 20, run: () => auto2('bal', 'became friends') },
          { at: 22, run: () => { const F = SX.acc; moGo(F, [[0.28, -0.17]], 0.6, 0, { face: [0.28, -0.3] }); poseSet(F, { crouch: 0.6 }); look('folk', () => moMid(SX.acc), { ang: 0.4, I: 0.9 }); } },          // Later, someone took out his accordion：后面那个同学走到长凳边，从盒子里拿出手风琴
          { at: 24, run: () => { SX.accTake = 0; } },
          { at: 25, run: () => { const F = SX.acc; poseSet(F, { hold: 1 }); moGo(F, [[MX.x, MX.z]], 1.2, 0.2, { face: CAMV }); setFace(F, 'smile'); look('chopin', () => toTH(SX.accord, 0, 0.02, 0), { ang: 0.35, I: 1.0 }); } },
          { at: 26, run: () => auto2('chopin', 'his accordion') },
          { at: 28, run: () => { SX.playAcc = 1; setFace(SX.acc, 'sing'); moHide(SX.ball); moRingForm(); look('folk', () => moV(MX.x, 0.1, MX.z), { ang: 1.1, I: 0.8 }); } },          // and soon everyone got together：大家一个个围拢过来，手拉手围成一圈
          { at: 30, run: () => auto2('folk', 'everyone got together') },
          { at: 34, run: () => { if (SX.ring) SX.ring.spin = 0.45; for (const F of SX.ring?.mem || []) setFace(F, 'sing'); } },          // to sing and dance：转起圈来，唱着
          { at: 38, run: () => { if (SX.ring) SX.ring.spin = 0.7; for (const F of SX.ring?.mem || []) setFace(F, 'joy'); SX.clockGo = 1; SX.skyTo = 1; mood('dusk', 0.35); look('bal', () => moV(MX.x, 0.1, MX.z), { ang: 1.1, I: 0.8 }); } },          // We were so happy that we didn’t notice the time：越转越欢；窗外天暗了，钟转过去，没人看
          { at: 39, run: () => auto2('bal', 'so happy') },
          { at: 44, run: () => auto2('chopin', 'didn’t notice the time') },
          { at: 46, run: () => { SX.skyTo = 2; SX.poolTo = 1; } },
          { at: 47, run: () => { if (SX.ring) SX.ring.spin = 0.4; for (const F of SX.ring?.mem || []) setFace(F, 'smile'); setFace(SX.V, 'joy'); look('bal', () => moMid(SX.V), { ang: 0.6, I: 0.8 }); } },          // It was such a good experience!：屋里的灯亮着，他在圈里笑着
          { at: 49, run: () => auto2('bal', 'such a good experience') },
        ],
        tableau: Array(5).fill(() => {}),
      },
    };
    // 传球：八个人围成一圈，一个球在他们之间弧线飞过
    const moGame = () => { const mem = [SX.cA, SX.r1, SX.V, SX.r2, SX.cB, SX.r3, SX.cC, SX.r4]; const n = mem.length; mem.forEach((F, i) => { const a = (i / n) * Math.PI * 2 + Math.PI / 2; const x = MX.x + Math.cos(a) * 0.15, z = MX.z + Math.sin(a) * 0.1; moGo(F, [[x, z]], 0.9, 0.04 * i, { face: [MX.x, MX.z] }); }); moGo(SX.acc, [[0.27, -0.17]], 0.9, 0.1, { face: [MX.x, MX.z] }); SX.ballT = { t: -1.0, mem, order: [2, 5, 0, 3, 6, 1, 4, 7] }; SX.ball.visible = true; };
    // 围成一圈：一个个走到圈上自己的位置，到了就拉起手（everyone got together）
    const moRingForm = () => { const mem = [SX.V, SX.r2, SX.cB, SX.r3, SX.cC, SX.r4, SX.cA, SX.r1]; SX.ring = { mem, ang: -Math.PI / 2, spin: 0, r: 0.117, rz: 0.092, joined: mem.map(() => 0) };
      mem.forEach((F, i) => { F.ringI = i; const a = SX.ring.ang + (i / mem.length) * Math.PI * 2, x = MX.x + Math.cos(a) * SX.ring.r, z = MX.z + Math.sin(a) * SX.ring.rz; poseSet(F, {}); setFace(F, 'smile'); moGo(F, [[x, z]], 0.9, 0.22 * i, { face: [MX.x, MX.z], then: (Q) => { SX.ring.joined[Q.ringI] = 1; setFace(Q, 'joy'); } }); }); };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const moTickPerson = (F, t, dt, dtR) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : FLR;
      poseTick(F, t, dt, 5);
      const H = F.H;
      { const k = (F.seatK = damp(F.seatK ?? 0, F.seat ?? 0, 4, dt)); if (k > 0.002) { for (const i of [0, 1]) { F.thigh[i].rotation.x += (-1.45 - F.thigh[i].rotation.x) * k; F.shin[i].rotation.x += (1.4 - F.shin[i].rotation.x) * k; } const sy = (F.seatY ?? FLR + 0.034) - 0.45 * H; F.root.position.y += (sy - F.root.position.y) * k; } }
      if (F.handTo) { const k = (F.handK = damp(F.handK ?? 0, 1, 6, dt)); for (const [i, w] of F.handTo) poseArm(F, i, F.spine.worldToLocal(TH.localToWorld(w.clone())), moV(i ? 1 : -1, -1, 0), k); } else F.handK = 0;
    };
    const moRingTick = (t, dt) => {          // 圈：加入的人沿着圈走，两只手拉着左右两边的人。后半圈的人面朝圈心（也就是朝镜头），前半圈的人面朝圈外（也朝镜头），两头在圈的左右两侧转过来；手的目标平滑过渡，不跳
      const R = SX.ring; if (!R) return; const n = R.mem.length;
      if (R.spin > 0) R.ang += dt * R.spin;
      const pos = R.mem.map((F, i) => { const a = R.ang + (i / n) * Math.PI * 2; return [MX.x + Math.cos(a) * R.r, MX.z + Math.sin(a) * R.rz]; });
      const wrap = (d) => Math.atan2(Math.sin(d), Math.cos(d)), kk = 1 - Math.exp(-Math.min(dt, 0.1) * 10), kh = 1 - Math.exp(-Math.min(dt, 0.1) * 14);
      R.mem.forEach((F, i) => { if (!R.joined[i] || F.mv) { F.handTo = null; F.ringHT = null; return; } const [x, z] = pos[i]; F.root.position.x = x; F.root.position.z = z;
        { const a = R.ang + (i / n) * Math.PI * 2, s0 = Math.sin(a), u = clamp01((s0 + 0.1) / 0.5), w = u * u * (3 - 2 * u), yc = Math.atan2(MX.x - x, MX.z - z), yt = yc + (Math.cos(a) >= 0 ? 1 : -1) * Math.PI * w;
          F.root.rotation.y += wrap(yt - F.root.rotation.y) * (dt > 0 ? kk : 0); } F.sxYaw = null;
        if (R.spin > 0) { F.walking = true; walkLegs(F, t * 7 + i, 0.6); F.baseY = FLR; } else F.walking = false;
        const cand = []; for (const j of [(i + n - 1) % n, (i + 1) % n]) { if (!R.joined[j]) continue; const [x2, z2] = pos[j]; const w = moV((x + x2) / 2, FLR + 0.64 * (F.H + R.mem[j].H) / 2, (z + z2) / 2); /* 两人共用一个握手点，放在腰的高度：手够得着，真的拉在一起 */ F.root.updateMatrixWorld(true); const lx = F.spine.worldToLocal(TH.localToWorld(w.clone())).x; cand.push([lx, w]); }
        const hands = []; if (cand.length === 2) { cand.sort((p, q) => p[0] - q[0]); hands.push([0, cand[0][1]], [1, cand[1][1]]); } else if (cand.length === 1) hands.push([cand[0][0] > 0 ? 1 : 0, cand[0][1]]);
        F.ringHT = F.ringHT || [null, null]; for (const h of hands) { const p = F.ringHT[h[0]]; if (!p) F.ringHT[h[0]] = h[1].clone(); else if (dt > 0) p.lerp(h[1], kh); h[1] = F.ringHT[h[0]]; }
        F.handTo = hands.length ? hands : null; });
    };
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const P of PIECES) if (P.g.visible) k = Math.max(k, P.t); SX.wash.material.opacity = 0.5 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = FLR;
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * 8, 0.8); if (F.pk.up > 0.05) F.neck.rotation.x = -0.45 * F.pk.up; if (F.pk.hold > 0.05) for (const i2 of [0, 1]) poseArm(F, i2, moV((i2 ? 1 : -1) * 0.06 * F.H, 0.2 * F.H, 0.17 * F.H), moV(i2 ? 1 : -1, -1, 0), F.pk.hold); }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) moTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      moRingTick(t, dt);
      for (const F of SX.all) if (F.root.visible && !F.walking) moTickPerson(F, t, dt, dtR); else if (F.root.visible && F.handTo) { const k = 1; for (const [i, w] of F.handTo) poseArm(F, i, F.spine.worldToLocal(TH.localToWorld(w.clone())), moV(i ? 1 : -1, -1, 0), k); }
      // ── 人亮起来（everyone felt excited）：一个个，脚下一圈暖光、衣服泛暖
      if (SX.glowRun != null) { SX.glowRun += dt; for (const F of SX.G) if (F.glowAt != null && SX.glowRun >= F.glowAt) { F.glowTo = 1; F.glowAt = null; poseSet(F, { cheer: 0.8 }); setFace(F, 'joy'); } if (SX.G.every((F) => F.glowAt == null)) SX.glowRun = null; }
      for (const F of SX.all) { const g0 = F.glow; F.glow = damp(F.glow, F.glowTo, 4, dt); if (Math.abs(F.glow - g0) > 1e-4 || (F.glow > 0.01) !== F.pool.visible) { const v = F.glow; for (const m of [F.topM, F.legsM]) m.emissive.setRGB(0.3 * v, 0.2 * v, 0.06 * v); F.pool.visible = v > 0.01 && F.root.visible; } if (F.pool.visible) { F.pool.position.set(F.root.position.x, FLR + 0.0018, F.root.position.z); F.pool.material.opacity = 0.6 * F.glow; } }
      // ── 1 阳光
      { SX.sunK = damp(SX.sunK, SX.sunTo, 1.5, dt); SX.sun.visible = SX.sunK > 0.01; SX.sun.material.opacity = 0.75 * SX.sunK; }
      // ── 2 纪念墙的金星
      { SX.plaqueK = damp(SX.plaqueK, SX.plaqueTo, 3, dt); SX.plaqueM.emissiveIntensity = 0.8 * SX.plaqueK; }
      // ── 3 玻璃泪滴：三层先后垂下来；微光一闪一闪
      { const on = SX.tearsTo > 0 && SETS.hall3.g.visible; SX.tears.visible = on || SX.tearsK.some((k) => k > 0.01);
        if (SX.tears.visible) { SX.tearL.forEach((m, i) => { const to = SX.tearsTo > 0 && SETS.hall3.to > 0 ? 1 : 0; const k0 = SX.tearsK[i]; let k = k0; if (to > k0) { SX.tearRun = (SX.tearRun ?? 0); k = Math.min(1, k0 + dt / 1.4 * (SX.tearsT ? 1 : 1)); if (i && SX.tearsK[i - 1] < 0.35) k = k0; } else k = Math.max(0, k0 - dtR / 0.5); SX.tearsK[i] = k; m.visible = k > 0.001; m.scale.y = Math.max(0.001, ease(k) * Math.min(1, SETS.hall3.g.scale.y)); });          // 换段时跟着大厅一起收回去
          SX.tearGlowK = damp(SX.tearGlowK, SX.tearGlowTo, 2, dt); SX.tearM.emissiveIntensity = SX.tearGlowK * (0.85 + 0.15 * Math.sin(t * 2.3)) * clamp01(SX.tearsK[0] * 2); const hk = SX.tearsK[2]; SX.tearHalo.forEach((h, i) => { h.visible = hk > 0.01; h.material.opacity = 0.18 * hk * SX.tearGlowK * (0.8 + 0.2 * Math.sin(t * 1.7 + i)); }); }
        else for (const h of SX.tearHalo) h.visible = false; }
      // ── 3 蜡烛形的灯；4 房间的台灯
      { SX.lampK = damp(SX.lampK, SX.lampTo, 2, dt); const on = SX.lampK > 0.01 && SETS.hall3.g.visible; if (!SX.candleH) { SX.candleH = SX.lampPos.map((p) => { const h = glowHalo(0.03, 0xffc06a, 0); h.position.set(...p); TH.add(h); return h; }); } for (const h of SX.candleH) { h.visible = on; h.material.opacity = 0.85 * SX.lampK * SETS.hall3.g.scale.y; } }
      { SX.roomK = damp(SX.roomK, SX.roomTo, 2, dt); SX.lampH.material.opacity = 0.8 * SX.roomK; SX.roomPool.material.opacity = 0.5 * SX.roomK; SX.lampH.visible = SX.roomPool.visible = SX.roomK > 0.01; }
      // ── 4 冰淇淋：一勺一勺；晚饭推开盘子；写日记
      if (SX.eatT != null) { SX.eatT += dt; const F = SX.V, ph = (Math.sin(SX.eatT * 5) + 1) / 2; F.pointI = 1; F.pointT = toTH(F.head, 0, -0.02 * F.H, 0.06 * F.H).lerp(toTH(SX.ice, 0, 0.022, 0), ph); poseSet(F, { point: 1 }); const n = Math.min(2, Math.floor(SX.eatT / 0.9)); SX.ice.userData.scoops.forEach((s, i) => { s.visible = i >= n; }); }
      if (SX.dinnerPush != null && SX.dinner[1].visible) { SX.dinnerPush = Math.min(1, SX.dinnerPush + dt / 0.8); SX.dinner[1].position.z = DT.z + 0.004 + 0.014 * ease(SX.dinnerPush); }
      { const want = SX.diaryOn && SX.V.root.visible && SETS.room.to > 0; if (want && SX.diary.parent !== SX.V.hips) { moHold(SX.diary, SX.V.hips, 0, 0.035 * HP, 0.15 * HP, 0, 0, 0); SX.diary.visible = true; } if (!want && SX.diary.visible && SX.diary.parent !== TH) { SX.diary.visible = false; TH.add(SX.diary); } if (SX.writeT != null && want) { SX.writeT += dt; const F = SX.V; F.pointI = 1; F.pointT = toTH(SX.diary, 0.004 * Math.sin(SX.writeT * 9), 0.004, 0.003 * Math.cos(SX.writeT * 5)); poseSet(F, { hold: 0.8, bow: 0.3, point: 1 }); } }
      // ── 4 串灯
      { SX.bulbK = damp(SX.bulbK, SX.bulbTo, 2, dt); for (const b of SX.bulbs) { b.visible = SX.bulbK > 0.01 && SETS.cafe.g.visible; b.material.opacity = 0.9 * SX.bulbK; } }
      // ── 5 雨、水洼、雨后的雾气
      { SX.rainK = damp(SX.rainK, SX.rainTo, 1.5, dt); const on = SX.rainK > 0.01; SX.rain.visible = on; if (on) { const a = SX.rain.geometry.attributes.position.array; SX.rainP.forEach((p, i) => { p[1] -= dt * 0.9; if (p[1] < FLR) p[1] += 0.5; a[i * 6] = p[0] - 0.004; a[i * 6 + 1] = p[1] + 0.03; a[i * 6 + 2] = p[2]; a[i * 6 + 3] = p[0]; a[i * 6 + 4] = p[1]; a[i * 6 + 5] = p[2]; }); SX.rain.geometry.attributes.position.needsUpdate = true; SX.rain.material.opacity = 0.55 * SX.rainK; } }
      { const k0 = SX.pudK; SX.pudK = damp(SX.pudK, SX.pudTo, 0.8, dt); if (Math.abs(SX.pudK - k0) > 1e-4 || (SX.pudK > 0.01) !== SX.puddles[0].visible) SX.puddles.forEach((p) => { p.visible = SX.pudK > 0.01; p.scale.set(p.userData.s0.x * Math.max(0.01, SX.pudK), p.userData.s0.y * Math.max(0.01, SX.pudK), 1); }); }
      { SX.mistK = damp(SX.mistK, SX.mistTo, 0.8, dt); const on = SX.mistK > 0.01; SX.mist.forEach((h, i) => { h.visible = on; if (on) { h.position.set(-0.4 + ((i * 0.17 + t * 0.012) % 0.8), FLR + 0.05 + 0.03 * Math.sin(i * 2.1), -0.2 + 0.07 * (i % 3)); h.material.opacity = 0.22 * SX.mistK; } }); }
      // ── 6 列车进站；吊灯、拱顶；仰着头走过时头顶那一盏最亮；红场上的建筑被照亮
      if (SX.trainGo) { const w = SX.trainGo; w.t += dt; const k = ease(clamp01((w.t - w.d) / w.dur)); SX.train.position.x = w.from + (w.to - w.from) * k; if (w.t > w.d + w.dur) SX.trainGo = null; }
      if (SETS.metro.g.visible) { const vx = SX.V.root.position.x; for (let i = 0; i < 4; i++) { let to = SX.chandTo[i]; if (SX.palaceWalk) to = Math.max(to, clamp01(1 - Math.abs(vx - SX.chand[i].position.x) / 0.09)); SX.chandK[i] = damp(SX.chandK[i], to, 3, dt); } SX.chandM.emissiveIntensity = 0.2 + 0.6 * Math.max(...SX.chandK); SX.chand.forEach((c, i) => { c.userData.h.material.opacity = 0.7 * SX.chandK[i]; c.userData.h.visible = SX.chandK[i] > 0.01; }); SX.vaultK = damp(SX.vaultK, SX.vaultTo, 2, dt); SX.vaultM.emissiveIntensity = 0.35 * SX.vaultK; }
      if (SETS.square.g.visible) { const b = SX.buildHi || 0; SX.basilK = damp(SX.basilK ?? 0, b >= 1 ? 1 : 0, 2.5, dt); SX.kremK = damp(SX.kremK ?? 0, b >= 2 ? 1 : 0, 2.5, dt); SX.basilBody.material.emissive.setRGB(0.22 * SX.basilK, 0.15 * SX.basilK, 0.06 * SX.basilK); SX.kremlin.material.emissive.setRGB(0.22 * SX.kremK, 0.14 * SX.kremK, 0.05 * SX.kremK); }
      // ── 7 传球、手风琴、窗外的天、钟、屋里的灯
      if (SX.ballT) { const B = SX.ballT; B.t += dt; if (B.t >= 0) { const seg = Math.floor(B.t / 0.75), u = (B.t % 0.75) / 0.75, o = B.order, A = B.mem[o[seg % o.length]], Bm = B.mem[o[(seg + 1) % o.length]]; const pa = toTH(A.root, 0, 0.55 * A.H, 0), pb = toTH(Bm.root, 0, 0.55 * Bm.H, 0); SX.ball.position.lerpVectors(pa, pb, u); SX.ball.position.y += 0.07 * Math.sin(Math.PI * u); for (const F of B.mem) if (!F.mv) poseSet(F, F === Bm && u > 0.6 ? { reach: 0.7 } : {}); } }
      if (SX.accTake != null) { SX.accTake += dt; if (SX.accTake > 0.35 && SX.accord.parent === SX.accCase) { moHold(SX.accord, SX.acc.spine, 0, 0.2 * SX.acc.H, 0.095 * SX.acc.H, 0, 0, 0); SX.accord.scale.setScalar(0.8); SX.accord.visible = true; SX.accTake = null; } }
      if (SX.accord.visible && SX.accord.parent !== SX.accCase) { const F = SX.acc; F.root.updateMatrixWorld(true); for (const i of [0, 1]) { const s = i ? 1 : -1, sq = SX.playAcc ? 0.25 + 0.2 * Math.sin(t * 4) : 0.4; const w = SX.accord.localToWorld(moV(s * 0.014 * (0.6 + sq), 0, 0.006)); poseArm(F, i, F.spine.worldToLocal(w), moV(s, -1, 0), 1); } const sq = SX.playAcc ? 0.65 + 0.35 * Math.sin(t * 4) : 1; SX.accord.userData.L.position.x = -0.014 * sq - 0.002; SX.accord.userData.R.position.x = 0.014 * sq + 0.002; SX.accord.userData.bel.scale.x = Math.max(0.3, sq); }
      { SX.skyK = damp(SX.skyK, SX.skyTo, 0.7, dt); const k = SX.skyK, c = SX.winSky.color; if (k < 1) c.setRGB(0.87 + (0.9 - 0.87) * k, 0.91 + (0.66 - 0.91) * k, 0.93 + (0.5 - 0.93) * k); else { const u = k - 1; c.setRGB(0.9 + (0.25 - 0.9) * u, 0.66 + (0.3 - 0.66) * u, 0.5 + (0.48 - 0.5) * u); } }
      if (SX.clockGo) { SX.clockT += dt; SX.minH.rotation.z = -SX.clockT * 2.6; SX.hourH.rotation.z = -Math.PI / 2 - SX.clockT * 2.6 / 12; }
      { SX.poolK = damp(SX.poolK, SX.poolTo, 1.5, dt); for (const p of SX.lightPools) { p.visible = SX.poolK > 0.01 && SETS.school.g.visible; p.material.opacity = 0.35 * SX.poolK; } }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const entities = {          // 画面里能点、能亮的东西
        V: [SX.V.root], we: roots(SX.G), mates: roots([SX.cA, SX.cB, SX.cC]), street: [SX.facade], places: [SX.facade],
        museum: [SX.hallWall], halls: [SX.hallWall, SX.cases], plaque: [SX.plaque], guide: [SX.guide.root], cases: [SX.cases], weUs: roots([...SX.G, SX.guide]),
        hall3: [SX.hall3], tears: [SX.tears], lamps: [SX.hall3],
        rest: [SX.rest], park: [SX.park], lunch: SX.plates, ice: [SX.ice], cups: [SX.ice, ...SX.cups], dinner: [SX.dinner[1]], dinV: [SX.dinner[1]], pillow: [SX.pillow, SX.bed], diary: [SX.diary],
        puddles: SX.puddles, metro: [SX.train], stations: [SX.arcade, SX.vault], palace: [SX.vault, ...SX.chand], square: [SETS.square.g.children[0]], buildings: [SX.basil, SX.kremlin], basil: [SX.basil],
        school: [SX.schoolM], students: roots(SX.RU), ball: [SX.ball], friends: roots([...SX.G, ...SX.RU]), acc: [SX.acc.root], accord: [SX.accord], everyone: roots([...SX.G, ...SX.RU]), clock: [SX.clock], ringAll: roots([...SX.G, ...SX.RU]),
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
