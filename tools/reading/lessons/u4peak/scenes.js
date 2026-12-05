    // ── Reaching New Heights（八下 Unit 4 Section B 1b）：珠穆朗玛峰。一座山从书里长出来，五段都站在这一座山上，变的是山上的人和时间
    //   一个想法：“台阶”。北坡山脊上那道四米多的岩壁（第二台阶）是全课的焦点：1960 年刘连满用自己的肩膀当梯子，1975 年一架金属梯子正好立在他站过的地方，
    //   以后的人沿着这架“中国梯”很快就上去了；2020 年山脚的测量点把光打到峰顶的红色觇标上量出高度；最后马洛里站在山脚抬头：because it’s there
    //   1 山长出来，旗云从峰顶吹开；一个人站上峰顶伸手，云从他手边飘过；三个人往上走，只有前两个到顶；风雪来了，他们顶着风；前面的温度计红柱降到 –30；空气稀薄，前面的人弯腰喘气；岩壁；天说变就变
    //   2 一串脚印从山脚走到岩壁下就断了，峰顶的雪干干净净；北坡（朝着我们这一面）；这条路暗下去，风沿着它刮（死亡之路）；山脚出现四个人，抬头看，领头的举起冰镐
    //   3 四个人沿山脊走到岩壁下，名字一个个亮；一只鸟往上飞，飞不到台阶那么高又落下去；刘连满面对岩壁蹲下，屈银华踩上他的肩，他慢慢站直，王富洲、贡布在两边扶着；
    //     屈银华一点点爬上去，放下绳子，贡布、王富洲、刘连满一个个上来；天黑了，刘连满累得坐在山脊上，另外三人摸黑上到峰顶，贡布插上国旗
    //   4 天亮，1960 年的人退场；1975 年的队伍上到峰顶立起红色觇标（做科研）；另一名队员扛着梯子来到岩壁，梯子立起来，正好立在刘连满站过的地方；
    //     一串登山者很快地沿着梯子爬上去；2020 年的测量队在峰顶立起新觇标，山脚三个测量点把光打到觇标上
    //   5 风暴，雪从北坡滑下来；两个人到顶欢呼，三个人在半路转身下山；一个人在风里爬梯子，上去后抬头看峰顶、顶着风接着走；马洛里出现在山脚，抬手指向山：because it’s there
    const SX = { pops: new Set(), movers: [], vz: null };
    const pkV = (x, y, z) => new V3(x, y, z);
    const pkInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const pkOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    // ── 山：一块高度场。北坡山脊沿 z = PKZ 从左往右升高，左边是下段山脊，第二台阶在 x = -0.183 竖起来，上段山脊，峰顶在 x = 0.25
    const PKZ = -0.08, SUMX = 0.25, WALLX = -0.245;
    // 第二台阶朝着镜头：上段山脊在 x = -0.245 处突然升高，岩壁的正面在 WZ，岩壁前面的北坡上凿出一块雪台（LZ），人站在雪台上面对岩壁往上爬
    const WZ = PKZ + 0.03, LZ = PKZ + 0.068, CX = -0.18, CZ = PKZ + 0.056, LEDGE = 0.118, TOPY = 0.365;
    const pkSm = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const pkR = (x) => {          // 山脊线的高度
      const lo = 0.065 + 0.055 * clamp01((x + 0.49) / 0.25), up = 0.36 + 0.03 * clamp01((x + 0.245) / 0.365);
      if (x < 0.12) return lo + (up - lo) * pkSm(-0.252, -0.24, x);
      if (x <= SUMX) return 0.39 + 0.13 * Math.pow(clamp01((x - 0.12) / (SUMX - 0.12)), 0.8);
      return 0.52 - 0.41 * Math.pow(clamp01((x - SUMX) / (0.49 - SUMX)), 1.1);
    };
    const pkW = (x) => 0.012 + 0.03 * Math.exp(-(((x + 0.3) / 0.05) ** 2)) + 0.012 * Math.exp(-(((x - SUMX + 0.03) / 0.04) ** 2)) + 0.014 * Math.exp(-(((x + 0.03) / 0.04) ** 2)) + 0.01 * pkSm(-0.25, -0.24, x) * (1 - pkSm(-0.13, -0.11, x));          // 山脊上能站人的宽度
    const pkN = (x, z) => Math.sin(x * 31 + z * 17) * 0.5 + Math.sin(x * 67 - z * 41 + 1.3) * 0.3 + Math.sin(x * 113 + z * 97 + 2.1) * 0.2;
    const pkH = (x, z) => {          // 任意一点的地面高度
      const r = pkR(x), w = pkW(x), dz = z - PKZ; let h;
      if (Math.abs(dz) <= w) h = r;
      else if (dz > 0) { const sp = 0.27 + 0.05 * Math.sin(x * 9 + 0.5), s = clamp01((dz - w) / sp), m = s * (1 - s) * 4; h = r * Math.pow(1 - s, 1.5) * (1 + 0.1 * pkN(x, z) * m + 0.09 * Math.cos(x * 38 + Math.sin(z * 9)) * m); }          // 北坡：一道道岩脊和雪槽
      else { const s = clamp01((-dz - w) / 0.25); h = r * Math.pow(1 - s, 1.25) * (1 + 0.06 * pkN(x, z) * s * (1 - s) * 4); }
      const lx = pkSm(-0.262, -0.25, x) * (1 - pkSm(-0.128, -0.116, x));          // 第二台阶前面的雪台：在北坡上凿出来的一块平地
      if (lx > 0 && dz > 0) { const lz = pkSm(0.0, 0.022, dz) * (1 - pkSm(0.112, 0.13, dz)); h += (LEDGE - h) * lx * lz; if (dz > 0.11) h += (Math.min(h, LEDGE * Math.pow(1 - clamp01((dz - 0.11) / 0.22), 1.4)) - h) * lx; }
      const pk = (px, pz, Hh, rad) => Hh * Math.pow(Math.max(0, 1 - Math.hypot(x - px, (z - pz) * 1.2) / rad), 1.4);
      h = Math.max(h, pk(-0.4, -0.29, 0.16, 0.17), pk(0.44, -0.29, 0.2, 0.15));
      return Math.max(h, 0.012 + 0.003 * Math.sin(x * 21) * Math.sin(z * 17));
    };
    const SNOW = new THREE.Color(0xf3f5f7), ROCK = new THREE.Color(0x4c515a), BAND = new THREE.Color(0x9a8f7c), TC = new THREE.Color();
    const pkField = (z0, z1, nx, nz) => {          // 一片高度场（北面、背面各一片）
      const g = new THREE.PlaneGeometry(0.98, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); const p = g.attributes.position, zc = (z0 + z1) / 2;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + zc; p.setXYZ(i, x, pkH(x, z), z); }
      g.computeVertexNormals(); const n = g.attributes.normal, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const ny = n.getY(i), y = p.getY(i), steep = 1 - pkSm(0.5, 0.82, ny); TC.copy(SNOW).lerp(ROCK, steep * pkSm(0.03, 0.08, y)); if (y > 0.33 && y < 0.39 && steep > 0.4) TC.lerp(BAND, 0.55); TC.toArray(col, i * 3); }          // 陡的地方露出岩石，峰顶下面一道黄带
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const pkSkirt = () => {          // 四周的侧面：山是实心的一块，不是一张皮
      const pos = [], N = 80, edge = (f) => { for (let i = 0; i < N; i++) { const [x0, z0] = f(i / N), [x1, z1] = f((i + 1) / N), h0 = pkH(x0, z0), h1 = pkH(x1, z1); pos.push(x0, 0, z0, x1, 0, z1, x1, h1, z1, x0, 0, z0, x1, h1, z1, x0, h0, z0); } };
      edge((u) => [-0.49 + 0.98 * u, 0.37]); edge((u) => [0.49, 0.37 - 0.74 * u]); edge((u) => [0.49 - 0.98 * u, -0.37]); edge((u) => [-0.49, -0.37 + 0.74 * u]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
    };
    const pkRock = () => {          // 第二台阶：一块岩壁，正面朝着我们，最上面四米多几乎垂直
      const g = new THREE.Group(), m = envM(0x868b93, 0.95), m2 = envM(0x979ba2, 0.95); SX.rockMats = [m, m2];
      const d = WZ - (PKZ - 0.06); mesh(new THREE.BoxGeometry(0.11, TOPY - 0.1, d), m, g, -0.19, (TOPY + 0.1) / 2, WZ - d / 2 - 0.004);
      [[-0.228, 0.3, 0.03, 0.08, 0.026, 0.2], [-0.205, 0.2, 0.034, 0.1, 0.03, -0.15], [-0.152, 0.25, 0.03, 0.12, 0.024, 0.1], [-0.17, 0.335, 0.036, 0.05, 0.022, -0.2], [-0.235, 0.16, 0.03, 0.08, 0.03, 0.3], [-0.145, 0.15, 0.032, 0.09, 0.028, -0.1]]
        .forEach(([x, y, w, h, dd, r], i) => { const b = mesh(new THREE.BoxGeometry(w, h, dd), i % 2 ? m2 : m, g, x, y, WZ - dd / 2 + 0.003); b.rotation.set(r * 0.25, r * 0.5, r * 0.3); });
      mesh(new THREE.BoxGeometry(0.112, 0.006, d + 0.004), envM(0xf3f5f7, 0.9), g, -0.19, TOPY - 0.002, WZ - d / 2 - 0.004);          // 台阶顶上一层雪
      return g;
    };
    const pkTent = (col) => { const g = new THREE.Group(), m = envM(col, 0.8); const t = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 3), m, g, 0, 0.01, 0); t.rotation.set(-Math.PI / 2, 0, Math.PI / 2); return g; };          // 三角形的帐篷
    const pkMountain = () => {
      const g = new THREE.Group(), fm = envM(0xffffff, 0.92, { vertexColors: true, flatShading: true }), sm = envM(0x5f646c, 0.95);
      SX.north = mesh(pkField(PKZ, 0.37, 196, 90), fm, g); SX.back = mesh(pkField(-0.37, PKZ, 196, 58), fm, g); SX.skirt = mesh(pkSkirt(), sm, g);
      SX.rock = pkRock(); g.add(SX.rock);
      SX.cap = mesh(new THREE.ConeGeometry(0.045, 0.03, 6), envM(0xf6f7f8, 0.9), g, SUMX, 0.51, PKZ); SX.cap.rotation.y = 0.3;          // 峰顶那一小块雪
      SX.tents = [pkTent(0xb27a58), pkTent(0x7d8a9a)]; SX.tents[0].position.set(-0.4, 0.012, 0.25); SX.tents[1].position.set(-0.34, 0.012, 0.28); SX.tents[1].rotation.y = 0.5; for (const t of SX.tents) g.add(t);          // 山脚的营地
      return g;
    };
    // ── 人（引擎的身体，穿上羽绒服、背包）
    const pkPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe6c4a0, 0.62), top = mk(o.top ?? 0x34405e, 0.85), legs = mk(o.legs ?? 0x2a2c34, 0.85), shoe = mk(o.shoe ?? 0x1c1a1a, 0.6);
      const P = body(H, { thigh: legs, shin: o.puttee != null ? mk(o.puttee, 0.85) : legs, foot: shoe, torso: top, upper: top, fore: top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.08 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      if (o.hat != null) { const hm = mk(o.hat, 0.85); hairCap(P, hm, 1.12); if (o.bobble) mesh(new THREE.SphereGeometry(0.018 * H, 8, 6), hm, P.head, 0, 0.075 * H, -0.01 * H); }
      else hairCap(P, mk(o.hair ?? 0x231a14, 0.9), 1);
      if (o.hood != null) { const hd = mesh(new THREE.TorusGeometry(0.05 * H, 0.016 * H, 6, 14), mk(o.hood, 0.9), P.head, 0, 0.0, -0.005 * H); hd.rotation.x = 0.1; }          // 羽绒服的帽子圈
      if (o.pack != null) { const pm = mk(o.pack, 0.85); mesh(new THREE.BoxGeometry(0.11 * H, 0.17 * H, 0.07 * H), pm, P.spine, 0, 0.21 * H, -0.08 * H); if (o.oxy) { const c = mesh(new THREE.CylinderGeometry(0.018 * H, 0.018 * H, 0.15 * H, 8), mk(0x8a8e94, 0.4), P.spine, 0.035 * H, 0.24 * H, -0.125 * H); void c; } }
      if (o.puff) mesh(new THREE.SphereGeometry(0.085 * H, 12, 8), top, P.spine, 0, 0.21 * H, 0.008 * H).scale.set(1.05, 1.3, 0.85);          // 鼓鼓的羽绒服
      if (o.scarf != null) mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 6, 12), mk(o.scarf, 0.85), P.spine, 0, 0.31 * H, 0).rotation.x = Math.PI / 2;
      if (o.axe) { const am = mk(0x3a3c40, 0.5); P.axe = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.006 * H, 0.006 * H, 0.42 * H, 5), am, P.axe, 0, -0.12 * H, 0); mesh(new THREE.BoxGeometry(0.16 * H, 0.02 * H, 0.012 * H), am, P.axe, 0.02 * H, 0.08 * H, 0); P.hand[1].add(P.axe); }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); return P;
    };
    const pkLegDrop = (P) => { let l = 0; for (const i of [0, 1]) { const a = P.thigh[i].rotation.x, b = P.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * P.H; };
    const pkWT = (P, p) => { P.root.updateMatrixWorld(true); return P.spine.worldToLocal(TH.localToWorld(p.clone())); };
    const pkQ = new THREE.Quaternion();
    const pkArm = (P, i, tgt, pole, w) => { if (w <= 0.001) return; const ex0 = P.el[i].rotation.x; pkQ.copy(P.sh[i].quaternion); reach(P, i, tgt, pole); P.sh[i].quaternion.copy(pkQ.clone().slerp(P.sh[i].quaternion, Math.min(1, w))); P.el[i].rotation.x = ex0 + (P.el[i].rotation.x - ex0) * Math.min(1, w); };
    const pkPoseSet = (F, o) => { F.pz = { ...o }; };
    const pkPose = (F, t, dt) => {          // 姿势：蹲、托、伸手、爬、拉绳、扶、坐、举旗、欢呼、顶风、跪、扛、喘、抬头、指、说
      const K = F.pk, Z = F.pz, H = F.H; for (const q in Z) K[q] = damp(K[q] ?? 0, Z[q], 6, dt); for (const q in K) if (!(q in Z)) K[q] = damp(K[q], 0, 6, dt);
      const k = (q) => K[q] || 0;
      F.lookY = damp(F.lookY, F.lookTo, 4, dt);
      if (!F.walking && !F.climbing) {
        const cr = k('crouch'), si = k('sit'), kn = k('kneel');
        for (const i of [0, 1]) { F.thigh[i].rotation.set(-1.15 * cr - 1.5 * si - (i ? 0.2 : 1.45) * kn, 0, 0); F.shin[i].rotation.set(1.95 * cr + 0.15 * si + (i ? 1.65 : 1.45) * kn, 0, 0); }
        if (!F.ride) F.root.position.y = (F.baseY || 0) - pkLegDrop(F);
      } else if (F.climbing) { for (const i of [0, 1]) { const ph = Math.sin(t * 7 + i * Math.PI); F.thigh[i].rotation.set(-0.5 - 0.35 * ph, 0, 0); F.shin[i].rotation.set(0.7 + 0.35 * ph, 0, 0); } }
      const wob = Math.sin(t * 2.2 + H * 40);
      F.spine.rotation.set(0.62 * k('crouch') + 0.38 * k('brace') + 0.42 * k('pant') + 0.15 * k('climb') - 0.22 * k('pull') + 0.12 * k('kneel') + 0.05 * k('carry'), 0, 0.04 * wob * k('brace'));
      F.neck.rotation.set(-0.45 * k('up') + 0.35 * k('down') - 0.3 * k('reach') - 0.15 * k('crouch') - 0.2 * k('cheer'), F.lookY, 0);
      for (const i of [0, 1]) { const s = i ? 1 : -1; F.sh[i].rotation.set(0.05, 0, s * 0.12); F.el[i].rotation.set(-0.25, 0, 0); }
      for (const i of [0, 1]) { const s = i ? 1 : -1, ph = Math.sin(t * 7 + i * Math.PI);
        pkArm(F, i, pkV(s * 0.07 * H, 0.34 * H, 0.2 * H), pkV(s, -1, 0), k('crouch'));
        pkArm(F, i, pkV(s * 0.075 * H, 0.37 * H, 0.03 * H), pkV(s, -1, 0), k('hold'));
        pkArm(F, i, pkV(s * 0.055 * H, 0.6 * H, 0.1 * H), pkV(s, -1, 0), k('reach'));
        pkArm(F, i, pkV(s * 0.06 * H, (0.52 + 0.07 * ph) * H, 0.13 * H), pkV(s, -1, 0), k('climb'));
        pkArm(F, i, pkV(s * 0.03 * H, (0.24 + 0.05 * ph) * H, 0.2 * H), pkV(s, -1, 0), k('pull'));
        pkArm(F, i, pkV(s * 0.04 * H, 0.3 * H, 0.17 * H), pkV(s, -1, 0), k('steady'));
        pkArm(F, i, pkV(s * 0.015 * H, (0.52 - 0.1 * i) * H, 0.13 * H), pkV(s, -1, 0), k('raise'));
        pkArm(F, i, pkV(s * 0.17 * H, 0.62 * H, 0.05 * H), pkV(s, -1, 0), k('cheer'));
        pkArm(F, i, pkV(s * 0.04 * H, 0.12 * H, 0.2 * H), pkV(s, -1, 0), k('kneel'));
        pkArm(F, i, pkV(s * 0.065 * H, 0.04 * H, 0.13 * H), pkV(s, -1, 0), k('pant'));
      }
      pkArm(F, 0, pkV(-0.02 * H, 0.45 * H, 0.13 * H), pkV(-1, -1, 0), k('brace')); pkArm(F, 1, pkV(0.07 * H, 0.16 * H, 0.1 * H), pkV(1, -1, 0), k('brace'));          // 顶风：一只手挡在脸前
      pkArm(F, 1, pkV(0.08 * H, 0.42 * H, 0.02 * H), pkV(1, -1, 0), k('carry'));          // 扛梯子：一只手扶在肩上
      pkArm(F, 1, pkV(0.1 * H, 0.64 * H, 0.06 * H), pkV(1, 0, 0), k('axe'));          // 举起冰镐
      pkArm(F, 0, pkV(-0.11 * H, 0.27 * H, 0.15 * H), pkV(-1, -1, 0), k('talk'));
      pkArm(F, 1, pkV(0.08 * H, 0.62 * H, 0.04 * H), pkV(1, -1, 0), k('touch'));          // 伸手摸天
      if (F.pointT && k('point') > 0.001) pkArm(F, 1, pkWT(F, F.pointT), pkV(1, -1, 0), k('point'));
    };
    // ── 走路、爬：沿着一串点走，地面上的点贴着山，两头都给了高度的一段是爬上去的
    const pkPath = (pts) => {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], wall = a[2] != null && b[2] != null;
        if (wall) { const v = pkV(a[0], a[2], a[1]); v.wall = true; out.push(v); continue; }
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006));
        for (let k = 0; k < n; k++) { const u = k / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; out.push(pkV(x, k === 0 && a[2] != null ? a[2] : pkH(x, z), z)); } }
      const L = pts[pts.length - 1]; out.push(pkV(L[0], L[2] ?? pkH(L[0], L[1]), L[1])); return out;
    };
    const pkGo = (F, pts, dur, d = 0, o = {}) => {          // o: face=[x,z]（到了以后转向）、steps（一点一点地）、then
      const P = pkPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
      F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; F.ride = null; if (!SX.movers.includes(F)) SX.movers.push(F);
    };
    const pkStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = pkH(x, z); F.mv = null; F.walking = F.climbing = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const pkTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const pkIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };          // 人长出来
    const pkOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };          // 人退场
    const pkPut = (F, x, z, face, d = 0) => { pkStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) pkIn(F, d); };
    // ── 道具
    const pkTherm = () => {          // 插在雪里的温度计：红柱从 0 降到 –30
      const g = new THREE.Group(), tx = canvasTex(96, 320, (x, w, h) => { x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a2a2a'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4); x.fillStyle = '#2a2a2a'; for (let i = 0; i <= 10; i++) { const y = 40 + i * 22; x.fillRect(i % 5 ? 54 : 46, y, i % 5 ? 14 : 24, 3); } x.font = 'bold 26px Georgia, serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText('0', 40, 40 + 2 * 22); x.fillText('–30', 44, 40 + 8 * 22); });
      const bm = pkInk(M(0xffffff, 0.8, { map: tx })); bm.userData.inkKeepTextures = true; const st = pkInk(M(0x6b5040, 0.8)), glass = pkInk(M(0xe8ecef, 0.3)), red = pkInk(M(0xc8281e, 0.5)); SX.thermMats = [bm, red];
      mesh(new THREE.BoxGeometry(0.006, 0.06, 0.006), st, g, 0, 0.03, 0); mesh(new THREE.BoxGeometry(0.04, 0.133, 0.004), bm, g, 0, 0.12, 0);
      mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.1, 8), glass, g, 0.008, 0.13, 0.004); mesh(new THREE.SphereGeometry(0.0062, 10, 8), red, g, 0.008, 0.074, 0.004);
      SX.thermCol = joint(g, 0.008, 0.078, 0.0045); mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 1, 6), red, SX.thermCol, 0, 0.5, 0); SX.thermCol.scale.y = 0.071;          // 红柱：从球顶往上的长度（0 度在 0.071，–30 度在 0.0225）
      return g;
    };
    const pkFlag = () => {          // 国旗：竖起来，飘
      const g = new THREE.Group(), pole = pkInk(M(0xd8d4cc, 0.5)); mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.11, 6), pole, g, 0, 0.055, 0);
      const tx = canvasTex(300, 200, (x, w, h) => { x.fillStyle = '#d0281f'; x.fillRect(0, 0, w, h); const star = (cx, cy, r, rot) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.38 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = '#ffd83a'; x.fill(); }; star(50, 50, 30, 0); star(100, 20, 10, 0.6); star(120, 40, 10, 0.3); star(120, 70, 10, 0); star(100, 90, 10, -0.3); });
      const fm = pkInk(M(0xffffff, 0.7, { map: tx, side: THREE.DoubleSide })); fm.userData.inkKeepTextures = true; SX.flagMats = [fm, pole];
      const geo = new THREE.PlaneGeometry(0.06, 0.04, 10, 4); geo.translate(0.03, 0, 0); SX.flagGeo = geo; SX.flagX0 = Float32Array.from(geo.attributes.position.array);
      const f = mesh(geo, fm, g, 0.0014, 0.088, 0); f.castShadow = false; SX.flagMesh = f; return g;
    };
    const pkLadder = () => {          // 梯子：两根铝合金的边，一级级横杆
      const g = new THREE.Group(), m = pkInk(M(0xb9bdc3, 0.35, { metalness: 0.4 })); SX.ladderMats = [m]; const L = 0.262;
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.004, L, 0.004), m, g, s * 0.014, L / 2, 0);
      for (let i = 1; i < 12; i++) mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.028, 5), m, g, 0, (i * L) / 12, 0).rotation.z = Math.PI / 2;
      g.rotation.order = 'YXZ'; return g;
    };
    const pkMarker = (modern) => {          // 红色觇标：三脚架加上面的标志（2020 年的多一个圆柱棱镜和卫星天线）
      const g = new THREE.Group(), red = pkInk(M(0xc8281e, 0.55)), wh = pkInk(M(0xf2f0ea, 0.5)), mats = [red, wh];
      for (let i = 0; i < 3; i++) { const j = joint(g, 0, 0.04, 0), a = (i / 3) * Math.PI * 2; j.rotation.set(0.4 * Math.cos(a), 0, 0.4 * Math.sin(a)); mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.044, 5), red, j, 0, -0.022, 0); }
      mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.034, 5), red, g, 0, 0.056, 0);
      if (modern) { mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 12), wh, g, 0, 0.078, 0); mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.004, 12), red, g, 0, 0.078, 0); mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.003, 14), wh, g, 0, 0.087, 0); }
      else { const b = mesh(new THREE.BoxGeometry(0.02, 0.02, 0.003), red, g, 0, 0.076, 0); b.rotation.z = Math.PI / 4; mesh(new THREE.BoxGeometry(0.01, 0.01, 0.0035), wh, g, 0, 0.076, 0).rotation.z = Math.PI / 4; }
      g.userData.mats = mats; return g;
    };
    const pkStation = () => { const g = new THREE.Group(), leg = pkInk(M(0x8a6a48, 0.7)), bodyM = pkInk(M(0xe8e4da, 0.5)), dk = pkInk(M(0x2a2c30, 0.5));          // 山脚的测量点：三脚架上一台仪器
      for (let i = 0; i < 3; i++) { const j = joint(g, 0, 0.045, 0), a = (i / 3) * Math.PI * 2; j.rotation.set(0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)); mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.048, 5), leg, j, 0, -0.024, 0); }
      mesh(new THREE.BoxGeometry(0.014, 0.012, 0.01), bodyM, g, 0, 0.052, 0); const l = mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.014, 8), dk, g, 0, 0.06, 0); l.rotation.x = Math.PI / 2; g.userData.mats = [bodyM, dk]; return g; };
    const pkBird = () => { const g = new THREE.Group(), m = pkInk(M(0x26262a, 0.7)); mesh(new THREE.SphereGeometry(0.0045, 8, 6), m, g).scale.set(1, 0.8, 2.2); SX.wings = [];
      for (const s of [-1, 1]) { const w = joint(g, s * 0.003, 0.001, 0); mesh(new THREE.BoxGeometry(0.02, 0.0012, 0.007), m, w, s * 0.01, 0, 0); SX.wings.push(w); } SX.birdMats = [m]; g.visible = false; TH.add(g); return g; };
    const pkSoft = canvasTex(128, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
    const pkPuff = (op = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pkSoft, color: 0xf4f6f8, transparent: true, opacity: 0, depthWrite: false })); s.userData.op = op; pkOff(s); s.visible = false; TH.add(s); return s; };
    const pkDots = (n, r, col, op = 1) => { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(r, 0), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false }), n); im.frustumCulled = false; pkOff(im); im.visible = false; TH.add(im); return im; };
    const pkM4 = new THREE.Matrix4(), pkS1 = new V3(1, 1, 1), pkQ0 = new THREE.Quaternion();
    // 路线：营地 → 下段山脊 → 第二台阶 → 上段山脊 → 峰顶
    const RT = { base: [-0.36, 0.25], low: [-0.47, PKZ], foot: [-0.27, PKZ], ledge: [CX, LZ], sum: [SUMX, PKZ] };
    const VIA = (x1, z1) => [[CX + 0.022, LZ, LEDGE], [CX + 0.008, CZ, LEDGE + 0.09], [CX + 0.004, CZ, TOPY], [CX, PKZ + 0.004, TOPY], [x1, z1]];          // 踩着刘连满的肩爬上岩壁
    const UPR = (x1, z1 = PKZ, x = CX) => [[x, LZ], [x, CZ, LEDGE], [x, CZ, TOPY], [x, PKZ + 0.004, TOPY], [x1, z1]];          // 从雪台爬上岩壁、再走到上段山脊上的某一点
    const pkRoad = () => {          // “死亡之路”：雪上踩出来的一条路，从营地一直到峰顶（岩壁那一段是空的）
      const pts = [...pkPath([RT.base, [-0.44, 0.15], RT.low, RT.foot, [CX, LZ + 0.01]]), null, ...pkPath([[CX, PKZ], [0.05, PKZ], [SUMX - 0.01, PKZ]])], pos = [], idx = [];
      let seg = []; const flush = () => { for (let i = 0; i < seg.length; i++) { const p = seg[i], q = seg[Math.min(seg.length - 1, i + 1)], r0 = seg[Math.max(0, i - 1)], dx = q.x - r0.x, dz = q.z - r0.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * 0.005, nz = dx / l * 0.005, b = pos.length / 3;
        pos.push(p.x + nx, pkH(p.x + nx, p.z + nz) + 0.0018, p.z + nz, p.x - nx, pkH(p.x - nx, p.z - nz) + 0.0018, p.z - nz); if (i) idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } seg = []; };
      for (const p of pts) { if (!p) flush(); else seg.push(p); } flush();
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      SX.roadM = envM(0xb8bcc2, 0.95, { polygonOffset: true, polygonOffsetFactor: -2 }); const m = new THREE.Mesh(g, SX.roadM); m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.receiveShadow = true;
      const grp = new THREE.Group(); grp.add(m); return grp;
    };
    const pkFoot = () => { const n = 22, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.0012, 8), envM(0x7c828a, 0.95), n); im.raycast = () => {}; im.userData.noFrame = true; im.userData.noOutline = true; im.frustumCulled = false;          // 一串脚印：走到岩壁下就断了
      const P = pkPath([RT.base, [-0.44, 0.15], RT.low, RT.foot, [CX, LZ + 0.01]]); SX.footPts = [];
      for (let i = 0; i < n; i++) { const p = P[Math.min(P.length - 1, Math.round(((i + 0.5) / n) * (P.length - 1)))], q = P[Math.min(P.length - 1, Math.round(((i + 0.5) / n) * (P.length - 1)) + 1)] || p, dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1, s = i % 2 ? 1 : -1; const v = pkV(p.x - (dz / l) * 0.005 * s, 0, p.z + (dx / l) * 0.005 * s); v.y = pkH(v.x, v.z) + 0.0008; SX.footPts.push(v); }
      im.count = n; for (let i = 0; i < n; i++) { pkM4.compose(SX.footPts[i], pkQ0, new V3(0.001, 0.001, 0.001)); im.setMatrixAt(i, pkM4); } const g = new THREE.Group(); g.add(im); SX.footIM = im; return g; };
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只取一次景；五段同一个取景，镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.27, 0.1, 0.98, 0.56, 0.95, TH); frameBox('stageC', 0.0, 0.27, 0.18, 0.98, 0.58, 1.12, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.mtn = piece(pkMountain(), 0, 0, false); FO.push(...SX.rockMats);
      pc.road = piece(pkRoad(), 0, 0, false); pc.foot = piece(pkFoot(), 0, 0, false);
      pc.therm = piece(pkTherm(), 0.37, 0.24, false); pc.therm.g.position.y = 0.012; pc.therm.g.rotation.y = -0.25; CH.push(...SX.thermMats);
      pc.flag = piece(pkFlag(), SUMX + 0.006, PKZ - 0.004, false); pc.flag.g.position.y = pkH(SUMX, PKZ) - 0.004; pc.flag.g.rotation.y = 0.35; CH.push(...SX.flagMats);
      pc.ladder = piece(pkLadder(), CX, WZ + 0.014, false); CH.push(...SX.ladderMats);
      pc.mk75 = piece(pkMarker(false), SUMX - 0.012, PKZ - 0.012, false); pc.mk75.g.position.y = pkH(SUMX, PKZ) - 0.004; CH.push(...pc.mk75.g.userData.mats);
      pc.mk20 = piece(pkMarker(true), SUMX - 0.004, PKZ - 0.006, false); pc.mk20.g.position.y = pkH(SUMX, PKZ) - 0.004; CH.push(...pc.mk20.g.userData.mats);
      { const gg = new THREE.Group(); SX.stations = [[-0.3, 0.25], [0.06, 0.27], [0.4, 0.25]].map(([x, z]) => { const s = pkStation(); s.position.set(x, 0.012, z); s.rotation.y = Math.atan2(SUMX - x, PKZ - z); gg.add(s); return s; }); pc.stations = piece(gg, 0, 0, false); CH.push(...SX.stations.flatMap((s) => s.userData.mats)); }
      SX.beams = SX.stations.map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 5), new THREE.MeshBasicMaterial({ color: 0xe04a36, transparent: true, opacity: 0.75, toneMapped: false, depthWrite: false })); m.visible = false; pkOff(m); TH.add(m); return m; });          // 测量点打到觇标上的光
      SX.bird = pkBird(); SX.banner = Array.from({ length: 7 }, () => pkPuff(0.55)); SX.skyCloud = pkPuff(0.75); SX.storm = Array.from({ length: 6 }, () => pkPuff(0.5));
      SX.snow = pkDots(220, 0.0018, 0xffffff, 0.9); SX.snowP = Array.from({ length: 220 }, (_, i) => pkV(((i * 0.6180339) % 1) - 0.5, ((i * 0.381966) % 1) * 0.7, ((i * 0.7548776) % 1) * 0.74 - 0.37));
      { const st = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#fff6dc'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 5 : 30; x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.closePath(); x.fill(); });
        SX.stars = new THREE.Group(); TH.add(SX.stars); SX.stars.visible = false;          // 夜里：几颗星挂在山的上方
        for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); sp.position.set(((i * 0.6180339) % 1) * 0.94 - 0.47, 0.4 + ((i * 0.381966) % 1) * 0.17, -0.22 - ((i * 0.7548776) % 1) * 0.12); sp.scale.setScalar(0.009 + (i % 3) * 0.004); sp.userData.tw = i * 1.7; pkOff(sp); SX.stars.add(sp); }
        SX.moon = null; }          // 1960 年 5 月 25 日接近新月：夜里只有星星，没有月亮
      SX.ava = pkDots(90, 0.0024, 0xf8f8f8, 0.95); SX.breath = pkPuff(0.5);
      SX.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 5), pkInk(M(0xb07a3a, 0.8))); SX.rope.visible = false; SX.rope.raycast = () => {}; SX.rope.userData.noFrame = true; TH.add(SX.rope); CH.push(SX.rope.material);
      // 人：1960 年的四个人（深色棉衣），1975 年的队伍，后来的登山者，2020 年的测量队，马洛里
      const P = (H, o) => pkPerson(H, o), H = 0.105;
      SX.liu = P(H * 1.04, { top: 0x2e3a52, legs: 0x262a32, hat: 0x3a3a40, hood: 0x6a6a6a, pack: 0x5a4a3a, oxy: true, puff: true });          // 刘连满：个子最高
      SX.wang = P(H, { top: 0x3d4a3a, legs: 0x262a32, hat: 0x2a2a2e, hood: 0x6a6a6a, pack: 0x5a4a3a, oxy: true, puff: true, axe: true });          // 王富洲：突击组组长，深绿棉衣
      SX.qu = P(H * 0.98, { top: 0x4a4f5a, legs: 0x2a2c32, hat: 0x3a3430, hood: 0x6a6a6a, pack: 0x5a4a3a, oxy: true, puff: true });          // 屈银华：灰棉衣
      SX.gongbu = P(H, { top: 0x5a3e30, legs: 0x262a32, hat: 0x3a2a22, hood: 0x6a6a6a, pack: 0x5a4a3a, oxy: true, puff: true, skin: 0xc89a78 });          // 贡布：深棕棉衣
      SX.t60 = [SX.liu, SX.wang, SX.qu, SX.gongbu];
      SX.you = P(H, { top: 0xb8462e, legs: 0x2e3440, hat: 0x2a2c34, pack: 0x4a5464, puff: true });          // 第 1 段：站上峰顶的“你”
      SX.c1 = [P(H, { top: 0x3a5a7a, legs: 0x2a2c34, hat: 0x2a2a2e, pack: 0x6a5a48, puff: true, axe: true }), P(H, { top: 0x5a6a52, legs: 0x2a2c34, hat: 0x7a3a2e, pack: 0x4a4f5a, puff: true }), P(H * 0.97, { top: 0x7a6a5a, legs: 0x2a2c34, hat: 0x2a2a2e, pack: 0x4a4f5a, puff: true })];
      SX.t75 = [P(H, { top: 0x2f4f6e, legs: 0x262a32, hat: 0x6a2a24, pack: 0x5a4a3a, puff: true }), P(H * 0.95, { woman: true, top: 0x5a3a4a, legs: 0x262a32, hat: 0x2a2a2e, pack: 0x5a4a3a, puff: true }), P(H, { top: 0x4a5a3a, legs: 0x262a32, hat: 0x2a2a2e, pack: 0x5a4a3a, puff: true }), P(H, { top: 0x3a4a5a, legs: 0x262a32, hat: 0x5a3a2a, pack: 0x5a4a3a, puff: true })];          // 1975 年的队伍（最后一个扛梯子）
      SX.flow = [0x2f6a8a, 0x7a5a2a, 0x3a6a4a, 0x6a3a5a, 0x8a4a2a].map((c, i) => P(H * (0.96 + (i % 3) * 0.02), { top: c, legs: 0x2a2c34, hat: i % 2 ? 0x2a2a2e : 0x7a7a7a, pack: 0x4a4f5a, puff: true }));          // 后来的登山者（也用来演“有人成功、很多人失败”）
      SX.t20 = [P(H, { top: 0xc8281e, legs: 0x2a2c34, hat: 0x2a2a2e, pack: 0x4a4f5a, puff: true }), P(H, { top: 0xd8a02a, legs: 0x2a2c34, hat: 0xc8281e, pack: 0x4a4f5a, puff: true })];          // 2020 年的测量登山队员：红、黄羽绒服
      SX.lone = P(H, { top: 0x2f5a7a, legs: 0x2a2c34, hat: 0x2a2a2e, pack: 0x6a5a48, puff: true, axe: true });          // 第 5 段：一个人接着往上走
      SX.mal = P(H * 1.06, { top: 0x6e5a42, legs: 0x9a8b70, puttee: 0x4e4436, hair: 0x231a14, scarf: 0xd8d0c0, skin: 0xe8c8a8 });          // 马洛里：1920 年代的粗呢外套、绑腿、围巾
      SX.all = [...SX.t60, SX.you, ...SX.c1, ...SX.t75, ...SX.flow, ...SX.t20, SX.lone, SX.mal];
      for (const F of SX.all) { BA.push(...F.mats); setFace(F, 'focus'); }
      SX.carryLad = false; SX.ladK = 0; SX.ladTo = 0;
    };
    const ensurePaper = () => {};
    const pkReset = () => {          // 这一课自己的动画状态回到起点
      Object.assign(SX, { vz: null, cloudK: 0, cloudTo: 0, windK: 0, windTo: 0, snowK: 0, snowTo: 0, nightK: 0, nightTo: 0, colK: 1, colTo: 1, roadK: 0, roadTo: 0, footK: 0, footTo: 0, footN: 0,
        skyT: -1, birdT: -1, quOn: 0, quOnTo: 0, ropeOn: null, ladK: 0, ladTo: 0, carryLad: false, avaT: -1, beamK: 0, beamTo: 0, gustT: -1, breathT: -1, flagWave: 0 });
      SX.bird.visible = false; SX.rope.visible = false; SX.snow.visible = false; SX.stars.visible = false; SX.ava.visible = false; for (const b of SX.beams) b.visible = false;
      for (const s of [...SX.banner, SX.skyCloud, ...SX.storm, SX.breath]) { s.visible = false; s.material.opacity = 0; }
      SX.thermCol.scale.y = 0.071; SX.roadM.color.setHex(0xb8bcc2); SX.footIM.count = 0;
      SX.pc.ladder.g.position.set(CX, LEDGE - 0.004, WZ + 0.014); SX.pc.ladder.g.rotation.set(-0.05, 0, 0);
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.sxYaw = null; F.walking = F.climbing = false; F.ride = null; F.pz = {}; F.pk = {}; F.lookY = F.lookTo = 0; F.baseY = 0; F.pointT = null; setFace(F, 'focus'); }
      SX.pops.clear(); SX.movers.length = 0; pkReset();
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: [], p2: ['mtn'], p3: ['mtn', 'road'], p4: ['mtn', 'road'], p5: ['mtn', 'road', 'ladder'] };          // 山一直在；第 5 段梯子还在
    const sceneTo = (key) => {          // 换段：山不动，用不着的道具依次沉回去，人一个个退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.06); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      { let n = 0; for (const F of [...OBJ.all, OBJ.altA, OBJ.altB, ...SX.all]) { if (F.root.visible) pkOut(F, Math.min(0.4, 0.06 * n++)); else pkOut(F); } }
      Object.assign(SX, { vz: null, snowTo: 0, windTo: 0, cloudTo: 0, nightTo: 0, roadTo: 0, beamTo: 0, quOnTo: 0, ropeOn: null, carryLad: false }); SX.rope.visible = false; SX.bird.visible = false; SX.ava.visible = false;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const pkFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn()));
    const look = (key, fn, o = {}) => { SP.follow = pkFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 1.1 * (o.I ?? 0.8); };          // 一束暖光照着这一刻的主角
    const pkTop = (F, dy = 0.03) => toTH(F.root, 0, F.H + dy, 0);
    const SUM = () => pkV(SUMX, pkH(SUMX, PKZ), PKZ);
    const pkStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; rise(SX.pc.mtn, 0); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西身上升起来
    const ridge = (x) => [x, PKZ];
    const pkFace = (F, x, z) => { F.root.rotation.y = Math.atan2(x - F.root.position.x, z - F.root.position.z); F.sxYaw = null; };
    const CAMV = [0, 1.2];          // 朝着镜头的方向
    const PX = {
      p1: {
        anchors: { chopin: (t) => (/30/.test(t || '') ? toTH(SX.pc.therm.g, 0, 0.2, 0) : SUM().add(pkV(0, 0.13, 0))), bal: (t) => (/sky/.test(t || '') ? pkTop(SX.you, 0.06) : pkTop(SX.c1[0], 0.05)), folk: () => SUM().add(pkV(-0.12, 0.14, 0)) },
        beats: [
          { at: 0, run: () => { pkStart(); pkReset(); mood('day'); look('chopin', () => SUM(), { ang: 0.5, I: 0.6 }); } },          // To most people：一座山从书里长出来
          { at: 3, run: () => { SX.cloudTo = 1; SX.windTo = 0.3; look('chopin', () => SUM(), { ang: 0.32, I: 0.8 }); } },          // Mount Qomolangma：旗云从峰顶吹开
          { at: 6, run: () => { auto2('chopin', 'one of the greatest wonders'); } },
          { at: 14, run: () => { pkPut(SX.you, SUMX - 0.006, PKZ + 0.008, CAMV); pkPoseSet(SX.you, {}); setFace(SX.you, 'smile'); look('bal', () => pkTop(SX.you, -0.05), { ang: 0.2, I: 0.9 }); } },          // On the highest place on earth：一个人站在峰顶
          { at: 22, run: () => { pkPoseSet(SX.you, { up: 1 }); } },
          { at: 27, run: () => { pkPoseSet(SX.you, { up: 1, touch: 1 }); setFace(SX.you, 'joy'); SX.skyT = 0; } },          // touch the sky：他伸手，一朵云从他手边飘过
          { at: 28, run: () => { auto2('bal', 'touch the sky'); } },
          { at: 31, run: () => { pkOut(SX.you, 0); const xs = [0.105, 0.075, 0.045]; SX.c1.forEach((F, i) => { pkPut(F, xs[i], PKZ + (i - 1) * 0.004, [SUMX, PKZ], 0.08 * i); pkPoseSet(F, {}); }); look('bal', () => pkTop(SX.c1[1], -0.06), { ang: 0.3, I: 0.8 }); } },          // But only the best climbers：三个人在峰顶下面的雪坡上
          { at: 33, run: () => { auto2('bal', 'the best climbers'); } },
          { at: 36, run: () => { pkGo(SX.c1[0], [[SUMX - 0.012, PKZ + 0.004]], 1.0, 0, { face: CAMV }); pkGo(SX.c1[1], [[SUMX - 0.042, PKZ - 0.006]], 1.1, 0.15, { face: CAMV }); setFace(SX.c1[2], 'sad'); pkPoseSet(SX.c1[2], { down: 1 }); look('bal', () => SUM(), { ang: 0.25, I: 0.9 }); } },          // reach the top：前面两个到顶，第三个停在半路
          { at: 39, run: () => { setFace(SX.c1[0], 'joy'); setFace(SX.c1[1], 'joy'); } },
          { at: 43, run: () => { SX.windTo = 1; SX.snowTo = 1; SX.cloudTo = 1.5; mood('dusk'); for (const F of SX.c1) { pkPoseSet(F, { brace: 1 }); setFace(F, 'focus'); pkTurn(F, F.root.position.x - 0.3, F.root.position.z + 0.6); } } },          // if they survive the terrible conditions：风雪扑过来，他们侧过身顶着风
          { at: 50, run: () => { SX.windTo = 0.6; SX.snowTo = 0.6; rise(SX.pc.therm, 0); look('chopin', () => toTH(SX.pc.therm.g, 0, 0.1, 0), { ang: 0.2, I: 0.9 }); } },          // On the mountain, temperatures：山脚的温度计立起来
          { at: 55, run: () => { SX.colTo = 0; } },          // can fall to –30 degrees：红柱降下去
          { at: 57, run: () => { auto2('chopin', '–30 degrees'); } },
          { at: 59, run: () => { SX.windTo = 0.3; SX.snowTo = 0.2; for (const F of SX.c1) pkPoseSet(F, {}); look('bal', () => pkTop(SX.c1[0], -0.05), { ang: 0.2, I: 0.85 }); } },          // Climbers must also deal with
          { at: 64, run: () => { pkPoseSet(SX.c1[0], { pant: 1 }); setFace(SX.c1[0], 'sad'); SX.breathT = 0; } },          // thin air：他弯下腰大口喘气
          { at: 66, run: () => { pkPoseSet(SX.c1[0], {}); setFace(SX.c1[0], 'focus'); rimOn('folk', 1, true); look('folk', () => pkV(-0.19, 0.25, WZ), { ang: 0.22, I: 1 }); } },          // high cliffs：第二台阶那道岩壁
          { at: 69, run: () => { SX.gustT = 0; look('chopin', () => SUM(), { ang: 0.4, I: 0.7 }); } },          // changeable weather：云一下子压过来、又散开，天一会儿暗一会儿亮
          { at: 69, run: () => { auto2('folk', 'changeable weather'); } },
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}],
      },
      p2: {
        anchors: { folk: (t) => (/1960/.test(t || '') ? toTH(SX.pc.mtn.g, -0.2, 0.3, PKZ) : pkV(-0.33, 0.3, PKZ)), chopin: () => pkV(0.0, 0.3, 0.12), bal: () => pkTop(SX.wang, 0.05) },
        beats: [
          { at: 0, run: () => { pkStart(); pkReset(); mood('day'); rise(SX.pc.foot, 0); SX.footTo = 1; SX.cloudTo = 0.6; SX.windTo = 0.3; look('folk', () => pkV(-0.3, 0.16, PKZ), { ang: 0.45, I: 0.6 }); } },          // Before 1960, no one：一串脚印从营地走到岩壁下就断了
          { at: 0, run: () => { auto2('folk', 'Before 1960'); } },
          { at: 7, run: () => { look('chopin', () => SUM(), { ang: 0.25, I: 0.85 }); } },          // reach the top：峰顶的雪干干净净，没人上去过
          { at: 13, run: () => { look('chopin', () => pkV(0.0, 0.2, 0.08), { ang: 0.6, I: 0.6 }); auto2('chopin', 'the northern side'); } },          // from the northern side：朝着我们的这一面
          { at: 19, run: () => { rise(SX.pc.road, 0); SX.roadTo = 0; } },          // called that way：踩出来的那条路
          { at: 22, run: () => { SX.roadTo = 1; SX.windTo = 1; SX.snowTo = 0.8; mood('dusk'); auto2('folk', 'the “Death Road”'); look('folk', () => pkV(-0.25, 0.25, PKZ), { ang: 0.5, I: 0.7 }); } },          // the “Death Road”：路暗下去，风沿着它刮
          { at: 25, run: () => { SX.windTo = 0.3; SX.snowTo = 0; mood('day'); const xs = [[-0.27, 0.22], [-0.31, 0.24], [-0.235, 0.25], [-0.2, 0.23]]; SX.t60.forEach((F, i) => { pkPut(F, xs[i][0], xs[i][1], [SUMX, PKZ], 0.08 * i); pkPoseSet(F, {}); }); look('bal', () => pkTop(SX.liu, -0.06), { ang: 0.3, I: 0.85 }); } },          // but a Chinese climbing team：山脚来了四个人
          { at: 30, run: () => { for (const F of SX.t60) { pkPoseSet(F, { up: 1 }); setFace(F, 'proud'); } pkPoseSet(SX.wang, { up: 1, axe: 1 }); } },          // was determined：四个人都抬头看山，王富洲举起冰镐
          { at: 31, run: () => { auto2('bal', 'determined to make the climb'); } },
          { at: 33, run: () => { SX.t60.forEach((F, i) => { pkPoseSet(F, {}); pkGo(F, [[-0.42 + i * 0.012, 0.19 + i * 0.025]], 1.6, 0.1 * i); }); } },          // to make the climb：他们往山上走
        ],
        tableau: [() => {}, () => {}],
      },
      p3: {
        anchors: { folk: (t) => (/8,600/.test(t || '') ? pkV(-0.19, 0.44, WZ) : pkV(-0.19, 0.43, WZ)), bal: (t) => (/birds/.test(t || '') ? SX.bird.position.clone().add(pkV(0, 0.06, 0)) : pkTop(SX.qu, 0.05)), chopin: () => SUM().add(pkV(0, 0.17, 0)) },
        beats: [
          { at: 0, run: () => { pkStart(); pkReset(); rise(SX.pc.road, 0); mood('day'); const xs = [-0.37, -0.42, -0.455, -0.395]; [SX.liu, SX.qu, SX.wang, SX.gongbu].forEach((F, i) => { pkPut(F, [-0.37, -0.405, -0.44, -0.475][i], PKZ, [0, PKZ], 0.06 * i); pkPoseSet(F, {}); }); void xs;
              pkGo(SX.liu, [RT.foot, [CX, LZ]], 6.0, 0.4, { face: [CX, -1] }); pkGo(SX.qu, [RT.foot, [CX - 0.03, LZ + 0.02]], 6.0, 0.5, { face: [CX, -1] }); pkGo(SX.wang, [RT.foot, [-0.232, LZ + 0.012]], 6.0, 0.6, { face: [CX, -1] }); pkGo(SX.gongbu, [[-0.29, PKZ]], 6.0, 0.7, { face: [CX, -1] });
              look('bal', () => pkTop(SX.qu, -0.05), { ang: 0.35, I: 0.8 }); } },          // On 24 May 1960：四个人沿着山脊往上走
          { at: 13, run: () => { look('folk', () => pkV(-0.19, 0.24, WZ), { ang: 0.3, I: 0.9 }); } },          // arrived at the Second Step：走到岩壁下
          { at: 15, run: () => { auto2('folk', 'the Second Step'); rimOn('folk', 1, true); } },
          { at: 18, run: () => { for (const F of SX.t60) { pkPoseSet(F, { up: 1 }); } } },          // It was 8,600 metres：都抬头看这道岩壁
          { at: 20, run: () => { auto2('folk', '8,600 metres'); } },
          { at: 25, run: () => { for (const F of SX.t60) pkPoseSet(F, {}); } },
          { at: 29, run: () => { SX.birdT = 0; } },          // so high that：一只鸟从下面往上飞
          { at: 32, run: () => { look('bal', () => SX.bird.position.clone(), { ang: 0.3, I: 0.8 }); auto2('bal', 'even birds could not reach it'); } },          // even birds could not reach it：飞不到那么高，又落下去
          { at: 38, run: () => { pkFace(SX.liu, CX, -1); pkPoseSet(SX.liu, { crouch: 1 }); setFace(SX.liu, 'focus'); pkGo(SX.qu, [[CX, LZ + 0.028]], 0.6, 0, { face: [CX, -1] }); look('bal', () => pkTop(SX.liu, -0.03), { ang: 0.22, I: 0.95 }); } },          // Liu allowed：刘连满面对岩壁蹲下
          { at: 40, run: () => { pkGo(SX.wang, [[CX - 0.026, LZ + 0.006]], 0.7, 0, { face: [CX, LZ] }); pkGo(SX.gongbu, [RT.foot, [CX + 0.026, LZ + 0.006]], 0.9, 0, { face: [CX, LZ] }); } },          // his teammates：王富洲、贡布过来，在两边扶着
          { at: 43, run: () => { SX.quOnTo = 1; pkPoseSet(SX.wang, { steady: 1 }); pkPoseSet(SX.gongbu, { steady: 1 }); auto2('bal', 'step on his shoulders'); } },          // step on his shoulders：屈银华踩上他的肩
          { at: 45, run: () => { pkPoseSet(SX.liu, { hold: 1 }); pkPoseSet(SX.qu, { reach: 1 }); } },          // shoulders：他慢慢站直，屈银华伸手够岩壁
          { at: 47, run: () => { SX.quOnTo = 2; pkPoseSet(SX.qu, { climb: 1 }); look('bal', () => pkTop(SX.qu, -0.03), { ang: 0.22, I: 0.95 }); } },          // Bit by bit：屈银华一点一点爬上去
          { at: 50, run: () => { pkPoseSet(SX.gongbu, {}); pkPoseSet(SX.wang, {}); pkGo(SX.gongbu, VIA(-0.15, PKZ + 0.004), 1.2, 0.15, { face: CAMV, then: (F) => pkPoseSet(F, { pull: 1 }) }); } },          // the climbers pulled themselves up：刘连满还托着，贡布踩着他的肩爬上去          // the climbers pulled themselves up：屈银华放下绳子，贡布拉着绳子上来
          { at: 53, run: () => { pkGo(SX.wang, VIA(-0.125, PKZ + 0.006), 1.1, 0.9, { face: CAMV, then: (F) => pkPoseSet(F, { pull: 1 }) }); } },          // 王富洲也踩着他的肩上去
          { at: 55, run: () => { SX.ropeOn = SX.liu; pkGo(SX.liu, UPR(-0.1, PKZ - 0.004), 1.0, 1.3, { face: [0.5, PKZ] }); } },          // and they made it：上面三个人放下绳子，把刘连满拉上来
          { at: 59, run: () => { auto2('folk', 'the Second Step'); } },
          { at: 63, run: () => { SX.ropeOn = null; for (const F of [SX.qu, SX.gongbu, SX.wang]) pkPoseSet(F, {}); SX.nightTo = 1; mood('dusk'); setFace(SX.liu, 'sad'); pkGo(SX.liu, [[-0.04, PKZ + 0.024]], 1.6, 0, { face: [0.5, PKZ + 0.024], then: (F) => { pkPoseSet(F, { sit: 1 }); } });
              pkGo(SX.gongbu, [[SUMX - 0.02, PKZ + 0.01]], 3.2, 0, { face: CAMV }); pkGo(SX.qu, [[SUMX - 0.05, PKZ - 0.012]], 3.3, 0.15, { face: CAMV }); pkGo(SX.wang, [[SUMX - 0.078, PKZ + 0.012]], 3.4, 0.3, { face: CAMV }); look('bal', () => pkTop(SX.qu, -0.04), { ang: 0.4, I: 0.7 }); } },          // At 4:20 a.m.：天黑了，刘连满累得坐下，三个人摸黑往上
          { at: 69, run: () => { pkPoseSet(SX.gongbu, { raise: 1 }); look('chopin', () => SUM().add(pkV(0, 0.05, 0)), { ang: 0.25, I: 1.0 }); } },          // the Chinese national flag：贡布举起旗杆
          { at: 72, run: () => { rise(SX.pc.flag, 0); auto2('chopin', 'the Chinese national flag'); } },          // flew：国旗在峰顶飘起来
          { at: 74, run: () => { pkPoseSet(SX.gongbu, {}); for (const F of [SX.gongbu, SX.qu, SX.wang]) setFace(F, 'joy'); pkPoseSet(SX.qu, { cheer: 1 }); } },
          { at: 79, run: () => { pkPoseSet(SX.qu, {}); } },          // for the first time：还是夜里（北京时间 4:20 是当地半夜两点多）
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}, () => {}],
      },
      p4: {
        anchors: { chopin: (t) => (/ladder|Ladder/.test(t || '') ? pkV(CX, 0.43, WZ) : SUM().add(pkV(0, 0.17, 0))), bal: () => pkV(-0.02, 0.56, PKZ), folk: () => pkV(WALLX, 0.46, PKZ) },
        beats: [
          { at: 0, run: () => { pkStart(); pkReset(); rise(SX.pc.road, 0); mood('day'); look('chopin', () => SUM(), { ang: 0.4, I: 0.6 }); } },          // In 1975：天亮了
          { at: 2, run: () => { SX.t75.slice(0, 3).forEach((F, i) => { pkPut(F, -0.12 + 0.03 * i, PKZ + (i % 2 ? 0.006 : -0.006), [0.5, PKZ], 0.08 * i); pkPoseSet(F, {}); setFace(F, 'focus'); }); look('bal', () => pkTop(SX.t75[1], -0.05), { ang: 0.3, I: 0.85 }); } },          // another Chinese team：1975 年的队伍在上段山脊上
          { at: 5, run: () => { const to = [SUMX - 0.03, SUMX - 0.058, SUMX - 0.085]; SX.t75.slice(0, 3).forEach((F, i) => pkGo(F, [[to[i], PKZ + (i % 2 ? 0.012 : -0.01)]], 1.5, 0.1 * i, { face: CAMV })); look('bal', () => SUM(), { ang: 0.3, I: 0.85 }); } },          // climbed to the top：走上峰顶
          { at: 11, run: () => { rise(SX.pc.mk75, 0); pkPoseSet(SX.t75[0], { kneel: 1 }); setFace(SX.t75[0], 'focus'); look('chopin', () => SUM().add(pkV(0, 0.04, 0)), { ang: 0.2, I: 1.0 }); } },          // to do research：立起红色觇标，一个人跪下来记录
          { at: 14, run: () => { const F = SX.t75[3]; pkPut(F, -0.32, PKZ, [0.5, PKZ]); pkPoseSet(F, { carry: 1 }); SX.carryLad = true; rise(SX.pc.ladder, 0); look('bal', () => pkTop(F, -0.04), { ang: 0.3, I: 0.9 }); } },          // This time：又一名队员扛着梯子来到岩壁下
          { at: 16, run: () => { pkGo(SX.t75[3], [RT.foot, [CX + 0.03, LZ + 0.02]], 0.9, 0, { face: [CX + 0.03, -1] }); } },          // they brought
          { at: 17, run: () => { auto2('chopin', 'brought a ladder'); } },
          { at: 19, run: () => { SX.carryLad = false; SX.ladTo = 1; pkPoseSet(SX.t75[3], { steady: 1 }); look('chopin', () => pkV(CX, 0.24, WZ), { ang: 0.22, I: 1.0 }); } },          // a ladder to the Second Step：梯子竖起来，靠在岩壁上（就是刘连满当年站的地方）
          { at: 24, run: () => { SX.t75.forEach((F, i) => pkOut(F, 0.06 * i)); } },          // Until 2007：1975 年的人退场
          { at: 26, run: () => { const route = [RT.foot, ...UPR(-0.12), [SUMX - 0.07, PKZ]]; SX.flow.slice(0, 4).forEach((F, i) => { pkPut(F, -0.47, PKZ, [0.5, PKZ], 0.7 * i); pkPoseSet(F, {}); setFace(F, 'focus'); pkGo(F, route, 3.4, 0.7 * i + 0.25, { then: (G2) => pkOut(G2, 0) }); }); look('chopin', () => pkV(CX, 0.24, WZ), { ang: 0.4, I: 0.85 }); } },          // almost all climbers ... used this “Chinese Ladder”：一串登山者沿梯子很快爬上去
          { at: 34, run: () => { auto2('chopin', 'the “Chinese Ladder”'); } },
          { at: 41, run: () => { auto2('bal', 'much faster'); } },
          { at: 43, run: () => { sink(SX.pc.mk75, 0); SX.t20.forEach((F, i) => { pkPut(F, SUMX - 0.035 - 0.03 * i, PKZ + (i ? 0.012 : -0.008), CAMV, 0.3 + 0.1 * i); pkPoseSet(F, {}); setFace(F, 'joy'); }); look('bal', () => SUM(), { ang: 0.3, I: 0.85 }); } },          // In 2020, a Chinese research team：测量登山队到了峰顶
          { at: 50, run: () => { rise(SX.pc.stations, 0); rise(SX.pc.mk20, 0.1); pkPoseSet(SX.t20[0], { kneel: 1 }); } },          // to Qomolangma：峰顶立起新觇标，山脚三个测量点
          { at: 53, run: () => { SX.beamTo = 1; look('chopin', () => SUM().add(pkV(0, 0.06, 0)), { ang: 0.22, I: 1.0 }); auto2('chopin', 'measure its height'); } },          // to measure its height：三个测量点把光打到觇标上
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}],
      },
      p5: {
        anchors: { bal: (t) => (/there/.test(t || '') ? pkTop(SX.mal, 0.06) : /many/.test(t || '') ? pkTop(SX.flow[2], 0.05) : /curiosity/.test(t || '') ? pkTop(SX.lone, 0.06) : pkTop(SX.lone, 0.06)) },
        beats: [
          { at: 0, run: () => { pkStart(); pkReset(); rise(SX.pc.road, 0); rise(SX.pc.ladder, 0); SX.ladK = SX.ladTo = 1; mood('dusk'); SX.windTo = 1; SX.snowTo = 1; SX.cloudTo = 1.4; look('chopin', () => pkV(0.12, 0.3, 0.05), { ang: 0.6, I: 0.6 }); } },          // Climbing Qomolangma：风暴
          { at: 3, run: () => { SX.avaT = 0; } },          // is dangerous：雪从北坡滑下来
          { at: 4, run: () => { SX.windTo = 0.4; SX.snowTo = 0.2; mood('day'); [[0.135, 0.004], [0.105, -0.006]].forEach(([x, dz], i) => { const F = SX.flow[i]; pkPut(F, x, PKZ + dz, [SUMX, PKZ], 0.06 * i); pkPoseSet(F, {}); setFace(F, 'focus'); pkGo(F, [[SUMX - 0.012 - 0.03 * i, PKZ + dz]], 1.3, 0.2 + 0.1 * i, { face: CAMV }); });
              [-0.42, -0.385, -0.35].forEach((x, i) => { const F = SX.flow[2 + i]; pkPut(F, x, PKZ, [0.5, PKZ], 0.06 * i); pkPoseSet(F, {}); setFace(F, 'focus'); pkGo(F, [[x + 0.08, PKZ]], 2.4, 0.1 * i); }); look('bal', () => SUM(), { ang: 0.3, I: 0.8 }); } },          // Some climbers reach the top：两个人往峰顶走
          { at: 9, run: () => { for (const F of SX.flow.slice(0, 2)) { pkPoseSet(F, { cheer: 1 }); setFace(F, 'joy'); } } },          // successfully：到顶，举起双手
          { at: 11, run: () => { SX.flow.slice(2, 5).forEach((F, i) => { setFace(F, 'sad'); pkPoseSet(F, { down: 1 }); pkGo(F, [[-0.475 + 0.02 * i, PKZ]], 2.2, 0.15 * i, { then: (G2) => pkOut(G2, 0) }); }); look('bal', () => pkTop(SX.flow[3], -0.04), { ang: 0.35, I: 0.85 }); auto2('bal', 'many fail'); } },          // but many fail：半路上三个人转身下山
          { at: 13, run: () => { for (const F of SX.flow.slice(0, 2)) pkOut(F, 0.1); pkPut(SX.lone, -0.3, PKZ, [0.5, PKZ]); pkPoseSet(SX.lone, {}); setFace(SX.lone, 'focus'); pkGo(SX.lone, [RT.foot, [CX, LZ]], 1.0, 0.2, { face: [CX, -1] }); look('bal', () => pkTop(SX.lone, -0.04), { ang: 0.3, I: 0.9 }); } },          // Why do people：一个人来到梯子下
          { at: 17, run: () => { SX.windTo = 1; SX.snowTo = 0.8; mood('dusk'); pkGo(SX.lone, UPR(-0.13).slice(1), 3.6, 0, { steps: 6, face: [0.5, PKZ] }); auto2('bal', 'risk their lives'); } },          // risk their lives to climb：风雪里他一级级往上爬
          { at: 22, run: () => { look('chopin', () => SUM(), { ang: 0.3, I: 0.8 }); } },          // the highest mountain in the world
          { at: 28, run: () => { SX.windTo = 0.7; } },
          { at: 31, run: () => { pkPoseSet(SX.lone, { up: 1 }); setFace(SX.lone, 'listen'); look('bal', () => pkTop(SX.lone, -0.04), { ang: 0.22, I: 0.9 }); } },          // human curiosity and ambition：他抬头望着峰顶
          { at: 32, run: () => { auto2('bal', 'curiosity and ambition'); } },
          { at: 35, run: () => { pkPoseSet(SX.lone, { brace: 1 }); setFace(SX.lone, 'focus'); SX.windTo = 1.1; SX.snowTo = 0.9; pkGo(SX.lone, [[0.06, PKZ]], 5.0, 0); } },          // cannot be stopped：顶着风接着往上走
          { at: 38, run: () => { SX.windTo = 0.5; SX.snowTo = 0.3; pkPut(SX.mal, -0.1, 0.24, CAMV, 0.1); pkPoseSet(SX.mal, {}); setFace(SX.mal, 'smile'); } },          // Or, as the English explorer：山脚站着一个人
          { at: 43, run: () => { look('bal', () => pkTop(SX.mal, -0.04), { ang: 0.22, I: 1.0 }); } },          // George Mallory
          { at: 45, run: () => { pkPoseSet(SX.mal, { talk: 1 }); setFace(SX.mal, 'joy'); } },          // put it：他说
          { at: 49, run: () => { pkTurn(SX.mal, SUMX, PKZ); pkPoseSet(SX.mal, {}); } },
          { at: 50, run: () => { SX.windTo = 0.15; SX.snowTo = 0; SX.cloudTo = 0.2; mood('gold'); SX.mal.pointT = SUM().add(pkV(0, 0.02, 0)); pkPoseSet(SX.mal, { point: 1 }); pkPoseSet(SX.lone, {}); look('chopin', () => SUM(), { ang: 0.3, I: 1.1 }); auto2('bal', '“because it’s there”'); } },          // because it’s there：他抬手指向山，云散开，峰顶亮了
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}],
      },
    };
    const sxUpdate = (t, dt, dtR) => {
      // 人长出来、退场
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      // 走、爬
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = F.climbing = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t); let u = w.steps ? (Math.floor(k * w.steps) + ease(clamp01((k * w.steps) % 1 * 1.6))) / w.steps : k < 1 ? k * (0.85 + 0.15 * k) / 1 : 1; u = Math.min(1, u);
        const d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1]));
        const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, z = a.z + (b.z - a.z) * f;
        F.climbing = !!a.wall && k < 1; F.walking = !a.wall && k < 1; F.root.position.x = x; F.root.position.z = z;
        if (F.climbing) { F.root.position.y = y - 0.02 * F.H; F.root.rotation.y = Math.PI; F.sxYaw = null; F.pz = { climb: 1 }; F.baseY = y; }
        else if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } F.baseY = y; if (F.pz.climb) F.pz = {}; walkLegs(F, t * 8, 0.8); }
        if (k >= 1) { F.mv = null; F.walking = F.climbing = false; F.baseY = y; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (F.pz.climb) F.pz = {}; if (w.face) pkTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) { if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; } if (F.root.visible) pkPose(F, t, dt); }
      // 第 3 段：屈银华踩上刘连满的肩（quOn 0→1），再一点点爬上岩壁（1→2）
      SX.quOn = SX.quOnTo > SX.quOn ? Math.min(SX.quOnTo, SX.quOn + dt / (SX.quOn < 1 ? 0.9 : 1.6)) : SX.quOnTo < SX.quOn ? SX.quOnTo : SX.quOn;
      if (SX.quOn > 0.001 && SX.qu.root.visible) { const L = SX.liu, Q = SX.qu; L.root.updateMatrixWorld(true); const sh = toTH(L.sh[0], 0, 0, 0).add(toTH(L.sh[1], 0, 0, 0)).multiplyScalar(0.5); Q.ride = L; Q.mv = null;
        if (SX.quOn <= 1) { const k = ease(SX.quOn), g0 = pkV(CX, LEDGE, LZ + 0.028); Q.root.position.lerpVectors(g0, sh.add(pkV(0, 0.002, 0)), k); Q.root.position.y += Math.sin(k * Math.PI) * 0.02; Q.root.rotation.y = Math.PI; Q.climbing = SX.quOn < 1; }
        else { const k2 = SX.quOn - 1, st = (Math.floor(k2 * 4) + ease(clamp01((k2 * 4) % 1 * 1.5))) / 4, top = pkV(CX, TOPY, PKZ + 0.004), mid = pkV(CX, TOPY - 0.02, CZ - 0.004); const p = k2 < 0.8 ? sh.clone().lerp(mid, Math.min(1, st / 0.8)) : mid.clone().lerp(top, clamp01((k2 - 0.8) / 0.2));
          Q.root.position.copy(p); Q.climbing = k2 < 0.98; if (k2 >= 0.999) { Q.ride = null; Q.climbing = false; Q.baseY = TOPY; Q.root.position.set(CX - 0.04, TOPY, WZ - 0.012); Q.root.rotation.y = 0.35; Q.pz = { pull: 1 }; SX.quOn = SX.quOnTo = 0; } }
        if (Q.climbing) for (const i of [0, 1]) { const ph = Math.sin(t * 6 + i * Math.PI); Q.thigh[i].rotation.set(-0.4 - 0.3 * ph * (SX.quOn > 1 ? 1 : 0), 0, 0); Q.shin[i].rotation.set(0.5 + 0.3 * ph * (SX.quOn > 1 ? 1 : 0), 0, 0); } }
      // 绳子：从屈银华手里垂到正在往上爬的人
      { const R0 = SX.ropeOn; const on = R0 && R0.root.visible && SX.qu.root.visible && (R0.climbing || R0.walking && R0.root.position.z > PKZ + 0.01); SX.rope.visible = !!on;
        if (on) { SX.qu.root.updateMatrixWorld(true); R0.root.updateMatrixWorld(true); const a = toTH(SX.qu.hand[0], 0, 0, 0), b = toTH(R0.hand[1], 0, 0, 0), l = a.distanceTo(b); SX.rope.position.copy(a).lerp(b, 0.5); SX.rope.scale.set(1, Math.max(0.001, l), 1); SX.rope.quaternion.setFromUnitVectors(pkV(0, 1, 0), b.clone().sub(a).normalize()); }
        if (SX.ropeOn && !SX.ropeOn.mv && SX.ropeOn.root.position.y > 0.3) SX.ropeOn = null; }
      // 天、风、雪、云
      SX.windK = damp(SX.windK, SX.windTo, 1.5, dt); SX.snowK = damp(SX.snowK, SX.snowTo, 1.5, dt); SX.cloudK = damp(SX.cloudK, SX.cloudTo, 1.2, dt); SX.nightK = damp(SX.nightK, SX.nightTo, 1.2, dt);
      let gust = 0; if (SX.gustT >= 0) { SX.gustT += dt; gust = Math.max(0, Math.sin(Math.min(1, SX.gustT / 1.6) * Math.PI)); if (SX.gustT > 1.6) SX.gustT = -1; }
      { const S0 = SUM(), n = SX.banner.length, ck = SX.cloudK * (SX.pc.mtn.g.visible ? 1 : 0); SX.banner.forEach((s, i) => { const u = ((t * (0.06 + 0.12 * SX.windK + 0.25 * gust)) + i / n) % 1; s.visible = ck > 0.01; if (!s.visible) return; s.position.set(S0.x + 0.02 + u * 0.3, S0.y + 0.01 + u * 0.03 + Math.sin(i * 2.1) * 0.01, S0.z + 0.02 + Math.cos(i * 1.7) * 0.03); s.scale.setScalar(0.05 + u * 0.12); s.material.opacity = Math.min(0.75, s.userData.op * Math.sin(u * Math.PI) * ck); }); }          // 旗云：风从峰顶把云吹开
      SX.storm.forEach((s, i) => { const k = Math.max(SX.snowK * 0.9, gust); s.visible = k > 0.02; if (!s.visible) return; const u = ((t * (0.05 + 0.1 * SX.windK)) + i / 6) % 1; s.position.set(-0.55 + u * 1.1, 0.42 + Math.sin(i * 1.3) * 0.08, -0.12 + (i % 3) * 0.06); s.scale.setScalar(0.18 + 0.06 * (i % 2)); s.material.opacity = s.userData.op * Math.sin(u * Math.PI) * k; });          // 风雪里压过来的云
      if (SX.skyT >= 0) { SX.skyT += dt; const s = SX.skyCloud, u = clamp01(SX.skyT / 3.2), hand = SX.you.root.visible ? toTH(SX.you.hand[1], 0, 0, 0) : SUM().add(pkV(0, 0.15, 0)); s.visible = u < 1; s.position.set(hand.x - 0.18 + u * 0.36, hand.y + 0.012, hand.z + 0.01); s.scale.set(0.13, 0.07, 1); s.material.opacity = s.userData.op * Math.sin(u * Math.PI); if (u >= 1) SX.skyT = -1; }          // 摸到天：一朵云从他手边飘过
      { const on = SX.snowK > 0.02; SX.snow.visible = on; if (on) { const vx = 0.05 + 0.5 * SX.windK; SX.snowP.forEach((p, i) => { p.x += vx * dt * (0.7 + (i % 5) * 0.12); p.y -= dt * (0.05 + (i % 3) * 0.02); if (p.x > 0.5) p.x -= 1; if (p.y < 0.01) p.y += 0.7; pkM4.compose(p, pkQ0, pkS1.clone().setScalar(i / 220 < SX.snowK ? 1 : 0.001)); SX.snow.setMatrixAt(i, pkM4); }); SX.snow.instanceMatrix.needsUpdate = true; } }
      SX.stars.visible = SX.nightK > 0.02; if (SX.stars.visible) for (const sp of SX.stars.children) sp.material.opacity = SX.nightK * (sp === SX.moon ? 1 : 0.65 + 0.35 * Math.sin(t * 2.3 + sp.userData.tw));
      // 温度计红柱
      SX.colK = damp(SX.colK, SX.colTo, 1.4, dt); SX.thermCol.scale.y = 0.0225 + (0.071 - 0.0225) * SX.colK;
      // 喘气：嘴边一团白气
      if (SX.breathT >= 0) { SX.breathT += dt; const s = SX.breath, F = SX.c1[0], u = (SX.breathT % 1.1) / 1.1; s.visible = F.root.visible; if (s.visible) { F.root.updateMatrixWorld(true); const p = toTH(F.head, 0, -0.01 * F.H, 0.08 * F.H); s.position.copy(p).add(pkV(0.01 * u, 0.012 * u, 0.02 * u)); s.scale.setScalar(0.012 + 0.02 * u); s.material.opacity = 0.7 * (1 - u); } if (SX.breathT > 4.4) { SX.breathT = -1; s.visible = false; } }
      // 天说变就变：一阵乌云压过来，天暗一下又亮
      if (SX.gustT >= 0) { SX.snowK = Math.max(SX.snowK, gust * 0.8); }
      // 脚印一个个出现、“死亡之路”暗下去
      SX.footK = damp(SX.footK, SX.footTo, 0.45, dt); { const n = Math.round(SX.footK * SX.footPts.length); if (n !== SX.footN) { SX.footN = n; for (let i = 0; i < SX.footPts.length; i++) { pkM4.compose(SX.footPts[i], pkQ0, pkS1.clone().setScalar(i < n ? 1 : 0.001)); SX.footIM.setMatrixAt(i, pkM4); } SX.footIM.count = SX.footPts.length; SX.footIM.instanceMatrix.needsUpdate = true; } }
      SX.roadK = damp(SX.roadK, SX.roadTo, 2, dt); SX.roadM.color.setRGB(0.72 - 0.42 * SX.roadK, 0.74 - 0.5 * SX.roadK, 0.76 - 0.5 * SX.roadK);
      // 鸟：往上飞，飞不到台阶那么高，又落下去
      if (SX.birdT >= 0) { SX.birdT += dt; const u = clamp01(SX.birdT / 3.6), b = SX.bird; b.visible = u < 1; const up = Math.min(1, u / 0.6), dn = clamp01((u - 0.6) / 0.4);
        const x = 0.12 - 0.3 * up - 0.12 * dn, y = 0.1 + 0.2 * Math.sin(up * Math.PI / 2) - 0.03 * Math.sin(up * 9) * (1 - up) * 0 - 0.17 * dn * dn, z = 0.12 - 0.06 * up + 0.12 * dn; b.position.set(x, y, z); b.rotation.set(0, Math.atan2(dn > 0 ? -0.12 : -0.3, dn > 0 ? 0.12 : -0.06), 0);
        const flap = dn > 0.05 ? 0.25 : Math.sin(t * (24 + 20 * up)) * (0.7 + 0.3 * up); SX.wings[0].rotation.z = flap; SX.wings[1].rotation.z = -flap; if (u >= 1) SX.birdT = -1; }
      // 梯子：扛在肩上 → 立在岩壁前
      { const Lg = SX.pc.ladder.g, F = SX.t75[3]; SX.ladK = damp(SX.ladK, SX.ladTo, 3.5, dt);
        const stand = pkV(CX, LEDGE - 0.004, WZ + 0.014);
        if (SX.carryLad && F.root.visible) { F.root.updateMatrixWorld(true); const sh = toTH(F.sh[1], 0, 0.01, 0), yaw = F.root.rotation.y; Lg.position.copy(sh).add(pkV(-Math.sin(yaw) * 0.12, 0, -Math.cos(yaw) * 0.12)); Lg.rotation.set(Math.PI / 2, yaw, 0); SX.ladK = 0; SX.carryP = Lg.position.clone(); SX.carryY = yaw; }
        else if (SX.ladTo > 0 && SX.carryP) { const k = ease(SX.ladK), y0 = SX.carryY, yT = Math.abs(Math.abs(y0) - Math.PI) < Math.abs(y0) ? Math.sign(y0 || 1) * Math.PI : 0; Lg.position.lerpVectors(SX.carryP, stand, k); Lg.position.y += Math.sin(k * Math.PI) * 0.04; Lg.rotation.set(Math.PI / 2 + ((yT ? 0.05 : -0.05) - Math.PI / 2) * k, y0 + (yT - y0) * k, 0); }          // 梯子从肩上转起来，立到岩壁前
        else if (SX.ladTo > 0) { Lg.position.copy(stand); Lg.rotation.set(-0.05, 0, 0); } }
      // 国旗飘
      if (SX.pc.flag.g.visible) { const p = SX.flagGeo.attributes.position, X0 = SX.flagX0; for (let i = 0; i < p.count; i++) { const x = X0[i * 3], y = X0[i * 3 + 1]; p.setZ(i, Math.sin(x * 140 - t * 7) * 0.004 * (x / 0.06)); p.setY(i, y - (x / 0.06) * 0.002 * (1 - Math.sin(t * 3) * 0.3)); } p.needsUpdate = true; SX.flagGeo.computeVertexNormals(); }
      // 测量的光：从山脚三个测量点打到觇标上
      SX.beamK = damp(SX.beamK, SX.beamTo, 2.2, dt); { const on = SX.beamK > 0.01 && SX.pc.mk20.g.visible && SX.pc.stations.g.visible; const tg = SX.pc.mk20.g.position.clone().add(pkV(0, 0.078, 0));
        SX.beams.forEach((m, i) => { m.visible = on; if (!on) return; const a = SX.stations[i].position.clone().add(pkV(0, 0.06, 0)), dir = tg.clone().sub(a), l = dir.length() * clamp01(SX.beamK * 1.15 - i * 0.05); m.scale.set(1, Math.max(0.001, l), 1); m.quaternion.setFromUnitVectors(pkV(0, 1, 0), dir.normalize()); m.position.copy(a).addScaledVector(dir, l / 2); m.material.opacity = 0.55 + 0.25 * Math.sin(t * 4 + i); }); }
      // 雪崩：一片雪从北坡滑下来
      if (SX.avaT >= 0) { SX.avaT += dt; const n = 90, on = SX.avaT < 3.4; SX.ava.visible = on; if (on) { for (let i = 0; i < n; i++) { const u = clamp01((SX.avaT - (i % 9) * 0.06) / 2.4), x = 0.02 + ((i * 0.618) % 1) * 0.26, z = PKZ + 0.03 + u * 0.27, y = pkH(x, z) + 0.006 + 0.025 * Math.sin(u * Math.PI) * ((i * 0.37) % 1); pkM4.compose(pkV(x + Math.sin(i) * 0.01 * u, y, z), pkQ0, pkS1.clone().setScalar(u > 0 && u < 1 ? 1 + 1.5 * u : 0.001)); SX.ava.setMatrixAt(i, pkM4); } SX.ava.instanceMatrix.needsUpdate = true; SX.ava.material.opacity = 0.95 * (1 - clamp01((SX.avaT - 2.4) / 1)); } else SX.avaT = -1; }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果
    const LESSON_ENTS = () => { const pc = SX.pc; return {          // 画面里能点、能亮的东西
      mtn: [SX.north, SX.back, SX.rock, SX.cap], north: [SX.north], summit: [SX.cap], step: [SX.rock], road: [pc.road.g], tracks: [pc.foot.g], therm: [pc.therm.g], tcol: [SX.thermCol],
      you: [SX.you.root], touch: [SX.you.root], c1: SX.c1.map((F) => F.root), best: [SX.c1[0].root, SX.c1[1].root], c1top: [SX.c1[0].root, SX.c1[1].root, SX.cap], pant: [SX.c1[0].root],
      liu: [SX.liu.root], wang: [SX.wang.root], qu: [SX.qu.root], gongbu: [SX.gongbu.root], t60: SX.t60.map((F) => F.root), mates: [SX.wang.root, SX.qu.root, SX.gongbu.root], stepon: [SX.qu.root, SX.liu.root],
      pulled: [SX.gongbu.root, SX.wang.root, SX.liu.root, SX.rope], bird: [SX.bird], flag: [pc.flag.g], summit3: [SX.gongbu.root, SX.qu.root, SX.wang.root], liuRest: [SX.liu.root],
      t75: SX.t75.slice(0, 3).map((F) => F.root), mk75: [pc.mk75.g], carrier: [SX.t75[3].root], ladder: [pc.ladder.g], flow: SX.flow.slice(0, 4).map((F) => F.root), t20: SX.t20.map((F) => F.root), mk20: [pc.mk20.g], measure: [pc.mk20.g, ...SX.stations],
      some: SX.flow.slice(0, 2).map((F) => F.root), many: SX.flow.slice(2, 5).map((F) => F.root), lone: [SX.lone.root], risk: [SX.lone.root, pc.ladder.g], mal: [SX.mal.root],
    }; };
