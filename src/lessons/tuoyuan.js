// 选择性必修第一册 3.1.1 · 从一声回波到一整条等声程线。第 105–107 页。
import * as T from 'three';
import { draggable } from './kit/interact.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import { envTick } from './kit/type.js';
import { makePlotter } from './kit/echoScene.js';
import { diagram, mark } from './kit/echoDiagram.js';
import { PI, TAU, distance, between, datum, sample, meter, unfoldAt, sweep, sweepRadii, polar } from './kit/echoMath.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathPage, fractions } from './kit/mathPage.js';
import { boardRoot } from './kit/richText.js';
import './kit/echoNotes.css';

const opening = '同样的回波用时，潜艇可能在哪里？';
const fr = (n, d) => '<span class="ac-fr"><span>' + n + '</span><span>' + d + '</span></span>';
const eq = (a, b, x = 'x', y = 'y') => '<span class="ec-eq">' + fr(x + '²', a) + ' + ' + fr(y + '²', b) + ' = 1</span>';
const warm = (s) => '<span class="ec-g">' + s + '</span>',
  cool = (s) => '<span class="ec-b">' + s + '</span>';
const radical = boardRoot;
const l = warm(radical('(x + c)² + y²')),
  r = cool(radical('(x − c)² + y²'));
const xForm = eq('a²', 'b²'),
  yForm = eq('a²', 'b²', 'y', 'x'),
  example = eq('10', '6');
const f1 = warm('F₁'),
  f2 = cool('F₂');
const given = 'M(5/2, −3/2)';
const definition =
  '我们把平面内与两个定点 ' +
  f1 +
  '，' +
  f2 +
  ' 的距离的和等于常数（大于 |F₁F₂|）的点的轨迹叫做<b>椭圆</b>。' +
  '<br>焦点 ' +
  f1 +
  '，' +
  f2 +
  '。焦距 2c，半焦距 c。';
const roots = l + ' + ' + r + ' = 2a';
const derive =
  f1 +
  '(−c, 0)，' +
  f2 +
  '(c, 0)，M(x, y)' +
  '<br>' +
  roots +
  '<br>移项平方　a² − cx = a' +
  cool('|MF₂|') +
  '<br>再平方　(a² − cx)² = a²[(x − c)² + y²]' +
  '<br>整理得　(a² − c²)x² + a²y² = a²(a² − c²)' +
  '<br>a > c > 0，两边同除以 a²(a² − c²)　' +
  eq('a²', 'a² − c²');
const horizontal =
  'b = |PO| = ' + radical('a² − c²') + '，a ＞ b ＞ 0' + '<br>焦点 (±c, 0)　' + xForm + '<br>反过来，方程的每个解代回去，|MF₁| = a + ' + fr('cx', 'a') + '，|MF₂| = a − ' + fr('cx', 'a') + '，和为 2a：都在椭圆上。';
const vertical = '焦点 (0, ±c)　' + yForm;
const result = '<span class="ec-prefix">答：</span>整条椭圆 ' + example + ' 上都有可能。';
const answer = result + '<br>两站 (±2, 0)，经过 <span class="ec-eq">' + fractions(given) + '</span>。';
const squareReading = ['|MF₁|² = (2a − |MF₂|)²', '两边展开，消掉共有的 y²，剩下什么？点重叠的方块对一对。'];
const cancelReading = ['4cx = 4a² − 4a|MF₂|，即 a² − cx = a|MF₂|。', '两边再平方，会得到什么？算好了，点青色方块对一对。'];
const lengthReading = [given + ' 到 (±2, 0) 各多远？', '总程 2a 是多少？a²、b² 呢？算好了，点这条尺对一对。'];
const model = '潜艇与两站同深，声速已知且恒定，声沿直线传播，只计一次散射。';
const start = 1.04;
const fresh = () => ({
  step: 'circle',
  theta: start,
  from: start,
  low: start,
  high: start,
  c: 0,
  origin: null,
  angle: 0,
  unfold: 0,
  carry: null,
  cursor: 0,
  lo: 0,
  hi: 0,
  known: false, // the total length has been worked out
  far: false, // the stations have been pulled too far apart once
});
const clamp = T.MathUtils.clamp;
const xy = (p) => [p.x, p.y];

export default {
  id: 'tuoyuan',
  fig: '声呐定位',
  title: '椭圆及其标准方程',
  flow: 'explore',
  ask: model + '<br>' + opening,
  conclusion: {
    page: 109,
    rect: [65, 520, 541, 627],
    crops: [
      { page: 109, rect: [65, 519, 542, 626] },
      { page: 110, rect: [53, 53, 539, 180] },
      { page: 110, rect: [53, 181, 539, 354] },
      { page: 110, rect: [53, 356, 539, 607] },
      { page: 110, rect: [53, 611, 539, 771] },
      { page: 111, rect: [65, 53, 540, 247] },
      { page: 111, rect: [67, 253, 539, 522] },
      { page: 111, rect: [67, 536, 539, 770] },
    ],
    quote: '我们把平面内与两个定点 F₁，F₂ 的距离的和等于常数（大于 |F₁F₂|）的点的轨迹叫做椭圆。',
    why:
      '反过来，从方程解出 y² 代进 |MF₁|，根号里正好是 (a + ' +
      fr('cx', 'a') +
      ')²。方程的解都有 |x| ≤ a，而 c ＜ a，括号里是正数，所以 |MF₁| = a + ' +
      fr('cx', 'a') +
      '。同样 |MF₂| = a − ' +
      fr('cx', 'a') +
      '，和为 2a：方程的每个解都在椭圆上。<br><br>' +
      model +
      '同样的用时给出同样的距离和。两站在 (±2, 0)，已知这次回波经过 ' +
      fractions(given) +
      '。两段声程之和是 2√10，故 a² = 10，b² = 10 − 4 = 6。把两段声程作为两圆的半径，每个交点都在这条椭圆上，反过来，椭圆上的每一点也给出这样一对半径。' +
      result,
    src: '人教 A 版选择性必修第一册，第 105 至 107 页。海图为示意图，图中小数为近似值。标定坐标取自第 107 页。',
  },
  create({ camera }) {
    let leaveMath = null;
    const group = new T.Group(),
      m = makePlotter(group),
      { draw, items: I } = diagram(m);
    const S = fresh();
    let ui, stage, wasCalm;
    let dirty = true,
      interrupted = false;
    // The picture runs to a stop and waits there until the student has worked out the next line (DESIGN-数学 第八节).
    let passed = 0,
      breath = 0;
    const stops = () => (page.done || page.reviewing ? [] : S.step === 'proof' ? [1640, 4650] : S.step === 'straight' && S.unfold === 1 ? [600] : []);
    const waitingFor = () => (passed < stops().length && now - since >= stops()[passed] - 1 ? S.step : null);
    let now = 0,
      since = 0,
      beatAt = -Infinity,
      last = 0,
      lastDraw = -Infinity;
    const page = mathPage({
      question: opening + '<br>同深、匀速直线传播，只计一次散射。',
      sentence: m.sentence,
      leash: 0.16,
      // The kit writes the opening question before it calls onReset.
      snapshot: () => (page.rowCount() ? JSON.parse(JSON.stringify(S)) : fresh()),
      restore(snap) {
        settle(snap);
      },
      onReset() {
        settle(fresh());
        page.say('收发站分开，还会画出圆吗？', '试拖潜艇，再把中央探头往外拉，能拉多远？');
      },
    });
    function settle(state) {
      interrupted = true;
      cue.pointer.up(null, { type: 'pointercancel' });
      cue.reset();
      interrupted = false;
      passed = 0;
      Object.assign(S, state);
      now = 0;
      since = beatAt = lastDraw = -Infinity;
      last = performance.now();
      stage.resetView();
      dirty = true;
      draw(S, now);
    }
    function enter(name) {
      S.step = name;
      since = now;
      passed = 0;
      dirty = true;
      if (stage.viewChanged) stage.resetView();
    }
    function tick() {
      sfx.clink({ freq: 660, gain: 0.023 });
    }
    // Caught: the figure takes its exact place under the hand, with one click.
    let held = false;
    function hold(on) {
      if (on && !held) tick();
      held = on;
      return on;
    }
    function beat(freq) {
      beatAt = now;
      sfx.ding(freq, { gain: 0.062, decay: 1.15 });
      sfx.ding(freq * 1.5, { gain: 0.032, decay: 1.32 });
    }

    const drags = [];
    function drag(obj, states, hint, move, end) {
      let startStep, grip;
      const d = {
        obj,
        plane: 'xy',
        offset: 0.03,
        enabled: () => !interrupted && (S.step === 'done' ? page.done : !page.done && !page.reviewing) && !(S.step === 'straight' && S.unfold === 1) && states.includes(S.step),
        hint: () => (d.enabled() ? (typeof hint === 'function' ? hint() : hint) : ''),
        onStart(p) {
          if (!p || !d.enabled()) return;
          startStep = S.step;
          held = false;
          if (page.reviewing) page.resume();
          grip = { pos: xy(p), unfold: S.unfold };
          if (stage.viewChanged) stage.resetView();
        },
        onDrag(p) {
          if (!p || !grip || startStep !== S.step || !d.enabled()) return;
          move(xy(p), grip);
          if (S.step === 'split') startStep = 'split';
          dirty = true;
        },
        onEnd(moved) {
          if (grip && startStep === S.step && d.enabled()) end?.(moved);
          grip = null;
          dirty = true;
        },
      };
      drags.push(d);
      return d;
    }

    // 同一声程。圆上随手试走即可，只需亲手闭合一次椭圆。
    const steer = drag(
      m.sub,
      ['circle', 'trace', 'origin', 'equal'],
      () => (S.step === 'equal' ? '拖到纵轴上方，两程一样长的地方' : '沿着海图拖动潜艇'),
      (p) => {
        if (Math.hypot(...p) < 0.13) return;
        const a = Math.atan2(p[1], p[0]);
        if (S.step === 'equal' || S.step === 'origin') {
          S.theta = hold(S.step === 'equal' && Math.abs(a - PI / 2) < 0.09) ? PI / 2 : a;
          return;
        }
        if (S.step === 'circle' && S.high - S.low >= TAU - 1e-6) {
          S.theta = a;
          return;
        }
        const closed = sweep(S, a);
        if (S.step === 'circle') {
          page.say('收发同处，往返各走一半。', '把中央探头往外拉，看这个圆怎么变。');
        } else if (closed) {
          beat(586);
          page.note('def', '定义', definition, '两程之和恒为 6，大于站距 4。<br>看尺上两段的和，再看图上的两个焦点。');
          enter('origin');
          page.say('两程之和不变，画出了椭圆。', '拖动十字，让两条对称轴当坐标轴。');
        }
      },
      (moved) => {
        if (S.step === 'trace') {
          page.say('一程变长，另一程怎样变？', '拖潜艇走完没画到的弧，看尺上的分界。');
        }
        if (S.step !== 'equal') return;
        if (!moved || Math.abs(S.theta - PI / 2) > 0.14) {
          page.say(Math.abs(S.theta + PI / 2) < 0.01 ? '下方也能平分总程。' : '哪里能把总程平分？', '沿椭圆往上拖，在两站的中垂线上试试。');
          return;
        }
        S.theta = PI / 2;
        enter('turn');
        beat(784);
        page.note('x', '标准方程', horizontal, '两段各长 a，直角边 b 就是 |PO|。<br>看直角三角形，找出 a²、b²、c² 的关系。');
        page.say('b² = a² − c²，较大分母跟谁走？', '转动青色探头，让两站落在 y 轴上。');
      },
    );

    function swing(p, side) {
      if (S.step === 'turn' || S.step === 'return') {
        const a = Math.atan2(side * p[1], side * p[0]);
        const to = S.step === 'turn' ? PI / 2 : 0,
          angle = clamp(a < -PI / 2 && S.angle > 0.8 ? TAU + a : a, 0, PI / 2);          // 往下拖就停在原处，不会绕到正上方去
        S.angle = hold(Math.abs(angle - to) < 0.1) ? to : angle;
        return;
      }
      if (S.step !== 'split') enter('split');
      let c = Math.min(3.62, Math.abs(p[0]));
      if (Math.abs(c - 3) < 0.105) c = 3;
      if (Math.abs(c - 2) < 0.18) c = 2;
      hold(c === 3 || (c === 2 && S.far));
      S.c = c;
      if (c >= 3) S.far = true;
      if (c > 3) page.say('两程加起来还不够站距。', '沿红色缺口往回拉，放到白圈上。');
      else if (c === 3) page.say('总程等于站距，只剩一条线段。', '往回拉到白圈，再看两程怎么变。');
      else if (!S.far) page.say('总程是 6，两站能离多远？', '把探头继续往外拉，拉到两程够不着为止。');
      else if (c === 2) page.say('两站相距 4，总程仍是 6。', '松开探头，拖潜艇绕两站一圈。');
      else page.say('总程是 6，两站能离多远？', '把探头放到白圈上。');
    }
    function releaseStation() {
      if (S.step === 'split') {
        if (S.c !== 2 || !S.far) return;
        S.low = S.high = S.theta;
        tick();
        enter('trace');
        page.say('用时一样，潜艇还能在哪儿？', '拖潜艇绕两站一圈，看看下方的尺。');
      } else if (S.step === 'turn' || S.step === 'return') {
        const up = S.step === 'turn';
        const dest = up ? PI / 2 : 0;
        if (Math.abs(S.angle - dest) > 0.14) {
          page.say('焦点还没落在指定的轴上。', up ? '继续把青色探头转到 y 轴上方。' : '把青色探头转回 x 轴右边。');
          return;
        }
        S.angle = dest;
        if (up) {
          enter('return');
          beat(856);
          page.note('y', '标准方程', vertical, '转过直角，' + yForm + '。<br>对照两式，看哪个分母跟着焦点走。');
          page.say('焦点在 y 轴，y² 的分母是 a²。', '换一条记录，转回 (±2, 0) 这两个站位。');
        } else {
          tick();
          enter('straight');
          page.say('经过 ' + given + '，总程多长？', '把 M 处的圆环往下拉，展直两程。');
        }
      }
    }
    const station = (obj, side) =>
      drag(
        obj,
        ['circle', 'trace', 'split', 'turn', 'return'],
        () => (S.step === 'turn' || S.step === 'return' ? '抓住探头绕 O 转动' : S.far ? '沿水平方向拉到白圈' : '沿水平方向往外拉'),
        (p) => swing(p, side),
        releaseStation,
      );
    const probe = station(m.right, 1);
    station(m.left, -1);

    // 建系、移根。其余化简跟着这次移项连续展开。
    const center = drag(
      I.cross,
      ['origin'],
      '把十字拖到两站正中',
      (p) => {
        S.origin = hold(Math.hypot(...p) < 0.24) ? [0, 0] : [clamp(p[0], -2.4, 2.4), clamp(p[1], -2, 2)];
      },
      () => {
        if (!S.origin || Math.hypot(...S.origin) > 0.28) {
          page.say('沿哪条竖线对折，两站会重合？', '移动十字，让横线过两站，竖线平分站距。');
          return;
        }
        S.origin = [0, 0];
        // Pick an ordinary M above the baseline so both projections are legible.
        const delta = S.theta - start;
        S.from = start + Math.atan2(Math.sin(delta), Math.cos(delta));
        S.theta = start;
        enter('subtract');
        tick();
        page.say(roots, '总程是 2a。拖青段到尺右端，分开两个根号。');
      },
    );
    const moveRoot = drag(
      I.take,
      ['subtract'],
      '把青色斜边拖到尺右端的白圈',
      (p) => {
        const pt = mark(S),
          target = [3, meter];
        if (hold(distance(p, target) < 0.3)) p = target;
        const d = distance(pt, [2, 0]);
        const angle = Math.atan2(-pt[1], 2 - pt[0]);
        const center = between(pt, [2, 0], 0.5);
        const k = clamp(distance(center, p) / distance(center, target), 0, 1);
        const f = clamp(1 - distance(p, target) / 1.1, 0, 1);
        const rot = angle * (1 - Math.max(k, f));
        S.carry = [p[0] + ((1 - f) * d * Math.cos(rot)) / 2, p[1] + ((1 - f) * d * Math.sin(rot)) / 2, rot];
      },
      () => {
        const ok = S.carry && distance(S.carry, [3, meter]) < 0.58;
        S.carry = null;
        if (!ok) {
          page.say('怎样让等号两边各留一个根号？', '把青色斜边拖到尺右端的白圈。');
          return;
        }
        tick();
        enter('proof');
        page.say(...squareReading);
      },
    );

    // 换一条记录。两段展直，分界处就是两族圆的起始位置。
    const straighten = drag(
      I.joint,
      ['straight'],
      '按住 M 的圆环向下拉直两段路',
      (p, grip) => {
        S.unfold = clamp(grip.unfold + (p[1] - grip.pos[1]) / (meter - datum[1]), 0, 1);
        if (S.unfold < 0.97) return;
        S.unfold = 1;
        since = now;
        passed = 0;
        tick();
        page.say(...lengthReading);
      },
      () => {
        if (S.unfold < 1) page.say('两段路能拼成多长的线段？', '继续往下拉圆环，直到两段展直。');
      },
    );
    const scan = drag(m.knob, ['scan', 'done'], () => (page.done ? '左右推金钮，两圆的交点总在椭圆上' : '左右推金钮，试遍两道刻线间的分法'), (p) => {
      const raw = clamp(p[0], -sample + 0.12, sample - 0.12);
      if (page.done) {
        S.cursor = clamp(raw, -2, 2);
        return;
      }
      if (sweepRadii(S, raw)) {
        enter('done');
        beat(928);
        page.finish(answer);
      } else if (Math.abs(S.cursor) > 2) {
        page.say('两半径相差太大，没有交点。', '把金钮推回两道刻线之间。');
      } else if (S.lo === -2 || S.hi === 2) {
        const tangent = Math.abs(S.cursor) === 2;
        page.say(
          tangent ? '两圆相切，两个位置合成一个。' : '两个交点能走遍整条椭圆吗？',
          S.lo === -2 ? '向右推到另一道刻线，看交点怎样走。' : '向左推到另一道刻线，看交点怎样走。',
        );
      } else {
        page.say('同样的总程，还有哪些分法？', '左右推金钮，追踪两圆的交点。');
      }
    });
    // The square (or the ruler) the sentence names takes the tap: the answer is checked, then the picture goes on.
    const plate = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ visible: false }));
    const placePlate = () => {
      if (S.step === 'straight') {
        plate.position.set(0, meter, 0.03);
        plate.scale.set(2 * sample + 0.6, 1.1, 1);
        return;
      }
      const [d1, d2] = [-2, 2].map((x) => distance(mark(S), [x, 0]));
      plate.position.set(d1 - 3 + d2 / 2, meter + (passed ? 0 : d1) + d2 / 2, 0.03);
      plate.scale.set(d2 + 0.2, d2 + 0.2, 1);
    };
    plate.userData.pick = plate.userData.noFrame = true;
    plate.visible = false;
    m.face.add(plate);
    const check = {
      obj: plate,
      release: true,
      enabled: () => !!waitingFor(),
      hint: () => (waitingFor() ? '算好了，点一下对一对' : ''),
      cuePulse(v) {
        breath = v / 0.09;
        dirty = true;
      },
      onTap: checked,
    };
    function checked() {
      sfx.ding(988, { gain: 0.07, decay: 1.1 });
      if (S.step === 'straight') {
        S.known = true;
        S.lo = S.hi = S.cursor = unfoldAt(1).joint[0];
        enter('scan');
        page.say('2a = ' + fr('3√10', '2') + ' + ' + fr('√10', '2') + ' = 2√10，a² = 10，b² = 10 − 4 = 6。', '同样的总程，潜艇还能在哪？左右推金钮，用两程作半径画圆。');
      } else if (!passed) {
        passed = 1;
        page.say(...cancelReading);
      } else {
        beat(659);
        page.note('derive', '推导', derive, '消去两个根号，得 ' + eq('a²', 'a² − c²') + '。<br>由定义 a ＞ c ＞ 0，可以除以 a²(a² − c²)。');
        enter('equal');
        page.say('两个根号都消掉了：' + eq('a²', 'a² − c²') + '。', '<span class="ec-eq">a² − c²</span> 是哪条边的平方？拖潜艇，找上方两程相等的点。');
      }
    }
    const api = draggable(m.face, drags, { taps: [check] });
    const targets = {
      circle: m.right,
      split: m.right,
      trace: m.sub,
      origin: I.cross,
      subtract: I.take,
      equal: m.sub,
      turn: m.right,
      return: m.right,
      straight: I.joint,
      scan: m.knob,
    };
    function current() {
      if (waitingFor()) return plate;
      if (page.done || page.reviewing || (S.step === 'straight' && S.unfold === 1)) return null;
      return targets[S.step];
    }
    const cue = mathActionCue(camera, api, api, current);
    const gesture = (d, points) => {
      page.check(d.enabled(), '当前不能拖动 ' + S.step);
      const vector = (p) => new T.Vector3(...p, 0);
      d.onStart(vector(points[0]));
      for (const p of points.slice(1)) d.onDrag(vector(p));
      d.onEnd(true);
    };
    function waiting(name, count, text) {
      page.check(S.step === name && page.rowCount() === count, name + ' 的板书时机不对');
      page.check(page.hasSentence && page.saying.includes(text) && !page.saying.endsWith('|'), name + ' 的读数窗缺问题或动作');
      page.check(ui.now.querySelector('.status')?.textContent.includes(text), '提示未同步 ' + name);
    }
    const arc = (a, b) => Array.from({ length: 81 }, (_, i) => polar(3, a + ((b - a) * i) / 80));
    page.test('开场只有问题，试圆和两种退化边界', () => {
      waiting('circle', 1, '中央探头');
      gesture(steer, arc(start, start + 1));
      gesture(steer, arc(start + 1, start));
      gesture(probe, [
        [0, 0],
        [3, 0],
      ]);
      waiting('split', 1, '线段');
      gesture(probe, [
        [3, 0],
        [3.5, 0],
      ]);
      waiting('split', 1, '缺口');
    });
    page.test('不补画走回头的弧，合围才写定义', () => {
      gesture(probe, [
        [3.5, 0],
        [2, 0],
      ]);
      waiting('trace', 1, '潜艇');
      gesture(steer, arc(start, start + PI));
      gesture(steer, arc(start + PI, start));
      waiting('trace', 1, '没画到');
      gesture(steer, arc(start, start + TAU + 0.02));
      waiting('origin', 2, '对称轴');
    });
    page.test('十字放偏可再找，根式来自两条斜边', () => {
      gesture(center, [xy(I.cross.position), [-0.7, 0.3]]);
      waiting('origin', 2, '对折');
      gesture(center, [S.origin, [0, 0]]);
      waiting('subtract', 2, '2a');
    });
    page.test(
      '移根只有一次落位，两次平方随形展开',
      () => {
        const a = between(mark(S), [2, 0], 0.5);
        gesture(moveRoot, [a, [1.8, -2.2]]);
        waiting('subtract', 2, '根号');
        gesture(moveRoot, [a, [3, meter]]);
        waiting('proof', 2, '重叠');
      },
      1.9,
    );
    page.test('算好了点一下，才往下化简', () => {
      page.check(waitingFor() === 'proof', '没有停下来等学生算');
      checked();
      waiting('proof', 2, 'a² − cx');
    }, 3.3);
    page.test('再点一下，得出方程', () => {
      page.check(waitingFor() === 'proof', '第二步没有等学生');
      checked();
    });
    page.test('分母有了再找等程点，错过中垂线不标边', () => {
      waiting('equal', 3, '哪条边');
      gesture(steer, [mark(S), [1, 2]]);
      waiting('equal', 3, '中垂线');
      gesture(steer, [mark(S), [0, 2]]);
      waiting('turn', 4, '较大分母');
    });
    page.test('坐标轴不动，斜放不报纵轴方程', () => {
      gesture(probe, [
        [2, 0],
        [1, 1],
      ]);
      waiting('turn', 4, '继续');
      gesture(probe, [
        [1, 1],
        [0, 2],
      ]);
      waiting('return', 5, 'y²');
    });
    page.test(
      '标定点的两段声程保持刚性，拉直才给总程',
      () => {
        gesture(probe, [
          [0, 2],
          [2, 0],
        ]);
        waiting('straight', 5, '圆环');
        const p = unfoldAt(0).joint;
        gesture(straighten, [p, [2.1, -2.5]]);
        waiting('straight', 5, '继续');
        gesture(straighten, [unfoldAt(S.unfold).joint, [1.58, meter]]);
        waiting('straight', 5, '总程');
      },
      0.9,
    );
    page.test('从展直的分界接着画，越界、折返都不提前合围', () => {
      page.check(waitingFor() === 'straight' && !S.known, '总程没有等学生算');
      checked();
      waiting('scan', 5, '2√10');
      page.check(S.cursor === unfoldAt(1).joint[0] && S.lo === S.hi, '未从标定点起笔');
      gesture(scan, [
        [S.cursor, meter],
        [-2.4, meter],
      ]);
      waiting('scan', 5, '没有交点');
      gesture(scan, [
        [S.cursor, meter],
        [0, meter],
        [-1, meter],
      ]);
      waiting('scan', 5, '两个交点');
      page.check(S.lo === -2 && S.hi < 2 && !page.done, '未扫过的弧被补画');
    });
    page.test(
      '两个方向都扫过才落答，自动翻页',
      () => {
        gesture(scan, [
          [S.cursor, meter],
          [2, meter],
        ]);
        page.check(page.done && page.has('answer') && page.rowCount() === 6 && ui.step === 1 && page.saying === answer + '|', '答句未同步');
      },
      2.7,
    );
    page.test('六条回看、分数和重来', () => {
      ui.go(1);
      const rows = ui.controls.querySelectorAll('.ac-row');
      const snaps = ['circle', 'trace', 'proof', 'turn', 'return', 'done'];
      rows.forEach((row, i) => {
        row.click();
        page.check(page.reviewing && S.step === snaps[i] && !current(), '回看不对 ' + i);
        page.check(!waitingFor() && !Number.isNaN(now - since), '回看的时刻不对 ' + i);
      });
      page.check(ui.now.querySelectorAll('.ac-fr').length === 4, '答句丢失分数');
      page.reset();
      waiting('circle', 1, '中央探头');
      page.check(!page.done && !page.reviewing && S.c === 0, '未重置');
    });

    return {
      group,
      card: false,
      place: 'spread',
      scale: 0.89,
      size: { w: 0.31, h: 0.232, d: 0.22 },
      view: { elev: 38, azim: 0, frameMargin: 1.28 },
      pointer: cue.pointer,
      mount(u) {
        ui = u;
        stage = window.__lb.stage;
        wasCalm = stage.calm;
        stage.calm = true;
        stage.rig.parallax.set(0, 0);
        ui.controls.closest('.p-step').classList.add('ec-lesson');
        ui.el.querySelector('.answer')?.classList.add('ec-answer');
        leaveMath = mathOwn(group);
        page.mount(u);
      },
      update() {
        if (!ui) return;
        page.update();
        const stamp = performance.now();
        now += stamp - last;
        last = stamp;
        const stop = stops()[passed];
        if (stop && now - since > stop) now = since + stop;
        plate.visible = !!waitingFor();
        if (plate.visible) placePlate();
        m.pens.warn.intensity = m.pens.back.intensity = plate.visible ? 0.5 + 0.9 * breath : 1;
        envTick();
        m.ocean.uniforms.time.value = now / 1000;
        if (dirty || ((S.step === 'circle' || (S.step === 'proof' && !page.done) || now - since < 940 || now - beatAt < 1050) && now - lastDraw > 20)) {
          draw(S, now, now - since, 1 - T.MathUtils.smoothstep(now - beatAt, 0, 980));
          dirty = false;
          lastDraw = now;
        }
        cue.update(S.step);
      },
      dispose() {
        leaveMath?.();
        stage.calm = wasCalm;
        page.dispose();
        api.dispose();
        cue.dispose();
        plate.geometry.dispose();
        plate.material.dispose();
        m.dispose();
      },
      debug: { S, qa: page.qa, m, targets: () => targets[S.step], parts: () => ({ ground: m.face }) },
    };
  },
};
