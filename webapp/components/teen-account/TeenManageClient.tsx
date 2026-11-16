"use client";

import { useEffect, useState } from "react";
import {
  MANAGE_AUTHORITY_NOTE,
  MANAGE_CANCEL_CLOSE_LABEL,
  MANAGE_EXPORT_LABEL,
  MANAGE_EXPORT_VERIFY_LABEL,
  MANAGE_HEADING,
  MANAGE_REVOKE_CONFIRM,
  MANAGE_REVOKE_LABEL,
  MANAGE_REVOKE_VERIFY_LABEL,
} from "@/lib/teen-account-notice";

/**
 * The parent's manage surface (Teen Account Model, spec §4 as
 * recalibrated; Q3 email-token links only — no parent account
 * exists; this link IS the credential for REVIEW). ANNEX #12:
 * the link alone no longer exports or closes — those two acts
 * run through the verification step (a fresh, single-use token
 * for the one action, emailed at the moment of asking; the
 * token returns on the link as `act`). The closing SPLITS:
 * suspension is immediate, deletion lands after the recovery
 * window, and the window is cancellable from this page. Keys
 * ride the query string into this client and are posted to
 * /api/teen-account per act; nothing is stored by this
 * component.
 */

interface View {
  notificationId: string;
  teenEmail: string;
  parentEmail: string;
  noticeVersion: string;
  notifiedAt: string;
  deliveryState: string;
  status: string;
  statusChangedAt: string;
  kind: string;
  closingDueAt: string | null;
  incidentOpen: boolean;
}

type State =
  | { phase: "loading" }
  | { phase: "unknown" }
  | { phase: "ready"; view: View }
  | { phase: "confirming-revoke"; view: View }
  | { phase: "revoked" };

export default function TeenManageClient({
  manageKey,
  actionToken,
}: {
  manageKey: string;
  actionToken?: string;
}) {
  const [state, setState] = useState<State>({ phase: "loading" });
  const [busy, setBusy] = useState(false);
  const [actToken, setActToken] = useState<string | null>(actionToken ?? null);
  const [verifySentFor, setVerifySentFor] = useState<"export" | "close-account" | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  async function loadView() {
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "manage-view", manageToken: manageKey }),
      });
      const data = (await res.json()) as { view?: View };
      if (res.ok && data.view) setState({ phase: "ready", view: data.view });
      else setState({ phase: "unknown" });
    } catch {
      setState({ phase: "unknown" });
    }
  }

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const res = await fetch("/api/teen-account", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "manage-view", manageToken: manageKey }),
        });
        const data = (await res.json()) as { view?: View };
        if (!live) return;
        if (res.ok && data.view) setState({ phase: "ready", view: data.view });
        else setState({ phase: "unknown" });
      } catch {
        if (live) setState({ phase: "unknown" });
      }
    })();
    return () => {
      live = false;
    };
  }, [manageKey]);

  async function requestToken(scope: "export" | "close-account") {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "request-action-token",
          manageToken: manageKey,
          scope,
        }),
      });
      const data = (await res.json()) as { state?: string };
      if (res.ok && data.state === "sent") {
        setVerifySentFor(scope);
      } else if (data.state === "frozen") {
        setNotice(
          "A review is open on this account, so this action is paused until the review is complete.",
        );
      } else {
        setNotice("That request didn't go through — try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onExport() {
    if (!actToken) {
      await requestToken("export");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "manage-export",
          manageToken: manageKey,
          actionToken: actToken,
        }),
      });
      const data = (await res.json()) as { record?: unknown; state?: string };
      if (res.ok && data.record) {
        const blob = new Blob([JSON.stringify(data.record, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "teen-account-record.json";
        a.click();
        URL.revokeObjectURL(url);
        setActToken(null);
        setNotice("Downloaded. A verification link works once — the next download asks for a fresh one.");
      } else {
        // A spent, expired, or other-action token: fall back to
        // asking for a fresh one for THIS action.
        setActToken(null);
        setNotice(
          "That verification link was already used, has expired, or was issued for a different action. Request a fresh one for this download.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function onRevoke() {
    if (!actToken) {
      await requestToken("close-account");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "revoke",
          manageToken: manageKey,
          actionToken: actToken,
        }),
      });
      const data = (await res.json()) as { state?: string };
      if (res.ok && data.state === "closing-scheduled") {
        setActToken(null);
        await loadView();
      } else if (data.state === "already-closed") {
        setState({ phase: "revoked" });
      } else {
        setActToken(null);
        setNotice(
          "That verification link was already used, has expired, or was issued for a different action. Request a fresh one to close the account.",
        );
        if (state.phase === "confirming-revoke") {
          setState({ phase: "ready", view: state.view });
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function onCancelClose() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/teen-account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "cancel-close", manageToken: manageKey }),
      });
      const data = (await res.json()) as { state?: string };
      if (res.ok && data.state === "cancelled") {
        await loadView();
      } else {
        setNotice("The closing couldn't be cancelled — write us at HereToHelp@thepreventiondesk.com and we'll help.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (state.phase === "loading") {
    return (
      <div className="card">
        <p>Reading your link…</p>
      </div>
    );
  }

  if (state.phase === "unknown") {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>This manage link doesn&apos;t work</h2>
        <p>
          Manage links live in the email we sent when the account opened, telling you it was
          open. If the account was closed, its link closed with it. If you were told about an
          account and can&apos;t find the message, write us at
          HereToHelp@thepreventiondesk.com and we&apos;ll help you reach the record another
          way.
        </p>
      </div>
    );
  }

  if (state.phase === "revoked") {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>The account is closed</h2>
        <p>
          The account and its learning record are deleted, and anything granted to the
          account was deleted with it. The notification record itself is kept for three
          years as proof you were told the account was open — it is the Desk&apos;s proof
          that the parent named at signup was told, under a named version of the notice,
          with standing rights from day one; it is used only for that proof, never for
          marketing or analytics — and then it is deleted. A new account can be opened with
          a fresh signup.
        </p>
      </div>
    );
  }

  const { view } = state;

  if (view.status === "revoked" && !view.closingDueAt) {
    return (
      <div className="card">
        <h2 style={{ marginTop: 0 }}>The account is closed</h2>
        <p>
          The account and its learning record are deleted, and anything granted to the
          account was deleted with it. The notification record itself is kept for three
          years as proof you were told the account was open, then deleted.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>{MANAGE_HEADING}</h2>
      <p>
        Account: <b>{view.teenEmail}</b>
        <br />
        Parent or guardian told: <b>{view.parentEmail}</b>
        <br />
        Told: {new Date(view.notifiedAt).toLocaleDateString()}{" "}
        (notice {view.noticeVersion})
        <br />
        Status: <b>{view.status}</b>
        {view.kind === "teen" && <> · a teen account (free layer; purchases open to adults on its behalf)</>}
        {view.kind === "standard" && <> · now a standard account</>}
      </p>
      <p style={{ marginTop: 12 }}>{MANAGE_AUTHORITY_NOTE}</p>
      {notice && (
        <p style={{ marginTop: 12 }} role="status">
          {notice}
        </p>
      )}
      {view.incidentOpen ? (
        <p style={{ marginTop: 16 }}>
          A review of this account&apos;s eligibility is open. While it is open, the account
          is paused and its record actions are frozen; we will write to the parent&apos;s
          email when the review is complete.
        </p>
      ) : view.closingDueAt ? (
        <div style={{ marginTop: 16 }}>
          <p>
            This account is closing. Sign-ins have stopped, and the account and its learning
            record will be deleted on{" "}
            <b>{new Date(view.closingDueAt).toLocaleDateString()}</b>. Until that date the
            closing can be cancelled and the account returns exactly as it was.
          </p>
          <p style={{ marginTop: 10 }}>
            <button type="button" className="btn" disabled={busy} onClick={() => void onCancelClose()}>
              {MANAGE_CANCEL_CLOSE_LABEL}
            </button>
          </p>
        </div>
      ) : (
        <>
          <p style={{ marginTop: 16 }}>
            <button type="button" className="btn" disabled={busy} onClick={() => void onExport()}>
              {actToken ? MANAGE_EXPORT_LABEL : MANAGE_EXPORT_VERIFY_LABEL}
            </button>
          </p>
          {verifySentFor === "export" && !actToken && (
            <p style={{ marginTop: 8 }} role="status">
              Your verification link is on its way to {view.parentEmail} — it works once,
              for this download, and only for a few minutes. Open it and the download is
              ready here.
            </p>
          )}
          {state.phase === "ready" && (
            <p style={{ marginTop: 22 }}>
              <button
                type="button"
                className="btn alt"
                disabled={busy}
                onClick={() => setState({ phase: "confirming-revoke", view })}
              >
                {MANAGE_REVOKE_LABEL}
              </button>
            </p>
          )}
          {state.phase === "confirming-revoke" && (
            <div style={{ marginTop: 16 }}>
              <p>{MANAGE_REVOKE_CONFIRM}</p>
              <p style={{ marginTop: 10 }}>
                <button type="button" className="btn" disabled={busy} onClick={() => void onRevoke()}>
                  {busy
                    ? "Working…"
                    : actToken
                      ? "Yes — suspend now and schedule the deletion"
                      : MANAGE_REVOKE_VERIFY_LABEL}
                </button>{" "}
                <button
                  type="button"
                  className="btn alt"
                  disabled={busy}
                  onClick={() => setState({ phase: "ready", view })}
                >
                  Keep the account
                </button>
              </p>
              {verifySentFor === "close-account" && !actToken && (
                <p style={{ marginTop: 8 }} role="status">
                  Your verification link is on its way to {view.parentEmail} — it works
                  once, for this closing, and only for a few minutes. Open it and the
                  closing can be finished here.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
