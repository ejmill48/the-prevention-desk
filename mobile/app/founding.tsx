import React from "react";
import { openWebLink, WEB_LINKS } from "../lib/weblinks";
import { Body, Card, Eyebrow, GhostButton, Muted, Screen, Title } from "../components/ui";

/**
 * Founding reservations — the native LINK opens the HOMEPAGE, the gate
 * face carrying the founding shelf (seat's naming, Nov 9, 2026, Gmail
 * 1a1c2920872996a6). There is no standalone founding route in the web
 * estate, and /pricing carries no reservations machinery.
 *
 * Registered but NOT surfaced — the same disposition as /claim: this
 * route is registered in the shell (href: null), and no tab or door on
 * any tab points here. It surfaces only when the reservations machinery
 * itself opens, a separate act under the selling posture and the printed
 * Nov 18 close. Do not build a reservations flow.
 */
export default function FoundingScreen() {
  return (
    <Screen>
      <Title>Founding reservations</Title>
      <Card>
        <Eyebrow>On the website</Eyebrow>
        <Body>
          Founding reservations live as a shelf on the homepage gate face — half-down
          deposits beside the founding prices. Reservations close November 18, 2026.
          The rails behind it are parked — no deposit can be taken.
        </Body>
        <GhostButton
          label="Open the founding shelf"
          onPress={() => void openWebLink(WEB_LINKS.founding)}
        />
        <Muted>The founding shelf opens on the website.</Muted>
      </Card>
    </Screen>
  );
}
