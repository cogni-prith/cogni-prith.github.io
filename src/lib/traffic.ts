/**
 * Vehicles on a ring of cells (cellular automaton rule 184). At each tick every
 * vehicle moves one cell forward if that cell is empty, all at the same instant.
 * Positions are kept unwrapped, so a vehicle's whole path can be drawn.
 */
export const CELLS = 48;
export const TICKS = 64;
export const DEFAULT_VEHICLES = 26;

/** One entry per vehicle, in order around the ring. */
export type Row = number[];

export function start(vehicles: number, rand: () => number): Row {
  const sites = Array.from({ length: CELLS }, (_, i) => i);
  for (let i = CELLS - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [sites[i], sites[j]] = [sites[j], sites[i]];
  }
  return sites.slice(0, vehicles).sort((a, b) => a - b);
}

export function step(row: Row): Row {
  return row.map((p, k) => {
    const ahead = k + 1 < row.length ? row[k + 1] : row[0] + CELLS;
    return ahead - p > 1 ? p + 1 : p;
  });
}

/** TICKS rows, oldest first. */
export function history(vehicles: number, rand: () => number): Row[] {
  const rows = [start(vehicles, rand)];
  while (rows.length < TICKS) rows.push(step(rows[rows.length - 1]));
  return rows;
}

export function moved(rows: Row[]): number {
  const [a, b] = rows.slice(-2);
  return b.filter((p, k) => p !== a[k]).length;
}

const mod = (p: number) => ((p % CELLS) + CELLS) % CELLS;

/** Drawing. Both views share one viewBox. */
export const VIEW = { w: 640, h: 580 };
export interface Paths { back: string; front: string; one: string; rims: string; cells: string; oneCells: string }

const RADIUS = 150, HALF = 225, COS = 0.4, SIN = 0.917, TILT = (55 * Math.PI) / 180;

function project(cell: number, tick: number, turn: number): [x: number, y: number, facing: number] {
  const th = (2 * Math.PI * cell) / CELLS + turn;
  const a = (2 * tick) / (TICKS - 1) - 1;
  const x = RADIUS * Math.cos(th);
  const y = RADIUS * Math.sin(th) * COS + a * HALF * SIN;
  return [
    VIEW.w / 2 + x * Math.cos(TILT) - y * Math.sin(TILT),
    VIEW.h / 2 + x * Math.sin(TILT) + y * Math.cos(TILT),
    // The near end is the newest tick, at the bottom left.
    -Math.sin(th),
  ];
}

export function paths(rows: Row[], turn = 0): Paths {
  const out: Paths = { back: '', front: '', one: '', rims: '', cells: '', oneCells: '' };
  const followed = Math.floor(rows[0].length / 2);
  const f = (v: number) => v.toFixed(1);
  for (let k = 0; k < rows[0].length; k++) {
    for (let t = 0; t + 1 < rows.length; t++) {
      const [x0, y0, z0] = project(rows[t][k], t, turn);
      const [x1, y1, z1] = project(rows[t + 1][k], t + 1, turn);
      const seg = `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
      if (k === followed) out.one += seg;
      else out[z0 + z1 < 0 ? 'back' : 'front'] += seg;
    }
  }
  for (const t of [0, TICKS - 1]) {
    for (let c = 0; c <= CELLS * 2; c++) {
      const [x, y] = project(c / 2, t, turn);
      out.rims += `${c ? 'L' : 'M'}${f(x)} ${f(y)}`;
    }
  }
  const cw = VIEW.w / CELLS, ch = VIEW.h / TICKS;
  rows.forEach((row, t) =>
    row.forEach((p, k) => {
      const sq = `M${f(mod(p) * cw + 1)} ${f(t * ch + 1)}h${f(cw - 2)}v${f(ch - 2)}h-${f(cw - 2)}z`;
      out[k === followed ? 'oneCells' : 'cells'] += sq;
    }),
  );
  return out;
}
