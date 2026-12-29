"use client";

/**
 * "Read the Door" — the door renderer. A door is DATA first, picture
 * second: this component draws the approach side of a door from its
 * documented configuration record and nothing else — every cue the
 * student can read (hinge knuckles, the stop strip, bolt heads in
 * rows, a screen frame in front of the leaf) is a projection of the
 * record, so the picture can never promise a cue the record does not
 * hold, and the reveal (the same door in cutaway) shows only what
 * the record held all along (QA §4 door-truth, checks 1–2).
 *
 * The door is shown WHOLE, always — frame, hinges, lock cluster,
 * stop side, threshold (CD visual limb) — because swing,
 * construction, and added security are read off the whole object at
 * once. Every render is an ILLUSTRATION in a clean technical
 * register and carries that label on its own furniture: a rendered
 * door never presents itself as a photograph (QA §6).
 */
import type { DoorAnatomyScene, DoorSceneDef } from "@/lib/door-data";

const LOCK_Y: Record<string, number> = { knob: 196, mid: 156, high: 104 };

function LockCluster({ scene }: { scene: DoorSceneDef }) {
  const { lock, lockHeight, material } = scene.config;
  /* CX3h H4: an unrecognised lock height fences NaN placement
     outright — the cluster is withheld and a question mark stands
     at the latch edge instead of coordinates computed from
     undefined. */
  if (!(lockHeight in LOCK_Y)) {
    return (
      <g data-lock="unknown-height">
        <text x={258} y={204} textAnchor="middle" fontSize={28} fontWeight={800} fill="#B3271E">?</text>
      </g>
    );
  }
  const y = LOCK_Y[lockHeight];
  const x = 258; // latch edge
  if (lock === "padlock") {
    return (
      <g data-lock="padlock">
        <rect x={x - 4} y={y - 26} width={34} height={10} fill="#8a8f96" stroke="#55595f" />
        <rect x={x - 4} y={y + 18} width={34} height={10} fill="#8a8f96" stroke="#55595f" />
        <path d={`M${x + 6} ${y + 4} v-10 a7 7 0 0 1 14 0 v10`} fill="none" stroke="#3c4043" strokeWidth={4} />
        <rect x={x} y={y + 2} width={26} height={22} rx={3} fill="#c8a028" stroke="#7a5f14" strokeWidth={1.5} />
        <circle cx={x + 13} cy={y + 11} r={3} fill="#3c2f08" />
      </g>
    );
  }
  if (lock === "rim-mortise") {
    return (
      <g data-lock="rim-mortise">
        <rect x={x - 16} y={y - 20} width={30} height={40} rx={3} fill="#9aa0a6" stroke="#5f6368" strokeWidth={1.5} />
        <circle cx={x - 1} cy={y} r={6} fill="#d7dade" stroke="#5f6368" strokeWidth={1.5} />
        <circle cx={x - 1} cy={y} r={2} fill="#3c4043" />
        {material !== "glass-storefront" && <circle cx={252} cy={196} r={9} fill="#b9bec4" stroke="#5f6368" strokeWidth={1.5} />}
      </g>
    );
  }
  if (lock === "deadbolt") {
    return (
      <g data-lock="deadbolt">
        <circle cx={x} cy={y} r={7} fill="#d7dade" stroke="#5f6368" strokeWidth={1.5} />
        <circle cx={x} cy={y} r={2.2} fill="#3c4043" />
        <rect x={x - 3} y={y + 12} width={6} height={12} rx={2} fill="#9aa0a6" stroke="#5f6368" />
        <circle cx={252} cy={196} r={9} fill="#b9bec4" stroke="#5f6368" strokeWidth={1.5} />
      </g>
    );
  }
  if (lock === "key-in-knob") {
    return (
      <g data-lock="key-in-knob">
        <circle cx={252} cy={196} r={10} fill="#c3c8cd" stroke="#5f6368" strokeWidth={1.5} />
        <circle cx={252} cy={196} r={2.4} fill="#3c4043" />
      </g>
    );
  }
  /* CX3h H4: an unrecognised lock names itself — never key-in-knob. */
  return (
    <g data-lock="unknown">
      <text x={258} y={y + 10} textAnchor="middle" fontSize={28} fontWeight={800} fill="#B3271E">?</text>
    </g>
  );
}

/* CX3h H3: the visible-cue equivalent. It states the evidence the
   picture prints — leaf appearance, hinge/stop cue, bolt rows,
   screen frame, lock form and height — so the read is still the
   student's inference, exactly as sighted. Withheld security
   (drop bar before reveal) is never named here. */
function doorCueDescription(scene: DoorSceneDef, reveal: boolean): string {
  const c = scene.config;
  const leaf =
    c.material === "wood" ? "a wood-panelled leaf"
    : c.material === "metal" ? "a metal leaf with a kick plate"
    : c.material === "glass-storefront" ? "a glazed storefront leaf"
    : `a leaf of unrecognised material (${c.material})`;
  const hinge =
    c.hinges === "exposed" ? "three hinge knuckles visible on the left edge"
    : c.hinges === "concealed" ? "a stop strip visible on the right edge, no hinge knuckles showing"
    : `an unrecognised hinge arrangement (${c.hinges})`;
  /* CX3h successor: lock kind and lock height are named
     independently — the height branch must never mask an unknown
     lock kind (or vice versa). */
  const lockKind =
    c.lock === "padlock" ? "a padlock and hasp"
    : c.lock === "rim-mortise" ? "a rim-mortise lock case"
    : c.lock === "deadbolt" ? "a deadbolt cylinder above a knob"
    : c.lock === "key-in-knob" ? "a key-in-knob lock"
    : `an unrecognised lock (${c.lock})`;
  const lockHeightWords = c.lockHeight in LOCK_Y
    ? `at ${c.lockHeight} height on the right edge`
    : `at an unrecognised height (${c.lockHeight}) on the right edge`;
  const lockUnknown = !(c.lock in { padlock: 1, "rim-mortise": 1, deadbolt: 1, "key-in-knob": 1 }) || !(c.lockHeight in LOCK_Y);
  const lock = `${lockKind} ${lockHeightWords}${lockUnknown ? ", marked with a question mark" : ""}`;
  const security =
    c.security === "carriage-bolts" ? ", two rows of bolt heads across the leaf"
    : c.security === "security-screen" ? ", a security screen frame standing in front of the leaf"
    : c.security === "none" || c.security === "drop-bar" ? ""
    : `, an unrecognised security fitting (${c.security})`;
  const revealed = reveal
    ? ` Cutaway: ${c.swing === "inward" ? "the door swings in, away from you" : c.swing === "outward" ? "the door swings out, toward you" : `swing unrecognised (${c.swing})`}${c.security === "drop-bar" ? "; a drop bar across the leaf, in the record all along" : ""}.`
    : "";
  return `Visible cues: ${leaf}, ${hinge}, ${lock}${security}.${revealed}`;
}

export default function DoorScene({
  scene,
  reveal = false,
  label,
}: {
  scene: DoorSceneDef;
  /** The cutaway: the same door, its record made visible. */
  reveal?: boolean;
  label: string;
}) {
  const c = scene.config;
  /* CX3h H5: an empty/partial configuration record meets words,
     never a whole-looking door drawn over missing data. Present
     but unrecognised values render their unknown faces below. */
  const missing = (["swing", "material", "lock", "lockHeight", "hinges", "security"] as const)
    .filter((k) => !c || typeof c[k] !== "string" || c[k].length === 0);
  if (!c || missing.length > 0 || !scene.vb) {
    return (
      <figure style={{ margin: 0 }}>
        <p role="status" className="labnote">
          This door scene can&apos;t be drawn — its configuration record is
          incomplete{missing.length > 0 ? ` (missing: ${missing.join(", ")})` : ""}.
          Nothing here is a door to read; skip it and tell the Desk.
        </p>
        <figcaption className="tic-furniture">
          <span><b>Illustration</b> — a rendered door in a technical-illustration register; not a photograph.</span>{" "}
          <span>{scene.sourceLine}</span>
        </figcaption>
      </figure>
    );
  }
  const slabFill =
    c.material === "wood" ? "#a9805a"
    : c.material === "metal" ? "#97a1ab"
    : c.material === "glass-storefront" ? "#c7d6de"
    : "#d8d8d8";
  return (
    <figure style={{ margin: 0 }}>
      <div className="labstage doorstage" style={{ aspectRatio: "4 / 3" }}>
        <svg viewBox={scene.vb} role="img" aria-label={`${label} ${doorCueDescription(scene, reveal)}`} style={{ width: "100%", height: "100%", display: "block" }}
          preserveAspectRatio="xMidYMid meet">
          {/* wall + floor */}
          <rect x={0} y={0} width={400} height={300} fill="#ddd6c9" />
          <rect x={0} y={284} width={400} height={16} fill="#b8b0a0" />
          {/* frame */}
          <rect x={104} y={22} width={192} height={268} fill="#efe9dd" stroke="#6d675c" strokeWidth={3} />
          {/* the leaf */}
          <g opacity={reveal ? 0.55 : 1}>
            <rect x={116} y={32} width={168} height={258} fill={slabFill} stroke="#4c463c" strokeWidth={2} />
            {c.material === "wood" && (
              <g stroke="#8a6844" fill="none">
                <rect x={132} y={52} width={60} height={96} />
                <rect x={208} y={52} width={60} height={96} />
                <rect x={132} y={176} width={60} height={88} />
                <rect x={208} y={176} width={60} height={88} />
              </g>
            )}
            {c.material === "metal" && (
              <g>
                <rect x={116} y={252} width={168} height={26} fill="#7e8894" />
                <line x1={116} y1={150} x2={284} y2={150} stroke="#77818c" strokeWidth={2} />
              </g>
            )}
            {c.material === "glass-storefront" && (
              <g>
                <rect x={128} y={44} width={144} height={196} fill="#aec6d4" stroke="#5f707c" strokeWidth={6} />
                <rect x={128} y={150} width={144} height={12} fill="#5f707c" />
              </g>
            )}
            {/* carriage bolts — bolt heads where no bolts belong */}
            {c.security === "carriage-bolts" && (
              <g fill="#5a5148" data-cue="carriage-bolts">
                {[140, 180, 220, 260].map((x) => (
                  <g key={x}>
                    <circle cx={x} cy={86} r={5} />
                    <circle cx={x} cy={238} r={5} />
                  </g>
                ))}
              </g>
            )}
            {/* hinges: exposed knuckles on the approach face, or the
                stop strip that tells the other swing */}
            {c.hinges === "exposed" ? (
              <g fill="#6d675c" data-cue="hinges-exposed">
                {[64, 150, 236].map((y) => (
                  <rect key={y} x={110} y={y} width={9} height={26} rx={3} />
                ))}
              </g>
            ) : c.hinges === "concealed" ? (
              <g data-cue="stop-strip">
                <rect x={276} y={32} width={8} height={258} fill="#8a8274" />
              </g>
            ) : (
              <g data-cue="hinges-unknown">
                <text x={200} y={70} textAnchor="middle" fontSize={28} fontWeight={800} fill="#B3271E">?</text>
              </g>
            )}
            <LockCluster scene={scene} />
          </g>
          {/* CUTAWAY layer — only what the record held */}
          {reveal && c.security === "drop-bar" && (
            <g data-reveal="drop-bar">
              <rect x={124} y={140} width={152} height={14} fill="none" stroke="#B3271E" strokeWidth={3} strokeDasharray="7 4" />
              <rect x={124} y={126} width={12} height={42} fill="none" stroke="#B3271E" strokeWidth={2.5} strokeDasharray="5 3" />
              <rect x={264} y={126} width={12} height={42} fill="none" stroke="#B3271E" strokeWidth={2.5} strokeDasharray="5 3" />
              <text x={200} y={120} textAnchor="middle" fontSize={13} fill="#B3271E" fontWeight={700}>THE DROP BAR — in the record all along</text>
            </g>
          )}
          {reveal && (
            <g data-reveal="swing-arc">
              <path
                d={c.swing === "inward" ? "M284 280 A150 150 0 0 0 160 268" : "M284 280 A150 150 0 0 1 330 170"}
                fill="none" stroke="#1d4ed8" strokeWidth={2.5} strokeDasharray="6 4"
              />
              <text x={200} y={24} textAnchor="middle" fontSize={13} fill="#1d4ed8" fontWeight={700}>
                {c.swing === "inward" ? "SWINGS IN — away from you" : c.swing === "outward" ? "SWINGS OUT — toward you" : "SWING UNRECOGNISED"}
              </text>
            </g>
          )}
          {/* the security screen stands IN FRONT of the leaf */}
          {c.security === "security-screen" && (
            <g data-cue="security-screen" opacity={0.92}>
              <rect x={92} y={14} width={216} height={276} fill="rgba(120,128,136,0.18)" stroke="#4c463c" strokeWidth={4} />
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`v${i}`} x1={114 + i * 22} y1={14} x2={114 + i * 22} y2={290} stroke="rgba(76,70,60,0.35)" strokeWidth={1} />
              ))}
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`h${i}`} x1={92} y1={40 + i * 28} x2={308} y2={40 + i * 28} stroke="rgba(76,70,60,0.35)" strokeWidth={1} />
              ))}
              <circle cx={292} cy={170} r={7} fill="#b9bec4" stroke="#5f6368" strokeWidth={1.5} />
            </g>
          )}
        </svg>
      </div>
      <figcaption className="tic-furniture">
        <span><b>Illustration</b> — a rendered door in a technical-illustration register; not a photograph.</span>{" "}
        <span>{scene.sourceLine}</span>
        {reveal && (
          <span>
            {" "}Cutaway: the same door, its documented configuration made visible —{" "}
            {c.swing === "inward" ? "it swings in, away from you" : c.swing === "outward" ? "it swings out, toward you" : "its swing is unrecognised"}
            {c.security === "drop-bar" ? ", with a drop bar across the leaf" : ""}.
          </span>
        )}
      </figcaption>
    </figure>
  );
}

/* ------------------------- anatomy diagram ------------------------- */

export function DoorAnatomyDiagram({
  scene,
  selectedId,
  onTap,
  label,
}: {
  scene: DoorAnatomyScene;
  selectedId?: string | null;
  onTap?: (memberId: string) => void;
  label: string;
}) {
  /* CX3h H5: a memberless scene meets words, never a blank stage. */
  if (!scene.members || scene.members.length === 0) {
    return (
      <figure style={{ margin: 0 }}>
        <p role="status" className="labnote">
          This anatomy diagram has no members to name — its scene record is
          empty. Nothing here is a diagram to read; skip it and tell the Desk.
        </p>
        <figcaption className="tic-furniture">
          <span><b>Illustration</b> — a rendered diagram; not a photograph.</span>{" "}
          <span>{scene.sourceLine}</span>
        </figcaption>
      </figure>
    );
  }
  const positionWords = (m: { cx: number; cy: number }) =>
    `${m.cx < 140 ? "left" : m.cx > 260 ? "right" : "centre"}, ${m.cy < 80 ? "upper" : "lower"}`;
  return (
    <figure style={{ margin: 0 }}>
      <div className="labstage doorstage" style={{ aspectRatio: "400 / 160" }}>
        <svg viewBox={scene.vb} role="img" aria-label={label} style={{ width: "100%", height: "100%", display: "block" }}
          preserveAspectRatio="xMidYMid meet">
          <rect x={0} y={0} width={400} height={160} fill="#ece7db" />
          {(scene.base ?? []).map((d, i) => (
            <path key={i} d={d} fill="#a89a83" stroke="#4c463c" strokeWidth={1.5} />
          ))}
          {scene.members.map((m) => !m.shape ? (
            /* CX3h H5: a member with no shape path is marked, never
               silently absent under a live hotspot. */
            <text key={m.id} x={m.cx} y={m.cy + 8} textAnchor="middle" fontSize={24} fontWeight={800} fill="#B3271E" data-member={m.id}>?</text>
          ) : (
            <path
              key={m.id}
              d={m.shape}
              fill={m.id === "shaft" ? "#7d7466" : "#a89a83"}
              stroke={selectedId === m.id ? "#B3271E" : "#4c463c"}
              strokeWidth={selectedId === m.id ? 3 : 1.5}
              data-member={m.id}
            />
          ))}
        </svg>
        {scene.members.map((m, i) => (
          <button
            key={m.id} type="button" className="labhot"
            aria-label={`Tool member ${i + 1} of ${scene.members.length} (${positionWords(m)})${m.shape ? "" : " — shape absent, marked with a question mark"} — tap to name`}
            aria-pressed={selectedId === m.id}
            style={{ left: `${(m.cx / 400) * 100}%`, top: `${(m.cy / 160) * 100}%` }}
            onClick={() => onTap?.(m.id)}
          >
            <span className={"labdot" + (selectedId === m.id ? " found" : "")} />
          </button>
        ))}
      </div>
      <figcaption className="tic-furniture">
        <span><b>Illustration</b> — a rendered diagram seating the anatomy of record; name its members.</span>{" "}
        <span>{scene.sourceLine}</span>
      </figcaption>
    </figure>
  );
}
