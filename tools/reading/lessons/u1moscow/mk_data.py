"""u1moscow 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u1moscow/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：不定代词 someone、anyone、everyone、something、anything、nothing、everything 等；一般过去时说经历。
书后词汇表（PDF 第 119–120 页 Vocabulary in Each Unit，课文所在的印刷 6–7 页）在 PDF 上核对过字体：
  黑体、要会用：square、during、victory、fight、against、remind（6 页），peace、easily、forget、noon、sick（6 页），station、palace（7 页）；
  不是黑体：Russian、artwork、thousands of、tear（6 页），metro、accordion、get together（7 页）；
  专有名词：Red Square、Vincent、Moscow、Russia、the Victory Museum、Nazi、World War II（6 页），Moscow Metro（7 页）。
  课文里用到的前面的黑体词：guide（5 页）、fantastic（3 页）。黑体词在 wb 里注明“词汇表黑体词，要会用”。"""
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
PL.update({'ord': ('num', 'Ordinal Numeral · 序数词'), 'auxdoes': ('aux', 'Auxiliary Verb · 助动词 does（构成否定）'), 'conjlike': ('conj', 'Conjunction · 连词（like = as if）'), 'prepin': ('prep', 'Preposition · 介词')})
S.update({'pcl': 'predicative clause · 表语从句'}); ZH.update({'pcl': '表语从句'})
BOLD = '词汇表黑体词，要会用'
PN6 = '书后词汇表专有名词（印刷 6 页）'

# ── 第 1 段（17 July）
p = 'p1'
c(p, 0, 'nn', '/təˈdeɪ/', '今天', '主语', [(1, 'lv'), (4, 'pv', 'our first day', 'pv')], wb='today 在这里是名词，作主语')
c(p, 1, 'linkpast', '/wɒz/', '是', '系动词', [(0, 's'), (4, 'pv', 'our first day', 'pv')])
c(p, 2, 'poss', '/ˈaʊə/', '我们的', '限定词', [(4, 'pv')])
c(p, 3, 'ord', '/fɜːst/', '第一（个）', '定语', [(4, 'pv')], 'the / our first day 第一天')
c(p, 4, 'n', '/deɪ/', '天；日子', '表语', [(1, 'lv'), (2, 'det'), (3, 'at'), (6, 'at', 'visiting Moscow', 'at')], 'our first day visiting Moscow 我们游览莫斯科的第一天')
c(p, 5, 'ving', '/ˈvɪzɪtɪŋ/', '游览；参观', '定语', [(4, 'pv'), (6, 'o')], wb='visiting Moscow 是动词 -ing 短语，修饰 day：游览莫斯科的（第一天）')
c(p, 6, 'prop', '/ˈmɒskəʊ/', '莫斯科（俄罗斯首都）', '宾语', [(5, 'at')], wb=PN6)
c(p, 7, 'the', '/ðə/', '（特指）', '冠词', [(8, 's')])
c(p, 8, 'nu', '/ˈweðə/', '天气', '主语', [(7, 'art'), (9, 'lv'), (10, 'pv')])
c(p, 9, 'linkpast', '/wɒz/', '是', '系动词', [(8, 's'), (10, 'pv')])
c(p, 10, 'adj', '/faɪn/', '晴朗的；（天气）好的', '表语', [(8, 's'), (9, 'lv')], 'The weather was fine. 天气晴朗。')
c(p, 11, 'conj', '/ənd/', '而且', '连词', [(10, 'pv'), (13, 'lv')], wb='and 连接两个分句')
c(p, 12, 'indef', '/ˈevriwʌn/', '每个人；大家', '主语', [(13, 'lv'), (14, 'pv')], wb='不定代词：一群人里的每一个，一个不落；作主语时看作单数（everyone is …）')
c(p, 13, 'linkpast', '/felt/', '感到', '系动词', [(12, 's'), (14, 'pv')], 'feel excited 感到兴奋', 'feel → felt → felt')
c(p, 14, 'adj', '/ɪkˈsaɪtɪd/', '兴奋的；激动的', '表语', [(12, 's'), (13, 'lv'), (16, 'rea', 'to visit', 'rea')], 'be / feel excited to do sth 因为要做某事而兴奋', '-ed 形容词说人的感受：感到兴奋（exciting 是“令人兴奋的”）')
c(p, 15, 'part', '/tə/', '（不定式符号）', '不定式', [(16, 'rea', 'to visit', 'rea')])
c(p, 16, 'vinf', '/ˈvɪzɪt/', '游览；参观', '原因状语', [(15, 'inf'), (19, 'o', 'some famous places', 'o'), (14, 'pv')], wb='不定式 to visit 说明为什么兴奋')
c(p, 17, 'detd', '/sʌm/', '一些', '限定词', [(19, 'o')])
c(p, 18, 'adj', '/ˈfeɪməs/', '著名的', '定语', [(19, 'o')])
c(p, 19, 'np', '/ˈpleɪsɪz/', '地方', '宾语', [(16, 'rea'), (17, 'det'), (18, 'at'), (21, 'at', 'in Russia', 'at')])
c(p, 20, 'prep', '/ɪn/', '在……（国家）', '介词', [(21, 'po'), (19, 'o')])
c(p, 21, 'prop', '/ˈrʌʃə/', '俄罗斯', '介词宾语', [(20, 'pr')], wb=PN6)

# ── 第 2 段
p = 'p2'
c(p, 0, 'prep', '/ɪn/', '在', '介词', [(2, 'ta', 'In the morning', 'ta')], 'in the morning 在上午')
c(p, 1, 'the', '/ðə/', '（特指）', '冠词', [(2, 'po')])
c(p, 2, 'n', '/ˈmɔːnɪŋ/', '上午', '介词宾语', [(0, 'pr'), (1, 'art')], 'in the morning 在上午')
c(p, 3, 'subj', '/wiː/', '我们（Vincent 和同学们）', '主语', [(4, 'p')])
c(p, 4, 'vpast', '/went/', '去', '谓语', [(3, 's'), (8, 'pa', 'to the Victory Museum', 'pa'), (2, 'ta', 'In the morning', 'ta')], 'go to … 去……', 'go → went → gone')
c(p, 5, 'prep', '/tə/', '到；往', '介词', [(8, 'po', 'the Victory Museum', 'po'), (4, 'p')])
name(p, 6, 8, 'prop', '/ðə ˈvɪktəri mjuˈziːəm/', '胜利博物馆（在莫斯科，纪念第二次世界大战中卫国战争的胜利）', 'the Victory Museum', '介词宾语', [(5, 'pr')], wb=PN6 + '；victory 胜利（' + BOLD + '）')
c(p, 9, 'the', '/ðə/', '（特指）', '冠词', [(11, 's', 'The Russian people', 's')])
c(p, 10, 'adj', '/ˈrʌʃn/', '俄罗斯的', '定语', [(11, 's')], wb='Russia 俄罗斯 → Russian 俄罗斯的；俄罗斯人；俄语')
c(p, 11, 'n', '/ˈpiːpl/', '人民', '主语', [(9, 'art'), (10, 'at'), (12, 'p')], 'the Russian people 俄罗斯人民')
c(p, 12, 'vpast', '/bɪlt/', '建造', '谓语', [(11, 's'), (14, 'o', 'this museum', 'o'), (16, 'pua', 'to remember', 'pua')], wb='build → built → built')
c(p, 13, 'dem', '/ðɪs/', '这个', '限定词', [(14, 'o')])
c(p, 14, 'n', '/mjuˈziːəm/', '博物馆', '宾语', [(12, 'p'), (13, 'det')])
c(p, 15, 'part', '/tə/', '（不定式符号）', '不定式', [(16, 'pua', 'to remember', 'pua')])
c(p, 16, 'vinf', '/rɪˈmembə/', '纪念；记住', '目的状语', [(15, 'inf'), (18, 'o', 'their fight', 'o'), (12, 'p')], wb='不定式 to remember … 说明建这座博物馆的目的')
c(p, 17, 'poss', '/ðeə/', '他们的（俄罗斯人民的）', '限定词', [(18, 'o'), (11, 'ref')])
c(p, 18, 'n', '/faɪt/', '战斗；斗争', '宾语', [(16, 'pua'), (17, 'det'), (21, 'at', 'against the Nazis', 'at'), (25, 'at', 'during World War II', 'at')], 'fight against … 与……作斗争', 'fight 在这里是名词；' + BOLD)
c(p, 19, 'prep', '/əˈɡenst/', '与……对抗；反对', '介词', [(21, 'po', 'the Nazis', 'po'), (18, 'o')], 'fight against … 与……作斗争', BOLD)
c(p, 20, 'the', '/ðə/', '（特指）', '冠词', [(21, 'po')])
c(p, 21, 'np', '/ˈnɑːtsiz/', '纳粹分子', '介词宾语', [(19, 'pr'), (20, 'art')], wb='Nazi 的复数，' + PN6 + '；纳粹：第二次世界大战时德国的法西斯政党')
c(p, 22, 'prep', '/ˈdjʊərɪŋ/', '在……期间', '介词', [(25, 'po', 'World War II', 'po'), (18, 'o')], wb=BOLD)
name(p, 23, 25, 'prop', '/ˌwɜːld wɔː ˈtuː/', '第二次世界大战（1939—1945）', 'World War II', '介词宾语', [(22, 'pr')], wb='II 是罗马数字 2，读作 two；' + PN6 + '；苏联和俄罗斯把其中对德作战的 1941—1945 年叫“卫国战争”')
c(p, 26, 'sub', '/æz/', '当……的时候；一边……（一边）', '连词', [(28, 'p'), (35, 'p')], wb='as 引导时间状语从句：我们走着的同时，讲解员在讲')
c(p, 27, 'subj', '/wiː/', '我们', '主语', [(28, 'p')])
c(p, 28, 'vpast', '/wɔːkt/', '走', '谓语', [(27, 's'), (31, 'pa', 'through the halls', 'pa'), (26, 'cj')], 'walk through … 走过；穿过')
c(p, 29, 'prep', '/θruː/', '穿过；经过', '介词', [(31, 'po', 'the halls', 'po'), (28, 'p')], 'walk through … 走过；穿过')
c(p, 30, 'the', '/ðə/', '（特指）', '冠词', [(31, 'po')])
c(p, 31, 'np', '/hɔːlz/', '展厅；大厅', '介词宾语', [(29, 'pr'), (30, 'art')])
c(p, 32, 'the', '/ðə/', '（特指）', '冠词', [(34, 's', 'the tour guide', 's')])
c(p, 33, 'nattr', '/tʊə/', '参观；游览', '定语', [(34, 's')], 'tour guide 导游；讲解员')
c(p, 34, 'n', '/ɡaɪd/', '导游；讲解员', '主语', [(32, 'art'), (33, 'at'), (35, 'p')], 'tour guide 导游；讲解员', BOLD + '（印刷 5 页）')
c(p, 35, 'vpast', '/təʊld/', '讲', '谓语', [(34, 's'), (36, 'io'), (37, 'do')], 'tell sb stories about … 给某人讲关于……的故事', 'tell → told → told')
c(p, 36, 'obj', '/ʌs/', '我们', '间接宾语', [(35, 'p')])
c(p, 37, 'np', '/ˈstɔːriz/', '故事', '直接宾语', [(35, 'p'), (40, 'at', 'about the war', 'at')], wb='story 的复数（y → ies）')
c(p, 38, 'prep', '/əˈbaʊt/', '关于', '介词', [(40, 'po', 'the war', 'po'), (37, 'do')])
c(p, 39, 'the', '/ðə/', '（特指）', '冠词', [(40, 'po')])
c(p, 40, 'n', '/wɔː/', '战争', '介词宾语', [(38, 'pr'), (39, 'art')], wb='the war 指前面说的第二次世界大战')

# ── 第 3 段
p = 'p3'
c(p, 0, 'prep', '/ɪn/', '在……里', '介词', [(2, 'po', 'one hall', 'po')])
c(p, 1, 'num', '/wʌn/', '一个', '定语', [(2, 'po')])
c(p, 2, 'n', '/hɔːl/', '大厅', '介词宾语', [(0, 'pr'), (1, 'at')], wb='胜利博物馆里的“纪念与哀悼大厅”')
c(p, 3, 'subj', '/aɪ/', '我（Vincent）', '主语', [(4, 'p')])
c(p, 4, 'vpast', '/sɔː/', '看见', '谓语', [(3, 's'), (6, 'o', 'an artwork', 'o')], wb='see → saw → seen')
c(p, 5, 'a', '/ən/', '一件', '冠词', [(6, 'o')], wb='artwork 以元音开头，用 an')
c(p, 6, 'n', '/ˈɑːtwɜːk/', '艺术作品', '宾语', [(4, 'p'), (5, 'art'), (11, 'at', 'with thousands of glass tears', 'at')], wb='art 艺术 + work 作品')
c(p, 7, 'prep', '/wɪð/', '带有', '介词', [(11, 'po', 'thousands of glass tears', 'po'), (6, 'o')], wb='with + 名词 + 动词 -ing：带着正在……的……')
c(p, 8, 'np', '/ˈθaʊzndz/', '成千上万', '定语', [(9, 'pr'), (11, 'po')], 'thousands of … 成千上万的……')
c(p, 9, 'prep', '/əv/', '（thousands of 成千上万的）', '介词', [(8, 'at'), (11, 'po')], 'thousands of … 成千上万的……')
c(p, 10, 'nattr', '/ɡlɑːs/', '玻璃（做的）', '定语', [(11, 'po')])
c(p, 11, 'np', '/tɪəz/', '眼泪（这里指像泪滴的玻璃珠）', '介词宾语', [(7, 'pr'), (10, 'at'), (13, 'oc', 'falling down', 'oc')], wb='tear 眼泪，读 /tɪə/；加引号：不是真的眼泪，是像泪滴一样的玻璃珠')
c(p, 12, 'ving', '/ˈfɔːlɪŋ/', '垂下；落下', '宾语补足语', [(11, 'po'), (13, 'prt')], 'fall down 落下', 'with 后面的“名词 + 动词 -ing”：玻璃泪滴一串串往下垂着')
c(p, 13, 'adv', '/daʊn/', '向下', '小品词', [(12, 'oc')], 'fall down 落下')
c(p, 14, 'itp', '/ɪt/', '它（这件艺术作品）', '主语', [(15, 'p'), (6, 'ref')])
c(p, 15, 'vpres3', '/rɪˈmaɪndz/', '提醒；使想起', '谓语', [(14, 's'), (16, 'o'), (20, 'ocl', 'that war is terrible', 'ocl')], 'remind sb that … 提醒某人……', '一般现在时：这件作品一直都在提醒看到它的人；' + BOLD)
c(p, 16, 'obj', '/ʌs/', '我们（看到它的人）', '宾语', [(15, 'p')])
c(p, 17, 'sub', '/ðət/', '（引导宾语从句）', '连词', [(20, 'ocl', 'that war is terrible', 'ocl'), (15, 'p')], wb='that 引导宾语从句，说提醒的内容；从句里用 and 并列了两件事')
c(p, 18, 'nu', '/wɔː/', '战争', '主语', [(19, 'lv'), (20, 'pv')], wb='泛指战争，不加 the')
c(p, 19, 'linkpres', '/ɪz/', '是', '系动词', [(18, 's'), (20, 'pv')])
c(p, 20, 'adj', '/ˈterəbl/', '可怕的', '表语', [(18, 's'), (19, 'lv')])
c(p, 21, 'conj', '/ənd/', '而且', '连词', [(20, 'pv'), (25, 'p')], wb='and 连接提醒的两件事：战争是可怕的；和平来之不易')
c(p, 22, 'nu', '/piːs/', '和平', '主语', [(23, 'aux'), (25, 'p')], 'peace does not come easily 和平来之不易', BOLD)
c(p, 23, 'auxdoes', '/dʌz/', '（构成否定）', '助动词', [(24, 'ad'), (25, 'p')])
c(p, 24, 'adv', '/nɒt/', '不', '状语', [(23, 'aux'), (25, 'p')])
c(p, 25, 'v', '/kʌm/', '来；到来', '谓语', [(22, 's'), (23, 'aux'), (26, 'ma')], 'peace does not come easily 和平来之不易', 'does not 后面用动词原形')
c(p, 26, 'adv', '/ˈiːzəli/', '容易地；轻易地', '方式状语', [(25, 'p')], 'peace does not come easily 和平来之不易', 'easy → easily（y 变 i 加 -ly）；' + BOLD)
c(p, 27, 'subj', '/wiː/', '我们', '主语', [(28, 'mv'), (30, 'p')])
c(p, 28, 'modal', '/ʃʊd/', '应该', '情态动词', [(29, 'ad'), (30, 'p')])
c(p, 29, 'adv', '/nɒt/', '不', '状语', [(28, 'mv'), (30, 'p')])
c(p, 30, 'v', '/fəˈɡet/', '忘记', '谓语', [(27, 's'), (28, 'mv'), (31, 'o')], wb='forget → forgot → forgotten；' + BOLD)
c(p, 31, 'dempr', '/ðæt/', '那（指上一句说的：战争可怕，和平来之不易）', '宾语', [(30, 'p'), (22, 'ref')])

# ── 第 4 段
p = 'p4'
c(p, 0, 'prep', '/ət/', '在（某个时刻）', '介词', [(1, 'po')], 'at noon 在中午')
c(p, 1, 'n', '/nuːn/', '中午；正午', '介词宾语', [(0, 'pr')], 'at noon 在中午', BOLD)
c(p, 2, 'subj', '/wiː/', '我们', '主语', [(3, 'p')])
c(p, 3, 'vpast', '/hæd/', '吃', '谓语', [(2, 's'), (4, 'o'), (7, 'pa', 'at a restaurant', 'pa')], 'have lunch 吃午饭', 'have → had → had')
c(p, 4, 'nu', '/lʌntʃ/', '午饭', '宾语', [(3, 'p')], 'have lunch 吃午饭', '三餐前面一般不加冠词')
c(p, 5, 'prep', '/ət/', '在（某处）', '介词', [(7, 'po', 'a restaurant', 'po'), (3, 'p')])
c(p, 6, 'a', '/ə/', '一家', '冠词', [(7, 'po')])
c(p, 7, 'n', '/ˈrestrɒnt/', '餐馆', '介词宾语', [(5, 'pr'), (6, 'art'), (10, 'at', 'near the park', 'at')])
c(p, 8, 'prep', '/nɪə/', '在……附近', '介词', [(10, 'po', 'the park', 'po'), (7, 'po')])
c(p, 9, 'the', '/ðə/', '（特指）', '冠词', [(10, 'po')])
c(p, 10, 'n', '/pɑːk/', '公园', '介词宾语', [(8, 'pr'), (9, 'art')])
c(p, 11, 'subj', '/aɪ/', '我', '主语', [(12, 'p')])
c(p, 12, 'vpast', '/laɪkt/', '喜欢', '谓语', [(11, 's'), (15, 'o', 'the ice cream', 'o')])
c(p, 13, 'the', '/ðə/', '（特指：那里的）', '冠词', [(15, 'o')])
name(p, 14, 15, 'nu', '/ˌaɪs ˈkriːm/', '冰淇淋', 'ice cream', '宾语', [(13, 'art'), (12, 'p')], 'ice cream 冰淇淋（两个词合成一个名词）')
c(p, 16, 'adv', '/ðeə/', '在那里（那家餐馆）', '地点状语', [(12, 'p'), (7, 'ref')])
c(p, 17, 'conj', '/səʊ/', '所以', '连词', [(19, 'p')], wb='so 连接两个分句：前面是原因（喜欢），后面是结果（吃了很多）')
c(p, 18, 'subj', '/aɪ/', '我', '主语', [(19, 'p')])
c(p, 19, 'vpast', '/et/', '吃', '谓语', [(18, 's'), (21, 'o', 'a lot', 'o')], wb='eat → ate → eaten；ate 英式读 /et/')
c(p, 20, 'a', '/ə/', '（a lot 许多）', '冠词', [(21, 'o')], 'a lot of … 许多……')
c(p, 21, 'n', '/lɒt/', '许多', '宾语', [(19, 'p'), (20, 'art'), (23, 'at', 'of it', 'at')], 'a lot of … 许多……')
c(p, 22, 'prep', '/əv/', '（a lot of 许多）', '介词', [(23, 'po'), (21, 'o')], 'a lot of … 许多……')
c(p, 23, 'itp', '/ɪt/', '它（那里的冰淇淋）', '介词宾语', [(22, 'pr'), (15, 'ref')])
c(p, 24, 'but', '/bʌt/', '但是', '连词', [(28, 'aux')], wb='but 表示转折：中午吃了很多冰淇淋，晚饭却吃不下')
c(p, 25, 'prep', '/ˈdjʊərɪŋ/', '在……期间', '介词', [(26, 'po'), (29, 'p')], 'during dinner 吃晚饭的时候', BOLD)
c(p, 26, 'nu', '/ˈdɪnə/', '晚饭', '介词宾语', [(25, 'pr')], 'during dinner 吃晚饭的时候')
c(p, 27, 'subj', '/aɪ/', '我', '主语', [(28, 'aux'), (29, 'p')])
c(p, 28, 'didnt', '/ˈdɪdnt/', '没有（did not）', '助动词', [(29, 'p')], wb='didn’t 后面用动词原形')
c(p, 29, 'v', '/fiːl/', '想要（feel like）', '谓语', [(27, 's'), (28, 'aux'), (30, 'pr'), (31, 'po')], 'feel like doing sth 想要做某事')
c(p, 30, 'prep', '/laɪk/', '（feel like 想要）', '介词', [(31, 'po'), (29, 'p')], 'feel like doing sth 想要做某事', 'like 在这里是介词，后面跟动词 -ing')
c(p, 31, 'ger', '/ˈiːtɪŋ/', '吃', '介词宾语', [(30, 'pr'), (29, 'p')], 'feel like doing sth 想要做某事')
c(p, 32, 'sub', '/bɪˈkɒz/', '因为', '连词', [(34, 'lv'), (29, 'p')], wb='because 引导原因状语从句：为什么吃不下')
c(p, 33, 'subj', '/aɪ/', '我', '主语', [(34, 'lv')])
c(p, 34, 'linkpast', '/felt/', '感到；觉得', '系动词', [(33, 's'), (35, 'pv')])
c(p, 35, 'adj', '/sɪk/', '恶心的；不舒服的', '表语', [(33, 's'), (34, 'lv')], 'feel sick 觉得恶心；不舒服', BOLD)
c(p, 36, 'conj', '/səʊ/', '所以；因此', '连词', [(40, 'p')])
c(p, 37, 'adv', '/naʊ/', '现在（写日记的时候）', '时间状语', [(40, 'p')])
c(p, 38, 'subj', '/aɪ/', '我', '主语', [(40, 'p')])
c(p, 39, 'adv', '/dʒʌst/', '只（是）', '状语', [(40, 'p')])
c(p, 40, 'vpres', '/wɒnt/', '想要', '谓语', [(38, 's'), (42, 'o', 'to get', 'o')], 'want to do sth 想做某事', '一般现在时：写日记的这时候想')
c(p, 41, 'part', '/tə/', '（不定式符号）', '不定式', [(42, 'o', 'to get', 'o')])
c(p, 42, 'vinf', '/ɡet/', '得到；好好（睡一觉）', '宾语', [(41, 'inf'), (46, 'o', 'a good night’s sleep', 'o'), (40, 'p')], 'get a good night’s sleep 好好睡一晚')
c(p, 43, 'a', '/ə/', '一（晚）', '冠词', [(46, 'o')], 'get a good night’s sleep 好好睡一晚')
c(p, 44, 'adj', '/ɡʊd/', '好的', '定语', [(46, 'o')], 'get a good night’s sleep 好好睡一晚')
c(p, 45, 'nposs', '/naɪts/', '一晚的', '定语', [(46, 'o')], 'get a good night’s sleep 好好睡一晚', 'night’s 是名词所有格：一夜的')
c(p, 46, 'nu', '/sliːp/', '睡眠', '宾语', [(42, 'o'), (44, 'at'), (45, 'at')], 'get a good night’s sleep 好好睡一晚', 'sleep 在这里是名词')

# ── 第 5 段（18 July）
p = 'p5'
c(p, 0, 'itp', '/ɪt/', '（说天气，不用译出）', '主语', [(1, 'p')], wb='it 用来说天气')
c(p, 1, 'vpast', '/reɪnd/', '下雨', '谓语', [(0, 's'), (3, 'ta', 'last night', 'ta')])
c(p, 2, 'adj', '/lɑːst/', '昨（晚）；上一个', '定语', [(3, 'ta')], 'last night 昨晚')
c(p, 3, 'n', '/naɪt/', '夜晚', '时间状语', [(1, 'p'), (2, 'at')], 'last night 昨晚')
c(p, 4, 'conj', '/səʊ/', '所以', '连词', [(9, 'lv')], wb='so 前面是原因（下了雨），后面是结果（空气清新凉爽）')
c(p, 5, 'dem', '/ðɪs/', '今天（的）；这个', '限定词', [(6, 'ta')], 'this morning 今天早上')
c(p, 6, 'n', '/ˈmɔːnɪŋ/', '早上', '时间状语', [(5, 'det'), (9, 'lv')], 'this morning 今天早上')
c(p, 7, 'the', '/ðə/', '（特指）', '冠词', [(8, 's')])
c(p, 8, 'nu', '/eə/', '空气', '主语', [(7, 'art'), (9, 'lv'), (10, 'pv'), (12, 'pv')])
c(p, 9, 'linkpast', '/wɒz/', '是', '系动词', [(8, 's'), (10, 'pv'), (12, 'pv')])
c(p, 10, 'adj', '/freʃ/', '清新的', '表语', [(8, 's'), (9, 'lv'), (11, 'cj'), (12, 'pv')], 'fresh and cool 清新凉爽')
c(p, 11, 'conj', '/ənd/', '和', '连词', [(10, 'pv'), (12, 'pv')])
c(p, 12, 'adj', '/kuːl/', '凉爽的', '表语', [(8, 's'), (9, 'lv'), (10, 'pv')], 'fresh and cool 清新凉爽')
c(p, 13, 'subj', '/aɪ/', '我', '主语', [(14, 'lv')])
c(p, 14, 'linkpast', '/felt/', '感到；觉得', '系动词', [(13, 's'), (16, 'pv')])
c(p, 15, 'adv', '/mʌtʃ/', '……得多', '状语', [(16, 'pv')], wb='much + 比较级：……得多')
c(p, 16, 'adjcmp', '/ˈbetə/', '（身体）好些的', '表语', [(13, 's'), (14, 'lv'), (15, 'ad')], wb='well → better → best；这里说身体比昨天好')
c(p, 17, 'adv', '/təˈdeɪ/', '今天', '时间状语', [(14, 'lv')])

# ── 第 6 段
p = 'p6'
MM = 'Moscow Metro'
c(p, 0, 'subj', '/wiː/', '我们', '主语', [(1, 'p')])
c(p, 1, 'vpast', '/tʊk/', '乘坐', '谓语', [(0, 's'), (4, 'o', 'the Moscow Metro', 'o'), (6, 'pua', 'to travel around', 'pua')], 'take the metro 乘地铁', 'take → took → taken')
c(p, 2, 'the', '/ðə/', '（特指）', '冠词', [(4, 'o')])
name(p, 3, 4, 'prop', '/ˈmɒskəʊ ˈmetrəʊ/', '莫斯科地铁', MM, '宾语', [(2, 'art'), (1, 'p')], wb='书后词汇表专有名词（印刷 7 页）；metro 地铁')
c(p, 5, 'part', '/tə/', '（不定式符号）', '不定式', [(6, 'pua', 'to travel around', 'pua')])
c(p, 6, 'vinf', '/ˈtrævl/', '游览；旅行', '目的状语', [(5, 'inf'), (7, 'ad'), (1, 'p')], 'travel around 到处游览', '不定式表示目的：乘地铁是为了到处游览')
c(p, 7, 'adv', '/əˈraʊnd/', '到处；四处', '状语', [(6, 'pua')], 'travel around 到处游览')
c(p, 8, 'the', '/ðə/', '（特指）', '冠词', [(10, 's', 'The metro stations', 's')])
c(p, 9, 'nattr', '/ˈmetrəʊ/', '地铁', '定语', [(10, 's')], 'metro station 地铁站')
c(p, 10, 'np', '/ˈsteɪʃnz/', '车站', '主语', [(8, 'art'), (9, 'at'), (11, 'lv'), (13, 'pv')], 'metro station 地铁站', BOLD)
c(p, 11, 'linkpres', '/ɑː/', '是', '系动词', [(10, 's'), (13, 'pv')], wb='一般现在时：地铁站一直都这么美')
c(p, 12, 'adv', '/ˈriːəli/', '真的；非常', '状语', [(13, 'pv')])
c(p, 13, 'adj', '/ˈbjuːtɪfl/', '美丽的', '表语', [(10, 's'), (11, 'lv'), (12, 'ad')])
c(p, 14, 'adv', '/ˈsʌmtaɪmz/', '有时', '状语', [(16, 'lv')])
c(p, 15, 'subj', '/aɪ/', '我', '主语', [(16, 'lv')])
c(p, 16, 'linkpast', '/felt/', '感觉', '系动词', [(15, 's'), (17, 'cj'), (20, 'pcl', 'I was walking inside a palace', 'pcl')], 'feel like + 句子 感觉好像……', 'felt like 后面跟一个完整的句子')
c(p, 17, 'conjlike', '/laɪk/', '好像', '连词', [(16, 'lv'), (20, 'pcl', 'I was walking inside a palace', 'pcl')], 'feel like + 句子 感觉好像……', '这里的 like 是连词（= as if），引出后面的句子；比较第 4 段的 feel like eating（想要吃）')
c(p, 18, 'subj', '/aɪ/', '我', '主语', [(19, 'aux'), (20, 'p')])
c(p, 19, 'auxbe', '/wəz/', '正在（构成过去进行时）', '助动词', [(20, 'p', 'was walking', 'p')])
c(p, 20, 'ving', '/ˈwɔːkɪŋ/', '走', '谓语', [(18, 's'), (19, 'aux'), (23, 'pa', 'inside a palace', 'pa')], wb='was walking 过去进行时：那时正走着')
c(p, 21, 'prep', '/ɪnˈsaɪd/', '在……里面', '介词', [(23, 'po', 'a palace', 'po'), (20, 'p')])
c(p, 22, 'a', '/ə/', '一座', '冠词', [(23, 'po')])
c(p, 23, 'n', '/ˈpæləs/', '宫殿', '介词宾语', [(21, 'pr'), (22, 'art')], wb=BOLD)
c(p, 24, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(25, 'po'), (27, 'p')], 'after that 那以后；然后')
c(p, 25, 'dempr', '/ðæt/', '那（指坐地铁游览）', '介词宾语', [(24, 'pr')], 'after that 那以后；然后')
c(p, 26, 'subj', '/wiː/', '我们', '主语', [(27, 'p')])
c(p, 27, 'vpast', '/went/', '去', '谓语', [(26, 's'), (30, 'pa', 'to Red Square', 'pa'), (25, 'ta', 'After that', 'ta')], 'go to … 去……')
c(p, 28, 'prep', '/tə/', '到', '介词', [(30, 'po', 'Red Square', 'po'), (27, 'p')])
name(p, 29, 30, 'prop', '/ˌred ˈskweə/', '红场（莫斯科市中心的广场）', 'Red Square', '介词宾语', [(28, 'pr')], wb=PN6 + '；square 广场（' + BOLD + '）')
c(p, 31, 'subj', '/wiː/', '我们', '主语', [(32, 'p')])
c(p, 32, 'vpast', '/sɔː/', '看到', '谓语', [(31, 's'), (35, 'o', 'some fantastic buildings', 'o'), (36, 'pa')])
c(p, 33, 'detd', '/sʌm/', '一些', '限定词', [(35, 'o')])
c(p, 34, 'adj', '/fænˈtæstɪk/', '极好的；奇妙的', '定语', [(35, 'o')], wb=BOLD + '（印刷 3 页）')
c(p, 35, 'np', '/ˈbɪldɪŋz/', '建筑物', '宾语', [(32, 'p'), (33, 'det'), (34, 'at')])
c(p, 36, 'adv', '/ðeə/', '在那里（红场）', '地点状语', [(32, 'p'), (30, 'ref')])

# ── 第 7 段
p = 'p7'
c(p, 0, 'prep', '/ɪn/', '在', '介词', [(2, 'ta', 'In the afternoon', 'ta')], 'in the afternoon 在下午')
c(p, 1, 'the', '/ðə/', '（特指）', '冠词', [(2, 'po')])
c(p, 2, 'n', '/ˌɑːftəˈnuːn/', '下午', '介词宾语', [(0, 'pr'), (1, 'art')], 'in the afternoon 在下午')
c(p, 3, 'subj', '/wiː/', '我们', '主语', [(4, 'p'), (9, 'p')])
c(p, 4, 'vpast', '/əˈraɪvd/', '到达', '谓语', [(3, 's'), (7, 'pa', 'at a school', 'pa')], 'arrive at … 到达（某地）')
c(p, 5, 'prep', '/ət/', '在；到', '介词', [(7, 'po', 'a school', 'po'), (4, 'p')], 'arrive at … 到达（某地）')
c(p, 6, 'a', '/ə/', '一所', '冠词', [(7, 'po')])
c(p, 7, 'n', '/skuːl/', '学校', '介词宾语', [(5, 'pr'), (6, 'art')])
c(p, 8, 'conj', '/ənd/', '然后；和', '连词', [(4, 'p'), (9, 'p')])
c(p, 9, 'vpast', '/met/', '遇见；认识', '谓语', [(3, 's'), (11, 'o', 'a group', 'o')], wb='meet → met → met')
c(p, 10, 'a', '/ə/', '一（群）', '冠词', [(11, 'o')], 'a group of … 一群……')
c(p, 11, 'n', '/ɡruːp/', '群；组', '宾语', [(9, 'p'), (10, 'art'), (14, 'at', 'of Russian students', 'at')], 'a group of … 一群……')
c(p, 12, 'prep', '/əv/', '（a group of 一群）', '介词', [(14, 'po', 'Russian students', 'po'), (11, 'o')], 'a group of … 一群……')
c(p, 13, 'adj', '/ˈrʌʃn/', '俄罗斯的', '定语', [(14, 'po')])
c(p, 14, 'np', '/ˈstjuːdnts/', '学生', '介词宾语', [(12, 'pr'), (13, 'at')])
c(p, 15, 'subj', '/wiː/', '我们（两边的学生）', '主语', [(16, 'p'), (20, 'lv')])
c(p, 16, 'vpast', '/pleɪd/', '玩；做（游戏）', '谓语', [(15, 's'), (17, 'o')], 'play games 做游戏')
c(p, 17, 'np', '/ɡeɪmz/', '游戏', '宾语', [(16, 'p')], 'play games 做游戏')
c(p, 18, 'conj', '/ənd/', '然后；而且', '连词', [(16, 'p'), (20, 'lv')])
c(p, 19, 'adv', '/suːn/', '很快', '时间状语', [(20, 'lv')])
c(p, 20, 'linkpast', '/bɪˈkeɪm/', '成为；变成', '系动词', [(15, 's'), (21, 'pv'), (19, 'ta')], 'become friends 成为朋友', 'become → became → become')
c(p, 21, 'np', '/frendz/', '朋友', '表语', [(15, 's'), (20, 'lv')], 'become friends 成为朋友')
c(p, 22, 'adv', '/ˈleɪtə/', '后来', '时间状语', [(24, 'p')])
c(p, 23, 'indef', '/ˈsʌmwʌn/', '某人；有个人', '主语', [(24, 'p'), (26, 'det')], wb='不定代词：有一个人，没说是谁；后面的 his 指的就是这个人')
c(p, 24, 'vpast', '/tʊk/', '拿', '谓语', [(23, 's'), (25, 'prt'), (27, 'o', 'his accordion', 'o')], 'take out 拿出', 'take → took → taken')
c(p, 25, 'adv', '/aʊt/', '出来', '小品词', [(24, 'p')], 'take out 拿出')
c(p, 26, 'poss', '/hɪz/', '他的（那个人的）', '限定词', [(27, 'o'), (23, 'ref')])
c(p, 27, 'n', '/əˈkɔːdiən/', '手风琴', '宾语', [(24, 'p'), (26, 'det')], wb='拉开、合上中间的风箱发声；在俄罗斯是很常见的民间乐器')
c(p, 28, 'conj', '/ənd/', '然后；而且', '连词', [(24, 'p'), (31, 'p')])
c(p, 29, 'adv', '/suːn/', '很快', '时间状语', [(31, 'p')])
c(p, 30, 'indef', '/ˈevriwʌn/', '每个人；大家', '主语', [(31, 'p')], wb='不定代词：在场的每一个人，一个都不少')
c(p, 31, 'vpast', '/ɡɒt/', '聚（在一起）', '谓语', [(30, 's'), (32, 'ad'), (34, 'pua', 'to sing and dance', 'pua')], 'get together 聚在一起', 'get → got → got')
c(p, 32, 'adv', '/təˈɡeðə/', '一起', '状语', [(31, 'p')], 'get together 聚在一起')
c(p, 33, 'part', '/tə/', '（不定式符号）', '不定式', [(34, 'pua', 'to sing and dance', 'pua')])
c(p, 34, 'vinf', '/sɪŋ/', '唱歌', '目的状语', [(33, 'inf'), (35, 'cj'), (36, 'pua'), (31, 'p')], 'sing and dance 唱歌跳舞', '不定式表示目的：聚在一起，为了唱歌跳舞')
c(p, 35, 'conj', '/ənd/', '和', '连词', [(34, 'pua'), (36, 'pua')], 'sing and dance 唱歌跳舞')
c(p, 36, 'vinf', '/dɑːns/', '跳舞', '目的状语', [(33, 'inf'), (34, 'pua')], 'sing and dance 唱歌跳舞', 'to sing and dance：dance 前面省略了 to')
c(p, 37, 'subj', '/wiː/', '我们', '主语', [(38, 'lv')])
c(p, 38, 'linkpast', '/wɜː/', '是', '系动词', [(37, 's'), (40, 'pv')])
c(p, 39, 'adv', '/səʊ/', '如此；那么', '状语', [(40, 'pv'), (41, 'cj')], 'so + 形容词 + that … 如此……以至于……', 'so … that：前面是原因（太开心了），that 后面是结果（没注意时间）')
c(p, 40, 'adj', '/ˈhæpi/', '开心的', '表语', [(37, 's'), (38, 'lv'), (39, 'ad')], 'so + 形容词 + that … 如此……以至于……')
c(p, 41, 'sub', '/ðət/', '以至于', '连词', [(39, 'ad'), (44, 'avcl', 'that we didn’t notice the time', 'avcl')], 'so + 形容词 + that … 如此……以至于……', 'that 引导结果状语从句')
c(p, 42, 'subj', '/wiː/', '我们', '主语', [(43, 'aux'), (44, 'p')])
c(p, 43, 'didnt', '/ˈdɪdnt/', '没有（did not）', '助动词', [(44, 'p')])
c(p, 44, 'v', '/ˈnəʊtɪs/', '注意到', '谓语', [(42, 's'), (43, 'aux'), (46, 'o', 'the time', 'o')], 'notice the time 注意到时间')
c(p, 45, 'the', '/ðə/', '（特指）', '冠词', [(46, 'o')])
c(p, 46, 'nu', '/taɪm/', '时间', '宾语', [(44, 'p'), (45, 'art')], 'notice the time 注意到时间')
c(p, 47, 'itp', '/ɪt/', '它（这次经历）', '主语', [(48, 'lv'), (52, 'pv', 'such a good experience', 'pv')])
c(p, 48, 'linkpast', '/wɒz/', '是', '系动词', [(47, 's'), (52, 'pv', 'such a good experience', 'pv')])
c(p, 49, 'detd', '/sʌtʃ/', '这么；如此', '限定词', [(52, 'pv')], 'such a / an + 形容词 + 名词 这么……的……', 'such 修饰带形容词的名词短语；so 修饰形容词（比较上一句的 so happy）')
c(p, 50, 'a', '/ə/', '一次', '冠词', [(52, 'pv')])
c(p, 51, 'adj', '/ɡʊd/', '好的', '定语', [(52, 'pv')])
c(p, 52, 'n', '/ɪkˈspɪəriəns/', '经历', '表语', [(47, 's'), (48, 'lv'), (49, 'det'), (51, 'at')], wb='可数名词：一次经历')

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

