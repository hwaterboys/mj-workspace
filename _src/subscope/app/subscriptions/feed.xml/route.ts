import { listChanges } from "@/lib/data";
import { atom } from "@/lib/feed";
import { getSection } from "@/lib/sections";
export const dynamic = "force-static";
export function GET() {
  const s = getSection("subscriptions")!;
  return atom({ title: `SubScope — ${s.name} price changes`, path: "/subscriptions", selfPath: "/subscriptions/feed.xml", changes: listChanges({ section: "subscriptions", limit: 100 }) });
}
