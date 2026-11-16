import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import FoundingTesterEntryForm from "@/components/FoundingTesterEntryForm";
import {
  FOUNDING_TESTER_CLOSE_LINE,
  FOUNDING_TESTER_OFFER_LINE,
  foundingTesterEntriesOpen,
} from "@/lib/founding-tester";

const DESCRIPTION =
  "Enter for a Founding Tester seat at The Prevention Desk: All-Access + PLUS through Dec 31, 2026. One form \u2014 name and email \u2014 and you\u2019re in. Entries close Sunday, Nov 15, 2026, 10:06 AM PT.";

export const metadata: Metadata = {
  title: "Founding Tester Entry \u2014 The Prevention Desk",
  alternates: { canonical: "/enter" },
  openGraph: {
    title: "Founding Tester Entry \u2014 The Prevention Desk",
    description: DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Founding Tester Entry \u2014 The Prevention Desk",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Founding Tester Entry \u2014 The Prevention Desk",
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
  description: DESCRIPTION,
};

/**
 * FOUNDING TESTER ENTRY (Eric's funnel-cure ruling via the seat,
 * Nov 11, 2026) — the one step the Nov 8 posts never had. Those
 * posts drew 94 measured views and zero entries: no link on the
 * posts, no form anywhere, the mechanic tag/share only. This
 * face is the entire cure: ONE public link, ONE form (name +
 * email), entries counted in the store (migration 0071's
 * founding_tester_entries), done.
 *
 * GATE CLASS: PUBLIC — /enter and /api/public/enter stand in
 * GATE_PUBLIC_PATHS (lib/film.ts) by exact name on this ruling
 * itself: a door a signed-out visitor cannot reach does not
 * exist. No gate password, no sign-in, no other fields.
 *
 * THE WINDOW IS THE PAGE'S STATE: before the close (Sunday,
 * Nov 15, 2026, 10:06 AM PT — the deadline the posts printed)
 * the face carries the form; at and after it, the closed state
 * stands in the form's place, and the route refuses server-side
 * on the same shared decision (lib/founding-tester.ts), so face
 * and route can never disagree. The wrapper below renders the
 * face per request (connection()), so the state a visitor meets
 * is the state of the window at their visit — never a baked
 * copy from before the close.
 */
/* The window's state at this request — the clock read stands in
 * a plain helper, the bureau pages' form, and the decision itself
 * is the shared module's, so the face and the route read the same
 * window the same way. */
function entryOpenNow(): boolean {
  return foundingTesterEntriesOpen(Date.now());
}

function EnterPageFace() {
  const open = entryOpenNow();
  return (
    <>
      <section>
        <p className="qotd-domain">Founding Tester</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>
          Enter for a Founding Tester seat
        </h1>
        <p className="lede">{FOUNDING_TESTER_OFFER_LINE}</p>
        <p style={{ maxWidth: 680 }}>
          One form \u2014 your name and email \u2014 and you&rsquo;re in. No
          account, no password. Every entry is counted in the entry store,
          and the pick is announced after entries close.
        </p>
        <p style={{ maxWidth: 680 }}>
          <b>{FOUNDING_TESTER_CLOSE_LINE}</b>
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div style={{ maxWidth: 680 }}>
          {open ? (
            <FoundingTesterEntryForm />
          ) : (
            <p className="form-error" role="alert">
              Entries are closed \u2014 the window ended Sunday, Nov 15, 2026,
              at 10:06 AM PT. The pick is announced from the entries
              recorded before the close.
            </p>
          )}
        </div>
      </section>
    </>
  );
}

async function EnterPageRequest() {
  await connection();
  return <EnterPageFace />;
}

export default function EnterPage() {
  return (
    <div className="mbr">
      <Suspense fallback={<p className="lede">Hold on&hellip;</p>}>
        <EnterPageRequest />
      </Suspense>
    </div>
  );
}
