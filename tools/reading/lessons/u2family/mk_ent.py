# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段：Lily 站在书页上打招呼 → 爱尔兰的绿地、石墙、小屋长出来 → 一家人站进来 → 相框立起来，一家人定成照片 → 她跳进照片里自己的位置
p = 'p1'
e(p, 0, 'lily', 0, **NP); e(p, 1, 'lilyA', 2); e(p, 2, 'lily', 2); e(p, 3, 'lily', 4, ground='ireland'); e(p, 4, 'ireland', 4)
e(p, 5, 'lily', 5); e(p, 6, 'lilyLove', 9, **NP); e(p, [7, 8, 9], 'family', 9)
e(p, 10, 'photo', 14, **NP); e(p, [11, 12], 'frame', 14); e(p, 13, 'us', 14, ground='frame'); e(p, 14, 'us', 14)
e(p, 15, 'lily', 21, **NP); e(p, [16, 17], 'lily', 21); e(p, 18, 'hat', 21, ground='lily'); e(p, [19, 20, 21], 'hat', 21)
E[p]['pins'] = {'lily': 'Lily', 'frame': 'photo', 'hat': 'hat', 'ireland': 'Ireland'}
E[p]['pick'] = ['hat', 'lily', 'frame', 'ireland']
# ── 第 2 段：照片里说到谁，谁就活过来：爸爸出来和 Lily 打网球 → 回去单膝跪好、Sam 坐上他的膝盖 → Sam 在膝上下棋 → 妈妈和 Lily 夜里读书 → 爷爷奶奶站到爸爸身后、手搭在他肩上 → 狗跑到爷爷脚边
p = 'p2'
e(p, [0, 2, 3], 'dadA', 4); e(p, 4, 'dad', 4); e(p, 1, '', 4, **NP)
e(p, 5, 'dad', 7); e(p, 6, 'dad', 7); e(p, 7, 'dad', 7)
e(p, 8, 'dad', 8); e(p, 9, 'rally', 13); e(p, 10, 'dadPlay', 13, play=8); e(p, 11, 'tennis', 13); e(p, 12, 'lilyT', 13, ground='dad'); e(p, 13, 'lily', 13)
e(p, [14, 15, 16], 'samA', 21); e(p, 17, 'sam', 21); e(p, 18, '', 21, **NP); e(p, 19, 'sam', 21, ground='knee'); e(p, [20, 21], 'knee', 21)
e(p, 22, 'sam', 22); e(p, 23, '', 24, **NP); e(p, 24, 'sam', 24); e(p, 25, '', 25, **NP); e(p, 26, 'sam', 26); e(p, 27, 'samChess', 29); e(p, 28, 'samChess', 29, **NP); e(p, 29, 'chess', 29)
e(p, [30, 32, 33], 'mumA', 34); e(p, 34, 'mum', 34); e(p, 31, '', 34, **NP)
e(p, 35, 'mum', 36); e(p, 36, 'mum', 36); e(p, 37, '', 38, **NP); e(p, 38, 'mumKind', 38)
e(p, 39, 'mum', 39); e(p, 40, 'reading', 45); e(p, 41, 'reading', 45, play=39); e(p, 42, 'lilyR', 45, ground='mum'); e(p, 43, 'lily', 45); e(p, 44, 'night', 45); e(p, 45, 'night', 45)
e(p, [46, 48, 49], 'grandparents', 49); e(p, 47, '', 49, **NP); e(p, 50, 'grandpa', 50); e(p, 51, '', 52, **NP); e(p, 52, 'grandma', 52)
e(p, 53, 'grandparents', 56, **NP); e(p, 54, 'dad', 55); e(p, 55, 'dad', 56); e(p, 56, 'parents', 56, play=53)
e(p, 57, 'grandparents', 57); e(p, 58, 'dogA', 60, **NP); e(p, [59, 60], 'dogA', 60)
e(p, 61, 'dogA', 64); e(p, 62, 'dogA', 64); e(p, 63, '', 64, **NP); e(p, 64, 'dog', 64)
E[p]['pins'] = {'dad': 'Fred', 'mum': 'Jane', 'grandpa': 'Jack', 'grandma': 'Sarah', 'sam': 'Sam', 'dog': 'Oscar', 'lily': 'me', 'tennis': 'tennis', 'chess': 'chess'}
E[p]['pick'] = ['sam', 'dog', 'tennis', 'chess', 'dad', 'mum', 'grandpa', 'grandma', 'lily']
# ── 第 3 段：一家人都活过来，三个孙辈站到爷爷奶奶跟前（Lucy 从外面跑进来）；悄悄话先对 Lily，再对 Sam 和 Lucy；最后爷爷奶奶把三个都揽住，Lily 冲我们眨眼
p = 'p3'
e(p, [0, 1], 'grandparents', 1); e(p, 2, 'grandkids', 10, **NP); e(p, [3, 4], 'grandkids', 10)
e(p, 5, 'sam', 5); e(p, [6, 7], 'lucyA', 8); e(p, 8, 'lucy', 8); e(p, 9, '', 10, **NP); e(p, 10, 'lily', 10)
e(p, 11, 'grandparents', 13); e(p, 12, 'whisperLily', 13); e(p, 13, 'whisperLily', 13, play=11)
e(p, 14, 'lily', 17); e(p, 15, 'grandparents', 17); e(p, [16, 17], 'lily', 17)
e(p, 18, '', 18, **NP); e(p, 19, 'lily', 20); e(p, 20, 'lily', 20, **NP)
e(p, 21, 'grandparents', 22); e(p, 22, 'whisperAll', 25, play=21); e(p, [23, 24, 25], 'whisperAll', 25)
e(p, 26, 'grandkids', 29, ground='grandparents'); e(p, [27, 29], 'grandkids', 29); e(p, 28, '', 29, **NP)
E[p]['pins'] = {'sam': 'Sam', 'lucy': 'Lucy', 'grandparents': 'grandparents', 'lily': 'me'}
E[p]['pick'] = ['sam', 'lucy', 'lily', 'grandparents']
# 名字小标签点下去取“指它的第一个名词或代词”：所以 This、my dad、my little brother、a dog、my cousin 这些挂在别名（dadA、samA、mumA、dogA、lucyA、lilyA）上，
# 指的是同一个人或狗，标签点下去才是名字（Fred、Sam、Jane、Oscar、Lucy、Lily）。
# 别名：lilyLove、lilyT、lilyR、dadPlay、mumKind、parents、samChess、whisperLily、whisperAll 和 lily、dad、mum、grandparents、sam 指的是同一批人（或再加上手里的东西），
# 只是点画面时引擎按“第一个名词或代词”取词：名字留在 lily、dad……上，动作类的词挂在别名上，点人时弹出的才是他的名字。
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([0], 'Hi 打招呼：Lily 朝我们挥手。')],
    'p2': [([1], '系动词。'), ([18], 'is 在：Sam 在爸爸膝上（点 on 看位置）。'), ([23], '系动词。'), ([25], 'and 连接两个分句。'), ([31], '系动词。'), ([37], 'and 连接两个形容词。'), ([47], '系动词。'), ([51], 'and 连接两个名字。'), ([63], '系动词。')],
    'p3': [([9], 'and 连接最后一个：……和我。'), ([18], 'but 转折：他们这么说，但是……'), ([28], 'of：all of us 我们所有人。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（给照片里的人贴名字 → 名字和课文里的叫法配对）、1c（判断，原题五句，课本只要求圈 T/F）；1a、1d、2a、2b 是说和写，不放
EX = {'ideas': [],
      'tf': [['Fred is Jack and Sarah’s son.', True, 'p2'], ['Sam’s father often plays tennis with him.', False, 'p2'], ['Oscar is Lily’s pet dog.', False, 'p2'],
             ['Lily is Lucy’s cousin.', True, 'p3'], ['Lily thinks she is her grandparents’ favourite grandchild.', False, 'p3']],
      'notes': ['Hi, I’m Lily. Here’s a photo of my family.', 'Who’s who in the photo: Dad, Sam, Mum, my grandparents and Oscar', 'Three grandchildren and the same thing to all of us'],
      'more': [
        {'type': 'match', 'no': '1b', 'q': 'Read the text and label the people in the photo.', 'zh': '读课文，给照片里的人贴名字：把名字和课文里 Lily 对他们的叫法配起来。',
         'pairs': [['Lily', 'the one with the pink hat', 'p1'], ['Fred', 'my dad', 'p2'], ['Sam', 'my little brother', 'p2'], ['Jane', 'my mum', 'p2'], ['Jack and Sarah', 'my grandparents', 'p2'], ['Oscar', 'a dog', 'p2']]}],
      'no': {'tf': '1c'}, 'ex': '课本 1b、1c · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
