// 网站构建只读取书目与封面。书图目录可能是指向其他 worktree 的链接。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { coverSizes, checkCovers } from './release-books.mjs';

// 微信群二维码的文件名（失效日期.png），取最晚的一张；没有就是空，首页便条只留个人微信
export function groupQr(base = 'public/group') {
  return fs.existsSync(base) ? fs.readdirSync(base).filter(f => /^\d{4}-\d\d-\d\d\.png$/.test(f)).sort().pop() || '' : '';
}

// 本地适配：本机 Node 22 的 fs.cpSync(recursive, dereference) 在沙箱下以退出码 127 异常终止，
// 改用等价的手动递归复制（含符号链接解引用），行为与原调用一致。
function copyDir(src, dest) {
  if (fs.statSync(src).isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    return;
  }
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isSymbolicLink()) {
      const real = fs.realpathSync(from);
      if (fs.statSync(real).isDirectory()) copyDir(real, to);
      else fs.copyFileSync(real, to);
    } else if (entry.isDirectory()) {
      copyDir(from, to);
    } else {
      fs.copyFileSync(from, to);
    }
  }
}

export function websitePublic(builtAt) {
  let config;
  return {
    name: 'livebook-website-public',
    apply: 'build',
    // 公开源码构建常常只有目录。避免在书桌加载时逐册请求不存在的中图和高清图。
    config({ root = process.cwd(), publicDir = 'public' }) {
      const base = path.resolve(root, publicDir);
      const covers = fs.readdirSync(path.join(base, 'books')).flatMap(id =>
        coverSizes.map(size => id + '/' + size).filter(key =>
          fs.existsSync(path.join(base, 'books', key, '000.jpg'))));
      return { define: { __DESK_FILES__: JSON.stringify({
        covers, group: fs.existsSync(path.join(base, 'brand', 'wechat-qr.png')),
      }) } };
    },
    configResolved(resolved) { config = resolved; },
    writeBundle({ dir }) {
      const pub = config.publicDir;
      for (const name of fs.readdirSync(pub)) {
        if (name === 'mock' || name === 'books') continue;
        copyDir(path.join(pub, name), path.join(dir, name));
      }
      for (const id of fs.readdirSync(path.join(pub, 'books'))) {
        for (const rel of ['book.json', ...coverSizes.map(size => size + '/000.jpg')]) {
          const src = path.join(pub, 'books', id, rel);
          if (!fs.existsSync(src)) continue;
          const dest = path.join(dir, 'books', id, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(src, dest);
        }
      }
      // 各学科工作目录不一定有别科的封面，自测打包不能因此失败；发布时 tools/deploy.sh 会在打包前后各查一次，缺了就停。
      try { checkCovers(dir); } catch (e) { console.warn(`提醒（只影响发布）：${e.message}`); }
      // 本地适配：源码通过接口逐文件拉取，不含 .git 元数据；此时记为 local-source，不伪造提交号
      let commit = 'local-source';
      try {
        commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: config.root, encoding: 'utf8' }).trim();
      } catch (e) {
        console.warn('无 git 元数据，release.json 的 commit 记为 local-source');
      }
      fs.writeFileSync(path.join(dir, 'release.json'), JSON.stringify({ commit, builtAt }) + '\n');
    },
  };
}
