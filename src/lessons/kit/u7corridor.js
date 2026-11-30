// Unit 7 Section A 听说的场景（只给 u7talk 用）：新年音乐会前的学校走廊，冬天下午的太阳从尽头的大窗户斜着射进来（逆光）。
// 窗玻璃上贴着红色窗花；水磨石地面亮，太阳在地上投出窗格和人的长影子；空气里有一点雾和浮尘。
// 四个同学是逆光的黑剪影（贴图是 AI 生成的剪影，再按阈值抠出来），边上有一圈暖光；剪影可以换姿势（跳舞、点头、摆手说不）。
// 左边墙上三扇教室门：门后在排练（1a 的三种音乐），门开了，里面的暖光和人影出来。
// 坐标：米。走廊沿 z 方向，镜头在 z ≈ +4.5 朝 -z 看；尽头窗墙在 z = END。
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { assetUrl } from './assetUrl.js';

export const HALF = 2.6, CEIL = 3.5, END = -7.2;

const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = (c, { srgb = true, rep = [1, 1], aniso = 8 } = {}) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = aniso; return t; };
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();

// 水磨石：灰白底，碎石子大大小小，几道铜分隔条
function terrazzo() {
  return cv(1024, 1024, (x, w, h) => {
    x.fillStyle = '#8d8a84'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const r = rnd() ** 3 * 5 + 0.6, v = 60 + rnd() * 140; x.fillStyle = `rgb(${v + rnd() * 20},${v + rnd() * 14},${v})`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r, r * (0.5 + rnd() * 0.6), rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 900; i++) { const r = 2 + rnd() * 6, v = 30 + rnd() * 50; x.fillStyle = `rgba(${v},${v},${v - 6},.8)`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r, r * 0.7, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(120,92,58,.55)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
}
// 墙：下半截白瓷砖（有缝、有一点旧），上半截刷白
function wallTex() {
  return cv(1024, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9d5cc'); g.addColorStop(1, '#cfcac0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '90,80,70'},${rnd() * 0.05})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 8, 2 + rnd() * 8); }
    const tileTop = h * (1 - 1.45 / CEIL);          // 1.45 米以下是瓷砖
    x.fillStyle = '#e6e4de'; x.fillRect(0, tileTop, w, h - tileTop);
    x.strokeStyle = 'rgba(120,118,110,.55)'; x.lineWidth = 2;
    const s = (h - tileTop) / 7;
    for (let y = tileTop; y < h; y += s) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    for (let xx = 0; xx < w; xx += s) { x.beginPath(); x.moveTo(xx, tileTop); x.lineTo(xx, h); x.stroke(); }
    x.fillStyle = '#5d6b63'; x.fillRect(0, h - s * 0.55, w, s * 0.55);          // 踢脚线
    x.fillStyle = 'rgba(60,70,64,.9)'; x.fillRect(0, tileTop - 6, w, 8);          // 瓷砖上沿的一道
  });
}
// 门：刷漆的木门，上面一块小玻璃（空着，玻璃另做），门把手
function doorTex() {
  return cv(256, 512, (x, w, h) => {
    x.fillStyle = '#7a4a2c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { x.strokeStyle = `rgba(${rnd() > 0.5 ? '40,20,10' : '140,90,55'},${rnd() * 0.18})`; x.lineWidth = 1 + rnd() * 2; const xx = rnd() * w; x.beginPath(); x.moveTo(xx, 0); x.bezierCurveTo(xx + rnd() * 8 - 4, h / 3, xx + rnd() * 8 - 4, h * 0.66, xx, h); x.stroke(); }
    x.strokeStyle = 'rgba(30,15,6,.5)'; x.lineWidth = 6; x.strokeRect(24, 280, w - 48, h - 310);
    x.fillStyle = '#20140c'; x.fillRect(36, 40, w - 72, 190);          // 玻璃的位置（贴图上画暗，玻璃板盖在上面）
  });
}
// 海报：新年音乐会（字是我们排的）
function posterTex() {
  return cv(600, 840, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b3121b'); g.addColorStop(1, '#7c0a12'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#e8b75a'; x.lineWidth = 6; x.strokeRect(22, 22, w - 44, h - 44); x.lineWidth = 2; x.strokeRect(34, 34, w - 68, h - 68);
    x.fillStyle = '#f3cf7a'; x.beginPath(); x.ellipse(w / 2, 330, 120, 120, 0, 0, 7); x.fill();
    x.fillStyle = '#b3121b'; x.beginPath(); x.ellipse(w / 2, 330, 96, 96, 0, 0, 7); x.fill();
    x.strokeStyle = '#f3cf7a'; x.lineWidth = 5; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 60, 330 + Math.sin(a) * 60); x.lineTo(w / 2 + Math.cos(a) * 88, 330 + Math.sin(a) * 88); x.stroke(); }
    x.fillStyle = '#f6e6c4'; x.textAlign = 'center';
    x.font = 'italic 600 54px Georgia'; x.fillText('New Year', w / 2, 560);
    x.font = '600 46px Georgia'; x.fillText('School Concert', w / 2, 622);
    x.font = '500 26px Georgia'; x.fillStyle = '#f3cf7a'; x.fillText('Friday · 7 p.m. · School Hall', w / 2, 700);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.08})`; x.fillRect(rnd() * w, rnd() * h, 3, 3); }
  });
}

// 剪影贴图：黑色，透明通道来自抠图；边上加一圈暖色的逆光（越靠上越亮）
function silMaterial(map, rimColor = new THREE.Color(1.0, 0.72, 0.42)) {
  const m = new THREE.MeshBasicMaterial({ map, color: 0x0c0a09, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.u = { uRim: { value: 1 }, uRimC: { value: rimColor }, uTexel: { value: new THREE.Vector2(1 / 512, 1 / 1024) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.u);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uRim; uniform vec3 uRimC; uniform vec2 uTexel;\nvoid main() {')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float a0 = texture2D(map, vMapUv).a, mn = 1.0;
        for (int i = 0; i < 8; i++) { float an = float(i) * 0.7854; mn = min(mn, texture2D(map, vMapUv + vec2(cos(an), sin(an)) * uTexel * 3.0).a); }
        float rim = clamp(a0 - mn, 0.0, 1.0) * smoothstep(0.55, 0.95, vMapUv.y);
        diffuseColor.rgb = vec3(0.010, 0.008, 0.007) + uRimC * rim * uRim * 0.55;`);
  };
  return m;
}

/** 搭走廊。W：englishWorld；返回 { people, doors, setSun, mic… } */
export function buildCorridor(W) {
  const { scene, renderer } = W;
  RectAreaLightUniformsLib.init();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = new THREE.Color(0x15110d);
  scene.fog = new THREE.FogExp2(0x2a2119, 0.02);
  const loader = new THREE.TextureLoader();
  const load = (u) => { const t = loader.load(assetUrl(u)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const root = new THREE.Group(); scene.add(root);

  // 环境反射：一个暗房间，尽头一块很亮的“窗”（地面和瓷砖上反出窗户的亮）
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.BoxGeometry(6, 4, 16), new THREE.MeshBasicMaterial({ color: 0x2a221b, side: THREE.BackSide })));
  const ew = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.2, 5) })); ew.position.set(0, 0.6, -7.9); envScene.add(ew);
  const env = pm.fromScene(envScene, 0.02).texture;

  // 地面
  const floorT = tex(terrazzo(), { rep: [2.6, 6] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, 16), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.3, metalness: 0, envMap: env, envMapIntensity: 0.12, color: 0xe2dcd2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = END + 8; floor.receiveShadow = true; root.add(floor);
  // 墙和天花板
  const wallM = new THREE.MeshStandardMaterial({ map: tex(wallTex(), { rep: [5, 1] }), side: THREE.DoubleSide, roughness: 0.55, envMap: env, envMapIntensity: 0.35 });
  // 墙：右墙一整块；左墙在三扇门的位置留出门洞（门开了要看得见里面）。贴图坐标按世界位置算，几块拼起来接得上
  const Z0 = END, ZL = 16, DOOR_Z = [1.2, -1.15, -3.5], DW = 1.0, DH = 2.15;
  const wallSeg = (s, za, zb, ya, yb) => {
    const g = new THREE.PlaneGeometry(zb - za, yb - ya), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, ((za + (zb - za) * (s > 0 ? 1 - u : u)) - Z0) / ZL, (ya + (yb - ya) * v) / CEIL); }
    const m = new THREE.Mesh(g, wallM); m.rotation.y = -s * Math.PI / 2; m.position.set(s * HALF, (ya + yb) / 2, (za + zb) / 2); m.receiveShadow = true; root.add(m); return m;
  };
  wallSeg(1, Z0, Z0 + ZL, 0, CEIL);
  { let z = Z0; for (const dz of [...DOOR_Z].sort((p, q) => p - q)) { wallSeg(-1, z, dz - DW / 2, 0, CEIL); wallSeg(-1, dz - DW / 2, dz + DW / 2, DH, CEIL); z = dz + DW / 2; } wallSeg(-1, z, Z0 + ZL, 0, CEIL); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, 16), new THREE.MeshStandardMaterial({ color: 0xbdb6aa, roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, END + 8); root.add(ceil);
  for (let z = END + 2; z < 8; z += 3.2) { const tube = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 1.3), new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: 0.5, emissive: 0x302c26 })); tube.position.set(0, CEIL - 0.04, z); root.add(tube); }

  // 尽头的窗墙：窗台以下、窗顶以上、两边是墙；中间一整排大窗，深色窗框
  const SILL = 0.92, TOP = 3.05, WX = HALF - 0.32;
  const endM = new THREE.MeshStandardMaterial({ map: tex(wallTex(), { rep: [1.6, 1] }), roughness: 0.6 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; root.add(b); return b; };
  box(HALF * 2, SILL, 0.3, 0, SILL / 2, END, endM);
  box(HALF * 2, CEIL - TOP, 0.3, 0, (CEIL + TOP) / 2, END, endM);
  box(HALF - WX, TOP - SILL, 0.3, -(HALF + WX) / 2, (SILL + TOP) / 2, END, endM);
  box(HALF - WX, TOP - SILL, 0.3, (HALF + WX) / 2, (SILL + TOP) / 2, END, endM);
  const frameM = new THREE.MeshStandardMaterial({ color: 0x3b3a36, roughness: 0.6, metalness: 0.2 });
  box(WX * 2, 0.06, 0.34, 0, SILL + 0.03, END + 0.02, new THREE.MeshStandardMaterial({ color: 0xa79a88, roughness: 0.3, envMap: env }));          // 窗台
  const cols = 6, rows = [SILL, SILL + 0.62, 2.35, TOP];
  for (let i = 0; i <= cols; i++) box(0.07, TOP - SILL, 0.12, -WX + (2 * WX * i) / cols, (SILL + TOP) / 2, END + 0.08, frameM);
  for (const y of rows) box(WX * 2, 0.07, 0.12, 0, y, END + 0.08, frameM);
  for (let i = 0; i < cols; i++) box(0.03, 2.35 - SILL - 0.62, 0.05, -WX + (2 * WX * (i + 0.5)) / cols, (SILL + 0.62 + 2.35) / 2, END + 0.06, frameM);          // 小窗格
  box(WX * 2, 0.04, 0.04, 0, 1.18, END + 0.3, new THREE.MeshStandardMaterial({ color: 0x9a9a96, metalness: 0.8, roughness: 0.3, envMap: env }));          // 扶手
  // 暖气片
  for (const x of [-1.3, 1.3]) { const g = new THREE.Group(); for (let k = 0; k < 14; k++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.62, 0.1), new THREE.MeshStandardMaterial({ color: 0xd8d4ca, roughness: 0.45 })); fin.position.set(-0.4 + k * 0.062, 0.42, 0); fin.castShadow = true; g.add(fin); } g.position.set(x, 0, END + 0.24); root.add(g); }

  // 窗外：低低的冬日太阳、光秃秃的杨树、对面的楼（一张图，亮到有点曝过头）
  const outT = load('/english/u7a/window.jpg');
  const outM = new THREE.MeshBasicMaterial({ map: outT, color: new THREE.Color(1.55, 1.42, 1.25), fog: false });
  const out = new THREE.Mesh(new THREE.PlaneGeometry(13, 7.3), outM); out.position.set(0.3, 3.2, END - 4.2); root.add(out);
  // 玻璃：一点点灰和反光
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WX * 2, TOP - SILL), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.08, envMap: env }));
  glass.position.set(0, (SILL + TOP) / 2, END + 0.04); root.add(glass);
  // 窗花：红纸被太阳照透
  const cutT = load('/english/u7a/papercut.png');
  const cuts = [];
  [[-1.62, 2.0, 0.5, 0], [-0.55, 1.75, 0.34, 1], [0.95, 2.05, 0.52, 2], [1.86, 1.72, 0.3, 3]].forEach(([x, y, s, k]) => {
    const t = cutT.clone(); t.needsUpdate = true; t.repeat.set(0.25, 1); t.offset.set(k * 0.25, 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: new THREE.Color(1.5, 0.35, 0.28), depthWrite: false }));
    m.position.set(x, y, END + 0.05); root.add(m); cuts.push(m);
  });

  // 左墙三扇门（1a：门后在排练），右墙一扇门和海报
  const doorT = tex(doorTex(), { rep: [1, 1] });
  const doors = [];
  DOOR_Z.forEach((z, i) => {
    const g = new THREE.Group(); g.position.set(-HALF + 0.01, 0, z); g.rotation.y = Math.PI / 2; root.add(g);
    const jm = new THREE.MeshStandardMaterial({ color: 0x4b3020, roughness: 0.6 });          // 门框：两边和上面三根，中间是空的门洞
    for (const [w, h, x, y] of [[0.06, 2.2, -0.53, 1.1], [0.06, 2.2, 0.53, 1.1], [1.12, 0.06, 0, 2.18]]) { const j = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), jm); j.position.set(x, y, 0); g.add(j); }
    // 门后的房间：一块暖光的墙，人影站在中间
    const room = new THREE.Group(); room.position.set(0, 0, -0.02); g.add(room);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.38, 0.18), fog: false })); back.position.set(0, 1.2, -2.2); room.add(back);
    const sideM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.12, 0.06) });
    for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), sideM); sd.rotation.y = -s * Math.PI / 2; sd.position.set(s * 0.6, 1.2, -1.1); room.add(sd); }
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.33, 0.18) })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, -1.1); room.add(fl);
    room.visible = false;
    // 门扇：绕左边的合页转
    const hinge = new THREE.Group(); hinge.position.set(0.47, 0, 0.03); g.add(hinge);          // 合页在远的那一边：门往里开，不挡住看进去
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.94, 2.08, 0.045), [new THREE.MeshStandardMaterial({ color: 0x5a3520 }), new THREE.MeshStandardMaterial({ color: 0x5a3520 }), new THREE.MeshStandardMaterial({ color: 0x5a3520 }), new THREE.MeshStandardMaterial({ color: 0x5a3520 }), new THREE.MeshStandardMaterial({ map: doorT, roughness: 0.5, envMap: env, envMapIntensity: 0.3 }), new THREE.MeshStandardMaterial({ map: doorT, roughness: 0.5, envMap: env, envMapIntensity: 0.3 })]);
    leaf.position.set(-0.47, 1.04, 0); leaf.castShadow = true; hinge.add(leaf);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.13, 0.1) })); pane.position.set(-0.47, 1.72, 0.025); hinge.add(pane);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshStandardMaterial({ color: 0xc9b27a, metalness: 0.9, roughness: 0.25, envMap: env })); knob.position.set(-0.86, 1.0, 0.05); hinge.add(knob);
    const spill = new THREE.SpotLight(0xffb36a, 0, 7, 0.75, 0.6, 1.6); spill.position.set(0, 1.9, -1.2); spill.target.position.set(0, 0, 2.5); g.add(spill, spill.target);
    doors.push({ g, hinge, pane, room, spill, open: 0, to: 0, hint: 0, z, perf: null });
  });
  const rDoor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 1.0), new THREE.MeshStandardMaterial({ map: doorT, roughness: 0.5 })); rDoor.position.set(HALF - 0.04, 1.05, 2.2); root.add(rDoor);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.2), new THREE.MeshStandardMaterial({ map: tex(posterTex()), roughness: 0.75 })); poster.rotation.y = -Math.PI / 2; poster.position.set(HALF - 0.01, 1.75, -2.0); poster.receiveShadow = true; root.add(poster);

  // 光：太阳在窗外，低、偏右；窗口一块面光（给墙和地一点泛光）；屋里一点点冷暖环境光
  // 太阳高度约 18°：窗台的影子落在窗前两米多，站在窗前的人在太阳里，影子朝镜头拉长
  const sun = new THREE.DirectionalLight(0xffc890, 2.7);
  sun.target.position.set(-0.3, 0, -1); sun.position.copy(sun.target.position).addScaledVector(new THREE.Vector3(0.1, 0.33, -1).normalize(), 22); root.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 5, far: 40 });
  const area = new THREE.RectAreaLight(0xffe2c0, 1.1, WX * 2, TOP - SILL); area.position.set(0, (SILL + TOP) / 2, END + 0.15); area.lookAt(0, 1.2, 5); root.add(area);
  const hemi = new THREE.HemisphereLight(0x7a7c86, 0x3a2e24, 0.22); root.add(hemi);

  // 雾里的光：从窗口斜着照进来的几片光柱（加法混合），还有浮尘
  const shaftT = tex(cv(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,220,170,0.0)'); g.addColorStop(0.08, 'rgba(255,220,170,0.9)'); g.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); }), { rep: [1, 1] });
  const shafts = new THREE.Group(); root.add(shafts);
  const sunDir = new THREE.Vector3().subVectors(sun.target.position, sun.position).normalize();
  for (let i = 0; i < cols; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 9), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0.012, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    const x0 = -WX + (2 * WX * (i + 0.5)) / cols;
    m.position.set(x0, 1.9, END).addScaledVector(sunDir, 4.4);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), sunDir); m.rotateY(0.25 * (i % 2 ? 1 : -1));
    shafts.add(m);
  }
  const NDUST = 500, dpos = new Float32Array(NDUST * 3), dseed = new Float32Array(NDUST);
  for (let i = 0; i < NDUST; i++) { dpos[i * 3] = (rnd() * 2 - 1) * HALF; dpos[i * 3 + 1] = 0.2 + rnd() * 2.3; dpos[i * 3 + 2] = END + 0.5 + rnd() * 9; dseed[i] = rnd(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dotT = tex(cv(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,215,1)'); g.addColorStop(1, 'rgba(255,240,215,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.022, map: dotT, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffe2b8 }));
  root.add(dust);

  // 人：剪影贴图，几种姿势换着用；投影用单独的深度材质（跟着姿势换）
  const people = {};
  const person = (key, url, meta, { x, z, h }) => {
    const t = load(url); t.colorSpace = THREE.SRGBColorSpace;
    const n = meta.frames.length;
    const frameTex = meta.frames.map((f) => { const c = t.clone(); c.repeat.set(f.w / meta.W, 1); c.offset.set(f.x / meta.W, 0); c.needsUpdate = true; return c; });
    const scale = h / meta.bodyH[0];          // 每个像素多少米（第一帧站着时从头到脚 = 身高）
    const mat = silMaterial(frameTex[0]);
    mat.userData.u.uTexel.value.set(1 / meta.W, 1 / meta.H);
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: frameTex[0], alphaTest: 0.5 });
    const g = new THREE.Group(); g.position.set(x, 0, z); g.add(mesh); root.add(g);
    const P = {
      key, g, mesh, mat, n, frame: 0, sway: 0, bob: 0, lean: 0,
      set(i) {
        i = Math.max(0, Math.min(n - 1, i)); P.frame = i; const f = meta.frames[i];
        mat.map = frameTex[i]; mesh.customDepthMaterial.map = frameTex[i];
        mesh.scale.set(f.w * scale, meta.H * scale, 1);
        // 让脚（这一帧两只脚的中心）落在 g 的原点：贴图 x 方向的中心是 f.w/2，脚的中心是 f.cx
        mesh.position.set((f.w / 2 - f.cx) * scale, -(meta.H - meta.foot) * scale, 0);
      },
    };
    P.set(0);
    people[key] = P;
    return P;
  };

  // 门后排练的人（1a）
  const placePerformer = (i, url, meta, k, h) => {
    const t = load(url);
    const f = meta.frames[k];
    const c = t.clone(); c.repeat.set(f.w / meta.W, 1); c.offset.set(f.x / meta.W, 0); c.needsUpdate = true;
    const scale = h / meta.bodyH[k];
    const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w * scale, meta.H * scale), new THREE.MeshBasicMaterial({ map: c, color: 0x140c06, transparent: true, depthWrite: false }));
    const d = doors[i]; d.room.add(m); d.perf = m;
    // 站在门里斜着看得见的地方：进门七八十厘米、靠远的一边，转过来朝着走廊里的人
    d.g.updateMatrixWorld(true);
    const yc = meta.H * scale / 2 - (meta.H - meta.foot) * scale;
    m.position.copy(d.room.worldToLocal(new THREE.Vector3(-HALF - 0.8, yc, d.z - 0.22)));
    d.room.updateMatrixWorld(true); m.lookAt(0.8, yc, d.z + 2.8);
    const sh = (f.w / 2 - f.cx) * scale; m.translateX(sh);
  };

  const dustT = { s: 1 };
  W.tick((dt, t) => {
    const p = dg.attributes.position.array, k = dustT.s;
    for (let i = 0; i < NDUST; i++) { const s = dseed[i]; p[i * 3] += Math.sin(t * 0.3 + s * 40) * 0.0009 * k; p[i * 3 + 1] += (Math.cos(t * 0.23 + s * 30) * 0.0008 - 0.00015) * k; if (p[i * 3 + 1] < 0.1) p[i * 3 + 1] = 2.5; }
    dg.attributes.position.needsUpdate = true;
    for (const d of doors) { d.open += (d.to - d.open) * Math.min(1, dt * 2.2); d.hinge.rotation.y = d.open * 1.35; d.pane.material.color.setRGB(0.16 + 0.75 * Math.max(d.open, d.hint), 0.13 + 0.45 * Math.max(d.open, d.hint), 0.1 + 0.2 * Math.max(d.open, d.hint)); d.room.visible = d.open > 0.01; d.spill.intensity = d.open * 22; }
  });

  return { root, sun, area, hemi, floor, people, person, doors, placePerformer, shafts, dust, dustT, cuts, poster, env, outM, END };
}
