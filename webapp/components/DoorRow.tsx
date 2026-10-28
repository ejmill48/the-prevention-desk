import Link from "next/link";

/**
 * DoorRow — the ONE in-page door-index component (Organization Pass,
 * Oct 21, 2026; the Oct 19 Doors-Not-Scrolls one-component rule, P10/P13).
 * A compact row of named door chips under a page's H1/intro: every chip is
 * a fragment door to a section id on the same page, labeled with the
 * destination's own printed name. No surface invents its own strip.
 * Fragment integrity is part of the component's contract: every href here
 * must resolve to exactly one element id on the rendered page (P13).
 */
export default function DoorRow({
  doors,
  label = "On this page",
}: {
  doors: { href: string; label: string }[];
  label?: string;
}) {
  return (
    <nav className="doorrow" aria-label={label}>
      {doors.map((d) => (
        <Link key={d.href} className="doorchip" href={d.href}>
          {d.label}
        </Link>
      ))}
    </nav>
  );
}
