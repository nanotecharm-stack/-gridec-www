// GRIDEC I.63. Progressively enhance native summaries; no dependency on site.js.
(() => {
  const nodes = document.querySelectorAll('main :is(.answers22,.pair37,.cases30) details');
  if (!nodes.length || !Element.prototype.animate) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  const ease = 'cubic-bezier(.22,1,.36,1)';
  let frame = 0;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; };
  function reveal(summary, targetHeight, size) {
    const rect = summary.getBoundingClientRect();
    const inset = Math.max(0,document.querySelector('header')?.getBoundingClientRect().bottom || 0) + 44;
    const available = innerHeight - rect.top - 24;
    const from = scrollY;
    const distance = Math.min(rect.top - inset, targetHeight - available);
    if (distance < 36 || rect.top < innerHeight * .44) return;

    let previous = from;
    function step() {
      if (Math.abs(scrollY - previous) > 3) return stop();
      const t = size.effect.getComputedTiming().progress;
      if (t == null) return stop();
      window.scrollTo({top:from + distance * t,behavior:'instant'});
      previous = scrollY;
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }
  function finish(d) {
    const item = active.get(d);
    if (!item) return;
    active.delete(d);
    d.open = item.open;
    item.effects.forEach(a => a.cancel());
    item.box.removeAttribute('data-gd-moving');
    d.removeAttribute('data-gd-close');
  }
  function reset() {stop(); [...active.keys()].forEach(finish);}
  ['wheel','touchstart','pointerdown','keydown'].forEach(name =>
    addEventListener(name,stop,{capture:true,passive:true}));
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
      stop();
      const prior = active.get(d);
      const open = prior ? !prior.open : !d.open;
      const pair = d.closest('.pair37');
      const box = pair || d;
      const parts = [...d.children].filter(el=>el!==s);
      const graph = pair?.querySelector('.visual37');
      if (graph) parts.push(graph);
      const height = () => box.getBoundingClientRect().height;
      // Measure both ends with the moving state on, so a trailing margin is counted the same way all the time.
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
      const duration = Math.round(open ? Math.min(520,280+distance*.25) : Math.min(340,230+distance*.16));
      const effects = [];
      const state = {box,open,effects};
      active.set(d,state);
      try {
        const size = box.animate([{height:start+'px'},{height:end+'px'}],
          {duration,easing:open ? (distance>420?'cubic-bezier(.28,.68,.25,1)':ease) : 'cubic-bezier(.4,0,.2,1)',fill:'both'});
        effects.push(size);
        parts.forEach((el,i)=>{
          const from = current[i] || (open ? ['0','translateY(6px)'] : ['1','none']);
          effects.push(el.animate([{opacity:from[0],transform:from[1]},
            {opacity:open?1:0,transform:open?'none':'translateY(3px)'}],
            {duration:open?Math.min(duration-35,280):Math.round(duration*.66),
             delay:open&&!prior?32:0,easing:open?ease:'ease-in',fill:'both'}));
        });
        size.onfinish = () => {if (active.get(d)===state) requestAnimationFrame(()=>{if(active.get(d)===state) finish(d);});};
        if (open) reveal(s, pair ? d.getBoundingClientRect().height : end,size);
      } catch { finish(d); }
    });
  }
})();
