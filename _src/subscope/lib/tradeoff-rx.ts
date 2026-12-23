// Prescription check using only free, public, permitted APIs:
//  - NLM RxNorm / RxNav / RxClass (https://lhncbc.nlm.nih.gov/RxNav/ ; no key required)
//  - openFDA drugsfda (https://open.fda.gov/ ; no key for low volume)
//  - Mark Cuban Cost Plus Drugs public Pricing API (https://api-docs.costplusdrugs.com ; read-only, no auth)
// We never scrape any site and never show a price that did not come from the Cost Plus Drugs API.
const RXNAV = "https://rxnav.nlm.nih.gov/REST";

async function getJson<T = any>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(9000), headers: { accept: "application/json" } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

export type Concept = { rxcui: string; name: string; tty?: string };
export type CostPlusRow = { name: string; strength: string; form: string; qty: string; med: string; fee: string; ship: string; total: string; url: string | null; inStock: boolean };
export type RxResult = {
  query: string;
  found: boolean;
  suggestion?: string;
  matched?: Concept;
  ingredient?: Concept;
  isBrandInput: boolean;
  brands: Concept[];
  forms: string[];
  classes: { id: string; name: string; members: string[] }[];
  fdaGenericApps: number | null;
  costPlus: { rows: CostPlusRow[]; ok: boolean; total: number; corsBlocked?: boolean } | null;
  fetchedAt: string;
};

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
export const titleCase = (s: string) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

const concepts = (d: any, tty: string): Concept[] =>
  (d?.relatedGroup?.conceptGroup || []).filter((g: any) => g.tty === tty).flatMap((g: any) => g.conceptProperties || []).map((c: any) => ({ rxcui: c.rxcui, name: c.name, tty: c.tty }));

async function costPlus(term: string, ingredient: string, ingTty: string): Promise<RxResult["costPlus"]> {
  const url = `https://api.costplusdrugs.com/pricelist/cpd/search?term=${encodeURIComponent(term)}&exclude_fields=equivalent_ndcs`;
  let d: any[] | null = null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(9000), headers: { accept: "application/json" } });
    if (r.ok) d = (await r.json()) as any[];
  } catch {
    return { rows: [], ok: false, total: 0, corsBlocked: true };
  }
  if (!Array.isArray(d)) return { rows: [], ok: false, total: 0 };
  const words = ingredient.toLowerCase().split(/[\s/,-]+/).filter(Boolean);
  const hit = d.filter((e) => {
    const n = String(e.medication_name || "").toLowerCase();
    return e.cpd_channel && e.cpd_channel.sample_pack_price_w_shipping_dispensing != null && words.every((w) => n.includes(w)) && (ingTty === "MIN" || !/[-/]/.test(n));
  });
  const rows = hit.slice(0, 12).map((e) => {
    const c = e.cpd_channel;
    return {
      name: String(e.medication_name),
      strength: String(e.strength || ""),
      form: String(e.form || ""),
      qty: String(e.sample_volume || ""),
      med: String(c.sample_pack_price),
      fee: String(Number(c.cash_dispensing_fee).toFixed(2)),
      ship: String(Number(c.cash_shipping_cost).toFixed(2)),
      total: String(c.sample_pack_price_w_shipping_dispensing),
      url: typeof e.url === "string" ? e.url.split("?")[0] : null,
      inStock: c.in_stock !== false,
    };
  });
  return { rows, ok: true, total: hit.length };
}

export async function lookupDrug(raw: string): Promise<RxResult> {
  const query = raw.trim().slice(0, 80);
  const base: RxResult = { query, found: false, isBrandInput: false, brands: [], forms: [], classes: [], fdaGenericApps: null, costPlus: null, fetchedAt: new Date().toISOString() };
  if (!query) return base;
  const approx = await getJson<any>(`${RXNAV}/approximateTerm.json?term=${encodeURIComponent(query)}&maxEntries=6`);
  const cands: any[] = approx?.approximateGroup?.candidate || [];
  const top = cands.find((c) => c.rxcui);
  if (!top) {
    const sp = await getJson<any>(`${RXNAV}/spellingsuggestions.json?name=${encodeURIComponent(query)}`);
    const sug: string[] = sp?.suggestionGroup?.suggestionList?.suggestion || [];
    return { ...base, suggestion: sug[0] };
  }
  const prop = await getJson<any>(`${RXNAV}/rxcui/${top.rxcui}/properties.json`);
  const p = prop?.properties;
  if (!p) return base;
  const matched: Concept = { rxcui: p.rxcui, name: p.name, tty: p.tty };
  // Resolve to a generic ingredient (IN) or multi-ingredient (MIN).
  let ingredient: Concept | undefined;
  if (p.tty === "IN" || p.tty === "MIN") ingredient = matched;
  else {
    const rel = await getJson<any>(`${RXNAV}/rxcui/${p.rxcui}/related.json?tty=IN+MIN`);
    ingredient = concepts(rel, "MIN")[0] || concepts(rel, "IN")[0];
  }
  if (!ingredient) return { ...base, found: true, matched };
  const isBrandInput = p.tty === "BN" || /\[.+\]/.test(p.name) || (p.tty !== "IN" && p.tty !== "MIN" && p.name.toLowerCase() !== ingredient.name.toLowerCase() && !p.name.toLowerCase().startsWith(ingredient.name.toLowerCase()));
  const [brandRel, formRel, atc] = await Promise.all([
    getJson<any>(`${RXNAV}/rxcui/${ingredient.rxcui}/related.json?tty=BN`),
    getJson<any>(`${RXNAV}/rxcui/${ingredient.rxcui}/related.json?tty=SCD`),
    ingredient.tty === "IN" ? getJson<any>(`${RXNAV}/rxclass/class/byRxcui.json?rxcui=${ingredient.rxcui}&relaSource=ATC`) : Promise.resolve(null),
  ]);
  const brands = concepts(brandRel, "BN");
  const forms = [...new Set(concepts(formRel, "SCD").map((c) => c.name).filter((n) => ingredient!.tty === "MIN" || !n.includes(" / ")))].slice(0, 12);
  // Same-class drugs (ATC level 4 class of this exact ingredient) from RxClass.
  const classInfo: { id: string; name: string }[] = [];
  for (const it of atc?.rxclassDrugInfoList?.rxclassDrugInfo || []) {
    if (it.minConcept?.rxcui === ingredient.rxcui && it.rxclassMinConceptItem?.classType === "ATC1-4") classInfo.push({ id: it.rxclassMinConceptItem.classId, name: it.rxclassMinConceptItem.className });
  }
  const classes = await Promise.all(
    classInfo.slice(0, 2).map(async (c) => {
      const m = await getJson<any>(`${RXNAV}/rxclass/classMembers.json?classId=${c.id}&relaSource=ATC&ttys=IN`);
      const members: string[] = (m?.drugMemberGroup?.drugMember || []).map((x: any) => x.minConcept?.name).filter((n: string) => n && n.toLowerCase() !== ingredient!.name.toLowerCase());
      return { ...c, members: [...new Set(members)].sort().slice(0, 24) };
    }),
  );
  const firstWord = ingredient.name.split(/[\s/]+/)[0];
  const fda = ingredient.tty === "IN" ? await getJson<any>(`https://api.fda.gov/drug/drugsfda.json?search=openfda.generic_name:%22${encodeURIComponent(ingredient.name).replace(/%20/g, "+")}%22+AND+application_number:ANDA*&limit=1`) : null;
  const fdaGenericApps = typeof fda?.meta?.results?.total === "number" ? fda.meta.results.total : null;
  const cp = ingredient.tty === "IN" || ingredient.tty === "MIN" ? await costPlus(firstWord, ingredient.name, ingredient.tty || "IN") : null;
  return { query, found: true, matched, ingredient, isBrandInput, brands, forms, classes, fdaGenericApps, costPlus: cp, fetchedAt: new Date().toISOString() };
}

export function priceLinks(name: string) {
  const s = slugify(name);
  const q = encodeURIComponent(name);
  return [
    { site: "GoodRx", note: "Free coupons for cash prices at local pharmacies", url: `https://www.goodrx.com/${s}` },
    { site: "SingleCare", note: "Free savings card with cash prices", url: `https://www.singlecare.com/prescription/${s}` },
    { site: "Mark Cuban Cost Plus Drug Co.", note: "Mail-order pharmacy with published cost-plus pricing", url: `https://www.costplusdrugs.com/medications/?q=${q}` },
    { site: "Blink Health", note: "Prepay online, pick up at a pharmacy", url: `https://www.blinkhealth.com/${s}` },
    { site: "RxSaver", note: "Free coupons and price comparison", url: `https://www.rxsaver.com/drugs/${s}` },
    { site: "Amazon Pharmacy", note: "Open the site and search the drug name (no direct search link)", url: "https://pharmacy.amazon.com/" },
  ];
}
