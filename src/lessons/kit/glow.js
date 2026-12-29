// The light that draws the maths: thin ink for axes, letters and flares, and strokes with a bright core and a soft halo.
import * as T from 'three';
import { canvasMap } from './archBench.js';

// Ink in the board plane: luminous lines, letters drawn last, and stacked fractions for π/2.
// `k` is the size of one drawing unit next to 筒车's, so that dashes and flares keep their size on the page.
export function makeInk(parent, span, { z = 0.45, px = 210, k = 1, order = 3 } = {}) {
  const [x0, y0, x1, y1] = span,
    fit = innerWidth < 760 ? 0.55 : 1, // a phone shows it small: a smaller canvas is sent to the graphics card on every drag
    real = px * fit;
  const c = document.createElement('canvas');
  c.width = Math.round((x1 - x0) * real);
  c.height = Math.round((y1 - y0) * real);
  const ctx = c.getContext('2d');
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(x1 - x0, y1 - y0),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
  plane.raycast = () => {};
  plane.renderOrder = order;
  parent.add(plane);
  let letters = [];
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(real, 0, 0, -real, -x0 * real, y1 * real);
    ctx.lineCap = ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.05) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.07 * k, 0.07 * k] : []);
    ctx.shadowColor = 'rgba(8,20,14,.75)';
    ctx.shadowBlur = 9 * fit;
    ctx.strokeStyle = col;
    ctx.lineWidth = weight;
    ctx.stroke(path);
    ctx.restore();
  }
  function line(p, q, col = '#ffc83d', dash = false, weight) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...q);
    stroke(path, col, dash, weight);
  }
  function curve(f, a, b, col = '#ffc83d', weight = 0.065, dash = false) {
    if (b <= a) return;
    const path = new Path2D(),
      n = Math.max(8, Math.ceil((b - a) * 24));
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      i ? path.lineTo(x, f(x)) : path.moveTo(x, f(x));
    }
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = '#ffc83d', weight = 0.06) {
    const path = new Path2D();
    path.arc(p[0], p[1], r, lo, hi, hi < lo);
    stroke(path, col, false, weight);
  }
  function dot(p, col = '#ffc83d', r = 0.06) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
    ctx.shadowColor = col;
    ctx.shadowBlur = 10;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function burst(p, t, col = '#ffc83d', s = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2,
      r = s * k * (0.1 + 0.26 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      rays.moveTo(p[0] + r * Math.cos(a), p[1] + r * Math.sin(a));
      rays.lineTo(p[0] + (r + s * k * 0.14) * Math.cos(a), p[1] + (r + s * k * 0.14) * Math.sin(a));
    }
    stroke(rays, col, false, 0.035 * s * k);
    ctx.restore();
  }
  function label(p, s, col = '#f5eee0', dx = 0, dy = 0, size = 64, italic = false) {
    letters.push([p, s, col, dx, dy, size, italic]);
  }
  function letter([p, s, col, dx, dy, size, italic]) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    ctx.scale(1 / px, -1 / px);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(8,20,14,.95)';
    ctx.shadowBlur = size * 0.2 * fit;
    ctx.fillStyle = col;
    const font = (f) => (ctx.font = (italic ? 'italic ' : '') + '500 ' + Math.round(size * f * 1.12) + 'px "Times New Roman",Times,serif');
    const put = (t, x, y) => {
      ctx.fillText(t, x, y);
      ctx.fillText(t, x, y);
    };
    const frac = s.match(/^(−?)(\S*)\/(\d\S*)$/);
    const low = s.includes('₀') ? '0' : '1',
      sub = s.split(low === '0' ? '₀' : '₁');
    if (frac) {
      // Fractions stand up, numerator over denominator, the way the textbook prints π/2.
      font(0.82);
      const w = Math.max(ctx.measureText(frac[2]).width, ctx.measureText(frac[3]).width) + 6;
      put(frac[2], 0, -size * 0.42);
      put(frac[3], 0, size * 0.42);
      // The minus sign belongs to the whole fraction, level with its bar.
      if (frac[1]) put('−', -w / 2 - size * 0.34, 0);
      ctx.fillRect(-w / 2, -1.5, w, 3);
    } else if (sub.length === 2) {
      font(1);
      const wb = ctx.measureText(sub[0]).width;
      ctx.textAlign = 'left';
      put(sub[0], -wb / 2 - size * 0.15, 0);
      font(0.62);
      put(low + sub[1], wb / 2 - size * 0.12, size * 0.28);
    } else {
      font(1);
      put(s, 0, 0);
    }
    ctx.restore();
  }
  return {
    ctx,
    clear,
    line,
    curve,
    arc,
    dot,
    burst,
    label,
    flush() {
      letters.forEach(letter);
      letters = [];
      tex.needsUpdate = true;
    },
  };
}


// A stroke of light: a bright core, a soft halo and a faint shade under it (the lines of 最短路径 and 喷泉).
// Every point has its own strength, so a line can fade at its ends and grow dim where it runs away from the reader.
function band(profile) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 4;
  const g = c.getContext('2d');
  for (let x = 0; x < 64; x++) {
    g.fillStyle = `rgba(255,255,255,${profile(Math.abs((x + 0.5) / 32 - 1)).toFixed(3)})`;
    g.fillRect(x, 0, 1, 4);
  }
  return new T.CanvasTexture(c);
}
export function makeStroke(parent, color, w, { glow = 0.6, shade = 0.3, order = 10, keel = 0 } = {}) {
  const N = 260,
    core = band((d) => (d < 0.55 ? 1 : Math.max(0, 1 - (d - 0.55) / 0.45))),
    soft = band((d) => Math.exp(-((d / 0.42) ** 2)) * (1 - d));
  const layer = (map, col, o, blending, ord, wide, z) => {
    const geo = new T.BufferGeometry(),
      idx = [];
    for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 6), 3));
    geo.setAttribute('color', new T.BufferAttribute(new Float32Array((N + 1) * 8), 4));
    geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(Array.from({ length: N + 1 }, () => [0, 0.5, 1, 0.5]).flat()), 2));
    geo.setIndex(idx);
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: col, map, opacity: o, transparent: true, vertexColors: true, depthWrite: false, blending, side: T.DoubleSide, toneMapped: false }));
    m.frustumCulled = m.visible = false;
    m.raycast = () => {};
    m.renderOrder = ord;
    parent.add(m);
    return { m, geo, wide, z };
  };
  // `keel`: a thin dark edge, for a line that has to stand on a light ground.
  const layers = [...(keel ? [layer(core, 0x33210f, keel, T.NormalBlending, order + 1, 1.75, -0.005)] : []), layer(soft, 0x06120c, shade, T.NormalBlending, order, 3.6, -0.02), layer(soft, color, glow, T.AdditiveBlending, order + 1, 6.5, 0), layer(core, color, 1, T.NormalBlending, order + 2, 1, 0.01), layer(core, 0xfffdf0, 0.85, T.NormalBlending, order + 3, 0.34, 0.015)];
  return {
    mesh: layers[layers.length - 2].m,
    // f(u) → [x, y, z]; look(u) → strength 0…1
    set(f, a, b, look = () => 1) {
      const on = b - a > 1e-3;
      for (const l of layers) l.m.visible = on;
      if (!on) return;
      for (let i = 0; i <= N; i++) {
        const u = a + ((b - a) * i) / N,
          p = f(u),
          q = f(u + 2e-3),
          r = f(u - 2e-3),
          dx = q[0] - r[0],
          dy = q[1] - r[1],
          d = Math.hypot(dx, dy) || 1,
          k = look(u);
        for (const l of layers) {
          const h = (w * l.wide * (0.55 + 0.45 * k)) / 2,
            pos = l.geo.attributes.position,
            col = l.geo.attributes.color;
          pos.setXYZ(2 * i, p[0] - (dy / d) * h, p[1] + (dx / d) * h, p[2] + l.z);
          pos.setXYZ(2 * i + 1, p[0] + (dy / d) * h, p[1] - (dx / d) * h, p[2] + l.z);
          col.setXYZW(2 * i, 1, 1, 1, k);
          col.setXYZW(2 * i + 1, 1, 1, 1, k);
        }
      }
      for (const l of layers) l.geo.attributes.position.needsUpdate = l.geo.attributes.color.needsUpdate = true;
    },
    hide() {
      for (const l of layers) l.m.visible = false;
    },
  };
}

// A point of light lying on a line.
export function makeSpark(parent, r, color, order = 26) {
  const map = canvasMap(128, 128, (g, w) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    [
      [0, 'rgba(255,255,255,1)'],
      [0.2, 'rgba(255,255,255,1)'],
      [0.27, 'rgba(255,255,255,.4)'],
      [0.55, 'rgba(255,255,255,.12)'],
      [1, 'rgba(255,255,255,0)'],
    ].forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
  });
  const m = new T.Mesh(new T.PlaneGeometry(r * 8, r * 8), new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, toneMapped: false }));
  m.renderOrder = order;
  m.visible = false;
  m.raycast = () => {};
  parent.add(m);
  return m;
}
