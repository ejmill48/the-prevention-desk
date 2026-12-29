-- The Prevention Desk — 0006: TEI (technology-enhanced item) support
-- TEI Engine Build (Oct 17, 2026). ADDITIVE ONLY — 0001–0005 untouched.
-- Apply AFTER 0005 at the launch sitting (sitting order becomes
-- 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → entitlements(order_id) index).
--
-- Two additive schema extensions, so the engine's multi-select ("multi")
-- and ordering ("order") question formats can persist end to end:
--
-- 1) attempt_answers: 0001 shaped an answer as ONE integer
--    (chosen_index NOT NULL). A multi answer is a SET of indices and an
--    order answer is a SEQUENCE — neither fits. chosen_index becomes
--    nullable (single-answer rows keep writing it exactly as before),
--    and two nullable integer[] columns carry the TEI shapes, with
--    question_type recording which shape a row holds. The shape check
--    makes a mismatched row (e.g. a set on a single item) uninsertable.
--
-- 2) questions: the imported bank table gains the type + key columns the
--    webapp's Question type carries (lib/types.ts). Defaults make every
--    existing row a valid 'single' item with its key in answer_index,
--    untouched. TEI rows (when the pilot integration imports them) carry
--    answer_index = -1 as a sentinel and their key in answer_indices /
--    correct_order. NOTE: answer_index stays NOT NULL by design — the
--    sentinel keeps the 0001 constraint intact.

alter table public.attempt_answers alter column chosen_index drop not null;

alter table public.attempt_answers
  add column if not exists chosen_set integer[],
  add column if not exists chosen_order integer[],
  add column if not exists question_type text not null default 'single';

alter table public.attempt_answers drop constraint if exists attempt_answers_question_type_check;
alter table public.attempt_answers add constraint attempt_answers_question_type_check
  check (question_type in ('single', 'multi', 'order'));

alter table public.attempt_answers drop constraint if exists attempt_answers_shape_check;
alter table public.attempt_answers add constraint attempt_answers_shape_check
  check (
    (question_type = 'single' and chosen_index is not null and chosen_set is null and chosen_order is null)
    or (question_type = 'multi' and chosen_index is null and chosen_set is not null and chosen_order is null)
    or (question_type = 'order' and chosen_index is null and chosen_set is null and chosen_order is not null)
  );

alter table public.questions
  add column if not exists question_type text not null default 'single',
  add column if not exists answer_indices integer[],
  add column if not exists correct_order integer[];

alter table public.questions drop constraint if exists questions_question_type_check;
alter table public.questions add constraint questions_question_type_check
  check (question_type in ('single', 'multi', 'order'));

alter table public.questions drop constraint if exists questions_shape_check;
alter table public.questions add constraint questions_shape_check
  check (
    (question_type = 'single' and answer_indices is null and correct_order is null)
    or (question_type = 'multi' and answer_index = -1 and answer_indices is not null and correct_order is null)
    or (question_type = 'order' and answer_index = -1 and answer_indices is null and correct_order is not null)
  );
