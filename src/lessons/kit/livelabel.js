// 会变的字：一块画布反复用（钟点一直在变，不能每变一次就存一张贴图）。
import * as THREE from 'three';
const F = '"PingFang SC", "Songti SC", sans-serif';
/** parts: [[字, 颜色, 粗细], …]；align 定锚点：0 左、0.5 中、1 右；paper：垫一块纸片（底下有课文时用），值是边的颜色 */
export function liveLabel(parent, hgt, { px = 60, width = 1000, align = 0.5, paper = null } = {}) {
  const c = document.createElement('canvas'); c.width = width; c.height = 96; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  s.scale.set((hgt * width) / 96, hgt, 1); s.renderOrder = 15; s.raycast = () => {}; s.visible = false; const u = (s.userData = { on: 0, want: 0, w: 0, key: '' }); parent.add(s);
  s.set = (parts) => {
    const key = JSON.stringify(parts); if (key === u.key) return s; u.key = key;
    g.clearRect(0, 0, width, 96); g.textBaseline = 'middle'; g.lineJoin = 'round'; let x = paper ? 34 : 14;
    if (paper) { let W = 56; for (const [t, , w = 600] of parts) { g.font = `${w} ${px}px ${F}`; W += g.measureText(t).width + 12; } g.fillStyle = 'rgba(255,253,246,0.96)'; g.strokeStyle = paper; g.lineWidth = 4; const r = 30, a = 4, b = W, c2 = 92; g.beginPath(); g.moveTo(a + r, a); g.arcTo(b, a, b, c2, r); g.arcTo(b, c2, a, c2, r); g.arcTo(a, c2, a, a, r); g.arcTo(a, a, b, a, r); g.closePath(); g.fill(); g.stroke(); }
    for (const [t, col, w = 600] of parts) { g.font = `${w} ${px}px ${F}`; if (!paper) { g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 12; g.strokeText(t, x, 50); } g.fillStyle = col; g.fillText(t, x, 50); x += g.measureText(t).width + 12; }
    u.w = (x + (paper ? 14 : 0)) / width; tex.needsUpdate = true; return s;
  };
  s.align = align;
  s.show = (on) => { u.want = on ? 1 : 0; return s; };
  s.tick = (dt) => { s.center.set(u.w * s.align, 0.5); u.on += (u.want - u.on) * Math.min(1, dt * 7); s.material.opacity = u.on; s.visible = u.on > 0.03; };
  return s;
}
/** 说一句话；手机上说明滚到看不见的地方去了，就把它带回来（学生正往下滑着按按钮，讲解在上面换了，要看得见） */
export function tell(ui, html, top = false) {          // top：总是把说明顶到最上面，让下面的图也露出来
  ui.status(html); if (innerWidth > 760 && innerHeight > 500) return; const el = document.querySelector('.now .status'); if (!el) return;
  let box = el.parentElement; while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement; if (!box) return;
  const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (top ? Math.abs(a.top - b.top - 10) > 6 : a.top < b.top + 4 || a.bottom > b.bottom) box.scrollTo({ top: box.scrollTop + a.top - b.top - 10, behavior: 'smooth' });
}
