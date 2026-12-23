import { SITE_URL } from "./paths";
import type { Change } from "./types";
import { getApp, listChanges } from "./data";
import { typeLabel } from "./types";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function atom(opts: { title: string; path: string; selfPath: string; changes: Change[] }) {
  const updated = opts.changes[0]?.created_at ? new Date(opts.changes[0].created_at.replace(" ", "T") + "Z").toISOString() : new Date().toISOString();
  const entries = opts.changes.map((c) => {
    const prices = c.prices.map((p) => `<li>${esc(p.plan)}: ${esc(p.old ?? "—")} → <b>${esc(p.new ?? "—")}</b></li>`).join("");
    const html = `${prices ? `<ul>${prices}</ul>` : ""}${c.detail ? `<p>${esc(c.detail)}</p>` : ""}<p>Source: <a href="${esc(c.source_url)}">${esc(c.source_name || c.source_url)}</a></p>`;
    return `  <entry>
    <id>${SITE_URL}/apps/${c.app_slug}#${c.id}</id>
    <category term="${c.section}"/>
    <title>${esc(`${c.app_name}: ${c.title} (${typeLabel(c.type)})`)}</title>
    <link rel="alternate" href="${SITE_URL}/${c.section}/${c.app_slug}#${c.id}"/>
    <link rel="related" href="${esc(c.source_url)}"/>
    <published>${c.date}T00:00:00Z</published>
    <updated>${c.date}T00:00:00Z</updated>
    <category term="${c.type}" label="${esc(typeLabel(c.type))}"/>
    <content type="html">${esc(html)}</content>
  </entry>`;
  });
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${esc(opts.title)}</title>
  <subtitle>Subscription price hikes, new paywalls and features moved to premium. Every entry is sourced.</subtitle>
  <id>${SITE_URL}${opts.selfPath}</id>
  <link rel="self" href="${SITE_URL}${opts.selfPath}"/>
  <link rel="alternate" href="${SITE_URL}${opts.path}"/>
  <updated>${updated}</updated>
  <author><name>SubScope</name></author>
${entries.join("\n")}
</feed>`;
  return new Response(xml, { headers: { "Content-Type": "application/atom+xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}

export function entityFeed(slug: string) {
  const app = getApp(slug);
  if (!app) return new Response("Not found", { status: 404 });
  return atom({ title: `SubScope — ${app.name} changes`, path: `/${app.section}/${slug}`, selfPath: `/${app.section}/${slug}/feed.xml`, changes: listChanges({ app: slug }) });
}
