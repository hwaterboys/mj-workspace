import Link from "next/link";
import { listApps } from "@/lib/data";
import { HISTORY_SECTIONS } from "@/lib/sections";
import { withBase } from "@/lib/paths";
export const metadata = { title: "Alerts" };

export default function Alerts() {
  const apps = listApps();
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>Alerts</h1>
        <p className="muted">Email signup needs a server, so it is turned off on this static copy of SubScope. Atom feeds still work in a feed reader.</p>
      </div></div>
      <div className="wrap layout">
        <div className="stack">
          <section className="card stack" aria-labelledby="email-h">
            <h2 id="email-h" style={{ margin: 0 }}>Email alerts</h2>
            <p className="hint" style={{ margin: 0 }}>This GitHub Pages copy cannot store email addresses or send messages. Nothing on this page submits a signup.</p>
          </section>
          <section className="card" aria-labelledby="feeds-h">
            <h2 id="feeds-h" style={{ marginTop: 0 }}>Feeds (RSS/Atom)</h2>
            <p>Prefer a feed reader? Paste any of these into it.</p>
            <ul>
              <li><a href={withBase("/feed.xml")}>All changes</a> <code className="small">/subscriptionhiketracker/feed.xml</code></li>
            </ul>
            {HISTORY_SECTIONS.map((sec) => (
              <div key={sec.slug}>
                <h3 style={{ fontSize: "1rem", marginBottom: 4 }}><a href={withBase(`/${sec.slug}/feed.xml`)}>{sec.name}: everything</a> <code className="small">/subscriptionhiketracker/{sec.slug}/feed.xml</code></h3>
                <ul style={{ marginTop: 0 }}>
                  {apps.filter((a) => a.section === sec.slug).map((a) => <li key={a.slug}><a href={withBase(`/${sec.slug}/${a.slug}/feed.xml`)}>{a.name}</a></li>)}
                </ul>
              </div>
            ))}
          </section>
        </div>
        <aside><div className="card small">
          <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>What we would send</h2>
          <ul style={{ paddingLeft: 18, margin: 0 }}>
            <li>The company, the date and the type of change</li>
            <li>Old and new prices, where there are any</li>
            <li>A link to the source</li>
          </ul>
          <p>See <Link href="/about">methodology</Link>.</p>
        </div></aside>
      </div>
    </>
  );
}
