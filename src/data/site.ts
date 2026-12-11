/**
 * Identity, links and navigation. Edit here; every page reads from this file.
 * Anything in this file is public once the site is deployed.
 */
export const site = {
  name: 'Prithwish Ghosh',
  /** Used for <title> on the home page and in social previews. */
  title: 'Prithwish Ghosh, machine learning research',
  description:
    'Prithwish Ghosh is an undergraduate researcher in Kolkata working on machine learning and on the measurements used to judge it: unsupervised morphology, reward hacking in agent training, and calibration of clinical variant predictors.',
  location: 'Kolkata, India',
  email: 'prithwishg95@gmail.com',
  /** Set to a path such as '/Prithwish-Ghosh-CV.pdf' after adding the file to public/. */
  cvUrl: null as string | null,
  /** Repository that holds this site's source. */
  sourceUrl: 'https://github.com/cogni-prith/cogni-prith.github.io',
  profiles: [
    { label: 'GitHub', handle: 'cogni-prith', url: 'https://github.com/cogni-prith' },
    { label: 'Google Scholar', handle: 'Prithwish Ghosh', url: 'https://scholar.google.com/citations?user=6eVNc9QAAAAJ' },
    { label: 'ORCID', handle: '0009-0009-9163-9216', url: 'https://orcid.org/0009-0009-9163-9216' },
    { label: 'LinkedIn', handle: 'prithwish-ghosh-ml', url: 'https://www.linkedin.com/in/prithwish-ghosh-ml' },
    { label: 'Hugging Face', handle: 'cognitive-prith', url: 'https://huggingface.co/cognitive-prith' },
  ],
  nav: [
    { label: 'Research', href: '/research/' },
    { label: 'Publications', href: '/publications/' },
    { label: 'Lab', href: '/lab/' },
    { label: 'About', href: '/about/' },
  ],
  /** Shown in the footer. Update when content changes. */
  updated: '2026-12-11',
} as const;
