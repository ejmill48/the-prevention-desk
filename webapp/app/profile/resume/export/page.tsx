"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import LoadingDoor from "@/components/LoadingDoor";
import type { ResumeDoc } from "@/lib/career";

/**
 * THE SANCTIONED EXPORT (Eric, Oct 20, 2026, 20:40 PDT; Phase 2
 * Lane C, worklist N1-04 / LIB-G-05).
 *
 * The boundary: "a resume a member builds can be exported —
 * everything else stays in-portal." This page is that one export: a
 * clean, PDF-grade document view of the ASSEMBLED resume — the
 * document the member built, rendered from their saved resume doc
 * and nothing else.
 *
 * The exception covers the document, not its ingredients. This page
 * reads ONLY /api/career/resume (the member's own saved doc) and
 * renders ONLY the document fields (the outline, or the member's
 * pasted draft when they built it that way). It never reads — and
 * therefore can never carry — practice submissions, verdicts,
 * reviews, the self-check, the Background Packet document, or any
 * bank text. The self-check ratings and fix-list are working notes,
 * not part of the document, and they do not render here.
 *
 * Plain-document-first per the worklist (Library C-4): the Verified
 * Credentials design's tick + verified line ride the export only
 * when the Cert Wallet exists — it is E-7-gated and unbuilt, so no
 * verified line is printed today rather than an unearned one.
 *
 * Signed-out visitors get the sign-in door, never a document: the
 * data route is session-keyed and this page renders nothing without
 * it.
 */
export default function ResumeExportPage() {
  const { user, ready } = useAuth();
  const [doc, setDoc] = useState<ResumeDoc | null>(null);
  // F-W3 cure (Error Hunt Lane 3, Oct 22, 2026): same defect as the
  // editor — a failed load rendered the EMPTY document as if it were
  // the member's resume, ready to print/export. The API returns 200
  // with the empty document only when no resume was ever saved, so a
  // non-OK response or a thrown fetch is a failure, never an empty
  // resume: it renders the failure panel below, and no document —
  // blank or otherwise — is offered for print from that state.
  const [loadError, setLoadError] = useState(false);
  const [loadRound, setLoadRound] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/career/resume");
        if (res.ok) {
          const data = (await res.json()) as { doc: ResumeDoc };
          if (!cancelled) {
            setDoc(data.doc);
            setLoadError(false);
          }
        } else if (!cancelled) {
          setLoadError(true);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, loadRound]);

  function print() {
    document.body.classList.add("printing-resume");
    const done = () => {
      document.body.classList.remove("printing-resume");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1000);
  }

  if (!ready) {
    // O1-20: holding skeleton of this door (title, what the export
    // is, the document's shape), not a bare loading line. The
    // signed-out door below is unchanged.
    return (
      <LoadingDoor
        title="📄 Export my resume"
        lede="The resume you build at the Desk is the one document that leaves with you — print it or save it as a PDF, as a clean document, rendered from your saved resume, yours alone."
        note="Stand by — loading your account…"
        shape="document"
      />
    );
  }

  if (!user) {
    return (
      <section>
        <div className="form-card">
          <h1>📄 Export my resume</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            The resume you build at the Desk is the one document that leaves with you — print
            it or save it as a PDF, as a clean document. Sign in and it renders from your
            saved resume, yours alone.
          </p>
          <p style={{ marginTop: 18 }}>
            <Link className="btn" href="/signup">Create your free account</Link>{" "}
            <Link className="btn alt" href="/login">Log in</Link>
          </p>
        </div>
      </section>
    );
  }

  if (!doc && loadError) {
    // F-W3 cure: the load FAILED — never print a blank stand-in.
    return (
      <section>
        <div className="form-card">
          <h1>📄 Export my resume</h1>
          <p className="lede" style={{ fontSize: "1.02rem" }}>
            Your saved resume couldn&apos;t be loaded just now — a connection or server
            hiccup, not an empty resume. Nothing is offered for print until your real
            document loads, so a blank page can never leave as your resume.
          </p>
          <p style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setLoadError(false);
                setLoadRound((r) => r + 1);
              }}
            >
              Try loading it again
            </button>{" "}
            <Link className="btn alt" href="/profile/resume">Back to the Resume Builder</Link>
          </p>
        </div>
      </section>
    );
  }

  if (!doc) {
    // O1-20, second state: same holding skeleton while the member's
    // saved document loads.
    return (
      <LoadingDoor
        title="📄 Export my resume"
        lede="The resume you build at the Desk is the one document that leaves with you — print it or save it as a PDF, as a clean document, rendered from your saved resume, yours alone."
        note="Loading your document…"
        shape="document"
      />
    );
  }

  const o = doc.outline;
  const draft = (doc.draftText ?? "").trim();
  const hasOutline =
    o.fullName.trim() !== "" ||
    o.certifications.length > 0 ||
    o.experience.length > 0 ||
    o.education.length > 0 ||
    (o.training ?? "").trim() !== "" ||
    (o.skills ?? "").trim() !== "";
  const hasDocument = draft !== "" || hasOutline;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profile">My Career</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/resume">Resume Builder</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Export my resume</span></li>
        </ol>
      </nav>
      <section>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>📄 Export my resume</h1>
        <p className="lede" style={{ maxWidth: 760 }}>
          This is the one document the Desk lets leave — the resume you built, assembled as a
          clean document. Print it, or save it as a PDF from the print dialog. Everything it
          was built from — your reviews, submissions, and working notes — stays in your
          account, where it belongs.
        </p>
      </section>

      {!hasDocument ? (
        <section style={{ paddingTop: 0 }}>
          <div className="card">
            {/* CX3b B2: full-face empty replacement takes focus. */}
            <span className="status" tabIndex={-1} ref={(el) => { el?.focus(); }}>Nothing to export yet</span>
            <p style={{ marginTop: 8 }}>
              There&apos;s no saved resume document yet — the export renders from the resume
              you build and turn in. Build it first, then come back here and the document is
              yours to take.
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="gbtn" href="/profile/resume">Open the Resume Builder →</Link>
            </p>
          </div>
        </section>
      ) : (
        <section style={{ paddingTop: 0 }}>
          <div className="resume-doc">
            {draft ? (
              <>
                {o.fullName.trim() && <h1>{o.fullName}</h1>}
                {(o.cityState || o.phone || o.email) && (
                  <p className="resume-contact">
                    {[o.cityState, o.phone, o.email].filter((x) => x && x.trim()).join(" · ")}
                  </p>
                )}
                <pre>{draft}</pre>
              </>
            ) : (
              <>
                <h1>{o.fullName}</h1>
                {(o.cityState || o.phone || o.email) && (
                  <p className="resume-contact">
                    {[o.cityState, o.phone, o.email].filter((x) => x && x.trim()).join(" · ")}
                  </p>
                )}
                {o.certifications.length > 0 && (
                  <>
                    <h2>Certifications</h2>
                    <ul>
                      {o.certifications.map((c, i) => (
                        <li key={i}>
                          {[c.name, c.issuer, c.number ? `No. ${c.number}` : "", c.expiry ? `expires ${c.expiry}` : ""]
                            .filter((x) => x && x.trim())
                            .join(" — ")}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {o.experience.length > 0 && (
                  <>
                    <h2>Experience</h2>
                    {o.experience.map((j, i) => (
                      <div className="resume-job" key={i}>
                        <p>
                          <b>{[j.title, j.org].filter((x) => x && x.trim()).join(" — ")}</b>
                          {[j.start, j.end].filter((x) => x && x.trim()).length > 0 &&
                            ` · ${[j.start, j.end].filter((x) => x && x.trim()).join(" – ")}`}
                        </p>
                        <ul>
                          {(j.bullets ?? "")
                            .split("\n")
                            .map((b) => b.trim())
                            .filter(Boolean)
                            .map((b, k) => (
                              <li key={k}>{b}</li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </>
                )}
                {o.education.length > 0 && (
                  <>
                    <h2>Education</h2>
                    <ul>
                      {o.education.map((e, i) => (
                        <li key={i}>
                          {[e.credential, e.school, e.year].filter((x) => x && x.trim()).join(" — ")}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {(o.training ?? "").trim() !== "" && (
                  <>
                    <h2>Training</h2>
                    <p>{o.training.trim()}</p>
                  </>
                )}
                {(o.skills ?? "").trim() !== "" && (
                  <>
                    <h2>Skills &amp; Apparatus</h2>
                    <p>{o.skills.trim()}</p>
                  </>
                )}
              </>
            )}
          </div>
          <p className="resume-actions" style={{ marginTop: 18, textAlign: "center" }}>
            <button type="button" className="gbtn" onClick={print}>
              🖨️ Print / save my resume (PDF)
            </button>{" "}
            <Link className="gbtn alt" href="/profile/resume">
              Back to the Resume Builder
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
