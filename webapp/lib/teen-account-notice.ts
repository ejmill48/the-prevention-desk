/**
 * Teen accounts (13–17) — THE WORDS, as data.
 *
 * The notice of record for the teen account model (spec of record:
 * files/Teen Account Model - Spec (Design Phase, Assembly Draft) -
 * 2026-11-01.md; shape approved Nov 1, 2026, then RECALIBRATED by
 * Eric the same day, 12:16 PST: "I dont want to make a teen getting
 * access difficult. This is educational resource."). Under the
 * recalibration the account is LIVE AT SIGNUP; the parent named at
 * signup is NOTIFIED at signup and holds standing rights (review ·
 * full export · close at any time). There is no prior approval
 * anywhere in this model, and no copy in this module may claim
 * one: the verbs rule (PLI §9 Recalibration Addendum) — notice
 * verbs for the parent's position (notified · told · informed),
 * standing-rights verbs for their powers (review · export ·
 * close); "consent" survives only for the Academy's under-13
 * machinery (lib/kids-consent*), never here.
 *
 * Versioned, structured, hashable — the server stamps
 * TEEN_NOTICE_VERSION + sha256(canonical text) into every
 * notification record at signup, so the Desk can prove which
 * words the parent was told even after the notice is revised.
 * Any material change is a NEW VERSION — never an edit in place.
 * v2 is the recalibration's version; v1 was the superseded
 * consent-first notice and never governed a live account.
 * v3 is the ANNEX #12 AUTHORITY version (Nov 1, 2026): the
 * notice now states the separation in plain words (notification
 * is not authority — export and closing begin with a short
 * verification step), the closing splits (suspension at once,
 * deletion after a recovery window), the tutor's retention is
 * stated as it is (raw conversations are not kept; the progress
 * record is), the export is the narrowed settled form (Q2,
 * Eric's word, Nov 1, 2026, 13:45 PST), and the retention
 * schedule carries its stated basis on its face (PLI limb (9)).
 *
 * The text limb is PLI's (spec §9 + the Recalibration Addendum):
 * the entitlement invariant term and the misuse-restated
 * age-misrepresentation clause below are PLI's governing drafts,
 * verbatim except the invariant term's grantor class, conformed
 * to Eric's §11 Q4 ruling ("Adult can grant" — any adult account
 * holder) at PLI's hand, Nov 1, 2026.
 *
 * COPY STATUS: built under the charged program; the flows that
 * render these words sit behind the launch gate posture (no
 * exemption), like the rest of the estate, and the /legal +
 * Academy line conforms land at the Sitting's policy touch — this
 * module is the build-side source those conforms print from.
 */

export const TEEN_NOTICE_VERSION = "TEEN-NOTICE-2026-11-01-v3";

/** The one scope this notification exists for. */
export const TEEN_NOTIFICATION_SCOPE = "teen-account-v1" as const;

export const TEEN_NOTIFICATION_SCOPE_PLAIN =
  "A study account at The Prevention Desk for a teenager aged 13–17 — nothing else.";

/** Years a CLOSED teen notification record is retained as
 *  proof-of-notification evidence, then deleted (spec §4 — the
 *  DP-9 schedule the Academy design carries, applied to this
 *  use; the Recalibration Addendum §3 keeps the same schedule
 *  and trigger for the notification record).
 *
 *  THE BASIS, STATED (ANNEX #12 limb (9), PLI's text limb — a
 *  period without a stated basis does not stand): the record is
 *  the Desk's proof of the notification model's core control —
 *  that the named parent was told at opening, under a named
 *  notice version, and held standing rights from day one. Its
 *  functions are (i) defending the account's lawfulness to a
 *  regulator or in a dispute, and (ii) evidencing the authority
 *  chain for any parent action taken on the account. Three
 *  years sits inside the limitation band for state
 *  consumer-protection and privacy claims (commonly two to four
 *  years), matches the Academy consent-record discipline so one
 *  schedule governs both families, and the record is minimized
 *  to its proof contents (parent email · timestamp · notice
 *  version · account id), use-restricted to dispute and
 *  compliance need — never marketing, never analytics. This
 *  basis is inscribed wherever the schedule is named (the
 *  retention section below carries it in the notice's own
 *  words). */
export const TEEN_CLOSED_RETENTION_YEARS = 3;

/** ANNEX #12 limb (2) — the recovery window of the split
 *  closing, in days: the parent's closing act suspends the
 *  account at once, and the account + its record are DELETED
 *  only when this window has run, cancellable from the manage
 *  page at any point inside it. Fourteen days: long enough for
 *  a mistaken or disputed close to be undone, short enough that
 *  "closed" still means promptly gone. Copy and code carry this
 *  one number. */
export const TEEN_CLOSING_RECOVERY_DAYS = 14;

/** ANNEX #12 limb (3) — the operational-detail period on the
 *  tutor progress record, in days: the progress facts (items
 *  worked · outcomes · when) are the learning record and keep
 *  with it; the operational metering detail (token counts ·
 *  cost) is kept this long for operations only, then dropped by
 *  the sweep. Named here because PLI's copy rule requires the
 *  period to be NAMED in the same text that claims it — an
 *  unnamed period does not print. */
export const TEEN_TUTOR_OPERATIONAL_DAYS = 30;

/** ANNEX #12 limb (1) — the separation, in PLI's exact words.
 *  This sentence prints in the notice's rights section and on
 *  the manage surface: the notification tells; it does not
 *  authorize. */
export const TEEN_NOTICE_AUTHORITY_SENTENCE =
  "This notice tells you the account exists. It does not by itself authorize access to the record or closure of the account — those actions begin with a short verification that you are the account's parent or guardian.";

/* ── The neutral age screen (spec §3.0) ────────────────────────── */

/**
 * The screen's copy. NEUTRAL by requirement (seat Amendment 1):
 * it asks, and says nothing that signals where any line sits —
 * no age, no threshold, no "you must be" framing anywhere in it.
 * QA's §10(i) reads this copy served and walks the boundary ages
 * against it; a word that teaches the answer fails the limb.
 */
export const AGE_SCREEN_HEADING = "Before we start";
export const AGE_SCREEN_PROMPT = "What month and year were you born?";
export const AGE_SCREEN_REASON =
  "We ask so we can set up the right kind of account. Nothing is kept from this step unless an account follows from it.";
export const AGE_SCREEN_MONTH_LABEL = "Birth month";
export const AGE_SCREEN_YEAR_LABEL = "Birth year";
export const AGE_SCREEN_CONTINUE = "Continue";

/** The under-13 routing (spec §3.6): refusal at the door, the
 *  Academy pointed to, no record retained. */
export const UNDER13_HEADING = "Accounts start a little later";
export const UNDER13_BODY =
  "Desk accounts aren't open at your age yet — but the Junior Fire Academy is, and it needs no account at all: its games, lessons, and stamps live right on your family's device.";
export const UNDER13_ACADEMY_LABEL = "Open the Junior Fire Academy";

/** The teen route's plain statement (spec §3 as recalibrated):
 *  the account opens at signup and the parent is told — stated
 *  on the signup screen and the open face, in notice verbs. */
export const TEEN_OPEN_STATEMENT =
  "This account opens right away — it is an educational resource, and access is not held back. We email the parent or guardian you name to tell them the account is open, and that email carries a link they can use at any time to review the account's record; downloading the record or closing the account begins with a short verification step from that link, so the email alone never acts on the account.";

/** The standard route keeps nothing from the screen (spec §3.0:
 *  the screen datum is discarded on the adult route). */
export const ADULT_ROUTE_NOTE =
  "Thanks — we'll set up a standard account. Nothing from this step is kept.";

/* ── The signup-time parent notification (sent whole at signup) ── */

export interface TeenNoticeSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export const TEEN_NOTICE_SECTIONS: TeenNoticeSection[] = [
  {
    id: "what-this-account-is",
    heading: "What this account is",
    paragraphs: [
      "A teen account is a study account at The Prevention Desk for a teenager aged 13–17: the Desk's free study material — practice questions, the Training Lab's free layer, and the Junior Academy material, which stays open to them as well. It is the teenager's own account, not a junior profile, and nothing from Kids Corner or the Junior Fire Academy is held in it — the Academy keeps its records on your family's device, as it does for everyone.",
      "The account opened when the teenager signed up — this is an educational resource, and access is not held back. You are being told about it now, at the moment it opened, because you were named at signup; nothing about the account waited for this message, and nothing in it needs your approval.",
    ],
  },
  {
    id: "exactly-what-it-holds",
    heading: "Exactly what the account holds",
    paragraphs: [
      "The account holds: the teenager's email address and a display name they choose; their birth month and year — two numbers, never a day — which the account needs to become a standard account automatically when they turn 18; and the learning record the account itself generates: questions attempted and the progress record — which questions were worked, with the tutor and in practice, and how they came out.",
      "Tutor conversations themselves are not kept. When the teenager works with the Desk's tutor, the account keeps the progress facts only — the questions worked on, the outcome of each exchange, and when it happened — never the words of the conversation. Small operational details the Desk needs to run the tutor (token counts and cost) ride along for 30 days and are then dropped; the progress facts are what the record holds.",
      "Nothing else. No phone number, no address, no school, no ID or document of any kind, and no payment information — a teen account cannot hold a payment method, and no purchase can be made from it.",
    ],
  },
  {
    id: "free-layer",
    heading: "A teen account is a free account",
    paragraphs: [
      "A teen account is a free account. It receives exactly what a free account receives — the free layer — and nothing paid. Paid access reaches a teen account only when an adult's purchase or grant attaches it to the account; there is no other path, and no paid face opens on the account's own standing.",
      "Adults who may attach paid access include you, another parent or guardian, an instructor, or a department. Anything attached that way belongs to the account while the account stands; if the account closes, what was granted to it closes with it.",
    ],
  },
  {
    id: "your-rights",
    heading: "Your rights as the parent or guardian",
    paragraphs: [
      "From the moment the account opened, the manage link in this email — there is no parent account to sign into, the link is the key — lets you review the account's record at any time. These are standing rights: they are yours from day one, not permissions you apply for.",
      TEEN_NOTICE_AUTHORITY_SENTENCE +
        " When you ask to download the record or to close the account, we email you a fresh, single-use verification link for that one action, good for a few minutes; the action begins when you use it. Nothing about this step asks for ID or documents — we never ask for those, at any step, for any age.",
      "The export the verification releases is the account's data set and its learning record: attempts, the progress record, and this notification record. It does not contain tutor conversations — none are kept to export, as the section above states.",
      `Closing runs in two steps. The account suspends at once — a signed-in session ends where it stands — and the account and its learning record are then deleted ${TEEN_CLOSING_RECOVERY_DAYS} days later, with anything granted to it deleted with it. Inside those ${TEEN_CLOSING_RECOVERY_DAYS} days the closing can be cancelled from the same manage page, and the account returns exactly as it was. We tell the teenager when the record is exported and when a closing begins, as we tell you here. This notification record itself is the one thing kept afterward, as proof you were told; see the retention section below.`,
      "The teenager holds rights in this account too — it is their account, opened in their name: from their own account they can view their record, export it, correct their display name, and request deletion — and your rights here run alongside theirs until the account becomes a standard account at 18.",
    ],
  },
  {
    id: "turning-18",
    heading: "When they turn 18",
    paragraphs: [
      "On the first day of the month after the month they turn 18, the account becomes a standard account on its own — no form, no approval, nothing for anyone to do. Their learning record and anything attached to the account carry over, purchases open to them from that day, and your rights under this notification end. We email you both about a month ahead, and again on the day. Because the account holds their birth month and year but never a day, that date is set conservatively; if they have already turned 18, they can confirm it themselves from their own account — a short verification to their own email, and their statement that they are 18 or older — and the account converts at that moment instead. You are told when it converts, on either path.",
    ],
  },
  {
    id: "retention",
    heading: "How long we keep records",
    paragraphs: [
      "This notification record — your email address as given at signup, the fact this notification was sent, its time, and the version of this notice it carried — is kept as our proof that the parent named at signup was told when the account opened. If our notification email cannot be delivered, the record says so: a failed delivery is recorded, never silently lost.",
      `When a notification record closes — you close the account, or the account becomes a standard account at 18 — we keep the closed record for ${TEEN_CLOSED_RETENTION_YEARS} years from the later of its closure or the account's conversion, and then we delete it. The record is kept for a stated reason: it is our proof that the parent named at signup was told when the account opened, under this version of the notice, with the standing rights above from day one — the proof we would show a regulator or use in a dispute, and the proof behind any action a parent took on the account. It holds only what that proof needs — the parent's email, the time, the notice version, and the account's id — and it is used only for that proof: never for marketing, never for analytics. Teen accounts are never marketing contacts: the account is not added to the Desk's mailing list, and its activity is counted only in totals, never as a named record.`,
    ],
  },
  {
    id: "age-declared",
    heading: "Age is declared, and what that means",
    paragraphs: [
      "Age is declared at signup, and accounts are issued on that declaration. Misrepresenting age to defeat this model's safeguards — a parent's notification, the teen account's limits, the under-13 line — is misuse of the account, and an account obtained or held by that misuse may be revoked on discovery, with any content and progress in it removed. Revocation answers the deception, never a paperwork defect: no account is revoked for an incomplete form or a missing step.",
      "We do not ask for ID or documents at any step, for any age. What protects this model is the declaration, this notification to you, your standing rights above, and revocation if a declaration proves false in the way just described — stated here so the arrangement is plain.",
    ],
  },
  {
    id: "changes",
    heading: "If this notice changes",
    paragraphs: [
      "If we ever change what a teen account holds, where it lives, or your rights, that is a new version of this notice, and material changes are re-noticed to your email of record. Being told about a teen account is not agreement to anything else.",
    ],
  },
];

/**
 * The canonical text the notification-record hash is computed
 * over: version + scope + every section, in order. If the words
 * move, the hash moves, and old records keep proving the old
 * words.
 */
export function teenNoticeCanonicalText(): string {
  const parts: string[] = [
    TEEN_NOTICE_VERSION,
    TEEN_NOTIFICATION_SCOPE,
    TEEN_NOTIFICATION_SCOPE_PLAIN,
  ];
  for (const s of TEEN_NOTICE_SECTIONS) {
    parts.push(`## ${s.heading}`);
    for (const p of s.paragraphs) parts.push(p);
  }
  return parts.join("\n");
}

/* ── The flow's other words ────────────────────────────────────── */

/** Mail subjects (the mail seam fills the bodies from these +
 *  the notice's plain statements). */
export const TEEN_MAIL_SUBJECTS = {
  parentNotification: "A teen account at The Prevention Desk is open — your link to its record",
  teenOpen: "Your Prevention Desk account is open",
  conversionAheadParent:
    "A teen account you were told about becomes a standard account soon",
  conversionAheadTeen: "Your account becomes a standard account soon",
  conversionDayParent: "The teen account you were told about is now a standard account",
  conversionDayTeen: "Your account is now a standard account",
  revokedParent: "The teen account is closed",
  revokedTeen: "Your Prevention Desk account is closed",
  orderBlockedParent: "A Prevention Desk order under your teen's account email was held",
  actionTokenParent: "Your one-time verification link — The Prevention Desk",
  closeScheduledParent: "The teen account is closing — deletion is scheduled",
  closeScheduledTeen: "Your account is closing — deletion is scheduled",
  closeCancelledParent: "The teen account's closing was cancelled",
  closeCancelledTeen: "Your account's closing was cancelled",
  exportNoticeTeen: "Your account's record was exported",
  incidentOpenParent: "A review is open on the teen account — The Prevention Desk",
  incidentClosedParent: "The teen account review is complete — the account is closed",
  incidentClosedTeen: "Your Prevention Desk account is closed",
  deletionRequestedParent: "Your teen asked us to delete their account",
  selfConfirmTeen: "Confirm you are 18 or older — The Prevention Desk",
} as const;

/** The manage page's standing statements (spec §4, as amended by
 *  ANNEX #12: the page states the separation on its face, the
 *  export/close acts run through the verification step, and the
 *  closing splits). */
export const MANAGE_HEADING = "Manage this teen account";
export const MANAGE_AUTHORITY_NOTE = TEEN_NOTICE_AUTHORITY_SENTENCE;
export const MANAGE_EXPORT_LABEL = "Download the account's record";
export const MANAGE_EXPORT_VERIFY_LABEL = "Email me a verification link to download it";
export const MANAGE_REVOKE_LABEL = "Close the account";
export const MANAGE_REVOKE_VERIFY_LABEL = "Email me a verification link to close it";
export const MANAGE_REVOKE_CONFIRM =
  `This suspends the account now — sign-ins stop at once — and schedules its deletion ${TEEN_CLOSING_RECOVERY_DAYS} days from now: the learning record and anything granted to the account are deleted then. You can cancel the closing from this page at any time before that day, and the account returns exactly as it was.`;
export const MANAGE_CANCEL_CLOSE_LABEL = "Cancel the closing — keep the account";
