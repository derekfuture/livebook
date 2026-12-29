// 台风的云：一团有体积的云，在着色器里沿视线一步步累加（不是贴图），从正中切开——上面看得到螺旋云带，切面看得到云墙和台风眼。
// 形状全由几个量决定（长多高、转没转起来、有没有眼），拖时间、拖位置都不用重建。步数按帧时间自动减，慢的电脑也转得动。
import * as THREE from 'three';
import { EYE } from './typhoon.js';

/** 一块可以无缝重复的三维噪声（只算一次） */
let noiseTex = null;
export function noise3() {
  if (noiseTex) return noiseTex;
  const N = 40, out = new Uint8Array(N * N * N); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const f = new Float32Array(N * N * N); let amp = 0.56;
  for (const P of [5, 10, 20]) {
    const g = Float32Array.from({ length: P * P * P }, rnd), at = [];
    for (let i = 0; i < N; i++) { const u = (i / N) * P, a = Math.floor(u), t = u - a; at.push([a % P, (a + 1) % P, t * t * (3 - 2 * t)]); }
    for (let z = 0, n = 0; z < N; z++) { const [z0, z1, tz] = at[z]; for (let y = 0; y < N; y++) { const [y0, y1, ty] = at[y], a = (z0 * P + y0) * P, b = (z0 * P + y1) * P, c = (z1 * P + y0) * P, d = (z1 * P + y1) * P; for (let x = 0; x < N; x++, n++) { const [x0, x1, tx] = at[x], l = (i) => g[i + x0] + (g[i + x1] - g[i + x0]) * tx, p = l(a) + (l(b) - l(a)) * ty, q = l(c) + (l(d) - l(c)) * ty; f[n] += amp * (p + (q - p) * tz); } } }
    amp *= 0.5;
  }
  for (let i = 0; i < f.length; i++) out[i] = Math.max(0, Math.min(255, (f[i] - 0.2) * 1.65 * 255));
  noiseTex = new THREE.Data3DTexture(out, N, N, N); noiseTex.format = THREE.RedFormat; noiseTex.minFilter = noiseTex.magFilter = THREE.LinearFilter; noiseTex.wrapS = noiseTex.wrapT = noiseTex.wrapR = THREE.RepeatWrapping; noiseTex.unpackAlignment = 1; noiseTex.needsUpdate = true;
  return noiseTex;
}

/** 云所在的盒子 lo—hi；前面（z = hi.z）就是切面 */
export function makeStorm(lo, hi) {
  const uni = { nz: { value: noise3() }, lo: { value: lo }, hi: { value: hi }, cam: { value: new THREE.Vector3() }, cx: { value: 0 }, spin: { value: 0 }, tower: { value: 0 }, org: { value: 0 }, eye: { value: 0 }, dim: { value: 1 }, heat: { value: 0 }, steps: { value: 46 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp sampler3D;
      uniform sampler3D nz; uniform vec3 lo, hi, cam; uniform float cx, spin, tower, org, eye, dim, heat, steps; varying vec3 vP;
      float S(float a, float b, float x){ return smoothstep(a, b, x); }
      float grain;
      float dens(vec3 p){
        vec2 q = vec2(p.x - cx, -p.z); float r = length(q), h = (p.y - lo.y) / (hi.y - lo.y);
        float tw = org * 2.1 * log(max(r, 0.006) / 0.02) - spin, c = cos(tw), s = sin(tw); vec2 w = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
        float n = texture(nz, vec3(w.x, h * 0.098, w.y) / 0.062).r; grain = n;
        // 还没转起来：一堆各长各的云塔
        float big = texture(nz, vec3(q.x, 0.021, q.y) / 0.17).r, c0 = S(0.42, 0.62, big) * (1.0 - S(0.045, 0.085, r)), t0 = tower * (0.4 + 0.55 * big);
        float v0 = c0 * S(0.0, 0.03, h) * (1.0 - S(t0 * 0.8, t0 + 0.02, h));
        // 转起来：中间一圈云墙，外面两条往里卷的云带，顶上一层往外铺的薄云
        float a = atan(w.y, w.x), arm = 0.5 + 0.5 * cos(2.0 * a), core = 1.0 - S(0.034, 0.066, r), band = S(0.3, 0.8, arm + (n - 0.5) * 0.7) * (1.0 - S(0.1, 0.15, r));
        float top = tower * mix(0.42, 0.97, 1.0 - S(0.03, 0.105, r)), body = max(core, band) * S(0.0, 0.03, h) * (1.0 - S(top * 0.86, top, h));
        float shield = (0.55 + 0.4 * arm) * (1.0 - S(0.055, 0.12, r)) * S(0.62, 0.72, h) * (1.0 - S(0.84, 0.95, h));
        float hole = mix(1.0, S(${EYE.toFixed(4)} * 0.75 + h * 0.007, ${EYE.toFixed(4)} * 1.15 + h * 0.009, r), eye);
        float v1 = max(body, shield) * hole;
        float e = S(0.0, 0.03, p.x - lo.x) * S(0.0, 0.03, hi.x - p.x) * S(0.0, 0.03, p.z - lo.z);
        return S(0.0, 0.3, mix(v0, v1, org) * e * dim * 1.25 - (1.0 - n) * 0.72);
      }
      void main(){
        vec3 d = normalize(vP - cam), inv = 1.0 / d, a = (lo - cam) * inv, b = (hi - cam) * inv, mn = min(a, b), mx = max(a, b);
        float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(mx.x, min(mx.y, mx.z)); if (t1 <= t0) discard;
        float st = max(0.0022, 0.24 / steps), j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), t = t0 + st * j * 0.9; vec3 acc = vec3(0.0); float al = 0.0;
        for (int i = 0; i < 80; i++) {
          if (t > t1 || al > 0.97) break; vec3 p = cam + d * t; float k = dens(p);
          if (k > 0.01) {
            float g = grain, h = (p.y - lo.y) / (hi.y - lo.y), up = dens(p + vec3(-0.004, 0.011, 0.005));
            float lit = clamp(0.06 + 0.42 * h + 0.46 * (1.0 - up) + (g - 0.5) * 0.75, 0.0, 1.0);
            vec3 col = mix(vec3(0.38, 0.44, 0.53), vec3(1.0, 0.995, 0.985), lit); col = mix(col, vec3(1.0, 0.60, 0.34), heat * 0.75 * S(0.0, 0.25, h) * (1.0 - S(0.35, 0.95, h)) * (1.0 - S(0.02, 0.06, abs(p.x - cx))) * S(-0.03, 0.0, p.z)); float o = 1.0 - exp(-k * st * 240.0);
            acc += (1.0 - al) * o * col; al += (1.0 - al) * o;
          }
          t += st;
        }
        if (al < 0.004) discard; gl_FragColor = vec4(acc, al);
      }`,
  });
  const size = hi.clone().sub(lo), geo = new THREE.BoxGeometry(size.x, size.y, size.z).translate((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2), mesh = new THREE.Mesh(geo, mat), v = new THREE.Vector3();
  mesh.renderOrder = 8; mesh.raycast = () => {}; mesh.onBeforeRender = (_r, _s, camera) => { uni.cam.value.copy(mesh.worldToLocal(v.setFromMatrixPosition(camera.matrixWorld))); };
  let slow = 0, seen = 0;
  return {
    mesh, uni,
    /** 连着一阵子掉帧，就少走几步 */
    pace(dt) { if (dt > 0.2) return; seen++; slow += dt > 0.026 ? 1 : 0; if (seen < 50) return; if (slow > 30 && uni.steps.value > 18) uni.steps.value *= 0.7; seen = slow = 0; },
  };
}

/** 海面（连同前面、右边切开的水）：浪随风变大，暖的一层偏橙，台风底下暗、台风眼里亮；风暴潮时靠岸的水抬起来 */
export function makeSea({ x0, x1, z0, z1, y, coast }) {
  const NX = 110, NZ = 44, pos = [], top = [], idx = [];
  const quad = (nx, nz, at) => { const o = pos.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const [px, py, pz, tp] = at(i / nx, j / nz); pos.push(px, py, pz); top.push(tp); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  quad(NX, NZ, (u, v) => [x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * v, 1]); quad(NX, 6, (u, v) => [x0 + (x1 - x0) * u, y * (1 - v), z1, 1 - v]); quad(NZ, 6, (u, v) => [x1, y * (1 - v), z1 + (z0 - z1) * u, 1 - v]); quad(NX, 6, (u, v) => [x1 + (x0 - x1) * u, y * (1 - v), z0, 1 - v]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('top', new THREE.Float32BufferAttribute(top, 1)); geo.setIndex(idx);
  const uni = { t: { value: 0 }, cx: { value: 0 }, k: { value: 0 }, eye: { value: 0 }, warm: { value: 1 }, surge: { value: 0 }, y0: { value: y }, coast: { value: coast } };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.DoubleSide,
    vertexShader: `uniform float t, cx, k, surge, coast; attribute float top; varying vec3 vP; varying float vT, vH; varying vec3 vN;
      float amp(vec2 p){ float r = length(vec2(p.x - cx, p.y)); return 0.00022 + 0.0011 * k * exp(-pow(max(r - 0.02, 0.0) / 0.07, 2.0)); }
      float wave(vec2 p){ return sin(p.x * 330.0 + p.y * 120.0 + t * 2.6) * 0.45 + sin(p.x * 190.0 - p.y * 260.0 + t * 1.9) * 0.35 + sin(p.x * 620.0 + p.y * 410.0 - t * 3.4) * 0.2; }
      void main(){ vec3 p = position; vec2 q = p.xz; float a = amp(q), h = wave(q); vH = h * a / 0.0013; float e = 0.0006, hx = (wave(q + vec2(e, 0.0)) - h) * a / e, hz = (wave(q + vec2(0.0, e)) - h) * a / e;
        vN = normalize(vec3(-hx, 1.0, -hz)); p.y += top * (h * a + surge * 0.0088 * (1.0 - smoothstep(coast, coast + 0.09, p.x))); vP = position; vT = top; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float cx, k, eye, warm, y0; varying vec3 vP; varying float vT, vH; varying vec3 vN;
      void main(){ float r = length(vec2(vP.x - cx, vP.z)), under = k * (1.0 - smoothstep(0.05, 0.125, r)) * (1.0 - eye * (1.0 - smoothstep(0.008, 0.017, r)));
        vec3 c;
        if (vT > 0.999) { float l = clamp(dot(normalize(vN), normalize(vec3(-0.35, 1.0, 0.45))), 0.0, 1.0); c = mix(vec3(0.16, 0.42, 0.56), vec3(0.34, 0.65, 0.72), pow(l, 3.0)); c = mix(c, vec3(0.30, 0.60, 0.62), warm * 0.35); c = mix(c, vec3(0.93, 0.97, 0.98), smoothstep(0.42, 0.9, vH) * 0.85); c *= 1.0 - 0.45 * under; }
        else { float d = 1.0 - vP.y / y0; vec3 deep = mix(vec3(0.17, 0.42, 0.60), vec3(0.06, 0.20, 0.36), d); vec3 hot = vec3(0.93, 0.58, 0.33); c = mix(deep, hot, warm * 0.82 * (1.0 - smoothstep(0.22, 0.62, d))); }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.raycast = () => {};
  return { mesh, uni };
}
