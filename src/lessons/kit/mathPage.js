// The skeleton every math page shares (DESIGN-数学.md 第九节; docs/数学活页开工说明.md).
// It fixes what must be the same on every page, and nothing about how a page looks:
//   • 此刻那一句: at every waiting moment there is one, and it changes together with the picture and the
//     panel prompt (ui.status shows the same words). HOW it appears in the scene is the page's own design —
//     carved into a sundial's base, written on the water, printed along a model's front edge, projected on a
//     wall… The page passes a presenter `{ show(big, small), update?(), dispose?() }`; `inkStrip()` below is
//     one ready-made presenter (an ink strip with a fade), an option, not the default;
//   • 板书: headed rows growing in the left panel (the series' paper panel), in the textbook's words,
//     fractions stacked; once the lesson is done, a click on a row puts the scene back to that moment;
//   • R starts again; finish() writes the answer, unlocks the next tab (the reader opens it);
//   • QA helpers for tools/qa.mjs --flow.
//
// Usage (inside create()):
//   const page = mathPage({
//     question,                                         // the opening question, the board's first row
//     sentence: myPresenter,                            // how this world shows 此刻那一句
//     snapshot: () => JSON.parse(JSON.stringify(S)),    // copy of the page's state
//     restore: (snap) => { Object.assign(S, snap); redraw(); },
//     leash: 0.16,                                      // a flat figure: a missed grab turns it a little, then it straightens
//     onReset: () => { Object.assign(S, fresh()); ... },
//   });
//   mount(u) { page.mount(u); ... }   update() { page.update(); ... }   dispose() { page.dispose(); ... }
//   page.say('两段绳的和一直是 10。', '再拖一圈看看。')   // the finding or question, and what to do now
//   page.note('def', '椭圆的定义', '平面内与两个定点……')
//   page.finish('答：……')
import { afterReading } from '../../ui/pace.js';
import * as T from 'three';
import { drawCaption, mathText } from './richText.js';
import { sfx } from './audio.js';
import './archNotes.css';

// Fractions as the book prints them: 1/2, 3π/2, p/2, 1/a, 1/4a, c/a.
// A letter over a letter is a fraction, but metres per second stay on the line: m/s.
export const FRAC = /(\d*π|\d+|[a-ln-zA-Z])\/(\d+[a-zA-Z]?|[a-zA-Zω])/g;
const FR = (_, n, d) => `<span class="ac-fr"><span>${n}</span><span>${d}</span></span>`;
// {c|sin C}: a fraction whose parts are more than one letter or number.
// A bracket or stop right after a fraction stays on its line.
const glued = (html) => html.replace(/((?:<span class="ac-fr"><span>[^<]*<\/span><span>[^<]*<\/span><\/span>))([)）|\]，。；：、])/g, '<span style="white-space:nowrap">$1$2</span>');
export const fractions = (html) => glued(html.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, FR).replace(FRAC, FR)).replace(/′/g, '<span style="font-family:Times New Roman,serif">′</span>');

export function mathPage({ question, sentence, snapshot, restore, onReset, leash = 0 }) {
  let ui = null,
    board = null,
    lastHead = null,
    done = false,
    review = false,
    dead = false,
    shown = '';
  const timers = new Set(),
    rows = new Map();
  const later = (ms, fn, read) => {
    const id = (read ? afterReading : setTimeout)(() => {
      timers.delete(id);
      if (!dead) fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const clearTimers = () => {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  };

  // ---- 提示 + 此刻那一句: one call says both, at the same moment. ----
  function say(big, small = '') {
    const key = big + '|' + small;
    if (key === shown) return;
    shown = key;
    ui?.status(fractions(small ? big + (/，$/.test(big) ? '' : '　') + small : big));
    sentence?.show(big, small);
  }

  // ---- 板书 ----
  function note(id, head, html, comment = '') {
    if (rows.has(id) || !board) return;
    if (head !== lastHead) {
      const h = document.createElement('h4');
      h.textContent = head;
      h.className = id === 'q' ? 'ac-q' : '';
      board.append(h);
      lastHead = head;
    }
    const el = document.createElement('button');
    el.type = 'button';
    // The question already stands at the top of the panel, as on every page of the series: its row is kept, not shown.
    el.className = 'ac-row' + (id === 'q' ? ' ac-q' : /^(答|问题)$/.test(head) ? ' ac-plain' : '');
    el.innerHTML = fractions(html);
    const snap = snapshot ? snapshot() : null;
    rows.set(id, { el, snap });
    el.onclick = () => {
      if (!done || !snap) return;
      clearTimers();
      hand = null;
      review = true;
      restore?.(JSON.parse(JSON.stringify(snap)));
      for (const r of board.querySelectorAll('.ac-row')) r.classList.toggle('selected', r === el);
      say(comment || el.innerHTML);
    };
    board.append(el);
    const body = ui?.el?.querySelector('.p-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  // ---- Drags ----
  // Starting again, or looking back at a row, takes what is being dragged out of the hand: the rest of that
  // drag does nothing. `caught(on)` clicks once each time the dragged thing reaches its place.
  let hand = null,
    snapped = false;
  function held(d) {
    const { onStart, onDrag, onEnd, hint, enabled } = d;
    // Nothing to say about a thing that cannot be moved just now.
    if (typeof hint === 'string' && enabled) d.hint = () => (enabled() ? hint : '');
    return Object.assign(d, {
      onStart(p) {
        hand = d;
        snapped = false;
        onStart?.(p);
      },
      onDrag: (p) => p && hand === d && onDrag?.(p),
      onEnd(moved) {
        if (hand !== d) return;
        hand = null;
        onEnd?.(moved);
      },
    });
  }
  function caught(on, freq = 700) {
    if (on && !snapped) sfx.clink({ freq, gain: 0.04 });
    snapped = on;
    return on;
  }

  // ---- The ending and starting again ----
  function finish(answer) {
    done = true;
    note('answer', '答', answer);
    say(answer);
    board?.classList.add('complete');
    ui?.unlock();
    // The answer stays with the picture; the reader opens 对照课本 himself (DESIGN-数学 第八节).
    ui?.fold(false);
  }
  function reset() {
    clearTimers();
    hand = null;
    done = review = false;
    rows.clear();
    board?.replaceChildren();
    board?.classList.remove('complete');
    lastHead = null;
    shown = '';
    ui?.relock();
    ui?.go(1);
    ui?.fold(false);
    // The page clears its figure first, so the question's row remembers the opening.
    onReset?.();
    if (question) note('q', '问题', question);
  }
  // Taking hold of the figure again after looking back at a row.
  function resume() {
    if (!review) return;
    review = false;
    for (const r of board.querySelectorAll('.ac-row')) r.classList.remove('selected');
  }
  const key = (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key.toLowerCase() === 'r') reset();
  };

  // On a phone the camera stands further off, inside the desk's haze: the haze stays on the desk, off the figure.
  let clearAt = 0;
  function clearFog() {
    const lb = globalThis.__lb,
      now = performance.now();
    if (now < clearAt || !lb?.stage?.scene?.fog) return;
    clearAt = now + 500;
    const g = lb.live?.active?.inst?.group;
    if (!g || lb.stage.camera.position.distanceTo(g.getWorldPosition(new T.Vector3())) < lb.stage.scene.fog.near - 0.8) return;
    g.traverse((o) => {
      for (const x of [].concat(o.material || []))
        if (x.fog) {
          x.fog = false;
          x.needsUpdate = true;
        }
    });
  }

  // ---- QA helpers ----
  const qa = [];
  const check = (ok, msg) => {
    if (!ok) throw Error(msg);
  };
  const test = (name, run, wait = 0) => qa.push({ name, run, wait, scale: 1 });

  return {
    resume,
    later,
    clearTimers,
    held,
    caught,
    say,
    note,
    finish,
    reset,
    qa,
    test,
    check,
    get done() {
      return done;
    },
    get reviewing() {
      return review;
    },
    get saying() {
      return shown;
    },
    hasSentence: !!sentence,
    has: (id) => rows.has(id),
    rowCount: () => rows.size,
    mount(u) {
      ui = u;
      board = document.createElement('section');
      board.className = 'ac-board';
      u.controls.append(board);
      u.controls.closest('.p-step')?.classList.add('ac-lesson');
      addEventListener('keydown', key);
      document.body.classList.add('math-page');
      if (leash && window.__lb?.stage) window.__lb.stage.leash = leash;
      reset();
    },
    update() {
      sentence?.update?.();
      clearFog();
    },
    dispose() {
      dead = true;
      clearTimers();
      removeEventListener('keydown', key);
      document.body.classList.remove('math-page');
      if (leash && window.__lb?.stage) window.__lb.stage.leash = 0;
      sentence?.dispose?.();
    },
  };
}

// One ready-made presenter for 此刻那一句: an ink strip lying on (or standing at) some face of the model,
// big line and small line, fractions stacked, fading out and in when it changes. Use it only when it suits
// this world; the strip's place, size, ink and plate are this page's choices.
export function inkStrip({ parent, position, rotation, width = 1, ink = '#26231f', soft = '#4a4741', halo = 'rgba(246,250,252,0.85)', background = null, italic = null }) {
  const W = 2048,
    Hh = 300;
  const mat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
  const strip = new T.Mesh(new T.PlaneGeometry(1, 1), mat);
  strip.renderOrder = 9;
  strip.raycast = () => {};
  strip.userData.noFrame = true;
  if (position) strip.position.copy(position);
  if (rotation) strip.rotation.copy(rotation);
  strip.scale.set(width, (width * Hh) / W, 1);
  parent.add(strip);
  let fadeAt = -Infinity,
    next = null;
  function paint(big, small) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = Hh;
    const g = c.getContext('2d');
    if (background) {
      g.fillStyle = background;
      const r = 70;
      g.beginPath();
      g.moveTo(r, 8);
      g.arcTo(W - 8, 8, W - 8, Hh - 8, r);
      g.arcTo(W - 8, Hh - 8, 8, Hh - 8, r);
      g.arcTo(8, Hh - 8, 8, 8, r);
      g.arcTo(8, 8, W - 8, 8, r);
      g.closePath();
      g.fill();
    }
    // A sentence on its own has the whole strip, for two rows if it needs them; with a second line, half of it.
    const line = (text, y, size, color, h = 150, two = size) => {
      if (!text) return;
      const sub = document.createElement('canvas');
      sub.width = W;
      sub.height = h;
      drawCaption(sub.getContext('2d'), text, W, h, { size, two, margin: 120, color, frac: FRAC, italic, family: '"Songti SC","STSong","Times New Roman",serif', weight: 600 });
      g.save();
      g.shadowColor = halo;
      g.shadowBlur = 14;
      g.drawImage(sub, 0, y - h / 2);
      g.restore();
      g.drawImage(sub, 0, y - h / 2);
    };
    if (small) line(big, 108, 100, ink, 150, 62);
    else line(big, 150, 100, ink, Hh, 86);
    line(small, 226, 58, soft);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  // On a narrow screen the strip draws in and moves left, so that the 反馈 button never covers its end.
  let fitAt = 0;
  const home = strip.position.clone(),
    edge = new T.Vector3();
  function fit(now) {
    fitAt = now;
    const cam = globalThis.__lb?.stage?.camera,
      box = document.querySelector('.feedback-entry')?.getBoundingClientRect();
    if (!cam || !box?.width) return;
    strip.position.copy(home);
    strip.scale.set(width, (width * Hh) / W, 1);
    strip.updateWorldMatrix(true, false);
    const at = (x) => ((edge.set(x, 0, 0).applyMatrix4(strip.matrixWorld).project(cam).x + 1) * innerWidth) / 2;
    const l = at(-0.47),
      r = at(0.47),
      right = box.left - 6;
    if (r <= right || r <= l) return;
    const panel = document.getElementById('panel')?.getBoundingClientRect(),
      left = innerWidth > 760 && panel?.width ? panel.right + 8 : 8,
      k = Math.min(1, (right - left) / (r - l)),
      mid = Math.min((l + r) / 2, right - (k * (r - l)) / 2);
    strip.scale.multiplyScalar(k);
    strip.position.x += ((mid - (l + r) / 2) / (r - l)) * 0.94 * width;
  }
  function paintNow(big, small) {
    mat.map?.dispose();
    mat.map = paint(big, small);
    mat.needsUpdate = true;
    fadeAt = performance.now();
  }
  return {
    mesh: strip,
    show(big, small) {
      // Plain text for the canvas: the panel gets HTML, the strip gets words.
      const plain = (h) => {
        if (!/[<&]/.test(h || '')) return String(h || '');
        const el = document.createElement('div');
        el.innerHTML = h.replace(/<br>/g, ' ');
        return mathText(el);
      };
      if (mat.opacity > 0.05) {
        next = [plain(big), plain(small)];
        fadeAt = -performance.now();
      } else paintNow(plain(big), plain(small));
    },
    update() {
      const now = performance.now();
      if (now - fitAt > 400) fit(now);
      if (fadeAt < 0) {
        const t = (now + fadeAt) / 180;
        mat.opacity = Math.max(0, 1 - t);
        if (t >= 1 && next) {
          const [b, s] = next;
          next = null;
          paintNow(b, s);
        }
      } else mat.opacity = Math.min(1, (now - fadeAt) / 220);
    },
    dispose() {
      parent.remove(strip);
      strip.geometry.dispose();
      mat.map?.dispose();
      mat.dispose();
    },
  };
}
