// I.90 (2026-12-18): soft wheel scrolling on computers (inertia: the page moves smoothly and slows down to a stop).
// Owner decision 18.12.2026, variant A. Only the mouse wheel and the touchpad on a device with a fine pointer.
// Phones and tablets with touch, the keyboard, the scrollbar, anchor links and find-in-page keep the native scrolling.
// Off when the visitor asks for reduced motion. No outside library. The pages work the same without this file.
// I.91 (2026-12-18): the soft mode starts only when the page is ready (after load and a quiet moment). Before that the
// wheel scrolls natively at once: a wheel listener makes the browser wait for the page script, and just after load the
// page is busy (owner report: first wheel after load did nothing). The page height is kept from a ResizeObserver, so
// a frame of the glide does not force a layout.
(() => {
  const doc = document.documentElement;
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const TAU = 0.2;         // seconds: time constant of the slowdown (smaller = shorter glide). I.91: owner chose variant B (0.11 felt too fast)
  const LINE = 16;         // px per line for wheels that report lines (Firefox)
  let target = 0;          // where the page goes
  let pos = 0;             // where the page is (fractional)
  let last = 0;            // time of the previous frame
  let raf = 0;             // frame request, 0 = not moving
  let set = -1;            // the last value this file gave to the page
  let max = 0;             // the largest scroll position, kept up to date by the observer below

  const measure = () => { max = Math.max(0, doc.scrollHeight - innerHeight); };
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
    target = Math.min(Math.max(target, 0), max);
    pos += (target - pos) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(target - pos) < 0.5) pos = target;
    set = Math.round(pos);
    scrollTo({ top: set, behavior: 'instant' });
    raf = pos === target ? 0 : requestAnimationFrame(frame);
  };

  const onWheel = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; // zoom and sideways: native
    let dy = e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    if (e.deltaMode === 1) dy *= LINE; else if (e.deltaMode === 2) dy *= innerHeight;
    if (locked() || inner(e.target, dy)) return;
    e.preventDefault();
    if (!raf) { target = pos = scrollY; last = 0; raf = requestAnimationFrame(frame); }
    target = Math.min(Math.max(target + dy, 0), max);
  };

  const start = () => {
    measure();
    new ResizeObserver(measure).observe(document.body);
    addEventListener('resize', measure, { passive: true });
    target = pos = scrollY;
    addEventListener('wheel', onWheel, { passive: false });
    // Any other scrolling (keyboard, scrollbar, anchor, form focus, language switch restore) takes over at once.
    addEventListener('scroll', () => { if (raf && Math.abs(scrollY - set) > 2) stop(); else if (!raf) target = pos = scrollY; }, { passive: true });
    addEventListener('keydown', () => { if (raf) stop(); });
    addEventListener('pointerdown', () => { if (raf) stop(); });
    addEventListener('pagehide', stop);
  };
  const quiet = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') quiet(); else addEventListener('load', quiet, { once: true });
})();
