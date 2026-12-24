"""u5clubs 的 words.json 两步修正（只动这一课）。
1. 取词后、合成前：python3 fix_words.py words.json
   - “baozi …”并成一个词位（省略号不单独成词，不能点）；读法 [baozi](/…/)…（省略号留着停顿）
   - 三个邮箱地址：照真人念法（at、dot）单独给读法；书页上的框挪到页外（书页上点不到，地址不出词卡、不能点）
2. 对齐后：python3 fix_words.py words.json --times
   - 地址那一串 Whisper 只认出了 .com：地址的起点改成前面 at 读完的时刻；Ma Xiaohui 两个词的起止照 Whisper 听到的 maxiaowei 改
"""
import json, sys
f = sys.argv[1]
W = json.load(open(f))
if '--times' in sys.argv:
    for k in W:
        ws = W[k]['words']
        for i, x in enumerate(ws):
            if '@' in x['w']: x['s'] = ws[i - 1]['e']
    p = W['p1']['words']; i = [x['w'] for x in p].index('Ma')
    p[i]['s'], p[i]['e'] = round(p[i - 1]['e'] + 0.02, 3), round(p[i - 1]['e'] + 0.35, 3); p[i + 1]['s'] = p[i]['e']
else:
    p = W['p1']['words']; ws = [x['w'] for x in p]
    if '…' in ws:
        i = ws.index('baozi'); assert p[i + 1]['w'] == '…'
        a, b = p[i]['b'], p[i + 1]['b']
        p[i]['w'] = 'baozi …'; p[i]['b'] = [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]; p[i]['say'] = '[baozi](/bˈWʣə/)…'
        del p[i + 1]
    SAY = {'maxh.food@happymail.com': '[m a x h](/ˈɛm ˈA ˈɛks ˈAʧ/) dot food at happymail dot com',
           'billwhite@happymail.com': 'bill white at happymail dot com',
           'jenny66@happymail.com': 'jenny six six at happymail dot com'}
    for k in W:
        for x in W[k]['words']:
            if '@' in x['w']: x['say'] = SAY[x['w']]; x['b'] = [-40, -40, -39, -39]
json.dump(W, open(f, 'w'), ensure_ascii=False)
for k in W: print(k, ' '.join(f"{x['w']}[{x['s']:.2f}-{x['e']:.2f}]" for x in W[k]['words'] if '@' in x['w'] or x['w'] in ('Ma', 'Xiaohui')))
