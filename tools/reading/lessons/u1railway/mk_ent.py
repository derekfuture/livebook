# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：蒙巴萨港到内罗毕的一条线（地图那样的比例）
p = 'p1'
e(p, [0, 1], '', 1, **NP); e(p, 2, 'newRail', 7, **NP); e(p, [3, 4], 'newRail', 7); e(p, [5, 6, 7], 'newRail', 7)
e(p, 8, '', 9, **NP); e(p, 9, 'newTrain', 9, play=8)
e(p, [10, 11], '', 11, **NP); e(p, 12, '', 15, **NP); e(p, [13, 14], 'links', 15, **NP); e(p, 15, 'links', 15)
e(p, 16, 'links', 22, ground='ends'); e(p, 17, 'mom', 17); e(p, [18, 19, 20], 'mom', 20); e(p, 21, '', 22, **NP); e(p, 22, 'nai', 22); e(p, [23, 24], 'nai', 24)
e(p, 25, '', 27, **NP); e(p, [26, 27], 'road', 27); e(p, 28, '', 32, **NP); e(p, [29, 30, 31, 32], 'oldRail', 32); e(p, 33, 'oldRail', 35, play=33); e(p, 34, '', 35, **NP); e(p, 35, 'oldRail', 35, **NP)
e(p, [36, 37, 38], 'oldTrain', 38); e(p, 39, '', 41, **NP); e(p, [40, 41], 'oldTrain', 41)
e(p, 42, '', 53, **NP); e(p, 43, 'oldTrain', 53, play=42); e(p, [44, 45], '', 45, **NP); e(p, 46, '', 53, **NP); e(p, 47, 'oldTrain', 53, play=46)
e(p, 48, 'nai', 49, ground='oldTrain'); e(p, 49, 'nai', 49); e(p, 50, 'mom', 51, ground='oldTrain'); e(p, 51, 'mom', 51); e(p, 52, 'oldTrain', 53, **NP); e(p, 53, 'oldTrain', 53)
E[p]['pins'] = {'mom': 'Mombasa', 'nai': 'Nairobi', 'road': 'roads', 'oldRail': 'line', 'oldTrain': 'trains', 'newRail': 'railway'}
E[p]['pick'] = ['mom', 'nai', 'oldTrain']
# ── 第 2 段：新铁路回来；中国帮着修；新旧两列车并排出发，新车先到；乘客、两百多万人
p = 'p2'
e(p, 0, '', 0, **NP); e(p, [1, 2, 3], 'newRail', 3)
e(p, 4, 'builders', 7, play=4); e(p, 5, '', 7, **NP); e(p, [6, 7], 'cnWa', 7)
e(p, [8, 9], '', 18, **NP); e(p, 10, 'newTrain', 18, play=8); e(p, [11, 12, 13], '', 13, **NP)
e(p, 14, 'newRail', 17, ground='ends'); e(p, 15, 'mom', 15); e(p, 16, '', 17, **NP); e(p, 17, 'nai', 17)
e(p, R(18, 23), 'newTrain', 23, **NP); e(p, 24, '', 25, **NP); e(p, 25, 'paxA', 25)
e(p, 26, '', 26, **NP); e(p, R(27, 30), 'crowd', 31, **NP); e(p, 31, 'crowd', 31); e(p, 32, 'newTrain', 35, play=32); e(p, 33, 'newRail', 33); e(p, [34, 35], '', 35, **NP)
E[p]['pins'] = {'mom': 'Mombasa', 'nai': 'Nairobi', 'newRail': 'railway', 'crowd': 'people', 'paxA': 'passengers', 'cnWa': 'China’s'}
E[p]['pick'] = ['mom', 'nai', 'crowd', 'paxA', 'cnWa']
# ── 第 3 段：铁路边的小镇（人的比例）
p = 'p3'
e(p, [0, 1], 'kenyans', 1); e(p, 2, '', 9, **NP); e(p, 3, 'kenyans', 9, play=2); e(p, [4, 5], '', 5, **NP); e(p, 6, 'railB', 9, ground='kenyans', **NP); e(p, [7, 8, 9], 'railB', 9)
e(p, [10, 11, 12], 'gov', 12); e(p, 13, 'gov', 13); e(p, 14, 'gov', 16); e(p, 15, 'gov', 16, **NP); e(p, 16, 'gov', 16)
e(p, 17, '', 20, **NP); e(p, [18, 19, 20], 'railB', 20); e(p, 21, 'railB', 25, **NP); e(p, 22, '', 25, **NP); e(p, [23, 24, 25], 'cnF', 25)
e(p, [26, 27], 'town', 33); e(p, 28, '', 33, **NP); e(p, [29, 30], 'town', 33, play=26); e(p, 31, '', 33, **NP); e(p, [32, 33], 'town', 33); e(p, R(34, 38), '', 38, **NP)
e(p, 39, '', 44, **NP); e(p, [40, 41, 42], 'tp', 44); e(p, 43, 'tp', 44, **NP); e(p, 44, 'town', 44); e(p, 45, '', 47, **NP); e(p, 46, 'tp', 47, **NP); e(p, 47, 'tp', 47)
e(p, [48, 49], 'biz', 49); e(p, 50, 'biz', 50); e(p, 51, 'biz', 52); e(p, [52, 53], '', 56, **NP); e(p, 54, 'trainB', 56, **NP); e(p, 55, 'trainB', 56); e(p, 56, 'trainB', 56)
e(p, [57, 58, 59, 60], '', 61, **NP); e(p, 61, 'biz', 61)
e(p, 62, 'trainB', 65); e(p, 63, '', 65, **NP); e(p, 64, 'trainB', 65, **NP); e(p, 65, 'trainB', 65); e(p, R(66, 70), '', 70, **NP)
e(p, 71, 'biz', 73); e(p, 72, '', 73, **NP); e(p, 73, 'biz', 73); e(p, [74, 75, 76, 77], '', 77, **NP); e(p, [78, 79], 'clock', 79)
e(p, 80, '', 83, **NP); e(p, 81, 'deal', 83, play=80); e(p, [82, 83], 'deal', 83); e(p, 84, '', 85, **NP); e(p, 85, 'deal', 85)
e(p, [86, 87], 'railB', 87); e(p, R(88, 95), '', 95, **NP)
e(p, 96, '', 102, **NP); e(p, [97, 98], '', 102, **NP); e(p, 99, 'lorries', 102, **NP); e(p, [100, 101, 102], 'lorries', 102)
e(p, 103, '', 105, **NP); e(p, 104, 'lorries', 105, **NP); e(p, 105, 'lorryFood', 105); e(p, R(106, 109), '', 109, **NP)
e(p, [110, 111, 112], '', 118, **NP); e(p, 113, 'freight', 118, **NP); e(p, R(114, 117), 'freight', 118, **NP); e(p, 118, 'freight', 118)
e(p, 119, 'mgr', 122); e(p, 120, '', 122, **NP); e(p, 121, 'super', 122); e(p, 122, 'mgr', 122)
e(p, [123, 124, 125], '', 125, **NP); e(p, 126, 'tp', 128); e(p, 127, '', 128, **NP); e(p, 128, 'tp', 131, **NP); e(p, [129, 130, 131], 'food', 131); e(p, 132, '', 133, **NP); e(p, 133, 'eater', 133, play=132)
E[p]['pins'] = {'gov': 'worker', 'mgr': 'manager', 'tp': 'people', 'town': 'town', 'biz': 'businessman', 'trainB': 'train', 'cnF': 'friends', 'lorries': 'lorries', 'freight': 'trains', 'food': 'food', 'super': 'supermarket'}
E[p]['pick'] = ['gov', 'mgr', 'biz', 'cnF', 'trainB', 'lorries', 'freight', 'food', 'super', 'tp', 'town']
# ── 第 4 段：两国的工人站在铁轨两边，一列火车从中间开过，停住
p = 'p4'
e(p, 0, '', 9, **NP); e(p, 1, 'cnW', 1); e(p, 2, '', 3, **NP); e(p, 3, 'keW', 3); e(p, 4, '', 9, **NP); e(p, [5, 6], 'both', 9); e(p, 7, '', 9, **NP); e(p, [8, 9], 'both', 9, **NP)
e(p, 10, 'railB', 11, **NP); e(p, 11, 'railB', 11); e(p, 12, 'railB', 12); e(p, 13, '', 18, **NP); e(p, [14, 15], 'both', 15); e(p, 16, '', 18, **NP); e(p, 17, 'both', 18, play=16); e(p, 18, 'both', 18)
e(p, 19, '', 23, **NP); e(p, 20, 'trainB', 23, play=19); e(p, [21, 22, 23], '', 23, **NP)
E[p]['pins'] = {'cnW': 'China', 'keW': 'Kenya', 'railB': 'railway'}
E[p]['pick'] = ['cnW', 'keW', 'railB']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([0, 1], 'In 2017：开头那一刻就是 2017 年通车的样子。'), ([10, 11], 'Before then：回到通车以前——新铁路收了下去，只剩土路和老铁路。'), ([44, 45], '10 hours：老火车一路慢慢开，天从早上暗到了傍晚。')],
    'p2': [([0], 'However：和第 1 段说的以前对比——新铁路又回来了。'), ([8, 9], 'has already cut：新火车已经到了内罗毕，老火车还在半路，结果留到现在。'), ([11, 12, 13], 'the travel time：从蒙巴萨到内罗毕路上花的时间。'), ([26], 'Now：现在。'), ([34, 35], 'every year：一趟接一趟，每年都是这样。')],
    'p3': [([4, 5], 'a lot：受益很多。'), ([34, 35, 36, 37, 38], 'over the last few years：这几年里，镇上的旧铁皮屋换成了新楼。'), ([52, 53], 'experience：坐这趟火车的体验。'), ([57, 58, 59, 60], 'since 2017 has been good：从 2017 年通车到现在一直不错。'),
           ([66, 67, 68, 69, 70], 'doesn’t cost much money：票不贵，花不了多少钱（画面不另演）。'), ([88, 89, 90, 91, 92, 93, 94, 95], 'has also made the transport of food easier：运吃的也更容易了——下一句经理说怎么容易的。'),
           ([75, 76, 77], 'get to places：去要去的地方（坐火车去，准时到）。'), ([111], 'now：现在——卡车淡下去，两三列货车开过来。'), ([127], 'now：现在，筐里装满了新鲜的蔬果。'), ([97, 98], 'used to：以前常常这样，现在不这样了——读到 but now，那一长串卡车就淡下去了。'), ([106, 107, 108, 109], 'the two cities：蒙巴萨和内罗毕。'), ([123, 124, 125], 'As a result：前面那件事（火车运得多、运得快）带来的结果。')],
    'p4': [([0], 'Although：虽然……（两国离得远），还是能一起合作。'), ([13], 'how：怎样合作——两国的工人走到铁轨两边。'), ([21, 22, 23], 'a better world：火车从两国工人中间开过，停稳。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1c 数字配信息（原题六项）；1d 前四问配对（第 5 问问标题的意思，课文里没有现成的答案，不放）；1e 表格照课本的格子（只有 Introduction 一格有提示），每格用课文原句挖一个空，不编新句子；1a、1f 开放题不放
EX = {'ideas': [], 'tf': [], 'notes': ['Introduction: the new railway, and before then', 'The new railway: faster, and used by many people', 'Comments from locals', 'Conclusion'],
      'more': [
        {'type': 'match', 'no': '1c', 'q': 'Match the numbers with the information.', 'zh': '把数字和它说的信息配起来。',
         'pairs': [['the year the new railway was opened', '2017', 'p1'], ['the year the old railway line was completed', '1901', 'p1'], ['the number of people who use the new train every year', 'more than two million', 'p2'],
                   ['the length of the Mombasa–Nairobi railway in kilometres', '480', 'p1'], ['the hours it used to take to reach Nairobi from Mombasa by train', '10', 'p1'], ['the hours it takes to reach Nairobi from Mombasa now by train', 'about five to six', 'p2']]},
        {'type': 'match', 'no': '1d', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，把问题和答案配起来（第 5 问不放）。',
         'pairs': [['What type of writing is the text?', 'A news report.'],
                   ['What was the problem with the old railway?', 'The old trains were very slow. It took 10 hours to get to Nairobi from Mombasa by train.', 'p1'],
                   ['How have local Kenyans benefited from the new railway?', 'The town has changed and the people have become rich; the train is very convenient and doesn’t cost much money.', 'p3'],
                   ['Why is it important to make food transport easier?', 'As a result, people now have more fresh food to eat.', 'p3']]},
        {'type': 'cloze', 'no': '1e', 'q': 'Complete the table with the information from the text.', 'zh': '用课文里的信息填表（表格改成选词填空）。',
         'items': [['Introduction: The new railway was ___ in 2017.', 'opened', 'p1'], ['Old railway: The old trains were very ___.', 'slow', 'p1'],
                   ['New railway: The new railway has already cut the travel time between Mombasa and Nairobi to about ___ hours for passengers.', 'five to six', 'p2'],
                   ['Government worker: Many changes have taken place in the town over the last few years, and the people who live here have become ___.', 'rich', 'p3'],
                   ['Businessman: It is very ___ and doesn’t cost much money.', 'convenient', 'p3'],
                   ['Supermarket manager: It used to take hundreds of ___ to carry food between the two cities, but now it takes only two or three trains.', 'lorries', 'p3'],
                   ['Conclusion: The railway shows how different countries can work ___ to build a better world.', 'together', 'p4']],
         'extra': ['closed', 'expensive', 'poor', 'passengers']}],
      'no': {}, 'ex': '课本 1c、1d、1e · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
