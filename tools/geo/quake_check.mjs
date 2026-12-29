// 地震活页的数值核对：node tools/geo/quake_check.mjs
// 模型在 src/lessons/kit/quake.js（教学示意）：冲积层上 I = 3.3 + 1.5M − 4·lg R，基岩上低 1 度。
// 两个系数是拿 1976 年唐山地震定的（“定标”），下面分开写哪些是定标、哪些是另外的资料拿来对照：
// 对照的几项容差放得宽，只说明量级对得上，不是吻合；每一条的数都打印出来，可以自己看差多少。
//   1. 定标：唐山 7.8 级、震源深度取 11 千米、震中在冲积层上 → 震中烈度 Ⅺ 度；Ⅹ、Ⅸ、Ⅷ 度等震线的半径和实测长半轴（17.5、39、60 千米）相差不到三成；
//   2. 对照：汪素云等（2000）东部烈度衰减关系——模型的等震线半径不小于短轴的八成、不大于长轴的 1.3 倍，两头各再放宽 5 千米（6—7.5 级，Ⅶ、Ⅷ 度）；
//      逐条打印出来：大多落在短轴、长轴之间，6 级的小圈略大，7.5 级的大圈略小（这条关系算唐山的 Ⅷ 度圈也比实测大）；
//   3. 对照：震源深度减一半，震中烈度高 1—1.3 度（《地震知识百问百答》：“均可提高 1 度”）；
//      和傅承义、刘正荣（1960）的震中烈度式相比差多少，照实打印出来（深 8—12 千米差不到 0.75 度；更深差得多，他们的式子里深度的影响小）；
//   4. 课本的三句话在模型里都成立：一个震级、多个烈度；震级越大、震源越浅，震中烈度越高；震中距相同，基岩上比冲积层上低；
//   5. 房屋破坏的比例符合《中国地震烈度表》GB/T 17742—2020 的数量词（少数 10%—45%、多数 40%—70%、大多数 60%—90%、绝大多数 80% 以上）；
//   6. 活页里两个村子离震中都是 30 千米，一个在基岩上、一个在冲积层上；剖面上的刻度、地块的大小和“1 千米 = 0.004”对得上（从活页的源码里读出来算）。
import fs from 'fs';
import path from 'path';
import { KM, M_MIN, M_MAX, H_MIN, H_MAX, TANGSHAN, ROCK_SUB, intensityRaw, degree, degreeAt, roman, isoLevel, isoRadius, DAMAGE, houseState, FEEL } from '../../src/lessons/kit/quake.js';

let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('✗ ' + msg); } else console.log('✓ ' + msg); };
const lg = Math.log10;

// 1 定标
ok(degreeAt(TANGSHAN.M, TANGSHAN.h, 0, 1) === TANGSHAN.I0, `定标·唐山：${TANGSHAN.M} 级、深 ${TANGSHAN.h} 千米、冲积层上，震中 ${roman(degreeAt(TANGSHAN.M, TANGSHAN.h, 0, 1))} 度（极震区 ${roman(TANGSHAN.I0)} 度）`);
for (const [d, half] of Object.entries(TANGSHAN.half)) { const r = isoRadius(TANGSHAN.M, TANGSHAN.h, +d, 1); ok(r / half > 0.75 && r / half < 1.3, `定标·唐山 ${roman(+d)} 度等震线：模型半径 ${r.toFixed(1)} 千米，实测长半轴 ${half} 千米（${(r / half).toFixed(2)} 倍）`); }

// 2 汪素云等（2000）
{ let out = 0, n = 0; const rows = [];
  for (const M of [6, 6.5, 7, 7.5]) for (const d of [7, 8]) { const lv = isoLevel(d), long = 10 ** ((5.019 + 1.446 * M - lv) / 4.136) - 24, short = 10 ** ((2.240 + 1.446 * M - lv) / 3.071) - 9, r = isoRadius(M, 12, d, 1); if (long <= 0) continue; n++; const fine = r >= Math.max(0, short) * 0.8 - 5 && r <= long * 1.3 + 5; if (!fine) out++; rows.push(`${M} 级 ${roman(d)} 度：模型 ${r.toFixed(0)}，短轴 ${Math.max(0, short).toFixed(0)}—长轴 ${long.toFixed(0)}${fine ? '' : ' ✗'}`); }
  ok(out === 0, `对照·汪素云等（2000）：${n} 条等震线的半径（千米，震源深 12 千米）都在短轴的八成到长轴的 1.3 倍之间（两头各再放宽 5 千米）`); console.log('    ' + rows.join('；')); }

// 3 震源深度
{ const half = [[20, 10], [16, 8]].map(([a, b]) => intensityRaw(7, b, 0, 1) - intensityRaw(7, a, 0, 1));
  ok(half.every((x) => x >= 1 && x <= 1.3), `对照·震源深度减一半，震中烈度高 ${half[0].toFixed(2)} 度（《百问百答》：可提高 1 度）`);
  let shallow = 0; const rows = [];
  for (const h of [8, 10, 12, 15, 20, 25]) { let w = 0; for (let M = 5; M <= 8.001; M += 0.5) w = Math.max(w, Math.abs(intensityRaw(M, h, 0, 1) - (M + 1.40 - 1.39 * lg(h)) / 0.68)); rows.push(`深 ${h} 千米最多差 ${w.toFixed(2)} 度`); if (h <= 12) shallow = Math.max(shallow, w); }
  ok(shallow < 0.75, `对照·傅承义、刘正荣（1960）震中烈度式：震源深 8—12 千米差不到 0.75 度（${rows.join('，')}；模型都偏低）`); }

// 4
{ let mono = true, depth = true, mag = true, site = true;
  for (let M = M_MIN; M <= M_MAX + 1e-9; M += 0.5) for (let h = H_MIN; h <= H_MAX; h += 5) {
    for (let D = 0; D < 100; D += 5) if (intensityRaw(M, h, D + 5, 1) >= intensityRaw(M, h, D, 1)) mono = false;
    if (h + 5 <= H_MAX && intensityRaw(M, h + 5, 0, 1) >= intensityRaw(M, h, 0, 1)) depth = false;
    if (M + 0.5 <= M_MAX && intensityRaw(M + 0.5, h, 0, 1) <= intensityRaw(M, h, 0, 1)) mag = false;
    for (const D of [0, 30, 60]) if (Math.abs(intensityRaw(M, h, D, 1) - intensityRaw(M, h, D, 0) - ROCK_SUB) > 1e-9) site = false;
  }
  ok(mono, '一个震级、多个烈度：场地相同时，离震中越远烈度越低');
  ok(depth, '震级不变，震源越浅，震中烈度越高');
  ok(mag, '震源深度不变，震级越大，震中烈度越高');
  ok(site, `震中距相同，基岩上比冲积层上低 ${ROCK_SUB} 度`);
  const far = Math.abs(intensityRaw(7, 5, 80, 1) - intensityRaw(7, 25, 80, 1)), near = Math.abs(intensityRaw(7, 5, 0, 1) - intensityRaw(7, 25, 0, 1));
  ok(near > 2 && far < 0.2, `震源深浅主要影响震中附近：7 级、深 5 和 25 千米，震中差 ${near.toFixed(2)} 度，80 千米外只差 ${far.toFixed(2)} 度`);
  ok(degree(0.2) === 1 && degree(13.4) === 12 && isoLevel(7) === 6.5, '烈度取整到 1—12 度；Ⅶ 度的等震线画在 6.5 上'); }

// 5
{ const few = (x) => x >= 0.1 && x <= 0.45, most = (x) => x >= 0.4 && x <= 0.7, vast = (x) => x >= 0.6 && x <= 0.9, nearly = (x) => x > 0.8, D = DAMAGE, rest = (d) => 1 - D[d][0] - D[d][1] - D[d][2];
  ok(few(D[6][2]) && most(rest(6)), `Ⅵ 度：少数轻微和中等破坏（${D[6][2]}），多数基本完好（${rest(6).toFixed(2)}）`);
  ok(few(D[7][0] + D[7][1]) && most(D[7][2]), `Ⅶ 度：少数严重破坏和毁坏（${(D[7][0] + D[7][1]).toFixed(2)}），多数中等和轻微破坏（${D[7][2]}）`);
  ok(few(D[8][0]) && most(D[8][1] + D[8][2]), `Ⅷ 度：少数毁坏（${D[8][0]}），多数中等和严重破坏（${(D[8][1] + D[8][2]).toFixed(2)}）`);
  ok(vast(D[9][0] + D[9][1]), `Ⅸ 度：大多数毁坏和严重破坏（${(D[9][0] + D[9][1]).toFixed(2)}）`);
  ok(nearly(D[10][0]), `Ⅹ 度：绝大多数毁坏（${D[10][0]}）`);
  let sums = true, worse = true; for (let d = 5; d <= 12; d++) { if (D[d].reduce((a, b) => a + b, 0) > 1 + 1e-9) sums = false; for (const f of [0.05, 0.3, 0.5, 0.7, 0.95]) if (d < 12 && houseState(d + 1, f) < houseState(d, f)) worse = false; }
  ok(sums && worse, '各度的比例加起来不超过 1；同一座房子，烈度越高坏得越重');
  ok(houseState(4, 0) === 0 && houseState(12, 0.99) === 3 && Object.keys(FEEL).length === 12, 'Ⅳ 度及以下房屋完好；Ⅻ 度全部毁坏；12 度都有说明'); }

// 6
{ const src = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../../src/lessons/quake.js'), 'utf8');
  const num = (re) => { const m = re.exec(src); if (!m) throw new Error('活页源码里找不到：' + re); return m; };
  const XF = +num(/const XF = (-?[\d.]+);/)[1], ZF = +num(/ZF = (-?[\d.]+),/)[1];
  const va = num(/a: \{ x: XF - (\d+) \* KM, z: ZF - (\d+) \* KM/), vb = num(/b: \{ x: XF \+ (\d+) \* KM, z: ZF - (\d+) \* KM/);
  const da = Math.hypot(+va[1], +va[2]), db = Math.hypot(+vb[1], +vb[2]);
  ok(Math.abs(da - 30) < 0.05 && Math.abs(db - 30) < 0.05, `两个村子离震中 ${da.toFixed(1)}、${db.toFixed(1)} 千米（应都是 30 千米）`);
  const XMz = (z) => -0.088 - 0.012 * Math.sin(z * 17 + 0.5), xa = XF - va[1] * KM, xb = XF + vb[1] * KM, z = ZF - va[2] * KM;
  ok(src.includes('const XM = (z) => -0.088 - 0.012 * Math.sin(z * 17 + 0.5);'), '山前的位置和这里算的是同一个式子');
  ok(xa < XMz(z) - 0.02 && xb > XMz(z) + 0.06 && XF > XMz(ZF) + 0.04, '山村在山里（基岩上）；河边村和震中都在离山前足够远的平原上（冲积层已经厚了）');
  const dims = num(/const XL = (-?[\d.]+), XR = (-?[\d.]+), ZB = (-?[\d.]+), ZF = (-?[\d.]+), HB = ([\d.]+);/).slice(1).map(Number);
  ok(Math.abs((dims[1] - dims[0]) / KM - 95) < 0.01 && Math.abs((dims[3] - dims[2]) / KM - 45) < 0.01 && Math.abs(dims[4] / KM - 29) < 0.01 && dims[4] / KM > H_MAX, `地块宽 ${((dims[1] - dims[0]) / KM).toFixed(0)}、进深 ${((dims[3] - dims[2]) / KM).toFixed(0)}、厚 ${(dims[4] / KM).toFixed(0)} 千米，震源最深 ${H_MAX} 千米画得下`);
  ok(/for \(let km = 5; km <= 25; km \+= 5\).*HB - km \* KM/.test(src) && /for \(let km = 10; km <= 20; km \+= 10\) faceLabel\(block, `\$\{km\} 千米`.*y: HB - km \* KM/.test(src), '剖面上的刻度每 5 千米一格，按 1 千米 = KM 画；写着“10 千米”“20 千米”的两格位置也按它算');
  const M0 = +num(/const M0 = ([\d.]+), H0 = (\d+);/)[1], H0 = +num(/const M0 = ([\d.]+), H0 = (\d+);/)[2];
  console.log(`  一打开的那一次（${M0} 级、深 ${H0} 千米）：震中 ${roman(degreeAt(M0, H0, 0, 1))} 度，河边村 ${roman(degreeAt(M0, H0, 30, 1))} 度，山村 ${roman(degreeAt(M0, H0, 30, 0))} 度`);
  ok(degreeAt(M0, H0, 30, 1) - degreeAt(M0, H0, 30, 0) === 1 && degreeAt(M0, H0, 0, 1) > degreeAt(M0, H0, 30, 1), '一打开的那一次：震中最高，两个村子差 1 度'); }

console.log(bad ? `\n${bad} 项没过` : '\n全部通过');
process.exit(bad ? 1 : 0);
