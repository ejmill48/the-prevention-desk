import { NextResponse } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { deletePhoto, getPhoto, savePhoto } from "@/lib/member-files.server";

/**
 * Profile picture (E1) — the member's own photo, on their private
 * profile only.
 *
 *   GET    → the owner's photo bytes (404 when none — the client
 *            falls back to the initials disc, same shape)
 *   PUT    → multipart form, field "file": validate by magic bytes,
 *            re-encode server-side (EXIF stripped, always), store
 *            as the member's one photo (replace-in-place)
 *   DELETE → remove the photo (object + record)
 *
 * Identity comes ONLY from the server access seam; signed-out gets
 * a 401 and writes nothing. The bucket is private and this route is
 * the only door: no public URL for a member's photo exists. The
 * surface prints "Only you see this" — and the architecture keeps
 * that literally true.
 */
export async function GET() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to see your picture." }, { status: 401 });
  }
  const photo = await getPhoto(access.user);
  if (!photo) {
    return NextResponse.json({ error: "No picture on file." }, { status: 404 });
  }
  return new NextResponse(new Uint8Array(photo.bytes), {
    status: 200,
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function PUT(request: Request) {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to add your picture." }, { status: 401 });
  }
  let file: File | null = null;
  try {
    const form = await request.formData();
    const raw = form.get("file");
    if (raw instanceof File) file = raw;
  } catch {
    return NextResponse.json({ error: "That upload didn't arrive — try again." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ error: "Choose a picture file first." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const saved = await savePhoto(access.user, bytes);
  if (!saved.ok) {
    return NextResponse.json({ error: saved.reason }, { status: 400 });
  }
  return NextResponse.json({ ok: true, entry: saved.entry });
}

export async function DELETE() {
  const access = await getServerAccess();
  if (!access.user) {
    return NextResponse.json({ error: "Sign in to remove your picture." }, { status: 401 });
  }
  const removed = await deletePhoto(access.user);
  if (!removed) {
    return NextResponse.json({ error: "No picture to remove." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
