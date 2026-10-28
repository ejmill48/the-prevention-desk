import {
  FILM,
  FILM_MUSIC_CREDIT_TEXT,
  FILM_MUSIC_CREDIT_URL,
  SOCIAL_CUTS,
  GATE_BRAND,
} from "@/lib/film";
import { SOCIAL_LINKS, SOCIAL_BLOCK } from "@/lib/socials";

/**
 * THE GATE FACE — the standby page as the hype front door.
 *
 * History: the original holding page (Oct 19, 2026) was a password
 * card and nothing else. ORDER 4 (Oct 21, 2026) put the front-page
 * film on it. Eric's order of Oct 22, 2026 (business chat, with a
 * photo of the live gate on his phone) rebuilds it as the public
 * hype front door: "stack this page with strategically placed
 * marketing, design the page with our best logos. Highlight
 * information and what's going to be here… get people interested
 * and checking back… waiting for that 'we are live' email."
 *
 * What the page is, top to bottom: the coin pair (THE mark, display
 * size — Mark Law Reconciliation, Oct 20, 2026) + the front-door
 * tagline of record → the launch-list capture → the film, high →
 * the check-back strip → what's coming (ruled facts only; the two
 * narrated cuts placed beside the blocks they show) → the silent
 * loop band → the capture repeated → the Mental Health Briefing
 * resources (carried verbatim — F-6: a locked-out visitor in crisis
 * must land on help WITHOUT passing the gate) → the password door,
 * demoted to a discreet section at the bottom.
 *
 * ERIC'S GATE RULINGS (Oct 22, 2026, 09:36–09:37 PDT) folded into
 * this build before its checker pass: (1) posture unchanged — the
 * site stays NOT live; this face is a signup/hype gate only and the
 * password door stays, discreet, for his testers. (2) The headline
 * of record leads: "The Prevention Desk has been dispatched — sign
 * up to get notified when we are 'on-scene.'" (his words); the
 * locked front-door tagline keeps its ruled place — beneath the
 * hero picture, exactly where the front page of record puts it.
 * (3) The hero picture is the master emblem ("the best logo… the
 * picture on our front page" — the home page's first visual in both
 * front pages of record); candidate analysis in the build record
 * §6A. (4) The videos stay prominent and click-to-play. (5) His
 * riff "GO TRAIN." signs off above the bottom signup; it displaces
 * neither the locked tagline nor the coin ring's TRAINING NEVER
 * STOPS.
 *
 * AMENDMENT 6 WAVE ADDENDUM (Oct 22, 2026): the two Oct 22 states
 * above are superseded in the render — the coin pair no longer tops
 * this page (E-1: coins retired from display duty; the lockup is
 * the typeset wordmark alone) and the hero picture is the L6 badge
 * in Eric's upload form (Q2), not the master emblem. The film copy
 * lower on the page that names "the coin strikes" describes the
 * film's own content and is untouched.
 *
 * The invariants do not move: this string is ALL a signed-out
 * visitor ever receives (401, no-store, noindex); it carries no
 * protected content and no link INTO the site past the gate except
 * /api/gate and /api/launch-list; its media resolves only through
 * the exact-name exemptions in GATE_PUBLIC_PATHS (lib/film.ts).
 *
 * SOCIAL BLOCK (Eric's direct ruling, Oct 23, 2026, via the social
 * home): the follow block below the second capture SUPERSEDES the
 * gate face's former no-socials posture (Needs Register N-07's
 * social half + Persona Round 4 F-3) — the Desk's five social
 * links are the one sanctioned set of OUTBOUND links on this face.
 * The ruling's email half was ruled YES the same day (Eric via the
 * seat, Oct 23, 2026, 15:40 PDT; micro-deploy #5): the Desk's email,
 * HereToHelp@thepreventiondesk.com, prints in the block below as
 * one mailto-linked line — email only, no postal address anywhere
 * on this face. Facebook is excluded until its Page exists. The
 * TikTok href is the interim auto-handle — the swap obligation is
 * recorded at the link's data of record (lib/socials.ts). Claims discipline:
 * ruled facts only, citations in the qualified form wherever a code
 * section governs, no prices, no date, no countdown, no scarcity.
 * Copy beyond the tagline of record and the §1-approved capture
 * lines is DRAFT pending Eric's pass — see the build record
 * (files/Gate Hype Page - Build Record - 2026-10-22.md §7).
 *
 * §2 GATE-FACE BUNDLE (Eric, Oct 23, 2026, 20:09 PDT — "Yes to all
 * six," Needs Register rulings): five additions ride this file.
 * Ballot 11 (Oct 25, 2026): the crew door READS "DEPARTMENTS" —
 * identical to the K-2 nav door; the N-02 crew line ("Buying for a crew?")
 * rides as the door's subline opener, never a second name. (N-02: one crew line + a path to
 * /departments — the face's one sanctioned INTERIOR link, ruled
 * alongside the social block's outbound set. N-06: edition years
 * print on the four track cards, from the interior grounding of
 * record (lib/certs.ts · lib/practicals-data.ts). N-08: a bounded
 * taste — five questions cut from the FIXED Fire Inspector II
 * sample pack (the first five pinned IDs in SAMPLE_PACK_IDS,
 * lib/questions.ts), identical for every visitor, answers opening
 * with their explanations and citations; if a bank edit ever moves
 * one of those five questions, re-cutting this block is part of
 * that edit (the pack pin's drift rule). N-10: the capture select
 * gains HazMat + a crew/department option. N-11: a tester jump link
 * at the top (the lane's chosen form — the door itself keeps its
 * ruled place at the bottom; the jump link opens it on arrival).
 */

/* ------------------------------------------------------------------ */
/* CHECK-BACK STRIP — the "what's happening now" slot.                */
/*                                                                    */
/* Static true-at-ship entries, one dated list, edited HERE only:     */
/* updating the strip = replacing these strings + a redeploy (the     */
/* gate face is a server-rendered string; there is no runtime feed    */
/* behind the gate, by design). Every entry must be a statement a     */
/* record on file supports on the day it is written — no forward      */
/* promises, no dates the Desk doesn't control.                       */
/* ------------------------------------------------------------------ */
const CHECK_BACK: readonly string[] = [
  "The full question banks — all 746 — passed their final verification this week.",
  "The front-page film is final. It&rsquo;s playing on this page.",
  "The welcome emails are written and live — the launch email goes to this list first, the day the Station opens.",
];

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export type GateListState = "ok" | "bad-email" | "error" | null;

/**
 * The launch-list capture (copy verbatim from files/Marketing
 * Strategy - Pre-Launch List and Launch - 2026-10-20.md §1, approved
 * by Eric verbatim; mechanics: app/api/launch-list — honeypot,
 * rate limit, production launch_list, source defaults to "gate").
 * Rendered twice (top + bottom); `suffix` keeps element ids unique.
 * On the success flag the form is replaced by the success line, in
 * both places.
 */
function captureBlock(
  suffix: string,
  next: string,
  listState: GateListState,
): string {
  if (listState === "ok") {
    return `<p class="ok" role="status">You&rsquo;re on the list. Watch your inbox on launch day. Check your Junk and Spam folders for your confirmation email, and mark The Prevention Desk as a safe sender.</p>`;
  }
  const listError =
    listState === "bad-email"
      ? `<p class="err" role="alert">That email didn&rsquo;t look right. Check it and try again.</p>`
      : listState === "error"
        ? `<p class="err" role="alert">That didn&rsquo;t go through. Please try again in a moment.</p>`
        : "";
  return `${listError}
    <form method="post" action="/api/launch-list">
      <input type="hidden" name="next" value="${next}">
      <label for="ll-email${suffix}">Email address</label>
      <input id="ll-email${suffix}" type="email" name="email" autocomplete="email" required>
      <label for="ll-cert${suffix}">I&rsquo;m studying for&hellip;</label>
      <select id="ll-cert${suffix}" name="cert_interest">
        <option value="">Choose one (optional)</option>
        <option>Fire Inspector II</option>
        <option>Fire Inspector I</option>
        <option>EMT</option>
        <option>Firefighter I/II</option>
        <option>NFPA CFI</option>
        <option>HazMat</option>
        <option>Crew / department</option>
        <option>Not sure yet</option>
      </select>
      <div class="hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
      <button type="submit">Email me when it&rsquo;s live</button>
      <p class="micro">One launch email. No spam, unsubscribe anytime.</p>
    </form>`;
}

/* ------------------------------------------------------------------ */
/* THE TASTE (Needs Register N-08, ruled Oct 23, 2026) — five        */
/* questions cut from the FIXED Fire Inspector II sample pack: the   */
/* first five pinned IDs of SAMPLE_PACK_IDS.fi2 (lib/questions.ts),  */
/* transcribed from data/questions/fi2.json, where each carries      */
/* reviewStatus "verified". Identical for every visitor, in pack     */
/* order — the taste honors the pack pin: no new questions, no        */
/* rotation, no per-visitor draw.                                    */
/* ------------------------------------------------------------------ */
const TASTE: readonly {
  stem: string;
  options: readonly string[];
  answer: number;
  why: string;
  cite: string;
}[] = [
  {
    stem: "Measured by an approved route around the exterior of the building, a fire apparatus access road must extend to within what distance of all portions of the facility and all portions of the exterior walls of the first story?",
    options: ["100 feet", "120 feet", "150 feet", "200 feet"],
    answer: 2,
    why: "The baseline rule is 150 feet. Candidates often miss that certain sprinklered buildings qualify for an approved increase — but 150 feet is the number the question is testing.",
    cite: "2021 IFC §503.1.1",
  },
  {
    stem: "Approved address numbers on a building must be plainly legible and visible from the street or road fronting the property. The minimum size is:",
    options: [
      "4 inches high with a 1/2-inch stroke width",
      "3 inches high with a 3/8-inch stroke width",
      "6 inches high with a 1/2-inch stroke width",
      "4 inches high with a 1/4-inch stroke width",
    ],
    answer: 0,
    why: "Four-inch numbers with a half-inch stroke are the minimum. Undersized or missing address numbers are one of the most common — and most easily corrected — deficiencies an inspector writes up.",
    cite: "2021 IFC §505.1",
  },
  {
    stem: "An automatic sprinkler system is required in a Group A-2 (restaurant/banquet) fire area when the fire area exceeds ______ square feet, or when the occupant load is ______ or more.",
    options: [
      "12,000 sq ft / 300 occupants",
      "5,000 sq ft / 300 occupants",
      "12,000 sq ft / 100 occupants",
      "5,000 sq ft / 100 occupants",
    ],
    answer: 3,
    why: "Group A-2 has the lowest sprinkler trigger of the assembly groups: 5,000 square feet or 100 occupants (a fire area located on a floor other than the level of exit discharge is a third trigger). The 12,000/300 pair belongs to Groups A-1, A-3, and A-4 — the classic mix-up.",
    cite: "2021 IFC §903.2.1.2",
  },
  {
    stem: "Class I standpipe systems are required in a building where the floor level of the highest story is more than ______ above, or the floor level of the lowest story is more than ______ below, the lowest level of fire department vehicle access.",
    options: ["30 feet / 30 feet", "25 feet / 25 feet", "40 feet / 40 feet", "50 feet / 50 feet"],
    answer: 0,
    why: "Thirty feet in either direction from fire department vehicle access is the standpipe trigger. The rule protects firefighters from having to hand-lay hose up multiple floors or down into deep basements.",
    cite: "2021 IFC §905.3.1",
  },
  {
    stem: "A manual fire alarm system is required in Group A occupancies where the occupant load of the assembly occupancy is:",
    options: ["300 or more", "50 or more", "100 or more", "500 or more"],
    answer: 0,
    why: "Three hundred occupants is the Group A manual fire alarm trigger. (Group A occupancies with occupant loads of 1,000 or more additionally trigger emergency voice/alarm communication requirements.)",
    cite: "2021 IFC §907.2.1",
  },
];

function escText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tasteBlock(): string {
  const cards = TASTE.map((q, qi) => {
    const opts = q.options
      .map(
        (o, oi) =>
          `          <button type="button" class="tq-opt" data-q="${qi}" data-right="${oi === q.answer ? "1" : "0"}">${escText(o)}</button>`,
      )
      .join("\n");
    return `        <div class="tq" data-tq="${qi}">
          <p class="tq-stem"><b>Question ${qi + 1} of 5.</b> ${escText(q.stem)}</p>
${opts}
          <div class="tq-key" role="status">
            <p><b>Answer: ${escText(q.options[q.answer])}.</b> ${escText(q.why)}</p>
            <p class="tq-cite">${escText(q.cite)}</p>
          </div>
        </div>`;
  }).join("\n");
  return `    <section class="taste" aria-label="A taste of the questions">
      <h2>Grade the keys yourself</h2>
      <p class="taste-sub">Five questions from the Fire Inspector II sample pack — the same fixed fifteen every member starts with. Pick an answer and the key opens: the explanation, and the code section behind it. No account, no email. This is the work, not a trailer.</p>
${cards}
      <p class="taste-score" role="status"></p>
      <p class="taste-close" hidden>That&rsquo;s the taste. The full 15-question sample — and the bank behind it — opens with the Station. Join the launch list and the sample pack is yours the day we open.</p>
    </section>`;
}

export function gatePage(
  nextPath: string,
  showError: boolean,
  listState: GateListState,
): string {
  const next = escapeAttr(nextPath);
  const error = showError
    ? `<p class="err" role="alert">That password didn&rsquo;t work. Check it and try again.</p>`
    : "";
  const stripItems = CHECK_BACK.map((line) => `      <li>${line}</li>`).join("\n");
  // The follow block's anchors, built from the list of record
  // (lib/socials.ts). The TikTok entry there carries the interim
  // auto-handle @user554243157962 and its swap obligation.
  const socialAnchors = SOCIAL_LINKS.map(
    (s) => `        <a class="social-chip" href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="The Prevention Desk on ${s.name}">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${s.iconPath}"/></svg>
          <span>${s.name}</span>
        </a>`,
  ).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>The Prevention Desk</title>
<style>
  :root { color-scheme: light; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Inter", Arial, sans-serif; background: #e8ecf0; color: #3e4854; line-height: 1.6; padding: 22px 12px 44px; }
  .sheet { background: #ffffff; border: 1px solid #c9d2db; border-top: 6px solid #b3271e; border-radius: 10px; max-width: 780px; margin: 0 auto; padding: 36px 30px 30px; box-shadow: 0 10px 34px rgba(16,19,22,.14); }
  @media (max-width: 560px) { .sheet { padding: 28px 18px 24px; } }
  .wordmark { font-family: "Archivo", Arial, sans-serif; font-weight: 800; letter-spacing: 3px; font-size: 1.02rem; color: #20262d; text-transform: uppercase; text-align: center; margin-top: 16px; }
  .lockup-rule { width: 56px; height: 4px; border-radius: 2px; background: #b3271e; margin: 12px auto 0; }
  .hero-art { background: #10151b; border-radius: 10px; margin-top: 26px; padding: 20px 14px; }
  .hero-art img { display: block; margin: 0 auto; width: min(560px, 100%); height: auto; }
  .tagline-strap { font-family: "Archivo", Arial, sans-serif; font-weight: 800; color: #20262d; font-size: 1.18rem; letter-spacing: .4px; text-align: center; margin-top: 20px; }
  h1.headline { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: 1.72rem; line-height: 1.28; text-align: center; margin: 14px auto 12px; max-width: 600px; }
  @media (max-width: 560px) { h1.headline { font-size: 1.42rem; } }
  .lede { font-size: 1.03rem; text-align: center; max-width: 560px; margin: 0 auto; }
  .gotrain { font-family: "Archivo", Arial, sans-serif; font-weight: 800; color: #b3271e; font-size: 1.55rem; letter-spacing: 3px; text-align: center; margin-top: 34px; }
  h2 { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: 1.3rem; line-height: 1.3; }
  .err { color: #8c1d15; font-weight: 600; font-size: .95rem; margin-bottom: 14px; }
  .ok { color: #205c33; font-weight: 600; margin-top: 12px; text-align: center; }
  .micro { font-size: .82rem; color: #3e4854; text-align: center; margin-top: 10px; } /* A11Y 2026-10-23: #68727e measured 4.452:1 on the #f7f4ee capture ground (< 4.5 AA for .82rem text); gate body grey #3e4854 = 8.4:1 there, 9.4:1 on the white sheet. */
  .hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
  form { text-align: left; }
  label { display: block; font-weight: 600; color: #20262d; font-size: .95rem; margin-bottom: 6px; }
  input[type="password"], input[type="email"], select { width: 100%; min-height: 48px; border: 1.5px solid #c9d2db; border-radius: 6px; padding: 10px 12px; font-size: 1rem; color: #20262d; background: #ffffff; }
  input[type="password"]:focus, input[type="email"]:focus, select:focus { outline: 3px solid #b3271e; outline-offset: 1px; border-color: #b3271e; }
  button { width: 100%; min-height: 48px; margin-top: 14px; border: 0; border-radius: 6px; background: #8c1d15; color: #ffffff; font-family: "Archivo", Arial, sans-serif; font-weight: 700; font-size: 1rem; letter-spacing: .4px; cursor: pointer; }
  button:hover { background: #b3271e; }
  .capture { background: #f7f4ee; border: 1px solid #e3e8ee; border-radius: 10px; padding: 22px 20px; margin-top: 26px; }
  .capture h2 { margin-bottom: 8px; }
  .capture-line { font-size: .97rem; margin-bottom: 4px; }
  .capture label { margin-top: 12px; }
  .capture-plain { background: none; border: none; border-top: 1px solid #e3e8ee; border-radius: 0; padding: 24px 0 0; }
  .film { margin-top: 30px; }
  .film-h { font-size: 1rem; margin-bottom: 12px; }
  .film video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #10151b; border-radius: 8px; }
  .film-credit { text-align: center; }
  .film-credit a { color: #68727e; }
  .strip { background: #20262d; border-radius: 10px; padding: 22px 22px 16px; margin-top: 30px; }
  .strip h2 { color: #f7f4ee; font-size: 1.12rem; margin-bottom: 10px; }
  .strip ul { list-style: none; }
  .strip li { color: #e8ecf0; font-size: .97rem; padding: 8px 0 8px 20px; position: relative; border-top: 1px solid #3e4854; }
  .strip li:first-child { border-top: none; }
  .strip li::before { content: ""; position: absolute; left: 0; top: 17px; width: 9px; height: 9px; border-radius: 2px; background: #b3271e; transform: rotate(45deg); }
  .coming { margin-top: 32px; }
  .coming > h2 { margin-bottom: 6px; }
  .coming .sub { font-size: .98rem; margin-bottom: 6px; }
  .block { border-top: 1px solid #e3e8ee; padding: 20px 0 4px; margin-top: 18px; }
  .block h3 { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: 1.1rem; margin-bottom: 6px; }
  .block p { font-size: .98rem; }
  .tracks { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
  @media (max-width: 560px) { .tracks { grid-template-columns: 1fr; } }
  .track { background: #f7f4ee; border: 1px solid #e3e8ee; border-radius: 8px; padding: 14px 16px; }
  .track h3 { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: .98rem; margin-bottom: 4px; }
  .track p { font-size: .9rem; }
  .track .track-ed { font-size: .8rem; font-weight: 600; color: #3e4854; margin-top: 6px; }
  .crew-door a { color: #8c1d15; font-weight: 600; }
  .tester-jump { text-align: center; font-size: .95rem; margin-top: 14px; }
  .tester-jump a { color: #8c1d15; font-weight: 600; }
  .taste { margin-top: 32px; }
  .taste > h2 { margin-bottom: 6px; }
  .taste-sub { font-size: .98rem; }
  .tq { border: 1px solid #e3e8ee; border-radius: 10px; padding: 18px; margin-top: 14px; background: #f7f4ee; }
  .tq-stem { font-size: .98rem; margin-bottom: 12px; }
  .tq-opt { display: block; width: 100%; text-align: left; margin-top: 8px; min-height: 48px; padding: 10px 14px; border: 1.5px solid #c9d2db; border-radius: 6px; background: #ffffff; color: #20262d; font-family: inherit; font-weight: 400; font-size: .97rem; letter-spacing: 0; cursor: pointer; }
  .tq-opt:hover { border-color: #8c1d15; background: #ffffff; }
  .tq-opt:disabled { cursor: default; opacity: 1; }
  .tq-opt.right { border-color: #205c33; background: #e9f4ec; font-weight: 600; }
  .tq-opt.wrong { border-color: #8c1d15; background: #fbeae8; font-weight: 600; }
  .tq-key { display: none; margin-top: 14px; border-top: 1px solid #e3e8ee; padding-top: 12px; font-size: .95rem; }
  .tq-key.open { display: block; }
  .tq-cite { font-weight: 700; color: #20262d; margin-top: 6px; }
  .taste-score { font-weight: 700; color: #20262d; margin-top: 16px; }
  .taste-close { font-size: .97rem; margin-top: 8px; }
  .cut { margin-top: 18px; }
  .cut h3 { font-family: "Archivo", Arial, sans-serif; color: #20262d; font-size: 1.05rem; margin-bottom: 6px; }
  .cut p { font-size: .97rem; margin-bottom: 12px; }
  .cut video { display: block; margin: 0 auto; background: #10151b; border-radius: 8px; }
  .cut-vertical video { width: min(300px, 82vw); aspect-ratio: 9 / 16; }
  .cut-square video { width: min(440px, 100%); aspect-ratio: 1 / 1; }
  .loopband { margin-top: 30px; border-top: 1px solid #e3e8ee; padding-top: 22px; }
  .loopband video { display: block; margin: 0 auto; width: min(440px, 100%); aspect-ratio: 1 / 1; background: #10151b; border-radius: 8px; }
  .gate-social { background: #20262d; border-radius: 10px; padding: 24px 22px 20px; margin-top: 30px; text-align: center; }
  .gate-social h2 { color: #f7f4ee; font-size: 1.3rem; margin-bottom: 8px; }
  .gate-social .social-body { color: #e8ecf0; font-size: .98rem; max-width: 560px; margin: 0 auto; }
  .gate-social .social-click { color: #f7f4ee; font-weight: 600; margin-top: 14px; }
  .social-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 14px; }
  .social-chip { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 10px 16px; border: 1px solid #3e4854; border-radius: 999px; background: rgba(255,255,255,.04); color: #f7f4ee; text-decoration: none; font-weight: 600; font-size: .95rem; }
  .social-chip svg { width: 20px; height: 20px; fill: #f7f4ee; display: block; flex: none; }
  .social-chip:hover { border-color: #b3271e; background: rgba(179,39,30,.22); }
  .social-chip:focus-visible { outline: 3px solid #b3271e; outline-offset: 2px; }
  .gate-social .social-mail { margin-top: 14px; font-size: .98rem; }
  .gate-social .social-mail a { color: #f7f4ee; font-weight: 600; }
  .gate-social .social-thanks { font-family: "Archivo", Arial, sans-serif; font-weight: 700; color: #f7f4ee; margin-top: 16px; }
  .gate-foot { margin-top: 28px; border-top: 1px solid #e3e8ee; padding-top: 18px; font-size: .92rem; text-align: center; }
  .gate-foot a { color: #8c1d15; font-weight: 600; }
  .gate-foot .crisis { margin-top: 8px; color: #3e4854; }
  /* Mental Health Briefing panel (Eric, Oct 22, 2026: "Make this look
     better. Better design. Change the background. Put color into it and
     call it Mental Health Briefing."). Deep-teal quiet-room panel; the
     resources ride as cards with calm accent bars; 988 gets hero weight.
     Content, numbers, and links are unchanged — presentation only.
     Oct 22, 2026 (evening wave): ADDITIONS ONLY — an explicit 911 line
     ahead of the 988 hero (immediate danger outranks it; wording modeled
     on the interior Help Now line) and a National Domestic Violence
     Hotline card (verified interior figures). Every pre-existing
     resource, number, href, and the disclaimer are byte-verbatim. */
  .gate-resources {
    margin-top: 30px; text-align: left; font-size: .95rem; color: #eef4f1;
    background: linear-gradient(155deg, #0b272e 0%, #0f3a3d 52%, #14524a 100%);
    border: 1px solid rgba(159, 216, 207, .25); border-radius: 16px;
    padding: 26px 24px 22px; box-shadow: 0 12px 32px rgba(6, 24, 28, .35);
  }
  .gate-resources .mh-kicker { font-size: .72rem; font-weight: 700; letter-spacing: 2.2px; color: #9fd8cf; text-transform: uppercase; margin: 0; }
  .gate-resources h2 { font-size: 1.55rem; line-height: 1.2; margin: 6px 0 2px; color: #ffffff; }
  .gate-resources .mh-sub { color: #ffd9a0; font-weight: 600; margin: 0 0 12px; }
  .gate-resources p { margin-top: 8px; line-height: 1.55; }
  .gate-resources .mh-note { color: #c8d8d2; font-size: .9rem; }
  .gate-resources .mh-hero {
    margin-top: 16px; background: rgba(255, 255, 255, .07);
    border: 1px solid rgba(255, 217, 160, .35); border-left: 5px solid #ffd9a0;
    border-radius: 12px; padding: 16px 18px;
  }
  .gate-resources .mh-hero .mh-big { font-size: 1.12rem; margin: 0; }
  .gate-resources .mh-hero a.mh-988 {
    display: inline-block; background: #ffd9a0; color: #14342c; font-weight: 800;
    font-size: 1.3rem; line-height: 1; padding: 9px 18px; border-radius: 999px;
    text-decoration: none; vertical-align: middle; margin: 0 2px;
  }
  .gate-resources .mh-hero .mh-detail { color: #c8d8d2; font-size: .9rem; margin-top: 8px; }
  .gate-resources .mh-911 {
    margin-top: 16px; background: rgba(179, 39, 30, .22);
    border: 1px solid rgba(255, 138, 117, .45); border-left: 5px solid #ff8a75;
    border-radius: 12px; padding: 14px 18px; font-size: 1.05rem; font-weight: 600; color: #ffffff;
  }
  .gate-resources .mh-911 a.mh-911-num {
    display: inline-block; background: #ff8a75; color: #3d0f0a; font-weight: 800;
    font-size: 1.2rem; line-height: 1; padding: 8px 16px; border-radius: 999px;
    text-decoration: none; vertical-align: middle; margin: 0 2px;
  }
  .gate-resources .mh-grid { display: grid; gap: 10px; margin-top: 12px; }
  @media (min-width: 640px) { .gate-resources .mh-grid { grid-template-columns: 1fr 1fr; } }
  .gate-resources .mh-card {
    background: rgba(255, 255, 255, .05); border: 1px solid rgba(255, 255, 255, .1);
    border-left: 5px solid #9fd8cf; border-radius: 12px; padding: 13px 15px;
  }
  .gate-resources .mh-card.c-text { border-left-color: #a8c6fa; }
  .gate-resources .mh-card.c-vet { border-left-color: #f2b8a0; }
  .gate-resources .mh-card.c-safe { border-left-color: #bfe3a8; }
  .gate-resources .mh-card.c-sam { border-left-color: #e7c6f2; }
  .gate-resources .mh-card.c-dv { border-left-color: #f0a6c0; }
  @media (min-width: 640px) { .gate-resources .mh-card.c-dv { grid-column: 1 / -1; } }
  .gate-resources .mh-card h3 { font-size: .98rem; margin: 0 0 3px; color: #ffffff; }
  .gate-resources .mh-card p { margin: 0; color: #c8d8d2; font-size: .88rem; }
  .gate-resources .mh-card a { color: #ffd9a0; font-weight: 700; text-decoration: underline; }
  .gate-resources .mh-card.c-text a { color: #a8c6fa; }
  .gate-resources .mh-card.c-vet a { color: #f2b8a0; }
  .gate-resources .mh-card.c-safe a { color: #bfe3a8; }
  .gate-resources .mh-card.c-sam a { color: #e7c6f2; }
  .gate-resources .mh-card.c-dv a { color: #f0a6c0; }
  .gate-resources .mh-close { color: #c8d8d2; font-size: .9rem; margin-top: 16px; }
  .door { margin-top: 26px; border-top: 1px solid #e3e8ee; padding-top: 8px; }
  .door summary { font-family: "Archivo", Arial, sans-serif; font-weight: 700; color: #8c1d15; cursor: pointer; min-height: 48px; display: flex; align-items: center; font-size: .98rem; }
  .door .plain { font-size: .96rem; margin: 4px 0 14px; }
</style>
</head>
<body>
  <main class="sheet">
    <div class="lockup">
      <p class="wordmark">The Prevention Desk</p>
      <div class="lockup-rule" aria-hidden="true"></div>
    </div>
    <div class="hero-art">
      <img src="${GATE_BRAND.heroEmblem}" alt="The Prevention Desk logo — the GO TRAIN mountain badge: Mount Rainier and evergreens over a crossed axe and halligan, GO and TRAIN at the waist, The Culture Behind the Code — People, Places, Protection" width="1024" height="1024">
    </div>
    <p class="tagline-strap">Find it fast. Know why. Walk in ready.</p>
    <h1 class="headline">The Prevention Desk has been dispatched &mdash; sign up to get notified when we are &ldquo;on-scene.&rdquo;</h1>
    <p class="lede">Exam prep for firefighter, EMT, and fire inspector candidates — built by professionals, backed by the code, and built around one idea: nobody trains alone.</p>
    <p class="lede" style="font-size:.92rem;margin-top:10px">Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements. Inspector prep is keyed to ICC &amp; NFPA.</p>
    <p class="tester-jump">Invited to test the site? <a href="#tester-door" id="tester-jump-link">Enter with your password &darr;</a></p>
    <section class="capture" aria-label="Get the launch email">
      <h2>Get the launch email.</h2>
      <p class="capture-line">The Prevention Desk opens soon &mdash; exam prep for firefighter, EMT, and fire inspector candidates, built by professionals and backed by the code. Join the launch list and you&rsquo;ll get the free 15-question sample pack the day we open, at founding prices.</p>
      ${captureBlock("", next, listState)}
    </section>
    <section class="film" aria-label="The Prevention Desk — the film">
      <p class="film-h">Start with the film — The Prevention Desk in 84 seconds: a timed Timed Run at real test pace, a missed question walked back to the code, and the hallway of doors Career Passport walks with you. Sound on tap; captions on.</p>
      <video controls preload="none" poster="${FILM.poster}" aria-label="The Prevention Desk — front page film">
        <source src="${FILM.film1080}" type="video/mp4" media="(min-width: 721px)">
        <source src="${FILM.film720}" type="video/mp4">
        <track kind="captions" label="English" srclang="en" src="${FILM.captions}" default>
      </video>
      <p class="micro film-credit">${FILM_MUSIC_CREDIT_TEXT} &mdash; <a href="${FILM_MUSIC_CREDIT_URL}">CC BY 4.0</a></p>
    </section>
    <section class="strip" aria-label="At the Desk right now">
      <h2>At the Desk right now</h2>
      <ul>
${stripItems}
      </ul>
    </section>
${tasteBlock()}
    <section class="coming" aria-label="What is coming">
      <h2>What&rsquo;s inside when the Station opens</h2>
      <p class="sub">Four tracks, one Desk — every tool below is built and in final checks.</p>
      <div class="tracks">
        <div class="track">
          <h3>FIRE CADET</h3>
          <p>Firefighter I &amp; II — you train as a Cadet here until the day you&rsquo;re certified.</p>
          <p class="track-ed">Built on NFPA 1010 (2024) — Washington certifies to NFPA 1001 (2019).</p>
        </div>
        <div class="track">
          <h3>Fire Inspector</h3>
          <p>NFPA CFI first, then ICC Fire Inspector I and II — the code is the curriculum.</p>
          <p class="track-ed">ICC on the 2021 IFC / IBC · NFPA CFI on NFPA 1030 (2024), NFPA 1 (2024), NFPA 101 (2024).</p>
        </div>
        <div class="track">
          <h3>EMT STUDENT</h3>
          <p>NREMT EMT — patient care, drilled like you&rsquo;ll run it.</p>
          <p class="track-ed">NREMT cognitive exam — computer-adaptive, 70&ndash;120 items.</p>
        </div>
        <div class="track">
          <h3>HazMat</h3>
          <p>Awareness and Operations — recognize it, size it up, stay alive.</p>
          <p class="track-ed">Built on NFPA 470 (2022) and the DOT ERG.</p>
        </div>
      </div>
      <div class="block crew-door">
        <h3>DEPARTMENTS</h3>
        <p>Buying for a crew? Crew packs, seat math, and the department one-pager — built for training officers buying for more than one seat. Bureau Plan $119 per seat per year · Class Pass $29 per head (minimum 10). <b>First-Due Pricing</b><br>Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs. A founder is a customer whose first completed purchase lands in the founding window. The window opens at launch and closes at the earlier of 30 calendar days after launch or the 150th completed order in the window. Founder status is permanent once earned. <a href="/departments">Departments &rarr;</a></p>
      </div>
      <div class="block">
        <h3>746 original questions, written from the source</h3>
        <p>644 questions across the study banks, plus a 102-question timed Fire Inspector II set. Every one written for the Desk from the texts the exams are built on — IFSTA and NFPA 1010 for firefighters, the ICC codes for inspectors, NFPA standards for the CFI, AAOS for EMTs, NFPA 470 and the DOT ERG for HazMat. Wherever a code section governs an answer, the citation rides with it, so you learn the why — not just the letter.</p>
      </div>
      <div class="block">
        <h3>Talk to Dispatch — the tutor that walks you to the why</h3>
        <p>Miss a question and Talk to Dispatch walks you back to the reasoning and the source — then rebuilds that weakness into drills, flashcards, and fresh questions until your read moves. Ask it like you&rsquo;d ask the officer across the table.</p>
      </div>
      <div class="block">
        <h3>Timed Runs and a readiness read that tells you plainly</h3>
        <p>Sims that run at real test pace, scores broken out by domain, and a Tool Roll read that tells you exactly where you stand — what&rsquo;s solid, what&rsquo;s thin, and what to drill next.</p>
      </div>
      <div class="cut cut-vertical">
        <h3>Fifteen seconds in the Exam Room</h3>
        <p>The gauges, the domain scores, the readiness read — the Exam Room sequence from the film, cut for your phone.</p>
        <video controls preload="none" poster="${SOCIAL_CUTS.examPoster}" aria-label="Exam Sequence — the Exam Room in fifteen seconds">
          <source src="${SOCIAL_CUTS.examSequence}" type="video/mp4">
        </video>
      </div>
      <div class="block">
        <h3>Flashcards, a question of the day, and games that drill the job</h3>
        <p>Flashcards close the gaps between study sessions. A new Daily Size-Up lands every day. And the Training Lab&rsquo;s games drill the job — two fire-code crosswords and a daily word search wait inside for PLUS members.</p>
      </div>
      <div class="block">
        <h3>Get Hired — Career Passport walks the hallway with you</h3>
        <p>Between ready and hired stands a hallway of doors: application, written, physical, background, oral board, offer. Career Passport walks every one with you — a resume builder, application support, and a Cadet stage built for each door, so passing the exam is the start of the plan, not the end of it.</p>
      </div>
      <div class="cut cut-square">
        <h3>Thirty seconds: from a missed question to a career plan</h3>
        <p>The tutor rebuilds the miss, the Tool Roll gives the read, the coin strikes — and the doors open. The Tutor-to-Passport cut from the film.</p>
        <video controls preload="none" poster="${SOCIAL_CUTS.tutorPoster}" aria-label="Tutor to Passport — thirty seconds from a missed question to Career Passport">
          <source src="${SOCIAL_CUTS.tutorPassport}" type="video/mp4">
        </video>
      </div>
      <div class="block">
        <h3>Jump Bags — one desk, deep</h3>
        <p>For the cert you&rsquo;re chasing: the Study Guide and Exam System, plus the concierge layer — the exact-edition book list with purchase links, a tab-and-find plan that turns those books into exam tools, the step-by-step scheduling walkthrough, and an exam-day checklist. Everything for test day, in one kit.</p>
      </div>
    </section>
    <section class="loopband" aria-label="Inside the tutor">
      <video autoplay muted loop playsinline preload="metadata" poster="${SOCIAL_CUTS.loopPoster}" aria-label="Inside Talk to Dispatch: a missed question card on the tutor&rsquo;s desk, domain bars rising — a silent six-second loop">
        <source src="${SOCIAL_CUTS.tutorLoop}" type="video/mp4">
      </video>
      <p class="micro">Inside the tutor&rsquo;s desk: a missed question becomes a card, a drill, a plan. (Silent — it&rsquo;s a loop.)</p>
    </section>
    <p class="gotrain" aria-hidden="true">GO TRAIN.</p>
    <section class="capture capture-plain" aria-label="Get the launch email">
      <h2>Get the launch email.</h2>
      <p class="capture-line">The Prevention Desk opens soon &mdash; exam prep for firefighter, EMT, and fire inspector candidates, built by professionals and backed by the code. Join the launch list and you&rsquo;ll get the free 15-question sample pack the day we open, at founding prices.</p>
      ${captureBlock("-2", next, listState)}
    </section>
    <section class="gate-social" aria-label="Follow The Prevention Desk on social media">
      <h2>${SOCIAL_BLOCK.headline}</h2>
      <p class="social-body">${SOCIAL_BLOCK.body}</p>
      <p class="social-click">${SOCIAL_BLOCK.clickLine}</p>
      <div class="social-row">
${socialAnchors}
      </div>
      <p class="social-mail"><a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a></p>
      <p class="social-thanks">${SOCIAL_BLOCK.signOff}</p>
    </section>
    <footer class="gate-foot">
      <p><a href="#mental-health-resources">First responder mental health resources — Mental Health Briefing →</a></p>
      <p class="crisis">In crisis, call or text <a href="tel:988"><b>988</b></a> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7.</p>
    </footer>
    <section class="gate-resources" id="mental-health-resources" aria-label="Mental Health Briefing — crisis and first-responder resources">
      <p class="mh-kicker">For first responders &amp; the people who love them</p>
      <h2>Mental Health Briefing</h2>
      <p class="mh-sub">Help right now.</p>
      <p class="mh-note">This briefing is support and resources, gathered for first responders and the people who love them. It isn&rsquo;t therapy, diagnosis, or medical advice, and it doesn&rsquo;t replace any of them.</p>
      <p class="mh-911">If someone is in immediate danger, call <a class="mh-911-num" href="tel:911">911</a> first.</p>
      <div class="mh-hero">
        <p class="mh-big">In crisis, call or text <a class="mh-988" href="tel:988">988</a></p>
        <p class="mh-detail">Suicide &amp; Crisis Lifeline, US — free, confidential, 24/7. Chat: <b>988lifeline.org</b></p>
      </div>
      <div class="mh-grid">
        <div class="mh-card c-text">
          <h3>Crisis Text Line</h3>
          <p>Text <a href="sms:741741"><b>HOME to 741741</b></a> — free, confidential, 24/7.</p>
        </div>
        <div class="mh-card c-vet">
          <h3>Veterans Crisis Line</h3>
          <p>Dial <a href="tel:988"><b>988</b></a> then press 1 · text <a href="sms:838255"><b>838255</b></a></p>
        </div>
        <div class="mh-card c-safe">
          <h3>Safe Call Now</h3>
          <p><a href="tel:+12064593020"><b>(206) 459-3020</b></a> — confidential, 24/7/365, staffed by current and former first responders.</p>
        </div>
        <div class="mh-card c-sam">
          <h3>SAMHSA National Helpline</h3>
          <p><a href="tel:+18006624357"><b>1-800-662-HELP (4357)</b></a> — free, confidential, 24/7 treatment referrals, English and Spanish.</p>
        </div>
        <div class="mh-card c-dv">
          <h3>National Domestic Violence Hotline</h3>
          <p>Call <a href="tel:+18007997233"><b>1-800-799-SAFE (7233)</b></a> · text <a href="sms:88788"><b>START to 88788</b></a> · Chat: <b>thehotline.org</b></p>
        </div>
      </div>
      <p class="mh-close">The full Mental Health Briefing — peer support, EAP, and the resource directory — opens with the site at launch.</p>
    </section>
    <section class="door" id="tester-door" aria-label="Invited testers">
      <details${showError ? " open" : ""}>
        <summary>Invited to test the site? Enter with your password →</summary>
        <p class="plain">If you were invited to test the site, enter the password you were given.</p>
        ${error}
        <form method="post" action="/api/gate">
          <input type="hidden" name="next" value="${next}">
          <label for="gate-password">Password</label>
          <input id="gate-password" type="password" name="password" autocomplete="current-password" required>
          <button type="submit">Enter</button>
        </form>
      </details>
    </section>
  </main>
  <script>
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var loopVideo = document.querySelector(".loopband video");
      if (loopVideo) { loopVideo.removeAttribute("autoplay"); loopVideo.pause(); loopVideo.setAttribute("controls", ""); }
    }
    var testerJump = document.getElementById("tester-jump-link");
    if (testerJump) {
      testerJump.addEventListener("click", function () {
        var doorDetails = document.querySelector("#tester-door details");
        if (doorDetails) { doorDetails.open = true; }
      });
    }
    (function () {
      var answered = 0, correct = 0, total = 5;
      var score = document.querySelector(".taste-score");
      var close = document.querySelector(".taste-close");
      document.querySelectorAll(".tq-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = btn.closest(".tq");
          if (!card || card.dataset.done) { return; }
          card.dataset.done = "1";
          var right = btn.getAttribute("data-right") === "1";
          card.querySelectorAll(".tq-opt").forEach(function (b) {
            b.disabled = true;
            if (b.getAttribute("data-right") === "1") { b.classList.add("right"); }
          });
          if (!right) { btn.classList.add("wrong"); } else { correct++; }
          answered++;
          var key = card.querySelector(".tq-key");
          if (key) { key.classList.add("open"); }
          if (score) { score.textContent = answered + " of " + total + " answered · " + correct + " right."; }
          if (answered === total && close) { close.hidden = false; }
        });
      });
    })();
  </script>
</body>
</html>`;
}
