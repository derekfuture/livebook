// 画布上的模糊。浏览器自带 ctx.filter 的（Chrome、Edge、Firefox）用自带的，快；
// Safari 没有（iPhone、iPad 上所有浏览器都是它的内核）：不报错，但画出来永远是清楚的，所以自己算。两边画面对过，看不出差别。
// 改了用到模糊的课，两边都要看：Chrome 里先 delete CanvasRenderingContext2D.prototype.filter 再打开，走的就是自己算的这一套。
const NATIVE = 'filter' in CanvasRenderingContext2D.prototype;

// 自己算：三遍盒式模糊接起来约等于高斯模糊，sigma 和 'blur(…px)' 是同一个意思；糊得越多就在越小的尺寸上算，糊掉的细节本来就看不见。
let a = new Float32Array(0), b = a;

// 横着糊一遍，转个方向写出去：连着做两次，就是横竖各一遍
function box(from, to, w, h, r) {
  const k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const o = y * w * 4;
    let s0 = 0, s1 = 0, s2 = 0, s3 = 0;
    for (let i = 0; i <= r && i < w; i++) { const p = o + i * 4; s0 += from[p]; s1 += from[p + 1]; s2 += from[p + 2]; s3 += from[p + 3]; }
    for (let x = 0; x < w; x++) {
      const q = (x * h + y) * 4, n = x + r + 1, l = x - r;
      to[q] = s0 * k; to[q + 1] = s1 * k; to[q + 2] = s2 * k; to[q + 3] = s3 * k;
      if (n < w) { const p = o + n * 4; s0 += from[p]; s1 += from[p + 1]; s2 += from[p + 2]; s3 += from[p + 3]; }
      if (l >= 0) { const p = o + l * 4; s0 -= from[p]; s1 -= from[p + 1]; s2 -= from[p + 2]; s3 -= from[p + 3]; }
    }
  }
}

/** 把 paint(c) 在 w×h 里画的东西糊上 sigma 像素，得到一张图；put(g, x, y) 按原大小放上去，g 的变换、透明度、混合方式照样起作用。
 *  图不变时留着它反复 put，不用重算。canvas：接着用上一张的画布；k：缩小几倍来算。
 *  paint 直接画在缩小的画布上：别用 shadowBlur（它不跟着缩），能直接画的不要先画到另一张大画布再搬过来（慢）。 */
export function blurred(sigma, w, h, paint, canvas = document.createElement('canvas'), k = Math.max(1, sigma / 2.5)) {
  if (NATIVE) {
    canvas.width = Math.ceil(w); canvas.height = Math.ceil(h);
    paint(canvas.getContext('2d'));
    return { canvas, put(g, x, y) { g.save(); g.filter = `blur(${sigma}px)`; g.drawImage(canvas, x, y); g.restore(); } };
  }
  const soft = sigma >= 0.3, m = soft ? Math.ceil(sigma * 3) : 0;
  const W = canvas.width = Math.ceil((w + 2 * m) / k), H = canvas.height = Math.ceil((h + 2 * m) / k), n = W * H * 4;          // 重设大小就是清空
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingQuality = 'high';
  c.setTransform(1 / k, 0, 0, 1 / k, m / k, m / k);
  paint(c);
  if (soft) {
    const im = c.getImageData(0, 0, W, H), d = im.data;
    if (a.length < n) { a = new Float32Array(n); b = new Float32Array(n); }
    for (let i = 0; i < n; i += 4) { const t = d[i + 3] / 255; a[i] = d[i] * t; a[i + 1] = d[i + 1] * t; a[i + 2] = d[i + 2] * t; a[i + 3] = d[i + 3]; }          // 先乘上透明度，边上才不会发黑
    const s = (sigma / k) ** 2;
    let lo = Math.floor(Math.sqrt(4 * s + 1)); if (lo % 2 === 0) lo--;
    const small = Math.round((12 * s - 3 * lo * lo - 12 * lo - 9) / (-4 * lo - 4));          // 三遍里有几遍用窄的
    for (let i = 0; i < 3; i++) { const r = ((i < small ? lo : lo + 2) - 1) / 2; if (r > 0) { box(a, b, W, H, r); box(b, a, H, W, r); } }
    for (let i = 0; i < n; i += 4) { const t = a[i + 3] / 255 || 1; d[i] = a[i] / t; d[i + 1] = a[i + 1] / t; d[i + 2] = a[i + 2] / t; d[i + 3] = a[i + 3]; }
    c.putImageData(im, 0, 0);
  }
  return { canvas, put(g, x, y) { const was = g.imageSmoothingQuality; g.imageSmoothingQuality = 'high'; g.drawImage(canvas, x - m, y - m, W * k, H * k); g.imageSmoothingQuality = was; } };
}

let once;
/** 糊完马上画到 g 的 (x, y)，不留着。paint 里只画一笔（自带的滤镜是一笔一笔糊的）；要画好几笔的用 blurred。 */
export function drawBlurred(g, sigma, x, y, w, h, paint) {
  if (NATIVE || sigma < 0.3) { g.save(); if (NATIVE) g.filter = `blur(${sigma}px)`; g.translate(x, y); paint(g); g.restore(); return; }
  once ||= document.createElement('canvas');
  blurred(sigma, w, h, paint, once).put(g, x, y);
}
