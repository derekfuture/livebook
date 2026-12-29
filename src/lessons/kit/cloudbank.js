// 一片雨云：盒子里的噪点沿视线累加（底是平的、发灰，顶上一团团、发亮）。cover 0—1 是多厚；wet 越大云底越暗。
import * as THREE from 'three';
import { noise3 } from './typhoonview.js';
let tex = null;
export function cloudBank({ x0, x1, y0, y1, z0, z1, scale = 0.09 }) {
  tex ||= noise3();
  const uni = { nz: { value: tex }, lo: { value: new THREE.Vector3(x0, y0, z0) }, hi: { value: new THREE.Vector3(x1, y1, z1) }, cam: { value: new THREE.Vector3() }, cover: { value: 0 }, wet: { value: 1 }, t: { value: 0 }, steps: { value: 34 } };
  const mat = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.BackSide, depthTest: true,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D nz; uniform vec3 lo, hi, cam; uniform float cover, wet, t, steps; varying vec3 vP;
      float cl(vec3 p){ vec3 u = (p - lo) / (hi - lo), e = min(u, 1.0 - u); vec2 k = (u.xz - 0.5) * 2.0; float edge = 1.0 - smoothstep(0.45, 1.0, length(k) + 0.35 * (texture(nz, vec3(p.xz * 6.0, 0.3)).r - 0.5));
        float n = texture(nz, vec3(p.x + t * 0.004, p.y, p.z) / ${scale.toFixed(3)}).r, m = texture(nz, vec3(p.x + t * 0.004, p.y * 1.2, p.z) / ${(scale * 0.38).toFixed(3)}).r, top = 0.35 + 0.65 * n;
        return smoothstep(0.0, 0.3, edge * smoothstep(0.0, 0.12, u.y) * (1.0 - smoothstep(top * 0.7, top, u.y)) * 1.25 - (1.0 - mix(n, m, 0.4)) * 0.8 - (1.0 - cover) * 0.9); }
      void main(){ vec3 d = normalize(vP - cam), inv = 1.0 / d, a = (lo - cam) * inv, b = (hi - cam) * inv, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(mx.x, min(mx.y, mx.z)); if (t1 <= t0 || cover < 0.01) discard;
        float st = (hi.y - lo.y) * 3.2 / steps, s = t0 + st * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), al = 0.0; vec3 acc = vec3(0.0);
        for (int i = 0; i < 90; i++) { if (s > t1 || al > 0.96) break; vec3 p = cam + d * s; float q = cl(p); if (q > 0.01) { float up = cl(p + vec3(0.003, 0.012, 0.004)), h = (p.y - lo.y) / (hi.y - lo.y), o = 1.0 - exp(-q * st * 170.0); vec3 c = mix(mix(vec3(0.62, 0.66, 0.72), vec3(0.30, 0.34, 0.42), wet), mix(vec3(0.98, 0.985, 1.0), vec3(0.80, 0.83, 0.88), wet), clamp(0.2 + 0.75 * (1.0 - up), 0.0, 1.0) * smoothstep(0.0, 0.55, h)); acc += (1.0 - al) * o * c; al += (1.0 - al) * o; } s += st; }
        if (al < 0.004) discard; gl_FragColor = vec4(acc, al); }` });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat), v = new THREE.Vector3(); mesh.renderOrder = 9; mesh.raycast = () => {}; mesh.userData.noFrame = true;
  mesh.onBeforeRender = (_r, _s, camera) => { uni.cam.value.copy(mesh.worldToLocal(v.setFromMatrixPosition(camera.matrixWorld))); };
  let slow = 0, seen = 0; return { mesh, uni, pace(dt) { if (dt > 0.2) return; seen++; slow += dt > 0.026 ? 1 : 0; if (seen < 50) return; if (slow > 30 && uni.steps.value > 14) uni.steps.value *= 0.7; seen = slow = 0; } };
}
