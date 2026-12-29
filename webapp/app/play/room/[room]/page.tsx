import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import PlayerFrame from "@/components/PlayerFrame";
import SystemExamRun from "@/components/SystemExamRun";
import { getServerAccess } from "@/lib/entitlements.server";
import { isSystemMembershipFenced } from "@/lib/entitlements";
import { CERTS } from "@/lib/certs";
import { EXAM_IDS, EXAM_LABELS, examRoster, isExamId } from "@/lib/exam-sets";
import { practiceExclusions } from "@/lib/measurement.server";
import type { CertSlug } from "@/lib/types";

/**
 * The Lab Player room route — Inc226 staged restoration: the system
 * floor only. Inc225 restored SystemExamRun and named the Lab Player
 * Roll room that also rendered it as not searched for or restored;
 * first-hand read found the whole /play subtree, PlayerFrame, and
 * the player-return helper absent from the isolated tree. The Nov 16,
 * 2026 room page in Catalog custody (source map
 * 1BkN0_WOdhaErE5juN5xPTL-yJS_HhOJI) registered forty-plus rooms;
 * several of their instruments and data sets are still absent or
 * stand behind accuracy/launch holds in this tree, so this increment
 * registers ONLY the six system floors — the rooms whose assembly
 * (SystemExamRun, restored Inc225) stands whole — with the original
 * gate, locknote, chooser copy, and exam-state rendering. Every
 * other room slug 404s here exactly as a non-room does, per the
 * original registry rule: a room registers only when its play stands
 * live. The proxy slug guard (lib/route-validity.ts, the /play
 * branch) judges the same registry at request time so a miss keeps
 * its true 404 status; this page's own checks are the second line.
 */

const ROOMS: Record<string, { title: string; home: string; cert: CertSlug }> = {
  "system-ff1": { title: "Exam System — Firefighter I", home: "/practice/ff1/system", cert: "ff1" },
  "system-emt": { title: "Exam System — EMT", home: "/practice/emt/system", cert: "emt" },
  "system-ff2": { title: "Exam System — Firefighter II", home: "/practice/ff2/system", cert: "ff2" },
  "system-fi1": { title: "Exam System — Fire Inspector I", home: "/practice/fi1/system", cert: "fi1" },
  "system-fi2": { title: "Exam System — Fire Inspector II", home: "/practice/fi2/system", cert: "fi2" },
  "system-cfi": { title: "Exam System — Certified Fire Inspector", home: "/practice/cfi/system", cert: "cfi" },
};

// Inc226-QA01 cure: own-property lookup — inherited keys
// (constructor/__proto__/toString/...) must not resolve as rooms.
const roomEntry = (room: string) =>
  Object.prototype.hasOwnProperty.call(ROOMS, room) ? ROOMS[room] : undefined;

const shortOf = (cert: CertSlug) => CERTS[cert].productShort ?? CERTS[cert].short;
const nameOf = (cert: CertSlug) => CERTS[cert].productName ?? CERTS[cert].name;

function systemLocknote(cert: CertSlug) {
  const pName = nameOf(cert);
  const pShort = shortOf(cert);
  const membershipFenced = isSystemMembershipFenced(cert);
  return (
    <>
      <p className="qotd-domain">{pName} · Exam System</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{pShort} Exam System</h1>
      <p className="lede">
        {membershipFenced ? (
          <>
            The full question bank with own-pace practice and per-domain scoring
            lives here — and opens when the NFPA 1030 (2024) re-base lands. Until then, this
            bank stays closed.
          </>
        ) : (
          <>
            The full question bank with own-pace practice and per-domain scoring
            lives here — for Exam System owners and PLUS members.
          </>
        )}
      </p>
      <div className="locknote">
        {membershipFenced ? (
          <>
            🔒 This is paid content, and it&apos;s checked on the server. The CFI Exam System
            opens at the NFPA 1030 (2024) re-base flip — it isn&apos;t sold before then, and
            PLUS and All-Access don&apos;t open it. A CFI system grant in hand opens it now.
          </>
        ) : (
          <>
            🔒 This is paid content, and it&apos;s checked on the server — a free account can see
            this page, but the questions only open for owners and PLUS members.
          </>
        )}
        <br />
        <Link className="btn" href="/products">
          See {pShort} products{membershipFenced ? "" : " + PLUS"}
        </Link>
      </div>
    </>
  );
}

async function systemGate(cert: CertSlug, params: Record<string, string | string[] | undefined>) {
  const access = await getServerAccess();
  if (!access.canSystem(cert)) return systemLocknote(cert);
  const examRaw = typeof params.exam === "string" ? params.exam : undefined;
  if (examRaw && isExamId(examRaw)) {
    return <SystemExamRun cert={cert} exam={examRaw} backHref={`/play/room/system-${cert}`} />;
  }
  const pName = nameOf(cert);
  const pShort = shortOf(cert);
  const excluded = await practiceExclusions(access.user ?? null, cert);
  const counts = EXAM_IDS.map((exam) => ({
    exam,
    n: examRoster(cert, exam, access.editionYearFor(cert)).filter((id) => !excluded.has(id)).length,
  }));
  return (
    <>
      <p className="qotd-domain">{pName} · Exam System</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>
        {pShort} Exam System — four exams
      </h1>
      <p className="lede">
        The whole bank, split into four exams — Alpha, Bravo, Charlie, Delta —
        each mixed to the real exam’s blueprint, so every one is a full practice
        sitting on its own. Take one at your own pace: your run saves as you go,
        answers grade on the server when you submit, and afterwards you see every
        question with its correct answer and explanation. Your score saves to
        your Career record for that exam — reset any exam and redo it whenever
        you like; the record keeps your attempts.
      </p>
      <div className="doorgrid">
        {counts.map(({ exam, n }) => (
          <Link key={exam} className="door" href={`/play/room/system-${cert}?exam=${exam}`}>
            <b>{EXAM_LABELS[exam]}</b>
            <span>
              {n} questions · mixed to the blueprint · score saves to your
              Career record
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ room: string }>;
}): Promise<Metadata> {
  const { room } = await params;
  const entry = roomEntry(room);
  return {
    title: entry ? `${entry.title} — Player · The Prevention Desk` : "Player · The Prevention Desk",
    robots: { index: false, follow: false },
  };
}

export function generateStaticParams() {
  return Object.keys(ROOMS).map((room) => ({ room }));
}

async function RoomGate({
  room,
  searchParams,
}: {
  room: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const entry = roomEntry(room);
  if (!entry) notFound();
  const field = await systemGate(entry.cert, await searchParams);
  return (
    <PlayerFrame title={entry.title} returnHref={entry.home}>
      {field}
    </PlayerFrame>
  );
}

export default async function PlayRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ room: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { room } = await params;
  if (!roomEntry(room)) notFound();
  return (
    <Suspense fallback={<p className="ply-loading">Opening the room…</p>}>
      <RoomGate room={room} searchParams={searchParams} />
    </Suspense>
  );
}
