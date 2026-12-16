// GRIDEC 6.7: charts of the four directions (figure.v4-graph on the solution pages). One module for both sides:
// src/templates.mjs imports it and writes the static drawing into the HTML (the page works without JS);
// the browser loads it (type="module") to redraw at the exact width of the figure and to run the monitoring controls.
// Drawing follows the approved reference GRIDEC-6.7-Preview.html (light variant). Texts come from the page JSON.

// Monitoring example: two production areas, 11 time marks. Main supply = area 1 + area 2 at every mark (no losses, no other loads).
export const H = [0, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24];
export const A = [12, 12, 47, 49, 46, 25, 45, 55, 48, 17, 14];
export const B = [16, 19, 22, 21, 18, 21, 24, 17, 15, 16, 19];
export const V = [A.map((v, i) => v + B[i]), A, B];
export const START = 7; // 16:00

const G = '#14533d', CT = '#a64b1c', CU = '#cc6c30', M = '#53635c', I = '#172d24', BG = '#f6f1e9', D = '#d6d8ce', CMP = '#637670';
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const hh = (j) => String(H[j]).padStart(2, '0') + ':00';

// Three illustrations. type: 0 shutdown, 1 two working days, 2 new production line. L: example.graph.labels.
export function paperPlot(type, L, width, uid, alt) {
  const W = Math.max(244, Math.round(width)), small = W < 490, Ht = [small ? 300 : 310, small ? 285 : 320, small ? 300 : 275][type], F = small ? 12 : 14;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Ht}" width="100%" role="img" aria-labelledby="${uid}-t"><title id="${uid}-t">${esc(alt)}</title>` +
    `<defs><pattern id="${uid}" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V6" stroke="${CU}" stroke-width="1.5"/></pattern></defs>`;
  const stripe = `url(#${uid})`;
  const txt = (x, y, t, col = I, anc = 'start', size = F, wt = 400) => { s += `<text x="${x}" y="${y}" font-weight="${wt}" font-size="${size}" text-anchor="${anc}" fill="${col}">${esc(t)}</text>`; };
  const path = (d, c = G, sw = 2.5, dash = '', fill = 'none') => { s += `<path d="${d}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''} fill="${fill}"/>`; };
  const ln = (x, y, u, v, c = D, sw = 1, da = '') => path(`M${x} ${y}L${u} ${v}`, c, sw, da);
  const rect = (x, y, w, h, c, alpha = 1) => { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${alpha < 1 ? ` opacity="${alpha}"` : ''}/>`; };
  const dot = (x, y, r = 4.8, c = CU) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${BG}" stroke-width="1.8"/>`; };
  if (type === 0) {
    const x = (n) => 6 + (W - 12) * (n - 12) / 518, event = x(319);
    txt(1, 21, L[0], I, 'start', F, 500);
    txt(small ? W - 3 : event + 10, 48, L[1], CT, small ? 'end' : 'start');
    for (const y of [65, 96, 127, 158]) ln(5, y, W - 5, y);
    rect(x(300), 65, x(350) - x(300), 93, stripe, 0.67);
    const raw = [[12, 76], [48, 78], [83, 74], [130, 77], [158, 77], [186, 73], [207, 77], [252, 75], [281, 77], [300, 76], [308, 123], [341, 125], [350, 77], [393, 75], [434, 77], [464, 74], [530, 76]];
    const y = (n) => 84 + (n - 76) * 1.19;
    path(raw.map(([a, b], i) => (i ? 'L' : 'M') + x(a) + ' ' + y(b)).join(''));
    txt(1, 193, L[2], I, 'start', F, 500);
    ln(5, 227, W - 5, 227); ln(5, 266, W - 5, 266);
    path(`M6 227H${event}V266H${W - 6}`);
    ln(event, 56, event, 274, CU, 1.45, '4 4');
    dot(event, y(123 + 2 * 11 / 33)); dot(event, 227);
    txt(6, 218, L[3], G); txt(W - 6, 256, L[4], G, 'end'); txt(W - 5, Ht - 6, L[5], M, 'end');
  } else if (type === 1) {
    const x = (n) => 5 + (W - 10) * (n - 12) / 516, y = (n) => 81 + (Ht - 122) * (n - 54) / 210, e = x(354);
    txt(1, 20, L[0], I, 'start', F, 500);
    const key = (i, j, col, dash) => { ln(i, 45, i + 22, 45, col, 2, dash); txt(i + 29, 50, L[j], col); };
    key(1, 7, G, ''); key(small ? 127 : 150, 8, CT, '5 4');
    for (let k = 0; k < 5; k++) ln(5, y(54 + 52.5 * k), W - 5, y(54 + 52.5 * k));
    const d1 = [[12, 233], [88, 231], [111, 220], [140, 118], [168, 107], [210, 86], [250, 133], [270, 110], [320, 85], [350, 102], [372, 221], [400, 232], [465, 227], [528, 235]];
    const d2 = [[12, 228], [80, 229], [110, 215], [140, 110], [175, 102], [210, 79], [240, 120], [280, 98], [319, 83], [350, 97], [372, 163], [400, 169], [435, 158], [476, 166], [528, 170]];
    // Hatch only between the two curves after the end of shift: the outline starts on both curves at the shift marker.
    const tail = (d) => [[354, d[9][1] + (d[10][1] - d[9][1]) * 4 / 22], ...d.slice(10)];
    const pts = (d) => d.map(([a, b]) => x(a) + ' ' + y(b)).join('L');
    path('M' + pts([...tail(d2), ...tail(d1).reverse()]) + 'Z', 'none', 0, '', stripe);
    ln(e, 65, e, y(264), CU, 1.3, '4 4'); txt(e - 8, 73, L[1], CT, 'end', F);
    path('M' + pts(d1), CT, 1.85, '6 4'); path('M' + pts(d2), G, 2.5);
    for (let k = 0; k <= 24; k++) { const u = x(12 + 516 * k / 24); ln(u, y(264), u, y(264) + (k % 6 ? 3 : 6), M, 0.85); if (k % 6 === 0) txt(u, Ht - 15, L[2 + k / 6], M, k === 0 ? 'start' : k === 24 ? 'end' : 'middle'); }
  } else {
    // Drawing proportions 310 : 191 with the limit at 422 of 501. Coordinates of the drawing, not kW.
    const start = 2, end = W - 3, ex = start + (end - start) * 310 / 501, lim = start + (end - start) * 422 / 501;
    txt(1, 22, L[0], I, 'start', F, 500);
    rect(start, 39, ex - start, 21, G); txt(lim - 8, 87, L[2], CT, 'end'); txt(1, 126, L[1], I, 'start', F, 500);
    rect(start, 144, ex - start, 25, G); rect(ex, 144, end - ex, 25, CU, 0.26); rect(lim, 144, end - lim, 25, stripe); ln(ex, 144, ex, 169, BG, 2);
    ln(lim, 31, lim, 188, CT, 1.4, '4 4'); path(`M${lim} 181v7H${end}v-7`, CT, 1.4);
    txt(end, 211, L[3], CT, 'end');
    ln(0, 231, W, 231);
    rect(1, 252, 15, 11, G); txt(24, 263, L[4], M);
    const j = small ? 1 : 250, z = small ? 280 : 252; rect(j, z, 15, 11, CU, 0.32); txt(j + 23, z + 11, L[5], M);
  }
  return s + '</svg>';
}

// Monitoring plot (inner SVG) at width w. active: 0 main supply, 1 area 1, 2 area 2; i: index of the time mark.
export function monitorPlot(w, active, i, compare, uid) {
  const small = w < 510, h = small ? 210 : 258, top = 27, z = h - 32, left = small ? 26 : 33, right = w - 12, F = small ? 12 : 13;
  const x = (t) => left + (right - left) * t / 24, y = (v) => z - (z - top) * v / 80, c = x(H[i]);
  let s = `<defs><pattern id="${uid}" width="5.5" height="5.5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V6" stroke="${G}" opacity=".32" stroke-width="1.2"/></pattern></defs>`;
  const path = (d, col, sw = 1, dash = '', fill = 'none') => { s += `<path d="${d}" stroke="${col}" fill="${fill}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`; };
  const txt = (a, b, t, anchor) => { s += `<text x="${a}" y="${b}" font-size="${F}" text-anchor="${anchor}" fill="${M}">${t}</text>`; };
  const dot = (xx, yy, r, col, stroke = BG, sw = 1.5) => { s += `<circle cx="${xx}" cy="${yy}" r="${r}" fill="${col}" stroke="${stroke}" stroke-width="${sw}"/>`; };
  for (let v = 0; v <= 80; v += 20) { path(`M${left} ${y(v)}H${right}`, v ? D : M, v ? 0.85 : 1); txt(left - 9, y(v) + 4, v, 'end'); }
  for (let t = 0; t <= 24; t++) { path(`M${x(t)} ${z}v${t % 4 ? 3 : 6}`, M, 0.85); if (!(t % 4)) txt(x(t), z + 23, String(t).padStart(2, '0'), 'middle'); }
  const curve = (j) => V[j].map((v, n) => (n ? 'L' : 'M') + x(H[n]) + ' ' + y(v)).join('');
  if (!compare) path(curve(active) + `L${right} ${z}H${left}Z`, 'none', 0, '', `url(#${uid})`);
  else for (const j of [(active + 1) % 3, (active + 2) % 3]) { path(curve(j), CMP, 1.7, j === (active + 1) % 3 ? '7 4' : '1 4'); dot(c, y(V[j][i]), 3.5, CMP); }
  path(curve(active), G, 2.5);
  V[active].forEach((v, j) => { if (j !== i) dot(x(H[j]), y(v), 2.9, BG, G, 1.5); });
  path(`M${c} ${top - 12}V${z}`, CU, 1.35, '3 4');
  dot(c, y(V[active][i]), 6, CU, BG, 2); path(`M${c - 4} 10h8l-4 5z`, CU, 1, '', CU);
  return { h, svg: s };
}
const wire = (j) => `M50 26H${j === 1 ? 17 : 83}V74`;
const flow = (active) => 'M50 1V26' + (active ? wire(active) : '');

// Static monitoring block (no JS): main supply at 16:00, the three readings, the curve and the caption. No controls.
// T: { names: [3], qty, unit, alt, compare, prev, next, time }
export function monitorHTML(T, uid) {
  const { h, svg } = monitorPlot(560, 0, START, false, uid);
  const node = (j) => `<span class="c7-node${j === 0 ? ' on' : ''}" data-id="${j}"><span class="c7-name">${esc(T.names[j])}</span><span class="c7-meter"><em>${V[j][START]}</em><small>${esc(T.unit)}</small></span></span>`;
  return `<div class="c7-dia"><svg viewBox="0 0 100 165" preserveAspectRatio="none" aria-hidden="true"><path class="c7-wire" d="${wire(1)}${wire(2)}"/><path class="c7-flow" d="${flow(0)}"/></svg>${[0, 1, 2].map(node).join('')}</div>
    <div class="c7-box"><div class="c7-plothead"><div class="c7-qty">${esc(T.qty)} <span>· ${esc(T.unit)}</span></div><div class="c7-time"><output>${hh(START)}</output></div></div>
    <svg class="c7-plot" viewBox="0 0 560 ${h}" role="img" aria-labelledby="${uid}-t"><title id="${uid}-t">${esc(T.alt)}. ${hh(START)}: ${[0, 1, 2].map((j) => `${esc(T.names[j])} ${V[j][START]} ${esc(T.unit)}`).join(', ')}</title>${svg}</svg><div class="c7-legend" hidden></div></div>`;
}

// ---------- Browser ----------
function initPaper(fig) {
  const box = fig.querySelector('.c7-paper'); const d = JSON.parse(fig.dataset.c7);
  let last = 0;
  const draw = () => { const w = Math.round(box.clientWidth); if (w && w !== last) { last = w; box.innerHTML = paperPlot(d.type, d.labels, w, d.uid, d.alt); } };
  new ResizeObserver(draw).observe(box); draw();
}

function initMonitor(fig) {
  const T = JSON.parse(fig.dataset.c7), uid = T.uid;
  let active = 0, i = START, compare = false;
  const $ = (q) => fig.querySelector(q), mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const press = (e, v) => e.setAttribute('aria-pressed', String(v));
  // Controls appear only with JS: compare switch, arrows, node buttons, slider, legend.
  const cmp = mk('button', 'c7-compare', T.compare); cmp.type = 'button'; $('.c7-head').append(cmp);
  const nodes = [...fig.querySelectorAll('.c7-node')].map((sp) => { const b = mk('button', 'c7-node'); b.type = 'button'; b.dataset.id = sp.dataset.id; b.innerHTML = sp.innerHTML; sp.replaceWith(b); return b; });
  const out = $('.c7-time output'), prev = mk('button', 'c7-arrow', '←'), next = mk('button', 'c7-arrow', '→');
  prev.type = next.type = 'button'; prev.setAttribute('aria-label', T.prev); next.setAttribute('aria-label', T.next);
  out.before(prev); out.after(next);
  const plot = $('.c7-plot'), legend = $('.c7-legend'), flowEl = $('.c7-flow'), dia = $('.c7-dia svg');
  plot.setAttribute('role', 'slider'); plot.setAttribute('tabindex', '0'); plot.removeAttribute('aria-labelledby'); plot.setAttribute('aria-label', T.time);
  plot.setAttribute('aria-valuemin', '0'); plot.setAttribute('aria-valuemax', '10'); plot.querySelector('title')?.remove();
  const keys = T.names.map((n, j) => { const b = mk('button', '', n); b.type = 'button'; b.dataset.id = j; legend.append(b); return b; });
  const choose = (j) => { active = j; update(); };
  const draw = () => {
    const w = Math.round(plot.clientWidth) || 560; const r = monitorPlot(w, active, i, compare, uid);
    plot.setAttribute('viewBox', `0 0 ${w} ${r.h}`); plot.innerHTML = r.svg;
    dia.setAttribute('viewBox', `0 0 100 ${Math.round(dia.clientHeight) || 165}`); flowEl.setAttribute('d', flow(active));
  };
  function update() {
    legend.hidden = !compare; press(cmp, compare);
    nodes.forEach((e, j) => {
      press(e, j === active); e.classList.remove('on'); e.querySelector('em').textContent = V[j][i]; e.setAttribute('aria-label', `${T.names[j]}, ${V[j][i]} ${T.unit}`);
      const k = keys[j]; press(k, j === active); k.className = j === active ? '' : j === (active + 1) % 3 ? 'd1' : 'd2';
    });
    out.textContent = hh(i); prev.disabled = i === 0; next.disabled = i === 10;
    plot.setAttribute('aria-valuenow', i); plot.setAttribute('aria-valuetext', `${hh(i)}, ${T.names[active]} ${V[active][i]} ${T.unit}`);
    draw();
  }
  const move = (n) => { n = Math.min(10, Math.max(0, n)); if (i !== n) { i = n; update(); } };
  const pick = (e) => { const r = plot.getBoundingClientRect(), l = r.width < 510 ? 26 : 33, t = (e.clientX - r.left - l) / (r.width - 12 - l) * 24; move(H.reduce((j, v, k) => (Math.abs(v - t) < Math.abs(H[j] - t) ? k : j), 0)); };
  // Touch: a tap or a horizontal drag picks the time; vertical scrolling stays with the page (touch-action: pan-y).
  plot.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') plot.setPointerCapture(e.pointerId); pick(e); });
  plot.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || e.buttons) pick(e); });
  plot.addEventListener('keydown', (e) => { const n = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: 10 }[e.key]; if (n !== undefined) { e.preventDefault(); move(n); } });
  prev.addEventListener('click', () => move(i - 1)); next.addEventListener('click', () => move(i + 1));
  cmp.addEventListener('click', () => { compare = !compare; update(); });
  nodes.forEach((b, j) => b.addEventListener('click', () => choose(j))); keys.forEach((b, j) => b.addEventListener('click', () => choose(j)));
  let last = 0; new ResizeObserver(() => { const w = Math.round(plot.clientWidth); if (w !== last) { last = w; draw(); } }).observe(fig);
  fig.classList.add('c7-live');
  update();
}

if (typeof document !== 'undefined') {
  const run = () => document.querySelectorAll('figure.c7[data-c7]').forEach((f) => (f.matches('.c7-mon') ? initMonitor(f) : initPaper(f)));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
}
