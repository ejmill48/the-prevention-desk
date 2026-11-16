import Link from "next/link";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  academyCheckQuestions,
  academyHref,
  moduleById,
  modulesForAcademy,
} from "@/lib/academies";
import {
  academyModuleState,
  type AcademyProgressRow,
} from "@/lib/academy-types";
import { listAcademyProgress } from "@/lib/academy-progress.server";
import { toPublicSet } from "@/lib/questions";
import AcademyLesson from "./AcademyLesson";
import TrackBand from "./TrackBand";

/**
 * AcademyGate — THE SHARED SERVER GATE BEHIND EVERY ACADEMY
 * MODULE SHELL (Academy Seating Machinery build, Nov 12,
 * 2026; the design of record §4.2 — the package shell's gate
 * pattern, with the Academy's second locked state).
 *
 * The gate runs on the SERVER inside the shell's Suspense,
 * in exactly three outcomes:
 *
 *   SIGNED-OUT → the locknote and ZERO module data: the
 *     module's title and track line (map furniture — the same
 *     lines the desk's door table prints for any reader) and
 *     nothing else. No fence, no point, no stem crosses.
 *   SIGNED-IN, MODULE LOCKED → THE SECOND LOCKED STATE: the
 *     module named, the predecessor that gates it named with
 *     its door, and ZERO lesson bytes — a member is a member,
 *     but the chain is the chain (design §4.3: sequence
 *     gating reads from the completion record).
 *   SIGNED-IN, MODULE OPEN OR COMPLETE → AcademyLesson whole,
 *     the check roster crossing in PublicQuestion shape only.
 *
 * A completion-record READ FAILURE renders a named error face
 * with zero lesson bytes: the gate does not guess a chain
 * state it could not read.
 */

const DESK_LABELS: Record<string, string> = {
  "hazmat-technician": "HazMat Technician",
};

export default async function AcademyGate(props: { moduleId: string }) {
  await connection();
  const access = await getServerAccess();
  const mod = moduleById(props.moduleId);

  if (!mod) {
    return (
      <>
        <p className="lede" style={{ marginTop: 16 }}>
          This module has not seated yet. The desk carries the rest of the Learn
          step today.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn alt" href="/cert/hazmat-technician#learn">
            Back to the desk&apos;s Learn step
          </Link>
        </p>
      </>
    );
  }

  const deskLabel = DESK_LABELS[mod.academy] ?? mod.trackLine;
  const ordered = modulesForAcademy(mod.academy);
  const idx = ordered.findIndex((m) => m.id === mod.id);
  const prevMod = idx > 0 ? ordered[idx - 1] : null;
  const nextMod =
    mod.next != null ? (ordered.find((m) => m.number === mod.next) ?? null) : null;

  const chrome = (current: string) => (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href={mod.deskHref}>{deskLabel}</Link> ›{" "}
          <Link href={`${mod.deskHref}#learn`}>Learn</Link> ›{" "}
          <span aria-current="page">{current}</span>
        </p>
      </nav>
      <p className="qotd-domain">
        {deskLabel} · {mod.trackLine}
      </p>
      <TrackBand desk={mod.academy} variant="setlist">
        <h1>
          Module T-{mod.number} — {mod.title}
        </h1>
      </TrackBand>
    </>
  );

  const pairline = (
    <p className="pairline">
      The desk: <Link href={mod.deskHref}>{deskLabel}</Link> · the Learn step:{" "}
      <Link href={`${mod.deskHref}#learn`}>back to Learn</Link> · the practice bank:{" "}
      <Link href={`${mod.deskHref}/practice`}>Practice</Link>
      {prevMod && (
        <>
          {" "}· <Link href={academyHref(prevMod)}>Module T-{prevMod.number}</Link>
        </>
      )}
      {nextMod && (
        <>
          {" "}· <Link href={academyHref(nextMod)}>Module T-{nextMod.number}</Link>
        </>
      )}
      .
    </p>
  );

  if (!access.user) {
    return (
      <>
        {chrome(`Module T-${mod.number}`)}
        <p className="lede">
          One module of the {mod.trackLine}: its lesson, its check drawn from the
          desk&apos;s bank, and its exit onto your Academy record — worked in the
          Academy&apos;s chain order.
        </p>
        <div className="locknote">
          🔒 The Academy is free to members — it opens with a free Desk account
          (email only, no card). The check happens on the server; the lesson never
          loads for a locked account.
          <br />
          <Link className="btn" href="/login">Log in</Link>{" "}
          <Link className="btn alt" href={mod.deskHref}>Back to the desk</Link>
        </div>
        {pairline}
      </>
    );
  }

  let rows: AcademyProgressRow[];
  try {
    rows = await listAcademyProgress(access.user.id, mod.academy);
  } catch {
    return (
      <>
        {chrome(`Module T-${mod.number}`)}
        <p className="lede" style={{ marginTop: 16 }}>
          Your Academy record could not be read just now, so this module&apos;s
          state cannot be shown honestly — the lesson has not loaded. Try again in
          a moment.
        </p>
        <p style={{ marginTop: 14 }}>
          <Link className="btn alt" href={`${mod.deskHref}#learn`}>
            Back to the desk&apos;s Learn step
          </Link>
        </p>
        {pairline}
      </>
    );
  }

  const completed = new Set(rows.map((r) => r.moduleId));
  const state = academyModuleState(ordered, mod, completed);

  if (state === "locked") {
    const gate = ordered.find((m) => m.number < mod.number && !completed.has(m.id));
    return (
      <>
        {chrome(`Module T-${mod.number}`)}
        <p className="lede" style={{ maxWidth: 680 }}>
          The Academy is a chain: each module opens when the one before it stands
          complete on your record.
        </p>
        <div className="locknote">
          🔒 <b>
            Module T-{mod.number} — {mod.title}
          </b>{" "}
          is not open yet —{" "}
          {gate ? (
            <>
              Module T-{gate.number} — {gate.title} — stands incomplete ahead of
              it. Work the chain in order; this module&apos;s lesson loads when
              its turn comes.
            </>
          ) : (
            <>an earlier module stands incomplete ahead of it.</>
          )}
          <br />
          {gate && (
            <Link className="btn" href={academyHref(gate)}>
              Go to Module T-{gate.number}
            </Link>
          )}{" "}
          <Link className="btn alt" href={`${mod.deskHref}#learn`}>
            The Academy&apos;s door table
          </Link>
        </div>
        {pairline}
      </>
    );
  }

  const row = rows.find((r) => r.moduleId === mod.id) ?? null;
  const nextState = nextMod ? academyModuleState(ordered, nextMod, completed) : null;
  const academyComplete = ordered.every((m) => completed.has(m.id));

  return (
    <>
      {chrome(`Module T-${mod.number}`)}
      <p className="lede" style={{ maxWidth: 680 }}>
        {mod.trackLine} — Module T-{mod.number} of {ordered.length}: the fences at
        its head, the lesson,{" "}
        {mod.chains ? "its decision chains, " : ""}
        {mod.check.length > 0
          ? `its check of ${mod.check.length} drawn from the desk's bank`
          : "its completion at the lesson's own exit"}
        , and the door onward.
      </p>
      <AcademyLesson
        mod={mod}
        questions={toPublicSet(academyCheckQuestions(mod))}
        state={state}
        row={row}
        nextMod={nextMod}
        nextState={nextState}
        academyComplete={academyComplete}
      />
      {pairline}
    </>
  );
}
