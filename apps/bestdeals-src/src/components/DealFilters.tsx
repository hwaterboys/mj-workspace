"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { DiscountAudience, SortKey } from "@/lib/types";
import { categories, storeMap } from "@/lib/taxonomy";

const sorts: { id: SortKey; label: string }[] = [
  { id: "percent", label: "Biggest % off" },
  { id: "price", label: "Lowest price" },
  { id: "ending", label: "Ending soon" },
  { id: "newest", label: "Newest" },
];

const audiences: { id: DiscountAudience | ""; label: string }[] = [
  { id: "", label: "All shoppers" },
  { id: "senior", label: "Senior" },
  { id: "military", label: "Military" },
  { id: "student", label: "Student" },
];

export function DealFilters({
  hideCategory = false,
  stores,
  resultCount,
}: {
  hideCategory?: boolean;
  stores: string[];
  resultCount: number;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const q = params.get("q") ?? "";
  const category = hideCategory ? "" : (params.get("category") ?? "");
  const store = params.get("store") ?? "";
  const audience = params.get("audience") ?? "";
  const sort = (params.get("sort") as SortKey) || "percent";
  const [query, setQuery] = useState(q);

  useEffect(() => {
    setQuery(q);
  }, [q]);

  useEffect(() => {
    if (query === q) return;
    const id = window.setTimeout(() => update({ q: query }), 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  function update(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v) sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between mb-6">
      <p className="text-sm text-ink-soft">
        {resultCount} sample deal{resultCount === 1 ? "" : "s"}
        {q ? ` matching “${q}”` : ""}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <label className="text-xs text-ink-soft col-span-2 sm:col-span-1">
          Search
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter deals"
            className="mt-1 w-full rounded-full border border-line bg-card px-3 py-2 text-sm text-ink"
          />
        </label>
        {!hideCategory && (
          <label className="text-xs text-ink-soft">
            Category
            <select
              value={category}
              onChange={(e) => update({ category: e.target.value })}
              className="mt-1 w-full rounded-full border border-line bg-card px-3 py-2 text-sm text-ink"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-xs text-ink-soft">
          Store
          <select
            value={store}
            onChange={(e) => update({ store: e.target.value })}
            className="mt-1 w-full rounded-full border border-line bg-card px-3 py-2 text-sm text-ink"
          >
            <option value="">All stores</option>
            {stores.map((id) => (
              <option key={id} value={id}>
                {storeMap[id]?.name ?? id}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-ink-soft">
          Discount
          <select
            value={audience}
            onChange={(e) => update({ audience: e.target.value })}
            className="mt-1 w-full rounded-full border border-line bg-card px-3 py-2 text-sm text-ink"
          >
            {audiences.map((a) => (
              <option key={a.id || "all"} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className={`text-xs text-ink-soft ${hideCategory ? "" : "col-span-2 sm:col-span-1"}`}>
          Sort
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
            className="mt-1 w-full rounded-full border border-line bg-card px-3 py-2 text-sm text-ink"
          >
            {sorts.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}


export function DealFiltersSkeleton({
  hideCategory = false,
  resultCount,
}: {
  hideCategory?: boolean;
  resultCount: number;
}) {
  const slot = "mt-1 h-[2.375rem] w-full rounded-full border border-line bg-card";
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between mb-6">
      <p className="text-sm text-ink-soft">
        {resultCount} sample deal{resultCount === 1 ? "" : "s"}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="text-xs text-ink-soft col-span-2 sm:col-span-1">
          Search
          <div className={slot} />
        </div>
        {!hideCategory && (
          <div className="text-xs text-ink-soft">
            Category
            <div className={slot} />
          </div>
        )}
        <div className="text-xs text-ink-soft">
          Store
          <div className={slot} />
        </div>
        <div className="text-xs text-ink-soft">
          Discount
          <div className={slot} />
        </div>
        <div className={`text-xs text-ink-soft ${hideCategory ? "" : "col-span-2 sm:col-span-1"}`}>
          Sort
          <div className={slot} />
        </div>
      </div>
    </div>
  );
}
