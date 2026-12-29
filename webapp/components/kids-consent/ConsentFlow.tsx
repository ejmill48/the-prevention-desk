"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  clearDeviceReceipt,
  readDeviceReceipt,
  saveDeviceReceipt,
  type DeviceReceipt,
} from "@/lib/kids-consent";
import {
  AFFIRMATION_STATEMENT,
  CONSENT_SCOPE_PLAIN,
  NOTICE_SECTIONS,
  NOTICE_VERSION,
} from "@/lib/kids-consent-notice";
import { KIDS_BANDS, BAND_C_HONEST_LABEL, type KidsBandId } from "@/lib/kids-bands";

/**
 * The Junior Fire Academy consent flow (Stage 2, Oct 26, 2026) —
 * GROWN-UP SURFACE ONLY. This component lives on /junior-fire-
 * academy, outside the Kids room's fenced file set, precisely
 * because it carries what the room's fences forbid there: forms,
 * inputs, and network calls — all of them a parent's, none of
 * them a child's.
 *
 * The flow is design §3.2, in order: (1) what a profile is →
 * (2) the parent's band selection, ON THIS DEVICE ONLY (the band
 * is held in this component's state and written nowhere — it is
 * never sent to the server; Stage 3's creation surface re-confirms
 * it from the parent) → a 13–15 selection leaves the flow for the
 * bridge panel → (3) the direct notice, in full → (4) the parent's
 * verification: account affirmation first (DP-1), email-plus for a
 * parent without an account → (5) the receipt lands on this device.
 *
 * COPY STATUS: the notice text is lib/kids-consent-notice.ts,
 * versioned there — v2 (the Condense Law condense) passed by Eric
 * Nov 7, 2026 and built through the re-consent mechanics.
 */

type Phase = "intro" | "notice" | "verify" | "emailed" | "done";

interface ConsentView {
  consentId: string;
  method: string;
  noticeVersion: string;
  consentedAt: string | null;
  status: string;
  receiptsIssued: number;
}

async function postConsent(payload: Record<string, unknown>): Promise<{ status: number; json: Record<string, unknown> }> {
  const res = await fetch("/api/kids-consent", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: res.status, json };
}

function NoticeText() {
  return (
    <div>
      <p>
        <b>What you are consenting to:</b> {CONSENT_SCOPE_PLAIN}
      </p>
      {NOTICE_SECTIONS.map((s) => (
        <section key={s.id} style={{ marginTop: 18 }}>
          <h3 style={{ marginBottom: 6 }}>{s.heading}</h3>
          {s.paragraphs.map((p, i) => (
            <p key={i} style={{ marginBottom: 8 }}>
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="fine" style={{ marginTop: 14 }}>
        Children&apos;s privacy notice version {NOTICE_VERSION}. Keep this page or print it — the version you agree
        to is recorded with your consent.
      </p>
    </div>
  );
}

function ReceiptCard({ receipt, note }: { receipt: DeviceReceipt; note?: string }) {
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ marginTop: 0 }}>This device&apos;s consent receipt</h3>
      <p>
        Receipt <code>{receipt.receiptId.slice(0, 8)}…</code> · scope: Junior Fire Academy profiles · notice{" "}
        {receipt.noticeVersion} · issued {new Date(receipt.issuedAt).toLocaleDateString()}.
      </p>
      <p>
        The receipt is what will unlock profile creation <b>on this device</b>. It holds nothing about your child —
        no name, no band, nothing. {note}
      </p>
    </div>
  );
}

function ExistingConsent({
  view,
  onChanged,
}: {
  view: ConsentView;
  onChanged: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deviceReceipt, setDeviceReceipt] = useState<DeviceReceipt | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const refreshReceipt = useCallback(() => {
    setDeviceReceipt(readDeviceReceipt());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: the device receipt is localStorage-only and initial state is the server-rendered default (null); a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed value also needs a cached-identity snapshot) — one mount/view-change update, no cascade (Inc35)
    refreshReceipt();
  }, [refreshReceipt, view]);

  const enableThisDevice = async () => {
    setBusy(true);
    setMsg(null);
    try {
    const { json } = await postConsent({ action: "issue-receipt" });
    if (json.state === "issued" && json.receipt) {
      saveDeviceReceipt(json.receipt as unknown as DeviceReceipt);
      refreshReceipt();
      onChanged();
    } else if (json.state === "stale-version") {
      setMsg("The privacy notice has changed since you consented. Agree to the current notice below to enable this device.");
    } else {
      setMsg("This device couldn't be enabled just now. Your consent itself is unchanged.");
    }
    } catch {
      setMsg("This device couldn't be enabled just now. Your consent itself is unchanged.");
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    setBusy(true);
    try {
      const { json } = await postConsent({ action: "revoke" });
      if (json.state === "revoked") {
        clearDeviceReceipt();
        onChanged();
      } else {
        setMsg("That didn't go through. Your consent is unchanged.");
      }
    } catch {
      setMsg("That didn't go through. Your consent is unchanged.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Your Junior Fire Academy consent</h2>
      <p>
        Status: <b>{view.status}</b> · method: {view.method === "account-affirmation" ? "your Desk account" : "email confirmation"} ·
        notice {view.noticeVersion}
        {view.consentedAt ? ` · consented ${new Date(view.consentedAt).toLocaleDateString()}` : ""} · receipts
        issued: {view.receiptsIssued}
      </p>
      <p>
        This record is about you, the parent. It holds nothing about your child — there is no child data in it to
        show, because none exists.
      </p>
      {view.status === "active" && (
        <>
          {deviceReceipt ? (
            <ReceiptCard receipt={deviceReceipt} note="This device is enabled." />
          ) : (
            <p>
              This device doesn&apos;t hold a receipt yet.{" "}
              <button type="button" className="btn" onClick={enableThisDevice} disabled={busy}>
                Enable this device
              </button>
            </p>
          )}
          {!confirming ? (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn alt" onClick={() => setConfirming(true)}>
                Withdraw my consent
              </button>
            </p>
          ) : (
            <div style={{ marginTop: 16 }}>
              <p>
                <b>Withdraw consent?</b> No new profile and no new device can be enabled under it, anywhere.
                Profiles already on a device are yours to delete on that device — withdrawing consent here
                can&apos;t reach into it, and the notice you agreed to says why. Your consent record itself is
                kept, closed, as proof the consent existed, on the schedule the notice states.
              </p>
              <button type="button" className="btn" onClick={revoke} disabled={busy}>
                Yes — withdraw my consent
              </button>{" "}
              <button type="button" className="btn alt" onClick={() => setConfirming(false)} disabled={busy}>
                Keep my consent
              </button>
            </div>
          )}
        </>
      )}
      {msg && <p role="alert">{msg}</p>}
    </div>
  );
}

export default function ConsentFlow({ manageToken }: { manageToken: string | null }) {
  const { user, ready } = useAuth();
  const [phase, setPhase] = useState<Phase>("intro");
  const [band, setBand] = useState<KidsBandId | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existing, setExisting] = useState<ConsentView | null>(null);
  const [receipt, setReceipt] = useState<DeviceReceipt | null>(null);
  const [manageView, setManageView] = useState<ConsentView | null>(null);
  const [manageState, setManageState] = useState<"loading" | "found" | "unknown">("loading");
  const [deviceReceipt, setDeviceReceipt] = useState<DeviceReceipt | null>(null);
  const [receiptState, setReceiptState] = useState<string | null>(null);

  const refreshDeviceReceipt = useCallback(async () => {
    const r = readDeviceReceipt();
    setDeviceReceipt(r);
    if (r) {
      try {
        const { json } = await postConsent({ action: "validate-receipt", receiptToken: r.token });
        setReceiptState(typeof json.state === "string" ? json.state : "unknown");
      } catch {
        setReceiptState("unknown");
      }
    } else {
      setReceiptState(null);
    }
  }, []);

  const refreshExisting = useCallback(async () => {
    if (manageToken) {
      try {
        const { json } = await postConsent({ action: "manage-view", manageToken });
        if (json.view) {
          setManageView(json.view as ConsentView);
          setManageState("found");
        } else {
          setManageState("unknown");
        }
      } catch {
        setManageState("unknown");
      }
      return;
    }
    if (user) {
      try {
        const { json } = await postConsent({ action: "my-consent" });
        setExisting((json.view as ConsentView | null) ?? null);
      } catch {
        setExisting(null);
      }
    }
    await refreshDeviceReceipt();
  }, [manageToken, user, refreshDeviceReceipt]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: manage-view/my-consent setState runs after an awaited fetch; the only synchronous limb is the signed-out device-receipt hydration read above (localStorage, server-rendered null default) — no cascading render beyond that one read (Inc35)
    void refreshExisting();
  }, [refreshExisting]);

  /* ── Manage mode (method b, signed out): the parent's own record
        via the credential their confirmation email carried. ── */
  if (manageToken) {
    if (manageState === "loading") return <p>Loading your consent record…</p>;
    if (manageState === "unknown" || !manageView) {
      return (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>That manage link doesn&apos;t match a consent record</h2>
          <p>
            The link may have been replaced by a newer confirmation email — resends replace the link. Use the
            newest message, or start again below.
          </p>
          <p>
            <Link className="btn" href="/junior-fire-academy">
              Go to the consent page
            </Link>
          </p>
        </div>
      );
    }
    return (
      <ManageConsent
        view={manageView}
        manageToken={manageToken}
        onChanged={() => void refreshExisting()}
      />
    );
  }

  const affirm = async () => {
    setBusy(true);
    setError(null);
    try {
    const { status, json } = await postConsent({ action: "affirm" });
    if (status === 401) {
      setError("Your sign-in has lapsed. Sign in again, then come back to this page.");
      return;
    }
    if (json.receipt) {
      const r = json.receipt as unknown as DeviceReceipt;
      saveDeviceReceipt(r);
      setReceipt(r);
      setPhase("done");
      void refreshExisting();
    } else {
      setError("That didn't go through. Nothing was recorded — try again.");
    }
    } catch {
      setError("That didn't go through. Nothing was recorded — try again.");
    } finally {
      setBusy(false);
    }
  };

  const startEmail = async () => {
    setBusy(true);
    setError(null);
    try {
      const { status, json } = await postConsent({ action: "start-email", email });
      /* The emailed face is claimed only on the server's sent state
         (check-inbox, the route's one answer for every address
         state). Every other status lands in the existing error
         region with retry — never claiming sent. */
      if (status === 200 && json.ok === true && json.state === "check-inbox") {
        setPhase("emailed");
        return;
      }
      if (status === 400) {
        setError(typeof json.error === "string" ? json.error : "That email address doesn't look right.");
        return;
      }
      setError("That confirmation email couldn't be sent just now. Nothing was consented — please try again.");
    } catch {
      setError("That confirmation email couldn't be sent just now. Nothing was consented — please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {/* The parent's record card renders for EVERY status, not
          only active: after a withdrawal the parent must SEE the
          closed state they just made (the card prints its status
          and offers actions only while active) — the same honesty
          the manage view already gives email parents. The create
          flow below still renders for any non-active record, so
          re-consent stays one flow away. */}
      {existing && phase !== "done" && (
        <ExistingConsent view={existing} onChanged={() => void refreshExisting()} />
      )}

      {(!existing || existing.status !== "active") && phase !== "done" && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Create a Junior Fire Academy profile — for grown-ups</h2>

          {phase === "intro" && (
            <>
              <p>
                A profile gives your child a name, an age band, and a cast character inside Kids Corner, with
                their game progress and Passport stamps kept <b>on this device</b>. It is not an account. Nothing
                about your child is sent to The Prevention Desk — ever. A profile can be deleted on the device,
                in one act, at any time.
              </p>
              <p>
                Kids Corner itself stays free and open with no profile at all. A profile is only for keeping a
                child&apos;s place in the room on your own device.
              </p>
              <h3>First: your child&apos;s age band</h3>
              <p>
                Choose the band that fits your child. This choice stays on this device — it is not sent anywhere
                and it is not part of your consent record. Profiles are for children under 13.
              </p>
              <div className="cards">
                {KIDS_BANDS.map((b) => (
                  <label key={b.id} className="card" style={{ cursor: "pointer" }}>
                    <input
                      type="radio"
                      name="jfa-band"
                      checked={band === b.id}
                      onChange={() => setBand(b.id)}
                    />{" "}
                    <b>
                      {b.name} · {b.ages}
                    </b>
                    <br />
                    {b.blurb}
                  </label>
                ))}
              </div>
              {band === "C" && <p>{BAND_C_HONEST_LABEL}</p>}
              {band === "D" && (
                <div style={{ marginTop: 12 }}>
                  <h3>For ages 13–15: no junior profile</h3>
                  <p>
                    Teenagers don&apos;t get a junior profile and don&apos;t need your consent to learn here.
                    A 13–15-year-old holds their own teen account, on the adult side — it opens at signup,
                    and the parent or guardian they name is emailed that it is open, with standing rights
                    to review the record or close it. Nothing is carried over from any junior profile, and
                    nothing about them enters Kids Corner.
                  </p>
                  <p>
                    <Link className="btn" href="/signup">
                      Create a teen account
                    </Link>{" "}
                    <Link className="btn alt" href="/start-here">
                      The Fire/EMS Cadets bridge on Start Here
                    </Link>
                  </p>
                </div>
              )}
              {band && band !== "D" && (
                <p style={{ marginTop: 16 }}>
                  <button type="button" className="btn" onClick={() => setPhase("notice")}>
                    Continue to the privacy notice
                  </button>
                </p>
              )}
            </>
          )}

          {phase === "notice" && (
            <>
              <h3 style={{ marginTop: 0 }}>The children&apos;s privacy notice</h3>
              <NoticeText />
              <p style={{ marginTop: 16 }}>
                <button type="button" className="btn" onClick={() => setPhase("verify")}>
                  I&apos;ve read the notice
                </button>{" "}
                <button type="button" className="btn alt" onClick={() => setPhase("intro")}>
                  Back
                </button>
              </p>
            </>
          )}

          {phase === "verify" && (
            <>
              <h3 style={{ marginTop: 0 }}>Prove you&apos;re the parent, then consent</h3>
              <label style={{ display: "block", marginBottom: 14 }}>
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />{" "}
                {AFFIRMATION_STATEMENT}
              </label>
              {ready && user ? (
                <>
                  <p>
                    You&apos;re signed in as <b>{user.email}</b>. Your account is the proof of who is
                    consenting — nothing new is collected.
                  </p>
                  <button type="button" className="btn" onClick={affirm} disabled={!agreed || busy}>
                    Give consent and create the profile
                  </button>
                  <p className="fine" style={{ marginTop: 10 }}>
                    Profile creation itself opens in Kids Corner&apos;s grown-up gate; this consent and this
                    device&apos;s receipt are what unlock it.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <b>One-tap route:</b> sign in with your own Desk account and consent in one tap — no new
                    information collected.
                  </p>
                  <p>
                    <Link className="btn alt" href="/login">
                      Sign in
                    </Link>{" "}
                    <Link className="btn alt" href="/signup">
                      Create your account
                    </Link>
                  </p>
                  <h4>Or consent by email — no account needed</h4>
                  <p>
                    We&apos;ll send one confirmation message to <b>your</b> email address (an adult&apos;s
                    address, used for this and nothing else). Open the link in it and confirm — that second
                    step is the proof. If you never confirm, the address is deleted automatically after 30
                    days.
                  </p>
                  <label style={{ display: "block", marginBottom: 10 }}>
                    Your email address
                    <br />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      style={{ width: "100%", maxWidth: 420 }}
                    />
                  </label>
                  <button type="button" className="btn" onClick={startEmail} disabled={!agreed || busy || !email}>
                    Email me the confirmation link
                  </button>
                </>
              )}
              {error && (
                <p role="alert" style={{ marginTop: 12 }}>
                  {error}
                </p>
              )}
              <p style={{ marginTop: 14 }}>
                <button type="button" className="btn alt" onClick={() => setPhase("notice")}>
                  Back to the notice
                </button>
              </p>
            </>
          )}

          {phase === "emailed" && (
            <>
              <h3 style={{ marginTop: 0 }}>Check your inbox</h3>
              <p>
                If a confirmation message was needed for that address, it&apos;s on its way. Open the link in it
                to finish consenting — the link also carries your manage link, the one to keep: it&apos;s how
                you see or withdraw this consent later without an account.
              </p>
              <p>
                Nothing is consented until you open that link and confirm. If you never do, the address is
                deleted automatically after 30 days and can never be used for anything else.
              </p>
            </>
          )}
        </div>
      )}

      {phase === "done" && receipt && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Consent recorded — thank you</h2>
          <p>
            Your consent is on record: who consented, when, and the exact notice version you agreed to. That
            record is about you — it contains nothing about your child.
          </p>
          <ReceiptCard
            receipt={receipt}
            note="When profile creation opens in Kids Corner's grown-up gate, this is the device that can create one."
          />
          <p style={{ marginTop: 14 }}>
            <Link className="btn" href="/kids-corner">
              Back to Kids Corner
            </Link>
          </p>
        </div>
      )}

      {deviceReceipt && phase !== "done" && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 style={{ marginTop: 0 }}>This device&apos;s receipt</h3>
          <p>
            Receipt <code>{deviceReceipt.receiptId.slice(0, 8)}…</code> · notice {deviceReceipt.noticeVersion} ·
            issued {new Date(deviceReceipt.issuedAt).toLocaleDateString()} · server check:{" "}
            <b>
              {receiptState === "valid"
                ? "valid — this device can create a profile when creation opens"
                : receiptState === "stale-version"
                  ? "an older notice version — re-consent to the current notice before creating a profile"
                  : receiptState === "revoked"
                    ? "withdrawn — it no longer unlocks anything"
                    : "not recognized"}
            </b>
            .
          </p>
        </div>
      )}
    </div>
  );
}

function ManageConsent({
  view,
  manageToken,
  onChanged,
}: {
  view: ConsentView;
  manageToken: string;
  onChanged: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const enable = async () => {
    setBusy(true);
    try {
    const { json } = await postConsent({ action: "issue-receipt", manageToken });
    if (json.state === "issued" && json.receipt) {
      saveDeviceReceipt(json.receipt as unknown as DeviceReceipt);
      setMsg("This device now holds its receipt.");
      onChanged();
    } else if (json.state === "stale-version") {
      setMsg("The privacy notice has changed since you consented. Consent again to the current notice to enable this device.");
    } else {
      setMsg("This device couldn't be enabled just now. Your consent itself is unchanged.");
    }
    } catch {
      setMsg("This device couldn't be enabled just now. Your consent itself is unchanged.");
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    setBusy(true);
    try {
      const { json } = await postConsent({ action: "revoke", manageToken });
      if (json.state === "revoked") {
        clearDeviceReceipt();
        onChanged();
      } else {
        setMsg("That didn't go through. Your consent is unchanged.");
      }
    } catch {
      setMsg("That didn't go through. Your consent is unchanged.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Your Junior Fire Academy consent</h2>
      <p>
        Status: <b>{view.status}</b> · method: email confirmation · notice {view.noticeVersion}
        {view.consentedAt ? ` · consented ${new Date(view.consentedAt).toLocaleDateString()}` : ""} · receipts
        issued: {view.receiptsIssued}
      </p>
      <p>This record is about you, the parent. It holds nothing about your child, because none exists here.</p>
      {view.status === "active" && (
        <>
          <p>
            <button type="button" className="btn" onClick={enable} disabled={busy}>
              Enable this device
            </button>
          </p>
          {!confirming ? (
            <p>
              <button type="button" className="btn alt" onClick={() => setConfirming(true)}>
                Withdraw my consent
              </button>
            </p>
          ) : (
            <div>
              <p>
                <b>Withdraw consent?</b> No new profile and no new device can be enabled under it, anywhere.
                Profiles already on a device are yours to delete on that device — withdrawing here can&apos;t
                reach into it. Your consent record itself is kept, closed, as proof the consent existed, on
                the schedule the notice states.
              </p>
              <button type="button" className="btn" onClick={revoke} disabled={busy}>
                Yes — withdraw my consent
              </button>{" "}
              <button type="button" className="btn alt" onClick={() => setConfirming(false)} disabled={busy}>
                Keep my consent
              </button>
            </div>
          )}
        </>
      )}
      {msg && <p role="alert">{msg}</p>}
      <div style={{ marginTop: 20 }}>
        <h3>The notice you agreed to</h3>
        <NoticeText />
      </div>
    </div>
  );
}
