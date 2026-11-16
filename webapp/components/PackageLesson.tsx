import type { TrainingPackage } from "@/lib/package-types";
import {
  packagePublicQuestions,
  packageMemberSourceLines,
} from "@/lib/package-types";
import { renderInlineText } from "@/lib/companion-render";
import FlashcardsPlayer, { type FlashDecks } from "@/components/FlashcardsPlayer";
import PackagePractice from "@/components/PackagePractice";
import PackageScenario from "@/components/PackageScenario";

/**
 * PackageLesson — THE GENERIC NINE-PART LESSON FACE (Package
 * Machinery — Form 1 build, Nov 11, 2026). Renders any
 * converted TrainingPackage (lib/package-types.ts) whole, in
 * the package's own order, one room per part behind the
 * desk's Learn door (the Page Standard: one door, rooms
 * behind it). The estate's lesson form is the pattern of
 * record — the intro faces' card rooms and the practice
 * faces' runner discipline, composed:
 *
 *  - Parts 1–2, 5, 7–9 render as card rooms at their own
 *    grain (keyed entries · ordered accounting blocks ·
 *    pointed lines), prose through the shared inline
 *    renderer, exactly as authored. Part 9 renders in its
 *    ruled member form (Division's face-form ruling,
 *    Nov 12, 2026): the source list only, through
 *    packageMemberSourceLines — the authoring apparatus
 *    the data carries (hex check ids · the tell and its
 *    key distribution · the state line) renders nowhere.
 *  - Part 3 rides the estate's deck form whole
 *    (FlashcardsPlayer — flip + honest piles, tap beside
 *    drag), its backs the package's own.
 *  - Part 4 runs in the estate's runner form
 *    (PackagePractice): the public projection only — keys
 *    fenced server-side until the post-attempt review.
 *  - Part 6 runs as a decision-point run
 *    (PackageScenario): commit-then-reveal, feedback
 *    objects, no bare verdicts.
 *
 * SERVER COMPONENT: the package arrives whole (keys in
 * place) and only the projections its client children need
 * ever cross — Part 4 in PackagePublicQuestion shape, the
 * deck in flashcard shape (backs are study content, never
 * keys), the scenario whole (it carries no keys).
 *
 * The level discipline renders as the package prints it:
 * the marks ride the data (the type's levelMark + loci), and
 * the boundary's own words are the parts' text — the face
 * adds no badge and no paraphrase of its own.
 */
export default function PackageLesson(props: {
  pkg: TrainingPackage;
  plus: boolean;
  /** The desk's color of record (globals.css's --c-* var for
   *  the desk), carried by the deck — presentation furniture
   *  belongs to the desk's page, never to package data. */
  deckColor: string;
}) {
  const { pkg, plus, deckColor } = props;
  const p = pkg.parts;

  const decks: FlashDecks = {
    [`tl-${pkg.desk}-${pkg.number}`]: {
      name: `Package ${pkg.number} — ${pkg.title}`,
      color: deckColor,
      cards: p.flashcards.map((c) => ({
        d: pkg.trackLine,
        q: c.front,
        a: c.back,
        w: "",
        c: c.loci ? c.loci.join(" · ") : "",
      })),
    },
  };

  return (
    <div id="lesson">
      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 1 · Overview</span>
        <p style={{ marginTop: 8, maxWidth: 680 }}>{renderInlineText(p.overview, "pk-ov")}</p>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 2 · Vocabulary — {p.vocabulary.length} keyed entries</span>
        {p.vocabulary.map((v, i) => (
          <div key={i} style={{ marginTop: i === 0 ? 10 : 14 }}>
            <p style={{ maxWidth: 680 }}>
              <b>{v.term}</b> — {renderInlineText(v.definition, `pk-v-${i}`)}
            </p>
            {v.loci && (
              <p className="cite" style={{ marginTop: 4 }}>
                Keyed to {v.loci.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 3 · Flashcards — {p.flashcards.length} cards</span>
        <p style={{ marginTop: 8, maxWidth: 680 }}>
          The package&apos;s own cards: flip, sort honestly — <b>Know it</b> or{" "}
          <b>Still learning</b> — and let the due schedule bring the learning pile back.
        </p>
        <FlashcardsPlayer decks={decks} plus={plus} deckTag="package deck" />
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 4 · Practice — {p.questions.length} questions</span>
        <PackagePractice packageId={pkg.id} questions={packagePublicQuestions(pkg)} />
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 5 · The draw accounting</span>
        {p.accounting.map((b, i) =>
          b.kind === "p" ? (
            <p key={i} style={{ marginTop: 10, maxWidth: 680 }}>
              {renderInlineText(b.text, `pk-a-${i}`)}
            </p>
          ) : (
            <ul key={i} style={{ margin: "10px 0 0", paddingLeft: 18, maxWidth: 680 }}>
              {b.items.map((item, j) => (
                <li key={j} style={{ marginTop: j === 0 ? 0 : 8 }}>
                  {renderInlineText(item, `pk-a-${i}-${j}`)}
                </li>
              ))}
            </ul>
          ),
        )}
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 6 · The scenario</span>
        <PackageScenario
          title={p.scenario.title}
          narrative={p.scenario.narrative}
          decisionPoints={p.scenario.decisionPoints}
        />
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 7 · Instructor feedback</span>
        <ul style={{ margin: "10px 0 0", paddingLeft: 18, maxWidth: 680 }}>
          {p.teachingPoints.map((t, i) => (
            <li key={i} style={{ marginTop: i === 0 ? 0 : 8 }}>
              {renderInlineText(t.text, `pk-t-${i}`)}
            </li>
          ))}
        </ul>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 8 · Common mistakes</span>
        {p.mistakesNote && (
          <p style={{ marginTop: 8, maxWidth: 680 }}>{renderInlineText(p.mistakesNote, "pk-mn")}</p>
        )}
        {p.mistakes.map((m, i) => (
          <div key={i} style={{ marginTop: 12 }}>
            <p style={{ maxWidth: 680 }}>
              <b>
                {i + 1}. {m.title}
              </b>{" "}
              — {renderInlineText(m.text, `pk-m-${i}`)}
            </p>
            {m.loci && (
              <p className="cite" style={{ marginTop: 4 }}>
                Keyed to {m.loci.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Part 9 · Source verification</span>
        <ul style={{ margin: "10px 0 0", paddingLeft: 18, maxWidth: 680 }}>
          {packageMemberSourceLines(p.sourceLines).map((s, i) => (
            <li key={i} style={{ marginTop: i === 0 ? 0 : 8 }}>
              {renderInlineText(s, `pk-s-${i}`)}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}
