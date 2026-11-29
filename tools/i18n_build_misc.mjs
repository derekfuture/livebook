// 生成 src/i18n/data/misc.js：人工译表 + 复用 books-toc/ui/data 的字典 + 自动规则。
// 规则顺序：人工 → "図X · 翻开活页"组合 → 图号 → 复用字典 → 含 ${ 的碎片保留原样 → 兜底中文。
// 用法：node tools/i18n_build_misc.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keys = JSON.parse(fs.readFileSync(path.join(root, 'i18n', 'keys', 'misc.json'), 'utf8'));
const MANUAL = (await import(pathToFileURL(path.join(root, 'i18n', 'manual', 'misc.js')).href)).default;

// 复用已生成的字典（books-toc 覆盖目录与活页标题；ui/data 覆盖界面零散条目）
const reuse = {};
for (const f of ['books-toc.js', 'ui.js', 'data.js']) {
  const p = path.join(root, 'src', 'i18n', 'data', f);
  if (fs.existsSync(p)) Object.assign(reuse, (await import(pathToFileURL(p).href)).default);
}
const uiJa = (await import(pathToFileURL(path.join(root, 'src', 'i18n', 'ui-ja.js')).href)).default;
Object.assign(reuse, uiJa);

const norm = (s) => s.replace(/\u3000/g, '  ').replace(/`+$/, '').replace(/\s+/g, ' ').trim();
const MANUAL_N = new Map([...Object.entries(MANUAL)].map(([k, v]) => [norm(k), v]));
const REUSE_N = new Map([...Object.entries(reuse)].map(([k, v]) => [norm(k), v]));

const want = [...new Set([...Object.values(keys.files).flat(), ...(keys.frags || [])])];
const figJa = (k) => k.replace(/^图/, '図');
const openJa = (k) => {
  const m = k.match(/^(.*?) · 翻开活页$/);
  if (!m) return null;
  const head = /^图/.test(m[1]) ? figJa(m[1]) : (reuse[m[1]] ?? MANUAL[m[1]] ?? REUSE_N.get(norm(m[1])) ?? m[1]);
  return `${head} ・ 活頁を開く`;
};

const out = [], miss = [];
for (const k of want) {
  let v;
  if (k in MANUAL) v = MANUAL[k];
  else {
    const o = openJa(k);
    if (o) v = o;
    else if (/^图[\d.\-–]+$/.test(k)) v = figJa(k);
    else if (k in reuse) v = reuse[k];
    else if (k.includes('${')) v = k;   // 抽取时切坏的模板碎片：保留原样（运行时查不到就走中文兜底）
    else v = MANUAL_N.get(norm(k)) ?? REUSE_N.get(norm(k));
  }
  if (v === undefined) { miss.push(k); v = k; }
  out.push([k, v]);
}
const obj = Object.fromEntries(out);
fs.writeFileSync(path.join(root, 'src', 'i18n', 'data', 'misc.js'),
  '// 自动生成：node tools/i18n_build_misc.mjs（人工译表在 i18n/manual/misc.js，其余复用 books-toc/ui 的译名）\nexport default ' + JSON.stringify(obj, null, 1) + ';\n', 'utf8');
console.log(`written ${Object.keys(obj).length} keys -> src/i18n/data/misc.js`);
if (miss.length) {
  console.log(`未覆盖 ${miss.length} 条（已兜底保留中文）：`);
  miss.slice(0, 30).forEach((k) => console.log('  ' + JSON.stringify(k.slice(0, 60))));
} else {
  console.log('misc 覆盖完整 ✔');
}
