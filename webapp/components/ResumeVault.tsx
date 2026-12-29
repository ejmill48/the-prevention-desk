"use client";

import { useEffect, useRef, useState } from "react";
import type { MemberFileEntry } from "@/lib/types";

/**
 * Resume vault (E4) + application document kinds (E7(b)) — the
 * member's own papers, held in the private member-files bucket:
 * one active resume plus supporting documents (cover letters,
 * certificate copies, other papers), through the session-checked
 * /api/member/files route.
 *
 * The posture is printed on the block and kept by the architecture:
 * "Your file. Only you can open it. We don't read it." Files are
 * validated by magic bytes (PDF/DOCX only), stored unparsed, and
 * served back only as attachment downloads to the owner. There are
 * no share links in v1 — sharing a resume outward is the deferred
 * §10 question and inherits its gate.
 */
const KIND_LABELS: Record<string, string> = {
  resume: "Resume",
  "cover-letter": "Cover letter",
  "certificate-copy": "Certificate copy",
  other: "Other document",
};

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResumeVault() {
  const [files, setFiles] = useState<MemberFileEntry[] | null>(null);
  const [kind, setKind] = useState("resume");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    try {
      const res = await fetch("/api/member/files");
      if (res.ok) {
        const data = (await res.json()) as { files: MemberFileEntry[] };
        setFiles(data.files);
      } else {
        setFiles([]);
      }
    } catch {
      setFiles([]);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: every setState runs after an awaited fetch, no synchronous cascading render (rule traces the call, not the await boundary)
    void load();
  }, []);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setMsg({ ok: false, text: "That file is over 10 MB — the vault holds papers, not archives." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const res = await fetch("/api/member/files", { method: "POST", body: form });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "upload failed");
      await load();
      setMsg({
        ok: true,
        text:
          kind === "resume"
            ? "Saved — that's your resume in the vault. Adding a new resume replaces it."
            : "Saved to your vault.",
      });
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : "That file didn't save — try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function onRemove(entry: MemberFileEntry) {
    setMsg(null);
    try {
      const res = await fetch(`/api/member/files?id=${encodeURIComponent(entry.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("delete failed");
      setFiles((prev) => (prev ?? []).filter((f) => f.id !== entry.id));
      setMsg({ ok: true, text: "Removed from your vault." });
    } catch {
      setMsg({ ok: false, text: "That file didn't come out — try again." });
    }
  }

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="card" style={{ marginTop: 24 }}>
      <span className="status">Resume vault</span>
      <h3>🗄️ Resume vault — your papers</h3>
      <p className="cite" style={{ marginTop: 6 }}>
        Your file. Only you can open it. We don&apos;t read it.
      </p>
      <p style={{ marginTop: 8 }}>
        Keep the resume you send — one active resume, plus cover letters and certificate
        copies — in the room where your story, wallet, and application log already live.
        PDF or DOCX, up to 10 MB each; the vault holds up to 5 documents. Adding a new
        resume replaces the old one.
      </p>
      {files === null ? (
        <p role="status" className="cite" style={{ marginTop: 10 }}>
          Stand by — opening your vault…
        </p>
      ) : files.length === 0 ? (
        <p style={{ marginTop: 10 }}>Nothing in the vault yet. Add your resume below.</p>
      ) : (
        <ul className="includes" style={{ marginLeft: 18, marginTop: 10 }}>
          {files.map((f) => (
            <li key={f.id}>
              <b>{f.originalName || KIND_LABELS[f.kind] || f.kind}</b>{" "}
              <span className="cite">
                {KIND_LABELS[f.kind] ?? f.kind} · {fmtSize(f.sizeBytes)} · added {fmtDate(f.createdAt)}
              </span>{" "}
              <a
                className="gbtn alt"
                href={`/api/member/files?id=${encodeURIComponent(f.id)}`}
                download
              >
                Download
              </a>{" "}
              <button
                type="button"
                className="gbtn alt"
                onClick={() => void onRemove(f)}
                aria-label={`Remove ${f.originalName || f.kind}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end", marginTop: 14 }}>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="vault-kind">What kind of file is this?</label>
          <select id="vault-kind" name="vault-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="resume">Resume</option>
            <option value="cover-letter">Cover letter</option>
            <option value="certificate-copy">Certificate copy</option>
            <option value="other">Other document</option>
          </select>
        </div>
        {/* Hidden intake: display:none removes it from the
            accessibility tree, so it carries no aria-label —
            the trigger button below owns the accessible name
            (Inc274, file-selector census residual). */}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => void onPick(e)}
          style={{ display: "none" }}
        />
        <button
          type="button"
          className="gbtn"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
         aria-busy={busy}>
          {busy ? "Saving…" : "Add a file to my vault"}
        </button><span role="status" className="sr-only">{busy ? "Saving…" : ""}</span>
      </div>
      {msg && (
        <p className={msg.ok ? "form-ok" : "form-error"} role={msg.ok ? "status" : "alert"} style={{ marginTop: 10 }}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
