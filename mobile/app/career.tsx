import React from "react";
import { useJourney } from "../lib/journey";
import SignInForm from "../components/SignInForm";
import { Body, Card, Eyebrow, Muted, Screen, Title } from "../components/ui";

/**
 * Career — the member's professional record, read from the same
 * spine the website profile reads (GET /api/member/record): the
 * story the member wrote about their own service, and their one
 * structured goal. Read-only in this build — the writing surfaces
 * stay on the website — and honest about emptiness: an unwritten
 * story shows as unwritten, never dressed up.
 */
export default function CareerScreen() {
  const journey = useJourney();
  const spine = journey.status === "signed-in" ? journey.spine : null;

  return (
    <Screen>
      <Title>Career</Title>

      {journey.status === "booting" && (
        <Card>
          <Muted>Checking your account…</Muted>
        </Card>
      )}

      {(journey.status === "signed-out" || journey.status === "session-expired") && (
        <>
          <Card>
            <Body>
              {journey.status === "session-expired"
                ? "Your mobile session expired. Sign in again to see your record."
                : "Your professional record lives behind your account. Sign in to see it."}
            </Body>
          </Card>
          <SignInForm />
        </>
      )}

      {journey.status === "offline" && (
        <Card>
          <Eyebrow>Offline</Eyebrow>
          <Body>The Desk can&apos;t be reached, so your record isn&apos;t shown as current.</Body>
        </Card>
      )}

      {journey.status === "server-error" && (
        <Card>
          <Eyebrow>The Desk answered</Eyebrow>
          <Body>
            The Desk was reached, but your record request came back with an error, so your
            record isn&apos;t shown as current. This is not a connection problem.
          </Body>
          {journey.serverError ? <Muted>{journey.serverError}</Muted> : null}
        </Card>
      )}

      {spine && (
        <>
          <Card>
            <Eyebrow>Your story</Eyebrow>
            {spine.record.story.started || spine.record.story.now || spine.record.story.headed ? (
              <>
                {spine.record.story.started ? (
                  <Body>Where I started: {spine.record.story.started}</Body>
                ) : null}
                {spine.record.story.now ? <Body>Where I am: {spine.record.story.now}</Body> : null}
                {spine.record.story.headed ? (
                  <Body>Where I&apos;m headed: {spine.record.story.headed}</Body>
                ) : null}
                {spine.record.story.why ? <Body>Why: {spine.record.story.why}</Body> : null}
              </>
            ) : (
              <Muted>
                You haven&apos;t written your story yet. It lives on the website under your
                profile — the app reads the same record.
              </Muted>
            )}
          </Card>
          <Card>
            <Eyebrow>Your goal</Eyebrow>
            {spine.record.goal.statement ? (
              <>
                <Body>{spine.record.goal.statement}</Body>
                <Muted>
                  {[
                    spine.record.goal.cert ? `Cert: ${spine.record.goal.cert.toUpperCase()}` : null,
                    spine.record.goal.date ? `Date: ${spine.record.goal.date}` : null,
                    spine.record.goal.state ? `State: ${spine.record.goal.state}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Muted>
              </>
            ) : (
              <Muted>No goal on file yet. Set one on the website; it will read here too.</Muted>
            )}
          </Card>
        </>
      )}
    </Screen>
  );
}
