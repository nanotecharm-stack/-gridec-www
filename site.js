// GRIDEC site behaviour. The pages work without this file; it only adds motion and menu comfort.
(() => {
  const doc = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: clear over a photo hero, solid after the hero.
  const top = document.getElementById('top');
  const hero = document.querySelector('.hero, .photo-hero');
  if (top && hero) {
    // 2.4.13: 'scrolled' = the page has moved but the hero is still under the header: the header gets a dark glass band,
    // so the logo and the menu never sit on the hero heading.
    const onScroll = () => { top.classList.toggle('solid', scrollY > hero.offsetHeight - 90); top.classList.toggle('scrolled', scrollY > 12); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Keep the chosen sector only across translations of the same solution.
  if (document.querySelector('.sector-context46')) {
    const key = new URLSearchParams(location.search).get('sector');
    document.querySelectorAll('a.lang, a.flang').forEach(a => {
      const target = new URL(a.href);
      target.searchParams.set('sector', key);
      a.href = target.href;
    });
  }

  // Language change (2.4.13): remember the place on the page, so the other language opens at the same place.
  document.querySelectorAll('a.lang, a.flang').forEach((a) => a.addEventListener('click', () => {
    try {
      const o = (top ? top.offsetHeight : 72) + 8;
      const parts = [...document.querySelectorAll('main > .studio > *,main > :not(.studio)')];
      let i = 0;
      parts.forEach((el, n) => { if (el.getBoundingClientRect().top <= o) i = n; });
      const r = parts[i] ? parts[i].getBoundingClientRect() : { top: 0, height: 1 };
      const open = Array.from(document.querySelectorAll('main details.v4-det'), (d,j) => d.open ? j : -1).filter(j => j >= 0);
      const state = { open, t: Date.now(), i, f: r.height ? (o - r.top) / r.height : 0, o, top: scrollY < 8, end: scrollY + innerHeight >= doc.scrollHeight - 4 };
      // Anchor to the visible subsection when the previous section still peeks out below the header.
      if (!state.top && !state.end) {
        const blocks = [...document.querySelectorAll('main .pair37[id], main details[open][id], main .spread37[id]')];
        const nearest = blocks.map(el => ({ id: el.id, rect: el.getBoundingClientRect() }))
          .filter(({rect}) => rect.bottom > o && rect.top < Math.min(innerHeight * .45, o + 150))
          .sort((a,b) => Math.abs(a.rect.top-o) - Math.abs(b.rect.top-o))[0];
        if (nearest) {
          state.anchor = nearest.id;
          state.offset = nearest.rect.top;
        }
      }
      if (location.protocol === 'about:' && window.parent !== window) window.previewSwap = state;
      else sessionStorage.setItem('gridecLang', JSON.stringify(state));
    } catch (e) { /* no storage: the page opens at the top, as before */ }
  }));

  // Mobile menu: close on Escape, on a link, and on a click outside.
  const menu = document.querySelector('.mobile-menu');
  if (menu) {
    menu.addEventListener('toggle', () => top.classList.toggle('menu-open', menu.open));
    // I.84: Escape closes the menu; when the focus was in the menu, it goes back to the menu button.
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !menu.open) return;
      const inside = menu.contains(document.activeElement);
      menu.open = false;
      if (inside) menu.querySelector('summary').focus();
    });
    menu.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  }

  // Reveal on scroll (2.4.3). Rule: content is visible by default; the motion is only an extra effect.
  // Nothing is hidden in the markup or at load. A part that is below the first screen gets a short
  // fade-in animation at the moment before it enters the screen. If the script, the observer or the
  // animation does not run, the part is simply visible.
  const targets = document.querySelectorAll('.sol-h, .dir, .mon-in > *, .pair h2, .strips, .coop-list li, .coop .text-link, .spec-row, .dir-row, .others-heading, .contact-cta > *, .section-body > *');
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      // Play the effect only if the part is still at the lower edge. A part that is already well inside
      // the screen (anchor link, fast jump) stays as it is, without a flash.
      if (e.target.getBoundingClientRect().top > innerHeight * 0.82) {
        e.target.addEventListener('animationend', () => e.target.classList.remove('rvp'), { once: true });
        e.target.classList.add('rvp');
      }
    }), { rootMargin: '0px 0px 90px 0px' });
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return; // first screen: no effect
      el.style.animationDelay = Math.min([...el.parentElement.children].indexOf(el), 4) * 70 + 'ms';
      io.observe(el);
    });
    // Footer parts: they carry .rv in the markup, as on the live site. The footer is not changed.
    const fio = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); fio.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('footer .rv').forEach((el) => fio.observe(el));
    addEventListener('beforeprint', () => document.querySelectorAll('footer .rv').forEach((el) => el.classList.add('in')));
  }

  if (!('IntersectionObserver' in window) || still) document.querySelectorAll('footer .rv').forEach((el) => el.classList.add('in'));

  // Footer reveal: the styles need the real heights of the footer and the header (as on the live site).
  const rev = document.querySelector('.footrev'), foot = rev && rev.querySelector('footer');
  if (foot && window.ResizeObserver) {
    new ResizeObserver(() => {
      rev.style.setProperty('--fh', foot.offsetHeight + 'px');
      if (top) rev.style.setProperty('--hh', top.offsetHeight + 'px');
    }).observe(foot);
  }

  // Industry strips: one open at a time.
  const group = document.querySelector('[data-strips]');
  if (!group) {
    const strips = [...document.querySelectorAll('.strip')];
    const open = (s) => strips.forEach((x) => x.classList.toggle('open', x === s));
    strips.forEach((s) => ['mouseenter', 'focus', 'click'].forEach((ev) => s.addEventListener(ev, () => open(s))));
  } else {
    // Industries with a linked example task (phase 1, 2026-12-12; phase 1.1 corrections).
    // Desktop: the link stays under the group. Phone (<= 760 px): the link moves right under the open picture.
    // Keyboard: arrow keys move the focus AND choose the industry (one tab stop); Enter and Space choose too.
    // Mouse: hover chooses after a short delay (180 ms), so a quick diagonal move to the link does not switch pictures on the way.
    // A click chooses at once and holds that industry while the pointer stays on the pictures or on the link.
    // The hold ends when the pointer leaves both, or with a click on another industry. Touch has no hover delay. Leaving does not reset.
    const btns = [...group.querySelectorAll('.strip')];
    const box = document.getElementById('ind-link');
    const link = box.querySelector('a'), words = link.querySelector('span');
    const phone = matchMedia('(max-width: 47.5em)');
    const DELAY = 180;
    let active = btns[0], timer = 0, held = false, release = 0;
    const place = () => { if (phone.matches) active.after(box); else group.after(box); };
    const choose = (b) => {
      active = b;
      btns.forEach((x) => { const on = x === b; x.classList.toggle('open', on); x.setAttribute('aria-expanded', on); x.tabIndex = on ? 0 : -1; });
      link.href = b.dataset.href; words.textContent = b.dataset.text;
      place();
    };
    const cancel = () => { clearTimeout(timer); timer = 0; };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => { cancel(); held = true; choose(b); });
      b.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse' || phone.matches || held || b === active) return;
        cancel(); timer = setTimeout(() => { timer = 0; choose(b); }, DELAY);
      });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') cancel(); });
      b.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!k) return;
        e.preventDefault(); cancel();
        const n = btns[(i + k + btns.length) % btns.length];
        choose(n); n.focus();
      });
    });
    // the hold zone: the pictures and the link
    [group, box].forEach((z) => {
      z.addEventListener('pointerenter', () => clearTimeout(release));
      z.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(release); release = setTimeout(() => { held = false; }, 400); });
    });
    phone.addEventListener('change', place);
    place();
  }

  // Sectors 03 (2026-12-13): home #industries. Wide screens: mouse hover or keyboard focus on a row shows its photo and marks
  // the row; leaving keeps the last choice; no automatic change. The rows stay real links (click / Enter open the page).
  // The new photo fades in above the previous one, which stays opaque underneath until the next change.
  const s3 = document.querySelector('[data-sector03]');
  if (s3) {
    const rows = [...s3.querySelectorAll('.sector03-row')], phs = [...s3.querySelectorAll('.sector03-ph')];
    let cur = 0;
    const pick = (i) => {
      if (i === cur) return;
      rows[cur].classList.remove('is-on'); rows[i].classList.add('is-on');
      phs.forEach((p, j) => p.classList.toggle('is-prev', j === cur));
      phs[cur].classList.remove('is-on'); phs[i].classList.remove('is-prev'); phs[i].classList.add('is-on');
      cur = i;
    };
    const restoreSector = () => {
      const index = rows.findIndex(row => row.id && '#' + row.id === location.hash);
      if (index >= 0) pick(index);
    };
    restoreSector();
    addEventListener('hashchange', restoreSector);
    rows.forEach((r, i) => {
      r.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pick(i); });
      r.addEventListener('focus', () => pick(i));
    });
  }

  // Soft parallax on large photos.
  const par = [...document.querySelectorAll('[data-parallax] img')];
  if (par.length && !still) {
    const move = () => par.forEach((img) => {
      const r = img.closest('[data-parallax]').getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.transform = 'translate3d(0,' + (p * -6).toFixed(2) + '%,0) scale(1.12)';
    });
    addEventListener('scroll', move, { passive: true });
    move();
  }

  // Decorative three-phase curves in the monitoring block. A drawing, not measured data.
  const c = document.querySelector('canvas.wave');
  if (c) {
    const x = c.getContext('2d');
    let W = 0, H = 0, on = false;
    const t0 = performance.now();
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const cols = ['rgba(224,138,75,.85)', 'rgba(246,241,233,.34)', 'rgba(74,150,112,.7)'];
    const draw = (now) => {
      const t = (now - t0) / 1000;
      x.clearRect(0, 0, W, H);
      // Brief 2.3.1 final, item 12: the curves stay in the free band below the button.
      const btn = c.parentElement.querySelector('.mon-in .btn');
      const top = btn ? btn.getBoundingClientRect().bottom - c.getBoundingClientRect().top : H * 0.8;
      const band = H - top, gap = 16;
      const amp = Math.min(H * 0.07, 62, band / 2 - gap), mid = top + band / 2, k = (Math.PI * 2) / Math.max(W / 3.2, 300);
      if (amp < 6) return;
      for (let p = 0; p < 3; p++) {
        x.beginPath(); x.strokeStyle = cols[p]; x.lineWidth = p === 0 ? 1.7 : 1.2;
        for (let px = 0; px <= W; px += 3) {
          const y = mid + Math.sin(px * k - t * 1.4 + p * 2.0944) * amp;
          px ? x.lineTo(px, y) : x.moveTo(px, y);
        }
        x.stroke();
      }
      if (on && !still) requestAnimationFrame(draw);
    };
    size();
    addEventListener('resize', () => { size(); draw(performance.now()); });
    new IntersectionObserver((es) => { const was = on; on = es[0].isIntersecting; if (on && !was) requestAnimationFrame(draw); }).observe(c);
    draw(performance.now());
  }

  // Phase 4.0: context hint of the enquiry form. Only the placeholder changes; a typed message is never touched.
  const prompt = document.body.dataset.prompt;
  const msg = document.getElementById('ptfMsg');
  if (prompt && msg) msg.placeholder = prompt;

  // Phase 4.0: a section opened by its address (#check). On a direct visit, on a history step and on a repeated click of the
  // same link, the section opens and comes into view below the header (CSS scroll-margin-top).
  const openTarget = (smooth) => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el || el.tagName !== 'DETAILS') return;
    el.open = true;
    el.scrollIntoView({ behavior: smooth && !still ? 'smooth' : 'auto', block: 'start' });
  };
  addEventListener('hashchange', () => openTarget(true));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.pathname !== location.pathname || a.hash !== location.hash || !a.hash) return;
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (el?.tagName === 'DETAILS') { e.preventDefault(); openTarget(true); }
  });
  if (location.hash) { openTarget(false); addEventListener('load', () => openTarget(false), { once: true }); }

  // GRIDEC 6.7: the charts of the four directions run from /charts.js (module, loaded on those pages only).

  // I.84: compact header and the page title in the header (CSS: src/edition84.css).
  // Compact after 80 px of scroll, normal again at 24 px or less (two limits, so small moves do not switch it).
  // While the mobile menu is open, the state does not change. At load, after a reload in the middle of a page
  // and after a step back in the history, the header takes the correct state at once, without motion.
  // The title is visible only when the bottom edge of the H1 is under the compact header and the text fits in the
  // free part of the row, in HY and in EN. Only on phones and tablets (≤ 1150 px, the breakpoint of the menu button):
  // owner decision 17.12.2026 — the desktop header (> 1150 px) stays as in I.83, without compact state and title.
  if (top) {
    const ENTER = 80, EXIT = 24, SPACE = 20;
    const title = top.querySelector('.hd-title');
    const h1 = title && document.querySelector('main h1');
    const narrow = matchMedia('(max-width: 1150px)'); // the same query as the CSS (src/edition84.css)
    let compact = top.classList.contains('is-compact'), fits = false, small = 0, full = 0, settle = true;
    let pair = null;
    try { pair = title && JSON.parse(title.dataset.pair || 'null'); } catch (e) { /* no pair: own check only */ }
    // free part of the row in the compact state: from the logo to the next visible part of the row
    const room = () => {
      const box = top.getBoundingClientRect();
      const logo = top.querySelector('.logo').getBoundingClientRect();
      const next = [...top.querySelector('.header-row').children]
        .filter((el) => el !== title && !el.classList.contains('logo'))
        .map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.left > logo.right)
        .reduce((m, r) => Math.min(m, r.left), box.right);
      const x = logo.right - box.left + SPACE;
      return { x, w: Math.floor(next - box.left - SPACE - x) };
    };
    // put in the texts of the other language page for one measurement; returns the function that takes them out
    const other = () => {
      const undo = [];
      const text = (el, v) => { if (el && v != null) { const old = el.textContent; el.textContent = v; undo.push(() => { el.textContent = old; }); } };
      const attr = (el, n, v) => { if (el) { const old = el.getAttribute(n); el.setAttribute(n, v); undo.push(() => { if (old === null) el.removeAttribute(n); else el.setAttribute(n, old); }); } };
      const locale = top.querySelector('.locale');
      attr(top, 'lang', pair.lang);
      attr(locale, 'lang', doc.lang);
      // I.92: the label sits inside the size holder (.w92 > span); change only the label, never the holder.
      text(locale && (locale.querySelector('.w92 > span') || locale.querySelector('span')), pair.locale);
      text(top.querySelector('.hd-contact .w92 > span') || top.querySelector('.hd-contact span'), pair.discuss);
      top.querySelectorAll('.nav a').forEach((a, i) => text(a, pair.nav && pair.nav[i]));
      text(title, pair.title);
      return () => undo.reverse().forEach((f) => f());
    };
    const quiet = (fn) => { top.classList.add('hd-still'); fn(); void top.offsetHeight; top.classList.remove('hd-still'); };
    const measure = () => quiet(() => {
      top.classList.remove('is-compact');
      full = top.offsetHeight;
      top.classList.add('is-compact');
      small = top.offsetHeight;
      fits = false;
      if (title && h1 && narrow.matches) {
        const own = room();
        top.style.setProperty('--hd-title-x', own.x + 'px');
        top.style.setProperty('--hd-title-w', Math.max(0, own.w) + 'px');
        fits = own.w > 0 && title.scrollWidth <= own.w;
        // the same check with the texts of the other language page: both fit, or the title stays hidden in both
        if (fits && pair) {
          const back = other();
          const alt = room();
          top.style.setProperty('--hd-title-w', Math.max(0, alt.w) + 'px');
          fits = alt.w > 0 && title.scrollWidth <= alt.w;
          back();
          top.style.setProperty('--hd-title-w', Math.max(0, own.w) + 'px');
        }
      }
      top.classList.toggle('is-compact', compact);
      top.style.setProperty('--hd-gap', Math.max(0, full - small) + 'px');
    });
    const update = (instant) => {
      if (menu && menu.open && narrow.matches) return; // frozen while the menu is open
      const next = narrow.matches && (compact ? scrollY > EXIT : scrollY > ENTER);
      const titleOn = next && fits && h1.getBoundingClientRect().bottom <= small;
      const apply = () => { top.classList.toggle('is-compact', next); top.classList.toggle('has-title', titleOn); };
      if (instant || settle) quiet(apply); else apply();
      compact = next;
    };
    // one animation frame per kind of event (scroll, resize, fonts), so one never drops the other
    const later = (fn) => { let frame = 0; return () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; fn(); }); }; };
    measure(); update(true);
    addEventListener('scroll', later(() => update(false)), { passive: true });
    addEventListener('resize', later(() => { measure(); update(true); }));
    // across the 1150 px breakpoint (window size, device rotation): the new state at once, without motion
    narrow.addEventListener('change', () => { measure(); update(true); });
    if (document.fonts) { document.fonts.ready.then(() => { measure(); update(true); }); document.fonts.addEventListener('loadingdone', later(() => { measure(); update(true); })); }
    // the browser puts the page back at its old place after a reload: no motion for that first jump
    addEventListener('load', () => { measure(); update(true); setTimeout(() => { settle = false; update(true); }, 300); }, { once: true });
    if (document.readyState === 'complete') setTimeout(() => { settle = false; }, 300);
    addEventListener('pageshow', (e) => { if (e.persisted) { measure(); update(true); } });
    if (menu) menu.addEventListener('toggle', () => { if (!menu.open) update(false); });
  }
})();
