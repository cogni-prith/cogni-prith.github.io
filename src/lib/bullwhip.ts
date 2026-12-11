/**
 * The bullwhip effect in a four-tier serial supply chain.
 *
 * Textbook model (in the spirit of the MIT beer game and Chen et al., 2000):
 * each tier forecasts its demand by exponential smoothing and orders up to
 * (lead time + 1) periods of forecast demand. Orders cannot be negative, so a
 * tier that over-ordered simply orders nothing. With demand sharing switched
 * on, every tier forecasts from end-customer demand instead of the orders it
 * receives from downstream.
 *
 * This is an illustration of a well-known mechanism. It is not the IIT
 * Kharagpur steel supply-chain model and produces none of its results.
 */
import { gaussian, mulberry32 } from './rng';

export interface BullwhipConfig {
  /** Periods between placing an order and receiving it. */
  leadTime: number;
  /** Weight of the newest observation in the demand forecast, between 0 and 1. */
  alpha: number;
  /** Standard deviation of customer demand around its mean of 100. */
  demandSd: number;
  /** Step change in mean customer demand at period 30, as a fraction (0.1 is 10% more). */
  shock: number;
  shareDemand: boolean;
  periods: number;
  seed: number;
}

export const TIERS = ['Retailer', 'Wholesaler', 'Distributor', 'Factory'] as const;
export const SHOCK_AT = 30;
const MEAN = 100;
const WARM_UP = 10;

export const DEFAULTS: BullwhipConfig = {
  leadTime: 2,
  alpha: 0.2,
  demandSd: 8,
  shock: 0.1,
  shareDemand: false,
  periods: 104,
  seed: 4,
};

export interface BullwhipResult {
  demand: number[];
  orders: number[][];
  /** Variance of each tier's orders divided by the variance of customer demand. */
  ratios: number[];
}

function variance(xs: number[]): number {
  const m = xs.reduce((s, x) => s + x, 0) / xs.length;
  return xs.reduce((s, x) => s + (x - m) * (x - m), 0) / (xs.length - 1);
}

export function simulate(cfg: BullwhipConfig): BullwhipResult {
  const rand = mulberry32(cfg.seed);
  const demand: number[] = [];
  for (let t = 0; t < cfg.periods; t++) {
    const mean = MEAN * (t >= SHOCK_AT ? 1 + cfg.shock : 1);
    demand.push(Math.max(0, mean + cfg.demandSd * gaussian(rand)));
  }

  // Forecast of end-customer demand, used by every tier when demand is shared.
  const shared: number[] = [];
  let f = MEAN;
  for (const d of demand) {
    f = cfg.alpha * d + (1 - cfg.alpha) * f;
    shared.push(f);
  }

  const orders: number[][] = [];
  let incoming = demand;
  for (let tier = 0; tier < TIERS.length; tier++) {
    const out: number[] = [];
    let prev = MEAN;
    for (let t = 0; t < cfg.periods; t++) {
      const forecast = cfg.shareDemand ? shared[t] : cfg.alpha * incoming[t] + (1 - cfg.alpha) * prev;
      out.push(Math.max(0, incoming[t] + (cfg.leadTime + 1) * (forecast - prev)));
      prev = forecast;
    }
    orders.push(out);
    incoming = out;
  }

  const base = variance(demand.slice(WARM_UP));
  const ratios = orders.map((o) => variance(o.slice(WARM_UP)) / base);
  return { demand, orders, ratios };
}
