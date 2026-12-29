import type { Metadata } from "next";
import Link from "next/link";
import { CHECKER_EXAMS, claimById, type SourceClaim } from "@/lib/source-facts";
import { BANK_MAP_META, BANK_MAP_ROWS, type BankMapRow } from "@/lib/bank-maps-data";

export const metadata: Metadata = {
  title: "The Published Maps — Editions and Banks in Print — The Prevention Desk",
  alternates: { canonical: "/maps" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/maps",
    locale: "en_US",
    title: "The Published Maps — The Prevention Desk",
    description:
      "Two maps, in print: the reference editions each exam keys to, bank by bank, beside what each Desk bank is built on — and the banks themselves: landed status and per-item verification tallies, counted from the bank records.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Published Maps — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Published Maps — The Prevention Desk",
    description:
      "The reference editions each exam keys to, bank by bank — and the banks in print: status and verification tallies from the bank records.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Published Maps — The Prevention Desk" }],
  },
  description:
    "Two maps, in print: the reference editions each exam keys to, bank by bank, beside what each Desk bank is built on — and the banks themselves: landed status and per-item verification tallies, counted from the bank records.",
};

/**
 * Proof-Artifact Wave 1, Artifact B — THE PUBLISHED MAPS (Oct 26,
 * 2026). Closes buyer-panel Q4 (set our per-bank reference-edition
 * list beside the exam body's own list yourself) and the map half
 * of Q15 (the firefighter banks in print).
 *
 * FIGURE DISCIPLINE (the plan's terms + the homepage-stat lesson):
 * every bank size and tally on this page is GENERATED from the bank
 * data files by scripts/bank-maps-generate.mjs, each file
 * sha256-verified against its LANDED-MANIFEST slot at generation —
 * never typed from a page that prints a number. Every edition fact
 * is a claim from the sourced-facts feed (lib/source-facts.ts),
 * printed with its source. The harness
 * (scripts/bank-maps-harness.mjs) re-proves both.
 *
 * NAMED HOME: the sourced-facts family — it doors from the Edition
 * Checker and doors to it and to the comparison page; the checker
 * itself doors from every cert desk and /products, so the maps are
 * one hop from every desk.
 *
 * GATE CLASS: staged estate behind the gate (NOT in
 * GATE_PUBLIC_PATHS). PUBLIC CLAIM surface — publishes at gate-off
 * on Eric's pass.
 */
function ClaimBlock({ claim }: { claim: SourceClaim }) {
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ maxWidth: 720, margin: 0 }}>{claim.claim}</p>
      <p className="fine" style={{ marginTop: 4 }}>
        Source:{" "}
        {claim.sourceUrl.startsWith("http") ? (
          <a href={claim.sourceUrl} target="_blank" rel="noopener noreferrer">
            {claim.sourceName}
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ) : (
          <Link href={claim.sourceUrl}>{claim.sourceName}</Link>
        )}{" "}
        · source dated {claim.sourceDate} · verified {claim.verifiedDate}
      </p>
    </div>
  );
}

/* The bank record's raw reviewStatus keys are internal vocabulary
 * ("eric-approved" is the owner's approval stamp). The public labels
 * below translate them 1:1 — the counts are the record's; only the
 * words are the public form. */
const REVIEW_LABEL: Record<string, string> = {
  verified: "verified",
  "eric-approved": "owner-approved",
};

function tallyLine(row: BankMapRow): string {
  const parts = Object.entries(row.reviewTally).map(
    ([k, v]) => `${v} ${REVIEW_LABEL[k] ?? k}`,
  );
  return parts.join(" · ");
}

const BANK_KEY_BY_EXAM: Record<string, string[]> = {
  fi1: ["fi1"],
  fi2: ["fi2", "fi2-timed"],
  cfi: ["cfi"],
  ff1: ["ff1"],
  ff2: ["ff2"],
  emt: ["emt"],
  hazmat: [],
};

export default function MapsPage() {
  const byKey = Object.fromEntries(BANK_MAP_ROWS.map((r) => [r.key, r]));
  const ff1 = byKey["ff1"];
  const ff2 = byKey["ff2"];
  return (
    <>
      <section>
        <p className="qotd-domain">The maps · Editions and banks, in print</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>The published maps</h1>
        <p className="lede">
          Two maps, published so you can check them without buying anything. First: the
          reference editions each exam keys to — read from the exam bodies&apos; own
          surfaces — beside what each of this Desk&apos;s banks is built on, so you can
          set the two lists side by side yourself. Second: the banks in print — their
          their landed status, and how their items stand in the bank record.
          Every figure below is generated from the records it names; nothing here is
          typed from another page&apos;s claim.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Map one — the editions, bank by bank</h2>
        {CHECKER_EXAMS.map((exam) => (
          <article key={exam.id} style={{ borderTop: "1px solid var(--line, #ddd)", padding: "14px 0" }}>
            <h3 style={{ margin: "0 0 4px", fontSize: "1.1rem" }}>
              {exam.label}{" "}
              <span className="fine">
                · <Link href={exam.deskHref}>the desk →</Link>
              </span>
            </h3>
            {exam.governing.map((id) => (
              <ClaimBlock key={id} claim={claimById(id)} />
            ))}
            {exam.desk.map((id) => (
              <ClaimBlock key={id} claim={claimById(id)} />
            ))}
            {(BANK_KEY_BY_EXAM[exam.id] ?? []).map((key) => (
              <p className="fine" key={key} style={{ marginTop: 8 }}>
                Bank of record: {byKey[key].label} · landed
                artifact {byKey[key].landedArtifact} · per-item review status in the
                bank record: {tallyLine(byKey[key])}.
              </p>
            ))}
            {exam.id === "hazmat" && (
              <p className="fine" style={{ marginTop: 8 }}>
                Bank of record: the HazMat banks (Awareness · Operations) are in the
                Desk&apos;s accuracy program and are not counted on this page until
                they land — no count is published for a bank that has not landed.
              </p>
            )}
          </article>
        ))}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Map two — the banks, in print</h2>
        <p style={{ maxWidth: 720 }}>
          The six main banks, plus the
          FI-II Timed Run bank. Each bank below is the landed record: its data file is
          the artifact named, verified byte-for-byte against the Desk&apos;s landed
          manifest (current as of {BANK_MAP_META.manifestUpdated}) when this page&apos;s
          figures were generated.
        </p>
        {BANK_MAP_ROWS.map((row) => (
          <article key={row.key} style={{ borderTop: "1px solid var(--line, #ddd)", padding: "12px 0" }}>
            <p style={{ margin: 0 }}>
              <strong>{row.label}</strong>
            </p>
            <p className="fine" style={{ margin: "4px 0 0" }}>
              Landed artifact: {row.landedArtifact} · per-item review status in the
              bank record: {tallyLine(row)}.
            </p>
          </article>
        ))}
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The firefighter banks, up close</h2>
        <div style={{ maxWidth: 720 }}>
          <p>
            <strong>Firefighter I and Firefighter II.</strong> Both are live, landed banks —
            the review tallies here are counted from the bank data files themselves,
            not from a brochure. The Firefighter
            prep keys to the NFPA 1010 (2024) job performance requirements — the
            standard named in Map One above, with its source.
          </p>
          <p>
            <strong>Who verified the firefighter material, and against what:</strong>{" "}
            every item in both banks carries its review status in the bank record
            itself — Firefighter I: {tallyLine(ff1)}; Firefighter II: {tallyLine(ff2)}.
            The standard the material is checked against is the NFPA 1010 (2024) JPRs
            named above; the Desk&apos;s verification pipeline (build → independent
            verify → audit, with the corrections policy behind it) is the process that
            status records. Where a bank&apos;s items carry more than one status, this
            page prints the tally rather than a summary adjective — see the FI-I row
            in Map Two ({tallyLine(byKey["fi1"])}).
          </p>
          <p>
            <strong>Can an instructor see a cohort and direct assignments?</strong> Not
            yet as a self-serve console — this page says so rather than implying it.
            What exists today (October 26, 2026): the Bureau console&apos;s data model
            and privacy firewall — the six-field consent boundary, the cohort
            hierarchy, seat tagging at the grading seam — are built and independently
            verified (console Stage 1). Cohort assignment itself is Stage 3 of the
            console build plan: designed, not yet built. Until the Bureau Plan ships,
            founding departments run on crew packs with team-run setup and reports —
            the offer the{" "}
            <Link href="/departments">departments page</Link> prints today.
          </p>
        </div>
        <p style={{ maxWidth: 720, marginTop: 10 }}>
          Checking an edition against a course you already own?{" "}
          <Link className="doorlink" href="/edition-checker">
            Is this edition current? →
          </Link>{" "}
          The corrections record behind every bank:{" "}
          <Link className="doorlink" href="/corrections">
            Corrections →
          </Link>{" "}
          The dated log of exam and code changes:{" "}
          <Link className="doorlink" href="/code-watch">
            The Code Watch →
          </Link>
        </p>
      </section>
    </>
  );
}
