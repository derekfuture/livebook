    // ── On the Fast Track（九上 Unit 1 Section B 1b）：中国帮助修建的肯尼亚蒙内铁路。
    //   变化由世界演出来：同一条线上，过去（土路、1901 年的米轨老铁路、慢吞吞的老火车、一长串卡车）和现在（2017 年的新铁路、新火车、两三列货车）先后、并排出现。
    //   1、2 段：一条线（地图那样的比例）——左头蒙巴萨港（海、船、吊车、集装箱），右头内罗毕（城市天际线），中间是察沃草原；新铁路架在路堤和高架上，下面让大象过
    //     1 开头就是那张图：新火车停在蒙巴萨，2017 年通车、彩纸；Before then 新铁路收下去，只剩土路和老铁路；老火车一路慢慢开，天从早上暗到傍晚
    //     2 新铁路回来；中国和肯尼亚的工人放上最后一段轨；新旧两列车并排从蒙巴萨出发，新车先到（老车是过去的影子，灰的）；乘客下车，两百多万人
    //   3、4 段：铁路边的一个小镇（人的比例）——后面一条铁路从两头的隧道穿出来，再后面是那条土路；站台、车站、镇上的房子、超市
    //     3 政府职员、商人、超市经理各自在铁路边一处转过来对我们说话；镇上的旧铁皮屋换成新楼；卡车在土路上一辆接一辆看不到头，读到 but now 淡下去，两三列货车开过去；超市的筐里装满新鲜的蔬果
    //     4 中国工人在铁轨这一边，肯尼亚工人在那一边，一列火车从中间开过，停住
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    MOODS.rwDusk = [1.0, 0.84, 0.64]; SKYS.rwDusk = [[1, 0.9, 0.74], [0.93, 0.8, 0.6], 0.2];          // 自然的傍晚：暖橙，不偏紫（引擎的 dusk 偏蓝紫）
    const LESSON_ACCENT = 0xc8282e;          // 肯尼亚铁路的红（新火车的颜色）：颜色带意思，雾灰里留着
    const SX = { pops: new Set(), movers: [], all: [], grounds: [], tw: new Map() };
    const rwV = (x, y, z) => new V3(x, y, z);
    const rwInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const rwOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const rwPick = (o) => { o.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) m.raycast = THREE.Mesh.prototype.raycast; }); return o; };
    const rwRand = (s) => { let x = s * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const rwMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(rwV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), rwV(sx, sy, sz));
    const rwMerge = (parts) => {          // 静止的小零件合成一个网格画（带顶点色）
      const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); if (q.attributes.uv) q.deleteAttribute('uv'); q.computeVertexNormals(); return q; });
      let n = 0; for (const q of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      gs.forEach((q, k) => { const c = parts[k][2]; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < q.attributes.position.count; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += q.attributes.position.count; q.dispose(); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
    };
    const rwMerged = (parts, rough = 0.85, env = true) => { const m = new THREE.Mesh(rwMerge(parts), env ? envM(0xffffff, rough, { vertexColors: true }) : rwInk(M(0xffffff, rough, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 12, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 12), CONE = new THREE.ConeGeometry(1, 1, 9), HSPH = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const rwBox = (parent, mat, x, y, z, w, h, d, ry = 0) => { const m = mesh(BOX, mat, parent, x, y, z); m.scale.set(w, h, d); m.rotation.y = ry; return m; };
    const C = (h) => new THREE.Color(h);
    const FLR = 0.01;
    const RED = 0xc62a2c, WHITE = 0xf1efe8, YEL = 0xe6b432, DARK = 0x26282c;          // 肯尼亚铁路：红、白、黄（课本那张照片上的机车也是这样）
    const SKN = [0x5e3e2a, 0x6e4a33, 0x4e3324, 0x7a5236], SKC = 0xe2bc96;          // 肯尼亚人、中国人的肤色

    // ═════ 地：两个地方用同一个轮廓，新地铺满了旧地才收 ═════
    const GO = { rx: 0.62, rz: 0.42, wob: 0.05, seed: 11, rise: 0.12 };
    const rwGround = (hf, colFn) => {
      const g = pageBase({ ...GO, h: hf, mat: envM(0xffffff, 0.95, { vertexColors: true }), wash: null });
      const geo = g.top.geometry, p = geo.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { colFn(c, p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
    };
    const rwGY = (q, x, z) => { const o = q.P.fl || q.P.g; if (!o.visible) return -1; const lx = (x - o.position.x) / o.scale.x, lz = (z - o.position.z) / o.scale.z, h = q.surface.heightAt(lx, lz); return h > 0 ? h * o.scale.y + o.position.y : -1; };
    const PLAT = { x0: -0.36, x1: 0.3, z0: -0.19, z1: -0.15, h: 0.02 };          // 小镇的站台
    const rwH = (x, z) => { let y = 0; for (const q of SX.grounds) y = Math.max(y, rwGY(q, x, z)); const pc = SX.pc; if (pc && pc.B.g.visible && x > PLAT.x0 && x < PLAT.x1 && z > PLAT.z0 && z < PLAT.z1) y = Math.max(y, FLR + PLAT.h * pc.B.g.scale.y); return Math.max(0, y); };

    // ═════ 人 ═════
    const rwPerson = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const skin = mk(o.skin ?? SKN[0], 0.62), top = mk(o.top ?? 0x5a6474, 0.85), legs = mk(o.legs ?? 0x3e4450, 0.85), shoe = mk(o.shoe ?? 0x2a2622, 0.6);
      const P = body(H, { thigh: legs, shin: legs, foot: shoe, torso: top, upper: o.sleeve != null ? mk(o.sleeve, 0.85) : top, fore: o.sleeve != null ? (o.bare ? skin : mats[mats.length - 1]) : top, skin, shape: o.woman ? WOMAN : MAN }, o.woman ? 0.078 : 0.09);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.topM = top;
      const hair = mk(o.hair ?? 0x161210, 0.95);
      if (o.helmet != null) { const hm = mk(o.helmet, 0.45); const h = mesh(new THREE.SphereGeometry(0.066 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, P.head, 0, 0.014 * H, -0.002 * H); h.scale.set(0.96, 0.95, 1.06); const br = mesh(new THREE.CylinderGeometry(0.071 * H, 0.073 * H, 0.006 * H, 20), hm, P.head, 0, 0.014 * H, 0.008 * H); br.scale.set(1, 1, 1.14); }
      else if (o.wrap != null) { const wm = mk(o.wrap, 0.85); const w = mesh(new THREE.SphereGeometry(0.066 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), wm, P.head, 0, 0.01 * H, -0.006 * H); w.scale.set(0.98, 1.2, 1.05); w.rotation.x = -0.3; }
      else { const c = hairCap(P, hair, o.curl ? 0.99 : 1.02); if (o.curl) c.scale.set(0.95, 1.02, 0.98); if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, -0.012 * H, -0.01 * H); b.scale.set(0.65, 1.3, 1.1); } }
      if (o.vest != null) { const vm = mk(o.vest, 0.8); const v = mesh(lathe([[0.075, 0.1], [0.07, 0.15], [0.081, 0.225], [0.084, 0.262], [0.06, 0.3]].map(([r, y]) => [r * H * 1.04, y * H]), 22, 0.45, Math.PI * 2 - 0.9), vm, P.spine); v.scale.z = 0.72; vm.side = THREE.DoubleSide;
        const rm = mk(0xe8eaec, 0.4); for (const y of [0.17, 0.215]) { const b = mesh(new THREE.TorusGeometry(0.083 * H, 0.004 * H, 6, 24), rm, P.spine, 0, y * H, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.72, 1.2); } }
      if (o.tie != null) { const tm = mk(o.tie, 0.6); const t = mesh(BOX, tm, P.spine, 0, 0.245 * H, 0.05 * H); t.scale.set(0.012 * H, 0.07 * H, 0.004 * H); t.rotation.x = -0.12; }
      if (o.jacket != null) { const jm = mk(o.jacket, 0.85); for (const s of [-1, 1]) { const j = mesh(BOX, jm, P.spine, s * 0.034 * H, 0.2 * H, 0.046 * H); j.scale.set(0.034 * H, 0.15 * H, 0.006 * H); j.rotation.set(-0.1, 0, s * 0.08); } }
      if (o.apron != null) { const am = mk(o.apron, 0.85); const a = mesh(BOX, am, P.spine, 0, 0.12 * H, 0.045 * H); a.scale.set(0.09 * H, 0.2 * H, 0.006 * H); }
      for (const m of mats) m.userData.inkFg = true;
      P.pz = {}; P.pk = {}; P.lookTo = 0; P.baseY = FLR; P.lift = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); P.root.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial) m.raycast = THREE.Mesh.prototype.raycast; }); setFace(P, o.face || 'neutral'); SX.all.push(P); return P;
    };
    // 走路、站、转身、进出场（照参考课）
    const rwPath = (pts) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.006)); for (let k = 0; k < n; k++) { const u = k / n; out.push(rwV(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u)); } } const L = pts[pts.length - 1]; out.push(rwV(L[0], 0, L[1])); return out; };
    const rwGo = (F, pts, dur, d = 0, o = {}) => { const P = rwPath([[F.root.position.x, F.root.position.z], ...pts]), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, ...o }; if (!SX.movers.includes(F)) SX.movers.push(F); };
    const rwStand = (F, x, z, face) => { F.root.position.set(x, 0, z); F.baseY = rwH(x, z); F.mv = null; F.walking = false; if (face) F.root.rotation.y = Math.atan2(face[0] - x, face[1] - z); F.sxYaw = null; };
    const rwTurn = (F, x, z) => { F.sxYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const rwIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.sxPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const rwOut = (F, d = 0) => { if (!F.root.visible) { F.sxPop = null; return; } F.sxPop = { t: -d / 0.4, out: true }; F.mv = null; SX.pops.add(F); };
    const rwPut = (F, x, z, face, d = 0) => { rwStand(F, x, z, face); if (!F.root.visible || F.sxPop?.out) rwIn(F, d); };
    const rwShow = (o, d = 0, s1 = 1) => { const was = o.visible && !SX.tw.get(o)?.out; o.visible = true; if (was && !SX.tw.has(o)) return; if (!was) o.scale.setScalar(0.001); SX.tw.set(o, { t: -d / 0.45, out: false, s1, s0: Math.max(0.001, o.scale.x) }); };
    const rwHide = (o, d = 0) => { if (!o.visible) return; SX.tw.set(o, { t: -d / 0.35, out: true, s1: o.scale.x, s0: o.scale.x }); };
    const rwHold = (o, parent, x, y, z, rx = 0, ry = 0, rz = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); };
    const rwTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const rwMid = (F) => toTH(F.root, 0, F.H * 0.55, 0);
    const rwCenter = (Fs, dy = 0) => { const v = rwV(0, 0, 0); let n = 0; for (const F of Fs) if (F.root.visible) { v.add(rwTop(F, dy)); n++; } return n ? v.multiplyScalar(1 / n) : rwV(0, 0.15, -0.05); };
    const CAMV = [0.0, 1.4];          // 朝着镜头（读者）

    // ═════ 车：一节一节，原点在车底中间，车身沿 x ═════
    // kind：loco 新机车（红、白、黄）、coach 新客车（白身红带）、oloco 老机车、ocoach 老客车、cont 集装箱平车、lorry 卡车、bus 客车；s = 比例（1 = 小镇的比例）
    const rwCar = (kind, s = 1, cols = []) => {
      const parts = [], add = (g, x, y, z, w, h, d, c, ry = 0) => parts.push([g, rwMx(x * s, y * s, z * s, 0, ry, 0, w * s, h * s, d * s), C(c)]);
      let L = 0.27, W = 0.08;
      if (kind === 'loco' || kind === 'oloco') {
        L = kind === 'loco' ? 0.24 : 0.2; W = kind === 'loco' ? 0.08 : 0.066; const H = kind === 'loco' ? 0.1 : 0.085, b0 = 0.016, body = kind === 'loco' ? RED : 0x3a4a40, stripe = kind === 'loco' ? WHITE : 0xd8c79a;
        add(BOX, 0, b0 + H / 2, 0, L * 0.96, H, W, body);          // 车身
        add(BOX, 0, b0 + H + 0.004, 0, L * 0.9, 0.008, W * 0.86, 0x8a8c90);          // 车顶
        if (kind === 'loco') {
          for (const f of [-1, 1]) { add(BOX, f * L * 0.485, b0 + H * 0.5, 0, 0.004, H, W * 0.3, WHITE); add(BOX, f * L * 0.487, b0 + H * 0.12, 0, 0.004, H * 0.24, W * 0.98, YEL); add(BOX, f * L * 0.488, b0 + H * 0.72, 0, 0.003, H * 0.2, W * 0.8, 0x2c3a46);
            for (const [y, c] of [[0.43, 0x1a1a1a], [0.4, 0xb8202a], [0.37, 0x2c7a3c]]) add(BOX, f * L * 0.49, b0 + H * y, 0, 0.002, H * 0.03, W * 0.22, c); }          // 车头：中间一道白，下面黄裙边，白道上一面小国旗（黑、红、绿）
          for (const z of [-1, 1]) { add(BOX, 0, b0 + H * 0.12, z * W * 0.49, L * 0.94, H * 0.22, 0.003, YEL); add(BOX, 0, b0 + H * 0.55, z * W * 0.49, L * 0.4, H * 0.32, 0.003, WHITE); }          // 侧面：黄裙边、一块白
        } else { for (const z of [-1, 1]) add(BOX, 0, b0 + H * 0.62, z * W * 0.49, L * 0.94, H * 0.12, 0.003, stripe); for (const f of [-1, 1]) add(BOX, f * L * 0.485, b0 + H * 0.72, 0, 0.003, H * 0.22, W * 0.7, 0x22282c); }
        for (const f of [-1, 1]) add(BOX, f * L * 0.3, 0.008, 0, L * 0.22, 0.016, W * 0.7, DARK);          // 转向架
      } else if (kind === 'coach' || kind === 'ocoach') {
        L = kind === 'coach' ? 0.27 : 0.2; W = kind === 'coach' ? 0.08 : 0.064; const H = kind === 'coach' ? 0.098 : 0.08, b0 = 0.016;
        const body = kind === 'coach' ? WHITE : 0x7a4a32, band = kind === 'coach' ? RED : 0xd8c79a;
        add(BOX, 0, b0 + H / 2, 0, L * 0.97, H, W, body); add(BOX, 0, b0 + H + 0.003, 0, L * 0.95, 0.007, W * 0.84, kind === 'coach' ? 0x9a9ca0 : 0x4a3a30);
        for (const z of [-1, 1]) {
          add(BOX, 0, b0 + H * 0.6, z * W * 0.495, L * 0.9, H * 0.26, 0.003, 0x2a3640);          // 一排窗
          for (let k = 0; k < 7; k++) add(BOX, -L * 0.42 + k * L * 0.14, b0 + H * 0.6, z * W * 0.5, 0.008, H * 0.27, 0.003, body);
          add(BOX, 0, b0 + H * 0.33, z * W * 0.495, L * 0.95, H * 0.1, 0.003, band); if (kind === 'coach') add(BOX, 0, b0 + H * 0.24, z * W * 0.495, L * 0.95, H * 0.03, 0.003, YEL);
        }
        for (const f of [-1, 1]) add(BOX, f * L * 0.33, 0.008, 0, L * 0.18, 0.016, W * 0.7, DARK);
      } else if (kind === 'cont') {
        L = 0.27; W = 0.078; add(BOX, 0, 0.02, 0, L * 0.97, 0.008, W, 0x3a3c40); for (const f of [-1, 1]) add(BOX, f * L * 0.33, 0.008, 0, L * 0.18, 0.016, W * 0.7, DARK);
        for (const [k, f] of [[0, -1], [1, 1]]) { const c = cols[k] ?? 0x3a6a9a; add(BOX, f * L * 0.245, 0.024 + 0.04, 0, L * 0.47, 0.08, W * 0.96, c); for (let r = 0; r < 6; r++) for (const z of [-1, 1]) add(BOX, f * L * 0.245 - L * 0.2 + r * L * 0.08, 0.064, z * W * 0.485, 0.004, 0.076, 0.003, C(c).multiplyScalar(0.8).getHex()); }
      } else if (kind === 'lorry' || kind === 'bus') {
        L = kind === 'bus' ? 0.15 : 0.12; W = 0.05; const cab = cols[0] ?? 0x3f6a8a;
        for (const x of [-0.034, 0.034]) for (const z of [-1, 1]) parts.push([CYL, rwMx(x * s, 0.011 * s, z * W * 0.46 * s, Math.PI / 2, 0, 0, 0.011 * s, 0.01 * s, 0.011 * s), C(0x1c1c1e)]);
        if (kind === 'bus') { add(BOX, 0, 0.04, 0, L, 0.052, W, cab); for (const z of [-1, 1]) add(BOX, 0, 0.05, z * W * 0.5, L * 0.86, 0.016, 0.003, 0x2a3640); add(BOX, 0, 0.069, 0, L * 0.8, 0.008, W * 0.8, 0x6a5a48); }
        else {
          add(BOX, L * 0.36, 0.036, 0, L * 0.26, 0.05, W, cab); add(BOX, L * 0.49, 0.046, 0, 0.003, 0.018, W * 0.8, 0x2a3640);          // 驾驶室、挡风玻璃
          add(BOX, -L * 0.14, 0.022, 0, L * 0.72, 0.01, W, 0x5a4a3a); for (const z of [-1, 1]) add(BOX, -L * 0.14, 0.034, z * W * 0.48, L * 0.72, 0.016, 0.003, 0x6a5a44);          // 车斗
          const fr = cols[1] || [0x4f8a3a, 0xe08a2a, 0xc83a2a, 0x7aa83a]; let n = 0; for (const x of [-0.07, -0.042, -0.014]) for (const z of [-0.012, 0.012]) add(BOX, x, 0.036, z, 0.024, 0.018, 0.022, fr[n++ % fr.length]);          // 一筐筐吃的（蔬菜、水果）
        }
      }
      const m = new THREE.Mesh(rwMerge(parts), rwInk(M(0xffffff, 0.7, { vertexColors: true }))); m.castShadow = true; m.receiveShadow = true;
      const g = new THREE.Group(); g.add(m); g.userData.L = L * s; g.userData.mesh = m; g.visible = false; TH.add(g); rwPick(g); return g;
    };
    // 一列车：车头在前，后面的车厢一节节跟着；track(s) 给出线上 s 处的位置和朝向
    const rwTrain = (kinds, s, track, gap = 0.004, cols = []) => {
      const cars = kinds.map((k, i) => rwCar(k, s, cols[i] || [])), offs = []; let o = 0;
      cars.forEach((c, i) => { o += (i ? cars[i - 1].userData.L / 2 + gap * s : 0) + c.userData.L / 2; offs.push(o - cars[0].userData.L / 2); });
      return { cars, offs, track, s: 0, len: o + cars[cars.length - 1].userData.L / 2, v: 0, run: null, vis: false, mats: cars.map((c) => c.userData.mesh.material) };
    };
    const rwClipVis = (c, x, clip) => { const L = c.userData.L, on = Math.abs(x) - L / 2 < clip; c.userData.mesh.userData.noOutline = Math.abs(x) + L / 2 > clip - 0.004; return on; };          // 隧道口：车身伸进隧道的那一截被切掉（切面在隧道口），这时不描外轮廓
    const rwPlace = (T) => { for (let i = 0; i < T.cars.length; i++) { const c = T.cars[i], q = T.track(T.s - T.offs[i]); c.position.set(q.x, q.y + (q.bob || 0), q.z); c.rotation.set(0, q.yaw, q.roll || 0); c.visible = T.vis && (T.only == null || i < T.only) && q.on !== false && (q.clip == null || rwClipVis(c, q.x, q.clip)); } };
    const rwRun = (T, to, dur, d = 0, ease = 'inout') => { T.run = { a: T.s, b: to, t: -d / dur, dur, ease }; };

    // ═════ 1、2 段：一条线（地图比例）═════
    const XA0 = -0.36, XA1 = 0.38, NEWZ = -0.17, YNEW = FLR + 0.026;
    const OLDP = [[-0.38, -0.1], [-0.26, -0.06], [-0.13, -0.095], [0.0, -0.055], [0.13, -0.095], [0.26, -0.06], [0.4, -0.1]];
    const ROADP = [[-0.42, -0.02], [-0.28, 0.015], [-0.13, -0.015], [0.02, 0.02], [0.17, -0.015], [0.31, 0.015], [0.44, -0.02]];
    const rwCurve = (pts, y) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => rwV(x, y, z)), false, 'centripetal');
    const VIA = [-0.1, 0.12];          // 高架那一段（下面让动物过）
    const rwLineA = () => {          // 草原、港口、城市、土路、老铁路（一直都在）
      const g = new THREE.Group();
      g.add(rwGround(() => FLR, (c, x, y, z) => { c.setRGB(0.86, 0.68, 0.38); c.offsetHSL(0, 0, 0.03 * Math.sin(x * 37 + z * 23) * Math.sin(z * 17 - x * 9)); if (x > 0.3) c.lerp(C(0x9aa07a), clamp01((x - 0.3) / 0.2) * 0.5); if (x < -0.38) c.lerp(C(0xcdbf9a), 0.6); if (y < FLR * 0.5) c.setRGB(0.86, 0.8, 0.66); }));
      { const sea = mesh(new THREE.CircleGeometry(1, 40), envM(0x6f8fa6, 0.3), g, -0.53, FLR + 0.0015, -0.12); sea.rotation.x = -Math.PI / 2; sea.scale.set(0.06, 0.15, 1); sea.userData.noOutline = true; }          // 海（印度洋）
      // 港口：吊车、集装箱、一条船
      { const parts = [], cc = [0x3a6a9a, 0xb4502e, 0x4f7a4a, 0xc89a3a, 0x8a8c90], r = rwRand(3);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const h = 1 + Math.floor(r() * 2); for (let k = 0; k < h; k++) parts.push([BOX, rwMx(-0.43 + i * 0.02, FLR + 0.006 + k * 0.0115, -0.28 + j * 0.03, 0, 0, 0, 0.02, 0.011, 0.012), C(cc[(i + j + k) % 5])]); }
        for (const z of [-0.16, -0.09]) { const x = -0.47; for (const dz of [-0.012, 0.012]) for (const dx of [-0.01, 0.01]) parts.push([BOX, rwMx(x + dx, FLR + 0.035, z + dz, 0, 0, 0, 0.0025, 0.07, 0.0025), C(0xd0a040)]); parts.push([BOX, rwMx(x - 0.012, FLR + 0.07, z, 0, 0, 0, 0.07, 0.005, 0.03), C(0xd0a040)]); }          // 两台岸边的吊车
        parts.push([BOX, rwMx(-0.535, FLR + 0.01, -0.11, 0, 0.1, 0, 0.03, 0.014, 0.11), C(0x34404c)]); parts.push([BOX, rwMx(-0.535, FLR + 0.022, -0.145, 0, 0.1, 0, 0.022, 0.012, 0.02), C(0xe8e6e0)]);
        for (let k = 0; k < 4; k++) parts.push([BOX, rwMx(-0.535 + Math.sin(0.1) * (k * 0.02 - 0.03), FLR + 0.021, -0.095 + k * 0.02, 0, 0.1, 0, 0.024, 0.008, 0.016), C(cc[k])]);
        SX.port = rwMerged(parts, 0.8, false); g.add(SX.port); rwPick(SX.port); }
      // 内罗毕：城市天际线（肯雅塔国际会议中心那座圆柱楼、几座高楼）
      { const parts = [], r = rwRand(9), tone = [0xd8d4cc, 0xc4c8cc, 0xe0dccf, 0xb8bec6];
        parts.push([CYL, rwMx(0.44, FLR + 0.055, -0.21, 0, 0, 0, 0.011, 0.11, 0.011), C(0xc89a6a)]); parts.push([CYL, rwMx(0.44, FLR + 0.113, -0.21, 0, 0, 0, 0.018, 0.006, 0.018), C(0xb07a52)]); parts.push([CONE, rwMx(0.44, FLR + 0.122, -0.21, 0, 0, 0, 0.008, 0.012, 0.008), C(0xb07a52)]);
        parts.push([CONE, rwMx(0.415, FLR + 0.012, -0.13, 0, 0, 0, 0.02, 0.024, 0.02), C(0xc89a6a)]);          // 会议中心旁边圆锥形的会堂
        for (const [x, z, w, h] of [[0.47, -0.25, 0.024, 0.13], [0.5, -0.19, 0.02, 0.09], [0.42, -0.26, 0.02, 0.08], [0.395, -0.24, 0.018, 0.06], [0.48, -0.13, 0.018, 0.06], [0.52, -0.23, 0.016, 0.07], [0.45, -0.11, 0.016, 0.045]]) { parts.push([BOX, rwMx(x, FLR + h / 2, z, 0, r() * 0.4, 0, w, h, w), C(tone[Math.floor(r() * 4)])]); for (let k = 1; k < h / 0.012; k++) parts.push([BOX, rwMx(x, FLR + k * 0.012, z + w * 0.505, 0, 0, 0, w * 0.8, 0.003, 0.001), C(0x5a6a78)]); }
        SX.city = rwMerged(parts, 0.8, false); g.add(SX.city); rwPick(SX.city); }
      // 土路：坑坑洼洼的一条
      { const cv = rwCurve(ROADP, FLR + 0.0012), n = 120, pos = [], idx = [], col = []; const cA = C(0x9a7a56), cB = C(0x6e5640);
        for (let i = 0; i <= n; i++) { const u = i / n, p = cv.getPointAt(u), t = cv.getTangentAt(u), nx = -t.z, nz = t.x, w = 0.016 * (1 + 0.15 * Math.sin(i * 1.7)); for (const sd of [-1, 1]) { pos.push(p.x + nx * w * sd, p.y, p.z + nz * w * sd); const c = cA.clone().lerp(cB, 0.5 + 0.5 * Math.sin(i * 2.3 + sd)); col.push(c.r, c.g, c.b); } if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        SX.roadA = mesh(geo, envM(0xffffff, 0.95, { vertexColors: true }), g); SX.roadA.userData.noOutline = true;
        const parts = [], r = rwRand(5); for (let i = 0; i < 26; i++) { const p = cv.getPointAt(0.02 + r() * 0.96); parts.push([SPH, rwMx(p.x + (r() - 0.5) * 0.02, FLR + 0.0016, p.z + (r() - 0.5) * 0.014, 0, r() * 3, 0, 0.004 + r() * 0.004, 0.0006, 0.003), C(0x4a3a2c)]); }          // 坑
        g.add(rwMerged(parts, 0.95)); }
      // 老铁路（米轨，贴着地面弯弯曲曲）
      { const cv = rwCurve(OLDP, FLR + 0.002), parts = [], n = 150, gauge = 0.0045;
        for (let i = 0; i <= n; i++) { const u = i / n, p = cv.getPointAt(u), t = cv.getTangentAt(u), a = Math.atan2(-t.z, t.x); if (i % 3 === 0) parts.push([BOX, rwMx(p.x, FLR + 0.001, p.z, 0, a, 0, 0.0022, 0.001, 0.014), C(0x8a7a62)]); for (const sd of [-1, 1]) parts.push([BOX, rwMx(p.x - t.z * gauge * sd * -1, FLR + 0.0022, p.z + t.x * gauge * sd * -1, 0, a, 0, 0.0075, 0.0012, 0.001), C(0x4a4640)]); }
        SX.oldRail = rwMerged(parts, 0.7, false); g.add(SX.oldRail); SX.oldCurve = cv; SX.oldLen = cv.getLength(); }
      // 草原：金合欢树、两头大象（察沃）
      { const parts = [], r = rwRand(17);
        for (const [x, z, s] of [[-0.3, -0.27, 1.1], [-0.2, -0.12, 0.8], [-0.06, -0.28, 1.2], [0.06, -0.12, 0.9], [0.2, -0.29, 1.1], [0.3, -0.125, 0.8], [-0.36, 0.08, 0.9], [0.14, 0.07, 1.0], [-0.12, 0.09, 0.8], [0.33, -0.3, 0.9], [0.27, 0.08, 0.7], [-0.33, -0.21, 0.8], [0.1, -0.22, 0.7]]) {
          parts.push([CYL, rwMx(x, FLR + 0.012 * s, z, 0, 0, 0.1, 0.0015 * s, 0.024 * s, 0.0015 * s), C(0x5a4a38)]); parts.push([SPH, rwMx(x + 0.002 * s, FLR + 0.026 * s, z, 0, r() * 3, 0, 0.022 * s, 0.0045 * s, 0.017 * s), C(0x5e6a3a)]); }
        for (let i = 0; i < 46; i++) { const x = -0.5 + r(), z = -0.34 + r() * 0.5; if (Math.hypot(x / 0.58, z / 0.4) > 0.95 || x < -0.38 || x > 0.38) continue; parts.push([SPH, rwMx(x, FLR + 0.001, z, 0, r() * 3, 0, 0.006 + r() * 0.006, 0.0018, 0.004), C(r() > 0.5 ? 0xa8904e : 0x8a8a4a)]); }          // 一丛丛草
        const el = (x, z, a, s) => { const q = (dx, dy, dz) => { const c = Math.cos(a), sn = Math.sin(a); return [x + (dx * c + dz * sn) * s, FLR + dy * s, z + (-dx * sn + dz * c) * s]; }; const gc = C(0x7c7a78);
          let [px, py, pz] = q(0, 0.011, 0); parts.push([SPH, rwMx(px, py, pz, 0, a, 0, 0.012 * s, 0.008 * s, 0.007 * s), gc]); [px, py, pz] = q(0.013, 0.013, 0); parts.push([SPH, rwMx(px, py, pz, 0, a, 0, 0.005 * s, 0.006 * s, 0.005 * s), gc]);
          [px, py, pz] = q(0.018, 0.007, 0); parts.push([CYL, rwMx(px, py, pz, 0, a, -0.2, 0.0014 * s, 0.01 * s, 0.0014 * s), gc]);
          for (const [dx, dz] of [[0.007, 0.004], [0.007, -0.004], [-0.007, 0.004], [-0.007, -0.004]]) { [px, py, pz] = q(dx, 0.004, dz); parts.push([CYL, rwMx(px, py, pz, 0, 0, 0, 0.0022 * s, 0.008 * s, 0.0022 * s), gc]); }
          for (const sd of [-1, 1]) { [px, py, pz] = q(0.011, 0.014, sd * 0.005); parts.push([SPH, rwMx(px, py, pz, 0, a, 0, 0.0015 * s, 0.005 * s, 0.004 * s), gc]); } };
        el(0.02, NEWZ + 0.004, Math.PI / 2, 1); el(0.06, NEWZ - 0.016, Math.PI / 2 + 0.2, 0.8);          // 高架下面走过的大象
        SX.savanna = rwMerged(parts, 0.9); g.add(SX.savanna); }
      return g;
    };
    const rwNewLine = () => {          // 新铁路：标准轨，路堤上直直的一条；中间一段高架；两头是车站
      const g = new THREE.Group(), parts = [], gauge = 0.0065;
      for (const [x0, x1] of [[XA0 - 0.02, VIA[0]], [VIA[1], XA1 + 0.02]]) parts.push([BOX, rwMx((x0 + x1) / 2, FLR + (YNEW - FLR - 0.003) / 2, NEWZ, 0, 0, 0, x1 - x0, YNEW - FLR - 0.003, 0.03), C(0xb09a72)]);          // 路堤
      parts.push([BOX, rwMx((VIA[0] + VIA[1]) / 2, YNEW - 0.004, NEWZ, 0, 0, 0, VIA[1] - VIA[0], 0.004, 0.02), C(0xcfccc4)]);          // 高架的桥面
      for (let x = VIA[0] + 0.02; x < VIA[1]; x += 0.04) parts.push([BOX, rwMx(x, FLR + (YNEW - FLR - 0.006) / 2, NEWZ, 0, 0, 0, 0.006, YNEW - FLR - 0.006, 0.012), C(0xc4c0b6)]);          // 桥墩
      for (let x = XA0 - 0.02; x <= XA1 + 0.02; x += 0.006) parts.push([BOX, rwMx(x, YNEW - 0.0012, NEWZ, 0, 0, 0, 0.0026, 0.0012, 0.018), C(0x8a8680)]);          // 轨枕
      for (const sd of [-1, 1]) parts.push([BOX, rwMx(0, YNEW, NEWZ + sd * gauge, 0, 0, 0, XA1 - XA0 + 0.04, 0.0016, 0.0014), C(0x46484c)]);
      for (const [x, d] of [[XA0 + 0.05, 1], [XA1 - 0.05, -1]]) { parts.push([BOX, rwMx(x, FLR + (YNEW - FLR) / 2, NEWZ + 0.024, 0, 0, 0, 0.08, YNEW - FLR, 0.014), C(0xd8d4ca)]); parts.push([BOX, rwMx(x, YNEW + 0.022, NEWZ + 0.012, 0, 0, 0, 0.07, 0.003, 0.034), C(0xc8ccd2)]); for (const dx of [-0.03, 0, 0.03]) parts.push([BOX, rwMx(x + dx, YNEW + 0.011, NEWZ + 0.027, 0, 0, 0, 0.002, 0.022, 0.002), C(0x8a8c90)]); }          // 两头的车站（站台和雨棚）
      SX.newRail = rwMerged(parts, 0.75, false); g.add(SX.newRail);
      return g;
    };
    const rwTrackNew = (s) => ({ x: XA0 + s, y: YNEW + 0.0008, z: NEWZ, yaw: 0 });
    const rwTrackOld = (s) => { const L = SX.oldLen, u = clamp01(s / L), p = SX.oldCurve.getPointAt(u), t = SX.oldCurve.getTangentAt(u); return { x: p.x, y: FLR + 0.0035, z: p.z, yaw: Math.atan2(-t.z, t.x), on: s >= -0.001 && s <= L + 0.001 }; };
    const SWEEP = { a: null, b: null };          // 一道光沿着线从头跑到尾（这条线有多长、这条线建成了）

    // ═════ 3、4 段：铁路边的小镇（人的比例）═════
    const HP = 0.095, TZ = -0.235, RZ = -0.322, YB = FLR + 0.006, PORT = 0.39;          // PORT：两头隧道口的位置（车开进去就被隧道口切掉）
    const rwTown = () => {
      const g = new THREE.Group();
      g.add(rwGround(() => FLR, (c, x, y, z) => { c.setRGB(0.74, 0.58, 0.42); c.offsetHSL(0, 0, 0.025 * Math.sin(x * 41 + z * 29) * Math.sin(z * 19)); if (z > -0.08) c.lerp(C(0xa8a07a), 0.35 * clamp01((z + 0.06) / 0.15)); if (Math.abs(z - RZ) < 0.03) c.lerp(C(0x9a7a5a), 0.8); if (y < FLR * 0.5) c.setRGB(0.84, 0.78, 0.68); }));
      // 铁路：道砟、轨枕、两条钢轨
      { const parts = []; parts.push([BOX, rwMx(0, FLR + 0.002, TZ, 0, 0, 0, 2 * PORT + 0.01, 0.004, 0.1), C(0x9a948a)]); for (let x = -PORT + 0.006; x <= PORT; x += 0.022) parts.push([BOX, rwMx(x, FLR + 0.0045, TZ, 0, 0, 0, 0.009, 0.003, 0.082), C(0x7a746c)]);
        for (const sd of [-1, 1]) parts.push([BOX, rwMx(0, FLR + 0.0068, TZ + sd * 0.029, 0, 0, 0, 2 * PORT + 0.01, 0.0036, 0.004), C(0x4a4c50)]);
        SX.trackB = rwMerged(parts, 0.7, false); g.add(SX.trackB); }
      // 土路（后面），路边一点土堆、坑
      { const parts = [], r = rwRand(4); parts.push([BOX, rwMx(0, FLR + 0.0008, RZ, 0, 0, 0, 2 * PORT + 0.01, 0.0016, 0.058), C(0x8a6a4a)]); for (let i = 0; i < 18; i++) parts.push([SPH, rwMx(-0.34 + r() * 0.68, FLR + 0.0018, RZ + (r() - 0.5) * 0.045, 0, r() * 3, 0, 0.008 + r() * 0.01, 0.0012, 0.006), C(0x5a4432)]); SX.roadB = rwMerged(parts, 0.95); g.add(SX.roadB); }
      // 两头的山和隧道口：铁路、土路从山里穿出来（一面石头挡墙，两个黑洞洞的口）
      for (const sd of [-1, 1]) { const parts = [];
        parts.push([HSPH, rwMx(sd * 0.47, FLR, -0.29, 0, 0, 0, 0.09, 0.17, 0.12), C(0x8a8a62)]); parts.push([HSPH, rwMx(sd * 0.47, FLR, -0.17, 0, 0, 0, 0.07, 0.08, 0.06), C(0x92906a)]);
        parts.push([BOX, rwMx(sd * (PORT + 0.006), FLR + 0.07, -0.28, 0, 0, 0, 0.012, 0.14, 0.18), C(0xb4aa98)]); parts.push([BOX, rwMx(sd * (PORT + 0.006), FLR + 0.143, -0.28, 0, 0, 0, 0.018, 0.008, 0.186), C(0x9a9080)]);
        for (const z of [TZ, RZ]) { const w = z === TZ ? 0.1 : 0.068, h = z === TZ ? 0.125 : 0.085; parts.push([BOX, rwMx(sd * (PORT - 0.0005), FLR + h / 2, z, 0, 0, 0, 0.002, h, w), C(0x141416)]); }
        const m = rwMerged(parts, 0.9); g.add(m); }
      // 站台、车站（白墙、红边，一面钟）
      { const parts = []; parts.push([BOX, rwMx((PLAT.x0 + PLAT.x1) / 2, FLR + PLAT.h / 2, (PLAT.z0 + PLAT.z1) / 2, 0, 0, 0, PLAT.x1 - PLAT.x0, PLAT.h, PLAT.z1 - PLAT.z0), C(0xcfccc4)]); parts.push([BOX, rwMx((PLAT.x0 + PLAT.x1) / 2, FLR + PLAT.h + 0.0005, PLAT.z0 + 0.005, 0, 0, 0, PLAT.x1 - PLAT.x0, 0.001, 0.004), C(0xe6c040)]);
        SX.platB = rwMerged(parts, 0.85); g.add(SX.platB); }
      { const st = new THREE.Group(), w = rwInk(M(0xf0ece4, 0.85)), rd = rwInk(M(RED, 0.7)), gl = rwInk(M(0x3a4a58, 0.4)); st.position.set(-0.33, FLR, -0.12); g.add(st);
        rwBox(st, w, 0, 0.04, 0, 0.13, 0.08, 0.05); rwBox(st, rd, 0, 0.084, 0, 0.14, 0.008, 0.058); rwBox(st, rd, 0, 0.01, 0.0255, 0.13, 0.006, 0.001); rwBox(st, gl, 0.0, 0.03, 0.026, 0.05, 0.04, 0.002); for (const x of [-0.045, 0.045]) rwBox(st, gl, x, 0.045, 0.026, 0.022, 0.02, 0.002);
        SX.clockM = rwInk(M(0xffffff, 0.6, { map: canvasTex(64, 64, (x, W, H) => { x.fillStyle = '#f4f2ec'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#222'; x.font = 'bold 11px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [n, a] of [[12, 0], [3, 1], [6, 2], [9, 3]]) x.fillText(String(n), 32 + 21 * Math.sin(a * Math.PI / 2), 32 - 21 * Math.cos(a * Math.PI / 2)); x.lineWidth = 3; x.beginPath(); x.moveTo(32, 32); x.lineTo(32, 14); x.moveTo(32, 32); x.lineTo(44, 32); x.stroke(); }) }));
        SX.clockM.userData.inkKeepTextures = true; SX.clock = mesh(new THREE.CircleGeometry(0.011, 24), SX.clockM, st, 0, 0.066, 0.0262); SX.clock.userData.noOutline = true; SX.clockM.emissive = C(0xffd080); SX.clockM.emissiveIntensity = 0; rwPick(st); SX.station = st; }
      // 镇上的房子：旧的铁皮屋（一开始）和新楼（变化以后），同一个位置
      SX.houses = [];
      for (const [x, z, w, d, nh, col] of [[0.1, -0.13, 0.055, 0.034, 0.065, 0xe8d6b0], [0.165, -0.128, 0.05, 0.034, 0.085, 0xd8c0a0], [0.228, -0.132, 0.048, 0.03, 0.07, 0xc8d4cc], [-0.45, -0.1, 0.05, 0.05, 0.08, 0xe0c8a8], [-0.44, -0.02, 0.05, 0.045, 0.06, 0xd0d8c8]]) {
        const h = { old: new THREE.Group(), nu: new THREE.Group() }; h.old.position.set(x, FLR, z); h.nu.position.set(x, FLR, z); g.add(h.old, h.nu);
        const om = rwInk(M(0x9a8a76, 0.9)), tin = rwInk(M(0x8a8e92, 0.5)); rwBox(h.old, om, 0, 0.018, 0, w * 0.8, 0.036, d * 0.8); const rf = rwBox(h.old, tin, 0, 0.039, 0, w * 0.9, 0.004, d * 0.95); rf.rotation.x = 0.12;          // 旧的：矮土墙、铁皮屋顶
        const nm = rwInk(M(col, 0.85)), wm = rwInk(M(0x3a4a58, 0.4)), rm = rwInk(M(0xa8583e, 0.7)); rwBox(h.nu, nm, 0, nh / 2, 0, w, nh, d); rwBox(h.nu, rm, 0, nh + 0.003, 0, w + 0.006, 0.006, d + 0.006);
        for (let k = 0; k < Math.floor(nh / 0.028); k++) for (const dx of [-w * 0.25, w * 0.25]) rwBox(h.nu, wm, dx, 0.02 + k * 0.028, d / 2 + 0.0008, w * 0.26, 0.014, 0.0012);          // 新楼：几层窗
        rwBox(h.nu, rwInk(M(0x6a4a3a, 0.8)), 0, 0.011, d / 2 + 0.0008, w * 0.22, 0.022, 0.0012);
        h.nu.visible = false; h.nu.scale.setScalar(0.001); rwPick(h.old); rwPick(h.nu); SX.houses.push(h); }
      // 超市：门头、遮阳棚、门口的货架（筐里先是空的，读到 more fresh food 装满）
      { const sp = new THREE.Group(); sp.position.set(0.37, FLR, -0.1); sp.rotation.y = -0.6; g.add(sp); SX.superG = sp;
        const w = rwInk(M(0xeae4d6, 0.85)), aw = rwInk(M(0x2f7a4a, 0.75)), aw2 = rwInk(M(0xf2f0e6, 0.75)), gl = rwInk(M(0x3a4a58, 0.4));
        rwBox(sp, w, 0, 0.045, -0.015, 0.13, 0.09, 0.06); rwBox(sp, rwInk(M(0x2f7a4a, 0.7)), 0, 0.093, -0.015, 0.136, 0.008, 0.066); rwBox(sp, gl, 0, 0.032, 0.016, 0.09, 0.05, 0.002);
        for (let k = 0; k < 6; k++) { const s = rwBox(sp, k % 2 ? aw2 : aw, -0.055 + k * 0.022, 0.07, 0.026, 0.022, 0.003, 0.028); s.rotation.x = 0.35; }          // 绿白条的遮阳棚
        const shelf = rwInk(M(0x8a6a4a, 0.85)); rwBox(sp, shelf, 0, 0.012, 0.05, 0.11, 0.024, 0.032);
        SX.crates = []; const fr = [[0x4f8a3a, 'veg'], [0xe08a2a, 'ora'], [0xc8302a, 'tom'], [0x7aa83a, 'lime'], [0xe8c43a, 'ban'], [0x6a3a6a, 'aub']];
        for (let k = 0; k < 6; k++) { const cr = new THREE.Group(); cr.position.set(-0.04 + (k % 3) * 0.04, 0.026, 0.042 + Math.floor(k / 3) * 0.016); sp.add(cr); rwBox(cr, rwInk(M(0xb08a5a, 0.85)), 0, 0.003, 0, 0.034, 0.006, 0.014);
          const fm = rwInk(M(fr[k][0], 0.6)), r = rwRand(k + 3); for (let i = 0; i < 7; i++) { const b = mesh(SPH, fm, cr, -0.012 + r() * 0.024, 0.008 + r() * 0.003, -0.004 + r() * 0.008); b.scale.setScalar(fr[k][1] === 'ban' ? 0.004 : 0.0045); if (fr[k][1] === 'ban') b.scale.set(0.008, 0.003, 0.003); }
          cr.userData.fill = cr.children.slice(1); for (const b of cr.userData.fill) { b.userData.s0 = b.scale.clone(); b.scale.setScalar(0.0001); } SX.crates.push(cr); }
        rwPick(sp); }
      // 几棵树
      { const parts = [], r = rwRand(8); for (const [x, z, s] of [[-0.15, 0.0, 1], [-0.17, -0.125, 0.7], [0.48, 0.03, 0.9], [-0.5, 0.06, 0.8], [0.02, -0.37, 0.7]]) { parts.push([CYL, rwMx(x, FLR + 0.02 * s, z, 0, 0, 0, 0.003 * s, 0.04 * s, 0.003 * s), C(0x5a4a38)]); parts.push([SPH, rwMx(x, FLR + 0.048 * s, z, 0, r() * 3, 0, 0.03 * s, 0.012 * s, 0.024 * s), C(0x5e7040)]); } g.add(rwMerged(parts, 0.9)); }
      return g;
    };
    const rwTrackB = (s) => ({ x: -0.75 + s, y: YB, z: TZ, yaw: 0, clip: PORT });
    const rwRoadB = (x) => ({ x, y: FLR + 0.0015, z: RZ, yaw: 0 });

    // ═════ 取景、搭台 ═════
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只在第一次开始读时取一次景；镜头不自己动
    const buildMore = () => {
      frameBox('stage', -0.11, 0.08, -0.17, 0.96, 0.16, 0.36, TH); frameBox('stageC', -0.11, 0.08, -0.1, 0.98, 0.16, 0.54, TH);          // 左边让出控制卡的位置
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.A = piece(rwLineA(), 0, 0, false); SX.grounds.push({ P: pc.A, surface: pc.A.g.children[0] });
      pc.newL = piece(rwNewLine(), 0, 0, false);
      pc.B = piece(rwTown(), 0, 0, false); SX.grounds.push({ P: pc.B, surface: pc.B.g.children[0] });
      { const wb = pageBase({ ...GO, h: () => 0, wash: 0xd9d6cc }); SX.wash = wb.wash; wb.remove(wb.wash); wb.top.geometry.dispose(); TH.add(SX.wash); SX.wash.material.opacity = 0; }
      // 地图比例的车：新火车（机车 + 4 节客车）、老火车（机车 + 3 节）、过去的影子（第 2 段里和新车并排跑的老火车）、土路上的卡车和客车
      const SA = 0.24;
      SX.tNew = rwTrain(['loco', 'coach', 'coach', 'coach', 'coach'], SA, rwTrackNew);
      SX.tOld = rwTrain(['oloco', 'ocoach', 'ocoach', 'ocoach'], SA, rwTrackOld);
      SX.lorA = []; { const cv = rwCurve(ROADP, FLR + 0.0015); SX.roadCurve = cv; SX.roadLen = cv.getLength(); [[0x3f6a8a], [0x8a5a2a], [0x5a7a4a], [0x9a7a3a, null], [0x7a4a4a]].forEach((cl, i) => { const k = i === 3 ? 'bus' : 'lorry'; const c = rwCar(k, SA, cl); c.userData.s = 0.1 + i * 0.16; c.userData.ph = i * 1.7; SX.lorA.push(c); }); }
      // 地图比例的人：铺轨的两个工人、乘客、人群
      const tiny = 0.045;
      SX.cnWa = rwPerson(tiny, { skin: SKC, top: 0x2a4a7a, legs: 0x2a3a5a, helmet: 0xf4f2ec, vest: 0xe86a2a });          // 中国工程师：白安全帽
      SX.keWa = rwPerson(tiny, { skin: SKN[1], top: 0x6a6a5a, legs: 0x3a3e46, helmet: 0xf0c030, vest: 0xe86a2a });          // 肯尼亚工人：黄安全帽
      SX.rail1 = new THREE.Group(); rwBox(SX.rail1, rwInk(M(0x46484c, 0.5)), 0, 0, 0, 0.04, 0.0016, 0.0014); TH.add(SX.rail1); SX.rail1.visible = false;          // 两人抬着的最后一根轨
      SX.paxA = [0, 1, 2].map((i) => rwPerson(0.04, { skin: SKN[i], top: [0x8a5a6a, 0x4a6a8a, 0xc89a4a][i], legs: 0x3a3e46, woman: i === 1, bob: i === 1 }));
      SX.crowd = [0, 1, 2, 3, 4, 5].map((i) => rwPerson(0.04, { skin: SKN[i % 4], top: [0x6a7a4a, 0xa85a4a, 0x4a5a7a, 0xd0b060, 0x7a5a8a, 0x5a8a8a][i], legs: 0x3a3e46, woman: i % 2 === 1, bob: i % 2 === 1 }));
      // 小镇比例的车：客车（机车 + 3 节）、三列货车（机车 + 2 节集装箱）、土路上一长串卡车
      SX.tB = rwTrain(['loco', 'coach', 'coach', 'coach'], 1, rwTrackB);
      SX.tF = [0, 1, 2].map((k) => rwTrain(['loco', 'cont', 'cont'], 1, rwTrackB, 0.004, [[], [[0x3a6a9a, 0xb4502e][k % 2], 0x4f7a4a], [0xc89a3a, [0x8a3a3a, 0x3a6a9a, 0x5a5a5e][k]]]));
      SX.lorB = []; const lc = [0x3f6a8a, 0x8a5a2a, 0x5a7a4a, 0xb0904a, 0x7a4a4a, 0x4a5a6a, 0x9a6a3a, 0x5a6a3a, 0x6a4a6a]; for (let i = 0; i < 9; i++) { const c = rwCar('lorry', 0.85, [lc[i]]); c.userData.x0 = -0.62 + i * 0.138; c.userData.ph = i * 1.3; c.userData.k = 1; SX.lorB.push(c); }
      SX.lorFood = SX.lorB.map((c) => c.userData.mesh);
      SX.clipB = [new THREE.Plane(), new THREE.Plane()]; for (const c of [...SX.tB.cars, ...SX.tF.flatMap((T) => T.cars), ...SX.lorB]) c.userData.mesh.material.clippingPlanes = SX.clipB;
      // 小镇的人
      SX.gov = rwPerson(HP, { skin: SKN[0], top: 0xf2f0ea, legs: 0x2a2e3a, tie: 0x2a4a8a, curl: true });          // 政府职员：白衬衫、领带
      SX.biz = rwPerson(HP * 1.02, { skin: SKN[2], top: 0xe8e4dc, legs: 0x2e3036, jacket: 0x2e3036, sleeve: 0x2e3036, tie: 0x8a2a2a, curl: true });          // 商人：深色西装
      SX.case = new THREE.Group(); rwBox(SX.case, rwInk(M(0x4a3020, 0.6)), 0, 0, 0, 0.022, 0.016, 0.006); rwBox(SX.case, rwInk(M(0x2a1a10, 0.6)), 0, 0.009, 0, 0.008, 0.003, 0.002); rwHold(SX.case, SX.biz.hand[0], 0, -0.03, 0); rwPick(SX.case);          // 公文包
      SX.partner = rwPerson(HP * 0.98, { skin: SKN[3], top: 0xd8d4c8, legs: 0x4a4a52, jacket: 0x6a6a72, sleeve: 0x6a6a72, curl: true });
      SX.mgr = rwPerson(HP * 0.96, { woman: true, skin: SKN[1], top: 0xf2ece0, legs: 0x3a3e46, apron: 0x2f7a4a, wrap: 0x8a3a3a });          // 超市经理：绿围裙
      SX.cnF = rwPerson(HP, { skin: SKC, top: 0x2a4a7a, legs: 0x2a3a5a, helmet: 0xf4f2ec, vest: 0xe86a2a });          // 中国朋友（铁路上的工程师）
      SX.tp = [rwPerson(HP * 0.97, { skin: SKN[3], top: 0x9a5a4a, legs: 0x3a3e46, curl: true }), rwPerson(HP * 0.94, { woman: true, skin: SKN[0], top: 0xc8a040, legs: 0x5a4a6a, wrap: 0x3a6a8a }), rwPerson(HP * 0.62, { skin: SKN[2], top: 0x4a7aa8, legs: 0x3a3e46, curl: true })];          // 镇上的人（最后一个是孩子）
      SX.fruit = new THREE.Group(); mesh(SPH, rwInk(M(0xe08a2a, 0.6)), SX.fruit).scale.setScalar(0.007); rwHold(SX.fruit, SX.tp[2].hand[1], 0, -0.012, 0.004); SX.fruit.visible = false;
      SX.cnW = [0, 1].map((i) => rwPerson(HP * (1 - i * 0.03), { skin: SKC, top: 0x2a4a7a, legs: 0x2a3a5a, helmet: 0xf4f2ec, vest: 0xe86a2a }));
      SX.keW = [0, 1].map((i) => rwPerson(HP * (0.99 - i * 0.02), { skin: SKN[i + 1], top: 0x5a5a4e, legs: 0x3a3e46, helmet: 0xf0c030, vest: 0xe86a2a }));
      // 光：沿线跑的一道光（新线直的，老线弯的）
      { const mk = (curve) => { const geo = new THREE.TubeGeometry(curve, 160, 0.0028, 6, false), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); rwOff(m); m.visible = false; TH.add(m); m.userData.n = geo.index.count; return m; };
        SWEEP.a = mk(new THREE.LineCurve3(rwV(XA0, YNEW + 0.003, NEWZ), rwV(XA1, YNEW + 0.003, NEWZ))); SWEEP.b = mk(rwCurve(OLDP, FLR + 0.004)); SWEEP.c = mk(new THREE.LineCurve3(rwV(-PORT, YB + 0.002, TZ), rwV(PORT, YB + 0.002, TZ))); }
      SX.sunPool = glowPool(0.25, 0xffc06a, 0); SX.sunPool.material.blending = THREE.NormalBlending; SX.sunPool.material.needsUpdate = true; SX.sunPool.position.set(0, FLR + 0.004, TZ); SX.sunPool.scale.set(2.4, 0.5, 1); TH.add(SX.sunPool); SX.sunPool.visible = false;          // 最后：火车停住的地方一片暖光
      // 颜色槽：bal = 新铁路、新火车；chopin = 过去的（老火车、土路上的车）；folk = 人
      BA.push(...SX.tNew.mats, ...SX.tB.mats); CH.push(...SX.lorA.map((c) => c.userData.mesh.material), ...SX.lorB.map((c) => c.userData.mesh.material)); FO.push(...[SX.gov, SX.biz, SX.mgr].flatMap((F) => F.mats));
      for (const o of [...PIECES.map((P) => P.g), SX.wash, ...SX.all.map((F) => F.root), ...[SX.tNew, SX.tOld, SX.tB, ...SX.tF].flatMap((T) => T.cars), ...SX.lorA, ...SX.lorB]) o.traverse((m) => { m.userData.noFrame = true; });          // 取景只看两个取景框
    };
    const ensurePaper = () => {};
    const rwReset = () => { Object.assign(SX, { lorBT: 0, lastRead: null, vz: null, sweepA: null, sweepB: null, sweepC: null, confetti: -1, lorAOn: 0, lorBOn: 0, lorBFade: null, ghostK: 0, ghostTo: 0, clockTo: 0, sunTo: 0, shuttle: null, rail1T: null }); };
    const rwPersonReset = (F) => { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; F.mv = null; F.walking = false; F.sxYaw = null; poseSet(F, {}); F.lookTo = 0; F.pk = {}; F.fixY = null; F.pointT = null; F.pointFn = null; F.lift = 0; };
    const rwTrainOff = (T) => { T.only = null; T.vis = false; T.run = null; T.v = 0; for (const c of T.cars) c.visible = false; };
    const sxReset = () => {          // 从头读：人和东西都收起来
      for (const F of SX.all) rwPersonReset(F);
      SX.pops.clear(); SX.movers.length = 0; SX.tw.clear(); rwReset(); SX.on = CUR; SX.prev = null; SX.fwd = false;
      for (const T of [SX.tNew, SX.tOld, SX.tB, ...SX.tF]) rwTrainOff(T); for (const c of [...SX.lorA, ...SX.lorB]) c.visible = false;
      for (const h of SX.houses) { h.old.visible = true; h.old.scale.setScalar(1); h.nu.visible = false; h.nu.scale.setScalar(0.001); }
      for (const cr of SX.crates) for (const b of cr.userData.fill) b.scale.setScalar(0.0001); SX.fill = 0; SX.fillTo = 0;
      for (const w of [SWEEP.a, SWEEP.b, SWEEP.c]) w.visible = false; SX.rail1.visible = false; SX.fruit.visible = false; SX.clockM.emissiveIntensity = 0; SX.sunPool.visible = false; SX.sunK = 0; SX.ghostK = 0; rwGhost(0);
    };
    const KEEP = { p2: ['A', 'newL'], p3: ['A', 'newL'], p4: ['B'] };          // 顺着往下读时，上一段的地先留着，等这一段的地铺开再收
    const STAY = { p2: [], p3: [], p4: [] };
    const sceneTo = (key) => {          // 换段：用不着的布景依次沉回去；人依次退场
      const pc = SX.pc, prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key; SX.fwd = fwd; SX.prev = prev;
      const keep = new Set((fwd ? KEEP[key] || [] : []).map((k) => pc[k])), stay = new Set((fwd ? STAY[key] || [] : []).map((k) => SX[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) rwOut(F, Math.min(0.6, 0.06 * n++)); else rwOut(F); } }
      if (!(fwd && key === 'p2')) for (const T of [SX.tNew, SX.tOld]) { if (T.vis) for (const c of T.cars) if (c.visible) rwHide(c, 0.1); T.run = null; T.vis = false; }
      if (!(fwd && key === 'p4')) { for (const T of [SX.tB, ...SX.tF]) { if (T.vis) for (const c of T.cars) if (c.visible) rwHide(c, 0.1); T.run = null; T.vis = false; } }
      for (const c of [...SX.lorA, ...SX.lorB]) if (c.visible) rwHide(c, 0.05);
      SX.lorAOn = 0; SX.lorBOn = 0; SX.shuttle = null; SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const rwFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = rwFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };          // 读到关键短语：它从它说的那个人、那样东西上升起来
    const rwStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const up = (P) => P.to > 0;
    const rwShowTrain = (T, s, d = 0) => { T.s = s; T.vis = true; T.run = null; rwPlace(T); for (const c of T.cars) { if (c.visible) { c.scale.setScalar(1); SX.tw.delete(c); } else { c.visible = true; rwShow(c, d); } } rwPlace(T); };
    const rwTrainAt = (T) => rwV(T.cars[0].position.x, T.cars[0].position.y + 0.04, T.cars[0].position.z);
    const rwTrainMid = (T) => { const a = T.cars[0].position, b = T.cars[T.cars.length - 1].position; return rwV((a.x + b.x) / 2, a.y + 0.05, (a.z + b.z) / 2); };
    const rwGhost = (k) => { for (const c of SX.tOld.cars) { const m = c.userData.mesh.material; if (!m.userData.g0) { m.userData.g0 = 1; m.transparent = true; } m.opacity = 1 - 0.55 * k; m.depthWrite = k < 0.05; m.color.setRGB(1 - 0.25 * k, 1 - 0.25 * k, 1 - 0.2 * k); } };          // 过去的影子：老火车变淡、变灰
    const rwSweep = (key, dur) => { SX['sweep' + key] = { t: 0, dur }; };
    // 镇上的人回到第 3 段开头的位置（直接跳到第 3、4 段时也用）
    const GOVP = [-0.2, -0.09], MGRP = [0.262, -0.085], TPP = [[-0.1, -0.078], [-0.145, -0.098], [-0.062, -0.068]], BIZP = [-0.02, -0.09], PARP = [0.022, -0.087];
    const rwTownPeople = (d = 0) => {
      rwPut(SX.gov, ...GOVP, [0.1, TZ], d); poseSet(SX.gov, {}); setFace(SX.gov, 'smile');
      rwPut(SX.mgr, ...MGRP, [0.37, -0.1], d + 0.15); poseSet(SX.mgr, {}); setFace(SX.mgr, 'neutral');
      SX.tp.forEach((F, i) => { rwPut(F, ...TPP[i], [0.0, TZ], d + 0.2 + 0.08 * i); poseSet(F, {}); setFace(F, 'smile'); });
    };

    const PX = {
      p1: {
        anchors: { bal: () => (SX.tNew.vis ? rwTrainMid(SX.tNew).add(rwV(0, 0.05, 0)) : rwV(0, 0.12, NEWZ)), folk: () => rwV(0, 0.15, 0), chopin: () => (SX.tOld.vis ? rwTrainMid(SX.tOld).add(rwV(0, 0.05, 0)) : rwV(0, 0.1, 0.12)) },
        beats: [
          { at: 0, run: () => { rwStart(); rwReset(); mood('gold', 1.4); rise(SX.pc.A, 0); rise(SX.pc.newL, 0.25);          // 开头就是课本那张图：草原上的新铁路，新火车停在蒙巴萨
              rwShowTrain(SX.tNew, SX.tNew.len + 0.004, 0.6); rwGhost(0);
              look('bal', () => rwTrainMid(SX.tNew), { ang: 0.5, I: 0.7 }); } },
          { at: 4, run: () => { rwSweep('A', 1.3); look('bal', () => rwV(0, YNEW, NEWZ), { ang: 1.2, I: 0.6 }); } },          // 480-kilometre：一道光沿着新线从蒙巴萨跑到内罗毕
          { at: 4, run: () => auto2('bal', '480-kilometre') },
          { at: 9, run: () => { SX.confetti = 0; rwRun(SX.tNew, SX.tNew.len + 0.2, 2.4, 0.2, 'in'); look('bal', () => rwTrainMid(SX.tNew), { ang: 0.45, I: 0.9 }); } },          // was opened：彩纸撒下来，新火车开出站
          { at: 8, run: () => auto2('bal', 'was opened') },
          { at: 10, run: () => { sink(SX.pc.newL, 0.05); for (const c of SX.tNew.cars) rwHide(c, 0.02); SX.tNew.vis = false; SX.tNew.run = null; look('chopin', () => rwV(0, 0.04, 0.1), { ang: 1.2, I: 0.5 }); } },          // Before then：回到通车以前，新铁路收下去
          { at: 15, run: () => { look('chopin', () => rwV(0, 0.04, 0.1), { ang: 1.3, I: 0.6 }); } },
          { at: 17, run: () => { look('chopin', () => rwV(-0.46, 0.06, -0.15), { ang: 0.4, I: 0.9 }); } },          // Mombasa, Kenya’s main port
          { at: 22, run: () => { look('chopin', () => rwV(0.49, 0.08, -0.16), { ang: 0.4, I: 0.9 }); } },          // Nairobi, Kenya’s capital
          { at: 26, run: () => { SX.lorAOn = 1; for (const c of SX.lorA) { c.visible = true; rwShow(c, 0.05 * SX.lorA.indexOf(c)); } look('chopin', () => rwV(0, 0.03, 0.16), { ang: 1.3, I: 0.7 }); } },          // rough roads：土路上的卡车、客车一颠一颠地开
          { at: 26, run: () => auto2('chopin', 'rough roads') },
          { at: 29, run: () => { look('chopin', () => rwV(0, 0.03, 0.05), { ang: 1.3, I: 0.7 }); } },
          { at: 30, run: () => auto2('chopin', 'an old railway line') },
          { at: 33, run: () => { rwSweep('B', 1.4); } },          // completed in 1901：一道光沿着老铁路从头走到尾
          { at: 36, run: () => { mood('gold', 0.8); rwShowTrain(SX.tOld, SX.tOld.len + 0.005, 0); rwRun(SX.tOld, SX.oldLen - 0.026, 6.0, 0.1, 'lin'); look('chopin', () => rwTrainMid(SX.tOld), { ang: 0.4, I: 0.9 }); } },          // The old trains were very slow：老火车从蒙巴萨慢慢开出来
          { at: 40, run: () => auto2('chopin', 'very slow') },
          { at: 42, run: () => { mood('rwDusk', 0.22); } },          // It took 10 hours：老火车一路慢慢开，天慢慢暗到傍晚
          { at: 44, run: () => auto2('chopin', '10 hours') },
          { at: 47, run: () => { look('chopin', () => rwV(0.45, 0.06, -0.05), { ang: 0.6, I: 0.8 }); } },
        ],
        tableau: Array(4).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => (SX.tNew.vis ? rwTrainMid(SX.tNew).add(rwV(0, 0.05, 0)) : rwV(0, 0.12, NEWZ)), folk: () => (SX.crowd[0].root.visible ? rwV(0, 0.12, NEWZ) : rwV(0.0, 0.1, NEWZ + 0.02)), chopin: () => rwV(0, 0.1, 0.12) },
        beats: [
          { at: 0, run: () => { rwStart(); rwReset(); mood('gold', 1.0); const fromP1 = SX.prev === 'p1' && SX.fwd && up(SX.pc.A);          // However：新铁路又回来了（中间一段还没接上）
              if (!fromP1) rise(SX.pc.A, 0); rise(SX.pc.newL, fromP1 ? 0.15 : 0.25); SX.lorAOn = 1; for (const c of SX.lorA) { if (!c.visible) { c.visible = true; rwShow(c, 0.2); } }
              rwShowTrain(SX.tNew, SX.tNew.len + 0.004, 0.4); for (const c of SX.tOld.cars) if (c.visible) rwHide(c, 0); SX.tOld.vis = false; SX.tOld.run = null;
              look('bal', () => rwV(-0.25, 0.06, NEWZ), { ang: 0.7, I: 0.7 }); } },
          { at: 4, run: () => { const x = (VIA[0] + VIA[1]) / 2; rwPut(SX.cnWa, x - 0.035, NEWZ + 0.03, [x, NEWZ], 0); rwPut(SX.keWa, x + 0.035, NEWZ + 0.03, [x, NEWZ], 0.1); setFace(SX.cnWa, 'focus'); setFace(SX.keWa, 'focus'); SX.cnWa.pointT = rwV(x - 0.01, YNEW, NEWZ); SX.keWa.pointT = rwV(x + 0.01, YNEW, NEWZ); poseSet(SX.cnWa, { point: 0.9 }); poseSet(SX.keWa, { point: 0.9 });          // built with China’s help：中国工程师和肯尼亚工人站在高架下面，一起指着修好的这一段
              look('folk', () => rwV(x, 0.05, NEWZ + 0.02), { ang: 0.35, I: 1.0 }); } },
          { at: 4, run: () => auto2('folk', 'built with China’s help') },
          { at: 8, run: () => { for (const F of [SX.cnWa, SX.keWa]) { poseSet(F, { wave: 0.6 }); setFace(F, 'smile'); } SX.ghostTo = 1; SX.ghostK = 1; rwGhost(1); rwShowTrain(SX.tOld, SX.tOld.len + 0.005, 0); rwRun(SX.tNew, XA1 - XA0 - 0.03, 3.3, 0, 'inout'); rwRun(SX.tOld, SX.oldLen - 0.026, 6.0, 0, 'lin'); look('bal', () => rwTrainMid(SX.tNew), { ang: 0.6, I: 0.9 }); } },          // has already cut：新旧两列车并排从蒙巴萨出发
          { at: 8, run: () => auto2('bal', 'has already cut') },
          { at: 19, run: () => { look('bal', () => rwV(0.2, 0.05, -0.02), { ang: 1.0, I: 0.8 }); } },          // to about five to six hours：新车已经到了，老车还在半路
          { at: 20, run: () => auto2('bal', 'five to six hours') },
          { at: 24, run: () => { SX.paxA.forEach((F, i) => { rwPut(F, XA1 - 0.05 - i * 0.025, NEWZ + 0.038, [XA1 - 0.02, NEWZ + 0.2], 0.1 * i); setFace(F, 'smile'); rwGo(F, [[XA1 - 0.13 - i * 0.03, NEWZ + 0.045]], 1.0, 0.2 + 0.1 * i, { face: CAMV }); }); look('folk', () => rwV(XA1 - 0.08, 0.04, NEWZ + 0.05), { ang: 0.35, I: 0.9 }); } },          // for passengers：乘客下车
          { at: 26, run: () => { for (const c of SX.tOld.cars) if (c.visible) rwHide(c, 0.05 * SX.tOld.cars.indexOf(c)); SX.tOld.vis = false; SX.tOld.run = null; } },          // Now：过去的影子淡去，只剩新铁路
          { at: 27, run: () => { SX.crowd.forEach((F, i) => { const end = i < 3 ? XA0 + 0.05 : XA1 - 0.18, x = end + (i % 3) * 0.028; rwPut(F, x, NEWZ + 0.042 + (i % 2) * 0.012, [x, NEWZ], 0.08 * i); setFace(F, 'smile'); }); look('folk', () => rwV(0, 0.06, NEWZ), { ang: 1.3, I: 0.6 }); } },          // more than two million people：两头的车站上都是人
          { at: 30, run: () => auto2('folk', 'two million people') },
          { at: 32, run: () => { SX.shuttle = { t: 0 }; SX.crowd.forEach((F, i) => { if (i >= 3) rwGo(F, [[F.root.position.x, NEWZ + 0.034]], 0.6, 0.05 * i, { then: (Q) => rwOut(Q) }); }); look('bal', () => rwTrainMid(SX.tNew), { ang: 0.6, I: 0.9 }); } },          // use it every year：人上车，新火车一趟接一趟地开
        ],
        tableau: Array(2).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => (SX.tB.vis ? rwTrainAt(SX.tB).add(rwV(0, 0.1, 0)) : rwV(0.1, 0.2, TZ)), folk: () => rwV(0.0, 0.2, 0.05), chopin: () => rwV(0, 0.15, RZ) },
        beats: [
          { at: 0, run: () => { rwStart(); rwReset(); mood('gold', 1.0); const fromP2 = SX.prev === 'p2' && SX.fwd && up(SX.pc.A);          // 镇上：铁路边的小镇，新火车停在站台边
              if (fromP2) { sink(SX.pc.A, 0.6); sink(SX.pc.newL, 0.55); for (const T of [SX.tNew, SX.tOld]) { for (const c of T.cars) rwHide(c, 0.0); T.vis = false; T.run = null; } for (const c of SX.lorA) rwHide(c, 0); SX.lorAOn = 0; }
              rise(SX.pc.B, fromP2 ? 0.5 : 0); rwShowTrain(SX.tB, 0, 0); SX.tB.only = null; rwRun(SX.tB, 0.75 + 0.26, 2.6, fromP2 ? 0.6 : 0.2, 'out'); rwTownPeople(fromP2 ? 0.9 : 0.4); look('folk', () => rwV(0, 0.06, 0.1), { ang: 1.2, I: 0.6 }); } },
          { at: 1, run: () => auto2('folk', 'Local Kenyans') },
          { at: 3, run: () => { SX.tp.forEach((F) => { setFace(F, 'joy'); rwTurn(F, F.root.position.x, TZ); }); setFace(SX.gov, 'joy'); setFace(SX.mgr, 'smile'); } },          // have benefited a lot：大家看着铁路、笑
          { at: 10, run: () => { const F = SX.gov; rwTurn(F, CAMV[0] - 0.3, CAMV[1]); poseSet(F, { talk: 0.7 }); setFace(F, 'smile'); look('folk', () => rwMid(SX.gov), { ang: 0.3, I: 1.0 }); } },          // A government worker said：政府职员转过来对我们说
          { at: 11, run: () => auto2('folk', 'a government worker') },
          { at: 17, run: () => { const F = SX.gov; F.pointT = toTH(SX.tB.cars[1], 0, 0.06, 0); poseSet(F, { point: 0.9 }); look('bal', () => rwTrainMid(SX.tB), { ang: 0.6, I: 0.8 }); } },          // with the new railway：指着火车
          { at: 21, run: () => { const F = SX.cnF; rwPut(F, 0.22, -0.17, CAMV, 0); poseSet(F, { wave: 1 }); setFace(F, 'smile'); poseSet(SX.gov, { wave: 0.8 }); rwTurn(SX.gov, 0.22, -0.17); look('folk', () => rwMid(SX.cnF), { ang: 0.3, I: 1.0 }); } },          // built by our Chinese friends：站台上一位中国工程师，挥手
          { at: 26, run: () => { SX.houses.forEach((h, i) => { SX.tw.set(h.old, { t: -0.25 * i / 0.35, out: true, s1: 1, s0: 1 }); h.nu.visible = true; SX.tw.set(h.nu, { t: (-0.25 * i - 0.3) / 0.45, out: false, s1: 1, s0: 0.001 }); }); poseSet(SX.gov, { talk: 0.6 }); rwTurn(SX.gov, CAMV[0] - 0.3, CAMV[1]); poseSet(SX.cnF, {}); look('folk', () => rwV(0.15, 0.08, -0.03), { ang: 0.6, I: 0.9 }); } },          // Many changes have taken place in the town：旧铁皮屋一座座换成新楼
          { at: 26, run: () => auto2('bal', 'Many changes') },
          { at: 41, run: () => { SX.tp.forEach((F) => { setFace(F, 'joy'); rwTurn(F, CAMV[0], CAMV[1]); }); poseSet(SX.tp[0], { cheer: 0.5 }); look('folk', () => rwCenter(SX.tp), { ang: 0.6, I: 0.9 }); } },          // the people who live here have become rich
          { at: 48, run: () => { const F = SX.biz; rwPut(F, -0.06, -0.17, [-0.06, 0.2], 0); poseSet(F, { hold: 0.5 }); setFace(F, 'smile'); rwGo(F, [[-0.04, -0.12], BIZP], 1.4, 0.3, { face: CAMV }); rwOut(SX.cnF, 0.2); poseSet(SX.gov, {}); setFace(SX.gov, 'smile'); look('folk', () => rwMid(SX.biz), { ang: 0.35, I: 1.0 }); } },          // A businessman said：商人提着公文包从车厢里下来，走到前面
          { at: 49, run: () => auto2('folk', 'a businessman') },
          { at: 54, run: () => { const F = SX.biz; F.pointT = toTH(SX.tB.cars[2], 0, 0.06, 0); poseSet(F, { point: 0.8 }); } },          // using the train
          { at: 59, run: () => { const F = SX.biz; poseSet(F, { talk: 0.6 }); setFace(F, 'smile'); rwTurn(F, CAMV[0], CAMV[1]); } },
          { at: 71, run: () => { const F = SX.biz; F.pointT = toTH(SX.station, 0, 0.066, 0.03); poseSet(F, { point: 0.8 }); rwTurn(F, -0.3, -0.09); SX.clockTo = 1; look('folk', () => toTH(SX.station, 0, 0.066, 0.03), { ang: 0.3, I: 0.9 }); } },          // get to places on time：车站上的钟
          { at: 78, run: () => auto2('bal', 'on time') },
          { at: 78, run: () => { const Q = SX.partner; rwPut(Q, 0.13, -0.07, [BIZP[0], BIZP[1]], 0); setFace(Q, 'smile'); rwGo(Q, [PARP], 0.8, 0.1, { face: BIZP }); } },
          { at: 81, run: () => { SX.clockTo = 0; const F = SX.biz, Q = SX.partner; rwTurn(F, PARP[0], PARP[1]); const m = rwV((BIZP[0] + PARP[0]) / 2, FLR + 0.048, (BIZP[1] + PARP[1]) / 2 + 0.008); F.pointT = m; Q.pointT = m; poseSet(F, { point: 1 }); poseSet(Q, { point: 1 }); setFace(F, 'joy'); setFace(Q, 'joy'); look('folk', () => m.clone().setY(0.06), { ang: 0.35, I: 1.0 }); } },          // make business deals with ease：握手
          { at: 86, run: () => { rwRun(SX.tB, SX.tB.s + 1.45, 2.2, 0, 'in'); poseSet(SX.biz, {}); poseSet(SX.partner, {}); rwTurn(SX.mgr, CAMV[0], CAMV[1]); look('bal', () => rwTrainAt(SX.tB), { ang: 0.6, I: 0.7 }); } },          // The railway has also made the transport of food easier：客车开走
          { at: 96, run: () => { const F = SX.mgr; rwTurn(F, CAMV[0], CAMV[1]); poseSet(F, { talk: 0.7 }); setFace(F, 'smile'); SX.lorBOn = 1; SX.lorB.forEach((c, i) => { c.userData.k = 1; }); look('chopin', () => rwV(0, 0.06, RZ), { ang: 1.3, I: 0.8 }); } },          // It used to take hundreds of lorries：后面的土路上，卡车一辆接一辆，看不到头
          { at: 100, run: () => auto2('chopin', 'hundreds of lorries') },
          { at: 110, run: () => { SX.lorBFade = { t: 0 }; } },          // but now：卡车一辆辆淡下去
          { at: 113, run: () => { SX.tF.forEach((T, k) => { T.s = 0; T.vis = true; rwRun(T, 2.3, 2.6, 0.95 * k, 'lin'); }); look('bal', () => rwV(0, 0.08, TZ), { ang: 1.3, I: 0.8 }); } },          // it takes only two or three trains：两三列货车开过去
          { at: 114, run: () => auto2('bal', 'only two or three trains') },
          { at: 119, run: () => { const F = SX.mgr; F.pointT = toTH(SX.superG, 0, 0.03, 0.05); poseSet(F, { point: 0.7 }); look('folk', () => rwMid(SX.mgr), { ang: 0.3, I: 1.0 }); } },          // said a supermarket manager
          { at: 121, run: () => auto2('folk', 'a supermarket manager') },
          { at: 123, run: () => { SX.fillTo = 1; look('chopin', () => toTH(SX.superG, 0, 0.03, 0.05), { ang: 0.3, I: 1.0 }); } },          // As a result：筐里装满新鲜的蔬果
          { at: 126, run: () => { SX.tp.forEach((F, i) => { const p = [[0.258, -0.048], [0.205, -0.05], [0.23, -0.072]][i]; rwGo(F, [p], 1.4, 0.1 * i, { face: [0.34, -0.07] }); setFace(F, 'joy'); }); rwTurn(SX.mgr, 0.34, -0.07); poseSet(SX.mgr, {}); } },          // people now have more fresh food
          { at: 129, run: () => auto2('chopin', 'more fresh food') },
          { at: 132, run: () => { const K = SX.tp[2]; SX.fruit.visible = true; rwTurn(K, CAMV[0], CAMV[1]); poseSet(K, { think: 1 }); setFace(K, 'joy'); look('folk', () => rwMid(SX.tp[2]), { ang: 0.3, I: 1.0 }); } },          // to eat：孩子咬了一口
        ],
        tableau: Array(9).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => (SX.tB.vis ? rwTrainAt(SX.tB).add(rwV(0, 0.1, 0)) : rwV(0, 0.2, TZ)), folk: () => rwV(0, 0.2, TZ), chopin: () => rwV(0, 0.15, RZ) },
        beats: [
          { at: 0, run: () => { rwStart(); rwReset(); mood('gold', 1.0); const fromP3 = SX.prev === 'p3' && SX.fwd && up(SX.pc.B);          // Although China and Kenya are far away from each other：中国工人在左头铁轨那一边，肯尼亚工人在右头站台上
              if (!fromP3) rise(SX.pc.B, 0); else for (const T of [SX.tB, ...SX.tF]) rwTrainOff(T);
              for (const h of SX.houses) { h.old.visible = false; h.nu.visible = true; h.nu.scale.setScalar(1); SX.tw.delete(h.nu); } SX.fill = SX.fillTo = 1;
              SX.cnW.forEach((F, i) => { rwPut(F, -0.3 + i * 0.045, -0.288, [0, -0.288], 0.3 + 0.1 * i); setFace(F, 'neutral'); });
              SX.keW.forEach((F, i) => { rwPut(F, 0.27 - i * 0.045, -0.17, [0, -0.17], 0.4 + 0.1 * i); setFace(F, 'neutral'); });
              look('folk', () => rwV(0, 0.06, TZ), { ang: 1.3, I: 0.6 }); } },
          { at: 1, run: () => { SX.cnW.forEach((F) => { poseSet(F, { wave: 0.6 }); setFace(F, 'smile'); }); look('folk', () => rwCenter(SX.cnW), { ang: 0.35, I: 1.0 }); } },          // China
          { at: 3, run: () => { SX.cnW.forEach((F) => poseSet(F, {})); SX.keW.forEach((F) => { poseSet(F, { wave: 0.6 }); setFace(F, 'smile'); }); look('folk', () => rwCenter(SX.keW), { ang: 0.35, I: 1.0 }); } },          // Kenya
          { at: 5, run: () => { SX.keW.forEach((F) => poseSet(F, {})); look('folk', () => rwV(-0.06, 0.06, TZ), { ang: 1.4, I: 0.6 }); } },          // far away from each other
          { at: 5, run: () => auto2('folk', 'far away from each other') },
          { at: 11, run: () => { rwSweep('C', 1.2); look('bal', () => rwV(0, 0.03, TZ), { ang: 1.3, I: 0.7 }); } },          // the railway shows：一道光沿着铁轨跑过去
          { at: 16, run: () => { SX.cnW.forEach((F, i) => { rwGo(F, [[-0.205 + i * 0.045, -0.288]], 1.1, 0.08 * i, { face: [-0.205 + i * 0.045, -0.17] }); setFace(F, 'smile'); }); SX.keW.forEach((F, i) => { rwGo(F, [[-0.235 + i * 0.045, -0.17]], 1.1, 0.08 * i, { face: [-0.235 + i * 0.045, -0.288] }); setFace(F, 'smile'); }); } },          // can work together：两边的人都走到中间，隔着铁轨面对面
          { at: 17, run: () => auto2('folk', 'work together') },
          { at: 18, run: () => { SX.tB.only = 2; rwShowTrain(SX.tB, 0.0, 0); rwRun(SX.tB, 0.75 + 0.33, 1.9, 0, 'out'); look('bal', () => rwTrainAt(SX.tB), { ang: 0.8, I: 0.9 }); } },          // to build a better world：火车从隧道里开出来，从两国工人中间开过，停住
          { at: 20, run: () => auto2('bal', 'build a better world') },
          { at: 21, run: () => { SX.sunTo = 1; mood('gold', 0.6); for (const F of [...SX.cnW, ...SX.keW]) { setFace(F, 'joy'); poseSet(F, { wave: 0.5 }); } } },
        ],
        tableau: Array(1).fill(() => {}),
      },
    };
    const LESSON_VIZ = (name) => { SX.vz = name || null; };
    const rwTickPerson = (F, t, dt) => {
      if (F.sxYaw != null) { const dd = Math.atan2(Math.sin(F.sxYaw - F.root.rotation.y), Math.cos(F.sxYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 4); if (Math.abs(dd) < 0.002) F.sxYaw = null; }
      if (F.pointFn) F.pointT = F.pointFn();
      if (!F.walking) F.baseY = F.fixY != null ? F.fixY : rwH(F.root.position.x, F.root.position.z);
      poseTick(F, t, dt, 5);
    };
    const EASE = { lin: (k) => k, in: (k) => k * k, out: (k) => 1 - (1 - k) * (1 - k), inout: (k) => ease(k) };
    const CONF = [0xe23a3a, 0xf2c23a, 0x3a9a5a, 0xffffff, 0x2a6ac8].map((h) => new THREE.Color(h));
    const sxUpdate = (t, dt, dtR) => {
      // 跟随朗读的时间差：低帧率或倍速时，过程也在同一个词结束
      if (S.mode === 'play' || S.mode === 'freeze') { const pos = S.mode === 'play' ? tNow() : S.readPos; dt = Math.max(0, pos - (SX.lastRead ?? pos)); SX.lastRead = pos; }
      { let k = 0; for (const q of SX.grounds) k = Math.max(k, q.P.t); SX.wash.material.opacity = 0.55 * clamp01(k * 1.5); SX.wash.visible = k > 0.002; }
      for (const F of SX.pops) { const p = F.sxPop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.sxPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(clamp01(k)))); if (k >= 1) { F.sxPop = null; SX.pops.delete(F); } } }
      for (const [o, w] of SX.tw) { w.t += dtR / (w.out ? 0.35 : 0.45); if (w.t < 0) continue; const k = clamp01(w.t); if (w.out) { o.scale.setScalar(Math.max(0.001, w.s0 * (1 - ease(k)))); if (k >= 1) { o.visible = false; o.scale.setScalar(1); SX.tw.delete(o); } } else { o.scale.setScalar(Math.max(0.001, w.s1 * back(k))); if (k >= 1) { o.scale.setScalar(w.s1); SX.tw.delete(o); } } }
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); F.walking = false; continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = k < 1 ? k * (0.85 + 0.15 * k) : 1, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        F.walking = k < 1; F.root.position.x = x; F.root.position.z = z; F.baseY = F.fixY != null ? F.fixY : rwH(x, z);
        if (F.walking) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.sxYaw = null; } walkLegs(F, t * 8, 0.8); }
        if (k >= 1) { F.mv = null; F.walking = false; SX.movers.splice(i, 1); walkLegs(F, 0, 0); if (w.face) rwTurn(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      for (const F of SX.all) if (F.root.visible && !F.walking) rwTickPerson(F, t, dt);
      // ── 火车：沿着线跑（跟着朗读的钟）
      for (const T of [SX.tNew, SX.tOld, SX.tB, ...SX.tF]) { if (!T.vis) continue;
        if (T.run) { const r = T.run; r.t += dt / r.dur; if (r.t >= 0) { const k = clamp01(r.t); T.s = r.a + (r.b - r.a) * EASE[r.ease](k); if (k >= 1) T.run = null; } }
        if (T === SX.tNew && SX.shuttle) { const w = SX.shuttle; w.t += dt; const L0 = SX.tNew.len + 0.004, L1 = XA1 - XA0 - 0.03, per = 1.2, ph = w.t / per, n = Math.floor(ph), f = ease(ph - n); T.s = n % 2 === 0 ? L1 + (L0 - L1) * f : L0 + (L1 - L0) * f; if (w.t > per * 2) { SX.shuttle = null; T.s = L1; } }
        rwPlace(T); }
      { const k0 = SX.ghostK; SX.ghostK = damp(k0, SX.ghostTo, 2, dtR); if (Math.abs(SX.ghostK - k0) > 0.002) rwGhost(SX.ghostK); }
      // ── 土路上的车：一颠一颠（地图比例）；小镇后面一长串卡车（看不到头）
      if (SX.lorAOn) for (const c of SX.lorA) { if (!c.visible) continue; c.userData.s = (c.userData.s + dt * 0.022) % 1; const u = c.userData.s, p = SX.roadCurve.getPointAt(u), tg = SX.roadCurve.getTangentAt(u); c.position.set(p.x, p.y + 0.0012 * Math.abs(Math.sin(t * 9 + c.userData.ph)), p.z); c.rotation.set(0, Math.atan2(-tg.z, tg.x), 0.05 * Math.sin(t * 7 + c.userData.ph)); }
      if (SX.lorBOn) { const fd = SX.lorBFade; if (fd) fd.t += dt; SX.lorBT += dt * 0.05;
        for (const c of SX.lorB) { const x = ((c.userData.x0 + SX.lorBT + 0.69) % 1.38 + 1.38) % 1.38 - 0.69, q = rwRoadB(x); const k = fd ? 1 - clamp01((fd.t - (0.4 - x) * 0.9) / 0.45) : 1; c.userData.k = k;
          c.visible = k > 0.01 && rwClipVis(c, x, PORT); if (!c.visible) continue; c.position.set(q.x, q.y + 0.0015 * Math.abs(Math.sin(t * 8 + c.userData.ph)) - 0.006 * (1 - k), q.z); c.rotation.set(0, 0, 0.03 * Math.sin(t * 6 + c.userData.ph)); c.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * k)); }
        if (fd && fd.t > 1.8) { SX.lorBOn = 0; for (const c of SX.lorB) c.visible = false; } }
      if (SX.clipB) { TH.updateMatrixWorld(); SX.clipB[0].set(rwV(-1, 0, 0), PORT).applyMatrix4(TH.matrixWorld); SX.clipB[1].set(rwV(1, 0, 0), PORT).applyMatrix4(TH.matrixWorld); }
      // ── 一道光沿着线跑
      for (const [k, m] of [['A', SWEEP.a], ['B', SWEEP.b], ['C', SWEEP.c]]) { const w = SX['sweep' + k]; if (!w) { m.visible = false; continue; } w.t += dt; const u = clamp01(w.t / w.dur); m.visible = true; m.geometry.setDrawRange(0, Math.floor(m.userData.n * ease(u) / 6) * 6); m.material.opacity = 0.9 * (w.t < w.dur ? 1 : Math.max(0, 1 - (w.t - w.dur) / 0.8)); if (w.t > w.dur + 0.8) SX['sweep' + k] = null; }
      // ── 2017 年通车：彩纸
      if (SX.confetti >= 0) { SX.confetti += dt; if (!FF && SX.confetti < 1.8 && SX.tNew.vis) { const p = SX.tNew.cars[0].position; for (let i = 0; i < 3; i++) emit(rwV(p.x - 0.08 + Math.random() * 0.16, p.y + 0.09, p.z + (Math.random() - 0.5) * 0.08), CONF[Math.floor(Math.random() * 5)], 1, true); } if (SX.confetti > 1.8) SX.confetti = -1; }
      // ── 第 2 段：最后一根轨放上去
      if (SX.rail1T != null) { SX.rail1T += dt; const x = (VIA[0] + VIA[1]) / 2, k = clamp01(SX.rail1T / 1.6); SX.rail1.visible = k < 1; SX.rail1.position.set(x, YNEW + 0.012 * (1 - k) + 0.001, NEWZ + 0.03 * (1 - k)); if (k >= 1) SX.rail1T = null; }
      // ── 钟、筐、最后的暖光
      { const k = (SX.clockK = damp(SX.clockK ?? 0, SX.clockTo, 4, dtR)); SX.clockM.emissiveIntensity = 0.6 * k; }
      { const f0 = SX.fill; SX.fill = damp(f0, SX.fillTo, 2.2, dt); if (Math.abs(SX.fill - f0) > 0.0005 || (SX.fillTo && SX.crates[0].userData.fill[0].scale.x < 0.001)) SX.crates.forEach((cr, i) => { const k = clamp01(SX.fill * 1.6 - i * 0.12); for (const b of cr.userData.fill) b.scale.copy(b.userData.s0).multiplyScalar(Math.max(0.0001, k)); }); }
      { SX.sunK = damp(SX.sunK ?? 0, SX.sunTo ?? 0, 1.2, dtR); SX.sunPool.visible = SX.sunK > 0.01 && SX.pc.B.g.visible; SX.sunPool.material.opacity = 0.4 * SX.sunK; }
    };
    const LESSON_ENTS = () => {
      if (SX.entities) return SX.entities;
      const roots = (Fs) => Fs.map((F) => F.root);
      const entities = {          // 画面里能点、能亮的东西
        newRail: [SX.newRail], newTrain: SX.tNew.cars, oldRail: [SX.oldRail], oldTrain: SX.tOld.cars, road: [SX.roadA, ...SX.lorA], links: [SX.roadA, SX.oldRail], mom: [SX.port], nai: [SX.city], ends: [SX.port, SX.city],
        cnWa: [SX.cnWa.root], builders: roots([SX.cnWa, SX.keWa]), paxA: roots(SX.paxA), crowd: roots(SX.crowd),
        kenyans: roots([...SX.tp, SX.gov, SX.mgr]), railB: [SX.trackB, ...SX.tB.cars], trainB: SX.tB.cars, gov: [SX.gov.root], cnF: [SX.cnF.root], town: SX.houses.slice(0, 3).flatMap((h) => [h.old, h.nu]), tp: roots(SX.tp),
        biz: [SX.biz.root], clock: [SX.clock], deal: roots([SX.biz, SX.partner]), lorries: SX.lorB, lorryFood: SX.lorB, freight: [...SX.tF].reverse().flatMap((T) => T.cars), mgr: [SX.mgr.root], super: [SX.superG], food: SX.crates, eater: [SX.tp[2].root, SX.fruit],
        cnW: roots(SX.cnW), keW: roots(SX.keW), both: roots([...SX.cnW, ...SX.keW]),
      };
      for (const key of Object.keys(entities)) entities[key + 'Context'] = entities[key];
      SX.entities = entities;
      return entities;
    };
