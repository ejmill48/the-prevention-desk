"use client";

import { useState } from "react";
import { CORRECTION_CATEGORIES, type CorrectionCategoryId } from "@/lib/corrections";

/**
 * The public "Report a Content Error" form (/corrections/report;
 * Hour 87, adopted Nov 3, 2026 with the misuse fail-safe).
 *
 * FIELD-LEVEL PINPOINT (fail-safe limb 2): the item and the
 * source the reporter believes contradicts it are both required
 * before the submit button can fire — a report without a
 * pinpoint cannot be filed from this face at all. The category
 * (D4's six) and the email (the close-the-loop note's route,
 * D6) are likewise required. The server re-checks everything;
 * this form's discipline is the first gate, not the only one.
 *
 * The face promises a CHECK, never a correction — and prints no
 * response-time promise. The success state is the same words
 * every recorded filing gets: nothing here distinguishes a
 * queued check from a folded duplicate or a receipt close.
 *
 * THE BLOCKER QUESTION (D4's accessibility limb, modeled at
 * intake on the seat's ruling, Nov 3, 2026, 19:03 PST): when
 * the category is "Accessibility barrier," one more field asks
 * the reporter's own answer — does this stop you using the
 * material? It is asked on that category only (the ruled limb
 * is the accessibility class's within-class jump; asking it on
 * every report would outrun the ruling) and it is never
 * required: a filing never fails because the question went
 * unanswered, and an unanswered filing records no signal at
 * all — absence is never read as a blocker claim. The wording
 * below is DRAFT-FOR-QA-CONCURRENCE (the seat left the exact
 * words to App + QA; the behavior it feeds is already ruled).
 */
export default function CorrectionReportForm() {
  const [itemRef, setItemRef] = useState("");
  const [sourceRef, setSourceRef] = useState("");
  const [category, setCategory] = useState<CorrectionCategoryId | "">("");
  const [blocksUse, setBlocksUse] = useState<"" | "yes" | "no">("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "unavailable" | "error">("idle");

  const canSubmit =
    itemRef.trim() !== "" &&
    sourceRef.trim() !== "" &&
    category !== "" &&
    email.trim() !== "" &&
    state !== "sending";

  async function send() {
    setState("sending");
    try {
      const res = await fetch("/api/corrections/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "public",
          itemRef: itemRef.trim(),
          sourceRef: sourceRef.trim(),
          category,
          ...(category === "accessibility" && blocksUse !== ""
            ? { blocksUse: blocksUse === "yes" }
            : {}),
          email: email.trim(),
          note: note.trim(),
        }),
      });
      if (res.status === 503) {
        setState("unavailable");
        return;
      }
      if (!res.ok) throw new Error(`report failed (${res.status})`);
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <p className="form-ok" role="status">
        Your report is recorded — thank you. A reviewer will check the item against the
        source you named, and the outcome will be published in the Corrections Register
        and sent to your email. A report opens a check; it never changes anything by
        itself.
      </p>
    );
  }

  if (state === "unavailable") {
    return (
      <p className="form-error" role="alert">
        The report desk isn&rsquo;t open yet, so this report wasn&rsquo;t recorded.
        Nothing was saved — please hold the report until the desk opens.
      </p>
    );
  }

  return (
    <>
      {state === "error" && (
        <p className="form-error" role="alert">
          That report didn&rsquo;t go through. Check the fields and try again.
        </p>
      )}
      <div className="field">
        <label htmlFor="cor-item">The item — which question or content, exactly?</label>
        <input
          id="cor-item"
          name="cor-item"
          type="text"
          value={itemRef}
          maxLength={200}
          onChange={(e) => setItemRef(e.target.value)}
          placeholder="e.g. Firefighter I, question ff1-042 — or the page and heading you saw it under"
        />
      </div>
      <div className="field">
        <label htmlFor="cor-source">The source you believe contradicts it</label>
        <input
          id="cor-source"
          name="cor-source"
          type="text"
          value={sourceRef}
          maxLength={600}
          onChange={(e) => setSourceRef(e.target.value)}
          placeholder="e.g. NFPA 1010 (2024) §6.3, or IFSTA Essentials 7th ed., ch. 9"
        />
      </div>
      <div className="field">
        <label htmlFor="cor-category">What kind of error?</label>
        <select
          id="cor-category"
          name="cor-category"
          value={category}
          onChange={(e) => {
            const next = e.target.value as CorrectionCategoryId;
            setCategory(next);
            /* The blocker answer belongs to the accessibility
               category alone — it never rides another filing. */
            if (next !== "accessibility") setBlocksUse("");
          }}
        >
          <option value="">Choose one…</option>
          {CORRECTION_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      {category === "accessibility" && (
        <div className="field">
          <label htmlFor="cor-blocks">
            Does this barrier stop you from using the material? (optional)
          </label>
          <select
            id="cor-blocks"
            name="cor-blocks"
            value={blocksUse}
            onChange={(e) => setBlocksUse(e.target.value as "" | "yes" | "no")}
          >
            <option value="">Choose one…</option>
            <option value="yes">Yes — it stops me using it</option>
            <option value="no">No — I can still get to the material</option>
          </select>
        </div>
      )}
      <div className="field">
        <label htmlFor="cor-email">Your email — the outcome is sent here</label>
        <input
          id="cor-email"
          name="cor-email"
          type="email"
          value={email}
          maxLength={320}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div className="field">
        <label htmlFor="cor-note">Anything else the reviewer should know? (optional)</label>
        <input
          id="cor-note"
          name="cor-note"
          type="text"
          value={note}
          maxLength={1000}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <button type="button" className="btn" disabled={!canSubmit} aria-busy={state === "sending"} onClick={send}>
        {state === "sending" ? "Recording…" : "File the report"}
      </button>
      <span role="status" className="sr-only">{state === "sending" ? "Recording…" : ""}</span>
      <p className="fine">
        Both pinpoint fields are required: a check needs an item and a source to check it
        against. Reports without them can&rsquo;t be filed here.
      </p>
    </>
  );
}
