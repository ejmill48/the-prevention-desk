"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * The Sprint Challenge card's waitlist form — wired to the SAME capture
 * as the gate page (POST /api/launch-list, production `launch_list`
 * table, source "sprint"). Every visitor joins the same way, signed in
 * or out: submit an email and it lands on the Sprint waitlist. The form
 * mirrors the gate form's fields and discipline exactly (honeypot
 * "website" field, cert_interest options, the route's validation /
 * rate-limit / duplicate handling and its 303 redirect contract back
 * to /products with ?l=1 / ?le=1 / ?le=2). The products page threads
 * that state in via `state`; on success this form is replaced by the
 * confirmation. A signed-in member's email is prefilled from their
 * account — prefill only; the submitted email is what is recorded.
 */
export type SprintListState = "ok" | "bad-email" | "error" | null;

export default function SprintWaitlistForm({ state }: { state: SprintListState }) {
  const { user } = useAuth();
  // Prefill is derived, not effected: until the visitor edits the
  // field it shows the signed-in email; any edit (including
  // clearing it) is theirs and is never overwritten.
  const [edited, setEdited] = useState<string | null>(null);
  const email = edited ?? user?.email ?? "";

  if (state === "ok") {
    return (
      <p className="form-ok" role="status">
        You&rsquo;re on the Sprint Challenge waitlist. Cohort dates are announced to this list
        first.
      </p>
    );
  }

  return (
    <>
      <p id="sprint-email-error" className={state === "bad-email" ? "form-error" : undefined} role="alert" style={state === "bad-email" ? undefined : { margin: 0 }}>
        {state === "bad-email" ? <>That email didn&rsquo;t look right. Check it and try again.</> : ""}
      </p>
      <p className={state === "error" ? "form-error" : undefined} role="alert" style={state === "error" ? undefined : { margin: 0 }}>
        {state === "error" ? <>That didn&rsquo;t go through. Please try again in a moment.</> : ""}
      </p>
      <form aria-label="Join the Sprint Challenge waitlist" method="post" action="/api/launch-list">
        <input type="hidden" name="next" value="/store/department#sprint-waitlist" />
        <input type="hidden" name="source" value="sprint" />
        <div className="field">
          <label htmlFor="sprint-email">Email address</label>
          <input
            id="sprint-email"
            type="email" enterKeyHint="go"
            inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
            name="email"
            autoComplete="email"
            required
            aria-invalid={state === "bad-email" ? true : undefined}
            aria-describedby={state === "bad-email" ? "sprint-email-error" : undefined}
            value={email}
            onChange={(e) => setEdited(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="sprint-cert">I&rsquo;m studying for&hellip;</label>
          <select id="sprint-cert" name="cert_interest">
            <option value="">Choose one (optional)</option>
            <option>Fire Inspector II</option>
            <option>Fire Inspector I</option>
            <option>EMT</option>
            <option>Firefighter I/II</option>
            <option>NFPA CFI</option>
            <option>Not sure yet</option>
          </select>
        </div>
        <div className="hp" aria-hidden="true">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div style={{ marginTop: 14 }}>
          <button className="gbtn" type="submit">
            Join the Sprint Challenge waitlist
          </button>
        </div>
      </form>
    </>
  );
}
