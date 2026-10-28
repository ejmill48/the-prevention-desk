/** mulberry32 — small deterministic PRNG; same seed, same stream. */
export function seededRandom(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
/** Fisher–Yates over index positions, driven by the supplied stream. */
function shuffledIndices(length, random) {
    const idx = Array.from({ length }, (_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        const tmp = idx[i];
        idx[i] = idx[j];
        idx[j] = tmp;
    }
    return idx;
}
/**
 * Build one shuffled run from a public question set. Question order is
 * permuted, and each question's options are permuted independently.
 * The input array and its questions are not mutated.
 */
export function buildShuffledRun(questions, seed) {
    const random = seededRandom(seed);
    const questionOrder = shuffledIndices(questions.length, random);
    const optionPerms = {};
    const shuffled = questionOrder.map((qi) => {
        const q = questions[qi];
        const perm = shuffledIndices(q.options.length, random);
        optionPerms[q.id] = perm;
        return { ...q, options: perm.map((oi) => q.options[oi]) };
    });
    return { questions: shuffled, optionPerms };
}
/** A fresh run seed (server, request time). */
export function newRunSeed() {
    return Math.floor(Math.random() * 0x7fffffff);
}
