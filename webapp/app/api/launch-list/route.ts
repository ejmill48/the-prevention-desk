import { NextResponse } from "next/server";
import { safeNext } from "@/lib/returnTo";
import { clientIp, createRateLimiter } from "@/lib/rate-limit.server";

/**
 * POST /api/launch-list — launch-list capture from the public gate page
 * (Eric's direction, Oct 20, 2026; copy + spec: files/Marketing Strategy -
 * Pre-Launch List and Launch - 2026-10-20.md §1).
 *
 * Exempt from the proxy gate by path (like /api/gate): this is the one
 * public write the gated estate accepts. It stores a single opt-in signup
 * in the PRODUCTION Supabase project's `launch_list` table (migration
 * 0020_launch_list.sql) — deliberately NOT the site's dev backend: the list
 * is a production artifact and lives in prod from day one.
 *
 * Storage goes through PostgREST with the prod project's ANON key. RLS +
 * grants make that key insert-only on this table (no SELECT), so the
 * endpoint can write and can never read the list back. Duplicates hit the
 * email unique index (409 / 23505) and are answered with the same success
 * state as a fresh signup — no error leak, no duplicate row.
 *
 * Abuse controls: a honeypot field (filled => pretend success, store
 * nothing) and a basic per-IP rate limit (exceeded => pretend success,
 * store nothing). No confirmation email is sent — no sender exists until
 * the launch sitting wires the provider of record (Resend, free tier;
 * seat decision Nov 1, 2026 — Postmark was planned, never bought); the
 * success state is the whole flow.
 *
 * Klaviyo bridge (Oct 26, 2026 — coordinator charge; Eric's instruction:
 * every signup until launch gets the First Due welcome): after a
 * SUCCESSFUL store above, the signup is also subscribed through
 * Klaviyo's profile-subscription endpoint into the Desk List (WyLvUY),
 * which is what fires the list-triggered welcome flow of record
 * (YcT8MW, "Added to List"). The call is a FRESH subscribe: email +
 * consent, no historical_import flag and no consented_at — Klaviyo's
 * endpoint schema reserves consented_at for historical consent syncs
 * and rejects it when the historical_import flag is absent; on a fresh
 * subscribe Klaviyo stamps the consent at processing time (now), which
 * is the current-timestamp semantics wanted. A backdated/historical
 * import, by contrast, would add the profile WITHOUT firing the flow.
 * The bridge is FAIL-QUIET: Supabase is the
 * capture system of record, so any bridge failure (missing key,
 * timeout, 4xx/5xx) is logged server-side with retry context and never
 * changes the response the browser gets.
 */

const CERT_OPTIONS = new Set([
  "Fire Inspector II",
  "Fire Inspector I",
  "EMT",
  "Firefighter I/II",
  "NFPA CFI",
  "HazMat",
  "Crew / department",
  "Not sure yet",
]);

// Desk List of record in Klaviyo (the list the welcome flow YcT8MW
// triggers on). An identifier, not a secret — the private key below is
// the only credential.
const KLAVIYO_DESK_LIST_ID = "WyLvUY";
// KLAVIYO_API_BASE_URL is an optional override seam for rig/staging
// proof (the harness and rig point the bridge at a stub); unset in
// production, where the base is Klaviyo's real API host.
const KLAVIYO_API_BASE = (
  process.env.KLAVIYO_API_BASE_URL ?? "https://a.klaviyo.com"
).replace(/\/$/, "");
const KLAVIYO_SUBSCRIBE_URL = `${KLAVIYO_API_BASE}/api/profile-subscription-bulk-create-jobs/`;
// Pinned API revision (Klaviyo requires one). The payload shape used
// here is stable across revisions back to 2023-10-15.
const KLAVIYO_REVISION = "2024-10-15";
const KLAVIYO_TIMEOUT_MS = 5000;

/**
 * Subscribe a freshly stored signup to the Desk List in Klaviyo.
 * Never throws and never blocks the signup's answer beyond its own
 * bounded timeout: the store already succeeded, and this bridge is a
 * mirror, not a second system of record. Success = Klaviyo accepted
 * the job (202; any 2xx is treated as bridged — subscribing an existing
 * profile is a no-op success on Klaviyo's side, so the bridge is
 * idempotent-shaped across double-submits).
 */
async function bridgeToKlaviyoDeskList(email: string, source: string): Promise<void> {
  const apiKey = process.env.KLAVIYO_PRIVATE_API_KEY ?? "";
  if (!apiKey) {
    console.error(
      `[launch-list] klaviyo bridge skipped: KLAVIYO_PRIVATE_API_KEY unset (email ${email}, source ${source}) — retry by hand: subscribe this email to list ${KLAVIYO_DESK_LIST_ID}.`,
    );
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KLAVIYO_TIMEOUT_MS);
  try {
    const resp = await fetch(KLAVIYO_SUBSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${apiKey}`,
        revision: KLAVIYO_REVISION,
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        data: {
          type: "profile-subscription-bulk-create-job",
          attributes: {
            custom_source: `Prevention Desk gate signup (${source})`,
            profiles: {
              data: [
                {
                  type: "profile",
                  attributes: {
                    email,
                    subscriptions: {
                      email: {
                        marketing: {
                          // Fresh subscribe: consent only. NO consented_at
                          // (the endpoint rejects it without the
                          // historical_import flag — Klaviyo stamps fresh
                          // consent at processing time) and NO
                          // historical_import (an import would not fire
                          // the welcome flow).
                          consent: "SUBSCRIBED",
                        },
                      },
                    },
                  },
                },
              ],
            },
          },
          relationships: {
            list: {
              data: { type: "list", id: KLAVIYO_DESK_LIST_ID },
            },
          },
        },
      }),
      signal: controller.signal,
    });
    if (resp.status >= 200 && resp.status < 300) {
      return;
    }
    const detail = await resp.text().catch(() => "");
    console.error(
      `[launch-list] klaviyo bridge failed: status ${resp.status} (email ${email}, source ${source}) — retry by hand: subscribe this email to list ${KLAVIYO_DESK_LIST_ID}. Detail: ${detail.slice(0, 300)}`,
    );
  } catch {
    console.error(
      `[launch-list] klaviyo bridge failed: network error or timeout (email ${email}, source ${source}) — retry by hand: subscribe this email to list ${KLAVIYO_DESK_LIST_ID}.`,
    );
  } finally {
    clearTimeout(timer);
  }
}

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Inc238: the limiter mechanism (Map/prune/evict/IP-read, LN-L1
// bounded at 10,000 tracked IPs) moved verbatim into
// lib/rate-limit.server.ts as the estate's one shared limiter; this
// route's limit and answers are unchanged — 5 hits / 10 min per IP,
// exceeded => pretend success, store nothing. Per-instance and
// forwarding-header residuals are named in the shared module.
const rateLimiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const nextRaw = String(form?.get("next") ?? "/");
  // Inc236: safeNext also rejects backslash tricks ("/\evil.com"
  // resolves off-site via new URL); fallback "/" preserved exactly.
  const next = safeNext(nextRaw) ?? "/";

  const back = new URL(next, request.url);
  back.searchParams.delete("e");
  back.searchParams.delete("l");
  back.searchParams.delete("le");

  const succeed = () => {
    back.searchParams.set("l", "1");
    return NextResponse.redirect(back, 303);
  };
  const fail = (code: "1" | "2") => {
    back.searchParams.set("le", code);
    return NextResponse.redirect(back, 303);
  };

  // Honeypot: a filled hidden field means a bot — answer with success,
  // store nothing.
  if (String(form?.get("website") ?? "").trim() !== "") {
    return succeed();
  }

  if (rateLimiter.hit(clientIp(request.headers))) {
    return succeed();
  }

  const email = String(form?.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (email.length < 3 || email.length > 254 || !EMAIL_SHAPE.test(email)) {
    return fail("1");
  }

  const certRaw = String(form?.get("cert_interest") ?? "");
  const certInterest = CERT_OPTIONS.has(certRaw) ? certRaw : null;

  const sourceRaw = String(form?.get("source") ?? "");
  // Source tags of record: "gate" (the gate page), "sprint" (the
  // sprint door), "tab-map" (the Tab Map free door, Idea Run #2,
  // Oct 26, 2026), and "quick10" (the Quick 10 free door, B-1a build,
  // Oct 31, 2026 — that door rides THIS rail by its build charge:
  // same Supabase capture of record, same fail-quiet Klaviyo bridge,
  // the source tag is the only difference). Anything unrecognized
  // still falls back to "gate".
  const source =
    sourceRaw === "sprint" ||
    sourceRaw === "gate" ||
    sourceRaw === "tab-map" ||
    sourceRaw === "quick10"
      ? sourceRaw
      : "gate";

  const url = process.env.LAUNCH_LIST_SUPABASE_URL ?? "";
  const anonKey = process.env.LAUNCH_LIST_SUPABASE_ANON_KEY ?? "";
  if (!url || !anonKey) {
    console.error(
      "[launch-list] LAUNCH_LIST_SUPABASE_URL / _ANON_KEY unset — signup not stored.",
    );
    return fail("2");
  }

  try {
    const resp = await fetch(`${url.replace(/\/$/, "")}/rest/v1/launch_list`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        email,
        cert_interest: certInterest,
        source,
      }),
    });
    if (resp.status === 201) {
      // Store of record landed — mirror the signup into Klaviyo so the
      // Desk List welcome flow fires. Fail-quiet by design (see
      // bridgeToKlaviyoDeskList): the answer below is the same whatever
      // the bridge did.
      await bridgeToKlaviyoDeskList(email, source);
      return succeed();
    }
    if (resp.status === 409) {
      const body = await resp.text().catch(() => "");
      // Unique-violation on the email index = already on the list.
      if (body.includes("23505")) {
        return succeed();
      }
    }
    console.error(
      `[launch-list] store failed: PostgREST status ${resp.status} source ${source} (email domain ${
        email.split("@")[1] ?? "?"
      })`,
    );
    return fail("2");
  } catch {
    console.error("[launch-list] store failed: network error reaching PostgREST.");
    return fail("2");
  }
}
