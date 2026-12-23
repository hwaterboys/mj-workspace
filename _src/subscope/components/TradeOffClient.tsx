"use client";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { lookupDrug, priceLinks, titleCase, type RxResult } from "@/lib/tradeoff-rx";
import { EXTRA_HELP_PCT, EXTRA_HELP_SOURCE, FPG_FR, FPG_SOURCE, POLL, PROGRAMS, STATES, TIPS, fpgFor, type Ins, type Profile } from "@/lib/tradeoff-data";

const money = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const INS_LABEL: Record<Ins, string> = { none: "No health insurance", medicare: "Medicare", medicaid: "Medicaid", employer_aca: "Employer or ACA Marketplace plan" };
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

function readParams() {
  return new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
}

export default function TradeOffClient() {
  const [drug, setDrug] = useState("");
  const [rx, setRx] = useState<RxResult | null>(null);
  const [rxBusy, setRxBusy] = useState(false);
  const [hasAssist, setHasAssist] = useState(false);
  const [size, setSize] = useState(1);
  const [income, setIncome] = useState<number | null>(null);
  const [incomeRaw, setIncomeRaw] = useState("");
  const [ins, setIns] = useState<Ins>("employer_aca");
  const [state, setState] = useState("");
  const [age65, setAge65] = useState(false);

  async function runLookup(name: string) {
    const q = name.trim().slice(0, 80);
    setDrug(q);
    if (!q) { setRx(null); return; }
    setRxBusy(true);
    try {
      setRx(await lookupDrug(q));
    } finally {
      setRxBusy(false);
    }
  }

  useEffect(() => {
    const sp = readParams();
    const d = (sp.get("drug") || "").slice(0, 80);
    if (d.trim()) void runLookup(d);
    const assist = sp.get("assist") === "1";
    setHasAssist(assist);
    const sizeRaw = parseInt(sp.get("size") || "1", 10);
    setSize(Number.isFinite(sizeRaw) ? Math.min(Math.max(sizeRaw, 1), 20) : 1);
    const incRaw = (sp.get("income") || "").replace(/[$,\s]/g, "");
    setIncomeRaw(assist && incRaw ? incRaw : "");
    setIncome(incRaw !== "" && Number.isFinite(Number(incRaw)) && Number(incRaw) >= 0 ? Math.min(Number(incRaw), 10_000_000) : null);
    const insRaw = sp.get("ins") || "";
    setIns((["none", "medicare", "medicaid", "employer_aca"] as const).includes(insRaw as Ins) ? (insRaw as Ins) : "employer_aca");
    const stateRaw = sp.get("state") || "";
    setState(STATES.some(([c]) => c === stateRaw) ? stateRaw : "");
    setAge65(sp.get("age65") === "yes");
  }, []);

  const fpg = fpgFor(size, state);
  const pct = income === null ? null : Math.round((income / fpg.amount) * 100);
  const profile: Profile = { size, income, ins, state, age65 };
  const results = hasAssist
    ? PROGRAMS.map((p) => ({ p, r: p.rel(profile, pct) })).filter((x): x is { p: (typeof PROGRAMS)[number]; r: "first" | "also" } => x.r !== null)
    : [];
  const first = results.filter((x) => x.r === "first");
  const also = results.filter((x) => x.r === "also");
  const stateName = STATES.find(([c]) => c === state)?.[1];

  function onDrug(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next = String(fd.get("drug") || "");
    const url = new URL(window.location.href);
    if (next.trim()) url.searchParams.set("drug", next.trim());
    else url.searchParams.delete("drug");
    url.hash = "rx";
    window.history.replaceState({}, "", url);
    void runLookup(next);
  }

  function onAssist(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const sizeRaw = parseInt(String(fd.get("size") || "1"), 10);
    const nextSize = Number.isFinite(sizeRaw) ? Math.min(Math.max(sizeRaw, 1), 20) : 1;
    const incRaw = String(fd.get("income") || "").replace(/[$,\s]/g, "");
    const nextIncome = incRaw !== "" && Number.isFinite(Number(incRaw)) && Number(incRaw) >= 0 ? Math.min(Number(incRaw), 10_000_000) : null;
    const insRaw = String(fd.get("ins") || "");
    const nextIns: Ins = (["none", "medicare", "medicaid", "employer_aca"] as const).includes(insRaw as Ins) ? (insRaw as Ins) : "employer_aca";
    const stateRaw = String(fd.get("state") || "");
    const nextState = STATES.some(([c]) => c === stateRaw) ? stateRaw : "";
    const nextAge = String(fd.get("age65") || "") === "yes";
    setSize(nextSize); setIncomeRaw(incRaw); setIncome(nextIncome); setIns(nextIns); setState(nextState); setAge65(nextAge); setHasAssist(true);
    const url = new URL(window.location.href);
    url.searchParams.set("assist", "1");
    url.searchParams.set("size", String(nextSize));
    if (incRaw) url.searchParams.set("income", incRaw); else url.searchParams.delete("income");
    url.searchParams.set("ins", nextIns);
    if (nextState) url.searchParams.set("state", nextState); else url.searchParams.delete("state");
    url.searchParams.set("age65", nextAge ? "yes" : "no");
    url.hash = "assist";
    window.history.replaceState({}, "", url);
  }

  const formKey = useMemo(() => `${drug}|${hasAssist}|${size}|${incomeRaw}|${ins}|${state}|${age65}`, [drug, hasAssist, size, incomeRaw, ins, state, age65]);

  return (
    <>
      <section className="hero hero-slim">
        <div className="wrap">
          <p className="eyebrow">TradeOff · free · nothing you type is saved</p>
          <h1>Don&apos;t cut groceries to pay a medical bill. Check your options first.</h1>
          <p className="lead">
            TradeOff checks for cheaper prescription options, cash prices and assistance programs you may qualify for, and gives you
            plain steps for bringing a medical bill down.
          </p>
          <div className="hero-actions">
            <a className="btn" href="#rx">Check a prescription</a>
            <a className="btn ghost" href="#assist">Find help paying</a>
            <a className="btn ghost" href="#bills">Medical bill tips</a>
          </div>
        </div>
      </section>

      <div className="wrap to-wrap">
        <section className="card to-poll" aria-labelledby="why">
          <h2 id="why" style={{ marginTop: 0 }}>Why this matters now</h2>
          <p className="to-big">
            <span className="fig">{POLL.pct}</span> of U.S. adults, {POLL.people}, made financial sacrifices to pay for health care {POLL.period}.
          </p>
          <p>
            That is according to a new West Health-Gallup poll. Sacrifices included drawing down savings or retirement funds
            ({POLL.sacrifices[0].pct}%), cutting back on food or groceries ({POLL.sacrifices[1].pct}%), cutting back on driving, gas or
            transportation ({POLL.sacrifices[2].pct}%), paying bills late ({POLL.sacrifices[3].pct}%) and cutting back on utilities ({POLL.sacrifices[4].pct}%).
            {" "}{POLL.twoOrMore}% made two or more of these sacrifices.
          </p>
          <p className="small muted">
            Source: {POLL.survey}. Published {POLL.published}.{" "}
            <Ext href={POLL.gallupUrl}>Read the Gallup report</Ext> · <Ext href={POLL.westHealthUrl}>Read the West Health release</Ext>
          </p>
        </section>

        <section className="card honest" aria-label="Disclaimer">
          <p style={{ margin: 0 }}>
            <b>General information only.</b> TradeOff is not medical, legal or financial advice, and it does not replace your doctor,
            pharmacist, benefits counselor or attorney. Never stop or change a medicine without talking to your prescriber. Programs
            have their own rules and can change, so nothing here is a guarantee that you will qualify or save money. Always confirm on the
            official site linked.
          </p>
        </section>

        <section id="rx" className="to-sec" aria-labelledby="rx-h">
          <h2 id="rx-h">1. Prescription check</h2>
          <p>Type a brand or generic name. We look up the generic name and same-class options, then link you to places that publish cash prices.</p>
          <form onSubmit={onDrug} className="card to-form" key={`rx-${formKey}`}>
            <div className="to-row">
              <div className="to-grow">
                <label htmlFor="drug">Drug name</label>
                <input id="drug" name="drug" defaultValue={drug} placeholder="For example: Lipitor, metformin, Eliquis" autoComplete="off" maxLength={80} required />
              </div>
              <button className="btn" type="submit">Look it up</button>
            </div>
          </form>

          {rxBusy && <p className="muted" role="status">Looking up that medicine…</p>}
          {rx && !rxBusy && <RxPanel rx={rx} onSuggest={(s) => void runLookup(s)} />}
          <p className="small muted">
            Data: <Ext href="https://lhncbc.nlm.nih.gov/RxNav/">NLM RxNorm, RxNav and RxClass</Ext>, <Ext href="https://open.fda.gov/">openFDA</Ext> and the{" "}
            <Ext href="https://api-docs.costplusdrugs.com/">Mark Cuban Cost Plus Drug Co. public Pricing API</Ext>. TradeOff is not affiliated with any pharmacy or
            discount site and earns nothing from these links. We do not scrape any site, and the only prices shown come from the Cost Plus Drugs API.
          </p>
        </section>

        <section id="assist" className="to-sec" aria-labelledby="as-h">
          <h2 id="as-h">2. Assistance finder</h2>
          <p>Answer a few questions to see programs you may qualify for. We don&apos;t store your answers, and you don&apos;t need to give your name.</p>
          <form onSubmit={onAssist} className="card to-form" key={`as-${formKey}`}>
            <div className="to-grid">
              <div>
                <label htmlFor="size">People in your household</label>
                <input id="size" name="size" type="number" min={1} max={20} defaultValue={hasAssist ? size : 1} required />
              </div>
              <div>
                <label htmlFor="income">Yearly household income before taxes (optional)</label>
                <input id="income" name="income" inputMode="numeric" placeholder="For example: 32000" defaultValue={hasAssist && income !== null ? String(income) : ""} />
              </div>
              <div>
                <label htmlFor="ins">Insurance</label>
                <select id="ins" name="ins" defaultValue={hasAssist ? ins : "employer_aca"}>
                  <option value="none">None</option>
                  <option value="medicare">Medicare</option>
                  <option value="medicaid">Medicaid</option>
                  <option value="employer_aca">Employer or ACA Marketplace</option>
                </select>
              </div>
              <div>
                <label htmlFor="state">State</label>
                <select id="state" name="state" defaultValue={state}>
                  <option value="">Choose a state</option>
                  {STATES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                </select>
              </div>
              <fieldset className="to-radio">
                <legend>Are you 65 or older?</legend>
                <label><input type="radio" name="age65" value="yes" defaultChecked={age65} /> Yes</label>
                <label><input type="radio" name="age65" value="no" defaultChecked={!age65} /> No</label>
              </fieldset>
            </div>
            <button className="btn" type="submit">Show programs I may qualify for</button>
          </form>

          {hasAssist && (
            <div className="stack" aria-live="polite">
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Your answers</h3>
                <p style={{ margin: 0 }}>
                  Household of {size}; {INS_LABEL[ins]}; {age65 ? "65 or older" : "under 65"}; {stateName || "no state chosen"}.
                  {pct !== null && income !== null && (
                    <> Your income of {money(income)} is about <b>{pct}%</b> of the 2026 federal poverty guideline for a household of {size} ({money(fpg.amount)} for {fpg.region}).</>
                  )}
                </p>
                <p className="small muted" style={{ marginBottom: 0 }}>
                  Poverty guidelines: <Ext href={FPG_SOURCE}>HHS/ASPE 2026 guidelines</Ext> (<Ext href={FPG_FR}>Federal Register, Jan. 15, 2026</Ext>). Each program defines its own income
                  rules and what counts as income. The only cutoff we use is {EXTRA_HELP_PCT}% of the guideline for Medicare Extra Help, from <Ext href={EXTRA_HELP_SOURCE}>Medicare.gov</Ext>, to decide what to show first.
                  We do not hard-code any other income limits.
                </p>
                {ins === "medicaid" && <p className="small" style={{ marginBottom: 0 }}>If you have both Medicare and Medicaid, run this again and choose Medicare to see Extra Help and Medicare Savings Programs.</p>}
                {stateName && <p className="small muted" style={{ marginBottom: 0 }}>Medicaid, state drug programs and charity-care laws differ in {stateName}. Use the official links below or your state Medicaid office to confirm.</p>}
              </div>
              <h3>You may qualify, so check these first</h3>
              {first.map(({ p }) => <ProgramCard key={p.id} p={p} />)}
              {also.length > 0 && <h3>Also worth checking</h3>}
              {also.map(({ p }) => <ProgramCard key={p.id} p={p} />)}
            </div>
          )}
        </section>

        <section id="bills" className="to-sec" aria-labelledby="bt-h">
          <h2 id="bt-h">3. Medical bill tips</h2>
          <p>Already have a bill? These steps come from federal consumer-protection and Medicare agencies and a nonprofit health-policy newsroom.</p>
          <div className="stack">
            {TIPS.map((t) => (
              <article key={t.title} className="card">
                <h3 style={{ marginTop: 0 }}>{t.title}</h3>
                <p>{t.body}</p>
                <p className="small muted" style={{ marginBottom: 0 }}>Sources: {t.sources.map((s, i) => (<span key={s.url}>{i > 0 && " · "}<Ext href={s.url}>{s.label}</Ext></span>))}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="card honest to-sec" aria-label="Disclaimer">
          <p style={{ margin: 0 }}>
            <b>Disclaimer.</b> TradeOff provides general information, not medical, legal or financial advice. We are not a pharmacy, insurer or
            law firm. Prices and program rules change; confirm everything with the official source before you act. Prices shown from the Cost Plus
            Drugs API are cash prices for its mail-order pharmacy and may not include taxes or other charges. Read our <Link href="/about">methodology</Link>.
          </p>
        </section>
      </div>
    </>
  );
}

function ProgramCard({ p }: { p: (typeof PROGRAMS)[number] }) {
  return (
    <article className="card to-prog">
      <h4>{p.name}</h4>
      <p className="to-may">You may qualify. Check here.</p>
      <p>{p.what}</p>
      <p className="small muted">{p.limits}</p>
      <p className="to-links">{p.links.map((l) => (<Ext key={l.url} href={l.url}>{l.label}</Ext>))}</p>
    </article>
  );
}

function RxPanel({ rx, onSuggest }: { rx: RxResult; onSuggest: (s: string) => void }) {
  if (!rx.found || !rx.ingredient) {
    return (
      <div className="card" role="status">
        <h3 style={{ marginTop: 0 }}>No match found for &ldquo;{rx.query}&rdquo;</h3>
        {rx.suggestion ? (
          <p>Did you mean <button type="button" className="btn secondary" onClick={() => onSuggest(rx.suggestion!)}><b>{rx.suggestion}</b></button>?</p>
        ) : (
          <p>Check the spelling, or try the generic name printed on your pill bottle. The lookup service may also be briefly unavailable.</p>
        )}
      </div>
    );
  }
  const ing = rx.ingredient;
  const generic = titleCase(ing.name);
  const links = priceLinks(ing.name);
  const sameClass = rx.classes.filter((c) => c.members.length);
  const costPlusSearch = `https://www.costplusdrugs.com/medications/?q=${encodeURIComponent(ing.name)}`;
  return (
    <div className="stack">
      <div className="card to-result">
        <p className="eyebrow-dark">Generic name</p>
        <h3 className="to-generic">{generic}</h3>
        <p>
          {rx.isBrandInput
            ? <>You searched for <b>{rx.matched?.name}</b>. Its generic ingredient is <b>{ing.name}</b>. Ask your prescriber or pharmacist whether the generic is right for you. Per the FDA, <Ext href="https://www.fda.gov/drugs/generic-drugs/generic-drug-facts">FDA-approved generics work the same way and provide the same clinical benefit as brand-name medicines, and they tend to cost less</Ext>.</>
            : <>You searched for <b>{rx.query}</b>, the generic name for <b>{ing.name}</b>.</>}
        </p>
        {rx.brands.length > 0 && (
          <p><b>Brand names containing {ing.name}:</b> {rx.brands.map((b) => b.name).join(", ")}</p>
        )}
        {rx.fdaGenericApps !== null && rx.fdaGenericApps > 0 && (
          <p>openFDA has <b>{rx.fdaGenericApps}</b> generic (ANDA) application records for {ing.name}, including some that are no longer marketed.</p>
        )}
        <p className="small muted" style={{ marginBottom: 0 }}>
          Source: NLM <Ext href={`https://rxnav.nlm.nih.gov/REST/rxcui/${ing.rxcui}/allrelated.json`}>RxNorm (RxCUI {ing.rxcui})</Ext>
          {rx.fdaGenericApps ? <> and <Ext href="https://open.fda.gov/apis/drug/drugsfda/">openFDA Drugs@FDA</Ext></> : null}. Official label:{" "}
          <Ext href={`https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=${encodeURIComponent(ing.name)}`}>DailyMed</Ext>.
        </p>
      </div>

      {rx.forms.length > 0 && (
        <details className="card">
          <summary><b>Generic forms and strengths listed in RxNorm</b></summary>
          <ul className="to-list">{rx.forms.map((f) => <li key={f}>{f}</li>)}</ul>
        </details>
      )}

      {sameClass.length > 0 && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Other medicines in the same class</h3>
          {sameClass.map((c) => (
            <p key={c.id}><b>{c.name}</b> (WHO ATC class {c.id}): {c.members.join(", ")}.</p>
          ))}
          <p className="small muted" style={{ marginBottom: 0 }}>
            Medicines in the same class are not automatically interchangeable. Only your prescriber can decide if a switch is appropriate. Source: NLM RxClass (WHO ATC classification).
          </p>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cash prices from Mark Cuban Cost Plus Drug Co.</h3>
        {rx.costPlus && rx.costPlus.ok && rx.costPlus.rows.length > 0 ? (
          <>
            <div className="yt-wrap">
              <table className="yt to-table">
                <thead><tr><th scope="col">Medicine</th><th scope="col">Quantity</th><th scope="col">Medicine price</th><th scope="col">Pharmacy fee</th><th scope="col">Shipping</th><th scope="col">Total</th></tr></thead>
                <tbody>
                  {rx.costPlus.rows.map((r) => (
                    <tr key={r.name + r.strength + r.form}>
                      <th scope="row">{r.url ? <Ext href={r.url}>{r.name} {r.strength} {r.form}</Ext> : `${r.name} ${r.strength} ${r.form}`}{!r.inStock && <span className="small muted"> (out of stock)</span>}</th>
                      <td data-label="Quantity">{r.qty}</td><td data-label="Medicine price">${r.med}</td><td data-label="Pharmacy fee">${r.fee}</td><td data-label="Shipping">${r.ship}</td><td data-label="Total"><b>${r.total}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="small muted" style={{ marginBottom: 0 }}>
              Cash prices for Cost Plus Drugs&apos; mail-order pharmacy, from its public Pricing API. Quantity shown is the sample size the API prices. This is not
              insurance pricing and may not include tax. Confirm on costplusdrugs.com before ordering.
              {rx.costPlus.total > rx.costPlus.rows.length && ` Showing ${rx.costPlus.rows.length} of ${rx.costPlus.total}.`}
            </p>
          </>
        ) : rx.costPlus && rx.costPlus.corsBlocked ? (
          <p style={{ marginBottom: 0 }}>
            The Cost Plus Drugs pricing API does not allow this website to read prices in the browser, so live cash prices are not shown here.
            Open <Ext href={costPlusSearch}>Cost Plus Drugs for {ing.name}</Ext> to see their current published prices.
          </p>
        ) : rx.costPlus && !rx.costPlus.ok ? (
          <p style={{ marginBottom: 0 }}>The Cost Plus Drugs price service did not answer just now, so we aren&apos;t showing prices. Try again, or use the links below.</p>
        ) : (
          <p style={{ marginBottom: 0 }}>Cost Plus Drugs&apos; public price list has no match for {ing.name}. That usually means they don&apos;t carry it. Try the other price links below.</p>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Compare cash prices on other sites</h3>
        <p>These links open each site&apos;s own page for <b>{ing.name}</b>. We don&apos;t read or show their prices. Prices vary by pharmacy, dose and quantity.</p>
        <ul className="to-sites">
          {links.map((l) => (
            <li key={l.site}><Ext href={l.url}><b>{l.site}</b></Ext><span className="muted small"> {l.note}</span></li>
          ))}
        </ul>
        <p className="small muted" style={{ marginBottom: 0 }}>
          Tip: if you have insurance, ask your pharmacist for the cash price too and compare it with your copay.
        </p>
      </div>
    </div>
  );
}
