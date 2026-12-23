import type { Metadata } from "next";
import Link from "next/link";
import { allSlots } from "@/lib/canonical";

export const metadata: Metadata = {
  title: "Academies — The Prevention Desk",
  alternates: { canonical: "/academies" },
  description:
    "The 152-lesson academy register by track: every lesson slot, its title, and whether its body is seated.",
};

/**
 * Academies index (R3-3R cure, Dec 22, 2026): /academies previously
 * 404'd — only the per-lesson reader existed. Built from the slot
 * registry of record (lib/canonical allSlots), grouped by track;
 * a slot whose body is not seated says so on its face.
 */
export default function AcademiesIndexPage() {
  const slots = allSlots();
  const byTrack = new Map<string, typeof slots>();
  for (const s of slots) {
    const list = byTrack.get(s.track) ?? [];
    list.push(s);
    byTrack.set(s.track, list);
  }
  return (
    <main>
      <h1>Academies</h1>
      <p>
        The lesson register: {slots.length} lesson slots across {byTrack.size} tracks. A lesson
        marked <strong>body seated</strong> opens in the reader; a held slot names its state
        instead of dressing as content.
      </p>
      {[...byTrack.entries()].map(([track, list]) => (
        <section key={track}>
          <h2>
            {track} ({list.length})
          </h2>
          <ol>
            {list.map((s) => (
              <li key={s.slot}>
                <Link href={`/academies/${s.slot}`}>
                  {s.slot} — {s.title}
                </Link>{" "}
                · {s.bodySeated ? "body seated" : "body not seated — held slot"}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}
