import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content Standards — The Prevention Desk",
  alternates: { canonical: "/content-standards" },
  robots: { index: false, follow: false },
  description:
    "This page exists so members can see the standards their study material is held to.",
};

/**
 * CONTENT STANDARDS — the S-4 face (Lockdown slot D1), built Nov 4,
 * 2026. Copy of record: files/content-standards-v3-consolidated-
 * conformed-2026-11-04.md (sha256 7b2303c0…), ADOPTED by Eric at the
 * seat Nov 4, 2026 as the Content Standards of record, WITH the
 * PLI-passed Appendix A consistency amendment applied (the
 * two-sentence conform — Samsonite draft,
 * files/appendix-a-consistency-conform-draft-2026-11-04.md). The
 * body below reproduces the ruled copy whole, in the document's own
 * order — a rendering, not a rewrite: no paraphrase, no summary, no
 * added explanation, no dropped section. Amendment verification:
 * the draft names its sentences at lines 95/99 of its base copy
 * (27,506 B, sha256 02a7519b…); in the copy of record they stand at
 * lines 96/100 — a uniform +1 line drift — and both before-sentences
 * were verified byte-for-byte (exact, unique) in the copy of record
 * before the replacements were applied.
 *
 * PLACEMENT (A13): PRODUCT-INTERNAL ONLY. This path is NOT in
 * GATE_PUBLIC_PATHS (lib/film.ts), so the film gate admits only
 * signed-in visitors; it is in no public nav, door set, or sitemap,
 * and it carries the internal faces' robots noindex marker.
 *
 * NAMED PENDENCY: Amendment 5's three FIRE editions (Fire
 * Engineering's Handbook for Firefighter I & II, ed. Corbett ·
 * IFSTA Essentials 8e Workbook / Exam Prep · Fire Engineering's
 * Skill Drills) stand BLANK in the copy of record, pending Eric's
 * dictation — they render blank here exactly as they stand.
 *
 * STATUS CONFORM (seat's charge, Nov 4, 2026): the face's status
 * text is conformed to the adoption — V3 stands ADOPTED Nov 4,
 * 2026; the dated note's "[date Eric rules here]" blank is filled
 * with that date and its PROPOSAL label is conformed to ruled.
 * The conformed lines are enumerated in the build record (§8);
 * lines whose conformed form the charge's rule did not determine
 * stand verbatim and are reported there. Every other word of the
 * ruled copy is untouched (word-stream census, build record §8).
 *
 * PAGE STANDARD CONFORM (seat adjudication Nov 8, 2026 — the
 * middle form ADOPTED whole; built Nov 9, 2026): the four member
 * subjects now stand as word-plus doors; Who this is for and
 * Accessibility stand open; the DATED NOTE's ruled blockquote
 * stands open; Appendices A/B/C seat behind ONE door at the foot
 * ("The appendices of record") until the Secretary's served
 * close lands, when they move to the record on the seat's word.
 * The V3 furniture (status/charge apparatus · the PAGE COPY
 * heading · the note's apparatus paragraph · What V3 does NOT
 * do · the colophon) stands verbatim in the internal record:
 * files/Content Standards - V3 Furniture - INTERNAL RECORD
 * (App) - 2026-11-09.md. Nothing is lost: the conform's
 * word-stream census (build record) accounts for every word.
 */
export default function ContentStandardsPage() {
  return (
    <section className="cnt">
      <div style={{ maxWidth: 860 }}>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>
          Content Standards — V3, CONSOLIDATED
        </h1>
      </div>
      <hr />
      <div style={{ maxWidth: 860 }}>
        <details className="cnt-disclosure">
          <summary>How we check our work +</summary>
        <p>
          We build practice questions to be source-verified from the code, not from
          memory, and not from a summary of a summary.
        </p>
        <p>
          Our standard is: every practice question is source-verified against the current
          code edition it cites. If the edition changes, the question changes with it, or
          it does not ship — and on an edition change, every question citing the
          superseded edition is re-verified or held; no grace period (A4).
        </p>
        <p>
          Citations are pinpoint-level, in this order: code · edition · section number ·
          section title · link/page reference (A3). A question should tell you exactly
          where to look, so you can check it yourself without taking our word for it.
        </p>
        <p>
          <a href="#appendix-c">The citation rule stands in Appendix C →</a>
        </p>
        </details>
        <details className="cnt-disclosure">
          <summary>Who checks it before it ships +</summary>
        <p>Our workflow, in order, is: draft → Eric&apos;s SME review → dated sign-off → ship/hold (A5).</p>
        <p>
          Content is reviewed by Eric, a working NFPA/ICC fire inspector, as
          subject-matter expert, before it ships. That review is part of the process, not
          a final polish. If a question does not survive that review, it does not go out.
        </p>
        <p>
          No turnaround is promised (A5). Review completes when it completes, and no ship
          date is promised on an unreviewed question.
        </p>
        <p>
          The gate serves as a RULE, with NO example cited (A6). No blocked-question
          example is cited in V3, in any form, because none was ruled in this pass. The
          gate sentence above is a rule, not a claim that the gate has blocked a specific
          question.
        </p>
        </details>
        <details className="cnt-disclosure">
          <summary>What happens when we get something wrong +</summary>
        <p>Wrong items are corrected with a dated note on the item, never silently swapped (A7).</p>
        <p>
          A corrected item carries a dated note on the item itself, stating the correction
          date and what changed, in plain words (A7). If you studied a version that was
          wrong, you should be able to see that it was corrected, when, and what changed.
          Silence about a correction would leave you studying the wrong thing without
          knowing it.
        </p>
        <p>
          Past versions are NOT kept as full history (A7). The dated note on the item is
          the correction record; a learner does not get a full version history of a
          corrected item.
        </p>
        <p>
          <strong>Correction severity (Amendment 8, Nov 4, 2026 — Eric&apos;s rule, on PLI&apos;s recommendation):</strong>{" "}
          Severity classes minor · substantive · critical stand as an INTERNAL queue field
          only. Member-facing dispositions remain exactly Corrected · Clarified · Not
          sustained, and severity never prints to a reporter.
        </p>
        </details>
        <details className="cnt-disclosure">
          <summary>What the tutor can — and cannot — say +</summary>
        <p>The rule for Talk to Dispatch, our tutor, is: answers only from the verified corpus (A9).</p>
        <p>
          That means, as a rule: if an answer is not in the verified material, the tutor
          does not invent it, guess at it, or fill it in from general knowledge. It stays
          within what has been checked.
        </p>
        <p>
          <strong>This is a rule, not a claim about today&apos;s behaviour (A9).</strong> V3 does
          NOT claim that the live tutor currently behaves this way. No tutor QA record was
          ruled in this pass, and no behaviour claim is made. The tutor mechanism names
          as the Lockdown serves it: the DISPATCH button and its pop-up chat box. No other
          mechanism is cited, and no &quot;tutor pill&quot; is cited — it is not a located
          component.
        </p>
        </details>
        <h3>Who this is for</h3>
        <p>This page exists so members can see the standards their study material is held to.</p>
        <p>
          You do not have to trust a claim about accuracy. You can follow a citation, read
          the section, and judge the question for yourself — where the citation is
          complete (A3) and the question has passed the workflow above (A5). That is the
          point, for members, in this internal form.
        </p>
        <h3>Accessibility</h3>
        <p>Accessibility is a launch requirement, not an afterthought.</p>
        <p>
          Content is built to be usable, not just readable — including for learners who
          use assistive technology.
        </p>
        <p>A format that blocks access does not ship, even if the content itself is correct (A11, enforcement rule stands).</p>
        <p>
          <strong>No standard, level, or tool is named in this section (A10).</strong> The
          accessibility section is HELD to a requirement statement only, plus the A11
          enforcement rule. <strong>No claim is made that current content passes assistive-technology testing (A11).</strong>{" "}
          No AT test record was ruled in this pass, and no AT-passing claim appears in V3,
          in any form.
        </p>
      </div>
      <hr />
      <div style={{ maxWidth: 860 }}>
        <h2>DATED NOTE — &quot;being brought up to standard&quot; (A12)</h2>
        <p>
          <strong>RULED — the adoption&apos;s note, Nov 4, 2026. This wording is Eric&apos;s ruled wording, adopted with V3, and it serves as such.</strong>
        </p>
        <blockquote>
          <p>
            As of Nov 4, 2026, our material is being brought up to the
            standards on this page. We are checking it against them, track by track, and
            we will update this note as that checking progresses. Until that checking is
            complete for a track, we do not claim that track&apos;s current material already
            meets these standards.
          </p>
        </blockquote>
      </div>
      <details className="cnt-disclosure">
        <summary>The appendices of record +</summary>
      <hr />
      <div style={{ maxWidth: 860 }}>
        <h2>APPENDIX A — Per-track editions list (A2)</h2>
        <p>
          Every row of this list stands keyed per its track.
        </p>
        
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Track (as named in the record)</th>
              <th>Code, as keyed</th>
              <th>Edition, as keyed</th>
              <th>In-use date</th>
              <th>Exam authority</th>
              <th>Blueprint</th>
              <th>Status</th>
              <th>Responsible reviewer</th>
              <th>Keying source / caveat</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>CFI (Certified Fire Inspector door, as labelled)</td>
              <td>NFPA 1</td>
              <td>2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Line 2 new-edition mappings: 12 verified, 2 corrected, 3 unverifiable in that set — see caveats below..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>NFPA 101</td>
              <td>2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Line 2 new-edition mappings: 9 verified, 1 corrected (§7.6), 1 unverifiable, plus cfi-043 occupancy tables as a separate open limb — see caveats below..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>NFPA 25</td>
              <td>2023</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Line 2 new-edition mapping: 1 corrected (cfi-025)..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>NFPA 72</td>
              <td>2022</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Line 2 new-edition mapping: 1 verified (cfi-020)..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>NFPA 1030</td>
              <td>2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Added Nov 4, 2026 (Amendment 7) — Eric&apos;s full CFI set..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>NFPA 13</td>
              <td>2022</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Added Nov 4, 2026 (Amendment 7) — Eric&apos;s full CFI set..</td>
            </tr>
            <tr>
              <td>CFI</td>
              <td>FICE</td>
              <td>9e</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Added Nov 4, 2026 (Amendment 7) — Eric&apos;s full CFI set, as named in the amendment (&quot;FICE 9e&quot;, not expanded here)..</td>
            </tr>
            <tr>
              <td>Firefighter I</td>
              <td>NFPA 1010</td>
              <td>2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>Seat conform, Nov 4, 2026 (PLI filing check, F-2) — keying of record: PRIMARY — IFSTA Essentials of Fire Fighting, 8th Edition, organized to NFPA 1010 (2024). COMPANIONS — Fundamentals of Firefighter Skills, 5th Edition · Fire Engineering&apos;s Handbook for Firefighter I &amp; II (ed. Corbett; edition blank — pending Eric&apos;s dictation, Amendment 5). SUPPLEMENTALS — Essentials 8e Workbook / Exam Prep · Fire Engineering&apos;s Skill Drills (editions blank, same pendency). WA packet-lag caveat: skill sheets still printing NFPA 1001 (2019)..</td>
            </tr>
            <tr>
              <td>Firefighter II</td>
              <td>NFPA 1010</td>
              <td>2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>Seat conform, Nov 4, 2026 (PLI filing check, F-2) — keying of record: PRIMARY — IFSTA Essentials of Fire Fighting, 8th Edition, organized to NFPA 1010 (2024). COMPANIONS — Fundamentals of Firefighter Skills, 5th Edition · Fire Engineering&apos;s Handbook for Firefighter I &amp; II (ed. Corbett; edition blank — pending Eric&apos;s dictation, Amendment 5). SUPPLEMENTALS — Essentials 8e Workbook / Exam Prep · Fire Engineering&apos;s Skill Drills (editions blank, same pendency). WA packet-lag caveat: skill sheets still printing NFPA 1001 (2019)..</td>
            </tr>
                        <tr>
              <td>EMT</td>
              <td>Emergency Care and Transportation of the Sick and Injured (AAOS / Jones &amp; Bartlett Learning)</td>
              <td>2021</td>
              <td>—</td>
              <td>NREMT (exam basis)</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>EMT keying conform, Nov 7, 2026 (Eric&apos;s keying, continuing the investor-pass corrections): EMT keys to Emergency Care and Transportation of the Sick and Injured (AAOS / Jones &amp; Bartlett Learning) — edition 2021 per Appendix B&apos;s EMT corpus entry (Amendment 4, Nov 4, 2026); the exam basis (NREMT test plan / National EMS Education Standards) governs, untouched. NAMED NOTE: Amendment 9&apos;s co-equal standing (Brady Emergency Care 14th + AAOS, no ranked primary) is the premise this keying touches; Brady&apos;s resulting standing is named in PLI&apos;s conform filing of Nov 7, 2026 and awaits Eric&apos;s word — this row conforms the keying only. Supersedes the row&apos;s prior state (NOT KEYED IN RECORD — journey spec listed standard editions as TO CONFIRM)..</td>
            </tr>
                        <tr>
              <td>HazMat Awareness</td>
              <td>NFPA 470 (standard of record) + Hazardous Materials for First Responders (IFSTA) — the track&apos;s keyed text</td>
              <td>470: 2022 · HMFR: 6e</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>HazMat Awareness keying conform, Nov 7, 2026 (Eric&apos;s keying, continuing the investor-pass corrections): HazMat Awareness keys to Hazardous Materials for First Responders by IFSTA (HMFR, 6e in hand), carried with the track&apos;s standard of record, NFPA 470 (2022), in its own limb — the standard in the code limb, the IFSTA text as the keyed teaching text. Corroboration of record: Appendix B&apos;s HazMat corpus already carries IFSTA HMFR 6e (seat consolidation charge, Nov 4, 2026). Scope as spoken: Awareness only — Operations and Technician remain NOT KEYED until Eric names them. Supersedes the row&apos;s prior state (NOT KEYED IN RECORD — journey spec listed code/standard editions as TO CONFIRM)..</td>
            </tr>
                        <tr>
              <td>HazMat Operations</td>
              <td>NFPA 470 (standard of record) + NFPA 1072 (the track&apos;s named competency reference — retired as a standalone standard, its content carried in NFPA 470 (2022)) + Hazardous Materials for First Responders (IFSTA), the track&apos;s keyed text, + Emergency Response Guidebook (ERG), the track&apos;s response-guide limb</td>
              <td>470: 2022 · 1072: named reference (retired; in 470) · HMFR: 6e · ERG: 2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>HazMat Operations keying conform, Nov 7, 2026 (Eric&apos;s keying, completing the HazMat pass after the Awareness conform earlier today): HazMat Operations keys to Hazardous Materials for First Responders (IFSTA) + NFPA 470 + ERG (2024) — conformed on the Awareness pattern: the 470 (2022) standard limb, the HMFR 6e keyed-text limb, and the ERG 2024 response-guide limb the Operations track adds (the guide an operations responder works from; Appendix B&apos;s HazMat corpus already carries the ERG 2024). Technician is now the appendix&apos;s only unkeyed row. FINAL LIMB (Eric, Nov 7, 2026, 16:30 PST — the line completed: 470 · ERG · 1072): NFPA 1072 joins the keying as the track&apos;s named competency reference, carried as a named limb on Eric&apos;s word — and carried truthfully: 1072 stands retired as a standalone standard, its content absorbed into NFPA 470 in the 2022 consolidation (the estate&apos;s own HazMat fence already carries &apos;1072 only inside its retirement statement&apos;), so this row names it as the reference Eric keyed, never as a current-edition claim; any surface printing this keying carries the same discipline. Supersedes the row&apos;s prior state (NOT KEYED IN RECORD — journey spec listed code/standard editions as TO CONFIRM)..</td>
            </tr>
                        <tr>
              <td>HazMat Technician</td>
              <td>NFPA 470 (standard of record) + NFPA 1072 (the track&apos;s named competency reference — retired as a standalone standard, its content carried in NFPA 470 (2022)) + Hazardous Materials Technician (IFSTA), 3rd Edition — the track&apos;s keyed text + Emergency Response Guidebook (ERG), the track&apos;s response-guide limb</td>
              <td>470: 2022 · 1072: named reference (retired; in 470) · IFSTA HMT: 3e · ERG: 2024</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>keyed</td>
              <td>Eric</td>
              <td>HazMat Technician keying conform, Nov 7, 2026 (Eric&apos;s keying, completing Appendix A): Technician keys to Hazardous Materials Technician, 3rd Edition, by IFSTA — BY ERIC&apos;S WORD: the text limb (the very text Appendix B&apos;s HazMat corpus carried from the Nov 4 consolidation; PLI&apos;s filings named it a corpus fact and expressly declined to promote it into a keying without Eric&apos;s word, which is now given). BY THE CONFORMED PATTERN: the NFPA 470 (2022) standard limb, the family&apos;s spine on both sibling rows. NOT CARRIED, and stated as not carried: Operations&apos; additions — the ERG 2024 limb and the NFPA 1072 named-reference limb — were that track&apos;s own limbs under Eric&apos;s Operations word; they do not ride to Technician by pattern and enter this row only if Eric names them. With this conform, Appendix A stands FULLY KEYED — every family. Supersedes the row&apos;s prior state (NOT KEYED IN RECORD — journey spec listed code/standard editions as TO CONFIRM).. RULING RIDER (Eric, Nov 7, 2026, 16:40 PST — Technician gains BOTH limbs): the ERG 2024 response-guide limb and the NFPA 1072 named-reference limb are added to this row on Eric&apos;s word, conforming the Technician row whole: NFPA 470 (2022) · IFSTA Hazardous Materials Technician 3e · ERG 2024 · NFPA 1072 as named reference — 1072 carried with its retirement discipline exactly as on the Operations row (named as the reference Eric keyed, retired as a standalone standard, its content carried in NFPA 470 (2022); never a current-edition claim; any surface printing this keying carries the same discipline). The HazMat family&apos;s keying is then uniform in form across Operations and Technician. This rider supersedes the NOT CARRIED statement in the conform note above — that statement stands as the row&apos;s history at the conform&apos;s hour, not as its standing state.</td>
            </tr>
            <tr>
              <td>Fire Inspector I</td>
              <td>IFC / IBC</td>
              <td>2021 AND 2024</td>
              <td>—</td>
              <td>ICC</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — keyed: ICC, 2021 IFC/IBC, Exams 66/67; FICE 9e as listed study text. Dual-year conform, Nov 7, 2026 (Eric&apos;s keying correction, at the investor pass): the ICC inspector keying is 2021 AND 2024 — a candidate may study for the 2021 exam or the 2024 exam; the two are very similar, different year code books..</td>
            </tr>
            <tr>
              <td>Fire Inspector II</td>
              <td>IFC / IBC</td>
              <td>2021 AND 2024</td>
              <td>—</td>
              <td>ICC</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — keyed: ICC, 2021 IFC/IBC, Exams 66/67; FICE 9e as listed study text. Dual-year conform, Nov 7, 2026 (Eric&apos;s keying correction, at the investor pass): the ICC inspector keying is 2021 AND 2024 — a candidate may study for the 2021 exam or the 2024 exam; the two are very similar, different year code books..</td>
            </tr>
            <tr>
              <td>ALL ACCESS / BUNDLES / DEPARTMENT</td>
              <td>NOT APPLICABLE as cert tracks</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>—</td>
              <td>Access/bundle/buyer doors, not cert tracks; no edition list applies to them as tracks.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ maxWidth: 860 }}>
      </div>
      <hr />
      <div style={{ maxWidth: 860 }}>
        <h2>APPENDIX B — Verified-corpus inventory (A8)</h2>
        <p>
          The entries in this inventory are the EMT, FIRE, and HazMat lines entered on
          Nov 4, 2026. A document enters this inventory only by Eric&apos;s review, and
          entry is never itself a verification.
        </p>
        <p>
          <strong>Inventory — as consolidated Nov 4, 2026 (EMT, FIRE, and HazMat entries):</strong>
        </p>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Document (as Eric names it)</th>
              <th>Edition</th>
              <th>Entry date</th>
              <th>Verification status</th>
              <th>Entry method / reviewer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>EMT corpus — Brady Emergency Care, 14th Edition (Limmer) AND AAOS Emergency Care and Transportation of the Sick and Injured (Pollak)</td>
              <td>Brady, 14th Edition; AAOS, 2021 (edition supplied by Eric, Amendment 4, Nov 4, 2026)</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat amendments Nov 4, 2026 — Eric&apos;s word (AAOS edition via Amendment 4)</td>
            </tr>
            <tr>
              <td>FIRE corpus — PRIMARY (spine) — Essentials of Fire Fighting, 8th Edition (IFSTA)</td>
              <td>8th Edition, organized to NFPA 1010 (2024)</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat Amendment 3, Nov 4, 2026 — Eric&apos;s word</td>
            </tr>
            <tr>
              <td>FIRE corpus — COMPANION — Fundamentals of Firefighter Skills, 5th Edition (Jones &amp; Bartlett / IAFC / NFPA)</td>
              <td>5th Edition</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat Amendment 3, Nov 4, 2026 — Eric&apos;s word (&quot;include&quot;)</td>
            </tr>
            <tr>
              <td>FIRE corpus — COMPANION — Fire Engineering&apos;s Handbook for Firefighter I &amp; II (ed. Corbett)</td>
              <td>Edition not stated in Amendment 3 — to be supplied by Eric or held</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat Amendment 3, Nov 4, 2026 — Eric&apos;s word (&quot;include&quot;)</td>
            </tr>
            <tr>
              <td>FIRE corpus — SUPPLEMENTAL STUDY &amp; PREP — IFSTA Essentials 8e Workbook / Exam Prep</td>
              <td>Not separately stated in Amendment 3 — to be supplied by Eric or held</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat Amendment 3, Nov 4, 2026 — Eric&apos;s word</td>
            </tr>
            <tr>
              <td>FIRE corpus — SUPPLEMENTAL STUDY &amp; PREP — Fire Engineering&apos;s Skill Drills</td>
              <td>Not separately stated in Amendment 3 — to be supplied by Eric or held</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat Amendment 3, Nov 4, 2026 — Eric&apos;s word</td>
            </tr>
            <tr>
              <td>HazMat corpus — Schnepp</td>
              <td>4e</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
            <tr>
              <td>HazMat corpus — IFSTA HMF R</td>
              <td>6e</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
            <tr>
              <td>HazMat corpus — IFSTA Technician</td>
              <td>3e</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
            <tr>
              <td>HazMat corpus — HAZWOPER</td>
              <td>2e</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
            <tr>
              <td>HazMat corpus — Noll &amp; Hildebrand</td>
              <td>Edition not stated in the consolidation charge — to be supplied by Eric or held</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
            <tr>
              <td>HazMat corpus — ERG</td>
              <td>2024</td>
              <td>Nov 4, 2026 (entry date)</td>
              <td>—</td>
              <td>Seat consolidation charge, Nov 4, 2026 — ruled set as given</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style={{ maxWidth: 860 }}>
        <p>
          <strong>Spine and basis for the FIRE corpus (per Amendment 3, Nov 4, 2026):</strong>{" "}
          Essentials of Fire Fighting, 8th Edition (IFSTA), organized to NFPA 1010 (2024),
          remains the primary teaching text; the companions and supplemental items above
          are corpus companions, NOT a spine change. That organization statement does not
          key any Appendix A edition line.
        </p>
        <p>
          <strong>Exam basis for the EMT corpus (per the Nov 4, 2026 seat amendment):</strong>{" "}
          the NREMT test plan / National EMS Education Standards. That basis governs what
          the two EMT texts are corpus FOR; it does not add any other text to the corpus,
          and it does not key any Appendix A edition line.
        </p>
        <p>
          <strong>Corpus conflict rule (Amendment 8, Nov 4, 2026 — Eric&apos;s rule, on PLI&apos;s recommendation):</strong>{" "}
          Where a companion differs from the primary text, the primary governs. Where any
          corpus text differs from the exam&apos;s own basis, the exam basis governs.
        </p>
        <p>
          <strong>EMT conflict order (Amendment 9, Nov 4, 2026 — Eric&apos;s rule):</strong> The EMT
          corpus carries NO ranked primary — Brady Emergency Care (14th) and AAOS Emergency
          Care and Transportation of the Sick and Injured (2021) stand as co-equal
          authority. EMT conflict order: the exam basis governs where it speaks; a
          basis-silent conflict between the two texts resolves at Eric&apos;s SME review under
          the workflow, and for the tutor it is an unverifiable question, held under the escalation rule.
        </p>
        <p>
          <strong>Entry rule, as ruled (A8):</strong> Entry into the corpus ONLY via Eric&apos;s
          review + a dated entry. A document is in the corpus only when it appears in this
          inventory, with its edition, entry date, and verification status, entered by
          Eric&apos;s review. An entry on Eric&apos;s word is an entry method, never a verification
          event: entering a document does not verify it. Verification status uses process
          words only — keyed · draft-for-check · ruled — never &quot;current&quot; or &quot;compliant.&quot;
          Material not in this inventory is not in the corpus, and the tutor does not
          answer from it, as a rule (A9). A document added without Eric&apos;s review, or
          without a dated inventory entry, is not a corpus addition, however verified it
          may appear elsewhere.
        </p>
        <p>
          <strong>What this inventory does NOT do:</strong> It does not define the corpus by
          reference to Appendix A, to any question bank, or to any track&apos;s study
          material. A question bank is not, by itself, a verified corpus — questions in a
          bank may not all be verified. The inventory is no longer empty: its boundary is
          the entered lines (EMT · FIRE · HazMat). The tutor sentences in V3 serve as rules
          with that boundary — which is why A9 serves as rules only, not as a behaviour
          claim, and why a tutor answer is within-corpus only when it draws on the entered
          lines.
        </p>
      </div>
      <hr />
      <div id="appendix-c" style={{ maxWidth: 860 }}>
        <h2>APPENDIX C — Citation format, as ruled (A3), with one format illustration</h2>
        <p>
          <strong>Format, in order:</strong> code · edition · section number · section title ·
          link/page reference.
        </p>
        <p>
          <strong>Rule:</strong> A citation missing any element in that order is not a pinpoint
          citation, and the question carrying it does not ship until the citation is
          completed.
        </p>
        <p>
          <strong>Format illustration (order only — not a new citation, and not a live-product rendering):</strong>{" "}
          NFPA 101 · 2024 · §7.6 · Measurement of Travel Distance to Exits · [link/page
          reference, as rendered per question].
        </p>
        <p>
          This illustration uses a real mapped pinpoint from the Line 2 record (§7.6, as
          corrected for cfi-043) to show the ORDER of the five elements. Its link/page
          reference element is shown as a placeholder because no link/page reference for
          §7.6 is in Samsonite&apos;s record — a real question&apos;s citation must supply its own
          link/page reference, in live-product form, or it is incomplete and does not
          ship. The illustration must not be quoted as a real question&apos;s citation, and it
          must not be used to imply that §7.6&apos;s link/page reference has been supplied.
        </p>
      </div>
      </details>
    </section>
  );
}
