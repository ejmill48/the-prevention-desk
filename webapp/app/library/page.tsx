import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import LibraryClient from "@/components/LibraryClient";
import NextRepRail from "@/components/NextRepRail";
import CollectionsClient from "@/components/CollectionsClient";
import { LoadingShape } from "@/components/LoadingDoor";
import { CERT_ORDER } from "@/lib/certs";
import { buildLibraryCatalog } from "@/lib/library";
import { domainsFor } from "@/lib/questions";
import { getServerAccess } from "@/lib/entitlements.server";
import { fenceInputsForUser } from "@/lib/store.server";
import { ensureIssuedCodeFor } from "@/lib/discount-codes.server";
import glossary from "@/data/glossary.json";
import type { CertSlug } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Library — The Prevention Desk",
  description:
    "Everything in your Prevention Desk account library — owned packets, the member shelf, and PLUS — searchable by certification and topic, with your favorites pinned your way.",
  // The member's own shelf — noindex by class (SEO census, Oct 23, 2026).
  // The public Library surface is /library/posters, which stays indexed.
  robots: { index: false, follow: false },
};

/**
 * Rank 8 / F-ARCH S2-5: the Library gets its own address — /library —
 * inside the webapp, where the money loop closes. The catalog is
 * assembled on the server so the per-cert domain names (derived from
 * the banks by lib/questions.ts, which never crosses to the client)
 * can ride along as search terms; the items themselves are doors and
 * titles only. Access, favorites, and filtering resolve client-side
 * against the member's own account state.
 */
export default function LibraryPage() {
  const domainsByCert: Partial<Record<CertSlug, string[]>> = {};
  for (const cert of CERT_ORDER) {
    domainsByCert[cert] = domainsFor(cert);
  }
  const items = buildLibraryCatalog(domainsByCert);
  return (
    <section>
      <p className="eyebrow">Account library</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>📚 My Library</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        Everything your account holds — owned packets, the free member shelf, and PLUS — in one
        searchable place. Licensed to you alone, for your study alone: it opens here, in your
        account, and nowhere else.
      </p>
      {/* Next-Rep Rail (Block 4 mount): library surface — the engine
          restricts it to LADDER forms + free reps (R-7a). */}
      <NextRepRail surface="library" />
      {/* AV-8 / O1-20: both fallbacks are shaped skeletons carrying
          their surface's identity, not bare loading lines. */}
      <Suspense fallback={<LoadingShape shape="library" note="Stand by — loading your library…" />}>
        <LibraryClient items={items} />
      </Suspense>
      {/* PLUS10 reveal (register design §2.2, Oct 26, 2026): the
          account's one issued code also lives on the library shelf —
          read server-side for the session account only, and this
          load is one of the §5.1 retry points (a member whose term
          grant found an empty pool draws here once it refills). */}
      <Suspense fallback={null}>
        <PlusCodeGate />
      </Suspense>
      {/* Get Hired Entrance port (2026-10-22): the library family had
          NO door into the Get Hired / My Career family (census §1.4).
          My Library lives inside My Career and the Get Hired run is
          a flagship, so the door rides high on this page in the
          family's own card style — not buried at the foot. */}
      <section id="get-hired" style={{ marginTop: 34 }}>
        <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>🚪 Get Hired — the Hiring Run</h2>
        <div className="card">
          <p style={{ margin: 0 }}>
            Your library is one room of My Career. The flagship next door is the hiring
            run itself: a full practice process — application, resume, the sealed wait,
            the letter — walked stage by stage on practice postings, in your own private
            account.{" "}
            <Link href="/get-hired">
              <b>The Get Hired door →</b>
            </Link>{" "}
            ·{" "}
            <Link href="/profile/get-hired">
              <b>Enter the run →</b>
            </Link>
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <section id="collections" style={{ marginTop: 34 }}>
            <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>🤝 Crew Collections</h2>
            <LoadingShape shape="cards" note="Hold on — checking your crew…" />
          </section>
        }
      >
        <CollectionsGate />
      </Suspense>
      <Suspense
        fallback={
          <section id="glossary" style={{ marginTop: 34 }}>
            <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>📖 The Desk Glossary</h2>
            <LoadingShape shape="cards" note="Hold on — checking your access…" />
          </section>
        }
      >
        <GlossaryGate />
      </Suspense>
      {/* Site-Tree Migration (Oct 21, 2026): the Big Numbers Posters
          folded from the baked site tree into this Library family at
          /library/posters — the door rides the family's own page. */}
      <section id="posters" style={{ marginTop: 34 }}>
        <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>🖨️ Big Numbers Posters</h2>
        <div className="card">
          <p style={{ margin: 0 }}>
            The numbers inspectors quote daily and candidates miss on exams — one page each,
            made to be printed and taped above a desk. Free for members.{" "}
            <Link href="/library/posters">
              <b>Open the posters →</b>
            </Link>
          </p>
        </div>
      </section>
    </section>
  );
}

/**
 * FORK-3 (Oct 21, 2026): the Crew Collections shelf — first-class on
 * /library, between the member's own library and the glossary, per
 * H-13(a)'s placement call. Signed-out gets the same locknote shape
 * as the glossary gate (crew data is never serialized to a
 * signed-out response); signed-in, CollectionsClient loads the
 * member's crews + collections from /api/member/collections, which
 * re-checks current crew membership server-side on every call.
 */
/**
 * The PLUS10 shelf card (register design §2.2): server-read for the
 * session account, rendered only when that account holds a live
 * issued code. Signed-out and codeless members get nothing — the
 * code is never serialized into a response for anyone but its
 * holder. The ensure-draw here is the §5.1 sign-in retry: it issues
 * only to an account holding an active PLUS term without a live
 * code, and is a no-op otherwise.
 */
async function PlusCodeGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) return null;
  let code: string | null = null;
  try {
    const inputs = await fenceInputsForUser(access.user.id);
    const row = await ensureIssuedCodeFor({
      userId: access.user.id,
      email: access.user.email,
      entitlements: inputs.entitlements,
    });
    code = row ? row.code : null;
  } catch {
    code = null;
  }
  if (!code) return null;
  return (
    <section id="plus-code" style={{ marginTop: 34 }}>
      <div className="card" data-plus-code-card>
        <p style={{ margin: 0 }}>
          🎟️ <b>Your PLUS member code:</b>{" "}
          <code style={{ fontSize: "1.05rem", letterSpacing: "0.04em" }}>{code}</code>
          <br />
          <span className="cite">
            Single-use, bound to your account — it applies automatically at checkout on
            Guides, Exam Systems, and the Career Track while your PLUS term runs.
          </span>
        </p>
      </div>
    </section>
  );
}

async function CollectionsGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <section id="collections" style={{ marginTop: 34 }}>
        <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>🤝 Crew Collections</h2>
        <div className="locknote">
          🔒 Members only — crew collections are shared inside one Crew, with the crew alone.
          Log in to see your crew&apos;s saved pointers and notes.
          <br />
          <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
            Log in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section id="collections" style={{ marginTop: 34 }}>
      <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>🤝 Crew Collections</h2>
      <p className="lede" style={{ marginBottom: 18 }}>
        What your crew is studying together — saved pointers and your crewmates&apos; notes. A
        pointer is a saved place, not the content: each one opens through your own account, so a
        crewmate&apos;s save shows you what they&apos;re drilling without lending you their
        access.
      </p>
      <CollectionsClient />
    </section>
  );
}

/**
 * F-05 (Full-Team Site Review, Oct 18, 2026): the glossary gets its
 * webapp surface. The Desk glossary is free-MEMBER material (Eric's
 * member-lock ruling), so the gate mirrors app/calculators exactly:
 * server-side through the one access seam, terms never serialized to
 * a signed-out response.
 */
async function GlossaryGate() {
  await connection();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <section id="glossary" style={{ marginTop: 34 }}>
        <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>📖 The Desk Glossary</h2>
        <div className="locknote">
          🔒 Members only — the glossary is part of the free member library. Become a member
          (free, just your email) to unlock it, along with the limited games, the flashcard
          decks, the code calculators, and a library for your free 15-question packs.
          <br />
          <Link className="btn" href="/signup" style={{ marginTop: 12 }}>
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login" style={{ marginTop: 12 }}>
            Log in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section id="glossary" style={{ marginTop: 34 }}>
      <h2 style={{ fontSize: "1.7rem", marginBottom: 10 }}>📖 The Desk Glossary</h2>
      <p className="lede" style={{ marginBottom: 18 }}>
        The code words, in plain language — the same glossary as the member shelf on the
        website and in the app. Every term carries where it is tested.
      </p>
      <div className="cards">
        {glossary.map((g) => (
          <article className="card" key={g.term}>
            <h3>{g.term}</h3>
            <p>{g.definition}</p>
            <p className="cite">Tested: {g.tested}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
