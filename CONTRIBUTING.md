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

Keep UI messages in `dist/i18n.mjs` and Chinese research notes in `dist/data/cases.zh.json`. Every reviewed case needs both language versions, including its uncertainty statement and reflection questions. Do not translate names or replace original source URLs. Run `npm test` after changing a case. Company/founder descriptions and user notes stay in their original language.
