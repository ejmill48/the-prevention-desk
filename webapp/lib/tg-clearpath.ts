/**
 * Clear Path (NGR-06) — TypeScript port of the pure checker core.
 * SOLVER = VERIFIER: this is a line-for-line port of
 * files/site/tg-clearpath.js (the implementation the fail-closed
 * battery proves); the two must never diverge in rule semantics.
 * Limits are GIVEN IN THE STEM of every shell — the checker compares
 * measured feet against the stem-given limits and prints the section
 * citation per verdict. No code table text is reproduced.
 */
import type { TgShell } from "./tg-clearpath-data";

export const CP_CITATIONS: Record<string, string> = {
  connectivity: "2021 IBC Ch. 10 — means of egress: every occupied room requires a continuous path to an exit",
  travel: "2021 IBC §1017.3 (travel distance is measured along the natural path of egress travel) with the stem-given travel limit from §1017.2",
  common: "2021 IBC §1006.2.1 — common path of egress travel (limit given in the stem)",
  deadend: "2021 IBC §1020.4 — dead-end corridors (limit given in the stem)",
  hazard: "2021 IBC §1016.2 — egress shall not pass through intervening hazard / storage-type spaces (hazard room named in the stem)",
};
export const CP_RULES = [
  { id: "connectivity", name: "Every room connects to an exit" },
  { id: "travel", name: "Travel distance within the stem-given limit" },
  { id: "common", name: "Common path within the stem-given limit" },
  { id: "deadend", name: "Dead ends within the stem-given limit" },
  { id: "hazard", name: "No required path routed through a hazard room" },
] as const;

const WALKABLE: Record<string, boolean> = { ".": true, R: true, H: true, D: true, S: true, E: true };
export const CP_FIXTURE_TILES: Record<string, string> = { floor: ".", door: "D", stair: "S" };
const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S W

const key = (x: number, y: number) => `${x},${y}`;

export interface CpVerdict { rule: string; name: string; pass: boolean; measured: number; limit: number | null; citation: string; detail: string }
export interface CpRoom { x: number; y: number; travelFt: number | null; commonFt: number | null; exit: { x: number; y: number } | null; hazardFree: boolean }
export interface CpResult {
  pass: boolean;
  verdicts: CpVerdict[];
  measurements: {
    longestTravelFt: number; longestCommonFt: number; maxDeadEndFt: number;
    perRoom: CpRoom[]; deadEnds: { x: number; y: number; lengthFt: number }[]; hazardRoutes: CpRoom[]; unreachable: CpRoom[];
  };
}

export function cpApplyPlacements(shell: TgShell, placements: Record<string, string>): string[] {
  const rows = shell.rows.map((r) => r.split(""));
  for (const [k, v] of Object.entries(placements || {})) {
    const [x, y] = k.split(",").map(Number);
    const t = CP_FIXTURE_TILES[v] || v;
    if (rows[y] && rows[y][x] === "x") rows[y][x] = t;
  }
  return rows.map((r) => r.join(""));
}

interface Grid { w: number; h: number; rows: string[] }
const tileAt = (g: Grid, x: number, y: number) => (x < 0 || y < 0 || x >= g.w || y >= g.h ? "#" : g.rows[y].charAt(x));

function bfs(g: Grid, sx: number, sy: number, blocked: ((x: number, y: number, t: string) => boolean) | null) {
  const dist: Record<string, number> = { [key(sx, sy)]: 0 };
  const parent: Record<string, string> = {};
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [cx, cy] = q.shift()!;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy, k = key(nx, ny);
      if (dist[k] !== undefined) continue;
      const t = tileAt(g, nx, ny);
      if (!WALKABLE[t]) continue;
      if (blocked && blocked(nx, ny, t)) continue;
      dist[k] = dist[key(cx, cy)] + 1;
      parent[k] = key(cx, cy);
      q.push([nx, ny]);
    }
  }
  return { dist, parent };
}
/* Common path, in steps, for one source and its two nearest exits
   A and B (S1-2 fix): the MINIMUM shared prefix over all pairs of
   shortest paths (one to each exit), computed without enumerating
   pairs. A tile t at prefix distance k is a divergence tile iff
     k + dist(t, A) == dist(start, A)  AND  k + dist(t, B) == dist(start, B)
   (t lies on a shortest route to BOTH exits, on a single shared
   prefix from the start) AND shortest continuations from t toward
   A and toward B can take different next tiles. The smallest such
   k is exactly the minimum over path pairs. All distances live in
   the caller's graph (hazard tiles blocked when blockHazard) and
   exits are SINKS: dist to A is computed with B blocked, dist to B
   with A blocked, and prefix distances with both exits blocked —
   so a route to one exit never passes through the other exit tile.
   Returns null when no sink-respecting pair of shortest paths
   exists. Line-for-line port of minCommonSteps in the JS core. */
function minCommonSteps(g: Grid, sx: number, sy: number, A: [number, number], B: [number, number], blockHazard: boolean): number | null {
  const isTile = (e: [number, number], x: number, y: number) => e[0] === x && e[1] === y;
  const dA = bfs(g, A[0], A[1], (nx, ny, t) => (blockHazard && t === "H") || isTile(B, nx, ny)).dist;
  const dB = bfs(g, B[0], B[1], (nx, ny, t) => (blockHazard && t === "H") || isTile(A, nx, ny)).dist;
  const DA = dA[key(sx, sy)], DB = dB[key(sx, sy)];
  if (DA === undefined || DB === undefined) return null;
  const ds = bfs(g, sx, sy, (nx, ny, t) => (blockHazard && t === "H") || isTile(A, nx, ny) || isTile(B, nx, ny)).dist;
  let best: number | null = null;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const k = ds[key(x, y)];
    if (k === undefined || (best !== null && k >= best)) continue;
    if (k + dA[key(x, y)] !== DA || k + dB[key(x, y)] !== DB) continue;
    const aNext: string[] = [], bNext: string[] = [];
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (dA[key(nx, ny)] !== undefined && k + 1 + dA[key(nx, ny)] === DA) aNext.push(key(nx, ny));
      if (dB[key(nx, ny)] !== undefined && k + 1 + dB[key(nx, ny)] === DB) bNext.push(key(nx, ny));
    }
    if (aNext.some((a) => bNext.some((b) => a !== b))) best = k;
  }
  return best;
}

export function cpCheckGrid(rowsIn: string[], limits: { tileFt?: number; travelFt: number; commonFt: number; deadEndFt: number }): CpResult {
  const g: Grid = { w: rowsIn[0].length, h: rowsIn.length, rows: rowsIn.slice() };
  for (let i = 0; i < g.h; i++) if (rowsIn[i].length !== g.w) throw new Error(`ragged grid row ${i}`);
  const tileFt = limits.tileFt || 10;
  const sources: [number, number][] = [], exits: [number, number][] = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const t = tileAt(g, x, y);
    if (t === "R") sources.push([x, y]);
    if (t === "E") exits.push([x, y]);
  }
  const perRoom: CpRoom[] = [], hazardRoutes: CpRoom[] = [], unreachable: CpRoom[] = [];
  let longestTravel = 0, longestCommon = 0;

  for (const [sx, sy] of sources) {
    const safe = bfs(g, sx, sy, (_x, _y, t) => t === "H");
    const open = bfs(g, sx, sy, null);
    const rec: CpRoom = { x: sx, y: sy, travelFt: null, commonFt: null, exit: null, hazardFree: false };
    let distMap = safe.dist, usedSafe = true;
    let reached = exits.filter((e) => safe.dist[key(e[0], e[1])] !== undefined);
    if (!reached.length) { usedSafe = false; distMap = open.dist; reached = exits.filter((e) => open.dist[key(e[0], e[1])] !== undefined); }
    if (!reached.length) { unreachable.push(rec); perRoom.push(rec); continue; }
    rec.hazardFree = usedSafe;
    if (!usedSafe) hazardRoutes.push(rec);
    reached.sort((a, b) => distMap[key(a[0], a[1])] - distMap[key(b[0], b[1])]);
    const near = reached[0];
    rec.exit = { x: near[0], y: near[1] };
    rec.travelFt = distMap[key(near[0], near[1])] * tileFt;
    longestTravel = Math.max(longestTravel, rec.travelFt);
    if (reached.length < 2) rec.commonFt = rec.travelFt;
    else {
      // Minimum shared prefix over ALL pairs of shortest paths to
      // the two nearest exits; no sink-respecting pair -> the whole
      // travel distance, exactly the single-exit semantics.
      const cs = minCommonSteps(g, sx, sy, near, reached[1], usedSafe);
      rec.commonFt = cs === null ? rec.travelFt : cs * tileFt;
    }
    longestCommon = Math.max(longestCommon, rec.commonFt || 0);
    perRoom.push(rec);
  }

  const neighbours = (x: number, y: number): [number, number][] => {
    const out: [number, number][] = [];
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (WALKABLE[tileAt(g, nx, ny)]) out.push([nx, ny]); }
    return out;
  };
  // Dead ends (S1-1 fix): a property of the walkable graph.
  // Terminals are degree-1 PATH tiles (floor / door / stair). The
  // walk back counts EVERY walkable tile in the chain — floor,
  // door, stair, and a hazard tile lying in the chain — and stops
  // BEFORE the first tile that ends the chain: a junction (>=3
  // walkable neighbours) or a destination tile (room / exit); that
  // stopping tile is not counted. A chain with no junction /
  // destination counts to its far end.
  const deadEnds: { x: number; y: number; lengthFt: number }[] = [];
  let maxDead = 0;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const t = tileAt(g, x, y);
    if (t !== "." && t !== "D" && t !== "S") continue;
    if (neighbours(x, y).length !== 1) continue;
    let cx = x, cy = y, px = -1, py = -1, steps = 0, guard = 0;
    while (guard++ < g.w * g.h + 2) {
      steps++; // the current chain tile counts, whatever its letter
      const ns = neighbours(cx, cy).filter((n) => !(n[0] === px && n[1] === py));
      if (ns.length !== 1) break; // far end of the chain (or a cycle guard hit)
      const [nx2, ny2] = ns[0];
      const nt = tileAt(g, nx2, ny2);
      if (nt === "R" || nt === "E") break; // destination tile: not counted
      if (neighbours(nx2, ny2).length >= 3) break; // junction tile: not counted
      px = cx; py = cy; cx = nx2; cy = ny2;
    }
    deadEnds.push({ x, y, lengthFt: steps * tileFt });
    maxDead = Math.max(maxDead, steps * tileFt);
  }

  const verdict = (id: string, pass: boolean, measured: number, limit: number | null, detail: string): CpVerdict => ({
    rule: id, name: CP_RULES.find((r) => r.id === id)!.name, pass, measured, limit, citation: CP_CITATIONS[id], detail,
  });
  const verdicts = [
    verdict("connectivity", unreachable.length === 0 && sources.length > 0 && exits.length > 0, unreachable.length, 0,
      unreachable.length ? `${unreachable.length} occupied room(s) cannot reach any exit.` : `All ${sources.length} occupied room(s) reach an exit.`),
    verdict("travel", longestTravel <= limits.travelFt, longestTravel, limits.travelFt,
      `Longest travel distance measured off your own paths: ${longestTravel} ft (stem-given limit ${limits.travelFt} ft).`),
    verdict("common", longestCommon <= limits.commonFt, longestCommon, limits.commonFt,
      `Longest common path: ${longestCommon} ft (stem-given limit ${limits.commonFt} ft).`),
    verdict("deadend", maxDead <= limits.deadEndFt, maxDead, limits.deadEndFt,
      deadEnds.length ? `Longest dead-end spur: ${maxDead} ft (stem-given limit ${limits.deadEndFt} ft).` : "No dead-end spurs on this board."),
    verdict("hazard", hazardRoutes.length === 0, hazardRoutes.length, 0,
      hazardRoutes.length ? `${hazardRoutes.length} occupied room(s) can only reach an exit through a hazard room.` : "No room is routed through a hazard room."),
  ];
  return {
    pass: verdicts.every((v) => v.pass), verdicts,
    measurements: { longestTravelFt: longestTravel, longestCommonFt: longestCommon, maxDeadEndFt: maxDead, perRoom, deadEnds, hazardRoutes, unreachable },
  };
}

export function cpCheckBoard(shell: TgShell, placements: Record<string, string>): CpResult {
  return cpCheckGrid(cpApplyPlacements(shell, placements), {
    tileFt: shell.tileFt || 10, travelFt: shell.limits.travelFt, commonFt: shell.limits.commonFt, deadEndFt: shell.limits.deadEndFt,
  });
}

export function cpCheckFit(result: CpResult, statedFt: number): { correct: boolean; measured: number; stated: number } {
  const measured = result.measurements.longestTravelFt;
  return { correct: Number(statedFt) === measured, measured, stated: Number(statedFt) };
}

/** Surface rotation: pending-eric shells never print on a shipped surface. */
export function cpAvailableShells(shells: TgShell[]): TgShell[] {
  return shells.filter((s) => s.pass !== "pending-eric");
}
