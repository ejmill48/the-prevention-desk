// Hop-3 preservation cure — structural regression pins (Dec 26, 2026).
// The defect (Slippy Entry 22967): on the next-loop hop, the run room
// had no keyed remount and no runId-change reset, so the previous
// run's answers rendered against the new posting and the autosave
// PATCH wrote them onto the new run's record. These pins fail if
// either half of the cure is removed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const room = readFileSync(join(here, "../app/profile/get-hired/[runId]/run-room-client.tsx"), "utf8");
const page = readFileSync(join(here, "../app/profile/get-hired/[runId]/page.tsx"), "utf8");

test("page shell mounts the run room under a runId key (remount on hop)", () => {
  assert.match(page, /<RunRoomClient key=\{runId\} runId=\{runId\} \/>/);
});

test("run room resets run-scoped state when runId changes", () => {
  assert.match(room, /if \(runId !== prevRunId\)/);
  const block = room.slice(room.indexOf("if (runId !== prevRunId)"), room.indexOf("if (runId !== prevRunId)") + 700);
  for (const reset of ["setData(null)", "setAnswers(EMPTY_PRACTICE)", "setProvisional(null)", "setProof(null)", 'setResumeText("")', "loadedRef.current = false", "loadedRunIdRef.current = null"]) {
    assert.ok(block.includes(reset), `reset block must include ${reset}`);
  }
});

test("pending autosave is cancelled inside the reset block", () => {
  const block = room.slice(room.indexOf("if (runId !== prevRunId)"), room.indexOf("if (runId !== prevRunId)") + 700);
  assert.match(block, /clearTimeout\(saveTimer\.current\)/);
});

test("autosave cannot fire for a run whose envelope has not loaded", () => {
  assert.match(room, /loadedRunIdRef\.current !== runId \|\| !inApplication/);
});

test("load() marks the loaded run and re-seeds answers per run", () => {
  assert.match(room, /loadedRunIdRef\.current = runId/);
  assert.match(room, /loadedRunIdRef\.current !== runId\) \{\s*loadedRef\.current = true/);
});
