import * as T from 'three';
import { vertices, ends, direction, polar } from './quandengStudies.js';

export const gold = '#ffc83d',
  blue = '#58c4dd',
  jade = '#5cd0b3',
  red = '#fc6255',
  white = '#f5eee0';
export const lerpPoint = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export function makeInk(face) {
  const c = document.createElement('canvas');
  c.width = 1440;
  c.height = 1080;
  const ctx = c.getContext('2d'),
    scale = 400;
  let reveal = 1;
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  const m = new T.Mesh(
    new T.PlaneGeometry(3.6, 2.7),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
  );
  m.userData.noFrame = true;
  m.position.z = 0.124;
  face.add(m);
  function clear() {
    letters = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(scale, 0, 0, -scale, c.width / 2, c.height / 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  function stroke(path, col, dashed = false, weight = 0.021) {
    ctx.save();
    ctx.setLineDash(dashed ? [0.037, 0.031] : []);
    ctx.strokeStyle = 'rgba(7,18,23,.76)';
    ctx.lineWidth = weight + 0.016;
    ctx.stroke(path);
    ctx.shadowBlur = dashed ? 0 : 7;
    ctx.shadowColor = col;
    ctx.strokeStyle = col;
    ctx.lineWidth = weight;
    ctx.stroke(path);
    if (!dashed) {
      ctx.shadowBlur = 0;
      ctx.lineWidth = weight * 0.35;
      ctx.strokeStyle = '#fffbea';
      ctx.stroke(path);
    }
    ctx.restore();
  }
  function line(p, q, col = gold, dash = false, weight) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...(reveal < 1 ? lerpPoint(p, q, reveal) : q));
    stroke(path, col, dash, weight);
  }
  function arc(p, r, lo, hi, col = blue, dash = false) {
    const path = new Path2D();
    path.arc(...p, r, lo, lo + (hi - lo) * reveal, hi < lo);
    stroke(path, col, dash, 0.016);
  }
  // Letters wait until the end of the frame, so no flare or helper arc ever covers them.
  let letters = [];
  function label(...args) {
    letters.push(args);
  }
  function letter(p, s, col = white, dx = 0, dy = 0) {
    ctx.save();
    ctx.translate(p[0] + dx, p[1] + dy);
    ctx.scale(1, -1);
    // Draw type in pixel space so small fractional CSS font sizes are never rounded to zero.
    ctx.scale(1 / scale, 1 / scale);
    ctx.font = 'italic 600 ' + (innerWidth < 760 ? 50 : 35) + 'px Georgia,serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#263138';
    ctx.strokeText(s, 0, 0);
    ctx.fillStyle = col;
    ctx.fillText(s, 0, 0);
    ctx.restore();
  }
  function dot(p, col = gold, r = 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(...p, r, 0, 2 * Math.PI);
    ctx.shadowColor = col;
    ctx.shadowBlur = 7;
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  function wash(a, b, c, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function tri(a, b, c, col = gold, dash = false, weight) {
    line(a, b, col, dash, weight);
    line(b, c, col, dash, weight);
    line(c, a, col, dash, weight);
  }
  // A short flare anchored to a real vertex or ray/circle intersection.
  function burst(p, t, col = gold, size = 1) {
    if (t < 0 || t >= 1) return;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    const e = 1 - (1 - t) ** 2, r = size * (0.046 + 0.16 * e);
    const rays = new Path2D();
    for (let i = 0; i < 10; i++) {
      const phi = i * Math.PI / 5 + 0.18;
      rays.moveTo(...polar(p, r, phi));
      rays.lineTo(...polar(p, r + size * (0.075 - 0.045 * t), phi));
    }
    stroke(rays, col, false, 0.012 * size);
    const ring = new Path2D();
    ring.arc(...p, r * 0.73, 0, 2 * Math.PI);
    stroke(ring, col, false, 0.009 * size);
    dot(p, white, size * (0.049 - 0.026 * t));
    ctx.restore();
  }
  function seat(ms, full) {
    if (ms < 0 || ms >= 920) return;
    if (!full) {
      if (ms < 340) burst(vertices[2],ms/340,jade,.46);
      return;
    }
    ctx.save();
    const fade = 1 - ms / 920;
    ctx.globalAlpha = fade * (full ? 1 : 0.55);
    wash(...vertices, 'rgba(251,218,136,.24)');
    tri(...vertices, gold, false, 0.042);
    for (const p of vertices) burst(p, ms / 650, gold, full ? 0.92 : 0.60);
    ctx.restore();
  }
  return {
    reveal: (f) => {
      reveal = f;
    },
    clear,
    line,
    arc,
    label,
    dot,
    tri,
    wash,
    burst,
    seat,
    ctx,
    flush: () => {
      for (const args of letters) letter(...args);
      letters = [];
      tex.needsUpdate = true;
    },
  };
}


// A measured side is a dimension line just inside the intact pane. Its AC edge is also the
// gap's AC, so a mark on the edge itself would read as something already in the gap.
function mark(k, pts, card, open = false) {
  const [a, b] = ends(card.i).map(i => pts[i]);
  if (card.side) {
    const c = pts.reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]);
    let n = direction(a, b) + Math.PI / 2;
    const m = lerpPoint(a, b, 0.5);
    if (Math.cos(n - direction(m, c)) < 0) n += Math.PI;
    const p = polar(lerpPoint(a, b, 0.06), 0.035, n), q = polar(lerpPoint(a, b, 0.94), 0.035, n);
    k.line(p, q, open ? white : gold, open, 0.016);
    if (!open) for (const e of [p, q]) k.line(polar(e, -0.032, n), polar(e, 0.032, n), gold, false, 0.01);
  } else {
    const o = pts[card.i], phi = direction(o, a);
    const sweep = Math.atan2(Math.sin(direction(o, b) - phi), Math.cos(direction(o, b) - phi));
    k.arc(o, card.i === 0 ? 0.13 : 0.20, phi, phi + sweep, open ? white : blue, open);
  }
}
// cards: the measures taken (solid). open: measures still on offer (dashed). letters: vertex indices.
export function drawSource(k, cards, letters = [], open = []) {
  const pts = vertices.map(([x, y]) => [-x, y]);
  for (const c of open) if (!cards.includes(c)) mark(k, pts, c, true);
  for (const c of cards) mark(k, pts, c);
  const offsets = [[0.08, -0.09], [-0.07, -0.075], letters.length === 2 ? [-0.1, 0.02] : [-0.015, 0.10]];
  for (const i of letters) k.label(pts[i], 'ABC'[i], white, ...offsets[i]);
}

// Equal marks on all four panes at once: ticks on matching sides, arcs on matching angles.
// Shared edges are drawn once; the four right angles meet at the window centre.
function ticks(k, p, q, n, col) {
  const a = direction(p, q) + Math.PI / 2, mid = lerpPoint(p, q, 0.5);
  for (let i = 0; i < n; i++) {
    const c = polar(mid, (i - (n - 1) / 2) * 0.045, direction(p, q));
    k.line(polar(c, -0.055, a), polar(c, 0.055, a), col, false, 0.014);
  }
}
export function drawMarks(k, t, col = gold) {
  const [, [w], [, h]] = vertices;
  k.reveal(t);
  for (const s of [1, -1]) {
    ticks(k, [0, 0], [s * w, 0], 1, col);
    ticks(k, [0, 0], [0, s * h], 2, col);
  }
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const b = [sx * w, 0], c = [0, sy * h], r = 0.085;
    ticks(k, b, c, 3, col);
    k.line([sx * r, 0], [sx * r, sy * r], col, false, 0.012);
    k.line([sx * r, sy * r], [0, sy * r], col, false, 0.012);
    const towardA = direction(b, [0, 0]), towardC = direction(b, c);
    k.arc(b, 0.2, towardA, towardA + Math.atan2(Math.sin(towardC - towardA), Math.cos(towardC - towardA)), col);
    const downA = direction(c, [0, 0]), toB = direction(c, b);
    const turn = Math.atan2(Math.sin(toB - downA), Math.cos(toB - downA));
    for (const r2 of [0.17, 0.215]) k.arc(c, r2, downA, downA + turn, col);
  }
  k.reveal(1);
}
