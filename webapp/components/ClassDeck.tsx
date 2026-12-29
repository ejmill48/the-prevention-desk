"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { ClassCard, ClassLesson } from "@/lib/class-types";
import { PassMomentDeck } from "@/components/PassMoment";

/**
 * ClassDeck — THE DECK MODALITY (Decks Layer pattern, first
 * seated on Class C-1; Eric's ruling, Nov 6, 2026): the deck
 * rides as a modality on the class's own face, fed by the
 * passed deck file, grouped by the class's lessons in order.
 * Each lesson stands as a step on the face (title · one-line
 * point) with its four cards as the step's runner: flip the
 * card to its back — the answer in the Desk's words, with its
 * citation printed — then sort it Know it / Still learning,
 * in the house flashcard idiom.
 *
 * PROGRESS IS DEVICE-FIRST, like the Notebook and the starter
 * decks: the sort lives in the member's browser storage under
 * its own key (pd_class_decks_v1), namespaced by class — the
 * starter decks' store (pd_flashcards_v1) is a different
 * family's, and the two never blend. The class's state line
 * renders from that store in Desk-known verbs (not started ·
 * in progress · complete): the Desk knows this state on the
 * member's device, and claims no more than that.
 *
 * The component is class-shaped, not C-1-shaped: every later
 * class seats its deck by passing its own lessons + cards in
 * the passed deck file's form (id · class · lesson · type ·
 * front · back · citation).
 */

const LSKEY = "pd_class_decks_v1";

type Sort = "know" | "learn";
type Store = Record<string, Record<string, Sort>>;

function loadStore(): Store {
  try {
    return (JSON.parse(localStorage.getItem(LSKEY) ?? "{}") as Store) || {};
  } catch {
    return {};
  }
}

function saveClassSorts(classId: string, sorts: Record<string, Sort>) {
  try {
    const all = loadStore();
    all[classId] = sorts;
    localStorage.setItem(LSKEY, JSON.stringify(all));
  } catch {
    // storage refused — the deck still runs this session
  }
  // The store is the state (useSyncExternalStore below); a same-tab
  // write raises no storage event, so notify subscribers directly.
  window.dispatchEvent(new Event("pd-class-decks"));
}

function subscribeStore(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("pd-class-decks", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pd-class-decks", onChange);
  };
}

let snapshotCache: { raw: string; value: string } = { raw: "", value: "{}" };
function classSortsSnapshot(classId: string): string {
  let raw = "";
  try {
    raw = localStorage.getItem(LSKEY) ?? "";
  } catch {
    raw = "";
  }
  if (raw !== snapshotCache.raw) {
    let value = "{}";
    try {
      const all = (JSON.parse(raw || "{}") as Store) || {};
      value = JSON.stringify(all[classId] ?? {});
    } catch {
      value = "{}";
    }
    snapshotCache = { raw, value };
  }
  return snapshotCache.value;
}

export default function ClassDeck({
  classId,
  lessons,
  cards,
}: {
  classId: string;
  lessons: ClassLesson[];
  cards: ClassCard[];
}) {
  const sortsJson = useSyncExternalStore(
    subscribeStore,
    () => classSortsSnapshot(classId),
    () => "{}",
  );
  const sorts = useMemo(
    () => JSON.parse(sortsJson) as Record<string, Sort>,
    [sortsJson],
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [pileOnly, setPileOnly] = useState(false);

  const knowCount = useMemo(
    () => cards.filter((c) => sorts[c.id] === "know").length,
    [cards, sorts],
  );
  const learnCount = useMemo(
    () => cards.filter((c) => sorts[c.id] === "learn").length,
    [cards, sorts],
  );
  const sortedCount = knowCount + learnCount;
  const stateLine =
    !hydrated || sortedCount === 0
      ? "Not started"
      : knowCount === cards.length
        ? "Complete — every card sorted Know it"
        : "In progress";

  function sort(id: string, s: Sort) {
    saveClassSorts(classId, { ...sorts, [id]: s });
  }

  function flip(id: string) {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const visibleLessons = lessons
    .map((lesson) => ({
      lesson,
      cards: cards.filter(
        (c) => c.lesson === lesson.n && (!pileOnly || sorts[c.id] === "learn"),
      ),
    }))
    .filter((g) => g.cards.length > 0);

  return (
    <div>
      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The class deck — your state</h2>
        <p style={{ marginBottom: 6 }}>
          <strong>{stateLine}.</strong> {cards.length} cards, four to a lesson —{" "}
          {knowCount} ✓ Know it · {learnCount} ↻ Still learning ·{" "}
          {cards.length - sortedCount} unsorted. Your sort lives on this device,
          behind your own wall; the Still-learning pile is the one to work.
        </p>
        {/* The Pass Moment (Nov 6, 2026): when the deck's own state
            reads Complete, the moment fires once inside this card —
            a distinct element under the state line, keyed to the
            completion fact in the deck's own terms. */}
        <PassMomentDeck
          classId={classId}
          complete={cards.length > 0 && knowCount === cards.length}
        />
        <div className="actions">
          <button
            type="button"
            className={pileOnly ? "btn" : "btn alt"}
            aria-pressed={!pileOnly}
            onClick={() => setPileOnly(false)}
          >
            All cards
          </button>
          <button
            type="button"
            className={pileOnly ? "btn" : "btn alt"}
            aria-pressed={pileOnly}
            onClick={() => setPileOnly(true)}
          >
            ↻ Still learning ({learnCount})
          </button>
        </div>
      </section>

      {pileOnly && learnCount === 0 ? (
        <p className="pill-note">
          Nothing sits in the Still-learning pile yet — flip a card and sort it
          ↻ Still learning, and it waits for you here.
        </p>
      ) : null}

      {visibleLessons.map(({ lesson, cards: lessonCards }) => (
        <section key={lesson.n} style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 2 }}>
            Lesson {lesson.n} · {lesson.title}
          </h3>
          <p style={{ marginTop: 0, color: "var(--slate)", maxWidth: 680 }}>
            {lesson.point}
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {lessonCards.map((card) => {
              const isFlipped = !!flipped[card.id];
              const s = sorts[card.id];
              return (
                <article className="card" key={card.id}>
                  <p style={{ marginTop: 0, marginBottom: 6 }}>
                    <span className="pill-note">{card.type}</span>
                    {s === "know" ? (
                      <span className="pill-note"> · ✓ Know it</span>
                    ) : s === "learn" ? (
                      <span className="pill-note"> · ↻ Still learning</span>
                    ) : null}
                  </p>
                  {!isFlipped ? (
                    <>
                      <p style={{ fontSize: "1.05rem", marginBottom: 10 }}>{card.front}</p>
                      <button type="button" className="btn alt" onClick={() => flip(card.id)}>
                        Flip the card →
                      </button>
                    </>
                  ) : (
                    <>
                      <p style={{ marginBottom: 6 }}>{card.back}</p>
                      <p className="pill-note" style={{ marginTop: 0 }}>
                        {card.citation}
                      </p>
                      <div className="actions">
                        <button type="button" className="btn" onClick={() => sort(card.id, "know")}>
                          ✓ Know it
                        </button>
                        <button
                          type="button"
                          className="btn alt"
                          onClick={() => sort(card.id, "learn")}
                        >
                          ↻ Still learning
                        </button>
                        <button type="button" className="btn alt" onClick={() => flip(card.id)}>
                          ← Back to the front
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
