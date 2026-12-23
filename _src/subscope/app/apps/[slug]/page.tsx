import { notFound } from "next/navigation";
import { getApp, listApps } from "@/lib/data";
import { withBase } from "@/lib/paths";

export const dynamicParams = false;
export function generateStaticParams() {
  return listApps().map((a) => ({ slug: a.slug }));
}

/** Legacy URL: /apps/[slug] → /[section]/[slug] */
export default async function Legacy({ params }: { params: Promise<{ slug: string }> }) {
  const app = getApp((await params).slug);
  if (!app) notFound();
  const dest = withBase(`/${app.section}/${app.slug}/`);
  return (
    <div className="wrap" style={{ padding: "48px 20px" }}>
      <meta httpEquiv="refresh" content={`0;url=${dest}`} />
      <p>This page moved to <a href={dest}>{app.name}</a>.</p>
    </div>
  );
}
