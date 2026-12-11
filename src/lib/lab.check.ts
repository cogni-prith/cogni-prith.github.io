/** Model checks. Run with: node src/lib/lab.check.ts */
import { CELLS, history, moved } from './traffic.ts';
import { run } from './memory.ts';
import { mulberry32 } from './rng.ts';

const ok = (c: boolean, msg: string) => { if (!c) throw new Error(msg); };
const last = (ps: [number, number][]) => ps[ps.length - 1][1];

for (const n of [4, 24, 26, 44]) {
  const rows = history(n, mulberry32(184));
  for (const r of rows) ok(new Set(r.map((p) => p % CELLS)).size === n, 'two vehicles share a cell');
  // Known result for rule 184: once settled, min(vehicles, gaps) vehicles move each tick.
  ok(moved(rows) === Math.min(n, CELLS - n), `flow at ${n}`);
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const [l, x2] = [0.2, 0.8];
ok(near(last(run(l, x2).kept), Math.exp(-9 * l) + x2 * Math.exp(-7 * l) + 1.2 * Math.exp(-3 * l)), 'kept is the exact solution');
ok(near(last(run(l, 0).lost), last(run(l, 1.5).lost)), 'lost must ignore the middle reading');
console.log('ok');
