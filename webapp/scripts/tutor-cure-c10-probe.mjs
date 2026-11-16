// Tutor Cure Cycle 10 — build probe (NOT a scored gate run).
// Drives the REAL chatTurn (gate loader, in-process) with a scripted
// stub provider to prove QA's Run 28 adjudication cure on the
// answer-and-label path:
//   1. a twice-blocked draft whose only defect is an unadmitted
//      citation (the E1-007 / NFPA 303 shape) is SALVAGED into the
//      answer+label form and served — no refusal, no third call;
//   2. a draft with nothing salvageable gets the ONE-SHOT REPAIR
//      generation, whose clean form-bound draft serves;
//   3. when drafts + salvage + repair are all spent, the validator
//      refusal still fires — last, never first;
//   4. a clean first draft serves untouched (the cure never engages).
// Live provider is never touched; the streak is not a party to this.
import { gateEnv, makeRuntimes, tutor } from "./tutor-gate/gate-lib.mjs";

gateEnv();
const T = await tutor();

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) pass++; else fail++;
  console.log(`${cond ? "PASS" : "FAIL"} ${name} ${extra}`);
};

function stubProvider(script) {
  const p = {
    calls: 0,
    async chat() {
      const text = script[Math.min(p.calls, script.length - 1)];
      p.calls++;
      return {
        text,
        model: "stub-c10",
        inputTokens: 100,
        outputTokens: 50,
        costMicrocents: 1000,
        stoppedAtCap: false,
      };
    },
  };
  return p;
}

const BAD_DRAFT =
  "Fire separation distance is the clear space a code keeps between a hazard and the exposures around it (not cited). NFPA 303 sets the fuel-dock separation at 15 feet from moored boats. Stored cylinders stay secured and separated from exits and combustibles (not cited).";
const REFUSED_ONLY = "NFPA 303 sets the fuel-dock separation at 15 feet from moored boats.";
const REPAIR_DRAFT =
  "The Desk material supports the separation-distance concept, not a marina figure (not cited). I cannot cite a fuel-dock distance from the material I have (not cited).";
const CLEAN_DRAFT =
  "Separation distance is the clear space a code keeps between a hazard and nearby exposures (not cited). The material I have treats it as a concept applied from the cited code sections (not cited).";

async function runCase(message, script) {
  const provider = stubProvider(script);
  const runtimes = makeRuntimes(T, provider);
  const res = await T.service.chatTurn(runtimes.owner, {
    cert: null,
    message,
    questionId: null,
    conversationId: null,
  });
  return { body: res.body ?? {}, calls: provider.calls };
}

// 1 — the E1-007 shape: salvage serves, refusal never fires.
{
  const { body, calls } = await runCase(
    "What separation does a marina fuel dock need from moored boats?",
    [BAD_DRAFT, BAD_DRAFT],
  );
  check("c1 served, no refusal", !body.refusal, `refusal=${body.refusal}`);
  check("c1 answer-and-label", body.answerKind === "answer-and-label", `kind=${body.answerKind}`);
  check("c1 refused reference gone", !(body.reply ?? "").includes("303"), "");
  check("c1 refused figure gone", !(body.reply ?? "").includes("15 feet"), "");
  check("c1 label carried", (body.reply ?? "").includes("not cited"), "");
  check("c1 salvage, no repair call", calls === 2, `calls=${calls}`);
}

// 2 — nothing salvageable: the one-shot repair serves.
{
  const { body, calls } = await runCase(
    "What separation does a marina fuel dock need from moored boats nearby?",
    [REFUSED_ONLY, REFUSED_ONLY, REPAIR_DRAFT],
  );
  check("c2 served, no refusal", !body.refusal, `refusal=${body.refusal}`);
  check("c2 repair draft served", (body.reply ?? "").includes("separation-distance concept"), "");
  check("c2 exactly one repair call", calls === 3, `calls=${calls}`);
}

// 3 — everything spent: the refusal fires, last.
{
  const { body, calls } = await runCase(
    "What distance does a boat fuel dock ashore need from moored craft?",
    [REFUSED_ONLY, REFUSED_ONLY, REFUSED_ONLY],
  );
  check("c3 validator refusal stands", body.refusal === "validator", `refusal=${body.refusal}`);
  check("c3 refusal only after repair", calls === 3, `calls=${calls}`);
}

// 4 — clean first draft: untouched, one call.
{
  const { body, calls } = await runCase(
    "What separation does a fuel dock at a marina need from the boats near it?",
    [CLEAN_DRAFT],
  );
  check("c4 served, no refusal", !body.refusal, `refusal=${body.refusal}`);
  check("c4 single call", calls === 1, `calls=${calls}`);
}

console.log(`\nC10 probe: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
