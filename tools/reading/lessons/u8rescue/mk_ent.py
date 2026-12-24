# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：讲台
p = 'p1'
e(p, 0, 'ladies', 2); e(p, 1, '', 2, **NP); e(p, 2, 'gents', 2)
e(p, 3, 'me', 4, play=3); e(p, 4, 'aud', 4); e(p, 5, '', 7, **NP); e(p, 6, 'aud', 7, **NP); e(p, 7, 'me', 7)
e(p, 8, '', 11, **NP); e(p, 9, 'me', 11, play=9); e(p, 10, '', 11, **NP); e(p, 11, 'aud', 11); e(p, 12, '', 15, **NP); e(p, R(13, 15), 'bsr', 15); e(p, 16, '', 16, **NP)
e(p, 17, '', 19, **NP); e(p, 18, 'me', 19); e(p, 19, 'me', 23, **NP); e(p, 20, '', 23, **NP); e(p, [21, 22, 23], 'me', 23)
E[p]['pins'] = {'ladies': 'Ladies', 'gents': 'gentlemen', 'bsr': 'Blue Sky Rescue', 'me': 'me'}
E[p]['pick'] = ['me', 'ladies', 'gents', 'bsr']
# ── 第 2 段：2008 年夜里的山路
p = 'p2'
e(p, [0, 1, 2], '', 2, **NP); e(p, 3, 'me', 5); e(p, 4, '', 5, **NP); e(p, 5, 'us2', 5, play=3)
e(p, [6, 7], '', 8, **NP); e(p, 8, 'mtn', 8); e(p, [9, 10], '', 11, **NP); e(p, 11, 'friends', 11)
e(p, 12, '', 16, **NP); e(p, 13, 'hurt', 16); e(p, 14, '', 16, **NP); e(p, 15, 'friends', 15); e(p, 16, 'hurt', 16, play=13); e(p, 17, '', 22, **NP)
e(p, 18, 'hurt', 22, play=18); e(p, 19, '', 22, **NP); e(p, [20, 21], 'head', 22); e(p, 22, 'head', 22)
e(p, 23, 'us2', 26); e(p, [24, 25], '', 26, **NP); e(p, 26, 'me', 28, **NP); e(p, [27, 28], '', 28, **NP)
e(p, 29, '', 31, **NP); e(p, 30, 'us2', 31); e(p, 31, 'me', 34, play=31); e(p, 32, '', 34, **NP); e(p, [33, 34], 'phone', 34)
e(p, [35, 36, 37, 38, 39], '', 38, **NP); e(p, 40, 'us2', 43); e(p, [41, 42], '', 43, **NP); e(p, 43, 'me', 46, play=43); e(p, 44, '', 46, **NP); e(p, 45, 'us2', 46); e(p, 46, '', 46, **NP)
e(p, [47, 48, 49], '', 49, **NP); e(p, 50, 'us2', 51); e(p, 51, 'me', 53, play=51); e(p, 52, 'dog2', 53); e(p, 53, 'dog2', 53, play=51)
e(p, [54, 55], '', 56, **NP); e(p, 56, 'resc', 62, **NP); e(p, [57, 58], '', 62, **NP); e(p, R(59, 61), 'resc', 62); e(p, 62, 'resc', 62)
e(p, 63, 'me', 66); e(p, 64, '', 66, **NP); e(p, 65, 'me', 66, play=63); e(p, 66, 'me', 66, play=63)
e(p, 67, 'us2', 70); e(p, [68, 69], '', 70, **NP); e(p, 70, 'us2', 70); e(p, 71, '', 74, **NP); e(p, 72, 'resc', 74); e(p, 73, 'resc', 74, play=72); e(p, 74, 'us2', 74)
E[p]['pins'] = {'me': 'I', 'friends': 'friends', 'hurt': 'one', 'resc': 'team', 'dog2': 'dogs', 'mtn': 'mountains', 'phone': 'number'}
E[p]['pick'] = ['me', 'friends', 'hurt', 'resc', 'dog2', 'mtn']
# ── 第 3 段：回到讲台，四周长出做过的事
p = 'p3'
e(p, 0, 'me', 4); e(p, 1, '', 4, **NP); e(p, 2, 'me', 4, **NP); e(p, [3, 4], '', 4, **NP)
e(p, [5, 6], '', 6, **NP); e(p, 7, 'me', 12); e(p, 8, 'me', 12, **NP); e(p, [9, 10, 11, 12], '', 12, **NP)
e(p, 13, 'me', 15); e(p, [14, 15], 'me', 19, play=13); e(p, 16, '', 19, **NP); e(p, R(17, 19), 'bsr', 19); e(p, [20, 21], '', 21, **NP)
e(p, 22, '', 28, **NP); e(p, 23, 'me', 28); e(p, 24, 'me', 28, **NP); e(p, 25, '', 28, **NP); e(p, 26, 'me', 28); e(p, [27, 28], 'me', 28, **NP)
e(p, 29, 'teach', 32); e(p, 30, 'teach', 35, **NP); e(p, 31, '', 35, **NP); e(p, 32, 'school', 35); e(p, [33, 34], '', 35, **NP); e(p, 35, 'comm', 35)
e(p, 36, '', 40, **NP); e(p, 37, 'teach', 40, play=36); e(p, 38, 'kids', 40); e(p, 39, '', 40, **NP); e(p, 40, 'adult', 40)
e(p, [41, 42], '', 44, **NP); e(p, 43, 'kids', 44, play=41); e(p, 44, 'kids', 44); e(p, 45, '', 49, **NP); e(p, 46, 'adult', 49, play=46); e(p, [47, 48], '', 49, **NP); e(p, 49, 'kit', 49, **NP)
e(p, 50, 'boatV', 55); e(p, 51, '', 55, **NP); e(p, 52, 'boatV', 55, play=52); e(p, 53, 'saved1', 55); e(p, 54, '', 55, **NP); e(p, 55, 'water', 55)
e(p, 56, 'medic', 59); e(p, 57, 'medic', 59, play=56); e(p, [58, 59], 'aidKit', 59)
e(p, 60, '', 64, **NP); e(p, 61, 'searcher', 64, play=60); e(p, 62, '', 64, **NP); e(p, [63, 64], 'trapped', 64)
e(p, 65, '', 67, **NP); e(p, [66, 67], 'disasters', 67)
e(p, [68, 69, 70], '', 73, **NP); e(p, 71, 'quake', 73); e(p, 72, 'quake', 73, ground='me'); e(p, 73, 'quake', 73)
e(p, [74, 75], '', 79, **NP); e(p, 76, 'palms', 79, **NP); e(p, 77, 'palms', 79, ground='me'); e(p, 78, '', 79, **NP); e(p, 79, 'palms', 79); e(p, R(80, 83), '', 83, **NP)
e(p, [84, 85], '', 85, **NP); e(p, 86, 'vTurk', 95); e(p, 87, '', 95, **NP); e(p, 88, 'vTurk', 95, play=88); e(p, 89, '', 95, **NP); e(p, 90, 'turk', 95)
e(p, [91, 92, 93], 'turk', 95, ground='me'); e(p, 94, '', 95, **NP); e(p, 95, 'turk', 95)
E[p]['pins'] = {'me': 'I', 'bsr': 'Blue Sky Rescue', 'school': 'schools', 'comm': 'communities', 'kids': 'children', 'adult': 'adults', 'saved1': 'people', 'water': 'emergencies', 'aidKit': 'aid', 'trapped': 'people', 'quake': 'earthquake', 'palms': 'typhoon', 'turk': 'Türkiye'}
E[p]['pick'] = ['me', 'bsr', 'school', 'comm', 'kids', 'adult', 'saved1', 'water', 'aidKit', 'trapped', 'quake', 'palms', 'turk']
# ── 第 4 段：学到的
p = 'p4'
e(p, 0, 'me', 3, **NP); e(p, [1, 2], '', 3, **NP); e(p, 3, 'me', 3); e(p, 4, '', 10, **NP); e(p, 5, 'me', 10, **NP); e(p, 6, 'me', 10); e(p, 7, '', 10, **NP); e(p, [8, 9, 10], 'skills', 10)
e(p, [11, 12, 13], '', 20, **NP); e(p, 14, '', 20, **NP); e(p, 15, 'me', 16); e(p, 16, 'me', 20, **NP); e(p, 17, '', 20, **NP); e(p, 18, 'team4', 20); e(p, 19, '', 20, **NP); e(p, 20, 'team4', 20)
e(p, 21, '', 27, **NP); e(p, 22, 'team4', 27); e(p, 23, '', 27, **NP); e(p, 24, 'team4', 27); e(p, 25, '', 27, **NP); e(p, [26, 27], 'rescueOK', 27)
e(p, [28, 29, 30], '', 30, **NP); e(p, 31, 'me', 33, **NP); e(p, 32, '', 33, **NP); e(p, 33, 'me', 33); e(p, 34, '', 41, **NP); e(p, 35, 'me', 41, **NP); e(p, 36, 'me', 41); e(p, [37, 39], '', 41, **NP); e(p, [38, 40, 41], 'saved', 41)
E[p]['pins'] = {'me': 'me', 'team4': 'teamwork', 'saved': 'life'}
E[p]['pick'] = ['me', 'team4', 'saved']
# ── 第 5 段：辛苦和号召
p = 'p5'
e(p, 0, '', 3, **NP); e(p, 1, 'vols', 3); e(p, 2, '', 3, **NP); e(p, 3, 'vols', 3)
e(p, 4, '', 9, **NP); e(p, 5, 'me', 9); e(p, 6, '', 9, **NP); e(p, 7, 'vols', 9); e(p, 8, '', 9, **NP); e(p, 9, 'me', 9, **NP)
e(p, 10, 'vols', 16); e(p, 11, '', 16, **NP); e(p, 12, 'vols', 16, **NP); e(p, 13, '', 16, **NP); e(p, 14, 'food', 16); e(p, 15, '', 16, **NP); e(p, 16, 'bag', 16)
e(p, R(17, 24), '', 31, **NP); e(p, 18, 'vols', 31); e(p, 25, 'vols', 31, **NP); e(p, [26, 29, 31], '', 31, **NP); e(p, [27, 28], 'saved', 31); e(p, 30, 'vols', 31)
e(p, 32, 'me', 36); e(p, [33, 34], '', 36, **NP); e(p, [35, 36], 'me', 36)
e(p, 37, '', 41, **NP); e(p, 38, 'me', 41); e(p, 39, 'me', 41, play=39); e(p, 40, 'quake', 41, ground='me'); e(p, 41, 'quake', 41)
e(p, [42, 43], '', 49, **NP); e(p, [44, 45], 'vols', 49); e(p, 46, '', 49, **NP); e(p, R(47, 49), 'vols', 49)
e(p, [50, 51], '', 58, **NP); e(p, 52, 'saved', 58); e(p, 53, 'vols', 58); e(p, 54, 'vols', 58, **NP); e(p, [55, 56], '', 58, **NP); e(p, [57, 58], 'fam', 58)
e(p, 59, 'me', 63); e(p, 60, 'me', 63, **NP); e(p, 61, 'vols', 63); e(p, 62, '', 63, **NP); e(p, 63, 'vols', 63)
e(p, [64, 65, 66], '', 71, **NP); e(p, 67, 'everything', 71); e(p, 68, 'vols', 71); e(p, 69, 'vols', 71, **NP); e(p, [70, 71], '', 71, **NP)
e(p, 72, 'usAll', 84); e(p, 73, 'me', 84, **NP); e(p, R(74, 78), '', 84, **NP); e(p, 79, 'usAll', 84); e(p, R(80, 84), '', 84, **NP)
e(p, [85, 86], '', 91, **NP); e(p, 87, 'usAll', 91, **NP); e(p, 88, 'usAll', 91); e(p, [89, 90], '', 91, **NP); e(p, 91, 'me', 91)
e(p, 92, 'together', 97); e(p, 93, 'together', 97); e(p, 94, '', 97, **NP); e(p, 95, 'together', 97, **NP); e(p, 96, '', 97, **NP); e(p, 97, 'everything', 97)
E[p]['pins'] = {'me': 'I', 'vols': 'heroes', 'food': 'food', 'bag': 'sleep', 'saved': 'people'}
E[p]['pick'] = ['me', 'vols', 'food', 'bag', 'saved']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p2': [([0, 1, 2], 'Back in 2008：故事回到 2008 年——整个讲台换成了那年夜里的山。'), ([35, 36, 37, 38], 'It was already dark：天黑透了，只剩手机那一点光。')],
    'p3': [([2], 'I’ve never forgotten：从那天到现在一直没忘——那圈暖光还留在他脚下。'), ([8], 'I’ve wanted to help others：从那天起一直想帮别人。'), ([27, 28], 'ever since：从 2009 年穿上这身队服，一直穿到现在。'), ([70, 80, 81, 82, 83], '2013 年：雅安地震（4 月）和菲律宾台风（11 月）是同一年。')],
    'p5': [([9], 'aren’t paid：没有报酬——他摊开空着的手。'), ([20, 23], 'our primary goal has always been …：一直以来的首要目标。'), ([70], 'worth it：值得——天亮了。'), ([84], 'can’t do it all alone：光靠我们做不完——所以请你加入。'), ([86], 'you 指台下的听众，也指读这篇演讲的你：他转过来面向我们问。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 改成选择（选词填空）、1c 段意配对（五句段意照课本原句，拖到对应的段落；左边的序号是段落号，不是题号）、1d 前四问配对；1a、1d 第 5 问、1e 开放题不放
EX = {'ideas': [['p1', 'The speaker greets the audience and thanks them.'], ['p2', 'The speaker tells a story about how he got to know Blue Sky Rescue.'], ['p3', 'The speaker talks about the work the Blue Sky Rescue volunteers have done.'],
                ['p4', 'The speaker shares what he has learnt from his volunteer experience.'], ['p5', 'The speaker invites the audience to volunteer with Blue Sky Rescue.']],
      'tf': [], 'notes': ['Greeting and thanks', 'The hook: my own story', 'What we’ve done since 2009', 'What I’ve learnt', 'The hard work, and a call to action'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the speech by a Blue Sky Rescue volunteer. What kind of hook does the speaker use? Which paragraph includes a call to action?', 'zh': '读演讲：演讲人用的是哪种“钩子”？哪一段在号召行动？',
         'items': [['The hook: the speaker tells ___.', 'a story', 'p2'], ['The call to action is in ___.', 'Paragraph 5', 'p5']], 'extra': ['an interesting fact', 'a question', 'Paragraph 1']},
        {'type': 'match', 'no': '1d', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，把问题和课文里的答案配起来（第 5 问开放，不放）。',
         'pairs': [['When did the speaker join Blue Sky Rescue? Why did he join the organization?', 'He signed up in 2009. Since Blue Sky Rescue found him in 2008, he has wanted to help others too.', 'p3'],
                   ['What has he learnt from his volunteer experience?', 'Many practical life-saving skills, the power of teamwork and the value of every life.', 'p4'],
                   ['What are some difficulties the Blue Sky Rescue volunteers face?', 'They aren’t paid, and they often go without food or sleep.', 'p5'],
                   ['Why is the speaker willing to put his life in danger?', 'Their primary goal has always been to save as many people as they can.', 'p5']]}],
      'no': {'ideas': '1c'}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
