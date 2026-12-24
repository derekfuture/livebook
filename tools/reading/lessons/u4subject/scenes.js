    // ── My Favourite Subject（七上 Unit 4 Section B 1b）：留言板上 Mike Davis 和 Wu Binbin 的两条帖子。段的顺序照课本版面：Mike（7:09 PM）在上，Binbin（8:12 PM）在下。
    //   台上是一个能转的圆台（小剧场的转台）：前一半是 Mike 在加拿大的学校，背靠背的另一半是 Binbin 在中国的学校——它们在地球的两边。
    //   两所学校都是剖开的教学楼，一间间教室上下两层并排（像一只剖开的娃娃屋）。
    //   这一课的巧思（单元语法 and、but、because 由世界演出来）：
    //     and：每念一门科目，那间教室就亮一间，一间接一间亮下去（and have gym 最后一间是体育馆）；
    //     because：最喜欢的那间从一排里往前滑出来、落到院子里变成主角，理由就在屋里发生（课好玩、学新歌）；
    //     but：Binbin 的教室一间间都亮着（I like all the subjects），读到 but 其余的光退下去，只有数学教室往前滑出来。
    //   交接：Mike 问完我们，下一段一开始转台转半圈，背面中国的学校转到前面（世界的另一边回答了他）。
    //   in the future：两个人用同一个做法——院子里升起一个小圆台、一束光打下来，Mike 站上去当歌手，Binbin 穿上白大褂站到实验台前。结尾 Binbin 站在将来的样子里，数学教室在身后亮着。
    //   事实：加拿大 10 月是秋天，枫叶红了；加拿大是英法双语国家，学校普遍学法语；gym 就是体育课（中国叫 PE）。中国学校：教学楼、国旗杆、教室墙上的国旗。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.42;
    const LESSON_ACCENT = 0xd8442c;          // 强调色：枫叶、两面国旗的红
    const SB = { DIR: [0, 0.36, 0.933], Y: 0.016, RD: 0.53, D: 0.13, RH: 0.165, FH: 0.17, SL: 0.012, H: 0.155, AH: 0.175, RSM: 1.45, RSC: 1.4, LAND: [0.14, 0.3], DAIS: [-0.24, 0.35] };
    SB.F0 = SB.Y + 0.006; SB.F1 = SB.F0 + SB.FH + SB.SL; SB.TOP = SB.F1 + SB.FH;
    const SX = { pops: new Set(), all: [], pulses: [], padT: 0, seqs: [], rooms: [], items: [], glowM: new Set(), standK: 0, standTo: 0 };
    const sbV = (x, y, z) => new V3(x, y, z);
    const sbL = (a, b, k) => a + (b - a) * k;
    const sbSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const sbRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const SBWARM = new THREE.Color(0xffc477), SBTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块
    const sbMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(sbV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), sbV(sx, sy, sz));
    const sbMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') q.deleteAttribute(k); q.deleteAttribute('normal'); q.computeVertexNormals(); return [q, c == null ? null : new THREE.Color(c)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); if (c) for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } else col.set(q.attributes.color.array, o * 3); o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.computeBoundingSphere(); return g;
    };
    const sbGlowable = (m) => { m.emissive.copy(SBWARM); m.emissiveIntensity = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const sbMesh = (parts, mat, o = {}) => { const me = new THREE.Mesh(sbMerge(parts), mat); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.userData.noFrame = !o.frame; if (o.noOutline) me.userData.noOutline = true; else me.geometry.userData.inkCreases = true; return me; };
    const sbFgM = (rough = 0.8, extra = {}) => { const m = M(0xffffff, rough, { vertexColors: true, ...extra }); m.userData.inkFg = true; return sbGlowable(m); };
    const sbEnvM = (rough = 0.9, extra = {}) => sbGlowable(envM(0xffffff, rough, { vertexColors: true, ...extra }));
    const SBBOX = new THREE.BoxGeometry(1, 1, 1), SBSPH = new THREE.SphereGeometry(1, 14, 10), SBCYL = new THREE.CylinderGeometry(1, 1, 1, 16), SBCONE = new THREE.ConeGeometry(1, 1, 14);
    const bb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [SBBOX, sbMx(x, y, z, rx, ry, rz, w, h, d), c];
    const bc = (x, y, z, r, h, c, rx = 0, rz = 0, ry = 0) => [SBCYL, sbMx(x, y, z, rx, ry, rz, r, h, r), c];
    const bsp = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [SBSPH, sbMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const bco = (x, y, z, r, h, c, rx = 0, ry = 0, rz = 0) => [SBCONE, sbMx(x, y, z, rx, ry, rz, r, h, r), c];
    const btube = (pts, r, c, seg = 8) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => sbV(...p))), seg, r, 6, false), null, c];
    // ── 国旗（贴图）：加拿大枫叶旗（红白红 1:2:1，中间红枫叶）；中华人民共和国国旗（3:2，一颗大星四颗小星，小星各有一尖对着大星中心）
    const sbMaple = (x, cx, cy, s) => {          // 一片十一尖的枫叶（加拿大国旗上的样子），s 是叶宽的一半
      const P = [[0, -1], [0.07, -0.55], [0.5, -0.62], [0.42, -0.46], [0.85, -0.12], [0.74, -0.06], [0.82, 0.25], [0.55, 0.18], [0.5, 0.36], [0.2, 0.08], [0.32, 0.7], [0.13, 0.62], [0, 0.9]];
      x.beginPath(); const pts = [...P, ...P.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; pts.forEach(([a, b], i) => { const px = cx + a * s, py = cy - b * s; if (i) x.lineTo(px, py); else x.moveTo(px, py); }); x.closePath(); x.fill();
      x.fillRect(cx - s * 0.04, cy + s * 0.55, s * 0.08, s * 0.45);
    };
    const sbFlagCA = () => canvasTex(240, 120, (x, w, h) => { x.fillStyle = '#d52b1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(w / 4, 0, w / 2, h); x.fillStyle = '#d52b1e'; sbMaple(x, w / 2, h * 0.52, h * 0.4); });
    const sbStar = (x, cx, cy, r, rot) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * 0.382 : r; const px = cx + Math.sin(a) * rr, py = cy - Math.cos(a) * rr; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.closePath(); x.fill(); };
    const sbFlagCN = () => canvasTex(300, 200, (x, w, h) => { const u = w / 30; x.fillStyle = '#de2910'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffde00'; sbStar(x, 5 * u, 5 * u, 3 * u, 0); for (const [sx, sy] of [[10, 2], [12, 4], [12, 7], [10, 9]]) sbStar(x, sx * u, sy * u, u, Math.atan2(5 - sx, -(5 - sy)) ); });
    const sbFlagFR = () => canvasTex(150, 100, (x, w, h) => { x.fillStyle = '#002654'; x.fillRect(0, 0, w / 3, h); x.fillStyle = '#ffffff'; x.fillRect(w / 3, 0, w / 3, h); x.fillStyle = '#ce1126'; x.fillRect(2 * w / 3, 0, w / 3, h); });
    // ── 教室：一只没有前墙、没有顶的盒子（地板、后墙、两边的墙），里面摆这一科的东西；后墙上一张贴图（黑板、海报、地图）
    //   房间坐标：原点在地板底面中心，x 右、z 朝外（开口那一面）、y 上
    const sbDecal = (R, tex, x, y, w, h, z = 0.0008) => { const m = M(0xffffff, 0.85, { map: tex, transparent: true, alphaTest: 0.04 }); m.userData.inkFg = true; m.userData.inkKeepTextures = true; R.mats.push(m); const p = mesh(new THREE.PlaneGeometry(w, h), m, R.g, x, y, -SB.D / 2 + 0.004 + z); p.castShadow = false; p.raycast = () => {}; p.userData.noFrame = true; return p; };
    const sbDesk = (q, x, z, c = 0xc9a874, leg = 0x6b6f76) => { q.push(bb(x, 0.046, z, 0.05, 0.004, 0.03, c)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(bb(x + sx * 0.021, 0.024, z + sz * 0.011, 0.003, 0.044, 0.003, leg)); };
    const sbStool = (q, x, z, c = 0x8a6a4a) => { q.push(bb(x, 0.026, z, 0.026, 0.004, 0.022, c)); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(bb(x + sx * 0.01, 0.013, z + sz * 0.008, 0.0025, 0.026, 0.0025, 0x5a5048)); };
    const sbBooks = (q, x0, x1, y, z, rr) => { let x = x0; while (x < x1 - 0.004) { const w = 0.004 + rr() * 0.003, h = 0.016 + rr() * 0.008; q.push(bb(x + w / 2, y + h / 2, z, w, h, 0.012, [0xb5473a, 0x3d6b9a, 0x5f8a4e, 0xd9a441, 0x6a4f8a, 0x2f4f5f][Math.floor(rr() * 6)])); x += w + 0.0006; } };
    const SBKIND = {
      maths: (R, q, cn) => {          // 黑板（中国：墨绿；加拿大：白板）、讲台、几张课桌
        if (cn) { const bm = M(0x2c4a3c, 0.95); bm.userData.inkFg = true; R.mats.push(bm); mesh(new THREE.BoxGeometry(R.w * 0.72, 0.075, 0.004), bm, R.g, 0, 0.1, -SB.D / 2 + 0.006).castShadow = false; } else q.push(bb(0, 0.1, -SB.D / 2 + 0.006, R.w * 0.72, 0.075, 0.004, 0xf1f2ee));          // 中国教室的黑板单独一块（不跟着屋里的暖光变色）
        q.push(bb(0, 0.061, -SB.D / 2 + 0.01, R.w * 0.72, 0.004, 0.008, 0x9a9488));
        if (cn) { q.push(bb(R.w * 0.3, 0.032, -0.018, 0.045, 0.052, 0.024, 0xa47a52)); sbDesk(q, -0.06, 0.02); sbStool(q, -0.06, 0.045); sbDesk(q, 0.045, 0.03); sbStool(q, 0.045, 0.055); }
        else { sbDesk(q, -0.05, 0.02); sbDesk(q, 0.04, 0.02); q.push([new THREE.TorusGeometry(0.018, 0.002, 6, 24), sbMx(R.w * 0.38, 0.11, -SB.D / 2 + 0.008), 0xb5473a], bco(R.w * 0.38, 0.09, -SB.D / 2 + 0.008, 0.012, 0.02, 0x3d6b9a)); }
      },
      music: (R, q) => {          // 立式钢琴（靠右墙，琴键朝左）、琴凳、放乐器的小桌、木琴架（谱架另做，读到 new songs 才立起来）
        const px = R.w / 2 - 0.022; q.push(bb(px, 0.04, -0.008, 0.03, 0.074, 0.08, 0x2c2a2e), bb(px - 0.02, 0.05, -0.008, 0.012, 0.004, 0.074, 0xf4f1ea), bb(px - 0.016, 0.053, -0.008, 0.006, 0.003, 0.07, 0x1c1b1e), bb(px - 0.02, 0.03, -0.008, 0.01, 0.04, 0.074, 0x2c2a2e));
        q.push(bb(R.w / 2 - 0.07, 0.026, -0.008, 0.026, 0.004, 0.04, 0x3a3036)); for (const sz of [-1, 1]) for (const sx of [-1, 1]) q.push(bb(R.w / 2 - 0.07 + sx * 0.01, 0.013, -0.008 + sz * 0.016, 0.003, 0.026, 0.003, 0x2a2a2e));
        q.push(bb(0.03, 0.034, -0.052, 0.06, 0.004, 0.022, 0xa8805a)); for (const sx of [-1, 1]) q.push(bb(0.03 + sx * 0.026, 0.017, -0.052, 0.003, 0.034, 0.018, 0x7a5a3e));          // 放乐器的小桌
        q.push(bb(-0.088, 0.028, 0.05, 0.05, 0.004, 0.02, 0x7a5a3e)); for (const sx of [-1, 1]) q.push(bb(-0.088 + sx * 0.02, 0.014, 0.05, 0.003, 0.028, 0.003, 0x5a4434));          // 木琴架（矮桌）
      },
      french: (R, q) => { sbDesk(q, -0.05, 0.02); sbDesk(q, 0.045, 0.02); },
      history: (R, q) => {          // 一张旧地图（贴图）、沙漏、一只古陶罐
        q.push(bb(0.075, 0.024, -0.04, 0.03, 0.048, 0.03, 0xd8d0c0), bsp(0.075, 0.066, -0.04, 0.012, 0.018, 0.012, 0xb07a4a), bc(0.075, 0.08, -0.04, 0.006, 0.008, 0xb07a4a), bsp(0.075, 0.07, -0.04, 0.0135, 0.008, 0.0135, 0x2a2420));
        q.push(bc(-0.075, 0.003, -0.045, 0.012, 0.003, 0x6b4a2e), bc(-0.075, 0.033, -0.045, 0.012, 0.003, 0x6b4a2e), bco(-0.075, 0.011, -0.045, 0.009, 0.014, 0xe8d8a8, Math.PI), bco(-0.075, 0.025, -0.045, 0.009, 0.014, 0xe8d8a8)); for (const a of [0, 2.1, 4.2]) q.push(bc(-0.075 + Math.cos(a) * 0.01, 0.018, -0.045 + Math.sin(a) * 0.01, 0.0012, 0.03, 0x6b4a2e));
        sbDesk(q, -0.01, 0.03);
      },
      english: (R, q) => { const rr = sbRand(R.seed); q.push(bb(0, 0.06, -SB.D / 2 + 0.012, R.w * 0.86, 0.11, 0.02, 0x8a6a4a)); for (const y of [0.012, 0.05, 0.088]) { q.push(bb(0, y, -SB.D / 2 + 0.014, R.w * 0.84, 0.003, 0.018, 0x6f533a)); sbBooks(q, -R.w * 0.41, R.w * 0.41, y + 0.0015, -SB.D / 2 + 0.016, rr); } sbDesk(q, -0.035, 0.03); sbDesk(q, 0.04, 0.03); },
      it: (R, q) => { for (const x of [-0.055, 0.0, 0.055]) { sbDesk(q, x, -0.02, 0xd8d8d4); q.push(bb(x, 0.065, -0.026, 0.028, 0.02, 0.003, 0x26292e), bb(x, 0.052, -0.026, 0.004, 0.008, 0.004, 0x26292e), bb(x, 0.049, -0.014, 0.022, 0.002, 0.008, 0x3a3d42)); } },
      science: (R, q) => {          // 实验台、烧瓶和烧杯（带颜色的液体）、显微镜
        q.push(bb(0, 0.025, -0.035, R.w * 0.8, 0.05, 0.04, 0x5a6670), bb(0, 0.051, -0.035, R.w * 0.82, 0.003, 0.042, 0x2f3438));
        for (const [x, c] of [[-0.05, 0x5fa86a], [-0.02, 0x4f86c6], [0.025, 0xd06a3a]]) q.push(bsp(x, 0.062, -0.035, 0.009, 0.009, 0.009, 0xdfe8ec), bc(x, 0.076, -0.035, 0.0028, 0.016, 0xdfe8ec), bsp(x, 0.06, -0.035, 0.0075, 0.006, 0.0075, c));
        q.push(bb(0.055, 0.054, -0.035, 0.012, 0.004, 0.012, 0x2a2c30), bc(0.055, 0.066, -0.04, 0.0025, 0.022, 0x2a2c30), bc(0.055, 0.078, -0.034, 0.003, 0.016, 0x3a3c42, 0.6));
        sbDesk(q, 0.0, 0.035);
      },
      gym: (R, q) => {          // 体育馆：木地板、后墙上的篮筐、几只球（gym 和 PE 都是体育课，两边一个样子）
        q.push(bb(0, 0.0062, 0, R.w - 0.01, 0.0006, SB.D - 0.004, 0xc89a62));
        q.push(bb(0, 0.12, -SB.D / 2 + 0.01, 0.06, 0.04, 0.003, 0xf4f2ec), bb(0, 0.112, -SB.D / 2 + 0.0115, 0.022, 0.016, 0.001, 0xc8392e), [new THREE.TorusGeometry(0.0095, 0.0013, 6, 18), sbMx(0, 0.1, -SB.D / 2 + 0.022, Math.PI / 2), 0xd8642c], bb(0, 0.1, -SB.D / 2 + 0.014, 0.004, 0.004, 0.012, 0xd8642c));
        for (const [x, z, c] of [[-0.05, 0.03, 0xd8742c], [0.04, 0.02, 0xd8742c], [-0.02, 0.045, 0xeeeae0]]) q.push(bsp(x, 0.0145, z, 0.0085, 0.0085, 0.0085, c));
        q.push(bb(-R.w / 2 + 0.03, 0.05, -0.02, 0.006, 0.09, 0.05, 0xa8865e));
      },
      chinese: (R, q) => { sbDesk(q, -0.05, 0.02); sbDesk(q, 0.045, 0.02); q.push(bc(0.045, 0.055, 0.02, 0.005, 0.014, 0x6a5a4a)); for (let i = 0; i < 3; i++) q.push(bc(0.043 + i * 0.002, 0.066, 0.02, 0.0008, 0.016, 0x3a2a1a, 0.15 * (i - 1))); },
    };
    SBKIND.pe = SBKIND.gym;
    const sbDecals = {
      maths: (R) => canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#3a4a6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(30, 100); x.lineTo(90, 100); x.lineTo(30, 40); x.closePath(); x.stroke(); x.beginPath(); x.arc(150, 70, 30, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#3a4a6a'; x.font = 'bold 26px sans-serif'; x.fillText('3 + 4 = 7', 120, 30); }),
      french: () => canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e9e2d2'; x.fillRect(150, 14, 80, 104); x.strokeStyle = '#4a4a50'; x.lineWidth = 3; x.beginPath(); x.moveTo(190, 24); x.lineTo(172, 108); x.moveTo(190, 24); x.lineTo(208, 108); x.moveTo(178, 80); x.lineTo(202, 80); x.moveTo(182, 58); x.lineTo(198, 58); x.moveTo(173, 108); x.quadraticCurveTo(190, 88, 207, 108); x.stroke(); }),
      history: () => canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#e6d6ac'; x.fillRect(20, 16, 140, 96); x.strokeStyle = '#8a6a3a'; x.lineWidth = 2; x.strokeRect(20, 16, 140, 96); x.strokeStyle = '#7a5a30'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(40, 40); x.bezierCurveTo(60, 30, 80, 60, 70, 80); x.bezierCurveTo(60, 95, 90, 100, 100, 90); x.moveTo(110, 36); x.bezierCurveTo(130, 30, 150, 50, 140, 70); x.bezierCurveTo(130, 85, 115, 70, 110, 60); x.stroke(); }),
      chinese: () => canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#efe6d0'; x.fillRect(96, 6, 64, 116); x.fillStyle = '#7a5a3a'; x.fillRect(92, 4, 72, 5); x.fillRect(92, 119, 72, 5); x.fillStyle = '#1c1a1a'; x.font = 'bold 21px "Kaiti SC","STKaiti","KaiTi",serif'; x.textAlign = 'center'; '学而时习之'.split('').forEach((c, i) => x.fillText(c, 128, 30 + i * 21)); }),
    };
    const sbRoom = (key, kind, w, cn, word) => {
      const R = { key, kind, w, cn, word, g: new THREE.Group(), mats: [], lit: 0, litTo: 0, glow: 0, glowTo: 0, u: 0, uTo: 0, seed: key.length * 7 + Math.round(w * 100) };
      const q = [], wall = cn ? 0xf2efe6 : 0xefe6d6, floor = cn ? 0xc9c6bd : 0xbfa483, side = cn ? 0xe4e1d8 : 0xe2d6c2;
      q.push(bb(0, 0.003, 0, w, 0.006, SB.D, floor), bb(0, SB.RH / 2 + 0.003, -SB.D / 2 + 0.002, w, SB.RH, 0.004, wall));
      for (const s of [-1, 1]) q.push(bb(s * (w / 2 - 0.002), SB.RH / 2 + 0.003, 0, 0.004, SB.RH, SB.D, side));
      q.push(bb(0, SB.RH - 0.004, -SB.D / 2 + 0.006, w * 0.5, 0.004, 0.006, 0xfaf4dc));          // 后墙顶上一条灯
      SBKIND[kind]?.(R, q, cn);
      const m = sbFgM(0.85); R.mats.push(m); R.shell = sbMesh(q, m); R.g.add(R.shell); R.shell.raycast = THREE.Mesh.prototype.raycast;
      if (sbDecals[kind] && !(kind === 'maths' && cn)) sbDecal(R, sbDecals[kind](R), kind === 'chinese' ? 0.01 : -0.01, 0.1, w * 0.62, w * 0.31, kind === 'maths' ? 0.0048 : 0.0008);
      if (kind === 'french') { const fm = M(0xffffff, 0.8, { map: sbFlagFR() }); fm.userData.inkFg = true; fm.userData.inkKeepTextures = true; R.mats.push(fm); mesh(new THREE.PlaneGeometry(0.045, 0.03), fm, R.g, -0.045, 0.115, -SB.D / 2 + 0.005).castShadow = false; }
      if (cn) { const fm = M(0xffffff, 0.8, { map: SX.cnTex }); fm.userData.inkFg = true; fm.userData.inkKeepTextures = true; R.mats.push(fm); mesh(new THREE.PlaneGeometry(0.027, 0.018), fm, R.g, 0, SB.RH - 0.018, -SB.D / 2 + 0.0045).castShadow = false; }          // 教室后墙正中一面小国旗
      for (const mm of R.mats) mm.userData.base = mm.color.clone();
      R.pool = glowPool(w * 0.42, 0xffd9a0, 0); R.pool.position.set(0, 0.0068, 0.005); R.pool.scale.set(1, 1, SB.D / w); R.pool.visible = false; R.g.add(R.pool);          // 亮着的教室地上一片暖光
      SX.rooms.push(R); return R;
    };
    // ── 教学楼：楼板、屋顶、两头的墙（加拿大红砖；中国白瓷砖、蓝玻璃窗），中间一道墙把两所学校隔开
    const sbSchool = (cn) => {
      const g = new THREE.Group(), q = [], W = 0.8, Dz = SB.D + 0.006, brick = cn ? 0xeae7df : 0xa9553e, slab = cn ? 0xd3d6d8 : 0xe9e4da, trim = cn ? 0x8aa3b8 : 0x5a3a30;
      q.push(bb(0, SB.Y + 0.003, Dz / 2, W + 0.024, 0.006, Dz, slab));
      q.push(bb(0, SB.F0 + SB.FH + SB.SL / 2, Dz / 2, W + 0.024, SB.SL, Dz + 0.004, slab));
      q.push(bb(0, SB.TOP + SB.SL / 2, Dz / 2, W + 0.024, SB.SL, Dz + 0.006, slab), bb(0, SB.TOP + SB.SL + 0.009, Dz - 0.002, W + 0.024, 0.018, 0.008, cn ? 0xdfe2e4 : brick), bb(0, SB.TOP + SB.SL + 0.019, Dz - 0.002, W + 0.03, 0.003, 0.012, trim));
      for (const s of [-1, 1]) {
        q.push(bb(s * (W / 2 + 0.006), (SB.F0 + SB.TOP) / 2, Dz / 2, 0.012, SB.TOP - SB.F0, Dz, brick));
        for (const y of [SB.F0 + 0.06, SB.F1 + 0.06]) for (const z of [0.035, 0.095]) q.push(bb(s * (W / 2 + 0.0125), y + 0.03, z, 0.002, 0.06, 0.04, cn ? 0x7f9db6 : 0x3d4650), bb(s * (W / 2 + 0.013), y + 0.03, z, 0.0015, 0.062, 0.003, cn ? 0xffffff : 0xf0ece4));
      }
      q.push(bb(0, (SB.F0 + SB.TOP) / 2, 0.0015, W, SB.TOP - SB.F0, 0.003, 0x4a4a50));          // 中间那道墙（教室滑出去以后露出来的空格是暗的）
      const m = cn ? sbFgM(0.85) : sbFgM(0.9); g.add(sbMesh(q, m)); g.userData.frameM = m;
      return g;
    };
    // ── 树：加拿大的红枫（10 月，叶子红了、橙了）；中国校园里的绿树
    const sbTree = (q, x, z, h, cols, seed, r0 = 0.05) => {
      const rr = sbRand(seed); q.push(btube([[x, SB.Y - 0.002, z], [x + 0.004, SB.Y + h * 0.5, z], [x - 0.002, SB.Y + h * 0.75, z]], 0.007, 0x5a4636, 8));
      for (let i = 0; i < 14; i++) { const a = rr() * 6.28, d = rr() * r0, r = r0 * (0.45 + rr() * 0.3); q.push(bsp(x + Math.cos(a) * d, SB.Y + h * 0.78 + rr() * h * 0.3 - d * 0.4, z + Math.sin(a) * d * 0.8, r * 1.1, r * 0.85, r, cols[i % cols.length])); }
    };
    // ── 转台（地面贴图：前半是加拿大的草地和落叶，后半是中国学校的广场和红色跑道；侧面一圈木边）
    const sbDisc = () => {
      const g = new THREE.Group(), R = SB.RD;
      const tex = canvasTex(1024, 1024, (x, w, h) => {
        const c = w / 2, rr = sbRand(4);
        x.fillStyle = '#c9c5bb'; x.fillRect(0, 0, w, h / 2);          // 上半（转台后面）：中国学校的广场
        for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,120,118,${0.05 + rr() * 0.06})`; x.fillRect(rr() * w, rr() * h / 2, 3 + rr() * 6, 2 + rr() * 3); }
        x.strokeStyle = 'rgba(150,146,138,0.45)'; x.lineWidth = 1.5; for (let u = 0; u < w; u += 48) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h / 2); x.stroke(); } for (let v = 0; v < h / 2; v += 48) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
        x.lineWidth = 46; x.strokeStyle = '#b8574a'; x.beginPath(); x.arc(c, c, c * 0.9, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#f1e9e0'; for (const rr2 of [0.9 - 0.043, 0.9, 0.9 + 0.043]) { x.beginPath(); x.arc(c, c, c * rr2, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }          // 红色塑胶跑道（沿着台边）
        x.fillStyle = '#a7b07a'; x.fillRect(0, h / 2, w, h / 2);          // 下半（转台前面）：加拿大的草地，深秋偏黄
        for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${90 + rr() * 50},${110 + rr() * 40},${60 + rr() * 30},${0.08 + rr() * 0.1})`; x.fillRect(rr() * w, h / 2 + rr() * h / 2, 2 + rr() * 5, 1 + rr() * 2); }
        for (let i = 0; i < 260; i++) { const px = rr() * w, py = h / 2 + rr() * h / 2, s = 4 + rr() * 5; x.fillStyle = ['#c8402a', '#d8642c', '#e0902e', '#b83424'][i % 4]; x.save(); x.translate(px, py); x.rotate(rr() * 6.28); x.beginPath(); x.ellipse(0, 0, s, s * 0.6, 0, 0, 6.28); x.fill(); x.restore(); }          // 地上的落叶
        x.fillStyle = '#d8cfbd'; x.beginPath(); x.moveTo(c - 70, h / 2 + 40); x.lineTo(c + 70, h / 2 + 40); x.lineTo(c + 120, h); x.lineTo(c - 120, h); x.closePath(); x.globalAlpha = 0.0; x.fill(); x.globalAlpha = 1;
      });
      const side = new THREE.CylinderGeometry(R, R * 1.01, SB.Y, 72, 1, true); const sm = M(0x9a7a58, 0.8); sm.userData.inkFg = true; sm.side = THREE.DoubleSide;
      const sd = new THREE.Mesh(side, sm); sd.position.y = SB.Y / 2; sd.raycast = () => {}; sd.userData.noFrame = true; g.add(sd);
      const top = new THREE.CircleGeometry(R, 72); top.rotateX(-Math.PI / 2); const tm = M(0xffffff, 0.92, { map: tex }); tm.userData.inkFg = true; tm.userData.inkKeepTextures = true;
      const t = new THREE.Mesh(top, tm); t.position.y = SB.Y; t.receiveShadow = true; t.raycast = () => {}; t.userData.noFrame = true; g.add(t);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.004, 6, 96), sm); rim.rotation.x = Math.PI / 2; rim.position.y = SB.Y; rim.raycast = () => {}; rim.userData.noFrame = true; g.add(rim);
      return g;
    };
    // ── 旗杆和旗（升起来、飘）
    const sbFlagPole = (parent, x, z, tex, h = 0.3) => {
      const q = [bc(x, SB.Y + 0.006, z, 0.016, 0.012, 0xd8d4cc), bc(x, SB.Y + h / 2, z, 0.0022, h, 0xdedede), bsp(x, SB.Y + h + 0.002, z, 0.004, 0.004, 0.004, 0xd9b45a)];
      const pm = sbFgM(0.5); parent.add(sbMesh(q, pm));
      const fm = M(0xffffff, 0.8, { map: tex, side: THREE.DoubleSide }); fm.userData.inkFg = true; fm.userData.inkKeepTextures = true; sbGlowable(fm);
      const geo = new THREE.PlaneGeometry(0.072, 0.048, 10, 2); geo.translate(0.036 + 0.0025, -0.024, 0); const f = mesh(geo, fm, parent, x, SB.Y + 0.05, z); f.castShadow = false; f.raycast = THREE.Mesh.prototype.raycast; f.userData.noFrame = true;
      return { f, m: fm, geo, x0: Float32Array.from(geo.attributes.position.array), y0: SB.Y + 0.05, y1: SB.Y + h - 0.004, k: 0, to: 0 };
    };
    // ── 将来的小圆台（两个人用同一个）：从院子里升起来，一束光从上面打下来
    const sbDais = (parent, x, z) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
      const q = [bc(0, SB.Y + 0.012, 0, 0.072, 0.024, 0x3a3540), bc(0, SB.Y + 0.0245, 0, 0.068, 0.002, 0x6a5a7a), [new THREE.TorusGeometry(0.071, 0.0018, 6, 48), sbMx(0, SB.Y + 0.024, 0, Math.PI / 2), 0xd9b45a]];
      const m = sbFgM(0.6); const me = sbMesh(q, m); me.raycast = THREE.Mesh.prototype.raycast; g.add(me);
      const cm = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.07, 0.34, 32, 1, true), cm); cone.position.y = SB.Y + 0.026 + 0.17; cone.raycast = () => {}; cone.userData.noFrame = true; cone.userData.noOutline = true; cone.renderOrder = 3; g.add(cone);
      const pool = glowPool(0.07, 0xffe3a8, 0); pool.position.y = SB.Y + 0.0265; g.add(pool);
      g.scale.set(1, 0.001, 1); g.visible = false;
      return { g, m, me, cone, pool, k: 0, to: 0, light: 0, lightTo: 0 };
    };
    // ── 人
    const sbPerson = (parent, o = {}) => {
      const H = o.H ?? SB.H, mats = [], mk = (c, r = 0.8) => { const m = M(c, r); m.userData.inkFg = true; sbGlowable(m); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c3a0, 0.62), top = mk(o.top ?? 0xf3f2ee, 0.85), thigh = mk(o.pants ?? 0x4a4f5c, 0.85), shoe = mk(o.shoe ?? 0x3a3e46, 0.6), hair = mk(o.hair ?? 0x18120f, 0.9);
      const slv = o.sleeve ? mk(o.sleeve, 0.85) : top;
      const P = body(H, { thigh, shin: thigh, foot: shoe, torso: top, upper: slv, fore: slv, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.086);
      P.mats = mats; if (P.faceM) mats.push(P.faceM); P.skinM = skin; P.topM = top; P.top0 = top.color.clone(); P.slvM = slv; P.slv0 = slv.color.clone();
      hairCap(P, hair, 1.04);
      if (o.tail) { const tl = (P.tail = joint(P.head, 0, 0.035 * H, -0.06 * H)); for (let i = 0; i < 5; i++) { const b = mesh(new THREE.SphereGeometry(0.02 * H * (1 - i * 0.13), 10, 8), hair, tl, 0, -i * 0.028 * H, -i * 0.008 * H); b.scale.set(1, 1.35, 1); } }
      if (o.bob) for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, s * 0.04 * H, -0.012 * H, -0.012 * H); b.scale.set(0.62, 1.15, 1.05); }
      { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, o.swept ? 0.008 * H : 0, 0.058 * H, 0.03 * H); f.scale.set(1.8, 0.38, 1.0); if (o.swept) f.rotation.z = -0.2; }
      if (o.glasses) { const gm = mk(0x2a2a2e, 0.5); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.014 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.021 * H, 0.004 * H, 0.056 * H); r.rotation.y = s * 0.15; } }
      if (o.collar) { const cm = mk(o.collar, 0.8); const c = mesh(new THREE.TorusGeometry(0.03 * H, 0.008 * H, 6, 18), cm, P.spine, 0, 0.3 * H, 0.004 * H); c.rotation.x = Math.PI / 2; }
      if (o.watch) { const wm = mk(0x2a2a30, 0.5); mesh(new THREE.TorusGeometry(0.012 * H, 0.005 * H, 6, 12), wm, P.hand[0], 0, 0.004 * H, 0).rotation.x = Math.PI / 2; }
      if (o.coat) { const cm = mk(0xf6f6f2, 0.85); cm.side = THREE.DoubleSide; const c = (P.coat = mesh(lathe([[0.064 * H, 0.0], [0.07 * H, -0.12 * H], [0.078 * H, -0.24 * H]], 18, 0.35, Math.PI * 2 - 0.7), cm, P.hips, 0, 0.03 * H, 0)); c.scale.z = 0.82; c.visible = false; c.scale.y = 0.001; }          // 白大褂的下摆（读到 scientist 才穿上），前面开着
      P.root.visible = false; P.root.scale.setScalar(0.001); parent.add(P.root); setFace(P, o.face ?? 'neutral'); P.home = parent; P.baseY = SB.Y; SX.all.push(P); return P;
    };
    // ── 人的进出、走动（坐标在自己学校的组里）
    const sbIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const sbOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const sbPut = (F, x, z, face, d = 0) => { F.mv = null; F.root.position.set(x, SB.Y, z); F.gy = null; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) sbIn(F, d); };
    const sbWalk = (F, pts, dur, d = 0, face = null, run = false) => { const P = [F.root.position.clone(), ...pts.map(([x, z]) => sbV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face, run }; };
    const sbFace = (F, x, z) => Math.atan2(x - F.root.position.x, z - F.root.position.z);
    const sbSeq = (items, real = false) => { SX.seqs.push({ t: 0, real, items: items.map((x) => ({ ...x })) }); };
    const sbPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const sbSkin = (F) => F.mats.filter((m) => m !== F.faceM);
    const sbTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) + dy, 0);
    // ── 乐器（老师一件件递到学生手里）：小鼓、小提琴（连弓）、木琴（连槌）。东西自己按路线走，手伸过去够它（手里的东西真的在手里）
    const sbItemMat = (c, r = 0.6) => { const m = M(c, r); m.userData.inkFg = true; sbGlowable(m); return m; };
    const sbDrum = () => { const g = new THREE.Group(), q = [bc(0, 0, 0, 0.016, 0.016, 0xc8392e), bc(0, 0.0085, 0, 0.0162, 0.0015, 0xf2efe6), bc(0, -0.0085, 0, 0.0162, 0.0015, 0xe8d8a8), [new THREE.TorusGeometry(0.0162, 0.0012, 6, 24), sbMx(0, 0.0085, 0, Math.PI / 2), 0xd9b45a]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; q.push(bb(Math.cos(a) * 0.0164, 0, Math.sin(a) * 0.0164, 0.001, 0.016, 0.001, 0xd9b45a, -a)); } const m = sbItemMat(0xffffff); m.vertexColors = true; g.add(sbMesh(q, m)); g.userData.mats = [m]; g.userData.grip = [sbV(-0.016, 0.0, 0.0), sbV(0.016, 0.0, 0.0)]; return g; };
    const sbViolin = () => {
      const g = new THREE.Group(), sh = new THREE.Shape(), L = 0.04, w = 0.012;
      sh.moveTo(0, -L / 2); sh.bezierCurveTo(w * 1.1, -L / 2, w * 1.15, -L * 0.18, w * 0.62, -L * 0.06); sh.bezierCurveTo(w * 0.5, 0, w * 0.5, L * 0.06, w * 0.62, L * 0.1); sh.bezierCurveTo(w, L * 0.22, w * 0.9, L / 2, 0, L / 2); sh.bezierCurveTo(-w * 0.9, L / 2, -w, L * 0.22, -w * 0.62, L * 0.1); sh.bezierCurveTo(-w * 0.5, L * 0.06, -w * 0.5, 0, -w * 0.62, -L * 0.06); sh.bezierCurveTo(-w * 1.15, -L * 0.18, -w * 1.1, -L / 2, 0, -L / 2);
      const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0008, bevelSegments: 1, curveSegments: 8 }); bg.translate(0, 0, -0.0025);
      const q = [[bg, sbMx(0, 0, 0, -Math.PI / 2), 0x9a4a1c], bb(0, 0.003, -0.032, 0.003, 0.0016, 0.036, 0x1e1614), bb(0, 0.0015, -0.054, 0.003, 0.004, 0.01, 0x9a4a1c)];
      const m = sbItemMat(0xffffff, 0.4); m.vertexColors = true; g.add(sbMesh(q, m));
      const bow = new THREE.Group(); bow.add(sbMesh([bc(0, 0, 0, 0.0007, 0.07, 0x3a2618, 0, Math.PI / 2), bc(0, -0.002, 0, 0.0004, 0.066, 0xf0ebe0, 0, Math.PI / 2)], m)); g.userData.bow = bow;
      g.userData.mats = [m]; g.userData.grip = [sbV(0, 0.002, -0.05), sbV(0, 0, 0.012)]; return g;
    };
    const sbXylo = () => { const g = new THREE.Group(), q = [bb(-0.0, 0.0, 0, 0.05, 0.004, 0.026, 0x7a5a3e)]; const cols = [0xc8392e, 0xe0802e, 0xe8c43a, 0x5fa86a, 0x3d86c6, 0x6a4f9a]; for (let i = 0; i < 6; i++) q.push(bb(-0.02 + i * 0.008, 0.0035, 0, 0.0065, 0.003, 0.024 - i * 0.0022, cols[i])); const m = sbItemMat(0xffffff, 0.5); m.vertexColors = true; g.add(sbMesh(q, m)); const mal = new THREE.Group(); mal.add(sbMesh([bc(0.013, 0, 0, 0.0008, 0.026, 0x8a6a4a, 0, Math.PI / 2), bsp(0.027, 0, 0, 0.0028, 0.0028, 0.0028, 0xeeeae0)], m)); g.userData.mallet = mal; g.userData.mats = [m]; g.userData.grip = [sbV(-0.025, 0, 0), sbV(0.025, 0, 0)]; return g; };
    // ── 黑板上的题（一元一次方程，七年级上册第三章）：2x + 3 = 11 → 2x = 11 − 3 → 2x = 8 → x = 4；数字自己挪到该去的地方（移项要变号）
    const sbChalk = (txt, h = 0.013) => { const W = Math.max(64, txt.length * 34 + 16), t = canvasTex(W, 64, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#f4f2e8'; x.font = 'italic 46px "Comic Sans MS","Chalkboard SE",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, hh / 2 + 2); }); const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, roughness: 1, emissive: new THREE.Color(0xf4f2e8), emissiveMap: t, emissiveIntensity: 0.35 }); m.userData.inkKeepTextures = true; m.userData.base = m.color.clone(); const me = new THREE.Mesh(new THREE.PlaneGeometry(h * W / 64, h), m); me.userData.noOutline = true; me.userData.noFrame = true; me.castShadow = false; me.raycast = () => {}; me.renderOrder = 2; return me; };
    // ── 取景（全课一个）、搭台
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), SB.DIR);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), SB.DIR); };
    const SBCA = [['mMaths', 'maths', 0.19, 1, 'maths'], ['mMusic', 'music', 0.23, 1, 'music'], ['mFrench', 'french', 0.19, 1, 'French'], ['mHistory', 'history', 0.19, 1, 'history'], ['mEnglish', 'english', 0.17, 0, 'English'], ['mIT', 'it', 0.17, 0, 'IT'], ['mScience', 'science', 0.17, 0, 'science'], ['mGym', 'gym', 0.29, 0, 'gym']];
    const SBCN = [['cChinese', 'chinese', 0.2667, 1, 'Chinese'], ['cHistory', 'history', 0.2667, 1, 'history'], ['cMaths', 'maths', 0.2666, 1, 'maths'], ['cEnglish', 'english', 0.2667, 0, 'English'], ['cPE', 'pe', 0.2667, 0, 'PE'], ['cIT', 'it', 0.2666, 0, 'IT']];
    const buildMore = () => {
      frameBox('stage', -0.06, 0.2, 0.23, 1.0, 0.46, 0.6, TH); frameBox('stageC', -0.06, 0.2, 0.33, 0.94, 0.46, 0.82, TH);          // 框不往桌面下伸：往前伸（镜头从前上方看，往前伸就是画面往下留出段落卡的位置）
      SX.cnTex = sbFlagCN();
      const tt = new THREE.Group(); tt.add(sbDisc()); SX.tt = tt;
      const sch = { ca: sbSchool(false), cn: sbSchool(true) }; sch.cn.rotation.y = Math.PI; tt.add(sch.ca, sch.cn); SX.ca = sch.ca; SX.cn = sch.cn;
      SX.R = {};
      for (const [list, g, cn] of [[SBCA, sch.ca, false], [SBCN, sch.cn, true]]) {
        const rows = [list.filter((r) => r[3] === 1), list.filter((r) => r[3] === 0)];
        rows.forEach((row, ri) => { let x = -0.4; for (const [key, kind, w, , word] of row) { const R = sbRoom(key, kind, w, cn, word); R.slot = sbV(x + w / 2, ri === 0 ? SB.F1 : SB.F0, 0.003 + SB.D / 2); R.g.position.copy(R.slot); R.school = g; g.add(R.g); SX.R[key] = R; x += w; } });
      }
      for (const R of SX.rooms) R.land = { x: SB.LAND[0], z: SB.LAND[1], s: R.cn ? SB.RSC : SB.RSM };
      // 加拿大的院子：两棵红枫、加拿大国旗；中国的院子：国旗杆、两棵绿树、车棚（三角形的山墙）
      { const q = []; sbTree(q, -0.42, 0.24, 0.17, [0xc8402a, 0xd8642c, 0xb83424, 0xe0902e], 3, 0.06); sbTree(q, 0.45, 0.13, 0.2, [0xd8642c, 0xc8402a, 0xe0a03a, 0xb83424], 5, 0.055); sbTree(q, -0.47, 0.06, 0.13, [0xe0902e, 0xc8402a, 0xd8642c], 9, 0.04);
        SX.mapleM = sbFgM(0.85); SX.maples = sbMesh(q, SX.mapleM); SX.maples.raycast = THREE.Mesh.prototype.raycast; sch.ca.add(SX.maples); }
      SX.flagCA = sbFlagPole(sch.ca, -0.32, 0.18, sbFlagCA(), 0.28);
      SX.flagCN = sbFlagPole(sch.cn, -0.36, 0.2, SX.cnTex, 0.3);
      { const q = []; sbTree(q, 0.46, 0.1, 0.19, [0x6d8f58, 0x7d9c62, 0x5f824c], 11, 0.055); sbTree(q, -0.47, 0.05, 0.15, [0x7d9c62, 0x6d8f58], 13, 0.045); SX.cnTreeM = sbFgM(0.9); sch.cn.add(sbMesh(q, SX.cnTreeM)); }
      { const g = new THREE.Group(); g.position.set(0.4, 0, 0.215); sch.cn.add(g); const q = [], hw = 0.055, hd = 0.035, hh = 0.07, rise = 0.045;          // 车棚：四根柱子、两坡的顶，前面一面三角形的山墙；里面两辆自行车
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.push(bb(sx * hw, SB.Y + hh / 2, sz * hd, 0.004, hh, 0.004, 0x6f7a84));
        for (const s of [-1, 1]) q.push(bb(s * hw / 2, SB.Y + hh + rise / 2, 0, Math.hypot(hw, rise) + 0.008, 0.003, hd * 2 + 0.012, 0x7d9ab0, 0, 0, -s * Math.atan2(rise, hw)));
        for (const bx of [-0.022, 0.018]) { q.push([new THREE.TorusGeometry(0.011, 0.0012, 6, 20), sbMx(bx - 0.016, SB.Y + 0.012, 0), 0x2a2a2e], [new THREE.TorusGeometry(0.011, 0.0012, 6, 20), sbMx(bx + 0.016, SB.Y + 0.012, 0), 0x2a2a2e], btube([[bx - 0.016, SB.Y + 0.012, 0], [bx, SB.Y + 0.012, 0], [bx + 0.006, SB.Y + 0.028, 0], [bx - 0.01, SB.Y + 0.028, 0], [bx - 0.016, SB.Y + 0.012, 0]], 0.0011, 0x3d6b9a, 10)); }
        SX.shedM = sbFgM(0.7); SX.shed = sbMesh(q, SX.shedM); SX.shed.raycast = THREE.Mesh.prototype.raycast; g.add(SX.shed);
        const tri = new THREE.Shape(); tri.moveTo(-hw, 0); tri.lineTo(hw, 0); tri.lineTo(0, rise); tri.closePath(); const gm = M(0xdfe6ea, 0.8); gm.userData.inkFg = true; sbGlowable(gm); SX.gableM = gm; SX.gable = mesh(new THREE.ShapeGeometry(tri), gm, g, 0, SB.Y + hh, hd + 0.002); SX.gable.castShadow = false; SX.gableAt = sbV(0.4, SB.Y + hh + rise * 0.35, 0.215 + hd + 0.004); SX.shedG = g; }
      // 最喜欢的那间教室里的东西（落到院子里以后才用得上）：谱架上的歌、三件乐器、黑板上的题和三角形
      SX.daisCA = sbDais(sch.ca, ...SB.DAIS); SX.daisCN = sbDais(sch.cn, ...SB.DAIS);
      { const q = [bc(0.035, SB.Y + 0.026 + 0.004, 0.02, 0.01, 0.004, 0x2a2a30), bc(0.035, SB.Y + 0.026 + 0.06, 0.02, 0.0013, 0.11, 0x2a2a30), btube([[0.035, SB.Y + 0.14, 0.02], [0.03, SB.Y + 0.15, 0.028], [0.024, SB.Y + 0.152, 0.034]], 0.0012, 0x2a2a30, 6), bsp(0.022, SB.Y + 0.152, 0.036, 0.0042, 0.0055, 0.0042, 0x3a3a40)]; SX.micM = sbFgM(0.4); SX.mic = sbMesh(q, SX.micM); SX.daisCA.g.add(SX.mic); }          // 话筒架（话筒对着他的嘴）
      { const q = [bb(0.045, SB.Y + 0.026 + 0.035, -0.005, 0.07, 0.07, 0.03, 0xe8e6e0), bb(0.045, SB.Y + 0.026 + 0.0715, -0.005, 0.074, 0.003, 0.034, 0x3a4650)]; for (const [x, c] of [[0.025, 0x5fa86a], [0.05, 0x4f86c6], [0.07, 0xd06a3a]]) q.push(bsp(x, SB.Y + 0.026 + 0.0805, -0.005, 0.0065, 0.0065, 0.0065, 0xe6eef2), bc(x, SB.Y + 0.026 + 0.0905, -0.005, 0.0022, 0.012, 0xe6eef2), bsp(x, SB.Y + 0.026 + 0.079, -0.005, 0.0055, 0.0042, 0.0055, c)); SX.labM = sbFgM(0.5); SX.lab = sbMesh(q, SX.labM); SX.daisCN.g.add(SX.lab); }          // 实验台（烧瓶里是带颜色的液体）
      // 音乐教室里的人：老师（坐在琴凳上）、两个同学；数学教室里：老师、两个同学
      const caR = SX.R.mMusic, cnR = SX.R.cMaths;
      SX.mike = sbPerson(sch.ca, { top: 0x5f8a6a, pants: 0x3d4a60, hair: 0x9a6a3a, skin: 0xf0cdb2, swept: true, watch: true });
      SX.binbin = sbPerson(sch.cn, { top: 0xf2f2f0, sleeve: 0x2f4f8a, pants: 0x2f3f6a, hair: 0x18120f, coat: true, collar: 0x2f4f8a });
      SX.kidA = sbPerson(sch.ca, { girl: true, tail: true, top: 0xd9a441, pants: 0x4a4f5c, hair: 0x5a3a24, skin: 0xf0cdb2 });
      SX.kidB = sbPerson(sch.ca, { top: 0x6d8fbf, pants: 0x55505c, hair: 0x2a1a12, skin: 0xb07a52 });
      SX.tMusic = sbPerson(sch.ca, { H: SB.AH, top: 0x8a5a6a, pants: 0x3a3e46, hair: 0x6a6a6a, glasses: true, skin: 0xf0cdb2 });
      SX.kidC = sbPerson(sch.cn, { girl: true, tail: true, top: 0xf2f2f0, sleeve: 0x2f4f8a, pants: 0x2f3f6a, hair: 0x18120f, collar: 0x2f4f8a });
      SX.kidD = sbPerson(sch.cn, { top: 0xf2f2f0, sleeve: 0x2f4f8a, pants: 0x2f3f6a, hair: 0x18120f, collar: 0x2f4f8a });
      SX.tMaths = sbPerson(sch.cn, { H: SB.AH - 0.006, girl: true, bob: true, top: 0xb7c4cf, pants: 0x4a4b56, hair: 0x2a1c14 });
      SX.classCA = [SX.kidA, SX.kidB, SX.tMusic]; SX.classCN = [SX.kidC, SX.kidD, SX.tMaths];
      // 乐器
      SX.drum = sbDrum(); SX.violin = sbViolin(); SX.xylo = sbXylo();
      for (const it of [SX.drum, SX.violin, SX.xylo]) { it.visible = false; sch.ca.add(it); it.userData.k = 0; } sch.ca.add(SX.violin.userData.bow, SX.xylo.userData.mallet); SX.violin.userData.bow.visible = false; SX.xylo.userData.mallet.visible = false;
      // 谱架上的新歌（贴图：五线谱）
      { const t = canvasTex(128, 96, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3a40'; x.lineWidth = 1.4; for (const y0 of [18, 56]) { for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(8, y0 + i * 5); x.lineTo(w - 8, y0 + i * 5); x.stroke(); } x.fillStyle = '#2a2a30'; for (let i = 0; i < 6; i++) { const nx = 22 + i * 17, ny = y0 + 3 + ((i * 7) % 4) * 4; x.beginPath(); x.ellipse(nx, ny, 3.4, 2.4, -0.4, 0, 6.28); x.fill(); x.fillRect(nx + 2.5, ny - 13, 1.3, 13); } } }); const m = M(0xffffff, 0.9, { map: t }); m.userData.inkFg = true; m.userData.inkKeepTextures = true; sbGlowable(m); SX.songM = m; SX.song = mesh(new THREE.PlaneGeometry(0.028, 0.021), m, caR.g, -0.06, 0.0705, -0.05); SX.song.rotation.x = -0.35; SX.song.castShadow = false; SX.song.raycast = THREE.Mesh.prototype.raycast; caR.mats.push(m); m.userData.base = m.color.clone(); }
      // 谱架：读到 new songs 才从地板上立起来（谱架和上面的谱是一组，一起长高）
      { const sm = sbFgM(0.85); caR.mats.push(sm); sm.userData.base = sm.color.clone(); SX.stand = sbMesh([bc(-0.06, 0.035, -0.054, 0.0012, 0.07, 0x4a4a50), bb(-0.06, 0.07, -0.052, 0.03, 0.022, 0.002, 0x4a4a50, 0, -0.35)], sm); SX.stand.raycast = THREE.Mesh.prototype.raycast;
        SX.standG = new THREE.Group(); caR.g.add(SX.standG); SX.standG.add(SX.stand, SX.song); SX.standG.visible = false; SX.standG.scale.y = 0.001; }
      // 黑板上的题（数学教室后墙的黑板上，房间坐标）
      { const B = SX.board = { g: new THREE.Group(), tok: {} }; B.g.position.set(-0.012, 0, -SB.D / 2 + 0.0095); cnR.g.add(B.g);
        const mk = (k, txt, h) => { const me = sbChalk(txt, h); B.g.add(me); B.tok[k] = me; return me; };
        for (const [k, t] of [['a2x', '2x'], ['a+3', '+ 3'], ['a=', '='], ['a11', '11'], ['b2x', '2x'], ['b=', '='], ['b11', '11'], ['b-3', '− 3'], ['b+3', '+ 3'], ['c2x', '2x'], ['c=', '='], ['c8', '8'], ['c11', '11'], ['c-3', '− 3'], ['dx', 'x'], ['d=', '='], ['d4', '4'], ['d2', '2'], ['d8', '8']]) mk(k, t, 0.0125);
        const tm = new THREE.MeshStandardMaterial({ color: 0xf4f2e8, emissive: 0xf4f2e8, emissiveIntensity: 0.35, roughness: 1, transparent: true, opacity: 0 }); tm.userData.base = tm.color.clone(); SX.triM = tm;
        const tg = new THREE.Group(); SX.triG = tg; const tp = [[0, 0], [0.034, 0], [0.017, 0.0139]], tpts = []; for (let i = 0; i < 3; i++) { const [ax, ay] = tp[i], [bx2, by2] = tp[(i + 1) % 3]; for (let j = 0; j < 8; j++) tpts.push(sbV(ax + (bx2 - ax) * j / 8, ay + (by2 - ay) * j / 8, 0)); } const tme = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tpts, true, 'catmullrom', 0.0), 72, 0.0009, 5, true), tm); tme.userData.noOutline = true; tme.userData.noFrame = true; tme.castShadow = false; tme.raycast = () => {}; tg.add(tme); sch.cn.add(tg); SX.triMesh = tme; }
      // 落叶（加拿大的院子里，秋天的空气）
      { const lm = new THREE.MeshStandardMaterial({ color: 0xc8402a, roughness: 0.8, side: THREE.DoubleSide }); lm.userData.base = lm.color.clone(); lm.userData.inkFg = true; SX.leaves = []; const rr = sbRand(21); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.CircleGeometry(0.006, 5), lm, sch.ca, 0, 0, 0); l.scale.set(1, 0.6, 1); l.castShadow = false; l.raycast = () => {}; l.userData.noFrame = true; l.userData.noOutline = true; l.userData.ph = rr() * 10; l.userData.x0 = (i % 2 ? 0.45 : -0.42) + (rr() - 0.5) * 0.12; l.userData.z0 = (i % 2 ? 0.13 : 0.24) + (rr() - 0.5) * 0.1; l.userData.v = 0.016 + rr() * 0.01; SX.leaves.push(l); } }
      SX.roomOf = new Map(); for (const R of SX.rooms) for (const m of R.mats) SX.roomOf.set(m, R);
      SX.pc = piece(tt, 0, 0, false);
      // 颜色槽：folk = Mike；bal = Binbin；chopin = 最喜欢的那间教室
      ACT.folk.mats.push(...sbSkin(SX.mike)); ACT.bal.mats.push(...sbSkin(SX.binbin)); ACT.chopin.mats.push(...caR.mats, ...cnR.mats);
    };
    const ensurePaper = () => {};
    // ── 重置
    const SBTO = { spinTo: 0, finOn: false, sing: 0, singTo: 0, play: null, hand: null, boardTo: 0, write: 0, writeTo: 0, magic: -1, triT: -1, triTo: 0, coatTo: 0, numbersShown: 0 };
    const sbReset = (hard = false) => {
      Object.assign(SX, { vz: null, seqs: [] }, SBTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.pl = 0; if (hard) m.emissiveIntensity = 0; }
      for (const F of SX.all) { F.act = null; F.lookTo = 0; F.pointT = null; F.sitTo = F.sitTo ?? 0; F.reachI = null; }
      if (hard) {
        SX.standK = SX.standTo = 0; if (SX.standG) { SX.standG.visible = false; SX.standG.scale.y = 0.001; }
        SX.spin = 0; SX.spinFrom = 0; SX.spinK = 1;
        for (const R of SX.rooms) { R.lit = R.litTo = 0; R.glow = R.glowTo = 0; R.u = R.uTo = 0; R.g.position.copy(R.slot); R.g.scale.setScalar(1); }
        for (const D of [SX.daisCA, SX.daisCN]) { D.k = D.to = 0; D.light = D.lightTo = 0; D.g.visible = false; D.g.scale.y = 0.001; }
        for (const f of [SX.flagCA, SX.flagCN]) { f.k = f.to = 0; }
        for (const it of [SX.drum, SX.violin, SX.xylo]) { it.visible = false; it.userData.st = null; }
        SX.violin.userData.bow.visible = false; SX.xylo.userData.mallet.visible = false;
        for (const F of SX.all) { F.sit = 0; F.sitTo = 0; if (F.coat) { F.coat.visible = false; F.coat.scale.y = 0.001; F.coatK = 0; } F.topM.color.copy(F.top0); F.slvM.color.copy(F.slv0); }
        for (const k in SX.board.tok) SX.board.tok[k].material.opacity = 0; SX.boardShow = {}; SX.triM.opacity = 0; SX.triK = 0; SX.gableGlow = 0;
      }
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.root.rotation.set(0, 0, 0); F.pop = null; F.mv = null; F.yaw = null; F.gy = null; poseSet(F, {}); setFace(F, 'neutral'); F.lookTo = 0; F.ride = true; F.root.rotation.order = 'YXZ'; F.walkOn = null; F.pzKeep = null; }
      SX.pops.clear(); sbReset(true); SX.on = CUR;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: ['tt'], p2: ['tt'] };
    const sceneTo = (key) => {          // 换段：世界不清空（同一个转台），用不着的依次退场
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      SX.on = key; SX.vz = null;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const sbFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = sbFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const sbStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; if (SX.pc.to < 1) rise(SX.pc, 0); };
    const sbW = (sch, x, y, z) => toTH(sch, x, y, z);          // 学校里的一点 → 小剧场坐标
    // ── 声音：一小段歌、鼓、小提琴、木琴、黑板上“变魔术”的一串叮
    const sbSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.02;
      const tone = (f, at, dur, type = 'triangle', g0 = 0.05) => { const o = c.createOscillator(), gn = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + at); gn.gain.setValueAtTime(0.0001, t0 + at); gn.gain.exponentialRampToValueAtTime(g0, t0 + at + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur); o.connect(gn).connect(SND.out); o.start(t0 + at); o.stop(t0 + at + dur + 0.05); };
      if (kind === 'song') [[392, 0], [440, 0.22], [494, 0.44], [523, 0.66], [494, 0.95], [440, 1.17]].forEach(([f, a]) => tone(f, a, 0.4, 'triangle', 0.035));
      else if (kind === 'drum') { tone(110, 0, 0.18, 'sine', 0.12); tone(90, 0.22, 0.16, 'sine', 0.1); }
      else if (kind === 'violin') tone(659, 0, 0.6, 'sawtooth', 0.012);
      else if (kind === 'xylo') [[784, 0], [988, 0.14], [1175, 0.28]].forEach(([f, a]) => tone(f, a, 0.3, 'sine', 0.05));
      else if (kind === 'magic') [[1319, 0], [1568, 0.1], [1760, 0.2], [2093, 0.32]].forEach(([f, a]) => tone(f, a, 0.35, 'sine', 0.03));
      else if (kind === 'chalk') { const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * 0.3; n.buffer = b; const gn = c.createGain(); gn.gain.value = 0.06; n.connect(gn).connect(SND.out); n.start(t0); }
    };
    // ── 站位（学校坐标；x 右、z 朝院子）
    const sbIn2 = (R, x, z) => [R.land.x + x * R.land.s, R.land.z + z * R.land.s];          // 落下来的那间教室里的一点
    const SBP = {
      mike0: [-0.3, 0.37], mike1: [-0.14, 0.4], door: [0.03, 0.43], mikeRoom: () => sbIn2(SX.R.mMusic, -0.088, 0.01),
      kidA: () => sbIn2(SX.R.mMusic, -0.042, 0.024), kidB: () => sbIn2(SX.R.mMusic, 0.004, 0.03), tSeat: () => sbIn2(SX.R.mMusic, 0.045, -0.008), tStand: () => sbIn2(SX.R.mMusic, -0.008, -0.036),
      table: () => sbIn2(SX.R.mMusic, 0.03, -0.052), xyStand: () => sbIn2(SX.R.mMusic, -0.088, 0.05),
      bin0: [-0.3, 0.33], doorC: [0.03, 0.42], binBoard: () => sbIn2(SX.R.cMaths, -0.1, -0.03), kidC: () => sbIn2(SX.R.cMaths, -0.06, 0.047), kidD: () => sbIn2(SX.R.cMaths, 0.045, 0.057), tMaths: () => sbIn2(SX.R.cMaths, 0.106, -0.042),
      dais: SB.DAIS,
    };
    // ── 教室亮、滑出来
    const sbLight = (keys, v, d = 0, step = 0) => keys.forEach((k, i) => { const R = SX.R[k]; if (d + i * step <= 0) R.litTo = v; else sbSeq([{ at: d + i * step, fn: () => { R.litTo = v; } }]); });
    const sbOutRoom = (R, d = 0) => { R.uTo = 1; R.ud = d; sbSeq([{ at: d + 1.5, fn: () => { if (R.uTo === 1) R.glowTo = 0.2; } }]); };          // 落定以后不再那么亮（屋里的人看得清）
    const sbHomeRoom = (R) => { R.uTo = 0; R.ud = 0; };
    const sbRoomsOf = (cn) => SX.rooms.filter((R) => R.cn === cn);
    // 加拿大那一半读完第 1 段时的样子（直接打开第 2 段、或从第 2 段拨回时用）
    const sbCanadaEnd = () => {
      for (const R of sbRoomsOf(false)) { R.litTo = R.lit = R.key === 'mMusic' ? 1 : 0.62; R.glow = R.glowTo = R.key === 'mMusic' ? 0.5 : 0; R.u = R.uTo = R.key === 'mMusic' ? 1 : 0; }
      SX.flagCA.k = SX.flagCA.to = 1; SX.standK = SX.standTo = 1; SX.daisCA.k = SX.daisCA.to = 1; SX.daisCA.g.visible = true; SX.daisCA.light = SX.daisCA.lightTo = 0.35;
      const M2 = SX.mike; sbPut(M2, SB.DAIS[0], SB.DAIS[1] + 0.005, 0); M2.root.scale.setScalar(1); M2.pop = null; M2.root.visible = true; poseSet(M2, {}); setFace(M2, 'smile');
      const [ax, az] = SBP.kidA(), [bx, bz] = SBP.kidB(), [tx, tz] = SBP.tStand();
      for (const [F, x, z] of [[SX.kidA, ax, az], [SX.kidB, bx, bz], [SX.tMusic, tx, tz]]) { sbPut(F, x, z, 0); F.root.scale.setScalar(1); F.pop = null; F.root.visible = true; setFace(F, 'smile'); }
      SX.drum.userData.st = { mode: 'held', F: SX.kidA }; SX.violin.userData.st = { mode: 'held', F: SX.kidB }; SX.xylo.userData.st = { mode: 'stand' }; for (const it of [SX.drum, SX.violin, SX.xylo]) { it.visible = true; it.userData.k = 1; it.scale.setScalar(1); } SX.violin.userData.bow.visible = true; SX.xylo.userData.mallet.visible = true;
      SX.play = { t: 0 };
    };
    const sbChinaStart = () => {          // 中国那一半回到开头的样子
      for (const R of sbRoomsOf(true)) { R.litTo = 0; R.glowTo = 0; sbHomeRoom(R); }
      SX.flagCN.to = 0; SX.daisCN.to = 0; SX.daisCN.lightTo = 0; SX.boardTo = 0; SX.boardShow = {}; SX.magic = -1; SX.triT = -1; SX.triTo = 0; SX.coatTo = 0;
      for (const F of [SX.binbin, ...SX.classCN]) sbOut(F);
    };
    const sbCanadaStart = () => {
      for (const R of sbRoomsOf(false)) { R.litTo = 0; R.glowTo = 0; sbHomeRoom(R); }
      SX.flagCA.to = 0; SX.daisCA.to = 0; SX.daisCA.lightTo = 0; SX.standTo = 0; SX.play = null; SX.hand = null; SX.singTo = 0;
      for (const it of [SX.drum, SX.violin, SX.xylo]) { it.visible = false; it.userData.st = null; } SX.violin.userData.bow.visible = false; SX.xylo.userData.mallet.visible = false;
      for (const F of SX.classCA) sbOut(F);
    };
    const PX = {
      p1: {
        anchors: { folk: () => sbTop(SX.mike, 0.03), chopin: () => (SX.R.mMusic.u > 0.5 ? sbW(SX.ca, SB.LAND[0], 0.27, SB.LAND[1]) : sbW(SX.ca, -0.095, 0.43, 0.07)) },
        beats: [
          { at: 0, run: () => { sbStart(); sbReset(); mood('day', 0.8); SX.spinFrom = SX.spin; SX.spinTo = 0; SX.spinK = SX.spin === 0 ? 1 : 0; sbCanadaStart(); sbChinaStart();
              const M2 = SX.mike; const was = M2.root.visible; if (was) sbOut(M2); sbSeq([{ at: was ? 0.5 : 0.25, fn: () => { sbPut(M2, ...SBP.mike0, 0.3, 0); poseSet(M2, { wave: 1 }); setFace(M2, 'joy'); } }]);
              look('folk', () => sbTop(SX.mike, -0.06), { ang: 0.35, I: 0.8 }); } },          // I’m a student：Mike 站在加拿大学校的院子里，朝我们挥手
          { at: 2, run: () => { const M2 = SX.mike; poseSet(M2, {}); setFace(M2, 'smile'); sbPulse(sbSkin(M2), 0, 0.8, 1.2); } },
          { at: 4, run: () => { SX.flagCA.to = 1; sbPulse([SX.mapleM, SX.flagCA.m], 0.1, 0.9, 1.3); } },          // Canada：枫叶旗升起来，红枫亮一下
          { at: 6, run: () => { const M2 = SX.mike; sbWalk(M2, [SBP.mike1], 0.95, 0, 0.5, true); poseSet(M2, { watch: 1 }); setFace(M2, 'surprise'); } },          // very busy：他一路小跑，低头看表
          { at: 10, run: () => { const M2 = SX.mike; poseSet(M2, { talk: 0.6 }); setFace(M2, 'smile'); M2.yaw = 0.25; look('chopin', () => sbW(SX.ca, 0, 0.2, 0.07), { ang: 0.8, I: 0.7 }); } },          // I study …：教室一间间亮起来（and：一样接一样）
          ...SBCA.map(([k], i) => ({ at: [12, 13, 14, 15, 16, 17, 18, 21][i], run: () => { const R = SX.R[k]; R.litTo = 1; R.glowTo = 0.55; sbSeq([{ at: 0.6, fn: () => { R.glowTo = 0; } }]); } })),
          { at: 22, run: () => { const M2 = SX.mike; poseSet(M2, {}); M2.yaw = 0.6; } },          // My favourite subject：别的教室暗一点，音乐教室更亮
          { at: 23, run: () => { for (const R2 of sbRoomsOf(false)) if (R2.key !== 'mMusic') R2.litTo = 0.62; const R = SX.R.mMusic; R.glowTo = 0.6; sbOutRoom(R); sbWalk(SX.mike, [[-0.05, 0.43], SBP.door, SBP.mikeRoom()], 1.5, 0.35, 0.5); look('chopin', () => sbW(SX.ca, SB.LAND[0], 0.08, SB.LAND[1]), { ang: 0.6, I: 0.85 }); } },          // favourite：音乐教室从一排里往前滑出来，落到院子里（because 的结果）；Mike 走进去
          { at: 27, run: () => { const [ax, az] = SBP.kidA(), [bx, bz] = SBP.kidB(), [tx, tz] = SBP.tSeat(); sbPut(SX.kidA, ax, az, 0.3, 0.05); sbPut(SX.kidB, bx, bz, -0.2, 0.2); sbPut(SX.tMusic, tx, tz, Math.PI / 2, 0.0); SX.tMusic.sitTo = 1; for (const F of SX.classCA) setFace(F, 'smile'); } },          // because the class：屋里来了同学和音乐老师
          { at: 31, run: () => { for (const F of [SX.kidA, SX.kidB, SX.mike]) { setFace(F, 'joy'); } poseSet(SX.kidA, { clap: 0.8 }); poseSet(SX.kidB, { back: 0.4, cheer: 0.5 }); SX.tMusic.playPiano = 1; sbPulse([...SX.classCA.flatMap(sbSkin)], 0, 0.7, 1.0); } },          // is fun：大家笑起来，老师弹起琴
          { at: 33, run: () => { for (const F of [SX.kidA, SX.kidB, SX.mike]) { poseSet(F, {}); setFace(F, 'smile'); } } },          // we learn：大家静下来
          { at: 38, run: () => { SX.standTo = 1; } },          // new：谱架立起来，上面是新歌的谱
          { at: 39, run: () => { for (const F of [SX.kidA, SX.kidB, SX.mike]) setFace(F, 'sing'); SX.singTo = 1; sbSnd('song'); sbPulse([SX.songM], 0.3, 0.9, 1.2); } },          // songs：三个人照着谱架唱新歌
          { at: 40, run: () => { const M2 = SX.mike; setFace(M2, 'joy'); poseSet(M2, { sway: 1 }); sbPulse(sbSkin(M2), 0, 0.9, 1.2); } },          // Music always makes me happy：Mike 跟着琴声晃起来，笑开了
          { at: 45, run: () => { SX.singTo = 0; for (const F of [SX.kidA, SX.kidB]) setFace(F, 'smile'); SX.tMusic.playPiano = 0; } },
          { at: 47, run: () => { const T = SX.tMusic; T.sitTo = 0; setFace(T, 'smile'); sbPulse(sbSkin(T), 0, 0.9, 1.2); poseSet(SX.mike, {}); } },          // My music teacher：老师从琴凳上站起来
          { at: 49, run: () => { for (const F of [SX.kidA, SX.kidB, SX.mike]) { poseSet(F, { clap: 1 }); setFace(F, 'joy'); } sbSeq([{ at: 0.6, fn: () => { for (const F of [SX.kidA, SX.kidB, SX.mike]) poseSet(F, {}); } }]); } },          // excellent：同学们给他鼓掌
          { at: 50, run: () => { const T = SX.tMusic; sbWalk(T, [SBP.tStand()], 0.35, 0, null); } },          // He：老师走到放乐器的小桌旁
          { at: 51, run: () => { for (const it of [SX.drum, SX.violin, SX.xylo]) { it.visible = true; it.userData.st = { mode: 'table' }; it.userData.k = 0; it.scale.setScalar(0.001); } SX.hand = { t: 0, list: [[SX.drum, SX.kidA, 0.1], [SX.violin, SX.kidB, 0.8], [SX.xylo, SX.mike, 1.5]] }; } },          // lets us play …：乐器这时才摆上桌，老师一件件递到大家手里
          { at: 58, run: () => { sbPulse([SX.drum, SX.violin, SX.xylo].flatMap((it) => it.userData.mats), 0, 0.9, 1.2); } },
          { at: 59, run: () => { const M2 = SX.mike; sbSeq([{ at: 0.25, fn: () => { SX.xylo.userData.st = { mode: 'stand' }; sbWalk(M2, [SBP.door, [-0.1, 0.44], [SB.DAIS[0], SB.DAIS[1] + 0.005]], 1.25, 0, 0); } }]); for (const F of [SX.kidA, SX.kidB]) setFace(F, 'smile'); look('folk', () => sbW(SX.ca, SB.DAIS[0], 0.1, SB.DAIS[1]), { ang: 0.5, I: 0.85 }); } },          // I want to be …：Mike 放下槌，走出教室
          { at: 63, run: () => { const D = SX.daisCA; D.to = 1; D.g.visible = true; } },          // a singer：院子里升起一个小圆台
          { at: 65, run: () => { const D = SX.daisCA; D.lightTo = 1; const M2 = SX.mike; setFace(M2, 'sing'); poseSet(M2, { singer: 1 }); sbPulse([D.m, SX.micM], 0, 0.9, 1.2); } },          // in the future：灯打下来，他对着话筒唱
          { at: 68, run: () => { const D = SX.daisCA; D.lightTo = 0.35; const M2 = SX.mike; M2.yaw = 0; poseSet(M2, { ask: 1 }); setFace(M2, 'smile'); look('folk', () => sbTop(SX.mike, -0.06), { ang: 0.35, I: 0.9 }); } },          // How about you?：灯收一点，他在台上转过来面向我们问
          { at: 72, run: () => { const M2 = SX.mike; poseSet(M2, { talk: 0.8 }); } },
          { at: 75, run: () => { const M2 = SX.mike; poseSet(M2, { ask: 1 }); setFace(M2, 'smile'); } },
        ],
        tableau: Array(11).fill(() => {}),
      },
      p2: {
        anchors: { bal: () => sbTop(SX.binbin, 0.03), chopin: () => (SX.R.cMaths.u > 0.5 ? sbW(SX.cn, SB.LAND[0], 0.27, SB.LAND[1]) : sbW(SX.cn, 0.267, 0.43, 0.07)) },
        beats: [
          { at: 0, run: () => { sbStart(); sbReset(); mood('day', 0.8);
              if (SX.R.mMusic.u < 0.99 || !SX.mike.root.visible) sbCanadaEnd();
              SX.spinFrom = SX.spin; SX.spinTo = Math.PI; SX.spinK = SX.spin === Math.PI ? 1 : 0; sbChinaStart(); poseSet(SX.mike, {});
              const B = SX.binbin; sbSeq([{ at: 0.05, fn: () => { sbPut(B, ...SBP.bin0, 0.2, 0); poseSet(B, { wave: 1 }); setFace(B, 'joy'); } }]);
              look('bal', () => sbTop(SX.binbin, -0.06), { ang: 0.35, I: 0.8 }); } },          // 转台转半圈：背面中国的学校转到前面；I’m from China：Binbin 朝我们挥手
          { at: 2, run: () => { SX.flagCN.to = 1; sbPulse([SX.flagCN.m], 0.3, 0.9, 1.3); } },          // China：五星红旗升起来
          { at: 3, run: () => { const B = SX.binbin; poseSet(B, {}); setFace(B, 'smile'); } },
          { at: 5, run: () => { const B = SX.binbin; poseSet(B, { talk: 0.6 }); B.yaw = 0.25; look('chopin', () => sbW(SX.cn, 0, 0.2, 0.07), { ang: 0.8, I: 0.7 }); } },          // I have subjects like …：教室一间间亮起来
          ...SBCN.map(([k], i) => ({ at: [9, 10, 11, 12, 13, 15][i], run: () => { const R = SX.R[k]; R.litTo = 1; R.glowTo = 0.55; sbSeq([{ at: 0.6, fn: () => { R.glowTo = 0; } }]); } })),
          { at: 17, run: () => { const B = SX.binbin; poseSet(B, { ask: 0.8 }); setFace(B, 'joy'); for (const R of sbRoomsOf(true)) { R.litTo = 1; R.glowTo = 0.45; } } },          // I like all the subjects：六间教室一起暖暖地亮着
          { at: 21, run: () => { sbSeq([{ at: 0.15, fn: () => { for (const R of sbRoomsOf(true)) { R.glowTo = 0; if (R.key !== 'cMaths') R.litTo = 0.12; } const B = SX.binbin; poseSet(B, {}); setFace(B, 'smile'); } }]); } },          // but：其余的光退下去
          { at: 23, run: () => { const R = SX.R.cMaths; R.glowTo = 0.6; sbOutRoom(R); look('chopin', () => sbW(SX.cn, SB.LAND[0], 0.08, SB.LAND[1]), { ang: 0.6, I: 0.85 }); } },          // my favourite is maths：只有数学教室往前滑出来
          { at: 26, run: () => { const B = SX.binbin; sbWalk(B, [[-0.06, 0.43], SBP.doorC, SBP.binBoard()], 1.15, 0, Math.PI - 0.55); } },          // I like it because …：他走进数学教室，到黑板前
          { at: 31, run: () => { SX.writeTo = 1; SX.boardTo = 1; poseSet(SX.binbin, { write: 1 }); sbSnd('chalk'); } },          // good with numbers：他在黑板上写出一道题
          { at: 34, run: () => { const [cx, cz] = SBP.kidC(), [dx, dz] = SBP.kidD(), [tx, tz] = SBP.tMaths(); sbPut(SX.kidC, cx, cz, Math.PI - 0.25, 0.0); sbPut(SX.kidD, dx, dz, Math.PI + 0.25, 0.15); sbPut(SX.tMaths, tx, tz, -0.35, 0.3); SX.kidC.sitTo = 1; SX.kidD.sitTo = 1; for (const F of SX.classCN) setFace(F, 'smile'); SX.writeTo = 0; poseSet(SX.binbin, {}); SX.binbin.yaw = 0.4; } },          // We learn …：同学和老师来了
          { at: 38, run: () => { for (const F of [SX.kidC, SX.kidD]) { poseSet(F, { note: 1 }); setFace(F, 'focus'); } const B = SX.binbin; B.pointT = sbW(SX.R.cMaths.g, -0.03, 0.115, -SB.D / 2 + 0.01); poseSet(B, { point: 1 }); } },          // work out maths problems：同学们低头在本子上算，他指着黑板上的题
          { at: 42, run: () => { sbPulse(SX.classCN.flatMap(sbSkin), 0, 0.7, 1.0); } },
          { at: 44, run: () => { SX.magic = 0; for (const F of SX.classCN) setFace(F, 'surprise'); for (const F of [SX.kidC, SX.kidD]) poseSet(F, {}); const B = SX.binbin; poseSet(B, {}); B.pointT = null; setFace(B, 'surprise'); sbSnd('magic'); } },          // It feels like magic：黑板上的题自己一步步算出来
          { at: 48, run: () => { for (const F of [SX.binbin, ...SX.classCN]) setFace(F, 'joy'); poseSet(SX.binbin, { cheer: 0.7 }); poseSet(SX.kidC, { clap: 0.8 }); poseSet(SX.kidD, { raise: 0.8 }); } },          // and is really fun：大家笑起来
          { at: 52, run: () => { poseSet(SX.binbin, {}); poseSet(SX.kidC, {}); poseSet(SX.kidD, {}); for (const F of SX.classCN) setFace(F, 'smile'); SX.triTo = 1; } },          // Maths is：黑板右边画出一个三角形（到 useful 才飞走）
          { at: 55, run: () => { SX.triT = 0; } },          // useful in our life：黑板上的三角形飞出去，落在车棚的山墙上
          { at: 59, run: () => { const B = SX.binbin; sbWalk(B, [SBP.doorC, [-0.08, 0.44], [SB.DAIS[0], SB.DAIS[1] + 0.005]], 1.25, 0, 0); look('bal', () => sbW(SX.cn, SB.DAIS[0], 0.1, SB.DAIS[1]), { ang: 0.5, I: 0.85 }); } },          // and I want to be …：他走出教室
          { at: 64, run: () => { const D = SX.daisCN; D.to = 1; D.g.visible = true; } },          // a scientist：院子里升起同一个小圆台，上面是实验台
          { at: 65, run: () => { SX.coatTo = 1; } },          // scientist：穿上白大褂
          { at: 66, run: () => { const D = SX.daisCN; D.lightTo = 1; const B = SX.binbin; setFace(B, 'smile'); poseSet(B, { lab: 1 }); B.yaw = 1.0; sbPulse([D.m, SX.labM], 0, 0.9, 1.2); SX.R.cMaths.glowTo = 0.35; } },          // in the future：灯打下来；他站在实验台前，身后的数学教室亮着
        ],
        tableau: Array(7).fill(() => {}),
      },
    };
    // ── 每帧
    const sbArmW = (F, i, wp, w, pole) => { if (w <= 0.001) return; F.root.updateMatrixWorld(true); poseArm(F, i, F.spine.worldToLocal(wp.clone()), pole || poseV(i ? 1 : -1, -1, 0), w); };          // 一只手够到世界里的一点
    const sbArm = (F, i, x, y, z, w, px = i ? 1 : -1, py = -1) => poseArm(F, i, poseV(x * F.H, y * F.H, z * F.H), poseV(px, py, 0), w);
    const sbDrop = (F) => { let l = 0; for (const i of [0, 1]) { const a = F.thigh[i].rotation.x, b = F.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * F.H; };
    const sbFloorAt = (F) => {          // 脚下多高：落下来的教室地板、小圆台
      const p = F.root.position, sch = F.home; let y = SB.Y;
      for (const R of SX.rooms) if (R.school === sch && R.u > 0.98) { const hw = R.w * R.land.s / 2, hd = SB.D * R.land.s / 2; if (Math.abs(p.x - R.land.x) < hw - 0.004 && Math.abs(p.z - R.land.z) < hd + 0.004) y = SB.Y + 0.006 * R.land.s; }
      const D = sch === SX.ca ? SX.daisCA : SX.daisCN; if (D.k > 0.02 && Math.hypot(p.x - SB.DAIS[0], p.z - SB.DAIS[1]) < 0.07) y = Math.max(y, SB.Y + 0.026 * D.k);
      return y;
    };
    const sbPose = (F, t, dt) => {          // 动作库之外的：看表、坐、唱歌（对着话筒）、写黑板、记笔记、做实验、晃；站的高度
      const H = F.H, z = F.pz || {}, k = (q) => F.pk?.[q] || 0;
      if (k('watch') > 0.01) { sbArm(F, 0, -0.03, 0.36, 0.15, k('watch'), -1, -1); F.neck.rotation.x += 0.35 * k('watch'); F.neck.rotation.y += -0.3 * k('watch'); }
      if (k('singer') > 0.01) { sbArm(F, 1, 0.07, 0.5, 0.15, k('singer'), 1, -1); sbArm(F, 0, -0.14, 0.38, 0.08, k('singer') * 0.8); }
      if (k('sway') > 0.01) { F.spine.rotation.z += Math.sin(t * 4) * 0.08 * k('sway'); F.neck.rotation.z = Math.sin(t * 4 + 0.6) * 0.1 * k('sway'); sbArm(F, 1, 0.16, 0.42 + 0.03 * Math.sin(t * 8), 0.08, k('sway') * 0.8); }
      if (k('write') > 0.01) { const u = Math.sin(t * 9) * 0.5 + 0.5; sbArm(F, 1, 0.06 + 0.04 * (SX.write || 0) + 0.01 * u, 0.5 + 0.012 * Math.sin(t * 13), 0.2, k('write'), 1, -1); }
      if (k('note') > 0.01) { F.neck.rotation.x += 0.35 * k('note'); sbArm(F, 1, 0.03 + 0.012 * Math.sin(t * 10), 0.22, 0.17, k('note')); sbArm(F, 0, -0.05, 0.22, 0.15, k('note')); }
      if (k('lab') > 0.01) { const D = SX.daisCN.g, y = SB.Y + 0.026 + 0.074; D.updateMatrixWorld(true); sbArmW(F, 1, D.localToWorld(sbV(0.016, y, -0.016)), k('lab')); sbArmW(F, 0, D.localToWorld(sbV(0.02 + 0.004 * Math.sin(t * 2), y + 0.012, 0.008)), k('lab')); F.neck.rotation.x += 0.25 * k('lab'); }          // 做实验：一只手扶着实验台，一只手扶着烧瓶
      // 坐（在凳子上）：大腿往前平、小腿垂下来
      F.sit = damp(F.sit ?? 0, F.sitTo || 0, 5, dt); if (F.sit > 0.001) { for (const i of [0, 1]) { F.thigh[i].rotation.x = sbL(F.thigh[i].rotation.x, -1.45, F.sit); F.shin[i].rotation.x = sbL(F.shin[i].rotation.x, 1.45, F.sit); } }
      if (F.playPiano && F.sit > 0.5) { for (const i of [0, 1]) sbArm(F, i, (i ? 0.07 : -0.03) + 0.008 * Math.sin(t * 11 + i * 2), 0.27, 0.19, 1); }
      const p = F.root.position, gy0 = sbFloorAt(F); F.gy = F.gy == null ? gy0 : damp(F.gy, gy0, 14, dt);
      const bob = Math.abs(Math.cos(F.stepPh ?? 0)) * 0.006 * (k('walk') + k('run')) * H;
      const seat = F.sit > 0.001 ? (0.5 * H - 0.235 * H) * F.sit : 0;          // 坐下：髋落到凳面高（小腿长）
      p.y = F.gy - (F.sit > 0.001 ? sbL(sbDrop(F), seat, F.sit) : sbDrop(F)) + bob;
    };
    // 乐器：在桌上 → 老师端起来 → 递到中间 → 学生接住 → 在学生手里（演奏）
    const sbItemPose = (it, F) => {          // 在 F 手里时的位置（学校坐标）和朝向
      const a = F.root.rotation.y, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a), p = F.root.position, H = F.H;
      if (it === SX.drum) return { p: sbV(p.x + fx * 0.19 * H, p.y + 0.6 * H, p.z + fz * 0.19 * H), ry: a, rx: 0 };          // 小鼓端在胸前
      if (it === SX.violin) return { p: sbV(p.x + fx * 0.1 * H + rx * 0.05 * H, p.y + 0.78 * H, p.z + fz * 0.1 * H + rz * 0.05 * H), ry: a + Math.PI + 0.6, rx: -0.15 };          // 小提琴架在左肩上，琴颈朝左前方
      const [sx, sz] = SBP.xyStand(); return { p: sbV(sx, SB.Y + 0.006 * SB.RSM + 0.03 * SB.RSM, sz), ry: 0.6, rx: 0 };          // 木琴放到 Mike 面前的矮桌上
    };
    const sbItemPlace = (it, P, ry, rx = 0) => { it.position.copy(P); it.rotation.set(rx, ry, 0, 'YXZ'); };
    const sbGrip = (it, i) => it.localToWorld(it.userData.grip[i].clone());
    const sbItemsTick = (t, dt) => {
      const T = SX.tMusic, table = SBP.table(), [sx, sz] = SBP.xyStand();
      const tablePos = (it) => sbV(table[0] + (it === SX.drum ? -0.02 : it === SX.violin ? 0.0 : 0.024), SB.Y + 0.006 * SB.RSM + 0.034 * SB.RSM + (it === SX.drum ? 0.011 : 0.004), table[1]);
      const H = SX.hand; if (H) H.t += dt;
      for (const it of [SX.drum, SX.violin, SX.xylo]) {
        const st = it.userData.st; if (!st || !it.visible) continue;
        it.userData.k = Math.min(1, (it.userData.k ?? 1) + dt / 0.4); it.scale.setScalar(Math.max(0.001, back(it.userData.k)));          // 摆上桌时从小长到原大
        let P = null, ry = 0, rx = 0, give = 0, take = 0, F = null;
        const job = H?.list.find((j) => j[0] === it);
        if (job && st.mode === 'table') { const u = H.t - job[2]; F = job[1];
          const T0 = sbV(T.root.position.x, 0, T.root.position.z), tp = tablePos(it), fl = SB.Y + 0.006 * SB.RSM, F0 = sbV(F.root.position.x, 0, F.root.position.z), dir = F0.clone().sub(T0).setY(0).normalize(), recv = sbItemPose(it, F), meet = T0.clone().lerp(F0, 0.5).setY(fl + 0.56 * T.H);          // 两个人中间、胸口高：老师递，学生接
          void dir; if (u < 0.85) F.yaw = sbFace(F, T0.x, T0.z); else F.yaw = F === SX.kidA ? 0.25 : F === SX.kidB ? -0.25 : F.yaw;
          if (u < 0) { P = tp; ry = 0; }
          else if (u < 0.25) { T.yaw = sbFace(T, tp.x, tp.z); P = tp; give = sbSS(0, 0.2, u); }
          else if (u < 0.55) { const k = sbSS(0.25, 0.55, u); P = tp.clone().lerp(meet, k); P.y += Math.sin(k * Math.PI) * 0.02; ry = sbL(0, recv.ry, k); give = 1; T.yaw = sbFace(T, F.root.position.x, F.root.position.z); take = sbSS(0.42, 0.55, u); }
          else if (u < 0.85) { const k = sbSS(0.6, 0.85, u); P = meet.clone().lerp(recv.p, k); ry = recv.ry; rx = recv.rx * k; give = 1 - sbSS(0.62, 0.78, u); take = 1; }
          else { if (it === SX.xylo) { st.mode = 'stand'; st.play = 1; } else { st.mode = 'held'; st.F = F; } st.t = 0; sbSnd(it === SX.drum ? 'drum' : it === SX.violin ? 'violin' : 'xylo'); if (it === SX.drum) F.drumT = 0; }
          if (P) { sbItemPlace(it, P, ry, rx); it.updateMatrixWorld(true); const w0 = SX.ca.localToWorld(sbV(0, 0, 0)); if (give > 0.01) for (const i of [0, 1]) sbArmW(T, i, sbGrip(it, i), give); if (take > 0.01) for (const i of [0, 1]) sbArmW(F, i, sbGrip(it, i), take); void w0; }
          continue; }
        if (st.mode === 'table') { sbItemPlace(it, tablePos(it), 0); continue; }
        if (st.mode === 'stand') { sbItemPlace(it, sbV(sx, SB.Y + 0.006 * SB.RSM + 0.03 * SB.RSM, sz), 0.6); continue; }
        if (st.mode === 'held') { F = st.F; const r = sbItemPose(it, F); sbItemPlace(it, r.p, r.ry, r.rx); it.updateMatrixWorld(true);
          if (it === SX.drum) { sbArmW(F, 1, sbGrip(it, 1), 1); const top = it.localToWorld(sbV(-0.004, 0.012 + 0.012 * Math.max(0, Math.sin(t * 9)), 0.004)); sbArmW(F, 0, top, 1); }          // 左手扶着鼓边，右手一下下拍
          else if (it === SX.violin) { sbArmW(F, 1, sbGrip(it, 0), 1, poseV(1, -0.4, 0)); const b = it.userData.bow, s = Math.sin(t * 5) * 0.016, ax = Math.cos(r.ry), az = -Math.sin(r.ry); b.visible = true; b.position.copy(it.position).add(sbV(ax * s, 0.006, az * s)); b.rotation.set(0, r.ry + Math.PI / 2 - 0.25, 0.2, 'YXZ'); b.updateMatrixWorld(true); sbArmW(F, 0, b.localToWorld(sbV(0.03, 0, 0)), 1); }          // 左手按琴颈，右手拉弓
          else { for (const i of [0, 1]) sbArmW(F, i, sbGrip(it, i), 1); }
        }
      }
      // 木琴放到 Mike 面前的矮桌上，槌在他右手里敲；他走开时槌放回琴上
      const X = SX.xylo, mal = X.userData.mallet, M2 = SX.mike;
      if (X.visible && X.userData.st?.mode === 'stand') { mal.visible = true; X.updateMatrixWorld(true); const playing = X.userData.st.play && !M2.mv; if (playing) { const up = 0.008 * Math.max(0, Math.sin(t * 8)), hitL = SX.ca.worldToLocal(X.localToWorld(sbV(-0.012 + 0.018 * Math.sin(t * 2.3), 0.005, 0.0))), mp = M2.root.position, back = sbV(mp.x - hitL.x, 0, mp.z - hitL.z).normalize(), handL = hitL.clone().addScaledVector(back, 0.02).add(sbV(0, 0.016 + up, 0)); sbArmW(M2, 0, SX.ca.localToWorld(handL.clone()), 1); mal.position.copy(handL); const d = hitL.clone().sub(handL); mal.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)), 'XYZ'); M2.yaw = sbFace(M2, sx, sz); } else { mal.position.set(sx, SB.Y + 0.006 * SB.RSM + 0.03 * SB.RSM + 0.009, sz + 0.004); mal.rotation.set(0, 0.6, 0); } }
      else if (!X.visible) mal.visible = false;
      if (SX.violin.visible && SX.violin.userData.st?.mode !== 'held') SX.violin.userData.bow.visible = false;
    };
    // 黑板：L1 先被 Binbin 写出来（2x + 3 = 11），读到 magic 时下面三行自己算出来，数字挪到该去的地方
    const SBBL = { a: 0.128, b: 0.108, c: 0.088, d: 0.068 };          // 四行的高度（房间坐标）
    const SBBX = { '2x': -0.045, '+3': -0.018, '=': 0.004, '11': 0.026, 'r1': 0.03, 'r2': 0.052 };
    const sbBoardTick = (dt) => {
      const B = SX.board.tok, set = (k, x, y, o) => { const m = B[k]; m.position.set(x, y, 0); m.material.opacity = o; m.visible = o > 0.003; };
      SX.write = damp(SX.write || 0, SX.writeTo, 3, dt); SX.boardK = damp(SX.boardK || 0, SX.boardTo, 2.6, dt);
      const w = SX.boardK, a = (i) => sbSS(i * 0.22, i * 0.22 + 0.25, w);
      set('a2x', SBBX['2x'], SBBL.a, a(0)); set('a+3', SBBX['+3'], SBBL.a, a(1)); set('a=', SBBX['='], SBBL.a, a(2)); set('a11', SBBX['11'], SBBL.a, a(3));
      if (SX.magic >= 0) SX.magic += dt; const m = Math.max(0, SX.magic);
      const k1 = sbSS(0.0, 0.6, m), k2 = sbSS(0.75, 1.25, m), k3 = sbSS(1.4, 1.95, m), on = SX.magic >= 0 ? 1 : 0;
      // 第 2 行：2x、=、11 往下挪一行；+3 越过等号跑到右边，变成 −3
      set('b2x', SBBX['2x'], sbL(SBBL.a, SBBL.b, k1), on * k1); set('b=', SBBX['='], sbL(SBBL.a, SBBL.b, k1), on * k1); set('b11', SBBX['11'], sbL(SBBL.a, SBBL.b, k1), on * k1);
      const jx = sbL(SBBX['+3'], SBBX['r2'] + 0.004, k1), jy = sbL(SBBL.a, SBBL.b, k1) + Math.sin(k1 * Math.PI) * 0.016; set('b+3', jx, jy, on * (k1 > 0 ? 1 - sbSS(0.4, 0.6, k1) : 0)); set('b-3', jx, jy, on * sbSS(0.4, 0.6, k1));
      // 第 3 行：11 − 3 合成 8
      set('c2x', SBBX['2x'], sbL(SBBL.b, SBBL.c, k2), on * k2); set('c=', SBBX['='], sbL(SBBL.b, SBBL.c, k2), on * k2);
      const mx = sbL(SBBX['11'], SBBX['r1'], k2); set('c11', sbL(SBBX['11'], SBBX['r1'], k2), sbL(SBBL.b, SBBL.c, k2), on * (k2 > 0 ? 1 - sbSS(0.55, 0.85, k2) : 0)); set('c-3', sbL(SBBX['r2'] + 0.004, SBBX['r1'], k2), sbL(SBBL.b, SBBL.c, k2), on * (k2 > 0 ? 1 - sbSS(0.55, 0.85, k2) : 0)); set('c8', SBBX['r1'] - 0.004, SBBL.c, on * sbSS(0.6, 0.9, k2)); void mx;
      // 第 4 行：2x 里的 2 跑到右边去除 8，变成 x = 4
      set('dx', SBBX['2x'] + 0.004, sbL(SBBL.c, SBBL.d, k3), on * k3); set('d=', SBBX['='], sbL(SBBL.c, SBBL.d, k3), on * k3);
      set('d2', sbL(SBBX['2x'] - 0.008, SBBX['r1'] + 0.01, k3), sbL(SBBL.c, SBBL.d, k3) + Math.sin(k3 * Math.PI) * 0.014, on * (k3 > 0 ? 1 - sbSS(0.6, 0.9, k3) : 0)); set('d8', sbL(SBBX['r1'] - 0.004, SBBX['r1'] - 0.004, k3), sbL(SBBL.c, SBBL.d, k3), on * (k3 > 0 ? 1 - sbSS(0.6, 0.9, k3) : 0)); set('d4', SBBX['r1'] - 0.004, SBBL.d, on * sbSS(0.65, 0.95, k3));
      // 三角形（读到 Maths is 才在黑板右边画出来；读到 useful 飞到车棚的山墙上）
      const R = SX.R.cMaths, tg = SX.triG, tm = SX.triM; R.g.updateMatrixWorld(true);
      const p0 = SX.cn.worldToLocal(R.g.localToWorld(sbV(0.058, 0.085, -SB.D / 2 + 0.0105))), s0 = R.g.scale.x;
      SX.triK = damp(SX.triK || 0, SX.triTo || 0, 4, dt); const vis = R.u > 0.98 ? Math.min(SX.boardK, SX.triK) : 0;
      if (SX.triT >= 0) SX.triT += dt; const f = SX.triT >= 0 ? sbSS(0, 0.75, SX.triT) : 0;
      const g1 = sbV(0.4 - 0.055, SB.Y + 0.07 + 0.001, 0.215 + 0.035 + 0.004), sc1 = 0.11 / 0.034;
      const P = f > 0 ? new THREE.CatmullRomCurve3([p0, sbV(p0.x, p0.y + 0.02, 0.44), sbV(Math.max(g1.x, 0.335), g1.y + 0.05, 0.44), g1]).getPoint(f) : p0.clone();          /* 先从教室敞开的前面飞出来，绕到右墙外面，再落到山墙上：不穿过教室的墙 */ tg.position.copy(P); tg.rotation.set(0, sbL(0, 0, f), 0); tg.scale.setScalar(sbL(s0, sc1, f) * (1 - 0.0));
      tm.opacity = Math.max(vis, f > 0 ? 1 : 0) * (1 - sbSS(0.85, 1, f) * 0.0); tg.visible = tm.opacity > 0.01 && R.u > 0.98;
      SX.gableGlow = damp(SX.gableGlow || 0, f >= 1 ? 1 : 0, 3, dt); SX.gableM.color.setRGB(0.87, 0.9, 0.92).lerp(SBTMP.set(0xf4d6a0), SX.gableGlow);
      // 读到 useful 以后三角形贴在山墙上，换成三角形的轮廓留在那儿
    };
    const sbFlagTick = (f, t, dt) => { f.k = damp(f.k, f.to, 1.6, dt); f.f.position.y = sbL(f.y0, f.y1, ease(clamp01(f.k))); f.f.visible = f.k > 0.01; if (f.f.visible) { const a = f.geo.attributes.position, a0 = f.x0; for (let i = 0; i < a.count; i++) { const x = a0[i * 3]; a.array[i * 3 + 2] = a0[i * 3 + 2] + Math.sin(t * 4 + x * 120) * 0.0025 * (x / 0.075) * (0.4 + 0.6 * f.k); } a.needsUpdate = true; } };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt;
      for (const s of SX.seqs) { s.t += s.real ? dtR : dt; for (const it of s.items) if (!it.done && s.t >= it.at) { it.done = true; it.fn(); } } SX.seqs = SX.seqs.filter((s) => s.items.some((it) => !it.done));
      // 转台：段落换的时候转半圈（慢起慢停）
      if (SX.spinK < 1) { SX.spinK = Math.min(1, SX.spinK + dt / 1.7); SX.spin = sbL(SX.spinFrom, SX.spinTo, ease(SX.spinK)); } else SX.spin = SX.spinTo;
      SX.pc.g.rotation.y = SX.spin;
      // 教室：亮、暗、往前滑出来
      for (const R of SX.rooms) {
        R.lit = damp(R.lit, R.litTo, 3.2, dt); R.glow = damp(R.glow, R.glowTo, 3, dt);
        const v = 0.46 + 0.54 * R.lit; if (Math.abs(v - (R.vLast ?? -1)) > 0.002) { R.vLast = v; for (const m of R.mats) m.color.copy(m.userData.base).multiplyScalar(v).lerp(SBTMP.setRGB(0.36, 0.4, 0.48), 0.35 * (1 - R.lit)); R.pool.material.opacity = 0.5 * R.lit + 0.25 * R.glow; R.pool.visible = R.pool.material.opacity > 0.01; }
        if (R.ud > 0) { R.ud -= dt; } else if (R.u !== R.uTo) { R.u = R.uTo > R.u ? Math.min(R.uTo, R.u + dt / 1.25) : Math.max(R.uTo, R.u - dt / 1.0); }
        const e = ease(R.u), a = sbSS(0, 0.3, e), b = sbSS(0.3, 1, e), out = R.slot.clone().add(sbV(0, 0.004, 0.11)), land = sbV(R.land.x, SB.Y - 0.0002, R.land.z);
        if (b <= 0) R.g.position.copy(R.slot).lerp(out, a); else { const c = sbV(sbL(out.x, land.x, 0.5), Math.max(out.y, land.y) + 0.03, sbL(out.z, land.z, 0.6)), q0 = out.clone().multiplyScalar((1 - b) ** 2), q1 = c.multiplyScalar(2 * (1 - b) * b), q2 = land.clone().multiplyScalar(b * b); R.g.position.copy(q0.add(q1).add(q2)); }
        R.g.scale.setScalar(sbL(1, R.land.s, b));
      }
      // 谱架：从地板上立起来
      SX.standK = damp(SX.standK, SX.standTo, 7, dt); if (SX.standG) { const sk = clamp01(SX.standK > 0.995 ? 1 : SX.standK); SX.standG.visible = SX.standK > 0.01; SX.standG.scale.y = Math.max(0.001, ease(sk)); }
      // 小圆台、旗
      for (const [D, o] of [[SX.daisCA, SX.mic], [SX.daisCN, SX.lab]]) { if (!D || !o) continue; const s = Math.max(0.001, ease(clamp01((D.k - 0.55) / 0.45))); o.scale.set(s, s / Math.max(0.001, D.g.scale.y), s); }          /* 话筒架、实验台等圆台升起一大半才长出来，不跟着圆台一起被压扁（这一帧用的是上一帧圆台的高度，差一帧看不出来） */
      for (const D of [SX.daisCA, SX.daisCN]) { D.k = damp(D.k, D.to, 2.6, dt); D.g.scale.y = Math.max(0.001, ease(clamp01(D.k))); D.g.visible = D.k > 0.005; D.light = damp(D.light, D.lightTo * (D.k > 0.9 ? 1 : 0), 2.4, dt); D.cone.material.opacity = 0.2 * D.light; D.cone.visible = D.light > 0.01; D.pool.material.opacity = 0.5 * D.light; D.pool.visible = D.light > 0.01; }
      sbFlagTick(SX.flagCA, SX.padT, dt); sbFlagTick(SX.flagCN, SX.padT, dt);
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 人：走、转身、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k0 = clamp01(w.t), k = sbSS(0, 1, k0) * 0.6 + k0 * 0.4, d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z;
            if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz);
            F.walkOn = k0 < 1 ? (w.run ? 'run' : 'walk') : null; if (k0 >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.pz = F.pz || {}; if (F.walkOn) { const wk = F.walkOn === 'run' ? { run: 0.7, lean: 0.2 } : { walk: 1 }; if (!F.pz.walk && !F.pz.run) { F.pzKeep = F.pzKeep || F.pz; poseSet(F, { ...wk, watch: F.pzKeep.watch || 0 }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.ride = true; poseTick(F, t, dt); sbPose(F, t, dt);
        if (F.tail) F.tail.rotation.x = 0.25 + Math.sin(t * 3) * 0.05;
        if (F.coat) { F.coatK = damp(F.coatK || 0, SX.coatTo, 3, dt); F.coat.visible = F.coatK > 0.01; F.coat.scale.y = Math.max(0.001, F.coatK); F.topM.color.copy(F.top0).lerp(SBTMP.setRGB(0.97, 0.97, 0.95), F.coatK); F.slvM.color.copy(F.slv0).lerp(SBTMP, F.coatK); }
      }
      // 唱歌：三个人轻轻晃
      SX.sing = damp(SX.sing || 0, SX.singTo, 3, dt); if (SX.sing > 0.01) for (const F of [SX.kidA, SX.kidB, SX.mike]) if (F.root.visible && !F.mv) F.spine.rotation.z += Math.sin(t * 3.2 + F.H * 80) * 0.06 * SX.sing;
      sbItemsTick(t, dt);
      sbBoardTick(dt);
      // 落叶：在加拿大的院子里慢慢飘下来
      for (const l of SX.leaves) { const u = l.userData, ph = (SX.padT * u.v * 6 + u.ph) % 1; l.position.set(u.x0 + Math.sin(SX.padT * 1.3 + u.ph) * 0.02, SB.Y + 0.2 * (1 - ph), u.z0 + Math.cos(SX.padT + u.ph) * 0.01); l.rotation.set(SX.padT * 2 + u.ph, SX.padT + u.ph, 0); l.visible = ph < 0.97 && SX.spin < 1.5; }
      // 亮：脉冲
      for (const m of SX.glowM) m.userData.pl = 0;
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m) m.userData.pl = Math.max(m.userData.pl || 0, v); }
      for (const m of SX.glowM) { const R = SX.roomOf.get(m), v = (R ? 0.16 * R.lit + 0.35 * R.glow : 0) + m.userData.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(SBWARM); m.emissiveIntensity = v; } }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const R = (L) => L.filter((F) => F.root.visible && !F.pop?.out).map((F) => F.root), rg = (k) => [SX.R[k].g];
      const its = [SX.drum, SX.violin, SX.xylo].filter((o) => o.visible);
      const o = {};
      for (const [k] of [...SBCA, ...SBCN]) o[k] = rg(k);          // 每间教室的名字放在最前：点到教室的墙和地板时，先认这一间（maths、music……），不是认成一整排（subjects）
      Object.assign(o, {
        mike: [SX.mike.root], canada: [SX.flagCA.f, SX.maples], mRooms: sbRoomsOf(false).map((r) => r.g), classmates: R([SX.kidA, SX.kidB]), us: R([SX.mike, SX.kidA, SX.kidB]),
        musicClass: R([SX.kidA, SX.kidB, SX.tMusic]), songs: [SX.song, ...R([SX.kidA, SX.kidB, SX.mike])], song: [SX.song], teacher: R([SX.tMusic]), instruments: its, handover: [...R([SX.tMusic]), ...its], playing: [...R([SX.kidA, SX.kidB, SX.mike]), ...its],
        singer: [SX.mike.root, SX.mic], future1: [SX.daisCA.me, SX.mic], mikeAsk: [SX.mike.root],
        binbin: [SX.binbin.root], china: [SX.flagCN.f], cRooms: sbRoomsOf(true).map((r) => r.g), board: Object.values(SX.board.tok).filter((m) => m.visible), numbers: Object.values(SX.board.tok).filter((m) => m.visible), magic: Object.values(SX.board.tok).filter((m) => m.visible),
        mathsClass: R([SX.kidC, SX.kidD, SX.tMaths, SX.binbin]), we2: R([SX.binbin, SX.kidC, SX.kidD]), classmates2: R([SX.kidC, SX.kidD]), life: [SX.shed, SX.gable], useful: [SX.triMesh, SX.shed, SX.gable].filter((m) => m.visible !== false),
        scientist: [SX.binbin.root, SX.lab], future2: [SX.daisCN.me, SX.lab],
      });
      return o;
    };
