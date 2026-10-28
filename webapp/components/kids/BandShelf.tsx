"use client";

import Link from "next/link";
import {
  BAND_C_HONEST_LABEL,
  KIDS_BANDS,
  shelfEntriesFor,
} from "@/lib/kids-bands";
import { useKidsBand } from "@/components/kids/useKidsBand";

/**
 * The band-default shelf — Junior Fire Academy Stage 1
 * (design §2.2 "band defaults, not band walls" + §7). When a
 * grown-up has selected a band on this device, the room opens to
 * that band's shelf: its doors presented first, each carrying the
 * band's mode where the design differentiates one, and the two
 * hard rules applied by absence (Junior Fire Inspector is simply
 * not a Band A door; Lesson 5's door is annotated with its
 * precursor form).
 *
 * When NO band is selected this renders nothing at all — the
 * guest room is byte-for-byte the room as built, and stays so.
 * The shelf never removes a door from the room: the full
 * navigation below it is untouched in every band state.
 */
export default function BandShelf() {
  const { band, loaded } = useKidsBand();
  if (!loaded || !band) return null;

  const def = KIDS_BANDS.find((b) => b.id === band);
  const entries = shelfEntriesFor(band);

  return (
    <section aria-label={`Start here for Band ${band}`} className="kids-band-shelf">
      <h2>
        {band === "A" ? "🧒" : band === "B" ? "🎓" : "🧭"} Start here — Band {band} ·{" "}
        {def?.name} ({def?.ages})
      </h2>
      <p className="kids-band-shelf-intro">
        A grown-up chose this band on this device, so these doors come
        first. The whole room is still open below — a band is a
        starting shelf, never a locked door.
      </p>
      {band === "C" && (
        <p className="kids-band-note-inline" role="note">
          {BAND_C_HONEST_LABEL}
        </p>
      )}
      <div className="kids-nav-grid">
        {entries.map((e) => (
          <Link key={e.id} className="kids-nav-card" href={e.href}>
            <span className="kids-nav-emoji" aria-hidden="true">{e.emoji ?? "⭐"}</span>
            <span className="kids-nav-title">{shelfTitle(e.id, e.title)}</span>
            <span className="kids-nav-blurb">{shelfBlurb(e.id, band, e.modes?.[band])}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function shelfTitle(id: string, title: string): string {
  switch (id) {
    case "lessons-hub":
      return "Fire Safety Academy Lessons";
    case "stories-hub":
      return "Safety Stories";
    case "coloring-station":
      return "Coloring Station";
    case "station-tour":
      return "Explore the Fire Station";
    case "escape-plan-builder":
      return "Family Escape Plan";
    case "passport":
      return "Junior Firefighter Passport";
    case "certificate":
      return "Finish & Print a Certificate";
    case "meet-the-crew":
      return "Meet the Crew";
    default:
      return title;
  }
}

function shelfBlurb(id: string, band: string, mode?: string): string {
  if (id === "lessons-hub" && band === "A") {
    return "Listen and read along with a grown-up — no review questions in this band, and Lesson 5 (Call 911) comes in its youngest form: get out first, tell a grown-up.";
  }
  /* Family language only on this shelf: two map modes carry
     design references for the record (coloring's Stage 4 note,
     the Inspector's fit note) — those stay in the data file and
     are never printed to a family. */
  if (id === "coloring-station") {
    return "Color on screen, or print a sheet for crayons — all twenty Academy sheets.";
  }
  if (id === "game-junior-inspector") {
    return "Work Inspector Ember's checklist in a kitchen and a classroom, and check off every hazard you find.";
  }
  if (mode) return mode;
  switch (id) {
    case "lessons-hub":
      return "Short lessons with the crew, one safety idea at a time.";
    case "stories-hub":
      return "Stories about the crew and the safety ideas they practice.";
    case "coloring-station":
      return "Color on screen, or print a sheet for crayons.";
    case "station-tour":
      return "A tour of the station, room by room, with the crew.";
    case "escape-plan-builder":
      return "Build your family's escape plan together and print it for the fridge.";
    case "passport":
      return "Collect a stamp for every activity you finish.";
    case "certificate":
      return "Print the Academy participation certificate.";
    case "meet-the-crew":
      return "Captain Blaze, Rescue, Inspector Ember, Medic Max, and The Rookie.";
    default:
      return "";
  }
}
