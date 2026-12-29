// A blue-and-green landscape on old silk, painted by program in the manner of Song court handscrolls:
// azurite crowns, malachite shoulders, ochre feet melting into mist, ink contours with a gold thread inside.
// One long picture; every leaf of the folding screen shows its own stretch of it.
const TAU = Math.PI * 2;
function rand(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function noise1(seed) {
  const r = rand(seed),
    v = Array.from({ length: 512 }, () => r() * 2 - 1);
  const one = (x) => {
    const i = Math.floor(x),
      f = x - i,
      k = f * f * (3 - 2 * f);
    return v[((i % 512) + 512) % 512] * (1 - k) + v[(((i + 1) % 512) + 512) % 512] * k;
  };
  return (x) => one(x) * 0.6 + one(x * 2.13 + 9) * 0.28 + one(x * 4.4 + 31) * 0.16;
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const AZURE = [24, 84, 148],
  DEEP = [16, 52, 104],
  SKY = [66, 138, 178],
  MALA = [44, 142, 112],
  JADE = [96, 170, 130],
  OCHRE = [176, 118, 62],
  SILK = [206, 178, 128],
  INK = [32, 34, 40],
  GOLD = [240, 204, 112];

export function silkGround(g, w, h, seed = 5) {
  const r = rand(seed);
  const a = g.createLinearGradient(0, 0, 0, h);
  a.addColorStop(0, '#c3a570');
  a.addColorStop(0.45, '#d3b782');
  a.addColorStop(1, '#c6a873');
  g.fillStyle = a;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w / 12; i++) {
    const x = r() * w,
      y = r() * h,
      q = 40 + r() * 190,
      b = g.createRadialGradient(x, y, 0, x, y, q);
    const c = r() > 0.5 ? '150,112,62' : '236,214,164';
    b.addColorStop(0, `rgba(${c},.10)`);
    b.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = b;
    g.fillRect(x - q, y - q, 2 * q, 2 * q);
  }
}
// The weave: fine warp and weft over everything.
export function weave(g, w, h, seed = 9) {
  const r = rand(seed);
  for (let x = 0; x < w; x += 2) {
    g.fillStyle = r() > 0.5 ? `rgba(255,240,206,${r() * 0.055})` : `rgba(70,46,18,${r() * 0.06})`;
    g.fillRect(x, 0, 1, h);
  }
  for (let y = 0; y < h; y += 2) {
    g.fillStyle = r() > 0.5 ? `rgba(255,240,206,${r() * 0.05})` : `rgba(70,46,18,${r() * 0.055})`;
    g.fillRect(0, y, w, 1);
  }
}

export function paintScroll(g, w, h) {
  const r = rand(77);
  silkGround(g, w, h);
  const U = h / 960; // everything below is written for a picture 960 high
  const mist = (x, y, rx, ry, a) => {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const b = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    b.addColorStop(0, css([222, 200, 152], a));
    b.addColorStop(0.5, css([222, 200, 152], a * 0.62));
    b.addColorStop(1, css([222, 200, 152], 0));
    g.fillStyle = b;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };

  // A pale vermilion sun, high on the left third.
  {
    const x = w * 0.305,
      y = 150 * U,
      q = 50 * U;
    const b = g.createRadialGradient(x, y, q * 0.7, x, y, q * 2.6);
    b.addColorStop(0, 'rgba(250,206,140,.5)');
    b.addColorStop(1, 'rgba(250,206,140,0)');
    g.fillStyle = b;
    g.fillRect(x - 3 * q, y - 3 * q, 6 * q, 6 * q);
    g.fillStyle = 'rgba(196,62,34,.92)';
    g.beginPath();
    g.arc(x, y, q, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(248,212,130,.8)';
    g.lineWidth = 2 * U;
    g.stroke();
  }

  // ---- Far ranges: flat washes, each a little nearer and darker ----
  for (let k = 0; k < 4; k++) {
    const n = noise1(101 + k * 7),
      y0 = (400 + k * 46) * U,
      amp = (150 - k * 12) * U,
      f = (0.0034 + k * 0.0006) / U;
    const top = (x) => y0 - amp * Math.pow(Math.max(0, 0.5 + 0.62 * n(x * f + k * 40)), 1.35);
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, top(x) + n(x * f * 9 + 70) * 5 * U);
    g.lineTo(w, h);
    g.closePath();
    const c = mix([122, 160, 160], SKY, k * 0.16),
      a = g.createLinearGradient(0, y0 - amp, 0, y0 + 80 * U);
    a.addColorStop(0, css(c, 0.42 + k * 0.08));
    a.addColorStop(1, css(c, 0));
    g.fillStyle = a;
    g.fill();
  }

  // ---- Water: a pale green wash with netted ripples ----
  const shore = 700 * U;
  {
    const a = g.createLinearGradient(0, shore - 90 * U, 0, h);
    a.addColorStop(0, css([126, 168, 148], 0));
    a.addColorStop(0.4, css([112, 160, 146], 0.34));
    a.addColorStop(1, css([70, 128, 128], 0.6));
    g.fillStyle = a;
    g.fillRect(0, shore - 90 * U, w, h - shore + 90 * U);
    for (let y = shore - 20 * U, j = 0; y < h; j++) {
      const d = (y - shore + 40 * U) / (h - shore),
        gap = (7 + d * 13) * U,
        l = (26 + d * 44) * U;
      g.strokeStyle = css([40, 84, 86], 0.16 + d * 0.16);
      g.lineWidth = (0.8 + d * 0.7) * U;
      g.beginPath();
      for (let x = -l + (j % 2) * l * 0.5; x < w + l; x += l) {
        g.moveTo(x, y);
        g.quadraticCurveTo(x + l * 0.25, y - gap * 0.62, x + l * 0.5, y);
        g.quadraticCurveTo(x + l * 0.75, y + gap * 0.42, x + l, y);
      }
      g.stroke();
      y += gap;
    }
  }

  // ---- One rock: a rounded crown running down to its feet ----
  function rock(cx, top, base, half, seed, { hue = 0.5, dim = 0, foot = 1 } = {}) {
    const n = noise1(seed),
      q = rand(seed + 3),
      H = base - top,
      lean = (q() - 0.5) * half * 0.6,
      sharp = 1.35 + q() * 0.75;
    // Outline from the left foot over the crown to the right foot.
    const pts = [];
    const N = 64;
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1,
        e = 1 - Math.pow(Math.abs(u), sharp),
        s = Math.pow(Math.max(0, e), 0.92);
      const bump = n(u * 3.2 + 5) * 0.12 * H * s + n(u * 9 + 50) * 0.026 * H * s;
      pts.push([cx + u * half + lean * s, base - H * s - bump]);
    }
    const path = () => {
      g.beginPath();
      g.moveTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) {
        const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
        g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
      }
      g.lineTo(...pts[N]);
    };
    g.save();
    path();
    g.closePath();
    const crown = mix(mix(MALA, AZURE, hue), SILK, dim),
      mid = mix(mix(JADE, MALA, hue * 0.8), SILK, dim),
      low = mix(OCHRE, SILK, 0.3 + dim * 0.5);
    const a = g.createLinearGradient(0, top - 0.06 * H, 0, base);
    a.addColorStop(0, css(mix(crown, DEEP, 0.3 * (1 - dim))));
    a.addColorStop(0.2, css(crown));
    a.addColorStop(0.52, css(mid));
    a.addColorStop(0.78, css(low, 0.96));
    a.addColorStop(1, css(mix(low, SILK, 0.6), foot ? 0 : 1));
    g.fillStyle = a;
    g.fill();
    g.clip();
    // Pigment lies thicker on one shoulder.
    const b = g.createLinearGradient(cx - half, 0, cx + half, 0);
    b.addColorStop(0, css([255, 244, 206], 0.2 * (1 - dim)));
    b.addColorStop(0.45, css([255, 244, 206], 0));
    b.addColorStop(1, css([8, 28, 60], 0.3 * (1 - dim)));
    g.fillStyle = b;
    g.fillRect(cx - half * 1.4, top - H * 0.2, half * 2.8, H * 1.3);
    // Hemp-fibre strokes: from the ridge down the slope, fanning outwards.
    const M = Math.round(12 + half / (7 * U));
    for (let i = 0; i < M; i++) {
      const u = -0.86 + (1.72 * (i + q())) / M,
        p = pts[Math.round(((u + 1) / 2) * N)],
        l = H * (0.18 + q() * 0.4) * (1 - 0.35 * Math.abs(u));
      const dx = u * half * 0.3 * (0.4 + q());
      g.strokeStyle = q() > 0.3 ? css(DEEP, (0.3 - 0.2 * dim) * (0.5 + q() * 0.6)) : css([250, 226, 160], (0.34 - 0.2 * dim) * (0.5 + q() * 0.5));
      g.lineWidth = (0.8 + q() * 1.5) * U;
      g.beginPath();
      g.moveTo(p[0], p[1] + 4 * U);
      g.bezierCurveTo(p[0] + dx * 0.2, p[1] + l * 0.35, p[0] + dx * 0.7, p[1] + l * 0.6, p[0] + dx, p[1] + l);
      g.stroke();
    }
    g.restore();
    const fade = (c, a) => {
      const f = g.createLinearGradient(0, base - H * 0.42, 0, base - H * 0.04);
      f.addColorStop(0, css(c, a));
      f.addColorStop(1, css(c, foot ? 0 : a * 0.5));
      return f;
    };
    path();
    g.strokeStyle = fade(INK, 0.72 - dim * 0.45);
    g.lineWidth = 2.3 * U;
    g.stroke();
    g.save();
    g.translate(0, 3.6 * U);
    path();
    g.strokeStyle = fade(GOLD, 0.8 - dim * 0.55);
    g.lineWidth = 1.5 * U;
    g.stroke();
    g.restore();
    // Moss dots along the ridge.
    for (let i = 0; i < N; i++)
      if (q() < 0.4 && pts[i][1] < base - H * 0.3) {
        const p = pts[i];
        g.fillStyle = css(q() > 0.4 ? [18, 56, 48] : [20, 40, 74], 0.75 - dim * 0.5);
        g.beginPath();
        g.ellipse(p[0] + (q() - 0.5) * 6 * U, p[1] - 1 * U, (1.6 + q() * 2) * U, (1.8 + q() * 3) * U, 0, 0, TAU);
        g.fill();
      }
    return pts;
  }
  // ---- One mountain: a stack of rocks from the summit forward and down ----
  function mountain(cx, top, base, half, seed, { hue = 0.6, dim = 0, tiers = 5 } = {}) {
    const q = rand(seed),
      H = base - top;
    rock(cx, top, base, half * 0.56, seed + 1, { hue: hue + 0.25, dim });
    for (let t = 1; t < tiers; t++) {
      const k = t / tiers,
        n = 1 + t,
        w0 = half * (0.3 + 0.7 * k);
      const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
      for (const i of order) {
        const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1,
          x = cx + u * w0 * 0.78 + (q() - 0.5) * half * 0.16,
          y = top + H * (k * 0.86 + 0.1 * Math.abs(u) * (1 - k) + (q() - 0.5) * 0.07);
        rock(x, y, base + 12 * U * t, half * (0.29 + 0.2 * q() + 0.06 * k), seed + t * 13 + i * 5, { hue: hue * (1 - 0.55 * k) + 0.32 * (q() - 0.3), dim });
      }
    }
  }
  // ---- Trees, houses, a bridge, boats ----
  function pine(x, y, s, seed) {
    const q = rand(seed),
      bend = (q() - 0.5) * 0.5;
    g.strokeStyle = css([66, 38, 24], 0.95);
    g.lineCap = 'round';
    g.lineWidth = 0.07 * s;
    const tip = [x + bend * s, y - s];
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x - bend * s * 0.5, y - s * 0.5, ...tip);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const k = 0.42 + i * 0.12,
        side = i % 2 ? 1 : -1,
        l = s * (0.42 - 0.05 * i);
      const bx = x + bend * s * k * k,
        by = y - s * k,
        ex = bx + side * l,
        ey = by - s * 0.05;
      g.lineWidth = 0.028 * s;
      g.beginPath();
      g.moveTo(bx, by);
      g.quadraticCurveTo(bx + side * l * 0.5, by - s * 0.09, ex, ey);
      g.stroke();
      for (let j = 0; j < 3; j++) {
        const px = bx + side * l * (0.45 + j * 0.3),
          py = by - s * (0.06 + 0.03 * j) + (q() - 0.5) * 0.04 * s,
          rx = s * (0.16 - 0.02 * j),
          ry = rx * 0.42;
        g.fillStyle = css(mix([20, 74, 62], [36, 112, 84], q()), 0.95);
        g.beginPath();
        g.ellipse(px, py, rx, ry, 0, 0, TAU);
        g.fill();
        g.strokeStyle = css([146, 196, 130], 0.55);
        g.lineWidth = Math.max(0.7 * U, 0.009 * s);
        g.beginPath();
        for (let a = 0; a < 9; a++) {
          const u = Math.PI + (a / 8) * Math.PI;
          g.moveTo(px, py + ry * 0.4);
          g.lineTo(px + Math.cos(u) * rx * 0.86, py + Math.sin(u) * ry * 0.86);
        }
        g.stroke();
        g.strokeStyle = css([66, 38, 24], 0.95);
      }
    }
  }
  function hall(x, y, s, tiers = 1) {
    for (let t = 0; t < tiers; t++) {
      const k = 1 - t * 0.22,
        yy = y - t * s * 0.62;
      g.fillStyle = '#e9d9ae';
      g.fillRect(x - s * 0.5 * k, yy - s * 0.34, s * k, s * 0.34);
      g.fillStyle = '#a83420';
      for (let i = 0; i < 5; i++) g.fillRect(x - s * 0.5 * k + (i / 4) * s * k - s * 0.025, yy - s * 0.36, s * 0.05, s * 0.36);
      g.fillStyle = '#2c4a66';
      g.beginPath();
      g.moveTo(x - s * 0.76 * k, yy - s * 0.35);
      g.quadraticCurveTo(x - s * 0.42 * k, yy - s * 0.4, x - s * 0.3 * k, yy - s * 0.64);
      g.lineTo(x + s * 0.3 * k, yy - s * 0.64);
      g.quadraticCurveTo(x + s * 0.42 * k, yy - s * 0.4, x + s * 0.76 * k, yy - s * 0.35);
      g.closePath();
      g.fill();
      g.strokeStyle = css(GOLD, 0.95);
      g.lineWidth = Math.max(1, s * 0.03);
      g.stroke();
    }
  }
  function boat(x, y, s, sail) {
    g.fillStyle = '#5a321c';
    g.beginPath();
    g.moveTo(x - s, y - s * 0.12);
    g.quadraticCurveTo(x, y + s * 0.34, x + s, y - s * 0.16);
    g.quadraticCurveTo(x, y + s * 0.06, x - s, y - s * 0.12);
    g.fill();
    if (sail) {
      g.fillStyle = 'rgba(244,228,184,.95)';
      g.beginPath();
      g.moveTo(x - s * 0.08, y - s * 1.7);
      g.lineTo(x + s * 0.62, y - s * 1.5);
      g.lineTo(x + s * 0.55, y - s * 0.12);
      g.lineTo(x - s * 0.08, y - s * 0.08);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(90,60,30,.8)';
      g.lineWidth = Math.max(0.8, s * 0.035);
      for (let i = 0; i <= 5; i++) {
        g.beginPath();
        g.moveTo(x - s * 0.08, y - s * (1.7 - i * 0.32));
        g.lineTo(x + s * 0.6, y - s * (1.5 - i * 0.275));
        g.stroke();
      }
    } else {
      g.fillStyle = '#8a6a3c';
      g.beginPath();
      g.ellipse(x, y - s * 0.12, s * 0.42, s * 0.3, 0, Math.PI, TAU);
      g.fill();
    }
  }
  function geese(x, y, s) {
    g.strokeStyle = css(INK, 0.7);
    g.lineWidth = 1.8 * U;
    for (let i = 0; i < 7; i++) {
      const px = x + i * s,
        py = y + Math.abs(i - 2) * s * 0.42;
      g.beginPath();
      g.moveTo(px - 8 * U, py - 3 * U);
      g.quadraticCurveTo(px - 3 * U, py - 5 * U, px, py);
      g.quadraticCurveTo(px + 4 * U, py - 6 * U, px + 9 * U, py - 5 * U);
      g.stroke();
    }
  }

  // ---- The composition, right to left as a handscroll is read: a great range on the right,
  // open water in the middle, a second range answering it, islands at the far left. ----
  const X = (k) => k * w;
  const back = [
    [0.93, 250, 690, 0.075, 0.42],
    [0.7, 300, 690, 0.07, 0.5],
    [0.5, 380, 680, 0.055, 0.56],
    [0.24, 290, 680, 0.066, 0.48],
    [0.05, 350, 690, 0.06, 0.5],
  ];
  back.forEach(([x, t, b, hw, dim], i) => mountain(X(x), t * U, b * U, X(hw), 300 + i * 31, { hue: 0.75, dim, tiers: 4 }));
  for (let i = 0; i < 16; i++) mist(X(r()), (600 + r() * 70) * U, (190 + r() * 260) * U, (30 + r() * 34) * U, 0.6);
  geese(X(0.42), 250 * U, 25 * U);

  mountain(X(0.835), 96 * U, 740 * U, X(0.105), 611, { hue: 0.82, tiers: 6 });
  mountain(X(0.99), 250 * U, 760 * U, X(0.07), 642, { hue: 0.55, tiers: 5 });
  mountain(X(0.715), 330 * U, 745 * U, X(0.062), 677, { hue: 0.5, tiers: 4 });
  mountain(X(0.165), 170 * U, 740 * U, X(0.095), 811, { hue: 0.78, tiers: 6 });
  mountain(X(0.035), 360 * U, 750 * U, X(0.062), 853, { hue: 0.5, tiers: 4 });
  mountain(X(0.285), 420 * U, 745 * U, X(0.052), 871, { hue: 0.45, tiers: 4 });
  // A waterfall on the great range.
  {
    const x = X(0.7935);
    g.strokeStyle = 'rgba(246,240,216,.92)';
    for (let i = 0; i < 7; i++) {
      g.lineWidth = (1.2 + r() * 1.8) * U;
      const o = (i - 3) * 2.8 * U;
      g.beginPath();
      g.moveTo(x + o * 0.5, 410 * U);
      g.bezierCurveTo(x + o, 470 * U, x + o * 1.2 - 6 * U, 520 * U, x + o * 1.7 - 5 * U, 612 * U);
      g.stroke();
    }
  }
  for (let i = 0; i < 20; i++) {
    const k = i / 20;
    if (k > 0.33 && k < 0.6 && i % 2) continue;
    mist(X(k + r() * 0.05), (712 + r() * 44) * U, (150 + r() * 230) * U, (24 + r() * 26) * U, 0.78);
  }
  // Near banks, their houses and pines.
  const ground = [];
  const settle = (pts) => {
    for (let i = 1; i < pts.length; i++)
      for (let x = Math.ceil(pts[i - 1][0]); x <= pts[i][0]; x++) {
        const y = pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * (x - pts[i - 1][0])) / (pts[i][0] - pts[i - 1][0] || 1);
        ground[x] = ground[x] === undefined ? y : Math.min(ground[x], y);
      }
  };
  const on = (x) => ground[Math.round(Math.max(0, Math.min(w - 1, x)))] || h;
  const bank = (x, t, b, hw, seed, hue) => {
    const n = 5,
      q = rand(seed);
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * 2 - 1;
      settle(rock(X(x) + u * X(hw) * 0.8, (t + Math.abs(u) * (b - t) * 0.42 + q() * 22) * U, b * U, X(hw) * (0.34 + q() * 0.12), seed + i * 3, { hue: hue * (0.5 + 0.7 * q()), foot: 0 }));
    }
  };
  const house = (k, s, t) => hall(X(k), on(X(k)) + 9 * U, s * U, t);
  const wood = (k, n, spread, s, seed) => {
    const q = rand(seed);
    for (let i = 0; i < n; i++) {
      const x = X(k) + ((i + 0.5) / n - 0.5 + (q() - 0.5) * 0.2) * spread * U;
      pine(x, on(x) + 9 * U, s * (0.75 + 0.5 * q()) * U, seed + i * 11);
    }
  };
  bank(0.9, 752, 905, 0.09, 1201, 0.4);
  bank(0.63, 796, 880, 0.052, 1251, 0.3);
  bank(0.09, 756, 910, 0.09, 1301, 0.4);
  bank(0.37, 812, 884, 0.04, 1361, 0.3);
  house(0.893, 62, 2);
  house(0.94, 46);
  house(0.63, 44);
  house(0.112, 58, 2);
  house(0.372, 34);
  wood(0.965, 4, 170, 104, 21);
  wood(0.846, 4, 130, 94, 33);
  wood(0.604, 2, 60, 74, 47);
  wood(0.657, 3, 90, 70, 53);
  wood(0.052, 4, 190, 104, 61);
  wood(0.155, 3, 100, 86, 71);
  wood(0.39, 2, 50, 56, 77);
  ground.length = 0;
  bank(0.765, 850, 975, 0.062, 1401, 0.55);
  bank(0.225, 852, 975, 0.062, 1451, 0.5);
  wood(0.765, 4, 220, 116, 83);
  wood(0.222, 4, 220, 112, 91);
  // The long bridge over the narrows.
  {
    const x0 = X(0.283),
      x1 = X(0.338),
      y = 868 * U;
    g.strokeStyle = '#7a3a22';
    g.lineWidth = 5 * U;
    g.beginPath();
    g.moveTo(x0, y);
    g.quadraticCurveTo((x0 + x1) / 2, y - 34 * U, x1, y);
    g.stroke();
    g.lineWidth = 2.4 * U;
    for (let i = 0; i <= 8; i++) {
      const k = i / 8,
        x = x0 + (x1 - x0) * k,
        d = 4 * k * (1 - k) * 17 * U;
      g.beginPath();
      g.moveTo(x, y - d - 13 * U);
      g.lineTo(x, y + 16 * U);
      g.stroke();
    }
  }
  boat(X(0.47), 800 * U, 40 * U, true);
  boat(X(0.525), 762 * U, 26 * U, true);
  boat(X(0.43), 868 * U, 34 * U, false);
  boat(X(0.56), 900 * U, 36 * U, false);
  boat(X(0.405), 756 * U, 20 * U, true);
  weave(g, w, h);
}
