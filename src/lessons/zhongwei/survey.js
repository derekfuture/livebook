import * as THREE from 'three';

export const B = [-0.184, 0],
  C = [0.184, 0];
export const level = 0.028,
  W = 0.51,
  H = 0.45;
const centerY = 0.046;
export const gold = '#ffc83d',
  diagramGold = '#fff0bb',
  blue = '#58c4dd',
  teal = '#5cd0b3',
  white = '#fff9e5';
export const mix = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const meters = (a, b) => (100 * gap(a, b)).toFixed(1).replace(/\.0$/, '');
export const local = (p) => new THREE.Vector3(p[0], level, -p[1]);

export function survey(group) {
  const width = 1530,
    scale = width / W;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), mat);
  sheet.position.set(0.018, level, -centerY);
  sheet.userData.noFrame = true;
  sheet.renderOrder = 8;
  group.add(sheet);
  const px = (p) => [(p[0] - 0.018 + W / 2) * scale, (centerY + H / 2 - p[1]) * scale];
  function path(points, closed = false) {
    ctx.beginPath();
    points.forEach((p, i) => {
      const [x, y] = px(p);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    if (closed) ctx.closePath();
  }
  function line(a, b, color = white, { dash = false, thin = false, wide = false, progress = 1 } = {}) {
    if (progress <= 0 || gap(a, b) < 0.0001) return;
    const end = mix(a, b, Math.min(1, progress));
    ctx.save();
    ctx.lineCap = 'round';
    if (dash) ctx.setLineDash([8, 7]);
    path([a, end]);
    ctx.strokeStyle = 'rgba(24,34,28,.72)';
    ctx.lineWidth = thin ? 6 : wide ? 19 : 13;
    ctx.stroke();
    ctx.shadowColor = color;
    ctx.shadowBlur = thin ? 2 : 10;
    ctx.strokeStyle = color;
    ctx.lineWidth = thin ? 2.9 : wide ? 15 : 8;
    ctx.stroke();
    if (!thin && !dash) {
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = '#fff6dc';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.1;
      ctx.stroke();
    }
    ctx.restore();
  }
  function trace(a, b, alpha, width, color = gold) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.shadowColor = color;
    ctx.shadowBlur = 2;
    path([a, b]);
    ctx.stroke();
    ctx.restore();
  }
  function light(a, b, color, strength, width) {
    if (strength <= 0) return;
    ctx.save();
    path([a, b]);
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.globalAlpha = strength * 0.9;
    ctx.shadowColor = color;
    ctx.shadowBlur = width * 0.8;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff7cf';
    ctx.lineWidth = width * 0.46;
    ctx.stroke();
    ctx.restore();
  }
  function halo(p, t, color) {
    if (t < 0 || t >= 1) return;
    const [x, y] = px(p);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 4 - 2 * t;
    ctx.globalAlpha = (1 - t) ** 1.2;
    ctx.beginPath();
    ctx.arc(x, y, (0.006 + (1 - (1 - t) ** 2) * 0.015) * scale, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }
  function area(points, color, alpha = 0.14) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    path(points, true);
    ctx.fill();
    ctx.restore();
  }
  function text(p, value, color = white, numeric = false, magnification = 1) {
    const [x, y] = px(p);
    ctx.save();
    const compact = innerWidth < 1180;
    const phone = innerWidth < 760;
    const fontSize = numeric ? (phone ? 44 : compact ? 34 : 25) : phone ? 52 : compact ? 43 : 31;
    ctx.font = (numeric ? '600 ' : 'italic 600 ') + fontSize * magnification + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#172119';
    ctx.shadowBlur = 4;
    ctx.lineWidth = 3.3;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(27,31,23,.84)';
    ctx.fillStyle = color;
    const draw = (v, xx, yy) => {
      ctx.strokeText(v, xx, yy);
      ctx.fillText(v, xx, yy);
    };
    if (value.includes('½')) {
      const size = fontSize * magnification;
      const runs = value.split(/(½)/).filter(Boolean);
      const widths = runs.map(v => v === '½' ? size * 0.54 : ctx.measureText(v).width);
      let left = x - widths.reduce((a, b) => a + b, 0) / 2;
      runs.forEach((v, i) => {
        const mid = left + widths[i] / 2;
        if (v === '½') {
          ctx.save();
          ctx.font = '600 ' + size * 0.64 + 'px Georgia, serif';
          draw('1', mid, y - size * 0.37);
          draw('2', mid, y + size * 0.43);
          ctx.fillRect(left + 1, y, widths[i] - 2, 1.8);
          ctx.restore();
        } else draw(v, mid, y);
        left += widths[i];
      });
    } else draw(value, x, y);
    ctx.restore();
  }
  function dot(p, color = white, r = 0.0019) {
    const [x, y] = px(p);
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(x, y, r * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#47422e';
    ctx.stroke();
    ctx.restore();
  }
  function ticks(a, b, count, color = white) {
    const mid = mix(a, b),
      len = gap(a, b);
    if (len < 0.001) return;
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
      v = [-u[1] * 0.0022, u[0] * 0.0022];
    for (let i = 0; i < count; i++) {
      const d = (i - (count - 1) / 2) * 0.0026;
      const q = [mid[0] + u[0] * d, mid[1] + u[1] * d];
      line([q[0] - v[0], q[1] - v[1]], [q[0] + v[0], q[1] + v[1]], color, { thin: true });
    }
  }
  function burst(p, k, color = gold) {
    if (k < 0 || k >= 1) return;
    ctx.save();
    ctx.globalAlpha = 1 - k;
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        r = 0.006 + k * 0.017,
        s = r + 0.004 * (1 - k);
      line(
        [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)],
        [p[0] + s * Math.cos(a), p[1] + s * Math.sin(a)],
        color,
        { thin: true },
      );
    }
    ctx.restore();
  }
  // A wider hit surface follows the visible pin or stroke, including its ends.
  const pickMaterial = new THREE.MeshBasicMaterial({ visible: false });
  function pickSurface(geometry) {
    const mesh = new THREE.Mesh(geometry, pickMaterial);
    mesh.userData.pick = true;
    mesh.userData.noFrame = true;
    return mesh;
  }
  function pin(color, station = false) {
    const g = new THREE.Group();
    g.userData.noFrame = true;
    group.add(g);
    const make = (geo, tint, height, metal = 0.35) => {
      const part = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: tint, metalness: metal, roughness: 0.39 }),
      );
      part.position.y = height;
      part.castShadow = true;
      part.userData.noFrame = true;
      g.add(part);
      return part;
    };
    g.add(pickSurface(new THREE.SphereGeometry(0.011, 12, 8)));
    g.rotation.x = -0.35;
    const r = station ? 0.0045 : 0.0037;
    make(new THREE.CylinderGeometry(r * 1.17, r * 1.32, 0.0019, 20), 0x68482e, -0.0014);
    make(new THREE.CylinderGeometry(r * 0.8, r, 0.0065, 18), 0xc5914f, 0.0017);
    make(new THREE.CylinderGeometry(r * 1.14, r * 1.02, 0.0018, 24), 0xf3cf8c, 0.0055);
    make(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.0008, 24), color, 0.0068, 0.12);
    const rim = make(new THREE.TorusGeometry(r * 0.89, r * 0.094, 5, 32), 0xeac382, 0.0067);
    rim.rotation.x = Math.PI / 2;
    const slot = make(new THREE.BoxGeometry(r * 0.84, 0.00039, r * 0.13), 0x72522b, 0.0073);
    slot.rotation.y = station ? -0.58 : 0.44;
    if (station) {
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3,
          leg = make(new THREE.CylinderGeometry(0.00055, 0.0008, 0.016, 7), 0x825637, -0.004);
        leg.position.x = Math.cos(a) * 0.0039;
        leg.position.z = Math.sin(a) * 0.0039;
        leg.rotation.z = Math.cos(a) * 0.4;
        leg.rotation.x = -Math.sin(a) * 0.4;
      }
    }
    return g;
  }
  function cord(color) {
    const obj = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.0012, 0.003),
      new THREE.MeshStandardMaterial({ color, roughness: 0.62 }),
    );
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0047, 0.0039, 0.0021, 24),
      new THREE.MeshStandardMaterial({ color: 0xc89954, metalness: 0.42, roughness: 0.45 }),
    );
    grip.position.y = 0.0017;
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.003, 0.0031, 0.0008, 20),
      new THREE.MeshBasicMaterial({ color }),
    );
    top.position.y = 0.003;
    obj.add(band, grip, top);
    obj.userData.band = band;
    obj.traverse((m) => {
      m.userData.noFrame = true;
    });
    group.add(obj);
    return obj;
  }
  // A flat drafting stroke, with no ferrule or handle from the physical cord.
  function diagramLine(color) {
    const obj = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.00035, 0.0032),
      new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
    );
    band.renderOrder = 10;
    obj.userData.pickBand = pickSurface(new THREE.BoxGeometry(1, 0.008, 0.016));
    obj.add(obj.userData.pickBand);
    obj.add(band);
    obj.userData.band = band;
    obj.traverse(part => { part.userData.noFrame = true; });
    group.add(obj);
    return obj;
  }
  function stretch(obj, a, b) {
    obj.position.copy(local(mix(a, b)));
    obj.position.y -= 0.0007;
    obj.rotation.y = Math.atan2(b[1] - a[1], b[0] - a[0]);
    obj.userData.band.scale.x = gap(a, b);
    if (obj.userData.pickBand) obj.userData.pickBand.scale.x = gap(a, b) + 0.014;
  }
  return {
    begin() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    end() {
      map.needsUpdate = true;
    },
    line,
    area,
    text,
    dot,
    ticks,
    trace,
    light,
    halo,
    burst,
    pin,
    pickSurface,
    cord,
    diagramLine,
    stretch,
  };
}
