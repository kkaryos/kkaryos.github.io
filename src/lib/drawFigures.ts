// A project figure draws itself once, when it enters the screen: first the axes and the apparatus, then the curves
// and paths, then the labels (about 1.5 s). If the figure has a [data-beam] path, one neutron then flies along it.
// Before that it is hidden by the "figures that draw themselves" rules in global.css, which also show it if this script never runs.
const FIGURES = 'main svg.sci, main .given svg, main .fig-card svg';
const CURVES = '.useful, .useful-fill, .stray, .stray-fill, .drift, .proton, .proton-fill, .nucleus, .bg-fill, .sig-fill, .skip, .net, circle.ink, [stroke="#0067C5"][fill="none"], [stroke="#FFB703"], [stroke="var(--art-main)"]';
const MANY = '.tube, .tube-edge, .plate, .plate-edge'; // small and numerous: they appear one after the other
const PHASES = [[0, 650], [450, 1200], [800, 1500]];   // start and end of: apparatus, curves, labels (ms)
const SOFT = 'cubic-bezier(.45, .05, .3, 1)';

function draw(svg: SVGSVGElement) {
  const parts: SVGElement[][] = [[], [], []], many: SVGElement[] = [];
  svg.querySelectorAll<SVGElement>('path, circle, rect, ellipse, line, polyline, polygon, text, g[shape-rendering]').forEach((el) => {
    if (el.closest('defs, [data-beam]') || el.parentElement!.closest('g[shape-rendering]')) return;
    if (el.matches(MANY)) many.push(el);
    else parts[el.matches('text, .leaders *') ? 2 : el.matches(CURVES) || el.matches('g[shape-rendering]') ? 1 : 0].push(el);
  });
  const show = (el: Element, delay: number, duration: number) => el.animate([{ opacity: 0 }, {}], { delay, duration, easing: 'ease-in-out', fill: 'backwards' });
  many.forEach((el, i) => show(el, (i / many.length) * 450, 200));

  parts.forEach((group, phase) => {
    const [from, to] = PHASES[phase], each = (to - from) * .62;
    // read everything first, then start, so that the browser lays out the page only once
    const looks = group.map((el) => { const s = getComputedStyle(el); return s.stroke !== 'none' && s.strokeDasharray === 'none' && !el.matches('text, g'); });
    group.forEach((el, i) => {
      const delay = from + (group.length > 1 ? i / (group.length - 1) : 0) * (to - from - each);
      if (!looks[i]) { show(el, delay, each); return; }
      const had = el.getAttribute('pathLength');
      el.setAttribute('pathLength', '1');
      const line = el.animate([{ strokeDasharray: '1 1.1', strokeDashoffset: 1.05, fillOpacity: 0 }, { strokeDasharray: '1 1.1', strokeDashoffset: 0 }], { delay, duration: each, easing: SOFT, fill: 'backwards' });
      line.finished.catch(() => {}).then(() => { if (had === null) el.removeAttribute('pathLength'); else el.setAttribute('pathLength', had); });
    });
  });
}

/** One neutron flies along the beam path and fades out in the detector. */
function fly(svg: SVGSVGElement) {
  const beam = svg.querySelector<SVGPathElement>('[data-beam]');
  if (!beam) return;
  const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), total = beam.getTotalLength(), N = 60;
  g.setAttribute('class', 'traveller');
  g.innerHTML = '<circle r="17" class="t-halo" /><circle r="7.5" class="t-core" />';
  svg.append(g);
  const steps = Array.from({ length: N + 1 }, (_, i) => { const p = beam.getPointAtLength((total * i) / N); return { transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`, opacity: i === 0 || i === N ? 0 : 1 }; });
  g.animate(steps, { duration: 2600, easing: 'cubic-bezier(.4, 0, .5, 1)', fill: 'both' }).onfinish = () => g.remove();
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let free = 0; // figures that are visible together start one after the other
const watch = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  watch.unobserve(target);
  const svg = target as SVGSVGElement, now = performance.now(), start = Math.max(now, free);
  free = start + 700;
  setTimeout(() => {
    svg.dataset.draw = 'done';
    if (calm.matches) return;
    draw(svg);
    setTimeout(() => fly(svg), 1600);
  }, start - now);
}), { threshold: .3 });

export function drawFigures() {
  document.querySelectorAll<SVGSVGElement>(FIGURES).forEach((svg) => {
    if (svg.dataset.draw) return;
    // the figure that grew out of a card is already complete; only its neutron flies
    if (document.documentElement.classList.contains('arrived') && svg.closest('#project-figure')) {
      svg.dataset.draw = 'done';
      if (!calm.matches) setTimeout(() => fly(svg), 1000);
      return;
    }
    svg.dataset.draw = calm.matches ? 'done' : 'wait';
    if (!calm.matches) watch.observe(svg);
  });
}
