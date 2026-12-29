// 核对寒潮的教学模型：node tools/geo/coldwave_check.mjs
import * as T from '../../src/lessons/kit/coldwave.js';
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? '✓' : '✗', n, x); }, [N, M, S] = T.CITY, J = (c, D) => T.judge(c, T.END, D);
for (const D of [1, 2, 3, 4, 5, 6, 8, 10]) console.log('  攒', D, '天', T.source(D), T.CITY.map((c) => { const j = J(c, D); return j.hit ? `${Math.round(T.arrive(c, D))}时到 降${j.d24.toFixed(1)} 最低${j.min.toFixed(1)} ${j.cold ? '寒潮' : '不是'}${j.done ? '' : '(没看完)'}` : '没到'; }).join('｜'));
ok('攒 2 天：到了，但降得不够，不是寒潮', J(N, 2).hit && !J(N, 2).ok1 && !J(M, 2).cold && !J(S, 2).hit);
ok('攒 5 天：北、中是寒潮；南边降够了 8 ℃，但最低气温高于 4 ℃，不算', J(N, 5).cold && J(M, 5).cold && J(S, 5).ok1 && !J(S, 5).ok2);
ok('攒 10 天：南边也成了寒潮', J(S, 10).cold);
ok('每种天数，看完 96 小时时能到的城都过了 24 小时', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((D) => T.CITY.every((c) => !J(c, D).hit || J(c, D).done)));
ok('从北到南先后到', [3, 5, 10].every((D) => T.arrive(N, D) < T.arrive(M, D) && T.arrive(M, D) <= T.arrive(S, D)));
ok('到的时刻和前沿的位置对得上', [3, 5, 10].every((D) => T.CITY.every((c) => { const a = T.arrive(c, D); return a === Infinity || Math.abs(T.front(a, D) - c.x) < 1e-6; })));
ok('没到的城：冷空气停在整座城的北边；到了的城：越过了温度计和旗', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((D) => T.CITY.every((c) => (J(c, D).hit ? T.front(T.END, D) > c.at + 0.03 : T.front(T.END, D) < c.north))));
ok('攒 3 天的北、中两城：48 小时也降了 10 ℃ 左右，和国标的说法不打架', [N, M].every((c) => T.drop(c, 3) >= 10));
ok('一旦下了结论就不再变，最低气温也基本不再降', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((D) => T.CITY.every((c) => { let first = null; for (let t = 0; t <= T.END; t += 0.5) { const j = T.judge(c, t, D); if (!j.done) continue; first ||= j; if (j.cold !== first.cold || first.min - j.min > 0.5) return false; } return true; })));
ok('冷空气越攒越冷、气压越高、堆得越厚', [1, 2, 5, 9].every((D) => T.source(D + 1).T <= T.source(D).T && T.source(D + 1).P >= T.source(D).P && T.thick(-0.17, 0, D + 1) > T.thick(-0.17, 0, D)));
console.log(bad ? `${bad} 条不对` : '全部对'); process.exit(bad ? 1 : 0);
