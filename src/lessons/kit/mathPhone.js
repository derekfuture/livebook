import './mathPhone.css';
// Call when the page is mounted (pass the page's group); call the returned function when it is closed.
export function mathOwn(group) {
  const cl = document.body.classList, panel = document.getElementById('panel');
  const fold = () => cl.toggle('math-folded', !!panel && panel.classList.contains('folded'));
  const watch = panel && new MutationObserver(fold);
  cl.add('math-own'); fold(); watch?.observe(panel, { attributes: true, attributeFilter: ['class'] });
  // On a tall screen the camera stands far back, so the desk haze would whiten the page: push the haze back while it is open.
  let fog = null, near = 0, far = 0;
  // Touching the page is starting: on a phone the panel turns to 动手看 by itself, so the words follow what the hand does.
  const cv = document.getElementById('c');
  const begin = () => { if (innerWidth >= 760) return; const b = panel?.querySelector('.p-step button.go'); if (b && b.offsetParent && !panel.classList.contains('folded')) b.click(); };
  cv?.addEventListener('pointerdown', begin);
  const haze = setTimeout(() => {
    let top = group; while (top?.parent) top = top.parent;
    if (!top?.fog || innerWidth >= innerHeight) return;
    fog = top.fog; near = fog.near; far = fog.far; fog.near = near + 8; fog.far = far + 8;
  }, 60);
  return () => { clearTimeout(haze); cv?.removeEventListener('pointerdown', begin); if (fog) { fog.near = near; fog.far = far; } watch?.disconnect(); cl.remove('math-own', 'math-folded', 'math-done'); };
}
// The last discovery is made: the sheet stays exactly where it is and the book's words wait behind the lit strip,
// for the reader to open when he has looked long enough (DESIGN-数学 第八节).
export function mathDone(ui) {
  ui?.unlock?.();
  ui?.go?.(1);
  document.body.classList.add('math-done');
}
