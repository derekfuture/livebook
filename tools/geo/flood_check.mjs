import * as F from '../../src/lessons/kit/flood.js';
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? '✓' : '✗', n, x); if (!c) bad++; }, mx = (a) => Math.max(...a), hr = (a) => a.indexOf(mx(a)) * F.DT;
const f = F.solve('flash'), sum = (k, D, n) => { let s = 0; for (let t = 0; t < n; t += F.DT) s += F.rainAt(k, D, t) * F.DT; return s; };
ok('山里两小时 300 毫米', Math.abs(sum('flash', 0, 24) - 300) < 1); ok('一周 580 毫米', Math.abs(sum('long', 7, 200) - 580) < 5, sum('long', 7, 200).toFixed(0));
ok('山溪几小时内涨到最高，半天内退掉', hr(f.mt) < 4 && F.at(f.mt, 12) < 0.3, `${mx(f.mt).toFixed(1)} 米，第 ${hr(f.mt)} 时，流速 ${mx(f.v).toFixed(1)} 米/秒`);
ok('山里一场暴雨，大江几乎不涨', mx(f.pl) < 1.5, mx(f.pl).toFixed(2)); ok('山里下雨，城里没有积水', mx(f.city) === 0);
for (const D of [2, 3, 5, 7, 9, 10, 12]) { const s = F.solve('long', D), w = F.wet(s.city, 0); console.log(`  下 ${D} 天：山溪 +${mx(s.mt).toFixed(1)}，大江 +${mx(s.pl).toFixed(1)}（第 ${(hr(s.pl) / 24).toFixed(1)} 天），城里 ${mx(s.city).toFixed(2)} 米、泡 ${(w.hrs / 24).toFixed(1)} 天，漫堤 ${s.over < 0 ? '没有' : (s.over / 24).toFixed(1) + ' 天'}`); }
const s7 = F.solve('long', 7), s12 = F.solve('long', 12);
ok('下 7 天：江面高过城里低地、没有漫堤，城里泡好几天', mx(s7.pl) > F.LOW && s7.over < 0 && mx(s7.city) > 0.5 && F.wet(s7.city, 0).hrs > 72); ok('下 7 天：漫过农田那边的低岸', mx(s7.pl) > F.BANK); ok('下 12 天：漫过大堤', s12.over > 0 && mx(s12.city) > 2);
ok('同一条山溪：暴雨比连阴雨涨得高、流得快', mx(f.mt) > 3 * mx(s7.mt)); const L = await import('../../src/lessons/kit/floodland.js'), S3 = F.solve('long', 2), peak = (r, q) => Math.max(...r.pl.map((_, i) => L.levelAt(q, r, i, F.LOW))); let puddle = 0, early = 0, dry = 0;
for (let x = -0.19; x <= 0.19; x += 0.006) for (let z = -0.115; z <= 0.118; z += 0.006) { const q = L.near(x, z), up = L.upAt(x, z, q); if (L.isCity(q) && up < F.LOW) puddle++; if (!L.isCity(q) && q.m < 0.05 && q.d > 0.017 && peak(S3, q) > up) early++; if (Math.abs(L.height(x, z, q) - ((L.isCity(q) ? L.FLAT : q.b) + L.M * up)) > 1e-6) dry++; }
ok('没积水的时候，城里没有比低地还低的坑', puddle === 0, puddle); ok('江水没漫过低岸，农田就是干的（下 2 天）', early === 0, early); ok('文字用的高低和画面是同一个', dry === 0, dry); console.log(bad ? `${bad} 处不对` : '全部对'); process.exit(bad ? 1 : 0);
