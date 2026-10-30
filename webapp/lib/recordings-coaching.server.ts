import { supabaseConfigured } from "./auth.supabase";
import { anthropicKey, anthropicWorkspaceId } from "./tutor/config";
import {
  ACTIVE_COACHING_CRITERIA,
  FIXTURE_COACHING_CRITERIA,
  coachingTextBanned,
  type Coaching,
  type CoachingBlock,
  type CoachingCriteria,
  type CoachingNote,
} from "./recordings";
import { attachCoaching, getRecording } from "./recordings.server";
import type { RecordingRecord, SessionUser } from "./types";

/**
 * SERVER-ONLY oral-board coaching (AI Oral Board audio layer;
 * design §7) — the machinery, built under seat Reservation 2
 * (Oct 27, 2026): the grading criteria are ERIC'S RESERVED
 * APPROVAL (D-OB-2) BEFORE THEY OPERATE.
 *
 * The criteria live as a CONFIG/SEAM (lib/recordings.ts):
 * ACTIVE_COACHING_CRITERIA carries the PASSED set — Eric approved
 * the criteria at D-OB-2 (Oct 28, 2026) — and the engine operates
 * on it wherever this tree serves. generateCoaching answers the
 * honest "awaiting criteria" state only when NO criteria set
 * resolves, and in that state NOTHING is scored or coached in any
 * member-reachable path. The one other road to a criteria set is
 * the rig's fixture seam — PD_DEV_FIXTURE_CRITERIA=1 in DEV mode
 * only — which loads FIXTURE_COACHING_CRITERIA only when no passed
 * set is installed; its version string brands every block it
 * generates, it exists so the battery can prove the engine and
 * its fences, and it can never fire in a production configuration.
 *
 * THE FENCES, as implemented (cloned from the E5(b) resume
 * review's discipline, lib/career-review.server.ts):
 *  1. The panel grades the TRANSCRIPT, never the voice (GH-K4):
 *     no provider on any path receives audio — the only inputs
 *     are the member-corrected transcript and the question asked.
 *     No accent, pitch, pace, emotion, confidence, or personality
 *     signal is collected or graded, anywhere.
 *  2. Grounded in the passed criteria only, plus the member's own
 *     words. Every note about present content must quote the
 *     transcript VERBATIM — enforced after generation by
 *     validateCoachingNotes: a note whose quote is not a substring
 *     of the corrected transcript is dropped.
 *  3. The banned-language census (lib/recordings.ts) runs over
 *     every generated note: a note carrying a banned pattern is
 *     dropped. If an AI response loses more than half its notes
 *     to validation, the whole response is discarded and the
 *     deterministic findings are served instead, labeled with
 *     their real provider name.
 *  4. Coaching is commentary, never a verdict (charter C4): the
 *     output shape has no band, no score, no pass/fail, and no
 *     prediction — there is no field to hold one. It never
 *     re-scores a deterministic interview result and never feeds
 *     any other surface (§7.2).
 *  5. The member's words are never logged here (errors carry
 *     status codes and counts, never text) and are sent to a
 *     provider only on the member's explicit coaching request.
 *
 * PROVIDER DISCIPLINE (mirrors lib/career-review.server.ts):
 * production mode → Anthropic when ANTHROPIC_API_KEY is set, else
 * UNAVAILABLE — a fake review is never served to a real customer.
 * Dev mode → the deterministic provider, which generates findings
 * ONLY from locally computed transcript checks (traceable by
 * construction), unless RECORDING_COACHING_PROVIDER forces
 * anthropic with a key.
 */

/* The criteria seam ---------------------------------------------------------- */

/** The criteria set the engine may operate on right now: the
 *  passed set if one has been installed, else the fixture set
 *  under the dev fixture seam, else null (nothing operates). */
export function resolveActiveCriteria(): CoachingCriteria | null {
  if (ACTIVE_COACHING_CRITERIA) return ACTIVE_COACHING_CRITERIA;
  if (!supabaseConfigured() && process.env.PD_DEV_FIXTURE_CRITERIA === "1") {
    return FIXTURE_COACHING_CRITERIA;
  }
  return null;
}

export type CoachingProviderChoice = "anthropic" | "deterministic" | null;

export function coachingProviderChoice(): CoachingProviderChoice {
  if (supabaseConfigured()) {
    return anthropicKey() ? "anthropic" : null;
  }
  const forced = (process.env.RECORDING_COACHING_PROVIDER ?? "").toLowerCase();
  if (forced === "anthropic") return anthropicKey() ? "anthropic" : null;
  if (forced === "deterministic") return "deterministic";
  if (anthropicKey()) return "anthropic";
  return "deterministic";
}

export function coachingModel(): string {
  return process.env.RECORDING_COACHING_MODEL || "claude-haiku-5-5";
}

/* Deterministic transcript checks (the dev provider's ground truth) ----------- */

const STOPWORDS = new Set([
  "about", "above", "after", "again", "against", "being", "below", "between",
  "could", "doing", "during", "every", "first", "going", "have", "into",
  "just", "like", "more", "most", "other", "over", "same", "some", "such",
  "than", "that", "their", "them", "then", "there", "these", "they", "this",
  "those", "through", "under", "until", "very", "what", "when", "where",
  "which", "while", "with", "would", "your", "yours", "from", "were", "been",
  "will", "shall", "should", "once", "only", "also", "because", "before",
]);

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12 && s.length <= 400);
}

function contentWords(text: string): string[] {
  return [...new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9' -]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOPWORDS.has(w)),
  )];
}

const STAR_SIGNALS: Record<"situation" | "task" | "action" | "result", string[]> = {
  situation: ["when ", "while ", "during ", "there was", "we received", "on a call", "working at", "at my "],
  task: ["my job was", "i was responsible", "i needed to", "my task", "i had to", "assigned", "my role"],
  action: ["i decided", "i told", "i called", "i checked", "i went", "i started", "i asked", "i made sure", "so i "],
  result: ["result", "in the end", "ended up", "outcome", "learned", "since then", "resolved", "after that"],
};

export interface TranscriptFacts {
  wordCount: number;
  sentenceCount: number;
  starParts: Record<"situation" | "task" | "action" | "result", string | null>;
  questionOverlap: number; // 0..1 of the question's content words the answer uses
  anchorCount: number; // numbers / dates / years named — checkable specifics
}

/** Pure over (transcript, question): the same words always yield
 *  the same facts — the determinism the battery's fixture pair
 *  proves. Signals are content-structure markers in the member's
 *  WORDS; nothing here reads delivery, voice, or style. */
export function analyzeTranscript(transcript: string, questionPrompt: string): TranscriptFacts {
  const sentences = sentencesOf(transcript);
  const lower = ` ${transcript.toLowerCase()} `;
  const starParts = {
    situation: null as string | null,
    task: null as string | null,
    action: null as string | null,
    result: null as string | null,
  };
  (Object.keys(STAR_SIGNALS) as (keyof typeof STAR_SIGNALS)[]).forEach((part) => {
    const hit = sentences.find((s) =>
      STAR_SIGNALS[part].some((sig) => s.toLowerCase().includes(sig.trim())),
    );
    starParts[part] = hit ?? null;
  });
  const qWords = contentWords(questionPrompt);
  const aWords = new Set(contentWords(transcript));
  const overlap = qWords.length
    ? qWords.filter((w) => aWords.has(w)).length / qWords.length
    : 0;
  const anchors =
    (lower.match(/\b\d+\b/g) ?? []).length +
    (lower.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/g) ?? []).length;
  return {
    wordCount: transcript.split(/\s+/).filter(Boolean).length,
    sentenceCount: sentences.length,
    starParts,
    questionOverlap: overlap,
    anchorCount: anchors,
  };
}

/** The deterministic provider's findings: built ONLY from the
 *  locally computed facts above — every claim traceable to a
 *  check, every quote a verbatim sentence of the member's. */
export function deterministicCoaching(
  transcript: string,
  questionPrompt: string,
  criteria: CoachingCriteria,
): CoachingBlock[] {
  const facts = analyzeTranscript(transcript, questionPrompt);
  const blocks: CoachingBlock[] = [];
  for (const spec of criteria.blocks) {
    const notes: CoachingNote[] = [];
    if (spec.id === "star-completeness") {
      const parts = Object.entries(facts.starParts) as [string, string | null][];
      for (const [part, sentence] of parts) {
        if (sentence) {
          notes.push({
            kind: "strength",
            text: `Your ${part} is on the record, in your own words:`,
            quote: sentence,
          });
        } else {
          notes.push({
            kind: "fix",
            text: `No ${part} lands in this answer — the panel listens for all four STAR parts, and the ${part} is the one they cannot credit from what is here.`,
          });
        }
      }
    } else if (spec.id === "instruction-compliance-anchors") {
      if (facts.questionOverlap >= 0.25) {
        notes.push({
          kind: "strength",
          text: "The answer speaks the question's own terms — it answers the question that was asked.",
        });
      } else {
        notes.push({
          kind: "fix",
          text: "The answer barely touches the question's own terms — re-read the question and name its subject in your first two sentences.",
        });
      }
      if (facts.anchorCount > 0) {
        notes.push({
          kind: "strength",
          text: `The answer sets ${facts.anchorCount} checkable anchor${facts.anchorCount === 1 ? "" : "s"} (dates, numbers, named specifics) — anchors are what a panel can credit.`,
        });
      } else {
        notes.push({
          kind: "fix",
          text: "No anchors are set — no date, number, or named specific a panel could check. Add the dated facts your answer already owns.",
        });
      }
    } else if (spec.id === "consistency-own-record") {
      if (facts.anchorCount > 0) {
        notes.push({
          kind: "strength",
          text: "The specifics named here are the kind your application packet can be checked against — keep them identical everywhere you state them.",
        });
      } else {
        notes.push({
          kind: "fix",
          text: "Nothing in this answer can be checked against your record yet — the dated entries in your packet are the anchors to speak from.",
        });
      }
    }
    blocks.push({ blockId: spec.id, title: spec.title, notes });
  }
  return blocks;
}

/* Validation (the grounding + banned-language fences) ------------------------- */

/** Drop notes that fail the fences: a quote that is not a verbatim
 *  substring of the corrected transcript, or text carrying a
 *  banned pattern. Returns what survives and the drop count —
 *  the dropped TEXT is never stored or logged (career pattern). */
export function validateCoachingNotes(
  blocks: CoachingBlock[],
  transcript: string,
): { blocks: CoachingBlock[]; dropped: number } {
  let dropped = 0;
  const out: CoachingBlock[] = [];
  for (const block of blocks) {
    const notes: CoachingNote[] = [];
    for (const note of block.notes) {
      if (coachingTextBanned(note.text)) {
        dropped++;
        continue;
      }
      if (note.quote !== undefined && !transcript.includes(note.quote)) {
        dropped++;
        continue;
      }
      notes.push(note);
    }
    out.push({ ...block, notes });
  }
  return { blocks: out, dropped };
}

function noteCount(blocks: CoachingBlock[]): number {
  return blocks.reduce((n, b) => n + b.notes.length, 0);
}

/* The Anthropic provider ------------------------------------------------------- */

async function anthropicCoaching(
  transcript: string,
  questionPrompt: string,
  criteria: CoachingCriteria,
): Promise<CoachingBlock[] | null> {
  const key = anthropicKey();
  if (!key) return null;
  const workspaceId = anthropicWorkspaceId();
  const rubric = criteria.blocks
    .map((b, i) => `${i + 1}. [${b.id}] ${b.title} — ${b.lookFor}`)
    .join("\n");
  const system = `You are the oral-board practice coach for The Prevention Desk, coaching a fire-service candidate on their own practice answer. You read ONLY the words of the answer — never the voice. You coach against the published criteria below and nothing else.

THE CRITERIA (the only standard you may apply):
${rubric}

RULES YOU MUST FOLLOW:
- Comment only on the member's transcript, which follows. Quote their exact words as evidence for every claim about content that is present.
- Never comment on accent, pitch, pace, emotion, confidence, personality, or delivery — you have no access to them and they are never scored.
- No scores, no bands, no verdicts, no predictions about any real process. Coaching only: what the criteria ask for, what their words show, what to fix or keep.
- Frame every note as coaching. At most 3 notes per block.

OUTPUT: reply with ONLY a JSON array. Each element: {"blockId": one of the criteria ids above, "notes": [{"kind": "strength" or "fix", "text": one or two sentences, "quote": an exact substring of the transcript (required for notes about present content)}]}. No other text.`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        ...(workspaceId ? { "anthropic-workspace-id": workspaceId } : {}),
      },
      body: JSON.stringify({
        model: coachingModel(),
        max_tokens: 1500,
        system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
        messages: [
          {
            role: "user",
            content: `THE QUESTION ASKED:\n${questionPrompt}\n\nTHE MEMBER'S CORRECTED TRANSCRIPT:\n${transcript.slice(0, 20000)}`,
          },
        ],
      }),
    });
    if (!res.ok) {
      console.error(`[recordings-coaching] anthropic responded ${res.status} — coaching falls back to deterministic findings.`);
      return null;
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? [])
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("\n")
      .trim();
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start < 0 || end <= start) return null;
    const parsed = JSON.parse(text.slice(start, end + 1)) as unknown;
    if (!Array.isArray(parsed)) return null;
    const byId = new Map(criteria.blocks.map((b) => [b.id, b]));
    const blocks: CoachingBlock[] = [];
    for (const raw of parsed) {
      if (typeof raw !== "object" || raw === null) continue;
      const r = raw as Record<string, unknown>;
      const spec = byId.get(String(r.blockId ?? ""));
      if (!spec || !Array.isArray(r.notes)) continue;
      const notes: CoachingNote[] = r.notes
        .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
        .slice(0, 3)
        .map((x) => ({
          kind: x.kind === "strength" ? ("strength" as const) : ("fix" as const),
          text: String(x.text ?? ""),
          quote: typeof x.quote === "string" ? x.quote : undefined,
        }));
      blocks.push({ blockId: spec.id, title: spec.title, notes });
    }
    return blocks.length ? blocks : null;
  } catch (e) {
    console.error(
      `[recordings-coaching] anthropic call failed (${e instanceof Error ? e.name : "unknown"}) — coaching falls back to deterministic findings.`,
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/* Generation ------------------------------------------------------------------- */

export type CoachingOutcome =
  | { state: "generated"; coaching: Coaching }
  | { state: "awaiting_criteria" }
  | { state: "no_transcript" }
  | { state: "unavailable" }
  | { state: "missing" };

/**
 * Generate coaching for one of the member's own recordings, on
 * their explicit request. The gates run in order: criteria (the
 * D-OB-2 seam) → the recording is theirs → a corrected transcript
 * exists (a playback-only recording carries no coaching, §2 step
 * 6 — declining is a posture, never a penalty) → a provider may
 * serve. The result is attached to the recording's own view and
 * nowhere else (§7.2).
 */
export async function generateCoaching(
  user: SessionUser,
  recordingId: string,
): Promise<CoachingOutcome> {
  const criteria = resolveActiveCriteria();
  if (!criteria) return { state: "awaiting_criteria" };

  const recording: RecordingRecord | null = await getRecording(user, recordingId);
  if (!recording) return { state: "missing" };
  if (recording.transcriptState !== "corrected" || !recording.transcriptText) {
    return { state: "no_transcript" };
  }
  const transcript = recording.transcriptText;
  const question = recording.questionPrompt ?? "";

  const choice = coachingProviderChoice();
  if (choice === null) return { state: "unavailable" };

  let provider = "deterministic-rubric";
  let blocks = deterministicCoaching(transcript, question, criteria);
  if (choice === "anthropic") {
    const raw = await anthropicCoaching(transcript, question, criteria);
    if (raw && noteCount(raw) > 0) {
      const validated = validateCoachingNotes(raw, transcript);
      if (noteCount(validated.blocks) === 0 || validated.dropped > noteCount(validated.blocks)) {
        console.error(
          `[recordings-coaching] anthropic output discarded by validation (${validated.dropped} dropped) — deterministic findings served.`,
        );
      } else {
        blocks = validated.blocks;
        provider = `anthropic:${coachingModel()}`;
      }
    }
  } else {
    // The deterministic path passes through the same validation —
    // one fence implementation, exercised by every provider.
    blocks = validateCoachingNotes(blocks, transcript).blocks;
  }

  const coaching: Coaching = {
    label: "AI coaching",
    provider,
    criteriaVersion: criteria.version,
    generatedAt: new Date().toISOString(),
    blocks,
    listenFor: [...criteria.listenFor],
  };
  const attached = await attachCoaching(user, recordingId, coaching);
  if (!attached) return { state: "missing" };
  return { state: "generated", coaching };
}
