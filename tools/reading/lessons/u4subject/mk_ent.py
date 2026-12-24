# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段（Mike）：加拿大的学校
p = 'p1'
e(p, 0, 'mike', 2, **NP); e(p, [1, 2], 'mike', 2); e(p, 3, 'mike', 4, ground='canada'); e(p, 4, 'canada', 4)
e(p, 5, 'mike', 7, **NP); e(p, [6, 7], 'mike', 7); e(p, [8, 9], '', 9, **NP)
e(p, 10, 'mike', 11); e(p, 11, 'mRooms', 21)          # study：一门门课的教室一间间亮起来（再演一遍从 study 开始）
for i, k in zip(range(12, 19), ['mMaths', 'mMusic', 'mFrench', 'mHistory', 'mEnglish', 'mIT', 'mScience']): e(p, i, k, i)
e(p, 19, 'mRooms', 21, **NP); e(p, 20, 'mGym', 21, play=20); e(p, 21, 'mGym', 21)
e(p, [22, 23, 24], 'mMusic', 26); e(p, 25, '', 26, **NP); e(p, 26, 'mMusic', 26)
e(p, 27, 'musicClass', 31); e(p, [28, 29], 'musicClass', 31); e(p, 30, '', 31, **NP); e(p, 31, 'musicClass', 31)
e(p, 32, '', 39, **NP); e(p, 33, 'us', 33); e(p, 34, 'songs', 39); e(p, [35, 36, 37], '', 39, **NP); e(p, [38, 39], 'songs', 39)
e(p, 40, 'mMusic', 40); e(p, 41, '', 44, **NP); e(p, 42, 'mike', 44); e(p, [43, 44], 'mike', 44)
e(p, 45, 'teacher', 47); e(p, 46, 'mMusic', 47); e(p, 47, 'teacher', 47); e(p, 48, '', 49, **NP); e(p, 49, 'teacher', 49)
e(p, 50, 'teacher', 50); e(p, 51, 'handover', 58); e(p, 52, 'us', 58); e(p, 53, 'playing', 58); e(p, [54, 55, 56, 57, 58], 'instruments', 58)
e(p, 59, 'mike', 59); e(p, 60, 'mike', 67, **NP); e(p, 61, '', 64, **NP); e(p, 62, 'singer', 67, **NP); e(p, [63, 64], 'singer', 67); e(p, [65, 66, 67], 'future1', 67)
e(p, [68, 69], 'mikeAsk', 70, **NP); e(p, 70, '', 70, **NP)
e(p, 71, 'mikeAsk', 74, **NP); e(p, [72, 73], '', 74, **NP); e(p, 74, 'mikeAsk', 74, **NP)
e(p, 75, 'mikeAsk', 80, **NP); e(p, [76, 77, 78, 79, 80], '', 80, **NP)
E[p]['pins'] = {'mike': 'I', 'mMusic': 'music', 'teacher': 'teacher', 'canada': 'Canada', 'instruments': 'instruments', 'us': 'we us', 'songs': 'songs',
                'mMaths': 'maths', 'mFrench': 'French', 'mHistory': 'history', 'mEnglish': 'English', 'mIT': 'IT', 'mScience': 'science', 'mGym': 'gym'}
E[p]['pick'] = ['instruments', 'songs', 'teacher', 'mike', 'us', 'canada', 'mMaths', 'mMusic', 'mFrench', 'mHistory', 'mEnglish', 'mIT', 'mScience', 'mGym']
# ── 第 2 段（Binbin）：转台转半圈，中国的学校
p = 'p2'
e(p, 0, 'binbin', 2, **NP); e(p, 1, 'binbin', 2, ground='china'); e(p, 2, 'china', 2)
e(p, [3, 4], '', 4, **NP); e(p, 5, 'binbin', 6); e(p, 6, 'cRooms', 15, **NP); e(p, 7, 'cRooms', 15); e(p, 8, 'cRooms', 15)
for i, k in zip([9, 10, 11, 12, 13, 15], ['cChinese', 'cHistory', 'cMaths', 'cEnglish', 'cPE', 'cIT']): e(p, i, k, i)
e(p, 14, 'cRooms', 15, **NP)
e(p, 16, 'binbin', 17); e(p, 17, 'cRooms', 17, **NP); e(p, [18, 19, 20], 'cRooms', 17)
e(p, 21, 'cMaths', 25); e(p, [22, 23], 'cMaths', 25); e(p, 24, '', 25, **NP); e(p, 25, 'cMaths', 25)
e(p, 26, 'binbin', 26); e(p, 27, 'cMaths', 28, **NP); e(p, 28, 'cMaths', 28)
e(p, 29, 'numbers', 33); e(p, [30, 31], 'binbin', 33); e(p, 32, 'binbin', 33, ground='numbers'); e(p, 33, 'numbers', 33)
e(p, 34, 'we2', 34); e(p, 35, 'we2', 41); e(p, [36, 37], '', 41, **NP); e(p, 38, 'we2', 41, play=38); e(p, 39, 'we2', 41, play=38); e(p, [40, 41], 'board', 41)
e(p, 42, 'mathsClass', 43, ground='cMaths'); e(p, 43, 'mathsClass', 43)
e(p, 44, 'board', 47); e(p, 45, '', 51, **NP); e(p, 46, 'magic', 51, **NP); e(p, 47, 'magic', 51, play=44)
e(p, [48, 49], '', 51, **NP); e(p, [50, 51], 'mathsClass', 51)
e(p, 52, 'cMaths', 52); e(p, 53, '', 55, **NP); e(p, [54, 55], 'useful', 58, play=55); e(p, 56, 'life', 58, ground='useful'); e(p, [57, 58], 'life', 58)
e(p, 59, '', 61, **NP); e(p, 60, 'binbin', 60); e(p, 61, 'binbin', 68, **NP); e(p, 62, '', 65, **NP); e(p, 63, 'scientist', 68, **NP); e(p, [64, 65], 'scientist', 68); e(p, [66, 67, 68], 'future2', 68)
E[p]['pins'] = {'binbin': 'I', 'cMaths': 'maths', 'china': 'China', 'we2': 'We', 'numbers': 'numbers',
                'cChinese': 'Chinese', 'cHistory': 'history', 'cEnglish': 'English', 'cPE': 'PE', 'cIT': 'IT'}
E[p]['pick'] = ['numbers', 'binbin', 'we2', 'china', 'cChinese', 'cHistory', 'cMaths', 'cEnglish', 'cPE', 'cIT']
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([8, 9], 'this year 今年：说时间，画面里不单独演。'), ([25, 30, 48], '系动词 is：连起主语和表语。'), ([32], 'and 连起两个理由：课好玩，而且学很多新歌。'),
           ([35, 36, 37], 'a lot of 许多：画面里是一首首新歌（谱架上的歌），不单独亮。'), ([41], 'always 总是：说一直都这样。'), ([61], 'to：不定式符号，后面跟动词原形 be。'),
           ([70, 73], 'you：读帖子的人，就是我们；Mike 面向我们问。'), ([72], 'do：助动词，帮着构成问句。'), ([76, 77, 78], 'your favourite class：问的是读帖子的人（我们）的课。'), ([79, 80], 'and why? 问完“是什么”，再问“为什么”。')],
    'p2': [([3, 4], 'this term 这学期：说时间，画面里不单独演。'), ([24], '系动词 is：连起主语和表语。'), ([36, 37], 'how to …：怎样做某事。'), ([45], 'feels：系动词，后面接 like magic（像魔法一样）。'),
           ([48, 49], 'and 连起两个谓语：feels like magic 和 is really fun。'), ([53], '系动词 is：连起主语和表语。'), ([59], 'and 连起两个分句：数学很有用，而且我将来想当科学家。'), ([62], 'to：不定式符号，后面跟动词原形 be。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（划出每人有的科目 → 每门科目是谁的帖子里写到的，选择）、1c（表格改成选词填空）、1d 第 1–3 题（改成选词填空；第 4 题开放，不放）；原题问句不改
EX = {'ideas': [], 'tf': [],
      'notes': ['Mike · Canada · My favourite subject is music', 'Binbin · China · My favourite subject is maths'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the message board about the students’ favourite subjects. Underline all the school subjects each student has.', 'zh': '每门科目写在谁的帖子里？选 Mike、Binbin 或 both（两个人都有）。gym 和 PE 都是体育课，按帖子里写的词来选。',
         'items': [['maths: ___', 'both', 'p1'], ['music: ___', 'Mike', 'p1'], ['French: ___', 'Mike', 'p1'], ['history: ___', 'both', 'p1'], ['English: ___', 'both', 'p1'],
                   ['IT: ___', 'both', 'p1'], ['science: ___', 'Mike', 'p1'], ['gym: ___', 'Mike', 'p1'], ['Chinese: ___', 'Binbin', 'p2'], ['PE: ___', 'Binbin', 'p2']]},
        {'type': 'cloze', 'no': '1c', 'q': 'Read again and complete the table.', 'zh': '再读一遍，完成表格（Name 名字 / Favourite subject 最喜欢的科目 / Reason 理由）。',
         'items': [['Mike Davis · Favourite subject: ___', 'music', 'p1'], ['Mike Davis · Reason: The class is ___.', 'fun', 'p1'], ['Mike Davis · Reason: They learn a lot of new ___.', 'songs', 'p1'],
                   ['Wu Binbin · Favourite subject: ___', 'maths', 'p2'], ['Wu Binbin · Reason: He is good with ___.', 'numbers', 'p2']],
         'extra': ['history', 'French', 'instruments']},
        {'type': 'cloze', 'no': '1d', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，选出问题的答案（第 4 题开放，不放）。',
         'items': [['1. What subjects do Mike and Binbin both have? → They both have ___.', 'maths, history, English, IT and PE (gym)', 'p2'],
                   ['2. How does Mike feel about music? → Music always makes him ___.', 'happy', 'p1'],
                   ['3. What does Binbin learn in his maths class? → He learns how to ___ maths problems.', 'work out', 'p2']],
         'extra': ['music, French and science', 'busy', 'write down']}],
      'no': {}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
