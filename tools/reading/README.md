# 英语阅读活页的工具

标准见仓库根目录 `DESIGN-英语.md`。这里是做一课用到的工具和每课的源文件。

## 每课的源文件：`lessons/<id>/`

| 文件 | 内容 | 谁写 |
|---|---|---|
| `meta.json` | id、标题、书页、标题框（PDF 点坐标）、朗读音频目录 | 人 |
| `spec.json` | 课本 PDF、每段在 PDF 里的文字块、数字的读法 | 人 |
| `words.json` | 每段每个词：文字、书页上的框、朗读里的起止时间 | `words.py` |
| `paras_def.py` | 句子、意群、拆句（anat）、飘出的短语（routes） | 设计这一课的模型 |
| `wordcards.json` | 词卡五行：`posL ipa mean ch wb se lk grp head` | 设计这一课的模型 |
| `cards.json` | 旧版词卡数据（没有手写五行的词还在用） | — |
| `entmap.json` | 每个词 → `{ent, focus, play, viz}`，`pins`，`pick` | 设计这一课的模型 |
| `scenes.js` | 这一课的场景：每段的节拍挂在词序号上，`LESSON_ENTS`、`LESSON_VIZ` | 设计这一课的模型 |
| `exercise.json` | 读后练习（课本上的题） | 设计这一课的模型 |
| `wordaud.json` | 单词、短语发音在音频里的位置 | `wordtts.py` |

`scenes.js` 和各个 json 就是源文件，直接改它们，再重新组装。

## 步骤

```
UV="uv run --offline --python 3.12 --with mlx-audio --with mlx-whisper --with misaki[en] --with pymupdf"
$UV python tools/reading/words.py tools/reading/lessons/<id> --tts --align   # 取词、合成朗读、对齐时间（要先写好 spec.json）
$UV python tools/reading/wordtts.py tools/reading/lessons/<id>               # 单词、短语的单独发音（要先写好 paras_def.py 的 note）
python3 tools/reading/make_lesson.py tools/reading/lessons/<id>           # 组装 src/lessons/<id>.js，登记到书页
node --check src/lessons/<id>.js
```

引擎是 `src/lessons/u7stage.js`（肖邦那课），`make_lesson.py` 拿它当模板，换进这一课的数据和场景。改引擎就改它，再把所有阅读课重新组装一遍。

## 检查（开发服务器在 5223，`LB_PORT` 可改）

```
node tools/reading/check/clicks.mjs <id> <段> <输出目录> <词序号,…>   # 像学生一样点词，按时截图
node tools/reading/check/pick.mjs <id> <段> <输出目录> <x:y,…>        # 点画面坐标，打印弹出的词
LB_PORT=5223 node tools/qa.mjs <id> --flow                           # 流程测试
```

朗读音频在 `public/audio/.../local/`，不进仓库。
