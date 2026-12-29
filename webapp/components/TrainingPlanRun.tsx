"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BureauSessionCapture, { type CaptureSession } from "@/components/BureauSessionCapture";
import { TrainingRunSheetPrintDoc, TrainingRunSheetView } from "@/components/TrainingRunSheet";
import { sessionContentFor, type TrainingItemDescriptor } from "@/lib/training-officer";
import type { OfficerOrgCrewsEntry } from "@/lib/bureau.server";

/**
 * Plan & Run — the Training Division tab's working face over the
 * console's session machinery (Slice 3, Oct 29, 2026; Charter §1.4).
 *
 * FACE vs MACHINERY, kept exact: this component authors nothing and
 * stores nothing. Planning posts the Stage 3 `open_session` act —
 * the session object IS the plan (its night, its crew, its content
 * reference) — and capture rides the Stage 4 capture component
 * below, one act per control to the same admin route, state
 * re-read from the server faces on refresh. There is no second
 * capture system and no new write path.
 *
 * THE PICKER READS ONLY PASSED CONTENT, BY CONSTRUCTION (§3.5):
 * the content control's options are the `items` prop — the
 * registry's plannable set (PASSED + complete facet record),
 * filtered server-side — and the face carries no free-text
 * reference and no id field, so there is no way on this face to
 * plan a session around an unpassed item. The Tonight hand-off
 * from Find Training arrives as `tonightItemId`, already validated
 * against the same set by the server; an id outside the set is
 * never honored.
 *
 * THE PRINT LIMB (CURE-05, Oct 30, 2026): each Tonight session
 * that carries a run sheet offers "Print the run sheet". The
 * print is the resume-export species, not a print of this face:
 * the click sets the print target, the effect below mounts the
 * sheet's print document (TrainingRunSheetPrintDoc), tags the
 * body `printing-runsheet`, and calls window.print() — globals.css
 * isolates the document on paper, so what reaches the printer is
 * the sheet itself (its head naming the run, its steps in their
 * order), never the working face around it. The class comes off
 * on afterprint (with the species' timeout fallback) and the
 * document unmounts; the face itself is untouched throughout.
 */

export interface TonightSession {
  orgId: string;
  sessionId: string;
  contentFamily: string;
  contentRef: string;
  scheduledFor: string;
}

async function act(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/bureau/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: data.error ?? `Act failed (${res.status}).` };
    return { ok: true };
  } catch {
    return { ok: false, error: "The act did not reach the console. Try again." };
  }
}

export default function TrainingPlanRun({
  orgs,
  crewsByOrg,
  items,
  tonightItemId,
  tonight,
  sessions,
  today,
}: {
  orgs: { orgId: string; orgName: string }[];
  crewsByOrg: OfficerOrgCrewsEntry[];
  items: TrainingItemDescriptor[];
  tonightItemId: string | null;
  tonight: TonightSession[];
  sessions: CaptureSession[];
  /** The server's today (YYYY-MM-DD): the plan form's default
   *  night and the Tonight panel's day are one value by
   *  construction, computed once on the server. */
  today: string;
}) {
  const router = useRouter();
  const [orgId, setOrgId] = useState(orgs[0]?.orgId ?? "");
  const [itemId, setItemId] = useState(tonightItemId ?? items[0]?.id ?? "");
  const [scheduledFor, setScheduledFor] = useState(today);
  const [crewId, setCrewId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // CURE-05: the Tonight session whose run sheet is being printed,
  // or null. Setting it mounts the print document; the effect runs
  // the print and clears it.
  const [printTarget, setPrintTarget] = useState<TonightSession | null>(null);

  useEffect(() => {
    if (!printTarget) return;
    document.body.classList.add("printing-runsheet");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.classList.remove("printing-runsheet");
      window.removeEventListener("afterprint", finish);
      setPrintTarget(null);
    };
    window.addEventListener("afterprint", finish);
    window.print();
    const t = setTimeout(finish, 1000);
    return () => {
      clearTimeout(t);
      finish();
    };
  }, [printTarget]);

  const crews = crewsByOrg.find((e) => e.orgId === orgId)?.crews ?? [];
  const itemById = new Map(items.map((i) => [i.id, i]));

  const savePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const item = itemById.get(itemId);
    if (!item) {
      setMessage("Pick the session's content first — the picker holds only what has passed.");
      return;
    }
    const { contentFamily, contentRef } = sessionContentFor(item);
    setBusy(true);
    setMessage(null);
    const r = await act({
      action: "open_session",
      orgId,
      scheduledFor,
      contentFamily,
      contentRef,
      groupSpec: crewId ? { crewId } : {},
      crewId: crewId || null,
    });
    setBusy(false);
    if (r.ok) {
      setMessage(
        `Planned — ${item.title}, ${scheduledFor}. The roster is frozen onto the session as of now; it stands below, ready to run.`,
      );
      router.refresh();
    } else {
      setMessage(r.error ?? "The plan did not save.");
    }
  };

  return (
    <div data-testid="to-planrun-face" style={{ display: "grid", gap: 20 }}>
      {items.length === 0 ? (
        <p style={{ maxWidth: 680, color: "var(--slate)", margin: 0 }} data-testid="to-plan-empty">
          Nothing can be planned today: the picker holds only content that has passed its
          accuracy pass and meets the run-ready bar, and nothing stands there yet. The
          lines above name every item in its true state — as passes land, they become
          plannable here.
        </p>
      ) : (
        <form aria-label="Plan a session"
          data-testid="to-plan-form"
          style={{ display: "grid", gap: 8, maxWidth: 680 }}
          onSubmit={(e) => void savePlan(e)}
        >
          <strong>Plan a session</strong>
          <label>
            Department{" "}
            <select
              data-testid="to-plan-org"
              value={orgId}
              onChange={(e) => {
                setOrgId(e.target.value);
                setCrewId("");
              }}
            >
              {orgs.map((o) => (
                <option key={o.orgId} value={o.orgId}>
                  {o.orgName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Content — passed items only{" "}
            <select
              data-testid="to-plan-content"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              required
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Night{" "}
            <input
              data-testid="to-plan-date"
              type="date"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              required
            />
          </label>
          <label>
            Crew{" "}
            <select
              data-testid="to-plan-crew"
              value={crewId}
              onChange={(e) => setCrewId(e.target.value)}
            >
              <option value="">Whole roster</option>
              {crews.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy} aria-busy={busy} style={{ justifySelf: "start" }} data-testid="to-plan-save">
            Save the plan
          </button>
          <p data-testid="to-plan-message" role="status" style={{ margin: 0 }}>
            {message ?? ""}
          </p>
        </form>
      )}

      {tonight.length > 0 && (
        <div data-testid="to-tonight-panel" style={{ display: "grid", gap: 12 }}>
          <strong>Tonight&apos;s session{tonight.length > 1 ? "s" : ""}</strong>
          {tonight.map((s) => {
            const item = itemById.get(s.contentRef);
            return (
              <article
                key={s.sessionId}
                className="card"
                data-testid="to-tonight-session"
                style={{ maxWidth: 680 }}
              >
                <h3 style={{ marginTop: 0 }}>
                  {item ? item.title : `${s.contentFamily}: ${s.contentRef}`}
                </h3>
                {item?.runSheet ? (
                  <>
                    <TrainingRunSheetView item={item} />
                    <p style={{ marginTop: 12, marginBottom: 0 }}>
                      <button
                        type="button"
                        className="btn"
                        data-testid="to-print-runsheet"
                        onClick={() => setPrintTarget(s)}
                      >
                        🖨️ Print the run sheet
                      </button>
                    </p>
                  </>
                ) : (
                  <p style={{ color: "var(--slate)", marginBottom: 0 }}>
                    This session&apos;s content was referenced at the console; its run
                    sheet stands with its content of record.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <BureauSessionCapture orgs={orgs} sessions={sessions} hideOpenForm />

      {printTarget &&
        (() => {
          const item = itemById.get(printTarget.contentRef);
          if (!item?.runSheet) return null;
          return (
            <TrainingRunSheetPrintDoc
              item={item}
              family={printTarget.contentFamily}
              orgName={orgs.find((o) => o.orgId === printTarget.orgId)?.orgName}
              night={printTarget.scheduledFor}
            />
          );
        })()}
    </div>
  );
}
