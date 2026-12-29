// A weaver's stretching frame standing on the page. Local XY is the cloth, z comes towards the reader.
// All cloth on it is one shader over one brocade: columns are days, the hem is a staircase of 尺.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor, wood } from './type.js';
import { paintBrocade } from './dengchaBrocade.js';
import { W, H, U, TOP, A1, DAYS } from './dengchaMath.js';

export const GOLD = '#ffc83d',
  BLUE = '#58c4dd',
  TEAL = '#5cd0b3',
  WHITE = '#fff8e6';
export const LEAN = (38 * Math.PI) / 180;
export const RAIL = 5.72; // the shuttle's track
const WORD_Y = -6.42,
  WORD_W = 17.3,
  WORD_H = 2.3;
export const shuttleX = (n) => (n / DAYS - 0.5) * W;

const COMMON = `
  uniform float n, was, mixK, an;
  float hemOf(float k, float m){ return ${A1.toFixed(1)} + (an - ${A1.toFixed(1)}) * clamp(k, 0., m-1.) / (m-1.); }
  float hemAt(float k, float x){
    float h = hemOf(k, n);
    if (mixK < 1.) h = mix(hemOf(floor(min(x,.99999)*was), was), h, mixK);
    return h;
  }`;
const VERTEX = `${COMMON}
  attribute vec3 cell;
  uniform vec4 strip[${DAYS}];
  uniform float swing, lift, bend, reach; uniform vec2 slip;
  varying vec2 q, at; varying float vk, bank, upright;
  void main(){
    float k = cell.x, x = k + .5 < n ? (k + cell.y)/n : 1.;
    vk = min(k, n-1.);
    // Only as much cloth as there is: nothing is drawn below the hem (the missing part draws down to its line).
    float len = reach > 0. ? reach : mixK < 1. ? 6. : hemOf(vk, n) + .03;
    q = vec2(x, cell.z*len);
    vec2 p = vec2((x-.5)*${W.toFixed(1)}, ${TOP.toFixed(3)} - q.y*${U.toFixed(2)});
    vec4 s = strip[int(k)]; float spin = swing;
    float z = 0.;
    if (k + .5 < n && (abs(s.z) + abs(s.w) + abs(s.x) + abs(s.y)) > 1e-4) {
      vec2 c = vec2(((k+.5)/n-.5)*${W.toFixed(1)}, ${TOP.toFixed(3)} - hemOf(k,n)*${(U / 2).toFixed(3)});
      vec2 r = p - c;
      float a = cos(s.z), b = sin(s.z);
      z = s.w + s.w*.12*r.y;
      p = c + s.xy + vec2(a*r.x - b*r.y, b*r.x + a*r.y); spin += s.z;
    }
    // A cloth in the hand sags away from its middle and follows the hand a little late.
    float far = length(p)/9.4, late = swing - bend*far*far;
    float a = cos(late), b = sin(late);
    p = vec2(a*p.x - b*p.y, b*p.x + a*p.y) + slip;
    z += lift*(1. - .32*far*far + .1*sin(p.x*.8 + p.y*.6));
    bank = bend; at = p; upright = cos(spin);
    gl_Position = projectionMatrix*modelViewMatrix*vec4(p, position.z + z, 1.);
  }`;
const CLOTH = `${COMMON}
  uniform sampler2D map;
  uniform float t, y0, y1, level, cue, cueK, cord, seam, sweep, swing, dim, low;
  varying vec2 q, at; varying float vk, bank, upright;
  void main(){
    if (at.y < low) discard;
    float k = floor(vk+.5), h = min(hemAt(k, q.x), y1);
    float d = (h - q.y)*${U.toFixed(2)}, e = (q.y - y0)*${U.toFixed(2)};
    float aa = max(fwidth(q.y)*${U.toFixed(2)}*.6, 1e-4);
    float cover = smoothstep(-aa, aa, min(d, e + aa));
    if (cover < .01) discard;
    vec2 p = vec2(q.x*${W.toFixed(1)}, q.y*${U.toFixed(2)});
    vec2 T = p*vec2(34., 28.);
    vec2 fw = fwidth(T);
    float fine = 1. - smoothstep(.45, .95, max(fw.x, fw.y));
    vec2 uv = vec2(q.x, 1. - q.y/6.);
    vec2 cellUv = (floor(T)+.5)/vec2(34., 28.)/vec2(${W.toFixed(1)}, ${H.toFixed(2)});
    cellUv.y = 1. - cellUv.y;
    vec3 c = texture2DGradEXT(map, mix(uv, cellUv, fine*.85), dFdx(uv), dFdy(uv)).rgb;
    float lum = dot(c, vec3(.3,.55,.15));
    // Threads: raised warp ribs, crossed by the weft.
    vec2 th = sin(3.14159*fract(T));
    float weave = mix(1., .74 + .26*th.x + .1*(th.y-.6), fine*.85);
    // Silk: slow folds, and a sheen that runs along the warp.
    // Lit where it lies, not where it was woven: two cloths side by side share one light.
    vec2 l = vec2(at.x + 8.5, ${TOP.toFixed(3)} - at.y);
    float f = sin(l.x*.82 + .7*sin(l.y*.42 + t*.16)) + .5*sin(l.x*2.1 - l.y*.5 + t*.11);
    float edge = abs(fract(q.x*n)-.5)*2., w = ${W.toFixed(1)}/n, gap = (1.-edge)*w*.5;
    float roll = (fract(q.x*n)-.5)*2.*upright;
    float light = .93 + .07*f - .06*roll*edge*edge - bank*.02*(p.x-8.5);
    float gloss = mix(.55, 1.15, smoothstep(.12, .75, lum));
    float s = pow(.5+.5*sin(l.x*.47 - l.y*.2 + .5*f + t*.1), 9.);
    c *= light*weave;
    c += c*s*.3*gloss*(1.-.45*lum) + vec3(.95,.83,.7)*s*.04*gloss;
    c *= 1. - mix(.3, .6, cord)*(1.-smoothstep(.0, .045 + .012*min(w,2.), gap));
    c *= .7 + .3*smoothstep(0., .5, l.y);
    // The hem is bound with one bright cord.
    c = mix(c, vec3(.98,.86,.62)*(.75+.35*th.x), cord*.85*(1. - smoothstep(.03, .055, abs(d-.05))));
    // Longer than the level: warm.
    if (level < 6. && q.y > level) c = mix(c, vec3(1.,.72,.2), .42);
    // Light running over the brocade when something fits.
    float band = l.x - l.y*.45 - sweep;
    c += (vec3(1.,.86,.62)*.36 + c*.5)*exp(-band*band*.9);
    if (seam > 0.) c += vec3(1.,.82,.5)*exp(-d*d*mix(420., 60., smoothstep(.42, 1., seam)))*seam*(sweep < -50. ? 1. : max(.42, smoothstep(1., -.5, band)));
    c *= 1. - dim;
    float now = cueK < 0. || abs(k-cueK) < .5 ? cue : 0.;
    c += now*(2.*sqrt(max(c, 0.)) + now);
    gl_FragColor = vec4(c, cover);
  }`;
// The same cloth again as its own soft shadow.
const SHADE = `${COMMON}
  uniform float y0, y1, dark, low;
  varying vec2 q, at; varying float vk, bank, upright;
  void main(){
    if (at.y < low) discard;
    float k = floor(vk+.5), h = min(hemAt(k, q.x), y1);
    float d = (h - q.y)*${U.toFixed(2)}, e = (q.y-y0)*${U.toFixed(2)};
    float side = min(q.x, 1.-q.x)*${W.toFixed(1)};
    float a = smoothstep(-.02, .3, d)*smoothstep(-.02, .3, side)*smoothstep(-.02,.2,e);
    if (a < .01) discard;
    gl_FragColor = vec4(.01, .0, .015, a*dark);
  }`;
// What is missing: between the hem and a line. Bricks of one common difference, or a plain veil.
const GHOST = `${COMMON}
  uniform float to, brick, show, k0; uniform vec3 tint;
  varying vec2 q, at; varying float vk, bank, upright;
  void main(){
    float k = floor(vk+.5), h = hemAt(k, q.x);
    if (q.y < h || q.y > to) discard;
    float w = ${W.toFixed(1)}/n, x = fract(q.x*n), gx = min(x, 1.-x)*w;
    float px = fwidth(q.x)*${W.toFixed(1)}, py = fwidth(q.y)*${U.toFixed(2)};
    float line = 1. - smoothstep(px*.5, px*1.4, gx);
    float a = .3;
    vec3 c = tint;
    if (brick > .001) {
      float u = (to - q.y)/brick, gy = min(fract(u), 1.-fract(u))*brick*${U.toFixed(2)};
      line = max(line, 1. - smoothstep(py*.5, py*1.4, gy));
      float odd = mod(floor(u) + k, 2.);
      a = .5 + .16*odd;
      c = mix(c*.72, vec3(.93,1.,.97), line*.6);
      a = mix(a, .95, line*.7);
    }
    float on = smoothstep(0., .12, show*1.12 - (1.-q.x));
    gl_FragColor = vec4(c, a*on);
  }`;

const canvasMap = (w, h, paint) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
function rand(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---- Setting mathematics: roman digits, italic letters, subscripts and stacked fractions on one line ----
const FAMILY = '"Times New Roman","Songti SC","STSong","Noto Serif CJK SC",serif';
function parse(html) {
  const out = [],
    re = /<span class="ac-fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>|<sub>(.*?)<\/sub>|<[^>]+>|([^<]+)/g;
  for (const m of String(html || '').matchAll(re)) {
    if (m[1] !== undefined) out.push({ frac: [parse(m[1]), parse(m[2])] });
    else if (m[3] !== undefined) out.push({ sub: m[3] });
    else if (m[4]) for (const run of m[4].match(/[a-zA-Z]+|[^a-zA-Z]+/g)) out.push({ text: run, it: /[a-zA-Z]/.test(run) });
  }
  return out;
}
function setLine(g, parts, x, y, px, weight, dry) {
  const x0 = x;
  for (const p of parts) {
    if (p.frac) {
      const fp = px * 0.68,
        w = Math.max(...p.frac.map((f) => setLine(g, f, 0, 0, fp, weight, true)));
      x += px * 0.08;
      if (!dry) {
        p.frac.forEach((f, i) => setLine(g, f, x + (w - setLine(g, f, 0, 0, fp, weight, true)) / 2, y + (i ? 0.42 : -0.4) * px, fp, weight));
        g.fillRect(x - px * 0.03, y - px * 0.03, w + px * 0.06, Math.max(2, px * 0.045));
      }
      x += w + px * 0.08;
    } else {
      const size = p.sub ? px * 0.62 : px;
      g.font = `${p.it ? 'italic ' : ''}${weight} ${size}px ${FAMILY}`;
      if (p.sub) {
        const w0 = x;
        for (const run of p.sub.match(/[a-zA-Z]+|[^a-zA-Z]+/g)) {
          g.font = `${/[a-zA-Z]/.test(run) ? 'italic ' : ''}${weight} ${size}px ${FAMILY}`;
          if (!dry) g.fillText(run, x, y + px * 0.2);
          x += g.measureText(run).width;
        }
        x = Math.max(x, w0) + px * 0.04;
      } else {
        if (!dry) g.fillText(p.text, x, y);
        x += g.measureText(p.text).width;
      }
    }
  }
  return x - x0;
}

export function makeLoom(root) {
  const trash = [];
  const keep = (x) => (trash.push(x), x);
  const rig = new T.Group();
  rig.rotation.x = -LEAN;
  root.add(rig);
  const face = new T.Group();
  rig.add(face);
  const add = (at, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(keep(geo), mat);
    o.position.set(x, y, z);
    at.add(o);
    return o;
  };
  const cast = (o) => ((o.castShadow = o.receiveShadow = true), o);

  // ---- Timber and brass ----
  const grain = wood({ base: '#6b3517', dark: '#2a1006', light: '#a3632f', rings: 70, seed: 19, contrast: 1.2 });
  const timber = keep(envFor(new T.MeshStandardMaterial({ map: grain, roughness: 0.5, metalness: 0.02, color: '#b57a50' }), 0.16));
  const upright = keep(timber.clone());
  upright.map = keep(grain.clone());
  upright.map.rotation = Math.PI / 2;
  upright.map.repeat.set(1, 1);
  envFor(upright, 0.16);
  const brass = keep(envFor(new T.MeshStandardMaterial({ color: '#d2a052', metalness: 0.88, roughness: 0.28 }), 1));
  const bar = (at, w, h, d, r, mat, x, y, z) => cast(add(at, new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z));
  const rod = (at, r, len, mat, x, y, z, n = 40) => cast(add(at, new T.CylinderGeometry(r, r, len, n).rotateZ(Math.PI / 2), mat, x, y, z));

  // An open frame: the warp is stretched from roller to roller, two threads to a day, and the page shows through.
  const warp = new T.InstancedMesh(keep(new T.CylinderGeometry(0.032, 0.032, 9.1, 6)), keep(new T.MeshStandardMaterial({ color: '#f4e6c4', roughness: 0.6 })), 2 * DAYS);
  const put = new T.Matrix4();
  for (let k = 0; k < 2 * DAYS; k++) warp.setMatrixAt(k, put.makeTranslation(((k + 0.5) / (2 * DAYS) - 0.5) * W, 0, -0.06));
  warp.castShadow = true;
  warp.raycast = () => {};
  rig.add(warp);
  const POST = 9.16;
  for (const s of [-1, 1]) {
    bar(rig, 0.72, 15, 0.62, 0.12, upright, s * POST, -0.98, 0.02);
    add(rig, new T.SphereGeometry(0.3, 28, 18), brass, s * POST, 6.72, 0.02).castShadow = true;
    // The strut behind: from the post's middle down to the page.
    const strut = bar(root, 0.46, 10.0, 0.4, 0.1, upright, s * POST, 4.35, -3.1);
    strut.rotation.x = 0.63;
  }
  // The roller the first cloth comes off, wound with the same brocade.
  const paint = paintBrocade(120);
  const map = keep(new T.CanvasTexture(paint));
  map.colorSpace = T.NoColorSpace;
  map.anisotropy = 8;
  map.generateMipmaps = true;
  const wound = keep(new T.CanvasTexture(paint));
  wound.colorSpace = T.SRGBColorSpace;
  wound.wrapS = wound.wrapT = T.RepeatWrapping;
  wound.rotation = -Math.PI / 2;
  wound.repeat.set(1, 0.3);
  const silk = keep(envFor(new T.MeshStandardMaterial({ map: wound, roughness: 0.42, metalness: 0.05 }), 0.5));
  rod(rig, 0.4, 17.05, silk, 0, 4.52, 0.2);
  rod(rig, 0.34, 17.05, timber, 0, -4.5, 0.16);
  for (const y of [4.52, -4.5]) for (const s of [-1, 1]) rod(rig, 0.46, 0.2, brass, s * 8.62, y, 0.18);

  // The rail with one notch a day. The columns of thirty days end exactly under its notches.
  bar(rig, 18.9, 0.92, 0.5, 0.12, timber, 0, RAIL - 0.02, 0.05);
  const railMap = keep(
    canvasMap(2048, 100, (g, w, h) => {
      const X = (n) => ((shuttleX(n) + 8.75) / 17.5) * w;
      g.fillStyle = 'rgba(14,7,4,.72)';
      g.beginPath();
      g.moveTo(X(3.6), 16);
      g.lineTo(X(30.35), 16);
      g.arc(X(30.35), 28, 12, -Math.PI / 2, Math.PI / 2);
      g.lineTo(X(3.6), 40);
      g.arc(X(3.6), 28, 12, Math.PI / 2, 1.5 * Math.PI);
      g.fill();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffe9b8';
      g.font = `italic 700 58px ${FAMILY}`;
      g.fillText('n', X(2.4), 30);
      for (let n = 4; n <= DAYS; n++) {
        const five = n % 5 === 0;
        g.fillStyle = five ? '#ffe9b8' : 'rgba(255,226,170,.6)';
        g.fillRect(X(n) - (five ? 2 : 1), 46, five ? 4 : 2, five ? 13 : 8);
        if (five) {
          g.font = `700 36px ${FAMILY}`;
          g.fillText(String(n), X(n), 79);
        }
      }
    }),
  );
  const plate = (tex, w, h, x, y, z, order = 2) => {
    const o = add(rig, new T.PlaneGeometry(w, h), keep(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })), x, y, z);
    o.renderOrder = order;
    o.raycast = () => {};
    return o;
  };
  plate(railMap, 17.5, 0.855, 0, RAIL - 0.02, 0.306);
  // 尺 marks down both posts, counted from the top edge of the cloth.
  const rule = keep(
    canvasMap(96, 1100, (g, w, h) => {
      const Y = (c) => 30 + (c / 6) * (h - 60);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let i = 0; i <= 60; i++) {
        const big = i % 10 === 0,
          mid = i % 5 === 0;
        g.fillStyle = big ? '#ffe9b8' : 'rgba(255,226,170,.55)';
        g.fillRect(0, Y(i / 10) - (big ? 2 : 1), big ? 34 : mid ? 24 : 14, big ? 4 : 2);
        if (big) {
          g.font = `700 48px ${FAMILY}`;
          g.fillText(String(i / 10), 64, Math.min(h - 26, Math.max(26, Y(i / 10))));
        }
      }
    }),
  );
  const span = (H * 1100) / 1040;
  const ruleW = (span * 96) / 1100;
  plate(rule, ruleW, span, POST - 0.0, 0, 0.345);
  const mirror = keep(
    canvasMap(96, 1100, (g, w, h) => {
      const Y = (c) => 30 + (c / 6) * (h - 60);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      for (let i = 0; i <= 60; i++) {
        const big = i % 10 === 0,
          mid = i % 5 === 0,
          l = big ? 34 : mid ? 24 : 14;
        g.fillStyle = big ? '#ffe9b8' : 'rgba(255,226,170,.55)';
        g.fillRect(w - l, Y(i / 10) - (big ? 2 : 1), l, big ? 4 : 2);
        if (big) {
          g.font = `700 48px ${FAMILY}`;
          g.fillText(String(i / 10), 32, Math.min(h - 26, Math.max(26, Y(i / 10))));
        }
      }
    }),
  );
  plate(mirror, ruleW, span, -POST, 0, 0.345);

  // ---- Cloth ----
  const cell = [],
    rest = [],
    index = [];
  const ROWS = 10;
  for (let k = 0; k < DAYS; k++)
    for (let j = 0; j <= ROWS; j++)
      for (const u of [0, 1]) {
        cell.push(k, u, j / ROWS);
        rest.push(((k + u) / DAYS - 0.5) * W, TOP - (j / ROWS) * H, 0);
        if (u && j < ROWS) {
          const a = cell.length / 3 - 2;
          index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
  const sheet = keep(new T.BufferGeometry());
  sheet.setAttribute('position', new T.Float32BufferAttribute(rest, 3));
  sheet.setAttribute('cell', new T.Float32BufferAttribute(cell, 3));
  sheet.setIndex(index);
  const shared = { n: { value: DAYS }, was: { value: DAYS }, mixK: { value: 1 }, t: { value: 0 }, map: { value: map }, seam: { value: 0 }, sweep: { value: -99 } };
  const strips = Array.from({ length: DAYS }, () => new T.Vector4(0, 0, 0, 0));
  const flat = Array.from({ length: DAYS }, () => new T.Vector4(0, 0, 0, 0));
  function cloth(order, moving = flat) {
    const own = { reach: { value: 0 }, an: { value: 1 }, strip: { value: moving }, swing: { value: 0 }, lift: { value: 0 }, bend: { value: 0 }, slip: { value: new T.Vector2() }, y0: { value: 0 }, y1: { value: 6 }, cue: { value: 0 }, cueK: { value: -1 }, cord: { value: 1 }, dim: { value: 0 }, low: { value: -99 }, level: { value: 6 }, dark: { value: 0.5 } };
    const make = (fragmentShader, extra = {}) => {
      const o = new T.Mesh(sheet, keep(new T.ShaderMaterial({ uniforms: { ...shared, ...own, ...extra }, vertexShader: VERTEX, fragmentShader, transparent: true, side: T.DoubleSide })));
      o.frustumCulled = false;
      o.raycast = () => {};
      o.userData.noFrame = true;
      face.add(o);
      return o;
    };
    const top = make(CLOTH),
      under = make(SHADE, { slip: { value: new T.Vector2() }, lift: { value: 0 } });
    under.material.depthWrite = false;
    under.renderOrder = order;
    top.renderOrder = order + 1;
    top.position.z = order * 0.02 + 0.04;
    under.position.z = top.position.z - 0.02;
    const g = { top, under, u: own };
    g.visible = (on) => (top.visible = under.visible = on);
    g.sync = () => {
      // The higher it is held, the farther and paler its shadow.
      const l = own.lift.value,
        s = under.material.uniforms;
      s.slip.value.set(own.slip.value.x + 0.09 + l * 0.32, own.slip.value.y - 0.12 - l * 0.5);
      s.lift.value = 0;
      own.dark.value = (0.62 / (1 + l * 0.55)) * (order > 2 ? Math.min(1, l / 0.25) : 1);
      // Behind the first cloth there is only air; the borrowed one throws its shadow on the first.
      under.visible = order > 2 && top.visible && own.dark.value > 0.01;
    };
    return g;
  }
  const A = cloth(2, strips),
    B = cloth(6),
    C = cloth(8); // the borrowed cloth at the end: levelled to 3 尺 and turned half round
  C.u.an.value = A1;
  C.u.y1.value = 3;
  C.u.swing.value = Math.PI;
  C.u.cord.value = 0;
  B.u.low.value = WORD_Y; // turning, its long end goes behind the sentence and stays there
  C.u.low.value = -4.45; // it comes up off the lower roller
  C.visible(false);
  // Strips on the move are drawn once more above the rest, so none dives under a neighbour.
  A.top.material.depthWrite = true;
  const ghost = new T.Mesh(
    sheet,
    keep(
      new T.ShaderMaterial({
        uniforms: { ...shared, reach: { value: 6 }, an: { value: 1 }, strip: { value: flat }, swing: { value: 0 }, lift: { value: 0 }, bend: { value: 0 }, slip: { value: new T.Vector2() }, to: { value: 5 }, brick: { value: 0 }, show: { value: 0 }, tint: { value: new T.Color(TEAL) } },
        vertexShader: VERTEX,
        fragmentShader: GHOST,
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  ghost.material.uniforms.tint.value.setRGB(0.3, 0.8, 0.69);
  ghost.frustumCulled = false;
  ghost.raycast = () => {};
  ghost.userData.noFrame = true;
  ghost.position.z = 0.03;
  ghost.renderOrder = 4;
  ghost.visible = false;
  face.add(ghost);

  // ---- Things to take hold of ----
  const unseen = keep(new T.MeshBasicMaterial({ visible: false }));
  const handle = () => {
    const o = add(face, new T.PlaneGeometry(1, 1), unseen, 0, 0, 0.5);
    o.userData.pick = o.userData.noFrame = true;
    o.visible = false;
    return o;
  };
  const stripPick = handle(),
    clothPick = handle();

  // The shuttle: a boat of boxwood with brass tips and a bobbin of red silk.
  const shuttle = new T.Group();
  face.add(shuttle);
  const box = keep(envFor(new T.MeshStandardMaterial({ color: '#b9803f', roughness: 0.4 }), 0.4));
  const tips = keep(brass.clone());
  envFor(tips, 1);
  {
    const hull = (k, d) => {
      const s = new T.Shape();
      s.moveTo(-1.2 * k, 0);
      s.bezierCurveTo(-0.75 * k, 0.46 * k, 0.75 * k, 0.46 * k, 1.2 * k, 0);
      s.bezierCurveTo(0.75 * k, -0.46 * k, -0.75 * k, -0.46 * k, -1.2 * k, 0);
      if (d) {
        const hole = new T.Path();
        hole.absellipse(0, 0, 0.62, 0.17, 0, Math.PI * 2);
        s.holes.push(hole);
      }
      return s;
    };
    const wb = add(shuttle, new T.ExtrudeGeometry(hull(1, true), { depth: 0.24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 24 }), box, 0, 0, 0.05);
    wb.castShadow = true;
    add(shuttle, new T.CylinderGeometry(0.115, 0.115, 1.0, 24).rotateZ(Math.PI / 2), silk, 0, 0, 0.24);
    for (const s of [-1, 1]) add(shuttle, new T.ConeGeometry(0.13, 0.42, 24).rotateZ(-s * (Math.PI / 2)), tips, s * 1.16, 0, 0.17);
    const pick = add(shuttle, new T.BoxGeometry(2.9, 1.25, 0.6), unseen, 0, 0, 0.3);
    pick.userData.pick = true;
    // Reaches over the number above the shuttle, so the hover hint is set above that.
    add(shuttle, new T.BoxGeometry(0.01, 0.01, 0.01), unseen, 0, 1.55, 0).raycast = () => {};
    shuttle.traverse((o) => (o.userData.noFrame = true));
    shuttle.scale.setScalar(0.86);
    shuttle.position.set(shuttleX(DAYS), RAIL + 0.17, 0.32);
  }
  // A brass weight on the last day's hem.
  const weight = new T.Group();
  face.add(weight);
  const plumb = keep(brass.clone());
  envFor(plumb, 1);
  {
    add(weight, new T.TorusGeometry(0.13, 0.035, 10, 28), plumb, 0, -0.1, 0.12);
    const pts = [[0, -0.92], [0.2, -0.84], [0.34, -0.64], [0.33, -0.42], [0.2, -0.12], [0.12, -0.02], [0, 0]].map((p) => new T.Vector2(p[0], p[1] - 0.2));
    add(weight, new T.LatheGeometry(new T.SplineCurve(pts).getPoints(30), 36), plumb, 0, 0, 0.2).castShadow = true;
    const pick = add(weight, new T.BoxGeometry(1.5, 1.7, 0.5), unseen, 0, -0.45, 0.3);
    pick.userData.pick = true;
    weight.traverse((o) => (o.userData.noFrame = true));
    weight.visible = false;
  }
  // The levelling rule: a thin brass blade across the whole width.
  const blade = new T.Group();
  face.add(blade);
  const bladeMat = keep(brass.clone());
  envFor(bladeMat, 0.55);
  bladeMat.color.set('#c48a3a');
  {
    add(blade, new RoundedBoxGeometry(17.5, 0.13, 0.12, 2, 0.04), bladeMat, 0, 0, 0.24).castShadow = true;
    for (const s of [-1, 1]) add(blade, new T.SphereGeometry(0.33, 32, 20).scale(1, 1, 0.8), bladeMat, s * 8.62, 0, 0.34).castShadow = true;
    const pick = add(blade, new T.BoxGeometry(18.4, 0.95, 0.4), unseen, 0, 0, 0.3);
    pick.userData.pick = true;
    blade.traverse((o) => (o.userData.noFrame = true));
    blade.visible = false;
  }

  // ---- Luminous strokes ----
  const pens = {};
  function pen(name, col, width, order = 14, max = 160) {
    const geo = keep(new LineSegmentsGeometry());
    geo.setPositions(new Float32Array(max * 6));
    const buf = geo.attributes.instanceStart.data;
    buf.setUsage(T.DynamicDrawUsage);
    const coats = [];
    for (const [w, c, o, z] of [
      [width + 3.4, '#1a0208', 0.55, order - 2],
      [width * 3.6, col, 0.2, order - 1],
      [width, col, 1, order],
    ]) {
      const mat = keep(new LineMaterial({ color: c, linewidth: w, transparent: true, opacity: o, depthWrite: false, depthTest: false, toneMapped: false }));
      const l = new LineSegments2(geo, mat);
      l.frustumCulled = false;
      l.userData.noFrame = true;
      l.renderOrder = z;
      l.raycast = () => {};
      face.add(l);
      coats.push(l);
    }
    pens[name] = {
      n: 0,
      line(a, b, z = 0.45) {
        if (this.n < max) buf.array.set([a[0], a[1], z, b[0], b[1], z], this.n++ * 6);
      },
      path(pts, z) {
        for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], z);
      },
      // A measured length: the line and its two end ticks.
      span(a, b, t = 0.2) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          nx = (-(b[1] - a[1]) / l) * t,
          ny = ((b[0] - a[0]) / l) * t;
        this.line(a, b);
        for (const e of [a, b]) this.line([e[0] - nx, e[1] - ny], [e[0] + nx, e[1] + ny]);
      },
      flush() {
        geo.instanceCount = this.n;
        if (this.n) buf.needsUpdate = true;
        for (const l of coats) l.visible = this.n > 0;
      },
    };
  }
  pen('gold', GOLD, 4);
  pen('blue', BLUE, 4);
  pen('teal', TEAL, 3.4);
  pen('white', WHITE, 3, 15, 220);

  // ---- Letters and numbers ----
  const tags = new Map(),
    inks = new Map();
  function ink(text, col, bedK) {
    const key = text + col + bedK;
    if (!inks.has(key)) {
      if (inks.size > 90) {
        for (const [k, v] of inks) {
          if ([...tags.values()].some((s) => s.material.map === v)) continue;
          v.dispose();
          inks.delete(k);
        }
      }
      inks.set(
        key,
        canvasMap(384, 160, (g, w, h) => {
          const parts = parse(text);
          g.textBaseline = 'middle';
          let px = 104;
          const full = setLine(g, parts, 0, 0, px, 700, true);
          if (full > 350) px *= 350 / full;
          const x = (w - setLine(g, parts, 0, 0, px, 700, true)) / 2;
          const wide = setLine(g, parts, 0, 0, px, 700, true) / 2 + 46;
          g.save();
          g.translate(w / 2, h / 2);
          g.scale(wide, 78);
          g.globalAlpha = bedK;
          const bed = g.createRadialGradient(0, 0, 0, 0, 0, 1);
          bed.addColorStop(0, 'rgba(22,3,9,.95)');
          bed.addColorStop(0.55, 'rgba(22,3,9,.8)');
          bed.addColorStop(1, 'rgba(30,4,12,0)');
          g.fillStyle = bed;
          g.fillRect(-1, -1, 2, 2);
          g.restore();
          g.fillStyle = col;
          g.shadowColor = 'rgba(28,2,8,.98)';
          for (const b of [20, 10]) {
            g.shadowBlur = b;
            setLine(g, parts, x, h * 0.52, px, 700);
          }
        }),
      );
    }
    return inks.get(key);
  }
  const live = new Set();
  function at(name, text, x, y, col = WHITE, size = 1, k = 1, bedK = 1) {
    let s = tags.get(name);
    if (!s) {
      s = new T.Sprite(keep(new T.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })));
      s.renderOrder = 22;
      s.raycast = () => {};
      s.userData.noFrame = true;
      face.add(s);
      tags.set(name, s);
    }
    const m = ink(text, col, bedK);
    if (s.material.map !== m) {
      s.material.map = m;
      s.material.needsUpdate = true;
    }
    s.material.opacity = k;
    s.scale.set(2.5 * size, (2.5 * size * 160) / 384, 1);
    s.position.set(x, y, 0.6);
    s.visible = k > 0.01;
    live.add(name);
  }

  // ---- 此刻那一句: woven into a silk band under the cloth, one pass of the shuttle at a time ----
  const words = document.createElement('canvas');
  words.width = 2048;
  words.height = 272;
  const wordTex = keep(new T.CanvasTexture(words));
  wordTex.anisotropy = 8;
  const bandMat = keep(
    new T.ShaderMaterial({
      uniforms: { words: { value: wordTex }, on: { value: 0 }, t: shared.t, dir: { value: 1 } },
      vertexShader: 'varying vec2 q; void main(){ q=uv; vec3 p=position; p.z += .05*sin(q.x*9.)*sin(q.y*3.1416); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec2 q; uniform sampler2D words; uniform float on, t, dir;
        void main(){
          vec2 T = q*vec2(${(WORD_W * 24).toFixed(1)}, ${(WORD_H * 24).toFixed(1)}), fw = fwidth(T);
          float fine = 1.-smoothstep(.45,.95,max(fw.x,fw.y));
          vec2 th = sin(3.14159*fract(T));
          vec3 c = vec3(.965,.91,.79);
          float f = sin(q.x*13.+.6*sin(t*.2))+.5*sin(q.x*29.-q.y*2.);
          c *= .97+.025*f; c *= mix(1.,.86+.12*th.y+.05*th.x,fine);
          // Selvedges: red bands with a running fret.
          float e = min(q.y,1.-q.y)*${WORD_H.toFixed(2)};
          float s = 1.-smoothstep(.155,.17,e);
          float tooth = step(.5, fract(q.x*${(WORD_W * 2.6).toFixed(1)} + step(.085,e)*.25));
          c = mix(c, mix(vec3(.70,.09,.17), vec3(.36,.05,.12), tooth*step(.05,e)*step(e,.13)), s);
          vec4 w = texture2D(words, q);
          float x = dir > 0. ? q.x : 1.-q.x;
          float k = smoothstep(0., .05, on*1.08 - x - .02*step(.5,fract(T.y*.5)));
          float thread = mix(1., .8+.25*th.y, fine);
          c = mix(c, vec3(.36,.03,.10)*thread, w.r*k);
          c = mix(c, vec3(.06,.30,.36)*thread, w.g*k);
          float front = on < 1. ? exp(-pow((on*1.08-x)*26.,2.)) : 0.;
          c += vec3(.35,.24,.1)*front;
          gl_FragColor = vec4(c,1.);
        }`,
    }),
  );
  // It hangs on two blocks in front of the frame, so a cloth being turned passes behind it.
  const FORE = 1.36;
  const band = add(rig, new T.PlaneGeometry(WORD_W, WORD_H, 60, 1), bandMat, 0, WORD_Y, FORE + 0.12);
  band.raycast = () => {};
  bar(rig, 18.2, WORD_H + 0.3, 0.1, 0.03, timber, 0, WORD_Y, FORE - 0.02);
  for (const s of [-1, 1]) bar(rig, 0.5, WORD_H + 0.6, FORE - 0.2, 0.08, upright, s * POST, WORD_Y, FORE / 2 + 0.1);
  bar(rig, 18.2, 0.3, 0.42, 0.1, timber, 0, WORD_Y + WORD_H / 2 + 0.14, FORE);
  bar(rig, 18.9, 0.46, 0.62, 0.12, timber, 0, WORD_Y - WORD_H / 2 - 0.2, FORE);
  let clock = 0,
    pending = null,
    turnAt = -9,
    shownAt = -9,
    swift = false;
  function print([big, small]) {
    const g = words.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000';
    g.fillRect(0, 0, 2048, 272);
    g.textBaseline = 'middle';
    const put = (html, y, px, col) => {
      const parts = parse(html);
      if (!parts.length) return;
      const w = setLine(g, parts, 0, 0, px, 700, true);
      if (w > 1900) px *= 1900 / w;
      g.fillStyle = col;
      setLine(g, parts, (2048 - setLine(g, parts, 0, 0, px, 700, true)) / 2, y, px, 700);
    };
    const frac = /ac-fr/.test(big);
    put(big, small ? (frac ? 92 : 94) : 140, frac ? 88 : 104, '#ff0000');
    put(small, 200, 72, '#00ff00');
    wordTex.needsUpdate = true;
    shownAt = clock;
    bandMat.uniforms.dir.value *= -1;
  }
  const sentence = {
    show(big, small) {
      if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
      pending = [big, small];
      turnAt = clock;
    },
  };

  // Footing: the frame leans, its lowest edge and struts stand on the page.
  rig.position.y = 6.9;
  rig.position.z = 1.2;

  return {
    face,
    A,
    B,
    C,
    ghost,
    strips,
    shared,
    stripPick,
    clothPick,
    shuttle,
    weight,
    blade,
    pens,
    at,
    sentence,
    setLite(on) {
      map.anisotropy = on ? 1 : 8;
      map.needsUpdate = true;
    },
    clear() {
      for (const p of Object.values(pens)) p.n = 0;
      live.clear();
    },
    flush() {
      for (const p of Object.values(pens)) p.flush();
      for (const [k, s] of tags) if (!live.has(k)) s.visible = false;
      A.sync();
      B.sync();
      C.sync();
    },
    frame(t) {
      clock = t;
      shared.t.value = t;
      if (pending && t - shownAt < 0.9 && shownAt > 0) {
        // Still dragging: the numbers change at once, the band is not woven again for each of them.
        print(pending);
        pending = null;
        swift = true;
        bandMat.uniforms.on.value = 1;
      } else if (pending) {
        swift = false;
        const k = shownAt < 0 ? 1 : (t - turnAt) / 0.16;
        bandMat.uniforms.on.value = Math.min(bandMat.uniforms.on.value, Math.max(0, 1 - k));
        if (k >= 1) {
          print(pending);
          pending = null;
        }
      } else bandMat.uniforms.on.value = swift ? 1 : Math.min(1, (t - shownAt) / 0.5);
    },
    dispose() {
      for (const x of trash) x.dispose?.();
      for (const x of inks.values()) x.dispose();
    },
  };
}
