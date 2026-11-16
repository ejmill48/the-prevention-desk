"use client";

import { useState } from "react";
import { FOUNDING_TESTER_DONE_LINE } from "@/lib/founding-tester";

/**
 * The Founding Tester entry form (/enter; Eric's funnel-cure
 * ruling via the seat, Nov 11, 2026) — the whole mechanic is
 * this form: name + email, one submit, done. No account, no
 * gate password, no other fields.
 *
 * The honeypot ("website", in the off-screen .hp container) is
 * the launch-list capture's bot trap, carried over whole: a
 * human never sees or fills it; a filled one is answered with
 * the same success by the route, and nothing is stored.
 *
 * States mirror the route's answers exactly: sent (the done
 * line of record) · closed (the window ended while the face
 * stood open — 410) · unavailable (the entry store isn't open
 * yet — 503; the entry was NOT recorded and the face says so)
 * · error (the route's plain line, or a transport failure).
 * The server re-checks every field; this form's checks are
 * the first gate, never the only one.
 */
export default function FoundingTesterEntryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<
    "idle" | "sending" | "sent" | "closed" | "unavailable" | "error"
  >("idle");
  const [errorLine, setErrorLine] = useState("");

  const canSubmit =
    name.trim() !== "" && email.trim() !== "" && state !== "sending";

  async function send() {
    setState("sending");
    setErrorLine("");
    try {
      const res = await fetch("/api/public/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          website,
        }),
      });
      if (res.status === 410) {
        setState("closed");
        return;
      }
      if (res.status === 503) {
        setState("unavailable");
        return;
      }
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setErrorLine(
          data?.error ?? "That entry didn\u2019t go through. Check the fields and try again.",
        );
        setState("error");
        return;
      }
      setState("sent");
    } catch {
      setErrorLine("That entry didn\u2019t go through. Check the fields and try again.");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <p className="form-ok" role="status">
        {FOUNDING_TESTER_DONE_LINE}
      </p>
    );
  }

  if (state === "closed") {
    return (
      <p className="form-error" role="alert">
        Entries just closed \u2014 the window ended Sunday, Nov 15, 2026, at
        10:06 AM PT, so this entry wasn&rsquo;t recorded.
      </p>
    );
  }

  if (state === "unavailable") {
    return (
      <p className="form-error" role="alert">
        The entry desk isn&rsquo;t open yet, so this entry wasn&rsquo;t
        recorded. Nothing was saved \u2014 please check back shortly.
      </p>
    );
  }

  return (
    <>
      {state === "error" && (
        <p className="form-error" role="alert">
          {errorLine}
        </p>
      )}
      <div className="field">
        <label htmlFor="ft-name">Your name</label>
        <input
          id="ft-name"
          type="text"
          value={name}
          maxLength={120}
          autoComplete="name"
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alex Rivera"
        />
      </div>
      <div className="field">
        <label htmlFor="ft-email">Your email</label>
        <input
          id="ft-email"
          type="email"
          value={email}
          maxLength={254}
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div className="hp" aria-hidden="true">
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      <button type="button" className="btn" disabled={!canSubmit} onClick={send}>
        {state === "sending" ? "Entering\u2026" : "Enter"}
      </button>
      <p className="fine">
        One entry per person. Your name and email are recorded for the pick
        and the tester grant \u2014 for nothing else.
      </p>
    </>
  );
}
