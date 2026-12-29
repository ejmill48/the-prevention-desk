import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  acceptInvite,
  adminAssignGroup,
  adminAssignSeat,
  adminChangeOfficerRole,
  adminCloseClassCohort,
  adminCloseSession,
  adminCommitImport,
  adminCommitIngest,
  adminCreateCrew,
  adminCreateStation,
  adminImportClassList,
  adminMoveSeat,
  adminOpenSession,
  adminPlaceSeat,
  adminProvisionOfficer,
  adminPutAmendment,
  adminRecordAttendance,
  adminRecordCompletions,
  adminRecordPaymentCleared,
  adminResendInvite,
  adminSendInvite,
  adminRetireAmendment,
  adminRevokeOfficer,
  adminRevokeSeat,
  adminRunReconciliation,
  adminUpsertOrgProfile,
  adminValidateClassList,
  adminValidateImport,
  adminValidateIngest,
  listAmendments,
  memberLeaveSeat,
  readClassActivationList,
  readContentProjection,
  readFormation,
  readOrgProfile,
  readSessionCounts,
  readSessionRecord,
  redeemClassPass,
  requestInviteRenewal,
  sendInviteReminderIfDue,
  type AdminResult,
} from "@/lib/bureau.server";
import type {
  BureauContentItem,
  BureauGroupSpec,
  ClassListRow,
  DocumentIngestRow,
  OfficerRole,
  RosterImportRow,
} from "@/lib/bureau";

/**
 * Bureau Console — Stage 2 ADMIN route (Oct 27, 2026).
 *
 * The one WRITE route over lib/bureau.server's Stage 2 family.
 * This route only authenticates the session and shapes the wire:
 * authority is verified per request INSIDE the server functions
 * against the officer-grant objects (IBS-1), and the acceptance
 * act binds the session's account to the invited email there.
 *
 * A-N9 (Stage 1 panel condition): NO response from this route
 * serializes the bureau snapshot or any slice of it — each action
 * returns its own act result (ids, counts, the §F proof, the
 * import report) and nothing else. There is no GET here and no
 * rendered surface: Stage 2 renders nothing (Stage 4 is the
 * console's first rendered surface).
 *
 * Stage 3 (Oct 27, 2026) adds the cohort-assignment actions below:
 * formation · group assignment · the Class Pass variant (intake ·
 * the instructor's activation-list read · the member's redemption
 * act · cohort close) · document ingestion · the seam-level
 * content-projection read (F-D: machinery, rendered nowhere) ·
 * drill-session machinery. Same discipline: act results only.
 */

const str = (v: unknown): string | null =>
  typeof v === "string" && v.length > 0 ? v : null;

function respond<T extends object>(result: AdminResult<T>) {
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  const { ok: _ok, ...rest } = result as unknown as Record<string, unknown> & { ok: boolean };
  void _ok; // omitted from the response by the rest pattern above
  return NextResponse.json(rest);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const f = (body ?? {}) as Record<string, unknown>;

  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const user = access.user;
  const action = str(f.action);
  const orgId = str(f.orgId);

  // Member acts first (no orgId on the wire for these).
  if (action === "accept_invite") {
    const token = str(f.token);
    if (!token) return NextResponse.json({ error: "token is required." }, { status: 400 });
    return respond(await acceptInvite(user, token));
  }
  if (action === "rerequest_invite") {
    const token = str(f.token);
    if (!token) return NextResponse.json({ error: "token is required." }, { status: 400 });
    return respond(await requestInviteRenewal(user, token));
  }
  if (action === "leave_seat") {
    const seatId = str(f.seatId);
    if (!seatId) return NextResponse.json({ error: "seatId is required." }, { status: 400 });
    return respond(await memberLeaveSeat(user, seatId));
  }
  if (action === "redeem_class_pass") {
    const orderRef = str(f.orderRef);
    if (!orderRef) return NextResponse.json({ error: "orderRef is required." }, { status: 400 });
    return respond(await redeemClassPass(user, orderRef));
  }

  if (!orgId) return NextResponse.json({ error: "orgId is required." }, { status: 400 });

  switch (action) {
    case "validate_import":
    case "commit_import": {
      const orderRef = str(f.orderRef);
      const fileHash = str(f.fileHash);
      if (!orderRef || !fileHash || !Array.isArray(f.rows)) {
        return NextResponse.json({ error: "orderRef, fileHash and rows are required." }, { status: 400 });
      }
      const rows = f.rows as RosterImportRow[];
      if (action === "validate_import") {
        return respond(await adminValidateImport(user, orgId, orderRef, rows, fileHash));
      }
      const excluded = Array.isArray(f.excludedLines)
        ? f.excludedLines.filter((x): x is number => typeof x === "number")
        : [];
      return respond(await adminCommitImport(user, orgId, orderRef, rows, fileHash, excluded));
    }
    case "assign_seat":
    case "move_seat": {
      const seatId = str(f.seatId);
      const memberName = str(f.memberName);
      const memberEmail = str(f.memberEmail);
      const title = str(f.title);
      if (!seatId || !memberName || !memberEmail || !title) {
        return NextResponse.json({ error: "seatId, memberName, memberEmail and title are required." }, { status: 400 });
      }
      const person = {
        memberName, memberEmail, title,
        rank: typeof f.rank === "string" ? f.rank : null,
        shift: typeof f.shift === "string" ? f.shift : null,
      };
      return respond(
        action === "assign_seat"
          ? await adminAssignSeat(user, orgId, seatId, person)
          : await adminMoveSeat(user, orgId, seatId, person),
      );
    }
    case "revoke_seat": {
      const seatId = str(f.seatId);
      const requestedBy = str(f.requestedBy);
      const channel = str(f.channel);
      if (!seatId || !requestedBy || !channel) {
        return NextResponse.json({ error: "seatId, requestedBy and channel are required." }, { status: 400 });
      }
      return respond(
        await adminRevokeSeat(user, orgId, seatId, {
          requestedBy, channel,
          reason: typeof f.reason === "string" ? f.reason : null,
        }),
      );
    }
    case "record_payment_cleared": {
      const orderRef = str(f.orderRef);
      const clearedDate = str(f.clearedDate);
      if (!orderRef || !clearedDate) {
        return NextResponse.json({ error: "orderRef and clearedDate are required." }, { status: 400 });
      }
      return respond(await adminRecordPaymentCleared(user, orgId, orderRef, clearedDate));
    }
    case "send_invite":
    case "resend_invite": {
      const seatId = str(f.seatId);
      if (!seatId) return NextResponse.json({ error: "seatId is required." }, { status: 400 });
      return respond(
        action === "send_invite"
          ? await adminSendInvite(user, orgId, seatId)
          : await adminResendInvite(user, orgId, seatId),
      );
    }
    case "remind_invite": {
      const inviteId = str(f.inviteId);
      if (!inviteId) return NextResponse.json({ error: "inviteId is required." }, { status: 400 });
      return respond(await sendInviteReminderIfDue(user, orgId, inviteId));
    }
    case "reconcile": {
      const orderRef = str(f.orderRef);
      if (!orderRef) return NextResponse.json({ error: "orderRef is required." }, { status: 400 });
      return respond(await adminRunReconciliation(user, orgId, orderRef));
    }
    case "provision_officer": {
      const officerUserId = str(f.officerUserId);
      const role = str(f.role) as OfficerRole | null;
      if (!officerUserId || !role) {
        return NextResponse.json({ error: "officerUserId and role are required." }, { status: 400 });
      }
      return respond(
        await adminProvisionOfficer(user, orgId, {
          officerUserId, role,
          expiresAt: typeof f.expiresAt === "string" ? f.expiresAt : null,
        }),
      );
    }
    case "change_officer_role": {
      const officerUserId = str(f.officerUserId);
      const role = str(f.role) as OfficerRole | null;
      if (!officerUserId || !role) {
        return NextResponse.json({ error: "officerUserId and role are required." }, { status: 400 });
      }
      return respond(await adminChangeOfficerRole(user, orgId, officerUserId, role));
    }
    case "revoke_officer": {
      const officerUserId = str(f.officerUserId);
      if (!officerUserId) {
        return NextResponse.json({ error: "officerUserId is required." }, { status: 400 });
      }
      return respond(
        await adminRevokeOfficer(user, orgId, officerUserId, {
          successorUserId: typeof f.successorUserId === "string" ? f.successorUserId : null,
          deskHandoff: f.deskHandoff === true,
        }),
      );
    }
    case "upsert_profile": {
      const profile = (f.profile ?? {}) as Record<string, unknown>;
      return respond(
        await adminUpsertOrgProfile(user, orgId, {
          jurisdictionName: typeof profile.jurisdictionName === "string" ? profile.jurisdictionName : null,
          jurisdictionLevel:
            typeof profile.jurisdictionLevel === "string"
              ? (profile.jurisdictionLevel as "municipal" | "county" | "district" | "state" | "federal" | "other")
              : null,
          adoptedCodes: Array.isArray(profile.adoptedCodes)
            ? (profile.adoptedCodes as { family: string; edition: string; note: string | null }[])
            : [],
          trainingMatrix:
            profile.trainingMatrix && typeof profile.trainingMatrix === "object"
              ? (profile.trainingMatrix as Record<string, unknown>)
              : null,
        }),
      );
    }
    case "read_profile":
      return respond(await readOrgProfile(user, orgId));
    case "put_amendment": {
      const kind = str(f.kind);
      const title = str(f.title);
      const bodyText = str(f.body);
      if ((kind !== "sop_sog_reference" && kind !== "local_amendment") || !title || !bodyText) {
        return NextResponse.json({ error: "kind, title and body are required." }, { status: 400 });
      }
      return respond(
        await adminPutAmendment(user, orgId, {
          kind, title, body: bodyText,
          appliesTo: typeof f.appliesTo === "string" ? f.appliesTo : null,
        }),
      );
    }
    case "retire_amendment": {
      const amendmentId = str(f.amendmentId);
      if (!amendmentId) return NextResponse.json({ error: "amendmentId is required." }, { status: 400 });
      return respond(await adminRetireAmendment(user, orgId, amendmentId));
    }
    case "list_amendments":
      return respond(await listAmendments(user, orgId));
    /* ── Stage 3: formation + group assignment ── */
    case "create_station": {
      const name = str(f.name);
      if (!name) return NextResponse.json({ error: "name is required." }, { status: 400 });
      return respond(await adminCreateStation(user, orgId, name));
    }
    case "create_crew": {
      const stationId = str(f.stationId);
      const name = str(f.name);
      if (!stationId || !name) {
        return NextResponse.json({ error: "stationId and name are required." }, { status: 400 });
      }
      return respond(await adminCreateCrew(user, orgId, stationId, name));
    }
    case "place_seat": {
      const seatId = str(f.seatId);
      if (!seatId) return NextResponse.json({ error: "seatId is required." }, { status: 400 });
      return respond(
        await adminPlaceSeat(user, orgId, seatId, {
          stationId: typeof f.stationId === "string" ? f.stationId : null,
          crewId: typeof f.crewId === "string" ? f.crewId : null,
        }),
      );
    }
    case "assign_group": {
      const spec = (f.spec ?? {}) as BureauGroupSpec;
      const placement = (f.placement ?? {}) as { stationId?: string | null; crewId?: string | null };
      return respond(await adminAssignGroup(user, orgId, spec, placement));
    }
    case "read_formation": {
      const orderRef = str(f.orderRef);
      if (!orderRef) return NextResponse.json({ error: "orderRef is required." }, { status: 400 });
      return respond(await readFormation(user, orgId, orderRef));
    }
    /* ── Stage 3: Class Pass cohort variant ── */
    case "validate_class_list":
    case "import_class_list": {
      const orderRef = str(f.orderRef);
      if (!orderRef || !Array.isArray(f.rows)) {
        return NextResponse.json({ error: "orderRef and rows are required." }, { status: 400 });
      }
      const rows = f.rows as ClassListRow[];
      if (action === "validate_class_list") {
        return respond(await adminValidateClassList(user, orgId, orderRef, rows));
      }
      const fileHash = str(f.fileHash);
      const instructor = (f.instructor ?? {}) as { name?: string; email?: string };
      if (!fileHash || !instructor.name || !instructor.email) {
        return NextResponse.json(
          { error: "fileHash and the instructor of record (name + email) are required." },
          { status: 400 },
        );
      }
      const excluded = Array.isArray(f.excludedLines)
        ? f.excludedLines.filter((x): x is number => typeof x === "number")
        : [];
      return respond(
        await adminImportClassList(user, orgId, orderRef, rows, fileHash, excluded, {
          name: instructor.name,
          email: instructor.email,
        }),
      );
    }
    case "class_activation_list": {
      const orderRef = str(f.orderRef);
      if (!orderRef) return NextResponse.json({ error: "orderRef is required." }, { status: 400 });
      return respond(await readClassActivationList(user, orgId, orderRef));
    }
    case "close_class_cohort": {
      const orderRef = str(f.orderRef);
      const instructorUserId = str(f.instructorUserId);
      if (!orderRef || !instructorUserId) {
        return NextResponse.json({ error: "orderRef and instructorUserId are required." }, { status: 400 });
      }
      return respond(await adminCloseClassCohort(user, orgId, orderRef, instructorUserId));
    }
    /* ── Stage 3: C-II-2 ingestion + the F-D projection read ── */
    case "validate_ingest":
    case "commit_ingest": {
      if (!Array.isArray(f.rows)) {
        return NextResponse.json({ error: "rows are required." }, { status: 400 });
      }
      const rows = f.rows as DocumentIngestRow[];
      if (action === "validate_ingest") {
        return respond(await adminValidateIngest(user, orgId, rows));
      }
      const fileHash = str(f.fileHash);
      if (!fileHash) return NextResponse.json({ error: "fileHash is required." }, { status: 400 });
      const excluded = Array.isArray(f.excludedLines)
        ? f.excludedLines.filter((x): x is number => typeof x === "number")
        : [];
      return respond(await adminCommitIngest(user, orgId, rows, fileHash, excluded));
    }
    case "content_projection": {
      if (!Array.isArray(f.items)) {
        return NextResponse.json({ error: "items are required." }, { status: 400 });
      }
      return respond(await readContentProjection(user, orgId, f.items as BureauContentItem[]));
    }
    /* ── Stage 3: C-III-3 session machinery ── */
    case "open_session": {
      const scheduledFor = str(f.scheduledFor);
      const contentFamily = str(f.contentFamily);
      const contentRef = str(f.contentRef);
      if (!scheduledFor || !contentFamily || !contentRef) {
        return NextResponse.json(
          { error: "scheduledFor, contentFamily and contentRef are required." },
          { status: 400 },
        );
      }
      return respond(
        await adminOpenSession(user, orgId, {
          orderRef: typeof f.orderRef === "string" ? f.orderRef : null,
          scheduledFor,
          contentFamily,
          contentRef,
          groupSpec: (f.groupSpec ?? {}) as BureauGroupSpec,
          stationId: typeof f.stationId === "string" ? f.stationId : null,
          crewId: typeof f.crewId === "string" ? f.crewId : null,
        }),
      );
    }
    case "record_attendance": {
      const sessionId = str(f.sessionId);
      if (!sessionId || !Array.isArray(f.marks)) {
        return NextResponse.json({ error: "sessionId and marks are required." }, { status: 400 });
      }
      return respond(
        await adminRecordAttendance(
          user, orgId, sessionId,
          f.marks as { seatId: string; present: boolean }[],
        ),
      );
    }
    case "record_completions": {
      const sessionId = str(f.sessionId);
      if (!sessionId || !Array.isArray(f.items)) {
        return NextResponse.json({ error: "sessionId and items are required." }, { status: 400 });
      }
      return respond(
        await adminRecordCompletions(
          user, orgId, sessionId,
          f.items as { seatId: string; contentRef?: string | null }[],
        ),
      );
    }
    case "close_session": {
      const sessionId = str(f.sessionId);
      if (!sessionId) return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
      return respond(await adminCloseSession(user, orgId, sessionId));
    }
    case "session_record": {
      const sessionId = str(f.sessionId);
      if (!sessionId) return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
      return respond(await readSessionRecord(user, orgId, sessionId));
    }
    case "session_counts": {
      const sessionId = str(f.sessionId);
      if (!sessionId) return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
      return respond(await readSessionCounts(user, orgId, sessionId));
    }
    default:
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }
}
