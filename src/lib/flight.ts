// The career flight. Loops live in CSS; this file moves the camera, the plane and the sky with scrolling.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

const CITY = [0, 3000, 6600]; // where each city starts in the world
const STOPS = [3, 54, 97]; // timeline position of each stop, in percent
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
// speed up over the first part `a`, keep a constant speed, slow down over the last part `b`
const cruise = (a: number, b: number) => (p: number) => {
  const area = 1 - a / 2 - b / 2;
  if (p < a) return (p * p) / (2 * a) / area;
  if (p > 1 - b) return 1 - ((1 - p) * (1 - p)) / (2 * b) / area;
  return (p - a / 2) / area;
};
const mix = (keys: number[][], p: number) => {
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; return a[1] + (b[1] - a[1]) * smooth((p - a[0]) / (b[0] - a[0])); }
  return keys[keys.length - 1][1];
};

type Sample = { x: number; y: number; tx: number; ty: number };
function sample(d: string) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  el.setAttribute('d', d);
  const length = el.getTotalLength(), n = 500, pts: Sample[] = [];
  for (let i = 0; i <= n; i++) {
    const p = el.getPointAtLength((i / n) * length), a = el.getPointAtLength((i / n) * length - 14), b = el.getPointAtLength((i / n) * length + 14);
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    pts.push({ x: p.x, y: p.y, tx: (b.x - a.x) / l, ty: (b.y - a.y) / l });
  }
  return { length, pts, at: (p: number) => pts[Math.round(clamp(p) * n)] };
}

// Full-screen gradients are slow to redraw in Firefox. Draw each one once into a 1-pixel-wide image and stretch it.
// The colours still come from the CSS; if anything is not understood, the CSS gradient simply stays.
function paintGradients(els: HTMLElement[]) {
  for (const el of els) {
    el.style.backgroundImage = '';
    const css = getComputedStyle(el).backgroundImage, inner = /^linear-gradient\((.*)\)$/.exec(css)?.[1], h = el.clientHeight;
    if (!inner || !h) continue;
    try {
      const parts: string[] = []; let depth = 0, from = 0;
      for (let i = 0; i <= inner.length; i++) { const c = inner[i]; if (c === '(') depth++; if (c === ')') depth--; if (i === inner.length || (c === ',' && !depth)) { parts.push(inner.slice(from, i).trim()); from = i + 1; } }
      const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 512;
      const ctx = canvas.getContext('2d')!, fill = ctx.createLinearGradient(0, 0, 0, 512);
      parts.forEach((part, i) => {
        const m = /^(.*?)(?:\s+([\d.]+)(px|%))?$/.exec(part)!;
        fill.addColorStop(m[2] ? clamp(Number(m[2]) / (m[3] === '%' ? 100 : h)) : i ? 1 : 0, m[1]);
      });
      ctx.fillStyle = fill; ctx.fillRect(0, 0, 1, 512);
      el.style.backgroundImage = `url(${canvas.toDataURL()})`; el.style.backgroundSize = '100% 100%';
    } catch { el.style.backgroundImage = ''; }
  }
}

export function startFlight() {
  const root = document.querySelector<HTMLElement>('[data-flight]');
  if (!root) return;
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, ScrollToPlugin);
  const find = (s: string) => document.querySelector<HTMLElement>(s)!;
  const dialog = document.querySelector<HTMLDialogElement>('[data-full]')!, scroller = find('[data-scroller]');
  let mm: gsap.MatchMedia | undefined, wait = 0;
  const calm = '(prefers-reduced-motion: no-preference)';
  // one drawing, two places: small on the page, large in the dialog
  const mount = (big: boolean) => {
    mm?.revert();
    find(big ? '[data-big-slot]' : '[data-slot]').append(root);
    root.classList.toggle('big', big);
    // the start of the route depends on the shape of the window: build again when that changes
    const again = () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => mount(big)); };
    mm = gsap.matchMedia();
    if (big) {
      mm.add(`${calm} and (min-aspect-ratio: 1/1)`, () => build(root, false, again, scroller));
      mm.add(`${calm} and (max-aspect-ratio: 1/1)`, () => build(root, true, again, scroller));
    } else mm.add(calm, () => build(root, false, again));
  };
  mount(false);
  const opener = find('[data-open]');
  opener.addEventListener('click', () => {
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal(); scroller.scrollTop = 0; mount(true); scroller.focus({ preventScroll: true });
  });
  find('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { // also reached with Esc
    document.documentElement.style.overflow = '';
    mount(false); opener.focus({ preventScroll: true });
  });
}

function build(root: HTMLElement, portrait: boolean, again: () => void, scroller?: HTMLElement) {
  const one = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  document.documentElement.classList.add('flight-on');
  const stage = one('[data-stage]'), cam = one('[data-cam]'), plane = one('[data-plane]'), air = one('[data-air]');
  const waveScale = scroller ? 1 : .6;
  stage.classList.toggle('portrait', portrait);

  // ---- route -------------------------------------------------------------
  const turn = portrait ? 7760 : 7880;
  // the island: 80 % of the visible width at the start, flat, near the bottom; take-off is at its south-east corner
  const zoom0 = portrait ? 1.060 : 1.140;
  const isle = (v: number) => {
    const w = (.8 * v) / zoom0, h = Math.min(.2 * w, 205), k = Math.min(1, w / 781), foot = portrait ? 860 : 766;
    const x = (portrait ? 985 - v / 2 : 1440 - v) + (.68 - .18 / zoom0) * v - w / 2, y = foot - h;
    return { x, y, w, h, k, sx: x + .78 * w - 30 * k, sy: y + .62 * h - 72 * k };
  };
  const viewOf = () => { const W = stage.clientWidth, H = stage.clientHeight; return W / (portrait ? (H - cam.offsetTop) / 1230 : Math.max(H / 810, W / 1800)); };
  const view0 = viewOf(), start = isle(view0);
  const routeA = `M${start.sx} ${start.sy}C${Math.min(start.sx + 140, 1300)} ${start.sy} 1330 640 1480 520S1800 250 2100 260S2550 400 2900 330S3450 250 3700 330C3850 378 4020 352 4156 350C4290 348 4371 362 4371 402C4371 440 4280 458 4156 458C4020 458 3941 440 3941 398C3941 360 3935 330 3960 330`;
  const routeB = `M3960 330C4100 330 4250 180 4480 180S5000 330 5350 260S5900 150 6250 230C6600 310 7000 240 ${turn - 480} 250S${turn} 330 ${turn} 470C${turn} 610 7580 680 7312 680`;
  const A = sample(routeA), B = sample(routeB);
  const from = A.pts.findIndex((p) => p.x > 3700);
  const right = A.pts.reduce((m, p, i) => (p.x > A.pts[m].x ? i : m), 0);
  const back = [from / 500, right / 500];
  const sizeA = [[0, start.k], [.14, 1.050], [.4, .72], [back[0], .8], [(back[0] + back[1]) / 2, .58], [back[1], .72], [(back[1] + 1) / 2, 1.120], [1, .92]];
  const sizeB = [[0, .92], [.12, 1.080], [.34, .66], [.55, .8], [.75, .56], [.88, .74], [1, 1]];

  // ---- trail -------------------------------------------------------------
  const trail = one('[data-trail]'), trailBack = one('[data-trail-back]');
  const gap = portrait ? 52 : 36;
  const dots: { el: HTMLElement; leg: number; p: number; x: number; y: number; on: boolean }[] = [];
  [A, B].forEach((r, leg) => {
    for (let s = gap; s < r.length - gap; s += gap) {
      const p = s / r.length, q = r.at(p), el = document.createElement('i');
      el.className = 'trail-dot';
      (leg === 0 && p > back[0] && p < back[1] ? trailBack : trail).append(el);
      dots.push({ el, leg, p, x: q.x, y: q.y, on: false });
    }
  });

  // ---- layout: one place that knows about pixels ---------------------------
  let u = 1, view = 1440, rest = [0, 0, 0], shift = [0, 0, 0];
  const layers = all('.layer').map((el) => ({ el, f: Number(el.dataset.f), chunks: [...el.children].filter((c) => c.classList.contains('chunk')).map((c) => ({ el: c as HTMLElement, left: 0, w: 0, hidden: false, rise: (c as HTMLElement).dataset.rise !== undefined })) }));
  const waves = all('[data-wave]').map((el) => ({ el, f: Number(el.dataset.wave), tile: Number(el.dataset.tile) * waveScale }));
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const drop = portrait ? cam.offsetTop : 0;
    u = portrait ? (H - drop) / 1230 : Math.max(H / 810, W / 1800);
    view = W / u;
    // scenes are composed around their right side on wide screens, around the landmark on tall ones
    shift = portrait ? [985, 1150, 895].map((f) => f - view / 2) : [0, 60, 0].map((e) => 1440 - view + e);
    rest = CITY.map((c, i) => c + shift[i]);
    stage.style.setProperty('--u', `${u}px`);
    const land = isle(view), beach = one('[data-beach]');
    beach.dataset.x0 = String(land.x);
    for (const [n, v] of [['--y', land.y], ['--w', land.w], ['--h', land.h]] as const) beach.style.setProperty(n, String(v));
    beach.style.setProperty('--pu', `${land.k * u}px`);
    if (Math.abs(view - view0) > 2) again();
    // on short, wide windows lose some sky, never the ground
    one('.scenery').style.top = portrait ? '' : `${Math.min(0, H - 810 * u)}px`;
    layers.forEach(({ f, chunks }) => chunks.forEach((c) => {
      const s = c.el.style, d = c.el.dataset;
      const x = Number((d.x0 ??= s.getPropertyValue('--x')));
      let left = x;
      if (d.city) left = rest[+d.city] * f + x - shift[+d.city];
      else if (d.at) left = Number(d.at) * f + (x * view) / 1440;
      s.setProperty('--x', String(left));
      c.left = left; c.w = Number(s.getPropertyValue('--w'));
    }));
    dots.forEach((d) => { d.el.style.transform = `translate(${d.x * u}px, ${d.y * u}px)`; });
  }
  layout();

  // ---- timeline: 100 units = 100 % of the scroll ----------------------------
  const pos = { x: start.sx, y: start.sy };
  const st = { a: 0, b: 0, w: 1, zoom: zoom0, sunX: 0, sunY: 0, cap: 0, night: 0 };
  const face = one('[data-face]'), tilt = one('[data-tilt]'), gift = one('[data-cap]'), sun = one('[data-sun]'), water = one('[data-water]'), glitter = one('[data-glitter]');
  const rider = plane.querySelector('.rider')!, riderCap = plane.querySelector('.cap')!, neutron = plane.querySelector('.neutron')!;
  gsap.set([riderCap, neutron, rider], { opacity: 0 });
  const easeA = cruise(10 / 43, 4 / 43), easeB = cruise(7 / 35, 6 / 35);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const standA = one('[data-stand-a]'), standB = one('[data-stand-b]'), cards = all('[data-card]');

  // Cyprus: wave, hop on, take off
  tl.to(standA, { x: () => 93 * start.k * u, duration: 2.200, ease: 'sine.in' }, 5)
    .to(standA, { keyframes: { y: [0, -54 * start.k * u, -38 * start.k * u] }, duration: 2.200, ease: 'sine.inOut' }, 5)
    .to(standA, { opacity: 0, duration: .5 }, 6.900)
    .to(rider, { opacity: 1, duration: .5 }, 6.800)
    .to(cards[0], { opacity: 0, y: -24, duration: 1.600 }, 9.200)
    .to(pos, { motionPath: { path: routeA, curviness: 1 }, duration: 43, ease: easeA }, 10)
    .to(st, { a: 1, duration: 43, ease: easeA }, 10)
    .to(st, { w: 0, duration: 10, ease: 'sine.inOut' }, 11)
    .to(st, { zoom: 1, duration: 9, ease: 'sine.inOut' }, 11)
    .to(one('[data-beach]'), { y: () => 190 * u, duration: 13, ease: 'sine.in' }, 11)
    // to Thessaloniki, midday to sunset
    .to(all('[data-late]'), { opacity: 1, duration: 19, ease: 'sine.inOut' }, 20)
    .to(st, { sunX: 1, sunY: 1, duration: 28, ease: 'sine.inOut' }, 12)
    .to(glitter, { opacity: 1, duration: 7 }, 33)
    .to(st, { w: 1, duration: 8, ease: 'sine.inOut' }, 35)
    .fromTo(cards[1], { y: 24 }, { opacity: 1, y: 0, duration: 2, ease: 'sine.out' }, 45.500)
    // the cap drops on his head
    .to(st, { cap: 1, duration: 1.800, ease: 'power1.in' }, 51.500)
    .to(gift, { opacity: 0, duration: .3 }, 53.100).to(riderCap, { opacity: 1, duration: .3 }, 53)
    .to(cards[1], { opacity: 0, y: -24, duration: 1.600 }, 56.200)
    // over clouds and mountains, sunset to dusk
    .to(pos, { motionPath: { path: routeB, curviness: 1 }, duration: 35, ease: easeB }, 55)
    .to(st, { b: 1, duration: 35, ease: easeB }, 55)
    .to(st, { w: 0, duration: 8, ease: 'sine.inOut' }, 55.500)
    .to(glitter, { opacity: 0, duration: 4 }, 56)
    .to(st, { sunY: 2, duration: 11, ease: 'sine.in' }, 55.500)
    .to(all('[data-dusk]'), { opacity: 1, duration: 17, ease: 'sine.inOut' }, 57)
    .to(one('[data-night]'), { opacity: 1, duration: 9 }, 66)
    .to(one('[data-birds]'), { opacity: .35, duration: 9 }, 64)
    .to(one('[data-clouds]'), { opacity: .5, duration: 14 }, 60)
    .to(neutron, { opacity: 1, duration: 3 }, 77)
    .to(st, { w: 1, duration: 8, ease: 'sine.inOut' }, 76)
    // landed: step off and wave
    .to(rider, { opacity: 0, duration: .5 }, 91)
    .fromTo(standB, { x: () => -84 * u, y: () => -44 * u }, { x: 0, duration: 2.400, ease: 'sine.out' }, 91)
    .to(standB, { keyframes: { y: [-44 * u, -66 * u, 0] }, duration: 2.400, ease: 'sine.inOut' }, 91)
    .to(standB, { opacity: 1, duration: .5 }, 90.900)
    .to(cards[2], { opacity: 1, duration: 2 }, 88.500).fromTo(cards[2], { y: 24 }, { y: 0, duration: 2, ease: 'sine.out' }, 88.500)
    .to({}, { duration: .01 }, 99.990);

  const setX = (el: Element, x: number, y = 0) => { (el as HTMLElement).style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; };
  // whole screen pixels: Firefox can then reuse drawings it already has
  const snap = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio;
  const texts = [...document.querySelectorAll('[data-text]')];
  const goButtons = all<HTMLButtonElement>('[data-go]');
  let near = -1;
  function render() {
    const t = tl.time(), leg = t < 55 ? 0 : 1;
    const p = leg ? st.b : st.a, here = (leg ? B : A).at(p);
    const k = t < 27 ? 0 : t < 66 ? 1 : 2;
    const follow = pos.x - view * (portrait ? .5 : .52);
    const camX = follow + (rest[k] - follow) * st.w;

    cam.style.transform = `scale(${st.zoom.toFixed(4)})`;
    for (const l of layers) {
      setX(l.el, snap(-camX * l.f * u));
      for (const c of l.chunks) {
        const left = c.left - camX * l.f, hidden = left > view + 260 || left + c.w < -260;
        if (hidden !== c.hidden) { c.hidden = hidden; c.el.style.visibility = hidden ? 'hidden' : ''; }
        // distant peaks come up from behind the nearer hills
        if (c.rise) setX(c.el, 0, (1 - smooth((camX - 4350) / 600) * smooth((5950 - camX) / 700)) * 520 * u);
      }
    }
    // the sea sinks out of sight while the mountains hide it
    setX(water, 0, smooth((camX - 4650) / 700) * 280 * u);
    for (const w of waves) setX(w.el, snap(-((camX * w.f * u) % w.tile)));

    // sun: high at midday, on the water at sunset, then below the hills
    const s0 = 905 - shift[0], s1 = (portrait ? 960 : 850) - shift[1];
    const sx = s0 + (s1 - s0) * st.sunX, sy = st.sunY <= 1 ? 150 + 262 * st.sunY : 412 + 330 * (st.sunY - 1);
    setX(sun, sx * u, sy * u + (portrait ? cam.offsetTop : 0)); setX(glitter, sx * u + stage.clientWidth * .1);
    sun.style.opacity = String(clamp(2 - st.sunY));

    // plane: size shows distance; it turns by narrowing and swinging round, never upside down
    const size = mix(leg ? sizeB : sizeA, p);
    let yaw = clamp(here.tx * 1.500, -1, 1);
    if (Math.abs(yaw) < .16) yaw = yaw < 0 ? -.16 : .16;
    plane.style.transform = `translate3d(${(pos.x * u).toFixed(2)}px,${(pos.y * u).toFixed(2)}px,0) scale(${size.toFixed(4)})`;
    face.style.transform = `scaleX(${yaw.toFixed(3)})`;
    tilt.style.transform = `rotate(${(clamp(Math.asin(clamp(here.ty, -1, 1)) * 57.300 * Math.abs(yaw), -34, 34)).toFixed(2)}deg)`;
    air.style.zIndex = leg === 0 && p > back[0] && p < back[1] ? '5' : '10';
    const capY = 205 + (262 - 205) * st.cap;
    gift.style.transform = `translate3d(${(3960 - 18 * st.cap) * u}px,${capY * u}px,0) rotate(${10 - 10 * st.cap}deg)`;

    for (const d of dots) { const on = d.leg < leg || (d.leg === leg && d.p < p - .004); if (on !== d.on) { d.on = on; d.el.classList.toggle('on', on); } }
    for (const [el, self, cover] of tints) el!.classList.toggle('hide', (!!self && tone(self) < .004) || (!!cover && tone(cover) > .996));
    const n = t < 27 ? 0 : t < 72 ? 1 : 2;
    if (n !== near) { near = n; texts.forEach((b, i) => b.classList.toggle('now', i === n)); goButtons.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); }
  }
  // skip full-screen colours that cannot be seen: fully clear, or fully covered by the next one
  const tints = ['.sky', '.sea'].flatMap((s) => { const [d, l, k] = ['.day', '.late', '.dusk'].map((c) => one(s + c)); return [[d, null, l], [l, l, k], [k, k, null]] as (HTMLElement | null)[][]; });
  const tone = (el: HTMLElement) => Number(gsap.getProperty(el, 'opacity'));
  tl.eventCallback('onUpdate', render);

  const trigger = ScrollTrigger.create({
    animation: tl, scrub: 1, onRefreshInit: layout, onRefresh: render,
    // large: the track is 6 screens long and the picture stays in place. Small: it flies while the picture crosses the window, and during its short stop (.hold).
    ...(scroller ? { scroller, trigger: '[data-track]', start: 'top top', end: 'bottom bottom' } : { trigger: stage, start: 'top 60%', end: () => `+=${stage.offsetHeight + innerHeight * .15 + parseFloat(getComputedStyle(document.querySelector('[data-hold]')!, '::after').height)}` }),
  });
  render();

  // ---- small reactions -----------------------------------------------------
  const quit = new AbortController(), on = { signal: quit.signal };
  const go = (i: number) => {
    if (!scroller) return;
    const y = trigger.start + ((trigger.end - trigger.start) * STOPS[i]) / 100;
    gsap.to(scroller, { scrollTo: { y, autoKill: true }, duration: clamp(Math.abs(y - scroller.scrollTop) / 900, 1.200, 4), ease: 'power1.inOut', overwrite: true });
  };
  goButtons.forEach((b, i) => b.addEventListener('click', () => go(i), on));
  const pause = one<HTMLButtonElement>('[data-pause]');
  pause.addEventListener('click', () => { const off = root.classList.toggle('paused'); pause.textContent = off ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(off)); }, on);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lean = one('[data-lean]'), turnTo = gsap.quickTo(lean, 'rotation', { duration: .7, ease: 'power2.out' }), moveTo = gsap.quickTo(lean, 'y', { duration: .9, ease: 'power2.out' });
    stage.addEventListener('pointermove', (e) => { const r = plane.getBoundingClientRect(), dy = clamp((e.clientY - r.top - r.height / 2) / innerHeight, -1, 1); turnTo(dy * 14); moveTo(dy * 16); }, on);
    stage.addEventListener('pointerleave', () => { turnTo(0); moveTo(0); }, on);
  }
  const washes = all('.sky, .sea'), wash = () => paintGradients(washes);
  wash();
  const theme = new MutationObserver(wash);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  ScrollTrigger.addEventListener('refresh', wash);
  const seen = new IntersectionObserver(([e]) => root.classList.toggle('live', e.isIntersecting));
  seen.observe(stage);

  return () => {
    quit.abort(); seen.disconnect(); theme.disconnect(); ScrollTrigger.removeEventListener('refresh', wash);
    washes.forEach((el) => { el.style.backgroundImage = ''; });
    dots.forEach((d) => d.el.remove());
    layers.forEach((l) => l.chunks.forEach((c) => { c.el.style.visibility = ''; }));
    document.documentElement.classList.remove('flight-on');
  };
}
