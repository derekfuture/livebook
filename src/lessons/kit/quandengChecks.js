// Drive the very same tools as pointer input. The screenshot audit separately
// uses screen coordinates and the visible prompts, without advancing state.
import { Vector3 } from 'three';
import { vertices, contacts, distance, polar, compassRadii } from './quandengStudies.js';

export function lessonChecks({ S, bench, reset, rows, replay, current, picks, fit }) {
  const [a, b, c] = vertices;
  const qa = [];
  const check = (ok, message) => {
    if (!ok) throw Error(message);
  };
  const add = (name, run, wait = 0) => qa.push({ name, run, wait, scale: 1 });
  function drag(d, to, from) {
    check(d && d.enabled(), '这件工具还不能动');
    const p = from ? new Vector3(...from, 0) : d.obj.position.clone();
    d.onStart(p);
    d.onDrag(new Vector3(...to, 0));
    d.onEnd(true);
  }
  const open = () => bench.drags.filter((d) => d.enabled());
  function apply(label, id, to, from, options = {}) {
    add(
      label,
      () => {
        // The student takes the next measure on the intact pane.
        if (S.mode === 'found') picks.find((k) => k.enabled())?.onTap();
        check(current().id === id && S.mode === 'build', '还没轮到 ' + id);
        drag(open()[0], to, from);
        if (options.found) check(rows.has(options.found), '没有由动作得到 ' + options.found);
        if (options.phase) check(bench.phase === options.phase, '未停在 ' + options.phase);
      },
      options.wait || 0,
    );
  }
  const arc = (phi) => polar(a, compassRadii[0] * 0.8, phi);
  function choose(label, keys, result, after) {
    add(
      label,
      () => {
        check(S.mode === 'choose' || S.mode === 'wrong', '还不能选');
        for (const j of keys) picks[j].onTap();
        check(S.mode === 'fit' && S.result === result, '裁出的应是 ' + result + '，实际 ' + S.result);
        drag(fit(), [0, 0]);
        check(S.mode === after, '放进缺口后应为 ' + after + '，实际 ' + S.mode);
      },
      after === 'finale' ? 3 : 0,
    );
  }
  add('开场先问问题', () => {
    check(current().id === 'aa' && S.mode === 'build' && !rows.size, '开场不对');
  });
  apply('两个角：拖底边右端', 'aa', [0.95, 0], b, { found: 'aa', wait: 0.3 });
  apply('一边一角：沿射线拖', 'sa', [0, 0.6], c, { found: 'sa', wait: 0.3 });
  apply('两条边：晃臂尖', 'two', [0.46, 0.82], c, { found: 'two', wait: 0.3 });
  apply('边角边：放角片', 'sas', a, undefined, { phase: 'slide' });
  apply('边角边：滑到头', 'sas', [0, 0.91], [0, 0.34], { found: 'sas', wait: 1.2 });
  apply('对角：放角片', 'ssa', b, undefined, { phase: 'sweep' });
  add('对角：转过 C', () => {
    drag(open()[0], arc(1.2), arc(2.2));
    check(bench.contactCount === 1 && !rows.has('ssa'), '第一点提前推出反例');
  });
  add(
    '对角：转过 D',
    () => {
      check(distance(contacts[0], contacts[1]) > 0.2, '两解必须不同');
      check(Math.abs(distance(a, contacts[0]) - distance(a, contacts[1])) < 1e-8, '摆臂长度变了');
      drag(open()[0], arc(0.05), arc(1.6));
      check(bench.contactCount === 2 && rows.has('ssa'), '第二点没有推出反例');
    },
    1.5,
  );
  choose('选三个角：大小不对', [3, 4, 5], 'small', 'wrong');
  choose('选两边和对角：裁到 D 那块', [0, 1, 4], 'twin', 'wrong');
  choose('选两边和夹角：补严', [0, 1, 3], 'fit', 'finale');
  add('回看与重来', () => {
    check(S.done, '还未答完');
    replay(4);
    check(bench.phase === 'sweep', '回看对角没有回到转铜臂');
    reset();
    check(S.index === 0 && !rows.size && !S.done, '重来未清空');
  });
  return qa;
}
