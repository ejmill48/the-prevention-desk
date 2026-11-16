import Link from "next/link";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { academyHref, modulesForAcademy } from "@/lib/academies";
import { academyModuleState, type AcademyProgressRow } from "@/lib/academy-types";
import { listAcademyProgress } from "@/lib/academy-progress.server";

/**
 * AcademyDoorTable — THE HAZMAT TECHNICIAN ACADEMY'S DOOR
 * TABLE on the Technician desk's Learn step (Academy Seating
 * Machinery build, Nov 12, 2026; the design of record §4.3,
 * D6 — the HaztechDeck Suspense precedent on this same page).
 *
 * The eleven modules in authored order, each row carrying its
 * state FOR THIS MEMBER, read server-side from the completion
 * record (academy_progress, migration 0072): complete (with
 * its recorded outcome) · open · locked (with the module that
 * gates it). A signed-out response carries the titles and
 * form lines — map furniture — with a members locknote: no
 * lesson byte stands here for any account class. A record
 * read failure shows the doors without states and says so.
 *
 * The closing line carries Fence 5's term (design §4.3):
 * Academy completion is a training record, never a
 * credential.
 */
const ACADEMY = "hazmat-technician";

export default async function AcademyDoorTable() {
  await connection();
  const access = await getServerAccess();
  const modules = modulesForAcademy(ACADEMY);

  let rows: AcademyProgressRow[] | null = null;
  if (access.user) {
    try {
      rows = await listAcademyProgress(access.user.id, ACADEMY);
    } catch {
      rows = null;
    }
  }
  const completed = new Set((rows ?? []).map((r) => r.moduleId));
  const rowFor = (id: string) => (rows ?? []).find((r) => r.moduleId === id);
  const academyComplete =
    Boolean(access.user) &&
    rows !== null &&
    modules.every((m) => completed.has(m.id));

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <span className="status">HazMat Technician Academy — eleven modules</span>
      <h3 style={{ marginTop: 8 }}>The Academy — the desk&apos;s chained course</h3>
      <p style={{ marginTop: 8, maxWidth: 680 }}>
        Eleven modules in chain order, built on NFPA 470 Chapter 11: each is a
        lesson keyed to this desk&apos;s bank, a check drawn from the bank, and an
        exit that records the module complete on your Academy record. A module
        opens when the one before it stands complete.
      </p>
      {!access.user && (
        <div className="locknote" style={{ marginTop: 12 }}>
          🔒 The Academy is free to members — it opens with a free Desk account
          (email only, no card). Signed in, the table reads each module&apos;s
          state from your own record.
          <br />
          <Link className="btn" href="/login">Log in</Link>
        </div>
      )}
      {access.user && rows === null && (
        <p role="alert" style={{ marginTop: 10, maxWidth: 680 }}>
          Your Academy record could not be read just now — the doors stand below,
          and their states will read when the record does.
        </p>
      )}
      <ul style={{ margin: "12px 0 0", paddingLeft: 0, listStyle: "none" }}>
        {modules.map((m) => {
          const form =
            m.check.length > 0
              ? `Lesson · check of ${m.check.length}`
              : "Lesson · completes at the lesson's exit";
          let stateLine: string;
          if (!access.user) {
            stateLine = "Members";
          } else if (rows === null) {
            stateLine = form;
          } else {
            const state = academyModuleState(modules, m, completed);
            if (state === "complete") {
              const row = rowFor(m.id);
              stateLine = row?.lessonOnly
                ? "✓ Complete — at the lesson's exit"
                : `✓ Complete — ${row?.score}% · ${row?.band}`;
            } else if (state === "open") {
              stateLine = `Open · ${form}`;
            } else {
              // A locked row names its OWN gating predecessor — the
              // module immediately before it in chain order (CD gate
              // conform, Nov 12, 2026; the design's §4.3 term: "locked,
              // with the module that gates it"). Not the chain's
              // earliest incomplete module: T-12's row names T-11.
              const idx = modules.indexOf(m);
              const gate = idx > 0 ? modules[idx - 1] : undefined;
              stateLine =
                gate && !completed.has(gate.id)
                  ? `🔒 Locked — opens when Module T-${gate.number} stands complete`
                  : "🔒 Locked";
            }
          }
          return (
            <li key={m.id} style={{ marginTop: 10 }}>
              <Link href={academyHref(m)}>
                <b>
                  Module T-{m.number} — {m.title}
                </b>
              </Link>
              <br />
              <span style={{ color: "var(--slate)" }}>{stateLine}</span>
            </li>
          );
        })}
      </ul>
      <p className="cite" style={{ marginTop: 14 }}>
        {academyComplete
          ? "The Academy stands complete on your record — a training record, never a credential."
          : "The Academy's completion is a training record — never a credential."}
      </p>
    </div>
  );
}
