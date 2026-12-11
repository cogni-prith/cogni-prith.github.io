/**
 * A scalar toy of the ODE-RNN bug. Readings arrive at uneven times and add to a
 * state that decays in between. `kept` evolves the latest state, as the fix does.
 * `lost` evolves the first state throughout, as the old code did.
 */
export const TIMES = [1, 3, 7];
export const END = 10;
export const DEFAULT_MEMORY = { rate: 0.2, middle: 0.8 };
export type Point = [t: number, h: number];

export function run(rate: number, middle: number): { kept: Point[]; lost: Point[] } {
  const readings = [1, middle, 1.2];
  const trace = (carry: boolean): Point[] => {
    const pts: Point[] = [[0, 0], [TIMES[0], 0], [TIMES[0], readings[0]]];
    const ends = [...TIMES.slice(1), END];
    ends.forEach((end, i) => {
      const last = i === ends.length - 1;
      // Without the fix, the next interval ignores everything but the first reading.
      const [t0, h0] = carry || last ? pts[pts.length - 1] : [TIMES[0], readings[0]];
      const from = pts[pts.length - 1][0];
      if (!carry && !last && i > 0) pts.push([from, h0 * Math.exp(-rate * (from - t0))]);
      for (let s = 1; s <= 40; s++) {
        const t = from + ((end - from) * s) / 40;
        pts.push([t, h0 * Math.exp(-rate * (t - t0))]);
      }
      if (!last) pts.push([end, pts[pts.length - 1][1] + readings[i + 1]]);
    });
    return pts;
  };
  return { kept: trace(true), lost: trace(false) };
}

export const CHART = { w: 640, h: 340, left: 30, right: 12, top: 12, bottom: 34, max: 3.2 };
export const mx = (t: number) => CHART.left + ((CHART.w - CHART.left - CHART.right) * t) / END;
export const my = (h: number) => CHART.h - CHART.bottom - ((CHART.h - CHART.top - CHART.bottom) * h) / CHART.max;
export const points = (ps: Point[]) => ps.map(([t, h]) => `${mx(t).toFixed(1)},${my(h).toFixed(1)}`).join(' ');

export function reading(rate: number, middle: number): string {
  const { kept, lost } = run(rate, middle);
  const last = (ps: Point[]) => ps[ps.length - 1][1];
  const gap = last(kept) - last(lost);
  return `At time ${END} the state is ${last(kept).toFixed(2)} when updates are carried forward and ${last(lost).toFixed(2)} when they are not. ${
    gap < 0.005 ? 'The middle reading has left no visible trace.' : `The difference of ${gap.toFixed(2)} is what is left of the middle reading.`
  }`;
}
