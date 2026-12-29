"use client";

import { useEffect, useState } from "react";
import PrintButton from "@/components/PrintButton";
import { CHARACTERS, KIDS_TAGLINE } from "@/lib/kids";

/**
 * Junior Fire Academy completion certificate (prompt Phase 10;
 * Dev Tranche 2, 2026-10-22).
 *
 * Privacy mechanism, deliberately narrow: a grown-up may type an
 * optional name into the one local text field below. The name lives
 * only in this component's React state for the current page view so
 * it can appear on the printed certificate. It is not put in web
 * storage, not placed in a URL, and never leaves the device. The Kids
 * fences assert this exact exception — one text input in this file,
 * no form, no network call, and no storage API in this component.
 */

export default function CompletionCertificate() {
  const [name, setName] = useState("");
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: device-local date label is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
    setDateLabel(
      new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    );
  }, []);

  return (
    <>
      <section className="kids-certificate-controls kids-noprint" aria-label="For grown-ups: certificate name">
        <h2>For grown-ups — add a name if you like</h2>
        <p>
          The name field is optional. Type it here only for this printout: it
          stays on this page and this device, and it is not uploaded or saved.
          Leave it blank to write a name by hand after printing.
        </p>
        <label className="kids-certificate-label" htmlFor="kids-certificate-name">
          Child&apos;s name for this printout
        </label>
        <div className="kids-certificate-fieldrow">
          <input
            id="kids-certificate-name"
            className="kids-certificate-input"
            type="text"
            value={name}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />
          <button type="button" className="kids-btn kids-btn-plain" onClick={() => setName("")}>
            Clear name
          </button>
        </div>
      </section>

      <div className="kids-print-sheet kids-certificate-sheet">
        <div className="kids-certificate-border">
          <p className="kids-program">Junior Fire Academy · The Prevention Desk</p>
          <p className="kids-certificate-kicker">🎓 The Prevention Desk presents</p>
          <h1>Junior Firefighter Certificate</h1>
          <p className="kids-certificate-presented">Presented to</p>
          <p className="kids-certificate-name" aria-live="polite">
            {name.trim() || "________________________"}
          </p>
          <p className="kids-certificate-wording">
            Presented in recognition of completing educational activities in
            the Junior Fire Academy and learning important fire and life safety
            skills.
          </p>
          <p className="kids-certificate-tagline">{KIDS_TAGLINE}</p>

          <div className="kids-certificate-crew" aria-label="Junior Fire Academy crew">
            {CHARACTERS.map((character) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={character.id}
                src={character.icon}
                alt=""
                width={64}
                height={64}
                className="kids-certificate-crew-icon"
              />
            ))}
          </div>

          <div className="kids-certificate-signatures">
            <p>
              <span className="kids-certificate-line">{dateLabel || " "}</span>
              <span>Completion date</span>
            </p>
            <p>
              <span className="kids-certificate-line"> </span>
              <span>Parent or educator signature</span>
            </p>
          </div>

          <p className="kids-certificate-disclaimer">
            Educational participation award — not an official firefighter
            qualification.
          </p>
          <p className="kids-sheet-credit">
            Junior Fire Academy · The Prevention Desk · Version Oct 2026
          </p>
        </div>
      </div>

      <div className="kids-noprint kids-sheet-actions">
        <PrintButton />
        <p className="kids-fineprint">
          Print on US Letter for a keepsake certificate. The optional name is
          only in the current page view; closing or refreshing the page clears
          it.
        </p>
      </div>
    </>
  );
}
