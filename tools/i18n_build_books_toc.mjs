// 生成 src/i18n/data/books-toc.js：
// 图号按规则转换（图→図）、书名按年级对照转换，其余用 i18n/manual/books-toc.js 的译文。
// 用法：node tools/i18n_build_books_toc.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import MANUAL from '../i18n/manual/books-toc.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keys = JSON.parse(fs.readFileSync(path.join(root, 'i18n', 'keys', 'books-toc.json'), 'utf8'));
const want = [...new Set([...Object.values(keys.files).flat(), ...(keys.frags || [])])];

// 书名：科目 + 年级/册别
const GRADES = [
  ['七年级上册', '中1・上'], ['七年级下册', '中1・下'],
  ['八年级上册', '中2・上'], ['八年级下册', '中2・下'],
  ['九年级全一册', '中3・全1冊'], ['九年级上册', '中3・上'], ['九年级下册', '中3・下'],
  ['必修第一册', '必修1'], ['必修第二册', '必修2'], ['必修第三册', '必修3'],
  ['选择性必修第一册', '選択必修1'], ['选择性必修第二册', '選択必修2'], ['选择性必修第三册', '選択必修3'],
  ['选择性必修1', '選択必修1'], ['选择性必修2', '選択必修2'], ['选择性必修3', '選択必修3'],
];
function bookJa(k) {
  for (const [zh, ja] of GRADES) if (k.endsWith(zh)) return k.slice(0, -zh.length) + ' ' + ja;
  return null;
}

const out = {}, miss = [];
const norm = (s) => s.replace(/\u3000/g, '  ').replace(/`+$/, '').replace(/\s+/g, ' ').trim();
const MANUAL_N = new Map([...Object.entries(MANUAL)].map(([k, v]) => [norm(k), v]));
for (const k of want) {
  if (/^图[\d.\-–]+$/.test(k)) { out[k] = '図' + k.slice(1); continue; }
  const b = bookJa(k);
  if (b) { out[k] = b; continue; }
  if (k in MANUAL) { out[k] = MANUAL[k]; continue; }
  const hit = MANUAL_N.get(norm(k));
  if (hit) { out[k] = hit; continue; }
  miss.push(k);
  out[k] = k;   // 兜底保留中文，让校验工具显示出来
}
const file = path.join(root, 'src', 'i18n', 'data', 'books-toc.js');
fs.writeFileSync(file, '// 自动生成：node tools/i18n_build_books_toc.mjs（人工译表在 i18n/manual/books-toc.js）\nexport default ' + JSON.stringify(out, null, 1) + ';\n', 'utf8');
console.log(`written ${Object.keys(out).length} keys -> src/i18n/data/books-toc.js`);
if (miss.length) {
  console.log(`MANUAL 缺 ${miss.length} 条（已兜底保留中文）：`);
  miss.slice(0, 40).forEach((k) => console.log('  ' + JSON.stringify(k)));
} else {
  console.log('MANUAL 覆盖完整 ✔');
}
