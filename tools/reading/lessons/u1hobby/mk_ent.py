# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：傍晚的屋子和小院
p = 'p1'
e(p, 0, '', 5, **NP); e(p, 1, 'bagW', 5); e(p, 2, '', 5, **NP); e(p, 3, 'bagS', 5); e(p, 4, '', 5, **NP); e(p, 5, 'bags', 5)
e(p, R(6, 10), '', 13, **NP); e(p, 11, 'clock', 13, play=11); e(p, [12, 13], 'clock', 13)
e(p, [14, 15], '', 20, **NP); e(p, 16, 'things', 20, **NP); e(p, 17, 'clock', 20); e(p, 18, 'things', 20, **NP); e(p, [19, 20], 'things', 20)
e(p, 21, 'mom', 25, play=21); e(p, 22, '', 25, **NP); e(p, 23, 'teen', 25, play=23); e(p, 24, 'player', 25, **NP); e(p, 25, 'player', 25)
e(p, 26, '', 31, **NP); e(p, 27, 'room2', 31, play=27); e(p, 28, 'room2', 31); e(p, 29, 'room2', 31, **NP); e(p, 30, 'room2', 31, play=30); e(p, 31, 'room2', 31, **NP)
e(p, 32, 'room2', 35, ground='bags', **NP); e(p, 33, '', 35, **NP); e(p, [34, 35], '', 35, **NP)
e(p, [36, 37], 'yard2', 37); e(p, [38, 39], '', 44, **NP); e(p, 40, 'tennis', 41, play=40); e(p, 41, 'tennis', 41); e(p, 42, '', 44, **NP); e(p, 43, 'yoga', 44, play=43); e(p, 44, 'yoga', 44)
e(p, 45, '', 50, **NP); e(p, 46, 'yard2', 50, play=46); e(p, 47, 'yard2', 50); e(p, 48, 'yard2', 50, **NP); e(p, 49, 'yard2', 50, play=49); e(p, 50, 'yard2', 50)
e(p, [51, 52], '', 55, **NP); e(p, 53, 'painter', 55); e(p, 54, '', 55, **NP); e(p, 55, 'painter', 55)
e(p, [56, 57], 'painter', 57, ground='yard2'); e(p, 58, 'painter', 58); e(p, 59, '', 61, **NP); e(p, 60, 'painter', 61, play=60); e(p, 61, 'canvas', 61)
e(p, 62, 'canvas', 66, **NP); e(p, 63, 'canvas', 66, play=62, ground='land'); e(p, 64, '', 66, **NP); e(p, [65, 66], 'land', 66); e(p, 67, '', 68, **NP); e(p, 68, 'vase', 68)
e(p, 69, '', 71, **NP); e(p, 70, 'painter', 71, play=70); e(p, 71, 'painter', 71)
E[p]['pins'] = {'player': 'music', 'tennis': 'tennis', 'yoga': 'yoga', 'canvas': 'pictures', 'land': 'landscape', 'vase': 'object', 'clock': 'time', 'bagW': 'work', 'bagS': 'school'}
E[p]['pick'] = ['player', 'tennis', 'yoga', 'canvas', 'vase', 'clock', 'bagW', 'bagS']
# ── 第 2 段：Luca 的房间（意大利），周围世界各地的学生
p = 'p2'
e(p, [0, 1], 'luca', 1); e(p, 2, 'luca', 5, **NP); e(p, [3, 4], '', 5, **NP); e(p, 5, 'luca', 5); e(p, R(6, 9), '', 9, **NP)
e(p, 10, '', 17, **NP); e(p, 11, 'luca', 17); e(p, 12, '', 17, **NP); e(p, 13, 'paints', 14, **NP); e(p, 14, 'paints', 14); e(p, 15, '', 17, **NP); e(p, 16, 'stories', 17, **NP); e(p, 17, 'stories', 17)
e(p, 18, 'app', 18, ground='paints'); e(p, 19, 'luca', 21, **NP); e(p, [20, 21], 'luca', 21); e(p, 22, 'luca', 24, **NP); e(p, 23, '', 29, **NP); e(p, 24, 'luca', 24)
e(p, 25, '', 29, **NP); e(p, 26, 'app', 29, play=26); e(p, R(27, 29), 'app', 29)
e(p, 30, 'luca', 31); e(p, 31, 'luca', 31, **NP); e(p, 32, '', 38, **NP); e(p, 33, 'app', 33); e(p, R(34, 36), '', 38, **NP); e(p, [37, 38], 'app', 38); e(p, 39, '', 41, **NP); e(p, [40, 41], '', 41, **NP)
e(p, 42, 'lkid', 44); e(p, 43, 'lkid', 44, play=43); e(p, 44, 'lkid', 44, play=43); e(p, 45, '', 48, **NP); e(p, 46, 'lkid', 48); e(p, 47, '', 48, **NP); e(p, 48, 'lkid', 48)
e(p, 49, 'pc', 54, ground='popbook', **NP); e(p, 50, 'lkid', 51); e(p, 51, 'lkid', 54, play=51); e(p, 52, 'popbook', 54, **NP); e(p, [53, 54], 'biz', 54)
e(p, 55, 'biz', 59, **NP); e(p, 56, 'biz', 59, play=56); e(p, [57, 58], 'biz', 59, **NP); e(p, 59, 'biz', 59)
e(p, 60, 'app', 62, **NP); e(p, [61, 62], 'app', 62); e(p, 63, 'students', 71, play=63); e(p, 64, 'students', 67); e(p, 65, 'world', 67, ground='luca'); e(p, 66, '', 67, **NP); e(p, 67, 'world', 67)
e(p, 68, '', 71, **NP); e(p, 69, 'students', 71, play=68); e(p, [70, 71], 'students', 71); e(p, 72, '', 74, **NP); e(p, 73, 'screens', 74, **NP); e(p, 74, 'screens', 74)
e(p, 75, 'students', 78); e(p, 76, '', 78, **NP); e(p, 77, 'students', 78, play=77); e(p, 78, 'screens', 78); e(p, 79, '', 81, **NP); e(p, 80, 'students', 81, play=80); e(p, 81, 'students', 81)
e(p, [82, 83], '', 85, **NP); e(p, [84, 85], 'students', 85)
e(p, 86, '', 99, **NP); e(p, 87, 'luca', 93, **NP); e(p, 88, 'luca', 93); e(p, [89, 90], '', 93, **NP); e(p, 91, 'luca', 93); e(p, 92, '', 93, **NP); e(p, 93, 'luca', 93)
e(p, 94, '', 99, **NP); e(p, 95, 'luca', 99, ground='students', **NP); e(p, 96, 'students', 99); e(p, 97, 'students', 99, **NP); e(p, 98, '', 99, **NP); e(p, 99, 'screens', 99)
e(p, 100, 'luca', 101, **NP); e(p, 101, 'luca', 101)
e(p, 102, 'luca', 103); e(p, [103, 104], 'luca', 104, **NP); e(p, 105, 'students', 112, play=105); e(p, 106, 'students', 109); e(p, 107, 'world', 109, ground='luca'); e(p, 108, '', 109, **NP); e(p, 109, 'world', 109)
e(p, 110, '', 112, **NP); e(p, 111, 'screens', 112, **NP); e(p, 112, 'screens', 112)
E[p]['pins'] = {'luca': 'Luca Bruno', 'app': 'app', 'students': 'people', 'biz': 'businessmen', 'paints': 'art', 'stories': 'stories', 'world': 'world', 'screens': 'Italian'}
E[p]['pick'] = ['luca', 'app', 'students', 'biz', 'paints', 'stories', 'screens']
# ── 第 3 段：Maya 的卧室（印度）
p = 'p3'
e(p, R(0, 9), '', 6, **NP)
for i in range(7, 10): E[p]['words'][str(i)]['focus'] = 11
e(p, 10, '', 11, **NP); e(p, 11, '', 11)
e(p, [12, 13], '', 13, **NP); e(p, [14, 15], 'maya', 15); e(p, 16, '', 20, **NP); e(p, 17, 'maya', 20, **NP); e(p, 18, 'coins', 18); e(p, 19, '', 20, **NP); e(p, 20, 'stamps', 20)
e(p, 21, 'cards', 21, ground='coins'); e(p, 22, 'maya', 24, **NP); e(p, [23, 24], 'maya', 24); e(p, 25, 'maya', 26, play=25); e(p, 26, 'cards', 26)
e(p, 27, 'maya', 28); e(p, 28, 'maya', 28, **NP); e(p, R(29, 31), '', 31, **NP); e(p, 32, 'cards', 35); e(p, 33, '', 35, **NP); e(p, 34, 'cards', 35, **NP); e(p, 35, 'cards', 35)
e(p, 36, 'maya', 38, **NP); e(p, 37, 'maya', 38); e(p, 38, 'maya', 38, **NP); e(p, 39, 'cards', 42); e(p, 40, '', 42, **NP); e(p, [41, 42], 'cards', 42)
e(p, 43, '', 47, **NP); e(p, 44, 'maya', 47, **NP); e(p, 45, '', 47, **NP); e(p, [46, 47], 'cards', 47); e(p, 48, 'maya', 49); e(p, 49, 'maya', 49, **NP)
e(p, 50, 'maya', 51); e(p, 51, 'maya', 51, **NP); e(p, 52, '', 53, **NP); e(p, 53, 'maya', 53); e(p, 54, '', 58, **NP); e(p, 55, 'maya', 58, ground='disp', **NP); e(p, 56, '', 58, **NP)
e(p, [57, 58], 'bld', 58); e(p, 59, '', 60, **NP); e(p, 60, 'lands', 60); e(p, 61, '', 63, **NP); e(p, [62, 63], 'disp', 63)
e(p, 64, 'dh', 64, **NP); e(p, [65, 66], 'dh', 64); e(p, 67, 'mogao', 70, play=67); e(p, 68, '', 70, **NP); e(p, [69, 70], 'mogao', 70); e(p, 71, '', 72, **NP); e(p, 72, 'mogao', 72)
e(p, 73, 'dad', 74, **NP); e(p, 74, 'dad', 74); e(p, 75, 'dad', 78, play=75); e(p, 76, 'dh', 78); e(p, 77, 'mkid', 78, ground='dad', **NP); e(p, 78, 'mkid', 78)
e(p, 79, '', 82, **NP); e(p, 80, 'mkid', 82); e(p, 81, '', 82, **NP); e(p, 82, 'mkid', 82)
e(p, 83, '', 88, **NP); e(p, 84, 'mkid', 88); e(p, 85, 'mkid', 88, **NP); e(p, 86, 'dh', 88); e(p, [87, 88], 'mkid', 88, **NP)
e(p, 89, '', 97, **NP); e(p, 90, 'mkid', 97); e(p, 91, 'mkid', 97, play=91); e(p, 92, 'dh', 97); e(p, 93, 'dh', 97, **NP); e(p, 94, 'dh', 97, ground='wall', **NP); e(p, 95, '', 97, **NP); e(p, [96, 97], 'wall', 97)
e(p, 98, 'maya', 100, **NP); e(p, [99, 100], '', 104, **NP); e(p, R(101, 104), 'wallCards', 104); e(p, 105, '', 107, **NP); e(p, [106, 107], 'wallCards', 107)
e(p, 108, 'wallCards', 110, ground='wall', **NP); e(p, 109, 'maya', 110, **NP); e(p, 110, 'wall', 110)
e(p, 111, 'maya', 112); e(p, 112, 'maya', 117, play=112); e(p, 113, '', 117, **NP); e(p, 114, 'wallCards', 117, **NP); e(p, 115, '', 117, **NP); e(p, [116, 117], 'wallCards', 117)
e(p, R(118, 120), '', 120, **NP)
E[p]['pins'] = {'dh': 'postcard', 'mogao': 'Mogao Caves', 'wallCards': 'postcards', 'dad': 'dad', 'maya': 'Maya Badal', 'cards': 'postcards', 'coins': 'coins', 'stamps': 'stamps', 'bld': 'buildings', 'lands': 'landscapes', 'wall': 'wall'}
E[p]['pick'] = ['maya', 'dh', 'mogao', 'wallCards', 'cards', 'coins', 'dad', 'bld', 'lands']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([8, 15], '作者在问读者，画面里不另挂人。'), ([6, 7, 9, 10], 'what do you do to pass the time：to pass the time 说做这些事的目的。'), ([33, 34, 35], 'a busy day：门口放下的公文包和书包就是忙了一天。'),
           ([38, 39], 'such as 后面举出两样运动的爱好。'), ([51, 52, 54], 'And some hobbies are creative：画画的人出场。'), ([69], '两个目的用 or 连起来，共用前面的 to。')],
    'p2': [(R(6, 9), 'in his free time：他空闲的时候。'), ([3, 4], 'like to be creative：喜欢做有创造性的事。'), ([23], 'finds it fun to …：it 指后面的 to make mobile phone apps。'),
           ([39, 40, 41], 'a great way to help people 是 Luca 心里的看法（thinks），帮到的人在后面两句才出现。'), ([86], 'It 是形式主语，指后面的 to see people using the app。'), ([89, 90, 92], 'such a sense of achievement：这样强烈的成就感。')],
    'p3': [(R(0, 6), '泛泛地说有些人：不爱做东西。'), ([7, 8, 9], '他们更爱收集东西。'), ([10, 11], '收集东西：架上收着的硬币、邮票、明信片。them 指前面的 things。'), ([12, 13], 'In India：Maya 住在印度，台上是她的卧室。'), (R(29, 31), '别人的看法：明信片过时了（她手里的明信片褪成旧色）。'),
           ([52], 'it 是形式主语，指后面的 to see …。'), (R(118, 120), 'in the future：将来。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 划出看法 → 事实还是看法（选词）；1c 思维导图 → 两列配对；1d 用不同目的完成句子 → 选词填空；1a、1e 开放题不放
FO = [['He started programming when he was ten. → ___', 'fact', 'p2'], ['He thinks that apps can be a great way to help people. → ___', 'opinion', 'p2'],
      ['His latest app allows people around the world to find study partners for learning Italian. → ___', 'fact', 'p2'],
      ['“It gives me such a sense of achievement to see people using the app.” → ___', 'opinion', 'p2'], ['“I believe I’m helping people around the world to learn Italian!” → ___', 'opinion', 'p2'],
      ['“I think they’re a good way to learn about different places.” → ___', 'opinion', 'p3'], ['Maya’s first postcard shows the Mogao Caves in Dunhuang. → ___', 'fact', 'p3'],
      ['Now there are over one hundred postcards from thirty-two countries on Maya’s walls. → ___', 'fact', 'p3']]
EX = {'ideas': [], 'tf': [], 'notes': ['Hobbies help us', 'Luca makes apps', 'Maya collects postcards'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the text. Underline the two students’ opinions.', 'zh': '课文里的句子是事实（fact）还是看法（opinion）？找 think、believe 这类词。', 'items': FO, 'extra': []},
        {'type': 'match', 'no': '1c', 'q': 'Read the text again and complete the mind map.', 'zh': '把两个人的爱好、开始的时间、喜欢的原因配起来。',
         'pairs': [['Luca · What his hobby is', 'making mobile phone apps', 'p2'], ['Luca · When he started it', 'when he was ten', 'p2'],
                   ['Luca · Why he likes it', 'It gives him a sense of achievement to see people using his app.', 'p2'],
                   ['Maya · What her hobby is', 'collecting postcards', 'p3'], ['Maya · When she started it', 'when she was five', 'p3'],
                   ['Maya · Why she likes it', 'She thinks postcards are a good way to learn about different places.', 'p3']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Read again and complete the sentences with different purposes.', 'zh': '用课文里表示目的的说法补全句子。',
         'items': [['Some people listen to music to ___.', 'calm down', 'p1'], ['Others play tennis to ___.', 'keep fit', 'p1'],
                   ['Sometimes people paint pictures to ___.', 'remember a beautiful landscape or object, or reduce stress', 'p1'],
                   ['Luca developed his latest app to ___.', 'allow people around the world to find study partners for learning Italian', 'p2'],
                   ['Maya collects postcards to ___.', 'learn about different places', 'p3']], 'extra': []}],
      'no': {}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
