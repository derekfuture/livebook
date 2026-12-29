// The four glass blanks are reflections of one cutting pattern in the window plane.
import * as T from 'three';
import { canvasMap } from './archBench.js';

export const width = 1.32,
  height = 0.99,
  tilt = 0.8;
export const A = [0, 0],
  B = [width, 0],
  C = [0, height];
const tau = Math.PI * 2;
const point = (a, s = 1) => {
  const r = s * (1 - 0.074 * Math.sin(2 * a) ** 2 + 0.028 * Math.cos(8 * a));
  return [1.62 * r * Math.cos(a), 1.2 * r * Math.sin(a)];
};
const bronze = () => new T.MeshStandardMaterial({ color: 0x856144, metalness: 0.45, roughness: 0.38 });
function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function mapFace(geo) {
  const p = geo.attributes.position,
    uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.8) / 3.6, (p.getY(i) + 1.35) / 2.7);
  return geo;
}
function triangle() {
  const s = new T.Shape();
  s.moveTo(...A);
  s.lineTo(...B);
  s.lineTo(...C);
  s.closePath();
  return s;
}
function glassMap() {
  return canvasMap(1536, 1152, (g, w, h) => {
    g.translate(w / 2, h / 2);
    g.scale(w / 3.6, -h / 2.7);
    function fill(path, colors, x, y, ex, ey) {
      const gr = g.createLinearGradient(x, y, ex, ey);
      colors.forEach((color, i) => gr.addColorStop(i / (colors.length - 1), color));
      g.fillStyle = gr;
      g.fill(path);
      g.lineJoin = 'round';
      g.strokeStyle = '#271e22';
      g.lineWidth = 0.022;
      g.stroke(path);
      g.strokeStyle = '#62716a';
      g.lineWidth = 0.005;
      g.stroke(path);
    }
    function petal(x, y, mx, my, ex, ey, nx, ny) {
      const p = new Path2D();
      p.moveTo(x, y);
      p.quadraticCurveTo(mx, my, ex, ey);
      p.quadraticCurveTo(nx, ny, x, y);
      p.closePath();
      return p;
    }
    const sea = ['#183b40', '#376665', '#46746d', '#23494d'];
    const leaf = ['#23494b', '#527a71', '#385f5c'];
    const border = ['#263f48', '#426368', '#304c51'];
    g.fillStyle = '#273f43';
    g.fillRect(-1.8, -1.35, 3.6, 2.7);
    for (const sx of [1, -1])
      for (const sy of [1, -1]) {
        g.save();
        g.scale(sx, sy);
        const pane = new Path2D();
        pane.moveTo(0, 0);
        pane.lineTo(width, 0);
        pane.lineTo(0, height);
        pane.closePath();
        fill(pane, sea, 0, height, width, 0);
        g.save();
        g.clip(pane);
        fill(petal(0, 0, 0.46, 0.19, 0.77, 0.36, 0.29, 0.42), leaf, 0, 0, 0.77, 0.36);
        g.restore();
        const band = new Path2D();
        band.moveTo(width, 0);
        band.bezierCurveTo(1.65, 0.12, 1.38, 0.61, 1.01, 0.64);
        band.bezierCurveTo(0.77, 0.99, 0.19, 1.2, 0, height);
        band.closePath();
        fill(band, border, 1.4, 0, 0, 1);
        fill(petal(width, 0, 1.26, 0.7, 0.69, 0.45, 1.21, 0.42), leaf, 1.38, 0, 0.7, 0.47);
        fill(petal(0, height, 0.57, 1.08, 0.69, 0.45, 0.43, 0.84), leaf, 0, 1, 0.69, 0.45);
        g.restore();
      }
    // Simulate the irregular thickness of rolled glass; one seeded atlas for the whole window.
    const img = g.getImageData(0, 0, w, h),
      v = img.data;
    let seed = 37671;
    const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const n = 128,
      grid = Float32Array.from({ length: n * n }, rnd);
    function noise(x, y, scale) {
      const xx = x / scale,
        yy = y / scale,
        ix = Math.floor(xx),
        iy = Math.floor(yy);
      const u = xx - ix,
        t = yy - iy;
      const at = (a, b) => grid[(a & 127) + n * (b & 127)];
      return (
        (1 - t) * (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) +
        t * (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u)
      );
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = 4 * (w * y + x),
          a = noise(x, y, 38),
          b = noise(x, y, 9),
          c = noise(x + 90 * a, y + 61 * b, 19);
        const stria = Math.sin(0.035 * x + 0.012 * y + 4.1 * a + 2 * c);
        const light =
          0.81 +
          0.27 * a +
          0.2 * (b - 0.5) +
          0.12 * (c - 0.5) +
          0.09 * stria +
          0.055 * Math.pow(Math.max(0, stria), 12) +
          0.029 * Math.sin(x * 0.21 + 10 * b + y * 0.13) +
          (rnd() - 0.5) * 0.055;
        for (let j = 0; j < 3; j++) v[i + j] = Math.min(255, v[i + j] * light + Math.max(0, c - 0.72) * 66);
      }
    g.putImageData(img, 0, 0);
  });
}
export function makeWindow(root) {
  const face = new T.Group();
  root.add(face);
  face.position.set(0, 0.118, -0.009);
  face.rotation.x = -tilt;
  face.scale.setScalar(0.105);
  const outline = new T.Shape();
  const rimPts = [];
  for (let i = 0; i <= 192; i++) {
    const [x, y] = point((tau * i) / 192);
    if (i) outline.lineTo(x, y);
    else outline.moveTo(x, y);
    rimPts.push(new T.Vector3(x, y, 0));
  }
  outline.closePath();
  outline.holes.push(triangle());
  const atlas = glassMap(),
    glass = new T.MeshBasicMaterial({ map: atlas, side: T.DoubleSide });
  // The recess and the three fixed panes share this atlas and window-plane coordinates.
  // Light filters through the rolled glass, preserving the leadwork and its leaf pattern.
  const lightTime = { value: -1 };
  glass.onBeforeCompile = shader => {
    shader.uniforms.windowLightTime = lightTime;
    shader.fragmentShader = 'uniform float windowLightTime;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `
        #include <map_fragment>
        if (windowLightTime >= 0.0) {
          vec2 p = (vMapUv - 0.5) * vec2(3.6, 2.7);
          float pane = p.x >= 0.0 ? (p.y >= 0.0 ? 0.0 : 1.0) : (p.y < 0.0 ? 2.0 : 3.0);
          float front = (windowLightTime - pane * 0.22) * 2.65 - length(p);
          float lit = smoothstep(-0.015, 0.23, front);
          float wave = exp(-42.0 * (front - 0.12) * (front - 0.12))
                     + 0.48 * exp(-58.0 * (front - 0.58) * (front - 0.58));
          float diagonal = (1.0 - dot(abs(p), vec2(1.0 / ${width}, 1.0 / ${height}))) * ${width * height / Math.hypot(width, height)};
          float inside = smoothstep(-0.008, 0.008, diagonal);
          float rim = 1.0 - smoothstep(0.012, 0.045, min(abs(diagonal), min(abs(p.x), abs(p.y))));
          vec3 tint = vec3(0.58, 1.62, 1.07);
          diffuseColor.rgb *= 1.0 + lit * mix(0.46, 1.0, inside) * tint;
          float joined = smoothstep(0.86, 1.13, windowLightTime) *
                         (1.0 - smoothstep(1.30, 1.85, windowLightTime));
          diffuseColor.rgb += rim * inside * lit * (0.055 + 0.55 * joined) * vec3(1.0, 0.76, 0.32);
          diffuseColor.rgb += wave * (0.32 + 0.68 * inside) *
            (diffuseColor.rgb * vec3(4.3, 1.5, 0.52) + rim * vec3(0.82, 0.53, 0.15));
        }`);
  };
  const lifted = { value: -1 };
  const fixedGlass = glass.clone();
  fixedGlass.onBeforeCompile = shader => {
    glass.onBeforeCompile(shader);
    shader.uniforms.liftedPane = lifted;
    shader.fragmentShader = 'uniform float liftedPane;\n' + shader.fragmentShader.replace(
      'vec3 tint =', 'if (inside > 0.5 && abs(pane - liftedPane) < 0.1) discard;\n          vec3 tint =');
  };
  const base = mesh(face, mapFace(new T.ShapeGeometry(outline, 40)), fixedGlass);
  base.position.z = 0.004;
  const copper = bronze();
  const shell = new T.ExtrudeGeometry(outline, {
    depth: 0.049,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 24,
  });
  mesh(face, shell, copper, 0, 0, -0.081);
  const brass = new T.MeshStandardMaterial({ color: 0xab8c68, metalness: 0.42, roughness: 0.32 });
  function moulding(points, r, material, z) {
    const curve = new T.CatmullRomCurve3(
      points.map((v) => new T.Vector3(v.x, v.y, z)),
      true,
    );
    mesh(face, new T.TubeGeometry(curve, 192, r, 7, true), material);
  }
  moulding(rimPts.slice(0, -1), 0.045, copper, -0.018);
  moulding(rimPts.slice(0, -1), 0.01, brass, 0.024);
  moulding(
    rimPts.slice(0, -1).map((v) => v.clone().multiplyScalar(0.966)),
    0.012,
    copper,
    0.015,
  );
  const blank = mesh(face, mapFace(new T.ShapeGeometry(triangle())), glass, 0, 0, 0.025);
  // The replacement is glass with a visible copper foil edge as it slides above the recess.
  const edge = new T.ExtrudeGeometry(triangle(), { depth: 0.015, bevelEnabled: false });
  const edgeM = new T.MeshStandardMaterial({ color: 0xb67a44, metalness: 0.4, roughness: 0.45 });
  mesh(blank, edge, edgeM, 0, 0, -0.018);
  const foil = new T.MeshStandardMaterial({ color: 0xc99554, metalness: 0.38, roughness: 0.36 });
  const v = (p, z) => new T.Vector3(p[0], p[1], z);
  function bar(parent, p, q, r, mat, z) {
    const a = v(p, z),
      b = v(q, z),
      d = b.clone().sub(a),
      m = mesh(parent, new T.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(b).lerp(a, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    return m;
  }
  for (const [p, q] of [[A, B], [B, C], [C, A]]) bar(blank, p, q, 0.009, foil, 0.004);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) bar(face, [sx * width, 0], [0, sy * height], 0.017, copper, 0.015);
  bar(face, [-width, 0], B, 0.014, foil, 0.018);
  bar(face, [0, -height], C, 0.014, foil, 0.018);
  // An open-backed recess holds the paper pattern under the copper arms.
  mesh(
    face,
    new T.ShapeGeometry(triangle()),
    new T.MeshStandardMaterial({ color: 0x142b32, roughness: 0.93 }),
    0,
    0,
    -0.046,
  );
  const walnut = new T.MeshStandardMaterial({ color: 0x6d422b, roughness: 0.74 });
  for (const sx of [-1, 1]) {
    const shoe = mesh(root, new T.CapsuleGeometry(0.007, 0.111, 4, 12), walnut, sx * 0.086, 0.008, 0.006);
    shoe.rotation.x = Math.PI / 2;
    const p = new T.Vector3(sx * 0.082, 0.012, 0.043),
      q = new T.Vector3(sx * 0.082, 0.09, -0.012),
      d = q.clone().sub(p);
    const strut = mesh(root, new T.CylinderGeometry(0.004, 0.006, d.length(), 9), copper);
    strut.position.copy(p).lerp(q, 0.5);
    strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  }
  // Colored light on the book; the paper and its printing remain visible through it.
  const lightMap = canvasMap(512, 320, (g, w, h) => {
    g.scale(w / 3.8, h / 2.4);
    g.translate(1.9, 1.18);
    for (const [x, y, r, col] of [
      [-0.6, 0, 0.88, '66,124,117'],
      [0.57, 0.1, 0.81, '66,113,109'],
      [0, 0.43, 0.64, '54,130,162'],
    ]) {
      const gr = g.createRadialGradient(x, y, 0.02, x, y, r);
      gr.addColorStop(0, 'rgba(' + col + ',.49)');
      gr.addColorStop(0.61, 'rgba(' + col + ',.21)');
      gr.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
  const caustic = mesh(
    root,
    new T.PlaneGeometry(0.4, 0.26),
    new T.MeshBasicMaterial({ map: lightMap, transparent: true, depthWrite: false }),
    0,
    0.001,
    0.015,
  );
  caustic.rotation.x = -Math.PI / 2;
  // The engraved strip is fixed to the restoration cradle with two brass rivets.
  for (const x of [-1.4, 1.4]) {
    bar(face, [x * 0.83, -0.72], [x, -1.37], 0.024, copper, -0.034);
    const screw = mesh(face, new T.SphereGeometry(0.022, 12, 8), brass, x * 1.065, -1.37, 0.087);
    screw.scale.z = 0.4;
  }
  const plate = mesh(
    face,
    new T.PlaneGeometry(3.16, 0.25),
    new T.MeshBasicMaterial({ color: 0xffffff }),
    0,
    -1.37,
    0.075,
  );
  function engrave(text) {
    const narrow = innerWidth <= 760;
    const pair = text.includes('|');
    plate.scale.y = narrow ? 1.48 : pair ? 1.25 : 1;
    const tex = canvasMap(1600, narrow ? 176 : pair ? 160 : 128, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#524438');
      bg.addColorStop(0.09, '#362f2a');
      bg.addColorStop(0.91, '#302b27');
      bg.addColorStop(1, '#795d41');
      g.fillStyle = bg;
      g.beginPath();
      g.moveTo(25, 0);
      g.lineTo(w - 25, 0);
      g.lineTo(w, h / 2);
      g.lineTo(w - 25, h);
      g.lineTo(25, h);
      g.lineTo(0, h / 2);
      g.closePath();
      g.fill();
      g.fillStyle = '#f9e9c9';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      let size = narrow ? 72 : 57;
      const font = () => {
        g.font = '500 ' + size + 'px "Songti SC","STSong",serif';
      };
      font();
      // Keep a short question on one line. Give longer results two full lines of leading.
      while (!narrow && !text.includes('|') && size > 46 && g.measureText(text).width > w - 174) {
        size--;
        font();
      }
      // “finding|what to do next”: two rows, the finding brighter.
      let rows = pair ? text.split('|') : [text];
      if (pair) {
        size = narrow ? 64 : 53;
        font();
      } else if (g.measureText(text).width > w - 174) {
        size = narrow ? 67 : 49;
        font();
        let cut = Math.ceil(text.length / 2),
          score = Infinity;
        for (let i = 1; i < text.length; i++) {
          if (/[A-Za-z0-9]/.test(text[i - 1]) && /[A-Za-z0-9]/.test(text[i])) continue;
          const left = g.measureText(text.slice(0, i)).width,
            right = g.measureText(text.slice(i)).width;
          const cost =
            Math.abs(left - right) +
            (/[，。；？、]/.test(text[i - 1]) ? 0 : 125) +
            (/[，。；？、]/.test(text[i]) ? 420 : 0);
          if (cost < score) {
            cut = i;
            score = cost;
          }
        }
        rows = [text.slice(0, cut), text.slice(cut)];
      }
      while (rows.some((row) => g.measureText(row).width > w - 174)) {
        size--;
        font();
      }
      rows.forEach((row, i) => {
        if (pair) g.fillStyle = i ? '#f3e6cb' : '#ffdb94';
        g.fillText(row, w / 2, rows.length === 1 ? h * 0.51 : h * (0.28 + 0.46 * i));
      });
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.transparent = true;
    plate.material.needsUpdate = true;
  }
  // Adjacent panes are mirror images. A half turn about their shared edge
  // (through the window centre) is a rigid motion even for unequal legs.
  const gleam = new T.MeshBasicMaterial({color:0xffe5a2});
  const backing = new T.MeshBasicMaterial({color:0x213536,side:T.DoubleSide});
  const panes = [[1,1], [1,-1], [-1,-1], [-1,1]].map(([sx,sy], i) => {
    const pivot = new T.Group();
    face.add(pivot);
    pivot.position.z = .065;
    // Rolled glass is visible from either side. Only the rim is copper;
    // a capped copper extrusion would conceal the leaf motif halfway through a turn.
    const pane = new T.Mesh(blank.geometry,glass);
    for (const [p,q] of [[A,B],[B,C],[C,A]]) bar(pane,p,q,.015,brass,.001);
    for (const [p,q] of [[A,B],[B,C],[C,A]]) bar(pane,p,q,.006,
      gleam,.013);
    pane.scale.set(sx,sy,1);
    pane.position.set(0,0,0);
    pivot.add(pane);
    pivot.visible = false;
    const recess = mesh(face,blank.geometry,backing,0,0,.021);
    recess.scale.set(sx,sy,1); recess.visible = false;
    return {pivot,recess};
  });
  function turnPane(index = -1, angle = 0) {
    lifted.value = index;
    panes.forEach(({pivot,recess},i) => {
      recess.visible = i !== 0 && i === index;
      pivot.visible = i === index;
      if (pivot.visible) {
        pivot.rotation.x = i % 2 === 0 ? (i === 0 ? angle : -angle) : 0;
        pivot.rotation.y = i % 2 === 1 ? (i === 1 ? -angle : angle) : 0;
      }
    });
  }
  // Another cut from the same glass and foil: the piece a wrong choice of measures produces.
  function piece(points) {
    const s = new T.Shape();
    s.moveTo(...points[0]);
    for (const p of points.slice(1)) s.lineTo(...p);
    s.closePath();
    const m = mesh(face, mapFace(new T.ShapeGeometry(s)), glass, 0, 0, 0.025);
    mesh(m, new T.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }), edgeM, 0, 0, -0.018);
    points.forEach((p, i) => bar(m, p, points[(i + 1) % points.length], 0.009, foil, 0.004));
    m.visible = false;
    return m;
  }
  return { face, blank, piece, engrave, caustic, lightTime, turnPane };
}
