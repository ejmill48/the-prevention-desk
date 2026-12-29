"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * MANAGING OFFICER PATHWAY — the self-tracked checklists (the MVP's
 * tracker limb, built Nov 10, 2026 on the Division's READINESS
 * PATHWAY SCOPE, PLI-verified + conform rider landed).
 *
 * TWO LISTS, ONE STORE: the prerequisite five (in the gate's own
 * order) and the five-part application package. Each item carries a
 * completion toggle the member sets for themselves; the marks
 * persist in this device's localStorage under pd_mo_readiness_v1.
 * No server writes, no account data, nothing is transmitted: the
 * Desk does not verify, receive, or certify any completion — the
 * face says so in words, at both lists. The courses themselves are
 * taken through NFA Online / FEMA EMI at their own homes, linked
 * from each row; the Desk does not host, mirror, or certify any
 * of them.
 */

const STORE_KEY = "pd_mo_readiness_v1";

interface TrackItem {
  id: string;
  title: string;
  detail: string;
  link?: { href: string; label: string };
}

const PREREQUISITES: TrackItem[] = [
  {
    id: "q0890",
    title: "Q0890 — Introduction to Emergency Response to Terrorism",
    detail:
      "The NFA's own course, taken through NFA Online at its self-study home. The Desk does not host, mirror, or certify it.",
    link: {
      href: "https://www.usfa.fema.gov/nfa/courses/online/self-study.html",
      label: "usfa.fema.gov — the NFA self-study courses home →",
    },
  },
  {
    id: "ics100",
    title: "ICS-100 (Q0462)",
    detail:
      "Introduction to the Incident Command System, taken through FEMA (EMI Independent Study) — FEMA examines it and issues its certificate; the Desk does not offer, issue, or grant it.",
    link: {
      href: "https://training.fema.gov/is/courseoverview.aspx?code=IS-100.c",
      label: "training.fema.gov — the IS-100.c course page →",
    },
  },
  {
    id: "ics200",
    title: "ICS-200 (Q0463)",
    detail:
      "Basic Incident Command System for Initial Response, taken through FEMA (EMI Independent Study) — FEMA examines it and issues its certificate; the Desk does not offer, issue, or grant it.",
    link: {
      href: "https://training.fema.gov/is/courseoverview.aspx?code=IS-200.c",
      label: "training.fema.gov — the IS-200.c course page →",
    },
  },
  {
    id: "is700b",
    title: "IS-700.B",
    detail:
      "An Introduction to the National Incident Management System, taken through FEMA (EMI Independent Study) — FEMA examines it and issues its certificate; the Desk does not offer, issue, or grant it.",
    link: {
      href: "https://training.fema.gov/is/courseoverview.aspx?code=IS-700.b",
      label: "training.fema.gov — the IS-700.b course page →",
    },
  },
  {
    id: "is800d",
    title: "IS-800.D",
    detail:
      "National Response Framework, An Introduction, taken through FEMA (EMI Independent Study) — FEMA examines it and issues its certificate; the Desk does not offer, issue, or grant it.",
    link: {
      href: "https://training.fema.gov/is/courseoverview.aspx?code=IS-800.d",
      label: "training.fema.gov — the IS-800.d course page →",
    },
  },
];

const PACKAGE: TrackItem[] = [
  {
    id: "essay",
    title: "1 · The essay — your own words, 1,500 maximum",
    detail:
      "The essay answers “Why are you the ideal candidate for the Managing Officer Program?” in 1,500 words maximum, attached as a PDF. Per the Handbook it must be original, written by the applicant, and free of plagiarism. The Desk's help here is craft only — the question's anatomy, structure, evidence selection from your own record, revision discipline. The Desk provides no draft text and no model essay, and no sentence of Desk help is yours to submit: the words must be the applicant's own because the program requires it.",
  },
  {
    id: "letter",
    title: "2 · The chief's letter — letterhead, wet or secure signature",
    detail:
      "A signed letter of recommendation from the head of department, on official letterhead, with an original (wet) or secure digital signature. “Typed signatures or unsigned letters will not be accepted.” The letter is the chief's: the Desk drafts no letter and scripts no chief. What the Desk teaches is the logistics — ask early, so the formality is never the reason an application fails.",
  },
  {
    id: "resume",
    title: "3 · The resume or CV — formal, as a PDF",
    detail:
      "A formal resume or CV, attached as a PDF. This is the document the gate's training requirement reads against (see the readiness map below) — it documents your record in your own words.",
  },
  {
    id: "orgchart",
    title: "4 · The organization chart — your current position shown",
    detail:
      "An organization chart showing the applicant's current position in their agency.",
  },
  {
    id: "contract",
    title: "5 · The participant contract — signed, wet or secure digital",
    detail:
      "A signed participant contract — wet or secure digital signature. The contract is provided at application time; the formality is the point: an unsigned or typed-signature contract does not stand.",
  },
];

type Marks = Record<string, boolean>;

const EMPTY_MARKS: Marks = {};
const CHANGE_EVENT = "pd-mo-readiness";

let marksCache: { raw: string | null; view: Marks } | null = null;

function subscribeMarks(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function readMarksView(): Marks {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {
    raw = null;
  }
  if (marksCache && marksCache.raw === raw) return marksCache.view;
  let view: Marks = {};
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        /* CX3c source-audit cure (Dec 29, 2026): the marks shape
           is boolean-only — a non-boolean value (a hand-edited or
           foreign store) is not a mark and never counts toward
           completion. Boolean entries pass through untouched;
           the stored bytes themselves are never rewritten by a
           read. */
        for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
          if (typeof v === "boolean") view[k] = v;
        }
      }
    } catch {
      view = {};
    }
  }
  marksCache = { raw, view };
  return view;
}

export function writeMark(id: string, next: boolean): boolean {
  const out = { ...readMarksView(), [id]: next };
  const payload = JSON.stringify(out);
  let ok = true;
  try {
    localStorage.setItem(STORE_KEY, payload);
    /* CX3c source-audit cure: a non-throwing setItem is not
       proof — the write counts only when the readback is the
       exact payload, so a silent drop is reported as a failed
       write instead of wearing a saved mark. */
    if (localStorage.getItem(STORE_KEY) !== payload) ok = false;
  } catch {
    /* CX3c C2: a failed write is reported to the caller — the mark
       reverts on re-read and the face must say why, never silently. */
    ok = false;
  }
  marksCache = null;
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return ok;
}

/* CX3c C2: read health is a named state — corrupt marks and a blocked
   read never collapse silently to "nothing marked".
   CX3c source-audit cure (Dec 29, 2026): only a missing key is
   "none" (existing empty-string bytes are corrupt, not none),
   and an object whose values are not all booleans is the wrong
   shape — corrupt, not saved. */
export function readMarksHealth(): "none" | "saved" | "corrupt" | "blocked" {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {
    return "blocked";
  }
  if (raw === null) return "none";
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return "corrupt";
    }
    return Object.values(parsed as Record<string, unknown>).every(
      (v) => typeof v === "boolean",
    )
      ? "saved"
      : "corrupt";
  } catch {
    return "corrupt";
  }
}

function TrackList({
  items,
  marks,
  onToggle,
  listName,
  hydrated,
}: {
  items: TrackItem[];
  marks: Marks;
  onToggle: (id: string, next: boolean) => void;
  listName: string;
  hydrated: boolean;
}) {
  const done = items.filter((i) => marks[i.id]).length;
  return (
    <div>
      <div style={{ display: "grid", gap: 10 }}>
        {items.map((item) => {
          const checked = !!marks[item.id];
          return (
            <article className="card" key={item.id} style={{ maxWidth: 680 }}>
              <label
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "flex-start",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => onToggle(item.id, e.target.checked)}
                  style={{ marginTop: 4, width: 18, height: 18, flexShrink: 0 }}
                  aria-label={`Mark complete: ${item.title}`}
                />
                <span>
                  <strong>{item.title}</strong>
                  {checked ? " — complete ✓" : ""}
                </span>
              </label>
              <p>{item.detail}</p>
              {item.link ? (
                <p style={{ marginBottom: 0 }}>
                  <a href={item.link.href} rel="noopener noreferrer">{item.link.label}</a>
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
      {/* CX3c C3+C5: count announces via status; before hydration the
          server snapshot never wears "nothing marked". */}
      <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid={`to-mo-progress-${listName}`} role="status">
        {hydrated
          ? `${done} of ${items.length} marked complete — self-tracked on this device only. The Desk does not verify, receive, or certify any completion.`
          : "Loading your marks from this device…"}
      </p>
    </div>
  );
}

export default function ManagingOfficerTracker() {
  const marks = useSyncExternalStore(subscribeMarks, readMarksView, () => EMPTY_MARKS);
  const [hydrated, setHydrated] = useState(false);
  const [health, setHealth] = useState<"none" | "saved" | "corrupt" | "blocked" | null>(null);
  const [writeFailed, setWriteFailed] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage mark health is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch — one mount update, no cascade
    setHealth(readMarksHealth());
    setHydrated(true);
  }, []);

  /* CX3c source-audit cure (Dec 29, 2026): health was assigned
     only at mount, so a corrupt/blocked warning could persist
     after a successful edit healed the store, and a cross-tab
     change never moved it. Health is re-read on every store
     change this face can observe — its own writes (the change
     event writeMark dispatches) and other tabs' writes (the
     storage event) — so the warning always describes the bytes
     as they stand now. */
  useEffect(() => {
    const refresh = () => setHealth(readMarksHealth());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  function toggle(id: string, next: boolean) {
    setWriteFailed(!writeMark(id, next));
    setHealth(readMarksHealth());
  }

  return (
    <div data-testid="to-mo-tracker">
      <div className="locknote" style={{ maxWidth: 680, marginBottom: 16 }}>
        🗂️ <strong>How this tracking works:</strong> the two checklists below are
        yours to mark as you complete each piece. Your marks are self-tracked on
        this device only — stored in this browser, sent nowhere, tied to no
        account. The Desk does not verify, receive, or certify any completion,
        and no mark here satisfies any NFA requirement.
      </div>
      <p role="alert" style={{ maxWidth: 680 }}>
        {writeFailed
          ? "That mark could not be saved on this device, so it did not stick — the checklist shows what is actually stored. Free up browser storage or leave private mode, then mark it again."
          : health === "corrupt"
            ? "Your saved marks on this device could not be read, so the checklists start unmarked — the stored copy has not been overwritten. Marking an item saves a fresh set of marks on this device."
            : health === "blocked"
              ? "This browser would not let the tracker read its saved marks, so the checklists start unmarked — any saved marks were not touched."
              : ""}
      </p>

      <h2>The prerequisite five — complete at the time of application</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        Per the Handbook and the program&apos;s curriculum page, these five are
        complete <strong>at the time of application</strong>, in the gate&apos;s
        own order, under the program&apos;s printed rule:{" "}
        <em>
          “You must complete these courses prior to admission to the Managing
          Officer Program. Substitutions are not allowed.”
        </em>{" "}
        Each is taken through NFA Online / FEMA EMI at its own home, linked from
        its row — the Desk does not host, mirror, or certify any of the five.
      </p>
      <TrackList items={PREREQUISITES} marks={marks} onToggle={toggle} listName="prerequisites" hydrated={hydrated} />

      <h2 style={{ marginTop: 28 }}>The package — five parts, formalities at full prominence</h2>
      <p className="lede" style={{ maxWidth: 680 }}>
        The application package has five parts. A rejected formality is a
        preparation failure this checklist exists to prevent — so the
        formalities print at the same prominence as the deadline: signatures
        wet or secure digital where signatures are required, PDFs where PDFs
        are required.
      </p>
      <TrackList items={PACKAGE} marks={marks} onToggle={toggle} listName="package" hydrated={hydrated} />
    </div>
  );
}
