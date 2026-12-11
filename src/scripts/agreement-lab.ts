import { evaluate, HERO_CONFIG, makeGrid, makeReadings, measureAll, permutationTest, setBlur, type FieldConfig, type Grid, type Readings } from '~/lib/field';
import { mulberry32 } from '~/lib/rng';
import { drawField, readPalette, type Lens } from './field-render';
import { SLIDERS, fromSlider } from '~/lib/sliders';

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const int = (v: number) => v.toLocaleString('en-US');

export function initAgreementLab(root: HTMLElement): void {
  const plate = root.querySelector<HTMLElement>('[data-plate]');
  const canvas = plate?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  const form = root.querySelector('form');
  const scoreBody = document.querySelector<HTMLElement>('[data-score]');
  const permButton = document.querySelector<HTMLButtonElement>('[data-perm]');
  const hist = document.querySelector<SVGSVGElement>('[data-hist]');
  const permResult = document.querySelector<HTMLElement>('[data-perm-result]');
  if (!plate || !canvas || !ctx || !form) return;

  const cfg: FieldConfig = { ...HERO_CONFIG };
  let seed = 1;
  let size = 0;
  let grid: Grid;
  let rd: Readings;
  let lens: Lens | null = null;
  let palette = readPalette(plate);
  let pending = 0;

  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

  function read(): boolean {
    const blur = fromSlider(Number(field('blur').value), SLIDERS.blur);
    const changedBlur = Math.abs(blur - cfg.blur) > 1e-9;
    cfg.blur = blur;
    cfg.noise = fromSlider(Number(field('noise').value), SLIDERS.noise);
    cfg.jitter = fromSlider(Number(field('jitter').value), SLIDERS.jitter);
    cfg.shared = fromSlider(Number(field('shared').value), SLIDERS.shared);
    const k = form!.querySelector<HTMLInputElement>('input[name="threshold"]:checked');
    cfg.threshold = Number(k?.value ?? 2) as 1 | 2 | 3;
    showValues();
    return changedBlur;
  }

  function showValues(): void {
    for (const name of ['blur', 'noise', 'jitter', 'shared'] as const) {
      const out = form!.querySelector(`[data-out="${name}"]`);
      const v = cfg[name];
      if (out) out.textContent = v < 1e-9 ? 'none' : name === 'noise' || name === 'shared' ? v.toFixed(2) : `${(v * 100).toFixed(1)}% of radius`;
    }
  }

  function setup(): void {
    size = canvas!.getBoundingClientRect().width;
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(size * dpr);
    canvas!.height = Math.round(size * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    grid = makeGrid(Math.max(40, Math.round(size / (size < 520 ? 6.6 : 7.8))), cfg);
    rd = makeReadings(grid.n);
  }

  function measure(): void {
    measureAll(grid, cfg, 0, mulberry32(seed), rd);
    score();
    draw();
    clearPermutation();
  }

  function draw(): void {
    drawField(ctx!, grid, rd, { size, k: cfg.threshold, lens, reveal: 1, palette });
    plate!.classList.add('is-live');
  }

  function score(): void {
    if (!scoreBody) return;
    const e = evaluate(rd, grid.n, cfg.threshold);
    const rows = [e.a, e.b, e.c, e.consensus];
    scoreBody.querySelectorAll('tr').forEach((tr, i) => {
      const cells = tr.querySelectorAll('td');
      cells[0].textContent = pct(rows[i].precision);
      cells[1].textContent = pct(rows[i].recall);
      cells[2].textContent = int(rows[i].marked);
    });
  }

  function clearPermutation(): void {
    if (hist) hist.innerHTML = '';
    if (permResult) permResult.textContent = '';
  }

  function runPermutation(): void {
    if (!hist || !permResult) return;
    const rounds = 500;
    const { observed, permuted, p } = permutationTest(rd, grid.n, rounds, seed + 100);
    const lo = Math.min(...permuted);
    const hi = Math.max(observed, ...permuted);
    const span = Math.max(1, hi - lo);
    const bins = new Array(32).fill(0);
    for (const v of permuted) bins[Math.min(31, Math.floor(((v - lo) / span) * 32))]++;
    const peak = Math.max(...bins);
    const x = (v: number) => 12 + ((v - lo) / span) * 456;
    const bw = 456 / 32;
    const ns = 'http://www.w3.org/2000/svg';
    hist.innerHTML = '';
    const add = (tag: string, attrs: Record<string, string | number>, text?: string) => {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      if (text) el.textContent = text;
      hist.appendChild(el);
    };
    bins.forEach((c, i) => {
      if (!c) return;
      const h = (c / peak) * 84;
      add('rect', { x: 12 + i * bw + 0.5, y: 104 - h, width: bw - 1, height: h, fill: 'var(--data-2)' });
    });
    add('line', { x1: 12, x2: 468, y1: 104, y2: 104, stroke: 'var(--ink-3)' });
    add('line', { x1: x(observed), x2: x(observed), y1: 14, y2: 108, stroke: 'var(--ink)', 'stroke-width': 2 });
    add('text', { x: Math.min(x(observed), 466), y: 10, 'text-anchor': x(observed) > 380 ? 'end' : 'middle', 'font-family': 'var(--sans)', 'font-size': 12, fill: 'var(--ink)' }, `observed ${int(observed)}`);
    add('text', { x: 12, y: 126, 'font-family': 'var(--mono)', 'font-size': 11, fill: 'var(--ink-2)' }, int(lo));
    add('text', { x: 468, y: 126, 'text-anchor': 'end', 'font-family': 'var(--mono)', 'font-size': 11, fill: 'var(--ink-2)' }, int(hi));
    add('text', { x: 240, y: 144, 'text-anchor': 'middle', 'font-family': 'var(--sans)', 'font-size': 11, fill: 'var(--ink-2)' }, 'cells marked by all three, after each shuffle');
    const reached = permuted.filter((v) => v >= observed).length;
    const mean = permuted.reduce((s, v) => s + v, 0) / permuted.length;
    permResult.textContent =
      reached === 0
        ? `All three marked ${int(observed)} of the same cells. Shuffles averaged ${int(Math.round(mean))}, and none of the ${rounds} reached the observed count (p < ${(1 / (rounds + 1)).toFixed(3)}).`
        : `All three marked ${int(observed)} of the same cells. Shuffles averaged ${int(Math.round(mean))}, and ${reached} of ${rounds} reached the observed count (p = ${p.toFixed(3)}).`;
  }

  function schedule(fn: () => void): void {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(fn);
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', () => {
    const blurChanged = read();
    schedule(() => {
      if (blurChanged) setBlur(grid, cfg);
      measure();
    });
  });
  root.querySelector('[data-remeasure]')?.addEventListener('click', () => {
    seed++;
    measure();
  });
  root.querySelector('[data-reset]')?.addEventListener('click', () => {
    form.reset();
    seed = 1;
    read();
    Object.assign(cfg, { blur: HERO_CONFIG.blur, noise: HERO_CONFIG.noise, jitter: HERO_CONFIG.jitter, shared: 0 });
    showValues();
    setBlur(grid, cfg);
    measure();
  });
  permButton?.addEventListener('click', () => {
    permButton.disabled = true;
    permButton.textContent = 'Shuffling';
    setTimeout(() => {
      runPermutation();
      permButton.disabled = false;
      permButton.textContent = 'Run 500 shuffles';
    }, 20);
  });

  const radius = () => Math.max(46, size * 0.15);
  plate.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect();
    lens = { x: e.clientX - box.left, y: e.clientY - box.top, r: radius() };
    schedule(draw);
  });
  plate.addEventListener('pointerleave', () => {
    lens = null;
    schedule(draw);
  });
  plate.addEventListener('keydown', (e) => {
    const step = size * 0.05;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (e.key === 'Escape') {
      lens = null;
      draw();
      return;
    }
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    const cur = lens ?? { x: size / 2, y: size / 2, r: radius() };
    lens = { x: Math.min(size, Math.max(0, cur.x + m[0])), y: Math.min(size, Math.max(0, cur.y + m[1])), r: radius() };
    draw();
  });

  let timer = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (Math.abs(canvas.getBoundingClientRect().width - size) > 1) {
        setup();
        palette = readPalette(plate);
        measure();
      }
    }, 120);
  }).observe(plate);

  read();
  // Start from the exact defaults rather than their rounded slider positions.
  Object.assign(cfg, { blur: HERO_CONFIG.blur, noise: HERO_CONFIG.noise, jitter: HERO_CONFIG.jitter });
  showValues();
  setup();
  if (size) measure();
}
