import Link from "next/link";
import SectionTabs from "@/components/SectionTabs";
import { eia, groupObservations, observations, studies, GAS_SOURCES, RETAIL_SOURCES, type SourceRow, type Observation } from "@/lib/pd";
import { fmtDate, hostOf } from "@/lib/format";
export const metadata = { title: "Price discrimination", description: "Same item, different price: Walmart prices by ZIP code and gas prices from the same brand at nearby stations, from sourced studies, official data and moderated reader reports." };

const money = (n: number, unit: string) => `$${n.toFixed(unit === "gal" ? 3 : 2)}${unit === "gal" ? "/gal" : unit === "each" ? "" : "/" + unit}`;

function Sources({ rows, caption }: { rows: SourceRow[]; caption: string }) {
  return (
    <div className="yt-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="yt src-table">
        <caption className="sr-only">{caption}</caption>
        <thead><tr><th scope="col">Source</th><th scope="col">What it offers</th><th scope="col">Status</th><th scope="col">Notes</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row"><a href={r.url} {...(r.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{r.name}</a></th>
              <td style={{ whiteSpace: "normal" }}>{r.what}</td>
              <td><span className={`verdict v-${r.verdict}`}>{r.label}</span></td>
              <td style={{ whiteSpace: "normal" }} className="small">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ObsTable({ list, kind }: { list: Observation[]; kind: "retail" | "gas" }) {
  const groups = groupObservations(list, kind);
  if (!groups.length)
    return (
      <div className="card honest">
        <p style={{ marginTop: 0 }}><b>No reader-verified {kind === "retail" ? "store prices" : "station prices"} yet.</b></p>
        <p style={{ marginBottom: 0 }}>We haven&apos;t published any {kind === "retail" ? "item-by-store" : "station-by-station"} comparisons because we don&apos;t have checked data yet, and we won&apos;t make numbers up.{" "}
          <Link href={`/price-discrimination/submit?kind=${kind}`}>Submit a price you saw</Link>. Once two or more locations are checked for the same {kind === "retail" ? "item" : "brand"}, the comparison shows up here.</p>
      </div>
    );
  return (
    <div className="stack">
      {groups.map((g) => (
        <div key={g.title + g.sub} className="card cmp-group">
          <h4 style={{ marginTop: 0 }}>{g.title} <span className="muted small">· {g.sub}</span>
            {g.spreadPct !== null && <span className="pct-up small"> · {g.spreadPct}% spread ({money(g.min, g.rows[0].unit)} to {money(g.max, g.rows[0].unit)})</span>}</h4>
          <div className="yt-wrap"><table className="yt">
            <thead><tr><th scope="col">{kind === "retail" ? "Store / location" : "Station"}</th><th scope="col">ZIP</th><th scope="col">Price</th><th scope="col">Date seen</th><th scope="col">Evidence</th></tr></thead>
            <tbody>{g.rows.map((o) => (
              <tr key={o.id}>
                <th scope="row">{o.location || o.store}</th><td>{o.zip}</td><td className="new">{money(o.price, o.unit)}</td>
                <td>{fmtDate(o.observed_date)}</td>
                <td>{o.evidence_url ? <a href={o.evidence_url} target="_blank" rel="noopener noreferrer">{hostOf(o.evidence_url)}</a> : <span className="muted small">reader report</span>}</td>
              </tr>))}
            </tbody>
          </table></div>
          {kind === "gas" && <p className="hint">Stations sorted by ZIP code as a rough proxy for proximity. Adjacent ZIPs aren&apos;t always neighbors.</p>}
        </div>
      ))}
    </div>
  );
}

export default function PriceDiscrimination() {
  const st = studies();
  const e = eia();
  const retailObs = observations("retail");
  const gasObs = observations("gas");
  const rows = [...e.rows];
  const states = rows.filter((r) => !/PADD|less California/.test(r.area));
  const hi = states.reduce((a, b) => (b.latest > a.latest ? b : a)), lo = states.reduce((a, b) => (b.latest < a.latest ? b : a));
  return (
    <>
      <SectionTabs current="price-discrimination" />
      <section className="hero hero-slim">
        <div className="wrap">
          <p className="eyebrow">Category · Price discrimination</p>
          <h1>Same item. Different price. Depends where you are.</h1>
          <p className="lead">Some retailers and fuel suppliers charge different prices for the same thing by location. Here&apos;s what credible research has found, what official data shows, and what readers have checked, each with a date and a source.</p>
          <div className="hero-actions">
            <Link href="/price-discrimination/submit" className="btn">Submit a price you saw</Link>
            <a href="#sources" className="btn ghost">Where the data comes from</a>
          </div>
        </div>
      </section>
      <div className="wrap" style={{ padding: "28px 20px 56px" }}>
        <div className="card honest" role="note">
          <p style={{ margin: 0 }}><b>Honest status:</b> per-store and per-station price data is thin. There&apos;s no free, permitted feed of Walmart prices by store or gas prices by station in the U.S. What you see below is (1) findings from published studies, (2) official EIA area averages, and (3) reader-submitted prices that passed moderation ({retailObs.length + gasObs.length} so far). Nothing here is estimated or invented.</p>
        </div>

        <h2 id="walmart">Walmart: same item, different ZIP code</h2>
        <h3 id="studies" style={{ fontSize: "1.1rem" }}>What studies found</h3>
        <div className="card">
          {st.filter((s) => s.topic === "retail").map((s) => (
            <article key={s.id} className="study">
              <h4><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></h4>
              <p className="muted small" style={{ margin: "0 0 6px" }}>{s.authors} · {s.publisher} · {fmtDate(s.date)}</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>{s.findings.map((f) => <li key={f}>{f}</li>)}</ul>
              {s.examples && (
                <div className="yt-wrap" style={{ marginTop: 8 }}><table className="yt">
                  <caption className="sr-only">Example prices reported by the study</caption>
                  <thead><tr><th scope="col">Item</th><th scope="col">Retailer</th><th scope="col">Location</th><th scope="col">Price</th><th scope="col">When</th></tr></thead>
                  <tbody>{s.examples.map((x) => <tr key={x.location}><th scope="row">{x.item}</th><td>{x.retailer}</td><td>{x.location}</td><td className="new">{x.price}</td><td className="small">{x.when}</td></tr>)}</tbody>
                </table></div>
              )}
            </article>
          ))}
          <p className="hint">Takeaway: the evidence is mixed. Online grocery prices (Walmart Grocery) varied a lot by delivery ZIP, while physical chains have historically priced fairly uniformly, with most differences in food and drink.</p>
        </div>
        <h3 style={{ fontSize: "1.1rem" }}>Reader-checked prices: item → location → price → date</h3>
        <ObsTable list={retailObs} kind="retail" />

        <h2 id="gas">Gas: same brand, nearby stations</h2>
        <h3 style={{ fontSize: "1.1rem" }}>Why it happens</h3>
        <div className="card">
          {st.filter((s) => s.topic === "gas").map((s) => (
            <article key={s.id} className="study">
              <h4><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></h4>
              <p className="muted small" style={{ margin: "0 0 6px" }}>{s.authors} · {fmtDate(s.date)}</p>
              <ul style={{ margin: 0, paddingLeft: 18 }}>{s.findings.map((f) => <li key={f}>{f}</li>)}</ul>
            </article>
          ))}
        </div>
        <h3 style={{ fontSize: "1.1rem" }}>Reader-checked stations: brand → stations by ZIP → price → date</h3>
        <ObsTable list={gasObs} kind="gas" />

        <h3 style={{ fontSize: "1.1rem" }}>Official context: regular gasoline by area (EIA)</h3>
        <div className="card">
          <p style={{ marginTop: 0 }}>Week of <b>{fmtDate(e.week)}</b>: among the states and metros EIA reports, regular gas ranged from <b>${lo.latest.toFixed(3)}</b> ({lo.area}) to <b>${hi.latest.toFixed(3)}</b> ({hi.area}). These are area averages across all brands, not same-brand comparisons.</p>
          <div className="yt-wrap" role="region" aria-label="EIA weekly regular gasoline prices" tabIndex={0}>
            <table className="yt">
              <thead><tr><th scope="col">Area</th><th scope="col">{fmtDate(e.prevWeek)}</th><th scope="col">{fmtDate(e.week)}</th><th scope="col">Change</th></tr></thead>
              <tbody>{rows.map((r) => {
                const d = Math.round((r.latest - r.prev) * 1000) / 1000;
                return <tr key={r.area}><th scope="row">{r.area}</th><td>${r.prev.toFixed(3)}</td><td className="new">${r.latest.toFixed(3)}</td><td className={d > 0 ? "pct-up" : "pct-down"}>{d > 0 ? "+" : ""}{d.toFixed(3)}</td></tr>;
              })}</tbody>
            </table>
          </div>
          <p className="hint">Source: <a href={e.url} target="_blank" rel="noopener noreferrer">{e.source}</a>, released {fmtDate(e.released)}, retrieved {fmtDate(e.fetched)}. {e.unit}.</p>
        </div>

        <h2 id="sources">Where per-location price data can (and can&apos;t) come from</h2>
        <h3 style={{ fontSize: "1.1rem" }}>Walmart and retail prices by ZIP</h3>
        <div className="card"><Sources rows={RETAIL_SOURCES} caption="Retail price data sources" /></div>
        <h3 style={{ fontSize: "1.1rem" }}>Gas prices by station</h3>
        <div className="card"><Sources rows={GAS_SOURCES} caption="Gas price data sources" /></div>
      </div>
    </>
  );
}
