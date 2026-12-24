# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、关系的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段：家里（早上）→ 上学路上到校门 → 教室
p = 'p1'
e(p, 0, 'alice', 0, **NP)
e(p, [1, 2], '', 8, **NP); e(p, [3, 4, 5], 'rules', 8); e(p, 6, '', 8, **NP); e(p, 7, 'alice', 8); e(p, 8, '', 8, **NP)
e(p, 9, '', 10, **NP); e(p, 10, 'morning', 10)
e(p, 11, 'alice', 16); e(p, [12, 13], 'bed', 16, ground='breakfast', **NP); e(p, 14, 'bed', 16, play=14); e(p, [15, 16], 'bed', 16)
e(p, 17, 'bed', 18, ground='breakfast'); e(p, 18, 'breakfast', 18)
e(p, 19, 'alice', 24); e(p, [20, 21], 'alice', 24, **NP); e(p, 22, 'alice', 24, play=22); e(p, 23, 'alice', 24, ground='gate'); e(p, 24, 'gate', 24)
e(p, 25, 'late', 31); e(p, 26, 'alice', 31); e(p, 27, 'gate', 31, **NP); e(p, 28, '', 31, **NP); e(p, 29, 'clock', 31); e(p, 30, '', 31, **NP); e(p, 31, 'gate', 31)
e(p, 32, '', 35, **NP); e(p, 33, 'alice', 35); e(p, 34, 'alice', 35, ground='school'); e(p, 35, 'school', 35)
e(p, 36, 'alice', 42); e(p, 37, 'locker', 42, **NP); e(p, 38, 'phone', 40, play=36); e(p, [39, 40], 'phone', 40); e(p, 41, '', 42, **NP); e(p, 42, 'class', 42); e(p, 43, '', 43, **NP)
e(p, 44, '', 50, **NP); e(p, 45, 'alice', 50); e(p, [46, 47], 'uniform', 50, **NP); e(p, 48, 'uniform', 50, play=44); e(p, [49, 50], 'uniform', 50)
E[p]['pins'] = {'bed': 'bed', 'breakfast': 'breakfast', 'rules': 'rules', 'phone': 'phone', 'gate': 'school', 'class': 'class', 'alice': 'I'}
E[p]['pick'] = ['phone', 'breakfast', 'bed', 'rules', 'gate', 'alice', 'class']
# ── 第 2 段：家里（放学后）：书桌、钢琴、门边的篮球、门外的朋友、墙上的日历
p = 'p2'
e(p, [0, 1], '', 1, **NP); e(p, [2, 3], '', 6, **NP); e(p, [4, 5, 6], 'rules', 6)
e(p, 7, 'alice', 13); e(p, [8, 9], 'homework', 13, **NP); e(p, 10, 'homework', 13, play=7); e(p, [11, 12], 'homework', 13); e(p, 13, 'homework', 13)
e(p, 14, 'alice', 23); e(p, 15, 'basketball', 23, **NP); e(p, 16, 'basketball', 23, ground='piano'); e(p, 17, 'basketball', 23, **NP); e(p, 18, 'basketball', 18)
e(p, 19, 'basketball', 23, ground='piano'); e(p, 20, 'alice', 23); e(p, 21, 'piano', 23, play=19); e(p, [22, 23], 'piano', 23)
e(p, 24, 'alice', 32); e(p, 25, 'frontDoor', 32, **NP); e(p, [26, 27], 'friends', 32, **NP); e(p, 28, 'friends', 32, ground='alice'); e(p, [29, 30], 'friends', 30); e(p, 31, 'weekdays', 32); e(p, 32, 'weekdays', 32)
e(p, 33, 'alice', 38); e(p, 34, 'alice', 38, **NP); e(p, [35, 36], 'rules', 38); e(p, 37, '', 38, **NP); e(p, 38, 'rules', 38)
e(p, 39, '', 42, **NP); e(p, 40, 'stack', 42); e(p, 41, '', 42, **NP); e(p, 42, 'stack', 42)
e(p, [43, 44], '', 46, **NP); e(p, 45, 'alice', 46); e(p, 46, 'alice', 46, **NP)
E[p]['pins'] = {'homework': 'homework', 'basketball': 'basketball', 'piano': 'piano', 'friends': 'friends', 'weekdays': 'weekdays', 'rules': 'rules', 'alice': 'I'}
E[p]['pick'] = ['basketball', 'homework', 'weekdays', 'piano', 'rules', 'friends', 'alice']
# ── 第 3 段：回信落在书桌上
p = 'p3'
e(p, 0, '', 0, **NP); e(p, [1, 2], '', 6, **NP); e(p, [3, 4], 'rules', 6); e(p, [5, 6], '', 6, **NP)
e(p, 7, '', 10, **NP); e(p, 8, 'rules', 10); e(p, 9, '', 12, **NP); e(p, 10, 'stack', 12, play=7); e(p, 11, 'alice', 16); e(p, 12, '', 16, **NP); e(p, 13, 'alice', 16, play=13); e(p, [14, 15, 16], 'alice', 16)
E[p]['pins'] = {'rules': 'rules', 'alice': 'you'}
E[p]['pick'] = ['rules', 'alice']
# ── 第 4 段：教室：迟到、手机、校服
p = 'p4'
e(p, 0, 'alice', 5); e(p, 1, 'door', 5, **NP); e(p, 2, '', 5, **NP); e(p, 3, 'alice', 5, ground='door'); e(p, 4, '', 5, **NP); e(p, 5, 'class', 5)
e(p, 6, '', 13, **NP); e(p, 7, 'class', 13, **NP); e(p, 8, 'class', 13); e(p, 9, 'class', 13); e(p, 10, 'classOnly', 13); e(p, 11, 'classOnly', 13); e(p, 12, '', 13, **NP); e(p, 13, 'teacher', 13)
e(p, 14, 'alice', 20); e(p, 15, 'locker', 20, **NP); e(p, 16, 'phone', 20, **NP); e(p, [17, 18], 'phone', 20); e(p, 19, '', 20, **NP); e(p, 20, 'class', 20)
e(p, 21, 'focusWhy', 27); e(p, 22, 'alice', 27); e(p, 23, '', 27, **NP); e(p, 24, '', 27, **NP); e(p, 25, 'board', 27, play=21); e(p, 26, 'board', 27); e(p, 27, 'board', 27)
e(p, 28, 'alice', 33); e(p, [29, 30], 'uniform', 33, **NP); e(p, 31, 'uniform', 33, **NP); e(p, [32, 33], 'uniforms', 33)
e(p, 34, 'uniforms', 38); e(p, 35, 'uniforms', 38); e(p, 36, 'uniforms', 38, play=34); e(p, 37, '', 38, **NP); e(p, 38, 'uniforms', 38)
E[p]['pins'] = {'teacher': 'teacher', 'phone': 'phone', 'class': 'class', 'alice': 'You'}
E[p]['pick'] = ['phone', 'teacher', 'alice', 'class']
# ── 第 5 段：家里（能做的事）→ 周末的户外
p = 'p5'
e(p, 0, 'alice', 9); e(p, 1, 'canThings', 9, **NP); e(p, 2, '', 9, **NP); e(p, 3, 'alice', 9, play=0); e(p, [4, 5], '', 9, **NP); e(p, 6, 'canThings', 9); e(p, 7, 'alice', 9); e(p, [8, 9], 'canThings', 9, **NP)
e(p, 10, 'alice', 16); e(p, 11, 'phone', 16, **NP); e(p, 12, 'phone', 16, play=10); e(p, [13, 14], 'phone', 16); e(p, 15, 'alice', 16, ground='home'); e(p, 16, 'home', 16)
e(p, 17, 'alice', 24); e(p, 18, 'sofa', 24, **NP); e(p, 19, 'sofa', 24, play=17); e(p, 20, 'sofa', 24, ground='homework'); e(p, 21, 'alice', 24); e(p, 22, 'homework', 24, play=17); e(p, [23, 24], 'homework', 24)
e(p, 25, '', 33, **NP); e(p, 26, 'alice', 33); e(p, 27, 'park', 33, **NP); e(p, [28, 29], 'friends', 33, play=25); e(p, 30, 'friends', 33, ground='alice'); e(p, 31, 'friends', 33); e(p, 32, '', 33, **NP); e(p, 33, 'weekends', 33)
E[p]['pins'] = {'phone': 'phone', 'homework': 'homework', 'friends': 'friends', 'home': 'home', 'alice': 'You'}
E[p]['pick'] = ['phone', 'homework', 'friends', 'alice', 'home']
# ── 第 6 段：书桌上：圆规和直角尺画出一个圆、一个方
p = 'p6'
e(p, [0, 1, 2, 3, 4], '', 3, **NP); e(p, 5, 'tools', 5); e(p, [6, 7, 8], '', 12, **NP); e(p, 9, 'world', 12, play=9); e(p, [10, 11, 12], 'world', 12)
e(p, 13, '', 13, **NP); e(p, 14, 'compass', 15); e(p, 15, 'tools', 15, play=14); e(p, 16, 'square', 17); e(p, 17, 'order', 17, play=14)
E[p]['pins'] = {'world': 'world'}
E[p]['pick'] = ['world']
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([1, 2], 'there are 有……：说的是“有很多规矩”，下一句起一条条演。'), ([6, 8], 'in my life 在我的生活里：画面里就是她这一天。'), ([9], 'every 每个：每天早上都这样。'), ([28, 30], 'be late for 迟到：画面里是钟走到点、门正在关。'),
           ([32], 'when 引出时间状语从句：在学校的时候。'), ([41], 'in class 在课上。'), ([43], 'either 用在否定句末，表示“也”：上学不能迟到，上课也不许用手机。'), ([44], 'and 把又一条规矩接上。')],
    'p2': [([0, 1], 'after school 放学后：画面换回家里。'), ([2, 3], 'there are 有……'), ([37, 41], '系动词，连接主语和表语。'), ([39], 'but 转折：前面承认规矩重要，后面说太糟了。'), ([43, 44], 'What can I do? 她抬起头问我们。')],
    'p3': [([0], 'Yes 是 Dr Know 回应 Alice：是的，规矩是很多。'), ([1, 2], 'there are 有……'), ([5, 6], 'in life 在生活中。'), ([7], 'But 转折：规矩多，但是能帮你。'), ([9], 'can 能。'), ([12], '不定式符号，和 become 一起作宾语补足语。')],
    'p4': [([2], '系动词，连接主语和表语。'), ([4], 'be late for class 上课迟到。'), ([6], 'That 指前一句“不迟到”。'), ([12], 'and 连接 class 和 teacher。'), ([19], 'in class 在课上。'), ([23, 24], 'need to 需要：后面接 focus on learning。'), ([37], 'school spirit 学校精神：school 作定语。')],
    'p5': [([2], 'also 也。'), ([4, 5], 'think about the things 想一想那些事。'), ([25], 'and 再接上一件能做的事。'), ([32], 'at weekends 在周末：画面里日历翻到周六、周日。')],
    'p6': [([0, 1, 2, 3], 'Dr Know 对 Alice 说：我知道这不容易。'), ([4], 'but 转折。'), ([6, 7, 8], 'can help to 能帮着……'), ([13], 'Remember 祈使句：记住。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（两个问题：问句原样，配上照课文的答案）、1c（Alice 的笔记：选词填空，空和课本一样）、2a（Eric 的信：选 can、have to / must、can’t / mustn’t）；2b、2c 开放题不放
H, C, N = 'have to / must', 'can', 'can’t / mustn’t'
EX = {'ideas': [], 'tf': [],
      'notes': ['Alice’s rules in the morning and at school', 'More rules after school', 'Rules can help you', 'Why the school rules are important', 'The things you can do', 'No rules, no order'],
      'more': [
        {'type': 'match', 'no': '1b', 'q': 'Read Alice’s letter to Dr Know and Dr Know’s reply. Then answer the questions.', 'zh': '读两封信，给每个问题配上课文里的答案。',
         'pairs': [['Why is Alice unhappy?', 'There are too many rules in her life.', 'p1'],
                   ['Does Dr Know think Alice is right?', 'Yes, there are many rules in life. But rules can help her to become a better person.', 'p3']]},
        {'type': 'cloze', 'no': '1c', 'q': 'Read the letters again and complete Alice’s notes about her problem.', 'zh': '再读两封信，补全 Alice 关于她的烦恼的笔记。',
         'items': [['Family rules — have to ___ before breakfast', 'make my bed', 'p1'], ['Family rules — have to make my bed before ___', 'breakfast', 'p1'],
                   ['Family rules — have to ___ and practise the piano before I can play basketball', 'finish my homework', 'p2'], ['Family rules — have to finish my homework and ___ before I can play basketball', 'practise the piano', 'p2'],
                   ['Family rules — can’t ___ with my friends on weekdays', 'hang out', 'p2'],
                   ['School rules — can’t ___ for school', 'be late', 'p1'], ['School rules — mustn’t use ___ in class', 'my phone', 'p1'], ['School rules — must only wear ___', 'the uniform', 'p1'],
                   ['Dr Know’s advice — understand rules help me to become a ___', 'better person', 'p3'], ['Dr Know’s advice — think about the things I ___', 'can do', 'p5'],
                   ['Dr Know’s advice — understand rules help to make ___', 'the world better', 'p6']]},
        {'type': 'cloze', 'no': '2a', 'q': 'Complete the letter to Dr Know using can, have to / must, or can’t / mustn’t.', 'zh': '用 can、have to / must、can’t / mustn’t 补全 Eric 写给 Dr Know 的信。',
         'items': [['Can you help me? I ___ follow too many rules at home and at school.', H], ['I ___ clean my room every day,', H], ['and I ___ let my desk get untidy.', N],
                   ['At school, I ___ wear my own clothes.', N], ['I ___ wear my favourite cap either.', N], ['After school, I ___ watch TV, but only after I finish my homework, walk the dog, and do lots of other things!', C],
                   ['I can’t even relax at weekends, because I ___ practise the violin every day!', H], ['I never have fun. What ___ I do?', C]]}],
      'no': {}, 'ex': '课本 1b、1c、2a · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
