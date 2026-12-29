"use client";

/**
 * "Read the Door" — the interactive. The configuration is NEVER
 * stated: the student files the read off the rendered door, commits
 * a method call and first move, then takes the cutaway reveal and
 * the coverage readout against the door's documented truth
 * (feasibility §2.2, QA §5 readout law). Every scored act is a read
 * or a call — no grip, stance, swing, or force instruction exists
 * anywhere in this player (the fence, enforced as content). The
 * readout is coverage — hit · missed · reported but read wrong —
 * never pass/fail, never an evaluation.
 *
 * THE FENCE prints on this face, in the student's path, and again on
 * the CALL screen where the packet puts it — the screen where the
 * decision is made:
 *   this teaches you to read the door and make the call; it does
 *   not teach your hands, and it never certifies the skill.
 *
 * FE-2's sentence stands PRINTED (adopted by Eric Oct 31, 2026 —
 * Option 3 (Firmest), verbatim): the SOG-governs line the founder
 * drew stands in the slot's data (FE2_SLOT) and prints word for
 * word at its two ruled seats — the intro gate card and the call
 * screen, beside the fence at each — in the fence's own posture.
 */
import { useEffect, useMemo, useState } from "react";
import type { DoorSet } from "@/lib/door-data";
import {
  DOOR_FENCE, DOOR_FIRST_MOVES, DOOR_TOOL_SETS, FE2_SLOT,
} from "@/lib/door-data";
import type { DoorMethod, DoorSecurityRead } from "@/lib/door-data";
import {
  doorAnatomyScore, doorCallScore, doorReadScore, DOOR_EMPTY_STAT,
} from "@/lib/door-core";
import type { DoorCall, DoorRead, DoorStore } from "@/lib/door-core";
import DoorScene, { DoorAnatomyDiagram } from "./DoorScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";
import { displayPermutation } from "@/lib/option-permutation";

/* ------------- per-browser record (the decks' pattern) ------------- */

const LS_KEY = "pd_door_v1";
const QUEUE_KEY = "pd_lab_queue_v1";

function loadStore(): DoorStore {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as DoorStore;
      if (p && typeof p === "object" && p.rounds) return p;
    }
  } catch { /* fresh */ }
  return { rounds: {}, drillClean: false };
}
function saveStore(s: DoorStore) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch { /* private mode */ }
}
function queueAdd(setId: string, labels: string[], reason: string) {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const q: { set: string; label: string; reason: string }[] = raw ? JSON.parse(raw) : [];
    for (const label of labels) if (!q.some((e) => e.set === setId && e.label === label)) q.push({ set: setId, label, reason });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch { /* private mode */ }
}
function queueClear(setId: string, labels: string[]) {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return;
    const q: { set: string; label: string; reason: string }[] = JSON.parse(raw);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q.filter((e) => !(e.set === setId && labels.includes(e.label)))));
  } catch { /* private mode */ }
}

const SWING_OPTS: [string, string][] = [["inward", "In — swings away from me"], ["outward", "Out — swings toward me"]];
const MATERIAL_OPTS: [string, string][] = [["wood", "Wood"], ["metal", "Metal"], ["glass-storefront", "Glass storefront"]];
const LOCK_OPTS: [string, string][] = [
  ["key-in-knob", "Key-in-knob"], ["deadbolt", "Deadbolt"],
  ["rim-mortise", "Rim / mortise lock"], ["padlock", "Padlock"],
];
const SECURITY_OPTS: [DoorSecurityRead, string][] = [
  ["none", "None showing"], ["drop-bar", "A drop bar"],
  ["carriage-bolts", "Carriage bolts (reinforcement)"], ["security-screen", "A security screen in front"],
  ["cant-tell", "Can't tell — the render doesn't show it"],
];
const METHOD_OPTS: [DoorMethod, string][] = [
  ["conventional", "Conventional forcible entry"],
  ["through-the-lock", "Through-the-lock"],
  ["other-named", "Other — name this door the wrong opening"],
];

const PRETTY: Record<string, string> = {
  inward: "in — away from you", outward: "out — toward you",
  wood: "wood", metal: "metal", "glass-storefront": "glass storefront",
  "key-in-knob": "key-in-knob", deadbolt: "deadbolt", "rim-mortise": "rim / mortise lock", padlock: "padlock",
  none: "no added security", "drop-bar": "a drop bar", "carriage-bolts": "carriage bolts (reinforcement)",
  "security-screen": "a security screen in front", "cant-tell": "can't tell — withheld by the render",
  conventional: "conventional", "through-the-lock": "through-the-lock", "other-named": "other — the wrong-opening call",
};
const pretty = (v: string) => PRETTY[v] ?? v;

/* FE-2'S SLOT — one named component at its two ruled seats. It
 * prints ERIC'S adopted sentence from the slot's data, word for
 * word, in the fence's own posture: an emphasized line in the
 * student's path, directly beside the fence at each seat. */
function Fe2Slot() {
  return (
    <p data-fe2-slot={FE2_SLOT.id} style={{ margin: "8px 0" }}>
      <em>{FE2_SLOT.line}</em>
    </p>
  );
}

type Phase = "read" | "call" | "reveal";

export default function ReadTheDoor({ set }: { set: DoorSet }) {
  const verifying = set.gate.state === "open";
  const telemetry = useScenarioTelemetry(set.id);
  const scenes = useMemo(
    () => (verifying ? set.fixtures.scenes : set.scenes),
    [set, verifying],
  );
  const anatomyScenes = set.fixtures.anatomyScenes;
  const anatomyItems = set.fixtures.anatomyItems;

  const [mode, setMode] = useState<"door" | "irons">("door");
  const [store, setStore] = useState<DoorStore>({ rounds: {}, drillClean: false });
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage door store is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
  useEffect(() => { setStore(loadStore()); }, []);

  /* ------------------------- door rounds -------------------------- */
  const [sceneIdx, setSceneIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>("read");
  const [read, setRead] = useState<Partial<DoorRead>>({});
  const [call, setCall] = useState<Partial<DoorCall>>({});
  const scene = scenes[sceneIdx];

  /* ------------------------- anatomy rounds ------------------------ */
  const [aIdx, setAIdx] = useState(0);
  const [aPick, setAPick] = useState<string | number | null>(null);
  const [aDone, setADone] = useState(false);
  const aItem = anatomyItems[aIdx];
  const aScene = aItem ? anatomyScenes.find((s) => s.id === aItem.sceneId) : undefined;

  function recordRound(key: string, clean: boolean, accuracy: number) {
    setStore((prev) => {
      const stat = { ...DOOR_EMPTY_STAT, ...(prev.rounds[key] ?? {}) };
      stat.date = new Date().toISOString().slice(0, 10);
      stat.roundsDone += 1;
      stat.streak = clean ? stat.streak + 1 : 0;
      stat.bestStreak = Math.max(stat.bestStreak, stat.streak);
      stat.cleared = stat.cleared || clean;
      stat.lastAccuracy = Math.round(accuracy * 100);
      const next = { ...prev, rounds: { ...prev.rounds, [key]: stat } };
      saveStore(next);
      return next;
    });
  }

  function finishRound() {
    if (!scene) return;
    const fullRead: DoorRead = {
      swing: String(read.swing), material: String(read.material),
      lock: String(read.lock), security: (read.security ?? "cant-tell") as DoorSecurityRead,
    };
    const fullCall: DoorCall = {
      method: call.method as DoorMethod, toolSet: String(call.toolSet), firstMove: Number(call.firstMove),
    };
    const rs = doorReadScore(scene, fullRead);
    const cs = doorCallScore(scene, fullCall);
    const missedLabels = rs.rows.filter((r) => r.cls !== "hit").map((r) => `${scene.title} — ${r.attribute}`);
    if (!cs.onKey) missedLabels.push(`${scene.title} — the call`);
    const clean = rs.clean && cs.onKey;
    recordRound(scene.id, clean, rs.hits / rs.total);
    if (missedLabels.length) queueAdd(set.id, missedLabels, "Missed in Read the Door — re-drill it in the Lab.");
    if (clean) queueClear(set.id, [`${scene.title} — swing`, `${scene.title} — material`, `${scene.title} — lock`, `${scene.title} — security`, `${scene.title} — the call`]);
    telemetry.complete();
    setPhase("reveal");
  }

  function nextScene() {
    setSceneIdx((i) => (i + 1) % Math.max(1, scenes.length));
    setPhase("read");
    setRead({});
    setCall({});
  }

  function finishAnatomy() {
    if (!aItem) return;
    const pick = aItem.task === "tap-member" ? { memberId: String(aPick) } : { choiceIndex: Number(aPick) };
    const res = doorAnatomyScore(aItem, pick);
    recordRound(aItem.id, res.correct, res.correct ? 1 : 0);
    if (!res.correct) queueAdd(set.id, [aItem.prompt], "Missed in Name the Irons — re-drill it in the Lab.");
    if (res.correct) queueClear(set.id, [aItem.prompt]);
    telemetry.complete();
    setADone(true);
  }

  const readComplete = read.swing && read.material && read.lock && read.security;
  const callComplete = call.method && call.toolSet !== undefined && call.firstMove !== undefined;

  const readResult = scene && phase === "reveal"
    ? doorReadScore(scene, {
        swing: String(read.swing), material: String(read.material),
        lock: String(read.lock), security: (read.security ?? "cant-tell") as DoorSecurityRead,
      })
    : null;
  const callResult = scene && phase === "reveal" && call.method
    ? doorCallScore(scene, { method: call.method, toolSet: String(call.toolSet), firstMove: Number(call.firstMove) })
    : null;

  return (
    <div>
      {/* The provenance strip — the standard + the sources, printed
          as data (QA §2 item 4: provenance inspectable in-product). */}
      <div className="prov">
        <span><b>Standard:</b> {set.provenance.authority}</span>
        <span><b>Sources:</b> {set.provenance.source}</span>
      </div>

      {/* THE GATE — carried as data; the face cannot drift from the
          record. While it stands open the instrument verifies on
          fixtures and teaches nothing. */}
      {set.gate.state === "open" && (
        <div className="labcard tic-gate" style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 6px" }}><b>Still completing — Step {set.gate.step} of the build.</b></p>
          <p style={{ margin: 0 }}>{set.gate.note}</p>
          <p style={{ margin: "8px 0 0" }}><em>{DOOR_FENCE}</em></p>
          {/* FE-2 slot — seat 1 of 2 (the decision limb's framing
              seat: the face's intro structure, beside the fence). */}
          <Fe2Slot />
        </div>
      )}
      {set.gate.state === "passed" && (
        <div className="labcard" style={{ marginBottom: 14 }}>
          <p style={{ margin: 0 }}><b>Content gate passed.</b> The verification pass on this set&apos;s served form is pending — until it lands, treat this set as completing, and know the authored pass of record stands behind every key.</p>
        </div>
      )}

      <div className="labmodes" role="group" aria-label="Read the Door drill forms">
        <button type="button" className={"labmode" + (mode === "door" ? " on" : "")} aria-pressed={mode === "door"} onClick={() => setMode("door")}>
          Read the Door — read, call, reveal
        </button>
        <button type="button" className={"labmode" + (mode === "irons" ? " on" : "")} aria-pressed={mode === "irons"} onClick={() => setMode("irons")}>
          Name the Irons — tool anatomy
        </button>
      </div>

      {mode === "door" && scene && (
        <div>
          <p className="labprompt">{scene.brief}</p>
          {phase !== "reveal" ? (
            <DoorScene scene={scene} label={`A rendered door — ${scene.title}. Its configuration is not stated; read it.`} />
          ) : (
            <DoorScene scene={scene} reveal label={`Cutaway of the same door — its documented configuration made visible.`} />
          )}

          {phase === "read" && (
            <div className="labcard" style={{ marginTop: 12 }}>
              <p style={{ marginTop: 0 }}><b>File the read.</b> Four attributes, off the rendered door alone — its configuration is never stated. Where the render genuinely withholds the added security, <i>can&apos;t tell</i> is the honest answer and scores as one.</p>
              {([
                ["Swing", "swing", SWING_OPTS],
                ["Material", "material", MATERIAL_OPTS],
                ["Primary lock", "lock", LOCK_OPTS],
                ["Added security", "security", SECURITY_OPTS],
              ] as const).map(([label, field, opts]) => (
                <div key={field} style={{ marginBottom: 10 }}>
                  <p style={{ margin: "0 0 4px" }}><b>{label}:</b></p>
                  <div className="labmodes">
                    {opts.map(([v, l]) => (
                      <button key={v} type="button"
                        className={"labmode" + (read[field] === v ? " on" : "")}
                        aria-pressed={read[field] === v}
                        onClick={() => setRead((r) => ({ ...r, [field]: v }))}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button type="button" className="gbtn" disabled={!readComplete}
                onClick={() => setPhase("call")}>
                Lock the read — make the call →
              </button>
              {!readComplete && <p className="labnote">File all four attributes to proceed — the read commits before the call opens.</p>}
            </div>
          )}

          {phase === "call" && (
            <div className="labcard" style={{ marginTop: 12 }}>
              <p style={{ marginTop: 0 }}><b>Make the call.</b> Method, tool set, first move — committed before the reveal. The call is a decision, not a technique: nothing here teaches your hands.</p>
              <p><em>{DOOR_FENCE}</em></p>
              {/* FE-2 slot — seat 2 of 2 (the call screen, beside
                  the fence, where the call is made). */}
              <Fe2Slot />
              <p style={{ margin: "0 0 4px" }}><b>Method:</b></p>
              <div className="labmodes">
                {METHOD_OPTS.map(([v, l]) => (
                  <button key={v} type="button" className={"labmode" + (call.method === v ? " on" : "")}
                    aria-pressed={call.method === v}
                    onClick={() => setCall((c) => ({ ...c, method: v }))}>{l}</button>
                ))}
              </div>
              <p style={{ margin: "10px 0 4px" }}><b>Tool set:</b></p>
              <div className="labmodes">
                {DOOR_TOOL_SETS.map((t) => (
                  <button key={t} type="button" className={"labmode" + (call.toolSet === t ? " on" : "")}
                    aria-pressed={call.toolSet === t}
                    onClick={() => setCall((c) => ({ ...c, toolSet: t }))}>{t}</button>
                ))}
              </div>
              <p style={{ margin: "10px 0 4px" }}><b>First move:</b></p>
              <div className="labmodes">
                {DOOR_FIRST_MOVES.map((m, i) => (
                  <button key={m} type="button" className={"labmode" + (call.firstMove === i ? " on" : "")}
                    aria-pressed={call.firstMove === i}
                    onClick={() => setCall((c) => ({ ...c, firstMove: i }))}>{m}</button>
                ))}
              </div>
              <button type="button" className="gbtn" disabled={!callComplete} onClick={finishRound}>
                Commit the call — take the reveal →
              </button>
              {!callComplete && <p className="labnote">Method, tool set, and first move — all three commit together.</p>}
            </div>
          )}

          {phase === "reveal" && readResult && callResult && (
            <div className="labcard" style={{ marginTop: 12 }} aria-live="polite">
              <p style={{ marginTop: 0 }}><b>The reveal.</b> The cutaway shows the configuration the record held from the start — including the failure this door was seeded with: <b>{scene.trap}</b>. {scene.trapNote}</p>
              <p style={{ margin: "0 0 4px" }}><b>Coverage — the read against the truth:</b></p>
              <ul style={{ marginTop: 0 }}>
                {readResult.rows.map((r) => (
                  <li key={r.attribute}>
                    <b>{r.attribute}:</b>{" "}
                    {r.cls === "hit" && <>hit — {pretty(r.expected)}, as filed.</>}
                    {r.cls === "missed" && <>missed — it read <b>{pretty(r.expected)}</b> on the face; you filed <i>{pretty(r.given)}</i>. A miss is a cue that stood unread, not a strength failure.</>}
                    {r.cls === "read-wrong" && <>reported but read wrong — you filed <i>{pretty(r.given)}</i>; the door carried <b>{pretty(r.expected)}</b>.</>}
                  </li>
                ))}
              </ul>
              <p style={{ margin: "0 0 4px" }}><b>The call against the truth:</b> your call — {pretty(callResult.method)} · {call.toolSet} · {DOOR_FIRST_MOVES[Number(call.firstMove)]} — reads <b>{callResult.verdict === "works" ? "would have worked" : callResult.verdict === "works-at-cost" ? "would have worked, at a cost" : "would not have worked"}</b>. {callResult.note}</p>
              {!callResult.onKey && (
                <p style={{ margin: "0 0 4px" }}>The keyed call on this configuration: <b>{pretty(callResult.keyed.method)}</b> · {callResult.keyed.toolSet} · {DOOR_FIRST_MOVES[callResult.keyed.firstMove]}.</p>
              )}
              <p className="labnote">Coverage, not a grade: {readResult.hits} of {readResult.total} attributes hit{callResult.onKey ? ", the call on key" : ", the call off key"}. Misses join your Lab queue to re-drill.</p>
              <button type="button" className="gbtn" onClick={nextScene}>Next door →</button>
            </div>
          )}

          {store.rounds[scene.id] && (
            <p className="labnote" style={{ marginTop: 10 }}>
              This door: {store.rounds[scene.id].roundsDone} round(s) · clean-read streak {store.rounds[scene.id].streak}
              {store.rounds[scene.id].lastAccuracy !== null && <> · last read {store.rounds[scene.id].lastAccuracy}%</>}
            </p>
          )}
        </div>
      )}

      {mode === "irons" && aItem && aScene && (
        <div>
          <p className="labprompt">{aScene.brief}</p>
          <DoorAnatomyDiagram
            scene={aScene}
            label={`A rendered diagram of the ${aScene.tool} — name its members.`}
            selectedId={aItem.task === "tap-member" && typeof aPick === "string" ? aPick : null}
            onTap={aItem.task === "tap-member" && !aDone ? (id) => setAPick(id) : undefined}
          />
          <div className="labcard" style={{ marginTop: 12 }}>
            <p style={{ marginTop: 0 }}><b>{aItem.prompt}</b></p>
            {aItem.task === "job" && aItem.options && (
              <div className="labmodes">
                {displayPermutation(`door:${aItem.id}`, aItem.options.length).map((i, di) => { const o = aItem.options![i]; return (
                  <button key={o} type="button" className={"labmode" + (aPick === i ? " on" : "")}
                    aria-pressed={aPick === i} disabled={aDone}
                    onClick={() => setAPick(i)}>{"ABCD"[di]}. {o}</button>
                ); })}
              </div>
            )}
            {aItem.task === "tap-member" && !aDone && (
              <p className="labnote">{aPick ? "Member selected — check it." : "Tap a member on the diagram."}</p>
            )}
            {!aDone ? (
              <button type="button" className="gbtn" disabled={aPick === null} onClick={finishAnatomy}>Check it →</button>
            ) : (
              <div aria-live="polite">
                <p className="labfeed">
                  {doorAnatomyScore(aItem, aItem.task === "tap-member" ? { memberId: String(aPick) } : { choiceIndex: Number(aPick) }).correct
                    ? "Hit — on the member."
                    : "Missed — that wasn't it."}{" "}
                  {aItem.feedback}
                </p>
                <button type="button" className="gbtn" onClick={() => {
                  setAIdx((i) => (i + 1) % Math.max(1, anatomyItems.length));
                  setAPick(null); setADone(false);
                }}>Next item →</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
