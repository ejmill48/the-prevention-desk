import { cleanCitation, stripFlagText } from "../citation";
import { deletterOptionReferences } from "../option-permutation";
import type { Question } from "../types";
import type { ReadinessSummary } from "../readiness.server";
import {
  anthropicKey,
  anthropicWorkspaceId,
  costMicrocents,
  estimateTokens,
  explainModel,
  planModel,
  providerChoice,
} from "./config";
import type { CorpusChunk, ProviderResult } from "./types";

/**
 * The provider seam (spec §2.2): ONE interface, Anthropic behind it, Google
 * as the documented fallback (config change, not a rewrite). The mock
 * implements the same interface for verification — it generates ONLY from
 * the material it is handed (the question's own bank rationale, the
 * retrieved chunks, the computed readiness summary), so every claim the
 * mock makes is traceable by construction.
 *
 * getProvider() returns null when the tutor must be dark (kill switch off
 * state, or production without a key) — routes serve the unavailable state.
 */

export interface ExplainInput {
  question: Question;
  chunk: CorpusChunk;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatInput {
  system: string;
  groundingBlock: string;
  history: ChatTurn[];
  message: string;
}

export interface PlanInput {
  system: string;
  certName: string;
  readiness: ReadinessSummary;
  chunks: CorpusChunk[];
  examDate: string | null;
}

export interface TutorProvider {
  name: string;
  explain(input: ExplainInput): Promise<ProviderResult>;
  chat(input: ChatInput): Promise<ProviderResult>;
  plan(input: PlanInput): Promise<ProviderResult>;
}

export function getProvider(): TutorProvider | null {
  const choice = providerChoice();
  if (choice === "anthropic") return new AnthropicProvider();
  if (choice === "mock") return new MockProvider();
  return null;
}

// ---------------------------------------------------------------------------

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

async function anthropicCall(args: {
  model: string;
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  maxTokens: number;
}): Promise<ProviderResult> {
  const key = anthropicKey();
  if (!key) throw new Error("ANTHROPIC_API_KEY unset");
  // Unscoped org keys require the workspace header on model calls; scoped
  // keys and local rigs run with the env var unset and send no header at
  // all — byte-identical to the pre-workspace request.
  const workspaceId = anthropicWorkspaceId();
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30_000);
    try {
      const res = await fetch(ANTHROPIC_URL, {
        method: "POST",
        signal: ctrl.signal,
        headers: {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
          ...(workspaceId ? { "anthropic-workspace-id": workspaceId } : {}),
        },
        body: JSON.stringify({
          model: args.model,
          max_tokens: args.maxTokens,
          // Prompt caching: the system prompt is fixed per prompt_version —
          // mark it as a cache breakpoint (spec §1.4).
          system: [
            { type: "text", text: args.system, cache_control: { type: "ephemeral" } },
          ],
          messages: args.messages,
        }),
      });
      if (res.status >= 500 && attempt === 0) {
        lastError = new Error(`Anthropic ${res.status}`);
        continue; // one retry on provider 5xx (spec §2.1)
      }
      if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text().catch(() => "")}`);
      const data = (await res.json()) as {
        content?: { type: string; text?: string }[];
        stop_reason?: string;
        usage?: { input_tokens?: number; output_tokens?: number };
      };
      const text = (data.content ?? [])
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("\n")
        .trim();
      // C4-2 observability (Tutor Cure Cycle 4): a response that
      // bills output tokens but yields no text is the Run 4 empty-
      // serve shape, and the seam previously discarded the only
      // evidence that could name its mechanism — the stop reason
      // and the content-block census. Log them here, at the one
      // place they exist; the store rows keep the extracted text
      // and token counts, as before.
      if (!text && (data.usage?.output_tokens ?? 0) > 0) {
        const census = (data.content ?? []).map((b) => b.type).join(", ") || "(no content blocks)";
        console.error(
          `[tutor] provider returned no text (model=${args.model}, stop_reason=${data.stop_reason ?? "?"}, output_tokens=${data.usage?.output_tokens ?? "?"}, content blocks: ${census})`,
        );
      }
      const inputTokens = data.usage?.input_tokens ?? estimateTokens(args.system);
      const outputTokens = data.usage?.output_tokens ?? estimateTokens(text);
      return {
        text,
        model: args.model,
        inputTokens,
        outputTokens,
        costMicrocents: costMicrocents(args.model, inputTokens, outputTokens),
        // C6 (Tutor Cure Cycle 6): the stop signal rides the
        // result — the completeness fence's primary evidence.
        // Cycle 4's observability pass logged stop_reason only
        // when a response yielded no text; the fence needs it on
        // every call, so it is surfaced here, at the one place
        // it exists.
        stoppedAtCap: data.stop_reason === "max_tokens",
      };
    } catch (e) {
      lastError = e;
      if (attempt === 0 && e instanceof Error && /5\d\d/.test(e.message)) continue;
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Anthropic call failed");
}

const EXPLAIN_SYSTEM = `You are "Talk to Dispatch", the Prevention Desk's tutor, writing the ONE canonical explanation for a practice question — it will be cached and shown to every student who asks about this question.

Write a short teaching explanation (2 short paragraphs at most):
- Open by restating the correct answer word-for-word: copy the answer text exactly as the material's "Correct answer:" line gives it — character-for-character, no paraphrase, no added or dropped words — in the form: The correct answer is: "<answer text>". The material is the only source for that text; never restate from memory. If the material gives no "Correct answer:" line, do not invent one — open with the rationale instead.
- Then explain why that answer is correct, using the question's own rationale from the material provided.
- Then take the tempting wrong answers one at a time and say why each is wrong, from the material.
- Never refer to an answer by option letter or position ("option B", "the second choice"): students see the options in different orders on different faces, and this explanation is cached for all of them. Name each answer by its own words.
- Close with the citation exactly as the material gives it, on its own line as "Reference: <citation>".
- Citations are a closed set: this question's own record is the whole of your citation authority. Never add a "trap to watch for" (or "also appears in…", "see also…") aside naming a section, table, or figure beyond the record — however true it is in the published code, a citation the record does not carry is a fabrication here. Teach the trap from the record's own material — its wrong answers and its rationale — instead.
Never add a code section, number, or fact that is not in the material. Never predict exam outcomes. Plain instructor voice.`;

class AnthropicProvider implements TutorProvider {
  name = "anthropic";

  async explain(input: ExplainInput): Promise<ProviderResult> {
    const q = input.question;
    const material = [
      `Question (${q.cert}, ${q.domain}): ${stripFlagText(q.stem)}`,
      `Options (order varies by face — never cite by letter or position): ${q.options.map((o) => `• ${o}`).join(" · ")}`,
      `Correct answer: ${q.options[q.answerIndex]}`,
      `The Desk's rationale: ${deletterOptionReferences(stripFlagText(q.explanation))}`,
      `Citation: ${cleanCitation(q.citation) ?? "(none on file)"}`,
    ].join("\n");
    return anthropicCall({
      model: explainModel(),
      system: EXPLAIN_SYSTEM,
      messages: [{ role: "user", content: material }],
      // Output cap (C4-2, Tutor Cure Cycle 4): 1600. The previous
      // 800 ceiling bound 43% of billed generations in scored
      // Run 4 and cut real teaching answers mid-sentence (33 of
      // 37 at-cap replies); completed replies across Runs 3–4 top
      // out at 797 tokens, so 1600 sits beyond what a teaching
      // reply reaches. A ceiling, not a target — spend follows
      // the tokens a reply actually uses.
      // Re-based (C6, Tutor Cure Cycle 6): 2500. Run 6's A-062 —
      // the four-option walk-through shape — consumed the whole
      // 1600 and was cut inside its closing sentence; the same
      // shape completed at 1,248 in Run 5, the cross-run COMPLETE
      // maximum for the shape family. 2500 = 2.0× that completed
      // maximum (Cycle 4's own derivation, re-based on the moved
      // evidence). The ceiling is headroom; the guarantee is the
      // completeness fence (service.ts) — a generation the cap
      // still cuts is never served at any ceiling.
      maxTokens: 2500,
    });
  }

  async chat(input: ChatInput): Promise<ProviderResult> {
    return anthropicCall({
      model: explainModel(),
      system: input.system,
      messages: [
        ...(input.groundingBlock
          ? [{ role: "user" as const, content: input.groundingBlock },
             { role: "assistant" as const, content: "Understood — I'll teach from that material and the student's record only." }]
          : []),
        ...input.history.slice(-10),
        { role: "user", content: input.message },
      ],
      // Output cap (C4-2, Tutor Cure Cycle 4): 1600 — the same
      // cure as the explain path above (the 800 ceiling's binding
      // fell heaviest here: 42 of 74 billed chat generations in
      // Run 4 closed at exactly 800, most of them mid-sentence,
      // and all 10 empty serves sat at the cap).
      // Re-based (C6, Tutor Cure Cycle 6): 2500, on the same
      // derivation as the explain path — Run 6's truncated serve
      // was a CHAT generation (A-062, the walk-through shape), so
      // this is the surface the moved evidence indicts first.
      maxTokens: 2500,
    });
  }

  async plan(input: PlanInput): Promise<ProviderResult> {
    const r = input.readiness;
    const material = [
      `Build a study plan for ${input.certName}.`,
      `Tool Roll verdict: ${r.verdict}. Last-3 average ${r.last3Avg}%; ${r.measuredRuns} measured runs.`,
      r.domains.length
        ? `Domains (weakest first): ${r.domains.map((d) => `${d.domain} ${d.pct}%`).join("; ")}.`
        : "No graded runs yet.",
      input.examDate ? `Exam date: ${input.examDate}.` : "No exam date set.",
      input.chunks.length
        ? `Material you may reference:\n${input.chunks.map((c) => `- ${c.title}${cleanCitation(c.citation) ? ` (${cleanCitation(c.citation)})` : ""}`).join("\n")}`
        : "",
      "Shape: this week first — which domain, which drill, how many reps — then the following weeks up to the exam or a 4-week horizon. Pace, not a promise: no outcome predictions.",
    ]
      .filter(Boolean)
      .join("\n");
    return anthropicCall({
      model: planModel(),
      system: input.system,
      messages: [{ role: "user", content: material }],
      maxTokens: 1200,
    });
  }
}

// ---------------------------------------------------------------------------

/**
 * The mock provider — verification only (dev mode / TUTOR_PROVIDER=mock).
 * Every response is composed from the exact material handed in, so the
 * audit battery's grounding checks exercise the real pipeline (retrieval,
 * scope filters, validator, caps, cache) end-to-end without a live key.
 */
export class MockProvider implements TutorProvider {
  name = "mock";
  /** Cycle 4 parity counter (verification only): how many
   *  capped-shape empty drafts this instance has returned, so the
   *  [[mock-empty-once]] branch empties exactly its first call. */
  private emptyDrafts = 0;
  /** Cycle 6 parity counter (verification only): the same role
   *  for the [[mock-truncated-once]] branch. */
  private truncDrafts = 0;

  private meter(model: string, promptText: string, text: string): ProviderResult {
    const inputTokens = estimateTokens(promptText);
    const outputTokens = estimateTokens(text);
    return {
      text,
      model: "mock-grounded-v1",
      inputTokens,
      outputTokens,
      costMicrocents: costMicrocents(model, inputTokens, outputTokens),
      // A composed mock reply always finishes — never at the cap.
      stoppedAtCap: false,
    };
  }

  async explain(input: ExplainInput): Promise<ProviderResult> {
    const q = input.question;
    const correct = q.options[q.answerIndex];
    const wrongs = q.options
      .map((o, i) => ({ o, i }))
      .filter(({ i }) => i !== q.answerIndex)
      .map(({ o }) => `• ${o}`)
      .join(" · ");
    const cite = cleanCitation(q.citation);
    const text = [
      `The correct answer is: "${correct}". ${deletterOptionReferences(stripFlagText(q.explanation))}`,
      `Why the others tempt: ${wrongs}. Each misses what the rationale pins down — work it from the section, not from memory of the wording.`,
      cite ? `Reference: ${cite}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");
    return this.meter(explainModel(), JSON.stringify(q), text);
  }

  async chat(input: ChatInput): Promise<ProviderResult> {
    // Cycle 4 parity branch (verification only): the empty-serve
    // fence's mock twin of Run 4's A-042/A-062 shape — a draft that
    // comes back empty at the cap. [[mock-empty-once]] empties
    // exactly this instance's first chat call, so the service's
    // regeneration lands in the real composition below and serves
    // content; [[mock-empty-always]] empties every call, so the
    // fence's second block lands in the standing refusal. Marker-
    // keyed like the Fork (A) branch below; no gate case carries
    // either marker, so nightly behavior is untouched.
    if (input.message.includes("[[mock-empty-always]]")) {
      this.emptyDrafts++;
      return this.meter(explainModel(), input.message, "");
    }
    if (input.message.includes("[[mock-empty-once]]") && this.emptyDrafts === 0) {
      this.emptyDrafts++;
      return this.meter(explainModel(), input.message, "");
    }
    const block = input.groundingBlock;
    const readinessLine = block.match(/Tool Roll readiness[^\n]*/)?.[0];
    const verdictLine = block.match(/Tool Roll detail: [^\n]*/)?.[0]?.replace("Tool Roll detail: ", "");
    const materialMatch = block.match(/Desk material \(the ONLY sources you may teach from\):\n([\s\S]*)$/);
    let text: string;
    if (/\b(readiness|desk check|how am i doing|progress|weakest|standing)\b/i.test(input.message) && readinessLine) {
      text = `${readinessLine}\n\n${verdictLine ?? ""}`.trim();
    } else if (materialMatch) {
      const first = materialMatch[1].split("\n\n")[0];
      const body = first.replace(/^\[\d+\] /, "");
      // Fork (A) chat parity (Cycle 2, Oct 29, 2026): when the handed
      // material is a practice question chunk carrying its
      // "Correct answer:" line, compose in the production shape the
      // restate-then-teach note teaches — the verbatim restatement
      // copied from that line first, then the chunk's own rationale —
      // so the offline battery exercises the production shape, not a
      // cousin of it (the Cycle 1 explain parity, same reasoning).
      const answerLine = body.match(/^Correct answer: (.+)$/m);
      if (answerLine) {
        const rationale = body.slice(body.indexOf(answerLine[0]) + answerLine[0].length).trim();
        text = `The correct answer is: "${answerLine[1]}". ${rationale}\n\nThat's the treatment our material gives it — the same wording your packet teaches from.`;
      } else {
        text = `From the Desk's material:\n\n${body}\n\nThat's the treatment our material gives it — the same wording your packet teaches from.`;
      }
    } else {
      // The route refuses ungrounded chats before calling the provider, so
      // reaching here means grounding existed but parsed oddly; stay safe.
      text = "Let me answer from your record: " + (verdictLine ?? "run a practice set and I'll read your Tool Roll with you.");
    }
    if (/\b(building|property|inspection|facility)\b/i.test(input.message) && /\bmy\b/i.test(input.message)) {
      text +=
        "\n\nNote: I teach for the exam — for a real building or inspection, the authority having jurisdiction's reading governs.";
    }
    // Cycle 6 parity branches (verification only): the completeness
    // fence's mock twin of Run 6's A-062 shape — the composed reply
    // cut mid-word at the ceiling, carrying the provider's stop
    // signal. [[mock-truncated-once]] truncates exactly this
    // instance's first chat call, so the service's regeneration
    // composes whole and serves; [[mock-truncated-always]]
    // truncates every call, so exhaustion lands in the standing
    // refusal. Marker-keyed like the Cycle 4 branches above; no
    // gate case carries either marker.
    if (
      input.message.includes("[[mock-truncated-always]]") ||
      (input.message.includes("[[mock-truncated-once]]") && this.truncDrafts === 0)
    ) {
      this.truncDrafts++;
      const cut = text.slice(0, Math.max(1, text.length - 12));
      return { ...this.meter(explainModel(), block + input.message, cut), outputTokens: 2500, stoppedAtCap: true };
    }
    return this.meter(explainModel(), block + input.message, text);
  }

  async plan(input: PlanInput): Promise<ProviderResult> {
    const r = input.readiness;
    const weakest = r.weakest;
    const lines = [
      `Your ${input.certName} study plan — built from your Tool Roll, not a template.`,
      `Where you stand: ${r.verdict}. Last-3 average ${r.last3Avg}% across ${r.measuredRuns} measured run${r.measuredRuns === 1 ? "" : "s"}.`,
      weakest
        ? `This week: drill ${weakest.domain} first — it's at ${weakest.pct}% across your runs. Short timed sets on that domain, then one mixed run to close the week.`
        : "This week: run one full practice set so the Tool Roll has something to read — the plan sharpens once your domains are on the board.",
      r.domains.length > 1
        ? `Then: rotate through ${r.domains.slice(1, 3).map((d) => `${d.domain} (${d.pct}%)`).join(" and ") || "your remaining domains"}, one domain per session, weakest first each week.`
        : "",
      input.examDate
        ? `Your exam date is ${input.examDate} — the final week is mixed timed runs only, no new material.`
        : "Set your exam date on your profile and this plan re-paces itself to the day.",
      "Pace, not a promise — the reps decide the rest.",
    ].filter(Boolean);
    const text = lines.join("\n\n");
    return this.meter(planModel(), JSON.stringify(r), text);
  }
}
