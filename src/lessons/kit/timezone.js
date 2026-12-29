// 时区、区时、日期的算法（课本选择性必修1 第 8—10 页），tools/geo/timezone_check.mjs 自动核对。
// U：世界时，从 4 月 30 日 0:00 起算的小时数（4 月 30 日、5 月 1 日是课本图 1.11 上日界线两边写的日期）。
// 时区编号：东一区到东十二区是 1—12，中时区 0，西一区到西十二区是 −1—−12。
/** 经度换到 −180（不含）到 180 */
export const norm = (lon) => { const x = ((((lon + 180) % 360) + 360) % 360) - 180; return x === -180 ? 180 : x; };
/** 这条经线在哪个时区（只按经度算）。东、西十二区各跨 7.5°，以 180° 经线分开 */
export const zoneOf = (lon) => { const l = norm(lon); if (l >= 172.5) return 12; if (l < -172.5) return -12; return Math.floor((l + 7.5) / 15) || 0; };
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
export const zoneName = (n) => (n ? `${n > 0 ? '东' : '西'}${CN[Math.abs(n)]}区` : '中时区');
/** 区时（用时区中央经线的地方时）和地方时，都是从 4 月 30 日 0:00 起算的小时数 */
export const zoneTime = (U, n) => U + n;
export const localTime = (U, lon) => U + norm(lon) / 15;
export const dayOf = (h) => Math.floor(h / 24 + 1e-9);
/** 第几天 → “5 月 1 日”（0 是 4 月 30 日） */
export const dayName = (d) => { const t = new Date(Date.UTC(2007, 3, 30 + d)); return `${t.getUTCMonth() + 1} 月 ${t.getUTCDate()} 日`; };
export const clock = (h) => { const m = ((Math.round(h * 60) % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
export const full = (h) => `${dayName(dayOf(h))} ${clock(h)}`;
/** 不改日期、每过一个时区拨 1 小时的表：L 是一路累计下来的经度（往西一直减，绕一圈少 360） */
export const watch = (U, L) => U + Math.floor((L + 7.5) / 15);
/** 国际日界线的走法：按课本图 1.11 简化。[纬度, 比 180° 经线往东偏多少度]，从北到南 */
export const LINE = [[90, 0], [75, 0], [66.5, 11], [65.5, 11], [52.5, -9], [48, 0], [-1, 0], [-1, 20], [5, 20], [5, 26], [-9, 30], [-11.5, 30], [-11.5, 23], [-8.5, 23], [-8.5, 13], [-13, 8], [-15, 7.5], [-45, 7.5], [-51.5, 0], [-90, 0]];
/** 某个纬度上，日界线在 180° 经线往东多少度（着色用） */
/** 这一点在日界线的东边吗（dl：比 180° 经线往东多少度）。线会拐回来，同一纬度可能穿过几次，所以往西数穿过几次线 */
export const eastOfLine = (lat, dl) => { let n = 0; for (let i = 1; i < LINE.length; i++) { const [a, x] = LINE[i - 1], [b, y] = LINE[i]; if ((a > lat) === (b > lat)) continue; if (x + ((y - x) * (a - lat)) / (a - b) < dl) n++; } return n % 2 === 1; };
export const lineAt = (lat) => { let o = 0; for (let i = 1; i < LINE.length; i++) { const [a, x] = LINE[i - 1], [b, y] = LINE[i]; if (a === b) continue; const f = (a - lat) / (a - b); if (f >= 0 && f <= 1) { const v = x + (y - x) * f; if (Math.abs(v) >= Math.abs(o)) o = v; } } return o; };
/** 太阳照在哪条经线上（正午 12 点）：世界时 U 时 */
export const noonLon = (U) => norm((12 - U) * 15);
/** 几座城市（经纬度取整到十分之一度；都按时区的区时，不算夏令时）*/
export const CITIES = [
  { name: '东京', lat: 35.7, lon: 139.7 }, { name: '北京', lat: 39.9, lon: 116.4 }, { name: '莫斯科', lat: 55.8, lon: 37.6 },
  { name: '开罗', lat: 30.0, lon: 31.2 }, { name: '伦敦', lat: 51.5, lon: -0.1 }, { name: '华盛顿', lat: 38.9, lon: -77.0 },
];
/** 飞机的两头：夏威夷群岛最东边的大岛、日本冲绳（课本图 1.9） */
export const HAWAII = -155.5, JAPAN = 127.8;
