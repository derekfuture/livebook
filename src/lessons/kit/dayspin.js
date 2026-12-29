// 地球自转的算法和“站在地上看”的那块地面（七上 第 21—23 页）。tools/geo/dayspin_check.mjs 核对算法。
// U：世界时（小时，可以一直加下去）。按春分、秋分画：太阳直射赤道，各地地方时 6 点日出、18 点日落。
export const D2R = Math.PI / 180;
export const BJ = { name: '北京', who: '林林', lat: 39.9, lon: 116.4, zone: 8 }, NY = { name: '纽约', who: '妈妈', lat: 40.7, lon: -74.0, zone: -5 };
/** 地方时（决定太阳在天上哪里）和钟表上的时间（当地用的标准时间，不算夏令时） */
export const solar = (U, c) => U + c.lon / 15;
export const watch = (U, c) => U + c.zone;
export const hod = (h) => ((h % 24) + 24) % 24;
/** 站在地上看太阳：x 向东，y 向上，z 向南 */
export const sunLocal = (t, lat) => { const H = (t - 12) * 15 * D2R, p = lat * D2R; return [-Math.sin(H), Math.cos(H) * Math.cos(p), Math.cos(H) * Math.sin(p)]; };
export const word = (h) => { h = hod(h); return h < 5 ? '凌晨' : h < 8 ? '早晨' : h < 11 ? '上午' : h < 13 ? '中午' : h < 17 ? '下午' : h < 19 ? '傍晚' : '晚上'; };
export const greet = (h) => { h = hod(h); return h < 8 ? '早上好' : h < 11 ? '上午好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好'; };
export const clock = (h) => { const m = Math.round(hod(h) * 6) * 10 % 1440, H = Math.floor(m / 60); return `${word(m / 60)} ${H > 12 ? H - 12 : H}:${String(m % 60).padStart(2, '0')}`; };
/** 醒着的时候：早 6:30 到晚 9:30（示意的作息） */
export const awake = (h) => { h = hod(h); return h >= 6.5 && h < 21.5; };
