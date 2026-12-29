// Side i is opposite vertex i. Every construction is solved at the scale of the window.
import { A, B, C } from './quandengWindow.js';

export const vertices = [A, B, C];
export const ends = i => [(i + 1) % 3, (i + 2) % 3];
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const direction = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
export const polar = (p, r, a) => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
export const lengths = vertices.map((_, i) => distance(...ends(i).map(j => vertices[j])));
export const angles = vertices.map((p, i) => {
  const [u, v] = ends(i).map(j => direction(p, vertices[j]));
  return Math.acos(Math.cos(u - v));
});
export const unit = lengths[2] / 4;
export const samples = ['AB', 'AC', 'BC', '∠A', '∠B', '∠C'].map((name, j) => {
  const side = j < 3, i = side ? 2 - j : j - 3;
  const n = side ? lengths[i] / unit : angles[i] * 180 / Math.PI;
  const rounded = Math.round(n * 10) / 10;
  const value = (Math.abs(rounded - n) < 1e-8 ? '=' : '≈') + rounded + (side ? '' : '°');
  return { side, i, name, value };
});
export const opening = '照着完好的一片量，最少量哪几样，回来一定能补严？';
export const answer = '答：最少要量三样，而且要选对，例如两边和它们的夹角；两边和其中一边的对角，就不一定行。';
export const methods = {
  sas: '两边和它们的夹角分别相等的两个三角形全等（可以简写成“边角边”或“SAS”）。',
  ssa: '两边和其中一边的对角分别相等的两个三角形不一定全等。',
};

// The first measured side is always AB. The arm about A works in its upper half-plane.
const [a, b] = vertices, d = distance(a, b);
const ab = direction(a, b);
export const compassRadii = [lengths[1], lengths[0]];
export const headings = [ab + angles[0], ab + Math.PI - angles[1]];

// Intersect B's ray with the circle of radius AC about A. Both roots are positive here.
const projection = d * Math.cos(angles[1]);
const halfChord = Math.sqrt(lengths[1] ** 2 - (d * Math.sin(angles[1])) ** 2);
export const contacts = [projection + halfChord, projection - halfChord].map(t => polar(b, t, headings[1]));

// Each case: what the page hands over, the line that starts it, the line its action proves,
// and the board row. Only the textbook's first lesson: one or two measures, SAS, SSA.
export const lessons = [
  { id: 'aa', keys: [3, 4], group: 'loose',
    start: opening + '|先只量两个角 ∠A、∠B：拖着底边右端走走看。',
    found: '两个角定了，三角形还能放大缩小，没定住。',
    next: '那量一条边呢？到完好那片上，点一下 AB，拿它换掉 ∠B。', row: '两个角：能放大缩小' },
  { id: 'sa', keys: [0, 3], group: 'loose',
    start: '现在量的是一边一角：AB 和 ∠A。|拖着亮点沿射线走，看哪里在变。',
    found: '一边一角定了，AC 还能长能短，没定住。',
    next: '那把 AC 也量下来：点一下 AC，拿它换掉 ∠A。', row: '一边一角：AC 能长能短' },
  { id: 'two', keys: [0, 1], group: 'loose',
    start: '现在量的是两条边：AB 和 AC。|拖着臂尖晃一晃，看哪里在变。',
    found: '两条边定了，夹角还能变。只量两样，都定不住。',
    next: '那就再加一样：点一下 ∠A，这回不换，一共量三样。', row: '两条边：夹角能变' },
  { id: 'sas', keys: [0, 1, 3], group: 'three',
    start: '三样：AB、AC 和它们的夹角 ∠A。|把角片拖到底边的 A 端。',
    found: '只拼得出这一块：两边和它们的夹角分别相等，两个三角形就全等。',
    next: '角不夹在两边之间，也行吗？点一下 ∠B，拿它换掉 ∠A。', row: methods.sas,
    why: '∠A 夹在两边之间，AC 只能贴着射线放，C 只有一处。' },
  { id: 'ssa', keys: [0, 1, 4], group: 'three',
    start: 'AB、AC 不变，角换成 ∠B：它是 AC 的对角。|把角片拖到底边的 B 端。',
    found: '同样三样量，拼出了 C、D 两块不同的玻璃：不一定全等。', row: methods.ssa,
    why: '∠B 不夹在两边之间，AC 只能绕 A 转，转出的圆弧和射线交了两次。' },
].map(item => ({ ...item, cards: item.keys.map(i => samples[i]) }));
export const groupTitles = { loose: '只量两样', three: '量三样' };

// What the cutter can make from three chosen measures of this pane, truthfully for this triangle.
// fit: one triangle only; fit-ssa: two sides and an opposite angle that still give one here;
// twin: two sides and an opposite angle that give two; small: three angles fix no size.
export function judge(picks) {
  const sides = picks.filter(j => j < 3).map(j => samples[j].i);
  const corners = picks.filter(j => j >= 3).map(j => samples[j].i);
  if (corners.length === 3) return 'small';
  if (sides.length !== 2) return 'fit';
  const k = corners[0];
  if (k === 3 - sides[0] - sides[1]) return 'fit';
  const m = sides[0] === k ? sides[1] : sides[0];
  const two = lengths[k] < lengths[m] - 1e-9 && lengths[k] > lengths[m] * Math.sin(angles[k]) + 1e-9;
  return two ? 'twin' : 'fit-ssa';
}
export const pickNames = picks => picks.map(j => samples[j].name).join('、');
