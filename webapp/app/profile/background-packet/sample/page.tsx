import Link from "next/link";
import type { Metadata } from "next";

import { PACKET_SECTIONS } from "@/lib/packet";

/* LS-2 title cure (Oct 23, 2026): page-specific title instead of the
   site-wide default (the segment layout's Builder title would
   otherwise serve here). */
export const metadata: Metadata = {
  title: "Background Packet Builder — Sample Packet — The Prevention Desk",
};

/**
 * The BPB worked example (TASTE F-2 / SALES-02): one completed sample
 * packet, read-only, labeled SAMPLE on its face, on the BPB surface —
 * so the Builder never sells sight-unseen. The candidate is invented
 * (the packet's own guidance teaches with an invented example, "Maya");
 * every entry is illustrative, no real person's data, no department's
 * form. The Builder itself stays the paid, private, in-account tool.
 */
const SAMPLE_ROWS: Record<string, string[]> = {
  identity: [
    "Full legal name: Maya R. Sample — the same spelling on every document.",
    "Other names used: None.",
  ],
  residences: [
    "2023–present: Apartment in City, ST (current).",
    "2021–2023: Dormitory, one school year listed as its own row — note: “school housing.”",
    "2019–2021: Family home — note: “lived with family while in school.”",
    "Timeline built backwards from today; no silent gaps.",
  ],
  employment: [
    "2022–present: Retail associate — supervisor named as at the time; reason for leaving: still employed.",
    "2021–2022: Seasonal warehouse — reason for leaving, in plain words: “Season ended.”",
  ],
  education: [
    "High school diploma, 2021.",
    "EMT course — in progress, labeled in progress with the expected finish year.",
  ],
  certifications: [
    "CPR/AED — issuing body, credential number, and expiry recorded like evidence.",
    "No fire certifications yet — the “no certifications” box is checked, which is an answer.",
  ],
  references: [
    "Three references, each asked before listing, each with a current phone and email.",
    "A supervisor of three years who watched the work closely, over a name known longer and seen less.",
  ],
  disclosures: [
    "Driving: one speeding ticket, 2023 — summary (what happened, the date, the outcome: fine paid), then the explanation (what is true now: no tickets since; the record is the record).",
    "Financial: none. Legal & conduct: none. Substances: none. Every area answered — a “none” is an answer; a blank is a skip.",
  ],
  other: ["Nothing further — the “nothing further” box is checked."],
  documents: [
    "Photo ID, birth certificate, diploma, transcripts, certification cards — each tracked as in hand.",
    "Nothing uploaded here, ever; documents go to the department, in person, on its own form.",
  ],
};

export default function BackgroundPacketSamplePage() {
  return (
    <section>
      <p className="qotd-domain">Background Packet Builder · Worked example</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        🗂️ A completed sample packet — SAMPLE
      </h1>
      <p className="lede">
        This is what the Background Packet Builder produces: a personal-history packet worked
        section by section, in the order departments ask for them, with the disclosure method
        applied on its face. The candidate is invented and every entry is illustrative — this
        page is read-only and sells nothing; it exists so you can see the work before you buy
        the tool that walks <i>your</i> packet.
      </p>
      <div className="card" style={{ border: "2px dashed var(--amber)", marginTop: 16 }}>
        <span className="status">SAMPLE — NOT A REAL PACKET</span>
        {PACKET_SECTIONS.map((s) => (
          <div key={s.id} style={{ marginTop: 18 }}>
            <h2 className="card-heading" style={{ marginBottom: 4 }}>{s.title}</h2>
            <p className="cite" style={{ marginTop: 0 }}>{s.kicker}</p>
            <ul>
              {(SAMPLE_ROWS[s.id] ?? []).map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
          </div>
        ))}
        <p style={{ marginTop: 18 }}>
          <b>The worked honest-disclosure example, in the taught shape:</b> what happened (one
          speeding ticket, 2023, fine paid) — then what is true now and what changed (no tickets
          since). Disclosure beats discovery: a fact you surface with its explanation is a
          conversation; the same fact found first by an investigator is a credibility problem.
        </p>
      </div>
      <p style={{ marginTop: 18 }}>
        <Link className="btn" href="/profile/background-packet">
          Open the Background Packet Builder →
        </Link>{" "}
        <Link className="btn alt" href="/get-hired">
          Get Hired — the hiring game, with its public samples
        </Link>
      </p>
      <p className="cite">
        The Builder prepares the packet; it is not a background investigation, not legal advice,
        and no department outcome is promised or implied. Your real answers live only in your
        private record — never shared, never scored, never shown to any department.
      </p>
    </section>
  );
}
