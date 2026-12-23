import { entityFeed } from "@/lib/feed";
import { listApps } from "@/lib/data";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return listApps().map((a) => ({ slug: a.slug }));
}
/** Legacy feed URL kept working (same content as /[section]/[slug]/feed.xml). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) { return entityFeed((await params).slug); }
