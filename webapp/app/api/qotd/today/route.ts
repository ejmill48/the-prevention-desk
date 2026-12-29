import { connection, NextResponse } from "next/server";
import { qotdToday, qotdDayNumber } from "@/lib/questions";
import { bankLabel } from "@/lib/certs";
import { cleanCitation, stripFlagText } from "@/lib/citation";
import { getQotdExplanation } from "@/lib/tutor/cache";
import { getTutorStore } from "@/lib/tutor/store";
import { dualUnitize } from "@/lib/tutor/units";
import type { CertSlug } from "@/lib/types";

/**
 * Today's Daily Size-Up, in the app pool's wire shape (Security F3
 * remedy, Oct 17, 2026).
 *
 * Public by design: the QOTD is the Desk's daily public question — the
 * same question, with its answer and rationale, is published on every
 * surface each day. The static app used to compute it from a plaintext
 * 480-question pool file; that pool is paid-bank data en masse and now
 * ships encrypted, so the app carries only the bake day's item and asks
 * this route for the current day's when its baked item goes stale.
 *
 * The pick uses the canonical qotdToday() — the same algorithm (and pool)
 * as qotd_pool.py and the landing page, so every surface serves the same
 * question on the same day. `await connection()` keeps the answer
 * request-time (never frozen at build); the short public cache lets a
 * CDN hold the day's item for a few minutes.
 */
const EMOJI: Record<CertSlug, string> = {
  ff1: "🚒",
  emt: "🚑",
  ff2: "🧑‍🚒",
  fi1: "🔰",
  fi2: "🏆",
  cfi: "📏",
};

export async function GET() {
  await connection();
  const q = qotdToday();
  // The tutor's cached explanation of today's question, when one exists
  // (Tutor-in-App, Oct 17, 2026): the app shows visitors this same cached
  // explanation and keeps it on-device for offline reading. READ-ONLY —
  // generation stays with ensureQotdExplanation on page renders; this
  // route never triggers a provider call, and a missing row is simply
  // null (the app falls back to the question's own CODE CHECK rationale).
  const store = getTutorStore();
  const qotdRow = store
    ? await getQotdExplanation(store, q.id).catch(() => null)
    : null;
  return NextResponse.json(
    {
      day: qotdDayNumber(),
      item: {
        c: q.cert,
        cn: bankLabel(q.cert),
        e: EMOJI[q.cert],
        q: stripFlagText(q.stem),
        o: q.options,
        a: q.answerIndex,
        n: stripFlagText(q.explanation),
        cite: cleanCitation(q.citation) ?? "",
      },
      tutor: qotdRow
        ? {
            // FORK-2 item (4): dual units at serve time, as on the web.
            explanation: dualUnitize(qotdRow.explanation),
            citation: cleanCitation(qotdRow.citation),
          }
        : null,
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
