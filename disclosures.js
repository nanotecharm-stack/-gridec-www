// GRIDEC I.63 / I.109. Progressively enhance native summaries; no dependency on site.js.
// I.109: one calm curve that starts from rest; the page never scrolls by itself; heavy first layout happens before
// the motion starts; the title, the mark and the arrow move for exactly as long as the panel.
(() => {
  const nodes = document.querySelectorAll('main :is(.answers22,.pair37,.cases30) details');
  if (!nodes.length || !Element.prototype.animate) return;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  const curve = 'cubic-bezier(.33,0,.15,1)';

  // The medium weight is used only by opened lists. Load it early, so the text does not change its font during the motion.
  const fonts = () => { document.fonts?.load?.('500 16px Mardoto', 'Աa1').catch(() => {}); };
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(fonts, {timeout:2000}) : setTimeout(fonts, 600));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, {once:true});

  function finish(d) {
    const item = active.get(d);
    if (!item) return;
    active.delete(d);
    d.open = item.open;
    item.effects.forEach(a => a.cancel());
    item.box.removeAttribute('data-gd-moving');
    d.removeAttribute('data-gd-close');
    if (!active.size) root.removeAttribute('data-gd-active');
  }
  function reset() {[...active.keys()].forEach(finish);}
  ['pagehide','beforeprint','hashchange'].forEach(name=>addEventListener(name,reset,true));
  let width = innerWidth;
  addEventListener('resize',()=>{if (innerWidth !== width) {width = innerWidth;reset();}});
  reduce.addEventListener?.('change',reset);
  document.addEventListener('focusin',e=>{
    for (const [d] of active) if (d.contains(e.target) && !d.querySelector('summary').contains(e.target)) finish(d);
  });
  for (const d of nodes) {
    const s = d.querySelector(':scope > summary');
    if (!s || s.dataset.gdReady) continue;
    s.dataset.gdReady = '1';
    s.addEventListener('click',e=>{
      if (reduce.matches || e.defaultPrevented || e.target.closest('a,button,input')) return;
      e.preventDefault();
      const prior = active.get(d);
      const open = prior ? !prior.open : !d.open;
      const pair = d.closest('.pair37');
      const box = pair || d;
      const parts = [...d.children].filter(el=>el!==s);
      const graph = pair?.querySelector('.visual37');
      if (graph) parts.push(graph);
      const height = () => box.getBoundingClientRect().height;
      // Measure both ends with the moving state on, so a trailing margin is counted the same way all the time.
      root.setAttribute('data-gd-active','');
      box.setAttribute('data-gd-moving','');
      const start = height();
      const current = parts.map(el=>prior ? [getComputedStyle(el).opacity,getComputedStyle(el).transform] : null);
      if (prior) {
        prior.effects.forEach(a=>a.cancel());
        active.delete(d);
      }
      // Measure intrinsic endpoints; no max-height guess and no fixed height at rest.
      d.toggleAttribute('data-gd-close',!open);
      d.open = open;
      const end = height();
      d.open = true;
      const distance = Math.abs(end-start);
      const duration = Math.round(open ? Math.min(640,360+distance*.32) : Math.min(520,320+distance*.22));
      d.style.setProperty('--gd-ms',duration+'ms');
      const effects = [];
      const state = {box,open,effects};
      active.set(d,state);
      try {
        const size = box.animate([{height:start+'px'},{height:end+'px'}],{duration,easing:curve,fill:'both'});
        effects.push(size);
        parts.forEach((el,i)=>{
          const from = current[i] || (open ? ['0','translateY(-6px)'] : ['1','none']);
          effects.push(el.animate([{opacity:from[0],transform:from[1]},
            {opacity:open?1:0,transform:open?'none':'translateY(-6px)'}],
            {duration:Math.round(duration*(open?.72:.55)),delay:open&&!prior?Math.round(duration*.16):0,
             easing:open?'cubic-bezier(.25,.1,.25,1)':'cubic-bezier(.4,0,.6,1)',fill:'both'}));
        });
        size.onfinish = () => {if (active.get(d)===state) finish(d);};
        // Hold the first frame while the browser lays out and paints the new content, then start all parts together.
        effects.forEach(a=>a.pause());
        requestAnimationFrame(()=>requestAnimationFrame(()=>{if (active.get(d)===state) effects.forEach(a=>a.play());}));
      } catch { finish(d); }
    });
  }
})();
