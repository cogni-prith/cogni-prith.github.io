import { HERO_CONFIG, makeGrid, makeReadings, measureAll, remeasure, type Grid, type Readings } from '~/lib/field';
import { mulberry32 } from '~/lib/rng';
import { accuracy, drawField, readPalette, type Lens } from './field-render';

const TURN_SECONDS = 300;
const FRAME_MS = 33;
const pct = (v: number) => `${Math.round(v * 100)}%`;

export function initHeroField(root: HTMLElement): void {
  const canvas = root.querySelector('canvas');
  const readout = document.querySelector<HTMLElement>('[data-field-readout]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cfg = { ...HERO_CONFIG };
  const rand = mulberry32(11);

  let size = 0;
  let grid: Grid;
  let rd: Readings;
  let palette = readPalette(root);
  let phase = 0;
  let reveal = reduce.matches ? 1 : 0;
  let started = 0;
  let lens: Lens | null = null;
  let pointerLens = false;
  let keyLens = false;
  let autoUntil = 0;
  let visible = true;
  let raf = 0;
  let last = 0;
  let lastReadout = 0;

  function setup(): void {
    const box = canvas!.getBoundingClientRect();
    size = box.width;
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(size * dpr);
    canvas!.height = Math.round(size * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.max(40, Math.round(size / (size < 520 ? 6.6 : 7.8)));
    grid = makeGrid(cols, cfg);
    rd = makeReadings(grid.n);
    measureAll(grid, cfg, phase, mulberry32(1), rd);
  }

  function lensRadius(): number {
    return Math.max(46, size * 0.16);
  }

  function frame(now: number): void {
    raf = 0;
    if (!started) started = now;
    const dt = last ? Math.min(now - last, 100) : FRAME_MS;
    if (!reduce.matches) {
      reveal = Math.min(1, (now - started) / 1400);
      reveal = 1 - Math.pow(1 - reveal, 3);
      phase += (dt / 1000) * ((Math.PI * 2) / TURN_SECONDS);
      remeasure(0.035, grid, cfg, phase, rand, rd);
      if (coarse && !pointerLens && !keyLens && now >= autoUntil && reveal >= 1) {
        // On touch screens there is no hover, so the loupe drifts on its own.
        const t = now / 1000;
        lens = { x: size * (0.5 + 0.3 * Math.sin(t * 0.21)), y: size * (0.5 + 0.3 * Math.sin(t * 0.13 + 1.3)), r: lensRadius() };
      }
    }
    last = now;
    render(now);
    if (!reduce.matches && visible && !document.hidden) schedule();
  }

  function schedule(): void {
    if (raf) return;
    raf = requestAnimationFrame((now) => {
      if (now - last < FRAME_MS - 2 && last) {
        raf = 0;
        schedule();
        return;
      }
      frame(now);
    });
  }

  function render(now = performance.now()): void {
    const stats = drawField(ctx!, grid, rd, { size, k: cfg.threshold, lens, reveal, palette });
    if (!root.classList.contains('is-live')) root.classList.add('is-live');
    // One line under the figure: what the loupe shows while it is open, otherwise the whole star.
    const n = (v: number) => `<span class="num">${pct(v)}</span>`;
    if (readout && lens && stats.cells && now - lastReadout > 150) {
      lastReadout = now;
      readout.innerHTML = `In the loupe, all three methods agree in ${n(stats.all / stats.cells)} of cells and two agree in ${n(stats.two / stats.cells)}. The agreed answer is wrong about the star in ${n(stats.wrong / stats.cells)}.`;
    } else if (readout && !lens && now - lastReadout > 1000) {
      lastReadout = now;
      const acc = accuracy(rd, grid.n, cfg.threshold);
      readout.innerHTML = `Right now the agreed marks match the star in ${n(acc.found)} of cells. The single methods match in ${n(acc.a)}, ${n(acc.b)} and ${n(acc.c)}.`;
    }
  }

  function redraw(): void {
    if (reduce.matches || !visible) render();
    else schedule();
  }

  function fromEvent(e: PointerEvent): Lens {
    const box = canvas!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top, r: lensRadius() };
  }

  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointerLens = true;
    lens = fromEvent(e);
    redraw();
  });
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    pointerLens = false;
    if (!keyLens) lens = null;
    lastReadout = 0;
    redraw();
  });
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    lens = fromEvent(e);
    autoUntil = performance.now() + 4000;
    redraw();
  });

  root.addEventListener('keydown', (e) => {
    const step = size * 0.05;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (e.key === 'Escape') {
      keyLens = false;
      lens = null;
      redraw();
      return;
    }
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    keyLens = true;
    const cur = lens ?? { x: size / 2, y: size / 2, r: lensRadius() };
    lens = { x: Math.min(size, Math.max(0, cur.x + m[0])), y: Math.min(size, Math.max(0, cur.y + m[1])), r: lensRadius() };
    redraw();
  });
  root.addEventListener('focus', () => {
    if (!lens && root.matches(':focus-visible')) {
      keyLens = true;
      lens = { x: size / 2, y: size / 2, r: lensRadius() };
      redraw();
    }
  });
  root.addEventListener('blur', () => {
    if (keyLens) {
      keyLens = false;
      if (!pointerLens) lens = null;
      redraw();
    }
  });

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) redraw();
  }).observe(root);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) redraw();
  });
  reduce.addEventListener('change', () => {
    reveal = 1;
    redraw();
  });

  let resizeTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const w = canvas!.getBoundingClientRect().width;
      if (Math.abs(w - size) > 1) {
        setup();
        palette = readPalette(root);
        redraw();
      }
    }, 120);
  }).observe(root);

  setup();
  if (!size) return;
  redraw();
}
