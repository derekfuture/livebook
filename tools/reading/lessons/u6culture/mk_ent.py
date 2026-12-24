# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：阁楼房间
p = 'p1'
e(p, [0, 1, 3], '', 6, **NP); e(p, 2, 'nancyRFace', 6, **NP); e(p, 4, 'laptop', 6, play=3); e(p, 5, 'laptop', 6, **NP); e(p, 6, '', 6, **NP)
e(p, [7, 8, 10, 11], '', 12, **NP); e(p, 9, 'paris', 12); e(p, 12, 'paris', 12, **NP)
e(p, 13, 'nancyR', 19); e(p, 14, '', 19, **NP); e(p, [15, 16], '', 19, **NP); e(p, 17, 'nancyR', 19); e(p, [18, 19], '', 19, **NP)
e(p, 20, '', 26, **NP); e(p, 21, 'nancyR', 26); e(p, 22, 'friends', 26, play=20); e(p, 23, '', 26, **NP); e(p, 24, 'friends', 26, play=20); e(p, 25, '', 26, **NP); e(p, 26, 'friends', 26)
e(p, 27, 'friends', 32); e(p, 28, 'friends', 32, play=27); e(p, 29, 'nancyR', 32); e(p, 30, '', 32, **NP); e(p, 31, 'nancyR', 32, play=27); e(p, [32, 33, 34], '', 36, **NP); e(p, 35, '', 36, **NP); e(p, 36, 'paris', 36)
e(p, 37, 'calendar', 42, **NP); e(p, 38, 'nancyR', 42); e(p, 39, '', 42, **NP); e(p, 40, '', 42, **NP); e(p, [41, 42], 'calPage', 42)
e(p, [43, 44], '', 47, **NP); e(p, 45, 'calPage', 47); e(p, [46, 47], 'calendar', 47)
e(p, 48, 'nancyR', 55); e(p, 49, 'nancyR', 55, **NP); e(p, 50, '', 55, **NP); e(p, 51, 'nancyR', 55, play=48); e(p, 52, '', 55, **NP); e(p, 53, 'laptop', 55); e(p, [54, 55], '', 55, **NP)
E[p]['pins'] = {'nancyR': 'I', 'friends': 'friends', 'paris': 'Paris', 'calendar': 'month'}
E[p]['pick'] = ['nancyR', 'friends', 'paris', 'calendar']
# ── 第 2 段：别早到
p = 'p2'
e(p, [0, 1, 2], '', 7, **NP); e(p, 3, 'clock', 7, **NP); e(p, 4, 'clock', 7); e(p, [5, 6, 7], '', 7, **NP)
e(p, [8, 10, 11], '', 18, **NP); e(p, 9, 'clock', 18, **NP); e(p, [12, 13], 'clock', 13); e(p, [14, 15, 16], '', 18, **NP); e(p, [17, 18], 'clock', 18)
e(p, 19, '', 24, **NP); e(p, 20, 'clock', 24, **NP); e(p, 21, 'clock', 24); e(p, 22, '', 24, **NP); e(p, 23, '', 24, **NP); e(p, 24, 'host', 24)
e(p, 25, '', 33, **NP); e(p, 26, 'nancy', 33); e(p, 27, 'nancy', 33, play=25); e(p, [28, 29, 30], 'clock', 30); e(p, [31, 32, 33], '', 33, **NP)
e(p, [34, 35, 36, 38, 39, 40], '', 41, **NP); e(p, 37, 'nancy', 41, **NP); e(p, 41, 'nancy', 41, **NP)
e(p, [42, 43], '', 50, **NP); e(p, 44, 'host', 50); e(p, 45, 'hostFace', 47, **NP); e(p, 46, '', 47, **NP); e(p, 47, 'hostFace', 47); e(p, 48, '', 50, **NP); e(p, 49, 'host', 50, **NP); e(p, 50, 'nancy', 50)
e(p, 51, 'host', 56); e(p, [52, 53], '', 56, **NP); e(p, 54, 'ready', 56, play=51); e(p, [55, 56], 'plates', 56)
E[p]['pins'] = {'nancy': 'I', 'host': 'friend', 'clock': 'time', 'plates': 'everything'}
E[p]['pick'] = ['nancy', 'host', 'clock', 'plates']
# ── 第 3 段：带礼物
p = 'p3'
e(p, [0, 1, 3], '', 10, **NP); e(p, 2, 'gift', 6, **NP); e(p, 4, 'giver', 6); e(p, [5, 6], 'gift', 6); e(p, 7, '', 10, **NP); e(p, 8, 'giver', 10); e(p, 9, 'giver', 10, play=7); e(p, 10, 'host', 10)
e(p, 11, '', 16, **NP); e(p, 12, 'nancy', 16); e(p, 13, 'nancy', 16, **NP); e(p, 14, '', 16, **NP); e(p, 15, 'host', 16); e(p, 16, 'party', 16)
e(p, 17, 'nancy', 20); e(p, 18, '', 20, **NP); e(p, 19, 'hands', 20, **NP); e(p, 20, 'hands', 20)
e(p, [21, 22], '', 24, **NP); e(p, 23, 'host', 24); e(p, 24, '', 24, **NP)
e(p, 25, '', 33, **NP); e(p, [26, 27], 'givers', 33); e(p, 28, 'givers', 33, play=28); e(p, 29, 'gifts', 33); e(p, 30, '', 33, **NP); e(p, 31, 'chocs', 31); e(p, 32, '', 33, **NP); e(p, 33, 'flowers', 33)
e(p, 34, '', 39, **NP); e(p, 35, 'givers', 39, play=34); e(p, 36, 'host', 39); e(p, [37, 38], '', 39, **NP); e(p, 39, 'party', 39)
e(p, 40, 'nancy', 43); e(p, [41, 42], '', 43, **NP); e(p, 43, 'nancyFace', 43)
E[p]['pins'] = {'nancy': 'I', 'host': 'someone', 'gift': 'gift', 'givers': 'everyone', 'chocs': 'chocolates', 'flowers': 'flowers'}
E[p]['pick'] = ['nancy', 'host', 'gift', 'givers', 'chocs', 'flowers']
# ── 第 4 段：穿得合场合
p = 'p4'
e(p, 0, '', 9, **NP); e(p, 1, 'g4', 9); e(p, [2, 3], '', 9, **NP); e(p, 4, 'g4', 9, **NP); e(p, 5, '', 9, **NP); e(p, 6, 'mirror', 9, play=4); e(p, [7, 8], '', 9, **NP); e(p, 9, 'party', 9)
e(p, [10, 11], '', 12, **NP); e(p, 12, 'party', 12); e(p, [13, 14, 16, 18, 21], '', 22, **NP); e(p, 15, 'clothes', 22); e(p, 17, 'nancy', 22, play=15); e(p, 19, 'clothes', 22); e(p, 20, 'guests', 22); e(p, 22, 'clothes', 22)
e(p, [23, 24], '', 25, **NP); e(p, 25, 'summer', 25)
e(p, 26, '', 35, **NP); e(p, 27, 'nancy', 35); e(p, [28, 29, 31, 34], '', 35, **NP); e(p, 30, 'nancy', 35, **NP); e(p, [32, 33], 'blouse', 35); e(p, 35, 'shorts', 35)
e(p, 36, '', 42, **NP); e(p, [37, 38], 'guests', 42); e(p, 39, '', 42, **NP); e(p, [40, 42], 'clothes', 42); e(p, 41, '', 42, **NP); e(p, 43, '', 46, **NP); e(p, 44, 'nancy', 46); e(p, 45, 'nancy', 46, **NP); e(p, 46, 'nancyFace', 46)
E[p]['pins'] = {'nancy': 'I', 'guests': 'everyone', 'summer': 'summer', 'blouse': 'blouse', 'shorts': 'shorts', 'party': 'party'}
E[p]['pick'] = ['nancy', 'guests', 'summer', 'blouse', 'shorts']          # 点她的头、手出 I；点她身上的衬衫、短裤出 blouse、shorts（点中多样取最具体的）
# ── 第 5 段：不熟别问私事
p = 'p5'
e(p, [0, 1, 2, 3, 4], '', 7, **NP); e(p, 5, 'asker', 7, play=5); e(p, [6, 7], 'qL', 7)
e(p, 8, 'pairR', 13, **NP); e(p, 9, 'pairR', 13); e(p, 10, 'pairR', 13, **NP); e(p, 11, '', 13, **NP); e(p, 12, 'pairR', 13); e(p, 13, 'pairR', 13, **NP)
e(p, 14, '', 19, **NP); e(p, 15, 'stranger', 19, **NP); e(p, 16, 'stranger', 19); e(p, [17, 18], '', 19, **NP); e(p, 19, 'stranger', 19)
e(p, 20, 'stranger', 42); e(p, [21, 23, 24, 28, 29, 31, 35, 37], '', 42, **NP); e(p, 22, 'stranger', 42, **NP); e(p, 25, 'asker', 27); e(p, 26, 'asker', 27, play=24); e(p, 27, 'stranger', 27)
e(p, 30, 'age', 30); e(p, 32, 'family', 32); e(p, 33, 'married', 36, **NP); e(p, 34, 'stranger', 36); e(p, 36, 'married', 36); e(p, [38, 39], 'money', 42, **NP); e(p, 40, 'money', 40); e(p, 41, 'stranger', 42); e(p, 42, 'money', 42, **NP)
e(p, 43, 'food', 43); e(p, [44, 46, 47], '', 50, **NP); e(p, 45, 'culture', 45); e(p, [48, 49, 50], 'pairL', 50)
E[p]['pins'] = {'asker': 'others', 'stranger': 'people', 'pairR': 'person', 'qL': 'questions', 'age': 'age', 'family': 'family', 'married': 'married', 'money': 'money', 'food': 'Food', 'culture': 'culture'}
E[p]['pick'] = ['asker', 'stranger', 'pairR', 'qL', 'age', 'family', 'married', 'money', 'food', 'culture']
# ── 第 6 段：说法语；巴黎街头
p = 'p6'
e(p, [0, 1, 2, 3, 5, 6, 9, 10, 11], '', 11, **NP); e(p, 4, '', 11, **NP); e(p, 7, 'nancy', 11, play=4); e(p, 8, 'nancy', 11, **NP)
e(p, 12, 'people', 17); e(p, 13, '', 17, **NP); e(p, 14, 'people', 17); e(p, 15, 'people', 17, play=12); e(p, [16, 17], '', 17, **NP)
e(p, [18, 19, 20, 24, 26, 27], '', 29, **NP); e(p, 21, 'circle', 29, play=26); e(p, [22, 23], 'circle', 29); e(p, 25, 'people', 29); e(p, 28, 'nancy', 29, play=26); e(p, 29, 'nancy', 29, **NP)
e(p, R(30, 35), '', 35, **NP)
e(p, 36, 'nancy', 46); e(p, [37, 38, 39, 40, 41, 44], '', 46, **NP); e(p, 42, 'merci', 46, play=42); e(p, 43, 'circle', 46, play=42); e(p, [45, 46], 'circle', 46)
e(p, 47, 'diana', 57); e(p, 48, 'diana', 57, play=52); e(p, 49, 'cafe', 57, **NP); e(p, 50, 'nancyR', 57); e(p, 51, '', 57, **NP)
e(p, [52, 53, 54], 'diana', 57, **NP); e(p, 55, 'diana', 57); e(p, 56, 'diana', 57, play=47); e(p, 57, 'street', 57)
e(p, [58, 59], 'nancyR', 59, play=58)
E[p]['pins'] = {'nancy': 'I', 'people': 'people', 'diana': 'you', 'street': 'here', 'nancyR': 'I'}
E[p]['pick'] = ['nancy', 'people', 'diana', 'street', 'nancyR']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([0, 3], 'It’s so great to hear from you：it 是形式主语。'), ([6], 'you 指收信的 Diana（她不在这间屋里）。'), ([7, 10, 11], 'Life in Paris is pretty good：巴黎的生活挺好。'), ([15, 16, 18, 19], 'a little lonely at first：一开始有点孤单。'),
           ([20], 'but：一开始孤单，但现在开始交朋友了。'), ([32, 33, 34, 35], 'learn more about the customs here：朋友指着窗外的巴黎给她讲。'), ([39, 40], 'had some … experiences：有过几次经历。'), ([43, 44], 'at a party：在一场聚会上。'),
           ([50, 52, 54, 55], 'share some tips with you：和你（Diana）分享几条建议——就是下面五段。')],
    'p2': [([0], 'First：第一条建议。'), ([1, 2], 'you shouldn’t …：你不应该……（提建议）'), ([5, 6, 7], 'to a party：去参加聚会。'), ([8, 10, 11], 'It’s normal to be …：it 是形式主语。'), ([14, 15, 16], 'or a few minutes late：或者晚几分钟。'),
           ([19, 22, 23], 'arriving early can cause problems：早到会添麻烦。'), ([25], 'Once：有一次——下面是她自己的例子。'), ([31, 32, 33], 'to a party'), ([34, 35, 36, 38, 39, 40], 'Usually that’s the polite thing to do：通常这样才礼貌——她原来这样以为。'),
           ([42, 43], 'But my friend …'), ([46], 'so surprised：非常吃惊（so 加强语气）。'), ([48], 'to see me：看到我（才吃惊）。'), ([52, 53], 'was still getting …：他还在准备（过去进行时）。')],
    'p3': [([0], 'Second：第二条建议。'), ([1, 3], 'it’s important to bring a gift：it 是形式主语。'), ([7], 'when：去别人家做客的时候。'), ([11], 'When I attended …：她去朋友的聚会那一次。'), ([14], 'my friend’s party'), ([18], 'didn’t：没有。'),
           ([21, 22], 'It wasn’t his birthday：那天不是他的生日。'), ([24], 'birthday：不是生日，大家还是带了礼物。'), ([25], 'but：不是生日，但大家都带了礼物。'), ([30], 'like：比如。'), ([32], 'or：或者。'), ([34, 37, 38], 'to thank him for the party：为这场聚会谢谢他。'), ([41, 42], 'was so embarrassed：非常难为情。')],
    'p4': [([0], 'Third：第三条建议。'), ([2, 3], 'should always：总是应该。'), ([5, 7, 8], 'dress for the occasion：穿得适合场合。'), ([10, 11], 'At that party'), ([13, 14, 16], 'it was surprising to see …：it 是形式主语。'), ([18, 21], 'how nicely everyone was dressed：大家穿得多漂亮。'),
           ([23, 24], 'It was summer：那时是夏天。'), ([26], 'so：所以（结果）。'), ([28, 29, 31, 34], 'was just wearing a simple blouse and shorts'), ([36, 39], 'But everyone else was …'), ([41], 'so … that：so 后面是原因（穿得那么好）。'), ([43], 'that：后面是结果（她觉得自己傻）。')],
    'p5': [([0], 'Fourth：第四条建议。'), ([1, 2, 3, 4], 'it’s best not to ask …：最好不要问……（it 是形式主语）。'), ([11], 'the person'), ([14, 17, 18], 'Many French people are quite private.'), ([21, 23, 24], 'don’t like it when …：不喜欢别人……'),
           ([28, 29, 31], 'about their age, their family …'), ([35, 37], 'whether they are married, or …'), ([44, 46, 47], 'Food and culture, however, are …：可是吃的和文化是安全的话题。')],
    'p6': [([0, 1, 2, 3], 'Last but not least：最后一条，但同样重要。'), ([4, 5], 'make sure：一定要……'), ([6], 'you 指 Diana。'), ([9, 10, 11], 'whenever you can：只要能说就说。'), ([13], 'Lots of people'), ([16, 17], 'speak English here：这里很多人说英语。'),
           ([18, 19, 20, 24], 'but you can develop … with them'), ([26, 27], 'if you use French：如果你说法语（条件）。'), (R(30, 35), 'It’s very important in their culture：说法语在他们的文化里很重要。'), ([37, 38, 39, 40, 41], 'I found that even a simple …'), ([44], 'go a long way：很管用。'),
           ([51], 'what I mean：我说的意思。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 每段选主题句（选词填空：每段的主题句，和一句例子句混在一起）；1c 前四问配对；1d 思维导图的五个主题配建议；1a 打勾、1c 第 5 问、1e 开放题不放
EX = {'ideas': [], 'tf': [], 'notes': ['Life in Paris: Nancy shares some tips', 'Arrival time: don’t arrive early', 'Gifts: bring a gift', 'How to dress: dress for the occasion', 'Conversation topics: no personal questions', 'Getting along with others: use French'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read Nancy’s email about party manners in France. Underline the topic sentences.', 'zh': '每段的主题句是哪一句？把它放进这一段的空里（有几句不是主题句）。',
         'items': [['Paragraph 2: ___', 'First, you shouldn’t arrive early to a party.', 'p2'],
                   ['Paragraph 3: ___', 'Second, it’s important to bring a gift when you visit someone.', 'p3'],
                   ['Paragraph 4: ___', 'Third, you should always try to dress for the occasion.', 'p4'],
                   ['Paragraph 5: ___', 'Fourth, it’s best not to ask personal questions unless you know the person well.', 'p5'],
                   ['Paragraph 6: ___', 'Last but not least, make sure you use French whenever you can.', 'p6']],
         'extra': ['Once, I arrived 10 minutes early to a party.', 'I was so embarrassed!', 'It was summer, so I was just wearing a simple blouse and shorts.', 'Many French people are quite private.', 'I found that even a simple “merci” goes a long way!']},
        {'type': 'match', 'no': '1c', 'q': 'Read the email again and answer the questions.', 'zh': '再读一遍，把问题和课文里的答案配起来（第 5 问开放，不放）。',
         'pairs': [['How did Nancy feel at the beginning of her stay in France?', 'She was a little lonely.', 'p1'],
                   ['What were the three mistakes that Nancy made at the party?', 'She arrived 10 minutes early, she didn’t bring anything, and she was just wearing a simple blouse and shorts.', 'p2'],
                   ['What should you not ask about when talking to someone in France?', 'Their age, their family, whether they are married, or how much money they make.', 'p5'],
                   ['Why does Nancy ask Diana to speak in French whenever possible?', 'You can develop closer relationships with people if you use French. It’s very important in their culture.', 'p6']]},
        {'type': 'match', 'no': '1d', 'q': 'Read again and complete the mind map with the tips from the email.', 'zh': '思维导图：Attending French parties 的五个主题，各配上邮件里的建议。',
         'pairs': [['Arrival time', 'Don’t arrive early. Be on time or a few minutes late.', 'p2'],
                   ['Gifts', 'Bring a gift when you visit someone, like chocolates or flowers.', 'p3'],
                   ['How to dress', 'Dress for the occasion.', 'p4'],
                   ['Conversation topics', 'Don’t ask personal questions unless you know the person well. Food and culture are safe topics.', 'p5'],
                   ['Getting along with others', 'Use French whenever you can.', 'p6']]}],
      'no': {}, 'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
