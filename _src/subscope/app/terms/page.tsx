import Link from "next/link";
import Placeholder from "@/components/Placeholder";

export const metadata = { title: "Terms of use", description: "Terms for using SubScope, TradeOff and Deals." };

export default function Terms() {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <p className="crumbs">Legal</p>
        <h1>Terms of use</h1>
        <p className="muted">Effective date: <Placeholder>[EFFECTIVE DATE]</Placeholder>. This template should be reviewed by a lawyer before a public launch.</p>
      </div></div>
      <div className="wrap legal">
        <p>These terms govern your use of the SubScope website operated by <Placeholder>[BUSINESS NAME]</Placeholder>, <Placeholder>[MAILING ADDRESS]</Placeholder>. Contact: <Placeholder>[CONTACT EMAIL]</Placeholder>. By using the site you agree to these terms and to our <Link href="/privacy">privacy policy</Link>.</p>

        <h2>The service</h2>
        <p>SubScope publishes a sourced record of subscription and membership price changes and local price differences, TradeOff (information about prescription prices, assistance programs and medical bills) and Deals (listings and links to merchants), plus optional email alerts. We try to keep records accurate and sourced, but we do not guarantee that any price, record, program rule or deadline is accurate, complete or current. Check the linked source before you rely on it.</p>

        <h2>TradeOff is general information</h2>
        <p>TradeOff is <b>not medical, legal or financial advice</b>, and it does not replace your doctor, pharmacist, benefits counselor or attorney. Never start, stop or change a medicine because of something on this site; talk to your prescriber. Lists of programs you &ldquo;may qualify&rdquo; for are not eligibility decisions or promises of any benefit or saving. Each program decides who qualifies. Prices shown from third-party services are cash prices reported by that service at the time shown and may change.</p>

        <h2>Deals are samples for now</h2>
        <p>Listings in the Deals section are currently sample / example data. They are not live offers, and we are not a party to any purchase you make from a merchant. Offers are fulfilled by merchants, not by us, and we are not responsible for merchant shipping, returns, warranties or billing. Some links are affiliate links; see our <Link href="/disclosure">advertising disclosure</Link>.</p>

        <h2>Alerts, reports and submissions</h2>
        <p>Alert signups must use an email address you control, and you may be asked to confirm it. When you submit a report or a price, you confirm it is true to the best of your knowledge and that you may share the link or evidence you provide. You give us permission to review, edit, publish and keep the factual information you submit. You may not use the site to send spam, to automate form submissions, to scrape it in a way that burdens our systems, to try to access the admin area without authorization, or to interfere with security or rate limits.</p>

        <h2>Intellectual property</h2>
        <p>The SubScope name, design and original content belong to <Placeholder>[BUSINESS NAME]</Placeholder> or its licensors. Company names, logos and product descriptions belong to their owners and are used only to identify them. Facts we cite remain subject to their sources&apos; terms.</p>

        <h2>Disclaimers and liability</h2>
        <p>The site is provided &ldquo;as is.&rdquo; To the fullest extent allowed by law we disclaim warranties of accuracy, merchantability, fitness for a particular purpose and non-infringement. Our liability for claims arising out of the site is limited to the greater of ten dollars or the amount you paid us (if any) in the prior three months, except where the law does not allow that limit. SubScope is not affiliated with the companies it tracks or links to.</p>

        <h2>Changes and law</h2>
        <p>We may update these terms and will post a new effective date when we do. The site is operated from the United States. These terms are governed by the laws of the state in <Placeholder>[MAILING ADDRESS]</Placeholder>, without regard to conflict-of-law rules, unless a mandatory consumer law where you live says otherwise.</p>
      </div>
    </>
  );
}
