// 坡脚一点点没了：河水掏空，或者挖机一口口挖掉（滑坡活页“四种原因”用）。
// 坡已经按“坡脚没了”的样子建好，这里只补上还没被拿走的那一块土，随 t（0 原样，1 全没了）从外往里缩：每帧只改这一小块，不重建整面坡。
import * as THREE from 'three';

const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const NU = 12, NZ = 18, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** hN 原来的坡面，hE 坡脚没了以后的坡面，[uA, uB] 要拿走的那一段；skin、face 是原来那面坡的地面贴图、剖面贴图 */
export function makeToeCut({ kind, W, ZB, ZF, VMAX, hN, hE, uA, uB, skin, face, floor, soil = 0x9a7650 }) {
  const g = new THREE.Group(), geo = (n) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); return q; };
  const quads = (a, b) => { const I = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = i * (b + 1) + j, q = p + b + 1; I.push(p, p + 1, q, p + 1, q + 1, q); } return I; };
  const mesh = (q, mat) => { const m = new THREE.Mesh(q, mat); m.raycast = () => {}; m.frustumCulled = false; g.add(m); return m; };
  const top = geo((NU + 1) * (NZ + 1)), cut = geo((NZ + 1) * 2), sides = [ZF, ZB].map(() => geo((NU + 1) * 2)); top.setIndex(quads(NU, NZ)); cut.setIndex(quads(NZ, 1)); sides.forEach((q) => q.setIndex(quads(NU, 1)));
  const faceM = new THREE.MeshStandardMaterial({ map: face, roughness: 0.95, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: 0.13, side: THREE.DoubleSide });
  mesh(top, new THREE.MeshBasicMaterial({ map: skin, side: THREE.DoubleSide })); const cutMesh = mesh(cut, new THREE.MeshLambertMaterial({ color: soil, side: THREE.DoubleSide })); sides.forEach((q) => mesh(q, faceM));
  const zAt = (j) => ZB + (ZF - ZB) * j / NZ, jag = Array.from({ length: NZ + 1 }, (_, j) => hash2(j, 7) - 0.5);
  const edge = (t, j) => clamp(uB + (uA - uB) * t + jag[j] * 0.005 * Math.sin(Math.PI * clamp(t, 0, 1)), uA, uB);          // 边是一口一口啃出来的，不是一刀切齐

  // 掉下来的土块
  const NC = 26, clods = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0013, 0), new THREE.MeshLambertMaterial({ color: soil }), NC), o = new THREE.Object3D(), cs = Array.from({ length: NC }, (_, k) => ({ t: hash2(k, 3), z: 0, u: 0, y: 0, sc: 0.6 + hash2(k, 5) })); clods.raycast = () => {}; clods.frustumCulled = false; g.add(clods);
  // 河水冲刷：贴着岸边走的水花；挖坡脚：一台小挖机
  const NF = 34, foam = kind === 'river' ? new THREE.InstancedMesh(new THREE.BoxGeometry(0.0007, 0.0003, 0.0052), new THREE.MeshBasicMaterial({ color: 0xf2f8fa, transparent: true, opacity: 0.85 }), NF) : null; if (foam) { foam.raycast = () => {}; foam.frustumCulled = false; g.add(foam); }
  const dig = kind === 'road' ? digger() : null; if (dig) g.add(dig.g);

  let clock = 0, leave = 0, last = -1;
  const shape = (t) => {
    if (t === last) return; last = t; g.visible = true; const on = t < 0.999, P = top.attributes.position, T = top.attributes.uv, C = cut.attributes.position; g.children.slice(0, 4).forEach((m) => (m.visible = on)); if (!on) return;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NZ; j++) { const z = zAt(j), u = uA + (edge(t, j) - uA) * i / NU, q = i * (NZ + 1) + j; P.setXYZ(q, u, Math.max(hN(u, z), hE(u, z)) + 0.00025, z); T.setXY(q, u / W, 1 - j / NZ); }
    for (let j = 0; j <= NZ; j++) { const z = zAt(j), u = edge(t, j); C.setXYZ(j * 2, u, hE(u, z), z); C.setXYZ(j * 2 + 1, u, Math.max(hN(u, z), hE(u, z)) + 0.00025, z); }
    sides.forEach((q, s) => { const z = s ? ZB : ZF, p = q.attributes.position, v = q.attributes.uv; for (let i = 0; i <= NU; i++) { const u = uA + (edge(t, s ? 0 : NZ) - uA) * i / NU, a = hE(u, z), b = Math.max(hN(u, z), a) + 0.00025; p.setXYZ(i * 2, u, a, z + (s ? -0.0004 : 0.0004)); p.setXYZ(i * 2 + 1, u, b, z + (s ? -0.0004 : 0.0004)); v.setXY(i * 2, u / W, a / VMAX); v.setXY(i * 2 + 1, u / W, b / VMAX); } p.needsUpdate = v.needsUpdate = true; q.computeVertexNormals(); });
    P.needsUpdate = T.needsUpdate = C.needsUpdate = true; cut.computeVertexNormals(); cutMesh.visible = on;
  };
  const step = (t, dt, busy) => {          // busy：正在掏、正在挖
    clock += dt; shape(t);
    cs.forEach((c, k) => {
      c.t += dt * 1.9; if (c.t >= 1) { if (busy && t < 0.995) { const j = Math.floor(hash2(k, Math.floor(clock * 7)) * NZ); c.t = 0; c.z = zAt(j); c.u = edge(t, j); c.y = hN(c.u, c.z); c.live = true; } else c.live = false; }
      const s = c.live ? c.t : 0; o.position.set(c.u + s * 0.006, Math.max(floor, c.y - s * s * 0.022), c.z); o.rotation.set(s * 6, k, 0); o.scale.setScalar(c.live ? c.sc : 0); o.updateMatrix(); clods.setMatrixAt(k, o.matrix); }); clods.instanceMatrix.needsUpdate = true;
    if (foam) { foam.visible = busy; if (busy) { for (let k = 0; k < NF; k++) { const f = (hash2(k, 11) + clock * (0.5 + 0.25 * hash2(k, 13))) % 1, z = ZB + (ZF - ZB) * f, j = Math.round(f * NZ), near = k % 2 ? 0.0012 + 0.002 * hash2(k, 17) : 0.004 + 0.022 * hash2(k, 17); o.position.set(Math.min(0.173, edge(t, j) + near), floor + 0.0004, z); o.rotation.set(0, 0.12 * Math.sin(k + clock * 3), 0); o.scale.setScalar(1); o.updateMatrix(); foam.setMatrixAt(k, o.matrix); } foam.instanceMatrix.needsUpdate = true; } }
    if (dig) { const work = busy && t < 0.72; leave = work ? 0 : Math.min(1, leave + dt / 0.9); const z = -0.03 * Math.cos(clock * 0.7) * (1 - leave) + (ZB + 0.004) * leave;          // 快塌之前挖机先沿着路开走
      dig.g.visible = leave < 1; dig.pose(clock, Math.min(0.1385, edge(t, Math.round((z - ZB) / (ZF - ZB) * NZ)) + 0.0168), floor, z, work); }
  };
  return { g, step };
}

/** 一台小挖机：履带、车身、驾驶室、会挖的动臂和铲斗。朝 −x（坡脚）挖 */
function digger() {
  const g = new THREE.Group(), Y = new THREE.MeshLambertMaterial({ color: 0xe8a92c }), K = new THREE.MeshLambertMaterial({ color: 0x3a3a3c }), B = new THREE.MeshLambertMaterial({ color: 0x9cc4d8 });
  const box = (w, h, d, m, x, y, z, p) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.raycast = () => {}; p.add(q); return q; };
  box(0.0092, 0.0022, 0.0019, K, 0, 0.0011, 0.0026, g); box(0.0092, 0.0022, 0.0019, K, 0, 0.0011, -0.0026, g);
  const body = new THREE.Group(); body.position.y = 0.0022; g.add(body); box(0.0078, 0.0032, 0.0062, Y, 0.0008, 0.0018, 0, body); box(0.0034, 0.0036, 0.0028, B, -0.0012, 0.0052, 0.0014, body); box(0.0038, 0.0007, 0.0032, Y, -0.0012, 0.0073, 0.0014, body);
  const boom = new THREE.Group(); boom.position.set(-0.0022, 0.0032, -0.0014); body.add(boom); box(0.0088, 0.0012, 0.0012, Y, -0.0044, 0, 0, boom);
  const arm = new THREE.Group(); arm.position.set(-0.0086, 0, 0); boom.add(arm); box(0.0062, 0.001, 0.001, Y, -0.0031, 0, 0, arm); const buck = box(0.0024, 0.0024, 0.003, K, -0.0066, -0.0006, 0, arm); buck.rotation.z = 0.5;
  g.scale.setScalar(1.15);
  return { g, pose(t, x, y, z, busy) { const c = busy ? Math.sin(t * 4.2) : 0; g.position.set(x, y, z); boom.rotation.z = -0.62 - 0.16 * c; arm.rotation.z = 1.15 + 0.42 * c; body.rotation.y = busy ? 0.14 * Math.sin(t * 2.1) : 0; } };
}
