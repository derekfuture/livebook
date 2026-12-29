// The foil edges and corner inlays on the intact pane are the actual picking surfaces.
import * as T from 'three';
import { canvasMap } from './archBench.js';
import { samples, vertices, ends, direction, distance } from './quandengStudies.js';

const source = vertices.map(([x, y]) => [-x, y]);
const centre = [0, 1].map(k => source.reduce((s, p) => s + p[k] / 3, 0));
const metal = color => new T.MeshStandardMaterial({ color, roughness: 0.47, metalness: 0.32, side: T.DoubleSide });
function part(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function inscription(card, selected) {
  return canvasMap(320, 146, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    const colors = selected ? ['#ffe6a3', '#e0b364', '#b98948'] : ['#ccac79', '#ad8858', '#97744e'];
    colors.forEach((c, i) => bg.addColorStop(i / 2, c));
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#85613a'; g.lineWidth = 3; g.strokeRect(7, 7, w - 14, h - 14);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#382e27';
    if (selected && innerWidth < 760) {
      // One large row, readable at a phone's size.
      let size = 92;
      do g.font = '600 ' + --size + 'px Georgia,serif';
      while (g.measureText(card.name + card.value).width > w - 26);
      g.fillText(card.name + card.value, w / 2, h * 0.52);
      return;
    }
    g.font = 'italic 600 ' + (selected ? 67 : 78) + 'px Georgia,serif';
    g.fillText(card.name, w / 2, selected ? h * 0.34 : h * 0.51);
    if (selected) {
      g.font = '600 51px Georgia,serif';
      g.fillText(card.value, w / 2, h * 0.77);
    }
  });
}
export function sampleRack(face) {
  const rail = metal(0x77573a);
  part(face, new T.BoxGeometry(2.98, 0.043, 0.03), rail, 0, -0.946, 0.042);
  const rack = samples.map((card, j) => {
    const color = card.side ? 0xa17b4c : 0x549598;
    const enamel = metal(color);
    let pick;
    if (card.side) {
      const [a, b] = ends(card.i).map(i => source[i]);
      const d = distance(a, b), phi = direction(a, b);
      // The inlay sits just inside the intact pane: its AC edge is shared with the gap.
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = centre;
      const side = Math.sign((c[0] - mid[0]) * -Math.sin(phi) + (c[1] - mid[1]) * Math.cos(phi));
      pick = part(face, new T.BoxGeometry(d - 0.15, 0.046, 0.014), enamel,
        mid[0] - side * 0.035 * Math.sin(phi), mid[1] + side * 0.035 * Math.cos(phi), 0.047);
      pick.rotation.z = phi;
      part(pick, new T.BoxGeometry(d - 0.16, 0.009, 0.004), metal(0xf6dfad), 0, 0, 0.009);
    } else {
      const o = source[card.i], [p, q] = ends(card.i).map(i => direction(o, source[i]));
      const sweep = Math.atan2(Math.sin(q - p), Math.cos(q - p));
      const s = new T.Shape();
      s.moveTo(0, 0);
      const radius = card.i === 0 ? 0.18 : 0.26;
      s.lineTo(radius * Math.cos(p), radius * Math.sin(p));
      s.absarc(0, 0, radius, p, p + sweep, sweep < 0);
      s.closePath();
      pick = part(face, new T.ShapeGeometry(s), enamel, ...o, 0.061);
      part(pick, new T.RingGeometry(radius - 0.012, radius, 32, 1, Math.min(p, p + sweep), Math.abs(sweep)),
        metal(0xbde6dd), 0, 0, 0.002);
    }
    const x = (j - 2.5) * 0.484;
    part(face, new T.CylinderGeometry(0.009, 0.009, 0.13, 8), rail, x, -0.998, 0.081);
    const tag = new T.Group();
    face.add(tag);
    const w = 0.444, h = 0.203, bevel = 0.027;
    const shape = new T.Shape([[-w/2+bevel,h/2],[w/2-bevel,h/2],[w/2,h/2-bevel],
      [w/2,-h/2+bevel],[w/2-bevel,-h/2],[-w/2+bevel,-h/2],[-w/2,-h/2+bevel],[-w/2,h/2-bevel]]
      .map(p => new T.Vector2(...p)));
    part(tag, new T.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false }), rail, 0, 0, 0);
    const surface = new T.ShapeGeometry(shape);
    const pos = surface.attributes.position;
    for (let i = 0; i < pos.count; i++) surface.attributes.uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    const maps = [inscription(card, false), inscription(card, true)];
    const front = part(tag, surface, new T.MeshBasicMaterial({ map: maps[0] }), 0, 0, 0.018);
    // shown: the inlay can be picked even when it is not lit (the student's own choice).
    const home = (selected, highlighted, shown = highlighted) => {
      tag.visible = selected;
      tag.position.set(x, -1.075 + (selected ? 0.135 : 0), 0.095);
      tag.rotation.z = selected ? (j % 2 ? -0.032 : 0.032) : 0;
      front.material.map = maps[+selected];
      enamel.color.setHex(highlighted ? 0xffda76 : color);
      pick.visible = shown;
    };
    home(false);
    return { card, pick, tag, home, dispose: () => maps.forEach(m => m.dispose()) };
  });
  return { rack, dispose() { rack.forEach(r => r.dispose()); } };
}
