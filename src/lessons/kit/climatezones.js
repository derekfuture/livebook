// 世界气候类型：三条线上的数、类型的名字和说法（纯函数，活页 climatezones.js 和 tools/geo/climatezones_check.mjs 共用）。课本：七上 第 85—87 页。
import { LINES, ZONES } from '../data/climatezones.js';

/** [名字, 图例颜色（照课本图 4.24）, 走到那里说的话] */
export const TYPES = [null,
  ['热带雨林气候', '#00a364', '全年高温多雨，植物常绿，长着茂密的热带雨林。'],
  ['热带草原气候', '#78cdb4', '终年高温，一年里有明显的干湿两季。看脚下的草：雨季绿，干季黄。'],
  ['热带季风气候', '#aad796', '全年高温，雨集中在夏天，冬天雨少。'],
  ['热带沙漠气候', '#e1edcd', '全年雨水很少，地上大片是沙子和石头。'],
  ['亚热带季风气候和湿润气候', '#faeb82', '夏天炎热多雨，冬天温和，雨少一些。'],
  ['地中海气候', '#fabe82', '夏天炎热干燥，冬天温和多雨。别处大多夏天雨多，这里正好反过来。'],
  ['温带海洋性气候', '#f0877d', '冬天不太冷，夏天不太热，一年到头都有雨。'],
  ['温带季风气候', '#f09bc8', '四季分明，夏季高温多雨，冬季寒冷干燥，长着落叶阔叶林。'],
  ['温带大陆性气候', '#fad2e4', '冬天冷，夏天暖，一年里差得多；雨大多下在夏天，离海越远，雨越少。'],
  ['高原山地气候', '#4b82c8', '海拔高，气温低。'],
  ['寒带气候', '#beb4dc', '终年寒冷，最热的月份也不过 10 ℃ 上下，一年里大半时间盖着雪。'],
];
export const NAME = { africa: '东经 20°，从南到北', eurasia: '北纬 50°，从西到东', asia: '东经 110°，从南到北' };
/** 走到哪里了：[到这个度数为止, 地名] */
const WHERE = {
  africa: [[-28, '南非'], [-17, '非洲南部内陆'], [-7, '安哥拉'], [5, '刚果盆地'], [9, '中非'], [22, '乍得'], [30, '利比亚'], [41, '地中海'], [46, '巴尔干半岛'], [50, '匈牙利、斯洛伐克'], [55, '波兰'], [62, '波罗的海一带'], [68, '瑞典北部'], [70, '挪威北端'], [78, '北冰洋'], [90, '斯瓦尔巴群岛']],
  eurasia: [[1, '英国南部'], [6, '法国北部、比利时'], [13, '德国'], [16, '捷克'], [24, '波兰一带'], [35, '乌克兰'], [49, '俄罗斯南部'], [84, '哈萨克斯坦'], [98, '西伯利亚南部'], [110, '贝加尔湖南边'], [120, '贝加尔湖以东'], [128, '大兴安岭一带'], [138, '黑龙江流域'], [180, '太平洋岸边']],
  asia: [[-5, '爪哇岛'], [4, '加里曼丹岛'], [18, '南海'], [20, '海南岛'], [22, '雷州半岛'], [26, '广西'], [30, '湖南'], [33, '湖北'], [39, '陕西'], [43, '内蒙古'], [49, '蒙古国'], [57, '贝加尔湖一带'], [72, '西伯利亚'], [90, '北冰洋沿岸']],
};
export const where = (id, d) => WHERE[id].find(([m]) => d < m)[1];
const jja = (s) => s.P[5] + s.P[6] + s.P[7], djf = (s) => s.P[11] + s.P[0] + s.P[1];
/** 同一种气候里，这个地方特别的一点，写在曲线下面 */
export const local = (s, id = '', d = 0) => (id === 'eurasia' && d >= 102 && d < 105 ? '这里有山，夏天的雨比周围多，也凉一些。' : s.k === 2 && s.cold < 16 ? '这里是高原，离赤道也远一些，冬天凉一点。' : s.k === 4 && s.hot < 27 ? '这里在非洲南部，夏天没有撒哈拉那么热。' : s.k === 9 && jja(s) < 1.3 * djf(s) ? (s.hot < 15 ? '离海近，一年到头都有雨雪。' : '这一带各个月的雨都差不多。') : s.k === 9 && s.hot < 15 ? '很靠北，或者地势高，夏天也凉。' : s.k === 9 && s.year > 750 ? '有山，离海也不远，雨比别处的大陆性气候多。' : s.k === 8 && s.hot < 20 ? '这里偏北，夏天没有华北那么热。' : s.k === 6 && s.cold < 3 ? '这里有山，比海边凉。' : s.k === 6 && s.hot < 22 ? '这里离海近，夏天没那么热。' : '');
export const line = (id) => LINES[id];
export const cellAt = (id, d) => { const L = LINES[id]; return Math.min(L.cells.length - 1, Math.max(0, Math.round(d - L.from))); };
export const info = (id, i) => { const c = LINES[id].cells[i]; if (!c[0]) return { k: 0 }; const T = c.slice(1, 13), P = c.slice(13), hot = Math.max(...T), cold = Math.min(...T); return { k: c[0], T, P, hot, cold, year: P.reduce((a, b) => a + b) }; };
/** 同一种气候连着的一段：[类型, 从第几格, 到第几格] */
export const runs = (id) => { const o = []; LINES[id].cells.forEach(([k], i) => { const l = o[o.length - 1]; if (l && l[0] === k) l[2] = i; else o.push([k, i, i]); }); return o; };
/** 海上的格子借最近的陆地的数（只给画面过渡用） */
export const filled = (id) => { const C = LINES[id].cells; return C.map((c, i) => { for (let r = 0; r < C.length; r++) for (const s of [-1, 1]) { const q = C[i + s * r]; if (q && q[0]) return q; } return c; }); };
export const zones = () => { const b = atob(ZONES), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
/** 走完这几种，就看出了这条线的规律 */
export const NEED = { africa: [1, 2, 4, 6, 9, 11], eurasia: [7, 9, 8], asia: [3, 5, 8] };
