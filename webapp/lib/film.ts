/**
 * THE FRONT PAGE FILM — asset paths, placement constants, and the
 * sign-in popup's frequency rule (OVERNIGHT ORDER 4, Eric at the seat,
 * Oct 21, 2026, 20:16 PDT).
 *
 * Eric's order governs placement, superseding the earlier home-hero
 * staging: (a) the film plays on the STANDBY (gate) page — proxy.ts
 * renders it into the holding page and exempts the four asset paths
 * below BY NAME; (b) a click-to-play popup carries the film to a member
 * on sign-in (website: components/SignInFilmPopup.tsx; app:
 * files/app/film-popup.js, which mirrors this module's rule + key).
 *
 * THE CUT OF RECORD — PLATEREGEN v2, FINAL. The four files in
 * public/film/ are the web-weight derivatives of the final cut:
 * "Front Page Hero Video - v4 FINISHED MIX - Luke VO - PLATEREGEN
 * v2 - 2026-10-21.mp4" (53,266,793 B · sha256 05d86c5a… · audio
 * ADTS 17800dfb…, the locked Luke mix stream-copied untouched).
 * Eric ruled the cut FINAL (business chat, Oct 22, 2026, 03:32 PDT)
 * on the fork escalated in Finish Record §11 Correction 2, and its
 * independent checker PASSED 7/7 (§11 checker addendum). The §3
 * swap (Placement Record — Gate and Popup) was executed Oct 22,
 * 2026: the four files were replaced from the checker-verified
 * staged derivatives (files/site/video/), same filenames, and
 * FILM_CUT_ID below was set to the final cut's id. The earlier
 * FIXPASS derivatives served only as the labeled stand-in while
 * both placements were built and exercised; that stand-in state
 * is closed. If the film is ever re-cut, the swap is the same
 * three moves: replace the four files at the Hero Placement Spec
 * budgets (1080p ≤ 12 MB, 720p ≤ 6 MB, poster + sidecar with
 * them), set FILM_CUT_ID, nothing else moves — both embeds read
 * only these constants.
 *
 * §4 SWAP (Nov 10, 2026) — HOMEPAGE VIDEO REDO, CUT 2 CURED
 * (Social's build; sha256 08f2ff93… · 86 s · 1920×1080), passed by
 * Eric at the seat and seated the same night (record: files/
 * Homepage Video Cut 2 - SEATING RECORD (App) - 2026-11-10.md).
 * The 1080 file is the delivered master, byte-exact — 17,779,131 B,
 * over the 12 MB budget above: a weight deviation named in the
 * record; no re-encode, per the seat's as-is instruction. The 720
 * file, the poster frame, and the caption sidecar are derivatives
 * made for this seat from the master and Social's build grid,
 * named in the record. The printed duration is now 86 seconds,
 * and the players no longer print the MacLeod credit below: Cut 2's
 * score is an original synthesized bed — no licensed music — so
 * the CC-BY credit does not attach to this cut. The social cuts
 * mid-page are the old master's cut-downs and are NOT touched by
 * this swap; their baked-in credits stand.
 */
/**
 * §5 SWAP (Nov 11, 2026) — HOMEPAGE VIDEO REDO, CINEMATIC CUT V6
 * (seat GO, Nov 11, 2026, 16:55 PST, on Eric's word; the seat's
 * first-hand frame check passed: the opener shows the real served
 * homepage under a browser bar reading thepreventiondesk.com
 * exactly; the 15 s tower shot is V5's, untouched). Master of
 * record: "Homepage Video REDO - CINEMATIC CUT V6 (Direct Link) -
 * 2026-11-11.mp4" (56,496,532 B · sha256 b08ee5f9… · 104.200 s ·
 * delivered at 1280×720 — the 1080 seat therefore carries a
 * native-resolution encode, NO upscale; both derivatives are
 * two-pass encodes made for this seat INSIDE the printed budgets:
 * 1080 ≤ 12 MB · 720 ≤ 6 MB). The poster is the opener's
 * real-homepage frame. Captions: converted (format only) from the
 * build source of record (cinematic-build/v2/captions3.srt — the
 * file build6.py burns into the picture); the cinematic narration
 * is a different script from the REDO nine, and NO earlier cut's
 * VTT rides. Printed duration conformed to 104 seconds at every
 * locus it prints. Record: files/Homepage Film Swap V6 - FIRE
 * LANDING (App) - 2026-11-11.md.
 */
/**
 * §6 SWAP (Nov 11, 2026) — PRESENTATION FILM, THIRD CUT (seat
 * settlement, Nov 11, 2026, 16:06 PST, on Eric's ruling at the seat:
 * the first film is the Presentation Film Third Cut — passed whole,
 * "checked off"; he does not want a similar second one; the second
 * film is a COMPLETELY DIFFERENT film and it waits — no second film
 * is seated by this swap). Master of record: "Presentation Film -
 * Third Cut (Direct Link) - 2026-11-11.mp4" (30,698,057 B · sha256
 * cf022cb6… · 66.200 s · delivered at 1280×720 — the 1080 seat
 * therefore carries a native-resolution encode, NO upscale; both
 * derivatives are two-pass encodes made for this seat INSIDE the
 * printed budgets: 1080 ≤ 12 MB · 720 ≤ 6 MB). The poster is the
 * film's emblem close (61 s — the helmet + mustache emblem over
 * TRAIN · PREPARE · PREVENT). Chain of record for this cut: CD
 * DESIGN READ PASS on the First Cut, the Second Cut, and this
 * Third Cut's changed segments (goal files, brand/
 * homepage-video-2026-11-10/), then Eric's pass at the seat. The
 * §5 V6 seating is superseded whole: its prepared artifacts stand
 * as finished work product (tmp-build/filmswap-v6/), and the
 * displaced four files + sources are preserved at goal level
 * (hidden_files/filmswap-thirdcut-preimages-2026-11-11/).
 * Captions: THIS CUT CARRIES NO CAPTIONS OF ITS OWN — its
 * subtitles were removed whole at Eric's direction in the Second
 * Cut and CD verified them off at every sampled frame of this cut;
 * no earlier cut's VTT rides under it (the §5 cinematic VTT is
 * displaced with its cut). captions.en.vtt therefore stands as a
 * header-only placeholder and THE CAPTIONS SEAT IS AN OWED LIMB:
 * a sidecar transcribed from this cut's own narration is owed
 * before the seat is called complete; the gate face's standing
 * "captions on" line is flagged against this state in the seating
 * record. Printed duration conformed to 66 seconds at every locus
 * it prints. Record: files/Homepage Film - THIRD CUT SEATING
 * RECORD (App) - 2026-11-11.md.
 */
export const FILM_CUT_ID = "PRESENTATION-FILM-THIRD-CUT-2026-11-11";

export const FILM = {
  poster: "/film/hero-poster.png",
  film1080: "/film/hero-film-1080.mp4",
  film720: "/film/hero-film-720.mp4",
  captions: "/film/captions.en.vtt",
} as const;

/** The only paths the gate proxy exempts for the film — exact names,
 *  no prefix: the directory carries the public film and nothing else,
 *  ever. Everything else behind the gate stays refused. */
export const FILM_PUBLIC_PATHS: readonly string[] = [
  FILM.poster,
  FILM.film1080,
  FILM.film720,
  FILM.captions,
];

/* ------------------------------------------------------------------ */
/* GATE HYPE PAGE media (Eric's order, business chat, Oct 22, 2026):  */
/* the standby page becomes the hype front door — the film high, the  */
/* three social cuts placed mid-page, the brand lockup at the top     */
/* (the L6 hero since Amendment 6; the coin pair it replaced retired  */
/* from display duty, E-1). The cuts are the WS3 cut-downs of the     */
/* SAME final master (record:                                         */
/* hidden_files/content-expansion-2026-10-22/WS3-social-cuts.md —     */
/* hashes verified at placement: exam b2140558…, passport e2d5e9fa…,  */
/* loop ad797d87…), copied byte-identical under these clean names.    */
/* The two audio cuts carry the CC-BY credit baked into their lower   */
/* fill zone (WS3 method), so no page-side credit line is owed for    */
/* them; the silent loop carries no music and no credit obligation.   */
/* Posters are single frames extracted from the placed cuts.          */
/* ------------------------------------------------------------------ */

export const SOCIAL_CUTS = {
  /** 15s vertical 9:16 — Exam Sequence (master 19.08–33.90s). */
  examSequence: "/film/cut-exam-sequence.mp4",
  examPoster: "/film/cut-exam-poster.jpg",
  /** 30s square 1:1 — Tutor to Passport (master 33.90–63.68s). */
  tutorPassport: "/film/cut-tutor-passport.mp4",
  tutorPoster: "/film/cut-tutor-poster.jpg",
  /** 6s square 1:1 — Desk Tutor loop, SILENT (master 34.50–40.50s). */
  tutorLoop: "/film/cut-desk-tutor-loop.mp4",
  loopPoster: "/film/cut-loop-poster.jpg",
} as const;

/** The gate hero — the GO TRAIN mountain badge, the Desk's logo of
 *  record (Eric's adoption Oct 25, 2026, superseding the L6 hero of
 *  Amendment 6 Q2). The slot file keeps its historical name
 *  (gate-hero-l6-upload-1024) but its content is a mechanical export
 *  (1024² resize) of the pinned production picture — "JUST USE THIS
 *  PICTURE" (sha256 5d90447f…): no reinterpretation, no alteration.
 *  The filename's "l6" string is a recorded naming debt for the wave. */
export const GATE_BRAND = {
  heroEmblem: "/brand/gate-hero-l6-upload-1024.webp",
  /** The gate face's background photograph slot (Hour 85 ruled form,
   *  Eric, Nov 3, 2026: photography + scrim — his sight ruling
   *  against the flat-imagery recommendation). THE SLOT SHIPS EMPTY:
   *  no image is set here until the Creative Director's rights-clean
   *  selection passes Eric's sight pass; gate-page.ts renders the
   *  photo + scrim layers only when this names an asset, and with
   *  the slot empty the face presents its finished Carbon Ember
   *  scrim-family treatment exactly as before. Filling the slot is
   *  a one-line act in this file — nothing else changes.
   *  FILLED (Eric's sight-pass ruling, Nov 4, 2026): the Creative
   *  Director's selection — the burn-building crew photograph
   *  (DVIDS 7122496, U.S. Air Force, public domain) in its scrim
   *  proof form, copied byte-identical under this clean name
   *  (sha256 02838c19…; source of record: files/brand/
   *  gate-photo-2026-11-03/). The named path joins
   *  GATE_PUBLIC_PATHS below by exact name, in the heroEmblem
   *  form, so the signed-out face can fetch its own background. */
  gatePhoto: "/brand/gate-photo-burn-building-crew.jpg",
  /** The gate face's circular-seat emblem (Eric's logo ruling via
   *  the seat, Nov 11, 2026 — the addendum to CD's Gate Face Design
   *  Note, Idea #1): the helmet + mustache emblem replaces the
   *  crossed-tools roundel IN THE GATE FACE'S HERO SEAT ONLY. The
   *  asset is a mechanical export of the Leatherhead PRINT MASTER
   *  3450 true-cut (files/brand/helmet-mustache-emblem-2026-11-10/;
   *  sha256 964ee241…, the same master hash-verified in the Printful
   *  library): cropped to its ink (bbox 10,70 → 3443,3093 of 3450²)
   *  and resized to 768 px wide — no reinterpretation, no
   *  alteration. The heroEmblem above keeps its own ruled places
   *  (the OG share card; the FI-1 tab-map) untouched by this swap. */
  gateEmblem: "/brand/gate-emblem-helmet-mustache-768.webp",
} as const;

/** The share card — the root layout's OpenGraph/Twitter image
 *  (app/layout.tsx), composed of the L6 badge (SEO rebuild, Oct 23,
 *  2026; verification: files/OG Image - Verification and Cure Record -
 *  2026-10-23.md). A shared link's crawler receives the gate face
 *  signed-out, and the gate face's og:image points here — so the card
 *  itself must be exempt by exact name, or crawlers receive the gate
 *  face in place of the card (Brand WebP Gate Diagnosis, Oct 23,
 *  2026). Added under the seat's disposition on the H-2 cure (Oct 23,
 *  2026): THIS PATH ONLY — no other allowlist growth rides with it,
 *  and the three unreferenced brand webps stay non-exempt. */
export const OG_SHARE_CARD_PATH = "/og-image.png" as const;

/** Every public path the gate face itself needs — the film set above
 *  plus the hype page's cuts, posters, the L6 hero, and the share
 *  card. Exact names only, same discipline as FILM_PUBLIC_PATHS: the
 *  proxy exempts exactly this set for the public face and nothing
 *  else. */
export const GATE_PUBLIC_PATHS: readonly string[] = [
  /* Legal carve-out (Eric's Paddle-verification ruling, Oct 25, 2026):
     the consolidated legal page and its three named routes are public
     so a payment processor can verify them; every other path stays
     gated, and no pricing surface is exempted by this carve-out. */
  "/legal",
  "/terms",
  "/privacy",
  "/refund",
  "/pricing",
  /* Public Challenge Log (Eric's ruling via the CEO seat, Nov 1,
     2026 — the H07 conform): the homepage's trust strip prints
     "Challenges are free — the log is public," and the log —
     the Corrections Log, generated from the Challenge Desk's
     challenge record — now serves publicly so the line is true:
     free, public, no account. Exact name only: the corrections
     POLICY page (/corrections-policy) and every other staged
     claim surface stay gated exactly as they stand. The log's
     entries are whatever the record holds (zero today, honestly
     rendered); publication changes reachability, never content. */
  "/corrections",
  /* Report a Content Error intake (Hour 87, adopted Nov 3, 2026
     with the misuse fail-safe as a condition): the intake face
     and its POST route are public by the adoption itself — an
     intake a signed-out visitor cannot reach does not exist as
     a public promise, and the face's whole discipline (field-
     level pinpoint · check-never-a-change · recorded
     dispositions) is enforced server-side at the route. Exact
     names only: the triage desk (/corrections/triage) is NOT in
     this set — it rides the gate and the owner check behind it. */
  "/corrections/report",
  "/api/corrections/report",
  /* Station Mode (Three Features Web Scope §2, seat-approved
     Nov 1, 2026; decision D-2 as scoped): the crew-room DISPLAY
     posture is public by the same logic as the log above — the
     content it renders is the free layer only (today's question in
     its public form, the day's Line-Up items without their
     partition, free-sample drill stems without keys), it carries
     no sign-in, and it writes nothing. A signed-out house screen
     must be able to open it or the posture does not exist. Exact
     name only: no other display or member route joins this set
     on this ruling. */
  "/station",
  /* DEAD-1 cure (Structure Alignment Batch S-2, Oct 28, 2026): the
     gate face's DEPARTMENTS door (lib/gate-page.ts, the N-02 crew
     door) points at the public departments brief — the baked free
     face, files/app/departments.html — and this exact name is exempt
     so a signed-out visitor can TRAVERSE the door and land on the
     brief instead of meeting the 401 holding face again. Exact name
     only: no other /app path joins this set, and the member page
     /departments stays gated exactly as it stands. */
  "/app/departments.html",
  /* Mini-check free door (Eric's ruling, Oct 26, 2026 — Idea Run #1):
     the 10-question mini-diagnostic is a designed FREE DOOR, so its
     page and its three anonymous API paths are public; the rest of
     the diagnostic family stays member-side. */
  "/diagnostic/mini",
  "/api/diagnostic/mini/start",
  "/api/diagnostic/mini/submit",
  "/api/diagnostic/mini/consent",
  /* B-1a pack-window free door (seat settlement B-1a, Oct 30, 2026):
     Quick 10 is the Free Sample Pack's public window (the first 10
     of each track's fixed 15), so its page is public while the pack
     itself stays whole behind the gate; the last 5 of each pack are
     never public. Exact name only. */
  "/quick-10",
  /* Founding Tester one-step entry (Eric's funnel-cure ruling via
     the seat, Nov 11, 2026): the Nov 8 Founding Tester posts drew
     94 measured views and zero entries — no link on the posts, no
     entry form anywhere; the mechanic was tag/share only. The
     cure is ONE public link to ONE form: /enter (name + email)
     posting to /api/public/enter, entries counted in the entry
     store (migration 0071). A door a signed-out visitor cannot
     reach does not exist, so the face and its POST route are
     public by the ruling itself — exact names only; nothing else
     joins this set on this ruling. The window is bounded: the
     route refuses at and after the close (Sun Nov 15, 2026,
     10:06 AM PT) server-side on the shared decision in
     lib/founding-tester.ts, so this exemption never becomes an
     open-ended intake. */
  "/enter",
  "/api/public/enter",
  ...FILM_PUBLIC_PATHS,
  SOCIAL_CUTS.examSequence,
  SOCIAL_CUTS.examPoster,
  SOCIAL_CUTS.tutorPassport,
  SOCIAL_CUTS.tutorPoster,
  SOCIAL_CUTS.tutorLoop,
  SOCIAL_CUTS.loopPoster,
  GATE_BRAND.heroEmblem,
  GATE_BRAND.gatePhoto,
  GATE_BRAND.gateEmblem,
  OG_SHARE_CARD_PATH,
  /* Header badge cure (CD Step 12 served read, Nov 11, 2026): the
     site header's L6 badge (components/Logo.tsx + LogoCompact.tsx)
     renders on every page the root layout serves — including every
     public face in this set — but the badge file itself stood in no
     exempt set, so a signed-out visitor's badge request was answered
     with the gate's 401 HTML and the public faces rendered a broken
     60×60 image beside the wordmark (pixel-verified on /legal and
     /enter; the same seat on /pricing, /corrections, /station,
     /quick-10, /diagnostic/mini). The badge is the Desk's public
     brand mark — its artwork already serves publicly inside the
     exempt share card above — so the file joins by exact name only.
     No other asset joins on this cure. */
  "/brand/header-badge-dark-96.png",
];

/** CC-BY license condition (Hero Placement Spec) — OF RECORD for the
 *  PLATEREGEN v2 cut, whose score was the MacLeod track named below.
 *  As of the §4 swap (Cut 2, Nov 10, 2026) the front film carries an
 *  original synthesized score — no licensed music — and the players
 *  print the Desk's own production line in its place. These constants
 *  are retained for the record, and for any future licensed cut. */
export const FILM_MUSIC_CREDIT_TEXT =
  "Music: \u201CMovement Proposition\u201D Kevin MacLeod (incompetech.com) \u2014 Licensed under Creative Commons: By Attribution 4.0 License";
export const FILM_MUSIC_CREDIT_URL = "http://creativecommons.org/licenses/by/4.0/";

/**
 * DRAFT COPY — the popup's words (Eric's seed, Oct 21, 2026: "click
 * play to learn about your career — or something catchy"). Drafted
 * here, marked DRAFT in code on purpose: public-claims wording finals
 * are Eric's pass, and this line does not become final on the
 * placement lane. Taste law: the popup carries the experience film —
 * no price, no offer, no buy button, ever.
 */
export const FILM_POPUP_HEADLINE_DRAFT = "Click play to learn about your career";
export const FILM_POPUP_LINE_DRAFT =
  "The Prevention Desk in 66 seconds \u2014 how this Desk trains you, tests you, and walks in with you. No pitch. Just the place.";

/* ------------------------------------------------------------------ */
/* The popup frequency rule — ONE rule, both surfaces.                 */
/*                                                                     */
/* Show the popup to a member exactly once: the first signed-in        */
/* session in which this member is observed on this device with no     */
/* memory entry. The moment the popup is presented, the memory is      */
/* written ("shown"); dismissing updates it to "dismissed", watching   */
/* to the end to "watched". ANY entry — shown, dismissed, or watched — */
/* means the popup never appears again for that member on that         */
/* device. There is no re-nag, no second chance impression, no         */
/* time-based return.                                                  */
/*                                                                     */
/* The memory lives in localStorage under pd_film_popup_v1, a JSON     */
/* object keyed by the member's lowercased account email:              */
/*   { "alex@example.com": { "state": "dismissed", "at": "<ISO>" } }   */
/* localStorage is origin-scoped, so the website and the /app surface  */
/* on the same device share this one memory. It is per member AND per  */
/* device: a member's first sign-in on a NEW device shows the popup    */
/* once there too — that is the designed rule, stated plainly.         */
/* ------------------------------------------------------------------ */

export const FILM_POPUP_MEMORY_KEY = "pd_film_popup_v1";

export type FilmPopupState = "shown" | "dismissed" | "watched";
export interface FilmPopupEntry {
  state: FilmPopupState;
  at: string;
}
export type FilmPopupMemory = Record<string, FilmPopupEntry>;

export function filmPopupMemberKey(email: string): string {
  return email.trim().toLowerCase();
}

export function parseFilmPopupMemory(raw: string | null): FilmPopupMemory {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as FilmPopupMemory;
    }
  } catch {
    /* a corrupt memory reads as no memory — the popup may show once */
  }
  return {};
}

/** True only when this member has NO entry of any state. */
export function filmPopupShouldShow(memory: FilmPopupMemory, email: string): boolean {
  const key = filmPopupMemberKey(email);
  if (!key) return false;
  return !(key in memory);
}

/** Returns a NEW memory object with the member's entry set. */
export function markFilmPopup(
  memory: FilmPopupMemory,
  email: string,
  state: FilmPopupState,
  atIso: string,
): FilmPopupMemory {
  const key = filmPopupMemberKey(email);
  if (!key) return memory;
  return { ...memory, [key]: { state, at: atIso } };
}
