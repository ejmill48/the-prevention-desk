/**
 * Junior Fire Academy — THE CHILDREN'S PRIVACY NOTICE, as data
 * (Junior Fire Academy Design, Oct 26, 2026, §3.2 step 3 + §3.4;
 * built Oct 26, 2026 under Eric's Stage 2 charge).
 *
 * This module is the notice of record for the consent mechanism:
 * versioned, structured, and hashable. The server stamps
 * NOTICE_VERSION + sha256(canonical text) into every consent record
 * at affirmation, so the Desk can prove which words a parent
 * consented to even after the notice is revised (design §3.3).
 * Any material change to what data exists, where it lives, or the
 * parent's rights is a NEW VERSION and a re-consent trigger
 * (design §3.5) — never an edit in place.
 *
 * COPY STATUS: v1 shipped Oct 26, 2026. v2 — the Condense Law
 * condense (CD draft, Nov 6, 2026; PLI fact-retention PASS 15/15,
 * affirmation statement byte-untouched) — was PASSED by Eric
 * Nov 7, 2026 and is the text below. The v2 act is this version
 * bump + the condensed sections together, through the design's
 * own re-consent mechanics (§3.5): records stamped under v1 keep
 * proving the v1 words by their stored hash; affirming under v2
 * moves a live record's version, hash, and consent timestamp to
 * the new words, and receipts minted under v1 go stale until
 * re-issued. The flow that renders them sits behind the launch
 * gate posture (no exemption), like the rest of the estate.
 *
 * LANGUAGE DISCIPLINE (Stage 1 audit, must-not-assume #3): this
 * notice states the MECHANISM and the parent's rights — facts about
 * what the Desk built and what a parent may do. It states no legal
 * position as law: neither the device-local classification nor the
 * retention period below is presented as a legal conclusion.
 *
 * RETENTION PERIOD (DP-9, set at this stage): closed consent
 * records are retained for CLOSED_CONSENT_RETENTION_YEARS years
 * from closure, then deleted. The figure is a DESIGN figure,
 * anchored to the estate's COPPA read of record (Exploration Sheet,
 * Oct 23, 2026, on 16 CFR 312.10: retain only as long as reasonably
 * necessary for the purpose collected; a written retention policy —
 * purposes · business need · deletion timeframe — published in the
 * notice). The purpose here is proof-of-consent evidence; the
 * business need is demonstrating who consented, when, and to what
 * words, if that is ever asked. The specific number of years is
 * UNCONFIRMED of record: no source on file states one, and the
 * §2.5.5 source-read (a Stage 3 publish-gate item under the DP-2
 * ruling — no counsel for v1) is the named source that settles it.
 */

export const NOTICE_VERSION = "JFA-NOTICE-2026-10-26-v2";

/** DP-9 design figure — see header. UNCONFIRMED pending §2.5.5. */
export const CLOSED_CONSENT_RETENTION_YEARS = 3;

/** Days an unconfirmed email-plus contact is kept before automatic
 *  deletion (design §3.4; the sole-purpose pending window). */
export const PENDING_CONSENT_TTL_DAYS = 30;

/** The one scope this consent exists for (design §3.1, as data). */
export const CONSENT_SCOPE = "junior-fire-academy-profiles-v1" as const;

export const CONSENT_SCOPE_PLAIN =
  "Creating and using Junior Fire Academy profiles on your family's device — nothing else.";

export interface NoticeSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

/**
 * The direct notice shown inside the consent flow (design §3.2
 * step 3), and the full notice one tap away. One text serves both:
 * the flow shows every section; nothing material lives only behind
 * the extra tap.
 */
export const NOTICE_SECTIONS: NoticeSection[] = [
  {
    id: "what-a-profile-is",
    heading: "What a Junior Fire Academy profile is",
    paragraphs: [
      "A profile is a first name or nickname, an age band, and a picture character for one child, kept on your family's own device — so the games, lessons, and Passport stamps in Kids Corner belong to that child on that device.",
      "A profile is not an account. It opens no door anywhere else, it cannot buy anything, and it proves nothing to any computer but yours.",
    ],
  },
  {
    id: "what-it-holds",
    heading: "Exactly what a profile holds",
    paragraphs: [
      "On the device only: the first name or nickname you type (please don't use a full name) · the age band you choose (a band, never a birth date) · the cast character your child picks · the month and year the profile was made · the grown-up gate PIN, stored only as a scrambled check value · and progress on that device — games and lessons finished, Passport stamps, the escape plan your family drew, coloring pages your child filled in.",
      "Lesson answers are never kept. There are no scores, no times, and nothing is ranked or compared.",
      "Nothing else: no birth date, no last name, no email or contact for your child, no photo, no voice, no school, no address, no free-text writing of any kind.",
    ],
  },
  {
    id: "where-it-lives",
    heading: "Where it lives — and what The Prevention Desk receives",
    paragraphs: [
      "All of it lives in the browser storage of the device where you make the profile. None of it is sent to The Prevention Desk — not the name, not the band, not the progress, not the artwork. Our servers never hold any of it, so there is nothing about your child for us to lose, share, or sell. We don't.",
      "The one record we do keep is about you, the parent: that you consented, when, by which method, and which version of this notice you agreed to. It holds nothing about your child. You see that record on the consent screen after you consent — it is the only new record this creates anywhere.",
    ],
  },
  {
    id: "your-rights",
    heading: "Your rights as the parent",
    paragraphs: [
      "Everything a profile holds is on your device, readable in full through the grown-up gate at any time. There is no hidden copy anywhere to request.",
      "Delete a profile and everything in it on the device, in one act, at any time, without asking anyone.",
      "You may also withdraw your consent itself — from your account, or from the manage link in your confirmation email. Withdrawing stops any new profile or new device from being enabled under it, everywhere.",
      "One honest limit: we cannot reach into your family's device and erase what's on it, because we never held it. Profiles on a child's device are deleted on that device, at its grown-up gate, in one act.",
    ],
  },
  {
    id: "device-loss",
    heading: "If the device is lost or cleared",
    paragraphs: [
      "A lost device, a cleared browser, or a new phone takes every profile, stamp, plan, and picture with it — permanently. We cannot restore what we never held: no backup, no sync, no export in this version of the Academy. The certificate and Passport can be earned and printed again, and that is all. This is the price of collecting nothing, stated here where you decide, not in fine print.",
    ],
  },
  {
    id: "retention",
    heading: "How long we keep the parent consent record",
    paragraphs: [
      "If you start consent by email and never confirm it, we delete that pending contact automatically 30 days after you gave it. It is used for nothing else — no list, no marketing, no second purpose.",
      "While your consent is active, we keep the record for as long as the consent lasts, so we can show it to you and honor a withdrawal.",
      `When a consent record closes — you withdraw it, a profile graduates out of the Academy, or you close your Desk account — we keep the closed record for ${CLOSED_CONSENT_RETENTION_YEARS} years from the day it closes, as our proof that consent existed and what it covered, and then we delete it. The record is about you, the parent. It never contains anything about your child.`,
    ],
  },
  {
    id: "changes",
    heading: "If this notice changes",
    paragraphs: [
      "If we ever change what a profile holds, where it lives, or your rights, that is a new version of this notice, agreed to before any new profile is created or any new device is enabled under it. Profiles already on your device are your data on your device; the new words govern from your next agreement, and the change is shown at the grown-up gate.",
      "Consent to a profile is not consent to anything else. Anything beyond what this notice describes needs a fresh consent of its own.",
    ],
  },
];

/** The affirmation statement of record (design §3.2 step 4,
 *  quoted verbatim). */
export const AFFIRMATION_STATEMENT =
  "I am the parent or legal guardian of the child who will use this profile, and I consent to a Junior Fire Academy profile as described in this notice";

/**
 * The canonical text the consent-record hash is computed over:
 * version + scope + every section, in order. If the words move,
 * the hash moves, and old records keep proving the old words.
 */
export function noticeCanonicalText(): string {
  const parts: string[] = [NOTICE_VERSION, CONSENT_SCOPE, CONSENT_SCOPE_PLAIN, AFFIRMATION_STATEMENT];
  for (const s of NOTICE_SECTIONS) {
    parts.push(`## ${s.heading}`);
    for (const p of s.paragraphs) parts.push(p);
  }
  return parts.join("\n");
}
