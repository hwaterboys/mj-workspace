import EntityPage, { entityMetadata } from "@/components/EntityPage";
import { listApps } from "@/lib/data";

type P = Promise<{ slug: string }>;
export const dynamicParams = false;
export function generateStaticParams() {
  return listApps("subscriptions").map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: { params: P }) { return entityMetadata((await params).slug); }
export default async function Page({ params }: { params: P }) { return <EntityPage slug={(await params).slug} section="subscriptions" />; }
