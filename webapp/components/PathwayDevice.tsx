import { PATHWAYS, type PathwayKey, type ShadeKey } from "@/lib/pathways";

/**
 * The pathway header device (Pathway Theming Spec, adopted Oct 24, 2026;
 * drawn + paneled under the W-B7 gate): the band treatment that opens a
 * pathway's pages. Four devices — heat rule (Firefighter) · code rule
 * (Fire Inspector) · pulse rule (EMT) · placard rule (HazMat). The
 * pathway NAME is printed in every device (D-5: an accent never travels
 * alone). The pulse line and the placard diamond are drawn inline SVG —
 * a plain heartbeat, never a Star of Life; the 704 diamond in outline.
 *
 * `edge` names the cert shade edging the BAND devices (code rule,
 * placard) on a cert-owned page. The heat and pulse devices have no
 * edge geometry in the device sheet — the prop is inert for them, by
 * design; hub/shared surfaces omit it.
 */
export default function PathwayDevice({
  pathway,
  edge,
}: {
  pathway: PathwayKey;
  edge?: ShadeKey;
}) {
  const info = PATHWAYS[pathway];
  const edgeClass = edge ? ` pw-edge-${edge}` : "";

  if (pathway === "firefighter") {
    return (
      <div className="pw-dev-heat pw--firefighter">
        <p className="pw-name" style={{ color: "var(--pw-firefighter)" }}>
          {info.name}
        </p>
      </div>
    );
  }

  if (pathway === "inspector") {
    return (
      <div className={`pw-dev-band pw--inspector${edgeClass}`}>
        <p className="pw-name">{info.name}</p>
      </div>
    );
  }

  if (pathway === "emt") {
    return (
      <div className="pw-dev-pulse pw--emt">
        <svg
          className="pw-pulse-line"
          width="86"
          height="22"
          viewBox="0 0 86 22"
          aria-hidden="true"
          focusable="false"
        >
          <polyline
            points="0,11 22,11 28,3 34,19 39,11 58,11 64,6 69,16 73,11 86,11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        <p className="pw-name" style={{ color: "var(--pw-emt-ink)" }}>
          {info.name}
        </p>
      </div>
    );
  }

  return (
    <div className={`pw-dev-band pw--hazmat pw-dev-placard${edgeClass}`}>
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">
        <g transform="rotate(45 15 15)">
          <rect x="5" y="5" width="20" height="20" rx="2" fill="none" stroke="#fff" strokeWidth="1.8" />
          <line x1="15" y1="5" x2="15" y2="25" stroke="#fff" strokeWidth="1.2" />
          <line x1="5" y1="15" x2="25" y2="15" stroke="#fff" strokeWidth="1.2" />
        </g>
      </svg>
      <p className="pw-name">{info.name}</p>
    </div>
  );
}
