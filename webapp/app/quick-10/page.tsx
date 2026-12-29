import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";
import { sampleFor } from "@/lib/questions";
import { CERTS, CERT_ORDER, isCertSlug } from "@/lib/certs";
import Quick10Runner from "@/components/Quick10Runner";

/**
 * Quick 10 — the Free Sample Pack's public window (B-1a, ruled Oct 30,
 * 2026; built Oct 31, 2026). The public free form is a window into
 * the pinned sample pack: the first 10 questions of each track's
 * fixed 15, shown publicly; the pack itself stays whole and
 * unchanged behind the gate, and the last 5 of each pack are never
 * public. The window reuses sampleFor(cert, 10) — no new machinery,
 * no substitution, no rotation, no per-visitor draw.
 *
 * Public while gated: this exact route name stands in
 * GATE_PUBLIC_PATHS (lib/film.ts), so the proxy lets a signed-out
 * visitor traverse it; the gate face doors here. No price appears
 * on this surface (C-2). Proof first, then capture (C-3): the
 * launch-list form sits below the window, never ahead of it, and
 * no account or email is required to play.
 *
 * D-5 measurement term: signups from this surface carry
 * source=quick10 on the launch-list rail (app/api/launch-list),
 * so the first run's waitlist conversion counts by source. The
 * first run is framed as a test with a pre-registered read —
 * completion and waitlist conversion counted before any standing
 * program is declared. Indexing follows the free-door posture
 * (noindex) until the launch sitting flips it as one decision.
 */

export const metadata: Metadata = {
  title: "Quick 10 — Free Sample Window — The Prevention Desk",
  description:
    "The first 10 questions of each track's fixed 15-question sample pack, free to play. No account, no email to play.",
  robots: { index: false, follow: false },
};

const CERT_OPTIONS = [
  "Fire Inspector II",
  "Fire Inspector I",
  "EMT",
  "Firefighter I/II",
  "NFPA CFI",
  "HazMat",
  "Crew / department",
  "Not sure yet",
] as const;

export default function Quick10Page({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className="lede">Hold on — opening the window…</p>}>
      <Quick10Face searchParams={searchParams} />
    </Suspense>
  );
}

async function Quick10Face({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  (await cookies()).get(GATE_COOKIE); // B-0b (Nov 8, 2026): the gate-cookie read makes this response per-request — see the wrapper note in app/pricing/page.tsx
  const sp = (await searchParams) ?? {};
  const certRaw = Array.isArray(sp.cert) ? sp.cert[0] : sp.cert;
  const cert = certRaw !== undefined && isCertSlug(certRaw) ? certRaw : "ff1";
  const questions = sampleFor(cert, 10).map((q) => ({
    stem: q.stem,
    options: q.options,
    answerIndex: q.answerIndex,
    explanation: q.explanation,
    citation: q.citation,
  }));
  const listState =
    sp.l === "1"
      ? "ok"
      : sp.le === "1"
        ? "bad-email"
        : sp.le === "2"
          ? "error"
          : null;
  const next = `/quick-10?cert=${cert}`;

  return (
    <section style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px" }}>
      <p>Free Sample Window · The Prevention Desk</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>Quick 10</h1>
      <p>
        <strong>Ten free questions</strong> — the first 10 of each
        track&rsquo;s fixed 15-question sample pack. Pick an answer
        and the key opens: the explanation, and the code section
        behind it. No account, no email. The last 5 never leave the
        gate — this window shows 10, permanently.
      </p>
      <nav aria-label="Choose a track" style={{ margin: "16px 0" }}>
        {CERT_ORDER.map((slug) => (
          <span key={slug} style={{ marginRight: 12 }}>
            {slug === cert ? (
              <b aria-current="page">{CERTS[slug].name}</b>
            ) : (
              <Link href={`/quick-10?cert=${slug}`}>{CERTS[slug].name}</Link>
            )}
          </span>
        ))}
      </nav>
      <Quick10Runner questions={questions} />
      <section aria-label="Get the launch email" style={{ marginTop: 32 }}>
        <h2>Get the launch email.</h2>
        <p>
          Join the launch list and you&rsquo;ll get the free 15-question
          sample pack the day we open.
        </p>
        {listState === "ok" && (
          <p role="status">
            You&rsquo;re on the list. Watch your inbox on launch day.
          </p>
        )}
        {listState === "bad-email" && (
          <p role="alert">
            That email didn&rsquo;t look right. Check it and try again.
          </p>
        )}
        {listState === "error" && (
          <p role="alert">
            That didn&rsquo;t go through. Please try again in a moment.
          </p>
        )}
        {listState !== "ok" && (
          <form method="post" action="/api/launch-list" aria-label="Get the launch email">
            <input type="hidden" name="next" value={next} />
            <input type="hidden" name="source" value="quick10" />
            <div className="field" style={{ marginBottom: 12 }}>
              <label htmlFor="q10-email">Email address</label>
              <input
                id="q10-email"
                type="email"
                name="email"
                autoComplete="email"
                required
              />
            </div>
            <div className="field" style={{ marginBottom: 12 }}>
              <label htmlFor="q10-cert">I&rsquo;m studying for&hellip;</label>
              <select id="q10-cert" name="cert_interest">
                <option value="">Choose one (optional)</option>
                {CERT_OPTIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <button type="submit">Email me when it&rsquo;s live</button>
            <p>One launch email. No spam, unsubscribe anytime.</p>
          </form>
        )}
      </section>
    </section>
  );
}
