"use client";

import { useState } from "react";
import Link from "next/link";
import { remediationFocusHref } from "@/lib/remediation-loop";
import {
  MISS_JOURNAL_CAP_LINE,
  groupMissJournalSessions,
  missJournalDateLabel,
  missJournalPattern,
  missJournalRetryState,
  type MissJournalEntry,
} from "@/lib/miss-journal";
import {
  applyCreated,
  applyDeleted,
  applyUpdated,
  useMissJournal,
} from "@/components/MissJournalControl";
import MissJournalEntryForm from "@/components/MissJournalEntryForm";

/**
 * The miss journal's face (Hour 111) — the in-product journal at
 * /profile/miss-journal: the member's sessions, their entries as
 * five-field records, the retry marks, and the weekly pattern
 * view. It reads and writes through the shared store in
 * MissJournalControl (fed by GET /api/miss-journal — the owner's
 * own rows only, derived from the session by the seam), so this
 * face and the review-screen controls never disagree.
 *
 * The pattern view is the lib's own derivation: counts only, over
 * the rolling 7 days, never a pattern on fewer than two entries,
 * ties named whole — no percentages, no trends-as-scores, no
 * comparisons (lib/miss-journal.ts carries the law).
 *
 * Website Construction Increment 08 (Dec 19, 2026): this face is
 * BUILT — Increment 03's page could only show the empty state
 * because the storage seam was absent from the tree. The seam
 * (lib/miss-journal.server.ts) and its routes now stand in this
 * tree; in this development build's posture (no Supabase
 * configured) the journal runs on the dev file store. A signed-out
 * visit, or a backend that reports unavailable, shows the honest
 * faces below — never another member's entries, never invented
 * ones.
 *
 * Increment 22 (remediation study loop): each question entry links
 * one tap to its focused practice draw on the remediation surface.
 * The link carries the registryId only, in the URL fragment — no
 * stem, no journal words (lib/remediation-loop.ts). Topic entries
 * carry no bound item id, so they get no focused draw and the face
 * says why. Counts only; DEV_ONLY_UNVERIFIED, SME 0/152,
 * scoredSimulationEligible: false.
 */
export default function MissJournalFace() {
  const journal = useMissJournal();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [addingTo, setAddingTo] = useState<string | null>(null);

  if (journal.status === "loading") {
    return (
      <article className="card">
        <p role="status">Opening your journal…</p>
      </article>
    );
  }
  if (journal.status === "unavailable") {
    return (
      <article className="card">
        <span className="status">Not open yet</span>
        <h2 className="card-heading">The journal isn&rsquo;t open yet</h2>
        <p>
          The journal&rsquo;s storage isn&rsquo;t standing in this build, so
          nothing can be filed or read here — and nothing is shown in its
          place. When the seam is standing, this page reads your own entries
          through it, and no one else&rsquo;s, ever.
        </p>
      </article>
    );
  }
  if (journal.status === "error") {
    return (
      <article className="card">
        <span className="status">Not read</span>
        <h2 className="card-heading">Your journal couldn&rsquo;t be read here</h2>
        <p>
          The journal opens for a signed-in member&rsquo;s own session. A
          signed-out visit shows this face rather than anyone&rsquo;s
          entries — sign in and your journal stands here, yours alone.
        </p>
      </article>
    );
  }

  const entries = journal.entries;
  const sessions = groupMissJournalSessions(entries);
  const pattern = missJournalPattern(entries);

  async function act(id: string, body: Record<string, unknown>): Promise<boolean> {
    setBusyId(id);
    try {
      const res = await fetch("/api/miss-journal/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      if (!res.ok) return false;
      if (body.act === "delete") {
        applyDeleted(id);
      } else {
        const data = (await res.json()) as { entry: MissJournalEntry };
        applyUpdated(data.entry);
      }
      return true;
    } catch {
      return false;
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <section aria-label="Your pattern this week">
        <h2>Your pattern — the last 7 days</h2>
        {pattern.kind === "empty" ? (
          <p>
            No pattern yet: a pattern needs at least two entries in the
            window, and {pattern.windowEntries === 1 ? "one stands" : "none stand"}{" "}
            right now. One entry is one miss; the pattern is what repeats.
          </p>
        ) : (
          <article className="card">
            <p>
              Across {pattern.windowEntries} entries this week, the cause
              that comes up most:{" "}
              {pattern.topCauses
                .map((c) => `${c.label} (${c.count})`)
                .join(" · ")}
              .
            </p>
            {pattern.topPairs && pattern.topPairs.length > 0 ? (
              <p>
                The pair that trades places most:{" "}
                {pattern.topPairs
                  .map((p) => `${p.a} ↔ ${p.b} (${p.count})`)
                  .join(" · ")}
                .
              </p>
            ) : null}
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              Counts only — your own entries, computed on this visit, never
              stored as an aggregate.
            </p>
          </article>
        )}
      </section>

      <section>
        <h2>Your sessions</h2>
        {sessions.length === 0 ? (
          <article className="card">
            <span className="status">Empty — no entries stand here</span>
            <h3>Nothing journaled yet</h3>
            <p>
              After a practice set, the review screen&rsquo;s journal
              controls file your entries — at most three per session, in
              your own words. They stand here, with their retries, from
              that moment on.
            </p>
          </article>
        ) : (
          sessions.map((s) => (
            <article className="card" key={s.sessionId} style={{ marginBottom: 18 }}>
              <span className="status">
                {missJournalDateLabel(s.startedAt)} · {s.cert} · {s.mode} ·{" "}
                {s.standing} of 3 entries
              </span>
              {s.entries.map((e) => {
                const state = missJournalRetryState(e);
                const busy = busyId === e.id;
                return (
                  <div
                    key={e.id}
                    style={{
                      borderTop: "1px solid var(--line, #ddd)",
                      paddingTop: 10,
                      marginTop: 10,
                    }}
                  >
                    <p>
                      <strong>What I missed:</strong>{" "}
                      {e.itemRef.kind === "question"
                        ? `Question ${e.itemRef.questionId} (id only — the question is never copied in)`
                        : e.itemRef.text}
                    </p>
                    <p>
                      <strong>What I thought:</strong> {e.thought}
                    </p>
                    <p>
                      <strong>Where it went sideways:</strong> {e.causeLabel}
                      {e.pairA !== null && e.pairB !== null
                        ? ` — ${e.pairA} ↔ ${e.pairB}`
                        : ""}
                    </p>
                    <p>
                      <strong>One thing I&rsquo;ll do differently:</strong>{" "}
                      {e.fix}
                    </p>
                    <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                      Written {missJournalDateLabel(e.createdAt)} ·{" "}
                      {state === "held"
                        ? "Retry: held — out of rotation"
                        : state === "due"
                          ? "Retry: due now"
                          : `Retry due ${missJournalDateLabel(e.retry.dueAt)}`}
                      {e.retry.history.length > 0
                        ? ` · ${e.retry.history.length} self-check${e.retry.history.length === 1 ? "" : "s"} marked`
                        : ""}
                    </p>
                    {e.itemRef.kind === "question" ? (
                      <p>
                        <Link
                          className="btn alt"
                          href={remediationFocusHref(e.itemRef.questionId)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            minHeight: "44px",
                          }}
                        >
                          Focused practice draw for {e.itemRef.questionId}
                        </Link>{" "}
                        <span style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                          One tap to the academy&apos;s remediation set and a
                          focused draw, the journaled item first. The link
                          carries the item id only — never the question, never
                          your journal words. Counts only, no score.
                        </span>
                      </p>
                    ) : (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        Topic entry — it carries no bound item id, so there
                        is no focused draw to seat. Practice from the{" "}
                        <Link href="/academies">Academies index</Link> or
                        review recorded misses on the{" "}
                        <Link href="/academies/remediation">
                          Review &amp; remediation
                        </Link>{" "}
                        surface.
                      </p>
                    )}
                    <p>
                      {state === "due" ? (
                        <>
                          <button
                            type="button"
                            className="flag-btn"
                            disabled={busy} aria-busy={busy}
                            onClick={() => void act(e.id, { act: "retry", held: true })}
                          >
                            Got it this time
                          </button>{" "}
                          <button
                            type="button"
                            className="flag-btn"
                            disabled={busy} aria-busy={busy}
                            onClick={() => void act(e.id, { act: "retry", held: false })}
                          >
                            Still shaky
                          </button>{" "}
                        </>
                      ) : null}
                      <button
                        type="button"
                        className="flag-btn"
                        disabled={busy}
                        onClick={() => void act(e.id, { act: "delete" })}
                       aria-busy={busy}>
                        {busy ? "Working…" : "Remove"}
                      </button><span role="status" className="sr-only">{busy ? "Working…" : ""}</span>
                    </p>
                  </div>
                );
              })}
              {s.room > 0 ? (
                addingTo === s.sessionId ? (
                  <div style={{ marginTop: 12 }}>
                    <MissJournalEntryForm
                      sessionId={s.sessionId}
                      cert={s.cert}
                      mode={s.mode}
                      firstEver={entries.length === 0}
                      onCreated={(created) => {
                        applyCreated(created);
                        setAddingTo(null);
                      }}
                      onCancel={() => setAddingTo(null)}
                    />
                  </div>
                ) : (
                  <p style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="flag-btn"
                      onClick={() => setAddingTo(s.sessionId)}
                    >
                      Add an entry to this session ({s.room} of 3 still open)
                    </button>
                  </p>
                )
              ) : (
                <p role="status" style={{ marginTop: 10 }}>
                  {MISS_JOURNAL_CAP_LINE}
                </p>
              )}
            </article>
          ))
        )}
      </section>
    </>
  );
}
