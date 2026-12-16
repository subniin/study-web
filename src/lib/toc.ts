const LINE = 0.15; // The reading line, as a share of the viewport height.

/** Marks the section being read and slides the marker beside it. */
export function initToc(list: HTMLElement) {
  const links = [...list.querySelectorAll<HTMLAnchorElement>('a')];
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);
  const mark = () => {
    const i = Math.max(0, heads.findLastIndex((h) => h.getBoundingClientRect().top <= innerHeight * LINE));
    if (links[i].hasAttribute('aria-current')) return;
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    list.style.setProperty('--toc-y', `${links[i].offsetTop + (links[i].offsetHeight - 20) / 2}px`);
  };
  // The root reaches far above the viewport, so a heading changes state only at the line, even on a long jump.
  const io = new IntersectionObserver(mark, { rootMargin: `1000000px 0px -${(1 - LINE) * 100}% 0px`, threshold: [0, 1] });
  heads.forEach((h) => io.observe(h));
  mark();
}
