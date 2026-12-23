"use client";
import Link from "next/link";
import { audienceLabels, categories } from "@/lib/deals/taxonomy";
import type { DealFilters } from "@/lib/deals/types";
import { SORT_LABELS } from "@/lib/deals/query";
import { withBase } from "@/lib/paths";

export default function DealToolbar({ action, filters, stores, count, showCategory, onAudience }: {
  action: string; filters: DealFilters; stores: { id: string; name: string }[]; count: number; showCategory: boolean;
  onAudience?: (aud: string) => void;
}) {
  const href = (aud: string) => {
    const p = new URLSearchParams();
    if (filters.q) p.set("q", filters.q);
    if (filters.category && showCategory) p.set("category", filters.category);
    if (filters.store) p.set("store", filters.store);
    if (filters.sort && filters.sort !== "percent") p.set("sort", filters.sort);
    if (aud) p.set("audience", aud);
    const qs = p.toString();
    return `${action}${qs ? `?${qs}` : ""}#deals`;
  };
  const cur = filters.audience || "";
  return (
    <div className="card deal-toolbar" id="deals">
      <div className="aud-row" role="group" aria-label="Who is it for?">
        <span className="aud-label">Who is it for?</span>
        {[["", "Everyone"], ...Object.entries(audienceLabels)].map(([v, l]) => (
          <Link key={v || "all"} href={href(v)} className={`aud-chip ${cur === v ? "on" : ""}`} aria-current={cur === v ? "true" : undefined} onClick={() => onAudience?.(v)}>{l}</Link>
        ))}
      </div>
      <form method="get" action={withBase(action) + "#deals"} className="deal-form">
        <div className="df-q">
          <label htmlFor="dq">Search deals</label>
          <input id="dq" name="q" type="search" defaultValue={filters.q || ""} placeholder="Laptop, cruise, groceries…" maxLength={80} />
        </div>
        {showCategory && (
          <div>
            <label htmlFor="dc">Category</label>
            <select id="dc" name="category" defaultValue={filters.category || ""}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="ds">Store</label>
          <select id="ds" name="store" defaultValue={filters.store || ""}>
            <option value="">All stores</option>
            {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="da">Audience</label>
          <select id="da" name="audience" defaultValue={filters.audience || ""}>
            <option value="">Everyone</option>
            {Object.entries(audienceLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="do">Sort by</label>
          <select id="do" name="sort" defaultValue={filters.sort || "percent"}>
            <option value="percent">Biggest % off</option>
            {Object.entries(SORT_LABELS).filter(([v]) => v !== "percent").map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="df-go">
          <button className="btn" type="submit">Apply</button>
          <Link className="btn secondary" href={action}>Clear</Link>
        </div>
      </form>
      <p className="small muted" style={{ margin: "10px 0 0" }} role="status">{count} sample {count === 1 ? "deal" : "deals"}</p>
    </div>
  );
}
