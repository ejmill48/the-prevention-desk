"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { CLARITY_ID, isClarityExcludedPath } from "@/lib/clarity";

/**
 * Mounts the Microsoft Clarity tag once at the root layout.
 *
 * Dormant while NEXT_PUBLIC_CLARITY_ID is unset (lib/clarity.ts) —
 * renders nothing, so an unconfigured build ships zero Clarity code.
 *
 * Under-18 stand-down, deliberate in code (the AnalyticsLoader FE6-04
 * standard): on Kids Corner and Junior Fire Academy routes this
 * renders NOTHING — suppressed in render code, so prerendered HTML
 * for those trees ships zero Clarity references and no configuration
 * change can switch the tag on inside them.
 *
 * G-22 unload hardening (Eric's tap at the seat, Oct 29, 2026): the
 * render suppression above governs what a route's HTML carries, but a
 * root-mounted tag outlives it across client-side navigation — a
 * session that loaded the tag on an adult route kept the runtime
 * alive on a junior route reached in-app (QA verification, Oct 29:
 * window.clarity + the injected tag script persist in the DOM; zero
 * requests observed on the junior leg under the test ID, the real
 * bundle's behavior not determinable locally). The watcher below
 * closes that path: on any route change INTO a junior route it tears
 * the tag down (consent revoked through Clarity's Consent API, the
 * vendor's injected script elements removed, Clarity's first-party
 * cookies expired, and window.clarity replaced with a sink that
 * discards every call — nothing queues, nothing sends), and it does
 * not resurrect mid-route. On navigation back OUT to an adult route
 * it re-injects the same bootstrap, restoring the ID-gated posture
 * exactly as landed; no consent signal is sent on the way back, so
 * the resume changes nothing about the posture the revoke disturbed
 * beyond the tag's own presence.
 *
 * The matcher is lib/clarity.ts's isClarityExcludedPath — the same
 * source the render suppression uses, so the watcher can never drift
 * from the exclusion it enforces.
 *
 * TEEN-SESSION GATE (Teen Account Model, Nov 1, 2026; spec §7):
 * Clarity never loads on a TEEN session, on any route — the gate
 * is the account's derived KIND, not the route (the junior-route
 * exclusion above is route-shaped; this one is session-shaped,
 * and the two compose as a union). The root layout reads the
 * kind server-side (getServerAccess) and passes it down as the
 * teenSession prop — but only when the Clarity ID is configured:
 * while the ID is unset (the dormant posture) the layout makes
 * no such read and this component renders nothing anyway, so
 * the gate costs the estate nothing until the sitting activates
 * the project, at which point it is already in the tree.
 *
 * Masking: the root layout's <body> carries data-clarity-mask="True"
 * whenever the ID is configured — Microsoft's documented per-element
 * masking API (Masking content, Microsoft Learn), which masks that
 * node and all its children and overrides the dashboard masking mode.
 * Body-wide, that is strict masking enforced in code: no answer
 * content, payment field, or personal data renders into a recording
 * in readable form. (Input contents are masked by Clarity in every
 * mode, per the same documentation.)
 */

/** The official install bootstrap, one string: the next/script render
 *  uses it for the initial load, and the watcher's resume path
 *  re-injects the identical body imperatively — next/script loads a
 *  given script only once per session, so a tag torn down on a junior
 *  route cannot return through the render path alone. */
const CLARITY_BOOTSTRAP = `(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window,document,"clarity","script","${CLARITY_ID}");`;

type ClarityCallable = {
  (...args: unknown[]): void;
  q?: unknown[];
  __pdSink?: boolean;
};

type ClarityWindow = { clarity?: ClarityCallable };

/** G-22 teardown: runs when the route enters a junior tree. */
function teardownClarity(): void {
  const w = window as unknown as ClarityWindow;
  const live = w.clarity;
  let stoodDown = false;
  if (typeof live === "function" && !live.__pdSink) {
    // Consent first, while the live API (or its queue stub) can still
    // hear it: deny both storage classes (Consent API v2), then the
    // v1 erase call — Microsoft's documented revocation, which
    // deletes Clarity's cookies and ends the current session.
    try {
      live("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    } catch {
      // Best effort only — the DOM teardown below does not depend on it.
    }
    try {
      live("consent", false);
    } catch {
      // Best effort only — the DOM teardown below does not depend on it.
    }
    stoodDown = true;
  }
  // Expire Clarity's first-party cookies directly as well: if the tag
  // had not finished loading when the route changed, the queued erase
  // call above never runs.
  for (const name of ["_clck", "_clsk"]) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
  // Remove the vendor's injected tag script(s) and our own bootstrap
  // element. The tag elements are created by the bootstrap's own DOM
  // insertion (not React-managed), and the bootstrap element's work
  // is done at first execution; both are inert once reached here.
  const tags = document.querySelectorAll('script[src*="clarity.ms"]');
  if (tags.length > 0) stoodDown = true;
  tags.forEach((el) => el.remove());
  document.getElementById("ms-clarity")?.remove();
  if (stoodDown) {
    // Neutralize the queue: any late clarity() call lands in a sink
    // that discards its arguments — nothing queues, nothing sends,
    // and nothing can resurrect the tag from inside the junior route.
    const sink: ClarityCallable = () => undefined;
    sink.q = [];
    sink.__pdSink = true;
    w.clarity = sink;
  }
}

/** G-22 resume: runs when the route stands on an adult tree. A no-op
 *  in the as-landed posture (tag element present); after a junior
 *  teardown it re-injects the bootstrap so the tag returns. */
function resumeClarity(): void {
  const w = window as unknown as ClarityWindow;
  if (document.querySelector('script[src*="clarity.ms"]')) return;
  const live = w.clarity;
  if (live && !live.__pdSink) return;
  // Drop the sink so the snippet installs the canonical queue
  // function, then run the identical bootstrap body.
  delete w.clarity;
  const el = document.createElement("script");
  el.textContent = CLARITY_BOOTSTRAP;
  document.head.appendChild(el);
  el.remove();
}

export default function ClarityLoader({
  teenSession = false,
}: {
  /** The session's derived kind is teen (layout's server read).
   *  Union with the route exclusion: either stands the tag down. */
  teenSession?: boolean;
}) {
  const pathname = usePathname();
  const excluded = isClarityExcludedPath(pathname) || teenSession;
  useEffect(() => {
    if (!CLARITY_ID) return;
    if (excluded) {
      teardownClarity();
    } else {
      resumeClarity();
    }
  }, [excluded]);
  if (!CLARITY_ID || excluded) return null;
  return (
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document -- App Router pattern: beforeInteractive scripts belong in the root layout tree (next/script reference, node_modules/next/dist/docs); the rule predates it and targets the Pages Router.
    <Script id="ms-clarity" strategy="beforeInteractive">
      {CLARITY_BOOTSTRAP}
    </Script>
  );
}
