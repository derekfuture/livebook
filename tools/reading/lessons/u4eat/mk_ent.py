# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段：快餐店的一角
p = 'p1'
e(p, [0, 1, 2, 3, 4, 5], '', 3, **NP); e(p, [6, 7], 'boyB', 7); e(p, 8, '', 9, **NP); e(p, 9, '', 9, **NP)
e(p, 10, '', 11, **NP); e(p, 11, 'tray', 13); e(p, 12, 'boy', 13); e(p, 13, 'boyEat', 13, play=13); e(p, 14, '', 17, **NP); e(p, 15, '', 17, **NP); e(p, 16, 'boy', 17); e(p, 17, 'boyEat', 17, play=13); e(p, [18, 19], '', 19, **NP)
E[p]['pins'] = {'boy': 'we'}
E[p]['pick'] = ['boy']
# ── 第 2 段：快餐店 → 家里的厨房
p = 'p2'
e(p, [0, 1], '', 1, **NP); e(p, [2, 3], 'people', 3); e(p, 4, 'people', 6, play=2); e(p, [5, 6], 'fastfood', 6); e(p, [7, 8], 'cal', 8)
e(p, 9, 'fastfood', 9); e(p, 10, '', 11, **NP); e(p, 11, 'easy', 11); e(p, 12, '', 13, **NP); e(p, 13, 'boyEat', 13, play=13)
e(p, 14, '', 14, **NP); e(p, 15, 'fastfood', 15); e(p, 16, '', 16, **NP); e(p, 17, 'tray', 17, **NP); e(p, [18, 19], 'heaps', 23); e(p, 20, 'salt', 20); e(p, 21, 'fat', 21); e(p, 22, '', 23, **NP); e(p, 23, 'sugar', 23)
e(p, 24, 'heaps', 24); e(p, 25, 'boy', 29, play=24); e(p, 26, 'boy', 26); e(p, [27, 28], 'boy', 29, play=27); e(p, 29, 'boy', 29)
e(p, 30, '', 32, **NP); e(p, [31, 32], 'pizzaBurgers', 36); e(p, 33, 'pizzaBurgers', 36, **NP); e(p, 34, 'pizzaC', 34); e(p, 35, '', 36, **NP); e(p, 36, 'burgers', 36); e(p, [37, 38], 'cal', 38)
e(p, 39, '', 41, **NP); e(p, 40, '', 42, **NP); e(p, [41, 42], '', 42, **NP); e(p, 43, '', 43, **NP)
e(p, 44, '', 46, **NP); e(p, 45, 'boy', 46); e(p, 46, 'cook', 46, play=44); e(p, [47, 48], '', 49, **NP); e(p, 49, 'wok', 49); e(p, 50, '', 50, **NP)
e(p, 51, 'boy', 53); e(p, 52, '', 53, **NP); e(p, 53, 'dishes', 56, play=51); e(p, [54, 55, 56], 'dishes', 56)
E[p]['pins'] = {'boy': 'us', 'people': 'people', 'fastfood': 'food', 'pizzaC': 'pizza', 'burgers': 'hamburgers', 'salt': 'salt', 'fat': 'fat', 'sugar': 'sugar', 'dishes': 'meals'}
E[p]['pick'] = ['salt', 'fat', 'sugar', 'pizzaC', 'burgers', 'fastfood', 'dishes', 'boy', 'people']
# ── 第 3 段：早上的家 → 上午的教室
p = 'p3'
e(p, 0, '', 2, **NP); e(p, [1, 2], 'meals3', 2); e(p, [3, 4], '', 4, **NP); e(p, [5, 6], '', 6, **NP)
e(p, 7, '', 9, **NP); e(p, [8, 9], 'boy', 9); e(p, 10, '', 12, **NP); e(p, 11, 'bfast', 12, **NP); e(p, 12, 'bfast', 12)
e(p, 13, '', 17, **NP); e(p, 14, 'boy', 14); e(p, 15, '', 17, **NP); e(p, 16, 'boy', 17, **NP); e(p, 17, 'boy', 17); e(p, [18, 19], '', 20, **NP); e(p, 20, 'win', 20)
e(p, 21, '', 21, **NP); e(p, 22, 'boy', 22); e(p, [23, 24], '', 25, **NP); e(p, 25, 'busy', 25); e(p, 26, '', 28, **NP); e(p, 27, 'bfast', 28, **NP); e(p, 28, 'bfast', 28)
e(p, 29, '', 29, **NP); e(p, 30, 'dadFood', 30); e(p, 31, 'dadEat', 33, play=29); e(p, [32, 33], 'dad', 33)
e(p, 34, '', 38, **NP); e(p, 35, '', 38, **NP); e(p, 36, '', 38, **NP); e(p, 37, 'bfast', 38, **NP); e(p, 38, 'bfast', 38)
e(p, [39, 40, 41, 42], '', 44, **NP); e(p, 43, 'boy', 44, play=43); e(p, 44, 'boy', 44)
e(p, [45, 46, 47, 48, 49], '', 50, **NP); e(p, 50, 'boy', 50, play=50); e(p, [51, 52], '', 53, **NP); e(p, 53, 'book', 53); e(p, 54, '', 55, **NP); e(p, 55, 'book', 55)
E[p]['pins'] = {'boy': 'people', 'bfast': 'breakfast', 'meals3': 'meals', 'dadFood': 'food'}
E[p]['pick'] = ['bfast', 'dadFood', 'meals3', 'boy']
# ── 第 4 段：下午的家，沙发边
p = 'p4'
e(p, [0, 1], 'boy', 1); e(p, 2, '', 3, **NP); e(p, 3, 'boySweets', 7, **NP); e(p, 4, '', 7, **NP); e(p, [5, 6, 7], 'sweetAll', 7)
e(p, [8, 9], 'ice', 9); e(p, 10, 'sweets', 10); e(p, 11, '', 12, **NP); e(p, 12, 'choc', 12); e(p, 13, '', 14, **NP); e(p, 14, 'boyIce', 14, play=14)
e(p, 15, '', 15, **NP); e(p, 16, 'sweetAll', 16); e(p, 17, '', 18, **NP); e(p, 18, 'sweetAll', 21, **NP); e(p, [19, 20, 21], 'sugar2', 21)
e(p, 22, 'sugar2', 22); e(p, 23, '', 24, **NP); e(p, 24, 'boy', 26, play=22); e(p, [25, 26], 'boy', 26)
e(p, 27, '', 28, **NP); e(p, 28, 'boy', 28); e(p, 29, 'boy', 31, play=27); e(p, 30, '', 31, **NP); e(p, 31, 'sweetAll', 31)
e(p, [32, 33], '', 34, **NP); e(p, 34, 'boy', 34); e(p, 35, 'fruit', 37, **NP); e(p, 36, '', 37, **NP); e(p, 37, 'fruit', 37); e(p, 38, 'fruit', 38)
e(p, [39, 40], '', 40, **NP); e(p, 41, '', 42, **NP); e(p, 42, 'apple', 42); e(p, [43, 44], '', 44, **NP)
e(p, 45, 'doctor', 47, play=45); e(p, 46, '', 47, **NP); e(p, 47, 'doctor', 47); e(p, 48, 'doctor', 47, play=45)
E[p]['pins'] = {'boy': 'people', 'apple': 'apple', 'doctor': 'doctor', 'fruit': 'fruit', 'ice': 'ice cream', 'sweets': 'sweets', 'choc': 'chocolate', 'sugar2': 'sugar'}
E[p]['pick'] = ['apple', 'sugar2', 'ice', 'sweets', 'choc', 'fruit', 'doctor', 'boy']
# ── 第 5 段：晚饭的饭桌
p = 'p5'
e(p, 0, '', 0, **NP); e(p, 1, 'boy', 2); e(p, 2, '', 5, **NP); e(p, 3, 'dinner', 5); e(p, 4, 'boy', 5); e(p, 5, 'family', 5, play=1)
e(p, 6, '', 7, **NP); e(p, 7, 'family', 7, **NP); e(p, 8, '', 9, **NP); e(p, 9, 'family', 11, **NP); e(p, [10, 11], 'dinner', 11); e(p, 12, '', 13, **NP); e(p, 13, '', 16, **NP); e(p, [14, 15, 16], 'family', 16)
E[p]['pins'] = {'boy': 'You', 'dinner': 'food'}
E[p]['pick'] = ['dinner', 'boy']
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([0, 1], 'Healthy eating 健康饮食：全文要说的事，后面三段一件件演。'), ([2, 3], '系动词和表语：……是重要的。'), ([4, 5], 'for a healthy body and mind：对健康的身心来说。'), ([8], 'and 连接 body 和 mind。'), ([9], 'mind 头脑、精神：画不出来，看词卡。'),
           ([10], 'both … and …：吃什么、怎么吃两样都重要。'), ([14], 'both … and … 里的 and。'), ([15], 'how we eat 怎么吃（什么时候吃、吃多少）：后面几段一件件演。'), ([18, 19], '两件事一起作主语，用 are。')],
    'p2': [([0, 1], 'For example 例如：下面举的是第一个坏习惯。'), ([10], '系动词。'), ([12], 'and 连接 easy 和 delicious。'), ([14], 'But 转折：方便好吃，但是……'), ([16], 'often 经常：说多久一次。'), ([17], 'has 含有：状态，没有动作可以再演。'),
           ([22], 'and 连接三样东西。'), ([30], 'Eating … too often 太常吃快餐：整个动名词短语作主语。'), ([33], 'like 像、比如：后面举例。'), ([35], 'and 连接 pizza 和 hamburgers。'), ([39], 'may 可能：不是一定。'), ([40], 'cause 造成、导致：原因带来结果，没有可画的动作。'), ([41, 42], 'heart problems 心脏问题：不画心形图示，看词卡。'), ([43], 'later 以后：不是现在。'),
           ([44], 'If 如果：引出条件。'), ([47, 48], 'your own 你自己的。'), ([50], 'instead 代替：不吃快餐，换成自己做饭。'), ([52], 'can 能。')],
    'p3': [([0], 'Eating three meals a day：一日三餐这件事作主语。'), ([3, 4], 'a day 每天：一天三顿。'), ([5, 6], '系动词和表语：……是重要的。'), ([7], 'But 转折。'), ([10], 'don’t 不：助动词。'), ([13], 'Maybe 也许：说的是可能的原因。'), ([15], 'don’t 不：助动词。'),
           ([18, 19], 'in the morning 在早上。'), ([21], 'or 或者：另一个可能的原因。'), ([23], '系动词。'), ([24], 'too … to 太……而不能。'), ([26], '不定式符号：too busy to eat。'), ([29], 'But 转折。'),
           ([34], 'If 如果：引出条件。'), ([35], 'we 泛指大家：没吃早饭的男孩已经跑出门了。'), ([36], 'don’t 不：助动词。'), ([39, 40, 41, 42], 'It is easy to … 很容易……：it 是形式主语。'), ([45, 46, 47, 48, 49], 'It is also hard to … 也很难……：it 是形式主语。'), ([51, 52], 'focus on our … 专心于我们的……'), ([54], 'or 或者。')],
    'p4': [([2], 'also 也。'), ([3], 'eat 吃：这里说的是平时的习惯，看画面里的甜食。'), ([4], 'too many 太多。'), ([11], 'and 连接三样东西。'), ([13], '系动词。'), ([15], 'but 转折：好吃，但是……'), ([17], 'usually 通常。'), ([18], 'have 含有：状态，没有动作可以再演。'),
           ([23], 'can 会：可能这样。'), ([27], 'When ……的时候：引出时间状语从句。'), ([30], 'a 一份。'), ([32, 33], 'Why don’t you …? 何不……？提建议。'), ([35], 'have 吃：建议吃水果，看画面里的那碗水果。'), ([36], 'some 一些。'), ([39, 40], 'After all 毕竟。'), ([41], 'an 一个：apple 以元音音素开头。'), ([43, 44], 'a day 每天。'), ([46], 'the 特指。')],
    'p5': [([0], 'Remember 记住：祈使句。'), ([2], '系动词。'), ([6], 'Healthy 健康的：修饰 eating。'), ([7], 'eating 饮食：看画面里一家人吃饭。'), ([8], 'means 意思是：说明健康饮食是什么。'), ([9], 'eating 吃：看画面里一家人吃饭。'), ([12], 'and 连接两件事。'), ([13], 'having 有：和后面的 good eating habits 一起看。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（几个坏习惯，改成选择）、1c（表格，改成选词填空，空和课本一样）、1d 前两问（改成填空，问句不改）；1d 第 3 问（解释题，答案只能自己编）、第 4 问、2a–2c 开放题不放
EX = {'ideas': [], 'tf': [],
      'notes': ['Healthy eating: what we eat and how we eat', 'Poor eating habit 1: fast food', 'Poor eating habit 2: no breakfast', 'Poor eating habit 3: too many sweet things', 'You are what you eat'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the article from a clinic’s newsletter. How many poor eating habits are mentioned?', 'zh': '读诊所通讯里的这篇文章：文章提到了几个不好的饮食习惯？',
         'items': [['___ poor eating habits are mentioned.', 'Three', 'p4']], 'extra': ['Two', 'Four']},
        {'type': 'cloze', 'no': '1c', 'q': 'Complete the table with the information from the article.', 'zh': '用文章里的信息完成表格（Poor eating habit 坏习惯 / Result 结果 / Reason for the result 原因 / Idea / Advice 建议）。',
         'items': [['have fast food too often → Result: ___', 'put on weight; heart problems later', 'p2'], ['have fast food too often → Reason for the result: ___', 'lots of salt, fat, and sugar', 'p2'], ['have fast food too often → Idea / Advice: ___', 'cook your own meals', 'p2'],
                   ['Poor eating habit: ___ → feel sleepy; hard to focus', 'don’t have breakfast', 'p3'], ['need food for energy → Idea / Advice: ___', 'eat three meals a day', 'p3'],
                   ['Poor eating habit: ___ → have fruit for snacks', 'eat too many sweet things', 'p4'], ['eat too many sweet things → Result: ___', 'tooth problems', 'p4'], ['eat too many sweet things → Reason for the result: ___', 'lots of sugar', 'p4']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Read the article again and answer the questions.', 'zh': '再读一遍，回答问题（第 3、4 问是解释题和开放题，不放）。',
         'items': [['What foods have lots of salt and fat? → ___, like pizza and hamburgers.', 'Fast food', 'p2'], ['What foods have lots of sugar? → ___, sweets, and chocolate.', 'Ice cream', 'p4']]}],
      'no': {}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
