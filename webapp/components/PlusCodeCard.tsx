"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";

/**
 * The PLUS10 reveal on /profile (pool & binding register design
 * §2.2, Oct 26, 2026). Renders ONLY when the signed-in account holds
 * a live issued code — every other account (non-member, member
 * without PLUS, member whose pool draw is still pending) sees
 * nothing here. The code is read from /api/plus-code, the session-
 * keyed server read; it is never in a URL, an email, or any public
 * surface, and it is labeled what it is: single-use, bound to this
 * account, applied automatically at checkout — the member never
 * types it anywhere.
 */
export default function PlusCodeCard() {
  const auth = useAuth();
  const [code, setCode] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/plus-code");
      if (!res.ok) {
        setCode(null);
        return;
      }
      const j = (await res.json()) as { code?: string | null };
      setCode(j.code ?? null);
    } catch {
      setCode(null);
    }
  }, []);

  useEffect(() => {
    // The async IIFE is the effect's fetch-trigger shape: the loader is
    // invoked at this same instant, and its own body carries the awaits.
    if (auth.user) void (async () => { await load(); })();
  }, [auth.user, load]);

  if (!auth.user || !code) return null;

  return (
    <div className="card" data-plus-code-card style={{ marginTop: 14 }}>
      <p style={{ margin: 0 }}>
        🎟️ <b>Your PLUS member code:</b>{" "}
        <code style={{ fontSize: "1.05rem", letterSpacing: "0.04em" }}>{code}</code>
        <br />
        <span className="cite">
          Single-use, bound to your account — it applies automatically at checkout on Guides,
          Exam Systems, and the Career Track while your PLUS term runs. No need to copy it
          anywhere; it is already on your account.
        </span>
      </p>
    </div>
  );
}
