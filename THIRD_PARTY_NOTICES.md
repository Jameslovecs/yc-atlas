# Third-party notices

YC Atlas imports public business facts from the Y Combinator company directory via two community projects:

- **yc-oss/api** — https://github.com/yc-oss/api (MIT-licensed project).
- **devasheeshG/yc-api** — https://github.com/devasheeshG/yc-api (MIT-licensed project).

YC Atlas uses their published data endpoints, not their application source code. Company descriptions and founder biographies originate from public YC profiles and remain attributable to their respective authors. The application’s MIT license does not assert ownership of those texts, trademarks, or linked articles.

Research discovery uses the public **Hacker News Algolia API** (https://hn.algolia.com). Headlines are linked to the original destination and discussion. They are unverified discovery leads, not endorsed factual conclusions.

Research notes paraphrase the named original sources linked in `dist/data/cases.json`. The original essays, interviews, and videos remain owned by their authors/publishers. The notes identify author perspective and uncertainty.

Company development headlines and publication dates come from the corresponding company records in the **devasheeshG/yc-api** directory mirror. Links point to the original publishers; article bodies are not imported. Reviewed company milestone paraphrases identify their original sources in `scripts/data/company-milestones.json`. Public founder-origin excerpts link back to the corresponding YC biography.

The world map is derived from **Natural Earth**, 1:50m Admin 0 countries, retrieved through https://github.com/nvkelso/natural-earth-vector. Natural Earth data is in the public domain: https://www.naturalearthdata.com/about/terms-of-use/. The repository bundles simplified geometry and uses no commercial map tiles or mapping API. The original source and license are also recorded in `dist/data/world.json`.

Optional **Google Translate** links open a public description in Google's website. Translation is an external service, not a bundled API or a human-reviewed translation supplied by YC Atlas.

**DM Sans** and **Manrope** are loaded through Google Fonts and are distributed by their projects under the SIL Open Font License. The application works with system sans-serif fonts when remote font loading is unavailable.

Y Combinator and associated names are trademarks of their respective owners. This independent product is not affiliated with or endorsed by Y Combinator.
