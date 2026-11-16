import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import EntriesDevice from "@/components/EntriesDevice";
import ProfessionalCard from "@/components/ProfessionalCard";
import { listAttempts } from "@/lib/attempts.server";
import {
  getStoryGoal,
  listGoalEntries,
  listStoryEntries,
} from "@/lib/career-record.server";
import { GOAL_STATES, GOAL_TYPES, STORY_PROMPTS_DRAFT } from "@/lib/career-record";
import { CERTS } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  loadOwnMissJournalEntries,
  missJournalUser,
} from "@/lib/miss-journal.server";
import { missJournalRetryState, MISS_JOURNAL_PRIVACY_PROMISE } from "@/lib/miss-journal";
import type { AttemptRecord, CertSlug, GradeMode } from "@/lib/types";

export const metadata: Metadata = {
  title: "Professional Home — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * MY ENTRIES — /profile/entries (Eric's ruling, Nov 7, 2026:
 * "BUILD IT — one Entries home in My Career").
 *
 * ONE home for everything the professional writes and records at
 * the Desk: the miss journal (Mistake-to-Mastery) · their exam
 * runs and per-mode scores · their lab work · and their own
 * notes — organized by track (cert) and topic (unit), theirs to
 * revisit, build off, and add to. Simple + Organized: this face
 * is the door and the index; each record keeps its own home face
 * behind its door, and nothing is copied into a new store.
 *
 * PRIVACY, by construction: the journal section reads ONLY the
 * session owner's entries through the journal's own seam
 * (loadOwnMissJournalEntries) and renders counts and standing —
 * never journal text; the journal's privacy stays absolute. The
 * notes and lab sections read the member's DEVICE stores in the
 * client island (EntriesDevice) — the Desk holds no Notebook
 * store (device-first, Eric Nov 4, 2026; migration 0066 stands
 * staged-not-applied under that ruling, its disposition the
 * Launch Sitting's). Exam attempts read through the attempts
 * seam for the session owner only.
 *
 * The badge at the top of My Career (Eric, Nov 7, 2026) stands on
 * /profile itself; this face is one door inside it, reached from
 * the My Career pickrow.
 *
 * THE PROFESSIONAL HOME (Eric, Nov 7, 2026, 11:49 PST; CD's
 * pattern, same date; the Page Standard, 11:51 PST — this page
 * is its exemplar): the badge IS the door, and this face is the
 * member's professional home — one door, the rooms behind it.
 * The Professional Card stands at the head (components/
 * ProfessionalCard.tsx, the same component that doors from
 * /profile), the doors row carries the member's rooms, and the
 * Entries sections below ARE the Record at the Desk — Eric's
 * My Entries folded in as this page's structure, not a second
 * competing home, under their standing heads. Apps and Autopsy
 * seat NO doors: no home exists for either yet, and a door to
 * nowhere violates the Presence Law — they stay off the page
 * until the seat seats them. The journal's privacy and the
 * Notebook fence stand untouched by the restructure.
 */

const MODE_LABELS: Partial<Record<GradeMode, string>> = {
  sample: "Free Sample",
  system: "Exam System",
  sim: "Exam Sim",
  simtaste: "Sim Taste",
  cite: "Citation drills",
  inspection: "Inspection practice",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

async function Entries() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="kicker">🗂️ My Career</p>
        <h1>Professional Home</h1>
        <p>
          Everything you write and record at the Desk — your miss journal, your exam runs and
          scores, your lab work, and your own notes — lives in one home here, organized by track
          and topic.
        </p>
        <p>Sign in to open yours. There is no other reader.</p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn ghost" href="/register">
            Create free account
          </Link>
        </div>
      </section>
    );
  }

  const journalUser = await missJournalUser();
  const entries = journalUser ? await loadOwnMissJournalEntries(journalUser.id) : null;
  const attempts: AttemptRecord[] = await listAttempts(user).catch(() => []);
  // Your Story + Your Goal (the Entries addition, Nov 7, 2026):
  // the current record from its columns + the dated accumulation
  // behind it (null while migration 0067 is staged-not-applied).
  const storyGoal = await getStoryGoal(user);
  const storyEntries = await listStoryEntries(user);
  const goalEntries = await listGoalEntries(user);
  const earlierStories = storyEntries ? [...storyEntries].slice(0, -1).reverse() : null;
  const earlierGoals = goalEntries ? [...goalEntries].slice(0, -1).reverse() : null;
  const storyField = (key: (typeof STORY_PROMPTS_DRAFT)[number]["key"], s: { started: string; now: string; headed: string; why: string }) =>
    s[key];
  const goalTypeLabel = (t: string | null) =>
    GOAL_TYPES.find((g) => g.value === t)?.label ?? t ?? "";
  const goalStateLabel = (s: string | null) =>
    GOAL_STATES.find((g) => g.value === s)?.label ?? s ?? "";

  // Journal, organized by track.
  const journalByCert = new Map<CertSlug, { count: number; due: number; latest: string }>();
  if (entries) {
    const now = new Date();
    for (const e of entries) {
      const g = journalByCert.get(e.cert) ?? { count: 0, due: 0, latest: e.createdAt };
      g.count += 1;
      if (missJournalRetryState(e, now) === "due") g.due += 1;
      if (e.createdAt > g.latest) g.latest = e.createdAt;
      journalByCert.set(e.cert, g);
    }
  }

  // Attempts, organized by track then mode: count · best · latest.
  const attemptsByCert = new Map<
    CertSlug,
    Map<GradeMode, { count: number; best: number; latestAt: string; latestPct: number }>
  >();
  for (const a of attempts) {
    let modes = attemptsByCert.get(a.cert);
    if (!modes) {
      modes = new Map();
      attemptsByCert.set(a.cert, modes);
    }
    const g = modes.get(a.mode) ?? { count: 0, best: 0, latestAt: a.createdAt, latestPct: a.pct };
    g.count += 1;
    if (a.pct > g.best) g.best = a.pct;
    if (a.createdAt >= g.latestAt) {
      g.latestAt = a.createdAt;
      g.latestPct = a.pct;
    }
    modes.set(a.mode, g);
  }
  const certOrder = (Object.keys(CERTS) as CertSlug[]).filter(
    (c) => journalByCert.has(c) || attemptsByCert.has(c),
  );

  return (
    <section>
      <p className="kicker">🗂️ My Career</p>
      <h1 style={{ fontSize: "2.1rem" }}>Professional Home</h1>
      <p style={{ maxWidth: 680 }}>
        One home for everything you record at the Desk — organized by track and topic, yours to
        revisit, build off, and add to.
      </p>
      <p className="cite">
        <Link href="/profile">← Back to My Career</Link>
      </p>

      {/* THE PROFESSIONAL CARD at the head — the member's
          identity before their records (CD's pattern). The same
          component that doors from /profile, here unlinked. */}
      <div style={{ marginTop: 18 }}>
        <ProfessionalCard />
      </div>

      {/* THE DOORS (CD's pattern): the estate's doorgrid — card,
          name, one line, no counts (standing lives in the
          sections below and behind the doors). Order follows
          the member's working rhythm, the live work first.
          Missed Questions doors to its deck's seat on /profile
          (the #my-study section) until it earns its own route;
          Certifications doors to the standing on
          /profile/progress. Apps and Autopsy seat no doors —
          no home exists for either yet. */}
      <nav aria-label="Your professional rooms" style={{ marginTop: 18 }}>
        <div className="doorgrid">
          <Link className="door" href="/profile/miss-journal">
            <b>Mistake to Mastery</b>
            <span>
              When a practice question beats you, it lands here — with what you thought, why,
              and its retry date.
            </span>
          </Link>
          <Link className="door" href="/profile#my-study">
            <b>Missed Questions</b>
            <span>
              Every miss from every graded run lands here automatically, with its SOURCE CHECK
              rationale.
            </span>
          </Link>
          <Link className="door" href="/profile/notebook">
            <b>Notebook</b>
            <span>Your Notebook is yours alone.</span>
          </Link>
          <Link className="door" href="/profile/progress">
            <b>Tool Roll</b>
            <span>
              Your saved reports land here — score, date, and the weakest domain to work next.
            </span>
          </Link>
          <Link className="door" href="/profile/progress">
            <b>Certifications</b>
            <span>Your certifications and where each one stands.</span>
          </Link>
          <Link className="door" href="/profile/autopsy">
            <b>Autopsy</b>
            <span>
              Your runs&apos; weak spots, read question by question — every miss with its class
              and its fix.
            </span>
          </Link>
        </div>
      </nav>

      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">🎯 Mistake-to-Mastery</p>
        <h2 style={{ marginTop: 4 }}>Your miss journal</h2>
        {entries === null ? (
          <p style={{ margin: 0 }}>
            Your journal&apos;s store opens with the Desk&apos;s launch sitting — until then
            nothing is collected. When it opens, every entry gathers here by track.{" "}
            <Link href="/profile/miss-journal">Open Mistake-to-Mastery →</Link>
          </p>
        ) : entries.length === 0 ? (
          <p style={{ margin: 0 }}>
            No entries yet. When a practice question beats you, it lands here with what you
            thought, why, and its retry date.{" "}
            <Link href="/profile/miss-journal">Open Mistake-to-Mastery →</Link>
          </p>
        ) : (
          <>
            {certOrder
              .filter((c) => journalByCert.has(c))
              .map((c) => {
                const g = journalByCert.get(c)!;
                return (
                  <p key={c} style={{ margin: "0 0 4px" }}>
                    · <b>{CERTS[c].name}</b> — {g.count} entr{g.count === 1 ? "y" : "ies"}
                    {g.due > 0 && <> · {g.due} due for retry</>} · latest {fmtDate(g.latest)}
                  </p>
                );
              })}
            <p style={{ marginTop: 10 }}>
              <Link href="/profile/miss-journal">Open Mistake-to-Mastery — work your retries →</Link>
            </p>
          </>
        )}
        <p className="cite" style={{ marginTop: 10 }}>
          {MISS_JOURNAL_PRIVACY_PROMISE}
        </p>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">📊 Exam runs &amp; scores</p>
        <h2 style={{ marginTop: 4 }}>Your runs, by track</h2>
        {attempts.length === 0 ? (
          <p style={{ margin: 0 }}>
            No graded runs yet. Finish a practice set, an Exam System, or a Sim and its score
            stands here by track.
          </p>
        ) : (
          certOrder
            .filter((c) => attemptsByCert.has(c))
            .map((c) => (
              <div key={c} style={{ marginBottom: 10 }}>
                <p style={{ margin: "0 0 4px" }}>
                  <b>{CERTS[c].name}</b>
                </p>
                {[...attemptsByCert.get(c)!.entries()].map(([mode, g]) => (
                  <p key={mode} style={{ margin: "0 0 4px" }}>
                    · {MODE_LABELS[mode] ?? mode} — {g.count} run{g.count === 1 ? "" : "s"} · best{" "}
                    {Math.round(g.best)}% · latest {Math.round(g.latestPct)}% on {fmtDate(g.latestAt)}
                  </p>
                ))}
              </div>
            ))
        )}
        <p style={{ marginTop: 6 }}>
          <Link href="/profile#my-record">Your full record stands on My Career →</Link>
        </p>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">✍️ Your Story</p>
        <h2 style={{ marginTop: 4 }}>Your story, as it stands — and as it grew</h2>
        {storyField("started", storyGoal.story) ||
        storyField("now", storyGoal.story) ||
        storyField("headed", storyGoal.story) ||
        storyField("why", storyGoal.story) ? (
          <>
            {STORY_PROMPTS_DRAFT.map((f) =>
              storyField(f.key, storyGoal.story) ? (
                <p key={f.key} style={{ margin: "0 0 6px" }}>
                  <b>{f.label}:</b> {storyField(f.key, storyGoal.story)}
                </p>
              ) : null,
            )}
            {earlierStories && earlierStories.length > 0 && (
              <>
                <p style={{ margin: "12px 0 6px" }}>
                  <b>How it grew</b> — every earlier telling stands; adding to your story never
                  erases one:
                </p>
                {earlierStories.map((e) => (
                  <p key={e.id} style={{ margin: "0 0 4px" }}>
                    · {fmtDate(e.createdAt)} —{" "}
                    {[e.started, e.now, e.headed, e.why].filter(Boolean).join(" · ")}
                  </p>
                ))}
              </>
            )}
            {storyEntries === null && (
              <p className="cite" style={{ marginTop: 8 }}>
                Dated entries begin accumulating with the Desk&apos;s launch sitting — until
                then, this is your story as it stands today.
              </p>
            )}
          </>
        ) : (
          <p style={{ margin: 0 }}>
            Not written yet. Your story is yours to start — and to keep adding to across your
            whole career.
          </p>
        )}
        <p style={{ marginTop: 10 }}>
          <Link href="/profile#professional-record">Write or add to your story →</Link>
        </p>
      </section>

      <section className="card" style={{ marginTop: 18 }}>
        <p className="kicker">🎯 Your Goals</p>
        <h2 style={{ marginTop: 4 }}>Your goals — they accumulate</h2>
        {storyGoal.goal.statement || storyGoal.goal.type ? (
          <>
            <p style={{ margin: "0 0 6px" }}>
              <b>Today:</b> {goalTypeLabel(storyGoal.goal.type)}
              {storyGoal.goal.statement && <> — {storyGoal.goal.statement}</>}
              {storyGoal.goal.date && <> · by {storyGoal.goal.date}</>}
              {storyGoal.goal.state && <> · {goalStateLabel(storyGoal.goal.state)}</>}
            </p>
            {earlierGoals && earlierGoals.length > 0 && (
              <>
                <p style={{ margin: "12px 0 6px" }}>
                  <b>The road so far</b> — a goal you set stays on your record when a new one
                  takes its place:
                </p>
                {earlierGoals.map((e) => (
                  <p key={e.id} style={{ margin: "0 0 4px" }}>
                    · {fmtDate(e.createdAt)} — {goalTypeLabel(e.type)}
                    {e.statement && <> — {e.statement}</>}
                    {e.state && <> · {goalStateLabel(e.state)}</>}
                  </p>
                ))}
              </>
            )}
            {goalEntries === null && (
              <p className="cite" style={{ marginTop: 8 }}>
                Dated goal entries begin accumulating with the Desk&apos;s launch sitting —
                until then, this is the goal that stands today.
              </p>
            )}
          </>
        ) : (
          <p style={{ margin: 0 }}>
            No goal standing yet. Set one and it stands here — and when a new goal takes its
            place, the old one stays on your record, reached or not.
          </p>
        )}
        <p style={{ marginTop: 10 }}>
          <Link href="/profile#professional-record">Set or update your goal →</Link>
        </p>
      </section>

      <EntriesDevice memberKey={user.id} />
    </section>
  );
}

export default function EntriesPage() {
  return (
    <div className="mbr">
      <Suspense
        fallback={
          <section>
            <p>Opening your entries…</p>
          </section>
        }
      >
        <Entries />
      </Suspense>
    </div>
  );
}
