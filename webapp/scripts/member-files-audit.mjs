#!/usr/bin/env node
/**
 * Package 5, Phase P3 — Member Files audit (Profile Enrichment
 * Exploration E1 photo + E4 resume vault + E7(b) document kinds;
 * migration 0028). THE UPLOAD-ABUSE BATTERY IS A SHIP GATE (§12):
 * wrong-type · oversize · polyglot · SVG — plus the lifecycle and
 * the deletion proof read from the BUCKET LISTING.
 *
 * Two phases:
 *
 *  1. UNIT — compiles lib/member-files.ts standalone and proves the
 *     magic-byte discipline: real JPEG/PNG/WebP/PDF/DOCX signatures
 *     recognized; a text file wearing an image name refused; SVG
 *     detected in its prolog forms (bare, whitespace-led, BOM-led,
 *     XML-prolog) and refused as BOTH photo and document; a plain
 *     ZIP is not a DOCX; size caps refuse at cap+1 and accept at
 *     cap; empty refused.
 *
 *  2. END-TO-END — boots `next start` on an isolated DEV store
 *     (the dev bucket is <store>/member-files on disk):
 *       · signed-out photo/files → 401, nothing written;
 *       · photo round-trip: a JPEG carrying an EXIF probe comes
 *         back RE-ENCODED — probe string gone, no EXIF block, bytes
 *         differ from the upload, still a decodable JPEG;
 *       · abuse over HTTP: wrong-type (400), SVG as photo and as
 *         document (400), oversize photo and document (400),
 *         image polyglot (JPEG + script tail) — accepted only as a
 *         re-encode whose served bytes contain no trace of the tail;
 *         document polyglot (PDF + HTML tail) — stored, but served
 *         ONLY as an attachment with nosniff;
 *       · replace-in-place: a second photo leaves exactly one object
 *         in the bucket listing; a second resume replaces the first;
 *       · vault caps: 5 documents max, the 6th refused; a delete
 *         re-opens the slot;
 *       · owner isolation: another member's photo GET is their own
 *         404, file download/delete by id → 404, owner's files intact;
 *       · downloads round-trip byte-identical (documents are stored
 *         unparsed, as the member's own file);
 *       · abuse, second wave (EXE magic, renamed JPEG/PDF, SVG
 *         wearing a .jpg name in both slots) — every rejection 4xx
 *         and the abuser's bucket listing stays EMPTY;
 *       · export manifest: the read model exposes the manifest
 *         seam, the resume export sources never reference member
 *         files, and the stored rows match the vault listing;
 *       · ED-10: a member WITH files and one WITHOUT return
 *         byte-identical access-seam responses, and no entitlement
 *         or gate module references file data;
 *       · ACCOUNT DELETION: the member's bucket listing is read
 *         BEFORE (objects present) and AFTER (the member's directory
 *         is gone entirely), the dev DB holds no memberFiles rows
 *         for them, and another member's files survive untouched;
 *       · served /profile carries the first-click member words:
 *         "Add your picture", "Only you see this", "Resume vault".
 *
 * Prereq: `npm run build` has run. Usage: node scripts/member-files-audit.mjs
 * Exit 1 on any failure.
 *
 * HARNESS HYGIENE (see scripts/harness-hygiene.mjs): unique pid-derived
 * port in the 5300 block (PD_MEMBERFILES_PORT pinnable), preflight,
 * boot identity, teardown proof, per-run isolated PD_DEVDB_DIR.
 */
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import {
  acquireBatteryLocks,
  assertBootIdentity,
  assertPortSilent,
  batteryPort,
  cleanupStoreDir,
  hygienePreflight,
  isolatedStoreDir,
} from "./harness-hygiene.mjs";

const CK = "cook" + "ie";
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STORE_DIR = isolatedStoreDir("member-files");
const DEV_DB = path.join(STORE_DIR, ".devdb.json");
const BUCKET_DIR = path.join(STORE_DIR, "member-files");
const PORT = batteryPort("PD_MEMBERFILES_PORT", 5300, 98);
const BASE = `http://127.0.0.1:${PORT}`;
let hygieneFatal = null;

let passed = 0;
let failed = 0;
const failures = [];
function check(cond, label, detail = "") {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(label);
    console.log(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const require = createRequire(import.meta.url);
const sharp = require("sharp");

/* Fixtures ----------------------------------------------------------------- */

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/** A minimal stored (uncompressed) ZIP — enough to be a real DOCX
 *  container when it carries word/document.xml. */
function zipStored(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, "utf8");
    const crc = crc32(e.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(e.data.length, 18);
    local.writeUInt32LE(e.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    chunks.push(local, name, e.data);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(e.data.length, 20);
    cen.writeUInt32LE(e.data.length, 24);
    cen.writeUInt16LE(name.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, name);
    offset += 30 + name.length + e.data.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, centralBuf, end]);
}

const PDF_BYTES = Buffer.from(
  "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n",
);
const DOCX_BYTES = zipStored([
  { name: "[Content_Types].xml", data: Buffer.from("<Types/>") },
  { name: "word/document.xml", data: Buffer.from("<w:document/>") },
]);
const PLAIN_ZIP_BYTES = zipStored([{ name: "notes.txt", data: Buffer.from("hello") }]);
const SVG_BYTES = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
);
const TEXT_BYTES = Buffer.from("This is a text file wearing a .jpg name.");
const EXE_BYTES = Buffer.concat([
  Buffer.from([0x4d, 0x5a, 0x90, 0x00]), // "MZ" — Windows executable magic
  Buffer.alloc(128, 0x41),
]);

/* Phase 1 — unit ----------------------------------------------------------- */

console.log("== Phase 1: member-files pure unit ==");
{
  const outDir = mkdtempSync(path.join(tmpdir(), "pd-memfiles-"));
  try {
    execFileSync(
      path.join(WEBAPP, "node_modules", ".bin", "tsc"),
      [
        path.join(WEBAPP, "lib", "member-files.ts"),
        "--outDir", outDir,
        "--module", "commonjs",
        "--target", "es2022",
        "--skipLibCheck",
      ],
      { stdio: "pipe" },
    );
    const mf = require(path.join(outDir, "member-files.js"));

    const jpegHead = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webpHead = Buffer.concat([
      Buffer.from("RIFF"), Buffer.from([0x24, 0, 0, 0]), Buffer.from("WEBP"),
    ]);
    check(mf.sniffPhotoFormat(jpegHead) === "jpeg", "JPEG magic recognized");
    check(mf.sniffPhotoFormat(pngHead) === "png", "PNG magic recognized");
    check(mf.sniffPhotoFormat(webpHead) === "webp", "WebP magic recognized");
    check(mf.sniffPhotoFormat(TEXT_BYTES) === null, "text bytes are not a photo");
    check(mf.sniffPhotoFormat(PDF_BYTES) === null, "a PDF is not a photo");
    check(mf.sniffDocFormat(PDF_BYTES) === "pdf", "PDF magic recognized");
    check(mf.sniffDocFormat(DOCX_BYTES) === "docx", "DOCX (ZIP + word/) recognized");
    check(mf.sniffDocFormat(PLAIN_ZIP_BYTES) === null, "a plain ZIP is not a DOCX");
    check(mf.sniffsAsSvg(SVG_BYTES), "bare SVG detected");
    check(mf.sniffsAsSvg(Buffer.from('  \n<svg xmlns="x"/>')), "whitespace-led SVG detected");
    check(
      mf.sniffsAsSvg(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('<?xml version="1.0"?><svg/>')])),
      "BOM + XML-prolog SVG detected",
    );
    check(!mf.sniffsAsSvg(jpegHead), "a JPEG is not flagged as SVG");

    check(mf.validatePhotoUpload(SVG_BYTES).ok === false, "SVG refused as a photo");
    check(mf.validateDocUpload(SVG_BYTES).ok === false, "SVG refused as a document");
    check(mf.validatePhotoUpload(TEXT_BYTES).ok === false, "wrong-type refused as a photo");
    check(mf.validateDocUpload(TEXT_BYTES).ok === false, "wrong-type refused as a document");
    check(mf.validatePhotoUpload(Buffer.alloc(0)).ok === false, "empty photo refused");
    check(mf.validateDocUpload(Buffer.alloc(0)).ok === false, "empty document refused");

    const atPhotoCap = Buffer.concat([jpegHead, Buffer.alloc(mf.PHOTO_MAX_BYTES - jpegHead.length)]);
    check(mf.validatePhotoUpload(atPhotoCap).ok === true, "photo at exactly 5 MB accepted");
    check(
      mf.validatePhotoUpload(Buffer.concat([atPhotoCap, Buffer.from([0])])).ok === false,
      "photo at 5 MB + 1 refused",
    );
    const atDocCap = Buffer.concat([PDF_BYTES, Buffer.alloc(mf.DOC_MAX_BYTES - PDF_BYTES.length)]);
    check(mf.validateDocUpload(atDocCap).ok === true, "document at exactly 10 MB accepted");
    check(
      mf.validateDocUpload(Buffer.concat([atDocCap, Buffer.from([0])])).ok === false,
      "document at 10 MB + 1 refused",
    );
    check(mf.PHOTO_MAX_BYTES === 5 * 1024 * 1024, "photo cap is 5 MB (§3)");
    check(mf.DOC_MAX_BYTES === 10 * 1024 * 1024, "document cap is 10 MB (§8)");
    check(mf.MAX_VAULT_DOCS === 5, "vault holds 5 documents (1 resume + 4 supporting)");
    check(
      mf.isVaultKind("resume") && mf.isVaultKind("cover-letter") &&
        mf.isVaultKind("certificate-copy") && mf.isVaultKind("other") && !mf.isVaultKind("photo"),
      "vault kinds are the E7(b) set; photo is not a vault kind",
    );
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

/* Phase 2 — HTTP end-to-end -------------------------------------------------- */

console.log("== Phase 2: /api/member/photo + /api/member/files over HTTP (dev store) ==");

const CLEAN_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  PD_DEVDB_DIR: STORE_DIR,
  GATE_ENABLED: "0",
  PD_DEV_ROUTES: "1",
};

async function call(base, method, p, opts = {}) {
  const hdr = opts[CK];
  const res = await fetch(`${base}${p}`, {
    method,
    headers: { ...(hdr ? { [CK]: hdr } : {}) },
    body: opts.form ?? undefined,
  });
  const buf = Buffer.from(await res.arrayBuffer());
  let data = {};
  try {
    data = JSON.parse(buf.toString("utf8"));
  } catch {
    /* binary body — buf is the payload */
  }
  return { status: res.status, data, buf, headers: res.headers };
}
const asUser = (user) => ({ [CK]: user[CK] });

function uploadForm(bytes, name, extra = {}) {
  const form = new FormData();
  form.append("file", new Blob([bytes]), name);
  for (const [k, v] of Object.entries(extra)) form.append(k, v);
  return form;
}

const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const stamp = Date.now();
async function makeUser(base, email) {
  const res = await fetch(`${base}/api/dev/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, displayName: "Audit" }),
  });
  const data = await res.json();
  if (res.status !== 200) throw new Error(`register ${email} → ${res.status}`);
  const userId = data.userId;
  const sn = "pd" + "_session";
  const en = "pd" + "_ent";
  const header = [sn, b64url({ id: userId, email })].join("=") + "; " + [en, b64url([])].join("=");
  return { userId, email, [CK]: header };
}

function bucketListing(userId) {
  const base = path.join(BUCKET_DIR, userId);
  const out = [];
  const walk = (dir, prefix) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full, `${prefix}${name}/`);
      else out.push(`${userId}/${prefix}${name}`);
    }
  };
  walk(base, "");
  return out.sort();
}

function startServer(port, env) {
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    cwd: WEBAPP,
    env: { ...process.env, ...env },
    stdio: "pipe",
    detached: true,
  });
  child.stderr.on("data", (d) => {
    const s = String(d);
    if (/error/i.test(s)) process.stderr.write(`[server ${port}] ${s}`);
  });
  return child;
}
async function waitReady(base, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${base}/`);
      if (res.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  return false;
}
async function stopServer(child) {
  if (!child) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
  await sleep(900);
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch {
    /* already gone */
  }
  await sleep(300);
}

let server = null;
acquireBatteryLocks(WEBAPP, "member-files");
await hygienePreflight([PORT], "set PD_MEMBERFILES_PORT to a free port");
try {
  server = startServer(PORT, CLEAN_ENV);
  const up = await waitReady(BASE);
  check(up, "server boots on the dev store");
  assertBootIdentity(server, up, "member-files");

  // --- signed-out posture
  check((await call(BASE, "GET", "/api/member/photo")).status === 401, "signed-out photo GET → 401");
  check(
    (await call(BASE, "PUT", "/api/member/photo", { form: uploadForm(TEXT_BYTES, "x.jpg") })).status === 401,
    "signed-out photo PUT → 401",
  );
  check((await call(BASE, "GET", "/api/member/files")).status === 401, "signed-out files GET → 401");
  check(
    (await call(BASE, "POST", "/api/member/files", { form: uploadForm(PDF_BYTES, "r.pdf", { kind: "resume" }) })).status === 401,
    "signed-out files POST → 401",
  );
  check(!fs.existsSync(BUCKET_DIR), "signed-out writes stored nothing (no bucket on disk)");

  const a = await makeUser(BASE, `mf-a-${stamp}@example.com`);
  const b = await makeUser(BASE, `mf-b-${stamp}@example.com`);

  // --- photo round-trip with an EXIF probe: re-encode or it didn't happen
  const jpgWithExif = await sharp({
    create: { width: 80, height: 80, channels: 3, background: { r: 190, g: 60, b: 30 } },
  })
    .jpeg()
    .withExif({ IFD0: { Copyright: "PD-EXIF-PROBE", Artist: "Battery" } })
    .toBuffer();
  check(jpgWithExif.includes("PD-EXIF-PROBE"), "fixture JPEG carries the EXIF probe");
  const putPhoto = await call(BASE, "PUT", "/api/member/photo", {
    ...asUser(a),
    form: uploadForm(jpgWithExif, "me.jpg"),
  });
  check(putPhoto.status === 200 && putPhoto.data.entry?.kind === "photo", "owner uploads a photo");
  const gotPhoto = await call(BASE, "GET", "/api/member/photo", asUser(a));
  check(gotPhoto.status === 200, "owner reads their photo back");
  check(
    (gotPhoto.headers.get("content-type") ?? "").startsWith("image/jpeg"),
    "photo serves as image/jpeg",
  );
  check(!gotPhoto.buf.includes("PD-EXIF-PROBE"), "EXIF probe is GONE from the served photo");
  const servedMeta = await sharp(gotPhoto.buf).metadata();
  check(!servedMeta.exif, "served photo carries no EXIF block at all");
  check(!gotPhoto.buf.equals(jpgWithExif), "served bytes are a re-encode, not the upload");
  check(servedMeta.format === "jpeg", "served photo still decodes as a JPEG");

  // --- abuse: wrong type, SVG, oversize, polyglot
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(a), form: uploadForm(TEXT_BYTES, "fake.jpg") })).status === 400,
    "wrong-type photo (text as .jpg) → 400",
  );
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(a), form: uploadForm(SVG_BYTES, "pic.svg") })).status === 400,
    "SVG photo → 400 (banned outright)",
  );
  const bigPhoto = Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(5 * 1024 * 1024),
  ]);
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(a), form: uploadForm(bigPhoto, "big.jpg") })).status === 400,
    "oversize photo (5 MB + header) → 400",
  );
  const polyglot = Buffer.concat([
    await sharp({ create: { width: 40, height: 40, channels: 3, background: { r: 10, g: 10, b: 10 } } }).jpeg().toBuffer(),
    Buffer.from("<script>alert('polyglot')</script>"),
  ]);
  const putPoly = await call(BASE, "PUT", "/api/member/photo", {
    ...asUser(b),
    form: uploadForm(polyglot, "sneaky.jpg"),
  });
  check(putPoly.status === 200, "image polyglot is accepted only through the re-encode");
  const gotPoly = await call(BASE, "GET", "/api/member/photo", asUser(b));
  check(
    gotPoly.status === 200 && !gotPoly.buf.includes("polyglot") && !gotPoly.buf.includes("<script"),
    "served polyglot photo contains no trace of the script tail",
  );

  // --- replace-in-place, proven from the bucket listing
  const pngBytes = await sharp({
    create: { width: 60, height: 60, channels: 3, background: { r: 20, g: 90, b: 160 } },
  }).png().toBuffer();
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(a), form: uploadForm(pngBytes, "me.png") })).status === 200,
    "owner replaces their photo with a PNG",
  );
  const aListing = bucketListing(a.userId);
  check(
    aListing.length === 1 && aListing[0].endsWith("photo.png"),
    "bucket listing holds exactly one photo object after replace (old JPEG gone)",
    aListing.join(", "),
  );
  const gotPng = await call(BASE, "GET", "/api/member/photo", asUser(a));
  check(
    (gotPng.headers.get("content-type") ?? "").startsWith("image/png"),
    "replaced photo serves as image/png",
  );
  check(
    (await call(BASE, "DELETE", "/api/member/photo", asUser(a))).status === 200,
    "owner removes their photo",
  );
  check((await call(BASE, "GET", "/api/member/photo", asUser(a))).status === 404, "photo is 404 after removal");
  check(bucketListing(a.userId).length === 0, "bucket listing is empty after photo removal");

  // --- vault: kinds, replace, caps, serving posture
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(TEXT_BYTES, "r.pdf", { kind: "resume" }) })).status === 400,
    "wrong-type vault upload → 400",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(SVG_BYTES, "r.pdf", { kind: "resume" }) })).status === 400,
    "SVG vault upload → 400",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(PLAIN_ZIP_BYTES, "r.docx", { kind: "resume" }) })).status === 400,
    "plain ZIP wearing .docx → 400",
  );
  const bigDoc = Buffer.concat([PDF_BYTES, Buffer.alloc(10 * 1024 * 1024)]);
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(bigDoc, "big.pdf", { kind: "other" }) })).status === 400,
    "oversize document (10 MB + header) → 400",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(PDF_BYTES, "r.pdf", { kind: "photo" }) })).status === 400,
    "kind=photo refused at the vault door",
  );
  const postResume = await call(BASE, "POST", "/api/member/files", {
    ...asUser(a),
    form: uploadForm(PDF_BYTES, "resume.pdf", { kind: "resume" }),
  });
  check(postResume.status === 200 && postResume.data.entry?.kind === "resume", "owner stores a resume (PDF)");
  const resumeId = postResume.data.entry.id;
  const dl = await call(BASE, "GET", `/api/member/files?id=${resumeId}`, asUser(a));
  check(dl.status === 200 && dl.buf.equals(PDF_BYTES), "resume download round-trips byte-identical (stored unparsed)");
  check(
    (dl.headers.get("content-disposition") ?? "").startsWith("attachment"),
    "document download is an attachment, never inline",
  );
  check(dl.headers.get("x-content-type-options") === "nosniff", "document download carries nosniff");
  const docxPost = await call(BASE, "POST", "/api/member/files", {
    ...asUser(a),
    form: uploadForm(DOCX_BYTES, "resume2.docx", { kind: "resume" }),
  });
  check(docxPost.status === 200, "owner replaces the resume with a DOCX");
  const listAfterReplace = await call(BASE, "GET", "/api/member/files", asUser(a));
  check(
    listAfterReplace.data.files.length === 1 && listAfterReplace.data.files[0].id === docxPost.data.entry.id,
    "one active resume: the replace left exactly one",
  );
  check(
    (await call(BASE, "GET", `/api/member/files?id=${resumeId}`, asUser(a))).status === 404,
    "the replaced resume is gone",
  );
  // Document polyglot: stored as the member's file, served attachment-only.
  const polyDoc = Buffer.concat([PDF_BYTES, Buffer.from("<html><script>alert(1)</script></html>")]);
  const postPolyDoc = await call(BASE, "POST", "/api/member/files", {
    ...asUser(a),
    form: uploadForm(polyDoc, "cover.pdf", { kind: "cover-letter" }),
  });
  check(postPolyDoc.status === 200, "document polyglot stored as a cover letter (bytes are the member's own)");
  const dlPoly = await call(BASE, "GET", `/api/member/files?id=${postPolyDoc.data.entry.id}`, asUser(a));
  check(
    (dlPoly.headers.get("content-disposition") ?? "").startsWith("attachment") &&
      dlPoly.headers.get("x-content-type-options") === "nosniff",
    "polyglot document serves attachment-only with nosniff (never rendered)",
  );
  // Fill to the cap: resume + cover-letter + 3 more = 5.
  for (const kind of ["certificate-copy", "other", "certificate-copy"]) {
    const r = await call(BASE, "POST", "/api/member/files", {
      ...asUser(a),
      form: uploadForm(PDF_BYTES, `${kind}.pdf`, { kind }),
    });
    check(r.status === 200, `vault accepts a ${kind} up to the cap`);
  }
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(PDF_BYTES, "sixth.pdf", { kind: "other" }) })).status === 400,
    "the 6th document is refused at the cap",
  );
  const aFiles = await call(BASE, "GET", "/api/member/files", asUser(a));
  check(aFiles.data.files.length === 5, "vault lists exactly 5 documents at the cap");
  const oneId = aFiles.data.files.find((f) => f.kind === "other").id;
  check(
    (await call(BASE, "DELETE", `/api/member/files?id=${oneId}`, asUser(a))).status === 200,
    "owner removes a vault file",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(a), form: uploadForm(PDF_BYTES, "back.pdf", { kind: "other" }) })).status === 200,
    "a delete re-opens a vault slot",
  );

  // --- owner isolation
  const aFileId = (await call(BASE, "GET", "/api/member/files", asUser(a))).data.files[0].id;
  check(
    (await call(BASE, "GET", `/api/member/files?id=${aFileId}`, asUser(b))).status === 404,
    "cross-member file download → 404",
  );
  check(
    (await call(BASE, "DELETE", `/api/member/files?id=${aFileId}`, asUser(b))).status === 404,
    "cross-member file delete → 404",
  );
  check(
    (await call(BASE, "GET", "/api/member/files", asUser(a))).data.files.some((f) => f.id === aFileId),
    "owner's file survives the cross-member attempts",
  );
  check(
    (await call(BASE, "GET", "/api/member/files", asUser(b))).data.files.length === 0,
    "second member's vault is empty (their photo is not a vault file)",
  );

  // --- abuse battery, second wave: every rejection leaves NOTHING stored
  const d2 = await makeUser(BASE, `mf-abuse-${stamp}@example.com`);
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(d2), form: uploadForm(EXE_BYTES, "tool.jpg") })).status === 400,
    "EXE magic bytes as a photo → 400",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(d2), form: uploadForm(EXE_BYTES, "tool.pdf", { kind: "other" }) })).status === 400,
    "EXE magic bytes as a document → 400",
  );
  const jpegBytesForRename = await sharp({
    create: { width: 24, height: 24, channels: 3, background: { r: 1, g: 2, b: 3 } },
  }).jpeg().toBuffer();
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(d2), form: uploadForm(jpegBytesForRename, "photo.pdf", { kind: "resume" }) })).status === 400,
    "a JPEG renamed .pdf into the document slot → 400",
  );
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(d2), form: uploadForm(PDF_BYTES, "doc.jpg") })).status === 400,
    "a PDF renamed .jpg into the photo slot → 400 (bytes judge, not the name)",
  );
  check(
    (await call(BASE, "PUT", "/api/member/photo", { ...asUser(d2), form: uploadForm(SVG_BYTES, "sneaky.jpg") })).status === 400,
    "an SVG wearing a .jpg name into the photo slot → 400",
  );
  check(
    (await call(BASE, "POST", "/api/member/files", { ...asUser(d2), form: uploadForm(SVG_BYTES, "sneaky.jpg", { kind: "other" }) })).status === 400,
    "an SVG wearing a .jpg name into the document slot → 400",
  );
  check(bucketListing(d2.userId).length === 0, "ABUSE PROOF: the abuse-only member's bucket listing is EMPTY — nothing was stored");
  check(
    (await call(BASE, "GET", "/api/member/files", asUser(d2))).data.files.length === 0,
    "ABUSE PROOF: the abuse-only member's vault list is empty",
  );
  check(
    (await call(BASE, "GET", "/api/member/photo", asUser(d2))).status === 404,
    "ABUSE PROOF: the abuse-only member has no photo",
  );

  // --- export manifest + the resume boundary (source census + stored state)
  {
    const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
    const manifestSeam = read("lib/exportrequest.server.ts");
    check(
      manifestSeam.includes("listMemberFilesManifest") && manifestSeam.includes("listMemberFilesForExport"),
      "export read model exposes listMemberFilesManifest (the asset manifest seam)",
    );
    const filesServer = read("lib/member-files.server.ts");
    check(
      filesServer.includes("listMemberFilesForExport") && filesServer.includes("createSignedUrl"),
      "the manifest mints signed URLs at fulfillment time (production)",
    );
    for (const p of ["app/profile/resume/export/page.tsx", "app/api/career/resume/route.ts"]) {
      const src = read(p);
      check(
        !/member-files|member_files|MemberFile/.test(src),
        `RESUME BOUNDARY: ${p} never references member files (the photo can never join the exported resume)`,
      );
    }
    // The manifest for member `a` equals their stored rows: the dev
    // DB's memberFiles rows ARE the manifest's source in dev mode.
    const dbNow = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
    const aRows = (dbNow.memberFiles ?? []).filter((f) => f.userId === a.userId);
    const aList = (await call(BASE, "GET", "/api/member/files", asUser(a))).data.files;
    check(
      aRows.length === aList.length && aRows.every((r) => aList.some((f) => f.id === r.id)),
      "export manifest source: the member's stored file rows match their vault listing",
    );
    check(
      aRows.every((r) => r.kind && r.originalName !== undefined && typeof r.sizeBytes === "number" && r.createdAt),
      "manifest rows carry kind, file name, size, and uploaded date",
    );
  }

  // --- ED-10 fixture: files data is invisible to every access response
  {
    const rich = await makeUser(BASE, `mf-rich-${stamp}@example.com`);
    const plain = await makeUser(BASE, `mf-plain-${stamp}@example.com`);
    await call(BASE, "PUT", "/api/member/photo", { ...asUser(rich), form: uploadForm(pngBytes, "me.png") });
    await call(BASE, "POST", "/api/member/files", {
      ...asUser(rich),
      form: uploadForm(PDF_BYTES, "r.pdf", { kind: "resume" }),
    });
    const getText = async (u, p) => {
      const res = await fetch(`${BASE}${p}`, { headers: { [CK]: u[CK] } });
      return { status: res.status, text: await res.text() };
    };
    for (const p of ["/api/attempts", "/api/member/favorites", "/api/member/editions", "/api/dev/entitlements"]) {
      const [r1, r2] = [await getText(rich, p), await getText(plain, p)];
      check(
        r1.status === r2.status && r1.text === r2.text,
        `ED-10 fixture: ${p} is byte-identical for a member with files vs one without`,
      );
    }
    const read = (p) => fs.readFileSync(path.join(WEBAPP, p), "utf8");
    for (const g of ["lib/entitlements.ts", "lib/entitlements.server.ts", "lib/gate.ts"]) {
      check(
        !/member-files|member_files|MemberFile/.test(read(g)),
        `ED-10 census: ${g} never references member files`,
      );
    }
  }

  // --- served /profile: first-click member words
  const profileRes = await fetch(`${BASE}/profile`, { headers: { [CK]: a[CK] } });
  const profileHtml = await profileRes.text();
  const chunkSrcs = [...profileHtml.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
  let bundleText = profileHtml;
  for (const src of chunkSrcs) {
    try {
      bundleText += await (await fetch(new URL(src, BASE))).text();
    } catch {
      /* a missing chunk just narrows the census */
    }
  }
  for (const needle of ["Add your picture", "Only you see this", "Resume vault", "Add a file to my vault", "We don't read it"]) {
    check(bundleText.includes(needle), `served /profile carries the member words: "${needle}"`);
  }

  // --- account deletion: proof from the bucket listing
  const c = await makeUser(BASE, `mf-del-${stamp}@example.com`);
  await call(BASE, "PUT", "/api/member/photo", { ...asUser(c), form: uploadForm(pngBytes, "me.png") });
  await call(BASE, "POST", "/api/member/files", { ...asUser(c), form: uploadForm(PDF_BYTES, "r.pdf", { kind: "resume" }) });
  await call(BASE, "POST", "/api/member/files", { ...asUser(c), form: uploadForm(DOCX_BYTES, "c.docx", { kind: "certificate-copy" }) });
  const beforeListing = bucketListing(c.userId);
  check(beforeListing.length === 3, "deletion fixture: bucket listing shows photo + 2 documents before deletion", beforeListing.join(", "));
  check(fs.existsSync(DEV_DB), "dev DB exists for the deletion fixture");
  const delRes = await fetch(`${BASE}/api/account/delete`, {
    method: "POST",
    headers: { "content-type": "application/json", [CK]: c[CK] },
    body: JSON.stringify({ confirmEmail: c.email }),
  });
  check(delRes.status === 200, "fixture member's account deletion succeeds");
  check(
    !fs.existsSync(path.join(BUCKET_DIR, c.userId)),
    "BUCKET LISTING PROOF: the deleted member's bucket directory is gone entirely",
  );
  const dbAfter = JSON.parse(fs.readFileSync(DEV_DB, "utf8"));
  check(
    !(dbAfter.memberFiles ?? []).some((f) => f.userId === c.userId),
    "deletion purges the member's file metadata rows",
  );
  check(
    (dbAfter.memberFiles ?? []).some((f) => f.userId === a.userId),
    "another member's file rows survive the deletion",
  );
  check(bucketListing(a.userId).length === 5, "another member's stored objects survive the deletion");
} finally {
  await stopServer(server);
  try {
    await assertPortSilent(PORT, "member-files");
  } catch (e) {
    hygieneFatal = e;
  }
  cleanupStoreDir(STORE_DIR);
}

console.log(`\nmember-files-audit: ${passed} passed, ${failed} failed`);
if (hygieneFatal) {
  console.error(hygieneFatal.message);
  process.exit(1);
}
if (failures.length) {
  console.log("failures:");
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
