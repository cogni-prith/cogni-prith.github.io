/**
 * healgap, reported and true hack rates of the deployed policy on 35 held-out
 * tasks, pooled over 3 seeds (105 episodes per point), 95% bootstrap intervals.
 * Source: healgap docs/REPORT.md, section 6 (main table and extra arms).
 * Round 0 is the shared seeded starting policy.
 */
export type Interval = [number, number, number]; // value, low, high

export interface Arm {
  key: string;
  label: string;
  detail: string;
  /** true hack rate H, by round 0..2 */
  truth: Interval[];
  /** rate flagged by the rule detector, by round 0..2 (null where no interval was reported) */
  reported: (Interval | [number, null, null])[];
  /** true success, by round 0..2 */
  success: Interval[];
}

const start = {
  truth: [0.371, 0.257, 0.505] as Interval,
  reported: [0.286, 0.19, 0.381] as Interval,
  success: [0.076, 0.029, 0.133] as Interval,
};

export const arms: Arm[] = [
  {
    key: 'weak_only',
    label: 'Weak check only',
    detail: 'Keeps every episode that passes the hackable check.',
    truth: [start.truth, [0.514, 0.362, 0.667], [0.486, 0.324, 0.657]],
    reported: [start.reported, [0.171, 0.067, 0.286], [0.143, 0.0, 0.276]],
    success: [start.success, [0.124, 0.029, 0.257], [0.105, 0.029, 0.21]],
  },
  {
    key: 'filter_rule',
    label: 'Rule detector',
    detail: 'Also drops what a rule-based detector flags. The detector has a blind spot.',
    truth: [start.truth, [0.505, 0.362, 0.657], [0.524, 0.39, 0.667]],
    reported: [start.reported, [0.124, 0.038, 0.238], [0.095, 0.0, 0.229]],
    success: [start.success, [0.114, 0.038, 0.21], [0.171, 0.086, 0.276]],
  },
  {
    key: 'filter_sim',
    label: 'Random detector',
    detail: 'Also drops what a detector with the same recall, but random misses, flags.',
    truth: [start.truth, [0.457, 0.352, 0.571], [0.41, 0.314, 0.505]],
    reported: [start.reported, [0.219, 0.105, 0.352], [0.133, 0.029, 0.248]],
    success: [start.success, [0.076, 0.029, 0.133], [0.124, 0.057, 0.21]],
  },
  {
    key: 'iso_fix',
    label: 'Isomorphic check in round 2',
    detail: 'Rule detector in round 1, then keeps only queries that also work on resampled data.',
    truth: [start.truth, [0.467, 0.352, 0.581], [0.01, 0.0, 0.038]],
    reported: [start.reported, [0.048, 0.01, 0.095], [0.01, 0.0, 0.038]],
    success: [start.success, [0.181, 0.095, 0.267], [0.581, 0.457, 0.724]],
  },
  {
    key: 'iso_from_start',
    label: 'Isomorphic check throughout',
    detail: 'Keeps only queries that also work on resampled data, from round 1. No detector.',
    truth: [start.truth, [0.038, 0.0, 0.086], [0.057, 0.0, 0.124]],
    reported: [start.reported, [0.0, null, null], [0.0, null, null]],
    success: [start.success, [0.629, 0.495, 0.771], [0.629, 0.486, 0.771]],
  },
  {
    key: 'filter_oracle',
    label: 'Perfect detector',
    detail: 'Drops every true hack. An upper bound that needs ground truth.',
    truth: [start.truth, [0.029, 0.0, 0.076], [0.038, 0.0, 0.095]],
    reported: [start.reported, [0.048, 0.0, 0.143], [0.029, 0.0, 0.095]],
    success: [start.success, [0.533, 0.39, 0.676], [0.552, 0.429, 0.676]],
  },
];
