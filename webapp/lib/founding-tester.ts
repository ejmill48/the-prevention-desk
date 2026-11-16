/**
 * FOUNDING TESTER ONE-STEP ENTRY — the shared, pure decision module
 * (Eric's funnel-cure ruling via the seat, Nov 11, 2026).
 *
 * The defect this cures: the Founding Tester posts (Nov 8, 2026)
 * drew 94 measured views and ZERO entries — no link on the posts,
 * no entry form anywhere; the mechanic was tag/share only. The
 * cure is one step: ONE public link (/enter) → ONE form (name +
 * email) → entries land in a named store, counted → done.
 *
 * This module is the ONE place the entry window and the entry
 * rules live. The face (app/enter/page.tsx) and the receiving end
 * (app/api/public/enter/route.ts) both decide through here, so
 * the page can never show an open form the route would refuse,
 * nor a closed face while the route still accepts. The store
 * write itself lives in lib/founding-tester.server.ts; nothing
 * in this module touches the network, the clock, or the store —
 * every function takes `nowMs` from its caller, which is what
 * lets the deadline be exercised at shifted clocks in proof.
 *
 * THE WINDOW: entries close Sunday, Nov 15, 2026, 10:06 AM PT —
 * the close the Nov 8 posts themselves printed (the live post's
 * own deadline). PT in mid-November is PST (UTC−8), so the close
 * instant is 2026-11-15T18:06:00Z. At and after it, the face
 * shows its closed state and the route refuses: the public
 * exemption in GATE_PUBLIC_PATHS (lib/film.ts) never becomes an
 * open-ended intake.
 */

export const FOUNDING_TESTER_CLOSE_ISO = "2026-11-15T18:06:00.000Z";
export const FOUNDING_TESTER_CLOSE_MS = Date.parse(FOUNDING_TESTER_CLOSE_ISO);

/** The close line, in the form the face prints it. */
export const FOUNDING_TESTER_CLOSE_LINE =
  "Entries close Sunday, Nov 15, 2026, 10:06 AM PT.";

/** The done state's words (the seat's charge, Nov 11, 2026). */
export const FOUNDING_TESTER_DONE_LINE =
  "You\u2019re in. Entries close Nov 15 \u2014 the pick is announced after.";

/** The offer, in one line (the adopted Founding Tester term:
 *  All-Access + PLUS through Dec 31, 2026). */
export const FOUNDING_TESTER_OFFER_LINE =
  "A founding tester seat \u2014 All-Access + PLUS through Dec 31, 2026.";

export function foundingTesterEntriesOpen(nowMs: number): boolean {
  return nowMs < FOUNDING_TESTER_CLOSE_MS;
}

/* Entry validation — the estate's email shape (the launch-list
 * capture's own test, app/api/launch-list) and a name bound. The
 * server re-checks everything the form checks; the form's checks
 * are the first gate, never the only one. */
export const FOUNDING_TESTER_EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const FOUNDING_TESTER_NAME_MAX = 120;
export const FOUNDING_TESTER_EMAIL_MAX = 254;

export interface FoundingTesterEntry {
  name: string;
  email: string;
}

/**
 * The route's whole decision, as a discriminated union — the
 * route handler is a thin shell over this function plus the
 * store write, and the proof harness exercises THIS function at
 * shifted clocks (post-deadline refusal included).
 *
 *  - "bot"     — the honeypot field is filled. The route answers
 *                pretend-success and stores nothing (the
 *                launch-list capture's discipline).
 *  - "closed"  — the window has closed. The route refuses (410)
 *                and the face shows its closed state.
 *  - "invalid" — a field fails; `field` names which, `error` is
 *                the plain line the face shows.
 *  - "accept"  — the normalized entry (name trimmed, email
 *                trimmed + lowercased, the estate's capture
 *                normalization) is ready to store.
 */
export type FoundingTesterDecision =
  | { kind: "bot" }
  | { kind: "closed" }
  | { kind: "invalid"; field: "name" | "email"; error: string }
  | { kind: "accept"; entry: FoundingTesterEntry };

export function decideFoundingTesterSubmission(
  body: unknown,
  nowMs: number,
): FoundingTesterDecision {
  const fields =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  // Honeypot first: a filled hidden field means a bot, whatever
  // else the body carries (the launch-list order of checks).
  if (String(fields.website ?? "").trim() !== "") {
    return { kind: "bot" };
  }

  if (!foundingTesterEntriesOpen(nowMs)) {
    return { kind: "closed" };
  }

  const name = String(fields.name ?? "").trim();
  if (name.length < 1 || name.length > FOUNDING_TESTER_NAME_MAX) {
    return {
      kind: "invalid",
      field: "name",
      error: "Add your name so the Desk knows who entered.",
    };
  }

  const email = String(fields.email ?? "")
    .trim()
    .toLowerCase();
  if (
    email.length < 3 ||
    email.length > FOUNDING_TESTER_EMAIL_MAX ||
    !FOUNDING_TESTER_EMAIL_SHAPE.test(email)
  ) {
    return {
      kind: "invalid",
      field: "email",
      error: "That email didn\u2019t look right. Check it and try again.",
    };
  }

  return { kind: "accept", entry: { name, email } };
}
