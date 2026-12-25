import Link from "next/link";
import { notFound } from "next/navigation";
import { getSection } from "@/lib/sections";
import ChangeCard from "@/components/ChangeCard";
import FollowForm from "@/components/FollowForm";
import FiveYearHistory from "@/components/FiveYearHistory";
import { getApp, latestPrices, listApps, listChanges } from "@/lib/data";
import { fmtDate, hostOf } from "@/lib/format";
import { fiveYearFor, fiveYearHikes, planYearPoints, WINDOW_YEARS } from "@/lib/rank";
import { fmtPct, summarize } from "@/lib/summary";
import { withBase } from "@/lib/paths";

export function entityMetadata(slug: string) {
  const app = getApp(slug);
  return app
    ? { title: `${app.name} price history`, description: `Five-year price history for ${app.name}, plus every sourced hike and paywall change.`,
        alternates: { canonical: `/${app.section}/${app.slug}`, types: { "application/atom+xml": [{ url: `/${app.section}/${app.slug}/feed.xml`, title: `${app.name} changes` }] } } }
    : {};
}

export default function EntityPage({ slug, section }: { slug: string; section: string }) {
  const app = getApp(slug);
  if (!app) notFound();
  if (app.section !== section) notFound();
  const sec = getSection(app.section)!;
  const feed = withBase(`/${app.section}/${slug}/feed.xml`);
  const changes = listChanges({ app: slug });
  const current = latestPrices(changes);
  const allTime = summarize(changes);
  const row = fiveYearFor(app, changes);
  const win = fiveYearHikes(changes);
  const plans = row
    ? [...new Set(changes.flatMap((c) => c.prices.map((p) => p.plan)))].map((plan) => ({ plan, cells: planYearPoints(changes, plan) }))
    : [];
  const visiblePlans = plans.filter((p) => p.cells.some((c) => c.kind !== "none"));
  visiblePlans.sort((a, b) => (a.plan === row?.plan ? -1 : 0) - (b.plan === row?.plan ? -1 : 0));

  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs"><Link href="/">Last 5 years</Link> / <Link href={`/${sec.slug}`}>{sec.name}</Link> / {app.category}</p>
        <h1>{app.name}</h1>
        <p className="lede">
          {row
            ? <>The {row.plan} plan went from {row.startPrice} {row.fullWindow ? "in Dec 2021" : `(${row.since})`} to {row.nowPrice} — <span className="pct-up">{fmtPct(row.pct)}</span>.</>
            : <>{changes.length} recorded {changes.length === 1 ? "change" : "changes"}, with no two comparable list prices on a single plan.</>}
          {changes[0] && <> Most recent change {fmtDate(changes[0].date)}.</>}
          {app.website && <>{" "}<a href={app.website} target="_blank" rel="noopener noreferrer">{hostOf(app.website)}</a>.</>}
          {" "}<a href={feed}>Feed</a>
        </p>
      </div></div>
      <div className="wrap layout">
        <div className="stack">
          {row && <FiveYearHistory row={row} points={planYearPoints(changes, row.plan)} allPlans={visiblePlans} />}

          <section aria-labelledby="sum-h" className="card">
            <h2 id="sum-h" style={{ marginTop: 0 }}>Summary</h2>
            <dl className="sum-stats sum-stats-4">
              <div><dt>5-year change{row && !row.fullWindow ? ` (${row.since})` : ""}</dt><dd>{row ? <span className="pct-up">{fmtPct(row.pct)}</span> : <span className="muted">n/a</span>}</dd></div>
              <div><dt>Hikes in 5 years</dt><dd>{win.hikes}</dd></div>
              <div>
                <dt>Time between hikes</dt>
                <dd>{win.avgMonthsBetweenHikes !== null ? <>~{win.avgMonthsBetweenHikes} mo <span className="muted small">avg</span></> : <span className="muted small">{win.hikes === 1 ? "1 hike in this period" : "no hikes"}</span>}</dd>
              </div>
              <div><dt>Paywall / premium moves</dt><dd>{win.paywallMoves}</dd></div>
            </dl>
            {row && (
              <p className="sum-line">
                Over the last five years we&apos;ve recorded {win.hikes} price {win.hikes === 1 ? "hike" : "hikes"}
                {win.paywallMoves ? ` and ${win.paywallMoves} paywall or premium ${win.paywallMoves === 1 ? "move" : "moves"}` : ""} for {app.name}.
                {win.avgMonthsBetweenHikes !== null && <> That&apos;s a hike every ~{win.avgMonthsBetweenHikes} months on average.</>}
                {allTime.headline && allTime.firstDate < "2021-12-01" && <> All-time, {allTime.headline.plan} has gone from {allTime.headline.from.replace(/ \(.*\)$/, "")} (before its {allTime.headline.fromYear} change) to {allTime.headline.to.replace(/ \(.*\)$/, "")}, {fmtPct(allTime.headline.pct)}.</>}
              </p>
            )}
          </section>

          <section aria-labelledby="cur-h" className="card">
            <h2 id="cur-h" style={{ marginTop: 0 }}>Current plan pricing</h2>
            {current.length ? (
              <table className="prices">
                <thead><tr><th scope="col">Plan</th><th scope="col">Latest recorded price</th><th scope="col">Since</th></tr></thead>
                <tbody>
                  {current.map((p) => (
                    <tr key={p.plan}>
                      <th scope="row">{p.plan}</th>
                      <td className="new">{p.new}</td>
                      <td><a href={p.source_url} target="_blank" rel="noopener noreferrer" className="small">{fmtDate(p.date)}</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="muted">No plan prices recorded yet.</p>}
            <p className="hint">Derived from the most recent sourced change for each plan. Prices can change after our last entry, so check the provider before you buy.</p>
          </section>

          <h2 id="tl-h">Change log</h2>
          <p className="muted" style={{ marginTop: "-0.4em" }}>Every recorded change, with its source. Newest first.</p>
          <ol className="timeline" aria-labelledby="tl-h" reversed>
            {changes.map((c) => <li key={c.id} className={`t-${c.type}`}><ChangeCard c={c} showApp={false} /></li>)}
          </ol>
        </div>
        <aside aria-label={`Follow ${app.name}`}>
          <div className="card stack">
            <h2 style={{ margin: 0, fontSize: "1.2rem" }}>Follow {app.name}</h2>
            <p className="muted" style={{ margin: 0, fontSize: "1rem" }}>Email alerts are not available on this static copy. Subscribe to the <a href={feed}>{app.name} feed</a> instead.</p>
            <FollowForm apps={listApps()} defaultApp={slug} compact />
            <p style={{ margin: 0 }}><Link href={`/report?section=${app.section}&app=${encodeURIComponent(app.name)}`}>Report a change</Link></p>
          </div>
        </aside>
      </div>
    </>
  );
}
