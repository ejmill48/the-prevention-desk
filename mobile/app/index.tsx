import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { fetchQotdToday, type QotdToday } from "../lib/api";
import { useJourney } from "../lib/journey";
import SignInForm from "../components/SignInForm";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title } from "../components/ui";

/**
 * Home — the Daily Board, embryo (Architecture Recommendation,
 * demo slice step 4). Two data paths are proven here and nothing
 * more is claimed: the Daily Size-Up (the day's public question,
 * the same pick every Desk surface serves) and — for a signed-in
 * member — today's run computed from the member's OWN spine: the
 * last graded attempt, its thinnest domain, the saved favorites,
 * the diagnostic posture. The full adaptive engine is Stage 2;
 * this embryo is honest about being the data path it will conduct.
 *
 * Push 1 additions (Line 1, Nov 1, 2026): a Station Mode door
 * (shared content only, no sign-in) and — for a signed-in member —
 * a targeted-session card: the spine's thinnest domain as the next
 * focused run into Training. The targeted card implements the
 * Stage 2 rule's middle limb only (weakest recent section); the
 * full deterministic rule (due cards first → weakest → track door)
 * rides Stage 2, whose build is not charged.
 */
export default function HomeScreen() {
  const journey = useJourney();
  const router = useRouter();
  const [qotd, setQotd] = useState<QotdToday | null>(null);
  const [qotdError, setQotdError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    let live = true;
    fetchQotdToday()
      .then((q) => {
        if (live) setQotd(q);
      })
      .catch(() => {
        if (live) setQotdError("Today's Size-Up couldn't be loaded — check the connection.");
      });
    return () => {
      live = false;
    };
  }, []);

  const spine = journey.status === "signed-in" ? journey.spine : null;
  const lastAttempt = spine?.attempts[0] ?? null;
  const weakest = lastAttempt?.domainScores
    ?.filter((d) => d.total > 0 && d.correct < d.total)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)[0];

  return (
    <Screen>
      <Title>The Daily Board</Title>

      <Card>
        <Eyebrow>The Daily Size-Up{qotd ? ` · Day ${qotd.day}` : ""}</Eyebrow>
        {qotd ? (
          <>
            <Muted>{qotd.item.cn}</Muted>
            <Body>{qotd.item.q}</Body>
            {qotd.item.o.map((o, i) => (
              <Body key={i}>
                {String.fromCharCode(65 + i)}. {o}
                {revealed && i === qotd.item.a ? "  ✓" : ""}
              </Body>
            ))}
            {revealed ? (
              <>
                <Body>{qotd.item.n}</Body>
                {qotd.item.cite ? <Muted>{qotd.item.cite}</Muted> : null}
              </>
            ) : (
              <GhostButton label="Reveal the answer" onPress={() => setRevealed(true)} />
            )}
          </>
        ) : (
          <Muted>{qotdError ?? "Loading today's question…"}</Muted>
        )}
      </Card>

      <Card>
        <Eyebrow>Station Mode</Eyebrow>
        <Body>
          The crew-room display — shared content only, no sign-in, nothing saved, nothing
          recorded. Open it on a station-house screen.
        </Body>
        <PrimaryButton label="Open Station Mode" onPress={() => router.navigate("/station")} />
      </Card>

      {journey.status === "booting" && (
        <Card>
          <Muted>Checking your account…</Muted>
        </Card>
      )}

      {journey.status === "offline" && (
        <Card>
          <Eyebrow>Offline</Eyebrow>
          <Body>
            The Desk can&apos;t be reached, so nothing here is presented as your live standing.
          </Body>
          <PrimaryButton label="Try again" onPress={() => void journey.refreshSpine()} />
        </Card>
      )}

      {journey.status === "server-error" && (
        <Card>
          <Eyebrow>The Desk answered</Eyebrow>
          <Body>
            The Desk was reached, but your board request came back with an error — this is not
            a connection problem, so nothing here is presented as your live standing.
          </Body>
          {journey.serverError ? <Muted>{journey.serverError}</Muted> : null}
          <PrimaryButton label="Try again" onPress={() => void journey.refreshSpine()} />
        </Card>
      )}

      {journey.status === "session-expired" && (
        <Card>
          <Eyebrow>Session expired</Eyebrow>
          <Body>Your mobile session expired. Sign in again to see your board.</Body>
        </Card>
      )}

      {(journey.status === "signed-out" || journey.status === "session-expired") && <SignInForm />}

      {spine && (
        <Card>
          <Eyebrow>Today&apos;s run</Eyebrow>
          {lastAttempt ? (
            <>
              <Body>
                Last graded run: {lastAttempt.correct}/{lastAttempt.total} ({Math.round(lastAttempt.pct)}%)
                {" — "}
                {lastAttempt.cert.toUpperCase()} {lastAttempt.mode}.
              </Body>
              {weakest ? (
                <Body>
                  Thinnest domain: {weakest.domain} ({weakest.correct}/{weakest.total}). The
                  Firefighter I lesson and a fresh sample run are in Training.
                </Body>
              ) : (
                <Body>No misses on that run. The next step is a fresh sample run in Training.</Body>
              )}
            </>
          ) : (
            <Body>
              No graded runs yet. Start with the Firefighter I lesson in Training, then take the
              sample quiz — it grades on the Desk&apos;s server and lands here.
            </Body>
          )}
          <Muted>
            ★ {spine.favorites.length} saved favorite{spine.favorites.length === 1 ? "" : "s"}
            {" · "}
            {spine.diagnostic.enrolled
              ? `Diagnostic: ${spine.diagnostic.sessions.length} session${spine.diagnostic.sessions.length === 1 ? "" : "s"} on file`
              : "Diagnostic: not enrolled"}
          </Muted>
          <PrimaryButton label="Open Training" onPress={() => router.navigate("/training")} />
        </Card>
      )}

      {spine && (
        <Card>
          <Eyebrow>Today&apos;s targeted session</Eyebrow>
          {weakest ? (
            <Body>
              Thinnest domain: {weakest.domain} ({weakest.correct}/{weakest.total}). A focused
              run through Training starts there.
            </Body>
          ) : (
            <Body>
              No misses on that run. Take a fresh sample run in Training.
            </Body>
          )}
          <PrimaryButton label="Start in Training" onPress={() => router.navigate("/training")} />
        </Card>
      )}
    </Screen>
  );
}
