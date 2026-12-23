import Link from "next/link";
import { listApps } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { HISTORY_SECTIONS, entityPath } from "@/lib/sections";
export const metadata = { title: "Everything we track" };

export default function AppsPage() {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>Everything we track</h1>
        <p className="muted">Each page has a full, sourced history of price changes, plus its own alert and feed.</p>
      </div></div>
      <div className="wrap" style={{ paddingBottom: 48 }}>
        {HISTORY_SECTIONS.map((s) => (
          <section key={s.slug} aria-labelledby={`h-${s.slug}`}>
            <h2 id={`h-${s.slug}`}><Link href={`/${s.slug}`}>{s.name}</Link></h2>
            <ul className="app-grid" style={{ listStyle: "none", padding: 0 }}>
              {listApps(s.slug).map((a) => (
                <li key={a.slug}>
                  <Link href={entityPath(s.slug, a.slug)} className="card app-tile">
                    <h3 style={{ margin: 0 }}>{a.name}</h3>
                    <p className="muted small" style={{ margin: 0 }}>{a.category}</p>
                    <p className="small" style={{ margin: "10px 0 0" }}>
                      <b>{a.change_count}</b> recorded {a.change_count === 1 ? "change" : "changes"}
                      {a.last_change && <> · latest {fmtDate(a.last_change)}</>}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p>Looking for price differences by ZIP code or gas station? See <Link href="/price-discrimination">Price discrimination</Link>.</p>
      </div>
    </>
  );
}
