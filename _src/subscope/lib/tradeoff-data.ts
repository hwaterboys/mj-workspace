// TradeOff: static, sourced facts. Nothing here is invented: every item carries a source URL.
export const POLL = {
  headline: "49% of U.S. adults made financial sacrifices to pay for health care",
  pct: "49%",
  people: "about 130 million people",
  period: "in the past 12 months",
  published: "December 2, 2026 (Gallup) and December 3, 2026 (West Health)",
  survey: "2026 West Health-Gallup State of the States study: 21,772 U.S. adults aged 18+, surveyed May 18 to July 5, 2026; margin of error ±1.2 points nationally",
  sacrifices: [
    { label: "Used savings or retirement funds", pct: 33 },
    { label: "Cut back on food or groceries", pct: 29 },
    { label: "Cut back on driving, gas or transportation", pct: 28 },
    { label: "Paid bills late (rent, mortgage, utilities or credit cards)", pct: 21 },
    { label: "Cut back on utilities", pct: 17 },
  ],
  twoOrMore: 34,
  gallupUrl: "https://news.gallup.com/poll/716420/healthcare-costs-force-one-three-americans-skip-needed-care.aspx",
  westHealthUrl: "https://westhealth.org/news/one-in-three-americans-skip-needed-healthcare-as-costs-force-millions-to-cut-back-on-basic-necessities/",
};

// 2026 HHS poverty guidelines (annual income). Source: ASPE / Federal Register notice of Jan 15, 2026.
export const FPG_SOURCE = "https://aspe.hhs.gov/poverty-guidelines";
export const FPG_FR = "https://www.federalregister.gov/documents/2026/01/15/2026-00755/annual-update-of-the-hhs-poverty-guidelines";
export const FPG = {
  contiguous: { base: [15960, 21640, 27320, 33000, 38680, 44360, 50040, 55720], extra: 5680, label: "the 48 contiguous states and D.C." },
  AK: { base: [19950, 27050, 34150, 41250, 48350, 55450, 62550, 69650], extra: 7100, label: "Alaska" },
  HI: { base: [18360, 24890, 31420, 37950, 44480, 51010, 57540, 64070], extra: 6530, label: "Hawaii" },
} as const;

export function fpgFor(size: number, state: string) {
  const t = state === "AK" ? FPG.AK : state === "HI" ? FPG.HI : FPG.contiguous;
  const n = Math.max(1, Math.floor(size));
  const amount = n <= 8 ? t.base[n - 1] : t.base[7] + (n - 8) * t.extra;
  return { amount, region: t.label };
}

// The only income cutoff we use: Medicare Extra Help is limited to income below 150% of the poverty level
// (Medicare.gov lists the 2026 limits as $23,940 single / $32,460 couple, which is 150% of the guideline).
export const EXTRA_HELP_PCT = 150;
export const EXTRA_HELP_SOURCE = "https://www.medicare.gov/basics/costs/help/drug-costs";

export const STATES: [string, string][] = [
  ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],
];

export type Ins = "none" | "medicare" | "medicaid" | "employer_aca";
export type Profile = { size: number; income: number | null; ins: Ins; state: string; age65: boolean };
export type Link = { label: string; url: string };
export type Program = {
  id: string;
  name: string;
  what: string;
  limits: string;
  links: Link[];
  /** returns null if not relevant, otherwise "first" (check first) or "also" */
  rel: (p: Profile, pctFpg: number | null) => "first" | "also" | null;
};

const medicare = (p: Profile) => p.ins === "medicare";
const olderOrMedicare = (p: Profile) => p.ins === "medicare" || p.age65;
const lowForExtraHelp = (pct: number | null) => pct === null || pct <= EXTRA_HELP_PCT;

export const PROGRAMS: Program[] = [
  {
    id: "extra-help",
    name: "Medicare Extra Help (Part D Low-Income Subsidy)",
    what: "Helps people with Medicare pay Part D drug plan premiums, deductibles and copays.",
    limits: "Medicare.gov lists 2026 limits of income under 150% of the poverty level plus a resource limit. Not everything counts as income. Apply through Social Security.",
    links: [
      { label: "Medicare.gov: Help with drug costs (2026 limits)", url: "https://www.medicare.gov/basics/costs/help/drug-costs" },
      { label: "Apply at SSA.gov", url: "https://www.ssa.gov/medicare/part-d-extra-help" },
    ],
    rel: (p, pct) => (medicare(p) ? (lowForExtraHelp(pct) ? "first" : "also") : p.age65 ? "also" : null),
  },
  {
    id: "msp",
    name: "Medicare Savings Programs",
    what: "State programs that may pay some or all of your Medicare premiums, and sometimes deductibles and copays. Enrolling can also qualify you for Extra Help.",
    limits: "Income and resource limits are set by each state. Apply through your state Medicaid office.",
    links: [{ label: "Medicare.gov: Medicare Savings Programs", url: "https://www.medicare.gov/basics/costs/help/medicare-savings-programs" }],
    rel: (p, pct) => (medicare(p) ? (lowForExtraHelp(pct) ? "first" : "also") : p.age65 ? "also" : null),
  },
  {
    id: "spap",
    name: "State Pharmaceutical Assistance Programs (SPAPs)",
    what: "Some states run programs that help residents with Medicare pay for prescription drugs.",
    limits: "Only some states have one. Eligibility, income limits and benefits vary by state, so check your own state or ask your SHIP counselor.",
    links: [
      { label: "Medicare Interactive: SPAP basics", url: "https://www.medicareinteractive.org/understanding-medicare/cost-saving-programs/state-pharmaceutical-assistance-programs-spaps/spap-basics" },
      { label: "Find your State Health Insurance Assistance Program (SHIP)", url: "https://www.shiphelp.org/" },
    ],
    rel: (p) => (olderOrMedicare(p) ? "also" : null),
  },
  {
    id: "ship",
    name: "Free Medicare counseling (SHIP)",
    what: "Your State Health Insurance Assistance Program offers free, one-on-one help comparing Medicare coverage and finding savings programs.",
    limits: "Run by each state. Counselors can explain your state's programs.",
    links: [{ label: "SHIP locator", url: "https://www.shiphelp.org/" }],
    rel: (p) => (olderOrMedicare(p) ? "also" : null),
  },
  {
    id: "rx-payment-plan",
    name: "Medicare Prescription Payment Plan",
    what: "Lets people with a Medicare drug plan spread out-of-pocket drug costs across the year in monthly payments instead of paying at the pharmacy counter.",
    limits: "Offered through your Medicare drug plan. Ask your plan how to opt in.",
    links: [{ label: "Medicare.gov: Prescription Payment Plan", url: "https://www.medicare.gov/prescription-payment-plan" }],
    rel: (p) => (medicare(p) ? "also" : null),
  },
  {
    id: "medicaid-chip",
    name: "Medicaid and CHIP",
    what: "Low-cost or free coverage for people with limited income, and for children and some pregnant people at higher incomes.",
    limits: "Eligibility depends on your state, income, household and age. Apply any time of year through your state or HealthCare.gov.",
    links: [{ label: "HealthCare.gov: Medicaid & CHIP coverage", url: "https://www.healthcare.gov/medicaid-chip/getting-medicaid-chip/" }],
    rel: (p) => (p.ins === "none" ? "first" : p.ins === "employer_aca" || p.ins === "medicare" ? "also" : null),
  },
  {
    id: "marketplace",
    name: "HealthCare.gov Marketplace savings",
    what: "If you have no coverage, or a plan that costs too much, you may be able to get a Marketplace plan with lower premiums or lower out-of-pocket costs.",
    limits: "Savings depend on income and household size, and you generally need an enrollment period or a qualifying life event.",
    links: [{ label: "HealthCare.gov: ways to lower your costs", url: "https://www.healthcare.gov/lower-costs/" }],
    rel: (p) => (p.ins === "none" && !p.age65 ? "first" : p.ins === "employer_aca" ? "also" : null),
  },
  {
    id: "chc",
    name: "Community health centers (sliding fee scale)",
    what: "Federally funded health centers offer care on a sliding fee scale based on income, whether or not you have insurance.",
    limits: "Fees are set by each health center. Many have their own pharmacy programs.",
    links: [{ label: "HRSA: Find a health center", url: "https://findahealthcenter.hrsa.gov/" }],
    rel: (p) => (p.ins === "none" ? "first" : "also"),
  },
  {
    id: "pap",
    name: "Manufacturer patient assistance programs",
    what: "Drug makers run programs that give free or low-cost medicine to people who meet their rules. NeedyMeds and RxAssist are free directories that list them.",
    limits: "Each program sets its own income, insurance and drug rules. You usually apply with your prescriber.",
    links: [
      { label: "NeedyMeds", url: "https://www.needymeds.org/" },
      { label: "RxAssist", url: "https://www.rxassist.org/" },
    ],
    rel: (p) => (p.ins === "none" ? "first" : "also"),
  },
  {
    id: "foundations",
    name: "Copay and cost-sharing foundations",
    what: "Nonprofits that may help insured patients with copays, deductibles and premiums for specific conditions.",
    limits: "Funds are condition-specific and can open and close, so check current availability for your diagnosis.",
    links: [
      { label: "PAN Foundation", url: "https://www.panfoundation.org/" },
      { label: "HealthWell Foundation", url: "https://www.healthwellfoundation.org/" },
      { label: "Patient Advocate Foundation", url: "https://www.patientadvocate.org/" },
    ],
    rel: (p) => (p.ins === "none" ? "also" : "first"),
  },
  {
    id: "charity-care",
    name: "Hospital charity care (financial assistance policy)",
    what: "Tax-exempt hospitals must have a written financial assistance policy that explains who can get free or discounted care and how to apply. It can apply even if you have insurance.",
    limits: "Each hospital sets its own criteria, and the policy may not cover every doctor who bills you. Ask for the policy and the list of covered providers.",
    links: [
      { label: "IRS: Section 501(r)(4) financial assistance policies", url: "https://www.irs.gov/charities-non-profits/financial-assistance-policy-and-emergency-medical-care-policy-section-501r4" },
      { label: "CFPB: Is there financial help for my medical bills?", url: "https://www.consumerfinance.gov/ask-cfpb/is-there-financial-help-for-my-medical-bills-en-2124/" },
    ],
    rel: (p) => (p.ins === "none" || p.ins === "employer_aca" ? "first" : "also"),
  },
  {
    id: "nsa-gfe",
    name: "No Surprises Act and Good Faith Estimates",
    what: "If you don't use insurance, providers usually must give you a good faith estimate of costs when you ask or schedule 3+ business days ahead. If you do use insurance, the law protects you from some surprise out-of-network bills.",
    limits: "Rules differ by type of care and provider. CMS explains your rights and what to do if a bill doesn't match.",
    links: [
      { label: "CMS: Medical bill rights", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights" },
      { label: "CMS: No Surprise Billing", url: "https://www.cms.gov/nosurprises" },
    ],
    rel: (p) => (p.ins === "none" || p.ins === "employer_aca" ? "first" : "also"),
  },
  {
    id: "price-transparency",
    name: "Hospital price transparency tools",
    what: "Under federal Hospital Price Transparency rules, hospitals must make their standard charges available to the public, so you can compare prices.",
    limits: "Each hospital posts its own information. CMS explains how to look it up.",
    links: [{ label: "CMS: Hospital price transparency for consumers", url: "https://www.cms.gov/priorities/key-initiatives/hospital-price-transparency/consumers" }],
    rel: () => "also",
  },
];

export type Tip = { title: string; body: string; sources: Link[] };
export const TIPS: Tip[] = [
  {
    title: "1. Ask for an itemized bill and check it",
    body: "Before you pay, ask the billing office for a detailed list of every charge. Compare it with your insurer's Explanation of Benefits and look for duplicate, missing or wrong charges. Do this quickly so you can avoid late fees.",
    sources: [
      { label: "CFPB: What should I do if I can't pay a medical bill?", url: "https://www.consumerfinance.gov/ask-cfpb/what-should-i-do-if-i-cant-pay-a-medical-bill-en-2125/" },
      { label: "CMS: Talk to your provider about your medical bill", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/talk-your-provider-about-bill" },
    ],
  },
  {
    title: "2. Ask about financial assistance (charity care) before you agree to pay",
    body: "Ask for the hospital's financial assistance policy and an application. Notify any debt collector that you are applying and ask them to pause collection. A medical credit card or payment plan can make it harder to get assistance later, so ask about assistance first.",
    sources: [
      { label: "CFPB: Is there financial help for my medical bills?", url: "https://www.consumerfinance.gov/ask-cfpb/is-there-financial-help-for-my-medical-bills-en-2124/" },
      { label: "CFPB: Medical credit cards and payment plans", url: "https://www.consumerfinance.gov/ask-cfpb/what-should-i-know-about-medical-credit-cards-and-payment-plans-for-medical-bills-en-1827/" },
      { label: "KFF Health News: 5 tips for using hospital charity care", url: "https://kffhealthnews.org/health-care-costs/how-to-crush-medical-debt-5-tips-for-using-hospital-charity-care/" },
    ],
  },
  {
    title: "3. Negotiate a lower amount or a cash discount",
    body: "Providers may negotiate. Ask for the rate people with insurance get, or whether they offer a cash or prompt-payment discount, and mention the prices you found when you compared. The total may be lower if you pay the whole amount up front.",
    sources: [
      { label: "CFPB: Avoiding medical debt (Your Money, Your Goals)", url: "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_avoiding_medical_debt_handout_2018-11.pdf" },
      { label: "CMS: Talk to your provider about your medical bill", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/talk-your-provider-about-bill" },
    ],
  },
  {
    title: "4. Set up a payment plan you can afford",
    body: "If you still owe something, ask for an interest-free repayment plan. Get it in writing, ask for monthly statements, and ask that the account stay with the provider instead of going to a collection agency.",
    sources: [
      { label: "CFPB: Avoiding medical debt (Your Money, Your Goals)", url: "https://files.consumerfinance.gov/f/documents/cfpb_your-money-your-goals_avoiding_medical_debt_handout_2018-11.pdf" },
      { label: "CFPB: What should I do if I can't pay a medical bill?", url: "https://www.consumerfinance.gov/ask-cfpb/what-should-i-do-if-i-cant-pay-a-medical-bill-en-2125/" },
    ],
  },
  {
    title: "5. Compare prices and use your estimate rights",
    body: "Hospitals must post their standard charges. Look up your hospital's, or call nearby facilities and ask what they charge for each billing code. If you don't use insurance, ask for a good faith estimate before scheduled care.",
    sources: [
      { label: "CMS: Medical bill rights", url: "https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights" },
      { label: "CMS: Hospital price transparency", url: "https://www.cms.gov/priorities/key-initiatives/hospital-price-transparency/consumers" },
    ],
  },
];
