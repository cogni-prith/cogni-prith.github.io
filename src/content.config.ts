import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Content lives in src/content. Each collection has a schema, so a missing
 * field or a typo in a status fails the build instead of shipping silently.
 * See docs/CONTENT-GUIDE.md for how to add entries.
 */

const link = z.object({ label: z.string(), url: z.url() });
const person = z.object({ name: z.string(), url: z.url().optional(), note: z.string().optional() });

/** How far a piece of work has got. Shown in words on the site. */
const status = z.enum(['published', 'completed', 'ongoing', 'exploratory']);

const research = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    /** One sentence, shown in lists and as the meta description. */
    summary: z.string(),
    /** The research question, phrased as a question. */
    question: z.string(),
    status,
    /** Plain-language label for the kind of work, e.g. "Peer-reviewed workshop paper". */
    kind: z.string(),
    period: z.string(),
    /** Where the work happened, e.g. a lab or a hackathon. */
    context: z.string().optional(),
    collaborators: z.array(person).default([]),
    /** What Prithwish did, in his own words. */
    contribution: z.string(),
    links: z.array(link).default([]),
    themes: z.array(z.string()).default([]),
    /** Order on the research page; lower comes first. */
    order: z.number(),
    featured: z.boolean().default(false),
    /** Key of the signature figure component (see src/components/figures). */
    figure: z.enum(['upset', 'hackrate', 'sufficiency', 'lineage']).optional(),
  }),
});

const publications = defineCollection({
  loader: file('./src/content/publications.yaml'),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    /** The author string that refers to Prithwish, used for emphasis. */
    self: z.string(),
    venue: z.string(),
    venueNote: z.string().optional(),
    year: z.number(),
    date: z.string(),
    pages: z.string().optional(),
    /** peer-reviewed | preprint | under-review | report | software */
    type: z.enum(['peer-reviewed', 'preprint', 'under-review', 'report', 'software']),
    typeLabel: z.string(),
    presentation: z.string().optional(),
    summary: z.string(),
    contribution: z.string().optional(),
    links: z.array(link).default([]),
    doi: z.string().optional(),
    bibtex: z.string().optional(),
    research: z.string().optional(),
  }),
});

const positions = defineCollection({
  loader: file('./src/content/positions.yaml'),
  schema: z.object({
    institution: z.string(),
    unit: z.string().optional(),
    url: z.url().optional(),
    role: z.string(),
    start: z.string().optional(),
    end: z.string().optional(),
    mode: z.enum(['remote', 'in person', 'hybrid']).optional(),
    advisors: z.array(z.string()).default([]),
    summary: z.string(),
    research: z.string().optional(),
    kind: z.enum(['research', 'education', 'community']),
    order: z.number(),
  }),
});

const work = defineCollection({
  loader: file('./src/content/work.yaml'),
  schema: z.object({
    title: z.string(),
    year: z.string(),
    kind: z.string(),
    summary: z.string(),
    role: z.string().optional(),
    links: z.array(link).default([]),
    order: z.number(),
  }),
});

const questions = defineCollection({
  loader: file('./src/content/questions.yaml'),
  schema: z.object({
    question: z.string(),
    body: z.string(),
    /** How far the question has been taken, in words. */
    standing: z.string(),
    research: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { research, publications, positions, work, questions };
