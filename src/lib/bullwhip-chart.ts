/** Geometry for the bullwhip chart, shared by the server render and the live page. */
import { TIERS, type BullwhipResult } from './bullwhip';

export const CHART = { width: 760, row: 78, gap: 22, left: 112, right: 150, top: 8 };
export const ROWS = ['Customers', ...TIERS] as const;

export function chartHeight(): number {
  return CHART.top + ROWS.length * CHART.row + (ROWS.length - 1) * CHART.gap + 8;
}

/** Polyline points per row, all rows on the same vertical scale so amplification is visible. */
export function chartRows(result: BullwhipResult): { points: string; max: number; y0: number }[] {
  const series = [result.demand, ...result.orders];
  const max = Math.max(200, ...series.flat()) * 1.04;
  const w = CHART.width - CHART.left - CHART.right;
  return series.map((xs, r) => {
    const y0 = CHART.top + r * (CHART.row + CHART.gap);
    const points = xs
      .map((v, t) => `${(CHART.left + (w * t) / (xs.length - 1)).toFixed(1)},${(y0 + CHART.row - (CHART.row * v) / max).toFixed(1)}`)
      .join(' ');
    return { points, max, y0 };
  });
}

export function ratioLabel(r: number): string {
  return r >= 10 ? `${r.toFixed(0)}×` : `${r.toFixed(1)}×`;
}
