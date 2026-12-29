import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { sanitizeExamEditions } from "./memberdata.js";
import { activeEntitlements, diagnosticSlugForEdition, isActive, ladderRung, plusDiscountFence, } from "./entitlements.js";
import { appendReconciliationEvent, ensureIssuedCodeFor, issueOnTermGrant, } from "./discount-codes.server.js";
import { coveringSlug } from "./library.js";
import { isCfiSaleFenced, productBySlug } from "./products.js";
import { BYOB_HELD_STATUS, byobPickCount, isByobSlug, validateByobPicks, } from "./byob.js";
import { devHashPassword, newId } from "./store.js";
import { supabaseConfigured } from "./auth.supabase.js";
import { entitlementFromRow, supabaseAdmin, supabaseAdminConfigured, } from "./supabase.server.js";
import { assignVoucherForGrant, grantKeyFor, releaseVoucherForOrder } from "./vouchers.server.js";
import { assignComponentCodeForGrant, releaseComponentCodesForOrder, } from "./component-codes.server.js";
// PD_DEVDB_DIR lets test batteries run against a per-run isolated store
// directory (harness hygiene, V-2 lineage); unset it resolves exactly as
// before — the server cwd (webapp/.devdb.json).
const DB_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb.json");
const EMPTY = { users: [], profiles: {}, entitlements: {}, orders: [], attempts: [], questionFlags: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [], grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [], getHiredRuns: [], getHiredLetters: [], getHiredInterviews: [], getHiredUnlocks: [], backgroundPackets: {}, exportRequests: [], plusRateLocks: [], crews: [], crewMembers: [], collections: [], collectionItems: [], applications: [], memberFiles: [], pilotStats: {}, pilotResponses: [] };
let cache = null;
/**
 * Fingerprint (sha256) of the exact file bytes the cache was loaded from
 * or last persisted as; NO_FILE when the committed state is "no file".
 * The cache is loaded once and never re-read, so without revalidation a
 * process whose file was replaced underneath it (a test battery
 * re-seeding, a second server on the same tree) keeps mutating and
 * reporting a state the file no longer holds — V-2: a lingering server
 * answered a deletion with 0/0/0 counters while its wholesale persist
 * made the disk look correct. The account-deletion path revalidates
 * against this fingerprint before it computes anything (see
 * refreshDevStoreIfFileChanged below and lib/account.server.ts).
 */
let cacheFingerprint = null;
const NO_FILE = "no-file";
function fingerprint(raw) {
    return raw === null ? NO_FILE : createHash("sha256").update(raw).digest("hex");
}
function freshEmpty() {
    return {
        users: [], profiles: {}, entitlements: {}, orders: [], attempts: [],
        questionFlags: [], runStates: [], gradeMarks: [], favorites: {}, memberDates: [],
        grants: [], careerResumes: {}, careerReviews: [], practiceApplications: [],
        getHiredRuns: [], getHiredLetters: [], getHiredInterviews: [], getHiredUnlocks: [],
        backgroundPackets: {}, exportRequests: [], plusRateLocks: [],
        crews: [], crewMembers: [], collections: [], collectionItems: [], applications: [], memberFiles: [],
        pilotStats: {}, pilotResponses: [],
    };
}
function parseDb(raw) {
    const parsed = JSON.parse(raw);
    // Shape-coerce: valid JSON with wrong-shaped fields (hand-edited file,
    // older format) must degrade to empty collections, not crash handlers
    // with "x.find is not a function" on the next request.
    return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        profiles: typeof parsed.profiles === "object" && parsed.profiles !== null ? parsed.profiles : {},
        entitlements: typeof parsed.entitlements === "object" && parsed.entitlements !== null
            ? parsed.entitlements
            : {},
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        questionFlags: Array.isArray(parsed.questionFlags) ? parsed.questionFlags : [],
        runStates: Array.isArray(parsed.runStates) ? parsed.runStates : [],
        gradeMarks: Array.isArray(parsed.gradeMarks) ? parsed.gradeMarks : [],
        favorites: typeof parsed.favorites === "object" && parsed.favorites !== null ? parsed.favorites : {},
        memberDates: Array.isArray(parsed.memberDates) ? parsed.memberDates : [],
        grants: Array.isArray(parsed.grants) ? parsed.grants : [],
        careerResumes: typeof parsed.careerResumes === "object" && parsed.careerResumes !== null
            ? parsed.careerResumes
            : {},
        careerReviews: Array.isArray(parsed.careerReviews) ? parsed.careerReviews : [],
        practiceApplications: Array.isArray(parsed.practiceApplications)
            ? parsed.practiceApplications
            : [],
        getHiredRuns: Array.isArray(parsed.getHiredRuns) ? parsed.getHiredRuns : [],
        getHiredLetters: Array.isArray(parsed.getHiredLetters) ? parsed.getHiredLetters : [],
        getHiredInterviews: Array.isArray(parsed.getHiredInterviews) ? parsed.getHiredInterviews : [],
        getHiredUnlocks: Array.isArray(parsed.getHiredUnlocks) ? parsed.getHiredUnlocks : [],
        backgroundPackets: typeof parsed.backgroundPackets === "object" && parsed.backgroundPackets !== null
            ? parsed.backgroundPackets
            : {},
        exportRequests: Array.isArray(parsed.exportRequests) ? parsed.exportRequests : [],
        plusRateLocks: Array.isArray(parsed.plusRateLocks) ? parsed.plusRateLocks : [],
        crews: Array.isArray(parsed.crews) ? parsed.crews : [],
        crewMembers: Array.isArray(parsed.crewMembers) ? parsed.crewMembers : [],
        collections: Array.isArray(parsed.collections) ? parsed.collections : [],
        collectionItems: Array.isArray(parsed.collectionItems) ? parsed.collectionItems : [],
        applications: Array.isArray(parsed.applications) ? parsed.applications : [],
        memberFiles: Array.isArray(parsed.memberFiles) ? parsed.memberFiles : [],
        pilotStats: typeof parsed.pilotStats === "object" && parsed.pilotStats !== null ? parsed.pilotStats : {},
        pilotResponses: Array.isArray(parsed.pilotResponses) ? parsed.pilotResponses : [],
    };
}
/**
 * The in-flight first load, memoized (double-mint fix pass, Oct 19,
 * 2026). Every store discipline in this file — claimGradeMark,
 * consumeGetHiredUnlock, grantProfileUnlockIfAbsent — is stated as
 * "ONE synchronous section AFTER the store load", which presupposes
 * there is exactly ONE loaded store object in this process. Without
 * memoization that presupposition failed at cold start: N concurrent
 * first-touch requests each saw `cache === null`, each read and
 * parsed the file into its OWN DbShape, and mutations (and persists)
 * landed on divergent copies — one request could mint a row into a
 * copy another request's access count never saw. Memoizing the
 * in-flight promise makes every concurrent caller await the SAME
 * parse and share the SAME cache object, so the synchronous-section
 * guarantees actually hold from the very first request.
 */
let loadPromise = null;
async function load() {
    if (cache)
        return cache;
    if (!loadPromise) {
        loadPromise = (async () => {
            try {
                const raw = await fs.readFile(DB_PATH, "utf8");
                cache = parseDb(raw);
                cacheFingerprint = fingerprint(raw);
            }
            catch {
                cache = { ...EMPTY };
                cacheFingerprint = fingerprint(null);
            }
            return cache;
        })();
    }
    return loadPromise;
}
async function persist() {
    if (!cache)
        return;
    const raw = JSON.stringify(cache, null, 1);
    try {
        await fs.writeFile(DB_PATH, raw, "utf8");
        cacheFingerprint = fingerprint(raw);
    }
    catch {
        // read-only filesystem etc. — dev store degrades to in-memory
    }
}
/**
 * Revalidate the in-memory cache against the committed file: if the
 * file's bytes differ from what this cache was loaded from / persisted
 * as, the file wins and the cache is reloaded from it. Called at the
 * start of account deletion (lib/account.server.ts) so the deletion —
 * and the outcome counters tallied from its mutations — always
 * describes the committed state, never a stale process-local copy.
 * A torn read (a concurrent persist mid-write) keeps the existing
 * cache; the next revalidation retries.
 */
export async function refreshDevStoreIfFileChanged() {
    if (!cache) {
        await load();
        return;
    }
    let raw = null;
    try {
        raw = await fs.readFile(DB_PATH, "utf8");
    }
    catch {
        raw = null; // missing/unreadable file IS the committed "no file" state
    }
    if (fingerprint(raw) === cacheFingerprint)
        return;
    if (raw === null) {
        cache = freshEmpty();
        cacheFingerprint = fingerprint(null);
        return;
    }
    try {
        cache = parseDb(raw);
        cacheFingerprint = fingerprint(raw);
    }
    catch {
        // torn read — keep the cache; do not destroy state on a guess
    }
}
export class DevFileStore {
    async createUser(email, password, displayName, targetCerts = [], interest = null, examDate = null, examEditions = {}) {
        const db = await load();
        const normalized = email.trim().toLowerCase();
        const existing = db.users.find((u) => u.email === normalized);
        if (existing)
            return existing; // mirror registration is idempotent
        const now = new Date().toISOString();
        const user = {
            id: newId("srv"),
            email: normalized,
            passwordHash: devHashPassword(password),
            createdAt: now,
        };
        db.users.push(user);
        db.profiles[user.id] = {
            id: user.id,
            email: normalized,
            displayName: displayName.trim(),
            targetCerts: [...targetCerts],
            interest,
            examDate: examDate || null,
            examEditions: sanitizeExamEditions(examEditions),
            createdAt: now,
            updatedAt: now,
        };
        await persist();
        return user;
    }
    async findUserByEmail(email) {
        const db = await load();
        return db.users.find((u) => u.email === email.trim().toLowerCase()) ?? null;
    }
    async verifyUser(email, password) {
        const user = await this.findUserByEmail(email);
        if (!user)
            return null;
        return user.passwordHash === devHashPassword(password) ? user : null;
    }
    async setPassword(email, newPassword) {
        const db = await load();
        const user = db.users.find((u) => u.email === email.trim().toLowerCase());
        if (!user)
            return false;
        user.passwordHash = devHashPassword(newPassword);
        await persist();
        return true;
    }
    /** Professional record (0025): return the profile row for this id,
     *  creating a minimal one when the dev session's id has none (the
     *  browser-local dev id and the /api/dev/register mirror id are
     *  different rows for one person — story/goal saves keyed by the
     *  session id must not fail for want of the mirror's row). */
    async ensureProfile(userId, email) {
        const db = await load();
        const found = db.profiles[userId];
        if (found)
            return found;
        const now = new Date().toISOString();
        const profile = {
            id: userId,
            email: email.trim().toLowerCase(),
            displayName: "",
            targetCerts: [],
            interest: null,
            examDate: null,
            examEditions: {},
            createdAt: now,
            updatedAt: now,
        };
        db.profiles[userId] = profile;
        await persist();
        return profile;
    }
    async getProfile(userId) {
        const db = await load();
        const found = db.profiles[userId] ?? null;
        return found
            ? {
                ...found,
                examDate: found.examDate ?? null,
                examEditions: sanitizeExamEditions(found.examEditions),
            }
            : null;
    }
    async updateProfile(userId, patch) {
        const db = await load();
        const current = db.profiles[userId];
        if (!current)
            throw new Error("Profile not found.");
        const next = {
            ...current,
            displayName: patch.displayName !== undefined ? patch.displayName.trim() : current.displayName,
            targetCerts: patch.targetCerts ?? current.targetCerts,
            examDate: patch.examDate !== undefined ? patch.examDate : (current.examDate ?? null),
            examEditions: patch.examEditions !== undefined
                ? sanitizeExamEditions(patch.examEditions)
                : sanitizeExamEditions(current.examEditions),
            interest: patch.interest !== undefined ? patch.interest : current.interest,
            storyStarted: patch.storyStarted !== undefined ? patch.storyStarted : (current.storyStarted ?? null),
            storyNow: patch.storyNow !== undefined ? patch.storyNow : (current.storyNow ?? null),
            storyHeaded: patch.storyHeaded !== undefined ? patch.storyHeaded : (current.storyHeaded ?? null),
            storyWhy: patch.storyWhy !== undefined ? patch.storyWhy : (current.storyWhy ?? null),
            serviceType: patch.serviceType !== undefined ? patch.serviceType : (current.serviceType ?? null),
            serviceYearsBand: patch.serviceYearsBand !== undefined ? patch.serviceYearsBand : (current.serviceYearsBand ?? null),
            goalType: patch.goalType !== undefined ? patch.goalType : (current.goalType ?? null),
            goalCert: patch.goalCert !== undefined ? patch.goalCert : (current.goalCert ?? null),
            goalStatement: patch.goalStatement !== undefined ? patch.goalStatement : (current.goalStatement ?? null),
            goalDate: patch.goalDate !== undefined ? patch.goalDate : (current.goalDate ?? null),
            goalState: patch.goalState !== undefined ? patch.goalState : (current.goalState ?? null),
            updatedAt: new Date().toISOString(),
        };
        db.profiles[userId] = next;
        await persist();
        return next;
    }
    /** Persist one graded run (the dev face of public.attempts). Newest last;
     *  readers sort. Answers detail lives in the GradeResult review the
     *  client already received — the dev store keeps the diagnostic row,
     *  which is what the profile displays. */
    async recordAttempt(userId, result, durationSeconds = null, tag = null) {
        const db = await load();
        const record = {
            id: newId("att"),
            userId,
            cert: result.cert,
            mode: result.mode,
            total: result.total,
            correct: result.correct,
            pct: result.pct,
            scaledScore: result.scaledScore,
            domainScores: result.domains,
            bookSplit: result.bookSplit,
            createdAt: new Date().toISOString(),
            durationSeconds,
            // Bureau Console Stage 1: the F-1 tag from the one seam
            // (lib/attempts.server.ts). Null = untagged history posture.
            entitlementSource: tag?.source ?? null,
            seatId: tag?.seatId ?? null,
            orgId: tag?.orgId ?? null,
            orderRef: tag?.orderRef ?? null,
        };
        db.attempts.push(record);
        await persist();
        return record;
    }
    /* Rank 8 — library favorites + member dates (migration 0009's dev
     * faces). Favorites are catalog keys (validated at the route);
     * member dates are the member's own career dates. Both are
     * owner-keyed here exactly as the Postgres tables are. */
    async listFavorites(userId) {
        const db = await load();
        const keys = db.favorites[userId];
        return Array.isArray(keys) ? [...keys] : [];
    }
    async addFavorite(userId, itemKey) {
        const db = await load();
        const keys = Array.isArray(db.favorites[userId]) ? db.favorites[userId] : [];
        if (!keys.includes(itemKey))
            keys.push(itemKey);
        db.favorites[userId] = keys;
        await persist();
        return [...keys];
    }
    async removeFavorite(userId, itemKey) {
        const db = await load();
        const keys = (Array.isArray(db.favorites[userId]) ? db.favorites[userId] : []).filter((k) => k !== itemKey);
        db.favorites[userId] = keys;
        await persist();
        return [...keys];
    }
    async listMemberDates(userId) {
        const db = await load();
        return db.memberDates
            .filter((d) => d.userId === userId)
            .map(({ id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey }) => ({
            id,
            name,
            kind,
            date,
            issuer: issuer ?? null,
            credentialNumber: credentialNumber ?? null,
            issuedDate: issuedDate ?? null,
            credentialKey: credentialKey ?? null,
        }))
            .sort((a, b) => a.date.localeCompare(b.date));
    }
    async addMemberDate(userId, input) {
        const db = await load();
        const record = {
            id: newId("mdate"),
            userId,
            name: input.name,
            kind: input.kind,
            date: input.date,
            issuer: input.issuer ?? null,
            credentialNumber: input.credentialNumber ?? null,
            issuedDate: input.issuedDate ?? null,
            credentialKey: input.credentialKey ?? null,
        };
        db.memberDates.push(record);
        await persist();
        const { id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey } = record;
        return { id, name, kind, date, issuer, credentialNumber, issuedDate, credentialKey };
    }
    /* Professional record applications (migration 0025's dev face).
     * Owner-keyed row operations; authorization is the caller's id
     * from the session, never a payload id. */
    async listApplications(userId) {
        const db = await load();
        return db.applications
            .filter((a) => a.userId === userId)
            .map(({ userId: _owner, ...entry }) => entry)
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    async addApplication(userId, input) {
        const db = await load();
        const now = new Date().toISOString();
        const record = {
            id: newId("mapp"),
            userId,
            ...input,
            createdAt: now,
            updatedAt: now,
        };
        db.applications.push(record);
        await persist();
        const { userId: _owner, ...entry } = record;
        return entry;
    }
    async updateApplication(userId, id, input) {
        const db = await load();
        const found = db.applications.find((a) => a.userId === userId && a.id === id);
        if (!found)
            return null;
        Object.assign(found, input, { updatedAt: new Date().toISOString() });
        await persist();
        const { userId: _owner, ...entry } = found;
        return entry;
    }
    async deleteApplication(userId, id) {
        const db = await load();
        const before = db.applications.length;
        db.applications = db.applications.filter((a) => !(a.userId === userId && a.id === id));
        const removed = db.applications.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    /* Professional record files (migration 0028's dev face) — the
     * metadata half of the ingestion seam in lib/member-files.server.ts.
     * The seam owns the bytes; these rows are the dev bucket's listing.
     * Owner-keyed exactly as the Postgres table is. */
    async listMemberFiles(userId) {
        const db = await load();
        return db.memberFiles
            .filter((f) => f.userId === userId)
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    async addMemberFile(record) {
        const db = await load();
        db.memberFiles.push(record);
        await persist();
        const { userId: _owner, storagePath: _path, ...entry } = record;
        return entry;
    }
    async deleteMemberFile(userId, id) {
        const db = await load();
        const found = db.memberFiles.find((f) => f.userId === userId && f.id === id) ?? null;
        if (!found)
            return null;
        db.memberFiles = db.memberFiles.filter((f) => f !== found);
        await persist();
        return found;
    }
    async deleteMemberFilesByKind(userId, kind) {
        const db = await load();
        const removed = db.memberFiles.filter((f) => f.userId === userId && f.kind === kind);
        if (removed.length) {
            db.memberFiles = db.memberFiles.filter((f) => !(f.userId === userId && f.kind === kind));
            await persist();
        }
        return removed;
    }
    /** Deletes only a row the caller owns — an id from another account
     *  is indistinguishable from a missing one. */
    async deleteMemberDate(userId, id) {
        const db = await load();
        const before = db.memberDates.length;
        db.memberDates = db.memberDates.filter((d) => !(d.userId === userId && d.id === id));
        const removed = db.memberDates.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    /* Crew-shared collections (FORK-3; migration 0022's dev faces).
     * Crews + memberships are written ONLY by the seat-activation
     * helper (lib/collections.server.ts activateCrewSeat) — the dev
     * face of the runbook grant moment. Collections CRUD is keyed by
     * crew membership at the route/server layer, never by payload ids
     * alone; these store methods are dumb row operations, and every
     * authorization verdict lives in lib/collections.server.ts. */
    async listCrews() {
        const db = await load();
        return [...db.crews];
    }
    async getCrewByOrderId(sourceOrderId) {
        const db = await load();
        return db.crews.find((c) => c.sourceOrderId === sourceOrderId) ?? null;
    }
    async getCrew(crewId) {
        const db = await load();
        return db.crews.find((c) => c.id === crewId) ?? null;
    }
    async createCrew(record) {
        const db = await load();
        db.crews.push(record);
        await persist();
        return record;
    }
    async listCrewMembers(crewId) {
        const db = await load();
        return crewId ? db.crewMembers.filter((m) => m.crewId === crewId) : [...db.crewMembers];
    }
    async addCrewMember(record) {
        const db = await load();
        const i = db.crewMembers.findIndex((m) => m.crewId === record.crewId && m.userId === record.userId);
        if (i >= 0)
            db.crewMembers[i] = { ...db.crewMembers[i], ...record };
        else
            db.crewMembers.push(record);
        await persist();
        return record;
    }
    async removeCrewMember(crewId, userId) {
        const db = await load();
        const before = db.crewMembers.length;
        db.crewMembers = db.crewMembers.filter((m) => !(m.crewId === crewId && m.userId === userId));
        const removed = db.crewMembers.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    async listCollections(crewId) {
        const db = await load();
        return crewId ? db.collections.filter((c) => c.crewId === crewId) : [...db.collections];
    }
    async getCollection(id) {
        const db = await load();
        return db.collections.find((c) => c.id === id) ?? null;
    }
    async createCollection(record) {
        const db = await load();
        db.collections.push(record);
        await persist();
        return record;
    }
    async updateCollection(id, patch) {
        const db = await load();
        const found = db.collections.find((c) => c.id === id);
        if (!found)
            return null;
        if (patch.title !== undefined)
            found.title = patch.title;
        found.updatedAt = new Date().toISOString();
        await persist();
        return found;
    }
    async deleteCollection(id) {
        const db = await load();
        const before = db.collections.length;
        db.collections = db.collections.filter((c) => c.id !== id);
        db.collectionItems = db.collectionItems.filter((i) => i.collectionId !== id);
        const removed = db.collections.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    async listCollectionItems(collectionId) {
        const db = await load();
        return db.collectionItems
            .filter((i) => i.collectionId === collectionId)
            .sort((a, b) => a.sort - b.sort || a.createdAt.localeCompare(b.createdAt));
    }
    async getCollectionItem(id) {
        const db = await load();
        return db.collectionItems.find((i) => i.id === id) ?? null;
    }
    async addCollectionItem(record) {
        const db = await load();
        db.collectionItems.push(record);
        await persist();
        return record;
    }
    async updateCollectionItem(id, patch) {
        const db = await load();
        const found = db.collectionItems.find((i) => i.id === id);
        if (!found)
            return null;
        if (patch.note !== undefined)
            found.note = patch.note;
        found.updatedAt = new Date().toISOString();
        await persist();
        return found;
    }
    async removeCollectionItem(id) {
        const db = await load();
        const before = db.collectionItems.length;
        db.collectionItems = db.collectionItems.filter((i) => i.id !== id);
        const removed = db.collectionItems.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    /* Career tools (migration 0017's dev faces) — the member's private
     * resume document, saved reviews, and practice-application
     * submissions. Owner-keyed; the caller's id comes from the session,
     * never from a payload. Document text is never logged here. */
    async getCareerResume(userId) {
        const db = await load();
        return db.careerResumes[userId] ?? null;
    }
    async saveCareerResume(record) {
        const db = await load();
        db.careerResumes[record.userId] = record;
        await persist();
    }
    async deleteCareerResume(userId) {
        const db = await load();
        if (!db.careerResumes[userId])
            return false;
        delete db.careerResumes[userId];
        await persist();
        return true;
    }
    /* Background Packet Builder (migration 0019's dev face) — the
     * member's real personal-history packet document. Owner-keyed; the
     * caller's id comes from the session, never from a payload. Packet
     * text is never logged here. */
    async getBackgroundPacket(userId) {
        const db = await load();
        return db.backgroundPackets[userId] ?? null;
    }
    async saveBackgroundPacket(record) {
        const db = await load();
        db.backgroundPackets[record.userId] = record;
        await persist();
    }
    async deleteBackgroundPacket(userId) {
        const db = await load();
        if (!db.backgroundPackets[userId])
            return false;
        delete db.backgroundPackets[userId];
        await persist();
        return true;
    }
    /* Own-data export requests (migration 0021's dev face) — request
     * records only (who + when + status), never a data payload.
     * Owner-keyed; the caller's id comes from the session. */
    async addExportRequest(record) {
        const db = await load();
        db.exportRequests.push(record);
        await persist();
    }
    async latestExportRequest(userId) {
        const db = await load();
        const mine = db.exportRequests.filter((r) => r.userId === userId);
        return mine.length ? mine[mine.length - 1] : null;
    }
    async addCareerReview(record) {
        const db = await load();
        db.careerReviews.push(record);
        await persist();
    }
    async listCareerReviews(userId) {
        const db = await load();
        return db.careerReviews
            .filter((r) => r.userId === userId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    async addPracticeSubmission(record) {
        const db = await load();
        db.practiceApplications.push(record);
        await persist();
    }
    async listPracticeSubmissions(userId) {
        const db = await load();
        return db.practiceApplications
            .filter((r) => r.userId === userId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    /* Get Hired (migration 0018's dev faces) — PRACTICE runs, letters,
     * interviews, and consumable unlock tokens. Owner-keyed; the
     * caller's id comes from the session, never from a payload.
     * Document text is never logged here. */
    /** Terminal statuses (0018's partial-unique-index predicate,
     *  restated locally — this module cannot value-import the seam's
     *  constant without a runtime cycle): a run in any OTHER status
     *  holds the member's one live slot. */
    static GH_TERMINAL = new Set([
        "screened_out",
        "completed",
        "abandoned",
    ]);
    /** Insert a run, enforcing the one-live-run rule INSIDE the
     *  mutation: after `load()` resolves, the slot check and the push
     *  run in one synchronous section (the claimGradeMark pattern), so
     *  two in-flight creates in this process cannot both take the slot.
     *  Returns null when the slot is held — the dev face of the
     *  production index rejecting the insert. */
    async createGetHiredRun(record) {
        const db = await load();
        if (!DevFileStore.GH_TERMINAL.has(record.status)) {
            const held = db.getHiredRuns.some((r) => r.userId === record.userId && !DevFileStore.GH_TERMINAL.has(r.status));
            if (held)
                return null;
        }
        db.getHiredRuns.push(record);
        await persist();
        return record;
    }
    async getGetHiredRun(userId, runId) {
        const db = await load();
        return db.getHiredRuns.find((r) => r.userId === userId && r.id === runId) ?? null;
    }
    async listGetHiredRuns(userId) {
        const db = await load();
        return db.getHiredRuns
            .filter((r) => r.userId === userId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    /** Patch only a row the caller owns — an id from another account is
     *  indistinguishable from a missing one. The seam supplies the
     *  whitelisted patch + its updatedAt stamp. */
    async updateGetHiredRun(userId, runId, patch) {
        const db = await load();
        const i = db.getHiredRuns.findIndex((r) => r.userId === userId && r.id === runId);
        if (i < 0)
            return null;
        const next = { ...db.getHiredRuns[i], ...patch, id: runId, userId };
        db.getHiredRuns[i] = next;
        await persist();
        return next;
    }
    /** RT-01/RT-07 — win a run's step claim (the dev face of
     *  claimRunStep in lib/gethired.server.ts): after `load()` resolves,
     *  the claim check and the stamp run in ONE synchronous section
     *  with no await between them (the claimGradeMark pattern), so two
     *  in-flight submits/resumes in this process cannot both win. A
     *  claim is winnable when unset, or when it is older than
     *  `staleBefore` (a crashed winner whose step never completed —
     *  the caller has already checked completion). Returns true when
     *  THIS call stamped the claim. */
    async claimGetHiredRun(userId, runId, field, stamp, staleBefore) {
        const db = await load();
        const run = db.getHiredRuns.find((r) => r.userId === userId && r.id === runId);
        if (!run)
            return false;
        const held = run[field];
        if (held && held > staleBefore)
            return false; // a fresh claim is held
        run[field] = stamp;
        await persist();
        return true;
    }
    /** Release a claim only when the stamp on the run is still the
     *  caller's own (a re-claimed run is never cleared by its previous
     *  holder). */
    async releaseGetHiredRunClaim(userId, runId, field, stamp) {
        const db = await load();
        const run = db.getHiredRuns.find((r) => r.userId === userId && r.id === runId);
        if (run && run[field] === stamp) {
            run[field] = undefined;
            await persist();
        }
    }
    async addGetHiredLetter(record) {
        const db = await load();
        db.getHiredLetters.push(record);
        await persist();
    }
    async listGetHiredLetters(userId, runId) {
        const db = await load();
        return db.getHiredLetters
            .filter((l) => l.userId === userId && (runId === undefined || l.runId === runId))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    /** Stamp a letter read, keeping the FIRST read time (re-opening a
     *  letter is normal reading). True when the letter is the caller's,
     *  read now or read before; false when it isn't theirs / doesn't
     *  exist. */
    async markGetHiredLetterRead(userId, letterId, readAt) {
        const db = await load();
        const letter = db.getHiredLetters.find((l) => l.userId === userId && l.id === letterId);
        if (!letter)
            return false;
        if (!letter.readAt) {
            letter.readAt = readAt;
            await persist();
        }
        return true;
    }
    async saveGetHiredInterview(record) {
        const db = await load();
        const i = db.getHiredInterviews.findIndex((r) => r.id === record.id);
        if (i >= 0)
            db.getHiredInterviews[i] = record;
        else
            db.getHiredInterviews.push(record);
        await persist();
    }
    async getGetHiredInterview(userId, runId) {
        const db = await load();
        return (db.getHiredInterviews
            .filter((r) => r.userId === userId && r.runId === runId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null);
    }
    async getGetHiredInterviewById(userId, id) {
        const db = await load();
        return db.getHiredInterviews.find((r) => r.userId === userId && r.id === id) ?? null;
    }
    async addGetHiredUnlock(record) {
        const db = await load();
        db.getHiredUnlocks.push(record);
        await persist();
    }
    /** Insert a "profile"-source unlock ONLY if no profile row for the
     *  user exists in ANY state (unspent, consumed, or revoked — the
     *  row's existence is the once-per-account marker for the profile-
     *  completion Passport Tag, Addendum B §B1.4). The dev face of
     *  migration 0020's partial unique index: after `load()` resolves,
     *  the existence check and the push run in ONE synchronous section
     *  with no await between them (the claimGradeMark pattern), so two
     *  in-flight grants in this process cannot both pass the check —
     *  exactly one caller inserts. Returns true when THIS call inserted
     *  (the caller minted the tag), false when a profile row was
     *  already there (the caller lost the race or the tag was earned
     *  earlier — either way the tag is earned, never granted twice). */
    async grantProfileUnlockIfAbsent(record) {
        // Scoped to the profile source by contract (coordinator ruling,
        // Oct 19, 2026): a caller handing this another source gets a
        // refusal, never silently wrong once-per-account semantics.
        if (record.source !== "profile")
            return false;
        const db = await load();
        if (db.getHiredUnlocks.some((t) => t.userId === record.userId && t.source === "profile")) {
            return false;
        }
        db.getHiredUnlocks.push(record);
        await persist();
        return true;
    }
    async listGetHiredUnlocks(userId) {
        const db = await load();
        return db.getHiredUnlocks
            .filter((t) => t.userId === userId)
            .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt));
    }
    /** Spend the caller's OLDEST unspent token on a run — one mutation
     *  under the store's load-once discipline: after `load()` resolves,
     *  the find-unspent and the stamp run in one synchronous section
     *  with no await between them (the claimGradeMark pattern), so two
     *  in-flight consumes in this process can never pick the same
     *  token. A spent token is never selected again (the filter is
     *  consumedAt-absent), which is what makes consume idempotent: a
     *  retried consume spends the NEXT token or none — it can never
     *  double-spend the one already stamped with a run. */
    async consumeGetHiredUnlock(userId, runId, consumedAt) {
        const db = await load();
        const token = db.getHiredUnlocks
            .filter((t) => t.userId === userId &&
            // Loop sources ONLY (wave 2c + profile tag, Addendum B §B1):
            // an ai_review token can never pay for a run — it buys one
            // deep review, nothing else. "profile" pays for a run like
            // run_pack / grant (GH_LOOP_SOURCES in lib/gethired.server.ts
            // is the canonical list; this filter is its dev-store face).
            (t.source === "run_pack" || t.source === "grant" || t.source === "profile") &&
            !t.consumedAt &&
            !t.revokedAt &&
            !t.frozenAt)
            .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt))[0];
        if (!token)
            return null;
        token.consumedRunId = runId;
        token.consumedAt = consumedAt;
        await persist();
        return token;
    }
    /** Spend the caller's OLDEST unspent AI-review token on a run —
     *  the dev face of consumeReviewToken in lib/gethired.server.ts
     *  (coordinator wiring, wave 2c). Same synchronous-section
     *  discipline as consumeGetHiredUnlock: after `load()` resolves,
     *  the find-unspent and the stamp run in one synchronous section
     *  with no await between them, so two in-flight consumes in this
     *  process can never pick the same token. The filter is scoped to
     *  source "ai_review" ONLY — a loop token (run_pack / grant) can
     *  never be spent here, exactly as a review token can never be
     *  spent there. A spent token is never selected again, which is
     *  what makes the consume idempotent. */
    async consumeGetHiredReviewToken(userId, runId, consumedAt) {
        const db = await load();
        const token = db.getHiredUnlocks
            .filter((t) => t.userId === userId &&
            t.source === "ai_review" &&
            !t.consumedAt &&
            !t.revokedAt &&
            !t.frozenAt)
            .sort((a, b) => a.grantedAt.localeCompare(b.grantedAt))[0];
        if (!token)
            return null;
        token.consumedRunId = runId;
        token.consumedAt = consumedAt;
        await persist();
        return token;
    }
    /** Revoke every UNSPENT, unrevoked token of ONE source (wave 2c —
     *  the dev face of revokeUnspentUnlocks in lib/gethired.server.ts,
     *  the zero-use Run Pack refund mechanics). One synchronous section
     *  after load(), the consume pattern: the filter requires consumedAt
     *  AND revokedAt absent, so a spent token can never be revoked here
     *  and no other source is touched. Returns the count revoked. */
    async revokeGetHiredUnlocks(userId, source, revokedAt, purchaseId) {
        const db = await load();
        let revoked = 0;
        for (const t of db.getHiredUnlocks) {
            if (t.userId === userId &&
                t.source === source &&
                // ORDER grain (RT-04 re-attack): when a purchase id is given,
                // only rows minted for THAT order match — legacy rows (no
                // purchaseId) and other orders' rows are never revoked here.
                (purchaseId === undefined || t.purchaseId === purchaseId) &&
                !t.consumedAt &&
                !t.revokedAt) {
                // RT-10: revocation supersedes a dispute freeze — a frozen
                // unspent row revokes here, and its freeze stamp clears in
                // the same mutation.
                t.revokedAt = revokedAt;
                t.frozenAt = undefined;
                revoked++;
            }
        }
        if (revoked > 0)
            await persist();
        return revoked;
    }
    /** RT-10 — freeze every UNSPENT, unrevoked, unfrozen pack-sourced
     *  token (run_pack + ai_review) — the dev face of
     *  freezeUnspentPackTokens in lib/gethired.server.ts. One
     *  synchronous section after load(), the consume pattern. There is
     *  deliberately no unfreeze here: unfreezing is a human/admin act
     *  (Eric's), never automated in v1. Returns the count frozen. */
    async freezeGetHiredUnlocks(userId, frozenAt, purchaseId) {
        const db = await load();
        let frozen = 0;
        for (const t of db.getHiredUnlocks) {
            if (t.userId === userId &&
                (t.source === "run_pack" || t.source === "ai_review") &&
                // ORDER grain (RT-04 re-attack): when a purchase id is given,
                // only that order's rows freeze — legacy rows (no
                // purchaseId) and other orders' rows are never frozen here.
                (purchaseId === undefined || t.purchaseId === purchaseId) &&
                !t.consumedAt &&
                !t.revokedAt &&
                !t.frozenAt) {
                t.frozenAt = frozenAt;
                frozen++;
            }
        }
        if (frozen > 0)
            await persist();
        return frozen;
    }
    async recordQuestionFlag(userId, questionId, note) {
        const db = await load();
        const record = {
            id: newId("flg"),
            userId,
            questionId,
            note,
            createdAt: new Date().toISOString(),
        };
        db.questionFlags.push(record);
        await persist();
        return record;
    }
    async listQuestionFlags() {
        const db = await load();
        return db.questionFlags;
    }
    async listAttempts(userId) {
        const db = await load();
        return db.attempts
            .filter((a) => a.userId === userId)
            // Rows written before migration 0009's dev face have no
            // durationSeconds field at all — normalize to null (unmeasured),
            // never to a manufactured number.
            .map((a) => ({ ...a, durationSeconds: a.durationSeconds ?? null }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    /** In-progress paid-run state (RR-L15-02; the dev face of
     *  public.exam_run_state). One row per (user, cert, mode): a new
     *  save replaces the old — there is only ever one live run per
     *  surface per member. */
    async getRunState(userId, cert, mode) {
        const db = await load();
        return (db.runStates.find((r) => r.userId === userId && r.cert === cert && r.mode === mode) ?? null);
    }
    async saveRunState(record) {
        const db = await load();
        const i = db.runStates.findIndex((r) => r.userId === record.userId && r.cert === record.cert && r.mode === record.mode);
        if (i >= 0)
            db.runStates[i] = record;
        else
            db.runStates.push(record);
        await persist();
        return record;
    }
    async clearRunState(userId, cert, mode) {
        const db = await load();
        const before = db.runStates.length;
        db.runStates = db.runStates.filter((r) => !(r.userId === userId && r.cert === cert && r.mode === mode));
        const removed = db.runStates.length !== before;
        if (removed)
            await persist();
        return removed;
    }
    /** RC-1 durable grade marks: the recorded result for one submission
     *  identity, if this account has already graded under it (see
     *  GradeMarkRecord). Independent of the run record by design — a
     *  consumed, deleted, or never-saved run leaves its mark intact. */
    async getGradeMark(userId, submissionId) {
        const db = await load();
        return (db.gradeMarks.find((m) => m.userId === userId && m.submissionId === submissionId) ?? null);
    }
    /** Upsert by (userId, submissionId): the first grade of a submission
     *  writes its mark; the grade route never calls this for a duplicate,
     *  so a re-write could only restate the same recorded result. */
    async recordGradeMark(record) {
        const db = await load();
        const i = db.gradeMarks.findIndex((m) => m.userId === record.userId && m.submissionId === record.submissionId);
        if (i >= 0)
            db.gradeMarks[i] = record;
        else
            db.gradeMarks.push(record);
        await persist();
    }
    /** Atomic insert-if-absent claim for F-D1. After `load()` resolves,
     *  the existence check and insertion run in one synchronous section,
     *  so two in-flight requests in this process cannot both win. The
     *  winner persists the completed grade result before the route is
     *  allowed to record its one attempt; a loser observes the row and
     *  reads the winner's result back instead. */
    async claimGradeMark(record) {
        const db = await load();
        if (db.gradeMarks.some((m) => m.userId === record.userId && m.submissionId === record.submissionId)) {
            return false;
        }
        db.gradeMarks.push(record);
        await persist();
        return true;
    }
    /** EMT pilot items (seat ruling, Oct 27, 2026; migration 0050's
     *  dev face): record one graded run's pilot responses — one row
     *  per PRESENTED pilot (answered or not), keyed by the item's
     *  TRUE pool id — and accumulate the per-item stat in the same
     *  write, mirroring the production trigger's semantics exactly:
     *  presented +1 always, answered +1 when a choice was submitted,
     *  correct +1 when the answer was right. Called once per graded
     *  run, by the grade route's claim winner only (the same call
     *  that records the attempt), so a retried submission can never
     *  double-count a response. */
    async recordPilotResponses(userId, scoredPct, entries) {
        if (entries.length === 0)
            return;
        const db = await load();
        const now = new Date().toISOString();
        for (const e of entries) {
            db.pilotResponses.push({
                questionId: e.questionId,
                userId,
                scoredPct,
                chosen: e.chosen,
                correct: e.correct,
                createdAt: now,
            });
            const stat = db.pilotStats[e.questionId] ?? {
                presented: 0,
                answered: 0,
                correct: 0,
                updatedAt: now,
            };
            stat.presented += 1;
            if (e.chosen !== null)
                stat.answered += 1;
            if (e.correct)
                stat.correct += 1;
            stat.updatedAt = now;
            db.pilotStats[e.questionId] = stat;
        }
        await persist();
    }
    /** The accumulated pilot evidence, keyed by true pool id — the
     *  promotion read (evidence first; Eric's accuracy pass gates the
     *  act). Returns the live map; callers must not mutate it. */
    async getPilotStats() {
        const db = await load();
        return db.pilotStats;
    }
    async listEntitlements(userId) {
        const db = await load();
        return db.entitlements[userId] ?? [];
    }
    /** Rewrite every entitlement row's expiry for a user (dev face).
     *  Exists for the reviewer-comp program: its proof compresses the
     *  7-day term by moving a profile's rows into the past so the real
     *  lapse path (isActive honoring expiresAt) is what closes the
     *  surfaces — and as the ops tool for correcting a term. Returns the
     *  number of rows rewritten. */
    async setEntitlementsExpiry(userId, expiresAt) {
        const db = await load();
        const rows = db.entitlements[userId] ?? [];
        for (const e of rows)
            e.expiresAt = expiresAt;
        await persist();
        return rows.length;
    }
    async grantEntitlement(userId, productSlug, source, orderId = null, termDays = null) {
        const db = await load();
        const now = new Date();
        const ent = {
            id: newId("ent"),
            userId,
            productSlug,
            source,
            orderId,
            startsAt: now.toISOString(),
            expiresAt: termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null,
        };
        db.entitlements[userId] = [...(db.entitlements[userId] ?? []), ent];
        await persist();
        return ent;
    }
    /** Bureau Stage 2 (Oct 27, 2026): expire every row a seat's
     *  occupancy granted — keyed by (user, order) so a move/leave/
     *  revoke ends exactly the seat grant and nothing personal.
     *  Returns the number of rows expired. */
    /** Every entitlement row in the dev store, all users (the §F
     *  reconciliation census on the dev face). */
    async listAllEntitlements() {
        const db = await load();
        return Object.values(db.entitlements).flat();
    }
    async expireEntitlementsForOrder(userId, orderId) {
        const db = await load();
        const now = new Date().toISOString();
        let n = 0;
        for (const e of db.entitlements[userId] ?? []) {
            if (e.orderId === orderId && e.source === "admin" && (!e.expiresAt || e.expiresAt > now)) {
                e.expiresAt = now;
                n++;
            }
        }
        if (n > 0)
            await persist();
        return n;
    }
    async recordOrder(order) {
        const db = await load();
        if (!db.orders.some((o) => o.id === order.id))
            db.orders.push(order);
        await persist();
    }
    /** Append an ops grant record (see GrantRecord). Grant records are
     *  business audit rows — appended once per grant run, never rewritten
     *  by a re-run (an idempotent re-run appends its own record showing
     *  zero slugs granted, which is what makes the trail auditable). */
    async recordGrant(record) {
        const db = await load();
        db.grants.push(record);
        await persist();
    }
    async listGrants() {
        const db = await load();
        return [...db.grants];
    }
}
/**
 * Account deletion, phase 1 (read-only): resolve the full id set for a dev
 * account. The browser session id and the webhook mirror id are DIFFERENT
 * rows for the same person — deleting only one would leave the other's
 * profile, entitlements, and attempts behind to resurrect on re-register.
 */
export async function collectDevDeletionTargets(user) {
    const db = await load();
    const ids = new Set([user.id]);
    // EVERY row carrying this email — find() alone returns the session row
    // itself when it was written first, and the mirror survives to be
    // "re-registered" back into existence (account-deletion audit catch).
    const normalized = user.email.trim().toLowerCase();
    for (const u of db.users) {
        if (u.email === normalized)
            ids.add(u.id);
    }
    const grantKeys = [];
    for (const id of ids) {
        for (const e of db.entitlements[id] ?? [])
            grantKeys.push(grantKeyFor(e));
    }
    return { userIds: [...ids], grantKeys };
}
/**
 * Account deletion, phase 2 (the mutation): remove the user rows,
 * profiles, entitlements, and attempts for every id in the set, and
 * anonymize — never delete — their order rows. Runs only after the
 * voucher and tutor stores have done their parts (lib/account.server.ts).
 */
export async function applyDevDeletion(userIds) {
    const db = await load();
    const ids = new Set(userIds);
    const usersBefore = db.users.length;
    db.users = db.users.filter((u) => !ids.has(u.id));
    for (const id of ids) {
        delete db.profiles[id];
        delete db.entitlements[id];
    }
    const attemptsBefore = db.attempts.length;
    db.attempts = db.attempts.filter((a) => !ids.has(a.userId));
    const runStatesBefore = db.runStates.length;
    db.runStates = db.runStates.filter((r) => !ids.has(r.userId));
    const gradeMarksBefore = db.gradeMarks.length;
    db.gradeMarks = db.gradeMarks.filter((m) => !ids.has(m.userId));
    let favoritesRemoved = 0;
    for (const id of ids) {
        favoritesRemoved += (db.favorites[id] ?? []).length;
        delete db.favorites[id];
    }
    const memberDatesBefore = db.memberDates.length;
    db.memberDates = db.memberDates.filter((d) => !ids.has(d.userId));
    const questionFlagsBefore = db.questionFlags.length;
    db.questionFlags = db.questionFlags.filter((f) => !ids.has(f.userId));
    let careerResumesRemoved = 0;
    for (const id of ids) {
        if (db.careerResumes[id])
            careerResumesRemoved++;
        delete db.careerResumes[id];
    }
    const careerReviewsBefore = db.careerReviews.length;
    db.careerReviews = db.careerReviews.filter((r) => !ids.has(r.userId));
    const practiceApplicationsBefore = db.practiceApplications.length;
    db.practiceApplications = db.practiceApplications.filter((r) => !ids.has(r.userId));
    const getHiredRunsBefore = db.getHiredRuns.length;
    db.getHiredRuns = db.getHiredRuns.filter((r) => !ids.has(r.userId));
    const getHiredLettersBefore = db.getHiredLetters.length;
    db.getHiredLetters = db.getHiredLetters.filter((r) => !ids.has(r.userId));
    const getHiredInterviewsBefore = db.getHiredInterviews.length;
    db.getHiredInterviews = db.getHiredInterviews.filter((r) => !ids.has(r.userId));
    const getHiredUnlocksBefore = db.getHiredUnlocks.length;
    db.getHiredUnlocks = db.getHiredUnlocks.filter((r) => !ids.has(r.userId));
    let backgroundPacketsRemoved = 0;
    for (const id of ids) {
        if (db.backgroundPackets[id])
            backgroundPacketsRemoved++;
        delete db.backgroundPackets[id];
    }
    const exportRequestsBefore = db.exportRequests.length;
    db.exportRequests = db.exportRequests.filter((r) => !ids.has(r.userId));
    const applicationsBefore = db.applications.length;
    db.applications = db.applications.filter((a) => !ids.has(a.userId));
    const memberFilesBefore = db.memberFiles.length;
    db.memberFiles = db.memberFiles.filter((f) => !ids.has(f.userId));
    const crewMembershipsBefore = db.crewMembers.length;
    db.crewMembers = db.crewMembers.filter((m) => !ids.has(m.userId));
    const ownCollectionIds = new Set(db.collections.filter((c) => ids.has(c.createdBy)).map((c) => c.id));
    const collectionsBefore = db.collections.length;
    db.collections = db.collections.filter((c) => !ownCollectionIds.has(c.id));
    const collectionItemsBefore = db.collectionItems.length;
    db.collectionItems = db.collectionItems.filter((i) => !ownCollectionIds.has(i.collectionId) && !ids.has(i.addedBy));
    for (const crew of db.crews) {
        if (crew.buyerUserId && ids.has(crew.buyerUserId))
            crew.buyerUserId = null;
    }
    let ordersAnonymized = 0;
    for (const order of db.orders) {
        if (order.userId && ids.has(order.userId)) {
            order.userId = null;
            // A healed order (A3) carries the buyer email for claim matching;
            // anonymization detaches the buyer fully, or a future account with
            // the same email could claim a deleted account's purchase.
            order.userEmail = null;
            ordersAnonymized++;
        }
    }
    // Ops grant records follow the orders rule: the audit row survives,
    // the person is detached (id + email nulled) — a grant record must
    // never become a path back to a deleted account's identity.
    for (const grant of db.grants) {
        if (grant.userId && ids.has(grant.userId)) {
            grant.userId = null;
            grant.email = null;
        }
    }
    await persist();
    return {
        usersRemoved: usersBefore - db.users.length,
        attemptsRemoved: attemptsBefore - db.attempts.length,
        runStatesRemoved: runStatesBefore - db.runStates.length,
        gradeMarksRemoved: gradeMarksBefore - db.gradeMarks.length,
        favoritesRemoved,
        memberDatesRemoved: memberDatesBefore - db.memberDates.length,
        questionFlagsRemoved: questionFlagsBefore - db.questionFlags.length,
        careerResumesRemoved,
        careerReviewsRemoved: careerReviewsBefore - db.careerReviews.length,
        practiceApplicationsRemoved: practiceApplicationsBefore - db.practiceApplications.length,
        getHiredRunsRemoved: getHiredRunsBefore - db.getHiredRuns.length,
        getHiredLettersRemoved: getHiredLettersBefore - db.getHiredLetters.length,
        getHiredInterviewsRemoved: getHiredInterviewsBefore - db.getHiredInterviews.length,
        getHiredUnlocksRemoved: getHiredUnlocksBefore - db.getHiredUnlocks.length,
        backgroundPacketsRemoved,
        exportRequestsRemoved: exportRequestsBefore - db.exportRequests.length,
        crewMembershipsRemoved: crewMembershipsBefore - db.crewMembers.length,
        collectionsRemoved: collectionsBefore - db.collections.length,
        collectionItemsRemoved: collectionItemsBefore - db.collectionItems.length,
        applicationsRemoved: applicationsBefore - db.applications.length,
        memberFilesRemoved: memberFilesBefore - db.memberFiles.length,
        ordersAnonymized,
    };
}
/**
 * Hunt #4 H4-02 — the grant path's ladder fence (the backstop behind the
 * buy surface's purchaseGate). Seven SKUs are priced for guide owners
 * (lib/entitlements.ts LADDER_RUNGS); a purchase grant for one of them is
 * honored ONLY when the buyer's account actively holds the prerequisite,
 * directly or through a covering bundle. A refused grant writes NOTHING
 * to entitlements and records the paid order on the buyer's own account
 * with this status — deliberately NOT the unmatched shape, so the A3
 * claim-heal can never launder it into a grant later, and deliberately
 * sticky per order: an LS redelivery changes nothing. Reconciliation is
 * a human act with a paper trail: verify the buyer completed the ladder,
 * then grant by hand — or refund under the Refund Ops Runbook.
 */
export const LADDER_HELD_STATUS = "held_ladder_prerequisite";
/**
 * The PLUS10 fence's held statuses (Discount & Group-Seat Integrity
 * Audit, Oct 20, 2026 — plusDiscountFence, lib/entitlements.ts). A
 * PLUS-priced order is recorded under one of these and grants NOTHING
 * when the buyer doesn't actively hold PLUS (the member price paid by
 * a non-member — the discount code is a public bearer string), or when
 * the discount would push the term's cumulative PLUS10 savings past
 * the term price (the adopted per-term cap). Same convention as the
 * ladder hold: sticky, visible in every order listing, reconciled by
 * a human — grant by hand or refund. Distinct statuses so the hold
 * reasons never blur in the ledger.
 */
export const PLUS_HELD_STATUS = "held_plus_membership";
export const PLUS_CAP_HELD_STATUS = "held_plus_savings_cap";
/**
 * The discount-binding hold (PLUS10 pool & binding register design
 * §3.3, Oct 26, 2026): an order that redeemed a discount code bound
 * to a DIFFERENT account — or a pooled code that was never issued to
 * anyone — is recorded under this status on the buyer's account and
 * grants NOTHING. Lemon Squeezy cannot reject an unbound-but-valid
 * code, so this hold is the enforcement: the code is burned in the
 * register (lib/discount-codes.server.ts), the legitimate holder is
 * re-issued automatically, and the order sits for the human act
 * (grant by hand, or refund under the universal refund law) — no
 * auto-grant, no auto-refund, no timeout release, exactly like the
 * ladder and PLUS10 holds. The status is deliberately NOT in
 * HEALABLE_STATUSES, so the claim-heal can never launder it.
 */
export const DISCOUNT_BINDING_HELD_STATUS = "held_discount_binding";
/**
 * The CFI pre-re-base hold (Review 002 Decision 1 — NO CFI SALE
 * BEFORE THE FLIP, Oct 26, 2026). A paid order for a CFI packet can
 * only arrive if a checkout link escaped the tree's fences (the buy
 * surface mints none — lib/checkout.ts; gifts refuse the packets —
 * lib/gifts.ts): it is recorded under this status and grants
 * NOTHING, in the held family convention — sticky per order, never
 * in HEALABLE_STATUSES, so neither a redelivery nor the A3
 * claim-heal can launder it into a grant. Reconciliation differs
 * from the other holds in one ruled way: before the flip the facts
 * can never check out (the sale itself is barred), so the human act
 * is a REFUND under the universal refund law; only after the flip
 * may a held order be granted by hand instead.
 */
export const CFI_HELD_STATUS = "held_cfi_prerebase";
/** True when `productSlug` may be granted to an account holding these
 *  entitlements: always for non-ladder products; for a ladder rung, only
 *  when the prerequisite is actively held (directly or via a cover). */
export function ladderPrerequisiteHeld(entitlements, productSlug) {
    const rung = ladderRung(productSlug);
    if (!rung)
        return true;
    const owned = new Set(activeEntitlements(entitlements).map((e) => e.productSlug));
    return coveringSlug(rung.prerequisite, owned) !== null;
}
/** The OrderRecord gift object for a grant call, or undefined for
 *  an ordinary purchase (the field stays absent, never null, on
 *  non-gift rows). */
function giftRecordOf(input) {
    if (!input.gift)
        return undefined;
    return {
        recipientName: input.gift.recipientName,
        recipientEmail: input.userEmail.trim().toLowerCase(),
        purchaserEmail: input.gift.purchaserEmail,
    };
}
/** The Supabase raw gift keys for a grant call (merged into the
 *  order row's raw beside the via/user_email keys). */
function giftRawOf(input) {
    if (!input.gift)
        return {};
    return {
        gift: true,
        recipient_name: input.gift.recipientName,
        recipient_email: input.userEmail.trim().toLowerCase(),
        purchaser_email: input.gift.purchaserEmail,
    };
}
/** The OrderRecord discount object for a grant call, or undefined
 *  when the order's redemption was not an unknown code (the field
 *  stays absent on ordinary rows). */
function discountRecordOf(input) {
    if (!input.discount)
        return undefined;
    return { code: input.discount.code, boundEmail: null, state: "unknown_code" };
}
/** The Supabase raw discount keys for a grant call. */
function discountRawOf(input) {
    if (!input.discount)
        return {};
    return { discount_code: input.discount.code, discount_state: "unknown_code" };
}
/** The BYOB verdict for a grant call: non-null only when the
 *  purchased product is a BYOB tier. The grant faces branch on it —
 *  ok → provision the components; not ok → hold the order. Re-run
 *  at every write point (validation is pure; a stored or handed-in
 *  list is never trusted on its own say-so). */
function byobVerdictOf(input) {
    if (!isByobSlug(input.productSlug))
        return null;
    return validateByobPicks(input.byobPicks ?? [], input.productSlug);
}
/** The OrderRecord BYOB object for a grant call, or undefined when
 *  the order is not BYOB or its pick did not validate (the field
 *  stays absent on held rows — an unvalidated pick is recorded as
 *  the raw claim in raw / the hold log, never in this shape). */
function byobRecordOf(input) {
    const verdict = byobVerdictOf(input);
    if (!verdict || !verdict.ok)
        return undefined;
    return { picks: verdict.picks };
}
/** The OrderRecord BYOB-held claim for a grant call, or undefined
 *  when the order is not BYOB or its pick validated (the field
 *  stays absent on ordinary and granted rows). The dev-face twin of
 *  byobRawOf's held branch: the failure class + detail + the raw
 *  pick string ride the row, so a dev reconciliation reads the same
 *  claim the Supabase raw carries (provisioning verify F-1 — the
 *  dev held rows originally recorded none of it). */
function byobHeldRecordOf(input) {
    const verdict = byobVerdictOf(input);
    if (!verdict || verdict.ok)
        return undefined;
    return {
        reason: verdict.reason,
        detail: verdict.detail,
        picksRaw: input.byobPicksRaw ?? null,
    };
}
/** The Supabase raw BYOB keys for a grant call: the validated pick
 *  list on granted/unmatched rows (the claim-heal reads it back);
 *  on held rows the reason + the raw claim instead. */
function byobRawOf(input) {
    const verdict = byobVerdictOf(input);
    if (!verdict)
        return {};
    if (verdict.ok)
        return { byob_picks: verdict.picks };
    return {
        byob_held: verdict.reason,
        byob_picks_raw: input.byobPicksRaw ?? null,
    };
}
/**
 * Issuance at the PLUS term grant (the ruled trigger — register
 * design §4, adopted Oct 26, 2026): after a plus_term entitlement
 * lands, the account draws its one live PLUS10 code from the pool.
 * The register call is fail-soft BY LAW (an empty pool or a register
 * failure never fails the term grant — the draw retries at the
 * member's next sign-in); this wrapper additionally swallows any
 * throw so no grant path can ever be broken by it.
 */
async function afterTermGrant(input, userId) {
    if (productBySlug(input.productSlug)?.kind !== "plus_term")
        return;
    try {
        await issueOnTermGrant({
            userId,
            email: input.userEmail,
            productSlug: input.productSlug,
        });
    }
    catch (e) {
        console.error(`[discount-codes] issuance hook threw for order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — grant stands.`);
    }
}
/**
 * Webhook entry point: grant a purchased product to the buyer. Dispatches on
 * mode — Postgres (service role) in production, the dev JSON store locally.
 * Returns the entitlement, or null when the buyer could not be resolved
 * (the order is still recorded for reconciliation where the schema allows).
 */
export async function grantForOrder(input) {
    if (supabaseConfigured())
        return grantForOrderSupabase(input);
    return grantForOrderDev(input);
}
export async function grantDiagnosticEnrollment(input) {
    if (supabaseConfigured())
        return grantDiagnosticEnrollmentSupabase(input);
    return grantDiagnosticEnrollmentDev(input);
}
async function grantDiagnosticEnrollmentDev(input) {
    const slug = diagnosticSlugForEdition(input.edition);
    const store = new DevFileStore();
    const db = await load();
    const byId = db.users.find((u) => u.id === input.userId) ?? null;
    const user = byId ?? (await store.findUserByEmail(input.userEmail.trim().toLowerCase()));
    if (!user) {
        console.error(`[diagnostic-grant] no dev account for ${input.userEmail} — enrolment NOT granted`);
        return null;
    }
    const now = new Date();
    const existing = (await store.listEntitlements(user.id)).find((e) => e.productSlug === slug && isActive(e, now));
    if (existing)
        return existing;
    const ent = await store.grantEntitlement(user.id, slug, input.orderRef ? "purchase" : "admin", input.orderRef, null);
    if (!input.orderRef) {
        const grant = {
            id: newId("grant"),
            kind: "owner-comp",
            userId: user.id,
            email: user.email,
            grantedBy: input.grantedBy,
            grantedAt: now.toISOString(),
            slugsGranted: [slug],
            slugsAlreadyActive: [],
        };
        await store.recordGrant(grant);
    }
    return ent;
}
async function grantDiagnosticEnrollmentSupabase(input) {
    if (!supabaseAdminConfigured()) {
        console.error(`[diagnostic-grant] SUPABASE_SERVICE_ROLE_KEY unset — cannot write the enrolment for ${input.userEmail}`);
        return null;
    }
    const slug = diagnosticSlugForEdition(input.edition);
    const admin = supabaseAdmin();
    const email = input.userEmail.trim().toLowerCase();
    let userId = null;
    const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
    if (byId.data)
        userId = byId.data.id;
    if (!userId) {
        const byEmail = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
        if (byEmail.data)
            userId = byEmail.data.id;
    }
    if (!userId) {
        console.error(`[diagnostic-grant] no account for ${email} — enrolment NOT granted (pilot seats issue to named accounts; nothing written)`);
        return null;
    }
    const now = new Date();
    const priorRows = await admin.from("entitlements").select("*").eq("user_id", userId);
    const prior = (priorRows.data ?? [])
        .map((row) => entitlementFromRow(row))
        .find((e) => e.productSlug === slug && isActive(e, now));
    if (prior)
        return prior;
    const entRes = await admin
        .from("entitlements")
        .insert({
        user_id: userId,
        product_slug: slug,
        source: input.orderRef ? "purchase" : "admin",
        order_id: input.orderRef,
        starts_at: now.toISOString(),
        expires_at: null,
    })
        .select("*")
        .single();
    if (entRes.error) {
        console.error(`[diagnostic-grant] entitlement insert failed for ${email}: ${entRes.error.message}`);
        return null;
    }
    if (!input.orderRef) {
        const grantRes = await admin.from("ops_grants").insert({
            user_id: userId,
            email,
            source: "owner-comp",
            granted_by: input.grantedBy,
            slugs_granted: [slug],
            slugs_already_active: [],
        });
        if (grantRes.error) {
            console.error(`[diagnostic-grant] ops_grants insert failed for ${email}: ${grantRes.error.message}`);
        }
    }
    return entitlementFromRow(entRes.data);
}
/**
 * GIFT HOLDS (the narrow gift exception, Oct 24, 2026): a gift order
 * the webhook refuses BEFORE the grant path — recipient fence,
 * full-price fence, non-giftable product — is recorded under its
 * held status and grants NOTHING, following the held family
 * convention (ladder / PLUS10): the row is the reconciliation
 * record, a human grants by hand when the facts check out or
 * refunds under the universal refund law. The row's status is
 * deliberately NOT healable (HEALABLE_STATUSES is paid/active), so
 * the A3 claim-heal can never launder a held gift into a grant.
 * Idempotent per order id: a redelivery of a held gift changes
 * nothing.
 */
export async function recordGiftHold(input) {
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured()) {
            console.error(`[webhook] gift hold for order ${input.orderId} could not be recorded — service key unset`);
            return;
        }
        const admin = supabaseAdmin();
        const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
        if (existing.data)
            return;
        const { error } = await admin.from("orders").insert({
            id: input.orderId,
            user_id: null,
            product_slug: input.productSlug,
            amount_cents: input.amountCents,
            status: input.status,
            raw: {
                user_email: input.recipientEmail || input.purchaserEmail,
                via: "lemonsqueezy",
                gift: true,
                gift_hold: input.status,
                recipient_name: input.recipientName,
                recipient_email: input.recipientEmail,
                purchaser_email: input.purchaserEmail,
                purchaser_user_id: input.purchaserUserId,
            },
        });
        if (error)
            console.error(`[webhook] gift hold insert failed for ${input.orderId}: ${error.message}`);
        return;
    }
    const store = new DevFileStore();
    await store.recordOrder({
        id: input.orderId,
        userId: null,
        userEmail: input.recipientEmail || input.purchaserEmail,
        productSlug: input.productSlug,
        amountCents: input.amountCents,
        status: input.status,
        gift: {
            recipientName: input.recipientName,
            recipientEmail: input.recipientEmail,
            purchaserEmail: input.purchaserEmail,
        },
        createdAt: new Date().toISOString(),
    });
}
/**
 * BYOB PICK HOLDS (fulfillment/provisioning design, Oct 27, 2026 —
 * lib/byob.ts carries the pick law): a BYOB order whose pick cannot
 * be read or fails validation is recorded under held_byob_pick and
 * grants NOTHING, in the held family convention — the row is the
 * reconciliation record (the raw claim rides it, so the human works
 * from what the checkout actually carried), and the status is
 * deliberately NOT in HEALABLE_STATUSES, so neither a redelivery nor
 * the A3 claim-heal can launder it into a grant. The human act:
 * the buyer names the picks → grant by hand; otherwise refund under
 * the universal refund law. Idempotent per order id: a redelivery
 * of a held BYOB order changes nothing (the webhook answers it as
 * the hold it is, before the grant path is ever reached).
 * buyerEmail names the account the grant WOULD have been born in —
 * the buyer, or the gift recipient for a gift order (whose
 * purchaser is recorded in the gift block, as on every gift row).
 */
export async function recordByobHold(input) {
    const email = input.buyerEmail.trim().toLowerCase();
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured()) {
            console.error(`[webhook] byob hold for order ${input.orderId} could not be recorded — service key unset`);
            return;
        }
        const admin = supabaseAdmin();
        const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
        if (existing.data)
            return;
        const { error } = await admin.from("orders").insert({
            id: input.orderId,
            user_id: input.buyerUserId,
            product_slug: input.productSlug,
            amount_cents: input.amountCents,
            status: BYOB_HELD_STATUS,
            raw: {
                user_email: email,
                via: "lemonsqueezy",
                byob_held: input.reason,
                byob_picks_raw: input.picksRaw,
                ...(input.gift
                    ? {
                        gift: true,
                        recipient_name: input.gift.recipientName,
                        recipient_email: email,
                        purchaser_email: input.gift.purchaserEmail,
                    }
                    : {}),
            },
        });
        if (error)
            console.error(`[webhook] byob hold insert failed for ${input.orderId}: ${error.message}`);
        return;
    }
    const store = new DevFileStore();
    await store.recordOrder({
        id: input.orderId,
        userId: input.buyerUserId,
        userEmail: email,
        productSlug: input.productSlug,
        amountCents: input.amountCents,
        status: BYOB_HELD_STATUS,
        // Verify F-1 cure: the dev row carries the same claim the
        // Supabase insert writes into raw (class + raw pick string),
        // plus the detail — the reconciler works from the claim on
        // either face.
        byobHeld: {
            reason: input.reason,
            detail: input.detail,
            picksRaw: input.picksRaw,
        },
        gift: input.gift
            ? {
                recipientName: input.gift.recipientName,
                recipientEmail: email,
                purchaserEmail: input.gift.purchaserEmail,
            }
            : undefined,
        createdAt: new Date().toISOString(),
    });
}
/**
 * DISCOUNT-BINDING HOLDS (register design §3.3, Oct 26, 2026): an
 * order whose redeemed discount code was bound to a different
 * account — or was still pooled, never issued — is recorded on the
 * BUYER's account under held_discount_binding and grants NOTHING.
 * The register burn + the holder's automatic re-issue happen in
 * lib/discount-codes.server.ts; this row is the order-side record
 * the human reconciliation act works from. That act is
 * closeDiscountBindingHold (below): grant by hand moves this row
 * to its granted state, a refund closure moves it to "refunded",
 * and the register appends reconciled_grant / reconciled_refund at
 * the act (audit S-4 cure, Oct 26, 2026). Idempotent per order id:
 * a redelivery changes nothing.
 * buyerUserId is null when the buyer resolves to no account (the
 * row still records, unmatched-shaped but NOT healable — its status
 * is outside HEALABLE_STATUSES by design).
 */
export async function recordDiscountBindingHold(input) {
    const email = input.buyerEmail.trim().toLowerCase();
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured()) {
            console.error(`[webhook] discount-binding hold for order ${input.orderId} could not be recorded — service key unset`);
            return;
        }
        const admin = supabaseAdmin();
        const existing = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
        if (existing.data)
            return;
        const { error } = await admin.from("orders").insert({
            id: input.orderId,
            user_id: input.buyerUserId,
            product_slug: input.productSlug,
            amount_cents: input.amountCents,
            status: DISCOUNT_BINDING_HELD_STATUS,
            raw: {
                user_email: email,
                via: "lemonsqueezy",
                discount_hold: DISCOUNT_BINDING_HELD_STATUS,
                discount_code: input.code,
                discount_bound_email: input.boundEmail,
            },
        });
        if (error)
            console.error(`[webhook] discount-binding hold insert failed for ${input.orderId}: ${error.message}`);
        return;
    }
    const store = new DevFileStore();
    await store.recordOrder({
        id: input.orderId,
        userId: input.buyerUserId,
        userEmail: email,
        productSlug: input.productSlug,
        amountCents: input.amountCents,
        status: DISCOUNT_BINDING_HELD_STATUS,
        discount: { code: input.code, boundEmail: input.boundEmail, state: "held_binding" },
        createdAt: new Date().toISOString(),
    });
}
/** The recorded status of one order row, or null when no row
 *  exists (the webhook's redelivery handling reads this to tell an
 *  already-held order apart from an already-granted one). */
export async function orderStatusFor(orderId) {
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return null;
        const { data, error } = await supabaseAdmin()
            .from("orders")
            .select("status")
            .eq("id", orderId)
            .limit(1)
            .maybeSingle();
        if (error) {
            console.error(`[store] order status read failed for ${orderId}: ${error.message}`);
            return null;
        }
        return data ? String(data.status ?? "") : null;
    }
    const db = await load();
    return db.orders.find((o) => o.id === orderId)?.status ?? null;
}
/**
 * HOLD CLOSURE — the human reconciliation act for a
 * held_discount_binding order (register design §3.3; audit S-4
 * cure, Oct 26, 2026). This is the ONLY code path that closes such
 * a hold, it runs only when an operator invokes it (the dev ops
 * face in dev; a service-role ops act at the sitting), and there
 * is NO automated caller — no webhook arm, cron, or heal path
 * reaches it. Closure remains Eric's act; this function is its
 * paper trail:
 *   - action "grant" (grant by hand): the entitlement is granted
 *     to the BUYER's account through the same low-level writers
 *     the claim-heal uses (the fences are deliberately NOT re-run
 *     — the human verified the facts; that judgment is the act),
 *     the order row moves OFF held_discount_binding to its granted
 *     state ("paid"), the register appends `reconciled_grant`,
 *     and the buyer's code position is regularized (§3.3: a fresh
 *     draw if they hold an active PLUS term with none live).
 *   - action "refund": the refund itself is Eric's act in LS
 *     under the universal refund law; this records its estate
 *     half — the order row moves to "refunded" (any entitlement
 *     carrying the order id is expired, mirroring revoke tier 1;
 *     a held order granted none) and the register appends
 *     `reconciled_refund`. When the LS refund instead arrives as
 *     order_refunded first, revokeForOrder flips the row and the
 *     webhook appends the same event — both doors land in the
 *     same place, idempotently.
 * Idempotent: closing an already-closed hold appends nothing and
 * grants nothing twice (the register's reconciliation event is
 * the once-only marker, checked before any write).
 */
export async function closeDiscountBindingHold(input) {
    // The register event is the once-only closure marker: if this
    // order's hold already closed (either door), nothing re-fires.
    const status = await orderStatusFor(input.orderId);
    if (status === null)
        return { closed: false, reason: "order_not_found" };
    if (status !== DISCOUNT_BINDING_HELD_STATUS) {
        // Not (or no longer) a held row. A row already sitting in the
        // action's target state (paid / refunded) may still owe its
        // register event — or may already carry it, which is the
        // idempotent re-close answer. appendReconciliationEvent is
        // itself idempotent and hold-gated (it appends nothing for an
        // order that was never a binding hold), so consulting it here
        // is a safe completion, never a spurious trail.
        const target = input.action === "grant" ? "paid" : "refunded";
        if (status === target) {
            const rec = await appendReconciliationEvent({
                orderId: input.orderId,
                outcome: input.action,
                actor: input.actor,
            });
            if (rec.recorded || rec.already)
                return { closed: true, already: true };
            return { closed: false, reason: rec.reason ?? "not_a_binding_hold" };
        }
        return { closed: false, reason: "not_held" };
    }
    if (input.action === "refund") {
        // Expire anything carrying this order id (a held order granted
        // nothing, so this is belt-and-braces parity with revokeForOrder
        // tier 1), then move the row and append the register event.
        if (supabaseConfigured()) {
            if (!supabaseAdminConfigured())
                return { closed: false, reason: "service_key_unset" };
            const admin = supabaseAdmin();
            const nowIso = new Date().toISOString();
            await admin
                .from("entitlements")
                .update({ expires_at: nowIso })
                .eq("order_id", input.orderId)
                .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
            const rowRes = await admin.from("orders").select("raw").eq("id", input.orderId).maybeSingle();
            const raw = rowRes.data?.raw && typeof rowRes.data.raw === "object" && !Array.isArray(rowRes.data.raw)
                ? { ...rowRes.data.raw }
                : {};
            const upd = await admin
                .from("orders")
                .update({
                status: "refunded",
                raw: { ...raw, discount_hold_closed: "refund", discount_closed_by: input.actor, discount_closed_at: nowIso },
            })
                .eq("id", input.orderId);
            if (upd.error)
                return { closed: false, reason: `order_update_failed: ${upd.error.message}` };
        }
        else {
            const db = await load();
            const order = db.orders.find((o) => o.id === input.orderId);
            if (!order)
                return { closed: false, reason: "order_not_found" };
            const nowIso = new Date().toISOString();
            for (const list of Object.values(db.entitlements)) {
                for (const e of list)
                    if (e.orderId === input.orderId && !e.expiresAt)
                        e.expiresAt = nowIso;
            }
            order.status = "refunded";
            if (order.discount)
                order.discount = { ...order.discount, state: "reconciled_refund" };
            await persist();
        }
        const rec = await appendReconciliationEvent({
            orderId: input.orderId,
            outcome: "refund",
            actor: input.actor,
        });
        return rec.recorded || rec.already
            ? { closed: true, already: rec.already }
            : { closed: false, reason: rec.reason ?? "register_event_failed" };
    }
    // action "grant" — grant by hand to the buyer of record.
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return { closed: false, reason: "service_key_unset" };
        const admin = supabaseAdmin();
        const rowRes = await admin
            .from("orders")
            .select("id, user_id, product_slug, amount_cents, raw")
            .eq("id", input.orderId)
            .maybeSingle();
        if (rowRes.error || !rowRes.data)
            return { closed: false, reason: "order_not_found" };
        const row = rowRes.data;
        if (!row.product_slug)
            return { closed: false, reason: "order_has_no_product" };
        const raw = row.raw && typeof row.raw === "object" && !Array.isArray(row.raw)
            ? { ...row.raw }
            : {};
        const buyerEmail = typeof raw.user_email === "string" ? raw.user_email : "";
        let userId = row.user_id;
        if (!userId && buyerEmail) {
            const byEmail = await admin.from("profiles").select("id").eq("email", buyerEmail).maybeSingle();
            if (byEmail.data)
                userId = String(byEmail.data.id);
        }
        if (!userId)
            return { closed: false, reason: "buyer_unresolved" };
        // Never double-grant: an entitlement already carrying this
        // order id means the grant half already landed.
        const priorEnt = await admin
            .from("entitlements")
            .select("id")
            .eq("order_id", input.orderId)
            .limit(1)
            .maybeSingle();
        const now = new Date();
        let grantedUserId = userId;
        if (!priorEnt.data) {
            const entRes = await admin
                .from("entitlements")
                .insert({
                user_id: userId,
                product_slug: row.product_slug,
                source: "purchase",
                order_id: input.orderId,
                starts_at: now.toISOString(),
                expires_at: (() => {
                    const days = termDaysForSlug(row.product_slug);
                    return days ? new Date(now.getTime() + days * 86_400_000).toISOString() : null;
                })(),
            })
                .select("*")
                .single();
            if (entRes.error)
                return { closed: false, reason: `grant_failed: ${entRes.error.message}` };
            const granted = entitlementFromRow(entRes.data);
            grantedUserId = granted.userId;
            await assignVoucherForGrant(userId, granted);
            await assignComponentCodeForGrant(userId, granted);
        }
        const upd = await admin
            .from("orders")
            .update({
            status: "paid",
            user_id: userId,
            raw: { ...raw, discount_hold_closed: "grant", discount_closed_by: input.actor, discount_closed_at: now.toISOString() },
        })
            .eq("id", input.orderId);
        if (upd.error)
            return { closed: false, reason: `order_update_failed: ${upd.error.message}` };
        const rec = await appendReconciliationEvent({
            orderId: input.orderId,
            outcome: "grant",
            actor: input.actor,
        });
        if (!rec.recorded && !rec.already)
            return { closed: false, reason: rec.reason ?? "register_event_failed" };
        // §3.3 regularization: if the grantee holds an active PLUS term
        // with no live code, their next code is drawn now (fail-soft —
        // the reveal retry would draw it at sign-in regardless).
        try {
            const inputs = await fenceInputsForUser(userId);
            const profile = await admin.from("profiles").select("email").eq("id", userId).maybeSingle();
            await ensureIssuedCodeFor({
                userId,
                email: typeof profile.data?.email === "string" ? profile.data.email : buyerEmail,
                entitlements: inputs.entitlements,
            });
        }
        catch (e) {
            console.error(`[discount-codes] hold-closure code regularization failed for order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — reveal retry covers it.`);
        }
        return { closed: true, grantedUserId };
    }
    const store = new DevFileStore();
    const db = await load();
    const order = db.orders.find((o) => o.id === input.orderId);
    if (!order)
        return { closed: false, reason: "order_not_found" };
    if (!order.productSlug)
        return { closed: false, reason: "order_has_no_product" };
    let user = null;
    if (order.userId)
        user = db.users.find((u) => u.id === order.userId) ?? null;
    if (!user && order.userEmail)
        user = await store.findUserByEmail(order.userEmail);
    if (!user)
        return { closed: false, reason: "buyer_unresolved" };
    const prior = Object.values(db.entitlements)
        .flat()
        .find((e) => e.orderId === input.orderId);
    if (!prior) {
        const ent = await store.grantEntitlement(user.id, order.productSlug, "purchase", input.orderId, termDaysForSlug(order.productSlug));
        await assignVoucherForGrant(user.id, ent);
        await assignComponentCodeForGrant(user.id, ent);
    }
    order.userId = user.id;
    order.status = "paid";
    if (order.discount)
        order.discount = { ...order.discount, state: "reconciled_grant" };
    await persist();
    const rec = await appendReconciliationEvent({
        orderId: input.orderId,
        outcome: "grant",
        actor: input.actor,
    });
    if (!rec.recorded && !rec.already)
        return { closed: false, reason: rec.reason ?? "register_event_failed" };
    try {
        const inputs = await fenceInputsForUser(user.id);
        await ensureIssuedCodeFor({
            userId: user.id,
            email: user.email,
            entitlements: inputs.entitlements,
        });
    }
    catch (e) {
        console.error(`[discount-codes] hold-closure code regularization failed for order ${input.orderId}: ${e instanceof Error ? e.message : String(e)} — reveal retry covers it.`);
    }
    return { closed: true, grantedUserId: user.id };
}
/**
 * The grant path's own buyer resolution, exported for the webhook's
 * discount reconciliation (which must compare a code's binding
 * against the account the grant WOULD land on): checkout user id
 * first (verified against the account store), then the buyer email
 * — exactly grantForOrder's order, in both modes. Returns null when
 * neither resolves (the grant would record unmatched).
 */
export async function resolveGrantBuyer(input) {
    const email = input.userEmail.trim().toLowerCase();
    if (!email && !input.userIdHint)
        return null;
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return null;
        const admin = supabaseAdmin();
        if (input.userIdHint) {
            const byId = await admin.from("profiles").select("id, email").eq("id", input.userIdHint).maybeSingle();
            if (byId.data)
                return { id: String(byId.data.id), email: String(byId.data.email) };
        }
        if (email) {
            const byEmail = await admin.from("profiles").select("id, email").eq("email", email).maybeSingle();
            if (byEmail.data)
                return { id: String(byEmail.data.id), email: String(byEmail.data.email) };
        }
        return null;
    }
    const db = await load();
    if (input.userIdHint) {
        const hinted = db.users.find((u) => u.id === input.userIdHint) ?? null;
        if (hinted)
            return { id: hinted.id, email: hinted.email };
    }
    if (email) {
        const store = new DevFileStore();
        const byEmail = await store.findUserByEmail(email);
        if (byEmail)
            return { id: byEmail.id, email: byEmail.email };
    }
    return null;
}
/**
 * The buyer's fence inputs — entitlements + orders in the exact
 * shapes plusDiscountFence consumes — loaded the way each mode's
 * grant path loads them. The webhook's discount reconciliation
 * (rotation's cap-room test) and the reveal surfaces' issuance
 * retry read through here so there is one loading discipline.
 */
export async function fenceInputsForUser(userId) {
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return { entitlements: [], orders: [] };
        const admin = supabaseAdmin();
        const entRows = await admin.from("entitlements").select("*").eq("user_id", userId);
        const entitlements = (entRows.data ?? []).map((row) => entitlementFromRow(row));
        const ordRows = await admin
            .from("orders")
            .select("product_slug, amount_cents, status, created_at")
            .eq("user_id", userId);
        const orders = (ordRows.data ?? []).map((row) => ({
            productSlug: row.product_slug ?? null,
            amountCents: row.amount_cents ?? 0,
            status: row.status ?? "",
            createdAt: row.created_at ?? "",
        }));
        return { entitlements, orders };
    }
    const store = new DevFileStore();
    const entitlements = await store.listEntitlements(userId);
    const db = await load();
    const orders = db.orders
        .filter((o) => o.userId === userId)
        .map((o) => ({ productSlug: o.productSlug, amountCents: o.amountCents, status: o.status, createdAt: o.createdAt }));
    return { entitlements, orders };
}
/* PORT NOTE (Get Hired Entrance port, 2026-10-22): the two functions
 * below — entitlementForOrder and userForOrder — are ported verbatim
 * from the gethired-build branch's lib/store.server.ts. They are pure
 * additions (canonical exported neither); the Lemon Squeezy webhook's
 * Run Pack arms are their only caller. Nothing else in this file is
 * taken from the branch — canonical's grant/revoke paths, including
 * the PLUS discount fence, stand as they were. */
/**
 * The entitlement a given processor order already granted, or null —
 * the grants-by-order marker read (wave 2c). The webhook's consumable
 * grants (Run Pack unlock tokens) have no dedupe of their own: they
 * ride THIS marker. grantForOrder writes exactly one entitlement row
 * per order id (guarded by its order-row dedupe, and in production by
 * the entitlements(order_id) unique index, migration 0014), so "an
 * entitlement exists for this order" is the proof the order's grants
 * already landed; a duplicate delivery checks the marker first and
 * grants nothing twice. An order recorded UNMATCHED (no account at
 * first delivery) has no entitlement and no marker — its later heal
 * through grantForOrder is what creates the marker, so the marker can
 * never suppress a first real grant.
 */
/**
 * RT-04 buyer authority for the Run Pack (branch port, Oct 22, 2026):
 * resolve who a FRESH pack delivery may grant to. The buyer EMAIL's
 * account is the authority; the checkout custom-data user id may only
 * CORROBORATE it (the named account exists AND its email is the buyer
 * email). A hint naming any other account resolves to NO ONE — the
 * delivery records unmatched and the claim-heal attaches it later.
 * (The generic grantForOrder resolution keeps canonical's id-first
 * order for every other product; the pack's stricter authority is
 * applied by the webhook's Run Pack arm passing the RESOLVED id —
 * or null — as the grant's userId.)
 */
export async function resolvePackBuyer(input) {
    const email = input.userEmail.trim().toLowerCase();
    if (!email)
        return null;
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return null;
        const admin = supabaseAdmin();
        const byEmail = await admin.from("profiles").select("id, email").eq("email", email).maybeSingle();
        if (byEmail.data)
            return { id: String(byEmail.data.id), email: String(byEmail.data.email) };
        if (input.userIdHint) {
            const byId = await admin.from("profiles").select("id, email").eq("id", input.userIdHint).maybeSingle();
            if (byId.data && String(byId.data.email).trim().toLowerCase() === email) {
                return { id: String(byId.data.id), email: String(byId.data.email) };
            }
        }
        return null;
    }
    const store = new DevFileStore();
    const byEmail = await store.findUserByEmail(email);
    if (byEmail)
        return { id: byEmail.id, email: byEmail.email };
    if (input.userIdHint) {
        const db = await load();
        const hinted = db.users.find((u) => u.id === input.userIdHint) ?? null;
        if (hinted && hinted.email === email)
            return { id: hinted.id, email: hinted.email };
    }
    return null;
}
export async function entitlementForOrder(orderId) {
    if (!orderId)
        return null;
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return null;
        const { data, error } = await supabaseAdmin()
            .from("entitlements")
            .select("*")
            .eq("order_id", orderId)
            .limit(1)
            .maybeSingle();
        if (error) {
            console.error(`[webhook] entitlement marker read failed for order ${orderId}: ${error.message}`);
            return null;
        }
        return data ? entitlementFromRow(data) : null;
    }
    const db = await load();
    return Object.values(db.entitlements).flat().find((e) => e.orderId === orderId) ?? null;
}
/**
 * RT-04 (Oct 19, 2026) — the buyer a STORED ORDER RECORD names, or
 * null. The order record (written from the verified purchase at grant
 * time) is the authority for who bought what: revocations and dispute
 * actions resolve their buyer HERE, never from a webhook payload's
 * buyer-editable custom_data. A payload hint that names a different
 * user than this record is a mismatch to log for human
 * reconciliation — it moves nothing.
 */
export async function userForOrder(orderId) {
    if (!orderId)
        return null;
    if (supabaseConfigured()) {
        if (!supabaseAdminConfigured())
            return null;
        const admin = supabaseAdmin();
        const ord = await admin.from("orders").select("user_id").eq("id", orderId).maybeSingle();
        const uid = ord.data ? ord.data.user_id : null;
        if (!uid)
            return null;
        const prof = await admin.from("profiles").select("id, email").eq("id", String(uid)).maybeSingle();
        if (prof.data)
            return { id: String(prof.data.id), email: String(prof.data.email) };
        return { id: String(uid), email: "" };
    }
    const db = await load();
    const order = db.orders.find((o) => o.id === orderId);
    if (!order || !order.userId)
        return null;
    const user = db.users.find((u) => u.id === order.userId);
    return { id: order.userId, email: user?.email ?? order.userEmail ?? "" };
}
async function grantForOrderDev(input) {
    const store = new DevFileStore();
    const db = await load();
    // CFI SALE FENCE (Review 002 Decision 1, Oct 26, 2026): a CFI
    // packet order is held, never granted, until the re-base flip —
    // recorded under CFI_HELD_STATUS (non-healable) with the buyer
    // attached when resolvable, exactly the held family shape. Runs
    // before dedupe: a fenced slug can hold no legitimate prior grant
    // through this path (admin grants write no order rows).
    {
        const fencedProduct = productBySlug(input.productSlug);
        if (fencedProduct && isCfiSaleFenced(fencedProduct)) {
            const existing = db.orders.find((o) => o.id === input.orderId);
            if (!existing) {
                const buyer = (input.userId ? db.users.find((u) => u.id === input.userId) ?? null : null) ??
                    (await store.findUserByEmail(input.userEmail));
                await store.recordOrder({
                    id: input.orderId,
                    userId: buyer?.id ?? null,
                    userEmail: input.userEmail.trim().toLowerCase(),
                    productSlug: input.productSlug,
                    amountCents: input.amountCents ?? 0,
                    gift: giftRecordOf(input),
                    discount: discountRecordOf(input),
                    status: CFI_HELD_STATUS,
                    createdAt: new Date().toISOString(),
                });
            }
            console.error(`[webhook] CFI REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${input.userEmail}: CFI packets are non-orderable until the NFPA 1030 (2024) re-base flip ` +
                `(Review 002 Decision 1). Order recorded ${CFI_HELD_STATUS} — reconcile by REFUND under the ` +
                `universal refund law (grant by hand only after the flip).`);
            return null;
        }
    }
    const grantTo = async (user) => {
        // PLUS10 fence (Integrity Audit, Oct 20, 2026): a PLUS-priced order
        // grants only to an active PLUS member whose term has cap room.
        // The discount code is a public bearer string — membership and the
        // per-term savings cap are proven here, against the buyer's own
        // account, never from the checkout.
        {
            const buyerEnts = await store.listEntitlements(user.id);
            const buyerOrders = db.orders
                .filter((o) => o.userId === user.id)
                .map((o) => ({ productSlug: o.productSlug, amountCents: o.amountCents, status: o.status, createdAt: o.createdAt }));
            const fence = plusDiscountFence(buyerEnts, buyerOrders, input.productSlug, input.amountCents);
            if (!fence.ok) {
                const heldStatus = fence.reason === "cap_exceeded" ? PLUS_CAP_HELD_STATUS : PLUS_HELD_STATUS;
                const existing = db.orders.find((o) => o.id === input.orderId);
                if (existing) {
                    existing.userId = user.id;
                    existing.status = heldStatus;
                    await persist();
                }
                else {
                    await store.recordOrder({
                        id: input.orderId,
                        userId: user.id,
                        userEmail: input.userEmail.trim().toLowerCase(),
                        productSlug: input.productSlug,
                        amountCents: input.amountCents ?? 0,
                        gift: giftRecordOf(input),
                        status: heldStatus,
                        createdAt: new Date().toISOString(),
                    });
                }
                console.error(`[webhook] PLUS10 REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                    `${input.userEmail}: ${fence.reason === "cap_exceeded" ? `term savings cap exceeded (saved ${fence.savedCents}¢ of ${fence.capCents}¢ cap)` : "buyer does not actively hold PLUS"}. ` +
                    `Order recorded ${heldStatus} for reconciliation (verify membership → grant by hand; otherwise refund per the runbook).`);
                return null;
            }
        }
        // H4-02 ladder fence: refuse the grant (recorded held, granted
        // nothing) when the buyer does not hold the rung's prerequisite.
        if (!ladderPrerequisiteHeld(await store.listEntitlements(user.id), input.productSlug)) {
            const rung = ladderRung(input.productSlug);
            const existing = db.orders.find((o) => o.id === input.orderId);
            if (existing) {
                existing.userId = user.id;
                existing.status = LADDER_HELD_STATUS;
                await persist();
            }
            else {
                await store.recordOrder({
                    id: input.orderId,
                    userId: user.id,
                    userEmail: input.userEmail.trim().toLowerCase(),
                    productSlug: input.productSlug,
                    amountCents: input.amountCents ?? 0,
                    gift: giftRecordOf(input),
                    status: LADDER_HELD_STATUS,
                    createdAt: new Date().toISOString(),
                });
            }
            console.error(`[webhook] LADDER REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${input.userEmail}: prerequisite ${rung?.prerequisite} not owned. Order recorded ` +
                `${LADDER_HELD_STATUS} for reconciliation (complete the ladder → grant by hand; ` +
                `otherwise refund per the runbook).`);
            return null;
        }
        // BYOB provisioning (lib/byob.ts): a bundle-pick order grants
        // its COMPONENTS, never a bare byob-N row. The pick is
        // re-validated here, at the write, whatever the caller checked:
        // an invalid pick records the order held_byob_pick ON the
        // buyer's account (never the unmatched shape, so the claim-heal
        // cannot launder it) and grants nothing. A valid pick expands
        // to one entitlement per picked packet below — each row source
        // "purchase", each bound to this order id, so revocation and
        // the refund law's kept-set math read them at order grain.
        const byobVerdict = byobVerdictOf(input);
        if (byobVerdict && !byobVerdict.ok) {
            const existing = db.orders.find((o) => o.id === input.orderId);
            if (existing) {
                existing.userId = user.id;
                existing.status = BYOB_HELD_STATUS;
                existing.byobHeld = byobHeldRecordOf(input);
                await persist();
            }
            else {
                await store.recordOrder({
                    id: input.orderId,
                    userId: user.id,
                    userEmail: input.userEmail.trim().toLowerCase(),
                    productSlug: input.productSlug,
                    amountCents: input.amountCents ?? 0,
                    gift: giftRecordOf(input),
                    byobHeld: byobHeldRecordOf(input),
                    status: BYOB_HELD_STATUS,
                    createdAt: new Date().toISOString(),
                });
            }
            console.error(`[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${input.userEmail}: pick ${byobVerdict.reason} — ${byobVerdict.detail}. ` +
                `Order recorded ${BYOB_HELD_STATUS} for reconciliation (buyer names the picks → grant by hand; ` +
                `otherwise refund per the runbook).`);
            return null;
        }
        const grantSlugs = byobVerdict ? byobVerdict.picks : [input.productSlug];
        let ent = null;
        for (const slug of grantSlugs) {
            const granted = await store.grantEntitlement(user.id, slug, "purchase", input.orderId, input.termDays ?? null);
            await assignVoucherForGrant(user.id, granted);
            await assignComponentCodeForGrant(user.id, granted);
            ent ??= granted;
        }
        // Attach the order row: record it fresh, or (the retried-unmatched
        // case) claim the unmatched row this delivery recorded earlier.
        const existing = db.orders.find((o) => o.id === input.orderId);
        if (existing) {
            existing.userId = user.id;
            await persist();
        }
        else {
            await store.recordOrder({
                id: input.orderId,
                userId: user.id,
                productSlug: input.productSlug,
                amountCents: input.amountCents ?? 0,
                gift: giftRecordOf(input),
                discount: discountRecordOf(input),
                byob: byobRecordOf(input),
                status: input.orderStatus ?? "paid",
                createdAt: new Date().toISOString(),
            });
        }
        if (existing && input.discount)
            existing.discount = discountRecordOf(input);
        if (existing && byobVerdict)
            existing.byob = byobRecordOf(input);
        console.log(byobVerdict
            ? `[webhook] granted BYOB ${input.productSlug} to ${input.userEmail} (order ${input.orderId}) — components: ${grantSlugs.join(", ")}`
            : `[webhook] granted ${input.productSlug} to ${input.userEmail} (order ${input.orderId})`);
        await afterTermGrant(input, user.id);
        return ent;
    };
    // Dedupe: LS retries deliveries. If this order was already recorded, the
    // grant already happened — return it instead of appending a second
    // entitlement for the same purchase.
    const existingOrder = db.orders.find((o) => o.id === input.orderId);
    if (existingOrder) {
        const prior = Object.values(db.entitlements)
            .flat()
            .find((e) => e.orderId === input.orderId) ?? null;
        // A first delivery whose voucher draw failed (empty shelf at the time)
        // heals here: assignment is idempotent per order, so re-firing is safe.
        if (prior) {
            console.log(`[webhook] duplicate order ${input.orderId} — already granted, skipping`);
            await assignVoucherForGrant(prior.userId, prior);
            await assignComponentCodeForGrant(prior.userId, prior);
            await afterTermGrant(input, prior.userId);
            return prior;
        }
        // Recorded but never granted = an unmatched row (no account existed at
        // first delivery). The buyer may have created the account since —
        // re-resolve before giving up (the retry-side of the A3 claim-heal).
        // The status gate is load-bearing (gift checker catch, Oct 24, 2026):
        // gift holds are recorded in this same unmatched SHAPE (userId null +
        // userEmail) under held_gift_* statuses, and a status-blind re-resolve
        // would flip a held gift into a live grant on a differing redelivery.
        // Only rows the webhook itself recorded as completed payments
        // (HEALABLE_STATUSES) may re-resolve — the same gate the claim-heal
        // applies.
        if (!existingOrder.userId &&
            existingOrder.userEmail &&
            HEALABLE_STATUSES.has(existingOrder.status)) {
            const lateUser = await store.findUserByEmail(existingOrder.userEmail);
            if (lateUser) {
                console.log(`[webhook] duplicate order ${input.orderId} — buyer account now exists, granting on retry`);
                return grantTo(lateUser);
            }
        }
        console.log(`[webhook] duplicate order ${input.orderId} — already recorded, skipping`);
        return null;
    }
    // Resolve the buyer: checkout custom-data user id first (only matches in
    // dev when the file store holds that exact id), then the email mirror.
    let user = null;
    if (input.userId) {
        user = db.users.find((u) => u.id === input.userId) ?? null;
    }
    if (!user)
        user = await store.findUserByEmail(input.userEmail);
    if (!user) {
        // BYOB with an unreadable pick holds even with no account to
        // attach it to: the row takes the unmatched SHAPE (userId null +
        // buyer email) but the held STATUS — outside HEALABLE_STATUSES,
        // so the claim-heal can never launder it when the account
        // appears. A BYOB order with a VALID pick takes the ordinary
        // unmatched path below, its validated pick recorded on the row
        // for the heal to provision from.
        const unmatchedVerdict = byobVerdictOf(input);
        if (unmatchedVerdict && !unmatchedVerdict.ok) {
            await store.recordOrder({
                id: input.orderId,
                userId: null,
                userEmail: input.userEmail.trim().toLowerCase(),
                productSlug: input.productSlug,
                amountCents: input.amountCents ?? 0,
                gift: giftRecordOf(input),
                byobHeld: byobHeldRecordOf(input),
                status: BYOB_HELD_STATUS,
                createdAt: new Date().toISOString(),
            });
            console.error(`[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${input.userEmail}: pick ${unmatchedVerdict.reason} — ${unmatchedVerdict.detail}. ` +
                `Order recorded ${BYOB_HELD_STATUS} (unmatched) for reconciliation.`);
            return null;
        }
        // No account: record the order UNMATCHED with the buyer email, exactly
        // the shape the Supabase path writes (user_id NULL + raw email there;
        // userId null + userEmail here). The A3 claim-heal attaches it the
        // moment an account with this email shows up. Grants nothing now.
        await store.recordOrder({
            id: input.orderId,
            userId: null,
            userEmail: input.userEmail.trim().toLowerCase(),
            productSlug: input.productSlug,
            amountCents: input.amountCents ?? 0,
            gift: giftRecordOf(input),
            discount: discountRecordOf(input),
            byob: byobRecordOf(input),
            status: input.orderStatus ?? "paid",
            createdAt: new Date().toISOString(),
        });
        console.log(`[webhook] no dev user for ${input.userEmail} — order ${input.orderId} (${input.productSlug}) recorded unmatched, not granted`);
        return null;
    }
    return grantTo(user);
}
async function grantForOrderSupabase(input) {
    if (!supabaseAdminConfigured()) {
        // Production auth without the service key: nowhere safe to write. Fail
        // loud, grant nothing — the order can be reconciled from the LS
        // dashboard once the key is set. Never silently fall back to the file
        // store: production gates do not read it.
        console.error("[webhook] SUPABASE_SERVICE_ROLE_KEY unset — cannot write the grant for order " +
            `${input.orderId} (${input.productSlug}, ${input.userEmail})`);
        return null;
    }
    const admin = supabaseAdmin();
    const email = input.userEmail.trim().toLowerCase();
    // Dedupe first (LS retries): an existing order row means the grant was
    // already written — return it rather than appending a duplicate.
    const priorOrder = await admin.from("orders").select("id").eq("id", input.orderId).maybeSingle();
    if (priorOrder.data) {
        const priorEnt = await admin
            .from("entitlements")
            .select("*")
            .eq("order_id", input.orderId)
            .limit(1)
            .maybeSingle();
        console.log(`[webhook] duplicate order ${input.orderId} — already granted, skipping`);
        const prior = priorEnt.data ? entitlementFromRow(priorEnt.data) : null;
        // Heal a missed voucher draw the same way the fresh-grant path does
        // (idempotent per order — see the dev path note).
        if (prior) {
            await assignVoucherForGrant(prior.userId, prior);
            await assignComponentCodeForGrant(prior.userId, prior);
            await afterTermGrant(input, prior.userId);
        }
        return prior;
    }
    // CFI SALE FENCE (Review 002 Decision 1, Oct 26, 2026): a CFI
    // packet order is held, never granted, until the re-base flip.
    // Recorded BEFORE buyer resolution under CFI_HELD_STATUS with the
    // buyer email in raw (user_id NULL — the status is non-healable,
    // so the claim-heal can never launder this row regardless of the
    // id shape; the dev face carries the same fence). Reconcile by
    // REFUND under the universal refund law; grant by hand only after
    // the flip.
    {
        const fencedProduct = productBySlug(input.productSlug);
        if (fencedProduct && isCfiSaleFenced(fencedProduct)) {
            const heldRes = await admin.from("orders").insert({
                id: input.orderId,
                user_id: null,
                product_slug: input.productSlug,
                amount_cents: input.amountCents ?? 0,
                status: CFI_HELD_STATUS,
                raw: {
                    user_email: email,
                    via: "lemonsqueezy",
                    cfi_held: true,
                    ...giftRawOf(input),
                    ...discountRawOf(input),
                },
            });
            if (heldRes.error) {
                console.error(`[webhook] cfi-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
            }
            console.error(`[webhook] CFI REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${email}: CFI packets are non-orderable until the NFPA 1030 (2024) re-base flip ` +
                `(Review 002 Decision 1). Order recorded ${CFI_HELD_STATUS} — reconcile by REFUND under the ` +
                `universal refund law (grant by hand only after the flip).`);
            return null;
        }
    }
    // Resolve the buyer: custom-data user id (verified against profiles),
    // then the profile email mirror. The FK to products requires the catalog
    // seed (supabase/migrations/0002_seed_products.sql) to have run.
    let userId = null;
    if (input.userId) {
        const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
        if (byId.data)
            userId = byId.data.id;
    }
    if (!userId) {
        const byEmail = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
        if (byEmail.data)
            userId = byEmail.data.id;
    }
    const now = new Date();
    const expiresAt = input.termDays
        ? new Date(now.getTime() + input.termDays * 86_400_000).toISOString()
        : null;
    // BYOB provisioning (lib/byob.ts): the pick is re-validated at the
    // write, whatever the caller checked. An invalid pick records the
    // order held_byob_pick (buyer attached when resolved; the status
    // is outside HEALABLE_STATUSES either way, so the claim-heal can
    // never launder it) and grants nothing. A valid pick expands to
    // component inserts at the grant below — never a bare byob-N row.
    const byobVerdict = byobVerdictOf(input);
    if (byobVerdict && !byobVerdict.ok) {
        const heldRes = await admin.from("orders").insert({
            id: input.orderId,
            user_id: userId,
            product_slug: input.productSlug,
            amount_cents: input.amountCents ?? 0,
            status: BYOB_HELD_STATUS,
            raw: {
                user_email: email,
                via: "lemonsqueezy",
                ...byobRawOf(input),
                ...giftRawOf(input),
                ...discountRawOf(input),
            },
        });
        if (heldRes.error) {
            console.error(`[webhook] byob-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
        }
        console.error(`[webhook] BYOB REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
            `${email}: pick ${byobVerdict.reason} — ${byobVerdict.detail}. ` +
            `Order recorded ${BYOB_HELD_STATUS} for reconciliation (buyer names the picks → grant by hand; ` +
            `otherwise refund per the runbook).`);
        return null;
    }
    if (!userId) {
        // No account matched (guest checkout under a different email, typo).
        // Record the order with user_id NULL and the buyer email in raw, so the
        // launch runbook's reconciliation pass can attach it by hand. A BYOB
        // order's validated pick rides raw.byob_picks — the claim-heal
        // provisions the components from it.
        const { error } = await admin.from("orders").insert({
            id: input.orderId,
            user_id: null,
            product_slug: input.productSlug,
            amount_cents: input.amountCents ?? 0,
            status: input.orderStatus ?? "paid",
            raw: { user_email: email, unmatched: true, via: "lemonsqueezy", ...giftRawOf(input), ...discountRawOf(input), ...byobRawOf(input) },
        });
        if (error)
            console.error(`[webhook] unmatched order insert failed: ${error.message}`);
        console.log(`[webhook] no account for ${email} — order ${input.orderId} (${input.productSlug}) recorded unmatched, not granted`);
        return null;
    }
    // PLUS10 fence (Integrity Audit, Oct 20, 2026): same shape as the
    // ladder fence below — a PLUS-priced grant is refused unless the
    // buyer actively holds PLUS and the term's savings cap has room.
    // The discount code is a public bearer string, so neither fact may
    // be taken from the checkout; both are proven from the buyer's own
    // rows. Refused = held order on the buyer's account, no entitlement.
    if (productBySlug(input.productSlug)?.plusPrice !== undefined) {
        const entRows = await admin.from("entitlements").select("*").eq("user_id", userId);
        const buyerEnts = (entRows.data ?? []).map((row) => entitlementFromRow(row));
        const ordRows = await admin
            .from("orders")
            .select("product_slug, amount_cents, status, created_at")
            .eq("user_id", userId);
        const buyerOrders = (ordRows.data ?? []).map((row) => ({
            productSlug: row.product_slug ?? null,
            amountCents: row.amount_cents ?? 0,
            status: row.status ?? "",
            createdAt: row.created_at ?? "",
        }));
        const fence = plusDiscountFence(buyerEnts, buyerOrders, input.productSlug, input.amountCents);
        if (!fence.ok) {
            const heldStatus = fence.reason === "cap_exceeded" ? PLUS_CAP_HELD_STATUS : PLUS_HELD_STATUS;
            const heldRes = await admin.from("orders").insert({
                id: input.orderId,
                user_id: userId,
                product_slug: input.productSlug,
                amount_cents: input.amountCents ?? 0,
                status: heldStatus,
                raw: {
                    user_email: email,
                    via: "lemonsqueezy",
                    plus_held: fence.reason,
                    ...giftRawOf(input),
                    ...(fence.reason === "cap_exceeded" ? { saved_cents: fence.savedCents, cap_cents: fence.capCents } : {}),
                },
            });
            if (heldRes.error) {
                console.error(`[webhook] plus-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
            }
            console.error(`[webhook] PLUS10 REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${email}: ${fence.reason === "cap_exceeded" ? `term savings cap exceeded (saved ${fence.savedCents}¢ of ${fence.capCents}¢ cap)` : "buyer does not actively hold PLUS"}. ` +
                `Order recorded ${heldStatus} for reconciliation (verify membership → grant by hand; otherwise refund per the runbook).`);
            return null;
        }
    }
    // H4-02 ladder fence (the backstop behind the buy surface): a ladder
    // grant without the prerequisite is refused — nothing is written to
    // entitlements, and the paid order is recorded ON the buyer's account
    // with the held status (never user_id NULL, so the claim-heal below can
    // never launder it into a grant later). Reconciliation is manual and
    // auditable: complete the ladder → grant by hand; otherwise refund.
    const rung = ladderRung(input.productSlug);
    if (rung) {
        const heldRows = await admin.from("entitlements").select("*").eq("user_id", userId);
        const heldList = (heldRows.data ?? []).map((row) => entitlementFromRow(row));
        if (!ladderPrerequisiteHeld(heldList, input.productSlug)) {
            const heldRes = await admin.from("orders").insert({
                id: input.orderId,
                user_id: userId,
                product_slug: input.productSlug,
                amount_cents: input.amountCents ?? 0,
                status: LADDER_HELD_STATUS,
                raw: {
                    user_email: email,
                    via: "lemonsqueezy",
                    ladder_held: true,
                    ...giftRawOf(input),
                    prerequisite: rung.prerequisite,
                },
            });
            if (heldRes.error) {
                console.error(`[webhook] ladder-held order insert failed for ${input.orderId}: ${heldRes.error.message}`);
            }
            console.error(`[webhook] LADDER REFUSAL — order ${input.orderId} (${input.productSlug}) NOT granted to ` +
                `${email}: prerequisite ${rung.prerequisite} not owned. Order recorded ` +
                `${LADDER_HELD_STATUS} for reconciliation (complete the ladder → grant by hand; ` +
                `otherwise refund per the runbook).`);
            return null;
        }
    }
    const grantSlugs = byobVerdict ? byobVerdict.picks : [input.productSlug];
    let granted = null;
    for (const slug of grantSlugs) {
        const entRes = await admin
            .from("entitlements")
            .insert({
            user_id: userId,
            product_slug: slug,
            source: "purchase",
            order_id: input.orderId,
            starts_at: now.toISOString(),
            expires_at: expiresAt,
        })
            .select("*")
            .single();
        if (entRes.error) {
            console.error(`[webhook] entitlement insert failed for order ${input.orderId} (${slug}): ${entRes.error.message}`);
            return null;
        }
        const row = entitlementFromRow(entRes.data);
        await assignVoucherForGrant(userId, row);
        await assignComponentCodeForGrant(userId, row);
        granted ??= row;
    }
    const orderRes = await admin.from("orders").insert({
        id: input.orderId,
        user_id: userId,
        product_slug: input.productSlug,
        amount_cents: input.amountCents ?? 0,
        status: input.orderStatus ?? "paid",
        raw: { user_email: email, via: "lemonsqueezy", ...giftRawOf(input), ...discountRawOf(input), ...byobRawOf(input) },
    });
    if (orderRes.error) {
        console.error(`[webhook] order insert failed for ${input.orderId}: ${orderRes.error.message}`);
    }
    await afterTermGrant(input, userId);
    console.log(byobVerdict
        ? `[webhook] granted BYOB ${input.productSlug} to ${email} (order ${input.orderId}) — components: ${grantSlugs.join(", ")}`
        : `[webhook] granted ${input.productSlug} to ${email} (order ${input.orderId})`);
    return granted;
}
/**
 * A3 CLAIM-HEAL (Tier Funnel Check fix loop, Oct 18, 2026) — belt and
 * braces behind A1's account-first buy gate. If a Lemon Squeezy order
 * ever completed without a matching account (a checkout URL that
 * circulated, a typo'd email), the webhook recorded it UNMATCHED and
 * granted nothing. When an account with that buyer email appears, the
 * orders heal into its library automatically: the entitlement is
 * granted and the order row attaches.
 *
 * The payment gate runs AGAIN on the recorded row: only the statuses
 * the webhook itself accepts as completed payment heal ("paid", plus
 * "active" — the subscription_created gate's paid-equivalent). Rows
 * only exist because a gate-passing event wrote them, so this is a
 * re-check, not the control — but a hand-edited or migrated row can
 * never launder a pending/failed order into a grant through here.
 * Term: recomputed from the catalog, the same rule the webhook applies
 * to order_created (PLUS terms carry their catalog term; packets are
 * permanent). Idempotent: an order with an entitlement already attached
 * is claimed, never double-granted.
 *
 * Called from the access seam (lib/entitlements.server.ts) on the
 * signed-in path, throttled per user per process. Returns how many
 * orders healed.
 */
const HEALABLE_STATUSES = new Set(["paid", "active"]);
export async function claimUnmatchedOrders(user) {
    if (supabaseConfigured())
        return claimUnmatchedOrdersSupabase(user);
    return claimUnmatchedOrdersDev(user);
}
function termDaysForSlug(productSlug) {
    if (!productSlug)
        return null;
    const product = productBySlug(productSlug);
    return product && product.kind === "plus_term" ? (product.termDays ?? null) : null;
}
const RUN_PACK_SLUG = "gethired-run-pack";
/**
 * Mint a claim-healed Run Pack order's unlock tokens — the heal-side
 * twin of the webhook's Run Pack branch (app/api/webhooks/
 * lemonsqueezy/route.ts: grantUnlocks(buyer, 4, "run_pack") +
 * grantUnlocks(buyer, 1, "ai_review")). DUPLICATED here on purpose,
 * not factored into a helper shared with the webhook:
 * lib/gethired.server.ts (grantUnlocks' home) value-imports
 * DevFileStore from THIS module, so a reverse value import would
 * close a runtime cycle — the type-only import at the top of this
 * file is the one safe direction, per its note. The duplicated mint
 * is small and backend-native: the same 5 ledger rows grantUnlocks
 * writes (4 loop tokens, then the review token as its OWN source —
 * never a 5th loop token), through each backend's own store.
 *
 * Callers invoke this ONLY on the branch where the heal just created
 * the order's marker entitlement — never on the prior-marker
 * (attach-only) branch — which is what makes the mint idempotent
 * across duplicate heals. Returns how many tokens landed (5 on
 * success); a failure logs and reports what landed — a short mint is
 * a reconciliation item, never a reason to un-heal the order.
 *
 * PORT NOTE (Get Hired Entrance port, 2026-10-22): ported from the
 * gethired-build branch with the claim arms below — the truncated
 * census never listed this file, but the heal is engine behavior
 * (battery C1–C3) and has no other home.
 */
async function mintRunPackUnlocksForClaim(target, orderId) {
    const sources = ["run_pack", "run_pack", "run_pack", "run_pack", "ai_review"];
    if (!supabaseConfigured()) {
        const store = new DevFileStore();
        const grantedAt = new Date().toISOString();
        let minted = 0;
        for (const source of sources) {
            // ORDER-bound mint (RT-04 re-attack): heal-minted tokens carry
            // their order id exactly like webhook-minted ones, so a later
            // refund/dispute for this order acts on them at order grain.
            await store.addGetHiredUnlock({
                id: newId("ghunl"),
                userId: target.id,
                source,
                grantedAt,
                purchaseId: orderId,
            });
            minted++;
        }
        console.log(`[claim] healed Run Pack order ${orderId} minted ${minted} unlock token(s) for ${target.email} (4 run_pack + 1 ai_review)`);
        return minted;
    }
    if (!supabaseAdminConfigured()) {
        console.error(`[claim] SUPABASE_SERVICE_ROLE_KEY unset — cannot mint Run Pack unlocks for healed order ${orderId} (${target.email})`);
        return 0;
    }
    const grantedAt = new Date().toISOString();
    const { data, error } = await supabaseAdmin()
        .from("career_get_hired_unlocks")
        .insert(sources.map((source) => ({
        user_id: target.id,
        source,
        granted_at: grantedAt,
        purchase_id: orderId,
    })))
        .select("id");
    if (error) {
        console.error(`[claim] Run Pack unlock mint failed for healed order ${orderId}: ${error.message}`);
        return 0;
    }
    const minted = (data ?? []).length;
    console.log(`[claim] healed Run Pack order ${orderId} minted ${minted} unlock token(s) for ${target.email} (4 run_pack + 1 ai_review)`);
    return minted;
}
async function claimUnmatchedOrdersSupabase(user) {
    if (!supabaseAdminConfigured())
        return 0;
    const email = user.email.trim().toLowerCase();
    if (!email)
        return 0;
    const admin = supabaseAdmin();
    const { data, error } = await admin
        .from("orders")
        .select("id, product_slug, status, amount_cents, created_at, raw")
        .is("user_id", null);
    if (error) {
        console.error(`[claim] unmatched order scan failed for ${email}: ${error.message}`);
        return 0;
    }
    const rows = (data ?? []).filter((r) => r.raw?.unmatched === true &&
        typeof r.raw?.user_email === "string" &&
        r.raw.user_email.trim().toLowerCase() === email);
    let healed = 0;
    const now = new Date();
    for (const row of rows) {
        if (!HEALABLE_STATUSES.has(row.status)) {
            console.log(`[claim] order ${row.id} for ${email} NOT healed — recorded status ${row.status} is not a completed payment`);
            continue;
        }
        const healedRaw = {
            ...(row.raw ?? {}),
            unmatched: false,
            healed_at: now.toISOString(),
            healed_via: "claim-on-auth",
        };
        const priorEnt = await admin
            .from("entitlements")
            .select("*")
            .eq("order_id", row.id)
            .limit(1)
            .maybeSingle();
        if (priorEnt.data) {
            // Grant exists (a retried delivery won the race) — attach only.
            await admin.from("orders").update({ user_id: user.id, raw: healedRaw }).eq("id", row.id);
            healed++;
            continue;
        }
        // H4-02 fence, claim side: an unmatched ladder order heals only when
        // the account NOW holds the prerequisite (checked fresh per row, so
        // a guide order healed earlier in this same scan counts). Otherwise
        // the row stays unmatched and ungranted — the heal never becomes the
        // leak the webhook fence closed.
        const claimRung = ladderRung(row.product_slug ?? "");
        if (claimRung) {
            const entRows = await admin.from("entitlements").select("*").eq("user_id", user.id);
            const heldList = (entRows.data ?? []).map((r) => entitlementFromRow(r));
            if (!ladderPrerequisiteHeld(heldList, row.product_slug ?? "")) {
                console.log(`[claim] order ${row.id} for ${email} NOT healed — ladder prerequisite ${claimRung.prerequisite} not owned (H4-02 fence)`);
                continue;
            }
        }
        // PLUS10 fence, claim side (Integrity Audit, Oct 20, 2026): an
        // unmatched PLUS-priced order heals only under the same conditions
        // the webhook grant requires — active PLUS on the claiming
        // account NOW, and room under the term's savings cap. Otherwise
        // the row stays unmatched and ungranted; reconciliation attaches
        // it by hand (the launch-sitting checklist note).
        if (productBySlug(row.product_slug ?? "")?.plusPrice !== undefined) {
            const entRows = await admin.from("entitlements").select("*").eq("user_id", user.id);
            const heldList = (entRows.data ?? []).map((r) => entitlementFromRow(r));
            const ordRows = await admin
                .from("orders")
                .select("product_slug, amount_cents, status, created_at")
                .eq("user_id", user.id);
            const buyerOrders = (ordRows.data ?? []).map((r) => ({
                productSlug: r.product_slug ?? null,
                amountCents: r.amount_cents ?? 0,
                status: r.status ?? "",
                createdAt: r.created_at ?? "",
            }));
            const fence = plusDiscountFence(heldList, buyerOrders, row.product_slug ?? "", row.amount_cents);
            if (!fence.ok) {
                console.log(`[claim] order ${row.id} for ${email} NOT healed — PLUS10 fence: ${fence.reason} (member price requires an active PLUS term with cap room)`);
                continue;
            }
        }
        const termDays = termDaysForSlug(row.product_slug);
        const expiresAt = termDays ? new Date(now.getTime() + termDays * 86_400_000).toISOString() : null;
        // BYOB heal (lib/byob.ts): an unmatched bundle-pick order heals
        // into its COMPONENTS, provisioned from the pick recorded on the
        // row at delivery — re-validated here, at the write. A row whose
        // recorded pick no longer validates (or never carried one) does
        // NOT heal: it stays unmatched for human reconciliation. The
        // heal never invents a pick.
        let healSlugs = [row.product_slug ?? ""];
        if (row.product_slug && byobPickCount(row.product_slug) !== null) {
            const stored = Array.isArray(row.raw?.byob_picks)
                ? row.raw.byob_picks.filter((s) => typeof s === "string")
                : [];
            const verdict = validateByobPicks(stored, row.product_slug);
            if (!verdict.ok) {
                console.log(`[claim] order ${row.id} for ${email} NOT healed — BYOB pick ${verdict.reason}: ${verdict.detail} (reconcile by hand)`);
                continue;
            }
            healSlugs = verdict.picks;
        }
        let healedEnt = null;
        let healInsertFailed = false;
        for (const slug of healSlugs) {
            const entRes = await admin
                .from("entitlements")
                .insert({
                user_id: user.id,
                product_slug: slug,
                source: "purchase",
                order_id: row.id,
                starts_at: now.toISOString(),
                expires_at: expiresAt,
            })
                .select("*")
                .single();
            if (entRes.error) {
                console.error(`[claim] entitlement insert failed for order ${row.id} (${slug}): ${entRes.error.message}`);
                healInsertFailed = true;
                break;
            }
            const healedRow = entitlementFromRow(entRes.data);
            await assignVoucherForGrant(user.id, healedRow);
            await assignComponentCodeForGrant(user.id, healedRow);
            healedEnt ??= healedRow;
        }
        if (healInsertFailed || !healedEnt)
            continue;
        await admin.from("orders").update({ user_id: user.id, raw: healedRaw }).eq("id", row.id);
        // Run Pack: this heal just created the marker (the branch above is
        // the ONLY mint site — the prior-marker branch attaches and never
        // reaches here), so the healed pack buyer lands the full token
        // grant the webhook would have minted at delivery.
        if (row.product_slug === RUN_PACK_SLUG) {
            await mintRunPackUnlocksForClaim(user, row.id);
        }
        console.log(`[claim] healed unmatched order ${row.id} (${row.product_slug}) into ${email}'s library`);
        healed++;
    }
    return healed;
}
async function claimUnmatchedOrdersDev(user) {
    const email = user.email.trim().toLowerCase();
    if (!email)
        return 0;
    const store = new DevFileStore();
    // The webhook resolves buyers against the file store's mirror rows
    // (/api/dev/register), whose ids differ from the browser session id —
    // claims grant to the mirror, the same account the webhook would have
    // found had it existed at delivery time.
    const srvUser = await store.findUserByEmail(email);
    if (!srvUser)
        return 0;
    const db = await load();
    let healed = 0;
    for (const order of db.orders) {
        if (order.userId || !order.userEmail || order.userEmail !== email)
            continue;
        if (!HEALABLE_STATUSES.has(order.status)) {
            console.log(`[claim] dev order ${order.id} for ${email} NOT healed — recorded status ${order.status} is not a completed payment`);
            continue;
        }
        const prior = Object.values(db.entitlements)
            .flat()
            .find((e) => e.orderId === order.id);
        if (!prior) {
            // H4-02 fence, claim side: same rule as the Supabase path — an
            // unmatched ladder order heals only when the account now holds
            // the prerequisite (listEntitlements reads the live store, so a
            // guide healed earlier in this loop counts).
            const claimRung = ladderRung(order.productSlug ?? "");
            if (claimRung &&
                !ladderPrerequisiteHeld(await store.listEntitlements(srvUser.id), order.productSlug ?? "")) {
                console.log(`[claim] dev order ${order.id} for ${email} NOT healed — ladder prerequisite ${claimRung.prerequisite} not owned (H4-02 fence)`);
                continue;
            }
            // PLUS10 fence, claim side: same rule as the Supabase path — an
            // unmatched PLUS-priced order heals only when the claiming
            // account actively holds PLUS with cap room. (Cap savings are
            // counted from the account's attached orders; orders healed
            // earlier in this loop attach as the loop goes, so a burst of
            // discounted unmatched orders still meets the cap in sequence.)
            {
                const buyerEnts = await store.listEntitlements(srvUser.id);
                const buyerOrders = db.orders
                    .filter((o) => o.userId === srvUser.id)
                    .map((o) => ({ productSlug: o.productSlug, amountCents: o.amountCents, status: o.status, createdAt: o.createdAt }));
                const fence = plusDiscountFence(buyerEnts, buyerOrders, order.productSlug ?? "", order.amountCents);
                if (!fence.ok) {
                    console.log(`[claim] dev order ${order.id} for ${email} NOT healed — PLUS10 fence: ${fence.reason} (member price requires an active PLUS term with cap room)`);
                    continue;
                }
            }
            // BYOB heal (lib/byob.ts): an unmatched bundle-pick order
            // heals into its COMPONENTS, provisioned from the pick
            // recorded on the row at delivery — re-validated here. A row
            // whose recorded pick fails validation does NOT heal: it
            // stays unmatched for human reconciliation (the heal never
            // invents a pick, and never grants a bare byob-N row).
            if (order.productSlug && byobPickCount(order.productSlug) !== null) {
                const verdict = validateByobPicks(order.byob?.picks ?? [], order.productSlug);
                if (!verdict.ok) {
                    console.log(`[claim] dev order ${order.id} for ${email} NOT healed — BYOB pick ${verdict.reason}: ${verdict.detail} (reconcile by hand)`);
                    continue;
                }
                for (const pick of verdict.picks) {
                    const component = await store.grantEntitlement(srvUser.id, pick, "purchase", order.id, null);
                    await assignVoucherForGrant(srvUser.id, component);
                    await assignComponentCodeForGrant(srvUser.id, component);
                }
            }
            else {
                const ent = await store.grantEntitlement(srvUser.id, order.productSlug ?? "", "purchase", order.id, termDaysForSlug(order.productSlug));
                await assignVoucherForGrant(srvUser.id, ent);
                await assignComponentCodeForGrant(srvUser.id, ent);
                // Run Pack: grantEntitlement just wrote the marker on THIS heal
                // (the !prior branch is the only mint site — a prior marker
                // skips it entirely), so mint the pack's tokens for the mirror
                // account the webhook would have granted to.
                if (order.productSlug === RUN_PACK_SLUG) {
                    await mintRunPackUnlocksForClaim(srvUser, order.id);
                }
            }
        }
        order.userId = srvUser.id;
        healed++;
        console.log(`[claim] healed unmatched dev order ${order.id} (${order.productSlug}) into ${email}'s library`);
    }
    if (healed)
        await persist();
    return healed;
}
/**
 * Webhook entry point for refund / dispute events: expire the entitlements
 * the purchase granted and mark the order. Expiry (not deletion) keeps the
 * audit row; every access predicate already treats an expired entitlement
 * as no access. Returns how many entitlements were revoked.
 *
 * Match order (first hit wins): the order id recorded at grant time → the
 * buyer's entitlement for the named product → (subscription-invoice refunds
 * carry neither) the buyer's term entitlements.
 */
export async function revokeForOrder(input) {
    if (supabaseConfigured())
        return revokeForOrderSupabase(input);
    return revokeForOrderDev(input);
}
async function revokeForOrderDev(input) {
    const db = await load();
    const nowIso = new Date().toISOString();
    let revoked = 0;
    const expire = (e) => {
        if (!e.expiresAt || new Date(e.expiresAt).getTime() > Date.now()) {
            e.expiresAt = nowIso;
            revoked++;
        }
    };
    const order = db.orders.find((o) => o.id === input.orderId);
    if (order)
        order.status = input.status;
    // Tier 1: entitlements carrying this order id.
    for (const list of Object.values(db.entitlements)) {
        for (const e of list)
            if (e.orderId === input.orderId)
                expire(e);
    }
    // Tier 2: the buyer's entitlement for the named product.
    if (revoked === 0) {
        const store = new DevFileStore();
        const user = input.userEmail ? await store.findUserByEmail(input.userEmail) : null;
        if (user && input.productSlug) {
            for (const e of db.entitlements[user.id] ?? []) {
                if (e.productSlug === input.productSlug && e.source === "purchase")
                    expire(e);
            }
        }
        else if (user) {
            // Tier 3: term entitlements (subscription-invoice refund shape).
            for (const e of db.entitlements[user.id] ?? []) {
                if (e.expiresAt && e.source === "purchase")
                    expire(e);
            }
        }
    }
    await persist();
    // Runbook carve-out: an UNREVEALED voucher code whose order was revoked
    // returns to inventory. Revealed codes are untouched (never re-sold).
    if (revoked > 0) {
        await releaseVoucherForOrder(input.orderId);
        await releaseComponentCodesForOrder(input.orderId);
    }
    console.log(`[webhook] ${input.status} order ${input.orderId} — revoked ${revoked} entitlement(s)`);
    return revoked;
}
async function revokeForOrderSupabase(input) {
    if (!supabaseAdminConfigured()) {
        console.error(`[webhook] SUPABASE_SERVICE_ROLE_KEY unset — cannot revoke for order ${input.orderId}`);
        return 0;
    }
    const admin = supabaseAdmin();
    const nowIso = new Date().toISOString();
    const orderRes = await admin
        .from("orders")
        .update({ status: input.status })
        .eq("id", input.orderId)
        .select("id");
    if (orderRes.error) {
        console.error(`[webhook] order status update failed for ${input.orderId}: ${orderRes.error.message}`);
    }
    // Tier 1: entitlements carrying this order id.
    const tier1 = await admin
        .from("entitlements")
        .update({ expires_at: nowIso })
        .eq("order_id", input.orderId)
        .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
        .select("id");
    if (tier1.error) {
        console.error(`[webhook] revoke tier 1 failed for ${input.orderId}: ${tier1.error.message}`);
        return 0;
    }
    let revoked = tier1.data?.length ?? 0;
    if (revoked === 0) {
        // Resolve the buyer for the fallback tiers.
        let userId = null;
        if (input.userId) {
            const byId = await admin.from("profiles").select("id").eq("id", input.userId).maybeSingle();
            if (byId.data)
                userId = byId.data.id;
        }
        if (!userId && input.userEmail) {
            const byEmail = await admin
                .from("profiles")
                .select("id")
                .eq("email", input.userEmail.trim().toLowerCase())
                .maybeSingle();
            if (byEmail.data)
                userId = byEmail.data.id;
        }
        if (userId) {
            let q = admin
                .from("entitlements")
                .update({ expires_at: nowIso })
                .eq("user_id", userId)
                .eq("source", "purchase")
                .or(`expires_at.is.null,expires_at.gt.${nowIso}`);
            // Tier 2 matches the named product; tier 3 (no product known) limits
            // itself to term entitlements so a subscription refund can't strip
            // unrelated permanent packets.
            q = input.productSlug ? q.eq("product_slug", input.productSlug) : q.not("expires_at", "is", null);
            const tier23 = await q.select("id");
            if (tier23.error) {
                console.error(`[webhook] revoke fallback failed for ${input.orderId}: ${tier23.error.message}`);
            }
            else {
                revoked = tier23.data?.length ?? 0;
            }
        }
    }
    // Runbook carve-out, same as the dev path: an UNREVEALED voucher code
    // whose order was revoked returns to inventory; revealed codes never do.
    if (revoked > 0) {
        await releaseVoucherForOrder(input.orderId);
        await releaseComponentCodesForOrder(input.orderId);
    }
    console.log(`[webhook] ${input.status} order ${input.orderId} — revoked ${revoked} entitlement(s)`);
    return revoked;
}
