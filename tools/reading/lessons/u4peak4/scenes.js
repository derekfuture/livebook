    // ── Reaching New Heights（八下 Unit 4 Section B 1b）：一个想法——“书页就是海平面”。
    //   珠峰从书页里升起来（台后正中，一直是主角）：北坡的金字塔形、黄色岩带、峰顶向东（画面左边）的雪旗；周围几座淡淡的群峰都比它低。
    //   高度是从书页量上去的真实长度：8,600 米是一根到第二台阶的竖线，8,848.86 米是一根到峰顶的竖线，两根并排，第二台阶离顶只差一小截。
    //   讲到第二台阶时，台前左边从书页隆起一块放大的岩壁（侧面看，正好是“台阶”的剖面），大山淡成背景，山脊上第二台阶的位置一个红点对上。
    //   1 群峰长出来、珠峰最后升到最高；峰顶一个想象的人（半透明）碰到压低的云；But：五个登山者里两个上山，一圈灰云压在他们和峰顶之间；温度计降到 –30、空气越往上越稀、悬崖、峰顶天气几秒一变
    //   2 一条路线沿北坡画上去，断在第二台阶下面，再画一次又断；它变红（Death Road）；前面走来四个中国登山队员，抬头、迈步
    //   3 岩壁升起，四人站到岩壁下；竖线量出 8,600 米；鸟飞到这条线下面就落回去；刘连满蹲下，屈银华踩上他的肩，敲进冰锥；绳子放下，其余的人一段一段上来；入夜，刘连满留守，三人往上走；峰顶红旗在星光里飘
    //   4 天亮；1975 年的队伍登顶立起红色觇标；岩壁上先淡淡显出刘连满当年蹲着的轮廓，两人扛来的梯子正好立在那里；登山者一个接一个踩着同一架梯子很快上去；
    //     岩壁沉回去，2020 年的队伍在峰顶立觇标，从峰顶到书页量出 8,848.86 米，旁边 8,600 那根也亮一下
    //   5 峰顶的雪旗卷得更猛；两个人到顶，四个人转身下山；他们又转回来，顶着风往上；山脚出现马洛里，指向大山，阳光照亮峰顶
    const LESSON_SKY = true;
    const SX = { pops: new Set(), movers: [] };
    const qV = (x, y, z) => new V3(x, y, z);
    const qInk = (...ms) => { for (const m of ms) m.userData.inkFg = true; return ms[0]; };
    const qOff = (o) => { o.traverse((m) => { m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; }); return o; };
    const qPL = (p, a) => { if (a <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (a <= p[i][0]) { const [a0, y0] = p[i - 1], [a1, y1] = p[i]; return y0 + (y1 - y0) * (a - a0) / (a1 - a0); } const [aL, yL] = p[p.length - 1]; return yL - (a - aL); };
    const qN = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
    // ── 位置（台面约 0.88 × 0.68；书页 y = 0 就是海平面）
    const MS = qV(0.02, 0.5, -0.14);          // 峰顶（8,848.86 米 = 0.5）
    const STEPY = 0.486;          // 第二台阶（课文：8,600 米）
    const PLC = qV(-0.04, 0, -0.02), PLH = 0.15;          // 高原的中心和高度
    const CX = -0.21, CZ = 0.08, LYL = 0.03, TYL = 0.17, LY = PLH + LYL, TY = PLH + TYL, CX0 = -0.01;          // 放大的第二台阶（立在高原上）：墙在 z = CZ（面朝我们），下面的台子高 LY，上面高 TY；CX0：刘连满在墙前的横向位置（相对 CX）
    const BARX = [0.39, 0.43], BARZ = MS.z;          // 两根量高度的竖线（和峰顶同一个深度）
    const U1 = qN(-0.78, 0.62), U4 = qN(0.12, 1);
    const O4 = [MS.x + U1[0] * 0.15, MS.z + U1[1] * 0.15];
    const RIDGES = [
      { o: [MS.x, MS.z], u: U1, k: 1.75, p: [[0, 0.5], [0.05, 0.493], [0.064, 0.4895], [0.069, 0.481], [0.1, 0.472], [0.15, 0.43], [0.2, 0.37], [0.3, 0.24], [0.4, 0.12]] },          // 东北山脊（第二台阶在上面）
      { o: [MS.x, MS.z], u: qN(1, 0.2), k: 1.85, p: [[0, 0.5], [0.06, 0.468], [0.12, 0.41], [0.2, 0.32], [0.3, 0.2], [0.38, 0.12]] },          // 西山脊
      { o: [MS.x, MS.z], u: qN(-0.3, -1), k: 2.0, p: [[0, 0.5], [0.1, 0.4], [0.2, 0.28], [0.32, 0.12]] },          // 东南山脊（在后面）
      { o: O4, u: U4, k: 1.75, p: [[0, 0.43], [0.06, 0.385], [0.12, 0.315], [0.18, 0.235], [0.25, 0.13]] },          // 北山脊：从东北山脊上分下来，朝着我们（1960 年的路线）
    ];
    const qNz = (x, z) => Math.sin(x * 61 + z * 23) * 0.5 + Math.sin(x * 137 - z * 91 + 1.3) * 0.3 + Math.sin(x * 293 + z * 211 + 2.1) * 0.2;
    const qRidgeY = (x, z) => { let y = MS.y - 2.1 * Math.hypot(x - MS.x, z - MS.z); for (const R of RIDGES) { const dx = x - R.o[0], dz = z - R.o[1], a = dx * R.u[0] + dz * R.u[1]; if (a < -0.01) continue; const c = Math.abs(dx * R.u[1] - dz * R.u[0]); y = Math.max(y, qPL(R.p, Math.max(0, a)) - R.k * c); } return y; };
    const qPlatY = (x, z) => (SX.plat ? SX.plat.heightAt(x - PLC.x, z - PLC.z) : 0);
    const qFaceM = (x, z, y) => { let d = 1; for (const R of RIDGES) { const dx = x - R.o[0], dz = z - R.o[1], a = dx * R.u[0] + dz * R.u[1]; if (a < 0 || a > 0.42) continue; d = Math.min(d, Math.abs(dx * R.u[1] - dz * R.u[0])); } return THREE.MathUtils.smoothstep(d, 0.012, 0.032) * clamp01((y - PLH - 0.015) / 0.05) * clamp01((0.468 - y) / 0.03); };          // 北壁上起岩脊、雪沟的地方：离开几条大山脊，峰顶以下、高原以上
    const qFacePh = (x, z) => (x + 0.35 * (z - MS.z)) * (Math.PI * 2 / 0.075) + 2.6 * qNz(x * 0.5, z * 0.5);
    const qMtnY = (x, z) => { const r = Math.hypot(x - MS.x, z - MS.z), base = qPlatY(x, z) - 0.006; let y = qRidgeY(x, z); y += 0.0045 * qNz(x, z) * clamp01((y - base) / 0.12) * (y > 0.488 ? 0.25 : 1); y += 0.0065 * Math.sin(qFacePh(x, z)) * qFaceM(x, z, y); y = Math.max(y, base); return y * (1 - THREE.MathUtils.smoothstep(r, 0.33, 0.4)) * (1 - THREE.MathUtils.smoothstep(x, 0.33, 0.385)); };          // 山面上一道道岩脊和雪沟（顺着坡往下）；右边留给量高度的两根竖线
    const qCragY = (x, z) => { const f = z - CZ, sd = Math.abs(x - CX); if (sd > 0.105) return -1; let y = -1; if (f >= 0 && f <= 0.105) y = LY + 0.004; else if (f > 0.105 && f < 0.135) y = PLH + (LYL + 0.004) * (1 - (f - 0.105) / 0.03); else if (f < 0 && f >= -0.08) y = TY + 0.004; else if (f < -0.08 && f > -0.125) y = TY + 0.004 + 0.012 * Math.min(1, (-0.08 - f) / 0.03); if (y < 0) return -1; if (sd > 0.075) { if (f < 0) return -1; const k = (sd - 0.075) / 0.03; y = y + (qPlatY(x, z) - y) * k; } return y; };          // 岩壁上的高度：前面的台子、后面的台子；两边留一小段斜坡走上去
    const qGround = (x, z) => Math.max(qPlatY(x, z), SX.pc && SX.pc.crag.to > 0 ? qCragY(x, z) : -1, 0);
    // ── 珠峰：围着峰顶的一张极坐标网格；雪、岩石、黄色岩带用顶点颜色；峰顶一小块单独一块（点 the top 时亮它）
    const qMountain = () => {
      const g = new THREE.Group(), NR = 104, NS = 220, Rm = 0.4, pos = [], col = [];
      pos.push(MS.x, qMtnY(MS.x, MS.z), MS.z);
      for (let i = 1; i <= NR; i++) { const r = Rm * Math.pow(i / NR, 1.35); for (let j = 0; j < NS; j++) { const a = (j / NS) * Math.PI * 2, x = MS.x + Math.cos(a) * r, z = MS.z + Math.sin(a) * r; pos.push(x, qMtnY(x, z), z); } }
      const idxB = [], idxT = [], vy = (k) => pos[k * 3 + 1];
      const tri = (a, b, c) => { (vy(a) > 0.474 && vy(b) > 0.474 && vy(c) > 0.474 ? idxT : idxB).push(a, b, c); };
      for (let j = 0; j < NS; j++) tri(0, 1 + ((j + 1) % NS), 1 + j);
      for (let i = 1; i < NR; i++) for (let j = 0; j < NS; j++) { const a0 = 1 + (i - 1) * NS + j, a1 = 1 + (i - 1) * NS + ((j + 1) % NS), b0 = a0 + NS, b1 = a1 + NS; tri(a0, a1, b1); tri(a0, b1, b0); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex([...idxB, ...idxT]); geo.computeVertexNormals();
      const nrm = geo.attributes.normal, cS = new THREE.Color(0xf1f3f5), cR = new THREE.Color(0x4c4947), cY = new THREE.Color(0xb39b66), cF = new THREE.Color(0x8d8780), c = new THREE.Color();
      for (let k = 0; k < pos.length / 3; k++) { const y = pos[k * 3 + 1], x = pos[k * 3], z = pos[k * 3 + 2], ny = nrm.getY(k), nz = qNz(x * 1.7, z * 1.7);
        const snowT = 0.66 - 0.28 * clamp01((y - 0.3) / 0.19) + 0.05 * nz;
        c.copy(ny > snowT ? cS : cR);
        { const fm = qFaceM(x, z, y), ph = Math.sin(qFacePh(x, z)), band = Math.sin((y + (x - MS.x) * 0.55) * (Math.PI * 2 / 0.03) + 2 * nz);
          if (fm > 0.3 && ny > 0.3 && (ph < -0.62 || (band > 0.86 && ph < 0.3))) c.copy(cS);          // 雪沟里、斜的岩层上积着雪
          else if (fm > 0.3 && ph > 0.2) c.copy(cR);          // 岩脊露出黑色的石头
          const dN = Math.abs((x - O4[0]) * U4[1] - (z - O4[1]) * U4[0]), aN = (x - O4[0]) * U4[0] + (z - O4[1]) * U4[1];
          if (aN > 0 && aN < 0.21 && dN < 0.0055) c.copy(cS); }          // 北山脊的脊线上一道雪
        if (y > 0.43 && y < 0.452 && ny < 0.82) c.copy(cY);          // 黄色岩带
        if (y < PLH + 0.03) c.lerp(cF, 0.55);
        col.push(c.r, c.g, c.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const mk = () => qInk(M(0xffffff, 0.92, { vertexColors: true, flatShading: true }));
      SX.mtnMat = mk(); SX.topMat = mk();
      const gB = geo.clone(); gB.setIndex(idxB);
      const gT = new THREE.BufferGeometry(), remap = new Map(), tp = [], tn = [], tc = [], ti = [];          // 峰顶那一小块：只留它自己的顶点（包围盒才是峰顶那一点）
      for (const v of idxT) { if (!remap.has(v)) { remap.set(v, tp.length / 3); tp.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); tn.push(nrm.getX(v), nrm.getY(v), nrm.getZ(v)); tc.push(col[v * 3], col[v * 3 + 1], col[v * 3 + 2]); } ti.push(remap.get(v)); }
      gT.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); gT.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)); gT.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); gT.setIndex(ti);
      SX.mtnBody = mesh(gB, SX.mtnMat, g); SX.mtnTop = mesh(gT, SX.topMat, g);
      { const pts = []; for (let i = 0; i <= 24; i++) { const a = 0.21 * (1 - i / 24), x = O4[0] + U4[0] * a, z = O4[1] + U4[1] * a; pts.push(qV(x, qMtnY(x, z) + 0.0015, z)); } g.add(inkLine(pts, 0.0011)); }          // 北山脊描一道墨线，看得出是一条山脊
      // 峰顶向东（画面左边）拖着的雪旗
      SX.plume = []; const pm = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false, emissive: 0x6c7480, emissiveIntensity: 0.4 });
      for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 14, 10), pm.clone()); m.userData.i = i; qOff(m); g.add(m); SX.plume.push(m); }
      return g;
    };
    const qPeak = (h, r, seed) => {          // 群峰：远处淡淡的冷灰，雪线以上白
      const geo = new THREE.ConeGeometry(r, h, 7, 6, false); geo.translate(0, h / 2, 0); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > h - 1e-4) continue; const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 7 + seed * 2.3) + 0.08 * Math.sin(y * 60 + seed); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); p.setY(i, y + 0.01 * Math.sin(a * 5 + seed)); }
      const g2 = geo.toNonIndexed(); g2.computeVertexNormals(); const q = g2.attributes.position, n = g2.attributes.normal, col = [], cS = new THREE.Color(0xe9edf1), cR = new THREE.Color(0x9097a0);
      for (let i = 0; i < q.count; i++) { const c = q.getY(i) > h * 0.62 + 0.02 * Math.sin(i) || n.getY(i) > 0.8 ? cS : cR; col.push(c.r, c.g, c.b); }
      g2.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return new THREE.Mesh(g2, envM(0xffffff, 0.95, { vertexColors: true, flatShading: true }));
    };
    const qRange = () => { const g = new THREE.Group(); [[-0.37, -0.22, 0.27, 0.12, 1], [-0.2, -0.31, 0.29, 0.13, 2], [0.21, -0.31, 0.26, 0.12, 3], [0.36, -0.24, 0.28, 0.11, 4], [-0.43, -0.04, 0.21, 0.08, 5]].forEach(([x, z, h, r, s]) => { const m = qPeak(h, r, s); m.position.set(x, 0, z); m.castShadow = false; m.raycast = () => {}; m.userData.noFrame = true; g.add(m); }); return g; };
    // ── 放大的第二台阶：一层层叠起来的岩块（前面是下面的台子，中间一道墙，后面是上面的台子），台阶边上积着雪
    const qHash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
    const qRock = (w, h, d, seed, mat, par, x, y, z, o = {}) => {          // 一块不规则的岩块：顶面基本平（人能站），四边和底参差
      const ge = new THREE.BoxGeometry(w, h, d, 4, 2, 3), q = ge.attributes.position;
      for (let i = 0; i < q.count; i++) { const vx = q.getX(i), vy = q.getY(i), vz = q.getZ(i), n1 = qHash(vx * 7 + seed, vy * 7, vz * 7) - 0.5, n2 = qHash(vx * 5, vy * 5 + seed, vz * 5 + 1) - 0.5, n3 = qHash(vx * 3 + 2, vy * 3, vz * 3 + seed) - 0.5, top = vy > h / 2 - 1e-6;
        q.setXYZ(i, vx + n1 * w * 0.12, vy + (top ? n2 * (o.flat ?? 0.004) : n2 * h * 0.3), vz + n3 * d * (o.front && vz > d / 2 - 1e-6 ? 0.05 : 0.14)); }
      ge.computeVertexNormals(); return mesh(ge, mat, par, x, y + h / 2, z);
    };
    const qCrag = () => {
      const g = new THREE.Group(), fs = { flatShading: true }, r0 = qInk(M(0x5c5751, 0.95, fs)), r1 = qInk(M(0x6e675e, 0.95, fs)), r2 = qInk(M(0x4f4b46, 0.95, fs)), snow = qInk(M(0xeef1f4, 0.9, fs));
      SX.cragMats = [r0, r1, r2, snow]; const R3 = [r0, r1, r2];
      qRock(0.17, PLH + 0.004, 0.19, 1, r2, g, 0, -PLH, 0.015);          // 底下的岩体：从书页长上来，高原边上也不悬空
      qRock(0.15, LYL, 0.108, 2, r1, g, 0, 0, 0.053, { flat: 0.002 });          // 下面的台子
      qRock(0.155, LYL, 0.085, 9, r2, g, 0, 0, -0.043, { flat: 0.002 });
      const NL = 4, hL = (TYL - LYL) / NL, off = [0.004, -0.003, 0.006, 0.0];
      for (let k = 0; k < NL; k++) { const d = 0.082 - 0.004 * k, zf = off[k], y0 = LYL + k * hL; qRock(0.148 - 0.01 * k, hL + 0.004, d, 3 + k, R3[k % 3], g, 0.005 * (k % 2 ? 1 : -1), y0, zf - d / 2, { front: true, flat: 0.003 });          // 墙：一层层叠上去，前沿进出不齐
        if (zf > 0.002 && k < NL - 1) qRock(0.11, 0.004, 0.009, 20 + k, snow, g, 0.004, y0 + hL, zf - 0.006, { flat: 0.001 }); }          // 凸出来的那层岩沿上积一道雪
      qRock(0.12, 0.026, 0.05, 8, r0, g, -0.012, TYL - 0.006, -0.1);          // 上面台子后面往峰顶去的一小段山脊
      for (let k = 0; k < 8; k++) { const u = (k + 1) / 8, x = 0.03 + 0.08 * u, z = -0.1 - 0.01 * u, y = TYL - 0.012 + 0.04 * u * u + 0.005 * Math.sin(k * 1.7); qRock(0.05, 0.03, 0.04, 40 + k, R3[k % 3], g, x, y, z); qRock(0.045, 0.005, 0.034, 50 + k, snow, g, x, y + 0.03, z, { flat: 0.001 }); }          // 山脊：从第二台阶顶上一直连到大山的东北山脊（同一条山脊往峰顶去）
      qRock(0.14, 0.006, 0.098, 11, snow, g, 0, LYL - 0.001, 0.054, { flat: 0.001 });          // 下面台子上的雪
      qRock(0.13, 0.006, 0.074, 12, snow, g, 0, TYL - 0.001, -0.038, { flat: 0.001 });          // 上面台子上的雪
      for (let k = 0; k < 6; k++) { const b = mesh(new THREE.IcosahedronGeometry(0.011 + (k % 3) * 0.003, 0), snow, g, -0.06 + k * 0.024, LYL + 0.004, 0.104 - (k % 2) * 0.004); b.scale.set(1.5, 0.5, 1); b.rotation.y = k; }          // 台子边上的雪堆
      for (let k = 0; k < 5; k++) { const b = mesh(new THREE.IcosahedronGeometry(0.01 + (k % 2) * 0.003, 0), snow, g, -0.055 + k * 0.027, TYL + 0.003, -0.002); b.scale.set(1.6, 0.55, 0.9); b.rotation.y = k * 1.3; }          // 墙顶的雪檐
      qRock(0.026, 0.018, 0.022, 30, r1, g, -0.05, TYL, -0.06);          // 刘连满后来坐在旁边的那块石头
      SX.boulder = qV(CX - 0.05, TY, CZ - 0.05);
      // 1960 年的绳子（屈银华上去以后放下来）、冰锥：挂在刘连满那块墙上
      SX.rope = mesh(new THREE.CylinderGeometry(0.0012, 0.0012, TYL - LYL, 5), qInk(M(0xb07a3a, 0.8)), g, CX0 - 0.012, (TYL + LYL) / 2, 0.008); SX.rope.visible = false;
      SX.piton = mesh(new THREE.BoxGeometry(0.002, 0.002, 0.008), qInk(M(0x8a8f96, 0.4, { metalness: 0.5 })), g, CX0 - 0.004, TYL - 0.012, 0.006); SX.piton.visible = false;
      return g;
    };
    const qPlateau = () => { const b = pageBase({ rx: 0.38, rz: 0.3, h: () => PLH, wob: 0.12, seed: 4, rise: 0.42, color: 0xe6eaee, wash: 0xeef1f4 }); SX.plat = b;          // 云海：大山和第二台阶都从云上长出来（同一个高处）
      const cm = envM(0xf1f3f6, 1); for (let i = 0; i < 46; i++) { const u = (i * 0.618034) % 1, v = (i * 0.381966 + 0.21) % 1, a = u * Math.PI * 2, r = 0.55 + 0.42 * Math.sqrt(v), x = Math.cos(a) * 0.36 * r, z = Math.sin(a) * 0.28 * r, R = 0.022 + 0.022 * ((i * 0.7548) % 1); const m = mesh(new THREE.IcosahedronGeometry(R, 1), cm, b, x, b.heightAt(x, z) - R * 0.25, z); m.scale.set(1.6, 0.55, 1.2); m.rotation.y = i; m.raycast = () => {}; m.userData.noFrame = true; }          // 一团团云
      return b; };
    // ── 人：引擎的身体，换上登山的衣服
    const qMan = (H, o = {}) => {
      const mats = [], mk = (c, r = 0.82, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const ghost = o.ghost, gm = ghost ? mk(o.ghostC ?? 0xdbe4ee, 0.9, { transparent: true, opacity: 0, depthWrite: false }) : null;
      const skin = gm || mk(o.skin ?? 0xe2b994, 0.62), suit = gm || mk(o.suit ?? 0x2f3a4c, 0.85), pants = gm || mk(o.pants ?? o.suit ?? 0x2f3a4c, 0.85), boot = gm || mk(o.boot ?? 0x1c1a19, 0.5);
      const P = body(H, { thigh: pants, shin: o.puttee != null ? (gm || mk(o.puttee, 0.9)) : pants, foot: boot, torso: suit, upper: suit, fore: suit, skin, shape: MAN }, o.big ? 0.1 : 0.09);
      P.mats = mats; if (P.faceM) { if (ghost) P.faceM.visible = false; else mats.push(P.faceM); }
      const hairM = gm || mk(o.hair ?? 0x1e1a17, 0.9); hairCap(P, hairM);
      if (!o.thin) { const puff = mesh(new THREE.SphereGeometry(0.085 * H, 14, 10), suit, P.spine, 0, 0.17 * H, 0); puff.scale.set(1.12, 1.25, 0.86); }          // 鼓鼓的羽绒服
      if (o.hat === 'fur') { const fm = gm || mk(o.hatC ?? 0x6b5136, 0.95); mesh(new THREE.SphereGeometry(0.068 * H, 14, 10), fm, P.head, 0, 0.03 * H, -0.006 * H).scale.set(1.05, 0.85, 1.05); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.02 * H, 0.05 * H, 0.04 * H), fm, P.head, s * 0.058 * H, -0.012 * H, -0.004 * H); }          // 皮帽、护耳
      if (o.hat === 'cap') mesh(new THREE.SphereGeometry(0.064 * H, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), gm || mk(o.hatC ?? 0x7a7e84, 0.95), P.head, 0, 0.012 * H, -0.004 * H).scale.set(1.02, 1.12, 1.04);          // 毛线帽
      if (o.goggle) { const gg = gm || mk(0x22262c, 0.3); mesh(new THREE.BoxGeometry(0.1 * H, 0.022 * H, 0.03 * H), gg, P.head, 0, 0.045 * H, 0.045 * H).rotation.x = -0.3; }          // 推到额头上的护目镜
      if (o.felt) { const hm = gm || mk(o.hatC ?? 0x4a4038, 0.8); mesh(new THREE.CylinderGeometry(0.085 * H, 0.085 * H, 0.008 * H, 22), hm, P.head, 0, 0.05 * H, -0.01 * H).rotation.x = -0.25; mesh(new THREE.CylinderGeometry(0.05 * H, 0.058 * H, 0.048 * H, 18), hm, P.head, 0, 0.074 * H, -0.016 * H).rotation.x = -0.25; }          // 毡帽（马洛里）
      if (o.scarf != null) mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 6, 14), gm || mk(o.scarf, 0.9), P.spine, 0, 0.31 * H, 0.004 * H).rotation.x = Math.PI / 2;
      if (o.pack != null) mesh(new THREE.BoxGeometry(0.11 * H, 0.15 * H, 0.06 * H), gm || mk(o.pack, 0.85), P.spine, 0, 0.18 * H, -0.08 * H);          // 背包（氧气瓶）
      if (o.axe) { const am = gm || mk(0x8b8f95, 0.45, { metalness: 0.4 }), j = joint(P.hand[0], 0, -0.01 * H, 0); mesh(new THREE.CylinderGeometry(0.006 * H, 0.006 * H, 0.32 * H, 5), mk(0x5a4632, 0.8), j, 0, -0.08 * H, 0); mesh(new THREE.BoxGeometry(0.1 * H, 0.012 * H, 0.016 * H), am, j, 0, 0.075 * H, 0); }          // 冰镐
      if (!ghost) for (const m of mats) m.userData.inkFg = true; else { P.root.traverse((m) => { m.userData.noOutline = true; m.raycast = () => {}; }); P.gm = gm; }
      P.pz = {}; P.pk = {}; P.lookY = 0; P.lookTo = 0; P.baseY = 0;
      P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); return P;
    };
    // ── 动起来：沿一串点走（点是 [x, z] 就踩在地上，是 V3 就照它的高度），到了转向；steps：一段一段地上
    const qGo = (F, pts, dur, d = 0, o = {}) => {
      const P0 = F.root.position.clone(); P0.y = F.baseY ?? 0; const P = [P0, ...pts.map((q) => (q.isVector3 ? q.clone() : qV(q[0], -999, q[1])))], cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z, P[i].y > -900 && P[i - 1].y > -900 ? P[i].y - P[i - 1].y : 0));
      F.root.visible = true; F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, pose: o.pose ?? { walk: 1 }, ...o }; F.onLiu = false; if (!SX.movers.includes(F)) SX.movers.push(F);
    };
    const qTurn = (F, yaw) => { F.qYaw = yaw; };
    const qFace = (F, x, z) => { F.qYaw = Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const qIn = (F, d = 0) => { F.root.visible = true; F.root.scale.setScalar(0.001); F.qPop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const qOut = (F, d = 0, dur = 0.4) => { if (!F.root.visible) { F.qPop = null; return; } F.qPop = { t: -d / dur, out: true, dur }; F.mv = null; F.onLiu = false; SX.pops.add(F); };
    const qPut = (F, p, yaw, d = 0) => { const y = p.isVector3 ? p.y : qGround(p[0], p[1]); F.root.position.set(p.isVector3 ? p.x : p[0], y, p.isVector3 ? p.z : p[1]); F.baseY = y; F.mv = null; F.onLiu = false; if (yaw != null) { F.root.rotation.y = yaw; F.qYaw = null; } if (!F.root.visible || F.qPop?.out) qIn(F, d); };
    const qShown = (F) => F.root.visible && !F.qPop?.out;
    const YAW_L = -Math.PI / 2, YAW_R = Math.PI / 2, YAW_W = Math.PI;          // 朝左、朝右、面朝岩壁（背对我们）
    // ── 路线：从北山脊脚下沿山脊上到东北山脊，再沿东北山脊过第二台阶到峰顶
    const qRoute = () => { const pts = []; for (let i = 0; i <= 40; i++) { const a = 0.2 - (i / 40) * 0.2, x = O4[0] + U4[0] * a, z = O4[1] + U4[1] * a; pts.push(qV(x, 0, z)); } for (let i = 1; i <= 40; i++) { const a = 0.15 - (i / 40) * 0.15, x = MS.x + U1[0] * a, z = MS.z + U1[1] * a; pts.push(qV(x, 0, z)); } for (const p of pts) { let y = 0; for (const [dx, dz] of [[0, 0], [0.004, 0], [-0.004, 0], [0, 0.004], [0, -0.004]]) y = Math.max(y, qMtnY(p.x + dx, p.z + dz)); p.y = y + 0.004; } return pts; };          // 贴着山脊，取周围最高的点再抬一点，管子不钻进山里
    const qRouteAt = (f) => { const R = SX.rt, C = SX.rtCum, L = C[C.length - 1], d = clamp01(f) * L; let j = 1; while (j < C.length - 1 && C[j] < d) j++; const k = clamp01((d - C[j - 1]) / Math.max(1e-6, C[j] - C[j - 1])); return R[j - 1].clone().lerp(R[j], k); };
    const qRouteSeg = (f0, f1, n = 10) => Array.from({ length: n }, (_, i) => qRouteAt(f0 + ((f1 - f0) * (i + 1)) / n));
    const F_ATT = 0.86, F_STEP = 0.905;          // 以前的尝试断在哪里（第二台阶下面一点）；第二台阶在路线上的位置
    const STEPP = () => qV(MS.x + U1[0] * 0.067, STEPY + 0.004, MS.z + U1[1] * 0.067);
    const qTube = (pts, r, mat) => { const c = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.3), ge = new THREE.BufferGeometry().copy(new THREE.TubeGeometry(c, pts.length * 3, r, 6, false)), m = new THREE.Mesh(ge, mat); m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.userData.n = ge.index.count; return m; };          // 路线贴在山脊上（qa 按包围盒查管子，整条路都在山的包围盒里会误报，所以存成普通几何体）
    // ── 道具
    const qThermo = () => { const g = new THREE.Group(), bd = qInk(M(0xeeeae2, 0.7)), red = qInk(M(0xd02a2f, 0.45, { emissive: 0x3a0606 })), dk = qInk(M(0x2a2826, 0.6)); SX.thermMats = [bd, red, dk];
      mesh(new THREE.BoxGeometry(0.024, 0.11, 0.006), bd, g, 0, 0.055, 0); mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.03, 4), dk, g, 0, -0.01, 0);
      for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(i % 4 === 0 ? 0.01 : 0.006, 0.0012, 0.002), dk, g, 0.0065, 0.024 + i * 0.009, 0.0035);
      mesh(new THREE.SphereGeometry(0.0062, 12, 8), red, g, -0.002, 0.014, 0.004); SX.merc = joint(g, -0.002, 0.016, 0.004); mesh(new THREE.BoxGeometry(0.0034, 1, 0.003), red, SX.merc, 0, 0.5, 0); return g; };
    const qFlag = () => { const g = new THREE.Group(), pole = qInk(M(0x8f8a84, 0.5)), cl = qInk(M(0xd8262c, 0.6, { emissive: 0x3a0505, side: THREE.DoubleSide })), st = qInk(M(0xf2c230, 0.5, { emissive: 0x3a2a00, side: THREE.DoubleSide }));
      SX.flagMats = [pole, cl, st]; mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.04, 5), pole, g, 0, 0.02, 0);
      const ge = new THREE.PlaneGeometry(0.026, 0.017, 8, 1); ge.translate(0.013, 0, 0); SX.cloth = mesh(ge, cl, g, 0, 0.0315, 0); SX.cloth.userData.x0 = Float32Array.from(ge.attributes.position.array);
      const s = mesh(new THREE.CircleGeometry(0.0028, 5), st, SX.cloth, 0.005, 0.004, 0.0006); s.rotation.z = Math.PI / 2; return g; };
    const qTripod = (gnss) => { const g = new THREE.Group(), red = qInk(M(0xc9262c, 0.5, { emissive: 0x2a0404 })), wh = qInk(M(0xeeeeee, 0.6)); const mats = [red, wh];
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, j = joint(g, 0, 0.026, 0); j.rotation.set(Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35); mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.03, 4), red, j, 0, -0.013, 0); }
      mesh(new THREE.CylinderGeometry(0.001, 0.001, 0.03, 4), red, g, 0, 0.036, 0); mesh(new THREE.BoxGeometry(0.012, 0.008, 0.002), red, g, 0, 0.05, 0);
      if (gnss) mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 12), wh, g, 0, 0.056, 0); g.userData.mats = mats; return g; };
    const qLadder = () => { const g = new THREE.Group(), al = qInk(M(0xc8ccd1, 0.38, { metalness: 0.35 })), L = 0.17; SX.ladderMats = [al];
      for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.0018, 0.0018, L, 6), al, g, s * 0.012, L / 2, 0);
      for (let i = 1; i < 10; i++) mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.024, 5), al, g, 0, (i / 10) * L, 0).rotation.z = Math.PI / 2; g.userData.L = L; return g; };
    const qBird = () => { const g = new THREE.Group(), m = qInk(M(0x2e2c2c, 0.7)); mesh(new THREE.SphereGeometry(0.004, 8, 6), m, g).scale.set(1, 0.8, 2); g.wings = []; for (const s of [-1, 1]) { const j = joint(g, s * 0.002, 0, 0); mesh(new THREE.BoxGeometry(0.014, 0.0012, 0.006), m, j, s * 0.007, 0, 0); g.wings.push({ j, s }); } g.visible = false; TH.add(g); return g; };
    const qBar = (h) => { const g = new THREE.Group(), m = qInk(M(0x2c2a30, 0.6, { emissive: 0x000000 })); mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6), m, g, 0, 0.5, 0); g.h = h; g.mat = m; g.scale.y = 0.001; g.visible = false; TH.add(g); return g; };
    const qTick = (x0, x1, y, z) => { const g = new THREE.Group(), m = qInk(M(0x2c2a30, 0.6)), t = mesh(new THREE.CylinderGeometry(0.0018, 0.0018, x1 - x0, 5), m, g, (x0 + x1) / 2, y, z); t.rotation.z = Math.PI / 2; g.visible = false; TH.add(g); return g; };          // 竖线顶上一道短横线，指向山
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), DIR.play);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), DIR.play); };          // 只取一次景；五段同一个取景，镜头不自己动
    const buildMore = () => {
      frameBox('stage', 0.0, 0.27, -0.05, 0.88, 0.56, 0.6, TH); frameBox('stageC', 0.0, 0.27, 0.05, 0.88, 0.56, 0.8, TH);
      const CH = ACT.chopin.mats, BA = ACT.bal.mats, FO = ACT.folk.mats, pc = (SX.pc = {});
      pc.plat = piece(qPlateau(), PLC.x, PLC.z, false);
      pc.peaks = piece(qRange(), 0, 0, false);
      pc.mtn = piece(qMountain(), 0, 0, false);
      pc.crag = piece(qCrag(), CX, CZ, false); pc.crag.g.position.y = PLH; FO.push(...SX.cragMats);
      SX.rt = qRoute(); SX.rtCum = [0]; for (let i = 1; i < SX.rt.length; i++) SX.rtCum.push(SX.rtCum[i - 1] + SX.rt[i].distanceTo(SX.rt[i - 1]));
      SX.wayMat = qInk(M(0x2c2a30, 0.6, { emissive: 0x000000 })); SX.way = qTube(SX.rt, 0.0024, SX.wayMat); SX.way.visible = false; TH.add(SX.way);
      SX.dot = mesh(new THREE.SphereGeometry(0.0062, 12, 8), qInk(M(0xd02a2f, 0.45, { emissive: 0x4a0808 })), TH); SX.dot.position.copy(STEPP()); SX.dot.visible = false; FO.push(SX.dot.material);
      // 云（the sky）、碰到的那一圈涟漪
      SX.deckMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0, depthWrite: false, emissive: 0xb8c2cc, emissiveIntensity: 0.6 }); SX.deck = new THREE.Group(); [[-0.012, 0.6, 0.004, 0.026], [-0.05, 0.603, -0.01, 0.022], [0.026, 0.605, -0.006, 0.024], [-0.03, 0.612, 0.02, 0.018], [0.01, 0.614, 0.024, 0.02], [0.05, 0.598, 0.012, 0.016]].forEach(([dx, y, dz, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), SX.deckMat); m.position.set(MS.x + dx, y, MS.z + dz); m.scale.set(1.5, 0.6, 1.1); SX.deck.add(m); }); qOff(SX.deck); SX.deck.visible = false; TH.add(SX.deck);          // 峰顶上方的几团云：the sky

      // 一圈灰云：压在登山者和峰顶之间（the terrible conditions）
      SX.belt = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0x80878f, roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.03 + (i % 3) * 0.008, 1), bm); m.position.set(MS.x + Math.cos(a) * 0.17, 0.375 + 0.012 * Math.sin(i * 1.7), MS.z + Math.sin(a) * 0.13 + 0.03); m.scale.set(1.6, 0.55, 1.1); qOff(m); SX.belt.add(m); }
      SX.beltMat = bm; SX.belt.visible = false; TH.add(SX.belt);
      SX.therm = qThermo(); SX.therm.position.set(0.17, 0, 0.06); SX.therm.visible = false; TH.add(SX.therm); CH.push(...SX.thermMats);
      // 空气：越往上越稀
      SX.air = new THREE.Group(); const amat = new THREE.MeshStandardMaterial({ color: 0xdfe8f2, roughness: 1, emissive: 0x6d7a88, emissiveIntensity: 0.4 });
      for (let i = 0; i < 54; i++) { const u = (i * 0.618034) % 1, v = (i * 0.381966 + 0.13) % 1, w = (i * 0.7548777) % 1, y = 0.17 + 0.34 * Math.pow(u, 2.4); if (y > 0.36 && i % 3) continue; const m = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 6, 4), amat); m.position.set(-0.16 + v * 0.36, y, MS.z + 0.08 + w * 0.16); m.userData.y0 = y; m.userData.ph = i; qOff(m); SX.air.add(m); }
      SX.air.visible = false; TH.add(SX.air);
      // 悬崖：北壁上几块黑色的陡岩
      SX.cliffs = new THREE.Group(); const cm = qInk(M(0x34312f, 0.95, { flatShading: true })); SX.cliffMats = [cm];
      for (const [x, z, w, h] of [[0.07, -0.05, 0.05, 0.036], [-0.01, -0.035, 0.04, 0.03], [0.13, -0.085, 0.04, 0.03], [0.03, -0.085, 0.035, 0.028]]) { const y = qMtnY(x, z), j = joint(SX.cliffs, x, y, z + 0.004); j.rotation.x = -0.75; const b = mesh(new THREE.BoxGeometry(w, h, 0.01), cm, j, 0, h / 2, 0); b.rotation.z = (x * 31) % 0.3; }
      SX.cliffs.visible = false; TH.add(SX.cliffs); FO.push(cm);
      // 峰顶的天气：几团云绕着峰顶飞、雪片
      SX.wx = new THREE.Group(); const wm = new THREE.MeshStandardMaterial({ color: 0xb4bbc3, roughness: 1, transparent: true, opacity: 0.85, depthWrite: false });
      for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022 + (i % 3) * 0.006, 1), wm); m.userData.i = i; qOff(m); SX.wx.add(m); }
      SX.wx.visible = false; TH.add(SX.wx);
      SX.birds = [0, 1, 2].map(() => qBird());
      SX.barA = qBar(STEPY); SX.barA.position.set(BARX[0], 0, BARZ); SX.barB = qBar(MS.y); SX.barB.position.set(BARX[1], 0, BARZ);
      SX.leadA = qTick(BARX[0] - 0.026, BARX[0], STEPY, BARZ); SX.leadB = qTick(BARX[1] - 0.026, BARX[1], MS.y, BARZ);
      SX.sea = new THREE.Group(); { const sm = qInk(M(0x2c2a30, 0.6)); for (const x of BARX) mesh(new THREE.BoxGeometry(0.014, 0.0016, 0.006), sm, SX.sea, x, 0.001, BARZ); } TH.add(SX.sea); SX.sea.visible = false;          // 竖线脚下贴着书页（海平面）的一小道
      SX.flag = qFlag(); SX.flag.position.set(MS.x + 0.003, MS.y - 0.002, MS.z + 0.004); SX.flag.visible = false; TH.add(SX.flag); CH.push(...SX.flagMats);
      SX.tri75 = qTripod(false); SX.tri75.position.set(MS.x - 0.004, MS.y - 0.004, MS.z + 0.002); SX.tri75.visible = false; TH.add(SX.tri75); CH.push(...SX.tri75.userData.mats);
      SX.tri20 = qTripod(true); SX.tri20.position.set(MS.x + 0.002, MS.y - 0.004, MS.z + 0.004); SX.tri20.visible = false; TH.add(SX.tri20); CH.push(...SX.tri20.userData.mats);
      SX.ladder = qLadder(); SX.ladder.visible = false; SX.qCarry = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)); TH.add(SX.ladder); CH.push(...SX.ladderMats);
      // 星星（夜里）、峰顶的阳光
      { const st = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#fff6dc'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, r = k % 2 ? 5 : 30; x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } x.closePath(); x.fill(); });
        SX.stars = new THREE.Group(); SX.stars.visible = false; TH.add(SX.stars);
        for (let i = 0; i < 28; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); sp.position.set(((i * 0.618) % 1) * 0.88 - 0.44, 0.5 + ((i * 0.3819) % 1) * 0.16, -0.34 - ((i * 0.7548) % 1) * 0.04); sp.scale.setScalar(0.007 + (i % 3) * 0.004); sp.userData.tw = i * 1.7; qOff(sp); SX.stars.add(sp); } }
      SX.sun = glowHalo(0.09, 0xffd59a, 0); SX.sun.position.set(MS.x, MS.y + 0.01, MS.z + 0.01); SX.sun.visible = false; TH.add(SX.sun);
      // 人
      SX.liu = qMan(0.086, { hat: 'fur', big: true, pack: 0x4a4e54 });          // 刘连满：高大（当过消防员），皮帽
      SX.wang = qMan(0.08, { hat: 'cap', hatC: 0x3a3c40, goggle: true, axe: true, pack: 0x4a4e54 });          // 王富洲：领队，护目镜、冰镐
      SX.qu = qMan(0.078, { hat: 'cap', hatC: 0x7d8186 });          // 屈银华：浅色毛线帽
      SX.gongbu = qMan(0.08, { hat: 'fur', hatC: 0x4a3a2a, skin: 0xb98a62, pack: 0x4a4e54 });          // 贡布（藏族）：深色皮帽
      SX.team = [SX.liu, SX.wang, SX.qu, SX.gongbu];
      SX.ghost = qMan(0.086, { ghost: true, hat: 'fur', big: true });          // 刘连满当年蹲着的轮廓（1975 年那一段）
      SX.carry = [qMan(0.08, { suit: 0x2f4a48, hat: 'cap', hatC: 0x3d4145 }), qMan(0.08, { suit: 0x4a4436, hat: 'fur', hatC: 0x5a4632, skin: 0xb98a62 })];          // 1975 年扛梯子上来的队员
      SX.stream = [0x384a6a, 0x5d5338, 0x43474f, 0x6a4a3a, 0x3a5a52].map((c, i) => qMan(0.079, { suit: c, hat: 'cap', hatC: [0x2e3034, 0x7a7e84, 0x3a3c40, 0x60646a, 0x2e3034][i], goggle: i % 2 === 0, pack: 0x55595e }));          // 后来一个接一个用这架梯子的登山者
      SX.mallory = qMan(0.085, { suit: 0x7a6a52, pants: 0x6a604e, puttee: 0x5a5246, felt: true, scarf: 0xb8ab8c, thin: true, skin: 0xe6c3a2, hair: 0x5a3e2a });          // 马洛里：1920 年代的粗呢外套、绑腿、毡帽
      SX.you = qMan(0.09, { ghost: true, ghostC: 0x5d7896, thin: true });          // 想象中站在峰顶的“你”
      SX.tiny = [0x2f3a4c, 0x3a4a5c, 0x2f3a4c, 0x4a4436, 0x384a6a, 0x5d5338, 0x43474f, 0x3a5a52].map((c) => qMan(0.024, { suit: c, hat: 'cap', hatC: 0x2e3034, thin: true }));          // 大山上的小人
      SX.all = [...SX.team, SX.ghost, ...SX.carry, ...SX.stream, SX.mallory, SX.you, ...SX.tiny];
      for (const F of SX.all) { if (F !== SX.ghost && F !== SX.you) BA.push(...F.mats); setFace(F, 'neutral'); }
    };
    const ensurePaper = () => {};
    const qKeepK = (R) => { for (const k in R) if (!(/K$/.test(k) && typeof SX[k] === 'number')) SX[k] = R[k]; };          // 目标值回到起点；正在显示的（…K）不硬清零，跟着目标慢慢退，换段时不闪
    const qReset = () => {          // 这一课自己的动画状态回到起点
      qKeepK({ wayK: 0, wayTo: 0, wayRedK: 0, wayRedTo: 0, wayOpK: 1, dotK: 0, dotTo: 0, mdK: 0, mdTo: 0, cdK: 0, cdTo: 0, plumeK: 0, plumeTo: 0, deckK: 0, deckTo: 0, ripT: -1, youK: 0, youTo: 0,
        beltK: 0, beltTo: 0, thermK: 0, thermTo: 0, mercK: 0.75, mercTo: 0.75, airK: 0, airTo: 0, cliffK: 0, cliffTo: 0, wxT: -1, birdT: -1, barAK: 0, barATo: 0, barBK: 0, barBTo: 0, leadAK: 0, leadATo: 0, leadBK: 0, leadBTo: 0, seaTo: 0,
        flagK: 0, flagTo: 0, flagW: 1, tri75K: 0, tri75To: 0, tri20K: 0, tri20To: 0, ghostK: 0, ghostTo: 0, lad: null, ladK: 0, ladTo: 0, strT: -1, sunK: 0, sunTo: 0, attT: -1, ropeOn: false, pitonOn: false, ladT: 0, ladClank: false, ladFrom: null });
      SX.rope.visible = false; SX.piton.visible = false; for (const b of SX.birds) b.visible = false;
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(1); F.qPop = null; F.mv = null; F.qYaw = null; F.walking = false; F.ride = null; F.onLiu = false; F.pz = {}; F.pk = {}; F.lookY = F.lookTo = 0; F.baseY = 0; F.pointT = null; F.rate = 6; setFace(F, 'neutral'); }
      SX.pops.clear(); SX.movers.length = 0; qReset();
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    const KEEP = { p1: [], p2: ['plat', 'peaks', 'mtn', 'crag'], p3: ['plat', 'peaks', 'mtn', 'crag'], p4: ['plat', 'peaks', 'mtn', 'crag'], p5: ['plat', 'peaks', 'mtn', 'crag'] };          // 高原、群峰、珠峰一直在；岩壁从第 3 段留到第 4 段
    const sceneTo = (key) => {          // 换段：大山不动，用不着的依次沉回去、淡掉，人一个个退场
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      PIECES.forEach((P, i) => { if (!keep.has(P) && P.to > 0) sink(P, (i % 5) * 0.06); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      const stay = key === 'p3' ? new Set(SX.team) : new Set();          // 第 2 段末尾的四个队员接着走进第 3 段
      { let n = 0; for (const F of [...OBJ.all, OBJ.altA, OBJ.altB, ...SX.all]) { if (stay.has(F)) continue; if (F.root.visible) qOut(F, Math.min(0.5, 0.08 * n++)); else qOut(F); } }
      Object.assign(SX, { deckTo: 0, youTo: 0, beltTo: 0, thermTo: 0, airTo: 0, cliffTo: 0, flagTo: 0, ghostTo: 0, barATo: 0, barBTo: 0, leadATo: 0, leadBTo: 0, seaTo: 0, sunTo: 0, tri75To: 0, tri20To: 0, strT: -1, wxT: -1, birdT: -1, ladTo: 0, attT: -1 });
      if (key !== 'p4') SX.dotTo = 0;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const qFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn()));
    const look = (key, fn, o = {}) => { SP.follow = qFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 1.1 * (o.I ?? 0.8); };          // 一束光照着这一刻的主角
    const qTop = (F, dy = 0.02) => toTH(F.root, 0, F.H + dy, 0);
    const qMid = (F) => toTH(F.root, 0, F.H * 0.6, 0);
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const qStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const qBase = (o = {}) => { rise(SX.pc.plat, 0); rise(SX.pc.peaks, 0); rise(SX.pc.mtn, 0); rise(SX.pc.crag, 0); SX.plumeTo = o.plume ?? 1; };          // 第 2 段起每段开头：高原、群峰、珠峰都在
    // 大山上的小人沿路线站好、上去
    const qTinyAt = (F, f, d = 0, yaw) => { const p = qRouteAt(f); qPut(F, p, yaw ?? Math.atan2(qRouteAt(f + 0.02).x - p.x, qRouteAt(f + 0.02).z - p.z), d); F.rf = f; poseSet(F, {}); };
    const qTinyGo = (F, f1, dur, d = 0, o = {}) => { const f0 = F.rf ?? 0; F.rf = f1; qGo(F, qRouteSeg(f0, f1, 14), dur, d, { pose: { slope: 1 }, ...o }); };
    const SUMMIT3 = [[-0.012, 0.004], [0.008, 0.008], [0.0, -0.01]];
    const qSummitAt = (F, i, d = 0) => { const [dx, dz] = SUMMIT3[i], x = MS.x + dx, z = MS.z + dz; qPut(F, qV(x, qMtnY(x, z), z), Math.atan2(-dx, 1), d); poseSet(F, {}); };
    // 岩壁上的位置
    const CR = (sd, f, top) => qV(CX + sd, top ? TY : LY, CZ + f);          // 岩壁上的位置：sd 横着、f 往前（墙在 f = 0）
    const LIU0 = CR(CX0, 0.028), TEAM0 = [[0.0, 0.16], [0.07, 0.17], [0.14, 0.16], [0.21, 0.17]];
    const LEDGE = [LIU0, CR(0.05, 0.075), CR(0.022, 0.062), CR(-0.055, 0.085)];          // 刘、王、屈、贡布在下面台子上的位置
    const TOPP = [CR(-0.04, -0.045, true), CR(0.045, -0.035, true), CR(0.005, -0.028, true), CR(-0.065, -0.025, true)];
    const qClimbWall = (F, sd, i, dur, d) => { qGo(F, [qV(CX + sd, LY, CZ + 0.026), qV(CX + sd, TY - 0.004, CZ + 0.012)], dur, d, { pose: { climb: 1, pull: 0.4 }, steps: 4, yaw: YAW_W, then: (G2) => qGo(G2, [TOPP[i]], 0.45, 0, { face: [CX, CZ + 1] }) }); };
    const PX = {
      p1: {
        anchors: { bal: (t) => (/sky/.test(t || '') ? qTop(SX.you, 0.03) : qTop(SX.tiny[0], 0.03)), chopin: (t) => (/wonders/.test(t || '') ? qV(MS.x, MS.y + 0.06, MS.z) : toTH(SX.therm, 0, 0.13, 0)), folk: () => qV(MS.x - 0.06, MS.y + 0.05, MS.z) },
        amb: { wind: 0.35 },
        beats: [
          { at: 0, run: () => { qStart(); qReset(); mood('day'); rise(SX.pc.plat, 0); rise(SX.pc.peaks, 0.35); rise(SX.pc.crag, 0.7); look('chopin', () => qV(MS.x, 0.3, MS.z), { ang: 0.6, I: 0.5 }); } },          // To most people（第二台阶这段山脊也一起长出来：全课就是这一个地方）：高原从书页隆起，群峰长出来
          { at: 3, run: () => { rise(SX.pc.mtn, 0.1); } },          // Mount Qomolangma：珠峰最后升起来，比所有的山都高
          { at: 6, run: () => { SX.plumeTo = 1; } },          // one of the greatest wonders：峰顶拖出雪旗
          { at: 20, run: () => { const F = SX.you; qSummitAt(F, 0); F.root.rotation.y = 0.3; poseSet(F, {}); SX.youTo = 1; } },          // you：峰顶站着一个想象中的人（半透明）
          { at: 22, run: () => { poseSet(SX.you, { up: 1 }); SX.deckTo = 1; } },          // will feel like：他抬头，云压下来
          { at: 26, run: () => { poseSet(SX.you, { up: 1, touch: 1 }); } },          // able to：伸手
          { at: 28, run: () => { poseSet(SX.you, { up: 1, reach: 1 }); } },          // touch the sky：手伸进云里
          { at: 31, run: () => { SX.youTo = 0; SX.deckTo = 0; } },          // But：想象散掉
          { at: 32, run: () => { [0.012, 0.03, 0.055, 0.075, 0.095].forEach((dx, i) => { const F = SX.tiny[i], x = -0.04 + dx * 1.6, z = 0.135 + (i % 2) * 0.02; qPut(F, [x, z], Math.atan2(-0.06 - x, -0.2), 0.08 * i); poseSet(F, { up: 0.6 }); }); look('bal', () => qV(0.02, 0.2, 0.14), { ang: 0.3, I: 0.8 }); } },          // only：山脚五个登山者
          { at: 34, run: () => { for (const i of [0, 1]) { const F = SX.tiny[i]; F.rf = 0; qGo(F, [qRouteAt(0)], 0.5, 0.15 * i, { then: (G2) => qTinyGo(G2, 0.3 - 0.04 * i, 2.6, 0) }); } for (const i of [2, 3, 4]) poseSet(SX.tiny[i], { up: 1 }); } },          // the best climbers：只有两个往前走，上了山
          { at: 43, run: () => { SX.wxT = 0; ping('gust', 0.5); look('chopin', () => qV(MS.x, 0.38, MS.z), { ang: 0.5, I: 0.7 }); } },          // only if they survive the terrible conditions first：一圈灰云压在他们和峰顶之间
          { at: 53, run: () => { const p = CR(0.085, 0.09); SX.therm.position.set(p.x, p.y - 0.004, p.z); SX.thermTo = 1; SX.mercTo = 0.75; look('chopin', () => toTH(SX.therm, 0, 0.06, 0), { ang: 0.25, I: 0.9 }); } },          // temperatures：雪里插着一支温度计
          { at: 55, run: () => { SX.mercTo = 0.08; } },
          { at: 59, run: () => { [[-0.035, 0.07], [0.03, 0.082]].forEach(([sd, f], i) => { const F = SX.stream[i]; qPut(F, CR(sd, f), Math.PI - 0.5 + i * 0.3, 0.12 * i); poseSet(F, { hug: 1, bow: 0.3 }); }); look('bal', () => qV(CX, LY + 0.06, CZ + 0.07), { ang: 0.3, I: 0.9 }); } },          // Climbers：第二台阶下面的台子上两个登山者，冻得抱紧胳膊          // can fall to –30 degrees：红柱子一路降下去；他们抱紧胳膊
          { at: 64, run: () => { SX.airTo = 1; poseSet(SX.stream[0], { pant: 1 }); poseSet(SX.stream[1], { hug: 1, bow: 0.3 }); } },          // thin air：越往上空气越稀；他们弯腰喘气
          { at: 66, run: () => { for (const i of [0, 1]) poseSet(SX.stream[i], { up: 1 }); look('folk', () => qV(CX, TY - 0.02, CZ), { ang: 0.35, I: 0.9 }); } },          // high cliffs：两人仰头看面前的岩壁          // high cliffs：北壁上的陡岩挺出来
          { at: 69, run: () => { SX.wxT = 0; ping('gust', 0.5); for (const i of [0, 1]) poseSet(SX.stream[i], { brace: 1 }); } },          // changeable weather：峰顶几秒里起云、下雪、又散开
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}],
      },
      p2: {
        anchors: { folk: () => qRouteAt(0.55).add(qV(0.03, 0.04, 0.02)), chopin: () => qV(MS.x + 0.08, 0.42, MS.z + 0.1), bal: () => qTop(SX.wang, 0.04) },
        amb: { wind: 0.3 },
        beats: [
          { at: 0, run: () => { qStart(); qReset(); mood('day'); qBase(); SX.wayRedTo = 0; look('folk', () => qRouteAt(0.5), { ang: 0.5, I: 0.6 }); } },          // Before 1960
          { at: 2, run: () => { SX.attT = 0; } },          // no one … reach the top：路线沿北坡画上去，断在第二台阶下面，淡掉；再画一次，又断在同一处
          { at: 12, run: () => { look('chopin', () => qV(MS.x, 0.35, MS.z + 0.08), { ang: 0.5, I: 0.7 }); } },          // from the northern side：朝着我们这面就是北坡
          { at: 16, run: () => { SX.attT = -1; SX.wayTo = F_ATT; SX.wayOpK = 1; [0, 1, 2].forEach((i) => { const F = SX.tiny[i], x = -0.02 + i * 0.03, z = 0.13 + (i % 2) * 0.015; qPut(F, [x, z], Math.atan2(-0.06 - x, -0.2), 0.08 * i); poseSet(F, { up: 0.7 }); }); } },          // Mountain climbers：山脚几个登山者，路线留在山上
          { at: 19, run: () => { const F = SX.tiny[1]; F.pointT = qRouteAt(0.5); poseSet(F, { point: 1, up: 0.6 }); } },          // even called that way：一个人指着那条路
          { at: 22, run: () => { SX.wayRedTo = 1; look('folk', () => qRouteAt(0.6), { ang: 0.4, I: 0.85 }); } },          // the “Death Road”：路变成红色
          { at: 26, run: () => { SX.team.forEach((F, i) => { qPut(F, TEAM0[i], Math.PI + 0.25 - i * 0.12, 0.12 * i); poseSet(F, {}); setFace(F, 'neutral'); }); look('bal', () => qV(0.1, 0.06, 0.17), { ang: 0.3, I: 0.85 }); } },          // a Chinese climbing team：前面走来四个中国登山队员（背对我们，望着山）
          { at: 31, run: () => { SX.team.forEach((F) => { poseSet(F, { up: 0.8, lean: 0.3 }); qFace(F, MS.x, MS.z); exprTo(F, 'focus'); }); } },          // was determined：他们抬头看山，身子往前倾，侧过来的脸绷着
          { at: 33, run: () => { SX.team.forEach((F, i) => { const p = TEAM0[i]; qGo(F, [[p[0] - 0.02, p[1] - 0.035]], 0.8, 0.08 * i, { face: [MS.x, MS.z] }); }); } },          // to make the climb：一起迈出一步
        ],
        tableau: [() => {}, () => {}],
      },
      p3: {
        anchors: { folk: (t) => (/8,600/.test(t || '') ? qV(BARX[0], STEPY + 0.03, BARZ) : qV(CX - 0.05, TY + 0.08, CZ - 0.03)), bal: (t) => (/birds/.test(t || '') ? qV(0.24, 0.47, 0.02) : qTop(SX.qu, 0.03)), chopin: () => qV(MS.x + 0.02, MS.y + 0.07, MS.z) },
        amb: { wind: 0.3 },
        beats: [
          { at: 0, run: () => { qStart(); qReset(); mood('day'); qBase(); SX.wayTo = F_ATT; SX.wayRedTo = 0; SX.team.forEach((F, i) => { if (!qShown(F)) { const p = TEAM0[i]; qPut(F, [p[0] - 0.02, p[1] - 0.035], Math.PI, 0.1 * i); } poseSet(F, {}); }); look('bal', () => qV(0.1, 0.08, 0.15), { ang: 0.3, I: 0.8 }); } },          // On 24 May 1960：四个队员
          { at: 5, run: () => { rise(SX.pc.crag, 0); SX.mdTo = 0; look('bal', () => qMid(SX.liu), { ang: 0.2, I: 0.9 }); } },          // climbers Liu Lianman …：左前方隆起一块放大的岩壁，大山淡下去
          { at: 9, run: () => { const T = SX.team; T.forEach((F, i) => { qGo(F, [[0.0 - 0.02 * i, CZ + 0.085], [LEDGE[i].x, LEDGE[i].z]], 1.6, 0.12 * i, { face: i === 0 ? [LIU0.x, CZ - 1] : [CX, CZ] }); }); } },          // 四人一个跟一个走上岩壁下面的台子
          { at: 13, run: () => { look('folk', () => qV(CX, LY + 0.08, CZ), { ang: 0.35, I: 0.9 }); } },          // arrived at the Second Step：山脊上第二台阶的位置亮一个红点，和岩壁对上
          { at: 19, run: () => { } },          // It was 8,600 metres：从书页量上去一根竖线
          { at: 21, run: () => { look('folk', () => qV(BARX[0], 0.3, BARZ), { ang: 0.5, I: 0.7 }); } },          // above sea level：竖线顶上一条虚线连到红点
          { at: 32, run: () => { SX.birdT = 0; } },          // even birds could not reach it：鸟飞到这条线下面就扑腾着落回去
          { at: 38, run: () => { const F = SX.liu; qPut(F, LIU0, YAW_W); F.rate = 4; poseSet(F, { crouch: 1 }); look('bal', () => qMid(F), { ang: 0.2, I: 1 }); } },          // Liu：刘连满面朝岩壁蹲下
          { at: 39, run: () => { SX.liu.lookTo = -0.9; } },          // allowed his teammates：回头招呼
          { at: 43, run: () => { const F = SX.qu; F.rate = 6; qGo(F, [qV(LIU0.x, LY + 0.53 * SX.liu.H, LIU0.z - 0.003)], 0.6, 0, { pose: { climb: 1 }, yaw: YAW_W, then: (G2) => { G2.onLiu = true; poseSet(G2, { reach: 0.6 }); } }); SX.liu.lookTo = 0; } },          // step on：屈银华踩上他的肩膀
          { at: 45, run: () => { const F = SX.liu; F.rate = 1.6; poseSet(F, { push: 1, lean: 0.25 }); poseSet(SX.qu, { reach: 1 }); } },          // his shoulders：刘连满撑着岩壁慢慢站起来，把他顶上去
          { at: 46, run: () => { poseSet(SX.qu, { hammer: 1, reach: 0.4 }); SX.pitonOn = true; ping('hammer', 0.6); } },          // 屈银华敲进冰锥
          { at: 47, run: () => { const F = SX.qu; F.onLiu = false; SX.ropeOn = true; qGo(F, [qV(LIU0.x, TY + 0.002, CZ - 0.012), TOPP[2]], 0.8, 0, { pose: { climb: 1 }, yaw: YAW_W, then: (G2) => { G2.qYaw = 0; poseSet(G2, { pull: 1 }); } }); const L = SX.liu; L.rate = 6; poseSet(L, {}); qGo(L, [CR(0.06, 0.05)], 0.5, 0.3, { face: [CX, CZ] }); } },          // Bit by bit：他翻上去，放下绳子；刘连满让开
          { at: 49, run: () => { qClimbWall(SX.wang, 0.045, 1, 2.0, 0); } },          // bit：王富洲拉着绳子一段一段上去
          { at: 51, run: () => { qClimbWall(SX.gongbu, -0.05, 3, 2.0, 0); } },          // the climbers：贡布
          { at: 53, run: () => { qClimbWall(SX.liu, CX0, 0, 2.0, 0.1); } },          // themselves：最后刘连满也上去
          { at: 56, run: () => { poseSet(SX.qu, {}); mood('dusk', 0.6); look('folk', () => qV(CX, TY + 0.04, CZ - 0.03), { ang: 0.3, I: 0.9 }); } },          // they made it past the Second Step：四个人都在岩壁上面；天色往晚上走
          { at: 63, run: () => { mood('night', 0.9); SX.ropeOn = false; const L = SX.liu; qGo(L, [[SX.boulder.x + 0.03, SX.boulder.z + 0.012]], 0.6, 0, { face: [SX.boulder.x + 0.1, SX.boulder.z + 1], then: (G2) => { poseSet(G2, { sit: 1, bow: 0.3 }); } }); [SX.wang, SX.qu, SX.gongbu].forEach((F, i) => { poseSet(F, {}); qGo(F, [[CX - 0.03 + 0.03 * i, CZ - 0.11]], 1.2, 0.25 * i, { then: (G2) => qOut(G2, 0, 0.6) }); }); } },          // At 4:20 a.m.：入夜；刘连满在石头边坐下留守，三个人往上走
          { at: 69, run: () => { SX.mdTo = 0; SX.cdTo = 0; SX.wayTo = 1; [0, 1, 2].forEach((i) => { qSummitAt(SX.tiny[i], i, 0.1 * i); poseSet(SX.tiny[i], {}); }); SX.flagTo = 1; SX.flagW = 1; look('chopin', () => qV(MS.x, MS.y, MS.z), { ang: 0.25, I: 1 }); } },          // the Chinese national flag：大山回到主角，峰顶三个人，国旗升起来
          { at: 73, run: () => { SX.flagW = 2.2; poseSet(SX.tiny[1], { cheer: 1 }); } },          // flew：旗子在风里飘
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}, () => {}],
      },
      p4: {
        anchors: { chopin: (t) => (/8,848/.test(t || '') ? qV(BARX[1], MS.y + 0.04, BARZ) : SX.ladder.visible ? toTH(SX.ladder, 0, 0.19, 0) : qV(CX + 0.05, TY + 0.06, CZ)), bal: () => qV(CX + 0.05, TY + 0.08, CZ), folk: () => qV(CX - 0.05, TY + 0.08, CZ - 0.03) },
        amb: { wind: 0.25 },
        beats: [
          { at: 0, run: () => { qStart(); qReset(); mood('dawn', 0.5); qBase(); rise(SX.pc.crag, 0); SX.wayTo = 1; SX.wayRedTo = 0; SX.mdTo = 0; SX.cdTo = 0; look('chopin', () => qV(MS.x, 0.35, MS.z), { ang: 0.5, I: 0.6 }); } },          // In 1975：天亮
          { at: 2, run: () => { [0, 1, 2].forEach((i) => { const F = SX.tiny[3 + i]; qTinyAt(F, 0.46 + 0.035 * i, 0.1 * i); }); } },          // another Chinese team：北坡脚下三个人
          { at: 4, run: () => { mood('day', 0.6); } },
          { at: 5, run: () => { [0, 1, 2].forEach((i) => { const F = SX.tiny[3 + i]; qTinyGo(F, 0.955 + 0.02 * i, 1.8, 0.1 * (2 - i)); }); look('chopin', () => qV(MS.x, MS.y, MS.z), { ang: 0.3, I: 0.9 }); } },          // climbed to the top：沿路线登顶
          { at: 12, run: () => { SX.tri75To = 1; poseSet(SX.tiny[5], { plant: 1 }); } },          // to do research：峰顶立起红色觇标
          { at: 14, run: () => { SX.mdTo = 0; SX.cdTo = 0; const G2 = SX.ghost; qPut(G2, LIU0, YAW_W); G2.pk = { crouch: 1 }; poseSet(G2, { crouch: 1 }); SX.ghostTo = 1; look('folk', () => qV(CX + 0.02, 0.12, CZ), { ang: 0.3, I: 0.9 }); } },          // This time：岩壁成主角，先淡淡显出刘连满当年蹲着的轮廓
          { at: 16, run: () => { SX.carry.forEach((F, i) => { qPut(F, [CX + 0.21 + 0.06 * i, CZ + 0.08], YAW_L, 0.1 * i); poseSet(F, { carry: 1 }); qGo(F, [[CX + 0.035 + 0.06 * i, CZ + 0.08]], 1.1, 0.25, { pose: { walk: 1, carry: 1 }, face: [CX - 1, CZ + 0.08] }); }); SX.lad = 'carry'; SX.ladTo = 1; } },          // they brought a ladder：两个人扛着梯子走上来
          { at: 19, run: () => { SX.lad = 'raise'; SX.ladT = 0; SX.ladClank = false; SX.ladFrom = SX.ladder.position.clone(); } },          // a ladder to the Second Step：梯子立起来，正好靠在他当年蹲的地方，轮廓淡去
          { at: 24, run: () => { SX.carry.forEach((F, i) => { poseSet(F, {}); qGo(F, [[CX + 0.23, CZ + 0.1 + 0.03 * i]], 0.9, 0.1 * i, { then: (G2) => qOut(G2, 0) }); }); SX.strT = 0; look('chopin', () => qV(CX + 0.02, 0.14, CZ), { ang: 0.3, I: 0.9 }); } },          // Until 2007：一个接一个的登山者踩着这架梯子上去
          { at: 33, run: () => { SX.tri75To = 0; } },          // 峰顶那支觇标慢慢被雪埋掉
          { at: 43, run: () => { SX.ladTo = 0; SX.strT = -1; for (const F of SX.stream) if (qShown(F)) qOut(F, 0); SX.ghostTo = 0; SX.mdTo = 0; SX.dotTo = 0; [0, 1, 2].forEach((i) => qOut(SX.tiny[3 + i], 0.05 * i)); look('chopin', () => qV(MS.x, MS.y, MS.z), { ang: 0.3, I: 0.8 }); } },          // In 2020：岩壁沉回去，大山回到主角
          { at: 45, run: () => { [0, 1, 2].forEach((i) => { const F = SX.tiny[i]; qTinyAt(F, 0.84 + 0.03 * i, 0.1 * i); }); } },          // a Chinese research team：峰顶下面三个人
          { at: 49, run: () => { [0, 1, 2].forEach((i) => { const F = SX.tiny[i]; qTinyGo(F, 0.96 + 0.018 * i, 1.0, 0.1 * (2 - i)); }); } },          // went to Qomolangma：走到峰顶
          { at: 53, run: () => { SX.tri20To = 1; poseSet(SX.tiny[2], { plant: 1 }); } },          // to measure：立起觇标，从书页量上去一根竖线
          { at: 55, run: () => { look('chopin', () => qV(BARX[1], 0.3, BARZ), { ang: 0.5, I: 0.7 }); } },          // its height—8,848.86 metres：竖线顶上连到峰顶；8,600 那根也亮出来对照
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}],
      },
      p5: {
        anchors: { bal: (t) => (/there|put/.test(t || '') ? qTop(SX.mallory, 0.04) : /many/.test(t || '') ? qTop(SX.stream[1], 0.03) : qV(MS.x + 0.05, MS.y + 0.05, MS.z)) },
        amb: { wind: 0.45 },
        beats: [
          { at: 0, run: () => { qStart(); qReset(); mood('day'); qBase({ plume: 1.7 }); SX.wayTo = 1; SX.wayRedTo = 0; [0.93, 0.88].forEach((f, i) => qTinyAt(SX.tiny[i], f, 0.06 * i)); [[-0.04, 0.06], [0.01, 0.075], [0.055, 0.065]].forEach(([sd, f], i) => { const F = SX.stream[i]; qPut(F, CR(sd, f), Math.PI - 0.4 + 0.25 * i, 0.1 + 0.1 * i); poseSet(F, { up: 0.5 }); }); look('chopin', () => qV(MS.x, 0.38, MS.z), { ang: 0.5, I: 0.7 }); } },          // Climbing Qomolangma：峰顶下面两个人，第二台阶下面三个人
          { at: 2, run: () => { ping('gust', 0.6); SX.plumeTo = 2.2; for (const F of [SX.tiny[0], SX.tiny[1], ...SX.stream.slice(0, 3)]) poseSet(F, { brace: 1 }); } },          // is dangerous：一阵风，雪旗卷下来，他们顶着风
          { at: 6, run: () => { SX.plumeTo = 1.5; for (const i of [0, 1]) qTinyGo(SX.tiny[i], 0.985 + 0.012 * i, 0.9, 0.1 * i, { then: (G2) => poseSet(G2, { cheer: 1 }) }); } },          // Some climbers reach the top successfully：两个人到顶，举起双臂
          { at: 11, run: () => { SX.stream.slice(0, 3).forEach((F, i) => { qGo(F, [CR(-0.075, 0.07 + 0.01 * i), CR(-0.16, 0.09)], 1.6, 0.25 * i, { pose: { walk: 1, bow: 0.4 }, then: (G2) => qOut(G2, 0) }); }); look('bal', () => qV(CX, LY + 0.05, CZ + 0.07), { ang: 0.3, I: 0.8 }); } },          // but many fail：岩壁下的三个人低着头，一个接一个转身往回走
          { at: 15, run: () => { const F = SX.stream[3]; qPut(F, CR(-0.12, 0.08), YAW_R, 0); qGo(F, [CR(0.01, 0.045)], 1.0, 0, { pose: { walk: 1 }, face: [CX, CZ - 1] }); look('bal', () => qMid(F), { ang: 0.25, I: 0.9 }); } },          // Why do people still：一个人逆着他们走到岩壁下
          { at: 17, run: () => { ping('gust', 0.5); SX.plumeTo = 2.2; qClimbWall(SX.stream[3], 0.01, 2, 2.6, 0.2); } },          // risk their lives to climb：风里他攀上岩壁
          { at: 22, run: () => { SX.plumeTo = 1.5; look('chopin', () => qV(MS.x, MS.y, MS.z), { ang: 0.4, I: 0.9 }); } },          // the highest mountain in the world
          { at: 35, run: () => { const F = SX.stream[3]; F.qYaw = Math.atan2(MS.x - F.root.position.x, MS.z - F.root.position.z); poseSet(F, { up: 1 }); } },          // curiosity and ambition cannot be stopped：他站在台阶顶上，望着峰顶
          { at: 39, run: () => { const F = SX.mallory; qPut(F, [0.07, 0.15], Math.atan2(MS.x - 0.07, MS.z - 0.15) + 0.6); poseSet(F, { up: 0.6 }); setFace(F, 'neutral'); look('bal', () => qMid(F), { ang: 0.25, I: 0.9 }); } },          // as the English explorer George Mallory：山脚出现马洛里
          { at: 45, run: () => { const F = SX.mallory; F.qYaw = 0.25; poseSet(F, { talk: 1 }); exprTo(F, 'smile'); } },          // put it：他转过来说
          { at: 50, run: () => { const F = SX.mallory; F.pointT = qV(MS.x, MS.y, MS.z); F.qYaw = Math.atan2(MS.x - 0.07, MS.z - 0.15) + 0.7; poseSet(F, { point: 1, up: 0.5 }); SX.sunTo = 1; SX.plumeTo = 1; look('chopin', () => qV(MS.x, MS.y, MS.z), { ang: 0.35, I: 1 }); } },          // because it’s there：他指向大山，阳光照亮峰顶
        ],
        tableau: [() => {}, () => {}, () => {}, () => {}, () => {}],
      },
    };
    const qStepE = (k, n) => { const s = k * n, i = Math.floor(s); return i >= n ? 1 : (i + ease(s - i)) / n; };
    const sxUpdate = (t, dt, dtR) => {
      // 人长出来、退场
      for (const F of SX.pops) { const p = F.qPop; if (!p) { SX.pops.delete(F); continue; } p.t += (p.out && p.dur > 0.5 ? dt : dtR) / (p.out ? p.dur || 0.4 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(1); F.qPop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.qPop = null; SX.pops.delete(F); } } }
      // 走、爬
      for (let i = SX.movers.length - 1; i >= 0; i--) { const F = SX.movers[i], w = F.mv; if (!w) { SX.movers.splice(i, 1); continue; }
        w.t += dt / w.dur; if (w.t < 0) continue; const k = clamp01(w.t), u = w.steps ? qStepE(k, w.steps) : ease(k) * 0.3 + k * 0.7, d = u * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++;
        const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])), x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
        const ya = a.y > -900 ? a.y : qGround(a.x, a.z), yb = b.y > -900 ? b.y : qGround(x, z); F.root.position.x = x; F.root.position.z = z; F.baseY = b.y > -900 ? ya + (yb - ya) * f : yb;
        if (k < 1) { const dx = b.x - a.x, dz = b.z - a.z; if (w.yaw != null) { F.root.rotation.y = w.yaw; F.qYaw = null; } else if (dx * dx + dz * dz > 1e-8) { F.root.rotation.y = Math.atan2(dx, dz); F.qYaw = null; } F.pz = { ...w.pose }; }
        if (k >= 1) { F.mv = null; SX.movers.splice(i, 1); F.pz = {}; if (w.face) qFace(F, w.face[0], w.face[1]); if (w.then) w.then(F); } }
      // 屈银华站在刘连满肩上：跟着他一起被顶起来
      { const Q = SX.qu, L = SX.liu; if (Q.onLiu && L.root.visible) { const c = L.pk.crouch || 0; Q.root.position.set(L.root.position.x, 0, L.root.position.z - 0.003); Q.baseY = LY + L.H * (0.81 - 0.29 * c) - 0.004; Q.root.rotation.y = YAW_W; } }
      for (const F of SX.all) { if (F.qYaw != null) { const dd = Math.atan2(Math.sin(F.qYaw - F.root.rotation.y), Math.cos(F.qYaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 5); if (Math.abs(dd) < 0.002) F.qYaw = null; } if (F.root.visible) poseTick(F, t, dt, F.rate || 6); }
      // 大山淡成背景 / 回到主角；峰顶的阳光
      SX.mdK = damp(SX.mdK, SX.mdTo, 2, dt); SX.sunK = damp(SX.sunK, SX.sunTo, 1.2, dt);
      SX.mtnMat.emissive.setRGB(0.36, 0.38, 0.41).multiplyScalar(0.6 * SX.mdK); SX.topMat.emissive.setRGB(0.36 * 0.6 * SX.mdK + 0.42 * SX.sunK, 0.38 * 0.6 * SX.mdK + 0.3 * SX.sunK, 0.41 * 0.6 * SX.mdK + 0.12 * SX.sunK);
      SX.sun.visible = SX.sunK > 0.01; SX.sun.material.opacity = 0.75 * SX.sunK;
      SX.cdK = damp(SX.cdK, SX.cdTo, 2, dt); for (const m of SX.cragMats) m.emissive.setRGB(0.36, 0.38, 0.41).multiplyScalar(0.55 * SX.cdK);
      // 雪旗
      SX.plumeK = damp(SX.plumeK, SX.plumeTo, 1.5, dt); { const on = SX.plumeK > 0.02 && SX.pc.mtn.g.visible; for (const m of SX.plume) { m.visible = on; if (!on) continue; const i = m.userData.i, s = Math.min(1.8, SX.plumeK), L = (0.022 + i * 0.03) * (0.6 + 0.4 * s); m.position.set(MS.x - 0.006 - L, MS.y - 0.003 - i * 0.003 + 0.002 * Math.sin(t * 2 + i), MS.z - 0.003 * i); m.scale.set((0.8 + 0.35 * i) * s * (1 + 0.1 * Math.sin(t * 3 + i * 1.3)), 0.16 + 0.04 * i, 0.22 + 0.05 * i); m.material.opacity = Math.min(0.5, 0.36 * s) * (1 - i * 0.15); } }          // 雪旗：从峰顶向东（画面左边）拖出去的一道细长的雪
      // 路线：画上去（以前的两次尝试画到第二台阶下面就断、淡掉）；变红
      if (SX.attT >= 0) { SX.attT += dt; const u = SX.attT; if (u < 1.1) { SX.wayK = F_ATT * ease(clamp01(u / 1.0)); SX.wayOpK = 1; } else if (u < 1.6) { SX.wayK = F_ATT; SX.wayOpK = 1 - clamp01((u - 1.1) / 0.5); } else if (u < 2.7) { SX.wayK = F_ATT * ease(clamp01((u - 1.6) / 1.0)); SX.wayOpK = 1; } else { SX.wayK = F_ATT; SX.wayOpK = u < 3.2 ? 1 - 0.6 * clamp01((u - 2.7) / 0.5) : 0.4 + 0.6 * clamp01((u - 3.4) / 0.5); if (u > 4) { SX.attT = -1; SX.wayTo = F_ATT; } } }
      else { SX.wayK = damp(SX.wayK, SX.wayTo, 1.6, dt); SX.wayOpK = damp(SX.wayOpK, 1, 3, dt); }
      SX.wayRedK = damp(SX.wayRedK, SX.wayRedTo, 2.4, dt);
      { const on = SX.wayK > 0.004 && SX.pc.mtn.g.visible; SX.way.visible = on; if (on) { SX.way.geometry.setDrawRange(0, Math.floor((SX.way.userData.n * clamp01(SX.wayK)) / 6) * 6); const c = SX.wayMat.color.setHex(0x2c2a30).lerp(new THREE.Color(0xc9272e), SX.wayRedK); const fade = 1 - SX.wayOpK; c.lerp(new THREE.Color(0xd8dce0), fade * 0.9); SX.wayMat.emissive.setRGB(0.25 * SX.wayRedK, 0.02 * SX.wayRedK, 0.02 * SX.wayRedK); } }
      SX.dotK = damp(SX.dotK, SX.dotTo, 3, dt); SX.dot.visible = SX.dotK > 0.02; SX.dot.scale.setScalar(Math.max(0.001, SX.dotK * (1 + 0.15 * Math.sin(t * 4))));
      // 云和涟漪；想象中的人
      SX.deckK = damp(SX.deckK, SX.deckTo, 2, dt); SX.deck.visible = SX.deckK > 0.01; SX.deckMat.opacity = 0.62 * SX.deckK; SX.deck.position.y = 0.03 * (1 - SX.deckK);

      SX.youK = damp(SX.youK, SX.youTo, 2.2, dt); if (SX.you.gm) { SX.you.gm.opacity = 0.85 * SX.youK; if (SX.youK < 0.01 && SX.youTo === 0 && SX.you.root.visible && !SX.you.qPop) SX.you.root.visible = false; }
      SX.ghostK = damp(SX.ghostK, SX.ghostTo, 2, dt); if (SX.ghost.gm) { SX.ghost.gm.opacity = 0.5 * SX.ghostK; if (SX.ghostK < 0.01 && SX.ghostTo === 0) SX.ghost.root.visible = false; }
      // 灰云带、温度计、空气、悬崖、天气
      SX.beltK = damp(SX.beltK, SX.beltTo, 1.4, dt); SX.belt.visible = SX.beltK > 0.01; SX.beltMat.opacity = 0.78 * SX.beltK; SX.belt.rotation.y = 0; SX.belt.children.forEach((m, i) => { m.position.y = 0.375 + 0.012 * Math.sin(i * 1.7) + 0.004 * Math.sin(t * 0.8 + i); });
      SX.thermK = damp(SX.thermK, SX.thermTo, 3, dt); SX.therm.visible = SX.thermK > 0.01; SX.therm.scale.set(1, Math.max(0.001, back(clamp01(SX.thermK))), 1);
      SX.mercK = damp(SX.mercK, SX.mercTo, 1.6, dt); SX.merc.scale.y = Math.max(0.001, 0.088 * SX.mercK);
      SX.airK = damp(SX.airK, SX.airTo, 1.6, dt); SX.air.visible = SX.airK > 0.01; if (SX.air.visible) SX.air.children.forEach((m) => { m.scale.setScalar(Math.max(0.001, SX.airK)); m.position.y = m.userData.y0 + 0.006 * Math.sin(t * 0.9 + m.userData.ph); });
      SX.cliffK = damp(SX.cliffK, SX.cliffTo, 2.5, dt); SX.cliffs.visible = SX.cliffK > 0.01; SX.cliffs.children.forEach((j) => j.scale.set(1, Math.max(0.001, 0.25 + 0.75 * back(clamp01(SX.cliffK))), 1));
      if (SX.wxT >= 0) { SX.wxT += dt; const u = SX.wxT, k = u < 0.6 ? ease(u / 0.6) : u < 2.2 ? 1 : 1 - ease(clamp01((u - 2.2) / 0.8)); SX.wx.visible = k > 0.01; SX.wx.children.forEach((m) => { const i = m.userData.i, a = i * 0.7 + u * (3.2 + (i % 3) * 0.6), r = 0.05 + (i % 4) * 0.014; m.position.set(MS.x + Math.cos(a) * r, MS.y - 0.03 + (i % 3) * 0.018, MS.z + Math.sin(a) * r * 0.7); m.scale.set(1.4 * k, 0.7 * k + 0.001, k + 0.001); }); if (u > 3.1) { SX.wxT = -1; SX.wx.visible = false; } }
      // 鸟：往上飞，到 8,600 米那条线下面扑腾两下，落回去
      if (SX.birdT >= 0) { SX.birdT += dt; const u = SX.birdT; SX.birds.forEach((b, i) => { const v = u - 0.25 * i; b.visible = v > 0 && v < 3.6 && SX.pc.mtn.g.visible; if (!b.visible) return; const up = clamp01(v / 1.5), dn = clamp01((v - 2.0) / 1.4), y = 0.16 + (0.395 - 0.02 * i - 0.16) * ease(up) - 0.18 * ease(dn), x = 0.3 - 0.07 * i - 0.05 * up + 0.08 * dn, z = 0.0 + 0.03 * i;
        b.position.set(x, y + (v > 1.5 && v < 2.0 ? 0.006 * Math.sin(v * 30) : 0), z); b.rotation.y = dn > 0 ? 0.9 : -0.5; const fl = Math.sin(t * (v > 1.4 && v < 2.1 ? 32 : 18) + i) * 0.7; for (const w of b.wings) w.j.rotation.z = w.s * fl; }); if (u > 4.4) { SX.birdT = -1; for (const b of SX.birds) b.visible = false; } }
      // 量高度的竖线、虚线、海平面
      for (const [B, kk, to] of [[SX.barA, 'barAK', 'barATo'], [SX.barB, 'barBK', 'barBTo']]) { SX[kk] = damp(SX[kk], SX[to], 1.6, dt); B.visible = SX[kk] > 0.005; B.scale.y = Math.max(0.001, B.h * ease(clamp01(SX[kk]))); }
      for (const [D, kk, to, B] of [[SX.leadA, 'leadAK', 'leadATo', 'barAK'], [SX.leadB, 'leadBK', 'leadBTo', 'barBK']]) { SX[kk] = damp(SX[kk], SX[to] * (SX[B] > 0.9 ? 1 : 0), 3, dt); D.visible = SX[kk] > 0.02; D.scale.x = Math.max(0.001, SX[kk]); D.position.x = (1 - SX[kk]) * (D === SX.leadA ? BARX[0] : BARX[1]); }
      SX.sea.visible = SX.seaTo > 0 && (SX.barAK > 0.02 || SX.barBK > 0.02);
      // 国旗
      SX.flagK = damp(SX.flagK, SX.flagTo, 2, dt); SX.flag.visible = SX.flagK > 0.01; if (SX.flag.visible) { SX.flag.scale.setScalar(Math.max(0.001, back(clamp01(SX.flagK)))); const ge = SX.cloth.geometry, p = ge.attributes.position, x0 = SX.cloth.userData.x0; for (let i = 0; i < p.count; i++) { const x = x0[i * 3], u = x / 0.026; p.setZ(i, 0.004 * SX.flagW * u * Math.sin(t * 7 * Math.min(1.6, SX.flagW) - u * 5)); } p.needsUpdate = true; ge.computeVertexNormals(); }
      // 觇标
      for (const [T, kk, to] of [[SX.tri75, 'tri75K', 'tri75To'], [SX.tri20, 'tri20K', 'tri20To']]) { SX[kk] = damp(SX[kk], SX[to], SX[to] > SX[kk] ? 3 : 0.9, dt); T.visible = SX[kk] > 0.01 && SX.pc.mtn.g.visible; T.scale.setScalar(Math.max(0.001, SX[to] > 0 ? back(clamp01(SX[kk])) : 1)); T.position.y = MS.y - 0.004 - (SX[to] > 0 ? 0 : 0.05 * (1 - SX[kk])); }
      // 绳子、冰锥（跟着岩壁）
      SX.rope.visible = SX.ropeOn && SX.pc.crag.to > 0; SX.piton.visible = SX.pitonOn && SX.pc.crag.to > 0;
      // 梯子：扛着 → 立起来靠在岩壁上（正好在刘连满当年蹲的地方）
      SX.ladK = damp(SX.ladK, SX.ladTo, 3, dt); { const Lg = SX.ladder; Lg.visible = SX.ladK > 0.01 && SX.lad != null; if (Lg.visible) { Lg.scale.setScalar(Math.max(0.001, SX.ladK));
        const foot = qV(LIU0.x, LY, CZ + 0.036), lean = Math.asin(0.03 / 0.17);
        if (SX.lad === 'carry') { const [A, B] = SX.carry; A.root.updateMatrixWorld(true); B.root.updateMatrixWorld(true); const pa = toTH(A.root, 0, A.H * 0.86, 0), pb = toTH(B.root, 0, B.H * 0.86, 0); Lg.position.copy(pa.clone().lerp(pb, 0.5)).add(qV(0.085, 0, 0)); Lg.quaternion.copy(SX.qCarry); }
        else { SX.ladT = (SX.ladT || 0) + dt; const k = ease(clamp01(SX.ladT / 0.9)); if (SX.ladT >= 0.9 && !SX.ladClank) { SX.ladClank = true; ping('clank', 0.5); SX.ghostTo = 0; } Lg.position.copy((SX.ladFrom || foot).clone().lerp(foot, k)); Lg.quaternion.copy(SX.qCarry).slerp(SX.qSet ??= new THREE.Quaternion().setFromEuler(new THREE.Euler(-lean, 0, 0)), k); if (SX.lad === 'raise' && k >= 1) SX.lad = 'set'; } } }
      // 一个接一个的登山者：走到梯子脚下、很快爬上去、翻过岩壁往上走
      if (SX.strT >= 0) { SX.strT += dt;
        SX.stream.forEach((F, i) => { const v = SX.strT - 1.4 * i; if (v < 0) return; if (v > 2.6) { if (qShown(F) && !F.qPop) qOut(F, 0, 0.3); return; }
          if (!F.root.visible) { F.root.visible = true; qIn(F, 0); }
          let p, pose, yaw; if (v < 0.7) { const k = v / 0.7; p = qV(CX + 0.2 + (LIU0.x - CX - 0.2) * k, 0, CZ + 0.08 + (0.045 - 0.08) * k); p.y = qGround(p.x, p.z); pose = { walk: 1 }; yaw = Math.atan2(LIU0.x - CX - 0.2, -0.035); }
          else if (v < 1.4) { const k = ease((v - 0.7) / 0.7); p = qV(LIU0.x, LY + (TY - LY) * k, CZ + 0.045 - 0.033 * k); pose = { climb: 1 }; yaw = YAW_W; }
          else { const k = clamp01((v - 1.4) / 1.0); p = qV(LIU0.x + (-0.03 - CX0) * k, 0, CZ + 0.01 - 0.12 * k); p.y = qGround(p.x, p.z); pose = { walk: 1 }; yaw = Math.atan2(-0.03 - CX0, -0.12); }
          F.root.position.set(p.x, 0, p.z); F.baseY = p.y; F.root.rotation.y = yaw; F.qYaw = null; F.pz = pose; F.mv = null; }); }
      // 天色：星星
      { const n = nightness(); SX.stars.visible = n > 0.05; if (SX.stars.visible) for (const sp of SX.stars.children) sp.material.opacity = n * (0.6 + 0.4 * Math.sin(t * 2.3 + sp.userData.tw)); }
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果
    const LESSON_ENTS = () => { const pc = SX.pc, T = SX.tiny; return {          // 画面里能点、能亮的东西
      mtn: [pc.mtn.g], top: [SX.mtnTop], peaks: [pc.peaks.g], world: [pc.peaks.g, pc.mtn.g], sky: [SX.deck], you: [SX.you.root],
      best: [T[0].root, T[1].root], five: T.slice(0, 5).map((F) => F.root), belt: [SX.belt], therm: [SX.therm], air: [SX.air], cliffs: [pc.crag.g], wx: [SX.wx], pair: [SX.stream[0].root, SX.stream[1].root],
      way: [SX.way], climbers3: T.slice(0, 3).map((F) => F.root), team: SX.team.map((F) => F.root),
      liu: [SX.liu.root], wang: [SX.wang.root], qu: [SX.qu.root], gongbu: [SX.gongbu.root], mates: [SX.wang.root, SX.qu.root, SX.gongbu.root], liuQu: [SX.liu.root, SX.qu.root],
      step: [pc.crag.g], bar86: [pc.crag.g], sea: [], birds: SX.birds, flag: [SX.flag], summit3: T.slice(0, 3).map((F) => F.root),
      team75: T.slice(3, 6).map((F) => F.root), tri75: [SX.tri75], carry: SX.carry.map((F) => F.root), ladder: [SX.ladder], stream: SX.stream.map((F) => F.root),
      team20: T.slice(0, 3).map((F) => F.root), tri20: [SX.tri20], bar88: [SX.tri20],
      youSky: [SX.you.root, SX.deck], bestBelt: [T[0].root, T[1].root, SX.belt], ladStream: [SX.ladder, ...SX.stream.map((F) => F.root)],
      some: [T[0].root, T[1].root], many: SX.stream.slice(0, 3).map((F) => F.root), lone: [SX.stream[3].root], six: [T[0].root, T[1].root, ...SX.stream.slice(0, 3).map((F) => F.root)], mallory: [SX.mallory.root],
    }; };
