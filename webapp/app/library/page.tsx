import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import LibraryClient from "@/components/LibraryClient";
import { CERT_ORDER } from "@/lib/certs";
import { buildLibraryCatalog } from "@/lib/library";
import { domainsFor } from "@/lib/questions";
import { getServerAccess } from "@/lib/entitlements.server";
import glossary from "@/data/glossary.json";
import type { CertSlug } from "@/lib/types";

export const metadata: Metadata = {
  title: "My Library — The Prevention Desk",
  description:
    "Everything in your Prevention Desk account library — owned packets, the member shelf, and PLUS — searchable by certification and topic, with your favorites pinned your way.",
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
      <Suspense fallback={<p className="lede">Stand by — loading your library…</p>}>
        <LibraryClient items={items} />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <GlossaryGate />
      </Suspense>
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
