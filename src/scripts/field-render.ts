/**
 * Canvas drawing for the calibration field, shared by the home page and the Lab.
 * Outside the loupe a cell shows a dot when enough methods agree. The loupe
 * magnifies the cells under it and shows three bars per cell, one per method,
 * with a red underline where the agreed finding is wrong about the star.
 */
import type { Grid, Readings } from '~/lib/field';

export interface Palette {
  ink: string;
  faint: string;
  a: string;
  b: string;
  c: string;
  error: string;
  plate: string;
}

export interface Lens {
  x: number;
  y: number;
  r: number;
}

export interface LensStats {
  cells: number;
  all: number;
  two: number;
  wrong: number;
}

const TAU = Math.PI * 2;

export function readPalette(el: Element): Palette {
  const cs = getComputedStyle(el);
  const v = (name: string) => cs.getPropertyValue(name).trim();
  return { ink: v('--ink'), faint: v('--line'), a: v('--data'), b: v('--data-2'), c: v('--ink-2'), error: v('--error'), plate: v('--bg-raised') };
}

export function drawField(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  rd: Readings,
  o: { size: number; k: number; lens: Lens | null; reveal: number; palette: Palette },
): LensStats {
  const { size, k, lens, reveal, palette } = o;
  const cell = size / grid.cols;
  const dot = cell * 0.31;
  const speck = Math.max(0.55, cell * 0.1);
  const edge = 1.06 - reveal * 1.12;
  const stats: LensStats = { cells: 0, all: 0, two: 0, wrong: 0 };

  const found = new Path2D();
  const faint = new Path2D();
  const barA = new Path2D();
  const barB = new Path2D();
  const barC = new Path2D();
  const wrong = new Path2D();
  // The loupe magnifies: cells within r / ZOOM of its centre are redrawn ZOOM times larger.
  const ZOOM = 2.4;
  const zc = cell * ZOOM;
  const bw = zc * 0.17;
  const bh = zc * 0.62;
  const gap = zc * 0.25;
  const r2 = lens ? lens.r * lens.r : 0;
  const inner2 = lens ? (lens.r / ZOOM) ** 2 : 0;

  for (let i = 0; i < grid.n; i++) {
    if (grid.r[i] < edge) continue;
    const px = ((grid.x[i] + 1) / 2) * size;
    const py = ((1 - grid.y[i]) / 2) * size;
    const count = rd.a[i] + rd.b[i] + rd.c[i];
    if (lens) {
      const dx = px - lens.x;
      const dy = py - lens.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        if (d2 < inner2) {
          const mx = lens.x + dx * ZOOM;
          const my = lens.y + dy * ZOOM;
          stats.cells++;
          if (count === 3) stats.all++;
          else if (count === 2) stats.two++;
          if (rd.a[i]) barA.rect(mx - gap - bw / 2, my - bh / 2, bw, bh);
          if (rd.b[i]) barB.rect(mx - bw / 2, my - bh / 2, bw, bh);
          if (rd.c[i]) barC.rect(mx + gap - bw / 2, my - bh / 2, bw, bh);
          if (count >= k !== (rd.truth[i] === 1)) {
            stats.wrong++;
            wrong.rect(mx - zc * 0.42, my + bh / 2 + zc * 0.05, zc * 0.84, Math.max(1.5, zc * 0.08));
          }
        }
        continue;
      }
    }
    if (count >= k) {
      found.moveTo(px + dot, py);
      found.arc(px, py, dot, 0, TAU);
    } else if (count > 0) {
      faint.moveTo(px + speck, py);
      faint.arc(px, py, speck, 0, TAU);
    }
  }

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = palette.faint;
  ctx.fill(faint);
  ctx.fillStyle = palette.ink;
  ctx.fill(found);

  if (lens) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, lens.r, 0, TAU);
    ctx.fillStyle = palette.plate;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = palette.a;
    ctx.fill(barA);
    ctx.fillStyle = palette.b;
    ctx.fill(barB);
    ctx.fillStyle = palette.c;
    ctx.fill(barC);
    ctx.fillStyle = palette.error;
    ctx.fill(wrong);
    ctx.restore();

    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, lens.r, 0, TAU);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.moveTo(lens.x + dx * lens.r, lens.y + dy * lens.r);
      ctx.lineTo(lens.x + dx * (lens.r + 9), lens.y + dy * (lens.r + 9));
    }
    ctx.stroke();
  }
  return stats;
}

/** Share of cells where a prediction matches the star. */
export function accuracy(rd: Readings, n: number, k: number) {
  let a = 0, b = 0, c = 0, f = 0;
  for (let i = 0; i < n; i++) {
    const t = rd.truth[i];
    a += rd.a[i] === t ? 1 : 0;
    b += rd.b[i] === t ? 1 : 0;
    c += rd.c[i] === t ? 1 : 0;
    f += (rd.a[i] + rd.b[i] + rd.c[i] >= k ? 1 : 0) === t ? 1 : 0;
  }
  return { a: a / n, b: b / n, c: c / n, found: f / n };
}
