import affiliatesJson from "@/data/affiliates.json";
import type { AffiliateConfig, Deal } from "./types";
import { storeMap } from "./taxonomy";

export function getAffiliateConfig(): AffiliateConfig {
  return affiliatesJson as AffiliateConfig;
}

/**
 * Build the outbound click URL for a deal.
 * Affiliate IDs are read from data/affiliates.json. Leave a store's `tag`
 * blank and the param is simply omitted — safe for local demos.
 *
 * This helper is safe to use in client components.
 */
export function outboundUrl(deal: Deal, config?: AffiliateConfig): string {
  const affiliatesCfg = config ?? getAffiliateConfig();
  let parsed: URL;
  try {
    parsed = new URL(deal.destinationUrl);
  } catch {
    return deal.destinationUrl;
  }

  const store = storeMap[deal.storeId];
  const key = store?.affiliateKey ?? deal.storeId;
  const storeCfg = affiliatesCfg.stores[key];

  if (storeCfg?.enabled) {
    if (storeCfg.tagParam && storeCfg.tag && storeCfg.tag.trim() !== "") {
      parsed.searchParams.set(storeCfg.tagParam, storeCfg.tag.trim());
    }
    if (storeCfg.extraParams) {
      for (const [k, v] of Object.entries(storeCfg.extraParams)) {
        if (v) parsed.searchParams.set(k, v);
      }
    }
  }

  if (affiliatesCfg.utm?.source) {
    if (!parsed.searchParams.has("utm_source")) {
      parsed.searchParams.set("utm_source", affiliatesCfg.utm.source);
    }
    if (!parsed.searchParams.has("utm_medium")) {
      parsed.searchParams.set(
        "utm_medium",
        affiliatesCfg.utm.medium || "affiliate",
      );
    }
    if (!parsed.searchParams.has("utm_campaign")) {
      parsed.searchParams.set("utm_campaign", deal.id);
    }
  }

  return parsed.toString();
}
