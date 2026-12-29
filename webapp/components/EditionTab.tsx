"use client";

import { useEffect, useState } from "react";
import {
  EDITIONS_BY_CERT,
  editionFor,
  editionStorageKey,
  isExamEdition,
  sanitizeExamEditions,
} from "@/lib/memberdata";
import type { CertSlug, ExamEdition, ExamEditions } from "@/lib/types";

/**
 * The Exam-Edition Tab (Eric's ruling, Oct 19, 2026) — the member
 * declares which Exam 66 code year they are studying for:
 * [ 2021 edition | 2024 edition ].
 *
 * Posture (Exam 66 2024 Delta Audit + ET-3): the 2021 tab is the desk
 * exactly as it stands. The 2024 tab presents the SAME carried bank
 * under a 2024 header WITH the inaugural Delta Brief rendered in
 * place — 48 of 50 items verified identical under the 2024 codes, 2
 * citation updates noted, the 2024-new material named with its
 * status printed plainly. The 2024 tab NEVER presents a complete
 * 2024 bank and never serves the carried content silently: the
 * notice is part of the tab, not a footnote.
 *
 * Persistence: the pick lives in localStorage on this device (the
 * shared pd_edition_<cert> key, so the static site and the app read
 * the same pick on this origin) and, when signed in, on the member
 * profile via /api/member/editions (migration 0011). A local pick
 * with no profile value is carried up on mount — that is how a
 * visitor's pick survives signup, including confirmation-pending
 * accounts. PLUS/member gating never reads the edition: it is a
 * study target, never a paywall difference.
 *
 * The fence (lib/memberdata.ts EDITIONS_BY_CERT): this component
 * renders only for a cert with two verified live exam editions —
 * today FI-I alone. FI-II gets NO tab (its 2024 listing is
 * unverified; ET-1 owns it).
 */

const DELTA_BRIEF: { heading: string; carried: string; moved: string; added: string } = {
  heading: "Delta Brief — Exam 66, 2021 → 2024: what changed, what didn't",
  carried:
    "This bank is carried from 2021 — not rebuilt for 2024. We walked the bank's original items against the 2024 codes: verified identical — same facts, same keys — apart from the citation moves noted below. The bank has since grown; the items added after that walk have not been checked against the 2024 codes, and this brief claims nothing for them yet.",
  moved:
    "The items whose citations moved in 2024, noted here: panic hardware, 2021 IFC §1010.2.9 → 2024 §1010.2.8 (the rule itself is unchanged), and the dumpster-clearance item, whose home section (§304.3) was reorganized — the 5-foot clearance fact is confirmed for 2024; its exact subsection pin is being confirmed against the 2024 text.",
  added:
    "What 2024 adds — new material this bank doesn't teach yet: the restructured carbon-monoxide program (§915, with §1103.9 for existing buildings) · battery storage (§320) · micromobility devices (§322) · the rewritten §510 emergency responder communication enhancement systems (ERCES) · expanded FDC sign detail (§§912.5.1–.4).",
};

/** The 2024 tab's standing notice — printed as part of the tab on
 *  every surface, verbatim. */
export const EDITION_2024_NOTICE =
  "2024-specific study material lands in the first post-launch wave — until then, this tab teaches the verified-identical core and names what's coming.";

const EDITION_LINES: Record<ExamEdition, string> = {
  "2021":
    "You're studying for the 2021 code-year Exam 66 — 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition. This is the full desk: the complete bank, fully taught.",
  "2024":
    "You're studying for the 2024 code-year Exam 66 — 2024 IFC · 2024 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition.",
};

function readLocal(cert: CertSlug): ExamEditions {
  try {
    const raw = localStorage.getItem(editionStorageKey(cert));
    return sanitizeExamEditions({ [cert]: raw });
  } catch {
    return {};
  }
}

function writeLocal(cert: CertSlug, edition: ExamEdition): void {
  try {
    localStorage.setItem(editionStorageKey(cert), edition);
  } catch {
    // storage blocked — the pick still holds for this view
  }
}

export default function EditionTab({ cert }: { cert: CertSlug }) {
  const [editions, setEditions] = useState<ExamEditions>({});
  const allowed = EDITIONS_BY_CERT[cert];
  const edition = editionFor(editions, cert);

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    void (async () => {
      const local = readLocal(cert);
      if (Object.keys(local).length && !cancelled) setEditions(local);
      try {
        const res = await fetch("/api/member/editions");
        if (!res.ok || cancelled) return; // signed out — the local pick stands
        const data = (await res.json()) as { editions?: unknown };
        const server = sanitizeExamEditions(data.editions);
        if (cancelled) return;
        if (local[cert] && server[cert] !== local[cert]) {
          // The device holds a pick the profile doesn't — carry it up
          // (visitor pick surviving signup, or a save that failed
          // earlier). The device pick is the member's freshest intent.
          setEditions({ ...server, ...local });
          await fetch("/api/member/editions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cert, edition: local[cert] }),
          });
        } else {
          setEditions(server);
          const serverEdition = server[cert];
          if (serverEdition && isExamEdition(serverEdition)) writeLocal(cert, serverEdition);
        }
      } catch {
        // offline / route unavailable — the local pick stands
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cert, allowed]);

  if (!allowed) return null;

  const choose = (next: ExamEdition) => {
    setEditions((prev) => ({ ...prev, [cert]: next }));
    writeLocal(cert, next);
    void fetch("/api/member/editions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cert, edition: next }),
    }).catch(() => {
      // signed out or save failed — the local pick stands and the
      // next signed-in mount carries it up
    });
  };

  return (
    <section id="edition-tab" tabIndex={-1} style={{ paddingTop: 22 }}>
      <h2>📚 Which Exam 66 are you studying for?</h2>
      <p className="lede" style={{ marginBottom: 16 }}>
        ICC lists Exam 66 in two code years — 2021 and 2024 — and they are different exams.
        Pick the one you&apos;ll sit: this desk names your edition as you study, and your pick
        is remembered on this device and in your account. The tab is a study target, never a
        paywall — your access is the same on both.
      </p>
      <div className="card" style={{ maxWidth: 760 }}>
        <div role="group" aria-label="Exam 66 edition" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {allowed.map((e) => (
            <button
              key={e}
              type="button"
              className={edition === e ? "btn" : "btn alt"}
              aria-pressed={edition === e}
              onClick={() => choose(e)}
            >
              {e} edition
            </button>
          ))}
        </div>
        <p style={{ marginTop: 14 }} role="status">
          <b>{EDITION_LINES[edition]}</b>
        </p>
        {edition === "2024" && (
          <div style={{ marginTop: 14, borderTop: "1px solid #e3ded2", paddingTop: 14 }}>
            <h3 style={{ fontSize: "1.05rem" }}>{DELTA_BRIEF.heading}</h3>
            <p style={{ marginTop: 8 }}>{DELTA_BRIEF.carried}</p>
            <p style={{ marginTop: 8 }}>{DELTA_BRIEF.moved}</p>
            <p className="dmarks" role="group" aria-label="Change marks for the moved citations">
              <span className="dmark"><b>M</b> panic hardware — §1010.2.9 → §1010.2.8</span>
              <span className="dmark"><b>M</b> dumpster clearance — §304.3 reorganized</span>
            </p>
            <p style={{ marginTop: 8 }}>{DELTA_BRIEF.added}</p>
            <p className="dmarks" role="group" aria-label="Change marks for the 2024 additions">
              <span className="dmark"><b>N</b> CO program — §915 · §1103.9</span>
              <span className="dmark"><b>N</b> battery storage — §320</span>
              <span className="dmark"><b>N</b> micromobility — §322</span>
              <span className="dmark"><b>N</b> ERCES — §510</span>
              <span className="dmark"><b>N</b> FDC sign detail — §§912.5.1–.4</span>
            </p>
            <p className="dlegend">Change marks: <b>M</b> = citation moved in the 2024 codes · <b>N</b> = new in the 2024 codes · no mark = verified identical in both editions.</p>
            <p style={{ marginTop: 10 }}>
              <b>{EDITION_2024_NOTICE}</b>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
