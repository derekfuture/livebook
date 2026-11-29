// 英语 九年级上册 Unit 6 Beyond Earth · Section B 1a–1e 阅读 Reaching for the Stars（课本第 56–57 页，PDF 第 64–65 页）。
// 教学设计：课文在学生手里的书上读；屏幕是课文写的那个世界，按真实比例。老师读完一段，往前推一步，世界才动。
//   · 课本要的：读出段意（1c）、填思维导图（1d）、讨论（1e），落到单元目标 4（探索太空的意义和理由）。
//   · 学生难在：billion、trillion 换成亿、万亿常出错，对尺度没感觉；段意只会靠关键词配对；“为什么还要去”没有体感。
//   · 所以：四段是一条路的四段（想象 → 成就 → 挑战 → 期待）；课文里的数字就是飞过的距离，右上角把英文数词和中文单位并排；
//     读完从高处看整条路，四段沿纵深散开成 1c、1d 的结构（老师在学生自己做过以后再放）；
//     附一段课本外的同难度短文（新视野号），读懂了才找得到它在路上的位置；最后从旅行者 1 号回望地球，落到 BIG Question。
//   · 屏幕上只引短句；字幕三档（整句 / 关键词 / 不显示）由老师切。怎么提问、谁来答，都由老师定。
// 事实：月地平均 384,400 km；人类最远 400,171 km（阿波罗 13 号，1970，月球背面）；旅行者 1 号 1977 年发射，2025 年约 250 亿千米；
//   比邻星 4.24 光年 ≈ 40 万亿千米；新视野号 2015 年飞越冥王星，距地球约 48 亿千米；去火星的霍曼转移约 8.5 个月。
import * as THREE from 'three';
import { englishWorld } from './kit/englishWorld.js';
import { buildLaunchSite } from './kit/launchSite.js';
import reliefUrl from './data/earth_relief.jpg';
import nightUrl from './data/earth_night.jpg';
import moonUrl from './data/moon.jpg';

const AU = 1.496e8;
const RAD = { sun: 696000, earth: 6371, moon: 1737, mercury: 2440, venus: 6052, mars: 3390, jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622, proxima: 107000 };
const PLANETS = [
  { k: 'mercury', a: 0.387, ang: 2.3, c: 0x9c948c },
  { k: 'venus', a: 0.723, ang: 4.3, c: 0xe8d2a4 },
  { k: 'earth', a: 1, ang: 0.4, c: 0x5b8fd6 },
  { k: 'mars', a: 1.524, ang: 0.4 + Math.PI, c: 0xd2693e },
  { k: 'jupiter', a: 5.203, ang: 2.6, c: 0xd6b48c },
  { k: 'saturn', a: 9.537, ang: 3.9, c: 0xe6d29c },
  { k: 'uranus', a: 19.19, ang: 5.4, c: 0x9fd6dc },
  { k: 'neptune', a: 30.07, ang: 1.2, c: 0x4f78d8 },
];
const NAMES = { mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };
const ecl = (lon, lat, r) => { const a = THREE.MathUtils.degToRad(lon), b = THREE.MathUtils.degToRad(lat); return new THREE.Vector3(Math.cos(b) * Math.cos(a) * r, Math.sin(b) * r, -Math.cos(b) * Math.sin(a) * r); };
const POS = {};
for (const p of PLANETS) POS[p.k] = new THREE.Vector3(Math.cos(p.ang) * p.a * AU, 0, -Math.sin(p.ang) * p.a * AU);
POS.sun = new THREE.Vector3();
POS.moon = POS.earth.clone().add(new THREE.Vector3(-0.55, 0.12, -0.83).normalize().multiplyScalar(384400));
POS.voyager = ecl(260, 35, 2.5e10);
POS.proxima = ecl(239, -44, 4.0e13);
POS.nh = ecl(285, 2, 4.8e9);

// 数：英文每 1000 倍换一个词，中文每 10000 倍换一个
const EN = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
const ZH = [[1e12, '万亿'], [1e8, '亿'], [1e4, '万']];
const sig = (x) => (x >= 100 ? Math.round(x) : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('en-US');
function enNum(km) { for (const [v, w] of EN) if (km >= v) return { n: sig(km / v), w }; return { n: sig(km), w: '' }; }
function zhNum(km) { for (const [v, w] of ZH) if (km >= v) return `${sig(km / v)} ${w}`; return sig(km); }

const CSS = `
.sr-read{position:absolute;right:24px;top:72px;z-index:4;text-align:right;pointer-events:none;transition:opacity .4s}
.sr-read .n{font:600 clamp(26px,2.6vw,46px)/1.1 Georgia,serif;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.6)}
.sr-read .n small{font-size:.55em;color:rgba(255,255,255,.75)}
.sr-read .z{font:500 clamp(14px,1.2vw,19px)/1.5 "PingFang SC",sans-serif;color:#ffd59a;margin-top:2px}
.sr-read .lad{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}
.sr-read .lad span{font:500 12px/1 "PingFang SC",sans-serif;padding:5px 8px;border-radius:12px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.12)}
.sr-read .lad span.on{background:rgba(224,145,58,.35);border-color:rgba(255,200,130,.8);color:#fff}
.sr-read .lad b{font-family:Georgia,serif;font-weight:600;margin-right:4px}
.sr-tag{transform:translate(12px,-50%);font:600 clamp(13px,1.05vw,17px)/1.25 Georgia,serif;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.9)}
.sr-tag small{display:block;font:500 11px/1.4 "PingFang SC",sans-serif;color:rgba(255,224,180,.85)}
.sr-tag.c{transform:translate(-50%,14px);text-align:center}
.sr-tag.l{transform:translate(calc(-100% - 12px),-50%);text-align:right}
.sr-cards{position:absolute;inset:0;z-index:4;pointer-events:none;perspective:1400px;display:flex;align-items:center;justify-content:center}
.sr-q{position:absolute;left:50%;top:15%;transform:translateX(-50%);font:600 clamp(24px,2.4vw,40px)/1.3 Georgia,serif;color:#fff;text-align:center;white-space:nowrap;text-shadow:0 2px 16px rgba(0,0,0,.7)}
.sr-q small{display:block;font:500 13px/1.6 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-stack{position:relative;width:min(1180px,90vw);height:min(330px,40vh);margin-top:9vh;transform-style:preserve-3d;transform:rotateX(14deg)}
.sr-card{position:absolute;top:0;width:24%;min-height:62%;padding:18px 18px 16px;border-radius:16px;background:rgba(10,14,26,.78);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);color:#fff;transition:transform 1.1s cubic-bezier(.2,.8,.2,1),opacity .6s;box-sizing:border-box}
.sr-card .p{font:600 12px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-card .t{font:600 clamp(18px,1.6vw,26px)/1.25 Georgia,serif;margin:6px 0 10px;color:#ffcf86}
.sr-card .m{font:clamp(14px,1.15vw,18px)/1.45 Georgia,serif;color:#fff;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.14);margin-bottom:10px}
.sr-card .d{font:clamp(13px,1.05vw,16px)/1.5 Georgia,serif;color:rgba(255,255,255,.82)}
.sr-card .d div::before{content:"–";margin-right:6px;color:rgba(255,213,154,.7)}
.sr-text{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(860px,80vw);z-index:4;padding:26px 30px;border-radius:18px;background:rgba(10,14,26,.8);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(8px);transition:opacity .5s}
.sr-text .p{font:600 12px/1.4 "PingFang SC",sans-serif;letter-spacing:.14em;color:rgba(255,213,154,.85);text-transform:uppercase}
.sr-text .b{font:500 clamp(22px,2vw,34px)/1.5 Georgia,serif;color:#fff;margin-top:10px}
`;

function glowTex(spikes) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.1, 'rgba(255,255,255,.9)'); r.addColorStop(0.3, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  if (spikes) { g.globalCompositeOperation = 'lighter'; for (const [w, hh] of [[128, 2.5], [2.5, 128]]) { const l = g.createLinearGradient(64 - w / 2, 64 - hh / 2, 64 + w / 2, 64 + hh / 2); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.5, 'rgba(255,255,255,.8)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(64 - w / 2, 64 - hh / 2, w, hh); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bandTex(cols) {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d');
  for (let y = 0; y < 256; y++) { const k = (Math.sin(y * 0.21) + Math.sin(y * 0.083 + 1) * 0.6 + Math.sin(y * 0.5) * 0.25) * 0.5 + 0.5; g.fillStyle = cols[Math.min(cols.length - 1, Math.floor(k * cols.length))]; g.fillRect(0, y, 8, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function recordTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#f6d27a'); r.addColorStop(0.6, '#d9a441'); r.addColorStop(1, '#a8771f');
  g.fillStyle = r; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = 'rgba(90,60,10,.35)'; for (let k = 30; k < 124; k += 3) { g.beginPath(); g.arc(128, 128, k, 0, 7); g.stroke(); }
  g.fillStyle = '#7a5514'; g.beginPath(); g.arc(128, 128, 22, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// 旅行者 1 号：一面大天线（朝 +z，也就是朝着地球）、十边形的仪器舱、三根长杆（磁力计、核电池、科学仪器），舱壁上一张金唱片。单位：米
function voyagerModel() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.4, metalness: 0.05, side: THREE.DoubleSide });
  const foil = new THREE.MeshStandardMaterial({ color: 0x9a8656, roughness: 0.4, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a4744, roughness: 0.55, metalness: 0.35 });
  const R = 2.6;
  const dish = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 10, 0, Math.PI * 2, 0, 0.62), white); dish.rotation.x = -Math.PI / 2; dish.position.z = R - 0.25; g.add(dish);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), white); feed.rotation.x = Math.PI / 2; feed.position.z = 0.75; g.add(feed);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.48, 10), foil); bus.rotation.x = Math.PI / 2; bus.position.z = -0.55; g.add(bus);
  const rec = new THREE.Mesh(new THREE.CircleGeometry(0.31, 40), new THREE.MeshStandardMaterial({ map: recordTex(), roughness: 0.45, metalness: 0.2, emissive: 0x6b4a12, emissiveMap: recordTex(), emissiveIntensity: 0.55 }));
  rec.position.set(0.93, 0, -0.55); rec.rotation.y = Math.PI / 2; g.add(rec);
  const boom = (len, dir, r = 0.03, from = new THREE.Vector3(0, 0, -0.55)) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), dark); m.position.copy(from).add(dir.clone().normalize().multiplyScalar(len / 2)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(m); };
  boom(13, new THREE.Vector3(0.15, 1, -0.25), 0.02);                                      // 磁力计杆
  const rtg = new THREE.Vector3(-1, -0.35, -0.3).normalize();
  boom(2.6, rtg, 0.05);                                                                     // 核电池杆
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 12), dark); c.position.copy(rtg).multiplyScalar(1.3 + i * 0.5).add(new THREE.Vector3(0, 0, -0.55)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rtg); g.add(c); }
  const sci = new THREE.Vector3(1, -0.4, -0.35).normalize();
  boom(2.4, sci, 0.05);                                                                     // 科学仪器杆
  const plat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), foil); plat.position.copy(sci).multiplyScalar(2.4).add(new THREE.Vector3(0, 0, -0.55)); g.add(plat);
  return { group: g, record: rec };
}

// 太阳的表面：边缘暗一点（临边昏暗），米粒组织在慢慢翻
const sunMat = () => new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ float mu = max(dot(normalize(vN), normalize(vV)), 0.0); float limb = 0.3 + 0.7 * pow(mu, 0.45);
      float g = n3(vP * 9.0 + uTime * 0.08) * 0.6 + n3(vP * 23.0 - uTime * 0.05) * 0.4;
      vec3 c = mix(vec3(0.95, 0.30, 0.06), vec3(1.35, 0.82, 0.36), limb) * (0.78 + 0.44 * g) * limb;
      gl_FragColor = vec4(c, 1.0); }`,
});

export default {
  id: 'starreach',
  fig: 'Section B 1b',
  title: 'Reaching for the Stars：真实比例的飞行',
  flow: 'explore',
  ask: 'Can we visit the stars one day?',
  need: '课文里的数字就是飞过的距离。',
  conclusion: { crops: [{ page: 64, rect: [60, 255, 505, 360] }, { page: 64, rect: [60, 640, 505, 700] }], quote: 'They are real places like our own sun, and they are farther away than anyone imagined.', src: '课本 · Unit 6 Section B Reaching for the Stars' },

  create() {
    const group = new THREE.Group();
    let W = null, style = null, dead = false, beat = -1;
    const S = {};

    return {
      group, card: false, place: 'spread', size: { w: 0.1, d: 0.1, h: 0.05 },
      mount(u) {
        W = englishWorld(u, { crumb: '人教版 英语 九年级上册 · Unit 6 Beyond Earth', title: 'Reaching for the Stars · Section B 1a–1e', unit: 'u6open', exposure: 1.0, bloom: { strength: 0.75, radius: 0.5, threshold: 0.7 } });
        style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
        const { scene, camera, THREE: T } = W;
        camera.near = 0.05; camera.far = 30000; camera.updateProjectionMatrix();

        // ── 地面：发射场的夜（第 1 段：人们抬头看星星）
        const site = buildLaunchSite({ night: 1 });
        scene.add(site.group);

        // ── 太空：真实比例。所有东西按“千米 / 当前比例”放，镜头盯着的那一点放在原点附近（大尺度下不丢精度）
        const space = new T.Group(); space.visible = false; scene.add(space);
        const glow = glowTex(false), spark = glowTex(true);
        const bg = (() => {           // 背景星（无限远，跟着镜头）
          const n = 5000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) { const u2 = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u2 * u2); pos.set([r * Math.cos(a) * 9000, u2 * 9000, r * Math.sin(a) * 9000], i * 3); const b = 0.25 + Math.pow(Math.random(), 6) * 0.9; const t = Math.random(); col.set(t < 0.15 ? [b * 0.8, b * 0.88, b] : t > 0.9 ? [b, b * 0.86, b * 0.7] : [b, b, b], i * 3); }
          const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
          const p = new T.Points(geo, new T.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false })); p.frustumCulled = false; p.renderOrder = -1; return p;
        })();
        space.add(bg);
        const loader = new T.TextureLoader();
        const tex = (url) => { const t = loader.load(url); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
        const sunDirU = { value: new T.Vector3(1, 0, 0) };
        const lit = (map, extra = '') => new T.ShaderMaterial({
          uniforms: { map: { value: map }, night: { value: null }, uSun: sunDirU, hasNight: { value: 0 } },
          vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
          fragmentShader: `uniform sampler2D map; uniform sampler2D night; uniform vec3 uSun; uniform float hasNight; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
            void main(){ vec3 n = normalize(vN); float l = dot(n, normalize(uSun)); vec3 day = pow(texture2D(map, vUv).rgb, vec3(2.2));
              vec3 c = day * (smoothstep(-0.1, 0.35, l) * 1.6 + 0.012);
              ${extra}
              gl_FragColor = vec4(c, 1.0); }`,
        });
        const sphere = (r, mat) => new T.Mesh(new T.SphereGeometry(r, 64, 40), mat);
        // 太阳
        const sun = { mesh: sphere(1, sunMat()), glow: new T.Sprite(new T.SpriteMaterial({ map: spark, color: 0xffd9a8, transparent: true, depthWrite: false, blending: T.AdditiveBlending })) };
        space.add(sun.mesh, sun.glow);
        // 地球：白天的地貌 + 夜里的灯 + 一圈大气
        const earthMat = lit(tex(reliefUrl), 'if (hasNight > 0.5) { vec3 nl = pow(texture2D(night, vUv).rrr, vec3(2.2)) * vec3(1.0, 0.8, 0.5) * 2.4; c += nl * (1.0 - smoothstep(-0.15, 0.1, l)); } float rim = pow(1.0 - max(dot(n, vV), 0.0), 3.0); c += vec3(0.25, 0.5, 1.0) * rim * (0.25 + smoothstep(-0.3, 0.4, l));');
        earthMat.uniforms.night.value = tex(nightUrl); earthMat.uniforms.hasNight.value = 1;
        const bodies = {};
        const mk = (k, mesh, color, marker = 1) => {
          const m = new T.Sprite(new T.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
          space.add(mesh, m); bodies[k] = { mesh, marker: m, r: RAD[k] || 1, pos: POS[k], markerPx: 9 * marker, color };
          return bodies[k];
        };
        mk('earth', sphere(1, earthMat), 0x7fb0ff, 1.2);
        mk('moon', sphere(1, lit(tex(moonUrl))), 0xdedbd2, 1.5);
        const solid = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.9 });
        for (const p of PLANETS) if (p.k !== 'earth') {
          const mat = p.k === 'jupiter' ? lit(bandTex(['#c9a27a', '#e3c9a6', '#b88a62', '#efe0c6'])) : p.k === 'saturn' ? lit(bandTex(['#d9c38f', '#e8d6a8', '#cdb27c'])) : solid(p.c);
          mk(p.k, sphere(1, mat), p.c, p.k === 'jupiter' || p.k === 'saturn' ? 1.1 : 0.85);
        }
        const ring = new T.Mesh(new T.RingGeometry(1.25, 2.3, 64), new T.MeshBasicMaterial({ color: 0xd8c79c, transparent: true, opacity: 0.55, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2 + 0.45; bodies.saturn.mesh.add(ring);
        const prox = mk('proxima', sphere(1, new T.MeshBasicMaterial({ color: new T.Color(1.0, 0.45, 0.25).multiplyScalar(4) })), 0xff7a4a, 1.6);
        // 轨道
        const orbits = PLANETS.map((p) => { const pts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a), 0, -Math.sin(a))); } const l = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.22 })); space.add(l); return { l, a: p.a * AU }; });
        // 旅行者 1 号
        const vg = voyagerModel(); space.add(vg.group);
        const vgMarker = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffe3a6, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); space.add(vgMarker);
        vg.group.lookAt(new T.Vector3(0, 0, 0).sub(POS.voyager).normalize());          // 天线朝着地球
        const vgAxes = () => ({ x: new T.Vector3(1, 0, 0).applyQuaternion(vg.group.quaternion), y: new T.Vector3(0, 1, 0).applyQuaternion(vg.group.quaternion), z: new T.Vector3(0, 0, 1).applyQuaternion(vg.group.quaternion) });
        // 新视野号（迁移材料）
        const nh = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffe3a6, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); space.add(nh);
        // 人类到过的范围：以地球为中心、半径 400,171 km 的一层光
        const reach = new T.Mesh(new T.SphereGeometry(1, 64, 40), new T.ShaderMaterial({
          transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide,
          uniforms: { uA: { value: 0 } },
          vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
          fragmentShader: 'uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 4.0); gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * f * 0.55 * uA, 1.0); }',
        }));
        space.add(reach);
        // 阿波罗 13 号的“8 字”自由返回轨道（绕到月球背面再回来）
        const apolloPts = (() => {
          const E = POS.earth, M = POS.moon, d = M.clone().sub(E), L = d.length(), u2 = d.clone().normalize(), side = new T.Vector3().crossVectors(u2, new T.Vector3(0, 1, 0)).normalize();
          const pts = []; for (let i = 0; i <= 200; i++) { const s = i / 200, a = s * Math.PI * 2; const x = (1 - Math.cos(a)) * 0.5 * (L + 13000 + 1737); const y = Math.sin(a) * (1 - Math.cos(a)) * 0.28 * 60000 * (s < 0.5 ? 1 : 1); pts.push(E.clone().add(u2.clone().multiplyScalar(x)).add(side.clone().multiplyScalar(Math.sin(a * 2) * 26000 + y * 0.0))); }
          return pts;
        })();
        const reachRing = (() => { const md = POS.moon.clone().sub(POS.earth).normalize(), side = new T.Vector3().crossVectors(md, new T.Vector3(0, 1, 0)).normalize(); const pts = []; for (let i = 0; i <= 200; i++) { const a = (i / 200) * Math.PI * 2; pts.push(POS.earth.clone().add(md.clone().multiplyScalar(Math.cos(a) * 400171)).add(side.clone().multiplyScalar(Math.sin(a) * 400171))); } return pts; })();
        const ringLine = new T.Line(new T.BufferGeometry().setFromPoints(reachRing.map(() => new T.Vector3())), new T.LineBasicMaterial({ color: 0xffb35a, transparent: true, opacity: 0 })); ringLine.frustumCulled = false; space.add(ringLine);
        const apollo = new T.Line(new T.BufferGeometry().setFromPoints(apolloPts.map(() => new T.Vector3())), new T.LineBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0 })); apollo.frustumCulled = false; space.add(apollo);
        // 去火星：半个椭圆（霍曼转移），一个小亮点沿着走
        const hoh = (() => { const r1 = AU, r2 = 1.524 * AU, a = (r1 + r2) / 2, e = (r2 - r1) / (r2 + r1), ang0 = PLANETS[2].ang; const pts = []; for (let i = 0; i <= 120; i++) { const th = (i / 120) * Math.PI; const r = (a * (1 - e * e)) / (1 + e * Math.cos(th)); pts.push(new T.Vector3(Math.cos(ang0 + th) * r, 0, -Math.sin(ang0 + th) * r)); } return pts; })();
        const hohLine = new T.Line(new T.BufferGeometry().setFromPoints(hoh.map(() => new T.Vector3())), new T.LineBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0 })); hohLine.frustumCulled = false; space.add(hohLine);
        const craft = new T.Sprite(new T.SpriteMaterial({ map: glow, color: 0xffd28a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); space.add(craft);
        // 太阳到比邻星的直线
        const starLine = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineDashedMaterial({ color: 0xffd28a, dashSize: 0.25, gapSize: 0.2, transparent: true, opacity: 0 })); starLine.frustumCulled = false; space.add(starLine);
        const sailMarker = new T.Sprite(new T.SpriteMaterial({ map: spark, color: 0xbfe0ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); space.add(sailMarker);
        const hemi = new T.HemisphereLight(0x8899bb, 0x111118, 0.25); space.add(hemi);
        const sunLight = new T.DirectionalLight(0xfff2e0, 2.2); space.add(sunLight, sunLight.target);

        // ── 镜头：盯着的点（千米）、比例（千米 / 单位）、方向、距离（单位）、视角
        const rig = { tgt: POS.sun.clone(), S: 1e6, dir: new T.Vector3(0, 0.3, 1).normalize(), dist: 10, fov: 45, up: new T.Vector3(0, 1, 0) };
        let anim = null;            // { from, to, t, dur, mode }
        const FAR = 8000;
        const tmp = new T.Vector3(), q = new T.Vector3();
        const pxWorld = (d) => (2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / innerHeight;          // 这个距离上 1 像素是多少单位
        const place = (km, out) => out.copy(km).sub(rig.tgt).divideScalar(rig.S);
        const clampFar = (v) => { const L = v.distanceTo(camera.position); if (L > FAR) v.sub(camera.position).multiplyScalar(FAR / L).add(camera.position); return v; };
        const vis = { orbits: 0, labels: new Set(), reach: 0, apollo: 0, hoh: 0, craft: 0, starLine: 0, sail: 0, nh: 0, voyager: 1 };
        const tags = {};
        const tagOf = (k, html, cls = '') => { tags[k] = W.tag(`<div class="sr-tag ${cls}">${html}</div>`, () => tags[k]._p); tags[k]._p = new T.Vector3(); tags[k].hidden = true; return tags[k]; };
        tagOf('sun', 'the Sun<small>太阳</small>', 'c'); tagOf('earth', 'Earth<small>地球</small>'); tagOf('moon', 'the Moon<small>月球 · 384,400 km</small>', 'l');
        for (const p of PLANETS) if (p.k !== 'earth') tagOf(p.k, NAMES[p.k], 'c');
        tagOf('voyager', 'Voyager 1<small>旅行者 1 号 · 1977 年发射</small>'); tags.voyager.dx = 70; tagOf('proxima', 'Proxima Centauri<small>比邻星 · 4.2 光年</small>', 'l');
        tagOf('nh', 'New Horizons<small>新视野号</small>'); tagOf('apollo', 'Apollo 13, 1970<small>人类到过的最远处 · 400,171 km</small>'); tags.apollo.dy = 34; tagOf('craft', '', 'c'); tags.craft.dy = -44; tagOf('sail', 'a much faster spacecraft<small>更快的飞船（设想）</small>');
        tagOf('record', 'a special record<small>金唱片：地球的声音和图片</small>'); tags.record.dx = 90; tags.record.dy = -70;

        W.tick((dt, t) => {
          site.update(dt, t, camera);
          if (!space.visible) return;
          // 镜头补间：比例按对数走；盯的点等比例够大了再挪（不然一开始就甩出画面）
          if (anim) {
            anim.t = Math.min(anim.dur, anim.t + dt); const k = anim.t / anim.dur, e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
            const ls0 = Math.log(anim.from.S), ls1 = Math.log(anim.to.S);
            rig.S = Math.exp(ls0 + (ls1 - ls0) * e);
            const zoomOut = ls1 > ls0 + 0.5, zoomIn = ls0 > ls1 + 0.5;
            const w = zoomOut ? Math.pow(e, 3) : zoomIn ? 1 - Math.pow(1 - e, 3) : e;
            rig.tgt.lerpVectors(anim.from.tgt, anim.to.tgt, w);
            rig.dir.lerpVectors(anim.from.dir, anim.to.dir, e).normalize();
            rig.dist = anim.from.dist + (anim.to.dist - anim.from.dist) * e;
            rig.fov = anim.from.fov + (anim.to.fov - anim.from.fov) * e;
            rig.up.lerpVectors(anim.from.up, anim.to.up, e).normalize();
            if (anim.t >= anim.dur) { const done = anim.done; anim = null; done?.(); }
          }
          const sway = 0.02;
          camera.position.copy(rig.dir).multiplyScalar(rig.dist).add(new T.Vector3(W.pointer.x * sway * rig.dist, -W.pointer.y * sway * rig.dist, 0));
          camera.fov = rig.fov; camera.updateProjectionMatrix();
          camera.up.copy(rig.up); camera.lookAt(0, 0, 0);
          bg.position.copy(camera.position);
          // 太阳光的方向（世界坐标里从各个天体指向太阳；太阳在 POS.sun）
          place(POS.sun, q);
          sunLight.position.copy(q); sunLight.target.position.set(0, 0, 0);
          // 天体：真实大小，太小就用一个固定像素的亮点
          const putBody = (b, km, r, px, label) => {
            place(km, tmp); const realR = r / rig.S; const L = tmp.distanceTo(camera.position);
            const far = L > FAR;
            if (far) clampFar(tmp);
            const D = tmp.distanceTo(camera.position), pw = pxWorld(D);
            if (b.mesh) { b.mesh.visible = !far && realR > pw * 0.6; b.mesh.position.copy(tmp); b.mesh.scale.setScalar(Math.max(realR, 1e-6)); }
            b.marker.visible = realR < pw * 3; b.marker.position.copy(tmp); b.marker.scale.setScalar(pw * px * 2.4);
            if (label) { const tg = tags[label]; tg._p.copy(tmp); tg.hidden = !vis.labels.has(label); if (!tg.hidden) tg.dy = Math.max(0, realR / pw * 0.0); }
            return tmp;
          };
          for (const [k, b] of Object.entries(bodies)) {
            const p = putBody(b, b.pos, b.r, b.markerPx, k);
            if (b.mesh?.material?.uniforms?.uSun) { /* 共用一个太阳方向：从天体指向太阳 */ }
            if (k === 'earth') { const e = tmp.clone(); place(POS.sun, q); sunDirU.value.copy(q.sub(e)).normalize(); }
            if (k === 'earth') { const rr = 400171 / rig.S; reach.position.copy(p); reach.scale.setScalar(rr); reach.material.uniforms.uA.value += (vis.reach - reach.material.uniforms.uA.value) * Math.min(1, dt * 3); reach.visible = false; }
          }
          // 太阳
          place(POS.sun, tmp); const L0 = tmp.distanceTo(camera.position), sunFar = L0 > FAR; if (sunFar) clampFar(tmp);
          { const D = tmp.distanceTo(camera.position), pw = pxWorld(D), ang = RAD.sun / rig.S / L0, rr = ang * D;          // rr：在现在这个（可能被拉近的）位置上，太阳该有多大
            sun.mesh.visible = !sunFar && rr > pw; sun.mesh.position.copy(tmp); sun.mesh.scale.setScalar(Math.max(rr, 1e-6)); sun.glow.position.copy(tmp); sun.glow.scale.setScalar(Math.max(rr * 2.6, pw * 46)); sun.mesh.material.uniforms.uTime.value = t; tags.sun._p.copy(tmp); tags.sun.hidden = !vis.labels.has('sun'); }
          // 轨道
          for (const o of orbits) { place(POS.sun, tmp); o.l.position.copy(tmp); o.l.scale.setScalar(o.a / rig.S); const on = vis.orbits && o.a / rig.S > pxWorld(camera.position.length()) * 4 && o.a / rig.S < FAR * 0.7; o.l.material.opacity += ((on ? 0.22 : 0) - o.l.material.opacity) * Math.min(1, dt * 3); o.l.visible = o.l.material.opacity > 0.005; }
          // 旅行者 1 号
          { place(POS.voyager, tmp); const L = tmp.distanceTo(camera.position), far = L > FAR; if (far) clampFar(tmp); const pw = pxWorld(tmp.distanceTo(camera.position)); const m = 0.001 / rig.S; vg.group.position.copy(tmp); vg.group.scale.setScalar(m); vg.group.visible = !far && m * 3 > pw * 2; vgMarker.position.copy(tmp); vgMarker.scale.setScalar(pw * 16); vgMarker.visible = vis.voyager && m * 3 < pw * 8; tags.voyager._p.copy(tmp); tags.voyager.hidden = !vis.labels.has('voyager');
            vg.record.getWorldPosition(tags.record._p); tags.record.hidden = !vis.labels.has('record'); }
          // 新视野号
          { place(POS.nh, tmp); if (tmp.distanceTo(camera.position) > FAR) clampFar(tmp); const pw = pxWorld(tmp.distanceTo(camera.position)); nh.position.copy(tmp); nh.scale.setScalar(pw * 18); nh.material.opacity += ((vis.nh ? 1 : 0) - nh.material.opacity) * Math.min(1, dt * 3); nh.visible = nh.material.opacity > 0.01; tags.nh._p.copy(tmp); tags.nh.hidden = !vis.labels.has('nh'); }
          // 阿波罗 13 号
          { const arr = apollo.geometry.attributes.position; apolloPts.forEach((p, i) => { place(p, tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); }); arr.needsUpdate = true; apollo.material.opacity += ((vis.apollo ? 0.9 : 0) - apollo.material.opacity) * Math.min(1, dt * 3); apollo.visible = apollo.material.opacity > 0.01; place(apolloPts[100], tags.apollo._p); tags.apollo.hidden = !vis.labels.has('apollo'); }
          { const arr = ringLine.geometry.attributes.position; reachRing.forEach((p, i) => { place(p, tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); }); arr.needsUpdate = true; ringLine.material.opacity += ((vis.reach ? 0.75 : 0) - ringLine.material.opacity) * Math.min(1, dt * 3); ringLine.visible = ringLine.material.opacity > 0.01; }
          // 去火星
          { const arr = hohLine.geometry.attributes.position; hoh.forEach((p, i) => { place(p, tmp); arr.setXYZ(i, tmp.x, tmp.y, tmp.z); }); arr.needsUpdate = true; hohLine.material.opacity += ((vis.hoh ? 0.85 : 0) - hohLine.material.opacity) * Math.min(1, dt * 3); hohLine.visible = hohLine.material.opacity > 0.01; }
          if (S.craftAt != null) { const i = Math.min(hoh.length - 1, Math.floor(S.craftAt * (hoh.length - 1))); place(hoh[i], tmp); craft.position.copy(tmp); craft.scale.setScalar(pxWorld(tmp.distanceTo(camera.position)) * 22); tags.craft._p.copy(tmp); }
          craft.material.opacity += ((vis.craft ? 1 : 0) - craft.material.opacity) * Math.min(1, dt * 4); craft.visible = craft.material.opacity > 0.01; tags.craft.hidden = !vis.labels.has('craft');
          // 太阳—比邻星
          { const a = place(POS.sun, new T.Vector3()), b = place(POS.proxima, new T.Vector3()); if (b.distanceTo(camera.position) > FAR) clampFar(b); starLine.geometry.setFromPoints([a, b]); starLine.computeLineDistances(); starLine.material.dashSize = a.distanceTo(b) / 90; starLine.material.gapSize = a.distanceTo(b) / 140; starLine.material.opacity += ((vis.starLine ? 0.7 : 0) - starLine.material.opacity) * Math.min(1, dt * 3); starLine.visible = starLine.material.opacity > 0.01;
            if (S.sailAt != null) { const p = a.clone().lerp(b, S.sailAt); sailMarker.position.copy(p); sailMarker.scale.setScalar(pxWorld(p.distanceTo(camera.position)) * 30); tags.sail._p.copy(p); }
            sailMarker.material.opacity += ((vis.sail ? 1 : 0) - sailMarker.material.opacity) * Math.min(1, dt * 4); sailMarker.visible = sailMarker.material.opacity > 0.01; tags.sail.hidden = !vis.labels.has('sail'); }
          if (S.extra) S.extra(dt, t);
        });

        // ── 右上角的距离读数：英文数词和中文单位并排
        const read = document.createElement('div'); read.className = 'sr-read'; read.style.opacity = 0; W.root.append(read);
        let readKm = 0, readTo = 0, readFrom = 0, readT = 1, readDur = 1;
        const drawRead = (km) => {
          const e = enNum(km), lad = ['thousand', 'million', 'billion', 'trillion'], zhOf = { thousand: '千', million: '百万', billion: '十亿', trillion: '万亿' };
          read.innerHTML = `<div class="n">${e.n} <small>${e.w ? `${e.w} ` : ''}km</small></div><div class="z">= ${zhNum(km)} 千米</div><div class="lad">${lad.map((w) => `<span class="${w === e.w ? 'on' : ''}"><b>${w}</b>${zhOf[w]}</span>`).join('')}</div>`;
        };
        const readout = (km, dur = 2.4) => { if (km == null) { read.style.opacity = 0; return; } read.style.opacity = 1; readFrom = readKm || km; readTo = km; readT = 0; readDur = dur; };
        W.tick((dt) => { if (readT < 1) { readT = Math.min(1, readT + dt / readDur); const e = readT < 0.5 ? 4 * readT ** 3 : 1 - (-2 * readT + 2) ** 3 / 2; readKm = Math.exp(Math.log(readFrom) + (Math.log(readTo) - Math.log(readFrom)) * e); drawRead(readKm); } });
        S.readText = (html) => { read.style.opacity = 1; readT = 1; read.innerHTML = html; };

        // ── 卡片层（1c、1d 的结构 / 迁移材料）
        const cards = document.createElement('div'); cards.className = 'sr-cards'; cards.style.display = 'none'; W.root.append(cards);
        const textCard = document.createElement('div'); textCard.className = 'sr-text'; textCard.style.opacity = 0; textCard.style.display = 'none'; W.root.append(textCard);

        // ── 一步一步
        const toRig = (o) => ({ tgt: (o.tgt || rig.tgt).clone(), S: o.S ?? rig.S, dir: (o.dir || rig.dir).clone().normalize(), dist: o.dist ?? rig.dist, fov: o.fov ?? rig.fov, up: (o.up || new T.Vector3(0, 1, 0)).clone().normalize() });
        const fly = (o, dur = 2.6) => new Promise((done) => { const from = toRig(rig), to = toRig(o); anim = { from, to, t: 0, dur, done }; });
        const jump = (o) => { Object.assign(rig, toRig(o)); anim = null; };
        const setVis = (o) => { Object.assign(vis, { orbits: 0, reach: 0, apollo: 0, hoh: 0, craft: 0, starLine: 0, sail: 0, nh: 0, voyager: 1 }, o); vis.labels = new Set(o.labels || []); };
        const groundView = () => { site.group.visible = true; space.visible = false; camera.up.set(0, 1, 0); };
        const spaceView = () => { site.group.visible = false; space.visible = true; };
        const PARA = ['Paragraph 1 · Imagination', 'Paragraph 2 · Achievement', 'Paragraph 3 · Challenge', 'Paragraph 4 · Expectation'];
        let groundLook = { el: 19, az: 6, fov: 52 };
        const groundCam = () => { const a = THREE.MathUtils.degToRad(groundLook.az), e = THREE.MathUtils.degToRad(groundLook.el); camera.position.set(0, 1.7, 0); camera.fov = groundLook.fov; camera.updateProjectionMatrix(); camera.lookAt(Math.sin(a) * Math.cos(e) * 100, 1.7 + Math.sin(e) * 100, -Math.cos(a) * Math.cos(e) * 100); };
        const groundTick = W.tick(() => { if (site.group.visible) groundCam(); });
        // 走进一颗星：那颗星越来越亮、越来越大，亮到满屏时换成太空里的太阳
        const intoStar = new T.Sprite(new T.SpriteMaterial({ map: spark, color: 0xfff0d8, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
        const starDir = (() => { const a = THREE.MathUtils.degToRad(10), e = THREE.MathUtils.degToRad(40); return new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); })();
        intoStar.position.copy(starDir).multiplyScalar(6000).add(new T.Vector3(0, 1.7, 0)); intoStar.scale.setScalar(120); site.group.add(intoStar);

        const starView = (() => {          // 太阳在左、比邻星在右，连线横穿屏幕
          const L = POS.proxima.clone().normalize(), Y = new T.Vector3(0, 1, 0);
          const up = Y.clone().sub(L.clone().multiplyScalar(Y.dot(L))).normalize();
          let dir = new T.Vector3().crossVectors(up, L).add(up.clone().multiplyScalar(0.32)).normalize();
          const right = new T.Vector3().crossVectors(dir.clone().negate(), up).normalize();
          if (right.dot(L) < 0) dir = new T.Vector3().crossVectors(L, up).add(up.clone().multiplyScalar(0.32)).normalize();
          return { tgt: POS.proxima.clone().multiplyScalar(0.5), S: 4.0e13 / 10.5, dir, dist: 14, fov: 45, up };
        })();
        const moonDir = POS.moon.clone().sub(POS.earth).normalize();
        const earthMoonView = (() => {
          const Sx = 12742, side = new T.Vector3().crossVectors(moonDir, new T.Vector3(0, 1, 0)).normalize();
          const tgt = POS.earth.clone().add(moonDir.clone().multiplyScalar(384400 * 0.18)).add(new T.Vector3(0, -0.32 * Sx, 0));          // 地球大大地在左边，月亮在中间偏右（按角度算出来的机位）
          const cam = POS.earth.clone().add(moonDir.clone().multiplyScalar(-3.07 * Sx)).add(new T.Vector3(0, 0.66 * Sx, 0)).add(side.clone().multiplyScalar(2.18 * Sx));
          const d = cam.clone().sub(tgt);
          return { tgt, S: Sx, dir: d.clone().normalize(), dist: d.length() / Sx, fov: 48 };
        })();
        const BEATS = [
          { // 0 第 1 段：抬头看星星
            enter: () => { groundView(); setVis({}); groundLook = { el: 19, az: 6, fov: 52 }; intoStar.material.opacity = 0.9; intoStar.scale.setScalar(120); readout(null); },
            cap: { head: PARA[0], en: 'people have <span class="k">looked up at the stars</span> and <span class="k">wondered</span> what they were like', keys: ['looked up at the stars', 'wondered'], zh: '人类一直抬头看星星，想知道它们是什么样子。' },
          },
          { // 1 星星是真实的地方，像我们的太阳：走进那颗星
            enter: async (back) => {
              readout(null); setVis({ labels: ['sun'] });
              if (back) { spaceView(); jump({ tgt: POS.sun, S: RAD.sun / 1.3, dir: new T.Vector3(0.25, 0.12, 1), dist: 10, fov: 45 }); return; }
              groundView();
              const my = beat;          // 那颗星亮到满屏但不刺眼（投影上一片纯白会晃眼），亮到最满时换成太空里的太阳
              const a0 = { ...groundLook }, t0 = performance.now();
              await new Promise((done) => { const off = W.tick(() => { if (beat !== my) { off(); done(); return; } const k = Math.min(1, (performance.now() - t0) / 1900), e = k * k * (3 - 2 * k); groundLook = { el: a0.el + (40 - a0.el) * e, az: a0.az + (10 - a0.az) * e, fov: a0.fov + (6 - a0.fov) * e }; intoStar.scale.setScalar(120 + 1150 * e * e); intoStar.material.opacity = 0.9 + 0.1 * e; W.bloomPass.strength = 0.45 + 1.15 * e * e; if (k >= 1) { off(); done(); } }); });
              if (dead || beat !== my) { W.bloomPass.strength = 0.75; intoStar.scale.setScalar(120); return; }          // 老师已经翻到别的一步了
              spaceView(); jump({ tgt: POS.sun, S: RAD.sun / 7, dir: new T.Vector3(0.25, 0.12, 1), dist: 10, fov: 45 });
              const t1 = performance.now();
              W.tick(function f() { if (beat !== my) return W.updaters.delete(f); const k = Math.min(1, (performance.now() - t1) / 900); W.bloomPass.strength = 1.6 - 0.85 * k; return k >= 1 ? W.updaters.delete(f) : null; });
              await fly({ S: RAD.sun / 1.3 }, 2.6);
            },
            cap: { head: PARA[0], en: 'They are <span class="k">real places</span> like our own sun', keys: ['real places', 'like our own sun'], zh: '星星是真实存在的地方，就像我们的太阳。' },
          },
          { // 2 我们能去星星那里吗：拉远，看见行星和满天的星
            enter: (back) => { spaceView(); readout(null); setVis({ orbits: 1, labels: ['sun', 'earth', 'mars', 'jupiter'] }); return fly({ tgt: POS.sun, S: (6 * AU) / 10, dir: new T.Vector3(0.15, 0.45, 1), dist: 12, fov: 45 }, back ? 1.6 : 3.4); },
            cap: { head: PARA[0], en: '<span class="k">Can we visit the stars one day?</span>', keys: ['Can we visit the stars one day?'], zh: '我们有一天能去星星那里吗？' },
          },
          { // 3 第 2 段：飞得最远的人造物体——旅行者 1 号
            enter: (back) => { spaceView(); setVis({ labels: ['voyager'], voyager: 0 }); readout(2.5e10, 0.1); const ax = vgAxes(); return fly({ tgt: POS.voyager, S: 0.0022, dir: ax.z.clone().multiplyScalar(0.62).add(ax.x.clone().multiplyScalar(0.7)).add(ax.y.clone().multiplyScalar(0.28)).normalize(), dist: 9.5, fov: 40, up: ax.y }, back ? 1.8 : 4.2); },
            cap: { head: PARA[1], en: 'The man-made object which has <span class="k">travelled farthest</span> from Earth is <span class="k">Voyager 1</span>', keys: ['travelled farthest', 'Voyager 1', '1977'], zh: '飞得离地球最远的人造物体，是 1977 年发射的旅行者 1 号。' },
          },
          { // 4 金唱片
            enter: () => { spaceView(); setVis({ labels: ['record'], voyager: 0 }); readout(null); const ax = vgAxes(); const off = ax.x.clone().multiplyScalar(0.93).add(ax.z.clone().multiplyScalar(-0.55)).multiplyScalar(0.001); return fly({ tgt: POS.voyager.clone().add(off), S: 0.0005, dir: ax.x.clone().add(ax.z.clone().multiplyScalar(0.35)).add(ax.y.clone().multiplyScalar(0.25)).normalize(), dist: 4.2, fov: 38, up: ax.y }, 2.4); },
            cap: { head: PARA[1], en: 'a <span class="k">special record</span> with <span class="k">sounds and pictures</span> from Earth', keys: ['a special record', 'sounds and pictures'], zh: '它带着一张唱片，上面有地球的声音和图片。' },
          },
          { // 5 25 billion km：拉远，看它在海王星外面多远
            enter: () => { spaceView(); setVis({ orbits: 1, labels: ['voyager', 'sun', 'neptune'] }); readout(2.5e10); return fly({ tgt: POS.voyager.clone().multiplyScalar(0.42), S: 2.5e10 / 7.5, dir: new T.Vector3(0.1, 0.75, 0.65), dist: 14, fov: 45 }, 3.6); },
            cap: { head: PARA[1], en: 'By 2025, Voyager 1 was over <span class="k">25 billion kilometres</span> from Earth', keys: ['25 billion kilometres'], zh: '到 2025 年，旅行者 1 号离地球已经超过 250 亿千米。' },
          },
          { // 6 比邻星：40 trillion km，整个太阳系缩成一个点
            enter: () => { spaceView(); setVis({ starLine: 1, labels: ['proxima', 'sun'] }); readout(4.0e13, 3.6); return fly(starView, 4.2); },
            cap: { head: PARA[1], en: 'Proxima Centauri … about <span class="k">40 trillion kilometres</span>!', keys: ['4.2 light years', '40 trillion kilometres'], zh: '比邻星在 4.2 光年外，大约 40 万亿千米。' },
          },
          { // 7 第 3 段：人类亲自到过的最远处，只有 40 万千米（一路拉回地球和月亮）
            enter: () => { spaceView(); setVis({ apollo: 1, labels: ['earth', 'moon', 'apollo'] }); readout(400000, 3.6); return fly(earthMoonView, 4.4); },
            cap: { head: PARA[2], en: 'The farthest that any human has travelled … only about <span class="k">400,000 kilometres</span>', keys: ['only about 400,000 kilometres', 'the far side of the moon'], zh: '人类亲自到过的最远处，只有大约 40 万千米，在月球背面。' },
          },
          { // 8 去火星要六到九个月
            enter: () => {
              spaceView(); setVis({ orbits: 1, hoh: 1, craft: 1, labels: ['earth', 'mars', 'sun', 'craft'] }); readout(null);
              S.craftAt = 0; const t0 = performance.now(); let shown = -1;
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 2600) / 6000)); S.craftAt = k; const months = Math.round(k * 8.5 * 10) / 10; const m = Math.floor(months); if (m !== shown) { shown = m; tags.craft.el.firstChild.innerHTML = `month ${m}<small>第 ${m} 个月</small>`; } };
              return fly({ tgt: POS.sun, S: (1.9 * AU) / 6, dir: new T.Vector3(0.0, 0.85, 0.52), dist: 12, fov: 45 }, 3.2);
            },
            leave: () => { S.extra = null; S.craftAt = null; },
            cap: { head: PARA[2], en: 'even a journey to the planet Mars will take around <span class="k">six to nine months</span>', keys: ['six to nine months'], zh: '就连去火星，也要六到九个月。' },
          },
          { // 9 去另一颗恒星：几十万年
            enter: () => {
              spaceView(); setVis({ starLine: 1, sail: 0, labels: ['proxima', 'sun'] }); readout(null);
              const t0 = performance.now();
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 2000) / 7000)); const yrs = Math.pow(10, 1 + k * 4); S.readText(`<div class="n">${yrs >= 100000 ? '100,000+' : Math.round(yrs).toLocaleString('en-US')} <small>years</small></div><div class="z">飞了这么多年，还在路上</div>`); };
              return fly(starView, 3.6);
            },
            leave: () => { S.extra = null; },
            cap: { head: PARA[2], en: 'It might take <span class="k">hundreds of thousands of years</span> to get there!', keys: ['hundreds of thousands of years'], zh: '去另一颗恒星，可能要几十万年。' },
          },
          { // 10 第 4 段：不完全是空想——在路上睡觉，造快得多的飞船
            enter: () => {
              spaceView(); setVis({ starLine: 1, sail: 1, labels: ['proxima', 'sun', 'sail'] }); readout(null);
              const t0 = performance.now(); S.sailAt = 0;
              S.extra = () => { const k = Math.min(1, Math.max(0, (performance.now() - t0 - 900) / 5200)); S.sailAt = k * k * (3 - 2 * k) * 0.8; };
              return fly(starView, 1.2);
            },
            leave: () => { S.extra = null; },
            cap: { head: PARA[3], en: 'not a completely wild dream … <span class="k">sleep during their journey</span> … <span class="k">much faster spacecraft</span>', keys: ['sleep during their journey', 'much faster spacecraft'], zh: '这并不完全是空想：让宇航员在路上睡觉，或者造出快得多的飞船。' },
          },
          { // 11 读完：从高处看整条路，四段沿纵深散开成 1c、1d 的结构
            enter: () => {
              spaceView(); setVis({ starLine: 1, labels: [] }); readout(null);
              const C = [
                ['Paragraph 1', 'Imagination', 'Humans have long been curious about the stars.', ['looked up at the stars and wondered', 'learnt the truth about stars']],
                ['Paragraph 2', 'Achievement', 'No spacecraft has travelled close to a star.', ['Voyager 1, launched in 1977', 'a special record on board', '25 billion km vs 40 trillion km']],
                ['Paragraph 3', 'Challenge', 'Long distance space travel is difficult for humans.', ['humans: only about 400,000 km', 'Mars: six to nine months', 'health and safety']],
                ['Paragraph 4', 'Expectation', 'In the future, it may be possible to visit a star.', ['sleep during the journey', 'much faster spacecraft']],
              ];
              cards.innerHTML = `<div class="sr-q"><small>1c · 1d</small>Can we visit the stars one day?</div><div class="sr-stack">${C.map(([p, t, m, d]) => `<div class="sr-card"><div class="p">${p}</div><div class="t">${t}</div><div class="m">${m}</div><div class="d">${d.map((x) => `<div>${x}</div>`).join('')}</div></div>`).join('')}</div>`;
              cards.style.display = '';
              const els = [...cards.querySelectorAll('.sr-card')];
              els.forEach((e, i) => { e.style.left = '38%'; e.style.transform = `translateZ(${-i * 6}px) translateY(${i * 4}px)`; e.style.opacity = '0'; });
              requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((e, i) => { e.style.opacity = '1'; e.style.transitionDelay = `${0.25 + i * 0.12}s`; e.style.left = `${i * 25.3}%`; e.style.transform = `translateZ(${(1.5 - i) * 50}px) translateY(${(i % 2) * 18}px)`; })));
              return fly({ tgt: POS.proxima.clone().multiplyScalar(0.5), S: 4.0e13 / 7, dir: new T.Vector3(0.02, 1, 0.12), dist: 16, fov: 45 }, 2.4);
            },
            leave: () => { cards.style.display = 'none'; },
            cap: null,
          },
          { // 12 一段没读过的材料（我们写的，同难度）
            enter: () => {
              spaceView(); setVis({ orbits: 1, labels: ['sun', 'neptune'] }); readout(null);
              textCard.innerHTML = '<div class="p">New text · 课本外的同难度短文</div><div class="b">New Horizons was launched in 2006. In 2015, it flew past Pluto, about 5 billion kilometres from Earth.</div>';
              textCard.style.display = ''; requestAnimationFrame(() => { textCard.style.opacity = 1; });
              return fly({ tgt: POS.sun, S: 2.5e10 / 7.5, dir: new T.Vector3(0.1, 0.75, 0.65), dist: 14, fov: 45 }, 2.6);
            },
            leave: () => { textCard.style.opacity = 0; setTimeout(() => { if (textCard.style.opacity === '0') textCard.style.display = 'none'; }, 500); },
            cap: null,
          },
          { // 13 新视野号放到路上
            enter: () => { spaceView(); setVis({ orbits: 1, nh: 1, labels: ['nh', 'neptune', 'sun', 'voyager'] }); readout(5e9); return fly({ tgt: POS.nh.clone().multiplyScalar(0.6), S: 4.8e9 / 6, dir: new T.Vector3(0.12, 0.7, 0.7), dist: 14, fov: 45 }, 3.0); },
            cap: { head: 'New text', en: 'New Horizons flew past Pluto, about <span class="k">5 billion kilometres</span> from Earth', keys: ['5 billion kilometres'], zh: '新视野号飞过冥王星时，离地球大约 50 亿千米：在海王星外面一点，离旅行者 1 号还很远。' },
          },
          { // 14 从旅行者 1 号回望：地球只是一个暗淡的蓝点
            enter: () => { spaceView(); setVis({ labels: ['earth', 'sun'], voyager: 0 }); readout(null); return fly({ tgt: POS.earth, S: POS.voyager.distanceTo(POS.earth) / 14, dir: POS.voyager.clone().sub(POS.earth).normalize(), dist: 14, fov: 1.6 }, 4.0); },
            cap: { head: 'Unit 6 · BIG Question', en: '<span class="k">What does it take to explore space?</span>', keys: ['What does it take to explore space?'], zh: '从旅行者 1 号那里回头看，地球只是一个暗淡的蓝点。探索太空，需要什么？' },
          },
        ];

        const go = async (i, back = false) => {
          if (i < 0 || i >= BEATS.length) return;
          BEATS[beat]?.leave?.();
          beat = i;
          W.caption(BEATS[i].cap);
          W.nav({ onPrev: () => go(beat - 1, true), onNext: () => go(beat + 1), canPrev: i > 0, canNext: i < BEATS.length - 1, nextText: i === BEATS.length - 1 ? '读完了' : '下一步 ▶' });
          if (i !== 1) W.bloomPass.strength = i === 0 ? 0.45 : 0.75;
          await BEATS[i].enter(back);
        };
        S.go = go;
        groundCam();
        go(0);
      },
      dispose() { dead = true; W?.dispose(); style?.remove(); },
      update() {},
      debug: { get beat() { return beat; }, go: (i) => S.go?.(i), qa: [{ name: '第 1 段', run: () => {}, wait: 1.0 }, { name: '走进一颗星', run: () => S.go(1), wait: 3.6 }, { name: '旅行者 1 号', run: () => S.go(3), wait: 4.8 }] },
    };
  },
};
