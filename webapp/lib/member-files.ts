/**
 * Member files — the pure layer (Profile Enrichment Exploration,
 * 2026-10-18; Package 5, Phase P3 "Ingestion": E1 photo + E4 resume
 * vault + E7(b) document kinds).
 *
 * The Desk's first ingestion surface, so the discipline lives here
 * and is testable without a server: uploads are judged by MAGIC
 * BYTES, never by file name or claimed type; SVG is banned outright
 * (script-bearing); size and count caps are constants; document
 * kinds are a closed list.
 *
 * ED-10 separation: nothing here computes access. File metadata is
 * PRIVATE row data — never read by entitlement gates, the Bridge,
 * or any department visibility.
 */

export const MEMBER_FILES_BUCKET = "member-files";

/** E1 photo caps (§3): JPEG/PNG/WebP only, 5 MB. */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/** E4 vault caps (§8): PDF + DOCX only, 10 MB, one active resume +
 *  up to 4 supporting documents (5 stored documents total). */
export const DOC_MAX_BYTES = 10 * 1024 * 1024;
export const MAX_VAULT_DOCS = 5;

export type PhotoFormat = "jpeg" | "png" | "webp";
export type DocFormat = "pdf" | "docx";

export const PHOTO_CONTENT_TYPES: Record<PhotoFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const PHOTO_EXTENSIONS: Record<PhotoFormat, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

export const DOC_CONTENT_TYPES: Record<DocFormat, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export const DOC_EXTENSIONS: Record<DocFormat, string> = {
  pdf: "pdf",
  docx: "docx",
};

/** The vault's document kinds (E7(b), folded into E4): the member's
 *  own papers, labeled by what they are. 'photo' is E1's kind and is
 *  not a vault kind — it has its own route and its own caps. */
export const VAULT_KINDS = ["resume", "cover-letter", "certificate-copy", "other"] as const;
export type VaultKind = (typeof VAULT_KINDS)[number];

export function isVaultKind(raw: unknown): raw is VaultKind {
  return typeof raw === "string" && (VAULT_KINDS as readonly string[]).includes(raw);
}

/* Magic-byte sniffing ------------------------------------------------------ */

function startsWith(buf: Uint8Array, bytes: readonly number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buf[offset + i] === b);
}

function asciiAt(buf: Uint8Array, offset: number, text: string): boolean {
  if (buf.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i++) {
    if (buf[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * True when the bytes open as text markup — an SVG (or an HTML/XML
 * file wearing an image's name). SVG is banned outright on this
 * surface (§3): it is script-bearing, and no re-encode bargain is
 * offered for it. Leading BOM / whitespace is skipped, as a real
 * SVG's prolog allows both.
 */
export function sniffsAsSvg(buf: Uint8Array): boolean {
  let i = 0;
  if (startsWith(buf, [0xef, 0xbb, 0xbf])) i = 3;
  while (i < buf.length && i < 64 && (buf[i] === 0x20 || buf[i] === 0x09 || buf[i] === 0x0a || buf[i] === 0x0d)) i++;
  return asciiAt(buf, i, "<svg") || asciiAt(buf, i, "<?xml") || asciiAt(buf, i, "<SVG");
}

/** The image format the bytes actually are, or null. */
export function sniffPhotoFormat(buf: Uint8Array): PhotoFormat | null {
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (asciiAt(buf, 0, "RIFF") && asciiAt(buf, 8, "WEBP")) return "webp";
  return null;
}

/**
 * The document format the bytes actually are, or null. DOCX is a
 * ZIP container: the PK signature plus a `word/` entry name visible
 * in the archive's own headers (a plain ZIP is not a DOCX and is
 * refused).
 */
export function sniffDocFormat(buf: Uint8Array): DocFormat | null {
  if (asciiAt(buf, 0, "%PDF-")) return "pdf";
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04])) {
    const text = new TextDecoder("latin1").decode(buf);
    if (text.includes("word/document.xml") || text.includes("word/")) return "docx";
  }
  return null;
}

/* Validation --------------------------------------------------------------- */

export type UploadVerdict<T> =
  | { ok: true; format: T }
  | { ok: false; reason: string };

/** Judge a claimed profile photo. Order matters: the SVG ban reads
 *  first, then size, then the magic bytes. */
export function validatePhotoUpload(buf: Uint8Array): UploadVerdict<PhotoFormat> {
  if (sniffsAsSvg(buf)) {
    return { ok: false, reason: "SVG files can't be used as a profile picture." };
  }
  if (buf.length === 0) return { ok: false, reason: "That file is empty." };
  if (buf.length > PHOTO_MAX_BYTES) {
    return { ok: false, reason: "That picture is over 5 MB — pick a smaller one." };
  }
  const format = sniffPhotoFormat(buf);
  if (!format) {
    return { ok: false, reason: "That file isn't a JPEG, PNG, or WebP picture." };
  }
  return { ok: true, format };
}

/** Judge a claimed vault document. */
export function validateDocUpload(buf: Uint8Array): UploadVerdict<DocFormat> {
  if (buf.length === 0) return { ok: false, reason: "That file is empty." };
  if (buf.length > DOC_MAX_BYTES) {
    return { ok: false, reason: "That file is over 10 MB — the vault holds papers, not archives." };
  }
  if (sniffsAsSvg(buf)) {
    return { ok: false, reason: "That file type can't go in the vault — PDF or DOCX only." };
  }
  const format = sniffDocFormat(buf);
  if (!format) {
    return { ok: false, reason: "That file isn't a PDF or DOCX document." };
  }
  return { ok: true, format };
}

/** A display name for a stored file, cleaned the house way: basename
 *  only, whitespace collapsed, capped. Display only — storage paths
 *  are always server-minted from ids, never from this name. */
export function cleanOriginalName(raw: unknown, max = 120): string {
  if (typeof raw !== "string") return "";
  const base = raw.split(/[\\/]/).pop() ?? "";
  return base.trim().replace(/\s+/g, " ").slice(0, max);
}
