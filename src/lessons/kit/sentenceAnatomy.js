// 长难句拆开（英语阅读用；只给英语用）。真 3D：句子在自己的一层 WebGL 里（盖在变暗、虚化的课文画面上）。
// 句子从字幕的位置升起来排成一行 → 拆开：主干留在最前面一层，修饰一层一层退到后面、往下挂，光线连回它说明的那个词，
// 每一层后面有一张淡淡的玻璃片，镜头转到侧前方，一眼看出前后几层 → 再一步，每一块上方出它回答的问题
// （What kind of record? 什么样的唱片？），不用语法术语 → 再一步换成中文语序，说明“什么样的”那几块挪到名词前面，每块下面出中文。
// 没有按钮和滑块：老师用翻页笔一步一步推；在画面上拖动可以把整个结构转过来看。
// data: { nodes: [{ id, t, kind: 'trunk' | 'mod' | 'clause', head, q, qz, g }], en: 英文顺序, zh: 中文顺序（没有就不做这一步） }
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';

export const ANATOMY_CSS = `
.sa{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .6s}
.sa.on{opacity:1;pointer-events:auto;cursor:grab}
.sa.on:active{cursor:grabbing}
.sa-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(8,10,22,.35),rgba(2,3,8,.9) 78%);-webkit-backdrop-filter:blur(8px) brightness(.4) saturate(.6);backdrop-filter:blur(8px) brightness(.4) saturate(.6)}
.sa canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
`;

const PX = 150;          // 贴图上多少像素算 1 个单位
const GOLD = '#ffd9a0', WHITE = '#ffffff', BLUE = '#d2ddff';

function textCanvas(text, { font, color, card = null, glow = 0, padX = 0, padY = 0 }) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = font;
  const tw = Math.ceil(g.measureText(text).width), m = Math.ceil(parseFloat(font.match(/(\d+)px/)[1]));
  const M = Math.max(glow * 1.4, 24);          // 四周留出发光的位置
  c.width = tw + padX * 2 + M * 2; c.height = Math.round(m * 1.3) + padY * 2 + M * 2;
  g.font = font; g.textBaseline = 'middle';
  if (card) {
    const x = M, y = M, w = c.width - M * 2, h = c.height - M * 2, r = 26;
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
    g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, card.top); gr.addColorStop(1, card.bottom); g.fillStyle = gr; g.fill(); g.restore();
    g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.lineWidth = 3; g.strokeStyle = card.edge; g.stroke();
    g.beginPath(); g.moveTo(x + r, y + 2); g.lineTo(x + w - r, y + 2); g.lineWidth = 2; g.strokeStyle = 'rgba(255,240,210,.25)'; g.stroke();
  }
  g.fillStyle = color;
  if (glow) { g.shadowColor = color === WHITE ? 'rgba(255,232,196,.75)' : 'rgba(255,214,150,.5)'; g.shadowBlur = glow; g.fillText(text, M + padX, c.height / 2 + 2); g.shadowBlur = glow * 0.4; }
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = glow ? 0 : 10;
  g.fillText(text, M + padX, c.height / 2 + 2);
  return { c, M };
}
function plane({ c, M }) {
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(c.width / PX, c.height / PX), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
  return { mesh, w: (c.width - M * 2) / PX, h: (c.height - M * 2) / PX };
}

export function sentenceAnatomy({ root, tick, sfx = null }) {
  const wrap = document.createElement('div'); wrap.className = 'sa';
  wrap.innerHTML = '<div class="sa-bg"></div><canvas></canvas>';
  root.append(wrap);
  const canvas = wrap.querySelector('canvas');
  let renderer = null, scene, camera, group;
  const ensure = () => {
    if (renderer) return;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300); group = new THREE.Group(); scene.add(group);
    resize();
  };
  const resize = () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); for (const l of lines) l.material.resolution.set(innerWidth, innerHeight); };
  addEventListener('resize', resize);

  let D = null, nodes = [], lines = [], sheets = [], state = -1, t0 = 0, openAt = 0, drag = null;
  const view = { yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, user: 0, userP: 0, dist: 20, tdist: 20, cx: 0, cy: 0, tcx: 0, tcy: 0 };
  const byId = (id) => nodes.find((n) => n.id === id);
  const LZ = 2.0, LY = 2.55;

  const mkLine = (color, width, opacity, additive = false) => {
    const g = new LineGeometry(); g.setPositions(new Array(24 * 3).fill(0));
    const m = new LineMaterial({ color, linewidth: width, transparent: true, opacity: 0, depthWrite: false, worldUnits: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    m.resolution.set(innerWidth, innerHeight); m.userData.max = opacity;
    const l = new Line2(g, m); l.frustumCulled = false; group.add(l); lines.push(l); return l;
  };
  const sheetMesh = () => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(120,140,210,.10)'); gr.addColorStop(1, 'rgba(255,214,150,.06)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = 'rgba(255,214,150,.32)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 254);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, side: THREE.DoubleSide }));
    group.add(m); return m;
  };

  const build = (data) => {
    ensure();
    for (const o of [...group.children]) { group.remove(o); o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }
    D = data; nodes = []; lines = []; sheets = [];
    for (const d of data.nodes) {
      const trunk = d.kind === 'trunk', clause = d.kind === 'clause';
      const main = plane(textCanvas(d.t, trunk ? { font: '600 120px Georgia, "Times New Roman", serif', color: WHITE, glow: 46, padX: 10, padY: 6 } : { font: '400 70px Georgia, "Times New Roman", serif', color: clause ? BLUE : GOLD, padX: 46, padY: 26, card: clause ? { top: 'rgba(44,62,112,.78)', bottom: 'rgba(10,14,34,.9)', edge: 'rgba(175,198,255,.7)' } : { top: 'rgba(54,60,98,.78)', bottom: 'rgba(12,14,28,.9)', edge: 'rgba(255,214,150,.7)' } }));
      group.add(main.mesh);
      const n = { ...d, mesh: main.mesh, w0: main.w, h0: main.h, w: main.w, h: main.h, x: 0, y: -3, z: 0, a: 0, tx: 0, ty: 0, tz: 0, ta: 1, draw: 0, qa: 0, ga: 0, k: 1, tk: 1 };
      if (d.q) { const q = plane(textCanvas(`${d.q}   ${d.qz || ''}`, { font: 'italic 52px Georgia, "PingFang SC", "Microsoft YaHei", serif', color: WHITE })); q.mesh.renderOrder = 2; main.mesh.add(q.mesh); q.mesh.position.set(-n.w / 2 + q.w / 2 + 0.08, n.h / 2 + q.h / 2 + 0.12, 0.01); n.qm = q.mesh; }
      if (d.g) { const gl = plane(textCanvas(d.g, { font: '500 58px "PingFang SC", "Microsoft YaHei", sans-serif', color: '#ffecd2' })); main.mesh.add(gl.mesh); gl.mesh.position.set(0, -n.h / 2 - gl.h / 2 - 0.1, 0.01); n.gm = gl.mesh; }
      if (d.head) { n.glowLine = mkLine(clause ? 0xaec4ff : 0xffcf86, 9, 0.16, true); n.line = mkLine(clause ? 0xdfe7ff : 0xffe4b8, 2.4, 0.95); }
      nodes.push(n);
    }
    nodes.spine = mkLine(0xffe2b0, 3.2, 0.9); nodes.spineGlow = mkLine(0xffcf86, 14, 0.14, true);
    for (let i = 0; i < 3; i++) sheets.push(sheetMesh());
  };

  const fit = (list, depthView) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const n of list) { x0 = Math.min(x0, n.tx - n.w / 2); x1 = Math.max(x1, n.tx + n.w / 2); y0 = Math.min(y0, n.ty - n.h / 2 - 0.5); y1 = Math.max(y1, n.ty + n.h / 2 + (n.q ? 0.7 : 0.3)); }
    const w = x1 - x0, h = y1 - y0, vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    view.tcx = (x0 + x1) / 2; view.tcy = (y0 + y1) / 2;
    view.tdist = Math.max((w / 0.86) / (2 * Math.tan(hf / 2)), (h / 0.7) / (2 * Math.tan(vf / 2))) + (depthView ? 2.2 : 0);
  };
  const sizeFor = (line) => { for (const n of nodes) { n.tk = line && n.kind === 'trunk' ? 0.62 : 1; n.w = n.w0 * n.tk; n.h = n.h0 * n.tk; } };
  const layoutLine = (order) => {
    sizeFor(true);
    const gap = 0.22, list = order.map(byId), rowH = Math.max(...list.map((n) => n.h)) + (state === 3 ? 1.1 : 0.55);
    const rows = []; let cur = [];
    for (const n of list) { cur.push(n); if (n.kind === 'clause' && list.length > 2) { rows.push(cur); cur = []; } }
    if (cur.length) rows.push(cur);
    rows.forEach((row, r) => { const total = row.reduce((a, n) => a + n.w, 0) + gap * (row.length - 1); let x = -total / 2; for (const n of row) { n.tx = x + n.w / 2; n.ty = -(r - (rows.length - 1) / 2) * rowH; n.tz = 0; x += n.w + gap; } });
    fit(nodes, false);
  };
  const layoutTree = () => {
    sizeFor(false);
    const trunk = D.en.map(byId).filter((n) => n.kind === 'trunk');
    const gap = 0.9, total = trunk.reduce((a, n) => a + n.w, 0) + gap * (trunk.length - 1);
    let x = -total / 2;
    for (const n of trunk) { n.tx = x + n.w / 2; n.ty = 0; n.tz = 0; x += n.w + gap; }
    const kids = {}, level = (n) => { let k = 0, h = n; while (h && h.kind !== 'trunk') { k++; h = byId(h.head); } return k; };
    for (const n of nodes) if (n.kind !== 'trunk') { n.lv = level(n); (kids[n.head] ||= []).push(n); }
    const place = (id) => { const h = byId(id); (kids[id] || []).filter((n) => n.kind !== 'clause').forEach((n, i) => { n.tx = h.tx - h.w / 2 + n.w / 2 + 0.55; n.ty = h.ty - LY - i * (n.h + 1.0); n.tz = h.tz - LZ; place(n.id); }); };
    for (const n of trunk) place(n.id);
    for (const n of nodes) if (n.kind === 'clause') { const f = trunk[0]; n.tx = f.tx - f.w / 2 + n.w / 2 - 0.6; n.ty = LY * 1.15; n.tz = -LZ * 1.25; }
    fit(nodes, true);
  };
  const setState = (s) => {
    state = s; t0 = performance.now();
    if (s === 0) { layoutLine(D.en); view.tyaw = 0; view.tpitch = 0; }
    if (s === 1 || s === 2) { layoutTree(); view.tyaw = s === 1 ? -0.4 : -0.2; view.tpitch = -0.17; if (s === 1) { sfx?.whoosh(1.3, 0.55); nodes.forEach((n, i) => { if (n.kind !== 'trunk') setTimeout(() => { if (state === s) sfx?.tick(0.25 + 0.12 * (n.lv || 1)); }, 420 + i * 110); }); } }
    if (s === 3) { layoutLine(D.zh); view.tyaw = 0; view.tpitch = 0; sfx?.chime(); }
    view.user = 0; view.userP = 0;
  };

  const tmp = new THREE.Vector3();
  const curvePts = (a, b, elbow) => { const pts = []; for (let i = 0; i <= 23; i++) { const t = i / 23; let x, y; if (elbow) { const e = Math.min(1, t * 1.6); x = a.x + (b.x - a.x) * (t < 0.55 ? 0 : (t - 0.55) / 0.45) ** 1.6; y = a.y + (b.y - a.y) * (1 - (1 - e) ** 2); } else { x = a.x + (b.x - a.x) * t; y = a.y + (b.y - a.y) * (3 * t * t - 2 * t * t * t); } pts.push(x, y, a.z + (b.z - a.z) * t); } return pts; };

  tick((dt, t) => {
    if (!wrap.classList.contains('on') || !renderer) return;
    const tree = state === 1 || state === 2, now = performance.now(), kk = 1 - Math.exp(-dt * 5.5), kc = 1 - Math.exp(-dt * 2.2);
    view.yaw += (view.tyaw + view.user + (tree ? 0.04 * Math.sin(t * 0.33) : 0) - view.yaw) * kc;
    view.pitch += (view.tpitch + view.userP - view.pitch) * kc;
    view.dist += (view.tdist - view.dist) * kc; view.cx += (view.tcx - view.cx) * kc; view.cy += (view.tcy - view.cy) * kc;
    const cz = tree ? -LZ * 0.6 : 0;
    camera.position.set(view.cx + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, view.cy - Math.sin(view.pitch) * view.dist, cz + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist);
    camera.lookAt(view.cx, view.cy, cz);
    nodes.forEach((n, i) => {
      const delay = state === 0 ? i * 0.07 : n.kind === 'trunk' ? 0 : 0.2 + i * 0.08;
      if ((now - t0) / 1000 > delay) { n.x += (n.tx - n.x) * kk; n.y += (n.ty - n.y) * kk; n.z += (n.tz - n.z) * kk; n.a += (n.ta - n.a) * kk; n.k += (n.tk - n.k) * kk; }
      n.mesh.position.set(n.x, n.y, n.z); n.mesh.scale.setScalar(n.k); n.mesh.quaternion.copy(camera.quaternion);          // 字永远正对镜头，转着看也读得清
      n.mesh.material.opacity = Math.min(1, n.a);
      n.qa += ((state === 2 ? 1 : 0) - n.qa) * kk; if (n.qm) n.qm.material.opacity = n.qa;
      n.ga += ((state === 3 ? 1 : 0) - n.ga) * kk; if (n.gm) { n.gm.material.opacity = n.ga; n.gm.scale.setScalar(1 / n.k); n.gm.position.y = -n.h0 / 2 - 0.1 - (n.gm.geometry.parameters.height / 2) / n.k; }          // 主干在一行里缩小了，下面的中文不跟着缩
    });
    // 主干下面一道光梁
    const trunk = D.en.map(byId).filter((n) => n.kind === 'trunk'), L = trunk[0], R = trunk[trunk.length - 1];
    const sp = tree ? Math.min(1, (now - t0) / 600) : 0;
    const by = L.y - L.h / 2 - 0.05, beam = [L.x - L.w / 2 - 0.5, by, 0, R.x + R.w / 2 + 0.5, by, 0];
    const bpts = []; for (let i = 0; i <= 23; i++) { const t2 = i / 23; bpts.push(beam[0] + (beam[3] - beam[0]) * t2, by, 0); }
    for (const l of [nodes.spine, nodes.spineGlow]) { l.geometry.setPositions(bpts); l.material.opacity += (sp * l.material.userData.max - l.material.opacity) * kk; }
    // 修饰挂回它说明的那个词
    for (const n of nodes) {
      if (!n.line) continue;
      const h = byId(n.head), clause = n.kind === 'clause';
      n.draw += ((tree ? 1 : 0) - n.draw) * Math.min(1, dt * 2.2);
      const a = clause ? { x: h.x - h.w / 2 + 0.3, y: h.y + h.h / 2, z: h.z } : { x: h.x - h.w / 2 + 0.45, y: h.y - h.h / 2 - 0.05, z: h.z };
      const b = clause ? { x: n.x + n.w / 2 - 0.4, y: n.y - n.h / 2, z: n.z } : { x: n.x - n.w / 2, y: n.y, z: n.z };
      const pts = curvePts(a, b, !clause);
      for (const l of [n.line, n.glowLine]) { l.geometry.setPositions(pts); l.geometry.instanceCount = Math.max(1, Math.round(23 * n.draw)); l.material.opacity = n.draw * l.material.userData.max; }
    }
    // 每一层后面一张淡淡的玻璃片
    const lv = [0, 1, 2].map((k) => nodes.filter((n) => (n.kind === 'trunk' ? 0 : n.kind === 'clause' ? -1 : n.lv) === k));
    sheets.forEach((s, k) => {
      const list = lv[k]; const on = tree && list.length ? 1 : 0;
      s.material.opacity += (on * 0.55 - s.material.opacity) * kk;
      if (!list.length) return;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const n of list) { x0 = Math.min(x0, n.x - n.w / 2); x1 = Math.max(x1, n.x + n.w / 2); y0 = Math.min(y0, n.y - n.h / 2); y1 = Math.max(y1, n.y + n.h / 2); }
      s.position.set((x0 + x1) / 2, (y0 + y1) / 2 + 0.12, list[0].z - 0.35); s.scale.set(x1 - x0 + 1.4, y1 - y0 + 1.3, 1);
    });
    renderer.render(scene, camera);
  });

  wrap.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; wrap.setPointerCapture?.(e.pointerId); });
  wrap.addEventListener('pointermove', (e) => { if (!drag) return; view.user = Math.max(-1.1, Math.min(1.1, view.user + (e.clientX - drag[0]) * 0.005)); view.userP = Math.max(-0.5, Math.min(0.4, view.userP + (e.clientY - drag[1]) * 0.003)); drag = [e.clientX, e.clientY]; });
  wrap.addEventListener('pointerup', () => { drag = null; });

  return {
    get on() { return wrap.classList.contains('on'); },
    open(data) {
      build(data); openAt = performance.now();
      nodes.forEach((n) => { n.x = 0; n.y = -4; n.z = 0; n.a = 0; n.draw = 0; n.qa = 0; n.ga = 0; });
      wrap.classList.add('on'); setState(0); view.yaw = 0; view.pitch = 0; view.dist = view.tdist; view.cx = view.tcx; view.cy = view.tcy;
      sfx?.swell(1.2, 0.35);
      setTimeout(() => { if (state === 0 && performance.now() - openAt > 1100) setState(1); }, 1500);          // 先排成一行停一下，再自己拆开
    },
    step(d) {
      const s = state === 0 ? 1 : state, n = s + d;
      if (n < 1 || n > (D.zh ? 3 : 2)) { this.close(); return false; }
      setState(n); return true;
    },
    close() { wrap.classList.remove('on'); state = -1; },
  };
}
