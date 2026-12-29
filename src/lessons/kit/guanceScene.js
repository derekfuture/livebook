import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasMap } from './archBench.js';
import { drawCaption } from './richText.js';

// A bay seen from above: two survey stations A and B on the shore, a boat C out on the water. Units: km
// in the plane of the chart (instruments, boat and people are drawn larger than life).
export const scaleKM = 0.04;
export const c = 3 + Math.sqrt(3),
  rad = Math.PI / 180;
const LINE = 0.72;          // how far up the patch the baseline AB lies
export const A = [-c / 2, LINE],
  B = [c / 2, LINE];
export const gold = '#ffc83d',
  blue = '#58c4dd',
  cyan = '#5cd0b3',
  white = '#fff6e5',
  red = '#fc6255';
export const advance = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t];
export function triangle(p) {
  const x = p[0] - A[0],
    y = p[1] - A[1];
  const a = Math.hypot(x - c, y),
    b = Math.hypot(x, y);
  const alpha = Math.atan2(y, x),
    beta = Math.atan2(y, c - x);
  const gamma = Math.atan2(c * y, x * (x - c) + y * y);
  return { a, b, alpha, beta, gamma, ratios: [a / Math.sin(alpha), b / Math.sin(beta), c / Math.sin(gamma)] };
}

const W = 9.4,
  H = 8.4;
const bank = (x) => 0.97 + 0.1 * Math.cos(1.7 * x + 0.2) + 0.07 * Math.sin(3 * x) + 0.04 * Math.cos(5.1 * x);
function coast(root) {
  // Rings give the shore an irregular, solid cut edge. UVs stay in survey coordinates.
  const seg = 150,
    rings = 46,
    vertices = [],
    uv = [],
    indices = [],
    edge = [];
  function vertex(x, y, z) {
    vertices.push(x, y, z);
    uv.push(x / W + 0.5, y / H + 0.5);
  }
  vertex(0, 0, 0.23);
  for (let k = 1; k <= rings; k++) {
    for (let i = 0; i < seg; i++) {
      const t = (i / seg) * 2 * Math.PI,
        q = k / rings;
      const irregular = 0.97 + 0.018 * Math.sin(5 * t + 0.8) + 0.012 * Math.cos(9 * t) + 0.008 * Math.sin(19 * t);
      const s = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.6);
      const x = q * 4.68 * s(Math.cos(t)) * irregular,
        y = q * 4.02 * s(Math.sin(t)) * irregular;
      const land = T.MathUtils.smoothstep(bank(x) - y, 0, 0.82);
      const z = 0.25 + land * (0.11 + 0.055 * Math.sin(1.9 * x - y) * Math.cos(2 * y));
      vertex(x, y, z);
      if (k === rings) edge.push([x, y, z]);
      const n = 1 + (k - 1) * seg + i,
        next = 1 + (k - 1) * seg + ((i + 1) % seg);
      if (k === 1) indices.push(0, n, next);
      else indices.push(n - seg, n, next, next, next - seg, n - seg);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const time = { value: 0 };
  const material = new T.ShaderMaterial({
    uniforms: { clock: time },
    vertexShader: `varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 p; uniform float clock;
      float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 a){vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){
        float bank=.97+.1*cos(1.7*p.x+.2)+.07*sin(3.*p.x)+.04*cos(5.1*p.x);
        float d=p.y-bank, t=clock*.33;
        float broad=n(p*2.)*.6+n(p*6.)*.3+n(p*15.)*.1;
        float grit=n(p*125.)-.5;
        float depth=smoothstep(-.08,2.5,d+.6*broad);
        vec3 water=mix(vec3(.17,.56,.52),vec3(.035,.24,.32),depth);
        water+=vec3(.045,.075,.065)*(broad-.4)*2.;
        vec2 bend=vec2(n(p*1.8),n(p*2.6+5.7));
        float bed=n(p*4.+bend*3.)*.5+n(p*12.+bend)*.32+n(p*24.)*.18;
        water=mix(water,vec3(.17,.35,.28),.54*smoothstep(.48,.71,bed)*exp(-.5*max(0.,d)));
        float net=abs(n(p*vec2(13.,20.)+bend*4.+t*.11)-.5);
        water+=vec3(.10,.14,.095)*(1.-smoothstep(.012,.068,net))*exp(-1.6*max(0.,d));
        float ripple=sin(p.y*67.+p.x*9.+n(p*vec2(4.,8.))*8.+t*2.);
        water+=vec3(.15,.18,.16)*pow(max(0.,ripple),12.)*smoothstep(.40,.72,n(p*vec2(7.,13.)+t*.1));
        float wave=sin(d*50.+n(p*7.)*3.-t*2.4);
        water+=vec3(.39,.39,.32)*smoothstep(.25,.98,wave)*exp(-8.*abs(d-.06));
        vec3 sand=mix(vec3(.51,.42,.29),vec3(.79,.70,.51),broad)+grit*.09;
        float grass=smoothstep(.34,.95,-d+.5*broad+.14*sin(3.*p.x+p.y));
        float tuft=n(p*vec2(38.,52.)+bend*6.), field=n(p*1.1+4.);
        vec3 green=mix(vec3(.31,.42,.21),vec3(.55,.60,.32),broad*1.15);
        green=mix(green,vec3(.63,.60,.36),.55*smoothstep(.5,.85,field));
        green*=.86+.26*tuft;
green=mix(green,vec3(.36,.47,.24),.6*smoothstep(.35,.7,n(p*.9+21.)));
        float lane=abs(p.x+3.2+.35*sin(p.y*1.3)-.12*p.y);
        green=mix(green,vec3(.74,.66,.47)+grit*.05,.7*(1.-smoothstep(.03,.09,lane))*step(p.y,.45));
        vec3 land=mix(sand,green+grit*.05,grass);
        float path=abs(p.y-bank+.46+.07*sin(2.*p.x));
        land=mix(land,vec3(.78,.69,.49)+grit*.05,.6*(1.-smoothstep(.02,.075,path)));
        gl_FragColor=vec4(mix(land,water,smoothstep(-.07,.015,d+.035*(broad-.4))),1.);
      }`,
  });
  root.add(new T.Mesh(geometry, material));
  const pos = [],
    colors = [];
  const bands = ['#333c39', '#655e49', '#a99c79'];
  for (let i = 0; i < seg; i++) {
    const a = edge[i],
      b = edge[(i + 1) % seg];
    for (let j = 0; j < 3; j++) {
      const h = (v, l) => (l === 0 ? 0.012 : l === 3 ? v[2] : v[2] * (l === 1 ? 0.34 : 0.75) + 0.017 * Math.sin(v[0] * 4 + v[1]));
      const col = new T.Color(bands[j]).multiplyScalar(0.87 + 0.1 * Math.sin(i * 0.61));
      for (const [v, l] of [
        [a, j],
        [b, j],
        [a, j + 1],
        [a, j + 1],
        [b, j],
        [b, j + 1],
      ]) {
        pos.push(v[0], v[1], h(v, l));
        colors.push(col.r, col.g, col.b);
      }
    }
  }
  const side = new T.BufferGeometry();
  side.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  side.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  root.add(new T.Mesh(side, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  let seed = 642;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const stones = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ roughness: 1 }), 250);
  const dummy = new T.Object3D(),
    color = new T.Color();
  for (let i = 0; i < stones.count; i++) {
    const x = (rand() - 0.5) * 8.1,
      y = bank(x) + (rand() - 0.46) * 0.35;
    const r = 0.018 + rand() ** 3 * 0.077;
    dummy.position.set(x, y, 0.25 + r * 0.18);
    dummy.rotation.set(rand() * 0.3, rand(), rand() * 6);
    dummy.scale.set(r * (1 + rand()), r * 0.73, r * 0.5);
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);
    stones.setColorAt(i, color.setHSL(0.11, 0.11, 0.36 + rand() * 0.27));
  }
  root.add(stones);
  // Trees and bushes round the edge of the field, clear of the ground the figure is drawn on.
  const spots = [];
  for (let i = 0; i < 900 && spots.length < 150; i++) {
    const x = (rand() - 0.5) * 8.6,
      y = -3.75 + rand() * 4.1;
    const e = Math.hypot(x / 4.35, y / 3.75);
    if (e > 0.97 || Math.hypot(x, y + 0.65) < 3.2 || (Math.abs(x) > 2.4 && y > -0.35) || (y < -2.1 && y > -3.3)) continue;
    spots.push([x, y, 0.06 + 0.075 * rand()]);
  }
  const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshStandardMaterial({ roughness: 1 }), spots.length * 3);
  const shadows = new T.InstancedMesh(new T.CircleGeometry(1, 18), new T.MeshBasicMaterial({ color: 0x1c2a12, transparent: true, opacity: 0.3, depthWrite: false }), spots.length);
  spots.forEach(([x, y, r], i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x + r * 0.5, y + r * 0.45, 0.425);
    dummy.scale.set(r * 1.25, r * 1.05, 1);
    dummy.updateMatrix();
    shadows.setMatrixAt(i, dummy.matrix);
    for (let k = 0; k < 3; k++) {
      const q = r * (1 - 0.24 * k);
      dummy.position.set(x + (rand() - 0.5) * r * 0.9, y + (rand() - 0.5) * r * 0.9, 0.4 + r * (0.25 + 0.3 * k));
      dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
      dummy.scale.set(q, q * 0.95, q * 0.6);
      dummy.updateMatrix();
      crowns.setMatrixAt(i * 3 + k, dummy.matrix);
      crowns.setColorAt(i * 3 + k, color.setHSL(0.25 + 0.05 * rand(), 0.42 + 0.1 * rand(), 0.1 + 0.035 * k + 0.03 * rand()));
    }
  });
  root.add(shadows, crowns);
  return time;
}

function solid(parent, geo, color, x, y, z, metalness = 0) {
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: metalness ? 0.36 : 0.79, metalness }));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const box = (parent, w, d, h, color, x, y, z) => solid(parent, new T.BoxGeometry(w, d, h), color, x, y, z);
const cyl = (parent, top, bottom, h, color, x, y, z, metal = 0) =>
  solid(parent, new T.CylinderGeometry(top, bottom, h, 36).rotateX(Math.PI / 2), color, x, y, z, metal);
const brass = 0xbc8846;
function station(root, p, side) {
  const base = new T.Group();
  root.add(base);
  base.position.set(...p, 0);
  box(base, 0.46, 0.82, 0.19, 0xb1aaa0, 0, -0.3, 0.34);
  cyl(base, 0.27, 0.32, 0.2, 0xfff4d8, 0, 0, 0.46);
  cyl(base, 0.238, 0.25, 0.035, 0x506260, 0, 0, 0.57);
  const ticks = [];
  for (let k = 0; k < 44; k++) {
    const t = (k * Math.PI) / 22,
      r = 0.211;
    ticks.push(
      new T.BoxGeometry(0.008, k % 4 ? 0.029 : 0.058, 0.008).rotateZ(t - Math.PI / 2).translate(r * Math.cos(t), r * Math.sin(t), 0.593),
    );
  }
  solid(base, mergeGeometries(ticks), 0xe8ddbf, 0, 0, 0);
  ticks.forEach((g) => g.dispose());
  const dial = new T.Group();
  base.add(dial);
  dial.position.z = 0.62;
  cyl(dial, 0.11, 0.15, 0.074, brass, 0, 0, 0.018, 0.52);
  for (const y of [-0.075, 0.075]) box(dial, 0.075, 0.034, 0.13, brass, 0, y, 0.1);
  const tube = cyl(dial, 0.061, 0.071, 0.48, brass, 0.032, 0, 0.155, 0.52);
  tube.rotation.y = Math.PI / 2;
  const lens = cyl(dial, 0.064, 0.064, 0.04, 0x183849, 0.285, 0, 0.155, 0.4);
  lens.rotation.y = Math.PI / 2;
  const eye = cyl(dial, 0.046, 0.048, 0.065, 0x374643, -0.23, 0, 0.155, 0.3);
  eye.rotation.y = Math.PI / 2;
  // A low, whitewashed station beside the actual bearing pivot.
  box(base, 0.51, 0.42, 0.33, 0xe7dfc8, side, -0.52, 0.52);
  box(base, 0.57, 0.48, 0.055, 0x5b7472, side, -0.52, 0.71);
  for (const x of [-0.135, 0.135]) box(base, 0.13, 0.014, 0.12, 0x305564, side + x, -0.738, 0.55);
  for (const f of [-1, 1]) {
    const roof = box(base, 0.59, 0.275, 0.028, 0x667976, side, -0.52 + f * 0.122, 0.774);
    roof.rotation.x = -f * 0.34;
  }
  return { dial };
}

// The surveyor: straw hat, blue coat, and the theodolite on its tripod turning towards what is sighted.
function surveyor(root) {
  const who = new T.Group();
  root.add(who);
  const dial = new T.Group();
  who.add(dial);
  dial.position.z = 0.62;
  for (let k = 0; k < 3; k++) {
    const t = (k * 2 * Math.PI) / 3 + 0.5,
      leg = cyl(who, 0.016, 0.02, 0.42, 0x8a5a2e, 0.085 * Math.cos(t), 0.085 * Math.sin(t), 0.43);
    leg.rotation.set(0.42 * Math.sin(t), -0.42 * Math.cos(t), 0);
  }
  cyl(dial, 0.1, 0.12, 0.05, brass, 0, 0, 0.0, 0.5);
  const tube = cyl(dial, 0.055, 0.064, 0.4, brass, 0.03, 0, 0.09, 0.5);
  tube.rotation.y = Math.PI / 2;
  const lens = cyl(dial, 0.058, 0.058, 0.04, 0x183849, 0.24, 0, 0.09, 0.4);
  lens.rotation.y = Math.PI / 2;
  const man = new T.Group();
  dial.add(man);
  man.position.set(-0.36, 0, -0.62);
  for (const y of [-0.05, 0.05]) cyl(man, 0.04, 0.045, 0.2, 0x4a4238, 0, y, 0.4);
  const coat = solid(man, new T.SphereGeometry(0.13, 20, 14), 0x2f5f8f, 0, 0, 0.6);
  coat.scale.set(0.78, 1, 1.25);
  for (const y of [-0.12, 0.12]) {
    const arm = solid(man, new T.CapsuleGeometry(0.036, 0.17, 4, 10).rotateZ(-Math.PI / 2), 0x2f5f8f, 0.12, y * 0.85, 0.66);
    arm.rotation.z = -y * 2.6;
  }
  solid(man, new T.SphereGeometry(0.075, 18, 12), 0xe2b48c, 0.02, 0, 0.8);
  cyl(man, 0.15, 0.16, 0.018, 0xe9cf8c, 0.01, 0, 0.845);
  cyl(man, 0.07, 0.085, 0.07, 0xe3c67d, 0.01, 0, 0.885);
  cyl(man, 0.0865, 0.0865, 0.02, 0xb4452f, 0.01, 0, 0.862);
  const pick = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.8, 16).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ visible: false }));
  pick.position.set(0, 0, 0.6);
  pick.userData.pick = true;
  who.add(pick);
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.8),
    new T.MeshBasicMaterial({
      map: canvasMap(64, 64, (g) => {
        const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
        r.addColorStop(0, 'rgba(20,24,12,.55)');
        r.addColorStop(1, 'rgba(20,24,12,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 64, 64);
      }),
      transparent: true,
      depthWrite: false,
    }),
  );
  shade.position.set(0.06, 0.05, 0.42);
  shade.renderOrder = 1;
  who.add(shade);
  return { who, dial, parts: [dial] };
}

function launch(root) {
  const ship = new T.Group();
  root.add(ship);
  const shape = new T.Shape();
  shape.moveTo(-0.27, -0.102);
  shape.quadraticCurveTo(-0.35, 0, -0.27, 0.102);
  shape.bezierCurveTo(-0.08, 0.151, 0.19, 0.14, 0.355, 0);
  shape.bezierCurveTo(0.21, -0.14, -0.09, -0.15, -0.27, -0.102);
  const hull = new T.ExtrudeGeometry(shape, { depth: 0.074, bevelThickness: 0.016, bevelSize: 0.013, bevelSegments: 2, curveSegments: 20 });
  solid(ship, hull, 0xefe7cb, 0, 0, 0);
  const deck = solid(ship, new T.ShapeGeometry(shape), 0xb88c57, -0.008, 0, 0.092);
  deck.scale.set(0.93, 0.89, 1);
  box(ship, 0.21, 0.16, 0.064, 0xfff6d9, -0.025, 0, 0.127);
  box(ship, 0.22, 0.163, 0.055, 0x365862, -0.035, 0, 0.168);
  box(ship, 0.25, 0.187, 0.023, 0xf8e6b9, -0.043, 0, 0.202);
  cyl(ship, 0.012, 0.014, 0.14, brass, -0.06, 0, 0.278);
  const ring = solid(ship, new T.TorusGeometry(0.044, 0.012, 7, 20), 0xd36139, -0.21, 0, 0.112);
  ring.scale.z = 0.7;
  return ship;
}

const INK_Z = 0.61;
function surveyInk(root) {
  const px = 160,
    canvas = document.createElement('canvas');
  canvas.width = W * px;
  canvas.height = H * px;
  const g = canvas.getContext('2d'),
    texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  const plane = new T.Mesh(
    new T.PlaneGeometry(W, H),
    new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false }),
  );
  plane.position.z = INK_Z;
  plane.renderOrder = 3;
  root.add(plane);
  const labels = [];
  // Keep a copy of the last displayed survey while the next tool draws its lines.
  const previous = document.createElement('canvas');
  previous.width = canvas.width;
  previous.height = canvas.height;
  const prev = previous.getContext('2d');
  function clear() {
    labels.length = 0;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(px, 0, 0, -px, canvas.width / 2, canvas.height / 2);
    g.lineCap = g.lineJoin = 'round';
  }
  function stroke(path, col, width = 0.034, dash = false) {
    g.save();
    if (dash) g.setLineDash([0.082, 0.085]);
    g.strokeStyle = 'rgba(10,33,40,.65)';
    g.lineWidth = width + 0.025;
    g.stroke(path);
    g.shadowColor = col;
    g.shadowBlur = dash ? 1 : 6;
    g.lineWidth = width;
    g.strokeStyle = col;
    g.stroke(path);
    if (!dash) {
      g.shadowBlur = 0;
      g.lineWidth = width * 0.28;
      g.strokeStyle = '#fff7d4';
      g.stroke(path);
    }
    g.restore();
  }
  function line(p, q, col, width, dash) {
    const path = new Path2D();
    path.moveTo(...p);
    path.lineTo(...q);
    stroke(path, col, width, dash);
  }
  function arc(p, r, start, end, col, width, dash) {
    const path = new Path2D();
    path.arc(...p, r, start, end);
    stroke(path, col, width, dash);
  }
  function dot(p, col, r = 0.054) {
    g.save();
    g.fillStyle = col;
    g.shadowColor = col;
    g.shadowBlur = 8;
    g.beginPath();
    g.arc(...p, r, 0, 2 * Math.PI);
    g.fill();
    g.restore();
  }
  function label(p, value, col = white, size = 0.231, italic = false) {
    labels.push(() => {
      g.save();
      g.translate(...p);
      g.scale(1, -1);
      g.font = (italic ? 'italic ' : '') + '600 ' + size + 'px "Times New Roman","Songti SC",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = 0.06;
      g.strokeStyle = 'rgba(16,40,38,.82)';
      g.strokeText(value, 0, 0);
      g.fillStyle = col;
      g.fillText(value, 0, 0);
      g.restore();
    });
  }
  function fraction(x, y, n, d, col, size = 0.27) {
    label([x, y + size * 0.62], n, col, size, true);
    label([x, y - size * 0.58], d, col, size * 0.92);
    line([x - size * 1.15, y], [x + size * 1.15, y], col, 0.02);
  }
  // A square corner at p, between the directions to q and r.
  function corner(p, q, r, col, size = 0.24) {
    const u = (v) => {
      const l = Math.hypot(v[0] - p[0], v[1] - p[1]) || 1;
      return [((v[0] - p[0]) / l) * size, ((v[1] - p[1]) / l) * size];
    };
    const e = u(q),
      f = u(r);
    line([p[0] + e[0], p[1] + e[1]], [p[0] + e[0] + f[0], p[1] + e[1] + f[1]], col, 0.024);
    line([p[0] + f[0], p[1] + f[1]], [p[0] + e[0] + f[0], p[1] + e[1] + f[1]], col, 0.024);
  }
  // Short strokes of light flying out of a point; t runs 0 → 1.
  function burst(p, t, col, size = 1) {
    if (!(t > 0 && t < 1)) return;
    for (let k = 0; k < 14; k++) {
      const v = [Math.cos(k * 0.449 + 0.16), Math.sin(k * 0.449 + 0.16)],
        r = (0.14 + 0.5 * t) * size;
      line(advance(p, v, r), advance(p, v, r + 0.2 * (1 - t) * size), col, 0.03 * (1 - t) + 0.002);
    }
  }
  function fill(points, col) {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = col;
    g.fill();
  }
  return {
    clear,
    line,
    arc,
    dot,
    label,
    fill,
    fraction,
    corner,
    burst,
    capture() {
      prev.clearRect(0, 0, canvas.width, canvas.height);
      prev.drawImage(canvas, 0, 0);
    },
    finish(blend = 1) {
      labels.forEach((f) => f());
      if (blend < 1) {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'destination-in';
        g.fillStyle = 'rgba(0,0,0,' + blend + ')';
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1 - blend;
        g.drawImage(previous, 0, 0);
        g.restore();
      }
      texture.needsUpdate = true;
    },
  };
}

export function makeCoast(group) {
  const ground = new T.Group();
  ground.rotation.x = -Math.PI / 2;
  ground.scale.setScalar(scaleKM);
  group.add(ground);
  const time = coast(ground),
    left = station(ground, A, -0.72),
    right = station(ground, B, 0.72);
  const boat = launch(ground),
    ink = surveyInk(ground),
    man = surveyor(ground);
  const boatPick = new T.Mesh(new T.BoxGeometry(0.95, 0.7, 0.5), new T.MeshBasicMaterial({ visible: false }));
  boatPick.position.z = 0.15;
  boatPick.userData.pick = true;
  boat.add(boatPick);
  // Things to take hold of or tap along a line of the chart, and at the boat's angle.
  const touchable = (geo, parent = ground) => {
    const o = new T.Mesh(geo, new T.MeshBasicMaterial({ visible: false }));
    o.userData.pick = true;
    o.visible = parent !== ground;
    parent.add(o);
    return o;
  };
  const side = () => {
    const g = new T.Group();
    ground.add(g);
    g.userData.line = touchable(new T.BoxGeometry(1, 0.62, 0.2), g);
    return g;
  };
  const sight = touchable(new T.BoxGeometry(1, 0.42, 0.2)),
    tapA = side(),
    tapB = side(),
    tapC = touchable(new T.CylinderGeometry(0.62, 0.62, 0.5, 20).rotateX(Math.PI / 2));
  // Along a line from p to q; `ear` also covers the letter beside it.
  function lay(o, p, q, ear) {
    if (ear) {
      o.userData.ear = o.userData.ear || touchable(new T.CylinderGeometry(0.48, 0.48, 0.2, 18).rotateX(Math.PI / 2), o);
      o.position.set(0, 0, 0);
      o.userData.ear.position.set(...ear, INK_Z);
      o = o.userData.line;
    }
    o.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, INK_Z);
    o.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]);
    o.scale.x = Math.hypot(q[0] - p[0], q[1] - p[1]);
  }
  const captionTexture = canvasMap(1500, 176, () => {}),
    ctx = captionTexture.image.getContext('2d');
  const sign = new T.Mesh(
    new T.PlaneGeometry(8.1, 0.95),
    new T.MeshBasicMaterial({ map: captionTexture, transparent: true, toneMapped: false }),
  );
  sign.position.set(0, -4.55, 0.3);
  sign.rotation.x = 0.14;
  ground.add(sign);
  // The finding or the question above, what to do below it.
  const row = document.createElement('canvas');
  row.width = 1500;
  function engrave(big, small) {
    ctx.clearRect(0, 0, 1500, 176);
    ctx.fillStyle = '#24393a';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(2, 2, 1496, 172, 16) : ctx.rect(2, 2, 1496, 172);
    ctx.fill();
    ctx.strokeStyle = '#a89b75';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 11, 1476, 154);
    const put = (text, h, y, size, two, color) => {
      row.height = h;
      drawCaption(row.getContext('2d'), text, 1500, h, { size, two, margin: 60, color, family: '"Times New Roman","Songti SC","STSong",serif' });
      ctx.drawImage(row, 0, y);
    };
    if (small) {
      put(big, 100, 12, 56, 47, '#fff6df');
      put(small, 62, 100, 41, 32, '#d9d2ba');
    } else put(big, 150, 13, 56, 48, '#fff6df');
    captionTexture.needsUpdate = true;
  }
  const frame = new T.Mesh(new T.BoxGeometry(0.376, 0.042, 0.366), new T.MeshBasicMaterial({ visible: false }));
  frame.position.set(0, 0.021, 0.02);
  frame.raycast = () => {};
  group.add(frame);
  return {
    ground,
    ink,
    boat,
    man,
    sight,
    tapA,
    tapB,
    tapC,
    lay,
    left,
    right,
    engrave,
    update(t) {
      time.value = t;
    },
    dispose() {
      const maps = new Set();
      ground.traverse((o) => {
        if (o.material?.map) maps.add(o.material.map);
      });
      maps.forEach((m) => m.dispose());
    },
  };
}
