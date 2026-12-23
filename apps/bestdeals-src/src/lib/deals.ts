import dealsJson from "../../data/deals.json";
import type { Deal, DealFilters, DiscountAudience, SortKey } from "./types";
import { percentOff } from "./taxonomy";

const catalog = dealsJson as Deal[];

export function rollForwardSampleExpiry(deal: Deal, now = new Date()): Deal {
  if (!deal.isSample || deal.status === "expired") return deal;
  const ends = new Date(deal.expiresAt);
  if (!Number.isNaN(ends.getTime()) && ends.getTime() > now.getTime()) return deal;
  const days = Math.max(1, deal.expiresInDays ?? 14);
  const next = new Date(now.getTime() + days * 86400000);
  return { ...deal, expiresAt: next.toISOString() };
}

export function readDeals(now = new Date()): Deal[] {
  return catalog.map((d) => rollForwardSampleExpiry(d, now));
}

export function isExpired(deal: Deal, now = new Date()): boolean {
  if (deal.status === "expired") return true;
  const ends = new Date(deal.expiresAt);
  return !Number.isNaN(ends.getTime()) && ends.getTime() <= now.getTime();
}

export function activeDeals(deals = readDeals(), now = new Date()): Deal[] {
  return deals.filter((d) => !isExpired(d, now));
}

export function getDealBySlug(slug: string, deals = readDeals()): Deal | undefined {
  return deals.find((d) => d.slug === slug);
}

export function getDealById(id: string, deals = readDeals()): Deal | undefined {
  return deals.find((d) => d.id === id);
}

export function featuredDeal(deals = activeDeals()): Deal | undefined {
  return deals.find((d) => d.featured) ?? deals[0];
}

export function topDealPerCategory(deals = activeDeals()): Record<string, Deal> {
  const best: Record<string, Deal> = {};
  for (const deal of deals) {
    const current = best[deal.categoryId];
    if (!current) {
      best[deal.categoryId] = deal;
      continue;
    }
    const a = percentOff(deal.originalPrice, deal.dealPrice) ?? -1;
    const b = percentOff(current.originalPrice, current.dealPrice) ?? -1;
    if (a > b) best[deal.categoryId] = deal;
  }
  return best;
}

export function filterDeals(deals: Deal[], filters: DealFilters): Deal[] {
  let result = deals;
  const q = filters.q?.trim().toLowerCase();
  if (q) {
    result = result.filter((d) => {
      const hay = [d.title, d.description, d.storeId, d.categoryId, ...(d.tags ?? [])]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }
  if (filters.category) {
    result = result.filter((d) => d.categoryId === filters.category);
  }
  if (filters.store) {
    result = result.filter((d) => d.storeId === filters.store);
  }
  if (filters.audience) {
    result = result.filter((d) => d.audiences?.includes(filters.audience as DiscountAudience));
  }
  return sortDeals(result, filters.sort ?? "percent");
}

export function sortDeals(deals: Deal[], sort: SortKey): Deal[] {
  const copy = [...deals];
  switch (sort) {
    case "price":
      copy.sort((a, b) => {
        const ap = a.dealPrice;
        const bp = b.dealPrice;
        if (ap == null && bp == null) return 0;
        if (ap == null) return 1;
        if (bp == null) return -1;
        return ap - bp;
      });
      break;
    case "ending":
      copy.sort(
        (a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime(),
      );
      break;
    case "newest":
      copy.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    case "percent":
    default:
      copy.sort((a, b) => {
        const ap = percentOff(a.originalPrice, a.dealPrice) ?? -1;
        const bp = percentOff(b.originalPrice, b.dealPrice) ?? -1;
        return bp - ap;
      });
  }
  return copy;
}

export function uniqueStoresIn(deals: Deal[]): string[] {
  return Array.from(new Set(deals.map((d) => d.storeId))).sort();
}
