"use client";

import { useEffect, useMemo, useState } from "react";
import { useRef } from "react";
import {
  gradeDrillMark,
  gradeRecallMark,
  type FirstYearMarkThresholds,
  type MarkResult,
  type MarkRunAnswer,
} from "@/lib/first-year-mark";
import type { RookiePackItem } from "@/lib/a2-08-rookie-scba";

/**
 * The Rookie-Line pack RUNS — one component for every pack in
 * the line (the ladder pack's LabRookieRuns form, generalized):
 * the study card serves first in every recall run
 * (write-then-recall), then the run; the First-Year Mark
 * (lib/first-year-mark.ts — ONE mechanic for the whole line)
 * computes at run end from the run's own record and draws as a
 * named line on the results face, the missed clause named in
 * words on a miss, stored with the run alongside percentage
 * and personal best. Runs are device-local; nothing here
 * ranks anyone.
 *
 * ROTATION (§5.4(3) of the ladder filing, carried by the
 * A2-08 specification): banked alternates rotate in
 * one-for-one inside their family on odd attempts; the run
 * size and the Mark's counts never change; the zero-miss keys
 * never rotate out (they are standard-run items); a rotated-in
 * safety alternate — the ladder pack's shape; these packs
 * bank no safety alternate — carries the safety clause
 * exactly as the item it replaced.
 *
 * THE MARK'S NUMBERS are the Desk's design parameters for the
 * pack (Division, through PLI) — the line on this face says
 * so in words; they are never presented as corpus facts.
 */

export interface RookiePackRunsProps {
  packId: string;
  packName: string;
  family: string;
  /** e.g. "SB-C1 · THE SET CARD" */
  cardLabel: string;
  cardTitle: string;
  cardInstruction: string;
  cardHeads: [string, string, string];
  cardRows: readonly { part: string; knowItBy: string; designatedBy: string }[];
  cardSources: string;
  recall: RookiePackItem[];
  drillApplication: RookiePackItem[];
  drillGeometry: RookiePackItem[];
  safetyBeat: RookiePackItem[];
  notHeld: readonly { id: string; what: string; why: string }[];
  mark: FirstYearMarkThresholds;
  /** The zero-miss keys in print form, e.g. "SB-R01 · SB-R02 · SB-R08". */
  zeroMissPrint: string;
  lsKey: string;
}

type Family = MarkRunAnswer["family"];

interface StoredRun extends MarkResult {
  safety: string;
}
interface Store {
  attempts: number;
  recallBest?: number;
  drillBest?: number;
  lastRecall?: StoredRun;
  lastDrill?: StoredRun;
}

function lsGet(key: string): Store {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as Store) : { attempts: 0 };
  } catch {
    return { attempts: 0 };
  }
}
function lsSet(key: string, s: Store) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const baseId = (id: string) => id.replace(/ \+ALT$/, "");
const isAlt = (id: string) => id.endsWith(" +ALT");

/** The per-item clock. Reads happen only inside event handlers
 *  and effects — never during render — which is why the read
 *  stands in this helper: the pace clause needs a real clock,
 *  and the render body stays pure. */
const nowSeconds = () => performance.now() / 1000;

export default function RookiePackRuns(props: RookiePackRunsProps) {
  const { mark: M } = props;
  const [tab, setTab] = useState<"recall" | "drill">("recall");
  const [phase, setPhase] = useState<"card" | "run" | "done">("card");
  const [items, setItems] = useState<RookiePackItem[]>([]);
  const [answers, setAnswers] = useState<MarkRunAnswer[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<StoredRun | null>(null);
  const [store, setStore] = useState<Store>(() => ({ attempts: 0 }));
  const itemStart = useRef<number>(0);

  const keyIndex = (it: RookiePackItem) => it.options.indexOf(it.key);
  const familyOf = (it: RookiePackItem): Family =>
    props.safetyBeat.includes(it)
      ? "S"
      : props.drillApplication.includes(it)
        ? "A"
        : props.drillGeometry.includes(it)
          ? "G"
          : "R";

  /* Build a run's item list. Rotation: on odd attempts the two
   * banked recall alternates swap one-for-one for the last two
   * standard recall items — inside the recall family only; the
   * zero-miss keys (standard items R01…R08 by the packs'
   * construction) never rotate out, and the run stays 10. The
   * drill run is application 6 + geometry 6 interleaved with
   * the safety beat spread through it — 18 scored items. */
  function buildRun(mode: "recall" | "drill", attempt: number): RookiePackItem[] {
    if (mode === "recall") {
      const standard = props.recall.filter((i) => !isAlt(i.id));
      const alts = props.recall.filter((i) => isAlt(i.id));
      const rotate = attempt % 2 === 1 && alts.length > 0;
      const run = rotate
        ? [...standard.slice(0, standard.length - alts.length), ...alts]
        : standard;
      return run.slice(0, 10);
    }
    const a = shuffle(props.drillApplication);
    const g = shuffle(props.drillGeometry);
    const s = shuffle(props.safetyBeat);
    const out: RookiePackItem[] = [];
    const ag = shuffle([...a, ...g]);
    ag.forEach((it, idx) => {
      out.push(it);
      if (idx === 2 || idx === 6 || idx === 10) {
        const x = s.shift();
        if (x) out.push(x);
      }
    });
    while (s.length) {
      const x = s.shift();
      if (x) out.push(x);
    }
    return out;
  }

  /* The item timer resets whenever a run's FIRST item renders,
   * on every entry path (the ladder pack's PLI §5 conform,
   * carried whole): the first item's pace seconds never
   * swallow the learner's pre-run reading time. */
  useEffect(() => {
    if (phase === "run" && answers.length === 0 && items.length > 0) {
      itemStart.current = nowSeconds();
    }
  }, [phase, answers.length, items.length]);

  const current = items[answers.length] as RookiePackItem | undefined;
  const options = useMemo(
    () =>
      current
        ? shuffle(current.options.map((t, i) => ({ t, i })))
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current?.id, phase],
  );

  function startRun(mode: "recall" | "drill") {
    const s = lsGet(props.lsKey);
    setStore(s);
    setItems(buildRun(mode, s.attempts));
    setAnswers([]);
    setPicked(null);
    setResult(null);
    itemStart.current = nowSeconds();
    setPhase("run");
  }

  function pick(optIndex: number) {
    if (!current || picked !== null) return;
    setPicked(optIndex);
    const seconds = nowSeconds() - itemStart.current;
    const next: MarkRunAnswer[] = [
      ...answers,
      {
        id: baseId(current.id),
        family: familyOf(current),
        correct: optIndex === keyIndex(current),
        seconds,
      },
    ];
    setTimeout(() => {
      setAnswers(next);
      setPicked(null);
      itemStart.current = nowSeconds();
      if (next.length >= items.length) {
        const graded: MarkResult =
          tab === "recall"
            ? gradeRecallMark(M, next)
            : gradeDrillMark(M, next);
        const stored: StoredRun = { ...graded, safety: graded.safety };
        setResult(stored);
        setPhase("done");
        const s = lsGet(props.lsKey);
        const updated: Store = {
          attempts: s.attempts + 1,
          recallBest:
            tab === "recall"
              ? Math.max(s.recallBest ?? 0, graded.pct)
              : s.recallBest,
          drillBest:
            tab === "drill"
              ? Math.max(s.drillBest ?? 0, graded.pct)
              : s.drillBest,
          lastRecall: tab === "recall" ? stored : s.lastRecall,
          lastDrill: tab === "drill" ? stored : s.lastDrill,
        };
        lsSet(props.lsKey, updated);
        setStore(updated);
      }
    }, 650);
  }

  const best = tab === "recall" ? store.recallBest : store.drillBest;

  return (
    <section aria-label={`${props.packName} — drill and recall runs`} style={{ marginTop: 28 }}>
      <h3 style={{ marginBottom: 4 }}>The runs — Drill &amp; Recall</h3>
      <p className="cite" style={{ maxWidth: 680 }}>
        Runs keyed to the bank family the pack works ({props.family}). The
        study card serves first in the recall run — write first, then check
        the card; the written miss is the one the run fixes.
      </p>
      <div className="labmodes" role="group" aria-label="Run modes">
        <button
          type="button"
          className={"labmode" + (tab === "recall" ? " on" : "")} aria-pressed={tab === "recall"}
          onClick={() => {
            setTab("recall");
            setPhase("card");
            setResult(null);
          }}
        >
          Recall Run
        </button>
        <button
          type="button"
          className={"labmode" + (tab === "drill" ? " on" : "")} aria-pressed={tab === "drill"}
          onClick={() => {
            setTab("drill");
            setPhase("run");
            setResult(null);
            if (items.length === 0 || tab === "recall") startRun("drill");
          }}
        >
          Drill Run
        </button>
        {best !== undefined && (
          <span className="labrec">Best: {Math.round(best * 100)}%</span>
        )}
      </div>
      <p style={{ margin: "8px 0" }}>
        <b>{M.name}</b> —{" "}
        {tab === "recall"
          ? `the line: ${M.recall.count} of ${M.recall.of}, with the zero-miss keys (${props.zeroMissPrint}) clean.`
          : `the line: application + geometry ${M.drill.count} of ${M.drill.of} · safety ${M.drill.safetyOf} of ${M.drill.safetyOf} · ${M.drill.paceCount} of ${M.drill.paceOf} inside ${M.drill.paceSeconds}s each.`}{" "}
        The Mark&rsquo;s numbers are the Desk&rsquo;s design standard for
        this pack, not exam facts.
      </p>

      {tab === "recall" && phase === "card" && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">
            {props.cardLabel} · {props.cardTitle} — study first
          </span>
          <p style={{ marginTop: 8 }}>{props.cardInstruction}</p>
          <div style={{ overflowX: "auto" }} role="region" aria-label={`${props.cardLabel} · ${props.cardTitle} — study first`} tabIndex={0}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <caption className="sr-only">{`${props.cardLabel} · ${props.cardTitle} — study first`}</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>{props.cardHeads[0]}</th>
                  <th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>{props.cardHeads[1]}</th>
                  <th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>{props.cardHeads[2]}</th>
                </tr>
              </thead>
              <tbody>
                {props.cardRows.map((r) => (
                  <tr key={r.part} style={{ borderTop: "1px solid var(--line, #C9D2DB)" }}>
                    <td style={{ padding: "4px 8px" }}>
                      <b>{r.part}</b>
                    </td>
                    <td style={{ padding: "4px 8px" }}>{r.knowItBy}</td>
                    <td style={{ padding: "4px 8px" }}>{r.designatedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cite">Sources: {props.cardSources}</p>
          <button type="button" className="btn" onClick={() => startRun("recall")}>
            Start the Recall run — 10 items
          </button>
        </div>
      )}

      {phase === "run" && current && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">
            {tab === "recall"
              ? "Recall"
              : familyOf(current) === "S"
                ? "Safety beat"
                : familyOf(current) === "A"
                  ? "Application"
                  : "Placement geometry"}{" "}
            · {answers.length + 1} of {items.length} · {baseId(current.id)}
          </span>
          <p style={{ fontSize: "1.06rem", marginTop: 8 }}>{current.stem}</p>
          <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
            {options.map((o) => (
              <button
                key={o.i}
                type="button"
                className="btn alt"
                style={{ textAlign: "left", minHeight: 44 }}
                disabled={picked !== null}
                onClick={() => pick(o.i)}
              >
                {o.t}
                {picked !== null && o.i === keyIndex(current) ? " ✓" : ""}
              </button>
            ))}
          </div>
          {tab === "drill" && (
            <p className="cite" style={{ marginTop: 8 }}>
              Timed per item — the pace clause reads your per-item times at
              the end.
            </p>
          )}
        </div>
      )}

      {phase === "done" && result && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">
            {tab === "recall" ? "Recall" : "Drill"} run — complete
          </span>
          <h4 style={{ margin: "8px 0 4px" }}>
            {result.markMet ? "★ Mark met" : "Mark missed"} — {M.name}
          </h4>
          <p style={{ margin: "4px 0" }}>
            Your score: <b>{Math.round(result.pct * 100)}%</b>
            {best !== undefined && (
              <>
                {" "}
                · Personal best: {Math.round(Math.max(best, result.pct) * 100)}%
              </>
            )}
            {result.safety && (
              <>
                {" "}
                · Safety beat: <b>{result.safety}</b>
              </>
            )}
          </p>
          {result.markMet ? (
            <p>
              The line held whole — count, clauses, and pace. That&rsquo;s
              the end-of-first-year standard for this pack.
            </p>
          ) : (
            <>
              <p style={{ marginBottom: 4 }}>What missed:</p>
              <ul style={{ marginTop: 0 }}>
                {result.missed.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </>
          )}
          <div
            style={{
              borderTop: "1px solid var(--line, #C9D2DB)",
              marginTop: 12,
              paddingTop: 10,
            }}
          >
            <p style={{ margin: "0 0 6px" }}>
              <b>Not held by this pack</b> — keyed nowhere in its family, so
              the pack prints the want rather than inventing the figure:
            </p>
            <ul style={{ marginTop: 0 }}>
              {props.notHeld.map((n) => (
                <li key={n.id}>
                  <b>{n.what}.</b> {n.why}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() =>
              tab === "recall" ? setPhase("card") : startRun("drill")
            }
          >
            {tab === "recall" ? "Back to the study card" : "Run it again"}
          </button>
        </div>
      )}
    </section>
  );
}
