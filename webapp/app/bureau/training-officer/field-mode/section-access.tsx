import Link from "next/link";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  trainingOfficerAccess,
  type TrainingOfficerAccess,
  type TrainingOfficerGrantEntry,
} from "@/lib/bureau.server";

/**
 * Field Mode section access (Placement Batch FM, Oct 28, 2026 —
 * seat ruling Q-A2). Field Mode is its own section inside the
 * Training Division tab, and this helper is the section's one gate
 * for both of its faces (the section hub and the jurisdiction
 * faces below it). The section opens on the UNION of:
 *   (1) the tab's own law for a content role — an active officer
 *       grant as training_officer, chief, or desk_admin, read
 *       through trainingOfficerAccess. A class_pass_instructor-only
 *       holder does NOT open it: that role's read in this tab is
 *       the instructor activation list in Records (Charter §2.1),
 *       and Field Mode is a content section outside it;
 *   (2) the individual Training Division membership (toa.membership
 *       — the priced SKU wired by the Commerce Wiring Batch, Oct 28,
 *       2026, successor to the retired PLUS add-on seam); or
 *   (3) the Q-A2 carry (toa.fieldModeCarry — an ACTIVE entitlement
 *       row on the field-mode slug, and nothing else; the positive
 *       enumeration lives at hasFieldModeSectionCarry in
 *       lib/entitlements.ts).
 * The carry opens this section only: it does not open the tab
 * face, any other section of the tab, or any Bureau surface.
 * Opening the section on the tab's law does NOT open a built
 * overlay or a drill: those still require the account's own active
 * Field Mode grant (access.canFieldMode), exactly as they did in
 * Field Mode's old home.
 */

export interface FieldModeSectionLoad {
  access: Awaited<ReturnType<typeof getServerAccess>>;
  toa: TrainingOfficerAccess | null;
  contentGrants: TrainingOfficerGrantEntry[];
  sectionOpen: boolean;
}

export async function loadFieldModeSection(): Promise<FieldModeSectionLoad> {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return { access, toa: null, contentGrants: [], sectionOpen: false };
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  const contentGrants = toa.grants.filter((g) => g.role !== "class_pass_instructor");
  return {
    access,
    toa,
    contentGrants,
    sectionOpen: contentGrants.length > 0 || toa.membership || toa.fieldModeCarry,
  };
}

export function FieldModeSectionClosed({ load }: { load: FieldModeSectionLoad }) {
  if (!load.access.user) {
    return (
      <div className="locknote">
        🔒 Field Mode lives in the Training Division tab — it is a granted section, and
        it reads an officer grant, your Training Division membership, or a carried Field Mode grant
        under your account, not just your account.{" "}
        <Link className="btn" href="/login">
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/bureau/training-officer">
          Training Division
        </Link>
      </div>
    );
  }
  const instructorOnly =
    !!load.toa &&
    load.toa.grants.length > 0 &&
    load.toa.grants.every((g) => g.role === "class_pass_instructor");
  return (
    <div className="locknote" data-testid="to-field-mode-named-state">
      <strong>Field Mode.</strong> Field Mode is a distinct section of the Training
      Division tab — the on-site lookup trainer, organised as model code plus a
      jurisdiction&apos;s own amendment overlay. It opens three ways, and none stands
      for your account today: a department&apos;s training officer, chief, or desk admin
      reaches it on their officer grant — granted by the Desk when a department&apos;s
      seats are provisioned, and department access opens when the department release
      test reads complete — an individual firefighter reaches the tab through the{" "}
      <strong>Training Division membership</strong>, the individual path, standing in
      build: the membership contains PLUS itself, and it is not yet open (there is
      nothing to buy yet, and PLUS alone does not include it) — and an existing Field
      Mode holder reaches this section on an <strong>active issued Field Mode
      grant</strong>, carried into the section under the seat&apos;s ruling.
      {instructorOnly ? (
        <>
          {" "}
          Your own grant is the class pass instructor role: its read in this tab is the
          instructor activation list in Records, and Field Mode sits outside that read.
        </>
      ) : null}{" "}
      In production, the Field Mode product seed and the first production grant remain
      sitting-gated behind migration 0051, which is staged, not applied.{" "}
      <Link className="btn alt" href="/bureau/training-officer">
        Training Division
      </Link>
    </div>
  );
}

export function FieldModeAccessLine({ load }: { load: FieldModeSectionLoad }) {
  if (!load.toa) return null;
  const holding: string[] = [];
  if (load.contentGrants.length > 0) {
    holding.push(
      `your officer grant (${load.contentGrants
        .map((g) => `${g.orgName} — ${g.role.replace(/_/g, " ")}`)
        .join(" · ")})`,
    );
  }
  if (load.toa.membership) {
    holding.push("the Training Division membership — the individual path into this tab");
  }
  if (load.toa.fieldModeCarry) {
    holding.push(
      "an active issued Field Mode grant, carried into this section — the carry opens this section only",
    );
  }
  if (holding.length === 0) return null;
  return (
    <p style={{ color: "var(--slate)", maxWidth: 680 }} data-testid="to-field-mode-access-line">
      You hold this section on {holding.join(" · ")}.
    </p>
  );
}

export function FieldModeBreadcrumb({ current }: { current?: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        <Link href="/bureau/training-officer">Training Division</Link> ›{" "}
        {current ? (
          <>
            <Link href="/bureau/training-officer/field-mode">Field Mode</Link> ›{" "}
            <span aria-current="page">{current}</span>
          </>
        ) : (
          <span aria-current="page">Field Mode</span>
        )}
      </p>
    </nav>
  );
}
