import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { IBC_SECTIONS, sectionById, type IbcCert } from "@/lib/ibc";
import { companionFor, companionSection } from "@/lib/ibc-reader-data";
import { renderCompanionMarkdown, renderInlineText } from "@/lib/companion-render";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): section-specific title (the page's
   own H1 is the section title) instead of the site-wide default,
   mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/ibc/read/[section]">,
): Promise<Metadata> {
  const { cert, section } = await props.params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) return {};
  const sec = sectionById(section);
  if (!sec) return {};
  return {
    title: `${sec.titles[cert as IbcCert]} — IBC Module Companion — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * The IBC companion reader (Site-Tree Migration build pass, Oct 21,
 * 2026 — the inventory §1 correction item). The Phase 3 record's
 * §8(h) premise was that the companion texts live on baked reader
 * pages (fi1-ibc.html / fi2-ibc.html); those pages never existed.
 * This surface is the reader, built inside the module's own route
 * family from the two staged companion texts (generated verbatim
 * into data/ibc-companions.json by scripts/build-ibc-reader-data.mjs).
 *
 * Entitlement posture is the module's own: canSystem-gated on the
 * server, exactly like the quizzes and the module test it companions
 * — an unentitled response carries the upsell and ZERO companion
 * bytes (the data is only read after the gate passes). The texts are
 * staged, verification-logged companions (drafted only from facts
 * verified against the 2021 IBC; the Verification Log's named gaps
 * ride the text as written — 7 named, #3 resolved in the log itself,
 * 6 live) — this surface names that basis and
 * never presents the text as Eric-passed copy.
 */
export default function IbcReaderPage(
  props: PageProps<"/practice/[cert]/ibc/read/[section]">,
) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your access; the companion opens next.</p>}>
        <ReaderGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function ReaderGate({
  params,
}: {
  params: Promise<{ cert: string; section: string }>;
}) {
  await connection();
  const { cert, section } = await params;
  if (!isCertSlug(cert) || (cert !== "fi1" && cert !== "fi2")) notFound();
  const sec = sectionById(section);
  if (!sec) notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();

  if (!access.canSystem(cert)) {
    return (
      <>
        <p className="qotd-domain">{pShort} · IBC Module · §S{sec.n} — companion reader</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{sec.titles[cert as IbcCert]}</h1>
        <div className="locknote">
          🔒 The companion reader is part of the {pShort} Exam System — it opens for owners and
          PLUS members, checked on the server.
          <br />
          <Link className="btn" href="/products">
            See {pShort} products + PLUS
          </Link>{" "}
          {!access.user && (
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          )}
        </div>
      </>
    );
  }

  const companion = companionFor(cert as IbcCert);
  const body = companionSection(cert as IbcCert, section);
  if (!body) notFound();
  const idx = IBC_SECTIONS.findIndex((s) => s.id === section);
  const prev = idx > 0 ? IBC_SECTIONS[idx - 1] : null;
  const next = idx >= 0 && idx < IBC_SECTIONS.length - 1 ? IBC_SECTIONS[idx + 1] : null;

  return (
    <>
      <p className="qotd-domain">
        {info.productName ?? info.name} · IBC Module · §S{sec.n} — companion reader
      </p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{body.heading}</h1>

      {sec.n === 1 && (
        <div style={{ maxWidth: 760 }}>
          <p style={{ lineHeight: 1.6 }}>
            {renderInlineText(companion.deskLine, "desk")} · Book: {companion.book}
          </p>
          <p style={{ lineHeight: 1.6 }}>{renderInlineText(companion.module, "mod")}</p>
          <p style={{ lineHeight: 1.65, fontStyle: "italic" }}>{companion.intro}</p>
        </div>
      )}

      {renderCompanionMarkdown(body.markdown)}

      <div className="card" style={{ marginTop: 28 }}>
        <span className="status">§S{sec.n} · Keep going</span>
        <p style={{ margin: "8px 0 0" }}>
          <Link href={`/practice/${cert}/ibc/quiz/${section}`}>
            <b>Run the §S{sec.n} quiz →</b>
          </Link>{" "}
          ·{" "}
          <Link href={`/practice/${cert}/ibc`}>
            <b>Back to the IBC module</b>
          </Link>
        </p>
        <p style={{ margin: "8px 0 0" }}>
          {prev && (
            <>
              <Link href={`/practice/${cert}/ibc/read/${prev.id}`}>
                ← §S{prev.n} — {prev.titles[cert as IbcCert]}
              </Link>{" "}
            </>
          )}
          {next && (
            <Link href={`/practice/${cert}/ibc/read/${next.id}`}>
              §S{next.n} — {next.titles[cert as IbcCert]} →
            </Link>
          )}
        </p>
      </div>
    </>
  );
}
