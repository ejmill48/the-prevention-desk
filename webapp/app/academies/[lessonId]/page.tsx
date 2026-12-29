import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CANONICAL_LESSON_COUNT,
  SME_COUNT_LABEL,
  TRACK_LABELS,
  academyBankTotals,
  assetsFor,
  canonicalRegistry,
  engineLinkFor,
  exercisesFor,
  flashcardsFor,
  practiceItemsFor,
  scenariosFor,
  quarantineForBody,
  readAssetText,
  readMarkdownBody,
  readingComponentsFor,
  renderMarkdown,
  slotById,
  slotsByTrack,
  accessLabel,
  stateLabel,
} from "@/lib/canonical";
import CanonicalLessonReader from "@/components/CanonicalLessonReader";
import { objectivesForSlot } from "@/lib/objectives-coverage";
import LessonProgressChip from "@/components/LessonProgressChip";
import { evaluateDelivery } from "@/lib/delivery-guard";

/* Increment 09 — guided-practice cross-links. A link here is
 * navigation only: it does NOT bind the surface's media or content
 * to the lesson. FI1-M3-L04's candidate destination is the Panel
 * Evidence Lab (Batch 13 HANDOFF), but the Batch 09 media collision
 * (kitchen scene vs alarm control room) is unresolved, so the
 * lesson's media slot stays unbound — the link label says so. */
const GUIDED_PRACTICE_LINKS: Record<string, { href: string; label: string; note: string }> = {
  "FI1-M3-L04": {
    href: "/academies/guided-practice/panel-evidence-lab",
    label: "Panel Evidence Lab — guided practice surface",
    note: "Guided practice surface only — this lesson's media binding is NOT made: the Batch 09 kitchen-scene vs alarm-control-room collision for this slot is unresolved, and no media stands bound here.",
  },
};

/* Website Construction increments 01 + 03 (Dec 19, 2026): the
 * canonical lesson launch. One route serves all 152 canonical slots:
 *  - BODY_BOUND — the bound body launches (player bodies in their
 *    own frame, byte-exact from public/canonical-bodies; markdown
 *    bodies rendered from data/canonical/bodies). Bindings come from
 *    the candidate v4 registry, plus the website lane's supplemental
 *    bindings (data/canonical/supplemental-bodies.json — DO-M3-L02),
 *    whose provenance rides on the page.
 *  - FAIL_CLOSED_MISSING_BODY — the ruled explicit state: the slot
 *    is named, the ruling is cited, and no content stands in for the
 *    missing body. (EMT-M2-L01 stood in this state until the Batch 10
 *    delivery closed its exception CLOSED_BY_DELIVERY in v4; the
 *    state machinery stands for any future missing body.)
 *  - NOT_INTEGRATED — the explicit not-yet state, naming what would
 *    unblock it. Never a blank page, never substitute content.
 * The uncoded Airway lesson has no slot and no route here. */
export function generateStaticParams() {
  return canonicalRegistry.lessons.map((l) => ({ lessonId: l.lessonId }));
}

export async function generateMetadata(props: {
  params: Promise<{ lessonId: string }>;
}): Promise<Metadata> {
  const { lessonId } = await props.params;
  const slot = slotById(lessonId);
  if (!slot) return { title: "Lesson not found" };
  return {
    title: `${slot.lesson.title} — ${slot.lesson.lessonId}`,
    alternates: { canonical: `/academies/${slot.lesson.lessonId}` },
    description: `${slot.lesson.title} (${TRACK_LABELS[slot.lesson.trackId] ?? slot.lesson.trackId}) — ${stateLabel(slot.state)}. Development build — development only, unverified, SME review pending (not reviewed).`,
  };
}

export default async function LessonPage(props: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await props.params;
  const slot = slotById(lessonId);
  if (!slot) notFound();
  const { lesson, state, body, bindingSource, exception, wired } = slot;
  const trackLabel = TRACK_LABELS[lesson.trackId] ?? lesson.trackId;
  /* Increment 09 — Delivery Guard verdicts render on the page face.
   * This page is served in the development-inspection posture (the
   * proxy gate enforces the closure at the edge); the guard's
   * learner verdict states plainly what a learner request would
   * receive, so the restriction is enforced policy rendered from
   * the policy engine, not a documentary claim. */
  const learnerDelivery = evaluateDelivery({ role: "learner", mode: "READ", lessonId: lesson.lessonId });
  const developmentDelivery = evaluateDelivery({ role: "development", mode: "READ", lessonId: lesson.lessonId });
  /* Increment 10 — ordered progression within the academy: the
   * canonical registry order for this lesson's track (the same order
   * the Academies index lists), with each neighbour named by its
   * real binding state. Completion state comes from the practice
   * store on the client (LessonProgressChip); nothing here changes
   * the once-only credit policy. */
  /* Increment 21 — objectives honesty surface: what the bound
   * sources state, verbatim and labeled source-stated, or the
   * honest not-stated line. No objectives are authored or inferred
   * here; the quarantined body surfaces none. */
  const objectives = objectivesForSlot(slot);
  const trackSlots = slotsByTrack().find((g) => g.trackId === lesson.trackId)?.slots ?? [];
  const trackIndex = trackSlots.findIndex((s) => s.lesson.lessonId === lesson.lessonId);
  const prevSlot = trackIndex > 0 ? trackSlots[trackIndex - 1] : null;
  const nextSlot = trackIndex >= 0 && trackIndex < trackSlots.length - 1 ? trackSlots[trackIndex + 1] : null;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">{lesson.lessonId}</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">
          {trackLabel} · {lesson.moduleId} · {lesson.lessonId}
        </p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>{lesson.title}</h1>
        <p>
          <span className="chip">{stateLabel(state)}</span>{" "}
          <span className="chip">{accessLabel(lesson.access)}</span>{" "}
          <span className="chip">SME: {lesson.smeStatus}</span>{" "}
          <LessonProgressChip lessonId={lesson.lessonId} />
          {wired ? <span className="chip">Wired in the integration tree</span> : null}
          {bindingSource === "website-lane-supplemental" ? (
            <span className="chip">Body bound by the website lane (supplemental binding)</span>
          ) : null}
        </p>
        {bindingSource === "website-lane-supplemental" && body ? (
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Binding provenance: {body.note} (sha256 {body.sha256.slice(0, 12)}…)
          </p>
        ) : null}
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Authority: {lesson.authorityPin}
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          {learnerDelivery.allow
            ? "Open to learners."
            : "Not open to learners yet — the public site is closed while this content is in development and awaiting SME review."}{" "}
          {developmentDelivery.allow
            ? "This development build can inspect it; inspection is not SME approval."
            : "This development build cannot inspect it either."}
        </p>
      </section>

      <section>
        <h2>
          {objectives.lines.length > 0
            ? "Learning objectives — as stated in the source"
            : "Learning objectives"}
        </h2>
        {objectives.status === "stated-in-bound-body" ? (
          <>
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              Source-stated: reproduced verbatim from {objectives.sourceLabel}.
              Development only — unverified — SME review pending ({SME_COUNT_LABEL}); surfacing
              them is not SME approval.{" "}
              <Link href="/academies/objectives">
                Objectives coverage across the academies
              </Link>
              .
            </p>
            <div
              dangerouslySetInnerHTML={{
                __html: renderMarkdown(
                  objectives.lines.map((line, i) => `${i + 1}. ${line}`).join("\n"),
                ),
              }}
            />
          </>
        ) : objectives.status === "stated-in-reading-component" ? (
          <>
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              Source-stated, reading-component grain: the bound body itself
              states no Learning Objectives section. The objectives below are
              reproduced verbatim from {objectives.sourceLabel}.
              Development only — unverified — SME review pending ({SME_COUNT_LABEL}); surfacing
              them is not SME approval.{" "}
              <Link href="/academies/objectives">
                Objectives coverage across the academies
              </Link>
              .
            </p>
            <div
              dangerouslySetInnerHTML={{
                __html: renderMarkdown(
                  objectives.lines.map((line, i) => `${i + 1}. ${line}`).join("\n"),
                ),
              }}
            />
          </>
        ) : objectives.status === "quarantined-not-surfaced" ? (
          <p>
            Learning objectives not surfaced: this lesson&apos;s bound body
            is quarantined (fence below), so no objectives are presented
            from it and no claim is made about what it states. Nothing is
            invented in their place. Development only — unverified — SME review
            pending ({SME_COUNT_LABEL}).{" "}
            <Link href="/academies/objectives">
              Objectives coverage across the academies
            </Link>
            .
          </p>
        ) : (
          <p>
            Learning objectives not stated in source: the bound source
            carries no Learning Objectives section, so none are shown here —
            objectives are not invented or inferred from other sections.
            Authoring them is an SME content act. Development only — unverified — SME
            review pending ({SME_COUNT_LABEL}).{" "}
            <Link href="/academies/objectives">
              Objectives coverage across the academies
            </Link>
            .
          </p>
        )}
      </section>

      {state === "BODY_BOUND" && body && quarantineForBody(lesson.lessonId) ? (
        <>
          <section>
            <h2>Lesson body quarantined — not presented as instruction</h2>
            <p>
              This lesson&apos;s bound body is under a content quarantine
              (record: data/canonical/quarantine.json). It is preserved
              byte-exact and its binding stands, but it is not rendered
              here, because presenting it as correct instruction would
              teach a confirmed defect.
            </p>
            <p>{quarantineForBody(lesson.lessonId)?.reason}</p>
            <p>
              Status: {quarantineForBody(lesson.lessonId)?.status}. The
              correction is owed by the production lane and will be judged
              fresh on arrival; the SME hold stands regardless. What
              remains servable for this lesson:{" "}
              {quarantineForBody(lesson.lessonId)?.remainsServable}
            </p>
          </section>
          <CanonicalLessonReader
            lessonId={lesson.lessonId}
            trackId={lesson.trackId}
            trackLabel={trackLabel}
            items={practiceItemsFor(lesson.trackId, Math.max(0, trackIndex), trackSlots.length)}
            flashcards={flashcardsFor(lesson.trackId)}
            scenarios={scenariosFor(lesson.trackId, Math.max(0, trackIndex), trackSlots.length)}
            exercises={exercisesFor(lesson.lessonId)}
            bankTotals={academyBankTotals(lesson.trackId)}
            contentVersion={body.sha256}
          >
            <p>
              The lesson body is fenced above. The academy practice items
              below exclude every quarantined item by ID (quarantine
              record in data/canonical/quarantine.json).
            </p>
          </CanonicalLessonReader>
        </>
      ) : state === "BODY_BOUND" && body ? (
        <CanonicalLessonReader
          lessonId={lesson.lessonId}
          trackId={lesson.trackId}
          trackLabel={trackLabel}
          items={practiceItemsFor(lesson.trackId, Math.max(0, trackIndex), trackSlots.length)}
          flashcards={flashcardsFor(lesson.trackId)}
          scenarios={scenariosFor(lesson.trackId, Math.max(0, trackIndex), trackSlots.length)}
          exercises={exercisesFor(lesson.lessonId)}
          bankTotals={academyBankTotals(lesson.trackId)}
          contentVersion={body.sha256}
        >
          {body.kind === "player" ? (
            <section aria-label="Lesson player">
              <iframe
                src={`/canonical-bodies/${body.bodyFile.split("/").pop()}`}
                title={`${lesson.title} — lesson player`}
                /* Increment 19: the bound player body is below the
                 * lesson header and is the heaviest asset on the
                 * face; defer its load until it nears the viewport.
                 * Same src/title/bytes — loading hint only. */
                loading="lazy"
                referrerPolicy="same-origin"
                /* Inc150 sandbox design: player persists progress in
                 * localStorage, so scripts+same-origin are required;
                 * top-nav/popups/modals/downloads/forms stay blocked. */
                sandbox="allow-scripts allow-same-origin"
                style={{
                  width: "100%",
                  minHeight: "720px",
                  border: "1px solid var(--line, #ccc)",
                  borderRadius: "8px",
                }}
              />
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                Bound body, hash-pinned in the canonical registry (sha256{" "}
                {body.sha256.slice(0, 12)}…). Practice state only — nothing here
                is server-verified or credential-bearing.
              </p>
            </section>
          ) : (
            <section
              aria-label="Lesson body"
              dangerouslySetInnerHTML={{
                __html: renderMarkdown(readMarkdownBody(body)),
              }}
            />
          )}
          {readingComponentsFor(lesson.lessonId).map((reading) => (
            <section key={reading.bodyFile}>
              <h2>{reading.title}</h2>
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                Reading component bound by the website lane (supplemental
                record, Increment 05). Provenance: {reading.note} (sha256{" "}
                {reading.sha256.slice(0, 12)}…)
              </p>
              <div
                dangerouslySetInnerHTML={{
                  __html: renderMarkdown(readMarkdownBody(reading)),
                }}
              />
            </section>
          ))}
          {assetsFor(lesson.lessonId).map((asset) => (
            <figure key={asset.assetFile} aria-label={asset.title}>
              <div style={{ overflowX: "auto" }} role="region" aria-label={asset.title} tabIndex={0}>
                <div
                  dangerouslySetInnerHTML={{ __html: readAssetText(asset) }}
                />
              </div>
              <figcaption style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                {asset.caption} (sha256 {asset.sha256.slice(0, 12)}…)
              </figcaption>
            </figure>
          ))}
          {engineLinkFor(lesson.lessonId) ? (
            <section aria-label="Interactive engine practice for this lesson">
              <h2>Interactive engine practice</h2>
              <article className="card">
                <span className="status">
                  Session 20 engine · {engineLinkFor(lesson.lessonId)!.engine.replace(/_/g, " ")} ·
                  practice only — unscored
                </span>
                <h3>
                  <a href={engineLinkFor(lesson.lessonId)!.href}>
                    Open the {engineLinkFor(lesson.lessonId)!.academyLabel} academy
                    practice page
                  </a>
                </h3>
                <p>
                  The Session 20 package carries an interactive exercise
                  for this lesson on its{" "}
                  {engineLinkFor(lesson.lessonId)!.academyLabel} academy
                  page, served byte-exact from custody. Its answer key
                  stands{" "}
                  <strong>
                    {engineLinkFor(lesson.lessonId)!.keyStatus}
                  </strong>{" "}
                  — practice only, not server-verified, no credential.
                  The exercise data is contract-verified against the
                  engine runtime by this lane&apos;s harness (Increment
                  07); its behavior in a live browser is NOT TESTED here.
                </p>
              </article>
            </section>
          ) : null}
        </CanonicalLessonReader>
      ) : null}

      {GUIDED_PRACTICE_LINKS[lesson.lessonId] ? (
        <section aria-label="Related guided practice">
          <article className="card">
            <span className="status">Guided practice — linked, not bound</span>
            <h3>
              <Link href={GUIDED_PRACTICE_LINKS[lesson.lessonId].href}>
                {GUIDED_PRACTICE_LINKS[lesson.lessonId].label}
              </Link>
            </h3>
            <p>{GUIDED_PRACTICE_LINKS[lesson.lessonId].note}</p>
          </article>
        </section>
      ) : null}

      {state === "FAIL_CLOSED_MISSING_BODY" && (
        <section aria-label="Lesson unavailable — fail closed">
          <article className="card">
            <span className="status">Fail closed — missing body</span>
            <h2>This lesson cannot open yet</h2>
            <p>
              The canonical slot <strong>{lesson.lessonId}</strong> —{" "}
              {lesson.title} — is real, and its place in the curriculum is
              settled. Its instructional body is not in custody, so the
              lesson fails closed: no substitute content, no placeholder
              body, and no other lesson&apos;s material stands in its place.
            </p>
            {exception ? <p>{exception.detail}</p> : null}
            <p>
              The lesson opens when the original body is recovered and
              hash-bound to this slot — and not before.
            </p>
          </article>
        </section>
      )}

      {state === "NOT_INTEGRATED" && (
        <section aria-label="Lesson not integrated yet">
          <article className="card">
            <span className="status">Not integrated</span>
            <h2>Canonical slot — no body bound in this build</h2>
            <p>
              <strong>{lesson.lessonId}</strong> — {lesson.title} — is one of
              the {CANONICAL_LESSON_COUNT} canonical curriculum slots. No verified body is bound
              to it in this development build yet, so there is nothing to
              open. When a body is produced, verified, and hash-bound in
              the canonical registry, this page opens it in the development
              build; until then the
              slot states its position honestly rather than opening onto
              unfinished material.
            </p>
          </article>
        </section>
      )}

      <nav aria-label="Lesson progression within this academy" style={{ marginTop: "2rem" }}>
        <h2>Continue in {trackLabel}</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Lesson {trackIndex + 1} of {trackSlots.length} in this
          academy&apos;s canonical order. Neighbouring lessons keep their
          own binding states — a not-yet-bound neighbour is named as
          such, never silently skipped.
        </p>
        <div className="cards">
          {prevSlot ? (
            <article className="card">
              <span className="status">Previous · {stateLabel(prevSlot.state)}</span>
              <h3>
                <Link href={`/academies/${prevSlot.lesson.lessonId}`}>
                  {prevSlot.lesson.lessonId} — {prevSlot.lesson.title}
                </Link>
              </h3>
              <p>{prevSlot.lesson.moduleId}</p>
            </article>
          ) : (
            <article className="card">
              <span className="status">Previous</span>
              <p>This is the first lesson in this academy&apos;s canonical order.</p>
            </article>
          )}
          {nextSlot ? (
            <article className="card">
              <span className="status">Next · {stateLabel(nextSlot.state)}</span>
              <h3>
                <Link href={`/academies/${nextSlot.lesson.lessonId}`}>
                  {nextSlot.lesson.lessonId} — {nextSlot.lesson.title}
                </Link>
              </h3>
              <p>{nextSlot.lesson.moduleId}</p>
            </article>
          ) : (
            <article className="card">
              <span className="status">Next</span>
              <p>
                This is the last lesson in this academy&apos;s canonical
                order. Return to the <Link href="/academies">Academies index</Link>{" "}
                for the next academy in the ruled sequence.
              </p>
            </article>
          )}
        </div>
      </nav>
    </>
  );
}
