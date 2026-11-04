"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Profile picture control (E1; Profile Enrichment Exploration §3) —
 * the identity head's photo, private-only by architecture: the image
 * is fetched through the session-checked /api/member/photo route
 * (the bucket is private; no public URL exists), and the initials
 * disc is the fallback BEFORE and WITHOUT a photo — same shape,
 * same size, so a member with no photo never sees a lesser page.
 *
 * Picking a picture stages a PREVIEW first: the image is center-
 * cropped to a square on a canvas (no filters, no frames, no badge
 * overlays, no completeness nudges) and nothing uploads until the
 * member confirms. The server still judges the uploaded bytes by
 * magic bytes (JPEG/PNG/WebP, ≤5 MB) and re-encodes with EXIF
 * stripped — this control's checks are a courtesy, never the
 * enforcement. Upload is never required.
 */
export default function ProfilePhoto({ initials }: { initials: string }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [staged, setStaged] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);
  const stagedRef = useRef<string | null>(null);

  function adoptUrl(url: string | null) {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = url;
    setPhotoUrl(url);
  }

  function dropStaged() {
    if (stagedRef.current) URL.revokeObjectURL(stagedRef.current);
    stagedRef.current = null;
    setStaged(null);
  }

  async function loadPhoto() {
    try {
      const res = await fetch("/api/member/photo");
      if (res.ok) {
        const blob = await res.blob();
        adoptUrl(URL.createObjectURL(blob));
      } else {
        adoptUrl(null);
      }
    } catch {
      adoptUrl(null);
    }
  }

  useEffect(() => {
    // The async IIFE is the effect's fetch-trigger shape: the loader is
    // invoked at this same instant, and its own body carries the awaits.
    void (async () => { await loadPhoto(); })();
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      if (stagedRef.current) URL.revokeObjectURL(stagedRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Center-crop the picked image to a square on a canvas and stage
   *  it for preview. A file the browser can't decode falls back to
   *  staging the original bytes — the server's decode is the judge. */
  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMsg({ ok: false, text: "That picture is over 5 MB — pick a smaller one." });
      return;
    }
    setMsg(null);
    dropStaged();
    try {
      const bitmap = await createImageBitmap(file);
      const side = Math.min(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = side;
      canvas.height = side;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.drawImage(
        bitmap,
        (bitmap.width - side) / 2,
        (bitmap.height - side) / 2,
        side,
        side,
        0,
        0,
        side,
        side,
      );
      bitmap.close();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92),
      );
      if (!blob) throw new Error("crop failed");
      const url = URL.createObjectURL(blob);
      stagedRef.current = url;
      setStaged({ url, blob });
    } catch {
      const url = URL.createObjectURL(file);
      stagedRef.current = url;
      setStaged({ url, blob: file });
    }
  }

  async function onConfirmStaged() {
    if (!staged) return;
    setBusy(true);
    setMsg(null);
    try {
      const form = new FormData();
      form.append("file", staged.blob, "profile-photo.jpg");
      const res = await fetch("/api/member/photo", { method: "PUT", body: form });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "upload failed");
      dropStaged();
      await loadPhoto();
      setMsg({ ok: true, text: "Saved — that's your picture now." });
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : "That picture didn't save — try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function onRemove() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/member/photo", { method: "DELETE" });
      if (!res.ok) throw new Error("remove failed");
      adoptUrl(null);
      setMsg({ ok: true, text: "Picture removed." });
    } catch {
      setMsg({ ok: false, text: "That picture didn't come off — try again." });
    } finally {
      setBusy(false);
    }
  }

  const shownUrl = staged?.url ?? photoUrl;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      {shownUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="avatar"
          src={shownUrl}
          alt="Your profile picture"
          style={{ objectFit: "cover" }}
        />
      ) : (
        <span className="avatar" aria-hidden="true">
          {initials}
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => void onPick(e)}
        style={{ display: "none" }}
        aria-label="Choose a profile picture"
      />
      {staged ? (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="nav-linklike" onClick={() => void onConfirmStaged()} disabled={busy}>
            {busy ? "Saving…" : "Use this picture"}
          </button>
          <button type="button" className="nav-linklike" onClick={dropStaged} disabled={busy}>
            Cancel
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            className="nav-linklike"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            {busy ? "Saving…" : photoUrl ? "Replace picture" : "Add your picture"}
          </button>
          {photoUrl && (
            <button type="button" className="nav-linklike" onClick={() => void onRemove()} disabled={busy}>
              Remove picture
            </button>
          )}
        </div>
      )}
      {staged && (
        <p className="cite" style={{ margin: 0, textAlign: "center" }}>
          Preview — cropped to a square. Nothing is saved until you use it.
        </p>
      )}
      <p className="cite" style={{ margin: 0, textAlign: "center" }}>
        Only you see this.
      </p>
      {msg && (
        <p className={msg.ok ? "form-ok" : "form-error"} style={{ margin: 0, textAlign: "center", maxWidth: 220 }}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
