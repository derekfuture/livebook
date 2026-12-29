// 草场退化的推算：对着课本的话核一遍。node tools/geo/overgraze_check.mjs
import * as G from '../../src/lessons/kit/overgraze.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
const run = (o, n) => { for (let i = 0; i < n; i++) G.step(o); return o; }, start = (f) => ({ ...G.fresh(), flocks: f }), copy = (o) => ({ ...o, g: o.g.slice(), s: o.s.slice(), fence: [...o.fence], tree: [...o.tree], wait: [...o.wait], since: [...o.since] }), pc = (v) => `${Math.round(v * 100)}%`;
for (const f of [1, 2, 3]) { const o = start(f); let lo = 1; for (let y = 0; y < 40; y++) { G.step(o); lo = Math.min(lo, G.look(o).g); } ok(`${f} 群羊，40 年里草会稀，但总能长回来，土不动`, lo > 0.5 && G.look(o).s > 0.95, `最稀 ${pc(lo)}`); }
for (const f of [6, 8, 10]) { const l = G.look(run(start(f), 20)); ok(`${f} 群羊，20 年里坏掉`, l.g < 0.2 && l.s < 0.7, `草 ${pc(l.g)} 土 ${pc(l.s)}`); }
{ const o = run(start(10), 20), l = G.look(o); ok('10 群：成沙地的在三分之一上下，退化的在八成以上（课本第 26 页）', l.sand > 0.27 && l.sand < 0.4 && l.deg >= 0.8, `${pc(l.sand)}，${pc(l.deg)}`); ok('羊吃不饱（畜产品质量降低）', o.fat < 0.5); }
const broken = run(start(10), 14);
{ const o = copy(broken); o.flocks = 3; run(o, 10); ok('坏了以后减回 3 群，10 年也长不回来', G.look(o).g < 0.3, pc(G.look(o).g)); }
{ const o = copy(broken); o.flocks = 10; o.fence[0] = o.fence[3] = true; run(o, 6); ok('围起来 6 年，草基本长回来（课本第 30 页：2002—2008 年）；没围的还是老样子', [0, 3].every((p) => G.look(o, p).g > 0.6) && G.look(o, 1).g < 0.2, [0, 1, 2, 3].map((p) => pc(G.look(o, p).g)).join(' ')); }
for (let p = 0; p < 4; p++) { const o = copy(broken); o.flocks = 3; o.fence[p] = true; let y = 0; while (G.look(o, p).g <= 0.6 && y < 30) { G.step(o); y++; } ok(`单围第 ${p + 1} 块，长回来要`, y < 12, `${y} 年`); }
{ const o = copy(broken); o.tree[1] = 1; G.step(o); ok('种下的树第二年枯了', o.tree[1] === 2); }
{ const o = copy(broken); o.fence.fill(true); run(o, 8); ok('全围起来，羊在圈里喂草料，不算挨饿', o.fat === 1); }
ok('雨时多时少：隔几年有旱年，平均下来是常年的雨', G.RAIN.filter((r) => r < 0.7).length >= 2 && Math.abs(G.RAIN.reduce((a, b) => a + b) / G.RAIN.length - 1) < 0.05);
{ const o = run(start(10), 12); ok('10 群养不住，羊的数量也掉下来（课本第 26 页）', o.flocks < 10 && o.flocks >= 4 && o.lost === 10 - o.flocks, `剩 ${o.flocks} 群`); }
{ const o = copy(broken); o.tree[1] = 1; o.wait[1] = 1; G.step(o); ok('年底种的树，明年春天才抽叶，后年枯', o.tree[1] === 1 && (G.step(o), o.tree[1] === 2)); }
process.exit(bad ? 1 : 0);
