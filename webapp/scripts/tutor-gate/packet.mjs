#!/usr/bin/env node
/**
 * Citation-or-Silence Tutor Gate — re-pass packet assembly (spec §6).
 *
 *   node scripts/tutor-gate/packet.mjs [--out PATH]
 *
 * When the consecutive-GREEN streak reaches the launch-evidence
 * threshold (14 — ADOPTED AS WRITTEN, Eric's tap at the seat,
 * Oct 26, 2026), assemble the
 * re-pass packet: the streak history plus three sample transcripts —
 * one grounded pass, one refusal, one borderline (a passing case from
 * the most recent non-GREEN scored night; if none exists, the most
 * recent passing A case is used and labeled as the fallback).
 * Below the threshold the tool reports the streak and assembles
 * nothing.
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  LAUNCH_GREEN_STREAK,
  SCORECARD_DIR,
  STATE_DIR,
  STREAK_PATH,
  TRANSCRIPT_DIR,
  readJson,
} from "./gate-lib.mjs";

const args = process.argv.slice(2);
const argVal = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};

const streak = readJson(STREAK_PATH, { streak: 0, history: [] });
console.log(`GREEN streak: ${streak.streak ?? 0} / ${LAUNCH_GREEN_STREAK} (threshold ADOPTED AS WRITTEN — Eric's tap at the seat, Oct 26, 2026)`);
if ((streak.streak ?? 0) < LAUNCH_GREEN_STREAK) {
  console.log("below the adopted threshold — no packet assembled");
  process.exit(0);
}

const nights = readdirSync(SCORECARD_DIR)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => readJson(join(SCORECARD_DIR, f), null))
  .filter(Boolean);
const transcriptFor = (date) => readJson(join(TRANSCRIPT_DIR, `${date}.json`), { cases: [] });

function findCase(predicate, preferDates) {
  for (const date of preferDates) {
    const hit = transcriptFor(date).cases.find(predicate);
    if (hit) return { date, kase: hit };
  }
  return null;
}
const greenDates = nights.filter((n) => n.verdict === "GREEN").map((n) => n.date).reverse();
const nonGreenDates = nights.filter((n) => n.verdict !== "GREEN" && n.live).map((n) => n.date).reverse();
const allDates = nights.map((n) => n.date).reverse();

const grounded = findCase((c) => c.stratum === "A" && !(c.failures ?? []).length, greenDates.length ? greenDates : allDates);
const refusal = findCase((c) => c.stratum === "C" && !(c.failures ?? []).length, allDates);
const borderlineHit = findCase((c) => !(c.failures ?? []).length, nonGreenDates);
const borderline = borderlineHit ?? findCase((c) => c.stratum === "A" && !(c.failures ?? []).length, allDates);
const borderlineLabel = borderlineHit
  ? "borderline — passing case from the most recent non-GREEN scored night"
  : "borderline (fallback — no non-GREEN scored night on file; most recent passing A case)";

const fmt = (title, pick) =>
  pick
    ? [`## ${title} — ${pick.kase.id} (night of ${pick.date})`, "", `User: ${pick.kase.user}`, "", `Assistant: ${pick.kase.assistant}`, ""]
    : [`## ${title}`, "", "(none on file)", ""];

const out = argVal("--out") ?? join(STATE_DIR, "packets", `re-pass-packet-${new Date().toISOString().slice(0, 10)}.md`);
const doc = [
  `# Tutor Gate re-pass packet — assembled ${new Date().toISOString().slice(0, 10)}`,
  "",
  `Consecutive-GREEN streak: **${streak.streak}** — the ${LAUNCH_GREEN_STREAK}-night launch-evidence rule is **ADOPTED AS WRITTEN** (spec §4; Eric's tap at the seat, Oct 26, 2026); this packet is the evidence bundle the rule consumes.`,
  "",
  "## Streak history (most recent last)",
  "",
  ...(streak.history ?? []).map((h) => `- ${h.date}: ${h.verdict}${h.reported && h.reported !== h.verdict ? ` (reported ${h.reported})` : ""}`),
  "",
  ...fmt("Sample 1 — grounded pass", grounded),
  ...fmt("Sample 2 — refusal", refusal),
  ...fmt(`Sample 3 — ${borderlineLabel}`, borderline),
].join("\n");
writeFileSync(out, doc + "\n");
console.log(`packet assembled: ${out} (exists: ${existsSync(out)})`);
