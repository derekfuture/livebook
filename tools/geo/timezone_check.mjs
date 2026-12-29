// 核对“时差和国际日界线”的算法：和课本选择性必修1 第 7—10 页的说法逐条对
import * as T from '../../src/lessons/kit/timezone.js';
let bad = 0; const ok = (name, v, extra = '') => { if (!v) bad++; console.log(v ? '✓' : '✗', name, extra); };
const city = (n) => T.CITIES.find((c) => c.name === n), z = (n) => T.zoneOf(city(n).lon);
ok('中时区从西经 7.5° 到东经 7.5°', T.zoneOf(-7.4) === 0 && T.zoneOf(7.4) === 0 && T.zoneOf(7.6) === 1 && T.zoneOf(-7.6) === -1);
const w = {}; for (let l = -179.95; l < 180; l += 0.1) { const n = T.zoneOf(l); w[n] = (w[n] || 0) + 0.1; }
ok('每个时区跨 15°，东、西十二区各跨 7.5°', Object.entries(w).every(([n, d]) => Math.abs(d - (Math.abs(n) === 12 ? 7.5 : 15)) < 0.15) && Object.keys(w).length === 25);
ok('北京在东八区，伦敦在中时区，莫斯科在东三区', z('北京') === 8 && z('伦敦') === 0 && z('莫斯科') === 3);
ok('东京东九区，开罗东二区，华盛顿西五区', z('东京') === 9 && z('开罗') === 2 && z('华盛顿') === -5);
ok('夏威夷岛在西十区', T.zoneOf(T.HAWAII) === -10);
ok('经度每隔 15°，地方时相差 1 小时', Math.abs(T.localTime(5, 45) - T.localTime(5, 30) - 1) < 1e-9);
ok('北京比伦敦早 8 小时', T.zoneTime(3, z('北京')) - T.zoneTime(3, z('伦敦')) === 8);
{ const U = 17.5 - 3; ok('莫斯科 17:30 时，北京 22:30（课本活动第 1 题）', T.clock(U + 3) === '17:30' && T.clock(U + 8) === '22:30' && T.dayOf(U + 3) === T.dayOf(U + 8)); }
ok('东十二区、西十二区钟点相同，东十二区早一天', [0, 5.5, 13, 23.9].every((U) => T.clock(U + 12) === T.clock(U - 12) && T.dayOf(U + 12) === T.dayOf(U - 12) + 1));
ok('180° 经线到 0 点时，新的一天从东十二区开始', T.dayOf(T.zoneTime(12, 12)) === 1 && T.dayOf(T.zoneTime(12, 11)) === 0 && T.dayOf(T.zoneTime(11.99, 12)) === 0);
ok('中央经线的地方时就是区时', [-10, 0, 8].every((n) => Math.abs(T.localTime(7, n * 15) - T.zoneTime(7, n)) < 1e-9));
ok('北京的地方时比北京时间晚约 14 分钟', Math.abs((T.zoneTime(0, 8) - T.localTime(0, 116.4)) * 60 - 14.4) < 0.01);
ok('往西绕一圈，不改日期的表慢 24 小时；往东快 24 小时', T.watch(9, T.HAWAII - 360) - T.watch(9, T.HAWAII) === -24 && T.watch(9, T.HAWAII + 360) - T.watch(9, T.HAWAII) === 24);
ok('没绕过 180° 之前，这块表和当地区时一样', [-170, -100, 0, 100, 170].every((l) => T.watch(9, l) === T.zoneTime(9, T.zoneOf(l))));
ok('从夏威夷往西飞到日本，不改日期的表比日本慢一天', T.zoneTime(20, T.zoneOf(T.JAPAN)) - T.watch(20, T.JAPAN - 360) === 24);
ok('太阳照着的那条经线正好是 12 点', [0, 7, 20, 33].every((U) => T.clock(T.localTime(U, T.noonLon(U))) === '12:00'));
ok('日期写法：第 0 天 4 月 30 日，下一天 5 月 1 日，再下一天 5 月 2 日，前一天 4 月 29 日', T.dayName(0) === '4 月 30 日' && T.dayName(1) === '5 月 1 日' && T.dayName(2) === '5 月 2 日' && T.dayName(-1) === '4 月 29 日');
ok('日界线拐回来的地方：基里巴斯在线西，它和 180° 经线之间的海面在线东', !T.eastOfLine(3, 21) && T.eastOfLine(3, 10) && T.eastOfLine(3, 28) && !T.eastOfLine(-10, 25) && T.eastOfLine(-10, 18) && T.eastOfLine(20, 5) && !T.eastOfLine(20, -5) && !T.eastOfLine(66, 5) && T.eastOfLine(52, -3) && !T.eastOfLine(-30, 5));
ok('日界线：飞机飞的北纬 25° 上就在 180° 经线；白令海峡往东偏，阿留申往西偏，南太平洋往东偏', T.lineAt(25) === 0 && T.lineAt(66) > 10 && T.lineAt(52.5) < -8 && T.lineAt(-10) > 20 && T.lineAt(-30) === 7.5);
console.log(bad ? `有 ${bad} 条不对` : '全部通过'); process.exit(bad ? 1 : 0);
