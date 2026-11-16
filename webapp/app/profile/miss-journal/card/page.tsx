import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import PrintButton from "@/components/PrintButton";
import { CERTS } from "@/lib/certs";
import {
  MISS_CAUSES,
  groupMissJournalSessions,
  missJournalDateLabel,
  type MissJournalEntry,
  type MissJournalSession,
} from "@/lib/miss-journal";
import {
  loadOwnMissJournalEntries,
  missJournalUser,
} from "@/lib/miss-journal.server";
import { questionById } from "@/lib/questions";
import type { GradeMode } from "@/lib/types";

export const metadata: Metadata = {
  title: "Mistake-to-Mastery Card — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * THE PRINTABLE MISS JOURNAL CARD — /profile/miss-journal/card
 * (Hour 111; the journal's Shape 1, the paper twin of the
 * in-product journal). One card = one practice session: the
 * session's date + cert header, up to three entries × the five
 * labeled fields, and the retry instruction as the footer.
 *
 *   ?session=<id> → that session's card, filled from the owner's
 *     own entries. A foreign or unknown id answers the same
 *     not-in-your-journal state as a missing one — existence is
 *     never leaked across owners (the seam loads only the
 *     owner's rows; the lookup happens inside them).
 *   no parameter → three BLANK cards: ruled writing areas under
 *     the same five labels, with the ruled cause list as a
 *     check-off column — the paper journal for members who work
 *     on paper first.
 *
 * Print runs through the estate's print idiom (PrintButton;
 * globals.css already keeps .btn / .no-print off the sheet).
 * The same privacy wall as the face: session-gated, owner-only.
 */

const MODE_LABEL: Record<GradeMode, string> = {
  sample: "Sample set",
  system: "Exam System",
  sim: "Timed Run",
  simtaste: "Timed Run — taste",
  cite: "Code-Lookup Timed Run",
  inspection: "Walk the Inspection",
};

const RETRY_FOOTER =
  "Bring this card back in two days: cover the answers, work each miss from memory, then check yourself and mark it in your journal — held, or still shaky.";

export default function MissJournalCardPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return (
    <div className="mbr">
      <Suspense
        fallback={
          <section>
            <p>Preparing the card…</p>
          </section>
        }
      >
        <CardGate searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CardGate({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  await connection();
  const user = await missJournalUser();
  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>📓 Mistake-to-Mastery Card</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            The journal card lives in your private account. Log in to print it.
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

  const { session: sessionId } = await searchParams;

  if (!sessionId) {
    return (
      <>
        <section>
          <p className="no-print" style={{ marginBottom: 12 }}>
            <Link href="/profile/miss-journal">← Back to Mistake-to-Mastery</Link>
          </p>
          <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>📓 Mistake-to-Mastery — blank cards</h1>
          <p className="no-print" style={{ maxWidth: 680 }}>
            Three blank session cards. Fill one in by hand right after a practice set —
            three misses to a session, no more — then key it into your journal when
            you&rsquo;re back at a screen.
          </p>
          <p className="no-print" style={{ marginTop: 12 }}>
            <PrintButton />
          </p>
        </section>
        {[0, 1, 2].map((i) => (
          <BlankCard key={i} />
        ))}
      </>
    );
  }

  const entries = await loadOwnMissJournalEntries(user.id);
  if (entries === null) {
    return (
      <section>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>📓 Mistake-to-Mastery Card</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          The journal isn&rsquo;t open yet — its store is staged with the launch set, so
          the card can&rsquo;t be filled until it lands.
        </p>
      </section>
    );
  }
  const session = groupMissJournalSessions(entries).find((s) => s.sessionId === sessionId);
  if (!session) {
    return (
      <section>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>📓 Mistake-to-Mastery Card</h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          That session isn&rsquo;t in your journal.
        </p>
        <p className="no-print" style={{ marginTop: 12 }}>
          <Link href="/profile/miss-journal">← Back to Mistake-to-Mastery</Link>
        </p>
      </section>
    );
  }

  return (
    <>
      <section>
        <p className="no-print" style={{ marginBottom: 12 }}>
          <Link href="/profile/miss-journal">← Back to Mistake-to-Mastery</Link>
        </p>
        <p className="no-print" style={{ marginTop: 4 }}>
          <PrintButton />
        </p>
      </section>
      <FilledCard session={session} />
    </>
  );
}

/* The cards -------------------------------------------------------------------- */

function CardShell({
  header,
  children,
}: {
  header: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card" style={{ marginTop: 18, breakInside: "avoid" }}>
      <span className="status">📓 Mistake-to-Mastery — {header}</span>
      {children}
      <p className="cite" style={{ marginTop: 14, borderTop: "1px solid var(--line, #ddd)", paddingTop: 8 }}>
        {RETRY_FOOTER}
      </p>
    </div>
  );
}

function RuledArea({ label }: { label: string }) {
  return (
    <div style={{ marginTop: 10 }}>
      <p className="cite">{label}</p>
      <div
        aria-hidden="true"
        style={{
          border: "1px solid var(--line, #bbb)",
          borderRadius: 4,
          minHeight: 44,
          marginTop: 4,
        }}
      />
    </div>
  );
}

function BlankCard() {
  return (
    <CardShell header="practice session card">
      <p style={{ marginTop: 8 }} className="cite">
        Date: ____________ · Track: ____________ · Set: ____________
      </p>
      {[1, 2, 3].map((n) => (
        <div key={n} style={{ marginTop: 14 }}>
          <p>
            <b>Miss {n}</b>
          </p>
          <RuledArea label="What I missed" />
          <RuledArea label="What I thought" />
          <div style={{ marginTop: 10 }}>
            <p className="cite">Where it went sideways — check one</p>
            <ul style={{ listStyle: "none", marginLeft: 4, marginTop: 4 }}>
              {MISS_CAUSES.map((c) => (
                <li key={c.id}>☐ {c.label}</li>
              ))}
            </ul>
          </div>
          <RuledArea label="The two things I mixed up (pair misses only)" />
          <RuledArea label="One thing I'll do differently" />
        </div>
      ))}
    </CardShell>
  );
}

function FilledCard({ session }: { session: MissJournalSession }) {
  return (
    <CardShell
      header={`${missJournalDateLabel(session.startedAt)} — ${CERTS[session.cert].short} · ${MODE_LABEL[session.mode]}`}
    >
      {session.entries.map((e, i) => (
        <FilledEntry key={e.id} entry={e} n={i + 1} />
      ))}
    </CardShell>
  );
}

function FilledEntry({ entry, n }: { entry: MissJournalEntry; n: number }) {
  const missed =
    entry.itemRef.kind === "topic"
      ? entry.itemRef.text
      : (() => {
          const q = questionById(entry.itemRef.kind === "question" ? entry.itemRef.questionId : "");
          return q
            ? `${CERTS[q.cert].short} · ${q.domain}${q.subsection ? ` — ${q.subsection}` : ""}`
            : "A question from this set";
        })();
  return (
    <div style={{ marginTop: 14 }}>
      <p>
        <b>Miss {n}</b>
      </p>
      <p style={{ marginTop: 6 }}>
        <span className="cite">What I missed:</span> {missed}
      </p>
      <p style={{ marginTop: 4 }}>
        <span className="cite">What I thought:</span> {entry.thought}
      </p>
      <p style={{ marginTop: 4 }}>
        <span className="cite">Where it went sideways:</span> ☑ <b>{entry.causeLabel}</b>
      </p>
      {entry.pairA !== null && entry.pairB !== null && (
        <p style={{ marginTop: 4 }}>
          <span className="cite">The two things I mixed up:</span> {entry.pairA} ↔ {entry.pairB}
        </p>
      )}
      <p style={{ marginTop: 4 }}>
        <span className="cite">One thing I&rsquo;ll do differently:</span> {entry.fix}
      </p>
    </div>
  );
}
