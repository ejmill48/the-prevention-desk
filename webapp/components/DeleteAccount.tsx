"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { LoadingShape } from "@/components/LoadingDoor";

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
  const { user, ready } = auth;
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const warningRef = useRef<HTMLParagraphElement>(null);
  const hasOpenedRef = useRef(false);

  // Focus lands on the warning itself when the confirmation opens, so
  // keyboard/screen-reader users hear what is at stake before the email
  // field (the old autofocus jumped straight past it); closing returns
  // focus to the opener instead of dropping it to the page top.
  useEffect(() => {
    if (open) {
      hasOpenedRef.current = true;
      warningRef.current?.focus();
    } else if (hasOpenedRef.current) {
      openerRef.current?.focus();
    }
  }, [open]);

  // CX3a A2: no blank region — unresolved auth meets the loading
  // shape, resolved signed-out meets a named face. The delete write
  // and its focus handling are untouched.
  if (!ready) {
    return (
      <div className="card" style={{ marginTop: 24, borderTopColor: "var(--ember)" }}>
        <span className="status">Account — permanent action</span>
        <h3>Delete my account</h3>
        <div style={{ marginTop: 10 }}>
          <LoadingShape shape="lines" note="Stand by — loading your account…" />
        </div>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="card" style={{ marginTop: 24, borderTopColor: "var(--ember)" }}>
        <span className="status">Account — permanent action</span>
        <h3>Delete my account</h3>
        <p style={{ marginTop: 10 }}>
          You&apos;re signed out, so there&apos;s no account here to delete.{" "}
          <Link href="/login">Log in</Link> first — account deletion lives behind your
          sign-in, and nothing has been deleted.
        </p>
      </div>
    );
  }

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
          <button ref={openerRef} type="button" className="gbtn alt" onClick={() => setOpen(true)}>
            Delete my account…
          </button>
          <button type="button" className="gbtn alt" onClick={() => void auth.signOut()}>
            Sign out instead
          </button>
        </div>
      ) : (
        <form aria-label="Delete my account confirmation" onSubmit={onDelete} style={{ marginTop: 14 }}>
          <p ref={warningRef} tabIndex={-1} style={{ fontWeight: 700, fontSize: "1.05rem" }}>
            Are you sure you want to give up on your career and goals?
          </p>
          <div className="field">
            <label htmlFor="delete-confirm-email">
              Type your account email — {user.email} — to confirm
            </label>
            <input
              id="delete-confirm-email" name="delete-confirm-email"
              type="email" enterKeyHint="go"
              inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={user.email}
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "delete-account-error" : undefined}
            />
          </div>
          <p id="delete-account-error" role="alert" className={error ? "form-error" : undefined} style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button type="submit" className="gbtn" disabled={!matches || busy} aria-busy={busy}>
              {busy ? "Deleting…" : "Permanently delete my account"}
            </button><span role="status" className="sr-only">{busy ? "Deleting…" : ""}</span>
            <button
              type="button"
              className="gbtn"
              disabled={busy} aria-busy={busy}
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
