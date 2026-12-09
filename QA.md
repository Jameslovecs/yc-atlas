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
