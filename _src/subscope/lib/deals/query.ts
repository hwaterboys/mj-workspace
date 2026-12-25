import type { CategoryId, DealFilters, DiscountAudience, SortKey } from "./types";
import { categoryMap } from "./taxonomy";

export const SORT_LABELS: Record<SortKey, string> = { percent: "Biggest % off", price: "Lowest price", ending: "Ending soon", newest: "Newest" };

export function filtersFromSearch(sp: Record<string, string | string[] | undefined>): DealFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
  const cat = one(sp.category);
  const aud = one(sp.audience);
  const sort = one(sp.sort);
  return {
    q: one(sp.q).slice(0, 80),
    category: (cat in categoryMap ? cat : "") as CategoryId | "",
    store: /^[a-z0-9-]{1,40}$/.test(one(sp.store)) ? one(sp.store) : "",
    audience: (["senior", "military", "student"].includes(aud) ? aud : "") as DiscountAudience | "",
    sort: (sort in SORT_LABELS ? sort : "percent") as SortKey,
  };
}
