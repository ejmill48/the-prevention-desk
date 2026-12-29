"use client";

import { useState, useSyncExternalStore } from "react";
import { CERT_ORDER, CERTS } from "@/lib/certs";
import type { CertSlug } from "@/lib/types";
import {
  clearFieldTrainingPass,
  declareFieldTrainingPass,
  readFieldTrainingPassSnapshot,
  subscribeFieldTrainingPass,
} from "@/lib/field-training-unlock";

/**
 * The Field Training unlock control (CURE-09, Oct 30, 2026;
 * design §6.2): the member records their own pass and the section
 * opens. Honor-system by ruling — the Desk holds no exam records
 * and asserts no credential, and this control says so on its face.
 * The declaration is device-local: it is swept at sign-out and
 * does not follow the member to another device (both printed).
 */
export default function FieldTrainingUnlock() {
  const declaration = useSyncExternalStore(
    subscribeFieldTrainingPass,
    readFieldTrainingPassSnapshot,
    () => null,
  );
  const [pick, setPick] = useState<CertSlug>("ff1");

  if (declaration) {
    return (
      <div style={{ maxWidth: 680 }}>
        <p style={{ marginTop: 0 }}>
          <strong>Your pass is recorded on this device</strong> —{" "}
          {CERTS[declaration.cert].name}, recorded{" "}
          {declaration.declaredAt.slice(0, 10)}. Field Training is open below.
        </p>
        <p style={{ color: "var(--slate)" }}>
          The record is yours and self-reported: the Desk does not verify it and
          asserts no credential from it. It lives on this device only — sign out
          and it clears, so the next member on a shared computer declares their
          own.
        </p>
        <button
          type="button"
          className="btn alt"
          onClick={() => {
            clearFieldTrainingPass();
          }}
        >
          Remove this record
        </button>
      </div>
    );
  }

  return (
    <form
      aria-label="Record my pass — open Field Training"
      style={{ maxWidth: 680 }}
      onSubmit={(e) => {
        e.preventDefault();
        declareFieldTrainingPass(pick);
      }}
    >
      <p style={{ marginTop: 0 }}>
        <strong>Passed your exam? Record it here and Field Training opens.</strong>{" "}
        Pick the exam you passed — that is the whole gate. No proof, no upload, no
        check: the Desk does not hold exam records, and your word is the key by
        design.
      </p>
      <div className="field">
        <label htmlFor="ft-pass-cert">The exam I passed</label>
        <select
          id="ft-pass-cert"
          name="ft-pass-cert"
          value={pick}
          onChange={(e) => setPick(e.target.value as CertSlug)}
        >
          {CERT_ORDER.map((slug) => (
            <option key={slug} value={slug}>
              {CERTS[slug].name}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn">
        Record my pass — open Field Training
      </button>
      <p style={{ color: "var(--slate)" }}>
        The record lives on this device and clears when you sign out.
      </p>
    </form>
  );
}
