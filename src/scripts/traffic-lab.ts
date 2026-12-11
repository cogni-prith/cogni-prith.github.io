import { CELLS, TICKS, history, moved, paths, step, type Paths } from '~/lib/traffic';
import { mulberry32 } from '~/lib/rng';

export function initTrafficLab(root: HTMLElement): void {
  const form = root.querySelector('form')!;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const out = root.querySelector<HTMLElement>('[data-out]')!;
  const summary = root.querySelector<HTMLElement>('[data-summary]')!;
  const layers = [...root.querySelectorAll<SVGPathElement>('[data-p]')];
  let timer = 0;

  const fresh = () => history(Number(input('vehicles').value), mulberry32(184));
  let rows = fresh();

  function render(): void {
    const d = paths(rows, (Number(input('turn').value) * Math.PI) / 180);
    for (const el of layers) el.setAttribute('d', d[el.dataset.p as keyof Paths]);
    const n = rows[0].length;
    out.textContent = `${n} in ${CELLS} cells`;
    summary.textContent = `${moved(rows)} of ${n} vehicles moved on the last tick.`;
  }
  function advance(): void {
    rows = [...rows, step(rows[rows.length - 1])].slice(-TICKS);
    render();
  }
  function stop(): void {
    clearInterval(timer);
    timer = 0;
    play.textContent = 'Play';
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name === 'view') root.dataset.view = (e.target as HTMLInputElement).value;
    if (name === 'vehicles') rows = fresh();
    render();
  });
  play.addEventListener('click', () => {
    if (timer) return stop();
    timer = window.setInterval(advance, 140);
    play.textContent = 'Pause';
  });
  root.querySelector('[data-step]')!.addEventListener('click', () => { stop(); advance(); });
  root.querySelector('[data-reset]')!.addEventListener('click', () => {
    stop();
    form.reset();
    root.dataset.view = 'wrapped';
    rows = fresh();
    render();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver((es) => { if (!es[es.length - 1].isIntersecting) stop(); }).observe(root);

  form.hidden = false;
  form.reset();
  render();
}
