// 草场退化：一格一格的草和表土，一年一算（纯函数，活页 overgraze.js 和 tools/geo/overgraze_check.mjs 共用）。课本：选必二 第 25—30 页。
// 教学模型：规律照课本（图 2.13、浑善达克沙地自学窗），系数是调出来的，不是实测；只用来看“往哪边走”，不用来报数。
//   草：雨多长得多，表土厚长得多；羊吃掉一部分，井边踩得最重。
//   土：草盖不住的地方，冬春大风把表土吹走；吹走容易，长回来极慢。
export const NX = 40, NZ = 16, N = NX * NZ, PLOTS = 4, MAXF = 10;
export const plotOf = (i) => Math.floor(((i % NX) / NX) * PLOTS);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = (t) => t * t * (3 - 2 * t), U = f(u), V = f(v); return (hash(a, b) * (1 - U) + hash(a + 1, b) * U) * (1 - V) + (hash(a, b + 1) * (1 - U) + hash(a + 1, b + 1) * U) * V; };
/** 井在哪（格子坐标）；离井越近踩得越重 */
export const WELL = [14.5, 6];
const near = (i) => { const dx = (i % NX) - WELL[0], dz = (Math.floor(i / NX) - WELL[1]) * 1.3; return Math.exp(-(dx * dx + dz * dz) / 60); };
const frail = Float32Array.from({ length: N }, (_, i) => 0.6 * noise((i % NX) * 0.16 + 3, Math.floor(i / NX) * 0.2) + 0.4 * noise((i % NX) * 0.4, Math.floor(i / NX) * 0.4 + 9));
/** 一年里最多能被啃掉几成（离井远的地方羊去得少）；土最多被吹走多少（下面是老沙层，土厚薄不一） */
const CAP = (i) => 0.62 + 0.3 * near(i) + 0.1 * frail[i], FLOOR = (i) => Math.max(0, Math.min(1, 1.5 * frail[i] - 0.21 - 0.75 * near(i)));
/** 每年的雨（和常年比）：时多时少，几年里总有旱年 */
export const RAIN = [1.05, 1.2, 0.9, 1.1, 0.6, 1.15, 1.0, 1.25, 0.65, 0.95, 1.1, 0.85, 1.2, 0.55, 1.0, 1.15];
export const rainOf = (y) => RAIN[((y % RAIN.length) + RAIN.length) % RAIN.length];
export const fresh = () => ({ year: 0, flocks: 1, fence: [false, false, false, false], tree: [0, 0, 0, 0], wait: [0, 0, 0, 0], hungry: 0, lost: 0, since: [0, 0, 0, 0], g: Float32Array.from({ length: N }, (_, i) => 0.8 + 0.12 * frail[i]), s: new Float32Array(N).fill(1), fat: 1 });
/** 围起来以后：没有羊啃、踩，土里的草籽草根慢慢长满，沙地也一样（课本第 30 页：2002 年围，2008 年草被完全恢复，约 6 年） */
const SEED = 0.15, SLOW = 0.62;
/** 过一年。tree：0 没种，1 当年种下、抽了叶，2 第二年不再抽叶、枯了（课本第 30 页） */
export const step = (o) => {
  const r = rainOf(o.year), g = o.g, s = o.s, open = (i) => !o.fence[plotOf(i)]; let W = 0, areaOpen = 0; const w = new Float32Array(N);
  const g1 = new Float32Array(N);
  for (let i = 0; i < N; i++) { const shut = o.fence[plotOf(i)] && g[i] < 0.75, e = shut ? SEED + (1 - SEED) * s[i] : s[i], grow = 1.25 * r * (shut ? SLOW : 1) * (0.12 + 0.88 * e) * (g[i] + 0.05 + 0.13 * e) * (1 - g[i]); g1[i] = Math.min(1, g[i] + grow - (r < 0.7 ? 0.1 * g[i] : 0)); if (open(i)) { areaOpen++; w[i] = g1[i] * (0.75 + 1.4 * near(i)); W += w[i]; } }
  const want = o.flocks * 0.068 * N; let eaten = 0;
  for (let i = 0; i < N; i++) if (open(i) && W > 0) { const e = Math.min(g1[i] * CAP(i), (want * w[i]) / W); eaten += e; g1[i] -= e; }
  for (let i = 0; i < N; i++) { const bare = Math.max(0, 0.42 - g1[i]) / 0.42, floor = FLOOR(i); s[i] = Math.max(Math.min(s[i], floor), s[i] - 0.17 * bare) ; s[i] = Math.min(1, s[i] + 0.006 * g1[i]); g[i] = g1[i]; }
  o.fat = o.flocks && areaOpen ? Math.min(1, eaten / want) : 1; o.year++;
  // 连着两年吃不到四成饱：养不住了，饿死、卖掉一些（课本第 26 页：数量和质量都大大下降）
  o.died = 0; o.hungry = o.fat < 0.4 && o.flocks > 4 ? o.hungry + 1 : 0; if (o.hungry >= 2) { o.died = Math.min(o.flocks - 4, Math.ceil(o.flocks * 0.25)); o.flocks -= o.died; o.lost += o.died; o.hungry = 0; }
  for (let p = 0; p < PLOTS; p++) { if (o.fence[p]) o.since[p]++; else o.since[p] = 0; if (o.tree[p] === 1) { if (o.wait[p]) o.wait[p]--; else o.tree[p] = 2; } }
  return o;
};
/** 这一块（或全部）：草盖住几成、几成退化、几成成了沙地、表土还剩几成 */
export const look = (o, p = -1) => { let n = 0, g = 0, deg = 0, sand = 0, s = 0; for (let i = 0; i < N; i++) if (p < 0 || plotOf(i) === p) { n++; g += o.g[i]; s += o.s[i]; if (o.g[i] < 0.5) deg++; if (o.g[i] < 0.2 && o.s[i] < 0.4) sand++; } return { g: g / n, deg: deg / n, sand: sand / n, s: s / n }; };
