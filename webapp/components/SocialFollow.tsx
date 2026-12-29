import { FOOTER_SOCIAL_LINKS, SOCIAL_BLOCK } from "@/lib/socials";

/**
 * The follow block — the interior rendering of the Desk's social
 * row. It renders FOOTER_SOCIAL_LINKS (lib/socials.ts), the list
 * reconciled to the SETTLEMENT (Eric via the seat, Oct 29, 2026,
 * 00:48 EDT: "The social media is on footer only main page"): the
 * row lives in the FOOTER on the MAIN PAGE ONLY. The footer
 * instance is mounted by FooterChrome only when the pathname is
 * exactly "/", inside the commerce block, so it also inherits that
 * block's Corner stand-down (Mental Health Briefing routes carry
 * no commerce chrome). The section variant stands UNMOUNTED since
 * the settlement — its former mount on My Career (/profile) stood
 * down the same day, a settlement-scope act; the variant is kept
 * in the tree, unused. Copy is verbatim from Eric's Oct 23, 2026
 * charge (lib/socials.ts, SOCIAL_BLOCK). The TikTok href is the
 * interim auto-handle; the swap obligation is recorded in
 * lib/socials.ts at the link. Pinterest carries no glyph of record
 * (CD rider, Oct 29, 2026): its word label stands alone — no asset
 * is invented for it, and no glyph renders when iconPath is empty.
 */
export default function SocialFollow({
  variant = "footer",
}: {
  variant?: "footer" | "section";
}) {
  const chips = (
    <div className="social-row">
      {FOOTER_SOCIAL_LINKS.map((s) => (
        <a
          key={s.name}
          className="social-chip"
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`The Prevention Desk on ${s.name} (opens in new tab)`}
        >
          {s.iconPath ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={s.iconPath} />
            </svg>
          ) : null}
          <span>{s.name}</span>
        </a>
      ))}
    </div>
  );

  if (variant === "section") {
    return (
      <section className="social-follow social-follow--section" aria-label="Follow The Prevention Desk on social media">
        <h2>{SOCIAL_BLOCK.headline}</h2>
        <p style={{ marginTop: 8 }}>{SOCIAL_BLOCK.body}</p>
        <p style={{ fontWeight: 600, marginTop: 12 }}>{SOCIAL_BLOCK.clickLine}</p>
        <div style={{ marginTop: 12 }}>{chips}</div>
        <p style={{ fontWeight: 700, marginTop: 14 }}>{SOCIAL_BLOCK.signOff}</p>
      </section>
    );
  }

  return (
    <div className="social-follow social-follow--footer">
      <p className="social-click">{SOCIAL_BLOCK.clickLine}</p>
      {chips}
      <p className="social-thanks">{SOCIAL_BLOCK.signOff}</p>
    </div>
  );
}
