// I.90 (2026-12-18): soft wheel scrolling on computers (inertia: the page moves smoothly and slows down to a stop).
// Owner decision 18.12.2026, variant A. Only the mouse wheel and the touchpad on a device with a fine pointer.
// Phones and tablets with touch, the keyboard, the scrollbar, anchor links and find-in-page keep the native scrolling.
// Off when the visitor asks for reduced motion. No outside library. The pages work the same without this file.
(() => {
  const doc = document.documentElement;
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const TAU = 0.11;        // seconds: time constant of the slowdown (smaller = shorter glide)
  const LINE = 16;         // px per line for wheels that report lines (Firefox)
  let target = scrollY;    // where the page goes
  let pos = scrollY;       // where the page is (fractional)
  let last = 0;            // time of the previous frame
  let raf = 0;             // frame request, 0 = not moving
  let set = -1;            // the last value this file gave to the page

  const max = () => Math.max(0, doc.scrollHeight - innerHeight);
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; target = pos = scrollY; };

  // The wheel belongs to an inner part (menu, form, table) when that part can still scroll in this direction,
  // or when the part keeps its scrolling to itself (overscroll-behavior, e.g. the menu list): then the browser decides.
  const inner = (el, dy) => {
    for (; el && el !== document.body && el !== doc; el = el.parentElement) {
      const cs = getComputedStyle(el), oy = cs.overflowY;
      if (oy !== 'auto' && oy !== 'scroll' && oy !== 'overlay') continue;
      if (cs.overscrollBehaviorY && cs.overscrollBehaviorY !== 'auto') return true;
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };
  // The page itself is locked (open menu or dialog): do nothing, as the native scrolling would do.
  const locked = () => getComputedStyle(doc).overflowY === 'hidden' || getComputedStyle(document.body).overflowY === 'hidden';

  const frame = (t) => {
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60);
    last = t;
    target = Math.min(Math.max(target, 0), max());
    pos += (target - pos) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(target - pos) < 0.5) pos = target;
    set = Math.round(pos);
    scrollTo({ top: set, behavior: 'instant' });
    raf = pos === target ? 0 : requestAnimationFrame(frame);
  };

  addEventListener('wheel', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; // zoom and sideways: native
    let dy = e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    if (e.deltaMode === 1) dy *= LINE; else if (e.deltaMode === 2) dy *= innerHeight;
    if (locked() || inner(e.target, dy)) return;
    e.preventDefault();
    if (!raf) { target = pos = scrollY; last = 0; raf = requestAnimationFrame(frame); }
    target = Math.min(Math.max(target + dy, 0), max());
  }, { passive: false });

  // Any other scrolling (keyboard, scrollbar, anchor, form focus, language switch restore) takes over at once.
  addEventListener('scroll', () => { if (raf && Math.abs(scrollY - set) > 2) stop(); else if (!raf) target = pos = scrollY; }, { passive: true });
  addEventListener('keydown', () => { if (raf) stop(); });
  addEventListener('pointerdown', () => { if (raf) stop(); });
  addEventListener('pagehide', stop);
})();
