// Lines, words and shapes lying flat in a scene whose ground is the xy plane (z up), 1 unit = 1 cm on the page.
import * as T from 'three';
import { canvasMap } from './archBench.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export function flatInk(ground) {
  const put = (geo, mat, x = 0, y = 0, z = 0, parent = ground) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData.noFrame = true;
    parent.add(m);
    return m;
  };
  const still = (m) => {
    m.raycast = () => {};
    return m;
  };
  const flat = (color, opacity = 1) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  // A straight line with a darker or lighter edge, so it stays clear on any ground. fade(k) sets how strong it is.
  function line(color, width = 0.2, { edge = '', z = 0.08, order = 10, parent = ground } = {}) {
    const g = new T.Group();
    parent.add(g);
    g.position.z = z;
    const cap = (w) => {
      const s = new T.Shape();
      s.moveTo(0, -w / 2);
      s.lineTo(1, -w / 2);
      s.lineTo(1, w / 2);
      s.lineTo(0, w / 2);
      return new T.ShapeGeometry(s);
    };
    const parts = [];
    if (edge) parts.push(put(cap(width + 0.12), flat(edge), 0, 0, 0, g));
    parts.push(put(cap(width), flat(color), 0, 0, 0.004, g));
    parts.forEach((p, i) => (still(p).renderOrder = order + i * 0.5));
    g.visible = false;
    g.set = (a, b) => {
      const d = sub(b, a);
      g.position.x = a[0];
      g.position.y = a[1];
      g.scale.x = Math.max(0.001, Math.hypot(...d));
      g.rotation.z = Math.atan2(d[1], d[0]);
      g.visible = true;
      return g;
    };
    g.fade = (k) => {
      for (const p of parts) p.material.opacity = k;
      return g;
    };
    g.ink = parts.at(-1).material;
    return g;
  }
  // Dashes of a fixed length, rebuilt when the ends change.
  function dashes(color, width = 0.16, { edge = '', z = 0.08, order = 9, dash = 0.55, gap = 0.4 } = {}) {
    const g = new T.Group();
    ground.add(g);
    g.position.z = z;
    const parts = [edge && [flat(edge), width + 0.12], [flat(color), width]].filter(Boolean).map(([mat, w], i) => {
      const m = still(put(new T.BufferGeometry(), mat, 0, 0, i * 0.004, g));
      m.renderOrder = order + i * 0.5;
      m.w = w;
      m.frustumCulled = false;
      return m;
    });
    let key = '';
    g.set = (a, b) => {
      g.visible = true;
      const k = [...a, ...b].map((v) => v.toFixed(3)).join();
      if (k === key) return g;
      key = k;
      const d = sub(b, a), L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = Math.max(1, Math.round((L + gap) / (dash + gap))), step = (L + gap) / n;
      for (const m of parts) {
        const v = [], h = m.w / 2, o = (m.w - width) / 2;
        for (let i = 0; i < n; i++) {
          const s = i * step - o, e = i * step + step - gap + o;
          const P = [a[0] + u[0] * s, a[1] + u[1] * s], Q = [a[0] + u[0] * e, a[1] + u[1] * e], N = [-u[1] * h, u[0] * h];
          v.push(P[0] + N[0], P[1] + N[1], 0, P[0] - N[0], P[1] - N[1], 0, Q[0] + N[0], Q[1] + N[1], 0, Q[0] + N[0], Q[1] + N[1], 0, P[0] - N[0], P[1] - N[1], 0, Q[0] - N[0], Q[1] - N[1], 0);
        }
        m.geometry.dispose();
        m.geometry = new T.BufferGeometry();
        m.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      }
      return g;
    };
    g.visible = false;
    return g;
  }
  // A filled polygon.
  function area(color, opacity, { z = 0.05, order = 6 } = {}) {
    const m = still(put(new T.BufferGeometry(), flat(color, opacity), 0, 0, z));
    m.renderOrder = order;
    m.frustumCulled = false;
    m.visible = false;
    m.set = (pts) => {
      const v = [];
      for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) v.push(p[0], p[1], 0);
      m.geometry.dispose();
      m.geometry = new T.BufferGeometry();
      m.geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      m.visible = true;
      return m;
    };
    return m;
  }
  // Words; size = height of a character. `at` moves it, ax: −1 left edge, 0 centre, 1 right edge.
  function word(str, { size = 1.2, color = '#2c2a28', x = 0, y = 0, z = 0.12, ax = 0, italic = false, weight = 700, halo = '#fffaf0', parent = ground, top = true } = {}) {
    const px = 84, font = `${italic ? 'italic ' : ''}${weight} ${px}px "Times New Roman",${italic ? '' : '"Songti SC","STSong",'}serif`;
    const probe = document.createElement('canvas').getContext('2d');
    const mat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: !top, toneMapped: false });
    const m = still(put(new T.PlaneGeometry(1, 1), mat, x, y, z, parent));
    m.renderOrder = 40;
    let W = 1, now = null;
    m.text = (s, c = color) => {
      if (now === s + c) return m;
      now = s + c;
      probe.font = font;
      const w = Math.ceil(probe.measureText(s).width + 40), h = 128;
      mat.map?.dispose();
      mat.map = canvasMap(w, h, (g) => {
        g.font = font;
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        if (halo) {
          g.strokeStyle = halo;
          g.lineWidth = 15;
          g.strokeText(s, 20, h / 2 + 4);
        }
        g.fillStyle = c;
        g.fillText(s, 20, h / 2 + 4);
      });
      W = (w / px) * size;
      m.scale.set(W, (h / px) * size, 1);
      return m;
    };
    m.at = (p, a = ax) => {
      m.position.x = p[0] - (a * W) / 2;
      m.position.y = p[1];
      m.visible = true;
      return m;
    };
    m.text(str);
    m.at([x, y]);
    return m;
  }
  // The soft shadow a thin board throws on the page.
  function shadow(x0, y0, x1, y1, z, spread = 3.5) {
    const map = canvasMap(256, 256, (g, w) => {
      for (let i = 0; i < 24; i++) {
        g.fillStyle = 'rgba(60,44,28,.024)';
        const k = i * 2, r = 24;
        g.beginPath();
        g.moveTo(k + r, k);
        g.arcTo(w - k, k, w - k, w - k, r);
        g.arcTo(w - k, w - k, k, w - k, r);
        g.arcTo(k, w - k, k, k, r);
        g.arcTo(k, k, w - k, k, r);
        g.fill();
      }
    });
    return still(put(new T.PlaneGeometry(x1 - x0 + 2 * spread, y1 - y0 + 2 * spread), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), (x0 + x1) / 2 + 0.5, (y0 + y1) / 2 - 0.6, z));
  }
  const round = (path, x0, y0, x1, y1, q) => {
    path.moveTo(x0 + q, y0);
    path.lineTo(x1 - q, y0);
    path.quadraticCurveTo(x1, y0, x1, y0 + q);
    path.lineTo(x1, y1 - q);
    path.quadraticCurveTo(x1, y1, x1 - q, y1);
    path.lineTo(x0 + q, y1);
    path.quadraticCurveTo(x0, y1, x0, y1 - q);
    path.lineTo(x0, y0 + q);
    path.quadraticCurveTo(x0, y0, x0 + q, y0);
    return path;
  };
  // What the camera keeps in view.
  function frame(x0, y0, x1, y1, h = 1.2) {
    const m = still(new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, h), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })));
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    ground.add(m);
    return m;
  }
  // An unseen thing to take hold of.
  function grip(w, h, z = 0.6, parent = ground) {
    const m = put(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ visible: false }), 0, 0, z, parent);
    m.userData.pick = true;
    return m;
  }
  return { put, still, flat, line, dashes, area, word, shadow, round, frame, grip };
}
