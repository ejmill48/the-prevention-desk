import { DAILYBOARD_DATA, type DailyBoard } from "./dailyboard-data";

/**
 * The Daily Board (NGR-01) — day law. ONE board per certification per UTC
 * day, the same board on the static site, the app, and the webapp. This
 * implementation must match gen_dailyboard.py and the static/app engines
 * (files/site/dailyboard.js) EXACTLY:
 *
 * - day  = floor(unix_seconds / 86400) (UTC day number).
 * - pick = boards[ ((day - EPOCH) * STEP) mod N ]; N = 10 boards per cert.
 * - The Daily Board carries its OWN constants (EPOCH 20746 = 2026-10-20
 *   UTC, STEP 37, coprime with 10 so the rotation cycles all ten boards
 *   before repeating) — never QOTD's EPOCH/STEP.
 */
export const DB_EPOCH = DAILYBOARD_DATA.epoch;
export const DB_STEP = DAILYBOARD_DATA.step;

export function dbDayNumber(date: Date = new Date()): number {
  return Math.floor(date.getTime() / 86_400_000);
}

export function dbBoardForDay(cert: string, day: number): DailyBoard {
  const c = DAILYBOARD_DATA.certs[cert];
  const n = c.boards.length;
  const idx = (((day - DB_EPOCH) * DB_STEP) % n + n) % n;
  return c.boards[idx];
}

export function dbStarter(cert: string): DailyBoard {
  return DAILYBOARD_DATA.certs[cert].starter;
}

export function dbDayLabel(day: number): string {
  return new Date(day * 86_400_000).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Archive days for a cert: launch epoch through today, newest first. */
export function dbArchiveDays(date: Date = new Date()): number[] {
  const today = dbDayNumber(date);
  const out: number[] = [];
  for (let d = today; d >= DB_EPOCH; d--) out.push(d);
  return out;
}
