/**
 * DELIVERY GUARD — Website Construction Increment 09 (Eric's
 * Authoritative Website Integration directive, Dec 20, 2026, plus
 * the Delivery Guard & Ingestion corrective spec, graded against
 * assurance findings DG-01..DG-12; the assurance report itself was
 * searched for in Gemini custody, the Increment 02 hold folder, and
 * this tree and was NOT FOUND — this module implements Eric's own
 * enumeration in that directive, and the DG mapping is recorded in
 * scripts/delivery-guard-harness.mjs).
 *
 * The guard is the content-layer delivery policy for the canonical
 * curriculum in this tree. It answers one question — may this
 * requester, in this mode, receive this lesson's content? — from
 * records of record only (the candidate registry
 * correction-2026-12-19.4, the website lane's supplemental bindings,
 * and the quarantine overlay), and it FAILS CLOSED: unknown roles,
 * unknown operations, unknown lesson identities, unknown approval
 * states, and unknown hold flags all deny.
 *
 * Posture constants, with their provenance:
 *  - CLOSURE_ACTIVE = true — Eric's temporary public closure
 *    (Dec 15, 2026): the website and app are out of public
 *    availability until finalized. Public learner delivery is
 *    therefore denied at this layer too; the proxy gate
 *    (proxy.ts, GATE_ENABLED default on, fail-closed) enforces the
 *    same closure at the edge.
 *  - TALK_TO_DISPATCH_ENABLED = false — the member tutor stands
 *    DISABLED / dark by standing ruling; any dispatch request
 *    denies, for every role, in every mode.
 *  - Clinical hold — EMT-M1-L02 stands under Eric's standing
 *    clinical SME hold (crosswalk row 24; the hold text rides on
 *    the lesson's supplemental binding record). DEV_ONLY only.
 *  - HazMat Technician (hm_technician) is a development-only track:
 *    outside the ruled sequence, NOT SETTLED, bound bodies carry
 *    DEV ONLY / NOT SETTLED labels. Learner delivery denies.
 *  - SME approval is 0/152: every lesson's registry smeStatus is
 *    "PENDING SME — NOT GRANTED". A scored request
 *    (scoredSimulationEligible) denies everywhere.
 *
 * Roles are resolved from trusted server-side records by
 * resolveRoleFromRecords — never from client-supplied input. The
 * request fields themselves (role string, mode string, lesson id,
 * scored / dispatch flags) are treated as untrusted runtime input
 * and validated against the enumerated sets before any rule runs.
 *
 * This module is imported by the lesson page (its verdicts render
 * on the page as the delivery posture) and exercised exhaustively
 * by scripts/delivery-guard-harness.mjs. It is compiled standalone
 * by that harness, so its data imports use relative paths (the
 * repo's bundle-refunds-unit pattern).
 */
import registryJson from "../data/canonical/canonical-registry.json";
import supplementalJson from "../data/canonical/supplemental-bodies.json";
import quarantineJson from "../data/canonical/quarantine.json";

/* ------------------------------------------------------------------ */
/* Trusted vocabularies — anything outside these sets fails closed.   */
/* ------------------------------------------------------------------ */

export const TRUSTED_ROLES = ["development", "learner", "instructor"] as const;
export type RequesterRole = (typeof TRUSTED_ROLES)[number];

export const DELIVERY_MODES = ["READ", "PRACTICE", "INSPECT"] as const;
export type DeliveryMode = (typeof DELIVERY_MODES)[number];

/** Approval states this guard recognizes. Anything else denies. */
const KNOWN_APPROVAL_STATES = new Set(["PENDING SME — NOT GRANTED", "SME APPROVED"]);
const APPROVED = "SME APPROVED";

/* ------------------------------------------------------------------ */
/* Standing posture (see header for provenance).                       */
/* ------------------------------------------------------------------ */

export const CLOSURE_ACTIVE = true;
export const TALK_TO_DISPATCH_ENABLED = false;

/** Lessons under a clinical hold: development inspection only. */
export const CLINICAL_HOLDS: ReadonlyMap<string, string> = new Map([
  ["EMT-M1-L02", "standing clinical SME hold (crosswalk row 24) — DEV_ONLY integration only; the hold is not lifted"],
]);

/** Tracks restricted to authorized development access. */
export const DEVELOPMENT_ONLY_TRACKS: ReadonlySet<string> = new Set(["hm_technician"]);

/* ------------------------------------------------------------------ */
/* Records of record.                                                  */
/* ------------------------------------------------------------------ */

interface LessonRow {
  lessonId: string;
  trackId: string;
  smeStatus: string;
  access: string;
}
const REGISTRY = registryJson as unknown as {
  lessons: LessonRow[];
  bodies: Record<string, unknown>;
  aliases: { alias: string; canonical: string }[];
};
const SUPPLEMENTAL = supplementalJson as unknown as {
  bodies: Record<string, unknown>;
};
const QUARANTINE = quarantineJson as unknown as {
  lessonBodies: { lessonId: string }[];
};

const LESSON_BY_ID = new Map(REGISTRY.lessons.map((l) => [l.lessonId, l]));
const ALIAS_TO_CANONICAL = new Map(REGISTRY.aliases.map((a) => [a.alias, a.canonical]));
const QUARANTINED_LESSONS = new Set(QUARANTINE.lessonBodies.map((q) => q.lessonId));

function isBound(lessonId: string): boolean {
  return !!REGISTRY.bodies[lessonId] || !!SUPPLEMENTAL.bodies[lessonId];
}

/* ------------------------------------------------------------------ */
/* Role resolution from trusted server-side records.                   */
/*                                                                     */
/* The caller passes the tree's auth posture and the server-side     */
/* session record (never a client claim). In this isolated tree the  */
/* auth posture is the built-in dev backend (lib/auth.tsx AuthMode   */
/* "dev"; no Supabase keys are configured here): a request with no    */
/* member session is the development-inspection context this tree    */
/* exists for; a member session is a learner. Under a configured     */
/* Supabase posture, a session carrying a trusted role resolves to   */
/* it, a session without one is a learner, and no session is NO      */
/* role at all (null -> the guard denies). Any other posture value   */
/* resolves to null: fail closed.                                    */
/* ------------------------------------------------------------------ */

export interface SessionRecord {
  userId: string;
  role?: string;
}

export function resolveRoleFromRecords(
  authMode: string,
  session: SessionRecord | null,
): RequesterRole | null {
  if (authMode === "dev") {
    if (session?.userId) return "learner";
    return "development";
  }
  if (authMode === "supabase") {
    if (!session?.userId) return null;
    if (session.role && (TRUSTED_ROLES as readonly string[]).includes(session.role)) {
      return session.role as RequesterRole;
    }
    return "learner";
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The delivery decision.                                              */
/* ------------------------------------------------------------------ */

export interface DeliveryRequest {
  /** Resolved role — validated again here; never trusted blindly. */
  role: string | null;
  /** READ (learner-facing content) · PRACTICE · INSPECT (development). */
  mode: string;
  lessonId: string;
  /** Runtime input: a request to treat the delivery as scored. */
  scored?: boolean;
  /** Runtime input: a request for the Talk to Dispatch tutor. */
  dispatch?: boolean;
}

export interface DeliveryDecision {
  allow: boolean;
  /** Every deny reason that fired (empty when allowed). */
  reasons: string[];
  /** Conditions riding on an allow (labels, unscored, metadata-only). */
  constraints: string[];
  resolvedLessonId: string | null;
}

export function evaluateDelivery(req: DeliveryRequest): DeliveryDecision {
  const reasons: string[] = [];
  const constraints: string[] = [];

  /* Talk to Dispatch is DISABLED — for every role, in every mode,
   * before any other rule runs. */
  if (req.dispatch) {
    reasons.push("Talk to Dispatch is DISABLED (standing ruling) — dispatch requests are never served");
  }

  /* Runtime input validation: role + mode against the trusted sets. */
  const role = (TRUSTED_ROLES as readonly string[]).includes(req.role ?? "")
    ? (req.role as RequesterRole)
    : null;
  if (role === null) reasons.push(`unknown requester role '${req.role ?? "(none)"}' — fail closed`);
  const mode = (DELIVERY_MODES as readonly string[]).includes(req.mode)
    ? (req.mode as DeliveryMode)
    : null;
  if (mode === null) reasons.push(`unknown delivery operation '${req.mode}' — fail closed`);

  /* Lesson identity: exact canonical ID, or the registry's own
   * recorded alias. Anything else is an unknown identity. */
  let lessonId: string | null = null;
  if (LESSON_BY_ID.has(req.lessonId)) lessonId = req.lessonId;
  else if (ALIAS_TO_CANONICAL.has(req.lessonId)) lessonId = ALIAS_TO_CANONICAL.get(req.lessonId) ?? null;
  if (lessonId === null) {
    reasons.push(`unknown lesson identity '${req.lessonId}' — fail closed`);
    return { allow: false, reasons, constraints, resolvedLessonId: null };
  }
  const lesson = LESSON_BY_ID.get(lessonId) as LessonRow;

  /* Approval state must be a state this guard recognizes. */
  if (!KNOWN_APPROVAL_STATES.has(lesson.smeStatus)) {
    reasons.push(`unknown approval state '${lesson.smeStatus}' for ${lessonId} — fail closed`);
  }
  const smeApproved = lesson.smeStatus === APPROVED;

  /* Scored delivery is forbidden everywhere (SME 0/152). */
  if (req.scored) {
    reasons.push(`scored delivery requested — scoredSimulationEligible is false everywhere in this estate (SME approval ${registryJson.smeVerifiedCount}/${registryJson.lessonCount})`);
  }

  if (role !== null && mode !== null) {
    /* INSPECT is a development operation, full stop. */
    if (mode === "INSPECT" && role !== "development") {
      reasons.push("INSPECT is authorized development inspection only — learner/instructor inspection denies");
    }

    /* Quarantine: the body is delivered to NO ONE as instruction.
     * Development INSPECT reaches the record (metadata), never the
     * body bytes rendered as teaching content. */
    if (QUARANTINED_LESSONS.has(lessonId)) {
      if (mode === "INSPECT" && role === "development") {
        constraints.push("quarantine record inspection only — the bound body is NOT delivered, rendered, or sampled");
      } else {
        reasons.push(`${lessonId} is under a content quarantine (ERG routing defect) — its body is not delivered in any mode`);
      }
    }

    /* CLOSURE_ACTIVE: no public learner delivery, READ or PRACTICE. */
    if (CLOSURE_ACTIVE && role === "learner" && (mode === "READ" || mode === "PRACTICE")) {
      reasons.push("CLOSURE_ACTIVE — public learner delivery is closed (temporary closure, Dec 15, 2026) until the relaunch bar is met and the owner accepts");
    }

    /* Development-only tracks (HazMat Technician). */
    if (DEVELOPMENT_ONLY_TRACKS.has(lesson.trackId) && role !== "development") {
      reasons.push(`${lessonId}'s track (HazMat Technician) is development-only — not settled, outside the ruled sequence`);
    }

    /* Clinical holds: no learner delivery of held content, and
     * development sees the hold on the face of the decision. */
    const clinicalHold = CLINICAL_HOLDS.get(lessonId);
    if (clinicalHold) {
      if (role === "learner") {
        reasons.push(`${lessonId} is under a ${clinicalHold}`);
      } else if (role === "development" && mode === "INSPECT") {
        constraints.push(`clinical hold stands: ${clinicalHold}`);
      } else if (role !== "development") {
        reasons.push(`${lessonId} is under a ${clinicalHold}`);
      }
    }

    /* Nothing bound -> nothing to READ or PRACTICE, for any role.
     * (Development INSPECT of the slot record itself is allowed.) */
    if (!isBound(lessonId) && mode !== "INSPECT") {
      reasons.push(`${lessonId} has no bound body in this build — there is nothing to deliver (explicit not-integrated state)`);
    }

    /* SME not granted: practice is unscored practice only. */
    if (!smeApproved && mode === "PRACTICE" && reasons.length === 0) {
      constraints.push("unscored practice only — DEV_ONLY_UNVERIFIED, SME NOT GRANTED, serverVerified: false, credentialAward: false");
    }
    if (!smeApproved && mode === "READ" && role === "development") {
      constraints.push("development inspection of DEV_ONLY_UNVERIFIED content — not learner delivery, not SME approval");
    }
  }

  return { allow: reasons.length === 0, reasons, constraints, resolvedLessonId: lessonId };
}
