/**
 * THE B-1 VIDEO — "THE PREVENTION DESK IN 60 SECONDS" (Eric's ruling
 * via the seat, Oct 28, 2026, 23:42 EDT): B-1's exhibit box becomes a
 * 60-second video about The Prevention Desk (hype + quick tour). The
 * slot's player treatment is conformed to STRIKE OF RECORD FINAL v4 -
 * The Video (files/brand/merch/homepage-imagery-2026-10-28/): poster =
 * the G11-01 plate + the badge of record · title "THE PREVENTION DESK
 * IN 60 SECONDS" · play affordance · "1:00" chip · progress track.
 *
 * THE NAMED INPUTS — the media lands at exactly these paths, and the
 * slot takes over only when the VIDEO does (poster presence alone
 * never flips the slot):
 *   video:    public/media/desk-in-60.mp4  — ABSENT (the input the
 *             slot keys on; not yet landed)
 *   poster:   public/media/desk-in-60-poster.png  — PRESENT: the
 *             composed poster (G11-01 plate + the badge of record),
 *             supplied by CD extracted pixel-exact from STRIKE OF
 *             RECORD FINAL v4 and placed byte-exact (sha256
 *             f88a9431… · 558×236 PNG · 199,040 B; path conformed to
 *             the supplied .png — no converted copy exists). Its
 *             presence alone activates NOTHING: no treatment, no
 *             video claim, until the video lands.
 *   captions: public/media/desk-in-60.en.vtt  — ABSENT (co-delivered
 *             with the video; the player's captions track renders
 *             only when this file is present)
 *
 * PRODUCTION GATE (of record): the script packet — files/brand/merch/
 * Video - 60 Second Tour - Script and Storyboard Packet - 2026-10-28.md
 * — sits at Eric's pass via the seat; NO media is produced or embedded
 * as final until he passes it. Until the media lands, B-1's slot
 * renders the honest build (the pack's real first question) and makes
 * NO video claim of any kind.
 */
export const DESK_SIXTY = {
  video: "/media/desk-in-60.mp4",
  poster: "/media/desk-in-60-poster.png",
  captions: "/media/desk-in-60.en.vtt",
  title: "THE PREVENTION DESK IN 60 SECONDS",
  durationChip: "1:00",
} as const;
