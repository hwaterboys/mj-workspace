import TypeBadge from "./TypeBadge";
import { fmtDate, hostOf } from "@/lib/format";
import type { Change } from "@/lib/types";
import { withBase } from "@/lib/paths";

export default function YearEvents({ changes, basePath }: { changes: Change[]; basePath: string }) {
  const byYear = new Map<string, Change[]>();
  for (const c of [...changes].sort((a, b) => b.date.localeCompare(a.date))) {
    const y = c.date.slice(0, 4);
    byYear.set(y, [...(byYear.get(y) || []), c]);
  }
  return (
    <div className="ye">
      {[...byYear].map(([y, list]) => (
        <div key={y} className="ye-year">
          <h4 className="ye-y">{y}</h4>
          <ul>
            {list.map((c) => (
              <li key={c.id}>
                <TypeBadge type={c.type} />
                <time dateTime={c.date} className="muted small">{fmtDate(c.date)}</time>
                <a href={`${withBase(basePath)}#${c.id}`} className="ye-title">{c.title}</a>
                <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="small muted">{c.source_name || hostOf(c.source_url)} ↗</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
