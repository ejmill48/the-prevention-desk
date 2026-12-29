import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { trainingOfficerAccess } from "@/lib/bureau.server";
import { LAUNCH_HIDDEN_BUREAU } from "@/lib/launch-state";

/* A granted console surface — noindex by class, like every account surface. */
export const metadata: Metadata = {
  title: "ESS Batteries — Department Table Training — Training Division — The Prevention Desk",
  description:
    "The department table training on battery incidents: the facilitated tabletop a department runs at its own table, homed in Training Division's department section.",
  robots: { index: false, follow: false },
};

/**
 * ESS BATTERIES — DEPARTMENT TABLE TRAINING: THE TD MACHINERY LIMB
 * (Oct 31, 2026). Eric's direction (Oct 31, 2026, 07:42 PDT):
 * "I think the batteries could be a table training in department
 * section." The assembled packet (Exploration — ESS Batteries
 * Department Table Training — ASSEMBLY) passed at the seat Oct 31,
 * 2026 ("Lets pass them"); QA's placement map graded PASS
 * (present · sense · flow) and QA's verification design is filed.
 * This face is the machinery limb the assembly carried as App's
 * open input (§5) — it builds the surface and answers its four
 * questions on the record:
 *
 * (a) SEATING: the training's single home is this route, inside
 *     Training Division's department section — its door stands in
 *     the Seats & Students section of the tab face, beside the
 *     department layer's cards, and this face opens with the door's
 *     own title (the Door Standard §8 rule). No second home, no
 *     residence copy anywhere: the three cross-points the packet
 *     names (Read the Imager · the HazMat desk · the Inspector
 *     desk) are [reference] doors that point here and host nothing;
 *     this build seats the one that belongs to the run face (the
 *     TIC-monitoring reference, below).
 * (b) ENTITLEMENT PATH: this face rides the tab's own access law
 *     (trainingOfficerAccess — a department officer grant OR the
 *     Training Division membership), exactly as the department
 *     section's other faces do. No new entitlement is minted, no
 *     new predicate is written, and nothing is priced or sold
 *     here (the packet proposes no price and no SKU; pricing is
 *     Eric's gate). Department access-release stays under the
 *     READINESS HOLD, untouched (see (d)).
 * (c) THE FACILITATOR'S SURFACE: the facilitator is the
 *     department's officer on their grant; a run starts here, from
 *     the Run/Start control below, which opens the facilitation
 *     flow on this face (guide seat → scenario card seats →
 *     decision key seat, in run order). Completion is NOT read
 *     here yet: the console's session machinery plans and captures
 *     only passed items (Plan & Run reads the registry's plannable
 *     set by construction), and this training's content has not
 *     passed — so no session, no completion, and no record is
 *     claimed for a run until the content lands and passes. Who
 *     sees completion, when it exists, is the console's own seam
 *     (Plan & Run · Records), not a surface grown here.
 * (d) THE READINESS HOLD IS THE GATE: this face stands behind the
 *     tab's gate and prints the hold's state in its own words
 *     below — the hold is the machinery's own gate, inherited, not
 *     a packet-level workaround, and this build changes no
 *     readiness state and asserts none.
 *
 * WHAT IS NOT HERE — THE CONTENT, BY DESIGN: the facilitator
 * guide, the four scenario cards, and the decision-point keys are
 * AUTHORED content (assembly §6): drafted only from the packet's
 * named wells, with pinpoint discipline, and each rides Eric's
 * accuracy/SME pass before it can present as ready training. This
 * build authors none of it. Every content seat below renders its
 * honest still-completing state and says why, so this surface
 * cannot present as ready training.
 *
 * ⚠ THE PRE-DRAFTING CONDITION (assembly status block · §2 · §10,
 * inscribed here as it bound this face at build): no drafting
 * leans on NFPA 855 (2026) section numbers until R&I's LiNK
 * pinpoint read of NFPA 855 (2026) lands; as first built, this
 * machinery cited no 855 section number anywhere — the standard
 * named only as the emergency-planning spine at summary grade.
 * DISCHARGED (Oct 31, 2026, mid-build, by the seat's steer): the
 * read of record has landed — "Research and Intelligence — ESS
 * Batteries — NFPA 855 (2026) LiNK Pinpoint Read — 2026-10-31.md".
 * The discharge changes this machinery's posture exactly one way:
 * 855 numbers FROM THE READ OF RECORD are citable here; numbers
 * beyond it are still not. The read's correction rides with it
 * and is conformed on this face: AHJ coordination attaches to the
 * ERP's development and submission (§4.3.3.2.3), not to the
 * refresher clause — refresher training runs at least annually
 * under both plans (§4.3.2.2 · §4.3.3.4); and Annex G's ERP
 * material is G.10 (example format at Figure G.10.9, image-only;
 * its internal headings unverified and never cited). The content
 * seats stay content-empty under the discharge — authoring is its
 * own limb under Eric's gate; the lift governs only what this
 * machinery's furniture and record may cite. And the packet's over-claim
 * fence (§3) prints on this face as it must on every face of this
 * line: NFPA 470 is SUPPORTING, NOT KEYED — it carries no
 * lithium-ion-specific JPR and supplies responder-competency
 * grammar only; no face of this line may ever claim 470 keying.
 *
 * ACCESS SHAPE (the tab's own, mirrored from the tab face):
 * signed-out reads the login locknote; a signed-in account with
 * neither an officer grant nor the membership reads the named
 * state; a class-pass-instructor-only grant reads its scoped
 * named state (that role's read in this tab is the activation
 * list in Records; the department machinery sits outside it).
 */

const SCENARIOS = [
  {
    n: 1,
    title: "ESS Alarm",
    shape:
      "A commercial ESS installation alarms with off-gassing: defensive posture, approach on the site's own hazard data, and the site's plan activated.",
  },
  {
    n: 2,
    title: "EV in a Structure",
    shape:
      "An electric-vehicle fire in a parking structure: water supply, exposure protection, and the reignition watch.",
  },
  {
    n: 3,
    title: "Micromobility in an Occupancy",
    shape:
      "Micromobility batteries charging inside an occupancy: the prevention and inspection angle — what should have been caught, and what occupants do at the failure signs.",
  },
  {
    n: 4,
    title: "The Morning After",
    shape:
      "A damaged battery the day after the incident: monitoring, removal, and the transport and disposal of a damaged, defective, or recalled battery.",
  },
] as const;

const SPINE = [
  "Recognize the signs",
  "Isolate and evacuate",
  "Offensive vs defensive — on the evidence",
  "Gas monitoring",
  "Notifications and the site's emergency plan",
  "Post-incident watch and handoff",
] as const;

export default function EssTableTrainingPage() {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <EssGate />
      </Suspense>
    </section>
  );
}

async function EssGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <>
        <Breadcrumb />
        <div className="locknote">
          🔒 Training Division is a granted surface — it reads a department officer grant or
          your Training Division membership, not just your account.
          <br />
          <Link className="btn" href="/login" style={{ marginTop: 12 }}>
            Log in
          </Link>
        </div>
      </>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  if (toa.grants.length === 0 && !toa.membership) {
    return (
      <>
        <Breadcrumb />
        <div className="locknote" data-testid="to-ess-named-state">
          <strong>ESS Batteries — Department Table Training</strong> — the facilitated
          department tabletop on battery incidents, homed in Training Division&apos;s
          department section. It opens the way the tab opens: on a department&apos;s
          officer grant, or on the individual Training Division membership. Neither stands
          for your account today, so this face does not open here. Department access itself
          stands under its readiness hold — departments are not sold until the readiness
          release test completes on evidence — and the membership is not yet open. The
          training is still completing — its authored content is in authoring behind
          Eric&apos;s accuracy pass.
          <br />
          <Link href="/departments" style={{ display: "inline-block", marginTop: 12 }}>
            For Departments & Training Officers →
          </Link>
        </div>
      </>
    );
  }
  const instructorOnly =
    toa.grants.length > 0 && toa.grants.every((g) => g.role === "class_pass_instructor");
  if (instructorOnly) {
    return (
      <>
        <Breadcrumb />
        <div className="locknote" data-testid="to-ess-instructor-scope">
          <strong>ESS Batteries — Department Table Training</strong> — the department
          machinery of Training Division: the facilitated tabletop a department&apos;s
          training officer runs at the department&apos;s own table. Your role&apos;s read
          in this tab is the instructor activation list, which stands in Records; the
          department section&apos;s working faces — this training among them — sit outside
          the instructor role&apos;s read.
        </div>
      </>
    );
  }
  /* LAUNCH STATE (Nov 11, 2026 — GATE IN THE FOLD, seat ruling over
   * the Door Completeness Audit): while "ess-table-training" stands
   * in LAUNCH_HIDDEN_BUREAU (lib/launch-state.ts), the granted read
   * renders the withheld presentation below instead of the
   * facilitator frame — the machinery (EssFace, its seats, its run
   * flow) stands built whole behind this gate and serves nothing
   * until the authored content (guide · four scenario cards ·
   * decision keys) lands and passes Eric's accuracy pass. The
   * access branches above are untouched: they never served the
   * frame. Deleting the launch-state entry restores EssFace. */
  if (LAUNCH_HIDDEN_BUREAU.has("ess-table-training")) {
    return <EssWithheldFace />;
  }
  return <EssFace membershipOnly={toa.grants.length === 0 && toa.membership} />;
}

function EssWithheldFace() {
  return (
    <div style={{ display: "grid", gap: 26 }}>
      <div>
        <Breadcrumb />
        <p className="qotd-domain">Training Division — Department Section</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>
          ESS Batteries — Department Table Training
        </h1>
      </div>

      <p style={{ maxWidth: 680 }} data-testid="to-ess-withheld">
        <strong>Still completing — opens when its authored content lands and passes review; nothing is priced or sold here while department access stands under its readiness hold.</strong>
      </p>

      <p style={{ margin: 0 }}>
        <Link href="/bureau/training-officer#department-seats">
          ← Back to Seats &amp; Students
        </Link>
      </p>
    </div>
  );
}

function Breadcrumb() {
  return (
    <p style={{ margin: "0 0 14px", color: "var(--slate)" }}>
      <Link href="/bureau/training-officer">Training Division</Link> ·{" "}
      <Link href="/bureau/training-officer#department-seats">Seats &amp; Students</Link> · ESS
      Batteries — Department Table Training
    </p>
  );
}

/* COPY CONFORM (Nov 13, 2026 — the seat's charge out of QA's
 * served-grain audit: the struck essay class still served on this
 * face ×2, no cure queued; it joins the /lab cure's class): the
 * state card's two justification essays are struck to the species
 * one line below; the seat state paragraphs compress to one-line
 * form. The truth guard's substance stands whole — the standards
 * posture of record (the NFPA 470 fence · the NFPA 855 spine), the
 * run order, the spine's stops, the scenario shapes, and the
 * distributed consequences (a run today records nothing · the
 * packet prints only when content lands and passes) are content,
 * not posture, and none of them moves. */
function EssFace({ membershipOnly }: { membershipOnly: boolean }) {
  return (
    <div style={{ display: "grid", gap: 26 }}>
      <div>
        <Breadcrumb />
        <p className="qotd-domain">Training Division — Department Section</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>
          ESS Batteries — Department Table Training
        </h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          A facilitated tabletop a department runs at its own table — crew together,
          scenario-driven, one sitting of about 60–90 minutes on a training night. Four
          battery worlds a department actually meets, worked on one decision spine: the
          facilitator opens the guide, deals a scenario card, and the crew makes the calls
          the decision keys are keyed to.
        </p>
        <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-ess-access-line">
          {membershipOnly
            ? "You read this face on your Training Division membership — the individual path into this tab. The training's home is the department section; a department runs it on its training officer's grant, below."
            : "You read this face on your department's officer grant."}{" "}
          Department access stands under its <strong>readiness hold</strong>: departments
          are not sold until the readiness release test completes on evidence, and this
          face changes no readiness state. Nothing is priced or sold here.
        </p>
      </div>

      <p style={{ maxWidth: 680 }} data-testid="to-ess-state">
        <strong>
          Still completing — opens when its authored content lands and passes review.
        </strong>
      </p>

      <div>
        <h2 style={{ marginTop: 0 }}>The standards posture — read before the run</h2>
        <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-ess-470-fence">
          <strong>NFPA 470 is supporting, not keyed.</strong> NFPA 470 is a competency
          standard — Awareness · Operations · Technician — and carries no
          lithium-ion-specific job performance requirement. Battery incidents ride its
          general competencies — recognition, ERG use, air monitoring, product control —
          and it supplies this training&apos;s responder-competency grammar. It is not the
          spine and not an exam keying, and no face of this line may ever claim otherwise.
        </p>
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The spine is the emergency-planning architecture for energy storage
          installations (NFPA 855, 2026 edition) with pre-incident planning beside it —
          the architecture that asks a facility for an emergency operations plan
          (§4.3.2.1, reviewed annually) and an emergency response plan (§4.3.3), with
          refresher training at least annually under both plans, and the response plan
          developed in coordination with the AHJ and submitted to the AHJ (§4.3.3.2.3).
          That annual, mandated training need is what this tabletop exists to answer.
          Every section number on this face comes from R&amp;I&apos;s LiNK pinpoint read
          of NFPA 855 (2026) — the read of record, Oct 31, 2026 — and no number beyond
          that read prints here.
        </p>
      </div>

      <div className="card" style={{ maxWidth: 680 }} data-testid="to-ess-run">
        <h2 style={{ marginTop: 0 }}>Run the table — the facilitator&apos;s surface</h2>
        <p>
          The facilitator is the department&apos;s training officer, running the table
          from this face. A run moves in one order, and the flow below is that order:
        </p>
        <ol style={{ display: "grid", gap: 6, margin: "0 0 12px", paddingLeft: 22 }}>
          <li>
            <strong>Open the facilitator guide</strong> — the run&apos;s timing, the
            spine walk, and the close stand in the guide&apos;s seat.
          </li>
          <li>
            <strong>Deal one scenario card</strong> — one card per sitting, from the four
            seats below.
          </li>
          <li>
            <strong>Work the decision spine</strong> — the crew commits at each stop of
            the one spine before the table moves on.
          </li>
          <li>
            <strong>Close on the decision keys</strong> — the keys seat carries each
            stop&apos;s keyed call and its pin; the table debriefs against them.
          </li>
        </ol>
        <p>
          <strong>Session shape:</strong> about 60–90 minutes, one scenario per sitting.
        </p>
        <p>
          <strong>The table packet prints from this face</strong> — guide, cards, and
          keys as one packet the facilitator runs paper-in-hand — when the content lands
          and passes; there is no passed content to print today.
        </p>
        <p style={{ marginBottom: 0 }}>
          <a className="btn alt" href="#run-flow" data-testid="to-ess-run-start">
            Start the table training ↓
          </a>
        </p>
        <p style={{ color: "var(--slate)", margin: "12px 0 0" }}>
          A run today records nothing: the console&apos;s session machinery plans and
          captures only passed items, and this training&apos;s content has not passed,
          so no session, completion, or record is claimed for it yet.
        </p>
      </div>

      <div id="run-flow" tabIndex={-1} style={{ display: "grid", gap: 22 }}>
        <section>
          <h2 style={{ marginTop: 0 }}>1 · The Facilitator Guide</h2>
          <article className="card" style={{ maxWidth: 680 }} data-testid="to-ess-guide-seat">
            <h3 style={{ marginTop: 0 }}>🚧 Facilitator Guide — still completing</h3>
            <p style={{ marginBottom: 0 }}>
              When the guide lands and passes, it stands here: the run order and timing,
              how to deal a card and work the spine, the failure signs the facilitator
              watches for, and the close. Still completing — the guide is in authoring
              behind Eric&apos;s accuracy pass; nothing of it renders as runnable yet.
            </p>
          </article>
        </section>

        <section>
          <h2 style={{ marginTop: 0 }}>2 · The Scenario Cards</h2>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            Four cards — one per battery world a department actually meets. Each seat
            names its card and its shape; the card&apos;s text is authored content and
            renders only when it has passed.
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {SCENARIOS.map((s) => (
              <article
                key={s.n}
                className="card"
                style={{ maxWidth: 680 }}
                data-testid="to-ess-scenario-seat"
              >
                <h3 style={{ marginTop: 0 }}>
                  🚧 Scenario {s.n} — {s.title}
                </h3>
                <p>{s.shape}</p>
                <p style={{ marginBottom: 0, color: "var(--slate)" }}>
                  Still completing — this card is in authoring and rides Eric&apos;s
                  accuracy pass; nothing of it renders as a runnable scenario yet.
                </p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 style={{ marginTop: 0 }}>3 · The Decision Keys</h2>
          <article className="card" style={{ maxWidth: 680 }} data-testid="to-ess-keys-seat">
            <h3 style={{ marginTop: 0 }}>One decision spine — all four cards</h3>
            <p>
              The same spine runs through every scenario; it does not fork per card. The
              crew commits at each stop, in this order:
            </p>
            <ol style={{ display: "grid", gap: 6, margin: "0 0 12px", paddingLeft: 22 }}>
              {SPINE.map((stop) => (
                <li key={stop}>
                  <strong>{stop}</strong>
                </li>
              ))}
            </ol>
            <p style={{ marginBottom: 0, color: "var(--slate)" }}>
              🚧 Still completing — each stop&apos;s keyed call and its pin are in
              authoring behind Eric&apos;s accuracy pass; no keyed call renders as
              settled instruction yet.
            </p>
          </article>
        </section>
      </div>

      <article className="card" style={{ maxWidth: 680 }} data-testid="to-ess-reference-tic">
        <h3 style={{ marginTop: 0 }}>[reference] Read the Imager — the thermal-imager cross-link</h3>
        <p>
          Post-incident monitoring on a battery incident is thermal-imager work, and the
          Desk&apos;s imager training stands in the Training Lab. This door points at
          that home and hosts nothing of it: the table training lives only here, and the
          imager training lives only there.
        </p>
        <p style={{ marginBottom: 0 }}>
          <Link className="btn alt" href="/lab/read-the-imager">
            Read the Imager — in the Training Lab →
          </Link>
        </p>
      </article>

      <p style={{ margin: 0 }}>
        <Link href="/bureau/training-officer#department-seats">
          ← Back to Seats &amp; Students
        </Link>
      </p>
    </div>
  );
}
