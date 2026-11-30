// 只查 "key": "value" 行的 value 侧是否混入简体专用字/残留英文
import fs from 'node:fs';
const pats = ['触发', 'Already', '及时', '升温の', '每一小块', '每一小份', '终止', '单独', '进气', '空瓶'];
const badChars = '设术应签溅归尝义验证剧觉转进还时间实观场线继记录单质价电发试缩误说读层离广张贴标满灭拔湿浑浊变绿蓝险挥导输环图铁铜锌钾钙镁铝钠氢氧碳硅硫磷碘溴烃碱盐银头烧洒过红';
for (const path of process.argv.slice(2)) {
  const src = fs.readFileSync(path, 'utf8');
  let n = 0;
  src.split('\n').forEach((l, i) => {
    const m = l.match(/^"((?:[^"\\]|\\.)*)":\s*"((?:[^"\\]|\\.)*)",?$/);
    if (!m) return;
    const key = m[1], val = m[2].replace(/\\"/g, '"');
    const hits = pats.filter((p) => val.includes(p));
    for (const ch of badChars) if (val.includes(ch)) { hits.push(ch); break; }
    if (hits.length) { console.log(`${path}:${i+1} [${[...new Set(hits)].join(',')}] ${key.slice(0,24)} => ${val.slice(0,60)}`); n++; }
  });
  console.log(`${path}: ${n} 处`);
}
