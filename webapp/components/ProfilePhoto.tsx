"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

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
export default function ProfilePhoto({
  initials,
  door = false,
  children,
}: {
  initials: string;
  door?: boolean;
  children?: ReactNode;
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [staged, setStaged] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // CX3b B1: loading / no-photo (404) / load-failed are three faces.
  const [photoState, setPhotoState] = useState<"loading" | "ready" | "error">("loading");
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
        setPhotoState("ready");
      } else if (res.status === 404) {
        adoptUrl(null);
        setPhotoState("ready");
      } else {
        setPhotoState("error");
      }
    } catch {
      setPhotoState("error");
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
    void loadPhoto();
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
      setPhotoState("ready");
      setMsg({ ok: true, text: "Picture removed." });
    } catch {
      setMsg({ ok: false, text: "That picture didn't come off — try again." });
    } finally {
      setBusy(false);
    }
  }

  const shownUrl = staged?.url ?? photoUrl;

  /* THE BADGE CURE (Eric, Nov 7, 2026, 22:50 PST, on his
   * screenshot of the served Professional Home: "Replace and
   * remove picture too big. Have it under the badge. Smaller.
   * And align the badge better and make sure font can be
   * seen."): this component now composes the badge itself —
   * the photo and the badge's text (children) inside the
   * .id-badge box, and the photo CONTROLS in their own row
   * UNDER the badge, small (globals: .id-photo-controls .btn).
   * In door mode the stretched door link covers the badge box
   * only; the controls stand below it, operable in the open. */
  return (
    <>
      <div className={door ? "id-badge-doorwrap" : undefined}>
        <div className="id-badge">
      {shownUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="avatar"
          src={shownUrl}
          alt="Your profile picture"
          style={{ objectFit: "cover" }}
          decoding="async"
        />
      ) : (
        <span className="avatar" aria-hidden="true">
          {initials}
        </span>
      )}
          {children}
        </div>
        {door ? (
          <Link
            className="id-badge-door"
            href="/profile/entries"
            aria-label="Professional Home — open your professional home"
          />
        ) : null}
      </div>
      {/* Hidden intake: display:none removes it from the
          accessibility tree, so it carries no aria-label —
          the trigger button below owns the accessible name
          (Inc274, file-selector census residual). */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => void onPick(e)}
        style={{ display: "none" }}
      />
      {staged ? (
        <div className="id-photo-controls">
          <button type="button" className="btn" onClick={() => void onConfirmStaged()} disabled={busy} aria-busy={busy}>
            {busy ? "Saving…" : "Use this picture"}
          </button><span role="status" className="sr-only">{busy ? "Saving…" : ""}</span>
          <button type="button" className="btn alt" onClick={dropStaged} disabled={busy} aria-busy={busy}>
            Cancel
          </button>
        </div>
      ) : (
        <div className="id-photo-controls">
          <button
            type="button"
            className="btn"
            onClick={() => inputRef.current?.click()}
            disabled={busy || photoState === "loading"}
           aria-busy={busy || photoState === "loading"}>
            {busy ? "Saving…" : photoState === "loading" ? "Loading your picture…" : photoUrl ? "Replace picture" : "Add your picture"}
          </button><span role="status" className="sr-only">{busy ? "Saving…" : photoState === "loading" ? "Loading your picture…" : ""}</span>
          {photoState === "error" && (
            <button type="button" className="btn alt" onClick={() => { setPhotoState("loading"); void loadPhoto(); }}>
              Try loading your picture again
            </button>
          )}
          {photoUrl && (
            <button type="button" className="btn alt" onClick={() => void onRemove()} disabled={busy} aria-busy={busy}>
              Remove picture
            </button>
          )}
        </div>
      )}
      {/* FILLER STRUCK (Eric, Nov 6, 2026): the preview explainer
          ("Here's how it'll look — cropped to a square. Nothing is
          saved until you tap…") and the privacy explainer ("It's
          yours alone — nobody else can see it.") stood here. His
          words: there's no point to having all this. The buttons
          say what they do; the privacy is architecture, not copy. */}
      <p role="alert" className="form-error" style={photoState === "error" ? { margin: "10px auto 0", textAlign: "center", maxWidth: 320 } : { margin: 0 }}>{photoState === "error" ? "Your picture couldn't be loaded just now — that doesn't mean you don't have one." : ""}</p>
      <p className="form-ok" role="status" style={msg?.ok ? { margin: "10px auto 0", textAlign: "center", maxWidth: 320 } : { margin: 0 }}>{msg?.ok ? msg.text : ""}</p>
      <p className="form-error" role="alert" style={msg && !msg.ok ? { margin: "10px auto 0", textAlign: "center", maxWidth: 320 } : { margin: 0 }}>{msg && !msg.ok ? msg.text : ""}</p>
    </>
  );
}
