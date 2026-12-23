export const metadata = { title: "Unsubscribe", robots: { index: false } };

export default function Unsub() {
  return (
    <div className="wrap" style={{ maxWidth: 640, padding: "48px 20px" }}>
      <h1>Unsubscribe</h1>
      <p className="notice warn">Email alerts are not available on this static copy of SubScope, so there is nothing to unsubscribe from.</p>
    </div>
  );
}
