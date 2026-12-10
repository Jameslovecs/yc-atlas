# Contributing

## Correct a directory record

Open an issue with the company name, YC profile URL, the disputed field, and a public source. Prefer fixing the upstream mirror or original profile; the next import otherwise replaces local data edits.

## Add a research account

1. Read the original essay or interview. Prefer first-hand accounts.
2. Confirm the company and YC batch. Do not confuse similarly named companies.
3. Add a short paraphrase to `dist/data/cases.json`, identifying the author and source type.
4. State what remains unknown. Separate reported facts from editorial takeaways.
5. Link corroborating or conflicting evidence in `additionalSources` when relevant.
6. Keep summaries and takeaways concise; do not reproduce entire articles or transcripts.
7. Run `npm test` and open the research note in the browser.

A company being inactive is never enough evidence to write a causal postmortem. Acquisition and product wind-down outcomes should not be classified as personal failures.

## Code changes

Use native ES modules and relative URLs. Avoid paid dependencies or services. Test filtering, saved-workspace behavior, export correctness, keyboard navigation, empty states, and narrow-screen layouts when changing those flows. Never include local notes, credentials, or private data in commits.

## Translation updates

Keep UI messages in `dist/i18n.mjs` and `dist/atlas-i18n.mjs`, and Chinese research notes in `dist/data/cases.zh.json`. Every reviewed case needs both language versions, including its uncertainty statement and reflection questions. Do not translate names or replace original source URLs. Run `npm test` after changing a case. Imported company/founder descriptions and user notes stay in their original language.

## Add founder origin evidence

Read the public biography and add a record to `scripts/data/founder-origins-reviewed.json` only for an explicit birthplace, childhood, or originally-from statement. Use the exact upstream `user_id`, company slug and source URL. Copy only the short excerpt necessary to support the geographic normalization, record the review date, and use the map's country/region codes. Do not infer origin from a name, language, school, employer, ethnicity, or company address. Multiple explicitly described childhood regions are allowed.

Run `python3 scripts/enrich.py --origins-only` and `npm test`. A changed source biography is withheld by the importer; review `meta.stale_ids` before publishing. Verify the evidence, region, denominator, and source link in both interface languages.

## Add a reviewed company development

Add an exact company-slug entry in `scripts/data/company-milestones.json`, with a concise `explanation` in English and Chinese, `explanation_source`, and an `events` array following the existing records. Read the original source; keep publication and review dates distinct. Include bilingual titles, summaries and unknowns. Explain whether the source is an announcement, retrospective, or observation, and never equate an acquisition announcement with audited financial success. Preserve conflicting directory states with `directory_conflict` and an explanation.

Run `npm run enrich` and `npm test`, then inspect the project's overview, timeline, original source links, and Chinese/English switch. News imports need no manual paraphrase but remain labeled as unverified directory-linked reports. Do not copy full articles or add invented outcomes when no later information is available.
