// 从地球上“揭”下来的一块地面：圆形的地，罩着半个天空，站在地上看太阳东升西落。摆法和地图一样：上北下南，左西右东。
// 光、影子、天色都由太阳在这里的方向算出来（自己的一套光，不受书桌的灯影响）。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { canvasTex } from './props.js';
import { sunLocal } from './dayspin.js';

const RD = 0.056;          // 天罩的半径
const LIT = 'float day = smoothstep(-0.16, 0.3, s.y); vec3 amb = mix(vec3(0.17, 0.21, 0.36), vec3(0.60, 0.64, 0.70), day); vec3 sunc = mix(vec3(1.0, 0.55, 0.28), vec3(1.0, 0.95, 0.84), smoothstep(0.02, 0.4, s.y)) * smoothstep(-0.02, 0.1, s.y);';
const part = (geo, color, m, glow = 0) => {
  let g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3), w = new Float32Array(n).fill(glow);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('col', new THREE.BufferAttribute(a, 3)); g.setAttribute('glow', new THREE.BufferAttribute(w, 1)); return g;
};
const M4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)), new THREE.Vector3(sx, sy, sz));
const box = (w, h, d, c, x, y, z, glow, ry) => part(new THREE.BoxGeometry(w, h, d), c, M4(x, y + h / 2, z, ry), glow);
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => part(new THREE.SphereGeometry(r, 18, 14), c, M4(x, y, z, 0, sx, sy, sz));
const cyl = (r0, r1, h, c, x, y, z, rz = 0) => part(new THREE.CylinderGeometry(r0, r1, h, 14), c, M4(x, y, z, 0, 1, 1, 1, rz));

/** 林林家：一座带院子的小房子，两棵树 */
function home() {
  const g = [], roof = new THREE.Shape(); roof.moveTo(-0.0165, 0); roof.lineTo(0, 0.0105); roof.lineTo(0.0165, 0); const pr = new THREE.ExtrudeGeometry(roof, { depth: 0.0235, bevelEnabled: false });
  g.push(box(0.028, 0.0155, 0.019, 0xf1e6d2, -0.02, 0, -0.018), part(pr, 0xb4533c, M4(-0.02, 0.0153, -0.0298)));
  g.push(box(0.0058, 0.0105, 0.0006, 0x7a4a2c, -0.0135, 0, -0.0083)); for (const x of [-0.0285, -0.0215]) g.push(box(0.0044, 0.0048, 0.0006, 0x8fb4cc, x, 0.0062, -0.0083, 1));
  for (const [x, z, k] of [[0.026, -0.026, 1.15], [0.035, -0.008, 0.85], [-0.042, -0.002, 0.7]]) g.push(cyl(0.0009 * k, 0.0013 * k, 0.012 * k, 0x7b5638, x, 0.006 * k, z), ball(0.0075 * k, 0x5d9a4a, x, 0.0165 * k, z, 1, 1.1, 1), ball(0.0052 * k, 0x6fab55, x + 0.004 * k, 0.013 * k, z + 0.003 * k));
  return mergeGeometries(g);
}
/** 妈妈出差的地方：几座高楼，一排排窗 */
function city() {
  const g = []; let q = 7; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  for (const [x, z, w, h, c] of [[-0.03, -0.018, 0.013, 0.026, 0xb9c3cf], [-0.013, -0.029, 0.013, 0.036, 0xc9b9a4], [0.005, -0.025, 0.014, 0.029, 0xa9b7c6], [0.024, -0.022, 0.014, 0.022, 0xc7a48d], [0.036, -0.006, 0.009, 0.014, 0xb4bcc6]]) {
    g.push(box(w, h, w, c, x, 0, z)); if (h > 0.03) g.push(box(w * 0.55, 0.005, w * 0.55, c, x, h, z), cyl(0.0002, 0.0005, 0.007, 0x8a8f98, x, h + 0.0085, z));
    for (let y = 0.003; y < h - 0.003; y += 0.0036) for (let i = -1; i <= 1; i++) g.push(box(w * 0.2, 0.0019, 0.0004, 0x7f9bb4, x + i * w * 0.29, y, z + w / 2, rnd() > 0.35 ? 1 : 0));
  }
  return mergeGeometries(g);
}
/** 人：林林粉衣服、两条辫子；妈妈绿衣服、长头发（和课本插图一样）。右手举着电话 */
function figure(kid) {
  const k = kid ? 1 : 1.18, top = kid ? 0xe39ac0 : 0x7d9a35, leg = kid ? 0x4a6ea8 : 0x3b3f4a, skin = 0xf3c9a5, hair = 0x2a2320, g = [];
  for (const x of [-0.0014, 0.0014]) g.push(cyl(0.0011, 0.001, 0.006, leg, x, 0.003, 0), ball(0.0012, 0x3a2f2a, x, 0.0006, 0.0006, 1, 0.6, 1.5));
  g.push(cyl(0.0021, 0.0031, 0.0066, top, 0, 0.0089, 0), ball(0.0022, top, 0, 0.0121, 0), cyl(0.0008, 0.0008, 0.0012, skin, 0, 0.0142, 0), ball(0.0031, skin, 0, 0.0172, 0), ball(0.0034, hair, 0, 0.0179, -0.0007));
  if (kid) for (const x of [-1, 1]) g.push(ball(0.0012, 0xe0457d, x * 0.0032, 0.0176, -0.001), ball(0.0013, hair, x * 0.0041, 0.0155, -0.001, 0.9, 2, 0.9)); else g.push(ball(0.003, hair, 0, 0.0146, -0.0016, 1.1, 1.6, 0.6));
  for (const x of [-0.0011, 0.0011]) g.push(ball(0.0004, 0x2a2320, x, 0.0174, 0.003));
  g.push(cyl(0.0008, 0.0008, 0.0062, top, -0.0034, 0.0095, 0, -0.25));
  const down = cyl(0.0008, 0.0008, 0.0062, top, 0.0034, 0.0095, 0, 0.25), up = mergeGeometries([cyl(0.0008, 0.0008, 0.0042, top, 0.0041, 0.0118, 0.0006, 0.9), cyl(0.0007, 0.0007, 0.004, skin, 0.0049, 0.0148, 0.0008, -0.35), box(0.0009, 0.0036, 0.0016, 0x22262e, 0.0039, 0.0152, 0.0008)]);
  const out = [mergeGeometries([...g, down]), mergeGeometries([...g, up])]; for (const o of out) o.scale(k, k, k); return out;
}

export function groundView({ kind, lat, color }) {
  const grp = new THREE.Group(), s = new THREE.Vector3(0, 1, 0), us = { value: s };
  const mat = new THREE.ShaderMaterial({ uniforms: { s: us, lamp: { value: 0 } }, vertexShader: 'attribute vec3 col; attribute float glow; varying vec3 vC; varying vec3 vN; varying float vG; void main(){ vC = col; vG = glow; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 s; uniform float lamp; varying vec3 vC; varying vec3 vN; varying float vG; void main(){ ${LIT} vec3 n = normalize(vN); vec3 c = vC * (amb * (0.82 + 0.18 * n.y) + sunc * max(dot(n, s), 0.0) * 0.85); c = mix(c, vec3(1.0, 0.76, 0.36), vG * lamp); gl_FragColor = vec4(c, 1.0); \n#include <colorspace_fragment>\n }` });
  // 影子：把同一个形状沿着阳光压到地上，超出圆边的不画
  const shadeM = () => new THREE.ShaderMaterial({ uniforms: { s: us, L: { value: new THREE.Matrix4() }, a: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: 'uniform vec3 s; uniform mat4 L; varying vec2 vP; void main(){ vec4 p = L * vec4(position, 1.0); float y = max(p.y, 0.0); p.xyz -= s * (y / max(s.y, 0.05)); p.y = 0.0003; vP = p.xz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * p; }',
    fragmentShader: `uniform vec3 s; uniform float a; varying vec2 vP; void main(){ if (length(vP) > ${RD.toFixed(4)}) discard; ${LIT} gl_FragColor = vec4(vec3(0.17, 0.27, 0.12) * amb, a); \n#include <colorspace_fragment>\n }` });
  const mesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.raycast = () => {}; grp.add(o); return o; };
  // 地面
  const gt = canvasTex(512, 512, (g, w) => {
    g.fillStyle = kind === 'home' ? '#8fb867' : '#a9aca6'; g.fillRect(0, 0, w, w); let q = 3; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(30,50,20,0.08)'; g.fillRect(r() * w, r() * w, 4, 4); }
    if (kind === 'home') { g.strokeStyle = '#d9c9a0'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(196, 216); g.quadraticCurveTo(210, 330, 300, 360); g.quadraticCurveTo(400, 390, 520, 380); g.stroke(); }
    else { g.fillStyle = '#6f747a'; g.fillRect(0, 330, w, 74); g.fillStyle = '#f0ead2'; for (let x = 10; x < w; x += 54) g.fillRect(x, 364, 28, 6); }
  });
  const gm = new THREE.ShaderMaterial({ uniforms: { s: us, map: { value: gt } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform vec3 s; uniform sampler2D map; varying vec2 vUv; void main(){ ${LIT} gl_FragColor = vec4(texture2D(map, vUv).rgb * (amb + sunc * max(s.y, 0.0) * 0.6), 1.0); \n#include <colorspace_fragment>\n }` });
  const land = mesh(new THREE.CircleGeometry(RD, 72).rotateX(-Math.PI / 2), gm); land.position.y = 0;
  // 底座：一圈，写着东西南北
  const RB = RD + 0.0135, bt = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#f7f0df'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); g.font = '700 84px "PingFang SC", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const k = ((RD + 0.0067) / RB) * w / 2; for (const [t, x, y, c] of [['东', 1, 0, '#b4531a'], ['西', -1, 0, '#b4531a'], ['南', 0, 1, '#5b5546'], ['北', 0, -1, '#5b5546']]) { g.fillStyle = c; g.fillText(t, w / 2 + x * k, w / 2 + y * k + 4); } });
  bt.anisotropy = 8; const base = mesh(new THREE.CircleGeometry(RB, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: bt, transparent: true })); base.position.y = -0.0006;
  const body = mesh(new THREE.CylinderGeometry(RB, RB + 0.001, 0.005, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.6 })); body.position.y = -0.0032; body.castShadow = true;
  for (const [r, y, t] of [[RB, -0.0007, 0.0009], [RD, 0.0002, 0.0007]]) { const m = mesh(new THREE.TorusGeometry(r, t, 8, 120).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color })); m.position.y = y; }
  // 天：只画靠里的半边（近的一边看不见，不挡着里面）
  const sky = mesh(new THREE.SphereGeometry(RD, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { s: us }, side: THREE.BackSide, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 s; varying vec3 vP;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main(){ vec3 p = normalize(vP); float day = smoothstep(-0.14, 0.22, s.y), low = exp(-pow(s.y / 0.2, 2.0)), near = max(dot(p, s), 0.0);
        vec3 c = mix(mix(vec3(0.07, 0.11, 0.26), vec3(0.02, 0.04, 0.13), p.y), mix(vec3(0.72, 0.87, 0.97), vec3(0.24, 0.52, 0.86), p.y), day);
        c = mix(c, vec3(1.0, 0.50, 0.20), low * pow(near, 2.2) * (1.0 - p.y * 0.7) * 0.9); c += vec3(1.0, 0.85, 0.55) * pow(near, 24.0) * day * 0.35;
        vec2 q = vec2(atan(p.z, p.x) * 14.0, p.y * 22.0), i = floor(q), f = fract(q) - 0.5; float h = hash(i); c += vec3(0.95) * step(0.82, h) * (1.0 - smoothstep(0.03, 0.11, length(f))) * (1.0 - day);
        gl_FragColor = vec4(c, 0.97); \n#include <colorspace_fragment>\n }` }));
  sky.renderOrder = -1;
  // 太阳和它今天走过的路
  const glow = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [o, c] of [[0, 'rgba(255,253,240,1)'], [0.3, 'rgba(255,236,160,1)'], [0.38, 'rgba(255,200,90,0.7)'], [1, 'rgba(255,170,60,0)']]) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false })); sun.scale.setScalar(0.021); sun.renderOrder = 4; sun.raycast = () => {}; grp.add(sun);
  const arc = new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => new THREE.Vector3(...sunLocal(6 + (12 * i) / 32, lat)).multiplyScalar(RD * 0.93)));
  const path = new THREE.Mesh(new THREE.TubeGeometry(arc, 64, 0.00045, 6), new THREE.MeshBasicMaterial({ color: 0xffc24a, transparent: true, depthWrite: false })); path.renderOrder = 3; path.raycast = () => {}; grp.add(path);
  // 房子、人和影子
  const st = kind === 'home' ? home() : city(); mesh(st, mat); const stS = mesh(st, shadeM()); stS.frustumCulled = false;
  const fg = figure(kind === 'home'), man = fg.map((g) => mesh(g, mat)), manS = mesh(fg[0], shadeM()); manS.frustumCulled = false;
  const door = kind === 'home' ? [-0.0135, -0.004] : [0.012, -0.01], spot = kind === 'home' ? [0.006, 0.016] : [-0.004, 0.014]; let k = -1;
  return {
    group: grp, R: RB, top: RD,
    /** t：地方时（太阳在哪）；awake：醒着（灯）；out：在屋外；phone：举着电话 */
    set(t, { awake, out: up, phone }, dt = 1) {
      s.set(...sunLocal(t, lat)); sun.position.copy(s).multiplyScalar(RD * 0.93); sun.material.opacity = Math.max(0, Math.min(1, (s.y + 0.03) / 0.06)); sun.visible = sun.material.opacity > 0.01;
      const lamp = 1 - Math.max(0, Math.min(1, (s.y + 0.02) / 0.14)); mat.uniforms.lamp.value = awake ? lamp : lamp * (kind === 'home' ? 0.06 : 0.45);          // 睡了就关灯；城里总有几扇窗亮着
      k = k < 0 ? +up : k + Math.sign(+up - k) * Math.min(Math.abs(+up - k), dt / 0.7); const e = k * k * (3 - 2 * k), x = door[0] + (spot[0] - door[0]) * e, z = door[1] + (spot[1] - door[1]) * e;
      man.forEach((m, i) => { m.visible = k > 0.03 && (i === 1) === !!phone; m.position.set(x, 0, z); m.scale.setScalar(Math.min(1, k * 4)); }); man[0].updateMatrix(); manS.material.uniforms.L.value.copy(man[0].matrix); stS.visible = s.y > 0.02; stS.material.uniforms.a.value = manS.material.uniforms.a.value = Math.min(1, Math.max(0, (s.y - 0.02) / 0.09)); manS.visible = stS.visible && k > 0.03; path.material.opacity = 0.85 * Math.max(0, Math.min(1, (s.y + 0.1) / 0.15));
    },
  };
}
