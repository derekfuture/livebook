    // ── Dear Dr Know（七下 Unit 2 Section B 1b，Alice 写给 Dr Know 的信和回信）：情态动词由世界演出来。
    //   have to / must：非做不可，别的都得等它（早饭等着她先铺床，篮球靠在门边等她弹完琴）；can’t / mustn’t：被拦住（校门合上、手机关进柜子、朋友在门外她出不去）；
    //   can：被打开（回信转到 You can also think about the things you can do! 时，手机、沙发、门一样样亮起来，门打开，周末的户外铺开）。
    //   台上跟着信换地方：家（早上）→ 上学路上到校门 → 教室 → 家（放学后，书桌、钢琴、门边的篮球）→ 回信：家里书桌 → 教室 → 家 → 周末的户外 → 书桌上（圆规和直角尺画出一个圆、一个方：没有规矩，不成方圆）。
    //   两封信两种光：Alice 的信清冷的灰蓝，到 awful 暗下来；Dr Know 的回信暖光，because 的理由和规矩同时亮。强调色（橙）给这一刻被规矩管着、或被打开的那样东西。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe8742a;
    const SX = { pops: new Set(), all: [], glowM: new Set(), tintM: new Set(), pulses: [], padT: 0 };
    const arV = (x, y, z) => new V3(x, y, z);
    const arInk = (m) => { m.userData.inkFg = true; return m; };
    const arOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; }); return o; };
    const arL = (a, b, k) => a + (b - a) * k;
    const arSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const arRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const ARGY = 0.014;          // 各块地面平处的高度
    const ARWARM = new THREE.Color(0xffc477), ARACC = new THREE.Color(0xe8742a), ARTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const arMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(arV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), arV(sx, sy, sz));
    const arMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); uv.set(q.attributes.uv.array, o * 2); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
    };
    const ARVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const arGlowable = (m) => { m.emissive.copy(ARWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; SX.glowM.add(m); return m; };
    const arTintable = (m) => { m.userData.c0 = m.color.clone(); m.userData.tk = 0; m.userData.tkTo = 0; SX.tintM.add(m); return m; };
    const arProp = (parts, rough = 0.8, o = {}) => { const m = arGlowable(arInk(ARVC(rough, o.extra || {}))); if (o.tint) arTintable(m); const me = new THREE.Mesh(arMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = !!o.noFrame; return me; };
    const arEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(arMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 16, 12), SPH6 = new THREE.SphereGeometry(1, 8, 6), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), CYL6 = new THREE.CylinderGeometry(1, 1, 1, 6), CONE = new THREE.ConeGeometry(1, 1, 10);
    const bx = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [BOX, arMx(x, y, z, rx, ry, rz, w, h, d), c];
    const cy = (x, y, z, r, h, c, rx = 0, rz = 0, seg = CYL) => [seg, arMx(x, y, z, rx, 0, rz, r, h, r), c];
    // ── 地面：都从书页上隆起，一样大（换地方时新地面盖在旧地面上从中间铺开，铺满了旧的才收）
    const ARRX = 0.6, ARRZ = 0.39;
    const arTex = (base, draw, n = 512) => { const t = canvasTex(n, n, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw(x, w, h, arRand(base.length * 7 + w)); }, [1, 1]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const ARTEX = {
      wood: () => arTex('#c9ad88', (x, w, h, r) => { const PH = 48; for (let j = 0; j < h / PH; j++) { let px = -r() * 200; while (px < w) { const L = 140 + r() * 180, v = r() * 22 - 11; x.fillStyle = `rgb(${200 + v},${170 + v},${130 + v})`; x.fillRect(px + 2, j * PH + 2, L - 3, PH - 3); for (let k = 0; k < 5; k++) { x.strokeStyle = `rgba(120,88,58,${0.08 + r() * 0.08})`; x.lineWidth = 1.2; x.beginPath(); const yy = j * PH + 6 + r() * (PH - 12); x.moveTo(px + 4, yy); x.bezierCurveTo(px + L * 0.3, yy + (r() - 0.5) * 6, px + L * 0.6, yy + (r() - 0.5) * 6, px + L - 4, yy); x.stroke(); } px += L; } } }),          // 木地板，一条条错开
      street: () => arTex('#a8a6a0', (x, w, h, r) => { const T = 64; for (let j = 0; j < h / T; j++) for (let i = 0; i < w / T; i++) { const v = 176 + Math.floor(r() * 16); x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(i * T + 2, j * T + 2, T - 4, T - 4); } }),          // 人行道的方砖
      tile: () => arTex('#d8d6cf', (x, w, h, r) => { const T = 128; for (let j = 0; j < h / T; j++) for (let i = 0; i < w / T; i++) { const v = 222 + Math.floor(r() * 10); x.fillStyle = `rgb(${v},${v},${v - 4})`; x.fillRect(i * T + 2, j * T + 2, T - 4, T - 4); for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(120,120,110,${0.06 + r() * 0.08})`; x.fillRect(i * T + 4 + r() * (T - 8), j * T + 4 + r() * (T - 8), 2, 2); } } }),          // 教室的水磨石地砖
      grass: () => arTex('#a7b487', (x, w, h, r) => { for (let i = 0; i < 1400; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(118,140,88,0.55)' : 'rgba(196,204,160,0.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); } }),
    };
    const arGround = (seed, tex, k, extra = {}) => {
      const B = pageBase({ rx: ARRX, rz: ARRZ, h: () => ARGY, wob: 0.05, seed, rise: 0.14, mat: envM(0xffffff, 0.95, { map: tex, ...extra }), washOp: 0.45 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * k; uv[i * 2 + 1] = p.getZ(i) * k; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return B;
    };
    // 街道：近处一条柏油路（斑马线），后面一条人行道通到校门
    const arStreetGround = () => {
      const B = arGround(5, ARTEX.street(), 3.4, { vertexColors: true });
      const g = B.top.geometry, p = g.attributes.position, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i), road = arSS(0.13, 0.16, z), zebra = road * (Math.abs(x + 0.28) < 0.07 && Math.sin(z * 140) > 0.2 ? 1 : 0); const c = road ? arL(1, 0.4, road) : 1; col[i * 3] = c + zebra * 0.55; col[i * 3 + 1] = c + zebra * 0.55; col[i * 3 + 2] = c * (road ? 1.05 : 1) + zebra * 0.5; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return B;
    };
    // 书桌面（最后一段）：一整块木纹桌面，平放在书页上
    const arDeskTop = () => {
      const t = arTex('#b98d62', (x, w, h, r) => { for (let i = 0; i < 90; i++) { const y = r() * h; x.strokeStyle = `rgba(${96 + r() * 30},${62 + r() * 20},${36 + r() * 14},${0.16 + r() * 0.2})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 6 + (r() - 0.5) * 3); x.stroke(); } });
      t.repeat.set(2.2, 1.4);
      const g = new THREE.Group(), top = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.016, 0.62), envM(0xffffff, 0.7, { map: t })); top.position.y = 0.008; top.receiveShadow = true; top.raycast = () => {}; top.userData.noFrame = true; g.add(top); return g;
    };
    const arWrap = (inner, y = ARGY - 0.001) => { const o = new THREE.Group(); if (y != null) inner.position.y += y; o.add(inner); return o; };          // piece() 会把外层放回原点，里面这一层留着自己的位置
    // ── 人：七年级学生（蓝白校服），老师，两个朋友
    const arPerson = (o = {}) => {
      const H = o.H ?? 0.17, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; arGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe4bb98, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), sleeve = mk(o.sleeve ?? 0x3b5d9c, 0.8), pants = mk(o.pants ?? 0x2e4170, 0.8), shoe = mk(o.shoe ?? 0xf0eee8, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const P = body(H, { thigh: pants, shin: pants, foot: shoe, torso: top, upper: sleeve, fore: sleeve, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; P.kind = 'kid'; if (P.faceM) mats.push(P.faceM); P.uni = [top, sleeve, pants];
      const col = mesh(new THREE.TorusGeometry(0.026 * H, 0.007 * H, 6, 16), sleeve, P.spine, 0, 0.312 * H, 0.002 * H); col.rotation.x = Math.PI / 2;          // 校服的领子
      if (o.zip !== false) mesh(new THREE.BoxGeometry(0.006 * H, 0.2 * H, 0.004 * H), sleeve, P.spine, 0, 0.2 * H, 0.058 * H).rotation.x = -0.05;          // 拉链那一道
      hairCap(P, hair, o.long ? 1.07 : 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }          // 马尾
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }          // 齐耳短发
      if (o.long) { const b = mesh(new THREE.SphereGeometry(0.05 * H, 12, 10), hair, P.head, 0, -0.03 * H, -0.035 * H); b.scale.set(1.1, 1.5, 0.7); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.05 * H, 0.034 * H); f.scale.set(1.9, 0.5, 1.0); }          // 刘海
      if (o.glasses) { const gm = mk(0x2a2622, 0.4); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.012 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.02 * H, 0.008 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      if (o.cardigan) { for (const m of [P.spine]) { const c = mesh(torso(H, o.girl ? WOMAN : MAN), mk(o.cardigan, 0.85), m); c.scale.set(1.07, 1.0, 1.08); } }
      if (o.jacket) {          // 自己的彩色外套：罩在校服外面，到学校脱下来挂进柜子
        const jm = mk(o.jacket, 0.85); P.jacketM = jm; P.jacket = [];
        { const c = mesh(torso(H, WOMAN), jm, P.spine); c.scale.set(1.09, 0.99, 1.12); P.jacket.push(c); }
        for (let i = 0; i < 2; i++) { const u = mesh(limb(0.028 * H, 0.023 * H, 0.165 * H, 0.002 * H), jm, P.sh[i]); const f = mesh(limb(0.022 * H, 0.018 * H, 0.15 * H, 0.002 * H), jm, P.el[i]); P.jacket.push(u, f); }
        { const h = mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 6, 16), jm, P.spine, 0, 0.3 * H, -0.01 * H); h.rotation.x = Math.PI / 2 - 0.3; P.jacket.push(h); }          // 帽兜
      }
      P.uniMesh = []; P.root.traverse((m) => { if (m.isMesh && P.uni.includes(m.material)) P.uniMesh.push(m); });
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'neutral'); P.baseY = ARGY; P.seat = 0; SX.all.push(P); return P;
    };
    // ── 小东西：手机、篮球、信
    const arPhone = () => { const g = new THREE.Group(), cm = arTintable(arGlowable(arInk(M(0x3a3e48, 0.5)))), sm = M(0x1a2230, 0.3, { emissive: new THREE.Color(0x9fd0ff), emissiveIntensity: 0 }); sm.userData.inkFg = true;
      mesh(new THREE.BoxGeometry(0.014, 0.026, 0.003), cm, g); const s = mesh(new THREE.BoxGeometry(0.012, 0.022, 0.0008), sm, g, 0, 0, 0.0017); SX.phoneScr = sm; SX.phoneM = cm; g.visible = false; TH.add(g); return g; };
    const arBall = () => { const t = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#e27a32'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a2416'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); for (const cx of [w / 4, w * 3 / 4]) { x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, h); x.stroke(); } x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.12, h * 0.5, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(0, h / 2, w * 0.12, h * 0.5, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(w, h / 2, w * 0.12, h * 0.5, 0, 0, 7); x.stroke(); });
      const m = arGlowable(arInk(M(0xffffff, 0.75, { map: t }))); const g = new THREE.Group(), b = mesh(new THREE.SphereGeometry(0.016, 20, 14), m, g); b.raycast = THREE.Mesh.prototype.raycast; SX.ballM = m; g.visible = false; TH.add(g); return g; };
    const arPaperTex = (lines, seed) => canvasTex(256, 320, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); const r = arRand(seed); x.strokeStyle = 'rgba(70,80,110,0.55)'; x.lineWidth = 3; for (let i = 0; i < lines; i++) { const y = 36 + i * 24, L = (i === 0 ? 0.4 : 0.6 + r() * 0.28) * (w - 50); x.beginPath(); x.moveTo(26, y); for (let k = 0; k <= 14; k++) x.lineTo(26 + (k / 14) * L, y + Math.sin(k * 2.1 + i * 3 + r()) * 3); x.stroke(); } });
    // ── 家：一间剖开的小屋。左边是卧室（床靠后墙、窗在床上方、书桌靠左墙、墙上一张作息表），右边是客厅（早饭桌、钢琴、沙发、前门和门边的篮球、墙上的日历）
    const ARHW = 0.2, ARX0 = -0.42, ARX1 = 0.36, ARZB = -0.26;          // 墙高、左右墙、后墙
    const ARH = { bed: [-0.295, -0.19], desk: [-0.388, 0.07], seat: [-0.322, 0.07], table: [0.11, -0.12], piano: [0.325, -0.185], pseat: [0.268, -0.185], sofa: [0.11, 0.115], door: [ARX1, -0.035], ball: [0.318, 0.065], cal: [0.06, ARZB + 0.008], sched: [-0.125, ARZB + 0.008] };
    const arHomeWalls = () => {
      const g = new THREE.Group(), wall = 0xe9e4da, base = 0xb9ab98, T = 0.012, p = [];
      const wallZ = (x0, x1, z, holes = []) => { let x = x0; const cut = [...holes].sort((a, b) => a[0] - b[0]); for (const [a, b, y0, y1] of cut) { if (a > x) p.push(bx((x + a) / 2, ARHW / 2, z, a - x, ARHW, T, wall)); p.push(bx((a + b) / 2, y0 / 2, z, b - a, y0, T, wall)); p.push(bx((a + b) / 2, (y1 + ARHW) / 2, z, b - a, ARHW - y1, T, wall)); x = b; } if (x1 > x) p.push(bx((x + x1) / 2, ARHW / 2, z, x1 - x, ARHW, T, wall)); };
      const wallX = (z0, z1, x, holes = []) => { let z = z0; for (const [a, b, y0, y1] of holes) { if (a > z) p.push(bx(x, ARHW / 2, (z + a) / 2, T, ARHW, a - z, wall)); if (y0 > 0) p.push(bx(x, y0 / 2, (a + b) / 2, T, y0, b - a, wall)); p.push(bx(x, (y1 + ARHW) / 2, (a + b) / 2, T, ARHW - y1, b - a, wall)); z = b; } if (z1 > z) p.push(bx(x, ARHW / 2, (z + z1) / 2, T, ARHW, z1 - z, wall)); };
      wallZ(ARX0, ARX1, ARZB, [[-0.35, -0.22, 0.09, 0.172], [0.13, 0.22, 0.095, 0.168]]);          // 后墙：卧室的窗（在床上方）、客厅的窗
      wallX(ARZB, 0.14, ARX0);          // 左墙（书桌靠着它）
      wallX(ARZB, 0.14, ARX1, [[-0.085, 0.015, 0, 0.17]]);          // 右墙：前门
      p.push(bx(-0.04, ARHW / 2, (ARZB - 0.075) / 2 + 0.0, T, ARHW, -0.075 - ARZB, wall));          // 卧室和客厅之间的半截隔墙
      for (const [x0, x1, z] of [[ARX0, ARX1, ARZB + T / 2 + 0.002]]) p.push(bx((x0 + x1) / 2, 0.006, z, x1 - x0, 0.012, 0.003, base));          // 踢脚线
      const m = arEnv(p, 0.95); g.add(m);
      // 窗玻璃：早上清冷的天光，傍晚灰蓝，回信时暖起来（自发光，跟着这一刻的光变）
      const glassM = M(0xcfe0ee, 0.3, { emissive: new THREE.Color(0xcfe0ee), emissiveIntensity: 0.55 }); SX.glassM = glassM;
      for (const [x0, x1, y0, y1] of [[-0.35, -0.22, 0.09, 0.172], [0.13, 0.22, 0.095, 0.168]]) { const gl = mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), glassM, g, (x0 + x1) / 2, (y0 + y1) / 2, ARZB - 0.002); gl.castShadow = false; SX.bedWin ??= gl; const fr = arEnv([bx((x0 + x1) / 2, y0 - 0.003, ARZB + 0.004, x1 - x0 + 0.012, 0.006, 0.014, 0xd8d0c2), bx((x0 + x1) / 2, (y0 + y1) / 2, ARZB + 0.002, 0.004, y1 - y0, 0.004, 0xbdb3a4)]); g.add(fr); }
      // 前门：门扇绕门轴转（回信那段 can 时打开）
      const hinge = (SX.doorJ = joint(g, ARX1, 0, -0.085)); const dm = arGlowable(arInk(M(0x8a6a4c, 0.7))); SX.doorM = dm;
      const leaf = mesh(new THREE.BoxGeometry(0.008, 0.168, 0.098), dm, hinge, 0, 0.085, 0.05); mesh(new THREE.SphereGeometry(0.004, 8, 6), arInk(M(0xd2b36a, 0.4)), hinge, -0.007, 0.085, 0.088); SX.doorLeaf = leaf;
      // 墙上的作息表（她的规矩一条条写在上面）和日历
      { const sh = new THREE.Group(); sh.position.set(ARH.sched[0], 0.105, ARH.sched[1]); g.add(sh); const paper = arTintable(arGlowable(arInk(M(0xf4efe2, 0.9)))); SX.schedM = paper;
        mesh(new THREE.BoxGeometry(0.058, 0.082, 0.002), paper, sh, 0, 0.041, 0); mesh(new THREE.BoxGeometry(0.03, 0.006, 0.003), arInk(M(0x6a5a48, 0.7)), sh, 0, 0.084, 0.001);
        SX.schedRows = []; const rm = arInk(M(0x5a6680, 0.8)); for (let i = 0; i < 9; i++) { const r = mesh(new THREE.BoxGeometry(0.036 + (i % 3) * 0.004, 0.0028, 0.0016), rm, sh, 0.002, 0.072 - i * 0.0074, 0.0016); r.scale.x = 0.001; r.userData.on = 0; SX.schedRows.push(r); } SX.sched = sh; }
      { const cg = new THREE.Group(); cg.position.set(ARH.cal[0], 0.098, ARH.cal[1]); g.add(cg); const pm = arInk(M(0xf6f3ec, 0.9)); mesh(new THREE.BoxGeometry(0.06, 0.07, 0.002), pm, cg, 0, 0, 0); mesh(new THREE.BoxGeometry(0.06, 0.014, 0.0026), arInk(M(0x6b7c96, 0.7)), cg, 0, 0.029, 0.0004);
        SX.calDays = []; const dm2 = arInk(M(0xb9b4aa, 0.8)); for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const m = arTintable(arGlowable(arInk(M(c >= 5 ? 0xc9a99a : 0xb9b4aa, 0.8)))); const d = mesh(new THREE.BoxGeometry(0.0062, 0.0062, 0.0016), m, cg, -0.0234 + c * 0.0078, 0.014 - r * 0.0105, 0.0016); SX.calDays.push({ m, c }); }
        SX.cal = cg; }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } });
      return arWrap(g);
    };
    const arBed = () => {
      const g = new THREE.Group(), [bx0, bz0] = ARH.bed, L = 0.21, W = 0.13;
      g.add(arProp([bx(0, 0.016, 0, L, 0.02, W, 0x8c6c4e), bx(-L / 2 + 0.004, 0.04, 0, 0.008, 0.06, W, 0x7a5c40), bx(0, 0.031, 0, L - 0.012, 0.014, W - 0.01, 0xf0eee6), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => bx(sx * (L / 2 - 0.008), 0.005, sz * (W / 2 - 0.008), 0.01, 0.01, 0.01, 0x6e5238))], 0.85));
      const pm = arInk(M(0xf6f4ee, 0.9)); const pil = (SX.pillow = mesh(new THREE.SphereGeometry(1, 14, 8), pm, g, -L / 2 + 0.03, 0.043, 0.01)); pil.scale.set(0.018, 0.008, 0.04); pil.rotation.y = 0.5;
      const bm = arTintable(arGlowable(arInk(M(0x8ea0b8, 0.85)))); SX.blanketM = bm;          // 被子：揉成一团 → 铺平
      const bl = (SX.blanket = new THREE.Group()); g.add(bl); bl.position.set(0.03, 0.038, 0);
      SX.blkFlat = mesh(new THREE.BoxGeometry(0.15, 0.008, W - 0.004), bm, bl, 0, 0, 0); SX.blkHeap = [];
      for (const [x, z, s, r] of [[-0.01, -0.02, 0.04, 0.3], [0.03, 0.025, 0.035, 1.2], [0.05, -0.03, 0.03, 2.2], [-0.03, 0.03, 0.03, 0.7]]) { const h = mesh(new THREE.SphereGeometry(1, 12, 8), bm, bl, x, 0.008, z); h.scale.set(s, s * 0.45, s * 0.8); h.rotation.y = r; SX.blkHeap.push(h); }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; } }); g.position.set(bx0, ARGY - 0.002, bz0); return arWrap(g, null);
    };
    const arDesk = () => {
      const g = new THREE.Group(), D = 0.064, W = 0.13, Ht = 0.078;          // 书桌靠左墙，桌面朝右；椅子在桌子右边
      g.add(arProp([bx(0, Ht, 0, D, 0.006, W, 0xa98262), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => bx(sx * (D / 2 - 0.005), Ht / 2, sz * (W / 2 - 0.005), 0.006, Ht, 0.006, 0x8a6a4e)), bx(-0.004, Ht - 0.012, -0.042, D - 0.012, 0.016, 0.04, 0x9c7858),
        bx(0.066, 0.046, 0, 0.044, 0.005, 0.044, 0x6f8296), bx(0.087, 0.075, 0, 0.005, 0.06, 0.044, 0x6f8296), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => bx(0.066 + sx * 0.018, 0.022, sz * 0.018, 0.004, 0.044, 0.004, 0x55606e))], 0.8));
      // 台灯
      g.add(arProp([cy(-0.012, Ht + 0.004, -0.05, 0.01, 0.004, 0x4b5462), cy(-0.012, Ht + 0.03, -0.05, 0.0018, 0.05, 0x4b5462), [CONE, arMx(-0.004, Ht + 0.054, -0.05, 0, 0, -1.0, 0.011, 0.016, 0.011), 0x4b5462]], 0.6));
      SX.lampPool = glowPool(0.08, 0xffcf8a, 0.55); SX.lampPool.position.set(0, Ht + 0.0045, -0.02); SX.lampPool.material.opacity = 0; g.add(SX.lampPool);
      // 作业本（会翻开、写字、合上），地球仪，桌角的手机位置
      const hw = (SX.hw = new THREE.Group()); hw.position.set(0.004, Ht + 0.0035, 0.008); g.add(hw); const hm = arTintable(arGlowable(arInk(M(0xf4f0e4, 0.9, { map: arPaperTex(8, 3) })))); SX.hwM = hm;
      SX.hwPage = mesh(new THREE.BoxGeometry(0.036, 0.0016, 0.05), hm, hw, 0, 0, 0); SX.hwCover = joint(hw, 0, 0.001, -0.025); const cv = mesh(new THREE.BoxGeometry(0.036, 0.0018, 0.05), arTintable(arGlowable(arInk(M(0x4f78a8, 0.8)))), SX.hwCover, 0, 0, 0.025); SX.hwCoverM = cv.material;
      SX.hwCover.rotation.x = -2.9;          // 封面翻在后面（本子开着）
      SX.stack = []; for (let i = 0; i < 6; i++) { const m = arInk(M([0x8a6f9a, 0xb26e5a, 0x5b8a7a, 0x9a8a5a, 0x6a7aa0, 0xa06a7a][i], 0.8)); const b = mesh(new THREE.BoxGeometry(0.034 + (i % 2) * 0.004, 0.008, 0.046), m, g, -0.006 + (i % 2) * 0.003, Ht + 0.007 + i * 0.0085, -0.034 + (i % 3) * 0.002); b.rotation.y = (i % 2 ? 0.12 : -0.08); b.scale.setScalar(0.001); b.visible = false; SX.stack.push(b); }          // awful：作业、琴谱一本本摞起来
      { const gg = (SX.globe = joint(g, -0.008, Ht + 0.003, 0.05)); const gm = arGlowable(arInk(M(0xffffff, 0.6, { map: arGlobeTex() }))); SX.globeM = gm; mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.004, 12), arInk(M(0x6a5a48, 0.6)), gg, 0, 0.002, 0); mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.012, 6), arInk(M(0x6a5a48, 0.6)), gg, 0, 0.009, 0); SX.globeSph = mesh(new THREE.SphereGeometry(0.0115, 20, 14), gm, gg, 0, 0.026, 0); SX.globeSph.rotation.z = 0.4; }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; } }); g.position.set(ARH.desk[0], ARGY - 0.002, ARH.desk[1]); return arWrap(g, null);
    };
    const arGlobeTex = () => canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#6f97b8'; x.fillRect(0, 0, w, h); const r = arRand(7); x.fillStyle = '#c9b98a'; for (const [cx, cy0, rx, ry] of [[40, 40, 26, 22], [64, 84, 14, 26], [128, 44, 34, 18], [150, 70, 18, 22], [206, 52, 26, 16], [214, 96, 16, 10]]) { x.beginPath(); for (let a = 0; a < 6.3; a += 0.3) { const k = 0.8 + r() * 0.35; x.lineTo(cx + Math.cos(a) * rx * k, cy0 + Math.sin(a) * ry * k); } x.fill(); } });
    const arDining = () => {
      const g = new THREE.Group(), Ht = 0.075, W = 0.1, D = 0.07;
      g.add(arProp([bx(0, Ht, 0, W, 0.006, D, 0xb08e6c), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => bx(sx * (W / 2 - 0.006), Ht / 2, sz * (D / 2 - 0.006), 0.006, Ht, 0.006, 0x8a6a4e)), cy(-0.01, 0.022, 0.06, 0.014, 0.044, 0x8a6a4e)], 0.8));
      // 早饭：一碗粥、一杯牛奶、一盘包子（冒着热气，等着她）
      const fm = arTintable(arGlowable(arInk(ARVC(0.6)))); SX.bfM = fm;
      const food = new THREE.Mesh(arMerge([[lathe([[0.001, 0], [0.012, 0.002], [0.016, 0.012], [0.017, 0.014]], 16), arMx(-0.025, Ht + 0.003, 0.01), 0xf2efe8], cy(-0.025, Ht + 0.014, 0.01, 0.0145, 0.002, 0xe8dcc0), cy(0.008, Ht + 0.003, 0.014, 0.018, 0.003, 0xf2efe8), [SPH, arMx(0.002, Ht + 0.009, 0.01, 0, 0, 0, 0.007, 0.006, 0.007), 0xf6f0e2], [SPH, arMx(0.014, Ht + 0.009, 0.018, 0, 0, 0, 0.007, 0.006, 0.007), 0xf6f0e2], [SPH, arMx(0.012, Ht + 0.009, 0.004, 0, 0, 0, 0.007, 0.006, 0.007), 0xf6f0e2],
        cy(0.034, Ht + 0.014, -0.012, 0.007, 0.022, 0xf4f4f0), cy(0.034, Ht + 0.023, -0.012, 0.0062, 0.002, 0xfafaf6)]), fm); food.castShadow = true; food.raycast = () => {}; g.add(food); SX.food = food;
      SX.steam = []; for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); s.raycast = () => {}; s.userData.noFrame = true; s.userData.noOutline = true; s.userData.ph = i / 3; g.add(s); SX.steam.push(s); }
      g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); g.position.set(ARH.table[0], ARGY - 0.002, ARH.table[1]); return arWrap(g, null);
    };
    const arPiano = () => {
      const g = new THREE.Group();          // 立式钢琴靠右墙，琴键朝左
      const pm = arTintable(arGlowable(arInk(ARVC(0.4)))); SX.pianoM = pm;
      const m = new THREE.Mesh(arMerge([bx(0.01, 0.065, 0, 0.05, 0.13, 0.15, 0x2c2a2e), bx(-0.026, 0.078, 0, 0.03, 0.008, 0.146, 0x2c2a2e), bx(-0.026, 0.0826, 0, 0.026, 0.0016, 0.138, 0xf1eee6), bx(-0.03, 0.0838, 0, 0.012, 0.0022, 0.13, 0x1a181c), bx(-0.018, 0.108, 0, 0.006, 0.03, 0.06, 0xece6d6), ...[-1, 1].map((s) => bx(-0.026, 0.037, s * 0.068, 0.03, 0.074, 0.008, 0x2c2a2e))]), pm);
      m.castShadow = true; m.raycast = () => {}; g.add(m); SX.pianoBody = m;
      g.add(SX.pianoBench = arProp([bx(-0.057, 0.045, 0, 0.034, 0.008, 0.06, 0x2c2a2e), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => bx(-0.057 + sx * 0.013, 0.021, sz * 0.024, 0.004, 0.042, 0.004, 0x2c2a2e))], 0.5));          // 琴凳
      g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); g.position.set(ARH.piano[0], ARGY - 0.002, ARH.piano[1]); return arWrap(g, null);
    };
    const arSofa = () => { const g = new THREE.Group(), sm = arTintable(arGlowable(arInk(ARVC(0.9)))); SX.sofaM = sm;
      const m = new THREE.Mesh(arMerge([bx(0, 0.022, 0, 0.17, 0.03, 0.075, 0x8f9a86), bx(0, 0.06, -0.03, 0.17, 0.065, 0.018, 0x8f9a86), ...[-1, 1].map((s) => bx(s * 0.08, 0.04, 0, 0.014, 0.045, 0.075, 0x86917c)), bx(-0.035, 0.041, 0.004, 0.072, 0.012, 0.06, 0x9ca690), bx(0.04, 0.041, 0.004, 0.072, 0.012, 0.06, 0x9ca690)]), sm);
      m.castShadow = true; m.raycast = () => {}; g.add(m); g.position.set(ARH.sofa[0], ARGY - 0.002, ARH.sofa[1]); return arWrap(g, null); };
    // ── 上学路上到校门：人行道、柏油路，校门两根门柱（左柱挂校牌、右柱顶上一面钟），右边收着一道伸缩门；后面是教学楼和几棵树
    const ARGATE = { l: 0.14, r: 0.46, z: -0.06 };
    const arGate = () => {
      const g = new THREE.Group(), stone = 0xb8b2a6, dark = 0x5b5f66;
      g.add(arProp([bx(ARGATE.l, 0.08, ARGATE.z, 0.04, 0.16, 0.04, 0xa8a196), bx(ARGATE.l, 0.162, ARGATE.z, 0.048, 0.008, 0.048, 0x8c857a), bx(ARGATE.r, 0.08, ARGATE.z, 0.04, 0.16, 0.04, 0xa8a196), bx(ARGATE.r, 0.162, ARGATE.z, 0.048, 0.008, 0.048, 0x8c857a), bx(ARGATE.r + 0.06, 0.03, ARGATE.z, 0.08, 0.04, 0.03, 0x7e838a)], 0.85));
      g.add(arEnv([
        bx(-0.2, 0.07, -0.3, 0.6, 0.12, 0.06, 0xd9d3c6), bx(-0.2, 0.135, -0.3, 0.62, 0.01, 0.07, 0xb8b0a0), ...Array.from({ length: 6 }, (_, i) => bx(-0.44 + i * 0.095, 0.075, -0.268, 0.05, 0.035, 0.003, 0x9fb0bf)), ...Array.from({ length: 6 }, (_, i) => bx(-0.44 + i * 0.095, 0.03, -0.268, 0.05, 0.03, 0.003, 0x9fb0bf)),
        bx(0.25, 0.05, -0.31, 0.3, 0.08, 0.05, 0xd9d3c6), ...Array.from({ length: 3 }, (_, i) => bx(0.15 + i * 0.1, 0.05, -0.283, 0.05, 0.03, 0.003, 0x9fb0bf))], 0.9));          // 门柱；后面的教学楼
      g.add(arProp([bx(ARGATE.r, 0.1, ARGATE.z + 0.0205, 0.03, 0.07, 0.002, 0xf3f0e8), bx(ARGATE.r, 0.1, ARGATE.z + 0.0215, 0.006, 0.056, 0.001, 0x9a3a2e)], 0.8));          // 校牌
      // 钟（门柱顶上，指针转到 7:30，快到关门的时间）
      const ck = (SX.clock = joint(g, ARGATE.l, 0.2, ARGATE.z)); const cm = arTintable(arGlowable(arInk(M(0x4a4e56, 0.5)))); SX.clockM = cm;
      { const rim = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 28), cm, ck, 0, 0, 0); rim.rotation.x = Math.PI / 2; const face = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.0124, 28), arInk(M(0xf6f4ec, 0.7)), ck, 0, 0, 0.0004); face.rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.006, 0.04, 0.006), arInk(M(stone, 0.9)), ck, 0, -0.035, 0);
        const hm = arInk(M(0x1e1c20, 0.5)); SX.hourH = joint(ck, 0, 0, 0.0072); mesh(new THREE.BoxGeometry(0.0028, 0.014, 0.001), hm, SX.hourH, 0, 0.006, 0); SX.minH = joint(ck, 0, 0, 0.0078); mesh(new THREE.BoxGeometry(0.0018, 0.021, 0.001), hm, SX.minH, 0, 0.0095, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.0016, i % 3 ? 0.002 : 0.004, 0.001), hm, ck, Math.sin(a) * 0.022, Math.cos(a) * 0.022, 0.0072).rotation.z = -a; } }
      // 伸缩门：一节节交叉的栏杆，从右边门柱往左拉开到左柱
      const gm = arTintable(arGlowable(arInk(M(0x8b9199, 0.45)))); SX.gateM = gm; SX.gateSegs = []; const gate = (SX.gate = joint(g, ARGATE.r - 0.025, 0, ARGATE.z));
      for (let i = 0; i < 10; i++) { const s = joint(gate, 0, 0, 0); mesh(new THREE.BoxGeometry(0.003, 0.06, 0.003), gm, s, 0, 0.045, 0); for (const k of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.0025, 0.05, 0.0025), gm, s, -0.012, 0.045, 0); b.rotation.z = k * 0.9; } mesh(new THREE.BoxGeometry(0.006, 0.006, 0.006), gm, s, 0, 0.01, 0); SX.gateSegs.push(s); }
      g.add(arEnv([...[-0.5, -0.36, 0.52].map((x) => cy(x, 0.06, -0.2, 0.006, 0.12, 0x6d6152)), ...[-0.5, -0.36, 0.52].flatMap((x, i) => [[SPH, arMx(x, 0.14, -0.2, 0, i, 0, 0.05, 0.045, 0.045), 0x7d9466], [SPH, arMx(x + 0.02, 0.165, -0.21, 0, 0, 0, 0.035, 0.03, 0.03), 0x8aa070]])], 0.9));          // 行道树
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } }); return arWrap(g);
    };
    // ── 教室：左墙是黑板（老师在讲台边），后墙是前门和窗，右后角一排储物柜；三排三列课桌，学生面朝黑板坐
    const ARC = { door: [-0.295, ARZB], board: [-0.432, -0.03], podium: [-0.36, -0.03], teacher: [-0.385, 0.08], lock: [0.3, ARZB + 0.025], cub: [0.345, 0.075] };
    const ARCOLS = [-0.21, -0.06, 0.09], ARROWS = [-0.14, -0.01, 0.12];
    const arSeat = (c, r) => [ARCOLS[c] + 0.052, ARROWS[r]];
    const arClassroom = () => {
      const g = new THREE.Group(), wall = 0xeeeae2, green = 0xa9bba6, p = [];
      const back = [[ARX0, -0.34], [-0.25, -0.16], [0.08, ARX1 + 0.04]];
      for (const [a, b] of back) { p.push(bx((a + b) / 2, ARHW / 2, ARZB, b - a, ARHW, 0.012, wall), bx((a + b) / 2, 0.035, ARZB + 0.007, b - a, 0.07, 0.002, green)); }
      p.push(bx(-0.295, 0.188, ARZB, 0.09, 0.024, 0.012, wall));          // 门上沿
      p.push(bx(-0.04, 0.04, ARZB, 0.24, 0.08, 0.012, wall), bx(-0.04, 0.035, ARZB + 0.007, 0.24, 0.07, 0.002, green), bx(-0.04, 0.188, ARZB, 0.24, 0.024, 0.012, wall));          // 窗下的墙、窗上沿
      p.push(bx(ARX0 - 0.02, ARHW / 2, -0.06, 0.012, ARHW, 0.4, wall), bx(ARX0 - 0.013, 0.035, -0.06, 0.002, 0.07, 0.4, green));          // 左墙
      p.push(bx(-0.04, 0.08, ARZB + 0.003, 0.004, 0.1, 0.006, 0xd8d0c2), bx(-0.04, 0.128, ARZB + 0.003, 0.24, 0.004, 0.006, 0xd8d0c2));          // 窗框
      g.add(arEnv(p, 0.95));
      const glass = mesh(new THREE.PlaneGeometry(0.24, 0.096), M(0xd6e4ee, 0.3, { emissive: new THREE.Color(0xd6e4ee), emissiveIntensity: 0.5 }), g, -0.04, 0.128, ARZB - 0.001); glass.castShadow = false; SX.cGlassM = glass.material;
      // 黑板（粉笔字一道道写出来：focus on learning）
      const bm = arGlowable(arInk(M(0x2f4a3e, 0.85))); SX.boardM = bm; const board = (SX.board = joint(g, ARC.board[0], 0.125, ARC.board[1])); mesh(new THREE.BoxGeometry(0.006, 0.09, 0.27), bm, board, 0, 0, 0); mesh(new THREE.BoxGeometry(0.01, 0.006, 0.28), arInk(M(0x8a6a4c, 0.7)), board, 0.002, -0.047, 0);
      SX.chalk = []; const chm = arGlowable(arInk(M(0xf2f2ea, 0.9))); SX.chalkM = chm; for (let i = 0; i < 6; i++) { const c = mesh(new THREE.BoxGeometry(0.0016, 0.004, 0.12 - (i % 3) * 0.025), chm, board, 0.0036, 0.03 - i * 0.012, -0.06 + (i % 2) * 0.01 + (0.12 - (i % 3) * 0.025) / 2); c.scale.z = 0.001; c.userData.z0 = c.position.z - (0.12 - (i % 3) * 0.025) / 2; c.userData.L = 0.12 - (i % 3) * 0.025; SX.chalk.push(c); }
      // 讲台
      g.add(arProp([bx(ARC.podium[0], 0.04, ARC.podium[1], 0.05, 0.08, 0.1, 0x9a7a5a), bx(ARC.podium[0], 0.081, ARC.podium[1], 0.056, 0.004, 0.106, 0x8a6a4c)], 0.8));
      // 课桌椅（静止，合成一块）
      { const q = []; for (const x of ARCOLS) for (const z of ARROWS) { q.push(bx(x, 0.074, z, 0.05, 0.005, 0.07, 0xc5a882), bx(x - 0.018, 0.062, z, 0.012, 0.012, 0.066, 0x9aa3aa)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(bx(x + sx * 0.02, 0.035, z + sz * 0.029, 0.004, 0.07, 0.004, 0x6d757c)); const cx = x + 0.05; q.push(bx(cx, 0.046, z, 0.034, 0.005, 0.034, 0xc5a882), bx(cx + 0.017, 0.07, z, 0.004, 0.045, 0.032, 0xc5a882)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(bx(cx + sx * 0.014, 0.023, z + sz * 0.014, 0.003, 0.046, 0.003, 0x6d757c)); }
        const dm = arGlowable(arInk(ARVC(0.8))); SX.deskM = dm; const m = new THREE.Mesh(arMerge(q), dm); m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; g.add(m); }
      // 储物柜：三列两层小格子（空心的格子）；她那一格（上层右边）的门会关上；柜子右边墙上一个挂钩
      { const [lx, lz] = ARC.lock, W = 0.15, Hh = 0.11, Dp = 0.05, c0 = 0xb7c2ca, q = [bx(lx, Hh / 2, lz - Dp / 2 + 0.001, W, Hh, 0.002, 0x8e9aa4), bx(lx, Hh, lz, W + 0.004, 0.004, Dp + 0.004, c0), bx(lx, 0.003, lz, W, 0.006, Dp, c0), bx(lx, 0.055, lz, W, 0.003, Dp, c0)];
        for (const xs of [lx - W / 2, lx - W / 2 + 0.05, lx - W / 2 + 0.1, lx + W / 2]) q.push(bx(xs, Hh / 2, lz, 0.003, Hh, Dp, c0));
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { if (r === 1 && c === 2) continue; const x = lx - 0.05 + c * 0.05, y = 0.03 + r * 0.052; q.push(bx(x, y, lz + Dp / 2 + 0.001, 0.046, 0.046, 0.002, 0x9fadb8), bx(x + 0.014, y, lz + Dp / 2 + 0.0025, 0.004, 0.012, 0.002, 0x5e6870)); }
        q.push(bx(0.19, 0.14, ARZB + 0.012, 0.004, 0.004, 0.012, 0x5e6870));          // 挂钩
        const m = new THREE.Mesh(arMerge(q), arGlowable(arInk(ARVC(0.7)))); m.castShadow = true; m.raycast = () => {}; m.userData.noFrame = true; g.add(m); SX.lockM = m.material;
        const cj = (SX.cubDoor = joint(g, lx + 0.05 - 0.023, 0.082, lz + Dp / 2 + 0.001)); const dm = arTintable(arGlowable(arInk(M(0x9fadb8, 0.7)))); SX.cubM = dm; mesh(new THREE.BoxGeometry(0.046, 0.046, 0.002), dm, cj, 0.023, 0, 0); mesh(new THREE.BoxGeometry(0.004, 0.012, 0.002), arInk(M(0x5e6870, 0.6)), cj, 0.037, 0, 0.0015); cj.rotation.y = -1.9;
        SX.cubAt = arV(lx + 0.05, ARGY + 0.073, lz - 0.004); SX.hookAt = arV(0.19, ARGY + 0.14, ARZB + 0.02); }
      // 前门（迟到的人推开）
      { const hj = (SX.cDoorJ = joint(g, -0.34, 0, ARZB)); const dm = arGlowable(arInk(M(0x9a7a58, 0.7))); SX.cDoorM = dm; mesh(new THREE.BoxGeometry(0.088, 0.17, 0.008), dm, hj, 0.044, 0.085, 0); mesh(new THREE.BoxGeometry(0.03, 0.04, 0.009), M(0xd6e4ee, 0.3), hj, 0.044, 0.13, 0); }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = o.userData.noFrame ?? true; } }); return arWrap(g);
    };
    // ── 周末的户外：草地、几棵树、一个篮球架、一条长椅
    const arPark = () => {
      const g = new THREE.Group(), r = arRand(19), q = [];
      for (const [x, z, h] of [[-0.46, -0.24, 0.2], [-0.32, -0.3, 0.24], [-0.12, -0.31, 0.22], [0.48, -0.2, 0.2], [0.05, -0.33, 0.2], [-0.5, 0.05, 0.18]]) { q.push(cy(x, h * 0.3, z, 0.008, h * 0.6, 0x6d6152)); for (let i = 0; i < 5; i++) { const a = i * 1.3 + r(), d = i ? 0.035 : 0; q.push([SPH, arMx(x + Math.cos(a) * d, h * 0.7 + (i ? r() * 0.03 : 0.03), z + Math.sin(a) * d * 0.7, r(), r(), r(), 0.045, 0.04, 0.045), [0x7d9466, 0x8aa070, 0x6f8a5c][i % 3]]); } }
      q.push(bx(-0.3, 0.025, 0.12, 0.12, 0.006, 0.035, 0x9a7a58), bx(-0.3, 0.045, 0.104, 0.12, 0.03, 0.005, 0x9a7a58), ...[-1, 1].map((s) => bx(-0.3 + s * 0.05, 0.012, 0.12, 0.006, 0.024, 0.03, 0x5b5f66)));          // 长椅
      g.add(arEnv(q, 0.9));
      const hm = arGlowable(arInk(ARVC(0.6))); SX.hoopM = hm;          // 篮球架
      const hoop = new THREE.Mesh(arMerge([cy(0.36, 0.11, -0.2, 0.005, 0.22, 0x5b5f66), bx(0.36, 0.23, -0.185, 0.008, 0.008, 0.035, 0x5b5f66), bx(0.36, 0.245, -0.165, 0.07, 0.045, 0.004, 0xf2f2ee), bx(0.36, 0.24, -0.163, 0.026, 0.02, 0.001, 0xc85a3a), [new THREE.TorusGeometry(0.014, 0.0016, 6, 20), arMx(0.36, 0.228, -0.148, Math.PI / 2, 0, 0), 0xd2582c], [new THREE.CylinderGeometry(0.014, 0.009, 0.018, 12, 1, true), arMx(0.36, 0.218, -0.148), 0xf2f2ee]]), hm); hoop.castShadow = true; hoop.raycast = () => {}; hoop.userData.noFrame = true; g.add(hoop);
      SX.hoopAt = arV(0.36, 0.228 + ARGY, -0.148);
      g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); return arWrap(g);
    };
    // ── 最后一段：书桌上（放大的桌面）：作业本、圆规、直角尺、地球仪、Dr Know 的回信、台灯
    const ARD = { c: [-0.13, 0.01], R: 0.095, sq: [0.13, 0.01], S: 0.15 };
    const arDeskStill = () => {
      const g = new THREE.Group();
      const nb = arTex('#f5f2e8', (x, w, h) => { x.strokeStyle = 'rgba(120,150,190,0.35)'; x.lineWidth = 2; for (let y = 40; y < h; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); } x.strokeStyle = 'rgba(200,90,90,0.35)'; x.beginPath(); x.moveTo(50, 0); x.lineTo(50, h); x.stroke(); });
      const book = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.004, 0.36), arGlowable(arInk(M(0xffffff, 0.9, { map: nb })))); book.position.set(0, 0.018, 0.0); book.receiveShadow = true; book.raycast = () => {}; book.userData.noFrame = true; g.add(book); SX.nbM = book.material; SX.nb = book;
      // 回信（右上角）和信封
      const lt = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.002, 0.19), arGlowable(arInk(M(0xffffff, 0.9, { map: arPaperTex(9, 11) })))); lt.position.set(0.38, 0.018, -0.14); lt.rotation.y = -0.25; lt.raycast = () => {}; lt.userData.noFrame = true; g.add(lt); SX.letterBigM = lt.material; SX.ltBig = lt;
      // 地球仪（左后）
      { const gg = (SX.bigGlobe = joint(g, -0.42, 0.016, -0.2)); gg.scale.setScalar(0.62);          /* 地球仪收小：画圆、画方的圆规和直角尺才是这一刻的主角 */ mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.016, 24), arInk(M(0x6a5a48, 0.6)), gg, 0, 0.008, 0); mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), arInk(M(0x6a5a48, 0.6)), gg, 0, 0.045, 0); const ring = mesh(new THREE.TorusGeometry(0.083, 0.004, 8, 40, Math.PI * 1.2), arInk(M(0xb89a5a, 0.4)), gg, 0, 0.16, 0); ring.rotation.set(0, Math.PI / 2, -Math.PI * 0.1 + 0.4);
        const gm = arGlowable(arInk(M(0xffffff, 0.6, { map: arGlobeTex() }))); SX.bigGlobeM = gm; const sp = (SX.bigGlobeSph = joint(gg, 0, 0.16, 0)); sp.rotation.z = 0.4; mesh(new THREE.SphereGeometry(0.075, 32, 22), gm, sp, 0, 0, 0); }
      // 圆规：针脚立在圆心，铅笔脚在半径处；整只绕圆心转一圈，铅笔画出一个圆
      { const cmp = (SX.compass = joint(g, ARD.c[0], 0.02, ARD.c[1])); const cm = arTintable(arGlowable(arInk(M(0xb7bcc4, 0.3)))); SX.compM = cm; const L = 0.2, a = Math.asin(ARD.R / 2 / L), hy = L * Math.cos(a);
        const top = joint(cmp, ARD.R / 2, hy, 0); mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 12), cm, top, 0, 0.018, 0); mesh(new THREE.SphereGeometry(0.011, 14, 10), cm, top, 0, 0, 0);
        for (const s of [-1, 1]) { const leg = joint(top, 0, 0, 0); leg.rotation.z = -s * a; mesh(new THREE.BoxGeometry(0.008, L - 0.03, 0.005), cm, leg, 0, -(L - 0.03) / 2, 0); if (s < 0) mesh(new THREE.ConeGeometry(0.0025, 0.03, 8), arInk(M(0x2a2a2e, 0.4)), leg, 0, -L + 0.015, 0).rotation.x = Math.PI; else { mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.024, 8), arInk(M(0xd8b06a, 0.6)), leg, 0, -L + 0.026, 0); mesh(new THREE.ConeGeometry(0.004, 0.012, 8), arInk(M(0x3a3a3e, 0.5)), leg, 0, -L + 0.008, 0).rotation.x = Math.PI; } } }
      // 直角尺（45° 三角板，中间一个孔）：沿它的两条直角边画出方的两条边，翻过来再画另外两条
      { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.16, 0); sh.lineTo(0, 0.16); sh.lineTo(0, 0); const hole = new THREE.Path(); hole.moveTo(0.03, 0.03); hole.lineTo(0.085, 0.03); hole.lineTo(0.03, 0.085); hole.lineTo(0.03, 0.03); sh.holes.push(hole);
        const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }); tg.rotateX(-Math.PI / 2); const sm = arTintable(arGlowable(arInk(M(0xc9dfe0, 0.25, { transparent: true, opacity: 0.85 })))); SX.sqM = sm;
        const sq = (SX.square = joint(g, ARD.sq[0] - ARD.S / 2, 0.021, ARD.sq[1] + ARD.S / 2)); mesh(tg, sm, sq, 0, 0, 0); }
      // 铅笔（跟着直角尺画方）
      { const pc = (SX.pencil = joint(g, 0, 0.02, 0)); const pm = arInk(M(0xd9b44a, 0.6)); const pe = joint(pc, 0, 0, 0); pe.rotation.z = 0.5; mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 6), pm, pe, 0, 0.08, 0); mesh(new THREE.ConeGeometry(0.005, 0.014, 6), arInk(M(0xe8d2a8, 0.7)), pe, 0, 0.004, 0).rotation.x = Math.PI; pc.visible = false; }
      // 台灯（左边），一圈暖光
      g.add(arProp([cy(-0.44, 0.024, 0.12, 0.05, 0.014, 0x4b5462), cy(-0.44, 0.13, 0.12, 0.008, 0.2, 0x4b5462), [CONE, arMx(-0.4, 0.23, 0.1, 0, 0, -0.9, 0.05, 0.07, 0.05), 0x4b5462]], 0.6, { noFrame: true }));
      SX.bigPool = glowPool(0.32, 0xffcf8a, 0.5); SX.bigPool.position.set(-0.22, 0.0212, 0.02); SX.bigPool.material.opacity = 0; g.add(SX.bigPool);
      // 画出来的线：深色铅笔线 + 一层暖光（画完那一刻亮起来）
      const lineM = new THREE.MeshBasicMaterial({ color: 0x2b2730, toneMapped: false }), glowM = new THREE.MeshBasicMaterial({ color: 0xffb455, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
      const tube = (pts, closed) => { const c = new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0); const a = new THREE.Mesh(new THREE.TubeGeometry(c, closed ? 128 : 64, 0.0022, 6, closed), lineM), b = new THREE.Mesh(new THREE.TubeGeometry(c, closed ? 128 : 64, 0.0085, 8, closed), glowM); for (const m of [a, b]) { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.geometry.setDrawRange(0, 0); g.add(m); } return { a, b, n: a.geometry.index.count }; };
      const Y = 0.0215; SX.circ = tube(Array.from({ length: 64 }, (_, i) => arV(ARD.c[0] + ARD.R * Math.cos(i / 64 * Math.PI * 2), Y, ARD.c[1] - ARD.R * Math.sin(i / 64 * Math.PI * 2))), true);
      const s0 = ARD.sq[0] - ARD.S / 2, s1 = ARD.sq[0] + ARD.S / 2, t0 = ARD.sq[1] - ARD.S / 2, t1 = ARD.sq[1] + ARD.S / 2; SX.sqPts = [[s1, t1], [s0, t1], [s0, t0], [s1, t0], [s1, t1]];          // 先沿直角尺的两条直角边画下边、左边，再把直角尺转到对角画上边、右边
      SX.sqLines = SX.sqPts.slice(0, 4).map((p, i) => tube([arV(p[0], Y, p[1]), arV((p[0] + SX.sqPts[i + 1][0]) / 2, Y, (p[1] + SX.sqPts[i + 1][1]) / 2), arV(SX.sqPts[i + 1][0], Y, SX.sqPts[i + 1][1])], false));
      SX.lineGlowM = glowM;
      g.traverse((o) => { if (o.isMesh && !o.userData.noFrame) o.raycast = () => {}; }); return g;
    };
    // ── 进出场、走路
    const arIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const arOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const arPut = (F, x, z, face, d = 0) => { F.root.position.set(x, ARGY, z); F.mv = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) arIn(F, d); };
    const arFace = (F, x, z) => { F.yaw = typeof x === 'number' && z === undefined ? x : Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const arWalk = (F, pts, dur, d = 0, face = null, o = {}) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => arV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face: face == null ? null : typeof face === 'number' ? face : Math.atan2(face[0] - pts[pts.length - 1][0], face[1] - pts[pts.length - 1][1]), run: !!o.run }; };
    const arGo = (F, x, z, dur, face, d = 0, o = {}) => { if (!F.root.visible || F.pop?.out) { arPut(F, x, z, face, d); return; } arWalk(F, [[x, z]], dur, d, face, o); };
    const arSit = (F, y) => { F.seat = y; };
    // 小东西（手机、篮球、信、挂起来的外套）：出现、消失都缩放过去，不在一帧里跳
    const arShow = (o, on) => { o.userData.want = on ? 1 : 0; if (on && !o.visible) { o.visible = true; o.userData.k = o.userData.k ?? 0; } };
    const arShowTick = (o, ok, dt) => { const u = o.userData; u.k = u.k ?? 0; const to = u.want && ok ? 1 : 0; u.k = to > u.k ? Math.min(1, u.k + dt / 0.3) : Math.max(0, u.k - dt / 0.3); o.visible = u.k > 0.005; o.scale.setScalar(Math.max(0.001, (u.k < 1 ? ease(u.k) : 1) * (u.s0 ?? 1))); };
    // ── 亮：常亮（暖光）、脉冲、强调色
    const arPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const arGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const arTint = (mats, v) => { for (const m of mats) if (m && m.userData.tk != null) m.userData.tkTo = v; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    const buildMore = () => {
      frameBox('stage', -0.1, 0.12, -0.03, 1.06, 0.24, 0.6, TH); frameBox('stageC', -0.1, 0.13, 0.06, 1.06, 0.26, 0.78, TH);          // 左边让出控制卡的位置
      const pc = (SX.pc = {});
      SX.bases = { home: arGround(3, ARTEX.wood(), 3.0), street: arStreetGround(), cls: arGround(9, ARTEX.tile(), 2.4), park: arGround(13, ARTEX.grass(), 2.6) };
      for (const k of ['home', 'street', 'cls', 'park']) pc['g' + k] = piece(SX.bases[k], 0, 0, false);
      pc.gdesk = piece(arDeskTop(), 0, 0, false);
      // 家
      pc.walls = piece(arHomeWalls(), 0, 0, false); pc.bed = piece(arBed(), 0, 0, false); pc.desk = piece(arDesk(), 0, 0, false); pc.dining = piece(arDining(), 0, 0, false); pc.piano = piece(arPiano(), 0, 0, false); pc.sofa = piece(arSofa(), 0, 0, false);
      // 街上、学校
      pc.gate = piece(arGate(), 0, 0, false);
      pc.cls = piece(arClassroom(), 0, 0, false);
      // 户外、书桌上
      pc.park = piece(arPark(), 0, 0, false);
      pc.still = piece(arDeskStill(), 0, 0, false);
      // 人
      SX.alice = arPerson({ girl: true, tail: true, bob: true, jacket: 0xe6c36a, face: 'neutral' });
      SX.teacher = arPerson({ H: 0.19, girl: true, long: true, glasses: true, top: 0xe9e6de, sleeve: 0x7a6a5e, pants: 0x3a3a44, shoe: 0x2a2522, cardigan: 0x8a7464, zip: false, hair: 0x2a1d16 });
      SX.kids = [];
      const KD = [[0, 0, 0], [1, 0, 1], [2, 0, 0], [0, 1, 1], [1, 1, 0], [2, 1, 1], [1, 2, 1], [2, 2, 0]];          // [列, 排, 女生?]；Alice 坐第 0 列第 2 排（最前面靠黑板）
      KD.forEach(([c, r, girl], i) => { const P = arPerson({ H: 0.165 + (i % 3) * 0.006, girl: !!girl, bob: !!girl && i % 2 === 0, tail: !!girl && i % 2 === 1, hair: [0x18120f, 0x2a1c14, 0x120e0c][i % 3] }); P.seatAt = arSeat(c, r); SX.kids.push(P); });
      SX.friends = [arPerson({ H: 0.168, girl: true, bob: true, top: 0xd98a7a, sleeve: 0xd98a7a, pants: 0x4a5a7a, zip: false, shoe: 0xf0eee8 }), arPerson({ H: 0.172, top: 0x7fa0c8, sleeve: 0x7fa0c8, pants: 0x3e3e46, zip: false, shoe: 0x2a2a2e })];
      SX.phone = arPhone(); SX.ball = arBall();
      SX.letter = (() => { const g = new THREE.Group(), em = arGlowable(arInk(M(0xf3ecdc, 0.9))); SX.envM = em; const e = mesh(new THREE.BoxGeometry(0.032, 0.0016, 0.022), em, g, 0, 0, 0); mesh(new THREE.BoxGeometry(0.031, 0.0005, 0.02), arInk(M(0xb5482e, 0.7)), g, 0, 0.0011, 0).scale.set(0.3, 1, 0.3); const sh = (SX.letterSheet = joint(g, 0, 0.001, 0)); const sm = arGlowable(arInk(M(0xffffff, 0.9, { map: arPaperTex(8, 5) }))); SX.sheetM = sm; mesh(new THREE.BoxGeometry(0.03, 0.0008, 0.04), sm, sh, 0, 0, -0.02); sh.scale.setScalar(0.001); g.scale.setScalar(1.6); g.userData.s0 = 1.6; g.visible = false; TH.add(g); return g; })();
      SX.jacketHung = (() => { const g = new THREE.Group(), m = arInk(M(0xe6c36a, 0.85)); mesh(new THREE.BoxGeometry(0.024, 0.032, 0.006), m, g, 0, -0.016, 0); g.visible = false; TH.add(g); return g; })();
      // 粒子：落下的音符、球落地的尘
      SX.notes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: 0x3a3e4a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.visible = false; m.userData.t = 9; TH.add(m); return m; }); SX.noteI = 0;
      SX.sunPool = glowPool(0.5, 0xffd9a0, 0.45); SX.sunPool.position.set(0.05, ARGY + 0.002, 0.0); SX.sunPool.material.opacity = 0; SX.sunPool.visible = false; TH.add(SX.sunPool);
      SX.classPool = glowPool(0.36, 0xffd9a0, 0.4); SX.classPool.position.set(-0.08, ARGY + 0.002, 0.0); SX.classPool.material.opacity = 0; SX.classPool.visible = false; TH.add(SX.classPool);
      // 颜色槽：bal = Alice；folk = 别的人（全班、老师、朋友）；chopin = 被规矩管着、或被打开的东西
      ACT.bal.mats.push(...SX.alice.mats.filter((m) => m !== SX.alice.faceM));
      ACT.folk.mats.push(...[SX.teacher, ...SX.kids, ...SX.friends].flatMap((P) => P.mats.filter((m) => m !== P.faceM)));
      // 点画面：人和几样主要道具用真实表面判前后（挡在前面的先点到）
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); for (const o of [SX.phone, SX.ball, SX.food, SX.hw, SX.sched, SX.cal, SX.bigGlobe, SX.compass, SX.square]) ray(o); for (const k of ['bed', 'piano', 'sofa']) ray(SX.pc[k].g);
      ACT.chopin.mats.push(SX.blanketM, SX.bfM, SX.phoneM, SX.ballM, SX.pianoM, SX.hwM, SX.hwCoverM, SX.clockM, SX.gateM, SX.cubM, SX.sofaM, SX.envM, SX.compM, SX.sqM);
    };
    const ensurePaper = () => {};
    // ── 重置
    // 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着、开着的东西慢慢回去，不在一帧里跳
    const ARTO = { makeTo: 0, gateTo: 0, clockTo: 0, cubTo: 0, jacketTo: 0, hwTo: 1, stackTo: 0, letterTo: 0, cDoorTo: 0, chalkTo: 0, doorTo: 0, calWkTo: 0, calWeTo: 0, compTo: 0, sqTo: 0, lineGlowTo: 0, warmTo: 0, sunTo: 0, classTo: 0, phoneLitTo: 0, lampTo: 0, bigLampTo: 0, schedHotTo: 0 };
    const ARK0 = { make: 0, gateK: 0, clockK: 0, cubK: 0, jacketK: 0, hwOpen: 1, stackN: 0, letterK: 0, cDoorK: 0, chalkN: 0, doorK: 0, calWk: 0, calWe: 0, compK: 0, sqK: 0, lineGlow: 0, warm: 0, sunK: 0, classK: 0, phoneLit: 0, lamp: 0, bigLamp: 0, schedHot: 0 };
    const arReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, writeK: 0, pianoK: 0, globeSpin: 0, standAll: 0, steamOn: 0, passT: null, phonePick: null, ballPick: null, ballDrop: null, lateIn: null, sitDesk: null }, ARTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const m of SX.tintM) { m.userData.tkTo = 0; if (hard) { m.userData.tk = 0; m.color.copy(m.userData.c0); if (m.userData.base) m.userData.base.copy(m.userData.c0); } }
      if (hard) { Object.assign(SX, ARK0); for (const b of SX.stack) { b.scale.setScalar(0.001); b.visible = false; } for (const c of SX.chalk) c.scale.z = 0.001; for (const T of [SX.circ, ...SX.sqLines]) { T.a.geometry.setDrawRange(0, 0); T.b.geometry.setDrawRange(0, 0); } SX.compass.rotation.y = 0; SX.square.position.set(ARD.sq[0] - ARD.S / 2, 0.021, ARD.sq[1] + ARD.S / 2); SX.square.rotation.y = 0; }
      for (const n of SX.notes) { n.visible = false; n.userData.t = 9; }
      for (const o of [SX.phone, SX.ball, SX.letter, SX.jacketHung]) { o.userData.want = 0; if (hard || !o.visible) { o.visible = false; o.userData.k = 0; } }
      SX.pencil.visible = false; SX.phoneAt = null; SX.ballMode = null;
      for (const P of SX.all) { P.seat = 0; if (hard) P.seatK = 0; }
      SX.alice.jacketOn = CUR === 'p1' ? 1 : 0; if (CUR !== 'p1' && SX.alice.jacket) for (const j of SX.alice.jacket) j.visible = false;
      SX.makeTo = CUR === 'p1' ? 0 : 1; if (hard || CUR !== 'p1') SX.make = SX.makeTo;          // 白天铺好的床、作息表上已经有的那几条，后面几段接着在
      SX.schedTo = { p1: 0, p2: 6 }[CUR] ?? 9; SX.schedN = SX.schedTo;
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.mv = null; F.yaw = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; }
      SX.pops.clear(); arReset(true); SX.on = CUR; SX.place = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 台上的地方跟着信走。回信第 3 段还在家里（书桌边拆信），整个家留着不收
    const ARHOME = ['ghome', 'walls', 'bed', 'desk', 'dining', 'piano', 'sofa'];
    const KEEP = { p1: [], p2: [], p3: ARHOME, p4: [], p5: [], p6: [] };
    const ARSINK = { sofa: 0, dining: 0.04, piano: 0.08, bed: 0.08, desk: 0.12, walls: 0.16, gate: 0.05, cls: 0.1, park: 0.1, still: 0.05 };          // 换地方：小件先退，墙后退；地面最后（新地面铺满了才收）
    const ARPLACE = { home: ['ghome', 'walls', 'bed', 'desk', 'dining', 'piano', 'sofa'], street: ['gstreet', 'gate'], cls: ['gcls', 'cls'], park: ['gpark', 'park'], desk: ['gdesk', 'still'] };
    const arPlace = (key, d = 0) => {          // 换到一个地方：用不着的依次退场，新地面从中间铺开（盖住旧的），景再一样样长出来
      const pc = SX.pc, want = new Set(ARPLACE[key].map((k) => pc[k])), name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { const k = name.get(P); if (k && !want.has(P) && P.to > 0) sink(P, ARSINK[k] ?? 0); });
      const fresh = SX.place && SX.place !== key; ARPLACE[key].forEach((k, i) => { const P = pc[k]; if (P.to < 1) rise(P, d + (fresh ? 0.3 : 0) + (i === 0 ? 0 : 0.45 + i * 0.08)); });
      SX.place = key;
    };
    const sceneTo = (key) => {          // 换段：世界不清空，用不着的依次退场；顺着读到下一段时，Alice 留在台上走到新位置
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, ARSINK[name.get(P)] ?? 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key;
      const stay = new Set(fwd ? [SX.alice] : []);
      { let n = 0; for (const F of SX.all) { if (stay.has(F)) continue; if (F.root.visible) arOut(F, Math.min(0.5, 0.05 * n++)); else arOut(F); } }
      SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const arFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = arFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const arStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const arTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy - (F.seat ? 0.07 : 0), 0);
    const arAt = (x, y, z) => () => arV(x, y, z);
    // ── 声音：琴声几个音、球落地、柜门咔哒、打开时一声轻响
    const arSnd = (kind, k = 1) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const tone = (f, at, len, a, type = 'triangle') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + at); g.gain.linearRampToValueAtTime(a, t0 + at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len); o.connect(g).connect(SND.out); o.start(t0 + at); o.stop(t0 + at + len + 0.05); };
      if (kind === 'piano') [523, 659, 784, 659, 587, 698, 880, 784].forEach((f, i) => tone(f, i * 0.2, 0.5, 0.035));
      else if (kind === 'bounce') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(60, t0 + 0.12); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.12 * k, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.2); }
      else if (kind === 'click') { tone(1800, 0, 0.05, 0.05, 'square'); tone(900, 0.04, 0.06, 0.04, 'square'); }
      else if (kind === 'chime') tone(660 * k, 0, 0.8, 0.04, 'sine');
    };
    // ── 位置（TH 坐标：x 向右，z 朝镜头）
    const ARA = { help: [-0.2, 0.04], bedside: [-0.25, -0.085], tableAt: [0.035, -0.1], deskSeat: ARH.seat, pianoSeat: ARH.pseat, byDoor: [0.29, 0.03], sofaSeat: [0.11, 0.114], mid: [-0.05, 0.06] };
    const ARS = { inside: [0.185, -0.2] };
    const ARK = { lock: [0.255, -0.165], stand: [0.295, -0.135], seat: arSeat(0, 2), outside: [-0.295, -0.295], inDoor: [-0.295, -0.2], aisle: [-0.285, 0.19], front: [-0.158, 0.19] };
    const ARP = { alice: [0.04, 0.06], f1: [0.2, -0.04], f2: [0.26, 0.09] };
    const arKids = (stand = false, d = 1.2) => { SX.kids.forEach((P, i) => { const [x, z] = P.seatAt; arPut(P, x, z, -Math.PI / 2, d + i * 0.05); poseSet(P, stand ? {} : { sit: 1, hold: 0.6 }); arSit(P, stand ? 0 : 0.036); setFace(P, 'neutral'); P.lookTo = 0; }); };
    const arTeacher = (write = true, d = 1.1) => { const T = SX.teacher; arPut(T, ...ARC.teacher, write ? -Math.PI / 2 - 0.4 : Math.PI / 2, d); poseSet(T, write ? { raise: 0.8 } : { talk: 1 }); setFace(T, 'smile'); };
    const arBallTo = (mode) => { SX.ballMode = mode; arShow(SX.ball, 1); };
    const arPhoneTo = (at) => { SX.phoneAt = at; arShow(SX.phone, 1); };
    const PX = {
      p1: {
        anchors: { bal: () => arTop(SX.alice, 0.02), chopin: (t) => (/bed|breakfast/.test(t || '') ? arV(ARH.bed[0] + 0.06, 0.12, ARH.bed[1] + 0.02) : /phone/.test(t || '') ? arV(ARK.lock[0], 0.26, ARK.lock[1]) : arTop(SX.alice, 0.04)) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); mood('dawn'); arPlace('home'); SX.glassTo = 0; const P = SX.alice; arPut(P, ...ARA.help, 0.15, 0.25); setFace(P, 'surprise'); poseSet(P, { ask: 1, back: 0.3 }); look('bal', () => arTop(P, -0.06), { ang: 0.3, I: 0.9 }); } },          // Help!：早上的家，Alice 转过来朝我们喊
          { at: 1, run: () => { const P = SX.alice; poseSet(P, { point: 1 }); P.pointT = arV(ARH.sched[0], 0.14, ARH.sched[1]); arFace(P, ARH.sched[0], ARH.sched[1]); setFace(P, 'sad'); SX.schedTo = 6; look('bal', () => arV(ARH.sched[0], 0.13, ARH.sched[1] + 0.03), { ang: 0.4, I: 0.8 }); } },          // too many rules：墙上的作息表一条一条写满
          { at: 9, run: () => { poseSet(SX.alice, {}); SX.alice.lookTo = 0; arWalk(SX.alice, [ARA.bedside], 0.7, 0, [ARH.bed[0], ARH.bed[1]]); look('bal', () => arV(ARH.bed[0], 0.06, ARH.bed[1]), { ang: 0.45, I: 0.85 }); } },          // Every morning：她走到床边（窗外是清晨的冷光）
          { at: 12, run: () => { arPulse([SX.bfM], 0, 0.8, 1.4); SX.steamOn = 1; } },          // have to：门外的早饭冒着热气，等着
          { at: 14, run: () => { const P = SX.alice; poseSet(P, { push: 1, lean: 0.9, bow: 0.4 }); SX.makeTo = 1; arTint([SX.blanketM], 1); setFace(P, 'focus'); } },          // make my bed：她弯腰把被子铺平、枕头摆正
          { at: 18, run: () => { const P = SX.alice; poseSet(P, {}); setFace(P, 'neutral'); arTint([SX.blanketM], 0); arWalk(P, [[-0.1, -0.02], [0.0, -0.02], ARA.tableAt], 0.9, 0.05, [ARH.table[0], ARH.table[1]]); arTint([SX.bfM], 0.8); look('chopin', () => arV(ARH.table[0], 0.09, ARH.table[1]), { ang: 0.45, I: 0.85 }); } },          // before breakfast：床铺好了，她才走出卧室去吃早饭
          { at: 19, run: () => { arTint([SX.bfM], 0); SX.steamOn = 0; const P = SX.alice; arPlace('street'); mood('dawn'); arWalk(P, [[0.0, 0.03], [-0.05, 0.1]], 0.8, 0.0, Math.PI / 2, { run: true }); } },          // I have to hurry to school：家退下去，街铺上来；她跑出来
          { at: 22, run: () => { const P = SX.alice; arWalk(P, [[0.12, 0.09], [0.185, 0.0], [0.19, -0.12], [0.27, -0.2]], 2.4, 0.15, Math.PI, { run: true }); look('bal', () => arTop(P, -0.08), { ang: 0.35, I: 0.85 }); } },          // hurry：沿着人行道往校门跑，赶在门合上前从门缝里跑进去
          { at: 25, run: () => { SX.clockTo = 1; arTint([SX.clockM], 1); SX.gateTo = 1; look('chopin', () => arV(ARGATE.l + 0.08, 0.12, ARGATE.z), { ang: 0.5, I: 0.85 }); } },          // because I can’t be late：门柱上的钟走到 7:30，伸缩门开始往左合拢
          { at: 32, run: () => { arTint([SX.clockM], 0); arPlace('cls'); mood('dawn'); arKids(); arTeacher(true); const P = SX.alice; arWalk(P, [ARK.stand], 0.8, 0.3, [ARK.stand[0] + 0.05, ARK.stand[1] + 0.1]); look('bal', () => arV(0.0, 0.08, -0.02), { ang: 0.6, I: 0.6 }); } },          // When I’m at school：教室铺上来，同学们已经坐好
          { at: 36, run: () => { const P = SX.alice; arPhoneTo('hand'); poseSet(P, { hold: 0.7 }); arFace(P, ARK.stand[0] + 0.05, ARK.stand[1] + 0.1); SX.cubTo = 0; look('chopin', () => arV(ARC.cub[0], 0.08, ARK.lock[1] - 0.04), { ang: 0.35, I: 0.9 }); } },          // I：她从兜里拿出手机
          { at: 38, run: () => { SX.phoneLitTo = 1; arTint([SX.phoneM], 1); } },          // mustn’t use my phone：手机屏亮着
          { at: 40, run: () => { const P = SX.alice; P.pointI = 1; P.pointT = SX.cubAt; poseSet(P, { point: 1 }); SX.phoneAt = 'cub'; SX.phoneLitTo = 0; } },          // phone：她把手机放进自己那一格
          { at: 41, run: () => { SX.cubTo = 1; arTint([SX.cubM], 0.8); arTint([SX.phoneM], 0); } },          // in class：柜门关上（上课时不许用）
          { at: 44, run: () => { const P = SX.alice; poseSet(P, { hold: 0.5 }); arTint([SX.cubM], 0); SX.cubTo = 0.15; SX.jacketTo = 1; look('bal', () => arTop(P, -0.07), { ang: 0.35, I: 0.9 }); } },          // And I have to wear the uniform：她脱下自己的外套挂进柜子
          { at: 48, run: () => { const P = SX.alice; poseSet(P, {}); arFace(P, ARK.seat[0], ARK.seat[1]); setFace(P, 'neutral'); SX.cubTo = 1; arPulse([...SX.alice.uni, ...SX.kids.flatMap((K) => K.uni)], 0.2, 1, 1.6); SX.classTo = 0; } },          // wear the uniform：她的校服和全班一样（一起亮一下）
        ],
        tableau: Array(6).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => arTop(SX.alice, 0.02), chopin: (t) => (/homework/.test(t || '') ? arV(ARH.desk[0], 0.16, ARH.desk[1]) : /piano/.test(t || '') ? arV(ARH.piano[0], 0.22, ARH.piano[1]) : arV(ARA.byDoor[0], 0.14, ARA.byDoor[1])), folk: () => arV(0.47, 0.22, 0.02) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); mood('dawn'); arPlace('home'); SX.dusk = 1; const P = SX.alice; poseSet(P, {}); if (P.root.visible && !P.pop?.out) { arWalk(P, [[0.15, 0.05], [-0.27, 0.08]], 1.8, 0.2, -Math.PI / 2); } else arPut(P, -0.27, 0.07, -Math.PI / 2, 0.3); SX.alice.jacketOn = 0;
              arBallTo('rest'); arPhoneTo('desk'); look('bal', () => arTop(P, -0.05), { ang: 0.5, I: 0.6 }); } },          // After school：教室退下去，家铺回来（傍晚的灰蓝）；她回到家
          { at: 2, run: () => { SX.schedTo = 9; look('bal', () => arV(ARH.sched[0], 0.13, ARH.sched[1] + 0.03), { ang: 0.4, I: 0.8 }); } },          // even more rules：作息表又多出几条
          { at: 7, run: () => { const P = SX.alice; arWalk(P, [ARA.deskSeat], 0.5, 0, -Math.PI / 2); setFace(P, 'focus'); look('chopin', () => arV(ARH.desk[0], 0.1, ARH.desk[1]), { ang: 0.4, I: 0.9 }); } },          // I have to：她坐到书桌前
          { at: 9, run: () => { const P = SX.alice; poseSet(P, { sit: 1, hold: 0.8, lean: 0.25 }); arSit(P, 0.034); SX.writeK = 1; arTint([SX.hwM], 1); SX.lampTo = 1; } },          // finish my homework：低头写作业
          { at: 13, run: () => { SX.writeK = 0; SX.hwTo = 0; arTint([SX.hwM], 0); arTint([SX.hwCoverM], 0.9); arPulse([SX.hwCoverM], 0, 1, 1.0); } },          // first：作业写完，本子合上（先做完这件）
          { at: 14, run: () => { arTint([SX.hwCoverM], 0); const P = SX.alice; poseSet(P, {}); arSit(P, 0); arWalk(P, [[-0.2, 0.03], [0.2, 0.0], ARA.pianoSeat], 1.4, 0.1, Math.PI / 2); look('chopin', () => arV(ARA.byDoor[0], 0.06, ARA.byDoor[1]), { ang: 0.4, I: 0.9 }); } },          // I can only：她走去钢琴边；门边的篮球靠在那儿等着
          { at: 17, run: () => { arTint([SX.ballM], 1); } },          // play basketball：篮球（还在等）
          { at: 19, run: () => { const P = SX.alice; poseSet(P, { sit: 1, hold: 1 }); arSit(P, 0.036); arFace(P, Math.PI / 2); look('chopin', () => arV(ARH.piano[0], 0.1, ARH.piano[1]), { ang: 0.35, I: 0.9 }); } },          // after：先坐到琴前
          { at: 21, run: () => { SX.pianoK = 1; arTint([SX.pianoM], 0.55); arSnd('piano'); } },          // practise the piano：弹琴（篮球在门边等着）
          { at: 24, run: () => { SX.pianoK = 0; arTint([SX.pianoM], 0); const P = SX.alice; poseSet(P, {}); arSit(P, 0); arWalk(P, [ARA.byDoor], 0.6, 0.05, Math.PI / 2); setFace(P, 'smile'); SX.ballPick = 0.6; } },          // I：琴弹完，她才去拿起篮球
          { at: 26, run: () => { arTint([SX.ballM], 0); const [a, b] = SX.friends; arPut(a, 0.47, -0.04, -Math.PI / 2, 0); arPut(b, 0.5, 0.09, -Math.PI / 2 - 0.3, 0.15); poseSet(a, { wave: 1 }); poseSet(b, { wave: 1 }); setFace(a, 'joy'); setFace(b, 'smile'); look('folk', () => arV(0.48, 0.1, 0.03), { ang: 0.45, I: 0.85 }); } },          // hang out with my friends：门外两个朋友在招手叫她
          { at: 31, run: () => { SX.calWkTo = 1; arPulse(SX.calDays.filter((d) => d.c < 5).map((d) => d.m), 0, 1, 1.4); arTint([SX.doorM], 0.85); look('chopin', () => arV(ARH.cal[0], 0.1, ARH.cal[1] + 0.03), { ang: 0.35, I: 0.85 }); const P = SX.alice; poseSet(P, { hold: 1 }); setFace(P, 'sad'); } },          // on weekdays：墙上的日历是工作日；门关着，她出不去
          { at: 33, run: () => { arTint([SX.doorM], 0); for (const F of SX.friends) { poseSet(F, {}); arWalk(F, [[0.56, F.root.position.z + 0.05]], 1.2, 0.2, Math.PI / 2); arOut(F, 1.3); } const P = SX.alice; arWalk(P, [[-0.1, 0.03], ARA.deskSeat], 1.2, 0.2, -Math.PI / 2); SX.ballDrop = 0.4; } },          // I know：朋友走了，她回到书桌边
          { at: 35, run: () => { SX.schedHotTo = 1; arPulse([SX.schedM], 0, 0.8, 1.2); } },          // some rules are important：作息表上有几条是重要的
          { at: 39, run: () => { const P = SX.alice; poseSet(P, { sit: 1, bow: 1, lean: 0.9, hold: 0.6 }); arSit(P, 0.034); setFace(P, 'sad'); SX.stackTo = 6; SX.schedHotTo = 0; mood('night', 0.8); look('bal', () => arTop(P, -0.07), { ang: 0.35, I: 0.7 }); } },          // but this is awful：一天的事在她身边越摞越高，她趴在桌上；屋里暗下来
          { at: 43, run: () => { const P = SX.alice; poseSet(P, { sit: 1, ask: 1 }); arFace(P, -0.6); setFace(P, 'listen'); } },          // What can I do?：她抬起头，摊开手
        ],
        tableau: Array(6).fill(() => {}),
      },
      p3: {
        anchors: { bal: () => arTop(SX.alice, 0.03), chopin: () => arV(ARH.sched[0], 0.22, ARH.sched[1]) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); arPlace('home'); mood('gold', 0.9); SX.warmTo = 1; SX.lampTo = 1; const P = SX.alice; arPut(P, ...ARA.deskSeat, -Math.PI / 2, 0.2); poseSet(P, { sit: 1, hold: 0.8 }); arSit(P, 0.034); setFace(P, 'surprise'); SX.stackN = SX.stackTo = 6; SX.schedN = SX.schedTo = 9; SX.letterTo = 1; arPhoneTo('desk'); look('chopin', () => arV(ARH.desk[0] + 0.01, 0.1, ARH.desk[1] + 0.02), { ang: 0.4, I: 0.9 }); } },          // Yes：回信落在她桌上，屋里暖起来；她拆开
          { at: 3, run: () => { arPulse([SX.schedM], 0, 1, 1.4); arGlow([SX.schedM], 0.35); look('chopin', () => arV(ARH.sched[0], 0.13, ARH.sched[1] + 0.03), { ang: 0.4, I: 0.8 }); } },          // many rules in life：作息表上的规矩还是那么多
          { at: 7, run: () => { arGlow([SX.schedM], 0); SX.stackTo = 1; look('bal', () => arTop(SX.alice, -0.06), { ang: 0.4, I: 0.8 }); } },          // But they can help you：摞得乱七八糟的那一堆一样样回到原处，只剩一摞整齐的
          { at: 13, run: () => { const P = SX.alice; poseSet(P, {}); arSit(P, 0); arWalk(P, [[-0.26, 0.1]], 0.5, 0, 0.35); setFace(P, 'proud'); arPulse(SX.alice.mats, 0.2, 0.8, 1.4); } },          // become a better person：她站起来，挺直了身子
        ],
        tableau: Array(2).fill(() => {}),
      },
      p4: {
        anchors: { bal: () => arTop(SX.alice, 0.03), folk: () => arV(-0.05, 0.26, -0.02), chopin: (t) => (/phone/.test(t || '') ? arV(ARC.cub[0], 0.2, ARK.lock[1]) : arV(-0.06, 0.28, -0.02)) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); arPlace('cls'); mood('gold', 0.9); SX.warmTo = 1; arKids(); arTeacher(true); SX.chalkTo = 2; arPhoneTo('cub'); SX.cubTo = 1; SX.cubK = 1; const P = SX.alice; if (P.root.visible && !P.pop?.out) arOut(P); SX.lateIn = 0.3; look('bal', () => arV(ARC.door[0], 0.1, ARC.door[1] + 0.04), { ang: 0.4, I: 0.85 }); } },          // You mustn’t be late for class：教室，已经在上课
          { at: 2, run: () => { SX.cDoorTo = 1; const T = SX.teacher; poseSet(T, {}); arFace(T, ARC.door[0], ARC.door[1]); setFace(T, 'listen'); SX.kids.forEach((K) => { const p = K.root.position, a0 = Math.atan2(ARC.door[0] - p.x, ARC.door[1] - p.z) + Math.PI / 2, a = Math.atan2(Math.sin(a0), Math.cos(a0)), body = THREE.MathUtils.clamp(a * 0.45, -0.7, 0.7); arFace(K, -Math.PI / 2 + body); K.lookTo = THREE.MathUtils.clamp(a - body, -1.1, 1.1); }); } },          // late：门被推开，迟到的她站在门口；老师停下粉笔，全班转过头来等
          { at: 7, run: () => { const P = SX.alice; poseSet(P, { bow: 1 }); setFace(P, 'sad'); } },          // shows：她低头说对不起
          { at: 9, run: () => { const P = SX.alice; poseSet(P, {}); arWalk(P, [ARK.aisle, ARK.front, ARK.seat], 1.6, 0.2, -Math.PI / 2); SX.cDoorTo = 0; arGlow([...SX.teacher.mats, ...SX.kids.flatMap((K) => K.mats)], 0.35); arPulse([...SX.teacher.mats, ...SX.kids.flatMap((K) => K.mats)], 0, 0.8, 1.4); look('folk', () => arV(-0.15, 0.08, 0.0), { ang: 0.6, I: 0.75 }); } },          // for your class and teacher：等着她的全班和老师一起亮（尊重的就是他们）
          { at: 14, run: () => { arGlow([...SX.teacher.mats, ...SX.kids.flatMap((K) => K.mats)], 0); SX.kids.forEach((K) => { K.lookTo = 0; arFace(K, -Math.PI / 2); }); const T = SX.teacher; arFace(T, -Math.PI / 2 - 0.4); poseSet(T, { raise: 0.8 }); setFace(T, 'smile'); const P = SX.alice; poseSet(P, { sit: 1, hold: 0.6 }); arSit(P, 0.036); arFace(P, -Math.PI / 2); setFace(P, 'neutral'); arTint([SX.cubM], 0.9); arTint([SX.phoneM], 0.6); look('chopin', () => arV(ARC.cub[0], 0.08, ARK.lock[1] + 0.01), { ang: 0.35, I: 0.9 }); } },          // You can’t use your phone in class：手机关在柜子里
          { at: 21, run: () => { arTint([SX.cubM], 0.9); SX.chalkTo = 6; SX.classTo = 1; arGlow([SX.chalkM], 0.6); look('folk', () => arV(-0.3, 0.1, -0.03), { ang: 0.6, I: 0.8 }); } },          // because：柜子里的手机和黑板同时亮；粉笔一行行写出来
          { at: 25, run: () => { SX.kids.forEach((K) => { poseSet(K, { sit: 1, hold: 0.6, lean: 0.25 }); }); const P = SX.alice; poseSet(P, { sit: 1, hold: 0.6, lean: 0.25 }); setFace(P, 'focus'); arPulse([SX.chalkM], 0, 1, 1.4); } },          // focus on learning：全班都盯着黑板
          { at: 28, run: () => { arTint([SX.cubM, SX.phoneM], 0); arGlow([SX.chalkM], 0); SX.classTo = 0; } },
          { at: 33, run: () => { arPulse([...SX.alice.uni, ...SX.kids.flatMap((K) => K.uni)], 0, 1, 1.4); look('folk', () => arV(-0.06, 0.08, -0.01), { ang: 0.65, I: 0.75 }); } },          // a uniform：一样的校服
          { at: 34, run: () => { SX.standAll = 1; for (const F of [SX.alice, ...SX.kids]) { poseSet(F, {}); arSit(F, 0); const p = F.root.position; arWalk(F, [[p.x - 0.008, p.z + 0.048]], 0.45, 0.05, -Math.PI / 2); } } },          // because it builds：全班一起站起来，站到课桌边
          { at: 37, run: () => { for (const F of [SX.alice, ...SX.kids]) { arFace(F, 0.0); setFace(F, 'smile'); } arGlow([...SX.alice.uni, ...SX.kids.flatMap((K) => K.uni)], 0.5); SX.classTo = 1; } },          // school spirit：一样的校服站在一起，一起转过来（暖光亮起来）
        ],
        tableau: Array(4).fill(() => {}),
      },
      p5: {
        anchors: { bal: () => arTop(SX.alice, 0.03), chopin: () => arTop(SX.alice, 0.06), folk: () => arV(0.22, 0.24, 0.02) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); arPlace('home'); mood('gold', 0.9); SX.warmTo = 1; const P = SX.alice; poseSet(P, {}); arSit(P, 0); if (P.root.visible && !P.pop?.out) arWalk(P, [ARA.mid], 1.0, 0.2, 0.2); else arPut(P, ...ARA.mid, 0.2, 0.3); setFace(P, 'neutral'); arPhoneTo('desk'); arBallTo('rest'); SX.hwOpen = SX.hwTo = 1; look('bal', () => arTop(P, -0.05), { ang: 0.5, I: 0.7 }); } },          // You can also：回到家，屋里暖光
          { at: 3, run: () => { const P = SX.alice; poseSet(P, { think: 1 }); setFace(P, 'neutral'); } },          // think about：她想一想
          { at: 6, run: () => { const P = SX.alice; setFace(P, 'joy'); const L = [[SX.phoneM], [SX.sofaM], [SX.doorM]]; L.forEach((m, i) => { arPulse(m, i * 0.32, 0.8, 1.2); }); arGlow([SX.phoneM, SX.sofaM, SX.doorM], 0.25); SX.glassTo = 1; arSnd('chime', 1); look('bal', () => arV(0.0, 0.08, 0.0), { ang: 0.7, I: 0.7 }); } },          // the things you can do：手机、沙发、门一样样亮起来（暖光铺开）
          { at: 10, run: () => { arGlow([SX.sofaM, SX.doorM], 0.15); const P = SX.alice; arWalk(P, [[-0.27, 0.12]], 0.6, 0, -Math.PI / 2 - 0.6); SX.phonePick = 0.55; look('chopin', () => arTop(P, -0.07), { ang: 0.35, I: 0.9 }); } },          // You can use your phone at home：她从桌上拿起手机
          { at: 14, run: () => { SX.phoneLitTo = 1; arTint([SX.phoneM], 1); const P = SX.alice; poseSet(P, { hold: 1, bow: 0.3 }); arFace(P, -0.9); setFace(P, 'smile'); } },          // phone at home：屏幕亮了，她笑着看
          { at: 17, run: () => { arTint([SX.phoneM], 0); SX.phoneLitTo = 0; SX.phoneAt = 'desk'; const P = SX.alice; arWalk(P, [ARA.deskSeat], 0.45, 0, -Math.PI / 2); SX.sitDesk = 0.45; look('chopin', () => arV(ARH.desk[0], 0.1, ARH.desk[1]), { ang: 0.4, I: 0.9 }); } },          // You can relax：先把作业写完
          { at: 19, run: () => { SX.hwTo = 0; arTint([SX.hwCoverM], 0.9); } },          // （作业本合上）
          { at: 20, run: () => { arTint([SX.hwCoverM], 0); const P = SX.alice; poseSet(P, {}); arSit(P, 0); arWalk(P, [[-0.15, 0.17], ARA.sofaSeat], 0.9, 0.05, 0); look('chopin', () => arV(ARH.sofa[0], 0.06, ARH.sofa[1]), { ang: 0.45, I: 0.9 }); } },          // after you finish your homework：才去沙发
          { at: 22, run: () => { const P = SX.alice; poseSet(P, { sit: 1, back: 0.8 }); arSit(P, 0.03); setFace(P, 'joy'); arTint([SX.sofaM], 0.6); } },          // relax：窝进沙发里
          { at: 25, run: () => { arTint([SX.sofaM], 0); SX.calWeTo = 1; arTint(SX.calDays.filter((d) => d.c >= 5).map((d) => d.m), 1); look('chopin', () => arV(ARH.cal[0], 0.1, ARH.cal[1] + 0.03), { ang: 0.35, I: 0.85 }); } },          // And：日历翻到周末
          { at: 26, run: () => { SX.doorTo = 1; arTint([SX.doorM], 1); const P = SX.alice; poseSet(P, {}); arSit(P, 0); arWalk(P, [[0.2, 0.17], ARA.byDoor], 0.55, 0.05, Math.PI / 2, { run: true }); SX.ballPick = 0.55; } },          // you can：前门打开；她起身拿上篮球
          { at: 28, run: () => { SX.wallsOut = 1; arPlace('park'); SX.sunTo = 1; mood('gold', 1.4); const P = SX.alice; arWalk(P, [[0.2, 0.06], ARP.alice], 1.1, 0.3, Math.PI / 2, { run: true }); const [a, b] = SX.friends; arPut(a, 0.5, -0.05, -Math.PI / 2, 0.4); arPut(b, 0.52, 0.12, -Math.PI / 2, 0.5); arWalk(a, [ARP.f1], 1.2, 0.5, -Math.PI / 2 - 0.4); arWalk(b, [ARP.f2], 1.1, 0.6, -Math.PI / 2); setFace(a, 'joy'); setFace(b, 'joy'); look('folk', () => arV(0.16, 0.08, 0.02), { ang: 0.7, I: 0.8 }); } },          // hang out：墙退下去，周末的户外铺开；朋友们跑过来
          { at: 31, run: () => { arTint([SX.doorM], 0); arTint(SX.calDays.map((d) => d.m), 0); for (const F of SX.friends) poseSet(F, { wave: 1 }); } },          // with friends
          { at: 32, run: () => { const P = SX.alice; setFace(P, 'joy'); SX.passT = 0; } },          // at weekends：周末的阳光里，三个人传起球来
        ],
        tableau: Array(4).fill(() => {}),
      },
      p6: {
        anchors: { chopin: (t) => (/world/.test(t || '') ? arV(-0.4, 0.3, -0.18) : arV(-0.0, 0.3, 0.0)) },
        beats: [
          { at: 0, run: () => { arStart(); arReset(); arPlace('desk'); arOut(SX.alice); mood('gold', 0.9); SX.warmTo = 1; SX.bigLampTo = 1; look('chopin', () => arV(-0.05, 0.04, 0.0), { ang: 0.8, I: 0.6 }); } },          // I know it’s hard：她的书桌上：作业本、圆规、直角尺、地球仪、Dr Know 的回信
          { at: 5, run: () => { arGlow([SX.compM, SX.sqM], 0.35); arPulse([SX.compM, SX.sqM], 0, 1, 1.2); } },          // rules：圆规和直角尺（规和矩）
          { at: 9, run: () => { arGlow([SX.compM, SX.sqM], 0); SX.globeSpin = 1; arGlow([SX.bigGlobeM], 0.6); look('chopin', () => arV(-0.42, 0.1, -0.2), { ang: 0.4, I: 0.9 }); } },          // make the world better：地球仪亮起来、慢慢转
          { at: 13, run: () => { arGlow([SX.bigGlobeM], 0.2); look('chopin', () => arV(0.0, 0.03, 0.0), { ang: 0.8, I: 0.75 }); } },          // Remember
          { at: 14, run: () => { SX.compTo = 1; arTint([SX.compM], 0.6); } },          // No rules：圆规转一圈，画出一个圆
          { at: 16, run: () => { SX.sqTo = 1; arTint([SX.compM], 0); arTint([SX.sqM], 0.6); } },          // no order：直角尺画出一个方，停住
        ],
        tableau: Array(2).fill(() => {}),
      },
    };
    const arPhoneTarget = () => {          // 手机在哪：手里、桌上、柜子里
      const P = SX.alice;
      if (SX.phoneAt === 'hand') return { p: toTH(P.hand[1], 0, 0.04 * P.H, 0.03 * P.H), r: [-0.9, P.root.rotation.y, 0], ok: P.root.visible && !P.pop?.out };
      if (SX.phoneAt === 'desk') return { p: arV(ARH.desk[0] + 0.012, ARGY + 0.0815, ARH.desk[1] - 0.04), r: [-Math.PI / 2, 0, 0.3], ok: SX.pc.desk.to > 0 };
      if (SX.phoneAt === 'cub') return { p: SX.cubAt, r: [0, 0, 0], ok: SX.pc.cls.to > 0 };
      return { p: null, ok: false };
    };
    const arBallTarget = () => {          // 篮球在哪：门边、手里、传来传去
      const A = SX.alice, F = [A, ...SX.friends];
      if (SX.ballMode === 'rest') return { p: arV(ARH.ball[0], ARGY + 0.016, ARH.ball[1]), ok: SX.pc.walls.to > 0 };
      if (SX.ballMode === 'hold') return { p: toTH(A.spine, 0, 0.2 * A.H, 0.2 * A.H), ok: A.root.visible && !A.pop?.out };
      if (SX.ballMode === 'pass') { const T = SX.passT, seg = Math.floor(T / 0.9) % 3, k = (T % 0.9) / 0.9, h = (G2) => toTH(G2.spine, 0, 0.2 * G2.H, 0.2 * G2.H), p = h(F[seg]).lerp(h(F[(seg + 1) % 3]), k); p.y += Math.sin(k * Math.PI) * 0.06; return { p, ok: true }; }
      return { p: null, ok: false };
    };
    const arCarry = (o, key, tgt, dt) => {          // 换位置时从原处滑过去（0.4 秒），不跳
      const u = o.userData; if (u.at !== key) { u.at = key; u.from = o.position.clone(); u.b = o.visible ? 0 : 1; }
      u.b = Math.min(1, (u.b ?? 1) + dt / 0.4); if (tgt.p) { if (u.b < 1) o.position.lerpVectors(u.from, tgt.p, ease(u.b)); else o.position.copy(tgt.p); }
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      // 布景沉下去时也一起收小，不剩一块扁的最后一下消失
      for (const k of ['bed', 'desk', 'dining', 'piano', 'sofa', 'gate', 'park', 'still']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走路、转身、坐下、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); F.walkOn = k < 1 ? (w.run ? 'run' : 'walk') : null; if (k >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.seatK = damp(F.seatK ?? 0, F.seat || 0, 6, dt);
        F.pz = F.pz || {}; if (F.walkOn) { const key = F.walkOn; if (!F.pz[key]) { F.pzKeep = F.pz.walk || F.pz.run ? F.pzKeep : F.pz; poseSet(F, { [key]: 1, ...(F.pzKeep?.hold ? { hold: F.pzKeep.hold } : {}) }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.baseY = ARGY + F.seatK; poseTick(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * (F.walkOn === 'run' ? 14 : 3)) * (F.walkOn === 'run' ? 0.3 : 0.05);
      }
      const A = SX.alice;
      // 外套：脱下来、挂进柜子
      SX.jacketK = damp(SX.jacketK, SX.jacketTo, 2.2, dt);
      { const on = A.jacketOn === 0 ? 0 : 1 - SX.jacketK; for (const j of A.jacket) { j.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * on)); j.visible = on > 0.02; } if (SX.jacketK > 0.5 && SX.jacketHung.userData.want !== 1) arShow(SX.jacketHung, 1); }
      // 作息表：一条条写上去
      { SX.schedN = Math.min(SX.schedTo, SX.schedN + dt * 7); SX.schedRows.forEach((r, i) => { const k = clamp01(SX.schedN - i); r.scale.x = Math.max(0.001, ease(k)); }); SX.schedHot = damp(SX.schedHot ?? 0, SX.schedHotTo ?? 0, 4, dt); if (SX.schedRows[1]) for (const i of [1, 4]) SX.schedRows[i].material.color.setRGB(arL(0.35, 0.91, SX.schedHot), arL(0.4, 0.45, SX.schedHot), arL(0.5, 0.16, SX.schedHot)); }
      // 床：被子从揉成一团铺平，枕头摆正
      SX.make = damp(SX.make, SX.makeTo, 2.5, dt); { const k = SX.make; SX.blkFlat.scale.set(Math.max(0.001, arL(0.55, 1, k)), 1, Math.max(0.001, arL(0.6, 1, k))); SX.blkFlat.position.x = arL(0.02, 0, k); SX.blkHeap.forEach((h, i) => { h.visible = k < 0.98; h.position.y = 0.008 * (1 - k); h.scale.y = Math.max(0.001, h.userData.sy ??= h.scale.y) * (1 - k); }); SX.pillow.rotation.y = arL(0.5, 0, k); SX.pillow.position.z = arL(0.01, 0, k); }
      // 早饭的热气
      SX.steam.forEach((s) => { const on = SX.steamOn && SX.pc.dining.to > 0; if (!on) { s.visible = false; return; } s.visible = true; const ph = (SX.padT * 0.45 + s.userData.ph) % 1; s.position.set(-0.025 + Math.sin(ph * 6 + s.userData.ph * 9) * 0.004, 0.09 + ph * 0.05, 0.01); s.scale.setScalar(0.6 + ph * 1.6); s.material.opacity = 0.35 * Math.sin(ph * Math.PI); });
      // 校门：钟走到 7:30；伸缩门往左合拢
      SX.clockK = damp(SX.clockK, SX.clockTo, 1.6, dt); { const mins = arL(24, 30, SX.clockK); SX.minH.rotation.z = -mins / 60 * Math.PI * 2; SX.hourH.rotation.z = -(7 + mins / 60) / 12 * Math.PI * 2; }
      { if (SX.gateTo > SX.gateK) SX.gateK = Math.min(SX.gateTo, SX.gateK + dt / 1.8); else SX.gateK = SX.gateTo; const span = (ARGATE.r - 0.025) - (ARGATE.l + 0.025), n = SX.gateSegs.length, k = ease(SX.gateK), sp = arL(0.006, span / (n - 1), k); SX.gateSegs.forEach((s, i) => { s.position.x = -i * sp; s.children.forEach((c, ci) => { if (ci === 1 || ci === 2) { c.rotation.z = (ci === 1 ? 1 : -1) * Math.atan2(sp * 1.4 + 0.002, 0.05) ; c.position.x = -sp / 2; } }); }); }
      // 储物柜：柜门开合；手机的位置
      SX.cubK = damp(SX.cubK, SX.cubTo, 6, dt); SX.cubDoor.rotation.y = arL(-1.9, 0, SX.cubK); if (SX.cubTo === 1 && SX.cubK > 0.92 && !SX.clicked) { SX.clicked = true; arSnd('click'); } if (SX.cubTo < 1) SX.clicked = false;
      if (SX.phonePick != null) { SX.phonePick -= dt; if (SX.phonePick <= 0 || FF) { SX.phonePick = null; SX.phoneAt = 'hand'; } }
      { const T = arPhoneTarget(); arCarry(SX.phone, SX.phoneAt, T, dt); if (T.r) SX.phone.rotation.set(...T.r); arShowTick(SX.phone, T.ok, dt); }
      SX.phoneLit = damp(SX.phoneLit, SX.phoneLitTo, 5, dt); SX.phoneScr.emissiveIntensity = SX.phoneLit * 1.2;
      // 书桌：写作业（手一下下动）、本子合上；台灯
      SX.hwOpen = damp(SX.hwOpen, SX.hwTo, 4, dt); SX.hwCover.rotation.x = arL(0, -2.9, SX.hwOpen);
      if (SX.writeK && A.root.visible) { const k = Math.sin(t * 16) * 0.12; A.el[1].rotation.x += k; }
      SX.lamp = damp(SX.lamp ?? 0, SX.lampTo ?? 0, 2, dt); SX.lampPool.material.opacity = 0.55 * SX.lamp * (SX.pc.desk.g.visible ? clamp01(SX.pc.desk.t) : 0);
      // awful：作业、琴谱一本本摞起来；回信后回到一摞整齐的
      { SX.stackN = SX.stackTo > SX.stackN ? Math.min(SX.stackTo, SX.stackN + dt * 3.2) : Math.max(SX.stackTo, SX.stackN - dt * 4); SX.stack.forEach((b, i) => { const k = clamp01(SX.stackN - i); b.visible = k > 0.01; b.scale.setScalar(Math.max(0.001, back(k))); }); }
      // 钢琴：弹琴（手在琴键上起落、几个音飘出来）
      if (SX.pianoK && A.root.visible) { for (const i of [0, 1]) A.el[i].rotation.x += Math.max(0, Math.sin(t * 11 + i * 1.7)) * 0.25; if ((SX.noteT = (SX.noteT ?? 0) + dt) > 0.35) { SX.noteT = 0; const n = SX.notes[SX.noteI++ % SX.notes.length]; n.visible = true; n.userData.t = 0; n.position.set(ARH.piano[0] - 0.02, 0.12, ARH.piano[1] + (Math.random() - 0.5) * 0.08); } }
      for (const n of SX.notes) { if (!n.visible) continue; n.userData.t += dt; const k = n.userData.t / 1.4; if (k >= 1) { n.visible = false; continue; } n.position.y += dt * 0.04; n.position.x -= dt * 0.02; n.material.opacity = 0.7 * Math.sin(k * Math.PI); }
      // 篮球：靠在门边、拿在手里、运球、投篮传球
      if (SX.ballPick != null) { SX.ballPick -= dt; if (SX.ballPick <= 0 || FF) { SX.ballPick = null; SX.ballMode = 'hold'; poseSet(A, { hold: 1 }); } }
      if (SX.ballDrop != null) { SX.ballDrop -= dt; if (SX.ballDrop <= 0 || FF) { SX.ballDrop = null; SX.ballMode = 'rest'; } }
      if (SX.passT != null && SX.ballMode === 'hold' && SX.pc.park.to > 0 && !A.mv) { SX.ballMode = 'pass'; SX.passT = 0; for (const F of [A, ...SX.friends]) poseSet(F, { hold: 1 }); }
      if (SX.ballMode === 'pass') { SX.passT += dt; for (const G2 of [A, ...SX.friends]) if (!G2.mv) arFace(G2, SX.ball.position.x, SX.ball.position.z); }
      { const T = arBallTarget(); arCarry(SX.ball, SX.ballMode, T, dt); arShowTick(SX.ball, T.ok, dt); }
      arShowTick(SX.letter, SX.pc.desk.to > 0, dt);
      { const J = SX.jacketHung; J.position.copy(SX.hookAt); J.position.y -= 0.004; arShowTick(J, SX.pc.cls.to > 0, dt); }
      { const W = SX.pc.walls.g, k = SX.wallsOut && SX.pc.walls.to === 0 ? ease(clamp01(1 - W.scale.y)) : 0; W.scale.x = 1 + 0.7 * k; W.scale.z = 1 + 0.5 * k; if (SX.pc.walls.to > 0) SX.wallsOut = 0; }          // 周末：家里的墙往两边退开
      // 门：前门打开（can）；教室前门被推开
      SX.doorK = damp(SX.doorK, SX.doorTo, 3, dt); SX.doorJ.rotation.y = -SX.doorK * 1.5;
      SX.cDoorK = damp(SX.cDoorK, SX.cDoorTo, 4, dt); SX.cDoorJ.rotation.y = -SX.cDoorK * 1.6;
      // 迟到：她在门外，门开了才进来
      if (SX.lateIn != null) { SX.lateIn -= dt; if (SX.lateIn <= 0 || FF) { SX.lateIn = null; arPut(A, ...ARK.outside, 0, 0); arWalk(A, [ARK.inDoor], 0.8, 1.0, 0); setFace(A, 'surprise'); } }
      // 黑板上的粉笔字
      { SX.chalkN = SX.chalkTo > SX.chalkN ? Math.min(SX.chalkTo, SX.chalkN + dt * 2.2) : Math.max(SX.chalkTo, SX.chalkN - dt * 6); SX.chalk.forEach((c, i) => { const k = clamp01(SX.chalkN - i); c.scale.z = Math.max(0.001, k); c.position.z = c.userData.z0 + c.userData.L * k / 2; }); }
      // 日历：工作日 / 周末
      SX.calWk = damp(SX.calWk, SX.calWkTo, 4, dt); SX.calWe = damp(SX.calWe, SX.calWeTo, 4, dt);
      // 回信：落到桌上、展开
      { SX.letterK = damp(SX.letterK, SX.letterTo, 2.2, dt); const L = SX.letter, k = SX.letterK; if (SX.letterTo > 0 && L.userData.want !== 1) arShow(L, 1); if (L.visible) { L.position.set(ARH.desk[0] + 0.008, ARGY + 0.0815 + (1 - ease(k)) * 0.12, ARH.desk[1] + 0.035); L.rotation.set(0, 0.4 * (1 - k), 0); SX.letterSheet.scale.setScalar(Math.max(0.001, clamp01((k - 0.6) / 0.4))); } }
      // 光：窗外的天光（清冷 → 暖），台灯、阳光
      { SX.warm = damp(SX.warm, SX.warmTo, 1.2, dt); const w = SX.warm, night = nightness(); SX.glassM.emissive.setRGB(arL(0.78, 1.0, w), arL(0.86, 0.84, w), arL(0.94, 0.6, w)); SX.glassM.emissiveIntensity = arL(0.55, 0.75, w) * (1 - 0.55 * night); SX.cGlassM.emissive.copy(SX.glassM.emissive); }
      SX.sunK = damp(SX.sunK, SX.sunTo, 1.2, dt); { const pk = SX.pc.park.g.visible ? clamp01(SX.pc.park.t) : 0; SX.sunPool.visible = SX.sunK * pk > 0.01; SX.sunPool.material.opacity = 0.45 * SX.sunK * pk; }
      SX.classK = damp(SX.classK, SX.classTo, 2, dt); { const pk = SX.pc.cls.g.visible ? clamp01(SX.pc.cls.t) : 0; SX.classPool.visible = SX.classK * pk > 0.01; SX.classPool.material.opacity = 0.4 * SX.classK * pk; }
      { const k = Math.max(0.001, ease(clamp01((SX.pc.still.t - 0.15) / 0.6))); SX.nb.scale.set(k, 1, k); SX.ltBig.scale.set(k, 1, k); }          // 平放的本子和信跟着桌面一起从中间铺开
      // 最后一段：圆规转一圈画出圆；直角尺画出方（两条直角边，翻过去再两条）
      { SX.bigLamp = damp(SX.bigLamp ?? 0, SX.bigLampTo ?? 0, 1.5, dt); SX.bigPool.material.opacity = 0.5 * SX.bigLamp * (SX.pc.still.g.visible ? clamp01(SX.pc.still.t) : 0);
        if (SX.globeSpin) SX.bigGlobeSph.rotation.y += dt * 0.6;
        if (SX.compTo > SX.compK) SX.compK = Math.min(SX.compTo, SX.compK + dt / 0.8); else SX.compK = Math.max(SX.compTo, SX.compK - dt / 0.4); const ck = ease(SX.compK); SX.compass.rotation.y = ck * Math.PI * 2; { const n = Math.floor(SX.circ.n * ck / 3) * 3; SX.circ.a.geometry.setDrawRange(0, n); SX.circ.b.geometry.setDrawRange(0, n); }
        if (SX.sqTo > SX.sqK) SX.sqK = Math.min(SX.sqTo, SX.sqK + dt / 0.45); else SX.sqK = Math.max(SX.sqTo, SX.sqK - dt / 0.4); const sk = SX.sqK; SX.pencil.visible = sk > 0 && sk < 1;
        { const seg = Math.min(3, Math.floor(sk * 4)), f = sk * 4 - seg; SX.sqLines.forEach((T, i) => { const k = i < seg ? 1 : i === seg ? f : 0; const n = Math.floor(T.n * k / 3) * 3; T.a.geometry.setDrawRange(0, n); T.b.geometry.setDrawRange(0, n); });
          const [s0, s1, t0, t1] = [ARD.sq[0] - ARD.S / 2, ARD.sq[0] + ARD.S / 2, ARD.sq[1] - ARD.S / 2, ARD.sq[1] + ARD.S / 2];          // 直角尺：先靠着左下角（画下边和左边），再转过去靠着右上角（画上边和右边）
          if (sk > 0) { const p0 = SX.sqPts[seg], p1 = SX.sqPts[seg + 1] || p0; SX.pencil.position.set(arL(p0[0], p1[0], sk >= 1 ? 1 : f), 0.022, arL(p0[1], p1[1], sk >= 1 ? 1 : f)); }
          const second = sk >= 0.5; SX.square.rotation.y = arL(SX.square.rotation.y, second ? Math.PI : 0, Math.min(1, dt * 16)); const tx = second ? s1 : s0, tz = second ? t0 : t1; SX.square.position.x = arL(SX.square.position.x, tx, Math.min(1, dt * 16)); SX.square.position.z = arL(SX.square.position.z, tz, Math.min(1, dt * 16)); }
        SX.lineGlowTo = (SX.compK >= 1 ? 0.5 : 0) + (SX.sqK >= 1 ? 0.5 : 0); SX.lineGlow = damp(SX.lineGlow, SX.lineGlowTo, 3, dt); SX.lineGlowM.opacity = 0.75 * Math.min(1, SX.lineGlow * 1.6); }
      // 亮：常亮 + 脉冲；强调色
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(ARWARM); m.emissiveIntensity = v; } }
      for (const m of SX.tintM) { const u = m.userData; const old = u.tk; u.tk = damp(u.tk, u.tkTo, 4, dt); if (Math.abs(u.tk - old) > 1e-4 || u.tk > 0.001) { ARTMP.copy(u.c0).lerp(ARACC, u.tk * 0.85); m.color.copy(ARTMP); if (u.base) u.base.copy(ARTMP); } }
      // 日历：工作日一排、周末两格（亮的那几格）
      for (const d of SX.calDays) { const v = d.c < 5 ? SX.calWk : SX.calWe; if (v > 0.01 && d.m.userData.tk < v * 0.9 && d.m.userData.tkTo < v) d.m.userData.tkTo = Math.max(d.m.userData.tkTo, v * 0.9); }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const vis = (F) => F.root.visible && !F.pop?.out, A = SX.alice.root, kids = SX.kids.filter(vis).map((K) => K.root), T = SX.teacher.root, fr = SX.friends.filter(vis).map((F) => F.root), pc = SX.pc;
      return {
        alice: [A], uniform: SX.alice.uniMesh, uniforms: [...SX.alice.uniMesh, ...SX.kids.filter(vis).flatMap((K) => K.uniMesh)], morning: [SX.bedWin], rules: [SX.sched], bed: [pc.bed.g], breakfast: [SX.food], gate: [pc.gate.g], clock: [SX.clock], school: [pc.gate.to > 0 ? pc.gate.g : pc.cls.g],
        phone: [SX.phone], locker: [SX.cubDoor, SX.phone], class: [...kids, T], classOnly: kids, teacher: [T], homework: [SX.hw], basketball: [SX.ball], piano: [SX.pianoBody, SX.pianoBench], friends: fr.length ? fr : [SX.friends[0].root, SX.friends[1].root], weekdays: [SX.cal], weekends: pc.park.to > 0 ? [pc.park.g] : [SX.cal],
        letter: [SX.letter], door: [SX.cDoorJ], board: [SX.board, ...kids], home: [pc.walls.g], sofa: [pc.sofa.g], frontDoor: [SX.doorJ], park: [pc.park.g], stack: [...SX.stack, A],
        tools: [SX.compass, SX.square], compass: [SX.compass], square: [SX.square], order: [SX.circ.a, SX.sqLines[0].a, SX.sqLines[1].a, SX.sqLines[2].a, SX.sqLines[3].a, SX.compass, SX.square], world: [SX.bigGlobe], deskTop: [pc.still.g],
        canThings: [SX.phone, pc.sofa.g, SX.doorJ],
        late: [SX.clock, SX.gate], focusWhy: [SX.cubDoor, SX.phone, SX.board],
      };
    };
