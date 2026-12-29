export const half = '<span class="zw-fr"><span>1</span><span>2</span></span>';
export const definition = '连接三角形两边中点的线段叫作三角形的中位线。';
export const theorem = '三角形的中位线平行于三角形的第三边，并且等于第三边的一半。';
export const ask = '隔着水塘，绳子拉不过去，只在岸上量，能知道 B、C 相距多远吗？';
export const conjecture = '我们猜想：DE∥BC，DE＝' + half + 'BC。';
export const prompts = {
  opening: ask,
  takeD: '沿 AB 拖动绳头，哪里能把它分成一样长的两段？',
  takeE: '在 AC 上也找出这样的点。',
  compare: '把金绳旁的淡色图线移到 BC 上，从 B 起能铺多长？',
  join: '在图上再移一段 DE，接到第一段末端，看能否到 C。',
  station: '沿岸左右、远近拖动测站 A，看看 DE 的方向和长度怎样变化。',
  turn: '为什么总是这样？按住三角形 ADE，绕 E 转半圈，让 A 落到 C。',
  sideBD: '那 CF 和 BD 呢？把图上的 CF 平移到 BD 上比一比。',
  sideBC: 'DF 是两段 DE。把它平移到 BC 上，E 会落在哪里？',
  measure: '回到岸上，点金绳 DE 量一量：两根桩相距多少米？',
  done: '三角形还有别的中位线吗？点 BC 的中点 G。',
};
// What the sign says at the landing: short, because the board keeps the full reason.
export const landed = {
  turn: '对角线互相平分，ADCF 是平行四边形：CF 和 DA 平行且相等。',
  sideBD: 'AD＝DB，所以 CF 和 BD 也平行且相等，DBCF 是平行四边形。',
};
export const proofLines = {
  turn: 'EF＝DE，AE＝EC，对角线互相平分，所以四边形 ADCF 是平行四边形，CF∥DA，CF＝DA。',
  sideBD: 'D 是 AB 的中点，AD＝DB，所以 CF∥BD，CF＝BD。一组对边平行且相等，四边形 DBCF 是平行四边形。',
  sideBC: '平行四边形的对边平行且相等，所以 DF∥BC，DF＝BC。',
  three: '一个三角形有三条中位线：DE、DG、EG。',
  median: '中线 AG 连的是顶点和对边的中点，中位线连的是两边的中点，不是一种线。',
  theorem: 'DE＝' + half + 'DF＝' + half + 'BC，DE∥BC。',
};
const colors = { DE: 'gold', EF: 'gold', BC: 'blue', CF: 'teal', DA: 'teal', BD: 'teal' };
function boardInk(html) {
  return html.replace(/\b(DE|EF|BC|CF|DA|BD)\b/g, name => '<i class="' + colors[name] + '">' + name + '</i>');
}
export function notebook(ui, onPose) {
  const el = document.createElement('div'),
    caption = document.createElement('div');
  el.className = 'zw-board';
  caption.className = 'zw-caption';
  ui.controls.append(el);
  document.body.append(caption);
  const entries = [];
  let lastSection = '', open = false;
  function add(section, html, snapshot) {
    if (section !== lastSection) {
      const h = document.createElement('h4');
      h.textContent = section;
      el.append(h);
      lastSection = section;
    }
    const row = document.createElement('button');
    row.type = 'button';
    row.disabled = !open;
    row.innerHTML = boardInk(html);
    el.append(row);
    entries.push({ row, snapshot });
    row.onclick = () => {
      for (const e of entries) e.row.classList.toggle('selected', e.row === row);
      onPose(snapshot, html);
    };
    if (el.childElementCount > 3) row.scrollIntoView({ block: 'nearest' });
  }
  return {
    add,
    caption,
    clearSelection() {
      for (const { row } of entries) row.classList.remove('selected');
    },
    ready() {
      open = true;
      for (const { row } of entries) row.disabled = false;
    },
    clear() {
      el.textContent = '';
      entries.length = 0;
      lastSection = '';
      open = false;
    },
    dispose() {
      caption.remove();
      el.remove();
    },
  };
}
