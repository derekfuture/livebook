# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段：滑板场
p = 'p1'
e(p, 0, 'xia', 0); e(p, 1, 'xia', 2, **NP); e(p, 2, 'skate', 2); e(p, [3, 4], '', 4, **NP)
e(p, 5, 'skaters', 6); e(p, 6, 'skaters', 6); e(p, 7, '', 8, **NP); e(p, 8, 'xia', 8); e(p, 9, 'we1', 9, play=9); e(p, 10, 'we1', 13, ground='park'); e(p, [11, 12, 13], 'park', 13)
e(p, [14, 15, 16], 'sign', 16)
e(p, [17, 18], 'board', 18); e(p, 19, '', 21, **NP); e(p, [20, 21], 'board', 21); e(p, 22, '', 25, **NP); e(p, [23, 24], 'boards', 25, **NP); e(p, 25, 'boards', 25)
e(p, 26, 'we1', 27); e(p, 27, 'we1', 27, play=27); e(p, [28, 29], 'we1', 29, **NP); e(p, 30, '', 32, **NP); e(p, 31, 'trick', 32, play=30); e(p, 32, 'trick', 32)
e(p, [33, 34], 'xiaTrick', 35); e(p, 35, '', 35, **NP); e(p, 36, 'xiaTrick', 35); e(p, 37, '', 37, **NP); e(p, 38, 'xiaTrick', 40, **NP); e(p, 39, 'xia', 40); e(p, 40, 'xiaTrick', 40, play=38)
e(p, 41, 'xia', 43); e(p, 42, 'xia', 43, **NP); e(p, 43, 'xia', 43)
e(p, 44, 'xia', 46); e(p, 45, 'xia', 46, **NP); e(p, 46, 'skate', 46); e(p, 47, 'skate', 51, **NP); e(p, 48, 'skate', 51); e(p, 49, 'xia', 51, play=47); e(p, [50, 51], 'xia', 51)
E[p]['pins'] = {'xia': 'I', 'skaters': 'friends', 'board': 'skateboard', 'park': 'park', 'boards': 'theirs'}
E[p]['pick'] = ['board', 'boards', 'xia', 'skaters', 'park']
# ── 第 2 段：Jenny 的一周 → 她家，健身 app
p = 'p2'
e(p, [0, 1], '', 1, **NP); e(p, [2, 3], '', 3, **NP); e(p, [4, 5, 6], '', 8, **NP); e(p, [7, 8], 'jRun', 8)
e(p, 9, 'jRun', 9); e(p, 10, 'jRun', 10, play=10); e(p, 11, 'jSwim', 11, play=11); e(p, 12, '', 14, **NP); e(p, 13, 'jenny', 14, play=13); e(p, 14, 'jenny', 14)
e(p, 15, '', 15, **NP); e(p, [16, 17, 18], '', 18, **NP); e(p, 19, '', 21, **NP); e(p, [20, 21], 'jenny', 21); e(p, [22, 23], '', 27, **NP)
e(p, 24, 'app', 27, play=24); e(p, [25, 26, 27], 'app', 27); e(p, 28, '', 30, **NP); e(p, 29, 'jenny', 30, play=28); e(p, 30, 'jenny', 30)
e(p, [31, 32], 'app', 32); e(p, 33, 'appRows', 35, play=31); e(p, 34, 'jenny', 35); e(p, 35, 'appRows', 35); e(p, 36, '', 37, **NP); e(p, 37, 'jenny', 37, play=35); e(p, [38, 39], 'appDays', 39)
e(p, 40, 'app', 44); e(p, 41, '', 44, **NP); e(p, 42, 'appBar', 44, play=40); e(p, [43, 44], 'appBar', 44)
e(p, [45, 46], 'jf', 46); e(p, 47, 'phones', 49, play=47); e(p, [48, 49], 'phones', 49); e(p, 50, 'jf', 50, **NP)
e(p, 51, 'together', 51); e(p, 52, 'together', 53, play=51); e(p, 53, 'together', 53); e(p, 54, '', 54, **NP); e(p, 55, 'together', 57); e(p, 56, 'together', 57, **NP); e(p, 57, 'together', 57); e(p, 58, 'together', 58)
E[p]['pins'] = {'jenny': 'me', 'app': 'app', 'jf': 'friends', 'jRun': 'I'}
E[p]['pick'] = ['app', 'jenny', 'jRun', 'jf']
# ── 第 3 段：学校棒球场
p = 'p3'
e(p, 0, 'steve', 0); e(p, 1, 'steve', 5, ground='club'); e(p, [2, 3, 4, 5], 'club', 5); e(p, 6, '', 6, **NP)
e(p, 7, 'steve', 9); e(p, 8, 'bat', 9, play=8); e(p, 9, 'bat', 9); e(p, [10, 11], '', 11, **NP)
e(p, [12, 13], 'bat', 15, **NP); e(p, 14, 'steve', 15); e(p, 15, 'bat', 15)
e(p, 16, 'ours', 19); e(p, 17, 'score', 19, play=16); e(p, [18, 19], 'score', 19)
e(p, [20, 21, 22], 'others', 22); e(p, 23, '', 24, **NP); e(p, 24, 'green0', 24, **NP); e(p, 25, '', 25, **NP); e(p, 26, 'steve', 27); e(p, 27, 'steve', 31, **NP)
e(p, 28, 'ours', 28); e(p, 29, '', 31, **NP); e(p, [30, 31], 'ours', 31)
e(p, 32, 'ours', 34); e(p, 33, 'wb', 38, **NP); e(p, 34, 'wb', 38, **NP); e(p, [35, 36, 37, 38], 'wb', 38); e(p, [39, 40], 'school', 40)
e(p, 41, 'ours', 43); e(p, 42, '', 43, **NP); e(p, 43, 'ours', 43, play=41); e(p, [44, 45], 'ours', 45, **NP)
e(p, 46, 'ours', 48, **NP); e(p, 47, 'ours', 48); e(p, 48, 'ours', 48, play=46); e(p, [49, 50], 'ours', 50); e(p, 51, '', 55, **NP)
e(p, 52, 'bat', 55, play=52); e(p, 53, 'ours', 55); e(p, [54, 55], 'bat', 55)
e(p, [56, 57], '', 58, **NP); e(p, 58, 'ours', 60, play=56); e(p, [59, 60], 'ours', 60)
e(p, 61, 'ours', 63); e(p, 62, '', 63, **NP); e(p, 63, 'ours', 63); e(p, 64, '', 66, **NP); e(p, [65, 66], 'ours', 66)
e(p, 67, '', 67, **NP); e(p, 68, 'ours', 68, ground='field'); e(p, 69, '', 69, **NP); e(p, 70, 'ours', 70, ground='field'); e(p, [71, 72], 'field', 72)
e(p, 73, 'ours', 74); e(p, 74, 'ours', 74, play=73); e(p, [75, 76, 77], 'ours', 77); e(p, 78, '', 80, **NP); e(p, 79, 'ours', 80); e(p, 80, 'win', 80, play=79); e(p, 81, '', 82, **NP); e(p, 82, 'lose', 82, play=81); e(p, [83, 84, 85], 'ours', 85)
E[p]['pins'] = {'steve': 'I', 'ours': 'team', 'others': 'teams', 'field': 'field'}
E[p]['pick'] = ['steve', 'ours', 'others', 'field']
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([3, 4], 'very much 非常：说喜欢的程度。'), ([7], 'and 连接 my friends 和 I。'), ([19], '系动词，连接主语和表语。'), ([22], 'and 再接一句：他们的也很酷。'), ([30], '不定式符号，和 do tricks 一起作宾语补足语。'), ([35], '系动词，连接主语和表语。'), ([37], 'but 转折：难，但是成功了就很棒。')],
    'p2': [([0, 1], 'this year 今年：说的是这一年的目标。'), ([2, 3], 'goal 目标：她今年想做到的事（to be really fit）。'), ([4, 5, 6], '系动词和不定式：my goal is to be …'), ([12], 'and 连接三件事：jog、swim、do sit-ups。'),
           ([15], 'But 转折：这些都做，但她最喜欢的是另一种。'), ([16, 17, 18], 'my favourite way 她最喜欢的方式：说的是后面的 to use an exercise app。'), ([19], 'way of doing 做……的方式。'), ([22, 23], '系动词和不定式：… is to use …'), ([28], '不定式符号：to work out 说用 app 的目的。'), ([36], '不定式符号：exercises to do 要做的练习。'), ([41], 'can 能。'), ([54], 'when 引出时间状语从句：一起健身的时候。')],
    'p3': [([6], 'so 引出结果：在棒球俱乐部，所以常打棒球。'), ([10, 11], 'quite often 相当经常：说多久打一次。'), ([23], '系动词，连接主语和表语。'), ([25], 'but 转折：别的队很棒，但是我们队最好。'), ([29], '系动词：ours 指一个队，用 is。'),
           ([42], 'also 也、还。'), ([51], 'and 把两件事连起来：keeps us fit、helps us play better。'), ([56, 57], 'Baseball 棒球这项运动；also 也、还。'), ([62], 'all of us 我们所有人。'), ([64], '系动词，连接主语和表语。'), ([67], 'both … and … ……和……都：在场上、在场下都是。'), ([69], 'both … and … 里的 and。'), ([78], 'and 再接一句。'), ([81], 'or 或者：赢或者输。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（三段的空，选词填空，选项就是题目给的三个）、1c（表格：多久一次、为什么喜欢，改成两组配对，答案照课文）；1d、2a–2c 开放题不放
EX = {'ideas': [], 'tf': [],
      'notes': ['Xia Tian: skateboarding', 'Jenny: an exercise app', 'Steve: baseball'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read three students’ accounts of their ways to keep fit. Fill in the blanks with use an exercise app, skateboarding, or play baseball.', 'zh': '读三个学生讲自己怎么健身，用 use an exercise app、skateboarding、play baseball 填空。',
         'items': [['Xia Tian: I like ___ very much.', 'skateboarding', 'p1'], ['Jenny: My favourite way of keeping fit is to ___ to work out.', 'use an exercise app', 'p2'], ['Steve: I’m in my school’s baseball club, so I ___ quite often.', 'play baseball', 'p3']]},
        {'type': 'match', 'no': '1c', 'q': 'Read the accounts again and complete the table.', 'zh': '再读一遍，完成表格的第一列：每个人多久做一次（How often he / she does it）。',
         'pairs': [['Xia Tian', 'twice a week', 'p1'], ['Jenny', 'every day', 'p2'], ['Steve', 'quite often (practises three times a week)', 'p3']]},
        {'type': 'match', 'no': '1c', 'q': 'Read the accounts again and complete the table.', 'zh': '再读一遍，完成表格的第二列：为什么喜欢（Why he / she likes it）。',
         'pairs': [['Xia Tian', 'It keeps him fit, and he feels great once he succeeds.', 'p1'], ['Jenny', 'The app gives her exercises every day and shows her progress. She has fun with her friends.', 'p2'], ['Steve', 'It keeps them fit, helps them play better and builds team spirit.', 'p3']]}],
      'no': {}, 'ex': '课本 1b、1c · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
