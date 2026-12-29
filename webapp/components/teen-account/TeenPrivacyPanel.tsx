"use client";

import { useEffect, useState } from "react";

/**
 * The teen's own privacy path (ANNEX #12 limb (6)) — the teen
 * account model's fourth face, on the teen's own profile:
 * VIEW their record · EXPORT it (the same narrowed document the
 * parent's verified claim releases) · CORRECT the display name
 * (the one field in the data set the teen owns outright) ·
 * REQUEST DELETION (recorded; the parent is told; the deletion
 * itself runs the estate's one path in the section below) — and
 * the SELF-CONFIRM conversion (limb (7)): the holder who has
 * turned 18 ahead of the account's conservative automatic date
 * attests adulthood through a single-use token sent to their
 * own email, and the account converts on it. Every act posts to
 * /api/teen-account with the session as the credential — the
 * server binds the session's account; this component can name
 * no other.
 */

interface SelfView {
  accountId: string;
  email: string;
  displayName: string;
  birthMonth: number | null;
  birthYear: number | null;
  kind: string;
  parentEmail: string | null;
  notifiedAt: string | null;
  noticeVersion: string | null;
  tutorProgressRows: number;
  deletionRequestOpen: boolean;
}

async function postTeen(action: string, extra: Record<string, string> = {}) {
  const res = await fetch("/api/teen-account", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, ...extra }),
  });
  return { res, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}

export default function TeenPrivacyPanel({ enabled }: { enabled: boolean }) {
  const [view, setView] = useState<SelfView | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmToken, setConfirmToken] = useState<string | null>(null);
  const [attest, setAttest] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void (async () => {
      const sc = new URLSearchParams(window.location.search).get("sc");
      if (sc && live) setConfirmToken(sc);
      const { res, data } = await postTeen("self-view");
      if (!live) return;
      if (res.ok && data.view) {
        const v = data.view as SelfView;
        setView(v);
        setName(v.displayName);
      }
    })();
    return () => {
      live = false;
    };
  }, [enabled]);

  if (!enabled || !view) return null;

  async function onExport() {
    setBusy(true);
    setMsg(null);
    try {
      const { res, data } = await postTeen("self-export");
      if (res.ok && data.record) {
        const blob = new Blob([JSON.stringify(data.record, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "my-record.json";
        a.click();
        URL.revokeObjectURL(url);
        setMsg("Your record is downloaded — your data set and your learning record (attempts and progress). Tutor conversations aren't kept, so they aren't in it.");
      } else {
        setMsg("The export didn't go through — try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onCorrect() {
    setBusy(true);
    setMsg(null);
    try {
      const { res, data } = await postTeen("self-correct", { displayName: name });
      if (res.ok && data.state === "corrected") {
        setMsg("Saved — your display name is updated.");
      } else {
        setMsg("That name didn't save — keep it to a name of at most 80 characters.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onRequestDeletion() {
    setBusy(true);
    setMsg(null);
    try {
      const { res, data } = await postTeen("self-request-deletion");
      if (res.ok && (data.state === "requested" || data.state === "already-open")) {
        setView({ ...view!, deletionRequestOpen: true });
        setMsg(
          "Your request is recorded, and the parent or guardian named on the account has been told. To complete the deletion, use the Delete account section just below — it's the same step every account uses.",
        );
      } else {
        setMsg("The request didn't go through — try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onConfirmRequest() {
    setBusy(true);
    setMsg(null);
    try {
      const { res, data } = await postTeen("self-confirm-request");
      if (res.ok && data.state === "sent") {
        setConfirmSent(true);
        setMsg("Check your email — the confirmation link works once, for a few minutes. Open it and finish here.");
      } else {
        setMsg("The confirmation email didn't go through — try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function onConfirm() {
    if (!confirmToken) return;
    setBusy(true);
    setMsg(null);
    try {
      const { res, data } = await postTeen("self-confirm", {
        actionToken: confirmToken,
        attestation: attest ? "i-am-18-or-older" : "",
      });
      if (res.ok && data.state === "converted") {
        // The account's kind has flipped server-side; a full
        // reload re-reads the profile under the new kind (this
        // panel unmounts — a standard account has no teen path).
        window.location.reload();
        return;
      }
      if (data.state === "attestation-required") {
        setMsg("Check the statement first — the conversion acts on your statement that you are 18 or older.");
      } else {
        setMsg("That confirmation link was already used or has expired. Ask for a fresh one below.");
        setConfirmToken(null);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ marginTop: 24 }}>
      <h3 style={{ marginTop: 0 }}>🎓 Your teen account &amp; your data</h3>
      <p style={{ marginTop: 6 }}>
        This is a teen account. It holds your email, the display name you chose, your birth
        month and year (never a day), and your learning record — attempts and progress. Tutor
        conversations aren&apos;t kept: what&apos;s kept is which questions you worked on and
        how they came out. The parent or guardian you named (
        {view.parentEmail ?? "the address on the account"}) was told when the account opened
        {view.notifiedAt
          ? `, on ${new Date(view.notifiedAt).toLocaleDateString()}`
          : ""}
        , and holds standing rights to review the record, export it after a short
        verification step, or close the account.
      </p>
      <p style={{ marginTop: 10 }}>
        <button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => void onExport()}>
          Download my record
        </button>
      </p>
      <div style={{ marginTop: 16 }}>
        <label htmlFor="teen-display-name">
          <b>Your display name</b>
        </label>
        <p style={{ marginTop: 6, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            id="teen-display-name" name="teen-display-name"
            type="text"
            enterKeyHint="go" value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            style={{ flex: "1 1 220px" }}
          />
          <button type="button" className="btn alt" disabled={busy} aria-busy={busy} onClick={() => void onCorrect()}>
            Save name
          </button>
        </p>
      </div>
      <p style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn alt"
          disabled={busy || view.deletionRequestOpen} aria-busy={busy}
          onClick={() => void onRequestDeletion()}
        >
          {view.deletionRequestOpen ? "Deletion requested" : "Request deletion of my account"}
        </button>
      </p>
      <div style={{ marginTop: 20, borderTop: "1px solid rgba(0,0,0,0.12)", paddingTop: 14 }}>
        <p>
          <b>Already 18?</b> This account converts to a standard account automatically on{" "}
          the first day of the month after your birth month — a conservative date, because
          the account holds your birth month and year but never a day. If you have already
          turned 18, you can confirm it now: we email a one-time link to your own address,
          and your statement converts the account at that moment. Your parent or guardian is
          told when it converts, on either path.
        </p>
        {confirmToken ? (
          <div style={{ marginTop: 10 }}>
            <label style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <input
                type="checkbox"
                checked={attest}
                onChange={(e) => setAttest(e.target.checked)}
              />
              <span>I am 18 or older.</span>
            </label>
            <p style={{ marginTop: 10 }}>
              <button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => void onConfirm()}>
                Convert my account now
              </button>
            </p>
          </div>
        ) : (
          <p style={{ marginTop: 10 }}>
            <button type="button" className="btn alt" disabled={busy} aria-busy={busy} onClick={() => void onConfirmRequest()}>
              Email me the confirmation link
            </button>
            <span role="status" style={confirmSent ? { marginLeft: 10 } : undefined}>
              {confirmSent ? "Sent — check your email." : ""}
            </span>
          </p>
        )}
      </div>
      <p style={msg ? { marginTop: 12 } : { margin: 0 }} role="status">
        {msg ?? ""}
      </p>
    </div>
  );
}
