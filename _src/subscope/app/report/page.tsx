import Link from "next/link";
export const metadata = { title: "Report a change" };

export default function Report() {
  return (
    <>
      <div className="page-head"><div className="wrap">
        <h1>Report a change</h1>
        <p className="muted">The report form needs a server and a moderation queue, so it is turned off on this static copy of SubScope.</p>
      </div></div>
      <div className="wrap" style={{ maxWidth: 820, padding: "28px 20px 56px" }}>
        <div className="card">
          <p style={{ marginTop: 0 }}>Nothing on this page submits a report. The sourced change log is still available from the home page and each service page.</p>
          <p style={{ marginBottom: 0 }}>See our <Link href="/about">verification rules</Link>.</p>
        </div>
      </div>
    </>
  );
}
