import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import MissJournalFace, {
  type MissJournalRetryItemView,
} from "@/components/MissJournalFace";
import { CERTS } from "@/lib/certs";
import {
  MISS_JOURNAL_PRIVACY_PROMISE,
  MISS_JOURNAL_WARNING_SHORT,
  missJournalRetryState,
  type MissJournalEntry,
} from "@/lib/miss-journal";
import {
  loadOwnMissJournalEntries,
  missJournalUser,
} from "@/lib/miss-journal.server";
import { questionById } from "@/lib/questions";
import type { Question } from "@/lib/types";

export const metadata: Metadata = {
  title: "Mistake-to-Mastery — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * THE MISS JOURNAL FACE — /profile/miss-journal (Hour 111, ruled
 * whole Nov 3, 2026; a My Career sub-face under /profile, linked
 * from /profile's My Study section — no Lockdown change: it is a
 * profile sub-face, not a new door).
 *
 * PRIVACY ABSOLUTE is this face's whole shape: the page resolves
 * the session and loads ONLY the session owner's entries through
 * the one seam (lib/miss-journal.server.ts); there is no
 * parameter that can name another owner, no other audience, and
 * nothing rendered here is reported or aggregated anywhere. The
 * real-exam-content warning stands at the head of the face,
 * always (the practice-only fence's standing half).
 *
 * Item labels and retry re-presentations are derived HERE, on
 * the server, from the bank (questionById) — an entry stores a
 * question id, never a stem; the label is the item's cert +
 * domain, and the retry view (stem + options, the key revealed
 * only after the member commits, inside the island) is built
 * only for entries actually due.
 *
 * While migration 0065 is STAGED-NOT-APPLIED the production
 * store is unavailable and the face renders its honest
 * unavailable state — never an empty-journal impostor.
 */
export default function MissJournalPage() {
  // Sync shell (the estate's runtime-data page shape): every
  // data access happens inside the Suspense child.
  return (
    <div className="mbr">
      <Suspense
        fallback={
          <section>
            <p>Opening your journal…</p>
          </section>
        }
      >
        <JournalGate />
      </Suspense>
    </div>
  );
}

/** The keyed answer's text for the retry reveal — single, multi,
 *  and order items each read their own key shape. */
function keyedAnswerText(q: Question): string {
  if (q.type === "multi" && q.answerIndices) {
    return q.answerIndices.map((i) => q.options[i] ?? "").join(" · ");
  }
  if (q.type === "order" && q.correctOrder) {
    return q.correctOrder.map((i) => q.options[i] ?? "").join(" → ");
  }
  return q.options[q.answerIndex] ?? "";
}

function itemLabel(q: Question): string {
  return `${CERTS[q.cert].short} · ${q.domain}${q.subsection ? ` — ${q.subsection}` : ""}`;
}

async function JournalGate() {
  /* Request-time render: the seam reads the session cookie, and
     the journal is live state — never a snapshot. */
  await connection();
  const user = await missJournalUser();
  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>📓 Mistake-to-Mastery</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Your miss journal lives in your private account. Log in to open it.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/login">
              Log in
            </Link>
          </p>
        </div>
      </section>
    );
  }

  const entries = await loadOwnMissJournalEntries(user.id);
  if (entries === null) {
    return (
      <>
        <section>
          <p className="qotd-domain">My Career · Study</p>
          <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>📓 Mistake-to-Mastery</h1>
          <p className="lede" style={{ maxWidth: 680 }}>
            The journal isn&rsquo;t open yet — its store is staged with the launch set, so
            nothing can be read or recorded until it lands. Your practice sets are
            unaffected; entries open with the journal.
          </p>
        </section>
      </>
    );
  }

  const itemLabels: Record<string, string> = {};
  const retryItems: Record<string, MissJournalRetryItemView> = {};
  for (const e of entries as MissJournalEntry[]) {
    if (e.itemRef.kind !== "question") continue;
    const q = questionById(e.itemRef.questionId);
    if (!q) continue;
    itemLabels[e.itemRef.questionId] = itemLabel(q);
    if (missJournalRetryState(e) === "due") {
      retryItems[e.itemRef.questionId] = {
        label: itemLabel(q),
        stem: q.stem,
        options: q.options,
        correctText: keyedAnswerText(q),
      };
    }
  }

  return (
    <>
      <section>
        <p className="qotd-domain">My Career · Study</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>📓 Mistake-to-Mastery</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          What you missed, what you thought, where it went sideways — and one thing
          you&rsquo;ll do differently.
        </p>
        <p role="note" style={{ marginTop: 12, maxWidth: 680 }}>
          {MISS_JOURNAL_WARNING_SHORT} {MISS_JOURNAL_PRIVACY_PROMISE}
        </p>
        <p className="no-print" style={{ marginTop: 12 }}>
          <Link href="/profile/miss-journal/card">Print blank journal cards →</Link>
        </p>
      </section>
      <MissJournalFace entries={entries} itemLabels={itemLabels} retryItems={retryItems} />
    </>
  );
}
