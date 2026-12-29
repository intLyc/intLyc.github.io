# Yanchi Li — Homepage

Personal academic homepage built with the [al-folio](https://github.com/alshedivat/al-folio) Jekyll template, deployed on GitHub Pages at **[https://intLyc.github.io](https://intLyc.github.io)**.

## Project structure

| Path                           | Description                                                |
| ------------------------------ | ---------------------------------------------------------- |
| `_pages/about.md`              | Homepage content (bio, profile picture, contact)           |
| `_bibliography/papers.bib`     | Publications (BibTeX)                                      |
| `_data/socials.yml`            | Social links (GitHub, ResearchGate, Google Scholar, email) |
| `_data/repositories.yml`       | GitHub repositories shown on the Repositories page         |
| `_data/research.yml`           | Research topics, paper aliases and illustrations           |
| `_data/venues.yml`             | Journal and conference links by abbreviation               |
| `_data/citations.yml`          | Validated Google Scholar citation snapshot                 |
| `_data/github.yml`             | Languages and stars for original GitHub repositories       |
| `_data/visitors.yml`           | Cumulative GoatCounter visitors by country                 |
| `_news/`                       | Latest news shown on the homepage                          |
| `assets/img/prof_pic.jpg`      | Profile photo                                              |
| `.github/workflows/deploy.yml` | GitHub Actions workflow that builds and deploys the site   |

## Deploy to GitHub Pages

The site is built automatically by GitHub Actions (`.github/workflows/deploy.yml`) and published to the `gh-pages` branch.

1. Create a new **public** repository on GitHub named `intLyc.github.io` (must match your username).
2. Push this folder to it:

   ```bash
   git remote add origin https://github.com/intLyc/intLyc.github.io.git
   git branch -M main
   git push -u origin main
   ```

3. In the repository **Settings → Actions → General → Workflow permissions**, select **Read and write permissions** and save.
4. In **Settings → Pages**, set **Source** to _Deploy from a branch_ and branch to **gh-pages** (the workflow publishes there automatically).
5. Wait for the "Deploy site" workflow to finish (~4 min), then visit https://intLyc.github.io.

## Local preview

Requires Ruby ≥ 3.2 (the macOS system Ruby is too old; e.g. install via `brew install ruby`):

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000.

## Dynamic data

- Deployments are scheduled every three hours at minute 17 UTC and also run on relevant pushes. The map shows the last successful GoatCounter refresh in UTC+8, even when the total has not changed. Failed refreshes preserve the previous timestamp.
- GitHub stars and cumulative GoatCounter visitors are validated and refreshed during each deployment. Transient GoatCounter failures are retried; every successful visitor snapshot is committed back to `main`, and a failed refresh deploys that validated last-known-good snapshot instead of reverting to seed data.
- Visitor totals start at `2026-08-08T00:00:00Z`, when GoatCounter tracking was enabled. Override `GOATCOUNTER_START` only when intentionally changing this baseline.
- For the original period, the December 2026 reviews excluded an estimated 192 self-visits and 78 separate suspected automated visits attributed to the US. The updater subtracts these 270 visits once from each fresh cumulative API response. The saved snapshot already includes this correction.
- Before GoatCounter loads, the site runs [\_includes/plugins/visitor-filter.js](_includes/plugins/visitor-filter.js) on every page. It skips explicit automation signals and three recurring combinations of operating system, browser version, screen width and referrer. These heuristics apply worldwide and can miss bots or exclude real readers. They do not block page access. The standard GoatCounter browser opt-out remains active.
- The site serves GoatCounter's [count.js](https://gc.zgo.at/count.js) from `assets/js/count.js`. To update it, replace the upstream script below the ISC license notice and verify the production build. The reporting endpoint remains `https://intlyc.goatcounter.com/count`.
- Google Scholar is refreshed at every scheduled `bin/refresh_local.sh` run from a residential IP because Scholar blocks many datacenter addresses. The updater reads the public profile directly with bounded retries and a process-wide hard timeout; a failed attempt preserves the last validated snapshot for the next hourly retry. Incomplete or decreasing snapshots are rejected unless an intentional Scholar profile removal is explicitly confirmed. GitHub Actions handles builds, stars, and visitors, but intentionally does not fetch Scholar.

Run the data and publication filter tests, then verify the production build locally.

```bash
npm test
JEKYLL_ENV=production bundle exec jekyll build
npx --no-install purgecss -c purgecss.config.js
python3 bin/check_site.py
```

## Customizing

- **Profile photo**: replace `assets/img/prof_pic.jpg` (keep roughly square).
- **Bio / affiliations**: edit `_pages/about.md`.
- Edit **publications** in `_bibliography/papers.bib`. Set `selected = {true}` to feature a paper on the homepage. Under the same bibliography key in `_data/research.yml`, add search aliases and topic slugs. The first alias is the short label. The copy button uses the matching entry in `_data/publication_bibtex.yml`.
- For **full text**, set `pdf` to a published PDF URL, `arxiv` to a preprint ID or `fulltext` to an open reading page. Keep the publisher link in `html`. The publication year and month drive date sorting. Filters and sorting keep the original numbers.
- To add a **paper diagram**, put an SVG with a `0 0 180 100` viewBox in `assets/img/`. Set `illustration` to its filename in `_data/research.yml`. The `caption` provides the thumbnail's text alternative and accompanies the enlarged diagram.
- **Social links**: edit `_data/socials.yml`.
- **News**: add files under `_news/`.
- Group **GitHub repositories** in `_data/repositories.yml`. Use the exact repository name for star and language data, and set `paper` to the bibliography key for the publication link and diagram.
- To update the **share images**, open `bin/share-cards.html` with the fragment `#about`, `#publications` or `#repositories`. Capture the corresponding section at 1200 × 630 pixels and save the PNG under the matching name in `assets/share/`.
