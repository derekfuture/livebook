# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段（Helen 7:22）：山道，白色的云海在流
p = 'p1'
e(p, 0, 'we', 1, **NP); e(p, 1, 'here', 1); e(p, 2, 'we', 4, ground='mtn'); e(p, [3, 4], 'mtn', 4)
e(p, [5, 6], 'clouds', 6); e(p, 7, 'clouds', 8, **NP); e(p, 8, 'clouds', 8)
e(p, 9, 'place', 9); e(p, 10, 'place', 14, **NP); e(p, [11, 12, 13, 14], 'place', 14)
e(p, [15, 16], 'pine', 16); e(p, 17, '', 18, **NP); e(p, 18, 'rocks', 18); e(p, 19, 'scene', 25, **NP); e(p, [20, 21, 22], 'scene', 25); e(p, 23, '', 25, **NP); e(p, [24, 25], 'scene', 25)
E[p]['pins'] = {'pine': 'trees', 'rocks': 'rocks', 'clouds': 'clouds'}
E[p]['pick'] = ['pine', 'rocks', 'clouds']
# ── 第 2 段（Helen 9:18）：休息区
p = 'p2'
e(p, 0, 'we', 0, **NP); e(p, 1, 'we', 4, ground='rest'); e(p, [2, 3, 4], 'rest', 4); e(p, 5, '', 5, **NP)
e(p, 6, 'helenDo', 8, **NP); e(p, 7, '', 8, **NP); e(p, 8, 'helenDo', 8); e(p, 9, '', 9, **NP); e(p, 10, 'we', 13, **NP); e(p, 11, 'board', 13, play=10); e(p, [12, 13], 'board', 13)
e(p, 14, '', 18, **NP); e(p, [15, 16], 'fogbank', 18); e(p, 17, '', 18, **NP); e(p, 18, 'fogbank', 18)
e(p, [19, 20], 'tourists', 21); e(p, 21, 'rest', 21); e(p, 22, '', 26, **NP); e(p, 23, '', 26, **NP); e(p, [24, 25, 26], 'tourists', 26)
e(p, 27, 'helen', 27); e(p, 28, '', 29, **NP); e(p, 29, 'helen', 29, **NP); e(p, [30, 31], 'peterKin', 32); e(p, 32, 'peter', 32); e(p, 33, '', 34, **NP); e(p, 34, 'peter', 38, **NP); e(p, [35, 36], '', 36, **NP); e(p, [37, 38], '', 38, **NP)
e(p, 39, '', 39, **NP); e(p, 40, 'helen', 41, **NP); e(p, 41, 'helen', 42, play=39); e(p, 42, 'peter', 42)
E[p]['pins'] = {'peter': 'Peter', 'tourists': 'people', 'rest': 'rest area'}
E[p]['pick'] = ['peter', 'tourists', 'rest']
# ── 第 3 段（Helen 10:36）：光明顶，太阳穿过云照下来
p = 'p3'
e(p, [0, 1], 'sun', 1); e(p, 2, '', 3, **NP); e(p, 3, 'sunShine', 6, play=0); e(p, 4, 'sun', 6, ground='skyCloud'); e(p, [5, 6], 'skyCloud', 6)
e(p, 7, 'sight', 10); e(p, [8, 9, 10], 'sight', 10)
e(p, 11, 'helen', 13); e(p, 12, '', 13, **NP); e(p, 13, 'helen', 13); e(p, 14, 'we', 15, **NP); e(p, 15, 'top', 15); e(p, 16, 'we', 18, ground='top'); e(p, [17, 18], 'top', 18)
E[p]['pins'] = {'sun': 'sun', 'skyCloud': 'clouds'}          # 光明顶不挂名字小标签（标签会盖住山顶上人的脸）；点山顶照样弹出 Bright Peak
E[p]['pick'] = ['sun', 'skyCloud', 'top']
# ── 第 4 段（Peter 6:35）：同一条山道，大雾
p = 'p4'
e(p, 0, '', 0, **NP); e(p, 1, 'peter', 2, **NP); e(p, 2, 'weDo', 4, play=1); e(p, [3, 4], 'mtn', 4); e(p, 5, 'peter', 7, ground='family'); e(p, [6, 7], 'family', 7)
e(p, 8, 'peter', 13, **NP); e(p, [9, 10], '', 11, **NP); e(p, 11, 'peter', 13, **NP); e(p, [12, 13], '', 13, **NP)
e(p, 14, 'everything', 16); e(p, 15, 'everything', 16, **NP); e(p, 16, 'everything', 16)
e(p, 17, '', 17, **NP); e(p, 18, 'peter', 21); e(p, 19, '', 21, **NP); e(p, 20, 'peter', 21, **NP); e(p, 21, '', 21, **NP)
e(p, [22, 23], '', 26, **NP); e(p, [24, 25, 26], 'fogbank', 26)
e(p, [27, 28], 'steps', 28); e(p, [29, 30], '', 31, **NP); e(p, 31, 'wet', 31)
e(p, 32, '', 32, **NP); e(p, 33, 'we', 33); e(p, [34, 35], '', 36, **NP); e(p, 36, 'we', 37, play=32); e(p, 37, 'we', 37, play=32)
E[p]['pins'] = {'family': 'family', 'steps': 'ground', 'fogbank': 'fog', 'mtn': 'Mount Huangshan'}
E[p]['pick'] = ['family', 'steps', 'fogbank', 'mtn']
# ── 第 5 段（Peter 9:15）：同一个休息区
p = 'p5'
e(p, 0, 'peterDo', 2, **NP); e(p, 1, '', 2, **NP); e(p, 2, 'peterDo', 2)
e(p, [3, 4], 'shoes', 4); e(p, [5, 6], '', 7, **NP); e(p, 7, 'shoes', 7); e(p, 8, '', 9, **NP); e(p, 9, 'shoes', 9); e(p, 10, '', 10, **NP)
e(p, [11, 12], '', 15, **NP); e(p, [13, 14, 15], 'tourists', 15); e(p, 16, 'tourists', 19, ground='rest'); e(p, [17, 18, 19], 'rest', 19)
e(p, 20, '', 20, **NP); e(p, 21, 'tourists', 21); e(p, 22, '', 23, **NP); e(p, 23, 'tourists', 24, **NP); e(p, 24, 'tourists', 26); e(p, [25, 26], '', 26, **NP)
e(p, 27, '', 27, **NP); e(p, 28, 'tourists', 31, **NP); e(p, 29, 'tourists', 29, play=27); e(p, 30, '', 31, **NP); e(p, 31, 'tourists', 31, play=27)
e(p, [32, 33], 'helenKin', 34); e(p, 34, 'helen', 34); e(p, [35, 36], '', 39, **NP); e(p, [37, 38, 39], 'helen', 39)
E[p]['pins'] = {'shoes': 'shoes', 'tourists': 'tourists', 'helen': 'Helen', 'rest': 'rest area'}
E[p]['pick'] = ['shoes', 'helen', 'tourists', 'rest']
# ── 第 6 段（Peter 10:40）：光明顶，阳光里
p = 'p6'
e(p, 0, 'we', 1, **NP); e(p, 1, 'top', 1); e(p, 2, 'we', 4, ground='top'); e(p, [3, 4], 'top', 4)
e(p, [5, 6], 'mtn', 6); e(p, 7, '', 8, **NP); e(p, 8, 'mtn', 11); e(p, 9, 'mtn', 11, ground='sunShine'); e(p, [10, 11], 'sunShine', 11)
e(p, 12, 'peter', 15, **NP); e(p, 13, 'peter', 13); e(p, 14, '', 15, **NP); e(p, 15, 'peter', 15)
e(p, 16, '', 16, **NP); e(p, 17, '', 19, **NP); e(p, 18, 'peter', 19, **NP); e(p, 19, 'peter', 19); e(p, [20, 21], '', 24, **NP); e(p, 22, 'peter', 24, ground='top'); e(p, [23, 24], 'top', 24)
E[p]['pins'] = {'mtn': 'Mount Huangshan'}          # 同 p3：光明顶不挂标签
E[p]['pick'] = ['top', 'mtn']
# 说明：helenDo、peterDo、peterKin、helenKin、weDo 和 helen、peter、we 指的是同一个人（同一批物体），只是点画面时引擎按“第一个名词或代词”取词：
# 名字、I、we 留在 helen、peter、we 上，爬山、brother、my sister 这类词挂在别名上，点人时弹出的才是他的名字或 I、we。
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([17], 'and 连接 trees 和 rocks。'), ([23], 'of ……的：a part of a painting 画里的一部分。')],
    'p2': [([5], 'now 现在：常和现在进行时一起用。'), ([7], '系动词。'), ([9], 'but 转折：费劲，但是进展不错。'), ([14], 'Although 虽然：画面里雾从平台边涌上来（天不好），游客照样有说有笑（兴致高）。'), ([17], '系动词。'), ([22], '系动词。'), ([23], 'still 仍然：天不好，人还是……'),
           ([28], 'don’t：助动词，否定放在 think 前面。'), ([33], 'is：助动词，和 enjoying 一起构成现在进行时。'), ([35, 36], 'the experience 这次经历：说的是这一趟爬山，看词卡。'), ([37, 38], 'very much 非常。'), ([39], 'so 所以：他不开心，所以我给他打气。')],
    'p3': [([2], 'is：助动词，和 shining 一起构成现在进行时。'), ([12], 'so 这么、非常：修饰 glad。')],
    'p4': [([0], 'Today 今天：5 月 1 日。'), ([9, 10], 'not really 并不怎么。'), ([12, 13], 'the experience 这次经历：说的是这一趟爬山，看词卡。'), ([17], 'and 把两个分句连起来。'), ([19], 'can’t 不能：情态动词。'), ([21], 'much 许多：can’t see much 看不到多少东西。'),
           ([22, 23], 'because of 因为：后面的 the heavy fog 就是原因（点 fog 看雾）。'), ([29], '系动词。'), ([30], 'very 很。'), ([32], 'so 所以：地太湿，所以只好慢慢爬。'), ([34, 35], 'have to 不得不。')],
    'p5': [([1], '系动词。'), ([5], '系动词。'), ([6], 'all 完全、全都。'), ([8], 'and 连接 wet 和 dirty。'), ([10], 'too 也。'), ([11, 12], 'There are 有：后面的 many other tourists 才是主语。'), ([20], 'but 转折。'), ([22], 'don’t：助动词。'), ([25, 26], 'not … at all 一点也不。'),
           ([27], 'Instead 相反：不是累，而是又说又笑。'), ([30], 'and 连接 talking 和 laughing。'), ([35], '系动词。'), ([36], 'also 也：游客兴致高，Helen 也是。')],
    'p6': [([7], '系动词。'), ([14], 'and 连接 tired 和 hungry。'), ([16], 'but 转折：又累又饿，但是……'), ([17], 'it 形式主语：真正的主语是 to be at the top。'), ([20, 21], 'to be at the top 在山顶：真正的主语。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（改成选择）、1c（表格改成选词填空，空和课本一样）、1d（疑问词配对，问句照课本；再把问题和课文里的答案配对）；2a、2b 不放（不是这篇课文的题、开放写作）
EX = {'ideas': [], 'tf': [],
      'notes': ['Helen · 7:22 · The clouds look amazing.', 'Helen · 9:18 · Making good progress at the rest area', 'Helen · 10:36 · The sun is shining through the clouds.',
                'Peter · 6:35 · Everything looks grey in the heavy fog.', 'Peter · 9:15 · Tired, with wet and dirty shoes', 'Peter · 10:40 · It feels good to be at the top.'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the posts by Helen and Peter. Are they visiting the same place? Do they feel the same about it?', 'zh': '读 Helen 和 Peter 的帖子：他们去的是同一个地方吗？对它的感受一样吗？',
         'items': [['Are they visiting the same place? ___', 'Yes, they are.', 'p4'], ['Do they feel the same about it? ___', 'No, they don’t.', 'p4']], 'extra': ['No, they aren’t.', 'Yes, they do.']},
        {'type': 'cloze', 'no': '1c', 'q': 'Complete the table with the information from the text. (Time and place · Helen)', 'zh': '用课文里的信息完成表格：时间和地点、Helen 的描述和感受（☺ 高兴 ☹ 不高兴）。',
         'items': [['6:35–7:22 · Place: ___', 'Mount Huangshan', 'p1'], ['Helen: The mountain feels like ___.', 'a magical place', 'p1'], ['Helen: The trees and rocks look like a part of ___.', 'a painting', 'p1'],
                   ['Time: ___ · Rest area', '9:15–9:18', 'p2'], ['Helen: Climbing is ___.', 'hard', 'p2'], ['Helen: Her family is making ___.', 'good progress', 'p2'], ['Helen: She wants to ___ Peter.', 'encourage', 'p2'], ['Rest area · Helen’s feeling: ___', '☺', 'p2'],
                   ['10:36–10:40 · Place: ___', 'Bright Peak', 'p3'], ['Helen: The sun ___ through the clouds.', 'is shining', 'p3'], ['Helen: It is a ___ sight.', 'lovely', 'p3'], ['10:36–10:40 · Helen’s feeling: ___', '☺', 'p3']],
         'extra': ['☹']},
        {'type': 'cloze', 'no': '1c', 'q': 'Complete the table with the information from the text. (Peter)', 'zh': '用课文里的信息完成表格：Peter 的描述和感受（☺ 高兴 ☹ 不高兴）。',
         'items': [['Peter: Everything looks ___.', 'grey', 'p4'], ['Peter: He can’t ___ because of the heavy fog.', 'see much', 'p4'], ['Peter: He can’t see much because of ___.', 'the heavy fog', 'p4'], ['Peter: His family has to ___.', 'climb slowly', 'p4'],
                   ['Peter: Climbing is ___.', 'tiring', 'p5'], ['Peter: His shoes are ___.', 'all wet and dirty', 'p5'], ['Peter: The ___ and Helen are all in high spirits.', 'tourists', 'p5'], ['Peter: The tourists and Helen are all in ___.', 'high spirits', 'p5'], ['Rest area · Peter’s feeling: ___', '☹', 'p5'],
                   ['Peter: The mountain is ___ in the sunlight.', 'beautiful', 'p6'], ['Peter: The mountain is beautiful in ___.', 'the sunlight', 'p6'], ['Peter: He is ___, but he feels good.', 'tired and hungry', 'p6'], ['Peter: He is tired and hungry, but he feels ___.', 'good', 'p6'], ['10:36–10:40 · Peter’s feeling: ___', '☺', 'p6']],
         'extra': []},
        {'type': 'match', 'no': '1d', 'q': 'Read the posts again. Complete the questions with the question words in the box.', 'zh': '再读一遍：把疑问词拖到问题的空里（Why、Who、How、Where、What）。',
         'pairs': [['___ did Helen and Peter see the tourists?', 'Where'], ['___ does Helen think about the trees and rocks?', 'What'], ['___ enjoys the experience more at the start?', 'Who'], ['___ do you think so?', 'Why'], ['___ does Peter feel at the end?', 'How']]},
        {'type': 'match', 'no': '1d', 'q': 'Then answer the questions.', 'zh': '再把问题和课文里的答案配起来（“Why do you think so?”要自己说理由，不放）。',
         'pairs': [['Where did Helen and Peter see the tourists?', 'At the rest area.'], ['What does Helen think about the trees and rocks?', 'They look like a part of a painting.'], ['Who enjoys the experience more at the start?', 'Helen.'], ['How does Peter feel at the end?', 'He is tired and hungry, but he feels good.']]}],
      'no': {}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
