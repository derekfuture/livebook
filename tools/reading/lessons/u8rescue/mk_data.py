"""u8rescue 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u8rescue/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：现在完成时（have / has + 过去分词），since 加时间点、for 加一段时间；课文里和一般过去时对照着用（2008 年的故事、2009 年报名、2023 年那一次都用一般过去时）。
书后词汇表（PDF 第 132 页 Words and Expressions in Each Unit，课文所在的印刷 76–77 页）在 PDF 上核对过字体：
  黑体、要会用：lady、gentleman、adult、missing（76 页），practical、teamwork、successful、value、voluntary、worth（77 页）；
  不是黑体：bark、sign up、ever since（76 页），life-saving、most of all、ordinary（77 页）；专有名词：Blue Sky Rescue 蓝天救援队、Philippines 菲律宾（76 页）、Türkiye 土耳其（55 页）。
  课文里用到的前面几课的黑体词：primary（75 页）、provide（72 页）、volunteer（48 页）、hero（47 页）、worst（46 页）、power（45 页）、nearly（43 页）、earthquake（42 页）、natural（38 页）、thankful（28 页）、aid（16 页）；
  不是黑体：make a difference（71 页）、rescue（48 页）、typhoon（42 页）、injury（14 页）。黑体词在 wb 里注明“词汇表黑体词，要会用”。"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(D, '..', '..', '..', '..'))          # 仓库根目录（paras_def.py 从这里找 wordcards.json）
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
W = json.load(open(os.path.join(D, 'words.json')))
PL = {'n': ('noun', 'Noun · 可数名词'), 'np': ('noun', 'Noun (Plural) · 可数名词复数'), 'nu': ('noun', 'Noun (Uncountable) · 不可数名词'), 'nposs': ('noun', 'Noun (Possessive) · 名词所有格'),
      'nattr': ('noun', 'Noun · 名词（作定语）'), 'prop': ('noun', 'Proper Noun · 专有名词'), 'person': ('noun', 'Proper Noun · 专有名词（人名）'),
      'vpast': ('verb', 'Verb (Past Tense) · 动词过去式'), 'v': ('verb', 'Verb · 动词原形'), 'vinf': ('verb', 'Verb · 动词原形（不定式）'), 'vbare': ('verb', 'Verb · 动词原形（不带 to 的不定式）'),
      'ving': ('verb', 'Verb (-ing Form) · 动词 -ing 形式（现在分词）'), 'ger': ('verb', 'Gerund · 动名词'), 'vpres3': ('verb', 'Verb (Present Tense, Third Person Singular) · 动词第三人称单数（一般现在时）'),
      'vpres': ('verb', 'Verb (Present Tense) · 动词（一般现在时）'), 'vimp': ('verb', 'Verb · 动词原形（祈使句）'),
      'linkpast': ('verb', 'Linking Verb (Past Tense) · 系动词过去式'), 'linkpres': ('verb', 'Linking Verb (Present Tense) · 系动词（一般现在时）'), 'link': ('verb', 'Linking Verb · 系动词原形'),
      'auxbe': ('aux', 'Auxiliary Verb · 助动词 be'), 'didnt': ('aux', 'Auxiliary Verb · 助动词（did not 的缩写）'), 'dont': ('aux', 'Auxiliary Verb · 助动词（do not 的缩写）'),
      'wasnt': ('verb', 'Linking Verb (Past Tense) · 系动词过去式（was not 的缩写）'), 'couldnt': ('aux', 'Modal Verb · 情态动词（could not 的缩写）'), 'cant': ('aux', 'Modal Verb · 情态动词（cannot 的缩写）'),
      'modal': ('aux', 'Modal Verb · 情态动词'), 'have': ('aux', 'Modal Verb Phrase · 情态动词短语 have to（必须；不得不）'), 'to_': ('aux', 'Part of have to · have to 的一部分'),
      'adj': ('adj', 'Adjective · 形容词'), 'adjsup': ('adj', 'Adjective (Superlative) · 形容词最高级'), 'adjcmp': ('adj', 'Adjective (Comparative) · 形容词比较级'), 'adv': ('adv', 'Adverb · 副词'), 'whadv': ('adv', 'Wh-word · 疑问副词'),
      'prep': ('prep', 'Preposition · 介词'), 'subj': ('pron', 'Subject Pronoun · 主格代词'), 'obj': ('pron', 'Object Pronoun · 宾格代词'), 'refl': ('pron', 'Reflexive Pronoun · 反身代词'),
      'itp': ('pron', 'Pronoun · 代词'), 'indef': ('pron', 'Indefinite Pronoun · 不定代词'), 'dempr': ('pron', 'Demonstrative Pronoun · 指示代词'),
      'im': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（I am 的缩写）'), 'fsbe': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（it is 的缩写）'), 'youare': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（you are 的缩写）'),
      'wewill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（we will 的缩写）'), 'youwill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（you will 的缩写）'), 'imaux': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I am 的缩写）'),
      'iwould': ('pron', 'Pronoun + Modal Verb · 代词 + 情态动词（I would 的缩写）'), 'thatis': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（that is 的缩写）'), 'itis': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（it is 的缩写）'),
      'shouldnt': ('aux', 'Modal Verb · 情态动词（should not 的缩写）'), 'nn': ('noun', 'Noun · 名词'), 'whpron': ('pron', 'Wh-word · 疑问代词（引导宾语从句）'), 'fr': ('interj', 'French Phrase · 法语短语'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'dem': ('det', 'Demonstrative Determiner · 指示限定词'),
      'detd': ('det', 'Determiner · 限定词'), 'num': ('num', 'Numeral · 数词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'sub': ('conj', 'Subordinating Conjunction · 从属连词'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词'), 'interj': ('interj', 'Interjection · 感叹词'),
      'pp': ('verb', 'Verb (Past Participle) · 动词过去分词'), 'ive': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I have 的缩写）'), 'weve': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（we have 的缩写）'),
      'hasaux': ('aux', 'Auxiliary Verb · 助动词 has（构成现在完成时）'), 'arent': ('aux', 'Auxiliary Verb · 助动词 be（are not 的缩写）'), 'iwill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（I will 的缩写）'),
      'weare': ('pron', 'Pronoun + Linking Verb · 代词 + 系动词（we are 的缩写）'), 'hadto': ('aux', 'Modal Verb Phrase · 情态动词短语 had to（不得不；have to 的过去式）')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语', 'ta': 'time adverbial · 时间状语',
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词',
     'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词',
     'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分', 'ap': 'appositive · 同位语',
     'ref': 'referent · 指代对象', 'voc': 'vocative · 呼语', 'exc': 'exclamation · 感叹语', 'ds': 'direct speech · 直接引语', 'pa': 'place adverbial · 地点状语', 'fo': 'formal object · 形式宾语', 'gr': 'greeting · 问候语', 'rcl': 'relative clause · 定语从句', 'qw': 'question word · 疑问词'}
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
def name(p, i0, i1, pos, ipa, mean, head, se, lk, ch=None, wb=None):
    for i in range(i0, i1 + 1): c(p, i, pos, ipa, mean, se, lk, ch, wb, grp=list(range(i0, i1 + 1)), head=head)
BOLD = '词汇表黑体词，要会用'
BSR = '蓝天救援队（中国的民间公益救援组织，队员都是志愿者）'
BSRWB = '专有名词，三个词首字母都大写；书后词汇表专有名词（印刷 76 页）'
PP = '现在完成时 have / has + 过去分词：过去做过、到现在都还算数'
SINCE = 'since then 从那以后（since + 过去的时间点，常和现在完成时连用）'
EVER = 'ever since 从那以后一直（放在句末）'
SIGN = 'sign up with … 报名参加（某个组织）'
BEEN = 'have been to … 去过某地（已经回来了）'
TEACH = 'teach sb how to do sth 教某人怎样做某事'
WORST = 'prepare for the worst 做最坏的打算；为最坏的情况做准备'
MED = 'medical aid 医疗救助'
SEARCH = 'search for … 寻找……'
ND = 'natural disaster 自然灾害'
FAR = 'as far away as … 远到……；远至……'
HELP = 'help sb do sth 帮助某人做某事'
KEY = 'the key to … ……的关键（to 是介词）'
MOST = 'most of all 最重要的是（书后词汇表，印刷 77 页）'
WITHOUT = 'go without … 没有……也只好将就；忍受缺少……'
ASMANY = 'as many … as we can 尽我们所能，越多越好'
RUSH = 'rush into danger 冲进危险里'
LOVED = 'loved ones 心爱的人；亲人'
WORTH = 'make sth worth it 让……变得值得'
DIFF = 'make a difference 有作用；有影响（让事情变得不一样）'
SOTHAT = 'be thankful that … 感激……；so 在这里是“那么、多么”'

# ── 第 1 段
p = 'p1'
LG = 'Ladies and gentlemen'
c(p, 0, 'np', '/ˈleɪdiz/', '女士们', '呼语', [(2, 'voc', LG, 'voc')], 'Ladies and gentlemen 女士们、先生们（演讲开头称呼听众）', 'lady 的复数（y → ies）；' + BOLD)
c(p, 1, 'conj', '/ənd/', '和', '连词', [(0, 'voc'), (2, 'voc')], 'Ladies and gentlemen 女士们、先生们')
c(p, 2, 'np', '/ˈdʒentlmən/', '先生们', '呼语', [(0, 'voc', LG, 'voc')], 'Ladies and gentlemen 女士们、先生们', 'gentleman 的复数（-man → -men）；' + BOLD)
c(p, 3, 'v', '/θæŋk/', '感谢', '谓语', [(4, 'o'), (6, 'po', 'inviting me', 'po')], 'thank sb for doing sth 因做某事而感谢某人', '演讲里省略了主语 I：(I) thank you …')
c(p, 4, 'obj', '/juː/', '你们（台下的听众）', '宾语', [(3, 'p')])
c(p, 5, 'prep', '/fɔː/', '因为', '介词', [(6, 'po', 'inviting me', 'po'), (3, 'p')], 'thank sb for doing sth 因做某事而感谢某人')
c(p, 6, 'ger', '/ɪnˈvaɪtɪŋ/', '邀请', '介词宾语', [(5, 'pr'), (7, 'o'), (9, 'oc', 'to speak', 'oc')], 'invite sb to do sth 邀请某人做某事', '介词 for 后面用动词 -ing 形式')
c(p, 7, 'obj', '/miː/', '我', '宾语', [(6, 'po')])
c(p, 8, 'part', '/tə/', '（不定式符号）', '不定式', [(9, 'oc', 'to speak', 'oc')])
c(p, 9, 'vinf', '/spiːk/', '讲话；演讲', '宾语补足语', [(8, 'inf'), (11, 'po'), (15, 'po', 'Blue Sky Rescue', 'po'), (7, 'o')], 'speak to sb about sth 就某事对某人讲话')
c(p, 10, 'prep', '/tə/', '对', '介词', [(11, 'po'), (9, 'oc')], 'speak to sb 对某人讲话')
c(p, 11, 'obj', '/juː/', '你们', '介词宾语', [(10, 'pr')])
c(p, 12, 'prep', '/əˈbaʊt/', '关于', '介词', [(15, 'po', 'Blue Sky Rescue', 'po'), (9, 'oc')], 'speak about sth 讲关于某事')
name(p, 13, 15, 'prop', '/bluː skaɪ ˈreskjuː/', BSR, 'Blue Sky Rescue', '介词宾语', [(12, 'pr')], wb=BSRWB)
c(p, 16, 'adv', '/təˈdeɪ/', '今天', '时间状语', [(9, 'oc')])
c(p, 17, 'vimp', '/let/', '让', '谓语', [(18, 'o'), (19, 'oc')], 'let sb do sth 让某人做某事', 'Let me … 祈使句：让我……（说话人自己要做的事）')
c(p, 18, 'obj', '/miː/', '我', '宾语', [(17, 'p')])
c(p, 19, 'vbare', '/bɪˈɡɪn/', '开始', '宾语补足语', [(17, 'p'), (23, 'po', 'my own story', 'po')], 'begin with … 从……开始', 'let 后面跟不带 to 的不定式')
c(p, 20, 'prep', '/wɪð/', '从；以', '介词', [(23, 'po', 'my own story', 'po'), (19, 'oc')], 'begin with … 从……开始')
c(p, 21, 'poss', '/maɪ/', '我的', '限定词', [(23, 'po')])
c(p, 22, 'adj', '/əʊn/', '自己的', '定语', [(23, 'po')], 'my own … 我自己的……')
c(p, 23, 'n', '/ˈstɔːri/', '故事；经历', '介词宾语', [(20, 'pr'), (22, 'at')], wb='演讲用自己的故事开头，就是策略框里说的“钩子”（hook）')

# ── 第 2 段
p = 'p2'
BACK = 'back in + 年份 回到……年（讲过去的事）'
WH = 'when one of them fell'
c(p, 0, 'adv', '/bæk/', '回到（过去）', '时间状语', [(2, 'ta', 'Back in 2008', 'ta'), (5, 'p')], BACK)
c(p, 1, 'prep', '/ɪn/', '在', '介词', [(2, 'po'), (0, 'ta')], BACK)
c(p, 2, 'num', '/tuː ˈθaʊznd ənd eɪt/', '2008 年', '介词宾语', [(1, 'pr')], wb='年份读作 two thousand and eight')
c(p, 3, 'subj', '/aɪ/', '我（演讲人）', '主语', [(4, 'aux'), (5, 'p')])
c(p, 4, 'auxbe', '/wəz/', '正在（构成过去进行时）', '助动词', [(5, 'p', 'was hiking', 'p')])
c(p, 5, 'ving', '/ˈhaɪkɪŋ/', '徒步；远足', '谓语', [(3, 's'), (4, 'aux'), (8, 'pa', 'in the mountains', 'pa'), (11, 'ad', 'with some friends', 'ad'), (12, 'cj')], wb='was hiking 过去进行时：那时正在徒步，被 when 后面突然发生的事打断')
c(p, 6, 'prep', '/ɪn/', '在……里', '介词', [(8, 'po', 'the mountains', 'po')], 'in the mountains 在山里')
c(p, 7, 'the', '/ðə/', '（特指）', '冠词', [(8, 'po')])
c(p, 8, 'np', '/ˈmaʊntənz/', '山；山区', '介词宾语', [(6, 'pr'), (7, 'art')], 'in the mountains 在山里')
c(p, 9, 'prep', '/wɪð/', '和……一起', '介词', [(11, 'po', 'some friends', 'po'), (5, 'p')])
c(p, 10, 'detd', '/sʌm/', '几个；一些', '限定词', [(11, 'po')])
c(p, 11, 'np', '/frendz/', '朋友', '介词宾语', [(9, 'pr'), (10, 'det')])
c(p, 12, 'sub', '/wen/', '就在这时；当……时', '连词', [(16, 'avcl', WH, 'avcl'), (5, 'p')], 'was doing … when … 正在做某事，这时（突然）……', 'when 引导时间状语从句：正徒步着，突然有人摔倒了')
c(p, 13, 'indef', '/wʌn/', '一个（人）', '主语', [(14, 'pr'), (15, 'po'), (16, 'p'), (18, 'p')], 'one of … ……中的一个')
c(p, 14, 'prep', '/əv/', '……中的', '介词', [(15, 'po'), (13, 's')], 'one of … ……中的一个')
c(p, 15, 'obj', '/ðəm/', '他们（那几个朋友）', '介词宾语', [(14, 'pr'), (11, 'ref')])
c(p, 16, 'vpast', '/fel/', '摔倒；跌倒', '谓语', [(13, 's'), (12, 'cj')], wb='fall → fell → fallen（不规则动词）')
c(p, 17, 'conj', '/ənd/', '而且', '连词', [(16, 'p'), (18, 'p')])
c(p, 18, 'vpast', '/ɡɒt/', '受到（伤）', '谓语', [(13, 's'), (22, 'o', 'a bad head injury', 'o')], 'get an injury 受伤', 'get → got → got')
c(p, 19, 'a', '/ə/', '一处', '冠词', [(22, 'o')])
c(p, 20, 'adj', '/bæd/', '严重的', '定语', [(22, 'o')], 'a bad injury 重伤')
c(p, 21, 'nattr', '/hed/', '头部的', '定语', [(22, 'o')], 'a head injury 头部受伤')
c(p, 22, 'n', '/ˈɪndʒəri/', '伤；损伤', '宾语', [(18, 'p'), (20, 'at'), (21, 'at')], wb='书后词汇表（印刷 14 页）；动词 injure 使受伤')
c(p, 23, 'subj', '/wiː/', '我们', '主语', [(24, 'mv', 'had to', 'mv'), (26, 'p')])
c(p, 24, 'hadto', '/hæd/', '不得不（had to）', '情态动词', [(25, 'mv', 'had to', 'mv'), (26, 'p')], 'have to do sth 不得不做某事（had to 是过去式）')
c(p, 25, 'to_', '/tə/', '（had to 不得不）', '情态动词', [(24, 'mv', 'had to', 'mv'), (26, 'p')], 'have to do sth 不得不做某事')
c(p, 26, 'v', '/faɪnd/', '找到', '谓语', [(23, 's'), (24, 'mv', 'had to', 'mv'), (27, 'o'), (28, 'ma')], 'find help 找到帮助；找人来救')
c(p, 27, 'nu', '/help/', '帮助；救援', '宾语', [(26, 'p')], 'find help 找到帮助；找人来救')
c(p, 28, 'adv', '/ˈkwɪkli/', '快；迅速地', '方式状语', [(26, 'p')])
c(p, 29, 'conj', '/səʊ/', '所以', '连词', [(31, 'p')], wb='so 连接两个分句：前面是原因（得赶快找人帮忙），后面是结果（打了急救电话）')
c(p, 30, 'subj', '/wiː/', '我们', '主语', [(31, 'p')])
c(p, 31, 'vpast', '/kɔːld/', '打（电话）', '谓语', [(30, 's'), (34, 'o', 'an emergency number', 'o')], 'call a number 拨打一个号码')
c(p, 32, 'a', '/ən/', '一个', '冠词', [(34, 'o')])
c(p, 33, 'nattr', '/ɪˈmɜːdʒənsi/', '紧急情况（作定语：急救的）', '定语', [(34, 'o')], 'an emergency number 急救电话号码')
c(p, 34, 'n', '/ˈnʌmbə/', '号码', '宾语', [(31, 'p'), (33, 'at')], 'an emergency number 急救电话号码')
c(p, 35, 'itp', '/ɪt/', '（指天色，不用译出）', '主语', [(36, 'lv'), (38, 'pv')], wb='it 指天气、时间、天色')
c(p, 36, 'linkpast', '/wɒz/', '是', '系动词', [(35, 's'), (38, 'pv')])
c(p, 37, 'adv', '/ɔːlˈredi/', '已经', '状语', [(38, 'pv')])
c(p, 38, 'adj', '/dɑːk/', '黑的；暗的', '表语', [(36, 'lv')])
c(p, 39, 'conj', '/ənd/', '而且', '连词', [(38, 'pv'), (43, 'p')])
c(p, 40, 'subj', '/wiː/', '我们', '主语', [(41, 'mv'), (43, 'p')])
c(p, 41, 'couldnt', '/ˈkʊdnt/', '不能', '情态动词', [(43, 'p')])
c(p, 42, 'adv', '/ˈiːvn/', '甚至；连……都', '状语', [(43, 'p')])
WWW = 'where we were'
c(p, 43, 'v', '/siː/', '看清；看出', '谓语', [(40, 's'), (41, 'mv'), (46, 'ocl', WWW, 'ocl')], wb='see 后面跟宾语从句 where we were：看不出我们在哪儿')
c(p, 44, 'whadv', '/weə/', '在哪里（引导宾语从句）', '表语', [(46, 'ocl', WWW, 'ocl')], wb='宾语从句用陈述语序：where we were，不说 where were we')
c(p, 45, 'subj', '/wiː/', '我们', '主语', [(46, 'lv')])
c(p, 46, 'linkpast', '/wɜː/', '在（是）', '系动词', [(45, 's'), (44, 'pv')])
ST = 'after some time 过了一段时间'
c(p, 47, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(49, 'ta', 'After some time', 'ta'), (51, 'p')], ST)
c(p, 48, 'detd', '/sʌm/', '一些；一段', '限定词', [(49, 'po')], ST)
c(p, 49, 'nu', '/taɪm/', '时间', '介词宾语', [(47, 'pr'), (48, 'det')], ST)
c(p, 50, 'subj', '/wiː/', '我们', '主语', [(51, 'p')])
c(p, 51, 'vpast', '/hɜːd/', '听见', '谓语', [(50, 's'), (52, 'o'), (53, 'oc'), (56, 'o')], 'hear sb / sth doing 听见……正在做', 'hear → heard → heard')
c(p, 52, 'np', '/dɒɡz/', '狗', '宾语', [(51, 'p'), (53, 'oc')])
c(p, 53, 'ving', '/ˈbɑːkɪŋ/', '（狗）叫；吠', '宾语补足语', [(52, 'o'), (51, 'p')], 'hear dogs barking 听见狗在叫', 'bark 书后词汇表（印刷 76 页）；动词 -ing 形式说明“正在叫”')
c(p, 54, 'conj', '/ənd/', '和', '连词', [(52, 'o'), (56, 'o')])
c(p, 55, 'the', '/ðə/', '（特指）', '冠词', [(56, 'o')])
c(p, 56, 'np', '/ˈvɔɪsɪz/', '说话声；人声', '宾语', [(51, 'p'), (57, 'pr'), (62, 'po', 'the Blue Sky Rescue team', 'po')], 'the voices of … ……的说话声')
c(p, 57, 'prep', '/əv/', '……的', '介词', [(62, 'po', 'the Blue Sky Rescue team', 'po'), (56, 'o')])
c(p, 58, 'the', '/ðə/', '（特指）', '冠词', [(62, 'po')])
name(p, 59, 61, 'prop', '/bluː skaɪ ˈreskjuː/', BSR, 'Blue Sky Rescue', '定语', [(62, 'po')], wb=BSRWB)
c(p, 62, 'n', '/tiːm/', '队', '介词宾语', [(57, 'pr'), (59, 'at', 'Blue Sky Rescue', 'at')], 'the Blue Sky Rescue team 蓝天救援队的队员们')
c(p, 63, 'subj', '/aɪ/', '我', '主语', [(65, 'p')])
c(p, 64, 'adv', '/ˈnɪəli/', '几乎；差一点', '状语', [(65, 'p')], wb='nearly started crying：差点哭出来（还没哭）；' + BOLD)
c(p, 65, 'vpast', '/ˈstɑːtɪd/', '开始', '谓语', [(63, 's'), (64, 'ad'), (66, 'o')], 'start doing sth 开始做某事')
c(p, 66, 'ger', '/ˈkraɪɪŋ/', '哭', '宾语', [(65, 'p')], 'start crying 哭起来')
TFU = 'that they found us'
c(p, 67, 'subj', '/wiː/', '我们', '主语', [(68, 'lv')])
c(p, 68, 'linkpast', '/wɜː/', '是', '系动词', [(67, 's'), (70, 'pv')])
c(p, 69, 'adv', '/səʊ/', '那么；多么', '状语', [(70, 'pv')], SOTHAT)
c(p, 70, 'adj', '/ˈθæŋkfl/', '感激的', '表语', [(68, 'lv'), (69, 'ad'), (73, 'ocl', TFU, 'ocl')], SOTHAT, 'that 从句说的是感激什么（他们找到了我们），不是 so … that 的结果；' + BOLD)
c(p, 71, 'sub', '/ðət/', '（引导从句，不译）', '连词', [(73, 'ocl', TFU, 'ocl'), (70, 'pv')], SOTHAT, '形容词 thankful 后面跟 that 从句，说明感激的内容；这种从句一般归作宾语从句')
c(p, 72, 'subj', '/ðeɪ/', '他们（蓝天救援队的队员）', '主语', [(73, 'p'), (62, 'ref')])
c(p, 73, 'vpast', '/faʊnd/', '找到', '谓语', [(72, 's'), (74, 'o')], wb='find → found → found')
c(p, 74, 'obj', '/ʌs/', '我们', '宾语', [(73, 'p')])

# ── 第 3 段
p = 'p3'
c(p, 0, 'ive', '/aɪv/', '我已经（I have）', '主语＋助动词', [(2, 'p', 'I’ve never forgotten', 'p')], wb=PP)
c(p, 1, 'adv', '/ˈnevə/', '从来没有', '状语', [(2, 'p')], wb='have never done 从来没做过（到现在为止）')
c(p, 2, 'pp', '/fəˈɡɒtn/', '忘记', '谓语', [(0, 's'), (1, 'ad'), (4, 'o', 'that day', 'o')], wb='forget → forgot → forgotten；have never forgotten：从那天到现在一直没忘')
c(p, 3, 'dem', '/ðæt/', '那（一）', '限定词', [(4, 'o')])
c(p, 4, 'n', '/deɪ/', '天', '宾语', [(2, 'p'), (3, 'det')], wb='that day 指上一段 2008 年被救的那一天')
c(p, 5, 'prep', '/sɪns/', '自从', '介词', [(6, 'po'), (8, 'p')], SINCE)
c(p, 6, 'adv', '/ðen/', '那时', '介词宾语', [(5, 'pr')], SINCE, '介词 since 后面跟副词 then：从那时起')
c(p, 7, 'ive', '/aɪv/', '我已经（I have）', '主语＋助动词', [(8, 'p')], wb=PP)
c(p, 8, 'pp', '/ˈwɒntɪd/', '想要', '谓语', [(7, 's'), (10, 'o', 'to help others', 'o'), (6, 'ta', 'Since then', 'ta')], 'want to do sth 想要做某事', '现在完成时：从那天起一直想，到现在还想')
c(p, 9, 'part', '/tə/', '（不定式符号）', '不定式', [(10, 'o', 'to help', 'o')])
c(p, 10, 'vinf', '/help/', '帮助', '宾语', [(9, 'inf'), (11, 'o'), (8, 'p')])
c(p, 11, 'indef', '/ˈʌðəz/', '别人；其他人', '宾语', [(10, 'o')])
c(p, 12, 'adv', '/tuː/', '也', '状语', [(8, 'p')], wb='too：他被别人帮过，现在他也想帮别人')
c(p, 13, 'subj', '/aɪ/', '我', '主语', [(14, 'p')])
c(p, 14, 'vpast', '/saɪnd/', '报名（sign up）', '谓语', [(13, 's'), (15, 'prt'), (19, 'po', 'Blue Sky Rescue', 'po'), (21, 'ta', 'in 2009', 'ta')], SIGN, 'sign up 书后词汇表（印刷 76 页）；一般过去时：2009 年报名那一下，已经过去了')
c(p, 15, 'prt', '/ʌp/', '（sign up 报名）', '小品词', [(14, 'p')], SIGN)
c(p, 16, 'prep', '/wɪð/', '和；加入', '介词', [(19, 'po', 'Blue Sky Rescue', 'po'), (14, 'p')], SIGN)
name(p, 17, 19, 'prop', '/bluː skaɪ ˈreskjuː/', BSR, 'Blue Sky Rescue', '介词宾语', [(16, 'pr')], wb=BSRWB)
c(p, 20, 'prep', '/ɪn/', '在', '介词', [(21, 'po'), (14, 'p')])
c(p, 21, 'num', '/tuː ˈθaʊznd ənd naɪn/', '2009 年', '介词宾语', [(20, 'pr')], wb='年份读作 two thousand and nine；有过去的具体时间，所以用一般过去时 signed')
c(p, 22, 'conj', '/ənd/', '而且', '连词', [(14, 'p'), (24, 'lv')])
c(p, 23, 'ive', '/aɪv/', '我已经（I have）', '主语＋助动词', [(24, 'lv')], wb=PP)
c(p, 24, 'pp', '/biːn/', '是（be 的过去分词）', '系动词', [(23, 's'), (26, 'pv'), (28, 'ta', 'ever since', 'ta')], EVER, 'have been a volunteer：从 2009 年起到现在一直是志愿者')
c(p, 25, 'a', '/ə/', '一名', '冠词', [(26, 'pv')])
c(p, 26, 'n', '/ˌvɒlənˈtɪə/', '志愿者', '表语', [(24, 'lv'), (25, 'art')], wb=BOLD)
c(p, 27, 'adv', '/ˈevə/', '一直', '时间状语', [(28, 'ta', 'ever since', 'ta'), (24, 'lv')], EVER, 'ever since 书后词汇表（印刷 76 页）')
c(p, 28, 'adv', '/sɪns/', '从那以后', '时间状语', [(27, 'ta', 'ever since', 'ta'), (24, 'lv')], EVER, 'since 放在句末作副词＝从那时起到现在；常和现在完成时连用')
c(p, 29, 'weve', '/wiːv/', '我们已经（we have）', '主语＋助动词', [(30, 'p')], wb=PP)
c(p, 30, 'pp', '/biːn/', '去过（been to）', '谓语', [(29, 's'), (31, 'pr'), (32, 'po'), (37, 'pua', 'to teach', 'pua')], BEEN, 'have been to … 去过（人已经回来）；have gone to … 去了（人还没回来）')
c(p, 31, 'prep', '/tə/', '到', '介词', [(32, 'po'), (35, 'po')], BEEN)
c(p, 32, 'np', '/skuːlz/', '学校', '介词宾语', [(31, 'pr')])
c(p, 33, 'conj', '/ənd/', '和', '连词', [(32, 'po'), (35, 'po')])
c(p, 34, 'adj', '/ˈʌðə/', '其他的', '定语', [(35, 'po')])
c(p, 35, 'np', '/kəˈmjuːnətiz/', '社区', '介词宾语', [(31, 'pr'), (34, 'at')], wb='community 的复数（y → ies）')
c(p, 36, 'part', '/tə/', '（不定式符号）', '不定式', [(37, 'pua', 'to teach', 'pua')])
HTS = 'how to stay safe'
c(p, 37, 'vinf', '/tiːtʃ/', '教', '目的状语', [(36, 'inf'), (38, 'io'), (40, 'io'), (44, 'do', HTS, 'do')], TEACH, 'to teach …：去学校和社区是为了教人')
c(p, 38, 'np', '/ˈtʃɪldrən/', '孩子们', '间接宾语', [(37, 'pua')], wb='child 的复数（不规则）')
c(p, 39, 'conj', '/ənd/', '和', '连词', [(38, 'io'), (40, 'io')])
c(p, 40, 'np', '/ˈædʌlts/', '成年人', '间接宾语', [(37, 'pua')], wb='adult 的复数；' + BOLD)
c(p, 41, 'whadv', '/haʊ/', '怎样', '直接宾语', [(44, 'do', HTS, 'do'), (37, 'pua')], TEACH, 'how to do sth 怎样做某事，整组作 teach 的直接宾语')
c(p, 42, 'part', '/tə/', '（不定式符号）', '直接宾语', [(44, 'do', HTS, 'do')], TEACH)
c(p, 43, 'link', '/steɪ/', '保持', '直接宾语', [(44, 'pv'), (41, 'do')], 'stay safe 保持安全；注意安全', 'stay 在这里是系动词，后面跟形容词 safe')
c(p, 44, 'adj', '/seɪf/', '安全的', '表语', [(43, 'do')], 'stay safe 保持安全；注意安全')
c(p, 45, 'conj', '/ənd/', '和', '连词', [(43, 'do'), (46, 'do')])
c(p, 46, 'vbare', '/prɪˈpeə/', '准备', '直接宾语', [(47, 'pr'), (49, 'po', 'the worst', 'po'), (41, 'do')], WORST, '和 stay 并列，前面省略了 how to')
c(p, 47, 'prep', '/fɔː/', '为', '介词', [(49, 'po', 'the worst', 'po'), (46, 'do')], WORST)
c(p, 48, 'the', '/ðə/', '（the worst 最坏的情况）', '冠词', [(49, 'po')], WORST)
c(p, 49, 'adjsup', '/wɜːst/', '最坏的情况', '介词宾语', [(47, 'pr'), (48, 'art')], WORST, 'bad 的最高级；the + 形容词 表示一类情况；' + BOLD)
c(p, 50, 'weve', '/wiːv/', '我们已经（we have）', '主语＋助动词', [(52, 'p')], wb=PP)
c(p, 51, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(52, 'p')])
c(p, 52, 'pp', '/ˈreskjuːd/', '营救；救出', '谓语', [(50, 's'), (51, 'ad'), (53, 'o'), (55, 'ta', 'during emergencies', 'ta')], wb='rescue 的过去分词；现在完成时：救过人，到现在都算这些经历')
c(p, 53, 'np', '/ˈpiːpl/', '人们', '宾语', [(52, 'p')])
c(p, 54, 'prep', '/ˈdjʊərɪŋ/', '在……期间', '介词', [(55, 'po'), (52, 'p')])
c(p, 55, 'np', '/ɪˈmɜːdʒənsiz/', '紧急情况', '介词宾语', [(54, 'pr')], wb='emergency 的复数（y → ies）')
c(p, 56, 'weve', '/wiːv/', '我们已经（we have）', '主语＋助动词', [(57, 'p'), (61, 'p')], wb=PP)
c(p, 57, 'pp', '/prəˈvaɪdɪd/', '提供', '谓语', [(56, 's'), (59, 'o', 'medical aid', 'o')], wb='provide sth 提供某物；' + BOLD)
c(p, 58, 'adj', '/ˈmedɪkl/', '医疗的', '定语', [(59, 'o')], MED)
c(p, 59, 'nu', '/eɪd/', '帮助；援助', '宾语', [(57, 'p'), (58, 'at')], MED, BOLD)
c(p, 60, 'conj', '/ənd/', '和', '连词', [(57, 'p'), (61, 'p')])
c(p, 61, 'pp', '/sɜːtʃt/', '搜寻；寻找', '谓语', [(56, 's'), (62, 'pr'), (64, 'po', 'missing people', 'po'), (67, 'ta', 'after natural disasters', 'ta')], SEARCH, '和 provided 共用前面的 We’ve：(have) searched')
c(p, 62, 'prep', '/fɔː/', '（search for 寻找）', '介词', [(64, 'po', 'missing people', 'po'), (61, 'p')], SEARCH)
c(p, 63, 'adj', '/ˈmɪsɪŋ/', '失踪的', '定语', [(64, 'po')], 'missing people 失踪的人', BOLD)
c(p, 64, 'np', '/ˈpiːpl/', '人', '介词宾语', [(62, 'pr'), (63, 'at')])
c(p, 65, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(67, 'po', 'natural disasters', 'po'), (61, 'p')])
c(p, 66, 'adj', '/ˈnætʃrəl/', '自然的', '定语', [(67, 'po')], ND, BOLD)
c(p, 67, 'np', '/dɪˈzɑːstəz/', '灾难；灾害', '介词宾语', [(65, 'pr'), (66, 'at')], ND)
c(p, 68, 'prep', '/laɪk/', '比如', '介词', [(71, 'po', 'the 2013 earthquake', 'po'), (76, 'po'), (67, 'po')], wb='like 举例子：后面说的是哪些自然灾害')
c(p, 69, 'the', '/ðə/', '（特指）', '冠词', [(71, 'po')])
c(p, 70, 'num', '/ˌtwenti ˈθɜːtiːn/', '2013 年的', '定语', [(71, 'po')], wb='年份读作 twenty thirteen；2013 年 4 月 20 日四川雅安芦山地震')
c(p, 71, 'n', '/ˈɜːθkweɪk/', '地震', '介词宾语', [(68, 'pr'), (70, 'at'), (73, 'at', 'in Ya’an', 'at')], wb='earth（大地）+ quake（震动）；' + BOLD)
c(p, 72, 'prep', '/ɪn/', '在', '介词', [(73, 'po'), (71, 'po')])
c(p, 73, 'prop', 'Yǎ’ān（拼音）', '雅安（四川省的一个市）', '介词宾语', [(72, 'pr')], wb='中国地名用拼音；隔音符号 ’ 把 Ya 和 an 分开，读两个音节')
c(p, 74, 'conj', '/ənd/', '和', '连词', [(71, 'po'), (76, 'po')])
c(p, 75, 'the', '/ðə/', '（特指）', '冠词', [(76, 'po')])
c(p, 76, 'n', '/taɪˈfuːn/', '台风', '介词宾语', [(68, 'pr'), (79, 'at', 'in the Philippines', 'at')], wb='书后词汇表（印刷 42 页）；2013 年 11 月超强台风“海燕”袭击菲律宾')
c(p, 77, 'prep', '/ɪn/', '在', '介词', [(79, 'po', 'the Philippines', 'po'), (76, 'po')])
c(p, 78, 'the', '/ðə/', '（国名前的定冠词）', '冠词', [(79, 'po')], wb='the Philippines：由许多岛屿组成的国家，名字是复数，前面加 the')
c(p, 79, 'prop', '/ˈfɪlɪpiːnz/', '菲律宾', '介词宾语', [(77, 'pr'), (78, 'art')], wb='书后词汇表专有名词（印刷 76 页）')
c(p, 80, 'prep', '/ɪn/', '在', '介词', [(83, 'ta', 'in the same year', 'ta'), (76, 'po')], 'in the same year 在同一年')
c(p, 81, 'the', '/ðə/', '（the same 同一个）', '冠词', [(83, 'po')], 'the same … 同一个……')
c(p, 82, 'adj', '/seɪm/', '同一的；相同的', '定语', [(83, 'po')], 'in the same year 在同一年')
c(p, 83, 'n', '/jɪə/', '年', '介词宾语', [(80, 'pr'), (82, 'at')], wb='the same year 指 2013 年')
c(p, 84, 'prep', '/ɪn/', '在', '介词', [(85, 'ta', 'In 2023', 'ta'), (88, 'p')])
c(p, 85, 'num', '/ˌtwenti ˌtwenti ˈθriː/', '2023 年', '介词宾语', [(84, 'pr')], wb='年份读作 twenty twenty-three；2023 年 2 月土耳其大地震')
c(p, 86, 'subj', '/wiː/', '我们', '主语', [(88, 'p')])
c(p, 87, 'adv', '/ˈiːvn/', '甚至', '状语', [(88, 'p')])
c(p, 88, 'vpast', '/helpt/', '帮助；帮忙', '谓语', [(86, 's'), (87, 'ad'), (90, 'pa', 'in places', 'pa')], wb='一般过去时：句首有具体的过去时间 In 2023，就不用现在完成时')
c(p, 89, 'prep', '/ɪn/', '在', '介词', [(90, 'po'), (88, 'p')])
c(p, 90, 'np', '/ˈpleɪsɪz/', '地方', '介词宾语', [(89, 'pr'), (95, 'at', 'as far away as Türkiye', 'at')])
FAT = 'as far away as Türkiye'
c(p, 91, 'adv', '/əz/', '同样地（as … as）', '定语', [(95, 'at', FAT, 'at'), (90, 'po')], FAR, 'as far away as Türkiye 整组修饰 places：远到土耳其那样的地方')
c(p, 92, 'adv', '/fɑː/', '远', '定语', [(95, 'at', FAT, 'at')], FAR)
c(p, 93, 'adv', '/əˈweɪ/', '离开；在远处', '定语', [(95, 'at', FAT, 'at')], FAR, 'far away 遥远')
c(p, 94, 'prep', '/əz/', '和……一样', '介词', [(95, 'po'), (91, 'at')], FAR)
c(p, 95, 'prop', '/ˈtʊəkijə/', '土耳其', '介词宾语', [(94, 'pr')], wb='国名，书后词汇表专有名词（印刷 55 页）')

# ── 第 4 段
p = 'p4'
WAV = 'Working as a volunteer'
c(p, 0, 'ger', '/ˈwɜːkɪŋ/', '做；当（工作）', '主语', [(3, 's', WAV, 's'), (5, 'p')], 'work as … 做……（工作）', '动名词短语作主语，谓语用单数 has')
c(p, 1, 'prep', '/əz/', '作为', '介词', [(3, 'po', 'a volunteer', 'po'), (0, 's')], 'work as … 做……（工作）')
c(p, 2, 'a', '/ə/', '一名', '冠词', [(3, 'po')])
c(p, 3, 'n', '/ˌvɒlənˈtɪə/', '志愿者', '介词宾语', [(1, 'pr'), (2, 'art')], wb=BOLD)
c(p, 4, 'hasaux', '/hæz/', '（构成现在完成时）', '助动词', [(5, 'p', 'has taught', 'p')], wb=PP)
MPS = 'many practical life-saving skills'
c(p, 5, 'pp', '/tɔːt/', '教', '谓语', [(3, 's', WAV, 's'), (4, 'aux'), (6, 'io'), (10, 'do', MPS, 'do')], 'teach sb sth 教某人某物', 'teach → taught → taught')
c(p, 6, 'obj', '/miː/', '我', '间接宾语', [(5, 'p')])
c(p, 7, 'detd', '/ˈmeni/', '许多', '定语', [(10, 'do')])
c(p, 8, 'adj', '/ˈpræktɪkl/', '实用的', '定语', [(10, 'do')], wb=BOLD)
c(p, 9, 'adj', '/ˈlaɪfˌseɪvɪŋ/', '救命的', '定语', [(10, 'do')], 'life-saving skills 救命的本领', 'life（生命）+ saving（挽救）；书后词汇表（印刷 77 页）')
c(p, 10, 'np', '/skɪlz/', '技能；本领', '直接宾语', [(5, 'p'), (7, 'at'), (8, 'at'), (9, 'at')])
c(p, 11, 'itp', '/ɪt/', '它（做志愿者这件事）', '主语', [(14, 'p'), (3, 'ref', WAV, 'ref')])
c(p, 12, 'hasaux', '/hæz/', '（构成现在完成时）', '助动词', [(14, 'p', 'has also helped', 'p')], wb=PP)
c(p, 13, 'adv', '/ˈɔːlsəʊ/', '也', '状语', [(14, 'p')])
c(p, 14, 'pp', '/helpt/', '帮助', '谓语', [(11, 's'), (12, 'aux'), (15, 'o'), (16, 'oc')], HELP)
c(p, 15, 'obj', '/miː/', '我', '宾语', [(14, 'p'), (16, 'oc')])
c(p, 16, 'vbare', '/ˌʌndəˈstænd/', '理解；明白', '宾语补足语', [(15, 'o'), (18, 'o', 'the power', 'o')], HELP, 'help 后面的动词可以不带 to')
c(p, 17, 'the', '/ðə/', '（特指）', '冠词', [(18, 'o')])
c(p, 18, 'n', '/ˈpaʊə/', '力量', '宾语', [(16, 'oc'), (20, 'at', 'of teamwork', 'at')], 'the power of … ……的力量', BOLD)
c(p, 19, 'prep', '/əv/', '……的', '介词', [(20, 'po'), (18, 'o')])
c(p, 20, 'nu', '/ˈtiːmwɜːk/', '团队合作', '介词宾语', [(19, 'pr')], wb='team（团队）+ work（工作）；' + BOLD)
BIK = 'because it’s the key'
c(p, 21, 'sub', '/bɪˈkɒz/', '因为', '连词', [(24, 'rea', BIK, 'rea'), (14, 'p')], wb='because 引导原因状语从句：为什么团队合作有力量——它是救援成功的关键')
c(p, 22, 'itis', '/ɪts/', '它（团队合作）是', '主语＋系动词', [(24, 'pv'), (20, 'ref')])
c(p, 23, 'the', '/ðə/', '（特指）', '冠词', [(24, 'pv')])
c(p, 24, 'n', '/kiː/', '关键', '表语', [(22, 's'), (27, 'at', 'to successful rescues', 'at')], KEY)
c(p, 25, 'prep', '/tə/', '对于……的（the key to）', '介词', [(27, 'po', 'successful rescues', 'po'), (24, 'pv')], KEY)
c(p, 26, 'adj', '/səkˈsesfl/', '成功的', '定语', [(27, 'po')], wb='success（成功）+ -ful；' + BOLD)
c(p, 27, 'np', '/ˈreskjuːz/', '救援', '介词宾语', [(25, 'pr'), (26, 'at')], wb='rescue 作名词：一次次救援')
c(p, 28, 'adv', '/məʊst/', '最；最重要的是（most of all）', '状语', [(30, 'ad', 'Most of all', 'ad')], MOST)
c(p, 29, 'prep', '/əv/', '（most of all）', '状语', [(30, 'ad', 'Most of all', 'ad')], MOST)
c(p, 30, 'indef', '/ɔːl/', '一切（most of all）', '状语', [(28, 'ad', 'Most of all', 'ad')], MOST)
BAV = 'being a volunteer'
c(p, 31, 'ger', '/ˈbiːɪŋ/', '当；做（be 的动名词）', '主语', [(33, 's', BAV, 's'), (35, 'p')], wb='being a volunteer 动名词短语作主语：当一名志愿者（这件事）')
c(p, 32, 'a', '/ə/', '一名', '冠词', [(33, 'pv')])
c(p, 33, 'n', '/ˌvɒlənˈtɪə/', '志愿者', '表语', [(31, 's'), (32, 'art')], wb=BOLD)
c(p, 34, 'hasaux', '/hæz/', '（构成现在完成时）', '助动词', [(35, 'p', 'has taught', 'p')], wb=PP)
c(p, 35, 'pp', '/tɔːt/', '教', '谓语', [(33, 's', BAV, 's'), (34, 'aux'), (36, 'io'), (38, 'do', 'the value', 'do')], 'teach sb sth 教某人某物')
c(p, 36, 'obj', '/miː/', '我', '间接宾语', [(35, 'p')])
c(p, 37, 'the', '/ðə/', '（特指）', '冠词', [(38, 'do')])
c(p, 38, 'n', '/ˈvæljuː/', '价值；重要性', '直接宾语', [(35, 'p'), (41, 'at', 'of every life', 'at')], 'the value of … ……的价值', BOLD)
c(p, 39, 'prep', '/əv/', '……的', '介词', [(41, 'po', 'every life', 'po'), (38, 'do')])
c(p, 40, 'detd', '/ˈevri/', '每一个', '限定词', [(41, 'po')], wb='every 后面跟单数名词：每一个生命都一样')
c(p, 41, 'n', '/laɪf/', '生命', '介词宾语', [(39, 'pr'), (40, 'det')], wb='复数是 lives')

# ── 第 5 段
p = 'p5'
c(p, 0, 'the', '/ðə/', '（特指）', '冠词', [(1, 's')])
c(p, 1, 'nu', '/wɜːk/', '工作', '主语', [(2, 'lv'), (0, 'art')], wb='the work 指救援队的工作')
c(p, 2, 'linkpres', '/ɪz/', '是', '系动词', [(1, 's'), (3, 'pv')])
c(p, 3, 'adj', '/ˈdɪfɪkəlt/', '困难的；辛苦的', '表语', [(2, 'lv')])
c(p, 4, 'itis', '/ɪts/', '它（这份工作）是', '主语＋系动词', [(5, 'pv'), (1, 'ref')])
c(p, 5, 'adj', '/ˈvɒləntri/', '自愿的；无偿的', '表语', [(4, 's')], wb='volunteer 的形容词：自愿做、不拿报酬；' + BOLD)
c(p, 6, 'conj', '/səʊ/', '所以', '连词', [(5, 'pv'), (9, 'p')], wb='so 连接前因后果：是自愿的，所以没有报酬')
c(p, 7, 'subj', '/wiː/', '我们', '主语', [(8, 'aux'), (9, 'p')])
c(p, 8, 'arent', '/ɑːnt/', '不（被）', '助动词', [(9, 'p', 'aren’t paid', 'p')])
c(p, 9, 'pp', '/peɪd/', '付给报酬', '谓语', [(7, 's'), (8, 'aux')], 'be paid 被付钱；拿报酬', 'pay → paid → paid；aren’t paid 一般现在时的被动语态')
c(p, 10, 'subj', '/wiː/', '我们', '主语', [(12, 'p')])
c(p, 11, 'adv', '/ˈɒfn/', '经常', '状语', [(12, 'p')])
c(p, 12, 'vpres', '/ɡəʊ/', '（go without 没有……也只好将就）', '谓语', [(10, 's'), (11, 'ad'), (13, 'pr'), (14, 'po'), (16, 'po')], WITHOUT)
c(p, 13, 'prep', '/wɪˈðaʊt/', '没有', '介词', [(14, 'po'), (16, 'po'), (12, 'p')], WITHOUT)
c(p, 14, 'nu', '/fuːd/', '食物', '介词宾语', [(13, 'pr')], WITHOUT)
c(p, 15, 'conj', '/ɔː/', '或者', '连词', [(14, 'po'), (16, 'po')], wb='否定意思里用 or：吃的、睡的都顾不上')
c(p, 16, 'nu', '/sliːp/', '睡眠', '介词宾语', [(13, 'pr')], WITHOUT)
c(p, 17, 'but', '/bʌt/', '但是', '连词', [(23, 'lv')])
c(p, 18, 'poss', '/ˈaʊə/', '我们的', '限定词', [(20, 's')])
c(p, 19, 'adj', '/ˈpraɪməri/', '首要的；主要的', '定语', [(20, 's')], 'primary goal 首要目标', BOLD)
c(p, 20, 'n', '/ɡəʊl/', '目标', '主语', [(18, 'det'), (19, 'at'), (23, 'lv')])
c(p, 21, 'hasaux', '/hæz/', '（构成现在完成时）', '助动词', [(23, 'lv')], wb=PP)
c(p, 22, 'adv', '/ˈɔːlweɪz/', '一直；总是', '状语', [(23, 'lv')], wb='has always been：从加入那天起到现在一直是')
c(p, 23, 'pp', '/biːn/', '是（be 的过去分词）', '系动词', [(20, 's'), (21, 'aux'), (25, 'pv', 'to save', 'pv')])
c(p, 24, 'part', '/tə/', '（不定式符号）', '不定式', [(25, 'pv', 'to save', 'pv')])
c(p, 25, 'vinf', '/seɪv/', '救', '表语', [(24, 'inf'), (28, 'o', 'as many people', 'o'), (23, 'lv')], wb='to save … 不定式作表语，说明目标是什么')
c(p, 26, 'adv', '/əz/', '同样地（as … as）', '状语', [(28, 'o'), (29, 'cj')], ASMANY)
c(p, 27, 'detd', '/ˈmeni/', '许多', '定语', [(28, 'o')], ASMANY)
c(p, 28, 'np', '/ˈpiːpl/', '人', '宾语', [(25, 'pv'), (27, 'at')], ASMANY)
c(p, 29, 'sub', '/əz/', '和……一样', '连词', [(31, 'avcl', 'as we can', 'avcl'), (26, 'at')], ASMANY, 'as we can 后面省略了 save：能救多少就救多少')
c(p, 30, 'subj', '/wiː/', '我们', '主语', [(31, 'mv')])
c(p, 31, 'modal', '/kæn/', '能', '情态动词', [(30, 's')], ASMANY)
c(p, 32, 'im', '/aɪm/', '我是', '主语＋系动词', [(36, 'pv', 'an ordinary person', 'pv')])
c(p, 33, 'adv', '/dʒʌst/', '只是', '状语', [(36, 'pv')])
c(p, 34, 'a', '/ən/', '一个', '冠词', [(36, 'pv')])
c(p, 35, 'adj', '/ˈɔːdnri/', '普通的；平凡的', '定语', [(36, 'pv')], wb='书后词汇表（印刷 77 页）；ordinary 以元音开头，前面用 an')
c(p, 36, 'n', '/ˈpɜːsn/', '人', '表语', [(32, 's'), (35, 'at')])
c(p, 37, 'but', '/bʌt/', '但是', '连词', [(36, 'pv'), (39, 'p')], wb='but 转折：只是个普通人，但会冲进危险')
c(p, 38, 'iwill', '/aɪl/', '我会（I will）', '主语＋助动词', [(39, 'p')], wb='will 表示意愿：愿意、会这么做')
c(p, 39, 'v', '/rʌʃ/', '冲；奔', '谓语', [(38, 's'), (41, 'pa', 'into danger', 'pa')], RUSH)
c(p, 40, 'prep', '/ˈɪntə/', '进入', '介词', [(41, 'po'), (39, 'p')], RUSH)
c(p, 41, 'nu', '/ˈdeɪndʒə/', '危险', '介词宾语', [(40, 'pr')], RUSH)
c(p, 42, 'adv', '/dʒʌst/', '正（像）', '状语', [(43, 'pr')])
c(p, 43, 'prep', '/laɪk/', '像', '介词', [(44, 'po', 'everyone else', 'po'), (39, 'p')], 'just like … 就像……一样')
c(p, 44, 'indef', '/ˈevriwʌn/', '每个人', '介词宾语', [(43, 'pr'), (45, 'at'), (49, 'at', 'in Blue Sky Rescue', 'at')], 'everyone else 其他每个人')
c(p, 45, 'adv', '/els/', '其他的；别的', '定语', [(44, 'po')], 'everyone else 其他每个人', 'else 放在不定代词后面')
c(p, 46, 'prep', '/ɪn/', '在……里', '介词', [(49, 'po', 'Blue Sky Rescue', 'po'), (44, 'po')])
name(p, 47, 49, 'prop', '/bluː skaɪ ˈreskjuː/', BSR, 'Blue Sky Rescue', '介词宾语', [(46, 'pr')], wb=BSRWB)
c(p, 50, 'prep', '/tə/', '对……来说', '介词', [(52, 'po', 'the people', 'po'), (58, 'po', 'their loved ones', 'po')], 'to sb 对某人来说')
c(p, 51, 'the', '/ðə/', '（特指）', '冠词', [(52, 'po')])
WS = 'we’ve saved'
c(p, 52, 'np', '/ˈpiːpl/', '人们', '介词宾语', [(50, 'pr'), (54, 'at', WS, 'rcl')])
c(p, 53, 'weve', '/wiːv/', '我们已经（we have）', '主语＋助动词', [(54, 'at', WS, 'rcl'), (52, 'po')], wb='we’ve saved 是定语从句，修饰 the people，省略了关系代词 that / who')
c(p, 54, 'pp', '/seɪvd/', '救', '谓语', [(53, 's'), (52, 'po')], wb='现在完成时：救过的人，到现在都算')
c(p, 55, 'conj', '/ənd/', '和', '连词', [(52, 'po'), (58, 'po')])
c(p, 56, 'poss', '/ðeə/', '他们的', '限定词', [(58, 'po')])
c(p, 57, 'adj', '/lʌvd/', '心爱的', '定语', [(58, 'po')], LOVED)
c(p, 58, 'np', '/wʌnz/', '人（loved ones 亲人）', '介词宾语', [(50, 'pr'), (56, 'det'), (57, 'at')], LOVED, 'one 代替前面说过的“人”，复数 ones')
WTH = 'we’re their heroes'
c(p, 59, 'subj', '/aɪ/', '我', '主语', [(60, 'p')])
c(p, 60, 'vpres', '/nəʊ/', '知道', '谓语', [(59, 's'), (63, 'ocl', WTH, 'ocl')], wb='know 后面跟宾语从句，省略了 that')
c(p, 61, 'weare', '/wɪə/', '我们是', '主语＋系动词', [(63, 'pv'), (60, 'p')])
c(p, 62, 'poss', '/ðeə/', '他们的', '限定词', [(63, 'pv')])
c(p, 63, 'np', '/ˈhɪərəʊz/', '英雄', '表语', [(61, 's'), (62, 'det')], wb='hero 的复数加 -es；' + BOLD)
c(p, 64, 'conj', '/ənd/', '而且', '连词', [(66, 'p')])
c(p, 65, 'dempr', '/ðæt/', '那（指上面说的：我们是他们的英雄）', '主语', [(66, 'p'), (63, 'ref')])
WD = 'we do'
c(p, 66, 'vpres3', '/meɪks/', '使', '谓语', [(65, 's'), (67, 'o'), (70, 'oc', 'worth it', 'oc')], WORTH, 'make + 宾语 + 宾语补足语：使……变得……')
c(p, 67, 'indef', '/ˈevriθɪŋ/', '一切；所有的事', '宾语', [(66, 'p'), (69, 'at', WD, 'rcl')])
c(p, 68, 'subj', '/wiː/', '我们', '主语', [(69, 'p')], wb='we do 是定语从句，修饰 everything（省略了 that）')
c(p, 69, 'vpres', '/duː/', '做', '谓语', [(68, 's'), (67, 'o')])
c(p, 70, 'adj', '/wɜːθ/', '值得', '宾语补足语', [(71, 'o'), (67, 'o')], WORTH, 'worth it 值得；' + BOLD)
c(p, 71, 'itp', '/ɪt/', '它（付出的辛苦）', '宾语', [(70, 'oc')], WORTH)
c(p, 72, 'subj', '/wiː/', '我们', '主语', [(73, 'p')])
c(p, 73, 'vpres', '/wɒnt/', '想要', '谓语', [(72, 's'), (75, 'o', 'to do', 'o')], 'want to do sth 想做某事')
c(p, 74, 'part', '/tə/', '（不定式符号）', '不定式', [(75, 'o', 'to do', 'o')])
c(p, 75, 'vinf', '/duː/', '做', '宾语', [(74, 'inf'), (77, 'o'), (73, 'p')])
c(p, 76, 'adv', '/ˈiːvn/', '更（加强比较）', '状语', [(77, 'o')], 'even more 更多')
c(p, 77, 'indef', '/mɔː/', '更多（的事）', '宾语', [(75, 'o'), (76, 'ad')], 'even more 更多', 'many / much 的比较级')
c(p, 78, 'but', '/bʌt/', '但是', '连词', [(81, 'p')])
c(p, 79, 'subj', '/wiː/', '我们', '主语', [(80, 'mv'), (81, 'p')])
c(p, 80, 'cant', '/kɑːnt/', '不能', '情态动词', [(81, 'p')])
c(p, 81, 'v', '/duː/', '做', '谓语', [(79, 's'), (80, 'mv'), (82, 'o'), (84, 'ad')])
c(p, 82, 'itp', '/ɪt/', '它（这些事）', '宾语', [(81, 'p'), (83, 'ap')])
c(p, 83, 'indef', '/ɔːl/', '全部', '同位语', [(82, 'o')], wb='it all：all 跟在 it 后面，指“这些事的全部”')
c(p, 84, 'adv', '/əˈləʊn/', '独自；单独', '状语', [(81, 'p')], wb='do it all alone：全靠自己做完')
c(p, 85, 'modal', '/wɪl/', '愿意……吗（Will you …?）', '情态动词', [(87, 'p'), (86, 's')], wb='Will you …? 用来邀请、请求：你愿意……吗')
c(p, 86, 'subj', '/juː/', '你（们）（台下的听众，也是读这篇演讲的你）', '主语', [(85, 'mv'), (87, 'p')])
c(p, 87, 'v', '/dʒɔɪn/', '加入', '谓语', [(86, 's'), (88, 'o'), (91, 'po', 'a volunteer', 'po')], 'join sb 加入某人的行列', '这一句就是号召行动（call to action）：邀请听众一起来')
c(p, 88, 'obj', '/ʌs/', '我们（蓝天救援队）', '宾语', [(87, 'p')])
c(p, 89, 'prep', '/əz/', '作为', '介词', [(91, 'po', 'a volunteer', 'po'), (87, 'p')], 'as a volunteer 作为一名志愿者')
c(p, 90, 'a', '/ə/', '一名', '冠词', [(91, 'po')])
c(p, 91, 'n', '/ˌvɒlənˈtɪə/', '志愿者', '介词宾语', [(89, 'pr'), (90, 'art')], 'as a volunteer 作为一名志愿者', BOLD)
c(p, 92, 'adv', '/təˈɡeðə/', '一起', '状语', [(95, 'p')])
c(p, 93, 'subj', '/wiː/', '我们', '主语', [(94, 'mv'), (95, 'p')], wb='这里的 we 包括了台下答应加入的人')
c(p, 94, 'modal', '/kæn/', '能', '情态动词', [(95, 'p')])
c(p, 95, 'v', '/meɪk/', '产生；造成', '谓语', [(93, 's'), (94, 'mv'), (97, 'o', 'a difference', 'o')], DIFF, 'make a difference 书后词汇表（印刷 71 页），也是单元标题')
c(p, 96, 'a', '/ə/', '（make a difference）', '冠词', [(97, 'o')], DIFF)
c(p, 97, 'n', '/ˈdɪfrəns/', '差别；影响', '宾语', [(95, 'p'), (96, 'art')], DIFF)

# 检查：每个词都有卡，显示文字和原文对得上
cl = lambda s: re.sub(r'^[.,;:!?”“"()]+|[.,;:!?”“"()]+$', '', s)          # 和引擎 wcStrip 的 clean 一样：只去掉两头的标点
for pk in W:
    ws = [x['w'] for x in W[pk]['words']]
    assert set(WC[pk]) == {str(i) for i in range(len(ws))}, (pk, set(map(str, range(len(ws)))) - set(WC[pk]))
    for i, d in WC[pk].items():
        for r in d['lk']:
            assert 0 <= r[0] < len(ws), (pk, i, r)
            if len(r) > 2:
                txt = r[2].split(); j = r[0]; ok = any(' '.join(cl(w) for w in ws[a:a + len(txt)]) == r[2] for a in range(max(0, j - 5, j - len(txt) + 1), j + 1) if a + len(txt) - 1 <= j + 5)
                assert ok, (pk, i, r)
json.dump(WC, open(os.path.join(D, 'wordcards.json'), 'w'), ensure_ascii=False, indent=1)
# ── 旧格式词卡（按 note key）：note 由 paras_def.py 从刚写好的 wordcards.json 生成，重新读一遍
ns = {}; exec(open(os.path.join(D, 'paras_def.py')).read(), ns); P = ns['P']
PM = {'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num', 'aux.': 'verb', 'part.': 'part', 'interj.': 'interj'}
CARDS = {pk: {k: {'pos': PM[v[2]], 'role': v[3], 'scene': '', 'links': []} for k, v in P[pk]['note'].items()} for pk in P}
json.dump(CARDS, open(os.path.join(D, 'cards.json'), 'w'), ensure_ascii=False, indent=1)
exec(open(os.path.join(D, 'mk_ent.py')).read())
