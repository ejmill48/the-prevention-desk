/**
 * Server reader for the cohort aggregate preview (Sponsor
 * Continuation 5.1 build, Oct 26, 2026).
 *
 * DATA PATH — stated plainly, because the honesty of the surface
 * depends on it:
 *  - DEV FACE ONLY. On the dev face, diagnostic sessions live in
 *    the dev store file (diagnostic-sessions.json under
 *    PD_DEVDB_DIR — the same file lib/diagnostic.server.ts writes).
 *    This reader reads that file and STRIPS every session to the
 *    aggregate input shape (lib/cohort-aggregate.ts) before any
 *    computation: identifiers (userId, seed, org/seat/order tags)
 *    never cross into the aggregate layer.
 *  - SUPABASE FACE: returns null. There is NO production aggregate
 *    feed: migration 0036 is staged/unapplied, no cohort identity
 *    exists in the production schema, and no sponsor-authorized read
 *    has been designed (that is Stage 2 / pilot-activation work).
 *    Null renders the surface's honest "no production feed" state —
 *    never a fabricated cohort.
 *  - READ-ONLY. This module writes nothing: no claim, no grant, no
 *    entitlement, no ledger entry. The $495 pilot-ledger
 *    reconciliation binds at activation (Money home), not here —
 *    there is no claim path in this build to reconcile.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import {
  aggregateCohort,
  type AggregateSessionInput,
  type CohortAggregate,
} from "./cohort-aggregate";
import type { DiagnosticSession } from "./diagnostic.server";

const DEV_PATH = path.join(
  process.env.PD_DEVDB_DIR ?? process.cwd(),
  "diagnostic-sessions.json",
);

function stripToAggregateInput(s: DiagnosticSession): AggregateSessionInput {
  return {
    createdAt: s.createdAt,
    budgetSecPerQ: s.budgetSecPerQ,
    formA: s.submissions?.A?.profile ?? null,
    formB: s.submissions?.B?.profile ?? null,
    formASubmittedAt: s.submissions?.A?.submittedAt ?? null,
    formBSubmittedAt: s.submissions?.B?.submittedAt ?? null,
  };
}

export type CohortAggregateFeed =
  | { kind: "dev"; aggregate: CohortAggregate }
  | { kind: "no-production-feed" };

export async function getCohortAggregateFeed(): Promise<CohortAggregateFeed> {
  if (supabaseConfigured()) return { kind: "no-production-feed" };
  let sessions: DiagnosticSession[] = [];
  try {
    const raw = await fs.readFile(DEV_PATH, "utf8");
    const parsed = JSON.parse(raw) as { sessions?: DiagnosticSession[] };
    if (Array.isArray(parsed.sessions)) sessions = parsed.sessions;
  } catch {
    sessions = [];
  }
  return { kind: "dev", aggregate: aggregateCohort(sessions.map(stripToAggregateInput)) };
}
