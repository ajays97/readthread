# ReadThread

Curated comic reading orders, character context and collected editions across publishers and universes.

## Development

The site is dependency-free static HTML, CSS and JavaScript. Open `index.html` directly or run `python -m http.server 8000` in the repository root. GitHub Actions deploys to Pages on pushes to `main`.

- `styles.css` uses the official [Nebula v2 stylesheet](https://design.terminel.org/nebula/nebula.css) and semantic design tokens (Geist, near-black panels, violet accent, hairline borders). The theme control stores dark/light/system preference locally.
- `guide-data.js` contains the editorial reading paths, series identifiers, phases and character context. Keep issue IDs stable for saved progress.
- `cover-data.js`: stable issue ID → publisher cover thumbnail, catalog detail link, digital reading link and publication date. All 269 entries have cover URLs, sourced from [MU by Year](https://marvel.geoffrich.net/) (Marvel catalog cache) and Penguin Random House for the 2026 Triumph and Torment reprint. Keep new entries mapped to their exact series/issue; if a remote image fails, show a labeled fallback instead of unrelated artwork.
- `retail-data.js`: local print and Kindle link generation with India as the default Amazon storefront and a locally saved marketplace preference. Issue links are format-filtered searches; verified collected-edition identifiers use direct product URLs (see the edition source records in the data). No affiliate tags, account integration, live prices or stock checks.
- `index.html`, `home.js`: catalog-first home, searchable guide list and chapter previews.
- `time-runs-out.html`, `guide.js`: ordered issue timeline, alternative cover grid, persistent individual-issue checkboxes, path switching, search, unread filter, direct issue links and optional continuation.
- `hickman-avengers.html`: legacy link redirect; existing grouped progress is migrated to issue IDs.
- `tests/guide.test.js`: run `node --test tests/guide.test.js` to validate path totals, coverage and stable IDs.

## Editorial approach

Choose Event Only (20 issues), Full Avengers Saga (83 core issues) or Maximum Payoff (selected origin and context issues, Hickman's Fantastic Four/FF and Ultimate universe, plus the full core run). Issue dates in parentheses identify the series, not the publication date of every issue. The site provides a spoiler-conscious story-first sequence and links to references; it is not an exhaustive Marvel chronology. Secret Wars (2015) and tie-ins are tracked separately. Cover art is linked to the Marvel CDN or distributor and credited; the site hosts no comic pages. Dates shown on individual issue cards are catalog publication/on-sale dates; the series year distinguishes volume relaunches. The cover image for Triumph and Torment depicts the identified 2026 reprint of the 1989 graphic novel.
