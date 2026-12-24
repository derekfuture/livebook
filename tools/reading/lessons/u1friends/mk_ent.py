# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段（Pauline）：新加坡，她家的院子
p = 'p1'
e(p, 0, 'pauline', 0, play=0)          # Hi：朝我们挥手
e(p, 1, 'pauline', 3, **NP); e(p, [2, 3], 'pauline', 3); e(p, 4, '', 5, **NP)
e(p, 5, 'pauline', 8, **NP); e(p, [6, 7, 8], 'pauline', 8)
e(p, 9, 'pauline', 9); e(p, 10, 'live', 12, **NP); e(p, 11, 'pauline', 12, ground='sg'); e(p, 12, 'sg', 12)
e(p, 13, 'pauline', 16, ground='family'); e(p, [14, 15, 16], 'family', 16)
e(p, 17, 'pauline', 17); e(p, 18, 'paulinePet', 20, **NP); e(p, [19, 20], 'pet', 20)
e(p, 21, 'parrot', 23, **NP); e(p, [22, 23], 'parrot', 23)
e(p, [24, 25], 'coco', 27); e(p, 26, '', 27, **NP); e(p, 27, 'coco', 27)
e(p, 28, 'coco', 28); e(p, 29, '', 30, **NP); e(p, 30, 'cocoSay', 32); e(p, 31, '', 32, **NP); e(p, 32, 'cocoSay', 32, **NP)
e(p, [33, 34, 35], 'tennis', 37); e(p, 36, '', 37, **NP); e(p, 37, 'tennis', 37)
e(p, 38, 'pauline', 38); e(p, 39, '', 41, **NP); e(p, 40, 'rally', 41); e(p, 41, 'tennis', 41)
e(p, 42, 'pauline', 44, ground='friends'); e(p, [43, 44], 'friends', 44)
e(p, [45, 46], 'bags', 46)
e(p, 47, '', 49, **NP); e(p, 48, '', 49, **NP); e(p, 49, 'paulineAsk', 53, **NP); e(p, 50, '', 53, **NP); e(p, 51, 'paulineAsk', 53, **NP); e(p, [52, 53], 'paulineAsk', 53)
E[p]['pins'] = {'pauline': 'Pauline Lee', 'family': 'family', 'friends': 'friends', 'coco': 'Coco', 'parrot': 'parrot', 'pet': 'pet', 'sg': 'Singapore', 'tennis': 'tennis'}
E[p]['pick'] = ['pauline', 'coco', 'parrot', 'pet', 'family', 'friends', 'tennis', 'sg']
# ── 第 2 段（Peter）：伦敦淡在后面，北京的院子在前面亮着
p = 'p2'
e(p, [0, 1], 'peter', 1, play=0)          # Hi there!：朝我们挥手
e(p, [2, 3], 'peter', 6); e(p, 4, '', 6, **NP); e(p, [5, 6], 'peter', 6)
e(p, 7, 'peter', 10, **NP); e(p, [8, 9, 10], 'peter', 10)
e(p, 11, 'peter', 13, **NP); e(p, 12, 'peter', 13, ground='london'); e(p, 13, 'london', 13)
e(p, 14, 'london', 16, ground='uk'); e(p, [15, 16], 'uk', 16)
e(p, 17, 'beijing', 17, ground='london')          # Now：北京（现在）亮，伦敦（以前）淡淡地亮
e(p, 18, 'peter', 21); e(p, 19, 'live2', 21, **NP); e(p, 20, 'peter', 21, ground='beijing'); e(p, 21, 'beijing', 21)
e(p, 22, 'peter', 24, ground='family2'); e(p, [23, 24], 'family2', 24)
e(p, [25, 26, 27], 'duck', 31); e(p, 28, '', 31, **NP); e(p, [29, 30, 31], 'duck', 31)
e(p, 32, '', 33, **NP)
e(p, [33, 34, 35], 'wall', 39); e(p, 36, '', 39, **NP); e(p, [37, 38, 39], 'wall', 39)
e(p, 40, 'peter', 40); e(p, 41, 'peter', 42, **NP); e(p, 42, '', 42, **NP); e(p, 43, '', 44, **NP)
e(p, 44, 'peter', 44); e(p, 45, 'strum', 47); e(p, [46, 47], 'guitar', 47)
e(p, [48, 49], '', 50, **NP); e(p, 50, 'peterAsk', 54, **NP); e(p, 51, '', 54, **NP); e(p, 52, 'peterAsk', 54, **NP); e(p, [53, 54], 'peterAsk', 54)
E[p]['pins'] = {'peter': 'Peter Brown', 'family2': 'family', 'london': 'London', 'uk': 'UK', 'beijing': 'Beijing', 'duck': 'Beijing roast duck', 'wall': 'the Great Wall', 'guitar': 'guitar'}
E[p]['pick'] = ['peter', 'family2', 'duck', 'guitar', 'uk', 'london', 'wall', 'beijing']
# 说明：paulinePet、paulineAsk、live、rally、cocoSay、peterAsk、live2、strum 和 pauline、coco、peter 指的是同一批物体（有的再加上她家、网球、吉他），
# 只是点画面时引擎按名字取词：名字留在 pauline、coco、peter 上，动词挂在别名上，点人弹出的才是他的名字。parrot、pet、coco 是同一只鹦鹉：Coco 这个名字读到以前，点它弹出 parrot 或 pet。
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([4], 'and 连起两个分句。'), ([26], '系动词：Her name is Coco.'), ([29], 'can 能、会：情态动词，后面跟动词原形 speak。'), ([31], 'some 一些：some Chinese 几句中文。'),
           ([36], '系动词：My favourite sport is tennis.'), ([39], 'often 经常：说常做的事。'), ([47], 'Do：助动词，帮着把句子变成问句。'), ([48], 'you：读帖子的人，就是我们；Pauline 转过来面向我们问。'), ([50], 'to：不定式符号，后面跟动词原形 be。')],
    'p2': [([4], '系动词：My name is Peter Brown.'), ([28], '系动词：My favourite food is …'), ([32], 'and 连起两个分句。'), ([36], '系动词：my favourite place is …'),
           ([42], 'music 音乐：他喜欢音乐，后面就弹起吉他。'), ([43], 'and 连起两个分句。'), ([48], 'Would：情态动词，would like to 比 want to 更客气。'), ([49], 'you：读帖子的人，就是我们；Peter 转过来面向我们问。'), ([51], 'to：不定式符号，后面跟动词原形 be。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（两人配照片板，题目照课本）、1c（表格改成选词填空，答案照课文；课文没写的格子不出题）；1a 是读前、1d 和 2a、2b 是开放的，不放
EX = {'ideas': [], 'tf': [],
      'notes': ['Pauline · 11:35 · About me: Singapore, my parrot Coco and tennis', 'Peter · 13:40 · About me: from London, now in Beijing'],
      'more': [
        {'type': 'match', 'no': '1b', 'q': 'Read the two students’ posts. Match the students with their photo boards.', 'zh': '读两个学生的帖子，把人和他的照片板配起来（照片板上的东西照课本 1a 的词）。',
         'pairs': [['Pauline', 'Photo board A: parrot · Singapore · tennis', 'p1'], ['Peter', 'Photo board B: guitar · the Great Wall · the UK · Beijing roast duck', 'p2']]},
        {'type': 'cloze', 'no': '1c', 'q': 'Read again and complete the table with the information from the posts.', 'zh': '再读一遍，用帖子里的信息完成表格（课文没写到的格子不填）。',
         'items': [['Age · Pauline: ___', '14', 'p1'], ['Age · Peter: ___', '13', 'p2'], ['Country · Pauline: ___', 'Singapore', 'p1'], ['Country · Peter: ___', 'the UK', 'p2'],
                   ['Family · Pauline: a ___ family', 'big', 'p1'], ['Pet · Pauline: a ___ (Coco)', 'parrot', 'p1'],
                   ['Favourite food · Peter: ___', 'Beijing roast duck', 'p2'], ['Favourite place · Peter: ___', 'the Great Wall', 'p2'],
                   ['Hobby · Pauline: ___', 'tennis', 'p1'], ['Hobby · Peter: music, playing the ___', 'guitar', 'p2']],
         'extra': ['London', 'Beijing']}],
      'no': {}, 'ex': '课本 1b、1c · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
