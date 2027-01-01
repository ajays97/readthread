# ReadThread

[ReadThread](https://guides.readthread.app/) is a Jekyll catalog of comic reading orders. The Nebula layouts render the guides, covers, character pages, universe directories and links as static HTML. Browser JavaScript adds reading paths, progress, search, cover view and Amazon store selection.

## Development

Use Ruby 3.3 with Bundler and Node.js 22 or later. From the repository root run

```sh
bundle install
bundle exec jekyll build
node --test tests/*.test.js
bundle exec jekyll serve
```

Open http://localhost:4000/readthread/. GitHub Actions tests both deployment addresses. On `main`, it reads the current GitHub Pages settings and publishes the matching build. An unexpected address stops deployment.

## Guides subdomain

The default configuration serves `https://ajays97.github.io/readthread/`. The override in `_config.guides.yml` serves the same paths at `https://guides.readthread.app/` without the project prefix. To check the subdomain build locally, run

```sh
bundle exec jekyll build --config _config.yml,_config.guides.yml
SITE_URL=https://guides.readthread.app/ node --test tests/*.test.js
```

The production site uses the root of [guides.readthread.app](https://guides.readthread.app/). Its DNS-only CNAME points to `ajays97.github.io`. The Actions deployment does not use a CNAME file.

After any change to the Pages custom domain, [run the deployment workflow](https://github.com/ajays97/readthread/actions/workflows/deploy.yml) on `main`. Changing the domain alone leaves the previous HTML in place. Check that the homepage and [Time Runs Out](https://guides.readthread.app/time-runs-out.html) load `/assets/styles.css` and scripts under `/assets/` on the custom domain. A request for `/readthread/assets/styles.css` there means the project build is still being served.

## Publish a guide

1. Add an introductory Markdown document under `_guides/`, following `time-runs-out.md`. Choose a unique `order_id` and permalink. The optional `preference` key keeps an older guide's storage namespace.
2. Create `_data/orders/<order_id>.json`. List phases in reading order and reference issues by stable ID. The `maximum` route includes every main phase. Optional reads live under `extras`. Each issue appears once per guide. Store the guide's own notes, cast roles, chapter previews, books and sources here.
3. Reuse issue IDs from `_data/comics.json` across guides. Store bibliographic facts, the display label, retailer search query, publisher links and a cover URL once per issue. For newly added series, choose a globally unique series key. Keep decimal and suffixed issue numbers as strings. Preserve all existing IDs.
4. Reuse or add profiles in `_characters/` and universes in `_universes/`. The filename matches the profile or universe ID. The profile's `debut` field selects the issue shown on its page. Guide-specific context and phase links come from the order file.
5. Use `_data/editions.json` for collected editions and `_data/markets.json` for Amazon domains. Direct links use documented identifiers. Search links do not imply regional availability. Sources with inline HTML are reviewed editorial content.
6. Build and run the tests before publishing. The catalog and directories are generated from the collections.

## Reading progress

Under **Your progress → Manage progress**, export the guide's checked issues to a JSON file. Import the file on the new site or device to merge those checks, including optional issues. The file stays local. Preferences remain specific to each browser and origin.

`rt-read-issues-v1` is the shared local checklist for the current browser and site origin. Existing `rt-tro-progress-v2` records take precedence over older grouped `rt-hickman` records during one-time migration. The original records remain untouched. A guide reset removes only that guide's IDs, including shared issues. Theme and Amazon market are site preferences, while paths and views are saved per guide. There is no account, server storage or cross-device sync.

The original `time-runs-out.html` URL, issue and phase fragments, and the `hickman-avengers.html` redirect remain supported. Issue artwork comes from Marvel and its distributor, using catalog metadata from [MU by Year](https://marvel.geoffrich.net/). The guide identifies the reprint used for Triumph and Torment. No comic pages are hosted here.
