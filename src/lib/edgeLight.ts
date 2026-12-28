// A light that runs around the edge of a card. The page has one light only, so two cards are never lit together.
// It is drawn as short pieces of an SVG outline and moved along it, so its speed is the same on long and short sides.
// Colours: --edge-* in colours.css. Rules: .card-light in global.css.
const NS = 'http://www.w3.org/2000/svg';
const LENGTH = 26; // length of the light, in % of the border

export function edgeLight() {
  const cards = [...document.querySelectorAll<HTMLElement>('.card-box.whole')], form = document.querySelector<HTMLElement>('.contact-card');
  if ((!cards.length && !form) || !CSS.supports('clip-path', 'path("M0 0H1V1Z")') || !CSS.supports('color', 'color-mix(in srgb, red, blue)')) return; // then a plain blue border shows on hover
  document.documentElement.classList.add('edge-ok');

  const still = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(hover: none), (max-width: 47.99rem)');
  const make = (name: string, attributes: Record<string, string | number> = {}) => { const e = document.createElementNS(NS, name); for (const k in attributes) e.setAttribute(k, String(attributes[k])); return e; };

  // the pieces of the light, from the end of the tail to the head
  const pieces = (n: number) => Array.from({ length: n }, (_, i) => {
    const u = (i + .5) / n, step = LENGTH / n, from = i * step, long = step + (u > .6 ? .03 : 0);
    const yellow = Math.max(0, Math.min(1, (u - .6) / .32)), r = make('rect', { pathLength: 100, 'stroke-dasharray': `0 ${from} ${long} ${100 - from - long}` });
    r.style.stroke = `color-mix(in srgb, var(--edge-head) ${Math.round(yellow * 100)}%, var(--edge-tail))`;
    r.style.strokeOpacity = Math.min(1, u / .6).toFixed(3);
    return r;
  });
  const light = document.createElement('span'), outside = document.createElement('span'), glow = make('svg', { class: 'card-light-glow' }), line = make('svg', { class: 'card-light-line' });
  light.className = 'card-light'; light.setAttribute('aria-hidden', 'true');
  glow.append(...pieces(14)); outside.append(glow); outside.className = 'card-light-outside';
  // for "reduce motion": the whole border, still, from blue to yellow
  const shade = make('linearGradient', { id: 'edge-still', x1: 0, y1: 0, x2: 1, y2: 1 });
  shade.append(make('stop', { class: 'from' }), make('stop', { offset: 1, class: 'to' }));
  line.append(shade, make('rect', { class: 'whole-border', stroke: 'url(#edge-still)' }), ...pieces(44)); light.append(outside, line);

  let card: HTMLElement | null = null, once = false, leaving = 0;
  let mouse: HTMLElement | null = null, focus: HTMLElement | null = null;
  const waiting = new Set<HTMLElement>(); // cards that should get their single turn

  const measure = () => {
    if (!card) return;
    const w = card.offsetWidth, h = card.offsetHeight, r = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0;
    light.querySelectorAll('rect').forEach((e) => { for (const [k, v] of Object.entries({ x: 1, y: 1, width: w - 2, height: h - 2, rx: Math.max(0, r - 1) })) e.setAttribute(k, String(v)); });
    // the glow is cut out over the card, so the glass stays clear
    const a = (x: number, y: number) => `A${r} ${r} 0 0 1 ${x} ${y}`;
    outside.style.clipPath = `path(evenodd, "M-60 -60H${w + 60}V${h + 60}H-60Z M${r} 0H${w - r}${a(w, r)}V${h - r}${a(w - r, h)}H${r}${a(0, h - r)}V${r}${a(r, 0)}Z")`;
  };
  const size = new ResizeObserver(measure);

  function start(to: HTMLElement, single: boolean) {
    card = to; once = single;
    light.classList.toggle('still', still.matches);
    to.append(light); measure(); size.observe(to);
    light.getBoundingClientRect(); // so that the fade starts from zero
    light.classList.add('on');
  }
  function stop(ms: number) {
    light.style.setProperty('--out', `${ms}ms`); light.classList.remove('on');
    clearTimeout(leaving);
    leaving = window.setTimeout(() => { leaving = 0; size.disconnect(); light.remove(); card = null; update(); }, ms);
  }
  function update() {
    const wanted = mouse ?? focus;
    if (wanted) {
      if (!card) return start(wanted, false);
      if (card !== wanted) return stop(150); // the light leaves the old card first, then comes to this one
      clearTimeout(leaving); leaving = 0; once = false; light.classList.add('on');
    } else if (card) { if (!once && !leaving) stop(500); }
    else for (const next of waiting) { waiting.delete(next); if (still.matches) continue; remember(next); return start(next, true); }
  }
  light.addEventListener('animationiteration', (e) => { if (e.target === light && once && !leaving) stop(500); });

  // ---- once per visit
  const key = (c: HTMLElement) => `edge ${c.querySelector('a.main')?.getAttribute('href')}`;
  const seen = (c: HTMLElement) => { try { return !!sessionStorage.getItem(key(c)); } catch { return c.dataset.edge === 'seen'; } };
  const remember = (c: HTMLElement) => { if (c === form) return; c.dataset.edge = 'seen'; try { sessionStorage.setItem(key(c), '1'); } catch {} };

  for (const c of cards) {
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouse = c; update(); } });
    c.addEventListener('pointerleave', () => { if (mouse === c) { mouse = null; update(); } });
    c.addEventListener('focusin', (e) => { if ((e.target as HTMLElement).matches(':focus-visible')) { focus = c; update(); } });
    c.addEventListener('focusout', (e) => { if (focus === c && !c.contains(e.relatedTarget as Node)) { focus = null; update(); } });
  }
  // phones: when a card reaches the middle of the screen
  const middle = new IntersectionObserver((list) => {
    for (const { target, isIntersecting } of list) { const c = target as HTMLElement; if (isIntersecting && touch.matches && !seen(c)) waiting.add(c); else waiting.delete(c); }
    update();
  }, { rootMargin: '-50% 0px -50% 0px' });
  cards.forEach((c) => middle.observe(c));
  // laptop: the large FANTASTIC card, the first time it is on screen
  const large = document.querySelector<HTMLElement>('.feature.whole');
  if (large && !seen(large)) {
    const first = new IntersectionObserver(([e]) => { if (!e.isIntersecting || touch.matches) return; first.disconnect(); if (!seen(large)) { waiting.add(large); update(); } }, { threshold: .5 });
    first.observe(large);
  }
  // the form: when Web3Forms has confirmed the message
  document.addEventListener('message-sent', () => { if (!form) return; waiting.clear(); waiting.add(form); if (card && !leaving) stop(150); else update(); });
}
