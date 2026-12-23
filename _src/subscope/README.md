# SubScope (static export for mjworkspace.com)

This folder is the rebuildable source for the SubScope section published at
[https://mjworkspace.com/subscriptionhiketracker/](https://mjworkspace.com/subscriptionhiketracker/).

The live site is a static Next.js export. GitHub Pages serves the committed files in
`/subscriptionhiketracker`. There is no Node server, SQLite database, email, admin, or form backend.

## Rebuild

From the repository root:

```bash
cd _src/subscope
npm install
npm run build
rm -rf ../../subscriptionhiketracker
mkdir -p ../../subscriptionhiketracker
cp -a out/. ../../subscriptionhiketracker/
```

Then commit `/subscriptionhiketracker` (and any source changes). Pages publishes `main`.

## Data

Prices and deal listings are read at build time from `data/*.json`. Do not invent or edit prices
except by updating those source files from a real, checkable source.

- `data/apps.json`, `data/changes.json` — subscription and membership history
- `data/deals.json`, `data/affiliates.json` — sample deals (keep the sample labels)
- `data/studies.json`, `data/eia-regular.json` — price-difference sources

## What the static copy can and cannot do

- Ranked home page, service histories, deals, legal pages, and Atom feeds are static HTML.
- Home, deals, and category filters run in the browser from the query string.
- TradeOff looks up drugs in the browser with NLM RxNav/RxClass and openFDA.
- The Cost Plus Drugs pricing API does not send CORS headers, so live cash prices cannot be
  read from the browser. TradeOff links to Cost Plus Drugs instead of showing those prices.
- Email alerts, report-a-hike, price submissions, admin, rate limiting, and Turnstile are
  removed. Those pages show a short note and do not present a form that would fail silently.

Legal pages still contain the original placeholders such as `[BUSINESS NAME]`.
