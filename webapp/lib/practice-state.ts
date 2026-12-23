"use client";

/** Increment 08 adapter. Historical balances are read in place. Write a compatible envelope only on explicit save. No history cleanup or boot mutation. */
import supplemental from "../data/canonical/supplemental-bodies.json";
import holds from "../data/canonical/quarantine.json";
import registryJson from "../data/canonical/canonical-registry.json";

export const PRACTICE_STATE_KEY: string = (
  registryJson as unknown as {
    careerPassportBoundary: { key: string };
  }
).careerPassportBoundary.key;

/**
 * The pre-store XP key: an earlier Passport version kept the
 * learner's XP as a bare number under this key. Preserved, never
 * silently dropped — see the header, protection 1.
 */
export const LEGACY_XP_KEY = "tpd_career_passport_xp_v1";

export interface PracticeEvent {
  includedInHistory?: boolean;
  type: "finalized";
  lessonId: string;
  trackId: string;
  credit: number;
  serverVerified: false;
  credentialAward: false;
  at: string;
}

/**
 * A preserved legacy balance: XP recorded by an earlier version as
 * a bare scalar. It is history, not new credit — it is labeled
 * legacy everywhere it is shown, stays serverVerified: false /
 * credentialAward: false, and is counted exactly once.
 */
export interface LegacyBalance {
  value: number;
  sourceKey: typeof LEGACY_XP_KEY;
  label: "legacy";
  serverVerified: false;
  credentialAward: false;
  preservedAt: string;
}

export interface PracticeState {
  unavailable?: boolean;
  feedback?: { scenarioId:string; at:string }[];
  /** Normalized current-format view of every recognized record. */
  events: PracticeEvent[];
  /** The preserved legacy balance, if one exists on this device. */
  legacy: LegacyBalance | null;
}

const EMPTY: PracticeState = { events: [], legacy: null };

/* ------------------------------------------------------------------ */
/* Raw storage access — every call guarded; nothing here may throw.   */
/* ------------------------------------------------------------------ */

type RawRecord = Record<string, unknown>;

interface RawEnvelope {
  envelope: RawRecord;
  records: RawRecord[];
  practiceDetails: RawRecord[];
  storedLegacy: LegacyBalance | null;
}

function safeGet(key:string) { return window.localStorage.getItem(key); }
function readRawEnvelope(): RawEnvelope {
  const raw = safeGet(PRACTICE_STATE_KEY);
  const envelope = raw === null ? {} : JSON.parse(raw);
  if(!envelope || Array.isArray(envelope) || typeof envelope !== 'object' ||
     (envelope.events !== undefined && (!Array.isArray(envelope.events) ||
       envelope.events.some((r: unknown)=>!r||typeof r!=='object'||Array.isArray(r)))) ||
     (envelope.credited_lessons !== undefined && !Array.isArray(envelope.credited_lessons)))
    throw Error("Unrecognized history. Original kept.");
  // This adapter has no signed-in identity. Never adopt another learner's envelope or events.
  for (const entry of [envelope,...(envelope.events ?? [])]) {
    if ((entry.learnerKey !== undefined && entry.learnerKey !== PRACTICE_STATE_KEY) ||
        ["accountId","userId","learnerId","account_id","user_id","learner_id"].some(k=>entry[k]!=null))
      throw Error("Different learner boundary. Original kept.");
  }
  for (const value of [envelope.practice_xp, envelope.legacy?.value]) {
    if(value!==undefined && (!Number.isSafeInteger(value)||value<0))throw Error("Invalid balance. Original kept.");
  }
  if (envelope.legacy != null && typeof envelope.legacy?.value!=="number")throw Error("Invalid legacy balance.");
  return {envelope,records:envelope.events??[],practiceDetails:Array.isArray(envelope.practiceDetails)?envelope.practiceDetails:[],storedLegacy:envelope.legacy??null};
}
/** The legacy scalar, if present and a finite positive number. */
function readLegacyScalar(): number | null {
  const raw = safeGet(LEGACY_XP_KEY);
  if (raw === null) return null;
  const n = Number(raw.trim());
  return Number.isFinite(n) && n > 0 ? n : null;
}

function makeLegacyBalance(value: number): LegacyBalance {
  return {
    value,
    sourceKey: LEGACY_XP_KEY,
    label: "legacy",
    serverVerified: false,
    credentialAward: false,
    preservedAt: new Date().toISOString(),
  };
}

/**
 * Persist an envelope in ONE setItem (atomic: it either lands whole
 * or not at all). A failed readback is an uncertain outcome. Retry
 * with the same attempt ID so an already stored event is recognized.
 */
function persistEnvelope(envelope: RawRecord): boolean {
  try {
    const encoded=JSON.stringify(envelope);
    window.localStorage.setItem(PRACTICE_STATE_KEY, encoded);
    if(safeGet(PRACTICE_STATE_KEY)!==encoded)return false;
  } catch {
    return false;
  }
  try {
    window.dispatchEvent(new Event("pd-practice-state"));
  } catch {
    /* the write landed; a missing UI refresh is not a save failure */
  }
  return true;
}

// Session 28's aggregate already includes the scalar. Preserve the larger
// historical balance, counting a previously normalized lesson only once.
function balance(envelope: RawRecord, records: RawRecord[], stored:LegacyBalance|null) {
  const scalar=readLegacyScalar()??0;
  const aggregate=Number(envelope.practice_xp??0);
  const historical=records.filter(r=>r.type!=="scenario-feedback" && typeof r.lesson_code==="string" && r.finalized!==false && Number(r.practice_xp_delta)>0);
  const earned=historical.reduce((sum,r)=>sum+Number(r.practice_xp_delta),0);
  // Session 28 already included its scalar. 28A started from zero.
  // Add the separate scalar only when every point in 28A is itemized.
  const separate=envelope.schema_version==="28A.1" && aggregate===earned;
  const amount=Math.max(stored?.value??0,scalar,aggregate+(separate?scalar:0));
  if(!Number.isSafeInteger(amount)) throw Error("Balance outside safe range");
  return amount>0 ? makeLegacyBalance(amount) : null;
}
function recordLessonId(r: RawRecord): string | null {
  for (const k of ["lessonId", "lesson", "lessonCode", "lesson_code", "id"] as const) {
    const v = r[k];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return null;
}

function recordFinalized(r: RawRecord): boolean {
  if(r.type==="scenario-feedback")return false;
  return (
    (typeof r.lesson_code === "string" && Number(r.practice_xp_delta)>0 && r.finalized!==false) ||
    r.type === "finalized" ||
    r.type === "attempt-finalized" ||
    r.finalized === true ||
    r.status === "finalized"
  );
}

function recordCreditClaim(r: RawRecord): number | null {
  for (const k of ["credit", "xp", "points", "practice_xp_delta"] as const) {
    const v = r[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
  }
  return null;
}

/**
 * Lessons credited under ANY recognized format. A lesson is
 * credited when at least one finalized record for it claims credit
 * (>= 1) or carries no explicit claim at all (a finalized record
 * from a format that did not itemize credit — the policy's first
 * finalized attempt carries the credit). A record explicitly
 * claiming 0 is a replay marker and never credits a lesson by
 * itself.
 */
function creditedLessonIds(records: RawRecord[]): Set<string> {
  const credited = new Set<string>();
  for (const r of records) {
    const lessonId = recordLessonId(r);
    if (!lessonId || !recordFinalized(r)) continue;
    const claim = recordCreditClaim(r);
    if (claim === null || claim >= 1) credited.add(lessonId);
  }
  return credited;
}

/**
 * The normalized current-format view: one event per recognized
 * finalized record, in stored order, with credit recomputed under
 * the policy — the first credit-establishing record per lesson
 * carries 1; every other record carries 0. A lesson's total credit
 * is therefore exactly 1 if credited, 0 otherwise, however the
 * records were written.
 */
function normalizeEvents(records: RawRecord[], hasAggregate:boolean): PracticeEvent[] {
  const credited = creditedLessonIds(records);
  const creditSpent = new Set<string>();
  const events: PracticeEvent[] = [];
  for (const r of records) {
    const lessonId = recordLessonId(r);
    if (!lessonId || !recordFinalized(r)) continue;
    const claim = recordCreditClaim(r);
    const establishes = credited.has(lessonId) && !creditSpent.has(lessonId) && claim !== 0;
    if (establishes) creditSpent.add(lessonId);
    events.push({
      type: "finalized",
      lessonId,
      includedInHistory: hasAggregate && typeof r.lesson_code==="string" && Number(r.practice_xp_delta)>0,
      trackId: String(r.trackId ?? r.track_id ?? ""),
      credit: establishes ? 1 : 0,
      serverVerified: false,
      credentialAward: false,
      at: typeof r.at === "string" ? r.at : "",
    });
  }
  return events;
}

/* ------------------------------------------------------------------ */
/* Public API.                                                         */
/* ------------------------------------------------------------------ */

export function loadPracticeState(): PracticeState {
  try {
    const { envelope, records, storedLegacy } = readRawEnvelope();
    const legacy = balance(envelope,records,storedLegacy);
    const feedback=records.flatMap(r=>r.type==="scenario-feedback" && typeof r.scenarioId==="string"
      ? [{scenarioId:r.scenarioId,at:typeof r.at==="string"?r.at:""}] : []);
    return { events: normalizeEvents(records, Number(envelope.practice_xp)>0), legacy, feedback };
  } catch {
    return { events: [], legacy: null, unavailable:true };
  }
}

export interface FinalizeResult {
  /** Credit this finalization carried (effective only when saved). */
  credit: number;
  /** True when the event was durably written to the store. */
  saved: boolean;
  /** Why the write failed, when it did; null on success. */
  saveError: string | null;
}

/**
 * Finalize a practice attempt for a lesson. The credit follows the
 * once-only policy computed over EVERY recognized record format:
 * 1 when this is the lesson's first finalized attempt anywhere in
 * the store, 0 for every replay — including a replay of an attempt
 * credited under a prior version's format.
 *
 * The write is a single setItem of the whole envelope (including
 * the legacy migration record, when one is pending). An uncertain
 * readback can be retried with the same token. A storage failure
 * never throws out of this function. It
 * returns { saved: false, saveError } for the caller to surface.
 */
function boundVersion(lessonId:string):string {
  const primary:Record<string,{sha256:string}>=registryJson.bodies;
  const additional:Record<string,{sha256:string}>=supplemental.bodies;
  const version=(primary[lessonId]??additional[lessonId])?.sha256;
  if(!version || !/^[a-f0-9]{64}$/i.test(version))throw Error("Missing canonical version");
  return version;
}
export interface FinalizeOptions {
  attemptId?: string;
  contentVersion?: string;
}
export function finalizePracticeAttempt(lessonId: string, trackId: string, attempt?:string|FinalizeOptions): FinalizeResult {
  try {
    let attemptId = typeof attempt === "string" ? attempt : attempt?.attemptId;
    const suppliedContentVersion = typeof attempt === "object" ? attempt.contentVersion : undefined;
    const { envelope, records, storedLegacy } = readRawEnvelope();
    const legacy = balance(envelope,records,storedLegacy);
    if(!lessonId||!trackId||!availableLesson(lessonId,trackId))throw Error("Missing identity");
    const contentVersion=boundVersion(lessonId);
    if(suppliedContentVersion!==undefined && suppliedContentVersion!==contentVersion)throw Error("Content version conflict");
    if(attemptId===undefined)attemptId=globalThis.crypto.randomUUID();
    if(!attemptId.trim())throw Error("Missing attempt");
    if(attemptId){
      const matches=records.filter(r=>r.attemptId===attemptId);
      const prior=matches[0];
      if(prior){
        if(matches.length!==1||prior.type!=="finalized"||prior.finalized===false||
           prior.lessonId!==lessonId||prior.trackId!==trackId||
           (prior.contentVersion!==undefined && prior.contentVersion!==contentVersion)||
           prior.completionId!=="practice/"+lessonId||![0,1].includes(Number(prior.credit))||
           typeof prior.credit!=="number"||prior.serverVerified!==false||prior.credentialAward!==false)
          throw Error("Attempt conflict");
        return {saved:true,credit:0,saveError:null};
      }
    }
    const historyHold = Array.isArray(envelope.credited_lessons) && envelope.credited_lessons.includes(lessonId)
      || Object.values(envelope.attempted??{}).some(a=>Array.isArray(a)&&a.includes(lessonId));
    const credit = historyHold || creditedLessonIds(records).has(lessonId) ? 0 : 1;
    const event: PracticeEvent = {
      type: "finalized",
      lessonId,
      trackId,
      credit,
      serverVerified: false,
      credentialAward: false,
      at: new Date().toISOString(),
    };
    const next: RawRecord = { ...envelope, events: [...records, {...event,attemptId,contentVersion,learnerKey:PRACTICE_STATE_KEY,scoredSimulationEligible:false,completionId:"practice/"+lessonId}] };
    if (legacy && !storedLegacy) next.legacy = legacy;
    if (!persistEnvelope(next)) {
      return {
        credit,
        saved: false,
        saveError:
          "Save unconfirmed. Retry this attempt to check its record.",
      };
    }
    return { credit, saved: true, saveError: null };
  } catch (err) {
    return {
      credit: 0,
      saved: false,
      saveError: `Save unconfirmed (${err instanceof Error ? err.message : "unknown error"}). Keep your answers open and retry.`,
    };
  }
}

/**
 * Total practice XP: the preserved legacy balance (counted once,
 * labeled legacy — it is history, not new credit) plus the event
 * credits (exactly 1 per credited lesson, 0 per replay).
 */
export function practiceXp(state: PracticeState): number {
  return (
    (state.legacy?.value ?? 0) +
    state.events.reduce((sum, e) => sum + (e.includedInHistory ? 0 : e.credit), 0)
  );
}

/** The legacy portion of the total, for honest labeling (0 if none). */
export function legacyXp(state: PracticeState): number {
  return state.legacy?.value ?? 0;
}

/** Lessons with at least one finalized attempt, by lessonId. */
export function finalizedLessons(state: PracticeState): Map<string, { credit: number; attempts: number }> {
  const map = new Map<string, { credit: number; attempts: number }>();
  for (const e of state.events) {
    const cur = map.get(e.lessonId) ?? { credit: 0, attempts: 0 };
    cur.credit += e.credit ?? 0;
    cur.attempts += 1;
    map.set(e.lessonId, cur);
  }
  return map;
}

export { EMPTY as EMPTY_PRACTICE_STATE };

export function availableLesson(lessonId:string,trackId?:string) {
  return (Object.hasOwn(registryJson.bodies,lessonId)||Object.hasOwn(supplemental.bodies,lessonId))
    && !holds.lessonBodies.some(q=>q.lessonId===lessonId)
    && registryJson.lessons.some(l=>l.lessonId===lessonId && (trackId===undefined||l.trackId===trackId));
}

// Read-only summary. Never infer course completion or readiness from an XP total.
export function academyPractice(state:PracticeState,trackId:string,orderedIds:string[]) {
  const eligible=[...new Set(orderedIds)].filter(id=>availableLesson(id,trackId));
  const visited=new Set(state.events.filter(e=>!e.trackId||e.trackId===trackId).map(e=>e.lessonId));
  const remaining=eligible.filter(id=>!visited.has(id));
  return {total:eligible.length,practised:eligible.length-remaining.length,next:remaining[0]??null};
}

export async function saveReaderAttempt(lessonId:string,trackId:string,attemptId:string):Promise<FinalizeResult>{
  try {
    if (!attemptId?.trim() || !trackId || !availableLesson(lessonId,trackId))
      throw Error("Invalid lesson or attempt.");
    const write=()=>finalizePracticeAttempt(lessonId,trackId,attemptId);
    return navigator.locks?await navigator.locks.request(PRACTICE_STATE_KEY,write):write();
  }catch{return {saved:false,credit:0,saveError:"Retry on this device."}}
}


// Feedback has no lesson completion semantics. Keep it outside the credit ledger.
export async function saveFeedback(scenarioId:string,attemptId:string):Promise<boolean> {
  if(!attemptId || !scenarioId) return false;
  function write() {
    // Only the existing Session 28A review surface supplies these bindings.
    const source=(window as Window & {scenarios?:{scenario_id:string;held?:boolean;track_id:string;lesson_codes:string[]}[]}).scenarios;
    const matches=source?.filter(s=>s.scenario_id===scenarioId);
    const scenario=matches?.[0];
    if(!attemptId.trim()||matches?.length!==1||!scenario||scenario.held||
       !scenario.track_id||!scenario.lesson_codes.length||
       !scenario.lesson_codes.every(id=>availableLesson(id,scenario.track_id)))return false;
    const {envelope,records}=readRawEnvelope();
    const existing=records.filter(r=>r.attemptId===attemptId);
    const prior=existing[0];
    if(prior) return existing.length===1&&prior.type==="scenario-feedback" && prior.scenarioId===scenarioId
      && prior.credit===0&&prior.serverVerified===false&&prior.credentialAward===false;
    return persistEnvelope({...envelope,events:[...records,{
      learnerKey:PRACTICE_STATE_KEY,scoredSimulationEligible:false,
      contentVersions:scenario.lesson_codes.map(boundVersion),
      type:"scenario-feedback", scenarioId,attemptId,at:new Date().toISOString(),
      credit:0,serverVerified:false,credentialAward:false
    }]});
  }
  try { return navigator.locks?await navigator.locks.request(PRACTICE_STATE_KEY,write):write(); }
  catch {return false;}
}

/**
 * Increment 10 — per-item practice detail for contextual remediation.
 *
 * A detail record is separate from the finalized credit event: it
 * records which bound practice items were answered and whether each
 * answer matched the bound key, so the remediation surface can point
 * back to the item's own bound rationale/citation and lesson. It
 * carries no score, grants no credit, and never upgrades the
 * practice event's serverVerified / credentialAward posture.
 * Details are idempotent by attemptId — a retry after a failed save
 * or a remount cannot create a second detail for the same attempt.
 */
export interface PracticeDetailItem {
  registryId: string;
  correct: boolean;
}

export interface PracticeDetail {
  attemptId: string;
  lessonId: string;
  trackId: string;
  at: string;
  items: PracticeDetailItem[];
  contentVersion?: string;
  serverVerified: false;
  credentialAward: false;
}

export interface PracticeDetailResult {
  saved: boolean;
  saveError: string | null;
}

function normalizePracticeDetails(records: RawRecord[]): PracticeDetail[] {
  const details: PracticeDetail[] = [];
  for (const r of records) {
    if (
      typeof r.attemptId !== "string" || r.attemptId.length === 0 ||
      typeof r.lessonId !== "string" || r.lessonId.length === 0 ||
      typeof r.trackId !== "string" || r.trackId.length === 0 ||
      !Array.isArray(r.items)
    ) continue;
    const items = r.items.flatMap((raw) => {
      if (!raw || typeof raw !== "object") return [];
      const item = raw as RawRecord;
      return typeof item.registryId === "string" && item.registryId.length > 0 && typeof item.correct === "boolean"
        ? [{ registryId: item.registryId, correct: item.correct }]
        : [];
    });
    details.push({
      attemptId: r.attemptId,
      lessonId: r.lessonId,
      trackId: r.trackId,
      at: typeof r.at === "string" ? r.at : "",
      items,
      ...(typeof r.contentVersion === "string" ? { contentVersion: r.contentVersion } : {}),
      serverVerified: false,
      credentialAward: false,
    });
  }
  return details;
}

export function loadPracticeDetails(): PracticeDetail[] {
  try {
    const { practiceDetails } = readRawEnvelope();
    return normalizePracticeDetails(practiceDetails);
  } catch {
    return [];
  }
}

export function recordPracticeDetail(detail: {
  attemptId: string;
  lessonId: string;
  trackId: string;
  items: PracticeDetailItem[];
  contentVersion?: string;
}): PracticeDetailResult {
  try {
    const canonicalTrack = registryJson.lessons.find((l) => l.lessonId === detail.lessonId)?.trackId;
    if (canonicalTrack === undefined || canonicalTrack !== detail.trackId) {
      return {
        saved: false,
        saveError:
          canonicalTrack === undefined
            ? `Unknown lesson identity '${detail.lessonId}' — the practice detail was not recorded.`
            : `Track '${detail.trackId}' does not match lesson ${detail.lessonId}'s canonical track '${canonicalTrack}' — the practice detail was not recorded.`,
      };
    }
    if (!detail.attemptId) {
      return { saved: false, saveError: "The practice detail has no attempt identity — it was not recorded." };
    }
    const { envelope, records, practiceDetails } = readRawEnvelope();
    const existing = normalizePracticeDetails(practiceDetails);
    if (existing.some((d) => d.attemptId === detail.attemptId && d.lessonId === detail.lessonId)) {
      return { saved: true, saveError: null };
    }
    const seen = new Set<string>();
    const items = detail.items.filter((item) => {
      if (!item.registryId || typeof item.correct !== "boolean" || seen.has(item.registryId)) return false;
      seen.add(item.registryId);
      return true;
    });
    const record: PracticeDetail = {
      attemptId: detail.attemptId,
      lessonId: detail.lessonId,
      trackId: detail.trackId,
      at: new Date().toISOString(),
      items,
      ...(detail.contentVersion ? { contentVersion: detail.contentVersion } : {}),
      serverVerified: false,
      credentialAward: false,
    };
    const next: RawRecord = {
      ...envelope,
      events: records,
      practiceDetails: [...practiceDetails, record as unknown as RawRecord],
    };
    if (!persistEnvelope(next)) {
      return {
        saved: false,
        saveError:
          "This device's storage refused the practice-detail write (unavailable or full). The remediation detail was not recorded.",
      };
    }
    return { saved: true, saveError: null };
  } catch (err) {
    return {
      saved: false,
      saveError: `The practice detail could not be saved on this device (${err instanceof Error ? err.message : "unknown error"}).`,
    };
  }
}

