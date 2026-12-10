# Data contract and research methods

## Sources

- Original public directory: https://www.ycombinator.com/companies
- Company mirror: https://yc-oss.github.io/api/companies/all.json
- Founder enrichment: https://devasheeshg.github.io/yc-api/companies/all.json
- Discussion discovery: https://hn.algolia.com/api/v1/search
- Research notes: individual original URLs in `dist/data/cases.json`.
- Founder origins: reviewed public biography excerpts in `scripts/data/founder-origins-reviewed.json`.
- Company developments: news attached to exact company IDs in the founder-enrichment mirror; reviewed original sources in `scripts/data/company-milestones.json`.
- Map geometry: Natural Earth 1:50m Admin 0 countries, https://github.com/nvkelso/natural-earth-vector, public domain.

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

## Founder geography

The origin map contains manually reviewed, explicit statements of birthplace, childhood, or being “originally from” a place. Each record retains the upstream founder ID, an exact short biography excerpt, the source company and YC URL, normalized geographic codes, and a review date. Geographic normalization is not an inference of nationality, citizenship, ethnicity, or current residence. Education and employment alone do not qualify. A founder who explicitly describes growing up in several places can have several assignments.

The December 9, 2026 release has 194 supported founder records in 53 countries/regions across all indexed cohorts. The default 2022–2026 scope has 123 mapped founders in 46 regions, out of 6,089 distinct founder profiles. The remaining 5,966 stay unknown. This selective, sparse evidence is not a representative demographic survey of YC.

Company-base mode is a separate measure: unique founders affiliated with indexed companies in each company-location region. It covers 5,890 recent founders across 58 regions, with 199 unknown. It does not show the founder's personal origin or residence. Company filters apply before founder deduplication. Region counts count a founder once per region, so regional percentages can sum above 100% for multi-region people; the overall coverage denominator counts each founder once.

Every origin refresh checks that the recorded evidence still appears in the source founder's biography, ignoring only case and whitespace. A missing/changed biography causes the assignment to be withheld and the founder ID to be recorded in `meta.stale_ids`, rather than silently carrying the old claim forward. Search, region selection, and export use the same scoped founder index. CSV includes the location basis and supporting source; unknown exports keep the country empty.

The bundled basemap uses simplified Natural Earth boundaries with an equirectangular projection. Antarctica is omitted; small regions also have selectable markers, and every indexed region remains accessible through the dropdown and ranking. Geometry does not define personal identity or settle boundary disputes.

## Project introductions and later developments

Each project gets a short public-source introduction: a reviewed bilingual explanation when available, otherwise a descriptive opening sentence from its profile or its short tagline, limited to 280 characters. The source link and original full description remain available. A project with neither description shows an explicit unknown; 53 current records fall into this category. This is source extraction, not an invented product analysis.

The directory status, team size, and hiring flag are observations from the company snapshot. They do not establish current revenue, commercial success, an exact shutdown date, or whether a sale completed. News imports join only on the original numeric company ID, reject non-HTTP(S) URLs, remove duplicate URLs, parse publication dates, and exclude dates later than the current America/Los_Angeles date. Undated entries remain labeled as undated. No article body is copied.

The December 9 import contains 4,793 news links for 2,102 companies. Headlines are retained in their source language, linked and labeled as not all individually verified. Absence of indexed news is explicitly shown and does not mean that nothing happened. A date is the publication date, not proof that the described event completed.

Three company explanations/milestone sets are manually reviewed and bilingual: Briefer, Cron, and Resend. A milestone states what the original publisher announced and what remains unknown. For example, Briefer's Inactive directory label is preserved alongside Resend's acquisition announcement; the planned hosted-service sunset is not asserted as a separately verified completed event. Resend's acquisition of another company is not represented as Resend itself being acquired. Source type, review date, publication date, and uncertainty remain attached to each reviewed event.
