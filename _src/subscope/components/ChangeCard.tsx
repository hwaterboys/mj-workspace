import Link from "next/link";
import TypeBadge from "./TypeBadge";
import { fmtDate, hostOf } from "@/lib/format";
import { pctChange } from "@/lib/data";
import type { Change } from "@/lib/types";
import { entityPath } from "@/lib/sections";
import { withBase } from "@/lib/paths";

export default function ChangeCard({ c, showApp = true }: { c: Change; showApp?: boolean }) {
  return (
    <article className="card change" id={c.id} aria-labelledby={`${c.id}-t`}>
      <header className="change-head">
        <TypeBadge type={c.type} />
        <time dateTime={c.date} className="muted">{fmtDate(c.date)}</time>
        {c.effective && c.effective !== c.date && <span className="muted small">· effective {fmtDate(c.effective)}</span>}
        {c.region && <span className="chip">{c.region}</span>}
      </header>
      <h3 id={`${c.id}-t`} className="change-title">
        {showApp && <><Link href={entityPath(c.section, c.app_slug)} className="app-link">{c.app_name}</Link><span className="sep" aria-hidden="true"> — </span></>}
        {c.title}
      </h3>
      {c.prices.length > 0 && (
        <table className="prices">
          <caption className="sr-only">Plan prices before and after</caption>
          <thead><tr><th scope="col">Plan</th><th scope="col">Before</th><th scope="col">After</th><th scope="col"><span className="sr-only">Change</span></th></tr></thead>
          <tbody>
            {c.prices.map((p) => {
              const pct = pctChange(p);
              return (
                <tr key={p.plan}>
                  <th scope="row">{p.plan}</th>
                  <td className="old">{p.old ?? "—"}</td>
                  <td className="new">{p.new ?? "—"}</td>
                  <td className="pct">{pct ? <span className="pct-up">+{pct}%</span> : pct === 0 ? <span className="muted small">no change</span> : null}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {c.detail && <p className="detail">{c.detail}</p>}
      <footer className="change-foot">
        <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="source">
          Source: {c.source_name || hostOf(c.source_url)} <span aria-hidden="true">↗</span>
        </a>
        <a href={`${withBase(entityPath(c.section, c.app_slug))}#${c.id}`} className="muted small">Permalink</a>
      </footer>
    </article>
  );
}
