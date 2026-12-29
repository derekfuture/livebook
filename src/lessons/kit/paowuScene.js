// The satellite dish of the textbook's example, standing on the page at dusk (third build, 2026-12-24).
// Board units are metres: the bowl is y² = 2Px (P = 2.88) turned about its axis, aperture 4.8 m, depth 1 m;
// x runs along the axis, O is the vertex, F = (1.44, 0, 0).
//   • The bowl is whole. cut(k) sweeps a plane from the front rim back to the axis: what stands in front of the
//     plane is gone, and where the plane meets the bowl a gold curve burns. At k = 1 the plane is z = 0.
//   • The light is a real volume, marched in a shader: a parallel beam, and the light the bowl sends back. The
//     reflected brightness at distance ρ from F is (d/ρ)², d being the path from the bowl to F: the exact
//     concentration a paraboloid gives, so the light gathers by itself.
//   • light(X): the flat front has reached x = X. A bowl point at depth xm is struck when X = xm; its light is
//     then X + F away from F.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor } from './type.js';
import { canvasMap } from './archBench.js';

export const P = 2.88,
  F = P / 2,
  RIM = 2.4,
  DEPTH = (RIM * RIM) / (2 * P),
  U = 0.034,
  AXIS_Y = 3.05,
  X0 = 3.6;
export const amber = '#ffb84a',
  ember = '#ff7a12',
  sky = '#7fd0ff',
  ivory = '#f6efe0';
export const RINGS = [0.3, 0.78, 1.22, 1.62, 2.02, 2.4];
const COLS = 24;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
// A point of the bowl at radius r and angle φ round the axis: (y, z) = (r cos φ, −r sin φ).
export const onDish = (r, phi, lift = 0) => V((r * r) / (2 * P) + lift, r * Math.cos(phi), -r * Math.sin(phi));

export function fat(width, color, opacity = 1) {
  const l = new LineSegments2(
    new LineSegmentsGeometry(),
    new LineMaterial({ color, linewidth: width, worldUnits: false, transparent: true, opacity, depthWrite: false }),
  );
  l.frustumCulled = false;
  l.raycast = () => {};
  l.renderOrder = 8;
  l.visible = false;
  return l;
}
export function setSeg(l, arr) {
  l.visible = arr.length > 0;
  if (!l.visible) return;
  l.geometry.dispose();
  l.geometry = new LineSegmentsGeometry().setPositions(arr);
}


const tube = (pts, r, n = 24, sides = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, sides, false);
const rod = (a, b, r, sides = 8) => {
  const g = new T.CylinderGeometry(r, r, a.distanceTo(b), sides);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
};

// One panel: the patch of the bowl between two rings and two columns, inset to leave a seam.
function panel(r0, r1, p0, p1, tone) {
  const n = 4,
    gap = 0.014,
    pos = [],
    nor = [],
    col = [],
    idx = [];
  for (let i = 0; i <= n; i++) {
    const r = r0 + gap + ((r1 - r0 - 2 * gap) * i) / n,
      g = gap / r;
    for (let j = 0; j <= n; j++) {
      const phi = p0 + g + ((p1 - p0 - 2 * g) * j) / n,
        p = onDish(r, phi),
        q = V(1, (-r / P) * Math.cos(phi), (r / P) * Math.sin(phi)).normalize();
      pos.push(p.x, p.y, p.z);
      nor.push(q.x, q.y, q.z);
      col.push(tone, tone, tone);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = i * (n + 1) + j,
        c = a + n + 1;
      idx.push(a, a + 1, c, a + 1, c + 1, c);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

const VOL = /* glsl */ `
  uniform vec3 uCam; uniform float uX, uZ, uK, uPass, uTime;
  varying vec3 vP;
  const float P = ${P.toFixed(3)}, F = ${F.toFixed(3)}, R = ${RIM.toFixed(3)};
  float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  // The beam is made of shafts; a shaft keeps its brightness after the bowl has turned it.
  float shaft(vec2 yz){ float n = vn(yz * 3.4 + 7.) * .5 + vn(yz * 9.7 + uTime * .05) * .5; return .12 + 5.5 * n * n * n * n + .7 * n * n; }
  void main(){
    vec3 d = normalize(vP - uCam), inv = 1. / d;
    vec3 a = (vec3(-1.8, -2.5, -2.5) - uCam) * inv, b = (vec3(8.4, 2.5, 2.5) - uCam) * inv;
    vec3 lo = min(a, b), hi = max(a, b);
    float t0 = max(max(max(lo.x, lo.y), lo.z), 0.), t1 = min(min(hi.x, hi.y), hi.z);
    if (t1 <= t0) discard;
    const int N = 56;
    float dt = (t1 - t0) / float(N), t = t0 + dt * h2(gl_FragCoord.xy * .731);
    float am = 0., bl = 0., hot = 0.; bool was = false;
    for (int i = 0; i < N; i++, t += dt) {
      vec3 p = uCam + d * t;
      float r = length(p.yz), xm = r * r / (2. * P);
      bool inside = p.x > xm, wall = p.z < uZ;
      if (i > 0 && inside != was && r < R && p.x < 1.15 && wall) break;   // the ray meets the bowl itself
      was = inside;
      float edge = smoothstep(R, R - .05, r), far = smoothstep(8.4, 3., p.x);
      if (inside || !wall) {
        if (p.x > uX) {
          float v = edge * far * shaft(p.yz) * .34 * (1. + 2.2 * exp(-(p.x - uX) * 5.));
          if (inside) am += v; else bl += v * uPass;
        }
      }
      vec3 q = p - vec3(F, 0, 0);
      float rho = length(q), ux = q.x / max(rho, 1e-3), dd = P / max(1. - ux, 1e-3);
      vec2 m = q.yz / max(rho, 1e-3) * dd;
      float rm = length(m);
      if (rho < dd && rm < R && rho > uX + F && m.y < uZ) {
        float g = dd / max(rho, .09), w = smoothstep(R, R - .05, rm);
        am += w * shaft(m) * min(g * g, 90.) * .62 * (1. + 2. * exp(-(rho - uX - F) * 5.));
      }
    }
    am *= dt * .16 * uK; bl *= dt * .16 * uK;
    vec3 c = vec3(1., .5, .12) * am + vec3(1., .8, .5) * am * am * .12 + vec3(.3, .68, 1.) * bl;
    c = 1. - exp(-c);
    gl_FragColor = vec4(c, 1.);
  }`;

export function makeDish(group) {
  const keep = [];
  const own = (o) => (keep.push(o), o);
  const rig = new T.Group();
  group.add(rig);
  const board = new T.Group();
  rig.add(board);
  board.scale.setScalar(U);
  board.position.set(0, AXIS_Y * U, 0);
  const inst = new T.Group();
  board.add(inst);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = inst) => {
    const m = new T.Mesh(own(geo), mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !mat.transparent && mat.visible;
    parent.add(m);
    return m;
  };
  const ghost = own(new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide }));

  // ---- What every part of the dish shares: the cutting plane, and the light falling on it. ----
  const un = { uX: { value: 9 }, uZ: { value: 9 }, uK: { value: 0 }, uStar: { value: 0 }, uM: { value: V(0, 0, 0) }, uMk: { value: 0 } };
  function dishMat(opts, k, bowl = false) {
    const mat = own(envFor(new T.MeshStandardMaterial(opts), k));
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, un);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vD; varying vec3 vDn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position; vDn = normal;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vD; varying vec3 vDn; uniform float uX, uZ, uK, uStar, uMk; uniform vec3 uM;')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vD.z > uZ) discard;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          ${
            bowl
              ? `float since = vD.x - uX, hit = step(0., since);
          diffuseColor.rgb *= mix(.62, 1., smoothstep(0., .9, vD.x));
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .6, .22) * uK * hit * (.07 + .75 * exp(-since * 7.));
          vec3 toF = vec3(${F.toFixed(3)}, 0., 0.) - vD; float df = length(toF);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .66, .3) * uStar * max(dot(normalize(vDn), toF / df), 0.) / (df * df) * .55;
          totalEmissiveRadiance += vec3(1., .62, .2) * uMk * exp(-dot(vD - uM, vD - uM) * 9.);`
              : ''
          }
          totalEmissiveRadiance += vec3(1., .66, .2) * 2.2 * smoothstep(.05, .0, uZ - vD.z) * step(uZ, 2.5);`,
        );
    };
    mat.customProgramCacheKey = () => 'paowu' + bowl;
    return mat;
  }
  const white = dishMat({ color: '#aab2bb', metalness: 0.25, roughness: 0.4, side: T.FrontSide, vertexColors: true }, 0.32, true);
  const shell = dishMat({ color: '#aeb4ba', metalness: 0.35, roughness: 0.5, side: T.BackSide }, 0.6);
  const dim = new T.Color('#4d565f');
  const steel = dishMat({ color: '#9aa3ab', metalness: 0.65, roughness: 0.36 }, 0.9);
  const paint = own(envFor(new T.MeshStandardMaterial({ color: '#b4bbc2', metalness: 0.25, roughness: 0.45 }), 0.5));
  const dark = own(envFor(new T.MeshStandardMaterial({ color: '#3a424b', metalness: 0.6, roughness: 0.38 }), 0.9));
  const brass = own(envFor(new T.MeshStandardMaterial({ color: '#c79a52', metalness: 0.88, roughness: 0.28 }), 1.1));

  // ---- The bowl: 120 white panels, a shell and a lattice of trusses behind them. ----
  const parts = [];
  for (let j = 0; j < COLS; j++)
    for (let i = 0; i < RINGS.length - 1; i++) {
      const h = Math.abs(Math.sin(j * 12.99 + i * 78.2) * 43758.5) % 1;
      parts.push(panel(RINGS[i], RINGS[i + 1], (j * 2 * Math.PI) / COLS, ((j + 1) * 2 * Math.PI) / COLS, 0.9 + 0.1 * h));
    }
  add(mergeGeometries(parts), white);
  parts.forEach((g) => g.dispose());
  const lathe = (lift, r1 = RIM, n = 36) => {
    const prof = [];
    for (let i = 0; i <= n; i++) prof.push(new T.Vector2(Math.max((r1 * i) / n, 1e-4), ((r1 * i) / n) ** 2 / (2 * P) - lift));
    return new T.LatheGeometry(prof, 72).rotateZ(-Math.PI / 2);
  };
  // The dark seams between panels are the inner face of the shell seen through the gaps.
  const seam = dishMat({ color: '#59626b', metalness: 0.4, roughness: 0.6, side: T.DoubleSide }, 0.5);
  add(lathe(0.02), seam);
  const truss = [];
  for (let k = 0; k < COLS; k++) {
    const phi = (k * 2 * Math.PI) / COLS,
      outer = [],
      deep = (r) => 0.1 + 0.42 * Math.max(0, 1 - r / RIM) ** 0.8;
    for (let i = 0; i <= 8; i++) {
      const r = 0.5 + ((RIM - 0.5) * i) / 8;
      outer.push(onDish(r, phi, -deep(r)));
    }
    truss.push(tube(outer, 0.026, 12, 5));
    for (let i = 0; i < 6; i++) {
      const r = 0.55 + i * 0.3;
      truss.push(rod(onDish(r, phi, -deep(r)), onDish(r + 0.15, phi, -0.03), 0.015, 4), rod(onDish(r + 0.15, phi, -0.03), onDish(r + 0.3, phi, -deep(r + 0.3)), 0.015, 4));
    }
  }
  for (const r of [0.95, 1.5, 2.0]) {
    const x = (r * r) / (2 * P) - (0.1 + 0.42 * (1 - r / RIM) ** 0.8);
    truss.push(new T.TorusGeometry(r, 0.026, 5, 64).rotateY(Math.PI / 2).translate(x, 0, 0));
  }
  const flat = truss.map((g) => (g.deleteAttribute('uv'), g));
  add(mergeGeometries(flat), steel);
  flat.forEach((g) => g.dispose());
  add(new T.TorusGeometry(RIM + 0.02, 0.05, 10, 120).rotateY(Math.PI / 2), dishMat({ color: '#c3c9cf', metalness: 0.2, roughness: 0.4 }, 0.5), DEPTH, 0, 0);
  add(new T.CylinderGeometry(0.31, 0.31, 0.03, 40).rotateZ(-Math.PI / 2), dishMat({ color: '#8b939b', metalness: 0.4, roughness: 0.4 }, 0.6), 0.005, 0, 0);
  // Seams of the half that has been taken away: what was there stays readable.
  const wires = [];
  for (const r of [1.22, RIM]) for (let i = 0; i < 32; i++) wires.push(...onDish(r, Math.PI + (i * Math.PI) / 32).toArray(), ...onDish(r, Math.PI + ((i + 1) * Math.PI) / 32).toArray());
  for (let k = 13; k < 24; k += 2) for (let i = 0; i < 10; i++) wires.push(...onDish((RIM * i) / 10, (k * Math.PI) / 12).toArray(), ...onDish((RIM * (i + 1)) / 10, (k * Math.PI) / 12).toArray());
  const cage = fat(1.1, '#dfe8f2', 0);
  setSeg(cage, wires);
  inst.add(cage);

  // ---- The receiver on three legs from the rim; the legs stretch as it is moved along the axis. ----
  const feed = new T.Group();
  inst.add(feed);
  add(new T.CylinderGeometry(0.19, 0.19, 0.36, 28).rotateZ(Math.PI / 2), paint, 0.35, 0, 0, feed);
  add(new T.CylinderGeometry(0.2, 0.2, 0.07, 28).rotateZ(Math.PI / 2), dark, 0.5, 0, 0, feed);
  add(new T.CylinderGeometry(0.25, 0.12, 0.2, 28, 1, true).rotateZ(Math.PI / 2), brass, 0.09, 0, 0, feed).material.side = T.DoubleSide;
  const eyeMat = own(new T.MeshStandardMaterial({ color: '#3a2f22', emissive: amber, emissiveIntensity: 0, roughness: 0.4 }));
  add(new T.CircleGeometry(0.13, 24).rotateY(-Math.PI / 2), eyeMat, 0.16, 0, 0, feed);
  const feedGrip = add(new T.SphereGeometry(0.6, 10, 8), ghost, 0.3, 0, 0, feed);
  feedGrip.userData.pick = true;
  const feedTap = add(new T.SphereGeometry(0.62, 12, 8), ghost, F + 0.2, 0, 0.1);
  feedTap.userData.pick = true;
  feedTap.visible = false;
  const legs = [0.3, 0.7, 1.5].map((k) => {
    const m = add(new T.CylinderGeometry(0.03, 0.03, 1, 8), paint);
    m.userData.from = onDish(RIM - 0.02, k * Math.PI, 0.04);
    return m;
  });
  const la = V();
  function setFeed(x) {
    feed.position.x = x;
    for (const m of legs) {
      const a = m.userData.from;
      la.copy(a).setX(0).normalize().multiplyScalar(0.19).setX(x + 0.38);
      m.position.copy(a).lerp(la, 0.5);
      m.scale.y = a.distanceTo(la);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), la.clone().sub(a).normalize());
    }
  }

  // ---- Mount: a drum behind the hub, a yoke, a tapering column with braces. It stands behind the section. ----
  const mount = new T.Group();
  board.add(mount);
  add(new T.CylinderGeometry(0.62, 0.44, 0.5, 36).rotateZ(-Math.PI / 2), dishMat({ color: '#9aa2aa', metalness: 0.3, roughness: 0.45, side: T.DoubleSide }, 0.7), -0.52, 0, 0);
  const MX = -0.98;
  add(new T.CylinderGeometry(0.36, 0.36, 1.1, 32).rotateX(Math.PI / 2), paint, MX, 0, 0, mount);
  for (const s of [-1, 1]) add(new T.CylinderGeometry(0.4, 0.4, 0.1, 32).rotateX(Math.PI / 2), dark, MX, 0, s * 0.58, mount);
  add(new T.CylinderGeometry(0.42, 0.62, AXIS_Y - 0.5, 40), paint, MX, -(AXIS_Y + 0.1) / 2, 0, mount);
  add(new T.CylinderGeometry(0.5, 0.5, 0.14, 40), dark, MX, -0.72, 0, mount);
  add(new T.CylinderGeometry(1.25, 1.4, 0.2, 64), paint, MX, -AXIS_Y + 0.1, 0, mount);
  add(new T.CylinderGeometry(1.0, 1.0, 0.1, 64), dark, MX, -AXIS_Y + 0.24, 0, mount);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    add(rod(V(MX + 0.92 * Math.cos(a), -AXIS_Y + 0.25, 0.92 * Math.sin(a)), V(MX + 0.48 * Math.cos(a), -1.5, 0.48 * Math.sin(a)), 0.045), dark, 0, 0, 0, mount);
  }

  // ---- The directrix: a rod of light, with the carriage H on it. ----
  const SH = 2.75;
  const screen = new T.Group();
  inst.add(screen);
  const lMat = own(new T.MeshBasicMaterial({ color: sky, toneMapped: false }));
  const lRod = add(new T.CylinderGeometry(0.028, 0.028, 2 * SH, 12), lMat, 0, 0, 0.03, screen);
  const lGlow = add(new T.PlaneGeometry(0.5, 2 * SH + 0.3), own(new T.MeshBasicMaterial({ map: own(canvasMap(64, 8, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#000'); q.addColorStop(0.5, '#4d9fd8'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); })), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })), 0, 0, 0.02, screen);
  const H = new T.Group();
  inst.add(H);
  add(new T.CylinderGeometry(0.11, 0.11, 0.28, 20), brass, 0, 0, 0.03, H);
  for (const s of [-1, 1]) add(new T.TorusGeometry(0.11, 0.028, 8, 24).rotateX(Math.PI / 2), dark, 0, s * 0.14, 0.03, H);
  const hGrip = add(new T.SphereGeometry(0.45, 10, 8), ghost, 0, 0, 0, H);
  hGrip.userData.pick = true;
  const mMirror = add(new T.BoxGeometry(0.5, 0.035, 0.36), brass);
  mMirror.visible = false;

  // ---- The cutting plane: a pane of light with a bright border. ----
  const PW = 4.9,
    PH = 5.2,
    PY = 0.17,
    PX = 0.5;
  const paneMat = own(
    new T.ShaderMaterial({
      uniforms: { k: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; uniform float k; void main(){ vec2 e = min(u, 1. - u) * vec2(${PW.toFixed(1)}, ${PH.toFixed(1)}); float b = min(e.x, e.y);
        float v = .07 + .5 * exp(-b * 9.) + .9 * smoothstep(.035, .0, b); gl_FragColor = vec4(vec3(.36, .68, 1.) * v * k, 1.); }`,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
    }),
  );
  const pane = add(new T.PlaneGeometry(PW, PH), paneMat, PX, PY, 0);
  pane.renderOrder = 6;
  pane.raycast = () => {};
  const sliceGrip = add(new T.BoxGeometry(PW, PH, 0.5), ghost, PX, PY, 0);
  sliceGrip.userData.pick = true;
  sliceGrip.visible = false;

  // The point A of the example: where the section meets the rim.
  const A = add(new T.SphereGeometry(0.1, 20, 14), brass, DEPTH, RIM, 0.03);
  const aGrip = add(new T.SphereGeometry(0.45, 10, 8), ghost, 0, 0, 0, A);
  aGrip.userData.pick = true;
  const dishGrip = add(lathe(-0.05, RIM + 0.4, 18), ghost);
  const cutGrip = add(new T.BoxGeometry(DEPTH + 1.3, 2 * RIM + 1, 0.2), ghost, DEPTH / 2 + 0.1, 0, 0.1, dishGrip);
  dishGrip.userData.pick = cutGrip.userData.pick = true;
  dishGrip.visible = false;
  for (const g of [dishGrip, cutGrip]) {
    const cast = g.raycast.bind(g);
    g.raycast = (r, out) => {
      if (dishGrip.visible) cast(r, out);
    };
  }

  // Where light gathers: a hot core, a wide halo, long thin rays.
  const starMap = own(
    canvasMap(512, 512, (g, w) => {
      const c = w / 2;
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, w);
      g.globalCompositeOperation = 'lighter';
      const halo = g.createRadialGradient(c, c, 0, c, c, c);
      halo.addColorStop(0, 'rgba(255,236,196,1)');
      halo.addColorStop(0.06, 'rgba(255,205,120,.8)');
      halo.addColorStop(0.22, 'rgba(255,150,50,.22)');
      halo.addColorStop(1, 'rgba(255,120,20,0)');
      g.fillStyle = halo;
      g.fillRect(0, 0, w, w);
      for (let i = 0; i < 12; i++) {
        g.save();
        g.translate(c, c);
        g.rotate((i * Math.PI) / 6 + 0.2);
        const L = c * (i % 3 ? 0.5 : 0.95),
          q = g.createLinearGradient(0, 0, L, 0);
        q.addColorStop(0, 'rgba(255,220,160,.6)');
        q.addColorStop(1, 'rgba(255,170,70,0)');
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(0, -3);
        g.lineTo(L, 0);
        g.lineTo(0, 3);
        g.fill();
        g.restore();
      }
    }),
  );
  const star = new T.Sprite(own(new T.SpriteMaterial({ map: starMap, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })));
  star.renderOrder = 11;
  star.visible = false;
  star.position.set(F, 0, 0);
  inst.add(star);

  // ---- The volume of light: marched at reduced size into a target, laid over the scene additively. ----
  const volU = { uCam: { value: V() }, uX: un.uX, uZ: un.uZ, uK: { value: 0 }, uPass: { value: 0 }, uTime: { value: 0 } };
  const VS = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const box = new T.BoxGeometry(10.2, 5, 5).translate(3.3, 0, 0);
  const marchScene = new T.Scene();
  const march = new T.Mesh(own(box), own(new T.ShaderMaterial({ uniforms: volU, vertexShader: VS, fragmentShader: VOL, side: T.BackSide, depthTest: false, depthWrite: false, toneMapped: false })));
  march.matrixAutoUpdate = march.matrixWorldAutoUpdate = false;
  march.frustumCulled = false;
  marchScene.add(march);
  const target = own(new T.WebGLRenderTarget(4, 4, { depthBuffer: false }));
  const lay = new T.Mesh(
    box,
    own(
      new T.ShaderMaterial({
        uniforms: { map: { value: target.texture }, res: { value: new T.Vector2(1, 1) } },
        vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform sampler2D map; uniform vec2 res; void main(){ vec2 u = gl_FragCoord.xy / res, e = 1.2 / vec2(textureSize(map, 0));
          vec3 c = texture2D(map, u).rgb * .28;
          c += (texture2D(map, u + e * vec2(1, .4)).rgb + texture2D(map, u + e * vec2(-1, -.4)).rgb + texture2D(map, u + e * vec2(-.4, 1)).rgb + texture2D(map, u + e * vec2(.4, -1)).rgb) * .18;
          gl_FragColor = vec4(c, 1.); }`,
        side: T.BackSide,
        transparent: true,
        blending: T.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    ),
  );
  lay.renderOrder = 7;
  lay.frustumCulled = false;
  lay.raycast = () => {};
  inst.add(lay);
  const size = new T.Vector2(),
    clear = new T.Color(),
    toInst = new T.Matrix4();
  let marching = false;
  lay.onBeforeRender = (renderer, _scene, camera) => {
    if (marching || volU.uK.value <= 0) return;
    marching = true;
    renderer.getDrawingBufferSize(size);
    const k = Math.min(0.5, 720 / size.x),
      w = Math.max(4, Math.round(size.x * k)),
      h = Math.max(4, Math.round(size.y * k));
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    lay.material.uniforms.res.value.copy(size);
    volU.uCam.value.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(toInst.copy(inst.matrixWorld).invert());
    march.matrixWorld.copy(inst.matrixWorld);
    const was = renderer.getRenderTarget(),
      alpha = renderer.getClearAlpha(),
      shadows = renderer.shadowMap.autoUpdate;
    renderer.getClearColor(clear);
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(marchScene, camera);
    renderer.setRenderTarget(was);
    renderer.setClearColor(clear, alpha);
    renderer.shadowMap.autoUpdate = shadows;
    marching = false;
  };

  // The front of the light: rings that travel flat, then close on F. They are what the student takes hold of.
  const front = [fat(4.4, '#ffe2ac'), fat(9, amber, 0), fat(2, amber, 0.55), fat(3, sky, 0.95)];
  for (const l of front) inst.add(l);
  const sheetGrip = add(new T.CylinderGeometry(RIM + 0.3, RIM + 0.3, 0.7, 24).rotateZ(Math.PI / 2), ghost);
  sheetGrip.userData.pick = true;
  // Anywhere on the disc of light takes hold of it, except right over the receiver behind it.
  const castSheet = sheetGrip.raycast.bind(sheetGrip),
    behind = V();
  sheetGrip.raycast = (r, out) => {
    feedGrip.getWorldPosition(behind);
    if (r.ray.distanceToPoint(behind) > 0.3 * inst.matrixWorld.getMaxScaleOnAxis()) castSheet(r, out);
  };
  // Where the light for radius r, angle φ is once the flat front has reached x = X.
  function lightAt(r, phi, X, back, out = V()) {
    const y = r * Math.cos(phi),
      z = -r * Math.sin(phi),
      xm = (r * r) / (2 * P);
    if (!back || X > xm) return out.set(X, y, z);
    const s = (X + F) / (xm + F);
    return out.set(F + (xm - F) * s, y * s, z * s);
  }
  // k: how bright. halved: the front half of the bowl is gone, its light goes straight on.
  function light(X, k, { grip = false, halved = false, rings = true } = {}) {
    un.uX.value = X;
    un.uK.value = volU.uK.value = k;
    volU.uPass.value = halved ? 1 : 0;
    lay.visible = k > 0.001;
    sheetGrip.visible = grip;
    sheetGrip.position.x = X;
    const rim = [],
      inner = [],
      blue = [];
    if (rings && k > 0.001)
      for (const r of [RIM, 1.6, 0.8]) {
        const n = 72;
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n,
            b = ((i + 1) * 2 * Math.PI) / n,
            back = !halved || i < n / 2;
          (back || X > 1 ? (r === RIM ? rim : inner) : r === RIM ? blue : inner).push(...lightAt(r, a, X, back).toArray(), ...lightAt(r, b, X, back).toArray());
        }
      }
    setSeg(front[0], rim);
    setSeg(front[2], halved && X < 1 ? [] : inner);
    setSeg(front[3], blue);
  }

  // Letters as sprites facing the reader.
  const letters = {};
  function letter(text, col = ivory, size = 0.5) {
    const map = own(
      canvasMap(256, 160, (g, w, h) => {
        g.font = 'italic 600 104px "Times New Roman",Georgia,serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 13;
        g.strokeStyle = 'rgba(20,22,26,.9)';
        g.strokeText(text, w / 2, h / 2);
        g.fillStyle = col;
        g.fillText(text, w / 2, h / 2);
      }),
    );
    const s = new T.Sprite(own(new T.SpriteMaterial({ map, transparent: true, depthTest: false, toneMapped: false })));
    s.scale.set(size * 1.6, size, 1);
    s.renderOrder = 12;
    inst.add(s);
    letters[text] = s;
    return s;
  }
  for (const t of ['F', 'l', 'H', 'M', 'm', 'O']) letter(t);
  letters.l.position.set(-F - 0.3, SH - 0.35, 0.05);
  letters.O.position.set(-0.3, -0.36, 0.05);

  // Number readings: small sprites redrawn when the value changes.
  // Fractions such as p/2 are set as the book sets them: numerator over a bar over denominator.
  function reading(col, h = 0.39) {
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 120;
    const tex = own(new T.CanvasTexture(c));
    tex.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(own(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })));
    s.scale.set((h * c.width) / c.height, h, 1);
    s.renderOrder = 12;
    s.visible = false;
    inst.add(s);
    let last = '';
    const big = '600 76px "Times New Roman",Georgia,serif',
      small = '600 48px "Times New Roman",Georgia,serif';
    s.set = (text) => {
      if (text === last) return;
      last = text;
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      const parts = [];
      let at = 0;
      for (const m of text.matchAll(/([\wπ]+)\/(\d+)/g)) {
        parts.push({ t: text.slice(at, m.index) }, { n: m[1], d: m[2] });
        at = m.index + m[0].length;
      }
      parts.push({ t: text.slice(at) });
      let W = 0;
      for (const q of parts) {
        g.font = q.t !== undefined ? big : small;
        q.w = q.t !== undefined ? g.measureText(q.t).width : Math.max(g.measureText(q.n).width, g.measureText(q.d).width) + 10;
        W += q.w;
      }
      g.textBaseline = 'middle';
      g.lineWidth = 12;
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(20,22,26,.9)';
      g.fillStyle = col;
      const ink = (t, x, y) => {
        g.strokeText(t, x, y);
        g.fillText(t, x, y);
      };
      let x = (c.width - W) / 2;
      const cy = c.height / 2 + 2;
      for (const q of parts) {
        if (q.t !== undefined) {
          g.font = big;
          g.textAlign = 'left';
          ink(q.t, x, cy);
        } else {
          g.font = small;
          g.textAlign = 'center';
          const cx = x + q.w / 2;
          ink(q.n, cx, cy - 24);
          ink(q.d, cx, cy + 27);
          g.lineWidth = 8;
          g.strokeRect(x + 3, cy - 1.5, q.w - 6, 3);
          g.fillRect(x + 3, cy - 1.5, q.w - 6, 3);
          g.lineWidth = 12;
        }
        x += q.w;
      }
      tex.needsUpdate = true;
    };
    return s;
  }


  // What the camera frames, in the opening pose and in the section.
  const clearMat = own(new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  const tall = (AXIS_Y + RIM + 0.75) * U,
    frame = new T.Mesh(own(new T.PlaneGeometry(7.2 * U, tall)), clearMat);
  frame.position.set(0.55 * U, tall / 2, 0);
  // The sentence lies in front of the page: the view takes it in as well.
  const front2 = new T.Mesh(own(new T.PlaneGeometry(0.2, 0.004)), clearMat);
  front2.position.set(0.012, 0.004, 0.135);
  front2.raycast = () => {};
  group.add(front2);
  frame.raycast = () => {};
  group.add(frame); // it does not turn with the dish
  group.traverse((o) => {
    if (o.isMesh && o !== frame && o !== front2) o.userData.noFrame = true;
  });
  setFeed(0.3);

  return {
    rig,
    board,
    inst,
    feed,
    setFeed,
    H,
    mMirror,
    screen,
    sheetGrip,
    light,
    A,
    dishGrip,
    sliceGrip,
    feedTap,
    star,
    mount,
    letters,
    reading,
    tick(t) {
      volU.uTime.value = t;
    },
    // 0: turned to the sky over the reader's shoulder, looking into the bowl. 1: axis level, the section faces us.
    pose(k) {
      rig.rotation.y = -0.98 + 0.74 * k;
      inst.rotation.z = 0.3 * (1 - k);
    },
    // k = 0: the plane stands clear of the front rim. k = 1: it holds the axis. shown: how bright it is.
    cut(k, shown = 1) {
      const z = (RIM + 0.35) * (1 - k);
      un.uZ.value = k >= 1 ? 0.012 : shown > 0 ? z : 9;
      pane.visible = shown > 0.001;
      pane.position.z = sliceGrip.position.z = k >= 1 ? 0 : z;
      paneMat.uniforms.k.value = shown;
      // The framework behind the bowl steps down, so that the cut is the brightest thing on the plane.
      steel.color.set('#9aa3ab').lerp(dim, k);
      cage.visible = k > 0;
      cage.material.opacity = 0.34 * k;
      legs[2].visible = k < 0.4;
      mount.position.z = -0.75 * k; // the column steps back behind the section, clear of the axis and l
    },
    // Light resting on the bowl round M.
    spot(x, y, k) {
      un.uM.value.set(x, y, 0);
      un.uMk.value = k;
    },
    starlight(k) {
      un.uStar.value = k;
      star.visible = k > 0.01;
      star.material.opacity = Math.min(1, k);
      star.scale.setScalar(0.9 + 1.9 * k);
    },
    glow(k) {
      eyeMat.emissiveIntensity = 3.2 * k;
    },
    lineGlow(k) {
      lGlow.material.opacity = 0.35 + 0.65 * k;
      lRod.scale.y = 1;
    },
    dispose() {
      for (const o of keep) o.dispose?.();
    },
  };
}

// Dusk over the desk: the lamps go down so that light can be seen. k = 0 day … 1 dusk; dispose() gives the day back.
export function dusk(stage) {
  const sc = stage.scene,
    hemi = sc.children.find((o) => o.isHemisphereLight),
    sun = stage.sun,
    day = document.body.classList.contains('theme-day');
  const base = { hI: hemi.intensity, hC: hemi.color.clone(), hG: hemi.groundColor.clone(), sI: sun.intensity, sC: sun.color.clone(), bg: sc.background.clone(), fog: sc.fog.color.clone() };
  const to = { hI: 0.5, hC: new T.Color('#aebbd8'), hG: new T.Color('#4a4048'), sI: 0.62, sC: new T.Color('#d5dcf2'), bg: new T.Color('#121a30') };
  let now = -1;
  return {
    set(k) {
      if (k === now) return;
      now = k;
      hemi.intensity = base.hI + (to.hI - base.hI) * k;
      hemi.color.copy(base.hC).lerp(to.hC, k);
      hemi.groundColor.copy(base.hG).lerp(to.hG, k);
      sun.intensity = base.sI + (to.sI - base.sI) * k;
      sun.color.copy(base.sC).lerp(to.sC, k);
      sc.background.copy(base.bg).lerp(to.bg, k);
      sc.fog.color.copy(base.fog).lerp(to.bg, k);
      if (day) document.body.classList.toggle('theme-day', k < 0.5);
    },
    dispose() {
      this.set(0);
    },
  };
}
