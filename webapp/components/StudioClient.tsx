"use client";
/**
 * Training Lab — TO Configurator (LAB-A, Wave L3; A-5).
 * Client port of the static engine's mountStudio: <=4 taps of presets,
 * duplicate-last (the last build persists on this device), one-tap
 * randomize, scenario of the day, live preview through the same player
 * the crew gets, and a grouped scenario code + link. Bases are the
 * authored Studio scenarios this account is entitled to (the server
 * page filters them); unbuilt archetypes show their §6 gate note.
 * Placement Batch 1 (Oct 28, 2026): the Configurator re-homed from
 * /lab/studio to the Training Division tab
 * (/bureau/training-officer/studio — seat ruling Q-A1: the tab's law
 * governs, existing member holders grandfathered); this component is
 * unchanged machinery — only its self-link below names the new home.
 */
import { useEffect, useState } from "react";
import type { LabSizeup, LabStudio } from "@/lib/lab-data";
import { studioDaily, studioDecode, studioEncode } from "@/lib/lab-core";
import SizeUp from "./SizeUp";

export default function StudioClient({ studio, bases }: { studio: LabStudio; bases: LabSizeup[] }) {
  const [baseIdx, setBaseIdx] = useState(0);
  const [fragmentError, setFragmentError] = useState<string | null>(null);
  const [smoke, setSmoke] = useState(2);
  const [cond, setCond] = useState(0);
  /* CX3c C3+C5 remaining limbs (CX3h Inc416 cured H4 invalid-fragment
     and H5 empty-bases — skipped here, not duplicated): deep-link swap,
     selection/daily/randomize success and unbuilt archetypes speak. */
  const [notice, setNotice] = useState<string | null>(null);
  /* O1-B deep-link (Oct 21, 2026): a #studio-<code> fragment on this
     route now decodes and loads that scenario's configuration — the
     cure for the F-4b loss named below. Same semantics as the baked
     engine's assigned-run boot (files/app/lab.js): the fragment must
     start with "#studio-", the remainder goes to studioDecode against
     the entitled bases handed to this component, and a valid decode
     selects base/smoke/conditions. studioDecode itself returns null
     on a bad checksum, an unknown character, or a base index beyond
     the entitled bases, so an invalid or absent code changes nothing:
     the plain configurator at its current selection, no error state.
     The two range checks repeat that guard for the smoke/condition
     arrays actually on hand. The fragment never reaches the server,
     so the decode lives here, not in the server page; the hashchange
     listener covers "Open this scenario →" clicked while already on
     this route (same-document navigation, no remount). */
  useEffect(() => {
    const applyFragment = () => {
      const hash = window.location.hash;
      /* CX3h successor: a fragment no longer starting with the
         scenario prefix clears any stale invalid-link alert,
         without erasing the valid current selection. */
      if (!hash.startsWith("#studio-")) {
        setFragmentError(null);
        return;
      }
      const dec = studioDecode(hash.slice("#studio-".length), bases.length);
      /* CX3h H4: an invalid scenario fragment names itself — the
         configurator stays at its current selection, but never
         silently: the bad code is stated, with the typed-code
         door still open below. (No fragment at all is the plain
         configurator, not an error.) */
      if (!dec) {
        setFragmentError(hash.slice("#studio-".length));
        return;
      }
      if (dec.smoke >= studio.smokes.length || dec.cond >= studio.conditions.length) {
        setFragmentError(hash.slice("#studio-".length));
        return;
      }
      setFragmentError(null);
      setBaseIdx(dec.base);
      setSmoke(dec.smoke);
      setCond(dec.cond);
      setNotice("Loaded the linked scenario — the configurator below now shows it.");
    };
    applyFragment();
    window.addEventListener("hashchange", applyFragment);
    return () => window.removeEventListener("hashchange", applyFragment);
  }, [bases.length, studio]);
  const code = studioEncode(baseIdx, smoke, cond);
  const base = bases[baseIdx] || bases[0];
  /* CX3h H5: an empty base list (or empty preset lists) meets
     words — never a configurator with no preview and a code for
     a scenario that does not exist. */
  if (bases.length === 0 || studio.smokes.length === 0 || studio.conditions.length === 0) {
    return (
      <div className="labcard">
        <h4>Build a scenario — four taps, no forms</h4>
        <p role="status" className="labnote">
          No authored scenario bases are available to this account right now,
          so there&apos;s nothing to configure or preview here. When a base is
          seated for this account, the configurator opens on this face.
        </p>
      </div>
    );
  }
  return (
    <div>
      {fragmentError !== null && (
        <p role="alert" className="labnote">
          That scenario link code (&ldquo;{fragmentError}&rdquo;) isn&apos;t a valid
          Studio code for this account, so nothing was loaded — the configurator
          below is at its current selection. Check the code, or build the
          scenario with the taps below.{" "}
          <button type="button" className="gbtn alt" onClick={() => setFragmentError(null)}>
            Dismiss
          </button>
        </p>
      )}
      <div className="labcard">
        <h4>Build a scenario — four taps, no forms</h4>
        <p className="labnote">{studio.rule}</p>
        <p role="status" className="labnote">
          {notice ? `${notice} ` : ""}
          Current scenario: {base.location} — {base.title.replace("Size-Up Studio — ", "")} ·{" "}
          {studio.smokes[smoke].label} · {studio.conditions[cond].label} · code {code}.
        </p>
        <div className="labfield"><span className="labflabel">1 · Archetype</span>
          <div className="labchips">{studio.archetypes.map((a) => (
            // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
            // census item 14): unbuilt archetypes render NO chip at
            // gate-off — the Studio presents only what plays. The
            // data rows stay in lib/lab-data.ts; a built archetype's
            // chip returns the day its accuracy batch lands.
            a.built ? (
            <button key={a.id} type="button" className="optbtn labchip picked" aria-pressed={true} title={a.note || ""}>{a.name}</button>
            ) : null
          ))}</div>
          {studio.archetypes.some((a) => !a.built) && (
            <p className="labnote">
              Not built yet, so no chip to tap:{" "}
              {studio.archetypes.filter((a) => !a.built).map((a) => a.name).join(" · ")}.
              Each joins the configurator when its scenario batch lands.
            </p>
          )}
          {studio.archetypes.length === 0 && (
            <p className="labnote">No archetypes are seated for this account yet.</p>
          )}
        </div>
        <div className="labfield"><span className="labflabel">2 · Fire location (authored bases)</span>
          <div className="labchips">{bases.map((b, i) => (
            <button key={b.id} type="button" className={"optbtn labchip" + (baseIdx === i ? " picked" : "")} aria-pressed={baseIdx === i} onClick={() => { setBaseIdx(i); setNotice(null); }}>{b.location} — {b.title.replace("Size-Up Studio — ", "")}</button>
          ))}</div></div>
        <div className="labfield"><span className="labflabel">3 · Smoke preset</span>
          <div className="labchips">{studio.smokes.map((s, i) => (
            <button key={s.id} type="button" className={"optbtn labchip" + (smoke === i ? " picked" : "")} aria-pressed={smoke === i} onClick={() => { setSmoke(i); setNotice(null); }}>{s.label}</button>
          ))}</div></div>
        <div className="labfield"><span className="labflabel">4 · Conditions</span>
          <div className="labchips">{studio.conditions.map((c, i) => (
            <button key={c.id} type="button" className={"optbtn labchip" + (cond === i ? " picked" : "")} aria-pressed={cond === i} onClick={() => { setCond(i); setNotice(null); }}>{c.label}</button>
          ))}</div></div>
        <div className="labcard">
          <p><b>Scenario code:</b> <span style={{ fontSize: "1.3rem", letterSpacing: ".15em" }}>{code}</span></p>
          <p>Hand it to the crew as a tappable link first, QR second, typed code (grouped 3-3) as fallback. On the website and in the app the run opens instantly — no account, no install — and reveals fully (A-5c).</p>
          {/* F-4 cure (Oct 21, 2026): the old absolute URL pointed at a
              static lab page that exists neither at the site root nor
              under /app. The webapp's real studio surface is this route;
              it takes no code param and does not read the
              fragment, so the link lands on the configurator with the
              scenario code preserved in the URL fragment (and printed
              above) for the typed-code fallback — the coded auto-load
              the static mount offered is not reproduced here.
              O1-B (Oct 21, 2026): that loss is now cured — this
              component reads the #studio-<code> fragment on mount and
              on hashchange and decodes it via studioDecode (see the
              effect above), so the link below auto-loads its scenario
              here too; an invalid/absent code still lands on the plain
              configurator exactly as the F-4 cure left it.
              Placement Batch 1 (Oct 28, 2026): the surface the comment
              above calls "this route" was /lab/studio until today; the
              Configurator now lives in the Training Division tab, the
              old route answers with a permanent redirect here, and the
              link below names the new home directly. */}
          <p><a className="btn alt" href={`/bureau/training-officer/studio#studio-${code}`}>Open this scenario →</a></p>
        </div>
        <button type="button" className="gbtn alt" onClick={() => { const d = studioDaily(bases.length); setBaseIdx(d.base); setSmoke(d.smoke); setCond(d.cond); setNotice("Scenario of the day loaded."); }}>Scenario of the day</button>{" "}
        <button type="button" className="gbtn alt" onClick={() => { setBaseIdx(Math.floor(Math.random() * bases.length)); setSmoke(Math.floor(Math.random() * studio.smokes.length)); setCond(Math.floor(Math.random() * studio.conditions.length)); setNotice("Random scenario loaded."); }}>🎲 One-tap randomize</button>
      </div>
      <h4>Live preview — the student&apos;s run</h4>
      {base && <SizeUp key={base.id + code} scenario={base} smoke={studio.smokes[smoke]} condLabel={studio.conditions[cond].label} assigned />}
    </div>
  );
}
