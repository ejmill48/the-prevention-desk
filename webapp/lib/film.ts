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
 */
export const FILM_CUT_ID = "PLATEREGEN-v2-2026-10-21-FINAL";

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
  ...FILM_PUBLIC_PATHS,
  SOCIAL_CUTS.examSequence,
  SOCIAL_CUTS.examPoster,
  SOCIAL_CUTS.tutorPassport,
  SOCIAL_CUTS.tutorPoster,
  SOCIAL_CUTS.tutorLoop,
  SOCIAL_CUTS.loopPoster,
  GATE_BRAND.heroEmblem,
  OG_SHARE_CARD_PATH,
];

/** CC-BY license condition (Hero Placement Spec): the credit appears
 *  visibly beside every player, in addition to the credit baked into
 *  the film's close card. */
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
  "The Prevention Desk in 84 seconds \u2014 how this Desk trains you, tests you, and walks in with you. No pitch. Just the place.";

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
