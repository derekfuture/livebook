# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground，只给介词）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段（Tom）：镜子前
p = 'p1'
e(p, R(0, 3), '', 7, **NP); e(p, 4, 'rAlike', 7); e(p, [5, 6], '', 7, **NP); e(p, 7, 'rAlike', 7)
e(p, R(8, 13), '', 17, **NP); e(p, 14, 'rDiff', 17); e(p, [15, 16], '', 17, **NP); e(p, 17, 'rDiff', 17)
e(p, R(18, 21), '', 21, **NP)
e(p, 22, '', 27, **NP); e(p, 23, 'rFriends', 27); e(p, 24, '', 27, **NP); e(p, 25, 'rAlike', 25); e(p, 26, 'rFriends', 27, **NP); e(p, 27, 'rDiff', 27)
E[p]['pins'] = {'rAlike': 'friends', 'rDiff': 'friends'}
E[p]['pick'] = ['rAlike', 'rDiff']
# ── 第 2 段（Matt）：镜子前 → 羽毛球馆
p = 'p2'
e(p, 0, 'matt', 8); e(p, 1, 'matt', 8, **NP); e(p, R(2, 4), 'stephR', 8); e(p, 5, '', 8, **NP); e(p, 6, 'stephR', 8, ground='mirror'); e(p, [7, 8], 'mirror', 8)
e(p, 9, 'matt', 16); e(p, 10, '', 16, **NP); e(p, 11, 'matt', 16, **NP); e(p, 12, 'matt', 16); e(p, 13, '', 16, **NP); e(p, 14, 'steph', 16, play=13); e(p, [15, 16], 'steph', 16)
e(p, [17, 18, 19], 'steph', 23); e(p, 20, '', 23, **NP); e(p, R(21, 23), 'steph', 23)
e(p, 24, 'pair', 28); e(p, 25, '', 28, **NP); e(p, 26, 'pair', 28, play=24); e(p, 27, 'pair', 28, **NP); e(p, 28, 'pair', 28)
e(p, 29, '', 35, **NP); e(p, 30, 'pair', 35); e(p, 31, 'pair', 35, **NP); e(p, [32, 33], 'rackets', 35); e(p, 34, '', 35, **NP); e(p, 35, 'rackets', 35)
e(p, [36, 37], '', 41, **NP); e(p, [38, 39], 'pair', 41); e(p, 40, 'pair', 41, **NP); e(p, 41, 'court', 41)
e(p, 42, 'steph', 48); e(p, 43, 'steph', 48, play=42); e(p, 44, 'court', 48); e(p, 45, 'steph', 48, play=42); e(p, 46, '', 48, **NP); e(p, 47, 'matt', 48); e(p, 48, '', 48, **NP)
e(p, 49, '', 54, **NP); e(p, 50, 'steph', 54); e(p, 51, 'chips', 54); e(p, 52, 'board', 54, play=49); e(p, [53, 54], 'chips', 54)
e(p, [55, 56], '', 57, **NP); e(p, 57, 'chips', 57)
e(p, 58, 'matt', 63); e(p, [59, 60], 'matt', 63, play=58); e(p, 61, '', 63, **NP); e(p, 62, 'matt', 63); e(p, 63, 'practice', 63, play=61)
e(p, [64, 65], '', 70, **NP); e(p, 66, 'matt', 70); e(p, [67, 68], 'board', 70, play=64); e(p, 69, '', 70, **NP); e(p, 70, 'court', 70)
E[p]['pins'] = {'matt': 'I', 'steph': 'Stephen', 'stephR': 'friend', 'mirror': 'mirror', 'chips': 'matches', 'court': 'badminton'}
E[p]['pick'] = ['steph', 'stephR', 'matt', 'mirror', 'chips', 'court']
# ── 第 3 段（Matt）：读书角
p = 'p3'
e(p, 0, 'steph', 7); e(p, 1, '', 7, **NP); e(p, 2, 'matt', 7); e(p, 3, '', 7, **NP); e(p, R(4, 7), 'pair', 7)
e(p, 8, 'steph', 13); e(p, 9, '', 13, **NP); e(p, [10, 11], 'pair', 13); e(p, 12, 'matt', 13, ground='steph'); e(p, 13, 'matt', 13)
e(p, 14, '', 18, **NP); e(p, 15, 'pair', 18); e(p, 16, '', 18, **NP); e(p, [17, 18], 'rackets', 18, **NP)
e(p, 19, 'pair', 22); e(p, 20, 'pair', 22, **NP); e(p, 21, 'books', 22); e(p, 22, 'pair', 22)
e(p, 23, 'matt', 30); e(p, 24, 'matt', 30, **NP); e(p, 25, 'histM', 30); e(p, [26, 27], 'hist', 30); e(p, 28, 'hist', 30, **NP); e(p, 29, 'steph', 30); e(p, 30, '', 30, **NP)
e(p, 31, '', 37, **NP); e(p, 32, 'steph', 37); e(p, 33, 'steph', 37, **NP); e(p, R(34, 37), 'novels', 37)
e(p, 38, 'pair', 45); e(p, 39, '', 45, **NP); e(p, 40, 'swapB', 45, play=38); e(p, [41, 42], 'swapB', 45); e(p, 43, 'pair', 45, ground='swapB'); e(p, [44, 45], 'pair', 45)
E[p]['pins'] = {'matt': 'I', 'steph': 'Stephen', 'hist': 'books', 'novels': 'novels', 'swapB': 'books'}
E[p]['pick'] = ['swapB', 'novels', 'hist', 'steph', 'matt']
# ── 第 4 段（Diana）：镜子前 → 迎新会
p = 'p4'
e(p, 0, 'diana', 2); e(p, 1, '', 2, **NP); e(p, 2, 'diana', 2, play=0)
e(p, 3, '', 11, **NP); e(p, 4, 'diana', 11); e(p, 5, 'friends2', 8); e(p, 6, 'friends2', 8, **NP); e(p, 7, '', 8, **NP); e(p, 8, 'friends2', 8); e(p, 9, 'diana', 11, **NP); e(p, [10, 11], 'diana', 11)
e(p, 12, 'diana', 24); e(p, 13, '', 24, **NP); e(p, 14, 'trio', 24); e(p, 15, '', 19, **NP); e(p, 16, 'trio', 19, play=14); e(p, R(17, 19), 'trio', 19)
e(p, 20, '', 24, **NP); e(p, 21, 'trio', 24, play=20); e(p, 22, 'trio', 24, ground='trio'); e(p, [23, 24], 'trio', 24)
e(p, [25, 26], '', 31, **NP); e(p, 27, 'diana', 31); e(p, 28, '', 31, **NP); e(p, R(29, 31), 'diana', 31)
e(p, 32, '', 39, **NP); e(p, R(33, 37), 'lei', 39); e(p, 38, '', 39, **NP); e(p, 39, 'lei', 39)
e(p, 40, 'lei', 47); e(p, 41, 'lei', 47, **NP); e(p, R(42, 44), 'laugh', 47); e(p, 45, '', 47, **NP); e(p, 46, 'laugh', 47); e(p, 47, '', 47, **NP)
e(p, [48, 49], 'lei', 50, ground='diana'); e(p, 50, 'lei', 50)
e(p, 51, 'diana', 55); e(p, 52, '', 55, **NP); e(p, R(53, 55), 'diana', 55, play=51)
e(p, 56, '', 64, **NP); e(p, 57, 'diana', 64); e(p, 58, '', 64, **NP); e(p, 59, 'meet', 64, play=59); e(p, [60, 61], 'crowd', 64); e(p, [62, 63], '', 64, **NP); e(p, 64, 'meet', 64)
E[p]['pins'] = {'diana': 'I', 'lei': 'Yuan Lei', 'friends2': 'friends', 'crowd': 'people'}
E[p]['pick'] = ['lei', 'diana', 'friends2', 'crowd']
# ── 第 5 段（Diana）：做功课的桌边
p = 'p5'
e(p, 0, 'diana', 5); e(p, 1, '', 5, **NP); e(p, [2, 3], 'yongContext', 5); e(p, [4, 5], 'yongBox', 5, viz='yong')          # Zhang Yong 两个词：画面里点他接在整身盒子上（见 scenes.js LESSON_ENTS），亮起来靠 viz
e(p, 6, 'yongContext', 13); e(p, [7, 8], '', 13, **NP); e(p, 9, 'yongContext', 13); e(p, 10, '', 13, **NP); e(p, 11, 'yongContext', 13, play=11); e(p, [12, 13], 'yongContext', 13)
e(p, [14, 15], '', 22, **NP); e(p, 16, 'yongContext', 22); e(p, 17, 'yongContext', 22, **NP); e(p, 18, 'diana', 22); e(p, 19, '', 22, **NP); e(p, 20, 'wrong', 22, play=18); e(p, [21, 22], 'wrong', 22)
e(p, 23, 'diana', 29); e(p, 24, '', 29, **NP); e(p, [25, 26], 'diana', 29); e(p, 27, '', 29, **NP); e(p, 28, 'yongContext', 29); e(p, 29, '', 29, **NP)
e(p, 30, '', 38, **NP); e(p, 31, 'diana', 38); e(p, 32, '', 38, **NP); e(p, 33, 'diana', 38); e(p, 34, '', 38, **NP); e(p, 35, 'yongContext', 38, **NP); e(p, R(36, 38), 'yongContext', 38)
E[p]['pins'] = {'diana': 'I', 'yongBox': 'Zhang Yong', 'wrong': 'mistake'}
E[p]['pick'] = ['wrong', 'yongBox', 'diana']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([0, 1, 9, 10, 11], 'some people / some other people：泛指持不同看法的人，画面不另画人；他们的看法由镜子里的朋友演出来。'), ([18, 19, 20, 21], 'What do you think?：Tom 转过来问读帖子的人——你。')],
    'p2': [([9], 'You：泛指任何人，挂在 Matt 身上。')],
    'p4': [([12, 13], 'I think …：Diana 说出自己的看法，三个人围成一小圈。')],
    'p5': [([14, 15], 'especially when …：尤其是在他觉得她做错的时候——他就直接指出来。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1c 五人配描述（原题配对）；1d 第 1–5 题改成选择（选答案填进空里，答案照课文）；1a、1d 第 6 题、1e 开放题不放
EX = {'ideas': [], 'tf': [],
      'notes': ['Tom’s question: similar or different?', 'Matt: a good friend is like a mirror', 'Matt: similar in other ways', 'Diana: friends who are different make me better', 'Diana: an honest friend'],
      'more': [
        {'type': 'match', 'no': '1c', 'q': 'Match the people with the descriptions.', 'zh': '把人和描述配起来。',
         'pairs': [['Matt', 'reads more history books', 'p3'], ['Stephen', 'reads a lot of novels', 'p3'], ['Diana', 'is kind of shy', 'p4'],
                   ['Yuan Lei', 'helps a friend become more outgoing', 'p4'], ['Zhang Yong', 'gives direct opinions', 'p5']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Read the posts again and answer the questions.', 'zh': '再读一遍帖子，给每个问题选出答案（第 6 题开放，不放）。',
         'items': [['1. Why does Matt think that a good friend is like a mirror? ___', 'Because you can understand people by knowing their friends.', 'p2'],
                   ['2. Why is Matt getting better at badminton? ___', 'Because Stephen plays better and always wins, so Matt tries harder when he practises.', 'p2'],
                   ['3. In what ways is Stephen similar to Matt? ___', 'They both love sport and reading, and Stephen is as serious as Matt.', 'p3'],
                   ['4. How is Yuan Lei different from Diana? ___', 'Diana is kind of shy, but Yuan Lei is outgoing.', 'p4'],
                   ['5. Why is Diana glad to have an honest friend? ___', 'Because Zhang Yong is not afraid to give his opinion when he thinks she is making a mistake.', 'p5']],
         'extra': ['Because Stephen always loses their matches.', 'Yuan Lei is kind of shy, but Diana is outgoing.']}],
      'no': {}, 'ex': '课本 1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
