import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import VoiceDrills from "@/components/VoiceDrills";
import SceneDrills from "@/components/SceneDrills";
import DoorRow from "@/components/DoorRow";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import {
  VOICE_DRILL_CERTS,
  voiceDrillDeck,
  voiceDrillSections,
} from "@/lib/voice-drills";
import {
  SCENE_CERT,
  sceneDeck,
  sceneDeckSize,
  scenePackFor,
} from "@/lib/voice-drill-scenes";
import type { CertSlug } from "@/lib/types";

/**
 * Voice Drills (Phase A, Nov 1, 2026) — the Lab's call-and-response
 * room: the Desk asks, the candidate answers aloud (push-to-talk) or
 * typed, and the check counts which of the item's key facts the
 * answer carried. Standalone Lab route (the static segment wins over
 * /lab/[activity], the Mark the Stem precedent), doored from the Lab
 * hub and the Training Division's Crew Training shelf.
 *
 * The gate is the server, as on every Lab face: a signed-out response
 * carries the locknote and ZERO deck data. A signed-in reader's decks
 * follow the banks' own free/PLUS split — the pinned free sample deck
 * per track, or the track's full bank deck where the account holds
 * the track's Exam System (canSystem; PLUS and All-Access ride
 * inside it, and the CFI fence binds inside it). Decks are built
 * server-side per request (lib/voice-drills.ts); the key-fact check
 * itself runs in the browser against the derived fact sets
 * (lib/voice-drill-core.ts) — no transcript is sent anywhere, and
 * nothing about the drill is recorded.
 *
 * Phase B (Nov 15, 2026) stands beside Phase A on this face: the
 * scene decks — a plate at reading size, the candidate's spoken
 * size-up checked against the scene's authored fact set, the model
 * size-up as the reveal (lib/voice-drill-scenes.ts, Division's packs
 * passed whole through CD's gate, PLI's verification, and Eric's
 * SME pass). The access posture is Phase A's exactly: the pinned
 * sample scenes open to members, the full pack behind the track's
 * Exam System, and an anonymous response carries zero scene data.
 */
export const metadata: Metadata = {
  title: "Voice Drills — The Prevention Desk",
  alternates: { canonical: "/lab/voice-drills" },
  openGraph: {
    title: "Voice Drills — The Prevention Desk",
    description: "Call-and-response drilling in the Training Lab: the Desk asks, you answer aloud or typed, and the check counts the key facts your answer carried.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Voice Drills — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Voice Drills — The Prevention Desk",
    description: "Call-and-response drilling in the Training Lab: the Desk asks, you answer aloud or typed, and the check counts the key facts your answer carried.",
    images: ["/og-image.png"],
  },
  description:
    "Call-and-response drilling in the Training Lab: the Desk asks, you answer aloud or typed, and the check counts the key facts your answer carried.",
};

export default function VoiceDrillsPage({
  searchParams,
}: {
  searchParams: Promise<{ cert?: string; sec?: string; mode?: string }>;
}) {
  return (
    <section>
      <p className="qotd-domain">Training Lab · Voice Drills</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🗣️ Voice Drills</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Exams are silent; the job is not. Voice Drills is call-and-response practice: the Desk
        asks, you answer out loud the way you&apos;d say it on the job — or type it; both stand
        equal — and the check counts which of the answer&apos;s <b>key facts</b> your words
        carried, then shows you the why. Like everything in the Lab, it is a{" "}
        <b>training aid, never an evaluation</b>: the fact count is a study readout, not a
        grade, a sign-off, or a prediction.
      </p>
      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/word-games", label: "Word Games" },
          { href: "/daily-board", label: "The Daily Board" },
        ]}
      />
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <VoiceDrillsGate searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function VoiceDrillsGate({
  searchParams,
}: {
  searchParams: Promise<{ cert?: string; sec?: string; mode?: string }>;
}) {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <div className="locknote" style={{ marginTop: 18 }}>
        🔒 Voice Drills are member content — the free sample deck for every track opens with a
        free account, and each track&apos;s full deck rides with its Exam System or PLUS. Sign
        in to drill.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/lab" style={{ marginTop: 12 }}>
          Back to the Lab
        </Link>
      </div>
    );
  }

  const params = await searchParams;

  if (params.mode === "scenes") {
    // Phase B: the scene deck takes the face in the item-25 form,
    // exactly as an opened bank deck does. Only the track holding a
    // pack serves it (Firefighter I today); the full/sample split
    // rides canSystem for that track, as the bank decks' does.
    return (
      <>
        <p style={{ marginTop: 18, marginBottom: 0 }}>
          <Link className="btn alt" href="/lab/voice-drills">
            ← Pick another deck
          </Link>
        </p>
        <OpenSceneDeck full={access.canSystem(SCENE_CERT)} />
        <DisclosurePanel />
      </>
    );
  }

  const cert = (VOICE_DRILL_CERTS as readonly string[]).includes(params.cert ?? "")
    ? (params.cert as CertSlug)
    : null;

  if (cert !== null) {
    // Item 25 (Eric's find, Nov 14, 2026): with a deck open, the
    // deck TAKES the face — it renders at the head of the gate,
    // where the tap was, and the picker is replaced rather than
    // stood over it (the opened deck formerly rendered below the
    // disclosure panel and all six cards, invisible at the tap
    // point). The back door at the deck's head returns to the
    // picker state; the disclosure panel stands below the drill,
    // its content untouched.
    return (
      <>
        <p style={{ marginTop: 18, marginBottom: 0 }}>
          <Link className="btn alt" href="/lab/voice-drills">
            ← Pick another deck
          </Link>
        </p>
        <OpenDeck cert={cert} full={access.canSystem(cert)} secParam={params.sec} />
        <DisclosurePanel />
      </>
    );
  }

  return (
    <>
      <DisclosurePanel />
      <DeckPicker canSystem={(c) => access.canSystem(c)} isPlus={access.isPlus} />
    </>
  );
}

function DisclosurePanel() {
  return (
    <div className="card" style={{ maxWidth: 720, marginTop: 18 }}>
      <h3 style={{ marginTop: 0 }}>How the voice path works — the plain facts</h3>
      <p>
        Your <b>browser</b> turns your voice into text — in Chrome, that happens on
        Google&apos;s servers, not on this page and not at the Desk. The Desk keeps{" "}
        <b>no recording of your voice, ever</b>, and no transcript either: your words are
        checked against the item&apos;s key facts right here in your browser, nothing is sent
        to the Desk, and the words are gone when you leave this face. Where a browser offers
        on-device recognition it is used automatically — that choice is the browser&apos;s,
        and this face works the same either way.
      </p>
      <p style={{ marginBottom: 0 }}>
        The check counts <b>key facts in your words</b> — the same fact discipline the
        Desk&apos;s tutor is held to. It never grades how you sound: not your accent, not your
        pitch, nothing about your voice. And it is matched on words, not meaning — a right
        answer said in different words can miss a fact here, which is why the explanation
        under every result is the teaching.
      </p>
    </div>
  );
}

function DeckPicker({
  canSystem,
  isPlus,
}: {
  canSystem: (c: CertSlug) => boolean;
  isPlus: boolean;
}) {
  const ordered = CERT_ORDER.filter((c) => (VOICE_DRILL_CERTS as readonly string[]).includes(c));
  return (
    <div style={{ marginTop: 22 }}>
      <h2 style={{ marginBottom: 6 }}>Pick a deck</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 0 }}>
        Every track&apos;s free sample deck — the same pinned fifteen as the free sample
        practice — is open to members. A track&apos;s <b>full deck</b> (the whole bank, by
        section) opens where you hold that track&apos;s Exam System{isPlus ? " — your PLUS membership opens them" : " or PLUS"}.
      </p>
      <div className="cards">
        {ordered.map((cert) => {
          const full = canSystem(cert);
          const sections = voiceDrillSections(cert, full);
          const total = sections[0]?.count ?? 0;
          return (
            <div className="card vd-doorwrap" key={cert}>
              <Link
                className="vd-door"
                href={`/lab/voice-drills?cert=${cert}&sec=0`}
                aria-label={`Open the ${CERTS[cert].name} deck — whole track`}
              />
              <span className="status">{full ? "Full deck" : "Free sample deck"}</span>
              <h3>
                {CERTS[cert].name}
              </h3>
              <p>
                {full
                  ? `${total} drill items across ${sections.length - 1} section${sections.length - 1 === 1 ? "" : "s"}, plus the whole-track deck.`
                  : `${total} drill items — the track's pinned sample fifteen, drilled whole.`}
              </p>
              <p className="vd-sections" style={{ marginBottom: 0 }}>
                {sections.map((s, i) => (
                  <span key={s.domain ?? "all"} style={{ display: "inline-block", marginRight: 8, marginBottom: 6 }}>
                    <Link
                      className="btn alt"
                      href={`/lab/voice-drills?cert=${cert}&sec=${i}`}
                    >
                      {s.domain === null ? `Whole track (${s.count})` : `${shortSection(s.domain)} (${s.count})`}
                    </Link>
                  </span>
                ))}
              </p>
            </div>
          );
        })}
      </div>
      {scenePackFor(SCENE_CERT) !== null && (
        <>
          <h3 style={{ marginTop: 26, marginBottom: 6 }}>Size-Up Scenes</h3>
          <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 0 }}>
            Read the scene, give your size-up aloud, and check it against the
            scene&apos;s authored fact set — the model size-up is the reveal. The sample
            pair stands open to members; the full set rides with the track&apos;s Exam
            System{isPlus ? " — your PLUS membership opens it" : " or PLUS"}.
          </p>
          <div className="cards">
            {(() => {
              const full = canSystem(SCENE_CERT);
              const count = sceneDeckSize(full);
              return (
                <div className="card vd-doorwrap">
                  <Link
                    className="vd-door"
                    href={`/lab/voice-drills?cert=${SCENE_CERT}&mode=scenes`}
                    aria-label={`Open the ${CERTS[SCENE_CERT].name} size-up scene deck`}
                  />
                  <span className="status">{full ? "Full set" : "Free sample set"}</span>
                  <h3>Size-Up Scenes — {CERTS[SCENE_CERT].name}</h3>
                  <p>
                    {full
                      ? `${count} scene drills — the whole pack, walk-around 360s included.`
                      : `${count} scene drills — the pinned sample pair; the full set of ${sceneDeckSize(true)} rides with the ${CERTS[SCENE_CERT].name} Exam System.`}
                  </p>
                  <p className="vd-sections" style={{ marginBottom: 0 }}>
                    <span style={{ display: "inline-block", marginRight: 8, marginBottom: 6 }}>
                      <Link
                        className="btn alt"
                        href={`/lab/voice-drills?cert=${SCENE_CERT}&mode=scenes`}
                      >
                        Open the scene deck ({count})
                      </Link>
                    </span>
                  </p>
                </div>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}

function shortSection(domain: string): string {
  // Bank domains read "Area 1 — Fire Department Organization & …" /
  // "Provisions …" — the chip names the part after the dash when one
  // is printed, else the whole string.
  const parts = domain.split(" — ");
  return parts.length > 1 ? parts.slice(1).join(" — ") : domain;
}

function OpenDeck({
  cert,
  full,
  secParam,
}: {
  cert: CertSlug;
  full: boolean;
  secParam: string | undefined;
}) {
  const sections = voiceDrillSections(cert, full);
  const secIndex = Number.parseInt(secParam ?? "0", 10);
  const section = sections[Number.isInteger(secIndex) && secIndex >= 0 && secIndex < sections.length ? secIndex : 0];
  const deck = voiceDrillDeck(cert, full, section.domain);
  if (deck.items.length === 0) {
    return (
      <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 18 }}>
        That deck has no drill-ready items right now — pick another deck above.
      </p>
    );
  }
  return (
    <>
      <h2 style={{ marginTop: 28 }}>
        {CERTS[cert].name} — {section.domain === null ? "whole track" : section.domain}
      </h2>
      <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 0 }}>
        {deck.items.length} items · {deck.scope === "full" ? "full bank deck" : "free sample deck"} ·
        answers are checked in your browser and recorded nowhere.
      </p>
      <VoiceDrills deck={deck} certName={CERTS[cert].name} />
    </>
  );
}

function OpenSceneDeck({ full }: { full: boolean }) {
  const deck = sceneDeck(full);
  if (deck.drills.length === 0) {
    return (
      <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 18 }}>
        That deck has no drill-ready scenes right now — pick another deck above.
      </p>
    );
  }
  return (
    <>
      <h2 style={{ marginTop: 28 }}>
        {CERTS[SCENE_CERT].name} — Size-Up Scenes
      </h2>
      <p style={{ maxWidth: 680, color: "var(--slate)", marginTop: 0 }}>
        {deck.drills.length} scenes · {deck.scope === "full" ? "full scene set" : "free sample set"} ·
        answers are checked in your browser and recorded nowhere.
      </p>
      <SceneDrills deck={deck} certName={CERTS[SCENE_CERT].name} />
    </>
  );
}
