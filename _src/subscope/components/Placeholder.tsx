/** Marks a value the site owner must fill in before launch, e.g. [BUSINESS NAME]. */
export default function Placeholder({ children }: { children: string }) {
  return <span className="placeholder">{children}</span>;
}
