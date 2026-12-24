"""u1friends 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json）、entmap.json、exercise.json。改了重跑：python3 mk_data.py
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法（Grammar Focus，印刷 23 页）：一般现在时的 be（I am、he / she / it is、you / we / they are）说个人信息；人称代词和物主代词（I … my、she … her）。七年级上册：词卡写到够用就停。
书后词汇表（印刷 106–107 页，PDF 第 114–115 页）Unit 1 里这篇课文的词：guitar、tennis、would 是黑体（要会用）；parrot 不加黑；
短语 play the guitar、would (’d) like to；专有名词 Beijing roast duck 北京烤鸭、Singapore 新加坡、the Great Wall 长城、Pauline 保利娜、Lee 李、Coco 科科、London 伦敦（英国首都）、UK 英国、Peter 彼得、Brown 布朗。其余的词是小学和前面几个单元学过的。
事实（写进卡里的）：新加坡是东南亚的岛国，又叫“狮城”；伦敦是英国首都；UK = the United Kingdom；北京烤鸭片成薄片，用薄饼卷着、配葱丝和甜面酱吃；北京北面的山上有长城（八达岭、慕田峪）。出处见 词表.md。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'),
      'name': ('noun', 'Proper Noun (Name) · 专有名词（人名）'), 'pet': ('noun', 'Proper Noun (Name) · 专有名词（宠物的名字）'), 'place': ('noun', 'Proper Noun (Place) · 专有名词（地名）'),
      'country': ('noun', 'Proper Noun (Country) · 专有名词（国名）'), 'lang': ('noun', 'Proper Noun (Language) · 专有名词（语言）'), 'dish': ('noun', 'Proper Noun (Dish) · 专有名词（菜名）'),
      'num': ('num', 'Number · 数词'), 'interj': ('interj', 'Interjection · 感叹词'),
      'im': ('pron', 'Pronoun + be · I am 的缩写（一般现在时）'), 'its': ('pron', 'Pronoun + be · it is 的缩写（一般现在时）'),
      'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词 be（一般现在时）'), 'linkbase': ('verb', 'Linking Verb · 系动词 be 的原形（跟在 to 后面）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vcan': ('verb', 'Verb · 动词原形（跟在 can 后面）'),
      'vdo': ('verb', 'Verb · 动词原形（跟在助动词 do 后面）'), 'vwould': ('verb', 'Verb · 动词原形（跟在 would 后面）'),
      'modal': ('aux', 'Modal Verb · 情态动词'), 'doaux': ('aux', 'Auxiliary Verb · 助动词（do 帮着构成一般疑问句）'),
      'adj': ('adj', 'Adjective · 形容词'), 'adv': ('adv', 'Adverb · 副词'), 'advt': ('adv', 'Adverb of Time · 时间副词'), 'advf': ('adv', 'Adverb of Frequency · 频度副词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'quant': ('det', 'Quantifier · 数量限定词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'part': ('part', 'Infinitive Marker · 不定式符号')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语',
     'ta': 'time adverbial · 时间状语', 'pla': 'place adverbial · 地点状语', 'lv': 'linking verb · 系动词', 'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词',
     'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词', 'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式',
     'ref': 'referent · 指代对象', 'gr': 'greeting · 问候语', 'slv': 'subject + linking verb · 主语＋系动词'}
ZH = {k: v.split(' · ')[1] for k, v in S.items()}
WC = {}
def c(p, i, pos, ipa, mean, se, lk=(), ch=None, wb=None, **kw):
    pk, pl = PL[pos]; d = {'w': W[p]['words'][i]['w'], 'pos': pk, 'posL': pl, 'ipa': ipa, 'mean': mean, 'se': se, 'lk': []}
    for q in lk:
        r = [q[0], S[q[1]]]
        if len(q) > 2: r += [q[2]] + ([ZH[q[3]] if q[3] in ZH else q[3]] if len(q) > 3 else [])
        d['lk'].append(r)
    if ch: d['ch'] = ch
    if wb: d['wb'] = wb
    d.update(kw); WC.setdefault(p, {})[str(i)] = d
IM = 'I’m = I am（主语是 I，be 用 am）'
YO = 'be … years old ……岁（说年龄用 be）'
LIVE = 'live in + 地方 住在某地'
FAV = 'my favourite … is … 我最喜欢的……是……'
FAVW = '英式拼作 favourite，美式拼作 favorite'
ASK = '人物转过来面向读帖子的人（我们）问'
# ── 第 1 段（Pauline）
p = 'p1'
c(p, 0, 'interj', '/haɪ/', '你好；嗨', '问候语', [], 'Hi! 你好！（打招呼）')
c(p, 1, 'im', '/aɪm/', '我是', '主语＋系动词', [(3, 'pv', 'Pauline Lee', 'pv')], IM)
for i in (2, 3): c(p, i, 'name', '/pɔːˈliːn liː/', '保利娜·李（人名）', '表语', [(1, 'slv')], '英语人名：名在前，姓在后（Pauline 是名，Lee 是姓）', grp=[2, 3], head='Pauline Lee')
c(p, 4, 'conj', '/ənd/', '而且', '连词', [(1, 'slv'), (5, 'slv')], 'and 连起两个分句：我是……，而且我……岁')
c(p, 5, 'im', '/aɪm/', '我是（说年龄）', '主语＋系动词', [(8, 'pv', '14 years old', 'pv')], IM)
c(p, 6, 'num', '/ˌfɔːˈtiːn/', '十四', '表语', [(8, 'pv', '14 years old', 'pv'), (5, 'slv')], YO)
c(p, 7, 'np', '/jɪəz/', '年（复数）', '表语', [(8, 'pv', '14 years old', 'pv'), (5, 'slv')], YO, 'year → years（14 年，用复数）')
c(p, 8, 'adj', '/əʊld/', '……岁的', '表语', [(5, 'slv'), (8, 'pv', '14 years old', 'pv')], YO)
c(p, 9, 'subj', '/aɪ/', '我（Pauline）', '主语', [(10, 'p')])
c(p, 10, 'vpres', '/lɪv/', '居住；住', '谓语', [(9, 's'), (12, 'pla', 'in Singapore', 'pla')], LIVE)
c(p, 11, 'prep', '/ɪn/', '在（某个国家、城市）', '介词', [(12, 'po'), (10, 'p')], LIVE)
c(p, 12, 'country', '/ˌsɪŋəˈpɔː/', '新加坡', '介词宾语', [(11, 'pr')], 'Singapore 新加坡（东南亚的岛国，又叫“狮城”）')
c(p, 13, 'prep', '/wɪð/', '和……一起', '介词', [(16, 'po', 'my big family', 'po'), (10, 'p')], 'live with … 和……住在一起')
c(p, 14, 'poss', '/maɪ/', '我的', '限定词', [(16, 'po')], 'I → my（我 → 我的）')
c(p, 15, 'adj', '/bɪɡ/', '大的（人多的）', '定语', [(16, 'po'), (14, 'det')], 'a big family 一个大家庭（家里人多）')
c(p, 16, 'n', '/ˈfæməli/', '家；家人', '介词宾语', [(13, 'pr'), (14, 'det'), (15, 'at')])
c(p, 17, 'subj', '/aɪ/', '我（Pauline）', '主语', [(18, 'p')])
c(p, 18, 'vpres', '/hæv/', '有；养（宠物）', '谓语', [(17, 's'), (20, 'o', 'a pet', 'o')], 'have a pet 养宠物')
c(p, 19, 'a', '/ə/', '一（只）', '冠词', [(20, 'o')])
c(p, 20, 'n', '/pet/', '宠物', '宾语', [(18, 'p'), (19, 'art')], 'have a pet 养了一只宠物')
c(p, 21, 'its', '/ɪts/', '它是', '主语＋系动词', [(23, 'pv', 'a parrot', 'pv'), (20, 'ref', 'pet', 'ref')], 'It’s = It is（主语是 it，be 用 is）')
c(p, 22, 'a', '/ə/', '一（只）', '冠词', [(23, 'pv')])
c(p, 23, 'n', '/ˈpærət/', '鹦鹉', '表语', [(21, 'slv'), (22, 'art')], 'a parrot 一只鹦鹉（会学人说话的鸟）')
c(p, 24, 'poss', '/hɜː/', '她的（指鹦鹉 Coco）', '限定词', [(25, 's'), (23, 'ref', 'parrot', 'ref')], 'she → her（她 → 她的）；有名字的宠物常用 she 或 he 来说')
c(p, 25, 'n', '/neɪm/', '名字', '主语', [(24, 'det'), (26, 'lv'), (27, 'pv')], 'Her name is … 她的名字叫……')
c(p, 26, 'linkpres', '/ɪz/', '是', '系动词', [(25, 's', 'Her name', 's'), (27, 'pv')], 'name 是单数，be 用 is')
c(p, 27, 'pet', '/ˈkəʊkəʊ/', '科科（鹦鹉的名字）', '表语', [(26, 'lv'), (25, 's', 'Her name', 's')])
c(p, 28, 'subj', '/ʃiː/', '她（指 Coco）', '主语', [(29, 'mv'), (27, 'ref', 'Coco', 'ref')])
c(p, 29, 'modal', '/kən/', '能；会', '情态动词', [(28, 's'), (30, 'p')], 'can + 动词原形：能做某事')
c(p, 30, 'vcan', '/spiːk/', '说（某种语言）', '谓语', [(29, 'mv'), (32, 'o', 'some Chinese', 'o')], 'speak + 语言：说某种语言（speak Chinese 说汉语）')
c(p, 31, 'quant', '/sʌm/', '一些', '限定词', [(32, 'o')], 'some Chinese 一些汉语（会说几句中文）')
c(p, 32, 'lang', '/ˌtʃaɪˈniːz/', '汉语；中文', '宾语', [(30, 'p'), (31, 'det')], 'Chinese 首字母大写：汉语；中国的')
c(p, 33, 'poss', '/maɪ/', '我的', '限定词', [(35, 's')])
c(p, 34, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(35, 's'), (33, 'det')], FAV, FAVW)
c(p, 35, 'n', '/spɔːt/', '体育运动', '主语', [(33, 'det'), (34, 'at'), (36, 'lv'), (37, 'pv')], 'My favourite sport is … 我最喜欢的运动是……')
c(p, 36, 'linkpres', '/ɪz/', '是', '系动词', [(35, 's', 'My favourite sport', 's'), (37, 'pv')], 'sport 是单数，be 用 is')
c(p, 37, 'nu', '/ˈtenɪs/', '网球（运动）', '表语', [(36, 'lv'), (35, 's', 'My favourite sport', 's')], 'play tennis 打网球（球类运动前不加 the）')
c(p, 38, 'subj', '/aɪ/', '我（Pauline）', '主语', [(40, 'p')])
c(p, 39, 'advf', '/ˈɒfn/', '经常', '状语', [(40, 'p')], 'often 放在动词前面：I often play … 我经常打……')
c(p, 40, 'vpres', '/pleɪ/', '打（球）', '谓语', [(38, 's'), (39, 'ad'), (41, 'o'), (46, 'ta', 'after school', 'ta')], 'play tennis 打网球；经常做的事用一般现在时')
c(p, 41, 'obj', '/ɪt/', '它（指网球）', '宾语', [(40, 'p'), (37, 'ref', 'tennis', 'ref')])
c(p, 42, 'prep', '/wɪð/', '和……一起', '介词', [(44, 'po', 'my friends', 'po'), (40, 'p')], 'play … with sb 和某人一起打……')
c(p, 43, 'poss', '/maɪ/', '我的', '限定词', [(44, 'po')])
c(p, 44, 'np', '/frendz/', '朋友（复数）', '介词宾语', [(42, 'pr'), (43, 'det')], wb='friend → friends（加 -s）')
c(p, 45, 'prep', '/ˈɑːftə/', '在……以后', '介词', [(46, 'po'), (40, 'p'), (46, 'ta', 'after school', 'ta')], 'after school 放学后')
c(p, 46, 'nu', '/skuːl/', '上学；学校', '介词宾语', [(45, 'pr'), (46, 'ta', 'after school', 'ta')], 'after school 放学后（school 前不加 the）')
c(p, 47, 'doaux', '/duː/', '（帮着提问，本身不译出来）', '助动词', [(48, 's'), (49, 'p')], 'Do you …? 一般疑问句：Do you want …? 你想……吗？')
c(p, 48, 'subj', '/juː/', '你（读帖子的人）', '主语', [(47, 'aux'), (49, 'p')], ASK)
c(p, 49, 'vdo', '/wɒnt/', '想要', '谓语', [(47, 'aux'), (48, 's'), (53, 'o', 'to be my friend', 'o')], 'want to do 想要做某事')
c(p, 50, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(51, 'lv'), (53, 'o', 'to be my friend', 'o')], 'want to be … 想成为……')
c(p, 51, 'linkbase', '/biː/', '是；成为', '系动词', [(50, 'inf'), (53, 'pv', 'my friend', 'pv')], 'be my friend 做我的朋友')
c(p, 52, 'poss', '/maɪ/', '我的', '限定词', [(53, 'pv')])
c(p, 53, 'n', '/frend/', '朋友', '表语', [(51, 'lv'), (52, 'det')], 'be my friend 做我的朋友')
# ── 第 2 段（Peter）
p = 'p2'
c(p, 0, 'interj', '/haɪ/', '你好；嗨', '问候语', [(1, 'gr', 'Hi there', 'gr')], 'Hi there! 大家好！（向大家打招呼）')
c(p, 1, 'adv', '/ðeə/', '（Hi there! 里不是“那里”的意思）', '问候语', [(0, 'gr', 'Hi there', 'gr')], 'Hi there! 大家好！')
c(p, 2, 'poss', '/maɪ/', '我的', '限定词', [(3, 's')], 'I → my（我 → 我的）')
c(p, 3, 'n', '/neɪm/', '名字', '主语', [(2, 'det'), (4, 'lv'), (6, 'pv', 'Peter Brown', 'pv')], 'My name is … 我的名字叫……（和 I’m … 一个意思）')
c(p, 4, 'linkpres', '/ɪz/', '是', '系动词', [(3, 's', 'My name', 's'), (6, 'pv', 'Peter Brown', 'pv')], 'name 是单数，be 用 is')
for i in (5, 6): c(p, i, 'name', '/ˈpiːtə braʊn/', '彼得·布朗（人名）', '表语', [(4, 'lv'), (3, 's', 'My name', 's')], '英语人名：名在前，姓在后（Peter 是名，Brown 是姓）', grp=[5, 6], head='Peter Brown')
c(p, 7, 'im', '/aɪm/', '我是（说年龄）', '主语＋系动词', [(10, 'pv', '13 years old', 'pv')], IM)
c(p, 8, 'num', '/ˌθɜːˈtiːn/', '十三', '表语', [(10, 'pv', '13 years old', 'pv'), (7, 'slv')], YO)
c(p, 9, 'np', '/jɪəz/', '年（复数）', '表语', [(10, 'pv', '13 years old', 'pv'), (7, 'slv')], YO, 'year → years（13 年，用复数）')
c(p, 10, 'adj', '/əʊld/', '……岁的', '表语', [(7, 'slv'), (10, 'pv', '13 years old', 'pv')], YO)
c(p, 11, 'im', '/aɪm/', '我是', '主语＋系动词', [(13, 'pv', 'from London', 'pv')], 'I’m from … 我来自……（be from 说从哪里来）')
c(p, 12, 'prep', '/frɒm/', '来自', '介词', [(13, 'po'), (11, 'slv'), (13, 'pv', 'from London', 'pv')], 'be from + 地方：来自某地')
c(p, 13, 'place', '/ˈlʌndən/', '伦敦（英国首都）', '介词宾语', [(12, 'pr'), (16, 'at', 'in the UK', 'at')])
c(p, 14, 'prep', '/ɪn/', '在……（里）', '介词', [(16, 'po', 'the UK', 'po'), (13, 'po'), (16, 'at', 'in the UK', 'at')], 'in the UK 在英国（补充说明 London 在哪）')
c(p, 15, 'the', '/ðə/', '（UK 前要用 the）', '冠词', [(16, 'po')], 'the UK 英国（UK 是 the United Kingdom 的缩写，前面用 the）')
c(p, 16, 'country', '/ˌjuː ˈkeɪ/', '英国', '介词宾语', [(14, 'pr'), (15, 'art')], wb='UK = the United Kingdom（联合王国）的首字母缩写')
c(p, 17, 'advt', '/naʊ/', '现在', '时间状语', [(19, 'p')], 'Now, I live in … 现在我住在……（来自伦敦，现在住北京）')
c(p, 18, 'subj', '/aɪ/', '我（Peter）', '主语', [(19, 'p')])
c(p, 19, 'vpres', '/lɪv/', '居住；住', '谓语', [(18, 's'), (21, 'pla', 'in Beijing', 'pla'), (17, 'ta')], LIVE)
c(p, 20, 'prep', '/ɪn/', '在（某个城市）', '介词', [(21, 'po'), (19, 'p')], LIVE)
c(p, 21, 'place', '/ˌbeɪˈdʒɪŋ/', '北京', '介词宾语', [(20, 'pr')], 'Beijing 北京（中国的首都）')
c(p, 22, 'prep', '/wɪð/', '和……一起', '介词', [(24, 'po', 'my family', 'po'), (19, 'p')], 'live with … 和……住在一起')
c(p, 23, 'poss', '/maɪ/', '我的', '限定词', [(24, 'po')])
c(p, 24, 'n', '/ˈfæməli/', '家；家人', '介词宾语', [(22, 'pr'), (23, 'det')])
c(p, 25, 'poss', '/maɪ/', '我的', '限定词', [(27, 's')])
c(p, 26, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(27, 's'), (25, 'det')], FAV, FAVW)
c(p, 27, 'nu', '/fuːd/', '食物', '主语', [(25, 'det'), (26, 'at'), (28, 'lv'), (31, 'pv', 'Beijing roast duck', 'pv')], 'My favourite food is … 我最喜欢的食物是……')
c(p, 28, 'linkpres', '/ɪz/', '是', '系动词', [(27, 's', 'My favourite food', 's'), (31, 'pv', 'Beijing roast duck', 'pv')], 'food 是单数，be 用 is')
for i in (29, 30, 31): c(p, i, 'dish', '/ˌbeɪˈdʒɪŋ rəʊst dʌk/', '北京烤鸭', '表语', [(28, 'lv'), (27, 's', 'My favourite food', 's')], '北京烤鸭：片成薄片，用薄饼卷着、配葱丝和甜面酱吃', 'roast（烤）+ duck（鸭子）→ roast duck 烤鸭', grp=[29, 30, 31], head='Beijing roast duck')
c(p, 32, 'conj', '/ənd/', '而且', '连词', [(28, 'lv'), (36, 'lv')], 'and 连起两个分句：我最喜欢的食物是……，而且我最喜欢的地方是……')
c(p, 33, 'poss', '/maɪ/', '我的', '限定词', [(35, 's')])
c(p, 34, 'adj', '/ˈfeɪvərɪt/', '最喜欢的', '定语', [(35, 's'), (33, 'det')], FAV, FAVW)
c(p, 35, 'n', '/pleɪs/', '地方', '主语', [(33, 'det'), (34, 'at'), (36, 'lv'), (39, 'pv', 'the Great Wall', 'pv')], 'my favourite place 我最喜欢的地方')
c(p, 36, 'linkpres', '/ɪz/', '是', '系动词', [(35, 's', 'my favourite place', 's'), (39, 'pv', 'the Great Wall', 'pv')], 'place 是单数，be 用 is')
for i in (37, 38, 39): c(p, i, 'place', '/ðə ˌɡreɪt ˈwɔːl/', '长城', '表语', [(36, 'lv'), (35, 's', 'my favourite place', 's')], 'the Great Wall 长城（北京北面的山上就有，比如八达岭长城）', grp=[37, 38, 39], head='the Great Wall')
c(p, 40, 'subj', '/aɪ/', '我（Peter）', '主语', [(41, 'p')])
c(p, 41, 'vpres', '/laɪk/', '喜欢', '谓语', [(40, 's'), (42, 'o')], 'like + 名词：喜欢……')
c(p, 42, 'nu', '/ˈmjuːzɪk/', '音乐', '宾语', [(41, 'p')])
c(p, 43, 'conj', '/ənd/', '而且', '连词', [(41, 'p'), (45, 'p')], 'and 连起两个分句')
c(p, 44, 'subj', '/aɪ/', '我（Peter）', '主语', [(45, 'p')])
c(p, 45, 'vpres', '/pleɪ/', '弹（乐器）', '谓语', [(44, 's'), (47, 'o', 'the guitar', 'o')], 'play the guitar 弹吉他')
c(p, 46, 'the', '/ðə/', '（乐器前用 the）', '冠词', [(47, 'o')], 'play the guitar / the piano（乐器前加 the）；play tennis（球类前不加）')
c(p, 47, 'n', '/ɡɪˈtɑː/', '吉他', '宾语', [(45, 'p'), (46, 'art')], 'play the guitar 弹吉他')
c(p, 48, 'modal', '/wʊd/', '想；愿意（礼貌地问）', '情态动词', [(49, 's'), (50, 'p')], 'Would you like to …? 你愿意……吗？（比 Do you want to …? 更客气）')
c(p, 49, 'subj', '/juː/', '你（读帖子的人）', '主语', [(48, 'mv'), (50, 'p')], ASK)
c(p, 50, 'vwould', '/laɪk/', '（would like to 想要；愿意）', '谓语', [(48, 'mv'), (49, 's'), (54, 'o', 'to be my friend', 'o')], 'would like to do 想要做某事；愿意做某事')
c(p, 51, 'part', '/tə/', '（不定式符号，后面跟动词原形）', '不定式', [(52, 'lv'), (54, 'o', 'to be my friend', 'o')], 'would like to be … 愿意成为……')
c(p, 52, 'linkbase', '/biː/', '是；成为', '系动词', [(51, 'inf'), (54, 'pv', 'my friend', 'pv')], 'be my friend 做我的朋友')
c(p, 53, 'poss', '/maɪ/', '我的', '限定词', [(54, 'pv')])
c(p, 54, 'n', '/frend/', '朋友', '表语', [(52, 'lv'), (53, 'det')], 'be my friend 做我的朋友')
# 检查：每个词都有卡，词头和原文对得上，显示文字和原文对得上
cl = lambda s: ''.join(ch for ch in s if ch not in '.,!?;:“”"')
for pk in P:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        assert cl(d.get('head') or d['w']).lower() == cl(P[pk]['note'][P[pk]['noteOf'][int(i)]][0]).lower(), (pk, i, d['w'])
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - len(txt) + 1), j + 1))
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'modal': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
