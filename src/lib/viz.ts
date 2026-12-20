/**
 * Progressive enhancement for chapter visuals. Without this script every visual already shows its
 * full content (all steps stacked, 3D scene at its default angle). Loaded only on pages that have `[data-viz]`.
 */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const button = (label: string, text: string, cls = 'btn') => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.setAttribute('aria-label', label);
  b.textContent = text;
  return b;
};

/** `data-viz="steps"`: one `<li>` per step, shown one at a time with prev/next and dots. */
function initSteps(fig: HTMLElement) {
  const items = [...fig.querySelectorAll<HTMLElement>(':scope .viz-steps > li')];
  if (items.length < 2) return;
  fig.classList.add('is-js');
  let at = 0;
  const nav = document.createElement('div');
  nav.className = 'viz-controls';
  const prev = button('이전 단계', '이전');
  const next = button('다음 단계', '다음');
  const status = document.createElement('span');
  status.className = 'viz-status visually-hidden';
  status.setAttribute('role', 'status');
  const dots = items.map((_, i) => {
    const d = button(`${i + 1} 단계 보기`, String(i + 1), 'viz-dot');
    d.addEventListener('click', () => go(i));
    return d;
  });
  nav.append(prev, ...dots, next, status);
  fig.querySelector('.viz-steps')!.after(nav);

  function go(i: number) {
    at = Math.max(0, Math.min(items.length - 1, i));
    items.forEach((li, n) => (li.hidden = n !== at));
    dots.forEach((d, n) => (n === at ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current')));
    prev.disabled = at === 0;
    next.disabled = at === items.length - 1;
    status.textContent = `${at + 1} / ${items.length} 단계`;
  }
  prev.addEventListener('click', () => go(at - 1));
  next.addEventListener('click', () => go(at + 1));
  fig.addEventListener('keydown', (e) => {
    if (!(e.target instanceof HTMLElement) || e.target.matches('input, select, textarea')) return;
    if (e.key === 'ArrowRight') go(at + 1);
    else if (e.key === 'ArrowLeft') go(at - 1);
    else return;
    e.preventDefault();
  });
  go(0);
}

/** `data-viz="volume"`: CSS 3D scene. Drag or arrow keys rotate; the slider sets the number of output maps. */
function initVolume(fig: HTMLElement) {
  fig.classList.add('is-js');
  const scene = fig.querySelector<HTMLElement>('.vol-scene')!;
  const out = fig.querySelector<HTMLElement>('.vol-out')!;
  const home = { rx: Number(fig.dataset.rx ?? -16), ry: Number(fig.dataset.ry ?? -34) };
  let { rx, ry } = home;
  const apply = () => {
    scene.style.setProperty('--rx', `${rx}deg`);
    scene.style.setProperty('--ry', `${ry}deg`);
  };
  const turn = (dx: number, dy: number) => {
    ry = Math.max(-80, Math.min(80, ry + dx));
    rx = Math.max(-60, Math.min(60, rx + dy));
    apply();
  };

  let last: { x: number; y: number } | null = null;
  scene.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    scene.setPointerCapture(e.pointerId);
    scene.classList.add('is-drag');
  });
  scene.addEventListener('pointermove', (e) => {
    if (!last) return;
    turn((e.clientX - last.x) * 0.5, e.pointerType === 'touch' ? 0 : -(e.clientY - last.y) * 0.4);
    last = { x: e.clientX, y: e.clientY };
  });
  const end = () => {
    last = null;
    scene.classList.remove('is-drag');
  };
  scene.addEventListener('pointerup', end);
  scene.addEventListener('pointercancel', end);
  scene.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 15 : 6;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!d[e.key]) return;
    turn(...d[e.key]);
    e.preventDefault();
  });

  const slider = fig.querySelector<HTMLInputElement>('input[type="range"]');
  const planes = (k: number) => {
    out.replaceChildren(
      ...Array.from({ length: k }, (_, i) => {
        const p = document.createElement('i');
        p.className = 'pl';
        p.style.setProperty('--i', String(i));
        return p;
      }),
    );
    out.style.setProperty('--n', String(k));
  };
  if (slider) {
    const label = fig.querySelectorAll<HTMLElement>('[data-k-label]');
    const sync = () => {
      const k = Number(slider.value);
      planes(k);
      label.forEach((el) => (el.textContent = String(k)));
      slider.setAttribute('aria-valuetext', `필터 ${k}개, 출력 깊이 ${k}`);
    };
    slider.addEventListener('input', sync);
    sync();
  }
  const reset = button('각도 초기화', '각도 초기화');
  reset.addEventListener('click', () => {
    ({ rx, ry } = home);
    apply();
  });
  fig.querySelector('.viz-controls')?.append(reset);
  scene.tabIndex = 0;
  apply();
  if (still()) scene.classList.add('is-still');
}

export function initViz(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-viz="steps"]').forEach(initSteps);
  root.querySelectorAll<HTMLElement>('[data-viz="volume"]').forEach(initVolume);
}
