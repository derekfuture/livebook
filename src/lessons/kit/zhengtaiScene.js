// The scene of 正态分布 (zhengtai): the salt-packing line of the textbook's example, on its own enamelled base. The
// hopper fills 400 g pouches; each one is weighed, rides the sorting belt to its error and drops into that slot, so
// the pile of bags is the histogram itself. Then ten thousand bags, narrower slots, and the bell curve on the pile.
// x is the error in grams, y is 频率/组距; every bag has the same area, 1/n.
import * as T from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { drawCaption } from './richText.js';

// The textbook's 100 errors, in printed order; everything after them is simulated by the same law.
const first = [
  -0.6, -1.4, -0.7, 3.3, -2.9, -5.2, 1.4, 0.1, 4.4, 0.9, -2.6, -3.4, -0.7, -3.2, -1.7, 2.9, 0.6, 1.7, 2.9, 1.2, 0.5,
  -3.7, 2.7, 1.1, -3.0, -2.6, -1.9, 1.7, 2.6, 0.4, 2.6, -2.0, -0.2, 1.8, -0.7, -1.3, -0.5, -1.3, 0.2, -2.1, 2.4, -1.5,
  -0.4, 3.8, -0.1, 1.5, 0.3, -1.8, 0.0, 2.5, 3.5, -4.2, -1.0, -0.2, 0.1, 0.9, 1.1, 2.2, 0.9, -0.6, -4.4, -1.1, 3.9,
  -1.0, -0.6, 1.7, 0.3, -2.4, -0.1, -1.7, -0.5, -0.8, 1.7, 1.4, 4.4, 1.2, -1.8, -3.1, -2.1, -1.6, 2.2, 0.3, 4.8, -0.8,
  -3.5, -2.7, 3.8, 1.4, -3.5, -0.9, -2.2, -0.7, -1.3, 1.5, -1.5, -2.2, 1.0, 1.3, 1.7, -0.9,
];
export const N = 10000;
export function observations() {
  const values = first.slice();
  let seed = 750400;
  const uniform = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) + 0.5) / 4294967296;
  while (values.length < N) {
    const radius = 2 * Math.sqrt(-2 * Math.log(uniform())),
      angle = 2 * Math.PI * uniform();
    values.push(radius * Math.cos(angle), radius * Math.sin(angle));
  }
  return values;
}
export const density = (x, mu, sigma) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
// P(μ − kσ ≤ X ≤ μ + kσ), by Simpson's rule.
export function within(k, n = 200) {
  const h = k / n;
  let s = density(0, 0, 1) + density(k, 0, 1);
  for (let j = 1; j < n; j++) s += (j % 2 ? 4 : 2) * density(j * h, 0, 1);
  return (2 * h * s) / 3;
}

export const U = 0.026,
  UX = 0.66, // scene units for 1 g
  UY = 17, // scene units for a density of 1
  R = 8, // the axis runs from −8 to 8
  H = 5.7, // inner height
  BINS = 64;
export const gold = '#ffc531',
  teal = '#0f8a7c',
  red = '#c8402f';
const INK = '#173f45';
const SANS = '"PingFang SC","Helvetica Neue",sans-serif';
const SERIF = '"Times New Roman","Songti SC","STSong",serif';
function canvasMap(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint?.(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function makeScene(parent) {
  const root = new T.Group();
  root.scale.setScalar(U);
  parent.add(root);
  const narrow = innerWidth < 760;
  // The base's top is at y = TOP. On a wide screen the machine stands beside the board; on a phone it stands on a deck
  // over the board, so that the board keeps the whole width.
  const TOP = 2.2,
    W = 2 * R * UX + 0.7,
    cx = narrow ? 0 : 2.62;
  const box = new T.Group(); // its origin is (0 g, 0) on the board's floor
  box.position.set(cx, TOP + 0.72, 0);
  root.add(box);
  const add = (geo, mat, x = 0, y = 0, z = 0, to = box) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };
  const hiddenPick = (w, h, x, y, z, to) => {
    const m = add(new T.BoxGeometry(w, h, 0.3), new T.MeshBasicMaterial({ visible: false }), x, y, z, to);
    m.userData.pick = true;
    return m;
  };
  const material = (color, metalness = 0, roughness = 0.55) => new T.MeshStandardMaterial({ color, metalness, roughness });
  const steel = material('#b2bfbe', 0.54, 0.32),
    lip = material('#dce2db', 0.46, 0.28),
    enamel = material('#244948', 0.24, 0.42),
    rubber = material('#263737', 0.14, 0.6),
    brass = material('#bd9859', 0.56, 0.36);
  const spun = material('#ffffff', 0.28, 0.35);
  spun.map = canvasMap(512, 256, (c, w, h) => {
    const sheen = c.createLinearGradient(0, 0, w, 0);
    [[0, '#778e90'], [0.16, '#d1dad7'], [0.29, '#859998'], [0.43, '#f7f3e1'], [0.51, '#9daead'], [0.7, '#556f71'], [0.85, '#e2e8df'], [1, '#778e90']].forEach((q) => sheen.addColorStop(...q));
    c.fillStyle = sheen;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 2) {
      c.fillStyle = 'rgba(47,61,58,' + (0.02 + 0.035 * (1 + Math.cos(i * 31))) + ')';
      c.fillRect(0, i, w, 1);
    }
  });
  const unit = new T.BoxGeometry(1, 1, 1);
  const block = (to, x, y, z, w, h, d, mat, r = 0) => add(r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), mat, x, y, z, to);
  const round = (to, x, y, z, top, bottom, h, mat, facing = false, sides = 36) => {
    const m = add(new T.CylinderGeometry(top, bottom, h, sides), mat, x, y, z, to);
    if (facing) m.rotation.x = Math.PI / 2;
    return m;
  };
  const screen = (to, x, y, z, w, h, pw, ph) => {
    const m = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasMap(pw, ph), toneMapped: false }), x, y, z, to);
    m.raycast = () => {};
    let was;
    m.draw = (key, fn) => {
      if (key === was) return;
      was = key;
      fn(m.material.map.image.getContext('2d'), pw, ph);
      m.material.map.needsUpdate = true;
    };
    return m;
  };
  const put = (g, str, x, y, font, color, align = 'center') => {
    g.font = font;
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  };

  // ---- The base ----
  const BW = narrow ? W + 0.8 : 17.5;
  for (const x of [-BW / 2 + 0.75, BW / 2 - 0.75])
    for (const z of [-0.95, 0.87]) {
      round(root, x, 0.16, z, 0.34, 0.43, 0.28, rubber);
      round(root, x, 0.42, z, 0.17, 0.2, 0.36, steel);
    }
  block(root, 0, 1.32, 0, BW, 1.5, 2.7, enamel, 0.2);
  block(root, 0, TOP - 0.09, 0, BW + 0.08, 0.18, 2.74, lip, 0.08);
  const shadow = add(
    new T.PlaneGeometry(BW + 1.6, 4.6),
    new T.MeshBasicMaterial({
      map: canvasMap(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 10, 64, 64, 64);
        r.addColorStop(0, 'rgba(40,28,18,.6)');
        r.addColorStop(0.7, 'rgba(40,28,18,.32)');
        r.addColorStop(1, 'rgba(40,28,18,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
    }),
    0,
    0.02,
    0.2,
    root,
  );
  shadow.rotation.x = -Math.PI / 2;

  // ---- The board: opal acrylic behind, the scale printed level with the columns' faces ----
  const opal = material('#eef5ef', 0.04, 0.69);
  opal.emissive.set('#909e95');
  opal.emissiveIntensity = 0.32;
  opal.map = canvasMap(320, 200, (c, w, h) => {
    const sheen = c.createLinearGradient(0, h, w, 0);
    sheen.addColorStop(0, '#dce8e2');
    sheen.addColorStop(0.46, '#fbfcf7');
    sheen.addColorStop(1, '#e5efe9');
    c.fillStyle = sheen;
    c.fillRect(0, 0, w, h);
  });
  const opalH = H + 1.3;
  block(root, cx, TOP + opalH / 2, -1.03, W + 0.5, opalH, 0.16, opal, 0.08);
  block(box, 0, -0.36, -0.03, W, 0.72, 0.9, steel, 0.06);
  const PX = 110;
  function glassMap(name) {
    return canvasMap(Math.round(W * PX), Math.round(H * PX), (g, w, h) => {
      const l = 0.35 * PX,
        b = h - 3;
      g.textBaseline = 'middle';
      for (let i = 1; i <= 6; i++) {
        const y = h - i * 0.05 * UY * PX;
        g.setLineDash([7, 10]);
        g.strokeStyle = 'rgba(45,77,77,.34)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(l, y);
        g.lineTo(w, y);
        g.stroke();
        g.setLineDash([]);
        if (i < 6) put(g, (i * 0.05).toFixed(2), l + 14, y - (narrow ? 26 : 20), `600 ${narrow ? 48 : 36}px ${SERIF}`, '#25494b', 'left');
      }
      g.strokeStyle = g.fillStyle = '#155a61';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(l, b);
      g.lineTo(l, 14);
      g.moveTo(l, b);
      g.lineTo(w - 12, b);
      g.stroke();
      g.beginPath();
      g.moveTo(l, 0);
      g.lineTo(l - 10, 24);
      g.lineTo(l + 10, 24);
      g.fill();
      if (name) put(g, name, l + 24, 24, `600 ${narrow ? 48 : 36}px ${SERIF}`, INK, 'left');
    });
  }
  const back = add(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: glassMap('频率/组距'), transparent: true, depthWrite: false }), 0, H / 2, 0.262);
  back.renderOrder = 2;
  back.raycast = () => {};
  const backMaps = { bars: back.material.map, curve: null };
  function heights(curve) {
    if (curve && !backMaps.curve) backMaps.curve = glassMap('f (x)');
    back.material.map = curve ? backMaps.curve : backMaps.bars;
  }
  // The numbers of the axis, on the front of the floor.
  const axis = add(
    new T.PlaneGeometry(W - 0.06, 0.6),
    new T.MeshBasicMaterial({
      map: canvasMap(Math.round(W * PX), Math.round(0.6 * PX), (g, w, h) => {
        g.fillStyle = '#d4ded6';
        g.fillRect(0, 0, w, h);
        g.font = `700 ${narrow ? 56 : 44}px ${SERIF}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let x = -R; x <= R; x += 2) {
          // The last place is for the name of the axis.
          if (x === R) continue;
          g.fillStyle = Math.abs(x) === 4 ? '#b3301c' : '#163c41';
          g.fillText(String(x).replace('-', '−'), w / 2 + x * UX * PX - (x < 0 ? 8 : 0), h / 2 + 3);
        }
        g.font = `italic 700 ${narrow ? 46 : 40}px ${SERIF}`;
        g.fillStyle = '#163c41';
        g.textAlign = 'right';
        g.fillText('X / g', w - 6, h / 2 + 3);
      }),
    }),
    0,
    -0.36,
    0.43,
  );
  axis.raycast = () => {};

  function line(width, color, { opacity = 1, order = 8 } = {}) {
    const o = new LineSegments2(
      new LineSegmentsGeometry(),
      new LineMaterial({ color, linewidth: width * (narrow ? 0.62 : 1), transparent: true, opacity, depthWrite: false, depthTest: false }),
    );
    o.frustumCulled = false;
    o.raycast = () => {};
    o.renderOrder = order;
    o.visible = false;
    box.add(o);
    // A thin dark edge, so that the light holds against the desk.
    const edge = new LineSegments2(o.geometry, new LineMaterial({ color: '#4e3412', linewidth: width * (narrow ? 0.62 : 1) + (narrow ? 1.2 : 2.4), transparent: true, opacity: 0.6 * opacity, depthWrite: false, depthTest: false }));
    edge.frustumCulled = false;
    edge.raycast = () => {};
    edge.renderOrder = order - 0.5;
    o.add(edge);
    const before = o.onBeforeRender;
    o.onBeforeRender = (...a) => {
      before.apply(o, a);
      edge.material.opacity = 0.6 * o.material.opacity;
    };
    o.path = (pts) => {
      const a = [];
      for (let i = 1; i < pts.length; i++) a.push(...pts[i - 1], ...pts[i]);
      o.geometry.dispose();
      o.geometry = new LineSegmentsGeometry().setPositions(a.length ? a : [0, -90, 0, 0, -90, 0]);
      edge.geometry = o.geometry;
      return o;
    };
    return o;
  }
  // The two lines of the standard, ±4 g. They end below the card with the formula.
  const limits = [-4, 4].map((x) => {
    const o = line(2.6, red, { opacity: 0.95, order: 7 });
    const a = [];
    for (let y = 0; y < H - 1.8; y += 0.3) a.push(x * UX, y, 0.36, x * UX, y + 0.18, 0.36);
    o.geometry = new LineSegmentsGeometry().setPositions(a);
    o.visible = true;
    return o;
  });

  // ---- Words that change ----
  function label(size, { color = INK, halo = 'rgba(247,250,244,1)', wide = 4 } = {}) {
    const cw = 128 * wide;
    const o = new T.Sprite(new T.SpriteMaterial({ map: canvasMap(cw, 128), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    const k = size * (narrow ? 1.45 : 1);
    o.scale.set(k * wide, k, 1);
    o.renderOrder = 12;
    o.raycast = () => {};
    o.visible = false;
    let was = '';
    o.write = (text, c = color) => {
      if (was === text + c) return;
      was = text + c;
      const g = o.material.map.image.getContext('2d');
      g.clearRect(0, 0, cw, 128);
      const put = () => drawCaption(g, text, cw, 128, { size: 84, margin: 6, oneRow: true, color: c, weight: 600, italic: /[XPμσ]/, family: SERIF });
      g.shadowColor = halo;
      g.shadowBlur = 14;
      for (let i = 0; i < 3; i++) put();
      g.shadowBlur = 0;
      put();
      o.material.map.needsUpdate = true;
    };
    box.add(o);
    return o;
  }

  // ---- The machine: hopper, pouches on the belt, check-weigher, start button ----
  const mach = new T.Group();
  root.add(mach);
  const mk = narrow ? 0.62 : 1;
  mach.scale.setScalar(mk);
  const railY = H + 0.62, // the sorting belt
    deck = TOP + 0.72 + railY + 0.72;
  // Its own floor is y = 0, its belt runs to x = 0.
  mach.position.set(narrow ? 0.3 : -4.15, narrow ? deck : TOP, 0);
  const hx = -3.42;
  for (const x of [-4.31, -2.53]) {
    round(mach, x, 2.76, -0.7, 0.075, 0.09, 5.52, spun);
    block(mach, x, 0.07, -0.7, 0.43, 0.12, 0.43, lip, 0.04);
  }
  round(mach, hx, 5.06, -0.55, 1.16, 1.16, 1.0, spun);
  round(mach, hx, 5.63, -0.55, 0.25, 1.2, 0.18, spun);
  round(mach, hx, 5.76, -0.55, 0.23, 0.23, 0.13, enamel);
  round(mach, hx, 3.94, -0.55, 1.16, 0.24, 1.25, spun);
  for (const [y, r] of [[5.55, 1.19], [4.55, 1.19], [3.3, 0.27]]) round(mach, hx, y, -0.55, r, r, 0.09, lip);
  round(mach, hx, 3.09, -0.55, 0.22, 0.22, 0.35, spun);
  for (const z of [-0.6]) block(mach, hx, 2.79, z, 0.85, 0.22, 0.22, steel, 0.055);
  block(mach, -2.31, 1.9, -0.12, 4.58, 0.24, 1.43, rubber, 0.115);
  for (const z of [-0.87, 0.63]) {
    block(mach, -2.32, 1.76, z, 4.72, 0.34, 0.12, steel, 0.12);
    for (const x of [-4.35, -0.3]) round(mach, x, 1.77, z + 0.07, 0.095, 0.095, 0.06, brass, true);
  }
  block(mach, -0.51, 2.055, -0.12, 0.8, 0.06, 1.36, lip, 0.03);
  const tread = [];
  for (let i = 0; i < 18; i++) tread.push(block(mach, 0, 2.029, -0.12, 0.031, 0.012, 1.34, steel));
  const conX = -2.27;
  block(mach, conX, 0.79, 0.4, 4.24, 1.48, 1.04, enamel, 0.2);
  block(mach, conX, 0.78, 0.95, 4.03, 1.34, 0.12, spun, 0.11);
  // The start button.
  const btnX = -3.3,
    BY = narrow ? 0.79 : 0.93;
  round(mach, btnX, BY, 1.04, 0.46, 0.46, 0.11, rubber, true);
  round(mach, btnX, BY, 1.1, 0.41, 0.44, 0.08, lip, true);
  const dialBack = round(mach, btnX, BY, 1.17, 0.32, 0.35, 0.16, material('#1f9d6b', 0.1, 0.35), true);
  dialBack.material.emissive.set('#7dffb8');
  dialBack.material.emissiveIntensity = 0;
  const name = screen(mach, btnX, 0.29, 1.03, 0.9, 0.23, 212, 54);
  name.visible = !narrow;
  name.draw('启动', (g, w, h) => {
    g.fillStyle = '#c6d1c9';
    g.fillRect(0, 0, w, h);
    put(g, '启动', w / 2, h / 2 + 2, `600 44px ${SANS}`, '#1f4244');
  });
  const counter = screen(mach, -1.42, 0.79, 1.03, 1.95, 0.98, 390, 196);
  function count(n, title) {
    counter.draw(title + n, (g, w, h) => {
      g.fillStyle = '#152d2e';
      g.fillRect(0, 0, w, h);
      if (!narrow) put(g, title, w / 2, 44, `500 44px ${SANS}`, '#c2d3bb');
      put(g, n + ' 袋', w / 2, narrow ? 104 : 128, `bold ${n > 999 ? (narrow ? 86 : 74) : narrow ? 112 : 84}px ${SANS}`, '#abe6cd');
    });
  }
  const lcdX = -1.27;
  block(mach, lcdX, 2.7, -0.71, 0.13, 1.73, 0.16, steel, 0.04);
  block(mach, lcdX, 3.58, -0.65, 2.48, 1.18, 0.53, enamel, 0.12);
  const lcd = screen(mach, lcdX, 3.58, -0.374, 2.25, 0.96, 450, 192);
  function weigh(value, title = '误差 X') {
    lcd.draw(title + value, (g, w, h) => {
      g.fillStyle = '#152d2e';
      g.fillRect(0, 0, w, h);
      if (!narrow) put(g, title, w / 2, 38, `500 44px ${SANS}`, '#c2d3bb');
      let size = narrow ? 128 : 92;
      g.font = `bold ${size}px ${SANS}`;
      size = Math.min(size, (size * (w - 40)) / g.measureText(value).width);
      put(g, value, w / 2, narrow ? 100 : 126, `bold ${size}px ${SANS}`, '#abe6cd');
    });
  }
  const printed = material('#ffffff', 0, 0.57);
  printed.map = canvasMap(320, 352, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    [[0, '#ffffff'], [0.46, '#f4f2e8'], [0.7, '#dedfd8'], [1, '#fffdf4']].forEach((q) => g.addColorStop(...q));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < h; j += 5) {
      c.fillStyle = 'rgba(153,147,122,.09)';
      c.fillRect(0, j, w, 1);
    }
    c.strokeStyle = '#176f72';
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(0, 223);
    c.bezierCurveTo(110, 261, 165, 187, 320, 204);
    c.stroke();
    put(c, '食盐', w / 2, 143, 'bold 74px ' + SERIF, '#294c4d');
    put(c, '400 g', w / 2, 272, '600 46px ' + SANS, '#2e5353');
    for (const y of [9, 17, 326, 335]) {
      c.fillStyle = '#b3b8ac';
      c.fillRect(7, y, w - 14, 2);
    }
  });
  // A sealed pouch: flat at its two ends, the broad face bowed out by the salt.
  const pouchGeo = new T.PlaneGeometry(1.04, 1.22, 10, 14);
  {
    const pos = pouchGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        u = x / 0.52,
        v = y / 0.61,
        bulge = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v);
      pos.setXYZ(i, x * (0.92 + 0.08 * Math.cos(v * Math.PI)), y + 0.61, 0.071 + 0.255 * bulge + 0.016 * Math.sin(16 * u + 3 * v) * (1 - bulge));
    }
    pouchGeo.computeVertexNormals();
  }
  const seal = material('#f6eedb', 0, 0.62);
  const pouch = () => {
    const g = new T.Group();
    mach.add(g);
    add(pouchGeo, printed, 0, 0, 0, g);
    add(pouchGeo, printed, 0, 0, 0, g).rotation.y = Math.PI;
    for (const y of [0.01, 1.21]) block(g, 0, y, 0, 0.89, 0.06, 0.12, seal, 0.02);
    g.position.set(0, 2.06, -0.12);
    g.rotation.x = -0.1;
    return g;
  };
  // One under the hopper, one on its way, one on the scale; they step on together.
  const PITCH = 1.39,
    feed = [pouch(), pouch(), pouch(), pouch()];
  // fast: the belt just runs, and every pouch on it is one of those on their way.
  function step(phase, fast) {
    const t = phase % 1,
      on = fast ? t : T.MathUtils.smoothstep(t, 0, 0.6);
    feed.forEach((g, i) => {
      g.position.x = hx + 0.13 + PITCH * (i - 1 + on);
      const fill = i ? 1 : T.MathUtils.smoothstep(t, 0.55, 1);
      g.visible = !fast && fill > 0.02 && !(i === 3 && on > 0); // the last one leaves the scale and rides on by itself
      if (!i) g.position.x = hx + 0.13;
      g.scale.set(0.83, 0.83 * fill, 0.83 * (0.35 + 0.65 * fill));
    });
    tread.forEach((o, i) => (o.position.x = -4.52 + ((i * 0.247 + (Math.floor(phase) + on) * PITCH) % 4.446)));
  }
  step(0);

  // The sorting belt along the top of the board, and the lift that brings the bags to it.
  const beltL = narrow ? -W / 2 : -W / 2 - 0.6,
    liftX = narrow ? mach.position.x + 0.3 : -W / 2 - 0.33,
    offY = mach.position.y - box.position.y;
  block(box, (beltL + W / 2) / 2, railY - 0.09, -0.6, W / 2 - beltL + 0.1, 0.14, 0.64, steel, 0.068);
  block(box, (beltL + W / 2) / 2, railY, -0.6, W / 2 - beltL, 0.05, 0.55, rubber, 0.021);
  round(box, W / 2 - 0.05, railY - 0.09, -0.25, 0.085, 0.085, 0.06, brass, true);
  const y0 = 2.06 * mk + offY;
  if (narrow) {
    block(root, 0, deck - 0.1, 0, W + 0.5, 0.2, 2.1, lip, 0.08);
    for (const s of [-1, 1]) round(root, s * (W / 2 + 0.12), (TOP + deck) / 2, -0.75, 0.1, 0.1, deck - TOP, spun);
  }
  const chuteTop = narrow ? y0 : railY + 0.05,
    chuteLow = narrow ? railY + 0.05 : 0.2;
  block(box, liftX, (chuteTop + chuteLow) / 2, -0.78, 0.5, chuteTop - chuteLow, 0.12, narrow ? spun : rubber, 0.05);
  if (!narrow) for (let y = 0.5; y < chuteTop - 0.1; y += 0.42) add(unit, steel, liftX, y, -0.7, box).scale.set(0.48, 0.035, 0.09);
  for (const s of [-1, 1]) block(box, liftX + s * 0.29, (chuteTop + chuteLow) / 2, -0.72, 0.07, chuteTop - chuteLow, 0.3, spun, 0.03);
  if (!narrow) block(box, liftX, (0.2 - 0.72) / 2, -0.75, 0.34, 0.92, 0.2, steel, 0.04);
  // The way of a bag from the scale to where it drops; at(s) is its place after s units.
  const from = [mach.position.x - box.position.x - 0.51 * mk, y0],
    ride = railY + 0.03;
  function way(x) {
    const a = Math.abs(liftX - from[0]),
      b = Math.abs(ride - y0),
      c = Math.abs(x - liftX);
    return {
      length: a + b + c,
      at(s) {
        if (s < 0) return [from[0] + s, y0, -0.12]; // still on the packing belt
        if (s < a) return [T.MathUtils.lerp(from[0], liftX, s / a), y0, T.MathUtils.lerp(-0.12, -0.52, s / a)];
        if (s < a + b) return [liftX, T.MathUtils.lerp(y0, ride, (s - a) / b), -0.52];
        return [T.MathUtils.lerp(liftX, x, Math.min(1, (s - a - b) / c)), ride, -0.52];
      },
    };
  }
  // Any part of the machine starts it; the hint points at the button.
  const carPick = add(new T.BoxGeometry(4.7, 5.9, 1.6), new T.MeshBasicMaterial({ visible: false }), -2.3, 2.9, 0.6, mach);
  carPick.userData.pick = true;
  const button = hiddenPick(1.1, 1.1, btnX, BY, 1.3, mach);

  // ---- The glass between the slots, while there are bags ----
  const slots = new T.Group();
  box.add(slots);
  const glass = new T.MeshPhongMaterial({ color: '#96d4da', transparent: true, opacity: 0.3, depthWrite: false, shininess: 85 });
  for (let x = -6; x <= 6; x += 2) {
    const m = add(unit, glass, x * UX, 1.9, -0.05, slots);
    m.scale.set(0.022, 3.8, 0.8);
    const r = add(unit, steel, x * UX, 3.8, -0.05, slots);
    r.scale.set(0.03, 0.03, 0.8);
  }

  // ---- 100 bags, each as wide as its slot ----
  const BAG = 0.005 * UY;
  const bagMat = new T.MeshStandardMaterial({
    map: canvasMap(256, 32, (g) => {
      g.fillStyle = '#f7f1e0';
      g.fillRect(0, 0, 256, 32);
      g.fillStyle = '#2c8184';
      g.fillRect(96, 0, 64, 32);
      g.fillStyle = '#d9d6cb';
      for (const x of [0, 246]) g.fillRect(x, 0, 10, 32);
    }),
    roughness: 0.6,
  });
  const bagGeo = new RoundedBoxGeometry(2 * UX - 0.05, BAG * 0.9, 0.5, 1, 0.03);
  const bags = new T.InstancedMesh(bagGeo, bagMat, 100);
  bags.frustumCulled = false;
  bags.count = 0;
  bags.raycast = () => {};
  box.add(bags);
  const M = new T.Matrix4();
  // The same printed pouches on their way; just before they land they flatten into a layer of the pile.
  const flyMat = printed.clone();
  flyMat.side = T.DoubleSide;
  const flying = new T.InstancedMesh(pouchGeo, flyMat, 110);
  flying.frustumCulled = false;
  flying.count = 0;
  flying.raycast = () => {};
  box.add(flying);
  const V = new T.Vector3(),
    Q = new T.Quaternion(),
    K = new T.Vector3();
  const size = 0.83 * mk;
  // pile: [x, y of the bag's centre, how many times as wide, as high as a layer]; ways: [x, y of the pouch's foot, z]
  function setBags(pile, ways) {
    bags.count = pile.length;
    pile.forEach(([x, y, w = 1, h = 1], i) => bags.setMatrixAt(i, M.compose(V.set(x, y, 0), Q, K.set(w, h, 1))));
    bags.instanceMatrix.needsUpdate = true;
    flying.count = ways.length;
    ways.forEach(([x, y, z], i) => flying.setMatrixAt(i, M.compose(V.set(x, y, z), Q, K.set(size, size, size))));
    flying.instanceMatrix.needsUpdate = true;
  }

  // ---- The salt: columns, or the region under the curve ----
  const uni = {
    h: { value: new Float32Array(BINS) },
    w: { value: 2 },
    bell: { value: 0 }, // 0 = columns, 1 = the region under the curve
    mu: { value: 0 },
    sigma: { value: 2 },
    span: { value: 99 }, // the lit part reaches this far from μ
    lit: { value: 0 },
    pass: { value: 99 }, // and no further than this from 0
    show: { value: 0 },
    glow: { value: 0 }, // the light along the curve
    reach: { value: 0 }, // drawn as far as this part of the axis
  };
  const HEAD = `uniform float h[${BINS}]; uniform float w; float col(float x){ int i = int(floor(x / w)) + ${BINS / 2}; return i < 0 || i >= ${BINS} ? 0.0 : h[i]; }`;
  const salt = add(
    new T.PlaneGeometry(2 * R, H / UY),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: uni,
      vertexShader: 'varying vec2 p; void main(){ p = vec2(position.x, position.y + ' + (H / UY / 2).toFixed(5) + '); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        HEAD +
        `uniform float pass, bell, mu, sigma, span, lit, show, glow, reach; varying vec2 p;
        float hash(vec2 q){ q = fract(q * vec2(123.34, 456.21)); q += dot(q, q + 45.32); return fract(q.x * q.y); }
        void main(){
          float f = exp(-0.5 * pow((p.x - mu) / sigma, 2.0)) / (sigma * 2.5066283);
          float top = mix(col(p.x), f, bell), aa = fwidth(p.y);
          float a = 1.0 - smoothstep(top - aa, top + aa, p.y);
          float slope = f * (p.x - mu) / (sigma * sigma) * ${(UY / UX).toFixed(3)};
          float d = abs(p.y - f) * ${UY.toFixed(1)} / sqrt(1.0 + slope * slope);
          float g = glow * exp(-d * d / 0.022) * step((p.x + ${R.toFixed(1)}) / ${(2 * R).toFixed(1)}, reach);
          a *= show;
          float all = a + g * (1.0 - a);
          if (all < 0.004) discard;
          vec2 q = vec2(p.x * ${UX.toFixed(3)}, p.y * ${UY.toFixed(1)}) * 24.0;
          float n = hash(floor(q)), m = hash(floor(q * 0.5) + 7.0);
          vec3 c = mix(vec3(0.27, 0.50, 0.50), vec3(0.42, 0.67, 0.66), 0.25 + 0.3 * n + 0.2 * m + 0.35 * p.y / 0.2);
          c *= 0.86 + 0.14 * smoothstep(0.0, 0.05, p.y);
          // The joints between the columns.
          float e = abs(fract(p.x / w + 0.5) - 0.5) * w, fw = fwidth(p.x);
          c = mix(c, vec3(0.90, 0.95, 0.92), (1.0 - bell) * 0.8 * (1.0 - smoothstep(fw, 2.2 * fw, e)));
          float in_ = (1.0 - smoothstep(span - fw, span + fw, abs(p.x - mu))) * (1.0 - smoothstep(pass - fw, pass + fw, abs(p.x)));
          c = mix(c, mix(vec3(0.90, 0.50, 0.42), vec3(0.32, 0.70, 0.80) * (0.92 + 0.12 * n), in_), lit);
          gl_FragColor = vec4(mix(c * a, vec3(1.0, 0.78, 0.22), g) / max(all, 0.001) * mix(1.0, all, step(all, a)), all);
        }`,
    }),
    0,
    H / 2,
    0.27,
  );
  salt.scale.set(UX, UY, 1);
  salt.renderOrder = 3;
  salt.raycast = () => {};
  // Grains on their way down.
  const pour = { u: { value: 0 } };
  const grains = new T.Points(
    new T.BufferGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...uni, ...pour, size: { value: (narrow ? 3.0 : 4.2) * Math.min(devicePixelRatio, 2) } },
      vertexShader:
        HEAD +
        `uniform float u, size; attribute float t0; varying float a; void main(){
          float t = (u - t0) / 0.13, g = position.x;
          float y = ${(railY - 0.16).toFixed(2)} * (1.0 - t * t);
          a = t > 0.0 && t < 1.0 && y > col(g) * ${UY.toFixed(1)} ? 1.0 : 0.0;
          float s = smoothstep(0.0, 0.55, t);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(g * ${UX.toFixed(3)} * (0.85 + 0.15 * s), y, 0.3 + position.z, 1.0);
          gl_PointSize = a > 0.0 ? size : 0.0;
        }`,
      fragmentShader: 'varying float a; void main(){ float r = length(gl_PointCoord - 0.5); if (a < 0.5 || r > 0.5) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.99, 0.94), vec3(0.16, 0.36, 0.37), smoothstep(0.24, 0.4, r)), 1.0); }',
    }),
  );
  grains.frustumCulled = false;
  grains.visible = false;
  grains.renderOrder = 4;
  grains.raycast = () => {};
  box.add(grains);
  function setGrains(values) {
    const n = values.length,
      a = new Float32Array(n * 3),
      t = new Float32Array(n);
    values.forEach((x, i) => {
      a[i * 3] = Math.abs(x) < R ? x : 99;
      a[i * 3 + 2] = ((i * 7) % 13) * 0.012 - 0.07;
      // Few at first, then more and more: the early wobble of the columns can be seen.
      t[i] = (0.87 * Math.log((200 + i) / 200)) / Math.log((200 + n) / 200);
    });
    grains.geometry.setAttribute('position', new T.BufferAttribute(a, 3));
    grains.geometry.setAttribute('t0', new T.BufferAttribute(t, 1));
  }

  // ---- The curve, its two handles, and the edges of the interval ----
  const core = line(4.6, '#ffc83d', { order: 9 }),
    outline = line(3, '#ffffff', { opacity: 0.95, order: 8 }),
    ghost = line(2.4, '#e08a3c', { opacity: 0.95, order: 8 }),
    mid = line(2, '#ffe39a', { opacity: 0.9, order: 8 }),
    arm = line(3.4, '#d2559f', { order: 9 }),
    frame = line(4, teal, { order: 9 }),
    level = line(2.4, teal, { opacity: 0.9, order: 9 });
  const knob = (color, r = 0.17) => {
    const g = new T.Group();
    box.add(g);
    const flat = (radius, c, z, o) => {
      const m = add(new T.CircleGeometry(radius, 36), new T.MeshBasicMaterial({ color: c, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), 0, 0, z, g);
      m.renderOrder = o;
      return m;
    };
    const k = narrow ? 1.35 : 1;
    g.ring = flat(r * 1.6 * k, color, 0, 10);
    g.dot = flat(r * k, '#ffffff', 0.01, 11);
    g.pick = hiddenPick(narrow ? 1.5 : 1.0, narrow ? 1.5 : 1.0, 0, 0, 0.1, g);
    g.visible = false;
    return g;
  };
  const peak = knob('#f0932b'),
    waist = knob('#d85fae'),
    divider = knob('#d99a2b'),
    edges = [knob('#17a98e'), knob('#17a98e')],
    walls = [line(4, teal, { order: 9 }), line(4, teal, { order: 9 })],
    reach = line(3.4, teal, { order: 9 });
  divider.line = line(4, '#ffd865', { order: 9 });

  // The formula, on a card in the corner of the case.
  const formula = add(
    new T.PlaneGeometry(narrow ? 4.1 : 3.7, narrow ? 1.37 : 1.233),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasMap(1080, 360, (g) => {
        g.fillStyle = 'rgba(247,250,245,.96)';
        g.beginPath();
        g.moveTo(24, 0);
        for (const [x, y, u, v] of [[1080, 0, 1080, 360], [1080, 360, 0, 360], [0, 360, 0, 0], [0, 0, 1080, 0]]) g.arcTo(x, y, u, v, 24);
        g.fill();
        g.fillStyle = '#1d3440';
        g.strokeStyle = '#1d3440';
        g.lineWidth = 5;
        g.textBaseline = 'middle';
        const put = (t, x, y, size, it) => {
          g.font = `${it ? 'italic ' : ''}600 ${size}px ${SERIF}`;
          g.fillText(t, x, y);
          return x + g.measureText(t).width;
        };
        let x = put('f', 34, 190, 104, true);
        x = put('(', x + 8, 188, 100);
        x = put('x', x, 190, 104, true);
        x = put(') = ', x, 188, 100);
        const a = x;
        put('1', a + 118, 128, 92);
        g.fillRect(a, 184, 290, 5);
        x = put('σ', a + 6, 246, 96, true);
        // √ with its bar over 2π
        g.beginPath();
        g.moveTo(x + 8, 250);
        g.lineTo(x + 24, 240);
        g.lineTo(x + 46, 290);
        g.lineTo(x + 72, 204);
        g.lineTo(x + 216, 204);
        g.stroke();
        put('2π', x + 80, 252, 88);
        x = put('e', a + 306, 212, 116, true);
        x = put('−', x + 6, 116, 76) + 10;
        g.textAlign = 'center';
        put('(x − μ)²', x + 136, 64, 80, true);
        g.fillRect(x, 114, 272, 5);
        put('2σ²', x + 136, 164, 80, true);
      }),
    }),
    W / 2 - (narrow ? 2.1 : 1.9),
    H - (narrow ? 0.85 : 0.72),
    0.29,
  );
  formula.renderOrder = 7.5;
  formula.raycast = () => {};
  formula.visible = false;

  // ---- What a sentence asks to tap ----
  const colPick = hiddenPick(2 * UX, 3.5, -UX, 1.75, 0.5),
    midPick = hiddenPick(8 * UX, 3.9, 0, 1.95, 0.5),
    topPick = hiddenPick(7 * UX, 4.6, 0, 2.3, 0.5);

  // ---- The sentence, on the front of the base ----
  const ph = Math.round((2000 * 1.24) / (BW - 0.5));
  const face = screen(root, 0, 1.3, 1.357, BW - 0.5, 1.24, 2000, ph);
  function engrave(big, second = '') {
    face.draw(big + '|' + second, (g) => {
      g.fillStyle = '#183537';
      g.fillRect(0, 0, 2000, ph);
      const row = (text, y, size, color) => {
        g.save();
        g.translate(0, y - ph / 2);
        drawCaption(g, text, 2000, ph, { size, two: size, margin: 40, oneRow: true, color, italic: /[XPμσ]/, family: narrow ? SERIF : SANS });
        g.restore();
      };
      row(big, ph * (second ? 0.29 : 0.5), ph * 0.42, '#f6f1dc');
      if (second) row(second, ph * 0.75, ph * 0.33, '#ffd98a');
    });
  }

  root.traverse((o) => (o.userData.noFrame = true));
  // The base lies flat and the board stands: a frame for each.
  const clear = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  // On a phone the page's own buttons lie along the top: the scene stays below them.
  const top = narrow ? deck + 5.9 * mk + 1.4 : TOP + opalH + 0.5;
  add(new T.BoxGeometry(BW, top - 0.6, 0.4), clear, 0, 0.6 + (top - 0.6) / 2, 0, root).raycast = () => {};
  add(new T.BoxGeometry(BW, 0.6, 2.7), clear, 0, 0.3, 0, root).raycast = () => {};

  return {
    root, box, carPick, button, dialBack, weigh, count, step, way, slots, bags, setBags, BAG, PITCH: PITCH * mk, POUCH: 1.22 * size,  salt, uni, grains, setGrains, pour, core, outline, ghost, mid, arm, frame, level, peak, waist, divider, edges, walls, reach,
    formula, colPick, midPick, topPick, limits, label, engrave, heights,
    size: { w: BW * U, d: 2.8 * U, h: top * U },
    dispose() {
      for (const t of Object.values(backMaps)) t?.dispose();
      root.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [].concat(o.material || [])) m.map?.dispose?.(), m.dispose?.();
      });
    },
  };
}
