"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { loadPracticeDetails, type PracticeDetail } from "@/lib/practice-state";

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
}: {
  catalog: RemediationTrack[];
  causes: MissCauseLine[];
}) {
  const [mounted, setMounted] = useState(false);
  const [details, setDetails] = useState<PracticeDetail[]>([]);

  useEffect(() => {
    const load = () => {
      setDetails(loadPracticeDetails());
      setMounted(true);
    };
    load();
    window.addEventListener("pd-practice-state", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("pd-practice-state", load);
      window.removeEventListener("storage", load);
    };
  }, []);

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

  return (
    <>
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
        <section aria-label="Missed items and bound remediation">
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
                {item.title ? <h3>{item.title}</h3> : null}
                <p>{item.question}</p>
                <p>
                  <strong>Bound key:</strong> {"ABCD"[item.correctIndex]}.{" "}
                  {item.options[item.correctIndex]}
                </p>
                {item.rationale ? (
                  <p>
                    <strong>Bound rationale:</strong> {item.rationale}
                  </p>
                ) : (
                  <p>No rationale is bound to this item in the registry sample.</p>
                )}
                {item.citation ? (
                  <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                    <strong>Citation:</strong> {item.citation}
                  </p>
                ) : null}
                <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                  Recorded {detail.at ? new Date(detail.at).toLocaleString() : "on this device"} in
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
          record the cause and your own fix in your own words. Journal
          content stays private to the owner&apos;s session by the
          journal&apos;s own rules; nothing from the journal enters this
          surface or any bank.
        </p>
      </section>
    </>
  );
}
