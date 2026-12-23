# Plugging in retailer and affiliate feeds

Today every listing is a **manual, sample deal** in `data/deals.json` with `"source": "manual"`.

The hook for live feeds is `src/lib/feeds/adapter.ts`.

## Data shape

Each deal already has:

- `source` — `"manual"` now; later `"amazon-paapi"`, `"rakuten"`, `"cj"`, `"impact"`, `"walmart-affiliate"`, `"awin"`, or `"rss"`
- `externalId` — the upstream product / offer ID, used as the merge key with `source`
- `destinationUrl` — merchant URL; affiliate tags are applied at click time by `src/lib/affiliates.ts`
- `isSample` — keep this `true` until a row is a real, verified offer
- `status` — `"active"` or `"expired"`

## Suggested merge rule

1. Fetch the feed and map it into the `Deal` type (see `src/lib/types.ts`).
2. Call `mergeFeedDeals(incoming)`.
3. Manual deals always win when the same `source + externalId` (or `id`) already exists as `source: "manual"`.
4. If a previously synced deal disappears from the feed, set `status: "expired"` instead of deleting it.

## Where to run a sync

Add a route such as `src/app/api/feeds/sync/route.ts`, protected with a secret header, and call it from a cron job (Vercel Cron, GitHub Actions, or a local scheduler).

Do not commit API keys. Use environment variables, for example:

- `AMAZON_PAAPI_ACCESS_KEY`
- `AMAZON_PAAPI_SECRET_KEY`
- `AMAZON_PARTNER_TAG`
- `RAKUTEN_TOKEN`
- `CJ_TOKEN`
- `IMPACT_ACCOUNT_SID` / `IMPACT_AUTH_TOKEN`

## Affiliate click IDs are separate

Feeds fill the catalog. Affiliate IDs still belong in `data/affiliates.json` (or later, a secrets store) so outbound buttons stay consistent regardless of how a deal was imported.
