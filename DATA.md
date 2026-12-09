# Data contract and research methods

## Sources

- Original public directory: https://www.ycombinator.com/companies
- Company mirror: https://yc-oss.github.io/api/companies/all.json
- Founder enrichment: https://devasheeshg.github.io/yc-api/companies/all.json
- Discussion discovery: https://hn.algolia.com/api/v1/search
- Research notes: individual original URLs in `dist/data/cases.json`.

Company facts use the yc-oss mirror; enrichment joins on numeric company ID. The original YC URL is retained for verification. Company status is never silently overwritten by an editorial judgment. Founder counts deduplicate upstream user IDs, falling back to name/profile when an ID is missing. Founder-company record counts can exceed distinct-founder counts.

## Scope

Default: 2022–2026 inclusive, determined from the **YC batch**, not founding year. All-years mode includes batches through 2026. This is a snapshot of public listings, not a promise of full YC membership. No 2027 batch is included even if already publicly announced.

`meta.retrieved_at` is the importer timestamp, not the last verification date of each company. `meta.sha256` fingerprints the normalized company array. `cases[].reviewed` is the date the source was reviewed for the editorial note.

## Evidence hierarchy

1. A founder's own account can support a description of their experience, attributed as such.
2. An employee account is labeled separately and does not become the founder's view.
3. An acquirer's announcement can establish that the acquirer announced an acquisition; it is not a full cap-table or financial-outcome audit.
4. A discussion headline is a research lead only. Matching a name or domain does not independently verify the claim.
5. An inactive directory label establishes only that label in the imported snapshot.

Editorial questions and takeaways are explicitly distinguished from reported facts. No private motivations, medical conditions, character judgments, or unsupported shutdown causes are inferred. No externally generated AI “cause of death” reports are imported as ground truth.

## Automated discovery

Each inactive company is searched by name against HN's public Algolia story endpoint (up to 100 results per company). A title must contain an outcome/research term and either match the company domain, explicitly mention YC with a matching name, or begin with the company name followed by a shutdown-related construction. Ambiguous names can still produce false positives, so **all automated leads remain unverified**.

Known false-positive patterns are recorded in `scripts/research_exclusions.json`. The results file records searches attempted/completed and the number of companies with retained leads. It does not claim to cover every relevant essay, interview, language, or social post. A failed request is recorded separately from a successful search with zero leads.

## Reviewed notes schema

Required: `id`, `company`, `year`, `batch`, `title`, `author`, `kind`, `themes`, `summary`, `lesson`, `questions`, `unknown`, `url`, `sourceTitle`, `reviewed`.

Optional: `slug` (exact directory match), `date` (known publication date), `additionalSources` (corroborating or conflicting evidence).

A null slug indicates that the reviewed account is not matched to the current directory. Do not force a match based on a generic company name. A shutdown, product pivot, acquisition, or founder's departure can all be different events; explain the distinction in `unknown` or the summary.

## Deliberately unsupported claims

This product does not offer verified funding totals, personal contact enrichment, shutdown dates for every company, universal failure reasons, investment recommendations, or comparisons of cohort survival probabilities. Missing values stay missing.
