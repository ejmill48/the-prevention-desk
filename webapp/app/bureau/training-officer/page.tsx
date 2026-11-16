import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import TrainingOfficerLookup from "@/components/TrainingOfficerLookup";
import TrainingPlanRun, { type TonightSession } from "@/components/TrainingPlanRun";
import RosterAssignForm from "@/components/RosterAssignForm";
import { TrainingFacetChips, TrainingRunSheetView } from "@/components/TrainingRunSheet";
import type { CaptureSession } from "@/components/BureauSessionCapture";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  officerDashboardReads,
  officerOrgCrews,
  officerRosterSeats,
  officerSessionsOverview,
  trainingOfficerAccess,
  type OfficerDashboardEntry,
  type OfficerOrgCrewsEntry,
  type OfficerRosterSeat,
  type OfficerSessionsEntry,
  type TrainingOfficerGrantEntry,
} from "@/lib/bureau.server";
import BureauNamedRowView from "@/components/BureauNamedRowView";
import type { BureauPeriod } from "@/lib/bureau";
import {
  plannableItems,
  trainingOfficerRegistry,
  type TrainingItemDescriptor,
} from "@/lib/training-officer";

export const metadata: Metadata = {
  title: "Training Division — The Prevention Desk",
  description:
    "The department's training tab: find training for the crew on shift — table talk scenarios, training ideas, and ready crew training — with the operating layer behind it.",
  // A granted console surface — noindex by class, like every account surface.
  robots: { index: false, follow: false },
};

/**
 * Training Officer tab — Slice 0 (Oct 28, 2026; ruled into existence
 * at the seat Oct 28, 2026, build GO + scope/audience/access
 * amendment the same day — the Charter + Amendment in
 * files/Training Officer Tab - Spec and Build Charter - 2026-10-28.md).
 *
 * A standalone surface inside the officer face family: NOT a section
 * of Departments, NOT in the member tab bar. Its front door is Find
 * Training — the on-shift lookup (need → found → running, under a
 * minute) — over the registry in lib/training-officer.ts; one level
 * down sit Table Talk · Ideas · Crew Training · Plan & Run · Records.
 *
 * ACCESS (Charter §2 as amended): a department officer grant
 * (trainingOfficerAccess — activeOfficerGrant over a fresh snapshot)
 * OR the individual Training Division membership
 * (hasTrainingDivisionMembership — the priced SKU wired by the
 * Commerce Wiring Batch, Oct 28, 2026, successor to the retired
 * PLUS add-on seam). Department access-release
 * stays under the READINESS HOLD exactly as the sibling Bureau faces
 * carry it: this surface is machinery under the hold — it renders
 * for granted officers of record; nothing here sells.
 *
 * SLICE 0 BUILT THE STRUCTURE; SLICE 1 BROUGHT THE SEED TO THE
 * BAR: the Tailboard sample carries its run sheet and a complete
 * facet record and presents as the tab's one runnable card — the
 * Table Talk line's format proof, runnable from the lookup above
 * and standing in its section below. Everything else renders its
 * honest state: the eleven adopted Field Training topics stand in
 * the pass queue, and the authored Table Talk bank presents only
 * through its per-batch passes. Counts print nowhere on this
 * surface.
 *
 * PLACEMENT BATCH 1 (Oct 28, 2026) re-homed the Size-Up Studio TO
 * Configurator into this tab (its door stands in Plan & Run below;
 * its face is the sibling route /bureau/training-officer/studio).
 * Seat ruling Q-A1 settled its access: this tab's law governs it,
 * and the pre-move member holders are grandfathered by grant
 * (toa.studioGrandfather) — the carry opens the Configurator only;
 * this face's own gate (grants or the add-on) is unchanged.
 *
 * PLACEMENT — THE Q-A3 DOOR (Oct 28, 2026): the Officer Development
 * Library's free reading face stays public at its home (the Desk
 * app's Departments page, /app/departments.html) — seat ruling
 * Q-A3: presented, not moved, not gated. This tab's presentation
 * of it is the named door standing in the Table Talk section below
 * (the library's reading line on this tab): a plain pointer,
 * rendered on the full face only — the instructor's scoped face
 * excludes the content lines wholesale, this door with them — and
 * wired into no entitlement predicate. The face itself is
 * untouched, as is the free sample pointer on /departments.
 *
 * PLUG-IN RADIO RANK-1B (Oct 28, 2026) landed the Radio shelf's
 * R-6 card: the Mayday Received Set — the tab form of the built
 * MAYDAY family, the receiving chair's drill on the proven chassis
 * — stands at its sibling route /bureau/training-officer/
 * mayday-received under this tab's own access law, and the card
 * below doors to it. Its content is tab-homed
 * (lib/mayday-received.ts); the Lab's MAYDAY runners are not
 * re-presented here.
 *
 * PLUG-IN RADIO RANK-1C (Oct 28, 2026) doored the built MAYDAY
 * runner from this shelf, on seat ruling Q-OD-4 — the dual
 * presentation: the card to-od-door-mayday1 below links to
 * /lab/mayday1, one card and one source of truth, presented
 * twice. The runner still counts ONCE, at Crew Training; no
 * copy, no second count, and no new gate stands here — the
 * Lab's own access law carries the run. This supersedes the
 * RANK-1B note's closing clause above: the Lab's MAYDAY runners
 * are presented from this shelf now, by door under the ruling —
 * and the received form (R-6) stays tab-homed beside the door,
 * the two presentations kept distinct on their own cards.
 *
 * MAYDAY SHELF COMPLETION (Oct 29, 2026) doored the rest of the
 * built MAYDAY family from this shelf — the four Script Batch 1
 * scenario runners (mayday-s1…s4, lib/mayday-batch1.ts) stand
 * beside the mayday1 card in its exact form, on the seat's
 * Option A adoption of QA's shelf-door spec: the shelf presents
 * the whole family of five, not one of five. Same law as RANK-1C
 * throughout — doors only, one runner and one source each,
 * counted once at Crew Training, the Lab's own access law
 * carries every run.
 *
 * PLACEMENT BATCH FM (Oct 28, 2026) made Field Mode its own named
 * section of this tab (seat ruling Q-A2: "It is its own section
 * under officer"). Its door stands below between Crew Training and
 * Plan & Run; its faces live at the sibling routes
 * /bureau/training-officer/field-mode and
 * /bureau/training-officer/field-mode/[state], and the old
 * /field-mode routes answer with permanent redirects to them
 * (next.config.ts — the dynamic route's 308 lives at the routing
 * layer). Existing Field Mode holders carry into the section
 * (toa.fieldModeCarry — an active field-mode entitlement row, and
 * nothing else); the carry opens the Field Mode section only and
 * does not open this face, whose gate is unchanged.
 *
 * SLICE 3 (Oct 29, 2026) built Plan & Run's working face (Charter
 * §1.4 + §5.1): the section below is no longer a pointer. For an
 * org-admin grant (training officer / desk_admin) it renders
 * TrainingPlanRun — the plan form whose content picker reads ONLY
 * the registry's plannable set (PASSED + complete facet record;
 * planning around an unpassed item is impossible by construction),
 * tonight's open sessions with their run sheets in front of the
 * officer, and the Stage 4 capture component itself (its console
 * open-form stood down here) riding the Stage 3 acts. A chief
 * reads the same section at the chief's projection: sessions and
 * counts, no names, no capture — the S0-3 matrix as the seam
 * already enforces it. The Find Training run cards hand an item
 * here as tonight's session (?tonight=<id>, validated server-side
 * against the plannable set; an unpassed id is never honored).
 * The machinery is the console's, unchanged: no new engine, no
 * second capture system, no new write path.
 *
 * SLICE 4 (Oct 29, 2026) completed Records' unblocked limb
 * (Charter §5.1 Slice 4): the section below is no longer a pointer
 * at the dashboard. It renders, per org the caller officers, the
 * cohort read through officerDashboardReads — the dashboard's own
 * seam face, same window, same tier machinery, named rows by the
 * shared BureauNamedRowView at exactly the signed six fields —
 * and the session records through officerSessionsOverview, the
 * overview Slice 3 reads, with the named record only where the
 * seam hands it over (org-admin roles) and counts at the chief's
 * projection. The C-I-1 limbs (hour ledger · credential tracking ·
 * evaluator signoff) stay named in build with their blocker —
 * C-I-1's design pass is unfiled, censused estate-wide at this
 * slice's hand — and exports/rollups (Stage 5) and assignment
 * depth + remediation (Stages 2→3→6 limbs) are named with theirs.
 * No new read path, no widened projection, nothing sold.
 */

// The hub's doorgrid data (CD org line (1) build, Nov 9, 2026):
// the eight rooms in the face's standing order, each door
// printing its topics. The SECTIONS text nav retired into
// this grid; every room keeps its id below on the page.
//
// DOORS & EXPANDERS CONFORM (Nov 12, 2026): the standalone grid
// retired into the rooms themselves — each room's headline now
// stands as its own door (the RoomDoor expander below, carrying
// this label + topics on its summary) and the room's content
// opens beneath its headline. See the RoomDoor note.
const SECTIONS = [
  { id: "table-talk", label: "Table Talk", topics: "The seed scenario · the library's reading face · TIM" },
  { id: "ideas", label: "Ideas", topics: "The idea bank — drill seeds · tailboard topics · skills reps" },
  { id: "crew-training", label: "Crew Training", topics: "The topic shelf · Station Mode · Voice Drills" },
  { id: "field-mode", label: "Field Mode", topics: "Jurisdiction overlays — which book, which layer, which number first" },
  { id: "plan-run", label: "Plan & Run", topics: "Plan tonight · the Studio" },
  { id: "officer-development", label: "Officer Development", topics: "The class doors · radio · mayday · command · leadership" },
  { id: "department-seats", label: "Seats & Students", topics: "Roster · sessions · the console" },
  { id: "records", label: "Records", topics: "The cohort read" },
] as const;

/**
 * DOORS & EXPANDERS CONFORM (Nov 12, 2026) — the Page Standard
 * form of a room on this face, on Eric's direction: "make all
 * headlines doors or expanding like so they are all condensed
 * to look at the main headlines with out scrolling," built to
 * CD's Doors-Not-Scrolls pattern instrument (Part I). A room's
 * headline IS its door: a native <details> whose summary carries
 * the headline, the one-line promise (the retired doorgrid's own
 * topics line), and the chevron — nothing else rides it — with
 * the room's whole content opening beneath it. Nothing leaves
 * the face — every card, link, tool, and named state that stood
 * open below stands behind its headline now. Find Training (the
 * tab's front door) and a Plan & Run honoring a tonight hand-off
 * stand open on arrival; every other room stands closed, so the
 * face reads as its main headlines.
 */
function RoomDoor({
  id,
  label,
  topics,
  defaultOpen = false,
  children,
}: {
  id: string;
  label: ReactNode;
  topics?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details id={id} className="roomdoor" open={defaultOpen || undefined}>
      <summary>
        <h2 style={{ margin: 0 }}>{label}</h2>
        {topics && <p className="roomdoor-topics">{topics}</p>}
        <span className="roomdoor-chevron" aria-hidden="true">
          ↓
        </span>
      </summary>
      <div className="roomdoor-body">{children}</div>
    </details>
  );
}

export default function TrainingOfficerPage({
  searchParams,
}: {
  searchParams: Promise<{ tonight?: string | string[] }>;
}) {
  return (
    <section>
      <p className="eyebrow">Bureau Console — Practice</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🚒 Training Division</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The practice home: when a crew is on shift and the hour opens up, find training for
        the crew here — table talk, training ideas, and sessions the crew runs together —
        and start it cold.
      </p>
      {/* Head visual (Classroom A seating, Nov 13, 2026; CD GATE PASS
          Nov 13, 2026 — files/brand/Training Classroom Still - CD GATE
          READ AND SEATING SHAPE (CD) - 2026-11-13.md): the training
          classroom still as the Training Division door face's head
          visual, seated on the crop of record — full width, y 0–984
          of the 1024 frame (1536×984, ≈1.56:1), whiteboard,
          instructor, and class whole, trim floor only, subjects
          verified whole at the build. Seated into the doors-conform
          face (BUILD RECORD, Nov 12, 2026) above its nine rooms; the
          conform stands whole beneath it. Class: illustrative brand
          face only — never evidence, a documentary record, a named
          real person, or an assessment/recognition face. The full
          frame stands uncropped as stock in brand custody. */}
      <figure style={{ margin: "0 0 22px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/training-classroom-head.jpg"
          alt="An instructor in navy station wear pointing at a line sketch on a whiteboard while four firefighters sit at classroom desks facing him, an engine visible through the tall windows behind the class"
          width={1536}
          height={984}
          style={{ display: "block", width: "100%", height: "auto", borderRadius: 12, border: "1px solid var(--line, #d8d2c4)" }}
        />
      </figure>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <TrainingOfficerGate searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function TrainingOfficerGate({
  searchParams,
}: {
  searchParams: Promise<{ tonight?: string | string[] }>;
}) {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Training Division is a granted surface — it reads a department officer grant or
        your Training Division membership, not just your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  if (toa.grants.length === 0 && !toa.membership) {
    return (
      <div className="locknote" data-testid="to-named-state">
        <strong>Training Division</strong> — the department&apos;s training tab, and the
        practice home for certified and working firefighters: table talk scenarios,
        training ideas, and ready crew training, found on shift and run cold. It opens two
        ways, and neither stands for your account today: a department&apos;s training
        officer, chief, or instructor reaches it on their officer grant — granted by the
        Desk when a department&apos;s seats are provisioned, and department access opens
        when the department release test reads complete — and an individual firefighter
        reaches it through the <strong>Training Division membership</strong>, the
        individual path, standing in build: the membership contains PLUS itself, and it
        is not yet open — there is nothing to buy yet, and PLUS alone does not include
        it. The tab is in build behind the gate; what is named here is its true state.
        <br />
        <Link href="/departments" style={{ display: "inline-block", marginTop: 12 }}>
          For Departments & Training Officers →
        </Link>
      </div>
    );
  }
  const instructorOnly =
    toa.grants.length > 0 && toa.grants.every((g) => g.role === "class_pass_instructor");
  const rosterSeats = await officerRosterSeats(access.user);
  // Slice 3: Plan & Run rides the console's session seam — the
  // overview (sessions + counts + the owning officer's record) and
  // the crew vocabulary, read through the same grant-gated faces
  // /bureau/sessions reads. The instructor's scoped face excludes
  // both by the seam's own construction (the overview never
  // reaches that role); a membership-only face carries neither.
  const sessionEntries =
    toa.grants.length > 0 && !instructorOnly
      ? await officerSessionsOverview(access.user)
      : [];
  const crewsByOrg =
    toa.grants.length > 0 && !instructorOnly ? await officerOrgCrews(access.user) : [];
  // Slice 4: Records rides the console's cohort seam — the same
  // officerDashboardReads the Officer Dashboard renders (threshold
  // gate, consent join, pause check, suppression logging all run
  // inside the seam, per read), over the console's own window (the
  // last 30 days against the 30 before). The instructor's scoped
  // face excludes it exactly as it excludes the sessions overview —
  // that role's only read is the activation list — and a
  // membership-only face carries none (Records reads the officer
  // grants, not the membership). Instructor-grant entries are
  // filtered out per org as well: the seam would hand them a
  // counts-only read, and this tab does not present it to that role.
  const dashboardEntries =
    toa.grants.length > 0 && !instructorOnly
      ? (await officerDashboardReads(access.user, ...recordsPeriods())).filter(
          (e) => e.role !== "class_pass_instructor",
        )
      : [];
  const sp = await searchParams;
  const tonightParam = typeof sp.tonight === "string" ? sp.tonight : null;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  return (
    <TabFace
      grants={toa.grants}
      membershipOnly={toa.grants.length === 0 && toa.membership}
      instructorOnly={instructorOnly}
      rosterSeats={rosterSeats}
      sessionEntries={sessionEntries}
      dashboardEntries={dashboardEntries}
      crewsByOrg={crewsByOrg}
      tonightParam={tonightParam}
      today={today}
    />
  );
}

/** The console's read window (app/bureau/page.tsx's periods()):
 *  the last 30 days against the 30 before — Records reads the same
 *  window the Officer Dashboard reads, so the two faces agree. */
const RECORDS_DAY_MS = 86_400_000;
function recordsPeriods(): [BureauPeriod, BureauPeriod] {
  const now = Date.now();
  const iso = (t: number) => new Date(t).toISOString();
  return [
    { start: iso(now - 30 * RECORDS_DAY_MS), end: iso(now) },
    { start: iso(now - 60 * RECORDS_DAY_MS), end: iso(now - 30 * RECORDS_DAY_MS) },
  ];
}

function TabFace({
  grants,
  membershipOnly,
  instructorOnly,
  rosterSeats,
  sessionEntries,
  dashboardEntries,
  crewsByOrg,
  tonightParam,
  today,
}: {
  grants: TrainingOfficerGrantEntry[];
  membershipOnly: boolean;
  instructorOnly: boolean;
  rosterSeats: OfficerRosterSeat[];
  sessionEntries: OfficerSessionsEntry[];
  dashboardEntries: OfficerDashboardEntry[];
  crewsByOrg: OfficerOrgCrewsEntry[];
  tonightParam: string | null;
  today: string;
}) {
  const items = trainingOfficerRegistry();
  const seed = items.find((i) => i.line === "table-talk");
  const topics = items.filter((i) => i.line === "crew-training");
  // Slice 3 derivations — all read off the seam's own projections:
  // the plannable set (the picker's only source), the Tonight
  // hand-off honored ONLY when it names a plannable item, the
  // org-admin orgs (plan + capture), the chief's read entries, the
  // capture component's session shape (the sessions page's own
  // construction), and tonight's open sessions for the run-sheet
  // panel.
  const plannable = plannableItems(items);
  const tonightItemId =
    tonightParam && plannable.some((i) => i.id === tonightParam) ? tonightParam : null;
  const planOrgs = sessionEntries
    .filter((e) => e.role === "training_officer" || e.role === "desk_admin")
    .map((e) => ({ orgId: e.orgId, orgName: e.orgName }));
  const chiefEntries = sessionEntries.filter((e) => e.role === "chief");
  const captureSessions: CaptureSession[] = sessionEntries.flatMap((e) =>
    e.sessions
      .filter((s) => s.record !== null)
      .map((s) => ({
        orgId: e.orgId,
        sessionId: s.session.id,
        status: s.session.status,
        closable: s.record!.closable,
        attendance: s.record!.attendance,
        completedSeatIds: s.record!.completions.map((c) => c.seatId),
      })),
  );
  const tonightSessions: TonightSession[] = sessionEntries.flatMap((e) =>
    e.sessions
      .filter((s) => s.session.status === "open" && s.session.scheduledFor === today)
      .map((s) => ({
        orgId: e.orgId,
        sessionId: s.session.id,
        contentFamily: s.session.contentFamily,
        contentRef: s.session.contentRef,
        scheduledFor: s.session.scheduledFor,
      })),
  );
  if (instructorOnly) {
    // The instructor's scoped face (Charter §2.1): the activation list
    // is that role's only read across the console — the content lines
    // and the lookup are the training officer's working faces and do
    // not render here, exactly as the sessions overview never reaches
    // this role. What renders is the role's one surface, structured.
    return (
      <div style={{ display: "grid", gap: 30 }}>
        <p style={{ margin: 0 }} data-testid="to-access-line">
          Your officer access:{" "}
          {grants.map((g) => `${g.orgName} (${g.role.replace(/_/g, " ")})`).join(" · ")} ·{" "}
          <Link href="/bureau/training-officer/department-layer">Officer Dashboard</Link>
        </p>
        <div className="locknote" data-testid="to-instructor-scope">
          Your role&apos;s read in this tab is the instructor activation list. The content
          lines — Table Talk · Ideas · Crew Training · Officer Development · Field Mode ·
          Plan &amp; Run · Seats &amp; Students — are
          the training officer&apos;s working faces and sit outside the instructor role&apos;s read;
          your surface is Records, below, named in its true state.
        </div>
        <RecordsSection membershipOnly={false} instructorScoped dashboardEntries={[]} sessionEntries={[]} titles={titleByRef(items)} />
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 30 }}>
      <p style={{ margin: 0 }} data-testid="to-access-line">
        {membershipOnly ? (
          <>You hold the Training Division membership — the individual path into this tab.</>
        ) : (
          <>
            Your officer access:{" "}
            {grants.map((g) => `${g.orgName} (${g.role.replace(/_/g, " ")})`).join(" · ")}
          </>
        )}{" "}
        · <Link href="/bureau/training-officer/department-layer">Officer Dashboard</Link> ·{" "}
        <Link href="/bureau/training-officer/department-layer/sessions">Drill Sessions</Link> ·{" "}
        <Link href="/bureau/training-officer/department-layer/content">Department Content</Link>
      </p>

      <RoomDoor
        id="find-training"
        label="Find Training"
        topics="State the situation — how much time, where, how many, what topic"
        defaultOpen
      >
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          State the situation — how much time, where, how many, what topic — and the shelf
          hands back what is ready to run. Browse needs no personal data and leaves nothing
          behind on a shared station machine.
        </p>
        <TrainingOfficerLookup items={items} canPlan={planOrgs.length > 0} />
      </RoomDoor>

      <RoomDoor
        id="table-talk"
        label="Table Talk"
        topics="The seed scenario · the library's reading face · TIM"
      >
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Short discussion scenarios for the kitchen table: one situation, one point, three
          questions, a citation, a close. The scenario bank is authored in batches, and a scenario presents
          only after Eric&apos;s accuracy pass. The line&apos;s first card stands at the run-ready bar
          below — the format proof; it runs from here and from Find Training above.
        </p>
        {seed && (
          <article className="card" data-testid="to-seed-card" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>{seed.title}</h3>
            {seed.point && <p>{seed.point}</p>}
            <TrainingFacetChips item={seed} />
            <p style={{ color: "var(--slate)", marginBottom: 6 }}>{seed.stateLine}</p>
            <TrainingRunSheetView item={seed} />
            <p style={{ color: "var(--slate)", margin: "12px 0 0", fontSize: "0.9em" }}>
              {seed.source}
            </p>
          </article>
        )}
        <article className="card" data-testid="to-library-door" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>📚 The Officer Development Library — free reading face</h3>
          <p>
            The library keeps a free reading face, and it stays public: the sample
            Tailboard Talk — “The extinguisher by the fryer” — stands at the run-ready
            bar above and reads in full. Nothing gates it — no account, no grant, no
            add-on: it is the library&apos;s public reading shelf. The library&apos;s
            other lines stand named in their build states on the Departments page.
          </p>
          <p style={{ marginBottom: 0 }}>
            <a className="btn alt" href="/departments">
              The library&apos;s lines, on Departments →
            </a>
          </p>
        </article>
        <article className="card" data-testid="to-table-talk-tim" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>🚧 TIM — Traffic Incident Management</h3>
          <p>
            The roadway-safety table-talk family: the TIM topic classes stand
            mapped (fourteen classes, banked from the research pass), and the
            family&apos;s free external completion is the National TIM
            Certificate.
          </p>
          <p style={{ marginBottom: 0, color: "var(--slate)" }}>
            Briefed, in build — the family builds behind the Table Talk pass
            gate; nothing of it renders as runnable yet.
          </p>
        </article>
      </RoomDoor>

      <RoomDoor
        id="ideas"
        label="Ideas"
        topics="The idea bank — drill seeds · tailboard topics · skills reps"
      >
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The idea bank — shorter than a session: a drill seed, a tailboard topic, a skills
          rep, each carrying its objective and its citation for the officer to shape on the
          spot. Ideas are authored, never generated from the exam corpus (the fence holds),
          and each takes the same accuracy pass at idea weight. The bank is in build;
          its first ideas land with the Table Talk cadence, behind the same pass gate.
        </p>
      </RoomDoor>

      <RoomDoor
        id="crew-training"
        label="Crew Training"
        topics="The topic shelf · Station Mode · Voice Drills"
      >
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Full sessions the crew does together — the Field Training first set. (This section
          is training content; it is not the Crew seat product.) Every adopted topic is
          structured here now and presents as ready only when its accuracy pass has landed
          and its run sheet is built (Slice 2, topic by topic).
        </p>
        <div style={{ display: "grid", gap: 10 }}>
          {topics.map((t) => (
            <NamedItem key={t.id} item={t} />
          ))}
        </div>
        {/* P5 PLACEMENT CONFORM (Nov 4, 2026): the Train My Crew
            entry's home is this tab, on Eric's ruling — "Train my
            crew should be under the training division." It stood as
            a chip in the homepage chooser band; the chip came off
            the front page whole, and the entry stands here, in the
            Crew Training section, doored where the chip doored —
            /departments, the purchase door, which stands untouched.
            The card marks the section's own fence rather than
            crossing it: the buying stands behind that door; this
            section is the training itself. */}
        <article className="card" data-testid="to-train-my-crew-door" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Train My Crew</h3>
          <p>
            Seats for the crew stand on the Departments page: crew Exam System
            packs for a named roster, department signup, and the quote desk.
            This section is the training itself — the sessions the crew runs
            together, standing above.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/departments">
              For Departments &amp; Training Officers →
            </Link>
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>Same-Scenario Crew Run — placed on this shelf</h3>
          <p>
            This game deposit&apos;s home is the Crew Training shelf. The game
            itself is not built and no crew session is claimed; its placement
            and next gate are recorded with the Lab&apos;s other game deposits.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/lab/game-deposits#same-scenario-crew-run">
              Read its placement →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-station-door" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>📺 Station Mode — the house screen</h3>
          <p>
            The crew-room display: today&apos;s question, today&apos;s Line-Up items,
            and drill prompts drawn from the fixed Free Sample Pack, in big type on a
            shared screen, cycling on its own. No sign-in, nothing recorded, nothing
            kept — a member&apos;s own record stays on their own device. Open it on
            the station screen and let it run.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/station">
              Open Station Mode →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-voice-drills-door" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>🗣️ Voice Drills — call and response</h3>
          <p>
            The Lab&apos;s call-and-response room, built from the exam banks: the Desk
            asks, the firefighter answers aloud (push-to-talk) or typed, and the check
            counts which of the answer&apos;s key facts the words carried — the words are
            graded, never the voice. A crew-ready drill for tailboard reps: run a deck
            together, say the answers out loud, and take the why item by item. Members
            open every track&apos;s free sample deck; full decks ride with the
            track&apos;s Exam System or PLUS.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/lab/voice-drills">
              Open Voice Drills →
            </Link>
          </p>
        </article>
      </RoomDoor>

      <OfficerDevelopmentSection />

      <RoomDoor
        id="field-mode"
        label="Field Mode"
        topics="Jurisdiction overlays — which book, which layer, which number first"
      >
        <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The on-site lookup section: jurisdiction overlays that train which book, which
          layer, and which number to open first, without carrying code text.
          Washington&apos;s overlay is built. Ohio, Georgia, and Minnesota are registered,
          not built. The section is Field Mode&apos;s home in this tab; its overlays and
          drills remain an issued program.
        </p>
        <article className="card" data-testid="to-field-mode-door" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Field Mode — Jurisdiction Overlays</h3>
          <p>
            Open the section to read the overlay registry in its true state and, under an
            active issued Field Mode grant, run the built Washington overlay and its
            lookup drills. Opening this tab does not itself issue a Field Mode grant.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/field-mode">
              Open Field Mode →
            </Link>
          </p>
        </article>
        <p
          style={{ color: "var(--slate)", maxWidth: 680, marginBottom: 0 }}
          data-testid="to-field-mode-sitting-state"
        >
          <strong>Production grant state:</strong> Sitting-gated — migration 0051 is
          staged, not applied, and the production product seed and first production grant
          ride the launch sitting. Nothing on this face presents a production grant as
          already issued.
        </p>
      </RoomDoor>

      <RoomDoor
        id="plan-run"
        label="Plan & Run"
        topics="Plan tonight · the Studio"
        defaultOpen={tonightItemId !== null}
      >
        {membershipOnly ? (
          <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-planrun-state">
            Planning a session and capturing it are department surfaces — they ride a
            department&apos;s officer grant and its session machinery, not the individual
            membership. Your membership carries the practice library: find it above, run
            it with your crew.
          </p>
        ) : planOrgs.length > 0 ? (
          <>
            <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-planrun-state">
              The working face over the console&apos;s session machinery: pick a passed
              item — the picker holds only what has passed — set the night and the crew,
              save the plan, and the session stands ready. Open tonight&apos;s session
              with its run sheet in front of you, take attendance, capture completions,
              close it complete — a session closes with a complete record or not at all.
              One act per control, state re-read from the server, so a wiped station
              session strands nothing. The same sessions stand at{" "}
              <Link href="/bureau/training-officer/department-layer/sessions">Drill Sessions</Link>, the console&apos;s own
              capture surface.
            </p>
            <TrainingPlanRun
              orgs={planOrgs}
              crewsByOrg={crewsByOrg}
              items={plannable}
              tonightItemId={tonightItemId}
              tonight={tonightSessions}
              sessions={captureSessions}
              today={today}
            />
          </>
        ) : chiefEntries.length > 0 ? (
          <>
            <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-planrun-state">
              At the chief&apos;s projection this section reads: the department&apos;s
              sessions and their counts. Planning and capture ride the training
              officer&apos;s grant — the record itself never rises above the owning
              training officer, so no roster names stand here.
            </p>
            <div data-testid="to-planrun-readonly" style={{ display: "grid", gap: 10 }}>
              {chiefEntries.map((entry) => (
                <article key={entry.orgId} className="card" style={{ maxWidth: 680 }}>
                  <h3 style={{ marginTop: 0 }}>{entry.orgName}</h3>
                  {entry.sessions.length === 0 ? (
                    <p style={{ marginBottom: 0 }}>No sessions yet.</p>
                  ) : (
                    entry.sessions.map(({ session, counts }) => (
                      <p key={session.id} style={{ marginBottom: 6 }}>
                        {session.scheduledFor} — {session.contentFamily}: {session.contentRef}{" "}
                        ({session.status}) · Roster {counts.roster} · present {counts.present} ·
                        absent {counts.absent} · unmarked {counts.unmarked} · completions{" "}
                        {counts.completions}
                      </p>
                    ))
                  )}
                </article>
              ))}
            </div>
          </>
        ) : (
          <p style={{ maxWidth: 680, color: "var(--slate)" }} data-testid="to-planrun-state">
            No session surface stands for your grant today: planning and capture open for
            a department&apos;s training officer on their officer grant.
          </p>
        )}
        <article className="card" data-testid="to-studio-door" style={{ maxWidth: 680, marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>🏠 Size-Up Studio — TO Configurator</h3>
          <p>
            The drill leader&apos;s half of the Size-Up Studio, in its home here: build
            tonight&apos;s scenario in four taps — archetype, fire location, smoke preset,
            conditions — and hand the crew the scenario code. The runs themselves stay in
            the Training Lab; this is the builder.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/studio">
              Open the TO Configurator →
            </Link>
          </p>
        </article>
      </RoomDoor>

      <RecordsSection
        asDoor
        membershipOnly={membershipOnly}
        dashboardEntries={dashboardEntries}
        sessionEntries={sessionEntries}
        titles={titleByRef(items)}
      />

      <DepartmentSeatsSection
        rosterSeats={rosterSeats}
        officerAdmin={grants.some((g) => g.role === "training_officer" || g.role === "desk_admin")}
      />
    </div>
  );
}

function OfficerDevelopmentSection() {
  return (
    <RoomDoor
      id="officer-development"
      label="Officer Development"
      topics="The class doors · radio · mayday · command · leadership"
    >
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Officer Development — the interactive training line: games and reps for the
        officer&apos;s own practice. Here the officer is the player — composing the
        transmission, making the command decision, working the table problem — where
        Table Talk, Ideas, and Crew Training above put the officer in the
        facilitator&apos;s chair. The free Officer Development Library reading face
        stands doored in Table Talk; this section presents what stands at its own home
        and doors to it — it never copies, and nothing named here in build presents as
        usable.
      </p>
      <div style={{ display: "grid", gap: 14 }}>
        <details>
          <summary>THE CLASSES +</summary>
          <article className="card" data-testid="to-od-door-fire-officer-1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Fire Officer I Desk — reserved</h3>
            <p>
              The credential this section trains toward now holds its own desk on the
              Firefighter tab, after Firefighter II: the company-officer credential on
              the NFPA 1020 lineage. The desk stands reserved — its spot is held and
              its question bank is banked, behind the accuracy pass, sourced against the NFPA 1020
              job-performance map and the IFSTA officer texts. The practice that
              stands today stands here; the desk is where the credential itself
              will be examined when its bank lands and passes.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/cert/fire-officer-1">
                Visit the Fire Officer I desk →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-managing-officer" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Managing Officer Pathway — NFA readiness</h3>
            <p>
              The Desk&apos;s readiness surface for the National Fire Academy&apos;s
              Managing Officer Program — the federal program for first-level and
              midlevel officers — gated by an annual window: this cycle{" "}
              <strong>Nov 2–30, 2026, or the first 500 applications</strong>,
              under program code <strong>R6000</strong>. The pathway sequences
              the gate: the prerequisite five, tracked at their NFA Online /
              FEMA EMI homes; the five-part package checklist, with its
              formalities at full prominence; and the readiness map, which
              prints the gate&apos;s NFPA 1021 beside the Desk&apos;s NFPA 1020
              (2025) basis, labeled as both. The Desk teaches readiness; it
              does not apply for anyone.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/managing-officer">
                Open the pathway →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-1 — Fire Behavior and Dynamics Foundations</h3>
            <p>
              The Desk&apos;s first authored class, standing on its own face: eight
              lessons on what a compartment fire produces, how its heat moves, how it
              grows, and why the modern fuel load runs on a shorter clock — the WHY
              layer under the Firefighter I bank&apos;s fire-behavior topics. Each
              lesson carries its deck section on the face: four cards to a lesson,
              every back carrying its citation. The class cross-doors from the
              Firefighter I desk as well — one class, one face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-1">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-2" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-2 — Understanding Flow Paths</h3>
            <p>
              The second authored class, standing on its own face: eight lessons on
              the route between an inlet and an exhaust — the path&apos;s anatomy,
              the doorway&apos;s two currents, why every new opening redraws the
              map, the front door as the fire&apos;s inlet, door control as the
              path&apos;s throttle, the timing of ventilation against water, and
              isolation as you search. Each lesson carries its deck section on the
              face: four cards to a lesson, every back carrying its citation. The
              class cross-doors from the Firefighter I desk as well — one class,
              one face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-2">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-6" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-6 — Evidence-Based Structural Firefighting</h3>
            <p>
              The spine&apos;s synthesis class, standing on its own face: C-1 taught
              the fire&apos;s physics and C-2 its paths; this class teaches how the
              findings combine into size-up and tactical choice — eight lessons,
              one decision each, from what &quot;evidence-based&quot; claims to the
              debrief that turns a member&apos;s own incidents into evidence. Each
              lesson carries its deck section on the face: four cards to a lesson,
              every back carrying its citation. The class cross-doors from the
              Firefighter II desk as well — one class, one face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-6">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-3" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-3 — Ventilation Tactics</h3>
            <p>
              The tactics-translation class, standing on its own face: ventilation
              as the research shows it, at Firefighter I level — why every opening
              is a trade, why ventilation is called and not done, horizontal and
              vertical ventilation, positive pressure, the remote-compartment
              tactic in its strict order, and post-knockdown ventilation, all timed
              against the modern clock. Each lesson carries its deck section on the
              face: four cards to a lesson, every back carrying its citation. The
              class cross-doors from the Firefighter I desk as well — one class,
              one face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-3">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-5" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-5 — Search &amp; Rescue in Single-Family Structures</h3>
            <p>
              The Firefighter I half of the Search &amp; Rescue campaign, standing on
              its own face: the search as a race inside a changing tenability map —
              oriented search, VEIS taught whole, isolation as a craft standard,
              entry proximity, the search-methods menu, removal, and the
              protected-space judgment of delayed removal. Each lesson carries its
              deck section on the face: four cards to a lesson, every back carrying
              its citation. The class cross-doors from the Firefighter I desk as
              well — one class, one face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-5">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-8" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-8 — Search &amp; Rescue (FF-II Half) + Live-Fire Training Safety</h3>
            <p>
              The Firefighter II half of the Search &amp; Rescue campaign plus
              live-fire training safety, standing on its own face: Part A is the
              search as an operation — suppression-and-search timing, VEIS as an
              assignment, compartment isolation as an operation, post-suppression
              phase ownership, Part IV as construction — and Part B is the NFPA
              1400 frame, participant prerequisites, and the training officer&apos;s
              safety system. Each lesson carries its deck section on the face: four
              cards to a lesson, every back carrying its citation. The class
              cross-doors from the Firefighter II desk as well — one class, one
              face, two doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-8">
                Open the class →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-class-c-10" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Class C-10 — ESS and Lithium-Ion Response</h3>
            <p>
              The Desk&apos;s ESS class, standing on its own face: seven lessons
              on the passed ESS Batteries packet&apos;s ground — thermal runaway,
              the gas problem, the planning architecture, testing as evidence,
              response operations, the damaged/defective/recalled chain, and the
              cycle that keeps the plan alive. It is the first class keyed onto
              the inspector ladder: each lesson carries its catalogue keys onto
              the Fire Inspector I, Fire Inspector II, and Certified Fire
              Inspector tracks on the face, graded as the keying grades them.
              The class cross-doors from all three inspector desks as well —
              one class, one face, four doors.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/class-c-10">
                Open the class →
              </Link>
            </p>
          </article>
          <h3>NIMS Training</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The national frame stands on this tab as a door, not as Desk coursework:
          the Incident Command System courses are FEMA&apos;s — taken through
          FEMA&apos;s Emergency Management Institute Independent Study program and
          certificated by FEMA. The Desk does not offer, issue, or grant them. The
          door below opens the four courses at their FEMA home, in that frame.
                </p>
          <article className="card" data-testid="to-od-door-intro-8" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>I-8 (Orientation) — FEMA EMI: The Federal Ground</h3>
            <p>
              The orientation that stands on this program&apos;s porch: what EMI is,
              how you start, what the four courses in the Desk&apos;s NIMS line
              actually are, and what stands beyond them. The Desk&apos;s free
              preparation lives behind the NIMS TRAINING door below, and the
              certificate at the end of each course is issued by FEMA, never by
              this Desk.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/cert/nims/intro-8">
                Open the Orientation →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-nims-training" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>NIMS TRAINING</h3>
            <p>
              Four FEMA Independent Study courses — IS-100, IS-200, IS-700, and
              IS-800 — presented at their source: each is taken through FEMA (EMI
              Independent Study), and its certificate is FEMA&apos;s to issue.
              Nothing behind this door is a Desk course or Desk study material —
              the four options are FEMA&apos;s courses, whole.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/nims-training">
                Open NIMS Training →
              </Link>
            </p>
          </article>
        </details>
        <details>
          <summary>RADIO +</summary>
          <h3>Radio Communications</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Transmissions graded for completeness against the Desk&apos;s house standard —
          never for voice, accent, or pitch. The built runners stand in the Training Lab;
          a door here is presentation, not a second gate: the Lab&apos;s own access law
          carries the run.
                </p>
          <article className="card" data-testid="to-od-door-radio1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Radio Reports — The Ranch House</h3>
            <p>
              Built and standing in the Training Lab — the first-arriving officer&apos;s
              report: size-up, conditions, actions, needs. The Lab pathway&apos;s first
              radio runner, presented on its officer shelf.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/radio1">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-radio2" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Radio Reports — The Two-Story, Night</h3>
            <p>
              The second built runner: the progress report as the incident grows —
              conditions, actions, needs, on a clock, at night.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/radio2">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-radio3" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Radio Reports — The Strip Mall</h3>
            <p>
              The third built runner: the commercial report — divisions, exposures, the
              longer incident.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/radio3">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-radio-r6" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Mayday Received Set (R-6)</h3>
            <p>
              The officer&apos;s side of the MAYDAY: receive the transmission, run the
              LUNAR report, commit the rescue. The tab form of the built MAYDAY family —
              new content on that proven chassis, standing here at its own home in this
              tab. The MAYDAY runners themselves stand counted once — at Crew Training,
              where this tab presents them as crew drill stock, and in the Lab, their
              home; the door below presents them from this shelf as well: the same
              runners, presented twice, counted once.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/mayday-received">
                Run the received set →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-radio-program" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Officer-Form Radio Program — in build</h3>
            <p>
              Ten sets build on the Lab chassis, R-0 through R-9 — each a repeated,
              playable set, not a lesson. R-6 stands above; the rest of the program, in
              build:
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-0 — The Ride-Up Bridge Set:</strong> arrival reports at ride-up
              scale, the bridge into the officer form.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-1 — The Arrival Report, Complete:</strong> the full report graded
              against the complete house standard.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-2 — Talking to Dispatch:</strong> requests made, assignments
              acknowledged, the recorded line held clean.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-3 — Progress Reports on a Clock:</strong> the timed progress
              discipline under incident pressure.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-4 — The Division Supervisor&apos;s Net:</strong> multi-unit
              traffic; divisions and groups; the air kept.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-5 — Requesting Resources:</strong> the right ask in the right
              words; no freelancing on the air.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-7 — The PAR / Roll-Call Set:</strong> accountability checks run
              and answered under load.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-8 — The Evacuation &amp; Withdrawal Order:</strong> give the
              order, confirm it landed, the PAR after.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>R-9 — Talking to the Next Company:</strong> the handoff and the
              command-transfer brief.
            </p>
            <p style={{ marginBottom: 0 }}>
              Each set takes its own door on this shelf as it lands.
            </p>
          </article>
          <article className="card" data-testid="to-od-radio-named" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Named on This Shelf</h3>
            <p style={{ marginBottom: 0 }}>
              <strong>M5 — Say It on the Radio</strong> is this family&apos;s module line:
              named; it assembles as its sets land. The <strong>Radio Depth Pack</strong>{" "}
              — the family&apos;s add-on module, the deep bench beyond the core shelf — is
              named only: it doors from this shelf when it builds. There is nothing to
              open yet.
            </p>
          </article>
        </details>
        <details>
          <summary>MAYDAY +</summary>
          <article className="card" data-testid="to-od-door-mayday1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>MAYDAY Transmitter — Lost in the Ranch</h3>
            <p>
              The firefighter&apos;s side of the same call: interior attack in a
              single-story ranch, conditions changing faster than the air — declare
              early, and build the transmission that gets you out. The built runner
              stands in the Training Lab and counts once, at Crew Training, where this
              tab presents the family as crew drill stock; this shelf doors to it as
              well — one runner, one source, presented twice and never counted twice.
              Its receiving form stands above, at its own home in this tab.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/mayday1">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-mayday-s1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>MAYDAY Transmitter — Low Air, Mid-Task</h3>
            <p>
              The firefighter&apos;s side again, on the air clock: a two-person primary
              search on the second floor, moderate smoke, a victim reported — you are
              the nozzleman&apos;s partner, and the last air check read 2,400 and
              falling, mid-task. The built runner stands in the Training Lab and
              counts once, at Crew Training, where this tab presents the family as
              crew drill stock; this shelf doors to it as well — one runner, one
              source, presented twice and never counted twice.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/mayday-s1">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-mayday-s2" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>
              MAYDAY Transmitter — Lost Orientation, Large-Area Search
            </h3>
            <p>
              A commercial floor plate, wide open, visibility zero — a rope-bag and
              wall-pattern search where the wall contact holds but the mental picture
              of the entry point goes. Lost orientation is a mayday criterion: the
              call is the trained answer, made while air and options remain. The
              built runner stands in the Training Lab and counts once, at Crew
              Training, where this tab presents the family as crew drill stock; this
              shelf doors to it as well — one runner, one source, presented twice and
              never counted twice.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/mayday-s2">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-mayday-s3" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>MAYDAY Transmitter — Entanglement</h3>
            <p>
              A basement under a working fire, ceiling wires and duct straps down in
              the heat — a wire snags your SCBA frame on the turn, and one pull
              doesn&apos;t free it. Declare first, then work the problem: help cannot
              start toward a call that does not exist yet. The built runner stands in
              the Training Lab and counts once, at Crew Training, where this tab
              presents the family as crew drill stock; this shelf doors to it as
              well — one runner, one source, presented twice and never counted twice.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/mayday-s3">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-mayday-s4" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>
              MAYDAY Transmitter — Conditions Deteriorate (TI Limits)
            </h3>
            <p>
              Backup on the attack team, thermal imager in hand, the officer reading
              the incident off your calls — while your own senses report the ceiling
              layer dropping and heating faster than the imager&apos;s picture admits.
              The instrument extends your senses; it does not replace them, and the
              call belongs to the whole crew&apos;s position. The built runner stands
              in the Training Lab and counts once, at Crew Training, where this tab
              presents the family as crew drill stock; this shelf doors to it as
              well — one runner, one source, presented twice and never counted twice.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/mayday-s4">
                Run it in the Lab →
              </Link>
            </p>
          </article>
        </details>
        <details>
          <summary>SIZE-UP &amp; THE CONFIGURATOR +</summary>
          <h3>Command &amp; Size-Up</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The command seat: size-up first, then the incident run on paper and at the
          table. Keyed to the incident-command standard of record (NFPA 1026) — the
          functions taught as the standard names them.
                </p>
          <article className="card" data-testid="to-od-door-sizeup1" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Size-Up Studio — Ranch, Kitchen Fire</h3>
            <p>
              Built in the Training Lab&apos;s Size-Up Studio and presented here by link —
              the run stays at its Lab home, under the Lab&apos;s own access law.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/sizeup1">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-door-sizeup2" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Size-Up Studio — Ranch, Garage Fire</h3>
            <p>
              The second built Size-Up Studio run, presented the same way: by link, at
              its Lab home.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/lab/sizeup2">
                Run it in the Lab →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-configurator-link" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Training Officer Configurator</h3>
            <p>
              Already in this tab: the scenario builder stands in Plan &amp; Run below,
              and its working door stands there. Presented here from its family shelf —
              the same builder, one home.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/studio">
                Open the TO Configurator →
              </Link>
            </p>
          </article>
        </details>
        <details>
          <summary>COMMAND +</summary>
          <article className="card" data-testid="to-od-door-command-post" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>🎖️ Command Post — the command tab</h3>
            <p>
              The Command &amp; Size-Up family&apos;s own tab: the incident run
              from the command post, drilled in its nine parts and closed on one
              whole incident, with GEN2-7 Command Post as its anchor and the ICS
              Forms Drill Set as its paperwork spine. Keyed to NFPA 1020
              Chapter 9.
            </p>
            <p style={{ color: "var(--slate)" }}>
              Still completing — the tab&apos;s structure stands at its face;
              its drills are in build.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/command-post">
                Open the Command Post →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-command-build" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>In Build on This Shelf</h3>
            <p style={{ margin: "6px 0" }}>
              <strong>The M1 functions crosswalk (appendix)</strong> — a one-page
              reference: each command function as its governing standard names it,
              crosswalked to the module&apos;s sets. The functions print as the standard
              names them — never as any program&apos;s named set.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>The Paper Incident</strong> — the whole incident run on paper:
              setup, injects, command decisions, the PAR, the hotwash. Its specification
              stands adopted; the build follows.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>Command-setup drills</strong> — the first net-new format on this
              shelf: the first five minutes as reps — assume command, post the board,
              make the first assignments.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>The F-B tabletop command kits</strong> — ungraded incident kits
              with the Desk&apos;s own check-off form; they build one incident family
              behind the Paper Incident.
            </p>
            <p style={{ marginBottom: 0 }}>Each takes its door here as it lands and passes.</p>
          </article>
          <article className="card" data-testid="to-od-command-named" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Named on This Shelf</h3>
            <p style={{ margin: "6px 0" }}>
              <strong>M1 — First Five Minutes</strong> (deposit OD-2): the module line;
              it assembles as its pieces land.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>M6 — Know the Building</strong> (deposit OD-7): the module line —
              building construction for the officer: reading how a building is put
              together before deciding how it comes apart. Named; it assembles as its
              sets land. Its deposit stands open on this shelf: the seat&apos;s
              fold-or-drop call against this built family is its next gate, and a fold
              enters the TD authoring queue behind the accuracy program.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>The F-A branching command scenario family</strong> — named; its
              build is gated on the paper test of record and the engine verdict, in that
              order.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>The Ride-Up track</strong> — “The Right Seat” is its locked name
              (Q-OD-3): the pre-officer bridge, sequenced behind the radio bridge set.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>Four Studio archetypes</strong> — the colonial, the split-level, the
              garden apartment, the strip mall: named on the Configurator&apos;s own face
              in their unbuilt state; each builds as an officer batch behind its own
              accuracy pass.
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>The Command Depth Pack</strong> — the family&apos;s add-on module:
              named only; it doors from this shelf when it builds.
            </p>
          </article>
        </details>
        <details>
          <summary>LEADERSHIP &amp; ELECTIVES +</summary>
          <h3>Leadership</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The thinnest shelf in this tab, stated plainly: no leadership practice is built
          yet. What stands here is one neighbouring education page — doored, never
          absorbed — the first practice form in build, and the named plan. A craft line:
          it claims no standard and prints no JPR number against a leadership claim.
                </p>
          <article className="card" data-testid="to-od-door-leadership" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Leadership &amp; Crew Wellness</h3>
            <p>
              Organizational and wellness education for officers and chiefs — breaking
              the bad news, the hard conversation, watching your own people. It lives in
              the Profession and stays there: leadership-adjacent education, not
              leadership practice, named on this shelf so the two are never blurred.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/profession/wellbeing/leadership">
                Read it at its home →
              </Link>
            </p>
          </article>
          <article className="card" data-testid="to-od-leadership-build" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>M2 Table-Problem Sets — in build</h3>
            <p style={{ marginBottom: 0 }}>
              The family&apos;s first practice form: leadership decisions at table scale
              — counsel the firefighter, run the hard conversation, make the call with
              the crew watching. The module is M2 — The Crew Is the Job; its sets are the
              practice, and they are in build.
            </p>
          </article>
          <article className="card" data-testid="to-od-leadership-named" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Named on This Shelf</h3>
            <p style={{ margin: "6px 0" }}>
              <strong>M2 — The Crew Is the Job</strong> (deposit OD-3) is the module
              line: named; it assembles as its sets land.{" "}
              <strong>M3 — Teach the Shift</strong> (deposit OD-4) — training delivery:
              the drill designed, taught, and debriefed so the shift actually keeps it —
              is the module line beside it: named; it assembles as its sets land. Both
              deposits stand open on this shelf: the seat&apos;s fold-or-drop call
              against this built family is their next gate, and a fold enters the TD
              authoring queue behind the accuracy program.
            </p>
            <p style={{ marginBottom: 0 }}>
              <strong>M8 — The Office Side</strong>, the elective line, stands named on
              the Electives shelf below. The <strong>Leadership Depth Pack</strong> —
              the family&apos;s add-on module — is named only: it doors from this shelf
              when it builds.
            </p>
          </article>
          <h3>Report Writing</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          The officer&apos;s writing shelf. The paper is the incident&apos;s second
          life: the report is what the record, the review, and — on the bad day — the
          courtroom actually meet.
                </p>
          <article className="card" data-testid="to-od-writing-named" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Named on This Shelf</h3>
            <p style={{ marginBottom: 0 }}>
              <strong>M4 — Write It Like You&apos;ll Defend It</strong> (deposit OD-5)
              is this family&apos;s module line: report writing — the narrative built
              to be defended line by line, because someday it is. Named; it assembles
              as its sets land — the report-writing workshop form stands adopted for
              this line, and its flaw sets are built plausible or not at all. The
              deposit stands open on this shelf: the seat&apos;s fold-or-drop call
              against this family is its next gate, and a fold enters the TD authoring
              queue behind the accuracy program. There is nothing to open yet.
            </p>
          </article>
          <h3>Electives</h3>
                <p style={{ maxWidth: 680, color: "var(--slate)" }}>
          Off the spine&apos;s end, Officer II-weighted and labeled as such: the two
          electives. They stand here at their true state — adopted with the module
          slate, sequenced behind the spine families, and not yet built.
                </p>
          <article className="card" data-testid="to-od-electives-named" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Named on This Shelf</h3>
            <p style={{ margin: "6px 0" }}>
              <strong>M7 — The Neighborhood Officer&apos;s Job</strong> (deposit OD-8) —
              CRR basics: reading a first-due district&apos;s risk, the company-level
              prevention visit, turning a smoke-alarm install into risk reduction.{" "}
              <strong>NFPA 1300</strong> stands as this module&apos;s named reference
              shelf — named as reference, never reproduced. Named; its build sequences
              behind the spine families.
            </p>
            <p style={{ margin: "6px 0" }}>
              <strong>M8 — The Office Side</strong> (deposit OD-9) — budgets, schedules,
              discipline done right: the budget request that survives the chief&apos;s
              red pen, the coverage math, the discipline conversation prepared and
              conducted. Its span is labeled Officer I→II, as its face will print.
              Named; its build sequences behind the spine families.
            </p>
            <p style={{ marginBottom: 0 }}>
              Both deposits stand open on this shelf: the seat&apos;s fold-or-drop call
              is their next gate, and a fold enters the TD authoring queue behind the
              accuracy program. There is nothing to open yet.
            </p>
          </article>
          <article className="card" data-testid="to-od-door-sprint" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>The Triage-Call Sprint — Class C-9&apos;s scenario form</h3>
            <p>
              A timed street of structures under an approaching interface fire: one
              triage call per structure — commit resources · preparatory defense · do
              not commit — with the one deciding feature named, conditions evolving,
              and the structural planned debrief at the street&apos;s end. Six streets,
              forty-seven structures. The Sprint is C-9&apos;s created assessment layer
              while its bank stands at zero: a practice assessment of triage reasoning,
              and it names itself exactly that, on its face.
            </p>
            <p style={{ marginBottom: 0 }}>
              <Link className="btn alt" href="/bureau/training-officer/triage-call-sprint">
                Open the Sprint →
              </Link>
            </p>
          </article>
        </details>
      </div>
    </RoomDoor>
  );
}

function DepartmentSeatsSection({
  rosterSeats,
  officerAdmin,
}: {
  rosterSeats: OfficerRosterSeat[];
  officerAdmin: boolean;
}) {
  return (
    <RoomDoor
      id="department-seats"
      label="Seats & Students"
      topics="Roster · sessions · the console"
    >
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The operating frame for department business inside this tab: seats for your
        department, access for your students, and the individual membership — each at
        its true state. The Departments page remains the business surface: the offer,
        the seat math, and signup stand there. This frame is the operating home, and
        it does not pitch. The department layer is homed in this frame: its faces
        stand where they were built, the cards below door to them, and the account
        holder is the lead for the class — every student&apos;s access hangs off the
        lead&apos;s class.
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        <article className="card" data-testid="to-commerce-dept-door" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Add Your Department</h3>
          <p>
            The offer and department signup stand on the Departments page — this tab
            doors to it and does not repeat the pitch.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/departments">
              For Departments & Training Officers →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-membership" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The Training Division Membership</h3>
          <p>
            Wired, not yet open: the individual path into this tab is the Training
            Division membership — it contains PLUS itself, and a member&apos;s
            discount stands on department seat purchases. Its price and terms
            stand on the pricing page, the membership&apos;s one purchase slot —
            this face prints no figure for it. Its machinery stands wired in
            build — the catalog entry, the entitlement composition, and the
            checkout composition all stand — and the membership opens at launch:
            nothing is purchasable from this face today, and PLUS alone does not
            include this tab.
          </p>
          <p>
            <Link className="btn alt" href="/pricing">
              The Training Division membership on the pricing page →
            </Link>
          </p>
          <p style={{ marginBottom: 0 }} data-testid="to-commerce-membership-addons">
            <strong>Separate add-ons, not included in this membership:</strong> the
            Officer Development Depth Packs — the <strong>Radio Depth Pack</strong>,
            the <strong>Command Depth Pack</strong>, and the{" "}
            <strong>Leadership Depth Pack</strong>. Each pack is a separate add-on
            of its own, named on its family&apos;s shelf in{" "}
            <Link href="#officer-development">Officer Development</Link> above; no
            Depth Pack is part of what this membership contains, and none carries a
            price or a purchase path today.
          </p>
        </article>
        <article className="card" data-testid="to-commerce-roster" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Roster — Your People, Associated</h3>
          <p>
            Your students register on their own accounts, and your act links them
            under you: add a student by email to a seat on your department&apos;s
            orders with the form below — roster association, read in the
            console&apos;s Assignment state. Association only — this tab never
            provisions an account and never handles a credential.
          </p>
          {rosterSeats.length > 0 ? (
            <RosterAssignForm seats={rosterSeats} />
          ) : officerAdmin ? (
            <p style={{ marginBottom: 0 }}>
              No unassigned seats stand on your department&apos;s orders right now —
              the add form stands here when a seat does.
            </p>
          ) : null}
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer">
              Read the Roster — the Assignment State →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-monitoring" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Monitoring — Six Fields, Nothing Beyond</h3>
          <p>
            Monitoring reads the six signed fields per consenting member — and
            nothing beyond them: no scores, no readiness percentage, no trend, on
            any surface where it is viewed. The six-field bound follows the data,
            not the surface. The reads stand built in the department layer: the
            cohort read on the Officer Dashboard, and each member&apos;s own
            mirror of their row.
          </p>
          <p>
            <Link className="btn alt" href="/bureau/training-officer/department-layer">
              Open the Cohort Read →
            </Link>
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer/mirror">
              Open the Member Mirror →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-layer" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The Department Layer</h3>
          <p style={{ marginBottom: 0 }}>
            The department build stands re-homed into this tab as its department
            layer, function substantially unchanged, with the account holder as the
            lead for the class. Its faces — the console built across Stages 2–4 —
            stand where they were built; this frame is their home, and the cards
            below door to them: the dashboard, the Assignment state, drill
            sessions, department content, and the monitoring reads. Department
            access stands under its readiness hold — departments are not sold
            until the readiness release test completes on evidence; the re-home
            is not a release, and nothing in this frame sells a department
            anything today.
          </p>
        </article>
        <article className="card" data-testid="to-commerce-console" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The Console — the Lead&apos;s Dashboard</h3>
          <p>
            The Officer Dashboard: the lead&apos;s view of the class — counts at
            every tier, cohort pace, and the named six-field rows where consent
            and thresholds allow. Built across Stages 2–4 and gated to officer
            grants exactly as built; the re-home changes none of its access.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer">
              Open the Officer Dashboard →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-cohort" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Cohort &amp; Seats — the Assignment State</h3>
          <p>
            Who is seated, in what formation, and which seats stand open: the
            cohort and seat structures stand in the console&apos;s Assignment
            state, at the state they were built to. The seat acts stand in the
            console&apos;s own machinery, exactly as built.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer">
              Read the Assignment State →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-sessions" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Drill Sessions</h3>
          <p>
            The class&apos;s drill sessions, captured against the console&apos;s
            standing machinery — the department&apos;s own record of the training
            it ran, kept under the lead.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer/sessions">
              Open Drill Sessions →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-content" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>Department Content</h3>
          <p>
            The Desk content the department&apos;s seats carry — the member
            content read, keyed to the department&apos;s adopted editions and
            read from the catalog of record.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/department-layer/content">
              Open Department Content →
            </Link>
          </p>
        </article>
        <article className="card" data-testid="to-commerce-ess-table-training" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>🔋 ESS Batteries — Department Table Training</h3>
          <p>
            The facilitated department tabletop on battery incidents, homed in
            this section at Eric&apos;s direction: a facilitator guide, four
            scenario cards, and decision keys on one spine, run by a department
            at its own table in about 60–90 minutes. Its machinery stands built
            behind its own face; its authored content is in authoring and rides
            Eric&apos;s accuracy pass, so the face stands withheld — it renders
            the training&apos;s true state, present and still completing, and
            opens as the runnable training when the content lands and passes.
            Nothing is priced or sold here, and department access stands under
            its readiness hold, as everywhere in this frame.
          </p>
          <p style={{ marginBottom: 0 }}>
            <Link className="btn alt" href="/bureau/training-officer/ess-table-training">
              See the Table Training&apos;s state →
            </Link>
          </p>
        </article>
      </div>
    </RoomDoor>
  );
}

/** Registry titles for session content refs (Slice 4): a session the
 *  tab planned carries a registry id as its contentRef; the record
 *  names the item by its title where the registry knows it and by
 *  its ref where it does not (a console-planned session's ref stands
 *  as the console recorded it). */
function titleByRef(items: TrainingItemDescriptor[]): Map<string, string> {
  return new Map(items.map((i) => [i.id, i.title]));
}

/**
 * SLICE 4 — RECORDS COMPLETION (Oct 29, 2026; Charter §5.1 Slice 4).
 * The unblocked limb, assembled over Stage 4's landed seam faces —
 * no new read path, no new projection:
 *
 * · THE COHORT READ is officerDashboardReads, the Officer
 *   Dashboard's own face: per org, the seat counts, the tier the
 *   seam grants (threshold gate · consent pause · role projection —
 *   the chief reads counts only, his relation holds no member rows),
 *   the aggregates at their tier, and at the named tier the member
 *   rows rendered by the SAME BureauNamedRowView the dashboard and
 *   the member mirror render — exactly the signed six fields
 *   (fieldlist_v2), mechanically marked data-field="1".."6".
 *   Nothing outside the six renders in this section: no readiness
 *   percentage, no score, no plan, no test date, no per-member
 *   module completion (the charter's STOPs, restated on this face).
 * · SESSION RECORDS are officerSessionsOverview's entries — the
 *   overview Slice 3 already reads: per session, its date, its
 *   content, its status, and its counts for every officer role;
 *   the named record (attendance by seat, completions) only where
 *   the seam hands it over — org-admin roles (training officer /
 *   desk_admin) via readSessionRecord — and only for a CLOSED
 *   session: an open session's marks are a working capture, read
 *   on Plan & Run, and Records prints its counts and status until
 *   the close makes it a record. A chief's entry carries
 *   counts and record: null by the seam's construction, and this
 *   section says so rather than dressing the absence.
 *
 * THE BLOCKED LIMBS ARE NAMED, NOT BUILT: hour ledger · credential
 * tracking · evaluator signoff stand behind C-I-1's records design
 * pass — censused unfiled estate-wide at this slice's hand (no
 * design record exists; every mention of C-I-1 in the record names
 * it unfiled) — and no signoff-shaped field is grown here "to be
 * ready" (Stage 2 audit F-6: readiness for capture is a design
 * record, not a column). Exports and rollups are Stage 5's program;
 * assignment depth and remediation are Stages 2→3→6 limbs; each
 * lands as its own program, named below with its blocker.
 *
 * ACCESS SHAPE (identical to the seam's): Records reads the officer
 * grants, never the membership. A membership-only face holds no
 * department's records and renders the honest state; the
 * instructor's scoped face renders the named state + the blocked
 * limbs + the activation-list paragraph (that role's only read,
 * wiring in its own slice exactly as it has stood).
 */
function RecordsSection({
  membershipOnly,
  instructorScoped = false,
  asDoor = false,
  dashboardEntries,
  sessionEntries,
  titles,
}: {
  membershipOnly: boolean;
  instructorScoped?: boolean;
  /** Doors & Expanders conform (Nov 12, 2026): on the tab's full
   *  face the section stands as a RoomDoor; on the instructor's
   *  scoped face (its only other rendering) it stands open, as
   *  that face's named surface. */
  asDoor?: boolean;
  dashboardEntries: OfficerDashboardEntry[];
  sessionEntries: OfficerSessionsEntry[];
  titles: Map<string, string>;
}) {
  // Union of the two reads' orgs, in dashboard order first (the
  // cohort read's order), then any org the sessions overview carries
  // that the cohort read did not return (a seam read can refuse an
  // org the overview still lists; the session records stand either
  // way, and the absence of the cohort block is itself the state).
  const orgIds: string[] = [];
  for (const e of dashboardEntries) if (!orgIds.includes(e.orgId)) orgIds.push(e.orgId);
  for (const e of sessionEntries) if (!orgIds.includes(e.orgId)) orgIds.push(e.orgId);
  const dashByOrg = new Map(dashboardEntries.map((e) => [e.orgId, e]));
  const sessByOrg = new Map(sessionEntries.map((e) => [e.orgId, e]));
  const inner = (
      <div style={{ display: "grid", gap: 12, maxWidth: 680 }}>
        <p style={{ color: "var(--slate)", margin: 0 }}>
          <strong>The department&apos;s own records</strong> — the sessions it ran, read
          back as their records, and the cohort read under the consent its members
          signed: the six signed fields per consenting member, threshold-gated, nothing
          beyond them. The window is the console&apos;s: the last 30 days against the 30
          before. The same reads stand on the{" "}
          <Link href="/bureau/training-officer/department-layer">Officer Dashboard</Link>; this section gathers them into
          the tab.
        </p>
        {membershipOnly && (
          <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-records-state">
            Records read on a department&apos;s officer grants, not on the individual
            membership — no department&apos;s records stand for a membership account,
            and none render here.
          </p>
        )}
        {instructorScoped && (
          <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-records-state">
            The cohort read and the session records read on the training officer&apos;s
            and chief&apos;s grants. Your role&apos;s read in this section is the
            instructor activation list, named below in its true state.
          </p>
        )}
        {orgIds.map((orgId) => {
          const dash = dashByOrg.get(orgId);
          const sess = sessByOrg.get(orgId);
          const orgName = dash?.orgName ?? sess?.orgName ?? orgId;
          const role = dash?.role ?? sess?.role;
          const read = dash?.read;
          const gates = new Set((read?.gatesFired ?? []).map((g) => g.gate));
          return (
            <article key={orgId} className="card" data-testid="to-records-org">
              <h3 style={{ marginTop: 0 }}>
                {orgName}
                {role ? <small> ({role.replace(/_/g, " ")})</small> : null}
              </h3>
              {read && (
                <div data-testid="to-records-cohort" style={{ display: "grid", gap: 8 }}>
                  <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                    <span>Seats purchased: {read.counts.seatsPurchased}</span>
                    <span>Assigned: {read.counts.seatsAssigned}</span>
                    <span>Activated: {read.counts.seatsActivated}</span>
                  </div>
                  {read.tier === "counts_only" && (
                    <p style={{ margin: 0 }} data-testid="to-records-honest-state">
                      {gates.has("pause_counts_only")
                        ? "Named reporting is paused for this department while a consent incident is reviewed. Counts only until the review closes."
                        : gates.has("threshold_n_lt_5")
                          ? "Cohort too small for a cohort read — fewer than five activated members. Here are the counts the department already holds; run a measured diagnostic round and re-read as the cohort grows."
                          : "Your role reads counts only — named rows sit with the training officer. These are the counts your department already holds from its purchase."}
                    </p>
                  )}
                  {read.aggregates && (
                    <div style={{ display: "grid", gap: 4 }}>
                      <span>Activated members in period: {read.aggregates.members}</span>
                      <span>Measured runs: {read.aggregates.measuredRuns}</span>
                      {Object.entries(read.aggregates.paceDistribution).map(
                        ([verdict, count]) => (
                          <span key={verdict}>
                            Desk Check — {verdict}: {count}
                          </span>
                        ),
                      )}
                      <span>
                        {read.aggregates.deltaMeasuredRuns === null
                          ? "Change since last period: not shown — levels only while the roster is settling."
                          : `Change since last period: ${read.aggregates.deltaMeasuredRuns >= 0 ? "+" : ""}${read.aggregates.deltaMeasuredRuns} measured runs.`}
                      </span>
                      {read.tier === "aggregates" && (
                        <span data-testid="to-records-honest-state">
                          Cohort too small for a domain read — domain reads open at ten
                          measured members.
                        </span>
                      )}
                    </div>
                  )}
                  {read.rows && (
                    <div data-testid="to-records-rows" style={{ display: "grid", gap: 10 }}>
                      {read.rows.map((row, i) => (
                        <BureauNamedRowView key={`${row.memberName}-${i}`} row={row} />
                      ))}
                    </div>
                  )}
                  {read.domainCells && read.domainCells.length > 0 && (
                    <div style={{ display: "grid", gap: 4 }}>
                      <strong>Domains by members measuring in them</strong>
                      {read.domainCells.map((cell) => (
                        <span key={cell.domain}>
                          {cell.domain}: {cell.members} members
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div data-testid="to-records-sessions" style={{ display: "grid", gap: 8, marginTop: 12 }}>
                <strong>Session records</strong>
                {!sess || sess.sessions.length === 0 ? (
                  <p style={{ margin: 0 }}>
                    No sessions recorded yet — a session planned and closed in Plan &amp;
                    Run stands here as its record.
                  </p>
                ) : (
                  sess.sessions.map(({ session, counts, record }) => (
                    <div key={session.id} style={{ display: "grid", gap: 4 }}>
                      <p style={{ margin: 0 }}>
                        {session.scheduledFor} — {session.contentFamily}:{" "}
                        {titles.get(session.contentRef) ?? session.contentRef} (
                        {session.status}) · Roster {counts.roster} · present{" "}
                        {counts.present} · absent {counts.absent} · unmarked{" "}
                        {counts.unmarked} · completions {counts.completions}
                      </p>
                      {record && session.status === "closed" ? (
                        <div data-testid="to-records-attendance" style={{ display: "grid", gap: 2 }}>
                          {record.attendance.map((a) => (
                            <span key={a.seatId}>
                              {a.memberName ?? "Unnamed seat"} —{" "}
                              {a.present === null
                                ? "not marked"
                                : a.present
                                  ? "present"
                                  : "absent"}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))
                )}
                {sess && sess.role === "chief" && sess.sessions.length > 0 && (
                  <p style={{ margin: 0 }}>
                    Counts only at your role&apos;s read — the named session record sits
                    with the training officer.
                  </p>
                )}
              </div>
            </article>
          );
        })}
        <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-records-ci1">
          <strong>Hour ledger · credential tracking · evaluator signoff:</strong> in build
          — gated on the <strong>C-I-1</strong> records design pass, which is not yet
          filed. Named here with its blocker; nothing of it renders as if present.
        </p>
        <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-records-neris">
          <strong>NERIS Records:</strong> the Records family&apos;s NERIS line —
          briefed for this section, its design input on file, and its build
          behind the same C-I-1 records design pass. Named here with its
          blocker; nothing of it renders as if present.
        </p>
        <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-records-later-limbs">
          <strong>Exports and rollups</strong> are the Stage 5 program&apos;s build, and{" "}
          <strong>assignment depth and remediation</strong> ride the Stages 2→3→6 limbs —
          each lands as its own program and is named here with its blocker until it does.
        </p>
        <p style={{ color: "var(--slate)", margin: 0 }} data-testid="to-activation-list">
          <strong>Instructor activation list:</strong> this surface retires inside this tab
          (ruled Oct 28, 2026) — the class pass instructor&apos;s scoped read lives here.
          Its structure stands in this section; the read itself wires in its own slice,
          and today it stands behind the admin route, as it has since Stage 2.
        </p>
      </div>
  );
  return asDoor ? (
    <RoomDoor id="records" label="Records" topics="The cohort read">
      {inner}
    </RoomDoor>
  ) : (
    <section id="records">
      <h2>Records</h2>
      {inner}
    </section>
  );
}

function NamedItem({ item }: { item: TrainingItemDescriptor }) {
  return (
    <article className="card" data-testid="to-named-item" style={{ maxWidth: 680 }}>
      <h3 style={{ marginTop: 0 }}>{item.title}</h3>
      {item.point && <p>{item.point}</p>}
      <p style={{ color: "var(--slate)", marginBottom: 6 }}>{item.stateLine}</p>
      <p style={{ color: "var(--slate)", margin: 0, fontSize: "0.9em" }}>{item.source}</p>
    </article>
  );
}
