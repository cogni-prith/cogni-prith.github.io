# Content guide

Everything the site says lives in `src/content/` and `src/data/site.ts`. You never need to touch a layout to add work. After any change, run `npm run build`: it checks every entry against its schema and stops with a message naming the file and field if something is wrong.

## The publishing rules

The site's credibility depends on these.

1. **Only public work.** An accepted paper goes in after it appears in the proceedings or on arXiv. Unpublished work stays off the site unless everyone involved has agreed.
2. **Ask before naming.** Confirm with an advisor or collaborator before naming them or their lab, especially for unpublished work.
3. **Say what kind of thing it is.** Peer-reviewed paper, workshop paper, preprint, report, software. Never round a workshop paper up to the main conference.
4. **Say what your part was.** In your own words, without inflating it.
5. **Numbers need a source.** Every figure built from data names the table or file it came from. Illustrations say they are illustrations.
6. **No private details.** No phone number, no collaborator emails, no credentials, no internal results.

## Add a publication

Append an entry to `src/content/publications.yaml`:

```yaml
- id: shortname-2027                 # unique, used as the anchor on the page
  title: "Full title as published"
  authors: [First Author, Prithwish Ghosh, Last Author]
  self: Prithwish Ghosh              # must match your name in authors exactly
  venue: "Proceedings of ..."
  venueNote: "Main conference, Vienna"   # optional
  year: 2027
  date: "2027-05-14"                 # publication or presentation date
  pages: "101–112"                   # optional
  type: peer-reviewed                # peer-reviewed | preprint | under-review | report | software
  typeLabel: Peer-reviewed conference paper
  presentation: "Poster"             # optional; only if confirmed in the programme
  summary: >-
    Two to four sentences in your own words: the problem, the method, the main result.
  contribution: What you did.
  doi: "10.xxxx/xxxxx"               # optional
  links:
    - { label: Paper, url: "https://..." }
    - { label: Code, url: "https://..." }
  bibtex: |-                         # optional; paste from the publisher
    @inproceedings{...}
  research: shortname                # optional; id of a case study to link to
```

The publications page groups entries by `type` and sorts each group newest first. `ScholarlyArticle` structured data is generated for peer-reviewed entries.

## Add a research case study

Create `src/content/research/<id>.mdx`. The file name becomes the address: `gene-calibration.mdx` is served at `/research/gene-calibration/`.

```mdx
---
title: Short title
summary: One sentence for lists and search results.
question: The research question, phrased as a question?
status: ongoing                     # published | completed | ongoing | exploratory
kind: Independent research          # plain words: "Peer-reviewed workshop paper", "Research internship"
period: Since March 2027
context: Where the work happened    # optional
collaborators:                      # optional
  - { name: Jane Doe, note: advisor }
contribution: What you did.
links:                              # optional
  - { label: Code, url: "https://..." }
themes: [Evaluation]
order: 5                            # position on the research page; lower is earlier
featured: false                     # true to show it on the home page
---
import Figure from '~/components/Figure.astro';
import A from '~/components/A.astro';

## Why it matters

...

<Figure n={1} kind="illustration">
  <svg ...>...</svg>
  <Fragment slot="caption">What the figure shows.</Fragment>
</Figure>

## Where it stands

...
```

Use `kind="data"` with `source` and `sourceUrl` for figures built from published numbers, `kind="illustration"` for drawings that are not data, and `kind="live"` for anything computed in the browser. For internal links inside MDX, use `<A href="/research/...">`, which keeps links working on a project site.

The home page features entries with `featured: true`. The first two are laid out with their figures; the rest appear as text. To change which figures appear on the home page, edit `src/pages/index.astro`.

## Add a position

Append to `src/content/positions.yaml`:

```yaml
- id: lab-2027
  institution: University name
  unit: Lab or group                 # optional
  url: "https://..."                 # optional
  role: Research intern
  start: "2027-01"                   # "YYYY-MM" or "YYYY"
  end: "2027-06"                     # omit while ongoing
  mode: remote                       # remote | in person | hybrid (optional)
  advisors: [Prof. Name]
  summary: One or two sentences on the work.
  research: lab-project              # optional; id of a case study
  kind: research                     # research | education | community
  order: 1                           # lower appears first
```

## Add a shorter project

Append to `src/content/work.yaml` with `title`, `year`, `kind`, `summary`, optional `role` (required in spirit for team projects) and `links`, and an `order`.

## Change the open questions

Edit `src/content/questions.yaml`. Each question needs a `standing` that says honestly how far it has been taken, for example "Working on it" or "A hunch. Untested."

## Add a CV

Put the PDF in `public/`, for example `public/Prithwish-Ghosh-CV.pdf`, and set `cvUrl: '/Prithwish-Ghosh-CV.pdf'` in `src/data/site.ts`. A link appears on the About page. Check the PDF first: it becomes public, including any phone number in it.

## Update the date in the footer

Change `updated` in `src/data/site.ts`.

## Before you push

```bash
npm run build      # schema and type checks
npm run preview    # look at the pages you changed
```
