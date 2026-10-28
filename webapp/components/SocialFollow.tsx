import { SOCIAL_LINKS, SOCIAL_BLOCK } from "@/lib/socials";

/**
 * The follow block — Eric's charge, Oct 23, 2026 (via the social
 * home): the Desk's social links live on the gate face and stay on
 * the live site — here in the footer (compact) and as a follow
 * section on My Career. Copy is verbatim from the charge
 * (lib/socials.ts, SOCIAL_BLOCK). Facebook joins the row the day
 * its Page exists. The TikTok href is the interim auto-handle; the
 * swap obligation is recorded in lib/socials.ts at the link.
 *
 * Footer instance: rendered inside FooterChrome's commerce block,
 * so it inherits that block's Corner stand-down (Mental Health
 * Briefing routes carry no commerce chrome).
 */
export default function SocialFollow({
  variant = "footer",
}: {
  variant?: "footer" | "section";
}) {
  const chips = (
    <div className="social-row">
      {SOCIAL_LINKS.map((s) => (
        <a
          key={s.name}
          className="social-chip"
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`The Prevention Desk on ${s.name}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={s.iconPath} />
          </svg>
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
