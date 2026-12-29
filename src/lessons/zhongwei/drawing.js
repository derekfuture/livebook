import { B, C, mix, gap, meters, diagramGold, gold, teal, blue, white } from './survey.js';

export const endOfCopy = (start, D, E) => [start[0] + E[0] - D[0], start[1] + E[1] - D[1]];
export const distanceAcross = (D, E) => (2 * gap(D, E) * 100).toFixed(1);
export function geometry({ A }) {
  const D = mix(A, B),
    E = mix(A, C);
  return { A, D, E, F: endOfCopy(E, D, E) };
}
export function rotate(p, center, angle) {
  const x = p[0] - center[0],
    y = p[1] - center[1];
  return [
    center[0] + x * Math.cos(angle) - y * Math.sin(angle),
    center[1] + x * Math.sin(angle) + y * Math.cos(angle),
  ];
}

// Each vector keeps its direction as the student translates the segment.
export function transfer(step, { D, E, F }) {
  switch (step) {
    case 'compare': return [D, E, B];
    case 'join': return [D, E, mix(B, C)];
    case 'sideBD': return [C, F, B];
    case 'sideBC': return [D, F, B];
    default: return null;
  }
}
export const noteInterval = 300;
export const parkedD = [B[0], B[1] - 0.016];
export const hinge = mix(parkedD, [C[0], parkedD[1]]);
export const halfSpan = hinge[0] - parkedD[0];
export function copyStart(step, from) {
  return step === 'compare' || step === 'join' ? [from[0], from[1] - 0.015] : from;
}

// Maximise separation in both the apex and its midline (whose height moves half as far).
// All replay positions are fixes on the student's path, in the order visited.
export function selectStations(path) {
  // Midlines at one height would lie on each other, so what counts is mostly how far inland they stand.
  const score = (a, b) => Math.abs(a[1] - b[1]) / 0.009 * (0.8 + Math.min(0.2, Math.abs(a[0] - b[0]) / 0.05));
  let pair = [], best = 0;
  for (let i = 0; i < path.length; i++) {
    for (let j = i + 1; j < path.length; j++) {
      const distance = score(path[i], path[j]);
      if (distance > best) { best = distance; pair = [i, j]; }
    }
  }
  if (best < 1) return [];
  // Insert the most distinct remaining fix. Try each possible first interior
  // fix too, so greedy bisection does not turn a four-position sweep into three.
  let chosen = pair, bestClearance = 0;
  for (let seed = 0; seed < path.length; seed++) {
    if (pair.some(i => score(path[i], path[seed]) < 1)) continue;
    const indices = [...pair, seed];
    while (indices.length < 6) {
      let next = -1, clearance = 1;
      path.forEach((p, i) => {
        const margin = Math.min(...indices.map(j => score(p, path[j])));
        if (margin >= clearance) { next = i; clearance = margin; }
      });
      if (next < 0) break;
      indices.push(next);
    }
    const clearance = Math.min(...indices.flatMap((i, k) =>
      indices.slice(k + 1).map(j => score(path[i], path[j]))));
    if (indices.length > chosen.length || (indices.length === chosen.length && clearance > bestClearance)) {
      chosen = indices;
      bestClearance = clearance;
    }
  }
  return chosen.sort((a, b) => a - b).map(i => path[i]);
}
const pulse = (age, life, attack = 65) => age < 0 || age >= life ? 0 :
  Math.min(1, (age + 14) / attack) * (1 - age / life) ** 1.4;

function familyLines(s, stations, elapsed) {
  const finale = elapsed - stations.length * noteInterval;
  const together = pulse(finale, 800, 120);
  function parallel(a, b, color) {
    const p = mix(a, b, 0.72);
    s.line([p[0] - 0.004, p[1] + 0.003], p, color, { thin: true });
    s.line(p, [p[0] - 0.004, p[1] - 0.003], color, { thin: true });
  }
  stations.forEach((pos, i) => {
    const age = elapsed - i * noteInterval;
    if (age < 0) return;
    const { D, E } = geometry({ A: pos });
    const active = age < noteInterval ? 1 : 0;
    if (active) s.area([pos, B, C], white, 0.12);
    for (const end of [B, C]) s.trace(pos, end, active ? 0.98 : 0.32, active ? 5 : 2.5, white);
    s.dot(pos, white, active ? 0.0023 : 0.0014);
    s.trace(D, E, active || finale >= 0 ? 0.92 : 0.46, active ? 6 : 3.5);
    s.light(D, E, gold, Math.max(active * 0.8, together), 8);
    if (active) { s.dot(D, white); s.dot(E, white); }
    if (finale >= 0) { parallel(D, E, gold); s.ticks(D, E, 1, gold); }
  });
  s.trace(B, C, finale >= 0 ? 1 : 0.7, 5, blue);
  if (finale >= 0) {
    const mid = mix(B, C);
    s.light(B, C, blue, together, 16);
    s.dot(mid, blue);
    s.ticks(B, mid, 1, blue);
    s.ticks(mid, C, 1, blue);
    parallel(B, C, blue);
  }
}

function landing(s, step, { A, D, E, F }, elapsed) {
  const k = pulse(elapsed, 980);
  if (step === 'join') {
    const seam = mix(B, C);
    s.light(B, C, blue, k, 28);
    s.light(B, seam, gold, k, 15);
    s.light(seam, C, gold, k, 15);
    s.burst(seam, elapsed / 800);
  } else if (step === 'sideBD' && k) {
    const corners = [D, B, C, F];
    s.area(corners, teal, k * 0.39);
    corners.forEach((p, i) => {
      s.light(p, corners[(i + 1) % 4], teal, k * 0.85, 10);
      s.halo(p, elapsed / 980, teal);
    });
  } else if (step === 'turn' && k) {
    const corners = [A, D, C, F];
    s.area(corners, teal, k * 0.39);
    corners.forEach((p, i) => s.light(p, corners[(i + 1) % 4], teal, k * 0.85, 10));
  } else if (step === 'sideBC') {
    s.light(D, E, gold, k, 24);
    s.burst(E, elapsed / 900);
    s.halo(E, (elapsed - 110) / 790, gold);
  } else if (step === 'done' && elapsed < 1440) {
    const head = Math.min(1, elapsed / 450);
    s.light(B, mix(B, C, head), gold, pulse(elapsed, 1350), 17);
    const tail = Math.max(0, (elapsed - 140) / 450);
    if (tail < head) s.light(mix(B, C, tail), mix(B, C, head), white, 1, 12);
    s.burst(C, (elapsed - 450) / 820);
    s.halo(C, (elapsed - 535) / 855, blue);
  }
}

export function paint(s, S, elapsed) {
  const { A, D, E, F } = geometry(S);
  const on = (...steps) => steps.includes(S.step);
  const grow = (ms, delay = 0) => Math.max(0, Math.min(1, (elapsed - delay) / ms));
  const label = (p, id, color, dx = 0, dy = 0.013) => s.text([p[0] + dx, p[1] + dy], id, color);
  const outline = (points, color) => {
    s.area(points, color, 0.12);
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      if (a !== F || b !== D) s.line(a, b, color, { thin: true });
    });
  };
  const proof = on('sideBD', 'sideBC', 'measure') || (on('turn') && S.landed);
  const takingD = on('takeD');
  const taking = takingD || on('takeE');
  const family = on('station') && S.landed;
  s.begin();
  if (family) {
    familyLines(s, S.trail, elapsed);
    label(B, 'B', blue, -0.005);
    label(C, 'C', blue, 0.006);
    s.end();
    return;
  }
  // The midlines of every station stay faintly in view until he starts turning the triangle.
  if (on('turn') && !S.angle) for (const pos of S.trail) {
    const g = geometry({ A: pos });
    s.trace(g.D, g.E, 0.4, 3);
  }
  s.line(A, B, white, { thin: true });
  s.line(A, C, white, { thin: true });
  s.line(B, C, blue, { dash: taking, wide: !taking });
  if (on('turn') && !S.landed && Math.abs(S.angle) > 0.12 && Math.abs(S.angle) < Math.PI - 0.12) {
    label(rotate(A, E, S.angle), 'A′', white, 0, -0.011);
    label(rotate(D, E, S.angle), 'D′', gold, 0, -0.011);
  }
  if (proof) {
    s.line(C, F, teal, { dash: true, thin: true });
    s.line(E, F, diagramGold, { dash: true, thin: true });
    s.dot(F, gold);
    label(F, 'F', gold);
    s.ticks(A, E, 2);
    s.ticks(E, C, 2);
    s.ticks(D, E, 1, gold);
    s.ticks(E, F, 1, gold);
    if ((on('sideBD') || on('turn')) && !(on('sideBD') && S.landed)) {
      outline([A, D, C, F], teal);
      s.line(C, F, teal);
      s.line(D, A, teal);
    }
    if (on('sideBD') && S.landed) {
      s.line(C, F, teal);
      s.line(B, D, teal);
    }
    if (on('sideBC', 'measure') || (on('sideBD') && S.landed)) {
      outline([D, B, C, F], teal);
      s.line(B, C, blue, { wide: true });
    }
  }
  const foundD = !takingD || S.d === 0.5;
  const foundE = !taking || S.e === 0.5;
  if (taking) {
    const end = takingD ? B : C;
    const tip = mix(A, end, takingD ? S.d : S.e);
    s.line(A, tip, gold, { thin: true });
  }
  if (foundD) {
    label(D, 'D', gold, -0.006, 0.013);
    if (taking || on('compare')) {
      s.ticks(A, D, 1);
      s.ticks(D, B, 1);
    }
  }
  if (foundE) {
    if (!on('takeE') || S.landed)
      s.line(D, E, gold, { progress: on('takeE') ? grow(300) : 1 });
    label(E, 'E', gold, 0.006, 0.013);
    if (taking || on('compare', 'join')) {
      s.ticks(A, E, 2);
      s.ticks(E, C, 2);
    }
  }
  const segment = transfer(S.step, { D, E, F });
  if (segment && S.copy) {
    const end = endOfCopy(S.copy, segment[0], segment[1]);
    s.dot(S.copy, white);
    s.dot(end, white);
  }
  if (on('join') || (on('compare') && S.landed)) {
    const mid = mix(B, C);
    s.line(B, mid, diagramGold, { thin: true });
    s.ticks(B, mid, 1, diagramGold);
    if (on('join') && S.landed) {
      s.line(mid, C, diagramGold, { thin: true });
      s.ticks(mid, C, 1, diagramGold);
    }
    s.dot(mid, white);
  }
  if (S.landed) landing(s, S.step, { A, D, E, F }, elapsed);
  if (S.misses >= 2 && !S.landed) {
    const target = segment ? segment[2] : on('turn') ? C : null;
    if (target) s.dot(target, white, 0.0035);
  }
  if (on('station') && !family) {
    for (const [p, name, dx] of [[D, 'AD', -0.012], [E, 'AE', 0.02]]) {
      const m = mix(A, p);
      s.text([m[0] + dx, m[1] + 0.012], name + ' ' + meters(A, p) + ' 米', white, true);
    }
    s.text([mix(D, E)[0], D[1] - 0.014], 'DE ' + meters(D, E) + ' 米', gold, true);
  }
  // DF laid on BC, drawn just below it so both can be compared: E stands at the middle of BC.
  if (on('measure') || (on('sideBC') && S.landed)) {
    const d = on('sideBC') ? mix(B, parkedD, grow(300)) : parkedD;
    const e = [hinge[0], d[1]], f = [C[0], d[1]];
    s.line(d, e, gold);
    s.line(e, f, diagramGold);
    s.ticks(d, e, 1, gold);
    s.ticks(e, f, 1, gold);
    s.dot(e, gold);
    label(d, 'D', diagramGold, 0, -0.011);
    label(e, 'E', gold, 0, -0.011);
    label(f, 'F', diagramGold, 0, -0.011);
    s.text([hinge[0], parkedD[1] - 0.032], 'DE＝½DF＝½BC，DE∥BC', white, true);
    if (on('sideBC')) {
      s.light(d, e, gold, pulse(elapsed, 1050), 16);
      s.burst(e, elapsed / 900);
    }
  }
  if (on('done')) {
    const G = mix(B, C);
    label(G, 'G', gold, 0, -0.013);
    if (S.extra >= 1) {
      s.area([D, E, G], gold, 0.13);
      s.line(D, G, gold);
      s.line(E, G, gold);
    }
    if (S.extra >= 2) s.line(A, G, '#ff9d7a', { dash: true });
    s.text([mix(D, E, S.extra >= 2 ? 0.24 : 0.5)[0], D[1] + 0.014], meters(D, E) + ' 米', gold, true);
    s.text([mix(B, C)[0], B[1] - 0.034], '2 × ' + meters(D, E) + ' = ' + distanceAcross(D, E) + ' 米', blue, true, 1.2);
  }
  label(A, 'A', white);
  label(B, 'B', blue, -0.005);
  label(C, 'C', blue, 0.006, (proof && !on('measure', 'sideBC')) || on('turn') ? -0.014 : 0.013);
  s.end();
}
