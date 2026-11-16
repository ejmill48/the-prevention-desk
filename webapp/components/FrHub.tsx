"use client";
/**
 * components/FrHub.tsx — FIRE & RESCUE: THE CITY HUB, RING 1
 * (Stage 2, Nov 10, 2026). Map-and-doors under the Page Standard:
 * one door face, the rooms behind it.
 *
 * DOORS (lib/fr-world.ts): only doors with a real face/system
 * behind them render — creation, Station 1, Training. City Hall
 * (hiring, Stage 3), the hospital (EMS, later), and first-due
 * (no mission engine yet) render NO door; the hub names the
 * geography and states the absences plainly rather than greying
 * a door to nowhere.
 *
 * WORLD STATE: day/night + weather render AS STATE (labelled) —
 * the state a mission engine will read when one exists. Nothing
 * here pretends to be a mission.
 *
 * TRAINING ROOM (§16): the seated curriculum table of record —
 * the website's own tracks with their sources, editions, exam
 * formats, and verification records. A row without a complete
 * verification record never reaches this face (the validator in
 * lib/fr-curriculum.ts refuses it).
 */
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FR_RING1_ABSENT, FR_RING1_DOORS, frWorldStateLabel, worldStateAt } from "@/lib/fr-world";
import { FR_SEATED_TRACKS } from "@/lib/fr-curriculum";
import { frPlateDescriptor, type FrCharacter } from "@/lib/fr-character";

type Room = "doors" | "station" | "training";

/** The city's current state (day/night · weather) as a labelled
 * read. The current-time read lives in THIS component so the hub
 * streams it behind <Suspense>: Next refuses a current-time value
 * in a Client Component prerender (cure, Nov 11, 2026 — QA M1
 * finding); under a Suspense boundary the read is recomputed on
 * each visit instead of being evaluated at prerender. */
function CityStateLabel() {
  const state = useMemo(() => worldStateAt(new Date()), []);
  return <strong>{frWorldStateLabel(state)}</strong>;
}

export default function FrHub() {
  const [room, setRoom] = useState<Room>("doors");
  const [character, setCharacter] = useState<FrCharacter | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/member/fire-rescue")
      .then((r) => (r.ok ? r.json() : { character: null }))
      .then((j) => {
        if (!live) return;
        setCharacter((j as { character?: FrCharacter | null }).character ?? null);
        setLoaded(true);
      })
      .catch(() => {
        if (live) setLoaded(true);
      });
    return () => {
      live = false;
    };
  }, []);

  return (
    <div>
      <p className="lede">
        Ring 1: Station 1 and its first-due. The city keeps its own time — right now it stands at{" "}
        <Suspense fallback={<strong>—</strong>}><CityStateLabel /></Suspense>. That is the state of the city, kept where the work will read it
        when calls begin.
      </p>

      {room === "doors" ? (
        <div className="cards">
          {FR_RING1_DOORS.map((door) => {
            if (door.room === "create") {
              return (
                <Link key={door.id} className="card linkcard" href="/lab/fire-rescue/create">
                  <strong>{door.label}</strong>
                  <span>{character ? `Standing record: ${frPlateDescriptor(character)}` : "Chapter 0 — The Decision. Start the career here."}</span>
                </Link>
              );
            }
            const room: "station" | "training" = door.room;
            return (
              <button
                key={door.id}
                className="card linkcard"
                style={{ textAlign: "left", cursor: "pointer" }}
                onClick={() => setRoom(room)}
              >
                <strong>{door.label}</strong>
                <span>{door.id === "station" ? "Your record, your uniform, your chapter." : "The Desk's own courses — the game's training is the website's training."}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {room === "station" ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Station 1</h2>
          {!loaded ? <p>Reading the station book…</p> : null}
          {loaded && !character ? (
            <p>
              No firefighter stands on this station&apos;s book yet.{" "}
              <Link href="/lab/fire-rescue/create">Create your firefighter</Link> — the record, the uniform, and the
              training book all start there.
            </p>
          ) : null}
          {loaded && character ? (
            <div>
              <p><strong>{frPlateDescriptor(character)}</strong></p>
              <p>
                Chapter {character.career.chapter} — The Decision · Uniform:{" "}
                {character.uniform.state === "recruit" ? "Recruit" : "None issued"} · Voice on the radio:{" "}
                {character.voiceSet ?? "not chosen"}.
              </p>
              <p>
                Training record: {character.training.length} keyed tracks, every one keyed to the Desk&apos;s own
                material — standing at not-started until the work itself moves them.
              </p>
            </div>
          ) : null}
          <button className="btn alt" onClick={() => setRoom("doors")}>Back to the doors</button>
        </div>
      ) : null}

      {room === "training" ? (
        <div>
          <h2 style={{ marginTop: 0 }}>Training — the Desk&apos;s own courses</h2>
          <p>
            Nothing here is game-only material. Every track below is a course the website itself teaches, with its
            source, its edition, and its verification record — the game trains on the same stock, under the same keys.
          </p>
          <div className="cards">
            {FR_SEATED_TRACKS.map((t) => (
              <div className="card" key={t.trackId}>
                <strong>{t.label}</strong>
                <div>{t.verification.objective}</div>
                <div style={{ marginTop: 6 }}>
                  Source: {t.verification.source.label}
                  {t.verification.source.chapter ? ` — ${t.verification.source.chapter}` : ""} · Edition:{" "}
                  {t.verification.edition}
                </div>
                {t.examFormat ? (
                  <div style={{ marginTop: 6 }}>
                    Exam: {t.examFormat.basis === "closed-book" ? "Closed book" : "Open book"} — {t.examFormat.label}
                  </div>
                ) : null}
                <div style={{ marginTop: 6 }}>
                  Runs the Lesson Flow: {t.lessonFlow.join(" · ")}
                </div>
                {character ? (
                  <div style={{ marginTop: 6 }}>
                    Your standing: {character.training.find((r) => r.trackId === t.trackId)?.standing ?? "not-started"}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <button className="btn alt" onClick={() => setRoom("doors")} style={{ marginTop: 12 }}>Back to the doors</button>
        </div>
      ) : null}

      <div className="card" style={{ marginTop: 16 }}>
        <strong>Also in Ring 1 — no doors yet, on purpose:</strong>
        <ul>
          {FR_RING1_ABSENT.map((a) => (
            <li key={a.place}>
              <strong>{a.place}:</strong> {a.reason}
            </li>
          ))}
        </ul>
        <p style={{ margin: 0 }}>
          A door appears here only when a real room stands behind it.
        </p>
      </div>
    </div>
  );
}
