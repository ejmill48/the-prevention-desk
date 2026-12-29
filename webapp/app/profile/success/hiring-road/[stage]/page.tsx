import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ROAD_STAGES, findRoadStage } from "@/lib/road-stages";

/**
 * A Hiring Road stage room (Career Path Deep Build, 2026-10-19) — the
 * detail room behind each stage card on The Road In. Content comes
 * only from lib/road-stages.ts, which expands the verified stage copy
 * and the section's design record; nothing here invents hiring facts.
 * Public and free, like the rest of the Success section.
 */
export function generateStaticParams() {
  return ROAD_STAGES.map((s) => ({ stage: s.slug }));
}

export async function generateMetadata(
  props: PageProps<"/profile/success/hiring-road/[stage]">,
): Promise<Metadata> {
  const { stage } = await props.params;
  const room = findRoadStage(stage);
  if (!room) return { title: "The Road In — The Prevention Desk" };
  return {
    title: `${room.name} — The Road In`,
    description: `${room.kicker} The ${room.name} stage of fire-service hiring, in depth: what actually happens, how candidates lose ground, and how to prepare.`,
    alternates: { canonical: `/profile/success/hiring-road/${stage}` },
    openGraph: {
      type: "website",
      siteName: "The Prevention Desk",
      url: `/profile/success/hiring-road/${stage}`,
      locale: "en_US",
      title: `${room.name} — The Road In`,
      description: `${room.kicker} The ${room.name} stage of fire-service hiring, in depth: what actually happens, how candidates lose ground, and how to prepare.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${room.name} — The Road In` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${room.name} — The Road In`,
      description: `${room.kicker} The ${room.name} stage of fire-service hiring, in depth: what actually happens, how candidates lose ground, and how to prepare.`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: `${room.name} — The Road In` }],
    },
  };
}

export default async function RoadStagePage(
  props: PageProps<"/profile/success/hiring-road/[stage]">,
) {
  const { stage } = await props.params;
  const room = findRoadStage(stage);
  if (!room) notFound();
  const idx = ROAD_STAGES.findIndex((s) => s.slug === room.slug);
  const prev = idx > 0 ? ROAD_STAGES[idx - 1] : null;
  const next = idx < ROAD_STAGES.length - 1 ? ROAD_STAGES[idx + 1] : null;
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/success">Set Yourself Up for Success</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profile/success/hiring-road">The Road In</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">{room.name}</span></li>
        </ol>
      </nav>
      <nav className="tabs" aria-label="The Road In — stage rooms">
        {ROAD_STAGES.map((s) => (
          <Link
            key={s.slug}
            className="tab"
            href={`/profile/success/hiring-road/${s.slug}`}
            aria-current={s.slug === room.slug ? "page" : undefined}
          >
            {s.name}
          </Link>
        ))}
      </nav>
      <section>
        <span className="status">Stage room · {idx + 1} of {ROAD_STAGES.length}</span>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>{room.name}</h1>
        <p className="lede">{room.kicker}</p>
        {room.intro.map((p, i) => (
          <p key={i} style={{ maxWidth: 760 }}>{p}</p>
        ))}
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>What actually happens</h2>
        <div className="cards">
          {room.happens.map((h) => (
            <article className="card" key={h.title}>
              <h3>{h.title}</h3>
              <p>{h.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>How candidates lose ground here</h2>
        <ul style={{ maxWidth: 760, marginLeft: 18 }}>
          {room.loseGround.map((x, i) => (
            <li key={i} style={{ marginTop: 6 }}>{x}</li>
          ))}
        </ul>
        <h2 style={{ marginTop: 28 }}>What to do with this stage</h2>
        <ul style={{ maxWidth: 760, marginLeft: 18 }}>
          {room.prepare.map((x, i) => (
            <li key={i} style={{ marginTop: 6 }}>{x}</li>
          ))}
        </ul>
      </section>
      <section style={{ paddingTop: 0 }}>
        <h2>Keep going</h2>
        <p className="sample-cta">
          {prev && (
            <Link href={`/profile/success/hiring-road/${prev.slug}`}>← {prev.name}</Link>
          )}
          {prev && next && " · "}
          {next && (
            <Link href={`/profile/success/hiring-road/${next.slug}`}>{next.name} →</Link>
          )}
        </p>
        {room.doors.map((d) => (
          <p className="sample-cta" key={d.href + d.label}>
            <Link href={d.href}>{d.label}</Link>
          </p>
        ))}
        <p style={{ color: "var(--slate)", maxWidth: 760 }}>
          Every department runs its own process — the pattern here is the common one, and the
          posting for the department you&apos;re applying to is always the spec. When the two
          disagree, the posting wins.
        </p>
      </section>
    </>
  );
}
