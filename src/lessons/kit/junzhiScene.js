// A vegetable garden on the textbook page: a packed-earth plot in a stone edging, a raised bed of
// raked soil fenced with bamboo, and in front of it the straightened half-fence as glowing ink.
// The ground group is rotated so its local XY plane is the soil: local x = math x, local y = away
// from the viewer, local z = up. Units are metres. The semicircle's centre O is the local origin;
// the garden's front-left post is A(−9, 0) and its front-right corner post is C(cx, 0), so the
// garden is the rectangle [−9, cx] × [0, 18 − (cx + 9)] behind the line AB.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';

export const M = 0.011;
export const X0 = -13.6,
  X1 = 11.2,
  Y0 = -11.2,
  Y1 = 17.2; // the narrowest plot is 16 m deep
export const W = X1 - X0,
  D = Y1 - Y0;
export const gold = '#ffc83d',
  blue = '#58c4dd',
  rose = '#f29db4',
  white = '#f5eee0';
const bedH = 0.42,
  postH = 2.3,
  slatH = 1.6,
  rails = [0.5, 1.32];

function sky() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  [
    [0, '#f6f0e1'],
    [0.5, '#d7cdb4'],
    [0.56, '#6f6a50'],
    [1, '#463f2e'],
  ].forEach(([k, t]) => gr.addColorStop(k, t));
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}
const rng = (seed) => () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

// Packed yard earth, painted once over the whole plot: soft mottling, grit, pebbles, and short
// grass that has crept in along the stone edging (kept away from the middle, where the ink goes).
function earth() {
  const rnd = rng(9127);
  return canvasMap(1024, 1200, (g, w, h) => {
    g.fillStyle = '#8a6c4b';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        r = 40 + rnd() * 140;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = rnd() > 0.5 ? '160,128,92' : '96,72,48';
      gr.addColorStop(0, `rgba(${c},.22)`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 16000; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        r = 0.6 + rnd() * 1.6;
      g.fillStyle = rnd() > 0.5 ? 'rgba(178,148,110,.3)' : 'rgba(54,38,22,.26)';
      g.fillRect(x, y, r, r);
    }
    for (let i = 0; i < 340; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        r = 1.5 + rnd() * 3.5;
      g.fillStyle = 'rgba(40,28,16,.35)';
      g.beginPath();
      g.ellipse(x + 1, y + 1.5, r, r * 0.7, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = `rgba(${(165 + rnd() * 50) | 0},${(150 + rnd() * 40) | 0},${(122 + rnd() * 30) | 0},.8)`;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // Grass along the edging: denser at the rim, thinning inwards.
    const blade = (x, y) => {
      const n = 4 + ((rnd() * 5) | 0);
      for (let k = 0; k < n; k++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * 1.6,
          l = 5 + rnd() * 9;
        g.strokeStyle = rnd() > 0.4 ? 'rgba(104,122,62,.85)' : 'rgba(150,158,86,.8)';
        g.lineWidth = 1.2 + rnd();
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        g.stroke();
      }
    };
    for (let i = 0; i < 2600; i++) {
      const side = (rnd() * 4) | 0,
        d = Math.pow(rnd(), 2.6) * 70;
      const t = rnd();
      const [x, y] = side === 0 ? [t * w, d] : side === 1 ? [t * w, h - d] : side === 2 ? [d, t * h] : [w - d, t * h];
      blade(x, y);
    }
  });
}
// Raked bed soil: dark, with furrows running front to back and loose clods.
function soil() {
  const rnd = rng(4111);
  return canvasMap(512, 512, (g, w, h) => {
    g.fillStyle = '#4f3524';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, 'rgba(28,17,10,.45)');
      gr.addColorStop(0.5, 'rgba(120,86,58,.28)');
      gr.addColorStop(1, 'rgba(28,17,10,.45)');
      g.fillStyle = gr;
      g.fillRect(x, 0, 16, h);
    }
    for (let i = 0; i < 1800; i++) {
      const x = rnd() * w,
        y = rnd() * h,
        r = 0.8 + rnd() * 2.6;
      g.fillStyle = rnd() > 0.55 ? 'rgba(140,104,72,.4)' : 'rgba(22,14,8,.4)';
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  });
}
// Relief for the furrows: the same 16-px rhythm as the soil colour, as a tangent-space normal map.
function furrows() {
  return canvasMap(512, 512, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const nx = -Math.cos(((x % 16) / 16) * Math.PI * 2) * 0.55;
      g.fillStyle = `rgb(${Math.round(128 + 127 * nx)},128,${Math.round(255 * Math.sqrt(1 - nx * nx))})`;
      g.fillRect(x, 0, 1, h);
    }
  });
}
// Dry bamboo: fibres along the culm, one node ring per repeat.
function bamboo() {
  const rnd = rng(733);
  const t = canvasMap(64, 256, (g, w, h) => {
    g.fillStyle = '#c2aa63';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = rnd() > 0.5 ? 'rgba(120,98,44,.35)' : 'rgba(232,214,150,.35)';
      g.lineWidth = 1;
      const x = rnd() * w;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + rnd() * 2 - 1, h);
      g.stroke();
    }
    g.fillStyle = 'rgba(96,74,32,.85)';
    g.fillRect(0, h / 2 - 4, w, 6);
    g.fillStyle = 'rgba(236,220,160,.6)';
    g.fillRect(0, h / 2 + 2, w, 2);
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
function stoneMap() {
  const rnd = rng(55);
  return canvasMap(256, 256, (g, w, h) => {
    g.fillStyle = '#b4ab98';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = rnd() > 0.5 ? 'rgba(90,84,72,.22)' : 'rgba(230,224,208,.25)';
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  });
}

// Ink on the ground: luminous lines with a dark keel; letters drawn last on top of everything.
// Labels understand subscripts (₁), a radical over the following letters (√ab) and stacked
// fractions written {top|bottom}. Sizes and weights are in metres.
function makeInk(parent) {
  const px = 56;
  const c = document.createElement('canvas');
  c.width = Math.round(W * px);
  c.height = Math.round(D * px);
  const ctx = c.getContext('2d');
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(W, D),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, bedH + 0.05);
  plane.raycast = () => {};
  plane.renderOrder = 3;
  parent.add(plane);
  let letters = [];
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(px, 0, 0, -px, -X0 * px, Y1 * px);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.14) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.42, 0.3] : []);
    ctx.strokeStyle = 'rgba(20,14,8,.6)';
    ctx.lineWidth = weight + 0.08;
    ctx.stroke(path);
    ctx.shadowBlur = dashed ? 0 : 9;
    ctx.shadowColor = col;
    ctx.strokeStyle = col;
    ctx.lineWidth = weight;
    ctx.stroke(path);
    if (!dashed) {
      ctx.shadowBlur = 0;
      ctx.lineWidth = weight * 0.34;
      ctx.strokeStyle = '#fffbea';
      ctx.stroke(path);
    }
    ctx.restore();
  }
  function line(p, q, col = gold, dash = false, weight) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...q);
    stroke(path, col, dash, weight);
  }
  function poly(pts, col = gold, weight = 0.14, dash = false, closed = false) {
    if (pts.length < 2) return;
    const path = new Path2D();
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    if (closed) path.closePath();
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = gold, weight = 0.14, dash = false) {
    const path = new Path2D();
    path.arc(p[0], p[1], r, lo, hi, hi < lo);
    stroke(path, col, dash, weight);
  }
  function fill(pts, color) {
    ctx.save();
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }
  function dot(p, col = gold, r = 0.2) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r + 0.06, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,14,8,.6)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.shadowColor = col;
    ctx.shadowBlur = 10;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function burst(p, t, col = gold, s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * (0.45 + 1.1 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * 0.62) * Math.cos(a), p[1] + (r + s * 0.62) * Math.sin(a));
    }
    stroke(rays, col, false, 0.11 * s);
    ctx.restore();
  }
  // On a narrow screen the whole plot is small, so its letters are drawn larger.
  const big = () => (innerWidth < 760 ? 1.65 : 1.12);
  // align: 'center' | 'left' | 'right' (the anchor is that edge of the label).
  function label(p, s, col = white, dx = 0, dy = 0, size = 0.8, italic = true, align = 'center') {
    const z = big();
    letters.push({ p, s, col, dx: dx * z, dy: dy * z, size: size * px * z, italic, align });
  }
  // Split a label into runs: plain characters, subscripts, radicals and fractions.
  function parse(s) {
    const out = [];
    for (let i = 0; i < s.length; ) {
      const ch = s[i];
      if (ch === '{') {
        const j = s.indexOf('}', i);
        const [top, bot] = s.slice(i + 1, j).split('|');
        out.push({ kind: 'frac', top, bot });
        i = j + 1;
      } else if (ch === '√') {
        let j = i + 1;
        while (j < s.length && /[A-Za-z0-9]/.test(s[j])) j++;
        out.push({ kind: 'root', text: s.slice(i + 1, j) });
        i = j;
      } else {
        const sub = '₀₁₂₃'.indexOf(ch);
        const kind = sub >= 0 ? 'sub' : 'base';
        const last = out[out.length - 1];
        const text = sub >= 0 ? String(sub) : ch;
        if (last && last.kind === kind) last.text += text;
        else out.push({ kind, text });
        i++;
      }
    }
    return out;
  }
  function letter({ p, s, col, dx, dy, size, italic, align }, dry = false) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    ctx.scale(1 / px, -1 / px);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(26,18,10,.92)';
    ctx.fillStyle = col;
    const font = (k, it) => (ctx.font = (it ? 'italic ' : '') + '600 ' + Math.round(size * k) + 'px Georgia,"Times New Roman",serif');
    // Letters are italic like the textbook's; digits, signs and the unit m² stay upright.
    const runs = (text) => {
      const r = [];
      const unit = text.replace(/m²/g, '\u0001\u0002');
      for (const ch of unit) {
        const it = italic && /[A-Za-z]/.test(ch);
        const t = ch === '\u0001' ? 'm' : ch === '\u0002' ? '²' : ch;
        const last = r[r.length - 1];
        if (last && last.it === it) last.t += t;
        else r.push({ it, t });
      }
      return r;
    };
    const widthOf = (text, k) =>
      runs(text).reduce((w, q) => {
        font(k, q.it);
        return w + ctx.measureText(q.t).width;
      }, 0);
    const put = (text, x, y, k) => {
      ctx.lineWidth = Math.max(4, size * 0.16 * k);
      for (const q of runs(text)) {
        font(k, q.it);
        ctx.strokeText(q.t, x, y);
        ctx.fillText(q.t, x, y);
        x += ctx.measureText(q.t).width;
      }
    };
    const bar = (x0, x1, y, k) => {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(26,18,10,.92)';
      ctx.lineWidth = size * 0.16 * k;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = size * 0.06 * k;
      ctx.stroke();
      ctx.restore();
    };
    const parts = parse(s);
    for (const q of parts) {
      if (q.kind === 'frac') q.w = Math.max(widthOf(q.top, 0.82), widthOf(q.bot, 0.82)) + size * 0.16;
      else if (q.kind === 'root') q.w = widthOf('√', 1) + widthOf(q.text, 1) + size * 0.06;
      else q.w = widthOf(q.text, q.kind === 'sub' ? 0.62 : 1);
    }
    const total = parts.reduce((w, q) => w + q.w, 0);
    if (dry) {
      ctx.restore();
      return total / px;
    }
    let x = align === 'left' ? 0 : align === 'right' ? -total : -total / 2;
    for (const q of parts) {
      if (q.kind === 'frac') {
        const k = 0.82;
        put(q.top, x + (q.w - widthOf(q.top, k)) / 2, -size * 0.5, k);
        put(q.bot, x + (q.w - widthOf(q.bot, k)) / 2, size * 0.55, k);
        bar(x + size * 0.04, x + q.w - size * 0.04, 0, 1);
      } else if (q.kind === 'root') {
        const wr = widthOf('√', 1);
        put('√', x, 0, 1);
        put(q.text, x + wr, 0, 1);
        bar(x + wr * 0.86, x + q.w, -size * 0.5, 1);
      } else put(q.text, x, q.kind === 'sub' ? size * 0.28 : 0, q.kind === 'sub' ? 0.62 : 1);
      x += q.w;
    }
    ctx.restore();
  }
  return {
    plane,
    ctx,
    clear,
    line,
    poly,
    arc,
    fill,
    dot,
    burst,
    label,
    // A label's width in metres, laid out exactly as it will be drawn.
    measure: (s, size = 0.8, italic = true) => letter({ p: [0, 0], s, col: white, dx: 0, dy: 0, size: size * px * big(), italic, align: 'center' }, true),
    big,
    flush() {
      letters.forEach((l) => letter(l));
      letters = [];
      tex.needsUpdate = true;
    },
  };
}

export function makeGarden(root) {
  const env = sky();
  const plotMat = new T.MeshStandardMaterial({ map: earth(), roughness: 0.96, envMap: env, envMapIntensity: 0.14 });
  const soilTex = soil();
  soilTex.wrapS = soilTex.wrapT = T.RepeatWrapping;
  const bump = furrows();
  bump.colorSpace = T.NoColorSpace;
  bump.wrapS = bump.wrapT = T.RepeatWrapping;
  const bedMat = new T.MeshStandardMaterial({ map: soilTex, normalMap: bump, roughness: 0.98, envMap: env, envMapIntensity: 0.1 });
  const stone = new T.MeshStandardMaterial({ map: stoneMap(), roughness: 0.88, envMap: env, envMapIntensity: 0.2 });
  const caneTex = bamboo();
  const cane = (rep = 2) => {
    const t = caneTex.clone();
    t.needsUpdate = true;
    t.repeat.set(1, rep);
    return new T.MeshStandardMaterial({ map: t, roughness: 0.55, envMap: env, envMapIntensity: 0.3 });
  };
  const hemp = new T.MeshStandardMaterial({ color: 0xcdb07a, roughness: 0.85 });
  const peg = new T.MeshStandardMaterial({ color: 0x9a7448, roughness: 0.7, envMap: env, envMapIntensity: 0.25 });
  const cap = new T.MeshStandardMaterial({ color: 0xefe2bd, roughness: 0.45, envMap: env, envMapIntensity: 0.3 });
  const hidden = () => new T.MeshBasicMaterial({ visible: false });

  const rig = new T.Group();
  root.add(rig);
  const ground = new T.Group();
  rig.add(ground);
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(M);
  // Centre the plot and the sign in front of it on the page.
  ground.position.set(-((X0 + X1) / 2) * M, 1.5 * M, ((Y0 + Y1) / 2 - 1.6) * M);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = ground) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const upright = (r0, r1, h, seg = 12) => new T.CylinderGeometry(r0, r1, h, seg).rotateX(Math.PI / 2);

  // The plot: packed earth inside a stone edging.
  const plotTex = plotMat.map;
  plotTex.wrapS = plotTex.wrapT = T.RepeatWrapping;
  plotTex.repeat.set(1, 1);
  add(new T.BoxGeometry(W, D, 1.5), plotMat, (X0 + X1) / 2, (Y0 + Y1) / 2, -0.75);
  const cx0 = (X0 + X1) / 2,
    cy0 = (Y0 + Y1) / 2;
  for (const [w, d, x, y] of [
    [W + 1.1, 0.55, cx0, Y1 + 0.27],
    [W + 1.1, 0.55, cx0, Y0 - 0.27],
    [0.55, D, X1 + 0.27, cy0],
    [0.55, D, X0 - 0.27, cy0],
  ])
    add(new RoundedBoxGeometry(w, d, 1.75, 2, 0.12), stone, x, y, -0.6);

  // Grass standing along the edging, clear of the middle where the figure is drawn.
  {
    const r = rng(5),
      blades = [];
    for (let i = 0; i < 9; i++) {
      const g = new T.BufferGeometry(),
        a = r() * 6.3,
        h = 0.45 + r() * 0.45,
        o = 0.3 * r(),
        x = Math.cos(a * 3) * o,
        y = Math.sin(a * 3) * o,
        u = -Math.sin(a) * 0.075,
        v = Math.cos(a) * 0.075;
      g.setAttribute('position', new T.Float32BufferAttribute([x - u, y - v, 0, x + u, y + v, 0, x + Math.cos(a) * h * 0.6, y + Math.sin(a) * h * 0.6, h], 3));
      g.setAttribute('color', new T.Float32BufferAttribute([0.45, 0.5, 0.36, 0.45, 0.5, 0.36, 1, 1, 0.85], 3));
      g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
      blades.push(g);
    }
    const n = 460,
      lawn = new T.InstancedMesh(mergeGeometries(blades), new T.MeshBasicMaterial({ color: 0x8f9c4e, vertexColors: true, side: T.DoubleSide }), n);
    const o = new T.Object3D(),
      c = new T.Color();
    for (let i = 0; i < n; i++) {
      const d = 0.15 + Math.pow(r(), 2.2) * 1.5,
        t = r(),
        k = (r() * 4) | 0;
      o.position.set(k < 2 ? X0 + t * W : k === 2 ? X0 + d : X1 - d, k > 1 ? Y0 + t * D : k ? Y1 - d : Y0 + d * 0.6, 0);
      o.rotation.z = r() * 6.3;
      o.scale.setScalar(0.7 + r() * 0.6);
      o.updateMatrix();
      lawn.setMatrixAt(i, o.matrix);
      lawn.setColorAt(i, c.setHSL(0.17 + r() * 0.1, 0.4, 0.66 + r() * 0.3));
    }
    lawn.raycast = () => {};
    lawn.userData.flat = true;
    ground.add(lawn);
  }
  // The light comes from the front left, so every side of the fence lays a soft shadow behind it.
  const shadeTex = canvasMap(4, 64, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 64);
    l.addColorStop(0, 'rgba(20,12,5,0)');
    l.addColorStop(0.62, 'rgba(20,12,5,.55)');
    l.addColorStop(1, 'rgba(20,12,5,0)');
    g.fillStyle = l;
    g.fillRect(0, 0, 4, 64);
  });
  const shade = (w, h) => {
    const s = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false }));
    s.renderOrder = 1;
    s.userData.flat = true;
    return s;
  };
  const shades = [0, 1, 2, 3].map(() => shade(1, 2.2));

  // The garden's own square, turned over the line AB at the very end.
  const leaf = new T.Group();
  ground.add(leaf);
  leaf.position.z = bedH + 0.12;
  {
    const sheet = add(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: 0xffc83d, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, toneMapped: false }), -4.5, 4.5, 0, leaf);
    const edge = new T.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, toneMapped: false });
    for (const [w, h, x, y] of [
      [9.2, 0.2, -4.5, 9],
      [9.2, 0.2, -4.5, 0],
      [0.2, 9.2, 0, 4.5],
      [0.2, 9.2, -9, 4.5],
    ])
      add(new T.BoxGeometry(w, h, 0.1), edge, x, y, 0, leaf).userData.flat = true;
    sheet.userData.flat = true;
    leaf.traverse((o) => {
      o.renderOrder = 5;
      o.raycast = () => {};
    });
    leaf.visible = false;
  }
  // k: how far it has turned; glow: how much of it is still seen once it has landed.
  function setFold(k, glow) {
    leaf.visible = k > 0 && glow > 0.01;
    leaf.rotation.x = Math.PI * T.MathUtils.smootherstep(k, 0, 1);
    for (const o of leaf.children) o.material.opacity = (o.geometry.type === 'PlaneGeometry' ? 0.6 : 1) * glow * Math.min(1, k * 8);
  }

  // The raised bed: a unit box stretched to the garden's rectangle.
  const bed = add(new RoundedBoxGeometry(1, 1, bedH, 1, 0.02), bedMat);

  // Four bamboo corner posts, each with its own material so one can glow on its own.
  function post(r = 0.17) {
    const g = new T.Group();
    ground.add(g);
    add(upright(r, r * 1.08, postH), cane(4), 0, 0, postH / 2, g);
    add(upright(r * 0.82, r * 0.82, 0.03), new T.MeshStandardMaterial({ color: 0x6d5a2c, roughness: 0.7 }), 0, 0, postH + 0.01, g);
    for (const z of rails) add(new T.TorusGeometry(r + 0.03, 0.04, 6, 16), hemp, 0, 0, z, g);
    return g;
  }
  const postA = post(),
    postBL = post(),
    postBR = post();
  // The corner post C: the one the student drags, a little thicker, lashed twice, with a wide grip.
  const cPost = post(0.2);
  add(new T.TorusGeometry(0.25, 0.045, 6, 18), hemp, 0, 0, postH - 0.25, cPost);
  const cGrip = add(upright(1.05, 1.05, 2.6), hidden(), 0, 0, 1.3, cPost);
  cGrip.userData.pick = true;

  // Rails: two per side, stretched along it.
  const sideRails = [0, 1, 2, 3].map(() =>
    rails.map((z) => {
      const m = add(new T.CylinderGeometry(0.06, 0.06, 1, 8), cane(1));
      m.position.z = z;
      return m;
    }),
  );
  // Slats: one instanced mesh for the whole fence.
  const MAX = 140;
  const slatMat = cane(2);
  const slats = new T.InstancedMesh(upright(0.07, 0.075, slatH, 7), slatMat, MAX);
  slats.instanceMatrix.setUsage(T.DynamicDrawUsage);
  ground.add(slats);
  const jitter = Array.from({ length: MAX }, rng(31));
  const mtx = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    sc = new T.Vector3(1, 1, 1),
    pos = new T.Vector3();

  // The swing handle for the garden's right side, and the grip that sweeps CD sideways.
  const swingGrip = add(new T.BoxGeometry(1.8, 1, 2.4), hidden());
  swingGrip.userData.pick = true;
  const sweepGrip = add(new T.BoxGeometry(1.6, 1, 1.6), hidden());
  sweepGrip.userData.pick = true;

  // The marker peg for D, and a small one that lands at B.
  function marker(h, r, grip) {
    const g = new T.Group();
    ground.add(g);
    add(upright(r, r * 0.6, h, 10), peg, 0, 0, h / 2, g);
    add(new T.SphereGeometry(r * 1.45, 14, 10), cap, 0, 0, h + r * 0.6, g);
    if (grip) {
      const m = add(upright(grip, grip, 2), hidden(), 0, 0, 1, g);
      m.userData.pick = true;
    }
    return g;
  }
  const dPeg = marker(1.5, 0.2, 1.05);
  const bPeg = marker(1.1, 0.15);

  function setGarden(cx) {
    const a = cx + 9,
      b = 18 - a;
    const L = -9,
      R = cx;
    bed.scale.set(a, b, 1);
    bed.position.set((L + R) / 2, b / 2, bedH / 2);
    soilTex.repeat.set(a / 4, b / 4);
    bump.repeat.copy(soilTex.repeat);
    postA.position.set(L, 0, 0);
    postBL.position.set(L, b, 0);
    postBR.position.set(R, b, 0);
    cPost.position.set(R, 0, 0);
    const sides = [
      [L, 0, R, 0],
      [R, 0, R, b],
      [R, b, L, b],
      [L, b, L, 0],
    ];
    let n = 0;
    sides.forEach(([x0, y0, x1, y1], i) => {
      const len = Math.hypot(x1 - x0, y1 - y0),
        th = Math.atan2(y1 - y0, x1 - x0);
      const sd = shades[i],
        flip = i === 1 || i === 2 ? 0 : 1; // the front and left sides lay theirs on the bed
      sd.position.set((x0 + x1) / 2 + 0.38, (y0 + y1) / 2 + 0.42, flip ? bedH + 0.02 : 0.02);
      sd.rotation.z = th + (i === 2 || i === 1 ? Math.PI : 0) + (i === 1 || i === 3 ? 0 : 0);
      sd.scale.x = Math.max(0.1, len - 0.2);
      for (const r of sideRails[i]) {
        r.position.x = (x0 + x1) / 2;
        r.position.y = (y0 + y1) / 2;
        r.rotation.set(0, 0, th - Math.PI / 2);
        r.scale.set(1, Math.max(0.01, len - 0.3), 1);
        r.material.map.repeat.set(1, Math.max(1, len / 1.2));
      }
      const k = Math.max(0, Math.floor((len - 0.6) / 0.4));
      for (let j = 1; j <= k && n < MAX; j++, n++) {
        const t = j / (k + 1),
          r1 = jitter[n],
          r2 = jitter[(n * 7 + 3) % MAX];
        const hgt = 1 + (r1 - 0.5) * 0.1;
        pos.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, (slatH * hgt) / 2);
        e.set((r2 - 0.5) * 0.05, (r1 - 0.5) * 0.05, 0);
        q.setFromEuler(e);
        sc.set(1, 1, hgt);
        mtx.compose(pos, q, sc);
        slats.setMatrixAt(n, mtx);
      }
    });
    slats.count = n;
    slats.instanceMatrix.needsUpdate = true;
    swingGrip.position.set(R, (0.9 + b) / 2, 1.2);
    swingGrip.scale.set(1, Math.max(0.5, b - 0.9), 1);
  }
  // What the student taps to check himself: the two triangles, CD, the radius at the centre.
  const triTap = add(new T.BufferGeometry(), new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide })),
    cdTap = add(new T.BoxGeometry(2, 1, 0.4), hidden()),
    radiusTap = add(new T.BoxGeometry(3, 9, 0.4), hidden());
  const corners = new T.BufferAttribute(new Float32Array(9), 3);
  triTap.geometry.setAttribute('position', corners);
  radiusTap.position.set(0, -4.5, 0.4);
  for (const o of [triTap, cdTap, radiusTap]) {
    o.userData.pick = true;
    o.visible = false;
  }
  function setTaps(cx, h) {
    corners.copyArray([-9, 0, 0.4, 9, 0, 0.4, cx, -h, 0.4]);
    triTap.geometry.computeBoundingSphere();
    triTap.geometry.computeBoundingBox();
    cdTap.position.set(cx, -h / 2, 0.4);
    cdTap.scale.set(1, h, 1);
  }
  // The grip is the whole swept part, from CD to its moving edge.
  function setSweep(cx, s, h) {
    sweepGrip.position.set(cx - s / 2, -h / 2, 0.8);
    sweepGrip.scale.set(1 + s / 1.6, Math.max(0.5, h), 1);
  }

  const ink = makeInk(ground);

  // The sign at the plot's front edge carries the one line the scene is asking.
  const signY = Y0 - 2.4;
  const tilt = 0.62;
  const board = add(new RoundedBoxGeometry(23.1, 3.05, 0.28, 2, 0.1), new T.MeshStandardMaterial({ color: 0x5b4126, roughness: 0.75 }), cx0, signY, 1.0);
  board.rotation.x = tilt;
  const plate = add(new T.PlaneGeometry(22.5, 2.6), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true }), cx0, signY - 0.16 * Math.sin(tilt), 1.0 + 0.16 * Math.cos(tilt));
  plate.rotation.x = tilt;
  for (const x of [-9.5, 9.5]) add(new T.BoxGeometry(0.28, 0.28, 0.75), new T.MeshStandardMaterial({ color: 0x4c3620, roughness: 0.8 }), cx0 + x, signY + 0.5, 0.375);
  function engrave(big, small) {
    const tex = canvasMap(1700, 196, (g, w, hh) => {
      g.fillStyle = '#2d2015';
      g.fillRect(0, 0, w, hh);
      const put = (text, h, y, size, two, color) => {
        const row = canvasMap(w, h, (q) => drawCaption(q, text, w, h, { size, two, margin: 60, color }));
        g.drawImage(row.image, 0, y);
        row.dispose();
      };
      if (small) {
        put(big, 112, 8, 66, 52, '#fbeecf');
        put(small, 80, 112, 43, 36, '#d8c6a2');
      } else put(big, 180, 8, 66, 56, '#fbeecf');
    });
    plate.material.map?.dispose();
    plate.material.map = tex;
    plate.material.needsUpdate = true;
  }
  rig.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.noFrame = true;
    if (o.material.visible === false || o === ink.plane || o.userData.flat) return;
    o.castShadow = true;
    o.receiveShadow = true;
  });
  return {
    ground,
    ink,
    cPost,
    dPeg,
    bPeg,
    swingGrip,
    sweepGrip,
    // What glows when the right side is the thing to lay down.
    rightSide: [postBR, ...sideRails[1]],
    setGarden,
    setSweep,
    setTaps,
    triTap,
    cdTap,
    radiusTap,
    setFold,
    engrave,
    dispose() {
      env.dispose();
    },
  };
}
