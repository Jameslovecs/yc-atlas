# Release verification

Verified December 8, 2026 (America/Los_Angeles).

## Automated checks

`npm test`: 12 passing tests covering the five-year boundary, combined filters, founder search, saved-only selection, founder identity deduplication, pagination, CSV formula protection, HTML/URL safety, backup validation, dataset IDs/field allowlist, research attribution, and discovery counters.

`node --check dist/app.mjs`: passed. Python import/discovery scripts compile successfully. Secret-pattern scan found no token/private-key patterns in files prepared for publication.

## Browser checks

Performed in the actual browser UI:

- Initial company index loaded with 3,186 default-scope companies and 6,089 distinct founders.
- Search for Suggestr opened the correct company, two public founders, status, biography, and research source.
- Saved a note into a named list; confirmed it in My workspace and reopened the company after a reload.
- Founder search for Aditya Mehta correctly kept two different upstream people with the same name separate. Opened the Suggestr founder profile.
- Compared two companies side by side, including founder names and source links.
- Combined year=2022 with status=Inactive, exported the browser-generated CSV, and independently parsed the downloaded file: exactly 93 matching records.
- Opened Failure Research and its reviewed accounts and evidence/uncertainty labels.
- Opened cohort charts and the corresponding accessible table.
- At 390×844, inspected the responsive layout and confirmed document width equals viewport width (390 px), with no horizontal page overflow. Reset the viewport afterward.
- No browser console errors during the tested flows.

## Limits

This is functional release QA, not an exhaustive cross-browser/accessibility certification. Founder facts and company outcomes have not all been individually verified against first-party records. Research discovery is automated, not a complete review of every public postmortem. Saved workspaces are local to each browser and site origin.

## Bilingual release — December 9, 2026

Automated tests cover URL/preference/browser language priority, interpolation and escaping, complete Chinese research notes, unchanged source identities, localized batch labels, bilingual sector and research-theme search, and Unicode CSV. The original core-flow tests remain in place.

Browser checks completed on the bilingual build:

- Chinese shell, filters, country names, statuses, company/founder views, workspace, insights, dialogs, and methodology render correctly. Original profiles retain their source language.
- Year 2022 + Inactive shows 93 companies before and after switching to English; canonical query parameters persist.
- Searching 金融科技 returns 512 companies in the recent scope.
- An unsaved Chinese note and list name survive switching languages inside the company dialog. Test draft was cleared without changing the existing saved workspace.
- Reopening the root URL without a language parameter restores Chinese after an explicit language choice.
- Chinese research search 共识 finds the three co-founder-alignment accounts. Factored Media opens in Chinese and switches to the English note with the same original source URL.
- Exported all nine Chinese research notes through the UI; the downloaded UTF-8 CSV contains nine rows, Chinese summaries, and unchanged HTTPS source links.
- At 390×844, both company and research pages have a 390 px document width and no page overflow. Navigation labels and language controls remain visible. The viewport override was reset.
- No browser console errors in these flows. Actual operating-system IME composition was not simulated; the input handler defers searches until composition ends.
