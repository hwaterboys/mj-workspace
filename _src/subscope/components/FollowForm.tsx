/** Email signup needs a server. Hidden on the static GitHub Pages copy. */
export default function FollowForm(_props: { apps?: unknown; defaultApp?: string; compact?: boolean }) {
  return (
    <p className="hint" style={{ margin: 0 }}>
      Email alerts are not available on this static copy of SubScope. Use the Atom feeds on the <a href="/subscriptionhiketracker/alerts/">alerts page</a> instead.
    </p>
  );
}
