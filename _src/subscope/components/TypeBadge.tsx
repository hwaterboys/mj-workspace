import { typeLabel } from "@/lib/types";
const ICON: Record<string, string> = { price_hike: "▲", new_paywall: "■", moved_to_premium: "◆" };
export default function TypeBadge({ type }: { type: string }) {
  return (
    <span className={`badge badge-${type}`}>
      <span aria-hidden="true">{ICON[type]}</span> {typeLabel(type)}
    </span>
  );
}
