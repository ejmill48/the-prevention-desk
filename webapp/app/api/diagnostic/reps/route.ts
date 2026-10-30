import { NextResponse } from "next/server";
import { entitlementsDegradedResponse, getServerAccess } from "@/lib/entitlements.server";
import { listDiagnosticSessions } from "@/lib/diagnostic.server";
import {
  buildRepSet,
  diagnosticPoolForRoute,
  matchTip,
  repSetSignals,
  type RouteKind,
} from "@/lib/diagnostic";
import { toPublicSet } from "@/lib/questions";
import type { SessionUser } from "@/lib/types";

/**
 * The Rep Loop's server face (Stage 1, Build 5). Sets are rebuilt
 * deterministically from (candidate seed, set number, domain) on
 * every call — the wire can never invent an item, and grading happens
 * here against the bank. A set never draws from the candidate's
 * Form B: the Day 14 retest stays unseen.
 */

async function activeSession(user: SessionUser) {
  const sessions = await listDiagnosticSessions(user);
  // The Day 0 → reps sequence is the design (audit F-06's sequence
  // point): reps stack against a submitted Form A. No Form A, no
  // reps — the GET/POST answer is the diagnostic-first 409 below.
  return sessions.find((s) => s.submissions.A) ?? null;
}

export async function GET(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to run reps." }, { status: 401 });
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): reps
  // are product surface — a non-holder is refused before the
  // diagnostic-first sequence answer below, and a session's reps
  // require that session's own route grant.
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic()) {
    return NextResponse.json(
      { error: "The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment." },
      { status: 403 },
    );
  }
  const url = new URL(request.url);
  const setNumber = Math.max(1, Math.min(40, Number(url.searchParams.get("set") ?? "1") || 1));
  const session = await activeSession(access.user);
  if (!session) {
    return NextResponse.json(
      { error: "Run the diagnostic first — reps stack against its weakest domain." },
      { status: 409 },
    );
  }
  if (!access.canDiagnostic(session.routeEdition ?? 2021)) {
    return NextResponse.json(
      {
        error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${session.routeEdition ?? 2021} route.`,
      },
      { status: 403 },
    );
  }
  const weakDomain =
    url.searchParams.get("domain") ??
    (session.submissions.A
      ? Object.entries(session.submissions.A.profile.byDomain).sort(
          (a, b) => a[1].correct / Math.max(1, a[1].n) - b[1].correct / Math.max(1, b[1].n),
        )[0]?.[0]
      : null);
  // Rep sets draw ONLY from the enrolment's own route pool — a
  // 2024-route member can never be served a 2021-keyed item here.
  const pool = diagnosticPoolForRoute(session.routeEdition ?? 2021);
  const set = buildRepSet(pool, {
    excludeIds: new Set(session.forms.B.itemIds),
    domain: weakDomain,
    setNumber,
    seed: session.seed,
  });
  // Route-explicit stamp (audit SF-2, Oct 26, 2026): the stamp this
  // payload reports is the ACTIVE SESSION's own — the enrolment
  // these reps stack against. (The earlier cross-enrolment "latest
  // stamp" read — panel cure O-04's shape — let one route's stamp
  // satisfy another route's reps notice once routes existed; the
  // stamp now lands per-route at the write seam, so the session's
  // own stamp IS the operative fact here.)
  return NextResponse.json({
    sessionId: session.id,
    setNumber,
    domain: weakDomain,
    budgetSecPerQ: session.budgetSecPerQ,
    routeEdition: session.routeEdition ?? 2021,
    orientationCompletedAt: session.orientationCompletedAt ?? null,
    questions: toPublicSet(set),
  });
}

const ROUTES: RouteKind[] = ["recall", "index", "chapter-map", "table", "dc-find", "guess"];

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to submit reps." }, { status: 401 });
  }
  // Enrolment gate (Diagnostic Code Enforcement, Oct 26, 2026): same
  // fence as the GET — any-grant first, then the session's route.
  const degraded = entitlementsDegradedResponse(access);
  if (degraded) return degraded;
  if (!access.canDiagnostic()) {
    return NextResponse.json(
      { error: "The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment." },
      { status: 403 },
    );
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const session = await activeSession(access.user);
  if (!session) {
    return NextResponse.json(
      { error: "Run the diagnostic first — reps stack against its weakest domain." },
      { status: 409 },
    );
  }
  if (!access.canDiagnostic(session.routeEdition ?? 2021)) {
    return NextResponse.json(
      {
        error: `The diagnostic is an enrolled program — this account doesn't hold a diagnostic enrolment for the ${session.routeEdition ?? 2021} route.`,
      },
      { status: 403 },
    );
  }
  if (body.sessionId !== session.id) {
    return NextResponse.json({ error: "Unknown diagnostic session." }, { status: 404 });
  }
  const setNumber = Math.max(1, Math.min(40, Number(body.setNumber ?? 1) || 1));
  const domain = typeof body.domain === "string" ? body.domain : null;
  const pool = diagnosticPoolForRoute(session.routeEdition ?? 2021);
  const byId = new Map(pool.map((q) => [q.id, q]));
  const set = buildRepSet(pool, {
    excludeIds: new Set(session.forms.B.itemIds),
    domain,
    setNumber,
    seed: session.seed,
  });
  const inSet = new Set(set.map((q) => q.id));
  const raw = Array.isArray(body.answers) ? body.answers : [];
  const answers = raw
    .filter(
      (a): a is Record<string, unknown> =>
        typeof a === "object" && a !== null && typeof (a as { itemId?: unknown }).itemId === "string" &&
        inSet.has((a as { itemId: string }).itemId),
    )
    .map((a) => {
      const q = byId.get(a.itemId as string)!;
      const chosen =
        typeof a.answerIndex === "number" && Number.isInteger(a.answerIndex) ? a.answerIndex : null;
      return {
        itemId: q.id,
        correct: chosen !== null && chosen === q.answerIndex,
        timeSec:
          typeof a.timeSec === "number" && Number.isFinite(a.timeSec)
            ? Math.min(7200, Math.max(0, a.timeSec))
            : 0,
        route:
          typeof a.route === "string" && (ROUTES as string[]).includes(a.route)
            ? (a.route as RouteKind)
            : null,
        bookChosen: (a.bookChosen === "IFC" ? "IFC" : a.bookChosen === "IBC" ? "IBC" : null) as "IFC" | "IBC" | null,
        firstBookRight: a.firstBookRight === true ? true : a.firstBookRight === false ? false : null,
        footnoteChecked: a.footnoteChecked === true ? true : a.footnoteChecked === false ? false : null,
        flagged: a.flagged === true,
        chosen,
      };
    });
  const signals = repSetSignals(answers, byId, session.budgetSecPerQ);
  // Route-filtered tip match (Build §9.3): a 2024-route set can
  // never be served a HELD tip.
  const matched = matchTip(signals, session.budgetSecPerQ, session.routeEdition ?? 2021);
  // The break-down step (§2.4's find → break-down): unpack the set's
  // most instructive item — the slowest miss, else the slowest item.
  const ranked = [...answers].sort(
    (a, b) => Number(a.correct) - Number(b.correct) || b.timeSec - a.timeSec,
  );
  const bd = ranked[0] ? byId.get(ranked[0].itemId) : null;
  return NextResponse.json({
    setNumber,
    results: answers.map((a) => {
      const q = byId.get(a.itemId)!;
      return {
        itemId: a.itemId,
        correct: a.correct,
        chosen: a.chosen,
        correctIndex: q.answerIndex,
        explanation: q.explanation,
        citation: q.citation,
        timeSec: a.timeSec,
      };
    }),
    signals,
    tip: matched.tip,
    contentSignal: matched.contentSignal,
    breakDown: bd
      ? {
          itemId: bd.id,
          stem: bd.stem,
          explanation: bd.explanation,
          citation: bd.citation,
          correctIndex: bd.answerIndex,
          options: bd.options,
        }
      : null,
  });
}
