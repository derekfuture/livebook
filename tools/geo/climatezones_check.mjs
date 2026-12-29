// 世界气候类型：数据对着课本的话核一遍。node tools/geo/climatezones_check.mjs
import * as K from '../../src/lessons/kit/climatezones.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
for (const id of ['africa', 'eurasia', 'asia']) { const r = K.runs(id); console.log(id, r.map(([k, a, b]) => `${k ? K.TYPES[k][0] : '海'} ${K.line(id).from + a}~${K.line(id).from + b}`).join(' → ')); ok(`${K.NAME[id]}：要看的几种都有`, K.NEED[id].every((k) => r.some((x) => x[0] === k))); }
const all = []; for (const id of ['africa', 'eurasia', 'asia']) K.line(id).cells.forEach((_, i) => { const s = K.info(id, i); if (s.k) all.push({ id, d: K.line(id).from + i, ...s }); });
const of = (k) => all.filter((s) => s.k === k), sum = (P, m) => m.reduce((a, i) => a + P[i], 0), JJA = [5, 6, 7], DJF = [11, 0, 1], med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
ok('热带雨林：全年高温多雨', of(1).every((s) => s.cold >= 18 && s.year > 1400), of(1).map((s) => s.year).join(' '));
ok('热带草原：终年高温，干季几乎没雨', of(2).every((s) => s.cold >= 12 && Math.min(...s.P) < 45), `最冷月最低 ${Math.min(...of(2).map((s) => s.cold))}`);
ok('草原的雨季南北相反', of(2).filter((s) => s.id === 'africa' && s.d > 6).every((s) => sum(s.P, JJA) > sum(s.P, DJF)) && of(2).filter((s) => s.id === 'africa' && s.d < -8).every((s) => sum(s.P, JJA) < sum(s.P, DJF)));
ok('热带沙漠：雨很少', of(4).every((s) => s.year < 400), `最多 ${Math.max(...of(4).map((s) => s.year))}`);
ok('地中海：冬雨多、夏雨少', of(6).every((s) => (s.d > 0 ? sum(s.P, DJF) > sum(s.P, JJA) : sum(s.P, JJA) > sum(s.P, DJF)))) ;
ok('温带海洋性：最冷月在 0 ℃ 上下，每个月都有雨', of(7).every((s) => s.cold >= -3 && Math.min(...s.P) >= 30));
ok('温带大陆性：冬夏差得比海洋性多', med(of(9).map((s) => s.hot - s.cold)) > med(of(7).map((s) => s.hot - s.cold)) + 10);
ok('温带大陆性：夏雨不比冬雨少，例外的地方有说明', of(9).every((s) => sum(s.P, JJA) >= sum(s.P, DJF) || K.local(s)), of(9).filter((s) => sum(s.P, JJA) < sum(s.P, DJF)).map((s) => s.id + s.d).join(' '));
ok('温带季风：夏雨多、冬天冷', of(8).every((s) => sum(s.P, JJA) > 2 * sum(s.P, DJF) && s.cold <= 0));
ok('亚热带季风：夏雨多、冬天在 0 ℃ 以上', of(5).every((s) => sum(s.P, JJA) > sum(s.P, DJF) && s.cold >= 0)); ok('寒带：最热月 10 ℃ 上下或更低', of(11).every((s) => s.hot <= 11), of(11).map((s) => s.hot).join(' '));
{ const z = K.zones(), n = Array(12).fill(0); for (let i = 0; i < z.length; i++) n[z[i]] += Math.cos(((89.5 - Math.floor(i / 360)) * Math.PI) / 180); ok('地图上 11 种都有', n.slice(1).every((v) => v > 0)); }
// 世界地图：点几十个地方，和课本图 4.24 的颜色对（一格以内有就算）
{ const z = K.zones(), near = (la, lo) => { const o = new Set(), i = Math.floor(90 - la), j = Math.floor(lo + 180); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) o.add(z[(i + a) * 360 + ((j + b + 360) % 360)]); return o; };
  for (const [n, la, lo, k] of [['德班', -29.9, 31, 2], ['开普敦', -33.9, 18.5, 6], ['悉尼', -33.9, 151, 5], ['墨尔本', -37.8, 145, 7], ['珀斯', -32, 116, 6], ['艾丽斯斯普林斯', -23.7, 133.9, 4], ['圣地亚哥', -33.4, -70.7, 6], ['利马', -12, -77, 4], ['布宜诺斯艾利斯', -34.6, -58.4, 5], ['马瑙斯', -3.1, -60, 1], ['巴西利亚', -15.8, -47.9, 2], ['德黑兰', 35.7, 51.4, 9], ['西雅图', 47.6, -122.3, 7], ['丹佛以西的落基山', 39.5, -107, 10], ['芝加哥', 41.9, -87.6, 9], ['亚特兰大', 33.7, -84.4, 5], ['伦敦', 51.5, 0, 7], ['罗马', 41.9, 12.5, 6], ['莫斯科', 55.8, 37.6, 9], ['开罗', 30, 31.2, 4], ['亚的斯亚贝巴', 9, 38.7, 10], ['拉萨', 29.7, 91.1, 10], ['孟买', 19, 72.8, 3], ['曼谷', 13.8, 100.5, 3], ['新加坡', 1.3, 103.8, 1], ['上海', 31.2, 121.5, 5], ['广州', 23.1, 113.3, 5], ['北京', 39.9, 116.4, 8], ['哈尔滨', 45.8, 126.5, 8], ['乌鲁木齐', 43.8, 87.6, 9], ['东京', 35.7, 139.7, 5], ['格陵兰', 72, -40, 11]]) { const s = near(la, lo); if (!s.has(k)) ok(`地图上${n}`, false, `该是${K.TYPES[k][0]}，却是 ${[...s].map((q) => (q ? K.TYPES[q][0] : '海'))}`); } console.log('地图点名核对完'); }
process.exit(bad ? 1 : 0);
