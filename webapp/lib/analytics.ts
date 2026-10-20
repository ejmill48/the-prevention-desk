/**
 * Learning Loop funnel events — GoatCounter (files/Learning Loop -
 * 2026-10-17.md, "Pre-launch instrumentation"; built Oct 18, 2026).
 *
 * DORMANT until go-live, exactly like the static surfaces' analytics.js:
 * NEXT_PUBLIC_GOATCOUNTER_CODE is unset, so the loader injects nothing
 * and pdEvent() is a no-op — no network calls, nothing collected. At the
 * launch sitting the code is set in the Vercel env and counting starts;
 * no code change is needed then.
 *
 * No cookies, no cross-site tracking — GoatCounter counts pageviews and
 * these named events only, matching the promise on the Legal page.
 * Events are aggregate funnel steps (quiz starts/completions, buy clicks,
 * checkout starts); they never carry user ids, answers, or free text.
 */

const CODE = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE ?? "";

declare global {
  interface Window {
    goatcounter?: {
      count: (vars: { path: string; title?: string; event?: boolean }) => void;
    };
  }
}

let loaderInjected = false;

/** Inject the GoatCounter script once (client-side, from the root layout's
 *  AnalyticsLoader). A no-op while the code is unset. */
export function loadGoatCounter(): void {
  if (!CODE || loaderInjected || typeof document === "undefined") return;
  loaderInjected = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", `https://${CODE}.goatcounter.com/count`);
  document.head.appendChild(s);
}

/** Fire one funnel event, e.g. pdEvent("quiz-start", "emt/sample").
 *  A no-op until the loader is live (dormant pre-launch). */
export function pdEvent(name: string, detail?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.goatcounter?.count({
      path: `/event/${name}${detail ? `/${detail}` : ""}`,
      title: name,
      event: true,
    });
  } catch {
    // Analytics must never break a study session.
  }
}
