import appsJson from "@/data/apps.json";
import changesJson from "@/data/changes.json";
import type { App, Change, PriceRow } from "./types";

type SeedApp = { slug: string; name: string; category: string; website?: string | null; section?: string };
type SeedChange = {
  id: string; app: string; date: string; effective?: string; type: Change["type"]; title: string;
  prices?: PriceRow[]; detail?: string; region?: string; sourceUrl: string; sourceName?: string;
};

const APPS: App[] = (appsJson as SeedApp[]).map((a) => ({
  slug: a.slug,
  name: a.name,
  category: a.category,
  website: a.website ?? null,
  section: a.section || "subscriptions",
}));

const APP_BY_SLUG = new Map(APPS.map((a) => [a.slug, a]));

const CHANGES: Change[] = (changesJson as SeedChange[]).map((c) => {
  const app = APP_BY_SLUG.get(c.app);
  if (!c.sourceUrl) throw new Error(`Seed change ${c.id} has no sourceUrl`);
  if (!app) throw new Error(`Seed change ${c.id} references unknown app ${c.app}`);
  return {
    id: c.id,
    app_slug: c.app,
    app_name: app.name,
    category: app.category,
    section: app.section,
    date: c.date,
    effective: c.effective ?? null,
    type: c.type,
    title: c.title,
    prices: c.prices || [],
    detail: c.detail ?? null,
    region: c.region ?? null,
    source_url: c.sourceUrl,
    source_name: c.sourceName ?? null,
    origin: "seed",
    created_at: c.date,
  };
});

export function listApps(section?: string): (App & { change_count: number; last_change: string | null })[] {
  return APPS.filter((a) => !section || a.section === section)
    .map((a) => {
      const rows = CHANGES.filter((c) => c.app_slug === a.slug);
      const last = rows.reduce<string | null>((m, c) => (!m || c.date > m ? c.date : m), null);
      return { ...a, change_count: rows.length, last_change: last };
    })
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

export function listCategories(section?: string): string[] {
  return [...new Set(APPS.filter((a) => !section || a.section === section).map((a) => a.category))].sort();
}

export function getApp(slug: string): App | undefined {
  return APP_BY_SLUG.get(slug);
}

export function listChanges(f: { q?: string; app?: string; category?: string; type?: string; section?: string; limit?: number } = {}): Change[] {
  let rows = CHANGES;
  if (f.section) rows = rows.filter((c) => c.section === f.section);
  if (f.app) rows = rows.filter((c) => c.app_slug === f.app);
  if (f.category) rows = rows.filter((c) => c.category === f.category);
  if (f.type) rows = rows.filter((c) => c.type === f.type);
  if (f.q) {
    const q = f.q.toLowerCase();
    rows = rows.filter((c) =>
      c.app_name.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      (c.detail || "").toLowerCase().includes(q) ||
      JSON.stringify(c.prices).toLowerCase().includes(q),
    );
  }
  const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  return f.limit ? sorted.slice(0, Number(f.limit)) : sorted;
}

export function getChange(id: string): Change | undefined {
  return CHANGES.find((c) => c.id === id);
}

/** Latest recorded price per plan, derived from the change history (oldest -> newest). */
export function latestPrices(changes: Change[]): (PriceRow & { date: string; source_url: string })[] {
  const map = new Map<string, PriceRow & { date: string; source_url: string }>();
  for (const c of [...changes].sort((a, b) => a.date.localeCompare(b.date))) {
    for (const p of c.prices) if (p.new && p.current !== false) map.set(p.plan, { ...p, date: c.effective || c.date, source_url: c.source_url });
  }
  return [...map.values()];
}

export function stats(section?: string) {
  const rows = section ? CHANGES.filter((c) => c.section === section) : CHANGES;
  return {
    changes: rows.length,
    apps: new Set(rows.map((c) => c.app_slug)).size,
    hikes: rows.filter((c) => c.type === "price_hike").length,
    paywalls: rows.filter((c) => c.type !== "price_hike").length,
  };
}

/** Percent change if both prices are a simple "$x" amount with the same unit. */
export function pctChange(p: PriceRow): number | null {
  if (!p.old || !p.new) return null;
  const re = /^\$(\d+(?:\.\d+)?)(\/(mo|yr))?/;
  const a = p.old.match(re), b = p.new.match(re);
  if (!a || !b || (a[3] || "") !== (b[3] || "")) return null;
  const o = parseFloat(a[1]), n = parseFloat(b[1]);
  if (!o || o === n) return o === n ? 0 : null;
  return Math.round(((n - o) / o) * 100);
}
