// 由人工译表生成数据批次：node tools/i18n_build_manual.mjs <批次名>
// 读 i18n/keys/<批次>.json 与 i18n/manual/<批次>.js，写 src/i18n/data/<批次>.js
// 键完全命中优先；命中不了时按归一化（全角空格→两空格、去行尾反引号、空白折叠）再找一次；仍没有就兜底保留中文并列出。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const batch = process.argv[2];
if (!batch) { console.error('用法：node tools/i18n_build_manual.mjs <批次名>'); process.exit(1); }

const keys = JSON.parse(fs.readFileSync(path.join(root, 'i18n', 'keys', `${batch}.json`), 'utf8'));
const manualPath = path.join(root, 'i18n', 'manual', `${batch}.js`);
const MANUAL = (await import(pathToFileURL(manualPath).href)).default;

const want = [...new Set([...Object.values(keys.files).flat(), ...(keys.frags || [])])];
const norm = (s) => s.replace(/\u3000/g, '  ').replace(/`+$/, '').replace(/\s+/g, ' ').trim();
const MANUAL_N = new Map([...Object.entries(MANUAL)].map(([k, v]) => [norm(k), v]));

const out = [], miss = [];
for (const k of want) {
  let v = (k in MANUAL) ? MANUAL[k] : MANUAL_N.get(norm(k));
  if (v === undefined) { miss.push(k); v = k; }   // 兜底保留中文，校验时可见
  out.push([k, v]);
}
const obj = Object.fromEntries(out);
const file = path.join(root, 'src', 'i18n', 'data', `${batch}.js`);
fs.writeFileSync(file, `// 自动生成：node tools/i18n_build_manual.mjs ${batch}（人工译表在 i18n/manual/${batch}.js）\nexport default ` + JSON.stringify(obj, null, 1) + ';\n', 'utf8');
console.log(`written ${Object.keys(obj).length} keys -> src/i18n/data/${batch}.js`);
if (miss.length) {
  console.log(`MANUAL 缺 ${miss.length} 条（已兜底保留中文）：`);
  miss.slice(0, 40).forEach((k) => console.log('  ' + JSON.stringify(k.slice(0, 60))));
} else {
  console.log('MANUAL 覆盖完整 ✔');
}
