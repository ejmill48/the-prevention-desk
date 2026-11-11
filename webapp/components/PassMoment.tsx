"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useAuth } from "@/lib/auth";
import type { LabRecord } from "@/lib/lab-core";
import {
  dashboardMilestones,
  deckMilestone,
  freshestUnfired,
  labMilestone,
  type PassMoment as PassMomentData,
} from "@/lib/pass-moment";
import {
  claimMilestone,
  dismissMilestone,
  EMPTY_LEDGER_JSON,
  ledgerJsonSnapshot,
  parseLedger,
  subscribeLedger,
} from "@/lib/pass-moments-store";
import type { AttemptRecord } from "@/lib/types";

/**
 * THE PASS MOMENT — the encouragement element (lib/pass-moment.ts
 * is the engine; the scoping of record is P&D's Nov 6, 2026 paper,
 * PASSED at PLI). One component family, three mounts in v1:
 *
 *   PassMomentDashboard — the member's dashboard, as a QUIET card.
 *     The Dashboard Principle governs absolutely: this mount sits
 *     below the page's next-action surfaces and yields any layout
 *     contest; its styling is deliberately plainer than everything
 *     above it.
 *   PassMomentDeck — the class decks' after-action face, rendered
 *     inside the deck's own state card when the deck completes.
 *   PassMomentLab — the Lab activity faces, reading the activity's
 *     own record; it appears when the record shows the deed.
 *
 * The element is a distinct element on every face: no score styling,
 * no verdict colors, no shared container with any graded element.
 * It is non-modal, dismissible, and costs the member nothing to
 * ignore. It claims its milestone in the member's ledger when it
 * first shows — a milestone fires once, ever. All ledger/record
 * reads ride useSyncExternalStore (the estate's device-store
 * pattern): the stores are the state.
 */

function PassMomentCard({
  memberId,
  moment,
}: {
  memberId: string;
  moment: PassMomentData;
}) {
  const [dismissed, setDismissed] = useState(false);
  const claimed = useRef(false);
  useEffect(() => {
    if (claimed.current) return;
    claimed.current = true;
    claimMilestone(memberId, moment.id);
  }, [memberId, moment.id]);
  if (dismissed) return null;
  return (
    <aside
      aria-label="A note on your work"
      style={{
        border: "1px solid var(--line, #d8d2c4)",
        borderRadius: 10,
        padding: "12px 14px",
        margin: "14px 0",
        background: "transparent",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <div>
          {moment.lines.map((line, i) => (
            <p
              key={i}
              style={{
                margin: i === 0 ? "0 0 4px" : 0,
                fontWeight: i === 0 ? 600 : 400,
              }}
            >
              {line}
            </p>
          ))}
          {moment.next ? (
            <p style={{ margin: "8px 0 0" }}>
              <Link href={moment.next.href}>{moment.next.label} →</Link>
            </p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="Dismiss this note"
          onClick={() => {
            dismissMilestone(memberId, moment.id);
            setDismissed(true);
          }}
          style={{
            alignSelf: "flex-start",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "1rem",
            lineHeight: 1,
            opacity: 0.6,
            padding: 2,
          }}
        >
          ×
        </button>
      </div>
    </aside>
  );
}

function useLedger(memberId: string | null) {
  const json = useSyncExternalStore(
    subscribeLedger,
    () => ledgerJsonSnapshot(memberId),
    () => EMPTY_LEDGER_JSON,
  );
  return useMemo(() => parseLedger(json), [json]);
}

/** The dashboard mount: the freshest banked milestone the member
 *  has not yet seen, derived from the account's attempt record. */
export function PassMomentDashboard({
  memberId,
  attempts,
}: {
  memberId: string | null;
  attempts: readonly AttemptRecord[] | null;
}) {
  const ledger = useLedger(memberId);
  const moment = useMemo(() => {
    if (!memberId || !attempts) return null;
    return freshestUnfired(
      dashboardMilestones(attempts),
      new Set(ledger.fired),
    );
  }, [memberId, attempts, ledger]);
  if (!memberId || !moment) return null;
  return <PassMomentCard memberId={memberId} moment={moment} />;
}

/** The deck mount: fires inside the deck's state card the moment
 *  the deck's own state reads Complete. */
export function PassMomentDeck({
  classId,
  complete,
}: {
  classId: string;
  complete: boolean;
}) {
  const { user } = useAuth();
  const memberId = user?.id ?? null;
  const ledger = useLedger(memberId);
  const moment = useMemo(() => {
    if (!memberId || !complete) return null;
    const m = deckMilestone(classId, complete);
    return m && !ledger.fired.includes(m.id) ? m : null;
  }, [memberId, classId, complete, ledger]);
  if (!memberId || !moment) return null;
  return <PassMomentCard memberId={memberId} moment={moment} />;
}

const LAB_REC_KEY = "pd_lab_rec_v1";
const EMPTY_REC_JSON = "{}";

function labRecJsonSnapshot(): string {
  try {
    return localStorage.getItem(LAB_REC_KEY) ?? EMPTY_REC_JSON;
  } catch {
    return EMPTY_REC_JSON;
  }
}

function subscribeLabRec(onChange: () => void): () => void {
  // The Lab components write their records with plain setItem (no
  // event), so this face polls while it is open — five seconds is
  // well inside "after the action" for a face the member is on.
  const t = setInterval(onChange, 5000);
  window.addEventListener("storage", onChange);
  window.addEventListener("focus", onChange);
  return () => {
    clearInterval(t);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("focus", onChange);
  };
}

/** The Lab mount: watches the activity's own record while the face
 *  is open and shows the moment when the record banks the deed —
 *  a finished run, or mastery in the Lab's own terms. */
export function PassMomentLab({
  activityId,
  activityTitle,
}: {
  activityId: string;
  activityTitle: string;
}) {
  const { user } = useAuth();
  const memberId = user?.id ?? null;
  const ledger = useLedger(memberId);
  const recJson = useSyncExternalStore(
    subscribeLabRec,
    () => labRecJsonSnapshot(),
    () => EMPTY_REC_JSON,
  );
  const moment = useMemo(() => {
    if (!memberId) return null;
    let rec: LabRecord | null = null;
    try {
      const all = JSON.parse(recJson) as Record<string, LabRecord>;
      rec = all[activityId] ?? null;
    } catch {
      rec = null;
    }
    const m = labMilestone(activityId, activityTitle, rec);
    return m && !ledger.fired.includes(m.id) ? m : null;
  }, [memberId, activityId, activityTitle, recJson, ledger]);
  if (!memberId || !moment) return null;
  return <PassMomentCard memberId={memberId} moment={moment} />;
}
