"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SummaryLine, SummaryStats, YearTable } from "@/components/AppSummary";
import YearEvents from "@/components/YearEvents";
import FollowForm from "@/components/FollowForm";
import { summarize } from "@/lib/summary";
import { listApps, listCategories, listChanges, stats } from "@/lib/data";
import { CHANGE_TYPES } from "@/lib/types";
import { entityPath, type Section } from "@/lib/sections";
import { withBase } from "@/lib/paths";

const SORTS = [
  { value: "recent", label: "Most recent change" },
  { value: "hikes", label: "Most price hikes" },
  { value: "increase", label: "Biggest total increase" },
  { value: "name", label: "Name (A–Z)" },
];
export type SP = Record<string, string | string[] | undefined>;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default function HistorySection({ section, hero }: { section: Section; hero: React.ReactNode }) {
  const base = `/${section.slug}`;
  const [q, setQ] = useState("");
  const [app, setApp] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("recent");
  const [formKey, setFormKey] = useState("init");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ((p.get("q") || "").trim());
    setApp(p.get("app") || "");
    setCategory(p.get("category") || "");
    setType(p.get("type") || "");
    const so = p.get("sort") || "";
    setSort(SORTS.some((x) => x.value === so) ? so : "recent");
    setFormKey(window.location.search || "none");
  }, []);

  const f = { q, app, category, type, section: section.slug };
  const filtered = Boolean(f.q || f.app || f.category || f.type);
  const changes = useMemo(() => listChanges(f), [q, app, category, type, section.slug]);
  const groups = useMemo(() => {
    const next = [...new Set(changes.map((c) => c.app_slug))].map((slug) => {
      const all = listChanges({ app: slug });
      return { slug, name: all[0].app_name, category: all[0].category, matching: changes.filter((c) => c.app_slug === slug), all, s: summarize(all) };
    });
    const cmp: Record<string, (a: (typeof next)[0], b: (typeof next)[0]) => number> = {
      recent: (a, b) => b.s.lastDate.localeCompare(a.s.lastDate),
      hikes: (a, b) => b.s.hikes - a.s.hikes || b.s.lastDate.localeCompare(a.s.lastDate),
      increase: (a, b) => b.s.maxIncrease - a.s.maxIncrease,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    next.sort(cmp[sort] || cmp.recent);
    return next;
  }, [changes, sort]);

  const apps = listApps(section.slug);
  const cats = listCategories(section.slug);
  const s = stats(section.slug);
  const types = section.slug === "subscriptions" ? CHANGE_TYPES : CHANGE_TYPES.filter((t) => t.value === "price_hike" || changes.some((c) => c.type === t.value) || listChanges({ section: section.slug }).some((c) => c.type === t.value));

  return (
    <>
      {hero}
      <div className="wrap">
        <div className="counters" role="list" aria-label={`${section.name} totals`}>
          <div className="counter" role="listitem"><b>{s.changes}</b><span>sourced changes</span></div>
          <div className="counter" role="listitem"><b>{s.apps}</b><span>{section.entityPlural}</span></div>
          <div className="counter" role="listitem"><b>{s.hikes}</b><span>price hikes</span></div>
          <div className="counter" role="listitem"><b>{s.paywalls}</b><span>new paywalls &amp; moved features</span></div>
        </div>
        <div className="layout">
          <section id="feed" aria-labelledby="feed-h">
            <h2 id="feed-h">Changes by {section.entityNoun}</h2>
            <form key={formKey} method="get" action={`${withBase(base)}#feed`} className="filters" role="search" aria-label="Filter changes">
              <div className="q">
                <label htmlFor="q">Search</label>
                <input id="q" name="q" type="search" defaultValue={q} placeholder={section.slug === "memberships" ? "Membership, plan…" : "App, plan, or feature…"} />
              </div>
              <div>
                <label htmlFor="f-app">{cap(section.entityNoun)}</label>
                <select id="f-app" name="app" defaultValue={app}>
                  <option value="">All</option>
                  {apps.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-cat">Type of service</label>
                <select id="f-cat" name="category" defaultValue={category}>
                  <option value="">All</option>
                  {cats.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-type">Change type</label>
                <select id="f-type" name="type" defaultValue={type}>
                  <option value="">All types</option>
                  {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-sort">Sort by</label>
                <select id="f-sort" name="sort" defaultValue={sort}>
                  {SORTS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                </select>
              </div>
              <div className="filter-actions">
                <button type="submit" className="btn">Filter</button>
                {filtered && <a href={`${withBase(base)}#feed`} className="btn secondary">Reset</a>}
              </div>
            </form>
            <div className="result-meta">
              <p className="muted small" aria-live="polite" style={{ margin: 0 }}>
                {groups.length} {groups.length === 1 ? section.entityNoun : section.entityPlural} · {changes.length} {changes.length === 1 ? "change" : "changes"}{filtered ? " match your filters" : ""}
              </p>
              <a href={withBase(`${base}/feed.xml`)} className="small">{section.name} feed (Atom/RSS)</a>
            </div>
            {groups.length ? (
              <div className="feed">
                {groups.map((g) => (
                  <article key={g.slug} className="card app-group" aria-labelledby={`ag-${g.slug}`}>
                    <header className="ag-head">
                      <h3 id={`ag-${g.slug}`}><Link href={entityPath(section.slug, g.slug)} className="app-link">{g.name}</Link></h3>
                      <span className="chip">{g.category}</span>
                    </header>
                    <SummaryStats s={g.s} />
                    <SummaryLine s={g.s} name={g.name} />
                    <YearTable s={g.s} caption={`${g.name} prices by year`} />
                    <YearEvents changes={g.matching} basePath={entityPath(section.slug, g.slug)} />
                    {filtered && g.matching.length < g.all.length && (
                      <p className="filter-note">Showing {g.matching.length} of {g.all.length} changes that match your filters. <Link href={entityPath(section.slug, g.slug)}>Full history</Link></p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="card empty">
                <p><b>No changes match.</b></p>
                <p className="muted">Try a broader search, or <Link href="/report">report a change</Link> we&apos;re missing.</p>
              </div>
            )}
          </section>
          <aside aria-label="Alerts and reporting">
            <div className="card stack">
              <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Know before the bill does</h2>
              <p className="muted small" style={{ margin: 0 }}>Follow all {section.name.toLowerCase()}, one {section.entityNoun}, or everything. Unsubscribe in one click.</p>
              <FollowForm apps={listApps()} defaultApp={`section:${section.slug}`} compact />
              <hr style={{ border: 0, borderTop: "1px solid var(--line)" }} />
              <p className="small" style={{ margin: 0 }}>Spotted a hike? <Link href={`/report?section=${section.slug}`}>Report it</Link>. We verify before publishing.</p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
