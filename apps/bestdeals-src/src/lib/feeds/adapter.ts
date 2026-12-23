/**
 * Feed adapter stub — hook for retailer / affiliate APIs later.
 *
 * Today every deal is stored in data/deals.json with source: "manual".
 * When you are ready to ingest a network feed, implement DealFeed for
 * that network and merge the results into the catalog before rebuilding
 * the static export.
 *
 * Suggested identifiers:
 *   - amazon-paapi     Amazon Product Advertising API
 *   - walmart-affiliate Walmart Affiliate API / Impact
 *   - rakuten          Rakuten Advertising product search
 *   - cj               CJ Affiliate product catalog
 *   - impact           Impact.com product data
 *   - awin             Awin feed
 *   - rss              Partner RSS / Atom deal feeds
 *
 * Merge rule of thumb: key by (source + externalId). Manual deals
 * always win if the same product is curated by hand. Synced deals
 * should set status to "expired" if they disappear from the feed
 * rather than being deleted.
 */

import type { Deal } from "../types";
import { getDealById, readDeals } from "../deals";

export interface DealFeed {
  id: string;
  fetchDeals(): Promise<Deal[]>;
}

export function mergeFeedDeals(incoming: Deal[]): Deal[] {
  const existing = readDeals();
  const byKey = new Map<string, Deal>();
  for (const deal of existing) {
    const key = deal.externalId ? `${deal.source}:${deal.externalId}` : deal.id;
    byKey.set(key, deal);
  }
  for (const deal of incoming) {
    const key = deal.externalId ? `${deal.source}:${deal.externalId}` : deal.id;
    const current = byKey.get(key);
    if (current && current.source === "manual") continue;
    byKey.set(key, deal);
  }
  return Array.from(byKey.values());
}

/** Placeholder so the module is importable while no feed is wired. */
export function peekManualDeal(id: string): Deal | undefined {
  return getDealById(id);
}
