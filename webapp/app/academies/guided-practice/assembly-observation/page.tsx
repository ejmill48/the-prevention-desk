import type { Metadata } from "next";
import Link from "next/link";
import rubricJson from "@/data/assembly/assembly_cue_caption_rubric_b10.json";

/* Website Construction Increment 07 (Dec 19, 2026): the Assembly
 * observation surface — the Batch 10 cue/caption/evidence rubric
 * presented as guided practice material, WITHOUT a player.
 *
 * Why there is no player here, stated plainly: the Assembly media
 * itself is not in this build. The rubric's portable media reference
 * is the unresolved placeholder
 * MEDIA_REF_ASSEMBLY_ORIG_MP4_PENDING_PROTECTED_URL, the historical
 * Assembly player bytes are not in this lane's custody, and no
 * producer-local path may be embedded (the rubric forbids it). What
 * CAN be served honestly is the rubric itself: its three checkpoint
 * observation cards (Batch 10B amber overlays, byte-exact), what
 * each frame does and does not establish, the required on-site
 * follow-up, and the caption scaffold — labeled with its own status,
 * DRAFT_PENDING_SME_AND_AUDIO_SYNC. The scaffold is NOT a transcript
 * of any media served here; no media is served here.
 *
 * Custody: rubric JSON + captions from Gemini Batch 10 (ZIP sha256
 * 5faae86c…, manifest verified 6/6 at custody); overlays from Gemini
 * Batch 10B (ZIP sha256 36e38c13…, manifest verified 11/11). All
 * files served byte-exact; hashes pinned in the route check.
 * Everything here is DEV_ONLY_PENDING_SME, unscored, and the
 * observation-vs-deficiency framing is the rubric's own: an
 * observation is never a verified deficiency. */
export const metadata: Metadata = {
  title: "Assembly Observation Checkpoints — Guided Practice (Batch 10 Rubric)",
  alternates: { canonical: "/academies/guided-practice/assembly-observation" },
  description:
    "The Batch 10 Assembly cue/caption/evidence rubric as guided practice: three observation checkpoints with their amber overlays and follow-ups. No player and no media — the media reference is an unresolved placeholder, stated on the page.",
};

interface Checkpoint {
  cue_id: string;
  timestamp_sec: number;
  classification: string;
  visible_evidence: string;
  not_established_by_frame: string;
  required_follow_up_action: string;
  correct_classification: string;
}
interface Rubric {
  status: string;
  sme_approval: string;
  media_custody: { portable_media_ref: string; local_path_forbidden: boolean };
  checkpoints: Checkpoint[];
}
const rubric = rubricJson as unknown as Rubric;

/* Increment 41: status tokens render in plain words (mechanical
 * de-underscore of the recorded value; unknown values verbatim). */
const PLAIN_STATUS: Record<string, string> = {
  DEV_ONLY_PENDING_SME: "Development only — pending SME",
};
/* Inc375 (Inc41 QA01): own-property guard — inherited keys
 * (constructor/toString/__proto__) fall back verbatim, never to
 * Object.prototype members. */
const plainStatus = (v: string) =>
  Object.prototype.hasOwnProperty.call(PLAIN_STATUS, v) ? PLAIN_STATUS[v] : v;

const OVERLAYS: Record<string, { file: string; sha: string }> = {
  "ASM-CUE-03S": { file: "ASM-OVL-03S.svg", sha: "b65d675b…" },
  "ASM-CUE-09S": { file: "ASM-OVL-09S.svg", sha: "50c56ee0…" },
  "ASM-CUE-19S": { file: "ASM-OVL-19S.svg", sha: "f4a85ce6…" },
};

export default function AssemblyObservationPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Assembly observation checkpoints</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Guided practice · Batch 10 Assembly rubric</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>
          Assembly Observation Checkpoints
        </h1>
        <p className="lede">
          Three checkpoints from an Assembly inspection walk-through,
          taught the way the rubric teaches them: what a frame shows is
          an observation; what it does not establish must be verified on
          site before anything is cited. Observation is never a verified
          deficiency.
        </p>
        <p>
          <span className="chip">Guided — unscored</span>{" "}
          <span className="chip">{plainStatus(rubric.status)}</span>{" "}
          <span className="chip">SME: {rubric.sme_approval}</span>{" "}
          <span className="chip">No player — no media served on this page</span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Media state, plainly: the Assembly footage is not in this
          build. The rubric&apos;s portable media reference is the
          unresolved placeholder{" "}
          <code>{rubric.media_custody.portable_media_ref}</code>, the
          historical player bytes are not in this lane&apos;s custody,
          and producer-local paths are forbidden by the rubric itself.
          This page serves the rubric, its checkpoint overlays, and its
          caption scaffold — nothing here plays, and nothing here is
          presented as a finished media asset.
        </p>
      </section>

      <section aria-label="Observation checkpoints">
        <h2>The three checkpoints</h2>
        {rubric.checkpoints.map((c) => {
          const ovl = OVERLAYS[c.cue_id];
          return (
            <article className="card" key={c.cue_id} style={{ marginBottom: 16 }}>
              <span className="status">
                {c.cue_id} · {c.timestamp_sec}s · {c.classification.replace(/_/g, " ")}
              </span>
              <h3>Visible: {c.visible_evidence}</h3>
              {ovl ? (
                <figure aria-label={`Checkpoint overlay ${c.cue_id}`}>
                  <div style={{ overflowX: "auto" }} role="region" aria-label={`Checkpoint overlay ${c.cue_id}`} tabIndex={0}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/assembly/${ovl.file}`}
                      alt={`Amber observation overlay for the ${c.timestamp_sec}-second checkpoint`}
                      width={640}
                      height={160}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                    The Batch 10B checkpoint overlay, byte-exact from
                    custody (sha256 {ovl.sha}). Amber by the rubric&apos;s
                    rule: observation framing only — red/violation styling
                    is reserved for confirmed deficiencies backed by
                    inspection records, and is never used on an unverified
                    frame. Shown at natural size (scrolls on narrow
                    screens) so its labels stay legible.
                  </figcaption>
                </figure>
              ) : null}
              <p>
                <strong>Not established by the frame:</strong>{" "}
                {c.not_established_by_frame}
              </p>
              <p>
                <strong>Required follow-up:</strong>{" "}
                {c.required_follow_up_action}
              </p>
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                Correct classification:{" "}
                {c.correct_classification.replace(/_/g, " ")}. The
                rubric&apos;s playback rules (sequential playback, cues
                reissued on replay, no cue burst on seek) apply to a
                future player; they are recorded here, not performed —
                there is no player in this build.
              </p>
            </article>
          );
        })}
      </section>

      <section>
        <h2>Caption scaffold</h2>
        <p>
          The Batch 10 caption file stands at{" "}
          <a href="/assembly/assembly_captions_b10.vtt">
            /assembly/assembly_captions_b10.vtt
          </a>{" "}
          (byte-exact, sha256 a4d718ab…), labeled with its own status:{" "}
          <strong>draft pending SME and audio sync</strong> (
          <code>DRAFT_PENDING_SME_AND_AUDIO_SYNC</code>). It is an
          instructional scaffold aligned to the three checkpoints — it
          is <strong>not</strong> a synchronized transcript of any media,
          and no media is served here for it to caption. The Batch 10B
          sync plan&apos;s rule rides with it: align caption cues only
          after full audio review; never present scaffold text as a
          verbatim transcript.
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Browser, keyboard, and screen-reader behavior of this page:
          NOT TESTED in this lane (standing instrument limit) —
          Slappy2&apos;s inspection owns that pass.
        </p>
      </section>
    </>
  );
}
