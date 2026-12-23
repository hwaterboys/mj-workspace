import Link from "next/link";
export default function NotFound() {
  return (<div className="wrap" style={{ padding: "64px 20px" }}><h1>Not found</h1><p>We couldn&apos;t find that page. <Link href="/">Pick a category</Link> or <Link href="/apps">browse everything we track</Link>.</p></div>);
}
