// 中国的气候：对着课本核一遍。node tools/geo/monsoonland_check.mjs
import * as X from '../../src/lessons/kit/monsoonland.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
const Q = [112, 113, 114, 115, 116, 117, 118].map((l) => X.zero(l, 0.5)); ok('1 月 0 ℃ 线在淮河一带（淮河约 33°N；数据是 1961—1990 年平均，比现在冷一点，线略偏北；课本第 31 页）', Q.every((v) => v > 31.5 && v < 35.5), Q.map((v) => v.toFixed(1)).join(' '));
const c = X.CITY.map((q) => X.place(q.lon, q.lat)), by = Object.fromEntries(c.map((q) => [q.name, q]));
ok('城市用课本的数（第 34、41 页）', X.CITY.every((q) => q.t1 === undefined || (Math.abs(by[q.n].T[0] - q.t1) < 0.05 && Math.abs(by[q.n].T[6] - q.t7) < 0.05)) && X.CITY.every((q) => !q.p || Math.abs(by[q.n].sum - q.p) < 1));
const r = (la, m) => X.temp(la > 45 ? 125 : 114, la, m); ok('冬天南北差得多，夏天差得少', r(50, 0.5) < -20 && r(23, 0.5) > 12 && r(50, 6.5) > 17 && r(23, 6.5) < 30, `1 月差 ${(r(23, 0.5) - r(50, 0.5)).toFixed(0)} ℃，7 月差 ${(r(23, 6.5) - r(50, 6.5)).toFixed(0)} ℃`);
ok('年降水：东南多、西北少', by['广州'].sum > by['武汉'].sum && by['武汉'].sum > by['北京'].sum && by['北京'].sum > by['乌鲁木齐'].sum, c.map((q) => `${q.name} ${q.sum.toFixed(0)}`).join('，'));
ok('南方雨季早而长，北方晚而短（第 33 页）', by['广州'].wet[0] < by['北京'].wet[0] && by['广州'].wet.length > by['北京'].wet.length, `广州 ${by['广州'].wet} 月；武汉 ${by['武汉'].wet} 月；北京 ${by['北京'].wet} 月`);
ok('北京 6—9 月占一年的八成上下', by['北京'].summer > 0.75, by['北京'].summer.toFixed(2));
const belt = (m) => { let b = 0, w = 0; for (let la = 21; la < 48; la += 0.5) { const p = X.rain(la > 42 ? 124 : 115, la, m); const k = p / (X.annual(la > 42 ? 124 : 115, la) / 12); if (k > w) { w = k; b = la; } } return b; };
ok('雨带从南往北推：每条纬线上比平时多得最厉害的地方', belt(4.5) < 32 && belt(6.5) > 36, [3.5, 4.5, 5.5, 6.5, 7.5].map((m) => `${Math.floor(m) + 1} 月 ${belt(m)}°`).join('，'));
const v = (lo, la, m) => X.wind(lo, la, m); ok('冬季风从陆地往海上吹，越往南越弱', v(116, 40, 0.5).y < 0 && v(116, 40, 0.5).x > 0 && !v(116, 40, 0.5).s && v(116, 40, 0.5).k > v(116, 25, 0.5).k * 1.4); ok('夏季风从海上往北吹，7 月到华北；4 月只到华南', v(116, 38, 7).s === 1 && v(116, 38, 7).y > 0 && v(116, 38, 7).k > 0.3 && !(v(116, 38, 3.5).s && v(116, 38, 3.5).k > 0.15) && v(113, 22.5, 4).s === 1); ok('夏季风到不了西北，也上不了青藏高原', v(87.6, 43.8, 7).k < 0.08 && v(88, 33, 7).k < 0.12); ok('西南季风往东北吹', v(100, 21, 6.5).x > 0 && v(100, 21, 6.5).y > 0);
const nm = (n) => X.CITY.find((q) => q.n === n), wi = (n, m) => { const q = nm(n); return X.wind(q.lon, q.lat, m); };
ok('夏季风 7 月到华北，8 月盖过东北', wi('北京', 6.8).s === 1 && wi('北京', 6.8).k > 0.4 && wi('哈尔滨', 7.5).s === 1 && wi('哈尔滨', 7.5).k > 0.4, `北京 ${wi('北京', 6.8).k.toFixed(2)} 哈尔滨 ${wi('哈尔滨', 7.5).k.toFixed(2)}`);
ok('10 月冬季风已经到长江以南，夏季风退出大陆', wi('北京', 9.6).s === 0 && wi('武汉', 9.6).s === 0 && wi('武汉', 9.6).k > 0.25 && !(wi('广州', 9.6).s && wi('广州', 9.6).k > 0.15)); ok('3 月冬季风比 1 月弱', wi('武汉', 2.5).k < wi('武汉', 0.5).k * 0.85); ok('华南冬天刮东北风', wi('广州', 0.5).x < 0 && wi('广州', 0.5).y < 0);
const Y = (lo, la) => X.why(X.place(lo, la)); ok('乌鲁木齐、吐鲁番、敦煌说离海远；拉萨、那曲说海拔高；北京雨季短；广州雨季长；印度、日本不给原因', ['乌鲁木齐'].every((n) => Y(nm(n).lon, nm(n).lat).k === 'nw') && Y(89.2, 42.95).k === 'nw' && Y(94.7, 40.1).k === 'nw' && Y(91.13, 29.67).k === 'high' && Y(92, 31.5).k === 'high' && Y(116.4, 39.92).t.includes('雨季短') && Y(113.3, 23.15).t.includes('雨季长') && !/风/.test(Y(76, 27).t) && !/风/.test(Y(138, 36).t) && !/雨季长/.test(Y(102.7, 25).t));
const s1 = X.sun(45.77, 0.5), s7 = X.sun(45.77, 6.5), g7 = X.sun(23.15, 6.5); ok('太阳：哈尔滨 1 月中午约 23°、白天约 9 小时；7 月白天比广州长', Math.abs(s1.alt - 23) < 1.5 && Math.abs(s1.day - 8.9) < 0.4 && s7.day > g7.day + 1, `${s1.alt.toFixed(1)}° ${s1.day.toFixed(1)}；7 月 ${s7.day.toFixed(1)} 对 ${g7.day.toFixed(1)}`);
process.exit(bad ? 1 : 0);
