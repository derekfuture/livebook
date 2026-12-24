"""u6resolve 的 words.json：把 1b 的四句（A–D）放回课文的四个空里，活页读的是完整的文章。
取词后、合成前跑一次：python3 tools/reading/lessons/u6resolve/fix_words.py
位置照课本的空和语义核对过：
  D 在第 1 段末（New Year’s resolution. 之后）；
  A 在第 2 段 eat more healthily. 之后（People might decide … painting or photography 前面）；
  B 在第 2 段末（confident or organized. 之后）；
  C 在第 4 段 too much for you. 之后（And if you don’t want to forget … 前面）。
放回去的词没有自己在书页上的位置（课本上那里是一道空线），框借用空前一个词的框（只用来定书页上这一段的范围）。"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(D, 'words.json')
W = json.load(open(f))
INS = {'A': 'Some resolutions have to do with learning new things.',
       'B': 'For example, a student may decide to start a new study plan.',
       'C': 'Try to set mini-goals to help you achieve your resolution.',
       'D': 'After all, the start of the year is often a perfect time for making resolutions.'}
AT = [('p1', 'resolution.', 1, 'D'), ('p2', 'healthily.', 1, 'A'), ('p2', 'organized.', 1, 'B'), ('p4', 'you.', 1, 'C')]          # 段、空前一个词、第几次出现、放哪一句
for pk, after, nth, k in AT:
    ws = W[pk]['words']
    if any(x.get('ins') == k for x in ws): continue
    hits = [i for i, x in enumerate(ws) if x['w'] == after]
    i = hits[-1] if pk in ('p1', 'p2') and after in ('resolution.', 'organized.') else hits[nth - 1]
    new = [{'w': t, 'b': list(ws[i]['b']), 'pg': ws[i]['pg'], 'ins': k} for t in INS[k].split()]
    W[pk]['words'] = ws[:i + 1] + new + ws[i + 1:]
json.dump(W, open(f, 'w'), ensure_ascii=False)
for pk in W: print(pk, len(W[pk]['words']), ' '.join(x['w'] for x in W[pk]['words']))
