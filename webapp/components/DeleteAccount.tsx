"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

/**
 * The profile's danger zone: self-serve account deletion. Two deliberate
 * steps — open the confirmation, then type the account email and press
 * the final button. No one-click path, and no dark patterns: keeping the
 * account (or just signing out) stays exactly as easy as deleting, and
 * the copy says what happens in plain language before anything is asked.
 *
 * The actual deletion is server-side (POST /api/account/delete); this
 * component only collects the confirmation the route requires.
 */
export default function DeleteAccount() {
  const auth = useAuth();
  const router = useRouter();
  const { user } = auth;
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const matches = typed.trim().toLowerCase() === user.email.trim().toLowerCase();

  async function onDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!matches || busy) return;
    setBusy(true);
    setError(null);
    const res = await auth.deleteAccount(typed);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.push("/account-deleted");
  }

  return (
    <div className="card" style={{ marginTop: 24, borderTopColor: "var(--ember)" }}>
      <span className="status">Account — permanent action</span>
      <h3>Delete my account</h3>
      <p>
        Deleting your account permanently removes your sign-in, your profile, your saved
        diagnostics and practice history, your tutor conversations, and your library — packets
        and PLUS end with the account.
      </p>
      <p>
        Order records are kept as business and tax records: the ones tied to your account are
        kept without your name or email, while a checkout record that was never linked to an
        account is kept as it stands, so it can be reconciled. If you revealed an NREMT voucher
        code, the delivery record for that code is kept too. A voucher code you never revealed
        goes back into inventory.
      </p>
      <p>
        This cannot be undone. If you&apos;re not sure, there&apos;s no deadline — sign out
        instead and everything stays right where you left it.
      </p>

      {!open ? (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
          <button type="button" className="gbtn alt" onClick={() => setOpen(true)}>
            Delete my account…
          </button>
          <button type="button" className="gbtn alt" onClick={() => void auth.signOut()}>
            Sign out instead
          </button>
        </div>
      ) : (
        <form onSubmit={onDelete} style={{ marginTop: 14 }}>
          <p style={{ fontWeight: 700, fontSize: "1.05rem" }}>
            Are you sure you want to give up on your career and goals?
          </p>
          <div className="field">
            <label htmlFor="delete-confirm-email">
              Type your account email — {user.email} — to confirm
            </label>
            <input
              id="delete-confirm-email"
              type="email"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={user.email}
              autoComplete="off"
              autoFocus
            />
          </div>
          {error && <p className="form-error">{error}</p>}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button type="submit" className="gbtn" disabled={!matches || busy}>
              {busy ? "Deleting…" : "Permanently delete my account"}
            </button>
            <button
              type="button"
              className="gbtn"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setTyped("");
                setError(null);
              }}
            >
              Keep my account
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
