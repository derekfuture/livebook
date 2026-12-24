# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：书房
p = 'p1'
e(p, 0, '', 6, **NP); e(p, 1, 'hero', 1); e(p, 2, '', 6, **NP); e(p, 3, '', 6, **NP); e(p, 4, 'memory', 6, play=4); e(p, 5, '', 6, **NP); e(p, 6, 'memory', 6)
e(p, R(7, 13), '', 14, **NP); e(p, 14, '', 17, **NP); e(p, 15, 'memory', 17, play=15); e(p, 16, 'memory', 17); e(p, 17, 'memory', 17, play=15)
E[p]['pins'] = {'hero': 'you', 'memory': 'memory'}
E[p]['pick'] = ['hero', 'memory']
# ── 第 2 段：两种记忆、电话号码、旧卡片、真正的问题
p = 'p2'
e(p, [0, 1], '', 6, **NP); e(p, [2, 4], 'memory', 11); e(p, [3, 5], '', 6, **NP); e(p, 6, 'memory', 11)
e(p, [7, 8], 'board', 8); e(p, 9, '', 11, **NP); e(p, [10, 11], 'shelf', 11)
e(p, [12, 13], 'board', 13); e(p, 14, '', 17, **NP); e(p, 15, 'hero', 17); e(p, 16, 'notes', 17, **NP); e(p, 17, 'notes', 17)
e(p, 18, 'notes', 22, **NP); e(p, 19, 'hero', 22); e(p, R(20, 26), '', 26, **NP)
e(p, 27, '', 29, **NP); e(p, [28, 29], 'num', 29)
e(p, 30, '', 37, **NP); e(p, 31, 'hero', 37); e(p, [32, 33], '', 37, **NP); e(p, 34, 'phone', 37, play=34); e(p, 35, '', 37, **NP); e(p, 36, 'phone', 37); e(p, 37, 'phone', 37, play=34)
e(p, [38, 39], 'shelf', 39); e(p, [40, 41, 43], '', 44, **NP); e(p, 42, 'shelf', 44); e(p, 44, 'shelf', 45, **NP); e(p, 45, 'oldCards', 45)
e(p, 46, '', 52, **NP); e(p, 47, 'days', 47); e(p, 48, 'years', 48); e(p, 49, '', 52, **NP); e(p, [50, 51], '', 52, **NP); e(p, 52, 'life', 52)
e(p, R(53, 59), '', 62, **NP); e(p, 60, 'hero', 62); e(p, [61, 62], 'qShelf', 69, **NP)
e(p, 63, 'q', 65); e(p, 64, 'hero', 65); e(p, 65, 'q', 65, play=63); e(p, 66, 'qShelf', 69, play=66); e(p, 67, '', 69, **NP); e(p, [68, 69], 'shelf', 69)
e(p, R(70, 80), '', 80, **NP); e(p, 81, 'hero', 86); e(p, 82, '', 86, **NP); e(p, 83, 'shelf', 86, **NP); e(p, 84, '', 86, **NP); e(p, [85, 86], 'shelf', 86)
e(p, 87, 'hero', 90, play=87); e(p, 88, 'hero', 90, play=87); e(p, 89, '', 90, **NP); e(p, 90, 'hero', 90)
E[p]['pins'] = {'hero': 'you', 'board': 'memory', 'shelf': 'memory', 'num': 'numbers', 'phone': 'phone', 'q': 'what', 'days': 'days', 'years': 'years', 'life': 'lifetime', 'notes': 'things'}
E[p]['pick'] = ['num', 'q', 'days', 'years', 'life', 'phone', 'notes', 'hero', 'board', 'shelf']
# ── 第 3 段：整页的字、细节、要点卡片
p = 'p3'
e(p, 0, '', 2, **NP); e(p, 1, 'hero', 2, play=1); e(p, 2, 'hero', 2)
e(p, 3, '', 11, **NP); e(p, 4, 'hero', 11); e(p, 5, '', 11, **NP); e(p, 6, 'bits', 11, play=6); e(p, 7, '', 11, **NP); e(p, 8, 'bits', 11, **NP); e(p, [9, 10], '', 11, **NP); e(p, 11, 'bits', 11)
e(p, 12, '', 20, **NP); e(p, 13, 'hero', 15, play=13); e(p, 14, 'sumPen', 15, play=13); e(p, 15, 'sum', 15); e(p, 16, '', 20, **NP); e(p, 17, 'sumPen', 20, play=13); e(p, 18, 'sumPen', 20, **NP); e(p, [19, 20], 'sum', 20)
e(p, R(21, 24), '', 29, **NP); e(p, 25, 'sum', 29, **NP); e(p, 26, '', 29, **NP); e(p, 27, 'sum', 29, play=28); e(p, 28, '', 29, **NP); e(p, 29, 'sum', 29)
e(p, 30, 'page', 35, play=30); e(p, 31, '', 35, **NP); e(p, 32, 'page', 35); e(p, [33, 34], '', 35, **NP); e(p, 35, 'page', 35)
E[p]['pins'] = {'hero': 'you', 'page': 'passage', 'sum': 'summary', 'bits': 'details'}
E[p]['pick'] = ['sum', 'bits', 'page', 'hero']
# ── 第 4 段：回头看、褪色、40 分钟、休息、讨论、教别人
p = 'p4'
e(p, 0, '', 5, **NP); e(p, 1, 'sum', 2, play=1); e(p, 2, 'sum', 2); e(p, 3, '', 5, **NP); e(p, 4, 'lost', 5, play=3); e(p, 5, 'lost', 5)
e(p, 6, '', 12, **NP); e(p, 7, 'sum', 12, **NP); e(p, 8, 'hero', 12); e(p, 9, 'sum', 12, play=9); e(p, 10, 'sum', 12); e(p, 11, 'hero', 12); e(p, 12, 'sum', 12, **NP)
e(p, 13, '', 19, **NP); e(p, [14, 15], 'sum', 19, **NP); e(p, 16, 'hero', 19); e(p, 17, '', 19, **NP); e(p, 18, 'sum', 19, play=14); e(p, 19, 'sum', 19)
e(p, 20, '', 27, **NP); e(p, 21, 'hero', 27); e(p, [22, 23], '', 27, **NP); e(p, 24, 'hero', 27, play=21); e(p, 25, 'hero', 27, **NP); e(p, 26, '', 27, **NP); e(p, 27, 'hero', 27)
e(p, 28, 'hero', 31, **NP); e(p, 29, 'hero', 31, play=28); e(p, 30, '', 31, **NP); e(p, [31, 32], 'clock', 31)
e(p, [33, 34], '', 37, **NP); e(p, 35, 'hero', 37, play=35); e(p, 36, '', 37, **NP); e(p, 37, 'hero', 37)
e(p, 38, 'hero', 46); e(p, [39, 40], '', 46, **NP); e(p, 41, 'q', 46, **NP); e(p, 42, 'q', 42); e(p, 43, '', 46, **NP); e(p, 44, 'heroFriend', 46, play=43); e(p, 45, 'q', 46); e(p, 46, '', 46, **NP); e(p, 47, 'friend', 46)
e(p, [48, 49], '', 51, **NP); e(p, 50, 'heroFriend', 51, play=50); e(p, 51, 'friend', 51)
E[p]['pins'] = {'hero': 'you', 'friend': 'others', 'q': 'information'}
E[p]['pick'] = ['q', 'friend', 'hero']
# ── 第 5 段：墙上的图、胶片、耳机
p = 'p5'
e(p, R(0, 4), '', 9, **NP); e(p, 5, 'hero', 9, **NP); e(p, [6, 7, 8], '', 9, **NP); e(p, 9, 'hero', 9)
e(p, 10, 'images', 18, play=10); e(p, 11, 'images', 18); e(p, 12, '', 18, **NP); e(p, 13, '', 18, **NP); e(p, 14, 'table', 14); e(p, 15, 'graph', 15); e(p, 16, '', 18, **NP); e(p, [17, 18], 'mmap', 18)
e(p, 19, '', 21, **NP); e(p, 20, 'mmap', 21, play=20); e(p, 21, 'mmap', 21)
e(p, 22, 'hero', 38); e(p, [23, 24], '', 38, **NP); e(p, 25, 'film', 29, play=25); e(p, 26, '', 29, **NP); e(p, 27, 'film', 29); e(p, 28, '', 29, **NP); e(p, 29, 'film', 29)
e(p, 30, '', 38, **NP); e(p, 31, 'hero', 38, play=31); e(p, 32, 'film', 38); e(p, [33, 34], '', 38, **NP); e(p, 35, 'hero', 38); e(p, [36, 37], '', 38, **NP); e(p, 38, 'film', 38)
e(p, [39, 40], '', 46, **NP); e(p, 41, 'hero', 46, **NP); e(p, R(42, 45), '', 46, **NP); e(p, 46, 'hero', 46)
e(p, [47, 48], '', 51, **NP); e(p, 49, 'phones', 51, play=49); e(p, 50, '', 51, **NP); e(p, 51, 'recorder', 51); e(p, 52, 'q', 51)
e(p, [53, 54], '', 56, **NP); e(p, 55, '', 56, **NP); e(p, 56, 'q', 56, play=55)
E[p]['pins'] = {'hero': 'you', 'table': 'tables', 'graph': 'graphs', 'mmap': 'maps', 'film': 'film', 'q': 'information'}
E[p]['pick'] = ['q', 'table', 'graph', 'mmap', 'film', 'hero']
# ── 第 6 段：睡、吃、锻炼
p = 'p6'
e(p, R(0, 3), '', 3, **NP); e(p, 4, 'shelf', 6, play=4); e(p, 5, '', 6, **NP); e(p, 6, 'shelf', 6); e(p, 7, '', 9, **NP); e(p, 8, 'hero', 9, **NP); e(p, 9, 'hero', 9)
e(p, 10, 'hero', 11, play=7); e(p, 11, 'hero', 11)
e(p, 12, '', 14, **NP); e(p, 13, 'hero', 14); e(p, 14, 'hero', 14, **NP); e(p, 15, '', 19, **NP); e(p, 16, 'hero', 19); e(p, 17, 'shelf', 19, play=15); e(p, 18, '', 19, **NP); e(p, 19, 'shelf', 19)
e(p, 20, 'hero', 21); e(p, 21, 'hero', 21, play=20); e(p, [22, 23], '', 32, **NP); e(p, 24, 'n6', 32, **NP); e(p, 25, '', 32, **NP); e(p, [26, 27], 'n6', 27); e(p, 28, '', 32, **NP); e(p, 29, 'n6', 32, play=29); e(p, 30, '', 32, **NP); e(p, [31, 32], 'shelf', 32)
e(p, 33, 'hero', 34, play=33); e(p, 34, 'hero', 34)
e(p, 35, '', 38, **NP); e(p, 36, 'hero', 43); e(p, 37, 'food', 38, **NP); e(p, 38, 'food', 38); e(p, R(39, 43), '', 43, **NP)
e(p, 44, 'foodDrink', 47); e(p, 45, 'food', 45); e(p, 46, '', 47, **NP); e(p, 47, 'glass', 47, play=47); e(p, 48, '', 54, **NP); e(p, 49, '', 54, **NP); e(p, 50, '', 54, **NP); e(p, 51, 'hero', 54); e(p, 52, 'n6', 54, play=53); e(p, [53, 54], 'n6', 54, **NP)
e(p, 55, 'hero', 55, play=55)
e(p, 56, '', 60, **NP); e(p, [57, 59, 60], 'hero', 60); e(p, 58, '', 60, **NP); e(p, 61, 'shelf', 64, play=61); e(p, [62, 63], '', 64, **NP); e(p, 64, 'shelf', 64); e(p, [65, 66], '', 67, **NP); e(p, 67, 'hero', 67)
e(p, 68, 'hero', 74); e(p, [69, 70], '', 74, **NP); e(p, 71, 'hero', 74, play=71); e(p, R(72, 74), '', 74, **NP)
E[p]['pins'] = {'hero': 'you', 'shelf': 'memory', 'food': 'food', 'glass': 'drink', 'n6': 'information'}
E[p]['pick'] = ['n6', 'food', 'glass', 'hero', 'shelf']
# ── 第 7 段：书和网上、试几种方法、书架满满地亮着
p = 'p7'
e(p, R(0, 7), '', 10, **NP); e(p, 8, 'books', 8); e(p, 9, '', 10, **NP); e(p, 10, 'phone', 10)
e(p, 11, 'methods', 14, play=11); e(p, [12, 13], '', 14, **NP); e(p, 14, 'methods', 14)
e(p, [15, 16], '', 22, **NP); e(p, [17, 18], 'mmap', 22); e(p, 19, 'n7', 22, play=19); e(p, [20, 21], '', 22, **NP); e(p, 22, 'hero', 22)
e(p, 23, 'hero', 29); e(p, 24, '', 29, **NP); e(p, 25, 'hero', 29, **NP); e(p, 26, '', 29, **NP); e(p, 27, 'shelf', 29, play=24); e(p, 28, '', 29, **NP); e(p, 29, 'shelf', 29)
E[p]['pins'] = {'hero': 'you', 'books': 'books', 'shelf': 'memory'}
E[p]['pick'] = ['books', 'hero', 'shelf']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明画面怎样对应
for pk, rules in {
    'p1': [([0, 2, 3], 'Would you like to …：文章直接问读者（画面里他坐在书桌前）。'), ([7, 8, 9], 'To start with：首先。'), ([10, 11, 12, 13, 14], 'it is important to understand …：先弄懂记忆是怎样运作的——下面就讲。')],
    'p2': [([0, 1, 3, 5], 'There are two main kinds of memory：书房里两样东西——桌角的便签板（短时记忆）和身后的书架（长时记忆）。'), ([9], 'and：和。'), ([14], 'helps you remember：帮你记住。'),
           ([20, 21, 22, 23, 24, 25, 26], 'may only need for a short time：只在短时间里要用。'), ([27], 'like：比如——下面的电话号码。'), ([30, 32, 33], 'when you need to …：要打电话的时候。'), ([35], 'a：一（个）。'),
           ([40, 41, 43], 'is the ability to …：是……的能力。'), ([46, 49], 'for days, years, or even a lifetime：书架上的卡片一张比一张旧。'), ([50, 51], 'even a lifetime：最旧的那一张是小时候画的。'),
           ([53, 54, 55, 56, 57], 'So the real question is：真正的问题是——下面这个问句。'), ([58, 59], 'How do you …：你怎样……（问句，还没回答：卡片停在半路）。'),
           ([70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80], 'By using … and leading …：用记忆技巧、过健康的生活——后面几段一条条讲。'), ([82, 84], 'will see some great results：书架亮了一下。'), ([89], 'a：一（下）。')],
    'p3': [([0], 'First：第一条方法。'), ([3], 'However：可是——就算专心，也可能记不全。'), ([5, 7], 'might fail to remember：可能记不住。'), ([9, 10], 'all the details：一小片一小片的细节掉下去了。'), ([12], 'So：所以——他拿起笔。'),
           ([16], 'by：通过（写下要点的方式）。'), ([21, 22, 23, 24, 26], 'After all, it is easier to …：毕竟……更容易。'), ([28], 'a：一份。'), ([30, 31, 33, 34], 'than every word in a passage：整页的字往书架凑，太大放不下，又落了回去。')],
    'p4': [([0], 'Second：第二条方法。'), ([3], 'or：否则。'), ([6, 13], 'The more …, the more …：越……，就越……——他回头看一次，那张卡片就亮一次。'), ([17], 'will：将会。'),
           ([20], 'However：可是——也不能把大脑累坏。'), ([22, 23], 'should not：不应该。'), ([26], 'your：你的。'), ([30], 'for：（表示持续多久）'), ([33, 34], 'and then：然后。'), ([36], 'a：一（次）。'),
           ([39, 40], 'can also：也可以。'), ([43, 49], 'by：通过。'), ([46], 'with：和。'), ([48], 'or：或者。')],
    'p5': [([0, 1, 2, 3, 4, 6, 7, 8], 'A third way is to make use of your senses：第三条方法——利用你的感官（看、听……）。'), ([12, 13], 'by using：通过使用。'), ([16], 'and：和。'), ([19], 'to：为了。'),
           ([23, 24], 'can also：也可以。'), ([26, 28], 'a story with information：用要记的内容编成的故事。'), ([30], 'and：并且。'), ([33, 34], 'in your mind：在脑海里。'), ([36, 37], 'like a film：像一部电影。'),
           ([39, 40, 42, 43, 44, 45], 'In addition, make use of your other senses：另外，也用上别的感官。'), ([47, 48], 'For example：例如。'), ([50], 'to：（listen to 听）'), ([53, 54, 55], 'can be very effective：很有效——那张卡片飞上了书架。')],
    'p6': [([0, 1, 2, 3], 'Last but not least：最后一条，但同样重要。'), ([5], 'your：你的。'), ([7], 'by：通过。'), ([12], 'While：在……的时候。'), ([15, 18], 'your：你的。'),
           ([22, 23, 25, 28, 30], 'makes it harder for … to …：让……更难……——他翻来覆去，那张新卡片飞不上书架。'), ([35], 'Your：你的。'),
           ([39, 40, 41, 42, 43], 'like an engine needs fuel：就像发动机需要燃料——他吃着早饭，书架一层层亮起来。'), ([46], 'and：和。'), ([48, 49, 50], 'will help your brain work：会帮你的大脑工作。'),
           ([56, 58], 'A healthy and active body：健康、爱活动的身体。'), ([62, 63, 65, 66], 'both your memory and your mind：记忆力和头脑都……'), ([69, 70], 'can also：也能。'), ([72, 73, 74], 'stress and anxiety：压力和焦虑——他停下来，长出一口气，松快了。')],
    'p7': [([0, 1, 2, 3], 'Many more memory techniques：还有很多记忆方法。'), ([4, 5, 6, 7], 'can be found in …：能在……里找到。'), ([9], 'or：或者。'), ([12, 13], 'some different methods：几种不同的方法——要点卡片、耳机、思维导图轮流亮。'),
           ([15, 16], 'to see：看看。'), ([20, 21], 'work best for you：对你最有效。'), ([24, 26, 28], 'are sure to improve your memory：一定会提高你的记忆力——书架满满地亮着。')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：课本没有段意配对；1b 第 1–5 题改成问题和答案配对（引擎只有配对和选词填空），答案照课文；1c 判断 S / L（原题，选词填空）；1d 思维导图改成选词填空，空照课本、答案照课文；1a、1e 开放题不放
EX = {'ideas': [], 'tf': [],
      'more': [
        {'type': 'match', 'no': '1b', 'q': 'Read the text and answer the questions.', 'zh': '读课文，给每个问题选出课文里的答案。',
         'pairs': [['What is the real question about improving one’s memory?', 'How do you make sure what you learn enters your long-term memory?', 'p2'],
                   ['What is the right way to take notes?', 'Write down key points.', 'p3'],
                   ['Why is taking a break necessary for your brain?', 'You should not wear out your brain.', 'p4'],
                   ['How can you use your senses to help you remember better?', 'Create images, view information in your mind like a film, and listen to recorded information.', 'p5'],
                   ['Why is staying healthy important for a good memory?', 'Sleep, healthy food and drink, and exercise all boost your memory.', 'p6']]},
        {'type': 'cloze', 'no': '1c', 'q': 'What kind of memory is needed for these tasks? Write S for short-term memory or L for long-term memory.', 'zh': '这些事要用哪种记忆？短时记忆填 S，长时记忆填 L。',
         'items': [['You need to remember what you are going to say in a speech next week. ___', 'L'], ['You need to remember a new friend’s name. ___', 'L'],
                   ['You need to remember an address until you find a piece of paper to write it down. ___', 'S'], ['You need to remember the password to your online bank account. ___', 'L']]},
        {'type': 'cloze', 'no': '1d', 'q': 'Read again and complete the mind map.', 'zh': '再读一遍，把思维导图填完整（改成选词填空）。',
         'items': [['Pay attention: try taking notes by writing down ___.', 'key points', 'p3'],
                   ['Use it or lose it: ___ what you learn.', 'review', 'p4'],
                   ['Use it or lose it: study for 40 minutes, and then take a ___.', 'break', 'p4'],
                   ['Use it or lose it: discuss it with others or ___ others.', 'teach', 'p4'],
                   ['Use senses: create images by using tables, graphs, and ___.', 'mind maps', 'p5'],
                   ['Use senses: view it in your mind like a ___.', 'film', 'p5'],
                   ['Use senses: listen to ___ information.', 'recorded', 'p5'],
                   ['Stay healthy: sleep well, eat well, and ___.', 'exercise', 'p6']],
         'extra': ['details', 'passage']}],
      'no': {}, 'notes': ['Understand how memory works.', 'Short-term memory and long-term memory', 'Pay attention', 'Use it or lose it', 'Use senses', 'Stay healthy', 'Try different methods.'],
      'ex': '课本 1b、1c、1d · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
