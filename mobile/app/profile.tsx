import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useJourney } from "../lib/journey";
import SignInForm from "../components/SignInForm";
import { openWebLink, WEB_LINKS } from "../lib/weblinks";
import { Body, Card, Eyebrow, GhostButton, Muted, PrimaryButton, Screen, Title, palette } from "../components/ui";

/**
 * Profile — the account face of the journey: identity and tier
 * from the server (never from the device), the saved favorites,
 * the diagnostic posture, the recent graded runs, sign-out, and
 * the danger zone.
 *
 * Sign-out is the bridge contract: revoke the device's token on
 * the server (best effort — offline still signs out), destroy the
 * local copy ALWAYS (lib/mobile-session.ts). Station Mode's
 * seal-and-wipe is the same seam: destroyMobileToken() is wired
 * into the journey's sign-out and deletion paths.
 *
 * The danger zone mirrors the website's own two-step flow
 * (webapp components/DeleteAccount.tsx): open the confirmation,
 * read what deletion does in plain language, then type the
 * account email under Eric's question — printed here exactly as
 * it stands on the web, word for word — and press the final
 * button. No one-click path.
 */
export default function ProfileScreen() {
  const journey = useJourney();
  const spine = journey.status === "signed-in" ? journey.spine : null;

  return (
    <Screen>
      <Title>Profile</Title>

      {journey.notice && (
        <Card>
          <Body>{journey.notice}</Body>
          <GhostButton label="Dismiss" onPress={journey.clearNotice} />
        </Card>
      )}

      {journey.status === "booting" && (
        <Card>
          <Muted>Checking your account…</Muted>
        </Card>
      )}

      {journey.status === "offline" && (
        <Card>
          <Eyebrow>Offline</Eyebrow>
          <Body>
            The Desk can&apos;t be reached. Nothing on this screen is presented as your current
            standing.
          </Body>
          <PrimaryButton label="Try again" onPress={() => void journey.refreshSpine()} />
        </Card>
      )}

      {journey.status === "server-error" && (
        <Card>
          <Eyebrow>The Desk answered</Eyebrow>
          <Body>
            The Desk was reached, but the request came back with an error — this is not a
            connection problem, and nothing here is presented as your current standing.
          </Body>
          {journey.serverError ? <Muted>{journey.serverError}</Muted> : null}
          <PrimaryButton label="Try again" onPress={() => void journey.refreshSpine()} />
        </Card>
      )}

      {(journey.status === "signed-out" || journey.status === "session-expired") && (
        <>
          {journey.status === "session-expired" && (
            <Card>
              <Body>Your mobile session expired. Sign in again to see your account.</Body>
            </Card>
          )}
          <SignInForm />
        </>
      )}

      <Card>
        <Eyebrow>On the website</Eyebrow>
        <Body>
          Buying, pricing, gifting, and the Station Store live on the website — the app opens
          them there instead of rebuilding them here.
        </Body>
        <GhostButton label="Gift a packet" onPress={() => void openWebLink(WEB_LINKS.gift)} />
        <GhostButton label="Pricing" onPress={() => void openWebLink(WEB_LINKS.pricing)} />
        <GhostButton label="Buy" onPress={() => void openWebLink(WEB_LINKS.buy)} />
        <GhostButton
          label="Station Store"
          onPress={() => void openWebLink(WEB_LINKS.stationStore)}
        />
      </Card>

      <Card>
        <Eyebrow>Membership &amp; upgrades</Eyebrow>
        <Body>
          Your membership and the owner ladder live on the website — the app opens them
          there instead of rebuilding them here.
        </Body>
        <GhostButton
          label="Manage membership"
          onPress={() => void openWebLink(WEB_LINKS.membership)}
        />
        <GhostButton
          label="Guide owner upgrade"
          onPress={() => void openWebLink(WEB_LINKS.guideUpgrade)}
        />
        <GhostButton
          label="Gauge owner completion"
          onPress={() => void openWebLink(WEB_LINKS.gaugeUpgrade)}
        />
        <GhostButton
          label="Inspector II guide upgrade"
          onPress={() => void openWebLink(WEB_LINKS.fi2GuideUpgrade)}
        />
      </Card>

      {spine && (
        <>
          <Card>
            <Eyebrow>Account</Eyebrow>
            <Body>{spine.unlock.name ?? spine.unlock.email}</Body>
            <Muted>
              {spine.unlock.email} · Tier: {spine.unlock.tier}
            </Muted>
            <PrimaryButton label="Sign out" onPress={() => void journey.signOut()} />
            <Muted>
              Signing out revokes this device&apos;s mobile token on the server and wipes it
              from the device — the same seal-and-wipe Station Mode uses.
            </Muted>
          </Card>

          <Card>
            <Eyebrow>Favorites</Eyebrow>
            {spine.favorites.length > 0 ? (
              spine.favorites.map((f) => <Body key={f}>★ {f}</Body>)
            ) : (
              <Muted>Nothing starred yet. Favorites you save on the website read here too.</Muted>
            )}
          </Card>

          <Card>
            <Eyebrow>Diagnostic</Eyebrow>
            {spine.diagnostic.enrolled ? (
              <Body>
                {spine.diagnostic.sessions.length} session
                {spine.diagnostic.sessions.length === 1 ? "" : "s"} on file
                {spine.diagnostic.sessions[0]
                  ? ` · latest sprint: ${String(spine.diagnostic.sessions[0].sprint.status)}`
                  : ""}
                .
              </Body>
            ) : (
              <Body>{spine.diagnostic.note}</Body>
            )}
          </Card>

          <Card>
            <Eyebrow>Recent graded runs</Eyebrow>
            {spine.attempts.length > 0 ? (
              spine.attempts.slice(0, 5).map((a) => (
                <Muted key={a.id}>
                  {a.cert.toUpperCase()} {a.mode} — {a.correct}/{a.total} ({Math.round(a.pct)}%) ·{" "}
                  {a.createdAt.slice(0, 10)}
                </Muted>
              ))
            ) : (
              <Muted>No graded runs yet. The sample quiz in Simulations is the first one.</Muted>
            )}
          </Card>

          <DangerZone email={spine.unlock.email} />
        </>
      )}
    </Screen>
  );
}

function DangerZone({ email }: { email: string }) {
  const journey = useJourney();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim().toLowerCase() === email.trim().toLowerCase();

  async function onDelete() {
    if (!matches || busy) return;
    setBusy(true);
    setError(null);
    const res = await journey.deleteAccount(typed);
    setBusy(false);
    if (res.error) setError(res.error);
  }

  return (
    <Card>
      <Eyebrow>Account — permanent action</Eyebrow>
      <Body>Delete my account</Body>
      <Muted>
        Deleting your account permanently removes your sign-in, your profile, your saved
        diagnostics and practice history, your tutor conversations, and your library — packets
        and PLUS end with the account. This cannot be undone. If you&apos;re not sure,
        there&apos;s no deadline — sign out instead and everything stays right where you left it.
      </Muted>
      {!open ? (
        <GhostButton label="Delete my account…" onPress={() => setOpen(true)} />
      ) : (
        <View style={styles.danger}>
          <Text style={styles.question}>
            Are you sure you want to give up on your career and goals?
          </Text>
          <Text style={styles.label}>Type your account email — {email} — to confirm</Text>
          <TextInput
            style={styles.input}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="off"
            placeholder={email}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <PrimaryButton
            label={busy ? "Deleting…" : "Permanently delete my account"}
            onPress={() => void onDelete()}
            disabled={!matches || busy}
          />
          <GhostButton
            label="Keep my account"
            onPress={() => {
              setOpen(false);
              setTyped("");
              setError(null);
            }}
            disabled={busy}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  danger: { gap: 10, marginTop: 6 },
  question: { fontWeight: "700", fontSize: 16, color: palette.ink },
  label: { fontSize: 13, fontWeight: "600", color: palette.ink },
  input: {
    borderColor: palette.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 15,
    backgroundColor: "#fff",
    color: palette.ink,
  },
  error: { color: palette.ember, fontSize: 14 },
});
