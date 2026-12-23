import { listChanges } from "@/lib/data";
import { atom } from "@/lib/feed";
export const dynamic = "force-static";
export function GET() {
  return atom({ title: "SubScope — all recorded price changes", path: "/", selfPath: "/feed.xml", changes: listChanges({ limit: 100 }) });
}
