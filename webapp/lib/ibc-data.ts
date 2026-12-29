import type { Question } from "./types";
import { bankFor, ibcBankForYear, timedBank } from "./questions";
import type { IbcCert } from "./ibc";
import ibcFi1 from "../data/questions/ibc-fi1.json";
import ibcFi2 from "../data/questions/ibc-fi2.json";

/**
 * IBC Module — data loading (server side). The module's item data is
 * generated verbatim from the approved pool artifacts by
 * scripts/build-ibc-module-data.mjs (provenance:
 * data/questions/ibc-module-manifest.json). The live bank files are
 * reached read-only through lib/questions' accessors — this module
 * never writes to them; banks change only through the LANDED-MANIFEST
 * path at deploy composition.
 */

export const IBC_POOLS: Record<IbcCert, Question[]> = {
  fi1: ibcFi1 as unknown as Question[],
  fi2: ibcFi2 as unknown as Question[],
};

export function ibcPool(cert: IbcCert, year?: 2021 | 2024): Question[] {
  if (year === 2024) return ibcBankForYear(cert, 2024);
  return IBC_POOLS[cert];
}

/**
 * The sim universe for a track: the track bank plus the module pool —
 * the pool items are the module's labeled view into the bank (brief
 * §3.7: pools are module views, not a second bank), deduplicated by id
 * so that when the pools land in the banks through the manifest path,
 * the universe is unchanged.
 */
export function simUniverse(cert: IbcCert): Question[] {
  const bank = bankFor(cert);
  const seen = new Set(bank.map((q) => q.id));
  return [...bank, ...IBC_POOLS[cert].filter((q) => !seen.has(q.id))];
}

/** The FI-II Timed Run's own universe today: the timed bank plus the pool. */
export function timedSimUniverse(): Question[] {
  const timed = timedBank();
  const seen = new Set(timed.map((q) => q.id));
  return [...timed, ...IBC_POOLS.fi2.filter((q) => !seen.has(q.id))];
}
