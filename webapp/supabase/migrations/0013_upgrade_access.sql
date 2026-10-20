-- The Prevention Desk — 0013: questions RLS — honor the Guide-Owner
-- System Upgrade (Hunt #4 fix pass, Oct 19, 2026).
--
-- Why: Proactive Hunt #4 finding H4-01 (S1). The six
-- {cert}-system-upgrade SKUs are the owner ladder's way of buying a
-- cert's Exam System; the webhook grants the purchased slug verbatim,
-- and buyers could read the paid bank only if BOTH access layers honor
-- it. lib/entitlements.ts canAccessSystem() refused the upgrade slug,
-- and this policy — its production mirror — did the same: a paid buyer
-- was walked to the Exam System door and locked out of it. The app
-- predicate is cured in the same pass; this migration carries the
-- identical clause here, in 0002's exact policy shape plus one line.
--
-- The pairing that keeps the cure honest (H4-02, same pass): an upgrade
-- entitlement OPENS the system, but RECEIVING one is fenced — the grant
-- path (lib/store.server.ts) refuses a ladder grant to an account that
-- does not already own the prerequisite guide, and the buy surface
-- never offers the rung without it. Neither half ships without the
-- other: access without the fence would open a standing discount leak;
-- the fence without access would keep stranding the ladder's own
-- buyers.
--
-- Placement: ADDITIVE policy replacement only — 0001…0012 are
-- untouched. Run at the sitting AFTER 0011 and BEFORE step 4's
-- test-order sweep: the sweep's new per-SKU upgrade proof (buy each
-- upgrade as a guide owner, open that cert's Exam System on the live
-- deployment) exercises exactly this policy. It is deliberately NOT
-- grouped with 0012_ops_grants, which runs later, after the sweep, by
-- its own design (see the Launch Sitting Checklist's OWNER GRANT step).
-- Rehearsed on the DEV project (imautqjkwvabsmsvovqa) before the
-- sitting; production is untouched until then.

drop policy "questions by access" on public.questions;
create policy "questions by access" on public.questions for select using (
  access = 'free'
  or (access = 'member' and auth.uid() is not null)
  or (access = 'paid' and (public.is_plus(auth.uid())
        or public.has_product(auth.uid(), cert || '-system')
        or public.has_product(auth.uid(), cert || '-system-upgrade')
        or public.has_product(auth.uid(), cert || '-exam-room-kit')
        or (cert = 'emt' and public.has_product(auth.uid(), 'emt-voucher-bundle'))
        or public.has_product(auth.uid(), 'systems-bundle')
        or public.has_product(auth.uid(), 'all-access')
        or public.has_product(auth.uid(), 'career-track')))
);
