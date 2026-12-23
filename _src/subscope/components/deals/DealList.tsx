"use client";
import { useEffect, useMemo, useState } from "react";
import type { Deal, DealFilters } from "@/lib/deals/types";
import { filterDeals } from "@/lib/deals/deals";
import { filtersFromSearch } from "@/lib/deals/query";
import { storeMap } from "@/lib/deals/taxonomy";
import DealToolbar from "./DealToolbar";
import { DealCard } from "./DealParts";

export default function DealList({ deals, action, showCategory, heading, lockedCategory }: {
  deals: Deal[]; action: string; showCategory: boolean; heading?: string; lockedCategory?: string;
}) {
  const [filters, setFilters] = useState<DealFilters>({ q: "", category: (lockedCategory || "") as DealFilters["category"], store: "", audience: "", sort: "percent" });
  const [formKey, setFormKey] = useState("init");

  useEffect(() => {
    const sp = Object.fromEntries(new URLSearchParams(window.location.search).entries());
    const next = filtersFromSearch(sp);
    if (lockedCategory) next.category = lockedCategory as DealFilters["category"];
    setFilters(next);
    setFormKey(window.location.search || "none");
  }, [lockedCategory]);

  const scoped = showCategory ? filters : { ...filters, category: "" as const };
  const result = useMemo(() => filterDeals(deals, scoped), [deals, scoped]);
  const stores = [...new Set(deals.map((d) => d.storeId))].map((id) => ({ id, name: storeMap[id]?.name ?? id })).sort((a, b) => a.name.localeCompare(b.name));
  const filtering = Boolean(filters.q || (showCategory && filters.category) || filters.store || filters.audience || filters.sort !== "percent");
  return (
    <section aria-labelledby="deal-list-h">
      <h2 id="deal-list-h" style={{ marginTop: 0 }}>{filtering ? "Results" : (heading || "All sample deals")}</h2>
      <div key={formKey}>
        <DealToolbar
          action={action}
          filters={scoped}
          stores={stores}
          count={result.length}
          showCategory={showCategory}
          onAudience={(aud) => setFilters((f) => ({ ...f, audience: aud as DealFilters["audience"] }))}
        />
      </div>
      {result.length === 0 ? (
        <p className="card" style={{ marginTop: 16 }}>No sample deals match those filters. Try clearing the search or choosing another store or audience.</p>
      ) : (
        <div className="deal-grid">{result.map((d) => <DealCard key={d.id} deal={d} />)}</div>
      )}
    </section>
  );
}
