import type { Metadata } from "next";
import Link from "next/link";
import CorrectionReportForm from "@/components/CorrectionReportForm";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";

const DESCRIPTION =
  "Report a content error on The Prevention Desk: name the item and the source you believe contradicts it, and a reviewer checks it against that source. A report opens a check — never a change — and every decided report is published in the Corrections Register.";

export const metadata: Metadata = {
  title: "Report a Content Error — The Prevention Desk",
  alternates: { canonical: "/corrections/report" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/corrections/report",
    locale: "en_US",
    title: "Report a Content Error — The Prevention Desk",
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Report a Content Error — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Report a Content Error — The Prevention Desk",
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Report a Content Error — The Prevention Desk" }],
  },
  description: DESCRIPTION,
};

/**
 * REPORT A CONTENT ERROR (Hour 87; adopted Nov 3, 2026 with the
 * misuse fail-safe as a condition) — the public intake face of
 * the corrections family, sibling to the Public Challenge Log
 * and the Corrections Register at /corrections.
 *
 * The adoption's discipline, printed on the face:
 *  - a report opens a CHECK, never a change — nothing is edited,
 *    withdrawn, or answered on a report alone;
 *  - the form requires the pinpoint at field level (the item +
 *    the source believed to contradict it);
 *  - every decided report publishes in the Corrections Register,
 *    and the reporter receives one close-the-loop note (D6);
 *  - NO response-time promise is printed, anywhere.
 *
 * GATE CLASS: PUBLIC — this exact name joins GATE_PUBLIC_PATHS
 * (lib/film.ts) on the adoption itself: the intake is a public
 * named path by the ruling that created it, like the log it
 * feeds. Signed-in members get the same intake in-product as the
 * post-set review flag; both channels file into one queue.
 */
function ReportContentErrorPageFace() {
  return (
    <div className="cnt">
      <section>
        <p className="qotd-domain">The record · Corrections</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>Report a Content Error</h1>
        <p className="lede">
          Found something on the Desk you believe is wrong? Name it here — the item,
          and the source you believe contradicts it — and a reviewer checks the item
          against that source. That is all a report does, and it is a real thing: the
          check happens against the cited source, the decision is published in the{" "}
          <Link className="doorlink" href="/corrections">
            Corrections Register
          </Link>
          , and one short note with the outcome comes back to your email.
        </p>
        <p style={{ maxWidth: 680 }}>
          A report opens a check — never a change. Nothing is edited or withdrawn on
          a report alone, and no score is ever adjusted by reporting. If the check
          finds the item wrong, the correction lands and the Register entry carries
          its date; if the item stands, the note says why, in plain words.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>File a report</h2>
        <div style={{ maxWidth: 680 }}>
          <CorrectionReportForm />
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p className="fine" style={{ margin: 0, maxWidth: 760 }}>
          Reports are recorded with the email you give, so the outcome can reach you —
          that address is used for the check and its note, and for nothing else.
          Decided reports publish in the Register without any reporter&rsquo;s name.
          Challenging a scored question through the Challenge Desk is a different,
          free-standing right — see the{" "}
          <Link href="/corrections-policy">corrections policy</Link>.
        </p>
      </section>
    </div>
  );
}

/* B-0b GATE WRAPPER (Eric's ruling, Nov 8, 2026): this face
   stood publicly readable while the estate is gated — the
   platform served its prerendered file to cookie-less visitors
   without the proxy running (Gap Hunt B-0). The wrapper puts
   the whole face behind a request-time child that reads the
   gate cookie, so the response is per-request, is marked
   private / no-store by the proxy's cure mark, and the gate
   stands in front of the face. The face's content is
   unchanged. */
async function ReportContentErrorPageGate() {
  await connection();
  (await cookies()).get(GATE_COOKIE);
  return <ReportContentErrorPageFace />;
}

export default function ReportContentErrorPage() {
  return (
    <Suspense fallback={<p className="lede">Hold on…</p>}>
      <ReportContentErrorPageGate />
    </Suspense>
  );
}
