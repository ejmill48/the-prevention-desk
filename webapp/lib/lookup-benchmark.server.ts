/**
 * SERVER-ONLY reader for the Lookup Benchmark machinery (Idea Run
 * #7, Oct 26, 2026). Reads ONLY the consented benchmark rows — the
 * same store the mini-check's consent call writes
 * (lib/mini-diagnostic.server.ts): production face = the
 * `mini_benchmarks` table through the service role (migration 0039,
 * staged; without it the reads log and the report reads empty, the
 * diagnostic posture); dev face = `mini-benchmarks.json` beside the
 * dev store. It never reads sessions or pending telemetry: pending
 * telemetry is pre-consent by definition, and nothing in this module
 * can reach it.
 *
 * Item → domain resolution runs through the Stage 1 diagnostic pool
 * (lib/diagnostic.ts), the same pool the mini-check draws from, so a
 * benchmark item's domain is the bank's own domain of record.
 *
 * Consumers: the internal surface (app/dev/benchmark) and its fenced
 * JSON twin (app/api/dev/benchmark). PUBLICATION is Eric's tap and
 * is not built anywhere: no member-facing surface imports this.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { diagnosticPool, WEIGHTS_66_2021 } from "./diagnostic";
import {
  aggregateBenchmark,
  type BenchRow,
  type BenchReport,
} from "./lookup-benchmark";

export const BENCHMARK_DOMAINS: readonly string[] = Object.keys(
  WEIGHTS_66_2021.shares,
);

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_BENCH = path.join(DEV_DIR, "mini-benchmarks.json");

async function readConsentedRows(): Promise<BenchRow[]> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data, error } = await supabaseAdmin()
        .from("mini_benchmarks")
        .select("at, items")
        .order("at", { ascending: true })
        .limit(10000);
      if (error) {
        console.error(`[benchmark] supabase read failed: ${error.message}`);
        return [];
      }
      return (data ?? []).map((r) => ({
        at: String(r.at),
        items: Array.isArray(r.items) ? (r.items as BenchRow["items"]) : [],
      }));
    }
    if (!supabaseConfigured()) {
      try {
        const raw = await fs.readFile(DEV_BENCH, "utf8");
        const parsed = JSON.parse(raw) as { rows?: BenchRow[] };
        return Array.isArray(parsed.rows) ? parsed.rows : [];
      } catch {
        return []; // no consented rows yet — the honest empty state
      }
    }
  } catch (e) {
    console.error(
      `[benchmark] read failed: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  return [];
}

export async function getBenchmarkReport(): Promise<BenchReport> {
  const rows = await readConsentedRows();
  const domainById = new Map(diagnosticPool().map((q) => [q.id, q.domain]));
  return aggregateBenchmark(
    rows,
    BENCHMARK_DOMAINS,
    (itemId) => domainById.get(itemId) ?? null,
  );
}
