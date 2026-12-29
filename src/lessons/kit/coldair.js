// 寒潮的空气：贴着地面的冷空气（淡蓝、有厚度）和冷锋上空的云，都在一个着色器里沿视线累加；前面的切面另画一层，边界清楚、看得见往南流。
import * as THREE from 'three';
import { noise3 } from './typhoonview.js';

const GY = 'float gy(float x){ return 0.022 - 0.012 * smoothstep(-0.13, 0.02, x); }';
/** 冷空气厚度放进一张一行的贴图里（256 格），着色器和切面都从这里取，和算法是同一条线 */
export function coldAir({ x0, x1, y1, z0, z1 }) {
  const N = 256, data = new Float32Array(N * 4), tex = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter;
  const uni = { nz: { value: noise3() }, hc: { value: tex }, lo: { value: new THREE.Vector3(x0, 0, z0) }, hi: { value: new THREE.Vector3(x1, y1, z1) }, cam: { value: new THREE.Vector3() }, xf: { value: -1 }, cloud: { value: 0 }, cold: { value: 0 }, t: { value: 0 }, flow: { value: 0 }, wet: { value: 0 }, steps: { value: 40 }, dens: { value: 1 } };
  const HC = `float hc(float x){ float u = clamp((x - lo.x) / (hi.x - lo.x), 0.0, 1.0) * ${(N - 1).toFixed(1)}, i = floor(u); return mix(texture2D(hc_, vec2((i + 0.5) / ${N}.0, 0.5)).r, texture2D(hc_, vec2((min(i + 1.0, ${N - 1}.0) + 0.5) / ${N}.0, 0.5)).r, u - i); }`.replaceAll('hc_', 'hcT');
  const U = { ...uni, hcT: uni.hc };
  const vol = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D nz; uniform sampler2D hcT; uniform vec3 lo, hi, cam; uniform float xf, cloud, cold, t, wet, steps, dens; varying vec3 vP;
      ${GY} ${HC}
      float cl(vec3 p){          // 冷锋上空的云：暖空气被冷空气从底下抬起来，云在锋面上方，往后（北）斜着铺开
        float d = xf - p.x, w = smoothstep(-0.03, 0.012, d) * (1.0 - smoothstep(0.05, 0.15, d)); if (w < 0.01) return 0.0; w *= smoothstep(lo.z, lo.z + 0.03, p.z) * (1.0 - smoothstep(hi.z - 0.03, hi.z, p.z));
        float b = gy(p.x) + max(hc(p.x), 0.012) + 0.010 + 0.10 * max(0.0, -d) + 0.16 * max(0.0, d), n = texture(nz, vec3(p.x - xf * 0.6, p.y, p.z) / 0.075 + vec3(t * 0.01, 0.0, 0.0)).r, m = texture(nz, vec3(p.x - xf * 0.6, p.y * 1.3, p.z) / 0.03).r;
        float top = 0.045 + 0.05 * n * smoothstep(-0.03, 0.02, d) + 0.012 * m - 0.14 * max(0.0, d) + 0.16 * max(0.0, d), v = smoothstep(b - 0.003, b + 0.005, p.y) * (1.0 - smoothstep(top, top + 0.03, p.y));
        return smoothstep(0.0, 0.32, w * v * 1.3 - (1.0 - mix(n, m, 0.35)) * 0.78) * cloud; }
      void main(){
        vec3 d = normalize(vP - cam), inv = 1.0 / d, a = (lo - cam) * inv, b = (hi - cam) * inv, mn = min(a, b), mx = max(a, b);
        float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(mx.x, min(mx.y, mx.z)); if (t1 <= t0) discard;
        float st = max(0.0024, 0.2 / steps), j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), s = t0 + st * j; vec3 acc = vec3(0.0); float al = 0.0;
        for (int i = 0; i < 90; i++) {
          if (s > t1 || al > 0.97) break; vec3 p = cam + d * s; float g = gy(p.x); if (p.y < g) break;
          float n = texture(nz, vec3(p.x - t * 0.012, p.y * 1.6, p.z) / 0.09).r, h = hc(p.x) * (0.9 + 0.2 * n), y = p.y - g, e = smoothstep(0.0, 0.012, p.x - lo.x) * smoothstep(0.0, 0.012, p.z - lo.z);
          float k = h > 0.0008 ? (1.0 - smoothstep(h * 0.9, h, y)) * e : 0.0, o = 1.0 - exp(-k * st * (3.5 + 5.0 * cold) * dens); vec3 c = mix(vec3(0.62, 0.80, 0.95), vec3(0.32, 0.55, 0.90), cold * (1.0 - y / max(h, 0.001)) );
          float q = cl(p); if (q > 0.01) { float up = cl(p + vec3(0.002, 0.012, 0.004)), lit = clamp(0.25 + 0.75 * (1.0 - up), 0.0, 1.0), oc = 1.0 - exp(-q * st * 210.0); vec3 cc = mix(vec3(0.42, 0.46, 0.54), vec3(0.97, 0.98, 1.0), lit) * (1.0 - 0.15 * wet); c = mix(c, cc, oc / max(oc + o * (1.0 - oc), 1e-4)); o = oc + o * (1.0 - oc); }
          acc += (1.0 - al) * o * c; al += (1.0 - al) * o; s += st;
        }
        if (al < 0.004) discard; gl_FragColor = vec4(acc, al);
      }` });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1, z1 - z0).translate((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2), vol), v = new THREE.Vector3(); mesh.renderOrder = 8; mesh.raycast = () => {}; mesh.userData.noFrame = true;
  mesh.onBeforeRender = (_r, _s, camera) => { uni.cam.value.copy(mesh.worldToLocal(v.setFromMatrixPosition(camera.matrixWorld))); };
  // 切面：冷空气的剖面，深浅是冷的程度，一道道往南流
  const face = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1).translate((x0 + x1) / 2, y1 / 2, z1 + 0.0004), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D hcT; uniform vec3 lo, hi; uniform float cold, t, flow, xf, dens; varying vec3 vP; ${GY} ${HC}
      float hash(float n){ return fract(sin(n * 91.7) * 43758.5); }
      void main(){ float g = gy(vP.x), h = hc(vP.x), y = vP.y - g; if (h < 0.0006 || y < 0.0 || y > h + 0.0012) discard;
        float px = fwidth(vP.y), line = 1.0 - smoothstep(0.0007, 0.0007 + px * 1.5, abs(y - h)), k = y / h;
        vec3 c = mix(vec3(0.16, 0.36, 0.78), vec3(0.55, 0.76, 0.96), k); float a = (0.22 + 0.2 * cold) * mix(0.55, 1.0, dens) * (1.0 - 0.35 * k);
        float row = floor(y / 0.0052), u = vP.x * 14.0 - t * (0.5 + 0.35 * hash(row)) + hash(row + 3.0) * 7.0, f = fract(u), s = smoothstep(0.0, 0.75, f) * (1.0 - smoothstep(0.9, 1.0, f)) * (1.0 - smoothstep(0.12, 0.3, abs(fract(y / 0.0052) - 0.5)));
        c = mix(c, vec3(1.0), s * flow * 0.8); a = max(a, s * flow * 0.8); c = mix(c, vec3(0.10, 0.24, 0.62), line); a = max(a, line * 0.95);
        gl_FragColor = vec4(c, a); }` })); face.renderOrder = 9; face.raycast = () => {}; face.userData.noFrame = true;
  let slow = 0, seen = 0;
  return { mesh, face, uni,
    profile(f) { for (let i = 0; i < N; i++) data[i * 4] = f(x0 + ((x1 - x0) * i) / (N - 1)); tex.needsUpdate = true; },
    pace(dt) { if (dt > 0.2) return; seen++; slow += dt > 0.026 ? 1 : 0; if (seen < 50) return; if (slow > 30 && uni.steps.value > 16) uni.steps.value *= 0.7; seen = slow = 0; } };
}
