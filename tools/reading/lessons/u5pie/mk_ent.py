# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、介词的参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
NP = dict(play=False)
# ── 第 1 段：现在的家
p = 'p1'
e(p, 0, 'cookMe', 0); e(p, 1, '', 4, **NP); e(p, 2, 'wisp', 4); e(p, 3, 'wisp', 4, play=3); e(p, 4, 'wisp', 4)
e(p, [5, 6, 7], '', 12, **NP); e(p, [8, 9], 'photo', 9); e(p, 10, '', 12, **NP); e(p, 11, 'photo', 12, **NP); e(p, 12, 'me', 12)
e(p, [13, 14, 15], 'photo', 15); e(p, 16, 'me', 16); e(p, 17, 'me', 18, **NP); e(p, 18, 'pot', 18)
e(p, [19, 20, 21, 22], '', 30, **NP); e(p, 23, 'me', 24); e(p, 24, 'me', 24); e(p, 25, '', 30, **NP); e(p, 26, 'serve', 30, play=26); e(p, [27, 28], 'wisp', 28); e(p, [29, 30], 'familyO', 30)
e(p, [31, 32], '', 37, **NP); e(p, 33, 'me', 33); e(p, 34, 'me', 37, play=33); e(p, 35, 'me', 37, ground='table'); e(p, [36, 37], 'table', 37)
e(p, 38, 'me', 42, ground='pot'); e(p, 39, 'pot', 42); e(p, 40, 'family', 42); e(p, [41, 42], 'family', 42)
e(p, 43, 'us', 43); e(p, 44, 'us', 45, play=43); e(p, 45, 'us', 45)
e(p, [46, 47], 'wisp', 47); e(p, 48, '', 51, **NP); e(p, [49, 50, 51], 'dishes', 51); e(p, [52, 53], '', 55, **NP); e(p, 54, 'us', 55); e(p, 55, 'talkers', 55)
e(p, 56, 'warm', 60, play=56); e(p, 57, 'us', 57); e(p, 58, '', 60, **NP); e(p, [59, 60], 'us', 60)
e(p, 61, '', 65, **NP); e(p, [62, 63], 'us', 65); e(p, 64, 'me', 64); e(p, 65, 'us', 65, **NP)
E[p]['pins'] = {'me': 'I', 'photo': 'grandmother', 'family': 'family', 'dishes': 'food’s'}
E[p]['pick'] = ['me', 'photo', 'family', 'dishes']
# ── 第 2 段：奶奶秋天的厨房
p = 'p2'
e(p, [0, 1, 2, 3, 4], 'gpie', 9); e(p, 5, '', 9, **NP); e(p, 6, 'gma', 7); e(p, 7, 'gma', 7); e(p, [8, 9], 'gpie', 9)
e(p, 10, 'gma', 10); e(p, 11, '', 13, **NP); e(p, 12, 'gmaOven', 13, play=10); e(p, 13, 'gpie', 13); e(p, 14, 'autumn', 15); e(p, 15, 'autumn', 15)
e(p, 16, '', 20, **NP); e(p, [17, 18], 'cold', 20); e(p, 19, 'cold', 20, play=16); e(p, 20, 'cold', 20)
e(p, 21, 'gma', 21); e(p, [22, 23], 'kitchen', 23); e(p, 24, '', 27, **NP); e(p, [25, 26, 27], 'kitchen', 27); e(p, 28, '', 30, **NP); e(p, 29, 'meKid', 30, play=29); e(p, 30, 'meKid', 30, play=29)
e(p, 31, '', 34, **NP); e(p, 32, 'taste', 34, play=32); e(p, 33, 'slice', 34); e(p, 34, 'slice', 34); e(p, 35, '', 38, **NP); e(p, [36, 37, 38], 'autumn', 38)
e(p, 39, 'meKid', 39); e(p, [40, 41], '', 43, **NP); e(p, [42, 43], 'kitchen', 53); e(p, 44, '', 53, **NP); e(p, [45, 46], 'cinnW', 48); e(p, 47, '', 48, **NP); e(p, 48, 'gcinn', 48)
e(p, 49, 'cinnW', 53, play=45); e(p, [50, 51], 'kitchen', 51); e(p, 52, '', 53, **NP); e(p, 53, 'cinnW', 53)
e(p, 54, 'meNow', 54); e(p, [55, 56], '', 59, **NP); e(p, 57, 'meNow', 57); e(p, 58, 'meNow', 59, play=54); e(p, 59, 'meNow', 59); e(p, 60, 'meNow', 60); e(p, [61, 62], 'gpie', 66, **NP); e(p, 63, 'gma', 64); e(p, 64, 'gma', 64); e(p, [65, 66], 'gpie', 66)
E[p]['pins'] = {'gma': 'grandmother’s', 'meKid': 'I', 'gpie': 'pumpkin pie', 'gcinn': 'cinnamon', 'slice': 'taste', 'autumn': 'autumn', 'meNow': 'I'}
E[p]['pick'] = ['gma', 'meKid', 'gpie', 'gcinn', 'slice', 'autumn', 'meNow']
# ── 第 3 段：奶奶讲她的第一个南瓜派 → 美国寄宿家庭 → 奶奶教我
p = 'p3'
e(p, [0, 1], 'gma', 1); e(p, 2, 'gmaTell', 3, **NP); e(p, 3, 'meKid', 3); e(p, [4, 5, 6, 7, 8], '', 8, **NP)
e(p, 9, '', 17, **NP); e(p, 10, 'gmaYs', 14); e(p, 11, '', 14, **NP); e(p, [12, 13], 'gmaYs', 14); e(p, 14, 'gmaY', 14); e(p, [15, 16, 17], 'flag', 17)
e(p, 18, 'gmaYs', 18); e(p, 19, 'stay', 23, **NP); e(p, 20, 'hostFam', 23); e(p, [21, 22, 23], 'hostFam', 23)
e(p, [24, 25], '', 27, **NP); e(p, 26, 'tg', 27); e(p, 27, 'tg', 27); e(p, [28, 29], 'hostess', 29); e(p, 30, 'teach1', 37, play=30); e(p, 31, 'gmaYs', 31); e(p, [32, 33, 34], 'teach1', 37, play=30); e(p, [35, 36, 37], 'pieUS', 37)
e(p, [38, 39, 40], 'teach2', 40); e(p, 41, 'gma', 41); e(p, 42, 'teach2', 48, play=38); e(p, 43, 'meKid', 43); e(p, [44, 45, 46], 'teach2', 48, play=38); e(p, 47, 'pieG', 48); e(p, 48, 'teach2', 48)
E[p]['pins'] = {'gma': 'grandmother', 'meKid': 'me', 'gmaY': 'student', 'hostess': 'hostess', 'hostFam': 'host family', 'flag': 'US', 'tg': 'Thanksgiving', 'pieUS': 'pumpkin pie', 'pieG': 'it'}
E[p]['pick'] = ['gma', 'meKid', 'gmaY', 'hostess', 'hostFam', 'flag', 'tg', 'pieUS', 'pieG']
# ── 第 4 段：食谱（现在的厨房，一步一个台位）
p = 'p4'
e(p, 0, 'ingr', 8); e(p, 1, 'eggs', 1); e(p, 2, 'sugar', 2); e(p, 3, 'cinn', 3); e(p, 4, 'salt', 4); e(p, 5, 'pumpkin', 5); e(p, 6, 'cream', 6); e(p, [7, 8], 'crust', 8)
e(p, 9, '', 13, **NP); e(p, 10, 'step1', 13); e(p, 11, 'mix', 13, play=11); e(p, 12, 'mix', 13); e(p, 13, 'mix', 13)
e(p, 14, 'step2', 22); e(p, 15, 'step2', 22, play=15); e(p, 16, 'step2', 22); e(p, 17, 'sugar', 17); e(p, 18, 'cinn', 18); e(p, 19, 'salt', 19); e(p, 20, 'pumpkin', 20); e(p, 21, '', 22, **NP); e(p, 22, 'cream', 22)
e(p, 23, 'step3', 30); e(p, 24, 'pour', 30, play=24); e(p, [25, 26], 'bowl', 26); e(p, 27, 'crust', 30, ground='bowl'); e(p, [28, 29, 30], 'crust', 30)
e(p, [31, 32], 'step4', 38); e(p, 33, 'placePie', 38, play=33); e(p, [34, 35], 'pie', 34); e(p, 36, 'oven', 38); e(p, [37, 38], 'oven', 38); e(p, 39, '', 40, **NP); e(p, 40, 'oven', 40, play=40)
e(p, 41, 'clock', 45, play=41); e(p, [42, 43, 44, 45], 'clock', 45)
e(p, 46, 'step5', 50); e(p, 47, 'cool', 50, **NP); e(p, [48, 49], 'pie', 49); e(p, 50, 'cool', 55, play=50); e(p, 51, 'clock', 55, play=51); e(p, [52, 53, 54, 55], 'clock', 55); e(p, [56, 57], 'pie', 57)
E[p]['pins'] = {'oven': 'oven', 'crust': 'crust', 'clock': 'minutes hour', 'pie': 'pie', 'bowl': 'mixture', 'eggs': 'eggs', 'sugar': 'sugar', 'cinn': 'cinnamon', 'salt': 'salt', 'pumpkin': 'pumpkin', 'cream': 'cream'}          # 暂停时前 4 个会作为名字小标签浮在东西头上：放台面上一直在的和墙上的，碗（加料时手里的肉桂、盐都在它上面）放后面，不盖住加料的动作
E[p]['pick'] = ['eggs', 'sugar', 'cinn', 'salt', 'pumpkin', 'cream', 'crust', 'bowl', 'pie', 'oven', 'clock']
# ── 第 5 段：奶奶学做别国的菜、交世界各地的朋友；Cook with love；回到现在的饭桌
p = 'p5'
e(p, [0, 1], 'gma', 1); e(p, 2, 'gma', 3, **NP); e(p, 3, 'gmaLearn', 3); e(p, [4, 5], 'gmaCook', 7); e(p, 6, 'gmaCook', 7, play=6); e(p, [7, 8, 9, 10], 'otherFood', 10)
e(p, [11, 12, 13, 14], '', 20, **NP); e(p, 15, 'friends', 16, play=15); e(p, 16, 'friends', 16); e(p, [17, 18, 19, 20], 'friends', 20); e(p, 21, 'gma', 21); e(p, 22, 'gma', 22, play=21)
e(p, 23, 'gma', 23); e(p, 24, 'gmaTeach', 29, **NP); e(p, 25, 'meKid', 25); e(p, [26, 27], 'wispEnd', 32); e(p, [28, 29], '', 29, **NP); e(p, 30, 'wispEnd', 32, play=30); e(p, [31, 32], 'wispEnd', 32)
e(p, [33, 34, 35, 36], 'photo', 36); e(p, 37, 'me', 37); e(p, 38, 'me', 40, **NP); e(p, 39, '', 40, **NP); e(p, 40, 'meTaste', 42, play=40); e(p, [41, 42], 'newFood', 42); e(p, 43, '', 45, **NP); e(p, [44, 45], 'book', 45); e(p, [46, 47, 48, 49, 50], 'newFood', 50)
E[p]['pins'] = {'gma': 'grandmother', 'meKid': 'me', 'me': 'I', 'friends': 'friends', 'otherFood': 'food', 'newFood': 'food', 'book': 'recipes', 'photo': 'grandmother'}
E[p]['pick'] = ['gma', 'meKid', 'me', 'friends', 'otherFood', 'newFood', 'book', 'photo']
# 没有具体画面所指的词：只给词卡，说明为什么不亮
for pk, rules in {
    'p1': [([1], '系动词 is：连起主语 Cooking 和表语 love made visible。'), ([5, 6, 7], 'That 指上一句 Cooking is love made visible；what 引出“奶奶总对我说的话”。'), ([10], 'always 总是：奶奶不是只说过一次。'),
           ([19, 20, 21, 22], 'It’s a great way：It 指做饭，做饭是分享爱的好方式。'), ([25], 'to：不定式符号，后面跟动词原形 share。'), ([31, 32], 'every time 每次……的时候：说的是常常发生的事。'), ([48], 'and 连起两个主语：the smells 和 the food’s taste。'),
           ([52, 53], 'along with 连同：气味和味道，连同我们的谈话。'), ([58], 'connect … to …：把……和……连起来。'), ([61], '感叹句 What + 形容词 + 名词复数 + 主语 + 谓语！')],
    'p2': [([5], '系动词 is。'), ([11], 'always 总是：每年秋天都做。'), ([16], 'when 引出从句，补充说明那个秋天：天变冷了。'), ([24], '系动词 was。'), ([28], 'to：不定式符号，后面跟动词原形 warm up、enjoy。'),
           ([31], 'and 连起 warm up 和 enjoy 两件事。'), ([35], 'of：a taste of 尝一尝……的味道。'), ([40, 41], 'still remember 仍然记得：说的是回忆。'), ([44], 'when 引出定语从句，修饰 the days。'), ([47], 'of：the smell of cinnamon 肉桂的香味。'),
           ([52], 'with：fill … with … 用……充满。'), ([55, 56], 'every time 每次……的时候。'), ([61, 62], 'think of 想起：心里想起的是奶奶的南瓜派。')],
    'p3': [([4, 5, 6, 7, 8], 'her first pumpkin pie：奶奶做的第一个南瓜派——下一句开始讲。'), ([9], 'When 引出时间状语从句：她在美国读大学的时候。'), ([11], '系动词 was。'), ([19], 'stayed with 和……住在一起：她住在这户人家。'), ([24, 25], 'One year 有一年：说的是过去的某一年。')],
    'p4': [([9], 'Instructions：食谱的小标题，下面一步步写做法。'), ([21], 'and：最后一项前面加 and。'), ([39], 'and 连起两个动作：放进烤箱、烤。'), ([47], 'let：让派放凉（let the pie cool）。')],
    'p5': [([2], 'loved 热爱：奶奶一直喜欢这样做。'), ([11, 12, 13, 14], '“It’s my way of …” 是奶奶说的话：这是她交朋友的方式。'), ([24], 'taught 教：奶奶教给我做饭的诀窍。'), ([28, 29], 'to cooking：the secret to cooking 做饭的诀窍。'), ([38], 'love to do 喜欢做某事。'), ([39], 'to：不定式符号，后面跟动词原形 try。'), ([43], 'and 连起 new food 和 new recipes。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本 1b（选主旨）、1c 第 1–4 题（改成选择；第 5 题开放，不放）、1d（食谱配图排顺序 → 五步配表顺序的词）、1e（摘要填空，空照课本）；原题问句不改
EX = {'ideas': [], 'tf': [],
      'notes': ['Cooking is love made visible — memories at the table', 'Grandmother’s pumpkin pie — autumn and the smell of cinnamon', 'Her first pumpkin pie — the hostess taught her, and she taught me',
                'Pumpkin Pie Recipe — First, Then, Next, After that, Finally', 'Cook with love — food from other cultures, friends from around the world'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the text and tick the best main idea.', 'zh': '读课文，选出最好的主旨。',
         'items': [['The best main idea: ___', 'Through food and cooking we create memories and show love to others.', 'p1']],
         'extra': ['It is fun to learn how to make food from other cultures.', 'I have wonderful memories of my grandmother’s kitchen.']},
        {'type': 'cloze', 'no': '1c', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，选出问题的答案（第 5 题开放，不放）。',
         'items': [['1. Why does the writer love cooking? → Because it is a great way to ___.', 'share love with others', 'p1'],
                   ['2. What was so special about the grandmother’s kitchen? → It was the perfect place to ___ and enjoy a taste of the changing seasons.', 'warm up', 'p2'],
                   ['3. Where did the grandmother learn to make pumpkin pie? → In the US, from the ___ of her host family.', 'hostess', 'p3'],
                   ['4. When did the grandmother usually make the pie? → In ___.', 'autumn', 'p2']],
         'extra': ['make new friends', 'cool down', 'winter', 'college']},
        {'type': 'match', 'no': '1d', 'q': 'Read the recipe and put the pictures in the correct order.', 'zh': '课本上是给五张做南瓜派的图排顺序；这里把每一步配上表顺序的词。',
         'pairs': [['First', 'mix the eggs', 'p4'], ['Then', 'add the sugar, cinnamon, salt, pumpkin, and cream', 'p4'], ['Next', 'pour the mixture into the pie crust', 'p4'],
                   ['After that', 'place the pie in the oven and cook for 40 to 50 minutes', 'p4'], ['Finally', 'let the pie cool for at least an hour before serving', 'p4']]},
        {'type': 'cloze', 'no': '1e', 'q': 'Complete the summary of the text.', 'zh': '完成课文的摘要。',
         'items': [['I love to cook because it is a good way to share love with others. Food ___ people', 'connects', 'p1'], ['and creates ___.', 'memories', 'p1'],
                   ['For example, I remember my grandmother and her pumpkin pie whenever I ___ cinnamon.', 'smell', 'p2'],
                   ['My grandmother first learnt how to make it from her ___ family, and after that, she made it every year. She also taught me how to make it.', 'host', 'p3'],
                   ['My grandmother made food from other ___', 'cultures', 'p5'], ['and made ___ with people from around the world.', 'friends', 'p5'],
                   ['Thanks to her, I also like to try new food and new ___ from different places.', 'recipes', 'p5']]}],
      'no': {}, 'ex': '课本 1b、1c、1d、1e · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
