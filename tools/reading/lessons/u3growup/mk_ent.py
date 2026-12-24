# entmap.json 和 exercise.json（由 mk_data.py 末尾 exec 进来，用它的 D、P、W、WC、cl、json、os）
# entmap：每个词 → 画面里的东西（ent，名字见 scenes.js 的 LESSON_ENTS）、停在哪个词读完以后（focus）、再演一遍从哪开始（play）、参照物（ground）
E = {}
def e(pk, idx, ent, focus, **kw):
    for i in (idx if isinstance(idx, (list, range)) else [idx]):
        E.setdefault(pk, {'words': {}})['words'][str(i)] = {'ent': ent, 'focus': focus, 'scene': '', **kw}
R = lambda a, b: list(range(a, b + 1))
NP = dict(play=False)
# ── 第 1 段：教室
p = 'p1'
e(p, 0, '', 3, **NP); e(p, [1, 2], 'bell', 3); e(p, 3, 'bell', 3, play=2)
e(p, 4, 'matt', 5); e(p, 5, 'matt', 7, play=4); e(p, [6, 7], 'classroom', 7); e(p, 8, 'matt', 11, **NP); e(p, 9, '', 11, **NP); e(p, [10, 11], 'matt', 11)
e(p, 12, 'tom', 13, **NP); e(p, 13, 'matt', 13); e(p, R(14, 17), 'tom', 18); e(p, 18, 'tom', 19, play=12); e(p, 19, 'matt', 19)
e(p, 20, 'matt', 28); e(p, 21, '', 28, **NP); e(p, 22, 'tom', 28); e(p, 23, '', 28, **NP); e(p, 24, 'team', 28, **NP); e(p, 25, '', 28, **NP); e(p, [26, 27, 28], 'team', 28)
e(p, 29, '', 32, **NP); e(p, 30, '', 32, **NP); e(p, [31, 32], 'matt', 32)
e(p, 33, '', 37, **NP); e(p, 34, 'matt', 37); e(p, 35, '', 37, **NP); e(p, 36, 'matt', 37, **NP); e(p, 37, 'matt', 37)
e(p, 38, '', 41, **NP); e(p, [39, 40, 41], 'gboard', 41); e(p, 42, 'tom', 43); e(p, 43, 'tom', 43, **NP)
e(p, [44, 45], '', 47, **NP); e(p, 46, 'matt', 47); e(p, 47, '', 47, **NP); e(p, 48, 'matt', 50); e(p, 49, 'matt', 50, **NP); e(p, 50, 'matt', 50)
e(p, 51, 'matt', 55); e(p, 52, '', 55, **NP); e(p, 53, 'matt', 55, **NP); e(p, 54, '', 57, **NP); e(p, 55, 'matt', 57, **NP); e(p, 56, '', 57, **NP); e(p, 57, 'tom', 57)
e(p, 58, '', 60, **NP); e(p, 59, 'matt', 60); e(p, 60, 'matt', 60, **NP)
e(p, 61, 'matt', 63); e(p, 62, '', 63, **NP); e(p, 63, 'matt', 63); e(p, 64, '', 67, **NP); e(p, 65, 'matt', 67, play=65); e(p, 66, 'mates', 67); e(p, 67, 'matt', 67)
e(p, 68, '', 73, **NP); e(p, [69, 70], 'gboard', 73); e(p, 71, 'gboard', 73, **NP); e(p, 72, '', 73, **NP); e(p, 73, 'gboard', 73); e(p, [74, 75], '', 76, **NP); e(p, 76, 'matt', 76)
e(p, R(77, 79), '', 82, **NP); e(p, 80, 'matt', 82); e(p, 81, '', 82, **NP); e(p, 82, 'matt', 82); e(p, 83, 'tom', 84); e(p, 84, 'tom', 84, **NP)
e(p, 85, 'ghost', 94, **NP); e(p, 86, 'matt', 89); e(p, 87, 'gpush', 89, **NP); e(p, 88, '', 89, **NP); e(p, 89, 'gopp', 89)
e(p, 90, 'ghost', 94); e(p, 91, '', 94, **NP); e(p, 92, '', 94, **NP); e(p, 93, '', 94, **NP); e(p, 94, 'ghost', 94)
e(p, 95, 'mates', 97); e(p, 96, 'mates', 97, **NP); e(p, 97, '', 97, **NP)
E[p]['pins'] = {'matt': 'Matt', 'tom': 'Tom', 'bell': 'bell', 'gboard': 'game', 'mates': 'everybody', 'gopp': 'player', 'ghost': 'accident', 'team': 'team', 'classroom': 'classroom'}
E[p]['pick'] = ['matt', 'tom', 'bell', 'gboard', 'gopp', 'ghost', 'mates']
# ── 第 2 段：还在教室，然后是回忆里的球场
p = 'p2'
e(p, 0, 'tom', 4); e(p, [1, 2], '', 4, **NP); e(p, [3, 4], 'tom', 4)
e(p, 5, '', 7, **NP); e(p, 6, 'matt', 7); e(p, 7, 'matt', 7, **NP); e(p, 8, '', 9, **NP); e(p, 9, 'ref', 9); e(p, 10, '', 13, **NP); e(p, 11, 'ref', 13, play=10); e(p, [12, 13], '', 13, **NP)
e(p, 14, '', 21, **NP); e(p, 15, '', 17, **NP); e(p, 16, 'ref', 17); e(p, 17, 'ref', 21, **NP); e(p, 18, 'mattJ', 21); e(p, 19, 'mattJ', 21, play=14); e(p, 20, '', 21, **NP); e(p, 21, 'opp', 21)
e(p, 22, 'ref', 29); e(p, 23, 'refSig', 29, play=22); e(p, [24, 25], '', 29, **NP); e(p, 26, 'opps', 29); e(p, [27, 28, 29], 'refSig', 29)
e(p, 30, 'mattJ', 33); e(p, [31, 32], '', 33, **NP); e(p, 33, 'mattJ', 33); e(p, 34, '', 36, **NP); e(p, [35, 36], 'all2', 36, viz='anyone')
e(p, 37, '', 40, **NP); e(p, 38, '', 40, **NP); e(p, 39, 'ghost', 40); e(p, 40, 'ghost', 40, **NP)
e(p, R(41, 44), '', 45, **NP); e(p, 45, 'ftball', 45, **NP)
e(p, 46, 'mattJ', 50); e(p, 47, '', 50, **NP); e(p, 48, 'mattJ', 50, play=48); e(p, 49, 'ghost', 50); e(p, 50, 'mattJ', 50, play=48)
e(p, 51, 'mattJ', 58); e(p, 52, 'mattJ', 58, **NP); e(p, 53, 'us2', 58); e(p, [54, 55], '', 58, **NP); e(p, 56, 'mattJ', 58, play=56); e(p, 57, '', 58, **NP); e(p, 58, 'refSig', 58)
e(p, 59, 'mattJ', 63); e(p, 60, 'mattJ', 63, **NP); e(p, R(61, 63), '', 63, **NP)
e(p, 64, '', 71, **NP); e(p, 65, 'us2', 71); e(p, 66, '', 71, **NP); e(p, [67, 68], '', 71, **NP); e(p, 69, 'board', 71); e(p, 70, '', 71, **NP); e(p, 71, 'board', 71, **NP)
e(p, 72, 'untl', 76, **NP); e(p, 73, 'mattJ', 76); e(p, 74, 'ghost', 76, **NP); e(p, 75, '', 76, **NP); e(p, 76, 'ghost', 76)
e(p, [77, 78], '', 81, **NP); e(p, 79, 'mattJ', 81); e(p, 80, '', 81, **NP); e(p, 81, 'mattJ', 81)
E[p]['pins'] = {'tom': 'Tom', 'matt': 'Matt', 'mattJ': 'Matt', 'ref': 'referee', 'opp': 'player', 'opps': 'team', 'ghost': 'accident', 'all2': 'anyone', 'board': 'chance'}
E[p]['pick'] = ['tom', 'matt', 'mattJ', 'ref', 'opp', 'ghost', 'all2']
# ── 第 3 段：回到教室
p = 'p3'
e(p, 0, 'tom', 1, **NP); e(p, 1, 'matt', 1); e(p, 2, 'tom', 3, **NP); e(p, 3, 'tom', 3)
e(p, 4, 'tom', 10, **NP); e(p, 5, '', 10, **NP); e(p, 6, 'matt', 10, play=6); e(p, 7, 'window', 10, ground='matt', **NP); e(p, 8, '', 10, **NP); e(p, [9, 10], 'window', 10)
e(p, 11, '', 19, **NP); e(p, [12, 13], 'gboard', 19); e(p, 14, '', 19, **NP); e(p, 15, '', 19, **NP); e(p, 16, 'gboard', 19); e(p, R(17, 19), '', 19, **NP)
e(p, 20, '', 25, **NP); e(p, 21, '', 25, **NP); e(p, 22, 'gboard', 25); e(p, [23, 24], '', 25, **NP); e(p, 25, 'gboard', 25)
e(p, 26, 'tom', 29); e(p, 27, 'tom', 29); e(p, 28, '', 29, **NP); e(p, 29, 'team', 29)
e(p, 30, '', 32, **NP); e(p, 31, 'tom', 32); e(p, 32, 'tom', 32, **NP); e(p, 33, '', 34, **NP); e(p, 34, 'coach', 34); e(p, 35, '', 40, **NP); e(p, [36, 37], 'mates', 40); e(p, [38, 39], '', 40, **NP); e(p, 40, 'classroom', 40)
e(p, 41, '', 43, **NP); e(p, [42, 43], 'mates', 43, **NP)
e(p, 44, 'matt', 48); e(p, 45, 'matt', 48, **NP); e(p, [46, 47], '', 48, **NP); e(p, 48, 'matt', 48)
e(p, 49, 'matt', 50, **NP); e(p, 50, 'tom', 50); e(p, 51, 'matt', 57); e(p, 52, 'matt', 57, **NP); e(p, R(53, 56), '', 57, **NP); e(p, 57, 'gboard', 57, **NP)
E[p]['pins'] = {'matt': 'Matt', 'tom': 'Tom', 'gboard': 'scores', 'window': 'side', 'coach': 'coach', 'mates': 'everyone', 'team': 'us', 'classroom': 'school'}
E[p]['pick'] = ['matt', 'tom', 'gboard', 'window', 'coach', 'mates']
# ── 第 4 段：齐心
p = 'p4'
e(p, 0, 'tom', 7, **NP); e(p, 1, 'matt', 7); e(p, 2, '', 7, **NP); e(p, 3, '', 7, **NP); e(p, [4, 5], '', 7, **NP); e(p, 6, 'tom', 7, **NP); e(p, 7, 'tom', 7)
e(p, R(8, 11), '', 15, **NP); e(p, 12, 'matt', 15, play=12); e(p, [13, 14], '', 15, **NP); e(p, 15, 'ghost', 15)
e(p, [16, 17], 'gpush', 20, **NP); e(p, 18, 'matt', 20); e(p, 19, '', 20, **NP); e(p, 20, 'gpush', 20, play=16); e(p, 21, 'ghost', 20); e(p, [22, 23], '', 23, **NP)
e(p, 24, 'ring', 30); e(p, 25, 'ring', 30, **NP); e(p, 26, 'ring', 30, play=24); e(p, 27, 'ring', 30); e(p, [28, 29], '', 30, **NP); e(p, 30, 'ring', 30)
e(p, R(31, 37), 'ring', 37); e(p, 31, 'ring', 37, play=31); e(p, 38, '', 38, **NP)
e(p, 39, 'matt', 40); e(p, 40, 'matt', 40)
e(p, 41, 'ring', 44, **NP); e(p, 42, 'ring', 44); e(p, 43, 'ring', 44, play=41); e(p, 44, 'ring', 44)
e(p, 45, 'ring', 49); e(p, 46, '', 49, **NP); e(p, 47, 'gboard', 49, **NP); e(p, [48, 49], 'gboard', 49)
e(p, 50, 'matt', 51); e(p, 51, 'matt', 51, **NP)
e(p, 52, 'matt', 60); e(p, 53, '', 60, **NP); e(p, 54, 'matt', 60); e(p, 55, '', 60, **NP); e(p, 56, '', 60, **NP); e(p, 57, '', 60, **NP); e(p, 58, 'tom', 60); e(p, 59, '', 60, **NP); e(p, 60, 'tom', 60)
E[p]['pins'] = {'matt': 'Matt', 'tom': 'Tom', 'ghost': 'mistakes', 'ring': 'team', 'gboard': 'time'}
E[p]['pick'] = ['matt', 'tom', 'ghost', 'gboard']

# 标签与实物拾取要回到原文中的名字。其他词仍可用同一实物演动作或关系。
for pk in E:
    for ent, label in E[pk]['pins'].items():
        for i, data in E[pk]['words'].items():
            card = WC[pk][i]
            if data['ent'] == ent and cl(card.get('head', card['w'])).lower() != label.lower():
                data['ent'] = ent + 'Context'
# 没有具体画面所指的词：只给词卡，说明为什么画面不另演
for pk, rules in {
    'p1': [([0], '铃一响他就进来了：when 引导时间状语从句。'), ([29, 30], 'Why the long face? 问他为什么拉长着脸——看他的脸。'), ([33, 35], 'Are you still feeling …？现在进行时，问他这会儿还难不难过。'), ([44, 45, 47], 'Of course I am：当然还难过（省略了 still feeling blue）。'),
           ([52, 54, 56], 'didn’t dare to look at …：不敢看 Tom，他把头扭到了另一边。'), ([58], '一边说话一边不敢看：as 引导的从句和主句同时发生。'), ([77, 78, 79, 81], 'Don’t be too hard on yourself：别太怪自己。'),
           ([88, 91, 92, 93], 'it was just an accident：推人那一下只是意外。'), ([97], 'that 指前面说的“只是意外”这件事。')],
    'p2': [([1, 2], 'Tom was a good friend.'), ([5], 'But：Tom 这么看，裁判不这么看。'), ([8], ''), ([10, 12, 13], 'didn’t share Tom’s opinion：裁判不认为只是意外（他判了犯规）。'), ([14, 15, 20], 'When the referee saw …：裁判一看到他推人，就判了罚球。'),
           ([24, 25], 'the other team：对手。'), ([31, 32, 34], 'as shocked as anyone else：和别人一样吃惊。'), ([37, 38], 'when the accident happened：推人那一下的时候。'), ([41, 42, 43, 44, 45], 'but it was too late：已经晚了——对方站上罚球线，罚球一个个投进。'),
           ([47], 'couldn’t：没法收回来。'), ([54, 55, 57], 'have to respect his decision：只好尊重裁判的判罚。'), (R(61, 63), 'after a while：过了一会儿。'), ([64, 66, 67, 68, 70], 'had a good chance to win：记分牌倒回平分的那一刻。'),
           ([75], ''), ([77, 78, 80], 'Why wasn’t I more careful? 他在怪自己。')],
    'p3': [([5, 8], 'try to look on the bright side：往好的方面看。'), ([11, 14, 15], 'The other team is the best：对手是最强的队。'), (R(17, 19), 'in our area：在我们这个地区。'), ([20, 21, 23, 24], 'but our scores were really close：可是比分咬得很紧。'),
           ([28], 'be proud of：为……骄傲。'), ([30], ''), ([33], ''), ([35, 38, 39], 'our coach and everyone else in our school'), ([41, 42, 43], 'are (proud of us) as well：也为我们骄傲。'), ([46, 47], 'a bit better：好了一点儿。'), (R(53, 56), 'it’s just hard to lose：输了就是难受。it 指后面的 to lose。')],
    'p4': [([2, 3, 4, 5], 'You can’t win them all：谁也不可能场场都赢。'), (R(8, 11), 'It’s more important to …：it 是形式主语，真正的主语是 to learn from your mistakes。'), ([13, 14], 'learn from your mistakes：从错误中学。'),
           ([19], ''), ([22, 23], 'in future：今后。'), ([28, 29], 'as a team：作为一个团队。'), ([38], 'right? 对吧？'), ([46], 'should：照理应该会。'), ([53, 55, 56, 57, 59], 'lucky to have a friend like Tom')],
}.items():
    for indices, reason in rules:
        for i in indices:
            if reason: E[pk]['words'][str(i)]['card'] = reason
for pk in P: assert set(E[pk]['words']) == {str(i) for i in range(len(W[pk]['words']))}, (pk, {str(i) for i in range(len(W[pk]['words']))} - set(E[pk]['words']))
json.dump(E, open(os.path.join(D, 'entmap.json'), 'w'), ensure_ascii=False, indent=1)
# ── 读后练习：1b 选择、1c 选词填空、1d 前三问配对、1e 配对；1a、1d 第 4 问、1f 开放题不放；段意按教室、回忆比赛、Tom 的劝、齐心
EX = {'ideas': [], 'tf': [], 'notes': ['In the classroom: Matt feels blue', 'Saturday night’s game: the mistake', 'Tom’s advice: look on the bright side', 'Pull together as a team'],
      'more': [
        {'type': 'cloze', 'no': '1b', 'q': 'Read the story. What mistake did Matt make at the basketball game?', 'zh': '读故事：Matt 在篮球比赛里犯了什么错？',
         'items': [['At the basketball game, Matt ___.', 'pushed a player on the other team', 'p2']], 'extra': ['missed two free throws', 'argued with the referee']},
        {'type': 'cloze', 'no': '1c', 'q': 'Read the story again. Complete the problems and solutions.', 'zh': '再读一遍，补全“问题—办法”表格里的空。',
         'items': [['Matt felt sorry about letting his team down. → Tom advised Matt not to be too ___ on himself.', 'hard', 'p1'],
                   ['Matt felt shocked when the referee gave the other team ___.', 'two free throws', 'p2'],
                   ['Matt tried to ___ the referee’s decision.', 'respect', 'p2'],
                   ['Matt felt bad about not being more ___.', 'careful', 'p2'],
                   ['Tom helped Matt to realize that everyone was still ___ of their team.', 'proud', 'p3'],
                   ['Matt found it hard to ___.', 'lose', 'p3'],
                   ['Tom told him that he couldn’t always win, and that they would keep working ___.', 'together', 'p4']], 'extra': []},
        {'type': 'match', 'no': '1d', 'q': 'Read again and answer the questions.', 'zh': '再读一遍，把问题和课文里的答案配起来（第 4 问开放，不放）。',
         'pairs': [['How did Tom know that Matt was sad when he saw him?', 'Matt entered the classroom with a heavy heart and had a long face.', 'p1'],
                   ['Why did Tom feel proud of their team even though they lost?', 'The other team was the best in their area, but their scores were really close.', 'p3'],
                   ['What did Tom say to make Matt feel better?', '“Don’t be too hard on yourself!” “Try to look on the bright side.” “You can’t win them all.”', 'p3']]},
        {'type': 'match', 'no': '1e', 'q': 'Replace the underlined words with the idioms from the story.', 'zh': '方括号里是课本划线的部分，换成故事里的习语。',
         'pairs': [['Edward noticed that his friend had a [sad expression].', 'long face', 'p1'],
                   ['The musician apologized for [disappointing everyone] when he fell sick and couldn’t attend the show.', 'letting everybody down', 'p1'],
                   ['When something goes wrong, it’s easy to get angry. But if you [think about the good things in that bad situation], you’ll feel better.', 'look on the bright side', 'p3'],
                   ['Even if you try your best, [you can’t always succeed or win].', 'you can’t win them all', 'p4'],
                   ['When you [work together as a group], you can achieve great things.', 'pull together', 'p4']]}],
      'no': {}, 'ex': '课本 1b、1c、1d、1e · 读后练习'}
json.dump(EX, open(os.path.join(D, 'exercise.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', {pk: len(WC[pk]) for pk in WC}, {pk: len(E[pk]['words']) for pk in E})
