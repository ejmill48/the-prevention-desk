/**
 * TEI (technology-enhanced item) engine core — the pure, shared half of
 * the practice engine's multi-select ("multi") and ordering ("order")
 * formats. Zero runtime imports on purpose: the server grader
 * (lib/grading.ts), the client grader (components/QuizEngine.tsx), and
 * the audit battery (scripts/tei-audit.mjs, which imports this file
 * directly under Node's type stripping) all run THIS code, so the
 * scoring rule exists in exactly one place.
 *
 * SCORING RULE — all-or-nothing per item, for both new formats:
 *  - multi: correct iff the student's selected set EQUALS the key set —
 *    every required option selected, no extras. A missing or extra
 *    selection scores the item wrong; there is no partial credit.
 *  - order: correct iff the student's sequence EQUALS the key sequence,
 *    position for position.
 *  - single: unchanged — the chosen index equals answerIndex.
 *  - unanswered (no pick / empty selection / no sequence) is wrong.
 *
 * Why all-or-nothing: it is the conservative read, and the Desk's
 * readiness math (Tool Roll verdicts, the Timed Run's scaled-75 readout)
 * is built on binary items — a partially-correct item would inflate the
 * pace signal the brand promises to keep honest ("pace, not a promise").
 * It also matches the pass rules the shipped samples already use. The
 * student-facing controls state the rule before the student answers.
 *
 * INDEX SPACE: everything here works in ORIGINAL bank option indices.
 * The per-run shuffle (lib/quizrun.ts) is presentation-only; QuizEngine
 * translates displayed positions to bank indices at the boundary, so a
 * TEI answer crosses the wire in the same index space as a single pick.
 *
 * KEY SAFETY: the key for a TEI item lives only in `answerIndices` /
 * `correctOrder` on the server-side Question. PublicQuestion (lib/types)
 * has no key fields at all, so no projection of a question can leak one;
 * the audit battery proves a forged client payload cannot extract a key
 * from /api/grade either (the review reveals keys only AFTER grading,
 * under the same entitlement gate as single-answer review).
 */
export function questionType(q) {
    return q.type ?? "single";
}
function isInt(v) {
    return typeof v === "number" && Number.isInteger(v);
}
function inRange(v, count) {
    return v >= 0 && v < count;
}
/**
 * Schema validation for one bank record. Returns null when valid, else a
 * human-readable error. Rules:
 *  - every type: at least 2 options;
 *  - single (type absent or "single"): answerIndex is an in-range integer
 *    and NEITHER TEI key field is present;
 *  - multi: answerIndices is a non-empty set of unique in-range integers,
 *    answerIndex is the -1 sentinel, correctOrder absent;
 *  - order: correctOrder is a permutation of every option index,
 *    answerIndex is the -1 sentinel, answerIndices absent.
 */
export function validateQuestion(q) {
    const type = questionType(q);
    const n = q.options?.length ?? 0;
    if (!Array.isArray(q.options) || n < 2)
        return "options must list at least 2 entries";
    if (type === "single") {
        if (!isInt(q.answerIndex) || !inRange(q.answerIndex, n)) {
            return "single: answerIndex must be an in-range integer";
        }
        if (q.answerIndices !== undefined)
            return "single: answerIndices must be absent";
        if (q.correctOrder !== undefined)
            return "single: correctOrder must be absent";
        return null;
    }
    if (q.answerIndex !== -1)
        return `${type}: answerIndex must be the -1 sentinel`;
    if (type === "multi") {
        if (q.correctOrder !== undefined)
            return "multi: correctOrder must be absent";
        const key = q.answerIndices;
        if (!Array.isArray(key) || key.length === 0)
            return "multi: answerIndices must be a non-empty array";
        if (key.length > n)
            return "multi: answerIndices cannot exceed the option count";
        const seen = new Set();
        for (const v of key) {
            if (!isInt(v) || !inRange(v, n))
                return "multi: answerIndices entries must be in-range integers";
            if (seen.has(v))
                return "multi: answerIndices must be unique";
            seen.add(v);
        }
        return null;
    }
    // order
    if (q.answerIndices !== undefined)
        return "order: answerIndices must be absent";
    const key = q.correctOrder;
    if (!Array.isArray(key) || key.length !== n) {
        return "order: correctOrder must be a permutation of all option indices";
    }
    const seen = new Set();
    for (const v of key) {
        if (!isInt(v) || !inRange(v, n))
            return "order: correctOrder entries must be in-range integers";
        if (seen.has(v))
            return "order: correctOrder must not repeat an index";
        seen.add(v);
    }
    return null;
}
/** The key as an index list: [answerIndex] for single, the set for multi,
 *  the sequence for order. Server-side only — never serialize to a client
 *  before grading. */
export function keyIndices(q) {
    const type = questionType(q);
    if (type === "multi")
        return [...(q.answerIndices ?? [])];
    if (type === "order")
        return [...(q.correctOrder ?? [])];
    return [q.answerIndex];
}
/**
 * Clean one raw wire answer entry into an AnswerInput. The wire is never
 * trusted: non-integer values are dropped, arrays are de-duplicated
 * (selected only — a sequence keeps its positions, duplicates and all,
 * and simply grades wrong) and length-capped so a forged payload cannot
 * make grading cost scale with its size. Out-of-range integers are kept
 * (they can only make the answer wrong, never right, and persisting what
 * the student actually submitted keeps the attempt record honest).
 * Returns null when the entry has no usable questionId.
 */
export function sanitizeAnswerInput(raw) {
    if (typeof raw !== "object" || raw === null)
        return null;
    const entry = raw;
    if (typeof entry.questionId !== "string")
        return null;
    const out = {
        questionId: entry.questionId,
        chosen: isInt(entry.chosen) ? entry.chosen : null,
    };
    if (Array.isArray(entry.selected)) {
        const seen = new Set();
        const selected = [];
        for (const v of entry.selected) {
            if (isInt(v) && !seen.has(v)) {
                seen.add(v);
                selected.push(v);
            }
            if (selected.length >= 16)
                break;
        }
        out.selected = selected;
    }
    if (Array.isArray(entry.order)) {
        const order = [];
        for (const v of entry.order) {
            if (isInt(v))
                order.push(v);
            if (order.length >= 16)
                break;
        }
        out.order = order;
    }
    return out;
}
function setsEqual(a, b) {
    if (a.length !== b.length)
        return false;
    const sa = new Set(a);
    return b.every((v) => sa.has(v));
}
function sequencesEqual(a, b) {
    return a.length === b.length && a.every((v, i) => v === b[i]);
}
/** Did the student answer this item at all? (An order item with an empty
 *  sequence counts as unanswered; a presented arrangement is never empty.) */
export function isAnswered(q, input) {
    if (!input)
        return false;
    const type = questionType(q);
    if (type === "multi")
        return Array.isArray(input.selected) && input.selected.length > 0;
    if (type === "order")
        return Array.isArray(input.order) && input.order.length > 0;
    return input.chosen !== null && input.chosen !== undefined;
}
/** The all-or-nothing correctness check, per the rule documented above. */
export function isCorrectAnswer(q, input) {
    if (!isAnswered(q, input))
        return false;
    const type = questionType(q);
    if (type === "multi")
        return setsEqual(input.selected, q.answerIndices ?? []);
    if (type === "order")
        return sequencesEqual(input.order, q.correctOrder ?? []);
    return input.chosen === q.answerIndex;
}
/**
 * Grade one question into its review item. For single-answer items the
 * returned object is EXACTLY the pre-TEI shape ({questionId, chosen,
 * correctIndex, correct, explanation, citation}) — the byte-identical
 * contract the grade responses are regression-tested against. TEI items
 * additionally carry `type`, the student's submitted shape, and the key.
 * `citation` is passed through RAW here; callers apply cleanCitation()
 * (both existing callers already do).
 */
export function gradeQuestionAnswer(q, input) {
    const type = questionType(q);
    const correct = isCorrectAnswer(q, input);
    if (type === "single") {
        return {
            questionId: q.id,
            chosen: input?.chosen ?? null,
            correctIndex: q.answerIndex,
            correct,
            explanation: q.explanation,
            citation: q.citation,
        };
    }
    if (type === "multi") {
        return {
            questionId: q.id,
            chosen: null,
            correctIndex: -1,
            correct,
            explanation: q.explanation,
            citation: q.citation,
            type,
            selected: input?.selected ? [...input.selected] : [],
            correctIndices: [...(q.answerIndices ?? [])],
        };
    }
    return {
        questionId: q.id,
        chosen: null,
        correctIndex: -1,
        correct,
        explanation: q.explanation,
        citation: q.citation,
        type,
        order: input?.order ? [...input.order] : [],
        correctOrder: [...(q.correctOrder ?? [])],
    };
}
