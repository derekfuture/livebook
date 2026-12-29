// 铺地：一圈素石边，里面抹平了灰，铺一模一样的三角形釉面砖。砖是深孔雀绿的釉，三个角各点一色。
// Ground units: 1 = 1 cm on the page (M metres). The ground is the xy plane, z up out of the page.
// Every tile is the same triangle ABC, either moved along or turned half a turn, so one geometry (three corners in three
// glazes) serves them all; the floor is an instanced mesh cut off at the frame, as a tiler cuts the last tiles.
import * as T from 'three';
import { canvasMap } from './archBench.js';
import { envFor } from './type.js';

export const M = 0.0108;
export const BED = { x: 14.6, y0: -9.2, y1: 11.4 }; // the opening of the frame
export const OUT = { x: 16.2, y0: -13.9, y1: 12.9 };
export const H = 1.0; // thickness of a tile
export const INK = '#2f2a24', GOLD = '#f2b233', BLUE = '#55b0e4', RED = '#ee6047';
const CAP = 420;

const BODY = new T.Color(0x0f3a3d);
const over = (c) => new T.Color(c).multiply(new T.Color(1 / BODY.r, 1 / BODY.g, 1 / BODY.b));
const tint = [over(0x7d5c20), over(0x215a78), over(0x74352a)]; // painted corners A, B, C
const v2 = (x, y) => [x, y];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const len = (a) => Math.hypot(a[0], a[1]);
export const angle = (V, P, Q) => {
  const a = sub(P, V), b = sub(Q, V);
  return Math.acos((a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b)));
};
const dirOf = (V, P) => Math.atan2(P[1] - V[1], P[0] - V[0]);

export function makeFloor(root) {
  const ground = new T.Group();
  root.add(ground);
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(M);
  ground.position.set(0, 0.0125, 0);
  const solid = (m) => {
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const quiet = (m) => {
    m.userData.noFrame = true;
    return m;
  };
  const put = (geo, mat, z = 0, parent = ground) => {
    const m = quiet(new T.Mesh(geo, mat));
    m.position.z = z;
    parent.add(m);
    return m;
  };
  // ---- the stone frame ----
  const shade = canvasMap(256, 256, (g, w) => {
    g.filter = 'none';
    for (let i = 0; i < 26; i++) {
      g.fillStyle = 'rgba(60,44,28,.022)';
      const k = i * 2.1;
      g.beginPath();
      g.moveTo(k + 20, k);
      g.arcTo(w - k, k, w - k, w - k, 26);
      g.arcTo(w - k, w - k, k, w - k, 26);
      g.arcTo(k, w - k, k, k, 26);
      g.arcTo(k, k, w - k, k, 26);
      g.fill();
    }
  });
  const sh = put(new T.PlaneGeometry(2 * OUT.x + 7, OUT.y1 - OUT.y0 + 7), new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }), -1.1);
  sh.position.set(0.5, (OUT.y0 + OUT.y1) / 2 - 0.6, -1.1);
  // One plain kind of stone all round, without joints: the words stand on it.
  const grain = (base, light, dark, n, seed) => {
    const map = canvasMap(512, 512, (g, w, h) => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      let q = seed;
      const rnd = () => ((q = (Math.imul(1664525, q) + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < 46; i++) {
        const x = rnd() * w, y = rnd() * h, a = 40 + rnd() * 110;
        for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
          const c = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, a);
          c.addColorStop(0, rnd() < 0.5 ? light : dark);
          c.addColorStop(1, 'rgba(0,0,0,0)');
          g.globalAlpha = 0.12;
          g.fillStyle = c;
          g.fillRect(0, 0, w, h);
        }
      }
      g.globalAlpha = 1;
      for (let i = 0; i < n; i++) {
        g.fillStyle = rnd() < 0.5 ? light : dark;
        g.fillRect(rnd() * w, rnd() * h, 1.3, 1.3);
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  };
  const stone = grain('#f3ebda', 'rgba(255,252,242,.30)', 'rgba(150,128,96,.13)', 2200, 77);
  stone.repeat.set(0.05, 0.05);
  const outer = new T.Shape(), r = 0.9;
  const box = (s, x0, y0, x1, y1, q) => {
    s.moveTo(x0 + q, y0);
    s.lineTo(x1 - q, y0);
    s.quadraticCurveTo(x1, y0, x1, y0 + q);
    s.lineTo(x1, y1 - q);
    s.quadraticCurveTo(x1, y1, x1 - q, y1);
    s.lineTo(x0 + q, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - q);
    s.lineTo(x0, y0 + q);
    s.quadraticCurveTo(x0, y0, x0 + q, y0);
    return s;
  };
  box(outer, -OUT.x, OUT.y0, OUT.x, OUT.y1, r);
  outer.holes.push(box(new T.Path(), -BED.x, BED.y0, BED.x, BED.y1, 0.05));
  solid(put(new T.ExtrudeGeometry(outer, { depth: H + 1.05, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelOffset: -0.1, bevelSegments: 2 }), new T.MeshStandardMaterial({ map: stone, roughness: 0.92 }), -1.05));
  const lime = grain('#ddd2bc', 'rgba(255,248,230,.30)', 'rgba(110,92,66,.16)', 5200, 5);
  lime.repeat.set(1.6, 1.1);
  const bed = put(new T.PlaneGeometry(2 * BED.x + 0.3, BED.y1 - BED.y0 + 0.3), new T.MeshStandardMaterial({ map: lime, roughness: 1 }), 0);
  bed.position.y = (BED.y0 + BED.y1) / 2;
  bed.receiveShadow = true;

  // ---- the tile: one geometry, rewritten when a corner moves ----
  const N = 3 * (6 + 6) + 3; // two rings of quads and the top
  const pos = new T.Float32BufferAttribute(new Float32Array(N * 3), 3), col = new T.Float32BufferAttribute(new Float32Array(N * 3), 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', pos);
  geo.setAttribute('color', col);
  // The painted glaze: a quarter-disc of colour in each corner. Six corners meet at every point of a finished floor, so the
  // discs close by themselves, whatever the triangle.
  const paint = { uA: { value: new T.Vector2() }, uB: { value: new T.Vector2() }, uC: { value: new T.Vector2() }, uR: { value: 2 }, uK: { value: tint }, uSweep: { value: -99 } };
  // A tile on its way from the back is cut off only as it comes down into the frame.
  const CUT = `\n if ((vFree < 0.5 || vGround.z < 1.3) && (abs(vGround.x) > ${BED.x.toFixed(2)} || vGround.y < ${BED.y0.toFixed(2)} || vGround.y > ${BED.y1.toFixed(2)})) discard;`;
  const painted = (cut) => {
    const mat = envFor(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0, side: cut ? T.DoubleSide : T.FrontSide }), 0.9);
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, paint);
      s.vertexShader = '#ifdef USE_INSTANCING\nattribute vec2 aSeed;\n#endif\nvarying vec2 vTile;\nvarying vec3 vGround;\nvarying vec2 vSeed;\nvarying float vTop;\nvarying float vFree;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  #ifdef USE_INSTANCING
  // Laid by hand: no two tiles lie quite level, so each one catches the light on its own.
  objectNormal.xy += (fract(sin(vec2(dot(aSeed, vec2(12.99, 78.23)), dot(aSeed, vec2(39.35, 11.14)))) * 43758.5) - 0.5) * 0.085;
  #endif`).replace('#include <project_vertex>', `#include <project_vertex>
  vTile = position.xy;
  vTop = position.z > ${(H - 0.21).toFixed(2)} ? 1.0 : 0.0;
  vGround = position;
  vSeed = vec2(0.0);
  vFree = 0.0;
  #ifdef USE_INSTANCING
  vGround = (instanceMatrix * vec4(position, 1.0)).xyz;
  vSeed = aSeed;
  vFree = step(50.0, aSeed.y);
  #endif`);
      s.fragmentShader = 'varying vec2 vTile;\nvarying vec3 vGround;\nvarying vec2 vSeed;\nvarying float vTop;\nvarying float vFree;\nuniform vec2 uA; uniform vec2 uB; uniform vec2 uC; uniform float uR; uniform float uSweep; uniform vec3 uK[3];\nfloat side(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return abs(d.x * (p.y - a.y) - d.y * (p.x - a.x)) / length(d); }\n' + s.fragmentShader
        .replace('void main() {', 'void main() {' + (cut ? CUT : ''))
        .replace('#include <color_fragment>', `#include <color_fragment>
  vec3 dd = vec3(distance(vTile, uA), distance(vTile, uB), distance(vTile, uC));
  float near = min(dd.x, min(dd.y, dd.z)), w = fwidth(near) + 0.02;
  vec3 disc = dd.x == near ? uK[0] : dd.y == near ? uK[1] : uK[2];
  float inside = 1.0 - smoothstep(uR - w, uR, near);
  float line = 1.0 - smoothstep(0.06, 0.06 + w, abs(near - uR - 0.2));
  // Each tile came out of the kiln a little lighter or darker; the glaze runs off the edges and stands deeper in the middle.
  float fired = fract(sin(dot(floor(vSeed * 3.0 + 0.5), vec2(12.99, 78.23))) * 43758.5);
  float rim = min(side(vTile, uA, uB), min(side(vTile, uB, uC), side(vTile, uC, uA)));
  float thin = 1.0 - smoothstep(0.08, 0.42, rim);
  float deep = smoothstep(0.4, 2.8, rim);
  float cloud = sin(vTile.x * 1.3 + 2.0 * sin(vTile.y * 0.9 + vSeed.x)) * sin(vTile.y * 1.1 + 1.7 * sin(vTile.x * 0.7 + vSeed.y));
  diffuseColor.rgb *= (0.88 + 0.26 * fired) * (1.10 - 0.16 * deep + 0.035 * cloud);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.7 + vec3(0.006, 0.016, 0.014), thin * (1.0 - inside) * 0.8);
  diffuseColor.rgb *= mix(mix(vec3(1.0), disc, inside), vec3(1.7, 1.6, 1.4), line * 0.6);
  float onTop = step(0.5, vTop);
  diffuseColor.rgb = mix(vColor.rgb, diffuseColor.rgb, onTop);
  float wave = onTop * inside * exp(-pow((distance(vGround.xy, uA) - uSweep) / 3.2, 2.0));
  diffuseColor.rgb *= 1.0 + 1.5 * wave;`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  // The glaze is not dead flat.
  vec2 rip = 0.013 * vec2(sin(vTile.x * 1.9 + vTile.y * 0.7 + vSeed.x * 2.1), cos(vTile.y * 2.1 - vTile.x * 0.5 + vSeed.y * 1.7));
  normal = normalize(normal + (viewMatrix * vec4(rip.x, 0.0, -rip.y, 0.0)).xyz);`).replace('#include <opaque_fragment>', `
  // A window stands in the glaze, broken from tile to tile.
  vec3 back = reflect(-inverseTransformDirection(normalize(vViewPosition), viewMatrix), inverseTransformDirection(normal, viewMatrix));
  vec2 pane = abs(back.xz / max(back.y, 0.2) - vec2(0.19, -0.42));
  outgoingLight += onTop * (1.0 - 0.75 * inside) * vec3(0.15, 0.16, 0.155) * (1.0 - smoothstep(0.03, 0.14, pane.x)) * (1.0 - smoothstep(0.02, 0.10, pane.y));
#include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => 'pudi' + cut;
    return mat;
  };
  const glaze = painted(false), clipped = painted(true);
  const floor = quiet(new T.InstancedMesh(geo, clipped, CAP));
  const seeds = new T.InstancedBufferAttribute(new Float32Array(CAP * 2), 2); // the tile's own cell, so its shade stays with it
  floor.geometry = geo;
  geo.setAttribute('aSeed', seeds);
  floor.count = 0;
  floor.frustumCulled = false;
  floor.raycast = () => {};
  floor.castShadow = floor.receiveShadow = true;
  // The parts cut off by the frame throw no shadow either.
  floor.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  floor.customDepthMaterial.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec2 aSeed;\nvarying vec3 vGround;\nvarying float vFree;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vGround = (instanceMatrix * vec4(position, 1.0)).xyz;\n  vFree = step(50.0, aSeed.y);');
    s.fragmentShader = 'varying vec3 vGround;\nvarying float vFree;\n' + s.fragmentShader.replace('void main() {', 'void main() {' + CUT);
  };
  ground.add(floor);

  // ---- angle pieces ----
  const flat = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
  const wedge = { A: new T.BufferGeometry(), B: new T.BufferGeometry(), C: new T.BufferGeometry() };
  const colors = { A: GOLD, B: BLUE, C: RED };
  function fan(g, V, a0, w, rad) {
    const n = 20, p = [];
    const c = V;
    for (let i = 0; i < n; i++) {
      const a = a0 + (w * i) / n, b = a0 + (w * (i + 1)) / n;
      p.push(c[0], c[1], 0, c[0] + rad * Math.cos(a), c[1] + rad * Math.sin(a), 0, c[0] + rad * Math.cos(b), c[1] + rad * Math.sin(b), 0);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeBoundingSphere();
  }
  const start = (V, P, Q) => {
    const a = dirOf(V, P), b = dirOf(V, Q);
    return Math.sin(b - a) > 0 ? a : b;
  };
  const word = (s, color, px = 150, size = 1.7) => {
    const map = canvasMap(256, 256, (g, w, h) => {
      g.font = `italic 700 ${px}px "Times New Roman",serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 22;
      g.strokeStyle = '#fffaf0';
      g.strokeText(s, w / 2, h / 2);
      g.fillStyle = color;
      g.fillText(s, w / 2, h / 2);
    });
    const m = quiet(new T.Mesh(new T.PlaneGeometry(size * 2, size * 2), new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })));
    m.renderOrder = 30;
    m.raycast = () => {};
    m.at = (p, z = H + 0.1) => m.position.set(p[0], p[1], z);
    return m;
  };
  function tile() {
    const g = new T.Group();
    ground.add(g);
    const body = solid(put(geo, glaze, 0, g));
    const parts = {};
    for (const k of 'ABC') {
      parts[k] = put(wedge[k], flat(colors[k], 0.92), H + 0.02, g);
      parts[k].renderOrder = 5;
      parts[k].raycast = () => {};
    }
    return { g, body, parts };
  }
  const main = tile(), left = tile(), right = tile();
  // The three angles above A: the same three, half a turn round A.
  const above = new T.Group();
  ground.add(above);
  const upper = {};
  for (const k of 'ABC') {
    upper[k] = put(new T.BufferGeometry(), flat(colors[k], 0.92), H + 0.02, above);
    upper[k].renderOrder = 5;
    upper[k].raycast = () => {};
  }
  // ---- lines and pins ----
  const bar = (color, w = 0.17) => {
    const m = put(new T.PlaneGeometry(1, w), flat(color), H + 0.05);
    m.renderOrder = 8;
    m.raycast = () => {};
    m.set = (p, q) => {
      const d = sub(q, p);
      m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, H + 0.05);
      m.scale.x = Math.max(0.001, len(d));
      m.rotation.z = Math.atan2(d[1], d[0]);
      m.visible = true;
    };
    m.visible = false;
    return m;
  };
  const brass = envFor(new T.MeshStandardMaterial({ color: 0xd9ac52, roughness: 0.28, metalness: 0.75 }), 1.1);
  const pin = () => {
    const g = new T.CylinderGeometry(0.24, 0.24, 0.3, 24);
    g.rotateX(Math.PI / 2);
    return put(g, brass, H + 0.15);
  };
  const knob = () => {
    const g = new T.Group();
    ground.add(g);
    put(new T.TorusGeometry(0.74, 0.17, 14, 40), brass, H + 0.2, g);
    const p = put(new T.CylinderGeometry(1.5, 1.5, 0.4, 16).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ visible: false }), H + 0.3, g);
    p.userData.pick = true;
    return g;
  };

  // ---- everything that depends on the three corners ----
  const inset = (t, g) => {
    const a = len(sub(t.B, t.C)), b = len(sub(t.A, t.C)), c = len(sub(t.A, t.B)), s = a + b + c;
    const I = [(a * t.A[0] + b * t.B[0] + c * t.C[0]) / s, (a * t.A[1] + b * t.B[1] + c * t.C[1]) / s];
    const area = Math.abs((t.B[0] - t.A[0]) * (t.C[1] - t.A[1]) - (t.C[0] - t.A[0]) * (t.B[1] - t.A[1])) / 2, k = 1 - g / ((2 * area) / s);
    return [t.A, t.B, t.C].map((p) => add(I, sub(p, I), k));
  };
  function shape(t) {
    const rings = [[inset(t, 0.045), 0], [inset(t, 0.045), H - 0.2], [inset(t, 0.16), H]];
    let n = 0;
    const clay = new T.Color(0x7b6049);
    const vert = (p, z, dark) => {
      const c = dark ? BODY : clay;
      pos.setXYZ(n, p[0], p[1], z);
      col.setXYZ(n++, c.r * (dark || 0.9), c.g * (dark || 0.9), c.b * (dark || 0.9));
    };
    for (let k = 0; k < 2; k++) {
      const [p, z0] = rings[k], [q, z1] = rings[k + 1], d = k ? 1.05 : 0;
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        vert(p[i], z0, d); vert(p[j], z0, d); vert(q[j], z1, d);
        vert(p[i], z0, d); vert(q[j], z1, d); vert(q[i], z1, d);
      }
    }
    for (const p of rings[2][0]) vert(p, H, 1);
    pos.needsUpdate = col.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    const rad = Math.min(2.5, 0.36 * Math.min(len(sub(t.A, t.B)), len(sub(t.A, t.C)), len(sub(t.B, t.C))));
    paint.uA.value.set(...t.A);
    paint.uB.value.set(...t.B);
    paint.uC.value.set(...t.C);
    paint.uR.value = rad;
    const w = { A: angle(t.A, t.B, t.C), B: angle(t.B, t.A, t.C), C: angle(t.C, t.A, t.B) };
    fan(wedge.A, t.A, start(t.A, t.B, t.C), w.A, rad);
    fan(wedge.B, t.B, start(t.B, t.A, t.C), w.B, rad);
    fan(wedge.C, t.C, start(t.C, t.A, t.B), w.C, rad);
    // Above A, half a turn from the lower three.
    const a0 = start(t.A, t.B, t.C) + Math.PI;
    fan(upper.A.geometry, t.A, a0, w.A, rad);
    fan(upper.B.geometry, t.A, a0 - w.B, w.B, rad); // left below → right above
    fan(upper.C.geometry, t.A, a0 + w.A, w.C, rad);
    return { w, rad, a0 };
  }
  // A tile group turned by th about the point m, lifted by z.
  function turn(g, m, th, z) {
    const c = Math.cos(th), s = Math.sin(th);
    g.rotation.z = th;
    g.position.set(m[0] - (c * m[0] - s * m[1]), m[1] - (s * m[0] + c * m[1]), z);
  }
  // The floor: cells i along BC, j along BA; each cell is one tile as it lies and one turned half round.
  // The first four tiles to be laid stand ready at the back, leaning on the edge: the same tile as the one in hand, whatever its shape.
  const mat4 = new T.Matrix4(), q = new T.Quaternion(), q0 = new T.Quaternion(), zAxis = new T.Vector3(0, 0, 1), xAxis = new T.Vector3(1, 0, 0), P = new T.Vector3(), P0 = new T.Vector3(), K = new T.Vector3(1, 1, 1);
  const cost = (i, j) => (j === 0 ? (Math.abs(i) - 1) * 0.9 : Math.abs(j) - 1 + Math.abs(i + j * 0.5) * 0.28);
  function lean(t, n) {
    const u = t.C[0] - t.B[0], phi = 1.45 - 0.02 * n;
    q0.setFromAxisAngle(xAxis, phi);
    const x = (n % 2 ? 1 : -1) * (Math.min(u, BED.x - 0.2) / 2 + 0.15) + [0, -0.3, 0.35, 0.25][n], y = BED.y1 - 0.35 - Math.floor(n / 2) * 1.06;
    P0.set(x - (t.B[0] + t.C[0]) / 2, y - t.B[1] * Math.cos(phi), -t.B[1] * Math.sin(phi));
  }
  // Where a leaning tile stands, the bed is a little darker: it stands there, it does not hang.
  const foot = canvasMap(256, 64, (g, w, h) => {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x += 2) {
        const e = Math.min(1, x / 34, (w - x) / 34);
        g.fillStyle = `rgba(70,50,30,${0.46 * e * (1 - y / h) ** 2.4})`;
        g.fillRect(x, y, 2, 1);
      }
  });
  const feet = [0, 1].map(() => {
    const f = put(new T.PlaneGeometry(1, 1.5), new T.MeshBasicMaterial({ map: foot, transparent: true, depthWrite: false }), 0.03);
    f.raycast = () => {};
    return f;
  });
  // row, all: how much of the first row and of the rest is laid, 0 to 1.
  function lay(t, row, all, ease) {
    const u = sub(t.C, t.B), v = sub(t.A, t.B), AC = add(t.A, t.C), cells = [];
    const J = Math.ceil(24 / Math.abs(v[1])) + 1;
    for (let j = -J; j <= J; j++) {
      const up = j * v[1];
      if (t.B[1] + up > BED.y1 || t.A[1] + up < BED.y0) continue;
      const I = Math.ceil((2 * BED.x + Math.abs(j * v[0])) / u[0]) + 2;
      for (let i = -I; i <= I; i++)
        for (const half of [0, 1]) {
          if (j === 0 && ((i === 0 && !half) || (half && (i === 0 || i === -1)))) continue; // the three in hand
          const o = [i * u[0] + j * v[0], i * u[1] + j * v[1]];
          const xs = half ? [t.A[0], t.C[0], AC[0] - t.B[0]] : [t.A[0], t.B[0], t.C[0]];
          if (Math.max(...xs) + o[0] < -BED.x || Math.min(...xs) + o[0] > BED.x) continue;
          cells.push({ i, j, half, o, c: cost(i + (half ? 0.5 : 0), j) });
        }
    }
    cells.sort((a, b) => !!a.j - !!b.j || a.c - b.c);
    cells.forEach((x, m) => !x.j && (x.c = m * 0.8)); // one after another
    // The farthest tile in view lands exactly when the drag is complete: the floor and the words finish together.
    const r = Math.max(0, ...cells.filter((x) => !x.j).map((x) => x.c)), a = Math.max(0, ...cells.filter((x) => x.j).map((x) => x.c));
    let n = 0;
    for (const f of feet) f.visible = false;
    cells.forEach(({ i, j, half, o, c }, m) => {
      const k = ease(T.MathUtils.clamp((j ? all * (a + 1) : row * (r + 1)) - c, 0, 1));
      if ((k <= 0 && m > 3) || n >= CAP) return;
      q.setFromAxisAngle(zAxis, half ? Math.PI : 0);
      P.set(o[0] + (half ? AC[0] : 0), o[1] + (half ? AC[1] : 0), (1 - k) * 2.2);
      if (m < 4) {
        lean(t, m);
        if (k <= 0) {
          const f = feet[m % 2];
          f.visible = true;
          f.scale.x = u[0];
          f.position.set(P0.x + (t.B[0] + t.C[0]) / 2, BED.y1 - 0.35 - Math.floor(m / 2) * 1.06 - H - 0.72, 0.03);
        }
        P.z = 0;
        P.lerpVectors(P0, P, k).z += 2.6 * Math.sin(Math.PI * k);
        q.copy(q0.slerp(q, k));
      }
      mat4.compose(P, q, K);
      seeds.setXY(n, i * 2 + half + 3, j + 5 + (m < 4 && k < 1 ? 60 : 0));
      floor.setMatrixAt(n++, mat4);
    });
    floor.count = n;
    floor.instanceMatrix.needsUpdate = true;
    seeds.needsUpdate = true;
  }
  const letters = {};
  for (const [k, c] of [['A', INK], ['B', INK], ['C', INK], ['l', '#1769a6']]) ground.add((letters[k] = word(k, c)));
  for (const k of ['1', '2', '3', '4', '5']) {
    ground.add((letters[k] = word(k, '#ffffff', 130, 1.25)));
    letters[k].material.map.dispose();
    letters[k].material.map = canvasMap(256, 256, (g, w, h) => {
      g.font = '700 128px "Times New Roman",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#17302f';
      g.fillText(k, w / 2, h / 2);
    });
  }
  // The view leaves room above for the tiles that stand at the back.
  const frame = new T.Mesh(new T.BoxGeometry(2 * OUT.x, OUT.y1 + 3 - OUT.y0, 1.6), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  frame.position.set(0, (OUT.y0 + OUT.y1 + 3) / 2, 0);
  frame.raycast = () => {};
  ground.add(frame);
  const sweep = (x) => (paint.uSweep.value = x);
  return { ground, sweep, main, left, right, above, upper, pin, knob, bar, shape, turn, lay, letters, fan, flat, put, v2 };
}
