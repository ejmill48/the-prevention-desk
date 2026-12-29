export const BANK_REVIEWS = {
    emt: {
        date: "2026-10-17",
        event: "Founder's accuracy pass — the full Wave 2 bank approved as drafted, every TEI key read and passed",
        record: "hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md",
    },
    ff1: {
        date: "2026-10-17",
        event: "Founder's accuracy pass — the full Wave 2 bank approved as drafted, flags adjudicated item by item",
        record: "hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md",
    },
    fi2: {
        date: "2026-10-18",
        event: "SME citation review — pinpoint citations drafted item by item and integrated under the founder's delegation",
        record: "hidden_files/Recommendations Execution - Results - 2026-10-18.md",
    },
    fi1: {
        date: "2026-10-17",
        event: "SME lane review — Grand Consensus Audit (citations spot-checked, claims census)",
        record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L7)",
    },
    ff2: {
        date: "2026-10-17",
        event: "SME lane review — Grand Consensus Audit (citations spot-checked, full-bank fidelity verified)",
        record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L6)",
    },
    cfi: {
        date: "2026-10-17",
        event: "SME lane review — Grand Consensus Audit (NFPA CFI / CFI-I lane)",
        record: "hidden_files/Grand Consensus Audit - Results - 2026-10-17.md (L9)",
    },
};
/** "Oct 17, 2026" for a YYYY-MM-DD string, or null when unparseable. */
export function formatReviewDate(iso) {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime()))
        return null;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
