# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：旅馆门前的街
p = 'p1'
e(p, [0, 1], '', 6, **NP); e(p, 2, 'we', 6); e(p, [3, 4], '', 6, **NP); e(p, 5, 'we', 6, **NP); e(p, 6, 'street', 6)
e(p, 7, '', 10, **NP); e(p, 8, 'street', 10); e(p, 9, '', 10, **NP); e(p, 10, 'street', 10); e(p, 11, '', 14, **NP)
e(p, 12, 'we', 14); e(p, 13, 'we', 14, **NP); e(p, 14, 'we', 14); e(p, 15, '', 21, **NP); e(p, 16, 'we', 21, **NP); e(p, R(17, 21), '', 21, **NP)
E[p]['pins'] = {'we': 'everyone', 'street': 'Moscow'}
E[p]['pick'] = ['we', 'street']
# ── 第 2 段：胜利博物馆的展厅
p = 'p2'
e(p, [0, 1, 2], '', 2, **NP); e(p, 3, 'we', 4); e(p, 4, 'we', 8, play=3); e(p, 5, '', 8, **NP); e(p, R(6, 8), 'museum', 8)
e(p, [9, 10, 11], '', 11, **NP); e(p, 12, 'museum', 14, **NP); e(p, [13, 14], 'museum', 14); e(p, 15, '', 16, **NP); e(p, 16, 'plaque', 18, **NP)
e(p, R(17, 21), '', 21, **NP); e(p, 22, 'plaque', 25, **NP); e(p, R(23, 25), 'plaque', 25)
e(p, 26, '', 31, **NP); e(p, 27, 'we', 31); e(p, 28, 'we', 31, play=26); e(p, 29, 'we', 31, ground='halls', play=26); e(p, [30, 31], 'halls', 31)
e(p, [32, 33, 34], 'guide', 37); e(p, 35, 'guide', 37, play=32); e(p, 36, 'we', 37); e(p, R(37, 40), '', 40, **NP)
E[p]['pins'] = {'we': 'we', 'museum': 'the Victory Museum', 'halls': 'halls', 'guide': 'guide'}
E[p]['pick'] = ['guide', 'we', 'museum']
# ── 第 3 段：纪念与哀悼大厅
p = 'p3'
e(p, 0, '', 2, **NP); e(p, [1, 2], 'hall3', 2); e(p, 3, 'V', 4); e(p, 4, 'V', 6, **NP); e(p, [5, 6], 'tears', 13)
e(p, 7, '', 13, **NP); e(p, 8, 'tears', 13); e(p, 9, '', 13, **NP); e(p, [10, 11], 'tears', 13); e(p, [12, 13], 'tears', 13, play=8)
e(p, 14, 'tears', 15); e(p, 15, '', 16, **NP); e(p, 16, 'we', 16); e(p, R(17, 26), '', 26, **NP)
e(p, 27, 'we', 31); e(p, [28, 29], '', 31, **NP); e(p, 30, 'we', 31, **NP); e(p, 31, '', 31, **NP)
E[p]['pins'] = {'V': 'I', 'tears': 'tears', 'hall3': 'hall', 'we': 'We'}
E[p]['pick'] = ['V', 'we', 'tears', 'hall3']
# ── 第 4 段：公园边的餐馆、旅馆房间
p = 'p4'
e(p, [0, 1], '', 1, **NP); e(p, 2, 'we', 4); e(p, 3, 'we', 4, **NP); e(p, 4, 'lunch', 4)
e(p, 5, '', 10, **NP); e(p, [6, 7], 'rest', 10); e(p, 8, 'rest', 10, ground='park'); e(p, [9, 10], 'park', 10)
e(p, 11, 'V', 12); e(p, 12, 'V', 15, **NP); e(p, R(13, 15), 'ice', 15); e(p, 16, 'rest', 16)
e(p, 17, '', 23, **NP); e(p, 18, 'V', 23); e(p, 19, 'V', 23, play=18); e(p, [20, 21, 22], 'cups', 23); e(p, 23, 'ice', 23)
e(p, [24, 25], '', 26, **NP); e(p, 26, 'dinner', 26); e(p, 27, 'V', 31); e(p, 28, '', 31, **NP); e(p, 29, 'V', 31, play=27); e(p, 30, '', 31, **NP); e(p, 31, 'dinV', 31, **NP)
e(p, 32, '', 35, **NP); e(p, 33, 'V', 35); e(p, 34, 'V', 35, **NP); e(p, 35, 'V', 35)
e(p, [36, 37], '', 40, **NP); e(p, 38, 'V', 40); e(p, 39, '', 40, **NP); e(p, 40, 'V', 46, **NP); e(p, 41, '', 46, **NP); e(p, 42, 'pillow', 46, **NP); e(p, R(43, 46), 'pillow', 46)
E[p]['pins'] = {'rest': 'restaurant', 'park': 'park', 'V': 'I', 'we': 'we', 'ice': 'ice cream', 'lunch': 'lunch', 'dinner': 'dinner'}
E[p]['pick'] = ['ice', 'lunch', 'dinner', 'V', 'we', 'rest', 'park']
# ── 第 5 段：雨后的早上
p = 'p5'
e(p, 0, '', 3, **NP); e(p, 1, 'puddles', 3, play=0); e(p, [2, 3], '', 3, **NP); e(p, R(4, 12), '', 12, **NP)
e(p, 13, 'V', 16); e(p, 14, 'V', 16, **NP); e(p, 15, '', 16, **NP); e(p, 16, 'V', 16); e(p, 17, '', 17, **NP)
E[p]['pins'] = {'V': 'I'}
E[p]['pick'] = ['V']
# ── 第 6 段：地铁站、红场
p = 'p6'
e(p, 0, 'we', 1); e(p, 1, 'metro', 4, play=0); e(p, R(2, 4), 'metro', 4); e(p, 5, '', 7, **NP); e(p, 6, 'we', 7, play=5); e(p, 7, '', 7, **NP)
e(p, R(8, 10), 'stations', 13); e(p, [11, 12], '', 13, **NP); e(p, 13, 'stations', 13)
e(p, 14, '', 23, **NP); e(p, 15, 'V', 23); e(p, 16, 'V', 23, **NP); e(p, 17, '', 23, **NP); e(p, 18, 'V', 23); e(p, 19, '', 23, **NP); e(p, 20, 'V', 23, play=14); e(p, 21, 'V', 23, ground='palace'); e(p, [22, 23], 'palace', 23)
e(p, [24, 25], '', 25, **NP); e(p, 26, 'we', 30); e(p, 27, 'we', 30, play=24); e(p, 28, '', 30, **NP); e(p, [29, 30], 'square', 30)
e(p, 31, 'we', 36); e(p, 32, 'we', 36, **NP); e(p, R(33, 35), 'buildings', 36); e(p, 36, 'square', 36)
E[p]['pins'] = {'V': 'I', 'we': 'We', 'metro': 'Moscow Metro', 'stations': 'stations', 'palace': 'palace', 'buildings': 'buildings'}
E[p]['pick'] = ['V', 'we', 'metro', 'palace', 'buildings', 'stations']
# ── 第 7 段：学校
p = 'p7'
e(p, [0, 1, 2], '', 2, **NP); e(p, 3, 'we', 4); e(p, 4, 'we', 7, play=3); e(p, 5, '', 7, **NP); e(p, [6, 7], 'school', 7)
e(p, 8, '', 14, **NP); e(p, 9, 'students', 14, play=9); e(p, R(10, 14), 'students', 14); e(p, 12, '', 14, **NP)
e(p, 15, 'friends', 17); e(p, 16, 'ball', 17, play=15); e(p, 17, 'ball', 17); e(p, [18, 19], '', 21, **NP); e(p, 20, 'friends', 21, play=18); e(p, 21, 'friends', 21)
e(p, 22, '', 27, **NP); e(p, 23, 'acc', 27); e(p, 24, 'acc', 27, play=22); e(p, 25, '', 27, **NP); e(p, [26, 27], 'accord', 27)
e(p, [28, 29], '', 32, **NP); e(p, 30, 'everyone', 32); e(p, 31, 'everyone', 32, play=28); e(p, 32, 'everyone', 32); e(p, 33, '', 36, **NP); e(p, [34, 36], 'everyone', 36, play=33); e(p, 35, '', 36, **NP)
e(p, 37, 'everyone', 40); e(p, [38, 39], '', 40, **NP); e(p, 40, 'everyone', 40); e(p, 41, '', 46, **NP); e(p, 42, 'everyone', 46); e(p, 43, '', 46, **NP); e(p, 44, 'clock', 46, **NP); e(p, [45, 46], 'clock', 46)
e(p, R(47, 52), '', 52, **NP)
E[p]['pins'] = {'we': 'we', 'students': 'students', 'acc': 'someone', 'accord': 'accordion', 'school': 'school'}
E[p]['pick'] = ['accord', 'acc', 'students', 'we', 'school']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([0, 4], 'Today was our first day：今天是他们在莫斯科的第一天——他们刚从旅馆出来。'), ([17, 18, 19, 20, 21], 'some famous places in Russia：要去的地方还没到，后面几段一处处出现。')],
    'p2': [([9, 10, 11], 'The Russian people：建博物馆的俄罗斯人民，画面里不另画人。'), ([17, 18, 19, 20, 21], 'their fight against the Nazis：只给词卡，画面不演战争；墙上只有一枚金星，不写年份。'), ([37, 38, 39, 40], 'stories about the war：讲解员站在展柜边讲；画面不演战争。')],
    'p3': [([15], 'reminds us：大厅里静下来，大家仰头看着这些“泪滴”。'), ([18, 19, 20], 'war is terrible：只给词卡，画面不演战争。'), ([22, 23, 24, 25, 26], 'peace does not come easily：大家仰着头，泪滴的光亮了一点——画面不另造和平的符号。')],
    'p4': [([1], 'At noon：中午，太阳正高。'), ([37], 'now：写日记的这时候——他坐在旅馆床边写今天的日记。')],
    'p5': [([3], 'last night：夜里——雨下在旅馆门前的街上。'), ([6], 'this morning：雨停了，天亮了，他走出门。'), ([8, 10, 12], 'the air was fresh and cool：雨后的街上飘着淡淡的雾气，他张开手深吸一口气。')],
    'p7': [([52], 'such a good experience：停在大家手拉手转圈、唱歌跳舞的这一刻。'), ([47], 'It：指这一天在学校的经历。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 两问改成选择（选词填空），1c 时间线改成配对（时段 ↔ 做的事，空照课本，答案照课文）；1a 看照片、1d 开放题不放
EX = {'ideas': [], 'tf': [],
      'notes': ['First day in Moscow', 'The Victory Museum', 'The glass “tears”', 'Lunch, dinner and a good night’s sleep', 'A fresh morning', 'The Moscow Metro and Red Square', 'A school visit'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read Vincent’s diary entries about his holiday. Then answer the questions. 1. What places did Vincent visit? 2. How did he feel during the trip?', 'zh': '读 Vincent 的日记，回答两个问题：他去了哪些地方？一路上感觉怎么样？',
         'items': [['1. What places did Vincent visit? ___', 'the Victory Museum, a restaurant near the park, the Moscow Metro, Red Square and a school', 'p2'],
                   ['2. How did he feel during the trip? ___', 'excited, sick during dinner, much better the next day and very happy at the school', 'p7']],
         'extra': ['the Great Wall, a museum in Beijing and a park', 'bored and tired all the time']},
        {'type': 'match', 'no': '1c', 'q': 'Read the diary entries again. Complete the timeline.', 'zh': '再读一遍日记，把时间线上的时段和那时做的事配起来（第一格课本已给出）。',
         'pairs': [['17 July · In the morning', 'went to the Victory Museum', 'p2'],
                   ['17 July · At noon', 'had lunch at a restaurant near the park; ate a lot of ice cream', 'p4'],
                   ['17 July · During dinner', 'didn’t feel like eating because he felt sick', 'p4'],
                   ['18 July · In the morning', 'took the Moscow Metro; went to Red Square', 'p6'],
                   ['18 July · In the afternoon', 'met a group of Russian students; played games, sang and danced', 'p7']]}],
      'no': {}, 'ex': '课本 1b、1c · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
