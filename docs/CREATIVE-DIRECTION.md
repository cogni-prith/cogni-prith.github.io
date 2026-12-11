# Creative direction

This records how the visual direction was chosen, so later changes can be judged against the reasons rather than against taste.

## What the work has in common

Read side by side, the public projects keep asking one question: is the number we report evidence of the thing we claim?

- AjamiMorph keeps only morphemes that at least two independent unsupervised methods agree on, and tests that agreement against chance with a permutation test.
- healgap tracks a reported hack rate next to a true one measured by a hidden checker, and finds the two drift apart. Its pre-specified test came out null and is reported as null.
- SatQuery AI computes answers with named tools and reports confidence only as agreement between two independent estimates.
- The Aditya-L1 flare work reports that calendar features were overfitting and that a spectral-hardness feature was a null result.
- The gene-level calibration project asks how much evidence a single gene needs before its own calibration can be trusted.

The identity is built on that question: measurement, agreement, and provenance. It is a narrower claim than "AI researcher", and it is one a professor can check against the work.

## Three directions

### A. Calibration (chosen)

The vernacular of scientific measurement: calibration targets, agreement between instruments, scale marks, and a provenance stamp on every figure saying whether it shows published data, a conceptual illustration, or something computed live in the browser.

- Hero: a Siemens star, the standard resolution target, measured by three imperfect methods that fail in different ways. Solid marks appear only where at least two methods agree. Near the centre, where the spokes are finer than the methods can resolve, agreement breaks down, which is the honest lesson: agreement removes independent errors and cannot remove shared ones. The pointer works as a loupe that shows each method separately.
- Palette: cool silver page, graphite ink, a muted scientific blue for data, an obsidian "instrument chamber" for the Lab, and one signal red reserved for disagreement and error.
- Type: Newsreader for claims and narrative, Schibsted Grotesk for facts and interface, Atkinson Hyperlegible Mono for numbers inside figures. The mono face was drawn so that 0/O and 1/l/I cannot be confused, which is the right property for data. (An earlier build used Atkinson Hyperlegible Next for all sans text; its slashed zero made dates in running text read like a glitch, so it was kept only for figures.)

### B. Lattice

Discrete systems as the identity: cellular automata, discrete-event simulation, grid layouts on dark graphite, a heterogeneous CA lattice as the hero.

### C. Atlas of scales

A cinematic WebGL descent through the scales of the projects: solar X-ray light curves, Earth observation, a rail network, dividing cells, morphemes.

## Evaluation

| | A. Calibration | B. Lattice | C. Atlas of scales |
|---|---|---|---|
| Originality | High. Calibration targets and provenance stamps are not part of the AI-portfolio vocabulary. | Low. CA heroes are common, and the previous version of this site already used Rule 110. | Medium. The scale journey is a known motion-design trope. |
| Coherence with the work | High. It is the through-line of the public projects. | Medium. It centres one project (supply-chain simulation). | Low. It shows breadth, and the brief asks for depth. |
| Feasibility and performance | High. Canvas 2D, a few thousand marks, no 3D library. | High. | Low. Several heavy scenes, WebGL required, poor fallback story. |
| Professional relevance | High. Professors read it as care about evaluation. | Medium. | Medium. Impressive, but research becomes harder to find. |

A was implemented. B and C were not mixed in.

## Review against generated-design defaults

The first plan used a warm ivory page, a high-contrast serif and a vermilion accent. That is the most common look of generated sites, and it was also the palette of the previous version of this site. It was revised:

- The page moved from warm ivory to a cool silver, the accent from vermilion to a signal red that appears only where something disagrees or failed.
- Scientific blue became the main data colour rather than an accent.
- Small labels are set in sentence case in the sans, not in all-caps monospace. Monospace is used only for numbers, identifiers and BibTeX.
- Metadata is set as proper structure (definition lists, line breaks) rather than strings joined with middle dots. Links carry no appended arrows.
- Figure numbers are used because figures within a page are a real sequence. Projects are not numbered.

## Principles

1. Every figure says what it is: data with its source, an illustration that is not data, or a live computation.
2. Serif for ideas and narrative. Sans for facts and interface. Mono only for numbers inside figures, identifiers and BibTeX.
3. One memorable element per page. On the home page it is the calibration field; everything around it stays quiet.
4. Status in words: published, ongoing, open question. No badges.
5. Motion has a job: the hero's convergence, feedback to the visitor's actions, and the transition into the Lab. Nothing else animates on its own.
