"use client";

/**
 * THE WHY ROUND (NGR-04, Gold Games W3) — the why step inside the sample
 * practice flow. After the answer commit and the Call Your Shot commit,
 * BEFORE any reveal: (1) build the causal chain — tap clause tiles into
 * order (tile ORDER is the generation; never pick-the-explanation MCQ);
 * (2) pick the one tile of three that states why the runner-up answer
 * fails. The host then reveals exactly as it always did, plus the
 * per-item readout below. Per-item facts only — no aggregates, no
 * percentages, no cross-item summaries anywhere in this component.
 */
import { useMemo, useState } from "react";
import type { WhyEntry } from "@/lib/whyround-data";

export interface WhyResult {
  kind: "full" | "swap" | "broken";
  pair: [string, string] | null;
  runnerOk: boolean;
}

function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function shuffled<T>(arr: T[], seed: number): T[] {
  const a = arr.slice();
  let s = (seed % 2147483646) + 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

export function scoreChain(entry: WhyEntry, placedIds: string[]): { kind: WhyResult["kind"]; pair: [string, string] | null } {
  const want = entry.chain.map((_, i) => "c" + i);
  if (placedIds.length === want.length && placedIds.every((v, i) => v === want[i])) {
    return { kind: "full", pair: null };
  }
  const a = placedIds.slice().sort().join("|");
  const b = want.slice().sort().join("|");
  if (a === b) {
    const diff: number[] = [];
    want.forEach((w, i) => {
      if (placedIds[i] !== w) diff.push(i);
    });
    if (diff.length === 2) {
      return { kind: "swap", pair: [entry.chain[diff[0]], entry.chain[diff[1]]] };
    }
  }
  return { kind: "broken", pair: null };
}

const boxStyle: React.CSSProperties = {
  border: "2px solid var(--ink, #0d0e11)",
  borderRadius: 10,
  padding: 14,
  marginTop: 12,
  background: "#fff",
};
const tileStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 48,
  textAlign: "left",
  margin: "8px 0",
};
const slotStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  minHeight: 48,
  textAlign: "left",
  margin: "8px 0",
  border: "2px dashed #a7b0ba",
  borderRadius: 10,
  padding: "10px 12px",
  background: "#F7F4EE",
  font: "inherit",
  cursor: "pointer",
};

export default function WhyRoundPanel(props: {
  itemId: string;
  entry: WhyEntry;
  runnerUpText: string;
  onDone: (r: WhyResult) => void;
}) {
  const { entry } = props;
  const tiles = useMemo(() => {
    const all = [
      ...entry.chain.map((t, i) => ({ id: "c" + i, t })),
      ...entry.distractors.map((t, i) => ({ id: "d" + i, t })),
    ];
    return shuffled(all, hashSeed("wr:" + props.itemId));
  }, [entry, props.itemId]);
  const fails = useMemo(
    () => shuffled(entry.fails.map((f, i) => ({ i, t: f.t, ok: f.ok })), hashSeed("wf:" + props.itemId)),
    [entry, props.itemId],
  );
  const [placed, setPlaced] = useState<string[]>([]);
  const [chainRes, setChainRes] = useState<{ kind: WhyResult["kind"]; pair: [string, string] | null } | null>(null);
  const byId = useMemo(() => {
    const m = new Map<string, string>();
    tiles.forEach((x) => m.set(x.id, x.t));
    return m;
  }, [tiles]);

  if (chainRes) {
    return (
      <div style={boxStyle}>
        <p style={{ fontWeight: 800, margin: "0 0 4px" }}>🧩 The Why Round — the runner-up</p>
        <p style={{ color: "var(--slate, #5A6570)", margin: "0 0 6px" }}>Why does this answer fail?</p>
        <p>
          <b>“{props.runnerUpText}”</b>
        </p>
        {fails.map((f) => (
          <button
            key={f.i}
            type="button"
            className="optbtn"
            style={tileStyle}
            onClick={() => props.onDone({ kind: chainRes.kind, pair: chainRes.pair, runnerOk: f.ok })}
          >
            {f.t}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div style={boxStyle}>
      <p style={{ fontWeight: 800, margin: "0 0 4px" }}>🧩 The Why Round — build the why</p>
      <p style={{ color: "var(--slate, #5A6570)", margin: "0 0 6px" }}>
        Put the causal chain in order. Some tiles do not belong — leave them out. Tap a placed link to send it back.
      </p>
      <div>
        {entry.chain.map((_, i) => {
          const pid = placed[i];
          return (
            <button
              key={i}
              type="button"
              style={pid ? { ...slotStyle, borderStyle: "solid", background: "#fff", fontWeight: 600 } : slotStyle}
              disabled={!pid}
              onClick={() => {
                if (pid) setPlaced((p) => p.filter((_, j) => j !== i));
              }}
            >
              <span style={{ color: "#B3271E", fontWeight: 800, marginRight: 8 }}>{i + 1}</span>
              {pid ? byId.get(pid) : `Tap a tile below to place link ${i + 1}`}
            </button>
          );
        })}
      </div>
      <div>
        {tiles.map((x) => (
          <button
            key={x.id}
            type="button"
            className="optbtn"
            style={tileStyle}
            disabled={placed.includes(x.id)}
            onClick={() => {
              if (placed.length < entry.chain.length) setPlaced((p) => [...p, x.id]);
            }}
          >
            {x.t}
          </button>
        ))}
      </div>
      <p>
        <button
          type="button"
          className="gbtn"
          disabled={placed.length !== entry.chain.length}
          onClick={() => setChainRes(scoreChain(entry, placed))}
        >
          Check my chain
        </button>
      </p>
    </div>
  );
}

/** The per-item why readout, printed with the reveal. Facts only. */
export function WhyReadout(props: { entry: WhyEntry; result: WhyResult; runnerUpText: string }) {
  const { entry, result } = props;
  const chainLine = entry.chain.join(" → ");
  const correctFail = entry.fails.find((f) => f.ok);
  return (
    <div>
      {result.kind === "full" ? (
        <p>
          <b>Why Round:</b> your chain matched the full causal order, link for link.
        </p>
      ) : result.kind === "swap" && result.pair ? (
        <p>
          <b>Why Round:</b> your chain had one swap — <b>“{result.pair[0]}”</b> and <b>“{result.pair[1]}”</b> trade
          places. The chain runs: {chainLine}.
        </p>
      ) : (
        <p>
          <b>Why Round:</b> the chain runs: {chainLine}.
        </p>
      )}
      <p>
        <b>Runner-up:</b>
        {result.runnerOk ? " you had it — " : " "}“{props.runnerUpText}” fails because {correctFail?.t}
      </p>
    </div>
  );
}
