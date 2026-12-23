import Link from "next/link";
import { FoundingGate } from "@/components/FoundingGate";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { money, productBySlug } from "@/lib/products";
import { CERTS } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";

/**
 * WHAT YOU'RE BUYING — the buyer-path explainer (S-3; CD's face
 * Ported into the repo tree Dec 22, 2026 (R3-3R.5 cure — the route
 * 404'd while /pricing linked it), conformed the same day to Eric's
 * pricing ruling: the $199 Training Division line is out and PLUS
 * stands at its founding deposits.
 * design, Nov 26, 2026; built in the fold's three-plan shape,
 * Nov 27, 2026). One face, one job: the whole buyer path on one
 * screen, in the order a buyer climbs it. It is a read —
 * nothing runs on it, nothing is sold on it; every step doors
 * to its own buy face. Contents fill from the catalog of record
 * (the plan blocks print their products' own includes lines)
 * and from the accounting package at its verified state — a
 * line the package has not verified does not print. The
 * ladder's form is CD's: name · one price · what you get, one
 * idea per line · the step up, one line. The last block carries
 * the close.
 */
export const metadata: Metadata = {
  title: "What You're Buying — The Prevention Desk",
  alternates: { canonical: "/what-youre-buying" },
  description:
    "The whole Prevention Desk buyer path on one screen: the free account, the little shelf, the three plans, the department offers, and the founding reservation — what each step costs and what it holds.",
};

function Step({
  name,
  price,
  children,
  stepUp,
  door,
  doorLabel,
  anchor,
}: {
  name: string;
  price: string;
  children: ReactNode;
  stepUp?: string;
  door: string;
  doorLabel: string;
  /** The block's landing anchor (the campaign door set, Nov 27,
   *  2026 — Social's keyword→door mapping settles on these ids). */
  anchor?: string;
}) {
  return (
    <article id={anchor} className="card" style={{ marginTop: 16 }}>
      <h3 style={{ fontSize: "1.02rem" }}>{name}</h3>
      <div className="price">{price}</div>
      <div style={{ marginTop: 8 }}>{children}</div>
      <p style={{ marginTop: 12 }}>
        <Link href={door}>{doorLabel}</Link>
      </p>
      {stepUp && (
        <p className="cite" style={{ marginTop: 8 }}>
          {stepUp}
        </p>
      )}
    </article>
  );
}

function Lines({ items }: { items: readonly string[] }) {
  return (
    <ul className="includes" style={{ marginLeft: 18 }}>
      {items.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

export default function WhatYoureBuyingPage() {
  const sizeUp = productBySlug("size-up-ff1");
  const hotshot = productBySlug("hotshot-ff1");
  const gauge = productBySlug("ff1-gauge");
  const membership = productBySlug("membership");
  const planCerts: CertSlug[] = ["fi1", "fi2", "ff1", "ff2", "emt", "cfi"];

  return (
    <main className="wrap narrow hyb">
      <p className="eyebrow">THE PREVENTION DESK — THE BUYER PATH</p>
      <h1 style={{ margin: "6px 0 8px" }}>What you&apos;re buying</h1>
      <p style={{ maxWidth: 680 }}>
        The whole path on one screen, in the order a buyer climbs it. Each step names
        its price and what it holds.
      </p>

      <Step name="The free account" price="$0" door="/signup" doorLabel="Create your free account →">
        <Lines
          items={[
            "Your member home and library.",
            "The free sample set on every track.",
            "The Question of the Day, every day.",
          ]}
        />
      </Step>

      {sizeUp && (
        <Step
          name="SIZE-UP"
          price={money(sizeUp.price)}
          door="/size-up"
          doorLabel="Open SIZE-UP →"
          stepUp="One run per purchase. Ten questions, drawn fresh from the track's bank."
        >
          <Lines
            items={[
              "A quick knowledge check — ten test questions.",
              "Nine tracks stand on its shelf; each track's face names its own state.",
            ]}
          />
        </Step>
      )}

      {gauge && (
        <Step
          name="The Gauge"
          price={`${money(gauge.price)} a track`}
          door="/gauge"
          doorLabel="Open the Gauge →"
          stepUp="Gauge owners complete into the Certified plan for $75.99 — the $29 Gauge and the $75.99 completion together cost exactly the Certified price."
        >
          <Lines
            items={[
              "Fifty timed questions drawn from the track's live bank.",
              "An automated score report mapped to the exam's domains.",
              "The track's study map.",
              "The Gauge measures where you stand today. It never predicts an exam result.",
            ]}
          />
        </Step>
      )}

      {hotshot && (
        <Step
          name="HOTSHOT"
          price={money(hotshot.price)}
          door="/hotshot"
          doorLabel="Open HOTSHOT →"
          stepUp="One run per purchase. Seventy-five questions at full length."
        >
          <Lines
            items={[
              "The full-length readiness run — seventy-five questions.",
              "Seven tracks stand on its shelf; each track's face names its own state.",
            ]}
          />
        </Step>
      )}

      {planCerts.map((cert) => {
        const study = productBySlug(`study-${cert}`);
        if (!study) return null;
        const info = CERTS[cert];
        const name = info.productName ?? info.name;
        return (
          <Step
            key={`study-${cert}`}
            anchor={`study-${cert}`}
            name={`${name} — Study`}
            price={money(study.price)}
            door={`/cert/${cert}`}
            doorLabel={`Open the ${info.short} desk →`}
            stepUp="Step up later for $45: $59.99 now, and $45 more takes you to Certified — $104.99 in all, the same as buying Certified outright."
          >
            <Lines items={study.includes} />
          </Step>
        );
      })}

      {planCerts.map((cert) => {
        const certified = productBySlug(`certified-${cert}`);
        if (!certified) return null;
        const info = CERTS[cert];
        const name = info.productName ?? info.name;
        return (
          <Step
            key={`certified-${cert}`}
            anchor={`certified-${cert}`}
            name={`${name} — Certified`}
            price={money(certified.price)}
            door={`/cert/${cert}`}
            doorLabel={`Open the ${info.short} desk →`}
          >
            <Lines items={certified.includes} />
          </Step>
        );
      })}

      {/* CFI stands in PLAN form (Eric's ruling, Dec 13, 2026 —
          Composition F): its Study + Certified Steps render from
          the plan maps above like every other track's. Composition
          D's packet-form Step for CFI ("the packets — $79 · $119")
          is superseded whole by the ruling, which postdates it. */}

      {/* The seventh plan line (Nov 28, 2026): the Driver/Operator
          desk's plans explain beside the cert lines, in the same
          form — the desk is not a cert, so its Steps stand
          explicit rather than in the cert maps above. */}
      {productBySlug("study-do") && (
        <Step
          anchor="study-do"
          name="Driver/Operator — Study"
          price={money(productBySlug("study-do")!.price)}
          door="/cert/driver-operator"
          doorLabel="Open the Driver/Operator desk →"
          stepUp="Step up later for $45: $59.99 now, and $45 more takes you to Certified — $104.99 in all, the same as buying Certified outright."
        >
          <Lines items={productBySlug("study-do")!.includes} />
        </Step>
      )}

      {productBySlug("certified-do") && (
        <Step
          anchor="certified-do"
          name="Driver/Operator — Certified"
          price={money(productBySlug("certified-do")!.price)}
          door="/cert/driver-operator"
          doorLabel="Open the Driver/Operator desk →"
        >
          <Lines items={productBySlug("certified-do")!.includes} />
        </Step>
      )}

      {membership && (
        <Step
          name="Membership"
          anchor="membership"
          price={`${money(membership.price)} a year`}
          door="/membership"
          doorLabel="Open Membership →"
          stepUp="One payment for a 12-month term. No auto-renewal — the term ends unless you buy again."
        >
          <Lines items={membership.includes} />
        </Step>
      )}

      <article className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: "1.02rem" }}>For departments and crews</h3>
        <div style={{ marginTop: 8 }}>
          <Lines
            items={[
              "Crew packs — $345 for five seats, $589 for ten. Exam System seats you assign by name.",
              "The Bureau Plan — $119 per seat per year. Buying reserves the seat; the Desk issues it on your roster into one named person's account, and the seat's year runs from its activation at issuance.",
              "Class Pass — per-head EMT Guide access for academy cohorts, not orderable yet.",
            ]}
          />
        </div>
        <p style={{ marginTop: 12 }}>
          <Link href="/departments">Open the department offers →</Link>
        </p>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: "1.02rem" }}>The standing shelf</h3>
        <div style={{ marginTop: 8 }}>
          <Lines
            items={[
              "The plans, packages, and bundles stand as they are — every price on the pricing page.",
              "The field guides stand together as the Field Guide Full Set at $95.",
              "The Exam Room Kits stand at $179. The Background Packet Builder stands at $45.",
              "PLUS — the paid practice layer — stands on its own at its founding deposits: $19.50 for 3 months, $32.50 for 6 months, $49.50 for a year. The balance falls due at launch.",
              "Most bundles and plans can be given as a gift — the gift door stands on the pricing page.",
              "The HazMat Package stands at $168 — in build, opening when its packets exist. The EMT Voucher Bundle stands at $229.",
              "The Get Hired Run Pack stands at $29 — its purchase door opens when its checkout seats.",
              "The Sprint Challenge forms by cohort. Its waitlist stands open; nobody is charged from it.",
            ]}
          />
        </div>
        <p style={{ marginTop: 12 }}>
          <Link href="/pricing">See every price →</Link>
        </p>
      </article>

      <article className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: "1.02rem" }}>The founding reservation</h3>
        <FoundingGate
          open={
            <>
              <div style={{ marginTop: 8 }}>
                <Lines
                  items={[
                    "A reservation is a deposit — half the founding price: the Exam Systems at $54.50 on the $109 Firefighter I and EMT Systems, $49.50 on the $99 tracks.",
                    "The balance is due at launch.",
                    "A reservation grants no access until the balance is paid.",
                    "Until launch, the deposit comes back in full on request.",
                  ]}
                />
              </div>
              <p style={{ marginTop: 12 }}>
                <Link href="/checkout">Reserve at founding prices →</Link>
              </p>
            </>
          }
          closed={
            <div style={{ marginTop: 8 }}>
              <Lines
                items={[
                  "The founding window closed December 12, 2026, and reservations are closed.",
                  "Founders keep their founding prices — a reservation's balance falls due at launch, and the deposit comes back in full on request until then.",
                  "Every plan, package, and bundle stands on the pricing page at its standing price.",
                ]}
              />
            </div>
          }
        />
      </article>

      <p style={{ maxWidth: 680, marginTop: 22 }}>
        <b>This is the whole training path — every training product the Desk sells stands above. The gear stands in the Station Store.</b>
      </p>
      <p style={{ maxWidth: 680, marginTop: 8 }}>
        What you already own stands. When a shelf item retires, its owners keep it —
        retirement closes a buy door, never a library.
      </p>
    </main>
  );
}
