import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";
import { qotdToday, sampleFor } from "@/lib/questions";
import { stripFlagText } from "@/lib/citation";
import { bankLabel, CERT_ORDER, CERTS } from "@/lib/certs";
import { dbBoardForDay, dbDayLabel, dbDayNumber } from "@/lib/dailyboard";
import StationDisplay, { type StationPanel } from "@/components/StationDisplay";

/**
 * STATION MODE — the crew-room display posture (Three Features Web
 * Scope §2, seat-approved Nov 1, 2026; decision D-2 as scoped).
 *
 * What it is: a display posture, not a platform and not a member
 * face. A station-house screen opens this route and the day's
 * training cycles in big type: Today's Question, the day's Line-Up
 * items, and drill prompts drawn from the fixed Free Sample Pack.
 * There is no sign-in on this face, and the posture claims NO
 * platform abilities — no offline sync, no secure storage, no
 * background anything; the native build's platform limbs are never
 * read onto this web face (the divergence is of record in the
 * scope).
 *
 * What it serves — the FREE LAYER ONLY, stripped server-side before
 * anything serializes to the client:
 *  - Today's Question in the /qotd face's public form exactly
 *    (domain, stem, read-only options) — the same lib/questions
 *    .qotdToday() selection the Board reads; no key, no explanation,
 *    no citation.
 *  - The day's Daily Line-Up board per certification as a DISPLAY
 *    CARD: the board's item names, deterministically shuffled,
 *    WITHOUT the partition — no group titles, no rules, no
 *    citations, no decoy marks. The DailyBoardGame component is an
 *    interaction engine (tap-to-sort play state, localStorage
 *    resume); it is deliberately NOT mounted here. The crew sorts
 *    the items aloud; the playable board, with its rules, stays on
 *    /daily-board behind its own gates.
 *  - Drill cards drawn from the free sample machinery — the pinned
 *    Free Sample Pack (lib/questions.sampleFor, the Quick 10
 *    window's source) — reduced to stem + section (domain) only:
 *    no options, no key, no explanation, no citation. The answer
 *    and its why live in the practice banks on the crew's own
 *    devices; this screen only asks.
 * PLUS material, archive boards, and member data are never read by
 * this route, so they can never render in this posture.
 *
 * Persistence: none, by construction. This route writes nothing —
 * no attempt, no record, no cookie of its own; the display
 * component holds only in-mount state and writes no storage.
 * Leaving the route leaves nothing behind.
 *
 * Gate posture: this exact route name stands in GATE_PUBLIC_PATHS
 * (lib/film.ts), the /corrections pattern — the content it shows is
 * the free layer, so a signed-out house screen can open it.
 * Indexing follows the free-door posture (noindex) until the launch
 * sitting flips it as one decision, as with /quick-10.
 */
export const metadata: Metadata = {
  title: "Station Mode — The Prevention Desk",
  alternates: { canonical: "/station" },
  description:
    "The crew-room display: today's question, today's Line-Up items, and drill prompts drawn from the fixed Free Sample Pack — big type for the house screen. No sign-in, nothing recorded.",
  robots: { index: false, follow: false },
};

/** Deterministic shuffle (FNV seed + xorshift, the Line-Up engine's
 *  own arithmetic) — the same display order all day, for every
 *  screen, with no per-visitor draw. */
function shuffled(items: string[], seedText: string): string[] {
  let h = 0x811c9dc5;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let s = h >>> 0 || 1;
  const rnd = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildPanels(): StationPanel[] {
  const panels: StationPanel[] = [];

  const raw = qotdToday();
  panels.push({
    kind: "question",
    label: `Today's Question — from the ${bankLabel(raw.cert)} bank`,
    domain: raw.domain,
    stem: stripFlagText(raw.stem),
    options: [...raw.options],
  });

  const today = dbDayNumber();
  for (const cert of CERT_ORDER) {
    const board = dbBoardForDay(cert, today);
    const items = shuffled(
      [
        ...board.groups.flatMap((g) => g.items),
        ...board.decoys.map((d) => d.item),
      ],
      `station-lineup-${today}-${cert}`,
    );
    panels.push({ kind: "lineup", certName: CERTS[cert].name, items });
    for (const q of sampleFor(cert, 10).slice(0, 2)) {
      panels.push({
        kind: "drill",
        certName: bankLabel(cert),
        domain: q.domain,
        stem: stripFlagText(q.stem),
      });
    }
  }
  return panels;
}

export default function StationPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — setting up the house screen…</p>}>
        <StationFace />
      </Suspense>
    </section>
  );
}

async function StationFace() {
  await connection();
  (await cookies()).get(GATE_COOKIE); // B-0b (Nov 8, 2026): the gate-cookie read makes this response per-request — see the wrapper note in app/pricing/page.tsx
  const today = dbDayNumber();
  return (
    <StationDisplay panels={buildPanels()} dayLabel={dbDayLabel(today)} />
  );
}
