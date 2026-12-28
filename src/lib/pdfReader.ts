// The reader on /pdfs/, built on Mozilla's PDF.js (Apache 2.0). Its fonts, character maps and decoders are in public/pdfjs/.
// The "legacy" build also runs on older phones. A document is downloaded only when its tab is opened, and in parts as the visitor scrolls.
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';

(globalThis as any).pdfjsLib = pdfjsLib;
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export async function startReader(root: HTMLElement) {
  const { EventBus, PDFFindController, PDFLinkService, PDFViewer } = await import('pdfjs-dist/legacy/web/pdf_viewer.mjs');
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role=tab]')], base = root.dataset.base!;
  const box = $<HTMLDivElement>('.pages'), card = $('.reader'), number = $<HTMLInputElement>('.number'), count = $('.count'), zoom = $('.zoom');
  const bar = $<HTMLProgressElement>('progress'), wait = $('.wait'), waitText = $('.wait-text'), live = $('.live');
  const find = $<HTMLInputElement>('.find input'), found = $('.found'), findBar = $('.find'), toc = $('.toc'), tocButton = $<HTMLButtonElement>('[data-do=toc]');

  const eventBus = new EventBus(), linkService = new PDFLinkService({ eventBus, externalLinkTarget: 2, externalLinkRel: 'noopener' });
  const findController = new PDFFindController({ eventBus, linkService });
  const viewer = new PDFViewer({ container: box, viewer: $<HTMLDivElement>('.pdfViewer'), eventBus, linkService, findController, annotationMode: 1 });
  linkService.setViewer(viewer);

  let task: any, open = '';
  const places = new Map<string, number>(); // the page where each document was left

  async function show(id: string) {
    if (id === open) return;
    if (open) places.set(open, viewer.currentPageNumber);
    open = id;
    const tab = tabs.find((t) => t.dataset.id === id)!;
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    $('.panel').setAttribute('aria-labelledby', tab.id);
    root.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => { el.hidden = el.dataset.for !== id; });
    // close the previous document
    viewer.setDocument(null as any); linkService.setDocument(null as any); findController.setDocument(null as any);
    task?.destroy();
    toc.replaceChildren(); toggleToc(false); tocButton.hidden = true; closeFind();
    number.value = ''; count.textContent = '–'; bar.removeAttribute('value'); wait.hidden = false; wait.classList.remove('failed'); waitText.textContent = 'Loading…';

    const mine = task = pdfjsLib.getDocument({
      url: `${base}pdfs/${id}.pdf`, disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144,
      cMapUrl: `${base}pdfjs/cmaps/`, cMapPacked: true, standardFontDataUrl: `${base}pdfjs/standard_fonts/`, wasmUrl: `${base}pdfjs/wasm/`, iccUrl: `${base}pdfjs/iccs/`,
    });
    mine.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
      if (mine !== task || !total) return;
      bar.max = total; bar.value = Math.min(loaded, total);
      waitText.textContent = `Loading… ${(Math.min(loaded, total) / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB`;
    };
    try {
      const pdf = await mine.promise;
      if (mine !== task) return;
      viewer.setDocument(pdf); linkService.setDocument(pdf);
      number.max = String(pdf.numPages); count.textContent = String(pdf.numPages);
      const outline = await pdf.getOutline();
      if (mine === task && outline?.length) { toc.append(contents(outline)); tocButton.hidden = false; }
    } catch (e) {
      if (mine !== task) return;
      wait.classList.add('failed'); waitText.textContent = 'This document could not be loaded. Please use “Open in a new tab” below.';
    }
  }

  function contents(items: any[]): HTMLUListElement {
    const ul = document.createElement('ul');
    for (const item of items) {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = item.title;
      b.addEventListener('click', () => { linkService.goToDestination(item.dest); if (box.clientWidth < 700 || matchMedia('(max-width: 47.99rem)').matches) toggleToc(false); box.focus({ preventScroll: true }); });
      li.append(b);
      if (item.items?.length) li.append(contents(item.items));
      ul.append(li);
    }
    return ul;
  }

  // ---- events of the viewer
  eventBus.on('pagesinit', () => {
    viewer.currentScaleValue = 'page-width';
    const page = places.get(open);
    if (page) viewer.currentPageNumber = page;
    number.value = String(viewer.currentPageNumber); buttons();
  });
  eventBus.on('pagerendered', () => { wait.hidden = true; });
  let say = 0;
  eventBus.on('pagechanging', ({ pageNumber }: any) => {
    if (document.activeElement !== number) number.value = String(pageNumber);
    buttons(); clearTimeout(say);
    say = window.setTimeout(() => { live.textContent = `Page ${pageNumber} of ${viewer.pagesCount}`; }, 600);
  });
  eventBus.on('scalechanging', ({ scale }: any) => { zoom.textContent = `${Math.round(scale * 100)}%`; });
  const results = ({ matchesCount, state }: any) => {
    const { current = 0, total = 0 } = matchesCount ?? {};
    found.textContent = !find.value ? '' : total ? `${current} of ${total}` : state === 3 ? 'Searching…' : 'Not found';
  };
  eventBus.on('updatefindmatchescount', results); eventBus.on('updatefindcontrolstate', results);

  // ---- controls
  const button = (name: string) => $<HTMLButtonElement>(`[data-do=${name}]`);
  const buttons = () => { button('previous').disabled = viewer.currentPageNumber <= 1; button('next').disabled = viewer.currentPageNumber >= viewer.pagesCount; };
  const search = (type = '', back = false) => eventBus.dispatch('find', { source: root, type, query: find.value, caseSensitive: false, entireWord: false, highlightAll: true, findPrevious: back, matchDiacritics: false });
  function openFind() { findBar.hidden = false; button('find').setAttribute('aria-expanded', 'true'); find.focus(); find.select(); }
  function closeFind() { if (findBar.hidden) return; findBar.hidden = true; button('find').setAttribute('aria-expanded', 'false'); find.value = ''; found.textContent = ''; eventBus.dispatch('findbarclose', { source: root }); }
  function toggleToc(on = toc.hidden) { toc.hidden = !on; tocButton.setAttribute('aria-expanded', String(on)); refit(); }
  let fit = true;
  function refit() { if (fit && viewer.pagesCount) requestAnimationFrame(() => { viewer.currentScaleValue = 'page-width'; }); }
  const scaleBy = (factor: number, origin?: [number, number], delay = 0) => { fit = false; viewer.updateScale({ drawingDelay: delay, scaleFactor: factor, origin } as any); };
  const isFull = () => document.fullscreenElement === card || card.classList.contains('full');
  async function full() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (card.classList.contains('full')) card.classList.remove('full'); // iPhones have no full screen for page elements: the card then fills the window
    else if (card.requestFullscreen) return card.requestFullscreen().catch(() => { card.classList.add('full'); fullChanged(); });
    else card.classList.add('full');
    fullChanged();
  }
  function fullChanged() { const on = isFull(); button('full').setAttribute('aria-pressed', String(on)); button('full').setAttribute('aria-label', on ? 'Close full screen' : 'Full screen'); button('full').querySelector('span')!.textContent = on ? 'Close' : 'Full screen'; document.documentElement.classList.toggle('reading-full', on); refit(); }
  document.addEventListener('fullscreenchange', fullChanged);

  const actions: Record<string, () => void> = {
    previous: () => viewer.previousPage(), next: () => viewer.nextPage(), in: () => scaleBy(1.2), out: () => scaleBy(1 / 1.2),
    fit: () => { fit = true; refit(); }, find: () => findBar.hidden ? openFind() : closeFind(), 'find-next': () => search('again'), 'find-previous': () => search('again', true),
    toc: () => { toggleToc(); if (!toc.hidden) toc.querySelector('button')?.focus(); }, full,
  };
  root.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-do]'); if (b) actions[b.dataset.do!]?.(); });
  number.addEventListener('change', () => { const n = Math.min(viewer.pagesCount, Math.max(1, Math.round(+number.value) || viewer.currentPageNumber)); viewer.currentPageNumber = n; number.value = String(n); });
  let typing = 0;
  find.addEventListener('input', () => { clearTimeout(typing); typing = window.setTimeout(() => search(), 250); });
  find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); search('again', e.shiftKey); } });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!findBar.hidden) { closeFind(); button('find').focus(); } else if (!toc.hidden) { toggleToc(false); tocButton.focus(); } else if (card.classList.contains('full')) full(); }
    if (e.target !== box || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = { ArrowRight: 'next', ArrowLeft: 'previous', '+': 'in', '-': 'out', '0': 'fit' }[e.key];
    if (key) { e.preventDefault(); actions[key](); }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); viewer.currentPageNumber = e.key === 'Home' ? 1 : viewer.pagesCount; }
  });

  // two fingers, or Ctrl and the wheel: zoom around that point
  let gap = 0;
  const spread = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  box.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { gap = spread(e.touches); e.preventDefault(); } }, { passive: false });
  box.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2 || !gap) return;
    e.preventDefault();
    const now = spread(e.touches), factor = now / gap;
    if (Math.abs(factor - 1) < .01) return;
    gap = now; scaleBy(factor, [(e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2], 400);
  }, { passive: false });
  box.addEventListener('touchend', (e) => { if (e.touches.length < 2) gap = 0; });
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); scaleBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 150), [e.clientX, e.clientY], 400); }, { passive: false });

  // ---- tabs, each with its own address
  const fromAddress = () => tabs.find((t) => t.dataset.id === location.hash.slice(1))?.dataset.id;
  const choose = (t: HTMLButtonElement) => { if (t.dataset.id === open) return; history.pushState(null, '', `#${t.dataset.id}`); show(t.dataset.id!); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => choose(t));
    t.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); const next = tabs[(to + tabs.length) % tabs.length]; next.focus(); choose(next);
    });
  });
  addEventListener('popstate', () => show(fromAddress() ?? tabs[0].dataset.id!));
  let width = box.clientWidth;
  new ResizeObserver(() => { if (box.clientWidth !== width) { width = box.clientWidth; refit(); } }).observe(box);
  await show(fromAddress() ?? tabs[0].dataset.id!);
}
