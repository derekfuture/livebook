// Caption lines for the in-scene signs, with fractions stacked the way the textbook prints them
// (π/2, 3π/2, 1/2, 157/50, 2π/ω): numerator over a bar over denominator. Plain text around them
// is set normally; a long line breaks into two rows, never inside a fraction.
const FRAC = /(\d*π|\d+)\/(\d+|ω)/g;

const SUBS = '₀₁₂₃₄₅₆₇₈₉ₙ₊₋',
  SUB_OF = '0123456789n+−',
  SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹ᵏⁿ⁺⁻',
  SUP_OF = '0123456789kn+−';
const map = (t, from, to) => [...t].map((c) => to[from.indexOf(c)] || c).join('');
// √{…} a root with its bar; {n|d} a fraction whose parts are words or letters; _{…} a subscript with no Unicode form; C₁₀³ a combination; ‹a› a vector, bold and slanted.
const MARKS = /√\{((?:[^{}]|\{[^{}|]+\|[^{}|]+\})+)\}|\{([^{}|]+)\|([^{}|]+)\}|_\{([^{}]+)\}|C([₀-₉ₙ]+)([⁰¹²³⁴-⁹ᵏⁿ]+)|([⁰¹²³⁴-⁹ᵏⁿ⁺⁻]+)|([₀-₉ₙ₊₋]+)|‹([^‹›]+)›/g;

// One character at a time, but function names stay whole: they are upright even where letters slant.
const CHARS = /cos|sin|tan|log|ln|lim|./gsu;

function atoms(text, frac = FRAC) {
  const out = [];
  const plain = (part) => {
    let last = 0;
    for (const m of part.matchAll(frac)) {
      for (const [ch] of part.slice(last, m.index).matchAll(CHARS)) out.push({ t: ch });
      out.push({ n: m[1], d: m[2] });
      last = m.index + m[0].length;
    }
    for (const [ch] of part.slice(last).matchAll(CHARS)) out.push({ t: ch });
  };
  let at = 0;
  for (const m of text.matchAll(MARKS)) {
    plain(text.slice(at, m.index));
    if (m[1]) out.push({ root: m[1] });
    else if (m[2]) out.push({ n: m[2], d: m[3] });
    else if (m[4]) out.push({ lo: m[4] });
    else if (m[5]) out.push({ c: 'C', lo: map(m[5], SUBS, SUB_OF), hi: map(m[6], SUPS, SUP_OF) });
    else if (m[7]) out.push({ hi: map(m[7], SUPS, SUP_OF) });
    else if (m[8]) out.push({ lo: map(m[8], SUBS, SUB_OF) });
    else out.push({ t: m[9], bold: true });
    at = m.index + m[0].length;
  }
  plain(text.slice(at));
  return out;
}

// A board row (HTML) as the plain notation the signs above can draw: textContent alone would run a
// fraction's top and bottom together (CD/AC → CDAC).
export function mathText(el) {
  const c = el.cloneNode(true);
  const all = (q) => [...c.querySelectorAll(q)].reverse();
  for (const f of all('.ac-cn')) f.textContent = 'C' + map(f.children[0].children[1].textContent, SUB_OF, SUBS) + map(f.children[0].children[0].textContent, SUP_OF, SUPS);
  const to = (from, target, wrap) => (e) => {
    const t = e.textContent.trim();
    e.textContent = [...t].every((ch) => from.includes(ch)) ? map(t, from, target) : wrap(t);
  };
  all('sub').forEach(to(SUB_OF, SUBS, (t) => '_{' + t + '}'));
  all('sup').forEach(to(SUP_OF, SUPS, (t) => t));
  for (const f of all('.ac-fr')) f.textContent = '{' + f.children[0].textContent.trim() + '|' + f.children[1].textContent.trim() + '}';
  for (const f of all('b.vec')) f.textContent = '‹' + f.textContent.trim() + '›';
  for (const f of all('.ac-rt')) f.textContent = '√{' + f.textContent.trim() + '}';
  return c.textContent.trim();
}

export function drawCaption(g, text, w, h, opts = {}) {
  const {
    family = '"Songti SC","STSong",serif',
    weight = 500,
    size = 56,
    two = 48,
    margin = 100,
    color = '#f1e4c8',
    frac = FRAC,
    oneRow = false,         // a long line shrinks to fit instead of breaking into two
    italic = null,          // letters to slant, e.g. /[Sqan]/
  } = opts;
  const font = (px, ch, bold) => {
    const slant = bold || (ch && ch.length < 2 && italic && italic.test(ch));
    g.font = (slant ? 'italic ' : '') + (bold ? 700 : weight) + ' ' + px + 'px ' + (ch === '′' ? '"Times New Roman",serif' : family); // a Chinese font gives the prime a whole square
  };
  // The width of a sub- or superscript atom (with its C, when it has one); drawn too when x and y are given.
  const index = (px, a, x, y) => {
    let cw = 0;
    if (a.root) {
      const inner = atoms(a.root, frac),
        tall = inner.some((q) => q.n !== undefined),
        sign = px * (tall ? 0.62 : 0.52),
        w0 = measure(px, inner),
        up = px * (tall ? 0.86 : 0.5),
        low = px * (tall ? 0.6 : 0.4);
      if (y !== undefined) {
        put(px, inner, x + sign, y);
        g.lineWidth = Math.max(2, px * 0.045);
        g.strokeStyle = g.fillStyle;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(x + sign * 0.05, y + px * 0.08);
        g.lineTo(x + sign * 0.25, y - px * 0.02);
        g.lineTo(x + sign * 0.55, y + low);
        g.lineTo(x + sign * 0.92, y - up);
        g.lineTo(x + sign + w0 + px * 0.04, y - up);
        g.stroke();
      }
      return sign + w0 + px * 0.08;
    }
    if (a.c) {
      font(px);
      cw = g.measureText(a.c).width + px * 0.03;
      if (y !== undefined) g.fillText(a.c, x, y);
    }
    font(Math.round(px * 0.6));
    if (y !== undefined) {
      if (a.hi) g.fillText(a.hi, x + cw, y - px * 0.34);
      if (a.lo) g.fillText(a.lo, x + cw, y + px * 0.26);
    }
    return cw + Math.max(g.measureText(a.lo || '').width, g.measureText(a.hi || '').width) + px * 0.04;
  };
  const as = atoms(text, frac);
  const measure = (px, list) => {
    let s = 0;
    for (const a of list) {
      if (a.t !== undefined) {
        font(px, a.t, a.bold);
        s += g.measureText(a.t).width;
      } else if (a.n === undefined) s += index(px, a);
      else {
        font(Math.round(px * part));
        s += Math.max(g.measureText(a.n).width, g.measureText(a.d).width) + px * 0.18;
      }
    }
    return s;
  };
  // One row of atoms, set from x along the middle line y.
  function put(px, row, x, y) {
    for (const a of row) {
      if (a.t !== undefined) {
        font(px, a.t, a.bold);
        g.textAlign = 'left';
        g.fillText(a.t, x, y);
        x += g.measureText(a.t).width;
      } else if (a.n === undefined) {
        g.textAlign = 'left';
        x += index(px, a, x, y);
      } else {
        const fp = Math.round(px * part);
        font(fp);
        const fw = Math.max(g.measureText(a.n).width, g.measureText(a.d).width);
        const cx = x + px * 0.09 + fw / 2;
        g.textAlign = 'center';
        g.fillText(a.n, cx, y - fp * 0.55);
        g.fillText(a.d, cx, y + fp * 0.6);
        g.fillRect(cx - fw / 2 - 2, y - 1.2, fw + 4, 2.4);
        x += fw + px * 0.18;
      }
    }
  }
  let part = 0.76;          // a fraction's digits against the line's; smaller when there are two rows
  const glue = (a) => a.t === undefined || /[0-9A-Za-zα-ω.(△∠√ ]/.test(a.t);
  let px = size,
    rows = [as];
  if (!oneRow && measure(px, as) > w - margin) {
    px = two;
    part = 0.62;
    let best = Infinity,
      cut = Math.ceil(as.length / 2);
    for (let i = 1; i < as.length; i++) {
      const prev = as[i - 1],
        next = as[i];
      const cost =
        Math.abs(measure(px, as.slice(0, i)) - measure(px, as.slice(i))) +
        (prev.t !== undefined && /[，。；？：！]/.test(prev.t) ? 0 : 340) +
        (next.t !== undefined && /[，。；？：、”）)]/.test(next.t) ? 400 : 0) +
        (glue(prev) && glue(next) ? 900 : 0) +
        // an equation stays whole: never next to a sign
        ((prev.t !== undefined && /[=≈≤≥+−×·²³ ]/.test(prev.t)) || (next.t !== undefined && /[=≈≤≥+−×·²³]/.test(next.t)) ? 900 : 0);
      if (cost < best) {
        best = cost;
        cut = i;
      }
    }
    rows = [as.slice(0, cut), as.slice(cut)];
  }
  while (px > 20 && rows.some((r) => measure(px, r) > w - margin)) px--;
  g.fillStyle = color;
  g.textBaseline = 'middle';
  rows.forEach((row, i) => {
    const y = rows.length === 1 ? h * 0.52 : h * (0.28 + 0.46 * i);
    const x = (w - measure(px, row)) / 2;
    put(px, row, x, y);
  });
}

// The same fractions for the HTML board: π/2 → a stacked .ac-fr span (archNotes.css).
export function boardFractions(html) {
  return html.replace(FRAC, (_, n, d) => `<span class="ac-fr"><span>${n}</span><span>${d}</span></span>`);
}

// A root for the HTML board: the sign and its bar are one stroke, as tall as what stands under it.
export const boardRoot = (html) =>
  `<span class="ac-root"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 L2.6 10.4 L6 19.4 L10 0.5"/></svg><span class="ac-rt">${html}</span></span>`;
