# YC Atlas

A free, English/Chinese research workspace for Y Combinator companies, founders, and evidence-backed lessons from startup outcomes.

**Live product:** https://yc-atlas-five-years.jamesbonds520.chatgpt.site  
**Portable public mirror:** https://jameslovecs.github.io/yc-atlas/

No signup, API keys, paid APIs, or server required. Built with browser-native JavaScript and CSS. You can deploy `dist/` to any static host.

## What you can do

- Search company names, descriptions, tags, founder names, and professional biographies.
- Filter by batch scope, year, batch, industry, country, directory status, hiring, or founder availability.
- Browse founders, read complete biographies, and open original public profiles.
- Compare up to three companies side by side.
- Save companies into named lists and attach private browser-local research notes.
- Export the entire filtered result set as CSV, including founder profiles or research lessons.
- Back up and import saved lists/notes as JSON. Existing notes win on import conflicts.
- Share a URL containing filters and an open company profile. Notes are never embedded in shared URLs.
- Explore outcome counts by batch year and industry.
- Read attributed founder/employee retrospectives and investigate every indexed inactive company.

## English and Chinese

Use the **English / 中文** switch in the header or in an open profile. The interface, filters, messages, methodology, and all nine reviewed research notes are bilingual. Company descriptions, founder biographies, proper names, and source headlines retain their original language.

- [Open in Chinese](https://jameslovecs.github.io/yc-atlas/?lang=zh) · [Open in English](https://jameslovecs.github.io/yc-atlas/?lang=en).
- Language selection follows the URL, then the saved browser preference, then the browser language. Unsupported languages fall back to English. Switching preserves filters, saved work, comparison selection, and an open note draft.
- Shared URLs include the selected language. Chinese input methods are supported without searching mid-composition.
- Search accepts common Chinese industry terms, such as 人工智能、开发者工具、金融科技. Reviewed notes can be searched by their English or Chinese text. This is not automatic translation of every company description.
- CSV column names remain stable in English for importing into other tools. Research-note text uses the selected language; company records and personal notes retain their original text. JSON backups are language independent.
- UI translations live in `dist/i18n.mjs`; reviewed Chinese notes live in `dist/data/cases.zh.json` keyed by canonical case ID. Translations cannot change source links or identities. Add both language versions when adding a reviewed note.

## Snapshot at launch

| Coverage | Count |
| --- | ---: |
| Public companies through batch year 2026 | 6,383 |
| Companies in default 2022–2026 scope | 3,186 |
| Distinct founder profiles in default scope | 6,089 |
| Founder-company records in default scope | 6,116 |
| Inactive companies, all years | 1,121 |
| Inactive companies searched on HN | 1,121 |
| Companies with retained automated research leads | 44 |
| Manually reviewed published accounts | 9 |

Retrieved December 8, 2026 (America/Los_Angeles). Retrieval time does not imply every underlying profile was updated that day. Counts change on refresh.

## Run locally

Requires Python 3.10+ for serving/importing and Node.js 20+ for tests. There are **no npm dependencies to install**.

```sh
npm start
# Open http://localhost:4173
npm test
```

Or serve directly:

```sh
python3 -m http.server 4173 --directory dist
```

Use HTTP rather than opening `index.html` with `file://`, because the product loads JSON files with `fetch`.

## Refresh public data

```sh
python3 scripts/ingest.py
python3 scripts/research.py
npm test
```

`ingest.py` reads two free public directory mirrors, joins company IDs, imports allowlisted professional fields, and atomically replaces the snapshot. It rejects an unexpectedly small primary response rather than publishing an empty index. It excludes batches after 2026 so the launch research window stays explicit.

`research.py` searches Hacker News for every inactive company using three concurrent requests and a small per-request delay. It records successful and failed requests, matches only relevant titles, and labels the results as unverified leads. A future run may discover different results. It does not scrape login-only pages, bypass access controls, infer email addresses, or use a paid LLM.

The optional **Refresh public data** GitHub Actions workflow runs on demand from the Actions tab. There is no scheduled refresh enabled. Successful refreshes commit the new snapshot and publish the GitHub Pages mirror. **The Sites deployment is a separate snapshot**: republish through Sites to update that URL too.

## Deploy for free

The included `Deploy public site` workflow tests the code and publishes `dist/` to GitHub Pages on pushes to `main`. Repository Settings → Pages should use **GitHub Actions** as the build source. Public repositories can use GitHub Pages without a paid hosting plan. The workflow uses GitHub's scoped job token, not a committed credential.

A manual refresh workflow can be run from Actions → Refresh public data → Run workflow. The refresh workflow commits updated data, tests, and deploys the resulting static artifact itself (a push from `GITHUB_TOKEN` does not trigger another workflow).

For another static host, upload `dist/` unchanged. All asset paths are relative, so both a root domain and a `/yc-atlas/` project path work. HTTPS is recommended for clipboard support; a manual-copy fallback is provided.

The `.openai/hosting.json` manifest identifies the separate Sites project. It contains no credential. Sites publication uses short-lived credentials supplied outside the repository.

## Research methodology and limits

See [DATA.md](DATA.md) for the source hierarchy, coverage and matching rules, and [CONTRIBUTING.md](CONTRIBUTING.md) for adding evidence.

Important distinctions:

1. **Inactive does not establish failure.** A directory label can lag, describe a dormant company, or coexist with an acquisition. Briefer is one documented example; its research note links the acquirer's announcement.
2. **Product failure is not founder failure.** A failed direction can be followed by a pivot or acquisition. Research notes distinguish these events.
3. **Unknown means unknown.** The majority of inactive companies have no reviewed explanation in this product. HN discovery is not an exhaustive search of the web.
4. **Recent cohorts are younger.** Snapshot status shares are not comparable lifetime failure probabilities. No causal claims or survival models are presented.
5. **Public listing is not exhaustive membership.** Stealth, removed, or unpublished YC companies and founders may be absent. The product does not claim private access to YC's complete portfolio.
6. **Profiles are self-reported.** Team size, biographies, and websites can be stale; a former domain can be repurposed. Use the original YC source to investigate discrepancies.

## Privacy and security

- No account system, backend database, analytics, or advertising scripts.
- Saved workspaces live in `localStorage` on the current browser and origin. They do not sync between the Sites URL, GitHub Pages, devices, or browsers.
- Exports are generated in-browser. Notes are included only when exporting the saved workspace or its backup.
- Imports are validated, size-limited, and reject prototype keys. Public data is HTML-escaped, links are restricted to HTTP(S), and CSV values that could execute spreadsheet formulas are prefixed.
- Founder fields are allowlisted: public name, title, biography, profile ID, LinkedIn, and X. No email or phone fields are imported.
- Google Fonts supplies typography; system fonts are used if unavailable. Links to third-party sources leave the site.
- Never commit `.env` files, tokens, private notes, or authentication material.

## Repository layout

```text
dist/
  index.html          accessible application shell
  style.css           responsive styling
  app.mjs             UI, views, dialogs, local workspace, exports
  i18n.mjs            language selection and Chinese interface catalog
  core.mjs            pure filtering, pagination, sanitization, backup helpers
  data/
    companies.json    imported public directory snapshot
    cases.json        reviewed and attributed research notes
    cases.zh.json     Chinese translations with unchanged source attribution
    research-leads.json  automated discovery results and audit counts
scripts/
  ingest.py           reproducible public-data import
  research.py         public HN discovery
  research_exclusions.json  reviewed false-positive exclusions
tests/
  core.test.mjs       data invariants and core-flow tests
  i18n.test.mjs       language resolution, search, translation boundaries
.github/workflows/    public deployment and manual refresh
```

## Verification

The Node test suite covers scope boundaries, combined filters, founder search, saved selection, deduplication, pagination, formula-safe CSV, HTML/link safety, backup validation, unique data IDs, research source attribution, and discovery counters. Browser QA is recorded in [QA.md](QA.md).

## License and attribution

Application code is MIT licensed; see [LICENSE](LICENSE). Original descriptions, founder biographies, and linked essays remain attributable to their authors and upstream sources. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). YC Atlas is not affiliated with, endorsed by, or an official product of Y Combinator.
