    // ── My Favourite Animal: The Elephant（七下 Unit 1 Section B 1b，马莉的帖子）：一个巧思——形容词就是看得见的样子。
    //   台上一直是马莉的泰国：林边、一条河（中间一汪深水）、林子前一棵孤零零的大树。一个亚洲象家庭（象妈妈、姨妈、小象），马莉在旁边。课文按思维导图那几块走，台上换主角，不换地方。
    //   形容词都落在看得见的样子上：strong 象妈妈用额头把大树顶弯；clever 姨妈用折下的树枝赶背上的苍蝇（亚洲象真会这样做，见词表）；huge 马莉站在象腿边上比；
    //   large ears 耳朵扇开（亚洲象的耳朵比非洲象小，扇开时才看得出大）；long trunks 鼻子伸直；heavy 粗木头压得鼻子卷紧、头往下沉；playful 小象在水里踩水、象妈妈喷水；
    //   great swimmers 姨妈游进深水，只露头顶和举起来的鼻子；kind 象妈妈用鼻子摸小象。
    //   1 马莉转过来打招呼，林边和河长出来；三头象从林子里走出来；小象凑到马莉身边；because：理由（强壮、聪明）和喜欢它们的人一起亮；3 月 13 日泰国大象日，一桌水果
    //   2 狗和鸡在旁边（different from）；马莉站在象妈妈腿边（huge）；耳朵、鼻子；象妈妈用鼻子卷起一根粗木头搬走
    //   3 到河边：小象踩水、象妈妈喷水、马莉也在水边玩（like us）；姨妈游泳；一头多年不见的象从林子里出来，和象妈妈鼻子缠在一起；它径直去吃竹子（记得有吃的地方），河里那汪水也亮（有水的地方）；
    //     姨妈趴下不舒服，象妈妈和老朋友过来用鼻子摸它；小象爬不上岸，象妈妈从后面把它推上去
    //   4 林边长出一座佛塔，门口两尊石象（泰国的文化）；However：光冷下来；林子里走出一头长象牙的公象；树一棵棵倒下只剩树桩；为了象牙：公象暗下去、淡掉，摊子上摆出象牙制品（不演杀戮、不出武器）；
    //     Let’s save the forests：树桩上长回树，象牙制品退回去；Every elephant counts：大象一头一头亮起来，马莉在它们旁边
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xe8902a;
    const SX = { pops: new Set(), all: [], els: [], padT: 0, glowM: new Set(), pulses: [] };
    const elV = (x, y, z) => new V3(x, y, z);
    const elInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const elOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const elL = (a, b, k) => a + (b - a) * k;
    const elSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const elRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const ELGY = 0.018, ELWY = 0.011;          // 地面、水面的高度
    const ELWARM = new THREE.Color(0xffc068);
    // ── 几何：几块小零件合成一块（顶点色）；静止的东西按材质合成一个网格画
    const elMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(elV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), elV(sx, sy, sz));
    const elMerge = (parts, keepUv = false) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && !(keepUv && k === 'uv')) q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = keepUv ? new Float32Array(n * 2) : null; let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (uv && q.attributes.uv) uv.set(q.attributes.uv.array, o * 2); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
    };
    const elPlain = (parts, keepUv = false) => { const g = elMerge(parts.map(([a, b]) => [a, b, 0xffffff]), keepUv); g.deleteAttribute('color'); return g; };
    const ELVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const elGlowable = (m) => { m.emissive.copy(ELWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; SX.glowM.add(m); return m; };
    const ELSPH = new THREE.SphereGeometry(1, 16, 12), ELSPH6 = new THREE.SphereGeometry(1, 8, 6), ELCYL6 = new THREE.CylinderGeometry(1, 1, 1, 6), ELCYL10 = new THREE.CylinderGeometry(1, 1, 1, 10), ELBOX = new THREE.BoxGeometry(1, 1, 1), ELCONE = new THREE.ConeGeometry(1, 1, 8), ELICO = new THREE.IcosahedronGeometry(1, 1);
    // ── 地面：从书页上隆起的一块，右边一条河（中间一汪深水，大象在那儿游泳）
    const ELRVX = (z) => 0.315 + 0.032 * Math.sin((z + 0.3) * 6.0);
    const ELRVW = (z) => (0.058 + 0.062 * Math.exp(-(((z - 0.0) / 0.13) ** 2))) * Math.sqrt(clamp01((0.24 - z) / 0.12)) * clamp01((z + 0.33) / 0.05);
    const elH = (x, z) => { const w = ELRVW(z); if (w < 1e-4) return ELGY; const d = 1 - elSS(w * 0.5, w * 1.05, Math.abs(x - ELRVX(z))); return ELGY - (ELGY - 0.0012) * d; };
    const elBase = () => pageBase({ rx: 0.62, rz: 0.40, h: elH, wob: 0.08, seed: 7, color: 0xc2c8ad, rise: 0.16 });
    const elWaterTex = () => { const t = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#7a98a8'; x.fillRect(0, 0, w, h); const r = elRand(5);
        for (let i = 0; i < 90; i++) { const px = r() * w, py = r() * h, l = 20 + r() * 70; x.strokeStyle = `rgba(${r() < 0.6 ? '232,241,246' : '112,136,150'},${0.16 + r() * 0.2})`; x.lineWidth = 2 + r() * 2.5; for (const dy of [-h, 0, h]) { x.beginPath(); x.moveTo(px - 3, py + dy); x.bezierCurveTo(px, py + dy + l * 0.3, px + 3, py + dy + l * 0.6, px, py + dy + l); x.stroke(); } } }, [1, 1]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const elRiver = () => {
      const g = new THREE.Group(), pos = [], uv = [], idx = [], N = 70, z0 = -0.33, z1 = 0.24;
      for (let i = 0; i <= N; i++) { const z = z0 + (z1 - z0) * (i / N), w = ELRVW(z) * 0.98, c = ELRVX(z); for (const s of [-1, 0, 1]) { pos.push(c + s * w, ELWY, z); uv.push((s + 1) * 0.25, z * 2.2); } }
      for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) { const a = i * 3 + s, b = a + 1, c2 = a + 3, d = a + 4; idx.push(a, c2, b, b, c2, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      SX.waterTex = elWaterTex();
      const wm = envM(0xffffff, 0.35, { map: SX.waterTex }); wm.userData.inkFg = true; const m = new THREE.Mesh(geo, wm); m.receiveShadow = true; m.castShadow = false; m.userData.noOutline = true; m.userData.noFrame = true; g.add(m); SX.water = m;
      return g;
    };
    // ── 树：树干一块、树冠几团（顶点色合成一块）；林边能倒下的树分成树桩和上面两块
    const elTreeParts = (seed, h, cut = 0.03) => {
      const r = elRand(seed), up = [], st = [], lean = (r() - 0.5) * 0.12, tc = [0x6d6152, 0x5f5446][Math.floor(r() * 2)];
      st.push([ELCYL6, elMx(0, cut / 2, 0, 0, 0, 0, 0.016, cut, 0.016), tc], [ELCYL6, elMx(0, cut + 0.0008, 0, 0, 0, 0, 0.0155, 0.0016, 0.0155), 0xb8a283]);
      const th = h * 0.55; up.push([new THREE.CylinderGeometry(0.009, 0.0155, 1, 7), elMx(Math.sin(lean) * th / 2, cut + th / 2, 0, 0, 0, -lean, 1, th, 1), tc]);
      for (const s of [-1, 1]) { const a = s * (0.55 + r() * 0.3), L = 0.07 + r() * 0.04, y0 = cut + th * (0.55 + r() * 0.2); up.push([ELCYL6, elMx(Math.sin(a) * L / 2, y0 + Math.cos(a) * L / 2, 0, 0, 0, -a, 0.004, L, 0.004), tc]); }
      const cy = cut + th + h * 0.08, GR = [0x6c8758, 0x7a9563, 0x5d7a4c, 0x86a06c];
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + r(), d = i === 0 ? 0 : 0.045 + r() * 0.03, rr = (i === 0 ? 0.075 : 0.052 + r() * 0.026) * (h / 0.32); up.push([ELICO, elMx(Math.sin(lean) * th + Math.cos(a) * d, cy + (i === 0 ? 0.035 : (r() - 0.3) * 0.05), Math.sin(a) * d * 0.8, r(), r(), r(), rr, rr * 0.82, rr), GR[Math.floor(r() * GR.length)]]); }
      return { up, st };
    };
    const elTreeGeo = (seed, h) => { const { up, st } = elTreeParts(seed, h); return elMerge([...st, ...up]); };
    const elStumpGeo = () => elMerge([[ELCYL6, elMx(0, 0.015, 0, 0, 0, 0, 0.016, 0.03, 0.016), 0x655a4b], [ELCYL6, elMx(0, 0.0308, 0, 0, 0, 0, 0.0155, 0.0016, 0.0155), 0xc4ad8c]]);
    // 竹子一丛（课文 food：大象记得有吃的地方）
    const elBamboo = () => {
      const rand = elRand(31), group = new THREE.Group();
      const material = elGlowable(elInk(ELVC(0.85)));
      SX.bambooMat = material;
      // 一根竹秆及其叶子共用一个网格，细长道具按各自的轮廓拾取。
      for (let i = 0; i < 11; i++) {
        const angle = rand() * 6.28, radius = rand() * 0.03, h = 0.24 + rand() * 0.12;
        const lean = (rand() - 0.5) * 0.35, x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
        const parts = [[ELCYL6, elMx(x + Math.sin(lean) * h / 2, h / 2, z, 0, 0, -lean, 0.003, h, 0.003), 0x8a9a52]];
        for (let k = 0; k < 4; k++) {
          const y = h * (0.45 + k * 0.17), side = k % 2 ? 1 : -1;
          parts.push([ELSPH6, elMx(x + Math.sin(lean) * y + 0.012 * side, y, z, 0, rand() * 3, 0.5 * side, 0.022, 0.003, 0.007), k % 2 ? 0x6f8f4a : 0x7f9d56]);
        }
        const stem = new THREE.Mesh(elMerge(parts), material);
        stem.castShadow = true;
        stem.userData.noFrame = true;
        stem.position.y = SX.base.heightAt(...EL3.bamboo);
        group.add(stem);
      }

      return group;
    };
    // ── 林子：后面一片成片画（InstancedMesh），林边一排能倒下、能长回来的树
    const ELFRONT = [[-0.49, -0.2, 0.31, 3], [-0.37, -0.26, 0.33, 5], [-0.06, -0.215, 0.3, 8], [0.07, -0.24, 0.32, 11], [0.18, -0.205, 0.29, 13], [0.45, -0.22, 0.3, 17]];
    const ELLT = { x: -0.375, z: 0.1, h: 0.34 };          // 林子前那棵孤零零的大树（象妈妈用额头顶弯它）
    const ELTEMPLE = { x: -0.33, z: -0.14 };
    const elForest = () => {
      const g = new THREE.Group(), r = elRand(9), spots = [];
      for (let i = 0; i < 80 && spots.length < 30; i++) { const x = -0.53 + r() * 1.06, z = -0.34 + r() * 0.1; if (SX.base.heightAt(x, z) < 0.003 || (x > 0.22 && x < 0.41)) continue; if (Math.abs(x - ELTEMPLE.x) < 0.08 && z > -0.3) continue; if (Math.abs(x + 0.24) < 0.05 && z > -0.27) continue; if (Math.hypot(x - 0.11, z + 0.28) < 0.15) continue; if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.055)) continue; spots.push([x, z, 0.29 + r() * 0.07, r() * 6.28]); }
      for (const [x, z] of [[0.47, -0.21], [0.5, -0.15]]) spots.push([x, z, 0.28 + r() * 0.05, r() * 6.28]);
      const tg = elTreeGeo(2, 0.4), mat = envM(0xffffff, 0.9, { vertexColors: true });
      const im = new THREE.InstancedMesh(tg, mat, spots.length); im.castShadow = true; im.receiveShadow = true; im.raycast = () => {}; im.userData.noFrame = true;
      const sm = new THREE.InstancedMesh(elStumpGeo(), envM(0xffffff, 0.9, { vertexColors: true }), spots.length); sm.raycast = () => {}; sm.userData.noFrame = true; sm.castShadow = false;
      SX.back = { im, sm, spots, k: spots.map(() => 1), to: spots.map(() => 1), d: spots.map(() => 0), dirty: true };
      g.add(im, sm);
      // 林边的树：树桩一块、上面一块（轴心在锯口），能倒下、能长回来
      SX.front = [];
      const mkTree = (x, z, h, seed, solo) => { const { up, st } = elTreeParts(seed, h), tm = elGlowable(ELVC(0.88)); if (solo) tm.userData.inkFg = true; const T = { g: new THREE.Group(), fall: 0, fallTo: 0, dir: solo ? -1 : (seed % 2 ? 1 : -1), gone: 0, goneTo: 0, grow: 1, growTo: 1, d: 0, bend: 0, bendTo: 0, h, x, z, mat: tm };
        T.g.position.set(x, SX.base.heightAt(x, z), z); T.stump = new THREE.Mesh(elMerge(st), tm); T.piv = joint(T.g, 0, 0.03, 0); const um = elMerge(up); um.translate(0, -0.03, 0); T.up = new THREE.Mesh(um, tm); T.piv.add(T.up);
        for (const m of [T.stump, T.up]) { m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; }
        T.g.add(T.stump); g.add(T.g); return T; };
      for (const [x, z, h, s] of ELFRONT) SX.front.push(mkTree(x, z, h, s));
      SX.lone = mkTree(ELLT.x, ELLT.z, ELLT.h, 21, true); SX.loneG = new THREE.Group(); SX.loneG.add(SX.lone.g);
      SX.forestG = g; return g;
    };
    const elBackSync = () => {          // 只在有变化时重写实例矩阵
      const B = SX.back, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3();
      for (let i = 0; i < B.spots.length; i++) { const [x, z, h, a] = B.spots[i], k = Math.max(0.001, B.k[i]); q.setFromEuler(new THREE.Euler(0, a, 0)); s.set(h / 0.4 * (0.6 + 0.4 * k), (h / 0.4) * k, h / 0.4 * (0.6 + 0.4 * k)); m4.compose(elV(x, SX.base.heightAt(x, z), z), q, s); B.im.setMatrixAt(i, m4); const st = 1 - k > 0.02 ? 1 : 0.001; s.setScalar(st); m4.compose(elV(x, SX.base.heightAt(x, z), z), q, s); B.sm.setMatrixAt(i, m4); }
      B.im.instanceMatrix.needsUpdate = true; B.sm.instanceMatrix.needsUpdate = true; B.dirty = false;
    };
    // ── 大象（亚洲象）：身子、头（头顶两个鼓包）、耳朵（比非洲象小，扇开才看得出大）、一节一节能卷的鼻子（鼻尖一个“指头”）、四条柱子一样的腿、尾巴；公象有象牙
    const ELSKIN = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const r = elRand(3);
      for (let i = 0; i < 300; i++) { const px = r() * w, py = r() * h, l = 8 + r() * 24; x.strokeStyle = `rgba(48,40,34,${0.07 + r() * 0.1})`; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py + (r() - 0.5) * 6, px + l, py + (r() - 0.5) * 3); x.stroke(); }
      for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(70,60,52,${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 1.6, 1.6); } }, [3, 2]);
    const ELSKINP = canvasTex(256, 256, (x, w, h) => { x.drawImage(ELSKIN.image, 0, 0); const r = elRand(8); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(206,150,138,${0.35 + r() * 0.3})`; x.beginPath(); x.arc(r() * w, r() * h * 0.5 + h * 0.5, 1.5 + r() * 3.5, 0, 7); x.fill(); } }, [2, 2]);          // 老象脸上、耳边褪色的粉斑
    const ELRING = canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const y = (i + 0.5) * h / 26; x.strokeStyle = 'rgba(46,38,32,0.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + 2); x.stroke(); } }, [1, 1]);
    const ELEARS = (() => { const s = new THREE.Shape(), P = [[0, 0.13], [0.11, 0.14], [0.19, 0.08], [0.215, -0.04], [0.175, -0.15], [0.1, -0.235], [0.045, -0.26], [0.02, -0.19], [0.01, -0.06]]; s.moveTo(...P[0]); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; s.quadraticCurveTo(a[0] * 0.5 + b[0] * 0.5 + (b[1] - a[1]) * 0.12, a[1] * 0.5 + b[1] * 0.5 - (b[0] - a[0]) * 0.12, b[0], b[1]); } s.lineTo(...P[0]); return s; })();
    const ELEARG = (() => { const g = new THREE.ExtrudeGeometry(ELEARS, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 2, curveSegments: 8 }); g.rotateY(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setX(i, p.getX(i) + 1.5 * z * z + 0.45 * y * y); } g.computeVertexNormals(); return g; })();          // 耳朵往后、往下顺着脖子弯过去          // 耳朵贴在头侧：u 往后、v 往上，厚度朝外
    const ELN = 10;
    const elHorn = (pts, r0, r1, col) => { const p = []; for (let i = 0; i < pts.length - 1; i++) { const a = elV(...pts[i]), b = elV(...pts[i + 1]), L = a.distanceTo(b), mid = a.clone().lerp(b, 0.5), q = new THREE.Quaternion().setFromUnitVectors(elV(0, 1, 0), b.clone().sub(a).normalize()); const ra = elL(r0, r1, i / (pts.length - 1)), rb = elL(r0, r1, (i + 1) / (pts.length - 1)); p.push([new THREE.CylinderGeometry(rb, ra, L, 8), new THREE.Matrix4().compose(mid, q, elV(1, 1, 1)), col], [ELSPH6, elMx(b.x, b.y, b.z, 0, 0, 0, rb, rb, rb), col]); } return p; };
    const elElephant = (o = {}) => {
      const ES = o.ES ?? 0.25, E = { kind: 'el', root: new THREE.Group(), ES, mats: [], legs: [], tj: [], tm: [], ears: [], ph: o.ph ?? 0, walkPh: 0, walkK: 0, H: ES * 1.12, name: o.name,
        cur: { tb: 0.12, tc: 0.03, tt: 0.25, ts: 0, tw: 0, hp: 0, hy: 0, earS: 0.04, flap: 0, low: 0, sw: 0, lean: 0, dim: 0 }, tgt: {}, rate: {} };
      Object.assign(E.tgt, E.cur);
      const mk = (c, r, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; if (!o.static) elGlowable(m); E.mats.push(m); return m; };
      const col = o.color ?? 0x7d7670, skin = o.mat || mk(col, 0.92, { map: ELSKIN }), face = o.mat || (o.pink ? mk(col, 0.92, { map: ELSKINP }) : skin), trunkM = o.mat || mk(col, 0.92, { map: ELRING });
      const nail = o.mat || mk(0xd8cfbe, 0.6), eye = o.mat || mk(0x1b1715, 0.4), lip = o.mat || mk(0x8c706a, 0.8), tusk = o.mat || mk(0xefe6d2, 0.45);
      E.skin = skin; E.tuskM = tusk;
      E.s = joint(E.root); E.s.scale.setScalar(ES); E.bodyJ = joint(E.s);
      { const p = [[ELSPH, elMx(0, 0.73, -0.02, 0, 0, 0, 0.31, 0.31, 0.48)], [ELSPH, elMx(0, 0.76, 0.22, 0, 0, 0, 0.32, 0.33, 0.3)], [ELSPH, elMx(0, 0.73, -0.29, 0, 0, 0, 0.29, 0.31, 0.28)], [ELSPH, elMx(0, 0.62, 0.0, 0, 0, 0, 0.29, 0.25, 0.42)], [ELSPH, elMx(0, 0.92, -0.02, 0, 0, 0, 0.22, 0.13, 0.34)]];
        E.bodyM = mesh(elPlain(p, true), skin, E.bodyJ); }
      const LG = o.leg ?? 1;
      for (const [x, z, hind] of [[0.15, 0.33, 0], [-0.15, 0.33, 0], [0.15, -0.36, 1], [-0.15, -0.36, 1]]) {
        const hip = joint(E.bodyJ, x, 0.5, z), up = 0.27 * LG, lo = 0.2 * LG;
        mesh(new THREE.CylinderGeometry(hind ? 0.105 : 0.098, 0.083, up, 14), skin, hip, 0, -up / 2, 0);
        const knee = joint(hip, 0, -up, 0); mesh(ELSPH, skin, knee).scale.setScalar(0.084); mesh(new THREE.CylinderGeometry(0.08, 0.088, lo, 14), skin, knee, 0, -lo / 2, 0); mesh(new THREE.CylinderGeometry(0.094, 0.1, 0.03, 16), skin, knee, 0, -lo - 0.014, 0);
        for (const dx of [-0.048, 0, 0.048]) mesh(ELSPH6, nail, knee, dx, -lo - 0.022, 0.088).scale.set(0.022, 0.014, 0.012);
        E.legs.push({ hip, knee, hind, x });
      }
      // 头（含颈）：头顶两个鼓包，额头中间稍凹
      E.neck = joint(E.bodyJ, 0, 0.8, 0.42); E.neck.rotation.order = 'YXZ'; E.neck.scale.setScalar(1.1 * (o.head ?? 1));
      { const p = [[ELSPH, elMx(0, -0.02, 0.02, 0, 0, 0, 0.2, 0.25, 0.18)], [ELSPH, elMx(0, 0.05, 0.2, 0, 0, 0, 0.19, 0.22, 0.2)], [ELSPH, elMx(0.07, 0.2, 0.2, 0, 0, 0, 0.095, 0.095, 0.1)], [ELSPH, elMx(-0.07, 0.2, 0.2, 0, 0, 0, 0.095, 0.095, 0.1)],
          [ELSPH, elMx(0, 0.0, 0.3, 0, 0, 0, 0.16, 0.2, 0.14)], [ELSPH, elMx(0, -0.1, 0.24, 0, 0, 0, 0.15, 0.12, 0.15)]];
        E.headM = mesh(elPlain(p, true), face, E.neck); mesh(ELSPH, lip, E.neck, 0, -0.2, 0.32).scale.set(0.05, 0.03, 0.07); }
      for (const s of [-1, 1]) { mesh(ELSPH6, eye, E.neck, s * 0.152, 0.05, 0.34).scale.set(0.012, 0.016, 0.02); }
      for (const s of [-1, 1]) { const j = joint(E.neck, s * 0.178, 0.05, 0.16); j.rotation.order = 'YXZ'; const m = mesh(ELEARG, face, j, s > 0 ? 0 : -0.026, 0, 0); m.scale.set(1, o.ear ?? 1, o.ear ?? 1); E.ears.push(j); }
      // 鼻子：十节，从额头下面垂下来；鼻尖上沿一个“指头”
      { let par = joint(E.neck, 0, -0.04, 0.4); const L = 0.8 / ELN;
        for (let i = 0; i < ELN; i++) { const r0 = 0.088 - 0.058 * (i / ELN), r1 = 0.088 - 0.058 * ((i + 1) / ELN); E.tj.push(par); const geo = elPlain([[new THREE.CylinderGeometry(r1, r0, L, 12, 1, true), elMx(0, -L / 2, 0)], [ELSPH, elMx(0, 0, 0, 0, 0, 0, r0, r0, r0)]], true); E.tm.push(mesh(geo, trunkM, par)); par = joint(par, 0, -L, 0); }
        mesh(ELCONE, trunkM, par, 0, -0.004, 0.022).scale.set(0.012, 0.03, 0.012); mesh(ELSPH6, trunkM, par, 0, 0, 0).scale.set(0.03, 0.012, 0.03); E.tip = par; }
      // 尾巴
      E.tail = joint(E.bodyJ, 0, 0.88, -0.57); mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.38, 6), skin, E.tail, 0, -0.19, 0); mesh(ELSPH6, eye, E.tail, 0, -0.39, 0).scale.set(0.022, 0.05, 0.022); E.tail.rotation.x = 0.18;
      E.tusks = [];
      if (o.tusks) { for (const s of [-1, 1]) { const g = elPlain(elHorn([[0, 0, 0], [s * 0.01, -0.12, 0.08], [s * 0.025, -0.17, 0.22], [s * 0.02, -0.12, 0.34]], 0.026, 0.008)); E.tusks.push(mesh(g, tusk, E.neck, s * 0.075, -0.12, 0.34)); } }
      E.root.visible = false; E.root.scale.setScalar(0.001);
      (o.parent || TH).add(E.root); if (!o.static) SX.els.push(E); return E;
    };
    const elPose = (E, o, rate) => { for (const k in o) { E.tgt[k] = o[k]; if (rate) E.rate[k] = rate; else delete E.rate[k]; } };
    const elSnap = (E) => { Object.assign(E.cur, E.tgt); };
    const ELPOSE0 = { tb: 0.12, tc: 0.03, tt: 0.25, ts: 0, tw: 0, hp: 0, hy: 0, earS: 0.04, flap: 0, low: 0, sw: 0, lean: 0 };
    const elTick = (E, t, dt) => {
      const C = E.cur, T = E.tgt;
      for (const k in T) C[k] = damp(C[k], T[k], E.rate[k] ?? 4, dt);
      // 走：沿路走、转身（亚洲象走路是同侧前后脚接着迈）
      if (E.mv) { const w = E.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), u = ease(k) * 0.4 + k * 0.6, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); E.root.position.x = a.x + (b.x - a.x) * f; E.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8 && !w.back) E.yaw = Math.atan2(dx, dz); E.walking = k < 1; if (k >= 1) { E.mv = null; E.walking = false; if (w.face != null) E.yaw = w.face; } } }
      if (E.yaw != null) { const dd = Math.atan2(Math.sin(E.yaw - E.root.rotation.y), Math.cos(E.yaw - E.root.rotation.y)); E.root.rotation.y += dd * Math.min(1, dt * 3.5); if (Math.abs(dd) < 0.002) E.yaw = null; }
      E.walkK = damp(E.walkK, E.walking || C.sw > 0.5 ? 1 : 0, 5, dt); E.walkPh += dt * (E.walking ? 1.25 : C.sw > 0.5 ? 0.7 : 0) * (0.25 / E.ES) ** 0.5;
      const sc = E.ES, gh = SX.base ? SX.base.heightAt(E.root.position.x, E.root.position.z) : ELGY, swY = ELWY - 1.00 * sc;
      E.root.position.y = elL(gh, swY, C.sw);
      // 腿
      const offs = [0.25, 0.75, 0, 0.5];
      E.legs.forEach((L, i) => { const ph = (E.walkPh + offs[i]) * Math.PI * 2, wk = E.walkK * (1 - C.low), sw = Math.sin(ph), lift = Math.max(0, Math.sin(ph + 1.2));
        let hx = sw * 0.27 * wk, kx = (L.hind ? -1 : 1) * lift * 0.5 * wk;
        if (C.sw > 0.01) { hx = elL(hx, Math.sin(ph) * 0.45, C.sw); kx = elL(kx, (L.hind ? -1 : 1) * (0.5 + 0.4 * Math.sin(ph + 1)), C.sw); }
        hx = elL(hx, L.hind ? 1.42 : -1.32, C.low); kx = elL(kx, L.hind ? 0.05 : -0.12, C.low);
        L.hip.rotation.set(hx, 0, 0); L.knee.rotation.set(kx, 0, 0); });
      E.bodyJ.position.y = -0.4 * C.low + Math.abs(Math.sin(E.walkPh * Math.PI * 2)) * 0.008 * E.walkK; E.bodyJ.rotation.set(C.lean, 0, 0.13 * C.low);
      // 头、耳朵、鼻子、尾巴
      E.neck.rotation.x = C.hp + 0.35 * C.low + 0.02 * Math.sin(t * 1.1 + E.ph); E.neck.rotation.y = C.hy;
      const fl = C.flap * Math.sin(t * 5.5 + E.ph) * 0.28;
      E.ears.forEach((j, i) => { const s = i ? 1 : -1, a = 0.03 + C.earS * 1.1 + fl * (0.4 + C.earS); j.rotation.y = -s * a * (1 - 0.8 * C.low); j.rotation.x = -0.05 * C.earS; });
      for (let i = 0; i < ELN; i++) { const tip = i >= ELN - 4 ? C.tt : 0, sway = 0.035 * Math.sin(t * 1.3 + E.ph - i * 0.45) * (1 - C.low) * (E.hold ? 0.2 : 1);
        E.tj[i].rotation.set(-(i === 0 ? C.tb : 0) - C.tc - tip + sway, C.tw, C.ts / ELN); }
      E.tail.rotation.z = Math.sin(t * 2.1 + E.ph) * 0.22; E.tail.rotation.x = 0.18 + 0.05 * Math.sin(t * 1.7 + E.ph);
      // 暗下去、淡掉（第 4 段被杀的那头公象：跟着朗读走的时间，暂停时也停）
      if (E.fade != null) { E.fadeK = damp(E.fadeK ?? 0, E.fade, 0.9, dt); const k = E.fadeK; for (const m of E.mats) { const tusk = m === E.tuskM; if (!m.userData.c0) m.userData.c0 = m.color.clone(); if (!tusk) m.color.copy(m.userData.c0).lerp(ELTMPC.set(0x2c3038), Math.min(1, k * 1.6) * 0.7); if (k > 0.02 && !m.transparent) { m.transparent = true; m.needsUpdate = true; } m.opacity = tusk ? 1 - clamp01((k - 0.8) / 0.2) : 1 - clamp01((k - 0.35) / 0.55); }
        E.root.visible = E.fadeK < 0.995 || E.fade < 1; }
    };
    const elFadeReset = (E) => { E.fade = null; E.fadeK = 0; for (const m of E.mats) { if (m.userData.c0) m.color.copy(m.userData.c0); if (m.transparent) { m.transparent = false; m.opacity = 1; m.needsUpdate = true; } } };
    const ELTMPC = new THREE.Color();
    // ── 马莉：泰国学生（白衬衫、藏青裙子），扎马尾
    const elGirl = () => {
      const H = 0.15, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; mats.push(m); return m; };
      const skin = mk(0xd2a07a, 0.62), white = mk(0xf3f1ea, 0.85), navy = mk(0x28324e, 0.8), shoe = mk(0x1c1a1a, 0.5), hair = mk(0x17120f, 0.9), sock = mk(0xf2f0ea, 0.85);
      const P = body(H, { thigh: skin, shin: skin, foot: shoe, torso: white, upper: white, fore: skin, skin, shape: WOMAN }, 0.077);
      P.mats = mats; if (P.faceM) mats.push(P.faceM);
      hairCap(P, hair, 1.05);
      for (let i = 0; i < 4; i++) { const b = mesh(new THREE.SphereGeometry(0.022 * H * (1 - i * 0.15), 10, 8), hair, P.head, 0, 0.03 * H - i * 0.032 * H, -0.066 * H - i * 0.006 * H); b.scale.set(1, 1.3, 1); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0, 0.05 * H, 0.03 * H); f.scale.set(1.9, 0.5, 1.0); }
      mesh(skirtGeo(H, 0, 0.074, 0.1, 0.2, 0.05), navy, P.hips, 0, 0.004 * H, 0);
      mesh(new THREE.BoxGeometry(0.03 * H, 0.03 * H, 0.008 * H), navy, P.spine, 0, 0.29 * H, 0.05 * H);
      for (const sn of P.shin) mesh(new THREE.CylinderGeometry(0.021 * H, 0.022 * H, 0.05 * H, 10), sock, sn, 0, -0.2 * H, 0);
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, 'smile'); P.baseY = ELGY; SX.all.push(P); return P;
    };
    // ── 狗（泰国常见的黄狗，竖耳朵、尾巴卷起来）和鸡（公鸡）：第 2 段 other animals
    const elDog = () => {
      const F = { kind: 'dog', root: new THREE.Group(), H: 0.07, mats: [] }, mk = (c, r = 0.8) => { const m = elGlowable(elInk(M(c, r))); F.mats.push(m); return m; };
      const fur = mk(0xc79a63), lt = mk(0xead6b4), dk = mk(0x231c19, 0.4);
      F.bob = joint(F.root);
      mesh(ELSPH, fur, F.bob, 0, 0.042, -0.004).scale.set(0.016, 0.016, 0.031); mesh(ELSPH, lt, F.bob, 0, 0.04, 0.02).scale.set(0.014, 0.017, 0.014);
      for (const [x, z] of [[0.009, 0.021], [-0.009, 0.021], [0.009, -0.024], [-0.009, -0.024]]) mesh(ELCYL6, fur, F.bob, x, 0.016, z).scale.set(0.0042, 0.032, 0.0042);
      F.head = joint(F.bob, 0, 0.058, 0.03);
      mesh(ELSPH, fur, F.head, 0, 0.004, 0.006).scale.set(0.012, 0.012, 0.013); mesh(ELSPH, lt, F.head, 0, -0.002, 0.019).scale.set(0.006, 0.006, 0.011); mesh(ELSPH6, dk, F.head, 0, 0.0, 0.03).scale.setScalar(0.0028);
      for (const s of [-1, 1]) { const e = mesh(ELCONE, fur, F.head, s * 0.007, 0.017, 0.002); e.scale.set(0.0048, 0.012, 0.003); e.rotation.z = -s * 0.25; mesh(ELSPH6, dk, F.head, s * 0.0062, 0.007, 0.015).scale.setScalar(0.0017); }
      F.tail = joint(F.bob, 0, 0.05, -0.032); const tl = mesh(new THREE.TorusGeometry(0.008, 0.0028, 6, 10, Math.PI * 1.3), fur, F.tail, 0, 0.007, -0.004); tl.rotation.y = Math.PI / 2;
      F.root.visible = false; F.root.scale.setScalar(0.001); TH.add(F.root); SX.all.push(F); return F;
    };
    const elChick = () => {
      const F = { kind: 'chick', root: new THREE.Group(), H: 0.05, mats: [] }, mk = (c, r = 0.8) => { const m = elGlowable(elInk(M(c, r))); F.mats.push(m); return m; };
      const brown = mk(0xa9502c), gold = mk(0xd99a3e), red = mk(0xc8302a, 0.6), yel = mk(0xe0aa3c, 0.5), tail = mk(0x1d3029, 0.6), dk = mk(0x151211, 0.4);
      F.bob = joint(F.root);
      mesh(ELSPH, brown, F.bob, 0, 0.027, 0).scale.set(0.012, 0.013, 0.017); mesh(ELSPH, gold, F.bob, 0, 0.034, 0.009).scale.set(0.009, 0.011, 0.009);
      for (let i = 0; i < 4; i++) { const t = mesh(ELSPH6, tail, F.bob, (i - 1.5) * 0.003, 0.042 + (i % 2) * 0.004, -0.016); t.scale.set(0.0025, 0.014, 0.006); t.rotation.x = -0.9 + i * 0.12; }
      for (const s of [-1, 1]) mesh(ELCYL6, yel, F.bob, s * 0.004, 0.008, 0.001).scale.set(0.0011, 0.016, 0.0011);
      F.head = joint(F.bob, 0, 0.04, 0.013);
      mesh(ELSPH, gold, F.head, 0, 0.006, 0.003).scale.set(0.0065, 0.0075, 0.007);
      for (let i = 0; i < 3; i++) mesh(ELSPH6, red, F.head, 0, 0.0145, -0.001 + i * 0.0035).scale.setScalar(0.0026);
      mesh(ELSPH6, red, F.head, 0, 0.0, 0.009).scale.set(0.0018, 0.0035, 0.0018);
      const bk = mesh(ELCONE, yel, F.head, 0, 0.005, 0.011); bk.scale.set(0.002, 0.005, 0.002); bk.rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) mesh(ELSPH6, dk, F.head, s * 0.0058, 0.0075, 0.006).scale.setScalar(0.0011);
      F.root.visible = false; F.root.scale.setScalar(0.001); TH.add(F.root); SX.all.push(F); return F;
    };
    // ── 道具：泰国大象日的一桌水果；一根粗木头；一根带叶子的树枝；佛塔和门口两尊石象；摆象牙制品的小摊
    const elTable = () => {
      const g = new THREE.Group(), p = [], r = elRand(41), W = 0.23, D = 0.06, TY = ELGY + 0.032;
      p.push([ELBOX, elMx(0, TY, 0, 0, 0, 0, W, 0.007, D), 0x9b7448]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push([ELBOX, elMx(sx * (W / 2 - 0.01), ELGY + 0.015, sz * (D / 2 - 0.008), 0, 0, 0, 0.007, 0.03, 0.007), 0x7e5c38]);
      p.push([ELBOX, elMx(0, TY + 0.0042, 0, 0, 0, 0, W - 0.006, 0.0015, D - 0.006), 0x7c9a54]);          // 铺的芭蕉叶
      const fr = [], top = TY + 0.006;
      for (let i = 0; i < 4; i++) { const x = -0.09 + i * 0.06, z = (i % 2 ? 0.012 : -0.012); fr.push([ELSPH, elMx(x, top + 0.008, z, 0, 0, 0, 0.016, 0.013, 0.014), 0x3f6b3a], [ELCYL10, elMx(x, top + 0.0145, z, 0, 0, 0, 0.0145, 0.002, 0.0125), 0xd8443a]); }          // 切开的西瓜
      for (let i = 0; i < 4; i++) { const x = -0.06 + i * 0.06, z = (i % 2 ? -0.016 : 0.016); for (let k = 0; k < 5; k++) fr.push([ELCYL6, elMx(x + (k - 2) * 0.0045, top + 0.008, z, 0.3, 0, 0.9 + k * 0.08, 0.0032, 0.022, 0.0032), 0xeec83c]); }          // 香蕉
      for (const [x, z] of [[-0.105, 0.018], [0.03, -0.02], [0.1, 0.016]]) { fr.push([ELSPH, elMx(x, top + 0.011, z, 0, 0, 0, 0.0085, 0.012, 0.0085), 0xc8902e]); for (let k = 0; k < 5; k++) fr.push([ELCONE, elMx(x + Math.cos(k * 1.26) * 0.003, top + 0.026, z + Math.sin(k * 1.26) * 0.003, Math.cos(k * 1.26) * 0.4, 0, -Math.sin(k * 1.26) * 0.4, 0.002, 0.012, 0.002), 0x5f8a3e]); }          // 菠萝
      for (const [x, z] of [[-0.035, 0.02], [0.07, -0.022], [0.0, 0.0]]) fr.push([ELSPH, elMx(x, top + 0.008, z, 0, r(), 0.2, 0.0085, 0.008, 0.013), 0xf0902c]);          // 木瓜
      for (let i = 0; i < 3; i++) fr.push([ELCYL6, elMx(-0.02 + i * 0.004, top + 0.004, -0.026, 0, 0, Math.PI / 2 - 0.05, 0.0028, 0.15, 0.0028), 0x7a5a6e]);          // 甘蔗
      const tm = mesh(elMerge(p), elGlowable(elInk(ELVC(0.8))), g); tm.castShadow = true; const fm = mesh(elMerge(fr), elGlowable(elInk(ELVC(0.55))), g); fm.castShadow = true;
      // 桌沿的一根香蕉单独建模，递给小象时移动同一根。
      const bananaParts = [];
      for (let i = -2; i <= 2; i++)
        bananaParts.push([ELSPH6, elMx(i * 0.005, i * i * 0.0015, 0, 0, 0, i * 0.28, 0.006, 0.0036, 0.0038), 0xe8c75d]);
      SX.banana = mesh(elMerge(bananaParts), elInk(ELVC(0.8)), g);
      SX.bananaHome = elV(0.006, top + 0.0035, 0.028);
      SX.banana.position.copy(SX.bananaHome);
      SX.fruitM = fm; SX.tableMats = [tm.material, fm.material]; return g;
    };
    const elLog = () => { const g = new THREE.Group(), bark = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const r = elRand(12); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(50,36,24,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + (r() - 0.5) * 10); x.stroke(); } });
      const L = joint(g, 0, ELGY + 0.022, 0), m = mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.27, 14), elGlowable(elInk(M(0x7a5c40, 0.9, { map: bark }))), L); m.rotation.x = Math.PI / 2; m.castShadow = true;
      for (const s of [-1, 1]) { const c = mesh(new THREE.CircleGeometry(s > 0 ? 0.021 : 0.024, 14), elInk(M(0xc9a777, 0.8)), L, 0, 0, s * 0.1351); c.rotation.y = s > 0 ? 0 : Math.PI; }
      L.traverse((part) => { if (part.isMesh) part.raycast = THREE.Mesh.prototype.raycast; });
      SX.logIn = L; SX.logMats = [m.material]; return g; };
    const elBranch = () => { const p = [[ELCYL6, elMx(0, -0.07, 0, 0, 0, 0, 0.0035, 0.14, 0.0035), 0x6b5a44]]; const r = elRand(17); for (let i = 0; i < 11; i++) { const y = -0.05 - i * 0.009, a = i * 2.3; p.push([ELSPH6, elMx(Math.cos(a) * 0.012, y - 0.03, Math.sin(a) * 0.012, r(), r(), r(), 0.016, 0.004, 0.009), i % 2 ? 0x6f8f52 : 0x7f9c5c]); }
      const g = new THREE.Group(), m = new THREE.Mesh(elMerge(p), elGlowable(elInk(ELVC(0.85)))); m.castShadow = true; m.raycast = () => {}; m.userData.noFrame = true; g.add(m); SX.branchM = m; g.visible = false; TH.add(g); return g; };
    const elTemple = () => {
      const g = new THREE.Group(), st = [], wh = 0xe2ddd0, lat = 0xae9478, y0 = ELGY;
      st.push([ELBOX, elMx(0, y0 + 0.012, 0, 0, 0, 0, 0.15, 0.024, 0.15), lat], [ELBOX, elMx(0, y0 + 0.034, 0, 0, 0, 0, 0.125, 0.02, 0.125), wh], [ELBOX, elMx(0, y0 + 0.052, 0, 0, 0, 0, 0.1, 0.018, 0.1), lat]);
      st.push([lathe([[0.001, 0], [0.05, 0], [0.056, 0.02], [0.054, 0.05], [0.045, 0.08], [0.03, 0.1], [0.012, 0.11], [0.001, 0.112]], 24), elMx(0, y0 + 0.061, 0), wh]);
      st.push([ELBOX, elMx(0, y0 + 0.18, 0, 0, 0, 0, 0.03, 0.016, 0.03), lat]); for (let i = 0; i < 5; i++) st.push([ELCYL10, elMx(0, y0 + 0.193 + i * 0.012, 0, 0, 0, 0, 0.013 - i * 0.002, 0.008, 0.013 - i * 0.002), wh]);
      st.push([ELCONE, elMx(0, y0 + 0.27, 0, 0, 0, 0, 0.005, 0.04, 0.005), wh]);
      const sm = mesh(elMerge(st), elGlowable(elInk(ELVC(0.9))), g); sm.castShadow = true; SX.templeMats = [sm.material];
      const stone = elGlowable(elInk(M(0xd6d0c2, 0.95))); SX.templeMats.push(stone);
      SX.statues = [-1, 1].map((s) => { const pl = mesh(ELBOX, stone, g, s * 0.075, y0 + 0.012, 0.11); pl.scale.set(0.045, 0.024, 0.06); const E = elElephant({ ES: 0.058, mat: stone, static: true, parent: g }); E.root.position.set(s * 0.075, y0 + 0.024, 0.11); E.root.visible = true; E.root.scale.setScalar(1); E.tj.forEach((j, i) => j.rotation.x = -0.03 - (i >= ELN - 4 ? 0.3 : 0)); E.ears.forEach((j, i) => { j.rotation.y = (i ? -1 : 1) * 0.2; }); return E; });
      return g;
    };
    const elStall = () => {
      const g = new THREE.Group(), p = [], W = 0.11, D = 0.055, TY = ELGY + 0.04;
      p.push([ELBOX, elMx(0, TY, 0, 0, 0, 0, W, 0.006, D), 0x8a6844]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push([ELBOX, elMx(sx * (W / 2 - 0.008), ELGY + 0.019, sz * (D / 2 - 0.007), 0, 0, 0, 0.006, 0.038, 0.006), 0x6e5234]);
      p.push([ELBOX, elMx(0, TY + 0.0038, 0, 0, 0, 0, W - 0.004, 0.0015, D - 0.004), 0x5b3a3a]);
      const tm = mesh(elMerge(p), elGlowable(elInk(ELVC(0.8))), g); tm.castShadow = true;
      const iv = elGlowable(elInk(M(0xf1e8d4, 0.4))), items = new THREE.Group(); g.add(items); items.position.y = TY + 0.005;
      for (let i = 0; i < 3; i++) { const b = mesh(new THREE.TorusGeometry(0.0085, 0.0022, 8, 20), iv, items, -0.035 + i * 0.006, 0.0024, 0.012 - i * 0.004); b.rotation.x = Math.PI / 2; }
      { const tk = elPlain(elHorn([[0, 0, 0], [0.012, 0.022, 0], [0.034, 0.034, 0], [0.056, 0.03, 0]], 0.006, 0.0015)); mesh(tk, iv, items, -0.02, 0.006, -0.012); mesh(ELBOX, elInk(M(0x5a3d26, 0.7)), items, 0.0, 0.003, -0.012).scale.set(0.012, 0.006, 0.008); }
      { const E = elElephant({ ES: 0.024, mat: iv, static: true, parent: items }); E.root.position.set(0.032, 0, 0.008); E.root.rotation.y = -0.6; E.root.visible = true; E.root.scale.setScalar(1); E.tj.forEach((j, i) => j.rotation.x = -0.04 - (i >= ELN - 4 ? 0.4 : 0)); SX.figurine = E; }
      SX.ivoryItems = items; SX.ivoryM = iv; SX.stallM = tm.material; return g;
    };
    // ── 水花、尘土、落叶（各一组实例，只在有活的时候更新）；苍蝇；水面的波纹
    const elPool = (n, geo, mat) => { const im = new THREE.InstancedMesh(geo, mat, n); im.count = n; im.frustumCulled = false; elOff(im); const P = { im, n, p: Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 1, grow: 0 })), alive: 0, i: 0, m4: new THREE.Matrix4() }; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, z); TH.add(im); return P; };
    const elEmit = (P, x, y, z, vx, vy, vz, life, s = 1, grow = 0) => { const q = P.p[P.i]; P.i = (P.i + 1) % P.n; Object.assign(q, { x, y, z, vx, vy, vz, life, max: life, s, grow }); P.alive = P.n; };
    const elPoolTick = (P, dt, g, drag, floor) => {
      if (!P.alive) return; let any = 0; const m4 = P.m4;
      for (let i = 0; i < P.n; i++) { const q = P.p[i]; if (q.life <= 0) { m4.makeScale(0, 0, 0); P.im.setMatrixAt(i, m4); continue; } any++; q.life -= dt; q.vy -= g * dt; q.vx *= 1 - drag * dt; q.vz *= 1 - drag * dt; q.vy *= 1 - drag * 0.5 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (floor != null && q.y < floor) { q.life = Math.min(q.life, 0.05); q.y = floor; }
        const k = clamp01(q.life / q.max), s = q.s * (q.grow ? 1 + q.grow * (1 - k) : 1) * Math.min(1, k * 4); m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z); P.im.setMatrixAt(i, m4); }
      P.im.instanceMatrix.needsUpdate = true; if (!any) P.alive = 0;
    };
    const elRipple = (x, z, r = 0.03, d = 0) => { const R = SX.ripples[SX.ripI++ % SX.ripples.length]; R.position.set(x, ELWY + 0.001, z); R.userData = { ...R.userData, t: -d, r }; R.visible = true; };
    // ── 进出场、走路
    const elIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const elOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; F.mv = null; SX.pops.add(F); };
    const elPut = (F, x, z, face, d = 0) => { F.root.position.set(x, SX.base ? SX.base.heightAt(x, z) : ELGY, z); F.mv = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) elIn(F, d); };
    const elFace = (F, x, z) => { F.yaw = typeof x === 'number' && z === undefined ? x : Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const elWalk = (F, pts, dur, d = 0, face = null, o = {}) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => elV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face: face == null ? null : typeof face === 'number' ? face : Math.atan2(face[0] - pts[pts.length - 1][0], face[1] - pts[pts.length - 1][1]), ...o }; };
    const elGo = (F, x, z, dur, face, d = 0) => { if (!F.root.visible || F.pop?.out) { elPut(F, x, z, face, d); return; } elWalk(F, [[x, z]], dur, d, face); };          // 已经在台上就走过去，不在就在那儿长出来
    // ── 亮一下（脉冲）、常亮
    const elPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const elGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    // ── 取景（四段同一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };
    // 木头和竹子常与鼻子重叠。只在这两样道具的范围内用真实表面判前后。
    const elPropPick = (ray) => {
      const key = CUR === 'p2' ? 'log' : CUR === 'p3' ? 'food' : null;
      if (!key || !ready || EXP.on || !S.L.wcard) return false;
      const prop = key === 'log' ? SX.logIn : SX.pc.bamboo.g;
      if (!shown(prop)) return false;
      const box = new THREE.Box3().setFromObject(prop), entry = new THREE.Vector3();
      if (!ray.ray.intersectBox(box, entry)) return false;
      const surface = ray.intersectObject(prop, true)[0];
      // 竹叶之间的窄缝也属于这一丛竹子；圆木外面的空角不属于木头。
      if (!surface && (key === 'log' || !prop.children.some((stem) => ray.ray.intersectsBox(box.setFromObject(stem))))) return false;
      const depth = surface?.distance ?? ray.ray.origin.distanceTo(entry);
      const inFront = [];
      for (const F of [...SX.all, ...SX.els]) {
        if (!shown(F.root)) continue;
        F.root.traverseVisible((m) => {
          if (m.isMesh && m.material.visible && !m.userData.lbwHull)
            THREE.Mesh.prototype.raycast.call(m, ray, inFront);
        });
      }
      if (inFront.some((h) => h.distance + 0.001 < depth)) return false;
      const word = entWord(key);
      if (word != null) {
        if (S.mode === 'play') pause();
        tapPiece(word);
      } else clearTap();
      return true;
    };
    const buildMore = () => {
      const stageDown = SELF.pointer.down;
      SELF.pointer.down = (ray) => elPropPick(ray) || stageDown(ray);
      frameBox('stage', -0.03, 0.19, -0.02, 1.12, 0.36, 0.76, TH); frameBox('stageC', -0.045, 0.20, 0.10, 1.12, 0.37, 0.93, TH);
      const pc = (SX.pc = {});
      pc.base = piece(elBase(), 0, 0, false); SX.base = pc.base.g;
      pc.river = piece(elRiver(), 0, 0, false);
      pc.forest = piece(elForest(), 0, 0, false); pc.lone = piece(SX.loneG, 0, 0, false);
      pc.bamboo = piece(elBamboo(), ...EL3.bamboo, false);
      pc.table = piece(elTable(), 0.08, 0.035, false);
      pc.log = piece(elLog(), -0.15, 0.085, false); SX.logG = pc.log.g; SX.logIn.rotation.y = 0.3;
      pc.temple = piece(elTemple(), ELTEMPLE.x, ELTEMPLE.z, false);
      pc.stall = piece(elStall(), 0.215, 0.235, false); pc.stall.g.rotation.y = -0.35;
      SX.branch = elBranch();
      // 人和动物
      SX.malee = elGirl(); SX.dog = elDog(); SX.chick = elChick();
      SX.mom = elElephant({ ES: 0.25, color: 0x7a736d, ph: 0, name: 'mom' });
      SX.aunt = elElephant({ ES: 0.235, color: 0x847d76, ph: 1.7, name: 'aunt' });
      SX.calf = elElephant({ ES: 0.11, color: 0x8b847c, ph: 3.1, head: 1.22, leg: 0.95, ear: 1.05, name: 'calf' });
      SX.friend = elElephant({ ES: 0.24, color: 0x7f7570, ph: 4.4, pink: true, name: 'friend' });
      SX.bull = elElephant({ ES: 0.26, color: 0x6d6862, ph: 2.3, tusks: true, name: 'bull' });
      SX.herd = [SX.mom, SX.aunt, SX.calf, SX.friend];
      // 粒子
      SX.drops = elPool(70, new THREE.SphereGeometry(0.0026, 6, 4), new THREE.MeshBasicMaterial({ color: 0xe8f2f7, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));
      SX.dust = elPool(30, new THREE.SphereGeometry(0.007, 7, 5), new THREE.MeshBasicMaterial({ color: 0xcdbfa4, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }));
      SX.leaves = elPool(24, (() => { const g = new THREE.SphereGeometry(1, 6, 4); g.scale(0.006, 0.0015, 0.0035); return g; })(), new THREE.MeshBasicMaterial({ color: 0x7c955e, toneMapped: false }));
      SX.ripples = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32), new THREE.MeshBasicMaterial({ color: 0xf4f8fa, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; elOff(m); m.visible = false; m.userData.t = 9; TH.add(m); return m; }); SX.ripI = 0;
      SX.pools = Array.from({ length: 4 }, () => { const g = glowPool(1, 0xffd9a0, 0.5); g.material.opacity = 0; g.userData.k = 0; g.userData.to = 0; g.visible = false; TH.add(g); return g; });
      SX.flies = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(ELSPH6, new THREE.MeshBasicMaterial({ color: 0x1a1816, toneMapped: false })); m.scale.setScalar(0.0032); elOff(m); m.visible = false; m.userData.ph = i * 0.8; TH.add(m); return m; });
      // 颜色槽：chopin = 大象；bal = 马莉；folk = 这一段的另一方（大象日的桌子、狗和鸡、木头、林边的树）
      ACT.chopin.mats.push(...SX.mom.mats, ...SX.aunt.mats, ...SX.calf.mats, ...SX.friend.mats);
      ACT.bal.mats.push(...SX.malee.mats.filter((m) => m !== SX.malee.faceM));
      ACT.folk.mats.push(...SX.tableMats, ...SX.dog.mats, ...SX.chick.mats, ...SX.logMats, ...SX.front.map((T) => T.mat), SX.lone.mat);
    };
    const ensurePaper = () => {};
    const elTreesReset = () => { for (const T of [...SX.front, SX.lone]) { T.fall = T.fallTo = 0; T.gone = T.goneTo = 0; T.grow = T.growTo = 1; T.d = 0; T.bend = T.bendTo = 0; T.piv.rotation.set(0, 0, 0); T.piv.scale.setScalar(1); T.piv.visible = true; T.up.visible = true; T.thud = false; T.regrow = false; T.goneD = 0; T.gd = 0; T.ring = 0; T.prevB = 0; } const B = SX.back; for (let i = 0; i < B.k.length; i++) { B.k[i] = B.to[i] = 1; B.d[i] = 0; } B.dirty = true; };
    const elReset = () => {
      Object.assign(SX, { padT: 0, vz: null, scatter: 0, flyK: 0, spray: 0, splashT: 0, maleeSplash: 0, mSpl: 0, countT: -1, swatT: -1, carry: null, eat: 0, hug: 0, push: 0, pickTwig: null, swimIn: null, swimOut: null, stroke: 0, comfort: 0, climb: null, eatF: 0, shake: 0, ivoryOut: 0 });
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.gl = m.userData.glTo = 0; m.emissiveIntensity = 0; m.emissive.copy(ELWARM); }
      for (const g of SX.pools) { g.userData.k = g.userData.to = 0; g.visible = false; }
      elTreesReset();
      for (const E of SX.els) { elFadeReset(E); Object.assign(E.tgt, ELPOSE0); elSnap(E); E.rate = {}; E.mv = null; E.walking = false; E.walkK = 0; E.hold = false; E.yaw = null; }
      SX.branch.visible = false; if (SX.branch.parent !== TH) TH.add(SX.branch);
      elLogHome();
      for (const f of SX.flies) f.visible = false;
      for (const P of [SX.drops, SX.dust, SX.leaves]) { for (const q of P.p) q.life = 0; P.alive = P.n; }
      for (const R of SX.ripples) { R.visible = false; R.userData.t = 9; }
      SX.banana.position.copy(SX.bananaHome);
      SX.ivoryItems.position.y = ELGY + 0.045; SX.ivoryItems.scale.setScalar(1);
    };
    const elLogHome = () => { const L = SX.logIn; if (L.userData.held && SX.pc.log.to === 0 && SX.pc.log.g.visible) { SX.logG.attach(L); L.userData.held = false; return; }          // 顺着读到下一段：鼻子上的木头就地放下，跟着道具一起沉下去，不跳回原处
      if (L.parent !== SX.logG) SX.logG.add(L); L.position.set(0, ELGY + 0.022, 0); L.rotation.set(0, 0.3, 0); L.scale.setScalar(1); L.userData.held = false; };
    const sxReset = () => {          // 从头读：人和动物都收起来
      for (const F of [...SX.all, ...SX.els]) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.mv = null; F.yaw = null; if (F.spine) { poseSet(F, {}); setFace(F, 'smile'); F.lookTo = 0; } }
      SX.pops.clear(); elReset(); SX.on = CUR;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: ['base', 'river', 'forest', 'lone'], p2: ['base', 'river', 'forest', 'log', 'lone'], p3: ['base', 'river', 'forest', 'bamboo'], p4: ['base', 'river', 'forest', 'temple'] };
    const sceneTo = (key) => {          // 换段：林边和河一直在；用不着的道具依次沉回去；顺着读到下一段时，大象和马莉留在台上走到新位置
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.08); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key;
      const stay = new Set(fwd ? [SX.malee, SX.mom, SX.aunt, SX.calf] : []);
      { let n = 0; for (const F of [...SX.all, ...SX.els]) { if (stay.has(F)) continue; if (F.root.visible) elOut(F, Math.min(0.5, 0.08 * n++)); else elOut(F); } }
      SX.branch.visible = false; SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const elFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = elFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的暖光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const elStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const elTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy, 0);
    const elHeadP = (E, dy = 0) => toTH(E.neck, 0, 0.12 + dy / E.ES, 0.3);
    const elTipP = (E) => toTH(E.tip, 0, 0, 0);
    // 在鼻根的局部坐标里保留每节长度，把现有姿势弯向接触点。
    const trunkPoints = Array.from({ length: ELN + 1 }, () => new THREE.Vector3());
    const trunkDown = new THREE.Vector3(0, -1, 0);
    const elReach = (E, target, weight) => {
      const joints = E.tj, parent = joints[0].parent, points = trunkPoints;
      const origin = points[0].copy(joints[0].position).clone(), length = 0.8 / ELN;
      const rotation = new THREE.Quaternion(), dir = new THREE.Vector3();
      for (let i = 0; i < ELN; i++) {
        rotation.multiply(joints[i].quaternion);
        points[i + 1].copy(points[i]).addScaledVector(dir.copy(trunkDown).applyQuaternion(rotation), length);
      }
      const goal = parent.worldToLocal(TH.localToWorld(target));
      goal.lerpVectors(points[ELN], goal, weight);
      for (let pass = 0; pass < 6; pass++) {
        points[ELN].copy(goal);
        for (let i = ELN - 1; i >= 0; i--)
          points[i].sub(points[i + 1]).setLength(length).add(points[i + 1]);
        points[0].copy(origin);
        for (let i = 1; i <= ELN; i++)
          points[i].sub(points[i - 1]).setLength(length).add(points[i - 1]);
        if (points[ELN].distanceToSquared(goal) < 0.00001) break;
      }
      rotation.identity();
      const inverse = new THREE.Quaternion();
      for (let i = 0; i < ELN; i++) {
        dir.subVectors(points[i + 1], points[i]).normalize().applyQuaternion(inverse.copy(rotation).invert());
        joints[i].quaternion.setFromUnitVectors(trunkDown, dir);
        rotation.multiply(joints[i].quaternion);
      }
    };
    const elHerdC = () => { const v = elV(0, 0, 0); let n = 0; for (const E of SX.herd) if (E.root.visible && !E.pop?.out) { v.add(E.root.position); n++; } return n ? v.multiplyScalar(1 / n).add(elV(0, 0.3, 0)) : elV(0, 0.3, 0); };
    const elMats = (list) => list.flatMap((E) => E.mats);
    // ── 声音：咚（木头落地、树倒）、哗（水）、低吼（重逢）、叮（一头一头亮）
    const elSnd = (kind, k = 1) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const noise = (len) => { const b = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
      if (kind === 'thud') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.25); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.16 * k, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.45); }
      else if (kind === 'splash') { const s = noise(0.6), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.7; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.05 * k, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55); s.connect(f).connect(g).connect(SND.out); s.start(t0); }
      else if (kind === 'rumble') { for (const [fq, a] of [[78, 0.09], [156, 0.035]]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = fq; l.frequency.value = 9; lg.gain.value = fq * 0.04; l.connect(lg).connect(o.frequency); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(a * k, t0 + 0.25); g.gain.linearRampToValueAtTime(0.0001, t0 + 1.3); o.connect(f).connect(g).connect(SND.out); o.start(t0); l.start(t0); o.stop(t0 + 1.35); l.stop(t0 + 1.35); } }
      else if (kind === 'chime') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = 660 * k; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.045, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.95); }
    };
    // ── 每段开头把人和象放到位：顺着读过来的从原地走过去，跳着翻过来的直接长出来
    const elStage = (spots, dur = 1.4) => { for (const [F, x, z, face, d] of spots) elGo(F, x, z, dur, face, d || 0); for (const F of [...SX.all, ...SX.els]) if (!spots.some((s) => s[0] === F) && F.root.visible && !F.pop?.out) elOut(F); };
    // 位置
    // 位置（TH 坐标：x 向右，z 朝镜头）。台子右边是河（中间那汪深水在 x≈0.34、z≈0），左边林子前那棵大树在 ELLT
    const EL1 = { malee: [0.03, 0.2], mom: [-0.15, 0.07], calf: [0.16, 0.17], aunt: [0.13, -0.12], twig: [-0.17, -0.15], table: [0.08, 0.035] };
    const EL2 = { mom: [0.12, 0.0], malee: [0.06, 0.125], dog: [-0.25, 0.2], chick: [0.15, 0.22], aunt: [-0.14, -0.15], calf: [-0.27, -0.03] };
    const EL3 = { malee: [0.12, 0.21], calf: [0.37, 0.12], mom: [-0.035, 0.04], aunt: [-0.12, -0.13], friendFrom: [-0.45, -0.32], friend: [-0.18, -0.105], momMeet: [0.29, -0.045], bamboo: [-0.46, 0.07] };
    const EL4 = { mom: [-0.19, 0.055], calf: [-0.025, 0.19], aunt: [0.22, -0.07], malee: [0.10, 0.23], bull: [0.11, -0.275] };
    const PX = {
      p1: {
        anchors: { bal: () => elTop(SX.malee, 0.02), chopin: (t) => (/symbol/.test(t || '') ? elHerdC().add(elV(0, 0.04, 0)) : elTop(SX.aunt, 0.02)), folk: () => elV(EL1.table[0], 0.15, EL1.table[1]) },
        beats: [
          { at: 0, run: () => { elStart(); elReset(); mood('day'); rise(SX.pc.base, 0); const P = SX.malee; elPut(P, ...EL1.malee, [EL1.malee[0], 1.0], 0.25); setFace(P, 'smile'); poseSet(P, { wave: 1 }); look('bal', () => elTop(P, -0.06), { ang: 0.3, I: 0.9 }); } },          // Hi, I’m Malee：书上隆起一块地，马莉转过来朝我们挥手
          { at: 3, run: () => { poseSet(SX.malee, {}); } },
          { at: 5, run: () => { rise(SX.pc.forest, 0); rise(SX.pc.lone, 0.1); rise(SX.pc.river, 0.2); look('bal', () => elV(0.0, 0.1, -0.1), { ang: 0.6, I: 0.5 }); } },          // I live in Thailand：林边、河从地里长出来
          { at: 8, run: () => { const H = [[SX.mom, -0.22, -0.33, EL1.mom, -Math.PI / 2], [SX.calf, 0.02, -0.32, EL1.calf, EL1.malee], [SX.aunt, 0.2, -0.33, EL1.aunt, -Math.PI / 2 - 0.1]];
              H.forEach(([E, x, z, to, face], i) => { elPut(E, x, z, 0, i * 0.15); elWalk(E, [[(x + to[0]) / 2, (z + to[1]) / 2 + 0.03], to], 1.9 + i * 0.15, 0.2 + i * 0.2, face); });
              { const B = SX.branch; TH.add(B); B.visible = true; B.position.set(EL1.twig[0], ELGY + 0.004, EL1.twig[1]); B.rotation.set(0, 0.5, Math.PI / 2); B.scale.setScalar(1); }
              SX.malee.lookTo = -0.4; look('chopin', () => elHerdC(), { ang: 0.6, I: 0.6 }); } },          // The elephant：象妈妈、小象、姨妈从林子里走出来
          { at: 12, run: () => { setFace(SX.malee, 'joy'); } },          // my favourite animal
          { at: 14, run: () => { const P = SX.malee; setFace(P, 'smile'); P.lookTo = 0; elFace(P, SX.calf.root.position.x, SX.calf.root.position.z); poseSet(P, { push: 0.45, lean: 0.2 }); elPose(SX.calf, { tb: 0.9, tc: 0.1, tt: 0.4, hp: -0.1, earS: 0.4 }); look('bal', () => elTop(P, -0.06), { ang: 0.3, I: 0.85 }); } },          // I love elephants：小象伸鼻子碰马莉，她摸摸它
          { at: 17, run: () => { elPulse([...SX.malee.mats.filter((m) => m !== SX.malee.faceM), ...elMats([SX.mom, SX.aunt, SX.calf])], 0, 0.9, 1.2); elPose(SX.aunt, { tb: 0.55, tc: 0.05, tt: 1.0, hp: 0.15 }); SX.pickTwig = 0.35; } },          // because：理由（它们）和喜欢它们的人一起亮；姨妈低头捡起地上的树枝
          { at: 19, run: () => { const E = SX.mom; elPose(E, { hp: 0.24, tb: 0.3, tc: 0.0, tt: 0.5, ts: 0.9, earS: 0.55 }); SX.push = 1; look('chopin', () => elHeadP(E), { ang: 0.4, I: 0.9 }); } },          // strong：象妈妈用额头顶着那棵大树，树被顶弯
          { at: 22, run: () => { SX.swatT = 0; SX.scatter = 1; look('chopin', () => elTop(SX.aunt, -0.05), { ang: 0.35, I: 0.9 }); } },          // clever：姨妈把树枝甩到背上赶苍蝇，苍蝇飞散
          { at: 23, run: () => { SX.push = 0; elPose(SX.mom, ELPOSE0); poseSet(SX.malee, {}); elPose(SX.calf, ELPOSE0); auto2('chopin', 'a symbol of good luck'); look('chopin', () => elHerdC(), { ang: 0.6, I: 0.55 }); } },          // a symbol of good luck here：树弹回去；一家子站在林边
          { at: 32, run: () => { const P = SX.malee; elFace(P, SX.mom.root.position.x, SX.mom.root.position.z); poseSet(P, { ask: 0.6 }); setFace(P, 'smile'); elPose(SX.mom, { tb: 2.2, tc: 0.12, tt: -0.2, hp: -0.15, earS: 0.6 }, 2.5); } },          // our national animal：马莉摊开手介绍象妈妈，象妈妈扬起鼻子
          { at: 38, run: () => { elPose(SX.mom, ELPOSE0); poseSet(SX.malee, {}); SX.swatT = -1; elPose(SX.aunt, ELPOSE0); SX.branch.visible = false; rise(SX.pc.table, 0); elGo(SX.mom, -0.215, 0.06, 1.1, Math.PI / 2); elFace(SX.aunt, 0); look('folk', () => elV(EL1.table[0], 0.05, EL1.table[1]), { ang: 0.5, I: 0.85 }); } },          // On 13 March：一张矮桌长出来，摆满水果；象妈妈转过身，姨妈从后面伸鼻子
          { at: 41, run: () => { const P = SX.malee; elWalk(P, [[0.07, 0.115]], 0.6, 0, [0.16, 0.17]); elFace(SX.calf, 0.07, 0.115); SX.eat = 1; } },          // we celebrate：马莉拿香蕉给小象，大象伸鼻子吃桌上的水果
          { at: 43, run: () => { poseSet(SX.malee, { hold: 0.8 }); setFace(SX.malee, 'joy'); elPose(SX.calf, { tb: 0.9, tc: 0.12, tt: 0.6, hp: -0.05, earS: 0.5 }); auto2('folk', 'Thai Elephant Day'); } },
        ],
        tableau: Array(6).fill(() => {}),
      },
      p2: {
        anchors: { chopin: (t) => (/huge|ears|trunks/.test(t || '') ? elTop(SX.mom, 0.03) : elTipP(SX.mom).add(elV(0, 0.12, 0))), folk: () => elTop(SX.dog, 0.08) },
        beats: [
          { at: 0, run: () => { elStart(); elReset(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.forest, 0); rise(SX.pc.river, 0); rise(SX.pc.lone, 0); rise(SX.pc.log, 0.2);
              elStage([[SX.mom, ...EL2.mom, -0.87], [SX.malee, ...EL2.malee, [0.3, 0.6]], [SX.aunt, ...EL2.aunt, -Math.PI / 2 + 0.2], [SX.calf, ...EL2.calf, Math.PI / 2 - 0.3]], 1.4);
              const D = SX.dog; D.root.position.set(-0.4, ELGY, 0.26); elIn(D, 0.2); elWalk(D, [EL2.dog], 1.2, 0.3, [0.1, 0.05]); elPut(SX.chick, ...EL2.chick, [0.1, 0.3], 0.5); SX.chick.peckOn = true;
              look('folk', () => elV(-0.12, 0.06, 0.15), { ang: 0.5, I: 0.7 }); } },          // Elephants look very different from other animals：一条狗、一只鸡来到象旁边
          { at: 3, run: () => auto2('folk', 'different from') },
          { at: 7, run: () => { const P = SX.malee; poseSet(P, { up: 1 }); setFace(P, 'surprise'); P.lookTo = -0.6; elPose(SX.mom, { hp: -0.12, tb: 0.3 }); look('chopin', () => elTop(SX.mom, -0.12), { ang: 0.45, I: 0.9 }); } },          // They are huge：马莉站在象腿边抬头看
          { at: 9, run: () => auto2('chopin', 'huge') },
          { at: 11, run: () => { for (const E of [SX.mom, SX.aunt, SX.calf]) elPose(E, { earS: 1, flap: 1 }); poseSet(SX.malee, {}); SX.malee.lookTo = 0; setFace(SX.malee, 'smile'); look('chopin', () => elHeadP(SX.mom), { ang: 0.3, I: 0.9 }); } },          // large ears：三头象都把耳朵扇开
          { at: 15, run: () => { for (const E of [SX.mom, SX.aunt, SX.calf]) elPose(E, { tb: 1.35, tc: -0.04, tt: 0.15 }, 2.2); } },          // long trunks：鼻子伸直
          { at: 17, run: () => { for (const E of [SX.aunt, SX.calf]) elPose(E, { tb: 0.12, tc: 0.03, tt: 0.25, earS: 0.15, flap: 0 }); elPose(SX.mom, { tb: 0.36, tc: 0.0, tt: 0.9, hp: 0.24, earS: 0.3, flap: 0 }, 3); SX.mom.hold = true; look('chopin', () => toTH(SX.logIn, 0, 0.03, 0), { ang: 0.3, I: 0.9 }); } },          // They can：象妈妈低头，鼻子卷住木头
          { at: 19, run: () => { SX.carry = { E: SX.mom, t: 0 }; elPose(SX.mom, { tb: 1.15, tc: 0.15, tt: 0.6, hp: 0.12, lean: -0.035 }, 1.2); } },          // pick up：慢慢卷起来（木头沉，鼻子卷得紧，头往下压）
          { at: 22, run: () => { const E = SX.mom; elWalk(E, [[E.root.position.x - 0.08, E.root.position.z + 0.06]], 0.85, 0.58, -0.87); look('chopin', () => elTipP(SX.mom), { ang: 0.3, I: 0.9 }); auto2('chopin', 'pick up and carry'); } },          // carry：卷着木头往前走
        ],
        tableau: Array(4).fill(() => {}),
      },
      p3: {
        anchors: { chopin: (t) => (/swim/.test(t || '') ? elV(0.39, 0.12, -0.14) : /one another/.test(t || '') ? elV(-0.05, 0.38, -0.06) : /look after/.test(t || '') ? elTop(SX.friend, 0.0) : elTop(SX.calf, 0.05)), bal: () => elTop(SX.malee, 0.02), folk: () => elV(0.33, 0.1, 0.0) },
        beats: [
          { at: 0, run: () => { elStart(); elReset(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.forest, 0); rise(SX.pc.river, 0); rise(SX.pc.bamboo, 0);
              elStage([[SX.mom, ...EL3.mom, Math.PI / 2], [SX.calf, ...EL3.calf, -Math.PI / 2 + 0.25], [SX.aunt, ...EL3.aunt, Math.PI / 2], [SX.malee, ...EL3.malee, [0.6, 0.2]]], 1.5);
              look('bal', () => elV(0.2, 0.1, 0.1), { ang: 0.6, I: 0.6 }); } },          // Elephants are like us：一家子和马莉都到了河边
          { at: 2, run: () => { auto2('bal', 'like us'); } },
          { at: 7, run: () => { SX.splashT = 0.01; elPose(SX.calf, { tb: 0.5, earS: 0.7, flap: 1 }); SX.maleeSplash = 1; const P = SX.malee; poseSet(P, { crouch: 1 }); setFace(P, 'joy'); look('chopin', () => SX.calf.root.position.clone().add(elV(0, 0.04, 0)), { ang: 0.35, I: 0.9 }); } },          // playful：小象在浅水里踩水，马莉也蹲在水边拍水
          { at: 10, run: () => auto2('chopin', 'playful') },
          { at: 12, run: () => { elPose(SX.mom, { tb: 0.62, tc: 0.0, tt: 0.3, hp: 0.25 }, 3); SX.spray = 0.01; } },          // love to play in the water：象妈妈把鼻子伸进水里吸水，再喷到背上
          { at: 18, run: () => { SX.spray = 0; SX.splashT = 0; elWalk(SX.calf, [[0.225, 0.17]], 0.85, 0, -0.55); elPose(SX.mom, ELPOSE0); const A = SX.aunt; elWalk(A, [[0.22, -0.18], [0.335, -0.12]], 0.85, 0, 0.0); SX.swimIn = { E: A, t: 0 }; look('chopin', () => elV(0.38, 0.06, -0.15), { ang: 0.3, I: 0.95 }); } },          // They are great swimmers：姨妈走进深水，游起来，只露出头顶和举起来的鼻子
          { at: 20, run: () => auto2('chopin', 'great swimmers') },
          { at: 22, run: () => { SX.spray = 0; elPose(SX.mom, ELPOSE0); poseSet(SX.malee, {});
              // 小象回到浅水时，游泳的成年象已转向上游，两条象鼻在画面上也能分开。
              if (SX.swimIn) { SX.swimIn.crossing = true; elWalk(SX.aunt, [[0.325, -0.235]], 1.3, 0, Math.PI); }
              elWalk(SX.calf, [EL3.calf], 1.2, 0, -Math.PI / 2 + 0.25); SX.maleeSplash = 0; setFace(SX.malee, 'smile'); SX.splashT = 0; elPose(SX.calf, { tb: 0.12, flap: 0, earS: 0.2 }); } },          // They are also clever
          { at: 26, run: () => { const F = SX.friend; elPut(F, ...EL3.friendFrom, 0.3, 0); elWalk(F, [[-0.4, -0.18], EL3.friend], 1.5, 0.1, Math.PI / 2); elWalk(SX.mom, [EL3.momMeet], 1.2, 0.2, -Math.PI / 2); elPose(SX.mom, { earS: 0.7, flap: 1, hp: -0.15 }); look('chopin', () => elV(-0.05, 0.2, -0.06), { ang: 0.6, I: 0.6 }); } },          // For example：一头好多年没见的象从林子里走出来；象妈妈转身看见了它
          { at: 30, run: () => { for (const E of [SX.mom, SX.friend]) elPose(E, { tb: 2.45, tc: 0.06, tt: 0.5, tw: 0.3, hp: -0.12, earS: 0.9, flap: 1 }, 2.2); SX.hug = 1; elSnd('rumble'); look('chopin', () => elV(-0.05, 0.26, -0.06), { ang: 0.3, I: 1.0 }); } },          // remember one another：两头象鼻子缠在一起，低低地叫
          { at: 31, run: () => auto2('chopin', 'one another') },
          { at: 34, run: () => { elPulse([SX.bambooMat, SX.water.material], 0, 1, 1.6); } },          // and places：竹子那儿（有吃的）、河里那汪水（有水的）亮一下
          { at: 36, run: () => { SX.hug = 0; elPose(SX.mom, { tb: 0.12, tc: 0.03, tt: 0.25, tw: 0, hp: 0, earS: 0.2, flap: 0 }); const F = SX.friend; elPose(F, { tw: 0, earS: 0.2, flap: 0 }); elFace(F, ...EL3.bamboo); SX.eatF = 1; look('folk', () => elV(EL3.bamboo[0], 0.15, EL3.bamboo[1]), { ang: 0.5, I: 0.8 }); } },          // food：老朋友转身就去吃竹子（记得哪里有吃的）
          { at: 38, run: () => { elPulse([SX.water.material], 0, 1.2, 1.4); look('folk', () => elV(0.34, 0.03, 0.0), { ang: 0.6, I: 0.8 }); } },          // water：河里那汪水
          { at: 42, run: () => { const M = SX.mom; elWalk(M, [[0.04, 0.09]], 0.95, 0, Math.PI / 2 + 0.2); const A = SX.aunt; SX.swimIn = null; SX.swimOut = { E: A, t: 0 }; elWalk(A, [[0.3, -0.17], [0.15, -0.16]], 1.8, 0.2, -Math.PI / 2 - 0.2); look('chopin', () => SX.calf.root.position.clone().add(elV(0, 0.05, 0)), { ang: 0.4, I: 0.85 }); } },          // Elephants are very kind too：象妈妈回到小象身边；姨妈上了岸
          { at: 44, run: () => { elPose(SX.mom, { tb: 1.05, tc: 0.1, tt: 0.5, hp: 0.15 }, 2.5); SX.stroke = 1; elPose(SX.calf, { tb: 0.12, earS: 0.4, flap: 0, hp: -0.1 }); } },          // kind：象妈妈用鼻子轻轻摸小象的背
          { at: 47, run: () => { SX.stroke = 0; SX.eatF = 0; elPose(SX.mom, ELPOSE0); const F = SX.friend; elFace(F, Math.PI / 2); elPose(F, { low: 1, earS: 0, hp: 0.25, tb: 0.5, tc: 0.02, tt: 0.1 }, 1.6); setFace(SX.malee, 'sad'); look('chopin', () => elTop(SX.friend, -0.15), { ang: 0.4, I: 0.9 }); } },          // They：老朋友慢慢趴下去，耳朵耷拉着
          { at: 48, run: () => { const F = SX.friend, fx = F.root.position.x, fz = F.root.position.z; elWalk(SX.mom, [[0.08, 0.025]], 0.85, 0, [fx, fz]); elWalk(SX.aunt, [[-0.02, -0.24]], 1.0, 0, [fx, fz]); auto2('chopin', 'look after'); } },          // look after：象妈妈转过来，姨妈也走过来
          { at: 50, run: () => { for (const E of [SX.mom, SX.aunt]) elPose(E, { tb: 0.9, tc: 0.12, tt: 0.4, hp: 0.2, earS: 0.3 }, 2.2); SX.comfort = 1; } },          // other elephants：用鼻子摸它、轻轻推它
          { at: 57, run: () => { SX.comfort = 0; const C = SX.calf; SX.friend.tgt.low = 0; SX.climb = { t: 0 }; elPose(C, { tb: 0.9, hp: -0.2, earS: 0.6 }); const M = SX.mom; elPose(M, ELPOSE0); elWalk(M, [[0.04, 0.1]], 0.7, 0, Math.PI / 2, { back: true }); setFace(SX.malee, 'smile'); look('chopin', () => C.root.position.clone().add(elV(0, 0.04, 0)), { ang: 0.35, I: 0.9 }); } },          // The big elephants：小象往岸上爬，滑下来；象妈妈走到它旁边
          { at: 61, run: () => { elPose(SX.mom, { tb: 1.0, tc: 0.06, tt: 1.1, hp: 0.15 }, 3); SX.climb.push = 1; elWalk(SX.mom, [[-0.015, 0.1]], 0.85, 0.1, Math.PI / 2, { back: true }); } },          // help the baby ones：象妈妈用鼻子把小象推上岸
        ],
        tableau: Array(8).fill(() => {}),
      },
      p4: {
        anchors: { chopin: (t) => (/count/.test(t || '') ? elHerdC().add(elV(0, 0.03, 0)) : elHerdC()), folk: () => elV(0.0, 0.36, -0.22), bal: () => elTop(SX.malee, 0.02) },
        beats: [
          { at: 0, run: () => { elStart(); elReset(); mood('day'); rise(SX.pc.base, 0); rise(SX.pc.forest, 0); rise(SX.pc.river, 0); rise(SX.pc.temple, 0.3);
              elStage([[SX.mom, -0.24, 0.03, Math.PI / 2 - 0.3], [SX.aunt, ...EL4.aunt, 0.0], [SX.calf, ...EL4.calf, Math.PI / 2 - 0.5], [SX.malee, -0.06, 0.23, [0.3, 0.3]]], 1.4);
              look('folk', () => elV(ELTEMPLE.x, 0.14, ELTEMPLE.z), { ang: 0.5, I: 0.7 }); } },          // Elephants are an important part of Thai life and culture：林边长出一座佛塔，门口两尊石象
          { at: 6, run: () => { const M = SX.mom, P = SX.malee; elWalk(M, [EL4.mom], 1.6, 0, Math.PI / 2 - 0.25); elWalk(P, [EL4.malee], 1.6, 0, [0.3, 0.6]); setFace(P, 'smile'); } },          // Thai life：马莉和象妈妈一起走
          { at: 9, run: () => { elPulse(SX.templeMats, 0, 1, 1.4); } },          // culture：佛塔和石象
          { at: 10, run: () => { mood('dawn', 1.0); for (const E of [SX.mom, SX.aunt, SX.calf]) elPose(E, { earS: 0.6, hp: -0.08 }); elGo(SX.calf, -0.09, 0.215, 1.0, Math.PI / 2 - 0.4); setFace(SX.malee, 'sad'); look('chopin', () => elHerdC(), { ang: 0.6, I: 0.45 }); } },          // However：光冷下来；象群挤在一起，小象贴着妈妈
          { at: 13, run: () => auto2('chopin', 'in danger') },
          { at: 15, run: () => { for (const T of SX.front) elPulse([T.mat], 0, 0.8, 1.2); const B = SX.bull; elPut(B, 0.33, -0.3, -Math.PI / 2, 0); elWalk(B, [EL4.bull], 1.6, 0.2, -Math.PI / 2 + 0.25); look('folk', () => elV(0.0, 0.2, -0.21), { ang: 0.6, I: 0.6 }); } },          // They live in forests：林边的树；一头长象牙的公象从林子里走出来
          { at: 21, run: () => { const order = [2, 4, 0, 3, 1, 5]; order.forEach((i, n) => { const T = SX.front[i]; T.d = 0.05 + n * 0.2; T.fallTo = 1; }); const B = SX.back; let n = 0; B.spots.forEach((s, i) => { if (i % 4 !== 1) { B.to[i] = 0; B.d[i] = 0.1 + (n++) * 0.05; } }); auto2('folk', 'cut down'); } },          // cut down：林边的树一棵接一棵倒下，只剩树桩
          { at: 23, run: () => auto2('folk', 'too many') },
          { at: 26, run: () => { look('chopin', () => elTop(SX.bull, -0.1), { ang: 0.3, I: 0.9 }); } },
          { at: 28, run: () => { SX.bull.fade = 0.6; elPose(SX.bull, { hp: 0.3, earS: 0, tb: 0.05 }, 1.2); } },          // kill elephants：公象暗下去（不演杀戮、不出武器）
          { at: 31, run: () => { elGlow([SX.bull.tuskM], 1); rise(SX.pc.stall, 0); elGlow([SX.ivoryM], 0.6); SX.bull.fade = 1; } },          // their ivory：它的象牙还亮着，象却淡掉了；小摊上摆出象牙制品
          { at: 33, run: () => { elGlow([SX.bull.tuskM, SX.ivoryM], 0); const P = SX.malee; elFace(P, P.root.position.x, P.root.position.z + 1); poseSet(P, { talk: 1 }); setFace(P, 'smile'); look('bal', () => elTop(P, -0.06), { ang: 0.3, I: 0.85 }); } },          // Let’s：马莉转过来对我们说
          { at: 34, run: () => { mood('day', 1.2); SX.front.forEach((T, n) => { if (T.fallTo) { T.regrow = true; T.gd = 0.05 + n * 0.14; } }); const B = SX.back; let n = 0; B.spots.forEach((s, i) => { if (B.to[i] === 0) { B.to[i] = 1; B.d[i] = 0.1 + (n++) * 0.04; } }); look('folk', () => elV(0.0, 0.2, -0.21), { ang: 0.6, I: 0.6 }); } },          // save the forests：树桩上长回树
          { at: 38, run: () => { const P = SX.malee; poseSet(P, { push: 0.55 }); SX.shake = 0.9; } },
          { at: 42, run: () => { SX.ivoryOut = 1; } },          // not buy things made of ivory：象牙制品退回桌里，小摊沉下去
          { at: 44, run: () => { sink(SX.pc.stall, 0.2); } },
          { at: 44, run: () => { const P = SX.malee; poseSet(P, {}); elFace(P, SX.mom.root.position.x, SX.mom.root.position.z); setFace(P, 'smile'); SX.countT = 0; auto2('chopin', 'Every elephant counts'); look('chopin', () => elHerdC(), { ang: 0.6, I: 0.6 }); } },          // Every elephant counts：大象一头一头亮起来，马莉在它们旁边
        ],
        tableau: Array(6).fill(() => {}),
      },
    };
    const ELCOUNT = () => [SX.mom, SX.aunt, SX.friend, SX.calf].filter((E) => E.root.visible && !E.pop?.out);
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 马莉、狗、鸡：走路、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); F.walkOn = k < 1; if (k >= 1) { F.mv = null; F.walkOn = false; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 6); if (Math.abs(dd) < 0.002) F.yaw = null; }
        const gh = SX.base.heightAt(F.root.position.x, F.root.position.z);
        if (F.spine) { F.pz = F.pz || {}; if (F.walkOn) { if (!F.pz.walk) { F.pzKeep = F.pz; poseSet(F, { walk: 1 }); } } else if (F.pz && F.pz.walk && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; } F.baseY = gh; poseTick(F, t, dt); }
        else { F.root.position.y = gh; if (F.bob) F.bob.position.y = F.walkOn ? Math.abs(Math.sin(t * 16)) * 0.003 : 0; }
      }
      { const P = SX.malee; if (P.root.visible && SX.shake > 0) { SX.shake -= dt; P.lookTo = SX.shake > 0 ? Math.sin(SX.shake * 18) * 0.35 : 0; } }
      { const D = SX.dog; if (D.root.visible) D.tail.rotation.z = Math.sin(t * 9) * 0.5; const H = SX.chick; if (H.root.visible) { const pk = H.peckOn ? Math.max(0, Math.sin(t * 3.1)) ** 6 : 0; H.head.rotation.x = pk * 1.1; H.bob.rotation.x = pk * 0.25; } }
      // 大象
      for (const E of SX.els) if (E.root.visible) elTick(E, t, dt);
      // 第 1 段：象妈妈顶树（树弯过去、叶子落下）；姨妈捡树枝、甩到背上赶苍蝇
      { const T = SX.lone; T.bendTo = SX.push ? 1 : 0; T.bend = damp(T.bend, T.bendTo, T.bendTo ? 2.2 : 5, dt); const osc = T.bendTo ? 0 : Math.sin(SX.padT * 11) * 0.06 * Math.min(1, T.bend * 6 + (T.ring || 0)); T.ring = Math.max(0, (T.ring || 0) - dt * 0.8); if (!T.bendTo && T.prevB > 0.5) T.ring = 1; T.prevB = T.bend;
        if (T.fall < 0.001) T.piv.rotation.z = T.bend * 0.42 + osc * (1 - T.bend); if (SX.push && T.bend > 0.15 && T.bend < 0.95 && SX.leaves && Math.random() < dt * 14) elEmit(SX.leaves, T.x + (Math.random() - 0.5) * 0.08 + 0.05, ELGY + T.h * 0.8, T.z + (Math.random() - 0.5) * 0.06, 0.02, 0.0, 0.0, 1.6, 1); }
      if (SX.pickTwig != null) { SX.pickTwig -= dt; const A = SX.aunt; if (SX.pickTwig <= 0) { SX.pickTwig = null; const B = SX.branch; B.visible = true; A.tip.add(B); B.position.set(0, 0.01 / A.ES, 0.0); B.rotation.set(-Math.PI / 2, 0, 0); B.scale.setScalar(1 / A.ES); elPose(A, { tb: 0.2, tc: 0.08, tt: 0.6, hp: 0 }); } }
      if (SX.swatT >= 0) { SX.swatT += dt; const A = SX.aunt, k = Math.min(1, SX.swatT * 2.5); A.tgt.tb = elL(0.2, 2.9, k); A.tgt.tc = 0.03; A.tgt.tt = 0.08; A.tgt.hp = -0.3; A.rate.hp = 4; A.tgt.ts = Math.sin(SX.swatT * 9) * 1.3 * k; A.rate.tb = 6; A.rate.ts = 12; }
      { const A = SX.aunt, on = SX.on === 'p1' && A.root.visible && (CUR === 'p1'); const c = on ? toTH(A.bodyJ, 0, 1.08, 0.12) : null; SX.flyK = damp(SX.flyK ?? 0, SX.scatter ? 1 : 0, 1.4, dt);
        SX.flies.forEach((f, i) => { if (!on || SX.flyK > 0.98) { f.visible = false; return; } f.visible = true; const ph = SX.padT * (5 + i * 0.7) + f.userData.ph, r = 0.03 + 0.012 * Math.sin(ph * 0.7), out = SX.flyK * 0.35; f.position.set(c.x + Math.cos(ph) * (r + out) + out * Math.cos(i), c.y + 0.01 * Math.sin(ph * 1.7) + out * 0.5, c.z + Math.sin(ph) * (r + out) * 0.8 + out * Math.sin(i)); f.scale.setScalar(0.0032 * (1 - SX.flyK)); }); }
      // 第 1 段大象日：吃水果（鼻子伸到桌上，再卷到嘴边）
      if (SX.eat && CUR === 'p1') for (const E of [SX.mom, SX.aunt]) { const c = (SX.padT * 0.55 + E.ph * 0.3) % 1; E.tgt.tb = c < 0.5 ? (E === SX.mom ? 0.7 : 0.5) : 1.55; E.tgt.tt = c < 0.5 ? 0.35 : 1.9; E.tgt.tc = c < 0.5 ? 0.02 : 0.12; E.tgt.hp = c < 0.5 ? 0.18 : -0.05; E.rate.tb = 4; E.rate.tt = 4; }
      if (SX.eat && CUR === 'p1') {
        SX.eat += dt;
        const elapsed = SX.eat - 1, hand = toTH(SX.malee.hand[1], 0, -0.002, 0);
        const table = SX.pc.table.g;
        const localHand = table.worldToLocal(TH.localToWorld(hand.clone()));
        SX.banana.position.lerpVectors(SX.bananaHome, localHand, ease(clamp01((elapsed - 0.4) / 0.55)));
        elReach(SX.calf, hand, clamp01(elapsed - 0.4));
      }
      // 第 2 段：卷起木头搬走
      if (SX.carry) { const c = SX.carry, E = c.E, L = SX.logIn; c.t += dt; if (!L.userData.held) { L.userData.held = true; L.updateMatrixWorld(true); TH.attach(L); L.userData.p0 = L.position.clone(); L.userData.r0 = L.rotation.y; }
        const k = ease(clamp01(c.t / 0.55)), tp = toTH(E.tj[ELN - 3], 0, 0, 0.1); L.position.lerpVectors(L.userData.p0, tp, k); L.rotation.set(0, elL(L.userData.r0, E.root.rotation.y + Math.PI / 2, k), 0.04 * Math.sin(c.t * 5) * k);
        // 鼻子在木头中段偏后握住，朝镜头的这一截留给学生看和点。
        L.translateZ(0.075 * k);
      }
      // 第 3 段：小象踩水（水花、波纹）；马莉拍水；象妈妈吸水、喷到背上
      if (SX.splashT > 0) { SX.splashT += dt; const C = SX.calf; if (C.root.visible) { C.tgt.lean = Math.sin(SX.splashT * 7) * 0.06; if ((SX.splashT % 0.45) < dt) { const p = toTH(C.legs[(Math.floor(SX.splashT / 0.45) % 2)].knee, 0, -0.22, 0); elRipple(p.x, p.z, 0.025); for (let i = 0; i < 6; i++) elEmit(SX.drops, p.x, ELWY + 0.004, p.z, (Math.random() - 0.5) * 0.12, 0.25 + Math.random() * 0.2, (Math.random() - 0.5) * 0.12, 0.6, 1); elSnd('splash', 0.6); } } }
      if (SX.maleeSplash && SX.malee.root.visible) { const P = SX.malee; SX.mSpl = (SX.mSpl || 0) + dt; if (SX.mSpl > 0.5) { SX.mSpl = 0; const p = toTH(P.root, 0, 0, 0.05); p.x += 0.03; for (let i = 0; i < 5; i++) elEmit(SX.drops, p.x, ELWY + 0.004, p.z, 0.05 + Math.random() * 0.08, 0.2 + Math.random() * 0.15, (Math.random() - 0.5) * 0.08, 0.6, 0.9); elRipple(p.x, p.z, 0.018); } P.pz && (P.pz.push = 0.6 + 0.4 * Math.sin(SX.padT * 8)); }
      if (SX.spray > 0) { SX.spray += dt; const E = SX.mom; if (SX.spray > 0.6 && SX.spray < 0.7) elPose(E, { tb: 3.0, tc: 0.18, tt: 0.3, hp: -0.1 }, 4); if (SX.spray > 1.0) { E.tj[ELN - 1].updateWorldMatrix(true, false); const tp = elTipP(E), dir = toTH(E.tip, 0, -1, 0).sub(tp).normalize(); for (let i = 0; i < 4; i++) elEmit(SX.drops, tp.x, tp.y, tp.z, dir.x * 0.45 + (Math.random() - 0.5) * 0.08, dir.y * 0.45 + 0.05, dir.z * 0.45 + (Math.random() - 0.5) * 0.08, 0.9, 1.5); } }
      // 姨妈游泳：走进深水沉下去，只露头顶，鼻子举出水面；上岸再站起来
      if (SX.swimIn) { const s = SX.swimIn; s.t += dt; if (s.t > 0.45) { elPose(s.E, { sw: 1, tb: 2.85, tc: 0.06, tt: -0.06, hp: -0.1, earS: 0.2 }, 3); if (!s.started) { s.started = true; elRipple(0.335, -0.12, 0.06); elSnd('splash'); } if (!s.E.mv && !s.crossing) { s.crossing = true; elWalk(s.E, [[0.335, -0.05]], 4, 0, 0); }; } }
      if (SX.swimOut) { const s = SX.swimOut; s.t += dt; if (s.t < 0.2) elPose(s.E, { sw: 0, tb: 0.12, tc: 0.03, tt: 0.25, hp: 0 }, 1.8); if (s.t > 2) SX.swimOut = null; }
      // 象妈妈摸小象；照顾趴下的姨妈；把小象推上岸
      if (SX.stroke) { SX.mom.tgt.ts = Math.sin(SX.padT * 3) * 0.6; SX.mom.rate.ts = 3; }
      if (SX.climb) { const c = SX.climb, C = SX.calf; c.t += dt; if (!c.push) { const k = (c.t % 1.4) / 1.4; C.tgt.lean = -0.25 * Math.sin(k * Math.PI); C.root.position.x = 0.37 - 0.035 * Math.sin(k * Math.PI); } else { c.pt = (c.pt || 0) + dt; const k = clamp01((c.pt - 0.3) / 1.0); C.tgt.lean = -0.25 * (1 - k); C.root.position.x = elL(0.37, 0.21, ease(k)); } }
      // 接触的位置跟着对方移动。相迎时两条鼻尖轻贴，扶幼象时鼻尖贴着小象的额头。
      if (SX.hug) {
        SX.hug += dt;
        const meet = toTH(SX.mom.tj[0], 0, 0, 0).lerp(toTH(SX.friend.tj[0], 0, 0, 0), 0.5);
        meet.y += 0.05;
        meet.z += 0.055;
        for (const [i, E] of [SX.mom, SX.friend].entries())
          elReach(E, meet.clone().add(elV(0, i * 0.008, 0)), clamp01((SX.hug - 1) * 3));
      }
      if (SX.stroke) {
        SX.stroke += dt;
        elReach(SX.mom, toTH(SX.calf.bodyJ, 0, 1.04, 0.04), clamp01((SX.stroke - 1) * 3));
      }
      if (SX.comfort) {
        SX.comfort += dt;
        const weight = clamp01((SX.comfort - 1) * 3);
        elReach(SX.mom, toTH(SX.friend.neck, 0.15, 0.12, 0.28), weight);
        elReach(SX.aunt, toTH(SX.friend.bodyJ, -0.25, 0.86, 0.19), weight);
      }
      if (SX.climb?.push) {
        elReach(SX.mom, toTH(SX.calf.neck, 0, 0.11, 0.32), clamp01(SX.climb.pt * 4));
      }
      // 第 3 段老朋友吃竹子
      if (SX.eatF && CUR === 'p3') { const E = SX.friend; E.tgt.tb = 1.3; E.tgt.tc = 0.025; E.tgt.tt = 0.12; E.tgt.hp = -0.1;
        SX.eatF += dt;
        elReach(E, elV(EL3.bamboo[0] + 0.037, 0.255 + 0.012 * Math.sin(SX.padT * 3), EL3.bamboo[1] - 0.025), clamp01((SX.eatF - 1) * 2));
      }
      // 第 4 段：树倒下、只剩树桩；长回来
      for (const T of [...SX.front, SX.lone]) { if (T.d > 0) { T.d -= dt; continue; } if (T.gd > 0) { T.gd -= dt; continue; }
        T.fall = T.fallTo ? Math.min(1, T.fall + dt * (0.6 + T.fall * 3.2)) : T.fall; if (T.fallTo && T.fall >= 1 && !T.thud) { T.thud = true; T.goneTo = 1; T.goneD = 0.35; const p = toTH(T.g, T.dir * T.h * 0.5, 0, 0); for (let i = 0; i < 6; i++) elEmit(SX.dust, p.x + (Math.random() - 0.5) * 0.1, ELGY + 0.01, p.z + (Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0.03, (Math.random() - 0.5) * 0.03, 1.1, 1, 1.5); elSnd('thud', 0.7); }
        if (T.goneD > 0) T.goneD -= dt; else T.gone = damp(T.gone, T.goneTo, 4, dt);
        if (T.regrow) { T.regrow = false; T.fall = T.fallTo = 0; T.gone = T.goneTo = 0; T.goneD = 0; T.thud = false; T.grow = 0; T.growTo = 1; }
        T.grow = damp(T.grow, T.growTo, 2.2, dt);
        if (T.fall > 0) { T.piv.rotation.z = T.dir * ease(T.fall) * Math.PI * 0.49; }
        else if (T !== SX.lone) T.piv.rotation.z = 0;
        const s = Math.max(0.001, (1 - T.gone) * (T.fall > 0 ? 1 : T.grow)); T.piv.scale.setScalar(s); T.piv.visible = s > 0.005; }
      { const B = SX.back; let ch = false; for (let i = 0; i < B.k.length; i++) { if (B.d[i] > 0) { B.d[i] -= dt; continue; } if (Math.abs(B.k[i] - B.to[i]) > 0.001) { B.k[i] = B.to[i] < B.k[i] ? Math.max(B.to[i], B.k[i] - dt * 3) : Math.min(B.to[i], B.k[i] + dt * 1.6); ch = true; } } if (ch || B.dirty) elBackSync(); }
      // 象牙制品退回桌里
      if (SX.ivoryOut) { const it = SX.ivoryItems; it.position.y = damp(it.position.y, ELGY + 0.02, 1.0, dt); it.scale.setScalar(Math.max(0.001, damp(it.scale.x, 0.001, 1.0, dt))); }
      // Every elephant counts：一头一头亮起来
      if (SX.countT >= 0) { const L = ELCOUNT(); const n0 = Math.floor(SX.countT / 0.3); SX.countT += dt; const n1 = Math.floor(SX.countT / 0.3); for (let i = n0; i < n1 && i < L.length; i++) { const E = L[i]; for (const m of E.mats) m.emissive.setHex(0xfff0d6); elGlow(E.mats, 0.32); elPulse(E.mats, 0, 0.5, 0.8); const g = SX.pools[i]; g.position.set(E.root.position.x, ELGY + 0.002, E.root.position.z); g.scale.setScalar(E.ES * 1.25); g.userData.to = 1; elSnd('chime', 1 + i * 0.125); } }
      // 粒子、波纹、水流
      for (const g of SX.pools) { g.userData.k = damp(g.userData.k, g.userData.to, 3, dt); g.visible = g.userData.k > 0.01; g.material.opacity = 0.5 * g.userData.k; }
      elPoolTick(SX.drops, dt, 1.2, 0.3, ELWY); elPoolTick(SX.dust, dt, -0.01, 1.5, null); elPoolTick(SX.leaves, dt, 0.06, 1.2, ELGY);
      for (const R of SX.ripples) { if (!R.visible) continue; R.userData.t += dt; const k = R.userData.t / 1.2; if (k < 0) { R.material.opacity = 0; continue; } if (k >= 1) { R.visible = false; continue; } const s = R.userData.r * (0.3 + 0.9 * k); R.scale.setScalar(s); R.material.opacity = 0.6 * (1 - k); }
      if (SX.waterTex && SX.pc.river.g.visible) SX.waterTex.offset.y -= dt * 0.02;
      // 亮：常亮 + 脉冲
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { const u = m.userData; m.emissiveIntensity = u.gl * 0.45 + u.pl * 0.8; }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠东西摆的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const vis = (F) => F.root.visible && !F.pop?.out && (F.fade == null || (F.fadeK ?? 0) < 0.9), herd = SX.herd.filter(vis).map((E) => E.root), ears = SX.herd.filter(vis).flatMap((E) => E.ears), trunks = SX.herd.filter(vis).map((E) => E.tj[0]);
      const adults = [SX.mom, SX.aunt, SX.friend].filter(vis).map((E) => E.root), M = SX.malee.root;
      const trees = [...SX.front, SX.lone].map((T) => T.g);
      return {
        malee: [M], land: [SX.base.top, SX.forestG, SX.water], herd, herdAll: [...herd, ...(vis(SX.bull) ? [SX.bull.root] : [])], mom: [SX.mom.root], aunt: [SX.aunt.root], calf: [SX.calf.root], friend: [SX.friend.root], bull: [SX.bull.root],
        reason: [M, SX.mom.root, SX.lone.g, SX.aunt.root, SX.branch], strong: [SX.mom.root, SX.lone.g], clever: [SX.aunt.root, SX.branch], tree: [SX.lone.g], table: [SX.pc.table.g], ted: [SX.pc.table.g, ...herd, M],
        others: [SX.dog.root, SX.chick.root], dog: [SX.dog.root], chick: [SX.chick.root], ears, momEars: SX.mom.ears, trunks, momTrunk: [SX.mom.tj[0]], log: [SX.logIn], momLog: [SX.mom.root, SX.logIn],
        likeUs: [M, ...herd], kindPair: [SX.mom.root, SX.calf.root], herdA: [SX.mom, SX.aunt, SX.friend].filter(vis).map((E) => E.root),
        water: [SX.pc.river.g], playW: [SX.calf.root, SX.mom.root, SX.pc.river.g], swimmer: [SX.aunt.root], places: [SX.pc.bamboo.g, SX.pc.river.g], food: [SX.pc.bamboo.g], pair: [SX.mom.root, SX.friend.root], adults,
        carers: [SX.mom.root, SX.aunt.root], care: [SX.mom.root, SX.aunt.root, SX.friend.root], helpBaby: [SX.mom.root, SX.calf.root], temple: [SX.pc.temple.g], life: [M, SX.mom.root], forests: [SX.forestG, SX.lone.g], trees, stumps: trees,
        ivory: [SX.ivoryItems, ...SX.bull.tusks], ivoryThings: [SX.ivoryItems], stall: [SX.pc.stall.g],
      };
    };
