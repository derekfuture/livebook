// 初中地理 七上 第三章第三节 海陆的变迁 · 大陆漂移（课本第 59—61 页，图 3.21 争论、图 3.22 难道是巧合、图 3.23 大陆漂移、图 3.24 古老地层、图 3.25 中龙化石）。
//
// 一个问题：大西洋两岸的海岸线那么像，是巧合吗？
// 整个地球落在书上，大陆是一块块能推动的陆地。课本这一段的来由按顺序走：
//   1. 看出两岸轮廓相似（图 3.22）→ 自己把南美洲推过去，凸出的部分正好对上凹进的部分；
//   2. 光是轮廓像，可能是巧合（图 3.21 的争论）→ 看地层、看化石：拼上以后，像撕破的报纸，字和行都对得上（图 3.24、3.25）；
//   3. 那就倒回 2 亿年前：各大洲连成一块；再让时间往前走，看它怎么裂开、漂移，大西洋怎么从没有到有、越来越宽（图 3.23）；
//   4. 漂得多快：量两岸的距离，除以时间，每年几厘米。
// 真的数据：岸线和各大陆每 500 万年的位置（GPlates，Müller 等 2019）、中龙化石的产地（Paleobiology Database）、地形晕渲（ETOPO1）；古老地层照课本图 3.24 描。
// 示意：大陆的厚度放大了很多；亚欧大陆当成一整块（那时有些部分还没有拼上）；海面不画今天的海底地形，只画出海面以下的大陆边缘（水深不到 2000 米，ETOPO1）；形状都用今天的海岸线。
import * as THREE from 'three';
import { seg, buttons } from './kit/ui.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { liveLabel, tell } from './kit/livelabel.js';
import { sfx } from './kit/audio.js';
import { h } from '../ui/Panel.js';
import { earthMaps } from '../live/WorldEarth.js';
import * as K from './kit/drift.js';
import landUrl from './data/drift_land.png?url';
import shelfUrl from './data/drift_shelf.png?url';
import strataUrl from './data/drift_strata.png?url';

const D2R = Math.PI / 180, R = 0.1, HT = 0.0023, CY = 0.121, ELEV = 20, MAX = 200;
const INK = '#1c2a44', GOLD = '#c07a00', ORANGE = 0xf08a1e, F = '"PingFang SC", "Songti SC", sans-serif';
const { V, FIT, pose } = K, Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), ease = (x) => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const NAME = { SAM: ['南美洲', -59, -13], AFR: ['非洲', 23, 17], NAM: ['北美洲', -102, 45], EUR: ['亚欧大陆', 78, 53], IND: ['印度半岛', 79, 19], AUS: ['澳大利亚', 134, -25], ANT: ['南极洲', 60, -78] };
const yi = (t) => (t < 0.5 ? '现在' : t >= 99.5 ? `${(t / 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')} 亿年前` : `${Math.round(t) * 100} 万年前`), km = (d) => `${Math.round(d / 100) * 100} 千米`;
const START_TXT = '这是现在的地球。看大西洋两岸：南美洲东边凸出来的一块，和非洲西边凹进去的一块，像不像？<b>按住南美洲，往非洲推过去</b>，看拼不拼得上。';
/** 时间走到哪一段，发生了什么（宽度、先后都由数据算出来，drift_check.mjs 核对） */
const ERA = [
  [185, '<b>2 亿年前</b>：各大洲连成一块大陆，周围是一片汪洋。这时候没有大西洋（图上的形状用的是今天的，拼起来会留下几道缝）。'],
  [125, '<b>北美洲和非洲先裂开了</b>，海水进到中间，这是大西洋最早的一段。南美洲和非洲还连着。'],
  [75, '<b>南美洲和非洲也裂开了</b>。中间的海越来越宽，南边的大西洋出现了。'],
  [62, '<b>6500 万年前</b>前后：大西洋已经是一片大洋，可还只有现在的一半宽。'],
  [50, '<b>转到地球另一边看</b>：印度半岛早就离开了非洲那一边，自己往北漂。它前面那片浅蓝，是印度大陆泡在海水下面的边缘，离亚洲越来越近。'],
  [20, '<b>印度大陆撞上了亚洲</b>。前面那片浅海的海底被挤短、抬高，一部分压到亚洲下面，喜马拉雅山脉就在这里慢慢隆起。所以山上的岩石里，会有<b>海洋生物化石</b>（课本第 57 页）。'],
  [4, '<b>再转回大西洋</b>：它一直在变宽，已经接近今天的样子。'],
  [-1, '<b>快到今天了</b>：七大洲、四大洋差不多是今天的样子。大陆还在漂，大西洋每年还在变宽几厘米。'],
], eraAt = (t) => ERA.findIndex(([a]) => t > a);

export default {
  id: 'drift',
  fig: '图3.23',
  title: '大陆漂移',
  flow: 'explore',
  ask: '南美洲的东岸和非洲的西岸，凹凸刚好对得上。这是巧合吗？',
  need: '把南美洲推到非洲旁边拼上；看拼上以后地层、化石对不对得上；再从 2 亿年前一直走到现在',
  conclusion: {
    page: 63,
    quote: '大西洋两岸，特别是非洲西岸与南美洲东岸的轮廓线十分相似。南美洲大陆凸出的部分与非洲大陆凹进的部分几乎是吻合的。如果我们把这两块大陆从地图上剪下来，它们就可以拼合成一个整体。对此，德国科学家魏格纳提出了大陆漂移说。大陆漂移说认为，在两亿年前，地球上各大洲是相互连接的一块大陆，它的周围是一片汪洋。后来，原始大陆分裂成几块大陆，缓慢地漂移分离，逐渐形成现在七大洲、四大洋的分布状况。',
    why: '光是海岸线像，可以说是巧合。可是拼上以后，两边的古老地层也接得上，两边又都有中龙的化石，别的地方却没有。几样东西同时对上，就很难说是巧合了：它们原来在一起。<br>2 亿年里，大西洋从没有到有，越来越宽。平均每年只有几厘米，和指甲长得差不多快，人一辈子也觉察不到；时间够长，就隔开了一个大洋。<br>魏格纳当年拿不出是什么力量推动了大陆，所以他的假说没有得到多数学者的支持。到了 20 世纪 60 年代，科学家在它的基础上提出了板块构造学说。',
    src: '课本第 59—61 页 · 第三章 第三节 海陆的变迁',
  },

  create({ tag, camera }) {
    const root = new THREE.Group(), rig = new THREE.Group(), turn = new THREE.Group(); rig.position.set(0, CY, -0.02); root.add(rig); rig.add(turn);
    const S = { mode: 'fit', q: new THREE.Quaternion(), joined: false, t: MAX, mix: 0, play: false, lon: -17, lat: -3, free: false, strata: false, fossil: false, saw: {}, lift: 1, go: null, drag: null, used: false, flash: 0, near: 0, leave: 0 };
    let W = null, held = false, ready = false, stick = false, era = -1, told = '';
    const tex = (u, srgb) => { const t = new THREE.TextureLoader().load(u, () => { if (!srgb) ready = true; }); t.anisotropy = 8; return t; }, land = tex(landUrl), strata = tex(strataUrl, true), shelf = tex(shelfUrl, true); land.wrapS = shelf.wrapS = THREE.RepeatWrapping;
    const M = earthMaps(), lamp = { value: new THREE.Vector3(-0.45, 0.62, 0.64).normalize() }, U = { day: { value: M.day }, land: { value: land }, shelf: { value: shelf }, strataT: { value: strata }, lamp, lift: { value: 1 }, sK: { value: 0 }, rise: { value: 1 } };

    // ---- 海：一颗光光的水球（海底今天的样子不画：2 亿年前没有它）----
    const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 88), new THREE.ShaderMaterial({
      uniforms: { ...U },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D day; uniform vec3 lamp; uniform float lift; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          vec3 n = normalize(vN), v = normalize(vV); float d = max(dot(n, lamp), 0.0);
          vec2 g = abs(fract(vUv * vec2(12.0, 6.0) + 0.5) - 0.5) / fwidth(vUv * vec2(12.0, 6.0)); float line = (1.0 - min(min(g.x, g.y), 1.0)) * 0.13;
          vec3 sea = mix(vec3(0.05, 0.20, 0.36), vec3(0.10, 0.36, 0.55), d) + line;
          sea += vec3(0.9, 0.97, 1.0) * pow(max(dot(n, normalize(lamp + v)), 0.0), 60.0) * 0.1;
          vec3 now = texture2D(day, vUv).rgb * (0.55 + 0.75 * d);
          vec3 c = mix(now, sea, lift); c += vec3(0.35, 0.62, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.4;
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })); turn.add(globe);

    // ---- 大陆：每块一片贴着球面的厚板，边上是切下去的崖 ----
    const tiny = (r) => { let a = 0; r.forEach(([x, y], i) => { const [x2, y2] = r[(i + 1) % r.length]; a += x * y2 - x2 * y; }); return Math.abs(a / 2) * Math.cos(r[0][1] * D2R) < 0.6; };          // 很小的岛不做崖，只留平面
    let greater = null; const plates = {}, chan = ['r', 'g', 'b'];
    K.IDS.forEach((g, k) => {
      const G = new THREE.Group(), [w, s, e, n] = K.BOX[g], nx = Math.ceil((e - w) / 2), ny = Math.ceil((n - s) / 2), pos = [], uv = [], idx = [], base = R + 0.00012 * k, ev = g === 'SAM' || g === 'AFR';
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lo = w + ((e - w) * i) / nx, la = s + ((n - s) * j) / ny; pos.push(...V(lo, la, R).toArray()); uv.push((lo + 180) / 360, (la + 90) / 180); if (i < nx && j < ny) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 1.1);
      const u = { ...U, base: { value: base }, glow: { value: 0 }, box: { value: new THREE.Vector4(...K.STRATA) } };
      const mat = new THREE.ShaderMaterial({
        uniforms: u, alphaToCoverage: true, defines: { CH: chan[K.CH[g]], EV: ev ? 1 : 0, HI: g === 'IND' || g === 'EUR' ? 1 : 0 },
        vertexShader: `uniform float base; uniform float lift; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(normalize(position) * (base + ${HT.toFixed(5)} * (0.06 + 0.94 * lift)), 1.0); vN = normalize(mat3(modelMatrix) * position); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: `uniform sampler2D day; uniform sampler2D land; uniform sampler2D strataT; uniform vec3 lamp; uniform float sK; uniform float glow; uniform float rise; uniform vec4 box; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
          void main(){
            float m = (texture2D(land, vUv).CH - 0.5019) * 8.0, a = clamp(m / max(fwidth(m), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.02) discard;
            vec2 q = vec2(fract(vUv.x), vUv.y); vec3 c = textureGrad(day, q, dFdx(vUv), dFdy(vUv)).rgb;
            vec3 n = normalize(vN); float d = max(dot(n, lamp), 0.0);
            #if HI          // 印度半岛撞上来以前，喜马拉雅山脉、青藏高原还没有这么高：先是平地的颜色，撞上以后才慢慢显出雪山
            { vec2 g = vec2(q.x * 360.0 - 180.0, q.y * 180.0 - 90.0); float hi = smoothstep(66.0, 72.0, g.x) * (1.0 - smoothstep(100.0, 106.0, g.x)) * smoothstep(25.8, 27.8, g.y - 0.38 * max(0.0, 88.0 - g.x)) * (1.0 - smoothstep(37.5, 40.5, g.y)); c = mix(c, vec3(0.42, 0.37, 0.22) * (0.86 + 0.28 * dot(c, vec3(0.33))), hi * (1.0 - rise)); }
            #endif
            #if EV
            vec2 ll = vec2(q.x * 360.0 - 180.0, q.y * 180.0 - 90.0), su = (ll - box.xy) / (box.zw - box.xy);
            if (sK > 0.0 && su.x > 0.0 && su.x < 1.0 && su.y > 0.0 && su.y < 1.0) {
              vec2 s2 = texture2D(strataT, su).rg, fw = max(fwidth(s2), vec2(0.002)), k = clamp((s2 - 0.5) / fw + 0.5, 0.0, 1.0);
              float gray = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, vec3(gray) * 0.55 + vec3(0.42, 0.40, 0.36), sK * 0.82);
              float hat = 0.90 + 0.10 * step(0.5, fract((ll.x + ll.y) * 0.42));
              c = mix(c, vec3(0.40, 0.20, 0.62) * hat, k.r * sK); c = mix(c, vec3(0.05, 0.42, 0.24) * hat, k.g * sK);
            }
            #endif
            c *= 0.60 + 0.72 * d;
            float rim = 1.0 - smoothstep(0.0, 1.6, m); c = mix(c, vec3(1.0, 0.94, 0.78), rim * 0.22); c += vec3(1.0, 0.72, 0.2) * rim * glow;
            c += vec3(0.35, 0.62, 1.0) * pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0) * 0.25;
            gl_FragColor = vec4(c, a);
            #include <colorspace_fragment>
          }`,
      });
      const top = new THREE.Mesh(geo, mat); top.frustumCulled = false; top.userData.noFrame = true; top.raycast = () => {}; G.add(top);
      // 海面以下的大陆边缘：两块大陆真正裂开的地方在这里，拼的时候是它们挨着
      const sm = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, defines: { CH: chan[K.CH[g]] },
        vertexShader: `uniform float base; varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(normalize(position) * (base + 0.0002), 1.0); vN = normalize(mat3(modelMatrix) * position); gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'uniform sampler2D shelf; uniform vec3 lamp; uniform float lift; varying vec2 vUv; varying vec3 vN; void main(){ float m = (texture2D(shelf, vUv).CH - 0.5019) * 8.0, a = clamp(m / max(fwidth(m), 0.0001) + 0.5, 0.0, 1.0); if (a < 0.02) discard; float d = max(dot(normalize(vN), lamp), 0.0); vec3 c = mix(vec3(0.42, 0.74, 0.76), vec3(0.62, 0.86, 0.82), smoothstep(0.0, 4.0, m)) * (0.55 + 0.5 * d); gl_FragColor = vec4(c, a * 0.82 * lift);\n#include <colorspace_fragment>\n}' });
      const skirt = new THREE.Mesh(geo, sm); skirt.frustumCulled = false; skirt.userData.noFrame = true; skirt.raycast = () => {}; skirt.renderOrder = 1; G.add(skirt);
      const wp = [], wk = [], wi = []; for (const r of K.LINES[g]) { if (tiny(r)) continue; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (Math.abs(a[0]) > 179.8 && Math.abs(b[0]) > 179.8) continue; if (g === 'ANT' && (a[1] < -84 || b[1] < -84)) continue; const o = wk.length, A = V(...a, R).toArray(), B = V(...b, R).toArray(); wp.push(...A, ...B, ...A, ...B); wk.push(0, 0, 1, 1); wi.push(o, o + 1, o + 3, o, o + 3, o + 2); } }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('k', new THREE.Float32BufferAttribute(wk, 1)); wg.setIndex(wi);
      const wall = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
        vertexShader: `uniform float base; uniform float lift; attribute float k; varying float vK; varying vec3 vP; void main(){ vK = k; vec4 w = modelMatrix * vec4(normalize(position) * mix(${(R * 0.999).toFixed(5)}, base + ${HT.toFixed(5)} * (0.06 + 0.94 * lift), k), 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: 'uniform vec3 lamp; uniform float glow; varying float vK; varying vec3 vP; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float d = abs(dot(n, lamp)); vec3 c = mix(vec3(0.13, 0.08, 0.05), vec3(0.42, 0.30, 0.19), smoothstep(0.0, 0.9, vK)); c *= 0.75 + 0.6 * d; c += vec3(1.0, 0.66, 0.16) * glow * 0.5 * vK; gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}' }));
      wall.frustumCulled = false; wall.userData.noFrame = true; wall.raycast = () => {}; G.add(wall); turn.add(G); plates[g] = { G, u, k, top: base + HT };
    });

    // ---- 印度大陆的北边原来还有一大片边缘，泡在浅海里（喜马拉雅山的海洋生物化石就是那时候留下的）：碰上亚洲以后被挤短、抬高，一部分压到亚洲下面（画面里整片移到亚洲底下，看不见）----
    { const geo = new THREE.PlaneGeometry(1, 1, 40, 30), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, t = p.getY(i) + 0.5, lat = 27 + t * (K.GREATER - 5 * Math.abs(2 * u - 1) ** 3 + 0.9 * Math.sin(u * 17) + 0.5 * Math.sin(u * 41)), lon = 83 + ((u - 0.5) * 21 + 0.5 * Math.sin(t * 19) * (2 * u - 1)) * (Math.cos(27 * D2R) / Math.cos(lat * D2R)); p.setXYZ(i, ...V(lon, lat, plates.EUR.u.base.value + 0.00035).toArray()); }
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 lamp; varying vec3 vN; void main(){ gl_FragColor = vec4(vec3(0.54, 0.81, 0.79) * (0.55 + 0.5 * max(dot(normalize(vN), lamp), 0.0)), 0.82);\n#include <colorspace_fragment>\n}' })); m.raycast = () => {}; m.userData.noFrame = true; plates.IND.G.add(m); greater = m; }

    // ---- 对得上的两段海岸：靠近时亮起来 ----
    const seamM = new THREE.MeshBasicMaterial({ color: 0xffd45a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const seam = K.match(); for (const g of ['SAM', 'AFR']) for (const run of seam[g]) {
      const p = [], ix = []; run.forEach((v, i) => { const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], side = b.clone().sub(a).cross(v).normalize().multiplyScalar(0.0085); p.push(...v.clone().add(side).normalize().multiplyScalar(plates[g].top + 0.0004).toArray(), ...v.clone().sub(side).normalize().multiplyScalar(plates[g].top + 0.0004).toArray()); if (i) { const o = i * 2; ix.push(o - 2, o - 1, o + 1, o - 2, o + 1, o); } });
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); const m = new THREE.Mesh(G, seamM); m.raycast = () => {}; m.renderOrder = 3; plates[g].G.add(m);
    }

    // ---- 中龙化石：真的产地插点，每边趴一条中龙 ----
    const foss = [], fM = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.55, emissive: 0x7a3800, emissiveIntensity: 0.5 }), dotG = new THREE.CylinderGeometry(0.0011, 0.0011, 0.0012, 18);
    const place = (g, lon, lat, up = 0) => { const o = new THREE.Group(), n = V(lon, lat); o.position.copy(n).multiplyScalar(plates[g].top + up); o.quaternion.setFromUnitVectors(Y, n); plates[g].G.add(o); foss.push(o); return o; };
    for (const [lo, la] of K.MESO) { const m = new THREE.Mesh(dotG, fM); m.raycast = () => {}; place(lo < -20 ? 'SAM' : 'AFR', lo, la, 0.0004).add(m); }
    const beast = () => {          // 细长的身子、长尾巴、长嘴，四只小桨一样的脚（照课本图 3.25 的样子）
      const g = new THREE.Group(), N = 46, rad = (u) => (u < 0.1 ? 0.0004 + u * 0.007 : u < 0.17 ? 0.0013 - (u - 0.1) * 0.006 : u < 0.4 ? 0.0009 + Math.sin(((u - 0.17) / 0.23) * Math.PI / 2) * 0.0012 : 0.0021 * (1 - ((u - 0.4) / 0.6) ** 0.8) + 0.0002), at = (u) => new THREE.Vector3((u - 0.45) * 0.026, 0.0012, Math.sin(u * 7.2 + 0.4) * 0.0026 * (0.35 + u)), p = [], ix = [];
      for (let i = 0; i <= N; i++) { const u = i / N, c = at(u), t = at(Math.min(1, u + 0.01)).sub(at(Math.max(0, u - 0.01))).normalize(), s = new THREE.Vector3().crossVectors(t, Y).normalize(); for (let j = 0; j < 10; j++) { const a = (j / 10) * Math.PI * 2, q = c.clone().addScaledVector(s, Math.cos(a) * rad(u)).addScaledVector(Y, Math.sin(a) * rad(u) * 0.8); p.push(q.x, q.y, q.z); if (i < N) { const k = i * 10 + j, l = i * 10 + ((j + 1) % 10); ix.push(k, l, k + 10, l, l + 10, k + 10); } } }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); G.computeVertexNormals(); const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: 0xd8791c, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x4a2200, emissiveIntensity: 0.4 })); m.raycast = () => {}; g.add(m);
      for (const [u, l] of [[0.24, 0.0036], [0.42, 0.0044]]) for (const s of [1, -1]) { const c = at(u), f = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), m.material); f.scale.set(0.0007, 0.0003, l / 2); f.position.set(c.x + 0.001, 0.0007, c.z + s * (0.0012 + l / 2)); f.rotation.y = s * 0.5; f.raycast = () => {}; g.add(f); }
      return g;
    };
    { const a = place('SAM', -57.5, -24, 0.0002), b = place('AFR', 25, -24.5, 0.0002), A = beast(), B = beast(); A.rotation.y = 0.5; B.rotation.y = 2.7; A.scale.setScalar(0.78); B.scale.setScalar(0.78); a.add(A); b.add(B); }

    // ---- 量两岸：一串小点，从巴西东端连到它原来挨着的地方 ----
    const DOTS = 26, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.00085, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }), DOTS); beads.raycast = () => {}; beads.frustumCulled = false; beads.userData.noFrame = true; turn.add(beads);
    const big = innerWidth <= 760 || innerHeight <= 500 ? 1.45 : 1, labels = {}; for (const g in NAME) labels[g] = airLabel(root, NAME[g][0], { h: big * (g === 'IND' ? 0.0066 : 0.0084), color: '#24304a', dim: 0 });
    const seaL = airLabel(root, '大西洋', { h: big * 0.0078, color: '#1d5d92', dim: 0 }), distL = liveLabel(root, 0.0105 * big, { px: 56, paper: '#e0b45a' }), hint = liveLabel(root, 0.0118 * (big > 1 ? 1.25 : 1), { px: 54, paper: '#d9cfb8' }), when = liveLabel(root, 0.0165, { px: 62, paper: '#d9cfb8' }), fosL = airLabel(root, '中龙化石', { h: big * 0.0068, color: '#a84c00', dim: 0 });
    const live = [distL, hint, when], air = [...Object.values(labels), seaL, fosL];
    const badge = noteBadge(tag, '示意：大陆的厚度放大了很多；形状都用今天的海岸线；大陆外面那一圈浅色，是海面以下的大陆边缘（今天水深不到 2000 米的海底），真正裂开的边在那里；亚欧大陆当成一整块；印度半岛北边那一大片浅蓝，也是海面以下的大陆边缘，是科学家推算的，后来被挤短、抬高，一部分压到亚洲下面，大小是示意。各个时候的位置来自 GPlates 的重建（Müller 等，2019），是科学家推算的结果；中龙化石的点是真实产地（Paleobiology Database），和课本示意图上的位置不完全一样；古老地层照课本的图描');

    const say = (t) => W && tell(W.ui, t);
    const drawLog = () => {
      if (!W) return; const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t))), s = S.saw;
      if (s.join) r('海岸线：', '南美洲凸出的部分，对上了非洲凹进的部分');
      if (s.strata) r('古老地层：', '隔着海，到岸边就断了；拼上以后，一条条都能对应起来');
      if (s.fossil) r('中龙化石：', '大西洋两岸都有，别的地区没有发现；拼上以后，产地挨近了');
      if (s.pangaea) r('2 亿年前：', '各大洲连成一块大陆，没有大西洋');
      if (s.now) r('2 亿年来的大西洋：', `从没有到有，越来越宽。南边这一段现在约 ${km(K.width(0))}，平均每年变宽 ${rate()} 厘米`);
      if (!rows.length) rows.push(h('div', { class: 'tl-row' }, h('small', {}, '还没有。先推一推南美洲。')));
      W.log.replaceChildren(...rows); if (s.join && (s.strata || s.fossil) && s.now) W.ui.unlock();
    };
    const rate = () => ((K.width(0) * 1e5) / 120e6).toFixed(0);          // 南美洲、非洲约 1.2 亿年前完全分开
    const see = (k) => { if (!S.saw[k]) { S.saw[k] = true; drawLog(); } };
    /** 两样证据：分开时看，断在海边；拼上时看，接得上 */
    const evidence = (k) => {
      const on = S[k], apart = S.mode === 'fit' ? !S.joined : S.t <= 125;
      if (!on) return;
      if (!apart) see(k);
      if (k === 'strata') say(apart ? `紫的、绿的是两种<b>古老地层</b>。它们到了海边就断了，隔着大洋，对岸又冒出来。${S.mode === 'fit' ? '把两块大陆<b>拼上</b>再看。' : '把时间拖回 <b>2 亿年前</b>再看。'}` : '<b>对上了！</b>紫的对着紫的，绿的对着绿的，好比撕破的报纸拼上以后，字和行也连得起来。最南边隔着的浅色，是海面以下的大陆边缘，那里也是大陆的一部分。');
      else say(apart ? `橙色的点是发现<b>中龙</b>化石的地方，距今超过 2.5 亿年。大西洋两岸都有，别的地区没有。中龙只有 1 米来长，很难游过这么宽的大洋。${S.mode === 'fit' ? '把两块大陆<b>拼上</b>再看。' : '把时间拖回 <b>2 亿年前</b>再看。'}` : '拼上以后，两边的化石产地<b>挨近了</b>。中龙不用过海：那时候这里本来就是一块大陆。');
    };
    /** 已经打开的证据：在时间里走到连着的时候，也算看到它们接上了 */
    const proof = () => { if (S.mode === 'time' && S.t > 125) for (const k of ['strata', 'fossil']) if (S[k] && !S.saw[k]) evidence(k); };
    const setK = (k, on) => { S[k] = on; if (W) W.ev.btns[k === 'strata' ? 0 : 1].classList.toggle('ghost', !on); if (on) evidence(k); };
    const drawBtns = () => { if (!W) return; const f = S.mode === 'fit'; W.a.btns[0].textContent = f ? (S.joined ? '推开，放回现在的位置' : '帮我拼上') : S.play ? '停一下' : S.t < 0.5 ? '再从 2 亿年前走一遍' : '让时间往前走'; W.time.hidden = f; };
    const join = () => {
      held = true; S.joined = true; S.go = { to: FIT.clone(), k: 7 }; S.flash = 1; stick = true; sfx.ding(620, { gain: 0.06, decay: 0.7 }); see('join'); told = ''; drawBtns();
      if (S.strata) evidence('strata'); if (S.fossil) evidence('fossil');
      if (!S.strata && !S.fossil) say('<b>拼上了！</b>南美洲凸出的部分，正好嵌进非洲凹进的部分。有人说：可能是巧合吧？那就再查两样：打开<b>古老地层</b>和<b>中龙化石</b>，看它们对不对得上。');
    };
    const setMode = (m) => {
      if (S.mode === m) return; S.mode = m; S.play = false; S.free = false; S.go = null; S.drag = null; era = -1; W?.mode.set(m === 'fit' ? 0 : 1); drawBtns();
      if (m === 'time') { S.t = MAX; S.from = true; W?.range.set(0); see('pangaea'); say('大陆漂移说认为，<b>2 亿年前</b>各大洲是连在一起的一块大陆，周围是一片汪洋。点<b>让时间往前走</b>，看它怎么变成今天的样子。浅蓝色的一圈是海面以下的大陆边缘，那时候也连着；形状用的是今天的，所以会留下几道缝。'); era = 0; proof(); } else say(S.joined ? '回到现在的非洲旁边，南美洲还拼在上面。打开古老地层、中龙化石看一看。' : S.q.angleTo(new THREE.Quaternion()) > 0.05 ? '南美洲还停在半路上。接着推，看拼不拼得上。' : START_TXT); drawBtns();
    };
    const setT = (t) => {
      const was = S.t; const side = indian(); S.t = clamp(t, 0, MAX); if (side !== indian()) S.free = false; W?.range.set(Math.round(MAX - S.t)); if (S.t > 195) { S.from = true; see('pangaea'); }
      const e = eraAt(S.t); if (e !== era) { era = e; say(ERA[e][1]); } proof();
      if (S.t < 0.5 && was >= 0.5 && S.from) { see('now'); say(`从 2 亿年前走到了<b>现在</b>。南美洲和非洲隔开了约 ${km(K.width(0))}，用了 1 亿多年：平均每年大约 ${rate()} 厘米，和指甲长得差不多快。大西洋今天还在变宽。`); }
    };

    // ---- 侧栏：大西洋南部有多宽 ----
    const drawChart = () => {
      const c = W.chart, g = c.getContext('2d'), w = c.width, H = c.height, L = 78, B = 44, x = (t) => L + (1 - t / MAX) * (w - L - 26), y = (d) => H - B - (d / 6000) * (H - B - 26); g.clearRect(0, 0, w, H);
      g.font = `500 19px ${F}`; g.textBaseline = 'middle'; g.lineWidth = 1.5; for (const d of [0, 2000, 4000, 6000]) { g.strokeStyle = '#ddd5c2'; g.beginPath(); g.moveTo(L, y(d)); g.lineTo(w - 26, y(d)); g.stroke(); g.fillStyle = '#6b6454'; g.textAlign = 'right'; g.fillText(String(d), L - 8, y(d)); }
      g.textAlign = 'center'; for (const [t, s, a] of [[200, '2 亿年前', 'left'], [65, '6500 万年前', 'center'], [0, '现在', 'right']]) { g.textAlign = a; g.fillText(s, x(t) + (a === 'left' ? -20 : a === 'right' ? 20 : 0), H - 18); g.strokeStyle = '#cbbfa4'; g.beginPath(); g.moveTo(x(t), H - B); g.lineTo(x(t), H - B + 8); g.stroke(); }
      g.strokeStyle = '#1d6fae'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); for (let t = MAX; t >= S.t - 1e-6; t -= 2) { const X0 = x(t), Y0 = y(K.width(t)); t === MAX ? g.moveTo(X0, Y0) : g.lineTo(X0, Y0); } g.lineTo(x(S.t), y(K.width(S.t))); g.stroke();
      g.fillStyle = '#c4201a'; g.beginPath(); g.arc(x(S.t), y(K.width(S.t)), 8, 0, 7); g.fill();
      const d = K.width(S.t); W.read.innerHTML = `<b>${yi(S.t)}</b>　${S.t > 125 ? '南美洲和非洲连在一起' : d < 500 ? '南边已经裂开，巴西东端还挨着非洲' : `两岸相距约 ${km(d)}`}`;
    };

    const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), cam = new THREE.Vector3(), low = new THREE.Vector3(), m4 = new THREE.Matrix4();
    const poseOf = (g, out) => { const k = ease(S.mix); if (g === 'SAM') out.copy(S.q); else out.identity(); if (k > 0) out.slerp(pose(g, S.t, q2), k); if (S.leave) out.slerp(q2.identity(), ease(Math.min(1, S.leave))); return out; };
    const put = (l, p, r, on, min = 0.32) => { v3.copy(p).multiplyScalar(r).applyQuaternion(turn.quaternion).add(rig.position); l.position.copy(v3); const f = v.copy(p).applyQuaternion(turn.quaternion).dot(cam); (l.show || l.setOn).call(l, on && f > min); };
    const indian = () => S.t <= 62 && S.t > 20;          // 讲印度半岛撞亚洲的这一段，地球转到印度洋那一边
    let key = '';
    const layout = (dt) => {
      const k = Math.min(1, dt * 3), T = S.mode === 'time'; root.updateWorldMatrix(true, false); cam.copy(camera.position); root.worldToLocal(cam).sub(rig.position).normalize();
      S.mix = clamp(S.mix + (T ? 1 : -1) * (dt / 2.4), 0, 1); U.lift.value = ease(S.lift) * (S.leave ? 1 - ease(Math.min(1, S.leave)) : 1); U.sK.value += ((S.strata ? 1 : 0) - U.sK.value) * k; if (!S.strata && U.sK.value < 0.01) U.sK.value = 0; S.fK = (S.fK || 0) + ((S.fossil ? 1 : 0) - (S.fK || 0)) * k; foss.forEach((o) => { o.visible = S.fK > 0.02 && !S.leave; o.scale.setScalar(Math.max(0.001, S.fK)); });
      if (S.go) { S.q.slerp(S.go.to, 1 - Math.exp(-dt * S.go.k)); if (S.q.angleTo(S.go.to) < 0.002) { S.q.copy(S.go.to); S.go = null; } }
      for (const g of K.IDS) poseOf(g, plates[g].G.quaternion);
      greater.visible = S.mix > 0.02 && S.t > 0.5 && !S.leave;
      // 朝向：拼的时候对着大西洋；时间里跟着非洲、南美洲、北美洲的中间走。自己转过就不再动
      if (!S.free && !S.leave) { let lo = S.joined ? 0 : -17, la = S.joined ? -8 : -3; if (T) { v2.set(0, 0, 0); { const p = S.t / MAX; for (const [g, x, y0, w] of [['AFR', 12, 5, 1.3], ['SAM', -50, -10, 1], ['NAM', -85, 40, 0.25 + 0.4 * p], ['EUR', 40, 50, 0.9 * p]]) v2.add(V(x, y0, w).applyQuaternion(plates[g].G.quaternion)); } [lo, la] = K.lonlat(v2); la = clamp(la, -14, 14); if (indian()) { v2.copy(V(80, 12, 1.2)).applyQuaternion(plates.IND.G.quaternion).add(v3.copy(V(82, 34)).applyQuaternion(plates.EUR.G.quaternion)); [lo, la] = K.lonlat(v2); la = clamp(la, -14, 20); } } S.lon += ((((lo - S.lon + 540) % 360) + 360) % 360 - 180) * k * 0.7; S.lat += (la - S.lat) * k * 0.7; }
      turn.quaternion.setFromAxisAngle(X, (S.lat - ELEV) * D2R).multiply(q.setFromAxisAngle(Y, -(S.lon + 90) * D2R));
      // 量两岸
      const a = v.copy(K.NATAL).applyQuaternion(plates.SAM.G.quaternion).clone(), b = K.OPP.clone().applyQuaternion(plates.AFR.G.quaternion), d = K.dist(a, b), gap = S.lift > 0.9 && !S.leave && (T ? S.mix > 0.98 && d > 500 && !indian() : S.used && !S.joined && S.mix < 0.02);
      beads.visible = gap; if (gap) { const w = a.angleTo(b), s = Math.sin(w) || 1; for (let i = 0; i < DOTS; i++) { const u = (i + 0.5) / DOTS; v2.copy(a).multiplyScalar(Math.sin((1 - u) * w) / s).addScaledVector(b, Math.sin(u * w) / s).normalize().multiplyScalar(R + HT * 1.6); beads.setMatrixAt(i, m4.makeTranslation(v2.x, v2.y, v2.z)); } beads.instanceMatrix.needsUpdate = true; }
      const mid = a.clone().add(b).normalize(); put(distL, mid, R * 1.1, gap && d > 300, 0.3); distL.position.y -= big > 1 ? 0.034 : 0.016; distL.set([[T ? '两岸相距约' : '还差', INK, 600], [km(Math.max(100, d)), GOLD, 800]]);
      S.near = T ? 0 : 1 - clamp(d / 4200, 0, 1); S.flash = Math.max(0, S.flash - dt * 0.55); const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 330), hold = !T && S.mix < 0.02 && !S.joined;
      seamM.opacity = S.leave ? 0 : hold ? (S.used ? 0.25 + 0.6 * S.near : 0) : S.flash * 0.95; plates.SAM.u.glow.value = hold && !S.used && S.lift > 0.9 ? 0.25 + 0.55 * pulse : S.flash * 0.9; plates.AFR.u.glow.value = S.flash * 0.9;
      // 字
      const still = S.lift > 0.8 && !S.leave; for (const g in NAME) { const [, lo, la] = NAME[g]; put(labels[g], V(lo, la).applyQuaternion(plates[g].G.quaternion), R * 1.075, still && (T || g === 'SAM' || g === 'AFR'), 0.42); }
      const sea = V(T && big > 1 ? -38 : -22, T ? (big > 1 ? 26 : -34) : -22).applyQuaternion(q2.setFromUnitVectors(V(-30, -10), T ? mid : V(-30, -10))); put(seaL, sea, R * 1.03, still && (T ? S.mix > 0.98 && d > 2300 && !indian() : !S.joined && d > 3600), 0.3);
      put(fosL, V(-81, -30).applyQuaternion(plates.SAM.G.quaternion), R * 1.05, still && S.fossil, 0.12);
      low.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(-R * (T ? 1.04 : 0.9)).addScaledVector(cam, R * 0.6).add(rig.position); hint.position.copy(low); hint.set([['按住南美洲，往非洲推', INK, 700]]).show(still && !T && !S.used); when.position.copy(low); when.set([[yi(S.t), INK, 800]]).show(still && T && S.mix > 0.6);
      low.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(-R * 0.8).addScaledVector(v.setFromMatrixColumn(camera.matrixWorld, 0), -R * 0.98).add(rig.position); badge.loc(root, low.x, low.y, low.z); U.rise.value = 1 - ease(S.mix) * ease(clamp((S.t - 12) / 38, 0, 1));
      if (W && T) { const n = S.t.toFixed(1); if (n !== key) { key = n; drawChart(); } }
    };

    // ---- 手：按住南美洲推着走；按住别处转地球 ----
    const cv = () => document.getElementById('c'), ball = new THREE.Sphere(), ringS = K.LINES.SAM.reduce((a, b) => (b.length > a.length ? b : a)), CS = V(-59, -15);
    const hitAt = (rc) => { root.updateWorldMatrix(true, true); globe.getWorldPosition(ball.center); ball.radius = (R + HT) * globe.getWorldScale(v).x; const p = rc.ray.intersectSphere(ball, v2); return p ? turn.worldToLocal(p.clone()).normalize() : null; };
    const inSam = (p) => { const o = p.clone().applyQuaternion(plates.SAM.G.quaternion.clone().invert()), [x, y] = K.lonlat(o); let c = false; for (let i = 0, j = ringS.length - 1; i < ringS.length; j = i++) { const [xi, yi2] = ringS[i], [xj, yj] = ringS[j]; if (yi2 > y !== yj > y && x < ((xj - xi) * (y - yi2)) / (yj - yi2) + xi) c = !c; } return c || o.angleTo(CS) < 0.2 || (innerWidth <= 760 && ringS.some((r, i) => i % 6 === 0 && V(...r).angleTo(o) < 0.07)); };
    const FULL = CS.angleTo(CS.clone().applyQuaternion(FIT));
    /** 手把按住的那一点带到 p：离得远只平移，越靠近，方向越转向拼合的样子（真的漂开时，南美洲也转了一个角度） */
    const carry = (o, p) => { const want = o.clone().applyQuaternion(FIT), w = ease(clamp(1 - p.angleTo(want) / FULL, 0, 1)); q.setFromUnitVectors(o, p); q2.setFromUnitVectors(want, p).multiply(FIT); S.q.slerpQuaternions(q, q2, w); return p.angleTo(want) / D2R; };
    let x0 = 0, y0 = 0, grab = null;
    const pointer = {
      down(rc, e) {
        held = false; const p = hitAt(rc); if (!p) return false; x0 = e?.clientX ?? 0; y0 = e?.clientY ?? 0;
        if (S.mode === 'fit' && S.mix < 0.05 && inSam(p)) { S.go = null; S.drag = 'sam'; S.used = true; grab = p.clone().applyQuaternion(S.q.clone().invert()); stick = S.joined; if (!S.joined && !S.saw.join) say('推着南美洲往东走：它凸出的那一角，对准非洲凹进去的地方。'); } else S.drag = 'turn';
        if (cv()) cv().style.cursor = 'grabbing'; return true;
      },
      move(rc, e) {
        if (!S.drag) { if (held) { if (cv()) cv().style.cursor = ''; return true; } const p = hitAt(rc); if (cv()) cv().style.cursor = p ? 'grab' : ''; return false; }
        if (S.drag === 'turn') { const x = e?.clientX ?? x0, y = e?.clientY ?? y0, d = globe.getWorldPosition(v).distanceTo(camera.position), px = (2 * d * Math.tan((camera.fov * D2R) / 2)) / innerHeight / (R * globe.getWorldScale(v2).x) / D2R; if (Math.hypot(x - x0, y - y0) > 0) S.free = true; S.lon = ((S.lon - (x - x0) * px + 540) % 360) - 180; S.lat = clamp(S.lat + (y - y0) * px, -75, 75); x0 = x; y0 = y; return true; }
        const p = hitAt(rc); if (!p) return true; const far = grab.clone().applyQuaternion(FIT).angleTo(p) / D2R;
        if (stick) { if (far < 10) return true; stick = false; S.joined = false; S.go = null; drawBtns(); say('又分开了。看两边的海岸线：哪一段对着哪一段？'); }
        if (carry(grab, p) < 5.5) { S.drag = null; join(); } return true;
      },
      up() { if (held) { held = false; if (cv()) cv().style.cursor = ''; } if (!S.drag) return false; const d = S.drag; S.drag = null; if (cv()) cv().style.cursor = ''; if (d === 'sam' && !S.joined) { const a = K.NATAL.clone().applyQuaternion(S.q), x = K.dist(a, K.OPP); say(x > 2600 ? `还隔着约 ${km(x)}。接着往东推，两边亮起来的海岸线是能对上的那一段。` : '快了。让凸出的那一角，嵌进非洲凹进去的那个湾。'); } return true; },
    };
    const reset = () => { Object.assign(S, { mode: 'fit', joined: false, t: MAX, play: false, free: false, strata: false, fossil: false, saw: {}, used: false, flash: 0, drag: null, from: false }); S.go = { to: new THREE.Quaternion(), k: 5 }; stick = false; era = -1; W?.ui.relock?.(); W?.mode.set(0); W?.range.set(0); W?.ev.btns.forEach((b) => b.classList.add('ghost')); drawBtns(); drawLog(); say(START_TXT); };
    const main = () => {
      if (S.mode === 'fit') { S.used = true; if (S.joined) { S.joined = false; S.go = { to: new THREE.Quaternion(), k: 2.2 }; stick = false; drawBtns(); say('放回了现在的位置，中间隔着大西洋。'); } else { S.go = { to: FIT.clone(), k: 2.2, join: true }; say('看它往东走，方向也跟着转了一点。'); } } else { if (S.play) S.play = false; else { if (S.t < 0.5) setT(MAX); S.play = true; S.free = false; } drawBtns(); }
    };
    layout(0);

    return {
      debug: { S, K, setT, setMode, join, plates, turn, rig, qa: [
        { name: '核对：一开始没有拼上', run: () => { if (S.joined || S.mode !== 'fit') throw new Error('状态不对'); } },
        { name: '分开时看地层', run: () => W.ev.btns[0].click(), wait: 1.5 },
        { name: '帮我拼上', run: () => W.a.btns[0].click(), wait: 4 },
        { name: '核对：拼上了，地层接上了', run: () => { if (!S.joined || !S.saw.strata) throw new Error(JSON.stringify(S.saw)); } },
        { name: '看中龙化石', run: () => W.ev.btns[1].click(), wait: 1.5 },
        { name: '回到 2 亿年前', run: () => W.mode.el.querySelectorAll('button')[1].click(), wait: 3.5 },
        { name: '让时间往前走', run: () => W.a.btns[0].click(), wait: 6 },
        { name: '拖到 6500 万年前', run: () => { S.play = false; setT(65); }, wait: 1.5 },
        { name: '走到现在', run: () => setT(0), wait: 2 },
        { name: '核对：看完了', run: () => { if (!S.saw.now) throw new Error(JSON.stringify(S.saw)); } },
        { name: '回到拼一拼', run: () => W.mode.el.querySelectorAll('button')[0].click(), wait: 3 },
        { name: '重来', run: () => W.a.btns[1].click(), wait: 2 },
        { name: '核对：全部还原', run: () => { if (S.joined || S.strata || S.fossil || Object.keys(S.saw).length || S.q.angleTo(new THREE.Quaternion()) > 0.05) throw new Error('没有还原'); } },
      ] },
      group: root,
      globe,
      arrive: () => { S.lift = 0; layout(0); },
      /** 收起来之前：大陆先回到现在的位置（接着升回去的是今天的地球） */
      leave: () => { S.play = false; S.drag = null; S.leave = 0.001; return 0.75; },
      card: false,
      emerge: 'flat',
      size: { w: 0.36, d: 0.26, h: 0.225 },
      view: { elev: ELEV, azim: 0, lookY: 0.47, frameMargin: 1.2 },
      pointer,
      save: () => ({ mode: S.mode, q: S.q.toArray(), joined: S.joined, t: S.t, strata: S.strata, fossil: S.fossil, saw: { ...S.saw }, used: S.used, from: S.from }),
      restore: (o) => { Object.assign(S, o, { q: new THREE.Quaternion().fromArray(o.q), saw: { ...o.saw } }); S.go = null; if (!S.joined && S.q.angleTo(FIT) < 0.002) S.q.identity(); W?.mode.set(S.mode === 'fit' ? 0 : 1); W?.range.set(MAX - S.t); W?.ev.btns.forEach((b, i) => b.classList.toggle('ghost', !S[i ? 'fossil' : 'strata'])); era = eraAt(S.t); drawBtns(); drawLog(); say(S.mode === 'time' ? ERA[era][1] : S.joined ? '南美洲还拼在非洲旁边。打开古老地层、中龙化石看一看。' : '接着推南美洲，看拼不拼得上。'); },
      mount(ui) {
        const log = h('div', { class: 'timeline' }), chart = h('canvas', { width: 680, height: 300, style: 'width:100%;display:block;margin:4px 0 8px' }), read = h('div', { class: 'read-out' });
        const mode = seg('', ['拼一拼', '2 亿年来'], (_, i) => setMode(i ? 'time' : 'fit')), a = buttons([{ text: '帮我拼上', onClick: main }, { text: '重来', ghost: true, onClick: reset }]);
        const ev = buttons([{ text: '古老地层', ghost: true, onClick: () => setK('strata', !S.strata) }, { text: '中龙化石', ghost: true, onClick: () => setK('fossil', !S.fossil) }]);
        const input = h('input', { type: 'range', min: 0, max: MAX, step: 1, value: 0 }), range = { set: (x) => { input.value = x; } }; input.oninput = () => { S.play = false; setT(MAX - Number(input.value)); drawBtns(); };
        const time = h('div', { class: 'ctl' }, input, read, h('div', { class: 'bar-title' }, '南美洲和非洲隔开多远（千米）'), chart);
        ui.controls.append(mode.el, a.el, time, h('div', { class: 'bar-title' }, '除了海岸线，还有什么对得上'), ev.el);
        ui.data.append(h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W = { ui, log, chart, read, mode, a, ev, range, time }; drawBtns(); drawLog(); drawChart(); layout(0); say(START_TXT);
      },
      update(dt) {
        const d = Math.min(dt, 0.05); if (S.lift < 1 && ready) S.lift = Math.min(1, S.lift + d / 0.9); if (S.leave) S.leave += d / 0.7;
        if (S.play && S.mix > 0.98) { setT(S.t - d * (S.t < 66 && S.t > 16 ? 5 : 13)); if (S.t <= 0) { S.play = false; drawBtns(); } }
        const j = S.go?.join && S.q.angleTo(FIT) < 0.07; if (j) join();
        layout(d); live.forEach((l) => l.tick(d)); air.forEach((l) => l.tick(d));
      },
      dispose() { land.dispose(); live.forEach((l) => l.material.map.dispose()); strata.dispose(); shelf.dispose(); },
    };
  },
};
