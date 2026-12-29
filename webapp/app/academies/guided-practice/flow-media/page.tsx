import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import FlowMediaPlayer, { type FlowScene } from "@/components/FlowMediaPlayer";

/* Website Construction Increment 10 (Dec 20, 2026): actual
 * instructional media playback.
 *
 * The media is Samsonite's Flow interactive package
 * (flow-interactive-dec19.zip, in Slippy custody Dec 19, 2026) —
 * four scene clips whose bytes are staged byte-exact at
 * public/flow-media/ and pinned in data/flow-media.json (verified
 * against the package's own MANIFEST.sha256.json, 61/61, and each
 * scene record's media pin at staging). The player runtime
 * (components/FlowMediaPlayer.tsx) supplies what the FI-I journey
 * bundle recorded the package as lacking — playbackRate, resume
 * persistence, visibilitychange pause, an observation flow — at
 * the website layer. It does not re-author content: findings,
 * prompts, choices, feedback and captions are the package's own.
 *
 * Posture, on the face: development build only, CLOSURE_ACTIVE,
 * nothing public or deployed. The scenes are rendered
 * instructional scenes (the package grades them
 * ACTIVATE-CANDIDATE); SME review is pending; the package's scene
 * records stand learnerActivation: false; the Assembly clip's
 * original footage question (the owner's separate recovery item)
 * is NOT answered by this package — the Assembly scene here is
 * the package's rendered scene, and the original Assembly footage
 * remains a missing input, not a substituted one. */
export const metadata: Metadata = {
  title: "Flow Scene Media — guided practice player",
  alternates: { canonical: "/academies/guided-practice/flow-media" },
  description:
    "The Flow package's four custodied scene clips playing in the isolated development build, with the package's own observation findings, descriptive captions, resume and playback-rate controls. Development only; SME review pending.",
};

interface MediaRecord {
  package: string;
  packageBytes: number;
  packageSha256: string;
  captionsStatus: string;
  sceneBindingStatus: string;
  mediaLessScenes: string[];
  mediaLessScenesNote: string;
  scenes: { id: string; sceneRecordFile: string }[];
}

function loadScenes(record: MediaRecord): FlowScene[] {
  return record.scenes.map((s) => {
    const raw = JSON.parse(
      readFileSync(join(process.cwd(), "data", "flow-scenes", s.sceneRecordFile), "utf8"),
    ) as Record<string, unknown>;
    return {
      manifestId: raw.manifestId as string,
      title: raw.title as string,
      durationSec: raw.durationSec as number,
      sceneOrientation: raw.sceneOrientation as string,
      mediaFile: `${s.id}.mp4`,
      captionFile: `${s.id}.vtt`,
      findings: raw.findings as FlowScene["findings"],
      accuracyFlags: (raw.accuracyFlags as string[]) ?? [],
      lessonBindingProposal: raw.lessonBindingProposal as string,
    };
  });
}

export default function FlowMediaPage() {
  const record = JSON.parse(
    readFileSync(join(process.cwd(), "data", "flow-media.json"), "utf8"),
  ) as MediaRecord;
  const scenes = loadScenes(record);

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Flow scene media</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Guided practice · Flow package media</p>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Flow Scene Media</h1>
        <p>
          <span className="chip">Development build only — public site closed</span>{" "}
          <span className="chip">SME review pending — not granted</span>{" "}
          <span className="chip">Unscored practice</span>
        </p>
        <p className="lede">
          Four instructional scene clips from the Flow interactive package,
          playing here with the package&apos;s own observation findings.
          The FI-I journey bundle recorded this package as lacking
          playback-rate control, resume persistence, a tab-hide pause and
          a corrective observation flow; this build&apos;s player supplies
          those at the website layer. A transcript path is NOT supplied:
          the package&apos;s caption files are descriptive scene captions,
          and the clips&apos; audio content is unverified.
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Source package: {record.package} ({record.packageBytes.toLocaleString()} B,
          sha256 {record.packageSha256.slice(0, 12)}…), in custody since
          Dec 19, 2026. Staged files are byte-exact from the package and
          pinned in data/flow-media.json. {record.sceneBindingStatus}
        </p>
      </section>

      <FlowMediaPlayer scenes={scenes} />

      <section aria-label="Scenes without media in the package">
        <h2>Scene records without media</h2>
        <p>
          {record.mediaLessScenesNote} They are:{" "}
          {record.mediaLessScenes.join(", ")}. No media stands in for them
          here. The original Assembly footage behind the Assembly
          Observation surface&apos;s placeholder reference is a separate,
          still-missing input — it is not this package&apos;s rendered
          Assembly scene, and the two are not interchangeable.
        </p>
        <p>
          Related: the{" "}
          <Link href="/academies/guided-practice/fi1-journey">FI-I Integrated Journey</Link>{" "}
          (whose bundle names this package&apos;s scenes), the{" "}
          <Link href="/academies/guided-practice/assembly-observation">
            Assembly Observation Checkpoints
          </Link>{" "}
          (rubric surface, media reference still a placeholder), and the{" "}
          <Link href="/academies/passport">Career Passport</Link>.
        </p>
      </section>
    </>
  );
}
