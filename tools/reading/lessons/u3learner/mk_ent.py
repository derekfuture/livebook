# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：起点
p = 'p1'
e(p, 0, 'everyone', 0); e(p, 1, 'lamps', 3, **NP); e(p, [2, 3], 'lamps', 3); e(p, 4, '', 5, **NP); e(p, 5, 'lamps', 5, **NP)
e(p, 6, 's1', 6); e(p, R(7, 11), 's1', 11, **NP); e(p, 12, '', 13, **NP); e(p, 13, 'road', 21, play=13); e(p, 14, 'hero', 14)
e(p, 15, 'road', 21, play=15); e(p, 16, 'everyone', 16); e(p, [17, 18], '', 21, **NP); e(p, [19, 20, 21], '', 21, **NP)
e(p, 22, '', 28, **NP); e(p, [23, 24], 'sitters', 27); e(p, [25, 26], '', 27, **NP); e(p, 27, 'sitLamps', 28, play=23); e(p, 28, '', 28, **NP)
e(p, 29, '', 33, **NP); e(p, 30, 'sitters', 33); e(p, 31, 'sitters', 33, **NP); e(p, 32, 'sitters', 33); e(p, 33, 'sitters', 33, **NP)
E[p]['pins'] = {'sitters': 'students', 'lamps': 'ability', 'hero': 'you'}
E[p]['pick'] = ['hero', 'sitters', 'lamps']
# ── 第 2 段：上坡
p = 'p2'
e(p, 0, 's2', 1); e(p, 1, 's2', 2, **NP); e(p, 2, 'road', 10, play=2); e(p, R(3, 10), '', 10, **NP); e(p, [11, 12, 13], '', 16, **NP)
e(p, 14, 'lamp', 16, **NP); e(p, [15, 16], 'lamp', 16); e(p, 17, 'lamp', 18); e(p, 18, 'lamp', 18, **NP); e(p, [19, 20], '', 20, **NP)
e(p, 21, 'lamp', 23, play=21); e(p, 22, 'lamp', 23, **NP); e(p, 23, 'hero', 23)
e(p, 24, 'lamp', 26, **NP); e(p, [25, 26], '', 26, **NP); e(p, 27, 'flag', 28, play=27); e(p, 28, 'flag', 28)
e(p, 29, 'hero', 30, play=29); e(p, 30, 'hero', 30, **NP); e(p, 31, '', 33, **NP); e(p, 32, 'boulder', 33, play=32); e(p, 33, 'boulder', 33)
e(p, 34, 'hero', 38); e(p, R(35, 38), 'lamp', 38, **NP)
e(p, 39, 'stone', 38, play=39); e(p, 40, 'stone', 38); e(p, 41, 'sst', 44, **NP); e(p, 42, 'sst', 44); e(p, [43, 44], 'sst', 44, **NP)
e(p, 45, '', 51, **NP); e(p, 46, 'sst', 51); e(p, 47, 'hero', 51, play=45); e(p, 48, 'hero', 51); e(p, [49, 50], '', 51, **NP); e(p, 51, 'hero', 51, play=45)
E[p]['pins'] = {'flag': 'goals', 'boulder': 'challenges', 'stone': 'mistakes', 'sst': 'chances'}
E[p]['pick'] = ['flag', 'boulder', 'stone', 'sst']
# ── 第 3 段：台阶
p = 'p3'
e(p, 0, 's3', 2); e(p, 1, '', 2, **NP); e(p, 2, 's3', 3, **NP); e(p, 3, 'step0', 8, play=3); e(p, 4, 'step0', 4); e(p, [5, 6, 7], '', 8, **NP); e(p, 8, 'hero', 8, **NP)
e(p, 9, '', 12, **NP); e(p, 10, 'steps', 12, **NP); e(p, 11, 'hero', 12); e(p, 12, 'steps', 12, play=9); e(p, 13, '', 16, **NP); e(p, 14, 'hero', 16, **NP); e(p, 15, 'hero', 16); e(p, 16, 'hero', 16, play=13)
e(p, 17, 'hero', 18); e(p, [18, 19], 'hero', 18, **NP); e(p, 20, '', 25, **NP); e(p, 21, 'steep', 25, play=21); e(p, R(22, 25), 'steep', 25)
e(p, R(26, 31), '', 31, **NP); e(p, 32, 'coach', 39, play=36); e(p, 33, 'coach', 39); e(p, [34, 35, 37, 38], '', 39, **NP); e(p, 36, 'coach', 39); e(p, 39, 'coach', 39)
e(p, 40, 'coach', 42); e(p, 41, '', 42, **NP); e(p, 42, 'coach', 48, play=42); e(p, 43, 'hero', 48); e(p, [44, 45, 46], 'coach', 48, **NP); e(p, [47, 48], 'coach', 48, play=42)
e(p, 49, '', 55, **NP); e(p, 50, 'heroCoach', 55, play=49); e(p, 51, 'hero', 55); e(p, R(52, 55), 'coach', 55, **NP)
E[p]['pins'] = {'coach': 'coach'}
E[p]['pick'] = ['coach']
# ── 第 4 段：同伴
p = 'p4'
e(p, [0, 1], '', 1, **NP); e(p, 2, 's4', 3); e(p, 3, 's4', 3, **NP); e(p, 4, 'road', 9, play=4); e(p, R(5, 9), '', 9, **NP)
e(p, [10, 11, 12], 'group', 19, play=13); e(p, [13, 14], 'peers', 14); e(p, 15, 'peers', 19); e(p, 16, '', 19, **NP); e(p, 17, 'peers', 19); e(p, [18, 19], 'pBooks', 19)
e(p, 20, '', 23, **NP); e(p, [21, 22], '', 23, **NP); e(p, 23, 'group', 23, play=20)
e(p, 24, 'group', 28); e(p, 25, '', 28, **NP); e(p, 26, 'grip', 28, **NP); e(p, 27, 'grip', 28, play=24); e(p, [28, 29, 30], 'grip', 28, **NP)
e(p, 31, '', 40, **NP); e(p, 32, 'group', 40); e(p, 33, '', 40, **NP); e(p, 34, 'group', 40, play=31); e(p, [35, 36, 37], 'group', 40, **NP); e(p, [38, 39, 40], 'group', 40, **NP)
e(p, R(41, 45), '', 48, **NP); e(p, 46, 'pLamps', 48, play=46); e(p, 47, 'group', 48); e(p, 48, 'pLamps', 48)
E[p]['pins'] = {'peers': 'students'}
E[p]['pick'] = ['peers']
# p6 山谷里的雾在山梁后面，点画面时由山梁接住（弹 mountains）
# ── 第 5 段：歇脚处
p = 'p5'
e(p, [0, 1], 'hero', 1); e(p, 2, '', 3, **NP); e(p, 3, 'mats', 10, **NP); e(p, [4, 5, 6, 7], 'mats', 7); e(p, 8, 'hero', 10); e(p, [9, 10], 'mats', 10, **NP)
e(p, R(11, 14), '', 14, **NP); e(p, [15, 16], '', 17, **NP); e(p, 17, 'tech', 19, **NP); e(p, [18, 19], 'tech', 19); e(p, 20, '', 21, **NP); e(p, 21, 'res', 21)
e(p, [22, 23], '', 24, **NP); e(p, 24, 'books', 24)
e(p, R(25, 27), '', 34, **NP); e(p, [28, 29, 30, 31], 'screens', 34); e(p, [32, 33, 34], 'screens', 34, **NP)
e(p, R(35, 38), '', 40, **NP); e(p, 39, 'hero', 40, play=39); e(p, 40, 'hero', 40, **NP)
e(p, 41, '', 48, **NP); e(p, 42, 'bag', 48, play=42); e(p, 43, 'bag', 48, **NP); e(p, [44, 45, 46], '', 48, **NP); e(p, 47, 'hero', 48); e(p, 48, 'hero', 48, **NP)
e(p, 49, 'bag', 51, play=49); e(p, [50, 51], 'bag', 51, **NP); e(p, [52, 53, 55], '', 56, **NP); e(p, [54, 56], 'bag', 56)
e(p, 57, '', 61, **NP); e(p, 58, 'hero', 61, play=57); e(p, R(59, 61), 'hero', 61, **NP)
E[p]['pins'] = {'books': 'textbooks', 'tech': 'technology', 'res': 'resources', 'screens': 'materials', 'hero': 'learners'}
E[p]['pick'] = ['books', 'tech', 'res', 'screens', 'hero']
# ── 第 6 段：远山
p = 'p6'
e(p, 0, '', 9, **NP); e(p, [1, 2], 'hero', 2); e(p, R(3, 9), '', 9, **NP); e(p, R(10, 22), '', 22, **NP); e(p, 23, '', 26, **NP); e(p, 24, 'old', 26); e(p, 25, '', 26, **NP); e(p, 26, 'old', 26)
e(p, 27, '', 33, **NP); e(p, 28, 'hero', 33); e(p, 29, 'hero', 33, play=29); e(p, [30, 31, 32], '', 33, **NP); e(p, 33, 'road', 33)
e(p, 34, 'hero', 42); e(p, [35, 36, 37], '', 42, **NP); e(p, 38, 'hero', 42, play=38); e(p, [39, 40, 41], '', 42, **NP); e(p, 42, 'hero', 42, **NP)
e(p, 43, '', 46, **NP); e(p, 44, 'hero', 46, play=44); e(p, 45, '', 46, **NP); e(p, 46, 'hero', 46, **NP)
e(p, 47, '', 49, **NP); e(p, 48, 'lamp', 49, play=47); e(p, 49, 'lamp', 49, **NP)
e(p, 50, '', 57, **NP); e(p, 51, 'road', 57); e(p, 52, 'road', 57, ground='hero'); e(p, 53, '', 57, **NP); e(p, 54, 'hero', 57); e(p, [55, 56], '', 57, **NP); e(p, 57, 'road', 57)
e(p, [58, 59, 60], '', 64, **NP); e(p, [61, 62], 'mtn', 62); e(p, 63, '', 64, **NP); e(p, 64, 'valleys', 64)
e(p, R(65, 68), '', 70, **NP); e(p, 66, 'road', 70); e(p, [69, 70], 'end', 70)
e(p, 71, 'hero', 75); e(p, [72, 73], '', 75, **NP); e(p, [74, 75], 'hero', 75); e(p, R(76, 81), '', 81, **NP)
E[p]['pins'] = {'hero': 'you', 'old': 'old', 'end': 'treasure', 'mtn': 'mountains', 'valleys': 'valleys'}
E[p]['pick'] = ['old', 'hero', 'end', 'mtn']

# 第 2–4 段原文里没有叫这个学生名字的词：指他的词改挂 heroContext（照样亮他），点他本人不弹词
for pk in ('p2', 'p3', 'p4'):
    for i, data in E[pk]['words'].items():
        if data['ent'] == 'hero': data['ent'] = 'heroContext'
# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明画面怎样对应
for pk, rules in {
    'p1': [([12], 'will tell：路标亮起来，接着它指的那一段路铺开。'), ([17, 18, 19, 20, 21], 'anyone can become a successful learner：路标指着的那一段路铺开——这条路就是“成为成功的学习者”的路，谁都可以走。'),
           ([22], 'However：和前一句对比——有几个人坐在起点不动了。'), ([28], 'this：指上一句说的那件事（任何人都能成为成功的学习者）。')],
    'p2': [([3, 4, 5, 6, 7, 8, 9, 10], 'the first key …：第一把“钥匙”——下面说的就是成长型思维。'), ([11, 12, 13], 'is to have …：第一把钥匙就是具备成长型思维。'), ([19, 20], 'in part：在某种程度上（画面不另演）。'),
           ([25, 26], 'It also means：它还意味着——下面三件事依次在坡上发生。'), ([45], 'as：因为——错误能教我们怎样进步，所以把错误看作学习的机会。'), ([49, 50], 'how to improve：他站上那一级台阶，更高了。')],
    'p3': [([1], 'also：接着上一段说下一条。'), ([5, 6, 7], 'is important for learning：练习对学习很重要。'), ([9, 13], 'the …, the …：越……，就越……——每练一次长出一级，他就上高一级。'),
           ([26, 27, 28, 29, 30, 31], 'Sometimes it is also important to …：有时候，得到指导也很重要。'), ([34, 35, 37, 38], 'from a teacher or a coach：来自老师或教练（画面里是一位教练）。'), ([41], 'can：能够。'), ([49], 'and：教练示范以后，又给他反馈和建议。')],
    'p4': [([0, 1], 'In addition：此外——接着前面两段再说一条。'), ([5, 6, 7, 8, 9], 'students learn more when …：学生在……的时候学得更多。'), ([16], 'are：是。'), ([20], 'First：第一个理由。'), ([21, 22], 'by being together：通过待在一起。'),
           ([25], 'can：能够。'), ([31], 'Second：第二个理由。'), ([33], 'are challenged：被激励（被动语态）。'), ([41, 42, 43, 44, 45], 'This has been proven to …：这已经被证明能……（这 = 同学之间互相学习、互相激励）。')],
    'p5': [([2], 'also：又一条。'), ([11, 12, 13, 14], 'In the 21st century：在 21 世纪（画面不另演）。'), ([15, 16], 'this means：这意味着——下面说的新技术和资源。'), ([20], 'and：和。'), ([22, 23], 'not just：不仅仅是课本。'),
           ([25, 26, 27], 'Since there are …：既然有那么多……'), ([35, 36, 37, 38], 'it is important to …：……很重要（it 是形式主语）。'), ([41], 'and：和。'), ([44, 45, 46], 'what and how：学什么、怎么学——他挑了几样放进背包，其余的留下。'),
           ([52, 53, 55], 'the best tools and resources：背包里装着他挑好的东西。'), ([57], 'to learn …：为了学得聪明、高效。')],
    'p6': [([0], 'Finally：最后一条。'), ([3, 4, 5, 6, 7, 8, 9], 'see learning as part of daily life：把学习看作日常生活的一部分（画面里他接着往前走）。'), ([10, 11, 12, 13, 14, 15], 'It is something they will do …：这是他们会一直做的事。'),
           ([16, 17, 18, 19, 20, 21, 22], 'even after they leave school：甚至离开学校以后（画面不另演，下一句的白发老人就是“老了也在学”）。'), ([23, 25], 'when they are old：老了的时候。'), ([27], 'As：当……的时候。'), ([30, 31, 32], 'on your learning journey：在学习的路上。'),
           ([35, 36, 37], 'should try to：应该尽量。'), ([39, 40, 41], 'at your own speed：他放慢下来，按自己的步子走。'), ([43, 45], 'and enjoy the trip：看看路边的风景。'), ([47], 'Never：永远不要。'), ([50, 53, 55, 56], 'The road ahead of you may be long：前面的路一直铺下去。'),
           ([58, 59, 60], 'and may have：还可能有……'), ([63], 'and：和。'), ([65, 67, 68], 'but it also has：但它也有……'), ([72, 73], 'will find：会找到。'), ([76, 77, 78, 79, 80, 81], 'in living a life with learning：过一种有学习相伴的生活。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 六段配主旨（原题）；1c 第 1–5 题改成问题和答案配对（引擎只有配对和选词填空，每道题从几个答案里选出它的那一个），答案照课文；1d 思维导图改成选词填空，空照课本、答案照课文；1a、1e 开放题不放
EX = {'ideas': [['p1', 'Everyone has the ability to learn.'], ['p2', 'Have a growth mindset towards learning.'], ['p3', 'Practice makes perfect.'], ['p4', 'Learn from other students.'], ['p5', 'Use learning materials wisely.'], ['p6', 'Make learning a lifetime habit.']],
      'tf': [],
      'more': [
        {'type': 'match', 'no': '1c', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，给每个问题选出课文里的答案。',
         'pairs': [['What do many students not realize about learning?', 'Anyone can become a successful learner.', 'p1'],
                   ['Why are mistakes good for learning?', 'They are chances for learning, as they teach us how to improve.', 'p2'],
                   ['Why do we need a teacher or a coach?', 'They can show us the right way to practise and give us important feedback and advice.', 'p3'],
                   ['What is important to encourage learner growth?', 'Hanging out with other students who are serious about study.', 'p4'],
                   ['Why do we need to think carefully about what and how we study?', 'There are so many learning materials on the internet.', 'p5']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Find clues from the text to complete the mind map.', 'zh': '从课文里找线索，把思维导图填完整（改成选词填空）。',
         'items': [['have a ___', 'growth mindset', 'p2'], ['set ___, take action, and meet challenges', 'goals', 'p2'], ['set goals, take ___, and meet challenges', 'action', 'p2'], ['set goals, take action, and meet ___', 'challenges', 'p2'],
                   ['see mistakes as ___', 'chances for learning', 'p2'], ['the more ___', 'we practise, the better we learn', 'p3'], ['practise ___ things', 'new and difficult', 'p3'], ['get ___', 'guidance from a teacher or a coach', 'p3'],
                   ['study with ___', 'other students', 'p4'], ['learn from ___', 'each other', 'p4'], ['challenged to ___', 'do better by each other', 'p4'],
                   ['use the ___', 'best learning materials', 'p5'], ['think carefully and ___', 'choose wisely what and how you study', 'p5'],
                   ['see learning as ___', 'part of daily life', 'p6'], ['walk at ___', 'your own speed', 'p6'], ['enjoy ___', 'the trip', 'p6'], ['never ___', 'lose heart', 'p6']],
         'extra': ['valleys', 'mountains']}],
      'no': {'ideas': '1b'}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
