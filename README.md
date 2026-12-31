# ReadThread

Curated comic reading orders, character context and collected editions across publishers and universes.

## Development

The site is dependency-free static HTML, CSS and JavaScript. Open `index.html` directly or run `python -m http.server 8000` in the repository root. GitHub Actions deploys to Pages on pushes to `main`.

- `styles.css` uses the official [Nebula v2 stylesheet](https://design.terminel.org/nebula/nebula.css) and semantic design tokens (Geist, near-black panels, violet accent, hairline borders). The theme control stores dark/light/system preference locally.
- `guide-data.js` contains the editorial reading paths, series identifiers, phases and character context. Keep issue IDs stable for saved progress.
- `time-runs-out.html`, `guide.js`: the interactive guide, persistent individual-issue checkboxes, path switching, search, unread filter and optional continuation.
- `hickman-avengers.html`: legacy link redirect; existing grouped progress is migrated to issue IDs.
- `tests/guide.test.js`: run `node --test tests/guide.test.js` to validate path totals, coverage and stable IDs.

## Editorial approach

Choose Event Only (20 issues), Full Avengers Saga (83 core issues) or Maximum Payoff (selected origin and context issues, Hickman's Fantastic Four/FF and Ultimate universe, plus the full core run). Issue dates in parentheses identify the series, not the publication date of every issue. The site provides a spoiler-conscious story-first sequence and links to references; it is not an exhaustive Marvel chronology. Secret Wars (2015) and tie-ins are tracked separately. Cover art is linked to the publisher's distributor and credited; the site hosts no comic pages.
