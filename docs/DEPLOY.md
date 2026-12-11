# Deploying to GitHub Pages

The site is meant for the repository `cogni-prith/cogni-prith.github.io`, which serves https://cogni-prith.github.io. That repository already exists and currently holds an old `Resume.pdf`.

There are two ways to publish. The first is recommended because GitHub then rebuilds the site whenever you change a content file.

## Option A: let GitHub build it (recommended)

1. **Replace the repository contents.** Clone it, delete everything except the `.git` folder, and copy this project in:

   ```bash
   git clone https://github.com/cogni-prith/cogni-prith.github.io.git
   cd cogni-prith.github.io
   git rm -r --quiet .
   # copy the contents of this project here, including the hidden .github folder and .gitignore
   git add .
   git commit -m "New research portfolio"
   ```

   Deleting `Resume.pdf` here is deliberate: the old file is out of date and lists a phone number. Add a current CV later through `src/data/site.ts` (see the content guide).

2. **Switch Pages to GitHub Actions.** On GitHub: repository Settings > Pages > Build and deployment > Source: **GitHub Actions**. Do this once.

3. **Push.**

   ```bash
   git push origin main
   ```

4. **Watch the build.** The Actions tab shows a run called "Deploy to GitHub Pages". It type-checks, builds and publishes in about a minute. When it is green, the site is live.

Every later push to `main` repeats steps 3 and 4 by itself.

### If you use a different repository name

Nothing needs changing. The workflow passes the right address and base path to the build, so a repository named `portfolio` publishes at https://cogni-prith.github.io/portfolio/ with every link working.

## Option B: upload a ready-built site

Use this if you do not want GitHub to build anything.

1. Run `npm install` and `npm run build`, or use the prebuilt `dist` archive delivered with this project.
2. In the repository, set Settings > Pages > Source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Upload the **contents** of `dist/` to the repository root, including the hidden `.nojekyll` file. Without `.nojekyll`, GitHub ignores the `_astro` folder and the site loads without styles or fonts.

The prebuilt archive assumes the address https://cogni-prith.github.io/. For any other address, rebuild with:

```bash
SITE_URL=https://cogni-prith.github.io BASE_PATH=/your-repo npm run build
```

## Custom domain

Add the domain under Settings > Pages > Custom domain and follow GitHub's DNS instructions. The workflow reads the site's address from `actions/configure-pages`, which reports the custom domain once it is set, so canonical links and the sitemap follow without code changes. Rebuild once after adding it (Actions > Deploy to GitHub Pages > Run workflow).

## After the first deploy

- Open https://cogni-prith.github.io and check the home page, a research page and the Lab.
- Paste the address into a LinkedIn post composer or https://www.opengraph.xyz to check the preview image.
- Submit `https://cogni-prith.github.io/sitemap-index.xml` in Google Search Console if you want faster indexing.
- Add the address to your Google Scholar and ORCID profiles, so the links run both ways.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| The Actions run fails at "Build" with a type error | Run `npm run build` locally; it prints the file and line. Usually a content file is missing a required field. |
| The Actions run fails at "deploy" with a permissions error | Pages source is still "Deploy from a branch". Switch it to GitHub Actions. |
| Site loads without styles | Uploaded by hand without `.nojekyll`, or `dist/` itself was uploaded instead of its contents. |
| Links go to the wrong place on a project site | The build ran without `BASE_PATH`. Use the workflow, or set it by hand as above. |
| Old resume still downloadable | It is in the repository history. Delete the file (step 1); links to it stop working once it is gone from `main`. |
