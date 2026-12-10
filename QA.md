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

## Founder map and project developments — December 9, 2026

`npm test` runs 29 passing Node tests and two passing Python tests. New checks cover exact biography support for every mapped origin, deduplication and multi-region counts, scope/coverage denominators, no inference from schools or employers, source-preserving exports, map geometry uniqueness and bounded zoom/pan, explanatory project excerpts and explicit missing descriptions, exact news joins/counters, reviewed-versus-directory conflicts, stale biography withholding, unsafe URLs, duplicate news, and future dates.

Browser checks on the release build:

- Chinese origin map shows 6,089 recent founders, 123 mapped, 5,966 unknown, and 46 represented regions. Company-base mode shows 5,890 mapped and 199 unknown, with an explicit explanation of what it measures.
- Clicking China on the SVG shows six founders and the exact supporting biography excerpts. France can also be selected by focusing its SVG path and pressing Enter. Region selection persists through the language switch and appears in the shared URL.
- Map zoom, pan, and reset work; the selected region remains highlighted. The region dropdown provides an alternative to small shapes. The unknown toggle returns the expected unassigned founder count.
- Year 2022 in company-base mode correctly scopes the denominator to 1,175 founders, of whom 1,157 are mapped.
- Exported the selected China origins through the browser UI. Independently parsed the downloaded CSV: six rows, `CN`, explicit-origin basis, original evidence, and HTTPS YC sources.
- Briefer shows the bilingual product explanation, its unchanged Inactive directory observation, and the reviewed acquisition announcement with a visible conflict explanation. A planned service sunset is not presented as independently confirmed completion.
- Supabase's introduction explains its Postgres product rather than using its marketing slogan. Its timeline links the five dated directory reports and distinguishes publication dates from an audited current outcome. The Chinese translation link contains only the public introduction.
- A company with no indexed later reports shows an explicit absence-of-coverage message rather than an invented development story. The source biography and original YC profile remain available.
- A founder profile opens the reviewed origin excerpt and a link back to the filtered map.
- At 390×844, the map, controls, legend, and project overview remain usable; document width is exactly 390 px with no horizontal page overflow. The project dialog measures 352 px. The viewport override was reset afterward.
- No browser console errors during these flows.

Coverage is a release snapshot, not a complete origin census or a verified history of every company. Only three company development summaries are individually reviewed and bilingual; imported descriptions and news headlines retain their original language. All other evidence/unknown distinctions are visible in the product.
