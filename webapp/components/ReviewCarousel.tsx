"use client";

import { useRef, useState, type ReactNode, type TouchEvent } from "react";

/**
 * THE REVIEW CAROUSEL — the results/review face species' moving
 * part (Doors, Not Scrolls; CD's Review Carousel addendum on
 * Eric's form ruling, Nov 12, 2026, 19:20 PST: "pages in one spot
 * they can swipe though and answer or read"). A results face is a
 * SUMMARY HEAD (unchanged — how they did · strengths · what to
 * review as doors) + this carousel in one spot behind the head's
 * review door: one miss per card, paged in place, the member never
 * leaving the results room and never scrolling a list of misses.
 * The expanding-list form of a review is struck as a species.
 *
 * ONE PAGING DISCIPLINE, BOTH DIRECTIONS (addendum §3): the
 * carousel shares the stepped runner's card grammar and rail —
 * the position line ("Miss 3 of 7"), the segmented bar (a segment
 * per card, filled as far as the member has paged), one forward
 * step, one quiet back — so answering faces and reading faces
 * page alike. Buttons page by tap/click; a horizontal swipe on
 * the card pages too.
 *
 * THE CARD (addendum §2 + Division's conform riders): the caller
 * renders the card's face — the stem · the member's answer marked
 * against the right one · ONE LINE OF WHY (an extraction of the
 * item's own explanation — whyLineOf below) · the rail rides
 * above the card. The SOURCE CHECK sits behind the card's own
 * expander ("Source check") and never on the card face: the
 * caller renders it whole — the standing explanation BYTE-WHOLE
 * with its citation and links as stocked; no condensed second
 * explanation is authored anywhere.
 *
 * Presentation only: nothing here grades, scores, or renames a
 * bank fact; a card never changes what an answer scores.
 */

/**
 * The one line of why — Rider 3's extraction standard (Division,
 * sustained by PLI): a faithful EXTRACTION of the item's own
 * explanation — its first complete sentence, verbatim. Never a
 * paraphrase: nothing is softened, sharpened, or redirected; a
 * line claiming what the explanation doesn't is a per-card
 * failure at grade. Where the explanation is a single sentence,
 * the line is that sentence, and the expander's whole text then
 * adds the citation and links around the same words.
 */
export function whyLineOf(explanation: string): string {
  const t = (explanation ?? "").trim();
  if (!t) return "";
  const m = t.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}

export default function ReviewCarousel<T>(props: {
  items: T[];
  /** The rail's noun: "Miss" for a miss carousel, "Answer" for the
   * every-answer walk — the rail reads "{noun} {k} of {n}". */
  railNoun: string;
  /** aria-label for the segmented bar. */
  barLabel: string;
  initialIndex?: number;
  onClose?: () => void;
  closeLabel?: string;
  renderCard: (item: T, i: number) => ReactNode;
  /** The source check, rendered whole behind the card's own
   * expander. Omit it and the card carries no expander. */
  renderSource?: (item: T, i: number) => ReactNode;
  sourceLabel?: string;
}) {
  const total = props.items.length;
  const [idx, setIdx] = useState(() =>
    Math.min(Math.max(props.initialIndex ?? 0, 0), Math.max(total - 1, 0)),
  );
  const touchX = useRef<number | null>(null);

  if (total === 0) return null;
  const item = props.items[idx];
  const closeLabel = props.closeLabel ?? "Back to the summary";

  function onTouchStart(e: TouchEvent) {
    touchX.current = e.touches[0]?.clientX ?? null;
  }
  function onTouchEnd(e: TouchEvent) {
    const start = touchX.current;
    touchX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX ?? start;
    const dx = end - start;
    if (dx <= -48 && idx < total - 1) setIdx(idx + 1);
    else if (dx >= 48 && idx > 0) setIdx(idx - 1);
  }

  return (
    <div style={{ marginTop: 22 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span className="status">
          {props.railNoun} {idx + 1} of {total}
        </span>
        {props.onClose ? (
          <button type="button" className="btn alt" onClick={props.onClose}>
            {closeLabel}
          </button>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={props.barLabel}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={idx + 1}
        style={{ display: "flex", gap: 3, marginTop: 10 }}
      >
        {props.items.map((_, i) => (
          <span
            key={i}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background:
                i < idx
                  ? "var(--ember, #c8501e)"
                  : i === idx
                    ? "var(--slate, #68707a)"
                    : "var(--line)",
            }}
          />
        ))}
      </div>
      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {item !== undefined ? props.renderCard(item, idx) : null}
        {props.renderSource && item !== undefined ? (
          <details key={idx} style={{ marginTop: 12 }}>
            <summary style={{ cursor: "pointer", fontWeight: 700 }}>
              {props.sourceLabel ?? "Source check"}
            </summary>
            <div style={{ marginTop: 8 }}>{props.renderSource(item, idx)}</div>
          </details>
        ) : null}
      </div>
      <p style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn alt" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
          ← Back
        </button>
        {idx < total - 1 ? (
          <button type="button" className="btn" onClick={() => setIdx(idx + 1)}>
            Next →
          </button>
        ) : props.onClose ? (
          <button type="button" className="btn" onClick={props.onClose}>
            {closeLabel}
          </button>
        ) : null}
      </p>
    </div>
  );
}

/**
 * THE REVIEW DOORS — the head's doors into the carousels (the
 * species' standing pair, every results face): where the run
 * carries misses, "Review the misses" opens the miss carousel;
 * where the face reviews correct answers too, "The review —
 * every answer, worked" opens the every-answer carousel in the
 * same form behind its own door — never a second printed list.
 * A clean run carries the every-answer door alone; a run of
 * misses only carries the miss door alone (the two sets coincide
 * and nothing prints twice).
 */
export function ReviewDoors<T>(props: {
  items: T[];
  isMissed: (item: T) => boolean;
  renderCard: (item: T, i: number) => ReactNode;
  renderSource?: (item: T, i: number) => ReactNode;
  sourceLabel?: string;
  missTitle?: string;
  allTitle?: string;
}) {
  const [open, setOpen] = useState<null | "misses" | "all">(null);
  const indexed = props.items.map((item, i) => ({ item, i }));
  const misses = indexed.filter((p) => props.isMissed(p.item));
  const held = indexed.length - misses.length;
  const missTitle = props.missTitle ?? "Review the misses";
  const allTitle = props.allTitle ?? "The review — every answer, worked";

  if (open === "misses" && misses.length > 0) {
    return (
      <ReviewCarousel
        items={misses}
        railNoun="Miss"
        barLabel="Misses reviewed"
        onClose={() => setOpen(null)}
        renderCard={(p) => props.renderCard(p.item, p.i)}
        renderSource={
          props.renderSource ? (p) => props.renderSource!(p.item, p.i) : undefined
        }
        sourceLabel={props.sourceLabel}
      />
    );
  }
  if (open === "all") {
    return (
      <ReviewCarousel
        items={indexed}
        railNoun="Answer"
        barLabel="Answers reviewed"
        onClose={() => setOpen(null)}
        renderCard={(p) => props.renderCard(p.item, p.i)}
        renderSource={
          props.renderSource ? (p) => props.renderSource!(p.item, p.i) : undefined
        }
        sourceLabel={props.sourceLabel}
      />
    );
  }
  return (
    <>
      {misses.length > 0 ? (
        <div className="card" style={{ marginTop: 22 }}>
          <span className="status">{missTitle}</span>
          <p style={{ marginTop: 8 }}>
            {misses.length} {misses.length === 1 ? "miss" : "misses"}, one at a time —
            your pick against the key, the why on the card, the full worked answer
            behind its source check.
          </p>
          <p style={{ marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => setOpen("misses")}>
              Open the misses
            </button>
          </p>
        </div>
      ) : null}
      {held > 0 ? (
        <div className="card" style={{ marginTop: 22 }}>
          <span className="status">{allTitle}</span>
          <p style={{ marginTop: 8 }}>
            {indexed.length} answers, one at a time — your pick against the key, with
            the why.
          </p>
          <p style={{ marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => setOpen("all")}>
              Open the review
            </button>
          </p>
        </div>
      ) : null}
    </>
  );
}
