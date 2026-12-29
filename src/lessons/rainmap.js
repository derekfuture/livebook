// 初中地理 七上 第四章第三节 降水的变化与分布 · 世界年降水量的分布（课本第 82—83 页，图 4.21；活动：判读世界年降水量分布图）。
//
// 一个问题：地球上哪里雨多，哪里雨少？有没有规律？
// 课本给的是一张已经涂好颜色的图。这里反过来：拿一支雨量器在地球上走，走过的地方，一年的雨水留成一根水柱，图是自己走出来的。
//   1. 沿赤道走一圈，再沿北纬 75° 走一圈：赤道附近多，极地少；
//   2. 沿南回归线、北回归线从西往东走：大陆西岸少，东岸多；
//   3. 沿北纬 45° 横穿亚欧大陆：两头沿海多，中间内陆少；
//   4. 把全世界都量完：和课本的图对上，几条规律一眼看得出来；雨极、干极在哪里。
// 真的数据：GPCC 1991—2020 年平均（陆地，1° 一格）、南极洲用 GPCP。水柱的高和年降水量成正比，和雨量器里的水一样高。
// 示意：水柱、雨量器比真的大了很多；一格是一百来千米见方的平均，山地里一小片的特多、特少看不出来。
import * as THREE from 'three';
import { buttons } from './kit/ui.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { liveLabel, tell as speak } from './kit/livelabel.js';
import { sfx } from './kit/audio.js';
import { h } from '../ui/Panel.js';
import { ll2v, v2ll } from './kit/plates.js';
import { earthMaps } from '../live/WorldEarth.js';
import * as K from './kit/rain.js';

const D2R = Math.PI / 180, R = 0.1, CY = 0.123, UP = 54, PER = 1.35e-5, TUBE = 0.046, F = '"PingFang SC", "Songti SC", sans-serif', INK = '#1c2a44';
const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180, ease = (x) => x * x * (3 - 2 * x);
const V = (lon, lat, r = 1) => new THREE.Vector3(...ll2v(lat, lon)).multiplyScalar(r);
const START_TXT = '这是一支雨量器，站在赤道上。它能装下这个地方<b>一整年</b>的雨、雪化成的水。先选一条线走一走：<b>赤道</b>。也可以按住雨量器，自己拖着走。';
const NEED = ['eq', 'pole', 'trop', 'mid'];

export default {
  id: 'rainmap',
  fig: '图4.21',
  title: '世界年降水量的分布',
  flow: 'explore',
  ask: '地球上，哪里雨多，哪里雨少？有没有规律？',
  need: '拿雨量器走完赤道、北极地区、一条回归线、北纬 45°，再把全世界量完',
  conclusion: {
    page: 86,
    quote: '从世界年降水量分布图可以看出，世界年降水量分布有一定规律：赤道附近地区降水较多，两极地区降水较少；南、北回归线两侧，大陆西岸降水较少，大陆东岸降水较多；中纬度沿海地区降水较多，内陆地区降水较少。',
    why: '看世界年降水量分布图，先比不同的纬度：赤道附近多，大多在 1000 毫米以上；两极少，大多在 500 毫米以下，南极洲大多还不到 200 毫米。再比同一条纬线上：回归线附近，比大陆的西岸和东岸；中纬度，比沿海和内陆。<br>课本下一节说：距海近的地方降水多，距海远的地方降水少。北纬 45° 这条线上，总的来看，往大陆里面走雨变少，说的就是这件事。<br>规律说的是大多数地方，也有例外：非洲、阿拉伯半岛的北回归线附近，从西到东都很干。',
    src: '课本第 82—83 页 · 第四章 第三节 降水的变化与分布',
  },

  create({ tag, camera }) {
    const root = new THREE.Group(), rig = new THREE.Group(), turn = new THREE.Group(); rig.position.set(0, CY, -0.02); root.add(rig); rig.add(turn);
    const fresh = () => ({ lon: -62, lat: 0.5, line: null, auto: 0, dir: 1, done: {}, best: {}, world: false, free: false });
    const S = { ...fresh(), wt: 0, vlon: -62, vlat: 0.5, water: 0, lift: 0, drag: null, moved: false, in: 1 };
    let W = null, clock = 0, lastLon = null, spoke = '';
    const M = earthMaps(), lamp = { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() };

    // ---- 地球 ----
    const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 88), new THREE.ShaderMaterial({
      uniforms: { day: { value: M.day }, lamp, k: { value: 1 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D day; uniform vec3 lamp; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vec3 n = normalize(vN), v = normalize(vV), c = texture2D(day, vUv).rgb; float d = max(dot(n, lamp), 0.0), g = dot(c, vec3(0.3, 0.55, 0.15));
          float sea = smoothstep(1.05, 1.5, c.b / max(c.r, 0.02)); vec3 quiet = mix(vec3(g) * 0.7 + vec3(0.30, 0.29, 0.26), vec3(0.09, 0.27, 0.42) + g * 0.25, sea);          // 陆地、海洋都放淡，水柱的颜色才看得清
          c = mix(c, quiet, k * 0.85) * (0.60 + 0.68 * d); c += vec3(0.35, 0.62, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.35;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })); turn.add(globe);

    // ---- 水柱：一根一格，根都立在地面上，往上长 ----
    const colorOf = (v) => new THREE.Color(K.CLASS[K.classOf(v)][1]);
    const barsMesh = (max, rad, tall = 1) => {
      const g = new THREE.InstancedBufferGeometry(), b = new THREE.CylinderGeometry(rad, rad * 1.06, 1, 8, 1).translate(0, 0.5, 0); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal);
      const at = new Float32Array(max * 3), col = new Float32Array(max * 3), hb = new Float32Array(max * 2); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('col', new THREE.InstancedBufferAttribute(col, 3)); g.setAttribute('hb', new THREE.InstancedBufferAttribute(hb, 2)); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 2);
      const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, lamp, fade: { value: 1 } },
        vertexShader: `uniform float t; uniform float fade; attribute vec3 at; attribute vec3 col; attribute vec2 hb; varying vec3 vC; varying vec3 vN; varying float vK;
          void main(){ vec3 n = normalize(at), e = normalize(cross(abs(n.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), n)), f = cross(e, n); float g = clamp((t - hb.y) / 0.45, 0.0, 1.0); g = 1.0 - pow(1.0 - g, 3.0);
            float s = g > 0.0 ? 1.0 : 0.0; vec3 p = n * (${R.toFixed(4)} - 0.0006 + position.y * (hb.x * g * fade + 0.0012)) + (e * position.x + f * position.z) * s * (0.2 + 0.8 * fade);
            vC = col; vK = position.y; vN = normalize(mat3(modelMatrix) * (e * normal.x + f * normal.z + n * normal.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); if (s * fade < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
        fragmentShader: 'uniform vec3 lamp; varying vec3 vC; varying vec3 vN; varying float vK; void main(){ float d = max(dot(normalize(vN), lamp), 0.0); vec3 c = vC * (0.86 + 0.42 * d) * (0.80 + 0.26 * vK); gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' });
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.raycast = () => {}; m.userData.noFrame = true; turn.add(m); let n = 0;
      return { mesh: m, mat, clear() { n = 0; g.instanceCount = 0; }, add(lon, lat, v, born) { if (n >= max) return; V(lon, lat).toArray(at, n * 3); colorOf(v).toArray(col, n * 3); hb[n * 2] = v * PER * tall; hb[n * 2 + 1] = born; n++; g.instanceCount = n; for (const k of ['at', 'col', 'hb']) g.attributes[k].needsUpdate = true; } };
    };
    const mine = barsMesh(700, 0.00145), all = barsMesh(6000, 0.0013, innerWidth <= 760 ? 0.4 : 0.55), cells = K.world(); for (const [lo, la, v] of cells) all.add(lo, la, v, (Math.abs(la) / 90) * 2.6);          // 从赤道往两极一圈圈长出来
    all.mat.uniforms.t.value = -1;

    // ---- 正在走的那条纬线 ----
    const lineM = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, depthWrite: false }), lines = {};
    for (const id in K.ROUTES) { const la = K.ROUTES[id].lat * D2R, m = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0012 * Math.cos(la), 0.0004, 6, 200).rotateX(Math.PI / 2), lineM); m.position.y = R * 1.0012 * Math.sin(la); m.raycast = () => {}; m.visible = false; turn.add(m); lines[id] = m; }

    // ---- 雨量器：玻璃筒、刻度、水；头上一朵云，雨多下得密 ----
    const gauge = new THREE.Group(); turn.add(gauge); const RG = 0.0056;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(RG, RG, TUBE, 40, 1, true).translate(0, TUBE / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(mix(vec3(0.86, 0.94, 0.98), vec3(1.0), r), 0.14 + 0.62 * r); }' })); glass.renderOrder = 6;
    const rimM = new THREE.MeshStandardMaterial({ color: 0x9fb6c6, metalness: 0.25, roughness: 0.4 }), rim = new THREE.Mesh(new THREE.TorusGeometry(RG, 0.0005, 8, 40).rotateX(Math.PI / 2).translate(0, TUBE, 0), rimM), foot = new THREE.Mesh(new THREE.CylinderGeometry(RG * 1.15, RG * 1.35, 0.0018, 40).translate(0, 0.0009, 0), rimM);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(RG * 0.9, RG * 0.9, 1, 32).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x2f9fe6, transparent: true, opacity: 0.88, roughness: 0.2, emissive: 0x0b3f66, emissiveIntensity: 0.4 })); water.position.y = 0.0018; water.renderOrder = 5;
    const ticks = new THREE.Group(), tickM = new THREE.MeshBasicMaterial({ color: 0x24506f }); for (let v = 500; v * PER < TUBE - 0.002; v += 500) { const t = new THREE.Mesh(new THREE.TorusGeometry(RG * 1.01, v % 1000 ? 0.00012 : 0.0002, 6, 40, Math.PI * (v % 1000 ? 0.25 : 0.5)).rotateX(Math.PI / 2).rotateY(-Math.PI * 0.62), tickM); t.position.y = 0.0018 + v * PER; ticks.add(t); }
    gauge.add(foot, water, ticks, glass, rim); gauge.traverse((o) => { o.raycast = () => {}; o.userData.noFrame = true; });
    // 云：一团团的，底是平的；雨多就大、就暗
    const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x8fa3b5, emissiveIntensity: 0.35 }), cloud = new THREE.Group(); cloud.position.y = 0.06; gauge.add(cloud);
    for (const [x, y, z, r] of [[0, 3.2, 0, 4.2], [-4.2, 2.2, 0.4, 3.1], [4.3, 2.3, -0.3, 3.2], [-1.8, 4.9, -0.8, 3], [2.2, 4.6, 0.8, 2.8], [-7, 1.3, 0, 1.9], [7.1, 1.3, 0.3, 2], [0.4, 2, 2.8, 2.8], [-3, 1.6, 2.4, 2.2], [3.2, 1.6, 2.4, 2.2]]) { const g = new THREE.SphereGeometry(r * 0.001, 24, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -y * 0.001)); g.computeVertexNormals(); const m = new THREE.Mesh(g, cloudM); m.position.set(x * 0.001, y * 0.001, z * 0.001); m.raycast = () => {}; m.userData.noFrame = true; cloud.add(m); }
    const DN = 90, drops = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.00016, 0.00016, 0.0026, 5), new THREE.MeshBasicMaterial({ color: 0x7cc4ee, transparent: true, opacity: 0.85 }), DN), seed = Array.from({ length: DN }, (_, i) => [((i * 0.618034) % 1) * Math.PI * 2, Math.sqrt((i * 0.754878) % 1), (i * 0.569841) % 1]); drops.frustumCulled = false; drops.raycast = () => {}; drops.userData.noFrame = true; gauge.add(drops);
    // 取景用的占位：地球上面给雨量器和云留出地方
    { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.004), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.position.set(0, CY + (R + 0.074) * Math.sin(UP * D2R), 0.07); m.raycast = () => {}; m.renderOrder = -5; root.add(m); }

    // ---- 字 ----
    const big = innerWidth <= 760 || innerHeight <= 500 ? 1.4 : 1, read = liveLabel(root, 0.0118 * big, { px: 58, paper: '#8fc3e4' }), hint = liveLabel(root, 0.0112 * big, { px: 54, paper: '#d9cfb8' }), names = [0, 1, 2].map(() => liveLabel(root, 0.0084 * big, { px: 56 }));
    const wet = airLabel(root, '世界“雨极”：乞拉朋齐', { h: 0.0082 * big, color: '#125a94', dim: 0 }), dry = airLabel(root, '世界“干极”：阿塔卡马沙漠', { h: 0.0082 * big, color: '#a8480e', dim: 0 }), live = [read, hint, ...names], air = [wet, dry];
    const pin = (lo, la, c) => { const g = new THREE.Group(), n = V(lo, la); g.position.copy(n).multiplyScalar(R); g.quaternion.setFromUnitVectors(Y, n); const s = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 16, 12).translate(0, 0.052, 0), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.35 })), p = new THREE.Mesh(new THREE.CylinderGeometry(0.0003, 0.0003, 0.052, 6).translate(0, 0.026, 0), rimM); s.raycast = p.raycast = () => {}; s.userData.noFrame = p.userData.noFrame = true; g.add(s, p); g.visible = false; turn.add(g); return g; }, wetP = pin(91.7, 25.3, 0x1c9b4e), dryP = pin(-69.3, -24.5, 0xd23b1e);
    const badge = noteBadge(tag, '示意：雨量器、水柱比真的大了很多，水柱的高和年降水量成正比；数据是 1991—2020 年的平均（陆地 GPCC，南极洲 GPCP），一格是一百来千米见方的平均，所以乞拉朋齐这样一小片特别多的地方，柱子没有实际那么高；海上不量');

    const say = (t) => W && speak(W.ui, t);
    const finished = (id) => (id === 'trop' ? S.done.south || S.done.north : S.done[id]);
    const pct = (x) => `${Math.round(x * 10)} 成`;
    /** 走完一条线，说这条线上看到了什么（数都从数据里算） */
    const tell = (id) => {
      const e = (k) => K.ends(id, K.ROUTES[id].land[k]);
      if (id === 'eq') return `赤道走完了：<b>柱子几乎根根都高</b>，九成地方在 1000 毫米以上。只有非洲东岸矮一些。${S.done.pole ? '和北极地区比，差得很远。' : '再去<b>北极地区</b>比一比。'}`;
      if (id === 'pole') return `北极地区走完了：<b>柱子都很矮</b>，都不到 500 毫米，四成多不到 200。${S.done.eq ? '和赤道比，差得很远。' : '再去<b>赤道</b>比一比。'}`;
      if (id === 'south') return `三块大陆都一样：<b>西岸少，东岸多</b>。南美洲西岸${K.say(e(0).west)} 毫米，东岸${K.say(e(0).east)}；非洲西岸${K.say(e(1).west)}，东岸${K.say(e(1).east)}；澳大利亚西岸${K.say(e(2).west)}，东岸${K.say(e(2).east)}。`;
      if (id === 'north') return `北美洲西岸${K.say(e(0).west)} 毫米，东岸${K.say(e(0).east)}，也是<b>东边多</b>；亚洲到了东边的台湾岛，多到${K.say(e(2).east)}。可是非洲和阿拉伯半岛，从西到东<b>都很干</b>，那里是大片沙漠。规律说的是大多数地方。`;
      return `<b>两头高，中间低</b>。西边沿海${K.say(e(0).west)} 毫米，总的来看，越往内陆越少，最少的地方${K.say(e(0).min)}；到了东边的岛屿和沿海，又多起来，${K.say(e(0).east)}。`;
    };
    const drawLog = () => {
      if (!W) return; const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t)));
      if (S.done.eq) r('赤道附近：', '降水多，九成地方在 1000 毫米以上'); if (S.done.pole) r('北极地区：', '降水少，都在 500 毫米以下，四成多不到 200 毫米');
      if (S.done.south) r('南回归线附近：', '大陆西岸少，东岸多，三块大陆都这样'); if (S.done.north) r('北回归线附近：', '北美洲、亚洲东边多；非洲和阿拉伯半岛从西到东都干');
      if (S.done.mid) r('北纬 45°，亚欧大陆：', '沿海多，内陆少'); if (S.done.world) r('全世界：', '赤道附近大多在 1000 毫米以上；两极大多在 500 毫米以下，南极洲大多还不到 200。几条规律和课本的图对得上');
      if (!rows.length) rows.push(h('div', { class: 'tl-row' }, h('small', {}, '还没有。先选一条线走一走。'))); W.log.replaceChildren(...rows);
      Object.keys(K.ROUTES).forEach((id, i) => { const t = `${S.done[id] ? '✓ ' : ''}${W.names[i]}`; if (W.line.btns[i].textContent !== t) W.line.btns[i].textContent = t; W.line.btns[i].classList.toggle('ghost', S.line !== id); });
      W.line.btns[5].classList.toggle('ghost', !!S.line || S.world);
      W.act.btns[0].textContent = S.world ? '收起全世界的水柱' : '把全世界都量完'; if (NEED.every(finished) && S.done.world) W.ui.unlock();
    };

    // ---- 走 ----
    const planted = new Set();
    const plant = (lon, lat, v, id) => { const k = `${id}|${Math.round(lon / K.STEP)}|${Math.round(lat / 2)}`; if (planted.has(k)) return; planted.add(k); mine.add(lon, lat, v, clock); if (id !== 'free') { const L = K.along(id).length, n = (S.best[id] = (S.best[id] || 0) + 1); if (n >= L - 1 && !S.auto && !S.done[id]) { S.done[id] = true; sfx.ding(760, { gain: 0.04 }); say(tell(id)); drawLog(); } } drawChart(); };
    const grid = {}; for (const id in K.ROUTES) grid[id] = K.along(id);
    /** 雨量器到了 (lon, lat)：在线上就把经过的格子都立起来 */
    const goTo = (lon, lat) => {
      const from = S.lon; S.lon = wrap(lon); S.lat = lat;
      if (S.line) { const a = Math.min(from, S.lon), b = Math.max(from, S.lon); if (b - a < 60) for (const [x, v] of grid[S.line]) if (x >= a - 0.05 && x <= b + 0.05) plant(x, S.lat, v, S.line); }
      else { const v = K.mm(S.lon, S.lat); if (v !== null && S.drag) plant(Math.round(S.lon / 2) * 2, Math.round(S.lat / 2) * 2, K.mm(Math.round(S.lon / 2) * 2, Math.round(S.lat / 2) * 2) ?? v, 'free'); }
    };
    const pick = (id) => {
      const r = K.ROUTES[id]; if (S.world) setWorld(false); S.line = id; S.free = false; S.moved = true; S.lon = r.from; S.lat = r.lat; S.auto = 1; S.wait = 0.9; S.spin = false; spoke = '';
      say({ eq: '沿着<b>赤道</b>从西往东走，看留下的水柱有多高。', pole: '到了<b>北纬 75°</b>，北极附近。这里的雪比雨多，化成水再量。', south: '沿<b>南回归线</b>从西往东，要穿过三块大陆。每一块，比一比<b>西岸和东岸</b>。', north: '沿<b>北回归线</b>从西往东，先到北美洲，再到非洲、亚洲。每一块，比一比<b>西岸和东岸</b>。', mid: '沿<b>北纬 45°</b>，从大西洋边一直走到太平洋边。看<b>沿海和内陆</b>有什么不同。' }[id]); drawLog(); drawChart();
    };
    const loose = () => { if (S.world) setWorld(false); Object.assign(S, { line: null, auto: 0, free: false, moved: false, wait: 0 }); if (K.mm(S.lon, S.lat) === null) Object.assign(S, { lon: 105, lat: 35 }); say('按住雨量器，往哪里拖都行。松开手，看这个地方一年有多少。'); drawLog(); drawChart(); };
    const setWorld = (on) => {
      S.world = on; S.auto = 0; S.free = false; if (on) { S.wt = -0.2; S.free = true; S.spin = true; S.done.world = true; S.line = null; say('全世界都量完了。地球自己在转，你也可以<b>按住它转</b>：赤道附近，柱子大多又高又蓝、又高又绿；回归线附近，大陆西边是橙色的矮柱；亚欧大陆中间一大片都矮。再转到南极洲看看：那里大多不到 200 毫米。'); } drawLog(); drawChart();
    };

    // ---- 侧栏：沿这条线的剖面，颜色和图例一样 ----
    const drawChart = () => {
      if (!W) return; const c = W.chart, g = c.getContext('2d'), w = c.width, H = c.height, id = S.line; g.clearRect(0, 0, w, H); W.chartT.textContent = id ? `${K.ROUTES[id].name}，从西到东（毫米）` : '沿线的年降水量（毫米）'; W.box.hidden = !id; if (!id) return;
      const r = K.ROUTES[id], L = 66, B = 50, top = 3500, x = (lo) => L + ((lo - r.from + 2) / (r.to - r.from + 4)) * (w - L - 12), y = (v) => H - B - (Math.min(v, top) / top) * (H - B - 14); g.font = `500 19px ${F}`; g.textBaseline = 'middle';
      for (const v of [0, 1000, 2000, 3000]) { g.strokeStyle = '#ddd5c2'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, y(v)); g.lineTo(w - 12, y(v)); g.stroke(); g.fillStyle = '#6b6454'; g.textAlign = 'right'; g.fillText(String(v), L - 8, y(v)); }
      const bw = Math.max(2, x(K.STEP) - x(0) - 1); for (const [lo, v] of grid[id]) { if (!planted.has(`${id}|${Math.round(lo / K.STEP)}|${Math.round(r.lat / 2)}`)) continue; g.fillStyle = K.CLASS[K.classOf(v)][1]; const y0 = y(v); g.fillRect(x(lo) - bw / 2, y0, bw, H - B - y0); g.fillStyle = 'rgba(40,50,60,0.35)'; g.fillRect(x(lo) - bw / 2, y0, bw, 2); }
      g.textAlign = 'center'; g.fillStyle = '#4b5263'; for (const [a, b, n] of r.land) { const xa = x(a), xb = x(b); g.fillStyle = '#b9a37a'; g.fillRect(xa, H - B + 5, xb - xa, 5); g.fillStyle = '#4b5263'; const tw = g.measureText(n).width; g.fillText(n, clamp((xa + xb) / 2, L + tw / 2 - 30, w - 8 - tw / 2), H - B + 28); }
      if (Math.abs(S.lat - r.lat) < 0.6) { g.fillStyle = '#c4201a'; const X0 = x(S.lon); g.beginPath(); g.moveTo(X0, H - B + 2); g.lineTo(X0 - 7, H - B + 14); g.lineTo(X0 + 7, H - B + 14); g.fill(); }
    };

    const q = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), cam = new THREE.Vector3(), low = new THREE.Vector3(), m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc = new THREE.Vector3();
    const put = (l, p, r, on, min = 0.1) => { v3.copy(p).multiplyScalar(r).applyQuaternion(turn.quaternion).add(rig.position); l.position.copy(v3); const f = v1.copy(p).applyQuaternion(turn.quaternion).dot(cam); (l.show || l.setOn).call(l, on && f > min); };
    let cur = 0, chartKey = '';
    const layout = (dt) => {
      const k = Math.min(1, dt * 3.2); clock += dt; mine.mat.uniforms.t.value = clock; root.updateWorldMatrix(true, false); cam.copy(camera.position); root.worldToLocal(cam).sub(rig.position).normalize(); S.in = Math.min(1, S.in + dt / 0.8); globe.material.uniforms.k.value = ease(S.in);
      // 朝向：雨量器走到哪，地球就转到哪，让它站在上面偏前，水柱侧着看得见高低
      if (!S.free) { if (!S.drag) { const d = wrap(S.lon - S.vlon); S.vlon = wrap(S.vlon + d * k); } else { const d = wrap(S.lon - S.vlon); if (Math.abs(d) > 30) S.vlon = wrap(S.vlon + Math.sign(d) * (Math.abs(d) - 30) * k); } S.vlat += (S.lat - S.vlat) * k; }
      if (S.world && S.spin) { S.up += (20 - S.up) * k * 0.6; S.vlat += (14 - S.vlat) * k * 0.6; S.vlon = S.wt < 2.2 ? wrap(S.vlon + wrap(25 - S.vlon) * k * 0.6) : wrap(S.vlon + dt * 11); }          // 全世界的水柱长出来以后，地球自己慢慢转一圈；手一碰就停
      const up = S.free ? S.up : (S.up = UP - (S.vlat < 0 ? -S.vlat * 0.5 : 0)); turn.quaternion.setFromAxisAngle(X, (S.vlat - up) * D2R).multiply(q.setFromAxisAngle(Y, -(S.vlon + 90) * D2R));
      const n = V(S.lon, S.lat), v = K.mm(S.lon, S.lat), show = !S.world && S.in > 0.5; cur = v; S.lift += ((v === null || S.wait > 0 ? 1 : 0) - S.lift) * Math.min(1, dt * 6);
      gauge.position.copy(n).multiplyScalar(R + 0.006 * S.lift); gauge.quaternion.setFromUnitVectors(Y, n); S.g = (S.g ?? 1) + ((show ? 1 : 0) - (S.g ?? 1)) * k * 1.6; gauge.visible = S.g > 0.02; gauge.scale.setScalar(Math.max(0.001, S.g));
      S.water += ((v ?? 0) - S.water) * Math.min(1, dt * 9); water.scale.y = Math.max(0.0002, Math.min(TUBE - 0.0022, S.water * PER)); water.visible = S.water > 2; cloudM.color.set(0xffffff).lerp(new THREE.Color(0x8494a6), clamp(S.water / 3000, 0, 1)); cloud.visible = S.water > 60;
      const cs = clamp(0.45 + S.water / 2600, 0.45, 1.05); cloud.scale.setScalar(cs * 1.1); drops.count = Math.round(DN * clamp(S.water / 2600, 0, 1)); if (drops.count) { for (let i = 0; i < drops.count; i++) { const [a, r, p] = seed[i], f = (clock * 1.7 + p) % 1; m4.compose(v2.set(Math.cos(a) * r * RG * 0.85, 0.06 - f * (0.06 - water.scale.y), Math.sin(a) * r * RG * 0.85), qq.identity(), sc.setScalar(1)); drops.setMatrixAt(i, m4); } drops.instanceMatrix.needsUpdate = true; }
      lineM.opacity += ((S.line ? 0.9 : 0) - lineM.opacity) * k; for (const id in lines) lines[id].visible = S.line === id && lineM.opacity > 0.03;
      S.wt = S.world ? S.wt + dt : S.wt; all.mat.uniforms.t.value = S.wt; const fw = all.mat.uniforms.fade; fw.value += ((S.world ? 1 : 0) - fw.value) * k; all.mesh.visible = fw.value > 0.02; const fm = mine.mat.uniforms.fade; fm.value += ((S.world ? 0 : 1) - fm.value) * k; mine.mesh.visible = fm.value > 0.02;
      const done = S.world && S.wt > 3; wetP.visible = dryP.visible = done; put(wet, V(91.7, 25.3), R + 0.052, done, innerWidth <= 760 ? 0.8 : 0.3); wet.position.y += 0.011; put(dry, V(-69.3, -24.5), R + 0.052, done, innerWidth <= 760 ? 0.8 : 0.3); dry.position.y += 0.011;
      // 字：读数跟着雨量器；走线的时候写上大陆的名字
      put(read, n, R + 0.05, show && v !== null && S.lift < 0.5, -0.5); { const r = big > 1 && read.position.x > 0.03; read.position.x += r ? -0.0135 : 0.0135; read.align = r ? 1 : 0; } if (v !== null) read.set([[`${K.say(v)} 毫米`, '#125a94', 800]]);
      const rt = S.line && K.ROUTES[S.line]; names.forEach((l, i) => { const a = rt?.land[i]; if (a) { l.set([[a[2], INK, 700]]); put(l, V((a[0] + a[1]) / 2, S.line === 'pole' ? rt.lat - 9 : rt.lat - 15), R * 1.03, show, 0.45); } else l.show(false); });
      low.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(-R * 0.9).addScaledVector(cam, R * 0.6).add(rig.position); hint.position.copy(low); hint.set([[S.world ? '转一转地球' : '按住雨量器拖着走', INK, 700]]).show(S.in > 0.9 && (S.world ? S.wt > 3 && S.spin : !S.moved));
      low.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(-R * 0.8).addScaledVector(v1.setFromMatrixColumn(camera.matrixWorld, 0), -R * 0.98).add(rig.position); badge.loc(root, low.x, low.y, low.z); const ck = `${S.line}|${Math.round(S.lon)}`; if (ck !== chartKey) { chartKey = ck; drawChart(); }
    };

    // ---- 手：按住雨量器拖；按住别处转地球 ----
    const cv = () => document.getElementById('c'), ball = new THREE.Sphere(); let x0 = 0, y0 = 0;
    const hitAt = (rc) => { root.updateWorldMatrix(true, true); globe.getWorldPosition(ball.center); ball.radius = R * globe.getWorldScale(v1).x; const p = rc.ray.intersectSphere(ball, v2); return p ? turn.worldToLocal(p.clone()).normalize() : null; };
    const A = new THREE.Vector3(), B = new THREE.Vector3(), onGauge = (rc) => { if (!gauge.visible || S.world) return false; gauge.updateWorldMatrix(true, false); gauge.localToWorld(A.set(0, 0, 0)); gauge.localToWorld(B.set(0, 0.074, 0)); return rc.ray.distanceSqToSegment(A, B) < (0.011 * big * gauge.getWorldScale(v3).x) ** 2; };
    const pointer = {
      down(rc, e) { x0 = e?.clientX ?? 0; y0 = e?.clientY ?? 0; if (onGauge(rc)) { S.drag = 'gauge'; S.auto = 0; S.moved = true; S.free = false; S.wait = 0; } else if (hitAt(rc)) { S.drag = 'turn'; S.res = S.auto > 0; S.spin = false; } else return false; if (cv()) cv().style.cursor = 'grabbing'; return true; },
      move(rc, e) {
        if (!S.drag) { if (cv()) cv().style.cursor = onGauge(rc) || hitAt(rc) ? 'grab' : ''; return false; }
        const x = e?.clientX ?? x0, y = e?.clientY ?? y0, d = globe.getWorldPosition(v1).distanceTo(camera.position), px = (2 * d * Math.tan((camera.fov * D2R) / 2)) / innerHeight / (R * globe.getWorldScale(v3).x) / D2R;
        if (S.drag === 'turn') { if (!S.free && Math.hypot(x - x0, y - y0) > 0) { S.free = true; S.auto = 0; } S.vlon = wrap(S.vlon - (x - x0) * px); S.vlat = clamp(S.vlat + (y - y0) * px, -88, 88); }
        else if (S.line) { const r = K.ROUTES[S.line], cs = Math.max(0.3, Math.cos(S.lat * D2R)); goTo(clamp(S.lon + ((x - x0) * px) / cs, r.from, r.to), r.lat); }
        else { const cs = Math.max(0.3, Math.cos(S.lat * D2R)); goTo(S.lon + ((x - x0) * px) / cs, clamp(S.lat - (y - y0) * px * 1.3, -85, 83)); }
        x0 = x; y0 = y; return true;
      },
      up() { if (!S.drag) return false; const d = S.drag; S.drag = null; if (cv()) cv().style.cursor = ''; if (S.line && !S.done[S.line]) { if (d === 'turn') { if (S.res && !S.auto) Object.assign(S, { auto: 1, wait: 0.8, free: false }); } else say(`接着往东拖，走完${K.ROUTES[S.line].name}；也可以再点一次“${K.ROUTES[S.line].name}”，让它自己走。`); } if (d === 'gauge' && !S.line) { const v = K.mm(S.lon, S.lat); say(v === null ? '这里是海，只量陆地上的。往陆地上拖。' : `这里一年${K.say(v)} 毫米。${v < 200 ? '很干。' : v > 2000 ? '雨很多。' : ''}`); } return true; },
    };
    const reset = () => { Object.assign(S, fresh(), { moved: false, drag: null, wait: 0, best: {}, done: {} }); planted.clear(); mine.clear(); W?.ui.relock?.(); drawLog(); drawChart(); say(START_TXT); };
    layout(0);
    const skip = () => { for (let i = 0; i < 4000 && S.auto; i++) step(0.03); };
    const step = (d) => { if (S.wait > 0) { S.wait -= d; return; } if (!S.auto || !S.line) return; const r = K.ROUTES[S.line], sea = K.mm(S.lon, S.lat) === null, l = grid[S.line], to = l[l.length - 1][0], nx = Math.min(to, S.lon + d * (sea ? 95 : 21)); goTo(nx, r.lat); if (nx >= to) { S.auto = 0; if (!S.done[S.line]) { S.done[S.line] = true; sfx.ding(760, { gain: 0.04 }); } say(tell(S.line)); drawLog(); } };

    return {
      debug: { S, K, pick, setWorld, skip, turn, gauge, qa: [
        { name: '沿赤道走', run: () => W.line.btns[0].click(), wait: 5 }, { name: '走完', run: skip, wait: 1.5 },
        { name: '去北极地区', run: () => W.line.btns[1].click(), wait: 4 }, { name: '走完', run: skip, wait: 1.5 },
        { name: '沿南回归线走', run: () => W.line.btns[2].click(), wait: 3 }, { name: '走完', run: skip, wait: 1.5 },
        { name: '沿北回归线走', run: () => W.line.btns[3].click(), wait: 1 }, { name: '走完', run: skip, wait: 1.5 },
        { name: '沿北纬 45° 走', run: () => W.line.btns[4].click(), wait: 6 }, { name: '走完', run: skip, wait: 1.5 },
        { name: '核对：五条都走完', run: () => { if (Object.keys(S.done).length !== 5) throw new Error(JSON.stringify([S.done, S.best])); } },
        { name: '把全世界都量完', run: () => W.act.btns[0].click(), wait: 5 },
        { name: '转到南极洲', run: () => { S.free = true; S.vlat = -70; S.spin = false; S.up = 20; S.vlon = 40; }, wait: 1 },
        { name: '转到亚洲', run: () => { S.vlat = 28; S.up = 20; S.vlon = 90; }, wait: 1 },
        { name: '收起', run: () => W.act.btns[0].click(), wait: 1.5 },
        { name: '重来', run: () => W.act.btns[1].click(), wait: 1.5 },
        { name: '核对：全部还原', run: () => { if (planted.size || Object.keys(S.done).length || S.line) throw new Error('没有还原'); } },
      ] },
      group: root,
      globe,
      arrive: () => { S.in = 0; S.g = 0; layout(0); },
      card: false,
      emerge: 'flat',
      size: { w: 0.36, d: 0.26, h: 0.265 },
      view: { elev: 20, azim: 0, lookY: 0.5, frameMargin: 1.1 },
      pointer,
      save: () => ({ done: { ...S.done }, line: S.line, lon: S.lon, lat: S.lat, world: S.world, moved: S.moved, planted: [...planted] }),
      restore: (o) => { planted.clear(); mine.clear(); S.best = {}; Object.assign(S, { done: { ...o.done }, line: o.line, lon: o.lon, lat: o.lat, vlon: o.lon, vlat: o.lat, moved: o.moved, auto: 0 }); for (const k of o.planted) { const [id, a, b] = k.split('|'); if (id === 'free') { const v = K.mm(a * 2, b * 2); planted.add(k); if (v !== null) mine.add(a * 2, b * 2, v, clock); } else for (const [x, v] of grid[id]) if (String(Math.round(x / K.STEP)) === a) { planted.add(k); S.best[id] = (S.best[id] || 0) + 1; mine.add(x, K.ROUTES[id].lat, v, clock); } } if (o.world) setWorld(true); drawLog(); drawChart(); if (o.line && !o.done[o.line]) Object.assign(S, { auto: 1, wait: 1 }); say('接着刚才的。'); },
      mount(ui) {
        const log = h('div', { class: 'timeline' }), chart = h('canvas', { width: 680, height: 280, style: 'width:100%;display:block;margin:2px 0 6px' }), chartT = h('div', { class: 'bar-title' }), box = h('div', {}, chartT, chart), lab = ['赤道', '北极地区', '南回归线', '北回归线', '北纬 45°'];
        const line = buttons(Object.keys(K.ROUTES).map((id) => ({ text: K.ROUTES[id].name, ghost: true, onClick: () => pick(id) })).concat({ text: '自己拖着量', ghost: true, onClick: loose })), act = buttons([{ text: '把全世界都量完', onClick: () => { setWorld(!S.world); S.spin = S.world; if (!S.world) S.up = UP, say('水柱收起来了。接着选一条线走，或者自己拖着雨量器到处量。'); } }, { text: '重来', ghost: true, onClick: reset }]);
        const key = h('div', { class: 'note', html: `年降水量（毫米）：${K.CLASS.map(([, c, t]) => `<span style="white-space:nowrap;margin-right:7px"><span style="display:inline-block;width:11px;height:11px;border-radius:2px;background:${c};vertical-align:-1px;margin:0 3px 0 0;box-shadow:inset 0 0 0 1px rgba(60,50,30,.25)"></span>${t}</span>`).join(' ')}<br>海上没有量，所以没有柱子。` });
        ui.controls.append(h('div', { class: 'bar-title' }, '沿哪条线走'), line.el, box, key, act.el); ui.data.append(h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W = { ui, log, chart, chartT, box, line, act, names: lab }; drawLog(); drawChart(); layout(0); say(START_TXT);
      },
      update(dt) { const d = Math.min(dt, 0.05); step(d); layout(d); live.forEach((l) => l.tick(d)); air.forEach((l) => l.tick(d)); },
      dispose() { live.forEach((l) => l.material.map?.dispose()); },
    };
  },
};
