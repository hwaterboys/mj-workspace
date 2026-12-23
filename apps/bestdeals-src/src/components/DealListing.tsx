"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Deal, DealFilters as Filters, DiscountAudience, SortKey } from "@/lib/types";
import { filterDeals, rollForwardSampleExpiry, uniqueStoresIn } from "@/lib/deals";
import { DealCard } from "./DealCard";
import { DealFilters, DealFiltersSkeleton } from "./DealFilters";

function filtersFromParams(params: URLSearchParams, hideCategory: boolean): Filters {
  return {
    q: params.get("q") ?? "",
    category: hideCategory ? "" : ((params.get("category") ?? "") as Filters["category"]),
    store: params.get("store") ?? "",
    audience: (params.get("audience") ?? "") as DiscountAudience | "",
    sort: ((params.get("sort") as SortKey) || "percent") as SortKey,
  };
}

function DealListingInner({
  deals,
  hideCategory = false,
  heading,
  headingLevel = "h2",
}: {
  deals: Deal[];
  hideCategory?: boolean;
  heading?: string;
  headingLevel?: "h1" | "h2";
}) {
  const params = useSearchParams();
  const [liveDeals, setLiveDeals] = useState(deals);

  useEffect(() => {
    setLiveDeals(deals.map((deal) => rollForwardSampleExpiry(deal)));
  }, [deals]);

  const filters = filtersFromParams(params, hideCategory);
  const filtered = useMemo(() => filterDeals(liveDeals, filters), [liveDeals, filters]);
  const stores = uniqueStoresIn(liveDeals);
  const HeadingTag = headingLevel;

  return (
    <div>
      {heading ? (
        <HeadingTag className="font-display text-3xl mb-3">{heading}</HeadingTag>
      ) : null}
      <DealFilters
        hideCategory={hideCategory}
        stores={stores}
        resultCount={filtered.length}
      />
      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-card p-10 text-center text-ink-soft">
          No sample deals match those filters. Try clearing search or choosing
          another store.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((deal) => (
            <DealCard key={deal.id} deal={deal} titleAs={headingLevel === "h1" ? "h2" : "h3"} />
          ))}
        </div>
      )}
    </div>
  );
}

export function DealListing(props: {
  deals: Deal[];
  hideCategory?: boolean;
  heading?: string;
  headingLevel?: "h1" | "h2";
}) {
  return (
    <Suspense
      fallback={
        <div>
          {props.heading ? (
            <h2 className="font-display text-3xl mb-3">{props.heading}</h2>
          ) : null}
          <DealFiltersSkeleton
            hideCategory={props.hideCategory}
            resultCount={props.deals.length}
          />
        </div>
      }
    >
      <DealListingInner {...props} />
    </Suspense>
  );
}

export function filtersFromSearch(
  params: Record<string, string | string[] | undefined>,
): Filters {
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] ?? "" : v ?? "";
  return {
    q: one(params.q),
    category: one(params.category) as Filters["category"],
    store: one(params.store),
    audience: one(params.audience) as DiscountAudience | "",
    sort: (one(params.sort) as SortKey) || "percent",
  };
}
