// 土壤活页的页面核对（要先开着开发服务器）：LB_PORT=5189 node tools/geo/soil_page_check.mjs
// 把右边那根土柱依次设成三种气候，从 0 到 1200 年每 5 年停一下，看画面和文字对不对得上：
//   土柱上写的各层名字——有这一层（半厘米以上）才写、有了就写（或者上面几层加起来不到 6 厘米时合成“上面几层都很薄”）；
//   读数里有没有淋溶层、提示里说没说“分出了淋溶层和淀积层”，都和这一层实际有没有一致；
//   再打印 0 年换条件、开垦 0—100 年、拖回开垦以前、时间走到头再走时的提示和名字，供人看。
import { requireTool } from '../qa-deps.mjs';
const { chromium } = requireTool('playwright-core');
const b = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
await p.goto(`http://127.0.0.1:${process.env.LB_PORT || 5188}/?book=dili-bx1#live=soil`, { waitUntil: 'load' });
await p.waitForFunction(() => window.__lb?.live?.active?.inst, null, { timeout: 30000 }); await p.waitForTimeout(3500);
await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.includes('开始动手'))?.click()); await p.waitForTimeout(1500);
const res = await p.evaluate(() => {
  const D = __lb.live.active.inst.debug, TH = 0.005, bad = [], status = () => [...document.querySelectorAll('*')].find((e) => e.children.length < 8 && /^(过了 \d+ 年。|两根土柱，现在|.{0,60}过了 \d+ 年。)/.test(e.textContent.trim()) && e.textContent.length < 900 && !/厚度是示意/.test(e.textContent))?.textContent || '';
  const order = ['coldwet', 'hotwet', 'dryhot'];
  for (const cl of order) {
    D.resetAll(); while (D.S.u[1].climate !== cl) D.cycle(1, 'climate');
    for (let t = 0; t <= 1200; t += 5) {
      D.setT(t); const U = D.cols[1], pr = U.p, names = U.names.filter((n) => n.l.visible).map((n) => n.text), merged = names.includes('上面几层都很薄');
      const want = { 有机层: pr.O >= TH, 腐殖质层: pr.A >= TH, 淋溶层: pr.E >= TH, 淀积层: pr.B >= TH };
      for (const [k, on] of Object.entries(want)) { const has = names.includes(k); if (has && !on) bad.push(`${cl} ${t}年：写了“${k}”，其实还没有`); if (!has && on && !merged) bad.push(`${cl} ${t}年：有${k}（${(pr[{ 有机层: 'O', 腐殖质层: 'A', 淋溶层: 'E', 淀积层: 'B' }[k]] * 100).toFixed(1)}厘米）却没写名字`); }
      if (merged && pr.O + pr.A + pr.E + pr.B >= 0.06) bad.push(`${cl} ${t}年：合成了“上面几层都很薄”，其实共 ${((pr.O + pr.A + pr.E + pr.B) * 100).toFixed(1)} 厘米`);
      if (!names.includes('母质层') || !names.includes('母岩层')) bad.push(`${cl} ${t}年：缺母质层或母岩层的名字`);
      const read = document.querySelector('.read-out').innerText, st = status();
      if (pr.E >= TH !== /淋溶层 [\d.]+、淀积层/.test(read.split('右边这根')[1] || '')) bad.push(`${cl} ${t}年：读数里淋溶层和实际不一致`);
      if (/分出了淋溶层和淀积层/.test(st) && !(D.cols[0].p.E >= TH || pr.E >= TH)) bad.push(`${cl} ${t}年：提示说分出了淋溶层，其实没有`);
      if (!/分出了淋溶层和淀积层|右边这根已经|左边这根已经/.test(st) && pr.E >= TH && D.cols[0].p.E >= TH) bad.push(`${cl} ${t}年：两根都有淋溶层，提示没说`);
    }
  }
  // 0 年换条件；开垦
  D.resetAll(); D.cycle(0, 'climate'); const s0 = status(); D.cycle(1, 'veg'); const s1 = status();
  D.resetAll(); D.setT(600); D.clear(1); const out = []; for (const dt of [0, 5, 20, 50, 100]) { D.setT(600 + dt); const U = D.cols[1]; out.push(`${dt}年 名字:${U.names.filter((n) => n.l.visible).map((n) => n.text).join('/')} 读数:${(document.querySelector('.read-out').innerText.split('右边这根')[1] || '').slice(0, 70).replace(/\n/g, ' ')}`); }
  D.setT(500); const s2 = status(); D.setT(1200); D.setPlay(true); const s3 = status(); D.setPlay(false); D.resetAll();
  return { bad: bad.slice(0, 30), nbad: bad.length, s0, s1, out, s2: s2.slice(0, 60), s3: s3.slice(0, 60) };
});
console.log('不一致', res.nbad, res.bad); console.log('0年换气候:', res.s0.slice(0, 140)); console.log('0年换没有植被:', res.s1.slice(0, 170)); console.log(res.out.join('\n')); console.log('拖回开垦以前:', res.s2); console.log('到头再走:', res.s3);
await p.waitForTimeout(1500); console.log('控制台报错：', errs.length ? [...new Set(errs)] : '无'); await b.close(); process.exit(res.nbad || errs.length ? 1 : 0);
