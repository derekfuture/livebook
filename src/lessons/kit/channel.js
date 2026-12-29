// A stone-lined channel for the water-wheel pages: dark still water between two walls of dressed stone.
// The water is wide enough to lie behind everything that is drawn above it; nothing else is put up at the back.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap } from './archBench.js';

const rnd = (() => {
  let a = 20261225;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
// Rows of blocks, no two of one tone; a fine tooling on the face and a dark joint between them.
export function dressedStone(rows, wide, light) {
  const t = canvasMap(1024, 256, (g, w, h) => {
    g.fillStyle = `hsl(34,9%,${light - 15}%)`;
    g.fillRect(0, 0, w, h);
    const rh = h / rows;
    for (let k = 0; k < rows; k++) {
      const cuts = Array.from({ length: wide }, (_, i) => ((i + (k % 2) * 0.5 + (rnd() - 0.5) * 0.3) * w) / wide);
      cuts.push(cuts[0] + w);
      for (let i = 0; i < wide; i++) {
        const x = cuts[i] + 2,
          bw = cuts[i + 1] - cuts[i] - 4,
          y = k * rh + 2,
          bh = rh - 4,
          L = light - 4 + rnd() * 8,
          H = 32 + rnd() * 10;
        for (const o of [0, -w]) {
          const gr = g.createLinearGradient(0, y, 0, y + bh);
          gr.addColorStop(0, `hsl(${H},10%,${L + 5}%)`);
          gr.addColorStop(0.12, `hsl(${H},9%,${L}%)`);
          gr.addColorStop(1, `hsl(${H},9%,${L - 5}%)`);
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(x + o + 5, y);
          g.arcTo(x + o + bw, y, x + o + bw, y + bh, 5);
          g.arcTo(x + o + bw, y + bh, x + o, y + bh, 5);
          g.arcTo(x + o, y + bh, x + o, y, 5);
          g.arcTo(x + o, y, x + o + bw, y, 5);
          g.fill();
        }
        for (let n = 0; n < 70; n++) {
          const px = x + rnd() * bw,
            py = y + 3 + rnd() * (bh - 8);
          g.strokeStyle = rnd() < 0.5 ? 'rgba(255,250,238,.13)' : 'rgba(40,32,24,.12)';
          g.lineWidth = 1;
          for (const o of [0, -w]) {
            g.beginPath();
            g.moveTo(px + o, py);
            g.lineTo(px + o + 3, py + 4 + rnd() * 4);
            g.stroke();
          }
        }
      }
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
export function makeChannel(board, { x0, x1, front, near, far, back, ground, water, base }) {
  const mid = (x0 + x1) / 2;
  const quiet = (m, cast = true) => {
    m.raycast = () => {};
    m.receiveShadow = true;
    m.castShadow = cast;
    m.userData.qaSupport = true;
    board.add(m);
    return m;
  };
  const lit = (o) => new T.MeshStandardMaterial({ roughness: 0.9, ...o });
  const faceTex = dressedStone(2, 5, 40),
    topTex = dressedStone(1, 7, 66);
  const wall = (z0, z1, top, tex) => {
    const w = x1 - x0,
      h = top - base,
      geo = new RoundedBoxGeometry(w, h, z1 - z0, 3, 0.045),
      p = geo.attributes.position,
      n = geo.attributes.normal,
      uv = geo.attributes.uv;
    // The joints run on round the corners.
    for (let i = 0; i < p.count; i++) {
      const side = Math.abs(n.getX(i)) > 0.7;
      uv.setXY(i, (side ? p.getZ(i) : p.getX(i)) / 7.2, (p.getY(i) + h / 2) / h);
    }
    const m = new T.Mesh(geo, lit({ map: tex }));
    m.position.set(mid, base + h / 2, (z0 + z1) / 2);
    return quiet(m);
  };
  // Along each wall lies a course of pale coping stones.
  const coping = (z0, z1, top) => {
    const h = 0.16,
      geo = new RoundedBoxGeometry(x1 - x0 + 0.08, h, z1 - z0 + 0.08, 3, 0.045),
      p = geo.attributes.position,
      uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 7.2, 0.5 + (p.getZ(i) / (z1 - z0 + 0.1)) * 0.9);
    const m = new T.Mesh(geo, lit({ map: topTex, roughness: 0.8 }));
    m.position.set(mid, top - h / 2, (z0 + z1) / 2);
    return quiet(m);
  };
  wall(near + 0.03, front, ground - 0.08, faceTex);
  coping(near, front, ground);
  wall(back, far - 0.03, ground - 0.08, faceTex);
  coping(back, far, ground);
  const flow = canvasMap(512, 256, (g, w, h) => {
    g.fillStyle = '#2c6874';
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 150; k++) {
      const x = rnd() * w,
        y = rnd() * h,
        l = 24 + rnd() * 110;
      g.strokeStyle = `rgba(${rnd() < 0.6 ? '196,232,232' : '24,70,82'},${0.08 + rnd() * 0.2})`;
      g.lineWidth = 1 + rnd() * 2;
      for (const o of [0, -w]) {
        g.beginPath();
        g.moveTo(x + o, y);
        g.bezierCurveTo(x + o + l * 0.3, y - 3, x + o + l * 0.7, y + 3, x + o + l, y);
        g.stroke();
      }
    }
  });
  flow.wrapS = flow.wrapT = T.RepeatWrapping;
  flow.repeat.set((x1 - x0) / 6.5, (near - far) / 3);
  const top = new T.MeshPhysicalMaterial({ map: flow, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.1 }),
    side = lit({ color: 0x3c7380, roughness: 0.3 }),
    pond = new T.Mesh(new T.BoxGeometry(x1 - x0 - 0.06, water - base, near - far + 0.06), [side, side, top, side, side, side]);
  pond.position.set(mid, (water + base) / 2, (near + far) / 2);
  quiet(pond, false);
  // The same stone and the same water, for whatever is built in the channel.
  const block = faceTex.clone();
  block.repeat.set(0.45, 1);
  return { flow, surface: top, stone: lit({ map: block }) };
}
