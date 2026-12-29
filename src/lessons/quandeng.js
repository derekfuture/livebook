import * as T from 'three';
import { makeWindow, tilt } from './kit/quandengWindow.js';
import { makeInk, drawSource, drawMarks, red, gold } from './kit/quandengInk.js';
import {
  lessons,
  opening,
  answer,
  vertices,
  contacts,
  samples,
  judge,
  pickNames,
  groupTitles,
} from './kit/quandengStudies.js';
import { construction } from './kit/quandengConstruction.js';
import { sampleRack } from './kit/quandengTools.js';
import { draggable } from './kit/interact.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { lessonChecks } from './kit/quandengChecks.js';
import './kit/quandeng.css';

const inset = [-0.32, -0.82];
const dir = [0, Math.sin(tilt), Math.cos(tilt)];
const more = ['', '一', '两'];
const choose = '换你来定：另选三样，裁出来补得严吗？在完好那片上点三样。';
const short = '|答：最少量三样，还得选对，例如两边和它们的夹角。';
// What the student sees after dropping the piece cut from their own three measures.
const outcome = {
  small: '三个角都对，可大小不对，补不严：三个角只管形状，不管大小。|再选一次，点三样。',
  twin: 'AB、AC、∠B 拼得出两块，这回裁到了 D 那块，补不严。|再选一次，点三样。',
  'fit-ssa': '这三样只拼得出一块，补严了。|可两边和一边的对角不是每次都行：刚才 AB、AC、∠B 就拼出了两块。',
  sas: '补严了：两边和它们的夹角，C 只有一处。' + short,
  fit: '这三样也补严了。是不是每次都行，后面接着研究。' + short,
};
const chord = [523.25, 659.25, 783.99, 1046.5];
export default {
  id: 'quandeng',
  fig: '图14.2-1',
  title: '三角形全等的判定',
  flow: 'explore',
  ask: opening,
  need: '完好的玻璃不能拆，拆了铅条会散。只能在左上那片量。',
  conclusion: {
    page: 38,
    rect: [44, 491, 456, 652],
    crops: [
      { page: 38, rect: [44, 559, 456, 632] },
      { page: 39, rect: [64, 327, 480, 377] },
      { page: 40, rect: [44, 137, 356, 230] },
    ],
    quote:
      '满足上述六个条件中的一个或两个，△ABC与△A′B′C′不一定全等……两边和它们的夹角分别相等的两个三角形全等……两边和其中一边的对角分别相等的两个三角形不一定全等。',
    why: '底边对齐后，看第三个顶点能落在几处：两边和夹角，C 只有一处；两边和其中一边的对角，铜臂转出的圆弧和射线交在两处。',
    src: '人教版八年级上册，第32至34页。',
  },
  create({ aim, camera }) {
    let leaveMath = null;
    const group = new T.Group();
    const { face, blank, piece: cut, engrave, caustic, lightTime, turnPane } = makeWindow(group);
    const twin = cut([vertices[0], vertices[1], contacts[1]]);
    const ink = makeInk(face),
      { rack, dispose: disposeRack } = sampleRack(face);
    group.traverse((o) => {
      if (o.isMesh) o.userData.noFrame = true;
    });
    const envelope = new T.Mesh(
      new T.BoxGeometry(0.388, 0.211, 0.241),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    envelope.position.set(0, 0.109, 0.001);
    envelope.raycast = () => {};
    group.add(envelope);

    const S = { mode: 'lay', index: 0, done: false, picks: [], result: null };
    let ui, board, ledger, detail, answerRow, again, stage, wasCalm, caption;
    let aimTimer,
      dirty = true,
      cancelled = false,
      lastDraw = -Infinity;
    let drawUntil = 0,
      seated = -Infinity,
      flower = -Infinity,
      sampleAt = -Infinity,
      notes = 0;
    let reviewIndex = null,
      home,
      frontalAction,
      activeIndex = null,
      piece = null;
    const rows = new Map(),
      groups = new Map();
    const current = () => lessons[S.index];
    function say(line) {
      if (caption !== line) {
        engrave(line);
        caption = line;
      }
      ui.status(line.replace('|', '　'));
    }
    function redraw() {
      dirty = true;
      drawUntil = performance.now() + 750;
    }
    function tilted() {
      const u = stage?.user;
      return (
        stage?.viewChanged ||
        (u &&
          (Math.abs(u.cur.yaw) + Math.abs(u.cur.pitch) > 0.01 ||
            Math.abs(u.cur.zoom - 1) > 0.02 ||
            u.cur.pan.length() > 0.01))
      );
    }
    // Before laying a tile, sliding or turning: a turned view eases back to the front.
    function front() {
      if (!tilted()) return;
      aim(dir);
      stage.resetView();
    }
    const bench = construction(face, { say, done: discovery, redraw, cancelled: () => cancelled, front, tapped: () => !cancelled && offers().length && pick(offers()[0]) });
    function stop() {
      frontalAction = null;
      bench.clear();
      turnPane();
      flower = seated = sampleAt = -Infinity;
      blank.visible = twin.visible = false;
      blank.scale.setScalar(1);
      lightTime.value = -1;
      activeIndex = piece = null;
      redraw();
    }
    function faceFront(fn) {
      aim(dir);
      if (tilted()) {
        S.mode = 'align';
        stage.resetView();
        frontalAction = fn;
      } else fn();
    }
    // The measures the next case still lacks; the student takes one on the intact pane to go on.
    const offers = () =>
      S.mode === 'found' && reviewIndex === null && lessons[S.index + 1]
        ? lessons[S.index + 1].keys.filter((j) => !current().keys.includes(j))
        : [];
    function arrange(cards = [], open = false) {
      const next = offers();
      rack.forEach((r, j) => {
        const on = cards.includes(r.card);
        r.home(on, on, open || on || next.includes(j));
      });
      redraw();
    }
    // The page hands over each set of measures: they light on the whole pane and appear in the gap.
    function begin(review = false) {
      const item = current();
      stop();
      arrange(item.cards);
      sampleAt = performance.now();
      S.mode = 'lay';
      faceFront(() => {
        activeIndex = S.index;
        S.mode = 'build';
        sampleAt = performance.now();
        bench.start(item.id, review, review ? null : item.start);
      });
    }
    function record(item, withWhy = true) {
      if (!rows.has(item.id)) {
        let section = groups.get(item.group);
        if (!section) {
          section = document.createElement('section');
          section.className = 'qd-' + item.group;
          const h = document.createElement('h4');
          h.textContent = groupTitles[item.group];
          section.append(h);
          groups.set(item.group, section);
          ledger.append(section);
        }
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'qd-row';
        row.textContent = item.row;
        row.onclick = () => {
          if (S.done) replay(lessons.indexOf(item));
        };
        rows.set(item.id, row);
        section.append(row);
      }
      board.querySelector('.current')?.classList.remove('current');
      rows.get(item.id).classList.add('current');
      if (item.id === 'two') groups.get('loose').firstChild.textContent = '只量两样：都定不住，一样更不够';
      detail.textContent = withWhy ? item.why || '' : '';
      const body = ui.el.querySelector('.p-body');
      if (body && detail.offsetHeight)
        body.scrollTop += Math.max(
          0,
          detail.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom + 10,
        );
    }
    function discovery() {
      const item = current();
      S.mode = 'found';
      if (item.id === 'sas') {
        seated = performance.now();
        blank.visible = true;
        blank.position.set(0, 0, 0.048);
        sfx.clink({ freq: 670, gain: 0.059 });
        sfx.ding(1320, { gain: 0.064, decay: 0.6 });
      }
      record(item);
      if (item.id === 'ssa') {
        bench.point();
        if (reviewIndex === null) return startChoice();
      }
      say(item.next && reviewIndex === null ? item.found + '|' + item.next : item.found);
      if (reviewIndex === null) arrange(item.cards);
      redraw();
    }
    // The two lit triangles stay until the student's first pick.
    function startChoice() {
      S.mode = 'choose';
      S.picks = [];
      arrange([], true);
      say(lessons[4].found + '|' + choose);
    }
    function pick(j) {
      if (S.mode === 'found') {
        sfx.clink({ freq: 880, gain: 0.03 });
        S.index++;
        begin();
        return;
      }
      // Until the glass is moved, tapping a chosen measure again takes it back.
      if (S.mode === 'wrong' || S.mode === 'fit') {
        if (S.mode === 'wrong') S.picks = [];
        piece.visible = false;
        blank.scale.setScalar(1);
        piece = null;
        S.mode = 'choose';
      }
      if (S.mode !== 'choose') return;
      detail.textContent = '';
      if (activeIndex !== null) {
        bench.clear();
        activeIndex = null;
      }
      const at = S.picks.indexOf(j);
      if (at >= 0) S.picks.splice(at, 1);
      else S.picks.push(j);
      sfx.clink({ freq: 880 + 70 * S.picks.length, gain: 0.03 });
      arrange(
        S.picks.map((i) => samples[i]),
        true,
      );
      if (S.picks.length === 3) cutPiece();
      else say(S.picks.length ? '已选 ' + pickNames(S.picks) + '，再点' + more[3 - S.picks.length] + '样。' : choose);
    }
    function cutPiece() {
      S.result = judge(S.picks);
      piece = S.result === 'twin' ? twin : blank;
      blank.scale.setScalar(S.result === 'small' ? 0.84 : 1);
      piece.visible = true;
      piece.position.set(...inset, 0.084);
      S.mode = 'fit';
      sfx.clink({ freq: 520, gain: 0.035 });
      say('按 ' + pickNames(S.picks) + ' 裁好了。|把玻璃拖进缺口，补得严吗？');
      detail.textContent = '这一块的尺寸：' + S.picks.map((i) => samples[i].name + samples[i].value).join('，') + '。';
      redraw();
    }
    function wrong() {
      S.mode = 'wrong';
      piece.position.set(0, 0, 0.06);
      sfx.clink({ freq: 300, gain: 0.05 });
      say(outcome[S.result]);
      redraw();
    }
    // The one moment: equal marks light on all four panes together and light crosses the window.
    function finale() {
      S.mode = 'finale';
      piece.position.set(0, 0, 0.048);
      seated = flower = performance.now();
      notes = 0;
      lightTime.value = 0;
      sfx.clink({ freq: 670, gain: 0.06 });
      answerRow.hidden = again.hidden = false;
      board.classList.add('complete');
      board.querySelector('.current')?.classList.remove('current');
      detail.textContent = '';
      say(verdict());
      const body = ui.el.querySelector('.p-body');
      if (body)
        body.scrollTop += Math.max(0, answerRow.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom + 10);
      redraw();
    }
    const verdict = () => outcome[S.result === 'fit' && S.picks.filter((j) => j < 3).length === 2 ? 'sas' : S.result];
    // Touching the window after looking back at a row lights the whole window again.
    function relight() {
      stop();
      reviewIndex = null;
      S.mode = 'done';
      piece = blank;
      blank.visible = true;
      blank.position.set(0, 0, 0.048);
      arrange(S.picks.map((i) => samples[i]));
      lightTime.value = 2;
      board.querySelector('.current')?.classList.remove('current');
      detail.textContent = '';
      say(verdict());
    }
    function settle() {
      S.mode = 'done';
      S.done = true;
      lightTime.value = 2;
      ui.unlock();
      ui.need('');
      ui.fold(false);
      redraw();
    }
    function replay(index) {
      S.index = reviewIndex = index;
      begin(true);
      board.querySelector('.current')?.classList.remove('current');
      rows.get(current().id)?.classList.add('current');
      detail.textContent = current().why || '';
    }
    function fitter(obj) {
      return {
        obj,
        plane: 'xy',
        offset: 0.084,
        keepOffset: true,
        enabled: () => S.mode === 'fit' && piece === obj,
        hint: () => (S.mode === 'fit' ? '托住玻璃，拖进缺口' : ''),
        onStart() {
          home = obj.position.clone();
        },
        onDrag(p) {
          if (S.mode === 'fit' && p) obj.position.set(p.x, p.y, 0.084);
          redraw();
        },
        onEnd(moved) {
          if (S.mode !== 'fit') return;
          if (moved && !cancelled && Math.hypot(obj.position.x, obj.position.y) < 0.3) {
            if (S.result.startsWith('fit')) finale();
            else wrong();
          } else {
            obj.position.copy(home);
            if (moved) say('拖到缺口上，对准 A 角放下。');
          }
        },
      };
    }
    const fits = [fitter(blank), fitter(twin)];
    const picks = rack.map((r, j) => ({
      obj: r.pick,
      enabled: () => S.mode === 'choose' || S.mode === 'wrong' || (S.mode === 'fit' && S.picks.includes(j)) || offers().includes(j),
      hint: () => '点选 ' + r.card.name,
      onTap() {
        pick(j);
      },
    }));
    const api = draggable(face, [...bench.drags, ...fits], { taps: picks });
    const pointer = {
      ...api,
      down(ray, e) {
        if (S.done && S.mode !== 'done' && ray.intersectObject(face, true).length) {
          relight();
          return true;
        }
        return api.down(ray, e);
      },
      up(ray, e) {
        cancelled = e?.type === 'pointercancel';
        try {
          return api.up(ray, e);
        } finally {
          cancelled = false;
        }
      },
    };
    const cue = mathActionCue(camera, pointer, api, () =>
      S.mode === 'fit' ? piece : S.mode === 'build' ? bench.cue() : S.mode === 'found' && offers().length ? rack[offers()[0]].pick : null,
    );
    const cueLabel =
      document.querySelector('.math-action-cue:last-of-type') || document.querySelector('.math-action-cue');
    function reset() {
      stop();
      clearTimeout(aimTimer);
      cue.reset();
      reviewIndex = null;
      S.index = 0;
      S.done = false;
      S.picks = [];
      S.result = null;
      rows.clear();
      groups.clear();
      ledger.replaceChildren();
      ui.relock();
      ui.go(1);
      ui.fold(false);
      ui.need('');
      board.classList.remove('complete');
      detail.textContent = '';
      answerRow.hidden = again.hidden = true;
      begin();
      aim(dir);
    }
    const key = (e) => {
      if (!e.repeat && e.key.toLowerCase() === 'r') reset();
    };
    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.94,
      size: { w: 0.38, d: 0.28, h: 0.22 },
      view: { elev: 46, azim: 0, lookY: 0.32, frameMargin: 1.015 },
      pointer: cue.pointer,
      mount(u) {
        leaveMath = mathOwn(group);
        ui = u;
        stage = window.__lb?.stage;
        if (stage) {
          wasCalm = stage.calm;
          stage.calm = true;
          stage.rig.parallax.set(0, 0);
        }
        document.body.classList.add('qd-guiding');
        board = document.createElement('div');
        board.className = 'qd-board';
        ledger = document.createElement('div');
        ledger.className = 'qd-ledger';
        detail = document.createElement('p');
        detail.className = 'qd-detail';
        answerRow = document.createElement('p');
        answerRow.className = 'qd-answer';
        answerRow.textContent = answer;
        again = document.createElement('button');
        again.type = 'button';
        again.className = 'qd-again';
        again.textContent = '再来一遍';
        again.onclick = reset;
        board.append(ledger, detail, answerRow, again);
        u.controls.append(board);
        u.now?.classList.add('qd-now');
        reset();
        addEventListener('keydown', key);
        aimTimer = setTimeout(() => {
          if (!stage?.viewChanged) aim(dir);
        }, 700);
      },
      update() {
        const now = performance.now();
        if (frontalAction) {
          const u = stage.user.cur;
          stage.resetView();
          if (
            Math.abs(u.yaw) + Math.abs(u.pitch) < 0.014 &&
            Math.abs(u.zoom - 1) < 0.015 &&
            u.pan.length() < 0.01
          ) {
            const fn = frontalAction;
            frontalAction = null;
            fn();
          }
        }
        if (S.mode === 'finale') {
          const t = now - flower;
          lightTime.value = Math.min(2, t / 800);
          while (notes < chord.length && t >= notes * 70) {
            sfx.ding(chord[notes], { gain: 0.062, decay: 1.7 });
            notes++;
          }
          if (t > 1900) settle();
        }
        // Until the first pick, all six measures on the intact pane breathe as dashed outlines.
        const offering = S.mode === 'choose' || S.mode === 'wrong';
        const next = offers();
        const breathing = (S.mode === 'choose' && !S.picks.length) || next.length > 0;
        const moving = S.mode === 'finale' || now - seated < 950 || breathing;
        if ((dirty || now < drawUntil || moving) && now - lastDraw > 26) {
          ink.clear();
          const deciding = offering || ['fit', 'finale', 'done'].includes(S.mode);
          if (deciding) {
            ink.ctx.save();
            ink.ctx.globalAlpha = breathing ? 0.5 + 0.5 * Math.sin((now / 1600) * Math.PI) ** 2 : 1;
            if (offering) drawSource(ink, [], [], samples.filter((c, j) => !S.picks.includes(j)));
            ink.ctx.restore();
            // Letters on the intact pane only where the gap does not already name the same point.
            drawSource(ink, S.picks.map((j) => samples[j]), activeIndex === null ? [0, 1, 2] : [1]);
          } else drawSource(ink, lessons[activeIndex ?? S.index].cards);
          if (next.length) {
            ink.ctx.save();
            ink.ctx.globalAlpha = 0.45 + 0.55 * Math.sin((now / 1600) * Math.PI) ** 2;
            drawSource(ink, [], [], next.map((j) => samples[j]));
            ink.ctx.restore();
            drawSource(ink, [], [1, 2]);
          }
          ink.reveal(T.MathUtils.smoothstep(now - sampleAt, 0, 380));
          bench.draw(ink, now);
          ink.reveal(1);
          if (S.mode === 'wrong') {
            ink.tri(...vertices, red, true, 0.016);
            if (S.result === 'twin') ink.label(contacts[1], 'D', undefined, 0.08, 0.09);
          }
          // The loose piece is the same glass as the window; its cut edge is what makes it read.
          if (S.mode === 'fit' && piece) {
            const s = piece.scale.x,
              at = (q) => [piece.position.x + q[0] * s, piece.position.y + q[1] * s];
            const corners = piece === twin ? [vertices[0], vertices[1], contacts[1]] : vertices;
            ink.wash(...corners.map((q) => [at(q)[0] + 0.03, at(q)[1] - 0.045]), 'rgba(4,12,14,.4)');
            ink.wash(...corners.map(at), 'rgba(134,214,198,.46)');
            ink.tri(...corners.map(at), gold, false, 0.016);
          }
          if (now - seated < 340) {
            const fall = 1 - T.MathUtils.smoothstep(now - seated, 0, 200);
            blank.position.set(-0.027 * fall, -0.036 * fall, 0.048 + 0.022 * fall);
          }
          ink.seat(now - seated, true);
          if (S.mode === 'finale' || S.mode === 'done') drawMarks(ink, T.MathUtils.smoothstep(now - flower, 0, 450));
          ink.flush();
          if (now - sampleAt < 520)
            for (const r of rack)
              if (r.tag.visible) {
                r.tag.position.y = -0.94 + 0.3 * (1 - T.MathUtils.smoothstep(now - sampleAt, 0, 420));
              }
          dirty = false;
          lastDraw = now;
        }
        caustic.material.opacity = 0.77 + 0.07 * Math.sin(now * 0.00065);
        cue.update(S.mode + S.index + bench.phase + S.picks.length);
        if (cueLabel?.getAttribute('aria-hidden') === 'false') {
          const angle = bench.phase === 'endAngles';
          const right = parseFloat(cueLabel.style.left) + cueLabel.offsetWidth + 45 < innerWidth;
          cueLabel.classList.toggle('qd-hint-right', angle && right);
          cueLabel.classList.toggle('qd-hint-left', angle && !right);
        }
      },
      dispose() {
        leaveMath?.();
        stop();
        clearTimeout(aimTimer);
        if (stage) stage.calm = wasCalm;
        removeEventListener('keydown', key);
        cue.dispose();
        api.dispose();
        disposeRack();
        document.body.classList.remove('qd-guiding');
        ui?.now?.classList.remove('qd-now');
      },
      debug: {
        S,
        qa: lessonChecks({ S, bench, reset, rows, replay, current, picks, fit: () => fits.find((f) => f.obj === piece) }),
        // For real-pointer tests: the face plane and every grabbable or tappable object.
        parts: () => ({ face, rack, drags: [...bench.drags, ...fits], picks }),
      },
    };
  },
};
