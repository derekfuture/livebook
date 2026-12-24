"""u3growup 的词卡（wordcards.json，逐词五行）、旧格式词卡（cards.json），末尾 exec mk_ent.py 写 entmap.json、exercise.json。改了重跑：python3 tools/reading/lessons/u3growup/mk_data.py（在仓库根目录）
词卡逐词手写在下面（不是程序拼的）；脚本只负责装进 json、核对显示文字和原文一致。成分标签照 tools/reading/成分标签统一记录.md 的最终标签。
单元语法：although（让步）、until（时间）、so that（目的）引导的状语从句，还有 if（条件）。连词标“连词”，整个从句在 lk 第 4 项标“状语从句”（so that 那句标“目的状语”）。
策略框：Recognizing idioms——习语的意思和字面不同，但组成它的词给了线索。习语的词卡在 wb 里写“习语线索”。
书后词汇表（PDF 第 124 页，印刷 116 页；课文所在的印刷 26–27 页）核对过：黑体、要会用的有 ring、enter、everybody、player、decision、score、proud、coach、bit、repeat（solution 不在课文里）；
不是黑体的：feel blue、in low spirits、dare、let down、be hard on、referee、take back、proud of、as well、a bit、pull together（look on the bright side 在印刷 24 页，也不是黑体）。黑体词在 wb 里注明“词汇表黑体词，要会用”。"""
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
      'wewill': ('pron', 'Pronoun + Auxiliary Verb · 代词 + 助动词（we will 的缩写）'),
      'the': ('det', 'Definite Article · 定冠词'), 'a': ('det', 'Indefinite Article · 不定冠词'), 'poss': ('det', 'Possessive Determiner · 形容词性物主代词'), 'dem': ('det', 'Demonstrative Determiner · 指示限定词'),
      'detd': ('det', 'Determiner · 限定词'), 'num': ('num', 'Numeral · 数词'),
      'conj': ('conj', 'Coordinating Conjunction · 并列连词'), 'but': ('conj', 'Coordinating Conjunction · 并列连词（表转折）'), 'sub': ('conj', 'Subordinating Conjunction · 从属连词'),
      'part': ('part', 'Infinitive Marker · 不定式符号'), 'prt': ('part', 'Particle · 小品词'), 'interj': ('interj', 'Interjection · 感叹词')}
S = {'s': 'subject · 主语', 'p': 'predicate · 谓语', 'o': 'object · 宾语', 'pv': 'predicative · 表语', 'at': 'attribute · 定语', 'ad': 'adverbial · 状语', 'ta': 'time adverbial · 时间状语',
     'rea': 'reason adverbial · 原因状语', 'ma': 'manner adverbial · 方式状语', 'pua': 'purpose adverbial · 目的状语', 'oc': 'object complement · 宾语补足语', 'lv': 'linking verb · 系动词',
     'aux': 'auxiliary verb · 助动词', 'mv': 'modal verb · 情态动词', 'pr': 'preposition · 介词', 'po': 'object of a preposition · 介词宾语', 'cj': 'conjunction · 连词', 'art': 'article · 冠词',
     'det': 'determiner · 限定词', 'inf': 'infinitive · 不定式', 'fs': 'formal subject · 形式主语', 'rs': 'real subject · 真正的主语', 'io': 'indirect object · 间接宾语', 'do': 'direct object · 直接宾语',
     'ocl': 'object clause · 宾语从句', 'avcl': 'adverbial clause · 状语从句', 'prt': 'particle · 小品词', 'ie': 'independent element · 独立成分', 'ap': 'appositive · 同位语',
     'ref': 'referent · 指代对象', 'voc': 'vocative · 呼语', 'exc': 'exclamation · 感叹语', 'ds': 'direct speech · 直接引语'}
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
BOLD = '词汇表黑体词，要会用'
HEAVY = 'with a heavy heart 心情沉重地'
LONG = 'Why the long face? 怎么拉长着脸？（怎么不高兴？）'
BLUE = 'feel blue 感到忧郁；feel blue about sth 为某事难过'
LETD = 'let sb down 让某人失望'
HARD = 'be hard on sb 对某人苛刻；Don’t be too hard on yourself. 别太责怪自己了'
FT = 'free throw 罚球'
TAKEB = 'take … back 收回；撤回（宾语是代词时放在中间：take it back）'
BRIGHT = 'look on the bright side 往好的方面想；抱乐观态度'
PULL = 'pull together 齐心协力；通力合作'
MOTTO = 'One for all, and all for one. 人人为我，我为人人（一人为大家，大家为一人）'
MOTTOWB = '省略句：One (is) for all, and all (are) for one. 一句团队的口号'
WIN = 'You can’t win them all. 不可能场场都赢'

# ── 第 1 段
p = 'p1'
WBR = 'When the bell rang'
c(p, 0, 'sub', '/wen/', '当……的时候', '连词', [(3, 'avcl', WBR, 'avcl'), (5, 'p')], wb='when 引导时间状语从句：铃一响，他就进来了')
c(p, 1, 'the', '/ðə/', '（特指上课的那个铃）', '冠词', [(2, 's')])
c(p, 2, 'n', '/bel/', '铃', '主语', [(1, 'art'), (3, 'p')])
c(p, 3, 'vpast', '/ræŋ/', '（铃）响了', '谓语', [(2, 's'), (0, 'cj')], wb='ring → rang → rung（不规则动词）；' + BOLD)
c(p, 4, 'person', '/mæt/', '马特（人名）', '主语', [(5, 'p')])
c(p, 5, 'vpast', '/ˈentəd/', '进入；走进', '谓语', [(4, 's'), (7, 'o', 'the classroom', 'o'), (11, 'ma', 'with a heavy heart', 'ma')], wb='enter the classroom：enter 后面直接跟地点，不加 into；' + BOLD)
c(p, 6, 'the', '/ðə/', '（特指）', '冠词', [(7, 'o')])
c(p, 7, 'n', '/ˈklɑːsruːm/', '教室', '宾语', [(5, 'p'), (6, 'art')], wb='class（班级）+ room（房间）')
c(p, 8, 'prep', '/wɪð/', '带着（某种心情）', '介词', [(11, 'po', 'a heavy heart', 'po'), (5, 'p')], HEAVY)
c(p, 9, 'a', '/ə/', '一颗', '冠词', [(11, 'po')], HEAVY)
c(p, 10, 'adj', '/ˈhevi/', '沉重的', '定语', [(11, 'po')], HEAVY, '习语线索：heavy（重）+ heart（心）＝心里压着事，沉甸甸的；相反的说法是 a light heart（轻松的心情）')
c(p, 11, 'n', '/hɑːt/', '心；心情', '介词宾语', [(8, 'pr'), (10, 'at'), (9, 'art')], HEAVY, '习语：with a heavy heart 说他心情沉重')
c(p, 12, 'interj', '/heɪ/', '嘿（打招呼）', '感叹语', [(13, 'voc')])
c(p, 13, 'person', '/mæt/', '马特（Tom 在叫他）', '呼语', [(12, 'exc')])
c(p, 14, 'poss', '/hɪz/', '他的（Matt 的）', '限定词', [(16, 's', 'his best friend', 's')])
c(p, 15, 'adjsup', '/best/', '最好的', '定语', [(16, 's')], 'best friend 最好的朋友', 'good → better → best')
c(p, 16, 'n', '/frend/', '朋友', '主语', [(15, 'at'), (17, 'ap'), (18, 'p')])
c(p, 17, 'person', '/tɒm/', '汤姆（人名；就是他最好的朋友）', '同位语', [(16, 's', 'his best friend', 's'), (18, 'p')], wb='his best friend Tom：Tom 和 his best friend 说的是同一个人')
c(p, 18, 'vpast', '/ˈɡriːtɪd/', '跟……打招呼；问候', '谓语', [(17, 's', 'his best friend Tom', 's'), (19, 'o')], wb='greet sb 跟某人打招呼')
c(p, 19, 'obj', '/hɪm/', '他（指 Matt）', '宾语', [(18, 'p'), (13, 'ref')])
c(p, 20, 'subj', '/hiː/', '他（指 Matt）', '主语', [(21, 'cj'), (22, 's'), (23, 'lv')])
c(p, 21, 'conj', '/ənd/', '和', '连词', [(20, 's'), (22, 's')])
c(p, 22, 'person', '/tɒm/', '汤姆', '主语', [(21, 'cj'), (23, 'lv')])
c(p, 23, 'linkpast', '/wɜː/', '是；在（系动词）', '系动词', [(22, 's', 'He and Tom', 's'), (28, 'pv', 'in the school’s basketball team', 'pv')], wb='主语是两个人（He and Tom），所以用 were')
c(p, 24, 'prep', '/ɪn/', '在……里', '介词', [(28, 'po', 'the school’s basketball team', 'po'), (23, 'lv')], 'be in the team 是队里的一员')
c(p, 25, 'the', '/ðə/', '（特指）', '冠词', [(26, 'at')])
c(p, 26, 'nposs', '/skuːlz/', '学校的', '定语', [(25, 'art'), (28, 'po')], wb='名词所有格：school + ’s')
c(p, 27, 'nattr', '/ˈbɑːskɪtbɔːl/', '篮球（作定语）', '定语', [(28, 'po')], 'basketball team 篮球队', 'basket（篮子）+ ball（球）')
c(p, 28, 'n', '/tiːm/', '队', '介词宾语', [(24, 'pr'), (26, 'at'), (27, 'at')], 'basketball team 篮球队')
c(p, 29, 'whadv', '/waɪ/', '为什么', '状语', [(32, 'o', 'the long face', 'o')], LONG, '省略句：相当于 Why do you have a long face?')
c(p, 30, 'the', '/ðə/', '（特指你现在这张脸）', '冠词', [(32, 'o')], LONG)
c(p, 31, 'adj', '/lɒŋ/', '长的；拉长的', '定语', [(32, 'o')], LONG, '习语线索：long（长）+ face（脸）＝嘴角往下、脸拉得长长的，就是不高兴；相反的说法是 be all smiles（笑容满面）')
c(p, 32, 'n', '/feɪs/', '脸', '宾语', [(31, 'at'), (29, 'ad')], LONG, '习语：have a long face 拉长着脸（不高兴）')
c(p, 33, 'auxbe', '/ɑː/', '（助动词，和 feeling 一起构成现在进行时）', '助动词', [(36, 'p'), (34, 's')], wb='Are you … feeling …? 现在进行时的一般疑问句：问他这会儿是不是还难过')
c(p, 34, 'subj', '/juː/', '你（Tom 在问 Matt）', '主语', [(33, 'aux'), (36, 'p')])
c(p, 35, 'adv', '/stɪl/', '仍然；还', '状语', [(36, 'p')], wb='still：比赛过去两天了，他还在难过')
c(p, 36, 'ving', '/ˈfiːlɪŋ/', '感到', '谓语', [(33, 'aux'), (34, 's'), (37, 'pv')], BLUE, 'feel 作系动词，后面跟形容词 blue')
c(p, 37, 'adj', '/bluː/', '忧郁的；难过的', '表语', [(36, 'p'), (41, 'po', 'Saturday night’s game', 'po')], BLUE, '习语线索：blue（蓝色）给人冷、往下沉的感觉；相反的说法是 feel on top of the world（欢天喜地）')
c(p, 38, 'prep', '/əˈbaʊt/', '为了；关于（某事）', '介词', [(41, 'po', 'Saturday night’s game', 'po'), (37, 'pv')], 'feel blue about … 为……难过')
c(p, 39, 'prop', '/ˈsætədeɪ/', '星期六', '定语', [(40, 'at'), (41, 'po')], wb='星期几首字母大写')
c(p, 40, 'nposs', '/naɪts/', '晚上的', '定语', [(39, 'at'), (41, 'po')], wb='Saturday night’s game：周六晚上的比赛（名词所有格也可以表示时间）')
c(p, 41, 'n', '/ɡeɪm/', '比赛', '介词宾语', [(38, 'pr'), (40, 'at')])
c(p, 42, 'person', '/tɒm/', '汤姆', '主语', [(43, 'p')])
c(p, 43, 'vpast', '/ɑːskt/', '问', '谓语', [(42, 's')], wb='引号里的两个问题是他问的原话（直接引语）')
OC = 'Of course'
c(p, 44, 'prep', '/ɒv/', '（of course 当然）', '状语', [(45, 'ad', OC, 'ad'), (47, 'aux')], 'of course 当然')
c(p, 45, 'n', '/kɔːs/', '（of course 当然）', '状语', [(44, 'ad', OC, 'ad'), (47, 'aux')], 'of course 当然')
c(p, 46, 'subj', '/aɪ/', '我（Matt 自己）', '主语', [(47, 'aux')])
c(p, 47, 'auxbe', '/æm/', '（是的，我还在难过）', '助动词', [(46, 's')], wb='答语省略了和问句相同的部分：I am (still feeling blue).')
c(p, 48, 'person', '/mæt/', '马特', '主语', [(49, 'p')])
c(p, 49, 'vpast', '/sed/', '说', '谓语', [(48, 's'), (50, 'ma')], wb='say → said')
c(p, 50, 'adv', '/ˈkwaɪətli/', '小声地；轻声地', '方式状语', [(49, 'p')], wb='quiet（安静的）+ -ly → 副词')
c(p, 51, 'subj', '/hiː/', '他（Matt）', '主语', [(52, 'aux'), (53, 'p')])
c(p, 52, 'didnt', '/ˈdɪdnt/', '没有（构成否定）', '助动词', [(53, 'p'), (51, 's')])
c(p, 53, 'v', '/deə(r)/', '敢', '谓语', [(51, 's'), (52, 'aux'), (55, 'o', 'to look at Tom', 'o')], 'dare to do sth 敢于做某事；didn’t dare to … 不敢……', 'dare 在这里是实义动词，后面跟带 to 的不定式')
c(p, 54, 'part', '/tə/', '（不定式符号）', '不定式', [(55, 'o', 'to look at Tom', 'o'), (53, 'p')])
c(p, 55, 'vinf', '/lʊk/', '看', '宾语', [(54, 'inf'), (56, 'pr'), (57, 'po')], 'look at … 看着……')
c(p, 56, 'prep', '/ət/', '（look at 看着）', '介词', [(57, 'po'), (55, 'o')], 'look at … 看着……')
c(p, 57, 'person', '/tɒm/', '汤姆', '介词宾语', [(56, 'pr')])
c(p, 58, 'sub', '/əz/', '当……时；一边……一边', '连词', [(60, 'avcl', 'as he spoke', 'avcl'), (53, 'p')], wb='as 引导时间状语从句：两件事同时发生（他说话的时候不敢看 Tom）')
c(p, 59, 'subj', '/hiː/', '他（Matt）', '主语', [(60, 'p')])
c(p, 60, 'vpast', '/spəʊk/', '说话', '谓语', [(59, 's'), (58, 'cj')], wb='speak → spoke → spoken')
c(p, 61, 'im', '/aɪm/', '我是', '主语＋系动词', [(63, 'pv')])
c(p, 62, 'adv', '/ˈrɪəli/', '真的；非常', '状语', [(63, 'pv')])
c(p, 63, 'adj', '/ˈsɒri/', '抱歉的；过意不去的', '表语', [(61, 's'), (64, 'pr')], 'be sorry about … 为……感到抱歉')
c(p, 64, 'prep', '/əˈbaʊt/', '为了；关于', '介词', [(65, 'po', 'letting everybody down', 'po'), (63, 'pv')], 'be sorry about … 为……感到抱歉')
c(p, 65, 'ger', '/ˈletɪŋ/', '让（某人失望）', '介词宾语', [(64, 'pr'), (66, 'o'), (67, 'prt')], LETD, '动名词作 about 的宾语；习语线索：let（让）+ down（往下）＝让大家的心情往下沉')
c(p, 66, 'indef', '/ˈevribɒdi/', '每个人；大家', '宾语', [(65, 'po'), (67, 'prt')], 'let everybody down 让大家失望', BOLD + '；作主语时谓语用单数')
c(p, 67, 'prt', '/daʊn/', '（let … down 让……失望）', '小品词', [(65, 'po'), (66, 'o')], LETD)
c(p, 68, 'the', '/ðə/', '（特指）', '冠词', [(70, 's')])
c(p, 69, 'adj', '/ˈʌðə/', '另一个；对方的', '定语', [(70, 's')], 'the other team 对方球队（两队中的另一队）')
c(p, 70, 'n', '/tiːm/', '队', '主语', [(69, 'at'), (71, 'p')])
c(p, 71, 'vpast', '/ɡɒt/', '得到', '谓语', [(70, 's', 'The other team', 's'), (73, 'o', 'those points', 'o')], wb='get → got')
c(p, 72, 'dem', '/ðəʊz/', '那些', '限定词', [(73, 'o')])
c(p, 73, 'np', '/pɔɪnts/', '分；得分', '宾语', [(71, 'p'), (72, 'det')])
BOM = 'because of me'
c(p, 74, 'prep', '/bɪˈkɒz/', '因为（because of 由于）', '介词', [(76, 'rea', BOM, 'rea'), (71, 'p')], 'because of … 因为……（后面跟名词、代词）')
c(p, 75, 'prep', '/əv/', '（because of 由于）', '介词', [(76, 'rea', BOM, 'rea')], 'because of … 因为……（后面跟名词、代词）')
c(p, 76, 'obj', '/miː/', '我（宾格）', '介词宾语', [(74, 'pr'), (75, 'pr')])
c(p, 77, 'dont', '/dəʊnt/', '不要（否定的祈使句）', '助动词', [(78, 'lv')], HARD, '祈使句的否定：Don’t + 动词原形')
c(p, 78, 'link', '/bi/', '是（系动词原形）', '系动词', [(77, 'aux'), (80, 'pv')], HARD)
c(p, 79, 'adv', '/tuː/', '太', '状语', [(80, 'pv')])
c(p, 80, 'adj', '/hɑːd/', '严厉的；苛刻的', '表语', [(78, 'lv'), (79, 'ad'), (81, 'pr')], HARD, '习语线索：hard（硬、严）+ on yourself（对你自己）＝对自己太严，一直怪自己')
c(p, 81, 'prep', '/ɒn/', '对（be hard on）', '介词', [(82, 'po'), (80, 'pv')], HARD)
c(p, 82, 'refl', '/jɔːˈself/', '你自己', '介词宾语', [(81, 'pr')], HARD)
c(p, 83, 'person', '/tɒm/', '汤姆', '主语', [(84, 'p')])
c(p, 84, 'vpast', '/sed/', '说', '谓语', [(83, 's')])
AYP = 'Although you pushed their player'
c(p, 85, 'sub', '/ɔːlˈðəʊ/', '尽管；虽然', '连词', [(89, 'avcl', AYP, 'avcl'), (91, 'lv')], wb='although 引导让步状语从句：推人是真的，只是意外也是真的——后半句才是要说的；although 和 but 不能同时用')
c(p, 86, 'subj', '/juː/', '你（Matt）', '主语', [(87, 'p')])
c(p, 87, 'vpast', '/pʊʃt/', '推', '谓语', [(86, 's'), (89, 'o', 'their player', 'o'), (85, 'cj')])
c(p, 88, 'poss', '/ðeə/', '他们的（对方的）', '限定词', [(89, 'o')])
c(p, 89, 'n', '/ˈpleɪə/', '运动员；球员', '宾语', [(87, 'p'), (88, 'det')], wb='play + -er（做……的人）；' + BOLD)
c(p, 90, 'itp', '/ɪt/', '它（指推人这件事）', '主语', [(91, 'lv'), (94, 'pv', 'just an accident', 'pv')])
c(p, 91, 'linkpast', '/wɒz/', '是', '系动词', [(90, 's'), (94, 'pv', 'just an accident', 'pv')])
c(p, 92, 'adv', '/dʒʌst/', '只是；仅仅', '状语', [(94, 'pv')])
c(p, 93, 'a', '/ən/', '一个', '冠词', [(94, 'pv')], wb='accident 以元音音素开头，用 an')
c(p, 94, 'n', '/ˈæksɪdənt/', '意外', '表语', [(91, 'lv'), (92, 'ad'), (93, 'art')], wb='an accident：不是故意的')
c(p, 95, 'indef', '/ˈevriwʌn/', '每个人；大家', '主语', [(96, 'p')], wb='everyone 作主语时谓语用单数：Everyone knows')
c(p, 96, 'vpres3', '/nəʊz/', '知道', '谓语', [(95, 's'), (97, 'o')])
c(p, 97, 'dempr', '/ðæt/', '那（指推人只是意外这件事）', '宾语', [(96, 'p')])

# ── 第 2 段
p = 'p2'
c(p, 0, 'person', '/tɒm/', '汤姆', '主语', [(1, 'lv')])
c(p, 1, 'linkpast', '/wɒz/', '是', '系动词', [(0, 's'), (4, 'pv', 'a good friend', 'pv')])
c(p, 2, 'a', '/ə/', '一个', '冠词', [(4, 'pv')])
c(p, 3, 'adj', '/ɡʊd/', '好的', '定语', [(4, 'pv')])
c(p, 4, 'n', '/frend/', '朋友', '表语', [(1, 'lv'), (3, 'at')])
c(p, 5, 'but', '/bʌt/', '但是', '连词', [(7, 'p')], wb='转折：Tom 这么看，可是裁判不这么看')
c(p, 6, 'person', '/mæt/', '马特', '主语', [(7, 'p')])
TRD = 'the referee didn’t share Tom’s opinion'
c(p, 7, 'vpast', '/njuː/', '知道', '谓语', [(6, 's'), (11, 'ocl', TRD, 'ocl')], wb='know → knew → known；knew 后面是宾语从句（省略了 that）')
c(p, 8, 'the', '/ðə/', '（特指那场比赛的）', '冠词', [(9, 's')])
c(p, 9, 'n', '/ˌrefəˈriː/', '裁判', '主语', [(8, 'art'), (11, 'p')], wb='篮球、足球比赛里执法的人')
c(p, 10, 'didnt', '/ˈdɪdnt/', '没有（构成否定）', '助动词', [(11, 'p')])
c(p, 11, 'v', '/ʃeə/', '有同样的（看法）', '谓语', [(9, 's'), (10, 'aux'), (13, 'o', 'Tom’s opinion', 'o')], 'share sb’s opinion 和某人看法一样')
c(p, 12, 'nposs', '/tɒmz/', '汤姆的', '定语', [(13, 'o')])
c(p, 13, 'n', '/əˈpɪnjən/', '看法；意见', '宾语', [(11, 'p'), (12, 'at')], wb='Tom 的看法：推人只是意外')
WRS = 'When the referee saw Matt push another player'
c(p, 14, 'sub', '/wen/', '当……的时候', '连词', [(19, 'avcl', WRS, 'avcl'), (23, 'p')], wb='when 引导时间状语从句：裁判一看到他推人，就判了罚球')
c(p, 15, 'the', '/ðə/', '（特指）', '冠词', [(16, 's')])
c(p, 16, 'n', '/ˌrefəˈriː/', '裁判', '主语', [(15, 'art'), (17, 'p')])
c(p, 17, 'vpast', '/sɔː/', '看见', '谓语', [(16, 's'), (18, 'o'), (19, 'oc')], 'see sb do sth 看见某人做了某事（看到整个过程）', 'see → saw → seen')
c(p, 18, 'person', '/mæt/', '马特', '宾语', [(17, 'p'), (19, 'oc')])
c(p, 19, 'vbare', '/pʊʃ/', '推', '宾语补足语', [(18, 'o'), (21, 'o', 'another player', 'o')], 'see sb do sth 看见某人做某事', 'see 后面的宾语补足语用不带 to 的动词原形：saw Matt push')
c(p, 20, 'detd', '/əˈnʌðə/', '另一个（别的队的一个）', '限定词', [(21, 'o')], wb='another = an + other，后面跟单数名词')
c(p, 21, 'n', '/ˈpleɪə/', '运动员；球员', '宾语', [(19, 'oc'), (20, 'det')], wb=BOLD)
c(p, 22, 'subj', '/hiː/', '他（裁判）', '主语', [(23, 'p'), (16, 'ref')])
TFT = 'two free throws'
c(p, 23, 'vpast', '/ɡeɪv/', '给', '谓语', [(22, 's'), (26, 'io', 'the other team', 'io'), (29, 'do', TFT, 'do')], 'give sb sth 给某人某物', 'give → gave → given；双宾语：给谁（the other team）、给什么（two free throws）')
c(p, 24, 'the', '/ðə/', '（特指）', '冠词', [(26, 'io')])
c(p, 25, 'adj', '/ˈʌðə/', '另一个；对方的', '定语', [(26, 'io')], 'the other team 对方球队')
c(p, 26, 'n', '/tiːm/', '队', '间接宾语', [(23, 'p'), (25, 'at')])
c(p, 27, 'num', '/tuː/', '两（个）', '定语', [(29, 'do')])
c(p, 28, 'adj', '/friː/', '自由的；不受阻拦的', '定语', [(29, 'do')], FT)
c(p, 29, 'np', '/θrəʊz/', '（一次）罚球投篮', '直接宾语', [(23, 'p'), (27, 'at'), (28, 'at')], FT, '投篮时被对方犯规，罚球线上罚两次：没有人防守，投进一个得一分')
ASA = 'as shocked as'
c(p, 30, 'person', '/mæt/', '马特', '主语', [(31, 'lv')])
c(p, 31, 'linkpast', '/wɒz/', '是', '系动词', [(30, 's'), (33, 'pv')])
c(p, 32, 'adv', '/əz/', '一样（as … as 和……一样）', '状语', [(33, 'pv'), (34, 'cj')], 'as + 形容词 + as … 和……一样……')
c(p, 33, 'adj', '/ʃɒkt/', '震惊的；吃惊的', '表语', [(31, 'lv'), (32, 'ad'), (34, 'cj')], 'as shocked as anyone else 和别人一样吃惊', '他自己也吓了一跳：说明不是故意的')
c(p, 34, 'conj', '/əz/', '和……一样（引出比较的对象）', '连词', [(32, 'ad', ASA, 'ad'), (35, 's')], 'as + 形容词 + as … 和……一样……')
c(p, 35, 'indef', '/ˈeniwʌn/', '任何人', '主语', [(34, 'cj'), (36, 'at')], 'anyone else 其他任何人', '后面省略了 was：as anyone else (was)')
c(p, 36, 'adv', '/els/', '别的；其他的', '定语', [(35, 's')], 'anyone else 其他任何人', 'else 放在 anyone、everyone、something 这类词后面')
WAH = 'when the accident happened'
c(p, 37, 'sub', '/wen/', '当……的时候', '连词', [(40, 'avcl', WAH, 'avcl'), (31, 'lv')])
c(p, 38, 'the', '/ðə/', '（特指推人那一下）', '冠词', [(39, 's')])
c(p, 39, 'n', '/ˈæksɪdənt/', '意外', '主语', [(38, 'art'), (40, 'p')])
c(p, 40, 'vpast', '/ˈhæpənd/', '发生', '谓语', [(39, 's')])
c(p, 41, 'but', '/bʌt/', '但是', '连词', [(43, 'lv')])
c(p, 42, 'itp', '/ɪt/', '（指时间、情况）', '主语', [(43, 'lv'), (45, 'pv')], wb='it was too late：it 指当时的情况，“已经太晚了”')
c(p, 43, 'linkpast', '/wɒz/', '是', '系动词', [(42, 's'), (45, 'pv')])
c(p, 44, 'adv', '/tuː/', '太', '状语', [(45, 'pv')])
c(p, 45, 'adj', '/leɪt/', '晚的；迟的', '表语', [(43, 'lv'), (44, 'ad')])
c(p, 46, 'subj', '/hiː/', '他（Matt）', '主语', [(47, 'mv'), (48, 'p')])
c(p, 47, 'couldnt', '/ˈkʊdnt/', '不能', '情态动词', [(48, 'p')], wb='could 是 can 的过去式')
c(p, 48, 'v', '/teɪk/', '拿（take back 收回）', '谓语', [(46, 's'), (47, 'mv'), (49, 'o'), (50, 'prt')], TAKEB, '习语线索：take（拿）+ back（回来）＝把做过的事、说过的话收回来')
c(p, 49, 'itp', '/ɪt/', '它（指推人那一下）', '宾语', [(48, 'p'), (50, 'prt')], TAKEB)
c(p, 50, 'prt', '/bæk/', '回来（take back 收回）', '小品词', [(48, 'p'), (49, 'o')], TAKEB)
WHR = 'we have to respect his decision'
c(p, 51, 'subj', '/aɪ/', '我（Matt）', '主语', [(52, 'p')])
c(p, 52, 'vpres', '/ɡes/', '猜；想', '谓语', [(51, 's'), (56, 'ocl', WHR, 'ocl')], 'I guess … 我想……', '后面是宾语从句（省略了 that）；I guess 让语气不那么肯定')
c(p, 53, 'subj', '/wiː/', '我们（全队）', '主语', [(54, 'mv', 'have to', 'mv'), (56, 'p')])
c(p, 54, 'have', '/hæv/', '必须；不得不', '情态动词', [(53, 's'), (54, 'mv', 'have to', 'mv'), (56, 'p')], 'have to + 动词原形 不得不做')
c(p, 55, 'to_', '/tə/', '（have to 不得不）', '情态动词', [(54, 'mv', 'have to', 'mv'), (56, 'p')], 'have to + 动词原形 不得不做')
c(p, 56, 'v', '/rɪˈspekt/', '尊重', '谓语', [(53, 's'), (54, 'mv', 'have to', 'mv'), (58, 'o', 'his decision', 'o')], 'respect sb’s decision 尊重某人的决定')
c(p, 57, 'poss', '/hɪz/', '他的（裁判的）', '限定词', [(58, 'o')])
c(p, 58, 'n', '/dɪˈsɪʒn/', '决定；（裁判的）判罚', '宾语', [(56, 'p'), (57, 'det')], wb='decide（决定）→ decision（名词）；' + BOLD)
c(p, 59, 'person', '/mæt/', '马特', '主语', [(60, 'p')])
c(p, 60, 'vpast', '/sed/', '说', '谓语', [(59, 's'), (63, 'ta', 'after a while', 'ta')])
c(p, 61, 'prep', '/ˈɑːftə/', '在……之后', '介词', [(63, 'po', 'a while', 'po'), (60, 'p')], 'after a while 过了一会儿')
c(p, 62, 'a', '/ə/', '一（段）', '冠词', [(63, 'po')], 'after a while 过了一会儿')
c(p, 63, 'n', '/waɪl/', '一段时间', '介词宾语', [(61, 'pr'), (62, 'art')], 'after a while 过了一会儿')
c(p, 64, 'but', '/bʌt/', '但是', '连词', [(66, 'p')])
c(p, 65, 'subj', '/wiː/', '我们（全队）', '主语', [(66, 'p')])
c(p, 66, 'vpast', '/hæd/', '有', '谓语', [(65, 's'), (69, 'o', 'a good chance', 'o'), (72, 'cj')])
c(p, 67, 'a', '/ə/', '一个', '冠词', [(69, 'o')])
c(p, 68, 'adj', '/ɡʊd/', '好的', '定语', [(69, 'o')])
c(p, 69, 'n', '/tʃɑːns/', '机会', '宾语', [(66, 'p'), (68, 'at'), (71, 'at', 'to win', 'at')], 'have a good chance to do sth 很有希望做成某事')
c(p, 70, 'part', '/tə/', '（不定式符号）', '不定式', [(71, 'at', 'to win', 'at')])
c(p, 71, 'vinf', '/wɪn/', '赢', '定语', [(70, 'inf'), (69, 'o')], wb='to win 修饰 chance：赢的机会')
UIM = 'until I made that mistake'
c(p, 72, 'sub', '/ənˈtɪl/', '直到……为止', '连词', [(76, 'avcl', UIM, 'avcl'), (66, 'p')], wb='until 引导时间状语从句：在那之前一直有机会，到他犯错那一刻为止')
c(p, 73, 'subj', '/aɪ/', '我（Matt）', '主语', [(74, 'p')])
c(p, 74, 'vpast', '/meɪd/', '犯（错误）', '谓语', [(73, 's'), (76, 'o', 'that mistake', 'o')], 'make a mistake 犯错误', 'make → made')
c(p, 75, 'dem', '/ðæt/', '那个', '限定词', [(76, 'o')])
c(p, 76, 'n', '/mɪˈsteɪk/', '错误', '宾语', [(74, 'p'), (75, 'det')], 'make a mistake 犯错误')
c(p, 77, 'whadv', '/waɪ/', '为什么', '状语', [(78, 'lv')])
c(p, 78, 'wasnt', '/ˈwɒznt/', '不是', '系动词', [(79, 's'), (81, 'pv', 'more careful', 'pv')], wb='Why wasn’t I …? 我为什么没有……？（他在怪自己）')
c(p, 79, 'subj', '/aɪ/', '我（Matt）', '主语', [(78, 'lv')])
c(p, 80, 'adv', '/mɔː/', '更', '状语', [(81, 'pv')], wb='more careful：careful 的比较级（多音节形容词前面加 more）')
c(p, 81, 'adj', '/ˈkeəfl/', '小心的；仔细的', '表语', [(78, 'lv'), (80, 'ad')], wb='care（小心）+ -ful → 形容词')

# ── 第 3 段
p = 'p3'
c(p, 0, 'vimp', '/ˈlɪsn/', '听（我说）', '谓语', [(1, 'voc')], wb='祈使句，用动词原形开头')
c(p, 1, 'person', '/mæt/', '马特（Tom 在叫他）', '呼语', [(0, 'p')])
c(p, 2, 'vpast', '/sed/', '说', '谓语', [(3, 's')], wb='said Tom：说话的人放到 said 后面，和 Tom said 一个意思')
c(p, 3, 'person', '/tɒm/', '汤姆', '主语', [(2, 'p')])
TLB = 'to look on the bright side'
c(p, 4, 'vimp', '/traɪ/', '试着；尽力', '谓语', [(6, 'o', TLB, 'o')], 'try to do sth 尽力做某事', '祈使句，用动词原形开头')
c(p, 5, 'part', '/tə/', '（不定式符号）', '不定式', [(6, 'o', TLB, 'o'), (4, 'p')])
c(p, 6, 'vinf', '/lʊk/', '看', '宾语', [(5, 'inf'), (7, 'pr'), (10, 'po', 'the bright side', 'po')], BRIGHT, '习语线索：bright（明亮的）+ side（一面）＝转过来看亮的那一面，就是往好处想')
c(p, 7, 'prep', '/ɒn/', '在……上', '介词', [(10, 'po', 'the bright side', 'po'), (6, 'o')], BRIGHT)
c(p, 8, 'the', '/ðə/', '（特指）', '冠词', [(10, 'po')], BRIGHT)
c(p, 9, 'adj', '/braɪt/', '明亮的；光明的', '定语', [(10, 'po')], BRIGHT)
c(p, 10, 'n', '/saɪd/', '一面；一边', '介词宾语', [(7, 'pr'), (9, 'at')], BRIGHT)
c(p, 11, 'the', '/ðə/', '（特指）', '冠词', [(13, 's')])
c(p, 12, 'adj', '/ˈʌðə/', '另一个；对方的', '定语', [(13, 's')], 'the other team 对方球队')
c(p, 13, 'n', '/tiːm/', '队', '主语', [(12, 'at'), (14, 'lv')])
c(p, 14, 'linkpres', '/ɪz/', '是', '系动词', [(13, 's', 'The other team', 's'), (16, 'pv', 'the best', 'pv')])
c(p, 15, 'the', '/ðə/', '（最高级前用 the）', '冠词', [(16, 'pv')])
c(p, 16, 'adjsup', '/best/', '最好的', '表语', [(14, 'lv'), (19, 'ad', 'in our area', 'ad')], wb='good → better → best；最高级常用 in … 说出范围：in our area')
c(p, 17, 'prep', '/ɪn/', '在……里', '介词', [(19, 'po', 'our area', 'po'), (16, 'pv')])
c(p, 18, 'poss', '/ˈaʊə/', '我们的', '限定词', [(19, 'po')])
c(p, 19, 'n', '/ˈeəriə/', '地区', '介词宾语', [(17, 'pr'), (18, 'det')])
c(p, 20, 'but', '/bʌt/', '但是', '连词', [(23, 'lv')], wb='转折：对手是最强的，比分却很接近——后半句是让人骄傲的地方')
c(p, 21, 'poss', '/ˈaʊə/', '我们的', '限定词', [(22, 's')])
c(p, 22, 'np', '/skɔːz/', '比分；得分', '主语', [(21, 'det'), (23, 'lv')], wb=BOLD + '；score 也可以作动词：得分')
c(p, 23, 'linkpast', '/wɜː/', '是', '系动词', [(22, 's', 'our scores', 's'), (25, 'pv')])
c(p, 24, 'adv', '/ˈrɪəli/', '真的；非常', '状语', [(25, 'pv')])
c(p, 25, 'adj', '/kləʊs/', '接近的；（比分）咬得紧的', '表语', [(23, 'lv'), (24, 'ad')], wb='形容词读 /kləʊs/；动词“关上”读 /kləʊz/')
c(p, 26, 'im', '/aɪm/', '我是', '主语＋系动词', [(27, 'pv')])
c(p, 27, 'adj', '/praʊd/', '骄傲的；自豪的', '表语', [(26, 's'), (28, 'pr')], 'be proud of … 为……感到骄傲', BOLD)
c(p, 28, 'prep', '/əv/', '（be proud of 为……骄傲）', '介词', [(29, 'po'), (27, 'pv')], 'be proud of … 为……感到骄傲')
c(p, 29, 'obj', '/əs/', '我们（全队）', '介词宾语', [(28, 'pr')])
c(p, 30, 'conj', '/ənd/', '而且', '连词', [(26, 's'), (31, 's')])
c(p, 31, 'subj', '/aɪ/', '我（Tom）', '主语', [(32, 'p')])
c(p, 32, 'vpres', '/nəʊ/', '知道', '谓语', [(31, 's')], wb='know 后面是宾语从句（省略了 that）：our coach and everyone else in our school are (proud of us) as well')
c(p, 33, 'poss', '/ˈaʊə/', '我们的', '限定词', [(34, 's')])
c(p, 34, 'n', '/kəʊtʃ/', '教练', '主语', [(33, 'det'), (35, 'cj'), (41, 'lv')], wb=BOLD)
c(p, 35, 'conj', '/ənd/', '和', '连词', [(34, 's'), (36, 's')])
c(p, 36, 'indef', '/ˈevriwʌn/', '每个人', '主语', [(37, 'at'), (40, 'at', 'in our school', 'at'), (41, 'lv')], 'everyone else 其他所有人')
c(p, 37, 'adv', '/els/', '别的；其他的', '定语', [(36, 's')], 'everyone else 其他所有人')
c(p, 38, 'prep', '/ɪn/', '在……里', '介词', [(40, 'po', 'our school', 'po'), (36, 's')])
c(p, 39, 'poss', '/ˈaʊə/', '我们的', '限定词', [(40, 'po')])
c(p, 40, 'n', '/skuːl/', '学校', '介词宾语', [(38, 'pr'), (39, 'det')])
c(p, 41, 'linkpres', '/ɑː/', '是', '系动词', [(34, 's'), (36, 's'), (43, 'ad', 'as well', 'ad')], wb='后面省略了和前面相同的 proud of us；主语是 our coach and everyone else，所以用 are')
c(p, 42, 'adv', '/əz/', '（as well 也）', '状语', [(43, 'ad', 'as well', 'ad'), (41, 'lv')], 'as well 也（放在句末）')
c(p, 43, 'adv', '/wel/', '（as well 也）', '状语', [(42, 'ad', 'as well', 'ad'), (41, 'lv')], 'as well 也（放在句末）')
c(p, 44, 'person', '/mæt/', '马特', '主语', [(45, 'lv')])
c(p, 45, 'linkpast', '/felt/', '感觉', '系动词', [(44, 's'), (48, 'pv')], wb='feel → felt；这里 feel 是系动词，后面跟形容词')
c(p, 46, 'a', '/ə/', '（a bit 有点儿）', '状语', [(47, 'ad', 'a bit', 'ad'), (48, 'pv')], 'a bit 有点儿；稍微')
c(p, 47, 'n', '/bɪt/', '（a bit 有点儿）', '状语', [(46, 'ad', 'a bit', 'ad'), (48, 'pv')], 'a bit 有点儿；稍微', BOLD + '；a bit + 比较级：a bit better 好一点儿')
c(p, 48, 'adjcmp', '/ˈbetə/', '好一些的', '表语', [(45, 'lv'), (47, 'ad', 'a bit', 'ad')], wb='good → better → best')
c(p, 49, 'interj', '/θæŋks/', '谢谢', '感叹语', [(50, 'voc')])
c(p, 50, 'person', '/tɒm/', '汤姆（Matt 在叫他）', '呼语', [(49, 'exc')])
c(p, 51, 'subj', '/aɪ/', '我（Matt）', '主语', [(52, 'p')])
c(p, 52, 'vpres', '/ɡes/', '猜；想', '谓语', [(51, 's')], 'I guess … 我想……', '后面是宾语从句（省略了 that）')
c(p, 53, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(57, 'rs', 'to lose', 'rs'), (55, 'pv')], 'It’s hard to do sth 做某事很难', 'it 是形式主语，真正的主语是后面的 to lose')
c(p, 54, 'adv', '/dʒʌst/', '就是；真是', '状语', [(55, 'pv')])
c(p, 55, 'adj', '/hɑːd/', '难的', '表语', [(53, 'fs'), (54, 'ad')], 'It’s hard to do sth 做某事很难')
c(p, 56, 'part', '/tə/', '（不定式符号）', '不定式', [(57, 'rs', 'to lose', 'rs')])
c(p, 57, 'vinf', '/luːz/', '输', '真正的主语', [(56, 'inf'), (53, 'fs')], wb='lose → lost；反义词 win')

# ── 第 4 段
p = 'p4'
c(p, 0, 'interj', '/heɪ/', '嘿', '感叹语', [])
c(p, 1, 'subj', '/juː/', '你；（泛指）谁都', '主语', [(2, 'mv'), (3, 'p')], WIN, '这里的 you 泛指任何人')
c(p, 2, 'cant', '/kɑːnt/', '不能', '情态动词', [(3, 'p')], WIN)
c(p, 3, 'v', '/wɪn/', '赢', '谓语', [(1, 's'), (2, 'mv'), (5, 'o', 'them all', 'o')], WIN, '习语线索：win（赢）+ them all（它们全部）＝不可能每一场都赢，谁都会输')
c(p, 4, 'obj', '/ðəm/', '它们（所有的比赛）', '宾语', [(3, 'p'), (5, 'ap')], WIN)
c(p, 5, 'indef', '/ɔːl/', '全部', '同位语', [(4, 'o')], WIN, 'them all：all 说明 them 的全部')
c(p, 6, 'vpast', '/sed/', '说', '谓语', [(7, 's')], wb='said Tom = Tom said')
c(p, 7, 'person', '/tɒm/', '汤姆', '主语', [(6, 'p')])
TLM = 'to learn from your mistakes'
c(p, 8, 'fsbe', '/ɪts/', '（它）是', '形式主语＋系动词', [(12, 'rs', TLM, 'rs'), (10, 'pv', 'more important', 'pv')], wb='it 是形式主语，真正的主语是后面的 to learn from your mistakes')
c(p, 9, 'adv', '/mɔː/', '更', '状语', [(10, 'pv')], wb='more important：important 的比较级')
c(p, 10, 'adj', '/ɪmˈpɔːtnt/', '重要的', '表语', [(8, 'fs'), (9, 'ad')])
c(p, 11, 'part', '/tə/', '（不定式符号）', '不定式', [(12, 'rs', TLM, 'rs')])
c(p, 12, 'vinf', '/lɜːn/', '学；吸取（教训）', '真正的主语', [(11, 'inf'), (13, 'pr'), (15, 'po', 'your mistakes', 'po'), (8, 'fs')], 'learn from one’s mistakes 从错误中吸取教训')
c(p, 13, 'prep', '/frəm/', '从', '介词', [(15, 'po', 'your mistakes', 'po'), (12, 'rs')], 'learn from one’s mistakes 从错误中吸取教训')
c(p, 14, 'poss', '/jɔː/', '你的', '限定词', [(15, 'po')])
c(p, 15, 'np', '/mɪˈsteɪks/', '错误', '介词宾语', [(13, 'pr'), (14, 'det')])
STY = 'so that you don’t repeat them in future'
c(p, 16, 'sub', '/səʊ/', '以便；为了（so that）', '连词', [(17, 'cj', 'so that', 'cj'), (20, 'pua', STY, 'pua')], 'so that … 以便；为的是', 'so that 引导目的状语从句：学到教训，是为了将来不再犯')
c(p, 17, 'sub', '/ðət/', '（so that 以便）', '连词', [(16, 'cj', 'so that', 'cj'), (20, 'pua', STY, 'pua')], 'so that … 以便；为的是')
c(p, 18, 'subj', '/juː/', '你', '主语', [(19, 'aux'), (20, 'p')])
c(p, 19, 'dont', '/dəʊnt/', '不（构成否定）', '助动词', [(20, 'p')])
c(p, 20, 'v', '/rɪˈpiːt/', '重复；再犯', '谓语', [(18, 's'), (19, 'aux'), (21, 'o'), (23, 'ta', 'in future', 'ta')], wb=BOLD)
c(p, 21, 'obj', '/ðəm/', '它们（那些错误）', '宾语', [(20, 'p'), (15, 'ref')])
c(p, 22, 'prep', '/ɪn/', '在（in future 今后）', '介词', [(23, 'ta', 'in future', 'ta')], 'in future 今后；将来')
c(p, 23, 'nu', '/ˈfjuːtʃə/', '将来', '介词宾语', [(22, 'pr')], 'in future 今后；将来')
c(p, 24, 'wewill', '/wiːl/', '我们会', '主语＋情态动词', [(25, 'p')], wb='will 表示将来')
c(p, 25, 'v', '/kiːp/', '继续；一直（做）', '谓语', [(24, 's'), (26, 'o')], 'keep doing sth 一直做某事')
c(p, 26, 'ger', '/ˈwɜːkɪŋ/', '努力；干', '宾语', [(25, 'p'), (27, 'ad')], 'keep working 继续努力', 'keep 后面接动词 -ing 形式')
c(p, 27, 'adv', '/təˈɡeðə/', '一起', '状语', [(26, 'o')])
c(p, 28, 'prep', '/əz/', '作为', '介词', [(30, 'po', 'a team', 'po'), (26, 'o')], 'as a team 作为一个团队')
c(p, 29, 'a', '/ə/', '一个', '冠词', [(30, 'po')])
c(p, 30, 'n', '/tiːm/', '团队；队', '介词宾语', [(28, 'pr'), (29, 'art')])
c(p, 31, 'indef', '/wʌn/', '一个人（每个人）', '主语', [(32, 'pr'), (33, 'po')], MOTTO, MOTTOWB)
c(p, 32, 'prep', '/fɔː/', '为了', '介词', [(33, 'po'), (31, 's')], MOTTO)
c(p, 33, 'indef', '/ɔːl/', '大家', '介词宾语', [(32, 'pr')], MOTTO)
c(p, 34, 'conj', '/ənd/', '和；而且', '连词', [(31, 's'), (35, 's')], MOTTO)
c(p, 35, 'indef', '/ɔːl/', '大家', '主语', [(36, 'pr'), (37, 'po')], MOTTO, MOTTOWB)
c(p, 36, 'prep', '/fɔː/', '为了', '介词', [(37, 'po'), (35, 's')], MOTTO)
c(p, 37, 'indef', '/wʌn/', '一个人（每个人）', '介词宾语', [(36, 'pr')], MOTTO)
c(p, 38, 'adj', '/raɪt/', '对吧？（加在句末问对方）', '独立成分', [], wb='句末加 right? 让对方表示同意')
c(p, 39, 'youare', '/jɔː/', '你是', '主语＋系动词', [(40, 'pv')])
c(p, 40, 'adj', '/raɪt/', '对的；正确的', '表语', [(39, 's')])
IWP = 'If we pull together'
c(p, 41, 'sub', '/ɪf/', '如果', '连词', [(44, 'avcl', IWP, 'avcl'), (46, 'mv')], wb='if 引导条件状语从句：从句用一般现在时（pull），主句说那样就会怎样（should win）')
c(p, 42, 'subj', '/wiː/', '我们（全队）', '主语', [(43, 'p')])
c(p, 43, 'v', '/pʊl/', '拉（pull together 齐心协力）', '谓语', [(42, 's'), (44, 'ad')], PULL, '习语线索：pull（拉）+ together（一起）＝大家往一个方向用力')
c(p, 44, 'adv', '/təˈɡeðə/', '一起', '状语', [(43, 'p')], PULL)
c(p, 45, 'subj', '/wiː/', '我们', '主语', [(46, 'mv'), (47, 'p')])
c(p, 46, 'modal', '/ʃʊd/', '应该（会）', '情态动词', [(47, 'p')], wb='should 在这里表示推测：照理应该会……')
c(p, 47, 'v', '/wɪn/', '赢', '谓语', [(45, 's'), (46, 'mv'), (49, 'ta', 'next time', 'ta')])
c(p, 48, 'adj', '/nekst/', '下一个；下次的', '定语', [(49, 'ta')], 'next time 下一次')
c(p, 49, 'n', '/taɪm/', '次；回', '时间状语', [(47, 'p'), (48, 'at')], 'next time 下一次')
c(p, 50, 'person', '/mæt/', '马特', '主语', [(51, 'p')])
c(p, 51, 'vpast', '/smaɪld/', '微笑', '谓语', [(50, 's')], wb='“…,” Matt smiled.：他一边说一边笑')
c(p, 52, 'subj', '/hiː/', '他（Matt）', '主语', [(53, 'lv')])
c(p, 53, 'linkpast', '/wɒz/', '是', '系动词', [(52, 's'), (54, 'pv')])
TLF = 'to have a friend like Tom'
c(p, 54, 'adj', '/ˈlʌki/', '幸运的', '表语', [(53, 'lv'), (56, 'ad', TLF, 'ad')], 'be lucky to do sth 做某事很幸运')
c(p, 55, 'part', '/tə/', '（不定式符号）', '不定式', [(56, 'ad', TLF, 'ad')])
c(p, 56, 'vinf', '/hæv/', '有', '状语', [(55, 'inf'), (58, 'o', 'a friend', 'o'), (54, 'pv')], wb='to have …：说明他为什么幸运')
c(p, 57, 'a', '/ə/', '一个', '冠词', [(58, 'o')])
c(p, 58, 'n', '/frend/', '朋友', '宾语', [(56, 'ad'), (57, 'art'), (60, 'at', 'like Tom', 'at')])
c(p, 59, 'prep', '/laɪk/', '像', '介词', [(60, 'po'), (58, 'o')], 'a friend like Tom 像 Tom 这样的朋友')
c(p, 60, 'person', '/tɒm/', '汤姆', '介词宾语', [(59, 'pr')])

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
