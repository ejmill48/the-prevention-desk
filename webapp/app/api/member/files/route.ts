import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import {
  deleteVaultFile,
  getVaultFile,
  listVaultFiles,
  saveVaultDoc,
} from "@/lib/member-files.server";
import { isVaultKind } from "@/lib/member-files";

/**
 * Resume vault (E4) + application document kinds (E7(b)) — the
 * member's own papers, held privately in the member-files bucket.
 *
 *   GET            → { files: MemberFileEntry[] } (metadata only)
 *   GET ?id=<id>   → the file itself, as an ATTACHMENT download
 *                    (never rendered inline; nosniff always)
 *   POST           → multipart form: field "file" + field "kind"
 *                    (resume | cover-letter | certificate-copy |
 *                    other). Magic-byte validation (PDF/DOCX only).
 *   DELETE ?id=    → remove one file (object + record)
 *
 * Identity comes ONLY from the server access seam; a file id from
 * another account is indistinguishable from a missing one (404).
 * The Desk holds these files and does not read them: nothing here
 * parses, extracts, or renders a stored document.
 */
export async function GET(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your files." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const found = await getVaultFile(access.user, id);
    if (!found) {
      return NextResponse.json({ error: "That file isn't in your vault." }, { status: 404 });
    }
    const name = found.entry.originalName || `${found.entry.kind}-file`;
    return new NextResponse(new Uint8Array(found.bytes), {
      status: 200,
      headers: {
        "Content-Type": found.entry.contentType,
        "Content-Disposition": `attachment; filename="${name.replace(/["\\]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return NextResponse.json({ files: await listVaultFiles(access.user) });
}

export async function POST(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to add a file." }, { status: 401 });
  }
  let file: File | null = null;
  let kind: unknown = null;
  try {
    const form = await request.formData();
    const raw = form.get("file");
    if (raw instanceof File) file = raw;
    kind = form.get("kind");
  } catch {
    return NextResponse.json({ error: "That upload didn't arrive — try again." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ error: "Choose a file first." }, { status: 400 });
  }
  if (!isVaultKind(kind)) {
    return NextResponse.json({ error: "Tell the vault what kind of file this is." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const saved = await saveVaultDoc(access.user, kind, file.name, bytes);
  if (!saved.ok) {
    return NextResponse.json({ error: saved.reason }, { status: 400 });
  }
  return NextResponse.json({ ok: true, entry: saved.entry });
}

export async function DELETE(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to remove a file." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Which file?" }, { status: 400 });
  }
  const removed = await deleteVaultFile(access.user, id);
  if (!removed) {
    return NextResponse.json({ error: "That file isn't in your vault." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
