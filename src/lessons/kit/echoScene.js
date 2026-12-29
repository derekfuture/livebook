// A gimballed hydrographic plotter, in local XY. The paths and the trace live on the same glass.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor } from './type.js';
import { drawCaption, mathText } from './richText.js';
import { PI, TAU, turn, polar, crossings, equationPoint, meter } from './echoMath.js';

export const gold = '#ffc35b',
  sea = '#4cf2ff',
  white = '#fff5dc',
  trace = '#fff191',
  coral = '#ff8474';
const R = 4.63,
  E = (38 * PI) / 180;
function map(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function mesh(at, geo, mat, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  at.add(o);
  return o;
}
function group(at, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  at.add(o);
  return o;
}
const finish = (color, metalness = 0.72, roughness = 0.34, k = 0.8) => envFor(new T.MeshStandardMaterial({ color, metalness, roughness }), k);
const ink = (color, opacity = 1) => new T.MeshBasicMaterial({ color, toneMapped: false, transparent: true, depthWrite: false, opacity });
const box = (g, w, h, d, r, mat, x, y, z) => mesh(g, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
const drum = (g, r, h, mat, x, y, z, n = 48) => mesh(g, new T.CylinderGeometry(r, r, h, n).rotateX(PI / 2), mat, x, y, z);
const ring = (g, r, w, mat, z, n = 96) => mesh(g, new T.TorusGeometry(r, w, 10, n), mat, 0, 0, z);
const ell = (g, a, b, c, mat, x, y, z) => {
  const o = mesh(g, new T.SphereGeometry(1, 28, 18), mat, x, y, z);
  o.scale.set(a, b, c);
  return o;
};
function dialTexture() {
  return map(2048, 2048, (g, w) => {
    g.translate(w / 2, w / 2);
    const bg = g.createLinearGradient(-1024, -1024, 1024, 1024);
    for (const [u, c] of [
      [0, '#465258'],
      [0.23, '#2c3e45'],
      [0.35, '#19262a'],
      [0.68, '#0f191e'],
      [0.86, '#37454b'],
      [1, '#152126'],
    ])
      bg.addColorStop(u, c);
    g.fillStyle = bg;
    g.fillRect(-1024, -1024, w, w);
    for (let i = 0; i < 360; i++) {
      g.fillStyle = i % 5 === 0 ? '#f4e2b5' : '#97896b';
      const h = i % 10 === 0 ? 31 : i % 5 === 0 ? 22 : 12;
      g.fillRect(-1.5, -942 - h, i % 10 === 0 ? 4 : 2, h);
      if (i % 30 === 0) {
        g.beginPath();
        g.moveTo(-10, -1000);
        g.lineTo(10, -1000);
        g.lineTo(0, -978);
        g.fill();
      }
      g.rotate(TAU / 360);
    }
  });
}

// Submarine relief is a procedural depth chart. Only the faint light on the glass moves.
function soundings() {
  return new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec2 p;
      void main(){ p=position.xy/4.63; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader: `
      varying vec2 p;
      uniform float time;
      float hash(vec2 v) {
        vec3 t=fract(v.xyx*vec3(.1031,.1030,.0973));
        t+=dot(t,t.yzx+33.33);
        return fract((t.x+t.y)*t.z);
      }
      float noise(vec2 v) {
        vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float land(vec2 q){
        float h=0., w=.58;
        for(int j=0;j<6;j++){
          h+=w*noise(q);
          q=mat2(1.6,1.3,-1.3,1.6)*q+2.24;
          w*=.49;
        }
        return h;
      }
      void main(){
        float r=length(p);
        vec2 q=mat2(.8,.6,-.6,.8)*p;
        float h=land(vec2(q.x*2.8,q.y*1.9)+vec2(2.4,1.9))+.46*r*r;
        float shoal=smoothstep(.6,1.3,h);
        float slope=clamp((dFdy(h)-dFdx(h))*28.,-.36,.42);
        vec3 c=mix(vec3(.022,.108,.192),vec3(.024,.31,.385),smoothstep(.2,1.2,h));
        c+=shoal*vec3(.062,.146,.136)*(1.+slope*2.2);
        float t=h*19.;
        float iso=abs(fract(t)-.5);
        c+=vec3(.23,.49,.48)*(.109+.22*shoal)*(1.-smoothstep(.02,.02+fwidth(t),iso));
        float l=noise(22.*q+time*.026);
        float shimmer=noise(vec2(q.x*52.,q.y*280.)+vec2(l,time*.13));
        float shaft=pow(noise(vec2(q.x*16.+l*.35+time*.032,q.y*1.7)),3.);
        c+=(shimmer-.45)*vec3(.04,.076,.082)+vec3(.12,.25,.24)*shaft*smoothstep(-.25,.98,p.y);
        c+=.05*(hash(gl_FragCoord.xy)-.5);
        c*=1.-.58*smoothstep(.92,1.,r);
        c+=vec3(.14,.24,.26)*smoothstep(.987,1.,r);
        gl_FragColor=vec4(c,1.);
      }
    `,
  });
}

// A second, shallow glass instrument set into the lower bezel. It faces the same
// direction as the plotting surface. Keep the glass and text texture across readings.
function readout(rig, { steel, dark, brass, light }) {
  const casework = group(rig, 0, -5.46, 0.43);
  box(casework, 9.78, 1.57, 0.47, 0.215, steel, 0, 0, -0.15).castShadow = true;
  box(casework, 9.52, 1.45, 0.19, 0.092, brass, 0, 0, 0.045);
  box(casework, 9.41, 1.36, 0.11, 0.054, dark, 0, 0, 0.113);
  for (const k of [-1, 1]) {
    const end = group(casework, 4.91 * k, 0, -0.165);
    box(end, 0.22, 1.28, 0.35, 0.075, brass, 0, 0, 0);
    box(end, 0.22, 1.03, 0.32, 0.07, steel, k * 0.15, 0, 0);
    for (const y of [-0.41, 0.41]) {
      drum(casework, 0.085, 0.022, light, k * 4.493, y, 0.17, 24);
      box(casework, 0.12, 0.019, 0.02, 0.008, dark, k * 4.493, y, 0.186).rotation.z = k * 0.68;
    }
  }
  const W = 2048,
    H = 298;
  const glass = ink(0xffffff);
  const tex = (glass.map = map(W, H, () => {}));
  const pane = mesh(casework, new T.PlaneGeometry(8.61, 1.25), glass, 0, 0, 0.174);
  pane.renderOrder = 2;
  pane.raycast = () => {};
  const ctx = tex.image.getContext('2d');
  const tint = ctx.createLinearGradient(0, 0, 0, H);
  for (const [pos, color] of [
    [0, '#071519'],
    [0.09, '#193940'],
    [0.42, '#102e36'],
    [0.44, '#0c2831'],
    [0.92, '#091f29'],
    [1, '#07181f'],
  ])
    tint.addColorStop(pos, color);
  const font = '"Times New Roman","STIX Two Math","Songti SC","STSong",serif';
  const fraction = /(x²|y²|cx|\d*√\d+|\d+)\/(a² − c²|[ab]²|a|\d+)/g;
  // The board's HTML as the plain notation the sign draws.
  const plain = (html) => {
    const el = document.createElement('div');
    el.innerHTML = html;
    return mathText(el);
  };
  function print(text, y, size, color) {
    if (!text) return;
    ctx.save();
    ctx.translate(0, y - H * 0.52);
    ctx.shadowColor = '#020f17';
    ctx.shadowBlur = 6;
    drawCaption(ctx, plain(text), W, H, { family: font, size, two: size * 0.8, margin: 135, weight: 600, color, frac: fraction, oneRow: true });
    ctx.restore();
  }
  let litAt = -Infinity;
  return {
    show(big, small) {
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, W, H);
      for (let y = 4; y < H; y += 6) {
        ctx.fillStyle = 'rgba(102,224,227,0.045)';
        ctx.fillRect(0, y, W, 2);
      }
      for (let i = -6; i <= 6; i++) {
        const width = i % 3 ? 14 : 33;
        ctx.fillStyle = i === 0 ? gold : '#946f3c';
        ctx.fillRect(5, H / 2 + i * 21, width, 4);
        ctx.fillStyle = i === 0 ? sea : '#406c73';
        ctx.fillRect(W - width - 5, H / 2 + i * 21, width, 4);
      }
      if (!small && big.includes('<br>')) [big, small] = big.split('<br>');
      print(big, small ? 98 : H / 2, 99, '#fff1ca');
      print(small, 221, 74, '#a3f0eb');
      tex.needsUpdate = true;
      litAt = performance.now();
    },
    update() {
      const u = T.MathUtils.smoothstep(performance.now() - litAt, 0, 280);
      glass.color.setRGB(1, 1 + 0.17 * (1 - u), 1 + 0.26 * (1 - u));
    },
    dispose() {
      casework.remove(pane);
      pane.geometry.dispose();
      glass.dispose();
      tex.dispose();
    },
  };
}

export function makePlotter(root) {
  const stand = group(root, 0, 0, 0.018);
  stand.scale.setScalar(0.025);
  const brass = finish('#ac733e', 0.86, 0.33, 0.6),
    light = finish('#ce9f5d', 0.76, 0.29, 0.7);
  const steel = finish('#28363c', 0.72, 0.36, 0.6),
    dark = finish('#111f27', 0.52, 0.38, 0.75);
  const height = 5.17;
  const rig = group(stand, 0, height, 0);
  rig.rotation.x = -E;
  const face = group(rig, 0, 0, 0.26);
  const satin = finish('#54646a', 0.72, 0.36);
  const sentence = readout(rig, { steel, dark, brass, light });
  const feet = group(stand);
  for (const d of [-1, 1]) {
    const x = d * 5.44;
    const side = group(feet, x, 0, 0);
    box(side, 0.69, 0.26, 6.1, 0.11, dark, 0, 0.13, 0.91);
    box(side, 0.62, 0.12, 5.95, 0.06, brass, 0, 0.29, 0.91);
    box(side, 0.51, 0.21, 5.84, 0.07, steel, 0, 0.4, 0.91);
    for (const k of [-1, 1]) {
      const q = box(side, 0.39, 4.92, 0.46, 0.14, steel, 0, 2.72, k * 0.81);
      q.rotation.x = -k * 0.39;
      box(side, 0.074, 4.76, 0.1, 0.04, satin, 0, 2.72, k * 1.01).rotation.x = q.rotation.x;
    }
    box(side, 0.37, 1.08, 0.52, 0.07, steel, 0, 0.98, 3.55);
    box(side, 0.59, 0.48, 0.54, 0.065, brass, -d * 0.15, 1.09, 3.55);
    const pivot = group(side, 0, height, 0);
    pivot.rotation.y = (d * PI) / 2;
    drum(pivot, 0.44, 0.72, dark, 0, 0, -0.13);
    drum(pivot, 0.38, 0.56, brass, 0, 0, 0.12);
    drum(pivot, 0.28, 0.18, steel, 0, 0, 0.42);
    ring(pivot, 0.215, 0.022, light, 0.51, 40);
    drum(pivot, 0.146, 0.13, brass, 0, 0, 0.55, 6);
    for (const k of [-1, 1]) drum(side, 0.09, 0.065, light, 0, 0.51, 0.91 + k * 2.66, 8).rotation.x = -PI / 2;
  }
  feet.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  drum(rig, 5.19, 0.57, steel, 0, 0, -0.04, 180).castShadow = true;
  ring(rig, 5.1, 0.119, dark, 0.19, 180);
  ring(rig, 5.135, 0.042, brass, 0.26, 180);
  ring(rig, 5.045, 0.018, light, 0.32, 180);
  ring(rig, 4.693, 0.063, dark, 0.307, 180);
  ring(rig, 4.661, 0.025, brass, 0.365, 180);
  ring(rig, 4.632, 0.012, light, 0.356, 180);
  const lip = ink(0xffffff);
  lip.map = dialTexture();
  mesh(face, new T.RingGeometry(4.71, 5.09, 192), lip, 0, 0, 0.096);
  for (let i = 0; i < 12; i++) {
    const [x, y] = polar(4.976, ((i + 0.5) * TAU) / 12);
    const bolt = group(face, x, y, 0.097);
    drum(bolt, 0.058, 0.017, dark, 0, 0, 0, 16);
    drum(bolt, 0.046, 0.025, brass, 0, 0, 0.006, 16);
    box(bolt, 0.067, 0.014, 0.009, 0.003, dark, 0, 0, 0.018).rotation.z = i * 0.64;
  }
  const ocean = soundings();
  mesh(face, new T.CircleGeometry(R, 192), ocean);
  const shadow = map(128, 128, (g) => {
    const a = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    a.addColorStop(0, 'rgba(0,12,20,.97)');
    a.addColorStop(0.55, 'rgba(1,14,20,.52)');
    a.addColorStop(1, 'rgba(0,14,28,0)');
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
  });
  const shade = (at, w, h, x, y) => {
    const m = ink(0xffffff, 0.88);
    m.map = shadow;
    const o = mesh(at, new T.PlaneGeometry(w, h), m, x, y, 0.003);
    o.renderOrder = 1;
    o.raycast = () => {};
  };
  // A cue brightens a material, so give each control its own copy of shared finishes.
  function frame(g) {
    const local = new Map();
    g.traverse((o) => {
      o.userData.noFrame = true;
      const mat = o.material;
      if (mat !== dark && mat !== light && mat !== brass && mat !== steel) return;
      if (!local.has(mat)) local.set(mat, envFor(mat.clone(), mat.envMapIntensity));
      o.material = local.get(mat);
    });
  }
  function station(col, paint) {
    const g = group(face);
    const coat = finish(paint, 0.24, 0.27, 0.68);
    shade(g, 1.08, 0.96, 0.055, -0.082);
    drum(g, 0.276, 0.08, dark, 0, 0, 0.063);
    ring(g, 0.221, 0.053, coat, 0.13, 40);
    ring(g, 0.237, 0.016, light, 0.175, 40);
    drum(g, 0.186, 0.17, coat, 0, 0, 0.172);
    ring(g, 0.148, 0.022, steel, 0.256, 40);
    drum(g, 0.118, 0.032, brass, 0, 0, 0.268);
    drum(g, 0.079, 0.031, ink(col), 0, 0, 0.294, 32).renderOrder = 19;
    frame(g);
    return g;
  }
  const left = station(gold, '#ed6a24'),
    right = station(sea, '#14babc');
  const sub = group(face);
  {
    const enamel = finish('#ff9b13', 0.26, 0.24, 0.85),
      ivory = finish('#fff4d1', 0.35, 0.3, 0.78);
    const glass = envFor(new T.MeshPhysicalMaterial({ color: '#125975', roughness: 0.14, metalness: 0.52, clearcoat: 1 }), 1);
    shade(sub, 1.47, 0.98, 0.07, -0.12);
    ell(sub, 0.49, 0.228, 0.21, enamel, 0, 0, 0.234);
    box(sub, 0.12, 0.51, 0.08, 0.032, enamel, -0.39, 0, 0.23);
    for (const side of [-1, 1]) {
      const k = side * 0.186;
      ell(sub, 0.32, 0.069, 0.069, ivory, -0.066, k, 0.21);
      drum(sub, 0.072, 0.12, steel, -0.335, k, 0.21).rotation.y = PI / 2;
    }
    drum(sub, 0.17, 0.068, dark, 0.155, 0, 0.38);
    const dome = group(sub, 0.155, 0, 0.415);
    ell(dome, 0.157, 0.157, 0.125, glass, 0, 0, 0);
    ring(dome, 0.154, 0.015, light, 0.02, 32);
    box(sub, 0.12, 0.192, 0.038, 0.018, ivory, -0.137, 0, 0.433);
    box(sub, 0.076, 0.146, 0.048, 0.018, enamel, -0.137, 0, 0.44);
    for (let j = 0; j < 3; j++) box(sub, 0.028, 0.118, 0.016, 0.007, dark, -0.246 - j * 0.044, 0, 0.402 - j * 0.018);
    frame(sub);
  }
  const knob = group(face, 0, meter, 0);
  shade(knob, 0.65, 0.6, 0.02, -0.032);
  drum(knob, 0.24, 0.103, dark, 0, 0, 0.071);
  ring(knob, 0.181, 0.04, brass, 0.14, 40).renderOrder = 21;
  drum(knob, 0.138, 0.054, dark, 0, 0, 0.15, 32);
  const jewel = ink(white);
  jewel.depthTest = false;
  drum(knob, 0.067, 0.054, jewel, 0, 0, 0.17, 32).renderOrder = 22;
  frame(knob);

  // A fixed number of buffers, shared by all three coats of each stroke.
  const layers = group(face);
  const pens = {};
  function pen(name, col, width, alpha, order, max = 640, luminous = false) {
    if (innerWidth < 760) width *= 0.65; // strokes are in pixels: thinner where the plate itself is small
    const geo = new LineSegmentsGeometry();
    geo.setPositions(new Float32Array(max * 6));
    const buf = geo.attributes.instanceStart.data;
    buf.setUsage(T.DynamicDrawUsage);
    const coats = [];
    function coat(w, color, opacity, z) {
      const mat = new LineMaterial({ color, linewidth: w, transparent: true, opacity, depthTest: false, depthWrite: false, toneMapped: false });
      const o = new LineSegments2(geo, mat);
      o.frustumCulled = false;
      o.userData.noFrame = true;
      o.renderOrder = z;
      o.raycast = () => {};
      layers.add(o);
      coats.push([o, opacity]);
    }
    if (luminous) {
      coat(width + 3.6, 0x01131c, 0.55, order - 2);
      coat(width * 3.7, col, 0.14, order - 1);
    }
    coat(width, col, alpha, order);
    const pen = (pens[name] = {
      coats,
      n: 0,
      intensity: 1,
      line(a, b) {
        if (this.n >= max) throw Error('声呐线段超出缓存 ' + name);
        const k = this.n++ * 6;
        const arr = buf.array;
        arr[k] = a[0];
        arr[k + 1] = a[1];
        arr[k + 2] = 0.022;
        arr[k + 3] = b[0];
        arr[k + 4] = b[1];
        arr[k + 5] = 0.022;
      },
      path(pts) {
        for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i]);
      },
      circle([cx, cy], r, clip = false, n = 150) {
        let p = [cx + r, cy];
        for (let i = 1; i <= n; i++) {
          const a = (TAU * i) / n,
            q = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
          if (!clip || (Math.hypot(...q) < R - 0.015 && Math.hypot(...p) < R - 0.015)) this.line(p, q);
          else if (Math.hypot(...p) < R - 0.015 !== Math.hypot(...q) < R - 0.015) {
            const dx = q[0] - p[0],
              dy = q[1] - p[1],
              a = dx * dx + dy * dy,
              b = p[0] * dx + p[1] * dy;
            const inside = Math.hypot(...p) < R - 0.015;
            const u = (-b + (inside ? 1 : -1) * Math.sqrt(Math.max(0, b * b - a * (p[0] * p[0] + p[1] * p[1] - (R - 0.015) ** 2)))) / a;
            this.line(inside ? p : q, [p[0] + dx * u, p[1] + dy * u]);
          }
          p = q;
        }
      },
      flush() {
        geo.instanceCount = this.n;
        if (this.n) {
          buf.clearUpdateRanges();
          buf.addUpdateRange(0, 6 * this.n);
          buf.needsUpdate = true;
        }
        for (const [o, k] of coats) {
          o.visible = this.n > 0;
          o.material.opacity = Math.min(1, k * this.intensity);
        }
      },
    });
    return pen;
  }
  const ray1 = pen('out', gold, 3.5, 1, 12, 24, true);
  const ray2 = pen('back', sea, 3.5, 1, 12, 24, true);
  const path = pen('trace', trace, 3.5, 1, 9, 768, true);
  const guides = pen('guides', white, 1.6, 0.74, 10);
  const wave1 = pen('wave1', gold, 2.5, 0.99, 7, 540, true);
  const wave2 = pen('wave2', sea, 2.5, 0.99, 7, 540, true);
  const family1 = pen('family1', gold, 1.15, 0.32, 3, 4608);
  const family2 = pen('family2', sea, 1.15, 0.35, 3, 4608);
  const sprites = [],
    labels = [];
  const dotTex = map(128, 128, (g) => {
    const a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, c] of [
      [0, '#fff'],
      [0.265, '#fff'],
      [0.31, 'rgba(255,255,255,.69)'],
      [0.49, 'rgba(255,255,255,.25)'],
      [1, 'rgba(255,255,255,0)'],
    ])
      a.addColorStop(r, c);
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
  });
  let dots = 0,
    used = 0;
  function dot(p, col = white, k = 0.42) {
    let o = sprites[dots++];
    if (!o) {
      o = new T.Sprite(new T.SpriteMaterial({ map: dotTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      o.renderOrder = 18;
      layers.add(o);
      sprites.push(o);
    }
    o.material.color.set(col);
    o.position.set(...p, 0.024);
    o.scale.setScalar(k * 2);
    o.visible = true;
  }
  const big = innerWidth < 760 ? 1.3 : 1; // a phone shows the whole plate small
  function label(p, text, col = white, size = 0.32) {
    let s = labels[used++];
    if (!s) {
      const tex = map(384, 160, () => {});
      const m = new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
      s = new T.Sprite(m);
      s.renderOrder = 25;
      layers.add(s);
      labels.push(s);
    }
    s.visible = true;
    s.position.set(...p, 0.04);
    s.scale.set(size * 5.16 * big, size * 2.15 * big, 1);
    if (s.name === text + col) return;
    s.name = text + col;
    const g = s.material.map.image.getContext('2d');
    g.clearRect(0, 0, 384, 160);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.shadowColor = '#001220';
    g.shadowBlur = 12;
    g.fillStyle = col;
    g.lineWidth = 8;
    g.strokeStyle = '#062435';
    const sub = text.match(/^F([₁₂])$/);
    function put(t, x, y, px = 80) {
      g.font = (/[A-Za-z]/.test(t) ? 'italic ' : '') + '600 ' + px + 'px Georgia, "Times New Roman",serif';
      g.strokeText(t, x, y);
      g.fillText(t, x, y);
    }
    if (text.includes('/')) {
      const [n, d] = text.split('/');
      put(n, 192, 44, 65);
      put(d, 192, 118, 65);
      g.fillRect(155, 77, 74, 5);
    } else if (sub) {
      put('F', 175, 79);
      put(sub[1] === '₁' ? '1' : '2', 219, 104, 52);
    } else put(text, 192, 81);
    s.material.map.needsUpdate = true;
  }
  function clear() {
    for (const p of Object.values(pens)) {
      p.n = 0;
      p.intensity = 1;
    }
    sprites.forEach((o) => (o.visible = false));
    labels.forEach((o) => (o.visible = false));
    dots = used = 0;
    knob.visible = sub.visible = false;
  }
  const flush = () => Object.values(pens).forEach((p) => p.flush());
  function measure(a, x, numbers = true, slider = false) {
    ray1.line([-a, meter], [x, meter]);
    ray2.line([x, meter], [a, meter]);
    for (const k of [-a, a]) guides.line([k, meter - 0.115], [k, meter + 0.115]);
    if (numbers) {
      label([Math.max((x - a) / 2, -2.91), meter + 0.29], (a + x).toFixed(2), gold, 0.29);
      label([Math.min((x + a) / 2, 2.91), meter + 0.29], (a - x).toFixed(2), sea, 0.29);
    }
    knob.visible = slider;
    knob.position.x = x;
    if (!slider) dot([x, meter], white, 0.24);
  }
  function pins(c, angle = 0) {
    const f1 = turn([-c, 0], angle),
      f2 = turn([c, 0], angle);
    left.visible = c > 0.21;
    left.position.set(...f1, 0);
    right.position.set(...f2, 0);
    return [f1, f2];
  }
  function scan(a, c, x, lo, hi, shine = 0) {
    const [l, r] = pins(c);
    // When the two intersections pass a focus, the space between the foci
    // stays clear until tangency. At tangency the baseline itself is a ray.
    const name = (side, text, col) => {
      const offset = x * side;
      if (a - offset <= 0.78) return;
      const dx = 0.53 * T.MathUtils.smoothstep(offset, 0.14, 0.96);
      const pos = offset >= c ? [c, -0.57] : offset > 1.06 ? [c - 0.62, 0] : [c + dx, -0.49];
      label([side * pos[0], pos[1]], text, col, 0.36);
    };
    name(-1, 'F₁', gold);
    name(1, 'F₂', sea);
    const drawWave = (v, k, m, n) => {
      m.circle(l, a + v, true, k);
      n.circle(r, a - v, true, k);
    };
    for (let j = -15; j <= 15; j++) {
      const v = c * Math.sin((PI * j) / 30);
      if (v >= lo && v <= hi) drawWave(v, 144, family1, family2);
    }
    drawWave(x, 320, wave1, wave2);
    const pts = crossings(c, a + x, a - x);
    for (const p of pts) {
      ray1.line(l, p);
      ray2.line(r, p);
      dot(p, trace, 0.44);
      dot(p, white, 0.216);
    }
    if (hi - lo > 1e-8)
      for (const sign of [-1, 1]) {
        const t0 = Math.asin(lo / c),
          t1 = Math.asin(hi / c);
        let prev = null;
        for (let i = 0; i <= 180; i++) {
          const v = c * Math.sin(t0 + ((t1 - t0) * i) / 180);
          const p = equationPoint(a, c, v, sign);
          if (prev) path.line(prev, p);
          prev = p;
        }
      }
    measure(a, x, true, true);
    label([0, meter - 0.37], '2√10', white, 0.32);
    if (shine > 0) for (const p of pts) dot(p, white, 0.19 + shine * 0.39);
    for (const k of [-c, c]) {
      guides.line([k - 0.09, meter - 0.24], [k, meter - 0.17]);
      guides.line([k + 0.09, meter - 0.24], [k, meter - 0.17]);
    }
    for (const k of [-c, c]) guides.line([k, meter - 0.17], [k, meter + 0.17]);
  }
  function dispose() {
    const maps = new Set();
    stand.traverse((o) => {
      if (o.material?.map) maps.add(o.material.map);
    });
    for (const tex of maps) tex.dispose();
  }
  return { face, rig, sentence, ocean, left, right, sub, knob, clear, flush, pins, measure, scan, dot, label, pen, pens, dispose };
}
