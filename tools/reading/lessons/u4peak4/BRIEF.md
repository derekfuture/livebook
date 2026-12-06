# 做一课：八下 Unit 4 “Reaching New Heights”（珠峰），课 id `u4peak4`

你在一套做好的阅读引擎上做一课。引擎已经管好：书页、朗读和每个词的时间、段落卡、点词停住和高亮、词卡、再演一遍、点画面找回词、名字小标签、控制卡、读后练习、雾灰画风、换段。**你的活是世界：每段从书里长出什么，怎么把课文的语言演出来。**

## 先读

1. `DESIGN-英语.md`，它开头引用 `.claude/skills/english-reading/SKILL.md`，两份都读完。最要紧的是 skill 第 0 节：让世界本身呈现出语言的结构；画面像一出舞台剧。
2. `tools/reading/README.md`：引擎接口、scenes.js 必须定义的名字、数据格式、组装和检查命令。
3. **标杆**（作者认可的两课），先看成品，再看代码怎么搭：
   - 成品截图：`u4peak4/参照/` 里肖邦第 5 段、奥运第 3 段各三张。
   - 肖邦第 5 段的场景代码：`/Users/scout911/.claude/jobs/20d8f2f2/tmp/rt/stage/scenes7.js`，看第 5 段相关部分（庄园阳台和村子、looked down on 往下看、caused 托起来、人物进出场、换段）。
   - 奥运第 3 段的场景代码：`tools/reading/lessons/u8games/scenes.js` 里第 3 段（跑道铺满台面、博尔特冲线、射击场推到前面、2004→2008、换段 sceneTo/KEEP、LESSON_ENTS、LESSON_VIZ）。
   - 引擎 `src/lessons/u7stage.js` 只按需查函数，不通读。
   - 标杆只学分寸和手艺，不搬它们的东西。

## 这一课

人教版八下（书 id `yingyu-8x`），PDF 索引 44–45 页。五段：珠峰的险；1960 年前北坡是“死亡之路”；1960 年中国队过第二台阶、登顶；1975 年“中国梯”、2020 年测高 8,848.86 米；人为什么还要登山（马洛里 “because it's there”）。真人真事，画面涉及的事实要查证。

`u4peak4/` 里已经备好语言数据：meta、spec、words（朗读已合成）、wordaud、paras_def、wordcards、cards、exercise，直接用，有错再改。你要写的是 scenes.js 和 entmap.json。

**这一课要做好的**：珠峰是课文的主角，要有珠峰的感觉、有分量；人在山上做的事（登顶、人梯、架梯）要看得清；课文里的高度、最高、先后，由世界本身呈现出来，不加图示线框。

不要打开 `tools/reading/lessons/u4peak/`、`u4peak3/` 和对应的 `src/lessons/` 文件，那是以前没做好的版本。

## 流程

1. 先交一页方案 `u4peak4/方案.md`：这篇的语言结构怎么让世界呈现出来、台上是什么地方、每段主角和怎么演、换段、拿不准的。写完停下回复我。
2. 我回复后搭：组装 `python3 tools/reading/make_lesson.py tools/reading/lessons/u4peak4`。每段在几个时刻截图（截图脚本 `/Users/scout911/.claude/jobs/20d8f2f2/tmp/night/shot.mjs`，`MOODS=day node shot.mjs u4peak4 yingyu-8x <段> <秒> <输出目录>`），拿去和标杆截图比，看了再改；先改大的（台上是不是一个地方、主角、人看不看得清），不在细节上反复。
3. 跑 allwords、pickall、`LB_PORT=5223 node tools/qa.mjs u4peak4 --flow`，每段交一张最能代表的截图，简短总结。

## 限制

- 只写 `tools/reading/lessons/u4peak4/` 和 make_lesson 生成的 `src/lessons/u4peak4.js`、books.json 里它那一条。
- 不改引擎、DESIGN、skill、README、别的课；不提交 git；开发服务器已开在 5223，不要再开。
