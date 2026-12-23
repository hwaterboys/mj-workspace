export type SectionSlug = "subscriptions" | "memberships" | "price-discrimination";
export type Section = { slug: SectionSlug; name: string; short: string; kind: "history" | "compare"; tagline: string; entityNoun: string; entityPlural: string };

export const SECTIONS: Section[] = [
  { slug: "subscriptions", name: "Subscriptions", short: "Subscriptions", kind: "history", entityNoun: "app", entityPlural: "apps & services",
    tagline: "Streaming, music, software and gaming: price hikes, new paywalls and features moved to premium." },
  { slug: "memberships", name: "Memberships", short: "Memberships", kind: "history", entityNoun: "membership", entityPlural: "memberships",
    tagline: "Warehouse clubs, retail memberships and gyms: annual and monthly fee increases." },
  { slug: "price-discrimination", name: "Price discrimination", short: "Price differences", kind: "compare", entityNoun: "comparison", entityPlural: "comparisons",
    tagline: "The same item, or the same brand of gas, priced differently by ZIP code or station." },
];
export const HISTORY_SECTIONS = SECTIONS.filter((s) => s.kind === "history");
export const getSection = (slug: string) => SECTIONS.find((s) => s.slug === slug);
export const entityPath = (section: string, slug: string) => `/${section}/${slug}`;

/** Alert targets: "*" (everything), "section:<slug>" (a whole category) or an entity slug. */
export function parseTarget(v: string): { kind: "all" } | { kind: "section"; section: Section } | { kind: "entity"; slug: string } | null {
  if (!v || v === "*") return { kind: "all" };
  if (v.startsWith("section:")) { const s = getSection(v.slice(8)); return s && s.kind === "history" ? { kind: "section", section: s } : null; }
  return /^[a-z0-9-]{1,80}$/.test(v) ? { kind: "entity", slug: v } : null;
}
