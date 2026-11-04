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
  const [email, setEmail] = useState("");

  // Prefill from the signed-in account whenever the auth user object
  // changes (the old effect's trigger) — applied during render, so the
  // prefill lands in the same commit as the auth state that carries it.
  // Prefill only: the only-if-empty guard is unchanged.
  const [seenUser, setSeenUser] = useState(user);
  if (seenUser !== user) {
    setSeenUser(user);
    if (user?.email) {
      setEmail((current) => (current === "" ? user.email : current));
    }
  }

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
      {state === "bad-email" && (
        <p className="form-error" role="alert">
          That email didn&rsquo;t look right. Check it and try again.
        </p>
      )}
      {state === "error" && (
        <p className="form-error" role="alert">
          That didn&rsquo;t go through. Please try again in a moment.
        </p>
      )}
      <form method="post" action="/api/launch-list">
        <input type="hidden" name="next" value="/products#sprint-waitlist" />
        <input type="hidden" name="source" value="sprint" />
        <div className="field">
          <label htmlFor="sprint-email">Email address</label>
          <input
            id="sprint-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
