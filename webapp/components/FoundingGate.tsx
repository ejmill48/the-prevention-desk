"use client";

import { useEffect, useState, type ReactNode } from "react";
import { foundingWindowOpen } from "./FoundingBanner";

/**
 * THE FOUNDING WINDOW-CLOSE CONFORM (Pricing Clarity C-10,
 * Dec 12, 2026): the founding faces printed the window's terms
 * as standing copy — "join now," live reservation doors, the
 * deposit path — with no clock of their own, so from Dec 13 the
 * lead price frame on the estate would offer a window that no
 * longer stands. The FoundingBanner already carries the
 * estate's clock (foundingWindowOpen, Pacific, Dec 4–12, 2026);
 * this gate seats the same clock on every other founding face:
 * while the window stands, the face renders its open form
 * exactly as built; once it closes, the face renders its closed
 * form — the close stated in plain words, founders' kept prices
 * stated, no reservation door offered. The closed form is the
 * terms executing themselves ("Founding prices close
 * December 12" was printed on the faces all along), not a new
 * offer and not a new policy. The reservation rail's own
 * stand-down (the LS deposit variants) is the seat's package,
 * named in the composition's record — this gate governs the
 * faces, which is this desk's side.
 */
export function FoundingGate({
  open,
  closed,
}: {
  open: ReactNode;
  closed: ReactNode;
}) {
  // Default CLOSED (Dec 22, 2026 cure): the gate used to paint
  // the OPEN form on first render and flip closed in the effect,
  // so any pre-hydration capture showed "join now" against a
  // closed window. First paint now tells the closed story; the
  // effect opens the gate only inside the window itself.
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    setIsOpen(foundingWindowOpen(new Date()));
  }, []);
  return <>{isOpen ? open : closed}</>;
}

/** The founding line of record, in its open and closed forms. */
export function FoundingLine() {
  return (
    <FoundingGate
      open={
        <>
          Founding prices — for the founders who join now and grow with us. When
          prices step up, founders keep theirs.
        </>
      }
      closed={<>Founding prices closed December 12, 2026 — founders keep theirs.</>}
    />
  );
}
