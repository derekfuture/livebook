# 英语阅读活页的工具

标准见仓库根目录 `DESIGN-英语.md`。这里是做一课用到的工具、每课的源文件，以及场景代码和引擎之间的约定。

## 每课的源文件：`lessons/<id>/`

| 文件 | 内容 | 谁写 |
|---|---|---|
| `meta.json` | id、所在书、标题、书页（PDF 0 起索引）、标题框（PDF 点坐标）、朗读音频目录 | 人 |
| `spec.json` | 课本 PDF、每段在 PDF 里的文字块 `[页, 块]` 或 `[页, 块, 起行, 止行]`、数字的读法 `say` | 人 |
| `words.json` | 每段每个词：文字、书页上的框、朗读里的起止时间 | `words.py` |
| `paras_def.py` | 句子、意群、拆句、飘出的短语等（字段见下） | 设计这一课的模型 |
| `wordcards.json` | 每个词一条：`w pos` + 五行 `posL ipa mean ch? wb? se lk`，名字加 `grp head` | 设计这一课的模型 |
| `cards.json` | 旧格式词卡，每个 note key 一条，引擎还要 | 设计这一课的模型 |
| `entmap.json` | 每个词 → `{ent, focus, play?, viz?}`；`pins`；`pick` | 设计这一课的模型 |
| `scenes.js` | 这一课的场景代码（约定见下） | 设计这一课的模型 |
| `exercise.json` | 读后练习：`ideas`（段意配对）、`tf`（判断）、`ex`（抽屉上的字） | 设计这一课的模型 |
| `wordaud.json` | 单词、短语发音在音频里的位置 | `wordtts.py` |

`scenes.js` 和各个 json 就是源文件，直接改它们，再重新组装。只算正文：标题、署名、日期不进 `spec.json`，不朗读，也不能点。

## 步骤（用 bash 运行；zsh 里方括号要加引号）

```
uv run --offline --python 3.12 --with mlx-audio --with mlx-whisper --with 'misaki[en]' --with pymupdf python tools/reading/words.py tools/reading/lessons/<id> --tts --align
uv run --offline --python 3.12 --with mlx-audio --with mlx-whisper --with 'misaki[en]' --with pymupdf python tools/reading/wordtts.py tools/reading/lessons/<id>
python3 tools/reading/make_lesson.py tools/reading/lessons/<id>
node --check src/lessons/<id>.js
```

1. `words.py`：取词、合成朗读、对齐时间。要先写好 `spec.json`。
2. `wordtts.py`：单词、短语的单独发音。要先写好 `paras_def.py` 的 note。
3. `make_lesson.py`：组装 `src/lessons/<id>.js`，登记到书页。

新书要先登记：`tools/pdf_paths.py`、`tools/render_pages.py`、`src/content/{books.json,editions.js,index.js}`、`src/features.js`，可以照 yingyu-7s 抄。登记完跑 `python3 tools/render_pages.py <书 id>` 渲染书页图片，**然后重启开发服务器**。服务器开着时才放进去的图片它不认，书会一直停在“正在翻开书本…”，而且不报错。

## 检查（开发服务器在 5223，`LB_PORT` 可改；书从 books.json 自动找）

```
node tools/reading/check/clicks.mjs <id> <段> <输出目录> <词序号,…>   # 读完一段后，像学生一样点词，按时截图
node tools/reading/check/pick.mjs <id> <段> <输出目录> <x:y,…>        # 读到 RACE 秒停下，点画面坐标，打印弹出的词
LB_PORT=5223 node tools/qa.mjs <id> --flow                           # 流程测试
```

默认是连续读，`RACE` 超过这一段朗读的长度，就已经进到下一段了。

## 场景代码和引擎的约定

引擎是 `src/lessons/u7stage.js`。`make_lesson.py` 拿它当模板，把这一课的数据和 `scenes.js` 换进去。改引擎就改它，再把所有阅读课重新组装一遍。段数不限。

**`scenes.js` 必须定义的名字**：`SX CAM camBack camHome frKey buildMore ensurePaper sxReset KEEP sceneTo look PX sxUpdate auto2 LESSON_VIZ LESSON_ENTS`。
- 自己的函数加一个本课前缀（比如 `bd`），不要和引擎顶层的名字重复。
- `sceneTo` 要清掉的引擎状态照参考课抄。
- `PX[段].beats` 里的节拍挂在词序号上（`at` 是第几个词开始读的时候）。
- `PX[段].tableau` 的个数等于这一段的句子数。

**东西和颜色槽**
- `LESSON_ENTS()` 返回 `{ent 名: [Object3D…]}`，点词点画面都靠它。
- 颜色槽 `ACT.chopin / bal / folk` 的名字是历史遗留：点到某个槽里的词，这个槽里所有的材质都会描边。每个槽只放这一段的主角，别把大背景放进去。
- `piece(g, x, z)` 每帧会重设缩放，要改大小写 `P.s`。贴地的大块会被当成地面，换段时旧地面等新地面铺满再收。
- 画风给每个物体配的描边壳不在物体自己的组里：藏一个组时，它的描边壳不会跟着藏。
- 引擎有身体 `body()`、手臂反解 `reach()`，没有姿势库。姿势混合可以参考 `lessons/u7birthday/scenes.js` 的 `bdPose`。

**`paras_def.py` 的字段**（参考 `lessons/u8games/paras_def.py`）
- `sent`：每句的词序号范围。
- `chunks`：意群，跟读高亮用。
- `refs`：颜色槽 → 提到它的词。
- `note`：key → `[原文, 音标, 词性缩写, 中文]`；`noteOf`：每个词 → note key。
- `anat`：拆句节点。`kind` 取 `trunk`（主干）、`mod`（修饰，`head` 指它挂在哪个词下）或 `next`（插入、补充的半句）；`q` 写它回答的问题，`g` 写中文，`gl` 写语法名，`ps` 写词序号。
- `marks`、`actors`。
- `routes`：朗读时飘出的短语，每段三到五个。

**词卡（`wordcards.json`）**
- 每个词都要有 `w` 和 `pos`：颜色和“再演一遍”的默认值看 `pos`。
- 五行字段：`posL ipa mean ch wb se lk`。
- `lk = [[词序号, 'english · 中文', 显示文字?]]`。有 `mean` 时，句子条里每个词下面写的是那个词自己的 `se`。第三项“显示文字”要和原文去掉标点、引号后完全一样，才连成一组。

**`entmap.json`**
- `focus`：停在第几个词读完后 0.9 秒，最多停到下一句开头前。点名词时画面会往后多走约一秒。
- `play`：再演一遍从第几个词开始。动词只要有 `ent`，默认从它自己开始；没有可见过程的动词写 `play: false`。
- `viz`：本课 `LESSON_VIZ(name)` 实现的关系效果。
- `pins`：`{ent: '名字'}`，只写名字。点画面时用它找回词；暂停且没选词时，前 4 个会作为名字小标签浮在东西头上，所以前 4 个放一直在场的主角。
- `pick`：画面里能点的东西。

**读后练习**：目前只支持段意配对和判断题，工具栏上写死“1c / 1d”。课本题是问答或表格时，改写成判断题，不编新内容。

朗读音频在 `public/audio/.../local/`，不进仓库。
