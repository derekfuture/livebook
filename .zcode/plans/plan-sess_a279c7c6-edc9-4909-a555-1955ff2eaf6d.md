# 英文本地化 · 十期计划

## Context

系统已有中/双(中日对照)/日 三种语言（`src/i18n/i18n.js`，字典=中文→日文）。日文翻译已按 10 期全部完成（28,732 键 / 43 批次）。现在要加入英文，内容与中日文完全相同，分 10 期交付，每期完成一部分。用户已确认：新增第 4 个按钮「英」= **纯英文模式**（未翻译部分回退中文）。

## 第 0 期：系统扩展（先做）

1. **`src/i18n/i18n.js`**：`LANGS` 加 `'en'`；新增英文链 `exactEn/valuesEn/fragsEn/cacheEn` 与 `registerDictEn()`、`ten()`（镜像 `tja`：精确匹配 → 幂等集合 → 碎片替换）；`T/tHTML/tNode/tTag` 按 lang 路由（en → `ten()`，纯英文无双行结构；bi/ja 行为不变）。注意保留第 8 期修过的幂等坑（`valuesEn` 对应 `values`）。
2. **`index.html`**：`#lang-seg` 加 `<button data-lang="en">英</button>`，更新 aria-label。
3. **`src/main.js`**：import `UI_EN` + `DATA_EN`（`./i18n/data-en/all.js`），分别注册到英文链（ui-en 最后注册优先）。
4. **`src/i18n/ui-en.js`**：照 `ui-ja.js`（78 行）全部条目写英文骨架，含碎片衔接（`'第 '`→`'Page '`、`' 页'`→`''`，使 `Page 12–13` 拼接正确）。
5. **工具参数化**（默认行为不变）：
   - `tools/i18n_aggregate.mjs`：加可选参数 `en` → 汇总 `src/i18n/data-en/` 为该目录 `all.js`。
   - `tools/i18n_check.mjs`：加可选第二参数 `en` → 读 `data-en`。用法 `node tools/i18n_check.mjs <批次> en`。
6. **`i18n/TRANSLATE-GUIDE-EN.md`**：格式硬规则同日文版（键一字不差、双引号+JSON 转义、标签保真、frags 可拼接、`i18n_check.mjs <批次> en` 缺0问题0）；英文规则（全角标点→半角、课本第N页→textbook pp.N、图1.4-2→Fig. 1.4-2、说明句祈使/短句）；物理/化学/数学/地理英文术语表。
7. **`i18n/PHASES-EN.md`**：十期计划表 + 代理任务模板（镜像 PHASES.md，路径改 data-en、校验加 en 参数）。
8. `ui`、`data` 两个小批次（29 键）随系统一起译掉；`i18n_aggregate.mjs en` + `i18n_check` + `npm run build` 验证后提交（`feat(i18n): 英文系统上线`）。

## 第 1–10 期：翻译执行（批次组与日文版完全相同）

| 期 | 批次 | 键数 |
|---|---|---|
| 1 | misc、books-toc、kit-small | 4,129 |
| 2 | kit-mid、kit-big、book-shuxue-7s/7x/8s/8x/9s | 2,284 |
| 3 | book-wuli-8s、book-wuli-8x | 2,052 |
| 4 | book-wuli-9-a、book-wuli-9-b | 1,720 |
| 5 | book-wuli-hs1、hs2、hs3 | 2,679 |
| 6 | book-wuli-hsx1-a/-b、hsx2、hsx3 | 2,765 |
| 7 | book-huaxue-9s-a-a、9s-a-b、9s-b-a | 2,564 |
| 8 | book-huaxue-9s-b-b、9x-a、9x-b | 2,882 |
| 9 | book-huaxue-hs1-a/-b、hs2-a/-b | 3,867 |
| 10 | book-huaxue-hsx1/-hsx2/-hsx3、book-dili-7s/8s/8x/bx1/bx2/xb1/xb2 | 4,073 |

英文不需要日文版的 REUSE 借用机制：每批独立译全（共享碎片重复翻译无害，exact map 覆盖同值）。books-toc 的书名/图号由代理直接按 GUIDE-EN 规则译（图→Fig.、书名英文），不走 `i18n_build_books_toc.mjs`；misc 同理直接手译，不走 `i18n_build_misc.mjs`。

**每期执行流程**：
1. 并发派 2–3 个翻译代理（避免超限），每个代理一个批次：读 `i18n/TRANSLATE-GUIDE-EN.md` → 译 `i18n/keys/<批次>.json` → 写 `src/i18n/data-en/<批次>.js`（export default 字典，键一字不差一条不多不少）→ 自跑 `node tools/i18n_check.mjs <批次> en` 清到缺 0 问题 0。代理可只读参考键表 `files` 里列的源文件。
2. 全批落地后：`node tools/i18n_aggregate.mjs en` → `node tools/i18n_check.mjs en`（全量）→ `npm run build`。
3. 更新 `PHASES-EN.md` 状态列 ✅ + 底部完成记录，提交 `feat(i18n): 完成第N期英文翻译…`（对齐现有 git 风格）。

## 验证

- 每批：`node tools/i18n_check.mjs <批次> en` 缺=0、问题=0（标签数、`${}` 混入、空译文都会被查）。
- 每期：`npm run build` 通过。
- 第 0 期后浏览器冒烟：切「英」看首页/书桌/目录英文、bi/ja 回归不变；之后抽样打开已译册的活页（如八下浮力、九上二氧化碳）确认 en 模式整页英文、碎片拼接正确（如 "Page 23"、预测题干）。
