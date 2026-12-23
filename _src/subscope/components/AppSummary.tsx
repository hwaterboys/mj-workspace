import { fmtDate } from "@/lib/format";
import type { AppSummary as S } from "@/lib/summary";

const fmtPct = (n: number) => `${n > 0 ? "+" : ""}${Number.isInteger(n) ? n : n.toFixed(1)}%`;

export function SummaryStats({ s }: { s: S }) {
  return (
    <dl className="sum-stats">
      <div><dt>Price hikes</dt><dd>{s.hikes}</dd></div>
      <div><dt>Paywall / premium moves</dt><dd>{s.paywallMoves}</dd></div>
      <div>
        <dt>Time between hikes</dt>
        <dd>{s.avgMonthsBetweenHikes !== null ? <>~{s.avgMonthsBetweenHikes} mo <span className="muted small">avg</span></> : <span className="muted small">{s.hikes === 1 ? "1 hike on record" : "no hikes"}</span>}</dd>
      </div>
      <div>
        <dt>Since first record</dt>
        <dd>{s.headline ? <><span className="pct-up">{fmtPct(s.headline.pct)}</span> <span className="muted small">{s.headline.plan}</span></> : <span className="muted small">n/a</span>}</dd>
      </div>
      <div><dt>Last change</dt><dd><time dateTime={s.lastDate}>{fmtDate(s.lastDate)}</time></dd></div>
    </dl>
  );
}

export function SummaryLine({ s, name }: { s: S; name: string }) {
  const parts: string[] = [];
  parts.push(`${s.hikes} price ${s.hikes === 1 ? "hike" : "hikes"}`);
  if (s.paywallMoves) parts.push(`${s.paywallMoves} paywall/premium ${s.paywallMoves === 1 ? "move" : "moves"}`);
  if (s.avgMonthsBetweenHikes !== null) parts.push(`a hike every ~${s.avgMonthsBetweenHikes} months on average`);
  return (
    <p className="sum-line">
      Since {s.firstDate.slice(0, 4)} we&apos;ve recorded {parts.join(", ")} for {name}.
      {s.headline && <> {s.headline.plan} went from <b>{s.headline.from.replace(/ \(.*\)$/, "")}</b> (before its {s.headline.fromYear} change) to <b>{s.headline.to.replace(/ \(.*\)$/, "")}</b> ({s.headline.toYear}), <span className="pct-up">{fmtPct(s.headline.pct)}</span>.</>}
    </p>
  );
}

export function YearTable({ s, caption }: { s: S; caption: string }) {
  const priced = s.plans;
  if (!priced.length) return <p className="muted small">No plan prices on record. The changes for this app are paywall or feature moves (see below).</p>;
  const hasBaseline = priced.some((p) => p.baseline);
  return (
    <div className="yt-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="yt">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            {hasBaseline && <th scope="col" className="yt-base">Before first change</th>}
            {s.years.map((y) => <th scope="col" key={y}>{y}</th>)}
          </tr>
        </thead>
        <tbody>
          {priced.map((p) => (
            <tr key={p.plan}>
              <th scope="row">{p.plan}{p.retired && <span className="muted small"> (not a current plan)</span>}</th>
              {hasBaseline && <td className="yt-base">{p.baseline ? <span className="muted">{p.baseline.price}</span> : <span className="muted">—</span>}</td>}
              {s.years.map((y) => {
                const c = p.cells[y];
                if (c.kind === "change")
                  return (
                    <td key={y} className="yt-change">
                      <a href={c.source} target="_blank" rel="noopener noreferrer" title={`Changed ${fmtDate(c.date)}. Open source`}>{c.price}</a>
                      {c.pct !== null && c.pct !== 0 && <span className={c.pct > 0 ? "pct-up" : "pct-down"}>{fmtPct(c.pct)}</span>}
                      {c.prev === null && <span className="muted small">new</span>}
                    </td>
                  );
                if (c.kind === "carried")
                  return <td key={y} className="yt-carried"><span>{c.price}</span><span className="small">no change</span></td>;
                return <td key={y} className="muted">—</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">Columns are years with a recorded change. <b>Bold</b> = price changed that year (links to the source). Grey &ldquo;no change&rdquo; = last recorded price carried forward, not a new data point.</p>
    </div>
  );
}
