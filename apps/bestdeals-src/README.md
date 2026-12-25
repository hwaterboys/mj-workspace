# Best Deals

A polished, mobile-friendly daily deals site for cruises, travel, tech, cars, Amazon, Walmart, groceries, home, fashion, gaming, dining, subscriptions, gift cards, freebies, and local events, plus a Senior / Military / Student filter.

**Important:** Every listing shipped with this project is **sample / example data**. Prices, discounts, and expirations are not live promotions. Each card is labeled “SAMPLE” and “Example price.”

This copy is adapted for static hosting at [https://mjworkspace.com/bestdeals/](https://mjworkspace.com/bestdeals/). The MJ Workspace hub publishes the built files from `/bestdeals` on the `main` branch. GitHub Pages has no Node server, so search, filters, sort, and sample-deal expiration roll-forward run in the browser.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Local JSON for the deal catalog
- Static export with `basePath: "/bestdeals"` and trailing slashes

## What’s on the site

- Home: Deal of the Day hero, top deal in each category, and today’s grid
- `/deals`: search, store filter, category filter, audience filter, and sorts (biggest % off, lowest price, ending soon, newest)
- `/category/[slug]` and `/store/[slug]`
- `/deal/[slug]` with an expiration countdown
- `/discounts` for senior, military, and student tags
- Advertising disclosure, privacy policy, and terms of use
- SEO: per-page titles, descriptions, canonical URLs, static Open Graph / Twitter images, `sitemap.xml`, and `robots.txt`

Removed for static hosting:

- Password-protected admin desk and `/api/*` routes
- Newsletter, price-drop signup, and confirmation pages (replaced with an “Email alerts coming soon” notice; no data collection)

## Build the static export

```bash
cd apps/bestdeals-src
npm install
npm run export:hub
```

That writes the site into the hub slot at `/bestdeals`. Canonical URLs, the sitemap, and robots.txt use `https://mjworkspace.com/bestdeals`.

## Adding and editing deals

Deals live in [`data/deals.json`](data/deals.json). A record looks like this:

```json
{
  "id": "tech-ultrabook",
  "slug": "14-inch-ultrabook-16-512",
  "title": "14-Inch Ultrabook (16GB / 512GB)",
  "description": "…",
  "storeId": "bestbuy",
  "categoryId": "tech",
  "originalPrice": 1299,
  "dealPrice": 799,
  "currency": "USD",
  "priceLabel": "$799",
  "image": "/images/deals/ultrabook.svg",
  "destinationUrl": "https://www.bestbuy.com/",
  "expiresAt": "2026-12-10T23:59:00-06:00",
  "expiresInDays": 14,
  "createdAt": "2026-12-01T09:00:00-06:00",
  "featured": false,
  "isSample": true,
  "audiences": [],
  "tags": ["laptop"],
  "status": "active",
  "source": "manual"
}
```

- Set `"featured": true` on exactly one active deal for the Deal of the Day.
- Keep `"isSample": true` until a row is a real, verified offer.
- Images should be files you host under `public/images/deals/` (no hotlinking).
- Store IDs and category IDs are defined in `src/lib/taxonomy.ts`.

Sample deals also accept `expiresInDays`. If a sample deal's `expiresAt` has passed and `status` is still `"active"`, the browser rolls a new expiry forward by that many days so demo aisles do not go empty.

After editing deals, rebuild and republish the static export.

## Affiliate IDs

Outbound “See deal” buttons are built by `src/lib/affiliates.ts` from [`data/affiliates.json`](data/affiliates.json).

To attach an Amazon Associates tag (and similar IDs for other stores), put the value in the store’s `tag` field and leave `tagParam` as the network expects it:

```json
"amazon": {
  "enabled": true,
  "tagParam": "tag",
  "tag": "yourtag-20"
}
```

If `tag` is empty, the parameter is omitted. UTM parameters (`utm_source=bestdeals`) are always added so you can see click traffic even before a network is approved.

Never commit live secrets that a network asks you to keep private; IDs that belong in a public query string are fine in this file, everything else should be an environment variable.

## Connecting retailer feeds later

See [`docs/FEEDS.md`](docs/FEEDS.md) and the stub in `src/lib/feeds/adapter.ts`. The deal model already has `source` and `externalId` fields for merging Amazon PA-API, Rakuten, CJ, Impact, and similar catalogs. Manual deals always win in a conflict. After a catalog change, rebuild the static export.

## Legal pages (template — have a lawyer review)

`/disclosure`, `/privacy`, and `/terms` are **templates**, not finished legal advice. They use clearly marked placeholders that only you can fill:

- `[BUSINESS NAME]`
- `[CONTACT EMAIL]`
- `[MAILING ADDRESS]`
- `[EFFECTIVE DATE]`

Have an attorney review and adapt this text before a public launch. Outbound deal buttons include a short commission disclosure that links to `/disclosure`.

## Project layout

```
data/deals.json            Deal catalog
data/affiliates.json       Affiliate / UTM click config
src/lib/types.ts           Deal data model
src/lib/taxonomy.ts        Categories and stores
src/lib/deals.ts           Read / filter / sample expiry helpers
src/lib/affiliates.ts      Outbound URL builder
src/lib/feeds/adapter.ts   Future feed merge hook
public/images/deals        Local SVG illustrations
public/og                  Static Open Graph images
```

## Limitations of this version

- All shipped prices are samples, not live market data.
- Email alerts are not open, and this static preview does not collect addresses.
- The legal pages are templates that still contain placeholders and need a lawyer’s review.
- Outbound links currently point at store or category homepages, not specific live product SKUs.
