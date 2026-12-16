import { ARRIVE } from './timeline.ts';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Parses a same-origin chapter SVG so it can live in a shadow root, isolated from page styles and ids. */
async function load(img: HTMLImageElement): Promise<SVGSVGElement | null> {
  try {
    const res = await fetch(img.currentSrc || img.src);
    if (!res.ok) return null;
    const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
    return doc.documentElement instanceof SVGSVGElement ? doc.documentElement : null;
  } catch {
    return null; // The static image is still on the page.
  }
}

/** Strokes that carry meaning: no title rule, no filled shapes, no dashed outlines. */
function strokes(svg: SVGSVGElement): SVGGeometryElement[] {
  return [...svg.querySelectorAll<SVGGeometryElement>('line, path, polyline')].filter((el) => {
    if (el.closest('defs')) return false;
    if (el.localName === 'line') return !(el.getAttribute('y1') === '50' && el.getAttribute('y2') === '50');
    return el.hasAttribute('stroke') && el.getAttribute('fill') === 'none';
  });
}

/** Covers the image with an identical live copy, draws its strokes once, then removes the copy. */
async function draw(figure: HTMLElement, img: HTMLImageElement, svg: SVGSVGElement) {
  const host = document.createElement('div');
  host.className = 'figure-draw';
  host.setAttribute('aria-hidden', 'true');
  // `all: initial` stops inherited text styles, so the copy matches the image pixel for pixel.
  host.style.cssText = `all:initial;position:absolute;pointer-events:none;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px`;
  svg.removeAttribute('role');
  svg.removeAttribute('aria-label');
  svg.setAttribute('style', 'display:block;width:100%;height:100%');
  host.attachShadow({ mode: 'open' }).append(svg);
  figure.append(host);
  const els = strokes(svg);
  const gap = Math.min(60, 700 / els.length);
  const runs = els.map((el, i) => {
    const delay = i * gap;
    const opts = { duration: 520, delay, easing: ARRIVE, fill: 'backwards' } as const;
    // Dashed strokes and arrowheads cannot be drawn with a dash offset alone.
    if (el.hasAttribute('stroke-dasharray')) return el.animate([{ opacity: 0 }, { opacity: 1 }], opts);
    if (el.hasAttribute('marker-end') || el.hasAttribute('marker-start')) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1, delay: delay + 60, fill: 'backwards' });
    }
    const len = el.getTotalLength();
    return el.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], opts);
  });
  await Promise.allSettled(runs.map((r) => r.finished));
  host.remove();
}

export function initFigures(root: ParentNode) {
  const figures = [...root.querySelectorAll<HTMLElement>('figure')].filter((f) => f.querySelector(':scope > img'));
  const ready = new WeakMap<Element, Promise<SVGSVGElement | null>>();

  const near = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        near.unobserve(e.target);
        // Already on screen: the reader has seen it, so it must not blank and redraw.
        if (still() || e.boundingClientRect.top < innerHeight) continue;
        ready.set(e.target, load(e.target.querySelector('img')!));
        seen.observe(e.target);
      }
    },
    { rootMargin: '0px 0px 600px 0px' },
  );
  const seen = new IntersectionObserver(
    async (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        const svg = await ready.get(e.target);
        const img = e.target.querySelector<HTMLImageElement>('img')!;
        if (svg && img.complete && !still() && strokes(svg).length) void draw(e.target as HTMLElement, img, svg);
      }
    },
    { threshold: 0.15 },
  );
  figures.forEach((f) => near.observe(f));

  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('.figure-zoom');
    const img = btn?.closest('figure')?.querySelector<HTMLImageElement>(':scope > img');
    if (img) zoom(img);
  });
}

function zoom(img: HTMLImageElement) {
  const dialog = document.querySelector<HTMLDialogElement>('#figure-dialog')!;
  const big = dialog.querySelector('img')!;
  big.src = img.currentSrc || img.src;
  big.alt = img.alt;
  dialog.showModal();
  if (still()) return;
  const from = img.getBoundingClientRect();
  const to = big.getBoundingClientRect();
  big.animate(
    [{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transformOrigin: '0 0', transform: 'none' }],
    { duration: 360, easing: ARRIVE },
  );
}
