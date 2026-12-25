import { displayPrice, fmtPct } from "@/lib/summary";
import { WINDOW_LABEL, WINDOW_YEARS, type RankRow, type YearPoint } from "@/lib/rank";
import { fmtDate } from "@/lib/format";

function Chart({ points, plan, start, now }: { points: YearPoint[]; plan: string; start: string; now: string }) {
  const priced = points.filter((p) => p.amount !== null) as (YearPoint & { amount: number; price: string })[];
  if (priced.length < 1) return null;
  const w = 640, h = 240, l = 52, r = 36, t = 28, b = 36;
  const lo = Math.min(...priced.map((p) => p.amount)), hi = Math.max(...priced.map((p) => p.amount));
  const raw = (hi - lo) / 4 || 1;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].map((n) => n * mag).find((n) => n >= raw) ?? raw);
  const tickStart = Math.floor(lo / step) * step;
  const grid: number[] = [];
  for (let v = tickStart; v <= hi + step * 0.01; v = Math.round((v + step) * 1000) / 1000) grid.push(v);
  if (grid[grid.length - 1] < hi) grid.push(Math.round((grid[grid.length - 1] + step) * 1000) / 1000);
  const min = Math.min(grid[0], lo);
  const max = Math.max(grid[grid.length - 1], hi);
  const x = (year: number) => l + ((year - WINDOW_YEARS[0]) / (WINDOW_YEARS.length - 1)) * (w - l - r);
  const y = (amt: number) => t + (1 - (amt - min) / (max - min || 1)) * (h - t - b);
  const d = priced.map((p, i) => `${i ? "L" : "M"}${x(p.year).toFixed(1)},${y(p.amount).toFixed(1)}`).join(" ");
  const money = (n: number) => `$${n >= 100 || Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2)}`;
  const labeled = priced.filter((p, i) => i === 0 || i === priced.length - 1 || p.kind === "change");
  return (
    <figure className="fy-chart">
      <figcaption className="sr-only">{plan} from {start} to {now}, {WINDOW_YEARS[0]} to {WINDOW_YEARS[WINDOW_YEARS.length - 1]}.</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-hidden="true">
        {grid.map((g) => (
          <g key={g}>
            <line x1={l} x2={w - r} y1={y(g)} y2={y(g)} stroke="#e3e6ec" />
            <text x={l - 8} y={y(g) + 4} textAnchor="end" fontSize="12" fill="#3d4a5c">{money(g)}</text>
          </g>
        ))}
        {WINDOW_YEARS.map((yr) => (
          <text key={yr} x={x(yr)} y={h - 8} textAnchor="middle" fontSize="13" fill="#3d4a5c">{yr}</text>
        ))}
        <path d={d} fill="none" stroke="#b42318" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {priced.map((p) => (
          <circle key={`d-${p.year}`} cx={x(p.year)} cy={y(p.amount)} r={p.kind === "change" ? 5 : 3.5} fill={p.kind === "change" ? "#b42318" : "#fff"} stroke="#b42318" strokeWidth="2" />
        ))}
        {labeled.map((p, i) => (
          <text key={`l-${p.year}`} x={x(p.year)} y={y(p.amount) - 12} textAnchor={i === labeled.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize="12" fontWeight="700" fill="#10233f">{displayPrice(p.price)}</text>
        ))}
      </svg>
    </figure>
  );
}

export default function FiveYearHistory({ row, points, allPlans }: { row: RankRow; points: YearPoint[]; allPlans: { plan: string; cells: YearPoint[] }[] }) {
  const inc = fmtPct(row.pct);
  return (
    <section className="fy" aria-labelledby="fy-h">
      <h2 id="fy-h">Five-year price history</h2>
      <p className="fy-lead">
        <b>{row.plan}</b> went from <b>{row.startPrice}</b> {row.fullWindow ? `in ${WINDOW_LABEL}` : `(${row.since})`} to <b>{row.nowPrice}</b> now
        — <span className="pct-up">{inc}</span> ({row.delta}).
      </p>
      <Chart points={points} plan={row.plan} start={row.startPrice} now={row.nowPrice} />
      <div className="yt-wrap" tabIndex={0} role="region" aria-label={`${row.name} prices, 2021 to 2026`}>
        <table className="yt fy-table">
          <caption className="sr-only">{row.name} list prices by year, 2021–2026</caption>
          <thead>
            <tr>
              <th scope="col">Plan</th>
              {WINDOW_YEARS.map((y) => <th scope="col" key={y}>{y}</th>)}
            </tr>
          </thead>
          <tbody>
            {allPlans.map((p) => (
              <tr key={p.plan} className={p.plan === row.plan ? "is-headline" : undefined}>
                <th scope="row">{p.plan}{p.plan === row.plan ? <span className="chip" style={{ marginLeft: 8 }}>ranked plan</span> : null}</th>
                {p.cells.map((c) => {
                  if (c.kind === "change" && c.price)
                    return (
                      <td key={c.year} className="yt-change">
                        <a href={c.source ?? undefined} target="_blank" rel="noopener noreferrer" title={c.date ? `Changed ${fmtDate(c.date)}. Open source` : undefined}>{displayPrice(c.price)}</a>
                        {c.pct !== null && c.pct !== 0 && <span className={c.pct > 0 ? "pct-up" : "pct-down"}>{fmtPct(c.pct)}</span>}
                      </td>
                    );
                  if (c.kind === "carried" && c.price)
                    return <td key={c.year} className="yt-carried"><span>{displayPrice(c.price)}</span><span className="small">no change</span></td>;
                  return <td key={c.year} className="muted">—</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Bold prices changed that year and link to the source. Grey “no change” carries the last sourced price forward. A dash means we don’t have a sourced price for that year.</p>
    </section>
  );
}
