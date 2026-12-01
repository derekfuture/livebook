// 把 src/i18n/data/ 下的翻译批次汇成一个入口文件（i18n.js 只 import 这一个）。
// 静态 import（离线单文件版也要能打包）。
// 用法：node tools/i18n_aggregate.mjs [lang]   lang 缺省 = 日文链 data/；en = 英文链 data-en/
import fs from 'node:fs';
import path from 'node:path';

const lang = process.argv[2] === 'en' ? 'en' : 'ja';
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), lang === 'en' ? '../src/i18n/data-en' : '../src/i18n/data');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'all.js').sort();
const lines = ['// 自动生成：node tools/i18n_aggregate.mjs（手工改动会被覆盖；改对应的批次文件）'];
files.forEach((f, i) => lines.push(`import _${i} from './${f}';`));
lines.push('export default {');
files.forEach((f, i) => lines.push(`  ${JSON.stringify(f.replace(/\.js$/, ''))}: _${i},`));
lines.push('};');
fs.writeFileSync(path.join(dir, 'all.js'), lines.join('\n') + '\n');
console.log(`all.js: ${files.length} 批次`);
