// 地震活页的第一段“地震是怎么发生的”的画面和操作（模型在 kit/stress.js）。
import { small } from './smallpick.js';          // 小屏上“哪一种地应力”只在侧栏里选
import * as THREE from 'three';
import { seg, slider, buttons } from './ui.js';
import { airLabel, noteBadge } from './labels.js';
import { rockTextures } from './strata.js';
import { h } from '../../ui/Panel.js';
import { L, D, H, SLIP, TYPES, faultX, side, move, strainAt } from './stress.js';

const RED = 0xd8342c, KEYS = ['press', 'pull', 'shear'], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const WAVE = 0.085, GAP = 0.02;          // 地震波在画面里传多快（放慢了）、一圈圈隔多远

/** goOn：点“接着看”时做什么；onBreak(说过的话)：断开一次以后 */
export function createStress({ tag, goOn, onBreak, onReset }) {
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const S = { type: 'press', p: 0, want: null, k: 0, phase: 'load', t: 0, shake: 0, seen: new Set(), drag: null, dirty: true };
  let W = null;

  // ---- 贴图：剖面（一层层的岩石）、地面（田、一条直路） ----
  const canvas = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return [c, c.getContext('2d')]; };
  const asTex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const rockT = (() => {
    const PX = 4000, [c, g] = canvas(Math.round(2 * L * PX), Math.round(H * PX)), Y = (y) => (H - y) * PX;
    const layers = [['granite', 0, '#ffffff'], ['gneiss', 0.02, '#a8a4b4'], ['limestone', 0.038, '#f4f0e4'], ['sandstone', 0.054, '#c98a5a'], ['limestone', 0.069, '#d8dccb'], ['sandstone', 0.081, '#e6b77c']];
    layers.forEach(([kind, y0, tint], i) => {
      const y1 = layers[i + 1]?.[1] ?? H; g.fillStyle = g.createPattern(rockTextures(kind).map.image, 'repeat'); g.fillRect(0, Y(y1), c.width, Y(y0) - Y(y1));
      g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, Y(y1), c.width, Y(y0) - Y(y1)); g.globalCompositeOperation = 'source-over';
      if (i) { g.fillStyle = 'rgba(40,28,20,0.75)'; g.fillRect(0, Y(y0) - 2, c.width, 4); }
    });
    g.fillStyle = '#6d5236'; g.fillRect(0, 0, c.width, 0.0028 * PX);
    return asTex(c);
  })();
  const landT = (along) => {          // along：路顺着 x 走（挤压、拉张）；不然顺着 z 走（水平错动）。路总是横穿将要断开的地方
    const PX = 3400, [c, g] = canvas(Math.round(2 * L * PX), Math.round(2 * D * PX)), F = ['#a9bf73', '#c5c584', '#93b166', '#d2cb8c', '#b3c67e']; let s = 17; const r = () => ((s = s * 16807 % 2147483647) / 2147483647);
    const blocks = (x, y, w, hh, n) => {          // 一块块大小不一的田：反复往下切，切到够小为止
      if (n > 0 && Math.max(w, hh) > 90 && (n > 2 || r() < 0.8)) { const t = 0.32 + 0.36 * r(); if (w > hh * (0.8 + 0.5 * r())) { blocks(x, y, w * t, hh, n - 1); blocks(x + w * t, y, w * (1 - t), hh, n - 1); } else { blocks(x, y, w, hh * t, n - 1); blocks(x, y + hh * t, w, hh * (1 - t), n - 1); } return; }
      g.fillStyle = F[Math.floor(r() * 5)]; g.fillRect(x, y, w + 1, hh + 1); g.strokeStyle = 'rgba(70,90,40,0.2)'; g.lineWidth = 1.4; const flip = r() < 0.5;
      for (let q = 5; q < (flip ? w : hh); q += 7) { g.beginPath(); if (flip) { g.moveTo(x + q, y); g.lineTo(x + q, y + hh); } else { g.moveTo(x, y + q); g.lineTo(x + w, y + q); } g.stroke(); }
      g.strokeStyle = 'rgba(96,112,58,0.7)'; g.lineWidth = 2.2; g.strokeRect(x, y, w, hh);
    };
    blocks(0, 0, c.width, c.height, 7);
    const rw = 0.0085 * PX; g.fillStyle = '#8d8f94'; if (along) g.fillRect(0, c.height / 2 - rw / 2, c.width, rw); else g.fillRect(c.width / 2 - rw / 2, 0, rw, c.height);
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); if (along) { g.moveTo(0, c.height / 2); g.lineTo(c.width, c.height / 2); } else { g.moveTo(c.width / 2, 0); g.lineTo(c.width / 2, c.height); } g.stroke();
    return asTex(c);
  };
  const LAND = { x: landT(true), z: landT(false) };

  // ---- 两侧的地块：没变形时的位置记在 rest 里，每次按模型挪 ----
  const rockM = new THREE.MeshStandardMaterial({ map: rockT, roughness: 0.95, emissive: 0xffffff, emissiveMap: rockT, emissiveIntensity: 0.16, vertexColors: true, side: THREE.DoubleSide });
  const landM = new THREE.MeshLambertMaterial({ map: LAND.x, side: THREE.DoubleSide });
  const waveM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { uF: { value: new THREE.Vector3() }, uR: { value: 0 }, uA: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uF; uniform float uR; uniform float uA;
      void main(){ float d = distance(vP, uF), a = 0.0;
        for (int k = 0; k < 4; k++) { float r = uR - float(k) * ${GAP.toFixed(3)}; if (r > 0.0) a += (1.0 - smoothstep(0.0006, 0.002, abs(d - r))) * (1.0 - float(k) * 0.2); }
        a *= uA; if (a < 0.01) discard; gl_FragColor = vec4(1.0, 1.0, 1.0, min(a, 1.0) * 0.95); }`,
  });
  const NU = 26, NV = 14, NW = 14, faces = [];
  const face = (s, nu, nv, at, mat, isLand) => {          // at(a, b) 给出这一侧的 (u, v, w)，都在 0—1
    const n = (nu + 1) * (nv + 1), I = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); geo.setIndex(I);
    const m = new THREE.Mesh(geo, mat), wv = new THREE.Mesh(geo, waveM); m.raycast = wv.raycast = () => {}; m.frustumCulled = wv.frustumCulled = false; wv.renderOrder = 6; wv.userData.noFrame = true; body.add(m, wv);
    const uvw = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uvw.push(at(i / nu, j / nv));
    faces.push({ s, geo, uvw, isLand, rest: new Float32Array(n * 3) });
  };
  for (const s of [1, -1]) {
    face(s, NU, NV, (a, b) => [a, b, 1], rockM); face(s, NU, NV, (a, b) => [a, b, 0], rockM);
    face(s, NW, NV, (a, b) => [0, b, a], rockM); face(s, NW, NV, (a, b) => [1, b, a], rockM);
    face(s, NU, NW, (a, b) => [a, 1, b], landM, true);
  }
  const restOf = (s, [u, v, w]) => {
    const y = v * H; if (S.type === 'shear') return [-L + 2 * L * u, y, s > 0 ? D * w : -D + D * w];
    const xf = faultX(S.type, y); return [s > 0 ? -L + (xf + L) * u : xf + (L - xf) * u, y, -D + 2 * D * w];
  };
  const at = (s, x, y, z) => { const m = move(S.type, x, y, z, S.p, S.k, s), Y = y + m[1]; if (S.type === 'shear' || (y > 0 && Y >= 0)) return [x + m[0], Y, z + m[2]]; const xf = faultX(S.type, y), near = clamp(1 - Math.abs(x - xf) / L, 0, 1); return [x + m[0] - Y * (faultX(S.type, H) - faultX(S.type, 0)) / H * near, 0, z + m[2]]; };          // 底面贴着书：再往下还是岩石，没有画出来
  const rebuild = () => {          // 换了一种力：两侧的分界换了位置
    for (const f of faces) f.uvw.forEach((q, i) => { const p = restOf(f.s, q); f.rest.set(p, i * 3); if (f.isLand) f.geo.attributes.uv.setXY(i, (p[0] + L) / (2 * L), 1 - (p[2] + D) / (2 * D)); else { const end = q[0] === 0 || q[0] === 1, onEnd = end && Math.abs(q[2] % 1) >= 0; f.geo.attributes.uv.setXY(i, onEnd && f.uvw.every((e) => e[0] === q[0]) ? (p[2] + L) / (2 * L) : (p[0] + L) / (2 * L), p[1] / H); } });
    faces.forEach((f) => (f.geo.attributes.uv.needsUpdate = true));
    landM.map = S.type === 'shear' ? LAND.z : LAND.x; S.dirty = true;
  };

  // ---- 路边的树、几座房子：跟着地面一起挪 ----
  const treeN = 34, trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.0021, 0.0068, 7).translate(0, 0.0034, 0), new THREE.MeshLambertMaterial({ color: 0x4b7d48 }), treeN), o3 = new THREE.Object3D(); trees.raycast = () => {}; trees.frustumCulled = false; body.add(trees);
  const placeTrees = () => {
    for (let i = 0; i < treeN; i++) {
      const row = i % 2 ? 1 : -1, t = (Math.floor(i / 2) + 0.5) / (treeN / 2) * 2 - 1, x = S.type === 'shear' ? row * 0.0078 : t * (L - 0.006), z = S.type === 'shear' ? t * (D - 0.004) : row * 0.0078;
      const s = side(S.type, x, H, z) >= 0 ? 1 : -1, p = at(s, x, H, z); o3.position.set(p[0], p[1] - 0.0002, p[2]); o3.scale.setScalar(0.85 + 0.3 * ((i * 7) % 5) / 5); o3.updateMatrix(); trees.setMatrixAt(i, o3.matrix);
    } trees.instanceMatrix.needsUpdate = true;
  };

  // ---- 断面的黑线、受力的箭头 ----
  const strip = (n) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); const I = []; for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(I); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1c130c, side: THREE.DoubleSide })); m.raycast = () => {}; m.frustumCulled = false; body.add(m); return { m, set: (f) => { for (let i = 0; i <= n; i++) { const [a, b] = f(i / n); geo.attributes.position.setXYZ(i * 2, ...a); geo.attributes.position.setXYZ(i * 2 + 1, ...b); } geo.attributes.position.needsUpdate = true; } }; };
  const cutFace = strip(16), cutTop = strip(24), w2 = 0.0008;
  const drawCut = () => {
    const on = S.k > 0.02; cutFace.m.visible = cutTop.m.visible = on; if (!on) return;
    if (S.type === 'shear') { cutTop.set((t) => { const x = -L + SLIP / 2 + (2 * L - SLIP) * t; return [[x, H + 0.0006, -w2], [x, H + 0.0006, w2]]; }); cutFace.set((t) => [[L - SLIP / 2 * S.p + 0.0006, H * t, -w2], [L - SLIP / 2 * S.p + 0.0006, H * t, w2]]); return; }
    cutFace.set((t) => { const y = H * t, p = at(1, faultX(S.type, y), y, D); return [[p[0] - w2, p[1], D + 0.0007], [p[0] + w2, p[1], D + 0.0007]]; });
    const e = [1, -1].map((s) => at(s, faultX(S.type, H), H, 0)).sort((a, b) => b[1] - a[1])[0]; cutTop.set((t) => { const z = -D + 2 * D * t; return [[e[0] - w2, e[1] + 0.0006, z], [e[0] + w2, e[1] + 0.0006, z]]; });
  };
  const arrow = () => {          // 一支扁箭头：朝 +x
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: RED, side: THREE.DoubleSide }), sh = new THREE.Shape(); sh.moveTo(0, 0.0105); sh.lineTo(0.016, 0); sh.lineTo(0, -0.0105); sh.closePath();
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.0088).translate(0.5, 0, 0), mat), head = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); shaft.raycast = head.raycast = () => {}; g.add(shaft, head);
    g.len = (l) => { shaft.scale.x = l; head.position.x = l; }; body.add(g); return g;
  };
  const arrows = [arrow(), arrow()], pickM = new THREE.MeshBasicMaterial({ visible: false }), picks = arrows.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.036, 0.03), pickM); m.userData.pick = true; body.add(m); return m; });
  const outward = () => (S.type === 'press' ? -1 : 1);          // 右边那支箭头朝哪边
  const placeArrows = () => {
    const l = 0.012 + 0.014 * S.p, half = l + 0.016, sh = S.type === 'shear', dir = outward();
    [1, -1].forEach((q, i) => {          // q：右边、左边
      const g = arrows[i], edge = at(sh ? q : -q, q * L, H * 0.5, sh ? q * D / 2 : D)[0];
      const sgn = q * dir, tail = sh ? q * 0.092 - sgn * half / 2 : dir > 0 ? edge - q * 0.024 : edge + q * (half + 0.004);
      g.len(l); g.rotation.set(sh ? -Math.PI / 2 : 0, 0, 0); g.scale.x = sgn; g.position.set(tail, sh ? H + 0.011 : H * 0.5, sh ? q * D * 0.55 : D + 0.002); g.visible = S.phase !== 'after';
      picks[i].position.set(tail + sgn * half / 2, g.position.y, g.position.z);
    });
  };

  // ---- 字 ----
  const tStress = airLabel(body, '', { h: 0.0108, color: '#c12f26', dim: 0 }), tHint = airLabel(body, '拖箭头加力', { h: 0.0098, color: '#2c3245', dim: 0 }), tBroke = airLabel(body, '断裂、错位', { h: 0.0115, color: '#a8341f', dim: 0, icon: 'warn' }), tWave = airLabel(body, '地震波', { h: 0.0108, color: '#2c3245', dim: 0 });
  const labels = [tStress, tHint, tBroke, tWave]; [tBroke, tWave].forEach((l) => { l.userData.on = l.userData.want = 0; l.material.opacity = 0; l.visible = false; });
  const bType = KEYS.map((k) => tag(TYPES[k].name, 'view', () => setType(k)));
  const tScale = noteBadge(tag, '教学示意：岩层弯曲和错开的幅度放大了很多；地应力积累真实要几十年到上千年，甚至更久，断开只在几秒到几分钟里；“限度的几成”是示意，不是实测的数；断面画成一个平面，岩层画成平的；这里演示的是完整的岩层被折断，真实的地震多数是已经有的断层再一次错动；挤压、拉张、水平错动分开演示，真实的地方常常几种力一起作用；箭头表示两侧受力的方向，地震波的传播放慢了');
  { const [c, g] = canvas(256, 128), gr = g.createRadialGradient(128, 64, 0, 128, 64, 128); gr.addColorStop(0, 'rgba(60,45,30,0.4)'); gr.addColorStop(0.7, 'rgba(60,45,30,0.12)'); gr.addColorStop(1, 'rgba(60,45,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L * 2.5, D * 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0006; m.raycast = () => {}; m.userData.noFrame = true; group.add(m); }

  const focus = () => (S.type === 'shear' ? [0, H * 0.42, 0] : [faultX(S.type, H * 0.42), H * 0.42, D]);
  const draw = () => {
    for (const f of faces) {
      const p = f.geo.attributes.position, c = f.geo.attributes.color, r = f.rest;
      for (let i = 0; i < p.count; i++) { const x = r[i * 3], y = r[i * 3 + 1], z = r[i * 3 + 2], q = at(f.s, x, y, z); p.setXYZ(i, q[0], q[1], q[2]); if (!f.isLand) { const e = strainAt(S.type, side(S.type, x, y, z), S.p, S.k) ** 1.6; c.setXYZ(i, 1, 1 - 0.5 * e, 1 - 0.62 * e); } }
      p.needsUpdate = c.needsUpdate = true; f.geo.computeVertexNormals();
    }
    placeTrees(); drawCut(); placeArrows();
    const F = focus(); waveM.uniforms.uF.value.set(...F);
    const pc = Math.min(99, Math.round(S.p * 100)); tStress.setText(S.p < 0.05 ? '地应力' : `地应力：到限度的 ${pc}%`); tStress.position.set(0, H + 0.03, 0); tStress.setOn(S.phase === 'load');
    const a = (innerWidth < innerHeight && small() && picks[1].position.x < picks[0].position.x ? picks[1] : picks[0]).position;          // 手机竖着：右边那支在“重置”按钮底下，提示指左边那支
    tHint.position.set(a.x, a.y + 0.021, a.z); tHint.setOn(S.phase === 'load' && S.p < 0.05 && !S.drag);
    tBroke.position.set(F[0] + 0.055, S.type === 'shear' ? H + 0.026 : H * 0.46, F[2] + 0.004);
    bType.forEach((b, i) => { b.el.style.display = small() ? 'none' : ''; b.loc(body, -0.075 + i * 0.075, H + 0.044, -D).text(KEYS[i] === S.type ? `<b>${TYPES[KEYS[i]].name}</b>` : TYPES[KEYS[i]].name); b.el.style.outline = KEYS[i] === S.type ? '2px solid #d8842c' : ''; }); tScale.loc(body, -L + 0.012, -0.006, D + 0.014);
    S.dirty = false; readNow();
  };
  const readNow = () => { if (!W) return; const T = TYPES[S.type]; W.read.innerHTML = `<b>${T.name}</b>：${T.force}<br>${S.phase === 'load' ? (S.p < 0.05 ? '还没有加力，岩层是平的' : `地应力积累到限度的 <b>${Math.min(99, Math.round(S.p * 100))}%</b>，${T.bend}`) : `已经断裂、错位：${T.broke}`}`; };
  const START = '地壳里的岩层一直受着地应力。选一种力，<b>拖红色的箭头</b>（或者拖滑块）慢慢加力，看岩层怎么变。';

  // ---- 加力、断开 ----
  const calm = () => { S.phase = 'load'; S.p = 0; S.k = 0; S.t = 0; S.shake = 0; S.want = null; body.position.set(0, 0, 0); waveM.uniforms.uA.value = 0; tBroke.setOn(false); tWave.setOn(false); W?.amt.set(0); if (W) W.go.textContent = '一直加力'; S.dirty = true; };
  const setType = (k) => { S.type = k; calm(); rebuild(); W?.kind.set(KEYS.indexOf(k)); W?.ui.status(`<b>${TYPES[k].name}</b>：${TYPES[k].force}。拖红色的箭头加力，看岩层怎么弯、什么时候撑不住。`); };
  const setP = (v) => {
    if (S.phase !== 'load') return; const p0 = S.p; S.p = clamp(v, 0, 1); S.dirty = true; W?.amt.set(Math.round(S.p * 100));
    if (S.p >= 1) return snap();
    if (p0 < 0.12 && S.p >= 0.12) W?.ui.status(`地应力在积累：${TYPES[S.type].bend}。岩层还没有断，能量攒在弯着的岩层里（越红的地方弯得越厉害）。`);
    if (p0 < 0.75 && S.p >= 0.75) W?.ui.status('快到岩层能承受的限度了，再加一点力……');
  };
  const snap = () => {
    S.p = 1; S.phase = 'wave'; S.t = 0; S.shake = 1; S.drag = null; S.want = null; tBroke.setOn(true); tWave.setOn(true); W?.amt.set(100);
    W?.ui.status(`积累起来的地应力<b>超过了岩层所能承受的限度</b>，岩层突然<b>断裂、错位</b>，长期积聚的能量急剧释放出来，以<b>地震波</b>的形式向四周传播，地面震动——这就是地震。`);
  };
  const load = () => { if (S.phase === 'after') calm(); if (S.phase === 'load') S.want = 1; };
  const done = () => {
    S.phase = 'after'; S.seen.add(S.type); S.dirty = true; if (W) { W.go.textContent = '再来一次'; W.next.classList.remove('ghost'); }
    const left = KEYS.filter((k) => !S.seen.has(k)), T = TYPES[S.type];
    W?.log.append(h('div', { class: 'tl-row' }, h('b', {}, `${T.name}：`), h('span', {}, `${T.bend}；断开时，${T.broke}`)));
    while (W && W.log.children.length > 6) W.log.firstChild.remove();
    W?.ui.status(`${T.name}：断开时，<b>${T.broke}</b>；弯着的岩层弹直了，攒的能量放出来，一部分以地震波的形式传向四周。` + (left.length ? `换成<b>${left.map((k) => TYPES[k].name).join('</b>或<b>')}</b>再试，看弯的样子、错的方向有什么不同。` : '三种力，错的方向不同，过程是一样的：<b>积累 → 弯曲 → 超过限度 → 断裂、错位 → 地震波</b>。接着看：震了以后，各处的破坏有多大。'));
    onBreak?.(S.seen);
  };

  // ---- 指针：拖箭头 ----
  const plane = new THREE.Plane(), hit = new THREE.Vector3(), wq = new THREE.Vector3(), nrm = new THREE.Vector3(), cv = () => document.getElementById('c');
  const px = (ray, z) => { body.updateMatrixWorld(); body.localToWorld(wq.set(0, 0, z)); plane.setFromNormalAndCoplanarPoint(nrm.set(0, 0, 1).transformDirection(body.matrixWorld), wq); return ray.intersectPlane(plane, hit) ? body.worldToLocal(hit.clone()).x : null; };
  const pointer = {
    down(rc) { if (S.phase === 'wave') return false; const o = rc.intersectObjects(picks, false)[0]; if (!o || S.phase === 'after') return false; const i = picks.indexOf(o.object), z = picks[i].position.z, x = px(rc.ray, z); if (x == null) return false; S.want = null; S.drag = { x, z, p: S.p, sgn: (i ? -1 : 1) * outward() }; if (cv()) cv().style.cursor = 'grabbing'; S.dirty = true; return true; },
    move(rc) { if (!S.drag) { if (cv()) cv().style.cursor = S.phase === 'load' && rc.intersectObjects(picks, false).length ? 'grab' : ''; return false; } const x = px(rc.ray, S.drag.z); if (x != null) setP(S.drag.p + (x - S.drag.x) * S.drag.sgn / 0.055); return true; },
    up() { if (cv()) cv().style.cursor = ''; const on = !!S.drag; S.drag = null; S.dirty = true; return on; },
  };
  rebuild(); draw();

  return {
    group, S, pointer, setType, setP, load,
    reset() { S.seen.clear(); S.type = 'press'; calm(); rebuild(); if (W) { W.kind.set(0); W.log.replaceChildren(); W.next.classList.add('ghost'); } },
    start: () => W?.ui.status(S.phase === 'load' ? START : `${TYPES[S.type].name}：岩层已经断裂、错位，${TYPES[S.type].broke}。点<b>再来一次</b>，或者换一种力。`),
    mount(ui, ctl, data) {
      const kind = seg('地应力是哪一种', KEYS.map((k) => ({ label: TYPES[k].name, value: k })), (k) => setType(k), { value: KEYS.indexOf(S.type) });
      const amt = slider('地应力积累', { min: 0, max: 100, value: 0, fmt: (v) => (v >= 100 ? '超过限度' : `限度的 ${v}%`), onInput: (v) => { if (S.phase === 'wave') { W?.amt.set(100); return; } S.want = null; if (S.phase === 'after') { calm(); } setP(v / 100); } });
      const acts = buttons([{ text: '一直加力', onClick: load }, { text: '接着看：震级和烈度 →', ghost: true, onClick: () => goOn() }, { text: '重来', ghost: true, onClick: () => onReset?.() }]);
      const read = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
      ctl.append(kind.el, read, amt.el, acts.el, h('div', { class: 'note' }, '没到限度时把力减回去，岩层会弹回原样。真实的地应力要积累很多年，断开却是一瞬间。'));
      data.append(h('div', { class: 'bar-title' }, '三种力，各断一次'), log);
      W = { ui, kind, amt, read, log, go: acts.btns[0], next: acts.btns[1] }; readNow();
    },
    update(dt) {
      labels.forEach((l) => l.tick(dt));
      if (S.want != null && S.phase === 'load') setP(S.p + dt / 3.6);
      if (S.phase === 'wave') {
        S.t += dt; const k0 = S.k; S.k = sm(0, 0.16, S.t); if (S.k !== k0) S.dirty = true;
        const R = S.t * WAVE, F = waveM.uniforms.uF.value; waveM.uniforms.uR.value = R; waveM.uniforms.uA.value = 1 - sm(3.2, 3.9, S.t);
        tWave.position.set(F.x - R * 0.7 < -L ? -L : F.x - R * 0.7, clamp(F.y + R * 0.35, 0, H - 0.008), D + 0.004); if (S.t > 1.9) tWave.setOn(false);
        if (S.t > 3.9) { waveM.uniforms.uA.value = 0; done(); }
      }
      if (S.shake > 0) { S.shake = Math.max(0, S.shake - dt * 0.7); const a = 0.0012 * S.shake; body.position.set(Math.sin(S.shake * 95) * a, 0, Math.cos(S.shake * 71) * a * 0.6); }
      if (S.dirty) draw();
    },
  };
}
