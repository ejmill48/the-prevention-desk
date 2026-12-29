import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getServerAccess } from "@/lib/entitlements.server";
import { listMissJournalEntries } from "@/lib/miss-journal.server";
import {
  MISS_CAUSES,
  MISS_JOURNAL_PRIVACY_PROMISE,
  MISS_JOURNAL_WARNING_SHORT,
  groupMissJournalSessions,
  missJournalDateLabel,
  missJournalRetryState,
  type MissJournalEntry,
} from "@/lib/miss-journal";

/* THE MISS JOURNAL'S PRINTABLE SESSION CARD (Hour 111) —
 * /profile/miss-journal/card, the door the site map names
 * ("Its printable session card (and blank cards) stand at
 * /profile/miss-journal/card").
 *
 * The card is the journal's first shape: five fields — what I
 * missed · what I thought · where it went sideways (one cause
 * from the ruled list) · the mixed-up pair · one thing I'll do
 * differently — on paper, in the member's own words. This page
 * renders that shape two ways, both from the ruled constants in
 * lib/miss-journal.ts:
 *
 *  - THE SESSION CARD: the member's most recent session, read
 *    server-side through the journal seam (lib/miss-journal
 *    .server.ts) from the member's OWN session — owner-scoped by
 *    construction, ownerId never projected. Signed-out, or a
 *    journal with nothing in it, or a backend that reports
 *    unavailable: NO card is rendered from anyone's entries —
 *    the page says which of those it is, plainly.
 *  - BLANK CARDS: the same five fields empty, with the cause
 *    list as a check-off column in its ruled (picker/print)
 *    order — the paper tool a member prints before a practice
 *    set. Blank cards carry no one's data and always stand.
 *
 * PRIVACY ABSOLUTE rides this page like every journal surface:
 * the only reader is the owner's own session; nothing here is
 * reported, aggregated, or shown to anyone else, and journal
 * content never enters the tutor corpus.
 *
 * Website Construction Increment 08 (Dec 19, 2026): this route is
 * BUILT in this isolated tree (Increment 03 recorded it as the
 * card route still owed; the site map's miss-journal blurb has
 * named this path throughout). Data posture, stated on the face:
 * the seam in this tree runs on the dev file store (no Supabase
 * configured); the production table (migration 0065) is not in
 * this tree and its branch fails soft — the card then shows the
 * unavailable state below, never a fabricated card. */
export const metadata: Metadata = {
  title: "Miss Journal — Session Card",
  alternates: { canonical: "/profile/miss-journal/card" },
  description:
    "The printable miss-journal session card: your most recent session's entries in the five-field card shape, plus blank cards for paper. Yours alone — never reported, never aggregated.",
};

const FIELD_LINE: CSSProperties = {
  borderBottom: "1px solid var(--slate)",
  minHeight: "1.7em",
  marginTop: 4,
};

function EntryCard({ entry }: { entry: MissJournalEntry }) {
  const state = missJournalRetryState(entry);
  return (
    <article className="card" style={{ marginBottom: 18 }}>
      <span className="status">
        Written {missJournalDateLabel(entry.createdAt)} ·{" "}
        {state === "held"
          ? "Retry held — out of rotation"
          : state === "due"
            ? "Retry due now"
            : `Retry due ${missJournalDateLabel(entry.retry.dueAt)}`}
      </span>
      <p style={{ marginTop: 10 }}>
        <strong>What I missed</strong>
        <br />
        {entry.itemRef.kind === "question"
          ? `Question ${entry.itemRef.questionId} (id only — the question is never copied in)`
          : entry.itemRef.text}
      </p>
      <p>
        <strong>What I thought</strong>
        <br />
        {entry.thought}
      </p>
      <p>
        <strong>Where it went sideways</strong>
        <br />
        {entry.causeLabel}
        {entry.pairA !== null && entry.pairB !== null
          ? ` — the pair: ${entry.pairA} ↔ ${entry.pairB}`
          : ""}
      </p>
      <p>
        <strong>One thing I&rsquo;ll do differently</strong>
        <br />
        {entry.fix}
      </p>
    </article>
  );
}

function BlankCard({ n }: { n: number }) {
  return (
    <article className="card" style={{ marginBottom: 18 }}>
      <span className="status">Blank card {n} — print and write by hand</span>
      <p style={{ marginTop: 10 }}>
        <strong>Session / date:</strong>
        <span style={{ ...FIELD_LINE, display: "block" }} />
      </p>
      <p>
        <strong>What I missed</strong> (a topic in a few words, or a
        question&rsquo;s id — never the question itself)
        <span style={{ ...FIELD_LINE, display: "block" }} />
      </p>
      <p>
        <strong>What I thought</strong>
        <span style={{ ...FIELD_LINE, display: "block" }} />
        <span style={{ ...FIELD_LINE, display: "block" }} />
      </p>
      <p>
        <strong>Where it went sideways</strong> — check one:
      </p>
      <ul role="list" style={{ listStyle: "none", paddingLeft: 0 }}>
        {MISS_CAUSES.map((c) => (
          <li key={c.id} style={{ marginTop: 4 }}>
            <span aria-hidden="true">☐</span> {c.label}
            {"pair" in c && c.pair
              ? " — the pair: ______ ↔ ______"
              : ""}
          </li>
        ))}
      </ul>
      <p>
        <strong>One thing I&rsquo;ll do differently</strong>
        <span style={{ ...FIELD_LINE, display: "block" }} />
        <span style={{ ...FIELD_LINE, display: "block" }} />
      </p>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        Retry it in two days: the gap is the point.
      </p>
    </article>
  );
}

/* The session card reads the caller's own session (runtime data),
 * so it renders in its own async section behind Suspense — the
 * tree's pattern for per-request sections (app/corrections
 * page.tsx): the static shell (head, blank cards) prerenders; this
 * section answers per request. */
async function SessionCardSection() {
  await connection();
  const access = await getServerAccess();

  let sessionCard: ReactNode;
  if (!access.user) {
    sessionCard = (
      <article className="card">
        <span className="status">Signed out</span>
        <h3>No session card stands here</h3>
        <p>
          The session card is drawn from your own journal, and a signed-out
          visit has no journal to draw from. Sign in and your most recent
          session&rsquo;s card stands here. The blank cards below stand
          either way.
        </p>
      </article>
    );
  } else {
    const read = await listMissJournalEntries(access.user);
    if (!read.ok) {
      sessionCard = (
        <article className="card">
          <span className="status">Not open yet</span>
          <h3>The journal isn&rsquo;t open yet</h3>
          <p>
            The journal&rsquo;s storage isn&rsquo;t standing in this build,
            so no session card can be drawn — and none is invented in its
            place. The blank cards below stand either way.
          </p>
        </article>
      );
    } else {
      /* The seam projects ownerId off its reads; the rows it
       * returns are the caller's own by construction, so the
       * grouping helper (which takes the stored shape) is fed the
       * caller's id back — no other owner's row can be in the set. */
      const userId = access.user.id;
      const mine: MissJournalEntry[] = read.entries.map((e) => ({
        ...e,
        ownerId: userId,
      }));
      const latest = groupMissJournalSessions(mine)[0];
      sessionCard = latest ? (
        <>
          <p>
            <span className="chip">
              Session of {missJournalDateLabel(latest.startedAt)}
            </span>{" "}
            <span className="chip">
              {latest.cert} · {latest.mode}
            </span>{" "}
            <span className="chip">
              {latest.standing} of 3 entries
            </span>
          </p>
          {latest.entries.map((e) => (
            <EntryCard key={e.id} entry={e} />
          ))}
        </>
      ) : (
        <article className="card">
          <span className="status">Empty — no entries stand here</span>
          <h3>No session card yet</h3>
          <p>
            Your journal holds no entries, so there is no session to draw a
            card from. Entries filed from a practice review screen stand
            here as this card from that moment on. The blank cards below
            stand either way.
          </p>
        </article>
      );
    }
  }

  return <>{sessionCard}</>;
}

export default function MissJournalCardPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/miss-journal">Miss Journal</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Session Card</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">My Career · Mistake-to-Mastery</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Session Card</h1>
        <p className="lede">{MISS_JOURNAL_WARNING_SHORT}</p>
        <p>{MISS_JOURNAL_PRIVACY_PROMISE}</p>
        <p>
          <span className="chip">Private — owner&rsquo;s session only</span>{" "}
          <span className="chip">Printable</span>{" "}
          <span className="chip">Practice only</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Print this page for paper cards: your session card first, then
          blanks. In this development build the card reads through the
          journal&rsquo;s dev-store seam when you are signed in; no entries
          are invented for any state of the journal.
        </p>
      </section>

      <section>
        <h2>Your session card</h2>
        <Suspense
          fallback={
            <article className="card">
              <p role="status">Drawing your session card…</p>
            </article>
          }
        >
          <SessionCardSection />
        </Suspense>
      </section>

      <section>
        <h2>Blank cards</h2>
        <BlankCard n={1} />
        <BlankCard n={2} />
      </section>
    </>
  );
}
