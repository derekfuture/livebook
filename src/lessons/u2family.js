// Lily’s Family Photo（Lily 的全家福） · 用通用阅读引擎生成（tools/reading/make_lesson.py），场景和数据在 tools/reading/lessons/u2family/
// 不切换场景：就在打开的这本课本上（第 66–67 页）。书中间稍微浮起一座小剧场，从空书页开始，跟着朗读一步步长出来：
//   第一句：Polish folk music → 地面从书中间一圈圈铺开（石板广场、四周是草地），村舍和一棵椴树长起来，拉琴的人走进来，
//           跳舞的一对转着进来；a kind of music → 两边浮起别的音乐（宫廷提琴手、沙龙歌手，淡淡的）；that some people
//           looked down on → 后面升起一座庄园，三个人走上二楼阳台、扶着栏杆往下看；too simple and common → 黄昏，乐手灰下去。
//   第二句：But it became … Chopin’s music → 村舍和树沉回地里，地面换成沙龙的拼花地板，吊灯和烛光；钢琴和肖邦升起来。
//   第三句：His use of … caused people to see it as a valuable art form → 钢琴推出一圈暖光的波，圆台把乐手托到阳台之上。
// 英语在世界里分三层，面板上各有开关（作者：先都留着试，跑多了看实际效果再调）：
//   结构光：每一类语言有一种固定的表达——词（指一样东西）：那样东西自己亮起同色的轮廓光、轻轻浮起；动作：慢放一遍、留下残影；
//           关系：目光是一束光，从看的人落到被看的人；从句：它说的那一组清楚，别的退远；被动：镜头对着承受的一方；
//           变化：红字飘进钢琴变成金色；因果：原因推出一道波，波到了结果才发生；对比：同一组人从灰暗到被托高。
//   光圈：说到谁，谁脚下的纸上亮一圈同色的光。
//   英文：点书上的短语或戏里的人，这个短语变成发光的字顺着意思动（looked down on 顺着目光飘下来……），下面浮出音标和中文，
//         同时读一遍；读的时候读到关键短语，它也自己出来一下。
// 书和戏之间不拉线：书上荧光笔扫过正在读的词，说到谁就留下他的颜色（民间音乐红、那些人蓝、肖邦金）。每句读完停下来，书上画铅笔记号。
import { fileUrl } from '../content/index.js';
import * as THREE from 'three';
import { createWorldStyle } from './kit/worldStyle.js';
import { stamps } from '../ui/Panel.js';

const AUD = '/audio/yingyu-7s/u2family/local/';
const audioUrl = (name) => fileUrl(AUD + name);
const LESSON = {"id": "u2family", "short": "Lily’s Family Photo", "sub": "Lily introduces her family photo · Unit 2 Section B", "ex": "课本 1b、1c · 读后练习"};          // <<LESSON>>
let WORDS = {"page": 74, "words": [{"w": "Polish", "b": [188, 1402, 276, 1448], "s": 0.0, "e": 0.96}, {"w": "folk", "b": [288, 1402, 345, 1448], "s": 0.96, "e": 1.24}, {"w": "music", "b": [357, 1402, 441, 1448], "s": 1.24, "e": 1.64}, {"w": "was", "b": [453, 1402, 508, 1448], "s": 1.64, "e": 2.02}, {"w": "a", "b": [520, 1402, 536, 1448], "s": 2.02, "e": 2.12}, {"w": "kind", "b": [548, 1402, 610, 1448], "s": 2.12, "e": 2.32}, {"w": "of", "b": [622, 1402, 652, 1448], "s": 2.32, "e": 2.46}, {"w": "music", "b": [664, 1402, 748, 1448], "s": 2.46, "e": 2.74}, {"w": "that", "b": [760, 1402, 813, 1448], "s": 2.74, "e": 3.06}, {"w": "some", "b": [825, 1402, 899, 1448], "s": 3.06, "e": 3.38}, {"w": "people", "b": [911, 1402, 1005, 1448], "s": 3.38, "e": 3.72}, {"w": "looked", "b": [1017, 1402, 1113, 1448], "s": 3.72, "e": 4.0}, {"w": "down", "b": [1125, 1402, 1203, 1448], "s": 4.0, "e": 4.22}, {"w": "on", "b": [1215, 1402, 1250, 1448], "s": 4.22, "e": 4.46}, {"w": "at", "b": [188, 1446, 214, 1492], "s": 4.46, "e": 4.58}, {"w": "the", "b": [227, 1446, 272, 1492], "s": 4.58, "e": 4.66}, {"w": "time—it", "b": [285, 1446, 406, 1492], "s": 4.66, "e": 5.82}, {"w": "was", "b": [419, 1446, 475, 1492], "s": 5.82, "e": 5.96}, {"w": "seen", "b": [489, 1446, 553, 1492], "s": 5.96, "e": 6.26}, {"w": "as", "b": [566, 1446, 596, 1492], "s": 6.26, "e": 6.52}, {"w": "too", "b": [610, 1446, 656, 1492], "s": 6.52, "e": 6.8}, {"w": "simple", "b": [669, 1446, 766, 1492], "s": 6.8, "e": 7.36}, {"w": "and", "b": [780, 1446, 831, 1492], "s": 7.36, "e": 7.68}, {"w": "common.", "b": [845, 1446, 980, 1492], "s": 7.68, "e": 8.04}, {"w": "But", "b": [994, 1446, 1046, 1492], "s": 8.3, "e": 8.86}, {"w": "it", "b": [1059, 1446, 1079, 1492], "s": 8.86, "e": 8.96}, {"w": "became", "b": [1093, 1446, 1203, 1492], "s": 8.96, "e": 9.26}, {"w": "an", "b": [1216, 1446, 1250, 1492], "s": 9.26, "e": 9.48}, {"w": "important", "b": [188, 1491, 327, 1537], "s": 9.48, "e": 9.94}, {"w": "characteristic", "b": [339, 1491, 530, 1537], "s": 9.94, "e": 10.84}, {"w": "of", "b": [542, 1491, 571, 1537], "s": 10.84, "e": 11.42}, {"w": "Chopin’s", "b": [584, 1491, 712, 1537], "s": 11.42, "e": 11.98}, {"w": "music.", "b": [725, 1491, 819, 1537], "s": 11.98, "e": 12.42}, {"w": "His", "b": [831, 1491, 880, 1537], "s": 12.78, "e": 13.3}, {"w": "use", "b": [892, 1491, 940, 1537], "s": 13.3, "e": 13.54}, {"w": "of", "b": [952, 1491, 981, 1537], "s": 13.54, "e": 13.72}, {"w": "Polish", "b": [994, 1491, 1083, 1537], "s": 13.72, "e": 14.1}, {"w": "folk", "b": [1095, 1491, 1152, 1537], "s": 14.1, "e": 14.44}, {"w": "music", "b": [1165, 1491, 1249, 1537], "s": 14.44, "e": 14.86}, {"w": "caused", "b": [188, 1535, 283, 1581], "s": 14.86, "e": 15.4}, {"w": "people", "b": [291, 1535, 384, 1581], "s": 15.4, "e": 15.76}, {"w": "to", "b": [393, 1535, 420, 1581], "s": 15.76, "e": 15.94}, {"w": "see", "b": [428, 1535, 473, 1581], "s": 15.94, "e": 16.16}, {"w": "it", "b": [481, 1535, 501, 1581], "s": 16.16, "e": 16.34}, {"w": "as", "b": [509, 1535, 538, 1581], "s": 16.34, "e": 16.64}, {"w": "a", "b": [547, 1535, 563, 1581], "s": 16.64, "e": 16.74}, {"w": "valuable", "b": [571, 1535, 689, 1581], "s": 16.74, "e": 17.2}, {"w": "art", "b": [698, 1535, 734, 1581], "s": 17.2, "e": 17.52}, {"w": "form.", "b": [743, 1535, 819, 1581], "s": 17.52, "e": 17.82}]};          // 第 5 段：每个词在书页图上的框（1450×2048 像素）和朗读里的起止时间
const LEFT = 40;          // 这一课所在对开页的左页：小剧场放在书脊正中
let SENT = [[0, 23], [24, 32], [33, 48]];
const V3 = THREE.Vector3;
const RAISE = 0.5;          // 最后乐手升起来这么高（高过阳台）
const DIR = { open: [0, 0.74, 0.67], play: [0, 0.6, 0.8], f0: [0.12, 0.58, 0.81], f1: [-0.12, 0.58, 0.81], f2: [0, 0.5, 0.87], passive: [-0.45, 0.45, 0.77] };
let PIECE = { a16: { b: [285, 1446, 352, 1492], s: 4.66, e: 5.05 }, b16: { b: [382, 1446, 407, 1492], s: 5.5, e: 5.82 } };          // 书上 time—it 是一个框：拆成 time 和 it（分属两组意思）
let CHUNKS = [[0, 1, 2], [3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13], [14, 15, 'a16'], ['b16', 17, 18, 19], [20, 21, 22, 23], [24, 25, 26], [27, 28, 29], [30, 31, 32], [33, 34, 35, 36, 37, 38], [39, 40], [41, 42, 43], [44, 45, 46, 47, 48]];          // 意群：荧光笔一组一组地扫
let REFS = {          // 书上说到谁：民间音乐（红）、那些人（蓝）、肖邦（金）
  folk: { color: '#e05a4e', hex: 0xe05a4e, spans: [[0, 1, 2], [4, 5, 6, 7], ['b16'], [25], [36, 37, 38], [43]] },
  bal: { color: '#4d7fd8', hex: 0x4d7fd8, spans: [[9, 10], [40]] },
  chopin: { color: '#e0a21c', hex: 0xe0a21c, spans: [[31, 32], [33]] },
};
let NOTE = {          // 词卡：词（短语按整个短语）、读音、词性、在这句里的意思
  polish: ['Polish', '/ˈpəʊlɪʃ/', 'adj.', '波兰的'],
  folkmusic: ['folk music', '/fəʊk ˈmjuːzɪk/', 'n.', '民间音乐'],
  was: ['was', '/wɒz/', 'v.', '是（be 的过去式）'],
  kind: ['a kind of', '/kaɪnd/', '', '一种……'],
  music: ['music', '/ˈmjuːzɪk/', 'n.', '音乐'],
  that: ['that', '/ðæt/', 'pron.', '指前面的 music，引出后面半句，说明是哪一种音乐'],
  some: ['some', '/sʌm/', 'det.', '一些'],
  people: ['people', '/ˈpiːpl/', 'n.', '人们'],
  lookdownon: ['look down on', '/lʊk daʊn ɒn/', 'v.', '看不起（字面：从高处往下看）'],
  atthetime: ['at the time', '/ət ðə taɪm/', '', '当时'],
  it: ['it', '/ɪt/', 'pron.', '它，指 Polish folk music'],
  seenas: ['be seen as', '/siːn əz/', '', '被看作（see … as … 的被动）'],
  too: ['too', '/tuː/', 'adv.', '太'],
  simple: ['simple', '/ˈsɪmpl/', 'adj.', '简单的'],
  and: ['and', '/ənd/', 'conj.', '和；又'],
  common: ['common', '/ˈkɒmən/', 'adj.', '普通的；平常的'],
  but: ['but', '/bʌt/', 'conj.', '但是（意思转过来）'],
  became: ['became', '/bɪˈkeɪm/', 'v.', '成为（become 的过去式）'],
  an: ['an', '/ən/', 'art.', '一个（用在元音开头的词前）'],
  important: ['important', '/ɪmˈpɔːtnt/', 'adj.', '重要的'],
  characteristic: ['characteristic', '/ˌkærəktəˈrɪstɪk/', 'n.', '特点；特征'],
  of: ['of', '/əv/', 'prep.', '……的'],
  chopins: ['Chopin’s', '/ˈʃɒpænz/', '', '肖邦的'],
  his: ['his', '/hɪz/', 'det.', '他的，指肖邦'],
  use: ['use', '/juːs/', 'n.', '使用；运用（名词读 /juːs/）'],
  caused: ['cause sb to do', '/kɔːz/', 'v.', '使某人做某事；导致'],
  see: ['see … as …', '/siː/', 'v.', '把……看作……'],
  a: ['a', '/ə/', 'art.', '一个'],
  valuable: ['valuable', '/ˈvæljuəbl/', 'adj.', '有价值的；宝贵的'],
  artform: ['art form', '/ˈɑːt fɔːm/', 'n.', '艺术形式'],
};
const WORLD_OF = { polish: ['folk'], folkmusic: ['folk'], kind: ['folk'], that: ['folk'], lookdownon: ['bal', ['bal', 'folk']], atthetime: ['bal', ['bal', 'folk']], seenas: ['folk'], too: ['folk'], simple: ['folk'], common: ['folk'], but: ['chopin'], became: ['both'], important: ['both'], characteristic: ['both'], use: ['chopin', ['chopin', 'folk']], caused: ['chopin', ['chopin', 'folk']], see: ['bal', ['bal', 'folk']], valuable: ['folk'], artform: ['folk'] };          // 点了不是指人指物的词，戏里亮哪一组（look down on：往下看的人亮，被看的那一圈也框着）
let NOTE_OF = { 0: 'polish', 1: 'folkmusic', 2: 'folkmusic', 3: 'was', 4: 'kind', 5: 'kind', 6: 'kind', 7: 'music', 8: 'that', 9: 'some', 10: 'people', 11: 'lookdownon', 12: 'lookdownon', 13: 'lookdownon', 14: 'atthetime', 15: 'atthetime', a16: 'atthetime', b16: 'it', 17: 'seenas', 18: 'seenas', 19: 'seenas', 20: 'too', 21: 'simple', 22: 'and', 23: 'common', 24: 'but', 25: 'it', 26: 'became', 27: 'an', 28: 'important', 29: 'characteristic', 30: 'of', 31: 'chopins', 32: 'music', 33: 'his', 34: 'use', 35: 'of', 36: 'polish', 37: 'folkmusic', 38: 'folkmusic', 39: 'caused', 40: 'people', 41: 'caused', 42: 'see', 43: 'it', 44: 'see', 45: 'a', 46: 'valuable', 47: 'artform', 48: 'artform' };
// <<PARA
const PARA_DATA = {
  p1: {"no": 1, "sent": [[0, 4], [5, 9], [10, 14], [15, 21]], "chunks": [[0], [1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11, 12], [13, 14], [15, 16, 17], [18, 19, 20, 21]], "refs": {"bal": [[1], [5], [7], [14], [15]]}, "note": {"w0": ["Hi", "/haɪ/", "interj.", "你好；嗨"], "w1": ["I’m", "/aɪm/", "pron.", "我是（I am 的缩写）"], "w2": ["Lily", "/ˈlɪli/", "n.", "莉莉（人名）"], "w3": ["from", "/frəm/", "prep.", "来自"], "w4": ["Ireland", "/ˈaɪələnd/", "n.", "爱尔兰"], "w5": ["I", "/aɪ/", "pron.", "我（Lily）"], "w6": ["love", "/lʌv/", "v.", "爱"], "w7": ["my", "/maɪ/", "det.", "我的"], "w8": ["big", "/bɪɡ/", "adj.", "大的"], "w9": ["family", "/ˈfæməli/", "n.", "家；家庭"], "w10": ["Here’s", "/hɪəz/", "adv.", "这就是（here is 的缩写）"], "w11": ["a", "/ə/", "det.", "一（张）"], "w12": ["photo", "/ˈfəʊtəʊ/", "n.", "照片"], "w13": ["of", "/əv/", "prep.", "……的"], "w14": ["us", "/ʌs/", "pron.", "我们（宾格）"], "w15": ["I’m", "/aɪm/", "pron.", "我是（I am 的缩写）"], "w16": ["the", "/ðə/", "det.", "（特指）"], "w17": ["one", "/wʌn/", "pron.", "那一个（人）"], "w18": ["with", "/wɪð/", "prep.", "带着；有"], "w19": ["the", "/ðə/", "det.", "（特指）"], "w20": ["pink", "/pɪŋk/", "adj.", "粉红色的"], "w21": ["hat", "/hæt/", "n.", "帽子"]}, "noteOf": {"0": "w0", "1": "w1", "2": "w2", "3": "w3", "4": "w4", "5": "w5", "6": "w6", "7": "w7", "8": "w8", "9": "w9", "10": "w10", "11": "w11", "12": "w12", "13": "w13", "14": "w14", "15": "w15", "16": "w16", "17": "w17", "18": "w18", "19": "w19", "20": "w20", "21": "w21"}, "anat": {}, "marks": [[["under", [3, 4]]], [["under", [7, 8, 9]]], [["under", [11, 12, 13, 14]]], [["under", [16, 17]], ["under", [18, 19, 20, 21]]]], "actors": {"bal": ["lily", [2], "Lily"]}, "routes": {"bal": {"4": "from Ireland", "9": "my big family", "14": "a photo of us", "21": "the one with the pink hat"}}, "key": "p1", "words": [{"w": "Hi,", "b": [229, 1338, 265, 1380], "pg": 40, "s": 0.0, "e": 0.8}, {"w": "I’m", "b": [273, 1338, 315, 1380], "pg": 40, "s": 1.0, "e": 1.14}, {"w": "Lily", "b": [323, 1338, 367, 1380], "pg": 40, "s": 1.14, "e": 1.34}, {"w": "from", "b": [375, 1338, 440, 1380], "pg": 40, "s": 1.34, "e": 1.58}, {"w": "Ireland.", "b": [448, 1338, 551, 1380], "pg": 40, "s": 1.58, "e": 1.94}, {"w": "I", "b": [559, 1338, 567, 1380], "pg": 40, "s": 2.26, "e": 2.64}, {"w": "love", "b": [575, 1338, 631, 1380], "pg": 40, "s": 2.64, "e": 2.92}, {"w": "my", "b": [639, 1338, 680, 1380], "pg": 40, "s": 2.92, "e": 3.12}, {"w": "big", "b": [687, 1338, 728, 1380], "pg": 40, "s": 3.12, "e": 3.32}, {"w": "family.", "b": [736, 1338, 825, 1380], "pg": 40, "s": 3.32, "e": 3.76}, {"w": "Here’s", "b": [832, 1338, 917, 1380], "pg": 40, "s": 4.06, "e": 4.34}, {"w": "a", "b": [924, 1338, 940, 1380], "pg": 40, "s": 4.34, "e": 4.4}, {"w": "photo", "b": [948, 1338, 1029, 1380], "pg": 40, "s": 4.4, "e": 4.7}, {"w": "of", "b": [1036, 1338, 1064, 1380], "pg": 40, "s": 4.7, "e": 4.94}, {"w": "us.", "b": [1072, 1338, 1111, 1380], "pg": 40, "s": 4.94, "e": 5.16}, {"w": "I’m", "b": [1118, 1338, 1161, 1380], "pg": 40, "s": 5.38, "e": 5.82}, {"w": "the", "b": [1168, 1338, 1214, 1380], "pg": 40, "s": 5.82, "e": 5.9}, {"w": "one", "b": [229, 1382, 280, 1424], "pg": 40, "s": 5.9, "e": 6.06}, {"w": "with", "b": [288, 1382, 348, 1424], "pg": 40, "s": 6.06, "e": 6.22}, {"w": "the", "b": [356, 1382, 401, 1424], "pg": 40, "s": 6.22, "e": 6.34}, {"w": "pink", "b": [408, 1382, 466, 1424], "pg": 40, "s": 6.34, "e": 6.54}, {"w": "hat.", "b": [474, 1382, 527, 1424], "pg": 40, "s": 6.54, "e": 6.9}], "page": 40, "file": "p1.m4a"},
  p2: {"no": 2, "sent": [[0, 4], [5, 7], [8, 13], [14, 21], [22, 29], [30, 34], [35, 38], [39, 45], [46, 52], [53, 56], [57, 60], [61, 64]], "chunks": [[0, 1], [2, 3, 4], [5, 6, 7], [8, 9, 10, 11], [12, 13], [14, 15, 16, 17], [18, 19, 20, 21], [22, 23, 24], [25, 26, 27, 28, 29], [30, 31], [32, 33, 34], [35, 36, 37, 38], [39, 40, 41], [42, 43], [44, 45], [46, 47], [48, 49], [50, 51, 52], [53, 54, 55, 56], [57, 58, 59, 60], [61, 62, 63, 64]], "refs": {"chopin": [[3], [5], [8], [20], [55]], "bal": [[2], [13], [14], [32], [43], [48], [54]], "folk": [[49], [53], [56], [57]]}, "note": {"w0": ["This", "/ðɪs/", "pron.", "这（个人）"], "w1": ["is", "/ɪz/", "v.", "是"], "w2": ["my", "/maɪ/", "det.", "我的"], "w3": ["dad", "/dæd/", "n.", "爸爸"], "w4": ["Fred", "/fred/", "n.", "弗雷德（人名）"], "w5": ["He’s", "/hiːz/", "pron.", "他是（he is 的缩写）"], "w6": ["very", "/ˈveri/", "adv.", "很；非常"], "w7": ["handsome", "/ˈhænsəm/", "adj.", "英俊的"], "w8": ["He", "/hiː/", "pron.", "他"], "w9": ["often", "/ˈɒfn/", "adv.", "经常"], "w10": ["plays", "/pleɪz/", "v.", "打（球）"], "w11": ["tennis", "/ˈtenɪs/", "n.", "网球"], "w12": ["with", "/wɪð/", "prep.", "和……一起"], "w13": ["me", "/miː/", "pron.", "我（宾格）"], "w14": ["My", "/maɪ/", "det.", "我的"], "w15": ["little", "/ˈlɪtl/", "adj.", "小的（little brother 弟弟）"], "w16": ["brother", "/ˈbrʌðə/", "n.", "兄弟（little brother 弟弟）"], "w17": ["Sam", "/sæm/", "n.", "萨姆（人名，Lily 的弟弟）"], "w18": ["is", "/ɪz/", "v.", "在"], "w19": ["on", "/ɒn/", "prep.", "在……上"], "w20": ["his", "/hɪz/", "det.", "他的"], "w21": ["knee", "/niː/", "n.", "膝；膝盖"], "w22": ["Sam", "/sæm/", "n.", "萨姆（人名，Lily 的弟弟）"], "w23": ["is", "/ɪz/", "v.", "是"], "w24": ["seven", "/ˈsevn/", "num.", "七（岁）"], "w25": ["and", "/ənd/", "conj.", "和；而且"], "w26": ["he", "/hiː/", "pron.", "他"], "w27": ["really", "/ˈriːəli/", "adv.", "非常；确实"], "w28": ["likes", "/laɪks/", "v.", "喜欢"], "w29": ["chess", "/tʃes/", "n.", "国际象棋"], "w30": ["This", "/ðɪs/", "pron.", "这（个人）"], "w31": ["is", "/ɪz/", "v.", "是"], "w32": ["my", "/maɪ/", "det.", "我的"], "w33": ["mum", "/mʌm/", "n.", "妈妈"], "w34": ["Jane", "/dʒeɪn/", "n.", "简（人名）"], "w35": ["She’s", "/ʃiːz/", "pron.", "她是（she is 的缩写）"], "w36": ["beautiful", "/ˈbjuːtɪfl/", "adj.", "美丽的"], "w37": ["and", "/ənd/", "conj.", "和；而且"], "w38": ["kind", "/kaɪnd/", "adj.", "和蔼的；善良的"], "w39": ["She", "/ʃiː/", "pron.", "她"], "w40": ["always", "/ˈɔːlweɪz/", "adv.", "总是"], "w41": ["reads", "/riːdz/", "v.", "读书；阅读"], "w42": ["with", "/wɪð/", "prep.", "和……一起"], "w43": ["me", "/miː/", "pron.", "我（宾格）"], "w44": ["at", "/ət/", "prep.", "在（at night 在夜里）"], "w45": ["night", "/naɪt/", "n.", "夜晚（at night 在夜里）"], "w46": ["These", "/ðiːz/", "pron.", "这些（人）"], "w47": ["are", "/ɑː/", "v.", "是"], "w48": ["my", "/maɪ/", "det.", "我的"], "w49": ["grandparents", "/ˈɡrænpeərənts/", "n.", "祖父母（这里是爷爷奶奶）"], "w50": ["Jack", "/dʒæk/", "n.", "杰克（人名，爷爷）"], "w51": ["and", "/ənd/", "conj.", "和；而且"], "w52": ["Sarah", "/ˈseərə/", "n.", "萨拉（人名，奶奶）"], "w53": ["They’re", "/ðeə/", "pron.", "他们是（they are 的缩写）"], "w54": ["my", "/maɪ/", "det.", "我的"], "w55": ["dad’s", "/dædz/", "n.", "爸爸的"], "w56": ["parents", "/ˈpeərənts/", "n.", "父母"], "w57": ["They", "/ðeɪ/", "pron.", "他们（爷爷奶奶）"], "w58": ["have", "/hæv/", "v.", "有；养"], "w59": ["a", "/ə/", "det.", "一（只）"], "w60": ["dog", "/dɒɡ/", "n.", "狗"], "w61": ["His", "/hɪz/", "det.", "它的（指那只狗）"], "w62": ["name", "/neɪm/", "n.", "名字"], "w63": ["is", "/ɪz/", "v.", "是"], "w64": ["Oscar", "/ˈɒskə/", "n.", "奥斯卡（狗的名字）"]}, "noteOf": {"0": "w0", "1": "w1", "2": "w2", "3": "w3", "4": "w4", "5": "w5", "6": "w6", "7": "w7", "8": "w8", "9": "w9", "10": "w10", "11": "w11", "12": "w12", "13": "w13", "14": "w14", "15": "w15", "16": "w16", "17": "w17", "18": "w18", "19": "w19", "20": "w20", "21": "w21", "22": "w22", "23": "w23", "24": "w24", "25": "w25", "26": "w26", "27": "w27", "28": "w28", "29": "w29", "30": "w30", "31": "w31", "32": "w32", "33": "w33", "34": "w34", "35": "w35", "36": "w36", "37": "w37", "38": "w38", "39": "w39", "40": "w40", "41": "w41", "42": "w42", "43": "w43", "44": "w44", "45": "w45", "46": "w46", "47": "w47", "48": "w48", "49": "w49", "50": "w50", "51": "w51", "52": "w52", "53": "w53", "54": "w54", "55": "w55", "56": "w56", "57": "w57", "58": "w58", "59": "w59", "60": "w60", "61": "w61", "62": "w62", "63": "w63", "64": "w64"}, "anat": {}, "marks": [[], [], [["box", [9]], ["under", [10, 11]], ["under", [12, 13]]], [["under", [15, 16]], ["under", [19, 20, 21]]], [["box", [25]], ["box", [27]]], [], [["box", [37]]], [["box", [40]], ["under", [42, 43]], ["under", [44, 45]]], [["box", [51]]], [["under", [54, 55, 56]]], [], [["under", [61, 62]]]], "actors": {"chopin": ["dad", [3], "dad"], "bal": ["lily", [13], "me"], "folk": ["grandparents", [49], "grandparents"]}, "routes": {"chopin": {"11": "plays tennis with me", "13": "plays tennis with me", "19": "on his knee", "21": "on his knee"}, "bal": {"45": "reads with me at night"}, "folk": {"55": "my dad’s parents", "56": "my dad’s parents"}}, "key": "p2", "words": [{"w": "This", "b": [229, 1442, 283, 1485], "pg": 40, "s": 0.0, "e": 0.74}, {"w": "is", "b": [291, 1442, 312, 1485], "pg": 40, "s": 0.74, "e": 0.88}, {"w": "my", "b": [319, 1442, 361, 1485], "pg": 40, "s": 0.88, "e": 1.06}, {"w": "dad,", "b": [368, 1442, 428, 1485], "pg": 40, "s": 1.06, "e": 1.32}, {"w": "Fred.", "b": [436, 1442, 505, 1485], "pg": 40, "s": 1.5, "e": 1.64}, {"w": "He’s", "b": [512, 1442, 569, 1485], "pg": 40, "s": 1.82, "e": 2.06}, {"w": "very", "b": [577, 1442, 635, 1485], "pg": 40, "s": 2.06, "e": 2.28}, {"w": "handsome.", "b": [643, 1442, 794, 1485], "pg": 40, "s": 2.28, "e": 2.68}, {"w": "He", "b": [802, 1442, 839, 1485], "pg": 40, "s": 2.96, "e": 3.36}, {"w": "often", "b": [847, 1442, 919, 1485], "pg": 40, "s": 3.36, "e": 3.62}, {"w": "plays", "b": [927, 1442, 995, 1485], "pg": 40, "s": 3.62, "e": 3.96}, {"w": "tennis", "b": [1003, 1442, 1086, 1485], "pg": 40, "s": 3.96, "e": 4.22}, {"w": "with", "b": [1094, 1442, 1154, 1485], "pg": 40, "s": 4.22, "e": 4.48}, {"w": "me.", "b": [1162, 1442, 1214, 1485], "pg": 40, "s": 4.48, "e": 4.7}, {"w": "My", "b": [229, 1487, 272, 1529], "pg": 40, "s": 4.94, "e": 5.36}, {"w": "little", "b": [283, 1487, 344, 1529], "pg": 40, "s": 5.36, "e": 5.54}, {"w": "brother,", "b": [355, 1487, 463, 1529], "pg": 40, "s": 5.54, "e": 5.84}, {"w": "Sam,", "b": [474, 1487, 541, 1529], "pg": 40, "s": 6.02, "e": 6.24}, {"w": "is", "b": [552, 1487, 572, 1529], "pg": 40, "s": 6.4, "e": 6.5}, {"w": "on", "b": [583, 1487, 618, 1529], "pg": 40, "s": 6.5, "e": 6.62}, {"w": "his", "b": [629, 1487, 668, 1529], "pg": 40, "s": 6.62, "e": 6.78}, {"w": "knee.", "b": [679, 1487, 753, 1529], "pg": 40, "s": 6.78, "e": 7.02}, {"w": "Sam", "b": [764, 1487, 822, 1529], "pg": 40, "s": 7.3, "e": 7.82}, {"w": "is", "b": [833, 1487, 854, 1529], "pg": 40, "s": 7.82, "e": 8.0}, {"w": "seven,", "b": [865, 1487, 951, 1529], "pg": 40, "s": 8.0, "e": 8.34}, {"w": "and", "b": [962, 1487, 1013, 1529], "pg": 40, "s": 8.34, "e": 8.6}, {"w": "he", "b": [1024, 1487, 1058, 1529], "pg": 40, "s": 8.6, "e": 8.76}, {"w": "really", "b": [1069, 1487, 1144, 1529], "pg": 40, "s": 8.76, "e": 9.04}, {"w": "likes", "b": [1155, 1487, 1214, 1529], "pg": 40, "s": 9.04, "e": 9.34}, {"w": "chess.", "b": [229, 1531, 311, 1574], "pg": 40, "s": 9.34, "e": 9.66}, {"w": "This", "b": [321, 1531, 375, 1574], "pg": 40, "s": 10.1, "e": 10.54}, {"w": "is", "b": [385, 1531, 406, 1574], "pg": 40, "s": 10.54, "e": 10.7}, {"w": "my", "b": [415, 1531, 457, 1574], "pg": 40, "s": 10.7, "e": 10.88}, {"w": "mum,", "b": [466, 1531, 545, 1574], "pg": 40, "s": 11.13, "e": 11.38}, {"w": "Jane.", "b": [555, 1531, 624, 1574], "pg": 40, "s": 11.38, "e": 11.62}, {"w": "She’s", "b": [634, 1531, 703, 1574], "pg": 40, "s": 11.88, "e": 12.16}, {"w": "beautiful", "b": [712, 1531, 834, 1574], "pg": 40, "s": 12.16, "e": 12.56}, {"w": "and", "b": [844, 1531, 895, 1574], "pg": 40, "s": 12.56, "e": 12.84}, {"w": "kind.", "b": [904, 1531, 970, 1574], "pg": 40, "s": 12.84, "e": 13.22}, {"w": "She", "b": [980, 1531, 1030, 1574], "pg": 40, "s": 13.52, "e": 13.98}, {"w": "always", "b": [1039, 1531, 1130, 1574], "pg": 40, "s": 13.98, "e": 14.34}, {"w": "reads", "b": [1139, 1531, 1214, 1574], "pg": 40, "s": 14.34, "e": 14.72}, {"w": "with", "b": [229, 1576, 289, 1618], "pg": 40, "s": 14.72, "e": 14.9}, {"w": "me", "b": [296, 1576, 339, 1618], "pg": 40, "s": 14.9, "e": 15.04}, {"w": "at", "b": [347, 1576, 374, 1618], "pg": 40, "s": 15.04, "e": 15.2}, {"w": "night.", "b": [381, 1576, 459, 1618], "pg": 40, "s": 15.2, "e": 15.46}, {"w": "These", "b": [466, 1576, 546, 1618], "pg": 40, "s": 16.06, "e": 16.34}, {"w": "are", "b": [554, 1576, 598, 1618], "pg": 40, "s": 16.34, "e": 16.48}, {"w": "my", "b": [605, 1576, 646, 1618], "pg": 40, "s": 16.48, "e": 16.62}, {"w": "grandparents,", "b": [654, 1576, 842, 1618], "pg": 40, "s": 16.62, "e": 17.18}, {"w": "Jack", "b": [850, 1576, 906, 1618], "pg": 40, "s": 17.5, "e": 17.66}, {"w": "and", "b": [913, 1576, 964, 1618], "pg": 40, "s": 17.66, "e": 17.86}, {"w": "Sarah.", "b": [972, 1576, 1056, 1618], "pg": 40, "s": 17.86, "e": 18.18}, {"w": "They’re", "b": [1063, 1576, 1165, 1618], "pg": 40, "s": 18.46, "e": 18.8}, {"w": "my", "b": [1172, 1576, 1214, 1618], "pg": 40, "s": 18.8, "e": 18.94}, {"w": "dad’s", "b": [229, 1620, 299, 1663], "pg": 40, "s": 18.94, "e": 19.38}, {"w": "parents.", "b": [306, 1620, 418, 1663], "pg": 40, "s": 19.38, "e": 19.72}, {"w": "They", "b": [425, 1620, 490, 1663], "pg": 40, "s": 19.96, "e": 20.3}, {"w": "have", "b": [498, 1620, 562, 1663], "pg": 40, "s": 20.3, "e": 20.46}, {"w": "a", "b": [570, 1620, 586, 1663], "pg": 40, "s": 20.46, "e": 20.54}, {"w": "dog.", "b": [593, 1620, 653, 1663], "pg": 40, "s": 20.54, "e": 20.9}, {"w": "His", "b": [660, 1620, 702, 1663], "pg": 40, "s": 21.06, "e": 21.4}, {"w": "name", "b": [709, 1620, 786, 1663], "pg": 40, "s": 21.4, "e": 21.66}, {"w": "is", "b": [793, 1620, 814, 1663], "pg": 40, "s": 21.66, "e": 21.88}, {"w": "Oscar.", "b": [822, 1620, 903, 1663], "pg": 40, "s": 21.88, "e": 22.28}], "page": 40, "file": "p2.m4a"},
  p3: {"no": 3, "sent": [[0, 10], [11, 29]], "chunks": [[0, 1], [2, 3, 4], [5], [6, 7, 8], [9, 10], [11, 12, 13], [14, 15, 16, 17], [18, 19, 20], [21, 22], [23, 24, 25], [26, 27, 28, 29]], "refs": {"folk": [[0, 1], [11], [15], [21]], "bal": [[6], [10], [14], [19], [29]]}, "note": {"w0": ["My", "/maɪ/", "det.", "我的"], "w1": ["grandparents", "/ˈɡrænpeərənts/", "n.", "祖父母（这里是爷爷奶奶）"], "w2": ["have", "/hæv/", "v.", "有"], "w3": ["three", "/θriː/", "num.", "三（个）"], "w4": ["grandchildren", "/ˈɡrænˌtʃɪldrən/", "n.", "孙辈（grandchild 的复数）"], "w5": ["Sam", "/sæm/", "n.", "萨姆（人名，Lily 的弟弟）"], "w6": ["my", "/maɪ/", "det.", "我的"], "w7": ["cousin", "/ˈkʌzn/", "n.", "堂（表）兄弟姐妹"], "w8": ["Lucy", "/ˈluːsi/", "n.", "露西（人名，Lily 的堂姐妹或表姐妹）"], "w9": ["and", "/ənd/", "conj.", "和；而且"], "w10": ["me", "/miː/", "pron.", "我（宾格）"], "w11": ["They", "/ðeɪ/", "pron.", "他们（爷爷奶奶）"], "w12": ["often", "/ˈɒfn/", "adv.", "经常"], "w13": ["say", "/seɪ/", "v.", "说"], "w14": ["I’m", "/aɪm/", "pron.", "我是（I am 的缩写）"], "w15": ["their", "/ðeə/", "det.", "他们的"], "w16": ["favourite", "/ˈfeɪvərɪt/", "adj.", "最喜爱的"], "w17": ["grandchild", "/ˈɡræntʃaɪld/", "n.", "孙辈；孙子（女）"], "w18": ["but", "/bət/", "conj.", "但是"], "w19": ["I", "/aɪ/", "pron.", "我（Lily）"], "w20": ["think", "/θɪŋk/", "v.", "认为；觉得"], "w21": ["they", "/ðeɪ/", "pron.", "他们（爷爷奶奶）"], "w22": ["say", "/seɪ/", "v.", "说"], "w23": ["the", "/ðə/", "det.", "（特指）"], "w24": ["same", "/seɪm/", "adj.", "相同的（the same 同样的）"], "w25": ["thing", "/θɪŋ/", "n.", "事情；话（the same thing 同样的话）"], "w26": ["to", "/tə/", "prep.", "对；向"], "w27": ["all", "/ɔːl/", "pron.", "全部（all of us 我们所有人）"], "w28": ["of", "/əv/", "prep.", "（all of us 我们所有人）"], "w29": ["us", "/ʌs/", "pron.", "我们（宾格）"]}, "noteOf": {"0": "w0", "1": "w1", "2": "w2", "3": "w3", "4": "w4", "5": "w5", "6": "w6", "7": "w7", "8": "w8", "9": "w9", "10": "w10", "11": "w11", "12": "w12", "13": "w13", "14": "w14", "15": "w15", "16": "w16", "17": "w17", "18": "w18", "19": "w19", "20": "w20", "21": "w21", "22": "w22", "23": "w23", "24": "w24", "25": "w25", "26": "w26", "27": "w27", "28": "w28", "29": "w29"}, "anat": {"0": [{"id": "gp", "parts": [["My grandparents", "folk"]], "kind": "trunk", "ref": "folk", "g": "我的爷爷奶奶", "gl": "主语", "ps": [0, 1]}, {"id": "have", "parts": [["have", "ink"]], "kind": "trunk", "g": "有", "gl": "谓语", "ps": [2]}, {"id": "gc", "parts": [["three grandchildren:", "ink"]], "kind": "trunk", "g": "三个孙辈", "gl": "宾语", "ps": [3, 4]}, {"id": "who", "parts": [["Sam, my cousin Lucy, and ", "ink"], ["me", "bal"], [".", "ink"]], "kind": "mod", "head": "gc", "ref": "bal", "q": "Who are they? 是哪三个？", "g": "Sam、我的堂（表）姐妹 Lucy 和我", "gl": "同位语（冒号后面列出是哪三个孙辈）", "ps": [5, 6, 7, 8, 9, 10]}], "1": [{"id": "they", "parts": [["They", "folk"]], "kind": "trunk", "ref": "folk", "g": "他们（爷爷奶奶）", "gl": "主语", "ps": [11]}, {"id": "say", "parts": [["often say", "ink"]], "kind": "trunk", "g": "经常说", "gl": "谓语（often 经常）", "ps": [12, 13]}, {"id": "what", "parts": [["I’m", "bal"], [" their favourite grandchild,", "ink"]], "kind": "mod", "head": "say", "ref": "bal", "q": "Say what? 说什么？", "g": "我是他们最喜欢的孙辈", "gl": "宾语从句（say 说的内容；前面省略了 that）", "ps": [14, 15, 16, 17]}, {"id": "but", "parts": [["but ", "ink"], ["I", "bal"], [" think they say the same thing to all of ", "ink"], ["us", "bal"], ["!", "ink"]], "kind": "next", "ref": "bal", "q": "But? 转折：可是呢？", "g": "但是我觉得他们对我们每个人都这么说！", "gl": "并列分句（but 表示转折）", "ps": [18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]}]}, "marks": [[["under", [3, 4]], ["under", [6, 7, 8]]], [["box", [12]], ["under", [15, 16, 17]], ["box", [18]], ["under", [23, 24, 25]], ["under", [27, 28, 29]]]], "actors": {"folk": ["grandparents", [1], "grandparents"], "bal": ["lily", [10], "me"]}, "routes": {"folk": {"4": "three grandchildren", "17": "their favourite grandchild", "25": "the same thing"}, "bal": {"8": "my cousin Lucy", "29": "all of us"}}, "key": "p3", "words": [{"w": "My", "b": [229, 1680, 272, 1723], "pg": 40, "s": 0.0, "e": 0.7}, {"w": "grandparents", "b": [278, 1680, 459, 1723], "pg": 40, "s": 0.7, "e": 1.18}, {"w": "have", "b": [465, 1680, 530, 1723], "pg": 40, "s": 1.18, "e": 1.56}, {"w": "three", "b": [536, 1680, 609, 1723], "pg": 40, "s": 1.56, "e": 1.88}, {"w": "grandchildren:", "b": [615, 1680, 812, 1723], "pg": 40, "s": 1.88, "e": 2.46}, {"w": "Sam,", "b": [818, 1680, 884, 1723], "pg": 40, "s": 3.06, "e": 3.56}, {"w": "my", "b": [891, 1680, 932, 1723], "pg": 40, "s": 3.82, "e": 4.06}, {"w": "cousin", "b": [938, 1680, 1025, 1723], "pg": 40, "s": 4.06, "e": 4.42}, {"w": "Lucy,", "b": [1032, 1680, 1098, 1723], "pg": 40, "s": 4.42, "e": 4.8}, {"w": "and", "b": [1105, 1680, 1156, 1723], "pg": 40, "s": 5.0, "e": 5.08}, {"w": "me.", "b": [1162, 1680, 1214, 1723], "pg": 40, "s": 5.08, "e": 5.3}, {"w": "They", "b": [229, 1725, 294, 1767], "pg": 40, "s": 5.6, "e": 6.12}, {"w": "often", "b": [300, 1725, 372, 1767], "pg": 40, "s": 6.12, "e": 6.46}, {"w": "say", "b": [378, 1725, 422, 1767], "pg": 40, "s": 6.46, "e": 6.78}, {"w": "I’m", "b": [428, 1725, 470, 1767], "pg": 40, "s": 6.78, "e": 7.04}, {"w": "their", "b": [477, 1725, 541, 1767], "pg": 40, "s": 7.04, "e": 7.16}, {"w": "favourite", "b": [547, 1725, 669, 1767], "pg": 40, "s": 7.34, "e": 7.52}, {"w": "grandchild,", "b": [675, 1725, 825, 1767], "pg": 40, "s": 7.52, "e": 8.2}, {"w": "but", "b": [832, 1725, 878, 1767], "pg": 40, "s": 8.42, "e": 8.72}, {"w": "I", "b": [884, 1725, 892, 1767], "pg": 40, "s": 8.72, "e": 8.82}, {"w": "think", "b": [899, 1725, 968, 1767], "pg": 40, "s": 8.82, "e": 9.02}, {"w": "they", "b": [974, 1725, 1034, 1767], "pg": 40, "s": 9.02, "e": 9.18}, {"w": "say", "b": [1040, 1725, 1084, 1767], "pg": 40, "s": 9.18, "e": 9.42}, {"w": "the", "b": [1090, 1725, 1135, 1767], "pg": 40, "s": 9.42, "e": 9.58}, {"w": "same", "b": [1141, 1725, 1214, 1767], "pg": 40, "s": 9.58, "e": 9.88}, {"w": "thing", "b": [229, 1769, 298, 1812], "pg": 40, "s": 9.88, "e": 10.12}, {"w": "to", "b": [306, 1769, 334, 1812], "pg": 40, "s": 10.12, "e": 10.32}, {"w": "all", "b": [342, 1769, 373, 1812], "pg": 40, "s": 10.32, "e": 10.56}, {"w": "of", "b": [380, 1769, 408, 1812], "pg": 40, "s": 10.56, "e": 10.66}, {"w": "us!", "b": [416, 1769, 457, 1812], "pg": 40, "s": 10.66, "e": 10.92}], "page": 40, "file": "p3.m4a"},
};
// PARA>>
const IS5 = (k) => k === 'p5' && !PARA_DATA.p5 && !!PARA_DATA.p6;          // 肖邦第 5 段走自己的老路；别的课全部走通用的段落数据
const PKEYS = (PARA_DATA.p6 && !PARA_DATA.p5 ? [...Object.keys(PARA_DATA), 'p5'] : Object.keys(PARA_DATA)).sort((a, b) => +a.slice(1) - +b.slice(1)), NP = PKEYS.length;
const START = (() => { try { const q = new URLSearchParams(location.search).get('para'); return q && /^[1-9]$/.test(q) ? 'p' + q : 'p1'; } catch { return 'p1'; } })();          // 打开时从第几段开始（默认第 1 段；?para=5 直接到第 5 段）

export default {
  id: 'u2family',
  fig: 'Section B 1b',
  title: "Lily’s Family Photo（Lily 的全家福）",
  flow: 'explore',
  ask: "What do you like about your family?",
  need: '跟着朗读，书中间长出一座小剧场；每句读完停下来，点书上的词、点戏里的人。',
  conclusion: { crops: [{ page: 40, rect: [40, 195, 482, 660] }], quote: "My grandparents have three grandchildren: Sam, my cousin Lucy, and me.", src: "课本 · Unit 2 Section B" },

  create({ aim, prewarm }) {
    const root = new THREE.Group();
    const Wd = new THREE.Group(); root.add(Wd);          // 里面用世界的尺寸（书高 2）：第一帧按书的缩放换算
    { const full = THREE.Object3D.prototype.updateMatrixWorld;          // 每帧算两遍位置：引擎开头那遍整棵算（Wd.updateAll，照旧）；渲染器画之前那遍只算看得见的——藏着的不画，开头那遍已经算过
      const vis = (o, force) => {
        if (o !== Wd && o.updateMatrixWorld !== full) { o.updateMatrixWorld(force); return; }          // 相机这类自己改写过的，照它自己的来
        if (o.matrixAutoUpdate) o.updateMatrix();
        if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate === true) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); o.matrixWorldNeedsUpdate = false; force = true; }
        const ch = o.children; for (let i = 0, l = ch.length; i < l; i++) if (ch[i].visible) vis(ch[i], force);
      };
      Wd.updateMatrixWorld = (force) => vis(Wd, force); Wd.updateAll = () => full.call(Wd, true); }
    let dead = false, ready = false, S1 = 1; const ORIGIN = new V3();
    const now = () => performance.now() / 1000;
    const clamp01 = (x) => Math.min(1, Math.max(0, x));
    const back = (k) => { const c1 = 1.3, c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };
    const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
    const damp = (a, b, r, dt) => a + (b - a) * Math.min(1, dt * r);
    const bk = () => globalThis.__lb?.book;
    const pageAt = (page, x, y, lift = 0.002) => { const b = bk(); const w = b.pageToWorld(page, (x * b.PW) / 1450, (y * b.PH) / 2048, lift); const v = w.sub(ORIGIN); v.y = Math.max(v.y, 0.002); return v; };          // 课本页图上的一点（1450×2048 像素）→ Wd 里的坐标（相对活页摆放的原点）

    // ── 材质：每个人、每样东西各用各的；主角亮、配角退到暗处、被看低时灰，都从它本来的颜色算
    const M = (color, rough = 0.8, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra }); m.userData.base = m.color.clone(); return m; };
    const solid = (m) => { m.castShadow = true; m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; return m; };
    const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = solid(new THREE.Mesh(geo, mat)); m.position.set(x, y, z); parent.add(m); return m; };
    const joint = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    const lathe = (pts, seg = 18, p0 = 0, pl = Math.PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg, p0, pl);
    const limb = (r0, r1, len, bulge = 0) => {          // 一节胳膊/腿：从关节往下垂，上粗下细，两头圆
      const p = [];
      for (let i = 0; i <= 4; i++) { const a = (Math.PI / 2) * (1 - i / 4); p.push([r1 * Math.cos(a), -len - 0.8 * r1 * Math.sin(a)]); }
      for (let i = 1; i <= 9; i++) { const t = 1 - i / 10; p.push([r0 + (r1 - r0) * t + bulge * Math.sin(Math.PI * t), -len * t]); }
      for (let i = 0; i <= 4; i++) { const a = (Math.PI / 2) * (i / 4); p.push([r0 * Math.cos(a), 0.8 * r0 * Math.sin(a)]); }
      return lathe(p, 14);
    };
    const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    const roseTex = canvasTex(1024, 256, (x, w, h) => {          // 民间舞裙：深色裙面，裙边一圈红玫瑰、绿叶
      x.fillStyle = '#1f1c27'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#b8262d'; x.fillRect(0, h - 16, w, 9);
      const rose = (cx, cy, r) => { x.fillStyle = '#3f6a3c'; for (const a of [-0.8, 0.8, 2.5]) { x.beginPath(); x.ellipse(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.9, r * 0.8, r * 0.4, a, 0, Math.PI * 2); x.fill(); } x.fillStyle = '#c8323a'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#7e161d'; x.lineWidth = r * 0.17; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx, cy, r * (0.72 - k * 0.22), k, k + 4.3); x.stroke(); } };
      for (let i = 0; i < 9; i++) { rose(((i + 0.5) * w) / 9, h - 62, 25); rose(((i + 1) * w) / 9, h - 118, 13); }
    });
    const stripeTex = canvasTex(64, 8, (x, w, h) => { x.fillStyle = '#efe8da'; x.fillRect(0, 0, w, h); x.fillStyle = '#b52a2f'; for (let i = 0; i < 4; i++) x.fillRect(i * 16, 0, 8, h); }, [3, 1]);          // 民间男子的红白条纹裤
    const floorTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#1e2843'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)'; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(0, i * 32, w, 1.5); } });          // 舞台地板：深蓝的木条
    const keysTex = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); const n = 52, kw = w / n; x.fillStyle = '#2a2622'; for (let i = 1; i < n; i++) x.fillRect(i * kw - 0.6, 0, 1.2, h); const pat = [1, 1, 0, 1, 1, 1, 0]; for (let i = 0; i < n - 1; i++) if (pat[(i + 5) % 7]) x.fillRect((i + 1) * kw - kw * 0.3, 0, kw * 0.6, h * 0.62); });

    // ── 人：八个头高，关节一节一节能转；衣服、帽子、头发、手里的东西是关键处，做细
    const torso = (H, s) => { const p = [[0, -0.035], [s.hip * 0.85, -0.03], [s.hip, -0.004], [s.hip * 0.97, 0.035], [s.waist, 0.11], [s.chest * 0.96, 0.19], [s.chest, 0.228], [s.sho, 0.268], [s.sho * 0.8, 0.3], [s.neck * 1.5, 0.322], [s.neck, 0.333], [0, 0.336]]; const g = lathe(p.map(([r, y]) => [r * H, y * H]), 22); g.scale(1, 1, s.depth); return g; };
    const MAN = { hip: 0.066, waist: 0.058, chest: 0.074, sho: 0.08, neck: 0.022, depth: 0.66 }, WOMAN = { hip: 0.07, waist: 0.045, chest: 0.064, sho: 0.064, neck: 0.019, depth: 0.7 };
    const FACES = [];          // 画上去的脸：眼睛、眉毛、嘴、腮红，换表情、会眨眼
    const FACE_TEX = {};
    const faceTex = (e) => {
      if (FACE_TEX[e]) return FACE_TEX[e];
      const t = canvasTex(256, 216, (x, w, h) => {
        x.clearRect(0, 0, w, h); x.lineCap = 'round'; x.lineJoin = 'round';
        const ink = '#2b1d18', lip = '#8e3b30', EX = 30, EY = 88;
        const blush = (a) => { for (const sx of [-1, 1]) { const g = x.createRadialGradient(128 + sx * 44, 122, 1, 128 + sx * 44, 122, 17); g.addColorStop(0, `rgba(226,120,110,${a})`); g.addColorStop(1, 'rgba(226,120,110,0)'); x.fillStyle = g; x.fillRect(128 + sx * 44 - 18, 104, 36, 36); } };
        const dot = (rx, ry, dy = 0) => { for (const sx of [-1, 1]) { x.fillStyle = ink; x.beginPath(); x.ellipse(128 + sx * EX, EY + dy, rx, ry, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(128 + sx * EX + 2, EY + dy - ry * 0.4, Math.max(1.4, rx * 0.32), 0, 7); x.fill(); } };
        const shut = (up) => { x.strokeStyle = ink; x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); if (up) x.arc(128 + sx * EX, EY + 5, 9, Math.PI * 1.15, Math.PI * 1.85); else x.arc(128 + sx * EX, EY - 5, 9, Math.PI * 0.15, Math.PI * 0.85); x.stroke(); } };
        const brows = (lift = 0, tilt = 0) => { x.strokeStyle = ink; x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(128 + sx * (EX - 11), 58 - lift + tilt * 6); x.lineTo(128 + sx * (EX + 11), 58 - lift - tilt * 2); x.stroke(); } };
        const mouth = (kind) => {
          x.strokeStyle = lip; x.fillStyle = lip; x.lineWidth = 5;
          if (kind === 'line') { x.beginPath(); x.moveTo(116, 158); x.lineTo(140, 158); x.stroke(); }
          else if (kind === 'smile') { x.beginPath(); x.arc(128, 146, 15, Math.PI * 0.2, Math.PI * 0.8); x.stroke(); }
          else if (kind === 'open') { x.beginPath(); x.moveTo(110, 150); x.quadraticCurveTo(128, 182, 146, 150); x.closePath(); x.fill(); x.fillStyle = '#d97f74'; x.beginPath(); x.ellipse(128, 164, 8, 4, 0, 0, 7); x.fill(); }
          else if (kind === 'o') { x.beginPath(); x.ellipse(128, 160, 7, 9, 0, 0, 7); x.fill(); }
          else if (kind === 'down') { x.beginPath(); x.arc(128, 174, 14, Math.PI * 1.22, Math.PI * 1.78); x.stroke(); }
          else if (kind === 'soft') { x.beginPath(); x.arc(128, 150, 11, Math.PI * 0.28, Math.PI * 0.72); x.stroke(); }
        };
        const E = {
          neutral: () => { dot(6.5, 8.5); brows(); mouth('soft'); },
          blink: () => { shut(false); brows(); mouth('soft'); },
          listen: () => { dot(6.5, 8.5); brows(4, 0.6); mouth('line'); },
          smile: () => { dot(6.5, 8); brows(2); mouth('smile'); blush(0.45); },
          joy: () => { shut(true); brows(5); mouth('open'); blush(0.6); },
          surprise: () => { dot(8, 10.5); brows(10); mouth('o'); },
          sad: () => { dot(5.5, 7, 2); brows(2, -1.6); mouth('down'); },
          focus: () => { shut(false); brows(0); mouth('soft'); },
          proud: () => { dot(6.5, 5, 2); x.strokeStyle = ink; x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(128 + sx * (EX - 9), EY - 3); x.lineTo(128 + sx * (EX + 9), EY - 3); x.stroke(); } brows(-2, 0.4); mouth('line'); },
          sing: () => { shut(false); brows(4); mouth('o'); blush(0.35); },
        };
        (E[e] || E.neutral)();
      });
      return (FACE_TEX[e] = t);
    };
    const setFace = (P, e) => { if (!P || !P.faceM) return; P.face = e; if (!P.blinkNow) P.faceM.map = faceTex(e); };
    const exprTo = (P, e) => { if (!P || !P.faceM || P.face === e) return; P.faceM.map = faceTex('blink'); P.blinkNow = false; clearTimeout(P.faceT); P.faceT = setTimeout(() => { P.face = e; P.faceM.map = faceTex(e); }, 110); };          // 换表情：先眨一下眼（不是一帧硬切）
    const faceTick = (dt) => { for (const P of FACES) { if (!P.root.visible) continue; P.blinkT = (P.blinkT ?? 1 + Math.random() * 3) - dt; const can = !['joy', 'focus', 'sing'].includes(P.face); if (P.blinkNow) { if (P.blinkT < 0) { P.blinkNow = false; P.faceM.map = faceTex(P.face); P.blinkT = 2 + Math.random() * 3.5; } } else if (P.blinkT < 0 && can) { P.blinkNow = true; P.faceM.map = faceTex('blink'); P.blinkT = 0.13; } else if (P.blinkT < 0) P.blinkT = 1.5; } };
    const body = (H, L, shX) => {
      const P = { H, root: new THREE.Group(), upperLen: 0.165 * H, foreLen: 0.15 * H };
      const hips = (P.hips = joint(P.root, 0, 0.5 * H, 0));
      P.thigh = []; P.shin = []; P.sh = []; P.el = []; P.hand = [];
      for (const s of [-1, 1]) {
        const th = joint(hips, s * 0.04 * H, 0, 0); mesh(limb(0.037 * H, 0.028 * H, 0.235 * H, 0.004 * H), L.thigh, th);
        const sn = joint(th, 0, -0.235 * H, 0); mesh(limb(0.028 * H, 0.02 * H, 0.215 * H, 0.004 * H), L.shin, sn);
        const ft = mesh(new THREE.SphereGeometry(0.027 * H, 12, 8), L.foot, sn, 0, -0.232 * H, 0.02 * H); ft.scale.set(0.8, 0.5, 1.8);
        P.thigh.push(th); P.shin.push(sn);
      }
      const spine = (P.spine = joint(hips, 0, 0, 0));
      mesh(torso(H, L.shape), L.torso, spine);
      const neck = (P.neck = joint(spine, 0, 0.315 * H, 0)); neck.rotation.order = 'YXZ';
      mesh(limb(0.02 * H, 0.022 * H, 0.05 * H), L.skin, neck, 0, 0.05 * H, 0);
      const head = (P.head = joint(neck, 0, 0.085 * H, 0));
      const sk = mesh(new THREE.SphereGeometry(0.058 * H, 22, 16), L.skin, head); sk.scale.set(0.9, 1.12, 0.98);
      const nose = mesh(new THREE.ConeGeometry(0.009 * H, 0.024 * H, 6), L.skin, head, 0, -0.006 * H, 0.056 * H); nose.rotation.x = Math.PI / 2;
      { const fm = new THREE.MeshStandardMaterial({ map: faceTex('neutral'), transparent: true, alphaTest: 0.35, roughness: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); fm.userData.inkKeepTextures = true; fm.userData.base = new THREE.Color(1, 1, 1); const fc = mesh(new THREE.SphereGeometry(0.0592 * H, 28, 20, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.75, 1.5), fm, head); fc.scale.set(0.9, 1.12, 0.98); fc.userData.noOutline = true; fc.userData.noFrame = true; fc.raycast = () => {}; fc.renderOrder = 2; P.faceM = fm; P.face = 'neutral'; FACES.push(P); head.scale.setScalar(1.22); }          // 画上去的脸（会换表情、会眨眼）；头稍大一点，投屏也看得清表情          // 眼睛、眉毛：脸是关键处，不能是一张白板
      for (const s of [-1, 1]) {
        const sj = joint(spine, s * shX * H, 0.285 * H, 0); mesh(limb(0.024 * H, 0.019 * H, 0.165 * H, 0.002 * H), L.upper, sj);
        const ej = joint(sj, 0, -0.165 * H, 0); mesh(limb(0.018 * H, 0.014 * H, 0.15 * H, 0.002 * H), L.fore, ej);
        const hj = joint(ej, 0, -0.15 * H, 0); const hd = mesh(new THREE.SphereGeometry(0.017 * H, 10, 8), L.skin, hj, 0, -0.014 * H, 0); hd.scale.set(0.75, 1.4, 0.55);
        P.sh.push(sj); P.el.push(ej); P.hand.push(hj);
      }
      return P;
    };
    const hairCap = (P, mat, k = 1) => { const c = mesh(new THREE.SphereGeometry(0.061 * P.H * k, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), mat, P.head, 0, 0.004 * P.H, -0.005 * P.H); c.scale.set(0.94, 1.12, 1.0); c.rotation.x = -0.38; return c; };
    const pleat = (geo, H, len, k = 0.07, n = 11) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = clamp01(-y / len), a = Math.atan2(x, z), f = 1 + k * t * Math.sin(n * a); p.setX(i, x * f); p.setZ(i, z * f); } geo.computeVertexNormals(); return geo; };
    const skirtGeo = (H, top, r0, r1, len, wave) => { const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push([(r0 + (r1 - r0) * Math.pow(t, 0.8)) * H, -t * len * H]); } prof.reverse(); return pleat(lathe(prof, 48), H, len * H, wave); };

    const figure = (kind, H, o = {}) => {
      const mats = [];
      const mk = (c, r = 0.82, e = {}) => { const m = M(c, r, e); mats.push(m); return m; };
      const woman = kind === 'folkWoman' || kind === 'nobleWoman', folk = kind === 'folkMan' || kind === 'folkWoman', gent = kind === 'nobleMan' || kind === 'chopin';
      const skin = mk(0xe6bf9c, 0.62), shirt = mk(0xefe9dd, 0.9), boot = mk(0x1a1614, 0.45);
      const coat = gent ? mk(o.coat ?? 0x1e2740, 0.72) : kind === 'nobleWoman' ? mk(o.gown ?? 0x26365c, 0.6) : null;
      const pants = kind === 'folkMan' ? mk(0xffffff, 0.88, { map: stripeTex }) : kind === 'folkWoman' ? mk(0xece6da, 0.9) : mk(kind === 'chopin' ? 0x4a4a52 : 0x353740, 0.8);
      const L = { thigh: pants, shin: folk ? boot : pants, foot: boot, torso: coat || shirt, upper: coat || shirt, fore: kind === 'nobleWoman' ? mk(0xf3efe6, 0.85) : coat || shirt, skin, eye: mk(0x2a1d16, 0.5), shape: woman ? WOMAN : MAN };
      const P = body(H, L, woman ? 0.077 : 0.09);
      P.mats = mats; P.kind = kind; if (P.faceM) mats.push(P.faceM); for (const m of mats) m.userData.inkFg = true;
      const hair = mk(o.hair ?? 0x3a2518, 0.92);
      const red = mk(0xbd272d, 0.68);
      if (kind === 'folkMan') {
        const vest = mk(0x1c1a21, 0.72); vest.side = THREE.DoubleSide;
        mesh(lathe([[0.071, 0.0], [0.064, 0.08], [0.077, 0.18], [0.08, 0.232], [0.073, 0.272]].map(([r, y]) => [r * H, y * H]), 22, 0.5, Math.PI * 2 - 1.0), vest, P.spine).scale.z = 0.72;          // 黑背心，前面敞开露出白衬衫
        for (const s of [-1, 1]) { const pf = mesh(new THREE.SphereGeometry(0.034 * H, 14, 10), shirt, P.sh[s < 0 ? 0 : 1], 0, -0.05 * H, 0); pf.scale.set(1, 1.5, 1); const cu = mesh(new THREE.SphereGeometry(0.024 * H, 12, 8), shirt, P.el[s < 0 ? 0 : 1], 0, -0.12 * H, 0); cu.scale.set(1, 1.2, 1); }          // 宽袖子
        const sash = mesh(new THREE.TorusGeometry(0.064 * H, 0.012 * H, 8, 28), red, P.spine, 0, 0.03 * H, 0); sash.rotation.x = Math.PI / 2; sash.scale.set(1, 0.74, 1.7);          // 红腰带
        const tail = (P.sash = joint(P.spine, 0.05 * H, 0.03 * H, 0.025 * H)); for (const dx of [0, 0.014]) { const b = mesh(new THREE.BoxGeometry(0.018 * H, 0.13 * H, 0.004 * H), red, tail, dx * H, -0.065 * H, 0); b.rotation.z = dx ? 0.12 : -0.05; }
        hairCap(P, hair);
        const hatM = mk(0x161419, 0.55), hat = (P.hat = joint(P.head, 0, 0.048 * H, -0.004 * H)); hat.rotation.x = -0.1;
        mesh(new THREE.CylinderGeometry(0.09 * H, 0.092 * H, 0.007 * H, 30), hatM, hat);
        mesh(new THREE.CylinderGeometry(0.05 * H, 0.056 * H, 0.052 * H, 24), hatM, hat, 0, 0.028 * H, 0);
        mesh(new THREE.CylinderGeometry(0.0568 * H, 0.0578 * H, 0.013 * H, 24), red, hat, 0, 0.011 * H, 0);
        if (o.feather) { const fw = mk(0xf3eee4, 0.9); for (const [m, x, rz, len] of [[fw, -0.035, 0.55, 0.15], [red, -0.045, 0.85, 0.12]]) { const f = mesh(new THREE.ConeGeometry(0.012 * H, len * H, 6), m, hat, x * H, 0.05 * H, -0.02 * H); f.scale.z = 0.3; f.rotation.set(-0.45, 0, rz); } }
      } else if (kind === 'folkWoman') {
        const bod = mk(0x1b1920, 0.65);
        mesh(lathe([[0, 0.02], [0.073, 0.022], [0.05, 0.1], [0.05, 0.125], [0.066, 0.19], [0.068, 0.214], [0, 0.216]].map(([r, y]) => [r * H, y * H]), 22), bod, P.spine).scale.z = 0.74;          // 黑色紧身背心，胸口以上是白衬衫
        const trim = mesh(new THREE.TorusGeometry(0.068 * H, 0.004 * H, 6, 28), red, P.spine, 0, 0.212 * H, 0); trim.rotation.x = Math.PI / 2; trim.scale.y = 0.75;
        for (const s of [0, 1]) { const pf = mesh(new THREE.SphereGeometry(0.036 * H, 14, 10), shirt, P.sh[s], 0, -0.035 * H, 0); pf.scale.set(1, 1.25, 1); }          // 泡泡袖
        const skirt = (P.skirt = joint(P.hips, 0, 0.1 * H, 0));
        const skm = mk(0xffffff, 0.86, { map: roseTex }); skm.side = THREE.DoubleSide;
        const pet = mk(0xf4f0e7, 0.92); pet.side = THREE.DoubleSide;
        mesh(skirtGeo(H, 0, 0.056, 0.205, 0.37, 0.05), pet, skirt, 0, -0.012 * H, 0);          // 白衬裙，裙边露一点
        mesh(skirtGeo(H, 0, 0.055, 0.2, 0.36, 0.07), skm, skirt);
        hairCap(P, hair);
        const br = (P.braid = joint(P.head, 0, -0.012 * H, -0.05 * H));
        for (let i = 0; i < 8; i++) { const k = i / 7, bb = mesh(new THREE.SphereGeometry(0.0135 * H * (1 - k * 0.3), 10, 8), hair, br, 0, -k * 0.21 * H, -Math.sin(k * Math.PI) * 0.018 * H); bb.scale.set(1, 1.35, 0.9); }          // 一根长辫子（一节一节编起来的）
        for (const s of [-1, 1]) { const rb = mesh(new THREE.BoxGeometry(0.013 * H, 0.08 * H, 0.003 * H), red, br, s * 0.008 * H, -0.25 * H, -0.01 * H); rb.rotation.z = s * 0.28; }          // 辫梢的红丝带
        const fl = mk(0xe6b23a, 0.7);
        for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35; mesh(new THREE.SphereGeometry((i % 2 ? 0.012 : 0.014) * H, 10, 8), i % 2 ? fl : red, P.head, Math.sin(a) * 0.054 * H, 0.046 * H, Math.cos(a) * 0.036 * H - 0.006 * H); }          // 头上一圈小花
      } else if (kind === 'nobleMan' || kind === 'chopin') {
        for (const s of [-1, 1]) { const t = mesh(new THREE.BoxGeometry(0.056 * H, 0.32 * H, 0.008 * H), coat, P.hips, s * 0.03 * H, -0.14 * H, -0.047 * H); t.rotation.set(0.1, 0, s * 0.07); }          // 燕尾服的后摆（长一点，黑的一大块）
        const front = mesh(new THREE.BoxGeometry(0.066 * H, 0.1 * H, 0.004 * H), shirt, P.spine, 0, 0.262 * H, 0.046 * H); front.rotation.x = -0.12;          // 白衬衫的前胸（大一块白，和黑衣服分得开）
        const col = mesh(new THREE.TorusGeometry(0.024 * H, 0.007 * H, 6, 18), shirt, P.spine, 0, 0.318 * H, 0.003 * H); col.rotation.x = Math.PI / 2;          // 立领
        if (kind === 'chopin') {
          const tie = mk(0x121014, 0.5);
          for (const s of [-1, 1]) { const w = mesh(new THREE.SphereGeometry(0.016 * H, 10, 8), tie, P.spine, s * 0.016 * H, 0.3 * H, 0.046 * H); w.scale.set(1.2, 0.7, 0.5); }          // 黑领结
          mesh(new THREE.SphereGeometry(0.008 * H, 8, 6), tie, P.spine, 0, 0.3 * H, 0.05 * H);
          hairCap(P, hair, 1.04);
          for (const s of [-1, 1]) { const v = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, s * 0.045 * H, 0.0, -0.01 * H); v.scale.set(0.7, 1.15, 1.1); }          // 往两边蓬的头发
          const q = mesh(new THREE.SphereGeometry(0.03 * H, 12, 10), hair, P.head, 0.012 * H, 0.052 * H, 0.02 * H); q.scale.set(1.9, 0.8, 1.35);
          const fl = mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0.022 * H, 0.04 * H, 0.046 * H); fl.scale.set(1.7, 0.55, 0.7); fl.rotation.set(0.3, 0, -0.45);          // 头发是一整团：顶上蓬起来，额前一绺斜着扫下来
          const bk = mesh(new THREE.SphereGeometry(0.034 * H, 12, 10), hair, P.head, 0, 0.01 * H, -0.04 * H); bk.scale.set(1.5, 1.2, 0.9);
        } else {
          const cr = mesh(new THREE.ConeGeometry(0.019 * H, 0.05 * H, 8), shirt, P.spine, 0, 0.29 * H, 0.043 * H); cr.rotation.x = Math.PI;          // 白领巾
          hairCap(P, hair);
          for (const s of [-1, 1]) { const v = mesh(new THREE.SphereGeometry(0.022 * H, 10, 8), hair, P.head, s * 0.05 * H, -0.01 * H, -0.012 * H); v.scale.set(0.6, 1.0, 1.0); }
        }
      } else if (kind === 'nobleWoman') {
        const skirt = (P.skirt = joint(P.hips, 0, 0.13 * H, 0));
        coat.side = THREE.DoubleSide;
        mesh(skirtGeo(H, 0, 0.052, 0.25, 0.63, 0.035), coat, skirt);          // 长裙到地
        for (const s of [0, 1]) { const pf = mesh(new THREE.SphereGeometry(0.046 * H, 14, 10), coat, P.sh[s], 0, -0.05 * H, 0); pf.scale.set(1, 1.45, 1); }          // 羊腿袖
        const neckline = mesh(new THREE.SphereGeometry(0.05 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.3), skin, P.spine, 0, 0.24 * H, 0); neckline.scale.set(1.2, 1, 0.75);          // 领口露出的肩颈
        hairCap(P, hair);
        mesh(new THREE.SphereGeometry(0.032 * H, 12, 10), hair, P.head, 0, 0.04 * H, -0.045 * H);          // 盘起来的发髻
        for (const s of [-1, 1]) { const c = mesh(new THREE.SphereGeometry(0.018 * H, 10, 8), hair, P.head, s * 0.05 * H, 0.0, 0.01 * H); c.scale.set(0.7, 1.2, 0.9); }          // 两边的卷发
      }
      P.pop = { t: -1, delay: 0 };
      P.root.scale.setScalar(0.001); P.root.visible = false;
      return P;
    };

    // ── 两节胳膊够到一个点（身子坐标里），肘往 pole 那边弯
    const _a = new V3(), _b = new V3(), _m = new THREE.Matrix4();
    const reach = (P, i, target, pole) => {
      const sj = P.sh[i], ej = P.el[i], A = P.upperLen, B = P.foreLen + 0.016 * P.H;
      const d = _a.copy(target).sub(sj.position); const D = THREE.MathUtils.clamp(d.length(), Math.abs(A - B) + 1e-4, (A + B) * 0.998); d.normalize();
      const elbow = Math.PI - Math.acos(THREE.MathUtils.clamp((A * A + B * B - D * D) / (2 * A * B), -1, 1));
      const sAng = Math.acos(THREE.MathUtils.clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1));
      const pn = _b.copy(pole).addScaledVector(d, -pole.dot(d)); if (pn.lengthSq() < 1e-8) pn.set(0, 0, 1); pn.normalize();
      const up = d.clone().multiplyScalar(Math.cos(sAng)).addScaledVector(pn, Math.sin(sAng)).normalize();          // 肩 → 肘
      const yAx = up.clone().negate(), zAx = d.clone().addScaledVector(up, -d.dot(up)).normalize(), xAx = new V3().crossVectors(yAx, zAx).normalize();
      _m.makeBasis(xAx, yAx, zAx); sj.quaternion.setFromRotationMatrix(_m); ej.rotation.set(-elbow, 0, 0);
    };
    const toLocal = (obj, w) => obj.worldToLocal(w.clone());
    const wpos = (obj, x = 0, y = 0, z = 0) => obj.localToWorld(new V3(x, y, z));

    // ── 共用动作库：每个键一个姿势，权重 0…1，可以叠（比如 { walk: 1, hold: 1 }、{ sit: 1, think: 1 }）
    //    腿：sit 坐、crouch 蹲、kneel 跪、walk 走、run 跑、climb 爬、slope 上坡（身子前倾、步子小）
    //    身子、头：lean 前倾、bow 低头、up 抬头、back 后仰（大笑、惊讶）、pant 喘、brace 顶风
    //    手：hold 双手端在胸前、carry 扛在肩上、reach 双手向上够、raise 一只手举高、cheer 双臂举成 V、wave 挥手、point 指（F.pointT 目标，TH 坐标）、
    //        push 双手向前推、pull 双手往回拉、hug 双臂环抱、clap 拍手、think 托腮、ask 摊手、talk 说话时一只手比划、touch 一只手往上伸
    //    F.lookTo：头左右转多少（弧度）
    const poseV = (x, y, z) => new V3(x, y, z), poseQ = new THREE.Quaternion();
    const poseArm = (P, i, tgt, pole, w) => { if (w <= 0.001) return; const ex0 = P.el[i].rotation.x; poseQ.copy(P.sh[i].quaternion); reach(P, i, tgt, pole); P.sh[i].quaternion.copy(poseQ.clone().slerp(P.sh[i].quaternion, Math.min(1, w))); P.el[i].rotation.x = ex0 + (P.el[i].rotation.x - ex0) * Math.min(1, w); };
    const poseLegDrop = (P) => { let l = 0; for (const i of [0, 1]) { const a = P.thigh[i].rotation.x, b = P.shin[i].rotation.x; l = Math.max(l, 0.235 * Math.cos(a) + 0.232 * Math.cos(a + b)); } return (0.467 - l) * P.H; };
    const poseSet = (F, o = {}) => { F.pz = { ...o }; F.pk ??= {}; };
    const poseTick = (F, t, dt, rate = 6) => {
      if (!F || !F.spine) return; F.pk ??= {}; F.pz ??= {}; F.lookY ??= 0; F.lookTo ??= 0;
      const K = F.pk, Z = F.pz, H = F.H; for (const q in Z) K[q] = damp(K[q] ?? 0, Z[q], rate, dt); for (const q in K) if (!(q in Z)) K[q] = damp(K[q], 0, rate, dt);
      const k = (q) => K[q] || 0;
      F.lookY = damp(F.lookY, F.lookTo, 4, dt);
      F.stepPh = (F.stepPh ?? 0) + dt * (7 * k('walk') + 12 * k('run') + 5 * k('slope') + 7 * k('climb'));
      const ph = F.stepPh, wk = Math.max(k('walk'), k('slope')), rn = k('run'), cl = k('climb');
      if (!F.walking) {
        const cr = k('crouch'), si = k('sit'), kn = k('kneel');
        for (const i of [0, 1]) { const sw = Math.sin(ph + i * Math.PI), sw2 = Math.max(0, -Math.sin(ph + i * Math.PI));
          F.thigh[i].rotation.set(-1.15 * cr - 1.5 * si - (i ? 0.2 : 1.45) * kn + sw * (0.45 * wk + 0.8 * rn) - (0.5 + 0.35 * sw) * cl - 0.25 * k('slope'), 0, 0);
          F.shin[i].rotation.set(1.95 * cr + 0.15 * si + (i ? 1.65 : 1.45) * kn + sw2 * (0.7 * wk + 1.3 * rn) + (0.7 + 0.35 * sw) * cl + 0.15 * k('slope'), 0, 0); }
        if (!F.ride) F.root.position.y = (F.baseY || 0) - poseLegDrop(F) + Math.abs(Math.cos(ph)) * (0.006 * wk + 0.02 * rn) * H;
      }
      const wob = Math.sin(t * 2.2 + H * 40), sway = Math.sin(t * 3 + H * 50);
      F.spine.rotation.set(0.62 * k('crouch') + 0.3 * k('lean') + 0.38 * k('brace') + 0.42 * k('pant') + 0.15 * cl + 0.3 * k('slope') + 0.25 * rn - 0.22 * k('pull') + 0.12 * k('kneel') + 0.05 * k('carry') + 0.2 * k('push') - 0.25 * k('back'), 0, 0.04 * wob * k('brace') + 0.04 * sway * k('talk'));
      F.neck.rotation.set(-0.45 * k('up') + 0.4 * k('bow') - 0.3 * k('reach') - 0.15 * k('crouch') - 0.2 * k('cheer') - 0.15 * k('slope') - 0.25 * k('back') + 0.12 * k('think'), F.lookY, 0);
      for (const i of [0, 1]) { const s = i ? 1 : -1; F.sh[i].rotation.set(0.05 - Math.sin(ph + i * Math.PI) * (0.4 * wk + 0.9 * rn), 0, s * 0.12); F.el[i].rotation.set(-0.25 - 0.9 * rn, 0, 0); }
      for (const i of [0, 1]) { const s = i ? 1 : -1, cph = Math.sin(t * 7 + i * Math.PI);
        poseArm(F, i, poseV(s * 0.07 * H, 0.34 * H, 0.2 * H), poseV(s, -1, 0), k('crouch'));
        poseArm(F, i, poseV(s * 0.06 * H, 0.2 * H, 0.17 * H), poseV(s, -1, 0), k('hold'));
        poseArm(F, i, poseV(s * 0.055 * H, 0.6 * H, 0.1 * H), poseV(s, -1, 0), k('reach'));
        poseArm(F, i, poseV(s * 0.06 * H, (0.52 + 0.07 * cph) * H, 0.13 * H), poseV(s, -1, 0), cl);
        poseArm(F, i, poseV(s * 0.03 * H, (0.24 + 0.05 * cph) * H, 0.2 * H), poseV(s, -1, 0), k('pull'));
        poseArm(F, i, poseV(s * 0.05 * H, 0.27 * H, 0.27 * H), poseV(s, -0.3, 0), k('push'));
        poseArm(F, i, poseV(s * 0.02 * H, 0.22 * H, 0.13 * H), poseV(s, 0.2, 0.6), k('hug'));
        poseArm(F, i, poseV(s * 0.17 * H, 0.62 * H, 0.05 * H), poseV(s, -1, 0), k('cheer'));
        poseArm(F, i, poseV(s * 0.04 * H, 0.12 * H, 0.2 * H), poseV(s, -1, 0), k('kneel'));
        poseArm(F, i, poseV(s * 0.065 * H, 0.04 * H, 0.13 * H), poseV(s, -1, 0), k('pant'));
        poseArm(F, i, poseV(s * (0.008 + 0.022 * (0.5 + 0.5 * Math.sin(t * 15))) * H, 0.28 * H, 0.14 * H), poseV(s, -1, 0), k('clap'));
        poseArm(F, i, poseV(s * 0.13 * H, 0.23 * H, 0.14 * H), poseV(s, -1, 0), k('ask'));
      }
      poseArm(F, 1, poseV(0.1 * H, 0.64 * H, 0.06 * H), poseV(1, 0, 0), k('raise'));          // 一只手举高
      { const hp = Math.max(0, Math.sin(t * 9)); poseArm(F, 1, poseV(0.08 * H, (0.36 + 0.16 * hp) * H, (0.2 - 0.06 * hp) * H), poseV(1, -0.5, 0), k('hammer')); }          // 挥锤：一只手一下下往前砸
      for (const i of [0, 1]) { const s2 = i ? 1 : -1; poseArm(F, i, poseV(s2 * 0.025 * H, (0.3 - 0.06 * k('plant')) * H, 0.16 * H), poseV(s2, -1, 0), k('plant')); }          // 插杆：双手握着往下插
      poseArm(F, 1, poseV((0.14 + 0.05 * Math.sin(t * 9)) * H, 0.58 * H, 0.05 * H), poseV(1, -0.3, 0), k('wave'));          // 挥手
      poseArm(F, 0, poseV(-0.02 * H, 0.45 * H, 0.13 * H), poseV(-1, -1, 0), k('brace')); poseArm(F, 1, poseV(0.07 * H, 0.16 * H, 0.1 * H), poseV(1, -1, 0), k('brace'));          // 顶风：一只手挡在脸前
      poseArm(F, 1, poseV(0.08 * H, 0.42 * H, 0.02 * H), poseV(1, -1, 0), k('carry'));          // 扛：一只手扶在肩上
      poseArm(F, 0, poseV(-0.11 * H, (0.27 + 0.02 * Math.sin(t * 5)) * H, 0.15 * H), poseV(-1, -1, 0), k('talk'));
      poseArm(F, 1, poseV(0.08 * H, 0.62 * H, 0.04 * H), poseV(1, -1, 0), k('touch'));
      poseArm(F, 0, poseV(-0.012 * H, 0.355 * H, 0.075 * H), poseV(-1, -1, 0), k('think')); poseArm(F, 1, poseV(0.0, 0.2 * H, 0.08 * H), poseV(1, -1, 0), k('think'));          // 托腮
      if (F.pointT && k('point') > 0.001) { F.root.updateMatrixWorld(true); poseArm(F, F.pointI ?? 1, F.spine.worldToLocal(TH.localToWorld(F.pointT.clone())), poseV(F.pointI === 0 ? -1 : 1, -1, 0), k('point')); }
    };

    // ── 道具
    const violin = (H, mats) => {
      const g = new THREE.Group(), wood = M(0x8f4518, 0.34), dark = M(0x1a1210, 0.45); mats.push(wood, dark);
      const L = 0.17 * H, w = 0.05 * H, s = new THREE.Shape();
      s.moveTo(0, -L / 2); s.bezierCurveTo(w * 1.1, -L / 2, w * 1.15, -L * 0.18, w * 0.62, -L * 0.06); s.bezierCurveTo(w * 0.5, 0, w * 0.5, L * 0.06, w * 0.62, L * 0.1); s.bezierCurveTo(w * 1.0, L * 0.22, w * 0.9, L / 2, 0, L / 2);
      s.bezierCurveTo(-w * 0.9, L / 2, -w * 1.0, L * 0.22, -w * 0.62, L * 0.1); s.bezierCurveTo(-w * 0.5, L * 0.06, -w * 0.5, 0, -w * 0.62, -L * 0.06); s.bezierCurveTo(-w * 1.15, -L * 0.18, -w * 1.1, -L / 2, 0, -L / 2);
      const bg = new THREE.ExtrudeGeometry(s, { depth: 0.014 * H, bevelEnabled: true, bevelSize: 0.003 * H, bevelThickness: 0.003 * H, bevelSegments: 2, curveSegments: 10 }); bg.translate(0, 0, -0.007 * H);
      mesh(bg, wood, g);
      mesh(new THREE.BoxGeometry(0.011 * H, 0.15 * H, 0.006 * H), dark, g, 0, L * 0.32, 0.012 * H);          // 指板
      mesh(new THREE.BoxGeometry(0.009 * H, 0.07 * H, 0.011 * H), wood, g, 0, L / 2 + 0.035 * H, 0.004 * H);
      const sc = mesh(new THREE.TorusGeometry(0.008 * H, 0.0038 * H, 6, 14), wood, g, 0, L / 2 + 0.078 * H, 0.004 * H); sc.rotation.y = Math.PI / 2;
      g.userData.len = L;
      return g;
    };
    const bowStick = (H, mats) => { const g = new THREE.Group(), m = M(0x3a2618, 0.5), hairM = M(0xf0ebe0, 0.9); mats.push(m, hairM); mesh(new THREE.CylinderGeometry(0.0024 * H, 0.0032 * H, 0.3 * H, 6), m, g, 0, 0.15 * H, 0); mesh(new THREE.CylinderGeometry(0.0012 * H, 0.0012 * H, 0.28 * H, 4), hairM, g, 0.006 * H, 0.15 * H, 0); return g; };
    const pianoShape = (Wp, Lp) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(Wp, 0); s.lineTo(Wp, Lp * 0.3); s.bezierCurveTo(Wp, Lp * 0.55, Wp * 0.45, Lp * 0.5, Wp * 0.4, Lp * 0.78); s.bezierCurveTo(Wp * 0.36, Lp * 0.96, Wp * 0.2, Lp, 0, Lp); s.lineTo(0, 0); return s; };


    // ── 小剧场：书中间稍微浮起来；地面从中间一圈圈铺开（边缘不规则，像长出来的），上面的景一样一样长起来
    const FLOAT = 0.05, R = 0.5;
    const TH = new THREE.Group(); Wd.add(TH);
    const ENV = [];          // 景的材质：跟着天色变
    const envM = (color, rough = 0.85, extra = {}) => { const m = M(color, rough, extra); ENV.push(m); return m; };
    // ── 从书页上长出来的底座：o = { rx, rz 半径；h(x, z) 高度（本地坐标，边上自动落回 0）；wob 边缘弯曲多少；seed；color；wash 晕开的颜色（null 不要）；rise 边上多宽开始抬起 }
    //    返回 Group：.top 地形本身（环境材质，跟着天色）、.wash 下面那层晕开的颜色。形状由内容决定，也可以不用底座。
    const WASH = [];          // 晕开那层的材质：夜里跟着背景一起暗
    const inkLine = (pts, w = 0.0012, color = 0x18171c) => { const curve = new THREE.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : new V3(...q))), false, 'centripetal', 0.2); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, pts.length * 6), w, 5, false), new THREE.MeshBasicMaterial({ color, toneMapped: false })); m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; return m; };          // 一道墨线（山脊、岩带边），颜色和雾灰描边一样；w 是半粗细（TH 单位）
    const pageBase = (o = {}) => {
      const rx = o.rx ?? 0.42, rz = o.rz ?? 0.32, wob = o.wob ?? 0.14, seed = o.seed ?? 1, rise = o.rise ?? 0.32, hf = o.h || (() => 0.012), NS = 120, NR = 36;
      const nz = (a) => { let v = 0; for (let k = 1; k <= 4; k++) v += Math.sin(a * (k * 2 + 1) + seed * (k * 1.7 + 0.3)) / (k * 1.6); return v; };          // 边缘：几层正弦叠成的弯曲轮廓（同一个 seed 每次一样）
      const bnd = (a) => 1 + wob * nz(a);
      const pos = [], idx = [];
      pos.push(0, hf(0, 0), 0);
      for (let r = 1; r <= NR; r++) for (let i = 0; i < NS; i++) { const a = (i / NS) * Math.PI * 2, t = r / NR, b = bnd(a), x = Math.cos(a) * rx * b * t, z = Math.sin(a) * rz * b * t, edge = (1 - THREE.MathUtils.smoothstep(t, 1 - rise, 1)); pos.push(x, Math.max(0, hf(x, z)) * edge + 0.0006 * (1 - t), z); }
      for (let i = 0; i < NS; i++) idx.push(0, 1 + ((i + 1) % NS), 1 + i);
      for (let r = 1; r < NR; r++) for (let i = 0; i < NS; i++) { const a0 = 1 + (r - 1) * NS + i, a1 = 1 + (r - 1) * NS + ((i + 1) % NS), b0 = a0 + NS, b1 = a1 + NS; idx.push(a0, a1, b1, a0, b1, b0); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const g = new THREE.Group(), top = new THREE.Mesh(geo, o.mat || envM(o.color ?? 0xc8cdd2, 0.95)); top.receiveShadow = true; top.castShadow = false; top.raycast = () => {}; top.userData.noFrame = true; top.userData.noOutline = true; g.add(top); g.top = top;
      if (o.wash !== null) {
        const wc = new THREE.Color(o.wash ?? 0xdde1e4).convertLinearToSRGB(), tex = canvasTex(512, 512, (c, w, h) => { const id = c.createImageData(w, h), d = id.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / w) * 2 - 1, v = (y / h) * 2 - 1, a = Math.atan2(v, u), r = Math.hypot(u, v) / 0.82, b = bnd(a) + 0.05 * Math.sin(a * 23 + seed), q = (1 - THREE.MathUtils.smoothstep(r, b * 0.86, b * 1.12)) * (0.85 + 0.15 * Math.sin(x * 0.13 + y * 0.07 + seed) * Math.sin(y * 0.11 - x * 0.05)), k = (y * w + x) * 4; d[k] = wc.r * 255; d[k + 1] = wc.g * 255; d[k + 2] = wc.b * 255; d[k + 3] = Math.max(0, Math.min(1, q)) * 255; } c.putImageData(id, 0, 0); });
        const wash = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2 / 0.82, rz * 2 / 0.82), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: o.washOp ?? 0.55, depthWrite: false, toneMapped: false })); WASH.push(wash.material);
        wash.rotation.x = -Math.PI / 2; wash.position.y = 0.0004; wash.renderOrder = 0; wash.raycast = () => {}; wash.userData.noFrame = true; wash.userData.noOutline = true; g.add(wash); g.wash = wash;
      }
      g.heightAt = (x, z) => { const a = Math.atan2(z / rz, x / rx), t = Math.hypot(x / rx, z / rz) / bnd(a); return t >= 1 ? 0 : Math.max(0, hf(x, z)) * (1 - THREE.MathUtils.smoothstep(t, 1 - rise, 1)); };          // 人站在地形上用
      return g;
    };
    const loader = new THREE.TextureLoader();
    const loadTex = (name, rx = 1, ry = 1) => { const t = loader.load(`/english/u7c/stage/${name}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(rx, ry); return t; };
    const grassTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#6c8c43'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const g = 95 + Math.random() * 70; x.fillStyle = `rgba(${45 + Math.random() * 45},${g},${30 + Math.random() * 28},${0.35 + Math.random() * 0.4})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.6, 2 + Math.random() * 4); } for (let i = 0; i < 70; i++) { x.fillStyle = ['#f4ecd0', '#e9c650', '#e08a9a', '#ffffff'][i % 4]; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1.3, 0, 7); x.fill(); } }, [1, 1]);
    const GU = { uGrow: { value: 0 }, uFloor: { value: 0 }, uR: { value: R }, tGrass: { value: grassTex }, tCob: { value: loadTex('cobble') }, tPar: { value: loadTex('parquet') } };
    const groundMat = envM(0xffffff, 0.9);
    groundMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP = position.xy;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGP;\nuniform float uGrow, uFloor, uR;\nuniform sampler2D tGrass, tCob, tPar;\nfloat lbH(float n) { return fract(sin(n) * 43758.5453); }\nfloat lbN(float x) { float i = floor(x), f = fract(x); return mix(lbH(i), lbH(i + 1.0), f * f * (3.0 - 2.0 * f)); }')
        .replace('#include <map_fragment>', [
          'float gr = length(vGP), ga = atan(vGP.y, vGP.x) + 3.1416;',
          'float edge = uGrow * (0.86 + 0.14 * (lbN(ga * 2.6 + 1.7) * 0.6 + lbN(ga * 8.0) * 0.4));',
          'if (gr > edge) discard;',
          'vec2 guv = vGP * 3.0;',
          'vec3 gcol = mix(texture2D(tGrass, guv * 1.3).rgb, texture2D(tCob, guv).rgb, smoothstep(uR * 0.66, uR * 0.5, gr + 0.035 * lbN(ga * 6.0)));',
          'gcol = mix(gcol, texture2D(tPar, guv * 0.8).rgb, smoothstep(uFloor + 0.015, uFloor - 0.015, gr));',
          'gcol *= mix(0.62, 1.0, smoothstep(edge, edge - min(0.035, edge * 0.25), gr));',
          'diffuseColor.rgb *= gcol;',
        ].join('\n'));
    };
    const blobTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(48,36,24,0.5)'); g.addColorStop(0.6, 'rgba(48,36,24,0.25)'); g.addColorStop(1, 'rgba(48,36,24,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const G = { grow: 0, growTo: 0, floor: 0, floorTo: 0 };
    // 立起来、沉下去的景（布景片）：从地面里长出来（竖着拉长、稍微过头再回来），沉回去时反过来
    const PIECES = [];
    const piece = (g, x, z, face = true) => { g.position.set(x, 0, z); if (face) g.rotation.y = Math.atan2(-x, -z); g.scale.set(1, 0.001, 1); g.visible = false; TH.add(g); const P = { g, t: 0, to: 0, delay: 0 }; PIECES.push(P); return P; };
    const rise = (P, delay = 0) => { if (P.to < 1) P.lay = 0; P.to = 1; P.delay = delay; P.g.visible = true; };
    const sink = (P, delay = 0) => { if (P.to > 0) { P.hold = !!P.fl && (P.fr || 0) > 0.99; P.holdT = 0; P.lay = -0.0015; } P.to = 0; P.delay = delay; };          // 旧地面先留着（压低一点点，新地面盖在它上面不闪），等新地面铺满再收
    const floorsUp = (P) => (PIECES.some((Q) => Q !== P && Q.fl && Q.to > 0 && Q.fr >= 1 && Q.area >= (P && P.area ? P.area * 0.9 : 0.6)) ? 1 : G.growTo > 0 && G.grow > G.growTo * 0.7 ? 2 : 0);          // 下一段的地面：1 = 同样大的地板铺满了（旧的直接收），2 = 圆草地长起来了（旧的缩回去）
    const splitFlats = (P) => {          // 布景里贴地的大块（地板、地毯、舞台面、广场）单独放一组：它们先从中间铺开，墙和东西再长起来
      P.fl = null; if (P === OBJ.piano || P === OBJ.salon) return;
      const g = P.g, s0 = P.s || 1, sy = g.scale.y; g.scale.set(s0, s0, s0); g.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), M = new THREE.Matrix4(), L = [];
      g.traverse((m) => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, m.matrixWorld)), w = (b.max.x - b.min.x) * s0, h = (b.max.y - b.min.y) * s0, d = (b.max.z - b.min.z) * s0; if (b.max.y * s0 < 0.02 && (w * d > 0.04 || Math.max(w, d) > 0.25)) L.push(m); });
      P.area = Math.max(0, ...L.map((m) => { const b = m.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, m.matrixWorld)); return (b.max.x - b.min.x) * (b.max.z - b.min.z) * s0 * s0; })); if (P.area < 0.3) L.length = 0;          // 只有带整块地面的布景（屋子、舞台、广场）才这样铺；小房子、电视照旧长出来
      if (L.length) { const fl = new THREE.Group(); TH.add(fl); fl.position.copy(g.position); fl.quaternion.copy(g.quaternion); fl.scale.set(s0, s0, s0); fl.updateMatrixWorld(true); for (const m of L) fl.attach(m); fl.visible = false; P.fl = fl; }
      g.scale.y = sy; P.fr = P.fr || 0;
    };
    const OBJ = { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0, ang: 0, dais: 0, daisTo: 0, chand: 0, chandTo: 0, wins: [], flames: [] };
    const cottage = () => {          // 村舍的门面：白灰墙、黑木梁、绿百叶窗、茅草屋顶
      const g = new THREE.Group(), W = 0.34, H = 0.25, D = 0.1;
      const wall = envM(0xffffff, 0.92, { map: loadTex('wall', 1.2, 1) }), timber = envM(0x4a3526, 0.8), thatch = envM(0xffffff, 0.95, { map: loadTex('thatch', 2.4, 1.2) });
      const winM = envM(0x2b3140, 0.35, { emissive: 0xffb860, emissiveIntensity: 0 }); OBJ.wins.push(winM);
      mesh(new THREE.BoxGeometry(W, H, D), wall, g, 0, H / 2, 0);
      for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.016, H, 0.016), timber, g, sx * (W / 2 - 0.006), H / 2, D / 2 + 0.002);
      mesh(new THREE.BoxGeometry(W + 0.01, 0.016, 0.018), timber, g, 0, H - 0.008, D / 2 + 0.003);
      mesh(new THREE.BoxGeometry(0.09, 0.19, 0.012), envM(0x6b4a2e, 0.7), g, -0.075, 0.095, D / 2 + 0.004);
      mesh(new THREE.BoxGeometry(0.075, 0.07, 0.008), winM, g, 0.085, 0.15, D / 2 + 0.004);
      const shut = envM(0x5f7f5a, 0.7); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.03, 0.078, 0.006), shut, g, 0.085 + sx * 0.056, 0.15, D / 2 + 0.007);
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.1) / 2, 0); rs.lineTo((D + 0.1) / 2, 0); rs.lineTo(0, 0.16); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.07, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.07) / 2, 0, 0);
      mesh(rg, thatch, g, 0, H - 0.004, 0);
      mesh(new THREE.BoxGeometry(0.04, 0.09, 0.04), envM(0x9a6b4a, 0.85), g, 0.09, H + 0.11, -0.01);          // 烟囱
      return g;
    };
    const tree = () => {          // 一棵椴树
      const g = new THREE.Group(), bark = envM(0x5b4330, 0.9), lf = [envM(0x5c8a3c, 0.85), envM(0x77a04a, 0.85), envM(0x4f7a35, 0.85)];
      mesh(lathe([[0.032, 0], [0.026, 0.08], [0.02, 0.2], [0.013, 0.3], [0, 0.31]], 10), bark, g);
      [[0, 0.34, 0, 0.13], [-0.085, 0.29, 0.03, 0.09], [0.085, 0.3, -0.02, 0.1], [0.02, 0.43, 0.02, 0.1], [-0.04, 0.37, -0.075, 0.09], [0.06, 0.38, 0.065, 0.085]].forEach(([x, y, z, r], i) => {
        const geo = new THREE.SphereGeometry(r, 16, 12), p = geo.attributes.position; for (let k = 0; k < p.count; k++) { const f = 1 + 0.12 * Math.sin(p.getX(k) * 61 + i) * Math.sin(p.getY(k) * 53) * Math.sin(p.getZ(k) * 47 + i); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * 0.88, p.getZ(k) * f); } geo.computeVertexNormals();
        mesh(geo, lf[i % 3], g, x, y, z);
      });
      return g;
    };
    const manor = () => {          // 庄园的门面：两层石墙，二楼一座阳台
      const g = new THREE.Group(), W = 0.42, H = 0.5, D = 0.1;
      const stone = envM(0xefe5d2, 0.85, { map: loadTex('wall', 1.4, 1.6) }), trim = envM(0xdcd0b8, 0.8), slate = envM(0x5d6670, 0.7);
      const winM = envM(0x2b3140, 0.3, { emissive: 0xffc070, emissiveIntensity: 0 }); OBJ.wins.push(winM);
      mesh(new THREE.BoxGeometry(W, H, D), stone, g, 0, H / 2, 0);
      mesh(new THREE.BoxGeometry(W + 0.024, 0.018, D + 0.024), trim, g, 0, H, 0);
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.04) / 2, 0); rs.lineTo((D + 0.04) / 2, 0); rs.lineTo(0, 0.09); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.02, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.02) / 2, 0, 0); const roof = mesh(rg, slate, g, 0, H + 0.009, 0);          // 屋顶（变成沙龙时收掉：阳台成了沙龙里的楼座）
      mesh(new THREE.BoxGeometry(0.085, 0.18, 0.01), envM(0x5a4030, 0.6), g, 0, 0.09, D / 2 + 0.004);
      for (const x of [-0.14, 0.14]) { mesh(new THREE.BoxGeometry(0.06, 0.1, 0.008), winM, g, x, 0.12, D / 2 + 0.004); mesh(new THREE.BoxGeometry(0.06, 0.12, 0.008), winM, g, x, 0.37, D / 2 + 0.004); }
      mesh(new THREE.BoxGeometry(0.1, 0.16, 0.008), winM, g, 0, 0.35, D / 2 + 0.004);
      const BY = 0.26, BD = 0.15, BW = 0.38, front = D / 2 + BD;
      mesh(new THREE.BoxGeometry(BW, 0.018, BD), trim, g, 0, BY, D / 2 + BD / 2);
      const belly = mesh(new THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), trim, g, 0, BY - 0.009, D / 2 + BD / 2); belly.scale.set(BW * 0.48, 0.045, BD * 0.46);
      const balG = lathe([[0, 0], [0.34, 0], [0.34, 0.07], [0.22, 0.11], [0.2, 0.2], [0.38, 0.44], [0.2, 0.7], [0.16, 0.78], [0.27, 0.84], [0.27, 0.92], [0.32, 0.94], [0.32, 1], [0, 1]].map(([r, y]) => [r * 0.02, y * 0.13]), 10);
      for (let i = 0; i < 11; i++) mesh(balG, trim, g, -BW / 2 + 0.012 + (i * (BW - 0.024)) / 10, BY + 0.009, front - 0.01);
      for (const s of [-1, 1]) for (let i = 1; i < 4; i++) mesh(balG, trim, g, s * (BW / 2 - 0.012), BY + 0.009, front - 0.01 - (i * (BD - 0.02)) / 3);
      mesh(new THREE.BoxGeometry(BW, 0.012, 0.02), trim, g, 0, BY + 0.145, front - 0.01);
      for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.02, 0.012, BD), trim, g, s * (BW / 2 - 0.012), BY + 0.145, D / 2 + BD / 2);
      return { g, BY, front, rail: BY + 0.151, roof };
    };
    const salon = () => {          // 沙龙的后墙：一段弧墙，奶油色墙板、金色线脚、两扇高窗
      const g = new THREE.Group(), panel = envM(0xf3e8d6, 0.7), gold = envM(0xc9a24a, 0.32, { metalness: 0.6 }), glass = envM(0xa8bccc, 0.15, { emissive: 0xffe6b8, emissiveIntensity: 0.25 });
      const RW = 0.43, a0 = Math.PI * 0.92, a1 = Math.PI * 1.58, H = 0.46, n = 5;
      for (let i = 0; i < n; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / n, segW = ((a1 - a0) / n) * RW * 1.04, seg = new THREE.Group();
        seg.position.set(Math.cos(a) * RW, 0, Math.sin(a) * RW); seg.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); g.add(seg);
        mesh(new THREE.BoxGeometry(segW, H, 0.022), panel, seg, 0, H / 2, 0);
        mesh(new THREE.BoxGeometry(segW, 0.02, 0.03), gold, seg, 0, H, 0.004); mesh(new THREE.BoxGeometry(segW, 0.04, 0.026), panel, seg, 0, 0.02, 0.004);
        if (i % 2) { const ws = new THREE.Shape(), ww = segW * 0.32; ws.moveTo(-ww, 0); ws.lineTo(ww, 0); ws.lineTo(ww, 0.24); ws.absarc(0, 0.24, ww, 0, Math.PI, false); ws.closePath(); const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.004, bevelEnabled: false, curveSegments: 16 }); mesh(wg, glass, seg, 0, 0.08, 0.012); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.008, 0.26, 0.012), gold, seg, sx * ww, 0.2, 0.014); }
        else for (const [w2, h2, y2] of [[segW * 0.62, 0.2, 0.26], [segW * 0.62, 0.1, 0.1]]) { for (const sy of [-1, 1]) mesh(new THREE.BoxGeometry(w2, 0.006, 0.006), gold, seg, 0, y2 + (sy * h2) / 2, 0.013); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.006, h2, 0.006), gold, seg, (sx * w2) / 2, y2, 0.013); }
      }
      return g;
    };
    const chandelier = () => {          // 吊灯：一圈金环、八支蜡烛，烛光是真的光
      const g = new THREE.Group(), gold = envM(0xd4af55, 0.3, { metalness: 0.7 }), wax = envM(0xfff6e0, 0.5);
      const ring = mesh(new THREE.TorusGeometry(0.075, 0.005, 8, 48), gold, g); ring.rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.3, 6), gold, g, 0, 0.15, 0); mesh(new THREE.SphereGeometry(0.014, 12, 10), gold, g, 0, -0.01, 0);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 6), wax, g, Math.cos(a) * 0.075, 0.013, Math.sin(a) * 0.075); const f = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf80, transparent: true, opacity: 0, toneMapped: false })); f.position.set(Math.cos(a) * 0.075, 0.03, Math.sin(a) * 0.075); f.raycast = () => {}; f.userData.noFrame = true; g.add(f); OBJ.flames.push(f); }
      return g;
    };

    // ── 光圈：戏里和书上那几个字同一种颜色的光——字和东西靠颜色对上，不拉线
    const ringTex = canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.62, 'rgba(255,255,255,0.14)'); g.addColorStop(0.82, 'rgba(255,255,255,0.95)'); g.addColorStop(0.9, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const RINGS = {};
    const ringOn = (key, parent, x, y, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, color: REFS[key].hex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.setScalar(r * 2); m.raycast = () => {}; m.userData.noFrame = true; parent.add(m); RINGS[key] = { m, r, hold: 0, holdTo: 0, pulse: -1 }; };
    const pulseRing = (key) => { if (RINGS[key]) RINGS[key].pulse = 0; };
    const WAVE = { m: null, t: -1, hit: false };          // caused：从钢琴推出去的一圈暖光的波

    // ── 书上：一张贴在第 5 段上的透明纸（荧光笔、各人的颜色、停下来时的铅笔记号、点到的词）
    const boxOf = (p) => (PIECE[p] ? PIECE[p].b : WORDS.words[p]?.b ?? [0, 0, 0, 0]);
    const startOf = (p) => (PIECE[p] ? PIECE[p].s : WORDS.words[p]?.s ?? 1e9);
    const endOf = (p) => (PIECE[p] ? PIECE[p].e : WORDS.words[p]?.e ?? 1e9);
    const sentOf = (p) => { const i = typeof p === 'string' ? 16 : p, k = SENT.findIndex(([a, b]) => i >= a && i <= b); return k < 0 ? 0 : k; };
    let ORDER = CHUNKS.flat();          // 朗读的先后
    const refOf = (p) => { for (const k in REFS) for (const sp of REFS[k].spans) if (sp.includes(p)) return k; return null; };
    let X0 = 150, Y0 = 1384, X1 = 1300, Y1 = 1604, OVPAGE = LEFT; const CS = 2;          // 透明纸盖住第 5 段（页图像素），画布 2 倍
    const ov = document.createElement('canvas'); ov.width = (X1 - X0) * CS; ov.height = (Y1 - Y0) * CS; const og = ov.getContext('2d');
    let ovTex = new THREE.CanvasTexture(ov); ovTex.colorSpace = THREE.SRGBColorSpace; ovTex.anisotropy = 8;
    let overlay = null;
    const OV = { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null, sig: '' };
    const lines = (pieces) => { const out = []; for (const p of pieces) { const b = boxOf(p), L = out.find((l) => Math.abs(l.y0 - b[1]) < 10); if (L) { L.x0 = Math.min(L.x0, b[0]); L.x1 = Math.max(L.x1, b[2]); } else out.push({ x0: b[0], x1: b[2], y0: b[1], y1: b[3] }); } return out; };
    const P2 = (x, y) => [(x - X0) * CS, (y - Y0) * CS];
    const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
    const mark = (pieces, color, alpha) => { og.globalAlpha = alpha; og.fillStyle = color; for (const l of lines(pieces)) { const [x, y] = P2(l.x0 - 4, l.y0 + 5), [x2, y2] = P2(l.x1 + 4, l.y1 - 3); rrect(og, x, y, x2 - x, y2 - y, 7 * CS); og.fill(); } og.globalAlpha = 1; };
    const pencil = (pts, { dash = null, w = 2.2 } = {}) => { og.save(); og.strokeStyle = '#46567a'; og.globalAlpha = 0.85; og.lineWidth = w * CS; og.lineCap = 'round'; og.lineJoin = 'round'; if (dash) og.setLineDash(dash.map((d) => d * CS)); og.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = P2(x, y); if (i) og.lineTo(px, py); else og.moveTo(px, py); }); og.stroke(); og.restore(); };
    const under = (pieces, dy = 0, opt) => { for (const l of lines(pieces)) { const y = l.y1 - 6 + dy, pts = []; for (let x = l.x0; x < l.x1; x += 12) pts.push([x, y + Math.sin(x * 0.07) * 0.8]); pts.push([l.x1, y]); pencil(pts, opt); } };
    const boxAround = (pieces, opt) => { for (const l of lines(pieces)) pencil([[l.x0 - 5, l.y0 + 6], [l.x1 + 5, l.y0 + 6], [l.x1 + 5, l.y1 - 4], [l.x0 - 5, l.y1 - 4], [l.x0 - 5, l.y0 + 6]], opt); };
    const hook = (fromP, toP) => { const a = boxOf(fromP), b = boxOf(toP), x0 = a[0] + 6, x1 = (b[0] + b[2]) / 2, y = Math.min(a[1], b[1]) + 5, pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push([x0 + (x1 - x0) * u, y - Math.sin(u * Math.PI) * 21]); } pencil(pts); pencil([[x1 - 6, y - 6], [x1, y + 1], [x1 + 6, y - 6]]); };          // 从 that 勾回它说明的那个词
    const nReadRefs = () => { let n = 0; for (const k in REFS) for (const sp of REFS[k].spans) if (startOf(sp[0]) <= OV.readT + 0.01) n++; return n; };
    const drawOverlay = () => {
      og.clearRect(0, 0, ov.width, ov.height);
      for (const k in REFS) for (const sp of REFS[k].spans) if (startOf(sp[0]) <= OV.readT + 0.01) mark(sp, REFS[k].color, OV.sel === k ? 0.55 : OV.sel ? 0.14 : 0.3);          // 说到谁，谁的颜色（读到了才有）
      if (OV.chunk >= 0 && OV.upto != null) { const C = CHUNKS[OV.chunk]; mark(C.slice(0, C.indexOf(OV.upto) + 1), '#ffc93a', 0.42); }          // 荧光笔：正在读的这一组
      if (OV.marks >= 0 && !IS5(CUR)) for (const m of (PARA_DATA[CUR].marks[OV.marks] || [])) { if (m[0] === 'under') under(m[1]); else if (m[0] === 'hook') hook(m[1], m[2]); else if (m[0] === 'box') boxAround(m[1], m[2] ? { dash: [5, 4] } : undefined); }          // 别的段：每句读完的铅笔记号
      if (IS5(CUR) && OV.marks === 0) { under([8, 9, 10, 11, 12, 13]); hook(8, 5); boxAround([17, 18, 19], { dash: [5, 4] }); }          // 第一句：定语从句勾回 a kind of music；被动 was seen as
      if (IS5(CUR) && OV.marks === 1) { boxAround([24]); boxAround([26]); }          // 第二句：But 转过来；became
      if (IS5(CUR) && OV.marks === 2) { under([33, 34, 35, 36, 37, 38]); boxAround([39]); under([40, 41, 42, 43, 44, 45, 46, 47, 48]); under([19, 20, 21, 22, 23]); under([19, 20, 21, 22, 23], 4, { w: 1.6 }); under([44, 45, 46, 47, 48], 4, { w: 1.6 }); }          // 第三句：原因 caused 结果；两处 as 对上
      for (const [si, last] of SENT.map((x, i) => [i, x[1]])) if (ANAT5[si] && endOf(last) <= OV.readT + 0.05) { const b = boxOf(last), [x, y] = P2(b[2] + 2, b[1] + 4); og.save(); og.font = `${24 * CS}px serif`; og.textBaseline = 'top'; og.shadowColor = 'rgba(255,196,80,0.95)'; og.shadowBlur = 9 * CS; og.fillStyle = '#d18f12'; og.fillText('✦', x, y); og.restore(); }          // 句末的 ✦：点它把这一句拆开
      if (OV.tap) for (const l of lines(OV.tap)) { const [x, y] = P2(l.x0 - 6, l.y0 + 3), [x2, y2] = P2(l.x1 + 6, l.y1 - 1); og.save(); og.strokeStyle = '#b23a2e'; og.globalAlpha = 0.9; og.lineWidth = 2.4 * CS; rrect(og, x, y, x2 - x, y2 - y, 8 * CS); og.stroke(); og.restore(); }
      ovTex.needsUpdate = true;
    };
    const syncOverlay = () => { const sig = [CUR, nReadRefs(), SENT.map((x) => x[1]).filter((l) => endOf(l) <= OV.readT + 0.05).length, OV.chunk, OV.upto, OV.marks, OV.tap ? OV.tap.join(',') : '', OV.sel].join('|'); if (sig !== OV.sig) { OV.sig = sig; drawOverlay(); panelSync(); } };
    const gridGeo = (x0, y0, x1, y1, nx, ny, lift) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny; pos.push(...pageAt(OVPAGE, x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, lift).toArray()); uv.push(u, 1 - v); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
    const pieceAt = (px, py) => { for (const p of ORDER) { const b = boxOf(p); if (px >= b[0] - 3 && px <= b[2] + 3 && py >= b[1] && py <= b[3]) return p; } return null; };

    // ── 光：一束暖光跟着这一刻的主角走；天色（下午、黄昏、烛光）把整座小剧场的颜色一起带过去
    const spot = new THREE.SpotLight(0xffc27a, 0, 0, 0.3, 0.85, 0);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.006; spot.shadow.camera.near = 0.5; spot.shadow.camera.far = 4.5;
    Wd.add(spot, spot.target);
    const candle = new THREE.PointLight(0xffc27a, 0, 1.3, 2); Wd.add(candle);          // 吊灯的烛光（先放好、不亮，免得中途加灯卡一下）
    const SP = { at: new V3(), follow: null, I: 0, Ito: 0, ang: 0.3, angTo: 0.3, off: new V3(0.35, 1.75, 0.8) };
    const MOODS = { day: [1, 1, 1], dusk: [0.6, 0.64, 0.82], candle: [1.0, 0.86, 0.72], gold: [1.0, 0.9, 0.78], dim: [0.52, 0.46, 0.42], night: [0.34, 0.4, 0.62], dawn: [0.86, 0.8, 0.9] };
    const SKYS = { day: [[1, 1, 1], [1, 1, 1], 0], dusk: [[1.0, 0.88, 0.8], [0.8, 0.68, 0.66], 0.35], dawn: [[0.97, 0.94, 1.0], [0.84, 0.84, 0.97], 0.15], night: [[0.6, 0.65, 0.8], [0.29, 0.33, 0.45], 1], candle: [[1, 0.92, 0.82], [0.8, 0.72, 0.64], 0.3], gold: [[1, 0.95, 0.85], [0.95, 0.88, 0.76], 0], dim: [[0.78, 0.74, 0.72], [0.56, 0.52, 0.5], 0.3] };          // 雾灰里的天色：[前景, 背景, 远处沉进夜色的程度]。夜里前景暗得少、背景暗得多，发光的不变
    const SKY = { on: false, f: new THREE.Color(1, 1, 1), b: new THREE.Color(1, 1, 1), far: 0, fT: new THREE.Color(1, 1, 1), bT: new THREE.Color(1, 1, 1) }, ONE3 = new THREE.Color(1, 1, 1), FARN = new THREE.Color(0x232c40), FARX = new THREE.Color();
    const MOOD = new THREE.Color(1, 1, 1), MOOD_TO = new THREE.Color(1, 1, 1);
    let moodKey = 'day';
    const mood = (k, rate) => { if (!MOODS[k]) { console.warn('[u7stage] mood?', k); k = 'day'; } moodKey = k; MOOD_TO.setRGB(...MOODS[k]); SKY.rate = rate ?? 0.45; };          // rate：天色过渡快慢（默认 0.45，几秒里慢慢变；越大越快）
    const GREY = new THREE.Color(0x6e6a66), TMP = new THREE.Color();
    const ACT = {};
    const MAIN = ['folk', 'bal', 'chopin'];
    const focus = (name, { ang = 0.3, I = 1 } = {}) => { SP.follow = name; SP.angTo = ang; SP.Ito = 1.1 * I; for (const k of MAIN) if (ACT[k]) ACT[k].dimTo = k === name ? 0 : 0.7; };

    // ── 搭景
    const frames = {};
    const frameBox = (key, cx, cy, cz, sx, sy, sz, parent = Wd) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false })); m.position.set(cx, cy, cz); m.raycast = () => {}; m.userData.noFrame = true; parent.add(m); frames[key] = m; };
    const setFrame = (key, dir) => { for (const k in frames) frames[k].userData.noFrame = k !== key; aim?.(dir); };
    const PICK = [];          // 戏里能点的三组人（看不见的范围盒）
    const pickBox = (key, parent, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { pick: true, noFrame: true, key }; parent.add(m); PICK.push(m); };
    let blob = null;
    const toTH = (obj, x, y, z) => TH.worldToLocal(obj.localToWorld(new V3(x, y, z)));
    // 结构光（一）：说到的那样东西自己亮——同色的轮廓光，轻轻浮起一点再落下
    const RIM = {}, BUMP = { folk: -1, bal: -1, chopin: -1 }, BY = { folk: 0, bal: 0, chopin: 0 };
    const addRim = (key, hex) => {
      const U = { uRimC: { value: new THREE.Color(hex) }, uRimK: { value: 0 } }; RIM[key] = { U, k: 0, to: 0, pulse: -1, peak: 1 };
      for (const m of ACT[key].mats) {
        m.onBeforeCompile = (sh) => { sh.uniforms.uRimC = U.uRimC; sh.uniforms.uRimK = U.uRimK; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRimC;\nuniform float uRimK;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float lbRim = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.2); totalEmissiveRadiance += uRimC * (uRimK * lbRim); }'); };
        m.customProgramCacheKey = () => 'lbRim';
      }
    };
    const rimOn = (k, v = 1, pulse = false) => { const r = RIM[k]; if (!r) return; if (pulse) { r.pulse = 0; r.peak = v; } else r.to = v; };
    const bump = (k) => {};          // 说到谁不再跳一下（作者：钢琴和人一直跳，很奇怪），只亮
    // 结构光（二）：两样东西之间的关系——目光是一束淡淡的光，从看的人落到被看的人（光带顺着看的方向流）
    const gazeMat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color(0x8fb2ff) } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uT; uniform float uA; uniform vec3 uC; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.4); float ends = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y); float flow = 0.7 + 0.3 * sin(vUv.y * 22.0 + uT * 5.0); gl_FragColor = vec4(uC, uA * f * ends * flow * 0.5); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    });
    let gaze = null; const GZ = { a: 0, to: 0, mode: 'down', until: 0 };
    const gazeOn = (mode = 'down', v = 1) => { GZ.mode = mode; GZ.to = v * 0.8; GZ.until = v ? now() + 1.8 : 0; };          // 目光只闪一下（一束光落下去再淡掉），不一直挂在画面上
    // 动作：慢放一遍，身上留下淡淡的残影（像长曝光）
    const GHOSTS = [];
    const snapGhost = (P, a) => { const g = P.root.clone(true), mat = new THREE.MeshBasicMaterial({ color: 0xa9c4ff, transparent: true, opacity: a, depthWrite: false }); g.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; o.userData.noFrame = true; } }); P.root.parent.add(g); GHOSTS.push({ g, mat, a, age: 0, out: false }); };
    const ghostsOut = () => { for (const g of GHOSTS) g.out = true; };
    const build = () => {
      const C = pageAt(LEFT, 1450, 1024, 0); C.x += 0.04; C.z -= 0.2;          // 书脊正中（稍靠右、往后一点，不压第 5 段）
      TH.position.set(C.x, FLOAT, C.z); TH.scale.setScalar(1.2);          // 比上一版整体大一点（照作者给的参考图的比例）
      frameBox('all', 0, 0.29, -0.02, 2.86, 0.55, 2.02);          // 取景用（看不见）：整个对开页
      frameBox('play', -0.25, 0.6, -0.1, 2.05, 1.16, 1.36);          // 读的时候：第 5 段和书中间的小剧场
      frameBox('folkCam', 0, 0.36, 0.07, 0.82, 0.72, 0.7, TH);          // 被动：镜头对着被看的一方
      frameBox('exp', 0, 0.6, 0, 1, 1, 1); frames.exp.scale.setScalar(0.01);          // 句子拆开时：拆开的句子和小剧场一起进画面（打开时按位置摆）
      blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.set(C.x + 0.03, 0.004, C.z + 0.03); blob.scale.setScalar(R * 2.3 * 1.2); blob.raycast = () => {}; blob.userData.noFrame = true; Wd.add(blob);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(R, 120), groundMat); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.raycast = () => {}; ground.userData.noFrame = true; TH.add(ground); OBJ.ground = ground;
      OBJ.cot = piece(cottage(), -0.29, -0.27); OBJ.tree = piece(tree(), -0.03, -0.39, false); OBJ.tree2 = piece(tree(), 0.42, 0.02, false); OBJ.tree2.g.scale.set(0.8, 0.001, 0.8); OBJ.tree2.s = 0.8;
      const mn = manor(); OBJ.man0 = mn; OBJ.manor = piece(mn.g, 0.27, -0.31);
      OBJ.salon = piece(salon(), -0.08, -0.05, false);
      const ch = chandelier(); ch.position.set(-0.04, 0.95, -0.06); ch.visible = false; TH.add(ch); OBJ.chand0 = ch;
      // 民间乐手：一整组（最后站在升起来的圆台上）
      const FG = (OBJ.FG = joint(TH, 0, 0, 0.07));
      const daisM = envM(0x6e2330, 0.4), daisGold = envM(0xc9a24a, 0.3, { metalness: 0.6 });
      const dcol = (OBJ.dcol = mesh(lathe([[0, 0], [0.215, 0], [0.215, 0.05], [0.198, 0.09], [0.185, 0.12], [0.185, 0.86], [0.198, 0.9], [0.21, 0.95], [0.21, 1], [0, 1]], 64), daisM, TH, 0, 0, 0.07)); dcol.scale.y = 0.001; dcol.visible = false;          // 托起乐手的圆台：上下有线脚，中间收一点
      const drim = (OBJ.drim = mesh(new THREE.TorusGeometry(0.21, 0.006, 8, 72), daisGold, TH, 0, 0, 0.07)); drim.rotation.x = Math.PI / 2; drim.visible = false;
      OBJ.dband = mesh(new THREE.TorusGeometry(0.216, 0.005, 8, 72), daisGold, dcol, 0, 0.05, 0); OBJ.dband.rotation.x = Math.PI / 2;
      const fid = (OBJ.fiddler = figure('folkMan', 0.37, { feather: true, hair: 0x2e2016 }));
      fid.home = new V3(-0.13, 0, -0.07); fid.root.position.set(-0.5, 0, 0.05); fid.root.rotation.y = 0.6; FG.add(fid.root);
      fid.violin = violin(0.37, fid.mats); fid.spine.add(fid.violin); fid.bow = bowStick(0.37, fid.mats); fid.spine.add(fid.bow);
      const cp = (OBJ.couple = joint(FG, 0.46, 0, 0.1)); OBJ.cpHome = new V3(0.08, 0, 0.08);
      const man = (OBJ.man = figure('folkMan', 0.38, { hair: 0x241912 })); man.root.position.set(-0.08, 0, 0); man.root.rotation.y = Math.PI / 2; cp.add(man.root);
      const wom = (OBJ.woman = figure('folkWoman', 0.355, { hair: 0x4a2c18 })); wom.root.position.set(0.08, 0, 0); wom.root.rotation.y = -Math.PI / 2; cp.add(wom.root);
      ACT.folk = { mats: [...fid.mats, ...man.mats, ...wom.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('folk', FG, 0, 0.004, 0, 0.27); pickBox('folk', FG, 0.5, 0.46, 0.4, -0.05, 0.23, 0);
      // 别的两种音乐（a kind of music：这只是其中一种）：宫廷提琴手、沙龙歌手，一直是淡的
      const gA = new THREE.Group(), altA = (OBJ.altA = figure('nobleMan', 0.34, { coat: 0x2a2f45, hair: 0x6b5a48 })); altA.violin = violin(0.34, altA.mats); altA.spine.add(altA.violin); altA.bow = bowStick(0.34, altA.mats); altA.spine.add(altA.bow); gA.add(altA.root);
      OBJ.altPA = piece(gA, 0.34, 0.34, false); gA.rotation.y = -0.55;
      const gB = new THREE.Group(), altB = (OBJ.altB = figure('nobleWoman', 0.32, { gown: 0x6a4a6a, hair: 0x4a3020 })); const sheetM = M(0xf6f2e8, 0.9); altB.mats.push(sheetM); const sheet = mesh(new THREE.BoxGeometry(0.05, 0.002, 0.062), sheetM, altB.spine, 0, 0.2 * 0.32, 0.15 * 0.32); sheet.rotation.x = -1.1; gB.add(altB.root);
      OBJ.altPB = piece(gB, -0.4, 0.14, false); gB.rotation.y = 0.55;
      ACT.alt = { mats: [...altA.mats, ...altB.mats], dim: 0.55, dimTo: 0.55, grey: 0, greyTo: 0 };
      // 阳台上的三个人：从落地窗里走出来，扶着栏杆
      const nb = (OBJ.nobles = [figure('nobleWoman', 0.32, { gown: 0x2c4170, hair: 0x5a3b22 }), figure('nobleMan', 0.34, { coat: 0x1b2238, hair: 0x9a948c }), figure('nobleWoman', 0.32, { gown: 0x3a2f55, hair: 0x7a5a32 })]);
      nb.forEach((P, i) => { P.baseY = mn.BY + 0.009; P.root.position.set(-0.1 + i * 0.1, P.baseY, 0.06); mn.g.add(P.root); P.rail = new V3(P.root.position.x, mn.rail, mn.front - 0.01); P.stepT = -1; });
      ACT.bal = { mats: nb.flatMap((P) => P.mats), dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('bal', mn.g, 0, mn.BY + 0.011, 0.11, 0.17); pickBox('bal', mn.g, 0.34, 0.36, 0.16, 0, mn.BY + 0.17, 0.1);
      // 钢琴和肖邦（第二句从地板里升起来）
      const pg0 = new THREE.Group(), pg = joint(pg0, 0, 0, 0); pg.rotation.y = -1.77;
      const blk = M(0x121215, 0.28), keys = M(0xffffff, 0.5, { map: keysTex }), brass = M(0xc9a24a, 0.35, { metalness: 0.7 });
      const CH = 0.36, Wp = 0.6 * CH, Lp = 0.8 * CH, LEG = 0.32 * CH, CASE = 0.13 * CH;
      const cg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: CASE, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 20 }); cg.rotateX(-Math.PI / 2); cg.translate(-Wp / 2, LEG, 0); mesh(cg, blk, pg);
      const lid = joint(pg, -Wp / 2, LEG + CASE + 0.004, 0); lid.rotation.z = 0.62; OBJ.pLid = lid;
      const lg = new THREE.ExtrudeGeometry(pianoShape(Wp, Lp), { depth: 0.004, bevelEnabled: false, curveSegments: 20 }); lg.rotateX(-Math.PI / 2); mesh(lg, blk, lid);
      const prop = mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.13, 5), brass, pg, Wp * 0.3, LEG + CASE + 0.05, -Lp * 0.45); prop.rotation.z = 0.2; OBJ.pProp = prop;
      for (const [x, z] of [[-Wp * 0.4, -0.04], [Wp * 0.4, -0.04], [-Wp * 0.18, -Lp * 0.86]]) { mesh(new THREE.CylinderGeometry(0.009, 0.007, LEG, 10), blk, pg, x, LEG / 2 + 0.006, z); mesh(new THREE.SphereGeometry(0.007, 8, 6), brass, pg, x, 0.006, z); }
      mesh(new THREE.BoxGeometry(Wp * 0.92, 0.012, 0.05), keys, pg, 0, LEG + 0.022, 0.027);
      mesh(new THREE.BoxGeometry(Wp + 0.006, 0.03, 0.012), blk, pg, 0, LEG + 0.012, 0.055);
      const stand = mesh(new THREE.BoxGeometry(Wp * 0.5, 0.06, 0.004), blk, pg, 0, LEG + CASE + 0.03, -0.035); stand.rotation.x = -0.3;
      const SEAT = 0.25 * CH, BZ = 0.36 * CH;
      const bench = joint(pg, 0, 0, BZ); mesh(new THREE.BoxGeometry(0.12, 0.016, 0.06), blk, bench, 0, SEAT - 0.008, 0); for (const [x, z] of [[-0.05, -0.022], [0.05, -0.022], [-0.05, 0.022], [0.05, 0.022]]) mesh(new THREE.CylinderGeometry(0.005, 0.004, SEAT - 0.016, 6), blk, bench, x, (SEAT - 0.016) / 2, z);
      const chp = (OBJ.chopin = figure('chopin', CH, { hair: 0x6a4428 }));
      chp.root.position.set(0, SEAT + 0.012 - 0.5 * CH, BZ); chp.root.rotation.y = Math.PI; pg.add(chp.root);
      chp.thigh.forEach((t) => { t.rotation.x = -1.5; }); chp.shin.forEach((s) => { s.rotation.x = 1.45; });
      OBJ.keyLocal = [new V3(-0.05, LEG + 0.03, 0.03), new V3(0.05, LEG + 0.03, 0.03)]; OBJ.pg = pg;
      OBJ.piano = piece(pg0, -0.27, -0.16, false);
      ACT.chopin = { mats: [blk, keys, brass, ...chp.mats], dim: 0, dimTo: 0, grey: 0, greyTo: 0 };
      ringOn('chopin', pg0, 0, 0.005, 0, 0.22); pickBox('chopin', pg0, 0.36, 0.34, 0.36, 0, 0.17, 0);
      WAVE.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, color: 0xffc46a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); WAVE.m.rotation.x = -Math.PI / 2; WAVE.m.position.set(-0.27, 0.006, -0.16); WAVE.m.raycast = () => {}; WAVE.m.userData.noFrame = true; TH.add(WAVE.m);
      buildMore(); SX.play0 = { p: frames.play.position.clone(), s: frames.play.scale.clone() };
      addRim('folk', 0xff6a55); addRim('bal', 0x7aa8ff); addRim('chopin', 0xffc040);
      gaze = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 48, 1, true), gazeMat); gaze.raycast = () => {}; gaze.userData.noFrame = true; gaze.visible = false; gaze.renderOrder = 5; TH.add(gaze);
      TH.add(parts); melBuild();
      // 书页上那张透明纸
      overlay = new THREE.Mesh(gridGeo(X0, Y0, X1, Y1, 16, 3, 0.0026), new THREE.MeshBasicMaterial({ map: ovTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })); overlay.userData.noFrame = true; Wd.add(overlay);
      drawOverlay();
      OBJ.all = [fid, man, wom, ...nb, chp];
    };
    const placeGaze = () => { const a = toTH(OBJ.man0.g, 0, OBJ.man0.BY + 0.27, OBJ.man0.front - 0.02), b = GZ.mode === 'up' ? toTH(OBJ.FG, 0, 0.32, 0) : toTH(OBJ.FG, 0, 0.1, 0), d = a.clone().sub(b), L = d.length(); gaze.position.copy(b).addScaledVector(d, 0.5); gaze.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); gaze.scale.set(0.2, L, 0.2); };

    // ── 英文：发光的字，顺着意思动；下面一行音标和中文（同样的光）
    const GTEX = new Map(), GW = [];
    const glowTex = (text, size = 110) => {
      if (GTEX.has(text)) return GTEX.get(text);
      const font = `italic 600 ${size}px Georgia, "Times New Roman", serif`, mc = document.createElement('canvas').getContext('2d'); mc.font = font;
      const pad = size * 0.55, w = Math.ceil(mc.measureText(text).width + pad * 2), h = Math.ceil(size * 1.75);
      const t = canvasTex(w, h, (c) => { c.font = font; c.textBaseline = 'middle'; c.textAlign = 'center'; const x = w / 2, y = h * 0.54; c.save(); c.shadowColor = 'rgba(255,255,255,1)'; c.shadowBlur = size * 0.2; c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillText(text, x, y); c.restore(); c.lineJoin = 'round'; c.lineWidth = size * 0.13; c.strokeStyle = 'rgba(16,14,22,0.92)'; c.strokeText(text, x, y); c.fillStyle = '#ffffff'; c.fillText(text, x, y); });          // 深色描边加粗、光晕收小：浅色背景上也读得清
      const out = { t, aspect: w / h }; GTEX.set(text, out); return out;
    };
    let TAPPING = false;          // 正在处理一次点击：这时候长出来的字不管“飘出的英文”开没开都显示
    const glowWord = (text, color, { h = 0.065, path = null, at = null, delay = 0, dur = 1.2, hold = Infinity, col1 = null, sway = 0, dust = false, onArrive = null } = {}) => {
      const { t, aspect } = glowTex(text), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
      s.scale.set(h * 1.3 * aspect, h * 1.3, 1); s.renderOrder = 30; s.raycast = () => {}; s.visible = false; TH.add(s);          // 投屏后排也要看得清：字放大
      const it = { s, path, at, t: -delay, dur, hold, col0: new THREE.Color(color), col1: col1 != null ? new THREE.Color(col1) : null, a: 0, out: false, sway, dust, onArrive, ph: Math.random() * 6, tap: TAPPING }; GW.push(it); return it;
    };
    const line = (a, b) => new THREE.LineCurve3(a, b);
    const wordsOut = () => { for (const g of GW) g.out = true; INFO.out = true; };
    // 字飞过时留下的光点；落下的灰字散成灰尘
    const PN = 700, pPos = new Float32Array(PN * 3), pA = new Float32Array(PN), pS = new Float32Array(PN), pC = new Float32Array(PN * 3), pV = new Float32Array(PN * 3), pLife = new Float32Array(PN).fill(1), pAge = new Float32Array(PN).fill(9); let pI = 0;
    const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aA', new THREE.BufferAttribute(pA, 1)); pGeo.setAttribute('aS', new THREE.BufferAttribute(pS, 1)); pGeo.setAttribute('aC', new THREE.BufferAttribute(pC, 3));
    const pMat = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 1500 } }, vertexShader: 'attribute float aA; attribute float aS; attribute vec3 aC; uniform float uScale; varying float vA; varying vec3 vC; void main() { vA = aA; vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aS * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }', fragmentShader: 'varying float vA; varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r); gl_FragColor = vec4(vC, a * vA); }', transparent: true, depthWrite: false, depthTest: false, toneMapped: false });
    const parts = new THREE.Points(pGeo, pMat); parts.frustumCulled = false; parts.renderOrder = 29; parts.raycast = () => {}; parts.userData.noFrame = true;
    const emit = (p, col, n = 1, dust = false, burstV = 0) => { for (let j = 0; j < n; j++) { const i = pI; pI = (pI + 1) % PN; const r = () => Math.random() - 0.5; pPos[i * 3] = p.x + r() * 0.03; pPos[i * 3 + 1] = p.y + r() * 0.02; pPos[i * 3 + 2] = p.z + r() * 0.02; pV[i * 3] = r() * (0.03 + burstV); pV[i * 3 + 1] = dust ? -0.025 - Math.random() * 0.02 : 0.01 + r() * 0.02 + burstV * 0.5; pV[i * 3 + 2] = r() * (0.03 + burstV); pLife[i] = dust ? 1.6 : 0.9 + Math.random() * 0.4; pAge[i] = 0; pS[i] = (dust ? 0.007 : 0.01) * (0.6 + Math.random() * 0.8); pC[i * 3] = col.r; pC[i * 3 + 1] = col.g; pC[i * 3 + 2] = col.b; } };
    const burst = (p, hex) => emit(p, new THREE.Color(hex), 46, false, 0.18);
    // 音标和中文：跟在发光的字下面
    const INFO = { s: null, a: 0, out: false, span: null };
    const infoTex = (key) => {
      const [w, ipa, pos, zh] = NOTE[key], f1 = 'italic 600 86px Georgia, "Times New Roman", serif', f2 = '70px "Times New Roman", "Lucida Grande", serif', f3 = 'italic 62px Georgia, serif', f4 = '64px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
      const mc = document.createElement('canvas').getContext('2d'); mc.font = f1; const w1 = mc.measureText(w).width; mc.font = f2; const w2 = mc.measureText(ipa).width; mc.font = f3; const w3 = pos ? mc.measureText(pos).width + 22 : 0; mc.font = f4; const w4 = mc.measureText(zh).width;
      const W = Math.ceil(Math.max(w1 + 28 + w2, w3 + w4) + 90), Hh = 240;
      const t = canvasTex(W, Hh, (c) => {
        const lit = (fn) => { c.save(); c.shadowColor = 'rgba(12,12,22,0.9)'; c.shadowBlur = 18; fn(); fn(); c.restore(); fn(); };
        c.textBaseline = 'alphabetic'; const x1 = (W - (w1 + 28 + w2)) / 2, x2 = (W - (w3 + w4)) / 2;
        lit(() => { c.font = f1; c.fillStyle = '#ffffff'; c.fillText(w, x1, 96); c.font = f2; c.fillStyle = '#e9e4da'; c.fillText(ipa, x1 + w1 + 28, 94); });
        lit(() => { if (pos) { c.font = f3; c.fillStyle = '#c4d7ff'; c.fillText(pos, x2, 192); } c.font = f4; c.fillStyle = '#ffffff'; c.fillText(zh, x2 + w3, 192); });
      });
      return { t, aspect: W / Hh };
    };
    const showInfo = (key, span, at) => {
      if (INFO.s) { TH.remove(INFO.s); INFO.s.material.dispose(); INFO.s.material.map.dispose(); }
      const { t, aspect } = infoTex(key), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }));
      s.scale.set(0.115 * aspect, 0.115, 1); s.position.copy(at); s.renderOrder = 31; TH.add(s); Object.assign(INFO, { s, a: 0, out: false, span, delay: 0.6 });
    };

    // ── 每一类语言，在世界里用一种固定的表达（换一篇课文也照样用）
    const C_RED = 0xe0503f, C_REDL = 0xf08070, C_BLUE = 0x5b8ff0, C_GOLD = 0xe6a92a, C_GREY = 0xd9d3c9;
    const REFC = { folk: C_RED, bal: C_BLUE, chopin: C_GOLD };
    const ring = (a, r = 0.33, y = 0.05) => toTH(OBJ.FG, Math.cos(a) * r, y, Math.sin(a) * r);          // 乐手脚下那一圈上的一点：a = π 左边，π/2 正前，0 右边
    const eyes = () => toTH(OBJ.man0.g, 0, OBJ.man0.BY + 0.27, OBJ.man0.front - 0.02);
    const heads = () => toTH(OBJ.man0.g, 0, OBJ.man0.BY + 0.47, OBJ.man0.front + 0.03);
    const folkHead = () => toTH(OBJ.FG, 0, 0.47, 0.02);
    const pianoTop = () => toTH(OBJ.piano.g, 0, 0.44, 0);
    const PAPER = new THREE.Color(0xeee6d6);
    const TMP_ST = {};          // 点词时临时改的样子（再点空白处还原）
    const REPLAY = { kind: null, t: 0 };
    const replayLean = (from, to) => { if (OBJ.clap > 0.05) { TMP_ST.clap = OBJ.clap; OBJ.clap = OBJ.clapTo = 0; } if (TMP_ST.lean == null) TMP_ST.lean = OBJ.lean; Object.assign(REPLAY, { kind: 'lean', t: 0, from, to, snaps: [0.3, 0.55, 0.8] }); };
    const replayCause = () => { if (TMP_ST.dais == null) TMP_ST.dais = OBJ.daisTo; OBJ.daisTo = 0; Object.assign(REPLAY, { kind: 'cause', t: 0, fired: false }); };
    const tempGrey = () => { if (TMP_ST.grey == null) { TMP_ST.grey = ACT.folk.greyTo; ACT.folk.greyTo = 1; } TMP_ST.shrink = true; };
    const camTo = () => { TMP_ST.cam = true; setFrame('folkCam', DIR.passive); };
    const PH = {
      phrase(ref, text, mode) {          // 别的段：说到谁、什么，那个人那样东西亮起来，英文从它身上升起来
        if (S.L.light && RIM[ref]) { rimOn(ref, 1, mode !== 'tap'); bump(ref); }
        const A = PX[CUR]?.anchors?.[ref], at = A ? A(text) : folkHead();
        const PK = typeof LESSON_PHRASE !== 'undefined' ? LESSON_PHRASE : 1;          // 这一课飘出的短语字号（镜头近的课调小）
        glowWord(text, REFC[ref] || C_GOLD, { path: line(at.clone().add(new V3(0, -0.1 * PK, 0)), at), dur: 0.9, hold: mode === 'tap' ? Infinity : 2.2, h: 0.08 * PK });
        return at.clone().add(new V3(0, -0.075, 0.04));
      },
      noun(k, label, mode) {          // 词（指一样东西）：那样东西自己亮、轻轻浮起；它的英文从它身上升起来
        if (S.L.light) { rimOn(k, 1, mode !== 'tap'); bump(k); }
        const at = k === 'bal' ? heads() : k === 'chopin' ? pianoTop() : folkHead();
        glowWord(label, REFC[k], { path: line(at.clone().add(new V3(0, -0.1, 0)), at), dur: 0.9, hold: mode === 'tap' ? Infinity : 1.6, h: 0.072 });
        return at.clone().add(new V3(0, -0.075, 0.04));
      },
      kind(mode) {          // a kind of music：红字沿着跳舞的人脚下那一圈绕半圈；别的音乐退远（从句挑出是哪一种）
        if (S.L.light) { rimOn('folk', 1, mode !== 'tap'); if (OBJ.altA.root.visible) ACT.alt.dimTo = 0.92; }
        if (S.L.ring) RINGS.folk.holdTo = 1;
        const slots = [0.82, 0.66, 0.5, 0.3]; const H = mode === 'tap' ? Infinity : 2.2;
        ['a', 'kind', 'of', 'music'].forEach((t, i) => { const pts = []; for (let j = 0; j <= 8; j++) { const a = Math.PI * (0.99 + (slots[i] - 0.99) * (j / 8)); pts.push(ring(a, 0.34, 0.05 + 0.03 * Math.sin((j / 8) * Math.PI))); } glowWord(t, C_RED, { path: new THREE.CatmullRomCurve3(pts), delay: i * 0.18, dur: 1.15, hold: H, h: 0.062 }); });
        return ring(Math.PI * 0.56, 0.34, -0.03);
      },
      clause(mode, verb) {          // that some people looked down on：目光一束光从阳台落到乐手身上；looked down on 顺着目光飘下来，on 落在那一圈上
        const H = mode === 'tap' ? Infinity : 2.4;
        if (S.L.light) { gazeOn('down'); rimOn('bal', 1, mode !== 'tap'); rimOn('folk', 0.7, mode !== 'tap'); if (OBJ.altA.root.visible) ACT.alt.dimTo = 0.92; if (verb && mode === 'tap') replayLean(0.1, 1); }
        if (S.L.ring) RINGS.folk.holdTo = 1;
        glowWord('that', C_REDL, { at: ring(Math.PI * 0.14, 0.34, 0.06), dur: 0.5, hold: H, h: 0.056 });
        glowWord('some people', C_BLUE, { path: line(heads().add(new V3(0, -0.1, 0)), heads()), delay: 0.25, dur: 0.8, hold: H, h: 0.064 });
        const e = eyes(), f = ring(Math.PI * 0.5, 0.31, 0.07), curve = new THREE.CatmullRomCurve3([e, e.clone().lerp(f, 0.5).add(new V3(0, 0.05, 0.07)), f]);
        [0.42, 0.67, 0.96].forEach((end, i) => { const pts = []; for (let j = 0; j <= 10; j++) pts.push(curve.getPointAt((end * j) / 10)); glowWord(['looked', 'down', 'on'][i], C_BLUE, { path: new THREE.CatmullRomCurve3(pts), delay: 0.7 + i * 0.28, dur: 1.4, hold: H, h: 0.066 }); });
        return f.clone().add(new V3(0, -0.085, 0.05));
      },
      seen(mode) {          // it was seen as too simple and common：镜头对着被看的一方；seen as 顺着目光下来，灰字像灰尘落在他们身上
        const H = mode === 'tap' ? Infinity : 2.4;
        if (S.L.light) { gazeOn('down'); rimOn('folk', 0.8, mode !== 'tap'); if (mode === 'tap') { camTo(); ACT.bal.dimTo = 0.8; tempGrey(); } }
        glowWord('it', C_RED, { path: line(folkHead().add(new V3(-0.16, -0.08, 0.05)), folkHead().add(new V3(-0.16, 0, 0.05))), dur: 0.6, hold: H, h: 0.056 });
        const e = eyes(), f = folkHead().add(new V3(0.03, 0.07, 0.04));
        glowWord('seen as', C_BLUE, { path: new THREE.CatmullRomCurve3([e, e.clone().lerp(f, 0.5).add(new V3(0, 0.04, 0.06)), f]), delay: 0.3, dur: 1.3, hold: H, h: 0.064 });
        const xs = [-0.18, -0.05, 0.07, 0.19];
        ['too', 'simple', 'and', 'common'].forEach((t, i) => { glowWord(t, C_GREY, { path: line(toTH(OBJ.FG, xs[i], 0.66, 0.05 + (i % 2) * 0.04), toTH(OBJ.FG, xs[i] * 1.1, 0.1 + (i % 2) * 0.04, 0.2)), delay: 1.0 + i * 0.22, dur: 2.1, hold: H, h: 0.056, sway: 0.03, dust: true }); });
        return toTH(OBJ.FG, 0, 0.0, 0.3);
      },
      became(mode) {          // But it became … Chopin’s music：那一圈里的红字升起来飘进钢琴，进去时变成金色
        const H = mode === 'tap' ? Infinity : 2.2;
        if (S.L.light) rimOn('folk', 0.9, true);
        const a = folkHead(), b = pianoTop();
        glowWord('Polish folk music', C_RED, { path: new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(new V3(0, 0.24, 0.05)), b]), dur: 2.0, hold: 0, h: 0.062, col1: C_GOLD, onArrive: () => { burst(b, C_GOLD); if (S.L.light) { rimOn('chopin', 1, mode !== 'tap'); bump('chopin'); } glowWord('Chopin’s music', C_GOLD, { path: line(b.clone().add(new V3(0, -0.05, 0)), b.clone().add(new V3(0, 0.05, 0))), dur: 0.7, hold: H, h: 0.07 }); } });
        return b.clone().add(new V3(0, -0.04, 0.06));
      },
      caused(mode) {          // caused：钢琴推出一道金色的波，caused 骑在波上走；波到了，圆台才把他们托起来
        if (S.L.light) rimOn('chopin', 1, mode !== 'tap');
        if (mode === 'tap') replayCause();
        const a = toTH(OBJ.piano.g, 0, 0.12, 0), b = toTH(OBJ.FG, 0, 0.12, 0); b.y = a.y;
        glowWord('caused', C_GOLD, { path: line(a, b), delay: mode === 'tap' ? 0.55 : 0, dur: 1.0, hold: mode === 'tap' ? Infinity : 1.2, h: 0.068 });
        return b.clone().add(new V3(0, -0.07, 0.12));
      },
      see(mode) {          // see it as：目光从往下看变成往上看，see it as 顺着往上看的目光升上去
        const H = mode === 'tap' ? Infinity : 2.4;
        if (S.L.light) { gazeOn('up'); rimOn('bal', 1, mode !== 'tap'); rimOn('folk', 0.6, mode !== 'tap'); if (mode === 'tap') replayLean(1, 0); }
        const e = eyes(), f = toTH(OBJ.FG, 0, 0.5, 0.04);
        glowWord('see it as', C_BLUE, { path: new THREE.CatmullRomCurve3([e, e.clone().lerp(f, 0.5).add(new V3(0, 0.02, 0.07)), f]), delay: 0.2, dur: 1.4, hold: H, h: 0.066 });
        return f.clone().add(new V3(0, -0.08, 0.04));
      },
      valuable(mode) {          // a valuable art form：金字落在托起来的他们头顶
        const H = mode === 'tap' ? Infinity : 2.4;
        if (S.L.light) rimOn('folk', 1, mode !== 'tap');
        const xs = [-0.21, -0.07, 0.08, 0.19];
        ['a', 'valuable', 'art', 'form'].forEach((t, i) => { const end = toTH(OBJ.FG, xs[i], 0.52 + Math.sin(((i + 0.5) / 4) * Math.PI) * 0.05, 0.03); glowWord(t, C_GOLD, { path: line(end.clone().add(new V3(0, 0.16, 0)), end), delay: i * 0.15, dur: 1.2, hold: H, h: 0.062 }); });
        return toTH(OBJ.FG, 0, 0.42, 0.1);
      },
    };
    const routeOf = (p) => { if (IS5(CUR)) return routeOf5(p); const RT = PARA_DATA[CUR].routes; for (const ref in RT) if (RT[ref][p] != null) return ['phrase', ref, RT[ref][p]]; return null; };
    const routeOf5 = (p) => {
      if ([0, 1, 2, 36, 37, 38].includes(p)) return ['noun', 'folk', 'Polish folk music'];
      if (p === 'b16' || p === 25 || p === 43) return ['noun', 'folk', 'it'];
      if ([9, 10].includes(p)) return ['noun', 'bal', 'some people'];
      if (p === 40) return ['noun', 'bal', 'people'];
      if ([31, 32].includes(p)) return ['noun', 'chopin', 'Chopin’s music'];
      if ([4, 5, 6, 7].includes(p)) return ['kind'];
      if (p === 8) return ['clause', false];
      if ([11, 12, 13].includes(p)) return ['clause', true];
      if ([17, 18, 19, 20, 21, 22, 23].includes(p)) return ['seen'];
      if ([24, 26, 27, 28, 29, 30].includes(p)) return ['became'];
      if ([33, 34, 35, 39, 41].includes(p)) return ['caused'];
      if ([42, 44].includes(p)) return ['see'];
      if ([45, 46, 47, 48].includes(p)) return ['valuable'];
      return null;
    };
    const runRoute = (r, mode) => { if (!r) return null; const [kind, a1, a2] = r; return kind === 'phrase' ? PH.phrase(a1, a2, mode) : kind === 'noun' ? PH.noun(a1, a2, mode) : PH[kind](mode, a1); };

    // ── 读到哪个词，戏里长出什么、演什么（演）；英文开着时，读到关键短语它也自己出来一下
    const walkIn = (P, delay = 0) => { P.walk = { t: -delay, from: P.root.position.clone() }; P.root.visible = true; P.pop.t = 1; P.root.scale.setScalar(1); };
    const lift = () => { MEL.sTo = 2; OBJ.daisTo = 0.3; OBJ.dcol.visible = OBJ.drim.visible = true; ACT.folk.greyTo = 0; OBJ.spinTo = 1.3; OBJ.fiddleTo = 1; OBJ.leanTo = 0; focus('folk', { ang: 0.22, I: 0.85 }); ACT.bal.dimTo = 0.35; ACT.chopin.dimTo = 0.4; };          // 波到了：圆台把乐手托起来，重新有了颜色；阳台上的人直起身
    const auto = (kind) => { for (const g of GW) if (!g.tap) g.out = true; runRoute([kind], 'auto'); };          // 读到关键短语：画面照样亮（关了“飘出的英文”也亮，只是不飘字）；飘出来的字只留这一句短语的，上一句的先淡掉，画面不挤
    const showAlt = (on) => { for (const [P, F] of [[OBJ.altPA, OBJ.altA], [OBJ.altPB, OBJ.altB]]) { if (on) { rise(P, 0.2); F.root.visible = true; F.root.scale.setScalar(1); F.pop.t = 1; } else sink(P); } };
    const BEATS5 = [
      { at: 0, run: () => { G.growTo = R; blob.userData.to = 0.6; focus('folk', { ang: 0.2, I: 0.8 }); } },          // Polish folk music：地面从书中间铺开
      { at: 1, run: () => { rise(OBJ.cot, 0); rise(OBJ.tree, 0.3); rise(OBJ.tree2, 0.5); } },          // 村舍、椴树长起来
      { at: 2, run: () => { walkIn(OBJ.fiddler); } },          // 拉琴的人走进来
      { at: 4, run: () => { OBJ.cpIn = 0; OBJ.man.root.visible = OBJ.woman.root.visible = true; OBJ.man.pop.t = OBJ.woman.pop.t = 1; OBJ.man.root.scale.setScalar(1); OBJ.woman.root.scale.setScalar(1); OBJ.spinTo = 1; MEL.aTo = 1; } },          // 跳舞的一对转着进来
      { at: 5, run: () => { showAlt(true); ACT.alt.dimTo = 0.55; auto('kind'); } },          // a kind of music：旁边还有别的音乐，这只是其中一种
      { at: 9, run: () => { rise(OBJ.manor, 0); OBJ.nobles.forEach((P, i) => { P.stepT = -(0.9 + i * 0.18); P.root.visible = true; P.pop.t = 1; P.root.scale.setScalar(1); }); OBJ.leanTo = 0.3; } },          // some people：庄园升起来，三个人走上阳台
      { at: 11, run: () => { OBJ.leanTo = 1; focus('bal', { ang: 0.16 }); if (S.L.light) { gazeOn('down'); ACT.alt.dimTo = 0.92; } auto('clause'); } },          // looked down on：扶着栏杆往下看，目光落到乐手身上
      { at: 17, run: () => { focus('folk', { ang: 0.13, I: 0.6 }); } },          // it was seen as …：光对着被看的一方
      { at: 18, run: () => { mood('dusk'); ACT.folk.greyTo = 1; OBJ.spinTo = 0; OBJ.fiddleTo = 0; auto('seen'); } },          // too simple and common：天色暗下去，他们灰下去、停住
      { at: 24, run: () => { mood('candle'); OBJ.roofTo = 0; sink(OBJ.cot); sink(OBJ.tree, 0.15); sink(OBJ.tree2, 0.25); showAlt(false); G.floorTo = R; rise(OBJ.salon, 0.3); OBJ.chandTo = 1; SP.Ito = 0.4; gazeOn('down', 0); } },          // But：世界变过去——村子沉回地里，长出沙龙
      { at: 26, run: () => { rise(OBJ.piano, 0); OBJ.chopin.root.visible = true; OBJ.chopin.pop.t = 1; OBJ.chopin.root.scale.setScalar(1); OBJ.plTo = 1; focus('chopin', { ang: 0.15 }); MEL.sTo = 1; MEL.delay = 0.9; auto('became'); } },          // became：钢琴和肖邦升起来，他弹起来
      { at: 28, run: () => { OBJ.spinTo = 0.5; ACT.folk.greyTo = 0.65; SP.follow = 'both'; SP.angTo = 0.26; ACT.folk.dimTo = 0.25; } },          // an important characteristic：跳舞的人在他的光里跟着琴声跳
      { at: 33, run: () => { OBJ.plTo = 1.6; } },
      { at: 39, run: () => { WAVE.t = 0; WAVE.hit = false; auto('caused'); } },          // caused：钢琴推出一圈波
      { at: 42, run: () => { OBJ.clapTo = 1; if (S.L.light) gazeOn('up'); auto('see'); } },          // see it as：目光变成往上看
      { at: 46, run: () => { OBJ.glowTo = 1; mood('gold'); auto('valuable'); } },
    ];
    const TABLEAU5 = [          // 每句读完停下来时摆着的样子（讲）
      () => { ACT.folk.dimTo = 0; ACT.bal.dimTo = 0.3; RIM.folk.to = 0.45; RIM.bal.to = 0; RIM.chopin.to = 0; if (S.L.ring) RINGS.folk.holdTo = 1; SP.follow = 'folk'; },
      () => { ACT.chopin.dimTo = 0; ACT.folk.dimTo = 0.2; ACT.bal.dimTo = 0.6; RIM.chopin.to = 0.45; RIM.folk.to = 0.25; RIM.bal.to = 0; if (S.L.ring) { RINGS.chopin.holdTo = 0.85; RINGS.folk.holdTo = 0.6; } gazeOn('down', 0); SP.follow = 'both'; },
      () => { ACT.folk.dimTo = 0; ACT.bal.dimTo = 0.25; ACT.chopin.dimTo = 0.35; RIM.folk.to = 0.45; RIM.bal.to = 0; RIM.chopin.to = 0; if (S.L.ring) RINGS.folk.holdTo = 0.85; SP.follow = 'folk'; },
    ];

    let BEATS = BEATS5, TABLEAU = TABLEAU5;
    // <<SCENES
    // ── Lily’s Family Photo（七上 Unit 2 Section B 1b）：爱尔兰女孩 Lily 介绍全家福。
    //   这一课的巧思：一张全家福就是这个地方。书页上立着一个木相框（课本上那张照片也装在一个立着的相框里），框里是爱尔兰的家：绿草地、干砌石墙、白墙小屋、远处的绿山。
    //   照片里的人平时是定住的（颜色淡一点，像印出来的照片）；说到谁，谁就从照片的姿势里活过来，跨出相框，在框边演出他常做的事，说完走回照片里的位置，又定住。
    //   -’s 所属：my dad’s parents——爷爷奶奶走到跪着的爸爸身后，手搭在他肩上；They have a dog——狗从小屋门口跑到爷爷脚边。
    //   一般现在时的“经常”：often、always 是一遍遍重复的事——网球来回打了一拍又一拍；妈妈夜里读书，台灯亮着、书页一页页翻过去。
    //   结尾：一家人在照片里挨着站好；爷爷奶奶先弯腰对 Lily 说悄悄话，同一个动作又对 Sam、Lucy 各做一遍；最后把三个孙辈都揽在怀里，Lily 冲我们眨眼。
    //   事实：爱尔兰在欧洲西部，乡间多绿色牧场、干砌石墙、白墙小屋（示意，课文只写 from Ireland）；Jack 和 Sarah 是爸爸的父母；Lucy 是堂（表）姐妹，不在原来的照片里，第 3 段从外面跑进来。
    const LESSON_SKY = true;
    const LESSON_PHRASE = 0.4;
    const LESSON_ACCENT = 0xe0587e;          // 强调色：Lily 帽子的粉
    const SX = { pops: new Set(), all: [], glowM: new Set(), tintM: new Set(), pulses: [], padT: 0, fitGeos: [] };
    const fmV = (x, y, z) => new V3(x, y, z);
    globalThis.__u2f = { SX, TH: () => TH, toTH: (o, x, y, z) => toTH(o, x, y, z), V3 };          // TMPDEBUG
    const fmL = (a, b, k) => a + (b - a) * k;
    const fmSS = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
    const fmRand = (s) => { let x = (s * 9301 + 49297) % 233280; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
    const FM = { DIR: [0, 0.36, 0.933], GY: 0.014 };
    const FR = { z: -0.07, hw: 0.19, y1: 0.255, bar: 0.026, d: 0.022 };          // 相框：框面所在的 z、内框半宽、内框上沿、框条宽、框条厚
    const FMWARM = new THREE.Color(0xffc477), FMPAPER = new THREE.Color(0xf2e8d6), FMTMP = new THREE.Color();
    // ── 几何：小零件按顶点色合成一块；静止的东西一个材质一个网格
    const fmMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(fmV(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), fmV(sx, sy, sz));
    const fmMerge = (parts) => {
      const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return [q, new THREE.Color(c ?? 0xffffff)]; });
      let n = 0; for (const [q] of gs) n += q.attributes.position.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      for (const [q, c] of gs) { const k = q.attributes.position.count; pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); uv.set(q.attributes.uv.array, o * 2); for (let i = 0; i < k; i++) { col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b; } o += k; q.dispose(); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
    };
    const FMVC = (rough = 0.8, extra = {}) => M(0xffffff, rough, { vertexColors: true, ...extra });
    const fmInk = (m) => { m.userData.inkFg = true; return m; };
    const fmGlowable = (m) => { m.emissive.copy(FMWARM); m.emissiveIntensity = 0; m.userData.gl = 0; m.userData.glTo = 0; m.userData.pl = 0; SX.glowM.add(m); return m; };
    const fmProp = (parts, rough = 0.8, o = {}) => { const m = fmGlowable(fmInk(FMVC(rough, o.extra || {}))); const me = new THREE.Mesh(fmMerge(parts), m); me.castShadow = o.shadow !== false; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = !!o.noFrame; return me; };
    const fmEnv = (parts, rough = 0.9, extra = {}) => { const me = new THREE.Mesh(fmMerge(parts), envM(0xffffff, rough, { vertexColors: true, ...extra })); me.castShadow = true; me.receiveShadow = true; me.raycast = () => {}; me.userData.noFrame = true; return me; };
    const FBOX = new THREE.BoxGeometry(1, 1, 1), FSPH = new THREE.SphereGeometry(1, 14, 10), FCYL = new THREE.CylinderGeometry(1, 1, 1, 12);
    const fb = (x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) => [FBOX, fmMx(x, y, z, rx, ry, rz, w, h, d), c];
    const fc = (x, y, z, r, h, c, rx = 0, rz = 0) => [FCYL, fmMx(x, y, z, rx, 0, rz, r, h, r), c];
    const fs = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => [FSPH, fmMx(x, y, z, rx, ry, rz, sx, sy, sz), c];
    const fmTex = (base, draw, n = 512) => { const t = canvasTex(n, n, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); draw(x, w, h, fmRand(base.length * 7 + w)); }, [1, 1]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    const fmGrassTex = () => fmTex('#9fb27e', (x, w, h, r) => { for (let i = 0; i < 1600; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(104,132,78,0.5)' : 'rgba(190,204,150,0.45)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 4 - r() * 6); x.stroke(); } });
    // ── 书页上的草地（相框立在上面；跨出照片的人在这里演）
    const fmLawn = () => {
      const B = pageBase({ rx: 0.7, rz: 0.24, h: () => FM.GY, wob: 0.06, seed: 4, rise: 0.12, mat: envM(0xffffff, 0.95, { map: fmGrassTex() }), washOp: 0.42 });
      const g = B.top.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 2.6; uv[i * 2 + 1] = p.getZ(i) * 2.6; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const o = new THREE.Group(); B.position.set(0.06, 0, 0.02); o.add(B); return o;
    };
    // ── 照片里的爱尔兰：草地一直铺到后面的绿山脚下；干砌石墙把田分成一块块；右后方一座白墙小屋（红门、两扇窗）。只在相框宽度以内，框外看不到
    const fmInGround = () => {
      const g = new THREE.Group(), t = fmGrassTex(); t.repeat.set(1.6, 1.8);
      const geo = new THREE.PlaneGeometry(FR.hw * 2 - 0.004, 0.56, 8, 12); geo.rotateX(-Math.PI / 2); geo.translate(0, FM.GY + 0.0018, FR.z - 0.28 - 0.002); SX.fitGeos.push([geo, geo.attributes.position.array.slice(), 'ground']);
      const top = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.95, { map: t }))); top.userData.noOutline = true; top.receiveShadow = true; top.raycast = () => {}; top.userData.noFrame = true; g.add(top); return g;
    };
    const fmHills = () => {          // 远处的绿山：几道起伏的山梁，一块块不同绿的田，田边是石墙的细线
      const g = new THREE.Group(), q = [], r = fmRand(11);
      const ridge = (z, h, c0, seed, x0 = -FR.hw + 0.004, x1 = FR.hw - 0.004) => {
        const N = 40, geo = new THREE.BufferGeometry(), pos = [], col = [], idx = [], C = new THREE.Color(c0), C2 = new THREE.Color();
        for (let i = 0; i <= N; i++) { const x = fmL(x0, x1, i / N), y = h * (0.62 + 0.25 * Math.sin(i * 0.33 + seed) + 0.13 * Math.sin(i * 0.9 + seed * 2)); for (const [yy, zz] of [[0, z + 0.06], [y * 0.55, z + 0.02], [y, z], [y * 0.7, z - 0.04], [0, z - 0.06]]) { pos.push(x, FM.GY + yy, zz); const f = Math.floor((x + 0.4) * 9 + seed) % 3; C2.copy(C).offsetHSL(0, 0, [0, 0.035, -0.03][f]); col.push(C2.r, C2.g, C2.b); } }
        for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.95, { vertexColors: true }))); m.receiveShadow = true; m.castShadow = false; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; g.add(m);
      };
      ridge(-0.47, 0.03, 0xa9be8c, 2.2);
      // 干砌石墙：一块块灰石头摞成的矮墙，沿着田边弯弯地走
      const wall = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 0.011)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = fmL(ax, bx, t), z = fmL(az, bz, t); for (const [y, s] of [[0.004, 1], [0.0105, 0.8]]) q.push(fs(x, FM.GY + y, z, 0.0065 * s * (0.8 + r() * 0.4), 0.0045 * s, 0.0055 * s, [0xb9b6ad, 0xa8a59c, 0xc6c2b7][Math.floor(r() * 3)], r(), r() * 3, r())); } } };
      wall([[-0.183, -0.33], [-0.082, -0.35], [0.02, -0.32]]); wall([[0.02, -0.32], [0.02, -0.44]]); wall([[-0.183, -0.43], [-0.034, -0.46], [0.02, -0.44]]); wall([[0.183, -0.29], [0.163, -0.33]]);
      // 树篱、几棵树
      for (const [x, z, s] of [[-0.165, -0.38, 1], [-0.048, -0.41, 0.8], [0.21, -0.48, 0.9]]) { q.push(fc(x, FM.GY + 0.012 * s, z, 0.003, 0.024 * s, 0x6d5d4a)); for (let i = 0; i < 4; i++) q.push(fs(x + (r() - 0.5) * 0.02 * s, FM.GY + (0.03 + r() * 0.012) * s, z + (r() - 0.5) * 0.012, 0.016 * s, 0.014 * s, 0.014 * s, [0x6f8f5c, 0x7d9a66, 0x668556][i % 3])); }
      { const me = fmEnv(q, 0.92); fmInk(me.material); g.add(me); }
      // 最后面的一道长坡：从田里慢慢升起来，顶边刚好藏在相框上框后面（高度按镜头算，见 fmFitBack）
      { const N = 48, M2 = 10, pos = [], col = [], idx = [], C = new THREE.Color(), z0 = -0.42, z1 = FMB.z;
        for (let i = 0; i <= N; i++) for (let j = 0; j <= M2; j++) { const x = fmL(-FR.hw + 0.003, FR.hw - 0.003, i / N), t = j / M2, z = fmL(z0, z1, t), y = Math.pow(t, 1.6) * (1 + 0.05 * Math.sin(i * 0.5) * t); pos.push(x, y, z); const f = (Math.floor((x + 0.5) * 7 + Math.floor(t * 3) * 2) % 3 + 3) % 3; C.setHex([0x93ad7a, 0x9fb886, 0x88a470][f]).offsetHSL(0, -0.04 * t, 0.03 * t); col.push(C.r, C.g, C.b); }
        for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * (M2 + 1) + j, b = a + M2 + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); SX.fitGeos.push([geo, geo.attributes.position.array.slice()]);
        const back = new THREE.Group(); back.position.y = FM.GY; g.add(back); const m = new THREE.Mesh(geo, fmInk(M(0xffffff, 0.96, { vertexColors: true, side: THREE.DoubleSide }))); m.receiveShadow = true; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; back.add(m); back.scale.y = 0.06; SX.backSweep = back; }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = true; } }); return g;
    };
    const FMB = { z: -0.6 };          // 最后面那道长坡的顶边在哪
    // 长坡的顶边：放在“从镜头看过去，刚好被相框上框挡住”的高度（框里看得见坡顶，框外看不见）；只在镜头挪了以后重算
    const fmFitBack = () => {
      const cam = globalThis.__lb?.stage?.camera; if (!cam || !SX.backSweep) return; const c = TH.worldToLocal(cam.getWorldPosition(new V3()));
      if (SX.camKey && SX.camKey.distanceToSquared(c) < 1e-8) return; SX.camKey = c.clone();
      const at = (y, z) => { const k = (FMB.z - c.z) / (z - c.z); return c.y + (y - c.y) * k; };
      const yOpen = at(FR.y1, FR.z), yBar = at(FR.y1 + FR.bar, FR.z + FR.d / 2);
      SX.slabFit = Math.max(0.02, fmL(yOpen, yBar, 0.55) - FM.GY);
      // 镜头抬得高（比如拆句那一层从上往下看）时，相框后面离得远的草地会从上框上方露出来：地面只铺到“上框遮得住”的那么深，更远的（长坡、远山）收起来
      const Ty = FR.y1 + FR.bar, Tz = FR.z + FR.d / 2, zh = c.y > Ty ? c.z + (Tz - c.z) * (c.y - FM.GY) / (c.y - Ty) : -9;
      const z0 = FR.z - 0.002, zEnd = Math.max(zh + 0.01, z0 - 0.56), zk = Math.max(0.05, (z0 - zEnd) / 0.56);
      // 远处的东西（远山、石墙、树、小屋）也一样：从这个镜头看，哪样会越过相框的左右框或上框露出来，就让它慢慢沉回地面
      const leak = (pts) => pts.some(([x, y, z]) => { const k = (c.z - FR.z) / (c.z - z), xp = c.x + (x - c.x) * k, yp = c.y + (y - c.y) * k; return xp < -(FR.hw + FR.bar) + 0.003 || xp > FR.hw + FR.bar - 0.003 || yp > Ty - 0.002; });
      SX.farTo = { slab: zh < FMB.z - 0.02 ? 1 : 0, hills: leak([[-0.186, FM.GY + 0.03, -0.47], [0.186, FM.GY + 0.03, -0.47], [-0.165, FM.GY + 0.05, -0.38], [0.21, FM.GY + 0.05, -0.48], [0.183, FM.GY + 0.02, -0.29]]) ? 0 : 1, cottage: leak([[FMH.x - 0.07, FM.GY + 0.06, FMH.z], [FMH.x + 0.07, FM.GY + 0.06, FMH.z], [FMH.x, FM.GY + 0.095, FMH.z], [FMH.x + 0.04, FM.GY + 0.105, FMH.z - 0.008]]) ? 0 : 1 };
      for (const [geo, base, kind] of SX.fitGeos) { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const z = kind === 'ground' ? z0 + (base[i + 2] - z0) * zk : base[i + 2], f = (c.z - z) / (c.z - FR.z); if (kind === 'ground') a[i + 2] = z; a[i] = c.x + (base[i] - c.x) * f * 1.015; } geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox(); }          // 越往后越宽：透过相框看到的那一锥都铺满，框外看不到
    };
    const FMH = { x: 0.125, z: -0.4, door: [0.11, -0.37] };
    const fmCottage = () => {          // 白墙小屋：石板瓦屋顶、烟囱、红门、两扇窗（夜里窗里亮着暖光）
      const g = new THREE.Group(), W = 0.13, H = 0.055, D = 0.06, [x, z] = [FMH.x, FMH.z];
      g.add(fmProp([fb(x, FM.GY + H / 2, z, W, H, D, 0xf2efe6), fb(x, FM.GY + 0.003, z + D / 2 + 0.001, W + 0.004, 0.006, 0.004, 0xb7b1a5)], 0.95, { noFrame: true }));
      const rs = new THREE.Shape(); rs.moveTo(-(D + 0.016) / 2, 0); rs.lineTo((D + 0.016) / 2, 0); rs.lineTo(0, 0.038); rs.closePath();
      const rg = new THREE.ExtrudeGeometry(rs, { depth: W + 0.014, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 0.014) / 2, 0, 0);
      g.add(fmProp([[rg, fmMx(x, FM.GY + H, z), 0x4e5562], fb(x + 0.04, FM.GY + H + 0.03, z - 0.008, 0.012, 0.03, 0.012, 0xe4e0d6), fb(x + 0.04, FM.GY + H + 0.046, z - 0.008, 0.015, 0.004, 0.015, 0x6b6660)], 0.85, { noFrame: true }));
      SX.doorM = fmGlowable(fmInk(M(0xb4473a, 0.7))); mesh(new THREE.BoxGeometry(0.018, 0.034, 0.003), SX.doorM, g, FMH.door[0], FM.GY + 0.017, z + D / 2 + 0.0015);
      const wm = (SX.winM = M(0x3b4250, 0.4, { emissive: new THREE.Color(0xffc070), emissiveIntensity: 0 })); wm.userData.inkFg = true;
      SX.wins = [];
      for (const wx of [x - 0.04, x + 0.032]) { const w = mesh(new THREE.BoxGeometry(0.018, 0.016, 0.003), wm, g, wx, FM.GY + 0.032, z + D / 2 + 0.0015); SX.wins.push(w); mesh(new THREE.BoxGeometry(0.022, 0.003, 0.004), fmInk(M(0xd8d2c4, 0.8)), g, wx, FM.GY + 0.0225, z + D / 2 + 0.002); }
      g.traverse((o) => { if (o.isMesh) { o.raycast = () => {}; o.userData.noFrame = true; } }); return g;
    };
    // ── 相框：深棕色木框，内沿一道浅色的线；底边贴着地（人能跨过去）。框面朝镜头
    const fmFrame = () => {
      const g = new THREE.Group(), w = FR.bar, d = FR.d, x0 = -FR.hw - w / 2, x1 = FR.hw + w / 2, yb = FM.GY + 0.002, yt = FR.y1 + w / 2, z = FR.z;
      const wood = 0x6b4027, wood2 = 0x7d4c2e, lip = 0xd9c4a0;
      const parts = [
        fb(0, yt, z, FR.hw * 2 + w * 2, w, d, wood), fb(x0, (yb + yt) / 2, z, w, yt - yb + w, d, wood), fb(x1, (yb + yt) / 2, z, w, yt - yb + w, d, wood),
        fb(0, yb - 0.0005, z + 0.002, FR.hw * 2 + w * 2, 0.005, w * 0.9, wood2),          // 底边：贴地一条
        fb(0, yt - w / 2 - 0.0015, z + d / 2 - 0.004, FR.hw * 2 + 0.004, 0.003, 0.006, lip), fb(-FR.hw - 0.0015, (yb + yt) / 2, z + d / 2 - 0.004, 0.003, yt - yb - w, 0.006, lip), fb(FR.hw + 0.0015, (yb + yt) / 2, z + d / 2 - 0.004, 0.003, yt - yb - w, 0.006, lip),
        fb(0, yt + w / 2 - 0.004, z + d / 2 + 0.001, FR.hw * 2 + w * 2 - 0.006, 0.003, 0.004, wood2), fb(x0 - w / 2 + 0.004, (yb + yt) / 2, z + d / 2 + 0.001, 0.003, yt - yb + w - 0.01, 0.004, wood2), fb(x1 + w / 2 - 0.004, (yb + yt) / 2, z + d / 2 + 0.001, 0.003, yt - yb + w - 0.01, 0.004, wood2)];
      // 四条框各是一块（点照片里的人时，框的包围盒不会把整张照片都罩住）：上、左、右、下各带着自己的那几条细线
      const mat = fmGlowable(fmInk(FMVC(0.55))); SX.frameM = mat; SX.frameBars = [];
      for (const ids of [[0, 4, 7], [1, 5, 8], [2, 6, 9], [3]]) { const m = new THREE.Mesh(fmMerge(ids.map((i) => parts[i])), mat); m.castShadow = false; m.receiveShadow = true; m.raycast = THREE.Mesh.prototype.raycast; g.add(m); SX.frameBars.push(m); }
      // 玻璃上一道斜斜的反光：一看就是装在框里的照片
      const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false, toneMapped: false }); SX.glintM = gm;
      for (const [x, wd] of [[-0.13, 0.035], [-0.1, 0.01]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(wd, 0.13), gm); s.position.set(x, 0.19, z + 0.004); s.rotation.z = -0.62; s.raycast = () => {}; s.userData.noFrame = true; s.userData.noOutline = true; s.renderOrder = 4; g.add(s); }
      return g;
    };
    // ── 人：一家人（照片里的爱尔兰一家）和堂（表）姐妹 Lucy
    const fmPerson = (o = {}) => {
      const H = o.H ?? 0.15, mats = [], mk = (c, r = 0.8, e = {}) => { const m = M(c, r, e); m.userData.inkFg = true; fmGlowable(m); m.userData.c0 = m.color.clone(); mats.push(m); return m; };
      const skin = mk(o.skin ?? 0xe8c2a2, 0.62), top = mk(o.top ?? 0xe9e4da, 0.88), sleeve = o.sleeve != null ? mk(o.sleeve, 0.85) : top, pants = mk(o.pants ?? 0x3b4150, 0.8), shoe = mk(o.shoe ?? 0x3a2c22, 0.6), hair = mk(o.hair ?? 0x4a3322, 0.9);
      const P = body(H, { thigh: pants, shin: pants, foot: shoe, torso: top, upper: sleeve, fore: sleeve, skin, shape: o.girl ? WOMAN : MAN }, o.girl ? 0.077 : 0.088);
      P.mats = mats; P.kind = o.kind || 'adult'; if (P.faceM) P.faceM.userData.isFace = true;
      P.head.scale.setScalar(o.headK ?? 1.22);
      const cap = hairCap(P, hair, o.capK ?? 1.04);
      if (o.coat) { const cm = mk(o.coat, 0.82); const c = mesh(torso(H, o.girl ? WOMAN : MAN), cm, P.spine); c.scale.set(1.08, 0.99, 1.1); for (let i = 0; i < 2; i++) { mesh(limb(0.027 * H, 0.022 * H, 0.165 * H, 0.002 * H), cm, P.sh[i]); mesh(limb(0.021 * H, 0.017 * H, 0.15 * H, 0.002 * H), cm, P.el[i]); } if (o.collar) { const cl = mesh(new THREE.TorusGeometry(0.026 * H, 0.008 * H, 6, 16), mk(o.collar, 0.85), P.spine, 0, 0.31 * H, 0.004 * H); cl.rotation.x = Math.PI / 2; } }
      if (o.skirt) { const sk = mk(o.skirt, 0.86); sk.side = THREE.DoubleSide; const j = joint(P.hips, 0, 0.06 * H, 0); mesh(skirtGeo(H, 0, 0.062, 0.1, 0.3, 0.03), sk, j); }
      if (o.scarf) { const sm = mk(o.scarf, 0.85); const s = mesh(new THREE.TorusGeometry(0.03 * H, 0.012 * H, 8, 18), sm, P.spine, 0, 0.312 * H, 0.004 * H); s.rotation.x = Math.PI / 2 - 0.15; const t = mesh(new THREE.BoxGeometry(0.02 * H, 0.08 * H, 0.008 * H), sm, P.spine, 0.018 * H, 0.27 * H, 0.05 * H); t.rotation.z = 0.15; }
      // 头发
      if (o.hairStyle === 'long') { const b = mesh(new THREE.SphereGeometry(0.05 * H, 12, 10), hair, P.head, 0, -0.045 * H, -0.032 * H); b.scale.set(1.18, 1.75, 0.72); for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.022 * H, 10, 8), hair, P.head, s * 0.05 * H, -0.035 * H, -0.004 * H); l.scale.set(0.7, 2.0, 0.9); } }
      if (o.hairStyle === 'bun') { mesh(new THREE.SphereGeometry(0.026 * H, 12, 10), hair, P.head, 0, 0.05 * H, -0.04 * H); }
      if (o.hairStyle === 'braid') { const br = (P.braid = joint(P.head, 0, -0.012 * H, -0.05 * H)); for (let i = 0; i < 6; i++) { const k = i / 5, bb = mesh(new THREE.SphereGeometry(0.014 * H * (1 - k * 0.3), 10, 8), hair, br, 0, -k * 0.15 * H, -Math.sin(k * Math.PI) * 0.012 * H); bb.scale.set(1, 1.3, 0.9); } }
      if (o.hairStyle !== 'cap' && o.hairStyle !== 'hat') { const f = mesh(new THREE.SphereGeometry(0.03 * H, 12, 8), hair, P.head, 0.004 * H, 0.05 * H, 0.032 * H); f.scale.set(1.8, 0.48, 1.0); f.rotation.z = -0.12; }          // 刘海、额前的头发
      if (o.glasses) { const gm = mk(0x2a2622, 0.4); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.012 * H, 0.0022 * H, 6, 16), gm, P.head, s * 0.02 * H, 0.008 * H, 0.056 * H); r.rotation.y = s * 0.15; } mesh(new THREE.BoxGeometry(0.014 * H, 0.002 * H, 0.002 * H), gm, P.head, 0, 0.01 * H, 0.058 * H); }
      if (o.flatcap) { const cm = mk(o.flatcap, 0.9); const c = mesh(new THREE.SphereGeometry(0.064 * H, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm, P.head, 0, 0.022 * H, -0.002 * H); c.scale.set(1.0, 0.55, 1.08); c.rotation.x = -0.12; const br = mesh(new THREE.CylinderGeometry(0.042 * H, 0.044 * H, 0.006 * H, 16, 1, false, -Math.PI / 2, Math.PI), cm, P.head, 0, 0.026 * H, 0.04 * H); br.rotation.x = 0.22; br.scale.set(1, 1, 0.7); }
      if (o.beanie) {          // Lily 的粉色毛线帽：帽身、一圈翻边、顶上一个绒球
        const hm = M(o.beanie, 0.92); hm.userData.inkFg = true; fmGlowable(hm); hm.userData.c0 = hm.color.clone(); SX.hatM = hm; const hg = (P.hat = joint(P.head, 0, 0.006 * H, -0.004 * H)); hg.rotation.x = -0.18;
        const c = mesh(new THREE.SphereGeometry(0.066 * H, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hm, hg, 0, 0.012 * H, 0); c.scale.set(0.98, 1.05, 1.02);
        const cf = mesh(new THREE.TorusGeometry(0.06 * H, 0.012 * H, 8, 24), hm, hg, 0, 0.02 * H, 0); cf.rotation.x = Math.PI / 2; cf.scale.set(1.0, 1.06, 1);
        mesh(new THREE.SphereGeometry(0.022 * H, 12, 10), hm, hg, 0, 0.083 * H, -0.004 * H);
        P.hatMeshes = []; hg.traverse((m) => { if (m.isMesh) P.hatMeshes.push(m); });
      }
      P.cap = cap; P.root.visible = false; P.root.scale.setScalar(0.001); TH.add(P.root); setFace(P, o.face ?? 'smile'); P.baseY = FM.GY; P.seat = 0; P.tint = 0; P.tintTo = 0; SX.all.push(P); return P;
    };
    // ── 狗 Oscar：一只奶油色的拉布拉多（身子、头、耷拉的耳朵、四条腿、一条会摇的尾巴）
    const fmDog = () => {
      const g = new THREE.Group(), cm = fmGlowable(fmInk(M(0xead6ae, 0.85))), dk = fmInk(M(0x2a211c, 0.5)); cm.userData.c0 = cm.color.clone();
      const D = { root: g, mats: [cm, dk], H: 0.06 }, body = (D.body = joint(g, 0, 0.034, 0));
      mesh(new THREE.SphereGeometry(1, 16, 12), cm, body, 0, 0, 0).scale.set(0.017, 0.016, 0.036);
      mesh(new THREE.SphereGeometry(1, 14, 10), cm, body, 0, 0.004, 0.022).scale.set(0.016, 0.017, 0.016);
      const head = (D.head = joint(body, 0, 0.018, 0.036)); mesh(new THREE.SphereGeometry(0.0135, 14, 10), cm, head, 0, 0.004, 0);
      const sn = mesh(new THREE.SphereGeometry(1, 12, 8), cm, head, 0, -0.002, 0.014); sn.scale.set(0.0075, 0.0065, 0.011);
      mesh(new THREE.SphereGeometry(0.0034, 8, 6), dk, head, 0, 0.0004, 0.0245);
      for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(0.0018, 6, 5), dk, head, s * 0.0062, 0.0075, 0.0115); const e = mesh(new THREE.SphereGeometry(1, 10, 8), cm, head, s * 0.0125, 0.0015, -0.002); e.scale.set(0.004, 0.011, 0.007); e.rotation.z = s * 0.25; }
      D.legs = []; for (const [x, z] of [[-0.009, 0.024], [0.009, 0.024], [-0.009, -0.024], [0.009, -0.024]]) { const j = joint(g, x, 0.032, z); mesh(new THREE.CylinderGeometry(0.0042, 0.0036, 0.03, 8), cm, j, 0, -0.016, 0); mesh(new THREE.SphereGeometry(0.0045, 8, 6), cm, j, 0, -0.031, 0.002); D.legs.push(j); }
      const tail = (D.tail = joint(body, 0, 0.008, -0.034)); const tm = mesh(new THREE.CylinderGeometry(0.0022, 0.0035, 0.026, 6), cm, tail, 0, 0.012, -0.004); tm.rotation.x = -0.35;
      g.visible = false; g.scale.setScalar(0.001); TH.add(g); D.run = 0; D.sit = 0; D.wag = 0; D.ph = 0; return D;
    };
    // ── 小东西：网球拍、网球、球网；国际象棋盘；扶手椅、落地灯、书
    const FMSTR = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#e4e8d4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,96,80,0.75)'; x.lineWidth = 2; for (let i = 4; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });          // 网球拍的网线
    const fmRacket = () => { const g = new THREE.Group(), fm = fmGlowable(fmInk(M(0x3f5f8a, 0.45))), gm = fmInk(M(0x2a2a2e, 0.6)), sm = fmInk(M(0xffffff, 0.8, { map: FMSTR, side: THREE.DoubleSide })); mesh(new THREE.CylinderGeometry(0.0015, 0.0017, 0.014, 6), gm, g, 0, -0.004, 0); mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.014, 6), fm, g, 0, -0.017, 0);          // 握把（深色）和拍颈
      const hd = joint(g, 0, -0.034, 0); const ring = mesh(new THREE.TorusGeometry(0.0095, 0.0013, 6, 24), fm, hd, 0, 0, 0); ring.scale.set(0.78, 1.12, 1); const st = mesh(new THREE.CircleGeometry(0.009, 20), sm, hd, 0, 0, 0); st.scale.set(0.78, 1.12, 1); g.userData.head = hd; g.userData.mats = [fm]; g.visible = false; return g; };
    const fmChess = () => {          // 一张小矮桌，上面一副国际象棋（为了看得清，棋盘和棋子比实物大一点）
      const g = new THREE.Group(), tex = canvasTex(256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#5b4636' : '#efe4cf'; x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } x.strokeStyle = '#3c2c20'; x.lineWidth = 8; x.strokeRect(0, 0, w, h); });
      g.add(fmProp([fb(0, 0.036, 0, 0.056, 0.005, 0.044, 0x8a6446), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => fb(sx * 0.022, 0.017, sz * 0.016, 0.005, 0.034, 0.005, 0x6e4e36))], 0.7));
      const bm = fmGlowable(fmInk(M(0xffffff, 0.6, { map: tex }))); SX.boardM = bm; const bd = mesh(new THREE.BoxGeometry(0.042, 0.003, 0.042), bm, g, 0, 0.04, 0);
      const pw = fmInk(M(0xf4efe2, 0.5)), pb = fmInk(M(0x2a2420, 0.45)); fmGlowable(pw); fmGlowable(pb); SX.pieceM = [pw, pb];
      const pawn = lathe([[0.0045, 0], [0.0045, 0.0015], [0.0025, 0.003], [0.0018, 0.0065], [0.0032, 0.0075], [0.0001, 0.0105]], 12), king = lathe([[0.005, 0], [0.005, 0.0018], [0.0028, 0.0036], [0.0022, 0.011], [0.0036, 0.0125], [0.0026, 0.0145], [0.0001, 0.016]], 12);
      SX.pieces = [];
      for (const [i, j, k, wte] of [[1, 6, 0, 1], [3, 6, 0, 1], [4, 7, 1, 1], [2, 1, 0, 0], [4, 1, 0, 0], [3, 0, 1, 0], [5, 2, 0, 0]]) { const p = mesh(k ? king : pawn, wte ? pw : pb, g, -0.0184 + i * 0.00525, 0.0415, -0.0184 + j * 0.00525); p.scale.setScalar(0.8); SX.pieces.push(p); }
      SX.movePiece = SX.pieces[1]; SX.moveFrom = SX.movePiece.position.clone(); SX.moveTo = SX.moveFrom.clone().add(fmV(0, 0, -0.0105));          // Sam 走的那一步：白兵往前两格
      g.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); return g;
    };
    const fmReadCorner = () => {          // 读书的角落：一块圆地毯、一把扶手椅、一张小脚凳、一盏落地灯
      const g = new THREE.Group(), rug = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b9a184'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.strokeStyle = '#8e7458'; x.lineWidth = 10; for (const r of [0.44, 0.34]) { x.beginPath(); x.arc(w / 2, h / 2, w * r, 0, 7); x.stroke(); } });
      const rm = new THREE.Mesh(new THREE.CircleGeometry(0.13, 40), envM(0xffffff, 0.95, { map: rug, transparent: true })); rm.rotation.x = -Math.PI / 2; rm.position.set(FMR.rug[0], FM.GY + 0.0012, FMR.rug[1]); rm.scale.set(1.15, 1, 0.8); rm.receiveShadow = true; rm.raycast = () => {}; rm.userData.noFrame = true; g.add(rm);
      { const c = new THREE.Group(); c.position.set(FMR.chair[0], FM.GY, FMR.chair[1]); c.rotation.y = FMR.chairYaw; g.add(c);          // 两人坐的小沙发：妈妈和 Lily 并排坐
        c.add(fmProp([fb(0, 0.022, 0, 0.1, 0.016, 0.054, 0x8a5a4a), fb(0, 0.05, -0.025, 0.1, 0.058, 0.012, 0x8a5a4a), ...[-1, 1].map((s2) => fb(s2 * 0.053, 0.034, 0.0, 0.01, 0.026, 0.054, 0x7e5244)), fb(-0.023, 0.033, 0.003, 0.045, 0.008, 0.044, 0x9a6a58), fb(0.023, 0.033, 0.003, 0.045, 0.008, 0.044, 0x9a6a58), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => fb(sx * 0.046, 0.007, sz * 0.022, 0.006, 0.014, 0.006, 0x4e3626))], 0.85)); }
      { const [lx, lz] = FMR.lamp; g.add(fmProp([fc(lx, FM.GY + 0.002, lz, 0.012, 0.004, 0x3d3a36), fc(lx, FM.GY + 0.06, lz, 0.0016, 0.12, 0x3d3a36)], 0.6));
        const sm = (SX.shadeM = M(0xf1e3c4, 0.8, { emissive: new THREE.Color(0xffc477), emissiveIntensity: 0, side: THREE.DoubleSide })); sm.userData.inkFg = true; SX.lampMesh = mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.02, 16, 1, true), sm, g, lx, FM.GY + 0.124, lz);
        SX.lampHalo = glowHalo(0.05, 0xffc070, 0); SX.lampHalo.position.set(lx, FM.GY + 0.118, lz); g.add(SX.lampHalo);
        SX.lampPool = glowPool(0.15, 0xffcf8a, 0.6); SX.lampPool.position.set(FMR.rug[0] - 0.01, FM.GY + 0.0022, FMR.rug[1] - 0.01); SX.lampPool.material.opacity = 0; g.add(SX.lampPool); }
      g.traverse((o) => { if (o.isMesh && !o.isSprite) o.raycast = () => {}; }); return g;
    };
    const fmBook = () => {          // 打开的书：左右两页、一张会翻的书页
      const g = new THREE.Group(), pm = fmGlowable(fmInk(M(0xf6f1e4, 0.85))), cm = fmGlowable(fmInk(M(0x5d6f8c, 0.7))); SX.bookM = [pm, cm];
      for (const s of [-1, 1]) { const h = joint(g, 0, 0, 0); h.rotation.z = s * 0.28; mesh(new THREE.BoxGeometry(0.02, 0.0016, 0.026), cm, h, s * 0.01, -0.0012, 0); mesh(new THREE.BoxGeometry(0.019, 0.002, 0.024), pm, h, s * 0.0095, 0.0004, 0); }
      const pg = (SX.page = joint(g, 0, 0.0012, 0)); mesh(new THREE.BoxGeometry(0.019, 0.0006, 0.024), pm, pg, 0.0095, 0, 0);
      g.visible = false; TH.add(g); return g;
    };
    // ── 进出场、走路、坐
    const fmIn = (F, d = 0) => { F.root.visible = true; if (!F.pop || F.pop.out) F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); };
    const fmOut = (F, d = 0) => { if (!F.root.visible) { F.pop = null; return; } F.pop = { t: -d / 0.45, out: true }; if (!d) F.mv = null; SX.pops.add(F); };
    const fmPut = (F, x, z, face, d = 0) => { F.root.position.set(x, FM.GY, z); F.mv = null; F.ride = false; if (face != null) F.root.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z); F.yaw = null; if (!F.root.visible || F.pop?.out) fmIn(F, d); };
    const fmFace = (F, x, z) => { F.yaw = typeof x === 'number' && z === undefined ? x : Math.atan2(x - F.root.position.x, z - F.root.position.z); };
    const fmWalk = (F, pts, dur, d = 0, face = null, o = {}) => { F.ride = false; const P = [F.root.position.clone(), ...pts.map(([x, z]) => fmV(x, 0, z))], cum = [0]; P[0].y = 0; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); F.mv = { P, cum, L: cum[cum.length - 1] || 1e-6, t: -d / dur, dur, face: face == null ? null : typeof face === 'number' ? face : Math.atan2(face[0] - pts[pts.length - 1][0], face[1] - pts[pts.length - 1][1]), run: !!o.run }; };
    const fmGo = (F, pts, dur, face, d = 0, o = {}) => { const last = pts[pts.length - 1]; if (!F.root.visible || F.pop?.out) { fmPut(F, last[0], last[1], face, d); return; } fmWalk(F, pts, dur, d, face, o); };
    // ── 亮：常亮（暖光）、脉冲；照片里定住的人淡一点（像印出来的照片），活过来时颜色回来
    const fmPulse = (mats, d = 0, a = 1, dur = 1.0) => SX.pulses.push({ mats, t: -d, dur, a });
    const fmGlow = (mats, v) => { for (const m of mats) if (m && m.userData.gl != null) m.userData.glTo = v; };
    const fmMats = (F) => (F.mats || []).filter((m) => !m.userData.isFace);
    const fmFreeze = (F, on = true) => { F.frozen = on; F.tintTo = on ? 1 : 0; if (on) { F.pz = { ...(F.pz || {}) }; } };
    const fmAlive = (F) => { fmFreeze(F, false); fmPulse(fmMats(F), 0, 0.7, 0.8); };
    // ── 取景（全课一个）
    const CAM = { framed: false };
    const frKey = () => (S.L.pcard ? 'stageC' : 'stage');
    const camBack = () => setFrame(frKey(), FM.DIR);
    const camHome = () => { if (CAM.framed) return; CAM.framed = true; setFrame(frKey(), FM.DIR); };
    // ── 位置（TH 坐标：x 向右，z 朝镜头）
    const FMP = {          // 照片里的位置
      dad: [-0.125, -0.17], grandma: [-0.06, -0.225], grandpa: [0.01, -0.23], mum: [0.08, -0.215], lily: [0.055, -0.165],          // 挨着站，像课本那张全家福：爸爸单膝跪着、Sam 在他膝上，Lily 在妈妈身前
      gmBehind: [-0.16, -0.205], gpBehind: [-0.088, -0.207], dog: [-0.025, -0.19],
      // 第 3 段：三个孙辈站到爷爷奶奶跟前
      gm3: [-0.045, -0.212], gp3: [0.02, -0.212], sam3: [-0.067, -0.19], lily3: [-0.012, -0.19], lucy3: [0.054, -0.19], dad3: [-0.15, -0.24], mum3: [0.135, -0.245], dog3: [-0.15, -0.13],
    };
    const FMO = { lilyHi: [0.0, 0.1], lilyAside: [0.29, 0.06], dadT: [0.41, -0.1], lilyT: [0.28, 0.09], net: [0.345, -0.005], chess: [-0.14, -0.1], lucyFrom: [0.52, 0.12] };
    const FMR = { chair: [0.34, -0.005], chairYaw: -0.5, lamp: [0.43, -0.08], rug: [0.33, 0.012] };
    const fmSeat = (sx) => { const c = Math.cos(FMR.chairYaw), s2 = Math.sin(FMR.chairYaw), lx = sx, lz = 0.006; return [FMR.chair[0] + lx * c + lz * s2, FMR.chair[1] - lx * s2 + lz * c]; };          // 沙发上左右两个座位（世界坐标）
    const buildMore = () => {
      frameBox('stage', 0.05, 0.15, -0.06, 0.81, 0.28, 0.36, TH); frameBox('stageC', 0.05, 0.155, 0.0, 0.81, 0.3, 0.5, TH);          // 左边让出控制卡的位置；框边的戏在相框右边
      const pc = (SX.pc = {});
      pc.lawn = piece(fmLawn(), 0, 0, false);
      pc.inGround = piece(fmInGround(), 0, 0, false); pc.hills = piece(fmHills(), 0, 0, false); pc.cottage = piece(fmCottage(), 0, 0, false);
      pc.frame = piece(fmFrame(), 0, 0, false);
      pc.chess = piece((() => { const o = new THREE.Group(), c = fmChess(); c.position.set(FMO.chess[0], FM.GY, FMO.chess[1]); o.add(c); return o; })(), 0, 0, false);
      pc.read = piece(fmReadCorner(), 0, 0, false);
      pc.net = piece((() => { const o = new THREE.Group(), [nx, nz] = FMO.net, a = Math.atan2(FMO.lilyT[0] - FMO.dadT[0], FMO.lilyT[1] - FMO.dadT[1]) + Math.PI / 2, n = new THREE.Group(); n.position.set(nx, FM.GY, nz); n.rotation.y = a; o.add(n);
        n.add(fmProp([fc(-0.055, 0.02, 0, 0.0018, 0.04, 0x3d4048), fc(0.055, 0.02, 0, 0.0018, 0.04, 0x3d4048), fb(0, 0.037, 0, 0.11, 0.004, 0.002, 0xf2f0ea)], 0.6));
        const nt = canvasTex(128, 32, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(40,44,52,0.85)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
        const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.024), new THREE.MeshStandardMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.3 })); nm.position.set(0, 0.023, 0); nm.raycast = () => {}; nm.userData.noFrame = true; nm.userData.noOutline = true; n.add(nm);
        SX.netG = n; return o; })(), 0, 0, false);
      // 人：Lily（粉帽子）、爸爸 Fred、弟弟 Sam、妈妈 Jane、爷爷 Jack、奶奶 Sarah；堂（表）姐妹 Lucy
      SX.lily = fmPerson({ H: 0.118, girl: true, headK: 1.32, kind: 'kid', top: 0xe8dcc6, pants: 0x3d3f4f, shoe: 0x5a3e2c, hair: 0x9a6a3e, hairStyle: 'long', beanie: 0xe8799a, face: 'smile' });
      SX.dad = fmPerson({ H: 0.156, top: 0xdedad2, coat: 0x34405a, collar: 0xe3e0d8, pants: 0x3a3f4a, shoe: 0x3a2c22, hair: 0x3b2a1e, face: 'smile' });
      SX.sam = fmPerson({ H: 0.09, headK: 1.45, kind: 'kid', top: 0x6c86a8, pants: 0x3c4352, shoe: 0x6a4a32, hair: 0x7a5234, scarf: 0x2f3a56, face: 'smile' });
      SX.mum = fmPerson({ H: 0.148, girl: true, top: 0xf0e8d8, pants: 0x3b4150, shoe: 0x6b4a32, hair: 0xb88a5a, hairStyle: 'long', face: 'smile' });
      SX.gp = fmPerson({ H: 0.15, top: 0xe6e2da, coat: 0x7a6e5e, pants: 0x4a4740, shoe: 0x2e2620, hair: 0xd8d6d0, hairStyle: 'cap', flatcap: 0x6e6658, face: 'smile' });
      SX.gm = fmPerson({ H: 0.142, girl: true, top: 0xe8e2d8, coat: 0x8a7e94, pants: 0x4a4650, skirt: 0x5e5a66, shoe: 0x3a2e28, hair: 0xd9d6d0, hairStyle: 'bun', face: 'smile' });
      SX.lucy = fmPerson({ H: 0.116, girl: true, headK: 1.32, kind: 'kid', top: 0x7f9a74, pants: 0x3d3f4f, shoe: 0x5a3e2c, hair: 0x3a2418, hairStyle: 'braid', face: 'smile' });
      SX.fam = [SX.dad, SX.sam, SX.mum, SX.gp, SX.gm, SX.lily]; SX.kids = [SX.sam, SX.lily, SX.lucy];
      SX.dog = fmDog();
      SX.racketD = fmRacket(); SX.racketL = fmRacket(); TH.add(SX.racketD); TH.add(SX.racketL); SX.racketD.userData.F = SX.dad; SX.racketL.userData.F = SX.lily; for (const r of [SX.racketD, SX.racketL]) { r.scale.setScalar(0.001); r.userData.k = 0; r.userData.want = 0; }
      SX.racketL.scale.multiplyScalar(1); SX.ball = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 12, 10), fmGlowable(fmInk(M(0xd9e45a, 0.6)))); SX.ball.visible = false; SX.ball.raycast = () => {}; TH.add(SX.ball);
      SX.book = fmBook();
      // 眨眼：照引擎画脸的样子，一只眼弯成笑眼、一只睁着（只有这一课用）
      FACE_TEX.wink = canvasTex(256, 216, (x) => {          // 眨眼要在小尺寸下也看得清：闭着的那只眼画成又粗又弯的笑眼，睁着的那只画大、带高光，眉毛一高一低，嘴咧开笑
        x.clearRect(0, 0, 256, 216); x.lineCap = 'round'; x.lineJoin = 'round'; const ink = '#2b1d18', lip = '#8e3b30', EX = 32, EY = 90;
        for (const sx of [-1, 1]) { const gg = x.createRadialGradient(128 + sx * 46, 124, 1, 128 + sx * 46, 124, 19); gg.addColorStop(0, 'rgba(226,100,100,0.7)'); gg.addColorStop(1, 'rgba(226,100,100,0)'); x.fillStyle = gg; x.fillRect(128 + sx * 46 - 20, 104, 40, 40); }
        x.fillStyle = ink; x.beginPath(); x.ellipse(128 - EX, EY, 10, 13, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(128 - EX + 3, EY - 5, 3.4, 0, 7); x.fill();
        x.strokeStyle = ink; x.lineWidth = 10; x.beginPath(); x.arc(128 + EX, EY + 9, 15, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
        x.lineWidth = 6; x.beginPath(); x.moveTo(128 - EX - 14, 56); x.lineTo(128 - EX + 14, 52); x.stroke(); x.beginPath(); x.moveTo(128 + EX - 14, 66); x.lineTo(128 + EX + 14, 60); x.stroke();
        x.fillStyle = lip; x.beginPath(); x.moveTo(104, 142); x.quadraticCurveTo(128, 190, 152, 142); x.closePath(); x.fill(); x.fillStyle = '#e08a80'; x.beginPath(); x.ellipse(128, 165, 11, 5, 0, 0, 7); x.fill();
      });
      // 颜色槽：bal = Lily；chopin = 爸爸；folk = 爷爷奶奶
      ACT.bal.mats.push(...fmMats(SX.lily)); ACT.chopin.mats.push(...fmMats(SX.dad)); ACT.folk.mats.push(...fmMats(SX.gp), ...fmMats(SX.gm));
      // 点画面：人和几样东西用真实表面判前后（挡在前面的先点到）
      const ray = (o) => o.traverse((m) => { if (m.isMesh && !m.material.transparent && !m.userData.noOutline && m !== m.parent?.userData?.face) m.raycast = THREE.Mesh.prototype.raycast; });
      for (const F of SX.all) ray(F.root); ray(SX.dog.root); ray(SX.racketD); ray(SX.racketL); for (const k of ['chess', 'cottage']) ray(SX.pc[k].g); ray(SX.netG);
    };
    const ensurePaper = () => {};
    // ── 重置：hard（从头、拨到某一秒）全部归零；换段时只把目标归零，正在亮着的东西慢慢回去
    const FMTO = { nightLampTo: 0, rallyOn: 0, readOn: 0, chessK: 0, wink: 0 };
    const fmReset = (hard = false) => {
      Object.assign(SX, { padT: 0, vz: null, rally: null, readT: null, chessT: null, dogRun: null, hugK: 0, snap: null }, FMTO);
      SX.pulses.length = 0;
      for (const m of SX.glowM) { m.userData.glTo = 0; if (hard) { m.userData.gl = 0; m.emissiveIntensity = 0; } }
      for (const F of SX.all) { F.armT = null; F.legs = null; F.tilt = 0; F.rate = 0; if (hard) { F.ride = false; F.seat = 0; F.seatK = 0; F.tint = F.tintTo = 0; F.frozen = false; } }
      for (const r of [SX.racketD, SX.racketL]) { r.userData.want = 0; if (hard) { r.userData.k = 0; r.visible = false; r.scale.setScalar(0.001); } }
      SX.ball.visible = false; SX.book.visible = false; SX.bookOn = 0;
      if (hard) { SX.lamp = 0; SX.movePiece.position.copy(SX.moveFrom); SX.dog.root.visible = false; SX.dog.root.scale.setScalar(0.001); SX.dog.pop = null; SX.dog.mv = null; SX.dog.sit = 0; SX.dog.run = 0; }
    };
    const sxReset = () => {          // 从头读：人都收起来
      for (const F of SX.all) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; F.mv = null; F.yaw = null; F.ride = false; poseSet(F, {}); setFace(F, 'smile'); F.lookTo = 0; }
      SX.pops.clear(); fmReset(true); SX.on = CUR; SX.fwd = false; const G = SX.dog; G.root.visible = false; G.root.scale.setScalar(0.001); G.pop = null; G.mv = null;
      MEL.sTo = 0; MEL.aTo = 0; OBJ.plTo = 0;
    };
    // 不换地方：七个布景一直在台上
    const FMALL = ['lawn', 'inGround', 'hills', 'cottage', 'frame'];
    const KEEP = { p1: ['lawn'], p2: FMALL, p3: FMALL };
    const sceneTo = (key) => {          // 换段：同一个地方，世界不清空；顺着读到下一段时，人都留在原地
      const pc = SX.pc, keep = new Set((KEEP[key] || []).map((k) => pc[k]));
      const name = new Map(Object.entries(pc).map(([k, P]) => [P, k]));
      PIECES.forEach((P) => { if (!keep.has(P) && P.to > 0 && name.has(P)) sink(P, 0); });
      G.growTo = 0; G.floorTo = 0; OBJ.chandTo = 0;
      for (const F of [...OBJ.all, OBJ.altA, OBJ.altB]) F.root.visible = false;
      const prev = SX.on, fwd = !!prev && +key.slice(1) === +prev.slice(1) + 1; SX.on = key;
      if (!fwd) { let n = 0; for (const F of SX.all) { if (F.root.visible) fmOut(F, Math.min(0.5, 0.05 * n++)); else fmOut(F); } if (SX.dog.root.visible) SX.dog.pop = { t: 0, out: true }; }
      SX.vz = null; SX.fwd = fwd;
      wordsOut(); ghostsOut(); REPLAY.kind = null; for (const k in TMP_ST) delete TMP_ST[k];
      for (const k of MAIN) { RIM[k].to = 0; RIM[k].pulse = -1; RINGS[k].holdTo = 0; } GZ.to = 0; GZ.until = 0; WAVE.t = -1; WAVE.m.material.opacity = 0;
      MEL.sTo = 0; OBJ.plTo = 0; MEL.aTo = 0; OBJ.spinTo = 0; OBJ.fiddleTo = 0;
      Object.assign(OBJ, { daisTo: 0, leanTo: 0, clapTo: 0, glowTo: 0, roofTo: 1 });
      for (const k in ACT) { ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].greyTo = 0; }
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null; SP.follow = null;
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
    };
    const fmFol = (fn) => () => Wd.worldToLocal(TH.localToWorld(fn().clone()));
    const look = (key, fn, o = {}) => { SP.follow = fmFol(fn); SP.angTo = o.ang ?? 0.3; SP.Ito = 0.55 * (o.I ?? 0.8); };          // 一束淡淡的光跟着这一刻的主角
    const auto2 = (ref, text) => { for (const g of GW) if (!g.tap) g.out = true; PH.phrase(ref, text, 'auto'); };
    const fmStart = () => { G.growTo = 0; G.floorTo = 0; blob.userData.to = 0; OBJ.chandTo = 0; };
    const fmTop = (F, dy = 0.03) => toTH(F.root, 0, (F.H ?? 0.1) * (F.seatK || F.ride || F.pk?.kneel > 0.5 ? 0.72 : 1) + dy, 0);
    const fmAt = (x, y, z) => () => fmV(x, y, z);
    // ── 声音：网球击球的一声“啵”（只在打网球那几拍）
    const fmSnd = (kind) => {
      if (!S.L.snd || S.mode !== 'play' || FF) return; const c = sndCtx(); if (!c || !SND.out) return; const t0 = c.currentTime + 0.01;
      if (kind === 'pock') { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(240, t0 + 0.05); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.09, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.1); }
    };
    // ── 照片：一家人各回各的位置、摆好拍照的姿势
    const fmPose = {
      dad: () => { poseSet(SX.dad, { kneel: 1 }); SX.dad.armT = [{ i: 0, at: () => fmSamWaist(-1), w: 0.9, cond: () => SX.sam.rideK > 0.6 }, { i: 1, at: () => fmSamWaist(1), w: 0.6, cond: () => SX.sam.rideK > 0.6 }]; },
      sam: () => { poseSet(SX.sam, {}); SX.sam.ride = true; SX.sam.legs = 'dangle'; SX.sam.mv = null; },
      mum: () => { poseSet(SX.mum, {}); SX.mum.armT = [{ i: 0, at: () => fmShoulder(SX.lily, 1), w: 0.85, cond: fmLilyHome }]; },
      gp: () => { poseSet(SX.gp, { hold: 0.25 }); }, gm: () => { poseSet(SX.gm, { hold: 0.35 }); }, lily: () => { poseSet(SX.lily, {}); },
    };
    const fmLilyHome = () => { const L = SX.lily; return SX.lilyHome && !L.mv && L.root.visible && Math.hypot(L.root.position.x - FMP.lily[0], L.root.position.z - FMP.lily[1]) < 0.02; };
    const fmFaceCam = 0;          // 照片里的人朝镜头
    const fmHome = (F, x, z, d = 0, dur = 0.9) => { const [ax, az] = F.root.position.x !== undefined ? [F.root.position.x, F.root.position.z] : [x, z]; const out = az > FR.z - 0.005; fmGo(F, out ? [[THREE.MathUtils.clamp(fmL(ax, x, 0.35), -0.15, 0.15), FR.z + 0.05], [x, z]] : [[x, z]], dur, fmFaceCam, d); };          // 回照片里的位置（在框外的先走到框口再进去）
    const fmPhoto0 = (alive = false, withLily = true) => {          // 第 1、2 段开头的照片：爸爸单膝跪着、Sam 坐在他膝上，爷爷奶奶站在后面，妈妈和 Lily 在右边
      const p = FMP, pl = [[SX.dad, p.dad, 0.18], [SX.gm, p.grandma, 0.05], [SX.gp, p.grandpa, -0.05], [SX.mum, p.mum, -0.12], ...(withLily ? [[SX.lily, p.lily, -0.1]] : [])];
      pl.forEach(([F, [x, z], yaw], i) => { fmPut(F, x, z, yaw, alive ? 0.1 + i * 0.08 : 0); });
      SX.lilyHome = withLily; for (const k of ['dad', 'gp', 'gm', 'mum', ...(withLily ? ['lily'] : [])]) fmPose[k](); fmSamOn(alive ? 0.4 : 0);
    };
    const fmSamOn = (d = 0) => { const F = SX.sam; fmPose.sam(); F.root.visible = true; if (!F.pop || F.pop.out) { F.root.scale.setScalar(0.001); F.pop = { t: -d / 0.5, out: false }; SX.pops.add(F); } F.root.rotation.y = 0.15; F.yaw = null; };
    const fmMouth = (F, s) => { F.root.updateMatrixWorld(true); return toTH(F.head, s * 0.05 * F.H, -0.03 * F.H, 0.05 * F.H); };          // 说悄悄话：手拢在嘴边
    const fmShoulder = (F, i) => { F.root.updateMatrixWorld(true); return toTH(F.sh[i], 0, 0.01 * F.H, 0); };
    const fmSamWaist = (s) => { const F = SX.sam; F.root.updateMatrixWorld(true); return toTH(F.spine, s * 0.06 * F.H, 0.12 * F.H, 0.02 * F.H); };
    const fmHug = (F, sx = 0, y = 0.25, zf = 0.07) => { F.root.updateMatrixWorld(true); return toTH(F.spine, sx * F.H, y * F.H, zf * F.H); };          // 孩子胸前（身子坐标，单位是他的身高）：爷爷奶奶的手臂从身后弯过来，手搭在这里
    const fmKnee = () => { const D = SX.dad; D.root.updateMatrixWorld(true); const a = toTH(D.thigh[0], 0, 0, 0), b = toTH(D.shin[0], 0, 0, 0); return a.lerp(b, 0.62).add(fmV(0, 0.03 * D.H, 0)); };
    const fmFreezeAll = (except = []) => { for (const F of SX.fam) if (!except.includes(F)) fmFreeze(F, true); };
    const PX = {
      p1: {
        anchors: { bal: (t) => (/family/.test(t || '') ? fmV(0, 0.27, -0.2) : /photo/.test(t || '') ? fmV(0, 0.31, FR.z) : fmTop(SX.lily, 0.035)) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); rise(SX.pc.lawn, 0.1); rise(SX.pc.frame, 0.45); SX.photoOn = false; for (const k of ['inGround', 'hills', 'cottage']) sink(SX.pc[k], 0); const P = SX.lily; fmPut(P, ...FMO.lilyHi, 0, 0.35); poseSet(P, { wave: 1 }); setFace(P, 'joy'); look('bal', () => fmTop(P, -0.05), { ang: 0.3, I: 0.9 }); } },          // Hi：书页上铺开一片草地，Lily 站在中间朝我们挥手
          { at: 1, run: () => { const P = SX.lily; poseSet(P, {}); setFace(P, 'smile'); } },          // I’m Lily
          { at: 3, run: () => { rise(SX.pc.inGround, 0); rise(SX.pc.hills, 0.35); rise(SX.pc.cottage, 0.6); look('bal', () => fmV(0, 0.06, -0.35), { ang: 0.5, I: 0.7 }); } },          // from Ireland：后面长出爱尔兰的乡间：绿山、石墙、白墙小屋
          { at: 6, run: () => { fmPhoto0(true, false); for (const F of SX.fam) if (F !== SX.lily) setFace(F, 'joy'); poseSet(SX.gp, { wave: 1 }); poseSet(SX.gm, { wave: 0.8 }); const P = SX.lily; poseSet(P, { ask: 1 }); setFace(P, 'joy'); look('bal', () => fmV(-0.02, 0.1, -0.18), { ang: 0.6, I: 0.7 }); } },          // I love my big family：一家人在她身后站进来，笑着挥手；Lily 张开双手（就是他们）
          { at: 10, run: () => { SX.snap = 0; SX.photoOn = true; fmFreezeAll([SX.lily]); for (const F of SX.fam) if (F !== SX.lily) setFace(F, 'smile'); fmPose.gp(); fmPose.gm(); const P = SX.lily; poseSet(P, {}); fmWalk(P, [FMO.lilyAside], 0.7, 0, -0.5); setFace(P, 'smile'); } },          // Here’s a photo of us：相框从草地上立起来，一家人定成一张照片；Lily 让到右边
          { at: 12, run: () => { const P = SX.lily; P.pointI = 0; P.pointT = fmV(0.0, 0.14, FR.z); poseSet(P, { point: 1 }); look('bal', () => fmV(0, 0.14, FR.z), { ang: 0.7, I: 0.6 }); } },          // photo：她指着照片
          { at: 15, run: () => { const P = SX.lily; poseSet(P, {}); fmWalk(P, [[0.15, 0.0], FMP.lily], 0.75, 0, -0.1, { run: true }); SX.lilyIn = 0.85; look('bal', () => fmTop(SX.lily, -0.04), { ang: 0.3, I: 0.9 }); } },          // I’m the one：她小跑着跨进相框，站回自己的位置
          { at: 20, run: () => { fmPulse([SX.hatM], 0, 1.2, 1.6); } },          // the pink hat：粉帽子亮一下
        ],
        tableau: Array(4).fill(() => {}),
      },
      p2: {
        anchors: { chopin: (t) => (/tennis/.test(t || '') ? fmV(0.345, 0.2, -0.005) : fmTop(SX.dad, 0.035)), bal: () => fmV(FMR.chair[0] - 0.04, 0.2, FMR.chair[1] + 0.02), folk: () => fmV(-0.12, 0.27, -0.2) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); for (const k of FMALL) rise(SX.pc[k], 0); if (!SX.fwd || !SX.lily.root.visible) { fmPhoto0(false); } SX.lilyHome = true; fmFreezeAll(); look('chopin', () => fmTop(SX.dad, -0.05), { ang: 0.32, I: 0.9 }); fmPulse(fmMats(SX.dad), 0.2, 1, 1.2); } },          // This is my dad：照片里的爸爸亮起来
          { at: 3, run: () => { fmAlive(SX.dad); setFace(SX.dad, 'smile'); SX.dad.lookTo = 0.0; } },          // dad：他活过来，冲我们笑
          { at: 7, run: () => { const D = SX.dad; setFace(D, 'proud'); poseSet(D, { kneel: 1, up: 0.25 }); fmPulse(fmMats(D), 0, 0.6, 1.0); } },          // handsome：他挺起身子、抬起下巴
          { at: 8, run: () => { const D = SX.dad, K = SX.sam, L = SX.lily; fmAlive(K); K.ride = false; K.legs = null; fmWalk(K, [[FMP.dad[0] - 0.04, FMP.dad[1] + 0.04]], 0.35, 0, 0.2); SX.samDown = 0.6; D.armT = null; poseSet(D, {}); setFace(D, 'smile'); fmWalk(D, [[-0.11, -0.035], [0.25, -0.035], FMO.dadT], 0.8, 0.2, Math.atan2(FMO.lilyT[0] - FMO.dadT[0], FMO.lilyT[1] - FMO.dadT[1]), { run: true }); SX.racketD.userData.want = 1; rise(SX.pc.net, 0.3); fmAlive(L); SX.lilyHome = false; fmWalk(L, [[0.15, 0.0], FMO.lilyT], 0.75, 0.15, Math.atan2(FMO.dadT[0] - FMO.lilyT[0], FMO.dadT[1] - FMO.lilyT[1]), { run: true }); SX.racketL.userData.want = 1; setFace(L, 'joy'); SX.rally = { t: -0.95, n: -1 }; look('chopin', () => fmV(0.345, 0.08, -0.005), { ang: 0.5, I: 0.85 }); } },          // He often plays tennis with me：Sam 从膝上跳下来；爸爸和 Lily 走出相框，手里各一只球拍，一拍接一拍地打（often：一遍又一遍）
          { at: 9, run: () => {} },          // often：一拍接一拍（见上一拍）
          { at: 10, run: () => {} },          // plays tennis
          { at: 14, run: () => { if (SX.rally) SX.rally.stop = true; look('chopin', () => fmTop(SX.sam, -0.03), { ang: 0.35, I: 0.85 }); } },          // My little brother：这一拍打完，两人回到照片里
          { at: 17, run: () => { const K = SX.sam; fmWalk(K, [[FMP.dad[0] - 0.035, FMP.dad[1] + 0.04]], 0.3, 0.2, 0.2); SX.samUp = 0.65; } },          // Sam, is on his knee：Sam 爬回爸爸的膝上坐好
          { at: 22, run: () => { fmFreeze(SX.dad, true); rise(SX.pc.chess, 0); look('chopin', () => fmV(FMO.chess[0], 0.06, FMO.chess[1]), { ang: 0.35, I: 0.9 }); } },          // Sam is seven：他面前长出一张小矮桌，上面一副国际象棋
          { at: 25, run: () => { const K = SX.sam; poseSet(K, { think: 1, lean: 0.4 }); setFace(K, 'focus'); } },          // and he：他托着腮，盯着棋盘想
          { at: 28, run: () => { const K = SX.sam; poseSet(K, { lean: 0.5 }); K.armT = [{ i: 1, at: () => toTH(SX.movePiece, 0, 0.012, 0), w: 1 }]; SX.chessT = 0; setFace(K, 'joy'); } },          // likes chess：伸手走了一步，笑了
          { at: 30, run: () => { const K = SX.sam; K.armT = null; poseSet(K, {}); setFace(K, 'smile'); fmFreeze(K, true); sink(SX.pc.chess, 0.1); SX.lilyHome = true; fmPose.mum(); look('bal', () => fmTop(SX.mum, -0.05), { ang: 0.32, I: 0.9 }); fmPulse(fmMats(SX.mum), 0.2, 1, 1.2); } },          // This is my mum：棋桌收回去；照片里的妈妈亮起来
          { at: 33, run: () => { fmAlive(SX.mum); setFace(SX.mum, 'smile'); } },          // mum：她活过来
          { at: 38, run: () => { const U = SX.mum; U.armT = [{ i: 0, at: () => fmShoulder(SX.lily, 1), w: 1 }]; poseSet(U, { bow: 0.25 }); U.lookTo = -0.3; setFace(U, 'joy'); } },          // kind：她低头看着 Lily，手轻轻搭在她肩上
          { at: 39, run: () => { const U = SX.mum, L = SX.lily; mood('night', 1.1); U.armT = null; poseSet(U, {}); U.lookTo = 0; fmAlive(L); SX.lilyHome = false; rise(SX.pc.read, 0); const sU = fmSeat(0.024), sL = fmSeat(-0.024); fmWalk(U, [[0.15, -0.02], [sU[0] + 0.03 * Math.sin(FMR.chairYaw), sU[1] + 0.03 * Math.cos(FMR.chairYaw)], sU], 0.95, 0.05, FMR.chairYaw); fmWalk(L, [[0.12, 0.02], [sL[0] + 0.035 * Math.sin(FMR.chairYaw), sL[1] + 0.035 * Math.cos(FMR.chairYaw)], sL], 0.95, 0.12, FMR.chairYaw); SX.sitAt = 1.1; look('bal', () => fmV(FMR.chair[0] - 0.01, 0.06, FMR.chair[1] + 0.02), { ang: 0.45, I: 0.9 }); } },          // She always reads with me at night：天黑下来；妈妈和 Lily 走到框边的小沙发上并排坐下
          { at: 41, run: () => { SX.lampTo = 1; SX.readOn = 1; } },          // reads：台灯亮了，书一页一页翻过去（always：每天晚上都这样）
          { at: 46, run: () => { mood('day', 0.9); SX.readOn = 0; SX.lampTo = 0; SX.bookOn = 0; const U = SX.mum, L = SX.lily; U.legs = null; L.legs = null; U.seat = 0; L.seat = 0; poseSet(U, {}); poseSet(L, {}); fmHome(U, ...FMP.mum, 0.35, 1.0); fmHome(L, ...FMP.lily, 0.45, 1.0); sink(SX.pc.read, 1.2); SX.backHome = 1.5; look('folk', () => fmV(-0.01, 0.16, -0.245), { ang: 0.4, I: 0.9 }); fmPulse([...fmMats(SX.gp), ...fmMats(SX.gm)], 0.2, 1, 1.2); } },          // These are my grandparents：天亮回来；两人回到照片里；爷爷奶奶亮起来
          { at: 49, run: () => { fmAlive(SX.gp); fmAlive(SX.gm); setFace(SX.gp, 'joy'); setFace(SX.gm, 'joy'); } },          // grandparents：两人活过来
          { at: 50, run: () => { poseSet(SX.gp, { wave: 1 }); fmPulse(fmMats(SX.gp), 0, 0.8, 0.8); } },          // Jack：爷爷挥挥手
          { at: 52, run: () => { poseSet(SX.gp, { hold: 0.25 }); poseSet(SX.gm, { wave: 1 }); fmPulse(fmMats(SX.gm), 0, 0.8, 0.8); } },          // Sarah：奶奶挥挥手
          { at: 53, run: () => { poseSet(SX.gm, {}); poseSet(SX.gp, {}); fmWalk(SX.gm, [FMP.gmBehind], 0.6, 0, 0.25); fmWalk(SX.gp, [FMP.gpBehind], 0.75, 0, -0.2); SX.handsOn = 0.8; look('folk', () => fmV(-0.12, 0.12, -0.18), { ang: 0.4, I: 0.9 }); } },          // They’re my dad’s parents：爷爷奶奶走到跪着的爸爸身后
          { at: 55, run: () => { fmAlive(SX.dad); SX.dad.lookTo = 0; poseSet(SX.dad, { kneel: 1, up: 0.3 }); setFace(SX.dad, 'joy'); } },          // dad’s：手搭上他的肩，爸爸抬头笑（他是他们的儿子）
          { at: 58, run: () => { const G = SX.dog; G.root.visible = true; G.root.position.set(FMH.door[0], FM.GY, FMH.door[1] + 0.005); G.root.rotation.y = Math.PI; G.root.scale.setScalar(0.001); G.pop = { t: 0, out: false }; G.mv = { P: [fmV(FMH.door[0], 0, FMH.door[1] + 0.005), fmV(0.04, 0, -0.29), fmV(...[FMP.dog[0], 0, FMP.dog[1]])], t: -0.25, dur: 0.95 }; G.sit = 0; look('folk', () => fmV(FMP.dog[0], 0.04, FMP.dog[1]), { ang: 0.4, I: 0.9 }); } },          // They have a dog：狗从小屋门口跑出来，跑到爷爷脚边
          { at: 62, run: () => { const G = SX.dog; G.sitTo = 1; G.wagOn = 1; SX.gp.armT = [{ i: 1, at: () => toTH(SX.dog.head, 0, 0.012, 0), w: 1 }]; poseSet(SX.gp, { bow: 0.5, lean: 0.5, crouch: 0.25 }); SX.gp.lookTo = 0.4; } },          // His name is Oscar：它坐下、摇尾巴，爷爷弯腰摸摸它的头
        ],
        tableau: Array(12).fill(() => {}),
      },
      p3: {
        anchors: { folk: (t) => (/same/.test(t || '') ? fmV(0.0, 0.27, -0.22) : fmV(0.005, 0.26, -0.23)), bal: (t) => (/Lucy/.test(t || '') ? fmTop(SX.lucy, 0.035) : fmTop(SX.lily, 0.04)) },
        beats: [
          { at: 0, run: () => { fmStart(); fmReset(); mood('day'); for (const k of FMALL) rise(SX.pc[k], 0); const cont = SX.fwd && SX.gp.root.visible; const p = FMP;
              if (!cont) { fmPut(SX.dad, ...p.dad3, 0.12); fmPut(SX.mum, ...p.mum3, -0.12); fmPut(SX.gm, ...p.gm3, 0.08); fmPut(SX.gp, ...p.gp3, -0.08); fmPut(SX.sam, -0.1, -0.1, 0.1); fmPut(SX.lily, 0.15, -0.125, -0.1); const G = SX.dog; G.root.visible = true; G.root.scale.setScalar(1); G.pop = null; G.root.position.set(p.dog3[0], FM.GY, p.dog3[1]); G.root.rotation.y = 0.3; G.mv = null; G.sit = G.sitTo = 1; }
              else { const K = SX.sam; K.ride = false; K.legs = null; fmWalk(K, [[-0.1, -0.1]], 0.3, 0, 0.1); fmWalk(SX.dad, [p.dad3], 0.6, 0.2, 0.12); fmWalk(SX.gm, [p.gm3], 0.8, 0.1, 0.08); fmWalk(SX.gp, [p.gp3], 0.8, 0.1, -0.08); fmWalk(SX.mum, [p.mum3], 0.6, 0.2, -0.12); fmWalk(SX.lily, [[0.15, -0.125]], 0.5, 0.2, -0.1); const G = SX.dog; G.mv = { P: [G.root.position.clone().setY(0), fmV(-0.1, 0, -0.15), fmV(p.dog3[0], 0, p.dog3[1])], t: -0.3, dur: 0.7 }; G.sit = 0; G.sitTo = 1; }
              for (const F of SX.fam) { fmFreeze(F, false); F.armT = null; F.legs = null; F.ride = false; F.lookTo = 0; poseSet(F, {}); setFace(F, 'smile'); } SX.lilyHome = false; SX.dog.wagOn = 0;
              look('folk', () => fmV(0.005, 0.13, -0.235), { ang: 0.45, I: 0.9 }); } },          // My grandparents：一家人都活过来，爷爷奶奶走到照片中间
          { at: 3, run: () => { fmPulse([...fmMats(SX.sam), ...fmMats(SX.lily)], 0, 0.6, 1.0); } },          // three grandchildren
          { at: 5, run: () => { fmGo(SX.sam, [FMP.sam3], 0.45, 0, 0, { run: true }); setFace(SX.sam, 'joy'); look('bal', () => fmTop(SX.sam, -0.03), { ang: 0.3, I: 0.85 }); } },          // Sam：Sam 跑到爷爷奶奶跟前
          { at: 6, run: () => { const C = SX.lucy; fmPut(C, ...FMO.lucyFrom, -Math.PI / 2 - 0.4, 0); fmWalk(C, [[0.2, 0.01], [0.1, -0.09], FMP.lucy3], 1.05, 0.15, 0, { run: true }); setFace(C, 'joy'); look('bal', () => fmTop(SX.lucy, -0.03), { ang: 0.3, I: 0.85 }); } },          // my cousin Lucy：Lucy 从外面跑进来，跨进相框（她原来不在照片里）
          { at: 10, run: () => { fmGo(SX.lily, [[0.07, -0.13], FMP.lily3], 0.5, 0); setFace(SX.lily, 'joy'); look('bal', () => fmTop(SX.lily, -0.03), { ang: 0.3, I: 0.85 }); } },          // and me：Lily 站到中间
          { at: 11, run: () => { for (const F of [SX.gm, SX.gp]) { poseSet(F, { bow: 0.55, lean: 0.75, crouch: 0.2 }); } fmFace(SX.gm, 0.75); fmFace(SX.gp, -0.75); SX.gm.lookTo = 0.2; SX.gp.lookTo = -0.2; SX.gm.armT = [{ i: 1, at: () => fmMouth(SX.gm, 1), w: 1 }]; SX.gp.armT = [{ i: 0, at: () => fmMouth(SX.gp, -1), w: 1 }]; SX.lily.lookTo = 0; setFace(SX.lily, 'listen'); look('folk', () => fmTop(SX.lily, -0.02), { ang: 0.3, I: 0.9 }); } },          // They often say：爷爷奶奶一起弯下腰，凑到 Lily 耳边说悄悄话
          { at: 14, run: () => { setFace(SX.lily, 'joy'); fmPulse([SX.hatM, ...fmMats(SX.lily)], 0, 1, 1.4); poseSet(SX.lily, { up: 0.3 }); } },          // I’m their favourite grandchild：她乐得仰起头
          { at: 18, run: () => {} },          // but：悄悄话还没说完，Lily 还乐着（点 I’m their favourite grandchild 的词停在 but 之后 0.9 秒，要还看得到这一幕）；到下一句 they 才转向 Sam 和 Lucy
          { at: 21, run: () => { poseSet(SX.lily, {}); setFace(SX.lily, 'listen'); poseSet(SX.gm, { bow: 0.55, lean: 0.75, crouch: 0.2 }); poseSet(SX.gp, { bow: 0.55, lean: 0.75, crouch: 0.2 }); fmFace(SX.gm, -0.75); fmFace(SX.gp, 0.75); SX.gm.lookTo = -0.2; SX.gp.lookTo = 0.2; SX.gm.armT = [{ i: 0, at: () => fmMouth(SX.gm, -1), w: 1 }]; SX.gp.armT = [{ i: 1, at: () => fmMouth(SX.gp, 1), w: 1 }]; setFace(SX.sam, 'joy'); setFace(SX.lucy, 'joy'); fmPulse([...fmMats(SX.sam), ...fmMats(SX.lucy)], 0.15, 0.8, 1.0); look('folk', () => fmV(0, 0.1, -0.2), { ang: 0.5, I: 0.85 }); } },          // they say the same thing：奶奶转向 Sam、爷爷转向 Lucy，同样弯腰说悄悄话
          { at: 27, run: () => { const gm = SX.gm, gp = SX.gp;          // all of us：爷爷奶奶弯下腰，手臂从身后绕过来搂住身前的孩子们；孩子靠在他们身前；Lily 转过来冲我们眨眼
              fmFace(gm, 0); fmFace(gp, 0); for (const F of [gm, gp, ...SX.kids]) F.rate = 10; for (const F of [gm, gp]) { F.lookTo = 0; poseSet(F, { lean: 0.8, crouch: 0.3, bow: 0.35 }); setFace(F, 'joy'); }
              for (const K of SX.kids) { poseSet(K, { back: 0.7 }); setFace(K, 'joy'); }
              SX.sam.tilt = -0.18; SX.lucy.tilt = 0.18; SX.lily.tilt = 0;
              SX.hp ??= { a: [{ F: 'gm', i: 0, K: 'sam', tg: [-0.06, 0.27, 0.09], pole: [-1.5, -1, 0.5] }, { F: 'gm', i: 1, K: 'lily', tg: [-0.06, 0.27, 0.09], pole: [0.5, -1, 0.5] }, { F: 'gp', i: 0, K: 'lily', tg: [0.06, 0.27, 0.07], pole: [-0.5, -1, 0.5] }, { F: 'gp', i: 1, K: 'lucy', tg: [-0.06, 0.27, 0.09], pole: [0.5, -1, 0.5] }] };
              for (const F of [gm, gp]) F.armT = SX.hp.a.filter((a) => SX[a.F] === F).map((a) => ({ i: a.i, at: () => fmHug(SX[a.K], ...a.tg), pole: fmV(...a.pole), w: 1, r: 10 }));
              setFace(SX.dad, 'joy'); setFace(SX.mum, 'joy'); SX.wink = 1; look('folk', () => fmV(0, 0.12, -0.21), { ang: 0.55, I: 0.9 }); } },
        ],
        tableau: Array(2).fill(() => {}),
      },
    };
    const sxUpdate = (t, dt, dtR) => {
      SX.padT += dt; fmFitBack();
      { const F = SX.farTo || { slab: 1, hills: 1, cottage: 1 }, K = (SX.farK ??= { slab: 1, hills: 1, cottage: 1 }); for (const k in F) K[k] = damp(K[k], F[k], 5, dtR);          // 远景越过相框露出来的，慢慢沉回地面
        SX.backSweep.scale.y = SX.slabFit ?? 0.02; SX.backSweep.position.y = FM.GY - (1 - K.slab) * 0.15; SX.backSweep.visible = K.slab > 0.02; for (const ch of SX.pc.hills.g.children) if (ch !== SX.backSweep) { ch.userData.y0 ??= ch.position.y; ch.position.y = ch.userData.y0 - (1 - K.hills) * 0.12; ch.visible = K.hills > 0.02; } for (const ch of SX.pc.cottage.g.children) { ch.userData.y0 ??= ch.position.y; ch.position.y = ch.userData.y0 - (1 - K.cottage) * 0.12; ch.visible = K.cottage > 0.02; } }
      // 布景沉下去时也一起收小
      for (const k of ['chess', 'read', 'net', 'cottage', 'frame']) { const P = SX.pc[k]; if (P.to === 0 && P.g.visible) { const w = Math.max(0.001, Math.sqrt(P.g.scale.y)); P.g.scale.x = P.g.scale.z = w; } else if (P.to > 0) P.g.scale.x = P.g.scale.z = 1; }
      // 进出场
      for (const F of SX.pops) { const p = F.pop; if (!p) { SX.pops.delete(F); continue; } p.t += dtR / (p.out ? 0.45 : 0.5); const k = clamp01(p.t);
        if (p.out) { F.root.scale.setScalar(Math.max(0.001, 1 - ease(k))); if (k >= 1) { F.root.visible = false; F.root.scale.setScalar(0.001); F.pop = null; SX.pops.delete(F); } }
        else { F.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { F.pop = null; F.root.scale.setScalar(1); SX.pops.delete(F); } } }
      // 定时的小动作（跟着朗读的时间走，快进时一样）
      const tick = (key, fn) => { if (SX[key] != null) { SX[key] -= dt; if (SX[key] <= 0) { SX[key] = null; fn(); } } };
      tick('samDown', () => { const K = SX.sam; setFace(K, 'smile'); fmFreeze(K, true); });
      tick('dadKneel', () => { fmPose.dad(); SX.dad.yaw = 0.18; });
      tick('lilyIn', () => { const L = SX.lily; poseSet(L, {}); fmFace(L, -0.1); setFace(L, 'smile'); SX.lilyHome = true; if (CUR !== 'p3') fmFreeze(L, true); if (CUR === 'p2') fmPose.mum(); });
      tick('samUp', () => { fmSamOn(0); fmPose.dad(); setFace(SX.sam, 'joy'); });
      tick('sitAt', () => { const U = SX.mum, L = SX.lily; poseSet(U, { sit: 1, hold: 1, bow: 0.25 }); U.seat = 0.034; U.legs = 'chair'; poseSet(L, { sit: 1, lean: 0.3, bow: 0.4 }); L.seat = 0.034; L.legs = 'chair'; L.lookTo = 0.7; U.lookTo = -0.15; setFace(U, 'smile'); setFace(L, 'smile'); SX.bookOn = 1; });
      tick('backHome', () => { fmFreeze(SX.mum, true); fmFreeze(SX.lily, true); SX.lilyHome = true; fmPose.mum(); fmPose.lily(); });
      tick('handsOn', () => { SX.gm.armT = [{ i: 1, at: () => fmShoulder(SX.dad, 0), w: 1 }]; SX.gp.armT = [{ i: 0, at: () => fmShoulder(SX.dad, 1), w: 1 }]; fmFace(SX.gm, 0.3); fmFace(SX.gp, -0.3); poseSet(SX.gm, { lean: 0.35, bow: 0.3 }); poseSet(SX.gp, { lean: 0.35, bow: 0.3 }); setFace(SX.gm, 'joy'); setFace(SX.gp, 'joy'); });
      // 人：走路、转身、坐下、姿势
      for (const F of SX.all) {
        if (!F.root.visible) continue;
        if (F.mv) { const w = F.mv; w.t += dt / w.dur; if (w.t >= 0) { const k = clamp01(w.t), d = k * w.L; let j = 1; while (j < w.cum.length - 1 && w.cum[j] < d) j++; const a = w.P[j - 1], b = w.P[j], f = clamp01((d - w.cum[j - 1]) / Math.max(1e-6, w.cum[j] - w.cum[j - 1])); F.root.position.x = a.x + (b.x - a.x) * f; F.root.position.z = a.z + (b.z - a.z) * f; const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 1e-8) F.yaw = Math.atan2(dx, dz); F.walkOn = k < 1 ? (w.run ? 'run' : 'walk') : null; if (k >= 1) { F.mv = null; F.walkOn = null; if (w.face != null) F.yaw = w.face; } } }
        if (F.yaw != null) { const dd = Math.atan2(Math.sin(F.yaw - F.root.rotation.y), Math.cos(F.yaw - F.root.rotation.y)); F.root.rotation.y += dd * Math.min(1, dt * 7); if (Math.abs(dd) < 0.002) F.yaw = null; }
        F.seatK = damp(F.seatK ?? 0, F.seat || 0, 6, dt);
        F.pz = F.pz || {}; if (F.walkOn) { const key = F.walkOn; if (!F.pz[key]) { F.pzKeep = F.pz.walk || F.pz.run ? F.pzKeep : F.pz; poseSet(F, { [key]: 1 }); } } else if ((F.pz.walk || F.pz.run) && F.pzKeep) { poseSet(F, F.pzKeep); F.pzKeep = null; }
        F.baseY = FM.GY + F.seatK; poseTick(F, t, dt, F.rate || 6);
        F.tiltK = damp(F.tiltK ?? 0, F.tilt || 0, F.rate ? 8 : 5, dt); if (Math.abs(F.tiltK) > 1e-3) F.neck.rotation.z += F.tiltK;          // 头歪向搂着自己的人
        F.rideK = F.ride ? Math.min(1, (F.rideK ?? 0) + dt / 0.4) : Math.max(0, (F.rideK ?? 0) - dt / 0.35);
        if (F.rideK > 0.001) { const k = fmKnee(), e = ease(F.rideK), tx = k.x + 0.004, ty = k.y - 0.5 * F.H + 0.012 * F.H, tz = k.z - 0.012; F.root.position.x = fmL(F.root.position.x, tx, F.rideK >= 1 ? 1 : Math.min(1, dt * 9)); F.root.position.z = fmL(F.root.position.z, tz, F.rideK >= 1 ? 1 : Math.min(1, dt * 9)); F.root.position.y = fmL(F.root.position.y, ty, e) + Math.sin(F.rideK * Math.PI) * 0.012; if (F.ride) F.yaw = 0.15; }
        // 腿：坐在椅子上、坐在膝上时小腿垂下来
        if (F.legs === 'chair' || (F.legs === 'dangle' && F.rideK > 0.5)) { for (const i of [0, 1]) { F.thigh[i].rotation.x = -1.45; F.shin[i].rotation.x = 1.4 + (F.legs === 'dangle' ? 0.12 * Math.sin(t * 2.2 + i) * (F.frozen ? 0 : 1) : 0); } if (F.legs === 'chair') F.root.position.y = FM.GY + F.seatK - 0.5 * F.H + 0.03 * F.H; }
        // 手：搭在肩上、摸狗、走棋子、凑在嘴边说悄悄话
        if (F.armT) { F.root.updateMatrixWorld(true); for (const a of F.armT) { a.k = damp(a.k ?? 0, !a.cond || a.cond() ? a.w : 0, a.r || 6, dt); if (a.k > 0.002) { const p = a.at(); if (p) poseArm(F, a.i, F.spine.worldToLocal(TH.localToWorld(p.clone())), a.pole || fmV(a.i ? 1 : -1, -1, 0), a.k); } } }
        if (F.braid) F.braid.rotation.x = 0.2 + Math.sin(t * (F.walkOn === 'run' ? 14 : 3)) * (F.walkOn === 'run' ? 0.25 : 0.03);
        // 照片里定住：不眨眼；颜色淡成照片的颜色
        if (F.frozen) { F.blinkT = 9; if (F.blinkNow) { F.blinkNow = false; F.faceM.map = faceTex(F.face); } }
        F.tint = damp(F.tint, F.tintTo, 3.5, dt);
      }
      // 网球：一拍接一拍（球在两只拍子之间来回，到谁那儿谁挥拍）；要停时打完这一拍才停，两人回到照片里
      { const D = SX.dad, Ly = SX.lily, R = SX.rally, T = 0.62;
        for (const r of [SX.racketD, SX.racketL]) { const u = r.userData; u.k = u.want > u.k ? Math.min(1, u.k + dt / 0.35) : Math.max(0, u.k - dt / 0.3); r.visible = u.k > 0.01; r.scale.setScalar(Math.max(0.001, ease(u.k))); }
        const head = (F) => { F.root.updateMatrixWorld(true); return toTH(F === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0); };
        if (R) { R.t += dt; if (R.t > 0) { const n = Math.floor(R.t / T), k = (R.t % T) / T;
            if (n !== R.n) { if (R.stop && R.n >= 0) { SX.rally = null; SX.ball.visible = false; SX.racketD.userData.want = 0; SX.racketL.userData.want = 0; sink(SX.pc.net, 0.2); fmHome(D, ...FMP.dad, 0.05, 1.0); fmHome(Ly, ...FMP.lily, 0.15, 0.8); SX.dadKneel = 1.06; SX.lilyIn = 0.97; } else { R.n = n; fmSnd('pock'); } }
            if (SX.rally) { const from = n % 2 ? Ly : D, to = n % 2 ? D : Ly, a = head(from), b = head(to); SX.ball.visible = true; SX.ball.position.lerpVectors(a, b, k); SX.ball.position.y += Math.sin(k * Math.PI) * 0.055;
              for (const F of [D, Ly]) { const H = F.H, z = F === to ? fmL(-0.06, 0.18, clamp01((k - 0.55) / 0.45)) : fmL(0.18, 0.04, clamp01(k / 0.35)); poseArm(F, 1, fmV(0.17 * H, 0.22 * H, z * H), fmV(1, -1, 0), 1); } } } }
        if (!SX.rally) { SX.ball.visible = false; for (const F of [D, Ly]) { const r = F === D ? SX.racketD : SX.racketL; if (r.userData.k > 0.01) { F.root.updateMatrixWorld(true); poseArm(F, 1, fmV(0.15 * F.H, 0.2 * F.H, 0.08 * F.H), fmV(1, -1, 0), r.userData.k); } } }
        // 球拍握在手里：拍柄在手心，拍头朝外上方伸出去，拍面朝着对面的人（不挡脸）
        for (const r of [SX.racketD, SX.racketL]) { if (!r.visible) continue; const F = r.userData.F, y = F.root.rotation.y; F.root.updateMatrixWorld(true); r.position.copy(toTH(F.hand[1], 0, -0.012 * F.H, 0));
          const side = fmV(Math.cos(y), 0, -Math.sin(y)), fwd = fmV(Math.sin(y), 0, Math.cos(y)), ax = side.clone().multiplyScalar(0.55).add(fmV(0, 0.75, 0)).addScaledVector(fwd, 0.3).normalize(), yA = ax.clone().negate(), zA = fwd.clone().addScaledVector(yA, -fwd.dot(yA)).normalize(), xA = new V3().crossVectors(yA, zA);
          r.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); }
        if (SX.rally && SX.ball.visible) { const R2 = SX.rally, n = Math.floor(Math.max(0, R2.t) / T), k = (Math.max(0, R2.t) % T) / T, from = n % 2 ? Ly : D, to = n % 2 ? D : Ly; SX.ball.position.lerpVectors(toTH(from === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0), toTH(to === D ? SX.racketD.userData.head : SX.racketL.userData.head, 0, 0, 0), k); SX.ball.position.y += Math.sin(k * Math.PI) * 0.055; } }
      // 国际象棋：Sam 走的那一步
      if (SX.chessT != null) { SX.chessT += dt; const k = clamp01((SX.chessT - 0.25) / 0.5); SX.movePiece.position.lerpVectors(SX.moveFrom, SX.moveTo, ease(k)); SX.movePiece.position.y = SX.moveFrom.y + Math.sin(k * Math.PI) * 0.006; } else if (SX.pc.chess.to === 0) SX.movePiece.position.copy(SX.moveFrom);
      // 读书：书在妈妈手里，书页一页一页翻（always：每晚都这样）；台灯
      { const U = SX.mum, B = SX.book; if (SX.bookOn && U.root.visible) { B.visible = true; U.root.updateMatrixWorld(true); const a = toTH(U.hand[0], 0, -0.01 * U.H, 0), b = toTH(U.hand[1], 0, -0.01 * U.H, 0); B.position.copy(a).lerp(b, 0.5).add(fmV(0, 0.004, 0)); B.rotation.set(-0.5, U.root.rotation.y, 0, 'YXZ'); if (SX.readOn) { const ph = (SX.padT % 1.4) / 1.4; SX.page.rotation.z = ph < 0.55 ? 0 : -Math.PI * ease(clamp01((ph - 0.55) / 0.4)) * 0.92; } else SX.page.rotation.z = 0; } else B.visible = false; }
      SX.lamp = damp(SX.lamp ?? 0, SX.lampTo ?? 0, 2.2, dt); { const rk = SX.pc.read.g.visible ? clamp01(SX.pc.read.t) : 0, v = SX.lamp * rk; SX.lampPool.material.opacity = 0.6 * v; SX.lampHalo.material.opacity = 0.75 * v; SX.shadeM.emissiveIntensity = 0.9 * v; }
      // 小屋的窗：夜里亮着暖光
      { const n = nightness(); SX.winM.emissiveIntensity = 1.1 * n; }
      // 狗：跑、坐、摇尾巴
      { const G = SX.dog; if (G.root.visible) {
          if (G.pop) { G.pop.t += dtR / 0.35; const k = clamp01(G.pop.t); G.root.scale.setScalar(Math.max(0.001, back(k))); if (k >= 1) { G.pop = null; G.root.scale.setScalar(1); } }
          if (G.mv) { const w = G.mv; w.t += dt / w.dur; const k = clamp01(w.t); if (w.t >= 0) { const segs = w.P.length - 1, s = Math.min(segs - 1, Math.floor(k * segs)), f = k * segs - s, a = w.P[s], b = w.P[s + 1]; G.root.position.x = fmL(a.x, b.x, f); G.root.position.z = fmL(a.z, b.z, f); const yaw = Math.atan2(b.x - a.x, b.z - a.z); G.root.rotation.y += Math.atan2(Math.sin(yaw - G.root.rotation.y), Math.cos(yaw - G.root.rotation.y)) * Math.min(1, dt * 10); G.run = 1; } if (k >= 1) { G.mv = null; G.run = 0; G.faceTo = SX.gp.root.visible ? Math.atan2(SX.gp.root.position.x - G.root.position.x, SX.gp.root.position.z - G.root.position.z) : 0; } }
          else if (G.faceTo != null) { const dd = Math.atan2(Math.sin(G.faceTo - G.root.rotation.y), Math.cos(G.faceTo - G.root.rotation.y)); G.root.rotation.y += dd * Math.min(1, dt * 5); if (Math.abs(dd) < 0.01) G.faceTo = null; }
          G.ph += dt * 16 * G.run; G.sit = damp(G.sit, G.mv ? 0 : G.sitTo || 0, 5, dt);
          G.legs.forEach((j, i) => { j.rotation.x = Math.sin(G.ph + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 0.6 * G.run + (i > 1 ? -1.35 * G.sit : -0.12 * G.sit); j.position.y = 0.032 - (i > 1 ? 0.016 * G.sit : 0); j.position.z = (i > 1 ? -0.024 + 0.012 * G.sit : 0.024); });
          G.body.rotation.x = -0.62 * G.sit; G.body.position.y = 0.034 - 0.006 * G.sit + Math.abs(Math.sin(G.ph)) * 0.004 * G.run; G.body.position.z = -0.006 * G.sit; G.head.rotation.x = 0.55 * G.sit - 0.12; G.tail.rotation.x = 0.9 * G.sit;
          G.tail.rotation.y = Math.sin(SX.padT * (G.wagOn ? 14 : 4)) * (G.wagOn ? 0.6 : 0.15); } }
      // 亮：常亮 + 脉冲；照片里定住的人淡成照片的颜色
      for (const m of SX.glowM) { const u = m.userData; u.gl = damp(u.gl, u.glTo, 4, dt); u.pl = 0; }
      for (let i = SX.pulses.length - 1; i >= 0; i--) { const p = SX.pulses[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.dur; if (k >= 1) { SX.pulses.splice(i, 1); continue; } const v = Math.sin(k * Math.PI) * 0.5 * p.a; for (const m of p.mats) if (m && m.userData.gl != null) m.userData.pl = Math.max(m.userData.pl, v); }
      for (const m of SX.glowM) { const u = m.userData; const v = u.gl * 0.45 + u.pl * 0.8; if (v > 0.001 || m.emissiveIntensity > 0.001) { m.emissive.copy(FMWARM); m.emissiveIntensity = v; } }
      for (const F of SX.all) { const k = F.tint * 0.0; if (Math.abs(k - (F.tintK ?? -1)) < 1e-4) continue; F.tintK = k; for (const m of fmMats(F)) { if (!m.userData.c0) continue; FMTMP.copy(m.userData.c0).lerp(FMPAPER, k); m.color.copy(FMTMP); if (m.userData.base) m.userData.base.copy(FMTMP); } }
      // 眨眼（结尾）：Lily 转过来冲我们眨一下眼
      { const L = SX.lily; SX.winkK = damp(SX.winkK ?? 0, SX.wink && L.root.visible ? 1 : 0, 5, dt); if (SX.wink && L.root.visible) { if (L.face !== 'wink') setFace(L, 'wink'); L.lookTo = 0; } if (SX.winkK > 0.001) L.neck.rotation.z += -0.55 * SX.winkK; L.neck.rotation.x -= 0.12 * SX.winkK; }
      // 玻璃反光：跟着相框一起立起来
      if (SX.snap != null) { SX.snap += dt; if (SX.snap > 1.2) SX.snap = null; } SX.glintM.opacity = (1 - 0.7 * nightness()) * (0.1 + (SX.snap != null ? 0.22 * Math.sin(clamp01(SX.snap / 1.2) * Math.PI) : 0)) * (SX.pc.frame.g.visible ? clamp01(SX.pc.frame.t) : 0);          // 定成照片那一下：玻璃上的反光亮一下再回去
    };
    const LESSON_VIZ = (name) => { SX.vz = name; };          // 这一课没有另做的关系效果：关系靠人站的位置和 ground 读出来
    const LESSON_ENTS = () => {          // 画面里能点、能亮的东西
      const r = (F) => F.root, fam = SX.fam.filter((F) => F.root.visible).map(r), pc = SX.pc;
      return {          // 顺序有用：点到画面但没认出是哪样时，引擎按这里的先后找第一个含它的东西，所以有名字的人和东西放前面，别名、成群的放后面
        lily: [r(SX.lily)], hat: SX.lily.hatMeshes, dad: [r(SX.dad)], sam: [r(SX.sam)], mum: [r(SX.mum)], grandpa: [r(SX.gp)], grandma: [r(SX.gm)], lucy: [r(SX.lucy)], dog: [SX.dog.root],
        grandparents: [r(SX.gp), r(SX.gm)], tennis: [SX.racketD, SX.racketL, SX.ball, SX.netG], chess: [pc.chess.g], frame: CUR !== 'p1' || SX.photoOn ? SX.frameBars : [], ireland: [pc.hills.g, pc.cottage.g],
        knee: [SX.dad.thigh[0]], night: [...SX.wins, SX.lampMesh], rally: [SX.racketD, SX.racketL, SX.ball], reading: [r(SX.mum), r(SX.lily), SX.book], samChess: [r(SX.sam), pc.chess.g],
        family: fam.length ? fam : SX.fam.map(r), photo: [...SX.frameBars, ...fam], us: fam.length ? fam : SX.fam.map(r), parents: [r(SX.gp), r(SX.gm)],
        grandkids: [r(SX.sam), r(SX.lily), r(SX.lucy)], whisperLily: [r(SX.gp), r(SX.gm), r(SX.lily)], whisperAll: [r(SX.gp), r(SX.gm), r(SX.sam), r(SX.lucy)],
        lilyA: [r(SX.lily)], lilyLove: [r(SX.lily)], lilyT: [r(SX.lily), SX.racketL], lilyR: [r(SX.lily)], dadA: [r(SX.dad)], dadPlay: [r(SX.dad), SX.racketD], samA: [r(SX.sam)], mumA: [r(SX.mum)], mumKind: [r(SX.mum)], lucyA: [r(SX.lucy)], dogA: [SX.dog.root],
      };
    };
    // SCENES>>
    // ── 临时对比：小剧场的画面风格（现在 / 手绘 / 手绘＋MR）。只换小剧场里的东西，书和桌面保持真实。
    //   手绘：同样的构图和底座，只把画法换成墨线、平涂色块、钢笔排线（kit/worldStyle.js）。
    //   手绘＋MR：画法一样，呈现也换——不要那块厚草坪底座，地面是直接画在书页上的一片淡墨地，人和房子像从书页里长出来。
    const STY = { mode: 'real', ws: null, deco: null };
    const mrGroundTex = canvasTex(1024, 1024, (c, w, h) => {
      const cx = w / 2, cy = h / 2, rnd = (() => { let s = 11; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
      const blobPath = (r, wob, n = 64) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (1 + Math.sin(a * 3 + 0.7) * wob * 0.5 + Math.sin(a * 7 + 1.9) * wob * 0.35 + (rnd() - 0.5) * wob * 0.25); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.96; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); };
      blobPath(w * 0.43, 0.05); c.fillStyle = 'rgba(222,204,166,0.32)'; c.fill();          // 一片淡淡的纸色水洗，边是手画的、不糊
      c.lineWidth = 2.2; c.strokeStyle = 'rgba(92,70,48,0.55)'; c.stroke();
      blobPath(w * 0.24, 0.04); c.fillStyle = 'rgba(206,188,152,0.30)'; c.fill();          // 中间的石板广场
      c.strokeStyle = 'rgba(80,60,42,0.62)'; c.lineWidth = 2;
      for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * w * 0.22, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = 10 + rnd() * 9; c.beginPath(); for (let k = 0; k <= 6; k++) { const b = (k / 6) * Math.PI * 2 + rnd() * 0.3, q = s * (0.75 + rnd() * 0.4); const px = x + Math.cos(b) * q, py = y + Math.sin(b) * q * 0.8; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); c.stroke(); }          // 墨线勾的几块石板
      c.strokeStyle = 'rgba(78,96,52,0.65)'; c.lineWidth = 2;
      for (let i = 0; i < 140; i++) { const a = rnd() * Math.PI * 2, r = w * (0.27 + rnd() * 0.14), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.96; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + k * 4, y); c.quadraticCurveTo(x + k * 4 + 2, y - 7, x + k * 4 + (k - 1) * 3, y - 13 - rnd() * 5); c.stroke(); } }          // 四周几笔草
      c.strokeStyle = 'rgba(70,54,40,0.38)'; c.lineWidth = 1.6;
      for (let i = 0; i < 90; i++) { const a = 0.15 + rnd() * 1.1, r = w * (0.3 + rnd() * 0.12), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y - 14); c.stroke(); }          // 阴影那一边几道排线
    });
    const styleInit = () => {
      if (STY.ws !== null) return;
      for (const r of [OBJ.piano.g, ...FACES.map((P) => P.root)]) r.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { m.userData.inkFg = true; }); });          // 人物（连帽子、乐器）和琴是前景：黑是黑、白是白、红是红
      try { STY.ws = createWorldStyle(THREE, { ink: 0x3a2a20 }); STY.ws.apply(TH); SKY.on = typeof LESSON_SKY !== 'undefined' && !!LESSON_SKY; if (typeof LESSON_ACCENT !== 'undefined' && LESSON_ACCENT != null) { const c = new THREE.Color(LESSON_ACCENT).convertLinearToSRGB(); STY.ws.uniforms.lbwAcc.value.set(c.r, c.g, c.b, 1); } } catch (e) { console.warn('[u7stage] worldStyle', e); STY.ws = false; }
      STY.deco = new THREE.Mesh(new THREE.PlaneGeometry(2 * R * 1.08, 2 * R * 1.08), new THREE.MeshBasicMaterial({ map: mrGroundTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      STY.deco.rotation.x = -Math.PI / 2; STY.deco.position.y = 0.0015; STY.deco.renderOrder = 1; STY.deco.raycast = () => {}; STY.deco.userData.noFrame = true; STY.deco.userData.noOutline = true; TH.add(STY.deco);
    };
    const MISTTINT = new THREE.Color(0.93, 0.96, 1.02), FARC = new THREE.Color(0xeeeae2);
    const GLOWTEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const glowMat = (color, op) => new THREE.MeshBasicMaterial({ map: GLOWTEX, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
    const glowPool = (r, color = 0xffb35c, op = 0.55) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), glowMat(color, op)); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.userData.glow = op; return m; };          // 灯照在地上的一圈暖光（加在地面上方一点）；夜里用，白天把 opacity 调低
    const glowHalo = (r, color = 0xffc070, op = 0.7) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTEX, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.scale.set(2 * r, 2 * r, 1); m.renderOrder = 3; m.raycast = () => {}; m.userData.noFrame = true; m.userData.noOutline = true; m.userData.glow = op; return m; };          // 灯、火、窗周围的光晕
    const nightness = () => SKY.far;          // 0 白天 … 1 夜里：场景按它调灯、星星、光圈
    const MIST = { ink: 0x18171c, paper: 0xdde3e8, sat: 0.22, lift: 0.4, mid: 0.9, deep: 0.74, lit: 0.22, dark: 0.04, hatchInk: 0, grain: 0.035, line: 1.2, lineVar: 0.15, lineLight: 0, crease: 0.5, redKeep: 1, fgKeep: 1, bgLine: 0, brush: 0.07, rimMix: 0.6 };          // 雾灰：一套冷灰、一种细而匀的线、平涂、不排线、没有纸纹；只有红色留着
    const setStyle = (m) => { styleInit(); STY.mode = m; if (STY.ws) { STY.ws.set(m === 'real' ? 'real' : 'ink'); STY.ws.tune?.(m === 'mist' ? MIST : STY.ws.defaults); } setBtn(); };
    const styleUpdate = () => {
      if (STY.ws === null && ready) { if (!STY.t0) STY.t0 = now(); else if (now() - STY.t0 > 4) styleInit(); }          // 打开 4 秒后在后台装上、把手绘的程序先编好（开场不多花力气，第一次切换也不卡）
      if (STY.ws) STY.ws.update(globalThis.__lb?.stage?.renderer, globalThis.__lb?.stage?.camera);
      if (!STY.deco) return;
      const mr = STY.mode === 'mr', g = clamp01(G.grow / R);
      STY.deco.material.opacity = mr ? g : 0; STY.deco.visible = mr && g > 0.01; STY.deco.scale.setScalar(Math.max(0.001, g));
      if (OBJ.ground) OBJ.ground.visible = !mr; if (blob) blob.visible = !mr;
    };

    // ── 状态
    const S = { mode: 'idle', si: 0, wi: -1, bi: 0, ts: 1, tsTo: 1, t: 0, endFreeze: false, readPos: 0, sayEnd: 0, hover: false, pulsed: new Set(), rate: 1, flow: 'cont', contT: 0, L: { light: true, ring: false, words: true, terms: true, pcard: true, wcard: true, snd: true }, stopSi: -1 };
    const audio = new Audio(); audio.preload = 'none'; audio.src = audioUrl('p5.m4a');
    const WAUD = {"p1": {"Hi": [0.1, 0.609], "I’m": [0.809, 1.336], "Lily": [1.536, 2.14], "from": [2.34, 2.901], "Ireland": [3.101, 3.702], "I": [3.902, 4.242], "love": [4.442, 5.044], "my": [5.244, 5.785], "big": [5.985, 6.533], "family": [6.733, 7.394], "Here’s": [7.594, 8.244], "a": [8.444, 8.797], "photo": [8.997, 9.611], "of": [9.811, 10.274], "us": [10.474, 10.993], "the": [11.193, 11.622], "one": [11.822, 12.406], "with": [12.606, 13.176], "pink": [13.376, 13.963], "hat": [14.163, 14.695]}, "p2": {"This": [0.1, 0.649], "is": [0.849, 1.368], "my": [1.568, 2.108], "dad": [2.308, 2.888], "Fred": [3.088, 3.691], "He’s": [3.891, 4.527], "very": [4.727, 5.367], "handsome": [5.567, 6.298], "He": [6.498, 6.994], "often": [7.194, 7.882], "plays": [8.082, 8.773], "tennis": [8.973, 9.644], "with": [9.844, 10.414], "me": [10.614, 11.137], "My": [11.337, 11.877], "little": [12.077, 12.702], "brother": [12.902, 13.455], "Sam": [13.655, 14.292], "on": [14.492, 15.037], "his": [15.237, 15.81], "knee": [16.01, 16.531], "seven": [16.731, 17.384], "and": [17.584, 18.077], "he": [18.277, 18.796], "really": [18.996, 19.625], "likes": [19.825, 20.458], "chess": [20.658, 21.202], "mum": [21.402, 21.945], "Jane": [22.145, 22.725], "She’s": [22.925, 23.577], "beautiful": [23.777, 24.532], "kind": [24.732, 25.352], "She": [25.552, 26.088], "always": [26.288, 27.025], "reads": [27.225, 27.891], "at": [28.091, 28.529], "night": [28.729, 29.316], "These": [29.516, 30.204], "are": [30.404, 30.844], "grandparents": [31.044, 32.017], "Jack": [32.218, 32.742], "Sarah": [32.942, 33.558], "They’re": [33.758, 34.296], "dad’s": [34.495, 35.167], "parents": [35.367, 36.077], "They": [36.277, 36.748], "have": [36.948, 37.557], "a": [37.757, 38.109], "dog": [38.309, 38.904], "His": [39.104, 39.677], "name": [39.877, 40.456], "Oscar": [40.656, 41.356]}, "p3": {"My": [0.1, 0.639], "grandparents": [0.84, 1.813], "have": [2.013, 2.622], "three": [2.822, 3.409], "grandchildren": [3.61, 4.56], "Sam": [4.76, 5.397], "my": [5.597, 6.137], "cousin": [6.337, 6.957], "Lucy": [7.157, 7.862], "and": [8.062, 8.549], "me": [8.749, 9.273], "They": [9.473, 9.944], "often": [10.143, 10.831], "say": [11.031, 11.578], "I’m": [11.778, 12.305], "their": [12.505, 13.026], "favourite": [13.226, 13.976], "grandchild": [14.176, 15.053], "but": [15.253, 15.785], "I": [15.985, 16.324], "think": [16.524, 17.107], "they": [17.307, 17.546], "the": [17.746, 18.174], "same": [18.374, 18.973], "thing": [19.173, 19.755], "to": [19.955, 20.459], "all": [20.659, 21.181], "of": [21.381, 21.845], "us": [22.045, 22.563]}}, WCARD = {"p1": {"0": {"w": "Hi,", "pos": "interj", "posL": "Interjection · 感叹词", "ipa": "/haɪ/", "mean": "你好；嗨（打招呼）", "se": "问候语", "lk": [], "ch": "Hi! 打招呼（比 Hello 更随便）"}, "1": {"w": "I’m", "pos": "pron", "posL": "Pronoun + be · I am 的缩写", "ipa": "/aɪm/", "mean": "我是（I am 的缩写）", "se": "主语＋系动词", "lk": [[2, "predicative · 表语"], [4, "attribute · 定语", "from Ireland", "定语"]], "ch": "I’m = I am；I’m Lily. 我是 Lily。"}, "2": {"w": "Lily", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/ˈlɪli/", "mean": "莉莉（人名）", "se": "表语", "lk": [[1, "subject + linking verb · 主语＋系动词"], [4, "attribute · 定语", "from Ireland", "定语"]], "ch": "Lily from Ireland 来自爱尔兰的 Lily"}, "3": {"w": "from", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/frəm/", "mean": "来自", "se": "介词", "lk": [[4, "object of a preposition · 介词宾语"], [2, "predicative · 表语"]], "ch": "from + 地方：来自某地"}, "4": {"w": "Ireland.", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/ˈaɪələnd/", "mean": "爱尔兰", "se": "介词宾语", "lk": [[3, "preposition · 介词"], [2, "predicative · 表语"]], "ch": "Ireland 爱尔兰（欧洲西部的岛国，首都都柏林）"}, "5": {"w": "I", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/aɪ/", "mean": "我（Lily）", "se": "主语", "lk": [[6, "predicate · 谓语"]]}, "6": {"w": "love", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/lʌv/", "mean": "爱", "se": "谓语", "lk": [[5, "subject · 主语"], [9, "object · 宾语", "my big family", "宾语"]], "ch": "love + 人：爱……（一般现在时：一直都是这样）"}, "7": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[9, "object · 宾语"]]}, "8": {"w": "big", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/bɪɡ/", "mean": "大的（人多的）", "se": "定语", "lk": [[9, "object · 宾语"]], "ch": "a big family 大家庭（家里人多）"}, "9": {"w": "family.", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/ˈfæməli/", "mean": "家；家庭", "se": "宾语", "lk": [[6, "predicate · 谓语"], [7, "determiner · 限定词"], [8, "attribute · 定语"]], "ch": "my big family 我的大家庭"}, "10": {"w": "Here’s", "pos": "adv", "posL": "Adverb + be · here is 的缩写", "ipa": "/hɪəz/", "mean": "这就是（here is 的缩写）", "se": "状语＋系动词", "lk": [[12, "subject · 主语", "a photo", "主语"]], "ch": "Here’s … = Here is …：拿出东西给人看时说（真正的主语 a photo 在后面）"}, "11": {"w": "a", "pos": "det", "posL": "Indefinite Article · 不定冠词", "ipa": "/ə/", "mean": "一（张）", "se": "冠词", "lk": [[12, "subject · 主语"]]}, "12": {"w": "photo", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/ˈfəʊtəʊ/", "mean": "照片", "se": "主语", "lk": [[10, "adverbial + linking verb · 状语＋系动词"], [14, "attribute · 定语", "of us", "定语"]], "ch": "a photo of us 我们的一张照片", "wb": "photo 是 photograph 的简写"}, "13": {"w": "of", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/əv/", "mean": "……的", "se": "介词", "lk": [[14, "object of a preposition · 介词宾语"], [12, "subject · 主语"]], "ch": "a photo of + 人：……的照片"}, "14": {"w": "us.", "pos": "pron", "posL": "Object Pronoun · 宾格代词", "ipa": "/ʌs/", "mean": "我们（宾格：Lily 一家人）", "se": "介词宾语", "lk": [[13, "preposition · 介词"]], "ch": "we 我们 → us（放在介词后面用宾格）"}, "15": {"w": "I’m", "pos": "pron", "posL": "Pronoun + be · I am 的缩写", "ipa": "/aɪm/", "mean": "我是（I am 的缩写）", "se": "主语＋系动词", "lk": [[17, "predicative · 表语", "the one", "表语"]], "ch": "I’m = I am"}, "16": {"w": "the", "pos": "det", "posL": "Definite Article · 定冠词", "ipa": "/ðə/", "mean": "（特指照片里那一个）", "se": "冠词", "lk": [[17, "predicative · 表语"]]}, "17": {"w": "one", "pos": "pron", "posL": "Pronoun · 代词（one 代替一个人或东西，不用再说一遍名词）", "ipa": "/wʌn/", "mean": "那一个（人）", "se": "表语", "lk": [[15, "subject + linking verb · 主语＋系动词"], [21, "attribute · 定语", "with the pink hat", "定语"]], "ch": "the one with … 带着……的那一个（one 代替人，不用再说 girl）"}, "18": {"w": "with", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/wɪð/", "mean": "带着；有", "se": "介词", "lk": [[21, "object of a preposition · 介词宾语", "the pink hat", "介词宾语"], [17, "predicative · 表语"]], "ch": "with the pink hat 戴着粉色帽子的（with 表示“带有”）"}, "19": {"w": "the", "pos": "det", "posL": "Definite Article · 定冠词", "ipa": "/ðə/", "mean": "（特指那一顶）", "se": "冠词", "lk": [[21, "object of a preposition · 介词宾语"]]}, "20": {"w": "pink", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/pɪŋk/", "mean": "粉红色的", "se": "定语", "lk": [[21, "object of a preposition · 介词宾语"]], "ch": "the pink hat 粉色的帽子"}, "21": {"w": "hat.", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/hæt/", "mean": "帽子", "se": "介词宾语", "lk": [[18, "preposition · 介词"], [20, "attribute · 定语"]], "ch": "with the pink hat 戴粉色帽子的"}}, "p2": {"0": {"w": "This", "pos": "pron", "posL": "Demonstrative Pronoun · 指示代词", "ipa": "/ðɪs/", "mean": "这（个人）", "se": "主语", "lk": [[1, "linking verb · 系动词"], [3, "predicative · 表语", "my dad", "表语"]], "ch": "This is … 这是……（介绍一个人）"}, "1": {"w": "is", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɪz/", "mean": "是", "se": "系动词", "lk": [[0, "subject · 主语"], [3, "predicative · 表语"]], "ch": "主语 this 是单数，用 is"}, "2": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[3, "predicative · 表语"]]}, "3": {"w": "dad,", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/dæd/", "mean": "爸爸", "se": "表语", "lk": [[1, "linking verb · 系动词"], [2, "determiner · 限定词"], [4, "appositive · 同位语"]], "ch": "my dad 我的爸爸（dad 是口语，比 father 亲切）"}, "4": {"w": "Fred.", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/fred/", "mean": "弗雷德（人名，Lily 的爸爸）", "se": "同位语", "lk": [[3, "predicative · 表语"]], "ch": "my dad, Fred：Fred 就是 my dad（同位语）"}, "5": {"w": "He’s", "pos": "pron", "posL": "Pronoun + be · he is 的缩写", "ipa": "/hiːz/", "mean": "他是（he is 的缩写）", "se": "主语＋系动词", "lk": [[7, "predicative · 表语"], [4, "referent · 指代对象", "Fred", "指代对象"]], "ch": "He’s = He is；he 指爸爸 Fred"}, "6": {"w": "very", "pos": "adv", "posL": "Adverb of Degree · 程度副词", "ipa": "/ˈveri/", "mean": "很；非常", "se": "状语", "lk": [[7, "predicative · 表语"]], "ch": "very handsome 很英俊"}, "7": {"w": "handsome.", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/ˈhænsəm/", "mean": "英俊的", "se": "表语", "lk": [[5, "subject + linking verb · 主语＋系动词"], [6, "adverbial · 状语"]], "ch": "handsome 英俊的（多用来说男子）"}, "8": {"w": "He", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/hiː/", "mean": "他（爸爸 Fred）", "se": "主语", "lk": [[10, "predicate · 谓语"], [4, "referent · 指代对象", "Fred", "指代对象"]]}, "9": {"w": "often", "pos": "adv", "posL": "Adverb of Frequency · 频度副词", "ipa": "/ˈɒfn/", "mean": "经常", "se": "状语", "lk": [[10, "predicate · 谓语"]], "ch": "often 经常：一般现在时里说“多久一次”，放在实义动词前面（He often plays …）"}, "10": {"w": "plays", "pos": "verb", "posL": "Verb (Present Tense, Third Person Singular) · 动词三单（一般现在时）", "ipa": "/pleɪz/", "mean": "打（球）", "se": "谓语", "lk": [[8, "subject · 主语"], [9, "adverbial · 状语"], [11, "object · 宾语"], [13, "adverbial · 状语", "with me", "状语"]], "ch": "play tennis 打网球（球类运动前面不加 the）", "wb": "play → plays（一般现在时：主语是第三人称单数（he、she），动词加 -s）"}, "11": {"w": "tennis", "pos": "noun", "posL": "Noun (Uncountable) · 不可数名词", "ipa": "/ˈtenɪs/", "mean": "网球（运动）", "se": "宾语", "lk": [[10, "predicate · 谓语"]], "ch": "play tennis 打网球"}, "12": {"w": "with", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/wɪð/", "mean": "和……一起", "se": "介词", "lk": [[13, "object of a preposition · 介词宾语"], [10, "predicate · 谓语"]], "ch": "with me 和我一起"}, "13": {"w": "me.", "pos": "pron", "posL": "Object Pronoun · 宾格代词", "ipa": "/miː/", "mean": "我（宾格：Lily）", "se": "介词宾语", "lk": [[12, "preposition · 介词"]], "ch": "I → me（放在介词后面用宾格）"}, "14": {"w": "My", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[16, "subject · 主语"]]}, "15": {"w": "little", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/ˈlɪtl/", "mean": "小的（little brother 弟弟）", "se": "定语", "lk": [[16, "subject · 主语"]], "ch": "little brother 弟弟（little sister 妹妹）"}, "16": {"w": "brother,", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/ˈbrʌðə/", "mean": "兄弟（little brother 弟弟）", "se": "主语", "lk": [[14, "determiner · 限定词"], [15, "attribute · 定语"], [17, "appositive · 同位语"], [18, "linking verb · 系动词"]], "ch": "my little brother 我的弟弟"}, "17": {"w": "Sam,", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/sæm/", "mean": "萨姆（人名，Lily 的弟弟）", "se": "同位语", "lk": [[16, "subject · 主语"]], "ch": "my little brother, Sam：Sam 就是我的弟弟（同位语）"}, "18": {"w": "is", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɪz/", "mean": "在", "se": "系动词", "lk": [[16, "subject · 主语"], [21, "predicative · 表语", "on his knee", "表语"]], "ch": "be on … 在……上面"}, "19": {"w": "on", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/ɒn/", "mean": "在……上", "se": "介词", "lk": [[21, "object of a preposition · 介词宾语", "his knee", "介词宾语"], [18, "linking verb · 系动词"]], "ch": "on his knee 在他的膝盖上（on 表示在上面、贴着）"}, "20": {"w": "his", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/hɪz/", "mean": "他的（爸爸的）", "se": "限定词", "lk": [[21, "object of a preposition · 介词宾语"], [4, "referent · 指代对象", "Fred", "指代对象"]]}, "21": {"w": "knee.", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/niː/", "mean": "膝；膝盖", "se": "介词宾语", "lk": [[19, "preposition · 介词"], [20, "determiner · 限定词"]], "ch": "on his knee 在他膝上（knee 开头的 k 不发音）"}, "22": {"w": "Sam", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/sæm/", "mean": "萨姆（Lily 的弟弟）", "se": "主语", "lk": [[23, "linking verb · 系动词"], [24, "predicative · 表语"]]}, "23": {"w": "is", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɪz/", "mean": "是", "se": "系动词", "lk": [[22, "subject · 主语"], [24, "predicative · 表语"]]}, "24": {"w": "seven,", "pos": "num", "posL": "Numeral · 数词", "ipa": "/ˈsevn/", "mean": "七（岁）", "se": "表语", "lk": [[23, "linking verb · 系动词"], [22, "subject · 主语"]], "ch": "Sam is seven. Sam 七岁（说年龄，后面的 years old 可以不说）"}, "25": {"w": "and", "pos": "conj", "posL": "Coordinating Conjunction · 并列连词", "ipa": "/ənd/", "mean": "而且", "se": "连词", "lk": [[24, "predicative · 表语"], [28, "predicate · 谓语"]], "ch": "and 连接两个分句"}, "26": {"w": "he", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/hiː/", "mean": "他（Sam）", "se": "主语", "lk": [[28, "predicate · 谓语"], [22, "referent · 指代对象", "Sam", "指代对象"]]}, "27": {"w": "really", "pos": "adv", "posL": "Adverb of Degree · 程度副词", "ipa": "/ˈriːəli/", "mean": "非常；确实", "se": "状语", "lk": [[28, "predicate · 谓语"]], "ch": "really likes 真的很喜欢（really 放在动词前面，加强语气）"}, "28": {"w": "likes", "pos": "verb", "posL": "Verb (Present Tense, Third Person Singular) · 动词三单（一般现在时）", "ipa": "/laɪks/", "mean": "喜欢", "se": "谓语", "lk": [[26, "subject · 主语"], [27, "adverbial · 状语"], [29, "object · 宾语"]], "ch": "like + 东西：喜欢……", "wb": "like → likes（一般现在时：主语是第三人称单数（he、she），动词加 -s）"}, "29": {"w": "chess.", "pos": "noun", "posL": "Noun (Uncountable) · 不可数名词", "ipa": "/tʃes/", "mean": "国际象棋", "se": "宾语", "lk": [[28, "predicate · 谓语"]], "ch": "chess 国际象棋（中国象棋是 Chinese chess）"}, "30": {"w": "This", "pos": "pron", "posL": "Demonstrative Pronoun · 指示代词", "ipa": "/ðɪs/", "mean": "这（个人）", "se": "主语", "lk": [[31, "linking verb · 系动词"], [33, "predicative · 表语", "my mum", "表语"]], "ch": "This is … 这是……（介绍一个人）"}, "31": {"w": "is", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɪz/", "mean": "是", "se": "系动词", "lk": [[30, "subject · 主语"], [33, "predicative · 表语"]]}, "32": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[33, "predicative · 表语"]]}, "33": {"w": "mum,", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/mʌm/", "mean": "妈妈", "se": "表语", "lk": [[31, "linking verb · 系动词"], [32, "determiner · 限定词"], [34, "appositive · 同位语"]], "ch": "mum 妈妈（英式说法；美式说 mom）"}, "34": {"w": "Jane.", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/dʒeɪn/", "mean": "简（人名，Lily 的妈妈）", "se": "同位语", "lk": [[33, "predicative · 表语"]], "ch": "my mum, Jane：Jane 就是我妈妈（同位语）"}, "35": {"w": "She’s", "pos": "pron", "posL": "Pronoun + be · she is 的缩写", "ipa": "/ʃiːz/", "mean": "她是（she is 的缩写）", "se": "主语＋系动词", "lk": [[36, "predicative · 表语"], [38, "predicative · 表语"], [34, "referent · 指代对象", "Jane", "指代对象"]], "ch": "She’s = She is；she 指妈妈 Jane"}, "36": {"w": "beautiful", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/ˈbjuːtɪfl/", "mean": "美丽的", "se": "表语", "lk": [[35, "subject + linking verb · 主语＋系动词"], [37, "conjunction · 连词"], [38, "predicative · 表语"]], "ch": "beautiful and kind 又美丽又和蔼", "wb": "beauty（美）+ -ful → beautiful"}, "37": {"w": "and", "pos": "conj", "posL": "Coordinating Conjunction · 并列连词", "ipa": "/ənd/", "mean": "和；又", "se": "连词", "lk": [[36, "predicative · 表语"], [38, "predicative · 表语"]], "ch": "A and B：连接两个形容词"}, "38": {"w": "kind.", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/kaɪnd/", "mean": "和蔼的；善良的", "se": "表语", "lk": [[35, "subject + linking verb · 主语＋系动词"], [36, "predicative · 表语"]], "ch": "kind 和蔼的、善良的（待人好）"}, "39": {"w": "She", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/ʃiː/", "mean": "她（妈妈 Jane）", "se": "主语", "lk": [[41, "predicate · 谓语"], [34, "referent · 指代对象", "Jane", "指代对象"]]}, "40": {"w": "always", "pos": "adv", "posL": "Adverb of Frequency · 频度副词", "ipa": "/ˈɔːlweɪz/", "mean": "总是", "se": "状语", "lk": [[41, "predicate · 谓语"]], "ch": "always 总是（每一次都这样）：一般现在时里说“多久一次”，放在实义动词前面"}, "41": {"w": "reads", "pos": "verb", "posL": "Verb (Present Tense, Third Person Singular) · 动词三单（一般现在时）", "ipa": "/riːdz/", "mean": "读书；阅读", "se": "谓语", "lk": [[39, "subject · 主语"], [40, "adverbial · 状语"], [43, "adverbial · 状语", "with me", "状语"], [45, "time adverbial · 时间状语", "at night", "时间状语"]], "ch": "read with me 和我一起读书", "wb": "read → reads（一般现在时：主语是第三人称单数（he、she），动词加 -s）"}, "42": {"w": "with", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/wɪð/", "mean": "和……一起", "se": "介词", "lk": [[43, "object of a preposition · 介词宾语"], [41, "predicate · 谓语"]], "ch": "with me 和我一起"}, "43": {"w": "me", "pos": "pron", "posL": "Object Pronoun · 宾格代词", "ipa": "/miː/", "mean": "我（宾格：Lily）", "se": "介词宾语", "lk": [[42, "preposition · 介词"]], "ch": "I → me（放在介词后面用宾格）"}, "44": {"w": "at", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/ət/", "mean": "在（at night 在夜里）", "se": "介词", "lk": [[45, "object of a preposition · 介词宾语"], [41, "predicate · 谓语"]], "ch": "at night 在夜里"}, "45": {"w": "night.", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/naɪt/", "mean": "夜晚", "se": "介词宾语", "lk": [[44, "preposition · 介词"], [45, "time adverbial · 时间状语", "at night", "时间状语"]], "ch": "at night 在夜里（night 前面不加 the）"}, "46": {"w": "These", "pos": "pron", "posL": "Demonstrative Pronoun · 指示代词", "ipa": "/ðiːz/", "mean": "这些（人）", "se": "主语", "lk": [[47, "linking verb · 系动词"], [49, "predicative · 表语", "my grandparents", "表语"]], "ch": "These are … 这些是……（介绍两个以上的人）；these 是 this 的复数"}, "47": {"w": "are", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɑː/", "mean": "是", "se": "系动词", "lk": [[46, "subject · 主语"], [49, "predicative · 表语"]], "ch": "主语 these 是复数，用 are"}, "48": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[49, "predicative · 表语"]]}, "49": {"w": "grandparents,", "pos": "noun", "posL": "Noun (Plural) · 可数名词复数", "ipa": "/ˈɡrænpeərənts/", "mean": "祖父母（这里是爷爷奶奶）", "se": "表语", "lk": [[47, "linking verb · 系动词"], [48, "determiner · 限定词"], [52, "appositive · 同位语", "Jack and Sarah", "同位语"]], "ch": "grandparents 祖父母或外祖父母；这里是爸爸的父母：爷爷奶奶", "wb": "grand + parents → grandparents（父母的父母）"}, "50": {"w": "Jack", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/dʒæk/", "mean": "杰克（人名，爷爷）", "se": "同位语", "lk": [[49, "predicative · 表语"], [51, "conjunction · 连词"], [52, "appositive · 同位语"]], "ch": "Jack and Sarah 就是 my grandparents（同位语）"}, "51": {"w": "and", "pos": "conj", "posL": "Coordinating Conjunction · 并列连词", "ipa": "/ənd/", "mean": "和", "se": "连词", "lk": [[50, "appositive · 同位语"], [52, "appositive · 同位语"]]}, "52": {"w": "Sarah.", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/ˈseərə/", "mean": "萨拉（人名，奶奶）", "se": "同位语", "lk": [[49, "predicative · 表语"], [50, "appositive · 同位语"]], "ch": "Jack and Sarah 就是 my grandparents（同位语）"}, "53": {"w": "They’re", "pos": "pron", "posL": "Pronoun + be · they are 的缩写", "ipa": "/ðeə/", "mean": "他们是（they are 的缩写）", "se": "主语＋系动词", "lk": [[56, "predicative · 表语", "my dad’s parents", "表语"], [49, "referent · 指代对象", "grandparents", "指代对象"]], "ch": "They’re = They are；they 指爷爷奶奶"}, "54": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[55, "attribute · 定语"]], "ch": "my dad’s parents：my 修饰 dad（我的爸爸）"}, "55": {"w": "dad’s", "pos": "noun", "posL": "Noun (Possessive) · 名词所有格", "ipa": "/dædz/", "mean": "爸爸的", "se": "定语", "lk": [[54, "determiner · 限定词"], [56, "predicative · 表语"]], "ch": "dad’s parents 爸爸的父母（名词 + ’s 表示“……的”）", "wb": "dad + ’s → dad’s（读 /dædz/）"}, "56": {"w": "parents.", "pos": "noun", "posL": "Noun (Plural) · 可数名词复数", "ipa": "/ˈpeərənts/", "mean": "父母", "se": "表语", "lk": [[53, "subject + linking verb · 主语＋系动词"], [55, "attribute · 定语"]], "ch": "my dad’s parents 我爸爸的父母，也就是我的爷爷奶奶"}, "57": {"w": "They", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/ðeɪ/", "mean": "他们（爷爷奶奶）", "se": "主语", "lk": [[58, "predicate · 谓语"], [49, "referent · 指代对象", "grandparents", "指代对象"]]}, "58": {"w": "have", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/hæv/", "mean": "有；养", "se": "谓语", "lk": [[57, "subject · 主语"], [60, "object · 宾语", "a dog", "宾语"]], "ch": "have a dog 养了一只狗（主语 they 是复数，用 have）"}, "59": {"w": "a", "pos": "det", "posL": "Indefinite Article · 不定冠词", "ipa": "/ə/", "mean": "一（只）", "se": "冠词", "lk": [[60, "object · 宾语"]]}, "60": {"w": "dog.", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/dɒɡ/", "mean": "狗", "se": "宾语", "lk": [[58, "predicate · 谓语"], [59, "article · 冠词"]], "ch": "have a dog 养狗"}, "61": {"w": "His", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/hɪz/", "mean": "它的（指那只狗）", "se": "限定词", "lk": [[62, "subject · 主语"], [60, "referent · 指代对象", "dog", "指代对象"]], "ch": "His name 它的名字：说自家的宠物，公的常用 his、母的用 her"}, "62": {"w": "name", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/neɪm/", "mean": "名字", "se": "主语", "lk": [[61, "determiner · 限定词"], [63, "linking verb · 系动词"], [64, "predicative · 表语"]], "ch": "His name is … 它的名字叫……"}, "63": {"w": "is", "pos": "verb", "posL": "Linking Verb (Present Tense) · 系动词 be（一般现在时）", "ipa": "/ɪz/", "mean": "是", "se": "系动词", "lk": [[62, "subject · 主语"], [64, "predicative · 表语"]]}, "64": {"w": "Oscar.", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/ˈɒskə/", "mean": "奥斯卡（狗的名字）", "se": "表语", "lk": [[63, "linking verb · 系动词"], [62, "subject · 主语"]]}}, "p3": {"0": {"w": "My", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[1, "subject · 主语"]]}, "1": {"w": "grandparents", "pos": "noun", "posL": "Noun (Plural) · 可数名词复数", "ipa": "/ˈɡrænpeərənts/", "mean": "祖父母（这里是爷爷奶奶）", "se": "主语", "lk": [[0, "determiner · 限定词"], [2, "predicate · 谓语"]], "ch": "my grandparents 我的爷爷奶奶"}, "2": {"w": "have", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/hæv/", "mean": "有", "se": "谓语", "lk": [[1, "subject · 主语"], [4, "object · 宾语", "three grandchildren", "宾语"]], "ch": "have three grandchildren 有三个孙辈（主语复数，用 have）"}, "3": {"w": "three", "pos": "num", "posL": "Numeral · 数词", "ipa": "/θriː/", "mean": "三（个）", "se": "定语", "lk": [[4, "object · 宾语"]]}, "4": {"w": "grandchildren:", "pos": "noun", "posL": "Noun (Plural) · 可数名词复数（不规则变化）", "ipa": "/ˈɡrænˌtʃɪldrən/", "mean": "孙辈（孙子、孙女……）", "se": "宾语", "lk": [[2, "predicate · 谓语"], [3, "attribute · 定语"], [10, "appositive · 同位语", "Sam, my cousin Lucy, and me", "同位语"]], "ch": "grandchild 孙辈 → grandchildren（不规则复数，像 child → children）", "wb": "grand + child → grandchild"}, "5": {"w": "Sam,", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/sæm/", "mean": "萨姆（Lily 的弟弟）", "se": "同位语", "lk": [[4, "object · 宾语"]], "ch": "冒号后面列出是哪三个孙辈"}, "6": {"w": "my", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/maɪ/", "mean": "我的", "se": "限定词", "lk": [[7, "appositive · 同位语"]]}, "7": {"w": "cousin", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/ˈkʌzn/", "mean": "堂（表）兄弟姐妹", "se": "同位语", "lk": [[6, "determiner · 限定词"], [8, "appositive · 同位语"]], "ch": "my cousin Lucy 我的堂（表）姐妹 Lucy（爸爸的兄弟姐妹的孩子，英语都叫 cousin）"}, "8": {"w": "Lucy,", "pos": "noun", "posL": "Proper Noun · 专有名词", "ipa": "/ˈluːsi/", "mean": "露西（人名）", "se": "同位语", "lk": [[7, "appositive · 同位语"]], "ch": "my cousin Lucy：Lucy 就是我的 cousin"}, "9": {"w": "and", "pos": "conj", "posL": "Coordinating Conjunction · 并列连词", "ipa": "/ənd/", "mean": "和", "se": "连词", "lk": [[8, "appositive · 同位语"], [10, "appositive · 同位语"]], "ch": "A, B, and C：列三个，最后两个之间用 and"}, "10": {"w": "me.", "pos": "pron", "posL": "Object Pronoun · 宾格代词", "ipa": "/miː/", "mean": "我（宾格：Lily）", "se": "同位语", "lk": [[4, "object · 宾语"]], "ch": "和 grandchildren 一起作宾语的一部分，用宾格 me"}, "11": {"w": "They", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/ðeɪ/", "mean": "他们（爷爷奶奶）", "se": "主语", "lk": [[13, "predicate · 谓语"], [1, "referent · 指代对象", "grandparents", "指代对象"]]}, "12": {"w": "often", "pos": "adv", "posL": "Adverb of Frequency · 频度副词", "ipa": "/ˈɒfn/", "mean": "经常", "se": "状语", "lk": [[13, "predicate · 谓语"]], "ch": "often 经常：一般现在时里说“多久一次”，放在实义动词前面（They often say …）"}, "13": {"w": "say", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/seɪ/", "mean": "说", "se": "谓语", "lk": [[11, "subject · 主语"], [12, "adverbial · 状语"], [17, "object clause · 宾语从句", "I’m their favourite grandchild", "宾语从句"]], "ch": "say + 句子：说……（后面的句子就是说的内容）"}, "14": {"w": "I’m", "pos": "pron", "posL": "Pronoun + be · I am 的缩写", "ipa": "/aɪm/", "mean": "我是（I am 的缩写）", "se": "主语＋系动词", "lk": [[17, "predicative · 表语", "their favourite grandchild", "表语"], [13, "predicate · 谓语"]], "ch": "say I’m …：前面省略了 that"}, "15": {"w": "their", "pos": "det", "posL": "Possessive Determiner · 形容词性物主代词", "ipa": "/ðeə/", "mean": "他们的（爷爷奶奶的）", "se": "限定词", "lk": [[17, "predicative · 表语"]]}, "16": {"w": "favourite", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/ˈfeɪvərɪt/", "mean": "最喜爱的", "se": "定语", "lk": [[17, "predicative · 表语"]], "ch": "favourite 最喜爱的（英式拼写；美式写 favorite）"}, "17": {"w": "grandchild,", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/ˈɡræntʃaɪld/", "mean": "孙辈；孙子（女）", "se": "表语", "lk": [[14, "subject + linking verb · 主语＋系动词"], [15, "determiner · 限定词"], [16, "attribute · 定语"]], "ch": "their favourite grandchild 他们最喜欢的孙辈"}, "18": {"w": "but", "pos": "conj", "posL": "Coordinating Conjunction · 并列连词（表转折）", "ipa": "/bət/", "mean": "但是", "se": "连词", "lk": [[13, "predicate · 谓语"], [20, "predicate · 谓语"]], "ch": "but 转折：他们这么说，但是……"}, "19": {"w": "I", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/aɪ/", "mean": "我（Lily）", "se": "主语", "lk": [[20, "predicate · 谓语"]]}, "20": {"w": "think", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/θɪŋk/", "mean": "认为；觉得", "se": "谓语", "lk": [[19, "subject · 主语"], [25, "object clause · 宾语从句", "they say the same thing", "宾语从句"]], "ch": "I think + 句子：我觉得……（前面省略了 that）"}, "21": {"w": "they", "pos": "pron", "posL": "Subject Pronoun · 主格代词", "ipa": "/ðeɪ/", "mean": "他们（爷爷奶奶）", "se": "主语", "lk": [[22, "predicate · 谓语"], [1, "referent · 指代对象", "grandparents", "指代对象"]]}, "22": {"w": "say", "pos": "verb", "posL": "Verb (Present Tense) · 动词（一般现在时）", "ipa": "/seɪ/", "mean": "说", "se": "谓语", "lk": [[21, "subject · 主语"], [25, "object · 宾语", "the same thing", "宾语"], [29, "adverbial · 状语", "to all of us", "状语"]], "ch": "say the same thing to … 对……说同样的话"}, "23": {"w": "the", "pos": "det", "posL": "Definite Article · 定冠词", "ipa": "/ðə/", "mean": "（the same 和 the 连用）", "se": "冠词", "lk": [[25, "object · 宾语"]]}, "24": {"w": "same", "pos": "adj", "posL": "Adjective · 形容词", "ipa": "/seɪm/", "mean": "相同的", "se": "定语", "lk": [[25, "object · 宾语"]], "ch": "the same thing 同样的话（same 前面要加 the）"}, "25": {"w": "thing", "pos": "noun", "posL": "Noun (Countable) · 可数名词", "ipa": "/θɪŋ/", "mean": "事情；话", "se": "宾语", "lk": [[22, "predicate · 谓语"], [24, "attribute · 定语"]], "ch": "the same thing 同样的事；同样的话"}, "26": {"w": "to", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/tə/", "mean": "对；向", "se": "介词", "lk": [[29, "object of a preposition · 介词宾语", "all of us", "介词宾语"], [22, "predicate · 谓语"]], "ch": "say … to sb 对某人说……"}, "27": {"w": "all", "pos": "pron", "posL": "Indefinite Pronoun · 不定代词", "ipa": "/ɔːl/", "mean": "全部；所有", "se": "介词宾语", "lk": [[26, "preposition · 介词"], [29, "attribute · 定语", "of us", "定语"]], "ch": "all of us 我们所有人（这里是三个孙辈）"}, "28": {"w": "of", "pos": "prep", "posL": "Preposition · 介词", "ipa": "/əv/", "mean": "……中的", "se": "介词", "lk": [[29, "object of a preposition · 介词宾语"], [27, "object of a preposition · 介词宾语"]], "ch": "all of us 我们所有人"}, "29": {"w": "us!", "pos": "pron", "posL": "Object Pronoun · 宾格代词", "ipa": "/ʌs/", "mean": "我们（宾格）", "se": "介词宾语", "lk": [[28, "preposition · 介词"]], "ch": "we → us（放在介词后面用宾格）"}}};
    const wa = new Audio(); wa.preload = 'none'; let waEnd = 0, waKey = '';
    // 朗读文件整个取进内存（blob）再放：线上的静态托管不认分段请求，直接给网址时 Chrome 跳不到中间——暂停后接着读会从这一段开头重来，点词会从这一段第一个词一个一个读过去
    const BLOBS = new Map(), BLOB_OK = new Map(), BLOB_NO = new Set();          // BLOB_NO：取不到的（离线、404），只好直接用网址
    const blobGet = (url) => { if (url && !BLOBS.has(url)) BLOBS.set(url, fetch(url).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b && !dead) BLOB_OK.set(url, URL.createObjectURL(b)); else BLOB_NO.add(url); }).catch(() => { BLOB_NO.add(url); })); return BLOBS.get(url); };
    const blobReady = (url) => BLOB_OK.has(url) || BLOB_NO.has(url);
    const srcOf = (url) => BLOB_OK.get(url) || url;
    let AURL = '';
    const audUse = () => { const u = BLOB_OK.get(AURL); if (u && audio.src !== u) { audio.src = u; audio.playbackRate = S.rate; } };          // 整段朗读要跳、要放之前：取进内存的那份到了就换上（换完马上定位）
    const audAt = (t) => {          // 整段朗读从第 t 秒接着放。刚翻到这一段、网又慢，内存里那份还没到：画面先按不出声的时钟走，到了再从那一刻接上声音（直接给网址的话 Chrome 跳不到第 t 秒，会从开头读）
      if (t < 0.05 || blobReady(AURL)) { audUse(); try { audio.currentTime = t; } catch {} audio.play().catch(() => { fake = { t }; }); return; }
      const key = AURL; fake = { t, bridge: true };
      blobGet(key).then(() => { if (dead || AURL !== key || !fake?.bridge) return; if (fake.paused) { fake = null; return; } const tt = fake.t; fake = null; audAt(tt); });          // 中途暂停了：等按继续时再从停的地方放
    };
    const cleanW = (t) => String(t || '').replace(/^[“"(‘']+|[”"),.!?;:’'—]+$/g, '').replace(/[“”]/g, '').trim();
    let WAT = 0;
    const sayItem = (text) => {          // 读一个词或短语：单独合成的那一段，不从整句里切
      const idx = WAUD[CUR] || {}, k = cleanW(text), r = idx[k] || idx[k.toLowerCase()] || idx[k.charAt(0).toUpperCase() + k.slice(1)]; if (!r) return false;
      const url = audioUrl(`words_${CUR}.m4a`), key = CUR, my = ++WAT; audio.pause();
      if (!blobReady(url)) {          // 这一段的单词录音还没取进内存：等它到了再读这个词（直接给网址的话 Chrome 跳不到这个词，会从这一段第一个词读起）
        wa.muted = true; wa.play().catch(() => {}); wa.pause();          // 先在这次点击里让它放一下（不出声），Safari 才允许等一会儿再放
        blobGet(url).then(() => { if (!dead && my === WAT && CUR === key && S.mode !== 'play') sayItem(text); });          // 只读最后点的那个；这期间又接着读课文了就不读了
        return true;
      }
      const src = srcOf(url); if (waKey !== src) { wa.src = src; waKey = src; }
      wa.muted = false; try { wa.currentTime = r[0]; } catch {} waEnd = r[1] + 0.03; wa.play().catch(() => {}); return true;
    };
    wa.addEventListener('timeupdate', () => { if (waEnd && wa.currentTime >= waEnd) { wa.pause(); waEnd = 0; } });
    const ENTMAP = {"p1": {"words": {"0": {"ent": "lily", "focus": 0, "scene": "", "play": false, "card": "Hi 打招呼：Lily 朝我们挥手。"}, "1": {"ent": "lilyA", "focus": 2, "scene": ""}, "2": {"ent": "lily", "focus": 2, "scene": ""}, "3": {"ent": "lily", "focus": 4, "scene": "", "ground": "ireland"}, "4": {"ent": "ireland", "focus": 4, "scene": ""}, "5": {"ent": "lily", "focus": 5, "scene": ""}, "6": {"ent": "lilyLove", "focus": 9, "scene": "", "play": false}, "7": {"ent": "family", "focus": 9, "scene": ""}, "8": {"ent": "family", "focus": 9, "scene": ""}, "9": {"ent": "family", "focus": 9, "scene": ""}, "10": {"ent": "photo", "focus": 14, "scene": "", "play": false}, "11": {"ent": "frame", "focus": 14, "scene": ""}, "12": {"ent": "frame", "focus": 14, "scene": ""}, "13": {"ent": "us", "focus": 14, "scene": "", "ground": "frame"}, "14": {"ent": "us", "focus": 14, "scene": ""}, "15": {"ent": "lily", "focus": 21, "scene": "", "play": false}, "16": {"ent": "lily", "focus": 21, "scene": ""}, "17": {"ent": "lily", "focus": 21, "scene": ""}, "18": {"ent": "hat", "focus": 21, "scene": "", "ground": "lily"}, "19": {"ent": "hat", "focus": 21, "scene": ""}, "20": {"ent": "hat", "focus": 21, "scene": ""}, "21": {"ent": "hat", "focus": 21, "scene": ""}}, "pins": {"lily": "Lily", "frame": "photo", "hat": "hat", "ireland": "Ireland"}, "pick": ["hat", "lily", "frame", "ireland"]}, "p2": {"words": {"0": {"ent": "dadA", "focus": 4, "scene": ""}, "2": {"ent": "dadA", "focus": 4, "scene": ""}, "3": {"ent": "dadA", "focus": 4, "scene": ""}, "4": {"ent": "dad", "focus": 4, "scene": ""}, "1": {"ent": "", "focus": 4, "scene": "", "play": false, "card": "系动词。"}, "5": {"ent": "dad", "focus": 7, "scene": ""}, "6": {"ent": "dad", "focus": 7, "scene": ""}, "7": {"ent": "dad", "focus": 7, "scene": ""}, "8": {"ent": "dad", "focus": 8, "scene": ""}, "9": {"ent": "rally", "focus": 13, "scene": ""}, "10": {"ent": "dadPlay", "focus": 13, "scene": "", "play": 8}, "11": {"ent": "tennis", "focus": 13, "scene": ""}, "12": {"ent": "lilyT", "focus": 13, "scene": "", "ground": "dad"}, "13": {"ent": "lily", "focus": 13, "scene": ""}, "14": {"ent": "samA", "focus": 21, "scene": ""}, "15": {"ent": "samA", "focus": 21, "scene": ""}, "16": {"ent": "samA", "focus": 21, "scene": ""}, "17": {"ent": "sam", "focus": 21, "scene": ""}, "18": {"ent": "", "focus": 21, "scene": "", "play": false, "card": "is 在：Sam 在爸爸膝上（点 on 看位置）。"}, "19": {"ent": "sam", "focus": 21, "scene": "", "ground": "knee"}, "20": {"ent": "knee", "focus": 21, "scene": ""}, "21": {"ent": "knee", "focus": 21, "scene": ""}, "22": {"ent": "sam", "focus": 22, "scene": ""}, "23": {"ent": "", "focus": 24, "scene": "", "play": false, "card": "系动词。"}, "24": {"ent": "sam", "focus": 24, "scene": ""}, "25": {"ent": "", "focus": 25, "scene": "", "play": false, "card": "and 连接两个分句。"}, "26": {"ent": "sam", "focus": 26, "scene": ""}, "27": {"ent": "samChess", "focus": 29, "scene": ""}, "28": {"ent": "samChess", "focus": 29, "scene": "", "play": false}, "29": {"ent": "chess", "focus": 29, "scene": ""}, "30": {"ent": "mumA", "focus": 34, "scene": ""}, "32": {"ent": "mumA", "focus": 34, "scene": ""}, "33": {"ent": "mumA", "focus": 34, "scene": ""}, "34": {"ent": "mum", "focus": 34, "scene": ""}, "31": {"ent": "", "focus": 34, "scene": "", "play": false, "card": "系动词。"}, "35": {"ent": "mum", "focus": 36, "scene": ""}, "36": {"ent": "mum", "focus": 36, "scene": ""}, "37": {"ent": "", "focus": 38, "scene": "", "play": false, "card": "and 连接两个形容词。"}, "38": {"ent": "mumKind", "focus": 38, "scene": ""}, "39": {"ent": "mum", "focus": 39, "scene": ""}, "40": {"ent": "reading", "focus": 45, "scene": ""}, "41": {"ent": "reading", "focus": 45, "scene": "", "play": 39}, "42": {"ent": "lilyR", "focus": 45, "scene": "", "ground": "mum"}, "43": {"ent": "lily", "focus": 45, "scene": ""}, "44": {"ent": "night", "focus": 45, "scene": ""}, "45": {"ent": "night", "focus": 45, "scene": ""}, "46": {"ent": "grandparents", "focus": 49, "scene": ""}, "48": {"ent": "grandparents", "focus": 49, "scene": ""}, "49": {"ent": "grandparents", "focus": 49, "scene": ""}, "47": {"ent": "", "focus": 49, "scene": "", "play": false, "card": "系动词。"}, "50": {"ent": "grandpa", "focus": 50, "scene": ""}, "51": {"ent": "", "focus": 52, "scene": "", "play": false, "card": "and 连接两个名字。"}, "52": {"ent": "grandma", "focus": 52, "scene": ""}, "53": {"ent": "grandparents", "focus": 56, "scene": "", "play": false}, "54": {"ent": "dad", "focus": 55, "scene": ""}, "55": {"ent": "dad", "focus": 56, "scene": ""}, "56": {"ent": "parents", "focus": 56, "scene": "", "play": 53}, "57": {"ent": "grandparents", "focus": 57, "scene": ""}, "58": {"ent": "dogA", "focus": 60, "scene": "", "play": false}, "59": {"ent": "dogA", "focus": 60, "scene": ""}, "60": {"ent": "dogA", "focus": 60, "scene": ""}, "61": {"ent": "dogA", "focus": 64, "scene": ""}, "62": {"ent": "dogA", "focus": 64, "scene": ""}, "63": {"ent": "", "focus": 64, "scene": "", "play": false, "card": "系动词。"}, "64": {"ent": "dog", "focus": 64, "scene": ""}}, "pins": {"dad": "Fred", "mum": "Jane", "grandpa": "Jack", "grandma": "Sarah", "sam": "Sam", "dog": "Oscar", "lily": "me", "tennis": "tennis", "chess": "chess"}, "pick": ["sam", "dog", "tennis", "chess", "dad", "mum", "grandpa", "grandma", "lily"]}, "p3": {"words": {"0": {"ent": "grandparents", "focus": 1, "scene": ""}, "1": {"ent": "grandparents", "focus": 1, "scene": ""}, "2": {"ent": "grandkids", "focus": 10, "scene": "", "play": false}, "3": {"ent": "grandkids", "focus": 10, "scene": ""}, "4": {"ent": "grandkids", "focus": 10, "scene": ""}, "5": {"ent": "sam", "focus": 5, "scene": ""}, "6": {"ent": "lucyA", "focus": 8, "scene": ""}, "7": {"ent": "lucyA", "focus": 8, "scene": ""}, "8": {"ent": "lucy", "focus": 8, "scene": ""}, "9": {"ent": "", "focus": 10, "scene": "", "play": false, "card": "and 连接最后一个：……和我。"}, "10": {"ent": "lily", "focus": 10, "scene": ""}, "11": {"ent": "grandparents", "focus": 13, "scene": ""}, "12": {"ent": "whisperLily", "focus": 13, "scene": ""}, "13": {"ent": "whisperLily", "focus": 13, "scene": "", "play": 11}, "14": {"ent": "lily", "focus": 17, "scene": ""}, "15": {"ent": "grandparents", "focus": 17, "scene": ""}, "16": {"ent": "lily", "focus": 17, "scene": ""}, "17": {"ent": "lily", "focus": 17, "scene": ""}, "18": {"ent": "", "focus": 18, "scene": "", "play": false, "card": "but 转折：他们这么说，但是……"}, "19": {"ent": "lily", "focus": 20, "scene": ""}, "20": {"ent": "lily", "focus": 20, "scene": "", "play": false}, "21": {"ent": "grandparents", "focus": 22, "scene": ""}, "22": {"ent": "whisperAll", "focus": 25, "scene": "", "play": 21}, "23": {"ent": "whisperAll", "focus": 25, "scene": ""}, "24": {"ent": "whisperAll", "focus": 25, "scene": ""}, "25": {"ent": "whisperAll", "focus": 25, "scene": ""}, "26": {"ent": "grandkids", "focus": 29, "scene": "", "ground": "grandparents"}, "27": {"ent": "grandkids", "focus": 29, "scene": ""}, "29": {"ent": "grandkids", "focus": 29, "scene": ""}, "28": {"ent": "", "focus": 29, "scene": "", "play": false, "card": "of：all of us 我们所有人。"}}, "pins": {"sam": "Sam", "lucy": "Lucy", "grandparents": "grandparents", "lily": "me"}, "pick": ["sam", "lucy", "lily", "grandparents"]}};
    const ENTS = () => (typeof LESSON_ENTS === 'function' ? LESSON_ENTS() : ENTS0());
    const ENTS0 = () => ({          // 画面里能点、能亮的东西（肖邦这课；别的课在自己的 scenes 里写 LESSON_ENTS）
      chopin: CUR === 'p3' ? [SX.kid.root] : CUR === 'p4' && SX.chopinUp.root.visible ? [SX.chopinUp.root] : [OBJ.chopin.root], piano: [OBJ.piano.g],
      schumann: [SX.gents[0].root], gents: [SX.gentG], audience: [SX.gentG], hats: SX.gents.map((P) => P.topHat).filter(Boolean), room: [CUR === 'p4' ? SX.room4.g : SX.room.g],
      stage: [SX.stage2.g], candles: [SX.candleG], tower: [SX.spiG],
      kid: [SX.kid.root], map: [CUR === 'p6' || IS5(CUR) ? SX.mapG : SX.parch].filter(Boolean), village: IS5(CUR) ? [OBJ.cot.g, OBJ.tree.g, OBJ.tree2.g] : [SX.townV?.g].filter(Boolean), road: [SX.road], school: [CUR === 'p7' ? SX.school7.g : SX.school?.g].filter(Boolean), teacher: [SX.teacher.root], vienna: [SX.vienna?.g].filter(Boolean), paris: [SX.paris?.g].filter(Boolean),
      student: [SX.student.root], pianist: [SX.student.root], musicians: [SX.todayG],
      folk: [OBJ.fiddler.root, OBJ.couple], nobles: [OBJ.man0?.g ? OBJ.nobles.map((P) => P.root) : []].flat(), manor: [OBJ.manor.g], other: [OBJ.altA.root, OBJ.altB.root, OBJ.altPA?.g, OBJ.altPB?.g].filter(Boolean), salon: [OBJ.salon.g], dais: [OBJ.dcol],
      pieces: [SX.mapG], church: [SX.church.g], mourners: [SX.crowdG], listeners: [SX.crowdG], queue: [SX.qBody, SX.qHead], tv: [SX.tv.g], young: [SX.child.root], old: [SX.elder.root],
    });
    const entOf = (p) => ((ENTMAP[CUR] || {}).words || {})[String(p === 'a16' || p === 'b16' ? 16 : p)] || null;
    const shown = (o) => { if (!o || !o.visible) return false; let q = o.parent; while (q) { if (!q.visible) return false; q = q.parent; } return true; };
    const HL = { k: null, swaps: [], col: '', clones: new Map() };          // 亮起来的那样东西：材质换成同样的、带一点词性颜色的自发光
    const hlClear = () => { if (HL.ring) { HL.ring.parent?.remove(HL.ring); HL.ring.geometry.dispose(); HL.ring.material.dispose(); HL.ring = null; } for (const [m, orig] of HL.swaps) m.material = orig; HL.swaps = []; if (HL.k) for (const k in ACT) ACT[k].dimTo = HL.dim0?.[k] ?? ACT[k].dimTo; HL.k = null; HL.selTo = 0; };
    const hlEnt = (k, col, pos, ground) => {
      hlClear(); if (!k || !S.L.light) return; const roots = (ENTS()[k] || []).filter(shown); if (!roots.length) return; HL.k = k;
      const c = new THREE.Color(col), touched = [];
      for (const r of roots) r.traverse((o) => { if (!o.isMesh || o.userData.lbwHull || !o.material || Array.isArray(o.material) || !o.material.isMeshStandardMaterial) return; const orig = o.material; let cl = HL.clones.get(orig); if (!cl) { cl = orig.clone(); cl.userData = { ...orig.userData }; HL.clones.set(orig, cl); touched.push(o); } cl.color.copy(orig.userData.base || orig.color).lerp(c, 0.62); cl.userData.inkFg = true; cl.emissive = c.clone(); cl.emissiveIntensity = 0.32; o.material = cl; HL.swaps.push([o, orig]); });          // 整块染成词性颜色（雾灰里当前景保住颜色）
      if (pos === 'prep') {          // 介词：参照的那一头淡淡地亮，其余全部退成浅灰（只剩一主一次，关系靠位置读出来）
        const groots = ground ? (ENTS()[ground] || []).filter(shown) : [], keep = new Set();
        for (const r of roots) r.traverse((o) => keep.add(o));
        for (const r of groots) r.traverse((o) => { if (keep.has(o) || !o.isMesh || o.userData.lbwHull || !o.material || Array.isArray(o.material) || !o.material.isMeshStandardMaterial) return; keep.add(o); const orig = o.material; let cl = HL.clones.get('g:' + orig.uuid); if (!cl) { cl = orig.clone(); cl.userData = { ...orig.userData }; HL.clones.set('g:' + orig.uuid, cl); touched.push(o); } cl.color.copy(orig.userData.base || orig.color).lerp(c, 0.28); cl.userData.inkFg = true; cl.emissive = c.clone(); cl.emissiveIntensity = 0.1; o.material = cl; HL.swaps.push([o, orig]); });
        const grey = new THREE.Color(0xdfe2e6);
        TH.traverse((o) => { if (keep.has(o) || !o.isMesh || o.userData.lbwHull || !o.material || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || !o.visible) return; const orig = o.material; let cl = HL.clones.get('m:' + orig.uuid); if (!cl) { cl = orig.clone(); cl.userData = { ...orig.userData, inkFg: false }; HL.clones.set('m:' + orig.uuid, cl); touched.push(o); } cl.color.copy(orig.userData.base || orig.color).lerp(grey, 0.72); cl.emissive.setRGB(0, 0, 0); o.material = cl; HL.swaps.push([o, orig]); });
      }
      if (touched.length && STY.ws) STY.ws.apply(TH);          // 新做的高亮材质也跟着画风
      HL.dim0 = Object.fromEntries(Object.keys(ACT).map((q) => [q, ACT[q].dimTo])); for (const q in ACT) ACT[q].dimTo = 0.62; HL.selTo = 1;          // 别的都暗下去
      if (pos === 'prep') { const bx = new THREE.Box3().expandByObject(roots[0]); const ts = TH.getWorldScale(new V3()).x || 1, foot = Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z) / ts; if (!bx.isEmpty() && foot < 0.14) { const r = Math.max(0.025, 0.65 * foot); const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.82, r, 64), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; const ctr = TH.worldToLocal(new V3((bx.min.x + bx.max.x) / 2, bx.min.y, (bx.min.z + bx.max.z) / 2)); ring.position.copy(ctr).add(new V3(0, 0.004, 0)); ring.raycast = () => {}; ring.userData.noFrame = true; ring.userData.noOutline = true; ring.renderOrder = 4; TH.add(ring); HL.ring = ring; } }          // 介词：说的那一头脚下一圈光（只给人、物这类小东西；跑道、操场这种大片的不加圈）
    };
    const entTop = (k) => { const roots = (ENTS()[k] || []).filter(shown); if (!roots.length) return null; const bx = new THREE.Box3(); for (const r of roots) bx.expandByObject(r); if (bx.isEmpty()) return null; return new V3((bx.min.x + bx.max.x) / 2, bx.max.y, (bx.min.z + bx.max.z) / 2); };
    const wordsOfEnt = (k) => WORDS.words.map((_, i) => i).filter((i) => entOf(i)?.ent === k);
    const focusT = (p) => { const e = entOf(p), f = e && Number.isInteger(e.focus) ? Math.max(e.focus, typeof p === 'number' ? p : 16) : p; const t = Math.min(TOTAL - 0.05, Math.max(endOf(p) + 0.05, endOf(f) + 0.9)), si = typeof p === 'number' ? sentOf(p) : -1, ns = si >= 0 ? SENT[si + 1] : null; if (!ns) return t; const cap = startOf(ns[0]) - 0.02; return Math.min(t, cap, Math.max(endOf(p) + 0.02, cap - 0.03)); };          // 这个词意思演完整的那一刻（不跨进下一句）
    const wordOf = (p) => { const D = WCARD[CUR] || {}; return D[String(p === 'a16' || p === 'b16' ? 16 : p)] || null; };
    let fake = null;
    const tNow = () => (fake ? fake.t : audio.currentTime);
    const CARDS = {"p1": {"w0": {"pos": "interj", "role": "你好；嗨", "scene": "", "links": []}, "w1": {"pos": "pron", "role": "我是（I am 的缩写）", "scene": "", "links": []}, "w2": {"pos": "noun", "role": "莉莉（人名）", "scene": "", "links": []}, "w3": {"pos": "prep", "role": "来自", "scene": "", "links": []}, "w4": {"pos": "noun", "role": "爱尔兰", "scene": "", "links": []}, "w5": {"pos": "pron", "role": "我（Lily）", "scene": "", "links": []}, "w6": {"pos": "verb", "role": "爱", "scene": "", "links": []}, "w7": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w8": {"pos": "adj", "role": "大的", "scene": "", "links": []}, "w9": {"pos": "noun", "role": "家；家庭", "scene": "", "links": []}, "w10": {"pos": "adv", "role": "这就是（here is 的缩写）", "scene": "", "links": []}, "w11": {"pos": "det", "role": "一（张）", "scene": "", "links": []}, "w12": {"pos": "noun", "role": "照片", "scene": "", "links": []}, "w13": {"pos": "prep", "role": "……的", "scene": "", "links": []}, "w14": {"pos": "pron", "role": "我们（宾格）", "scene": "", "links": []}, "w15": {"pos": "pron", "role": "我是（I am 的缩写）", "scene": "", "links": []}, "w16": {"pos": "det", "role": "（特指）", "scene": "", "links": []}, "w17": {"pos": "pron", "role": "那一个（人）", "scene": "", "links": []}, "w18": {"pos": "prep", "role": "带着；有", "scene": "", "links": []}, "w19": {"pos": "det", "role": "（特指）", "scene": "", "links": []}, "w20": {"pos": "adj", "role": "粉红色的", "scene": "", "links": []}, "w21": {"pos": "noun", "role": "帽子", "scene": "", "links": []}}, "p2": {"w0": {"pos": "pron", "role": "这（个人）", "scene": "", "links": []}, "w1": {"pos": "verb", "role": "是", "scene": "", "links": []}, "w2": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w3": {"pos": "noun", "role": "爸爸", "scene": "", "links": []}, "w4": {"pos": "noun", "role": "弗雷德（人名）", "scene": "", "links": []}, "w5": {"pos": "pron", "role": "他是（he is 的缩写）", "scene": "", "links": []}, "w6": {"pos": "adv", "role": "很；非常", "scene": "", "links": []}, "w7": {"pos": "adj", "role": "英俊的", "scene": "", "links": []}, "w8": {"pos": "pron", "role": "他", "scene": "", "links": []}, "w9": {"pos": "adv", "role": "经常", "scene": "", "links": []}, "w10": {"pos": "verb", "role": "打（球）", "scene": "", "links": []}, "w11": {"pos": "noun", "role": "网球", "scene": "", "links": []}, "w12": {"pos": "prep", "role": "和……一起", "scene": "", "links": []}, "w13": {"pos": "pron", "role": "我（宾格）", "scene": "", "links": []}, "w14": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w15": {"pos": "adj", "role": "小的（little brother 弟弟）", "scene": "", "links": []}, "w16": {"pos": "noun", "role": "兄弟（little brother 弟弟）", "scene": "", "links": []}, "w17": {"pos": "noun", "role": "萨姆（人名，Lily 的弟弟）", "scene": "", "links": []}, "w18": {"pos": "verb", "role": "在", "scene": "", "links": []}, "w19": {"pos": "prep", "role": "在……上", "scene": "", "links": []}, "w20": {"pos": "det", "role": "他的", "scene": "", "links": []}, "w21": {"pos": "noun", "role": "膝；膝盖", "scene": "", "links": []}, "w22": {"pos": "noun", "role": "萨姆（人名，Lily 的弟弟）", "scene": "", "links": []}, "w23": {"pos": "verb", "role": "是", "scene": "", "links": []}, "w24": {"pos": "num", "role": "七（岁）", "scene": "", "links": []}, "w25": {"pos": "conj", "role": "和；而且", "scene": "", "links": []}, "w26": {"pos": "pron", "role": "他", "scene": "", "links": []}, "w27": {"pos": "adv", "role": "非常；确实", "scene": "", "links": []}, "w28": {"pos": "verb", "role": "喜欢", "scene": "", "links": []}, "w29": {"pos": "noun", "role": "国际象棋", "scene": "", "links": []}, "w30": {"pos": "pron", "role": "这（个人）", "scene": "", "links": []}, "w31": {"pos": "verb", "role": "是", "scene": "", "links": []}, "w32": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w33": {"pos": "noun", "role": "妈妈", "scene": "", "links": []}, "w34": {"pos": "noun", "role": "简（人名）", "scene": "", "links": []}, "w35": {"pos": "pron", "role": "她是（she is 的缩写）", "scene": "", "links": []}, "w36": {"pos": "adj", "role": "美丽的", "scene": "", "links": []}, "w37": {"pos": "conj", "role": "和；而且", "scene": "", "links": []}, "w38": {"pos": "adj", "role": "和蔼的；善良的", "scene": "", "links": []}, "w39": {"pos": "pron", "role": "她", "scene": "", "links": []}, "w40": {"pos": "adv", "role": "总是", "scene": "", "links": []}, "w41": {"pos": "verb", "role": "读书；阅读", "scene": "", "links": []}, "w42": {"pos": "prep", "role": "和……一起", "scene": "", "links": []}, "w43": {"pos": "pron", "role": "我（宾格）", "scene": "", "links": []}, "w44": {"pos": "prep", "role": "在（at night 在夜里）", "scene": "", "links": []}, "w45": {"pos": "noun", "role": "夜晚（at night 在夜里）", "scene": "", "links": []}, "w46": {"pos": "pron", "role": "这些（人）", "scene": "", "links": []}, "w47": {"pos": "verb", "role": "是", "scene": "", "links": []}, "w48": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w49": {"pos": "noun", "role": "祖父母（这里是爷爷奶奶）", "scene": "", "links": []}, "w50": {"pos": "noun", "role": "杰克（人名，爷爷）", "scene": "", "links": []}, "w51": {"pos": "conj", "role": "和；而且", "scene": "", "links": []}, "w52": {"pos": "noun", "role": "萨拉（人名，奶奶）", "scene": "", "links": []}, "w53": {"pos": "pron", "role": "他们是（they are 的缩写）", "scene": "", "links": []}, "w54": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w55": {"pos": "noun", "role": "爸爸的", "scene": "", "links": []}, "w56": {"pos": "noun", "role": "父母", "scene": "", "links": []}, "w57": {"pos": "pron", "role": "他们（爷爷奶奶）", "scene": "", "links": []}, "w58": {"pos": "verb", "role": "有；养", "scene": "", "links": []}, "w59": {"pos": "det", "role": "一（只）", "scene": "", "links": []}, "w60": {"pos": "noun", "role": "狗", "scene": "", "links": []}, "w61": {"pos": "det", "role": "它的（指那只狗）", "scene": "", "links": []}, "w62": {"pos": "noun", "role": "名字", "scene": "", "links": []}, "w63": {"pos": "verb", "role": "是", "scene": "", "links": []}, "w64": {"pos": "noun", "role": "奥斯卡（狗的名字）", "scene": "", "links": []}}, "p3": {"w0": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w1": {"pos": "noun", "role": "祖父母（这里是爷爷奶奶）", "scene": "", "links": []}, "w2": {"pos": "verb", "role": "有", "scene": "", "links": []}, "w3": {"pos": "num", "role": "三（个）", "scene": "", "links": []}, "w4": {"pos": "noun", "role": "孙辈（grandchild 的复数）", "scene": "", "links": []}, "w5": {"pos": "noun", "role": "萨姆（人名，Lily 的弟弟）", "scene": "", "links": []}, "w6": {"pos": "det", "role": "我的", "scene": "", "links": []}, "w7": {"pos": "noun", "role": "堂（表）兄弟姐妹", "scene": "", "links": []}, "w8": {"pos": "noun", "role": "露西（人名，Lily 的堂姐妹或表姐妹）", "scene": "", "links": []}, "w9": {"pos": "conj", "role": "和；而且", "scene": "", "links": []}, "w10": {"pos": "pron", "role": "我（宾格）", "scene": "", "links": []}, "w11": {"pos": "pron", "role": "他们（爷爷奶奶）", "scene": "", "links": []}, "w12": {"pos": "adv", "role": "经常", "scene": "", "links": []}, "w13": {"pos": "verb", "role": "说", "scene": "", "links": []}, "w14": {"pos": "pron", "role": "我是（I am 的缩写）", "scene": "", "links": []}, "w15": {"pos": "det", "role": "他们的", "scene": "", "links": []}, "w16": {"pos": "adj", "role": "最喜爱的", "scene": "", "links": []}, "w17": {"pos": "noun", "role": "孙辈；孙子（女）", "scene": "", "links": []}, "w18": {"pos": "conj", "role": "但是", "scene": "", "links": []}, "w19": {"pos": "pron", "role": "我（Lily）", "scene": "", "links": []}, "w20": {"pos": "verb", "role": "认为；觉得", "scene": "", "links": []}, "w21": {"pos": "pron", "role": "他们（爷爷奶奶）", "scene": "", "links": []}, "w22": {"pos": "verb", "role": "说", "scene": "", "links": []}, "w23": {"pos": "det", "role": "（特指）", "scene": "", "links": []}, "w24": {"pos": "adj", "role": "相同的（the same 同样的）", "scene": "", "links": []}, "w25": {"pos": "noun", "role": "事情；话（the same thing 同样的话）", "scene": "", "links": []}, "w26": {"pos": "prep", "role": "对；向", "scene": "", "links": []}, "w27": {"pos": "pron", "role": "全部（all of us 我们所有人）", "scene": "", "links": []}, "w28": {"pos": "prep", "role": "（all of us 我们所有人）", "scene": "", "links": []}, "w29": {"pos": "pron", "role": "我们（宾格）", "scene": "", "links": []}}};          // 词卡（这一课）
    const POS = { noun: ['名词', '#3f7fcf'], verb: ['动词', '#d6463e'], adj: ['形容词', '#2c9a74'], adv: ['副词', '#7a5fc8'], prep: ['介词', '#d2902a'], pron: ['代词', '#ad5cc2'], conj: ['连词', '#1597a8'], det: ['限定词', '#8c6239'], num: ['数词', '#c0398a'], phr: ['短语', '#cf6a2c'] };
    const POS_OF = { 'n.': 'noun', 'v.': 'verb', 'adj.': 'adj', 'adv.': 'adv', 'prep.': 'prep', 'pron.': 'pron', 'conj.': 'conj', 'phr.': 'phr', 'det.': 'det', 'num.': 'num' };
    let SELF = null, FF = false, LASTCAM = null;
    const warmAll = () => {          // 七段要用的东西一次交给显卡在后台编好（看不见的也算），第一次进某一段时不再停下来编
      const st = globalThis.__lb?.stage, R = st?.renderer; if (!R?.compileAsync) return;
      try { ensurePaper(); if (STY.ws) STY.ws.apply(TH); } catch {}
      const flip = []; root.traverse((o) => { if (!o.visible) { o.visible = true; flip.push(o); } });
      let pr; try { pr = R.compileAsync(st.scene, st.camera); } catch {} finally { for (const o of flip) o.visible = false; }
      const real = () => requestAnimationFrame(() => {          // 再把看不见的东西在 1 个像素里真画一次（连影子一起）：影子用的深度程序、贴图上传也在这时做掉
        if (dead) return; const fl2 = []; root.traverse((o) => { if (!o.visible) { o.visible = true; fl2.push(o); } });
        try { R.shadowMap.needsUpdate = true; R.setScissorTest(true); R.setScissor(0, 0, 1, 1); R.render(st.scene, st.camera); } catch {} finally { R.setScissorTest(false); for (const o of fl2) o.visible = false; }
      });
      (pr && pr.then ? pr : Promise.resolve()).then(real, real);
    };
    const PERF = { R: null, pr0: 1, auto0: true, ema: 1 / 60, t: 0, n: 0, lvl: 0, quiet: 0 };          // 性能：影子隔帧画；画不过来就降一点分辨率
    const perfTick = (dt) => {
      const R = (PERF.R ??= globalThis.__lb?.stage?.renderer || null); if (!R) return;
      if (!PERF.init) { PERF.init = true; PERF.pr0 = R.getPixelRatio(); PERF.auto0 = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; }
      // 影子隔两帧画一次；但暖光的影子贴图还没生成时（活页刚露出来那几帧），这一帧必须画：不然每次画东西显卡都报
      // “texture format 和 sampler type 对不上”（发布冒烟要求零报错）
      if ((++PERF.n) % 3 === 0 || PERF.n <= 3 || !spot.shadow.map) R.shadowMap.needsUpdate = true;
      PERF.t += dt; if (PERF.t < 2) return; PERF.ema += (Math.min(dt, 0.2) - PERF.ema) * 0.05;
      if (PERF.quiet > 0) { PERF.quiet -= dt; return; }
      // 画不过来就降一点清晰度，但字要一直看得清：
      // - 降了一级没变快（不是像素多造成的），退回去、不再降；
      // - 画布本来就小（手机小窗口）降了也帮不上，不降；大屏幕最多降到 1 倍（再低画面里的字就糊了）
      const c = R.domElement, size = () => R.setSize(c.clientWidth, c.clientHeight, false);
      if (PERF.tried) { const tr = PERF.tried; PERF.tried = null; if (PERF.ema > tr.ema * 0.85) { R.setPixelRatio(tr.pr); size(); PERF.lvl--; PERF.stop = true; return; } }
      if (PERF.stop || PERF.ema <= 1 / 40) return;
      if (c.clientWidth * c.clientHeight < 600000) { PERF.stop = true; return; }
      const steps = [2, 1.5, 1], cur = R.getPixelRatio(), nx = steps.find((v) => v < cur - 0.01);
      if (nx) { PERF.tried = { pr: cur, ema: PERF.ema }; R.setPixelRatio(nx); size(); PERF.lvl++; PERF.quiet = 2.5; } else PERF.stop = true;
    };
    const perfRestore = () => { const R = PERF.R; if (!R || !PERF.init) return; R.shadowMap.autoUpdate = PERF.auto0; if (PERF.lvl) { R.setPixelRatio(PERF.pr0); R.setSize(R.domElement.clientWidth, R.domElement.clientHeight, false); } };
    const AGY = (() => {          // 声音由 Gemini（agy）写的程序当场合成：小厅里一个个人的掌声带房间混响、远处的教堂钟、石板上的细雨
// Procedural Web Audio API sound effects for a 1830s Chopin 3D picture-book scene.

const _noiseCache = new WeakMap();
const _irCache = new WeakMap();
const _clapCache = new WeakMap();

function getClapBuffers(ctx) {
  let list = _clapCache.get(ctx);
  if (list) return list;
  const sr = ctx.sampleRate;
  list = [];
  for (let n = 0; n < 8; n++) {
    const dur = 0.02 + (n / 7) * 0.038; // 20–58 ms
    const len = Math.ceil(sr * dur);
    const atk = Math.max(1, Math.round(sr * (0.001 + Math.random() * 0.002))); // 1–3 ms
    const buf = ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = i < atk ? i / atk : Math.exp(-5.8 * (i - atk) / Math.max(1, len - atk));
      data[i] = (Math.random() * 2 - 1) * env;
    }
    list.push(buf);
  }
  _clapCache.set(ctx, list);
  return list;
}

function getNoiseBuffer(ctx, duration = 2) {
  let buf = _noiseCache.get(ctx);
  if (buf && buf.duration >= duration) return buf;
  const length = Math.ceil(ctx.sampleRate * duration);
  buf = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  _noiseCache.set(ctx, buf);
  return buf;
}

function getRoomIR(ctx, duration = 1.6, decay = 2.6, dampHz = 3600) {
  const key = `${duration}_${decay}_${dampHz}`;
  let map = _irCache.get(ctx);
  if (!map) _irCache.set(ctx, (map = new Map()));
  if (map.has(key)) return map.get(key);

  const sr = ctx.sampleRate;
  const len = Math.ceil(sr * duration);
  const ir = ctx.createBuffer(2, len, sr);
  const alpha = Math.exp((-2 * Math.PI * dampHz) / sr);

  for (let ch = 0; ch < 2; ch++) {
    const out = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, decay);
      const white = (Math.random() * 2 - 1) * env;
      lp = lp * alpha + white * (1 - alpha);
      out[i] = lp;
    }
  }
  map.set(key, ir);
  return ir;
}

function applause(ctx, dest, { seconds = 4, people = 25 } = {}) {
  const now = ctx.currentTime;
  const count = Math.max(4, Math.round(people));
  const claps = getClapBuffers(ctx);

  const bus = ctx.createGain();
  bus.gain.value = 1.8;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 10;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.14;

  const out = ctx.createGain();
  out.gain.value = 0.65; // target peak ~ -6 dBFS
  comp.connect(out).connect(dest);

  const dry = ctx.createGain();
  dry.gain.value = 0.7;
  const wet = ctx.createGain();
  wet.gain.value = 0.3;

  const conv = ctx.createConvolver();
  conv.buffer = getRoomIR(ctx, 1.8, 2.4, 3400);

  bus.connect(dry).connect(comp);
  bus.connect(conv).connect(wet).connect(comp);

  // Early reflections (15–60 ms) into wet hall bus
  for (const [delayS, panVal, gainVal] of [
    [0.017, -0.65, 0.32],
    [0.029, 0.55, 0.25],
    [0.043, -0.4, 0.18],
    [0.056, 0.7, 0.13],
  ]) {
    const d = ctx.createDelay(0.1);
    d.delayTime.value = delayS;
    const p = ctx.createStereoPanner();
    p.pan.value = panVal;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    bus.connect(d).connect(p).connect(g).connect(wet);
  }

  const dropoutWindow = Math.min(1.2, seconds * 0.45);

  for (let p = 0; p < count; p++) {
    const rate = 3.5 + Math.random() * 2.5; // 3.5–6 claps/s
    const isLate = p >= Math.floor(count * 0.85);
    const startOffset = isLate
      ? 0.55 + Math.random() * Math.min(0.65, seconds * 0.2)
      : Math.random() * Math.min(0.6, seconds * 0.25);
    const dropFrac = ((p * 7) % count + Math.random()) / count;
    const endOffset = Math.max(startOffset + 0.35, seconds - dropoutWindow * dropFrac);
    const personGain = (0.7 + Math.random() * 0.6) / Math.sqrt(count / 24);

    // Per-person reusable filter chain: palm cavity + skin slap + tiny low thump
    const personIn = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = -0.9 + (p / Math.max(1, count - 1)) * 1.8 + (Math.random() - 0.5) * 0.15;
    panner.pan.value = Math.max(-0.9, Math.min(0.9, panner.pan.value));
    panner.connect(bus);

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = 900 + Math.random() * 500; // 900–1400 Hz palm cavity
    bp1.Q.value = 1.8 + Math.random() * 1.4;
    const g1 = ctx.createGain();
    g1.gain.value = 1.4;
    personIn.connect(bp1).connect(g1).connect(panner);

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.value = 2000 + Math.random() * 2000; // 2–4 kHz skin slap
    bp2.Q.value = 1.6 + Math.random() * 1.4;
    const g2 = ctx.createGain();
    g2.gain.value = 1.1;
    personIn.connect(bp2).connect(g2).connect(panner);

    const bpLow = ctx.createBiquadFilter();
    bpLow.type = 'bandpass';
    bpLow.frequency.value = 180 + Math.random() * 45; // ~200 Hz thump
    bpLow.Q.value = 2.5;
    const gLow = ctx.createGain();
    gLow.gain.value = 0.45;
    personIn.connect(bpLow).connect(gLow).connect(panner);

    let t = startOffset;
    while (t < endOffset) {
      const rise = Math.min(1, t / 0.4);
      const amp = personGain * (0.3 + 0.7 * rise) * (0.75 + Math.random() * 0.5);

      const src = ctx.createBufferSource();
      src.buffer = claps[(Math.random() * claps.length) | 0];
      const g = ctx.createGain();
      g.gain.setValueAtTime(amp, now + t);

      src.connect(g).connect(personIn);
      src.start(now + t);

      t += (1 / rate) * (0.85 + Math.random() * 0.3); // ±15% jitter
    }
  }
}

function bell(ctx, dest, { strikes = 1, distance = 0.6 } = {}) {
  const now = ctx.currentTime;
  const dist = Math.max(0, Math.min(1, distance));
  const fundamental = 220; // A3, warm church bell
  const partials = [
    { ratio: 0.5, amp: 0.45, decay: 6.8 },
    { ratio: 1.0, amp: 0.85, decay: 6.2 },
    { ratio: 1.2, amp: 0.55, decay: 5.8 },
    { ratio: 1.5, amp: 0.42, decay: 5.5 },
    { ratio: 2.0, amp: 0.5, decay: 5.2 },
    { ratio: 2.5, amp: 0.28, decay: 4.8 },
    { ratio: 3.0, amp: 0.22, decay: 4.5 },
  ];

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3800 - dist * 2900; // larger distance = more low-pass
  lp.Q.value = 0.7;

  const dry = ctx.createGain();
  dry.gain.value = (1 - dist * 0.55) * 0.35;
  const wet = ctx.createGain();
  wet.gain.value = (0.25 + dist * 0.65) * 0.35;

  const conv = ctx.createConvolver();
  conv.buffer = getRoomIR(ctx, 2.8, 2.0, 2200);

  lp.connect(dry).connect(dest);
  lp.connect(conv).connect(wet).connect(dest);

  for (let s = 0; s < strikes; s++) {
    const strikeTime = now + s * 2.4;
    for (const p of partials) {
      const freq = fundamental * p.ratio;
      // Slight beating via detuned pair on main lower partials
      const voices = p.ratio <= 1.5 ? [-0.6, 0.7] : [0];
      for (const detuneHz of voices) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + detuneHz, strikeTime);

        const g = ctx.createGain();
        const peak = (p.amp / voices.length) * (1 - dist * 0.35);
        g.gain.setValueAtTime(0.0001, strikeTime);
        g.gain.linearRampToValueAtTime(peak, strikeTime + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, strikeTime + p.decay);

        osc.connect(g).connect(lp);
        osc.start(strikeTime);
        osc.stop(strikeTime + p.decay + 0.05);
      }
    }
  }
}

function rain(ctx, dest, { level = 0.4 } = {}) {
  const now = ctx.currentTime;
  const noiseBuf = getNoiseBuffer(ctx, 2);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(Math.max(0.01, level), now + 1.0);
  master.connect(dest);

  // Soft drizzle bed on stone
  const bedSrc = ctx.createBufferSource();
  bedSrc.buffer = noiseBuf;
  bedSrc.loop = true;

  const bedHp = ctx.createBiquadFilter();
  bedHp.type = 'highpass';
  bedHp.frequency.value = 500;

  const bedLp = ctx.createBiquadFilter();
  bedLp.type = 'lowpass';
  bedLp.frequency.value = 2600;

  const bedGain = ctx.createGain();
  bedGain.gain.value = 0.22;

  bedSrc.connect(bedHp).connect(bedLp).connect(bedGain).connect(master);
  bedSrc.start(now);

  // Sparse random droplet ticks
  let stopped = false;
  let timerId = null;

  function scheduleDrop() {
    if (stopped) return;
    const t = ctx.currentTime + 0.02 + Math.random() * 0.08;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const f = 900 + Math.random() * 2200;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.025);

    const g = ctx.createGain();
    const amp = 0.04 + Math.random() * 0.08;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);

    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.035);

    timerId = setTimeout(scheduleDrop, 70 + Math.random() * 220);
  }
  scheduleDrop();

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      if (timerId) clearTimeout(timerId);
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.linearRampToValueAtTime(0.0001, t + 1.5);
      setTimeout(() => {
        try { bedSrc.stop(); } catch {}
        master.disconnect();
      }, 1600);
    },
  };
}

      return { applause, bell, rain };
    })();
    const SND = { ctx: null, out: null, rain: null };
    const sndCtx = () => { if (!SND.ctx) { try { SND.ctx = new (window.AudioContext || window.webkitAudioContext)(); SND.out = SND.ctx.createGain(); SND.out.gain.value = 1.0; SND.out.connect(SND.ctx.destination); } catch { return null; } } if (SND.ctx.state === 'suspended') SND.ctx.resume?.(); return SND.ctx; };
    const sfx = (kind) => {
      if (FF || !S.L.snd) return; const c = sndCtx(); if (!c) return;
      if (kind === 'applause') { const el = (SND.clap ??= Object.assign(new Audio(audioUrl('sfx_applause2.m4a')), { preload: 'auto' })); el.volume = 0.55; try { el.currentTime = 0; } catch {} el.play().catch(() => {}); } else if (kind === 'bell') AGY.bell(c, SND.out, { strikes: 2, distance: 0.7 });
    };
    const rainSync = () => { const want = !FF && S.L.snd && S.mode === 'play' && SX.rain && SX.rain.visible; if (want && !SND.rain) { const c = sndCtx(); if (c) SND.rain = AGY.rain(c, SND.out, { level: 0.25 }); } else if (!want && SND.rain) { SND.rain.stop(); SND.rain = null; } };
    let btn = null, expBtn = null;
    let FZ = null;          // 停下来那一刻的样子（点完词再点空白处，回到这个样子）
    const snap = () => { FZ = { dims: Object.fromEntries(['folk', 'bal', 'chopin', 'alt'].map((k) => [k, ACT[k].dimTo])), rings: Object.fromEntries(MAIN.map((k) => [k, RINGS[k].holdTo])), rims: Object.fromEntries(MAIN.map((k) => [k, RIM[k].to])), gaze: { to: GZ.to, mode: GZ.mode }, follow: SP.follow }; };
    const setBtn = () => { panelSync(); };          // 面板上的按钮、开关、高亮跟着走
    const say = (span) => { if (fake || !span) return; if (!blobReady(AURL)) { const key = AURL; blobGet(key).then(() => { if (!dead && AURL === key && S.mode !== 'play') say(span); }); return; } const s = Math.min(...span.map(startOf)), e = Math.max(...span.map(endOf)); audUse(); try { audio.currentTime = Math.max(0, s - 0.03); } catch {} S.sayEnd = e + 0.05; audio.play().catch(() => {}); };          // 内存里那份还没到就等它（理由同 audAt）
    const restoreTemp = () => {
      if (TMP_ST.grey != null) ACT.folk.greyTo = TMP_ST.grey;
      if (TMP_ST.clap != null) { OBJ.clap = OBJ.clapTo = TMP_ST.clap; }
      if (TMP_ST.lean != null) { OBJ.lean = OBJ.leanTo = TMP_ST.lean; }
      if (TMP_ST.dais != null) { OBJ.daisTo = TMP_ST.dais; }
      if (TMP_ST.cam) camBack();
      for (const k in TMP_ST) delete TMP_ST[k];
      REPLAY.kind = null; ghostsOut();
    };
    const clearFX = () => {
      wordsOut(); restoreTemp(); relClear();
      if (FZ) { for (const k in FZ.dims) ACT[k].dimTo = FZ.dims[k]; for (const k of MAIN) { RINGS[k].holdTo = FZ.rings[k]; RIM[k].to = FZ.rims[k]; } GZ.to = 0; GZ.until = 0; SP.follow = FZ.follow; }
    };
    const tapSpan = (p) => { const key = NOTE_OF[p], s = sentOf(p); return ORDER.filter((q) => NOTE_OF[q] === key && sentOf(q) === s); };
    const tapPiece = (p, rect) => {
      clearFX();
      const span = tapSpan(p), wd = wordOf(p); OV.tap = S.L.wcard && wd ? (wd.grp || [p]) : span; OV.sel = refOf(p); syncOverlay(); if (!QUIET && !(wd && sayItem(wd.head || wd.w)) && !sayItem(NOTE[NOTE_OF[p]]?.[0])) say(span);
      let at = null; if (S.L.wcard && wordOf(p)) wordsOut(); else { TAPPING = true; at = runRoute(routeOf(p), 'tap'); TAPPING = false; }          // 词卡开着：点词只出词卡和那样东西，不再飘短语          // 点到的词：不管“飘出的英文”开没开，都把它的英文、音标和中文写出来
      if (S.L.wcard) { if (wordOf(p)) wcWord(p, NOTE_OF[p], span); else wcOpen(NOTE_OF[p], span, p, rect, at); } else showInfo(NOTE_OF[p], span, at || folkHead().add(new V3(0, -0.08, 0.05)));
    };
    const tapActor = (k) => {
      clearFX();
      const main = IS5(CUR) ? { folk: ['folkmusic', [1, 2], 'Polish folk music'], bal: ['people', [9, 10], 'some people'], chopin: ['chopins', [31, 32], 'Chopin’s music'] }[k] : PARA_DATA[CUR].actors[k];
      if (!main) return;
      OV.tap = main[1]; OV.sel = k; syncOverlay(); if (!sayItem(main[2])) say(main[1]);
      TAPPING = true; const at = IS5(CUR) ? PH.noun(k, main[2], 'tap') : PH.phrase(k, main[2], 'tap'); TAPPING = false;          // 点到的人：同上，总是写出它的英文
      if (S.L.wcard) wcOpen(main[0], main[1], main[1][0], null, at); else showInfo(main[0], main[1], at);
    };
    const vizSet = (name) => { if (typeof LESSON_VIZ === 'function') LESSON_VIZ(name || null); };          // 这一课给某个词做的专门效果（比如把 100 米一段扫出来）
    const clearTap = () => { vizSet(null); clearFX(); OV.tap = null; OV.sel = null; syncOverlay(); wcClose(false); hlClear(); WC.rel = null; };
    const REL = { g: null, t: 0, n: 0 };
    const RIMC = {};
    const relClear = () => { for (const k in RIMC) { RIM[k]?.U.uRimC.value.copy(RIMC[k]); delete RIMC[k]; } if (REL.ring) { TH.remove(REL.ring); REL.ring.geometry.dispose(); REL.ring.material.dispose(); REL.ring = null; } if (REL.g) { TH.remove(REL.g); REL.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); REL.g = null; } };
    const relTick = (dt) => { if (REL.ring) { REL.rt += dt; const k = 1 + 0.08 * Math.sin(REL.rt * 4); REL.ring.scale.set(k, k, 1); REL.ring.material.opacity = Math.min(0.85, REL.rt * 2.5); } if (!REL.g) return; REL.t = Math.min(1, REL.t + dt / 0.55); const k = ease(REL.t); REL.tube.geometry.setDrawRange(0, Math.floor(REL.n * k / 3) * 3); REL.head.visible = k > 0.96; };
    const entAt = (k) => { const A = !IS5(CUR) && PX[CUR]?.anchors; if (A && A[k]) { try { return A[k]('').clone(); } catch { return null; } } return null; };
    const entOfKey = (key) => { for (let i = 0; i < WORDS.words.length; i++) if (NOTE_OF[i] === key) { const r = refOf(i); if (r) return r; } return null; };
    const relShow = (pos, links, self) => {          // 点到的词：它说的那个人亮成词性颜色；代词：它指的那个人亮起来（不画箭头、不画圈）
      relClear(); if (!S.L.light) return;
      const glowE = (e, col) => { if (!e || !RIM[e]) return; RIMC[e] ??= RIM[e].U.uRimC.value.clone(); RIM[e].U.uRimC.value.set(col); rimOn(e, 1); };          // 点到的词说的是谁：他亮成这个词的词性颜色
      glowE(self, (POS[pos] || POS.phr)[1]);
      const subj = links.find((l) => l[1] === '主语'), obj = links.find((l) => /宾语/.test(l[1])), ante = links.find((l) => l[1] === '指代');
      if (ante) { const e = entOfKey(ante[0]); if (e) { OV.sel = e; glowE(e, POS.pron[1]); } }
    };
    const stageHit = (ray) => { const cand = []; TH.traverse((o) => { if (!o.isMesh || o.userData.lbwHull || o.userData.noFrame) return; let q = o; while (q) { if (!q.visible) return; q = q.parent; } cand.push(o); }); return ray.intersectObjects(cand, false).length > 0; };          // 这一点有没有落在小剧场的实物上
    const isReading = () => typeof LESSON_ENTS === 'function' || Object.keys(ENTMAP).length > 0;          // 用通用引擎生成的读课文的课：画面里点的是“哪样东西”
    const entPick = (ray) => {          // 画面里点到的东西：只认这一段能点的东西；每个零件一个略放大的包围盒（细胳膊细腿也点得到），挡在前面的才算，点中的里面取最小、最具体的
      const E = ENTS(), M = (ENTMAP[CUR] || {}).words || {}, used = new Set((ENTMAP[CUR] || {}).pick || Object.values(M).map((e) => e.ent).filter(Boolean)), bx = new THREE.Box3(), hit = new V3(), sz = new V3(), cands = [];
      for (const k of used) { const objs = E[k]; if (!objs) continue; let tot = 0, best = null;
        for (const o of objs) { if (!o || !shown(o)) continue;
          o.traverse((m) => { if (!m.isMesh || m.material?.visible === false || m.material?.colorWrite === false) return; let v = m; while (v && v !== o) { if (!v.visible) return; v = v.parent; } if (!m.visible) return;
            bx.setFromObject(m); if (bx.isEmpty()) return; bx.getSize(sz); if (m.material?.type === 'MeshBasicMaterial' && sz.y < 0.004) return; bx.expandByScalar(0.006); bx.getSize(sz); const vol = sz.x * sz.y * sz.z; tot += vol;
            if (ray.ray.intersectBox(bx, hit)) { const d = hit.distanceTo(ray.ray.origin); if (!best || vol < best.vol) best = { vol, d }; } }); }
        if (best && entWord(k) != null) cands.push({ k, vol: best.vol, d: best.d, tot }); }          // 叫它名字的词还没读到的东西不算，退到下一个
      if (!cands.length) return null;
      const flat = (m) => { if (m.material?.type !== 'MeshBasicMaterial') return false; const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); return (g.boundingBox.max.y - g.boundingBox.min.y) * m.getWorldScale(sz).y < 0.004; }, first = ray.intersectObject(TH, true).find((h) => { const m = h.object; return m.isMesh && m.material?.visible !== false && m.material?.colorWrite !== false && !m.material?.transparent && !flat(m) && shown(m); }), d0 = first ? first.distance : Infinity;          // 视线碰到的第一个真东西：在它后面的不算（点名次牌不会穿过去点到射击场）
      return cands.filter((c) => c.d < d0 + 0.004).reduce((b, c) => (!b || c.vol < b.vol * 0.95 || (c.vol <= b.vol * 1.05 && c.tot < b.tot) ? c : b), null);
    };
    const entWord = (k) => { const ws = wordsOfEnt(k).filter((i) => startOf(i) <= Math.max(OV.readT, 0) + 0.02); const nm = String(((ENTMAP[CUR] || {}).pins || {})[k] || '').split('·')[0].trim().toLowerCase(), cl = (q) => (wordOf(q)?.w || '').replace(/[.,;:!?”“"’']+/g, '').toLowerCase(), byName = nm ? ws.filter((q) => cl(q) && nm.replace(/[.,;:!?”“"’']+/g, '').split(/\s+/).includes(cl(q))) : [];          /* 名字和原文的词用同样的办法去掉标点再比（friend’s 这类带撇号的名字原来永远对不上） */ if (byName.length) return byName[byName.length - 1]; if (nm) return null; return ws.find((q) => ['noun', 'pron'].includes(wordOf(q)?.pos)) ?? ws[0] ?? null; };          // 有名字却还没读到叫它的词：不拿别的沾边词凑          // 指这样东西的那个词：先找它的名字（标签上写的名字，取最近读到的那次），再退到第一个名词或代词
    const hitTest = (ray) => {
      if (!overlay) return null;
      if (EXP.on) { for (const h of ray.intersectObjects(EXP.nodes.map((n) => n.s), false)) return { exp: h.object.userData.expNode }; return null; }          // 拆开的时候只能点拆开的那几块
      const objs = isReading() ? [overlay] : [overlay, ...PICK.filter((m) => { let o = m.parent; while (o && o !== Wd) { if (!o.visible) return false; o = o.parent; } return true; })];
      if (INFO.s && INFO.a > 0.5 && ray.camera) objs.unshift(INFO.s);
      for (const h of ray.intersectObjects(objs, false)) {
        if (h.object === INFO.s) return { info: true };
        if (h.object !== overlay) return { actor: h.object.userData.key };
        const px = X0 + h.uv.x * (X1 - X0), py = Y0 + (1 - h.uv.y) * (Y1 - Y0);
        for (const [si, last] of SENT.map((x, i) => [i, x[1]])) { if (!ANAT5[si]) continue; const b = boxOf(last); if (endOf(last) <= OV.readT + 0.05 && px >= b[2] - 2 && px <= b[2] + 30 && py >= b[1] - 6 && py <= b[1] + 30) return { star: si }; }          // 句末的 ✦：拆开这一句
        const p = pieceAt(px, py); if (p != null && startOf(p) <= OV.readT + 0.01) return { piece: p };          // 读到了的词才能点
      }
      return null;
    };
    const layerSync = () => {          // 面板上的开关变了：关掉的那一层收起来
      if (!S.L.words) wordsOut();
      if (!S.L.wcard) { wcClose(false); wcClose(true); relClear(); }
      if (!S.L.light) { ghostsOut(); REPLAY.kind = null; }
      if (S.L.light && S.mode === 'freeze' && FZ && S.endFreeze) { TABLEAU[S.si](); for (const k of MAIN) RIM[k].to = RIM[k].to; }
      if (!S.L.ring) for (const k of MAIN) RINGS[k].holdTo = 0;
    };
    const resetAll = () => {
      expClose(true); MEL.a = MEL.aTo = 0; MEL.s = MEL.sTo = 0; MEL.delay = 0;
      G.grow = G.growTo = 0; G.floor = G.floorTo = 0; GU.uGrow.value = 0; GU.uFloor.value = 0; if (blob) { blob.material.opacity = 0; blob.userData.to = 0; }
      for (const P of PIECES) { P.t = P.to = 0; P.delay = 0; P.g.visible = false; P.fr = 0; P.hold = false; P.lay = 0; if (P.fl) P.fl.visible = false; P.g.scale.set(P.s || 1, 0.001, P.s || 1); }
      OBJ.chand0.visible = false; OBJ.dcol.visible = OBJ.drim.visible = false; OBJ.dcol.scale.y = 0.001;
      for (const P of OBJ.all) { P.pop.t = -1; P.pop.out = false; P.root.visible = false; P.root.scale.setScalar(0.001); P.walk = null; }
      for (const F of [OBJ.altA, OBJ.altB]) { F.root.visible = false; F.root.scale.setScalar(0.001); }
      OBJ.fiddler.root.position.set(-0.5, 0, 0.05); OBJ.couple.position.set(0.46, 0, 0.1); OBJ.cpIn = -1; OBJ.nobles.forEach((P) => { P.stepT = -1; P.root.position.set(P.root.position.x, P.baseY, 0.06); });
      for (const k in ACT) { ACT[k].dim = ACT[k].dimTo = k === 'alt' ? 0.55 : 0; ACT[k].grey = ACT[k].greyTo = 0; }
      for (const k in RINGS) { RINGS[k].hold = RINGS[k].holdTo = 0; RINGS[k].pulse = -1; }
      for (const k in RIM) { RIM[k].k = RIM[k].to = 0; RIM[k].pulse = -1; RIM[k].U.uRimK.value = 0; }
      for (const k in BUMP) { BUMP[k] = -1; BY[k] = 0; }
      GZ.a = GZ.to = 0; GZ.mode = 'down'; gaze.visible = false;
      for (const g of GW) { TH.remove(g.s); g.s.material.dispose(); } GW.length = 0;
      if (INFO.s) { TH.remove(INFO.s); INFO.s.material.dispose(); INFO.s = null; }
      for (const g of GHOSTS) { g.g.parent?.remove(g.g); g.mat.dispose(); } GHOSTS.length = 0;
      pAge.fill(9); pA.fill(0);
      for (const k in TMP_ST) delete TMP_ST[k]; REPLAY.kind = null;
      WAVE.t = -1; WAVE.hit = false; WAVE.m.material.opacity = 0;
      Object.assign(OBJ, { fiddle: 0, fiddleTo: 0, spin: 0, spinTo: 0, lean: 0, leanTo: 0, clap: 0, clapTo: 0, pl: 0, plTo: 0, glow: 0, glowTo: 0, dais: 0, daisTo: 0, chand: 0, chandTo: 0, roof: 1, roofTo: 1 });
      Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
      mood('day'); MOOD.setRGB(1, 1, 1); SKY.f.setRGB(1, 1, 1); SKY.b.setRGB(1, 1, 1); SKY.far = 0;
      SP.follow = null; SP.Ito = 0; S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; FZ = null;
      if (SX.all) { sxReset(); OBJ.piano.g.position.set(-0.27, 0, -0.16); OBJ.FG.position.set(0, OBJ.FG.position.y, 0.07); WAVE.m.position.set(-0.27, 0.006, -0.16); }
      syncOverlay();
    };
    // ── 换段：书上的透明纸挪到这一段、朗读换成这一段、面板换原文；世界收起来，读的时候按这一段长出来
    const NEXTP = Object.fromEntries(PKEYS.slice(0, -1).map((k, i) => [k, PKEYS[i + 1]]));
    const P5 = { W: WORDS, sent: SENT, piece: PIECE, chunks: CHUNKS, refs: REFS, note: NOTE, noteOf: NOTE_OF };
    let CUR = PKEYS.includes('p5') ? 'p5' : PKEYS[PKEYS.length - 1];
    const setOverlayRect = (page, x0, y0, x1, y1) => { OVPAGE = page; X0 = x0; Y0 = y0; X1 = x1; Y1 = y1; ov.width = Math.round((X1 - X0) * CS); ov.height = Math.round((Y1 - Y0) * CS); ovTex.dispose(); if (overlay) { overlay.geometry.dispose(); overlay.geometry = gridGeo(X0, Y0, X1, Y1, 16, 3, 0.0026); } OV.sig = ''; };
    const placePlayFrame = () => {          // 读的时候的取景：这一段在书上的位置加上中间的小剧场
      frames.play.position.copy(SX.play0.p); frames.play.scale.copy(SX.play0.s); return;          // 七段都用同一个取景
      const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9); for (const [x, y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) { const p = pageAt(OVPAGE, x, y, 0.02); lo.min(p); hi.max(p); }
      const th = TH.position; lo.min(new V3(th.x - 0.62, 0.02, th.z - 0.62)); hi.max(new V3(th.x + 0.62, 1.18, th.z + 0.62)); frames.play.position.copy(lo).add(hi).multiplyScalar(0.5); frames.play.scale.set((hi.x - lo.x) / 2.05, (hi.y - lo.y) / 1.16, (hi.z - lo.z) / 1.36);          // 这个框本身是 2.05 × 1.16 × 1.36
    };
    const paraURL = (k) => (IS5(k) ? audioUrl('p5.m4a') : PARA_DATA[k] ? audioUrl(PARA_DATA[k].file) : null);
    const setPara = (key, frame = true) => {
      S.contT = 0;
      if (!IS5(key) && !PARA_DATA[key]) return;
      expClose(true); if (overlay) clearTap(); audio.pause(); fake = null; S.mode = 'idle'; S.endFreeze = false; S.sayEnd = 0; S.tsTo = 1;
      CUR = key;
      if (IS5(key)) { WORDS = P5.W; SENT = P5.sent; PIECE = P5.piece; CHUNKS = P5.chunks; REFS = P5.refs; NOTE = P5.note; NOTE_OF = P5.noteOf; BEATS = BEATS5; TABLEAU = TABLEAU5; ANAT5 = ANAT5_P5; MARKS = MARKS5; }
      else { const Dd = PARA_DATA[key], Xx = PX[key]; WORDS = { page: Dd.page, words: Dd.words }; SENT = Dd.sent; PIECE = {}; CHUNKS = Dd.chunks; REFS = Object.fromEntries(Object.entries(Dd.refs).map(([k, spans]) => [k, { color: P5.refs[k].color, hex: P5.refs[k].hex, spans }])); NOTE = Dd.note; NOTE_OF = Dd.noteOf; BEATS = Xx.beats; TABLEAU = Xx.tableau; ANAT5 = Dd.anat; MARKS = Dd.marks.map((L) => ({ un: L.filter((m) => m[0] === 'under').flatMap((m) => m[1]), bx: L.filter((m) => m[0] === 'box').flatMap((m) => m[1]) })); }
      ORDER = CHUNKS.flat(); TOTAL = WORDS.words[WORDS.words.length - 1].e; buildText(); pcPlace();          /* 换段那一帧就把段落卡摆好，不等下一次 */
      if (IS5(key)) setOverlayRect(LEFT, 150, 1384, 1300, 1604); else { const bs = WORDS.words.filter((w) => w.pg == null || w.pg === WORDS.page).map((w) => w.b); setOverlayRect(WORDS.page, Math.min(...bs.map((b) => b[0])) - 38, Math.min(...bs.map((b) => b[1])) - 18, Math.max(...bs.map((b) => b[2])) + 46, Math.max(...bs.map((b) => b[3])) + 18); }
      AURL = paraURL(key); audio.src = srcOf(AURL); audio.playbackRate = S.rate; waKey = ''; wa.pause(); waEnd = 0; blobGet(AURL); if (WAUD[key]) blobGet(audioUrl(`words_${key}.m4a`));
      if (key === 'p3' || key === 'p7') ensurePaper();
      if (G.grow > 0.02 || PIECES.some((P) => P.to > 0)) { sceneTo(key); S.keep = true; } else { resetAll(); S.keep = false; }          // 台上已经有东西：不清空，换过去
      placePlayFrame(); if (frame) camHome(); OV.sig = ''; syncOverlay(); setBtn();
    };
    const play = () => { if (S.mode === 'idle') { const lead = S.keep; if (S.keep) S.keep = false; else resetAll(); S.mode = 'play'; S.ts = S.tsTo = 1; if (lead) fake = { t: -0.5, lead: true }; else { audUse(); try { audio.currentTime = 0; } catch {} audio.play().catch(() => { fake = { t: 0 }; }); } camHome(); if (NEXTP[CUR]) blobGet(paraURL(NEXTP[CUR])); } setBtn(); };          // 换段：先让上一段的布景落下去，半秒后再开始读
    const stopAt = (end) => { S.mode = 'freeze'; S.endFreeze = end; S.tsTo = 0; S.readPos = tNow(); audio.pause(); if (fake) fake.paused = true; OV.chunk = -1; OV.upto = null; };
    const freeze = () => { stopAt(true); OV.marks = S.si; if (S.L.light) TABLEAU[S.si](); snap(); syncOverlay(); setBtn(); };          // 一句读完：讲
    const pause = () => { stopAt(false); snap(); syncOverlay(); setBtn(); };          // 读到一半按了空格：也能点词
    const resume = () => {
      if (S.mode !== 'freeze') return;
      expClose(true); clearTap(); OV.marks = -1; S.sayEnd = 0;
      if (S.endFreeze && S.si >= SENT.length - 1) { const nx = NEXTP[CUR]; if (nx) { setPara(nx); play(); } else { S.mode = 'idle'; play(); } return; }          // 一段读完：接着读下一段
      if (S.endFreeze) { S.si++; }
      for (const k of MAIN) { RINGS[k].holdTo = 0; RIM[k].to = 0; }
      if (FZ) { for (const k in FZ.dims) ACT[k].dimTo = FZ.dims[k]; SP.follow = FZ.follow; }
      S.mode = 'play'; S.tsTo = 1; syncOverlay();
      if (fake) { fake.t = S.readPos; fake.paused = false; } else audAt(S.readPos);
      setBtn();
    };
    const seekTo = (t, then) => {          // 把场景放到朗读的第 t 秒：这一段从头重建，在看不见的地方快进过去
      if (!ready || !SELF) return;
      expClose(true); clearTap(); audio.pause(); fake = null; S.contT = 0; S.stopSi = -1;
      S.mode = 'idle'; S.keep = false; hlClear(); resetAll();
      S.bi = 0; S.wi = -1; S.si = 0; S.pulsed.clear(); S.sayEnd = 0; S.endFreeze = false; FZ = null; Object.assign(OV, { readT: -1, chunk: -1, upto: null, marks: -1, tap: null, sel: null });
      S.mode = 'play'; S.ts = S.tsTo = 1; fake = { t: 0 }; const r = S.rate; S.rate = 1; FF = true;
      try { for (let i = 0; i < 4000 && fake.t < t - 1e-4; i++) SELF.update(Math.min(1 / 12, t - fake.t)); } finally { FF = false; S.rate = r; }
      const tt = fake.t; fake = null;
      if (then === 'play') audAt(tt);
      else { audUse(); try { audio.currentTime = tt; } catch {} S.mode = 'freeze'; S.endFreeze = false; S.tsTo = 0; S.ts = 0; S.readPos = tt; OV.chunk = -1; OV.upto = null; }
      OV.sig = ''; syncOverlay(); setBtn();
    };
    const playOf = (p) => { const e = entOf(p), W = wordOf(p); if (!e || e.play === false) return null; if (e.play != null) return { from: e.play, lead: 0.25 }; return W && W.pos === 'verb' && e.ent ? { from: p, lead: 0.9 } : null; };          // 这个词点下去要不要把那一下重新演一遍、从哪儿演起
    const playEnd = (p, b) => { const ns = SENT[sentOf(p) + 1]; return Math.min(TOTAL, b, ns ? startOf(ns[0]) - 0.05 : TOTAL); };          // 重新演到这一句结束为止，不演进下一句
    let QUIET = false;
    const wordClick = (p, rect) => {          // 点段落卡或词卡里的词：场景直接停在这个词演完整的那一刻（不放朗读、不往下演），再弹出它的词卡；要看动作过程点词卡里的“再演一遍”
      if (!ready) return;
      const tw = focusT(p);
      if (S.mode !== 'freeze' || Math.abs((S.readPos ?? 0) - tw) > 0.25) seekTo(tw, 'stop');
      tapPiece(p, rect);
    };
    const replaySent = (si) => { S.stopSi = si; seekTo(Math.max(0, startOf(SENT[si][0]) - 0.35), 'play'); S.stopSi = si; };          // 再演一遍：这一句从头演，演完停住
    const toggle = () => { if (!ready) return; if (EXP.on) { expClose(); return; } if (S.mode === 'idle') play(); else if (S.mode === 'play') pause(); else resume(); };
    const onKey = (e) => { if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return; if (EXP.on) { if ([' ', 'Enter', 'Escape'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); expClose(); } return; } if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } };          // 看句子结构时：空格 / Esc 收回
    addEventListener('keydown', onKey, true);          // 捕获阶段：拆句时 Esc 只落回原句，不关整张活页

    // ── 句子的结构：点句末的 ✦（书上或左边原文里），这一句从书上它印着的地方升起来，在小剧场前上方按原句排好，然后自己拆开——
    //   主干一行在最前面；修饰它的那块退后一层，挂在它说明的词正下方，一个小挂钩连着；破折号后面那半句在最下面一行、退得最后。
    //   左边面板上一条“原句 —— 拆开”：拖到哪就拆开多少，点两头直接到原句或全拆开。字是课本那种清楚的深色衬线字，正对着看；
    //   拆开以后整块轻轻地左右转一点点，前后几层看得出来。原句、拆开、拖到中间，都写词性、都有挂钩（词性标注可以关）。
    //   点一块：它和世界里它说的那部分一起亮、读一遍，旁边出中文（挂着的那块上面出它回答的问题）。再点 ✦ 或按空格、Esc：落回书上。
    //   新的样子（面板上有临时的“对比：现在 / 新”）：拆开时整块侧过来一点点，每个字转回来正对着看的人，前后几层错开看得出；每一块下面一道同色的线，表示它是一个成分。
    const XC = { folk: '#a8261c', bal: '#1d47a6', chopin: '#8f5a00', grey: '#5f584f', ink: '#2a211b' };
    const ANAT5_P5 = [
      [
        { id: 'pfm', parts: [['Polish folk music', 'folk']], kind: 'trunk', ref: 'folk', g: '波兰民间音乐', gl: '主语', ps: [0, 1, 2] },
        { id: 'was', parts: [['was', 'ink']], kind: 'trunk', g: '是', gl: '系动词', ps: [3] },
        { id: 'kind', parts: [['a kind of music', 'folk']], kind: 'trunk', ref: 'folk', g: '一种音乐', gl: '表语', ps: [4, 5, 6, 7] },
        { id: 'that', parts: [['that some people looked down on at the time', 'bal']], kind: 'mod', head: 'kind', ref: 'bal', q: 'What kind of music?  什么样的音乐？', g: '当时有些人看不起的', gl: '定语从句（修饰 a kind of music）', ps: [8, 9, 10, 11, 12, 13, 14, 15, 'a16'] },
        { id: 'seen', parts: [['— ', 'grey'], ['it', 'folk'], [' was seen as too simple and common', 'grey']], kind: 'next', ref: 'folk', g: '——它被看作太简单、太普通', gl: '补充说明 · 被动', ps: ['b16', 17, 18, 19, 20, 21, 22, 23] },
      ],
      [
        { id: 'but', parts: [['But', 'ink']], kind: 'trunk', g: '但是', gl: '转折', ps: [24] },
        { id: 'it', parts: [['it', 'folk']], kind: 'trunk', ref: 'folk', g: '它（民间音乐）', gl: '主语', ps: [25] },
        { id: 'became', parts: [['became', 'ink']], kind: 'trunk', g: '成了', gl: '系动词', ps: [26] },
        { id: 'char', parts: [['an important characteristic', 'ink']], kind: 'trunk', g: '一个重要特点', gl: '表语', ps: [27, 28, 29] },
        { id: 'of', parts: [['of Chopin’s music', 'chopin']], kind: 'mod', head: 'char', ref: 'chopin', q: 'Whose characteristic?  谁的特点？', g: '肖邦音乐的', gl: '介词短语（修饰 characteristic）', ps: [30, 31, 32] },
      ],
      [
        { id: 'use', parts: [['His', 'chopin'], [' use', 'ink']], kind: 'trunk', ref: 'chopin', g: '他的运用', gl: '主语', ps: [33, 34] },
        { id: 'caused', parts: [['caused', 'ink']], kind: 'trunk', g: '使得', gl: '谓语', ps: [39] },
        { id: 'people', parts: [['people', 'bal']], kind: 'trunk', ref: 'bal', g: '人们', gl: '宾语', ps: [40] },
        { id: 'ofp', parts: [['of Polish folk music', 'folk']], kind: 'mod', head: 'use', ref: 'folk', q: 'Use of what?  运用什么？', g: '对波兰民间音乐的', gl: '介词短语（修饰 use）', ps: [35, 36, 37, 38] },
        { id: 'see', parts: [['to see ', 'bal'], ['it', 'folk'], [' as a valuable art form', 'folk']], kind: 'mod', head: 'people', ref: 'bal', hook: 'ink', q: 'Caused people to do what?  使人们怎样？', g: '把它看作一种有价值的艺术形式', gl: '宾语补足语（cause sb to do）', ps: [41, 42, 43, 44, 45, 46, 47, 48] },
      ],
    ];
    let ANAT5 = ANAT5_P5;          // 当前这一段每句的结构（别的段从 PARA_DATA 里换）
    const XTEX = new Map();
    const inkTex = (parts, { size = 104, weight = 600, italic = false, cjk = false } = {}) => {          // 深色的印刷体字，外面一圈纸色的晕（在木纹和小剧场前面都看得清）
      const key = parts.map((p) => p.join('|')).join('/') + `|${size}|${weight}|${italic}|${cjk}`; if (XTEX.has(key)) return XTEX.get(key);
      const font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, "Times New Roman"${cjk ? ', "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei"' : ''}, serif`;
      const mc = document.createElement('canvas').getContext('2d'); mc.font = font;
      const ws = parts.map(([t]) => mc.measureText(t).width), pad = size * 0.42, w = Math.ceil(ws.reduce((a, b) => a + b, 0) + pad * 2), h = Math.ceil(size * 1.55), y = h * 0.54;
      const each = (fn) => { let x = pad; parts.forEach(([t, c], i) => { fn(t, c, x); x += ws[i]; }); };
      const t = canvasTex(w, h, (c) => {
        c.font = font; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.save(); c.shadowColor = 'rgba(255,247,230,1)'; c.shadowBlur = size * 0.28; c.fillStyle = 'rgba(255,247,230,0.92)'; each((tx, _, x) => c.fillText(tx, x, y)); each((tx, _, x) => c.fillText(tx, x, y)); c.restore();
        c.lineWidth = size * 0.11; c.strokeStyle = 'rgba(255,248,236,0.97)'; each((tx, _, x) => c.strokeText(tx, x, y));
        each((tx, col, x) => { c.fillStyle = XC[col] || col; c.fillText(tx, x, y); });
      });
      const out = { t, aspect: w / h, inner: (w - pad * 2) / w }; XTEX.set(key, out); return out;
    };
    const ST = new THREE.Group(); ST.visible = false; Wd.add(ST);          // 整块句子：一个立体的东西，面朝 GDIR（就是镜头看过来的方向）；拆开时几层往后错开，轻轻地左右转一点点，看得出前后
    const GDIR = new V3(-0.17, 0.44, 0.88).normalize(), CAMDIR = [-0.17, 0.44, 0.88], STQ = new THREE.Quaternion();
    const EXP = { on: false, si: 0, nodes: [], hooks: [], sel: null, phase: 'off', pt: 0, tok: 0, A: new V3(), tq: new THREE.Quaternion(), d: 0, dTo: 0, drag: false, pro: 1, pk: 1 };          // pro：临时对比，1 是新的样子（侧着看出几层、字正对你、每层一片淡玻璃），0 是现在的样子          // d：拆开了多少（0 是原句，1 是全拆开），面板上可以拖
    const expBy = (id) => EXP.nodes.find((n) => n.id === id);
    const pageSpot = (ps) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of ps) { const b = boxOf(p); x0 = Math.min(x0, b[0]); x1 = Math.max(x1, b[2]); y0 = Math.min(y0, b[1]); y1 = Math.max(y1, b[3]); } return pageAt(OVPAGE, (x0 + x1) / 2, (y0 + y1) / 2, 0.01); };
    const toST = (pWd) => ST.worldToLocal(Wd.localToWorld(pWd.clone()));
    const faceCam = () => { const cam = globalThis.__lb?.stage?.camera; if (!cam) return false; const keep = ST.quaternion.clone(); ST.lookAt(ST.getWorldPosition(new V3()).sub(cam.getWorldDirection(new V3()))); EXP.tq.copy(ST.quaternion); ST.quaternion.copy(keep); return true; };          // 正对着镜头看的方向（升起、收回时镜头在动，字跟着保持是平的）
    const HT = 0.1, HM = 0.094, DY = 0.19, DZ = 0.28, GAP = 0.06, SWAY = 0.045, TURN = 0.2, IDQ = new THREE.Quaternion();          // TURN：新的样子拆开时整块侧过来多少（字自己转回来正对着看的人）
    const orderOf = (n) => { const p = n.ps[0]; return p === 'a16' ? 16 : p === 'b16' ? 16.5 : p; };
    const plane = (tex, h, ro) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(h * tex.aspect, h), new THREE.MeshBasicMaterial({ map: tex.t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = ro; m.userData.noFrame = true; ST.add(m); return m; };
    const layLine = () => {          // 原句：按英语原来的顺序排，太长就折行；每一行和拆开时同一个高度（拆开只是左右挪、往后退，谁也不穿过谁）
      const list = [...EXP.nodes].sort((a, b) => orderOf(a) - orderOf(b)), maxW = 1.7, gap = 0.045, rows = []; let cur = [], cw = 0;
      for (const n of list) { if (cur.length && cw + gap + n.w > maxW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + n.w; cur.push(n); }
      if (cur.length) rows.push(cur);
      rows.forEach((row, r) => { const tot = row.reduce((a, n) => a + n.w, 0) + gap * (row.length - 1); let x = -tot / 2; for (const n of row) { n.L.set(x + n.w / 2, -r * DY, 0); x += n.w + gap; } });
    };
    const layTree = () => {          // 拆开：主干一行在最前面；修饰的那块退后一层，挂在它说明的词正下方（修饰的修饰再往下、往后一层）；同一个词下几块并列的一块一行排下去；整句的补充在最下面一行、退得最后
      const N = EXP.nodes, trunk = N.filter((n) => n.kind === 'trunk'), tot = trunk.reduce((a, n) => a + n.w, 0) + GAP * (trunk.length - 1); let x = -tot / 2, maxRow = 0; const rightOf = {};
      for (const n of trunk) { n.T.set(x + n.w / 2, 0, 0); n.row = 0; n.dep = 0; x += n.w + GAP; }
      const place = (h) => {
        const ks = N.filter((n) => n.kind === 'mod' && n.head === h.id).sort((a, b) => orderOf(a) - orderOf(b)); if (!ks.length) return;
        if (ks.some((k) => k.stack)) { ks.forEach((n, i) => { n.row = h.row + 1 + i; n.dep = h.dep + 1; n.T.set(h.T.x - h.w / 2 + 0.07 + n.w / 2, -n.row * DY, -n.dep * DZ); maxRow = Math.max(maxRow, n.row); place(n); }); return; }
        for (const n of ks) { n.row = h.row + 1; n.dep = h.dep + 1; const r = rightOf[n.row] ?? -1e9, x0 = Math.max(h.T.x - n.w / 2, r + 0.08); n.T.set(x0 + n.w / 2, -n.row * DY, -n.dep * DZ); rightOf[n.row] = x0 + n.w; maxRow = Math.max(maxRow, n.row); place(n); }
      };
      for (const n of trunk) place(n);
      for (const n of N.filter((m) => m.kind === 'next')) { n.row = maxRow + 1; n.dep = 1.6; n.T.set(-tot / 2 + n.w / 2, -n.row * DY, -DZ * 1.6); maxRow = n.row; place(n); }
      { let x0 = 1e9, x1 = -1e9; for (const n of N) { x0 = Math.min(x0, n.T.x - n.w / 2); x1 = Math.max(x1, n.T.x + n.w / 2); } const c = (x0 + x1) / 2; for (const n of N) n.T.x -= c; }          // 整块左右居中
    };
    const expFrame = () => { const lo = new V3(1e9, 1e9, 1e9), hi = new V3(-1e9, -1e9, -1e9), pt = new V3(); for (const key of ['L', 'T']) { ST.quaternion.copy(STQ); if (key === 'T') ST.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), TURN * EXP.pro)); ST.updateMatrixWorld(true); for (const n of EXP.nodes) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const P = n[key]; pt.set(P.x + (sx * n.w) / 2, P.y + sy * n.h * 1.3, P.z); Wd.worldToLocal(ST.localToWorld(pt)); lo.min(pt); hi.max(pt); } } ST.quaternion.copy(STQ); ST.updateMatrixWorld(true); const th = TH.position; lo.min(new V3(th.x - 0.62, 0.05, th.z - 0.5)); hi.max(new V3(th.x + 0.62, 0.8, th.z + 0.55)); frames.exp.position.copy(lo).add(hi).multiplyScalar(0.5); frames.exp.scale.set(hi.x - lo.x, hi.y - lo.y, hi.z - lo.z); };
    const expLight = () => {          // 每一块说的那部分都淡淡亮着；点了一块就只亮它说的那部分
      if (!S.L.light) return;
      for (const k of MAIN) RIM[k].to = 0;
      const refs = new Set((EXP.sel ? [EXP.sel] : EXP.nodes).map((n) => n.ref).filter(Boolean));
      for (const r of refs) if (RIM[r]) RIM[r].to = EXP.sel ? 1 : 0.5;
      if (refs.has('bal')) gazeOn(EXP.si === 2 ? 'up' : 'down', EXP.sel ? 1 : 0.6); else GZ.to = 0;
      if (EXP.sel?.ref && RIM[EXP.sel.ref]) bump(EXP.sel.ref);
    };
    const expKill = () => { for (const n of EXP.nodes) for (const m of [n.s, n.l3, n.q3, n.g3, n.u3]) if (m) { ST.remove(m); m.geometry.dispose(); m.material.dispose(); } for (const hk of EXP.hooks) { ST.remove(hk.g); hk.g.traverse((o) => o.geometry?.dispose()); hk.mat.dispose(); } EXP.nodes = []; EXP.hooks = []; EXP.on = false; EXP.phase = 'off'; EXP.sel = null; EXP.drag = false; ST.visible = false; setBtn(); };
    const expClose = (instant = false) => {
      if (!EXP.on) return;
      if (instant) { expKill(); return; }
      if (EXP.phase === 'fold' || EXP.phase === 'sink') return;
      EXP.phase = 'fold'; EXP.pt = 0; EXP.sel = null; EXP.drag = false;
      if (FZ) { for (const k of MAIN) { RIM[k].to = FZ.rims[k]; RINGS[k].holdTo = FZ.rings[k]; } GZ.to = FZ.gaze.to; GZ.mode = FZ.gaze.mode; }
      camBack(); setBtn();
    };
    const expOpen = (si) => {
      if (EXP.on) expKill();
      EXP.tok++; if (S.mode === 'play') pause(); clearTap();
      EXP.A.set(TH.position.x - 0.03, 1.24, TH.position.z + 0.42);          // 小剧场前上方，贴着它
      ST.position.copy(EXP.A); ST.quaternion.identity(); ST.updateMatrixWorld(true); ST.lookAt(Wd.localToWorld(EXP.A.clone().add(GDIR))); STQ.copy(ST.quaternion); ST.visible = true;
      if (!faceCam()) EXP.tq.copy(STQ); ST.quaternion.copy(EXP.tq); ST.updateMatrixWorld(true);          // 起飞时正对着现在的镜头：每个词从书上它印着的地方飞起来
      Object.assign(EXP, { on: true, si, sel: null, phase: 'rise', pt: 0, d: 0, dTo: 0, drag: false, pk: EXP.pro });
      const LBL = { trunk: '#7a6c56', mod: '#2f4f8f', next: '#6b6258' };
      EXP.nodes = ANAT5[si].map((d, i) => {
        const h = d.kind === 'trunk' ? HT : HM, tx = inkTex(d.parts), ro = d.kind === 'trunk' ? 64 : 60, s = plane(tx, h, ro);
        const n = { ...d, s, h, w: h * tx.aspect * tx.inner, pos: toST(pageSpot(d.ps)), L: new V3(), T: new V3(), a: 0, i, qa: 0, ga: 0, la: 0, sc: 0.55 };
        n.u3 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(XC[d.ref] || XC.ink), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); n.u3.renderOrder = ro - 1; n.u3.raycast = () => {}; n.u3.userData.noFrame = true; ST.add(n.u3);          // 这一块下面一道同色的线：它是一个成分（像课本上让学生划出定语从句）
        if (d.gl) n.l3 = plane(inkTex([[d.gl, LBL[d.kind]]], { size: 56, weight: 500, cjk: true }), 0.052, ro + 1);
        if (d.q) n.q3 = plane(inkTex([[d.q, '#3a2f26']], { size: 58, weight: 500, italic: true, cjk: true }), 0.05, ro + 1);
        n.g3 = plane(inkTex([[d.g, '#2a211b']], { size: 62, weight: 500, cjk: true }), 0.056, ro + 1);
        s.position.copy(n.pos); s.userData.expNode = n; return n;
      });
      layTree(); layLine();
      EXP.hooks = EXP.nodes.filter((n) => n.kind === 'mod').map((n) => {          // 挂钩：从它说明的那个词底下连到这一块
        const h = expBy(n.head), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(XC[n.hook || n.parts[0][1]]), transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false });
        const g = new THREE.Group(), rod = new THREE.Mesh(new THREE.BufferGeometry(), mat), ring = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0036, 8, 24), mat), dot = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), mat);
        for (const o of [rod, ring, dot]) { o.renderOrder = 62; o.raycast = () => {}; o.userData.noFrame = true; g.add(o); }
        g.visible = false; ST.add(g); return { g, rod, ring, dot, mat, n, h, ax: 0, bx: 0 };
      });
      expFrame(); ST.quaternion.copy(EXP.tq); ST.updateMatrixWorld(true); setFrame('exp', CAMDIR);
      for (const k of MAIN) RINGS[k].holdTo = 0;          // 看结构时画面干净一点：地上的光圈先收起来
      say(ANAT5[si].flatMap((d) => d.ps)); setBtn();
    };
    const expStep = (d) => { if (d > 0) expClose(); };
    const expSet = (v, drag = false) => { if (!EXP.on || EXP.phase === 'fold' || EXP.phase === 'sink') return; if (EXP.phase === 'rise') { EXP.phase = 'open'; EXP.pt = 0; expLight(); } EXP.dTo = Math.min(1, Math.max(0, v)); EXP.drag = drag; setBtn(); };          // 面板上的“原句 —— 拆开”：拖到哪就拆开多少
    const expTap = (n) => { if (!n || !EXP.on || EXP.phase === 'fold' || EXP.phase === 'sink') return; EXP.sel = EXP.sel === n ? null : n; expLight(); if (EXP.sel) say(n.ps); setBtn(); };
    const expUpdate = (dtR) => {
      if (!EXP.on) return;
      EXP.pt += dtR;
      if (EXP.phase === 'rise' && EXP.pt > 1.15) { EXP.phase = 'open'; EXP.pt = 0; EXP.dTo = 1; expLight(); setBtn(); }          // 排成原句以后自己拆开（自动长出来）
      if (EXP.phase === 'fold' && EXP.pt > 0.45) { EXP.phase = 'sink'; EXP.pt = 0; }
      if (EXP.phase === 'sink' && EXP.pt > 0.6) { expKill(); return; }
      const ph = EXP.phase, open = ph === 'open', tg = new V3();
      EXP.d = damp(EXP.d, open ? EXP.dTo : 0, EXP.drag ? 16 : 4, dtR); EXP.pk = damp(EXP.pk, EXP.pro, 4, dtR);
      if (PNL.xr) PNL.xr.style.setProperty('--d', `${(EXP.d * 100).toFixed(1)}%`);
      if (open || !faceCam()) EXP.tq.copy(STQ).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), (TURN * EXP.pk + Math.sin(now() * 0.9) * SWAY) * EXP.d));          // 拆开以后轻轻地左右转一点点；新的样子拆开时整块再侧过来一些，前后几层错开得看得出来
      ST.quaternion.slerp(EXP.tq, 1 - Math.exp(-12 * dtR));
      const cam = globalThis.__lb?.stage?.camera, qb = new THREE.Quaternion(); if (cam) { ST.updateMatrixWorld(true); qb.copy(ST.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(cam.getWorldQuaternion(new THREE.Quaternion()))); }          // 新的样子：每个字都转过来正对着看的人（整块侧过去、拖着转都一样），字本身不斜
      const face = (m) => { if (m) m.quaternion.copy(IDQ).slerp(qb, cam ? EXP.pk : 0); };
      for (const n of EXP.nodes) {
        if (ph === 'sink') tg.copy(toST(pageSpot(n.ps))); else if (open) tg.copy(n.L).lerp(n.T, EXP.d); else tg.copy(n.L);
        const go = ph !== 'rise' || EXP.pt > n.i * 0.06;
        if (go) { n.pos.lerp(tg, Math.min(1, dtR * (ph === 'sink' ? 7 : open ? 12 : 5.5))); n.sc = damp(n.sc, ph === 'sink' ? 0.5 : 1, 5, dtR); }
        n.a = damp(n.a, ph === 'sink' ? 0 : go ? 1 : 0, ph === 'sink' ? 7 : 4, dtR);
        const dim = EXP.sel && EXP.sel !== n ? 0.3 : 1, k = n.sc * (EXP.sel === n ? 1.06 : 1);
        n.s.position.copy(n.pos); n.s.scale.setScalar(k); n.s.material.opacity = n.a * dim; face(n.s); face(n.l3); face(n.q3); face(n.g3); face(n.u3);
        n.u3.position.set(n.pos.x, n.pos.y - n.h * 0.37, n.pos.z + 0.0004); n.u3.scale.set(Math.max(0.001, n.w * k * 0.98), 0.0056, 1); n.u3.material.opacity = n.a * dim * 0.8 * EXP.pk * (ph === 'sink' ? 0 : 1);          // 划线跟着字走，转到哪都在字底下
        const on = EXP.sel === n && open, shown = open || (ph === 'rise' && EXP.pt > 0.8);          // 原句、拆开、拖到中间，都写词性、都有挂钩
        n.la = damp(n.la, S.L.terms && shown ? 1 : 0, 5, dtR);
        const side = n.kind === 'trunk' ? 1 : -1;          // 词性：主干写在词上面，别的块写在下面
        if (n.l3) { n.l3.position.set(n.pos.x, n.pos.y + side * n.h * 0.72, n.pos.z + 0.001); n.l3.material.opacity = n.la * n.a * dim; }
        const hkN = EXP.hooks.find((hk) => hk.n === n), hkH = EXP.hooks.find((hk) => hk.h === n);
        n.qa = damp(n.qa, on ? 1 : 0, 6, dtR); if (n.q3) {          // 问题写在挂钩落下的地方右边，不让挂钩穿过字
          const qw = n.q3.geometry.parameters.width, x0 = hkN ? Math.max(n.pos.x - n.w / 2, hkN.bx + 0.03) : n.pos.x - n.w / 2; n.q3.position.set(x0 + qw / 2, n.pos.y + n.h * (n.kind === 'trunk' ? 1.05 : 0.7), n.pos.z + 0.001); n.q3.material.opacity = n.qa * n.a; }
        n.ga = damp(n.ga, on ? 1 : 0, 6, dtR);
        const gw = n.g3.geometry.parameters.width * 0.8, gy = n.kind === 'trunk' ? n.pos.y - n.h * 0.8 : n.pos.y + side * n.h * (n.la > 0.5 && n.l3 ? 1.32 : 0.7), gx = hkH ? Math.max(n.pos.x, hkH.ax + 0.035 + gw / 2) : n.pos.x;          // 主干的中文写在词下面（上面是词性），给挂钩让开；别的块中文在词性外面一层
        n.g3.position.set(gx, gy, n.pos.z + 0.001); n.g3.material.opacity = n.ga * n.a;
      }
      for (const hk of EXP.hooks) {          // 挂钩跟着两块走，每一帧重画
        const shown = open || (ph === 'rise' && EXP.pt > 0.8), lit = !EXP.sel || EXP.sel === hk.n || EXP.sel === hk.h;
        hk.mat.opacity = damp(hk.mat.opacity, (shown ? 1 : 0) * (lit ? 0.95 : 0.3), 6, dtR); hk.g.visible = hk.mat.opacity > 0.01; if (!hk.g.visible) continue;
        const h = hk.h, n = hk.n, hb = h.pos.y - h.h * 0.47, t = Math.min(1, Math.max(0, (Math.abs(n.pos.y - h.pos.y) - 0.03) / 0.07)), fw = n.pos.x >= h.pos.x;          // t：0 是两块在同一行挨着，1 是挂在下一行
        const a0 = new V3(h.pos.x + (fw ? h.w / 2 - 0.05 : 0.05 - h.w / 2), hb, h.pos.z + 0.002), b0 = new V3(n.pos.x + (fw ? 0.05 - n.w / 2 : n.w / 2 - 0.05), n.pos.y - n.h * 0.47, n.pos.z + 0.002);          // 同一行：从那个词的尾巴底下弯一个小弧，到这一块开头底下
        const a1 = new V3(h.pos.x, hb, h.pos.z + 0.002), b1 = new V3(Math.min(Math.max(a1.x, n.pos.x - n.w / 2 + 0.07), n.pos.x + n.w / 2 - 0.07), n.pos.y + n.h * 0.45, n.pos.z + 0.002);          // 不在一行：从那个词正中间底下落下去，落在它正下方
        if (n.stack) { const ea = new V3(h.pos.x - h.w / 2 + 0.035, hb, h.pos.z + 0.002), eb = new V3(n.pos.x - n.w / 2 - 0.004, n.pos.y, n.pos.z + 0.002), ec = new V3(ea.x, eb.y, (ea.z + eb.z) / 2), rc2 = ea.clone().add(new V3(0, 0.006, 0)), s2 = rc2.clone().add(new V3(0, -0.0152, 0)), e2 = eb.clone().add(new V3(-0.0082, 0, 0));          // 并列的几块：一根竖线从那个词底下下来，再拐进每一块
          const cv = new THREE.CubicBezierCurve3(s2, ec.clone().add(new V3(0, 0.03, 0)), ec.clone().add(new V3(0.012, 0, 0)), e2); hk.rod.geometry.dispose(); hk.rod.geometry = new THREE.TubeGeometry(cv, 20, 0.0042, 8, false); hk.ring.position.copy(rc2); hk.dot.position.copy(eb); hk.ax = ea.x; hk.bx = eb.x + 0.02; continue; }
        const a = a0.lerp(a1, t), b = b0.lerp(b1, t), rc = a.clone().add(new V3(0, 0.006, 0)), k2 = 0.085 * t - 0.035;
        const s0 = rc.clone().add(new V3(0, -0.0152, 0)), e0 = b.clone().add(new V3(0, Math.max(-1, Math.min(1, k2 / 0.035)) * 0.0082, 0));          // 管子从小圆环底边接出来、接到小圆点边上，不穿过它们
        const curve = new THREE.CubicBezierCurve3(s0, s0.clone().add(new V3(0, -0.03 - 0.015 * t, 0)), e0.clone().add(new V3(0, k2, 0)), e0);
        hk.rod.geometry.dispose(); hk.rod.geometry = new THREE.TubeGeometry(curve, 20, 0.0042, 8, false); hk.ring.position.copy(rc); hk.dot.position.copy(b); hk.ax = a.x; hk.bx = b.x;
      }
    };

    // ── 音乐本身：几个音符，从琴上飘起来（第二句从钢琴上飘起来、变成金色；最后从被托起来的他们身上飘起来）。说到 music / it，亮的是它们。
    const MEL = { a: 0, aTo: 0, s: 0, sTo: 0, delay: 0, t: 0, center: new V3(), notes: [] };
    const noteGlyph = (ch) => canvasTex(64, 64, (c) => { c.font = 'bold 50px "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(255,255,255,0.9)'; c.shadowBlur = 8; c.fillStyle = '#ffffff'; c.fillText(ch, 32, 34); });
    const NOTE1 = noteGlyph('♪'), NOTE2 = noteGlyph('♫');
    const melBuild = () => { for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 2 ? NOTE2 : NOTE1, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); s.scale.setScalar(0.05); s.raycast = () => {}; s.visible = false; TH.add(s); MEL.notes.push(s); } };
    const melSource = () => { const V = toTH(OBJ.fiddler.violin, 0, 0.02, 0), P = toTH(OBJ.piano.g, 0, 0.34, 0), Dd = toTH(OBJ.FG, 0, 0.42, 0); return MEL.s <= 1 ? V.lerp(P, ease(clamp01(MEL.s))) : P.lerp(Dd, ease(clamp01(MEL.s - 1))); };
    const C_MEL0 = new THREE.Color(0xff6a4a), C_MEL1 = new THREE.Color(0xffc040), C_MELG = new THREE.Color(0x9a948c), melCol = new THREE.Color();
    const melUpdate = (dtR, dt) => {
      MEL.a = damp(MEL.a, MEL.aTo, 1.5, dt);
      if (MEL.delay > 0) MEL.delay -= dt; else MEL.s = damp(MEL.s, MEL.sTo, 0.9, dt);
      const vis = MEL.a > 0.01; for (const s of MEL.notes) s.visible = vis;
      if (!vis) return;
      const src = melSource(), grey = ACT.folk.grey, pulse = RIM.folk.pulse >= 0 ? Math.sin(clamp01(RIM.folk.pulse) * Math.PI) : 0, hi = clamp01(Math.max(RIM.folk.k, pulse));
      melCol.copy(C_MEL0).lerp(C_MEL1, clamp01(MEL.s)).lerp(C_MELG, grey * 0.85);
      MEL.t += (S.mode === 'freeze' ? dtR * (0.2 + hi * 0.6) : dt) * (1 - grey * 0.6);          // 停下来时说到它就慢慢飘起来
      MEL.center.copy(src).add(new V3(0, 0.14, 0));
      MEL.notes.forEach((s, j) => { const u = (MEL.t * 0.32 + j / MEL.notes.length) % 1; s.position.set(src.x + Math.sin(u * 5 + j * 2.1) * 0.05 + (j - 2) * 0.012, src.y + u * 0.3, src.z + Math.cos(u * 4 + j) * 0.03); s.material.color.copy(melCol); s.material.opacity = MEL.a * Math.sin(u * Math.PI) * (0.65 + hi * 0.35) * (1 - grey * 0.4); s.scale.setScalar((0.05 + 0.025 * hi) * (0.8 + 0.4 * Math.sin(u * Math.PI))); });
    };

    // ── 左边纸面板：像一本好的英文读物。上面一块控制钉在面板顶上（往下翻原文时也一直在）：圆的朗读键（外圈是读到哪了）、
    //   语速小标签（点一下换 0.75× / 1× / 1.25×）、三颗显示开关（名字直接说管什么）；看句子结构时多一条“原句 —— 拆开”，拖到哪就拆开多少。
    //   下面是第 5 段原文（高亮和书上同步：正在读的像荧光笔划过，说到谁留下谁的颜色），句末金色 ✦。没导入课本也照样能用。
    const PCSS = `
.u7pc{position:fixed;bottom:18px;transform:translateX(-50%);z-index:40;width:max-content;min-width:420px;padding:14px 22px 10px;border-radius:18px;background:rgba(26,28,34,.52);backdrop-filter:blur(12px) saturate(1.1);-webkit-backdrop-filter:blur(12px) saturate(1.15);box-shadow:0 12px 34px rgba(0,0,0,.22);color:#f3efe6;transition:opacity .25s,transform .25s;user-select:none}
.u7pc.off{opacity:0;pointer-events:none;transform:translateX(-50%) translateY(12px)}
.u7pc .pc-txt{font:400 19px/1.6 "Iowan Old Style","Palatino Linotype",Georgia,serif;letter-spacing:.005em;text-align:left;max-height:30vh;overflow:auto}
.u7pc.min .pc-txt{display:none}
.u7pc .w{cursor:pointer;border-radius:5px;padding:0 1px;transition:color .2s,background .2s,opacity .2s}
.u7pc .w:hover{background:rgba(255,255,255,.1)}
.u7pc .w.unread{opacity:.5}
.u7pc .w.ch{color:#ffd88a}.u7pc .w.ba{color:#a9cbff}.u7pc .w.fo{color:#ffaaa0}
.u7pc .w.now{color:#fff;background:rgba(255,214,120,.22)}
.u7pc .w.tap,.u7pc .w.pk{background:rgba(255,255,255,.18);box-shadow:inset 0 -2px 0 rgba(255,255,255,.75)}
.u7pc .star{cursor:pointer;color:#ffd88a;margin-left:2px;font-size:16px}.u7pc .star.off{opacity:0;pointer-events:none}
.u7pc .pc-bar{display:flex;align-items:center;gap:12px;margin-top:8px}
.u7pc .pc-play{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:0;background:#f3efe6;color:#1d1f25;display:grid;place-items:center;cursor:pointer}
.u7pc .pc-play .ic svg{width:15px;height:15px;display:block}
.u7pc .pc-sents{flex:1 1 auto;display:flex;gap:4px;min-width:180px}
.u7pc .pc-sents .sg{cursor:pointer;display:flex;flex-direction:column;gap:3px;min-width:22px}
.u7pc .pc-sents .sg i{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.18);overflow:hidden}
.u7pc .pc-sents .sg b{display:block;height:100%;width:0;background:#ffd27a;transition:width .2s}
.u7pc .pc-sents .sg span{font:500 10.5px/1 system-ui,-apple-system,"PingFang SC",sans-serif;color:rgba(243,239,230,.55)}
.u7pc .pc-sents .sg.on span{color:#ffd27a}
.u7pc .pc-sents .sg:hover i{background:rgba(255,255,255,.32)}
.u7pc .pc-spd{flex:0 0 auto;display:flex;align-items:center;gap:7px}
.u7pc .pc-spd .rule{position:relative;width:96px;height:18px;cursor:pointer}
.u7pc .pc-spd .ln{position:absolute;left:0;right:0;top:9px;height:1px;background:rgba(255,255,255,.35)}
.u7pc .pc-spd .tk{position:absolute;top:6px;width:1px;height:6px;background:rgba(255,255,255,.28)}.u7pc .pc-spd .tk.big{top:4px;height:10px;background:rgba(255,255,255,.5)}
.u7pc .pc-spd .kn{position:absolute;top:3px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#f3efe6}
.u7pc .pc-spd .val{font:600 12px/1 system-ui,-apple-system,sans-serif;color:rgba(243,239,230,.8);min-width:34px}
.u7pc .pc-fold{flex:0 0 auto;width:26px;height:26px;border:0;background:transparent;color:rgba(243,239,230,.6);cursor:pointer;padding:3px}
.u7pc.min .pc-fold{transform:rotate(180deg)}
.u7pc .pc-fold svg{width:100%;height:100%}
.u7tb{position:fixed;left:18px;top:68px;z-index:44;width:276px;border-radius:18px;background:linear-gradient(180deg,rgba(253,251,246,.94),rgba(248,245,238,.92));backdrop-filter:blur(14px) saturate(1.1);-webkit-backdrop-filter:blur(14px) saturate(1.1);box-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 0 0 1px rgba(120,100,60,.08),0 14px 34px rgba(40,30,15,.14),0 2px 4px rgba(40,30,15,.06);font:13px/1.35 system-ui,-apple-system,"PingFang SC",sans-serif;color:#2c2a26;overflow:hidden}
.u7tb button{font:inherit;border:0;background:none;cursor:pointer;color:inherit;padding:0}
.u7tb .tb-hd{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 0 10px}
.u7tb .tb-back{display:inline-flex;align-items:center;gap:4px;padding:5px 8px 5px 4px;border-radius:8px;color:#7a6f5c;font-size:12.5px}
.u7tb .tb-back svg,.u7tb .tb-fold svg{width:14px;height:14px}
.u7tb .tb-back:hover,.u7tb .tb-fold:hover{background:rgba(120,100,60,.08);color:#2c2a26}
.u7tb .tb-fold{width:28px;height:28px;border-radius:8px;color:#9a8f7a;display:grid;place-items:center;transition:transform .25s}
.u7tb.min .tb-body{display:none}.u7tb.min .tb-fold{transform:rotate(180deg)}
.u7tb{overflow-y:auto;overscroll-behavior:contain}.u7tb.min.tight .tb-top{display:none}
.phone-scaled :is(.u7tb,.u7pc,.u7ex,.u7wcs){zoom:var(--ui-scale)}.phone-scaled .u7ex{max-height:calc(var(--phone-height) / var(--ui-scale) - 92px)}
.u7tb .tb-top{padding:2px 16px 12px;border-bottom:1px solid rgba(120,100,60,.1)}
.u7tb .tb-ttl{position:relative;padding:6px 0 12px}
.u7tb .tb-staff{position:absolute;left:0;right:0;top:4px;width:100%;height:22px;stroke:rgba(150,120,60,.13);stroke-width:1}
.u7tb .tb-ttl b{position:relative;display:block;font:italic 600 24px/1 "Iowan Old Style","Palatino Linotype",Georgia,serif;color:#1d1b17;letter-spacing:.01em}
.u7tb .tb-ttl span{position:relative;display:block;margin-top:6px;font:11.5px/1.2 Georgia,serif;color:#9a8f7a;letter-spacing:.03em}
.u7tb .tb-paras{display:flex;justify-content:space-between}
.u7tb .tb-paras button{position:relative;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;transition:transform .15s}
.u7tb .tb-paras button:hover{transform:translateY(-1px)}
.u7tb .tb-paras svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.u7tb .tb-paras .tr{fill:rgba(255,255,255,.7);stroke:rgba(120,100,60,.16);stroke-width:2}
.u7tb .tb-paras .pr{fill:none;stroke:#c8962e;stroke-width:2.6;stroke-linecap:round;transition:stroke-dashoffset .4s}
.u7tb .tb-paras span{position:relative;font:600 13px/1 Georgia,serif;color:#8f846f}
.u7tb .tb-paras button.read span{color:#5b4a26}
.u7tb .tb-paras button.on .tr{fill:#24221e;stroke:#24221e}
.u7tb .tb-paras button.on span{color:#fff}
.u7tb .tb-pnote{margin-top:9px;font:12.5px/1.35 Georgia,"Songti SC",serif;color:#6b6252;min-height:17px}
.u7tb .tb-body{padding:6px 16px 14px}
.u7tb .tb-sec{padding:8px 0 4px}
.u7tb .tb-l{font-size:11px;letter-spacing:.1em;color:#a89d88;margin-bottom:7px}
.u7tb .tb-tiles{display:grid;gap:6px}.u7tb .tb-tiles.three{grid-template-columns:repeat(3,1fr)}
.u7tb .tb-tile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 7px;border-radius:11px;background:rgba(120,100,60,.05);color:#a39985;transition:background .2s,color .2s,box-shadow .2s}
.u7tb .tb-tile svg{width:22px;height:22px}
.u7tb .tb-tile span{font-size:11.5px;line-height:1.1}
.u7tb .tb-tile:hover{background:rgba(120,100,60,.1);color:#5a5244}
.u7tb .tb-tile.on{background:#fff;color:#24221e;box-shadow:0 1px 3px rgba(40,30,15,.12),inset 0 -2px 0 #c8962e}
.u7tb .tb-tile .x{display:none}.u7tb .tb-tile:not(.on) .x{display:inline}.u7tb .tb-tile:not(.on) .w{display:none}
.u7tb .tb-tiles.sty .sw{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.u7tb .tb-xr{display:none}.u7tb .tb-xr.on{display:block}
.u7tb .tb-exb{display:none;width:100%;margin-top:10px;padding:10px 12px;border-radius:11px;background:linear-gradient(180deg,#fbf3e2,#f4e6c6);box-shadow:inset 0 0 0 1px rgba(190,150,70,.35);justify-content:space-between;align-items:center;color:#6b4f17}
.u7tb .tb-exb.show{display:flex}.u7tb .tb-exb.lit{box-shadow:inset 0 0 0 1.5px #c99a3a}
.u7tb .tb-exb b{font-weight:600}.u7tb .tb-exb span{font-size:12px;color:#9a7a3c}
.u7tb .xr{display:none;align-items:center;gap:8px;margin-top:12px}
.u7tb .xr.on{display:flex}
.u7tb .xr .lbl{flex:0 0 auto;font:13px/1 "Songti SC","STSong",serif;color:#6b5f48;margin-right:2px}
.u7tb .xr .end{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;padding:5px 2px;font:13px/1 "Songti SC","STSong",serif;color:#8a7d64;cursor:pointer;transition:color .2s}
.u7tb .xr .end svg{width:18px;height:11px;fill:currentColor}
.u7tb .xr .end.on{color:#2a2520}
.u7tb .xr .tr{position:relative;flex:1 1 auto;min-width:70px;height:26px;cursor:pointer;touch-action:none}
.u7tb .xr .tr::before{content:'';position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:rgba(120,100,60,.2)}
.u7tb .xr .fill{position:absolute;left:0;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:#c8902a;width:var(--d,0%)}
.u7tb .xr .kn{position:absolute;top:50%;left:var(--d,0%);width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fffaf0;border:1.5px solid #c8902a;box-shadow:0 2px 6px rgba(90,70,40,.25);transition:transform .15s}
.u7tb .xr .tr:hover .kn,.u7tb .xr .tr.dn .kn{transform:scale(1.15)}
.u7ex{position:fixed;left:306px;top:68px;z-index:45;width:360px;max-height:calc(100vh - 92px);overflow:auto;display:none;padding:14px 16px 18px;border-radius:16px;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 12px 36px rgba(20,24,32,.16),0 1px 3px rgba(20,24,32,.08);font:13px/1.45 system-ui,-apple-system,"PingFang SC",sans-serif;color:#23262d}
.u7ex.on{display:block;animation:u7exIn .22s ease-out}
@keyframes u7exIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
.u7ex .ex-hd{display:flex;justify-content:space-between;align-items:flex-start}
.u7ex .ex-ht b{display:block;font-size:16px;font-weight:650;letter-spacing:.02em}
.u7ex .ex-ht span{font-size:11.5px;color:#9097a2}
.u7ex .ex-x{width:28px;height:28px;border:0;border-radius:8px;background:none;color:#a0a6b0;cursor:pointer;padding:6px}
.u7ex .ex-x:hover{background:#f1f2f4;color:#30343c}
.u7ex .ex-bar{display:flex;align-items:center;gap:10px;margin:10px 0 2px}
.u7ex .ex-track{flex:1;height:6px;border-radius:3px;background:#eef0f3;overflow:hidden}
.u7ex .ex-track i{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#f0a63a,#e2622f);transition:width .35s cubic-bezier(.3,1.4,.5,1)}
.u7ex .ex-bar span{font:600 12px/1 system-ui;color:#6b717c;font-variant-numeric:tabular-nums}
.u7ex .ex-sec{margin-top:16px}
.u7ex .ex-q{display:flex;gap:9px;align-items:flex-start;margin-bottom:9px}
.u7ex .ex-q i{flex:0 0 auto;font:700 11.5px/1 system-ui;font-style:normal;color:#fff;background:#7c3a62;border-radius:7px;padding:5px 6px}
.u7ex .ex-q span{font-size:13.5px;font-weight:600;line-height:1.35}
.u7ex .ex-q em{display:block;font-style:normal;font-weight:400;font-size:11.5px;color:#9097a2}
.u7ex .ex-slots{display:grid;gap:5px}
.u7ex .ex-slot{display:flex;align-items:center;gap:9px;min-height:36px;padding:5px 10px 5px 6px;border-radius:10px;background:#f6f7f9;box-shadow:inset 0 0 0 1.5px #e6e8ec;cursor:pointer;transition:background .2s,box-shadow .2s,transform .2s}
.u7ex .ex-slot i{flex:0 0 24px;height:24px;border-radius:7px;display:grid;place-items:center;font:700 12px/1 system-ui;font-style:normal;color:#8a909a;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.u7ex .ex-first{font-size:12px;color:#a2a8b1}
.u7ex .ex-slot:hover{background:#f0f2f5}
.u7ex .ex-slot.over{background:#fff4e5;box-shadow:inset 0 0 0 2px #f0a63a;transform:scale(1.02)}
.u7ex .ex-slot.ok{background:#fff;box-shadow:inset 0 0 0 1.5px #f3c98b,0 1px 3px rgba(240,166,58,.18);cursor:default}
.u7ex .ex-slot.ok i{background:#f0a63a;color:#fff}
.u7ex .ex-slot.ok .ex-first{display:none}
.u7ex .ex-idea{font-size:12.8px;font-weight:600;color:#2b2e35;animation:u7pop .3s ease-out}
.u7ex .ex-slot.no{box-shadow:inset 0 0 0 2px #e05a4b;animation:u7no .45s}
@keyframes u7pop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.u7ex .ex-tags{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}
.u7ex .ex-tag{transform:rotate(var(--r));padding:7px 11px;border-radius:9px;background:#fff;box-shadow:0 2px 6px rgba(20,24,32,.12),0 0 0 1px #eceef1;font-size:12.5px;line-height:1.3;color:#2b2e35;cursor:grab;user-select:none;touch-action:none;transition:transform .15s,box-shadow .15s,opacity .2s}
.u7ex .ex-tag:hover{transform:rotate(0) translateY(-2px);box-shadow:0 6px 14px rgba(20,24,32,.16),0 0 0 1px #e2e5e9}
.u7ex .ex-tag.pick{transform:rotate(0) translateY(-2px);box-shadow:0 0 0 2px #f0a63a,0 6px 14px rgba(20,24,32,.16)}
.u7ex .ex-tag.lift{opacity:.25}.u7ex .ex-tag.gone{display:none}.u7ex .ex-tag.no{animation:u7no .45s}
.ex-tag.drag{position:fixed;z-index:60;transform:rotate(-2deg) scale(1.05);padding:7px 11px;border-radius:9px;background:#fff;box-shadow:0 14px 28px rgba(20,24,32,.22),0 0 0 2px #f0a63a;font:12.5px/1.3 system-ui,-apple-system,"PingFang SC",sans-serif;color:#2b2e35;pointer-events:none}
@keyframes u7no{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.u7ex .ex-tfs{display:grid;gap:7px}
.u7ex .ex-fix{grid-column:2/4;margin:2px 0 0;font-size:12.3px;line-height:1.4;color:#3d7a4a;animation:u7pop .3s ease-out}
.u7ex .ex-left{font-size:12.8px;color:#2b2e35;flex:0 1 46%}.u7ex .ex-slot.ok .ex-left{color:#7b818b}
.u7ex .ex-bank{margin:0 0 10px}.u7ex .ex-bank .ex-tag{cursor:pointer}
.u7ex .ex-cz{grid-template-columns:24px 1fr}.u7ex .ex-cz .ex-tip{grid-column:2/3}
.u7ex .ex-gap{display:inline-block;min-width:64px;margin:0 3px;padding:1px 8px;border:0;border-bottom:2px solid #c9ced6;border-radius:4px 4px 0 0;background:#eef0f3;font:600 12.8px/1.4 inherit;color:#c4561f;cursor:pointer;vertical-align:baseline}
.u7ex .ex-gap:hover{background:#fff4e5}.u7ex .ex-gap.ok{background:none;border-bottom-color:#f0a63a;cursor:default}.u7ex .ex-gap.no{background:#fde8e5;animation:u7no .45s}
.u7ex .ex-tf{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:9px;padding:9px 10px 9px 7px;border-radius:12px;background:#f6f7f9}
.u7ex .ex-num{width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font:700 12px/1 system-ui;font-style:normal;color:#8a909a;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.u7ex .ex-tf.ok{background:#fff;box-shadow:inset 0 0 0 1.5px #f3c98b}.u7ex .ex-tf.ok .ex-num{background:#f0a63a;color:#fff}
.u7ex .ex-s{margin:0;font-size:12.8px;line-height:1.4;color:#2b2e35}.u7ex .ex-tf.ok .ex-s{color:#7b818b}
.u7ex .ex-tog{position:relative;display:flex;padding:3px;border-radius:9px;background:#e9ebef}
.u7ex .ex-tog button{position:relative;z-index:1;border:0;background:none;padding:6px 9px;border-radius:7px;font:600 11.5px/1 system-ui;color:#6b717c;cursor:pointer;transition:color .2s,background .2s,transform .1s}
.u7ex .ex-tog button:hover{color:#23262d}.u7ex .ex-tog button:active{transform:scale(.94)}
.u7ex .ex-tog button.ok{background:#fff;color:#c4561f;box-shadow:0 1px 3px rgba(0,0,0,.14)}
.u7ex .ex-tog button.no{background:#fde8e5;color:#c0392b;animation:u7no .45s}
.u7ex .ex-tf.ok .ex-tog button:not(.ok){opacity:.35;pointer-events:none}
.u7ex .ex-tip{grid-column:2/4;justify-self:start;border:0;background:none;padding:0;font-size:11.5px;color:#d26a1e;cursor:pointer;text-decoration:underline;text-underline-offset:2px}.u7ex .ex-tip:empty{display:none}
.u7ex .ex-seal{margin:18px auto 2px;width:88px;height:88px;border-radius:50%;border:3px solid #c0392b;color:#c0392b;display:grid;place-items:center;font:700 22px/1 "Songti SC",serif;transform:rotate(-12deg) scale(1.6);opacity:0;transition:opacity .3s,transform .35s cubic-bezier(.2,1.6,.4,1)}
.u7ex .ex-seal.on{opacity:.9;transform:rotate(-12deg) scale(1)}
.u7pc .w.rel{box-shadow:inset 0 -2px 0 var(--sel);color:#fff}
.u7pc .w.tap,.u7pc .w.pk{background:var(--sel)!important;color:#fff!important;box-shadow:none!important}
.u7pc .pc-sents{cursor:pointer;touch-action:none}
body.u7-portrait #viewctl{flex-direction:row;align-items:center;bottom:var(--u7-card-top,120px);right:12px}body.u7-portrait #viewctl :is(.zoom-in,.zoom-out){display:none}          /* 手机竖屏：“?”“反馈”横着放在卡的上沿右侧 */
@media (max-width:451px){.u7pc .pc-bar{gap:8px}.u7pc .pc-sents{min-width:0;gap:3px}.u7pc .pc-sents .sg{min-width:0;flex:1 1 0}.u7pc .pc-sents .sg span{visibility:hidden;white-space:nowrap}.u7pc .pc-sents .sg.on span{visibility:visible}.u7pc .pc-spd .rule{display:none}.u7pc .pc-spd .val{cursor:pointer;padding:8px 4px;margin:-8px -4px}}          /* 窄屏（手机竖屏）：句子进度条平分、能缩，只标当前那一句的编号；语速尺收起来，点“1.0×”换一档。放在基础规则后面才盖得住 */
.u7wc .wc-link:has(.wc-prole){flex-wrap:wrap;text-align:left}.u7wc .wc-prole{flex-basis:100%;color:#9097a2;font-size:11px;line-height:1.35}
.u7pins{position:fixed;inset:0;pointer-events:none;z-index:40;display:none}.u7pins.on{display:block}
.u7pin{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;display:inline-flex;gap:5px;align-items:baseline;white-space:nowrap;padding:4px 9px 5px;border:0;border-radius:999px;background:rgba(255,255,255,.9);box-shadow:0 3px 10px rgba(20,24,32,.18);font:12px/1.2 system-ui,-apple-system,"PingFang SC",sans-serif;color:#2b2e35;cursor:pointer;transition:transform .15s,box-shadow .15s}
.u7pin b{font:600 12.5px/1.2 Georgia,serif}.u7pin span{font:italic 12px/1.2 Georgia,serif;color:#c4561f}
.u7pin:hover,.u7pin.sel{transform:translate(-50%,-106%);box-shadow:0 0 0 2px #f0a63a,0 6px 16px rgba(20,24,32,.22)}
.u7wc.v2{width:auto;padding:14px 16px 12px}
.u7wc.v2 .wc-hd{align-items:center;gap:6px}
.u7wc.v2 .wc-w{flex:0 1 auto;font:600 24px/1.2 "Iowan Old Style","Palatino Linotype",Georgia,serif}
.u7wc.v2 .wc-say{flex:0 0 auto;width:28px;height:28px;border:0;border-radius:50%;background:rgba(30,34,44,.06);color:#4a4f59;cursor:pointer;padding:5px;margin-right:auto}
.u7wc.v2 .wc-say:hover{background:var(--pc);color:#fff}
.u7wc.v2 .wc-say svg{width:100%;height:100%;display:block}
.u7wc.v2 .wc-chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 8px}
.u7wc.v2 .wc-c1{padding:3px 9px;border-radius:999px;background:var(--pc);color:#fff;font-size:12px;font-weight:600}
.u7wc.v2 .wc-c2{padding:3px 9px;border-radius:999px;background:rgba(30,34,44,.07);color:#3a3f48;font-size:12px}
.u7wc.v2 .wc-zh{font-size:17px;font-weight:600;color:#1e2128;margin:0}
.u7wc.v2 .wc-ex{margin:5px 0 0;font-size:12.5px;line-height:1.5;color:#6b717b}
.u7wc.v2 .wc-sec{margin-top:10px;padding-top:8px;border-top:1px solid rgba(30,34,44,.07)}
.u7wc.v2 .wc-sl{font-size:11px;letter-spacing:.08em;color:#9aa0a9;margin-bottom:4px}
.u7wc.v2 .wc-row{display:flex;align-items:baseline;gap:8px;width:100%;border:0;background:none;padding:5px 6px;margin:0 -6px;border-radius:8px;cursor:pointer;text-align:left;font:13px/1.35 system-ui,-apple-system,"PingFang SC",sans-serif;color:#2a2d34}
.u7wc.v2 .wc-row:hover{background:rgba(30,34,44,.05)}
.u7wc.v2 .wc-row i{flex:0 0 6px;height:6px;border-radius:50%;background:var(--pc);align-self:center}
.u7wc.v2 .wc-row .wc-rel{flex:0 0 auto;min-width:44px;color:#8a909a;font-size:12px}
.u7wc.v2 .wc-row b{font:500 14px/1.3 Georgia,serif;color:#1e2128}
.u7wc.v2 .wc-row.ph{flex-direction:column;gap:2px}.u7wc.v2 .wc-pr{color:#6b717b;font-size:12.5px}
.u7wc.v2 .wc-act2{display:flex;gap:8px;margin-top:12px}
.u7wc.v2 .wc-b1{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:9px;padding:8px 0;background:#24262c;color:#fff;font:600 12.5px/1 system-ui,-apple-system,"PingFang SC",sans-serif;cursor:pointer}
.u7wc.v2 .wc-b1 svg{width:11px;height:11px}
.u7wc.v2 .wc-en{margin:0 0 5px;font:14.5px/1.45 "Iowan Old Style",Georgia,serif;color:#23262d}
.u7wc.v2 .wc-zh2{margin:0;font-size:13px;line-height:1.6;color:#4a4f59}
.u7wc.v2 .wc-lks{display:flex;flex-wrap:wrap;gap:6px}
.u7wc.v2 .wc-lk{display:inline-flex;align-items:baseline;gap:6px;border:1px solid rgba(30,34,44,.12);background:rgba(255,255,255,.55);white-space:nowrap;max-width:100%;border-radius:8px;padding:4px 9px;cursor:pointer;font:12px/1.3 system-ui,-apple-system,"PingFang SC",sans-serif;color:#8a909a}
.u7wc.v2 .wc-lk b{font:600 13.5px/1.3 Georgia,serif;color:#1e2128}
.u7wc.v2 .wc-lk:hover{border-color:var(--pc)}
.u7wc.v2 .wc-strip{display:flex;flex-wrap:wrap;align-items:flex-start;gap:4px 6px;margin:2px 0 2px}
.u7wc.v2 .wc-tk{display:inline-flex;flex-direction:column;align-items:center;border:0;background:none;padding:0;font:inherit}
.u7wc.v2 .wc-tk>b{font:500 14px/1.35 "Iowan Old Style",Georgia,serif;color:#1e2128;white-space:nowrap}
.u7wc.v2 .wc-tk>i{font:normal 11px/1.2 system-ui,-apple-system,"PingFang SC",sans-serif;margin-top:3px;white-space:nowrap;min-height:13px}
.u7wc.v2 .wc-tk.me>b{background:var(--pc);color:#fff;border-radius:6px;padding:0 6px}
.u7wc.v2 .wc-tk.rel{cursor:pointer}
.u7wc.v2 .wc-tk.rel>b{border-bottom:2px solid var(--c);padding:0 1px}
.u7wc.v2 .wc-tk.rel>i{color:var(--c);font-weight:600}
.u7wc.v2 .wc-tk.rel:hover>b{background:color-mix(in srgb,var(--c) 12%,transparent)}
.u7wc.v2 .wc-tk.dim>b{color:#a9aeb5;font-size:12.5px}
.u7wc.v2 .wc-gap{color:#a9aeb5;font:13px/1.6 Georgia,serif}
.u7wc.v2 .wc-strip-wrap .wc-lks{margin-top:6px}
.u7wc.v2 .wc-mean{margin:2px 0 0;font-size:17px;line-height:1.5;font-weight:600;color:#1e2128}
.u7wc.v2 .wc-tk.me>i{color:var(--pc);font-weight:600}
.u7wc.v2 .wc-ipa2{font:13px/1.2 "Lucida Sans Unicode","Arial Unicode MS",system-ui,sans-serif;color:#7a808a;align-self:center;margin-right:2px;white-space:nowrap}
.u7wc.v2 .wc-kv{display:flex;gap:8px;align-items:baseline;margin-top:6px;font-size:13px;line-height:1.45;color:#2a2d34}
.u7wc.v2 .wc-k{flex:0 0 auto;font-size:11px;color:#9aa0a9;padding:1px 6px;border-radius:5px;background:rgba(30,34,44,.06)}
.u7wc.v2 .wc-v{flex:1}
.u7wc.v2 .wc-b2{flex:0 0 auto;border:0;border-radius:9px;padding:8px 14px;background:rgba(30,34,44,.07);color:#30343d;font:600 12.5px/1 system-ui,-apple-system,"PingFang SC",sans-serif;cursor:pointer}
.u7wcs{position:fixed;right:20px;top:72px;z-index:45;display:flex;flex-direction:column;gap:10px;width:272px;pointer-events:none}
.u7wc{pointer-events:auto;padding:12px 14px 10px;border-radius:12px;background:rgba(255,255,255,.9);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(20,24,32,.12);color:#2a2d34;font:13.5px/1.5 system-ui,-apple-system,"PingFang SC",sans-serif;animation:u7wcIn .16s ease-out}
.u7wc.pinned{background:rgba(255,255,255,.78)}
@keyframes u7wcIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.u7wc .wc-hd{display:flex;align-items:flex-start;gap:8px}
.u7wc .wc-w{flex:1 1 auto;font:600 19px/1.3 "Iowan Old Style","Palatino Linotype",Georgia,serif;color:#1e2128}
.u7wc .wc-tools{display:flex;gap:2px;margin:-2px -4px 0 0}
.u7wc .wc-tools button{width:24px;height:24px;border:0;background:transparent;border-radius:6px;color:#a3a8b1;cursor:pointer;padding:5px}
.u7wc .wc-tools button:hover{background:rgba(30,34,44,.06);color:#4a4f59}
.u7wc .wc-tools svg{width:100%;height:100%;display:block}
.u7wc.pinned .wc-pin{color:var(--pc)}
.u7wc .wc-tags{display:flex;align-items:center;gap:6px;margin:3px 0 6px;color:#7d838d;font-size:12px;flex-wrap:wrap}
.u7wc .wc-dot{width:7px;height:7px;border-radius:50%;background:var(--pc);display:inline-block}
.u7wc .wc-pos{color:var(--pc);font-weight:600}
.u7wc .wc-role::before,.u7wc .wc-ipa::before{content:"·";margin-right:6px;color:#c3c7cd}
.u7wc .wc-zh{margin:0;font-size:15px;color:#24272e}
.u7wc .wc-scene{margin:4px 0 0;font-size:12.5px;color:#868c96}
.u7wc .wc-links{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:7px}
.u7wc .wc-link{border:0;background:none;padding:0;cursor:pointer;font-size:12.5px;display:inline-flex;gap:5px;align-items:baseline;color:#8a9099}
.u7wc .wc-link b{font:500 13px/1.3 Georgia,serif;color:#2a2d34;border-bottom:1px solid rgba(42,45,52,.18)}
.u7wc .wc-link:hover b{border-bottom-color:var(--pc)}
.u7wc .wc-act{display:flex;gap:14px;margin-top:8px;padding-top:7px;border-top:1px solid rgba(30,34,44,.06)}
.u7wc .wc-act button{border:0;background:none;padding:0;cursor:pointer;font-size:12.5px;color:#6b717b}
.u7wc .wc-act button:hover{color:#1e2128}
.u7r .u7seg.sty{display:flex;align-items:center;gap:4px;margin-top:8px;flex-wrap:wrap}
.u7r .u7seg.sty .lbl{font-size:12px;color:#8a7f70;margin-right:6px}
.u7r .u7seg.sty button{border:0;background:none;padding:3px 8px;border-radius:6px;font-size:12.5px;color:#6b6257;cursor:pointer}
.u7r .u7seg.sty button.on{background:#2c2a28;color:#f5efe4}
.u7r .tg .mk-snd{font:600 13px/1 Georgia,serif;color:#2a2d35}
.u7r .tg .mk-pcard{font:600 14px/1 Georgia,serif;color:#2a2d35}.u7r .tg .mk-wcard{font:600 12px/1 system-ui,sans-serif;color:#d6463e}

.u7r{margin-top:4px;font-family:Georgia,"Times New Roman",serif;color:#2a2520}
.u7r .ctl{position:sticky;top:-10px;z-index:3;background:#f8f2e3;margin:0 -4px;padding:8px 4px 12px;box-shadow:0 12px 12px -14px rgba(90,70,40,.45)}
.u7r .bar{display:flex;align-items:center;gap:14px}
.u7r .play{position:relative;flex:0 0 auto;width:50px;height:50px;border-radius:50%;border:0;background:#2b2622;color:#fbf6ec;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 14px rgba(43,38,34,.28);transition:transform .15s}
.u7r .play:hover{transform:scale(1.05)}
.u7r .play:active{transform:scale(.97)}
.u7r .play svg{width:18px;height:18px;display:block}
.u7r .play .ring{position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(#c8902a var(--p,0%),rgba(120,100,60,.16) 0);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));pointer-events:none}
.u7r .meta{flex:1 1 auto;min-width:0}
.u7r .meta b{display:block;font:600 16px/1.25 Georgia,"Times New Roman",serif;letter-spacing:.01em}
.u7r .meta span{display:block;margin-top:3px;font:12.5px/1.3 var(--song);color:#8a7d64}
.u7r .rate{flex:0 0 auto;border:1px solid rgba(120,100,60,.28);background:#fffaf0;border-radius:999px;padding:6px 12px;font:600 13px/1 Georgia,serif;color:#5a4e3c;cursor:pointer;transition:background .2s,box-shadow .2s}
.u7r .rate:hover{background:#fff;box-shadow:0 2px 8px rgba(90,70,40,.14)}
.u7r .tgs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.u7r .tg{display:inline-flex;align-items:center;gap:7px;padding:7px 12px 7px 10px;border-radius:999px;border:1px solid rgba(120,100,60,.24);background:transparent;font:13px/1 var(--song);color:#8a7d64;cursor:pointer;transition:background .2s,box-shadow .2s,color .2s,border-color .2s}
.u7r .tg.on{background:#fffaf0;border-color:rgba(120,100,60,.12);color:#2a2520;box-shadow:0 2px 8px rgba(90,70,40,.13)}
.u7r .tg i{display:inline-block;flex:0 0 auto;font-style:normal;opacity:.35;transition:opacity .2s}
.u7r .tg.on i{opacity:1}
.u7r .tg .mk-light{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff4d0,#e3a63a 60%,#c76b3a);box-shadow:0 0 6px rgba(227,166,58,.8)}
.u7r .tg .mk-words{font:italic 600 13px/1 Georgia,serif;color:#3d6fd0}
.u7r .tg .mk-terms{font:11px/1 var(--song);color:#fffaf0;background:#6b5f48;border-radius:3px;padding:2px 3px}
.u7r .xr{display:none;align-items:center;gap:8px;margin-top:12px}
.u7r .xr.on{display:flex}
.u7r .xr .lbl{flex:0 0 auto;font:13px/1 var(--song);color:#6b5f48;margin-right:2px}
.u7r .xr .end{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;border:0;background:transparent;padding:5px 2px;font:13px/1 var(--song);color:#8a7d64;cursor:pointer;transition:color .2s}
.u7r .xr .end svg{width:18px;height:11px;fill:currentColor}
.u7r .xr .end.on{color:#2a2520}
.u7r .xr .tr{position:relative;flex:1 1 auto;min-width:70px;height:26px;cursor:pointer;touch-action:none}
.u7r .xr .tr::before{content:'';position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:rgba(120,100,60,.2)}
.u7r .xr .fill{position:absolute;left:0;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:#c8902a;width:var(--d,0%)}
.u7r .xr .kn{position:absolute;top:50%;left:var(--d,0%);width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fffaf0;border:1.5px solid #c8902a;box-shadow:0 2px 6px rgba(90,70,40,.25);transition:transform .15s}
.u7r .xr .tr:hover .kn,.u7r .xr .tr.dn .kn{transform:scale(1.15)}
.u7r .cmp{display:none;align-items:center;gap:6px;margin-top:9px;font:12px/1 var(--song);color:#9a8c70}
.u7r .cmp.on{display:flex}
.u7r .cmp button{border:1px solid rgba(120,100,60,.25);background:transparent;border-radius:999px;padding:5px 11px;font:12px/1 var(--song);color:#8a7d64;cursor:pointer}
.u7r .cmp button.on{background:#2b2622;border-color:#2b2622;color:#fbf6ec}
.u7r .bar .modes{margin-left:auto;align-self:flex-start;margin-top:4px;display:flex;gap:13px;flex:0 0 auto;white-space:nowrap}.u7r .modes button{white-space:nowrap;border:0;background:none;padding:3px 0 6px;font:13.5px/1 var(--song);color:#a2957a;cursor:pointer;border-bottom:2px solid transparent;transition:color .2s,border-color .2s}.u7r .modes button:hover{color:#5a4e3c}.u7r .modes button.on{color:#2b2622;border-bottom-color:#2b2622}.u7r .tl{display:flex;gap:4px;margin:16px 1px 0}.u7r .tl .sg{position:relative;flex:1 1 0;height:26px;cursor:pointer}.u7r .tl .sg i{position:absolute;left:0;right:0;top:3px;height:6px;border-radius:3px;background:rgba(120,100,60,.15);overflow:hidden;transition:background .2s}.u7r .tl .sg i b{display:block;height:100%;width:0;background:#c99a3e;transition:width .25s linear}.u7r .tl .sg:hover i{background:rgba(120,100,60,.26)}.u7r .tl .sg.on i{background:rgba(43,38,34,.2)}.u7r .tl .sg span{position:absolute;left:0;right:0;top:14px;text-align:center;font:600 11px/1 Georgia,serif;color:#ab9f86}.u7r .tl .sg.on span{color:#2b2622}.u7r .spd{display:flex;align-items:center;gap:11px;margin-top:6px}.u7r .spd .lbl{font:13px/1 var(--song);color:#6b5f48}.u7r .spd .rule{position:relative;flex:1;height:26px;cursor:ew-resize;touch-action:none;outline:none}.u7r .spd .rule .ln{position:absolute;left:0;right:0;top:15px;height:1px;background:rgba(90,78,60,.32)}.u7r .spd .rule .tk{position:absolute;top:11px;width:1px;height:4px;background:rgba(90,78,60,.3)}.u7r .spd .rule .tk.big{top:8px;height:7px;background:rgba(90,78,60,.55)}.u7r .spd .rule .kn{position:absolute;top:9px;width:13px;height:13px;margin-left:-6.5px;border-radius:50%;background:#2b2622;box-shadow:0 1px 4px rgba(0,0,0,.28);transition:left .08s}.u7r .spd .rule:focus-visible .kn{box-shadow:0 0 0 3px rgba(201,154,62,.45)}.u7r .spd .val{min-width:42px;text-align:right;font:600 13.5px/1 Georgia,serif;color:#2b2622;font-variant-numeric:tabular-nums}.u7r .pstrip{display:flex;align-items:center;gap:5px;margin-top:11px}
.u7r .pstrip .lbl{font:13px/1 var(--song);color:#6b5f48;margin-right:3px}
.u7r .pstrip button{width:27px;height:27px;border-radius:50%;border:1px solid rgba(120,100,60,.24);background:transparent;font:600 12.5px/1 Georgia,serif;color:#8a7d64;cursor:pointer;transition:background .2s,color .2s}
.u7r .pstrip button:hover{background:#fffaf0}
.u7r .pstrip button.on{background:#2b2622;border-color:#2b2622;color:#fbf6ec}
.u7r .txt{font:18px/2 Georgia,"Times New Roman",serif;margin:12px 0 6px;padding:10px 2px 10px;border-bottom:1px solid rgba(120,100,60,.22);hyphens:none}
.u7r .w{cursor:pointer;padding:0 .5px;border-radius:2px;transition:background .3s,color .3s,box-shadow .2s;background-repeat:no-repeat}
.u7r .w.unread{cursor:default;color:#5c544b}
.u7r .w.fo{background-image:linear-gradient(transparent 60%,rgba(224,90,78,.3) 60%,rgba(224,90,78,.3) 94%,transparent 94%)}
.u7r .w.ba{background-image:linear-gradient(transparent 60%,rgba(77,127,216,.3) 60%,rgba(77,127,216,.3) 94%,transparent 94%)}
.u7r .w.ch{background-image:linear-gradient(transparent 60%,rgba(224,162,28,.34) 60%,rgba(224,162,28,.34) 94%,transparent 94%)}
.u7r .w.sel.fo{background-image:linear-gradient(transparent 22%,rgba(224,90,78,.36) 22%,rgba(224,90,78,.36) 94%,transparent 94%)}
.u7r .w.sel.ba{background-image:linear-gradient(transparent 22%,rgba(77,127,216,.36) 22%,rgba(77,127,216,.36) 94%,transparent 94%)}
.u7r .w.sel.ch{background-image:linear-gradient(transparent 22%,rgba(224,162,28,.4) 22%,rgba(224,162,28,.4) 94%,transparent 94%)}
.u7r .w.now{background-image:linear-gradient(transparent 18%,rgba(255,196,48,.62) 18%,rgba(255,196,48,.62) 94%,transparent 94%)}
.u7r .w.tap{box-shadow:inset 0 -2px 0 #b23a2e}
.u7r .w.un{text-decoration:underline;text-decoration-color:rgba(70,86,122,.8);text-decoration-thickness:1.5px;text-underline-offset:5px}
.u7r .w.bx{text-decoration:underline dashed;text-decoration-color:rgba(70,86,122,.8);text-decoration-thickness:1.5px;text-underline-offset:5px}
.u7r .star{display:inline-block;margin:0 5px 0 3px;color:#c8902a;cursor:pointer;font-size:14px;line-height:1;vertical-align:1px;transition:opacity .3s,transform .2s,text-shadow .2s}
.u7r .star:hover{transform:scale(1.3);text-shadow:0 0 8px rgba(200,144,42,.6)}
.u7r .star.off{opacity:.18;pointer-events:none}
.u7r .star.lit{text-shadow:0 0 10px rgba(200,144,42,.75)}
.u7r .hint{min-height:18px;margin:2px 0 0;font:italic 13px/1.4 Georgia,var(--song);color:#8a7d64}
`;
    const PNL = { el: null, words: new Map(), stars: [], play: null, ring: null, icon: null, sub: null, rateBtn: null, hint: null, tog: {}, xr: null, swB: [], cmp: null, cmpB: [], style: null, paraB: [], txt: null, metaB: null, styB: [], flowB: [], tl: [], spd: null };
    let TOTAL = WORDS.words[WORDS.words.length - 1].e;
    const MARKS5 = [{ un: [8, 9, 10, 11, 12, 13, 14, 15, 'a16'], bx: [17, 18, 19] }, { un: [], bx: [24, 26] }, { un: [33, 34, 35, 36, 37, 38, 40, 41, 42, 43, 44, 45, 46, 47, 48], bx: [39] }];
    let MARKS = MARKS5;
    const ICON = { play: '<svg viewBox="0 0 20 20"><path d="M6 3.5v13l10.5-6.5z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 20 20"><rect x="4.5" y="3.5" width="4" height="13" rx="1" fill="currentColor"/><rect x="11.5" y="3.5" width="4" height="13" rx="1" fill="currentColor"/></svg>', back: '<svg viewBox="0 0 20 20"><path d="M10 4a6 6 0 1 1-5.6 3.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M3.2 3.6l1.3 4.6 4.5-1.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', fold: '<svg viewBox="0 0 20 20"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
    const SWI = { line: '<svg viewBox="0 0 20 12"><rect x="1" y="5" width="18" height="2.2" rx="1.1"/></svg>', layers: '<svg viewBox="0 0 20 12"><rect x="1" y="0.8" width="11" height="2.2" rx="1.1"/><rect x="5" y="4.9" width="12" height="2.2" rx="1.1" opacity=".72"/><rect x="8" y="9" width="11" height="2.2" rx="1.1" opacity=".45"/></svg>' };
    const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const PC = { el: null, txt: null, words: new Map(), stars: [], segs: [], play: null, icon: null, spd: null, min: false };
    const WC = { live: null, pinned: null, box: null };
    const wcBox = () => { if (!WC.box) { WC.box = mk('div', 'u7wcs'); document.body.appendChild(WC.box); } return WC.box; };
    const mkRuler = (onSet) => {          // 语速刻度尺（面板和段落卡共用）
      const rule = mk('div', 'rule'), kn = mk('i', 'kn'); rule.append(mk('i', 'ln')); for (let v = 50; v <= 150; v += 5) { const tk = mk('i', v % 25 ? 'tk' : 'tk big'); tk.style.left = `${v - 50}%`; rule.append(tk); } rule.append(kn); rule.tabIndex = 0; rule.title = '拖动或点刻度调语速；双击回到 1×；也可以用左右方向键';
      const at = (e) => { const r = rule.getBoundingClientRect(); return 0.5 + clamp01((e.clientX - r.left) / Math.max(1, r.width)); };
      rule.onpointerdown = (e) => { e.stopPropagation(); rule.setPointerCapture(e.pointerId); onSet(at(e)); rule.onpointermove = (ev) => onSet(at(ev)); }; rule.onpointerup = (e) => { rule.onpointermove = null; rule.releasePointerCapture?.(e.pointerId); }; rule.ondblclick = () => onSet(1); rule.onkeydown = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); onSet(S.rate + (e.key === 'ArrowRight' ? 0.05 : -0.05)); } };
      return { rule, kn };
    };
    const uiK = () => (document.documentElement.classList.contains('phone-scaled') ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui-scale')) || 1 : 1);          // 手机横屏：纸卡按这个比例缩小（站上统一的做法），脚本算的位置要除以它
    const tbFit = (k = uiK()) => {          // 左边面板装不下（矮屏幕、手机横屏）：只到段落卡上沿为止，多的在面板里滚动；收起时只留最上面一行
      if (!TB.el) return; const r = PC.el && PC.el.getClientRects().length && !PC.el.classList.contains('off') && !PC.shift ? PC.el.getBoundingClientRect() : null, bottom = r && r.height ? r.top / k - 10 : innerHeight / k - 12;          // 段落卡是 position:fixed，不能用 offsetParent；卡挪到面板旁边时面板不用停在卡上面
      const room = Math.max(120, Math.round(bottom - 68)); TB.el.style.maxHeight = `${room}px`; TB.el.classList.toggle('tight', room < 420);          // 68：面板的 top
    };
    const pcPlace = () => {          // 段落卡放在书下方：面板右边那块画面的正中
      if (!PC.el) return; const k = uiK(), pr = PNL.el?.closest('aside,section,div[class*=panel]')?.getBoundingClientRect?.() || PNL.el?.getBoundingClientRect(); const L = pr && pr.right < innerWidth * 0.6 ? pr.right : 0, W = innerWidth - L;
      const def = { left: `${Math.round((L + W / 2) / k)}px`, maxWidth: `${Math.round(Math.min(860, W / k - 64))}px`, minWidth: innerWidth / k < 452 ? `${Math.round(innerWidth / k - 16)}px` : '' };          // 原来的放法：书下方居中；屏幕比卡的最小宽度（420）还窄时（手机竖屏），卡不超出屏幕两边
      let pos = def;
      // 窄一点的屏幕：居中放时段落卡的左边会钻到左边面板底下（面板本来有多长按内容算，不按它眼下被压短的高度算）。这时段落卡挪到面板右边那块里居中，宽度不超出那块；宽屏碰不到面板，位置一点不变
      const t = TB.el && TB.el.getClientRects().length && !TB.el.classList.contains('off') ? TB.el.getBoundingClientRect() : null;          // 面板是 position:fixed，不能用 offsetParent 判断有没有显示
      if (!(t && t.width && S.L.pcard)) PC.shift = false;
      else {
        // 右边要让开的那一列按钮（缩放、复位、反馈……）：量它们实际最靠左的边，不写死
        let right = innerWidth - 12; for (const b of document.querySelectorAll('#viewctl button, #viewctl a')) { if (!b.getClientRects().length) continue; const r = b.getBoundingClientRect(); if (r.width && r.left > innerWidth * 0.6) right = Math.min(right, r.left - 12); }
        // 挪不挪按这一课所有段落里最“占地方”的那一段定：同一课、同一个窗口大小，段落卡从头到尾一个位置，换段不左右跳；窗口大小或面板收放变了才重算
        const key = [innerWidth, innerHeight, k, TB.el.classList.contains('min'), Math.round(right)].join(' ');
        if (PC.shiftKey !== key) {
          PC.shiftKey = key; PC.shift = false; const tBottom = t.top + TB.el.scrollHeight * k;
          const texts = [...(PKEYS.includes('p5') ? [P5.W.words] : []), ...Object.values(PARA_DATA).map((d) => d.words)].map((ws) => ws.map((w) => w.w).join(' '));
          const room = (right - t.right - 12) / k;          /* 面板右边剩下多宽：放不下一张正常宽度的卡（手机竖屏）就不挪，照原来整宽放在下面、面板自己缩短让开 */
          if (room < 420 && !TB.autoMin && t.right > innerWidth * 0.5) { TB.autoMin = true; TB.el.classList.add('min'); }          /* 手机竖屏：面板旁边放不下卡、面板又占了大半个屏幕，打开时先收起来，用户自己点开；电脑、平板、手机横屏不变 */
          if (room >= 420) {
            const cl = PC.el.cloneNode(true); Object.assign(cl.style, def, { visibility: 'hidden', pointerEvents: 'none' }); cl.classList.remove('off', 'min'); document.body.appendChild(cl); const tx = cl.querySelector('.pc-txt');          // 在一张看不见的副本上按原来的放法量，不动真的那张
            for (const txt of texts) { if (tx) tx.textContent = txt; const r = cl.getBoundingClientRect(); if (r.left < t.right + 12 && tBottom > r.top - 10) { PC.shift = true; break; } }
            cl.remove();
          }
        }
        if (PC.shift) { const L2 = t.right + 12, W2 = right - L2; pos = { left: `${Math.round((L2 + W2 / 2) / k)}px`, maxWidth: `${Math.round(W2 / k)}px`, minWidth: `${Math.round(Math.min(420, W2 / k))}px` }; }
      }
      // 手机竖屏（面板在上、卡在下，面板旁边放不下卡）：画面中心放在面板底边和卡顶边之间那块空当的正中；右边的“?”“反馈”横着放到空当下边、卡的上沿右侧，不压画面。电脑、平板、手机横屏不动
      const portrait = innerHeight > innerWidth && t && t.width && S.L.pcard && !PC.shift && (innerWidth - t.right - 12) / k < 420;
      document.body.classList.toggle('u7-portrait', !!portrait);
      if (portrait) { const pr2 = PC.el.getBoundingClientRect(), top = t.top + (TB.el.classList.contains('min') ? t.height : Math.min(t.height, TB.el.scrollHeight * k)), mid = (top + pr2.top - 46) / 2, st = globalThis.__lb?.stage;          /* 卡上沿留出一条放按钮的空带 */ document.documentElement.style.setProperty('--u7-card-top', `${Math.round(innerHeight - pr2.top + 8)}px`); if (st && !globalThis.__lb?.live?.active?.closing) st.cameraOffsetY = innerHeight / 2 - mid; PC.portrait = true; }          /* 活页正在收场时不再写：LiveLayer.close() 已经把画面中心归零 */
      else if (PC.portrait) { PC.portrait = false; document.documentElement.style.removeProperty('--u7-card-top'); }
      // 算好了一次写完，和现在一样就不动（中途写一次居中的宽度，卡里的文字会瞬间装得下、滚动位置被清零）
      for (const [kk, v] of Object.entries(pos)) if (PC.el.style[kk] !== v) PC.el.style[kk] = v;
      tbFit(k);
    };
    const buildCard = () => {          // 段落卡：深色半透明，只放这一段的英文、分句进度、播放和语速
      const el = (PC.el = mk('div', 'u7pc')), txt = (PC.txt = mk('div', 'pc-txt')), bar = mk('div', 'pc-bar');
      PC.play = mk('button', 'pc-play'); PC.play.title = '播放 / 暂停（空格）'; PC.icon = mk('span', 'ic'); PC.play.append(PC.icon); PC.play.onclick = (e) => { e.stopPropagation(); toggle(); };
      PC.sents = mk('div', 'pc-sents');
      const sp = mk('div', 'pc-spd'), val = mk('span', 'val'), rl = mkRuler((v) => { S.rate = Math.round(clamp01(v - 0.5) * 20) / 20 + 0.5; audio.playbackRate = S.rate; panelSync(); }); sp.append(rl.rule, val); PC.spd = { kn: rl.kn, val }; val.onclick = (e) => { if (!matchMedia('(max-width:451px)').matches) return; e.stopPropagation(); const steps = [0.75, 1, 1.25], i = steps.findIndex((v) => v > S.rate + 0.01); S.rate = steps[i < 0 ? 0 : i]; audio.playbackRate = S.rate; panelSync(); };          // 窄屏收起语速尺，点“1.0×”换一档
      const fold = mk('button', 'pc-fold'); fold.title = '收起 / 展开文字'; fold.innerHTML = ICON.fold; fold.onclick = (e) => { e.stopPropagation(); PC.min = !PC.min; panelSync(); };
      bar.append(PC.play, PC.sents, sp, fold); el.append(txt, bar); el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      document.body.appendChild(el); addEventListener('resize', pcPlace); pcPlace();
    };
    const buildCardText = () => {
      if (!PC.txt) return; PC.txt.textContent = ''; PC.words.clear(); PC.stars = []; PC.sents.textContent = ''; PC.segs = [];
      const ws = WORDS.words, ends = SENT.map((x) => x[1]);
      const addWord = (p, text) => { const sp = mk('span', 'w', text); sp.onclick = (e) => { e.stopPropagation(); if (EXP.on) expClose(true); wordClick(p, sp.getBoundingClientRect()); }; PC.txt.append(sp); PC.words.set(p, sp); };
      for (let i = 0; i < ws.length; i++) {
        if (IS5(CUR) && i === 16) { addWord('a16', 'time'); PC.txt.append('—'); addWord('b16', 'it'); } else addWord(i, ws[i].w ?? ws[i].t);
        const si = ends.indexOf(i);
        if (si >= 0 && ANAT5[si]) { const st = mk('span', 'star', '✦'); st.title = '看这一句怎么搭起来'; st.onclick = (e) => { e.stopPropagation(); if (EXP.on && EXP.si === si) expClose(); else expOpen(si); }; PC.txt.append(st); PC.stars.push({ el: st, last: i, si }); }
        if (i < ws.length - 1) PC.txt.append(' ');
      }
      PC.sents.onpointerdown = (e) => {          // 进度条可以拖：拖到哪，画面到哪（松开停在那里）；只点一下：从那一句读
        e.stopPropagation(); const x0 = e.clientX; let moved = false, lastT = 0; PC.sents.setPointerCapture(e.pointerId);
        const tAt = (x) => { for (const g of PC.segs) { const r = g.sg.getBoundingClientRect(); if (x <= r.right + 2) { const a = startOf(g.a), b = endOf(g.b); return a + (b - a) * clamp01((x - r.left) / Math.max(1, r.width)); } } return TOTAL - 0.05; };
        PC.sents.onpointermove = (ev) => { if (!moved && Math.abs(ev.clientX - x0) < 4) return; moved = true; const n = performance.now(); if (n - lastT > 90) { lastT = n; seekTo(tAt(ev.clientX), 'stop'); } };
        PC.sents.onpointerup = (ev) => { PC.sents.onpointermove = null; PC.sents.releasePointerCapture?.(ev.pointerId); if (moved) seekTo(tAt(ev.clientX), 'stop'); else { const g = PC.segs.find((q) => { const r = q.sg.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right + 2; }); if (g) seekTo(Math.max(0, startOf(g.a) - 0.05), 'play'); } };
      };
      SENT.forEach(([a, b], i) => { const sg = mk('div', 'sg'), tr = mk('i'), fl = mk('b'); tr.append(fl); sg.append(tr, mk('span', '', String(i + 1))); sg.title = `第 ${i + 1} 句：从这里读`; sg.style.flexGrow = Math.max(0.5, endOf(b) - startOf(a)).toFixed(2); PC.sents.append(sg); PC.segs.push({ sg, fl, a, b }); });
    };
    const wcClose = (pinned) => { const c = pinned ? WC.pinned : WC.live; if (c) { c.el.remove(); if (pinned) WC.pinned = null; else WC.live = null; } };
    const wcWord = (p, key, span) => {          // 词卡：词、词性和作用、意思、一句讲清它在这句里干什么、关系、所在短语
      const W = wordOf(p); if (!W) return; wcClose(false);
      const posKey = W.pos === 'aux' ? 'verb' : W.pos, [pzh, pcol] = POS[posKey] || POS.phr, posZh = { aux: '助动词', part: '不定式符号', interj: '感叹词' }[W.pos] || pzh;
      const C0 = (CARDS[CUR] || {})[key] || {}, E0 = entOf(p), N = NOTE[key], multi = span.length > 1 && N;
      if (W.posL) { wcAgy(p, W, pcol, E0); return; }
      const el = mk('div', 'u7wc v2'); el.style.setProperty('--pc', pcol);
      const hd = mk('div', 'wc-hd'), sp = mk('button', 'wc-say'), tools = mk('span', 'wc-tools'); sp.title = '读这个词'; sp.innerHTML = '<svg viewBox="0 0 20 20"><path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor"/><path d="M13 7.5c1 .9 1 4.1 0 5M15.3 5.5c2 1.8 2 7.2 0 9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'; sp.onclick = (e) => { e.stopPropagation(); sayItem(W.w); };
      hd.append(mk('b', 'wc-w', W.w), sp, tools);
      const chips = mk('div', 'wc-chips'); chips.append(mk('span', 'wc-c1', posZh + (W.form && W.form.length <= 12 ? ' · ' + W.form : ''))); const role = span.length === 1 ? C0.role : ''; if (role) chips.append(mk('span', 'wc-c2', role.split(/[（(]/)[0]));
      el.append(hd, chips, mk('p', 'wc-zh', W.zh));
      // 一句话：它在这句里干什么（由词形、作用、关系拼出来，不描述画面）
      const links = (C0.links || []).filter((l) => NOTE[l[0]]), relTxt = links.slice(0, 2).map(([k2, rel]) => `${rel} ${NOTE[k2][0]}`).join('，');
      const lem = W.form && W.form.includes(W.lemma || '#') ? W.form : W.lemma && W.lemma.toLowerCase() !== W.w.toLowerCase() ? `${W.lemma} 的变化形式${W.form ? '（' + W.form + '）' : ''}` : W.form || '';
      const ex = [lem, multi ? `和 ${N[0].replace(W.w, '').trim() || '前后的词'} 一起组成短语` : (role ? `在句中作${role.split(/[（(·]/)[0].trim()}` : '')].filter(Boolean).join('；'); if (ex) el.append(mk('p', 'wc-ex', ex + '。'));
      const sec = (t) => { const d = mk('div', 'wc-sec'); d.append(mk('div', 'wc-sl', t)); el.append(d); return d; };
      if (multi) { const d = sec('所在短语'), b = mk('button', 'wc-row'); b.classList.add('ph'); b.append(mk('b', '', N[0]), mk('span', 'wc-pr', N[3] || '')); b.onclick = (e) => { e.stopPropagation(); OV.tap = span; syncOverlay(); if (!sayItem(N[0])) say(span); }; d.append(b); }
      if (links.length) { const d = sec('关系'); for (const [k2, rel] of links) { const b = mk('button', 'wc-row'); b.append(mk('i'), mk('span', 'wc-rel', rel.split(/[（(]/)[0]), mk('b', '', NOTE[k2][0])); b.onclick = (ev) => { ev.stopPropagation(); const si = sentOf(p), all = [...WORDS.words.keys()].filter((q) => NOTE_OF[q] === k2), q = all.find((x) => sentOf(x) === si) ?? all[0]; if (q != null) wordClick(q, null); }; d.append(b); } }
      const act = mk('div', 'wc-act2'), again = mk('button', 'wc-b1'), say1 = mk('button', 'wc-b2', '读一遍'); again.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 3l9 5-9 5z" fill="currentColor"/></svg>再演一遍'; again.title = '把这个词那一下的画面再演一遍';
      say1.onclick = (e) => { e.stopPropagation(); sayItem(W.w); }; again.onclick = (e) => { e.stopPropagation(); replayWord(p); }; act.append(again, say1); el.append(act);
      const pin = mk('button', 'wc-pin'), x = mk('button', 'wc-x');
      pin.innerHTML = '<svg viewBox="0 0 16 16"><path d="M10.5 1.5l4 4-2.2 1-2.6 2.6.3 3.4-1.3 1.3-3-3-3.6 3.6-.7-.7 3.6-3.6-3-3 1.3-1.3 3.4.3 2.6-2.6z" fill="currentColor"/></svg>'; x.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      const card = { el, key, p };
      pin.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) { wcClose(true); return; } wcClose(true); WC.pinned = card; if (WC.live === card) WC.live = null; el.classList.add('pinned'); wcBox().prepend(el); };
      x.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) wcClose(true); else { wcClose(false); clearTap(); } };
      tools.append(pin, x); el.addEventListener('pointerdown', (e) => e.stopPropagation());
      wcBox().append(el); WC.live = card;
      relShow(posKey, (C0.pos === W.pos ? links : []), refOf(p));
      WC.col = pcol; hlEnt(E0 && E0.ent, pcol, W && W.pos, E0 && E0.ground); vizSet(E0 && E0.viz);
      const rel = new Set(); for (const [k2] of links) for (const q of WORDS.words.keys()) if (NOTE_OF[q] === k2) rel.add(q); if (E0 && E0.ent) for (const q of wordsOfEnt(E0.ent)) rel.add(q); rel.delete(p); WC.rel = rel; panelSync();
    };
    const wcStrip = (p, W, lk) => {          // 语法关系画在句子里：点到的词填色，相关的词（短语）各自下划线、下面写关系，别的词灰小，长的一段折成 …
      const clean = (q) => (wordOf(q)?.w || '').replace(/^[.,;:!?”“"()]+|[.,;:!?”“"()]+$/g, '');
      const span = (q, txt) => { if (!txt) return [q, q]; const want = txt.toLowerCase().replace(/[’']/g, "'"); for (let a = q; a >= Math.max(0, q - 5); a--) for (let b = q; b <= q + 5; b++) { const t = []; for (let i = a; i <= b; i++) t.push(clean(i)); if (t.join(' ').toLowerCase().replace(/[’']/g, "'") === want) return [a, b]; } return [q, q]; };
      const si = sentOf(p), [sa, sb] = SENT[si] || [p, p], inS = (q) => q >= sa && q <= sb;
      const G = W.grp || [p], p0 = G[0], p1 = G[G.length - 1], groups = [], out = []; for (const [q, rel, txt, grole] of lk) { if (!inS(q)) { out.push([q, rel, txt]); continue; } const [a, b] = span(q, txt); if ((a <= p && p <= b) || G.includes(q)) { if (!G.includes(q)) out.push([q, rel, txt]); continue; } groups.push({ a, b, q, rel, grole }); }
      // 这一行里有“介词宾语”，它自己的介词却没露出来（books 的卡里 number 是前面 in 的宾语，in 不在这一行），就把那个介词也摆进来，
      // 不然看着像 of 前后两个词都是它的宾语（作者 2026-12-08 指出 number of books）
      { const isPO = (s) => /介词宾语/.test(s || ''), shown = (q) => (q >= p0 && q <= p1) || groups.some((g) => q >= g.a && q <= g.b);
        const labelOf = (g) => { const wd = wordOf(g.q); return g.grole || (W.mean && wd?.se ? wd.se : String(g.rel).split(' · ')[1]); };
        for (const g of [...groups]) { if (!isPO(labelOf(g))) continue; for (let q = g.a - 1; q >= sa; q--) { if (wordOf(q)?.pos === 'prep') { if (!shown(q)) groups.push({ a: q, b: q, q, rel: 'preposition · 介词', grole: '介词' }); break; } } } }
      const box = mk('div', 'wc-strip-wrap'), row = mk('div', 'wc-strip');
      if (groups.length) {
        // 整句都摆上来（作者 2026-12-08：截一段会把成分依靠的词截掉，标注看着就错了）：点到的词填色，有关系的词下划线写成分，其余的词淡一点、不写
        const lo = Math.min(sa, p0, ...groups.map((g) => g.a)), hi = Math.max(sb, p1, ...groups.map((g) => g.b)); let dimRun = [];
        const flush = () => { if (!dimRun.length) return; for (const i of dimRun) { const t = mk('span', 'wc-tk dim'); t.append(mk('b', '', clean(i))); row.append(t); } dimRun = []; };
        for (let i = lo; i <= hi; i++) {
          const g = groups.find((x) => x.a === i);
          if (i === p0) { flush(); const t = mk('span', 'wc-tk me'); t.append(mk('b', '', W.head || clean(i)), mk('i', '', W.se || ' ')); row.append(t); i = p1; continue; }
          if (g) { flush(); const wd = wordOf(g.q), col = (POS[wd?.pos === 'aux' ? 'verb' : wd?.pos] || POS.phr)[1], t = mk('button', 'wc-tk rel'); t.style.setProperty('--c', col); const words = []; for (let k = g.a; k <= g.b; k++) words.push(clean(k)); const [en, zh0] = String(g.rel).split(' · '), zh = g.grole || (W.mean && wd?.se ? wd.se : zh0); t.title = en || ''; t.append(mk('b', '', words.join(' ')), mk('i', '', zh || en)); t.onclick = (ev) => { ev.stopPropagation(); wordClick(g.q, null); }; row.append(t); i = g.b; continue; }
          if (groups.some((x) => i > x.a && i <= x.b)) continue;
          dimRun.push(i);
        }
        flush(); box.append(row);
      } else if (W.se) { const t = mk('span', 'wc-tk me'); t.append(mk('b', '', W.head || clean(p)), mk('i', '', W.se)); row.append(t); box.append(row); }
      if (out.length) { const r2 = mk('div', 'wc-lks'); for (const [q, rel, txt] of out) { const b = mk('button', 'wc-lk'); b.append(mk('b', '', txt || clean(q)), mk('span', '', rel)); b.onclick = (ev) => { ev.stopPropagation(); wordClick(q, null); }; r2.append(b); } box.append(r2); }
      return box;
    };
    const wcAgy = (p, W, pcol, E0) => {          // 词卡（三层，照 agy）：词和两个标签（词性、在故事里的角色）；意思和画面；语法关系
      const el = mk('div', 'u7wc v2 agy'); el.style.setProperty('--pc', pcol);
      const hd = mk('div', 'wc-hd'), sp = mk('button', 'wc-say'), tools = mk('span', 'wc-tools'); sp.title = '读这个词'; sp.innerHTML = '<svg viewBox="0 0 20 20"><path d="M3 8v4h3l4 3V5L6 8z" fill="currentColor"/><path d="M13 7.5c1 .9 1 4.1 0 5M15.3 5.5c2 1.8 2 7.2 0 9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'; sp.onclick = (e) => { e.stopPropagation(); sayItem(W.head || W.w); };
      hd.append(mk('b', 'wc-w', (W.head || W.w).replace(/[.,;:!?”“"]+$/g, '')), sp, tools);
      const chips = mk('div', 'wc-chips'); if (W.ipa) chips.append(mk('span', 'wc-ipa2', W.ipa)); chips.append(mk('span', 'wc-c1', W.posL)); if (W.roleL && !W.mean) chips.append(mk('span', 'wc-c2', W.roleL)); el.append(hd, chips); if (W.mean) el.append(mk('p', 'wc-mean', W.mean)); const kv = (k, v) => { const r = mk('div', 'wc-kv'); r.append(mk('span', 'wc-k', k), mk('span', 'wc-v', v)); el.append(r); }; if (W.ch) kv('词块', W.ch); if (W.wb) kv('构词', W.wb);
      const sec = (t) => { const d = mk('div', 'wc-sec'); d.append(mk('div', 'wc-sl', t)); el.append(d); return d; };
      if (!W.mean) { const d = sec('意思和画面 · MEANING & SCENE'); if (W.en) d.append(mk('p', 'wc-en', W.en)); d.append(mk('p', 'wc-zh2', W.zh2 || W.zh || '')); }
      const lk = (W.lk || []).filter((l) => wordOf(l[0]));
      if (lk.length || W.se) { const d = sec(W.mean ? '在句子里 · IN THE SENTENCE' : '语法关系 · GRAMMAR LINKS'); d.append(wcStrip(p, W, lk)); }
      const act = mk('div', 'wc-act2'), again = mk('button', 'wc-b1'), say1 = mk('button', 'wc-b2', '读一遍'); again.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 3l9 5-9 5z" fill="currentColor"/></svg>再演一遍'; again.title = '把这个词那一下的画面再演一遍';
      say1.onclick = (e) => { e.stopPropagation(); sayItem(W.head || W.w); }; again.onclick = (e) => { e.stopPropagation(); replayWord(p); }; if (playOf(p)) act.append(again); act.append(say1); el.append(act);
      const pin = mk('button', 'wc-pin'), x = mk('button', 'wc-x');
      pin.innerHTML = '<svg viewBox="0 0 16 16"><path d="M10.5 1.5l4 4-2.2 1-2.6 2.6.3 3.4-1.3 1.3-3-3-3.6 3.6-.7-.7 3.6-3.6-3-3 1.3-1.3 3.4.3 2.6-2.6z" fill="currentColor"/></svg>'; x.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      const card = { el, key: NOTE_OF[p], p };
      pin.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) { wcClose(true); return; } wcClose(true); WC.pinned = card; if (WC.live === card) WC.live = null; el.classList.add('pinned'); wcBox().prepend(el); };
      x.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) wcClose(true); else { wcClose(false); clearTap(); } };
      tools.append(pin, x); el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      wcBox().append(el); WC.live = card;
      relShow(W.pos === 'aux' ? 'verb' : W.pos, [], refOf(p));
      WC.col = pcol; hlEnt(E0 && E0.ent, pcol, W && W.pos, E0 && E0.ground); vizSet(E0 && E0.viz);
      const rel = new Set(lk.map((l) => l[0])); for (const q of W.grp || []) rel.add(q); if (E0 && E0.ent) for (const q of wordsOfEnt(E0.ent)) if (sentOf(q) === sentOf(p)) rel.add(q); rel.delete(p); WC.rel = rel; panelSync();
    };
    const sentStart = (p) => { const r = typeof p === 'number' ? SENT[sentOf(p)] : null; return r ? Math.max(0, startOf(r[0]) - 0.05) : 0; };          // 这个词所在那一句开始的时刻
    const replayWord = (p) => { const e = entOf(p), f = e && Number.isInteger(e.focus) ? e.focus : p, pl = playOf(p), a = pl ? Math.max(0, startOf(pl.from) - pl.lead) : Math.max(0, Math.min(startOf(p), startOf(f)) - 1.2), b = playEnd(p, focusT(p) + 0.4); vizSet(null); S.stopT = b; seekTo(Math.max(a, sentStart(p)), 'play'); S.stopT = b; };          // 再演一遍：只演这个词的那一下
    const wcOpen = (key, span, p, rect, at) => {          // 词卡：浅色半透明，浮在点到的词或东西旁边
      const N = NOTE[key]; if (!N) return; wcClose(false);
      const C = (CARDS[CUR] || {})[key] || {}, pos = C.pos || POS_OF[N[2]] || 'phr', [pzh, pcol] = POS[pos] || POS.phr, links = (C.links || []).filter((l) => NOTE[l[0]]);
      const el = mk('div', 'u7wc'); el.style.setProperty('--pc', pcol);
      const hd = mk('div', 'wc-hd'), w = mk('b', 'wc-w', N[0]), tools = mk('span', 'wc-tools'); hd.append(w, tools);
      const tags = mk('div', 'wc-tags'); tags.append(mk('i', 'wc-dot'), mk('span', 'wc-pos', pzh)); if (C.role) tags.append(mk('span', 'wc-role', C.role)); tags.append(mk('span', 'wc-ipa', N[1]));
      const zh = mk('p', 'wc-zh', N[3]); el.append(hd, tags, zh);
      if (C.scene) el.append(mk('p', 'wc-scene', C.scene));
      if (links.length) { const lk = mk('div', 'wc-links'); for (const [k2, rel] of links) { const b = mk('button', 'wc-link'); b.append(mk('span', '', rel), mk('b', '', NOTE[k2][0])); b.onclick = (e) => { e.stopPropagation(); const si = sentOf(p), all = [...WORDS.words.keys(), 'a16', 'b16'].filter((q) => NOTE_OF[q] === k2), q = all.find((x) => sentOf(x) === si) ?? all[0]; if (q != null) wordClick(q, null); }; lk.append(b); } el.append(lk); }
      const act = mk('div', 'wc-act'), say1 = mk('button', '', '读一遍'), again = mk('button', '', '再演一遍'), pin = mk('button', 'wc-pin'), x = mk('button', 'wc-x');
      pin.innerHTML = '<svg viewBox="0 0 16 16"><path d="M10.5 1.5l4 4-2.2 1-2.6 2.6.3 3.4-1.3 1.3-3-3-3.6 3.6-.7-.7 3.6-3.6-3-3 1.3-1.3 3.4.3 2.6-2.6z" fill="currentColor"/></svg>'; x.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      say1.onclick = (e) => { e.stopPropagation(); if (!sayItem(N[0])) say(span); }; again.onclick = (e) => { e.stopPropagation(); replaySent(sentOf(p)); };
      pin.title = '钉住：再点别的词，这张也留着'; x.title = '关掉';
      const card = { el, key, p };
      pin.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) { wcClose(true); return; } wcClose(true); WC.pinned = card; if (WC.live === card) WC.live = null; el.classList.add('pinned'); wcBox().prepend(el); };
      x.onclick = (e) => { e.stopPropagation(); if (WC.pinned === card) wcClose(true); else { wcClose(false); clearTap(); } };
      act.append(say1, again); tools.append(pin, x); el.append(act); el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      wcBox().append(el); WC.live = card;          // 词卡固定在右上角，不挡句子；钉住的那张排在上面
      relShow(pos, links, refOf(p));
    };
    // ── 左上角的工具条（代替左侧面板）+ 读完以后才出现的练习（1c、1d），做完盖章
    const TB = { el: null, paras: [], ex: null, pop: null, exBtn: null, read: new Set(JSON.parse(localStorage.getItem('livebook.' + LESSON.id + '.read') || '[]')), done: {} };
    const IDEAS = [];          // <<IDEAS>>
    const TF = [["Fred is Jack and Sarah’s son.", true, "p2"], ["Sam’s father often plays tennis with him.", false, "p2"], ["Oscar is Lily’s pet dog.", false, "p2"], ["Lily is Lucy’s cousin.", true, "p3"], ["Lily thinks she is her grandparents’ favourite grandchild.", false, "p3"]];          // <<TF>>
    const EXMORE = [{"type": "match", "no": "1b", "q": "Read the text and label the people in the photo.", "zh": "读课文，给照片里的人贴名字：把名字和课文里 Lily 对他们的叫法配起来。", "pairs": [["Lily", "the one with the pink hat", "p1"], ["Fred", "my dad", "p2"], ["Sam", "my little brother", "p2"], ["Jane", "my mum", "p2"], ["Jack and Sarah", "my grandparents", "p2"], ["Oscar", "a dog", "p2"]]}];          // <<EXMORE>>
    const EXNO = {"tf": "1c", "notes": ["Hi, I’m Lily. Here’s a photo of my family.", "Who’s who in the photo: Dad, Sam, Mum, my grandparents and Oscar", "Three grandchildren and the same thing to all of us"]};          // <<EXNO>>
    const PNOTE = (i) => (EXNO.notes || [])[i] || (IDEAS[i] || [])[1] || '';          // 每段的段意：notes 里写了用它，否则用段意配对那一条
    const markRead = (k) => { if (TB.read.has(k)) return; TB.read.add(k); localStorage.setItem('livebook.' + LESSON.id + '.read', JSON.stringify([...TB.read])); tbSync(); };
    const goPara = (k) => { if (!ready) return; const was = S.mode === 'play'; setPara(k); if (was) play(); };
    const ICO = {          // 小图标（线描，和课本的墨线一个味道）
      cont: '<path d="M3 12h13M12 8l4 4-4 4" /><path d="M19 7v10" opacity=".35"/>',
      para: '<path d="M5 6h10M5 10h10M5 14h6"/><rect x="16" y="13" width="2.2" height="6" rx=".6" fill="currentColor" stroke="none"/><rect x="19.6" y="13" width="2.2" height="6" rx=".6" fill="currentColor" stroke="none"/>',
      sent: '<path d="M4 10h11"/><circle cx="17.5" cy="10" r="1.3" fill="currentColor" stroke="none"/><rect x="15" y="14" width="2.2" height="6" rx=".6" fill="currentColor" stroke="none"/><rect x="18.6" y="14" width="2.2" height="6" rx=".6" fill="currentColor" stroke="none"/>',
      pcard: '<rect x="3" y="11" width="18" height="9" rx="2.5"/><path d="M6 14.5h9M6 17h6"/><path d="M8 4l4 3 4-3" opacity=".45"/>',
      wcard: '<rect x="8" y="3" width="13" height="10" rx="2"/><path d="M11 6.5h5M11 9.5h7"/><path d="M3 18h7" stroke-width="2.4"/><path d="M5 18v-3" opacity=".5"/>',
      light: '<path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1"/><path d="M8 20l4-11 4 11"/><path d="M7 20h10"/>',
      words: '<text x="2.5" y="16.5" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="13" fill="currentColor" stroke="none">Aa</text><path d="M16 7c2 1 3 3 3 5s-1 4-3 5" opacity=".5"/>',
      terms: '<path d="M3 17h8" stroke-width="2.2"/><path d="M13 17h8" stroke-width="2.2" stroke-dasharray="2 2"/><text x="3.5" y="13" font-size="8.5" fill="currentColor" stroke="none" font-family="PingFang SC,sans-serif">主</text><text x="13.5" y="13" font-size="8.5" fill="currentColor" stroke="none" font-family="PingFang SC,sans-serif">谓</text>',
      snd: '<path d="M4 10v4h3.5l4.5 3.5v-11L7.5 10z" fill="currentColor" stroke="none"/><path class="w" d="M15 9.5c1 .8 1 4.2 0 5M17.6 7.5c2 1.8 2 7.2 0 9"/><path class="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
    };
    const ico = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`;
    const buildBar = (u) => {
      try { u.fold?.(true); if (u.el) u.el.style.display = 'none'; } catch {}          // 英语这页不要左侧面板
      const el = (TB.el = mk('div', 'u7tb')); el.addEventListener('pointerdown', (e) => e.stopPropagation()); el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      const thd = mk('div', 'tb-hd'), back = mk('button', 'tb-back'); back.innerHTML = '<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>回到书页'; back.onclick = () => globalThis.__lb?.live?.close?.();
      const fold = mk('button', 'tb-fold'); fold.title = '收起 / 展开'; fold.innerHTML = '<svg viewBox="0 0 16 16"><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; fold.onclick = () => { el.classList.toggle('min'); };
      thd.append(back, fold);
      const ttl = mk('div', 'tb-ttl'); ttl.innerHTML = '<svg class="tb-staff" viewBox="0 0 240 22" preserveAspectRatio="none"><path d="M0 3h240M0 7.5h240M0 12h240M0 16.5h240M0 21h240"/></svg>'; ttl.append(mk('b', '', LESSON.short), mk('span', '', LESSON.sub));
      // 段落：七个带进度圈的圆点（读过的一圈满，正在读的一点点画满）；收起时也留着
      const ps = mk('div', 'tb-paras'); TB.rings = [];
      for (let i = 1; i <= NP; i++) { const b = mk('button'); b.title = `第 ${i} 段` + (PNOTE(i - 1) ? `：${PNOTE(i - 1)}` : ''); b.innerHTML = `<svg viewBox="0 0 36 36"><circle class="tr" cx="18" cy="18" r="15.5"/><circle class="pr" cx="18" cy="18" r="15.5" stroke-dasharray="97.4" stroke-dashoffset="97.4"/></svg><span>${i}</span>`; b.onclick = () => goPara('p' + i); ps.append(b); TB.paras.push(b); TB.rings.push(b.querySelector('.pr')); }
      TB.pnote = mk('div', 'tb-pnote', '');
      const sec = (label, body, cls = '') => { const r = mk('div', 'tb-sec ' + cls); r.append(mk('div', 'tb-l', label), body); return r; };
      const tiles = (items, onClick, cls) => { const g = mk('div', 'tb-tiles ' + cls); return [g, items.map(([v, n, tip, ic]) => { const b = mk('button', 'tb-tile'); b.title = tip; b.innerHTML = (ic || '') + `<span>${n}</span>`; b.dataset.v = v; b.onclick = () => onClick(v); g.append(b); return b; })]; };
      const [fl, flB] = tiles([['cont', '连续读', '各段一直读下去', ico('cont')], ['para', '逐段停', '每段读完停一下', ico('para')], ['sent', '逐句停', '每句读完停一下，方便讲', ico('sent')]], (v) => { S.flow = v; panelSync(); }, 'three'); TB.flowB = flB;
      const [sw, swB] = tiles([['pcard', '段落卡', '书下方的整段英文和朗读控制', ico('pcard')], ['wcard', '词卡', '点词时右上角的解释卡', ico('wcard')], ['light', '画面高亮', '说到谁，谁亮起来', ico('light')], ['words', '飘出的英文', '画面里浮出的英文短语', ico('words')], ['terms', '词性标注', '拆开句子时标出主语、谓语', ico('terms')], ['snd', '声音', '掌声、钟声、雨声', ico('snd')]], (k) => { S.L[k] = !S.L[k]; layerSync(); panelSync(); if (k === 'pcard' && CAM.framed) camBack(); }, 'three'); TB.togB = swB; swB.forEach((b) => { b.dataset.k = b.dataset.v; });
      const sty = (c1, c2, c3) => `<i class="sw" style="background:conic-gradient(${c1} 0 50%,${c2} 0 80%,${c3} 0)"></i>`;
      const [st, stB] = tiles([['mist', '雾灰', '冷灰的水彩背景，黑白红的人物', sty('#c9cfd6', '#222', '#c0392b')], ['ink', '手绘', '暖色纸面、墨线排线', sty('#efe3cc', '#5a4632', '#c9a24a')], ['real', '写实', '原来的立体质感', sty('#b98a5a', '#6f7a86', '#e9e2d4')]], (v) => { if (ready) setStyle(v); }, 'three sty'); TB.styB = stB;
      const body = mk('div', 'tb-body'); body.append(sec('读法', fl), sec('显示', sw), sec('画风', st));
      if (PNL.xr) { TB.xrSec = sec('句子结构', PNL.xr, 'tb-xr'); body.append(TB.xrSec); }          // 点句末 ✦ 拆开句子时：拖动在原句和拆开之间调
      const exb = (TB.exBtn = mk('button', 'tb-exb')); exb.append(mk('b', '', '读完以后'), TB.exProg = mk('span', '', [IDEAS.length ? EXNO.ideas || '1c' : '', TF.length ? EXNO.tf || '1d' : '', ...EXMORE.map((m) => m.no || '')].filter(Boolean).sort((x, y) => exKey(x) - exKey(y)).join(' · '))); exb.title = '课本上的小练习，做完盖章'; exb.onclick = () => { TB.ex.classList.toggle('on'); };
      body.append(exb);
      const top = mk('div', 'tb-top'); top.append(ttl, ps, TB.pnote);
      el.append(thd, top, body);
      TB.pop = mk('div');
      // ── 练习抽屉（通用：别的课换成自己的题目数据）：标题、进度条、一种题型一种控件；答错可以回原文，回去时抽屉收起
      const TOT = IDEAS.length + TF.length + EXMORE.reduce((n, m) => n + (m.pairs || m.items || []).length, 0); let done = 0;
      const blip = (ok) => { const c = sndCtx(); if (!c || !S.L.snd) return; const t0 = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(ok ? 880 : 220, t0); if (ok) o.frequency.exponentialRampToValueAtTime(1320, t0 + 0.08); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(ok ? 0.08 : 0.06, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (ok ? 0.25 : 0.18)); o.connect(g).connect(SND.out); o.start(t0); o.stop(t0 + 0.3); };
      const ex = (TB.ex = mk('div', 'u7ex')); ex.addEventListener('pointerdown', (e) => e.stopPropagation()); ex.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
      const hd = mk('div', 'ex-hd'), ht = mk('div', 'ex-ht'); ht.append(mk('b', '', '课后练习'), mk('span', '', LESSON.ex)); const x = mk('button', 'ex-x'); x.innerHTML = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'; x.onclick = () => ex.classList.remove('on'); hd.append(ht, x);
      const bar = mk('div', 'ex-bar'), barF = mk('i'), barN = mk('span', '', `0 / ${TOT}`); bar.append(mk('div', 'ex-track'), barN); bar.firstChild.append(barF);
      ex.append(hd, bar);
      const step = (ok) => { blip(ok); if (!ok) return; done++; barF.style.width = `${(done / TOT) * 100}%`; barN.textContent = `${done} / ${TOT}`; };
      const backTo = (k) => { ex.classList.remove('on'); goPara(k); };
      const SECS = (TB.secs = []);          // 每道题：做完了没有
      const secHead = (no, en, zh) => { const c = mk('div', 'ex-sec'), q = mk('div', 'ex-q'); q.innerHTML = `<i>${no}</i><span>${en}<em>${zh}</em></span>`; c.append(q); return c; };
      // 配对：左边一列格子，右边的纸条拖进（或先点纸条再点格子）对应的格子。段意配对、任意两列配对共用
      const pairSec = (no, en, zh, slotDefs, labels, onEmpty) => {
        const sec = { done: false, no }; SECS.push(sec); const c = secHead(no, en, zh);
        const slotsEl = mk('div', 'ex-slots'), tagsEl = mk('div', 'ex-tags'), slots = [], pick = { j: null };
        slotDefs.forEach((def, i) => { const sl = mk('div', 'ex-slot'); sl.append(...def.els); if (def.title) sl.title = def.title; sl.onclick = () => { if (pick.j != null) tryPut(pick.j, i); else if (!slots[i].ok && onEmpty) onEmpty(i); }; slotsEl.append(sl); slots.push({ el: sl, ok: false }); });
        const order = [...labels.keys()].sort((p1, p2) => ((p1 * 5 + 3) % 7) - ((p2 * 5 + 3) % 7) || p1 - p2);
        const tags = order.map((j, n) => { const t = mk('div', 'ex-tag', labels[j]); t.style.setProperty('--r', `${((n * 37) % 5) - 2}deg`); t.dataset.j = j; tagsEl.append(t); return t; });
        const tryPut = (j, i) => { const t = tags.find((q) => +q.dataset.j === j), sl = slots[i]; pick.j = null; tags.forEach((q) => q.classList.remove('pick')); if (!t || sl.ok) return; if (j === i) { sl.ok = true; sl.el.classList.add('ok'); sl.el.append(mk('span', 'ex-idea', labels[j])); t.classList.add('gone'); step(true); if (slots.every((q) => q.ok)) { sec.done = true; check(); } } else { t.classList.add('no'); sl.el.classList.add('no'); step(false); setTimeout(() => { t.classList.remove('no'); sl.el.classList.remove('no'); }, 550); } tbSync(); };
        for (const t of tags) {
          t.addEventListener('pointerdown', (e) => {
            e.preventDefault(); const j = +t.dataset.j, r0 = t.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top; let moved = false;
            const ghost = t.cloneNode(true); ghost.classList.add('drag'); ghost.style.width = `${r0.width}px`;
            const mv = (ev) => { if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return; if (!moved) { moved = true; document.body.append(ghost); t.classList.add('lift'); } ghost.style.left = `${ev.clientX - dx}px`; ghost.style.top = `${ev.clientY - dy}px`; slots.forEach((q) => { const rr = q.el.getBoundingClientRect(); q.el.classList.toggle('over', !q.ok && ev.clientX > rr.left && ev.clientX < rr.right && ev.clientY > rr.top && ev.clientY < rr.bottom); }); };
            const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); t.classList.remove('lift'); ghost.remove(); const tgt = slots.findIndex((q) => q.el.classList.contains('over')); slots.forEach((q) => q.el.classList.remove('over')); if (moved) { if (tgt >= 0) tryPut(j, tgt); } else { const was = pick.j === j; tags.forEach((q) => q.classList.remove('pick')); pick.j = was ? null : j; if (!was) t.classList.add('pick'); } };
            addEventListener('pointermove', mv); addEventListener('pointerup', up);
          });
        }
        c.append(slotsEl, tagsEl); ex.append(c);
      };
      if (IDEAS.length) pairSec(EXNO.ideas || '1c', 'Match each paragraph with its main idea.', '把纸条拖到对应的段落',
        IDEAS.map(([k], i) => ({ els: [mk('i', '', String(i + 1)), mk('span', 'ex-first', (IS5(k) ? P5.W.words : PARA_DATA[k].words).slice(0, 4).map((w) => w.w).join(' ') + '…')], title: '空着时点一下：回到这一段' })),
        IDEAS.map((q) => q[1]), (i) => backTo(IDEAS[i][0]));
      // 判断：每句一张卡，右边 TRUE / FALSE 拨动开关
      if (TF.length) { const sec = { done: false, no: EXNO.tf || '1d' }; SECS.push(sec); const d = secHead(EXNO.tf || '1d', 'True or false?', '判断对错'); const okD = new Set();
        const tfs = mk('div', 'ex-tfs');
        TF.forEach(([q, ans, k], i) => { const r = mk('div', 'ex-tf'), t = mk('p', 'ex-s', q), sw = mk('div', 'ex-tog'), bt = mk('button', '', 'True'), bf = mk('button', '', 'False'), tip = mk('button', 'ex-tip', '');
          for (const [btn, v] of [[bt, true], [bf, false]]) btn.onclick = () => { if (okD.has(i)) return; if (v === ans) { okD.add(i); btn.classList.add('ok'); sw.classList.add(v ? 'l' : 'r'); r.classList.add('ok'); tip.textContent = ''; if (!ans && TF[i][3]) { const fx = mk('p', 'ex-fix', '✓ ' + TF[i][3]); r.append(fx); } step(true); if (okD.size === TF.length) { sec.done = true; check(); } } else { btn.classList.add('no'); step(false); setTimeout(() => btn.classList.remove('no'), 550); if (k) { tip.textContent = `回到第 ${k.slice(1)} 段找一找`; tip.onclick = () => backTo(k); } } tbSync(); };
          sw.append(bt, bf); r.append(mk('i', 'ex-num', String(i + 1)), t, sw, tip); tfs.append(r); });
        d.append(tfs); ex.append(d); }
      for (const m of EXMORE) {
        if (m.type === 'match') pairSec(m.no || '', m.q || 'Match.', m.zh || '配对', m.pairs.map(([l], i) => ({ els: [mk('i', '', String(i + 1)), mk('span', 'ex-left', l)] })), m.pairs.map((q) => q[1]), null);
        else if (m.type === 'cloze') {          // 选词填空：先点上面的词，再点句子里的空（也可以把词拖进空里）
          const sec = { done: false, no: m.no || '' }; SECS.push(sec); const c = secHead(m.no || '', m.q || 'Fill in the blanks.', m.zh || '选词填空'), pick = { w: null };
          const ansOf = (q) => (Array.isArray(q[1]) ? q[1] : [q[1]]), uses = {}; m.items.forEach((q) => { const w0 = ansOf(q)[0]; uses[w0] = (uses[w0] || 0) + 1; });          // 一空可以有几个答案（数组，第一个是课本答案）；每个词还剩几个空用它，减到 0 才灰掉
          const words = [...new Set([...m.items.flatMap(ansOf), ...(m.extra || [])])].sort((a, b) => ((a.length * 7 + a.charCodeAt(0)) % 11) - ((b.length * 7 + b.charCodeAt(0)) % 11) || a.localeCompare(b));
          const bank = mk('div', 'ex-tags ex-bank'), chips = words.map((w) => { const t = mk('div', 'ex-tag', w); t.onclick = () => { const was = pick.w === w; chips.forEach((q) => q.classList.remove('pick')); pick.w = was ? null : w; if (!was) t.classList.add('pick'); }; bank.append(t); return t; });
          const list = mk('div', 'ex-tfs'), okC = new Set();
          m.items.forEach(([sent, ans, k], i) => { const r = mk('div', 'ex-tf ex-cz'), t = mk('p', 'ex-s'), tip = mk('button', 'ex-tip', ''); const [a0, a1 = ''] = sent.split(/_{2,}/); const gap = mk('button', 'ex-gap', ''); t.append(a0, gap, a1);
            gap.onclick = () => { if (okC.has(i) || !pick.w) return; const w = pick.w, acc = ansOf(m.items[i]); if (acc.some((x) => x.toLowerCase() === w.toLowerCase()) && (m.extra?.includes(w) || (uses[w] ?? 0) > 0)) { okC.add(i); gap.textContent = w; gap.classList.add('ok'); r.classList.add('ok'); tip.textContent = ''; step(true); chips.forEach((q) => q.classList.remove('pick')); pick.w = null; if (uses[w] != null) uses[w]--; if (!m.extra?.includes(w) && !(uses[w] > 0)) chips.find((q) => q.textContent === w)?.classList.add('gone'); if (okC.size === m.items.length) { sec.done = true; check(); } } else { gap.classList.add('no'); step(false); setTimeout(() => gap.classList.remove('no'), 550); if (k) { tip.textContent = `回到第 ${k.slice(1)} 段找一找`; tip.onclick = () => backTo(k); } } tbSync(); };
            r.append(mk('i', 'ex-num', String(i + 1)), t, tip); list.append(r); });
          c.append(bank, list); ex.append(c);
        }
      }
      [...ex.querySelectorAll(':scope > .ex-sec')].map((c) => [exKey(c.querySelector('.ex-q i')?.textContent), c]).sort((x, y) => x[0] - y[0]).forEach(([, c]) => ex.append(c)); SECS.sort((x, y) => exKey(x.no) - exKey(y.no));          // 按课本题号排
      const seal = (TB.seal = mk('div', 'ex-seal', '读完')); ex.append(seal);
      const check = () => { if (SECS.every((q) => q.done)) { seal.classList.add('on'); stamps.give(LESSON.id); } };
      if (stamps.has?.(LESSON.id)) seal.classList.add('on');
      document.body.append(el, ex); tbSync();
    };
    const exKey = (n) => { const m = String(n || '').match(/(\d+)\s*([a-z]?)/i); return m ? +m[1] * 100 + (m[2] ? m[2].toLowerCase().charCodeAt(0) : 0) : 9999; };          // 题号 1c、1d…排序用
    const PINS = { el: null, items: [] };
    const pinsSync = () => {          // 暂停时：人和东西头上的小标签（名字 · 做了什么），点了选中那个词
      const on = ready && S.mode === 'freeze' && !EXP.on && S.L.words && S.L.wcard; if (!PINS.el) { PINS.el = mk('div', 'u7pins'); document.body.append(PINS.el); }
      PINS.el.classList.toggle('on', on); if (!on) return;
      const P = (ENTMAP[CUR] || {}).pins || {}, cam = globalThis.__lb?.stage?.camera; if (!cam) return;
      if (PINS.cur !== CUR) { PINS.cur = CUR; PINS.el.textContent = ''; PINS.items = Object.entries(P).filter(([k]) => !['room', 'hats', 'stage', 'road', 'dais', 'manor', 'salon', 'piano', 'pieces', 'other', 'queue'].includes(k)).slice(0, 4).map(([k, t]) => { const b = mk('button', 'u7pin'); const [nm, vb] = t.split('·').map((x) => x.trim()); b.append(mk('b', '', nm || t)); if (vb) b.append(mk('span', '', vb)); b.onclick = (e) => { e.stopPropagation(); const ws = wordsOfEnt(k).filter((i) => startOf(i) <= OV.readT + 0.02); const i = ws.find((q) => ['noun', 'pron'].includes(wordOf(q)?.pos)) ?? ws[0]; if (i != null) tapPiece(i); }; PINS.el.append(b); return { k, b }; }); }
      for (const it of PINS.items) { const top = entTop(it.k); if (!top) { it.b.style.display = 'none'; continue; } const v = top.clone().project(cam); if (v.z > 1) { it.b.style.display = 'none'; continue; } it.b.style.display = ''; it.b.style.left = `${((v.x + 1) / 2) * innerWidth}px`; it.b.style.top = `${((1 - v.y) / 2) * innerHeight - 8}px`; it.b.classList.toggle('sel', HL.k === it.k); if (HL.k) it.b.style.display = 'none'; it.sx = ((v.x + 1) / 2) * innerWidth; it.sy = ((1 - v.y) / 2) * innerHeight; }
      { const shown = []; for (const it of PINS.items) { if (it.b.style.display === 'none') continue; if (shown.some((o) => Math.abs(o.sx - it.sx) < 90 && Math.abs(o.sy - it.sy) < 26) || shown.some((o) => Math.abs(o.sx - it.sx) < 40 && it.sy > o.sy && it.sy - o.sy < 120)) { it.b.style.display = 'none'; continue; } shown.push(it); } }          // 标签不叠在一起、不压在前面那个人身上（人梯、几个人挤在一起时只留前面的）
    };
    const tbSync = () => {
      if (!TB.el) return;
      TB.paras.forEach((b, i) => { const k = 'p' + (i + 1), on = CUR === k, fr = TB.read.has(k) ? 1 : on && TOTAL ? clamp01(OV.readT / TOTAL) : 0; b.classList.toggle('on', on); b.classList.toggle('read', TB.read.has(k)); TB.rings[i].style.strokeDashoffset = (97.4 * (1 - fr)).toFixed(1); }); { const nt = PNOTE(+CUR.slice(1) - 1); TB.pnote.textContent = `第 ${CUR.slice(1)} 段` + (nt ? ` · ${nt}` : ''); } if (TB.xrSec) TB.xrSec.classList.toggle('on', !!(PNL.xr && PNL.xr.classList.contains('on'))); TB.exProg.textContent = (TB.secs || []).map((q) => q.no + (q.done ? ' ✓' : '')).join(' · ');
      const all = TB.read.size >= NP || stamps.has?.(LESSON.id); TB.exBtn.classList.toggle('show', all); TB.exBtn.classList.toggle('lit', !!TB.ex?.classList.contains('on')); if (!all) TB.ex.classList.remove('on');
      TB.flowB.forEach((b) => b.classList.toggle('on', S.flow === b.dataset.v)); TB.togB.forEach((b) => b.classList.toggle('on', !!S.L[b.dataset.k])); TB.styB.forEach((b) => b.classList.toggle('on', STY.mode === b.dataset.v));
    };
    const buildPanel = (u) => {
      PNL.style = document.createElement('style'); PNL.style.textContent = PCSS; document.head.appendChild(PNL.style);
      const box = (PNL.el = mk('div', 'u7r')), ctl = mk('div', 'ctl');
      const bar = mk('div', 'bar');
      PNL.play = mk('button', 'play'); PNL.play.title = '空格'; PNL.play.onclick = () => toggle(); PNL.ring = mk('span', 'ring'); PNL.icon = mk('span', 'ic'); PNL.play.append(PNL.ring, PNL.icon);
      const meta = mk('div', 'meta'); PNL.sub = mk('span', '', ''); PNL.metaB = mk('b', '', 'Paragraph 5'); meta.append(PNL.metaB, PNL.sub);
      const pModes = mk('div', 'modes'); for (const [v, name, tip] of [['cont', '连续', '一直读下去，各段接着读'], ['para', '逐段', '每段读完停一下'], ['sent', '逐句', '每句读完停一下，方便讲']]) { const b = mk('button', '', name); b.title = tip; b.onclick = () => { S.flow = v; panelSync(); }; pModes.append(b); PNL.flowB.push([v, b]); }          // 读到哪停：和面板上的页签一个样子
      const pTl = mk('div', 'tl'); for (let i = 1; i <= NP; i++) { const sg = mk('div', 'sg'), tr = mk('i'), fl = mk('b'); tr.append(fl); sg.append(tr, mk('span', '', String(i))); sg.title = `第 ${i} 段`; sg.onclick = () => { if (!ready) return; const was = S.mode === 'play'; setPara('p' + i); if (was) play(); }; pTl.append(sg); PNL.tl.push({ sg, fl, k: 'p' + i }); }          // 七段的时间线：每段按朗读长短占位，正在读的那段一点点填满；点哪段跳到哪段（读着就接着读）
      const pSpd = mk('div', 'spd'), pRule = mk('div', 'rule'), pKn = mk('i', 'kn'), pVal = mk('span', 'val'); pRule.append(mk('i', 'ln')); for (let v = 50; v <= 150; v += 5) { const tk = mk('i', v % 25 ? 'tk' : 'tk big'); tk.style.left = `${v - 50}%`; pRule.append(tk); } pRule.append(pKn); pRule.tabIndex = 0; pRule.title = '拖动或点刻度调语速；双击回到 1×；也可以用左右方向键';
      const pSetRate = (v) => { S.rate = Math.round(clamp01(v - 0.5) * 20) / 20 + 0.5; audio.playbackRate = S.rate; panelSync(); }, pAt = (e) => { const r = pRule.getBoundingClientRect(); return 0.5 + clamp01((e.clientX - r.left) / Math.max(1, r.width)); };
      pRule.onpointerdown = (e) => { pRule.setPointerCapture(e.pointerId); pSetRate(pAt(e)); pRule.onpointermove = (ev) => pSetRate(pAt(ev)); }; pRule.onpointerup = (e) => { pRule.onpointermove = null; pRule.releasePointerCapture?.(e.pointerId); }; pRule.ondblclick = () => pSetRate(1); pRule.onkeydown = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); pSetRate(S.rate + (e.key === 'ArrowRight' ? 0.05 : -0.05)); } };
      pSpd.append(mk('span', 'lbl', '语速'), pRule, pVal); PNL.spd = { kn: pKn, val: pVal };          // 语速：一把细刻度尺，0.5× 到 1.5×，每格 0.05，旁边写着确切的数
      bar.append(PNL.play, meta, pModes); ctl.append(bar, pTl, pSpd);
      const tgs = mk('div', 'tgs');
      for (const [key, name] of [['pcard', '段落卡'], ['wcard', '词卡'], ['light', '画面高亮'], ['words', '飘出的英文'], ['terms', '词性标注'], ['snd', '声音']]) {
        const b = mk('button', 'tg'), i = mk('i', `mk-${key}`, key === 'words' ? 'Aa' : key === 'terms' ? '主' : key === 'pcard' ? '¶' : key === 'wcard' ? '词' : key === 'snd' ? '♪' : ''); b.append(i, document.createTextNode(name));
        b.onclick = () => { S.L[key] = !S.L[key]; layerSync(); panelSync(); if (key === 'pcard' && CAM.framed) camBack(); }; tgs.append(b); PNL.tog[key] = b;
      }
      ctl.append(tgs);
      const sty = mk('div', 'u7seg sty'); sty.append(mk('span', 'lbl', '画风'));          // 画风单独一行：雾灰、手绘、写实
      for (const [v, name] of [['mist', '雾灰'], ['ink', '手绘'], ['real', '写实'], ['mr', '手绘＋MR']]) { const b = mk('button', '', name); b.onclick = () => { if (ready) setStyle(v); }; sty.append(b); PNL.styB.push([v, b]); }
      ctl.append(sty);
      const xr = (PNL.xr = mk('div', 'xr')), tr = mk('div', 'tr');          // 句子结构：原句 —— 拆开，拖到哪就拆开多少；点两头直接到原句或全拆开
      tr.append(mk('span', 'fill'), mk('span', 'kn'));
      const ends = [[0, '原句', SWI.line], [1, '拆开', SWI.layers]].map(([v, name, ic]) => { const b = mk('button', 'end'); b.innerHTML = ic; b.append(document.createTextNode(name)); b.onclick = () => expSet(v); PNL.swB.push(b); return b; });
      const at = (e) => { const r = tr.getBoundingClientRect(); return (e.clientX - r.left) / Math.max(1, r.width); };
      tr.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); tr.setPointerCapture(e.pointerId); tr.classList.add('dn'); expSet(at(e), true); };
      tr.onpointermove = (e) => { if (tr.hasPointerCapture(e.pointerId)) expSet(at(e), true); };
      tr.onpointerup = tr.onpointercancel = (e) => { if (tr.hasPointerCapture(e.pointerId)) tr.releasePointerCapture(e.pointerId); tr.classList.remove('dn'); EXP.drag = false; };
      xr.append(mk('span', 'lbl', '句子结构'), ends[0], tr, ends[1]); ctl.append(xr);
      const cmp = (PNL.cmp = mk('div', 'cmp')); cmp.append(mk('span', '', '对比（临时）'));          // 临时：现在的样子和新的样子来回切，给作者对比用，定了就去掉
      for (const [v, name] of [[0, '现在'], [1, '新']]) { const b = mk('button', '', name); b.onclick = () => { EXP.pro = v; if (EXP.on) { expFrame(); setFrame('exp', CAMDIR); } panelSync(); }; cmp.append(b); PNL.cmpB.push(b); }
      ctl.append(cmp);
      box.append(ctl);
      PNL.txt = mk('div', 'txt'); box.append(PNL.txt); buildCard(); buildText();
      PNL.hint = mk('p', 'hint', ''); box.append(PNL.hint);
      u.controls?.append(box);
      u.status?.('点圆键朗读；每句读完会停：点原文里的词看它是谁，点句末的 ✦ 看这一句怎么搭起来。');
      panelSync();
    };
    const buildText = () => {          // 面板里这一段的原文（句末有结构的句子才有 ✦）
      if (!PNL.txt) return; PNL.txt.textContent = ''; PNL.words.clear(); PNL.stars = [];
      const ws = WORDS.words, ends = SENT.map((x) => x[1]);
      const addWord = (p, text) => { const sp = mk('span', 'w', text); sp.onclick = () => { if (!ready || startOf(p) > OV.readT + 0.01) return; if (EXP.on) expClose(true); if (S.mode === 'play') pause(); if (S.mode === 'freeze') tapPiece(p); }; PNL.txt.append(sp); PNL.words.set(p, sp); };
      for (let i = 0; i < ws.length; i++) {
        if (IS5(CUR) && i === 16) { addWord('a16', 'time'); PNL.txt.append('—'); addWord('b16', 'it'); } else addWord(i, ws[i].w ?? ws[i].t);
        const si = ends.indexOf(i);
        if (si >= 0 && ANAT5[si]) { const st = mk('span', 'star', '✦'); st.onclick = () => { if (EXP.on && EXP.si === si) expClose(); else expOpen(si); }; PNL.txt.append(st); PNL.stars.push({ el: st, last: i, si }); }
        if (i < ws.length - 1) PNL.txt.append(' ');
      }
      buildCardText();
    };
    const panelSync = () => {
      if (!PNL.el) return;
      const playing = S.mode === 'play';
      PNL.icon.innerHTML = EXP.on ? ICON.fold : playing ? ICON.pause : S.mode === 'freeze' && S.endFreeze && S.si >= SENT.length - 1 && !NEXTP[CUR] ? ICON.back : ICON.play;
      PNL.styB.forEach(([v, b]) => b.classList.toggle('on', STY.mode === v)); const pno = CUR.slice(1); PNL.metaB.textContent = `Paragraph ${pno}`; PNL.paraB.forEach((b, i) => b.classList.toggle('on', String(i + 1) === pno));
      PNL.ring.style.setProperty('--p', `${Math.round(clamp01(OV.readT / TOTAL) * 100)}%`);
      PNL.sub.textContent = EXP.on ? `第 ${EXP.si + 1} 句 · 句子结构` : S.mode === 'idle' ? `第 ${CUR.slice(1)} 段 · 点圆键开始朗读` : playing ? '朗读中…' : S.endFreeze ? (S.si >= SENT.length - 1 && NEXTP[CUR] ? `读完第 ${CUR.slice(1)} 段 · 点圆键读下一段` : `读完第 ${S.si + 1} 句 · 点词${ANAT5[S.si] ? '，或点 ✦ 看结构' : ''}`) : '停在这里 · 点词看它是谁';
      PNL.flowB.forEach(([v, b]) => b.classList.toggle('on', S.flow === v)); if (PNL.spd) { PNL.spd.kn.style.left = `${(S.rate - 0.5) * 100}%`; PNL.spd.val.textContent = `${S.rate.toFixed(2).replace(/0$/, '')}×`; }
      if (!PNL.tlW) { PNL.tlW = PNL.tl.map(({ k }) => (IS5(k) ? P5.W.words : PARA_DATA[k].words).slice(-1)[0].e); PNL.tl.forEach(({ sg }, i) => { sg.style.flexGrow = PNL.tlW[i].toFixed(2); }); }
      PNL.tl.forEach(({ sg, fl, k }) => { const on = k === CUR; sg.classList.toggle('on', on); fl.style.width = on ? `${Math.round(clamp01(OV.readT / TOTAL) * 100)}%` : '0%'; });
      PNL.hint.textContent = EXP.on ? '点一块，看它说的是谁、怎么读、什么意思；再点 ✦ 或空格，句子合回书上。' : '';
      const chunk = OV.chunk >= 0 && OV.upto != null ? CHUNKS[OV.chunk].slice(0, CHUNKS[OV.chunk].indexOf(OV.upto) + 1) : [], M = OV.marks >= 0 ? MARKS[OV.marks] : null, cls = { folk: 'fo', bal: 'ba', chopin: 'ch' };
      for (const [p, sp] of PNL.words) {
        const read = startOf(p) <= OV.readT + 0.01, ref = refOf(p);
        sp.className = ['w', read ? '' : 'unread', read && ref ? cls[ref] : '', ref && OV.sel === ref ? 'sel' : '', chunk.includes(p) ? 'now' : '', OV.tap && OV.tap.includes(p) ? 'tap' : '', M && M.un.includes(p) ? 'un' : '', M && M.bx.includes(p) ? 'bx' : ''].filter(Boolean).join(' ');
      }
      tbSync();
      if (PC.el) {          // 段落卡跟着走
        PC.el.classList.toggle('off', !S.L.pcard); PC.el.classList.toggle('min', PC.min); PNL.txt.style.display = S.L.pcard ? 'none' : '';
        PC.icon.innerHTML = playing ? ICON.pause : S.mode === 'freeze' && S.endFreeze && S.si >= SENT.length - 1 && !NEXTP[CUR] ? ICON.back : ICON.play;
        if (PC.spd) { PC.spd.kn.style.left = `${(S.rate - 0.5) * 100}%`; PC.spd.val.textContent = `${S.rate.toFixed(2).replace(/0$/, '')}×`; }
        for (const g of PC.segs) { const a = startOf(g.a), b = endOf(g.b), k = clamp01((OV.readT - a) / Math.max(0.01, b - a)); g.fl.style.width = `${Math.round(k * 100)}%`; g.sg.classList.toggle('on', S.mode !== 'idle' && sentOf(g.a) === S.si); }
        const pk = WC.live?.p, pk2 = WC.pinned?.p;
        for (const [p, sp] of PC.words) { const read = startOf(p) <= OV.readT + 0.01, ref = refOf(p); sp.className = ['w', read ? '' : 'unread', chunk.includes(p) ? 'now' : '', OV.tap && OV.tap.includes(p) ? 'tap' : '', p === pk || p === pk2 ? 'pk' : '', WC.rel && WC.rel.has(p) ? 'rel' : ''].filter(Boolean).join(' '); } PC.el.style.setProperty('--sel', WC.col || '#ffd27a');
        { const tx = PC.txt, cur = chunk.length ? PC.words.get(chunk[0]) : null; if (tx && cur && tx.scrollHeight > tx.clientHeight + 2 && cur !== PC.scrolledTo) { PC.scrolledTo = cur; const y = cur.offsetTop - tx.offsetTop, h = tx.clientHeight; if (y < tx.scrollTop || y + cur.offsetHeight > tx.scrollTop + h) tx.scrollTo({ top: Math.max(0, y - h * 0.3), behavior: 'smooth' }); } }          /* 段落长、卡里装不下时，正在读的那一行滚到看得见的地方 */
        for (const st of PC.stars) st.el.classList.toggle('off', !(endOf(st.last) <= OV.readT + 0.05) || S.mode === 'idle');
      }
      for (const st of PNL.stars) { st.el.classList.toggle('off', !(endOf(st.last) <= OV.readT + 0.05) || S.mode === 'idle'); st.el.classList.toggle('lit', EXP.on && EXP.si === st.si); }
      for (const k in PNL.tog) PNL.tog[k].classList.toggle('on', !!S.L[k]);
      const ex = EXP.on && EXP.dTo >= 0.5; PNL.xr.classList.toggle('on', EXP.on && EXP.phase !== 'fold' && EXP.phase !== 'sink'); PNL.swB[0].classList.toggle('on', EXP.on && !ex); PNL.swB[1].classList.toggle('on', ex); PNL.cmp.classList.toggle('on', EXP.on && EXP.phase !== 'fold' && EXP.phase !== 'sink'); PNL.cmpB[0].classList.toggle('on', EXP.pro < 0.5); PNL.cmpB[1].classList.toggle('on', EXP.pro >= 0.5);
    };

    // ── 每一帧摆姿势
    const fiddlePose = (F, t, fp) => {          // 拉琴：琴架在左肩、下巴压着；左手握琴颈，右手运弓
      const H = F.H, vdir = new V3(0.5, 0.18, 0.85).normalize(), vup = new V3(-0.45, 0.88, -0.15);
      vup.addScaledVector(vdir, -vup.dot(vdir)).normalize(); const vx = new V3().crossVectors(vdir, vup).normalize();
      _m.makeBasis(vx, vdir, vup); F.violin.quaternion.setFromRotationMatrix(_m);
      const chin = new V3(0.035 * H, 0.3 * H, 0.05 * H); F.violin.position.copy(chin).addScaledVector(vdir, F.violin.userData.len * 0.5);
      F.neck.rotation.set(0.15, 0.35, -0.3); F.spine.rotation.set(0.04 + Math.sin(t * 2.2) * 0.03 * fp, 0, Math.sin(t * 2.2) * 0.04 * fp);
      reach(F, 1, chin.clone().addScaledVector(vdir, F.violin.userData.len + 0.05 * H), new V3(0.2, -1, 0.1));
      const bridge = chin.clone().addScaledVector(vdir, F.violin.userData.len * 0.25).addScaledVector(vup, 0.02 * H), bowDir = new V3().crossVectors(vup, vdir).normalize().negate();
      const frog = bridge.clone().addScaledVector(bowDir, 0.11 * H + Math.sin(t * 6.5) * 0.06 * H * fp);
      reach(F, 0, frog, new V3(-1, -0.4, -0.2));
      F.bow.position.copy(frog); F.bow.quaternion.setFromUnitVectors(new V3(0, 1, 0), bowDir.clone().negate());
    };
    const walkLegs = (P, ph, a) => { P.thigh[0].rotation.x = Math.sin(ph) * 0.45 * a; P.thigh[1].rotation.x = -Math.sin(ph) * 0.45 * a; P.shin[0].rotation.x = Math.max(0, -Math.sin(ph)) * 0.7 * a; P.shin[1].rotation.x = Math.max(0, Math.sin(ph)) * 0.7 * a; P.root.position.y = (P.baseY || 0) + Math.abs(Math.cos(ph)) * 0.006 * a; };          // 走路时一上一下（在自己站的高度上）
    const pose = (t, dt) => {
      const F = OBJ.fiddler, Cp = OBJ.couple, Mn = OBJ.man, Wm = OBJ.woman, Ch = OBJ.chopin;
      OBJ.fiddle = damp(OBJ.fiddle, OBJ.fiddleTo, 2, dt); OBJ.spin = damp(OBJ.spin, OBJ.spinTo, 1.4, dt); OBJ.lean = damp(OBJ.lean, OBJ.leanTo, 2, dt); OBJ.clap = damp(OBJ.clap, OBJ.clapTo, 2.5, dt); OBJ.pl = damp(OBJ.pl, OBJ.plTo, 2, dt); OBJ.glow = damp(OBJ.glow, OBJ.glowTo, 1.5, dt);
      // 拉琴的人：先走进来，到了位置转身、架起琴拉
      if (F.walk) { F.walk.t += dt / 1.4; const k = clamp01(F.walk.t), e = ease(k); F.root.position.lerpVectors(F.walk.from, F.home, e); const dir = F.home.clone().sub(F.walk.from); F.root.rotation.y = k < 1 ? Math.atan2(dir.x, dir.z) : F.root.rotation.y + (0.6 - F.root.rotation.y) * Math.min(1, dt * 4); walkLegs(F, t * 9, k < 1 ? 1 : 0); if (k >= 1 && !F.walk.done) { F.walk.done = true; OBJ.fiddleTo = S.si === 0 && S.bi < 9 ? 1 : OBJ.fiddleTo; } }
      fiddlePose(F, t, OBJ.fiddle);
      if (F.walk && F.walk.t < 1) { reach(F, 0, new V3(-0.09 * F.H, 0.06 * F.H, 0.03 * F.H + Math.sin(t * 9) * 0.04 * F.H), new V3(-1, 0, 0)); }
      else { F.root.position.y = Math.abs(Math.sin(t * 3.25)) * 0.003 * OBJ.fiddle; F.thigh[0].rotation.x = -Math.max(0, Math.sin(t * 3.25)) * 0.12 * OBJ.fiddle; F.shin[0].rotation.x = Math.max(0, Math.sin(t * 3.25)) * 0.2 * OBJ.fiddle; }
      // 一对跳舞的人：从右边转着进来；近的两只手在头顶握着，绕着转；裙子转得越快张得越开
      if (OBJ.cpIn >= 0 && OBJ.cpIn < 1) { OBJ.cpIn = Math.min(1, OBJ.cpIn + dt / 1.8); Cp.position.lerpVectors(new V3(0.46, 0, 0.1), OBJ.cpHome, ease(OBJ.cpIn)); }
      const sp = OBJ.spin; OBJ.ang += dt * 2.5 * sp; Cp.rotation.y = OBJ.ang;
      const ph = t * 6.4;
      for (const [P, o] of [[Mn, 0], [Wm, 0.5]]) {
        P.root.position.y = Math.abs(Math.sin(ph + o)) * 0.014 * sp;
        P.thigh[0].rotation.x = Math.sin(ph + o) * 0.4 * sp; P.thigh[1].rotation.x = -Math.sin(ph + o) * 0.4 * sp;
        P.shin[0].rotation.x = Math.max(0, -Math.sin(ph + o)) * 0.6 * sp; P.shin[1].rotation.x = Math.max(0, Math.sin(ph + o)) * 0.6 * sp;
        P.spine.rotation.set(-0.05 * sp, 0, Math.sin(ph * 0.5 + o) * 0.05 * sp); P.neck.rotation.set(-0.1 * sp, 0, 0);
      }
      Cp.updateMatrixWorld(true);
      const meet = Cp.localToWorld(new V3(0.01, 0.4 + Math.sin(ph) * 0.004, -0.045 * (1 + 0.2 * sp)));
      reach(Mn, 1, toLocal(Mn.spine, meet), new V3(0.8, -0.6, 0)); reach(Wm, 0, toLocal(Wm.spine, meet), new V3(-0.8, -0.6, 0));
      reach(Mn, 0, new V3(-0.075 * Mn.H, 0.03 * Mn.H, 0.0), new V3(-1, 0, -0.4));
      reach(Wm, 1, new V3(0.26 * Wm.H, 0.2 * Wm.H + Math.sin(ph * 0.5) * 0.02 * Wm.H, 0.05 * Wm.H), new V3(0.2, -1, -0.5));
      Wm.skirt.scale.set(1 + 0.22 * sp, 1 - 0.1 * sp, 1 + 0.22 * sp); Wm.skirt.rotation.y = -sp * 0.25;
      Wm.braid.rotation.x = 0.15 + 0.75 * sp; Mn.sash.rotation.x = 0.1 + 0.9 * sp;
      // 别的两种音乐：宫廷提琴手慢慢拉，沙龙歌手双手捧着谱
      if (OBJ.altA.root.visible) { fiddlePose(OBJ.altA, t * 0.8 + 1.3, 0.7); const B = OBJ.altB; B.spine.rotation.set(-0.04, 0, Math.sin(t * 1.4) * 0.03); B.neck.rotation.set(-0.15, 0, 0); for (const k of [0, 1]) reach(B, k, new V3((k ? 1 : -1) * 0.03 * B.H, 0.2 * B.H, 0.13 * B.H), new V3(k ? 1 : -1, -1, 0)); }
      // 阳台上的人：从落地窗里走出来，扶着栏杆往跳舞的人那里看（乐手升起来以后抬头看）；最后直起身鼓掌
      const stageHead = OBJ.FG.localToWorld(new V3(0, 0.34, 0));
      for (const [i, P] of OBJ.nobles.entries()) {
        if (P.stepT < 1 && P.root.visible) { P.stepT = Math.min(1, P.stepT + dt / 0.8); const k = clamp01(P.stepT); P.root.position.z = 0.07 + (OBJ.man0.front - 0.12) * ease(k); walkLegs(P, t * 8, k > 0 && k < 1 ? 0.8 : 0); }
        else P.root.position.y = P.baseY + BY.bal;
        const ln = OBJ.lean * (1 - OBJ.clap);
        P.spine.rotation.set(0.32 * ln, 0, 0);
        P.root.updateMatrixWorld(true);
        const eye = wpos(P.head), d = stageHead.clone().sub(eye), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
        const loc = toLocal(P.root, stageHead), yaw = Math.atan2(loc.x, loc.z);
        P.neck.rotation.set(THREE.MathUtils.clamp(-pitch - 0.32 * ln, -0.7, 0.9) * Math.min(1, OBJ.lean + OBJ.clap + 0.3), yaw * 0.6, 0);
        if (OBJ.clap > 0.02) { const c = Math.sin(t * 9 + i) * 0.5 + 0.5; for (const k of [0, 1]) reach(P, k, new V3((k ? 1 : -1) * (0.012 + c * 0.03) * P.H, 0.25 * P.H, 0.16 * P.H), new V3(k ? 1 : -1, -1, 0)); }
        else for (const k of [0, 1]) { const r = toLocal(P.spine, OBJ.man0.g.localToWorld(new V3(P.rail.x + (k ? 0.03 : -0.03), P.rail.y, P.rail.z))); reach(P, k, r.lerp(new V3((k ? 1 : -1) * 0.07 * P.H, 0.05 * P.H, 0.02 * P.H), 1 - ln * clamp01(P.stepT)), new V3(k ? 1 : -1, -1, -0.3)); }
      }
      // 肖邦：坐着弹，身子跟着乐句前后起伏
      const pl = OBJ.pl;
      Ch.spine.rotation.set(0.14 + Math.sin(t * 1.7) * 0.06 * pl, 0, Math.sin(t * 0.9) * 0.03 * pl); Ch.neck.rotation.set(0.25 + Math.sin(t * 1.7 + 0.7) * 0.08 * pl, 0, 0);
      OBJ.pg.updateMatrixWorld(true);
      for (const k of [0, 1]) { const kp = OBJ.keyLocal[1 - k].clone(); kp.x += Math.sin(t * 2.1 + k * 2) * 0.02 * pl; kp.y += Math.max(0, Math.sin(t * 11 + k * 1.3)) * 0.006 * pl; reach(Ch, k, toLocal(Ch.spine, OBJ.pg.localToWorld(kp)), new V3(k ? 1 : -1, -0.6, -0.3)); }
    };

    return {
      group: root, card: false, place: 'spread', scale: 1.15,
      size: { w: 0.5, d: 0.34, h: 0.1 },
      view: { elev: 48, azim: 0, lookY: 0.15, margin: 1.0, frameMargin: 1.0 },          // 取景留边小一点：整个画面大一点
      mount(u) { buildPanel(u); buildBar(u); },
      pointer: {
        down(ray) { LASTCAM = ray.camera || LASTCAM; if (!ready) return false;
          if (!EXP.on && S.L.wcard && isReading()) { const e = entPick(ray), i = e ? entWord(e.k) : null; if (i != null) { if (S.mode === 'play') pause(); tapPiece(i); return true; } }
          if (!EXP.on && isReading() && stageHit(ray)) { if (OV.tap || OV.sel) clearTap(); return true; }          // 点在小剧场的东西上：不再穿过去点到背后书页上的字
          else if (!EXP.on && S.L.wcard) { const E = ENTS(), cand = []; for (const k in E) for (const r of E[k]) if (shown(r)) r.traverse((o) => { if (o.isMesh && !o.userData.lbwHull && o.visible) cand.push([o, k]); }); const hits = ray.intersectObjects(cand.map((c) => c[0]), false); if (hits.length) { const k = cand.find((c) => c[0] === hits[0].object)[1], ws = wordsOfEnt(k).filter((i) => startOf(i) <= Math.max(OV.readT, 0) + 0.02); const i = ws.find((q) => ['noun', 'pron'].includes(wordOf(q)?.pos)) ?? ws[0]; if (i != null) { if (S.mode === 'play') pause(); tapPiece(i); return true; } } }          // 点画面里的东西：选中说它的那个词
          if (S.mode !== 'freeze') return false; const h = hitTest(ray); if (EXP.on) { if (h?.exp) { expTap(h.exp); return true; } if (EXP.sel) expTap(EXP.sel); return false; } if (!h) { if (OV.tap || OV.sel) clearTap(); return false; } if (h.star != null) expOpen(h.star); else if (h.info) say(INFO.span); else if (h.piece != null) tapPiece(h.piece); else tapActor(h.actor); return true; },
        move(ray) {
          const c = document.getElementById('c'); if (!c) return false;
          const h = ready && S.mode === 'freeze' ? hitTest(ray) : null, on = !!h || (ready && isReading() && S.L.wcard && (() => { const now = performance.now(); if (now - (S.pkT || 0) > 120) { S.pkT = now; const e = entPick(ray); S.pkOn = !!(e && entWord(e.k) != null); } return S.pkOn; })());
          if (on !== S.hover) { c.style.cursor = on ? 'help' : ''; S.hover = on; }          // 能点的地方只换个光标，不浮提示纸条（作者：鼠标移入的提示最 low）
          return false;
        },
      },
      dispose() { document.body.classList.remove('u7-portrait'); document.documentElement.style.removeProperty('--u7-card-top'); perfRestore(); PINS.el?.remove(); hlClear(); if (SND.rain) SND.rain.stop(); SND.ctx?.close?.(); if (TB.popClose) removeEventListener('pointerdown', TB.popClose); PNL.style?.remove(); TB.el?.remove(); TB.ex?.remove(); TB.pop?.remove(); PC.el?.remove(); WC.box?.remove(); wcClose(false); wcClose(true); removeEventListener('resize', pcPlace); dead = true; if (STY.ws) STY.ws.dispose(); removeEventListener('keydown', onKey, true); audio.pause(); audio.src = ''; wa.pause(); for (const u of BLOB_OK.values()) URL.revokeObjectURL(u); spot.dispose?.(); candle.dispose?.(); const c = document.getElementById('c'); if (c && S.hover) c.style.cursor = ''; },
      update(dtReal) {
        if (dead) return; SELF = this;
        if (!ready) { const b = bk(), A = globalThis.__lb?.live?.active; if (!b || !A?.to || A.inst?.group !== root) return; S1 = A.s; ORIGIN.copy(A.to); Wd.scale.setScalar(1 / S1); build(); ready = true; setPara(START, false); setStyle('mist'); warmAll(); setFrame('all', DIR.open); prewarm?.(); }          // 按活页最后摆好的位置和缩放算（打开时它正从书上的那一处飞过来、放大，不能用当时的世界坐标）
        S.ts = damp(S.ts, S.tsTo, S.tsTo < S.ts ? 2.4 : 4, dtReal); const dt = dtReal * S.ts; S.t += dt; const t = S.t;
        const dtW = S.mode === 'freeze' ? dtReal : dt; faceTick(dtReal); relTick(dtReal); rainSync(); if (!FF) perfTick(dtReal); if (!FF && PC.el && (PC.n = (PC.n || 0) + 1) % 20 === 0) pcPlace(); if (!FF && S.mode === 'play' && PC.n % 6 === 0) tbSync(); if (!FF && PC.n % 3 === 0) pinsSync();          // 停下来以后点出来的变化（变灰、圆台、波）照常走
        // 读到哪
        if (S.mode === 'play') {
          if (fake && !fake.paused) fake.t += dtReal * S.rate;
          if (fake && fake.lead && fake.t >= 0) { fake = null; audUse(); try { audio.currentTime = 0; } catch {} audio.play().catch(() => { fake = { t: 0 }; }); }
          const tt = tNow(), ws = WORDS.words; let wi = -1; for (let i = 0; i < ws.length; i++) if (tt >= ws[i].s - 0.02) wi = i;
          S.wi = wi; OV.readT = Math.max(OV.readT, tt);
          let cur = null; for (const p of ORDER) if (startOf(p) <= tt + 0.02) cur = p;
          if (cur != null) { OV.upto = cur; OV.chunk = CHUNKS.findIndex((Cc) => Cc.includes(cur)); }
          for (const k in REFS) REFS[k].spans.forEach((sp, j) => { const id = k + j; if (!S.pulsed.has(id) && startOf(sp[0]) <= tt + 0.02) { S.pulsed.add(id); if (S.L.ring) pulseRing(k); if (S.L.light) rimOn(k, 0.9, true); } });          // 说到谁：他自己亮一下（结构光），脚下的光圈亮一下（光圈）
          while (S.bi < BEATS.length && wi >= BEATS[S.bi].at) { BEATS[S.bi].run(); S.bi++; }
          const [, endW] = SENT[S.si]; if (wi >= endW && tt >= ws[endW].e + 0.15) { const last = S.si >= SENT.length - 1; if (last && !FF) markRead(CUR); if (FF) { if (!last) S.si++; } else if (S.stopSi === S.si) { S.stopSi = -1; freeze(); } else if (S.flow === 'sent' || (last && (S.flow === 'para' || !NEXTP[CUR]))) freeze(); else if (!last) S.si++; else if (!S.contT) S.contT = now() + 0.9; }          // 逐句 / 逐段 / 连续：连续时一段读完，停一口气接着读下一段
          if (!FF && S.stopT && tt >= S.stopT) { S.stopT = 0; stopAt(false); S.endFreeze = false; snap(); syncOverlay(); setBtn(); }
          if (!FF && S.contT && now() >= S.contT) { S.contT = 0; const nx = NEXTP[CUR]; if (nx) { setPara(nx); play(); } }
        } else if (S.sayEnd && !fake && audio.currentTime >= S.sayEnd) { audio.pause(); S.sayEnd = 0; }
        if (!FF) syncOverlay();
        // 地面铺开、换成地板；影子
        if (G.growTo === 0 && G.grow > 0.01) { G.holdT = (G.holdT || 0) + dt; OBJ.ground.position.y = -0.002; if (floorsUp(null) === 1) G.grow = 0; else if (G.holdT > 0.9) G.grow = damp(G.grow, 0, 1.6, dt); } else { G.holdT = 0; OBJ.ground.position.y = 0; G.grow = damp(G.grow, G.growTo, 1.6, dt); } G.floor = damp(G.floor, G.floorTo, 1.1, dt); GU.uGrow.value = G.grow; GU.uFloor.value = G.floor;
        TH.position.y = FLOAT;          // 小剧场不再上下浮动
        if (blob) blob.material.opacity = damp(blob.material.opacity, (blob.userData.to || 0) * clamp01(G.grow / R), 2, dt);
        // 布景片：从地里长出来、沉回去
        for (const P of PIECES) {
          if (P.fl === undefined && P.g.visible) splitFlats(P);
          if (P.delay > 0) P.delay -= dt; else P.t = P.to > P.t ? Math.min(P.to, P.t + dt / 1.1) : Math.max(P.to, P.t - dt / 0.7);
          const s = P.s || 1, kw = P.fl ? clamp01((P.t - 0.3) / 0.7) : clamp01(P.t), k = P.to > 0.5 ? back(kw) : ease(kw); P.g.scale.set(s, Math.max(0.001, k * s), s); if (P.to === 0 && P.t <= 0) P.g.visible = false;
          if (!P.fl) continue;
          if (P.to > 0) { P.hold = false; if (P.delay <= 0) P.fr = Math.max(P.fr, clamp01(P.t / 0.5)); }
          else if (P.hold) { P.holdT += dt; const c = floorsUp(P); if (c === 1) { P.hold = false; P.fr = 0; } else if (c === 2) P.hold = false; else if (P.holdT > 1.3 && !PIECES.some((Q) => Q !== P && Q !== OBJ.piano && Q.fl !== null && Q.to > 0)) P.hold = false; }          // 新地面铺满了：旧的在底下直接收掉；一直没有新地面：自己缩回去
          else P.fr = Math.max(0, P.fr - dt / 0.45);
          const f = Math.max(0.001, P.to > 0 ? 1 - (1 - P.fr) ** 3 : ease(P.fr)); P.fl.visible = P.fr > 0.001; P.fl.position.set(P.g.position.x, P.g.position.y + (P.lay || 0), P.g.position.z); P.fl.quaternion.copy(P.g.quaternion); P.fl.scale.set(s * f, P.to > 0 ? s : s * Math.max(0.001, f), s * f);
        }
        OBJ.roof = damp(OBJ.roof ?? 1, OBJ.roofTo ?? 1, 2, dt); OBJ.man0.roof.scale.y = Math.max(0.001, OBJ.roof); OBJ.man0.roof.visible = OBJ.roof > 0.01;
        OBJ.chand = damp(OBJ.chand, OBJ.chandTo, 1.4, dt); OBJ.chand0.visible = OBJ.chand > 0.01; OBJ.chand0.position.y = 0.95 - OBJ.chand * 0.36;
        // 点出来的动作慢放（残影）、原因的重放
        if (REPLAY.kind === 'lean') { REPLAY.t += dtReal / 1.8; const k = clamp01(REPLAY.t); OBJ.lean = OBJ.leanTo = REPLAY.from + (REPLAY.to - REPLAY.from) * ease(k); while (REPLAY.snaps.length && k >= REPLAY.snaps[0]) { const a = 0.14 + (0.8 - REPLAY.snaps[0]) * 0.0 + 0.1 * (3 - REPLAY.snaps.length); REPLAY.snaps.shift(); if (S.L.light) for (const P of OBJ.nobles) snapGhost(P, a); } if (k >= 1) REPLAY.kind = null; }
        if (REPLAY.kind === 'cause') { REPLAY.t += dtReal; if (!REPLAY.fired && REPLAY.t > 0.55) { REPLAY.fired = true; WAVE.t = 0; WAVE.hit = false; } if (REPLAY.t > 3) REPLAY.kind = null; }
        OBJ.dais = damp(OBJ.dais, OBJ.daisTo, REPLAY.kind === 'cause' && !REPLAY.fired ? 6 : 1.2, dtW); OBJ.dcol.scale.y = Math.max(0.001, OBJ.dais); OBJ.dcol.position.y = 0; OBJ.drim.position.y = OBJ.dais + 0.002;
        for (const k in BUMP) { if (BUMP[k] >= 0) { BUMP[k] += dtReal / 0.7; BY[k] = Math.sin(clamp01(BUMP[k]) * Math.PI) * 0.03; if (BUMP[k] >= 1) { BUMP[k] = -1; BY[k] = 0; } } }
        OBJ.FG.position.y = OBJ.dais + BY.folk; OBJ.piano.g.position.y = BY.chopin;
        if (TMP_ST.shrink) OBJ.FG.scale.setScalar(damp(OBJ.FG.scale.x, 0.9, 3, dtReal)); else OBJ.FG.scale.setScalar(damp(OBJ.FG.scale.x, 1, 3, dtReal));
        Wd.updateAll();
        pose(t, dt); sxUpdate(t, dt, dtReal); styleUpdate();
        // 天色：整座小剧场的颜色一起带过去；主角本色，配角退暗；被看低的灰下去
        MOOD.lerp(MOOD_TO, Math.min(1, dt * 1.6));
        HL.sel = damp(HL.sel ?? 0, HL.selTo ?? 0, 5, dtReal); { const mist = STY.mode === 'mist', dk = 1 - 0.42 * HL.sel, skyOn = mist && SKY.on, MX = skyOn ? ONE3 : MOOD; { const T = SKYS[moodKey] || SKYS.day; SKY.fT.setRGB(...T[0]); SKY.bT.setRGB(...T[1]); const a = Math.min(1, (FF ? 1e3 : dtReal) * (SKY.rate || 0.45)); SKY.f.lerp(SKY.fT, a); SKY.b.lerp(SKY.bT, a); SKY.far += (T[2] - SKY.far) * a; const U = STY.ws && STY.ws.uniforms; if (U && U.lbwSkyF) { { const F = skyOn ? SKY.f : ONE3, B = skyOn ? SKY.b : ONE3; U.lbwSkyF.value.set(F.r, F.g, F.b); U.lbwSkyB.value.set(B.r, B.g, B.b); } } FARX.copy(FARC).lerp(FARN, skyOn ? SKY.far : 0); for (const m of WASH) m.color.copy(skyOn ? SKY.b : ONE3); } for (const m of ENV) { m.color.copy(m.userData.base).multiply(MX); if (mist) m.color.multiply(MISTTINT); if (m.userData.far) m.color.lerp(FARX, mist ? 0.42 + 0.3 * (skyOn ? SKY.far : 0) : 0.25); if (dk < 0.999) m.color.multiplyScalar(dk); } }
        for (const k in ACT) { const A = ACT[k]; A.dim = damp(A.dim, A.dimTo, 2.5, dtReal); A.grey = damp(A.grey, A.greyTo, 1.4, dtW); for (const m of A.mats) { m.color.copy(m.userData.base); if (A.grey > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.grey * 0.85).lerp(GREY, A.grey * 0.15); } if (A.dim > 0.002) { const l = m.color.r * 0.3 + m.color.g * 0.59 + m.color.b * 0.11; m.color.lerp(TMP.setRGB(l, l, l), A.dim * 0.55); if (k === 'alt') m.color.lerp(PAPER, A.dim * 0.6); else m.color.multiplyScalar(1 - A.dim * 0.3); } m.color.multiply(STY.mode === 'mist' && SKY.on ? ONE3 : MOOD); } }          // 别的音乐退远：淡进纸色里（不是变暗）
        for (const m of ACT.folk.mats) m.emissive.setRGB(1, 0.78, 0.42).multiplyScalar(OBJ.glow * 0.08);
        const night = moodKey === 'dusk' ? 1 : moodKey === 'day' ? 0 : 0.6; for (const m of OBJ.wins) m.emissiveIntensity = damp(m.emissiveIntensity, night * 0.9, 1.5, dt);
        const cand = OBJ.chand; for (const f of OBJ.flames) f.material.opacity = cand; OBJ.chand0.updateMatrixWorld(true); candle.position.copy(Wd.worldToLocal(OBJ.chand0.localToWorld(new V3(0, 0.02, 0)))); candle.intensity = cand * 0.9 * (0.95 + Math.sin(t * 13) * 0.05);
        // 结构光：轮廓光
        for (const k in RIM) { const r = RIM[k]; r.k = damp(r.k, S.L.light ? r.to : 0, 3, dtReal); let p = 0; if (r.pulse >= 0) { r.pulse += dtReal / 1.3; p = r.pulse < 1 ? Math.sin(r.pulse * Math.PI) * r.peak : 0; if (r.pulse >= 1) r.pulse = -1; } r.U.uRimK.value = Math.max(r.k, S.L.light ? p : 0) * (k === 'folk' ? 0.45 : 1.5); }          // 说到音乐：亮的主要是那股旋律，乐手只淡淡一圈
        // 结构光：目光
        if (GZ.until && now() > GZ.until) { GZ.to = 0; GZ.until = 0; }
        GZ.a = damp(GZ.a, S.L.light ? GZ.to : 0, 2.5, dtReal); gaze.visible = GZ.a > 0.01 && OBJ.man0.g.visible; if (gaze.visible) { placeGaze(); gazeMat.uniforms.uA.value = GZ.a; gazeMat.uniforms.uT.value += dtReal; }
        // 残影：慢放完停一会儿，慢慢淡掉
        for (let i = GHOSTS.length - 1; i >= 0; i--) { const g = GHOSTS[i]; g.age += dtReal; if (g.age > 2.4) g.out = true; if (g.out) { g.a -= dtReal * 0.5; g.mat.opacity = Math.max(0, g.a); if (g.a <= 0) { g.g.parent?.remove(g.g); g.mat.dispose(); GHOSTS.splice(i, 1); } } }
        // 光圈
        for (const k in RINGS) { const Rg = RINGS[k]; Rg.hold = damp(Rg.hold, S.L.ring ? Rg.holdTo : 0, 3, dtReal); let p = 0; if (Rg.pulse >= 0) { Rg.pulse += dtReal / 1.4; p = Rg.pulse < 1 ? Math.sin(Rg.pulse * Math.PI) : 0; if (Rg.pulse >= 1) Rg.pulse = -1; } Rg.m.material.opacity = Math.max(Rg.hold * 0.8, S.L.ring ? p * 0.9 : 0); Rg.m.scale.setScalar(Rg.r * 2 * (1 + p * 0.08)); }
        // caused：钢琴推出去的一圈波，碰到乐手就把他们托起来
        if (WAVE.t >= 0) { WAVE.t = Math.min(1, WAVE.t + dtW / 1.1); const r = 0.1 + WAVE.t * 0.9; WAVE.m.scale.setScalar(r * 2); WAVE.m.material.opacity = (1 - WAVE.t) * 0.85; if (!WAVE.hit && r >= Math.hypot(OBJ.piano.g.position.x - OBJ.FG.position.x, OBJ.piano.g.position.z - OBJ.FG.position.z) - 0.05) { WAVE.hit = true; lift(); if (S.L.light) { rimOn('folk', 1, true); bump('folk'); } } if (WAVE.t >= 1) { WAVE.t = -1; WAVE.m.material.opacity = 0; } }
        // 追光
        const tgt = typeof SP.follow === 'function' ? SP.follow() : SP.follow === 'folk' ? Wd.worldToLocal(OBJ.FG.localToWorld(new V3(0, 0.2, 0))) : SP.follow === 'bal' ? Wd.worldToLocal(OBJ.man0.g.localToWorld(new V3(0, OBJ.man0.BY + 0.2, 0.1))) : SP.follow === 'chopin' ? Wd.worldToLocal(OBJ.piano.g.localToWorld(new V3(0, 0.18, 0))) : SP.follow === 'both' ? Wd.worldToLocal(OBJ.piano.g.localToWorld(new V3(0, 0.15, 0))).lerp(Wd.worldToLocal(OBJ.FG.localToWorld(new V3(0, 0.15, 0))), 0.5) : null;
        if (tgt) { if (SP.at.lengthSq() === 0) SP.at.copy(tgt); SP.at.lerp(tgt, Math.min(1, dtReal * 2.4)); }
        SP.I = damp(SP.I, SP.Ito, 2.2, dtReal); SP.ang = damp(SP.ang, SP.angTo, 2.2, dtReal);
        spot.target.position.copy(SP.at); spot.position.copy(SP.at).add(SP.off); spot.intensity = SP.I; spot.angle = SP.ang;
        // 英文：发光的字顺着意思走，飞过时留下光点；到了就停在那里（点出来的）或者过一会儿淡掉（读的时候自己出来的）
        for (let i = GW.length - 1; i >= 0; i--) {
          const g = GW[i]; g.t += dtReal;
          if (g.t < 0) { g.s.visible = false; continue; }
          const k = clamp01(g.t / g.dur), e = 1 - Math.pow(1 - k, 3);
          g.s.position.copy(g.path ? g.path.getPointAt(e) : g.at); if (g.sway) g.s.position.x += Math.sin(g.t * 2.6 + g.ph) * g.sway * (1 - k);
          if (g.col1) g.s.material.color.copy(g.col0).lerp(g.col1, clamp01((k - 0.35) / 0.65));
          if (k >= 1 && g.onArrive) { const f = g.onArrive; g.onArrive = null; TAPPING = g.tap; f(); TAPPING = false; }
          if (!g.out && g.t > g.dur + g.hold) g.out = true;
          g.a = g.out ? g.a - dtReal * 1.8 : Math.min(1, g.a + dtReal * 3.5);
          g.s.material.opacity = Math.max(0, g.a); g.s.visible = g.a > 0.005 && (S.L.words || g.tap);
          if (g.s.visible && k < 1) emit(g.s.position, g.s.material.color, g.dust ? 2 : 1, g.dust);
          if (g.dust && g.s.visible && k >= 1 && Math.random() < 0.3) emit(g.s.position, g.s.material.color, 1, true);
          if (g.out && g.a <= 0) { TH.remove(g.s); g.s.material.dispose(); GW.splice(i, 1); }
        }
        if (INFO.s) { if (INFO.delay > 0) INFO.delay -= dtReal; else { INFO.a = INFO.out ? INFO.a - dtReal * 2 : Math.min(1, INFO.a + dtReal * 2.5); } INFO.s.material.opacity = Math.max(0, INFO.a); INFO.s.visible = INFO.a > 0.005; if (INFO.out && INFO.a <= 0) { TH.remove(INFO.s); INFO.s.material.dispose(); INFO.s = null; } }
        { const cam = globalThis.__lb?.stage?.camera; if (cam) pMat.uniforms.uScale.value = (innerHeight * Math.min(2, devicePixelRatio || 1) * 0.5) / Math.tan((cam.fov * Math.PI) / 360); }
        let live = 0;
        for (let i = 0; i < PN; i++) { if (pAge[i] >= pLife[i]) { pA[i] = 0; continue; } live++; pAge[i] += dtReal; const a = 1 - pAge[i] / pLife[i]; pA[i] = a * a * 0.9; pPos[i * 3] += pV[i * 3] * dtReal; pPos[i * 3 + 1] += pV[i * 3 + 1] * dtReal; pPos[i * 3 + 2] += pV[i * 3 + 2] * dtReal; pV[i * 3] *= 0.97; pV[i * 3 + 2] *= 0.97; }
        expUpdate(dtReal); melUpdate(dtReal, dt);
        if (live || parts.userData.live) { pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aA.needsUpdate = true; pGeo.attributes.aS.needsUpdate = true; pGeo.attributes.aC.needsUpdate = true; } parts.userData.live = live;
      },
      debug: {
        get S() { return S; },
        get at() { return { mode: S.mode, si: S.si, wi: S.wi }; },
        play, freeze, resume, pause, flow: (v) => { S.flow = v; panelSync(); },
        tap: (p) => tapPiece(p), tapActor: (k) => tapActor(k), clearTap, readAll: () => { for (let i = 1; i <= NP; i++) markRead('p' + i); },
        get MEL() { return MEL; }, get perf() { return { lvl: PERF.lvl, pr: PERF.R?.getPixelRatio(), ema: +(PERF.ema * 1000).toFixed(1) }; },
        get G() { return { grow: G.grow, growTo: G.growTo, y: OBJ.ground.position.y, vis: OBJ.ground.visible, up: PIECES.filter((P) => P.to > 0).length, fl: PIECES.map((P, i) => P.fl ? i + ':' + P.area.toFixed(2) + ':' + P.to : '').filter(Boolean).join(' '), par: OBJ.ground.parent === TH, inTH: OBJ.ground.parent?.type, ru: GU.uGrow.value, fls: PIECES.filter((P) => P.fl).length, sc: OBJ.ground.scale.x, mat: OBJ.ground.material === groundMat }; },
        para: (k) => setPara(k),
        ents: () => ENTS(), seek: (t) => seekTo(t, 'stop'), mood: (k) => mood(k), fx: { inkLine, pageBase, sky: (v) => { SKY.on = !!v; }, restyle: () => { if (STY.ws) STY.ws.apply(TH); }, glowPool, glowHalo, figure, poseSet, poseTick, exprTo, get PX() { return PX; }, get TH() { return TH; } }, get total() { return TOTAL; },          // 检查脚本用：这一课的东西、拨到第几秒
        style: (m) => setStyle(m),
        exp: { open: (si) => expOpen(si), step: (d) => expStep(d), close: () => expClose(), tap: (id) => expTap(expBy(id)), set: (v) => expSet(v) },
        layer: (key, on) => { S.L[key] = on; layerSync(); },
        qa: [
          { name: '打开', run: () => { S.flow = 'para'; }, wait: 2 },
          { name: '读第 1 段', run: () => { setPara('p1'); play(); }, wait: 6 },
          { name: '暂停、点第一个词', run: () => { pause(); tapPiece(0); }, wait: 2 },
          { name: '读最后一段', run: () => { clearTap(); setPara(PKEYS[PKEYS.length - 1]); play(); }, wait: 6 },
        ],
      },
    };
  },
};

// clipfix1
