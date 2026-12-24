import React from "react";
import { openDeskDoor } from "../lib/weblinks";
import { Body, Card, Eyebrow, GhostButton, Muted, Screen, Title } from "../components/ui";

/**
 * Claim — the gift claim door (native parity tranche, W4, Nov 9, 2026).
 *
 * Registered but NOT surfaced: no tab, and no door on any tab points
 * here, until the seat rules the public paths at the Nov 14 V-7
 * go/no-go. The web door (/claim) is built in the serving
 * composition's tree and 404s on the served face as of Nov 9 — the
 * door opens the web counterpart when it serves.
 */
export default function ClaimScreen() {
  return (
    <Screen>
      <Title>Claim</Title>
      <Card>
        <Eyebrow>Receiving a gift</Eyebrow>
        <Body>
          A gift is claimed with the email it was sent to — the claim door walks the recipient
          in.
        </Body>
        <GhostButton label="Open the claim door" onPress={() => openDeskDoor("/claim", "Claim a gift")} />
        <Muted>The claim door opens here in the app, on the live Desk.</Muted>
      </Card>
    </Screen>
  );
}
