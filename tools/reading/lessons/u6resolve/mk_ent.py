# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：跨年夜，书桌前
p = 'p1'
e(p, R(0, 3), '', 6, **NP); e(p, [4, 5], 'nb', 6); e(p, 6, '', 6, **NP)
e(p, [7, 8], 'nb', 16); e(p, 9, '', 16, **NP); e(p, [10, 11], 'hero', 13); e(p, 12, '', 16, **NP); e(p, 13, 'hero', 14); e(p, 14, 'nb', 16, play=11); e(p, 15, '', 16, **NP); e(p, 16, 'hero', 16)
e(p, 17, 'hero', 19); e(p, 18, 'nb', 19, play=17); e(p, 19, 'nb', 19); e(p, 20, '', 23, **NP); e(p, 21, 'hero', 23, play=21); e(p, 22, 'hero', 23); e(p, 23, '', 23, **NP)
e(p, R(24, 29), '', 32, **NP); e(p, [30, 31], 'cal', 32); e(p, 32, 'nb', 32)
e(p, [33, 34], '', 47, **NP); e(p, 35, '', 39, **NP); e(p, 36, 'cal', 39); e(p, [37, 38], '', 39, **NP); e(p, 39, 'cal', 39); e(p, [40, 41, 42], '', 44, **NP); e(p, [43, 44], 'cal', 44)
e(p, 45, '', 47, **NP); e(p, 46, 'nb', 47, play=45); e(p, 47, 'nb', 47)
E[p]['pins'] = {'hero': 'people', 'nb': 'resolution'}
E[p]['pick'] = ['hero', 'nb']
# ── 第 2 段：一月。卡片先上板（打算），东西再落进房间（真做了）
p = 'p2'
e(p, 0, 'nb', 4); e(p, R(1, 4), '', 4, **NP); e(p, R(5, 9), '', 9, **NP); e(p, [10, 11], '', 22, **NP)
e(p, 12, '', 13, **NP); e(p, 13, 'hero', 13); e(p, 14, '', 22, **NP); e(p, 15, 'cHealth', 22, play=15); e(p, 16, '', 18, **NP); e(p, 17, 'shoes', 18, play=17); e(p, 18, 'shoes', 18, **NP)
e(p, 19, '', 22, **NP); e(p, 20, 'fruit', 22, play=20); e(p, [21, 22], 'fruit', 22, **NP)
e(p, 23, '', 31, **NP); e(p, 24, 'cards', 31); e(p, R(25, 31), '', 31, **NP)
e(p, 32, 'hero', 34); e(p, [33, 34], '', 34, **NP); e(p, 35, 'hero', 38); e(p, [36, 37, 38], 'board', 38, **NP)
e(p, 39, 'hobby', 46, play=39); e(p, 40, 'hobby', 46, **NP); e(p, 41, '', 46, **NP); e(p, 42, 'hobby', 46); e(p, 43, '', 46, **NP); e(p, 44, 'easel', 44, play=44); e(p, 45, '', 46, **NP); e(p, 46, 'camera', 46)
e(p, [47, 48], '', 53, **NP); e(p, 49, 'cards', 53); e(p, R(50, 53), '', 53, **NP)
e(p, 54, 'hero', 58); e(p, 55, '', 58, **NP); e(p, 56, 'hero', 58, play=56); e(p, 57, '', 58, **NP); e(p, 58, 'hero', 58); e(p, 59, '', 60, **NP); e(p, 60, 'books3', 60)
e(p, [61, 62], '', 72, **NP); e(p, 63, '', 64, **NP); e(p, 64, 'hero', 64); e(p, 65, '', 68, **NP); e(p, 66, 'cPlan', 68, play=66); e(p, 67, '', 72, **NP); e(p, 68, 'sheet', 72, play=68)
e(p, [69, 70, 71], '', 72, **NP); e(p, 72, 'sheet', 72)
E[p]['pins'] = {'hero': 'student', 'easel': 'painting', 'camera': 'photography', 'sheet': 'plan', 'cards': 'resolutions'}
E[p]['pick'] = ['hero', 'easel', 'camera', 'sheet', 'cards']
# ── 第 3 段：挂历翻过几个月，东西落灰；书摞高得离谱；卡片淡下去
p = 'p3'
e(p, R(0, 2), '', 3, **NP); e(p, 3, 'things', 3); e(p, 4, '', 10, **NP); e(p, 5, 'cards', 10); e(p, R(6, 10), '', 10, **NP)
e(p, 11, 'hero', 15); e(p, [12, 13], 'things', 15, **NP); e(p, 14, 'things', 15, play=11); e(p, 15, 'things', 15)
e(p, R(16, 21), '', 22, **NP); e(p, 22, 'things', 22)
e(p, [23, 24], '', 31, **NP); e(p, 25, 'tower', 31); e(p, [26, 27], '', 31, **NP); e(p, [28, 29], 'tower', 31, **NP); e(p, 30, '', 31, **NP); e(p, 31, 'hero', 31, **NP)
e(p, [32, 33], '', 38, **NP); e(p, 34, 'hero', 38); e(p, 35, '', 38, **NP); e(p, 36, 'cards', 38, play=33); e(p, 37, '', 38, **NP); e(p, 38, 'cards', 38)
E[p]['pins'] = {'hero': 'people', 'cards': 'resolutions'}
E[p]['pick'] = ['hero', 'cards']
# ── 第 4 段：重新来过
p = 'p4'
e(p, 0, '', 4, **NP); e(p, 1, 'things', 4, play=0); e(p, 2, '', 4, **NP); e(p, 3, 'cards', 4); e(p, 4, 'things', 4, **NP)
e(p, 5, 'hero', 10); e(p, [6, 7], '', 10, **NP); e(p, 8, 'hero', 10, play=7); e(p, 9, 'cards', 10); e(p, 10, 'hero', 10, **NP)
e(p, 11, '', 19, **NP); e(p, [12, 13], 'hero', 19, play=12); e(p, 14, '', 19, **NP); e(p, 15, 'tower', 19); e(p, 16, '', 19, **NP); e(p, 17, 'tower', 19, **NP); e(p, 18, '', 19, **NP); e(p, 19, 'hero', 19, **NP)
e(p, 20, '', 32, **NP); e(p, 21, 'tower', 32, play=20); e(p, 22, '', 32, **NP); e(p, 23, 'tower', 32); e(p, [24, 25], '', 32, **NP); e(p, R(26, 30), 'tower', 32, **NP); e(p, 31, '', 32, **NP); e(p, 32, 'hero', 32)
e(p, [33, 34], '', 36, **NP); e(p, 35, 'weeks', 36, play=33); e(p, 36, 'weeks', 36); e(p, [37, 38], '', 42, **NP); e(p, 39, 'hero', 42); e(p, 40, 'week1', 42, play=40); e(p, 41, '', 42, **NP); e(p, 42, 'tower', 42)
e(p, [43, 44], '', 51, **NP); e(p, 45, 'hero', 51); e(p, [46, 47, 48], '', 51, **NP); e(p, 49, 'cards', 51, **NP); e(p, 50, '', 51, **NP); e(p, 51, 'cards', 51)
e(p, 52, 'nb', 53, play=52); e(p, [53, 54], 'list', 54)
e(p, 55, '', 61, **NP); e(p, 56, 'talk', 61, play=56); e(p, [57, 58, 59, 60], '', 61, **NP); e(p, 61, 'mom', 61); e(p, 62, '', 63, **NP); e(p, 63, 'friends', 63)
e(p, 64, 'mom', 67, play=64); e(p, 65, 'famFriends', 67); e(p, 66, '', 67, **NP); e(p, 67, 'bubbles', 67, play=64); e(p, 68, 'hero', 68); e(p, [69, 70], '', 71, **NP); e(p, 71, 'cal', 71)
e(p, [72, 73], '', 79, **NP); e(p, 74, 'nb', 79); e(p, [75, 77, 78], 'nb', 79, **NP); e(p, 76, '', 79, **NP); e(p, 79, 'nb', 79, play=72)
e(p, 80, '', 86, **NP); e(p, [81, 83, 84], 'strip', 86, **NP); e(p, 82, '', 86, **NP); e(p, 85, 'strip', 86, **NP); e(p, 86, 'nb', 86)
E[p]['pins'] = {'hero': 'you', 'mom': 'family', 'tower': 'goal', 'weeks': 'mini-goals', 'cards': 'resolutions', 'nb': 'resolutions'}
E[p]['pick'] = ['hero', 'mom', 'tower', 'weeks', 'cards']          # 本子这时在他手里，点到的是人

# 画面里能点、有名字的东西：只有叫它这个名字的词挂它本身，别的词挂 Context（照样亮它，点画面只弹它的名字）
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1c 四段配用意（原题，A–D 照课本）；1d 思维导图改成选词填空，空照课本、答案照课文；1a、1e 开放题不放；1b（句子放回原位）活页里已经放回去读
EX = {'ideas': [],
      'tf': [],
      'notes': ['To introduce the meaning of a resolution', 'To list some popular resolutions', 'To explain why some people fail to keep resolutions', 'To give advice on how to achieve resolutions'],
      'more': [
        {'type': 'match', 'no': '1c', 'q': 'Read the text again and match each paragraph with its main purpose.', 'zh': '再读一遍课文：把每一段和它的用意配对。',
         'pairs': [['Paragraph 1', 'To introduce the meaning of a resolution.', 'p1'], ['Paragraph 2', 'To list some popular resolutions.', 'p2'], ['Paragraph 3', 'To explain why some people fail to keep resolutions.', 'p3'], ['Paragraph 4', 'To give advice on how to achieve resolutions.', 'p4']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Complete the mind map with the information from the text.', 'zh': '用课文里的信息把思维导图填完整（改成选词填空）。',
         'items': [['meaning: a promise that ___', 'you make to yourself', 'p1'],
                   ['most common kind: ___', 'a New Year’s resolution', 'p1'],
                   ['when to make it: ___', 'the start of the year', 'p1'],
                   ['resolutions can be about: ___ (exercise more, eat more healthily)', 'physical health', 'p2'],
                   ['resolutions can be about: ___ (take up a hobby)', 'learning new things', 'p2'],
                   ['resolutions can be about: ___ (become more confident or organized)', 'self-improvement', 'p2'],
                   ['reasons why people hardly keep resolutions: the resolutions may be ___', 'too difficult to keep', 'p3'],
                   ['reasons why people hardly keep resolutions: people just ___', 'forget about them', 'p3'],
                   ['how to make resolutions work: make sure your resolution is ___', 'possible to achieve', 'p4'],
                   ['how to make resolutions work: try to set ___ to help you achieve your resolution', 'mini-goals', 'p4'],
                   ['how to make resolutions work: ___', 'write them down', 'p4'],
                   ['how to make resolutions work: talk about them with ___', 'your family and friends', 'p4']],
         'extra': ['one thing in common', 'good reasons']}],
      'no': {}, 'ex': '课本 1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
