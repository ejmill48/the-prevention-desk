import type { Metadata } from "next";
import Link from "next/link";

/* Website Construction Increment 03 (Dec 19, 2026): the Session 20
 * interactive engines, integrated as served assets + this practice
 * route.
 *
 * Custody: TPD_Session20_Engines_FirePrevention_20261218.zip
 * (sha256 91aa5f21…), internal MANIFEST_SHA256.csv — every file
 * served here verified byte-exact against that manifest at copy
 * time: shared_engines/engines.js (f0d84a83…), engines.css
 * (33681ca0…), and the three academy pages that run on the runtime
 * (FI-I 58d5f8e2…, FI-II 4e13549a…, CFI 38451af2…). The academy
 * pages are self-contained (the runtime is inlined in them by their
 * own build); the shared runtime also stands at its own path,
 * unmodified.
 *
 * Verification state, honestly: the engines were REPORTED by their
 * package (Node/Python automated verification in the producer's
 * container, per the package's KNOWN_LIMITATIONS). Increment 07
 * (Sprint Block 2) added this lane's own Node harness
 * (scripts/engines-harness.mjs): every served file hash-matches the
 * package manifest, the runtime loads and exposes initAcademy, and
 * all 48 exercises are contract-valid against the runtime's own
 * payload contracts and agree with the package's verification CSV.
 * That is data-contract verification — DOM rendering and click
 * behavior in a real browser remain NOT TESTED in this lane
 * (standing instrument limit), and no answer key's subject-matter
 * correctness is verified: all 48 keys stand
 * PRACTICE_KEY_PENDING_SME_APPROVAL — practice only, unscored,
 * no credential. */
export const metadata: Metadata = {
  title: "Session 20 Engines — Interactive Practice",
  alternates: { canonical: "/academies/engines" },
  description:
    "The Session 20 interactive engine runtime and its three fire-prevention academy practice pages, served byte-exact from custody. Practice only — keys pending SME approval, behavior not independently verified.",
};

const ACADEMIES = [
  {
    href: "/session20-engines/academies/fi1_academy.html",
    label: "Fire Inspector I academy",
    sha: "58d5f8e2…",
  },
  {
    href: "/session20-engines/academies/fi2_academy.html",
    label: "Fire Inspector II academy",
    sha: "4e13549a…",
  },
  {
    href: "/session20-engines/academies/cfi_academy.html",
    label: "NFPA CFI academy",
    sha: "38451af2…",
  },
];

export default function EnginesPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Session 20 engines</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Interactive engines · Session 20 package</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>
          Session 20 Engines — Fire Prevention Practice
        </h1>
        <p className="lede">
          The shared interactive engine runtime (calculation, sequencing,
          code navigation, branching, and the other engine kinds) and the
          three academy practice pages built on it, served byte-exact from
          the Session 20 package in custody.
        </p>
        <p>
          <span className="chip">Practice only — unscored</span>{" "}
          <span className="chip">Keys: practice key pending SME approval</span>{" "}
          <span className="chip">Data contracts: harness-verified 48/48 (Increment 07)</span>{" "}
          <span className="chip">Browser behavior: NOT TESTED</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          The package&apos;s own known limitations ride along: only
          Node/Python automated verification ran in the producer&apos;s
          container; desktop/tablet/mobile browser, keyboard, and
          screen-reader testing were still owed when the package was
          sealed. The runtime file stands unmodified at{" "}
          <a href="/session20-engines/shared_engines/engines.js">
            /session20-engines/shared_engines/engines.js
          </a>{" "}
          (sha256 f0d84a83…).
        </p>
      </section>

      <section aria-label="Engine academy pages">
        <h2>The academy pages</h2>
        <div className="cards">
          {ACADEMIES.map((a) => (
            <article className="card" key={a.href}>
              <span className="status">Byte-exact from custody · sha256 {a.sha}</span>
              <h3>
                <a href={a.href}>{a.label}</a>
              </h3>
              <p>
                Self-contained practice page from the Session 20 package.
                Its exercises keep their own practice state in this
                browser; nothing is server-verified.
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Verification — what this lane has and has not checked">
        <h2>Verification (Increment 07)</h2>
        <p>
          This lane&apos;s Node harness (scripts/engines-harness.mjs)
          verifies, first-hand: the five served files hash-match the
          package&apos;s MANIFEST_SHA256.csv; the runtime parses,
          executes, and exposes TPD_ENGINES.initAcademy; and every one
          of the 48 exercises (Fire Inspector I 16 · Fire Inspector II
          18 · NFPA CFI 14) satisfies the runtime&apos;s own payload
          contracts — each declared correct answer is acceptable under
          the handler&apos;s own comparison — and agrees with the
          package&apos;s priority_48_fp_verification.csv on lesson,
          engine kind, and key status. Per engine kind: calculation
          7/7 · measurement 4/4 · sequencing 5/5 · document review 7/7
          · code navigation 5/5 · interactive diagram 3/3 · equipment
          recognition 9/9 · branching 4/4 · report preparation 1/1 ·
          multi-stage capstone 3/3.
        </p>
        <p>
          NOT verified, and not claimed: DOM rendering, click behavior,
          scoring and XP persistence in a real browser, keyboard and
          screen-reader behavior, and the subject-matter correctness of
          any key (all 48 stand practice key pending SME approval
          (<code>PRACTICE_KEY_PENDING_SME_APPROVAL</code>),
          sme_approved = FALSE in the package&apos;s own CSV). One
          runtime quirk the harness surfaced: the runtime grades with
          tolerance <code>p.tolerance || 0.5</code>, so an exercise
          declaring tolerance 0 is graded at 0.5 — declared answers pass
          under both readings; recorded for the SME/runtime lane.
        </p>
        <p>
          Entry points: the 16 exercises whose lessons are body-bound
          in this build (FI1-M1-L01…L04, FI1-M2-L01, FI2-M1-L01…L04,
          FI2-M2-L01, CFI-M1-L01…L03, CFI-M2-L01…L03) are linked from
          their lessons&apos; own pages, labeled practice-only. The
          other 32 exercises&apos; lessons are not bound yet; their
          exercises stand on these academy pages only.
        </p>
      </section>

      <section>
        <h2>Fire Inspector I academy — embedded</h2>
        <iframe
          src="/session20-engines/academies/fi1_academy.html"
          title="Session 20 — Fire Inspector I academy practice page"
          loading="lazy"
          referrerPolicy="same-origin"
          /* Inc150: engines persist in localStorage — scripts+
           * same-origin required; rest blocked. */
          sandbox="allow-scripts allow-same-origin"
          style={{
            width: "100%",
            minHeight: "720px",
            border: "1px solid var(--line, #ccc)",
            borderRadius: "8px",
          }}
        />
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Embedded byte-exact; the frame changes nothing in the page.
          Interactive behavior in this browser is NOT TESTED in this
          lane — Slappy2&apos;s inspection owns the browser pass.
        </p>
      </section>
    </>
  );
}
