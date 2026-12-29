"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { loadPracticeDetails, type PracticeDetail } from "@/lib/practice-state";
import {
  parseRemediationFocusHash,
  remediationCatalogCounts,
  remediationDrawSummary,
  remediationFocusHref,
  resolveRemediationFocus,
} from "@/lib/remediation-loop";
import { renderPracticeInline } from "@/lib/practice-inline";
import { practiceItemLayerLabel } from "@/lib/practice-item-label";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * Contextual remediation panel — Website Construction Increment 10.
 *
 * Built only from two records of record:
 *  - this device's per-item practice details (lib/practice-state.ts,
 *    written by the canonical lesson reader at finalize time), and
 *  - the bound practice items themselves (the same academy sample
 *    the reader serves, with each item's own keyed answer, rationale
 *    and citation).
 *
 * A missed item is shown with the item's OWN bound rationale and
 * citation and a link back to the lesson whose attempt recorded the
 * miss. Items bind at academy level in the registry — no per-lesson
 * section mapping exists — so this surface does not invent one, and
 * it adds no tutoring text of its own. The Miss Journal's ruled
 * cause list is shown as the journaling vocabulary; choosing a
 * cause happens in the journal itself, not here.
 *
 * Increment 22 (remediation study loop): a journaled miss arrives
 * by registryId only, in the URL fragment (`#focus=…`, never sent
 * to the server — lib/remediation-loop.ts). The panel resolves the
 * id against this same catalog and seats a focused practice draw:
 * the journaled item first as a retry without help, then the
 * academy's catalog in bound order. Counts only — no score, grade,
 * or percentage. Draw answers stay on this face: no lesson attempt
 * is invented for them, nothing is recorded, and the journal retry
 * mark stays in the journal. An id outside the servable catalog
 * gets the honest not-in-catalog face, never a substitute item.
 * DEV_ONLY_UNVERIFIED, SME 0/152, scoredSimulationEligible: false.
 */
export interface RemediationItem {
  registryId: string;
  kind: "question" | "check";
  title: string | null;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string | null;
  citation: string | null;
  layer: "recovered" | "original";
  attributionGrain: "academy" | "module" | "lesson";
}
export interface RemediationLessonLink {
  lessonId: string;
  title: string;
  moduleId: string;
  state: string;
}
export interface RemediationTrack {
  trackId: string;
  trackLabel: string;
  items: RemediationItem[];
  lessons: RemediationLessonLink[];
}
export interface MissCauseLine {
  id: string;
  label: string;
}

interface MissedEntry {
  key: string;
  detail: PracticeDetail;
  item: RemediationItem;
  track: RemediationTrack;
}

export default function RemediationPanel({
  catalog,
  causes,
  smeCountLabel,
}: {
  catalog: RemediationTrack[];
  causes: MissCauseLine[];
  /** Increment 37: derived server-side from the registry of record
   *  (lib/canonical.ts SME_COUNT_LABEL) and passed as a prop — this
   *  client component never hardcodes the SME census. */
  smeCountLabel: string;
}) {
  const [mounted, setMounted] = useState(false);
  const [details, setDetails] = useState<PracticeDetail[]>([]);
  /* Increment 22: the focus id rides the fragment only. Read on
   * mount and on hashchange (a second journaled miss tapped while
   * this face is open re-seats the draw). */
  const [focusId, setFocusId] = useState<string | null>(null);
  const [drawAnswers, setDrawAnswers] = useState<Record<string, number>>({});
  const drawHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const load = () => {
      setDetails(loadPracticeDetails());
      setMounted(true);
    };
    const readFocus = () => {
      setFocusId(parseRemediationFocusHash(window.location.hash));
      setDrawAnswers({});
    };
    load();
    readFocus();
    window.addEventListener("pd-practice-state", load);
    window.addEventListener("storage", load);
    window.addEventListener("hashchange", readFocus);
    return () => {
      window.removeEventListener("pd-practice-state", load);
      window.removeEventListener("storage", load);
      window.removeEventListener("hashchange", readFocus);
    };
  }, []);

  const focus = useMemo(
    () => (focusId === null ? null : resolveRemediationFocus(catalog, focusId)),
    [catalog, focusId],
  );
  const catalogCounts = useMemo(() => remediationCatalogCounts(catalog), [catalog]);
  const drawSummary = focus ? remediationDrawSummary(focus.draw, drawAnswers) : null;

  /* A focused draw arriving from the journal (or a recorded miss
   * below) lands focus on its heading instead of leaving the
   * learner at the page top (Increment 18 focus standard). */
  useEffect(() => {
    if (mounted && focusId !== null) drawHeadingRef.current?.focus();
  }, [mounted, focusId]);

  const missed = useMemo(() => {
    const byItem = new Map<string, MissedEntry>();
    for (const track of catalog) {
      const itemById = new Map(track.items.map((item) => [item.registryId, item]));
      for (const detail of details.filter((d) => d.trackId === track.trackId)) {
        for (const entry of detail.items) {
          if (entry.correct) continue;
          const item = itemById.get(entry.registryId);
          if (!item) continue;
          /* Latest recorded miss per item wins: re-practicing the same
           * academy sample updates the remediation entry rather than
           * stacking duplicates. */
          byItem.set(`${detail.trackId}:${entry.registryId}`, {
            key: `${detail.trackId}:${entry.registryId}`,
            detail,
            item,
            track,
          });
        }
      }
    }
    return [...byItem.values()].sort((a, b) => Date.parse(b.detail.at) - Date.parse(a.detail.at));
  }, [catalog, details]);

  const answeredCount = details.reduce((sum, d) => sum + d.items.length, 0);
  /* Inc377 (A3 cure): answer material for any draw item not yet
   * answered — the focused journaled item above all — is suppressed
   * in the missed list below, so the retry is never leaked its own
   * bound key/rationale/citation on the same face. Post-answer the
   * truthful reveal stands. */
  const drawUnanswered = new Set(
    (focus?.draw ?? [])
      .filter((item) => drawAnswers[item.registryId] === undefined)
      .map((item) => item.registryId),
  );

  return (
    <>
      {mounted && focusId !== null && focus === null ? (
        <section aria-label="Focused item not in the remediation catalog">
          <article className="card">
            <span className="status">Not in the servable catalog</span>
            <h2 ref={drawHeadingRef} tabIndex={-1}>
              No focused draw for {focusId}
            </h2>
            <p>
              That id is not in this build&apos;s remediation catalog (
              {catalogCounts.items} bound items across{" "}
              {catalogCounts.academies} academies), so no draw is seated
              and no substitute item is shown. It may be a legacy question
              id or an item that is not servable in this build. The
              journal entry itself stands unchanged — return to the{" "}
              <Link href="/profile/miss-journal">Miss Journal</Link> or
              open a lesson from the{" "}
              <Link href="/academies">Academies index</Link>.
            </p>
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              Development only — unverified · SME review pending ({smeCountLabel}) · not
              eligible for scored simulation · counts only — no score,
              grade, or percentage.
            </p>
          </article>
        </section>
      ) : null}

      {mounted && focus !== null && drawSummary !== null ? (
        <section style={{ marginBottom: "2rem" }}>
          <h2 ref={drawHeadingRef} tabIndex={-1}>
            Focused practice draw — {focus.track.trackLabel}
          </h2>
          <p>
            <span className="chip">
              {focus.catalogCount} bound items in this academy&apos;s
              remediation set
            </span>{" "}
            <span className="chip">{focus.draw.length} items in this draw</span>{" "}
            <span className="chip">
              Development only — unverified · SME {smeCountLabel} · not eligible for scored
              simulation
            </span>
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
            The journaled item ({focus.item.registryId}) comes first, as a
            retry without help; the rest of the draw follows the
            academy&apos;s catalog in its bound order. Answering shows each
            item&apos;s own bound rationale and citation. Counts only — no
            score, grade, or percentage. Draw answers stay on this face:
            no lesson attempt is recorded for them, and your journal retry
            mark stays in the{" "}
            <Link href="/profile/miss-journal">Miss Journal</Link>.
          </p>
          {focus.draw.map((item, i) => {
            const picked = drawAnswers[item.registryId];
            const answered = picked !== undefined;
            /* Increment 198: deterministic display permutation;
             * draw pick stays in original bank index space, so
             * remediationDrawSummary compares unchanged. */
            const perm = displayPermutation(
              `remediation:${item.registryId}`,
              item.options.length,
            );
            return (
              <article className="card" key={item.registryId} style={{ marginBottom: "1rem" }}>
                <span className="status">
                  {item.kind === "check" ? "Knowledge check" : "Practice question"}{" "}
                  {i + 1} of {focus.draw.length} · {item.registryId}
                  {i === 0 ? " · the journaled item" : ""}
                </span>
                {item.layer === "original" ? (
                  <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>{practiceItemLayerLabel(item)}</p>
                ) : null}
                {item.title ? <h3>{renderPracticeInline(item.title)}</h3> : null}
                <p id={`draw-item-${i}-question`}>{renderPracticeInline(item.question)}</p>
                <div
                  role="group"
                  aria-label={`Options for draw item ${i + 1}`}
                  aria-describedby={`draw-item-${i}-question`}
                >
                  {perm.map((oi, di) => {
                    const opt = item.options[oi];
                    const isPicked = picked === oi;
                    const isCorrect = oi === item.correctIndex;
                    return (
                      <button
                        key={di}
                        type="button"
                        className={isPicked ? "btn" : "btn alt"}
                        aria-pressed={isPicked}
                        onClick={() =>
                          setDrawAnswers((a) => ({ ...a, [item.registryId]: oi }))
                        }
                        style={{
                          display: "block",
                          width: "100%",
                          minHeight: "44px",
                          margin: "6px 0",
                          textAlign: "left",
                        }}
                      >
                        {"ABCD"[di]}. {renderPracticeInline(opt)}
                        {answered && isCorrect ? (
                          <span aria-hidden="true"> ✓</span>
                        ) : null}
                        {answered && isPicked && !isCorrect ? (
                          <span aria-hidden="true"> ✗</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <div role="status">
                  {answered ? (
                    <>
                    <p>
                      <strong>
                        {picked === item.correctIndex
                          ? "Correct."
                          : `Not quite — the key is ${"ABCD"[displayIndexOf(perm, item.correctIndex)]}.`}
                      </strong>
                    </p>
                    {item.rationale ? <p>{renderPracticeInline(remapOptionLetters(item.rationale, perm))}</p> : null}
                    {item.citation ? (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        {renderPracticeInline(item.citation)}
                      </p>
                    ) : null}
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
          <p role="status">
            {drawSummary.answered} of {drawSummary.total} draw items
            answered: {drawSummary.matched} matched the bound key,{" "}
            {drawSummary.missed} missed
            {drawSummary.unanswered > 0
              ? `, ${drawSummary.unanswered} not yet answered (unanswered items are neither correct nor missed)`
              : ""}
            . Counts only — practice here is unscored and not
            server-verified. When the journaled item holds, mark the retry
            in the <Link href="/profile/miss-journal">Miss Journal</Link>.
          </p>
        </section>
      ) : null}

      {!mounted ? (
        <p>Reading this device&apos;s practice detail…</p>
      ) : details.length === 0 ? (
        <section aria-label="No remediation record yet">
          <article className="card">
            <span className="status">No per-item practice detail on this device</span>
            <h2>Nothing to remediate yet</h2>
            <p>
              Remediation entries are created when a canonical lesson
              practice attempt is finalized and its per-item detail is
              saved. No such detail exists on this device, so this surface
              shows no invented misses. Open a lesson from the{" "}
              <Link href="/academies">Academies index</Link>, answer its
              bound practice items, and finalize the attempt.
            </p>
          </article>
        </section>
      ) : missed.length === 0 ? (
        <section aria-label="No missed items recorded">
          <article className="card">
            <span className="status">No missed items in the recorded detail</span>
            <h2>Recorded answers all matched their bound keys</h2>
            <p>
              This device holds {details.length} practice-detail record
              {details.length === 1 ? "" : "s"} covering {answeredCount}{" "}
              answered item{answeredCount === 1 ? "" : "s"}, and none is
              recorded as a miss. If an answer misses on a later attempt,
              it will appear here with the item&apos;s own rationale and
              citation.
            </p>
          </article>
        </section>
      ) : (
        <section>
          <h2>Missed items — bound remediation</h2>
          <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
            Each entry is a real recorded miss from this device. The
            remediation shown is the item&apos;s own bound rationale and
            citation — no generated tutoring, no invented lesson-section
            mapping. Items bind at academy level; the lesson link is the
            lesson whose finalized attempt recorded the miss.
          </p>
          {missed.map(({ key, detail, item, track }) => {
            const lesson = track.lessons.find((l) => l.lessonId === detail.lessonId);
            return (
              <article className="card" key={key} style={{ marginBottom: "1rem" }}>
                <span className="status">
                  {track.trackLabel} · {item.kind === "check" ? "Knowledge check" : "Practice question"} · {item.registryId}
                </span>
                {item.layer === "original" ? (
                  <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>{practiceItemLayerLabel(item)}</p>
                ) : null}
                {item.title ? <h3>{renderPracticeInline(item.title)}</h3> : null}
                <p>{renderPracticeInline(item.question)}</p>
                {drawUnanswered.has(item.registryId) ? (
                  <p>
                    Answer the focused draw above to reveal this item&apos;s
                    bound key, rationale, and citation.
                  </p>
                ) : (
                <>
                <p>
                  <strong>Bound key:</strong>{" "}
                  {"ABCD"[
                    displayIndexOf(
                      displayPermutation(
                        `remediation:${item.registryId}`,
                        item.options.length,
                      ),
                      item.correctIndex,
                    )
                  ]}
                  .{" "}
                  {renderPracticeInline(item.options[item.correctIndex])}
                </p>
                {item.rationale ? (
                  <p>
                    <strong>Bound rationale:</strong> {renderPracticeInline(remapOptionLetters(item.rationale, displayPermutation(`remediation:${item.registryId}`, item.options.length)))}
                  </p>
                ) : (
                  <p>No rationale is bound to this item in the registry sample.</p>
                )}
                {item.citation ? (
                  <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                    <strong>Citation:</strong> {renderPracticeInline(item.citation)}
                  </p>
                ) : null}
                </>
                )}
                <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                  Recorded {detail.at ? <time dateTime={detail.at}>{new Date(detail.at).toLocaleString()}</time> : "on this device"} in
                  attempt {detail.attemptId}.{" "}
                  {lesson ? (
                    <>
                      Return to the lesson:{" "}
                      <Link href={`/academies/${lesson.lessonId}`}>
                        {lesson.lessonId} — {lesson.title}
                      </Link>{" "}
                      ({lesson.moduleId}).
                    </>
                  ) : (
                    <>Return through the <Link href="/academies">Academies index</Link>.</>
                  )}
                </p>
                <p>
                  {/* Increment 24 (Playwright journeys): plain anchor,
                      not next/link — this link's target is this same
                      face plus a #focus= fragment, and the panel seats
                      the draw from the hashchange event. Next's Link
                      intercepts the click into a pushState navigation
                      that fires no hashchange, so the draw never
                      seated from the list (cross-page arrivals worked
                      via the mount read). A plain anchor sets the
                      fragment natively and hashchange fires. */}
                  <a
                    className="btn alt"
                    href={remediationFocusHref(item.registryId)}
                    style={{ display: "inline-flex", alignItems: "center", minHeight: "44px" }}
                  >
                    Focused practice draw for {item.registryId}
                  </a>
                </p>
              </article>
            );
          })}
        </section>
      )}

      <section aria-label="Miss Journal connection" style={{ marginTop: "2rem" }}>
        <h2>Journal the cause — in the Miss Journal</h2>
        <p>
          The remediation surface does not assign a cause to a miss. When
          you journal one, the Miss Journal&apos;s ruled cause list is:
        </p>
        <ul>
          {causes.map((cause) => (
            <li key={cause.id}>{cause.label}</li>
          ))}
        </ul>
        <p>
          Open the <Link href="/profile/miss-journal">Miss Journal</Link> to
          record the cause and your own fix in your own words. From a
          journaled miss, one tap returns here to that item&apos;s focused
          practice draw — the link carries the item&apos;s registry id
          only. Journal content stays private to the owner&apos;s session
          by the journal&apos;s own rules; nothing from the journal enters
          this surface or any bank.
        </p>
      </section>
    </>
  );
}
