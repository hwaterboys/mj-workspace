import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
        404
      </p>
      <h1 className="font-display text-4xl mt-2">That page wandered off</h1>
      <p className="mt-3 text-ink-soft">
        The deal or category you wanted is not on the desk.
      </p>
      <Link
        href="/"
        className="inline-flex mt-6 rounded-full bg-ink text-paper px-5 py-2 text-sm"
      >
        Back to today&apos;s deals
      </Link>
    </div>
  );
}
