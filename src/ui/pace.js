// Nothing takes a sentence away before it can be read.
// The panel's status line reports every new sentence here. A page that moves on by itself (the next
// question, the next scene, turning to 对照课本) waits with `afterReading` instead of `setTimeout`:
// it goes on once its own delay is over AND the sentence now showing has been up long enough.
// Pressing anywhere on the page says "read it" and lets the page go on at once.
let shownAt = 0,
  until = 0,
  last = '';
const waiting = new Set(),
  alive = new Map();

export function readingTime(text) {
  const t = text.replace(/\s/g, ''),
    signs = (t.match(/[=≈≤≥<>+−×÷/^²³√∠△∽≌⊥∥°₀-₉⁰-⁹]/g) || []).length;
  // A moment to look at the picture first, then about five characters a second; formulas are slower.
  return Math.min(16000, 1500 + t.length * 185 + signs * 150);
}
export function reading(text) {
  if (text === last) return;
  last = text;
  const now = performance.now(),
    end = text ? now + readingTime(text) : 0;
  // The line in the scene and the panel's prompt usually change together: wait for the longer one.
  until = now - shownAt < 120 ? Math.max(until, end) : end;
  shownAt = now;
}
// Same id space as setTimeout, so clearTimeout(id) cancels it.
export function afterReading(fn, ms = 0) {
  const t0 = performance.now();
  const id = setInterval(() => {
    const now = performance.now();
    alive.set(id, now);
    if (now - t0 < ms) return;
    if (now < until && !window.__lbFast) {
      waiting.add(id);
      return;
    }
    clearInterval(id);
    waiting.delete(id);
    alive.delete(id);
    fn();
  }, 50);
  alive.set(id, t0);
  return id;
}
let askedAt = -1e9;
// For pages driven by their own clock: true while the sentence now showing still needs time.
export function stillReading() {
  const now = performance.now(),
    yes = now < until && !window.__lbFast;
  if (yes) askedAt = now;
  return yes;
}
// For pages whose events sit on the scene's own clock: those due now. An event marked `read` changes the
// sentence, so it waits for the one showing, and only one such event goes at a time.
export function ripe(events, t) {
  const due = events.filter((e) => e.when <= t),
    wait = due.some((e) => e.read) && stillReading();
  let one = false;
  return due.filter((e) => !e.read || (!wait && !one && (one = true)));
}
// For the checking tools: how many of these are still to come (a cancelled one stops ticking).
window.__lbPace = {
  get pending() {
    const now = performance.now();
    return [...alive.values()].filter((t) => now - t < 400).length + (now - askedAt < 400 ? 1 : 0);
  },
};
addEventListener(
  'pointerdown',
  () => {
    const now = performance.now();
    if ((waiting.size || now - askedAt < 200) && now - shownAt > 1200) until = 0;
    waiting.clear();
  },
  true,
);
