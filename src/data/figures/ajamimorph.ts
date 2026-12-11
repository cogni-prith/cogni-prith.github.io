/**
 * AjamiMorph, method agreement. Source: Bharati et al. (2026), AbjadNLP,
 * per-method candidate counts and pairwise overlaps (Tables 2 and 3).
 * Exclusive regions are derived from those counts; they sum to the paper's
 * 25,395 unique candidates and 1,611 consensus morphemes.
 */
export const methods = [
  { key: 'B', name: 'Byte pair encoding', total: 194 },
  { key: 'T', name: 'PMI transition boundaries', total: 19417 },
  { key: 'D', name: 'Distributional affix mining', total: 7531 },
] as const;

export type MethodKey = (typeof methods)[number]['key'];

/** Exclusive intersections: candidates found by exactly these methods. */
export const regions: { sets: MethodKey[]; count: number }[] = [
  { sets: ['T'], count: 17820 },
  { sets: ['D'], count: 5959 },
  { sets: ['T', 'D'], count: 1422 },
  { sets: ['B', 'T', 'D'], count: 136 },
  { sets: ['B', 'T'], count: 39 },
  { sets: ['B', 'D'], count: 14 },
  { sets: ['B'], count: 5 },
];

export const totals = { unique: 25395, consensus: 1611, allThree: 136, tokens: 637414 };

/** Share of the 1,611 consensus morphemes by type (paper, section 5). */
export const types = [
  { label: 'Stems', share: 66.0 },
  { label: 'Suffixes', share: 22.6 },
  { label: 'Prefixes', share: 11.4 },
];

/** Examples of discovered morphemes, as transliterated in the paper's Table 1. */
export const examples = [
  { form: 'ya-', type: 'prefix', gloss: 'third person singular, masculine' },
  { form: 'ma-', type: 'prefix', gloss: 'nominaliser or agentive' },
  { form: 'su-', type: 'prefix', gloss: 'third person plural' },
  { form: '-na', type: 'suffix', gloss: 'genitive linker' },
  { form: '-ku', type: 'suffix', gloss: 'second person plural object' },
  { form: '-u', type: 'suffix', gloss: 'grade 7, passive or intransitive' },
];
