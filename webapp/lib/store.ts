import type { CertSlug, Entitlement, ExamEditions, MemberBaselines, OrderRecord, Profile } from "./types";
import { sanitizeBaselines, sanitizeExamEditions } from "./memberdata";
import { mergeEntitlements } from "./devsync"
import { editionYearOfSlug } from "./editions";;

/**
 * The Store interface is the seam between the app and its data. In production
 * (Supabase configured) the auth layer talks to Postgres tables shaped exactly
 * like this; in dev, DevLocalStore implements it over localStorage so every
 * flow genuinely works end-to-end with no accounts.
 */

export interface UserRecord {
  id: string;
  email: string;
  /** DEV ONLY: obfuscated password hash. Production auth is Supabase Auth —
   *  passwords never touch this codebase there. */
  passwordHash: string;
  createdAt: string;
}

export interface Store {
  createUser(
    email: string,
    password: string,
    displayName: string,
    targetCerts?: CertSlug[],
    interest?: string | null,
    examDate?: string | null,
    examEditions?: ExamEditions,
  ): Promise<UserRecord>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  verifyUser(email: string, password: string): Promise<UserRecord | null>;
  /** DEV ONLY password reset (the B3 flow's local stand-in for Supabase's
   *  reset email). Returns false when no such account exists. */
  setPassword(email: string, newPassword: string): Promise<boolean>;
  getProfile(userId: string): Promise<Profile | null>;
  updateProfile(
    userId: string,
    patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: ExamEditions;
    },
  ): Promise<Profile>;
  listEntitlements(userId: string): Promise<Entitlement[]>;
  grantEntitlement(
    userId: string,
    productSlug: string,
    source: Entitlement["source"],
    orderId?: string | null,
    termDays?: number | null,
  ): Promise<Entitlement>;
  recordOrder(order: OrderRecord): Promise<void>;
}

/** DEV ONLY stand-in hash (FNV-1a). Never a real credential store — production
 *  uses Supabase Auth; local dev accounts are throwaway by design. */
export function devHashPassword(password: string): string {
  let h = 0x811c9dc5;
  const salted = `pd-dev::${password}`;
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `fnv1a:${(h >>> 0).toString(16)}`;
}

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  return `${prefix}_${rand}`;
}

const LS_KEYS = {
  users: "pd_users",
  profiles: "pd_profiles",
  entitlements: "pd_entitlements",
  orders: "pd_orders",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full/blocked — dev flows degrade quietly
  }
}

/** Dev implementation backed by localStorage. Client-only. */
export class DevLocalStore implements Store {
  async createUser(
    email: string,
    password: string,
    displayName: string,
    targetCerts: CertSlug[] = [],
    interest: string | null = null,
    examDate: string | null = null,
    examEditions: ExamEditions = {},
  ): Promise<UserRecord> {
    const users = read<UserRecord[]>(LS_KEYS.users, []);
    const normalized = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalized)) {
      throw new Error("An account with that email already exists.");
    }
    const now = new Date().toISOString();
    const user: UserRecord = {
      id: newId("dev"),
      email: normalized,
      passwordHash: devHashPassword(password),
      createdAt: now,
    };
    users.push(user);
    write(LS_KEYS.users, users);

    const profiles = read<Record<string, Profile>>(LS_KEYS.profiles, {});
    profiles[user.id] = {
      id: user.id,
      email: normalized,
      displayName: displayName.trim(),
      targetCerts: [...targetCerts],
      interest,
      examDate: examDate || null,
      examEditions: sanitizeExamEditions(examEditions),
      baselines: {},
      createdAt: now,
      updatedAt: now,
    };
    write(LS_KEYS.profiles, profiles);
    return user;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const users = read<UserRecord[]>(LS_KEYS.users, []);
    return users.find((u) => u.email === email.trim().toLowerCase()) ?? null;
  }

  async verifyUser(email: string, password: string): Promise<UserRecord | null> {
    const user = await this.findUserByEmail(email);
    if (!user) return null;
    return user.passwordHash === devHashPassword(password) ? user : null;
  }

  async setPassword(email: string, newPassword: string): Promise<boolean> {
    const users = read<UserRecord[]>(LS_KEYS.users, []);
    const user = users.find((u) => u.email === email.trim().toLowerCase());
    if (!user) return false;
    user.passwordHash = devHashPassword(newPassword);
    write(LS_KEYS.users, users);
    return true;
  }

  async getProfile(userId: string): Promise<Profile | null> {
    const profiles = read<Record<string, Profile>>(LS_KEYS.profiles, {});
    const found = profiles[userId] ?? null;
    // Rows written before examDate / examEditions existed read back
    // without the fields.
    return found
      ? {
          ...found,
          examDate: found.examDate ?? null,
          examEditions: sanitizeExamEditions(found.examEditions),
          baselines: sanitizeBaselines(found.baselines),
        }
      : null;
  }

  async updateProfile(
    userId: string,
    patch: {
      displayName?: string;
      targetCerts?: CertSlug[];
      examDate?: string | null;
      examEditions?: ExamEditions;
      baselines?: MemberBaselines;
    },
  ): Promise<Profile> {
    const profiles = read<Record<string, Profile>>(LS_KEYS.profiles, {});
    const current = profiles[userId];
    if (!current) throw new Error("Profile not found.");
    const next: Profile = {
      ...current,
      displayName: patch.displayName !== undefined ? patch.displayName.trim() : current.displayName,
      targetCerts: patch.targetCerts ?? current.targetCerts,
      examDate: patch.examDate !== undefined ? patch.examDate : (current.examDate ?? null),
      examEditions:
        patch.examEditions !== undefined
          ? sanitizeExamEditions(patch.examEditions)
          : sanitizeExamEditions(current.examEditions),
      baselines:
        patch.baselines !== undefined
          ? sanitizeBaselines(patch.baselines)
          : sanitizeBaselines(current.baselines),
      updatedAt: new Date().toISOString(),
    };
    profiles[userId] = next;
    write(LS_KEYS.profiles, profiles);
    return next;
  }

  async listEntitlements(userId: string): Promise<Entitlement[]> {
    const all = read<Record<string, Entitlement[]>>(LS_KEYS.entitlements, {});
    return all[userId] ?? [];
  }

  /** DEV ONLY — persist rows adopted by the server→browser entitlement
   *  sync (lib/devsync.ts): rows granted server-side (webhook, owner
   *  comp) merge into this browser's store so the session — and the
   *  pd_ent cookie it mirrors — reflects the account's real grants.
   *  Idempotent by entitlement id; returns the merged list. */
  async importEntitlements(userId: string, rows: Entitlement[]): Promise<Entitlement[]> {
    const all = read<Record<string, Entitlement[]>>(LS_KEYS.entitlements, {});
    const merged = mergeEntitlements(all[userId] ?? [], rows, userId);
    if (merged !== (all[userId] ?? [])) {
      all[userId] = merged;
      write(LS_KEYS.entitlements, all);
    }
    return merged;
  }

  async grantEntitlement(
    userId: string,
    productSlug: string,
    source: Entitlement["source"],
    orderId: string | null = null,
    termDays: number | null = null,
  ): Promise<Entitlement> {
    const all = read<Record<string, Entitlement[]>>(LS_KEYS.entitlements, {});
    const now = new Date();
    const ent: Entitlement = {
      id: newId("ent"),
      userId,
      productSlug,
      source,
      orderId,
      editionYear: editionYearOfSlug(productSlug),
      startsAt: now.toISOString(),
      expiresAt: termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null,
    };
    all[userId] = [...(all[userId] ?? []), ent];
    write(LS_KEYS.entitlements, all);
    return ent;
  }

  async recordOrder(order: OrderRecord): Promise<void> {
    const orders = read<OrderRecord[]>(LS_KEYS.orders, []);
    orders.push(order);
    write(LS_KEYS.orders, orders);
  }

  /** DEV ONLY — account deletion, browser side: remove this device's copy
   *  of the user (credential row, profile, entitlements) and anonymize —
   *  not delete — their order rows, mirroring the server store's rules.
   *  Other users on the same browser are untouched. */
  async deleteUserData(userId: string): Promise<void> {
    const users = read<UserRecord[]>(LS_KEYS.users, []);
    write(LS_KEYS.users, users.filter((u) => u.id !== userId));
    const profiles = read<Record<string, Profile>>(LS_KEYS.profiles, {});
    delete profiles[userId];
    write(LS_KEYS.profiles, profiles);
    const entitlements = read<Record<string, Entitlement[]>>(LS_KEYS.entitlements, {});
    delete entitlements[userId];
    write(LS_KEYS.entitlements, entitlements);
    const orders = read<OrderRecord[]>(LS_KEYS.orders, []);
    for (const order of orders) {
      if (order.userId === userId) order.userId = null;
    }
    write(LS_KEYS.orders, orders);
  }
}
