import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import {
  allSlots,
  flashcardsFor,
  normalizeBank,
  practiceSample,
  readMarkdownBody,
  slotById,
  type CanonicalItem,
} from "@/lib/canonical";
import CanonicalLessonReader from "@/components/CanonicalLessonReader";

export const dynamic = "force-static";

/** Track → canonical bank file (re-seated Dec 21–22, 2026). */
const BANK_BY_TRACK: Record<string, string> = {
  "Firefighter I": "ff1.json",
  "Firefighter II": "ff2.json",
  "EMT Basic": "emt.json",
  "NFPA Certified Fire Inspector": "cfi.json",
  "Driver/Operator": "driver-operator.json",
  "Fire Officer I": "fo1.json",
  "Fire Inspector I": "fi1.json",
  "Fire Inspector II (Flagship Academy)": "fi2.json",
  "HazMat Awareness": "hazmat-awareness.json",
  "HazMat Operations": "hazmat-operations.json",
  "HazMat Technician": "hazmat-technician.json",
};

/** HazMat Technician is development-only — practice is never served. */
const PRACTICE_HELD_TRACKS = new Set(["HazMat Technician"]);

function lessonItemIds(slotId: string): Set<string> | null {
  try {
    const csv = readFileSync(
      join(process.cwd(), "data/canonical/152-lesson-item-to-lesson-mapping.csv"),
      "utf8",
    );
    for (const line of csv.split("\n").slice(1)) {
      const cols = line.split(",");
      if (cols[2] === slotId) {
        const ids = (cols[9] ?? "").trim().split(/\s+/).filter(Boolean);
        return new Set(ids);
      }
    }
  } catch {
    return null;
  }
  return null;
}

function lessonItems(slotId: string, track: string): CanonicalItem[] {
  const bankFile = BANK_BY_TRACK[track];
  if (!bankFile) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(
      readFileSync(join(process.cwd(), "data/canonical/banks", bankFile), "utf8"),
    );
  } catch {
    return [];
  }
  const all = normalizeBank(raw);
  const ids = lessonItemIds(slotId);
  if (!ids) return [];
  return all.filter((i) => ids.has(i.id));
}

export function generateStaticParams() {
  return allSlots().map((s) => ({ lessonId: s.slot }));
}

export default async function AcademyLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const slot = slotById(lessonId);
  if (!slot) notFound();
  const body = readMarkdownBody(lessonId);
  const held = PRACTICE_HELD_TRACKS.has(slot.track);
  const items = held ? [] : lessonItems(lessonId, slot.track);
  const sample = practiceSample(items);
  const deck = flashcardsFor(items);
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: 24 }}>
      <p style={{ fontSize: 13, opacity: 0.75 }}>
        {slot.track} · Canonical registry: re-baselined Dec 21–22, 2026 ·
        lessons not yet SME-verified (0/152).
      </p>
      <CanonicalLessonReader
        title={slot.title}
        body={body}
        items={sample}
        deck={deck}
        practiceHeld={held}
      />
    </main>
  );
}
