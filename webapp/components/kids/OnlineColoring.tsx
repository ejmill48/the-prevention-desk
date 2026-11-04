"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ColoringArt } from "@/components/kids/ColoringArt";
import { KIDS_KEYS } from "@/lib/kids-progress";

/**
 * The Online Coloring Station (Dev Tranche 4, 2026-10-23) — color
 * the same twenty sheets on screen, in the browser, Stage 2's
 * remaining piece (the Phase 9 audit found the station print-only
 * and queued this tool).
 *
 * HOW IT WORKS: the sheet's own line art (ColoringArt — the single
 * art source for both paths) renders inside a stage. Its closed,
 * white-filled shapes are the coloring parts: pick a crayon, tap a
 * part, it fills. A free-draw crayon layer is stacked in the same
 * 800×600 box for the parts a fill cannot reach. Print still works
 * exactly as before — the stage prints through the room's sheet
 * print rules, colors and all, and the paper print page is
 * untouched and one door back.
 *
 * FENCES, CODED: the artwork (fills + strokes) and the finished
 * note live ONLY in this browser's local storage under the room's
 * coloring key — the Passport's device-local discipline. No
 * accounts, no names, nothing typed, nothing sent anywhere, no
 * timers, no scores, no winners. Starting over is one tap and
 * belongs to the child.
 */

const INK = "#1F2430";

/** The crayon box — colors of the room and the crew: Blaze's red
 *  and navy, the Academy yellow, Rescue's white, Max's EMT blue,
 *  plus the crayon-box staples a picture asks for. */
export const CRAYONS: { name: string; hex: string }[] = [
  { name: "Fire Truck Red", hex: "#d7263d" },
  { name: "Crayon Orange", hex: "#ff8c42" },
  { name: "Sunny Yellow", hex: "#ffd23f" },
  { name: "Leaf Green", hex: "#3fa34d" },
  { name: "Sky Blue", hex: "#4aa8dd" },
  { name: "Navy Coat", hex: "#2f4b7c" },
  { name: "Grape Purple", hex: "#7b5ea7" },
  { name: "Bubble Gum Pink", hex: "#ef7aa0" },
  { name: "Puppy Brown", hex: "#8a5a33" },
  { name: "Cloud Gray", hex: "#8d99ae" },
  { name: "Charcoal", hex: "#2f3542" },
  { name: "Paper White", hex: "#ffffff" },
];

interface Stroke {
  color: string;
  width: number;
  points: [number, number][];
}

interface SheetWork {
  fills: Record<string, string>;
  strokes: Stroke[];
}

interface ColoringStore {
  sheets: Record<string, SheetWork>;
  done: string[];
}

const EMPTY_WORK: SheetWork = { fills: {}, strokes: [] };

function parseStore(raw: string | null): ColoringStore {
  try {
    if (!raw) return { sheets: {}, done: [] };
    const parsed = JSON.parse(raw) as Partial<ColoringStore>;
    return {
      sheets:
        parsed.sheets && typeof parsed.sheets === "object" ? parsed.sheets : {},
      done: Array.isArray(parsed.done) ? parsed.done : [],
    };
  } catch {
    return { sheets: {}, done: [] };
  }
}

function loadStore(): ColoringStore {
  try {
    return parseStore(window.localStorage.getItem(KIDS_KEYS.coloring));
  } catch {
    return { sheets: {}, done: [] };
  }
}

/* The coloring store is an outside system the render mirrors: the raw
   record is read through useSyncExternalStore (empty on the server and
   through hydration) and this sheet's saved work applies during the
   post-hydration re-render — the same first paint the mount effect
   produced. The subscription never fires; the snapshot is re-read on
   every render, and persist()'s own writes parse back to exactly the
   work already on screen, so the apply leaves them alone.
   Client-readiness rides the same mechanism: false through hydration,
   true from that re-render on, where setLoaded(true) used to land. */
function subscribeNever(): () => void {
  return () => {};
}
function readColoringRaw(): string | null {
  try {
    return window.localStorage.getItem(KIDS_KEYS.coloring);
  } catch {
    return null;
  }
}
function readClientReady(): boolean {
  return true;
}
function readServerNotReady(): boolean {
  return false;
}

function strokePath(points: [number, number][]): string {
  if (!points.length) return "";
  const [first, ...rest] = points;
  const tail = rest.map(([x, y]) => `L ${x} ${y}`).join(" ");
  return `M ${first[0]} ${first[1]} ${tail}${rest.length ? "" : ` L ${first[0]} ${first[1]}`}`;
}

export default function OnlineColoring({
  sheetId,
  title,
}: {
  sheetId: string;
  title: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const drawRef = useRef<SVGSVGElement>(null);
  const storeRef = useRef<ColoringStore>({ sheets: {}, done: [] });
  const historyRef = useRef<SheetWork[]>([]);
  const liveRef = useRef<Stroke | null>(null);

  const loaded = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const [work, setWork] = useState<SheetWork>(EMPTY_WORK);
  const [done, setDone] = useState(false);
  const [tool, setTool] = useState<"fill" | "draw">("fill");
  const [color, setColor] = useState(CRAYONS[0].hex);
  const [live, setLive] = useState<Stroke | null>(null);
  const [regionCount, setRegionCount] = useState(0);

  const persist = useCallback(
    (nextWork: SheetWork, nextDone: boolean) => {
      const store = storeRef.current;
      store.sheets = { ...store.sheets, [sheetId]: nextWork };
      const doneSet = new Set(store.done);
      if (nextDone) doneSet.add(sheetId);
      else doneSet.delete(sheetId);
      store.done = [...doneSet];
      storeRef.current = store;
      try {
        window.localStorage.setItem(KIDS_KEYS.coloring, JSON.stringify(store));
      } catch {
        /* storage full or blocked — the picture still works this visit */
      }
    },
    [sheetId],
  );

  /* The store ref — persist()'s working copy — still syncs from
   * storage in an effect (a ref write is not state). The saved work
   * itself applies during render, below. */
  useEffect(() => {
    storeRef.current = loadStore();
  }, [sheetId]);

  const storedRaw = useSyncExternalStore(subscribeNever, readColoringRaw, () => null);
  const [appliedFor, setAppliedFor] = useState<{ sheet: string; raw: string | null } | null>(null);
  if (!appliedFor || appliedFor.sheet !== sheetId || appliedFor.raw !== storedRaw) {
    setAppliedFor({ sheet: sheetId, raw: storedRaw });
    if (storedRaw !== null) {
      const store = parseStore(storedRaw);
      const saved = store.sheets[sheetId];
      if (saved && typeof saved === "object") {
        const savedWork: SheetWork = {
          fills: saved.fills && typeof saved.fills === "object" ? saved.fills : {},
          strokes: Array.isArray(saved.strokes) ? saved.strokes : [],
        };
        if (JSON.stringify(savedWork) !== JSON.stringify(work)) setWork(savedWork);
      }
      setDone(store.done.includes(sheetId));
    }
  }

  /* Find the sheet's coloring parts and paint the saved fills
   * back onto them. A part is a closed shape a crayon can stay
   * inside: any shape carrying a real fill (the art's white
   * regions), any rect / circle / ellipse / polygon (closed by
   * nature — the panel, door, and hubcap outlines drawn stroke-
   * only), and any path that closes itself (a Z) without a dash.
   * Open line work, dashed guides, and the ink detail marks are
   * never parts. Runs after every render so the marks survive
   * React's own updates to the stage. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const shapes = stage.querySelectorAll<SVGElement>(
      "svg.kids-coloring-art path, svg.kids-coloring-art circle, " +
        "svg.kids-coloring-art rect, svg.kids-coloring-art ellipse, " +
        "svg.kids-coloring-art polygon",
    );
    let count = 0;
    shapes.forEach((el) => {
      if (el.dataset.kidsOriginalFill === undefined) {
        el.dataset.kidsOriginalFill = el.getAttribute("fill") ?? "";
      }
      const original = el.dataset.kidsOriginalFill;
      const tag = el.tagName.toLowerCase();
      const fillAttr = original === "" ? null : original;
      let isPart = false;
      if (fillAttr !== null && fillAttr !== "none" && fillAttr.toUpperCase() !== INK) {
        isPart = true;
      } else if (fillAttr === null && (tag === "rect" || tag === "circle" || tag === "ellipse" || tag === "polygon")) {
        isPart = true;
      } else if (
        fillAttr === null &&
        tag === "path" &&
        /[zZ]/.test(el.getAttribute("d") ?? "") &&
        !el.getAttribute("stroke-dasharray")
      ) {
        isPart = true;
      }
      if (!isPart) {
        el.removeAttribute("data-fill-idx");
        return;
      }
      const idx = String(count);
      count += 1;
      el.setAttribute("data-fill-idx", idx);
      const saved = work.fills[idx];
      if (saved) el.setAttribute("fill", saved);
      else if (fillAttr === null) el.removeAttribute("fill");
      else el.setAttribute("fill", fillAttr);
    });
    setRegionCount(count);
  }, [work.fills, sheetId, loaded]);

  const applyWork = useCallback(
    (next: SheetWork, nextDone = done) => {
      historyRef.current = [
        ...historyRef.current.slice(-39),
        { fills: { ...work.fills }, strokes: [...work.strokes] },
      ];
      setWork(next);
      persist(next, nextDone);
    },
    [work, done, persist],
  );

  function onStageClick(e: React.MouseEvent) {
    if (tool !== "fill" || !loaded) return;
    const target = (e.target as Element).closest?.("[data-fill-idx]");
    if (!target || !stageRef.current?.contains(target)) return;
    const idx = target.getAttribute("data-fill-idx");
    if (idx === null) return;
    applyWork({ ...work, fills: { ...work.fills, [idx]: color } });
  }

  function toPoint(e: React.PointerEvent): [number, number] | null {
    const svg = drawRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10];
  }

  function onDrawDown(e: React.PointerEvent) {
    if (tool !== "draw" || !loaded) return;
    const p = toPoint(e);
    if (!p) return;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const stroke: Stroke = { color, width: 12, points: [p] };
    liveRef.current = stroke;
    setLive(stroke);
  }

  function onDrawMove(e: React.PointerEvent) {
    const current = liveRef.current;
    if (!current) return;
    const p = toPoint(e);
    if (!p) return;
    const last = current.points[current.points.length - 1];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2.5) return;
    const next = { ...current, points: [...current.points, p] };
    liveRef.current = next;
    setLive(next);
  }

  function onDrawUp() {
    const finished = liveRef.current;
    liveRef.current = null;
    setLive(null);
    if (!finished || !finished.points.length) return;
    applyWork({ ...work, strokes: [...work.strokes, finished] });
  }

  function undo() {
    const prev = historyRef.current[historyRef.current.length - 1];
    if (!prev) return;
    historyRef.current = historyRef.current.slice(0, -1);
    setWork(prev);
    persist(prev, done);
  }

  function startOver() {
    applyWork(EMPTY_WORK, false);
    setDone(false);
  }

  function markDone() {
    setDone(true);
    persist(work, true);
  }

  const filledCount = Object.keys(work.fills).length;
  const colorName = CRAYONS.find((c) => c.hex === color)?.name ?? "your crayon";

  return (
    <div className="kids-color-online">
      <div
        ref={stageRef}
        className={`kids-color-stage${tool === "fill" ? " is-fill" : ""}`}
        onClick={onStageClick}
      >
        <ColoringArt pageId={sheetId} />
        <svg
          ref={drawRef}
          className="kids-color-draw"
          viewBox="0 0 800 600"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          style={{
            pointerEvents: tool === "draw" ? "auto" : "none",
            touchAction: tool === "draw" ? "none" : undefined,
          }}
        >
          {tool === "draw" && (
            <rect
              x={0}
              y={0}
              width={800}
              height={600}
              fill="transparent"
              onPointerDown={onDrawDown}
              onPointerMove={onDrawMove}
              onPointerUp={onDrawUp}
              onPointerCancel={onDrawUp}
            />
          )}
          {work.strokes.map((s, i) => (
            <path
              key={i}
              d={strokePath(s.points)}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          ))}
          {live && (
            <path
              d={strokePath(live.points)}
              fill="none"
              stroke={live.color}
              strokeWidth={live.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          )}
        </svg>
      </div>

      <div className="kids-noprint">
        <div className="kids-game-controls" role="group" aria-label="Choose a tool">
          <button
            type="button"
            className={`kids-btn${tool === "fill" ? " is-active" : ""}`}
            aria-pressed={tool === "fill"}
            onClick={() => setTool("fill")}
          >
            🪣 Fill a part
          </button>
          <button
            type="button"
            className={`kids-btn${tool === "draw" ? " is-active" : ""}`}
            aria-pressed={tool === "draw"}
            onClick={() => setTool("draw")}
          >
            🖍️ Draw with a crayon
          </button>
        </div>

        <div className="kids-crayon-bar" role="group" aria-label="Pick a crayon color">
          {CRAYONS.map((c) => (
            <button
              key={c.hex}
              type="button"
              className={`kids-crayon${color === c.hex ? " is-selected" : ""}`}
              style={{ background: c.hex }}
              aria-label={c.name}
              aria-pressed={color === c.hex}
              title={c.name}
              onClick={() => setColor(c.hex)}
            />
          ))}
        </div>

        <p className="kids-color-status" role="status">
          {!loaded
            ? "Getting your crayons ready…"
            : tool === "fill"
              ? `You picked ${colorName}. Tap a part of the picture to fill it. ${filledCount} of ${regionCount} parts colored so far.`
              : `You picked ${colorName}. Press and drag on the picture to draw.`}
        </p>

        <div className="kids-game-controls">
          <button type="button" className="kids-btn kids-btn-plain" onClick={undo}>
            ↩️ Undo
          </button>
          <button type="button" className="kids-btn kids-btn-plain" onClick={startOver}>
            🧽 Start over
          </button>
          <button type="button" className="kids-btn" onClick={() => window.print()}>
            🖨️ Print my picture
          </button>
          {!done && (
            <button type="button" className="kids-btn" onClick={markDone}>
              ⭐ I&apos;m done!
            </button>
          )}
        </div>

        {done && (
          <div className="kids-feedback" role="status">
            <h3>⭐ You finished “{title}”!</h3>
            <p>
              Great coloring! Your picture stays saved on this device, so you
              can come back and keep working on it — or print it for the
              fridge.
            </p>
            <p>
              <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/passport">
                📕 See your Passport
              </Link>{" "}
              <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/coloring">
                🖍️ Pick another sheet
              </Link>
            </p>
          </div>
        )}

        <p className="kids-game-fineprint">
          Your coloring is saved only on this device — it is never uploaded,
          and nobody else can see it. Paper White works like an eraser for a
          filled part. A grown-up can also print the plain sheet from the
          sheet&apos;s print page and color it with real crayons.
        </p>
      </div>
    </div>
  );
}
