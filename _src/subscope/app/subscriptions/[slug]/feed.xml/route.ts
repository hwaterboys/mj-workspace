import { entityFeed } from "@/lib/feed";
import { listApps } from "@/lib/data";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return listApps("subscriptions").map((a) => ({ slug: a.slug }));
}
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) { return entityFeed((await params).slug); }
