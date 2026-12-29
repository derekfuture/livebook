// 小屏（手机竖着、横着）：画面里放不下一排按钮，会互相盖住。小屏上把它们挪进侧栏，一样的字、一样的作用；大屏照旧点画面里的。
import { h } from '../../ui/Panel.js';
export const small = () => innerWidth <= 760 || innerHeight <= 500;
/** 手机竖着：角上的地球离模型近，云收窄、往左让一点，不碰到它 */
export const cloudAside = (mesh, half) => { const up = innerWidth <= 760 && innerWidth < innerHeight; mesh.scale.x = up ? 0.74 : 1; mesh.position.x = up ? (half ? -0.1 : -0.036) : 0; };
/** rows：[[这一行的名字, [画面里的按钮…]]…]；also：侧栏里本来就有的，小屏上只收起来。每帧调一次 sync()，横竖屏转过来也跟着变 */
export function smallPick(rows, also = []) {
  const all = rows.flatMap(([, t]) => t), made = [], el = h('div', { style: 'margin:2px 0 12px' }, rows.map(([name, ts]) => h('div', { style: 'margin-bottom:8px' }, [name && h('div', { style: 'font-size:13px;opacity:.75;margin-bottom:4px' }, name), h('div', { class: 'btn-row' }, ts.map((t) => { const b = h('button', { class: 'go ghost', onclick: () => t.el.click() }); made.push([t, b]); return b; }))].filter(Boolean))));
  let was = null; const sync = () => {
    const s = small(); if (s !== was) { was = s; el.hidden = !s; for (const t of [...all, ...also]) t.el.style.display = s ? 'none' : ''; } if (!s) return;
    for (const [t, b] of made) { const x = t.el.innerHTML; if (b._t !== x) { b._t = x; b.innerHTML = x.replace('<i>', '<i style="opacity:.62;font-weight:400;margin-left:3px">'); } const v = t.visible ? '' : 'none', o = t.el.style.filter ? '0.45' : ''; if (b.style.display !== v) b.style.display = v; if (b.style.opacity !== o) b.style.opacity = o; }
  };
  sync(); return { el, sync };
}
