// 高中地理 选择性必修1 第一章第二节 地球运动的地理意义 · 昼夜交替和时差、国际日界线（课本第 7–10 页，图 1.10、图 1.11、活动“计算不同地区的时差”）。
//
// 一个问题（课本开头）：F-22 战斗机从夏威夷飞往日本，过 180° 经线附近时电子系统失灵。那里没有山也没有风暴，有什么？
// 一颗真的地球坐在一圈“钟座”里：外圈是 24 小时的钟点，对着太阳不动；里圈是 24 个时区，跟着地球转。转到哪个钟点，那个时区就是几点。
// 课本这一段的因果，按顺序一步步演：
//   1. 地球自西向东转 → 各地轮流进昼半球 → 东边先看到日出 → 东边的钟点早；经度隔 15° 差 1 小时，分成 24 个时区；
//   2. 坐飞机一路往西，每过一个时区把表拨慢 1 小时 → 绕一圈回到原地，表比地面慢了整整一天 → 总得在哪条线上把日期改回来；
//   3. 设上国际日界线（原则上是 180° 经线）→ 时区圈按日期上色 → 往西过线加一天、往东过线减一天；再转地球，看新的一天从这条线开始、扫过全球。
// 教学示意：按春分、秋分画（太阳直射赤道，各地地方时 6 点日出），地轴竖着；飞机飞的时候把地球停住。算法在 kit/timezone.js，tools/geo/timezone_check.mjs 核对。
import * as THREE from 'three';
import { seg, buttons, note } from './kit/ui.js';
import { canvasTex } from './kit/props.js';
import { airLabel, noteBadge } from './kit/labels.js';
import { h } from '../ui/Panel.js';
import { liveLabel } from './kit/livelabel.js';
import { ll2v } from './kit/plates.js';
import { earthMaps } from '../live/WorldEarth.js';
import * as T from './kit/timezone.js';

const R = 0.085, CY = 0.1, D2R = Math.PI / 180, SUN = 4;          // SUN：太阳在哪个方位（从上往下看，从右边逆时针量的角度）
const RI = 0.098, RM = 0.124, RO = 0.15, TOP = 0.024;          // 里圈（时区）、外圈（钟点）的半径；钟座台面多高
const DAYS = ['#5277b0', '#d9812f', '#3f9470'], dayCol = (d) => DAYS[((d % 3) + 3) % 3];          // 一天一个颜色：同一天从头到尾不变色
const LAT = 25, FRONT = -90, START = 20;          // 飞机沿北纬 25° 飞（示意）；FRONT：正对镜头的方位；START：一打开是世界时 4 月 30 日 20:00
const CMP = ['北京', '东京', '莫斯科', '开罗', '伦敦', '华盛顿'], cityOf = (n) => T.CITIES.find((c) => c.name === n);
const V = (lat, lon, r) => new THREE.Vector3(...ll2v(lat, lon)).multiplyScalar(r);
const wrap = (a) => ((a + 540) % 360 + 360) % 360 - 180, ease = (k) => k * k * (3 - 2 * k);
const ASK = ['先猜一下（可以不猜）：一路往西飞，每过一个时区把表拨慢 1 小时。绕地球一圈回到原地，这块表会——', ['和地面一样', '慢一天', '快一天']];
const START_TXT = '里圈是 24 个时区，跟着地球转；外圈是钟点，对着太阳不动。<b>按住地球往右拖</b>，看谁先天亮。';

export default {
  id: 'timezone',
  fig: '图1.11',
  title: '时差和国际日界线',
  flow: 'explore',
  ask: '2007 年 2 月，一群 F-22 战斗机从夏威夷飞往日本。经过 180° 经线附近的海上时，导航等多个电子系统突然失灵。那里的海面上什么也没有，它们碰到了什么？',
  need: '转一转地球，看几座城市谁先日出；坐飞机往西绕地球一圈，看表差了多少；再设上国际日界线，飞过去一次，转一天看新的一天从哪里开始',
  conclusion: {
    page: 12,
    quote: '地球不停地自转，昼夜也就不断地交替。昼夜交替的周期是1个太阳日。……地球自西向东自转，在同一纬度地区，东边的地点比西边的地点先看到日出。这样，时间就有了早迟之分：东边的地点比西边的地点时间要早。同一瞬间，不同经度的地方，地方时不同，经度每隔15°，地方时相差1小时。……全球共分为24个时区，每个时区跨经度15°。……为了避免日期的紊乱，1884年的国际经度会议，还规定了原则上以180°经线作为地球上“今天”和“昨天”的分界线……地球上新的一天就从这里开始。东十二区和西十二区的区时相同，但是日期相差一天，即东十二区比西十二区早一天。',
    why: '钟点是地球自转排出来的：转到正对太阳的地方是正午，背对太阳的地方是午夜，所以越往东钟点越早，15° 差 1 小时。一路往西飞，每过一个时区拨慢 1 小时，绕完 24 个时区，一共拨慢了 24 小时，回到原地，日期就差了一天。所以要约定一条线，过线改一天：往西过线加一天，往东过线减一天，钟点不变。F-22 的电子系统没有考虑到这一下改日期。<br>同一时刻，地球上“今天”和“昨天”有两条分界：一条是正在午夜的经线，它随着地球自转扫过全球；一条是日界线，定在地球上不动。午夜走到日界线的那一刻，新的一天从线的西侧开始。<br>日界线原则上是 180° 经线，实际有曲折，是为了绕开陆地和岛群，让同一个地方用同一个日期。',
    src: '课本第 7–10 页 · 第一章 第二节 地球运动的地理意义',
  },

  create({ tag, camera }) {
    const root = new THREE.Group(), group = new THREE.Group(); root.add(group);          // group 整个转盘：飞机绕地球时，太阳、钟座、地球一起慢慢转，飞机一直在正面
    const fresh = () => ({ run: [], U: START, L: T.HAWAII, line: false, a: '北京', b: '伦敦', saw: {}, dawn: [], guess: null, used: false, plane: false, trips: [] });
    const S = { ...fresh(), yaw: 0, play: 0, fly: null, drag: null, drawn: 0, in: 1 };
    let W = null, U5 = START;          // U5：显示用的时间，取整到 5 分钟（画面、侧栏、日期都用它）

    // ---- 地球：真实的晕渲和夜里的灯光；昼夜、日期、时区的界线都在这一个着色器里 ----
    const M = earthMaps(), OW = 320, OH = 720, off = new Uint8Array(OW * OH * 4);          // 日界线和 180° 经线之间的地方：按 LINE 围出来的形状改一天（255 加一天，0 减一天）。横向 ±40°，纵向一个纬度 4 格
    for (let j = 0; j < OH; j++) for (let i = 0; i < OW; i++) { const lat = (j + 0.5) / 4 - 90, dl = (i + 0.5) / 4 - 40, e = T.eastOfLine(lat, dl), q = (j * OW + i) * 4; off[q] = dl > 0 && !e ? 255 : dl < 0 && e ? 0 : 128; off[q + 3] = 255; }
    const offTex = new THREE.DataTexture(off, OW, OH); offTex.needsUpdate = true;
    const uni = { day: { value: M.day }, night: { value: M.night }, off: { value: offTex }, s: { value: new THREE.Vector3(1, 0, 0) }, U: { value: 0 }, tint: { value: 0 }, zone: { value: 0 }, c0: { value: new THREE.Color(DAYS[0]) }, c1: { value: new THREE.Color(DAYS[1]) }, c2: { value: new THREE.Color(DAYS[2]) } };
    const globe = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 88), new THREE.ShaderMaterial({
      uniforms: uni,
      vertexShader: 'varying vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D day; uniform sampler2D night; uniform sampler2D off; uniform vec3 s; uniform float U; uniform float tint; uniform float zone; uniform vec3 c0; uniform vec3 c1; uniform vec3 c2;
        varying vec3 vP; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          vec3 n = normalize(vP); float d = dot(n, s), k = smoothstep(-0.05, 0.07, d);
          vec3 base = texture2D(day, vUv).rgb, lights = texture2D(night, vUv).rgb;
          vec3 c = mix(base * vec3(0.10, 0.13, 0.22) + lights * vec3(1.0, 0.8, 0.5) * 1.3, base * (0.62 + 0.95 * max(d, 0.0)), k);
          c += vec3(1.0, 0.5, 0.18) * 0.16 * exp(-pow(d / 0.055, 2.0));          // 晨昏线一道暖光
          float lon = degrees(atan(-n.z, n.x)), lat = degrees(asin(clamp(n.y, -1.0, 1.0)));
          // 时区的界线：7.5°、22.5°……
          float x = (lon + 7.5) / 15.0, e = abs(fract(x + 0.5) - 0.5) * 15.0 * cos(radians(lat)), w = fwidth(lat) * 0.9;
          c = mix(c, vec3(1.0), (1.0 - smoothstep(w * 0.35, w * 1.2, e)) * zone * 0.26 * step(abs(lat), 82.0) * step(0.1, 172.6 - abs(lon)));
          // 日期：每个时区按自己的区时算今天是哪天；日界线弯出去的地方跟着弯
          float dl = lon > 0.0 ? lon - 180.0 : lon + 180.0, o = abs(dl) < 40.0 ? texture2D(off, vec2((dl + 40.0) / 80.0, (lat + 90.0) / 180.0)).r : 0.5;
          float z = floor((lon + 7.5) / 15.0); if (lon >= 172.5) z = 12.0; if (lon < -172.5) z = -12.0;
          float dd = floor((U + z) / 24.0 + 0.0001); if (o > 0.75) dd += 1.0; if (o < 0.25) dd -= 1.0;
          float m = mod(dd, 3.0); vec3 dc = m < 0.5 ? c0 : m < 1.5 ? c1 : c2;
          float lum = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, dc * (0.12 + 0.22 * k + 1.5 * lum), tint * 0.62);          // 按原来的明暗染色：海陆、昼夜都还认得出
          float rim = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0); c += vec3(0.35, 0.6, 1.0) * rim * (0.15 + 0.5 * k);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    const kit = new THREE.Group(); group.add(kit);          // 钟座：地球落好以后从书面升起来
    const spin = new THREE.Group(); spin.position.y = CY; group.add(spin); spin.add(globe);

    // ---- 钟座：木头座子，铜边；台面外圈是钟点（不动），里圈是时区（跟着地球转） ----
    const brass = new THREE.MeshStandardMaterial({ color: 0xb89656, metalness: 0.6, roughness: 0.35, emissive: 0x3a2a10, emissiveIntensity: 0.4 }), wood = new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: 0.6 });
    const drum = new THREE.Mesh(new THREE.LatheGeometry([[RI - 0.004, 0.002], [RO + 0.007, 0.002], [RO + 0.007, 0.006], [RO + 0.003, 0.01], [RO + 0.003, TOP - 0.0012], [RI - 0.004, TOP - 0.0012], [RI - 0.004, 0.002]].map(([x, y]) => new THREE.Vector2(x, y)), 128), wood); drum.castShadow = true; kit.add(drum);
    for (const [r, t] of [[RO + 0.0025, 0.0016], [RM, 0.0007], [RI - 0.002, 0.0014]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 160), brass); m.rotation.x = Math.PI / 2; m.position.y = TOP; kit.add(m); }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, CY - R, 24), brass); post.position.y = (CY - R) / 2 + 0.001; kit.add(post);
    const N = 2048, polar = (g, deg, r) => { const a = deg * D2R; return [(1 + (Math.cos(a) * r) / RO) * N / 2, (1 - (Math.sin(a) * r) / RO) * N / 2]; };          // 方位角、半径 → 贴图上的像素
    const flat = (r0, r1, map, y, parent, o = {}) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160, 1), new THREE.MeshBasicMaterial({ map, transparent: true, ...o })); const P = m.geometry.attributes.position, uv = m.geometry.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) / RO + 1) / 2, (P.getY(i) / RO + 1) / 2); m.rotation.x = -Math.PI / 2; m.position.y = y; m.raycast = () => {}; parent.add(m); return m; };
    const word = (g, t, deg, r, font, color) => { const [x, y] = polar(g, deg, r); g.save(); g.translate(x, y); g.rotate((-deg - 90) * D2R); g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
    const F = '"PingFang SC", "Songti SC", sans-serif';
    const hourTex = canvasTex(N, N, (g) => {
      g.clearRect(0, 0, N, N);
      for (let i = 0; i < 720; i++) {          // 底色：白天亮、夜里暗，6 点、18 点是晨昏
        const az = i / 2, hr = 12 + wrap(az - SUN) / 15, d = Math.cos((hr - 12) * 15 * D2R), k = Math.max(0, Math.min(1, d * 1.6 + 0.5)), warm = Math.exp(-((d / 0.16) ** 2)) * 0.45, mix = (a, b, w) => a + (b - a) * w;
        g.fillStyle = `rgb(${[[28, 246, 236], [38, 236, 160], [66, 208, 96]].map(([a, b, c]) => Math.round(mix(mix(a, b, k), c, warm))).join(',')})`;
        g.beginPath(); g.moveTo(...polar(g, az - 0.05, RM)); for (const x of [az - 0.05, az + 0.6]) g.lineTo(...polar(g, x, RO)); g.lineTo(...polar(g, az + 0.6, RM)); g.fill();
      }
      for (let q = 0; q < 24; q++) {
        const az = SUN + (q - 12) * 15, lit = q > 6 && q < 18, ink = lit ? '#3a2c14' : '#f2ead6';
        g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(...polar(g, az, RM)); g.lineTo(...polar(g, az, RM + 0.0035)); g.stroke();
        g.lineWidth = 2.5; for (const f of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(...polar(g, az + f * 15, RM)); g.lineTo(...polar(g, az + f * 15, RM + (f === 0.5 ? 0.0024 : 0.0015))); g.stroke(); }
        word(g, `${q}`, az, RM + 0.0125, `${q % 6 ? 600 : 800} ${q % 6 ? 72 : 100}px ${F}`, ink);
      }
      word(g, '午夜', SUN + 180 + 7.5, RM + 0.013, `600 46px ${F}`, '#c9d4ee'); word(g, '正午', SUN + 7.5, RM + 0.013, `600 46px ${F}`, '#7a5410');
      word(g, '日出', SUN - 90 + 7.5, RM + 0.013, `600 46px ${F}`, '#7c2f0a'); word(g, '日落', SUN + 90 + 7.5, RM + 0.013, `600 46px ${F}`, '#7c2f0a');
    });
    hourTex.anisotropy = 8; flat(RM, RO, hourTex, TOP + 0.0004, kit);
    // 里圈：25 块（东、西十二区各半块），没设日界线时一深一浅（和图 1.11 一样），设了以后按日期上色
    const dial = new THREE.Group(); kit.add(dial);
    const cells = [-12, ...Array.from({ length: 23 }, (_, i) => i - 11), 12].map((n) => { const half = Math.abs(n) === 12, from = n === -12 ? -180 : n * 15 - 7.5, m = new THREE.Mesh(new THREE.RingGeometry(RI, RM, half ? 6 : 12, 1, from * D2R, (half ? 7.5 : 15) * D2R), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.rotation.x = -Math.PI / 2; m.position.y = TOP + 0.0004; m.raycast = () => {}; dial.add(m); return { n, m }; });
    const zoneTex = canvasTex(N, N, (g) => {
      g.clearRect(0, 0, N, N);
      for (let n = -11; n <= 12; n++) {
        const az = n * 15; g.strokeStyle = 'rgba(40,34,24,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(...polar(g, az + 7.5, RI)); g.lineTo(...polar(g, az + 7.5, RM)); g.stroke();
        g.fillStyle = '#c43a2a'; const p = [polar(g, az, RM - 0.0004), polar(g, az - 0.9, RM - 0.0036), polar(g, az + 0.9, RM - 0.0036)]; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.fill();          // 红尖：这个时区的中央经线，指着几点就是几点
        if (n === 12) { word(g, '东十二', 176.1, RI + 0.0095, `700 32px ${F}`, '#1d1a14'); word(g, '西十二', -176.1, RI + 0.0095, `700 32px ${F}`, '#1d1a14'); } else word(g, T.zoneName(n), az, RI + 0.0095, `700 ${Math.abs(n) > 10 ? 47 : 56}px ${F}`, '#1d1a14');
      }
    });
    zoneTex.anisotropy = 8; const zoneText = flat(RI, RM, zoneTex, TOP + 0.0008, dial, { depthWrite: false }); zoneText.renderOrder = 2;

    // ---- 太阳：在钟座外面 12 点那一头，几道平行的光照过来 ----
    const glow = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [o, c] of [[0, 'rgba(255,252,236,1)'], [0.26, 'rgba(255,238,176,1)'], [0.32, 'rgba(255,206,98,0.75)'], [0.55, 'rgba(255,180,70,0.22)'], [1, 'rgba(255,170,60,0)']]) gr.addColorStop(o, c); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const sd = new THREE.Vector3(Math.cos(SUN * D2R), 0, -Math.sin(SUN * D2R)), side = new THREE.Vector3(-sd.z, 0, sd.x);
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false })); sun.scale.setScalar(0.064); sun.position.copy(sd).multiplyScalar(0.19).setY(CY); sun.raycast = () => {}; group.add(sun);
    const rayM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float t; uniform float a; varying vec2 vUv; void main(){ float e = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.8, 1.0, vUv.y)); float f = 0.45 + 0.55 * smoothstep(0.55, 1.0, fract(vUv.y * 2.0 - t)); gl_FragColor = vec4(1.0, 0.72, 0.25, e * f * a * 0.9); }' });
    for (const [u, y] of [[-0.05, 0.028], [0, 0.056], [0.05, 0.028], [-0.03, -0.012], [0.03, -0.012]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0007, 0.0007, 0.05, 6, 1, true), rayM); m.position.copy(sd).multiplyScalar(0.138).addScaledVector(side, u).setY(CY + y); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sd.clone().negate()); m.raycast = () => {}; group.add(m); }

    // ---- 国际日界线：按课本图 1.11 的走法，设上的时候从北往南画出来 ----
    const pts = []; for (let i = 1; i < T.LINE.length; i++) { const [a, x] = T.LINE[i - 1], [b, y] = T.LINE[i], n = Math.max(2, Math.ceil(Math.max(Math.abs(a - b), Math.abs(x - y)) / 1.5)); for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push(V(a + (b - a) * k / n, 180 + x + (y - x) * k / n, R * 1.008)); }
    const lineCurve = new THREE.CurvePath(); for (let i = 1; i < pts.length; i++) lineCurve.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
    const lineGeo = new THREE.TubeGeometry(lineCurve, 420, 0.00085, 6), idl = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0xff3d9a })); idl.raycast = () => {}; spin.add(idl);
    const cut = new THREE.Mesh(new THREE.BoxGeometry(RM - RI, 0.0014, 0.0014), idl.material); cut.position.set(-(RI + RM) / 2, TOP + 0.0014, 0); cut.raycast = () => {}; dial.add(cut);          // 时区圈上也有这条线：东、西十二区之间
    const lineCount = lineGeo.index.count;

    // ---- 城市：一颗亮点；名字和当地钟点浮在旁边，转到背面就收起 ----
    const live = (parent, hgt, px = 60) => liveLabel(parent, hgt * (innerWidth < 600 ? 1.35 : 1), { px, align: 0 });
    const cities = T.CITIES.map((c) => { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0015, 14, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c8 })); dot.position.copy(V(c.lat, c.lon, R * 1.004)); dot.raycast = () => {}; spin.add(dot); const ring = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 14, 10), new THREE.MeshBasicMaterial({ color: 0xc43a2a, side: THREE.BackSide })); ring.position.copy(dot.position); ring.raycast = () => {}; spin.add(ring); return { ...c, z: T.zoneOf(c.lon), n: V(c.lat, c.lon, 1), dot, label: live(group, 0.0085) }; });
    const dates = [0, 1, 2].map(() => live(group, 0.0125, 66)), born = airLabel(group, '新的一天从这里开始', { h: 0.0105, color: '#c2266f', icon: 'flag', dim: 0 }), dawnL = airLabel(group, '日出', { h: 0.0095, color: '#b4531a', icon: 'sun', dim: 0 });
    born.setOn(false); dawnL.setOn(false); let bornT = 0, dawnT = 0, dawnCity = null;

    // ---- 飞机：沿北纬 25° 往西、往东飞；机上有一块表 ----
    const plane = new THREE.Group(), body = new THREE.Group(); spin.add(plane); plane.add(body);
    { const sh = new THREE.Shape(); [[0.01, 0], [0.0062, 0.0011], [0.0022, 0.0016], [-0.0042, 0.0066], [-0.0062, 0.0066], [-0.0052, 0.0022], [-0.0086, 0.0036], [-0.0096, 0.0036], [-0.0084, 0.0008], [-0.0084, -0.0008], [-0.0096, -0.0036], [-0.0086, -0.0036], [-0.0052, -0.0022], [-0.0062, -0.0066], [-0.0042, -0.0066], [0.0022, -0.0016], [0.0062, -0.0011]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.0008, bevelEnabled: true, bevelThickness: 0.0005, bevelSize: 0.0003, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
      const grey = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, roughness: 0.45, metalness: 0.3, emissive: 0x59636f, emissiveIntensity: 0.5 }), fus = new THREE.Mesh(new THREE.SphereGeometry(0.0016, 16, 12), grey), cab = new THREE.Mesh(new THREE.SphereGeometry(0.0009, 14, 10), new THREE.MeshStandardMaterial({ color: 0x2c4a68, roughness: 0.15 }));
      body.add(new THREE.Mesh(g, grey)); fus.scale.set(5, 0.8, 0.9); fus.position.set(0, 0.0008, 0); body.add(fus); cab.scale.set(2, 0.9, 0.8); cab.position.set(0.0045, 0.0019, 0); body.add(cab); for (const z of [-1, 1]) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.0026, 0.0026, 0.0003), grey); fin.position.set(-0.0072, 0.0022, z * 0.0014); fin.rotation.x = z * 0.4; body.add(fin); } body.scale.setScalar(1.15); }
    const planePick = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), new THREE.MeshBasicMaterial({ visible: false })); planePick.userData.pick = true; plane.add(planePick);
    const TRN = 200, trP = new Float32Array(TRN * 3), trG = new THREE.BufferGeometry(); trG.setAttribute('position', new THREE.BufferAttribute(trP, 3)); trG.setDrawRange(0, 0);          // 飞过的航迹
    const trail = new THREE.Points(trG, new THREE.PointsMaterial({ color: 0xffffff, size: 0.0016, transparent: true, opacity: 0.85, depthWrite: false })); trail.raycast = () => {}; trail.frustumCulled = false; spin.add(trail); let trN = 0, trL = null;
    const pushTrail = () => { if (trL != null && Math.abs(S.L - trL) < 2) return; trL = S.L; if (trN === TRN) trP.copyWithin(0, 3); else trN++; const p = V(LAT, S.L, R * 1.045); trP.set([p.x, p.y, p.z], (trN - 1) * 3); trG.setDrawRange(0, trN); trG.attributes.position.needsUpdate = true; }, clearTrail = () => { trN = 0; trL = null; trG.setDrawRange(0, 0); };
    const planeClock = live(group, 0.0115), homeClock = live(group, 0.0095);
    const home = new THREE.Mesh(new THREE.SphereGeometry(0.0017, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd05a })); home.position.copy(V(19.6, T.HAWAII, R * 1.004)); home.raycast = () => {}; spin.add(home);
    const homeN = V(19.6, T.HAWAII, 1), HZ = T.zoneOf(T.HAWAII), labels = [born, dawnL, planeClock, homeClock, ...dates, ...cities.map((c) => c.label)];
    const tHint = tag('<span>按住地球往右拖</span><small>自西向东转</small>', 'hint'), tScale = noteBadge(tag, '教学示意：大小、距离不按比例；按春分、秋分画，太阳直射赤道，各地地方时 6 点日出；地轴竖着画；都按理论时区的区时，不算夏令时；飞机飞的时候把地球停住');

    // ---- 机上的表：没有日界线时只按时区拨钟点；有日界线，过线时把日期改对 ----
    const planeTime = () => (S.line ? T.zoneTime(U5, T.zoneOf(S.L)) : T.watch(U5, S.L)), ground = () => T.zoneTime(U5, T.zoneOf(S.L));
    const say = (t) => W?.ui.status(t);
    const theta = () => (SUN - T.noonLon(S.U)) * D2R;          // 地球转到哪：正午的经线对着太阳

    // ---- 侧栏：把时区圈拉直成一条（和图 1.11、图 1.14 一样从西到东） ----
    const drawStrip = () => {
      const c = W.strip, g = c.getContext('2d'), w = c.width, x = (lon) => 12 + ((lon + 180) / 360) * (w - 24), y0 = 46, y1 = 134; g.clearRect(0, 0, w, c.height); g.textBaseline = 'middle'; g.textAlign = 'center';
      for (const { n } of cells) {
        const a = n === -12 ? -180 : n * 15 - 7.5, b = n === 12 ? 180 : n === -12 ? -172.5 : n * 15 + 7.5, z = T.zoneTime(U5, n), hr = ((z % 24) + 24) % 24, night = hr < 6 || hr >= 18;
        g.fillStyle = S.line ? dayCol(T.dayOf(z)) : n & 1 ? '#a9dcf0' : '#fbf6d6'; g.globalAlpha = S.line ? 0.78 : 1; g.fillRect(x(a), y0, x(b) - x(a) + 0.5, y1 - y0); g.globalAlpha = 1;
        g.fillStyle = night ? '#26365c' : '#f7d679'; g.fillRect(x(a), y1, x(b) - x(a) + 0.5, 12);
        if (Math.abs(n) !== 12) { g.fillStyle = S.line ? '#fff' : '#2b2a22'; g.font = `700 21px ${F}`; g.fillText(String(Math.floor(hr + 1e-6)), x(n * 15), y0 + 62); if (n % 3 === 0) { g.font = `600 19px ${F}`; g.fillText(n ? `${n > 0 ? '东' : '西'}${Math.abs(n)}` : '中', x(n * 15), y0 + 24); } }
      }
      g.strokeStyle = S.line ? '#d8246f' : '#8d8a80'; g.lineWidth = S.line ? 6 : 2; for (const lon of [-180, 180]) { g.beginPath(); g.moveTo(x(lon), y0 - 6); g.lineTo(x(lon), y1 + 16); g.stroke(); }
      const mark = (lon, t, col, y) => { const X = x(T.norm(lon)); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(X, y + 11); g.lineTo(X, y0 + 6); g.stroke(); g.fillStyle = col; g.font = `700 23px ${F}`; g.textAlign = X > w - 70 ? 'right' : X < 70 ? 'left' : 'center'; g.fillText(t, X, y); g.textAlign = 'center'; };
      mark(cityOf(S.a).lon, S.a, '#b3261e', 12); if (S.b !== S.a) mark(cityOf(S.b).lon, S.b, '#1f5f9a', 12 + (Math.abs(x(cityOf(S.a).lon) - x(cityOf(S.b).lon)) < 70 ? 20 : 0)); if (S.plane) mark(S.L, '✈', '#2b2a22', 32);
      g.fillStyle = '#6b6454'; g.font = `500 20px ${F}`; g.textAlign = 'left'; g.fillText('180°', 12, y1 + 30); g.textAlign = 'right'; g.fillText('180°', w - 12, y1 + 30); g.textAlign = 'center'; g.fillText('西　←　格子里是几点　→　东', w / 2, y1 + 30);
    };
    const read = () => {
      const a = cityOf(S.a), b = cityOf(S.b), za = T.zoneOf(a.lon), zb = T.zoneOf(b.lon), f = (z) => (S.line ? T.full(T.zoneTime(U5, z)) : T.clock(T.zoneTime(U5, z))), d = za - zb;
      const diff = S.a === S.b ? '同一座城市，换一座来比。' : d ? `隔 ${Math.abs(d)} 个时区，<b>${d > 0 ? S.a : S.b}早 ${Math.abs(d)} 小时</b>（在东边）。` : '在同一个时区，区时一样。';
      const lt = T.localTime(U5, a.lon), dm = Math.round((T.zoneTime(U5, za) - lt) * 60), local = S.a === '北京' ? `<br>北京在东经 116.4°，自己的地方时是 ${T.clock(lt)}；全国统一用东经 120° 的地方时 <b>${T.clock(T.zoneTime(U5, za))}</b>，这就是北京时间。` : dm ? `<br>${S.a}自己的地方时是 ${T.clock(lt)}，和区时差 ${Math.abs(dm)} 分钟。` : '';
      const html = `<b>${S.a}</b>（${T.zoneName(za)}）${f(za)}<br><b>${S.b}</b>（${T.zoneName(zb)}）${f(zb)}<br>${diff}${local}`; if (W.read.dataset.h !== html) { W.read.innerHTML = html; W.read.dataset.h = html; }
    };
    const drawLog = () => {
      if (!W) return; const rows = [], r = (b, t) => rows.push(h('div', { class: 'tl-row' }, h('b', {}, b), h('span', {}, t))), s = S.saw;
      if (S.dawn.length) r('先后看到日出：', S.dawn.join(' → '));
      if (s.turn) r('转满一圈：', '每个地方都过了一个白天、一个黑夜，用了 24 小时，就是 1 个太阳日');
      if (s.loop) r('往西绕一圈：', '过一个时区拨慢 1 小时，24 个时区拨掉 24 小时，表比地面慢了一天');
      if (s.loopL) r('设了日界线再绕一圈：', '过线时加的一天，正好补上拨慢的 24 小时，机上和地面对得上');
      if (s.lost) r('没有日界线，飞到日本：', '钟点对得上，日期差一天');
      if (s.west) r('往西过日界线：', '钟点不变，日期加一天');
      if (s.east) r('往东过日界线：', '钟点不变，日期减一天');
      if (s.born) r('180° 经线到了午夜：', '新的一天从日界线西侧的东十二区开始，往西一个时区一个时区地传过去');
      if (S.guess != null && s.loop) rows.push(h('div', { class: 'tl-row' }, h('small', {}, `你猜：${ASK[1][S.guess]}　实际：慢一天`)));
      if (!rows.length) rows.push(h('div', { class: 'tl-row' }, h('small', {}, '还没有。先转一转地球。')));
      W.log.replaceChildren(...rows); if (S.dawn.length >= 3 && s.loop && s.west && s.born) W.ui.unlock();
    };
    const see = (k) => { if (!S.saw[k]) { S.saw[k] = true; drawLog(); } };

    // ---- 时间变了（转地球）：谁日出了、午夜到没到日界线 ----
    let turned = 0;
    const setU = (u) => {
      const was = S.U; S.U = u; if (u > was) {
        turned += u - was; if (turned >= 24) see('turn');
        for (const c of cities) { const f = (x) => Math.floor((T.localTime(x, c.lon) - 6) / 24); if (f(u) > f(was)) { dawnCity = c; dawnT = 2.2; const last = S.run.at(-1); if (last && cityOf(last).lon < c.lon) S.run = []; S.run.push(c.name); if (S.run.length > S.dawn.length) { S.dawn = [...S.run]; drawLog(); } if (!S.play) say(`<b>${c.name}</b>转过晨线，太阳出来了。${S.run.length > 1 ? `先后是：${S.run.join('、')}——越在东边越早。` : '接着转，看下一个是谁。'}`); } }
        if (S.line && Math.floor((u - 12) / 24) > Math.floor((was - 12) / 24)) { bornT = 4.5; see('born'); S.hold = false; say(`180° 经线转到了午夜：<b>${T.dayName(T.dayOf(u + 12.01))}</b>从日界线西侧的东十二区开始了。接着转，看它往西一个时区一个时区地传过去。`); }
      } else if (u < was) { turned = Math.max(0, turned + u - was); S.run = []; }
    };
    const stop = () => { S.play = 0; S.fly = null; S.hold = false; if (W) W.acts.btns[0].textContent = '让地球转一天'; };

    // ---- 飞机挪了：换时区拨表、过 180° ----
    const moveTo = (L) => {
      const was = S.L; if (L === was) return; S.L = L; S.plane = true; pushTrail();
      const side = (x) => Math.floor((x + 180) / 360), crossed = side(was) !== side(L);
      if (!crossed) return;
      const west = L < was, kind = S.fly?.kind;
      if (S.line) { see(west ? 'west' : 'east'); say(west ? `往西越过国际日界线：钟点还是 ${T.clock(ground())}，日期<b>加一天</b>，变成 ${T.dayName(T.dayOf(ground()))}。` : `往东越过国际日界线：钟点还是 ${T.clock(ground())}，日期<b>减一天</b>，变回 ${T.dayName(T.dayOf(ground()))}。课本里那对双胞胎就是这样：老大在线西边出生，老二在线东边出生，日期反倒早了一天。`); }
      else if (kind === 'west') say('刚飞过 180° 经线。2007 年那群 F-22 就是在这一带，导航等电子系统失灵的。先接着飞，到了日本看看日期。');
      else if (kind === 'east') say('刚飞过 180° 经线。没有日界线，机上的表只拨钟点，不改日期。到了夏威夷再看。');
      else if (!kind) say('刚拖过 180° 经线。没有日界线，机上的表只拨钟点，不改日期：和当地的日期比一比。');
    };
    const flight = (kind) => {
      const back = S.plane && Math.abs(S.L - (T.JAPAN - 360)) < 12;          // 刚从夏威夷飞来的，表接着用；不是的话，从日本出发时表是对好的
      stop(); S.plane = true; S.used = true; S.back = back;
      const to = { loop: [T.HAWAII, T.HAWAII - 360, 11], west: [T.HAWAII, T.JAPAN - 360, 5], east: back ? [T.JAPAN - 360, T.HAWAII, 5] : [T.JAPAN, T.HAWAII + 360, 5] }[kind];
      clearTrail(); S.L = to[0]; S.fly = { kind, a: to[0], b: to[1], t: 0, dur: to[2], wait: 1.1 };
      say(kind === 'loop' ? `从夏威夷出发一直往西飞，地球先停住。每过一个时区，机上的表${S.line ? '拨慢 1 小时；过日界线时改日期' : '就拨慢 1 小时'}。` : kind === 'west' ? '从夏威夷起飞，往西去日本冲绳。盯着机上的表。' : `从日本冲绳起飞，往东${back ? '回' : '去'}夏威夷，每过一个时区把表拨快 1 小时。盯着机上的表。`);
    };
    const landed = (k) => {
      const p = T.full(planeTime()), g = T.full(ground());
      if (k === 'loop' && !S.line) { see('loop'); say(`绕了一圈，回到夏威夷：机上的表是 <b>${p}</b>，夏威夷这时是 <b>${g}</b>。人没穿越，表却慢了整整一天——拨了 24 次，每次 1 小时。总得约定一条线，过线把日期改回来。点下面<b>“设在 180° 经线附近”</b>。`); }
      else if (k === 'loop') { see('loopL'); say(`绕了一圈，回到夏威夷：机上和地面都是 <b>${g}</b>。一路拨慢的 24 小时，过日界线时加的那一天正好补上了。`); }
      else if (k === 'west' && !S.line) { see('lost'); say(`到日本了：机上的表是 <b>${p}</b>，日本这时是 <b>${g}</b>。钟点对，日期差了一天。这一天丢在哪里？把日界线<b>设上</b>再飞一次。`); }
      else if (k === 'west') say(`到日本了：机上和当地都是 <b>${g}</b>，对上了。F-22 的电子系统，设计时忽略的就是这一下改日期。`);
      else if (S.line) say(`到夏威夷了：机上和当地都是 <b>${g}</b>，对上了。`); else say(`${S.back ? '回到夏威夷' : '到夏威夷了'}：${S.back ? `机上的表是 <b>${p}</b>。没有日界线，来回一趟又拨了回来；可只要绕满一圈，就会差出一天。` : `机上的表是 <b>${p}</b>，夏威夷这时是 <b>${g}</b>。钟点对，日期却快了一天——往西飞慢一天，往东飞快一天。把日界线<b>设上</b>再飞一次。`}`);
      drawLog();
    };
    const setLine = (on) => { S.line = on; W?.line.set(on ? 1 : 0); if (!on) bornT = 0; };

    const front = new THREE.Vector3(), tmp = new THREE.Vector3(), facing = (n) => { tmp.copy(n).applyQuaternion(globe.getWorldQuaternion(new THREE.Quaternion())); globe.getWorldPosition(front); front.subVectors(camera.position, front).normalize(); return tmp.dot(front); };
    const at = (n, r) => n.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spin.rotation.y).multiplyScalar(r).setY(n.y * r + CY);          // 地球上一点 → group 里的位置
    let stripKey = '';
    const layout = (dt) => {
      S.in = Math.min(1, S.in + dt / 0.7); kit.position.y = -(TOP + 0.012) * (1 - ease(S.in)); kit.visible = S.in > 0.01;
      U5 = Math.round(S.U * 12) / 12; const th = theta(); spin.rotation.y = th; dial.rotation.y = th; uni.s.value.set(...ll2v(0, T.noonLon(S.U))); uni.U.value = U5 + 72;
      // 飞机飞出正面时，整个钟座慢慢转过来跟着它；不飞就转回去
      const az = S.L + th / D2R, want = S.fly || S.drag === 'plane' ? S.yaw + (() => { const e = wrap(FRONT - az - S.yaw); return Math.sign(e) * Math.max(0, Math.abs(e) - 12); })() : bornT > 0 ? S.yaw + wrap(-60 - (180 + th / D2R) - S.yaw) : S.hold ? S.yaw : S.yaw + wrap(-S.yaw);
      S.yaw += (want - S.yaw) * Math.min(1, dt * (S.fly ? 5 : 2)); group.rotation.y = S.yaw * D2R;
      S.drawn += ((S.line ? 1 : 0) - S.drawn) * Math.min(1, dt * 2.4); if (S.line && S.drawn > 0.995) S.drawn = 1; idl.visible = S.drawn > 0.01; cut.visible = S.drawn > 0.5; lineGeo.setDrawRange(0, Math.floor((lineCount * S.drawn) / 36) * 36); uni.tint.value = S.drawn; uni.zone.value += (1 - uni.zone.value) * Math.min(1, dt * 1.5);
      for (const { n, m } of cells) { const c = S.line ? dayCol(T.dayOf(T.zoneTime(U5, n))) : n & 1 ? '#a9dcf0' : '#fbf6d6'; m.userData.c ||= new THREE.Color(c); m.userData.c.set(c); if (S.line) m.userData.c.lerp(new THREE.Color('#ffffff'), n & 1 ? 0.34 : 0.22); m.material.color.lerp(m.userData.c, Math.min(1, dt * 7)); }
      { root.getWorldPosition(front); const a = Math.atan2(-(camera.position.z - front.z), camera.position.x - front.x) / D2R, near = Math.abs(wrap(SUN + S.yaw - a)), k = Math.max(0.12, Math.min(1, (near - 42) / 25)); sun.material.opacity = rayM.uniforms.a.value = k * S.in; }          // 转盘转到太阳在镜头这一边时，太阳淡下去，不挡住地球
      // 城市的名字和钟点
      for (const c of cities) { const p = at(c.n, R * 1.03), f = facing(c.n), left = c.name === '北京' || c.name === '伦敦' || c.name === '开罗'; c.label.align = left ? 1 : 0; c.label.position.copy(p); c.label.position.y += c.name === '开罗' ? -0.004 : 0.002; const z = T.zoneTime(U5, c.z); c.label.set([[c.name, '#1c2a44', 700], [T.clock(z), S.line ? dayCol(T.dayOf(z)) : '#8a3a12', 700]]); c.label.show(f > 0.22 && !(S.plane && Math.abs(wrap(S.L - c.lon)) < 27)); }
      // 飞机和两块表
      plane.visible = S.plane; const pn = V(LAT, S.L, 1), east = new THREE.Vector3(-Math.sin(S.L * D2R), 0, -Math.cos(S.L * D2R)), dir = S.dir || -1; plane.position.copy(pn).multiplyScalar(R * 1.075); plane.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(east.clone().multiplyScalar(dir), pn, new THREE.Vector3().crossVectors(east.clone().multiplyScalar(dir), pn)));
      const pt = planeTime(), miss = !S.line && S.plane && T.dayOf(pt) !== T.dayOf(ground()); planeClock.position.copy(at(pn, R * 1.12)); planeClock.position.y += 0.016; planeClock.align = 0.5; planeClock.set([['机上', '#1c2a44', 700], [T.full(pt), miss ? '#c4201a' : S.line ? dayCol(T.dayOf(pt)) : '#8a3a12', 800]]); planeClock.show(S.plane && facing(pn) > 0.1);
      home.visible = S.plane; const hz = T.zoneTime(U5, HZ), nearHome = Math.abs(wrap(S.L - T.HAWAII)) < 9; homeClock.position.copy(at(homeN, R * 1.02)); homeClock.position.y -= 0.011; homeClock.align = 0.5; homeClock.set([['夏威夷', '#1c2a44', 700], [T.full(hz), S.line ? dayCol(T.dayOf(hz)) : '#8a3a12', 700]]); homeClock.show(S.plane && facing(homeN) > 0.15 && (nearHome || !S.fly));
      // 日期写在时区圈外面：每一天写在它最靠近镜头的那一段
      const camAz = Math.atan2(-(camera.position.z - root.getWorldPosition(front).z), camera.position.x - front.x) / D2R, seen = new Map(); for (const { n } of cells) { const d = T.dayOf(T.zoneTime(U5, n)), a2 = Math.abs(wrap((n === 12 ? 176 : n === -12 ? -176 : n * 15) + th / D2R + S.yaw - camAz)); const o = seen.get(d) || { best: 999, n: 0, sum: [] }; o.sum.push([n, a2]); o.n++; seen.set(d, o); }
      const ds = [...seen.entries()]; dates.forEach((s, i) => { const e = ds.find(([d]) => ((d % 3) + 3) % 3 === i); if (!e || !S.line) { s.show(false); return; } if (s.userData.day !== e[0]) { s.userData.day = e[0]; s.userData.on = 0; }          // 一块牌子跟着一天走：新的一天用空出来的那块，在它自己的地方冒出来
        const near = e[1].sum.filter((x) => x[1] < 66), pick = near.length ? near.reduce((x, y) => (x[1] < y[1] ? x : y)) : null; s.show(!!pick && S.drawn > 0.5); if (!pick) return; const ns = near.map((x) => x[0]).sort((x, y) => x - y); let azs = ns.map((n) => wrap((n === 12 ? 176 : n === -12 ? -176 : n * 15) + th / D2R + S.yaw - camAz)); const mid = (Math.min(...azs) + Math.max(...azs)) / 2, a = (mid + camAz - S.yaw) * D2R, x = Math.cos(a) * (RO + 0.016), z = -Math.sin(a) * (RO + 0.016), t = new THREE.Vector3(x, TOP * 0.6, z); if (s.userData.on < 0.05) s.position.copy(t); else s.position.lerp(t, Math.min(1, dt * 5)); s.align = 0.5; s.set([[T.dayName(e[0]), dayCol(e[0]), 800]]); });
      if (bornT > 0) { bornT -= dt; const n180 = V(8, 180, 1); born.position.copy(at(n180, R * 1.05)); born.position.y += 0.012; } born.setOn(bornT > 0);
      if (dawnT > 0 && dawnCity) { dawnT -= dt; dawnL.position.copy(at(dawnCity.n, R * 1.06)); dawnL.position.y += 0.012; } dawnL.setOn(dawnT > 0 && !!dawnCity && (((T.localTime(S.U, dawnCity.lon) - 6) % 24) + 24) % 24 < 0.8 && facing(dawnCity.n) > 0.15);
      tHint.loc(group, -0.012, CY - 0.045, R + 0.01).show(!S.used && !S.line); tScale.loc(root, innerWidth <= 760 ? -RO * 0.7 : -RO - 0.012, 0.004, RO * (innerWidth <= 760 ? 0.95 : 0.72));
      if (W) { const key = [U5, S.line, S.a, S.b, S.plane, Math.round(S.L)].join('|'); if (key !== stripKey) { stripKey = key; drawStrip(); read(); } }
    };

    // ---- 手：按住地球（或钟座）左右拖是自转；按住飞机拖，沿北纬 25° 飞 ----
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(RO, RO, TOP, 48), new THREE.MeshBasicMaterial({ visible: false })); grip.position.y = TOP / 2; grip.userData.pick = true; group.add(grip);
    const cv = () => document.getElementById('c'), shell = new THREE.Sphere(new THREE.Vector3(), 1), hit = new THREE.Vector3(); let last = null, u0 = 0, x0 = 0, perPx = 1 / 26;          // perPx：拖 1 像素转几小时，球面正中的一点跟着手走
    const lonAt = (rc) => { globe.getWorldPosition(shell.center); shell.radius = R * 1.07 * globe.getWorldScale(tmp).x; if (!rc.ray.intersectSphere(shell, hit)) { rc.ray.closestPointToPoint(shell.center, hit); } const l = spin.worldToLocal(hit.clone()); return Math.atan2(-l.z, l.x) / D2R; };
    const pointer = {
      down(rc, e) {
        const onPlane = S.plane && facing(V(LAT, S.L, 1)) > 0 && rc.intersectObject(planePick, false).length; if (!onPlane && !rc.intersectObjects([globe, grip], false).length) return false;
        const cut0 = S.fly; stop(); if (cut0) say(onPlane ? '飞机先停在这里，接着<b>拖着它</b>往东往西飞。' : '飞机先停在这里。<b>往右拖</b>，地球接着自西向东转；要接着飞，再点一次按钮。'); S.used = true; S.drag = onPlane ? 'plane' : 'spin'; { globe.getWorldPosition(front); const d = front.distanceTo(camera.position); perPx = (2 * d * Math.tan((camera.fov * D2R) / 2)) / innerHeight / (R * globe.getWorldScale(tmp).x) / D2R / 15; } last = rc.ray.clone(); u0 = S.U; x0 = e?.clientX ?? 0; if (cv()) cv().style.cursor = 'grabbing'; return true;
      },
      move(rc, e) {
        if (!S.drag) { const p = S.plane && rc.intersectObject(planePick, false).length, g = p || rc.intersectObjects([globe, grip], false).length; if (cv()) cv().style.cursor = g ? 'grab' : ''; return false; }
        if (S.drag === 'spin') setU(u0 + ((e?.clientX ?? x0) - x0) * perPx); else last = rc.ray.clone(); return true;          // 往右拖：自西向东转，时间往后走
      },
      up() { if (!S.drag) return false; S.drag = null; if (cv()) cv().style.cursor = ''; return true; },
    };
    const rc2 = { ray: null };
    const reset = () => { stop(); Object.assign(S, fresh(), { drawn: S.drawn, yaw: S.yaw }); turned = 0; bornT = dawnT = 0; clearTrail(); W?.ui.relock?.(); W?.line.set(0); W?.ca.set(0); W?.cb.set(4); W?.guess.set(-1); drawLog(); say(START_TXT); };
    layout(0);

    return {
      debug: { S, T, setU, moveTo, flight, setLine, reset, planeTime, ground, picks: { plane: planePick, globe }, qa: [
        { name: '让地球转一天', run: () => W.acts.btns[0].click(), wait: 27 },
        { name: '没有日界线，往西绕一圈', run: () => W.acts.btns[1].click(), wait: 14 },
        { name: '核对：机上的表慢一天', run: () => { if (Math.round(planeTime() - ground()) !== -24) throw new Error(`差 ${planeTime() - ground()} 小时`); } },
        { name: '设上日界线', run: () => W.line.el.querySelectorAll('button')[1].click(), wait: 2 },
        { name: '从夏威夷飞到日本', run: () => W.acts.btns[2].click(), wait: 8 },
        { name: '核对：对上了', run: () => { if (Math.round(planeTime() - ground()) !== 0 || !S.saw.west) throw new Error('日期没改'); } },
        { name: '飞回来', run: () => W.acts.btns[3].click(), wait: 8 },
        { name: '再转一天，看新的一天开始', run: () => W.acts.btns[0].click(), wait: 27 },
        { name: '核对：看到新的一天开始', run: () => { if (!S.saw.born) throw new Error('没有触发新的一天'); } },
      ] },
      group: root,
      globe,
      arrive: () => { S.in = 0; layout(0); },
      card: false,
      emerge: 'flat',
      size: { w: 0.4, d: 0.32, h: 0.19 },
      view: { elev: 30, azim: 0, lookY: 0.4, frameMargin: 1.02 },
      pointer,
      save: () => ({ U: S.U, L: S.L, line: S.line, a: S.a, b: S.b, saw: { ...S.saw }, dawn: [...S.dawn], back: S.back, guess: S.guess, used: S.used, plane: S.plane }),
      restore: (o) => { stop(); Object.assign(S, o, { run: [], saw: { ...o.saw }, dawn: [...o.dawn] }); W?.line.set(S.line ? 1 : 0); W?.ca.set(CMP.indexOf(S.a)); W?.cb.set(CMP.indexOf(S.b)); if (S.guess != null) W?.guess.set(S.guess); drawLog(); say('接着刚才的。'); },
      mount(ui) {
        const strip = h('canvas', { width: 680, height: 176, style: 'width:100%;display:block;margin-bottom:10px' }), readEl = h('div', { class: 'read-out' }), log = h('div', { class: 'timeline' });
        const acts = buttons([
          { text: '让地球转一天', onClick: () => { const on = !S.play; stop(); S.used = true; if (on) { S.play = 24; acts.btns[0].textContent = '停一下'; say(S.line ? '看里圈的颜色：每个时区转过午夜，就换成新的一天。' : '地球自西向东转，城市一个个转过晨线，进到白天。'); } } },
          { text: '往西绕地球一圈', ghost: true, onClick: () => flight('loop') }, { text: '从夏威夷飞到日本冲绳', ghost: true, onClick: () => flight('west') }, { text: '从冲绳飞到夏威夷', ghost: true, onClick: () => flight('east') }, { text: '重来', ghost: true, onClick: reset },
        ]);
        const line = seg('国际日界线', ['还没有', '设在 180° 经线附近'], (_, i) => { const on = !!i; if (on === S.line) return; const miss = S.plane && T.dayOf(planeTime()) !== T.dayOf(ground()); S.line = on; if (!on) bornT = 0; say(on ? `1884 年国际经度会议规定：原则上以 180° 经线作为“今天”和“昨天”的分界线。${miss ? '机上的表也补上了那一天。' : ''}一种颜色是一天。再<b>飞一次日本</b>，或<b>让地球转一天</b>，看新的一天从哪里开始。` : '把日界线拿掉：各地的日期没有了统一的分界，机上的表过了 180° 经线也不改日期。'); }, { value: 0 });
        const ca = seg('比一比这座城市', CMP, (_, i) => { S.a = CMP[i]; }, { value: 0 }), cb = seg('和这座城市', CMP, (_, i) => { S.b = CMP[i]; }, { value: 4 }), guess = seg(...ASK, (_, i) => { S.guess = i; drawLog(); }, { value: -1 });
        ui.controls.append(acts.el, line.el, guess.el, h('div', { class: 'bar-title' }, '同一时刻，各时区是几点'), strip, readEl, ca.el, cb.el, note('钟点都是理论时区的区时，不算夏令时；各国实际用的时间可以不同，比如中国跨 5 个时区，统一用东八区的区时，美国本土分用 4 个时区的区时。'));
        ui.data.append(h('div', { class: 'bar-title' }, '你看到了什么'), log);
        W = { ui, strip, read: readEl, log, acts, line, ca, cb, guess }; stripKey = ''; drawLog(); layout(0); say(START_TXT);
      },
      update(dt) {
        const d = Math.min(dt, 0.05); rayM.uniforms.t.value += d * 0.6;
        if (S.play) { const k = Math.min(S.play, d * (bornT > 0 ? 0.35 : 1)); S.play -= k; setU(S.U + k); if (S.play <= 1e-6) { stop(); say(S.line ? '转了一天。同一个日期，最先开始的是东十二区，最后才开始的是西十二区，前后差 24 小时。' : `转满一圈，24 小时：各地都过了一个白天、一个黑夜。先后看到日出的是${S.dawn.join('、')}。再试试<b>往西绕地球一圈</b>。`); } }
        const F2 = S.fly; if (F2) { if (F2.wait > 0) F2.wait -= d; else { F2.t = Math.min(1, F2.t + d / F2.dur); const L = F2.a + (F2.b - F2.a) * ease(F2.t); S.dir = F2.b < F2.a ? -1 : 1; moveTo(L); if (F2.t >= 1) { S.fly = null; S.hold = true; landed(F2.kind); } } }
        if (S.drag === 'plane' && last) { rc2.ray = last; const e = wrap(lonAt(rc2) - S.L), step = Math.sign(e) * Math.min(Math.abs(e) * Math.min(1, d * 8), 60 * d); if (Math.abs(e) > 0.4) { S.dir = e < 0 ? -1 : 1; moveTo(S.L + step); } }
        layout(d); labels.forEach((l) => l.tick(d));
      },
      dispose() { offTex.dispose(); },
    };
  },
};
