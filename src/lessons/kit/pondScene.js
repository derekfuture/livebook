// A night pond in a stone basin lying on the page. Local XY is the water, z is up; one unit is one grid step.
// The water is a real height field: every ring is a moving packet, evaluated the same way in the shader and in JS
// (the lanterns ride on it). 此刻那一句 is light lying on the water, so passing waves shake it.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { envFor } from './type.js';
import { drawCaption } from './richText.js';
import { V, HALF, TOP, BOTTOM, FL, FR, FU, FD } from './pondMath.js';

export const GOLD = '#ffc83d',
  BLUE = '#58c4dd',
  RED = '#fc6255',
  TEAL = '#5cd0b3',
  WHITE = '#fff8e6';
const RINGS = 10,
  AMP = 0.17,
  WIDTH = 0.62,
  WAVE = 7.4;
export const TRACK_Y = -9.02,
  TRACK_Z = 0.62;
export const trackX = (sec) => -5 + V * sec;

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

const WATER_COMMON = `
  uniform float now;
  uniform vec4 ring[${RINGS}];
  uniform vec3 tint[${RINGS}];
  // x: height, yz: slope, w: the crest itself
  vec4 packet(vec4 r, vec2 p){
    float age = now - r.z;
    if (r.w <= 0. || age <= 0.) return vec4(0.);
    vec2 d = p - r.xy;
    float l = max(length(d), 1e-3), R = ${V.toFixed(1)}*age, u = l - R;
    float e = exp(-u*u/${(WIDTH * WIDTH).toFixed(4)});
    float a = r.w * ${AMP.toFixed(2)} * e / sqrt(1. + .16*R) * smoothstep(0., .35, age);
    float c = cos(${WAVE.toFixed(1)}*u), s = sin(${WAVE.toFixed(1)}*u);
    float dh = a * (-${WAVE.toFixed(1)}*s - 2.*u/${(WIDTH * WIDTH).toFixed(4)}*c);
    return vec4(a*c, dh*d/l, exp(-u*u*260.)*r.w);
  }
`;
function waterMaterial() {
  return new T.ShaderMaterial({
    uniforms: {
      now: { value: 0 },
      ring: { value: Array.from({ length: RINGS }, () => new T.Vector4()) },
      tint: { value: Array.from({ length: RINGS }, () => new T.Color(WHITE)) },
      moon: { value: 0.3 },
      lampPos: { value: [new T.Vector3(...FL, 0.5), new T.Vector3(...FR, 0.5), new T.Vector3(...FU, 0.5), new T.Vector3(...FD, 0.5)] },
      lampCol: { value: [GOLD, BLUE, RED, TEAL].map((c) => new T.Color(c)) },
      lampOn: { value: new T.Vector4(1, 1, 0, 0) },
      grid: { value: 0 },
      lite: { value: 0 },
      words: { value: null },
      wordsOn: { value: 0 },
      eye: { value: new T.Vector3(0, -20, 26) },
    },
    vertexShader: `${WATER_COMMON}
      varying vec2 p; varying float vh;
      void main(){
        p = position.xy; float h = 0.;
        for (int i=0;i<${RINGS};i++) h += packet(ring[i], p).x;
        vh = h;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, h, 1.);
      }`,
    fragmentShader: `${WATER_COMMON}
      varying vec2 p; varying float vh;
      uniform float moon, grid, wordsOn, lite;
      uniform vec3 lampPos[4]; uniform vec3 lampCol[4]; uniform vec4 lampOn;
      uniform sampler2D words; uniform vec3 eye;
      float hash(vec2 v){ vec3 t=fract(v.xyx*vec3(.1031,.1030,.0973)); t+=dot(t,t.yzx+33.33); return fract((t.x+t.y)*t.z); }
      float noise(vec2 v){ vec2 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
      float ripple(vec2 q){
        if (lite > .5) return .4*noise(q*1.9+vec2(now*.18,-now*.12));
        return .55*noise(q*1.15+vec2(now*.16,-now*.1)) + .3*noise(q*2.6-vec2(now*.22,now*.17)) + .15*noise(q*6.1+vec2(-now*.3,now*.4));
      }
      vec3 sky(vec3 d){
        vec3 c = mix(vec3(.05,.125,.2), vec3(.012,.035,.085), smoothstep(.1,.95,d.z));
        vec3 m = normalize(vec3(-.175,.655,.735));
        float k = max(dot(d,m),0.);
        c += moon*(vec3(.95,.97,1.)*smoothstep(.9994,.9999,k)*.3 + vec3(.38,.5,.66)*(pow(k,420.)*.42 + pow(k,60.)*.34) + vec3(.1,.17,.27)*pow(k,5.));
        if (lite > .5) return c;
        vec2 g = d.xy/(d.z+.35)*30.; vec2 id = floor(g);
        float s = step(.965, hash(id)) * smoothstep(.16,.0,length(fract(g)-.5-.3*(vec2(hash(id+7.),hash(id+3.))-.5)));
        return c + s*vec3(.6,.7,.85)*(.25+.55*moon);
      }
      void main(){
        vec2 slope = vec2(0.); vec3 crest = vec3(0.);
        for (int i=0;i<${RINGS};i++){ vec4 w = packet(ring[i], p); slope += w.yz; crest += tint[i]*w.w; }
        float e = .06, r0 = ripple(p);
        vec2 micro = vec2(ripple(p+vec2(e,0.))-r0, ripple(p+vec2(0.,e))-r0)/e*.055;
        vec3 n = normalize(vec3(-slope*.8-micro, 1.));
        vec3 v = normalize(eye - vec3(p, vh));
        vec3 r = reflect(-v, n);
        float fres = .1 + .9*pow(1.-max(dot(n,v),0.), 4.);
        float depth = noise(p*.33+4.)*.6 + noise(p*.9)*.25;
        vec3 body = mix(vec3(.012,.072,.1), vec3(.018,.15,.17), depth) * (.62+.6*moon);
        vec3 c = body + sky(r)*(.4+fres);
        // Moonlight raking the wave faces: this is what makes the rings read as relief.
        float rake = dot(n, normalize(vec3(-.55,.62,.55)));
        c += vec3(.4,.58,.66)*clamp(rake-.55,-.13,.5)*(.34+.62*moon)*smoothstep(0.,.05,length(slope));
        for (int i=0;i<4;i++){
          float on = i==0?lampOn.x:i==1?lampOn.y:i==2?lampOn.z:lampOn.w;
          if (on <= 0.) continue;
          vec3 d = lampPos[i]-vec3(p,vh); float l2 = dot(d,d); vec3 u = d/sqrt(l2);
          c += on*lampCol[i]*( .2/(1.+l2*.62) + 1.5*pow(max(dot(r,u),0.),22.)/(1.+.1*l2) + max(dot(n,u),0.)*.17/(1.+.3*l2));
        }
        vec2 g = abs(fract(p-.5)-.5)/fwidth(p);
        c += grid*vec3(.3,.5,.55)*.32*(1.-min(min(g.x,g.y),1.));
        // Words of light on the water, bent by the same slopes.
        vec2 q = (p-vec2(0.,-6.55))/vec2(17.2,2.15)+.5; q += (slope*.16+micro*.7)*vec2(.018,.09);
        float veil = 0.;
        if (wordsOn>0. && q.x>0. && q.x<1. && q.y>0. && q.y<1.){
          vec4 t = texture2D(words, q);
          float m = smoothstep(0.,.3, wordsOn*1.3-noise(p*3.1)*1.0);
          veil = min(1., t.b*1.5)*m*.88; // rings pass under the words, not through them
          c = mix(c, body*.55, veil);
          c += m*(vec3(1.,.93,.76)*t.r + vec3(.62,.9,.95)*t.g);
        }
        c += crest*.95*(1.-veil);
        vec2 s = min(p-vec2(-${HALF.toFixed(1)},${BOTTOM.toFixed(1)}), vec2(${HALF.toFixed(1)},${TOP.toFixed(1)})-p);
        float edge = min(s.x,s.y);
        c *= .45+.55*smoothstep(0.,.6,edge);
        c += (hash(gl_FragCoord.xy)-.5)*.012;
        gl_FragColor = vec4(c,1.);
      }`,
  });
}

// Weathered dark stone: colour and bump share one painted map.
function stoneMaps() {
  const paint = (bump) => (g, w, h) => {
    const r = rand(77);
    g.fillStyle = bump ? '#808080' : '#5b6664';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = r() * w,
        y = r() * h,
        q = 12 + r() * 90,
        k = r();
      const a = g.createRadialGradient(x, y, 0, x, y, q);
      const c = bump ? (k > 0.5 ? '255,255,255' : '0,0,0') : k > 0.66 ? '132,142,132' : k > 0.33 ? '38,48,50' : '70,92,76';
      a.addColorStop(0, `rgba(${c},${bump ? 0.12 : 0.2})`);
      a.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = a;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    }
    for (let i = 0; i < 9000; i++) {
      const k = r();
      g.fillStyle = k > 0.5 ? `rgba(226,232,220,${0.05 + r() * 0.2})` : `rgba(8,14,16,${0.08 + r() * 0.3})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4);
    }
  };
  const color = canvasMap(512, 512, paint(false)),
    bump = canvasMap(512, 512, paint(true));
  bump.colorSpace = T.NoColorSpace;
  for (const t of [color, bump]) t.wrapS = t.wrapT = T.RepeatWrapping;
  return { color, bump };
}
// World-scale planar UVs, so the grain keeps one size on long and short stones.
function planarUV(geo, k = 0.16, ox = 0, oy = 0) {
  const p = geo.attributes.position,
    n = geo.attributes.normal,
    uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)),
      ay = Math.abs(n.getY(i)),
      az = Math.abs(n.getZ(i));
    const x = p.getX(i) + ox,
      y = p.getY(i) + oy,
      z = p.getZ(i);
    if (az >= ax && az >= ay) uv.setXY(i, x * k, y * k);
    else if (ay >= ax) uv.setXY(i, x * k, z * k);
    else uv.setXY(i, y * k, z * k);
  }
  return geo;
}

// One petal: a pointed paper leaf curling up and slightly in at the tip. Vertex colours carry the candle's glow.
function petal(len, wide, lift, base, tip) {
  const nu = 8,
    nv = 10,
    pos = [],
    col = [],
    idx = [];
  const a = new T.Color(base),
    b = new T.Color(tip),
    c = new T.Color();
  for (let j = 0; j <= nv; j++) {
    const v = j / nv,
      w = wide * Math.sin(Math.PI * Math.pow(v * 0.93 + 0.07, 0.82)) * (1 - 0.25 * v);
    const ang = lift * (0.25 + 0.95 * v);
    const x = 0.2 + len * Math.sin(v * 1.25) * 0.72 * Math.cos(ang * 0.55),
      z = len * v * Math.sin(ang);
    for (let i = 0; i <= nu; i++) {
      const u = (2 * i) / nu - 1;
      pos.push(x - 0.07 * u * u * (1 - v), u * w, z + 0.13 * u * u * w * 2);
      c.copy(a).lerp(b, Math.pow(v, 0.8));
      const vein = 1 - 0.14 * Math.pow(Math.abs(Math.sin(u * 9)), 6);
      col.push(c.r * vein, c.g * vein, c.b * vein);
    }
  }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i;
      idx.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
function glowMap() {
  return canvasMap(128, 128, (g) => {
    const a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    a.addColorStop(0, 'rgba(255,255,255,1)');
    a.addColorStop(0.18, 'rgba(255,255,255,.62)');
    a.addColorStop(0.5, 'rgba(255,255,255,.15)');
    a.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
  });
}

export function makePond(root) {
  const trash = [];
  const keep = (x) => (trash.push(x), x);
  const face = new T.Group();
  face.rotation.x = -Math.PI / 2;
  root.add(face);
  const add = (at, geo, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(keep(geo), mat);
    o.position.set(x, y, z);
    at.add(o);
    return o;
  };

  // ---- Water ----
  const water = keep(waterMaterial());
  const W = 2 * HALF,
    H = TOP - BOTTOM;
  const surface = add(face, new T.PlaneGeometry(W, H, 216, 178).translate(0, (TOP + BOTTOM) / 2, 0), water);
  surface.renderOrder = 0;
  // A slow computer gets a coarser sheet and fewer small glints. Rings, curves, words and handles stay the same.
  const fine = surface.geometry;
  let coarse = null;
  function setLite(on) {
    water.uniforms.lite.value = on ? 1 : 0;
    if (on && !coarse) coarse = keep(new T.PlaneGeometry(W, H, 120, 98).translate(0, (TOP + BOTTOM) / 2, 0));
    surface.geometry = on ? coarse : fine;
  }

  // ---- The basin: four stones with worn edges, the front one carries the time scale ----
  const maps = stoneMaps();
  keep(maps.color);
  keep(maps.bump);
  const stone = keep(envFor(new T.MeshStandardMaterial({ map: maps.color, bumpMap: maps.bump, bumpScale: 1.6, roughness: 0.78, metalness: 0.04, color: '#c9d0c8' }), 0.45));
  const FLOOR = -0.86;
  const block = (x0, x1, y0, y1, z1, r = 0.13) => {
    const w = x1 - x0,
      h = y1 - y0,
      d = z1 - FLOOR;
    const o = add(face, planarUV(new RoundedBoxGeometry(w, h, d, 4, r), 0.16, x0 * 1.7, y0 * 2.3), stone, (x0 + x1) / 2, (y0 + y1) / 2, (z1 + FLOOR) / 2);
    o.castShadow = o.receiveShadow = true;
    return o;
  };
  const EDGE = 0.72,
    FRONT = -10.05;
  block(-HALF - EDGE, HALF + EDGE, TOP, TOP + EDGE, 0.55, 0.16);
  block(-HALF - EDGE, -HALF, BOTTOM + 0.02, TOP - 0.02, 0.5);
  block(HALF, HALF + EDGE, BOTTOM + 0.02, TOP - 0.02, 0.5);
  block(-HALF - EDGE, HALF + EDGE, FRONT, BOTTOM, 0.55, 0.16);

  // The scale: a groove with a tick every half second. 0 lies under the left lantern, 5 under the right one.
  const scaleMap = keep(
    canvasMap(2048, 236, (g, w, h) => {
      const k = w / 18.6,
        X = (u) => (u + 9.3) * k,
        cy = h * 0.4;
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(6,12,15,.82)';
      g.beginPath();
      const x0 = X(-5.32),
        x1 = X(8.75),
        r = 40;
      g.moveTo(x0 + r, cy - r);
      g.lineTo(x1 - r, cy - r);
      g.arc(x1 - r, cy, r, -Math.PI / 2, Math.PI / 2);
      g.lineTo(x0 + r, cy + r);
      g.arc(x0 + r, cy, r, Math.PI / 2, 1.5 * Math.PI);
      g.fill();
      g.strokeStyle = 'rgba(214,190,130,.55)';
      g.lineWidth = 3;
      g.stroke();
      for (let i = 0; i <= 13; i++) {
        const x = X(-5 + i);
        g.fillStyle = i % 2 ? 'rgba(222,206,160,.6)' : '#f1dfae';
        g.fillRect(x - (i % 2 ? 1.5 : 2.5), cy + r + 6, i % 2 ? 3 : 5, i % 2 ? 14 : 24);
        if (i % 2 === 0) {
          g.font = '600 50px "Times New Roman",serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(String(i / 2), x, h - 38);
        }
      }
      g.font = '600 40px "Songti SC","STSong",serif';
      g.textAlign = 'left';
      g.fillText('秒', X(7) + 24, h - 38);
    }),
  );
  const scale = add(face, new T.PlaneGeometry(18.6, (18.6 * 236) / 2048), keep(new T.MeshBasicMaterial({ map: scaleMap, transparent: true, depthWrite: false, toneMapped: false })), 0, TRACK_Y - 0.21, 0.565);
  scale.renderOrder = 2;
  scale.raycast = () => {};

  // ---- Lanterns ----
  const glow = keep(glowMap());
  function lantern(col, base, tip, [x, y]) {
    const g = new T.Group();
    g.position.set(x, y, 0);
    face.add(g);
    const paper = keep(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }));
    const parts = [];
    for (const [n, len, wide, lift, off] of [
      [8, 0.86, 0.27, 0.55, 0],
      [8, 0.8, 0.25, 0.98, 0.5],
      [6, 0.62, 0.2, 1.32, 0.2],
    ])
      for (let i = 0; i < n; i++) parts.push(petal(len, wide, lift, base, tip).rotateZ(((i + off) / n) * 2 * Math.PI));
    const body = add(g, mergeGeometries(parts).scale(1.2, 1.2, 1.2), paper, 0, 0, 0.09);
    parts.forEach((q) => q.dispose());
    const leaf = keep(new T.MeshStandardMaterial({ color: '#17403a', roughness: 0.6 }));
    add(g, new T.CylinderGeometry(0.86, 0.74, 0.07, 40).rotateX(Math.PI / 2), leaf, 0, 0, 0.05);
    const flame = add(g, new T.SphereGeometry(0.15, 20, 14).scale(1, 1, 1.75), keep(new T.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })), 0, 0, 0.46);
    const halo = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color: col, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })));
    halo.scale.setScalar(4.8);
    halo.position.z = 0.55;
    halo.raycast = () => {};
    halo.renderOrder = 6;
    g.add(halo);
    g.traverse((o) => (o.userData.noFrame = true));
    const pick = add(g, new T.CylinderGeometry(1.0, 1.0, 1.1, 20).rotateX(Math.PI / 2), keep(new T.MeshBasicMaterial({ visible: false })), 0, 0, 0.5);
    pick.userData.pick = true;
    return { g, pos: [x, y], halo, paper, body, flame, flash: -Infinity };
  }
  const lamps = {
    L: lantern(GOLD, '#fff0a8', '#f08a1c', FL),
    R: lantern(BLUE, '#e2fbff', '#2596c4', FR),
    U: lantern(RED, '#ffe1c9', '#e2412f', FU),
    D: lantern(TEAL, '#eafff2', '#23a184', FD),
  };
  lamps.U.g.visible = lamps.D.g.visible = false;

  // ---- The pebble in hand ----
  const rock = new T.Group();
  face.add(rock);
  {
    const geo = new T.IcosahedronGeometry(0.4, 5),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const k = 1 + 0.09 * Math.sin(x * 6 + 1) + 0.07 * Math.sin(y * 7 + z * 5);
      p.setXYZ(i, x * k * 1.18, y * k * 0.95, z * k * 0.72);
    }
    geo.computeVertexNormals();
    const o = add(rock, geo, keep(envFor(new T.MeshStandardMaterial({ map: maps.color, bumpMap: maps.bump, bumpScale: 1, color: '#fff3dc', roughness: 0.42 }), 0.9)));
    o.castShadow = true;
    const halo = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color: WHITE, transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false })));
    halo.scale.setScalar(1.9);
    halo.raycast = () => {};
    rock.add(halo);
    const pick = add(rock, new T.SphereGeometry(0.72, 12, 8), keep(new T.MeshBasicMaterial({ visible: false })));
    pick.userData.pick = true;
    rock.traverse((q) => (q.userData.noFrame = true));
  }
  const spot = add(face, new T.PlaneGeometry(1.5, 1.5), keep(new T.MeshBasicMaterial({ map: glow, color: '#000000', transparent: true, opacity: 0.55, depthWrite: false })), 0, 0, 0.03);
  spot.raycast = () => {};
  spot.renderOrder = 1;

  // ---- Handles ----
  function bead(col, r = 0.24) {
    const g = new T.Group();
    face.add(g);
    add(g, new T.SphereGeometry(r, 28, 18), keep(new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.75, roughness: 0.25 }))).renderOrder = 12;
    const halo = new T.Sprite(keep(new T.SpriteMaterial({ map: glow, color: col, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })));
    halo.scale.setScalar(r * 6.4);
    halo.raycast = () => {};
    halo.renderOrder = 11;
    g.add(halo);
    const pick = add(g, new T.SphereGeometry(Math.max(0.55, r * 1.8), 12, 8), keep(new T.MeshBasicMaterial({ visible: false })));
    pick.userData.pick = true;
    g.traverse((o) => (o.userData.noFrame = true));
    g.visible = false;
    return g;
  }
  const M = bead(WHITE),
    foot = bead(WHITE, 0.2),
    top = bead(BLUE, 0.24);
  const brass = keep(envFor(new T.MeshStandardMaterial({ color: '#c8924a', metalness: 0.85, roughness: 0.28 }), 1));
  const knob = new T.Group();
  face.add(knob);
  add(knob, new T.CylinderGeometry(0.36, 0.42, 0.2, 40).rotateX(Math.PI / 2), brass, 0, 0, 0.1).castShadow = true;
  add(knob, new T.TorusGeometry(0.27, 0.05, 10, 40), brass, 0, 0, 0.21);
  add(knob, new T.CylinderGeometry(0.15, 0.15, 0.05, 24).rotateX(Math.PI / 2), keep(new T.MeshBasicMaterial({ color: WHITE, toneMapped: false })), 0, 0, 0.23);
  const kp = add(knob, new T.CylinderGeometry(0.62, 0.62, 0.5, 16).rotateX(Math.PI / 2), keep(new T.MeshBasicMaterial({ visible: false })), 0, 0, 0.2);
  kp.userData.pick = true;
  knob.position.set(0, TRACK_Y, 0.56);
  knob.visible = false;
  knob.traverse((o) => (o.userData.noFrame = true));

  // The rectangle whose area stays put while its base is pushed in.
  const area = add(face, new T.PlaneGeometry(1, 1).translate(0.5, 0.5, 0), keep(new T.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0.26, depthWrite: false, toneMapped: false })), 0, 0, 0.12);
  area.raycast = () => {};
  area.renderOrder = 2;
  area.visible = false;
  area.userData.noFrame = true;
  const edge = bead(TEAL, 0.24);
  // Where to tap when a segment is asked about: laid over it by askAt.
  const askPick = add(face, new T.BoxGeometry(1.5, 1, 0.3), keep(new T.MeshBasicMaterial({ visible: false })), 0, 0, 0.35);
  askPick.userData.pick = askPick.userData.noFrame = true;
  askPick.visible = false;
  function askAt(x, h) {
    askPick.visible = h > 0;
    askPick.position.set(x, h / 2, 0.35);
    askPick.scale.set(1, Math.max(0.1, h + 0.6), 1);
  }

  // ---- Luminous strokes ----
  const pens = {};
  function pen(name, col, width, { alpha = 1, order = 8, max = 700, glowK = 3.6, glowA = 0.17 } = {}) {
    if (innerWidth < 760) width *= 0.6; // strokes are in pixels: thinner where the pond itself is small
    const geo = keep(new LineSegmentsGeometry());
    geo.setPositions(new Float32Array(max * 6));
    const buf = geo.attributes.instanceStart.data;
    buf.setUsage(T.DynamicDrawUsage);
    const coats = [];
    const coat = (w, color, opacity, z) => {
      const mat = keep(new LineMaterial({ color, linewidth: w, transparent: true, opacity, depthWrite: false, toneMapped: false }));
      const o = new LineSegments2(geo, mat);
      o.frustumCulled = false;
      o.userData.noFrame = true;
      o.renderOrder = z;
      o.raycast = () => {};
      face.add(o);
      coats.push([mat, opacity, o]);
    };
    if (glowA) {
      coat(width + 3, '#02161d', 0.42 * alpha, order - 2);
      coat(width * glowK, col, glowA, order - 1);
    }
    coat(width, col, alpha, order);
    return (pens[name] = {
      n: 0,
      k: 1,
      line(a, b, z = 0.2) {
        if (this.n >= max) return;
        buf.array.set([a[0], a[1], a[2] ?? z, b[0], b[1], b[2] ?? z], this.n++ * 6);
      },
      path(pts, z = 0.2) {
        for (let i = 1; i < pts.length; i++) this.line(pts[i - 1], pts[i], z);
      },
      dash(a, b, z = 0.2, step = 0.3) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.max(1, Math.round(l / step));
        for (let i = 0; i < n; i++) {
          const f = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          this.line(f(i / n), f((i + 0.6) / n), z);
        }
      },
      flush() {
        geo.instanceCount = this.n;
        if (this.n) buf.needsUpdate = true;
        for (const [mat, o, mesh] of coats) {
          mat.opacity = o * this.k;
          mesh.visible = this.n > 0 && this.k > 0.01;
        }
      },
    });
  }
  pen('family', '#8fe6ea', 1.7, { alpha: 0.62, order: 5, max: 3400, glowK: 4, glowA: 0.1 });
  pen('axis', '#eef6f2', 2.2, { alpha: 0.85, order: 6, glowA: 0.08 });
  pen('curve', '#fff3a6', 3.4, { order: 10, max: 900, glowK: 3.6, glowA: 0.2 });
  pen('curve2', '#ff9d8a', 3.4, { order: 10, max: 500, glowK: 3.6, glowA: 0.2 });
  pen('gold', GOLD, 3.8, { order: 8 });
  pen('blue', BLUE, 3.8, { order: 8 });
  pen('red', RED, 3.8, { order: 8 });
  pen('teal', TEAL, 3.8, { order: 8 });
  pen('white', WHITE, 3, { order: 9 });
  pen('ask', WHITE, 8, { alpha: 0.75, order: 12, glowK: 2.4, glowA: 0.3 }); // breathes on the segment to tap

  // ---- Letters: italic, facing the reader ----
  const labels = {},
    big = innerWidth < 760 ? 1.4 : 1; // a phone shows the whole pond small
  function label(name, text, col, size = 1) {
    const map = keep(
      canvasMap(256, 160, (g) => {
        g.textBaseline = 'middle';
        const m = /^(\D+?)(\d)?$/.exec(text),
          num = /^[\d.\s]+$/.test(text) || text.length > 2;
        const font = (px) => `${num ? '' : 'italic '}700 ${px}px "Times New Roman","STIX Two Text",serif`;
        const a = m && !num ? m[1] : text,
          b = m && !num ? m[2] : '';
        g.font = font(108);
        const w = g.measureText(a).width;
        const draw = (fn) => {
          g.textAlign = 'left';
          const x = 128 - (w + (b ? 34 : 0)) / 2;
          g.font = font(108);
          g[fn](a, x, 78);
          if (b) {
            g.font = '700 62px "Times New Roman",serif';
            g[fn](b, x + w + 3, 110);
          }
        };
        g.shadowColor = 'rgba(0,14,20,.95)';
        g.shadowBlur = 16;
        g.fillStyle = col;
        draw('fillText');
        g.shadowBlur = 7;
        draw('fillText');
      }),
    );
    const s = new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })));
    s.scale.set(1.95 * size * big, 1.22 * size * big, 1);
    s.renderOrder = 20;
    s.raycast = () => {};
    s.userData.noFrame = true;
    s.visible = false;
    face.add(s);
    labels[name] = s;
  }
  const at = (name, x, y, z = 0.4, k = 1) => {
    const s = labels[name];
    s.visible = k > 0.01;
    s.position.set(x, y, z);
    s.material.opacity = k;
  };
  label('F1', 'F1', GOLD);
  label('F2', 'F2', BLUE);
  for (const [n, t, c] of [
    ['M', 'M', WHITE],
    ['O', 'O', WHITE],
    ['x', 'x', WHITE],
    ['y', 'y', WHITE],
    ['A', 'A', WHITE],
    ['B', 'B', WHITE],
    ['a', 'a', '#fff3a6'],
    ['b', 'b', WHITE],
    ['c', 'c', BLUE],
    ['a1', 'a', WHITE],
    ['a2', 'a', WHITE],
    ['rx', 'x', TEAL],
    ['fc', '−c', GOLD],
    ['fd', 'c', BLUE],
    ['h', 'y', WHITE],
    ['P', 'P', WHITE],
    ['n3', '3', '#fff3a6'],
    ['n4', '4', WHITE],
    ['n5', '5', BLUE],
  ])
    label(n, t, c, n[0] === 'n' ? 0.85 : 1);

  // A number on the stone, repainted when it changes.
  const tag = (() => {
    const map = keep(canvasMap(256, 128, () => {})),
      g = map.image.getContext('2d');
    const s = new T.Sprite(keep(new T.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })));
    s.scale.set(1.7 * big, 0.85 * big, 1);
    s.renderOrder = 21;
    s.raycast = () => {};
    s.userData.noFrame = true;
    s.visible = false;
    face.add(s);
    let was = '';
    return (text, x, col = WHITE) => {
      s.visible = !!text;
      s.position.set(x, TRACK_Y + 0.72, 0.62);
      if (!text || was === text + col) return;
      was = text + col;
      g.clearRect(0, 0, 256, 128);
      g.font = '700 84px "Times New Roman",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.shadowColor = 'rgba(0,14,20,.95)';
      g.shadowBlur = 12;
      g.fillStyle = col;
      g.fillText(text, 128, 66);
      g.fillText(text, 128, 66);
      map.needsUpdate = true;
    };
  })();

  // ---- 此刻那一句: light on the water. R: big line, G: small line, B: a soft dark bed under both. ----
  const words = document.createElement('canvas');
  words.width = 2048;
  words.height = 256;
  const wordTex = keep(new T.CanvasTexture(words));
  wordTex.anisotropy = 8;
  water.uniforms.words.value = wordTex;
  const strip = document.createElement('canvas');
  strip.width = 2048;
  strip.height = 256;
  const plain = (html) =>
    String(html || '')
      .replace(/<span class="ac-fr"><span>([^<]+)<\/span><span>([^<]+)<\/span><\/span>/g, '$1/$2')
      .replace(/<[^>]+>/g, '');
  let pending = null,
    turnAt = -Infinity,
    shownAt = -Infinity,
    clock = 0;
  const frac = /(x²|y²|2cx|cx|\d+)\/(a²|b²|a|\d+)/g;
  function print([big, small]) {
    const g = words.getContext('2d'),
      s = strip.getContext('2d');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000';
    g.fillRect(0, 0, 2048, 256);
    const put = (text, y, size, col) => {
      if (!text) return;
      s.clearRect(0, 0, 2048, 256);
      // One row always: a long line gets smaller, it never folds onto the other one.
      s.font = '600 ' + size + 'px "Times New Roman","Songti SC","STSong",serif';
      size = Math.floor(Math.min(size, (size * 1960) / s.measureText(text).width));
      drawCaption(s, text, 2048, 256, { size, two: size, margin: 60, weight: 600, color: col, frac, family: '"Times New Roman","Songti SC","STSong",serif' });
      g.globalCompositeOperation = 'lighter';
      const blue = document.createElement('canvas');
      blue.width = 2048;
      blue.height = 256;
      const b = blue.getContext('2d');
      b.filter = 'blur(9px)';
      b.drawImage(strip, 0, 0);
      b.filter = 'none';
      b.globalCompositeOperation = 'source-in';
      b.fillStyle = '#0000ff';
      b.fillRect(0, 0, 2048, 256);
      g.drawImage(blue, 0, y - 133);
      g.drawImage(blue, 0, y - 133);
      g.drawImage(strip, 0, y - 133);
    };
    put(big, small ? 80 : 128, 104, '#ff0000');
    put(small, 194, 74, '#00ff00');
    wordTex.needsUpdate = true;
    shownAt = clock;
  }
  const sentence = {
    show(big, small) {
      if (!small && /<br>/.test(big)) [big, small] = big.split('<br>');
      pending = [plain(big), plain(small)];
      turnAt = clock;
    },
  };

  // ---- Waves, shared by the shader and the lanterns ----
  const rings = [];
  let slot = 0;
  function wave([x, y], t0, col = WHITE, amp = 1, hidden = false) {
    // A hidden wave only rocks the lanterns: at the opening it is too dark to see the water move.
    if (!hidden) {
      water.uniforms.ring.value[slot].set(x, y, t0, amp);
      water.uniforms.tint.value[slot].set(col);
      slot = (slot + 1) % RINGS;
    }
    rings.push({ x, y, t0, amp });
    if (rings.length > RINGS) rings.shift();
  }
  function calm() {
    rings.length = 0;
    for (const r of water.uniforms.ring.value) r.set(0, 0, 0, 0);
  }
  function heightAt(x, y, t) {
    let h = 0,
      sx = 0,
      sy = 0;
    for (const r of rings) {
      const age = t - r.t0;
      if (age <= 0) continue;
      const dx = x - r.x,
        dy = y - r.y,
        l = Math.max(1e-3, Math.hypot(dx, dy)),
        R = V * age,
        u = l - R;
      if (Math.abs(u) > 2.4) continue;
      const e = (AMP * r.amp * Math.exp((-u * u) / (WIDTH * WIDTH))) / Math.sqrt(1 + 0.16 * R);
      h += e * Math.cos(WAVE * u);
      const d = -e * WAVE * Math.sin(WAVE * u);
      sx += (d * dx) / l;
      sy += (d * dy) / l;
    }
    return [h, sx, sy];
  }

  const eye = new T.Vector3();
  return {
    face,
    surface,
    lamps,
    rock,
    spot,
    M,
    foot,
    top,
    knob,
    area,
    edge,
    askPick,
    askAt,
    setLite,
    pens,
    labels,
    at,
    tag,
    sentence,
    wave,
    calm,
    water,
    clear() {
      for (const p of Object.values(pens)) p.n = 0;
      for (const s of Object.values(labels)) s.visible = false;
    },
    flush() {
      for (const p of Object.values(pens)) p.flush();
    },
    // t: page time in seconds
    frame(t, camera, moon) {
      clock = t;
      const u = water.uniforms;
      u.now.value = t;
      u.moon.value += (moon - u.moon.value) * 0.035;
      face.updateWorldMatrix(true, false);
      eye.setFromMatrixPosition(camera.matrixWorld);
      face.worldToLocal(eye);
      u.eye.value.copy(eye);
      const order = ['L', 'R', 'U', 'D'],
        on = [];
      order.forEach((k, i) => {
        const l = lamps[k];
        const [h, sx, sy] = heightAt(l.pos[0], l.pos[1], t);
        const w = t * 0.9 + i * 1.7;
        l.g.position.z = h * 1.5 + 0.02 * Math.sin(w);
        l.g.rotation.set(sy * 0.55 + 0.025 * Math.sin(w * 0.8), -sx * 0.55 + 0.025 * Math.cos(w), i * 0.5);
        const f = Math.exp(-Math.max(0, t - l.flash) * 2.1) * (t >= l.flash ? 1 : 0),
          flick = 0.93 + 0.07 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.1 + i);
        l.halo.material.opacity = 0.42 * flick + 0.55 * f;
        l.halo.scale.setScalar(4.8 + 3 * f);
        l.paper.color.setScalar(0.9 * flick + 0.35 * f);
        on.push(l.g.visible ? flick + 1.9 * f : 0);
      });
      u.lampOn.value.set(on[0], on[1], on[2], on[3]);
      if (pending) {
        // Dissolve the old words, then let the new ones gather.
        const k = shownAt === -Infinity ? 1 : (t - turnAt) / 0.28;
        u.wordsOn.value = Math.max(0, 1 - k);
        if (k >= 1) {
          print(pending);
          pending = null;
        }
      } else u.wordsOn.value = Math.min(1, (t - shownAt) / 0.55);
    },
    dispose() {
      for (const x of trash) x.dispose?.();
    },
  };
}
