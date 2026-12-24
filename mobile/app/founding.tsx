import React from "react";
import DeskWebView from "../components/DeskWebView";

/**
 * Founding reservations — the mirrored founding surface (App
 * Mirror, Route W, Dec 11, 2026; this screen replaces the Release 6
 * build's unsurfaced text, which misstated the facts — it named a
 * November 18, 2026 close and parked rails; the founding window of
 * record closes Dec 12, 2026, and the reservations machinery serves
 * on the site).
 *
 * There is no standalone founding route in the web estate: the
 * founding shelf lives on the homepage gate face (seat's naming,
 * Nov 9, 2026). Under the mirror ruling the screen carries that
 * face itself, inside the app, on the member's own session —
 * DeskWebView at the homepage — instead of describing it.
 *
 * Registered but NOT surfaced — the same disposition as before:
 * this route is registered in the shell (href: null), and no tab
 * or door points here. It surfaces only when the reservations
 * machinery itself opens, a separate act under the selling
 * posture. Do not build a reservations flow.
 */
export default function FoundingScreen() {
  return <DeskWebView path="/" title="Founding reservations" />;
}
