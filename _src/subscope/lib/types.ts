export type ChangeType = "price_hike" | "new_paywall" | "moved_to_premium";
export const CHANGE_TYPES: { value: ChangeType; label: string; short: string }[] = [
  { value: "price_hike", label: "Price hike", short: "Price hike" },
  { value: "new_paywall", label: "New paywall", short: "New paywall" },
  { value: "moved_to_premium", label: "Moved to premium", short: "Moved to premium" },
];
export const typeLabel = (t: string) => CHANGE_TYPES.find((x) => x.value === t)?.label ?? t;

/** `current: false` keeps a row out of the "current plan pricing" table (e.g. a retired plan). */
export type PriceRow = { plan: string; old: string | null; new: string | null; current?: boolean };
export type App = { slug: string; name: string; category: string; website: string | null; section: string };
export type Change = {
  id: string; app_slug: string; app_name: string; category: string; section: string; date: string; effective: string | null;
  type: ChangeType; title: string; prices: PriceRow[]; detail: string | null; region: string | null;
  source_url: string; source_name: string | null; origin: string; created_at: string;
};
