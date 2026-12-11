/**
 * A calibration target measured by three imperfect methods.
 *
 * The target is a Siemens star: `spokes` dark sectors inside a unit disc. Each
 * cell of a square lattice is "measured" by three methods that fail for
 * different reasons:
 *
 *   A  sees the star through a Gaussian blur, so it loses the fine spokes near
 *      the centre (computed analytically from the square wave's Fourier series).
 *   B  samples the exact star but adds noise to every reading.
 *   C  samples the exact star at a slightly wrong position, so it errs near
 *      sector edges, and more often where sectors are narrow.
 *
 * A cell is drawn as a finding when at least `threshold` methods mark it. An
 * optional `shared` error is added to all three methods at once, which is the
 * case agreement cannot fix.
 *
 * Used by the home page figure, the build-time SVG fallback and the Lab.
 */
import { gaussian, mulberry32 } from './rng';

export interface FieldConfig {
  spokes: number;
  /** Method A: blur width, as a fraction of the star's radius. */
  blur: number;
  /** Method A: read-out noise on its blurred signal. */
  blurNoise: number;
  /** Method B: standard deviation of noise added to a 0/1 reading. */
  noise: number;
  /** Method C: standard deviation of the position error, as a fraction of the radius. */
  jitter: number;
  /** Standard deviation of an error shared by all three methods. 0 means independent. */
  shared: number;
  /** How many of the three methods must agree. */
  threshold: 1 | 2 | 3;
}

export const HERO_CONFIG: FieldConfig = {
  spokes: 18,
  blur: 0.017,
  blurNoise: 0.3,
  noise: 0.45,
  jitter: 0.014,
  shared: 0,
  threshold: 2,
};

const HARMONICS = [1, 3, 5, 7] as const;

export interface Grid {
  cols: number;
  n: number;
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  th: Float32Array;
  /** Blur attenuation of each harmonic, 4 values per cell. */
  att: Float32Array;
}

export interface Readings {
  truth: Uint8Array;
  a: Uint8Array;
  b: Uint8Array;
  c: Uint8Array;
}

/** Cells of a cols x cols lattice that fall inside the unit disc. */
export function makeGrid(cols: number, cfg: FieldConfig): Grid {
  const step = 2 / cols;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let j = 0; j < cols; j++) {
    for (let i = 0; i < cols; i++) {
      const x = -1 + step * (i + 0.5);
      const y = 1 - step * (j + 0.5);
      if (x * x + y * y <= 1) {
        xs.push(x);
        ys.push(y);
      }
    }
  }
  const n = xs.length;
  const grid: Grid = {
    cols,
    n,
    x: Float32Array.from(xs),
    y: Float32Array.from(ys),
    r: new Float32Array(n),
    th: new Float32Array(n),
    att: new Float32Array(n * 4),
  };
  for (let i = 0; i < n; i++) {
    grid.r[i] = Math.hypot(xs[i], ys[i]);
    grid.th[i] = Math.atan2(ys[i], xs[i]);
  }
  setBlur(grid, cfg);
  return grid;
}

/** Recompute method A's attenuation after the blur or spoke count changes. */
export function setBlur(grid: Grid, cfg: FieldConfig): void {
  for (let i = 0; i < grid.n; i++) {
    const r = Math.max(grid.r[i], 1e-3);
    for (let h = 0; h < 4; h++) {
      const w = (HARMONICS[h] * cfg.spokes * cfg.blur) / r;
      grid.att[i * 4 + h] = Math.exp(-0.5 * w * w);
    }
  }
}

export function makeReadings(n: number): Readings {
  return { truth: new Uint8Array(n), a: new Uint8Array(n), b: new Uint8Array(n), c: new Uint8Array(n) };
}

function inStar(x: number, y: number, spokes: number, phase: number): number {
  if (x * x + y * y > 1) return 0;
  return Math.sin(spokes * (Math.atan2(y, x) - phase)) > 0 ? 1 : 0;
}

/** Measure one cell with all three methods. `phase` rotates the star. */
export function measure(i: number, grid: Grid, cfg: FieldConfig, phase: number, rand: () => number, out: Readings): void {
  const th = grid.th[i] - phase;
  const n = cfg.spokes;
  const shared = cfg.shared > 0 ? cfg.shared * gaussian(rand) : 0;

  const truth = Math.sin(n * th) > 0 ? 1 : 0;

  const k = i * 4;
  const wave =
    Math.sin(n * th) * grid.att[k] +
    (Math.sin(3 * n * th) * grid.att[k + 1]) / 3 +
    (Math.sin(5 * n * th) * grid.att[k + 2]) / 5 +
    (Math.sin(7 * n * th) * grid.att[k + 3]) / 7;
  const va = 0.5 + (2 / Math.PI) * wave + cfg.blurNoise * gaussian(rand) + shared;

  const vb = truth + cfg.noise * gaussian(rand) + shared;

  const jx = grid.x[i] + cfg.jitter * gaussian(rand);
  const jy = grid.y[i] + cfg.jitter * gaussian(rand);
  const vc = inStar(jx, jy, n, phase) + shared;

  out.truth[i] = truth;
  out.a[i] = va > 0.5 ? 1 : 0;
  out.b[i] = vb > 0.5 ? 1 : 0;
  out.c[i] = vc > 0.5 ? 1 : 0;
}

export function measureAll(grid: Grid, cfg: FieldConfig, phase: number, rand: () => number, out: Readings): void {
  for (let i = 0; i < grid.n; i++) measure(i, grid, cfg, phase, rand, out);
}

/** Re-measure a random fraction of cells, which gives the figure its slow shimmer. */
export function remeasure(fraction: number, grid: Grid, cfg: FieldConfig, phase: number, rand: () => number, out: Readings): void {
  const count = Math.max(1, Math.round(grid.n * fraction));
  for (let s = 0; s < count; s++) measure(Math.floor(rand() * grid.n), grid, cfg, phase, rand, out);
}

export interface Score {
  precision: number;
  recall: number;
  marked: number;
}

function score(pred: (i: number) => boolean, truth: Uint8Array, n: number): Score {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  for (let i = 0; i < n; i++) {
    const p = pred(i);
    const t = truth[i] === 1;
    if (p && t) tp++;
    else if (p) fp++;
    else if (t) fn++;
  }
  return { precision: tp + fp ? tp / (tp + fp) : 1, recall: tp + fn ? tp / (tp + fn) : 1, marked: tp + fp };
}

/** Precision and recall of each method and of the k-of-3 consensus, against the known star. */
export function evaluate(readings: Readings, n: number, threshold: number) {
  const { truth, a, b, c } = readings;
  return {
    a: score((i) => a[i] === 1, truth, n),
    b: score((i) => b[i] === 1, truth, n),
    c: score((i) => c[i] === 1, truth, n),
    consensus: score((i) => a[i] + b[i] + c[i] >= threshold, truth, n),
  };
}

/**
 * Permutation test for three-way agreement, as in AjamiMorph: shuffle which
 * cells methods B and C marked, keeping how many each marked, and count how
 * often chance alone produces as much three-way agreement as observed.
 */
export function permutationTest(readings: Readings, n: number, rounds: number, seed = 7) {
  const { a, b, c } = readings;
  let observed = 0;
  for (let i = 0; i < n; i++) observed += a[i] & b[i] & c[i];
  const rand = mulberry32(seed);
  const pb = Uint8Array.from(b.subarray(0, n));
  const pc = Uint8Array.from(c.subarray(0, n));
  const permuted: number[] = [];
  let atLeast = 0;
  for (let r = 0; r < rounds; r++) {
    shuffle(pb, rand);
    shuffle(pc, rand);
    let count = 0;
    for (let i = 0; i < n; i++) count += a[i] & pb[i] & pc[i];
    permuted.push(count);
    if (count >= observed) atLeast++;
  }
  return { observed, permuted, p: (atLeast + 1) / (rounds + 1) };
}

function shuffle(arr: Uint8Array, rand: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
}

/**
 * Static rendering for the server: the consensus marks as one SVG path of
 * zero-length segments, drawn as dots by a round line cap. Relative moves on
 * a lattice keep the path short. Shown before JavaScript runs and when it
 * does not.
 */
export function consensusPath(cols: number, size: number, cfg: FieldConfig = HERO_CONFIG, seed = 1): string {
  const grid = makeGrid(cols, cfg);
  const readings = makeReadings(grid.n);
  measureAll(grid, cfg, 0, mulberry32(seed), readings);
  const r = (v: number) => Math.round(v * 10) / 10;
  let cx = 0;
  let cy = 0;
  let d = '';
  for (let i = 0; i < grid.n; i++) {
    if (readings.a[i] + readings.b[i] + readings.c[i] < cfg.threshold) continue;
    const px = r(((grid.x[i] + 1) / 2) * size);
    const py = r(((1 - grid.y[i]) / 2) * size);
    d += d ? `m${r(px - cx)} ${r(py - cy)}h0` : `M${px} ${py}h0`;
    cx = px;
    cy = py;
  }
  return d;
}
