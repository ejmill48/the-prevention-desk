# 03 — No-Upload-Surface Attestation — **DRAFT**

> **DRAFT — prepared internally for the ED-5 assessor to confirm. This document
> is not a signed attestation and has not been reviewed by any external party.
> The assessor's task under ED-5 scope item 7 is *confirmation of absence*
> against the deployed configuration, not acceptance of this draft.**

## The claim, stated precisely

As of Oct 18, 2026, **The Prevention Desk has no file-upload surface of any
kind**: no user, member, administrator, or webhook can transmit a file, image,
document, or media payload to any Desk system. Specifically, across the
webapp (`webapp/app`, `webapp/components`, `webapp/lib`), the static site
(`files/site`), and the static app (`files/app`):

- no `<input type="file">` or equivalent file-picker control exists;
- no form uses `multipart/form-data`, and no code constructs a `FormData`
  upload, a storage upload, or a signed upload URL;
- no Supabase Storage bucket exists or is referenced;
- no API route reads a request body as anything other than JSON or a signed
  webhook payload (see inventory);
- there are no avatars, no document intake, no SOP hosting, and no skills
  video — each was considered and **rejected at design level** (Vision
  Digestion: SOP hosting rejected; Practicals F-1: private self-critique
  only — no uploads, no video, no peer/instructor review). The AI tutor
  ingests no documents; its corpus is the Desk's own reviewed content, built
  offline.

## Verification of the absence (internal, three passes)

1. **Technical Digestion rows T-29 / T-41 / T-45** record the exclusion
   (Ideas Digestion Supplement §2.2, Oct 18, 2026).
2. **Code sweep for the ED-5 digestion** (webapp `app/`, `components/`,
   `lib/`, excluding build artifacts): no file-input, multipart/FormData
   upload, storage-upload, or signed-upload code paths (same record).
3. **Re-grep at pack preparation** (Oct 18, 2026, this pack): patterns
   `type="file"`, `FormData`, `multipart`, `createSignedUploadUrl`,
   `storage.from` over webapp TS/TSX sources — **zero matches**; patterns
   `type="file"`, `enctype` over static site/app HTML+JS sources — **zero
   matches**.

## Complete input-surface inventory (what DOES accept input)

### API routes (webapp `app/api/`, all JSON unless noted)
| Route | Input | Notes |
|---|---|---|
| `POST /api/webhooks/lemonsqueezy` | Signed JSON webhook | The only unauthenticated POST; HMAC-verified, fail-closed (doc 02, A1/A2). |
| `POST /api/account/delete` | Session-authenticated action | No stored body content. |
| `POST /api/app/unlock` | Session-authenticated action | Returns vault keys per tier; accepts no content. |
| `POST /api/attempts` | JSON attempt records | Behind access seam. |
| `POST /api/grade` | JSON answers | Server-side grading; 403 without entitlement. |
| `POST /api/runs` (+ GET) | JSON run state | Allow-list sanitizer: answers + seed only (doc 02, B4). |
| `POST /api/questions/flag` | JSON `{questionId, note?}` | **Free-text field** (the note) — sanitized before storage (`recordQuestionFlag`); rendered as text in internal review, never as markup by design — *assessor to verify rendering path*. |
| `POST /api/tutor/chat`, `/explain`, `/plan`, `/reeval` (+ GET `/history`) | JSON text prompts | Text only; no document ingestion; caps consumed before provider call. |
| `GET/POST /api/member/favorites` | JSON identifiers | Own-account scope. |
| `GET/POST/DELETE /api/member/dates` | JSON (date + short label text) | Own-account scope. |
| `GET /api/member/export` | — | Data flows **out** (own-data export), not in. |
| `GET /api/vouchers`, `POST /api/vouchers/reveal` | Action only | Reveal returns the buyer's own code; accepts no content. |
| `GET /api/qotd/today` | — | Public read. |
| `POST /api/dev/register` | JSON | Dev-mode only; returns **409 in Supabase mode**. |

### Browser forms (webapp pages)
Signup (email, password, display name, target-certification multi-select) ·
login (email, password) · forgot-password (email) · reset-password (new
password) · profile edit (display name, target certs, exam date) ·
seat-assignment activation (crew packs) · tutor chat/explain (text). Buy
buttons link **out** to Lemon Squeezy-hosted checkout — no payment fields
exist on any Desk surface, and signed-out users receive account CTAs, not
checkout links (doc 02, A5).

### Static surfaces
- Static site: **no forms at all** — contact is `mailto:` to
  HereToHelp@thepreventiondesk.com (Trust Sweep Lane 1, Oct 18, 2026).
- Static app: 3 forms — the Desk List form (demo handler: stores on-device
  only and is labeled as demo behavior) and 2 tutor forms wired to the tutor
  API (same record).

### Text inputs that store free text (complete list, for the assessor's XSS pass)
Tutor prompts · question-flag note · member-date label · profile display
name · signup display name. No rich-text, markdown-rendering, or
user-content-display surface exists; no user-generated content is shown to
any other user (there is no social/community surface — the forum proposal
was rejected Oct 18, 2026, and un-parking it requires conditions that have
not occurred).

## Limits of this draft (stated, not smoothed)
- Source-level absence is proven; **deployed-configuration absence is not**
  — nothing is deployed yet. The assessor must confirm no undocumented
  endpoint accepts files in the deployed build and hosting configuration.
- **Standing rule:** any future upload feature — of any kind — inherits a
  pre-release assessment task (type allow-list, malware scanning, private
  storage with signed access, no public bucket, tenant-scoped paths) before
  it ships. An upload surface added without that task voids this
  attestation's finding.
