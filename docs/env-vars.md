# Webapp environment variables

This inventory covers environment-variable names read by code under `webapp/`, including the app and its development/audit scripts. No variable values are included. Generated tutor-gate build files are listed where they contain a read.

## Webapp runtime

| Name | Reader files | What it controls |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | `webapp/lib/tutor/config.ts`, `webapp/scripts/pregenerate-explanations.mjs`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Enables authenticated Anthropic requests for tutor and explanation generation. |
| `ANTHROPIC_WORKSPACE_ID` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Associates tutor requests with an Anthropic workspace. |
| `CAREER_REVIEW_MODEL` | `webapp/lib/career-review.server.ts`, `webapp/lib/gethired-commentary.server.ts` | Selects the model used for career review and GetHired commentary. |
| `CAREER_REVIEW_PROVIDER` | `webapp/lib/career-review.server.ts` | Selects the provider for career-review generation. |
| `GETHIRED_COMMENTARY_MODEL` | `webapp/lib/gethired-commentary.server.ts` | Selects the model used for GetHired commentary. |
| `GETHIRED_COMMENTARY_PROVIDER` | `webapp/lib/gethired-commentary.server.ts` | Selects the provider for GetHired commentary. |
| `GATE_ENABLED` | `webapp/proxy.ts` | Enables or disables the site access gate. |
| `GATE_PASSWORD` | `webapp/app/api/gate/route.ts`, `webapp/proxy.ts` | Validates gate access and its session cookie. |
| `NEXT_RUNTIME` | `webapp/instrumentation.ts` | Restricts instrumentation setup to the supported server runtime. |
| `NODE_ENV` | `webapp/components/SwRegister.tsx` | Prevents service-worker registration outside production. |
| `NEXT_PUBLIC_CLARITY_ID` | `webapp/lib/clarity.ts` | Configures the Microsoft Clarity analytics identifier. |
| `NEXT_PUBLIC_GOATCOUNTER_CODE` | `webapp/lib/analytics.ts` | Configures the GoatCounter analytics site code. |
| `NEXT_PUBLIC_SUPABASE_URL` | `webapp/app/api/dev/comp/route.ts`, `webapp/app/api/dev/diagnostic-grant/route.ts`, `webapp/app/api/dev/discount-codes/route.ts`, `webapp/app/api/dev/entitlements/route.ts`, `webapp/app/api/dev/owner-grant/route.ts`, `webapp/app/api/dev/refund-class/route.ts`, `webapp/app/api/dev/register/route.ts`, `webapp/app/api/dev/reviewer/route.ts`, `webapp/app/api/webhooks/klaviyo/route.ts`, `webapp/app/api/webhooks/lemonsqueezy/route.ts`, `webapp/lib/auth.supabase.ts`, `webapp/lib/auth.tsx`, `webapp/lib/supabase.server.ts`, `webapp/scripts/owner-grant.mjs`, `webapp/scripts/tutor-gate/.build/lib/auth.supabase.js`, `webapp/scripts/tutor-gate/.build/lib/supabase.server.js` | Configures the Supabase project used by authentication, server clients, API routes, and scripts. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `webapp/lib/auth.supabase.ts`, `webapp/lib/auth.tsx`, `webapp/lib/supabase.server.ts`, `webapp/scripts/tutor-gate/.build/lib/auth.supabase.js`, `webapp/scripts/tutor-gate/.build/lib/supabase.server.js` | Configures the public Supabase client used by authentication and server helpers. |
| `SUPABASE_SERVICE_ROLE_KEY` | `webapp/lib/supabase.server.ts`, `webapp/scripts/owner-grant.mjs`, `webapp/scripts/tutor-gate/.build/lib/supabase.server.js` | Authorizes privileged server-side Supabase operations. |
| `LAUNCH_LIST_SUPABASE_URL` | `webapp/app/api/launch-list/route.ts` | Configures the Supabase project used by the launch-list endpoint. |
| `LAUNCH_LIST_SUPABASE_ANON_KEY` | `webapp/app/api/launch-list/route.ts` | Configures the Supabase client used by the launch-list endpoint. |
| `KLAVIYO_API_BASE_URL` | `webapp/app/api/launch-list/route.ts`, `webapp/lib/creation-signal.server.ts` | Selects the Klaviyo API endpoint for list and creation-signal operations. |
| `KLAVIYO_PRIVATE_API_KEY` | `webapp/app/api/launch-list/route.ts`, `webapp/lib/creation-signal.server.ts` | Authenticates server-side Klaviyo API requests. |
| `KLAVIYO_WEBHOOK_SECRET` | `webapp/app/api/webhooks/klaviyo/route.ts` | Verifies incoming Klaviyo webhook requests. |
| `LEMONSQUEEZY_API_BASE_URL` | `webapp/lib/lemonsqueezy.server.ts`, `webapp/scripts/tutor-gate/.build/lib/lemonsqueezy.server.js` | Selects the Lemon Squeezy API endpoint. |
| `LEMONSQUEEZY_API_KEY` | `webapp/lib/lemonsqueezy.server.ts`, `webapp/scripts/tutor-gate/.build/lib/lemonsqueezy.server.js` | Authenticates server-side Lemon Squeezy API requests. |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | `webapp/app/api/webhooks/lemonsqueezy/route.ts` | Verifies incoming Lemon Squeezy webhook requests. |
| `LEMONSQUEEZY_TD_MEMBER_CODE` | `webapp/lib/checkout.ts` | Provides the server-side fallback discount code for Training Division member-seat checkout. |
| `NEXT_PUBLIC_LEMONSQUEEZY_TD_MEMBER_CODE` | `webapp/lib/checkout.ts` | Configures the public discount code for Training Division member-seat checkout. |
| `NEXT_PUBLIC_LS_STORE_ID` | `webapp/lib/checkout.ts`, `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Identifies the Lemon Squeezy store used to form checkout links. |
| `NEXT_PUBLIC_LS_STORE_SLUG` | `webapp/lib/checkout.ts`, `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Identifies the Lemon Squeezy store slug used by checkout configuration. |
| `NEXT_PUBLIC_LS_VARIANTS` | `webapp/lib/checkout.ts`, `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Maps product slugs to Lemon Squeezy variant identifiers for checkout. |
| `NEXT_PUBLIC_LS_VARIANT_UUIDS` | `webapp/lib/checkout.ts`, `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Maps product slugs to Lemon Squeezy variant UUIDs for checkout. |
| `NEXT_PUBLIC_LS_RESERVATION_VARIANTS` | `webapp/lib/reservations.ts` | Maps reservation products to their Lemon Squeezy variant identifiers. |
| `NEXT_PUBLIC_LS_RESERVATION_UUIDS` | `webapp/lib/reservations.ts` | Maps reservation products to their Lemon Squeezy variant UUIDs. |
| `NEXT_PUBLIC_PURCHASE_SEAM` | `webapp/lib/checkout.ts` | Selects the purchase-flow seam used by checkout. |
| `PURCHASE_SEAM` | `webapp/lib/stripe.server.ts` | Selects the purchase-flow seam used by the Stripe server integration. |
| `STRIPE_SECRET_KEY` | `webapp/lib/stripe.server.ts` | Authenticates server-side Stripe requests. |
| `STRIPE_WEBHOOK_SECRET` | `webapp/app/api/webhooks/stripe/route.ts`, `webapp/lib/stripe.server.ts` | Verifies incoming Stripe webhook requests. |
| `SHOPIFY_ADMIN_ACCESS_TOKEN` | `webapp/lib/component-codes.server.ts`, `webapp/scripts/tutor-gate/.build/lib/component-codes.server.js` | Authenticates Shopify Admin API operations for component codes. |
| `SHOPIFY_SHOP_DOMAIN` | `webapp/lib/component-codes.server.ts`, `webapp/scripts/tutor-gate/.build/lib/component-codes.server.js` | Selects the Shopify shop for component-code operations. |
| `RESEND_API_KEY` | `webapp/lib/gift-mail.server.ts` | Authenticates email delivery through Resend. |
| `RESEND_FROM` | `webapp/lib/gift-mail.server.ts` | Selects the sender identity for gift-delivery email. |
| `OPS_RESEND_SECRET` | `webapp/app/api/internal/ops/resend-gift-delivery/route.ts` | Authorizes the internal gift-delivery resend endpoint. |
| `PD_DEV_ROUTES` | `webapp/app/api/lab/telemetry/route.ts`, `webapp/lib/devroutes.ts` | Enables development-only API routes. |
| `PD_DEV_GRANT_SECRET` | `webapp/lib/devroutes.server.ts`, `webapp/scripts/comp-profiles.mjs`, `webapp/scripts/diagnostic-grant.mjs`, `webapp/scripts/owner-grant.mjs` | Authorizes protected development grant operations. |
| `PD_DEVDB_DIR` | `webapp/lib/academy-progress.server.ts`, `webapp/lib/b1-probe.server.ts`, `webapp/lib/bureau.server.ts`, `webapp/lib/cohort-aggregate.server.ts`, `webapp/lib/comp.server.ts`, `webapp/lib/component-codes.server.ts`, `webapp/lib/corrections-mail.server.ts`, `webapp/lib/diagnostic.server.ts`, `webapp/lib/discount-codes.server.ts`, `webapp/lib/fixwork.server.ts`, `webapp/lib/fr-character.server.ts`, `webapp/lib/gauge.server.ts`, `webapp/lib/gift-mail.server.ts`, `webapp/lib/kids-consent-mail.server.ts`, `webapp/lib/kids-consent.server.ts`, `webapp/lib/lookup-benchmark.server.ts`, `webapp/lib/member-files.server.ts`, `webapp/lib/mini-diagnostic.server.ts`, `webapp/lib/mobile-tokens.server.ts`, `webapp/lib/observability.server.ts`, `webapp/lib/qotd-submit.server.ts`, `webapp/lib/rail-state.server.ts`, `webapp/lib/recordings.server.ts`, `webapp/lib/refund-class.server.ts`, `webapp/lib/rep-log.server.ts`, `webapp/lib/reviewer.server.ts`, `webapp/lib/scenario-telemetry.server.ts`, `webapp/lib/second-attempt.server.ts`, `webapp/lib/store.server.ts`, `webapp/lib/teen-account-mail.server.ts`, `webapp/lib/teen-account.server.ts`, `webapp/lib/teen-tutor-progress.server.ts`, `webapp/lib/tutor/store.ts`, `webapp/lib/vouchers.server.ts`, `webapp/scripts/diagnostic-interval-harness.mjs`, `webapp/scripts/reviewer-harness.mjs`, `webapp/scripts/tutor-gate/.build/lib/bureau.server.js`, `webapp/scripts/tutor-gate/.build/lib/component-codes.server.js`, `webapp/scripts/tutor-gate/.build/lib/discount-codes.server.js`, `webapp/scripts/tutor-gate/.build/lib/mobile-tokens.server.js`, `webapp/scripts/tutor-gate/.build/lib/observability.server.js`, `webapp/scripts/tutor-gate/.build/lib/store.server.js`, `webapp/scripts/tutor-gate/.build/lib/tutor/store.js`, `webapp/scripts/tutor-gate/.build/lib/vouchers.server.js` | Selects the directory used for local development databases. |
| `PD_COMPONENT_REDEEMED_CODES` | `webapp/lib/component-codes.server.ts`, `webapp/scripts/tutor-gate/.build/lib/component-codes.server.js` | Provides a local redeemed-code data fixture. |
| `PD_OBSERVABILITY_PATH` | `webapp/lib/observability.server.ts`, `webapp/scripts/tutor-gate/.build/lib/observability.server.js` | Overrides the local observability data-file location. |
| `PD_DEV_FIXTURE_CRITERIA` | `webapp/lib/recordings-coaching.server.ts` | Enables development fixture criteria for recording coaching. |
| `PD_SPONSOR_CONTINUATION` | `webapp/lib/sponsor-continuation.ts`, `webapp/scripts/cohort-aggregate-harness.mjs` | Enables sponsor-continuation behavior in the cohort workflow. |
| `PLUS_RATE_LOCK_ENABLED` | `webapp/lib/plus-rate-lock.ts` | Enables the PLUS rate-lock feature. |
| `RECORDING_COACHING_MODEL` | `webapp/lib/recordings-coaching.server.ts` | Selects the model used for recording-coaching generation. |
| `RECORDING_COACHING_PROVIDER` | `webapp/lib/recordings-coaching.server.ts` | Selects the provider for recording-coaching generation. |
| `TUTOR_ENABLED` | `webapp/lib/tutor/config.ts`, `webapp/scripts/remediation-tutor-refusals.mjs`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js`, `webapp/scripts/tutor-gate/budget-proofs.mjs`, `webapp/scripts/tutor-gate/gate-lib.mjs` | Enables tutor functionality and related audit paths. |
| `TUTOR_PUBLIC_ENABLED` | `webapp/lib/tutor/standup.ts` | Controls whether tutor is available through the public standup flow. |
| `TUTOR_PROVIDER` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js`, `webapp/scripts/tutor-gate/budget-proofs.mjs`, `webapp/scripts/tutor-gate/gate-lib.mjs` | Selects the tutor model provider. |
| `TUTOR_MODEL_EXPLAIN` | `webapp/lib/tutor/config.ts`, `webapp/scripts/pregenerate-explanations.mjs`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Selects the model used for tutor explanations. |
| `TUTOR_MODEL_PLAN` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Selects the model used for tutor planning. |
| `TUTOR_CAP_FREE` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Configures tutor usage limits for free-tier users. |
| `TUTOR_CAP_OWNER` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Configures tutor usage limits for owner accounts. |
| `TUTOR_CAP_PLAN` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Configures tutor usage limits for plan-tier users. |
| `TUTOR_CAP_PLUS` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js` | Configures tutor usage limits for PLUS-tier users. |
| `TUTOR_MONTHLY_BUDGET_USD` | `webapp/lib/tutor/config.ts`, `webapp/scripts/remediation-tutor-audit.mjs`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js`, `webapp/scripts/tutor-gate/budget-proofs.mjs` | Sets the tutor's monthly spending budget. |
| `TUTOR_EVAL_USER_IDS` | `webapp/lib/tutor/config.ts`, `webapp/scripts/tutor-gate/.build/lib/tutor/config.js`, `webapp/scripts/tutor-gate/budget-proofs.mjs`, `webapp/scripts/tutor-gate/proofs.mjs` | Identifies users included in tutor evaluation flows. |
| `APP_VAULT_KEY_MEMBER` | `webapp/lib/vault.server.ts` | Supplies the server-side key for the member vault tier. |
| `APP_VAULT_KEY_PLUS` | `webapp/lib/vault.server.ts` | Supplies the server-side key for the PLUS vault tier. |

## Development and audit scripts

| Name | Reader files | What it controls |
| --- | --- | --- |
| `A11Y_SET` | `webapp/scripts/accessibility-axe.mjs`, `webapp/scripts/accessibility-dom-census.mjs` | Selects the accessibility audit set. |
| `ANNEX11_SNAP` | `webapp/scripts/annex11-measurement-harness.mjs` | Selects the snapshot used by the measurement harness. |
| `CFT` | `webapp/scripts/creation-signal-harness.mjs` | Locates the browser executable used by the creation-signal harness. |
| `PUPCORE` | `webapp/scripts/creation-signal-harness.mjs` | Locates the Puppeteer Core module used by the creation-signal harness. |
| `HOME` | `webapp/scripts/annex11-measurement-harness.mjs`, `webapp/scripts/build-sprint-2024-dispositions.mjs` | Locates user-home-relative harness input and output files. |
| `KEEP_DEVDB` | `webapp/scripts/reservation-claim-harness.mjs`, `webapp/scripts/reservation-harness.mjs` | Controls whether reservation harness databases are retained after a run. |
| `PD_DEL_PORT` | `webapp/scripts/account-deletion-audit.mjs` | Overrides the account-deletion audit server port. |
| `PD_DEV_ANON_KEY` | `webapp/scripts/trustfix-audit.mjs` | Supplies the development Supabase client credential used by the audit. |
| `PD_DEV_SERVICE_KEY` | `webapp/scripts/trustfix-audit.mjs` | Supplies the privileged development Supabase credential used by the audit. |
| `PD_DEV_URL` | `webapp/scripts/trustfix-audit.mjs` | Selects the development Supabase endpoint used by the audit. |
| `PD_HARNESS_PREPARED` | `webapp/scripts/discount-codes-harness.mjs` | Indicates that the discount-code harness setup has been prepared. |
| `PD_OWNER_SKIP_BUILD` | `webapp/scripts/owner-grant-audit.mjs` | Controls whether the owner-grant audit skips its build step. |
| `PD_PREIMAGE` | `webapp/scripts/reservation-plus-standdown-harness.mjs` | Selects the pre-image input for the reservation stand-down harness. |
| `PD_REFUND_CLASS_PORT` | `webapp/scripts/refund-class-harness.mjs` | Overrides the refund-class harness server port. |
| `PD_WELCOME_GOLDENS` | `webapp/scripts/site-help-audit.mjs` | Selects the golden fixture used by the site-help audit. |
| `REPLOG_BASE` | `webapp/scripts/rep-log-harness.mjs` | Selects the base address used by the rep-log harness. |
| `SEED_SRC` | `webapp/scripts/discount-codes-harness.mjs` | Selects the source file copied into the discount-code harness database. |
| `SEED_DST` | `webapp/scripts/discount-codes-harness.mjs` | Selects the destination path for the discount-code harness seed copy. |
| `TDOC1_REPO` | `webapp/scripts/tutor-eval-harness.mjs` | Selects the repository used to load tutor-evaluation fixtures. |
| `TMPDIR` | `webapp/scripts/recordings-audit.mjs`, `webapp/scripts/reservation-claim-harness.mjs`, `webapp/scripts/reservation-harness.mjs` | Selects the temporary-file location used by audit and reservation harnesses. |
| `TUTOR_GATE_GOLDEN` | `webapp/scripts/tutor-gate/gate-lib.mjs` | Selects the golden fixture used by the tutor-gate audit. |
| `PD_PACKET_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/background-packet-audit.mjs` | Pins the background-packet audit server port. |
| `PD_CAREER_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/career-path-audit.mjs` | Pins the career-path audit server port. |
| `PD_COMPONENT_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/component-codes-audit.mjs` | Pins the component-codes audit server port. |
| `PD_EDITION_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/edition-tab-audit.mjs` | Pins the edition-tab audit server port. |
| `PD_FORK3_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/fork3-collections-audit.mjs` | Pins the fork3 collections audit server port. |
| `PD_GETHIRED_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/gethired-audit.mjs` | Pins the GetHired audit server port. |
| `PD_GHI_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/gethired-interview-audit.mjs` | Pins the GetHired interview audit server port. |
| `PD_PROFILE_TAG_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/gethired-profile-tag-audit.mjs` | Pins the profile-tag audit server port. |
| `PD_GETHIRED_WEBHOOK_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/gethired-webhook-audit.mjs` | Pins the GetHired webhook audit server port. |
| `PD_IBC_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/ibc-dispatch-acceptance.mjs` | Pins the IBC dispatch audit server port. |
| `PD_MEMBERFILES_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/member-files-audit.mjs` | Pins the member-files audit server port. |
| `PD_OWNER_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/owner-grant-audit.mjs` | Pins the owner-grant audit server port. |
| `PD_PRORECORD_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/professional-record-audit.mjs` | Pins the professional-record audit server port. |
| `PD_PROFILE_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/profile-library-audit.mjs` | Pins the profile-library audit server port. |
| `PD_RECORDINGS_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/recordings-audit.mjs` | Pins the recordings audit server port. |
| `PD_REMEDIATION_AUTH_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/remediation-auth-events.mjs` | Pins the remediation auth-events audit server port. |
| `PD_REMEDIATION_DEL_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/remediation-deletion-audit.mjs` | Pins the remediation deletion audit server port. |
| `PD_REMEDIATION_WEBHOOK_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/remediation-webhook-audit.mjs` | Pins the remediation webhook audit server port. |
| `PD_RUNSTATE_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/runstate-audit.mjs` | Pins the run-state audit server port. |
| `PD_SITEHELP_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/site-help-audit.mjs` | Pins the site-help audit server port. |
| `PD_TEI_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/tei-audit.mjs` | Pins the TEI audit server port. |
| `PD_TEST_ACCESS_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/test-access.mjs` | Pins the test-access audit server port. |
| `PD_TIERFIX_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/tierfix-audit.mjs` | Pins the tierfix audit server port. |
| `PD_TUTOR_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/tutor-audit.mjs` | Pins the tutor audit server port. |
| `PD_EVAL_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/tutor-eval-harness.mjs` | Pins the tutor-evaluation server port. |
| `PD_UPGRADE_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/upgrade-access-audit.mjs` | Pins the upgrade-access audit server port. |
| `PD_VOUCHER_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/voucher-audit.mjs` | Pins the voucher audit server port. |
| `PD_WEBHOOK_CURE_PORT` | `webapp/scripts/harness-hygiene.mjs` via `webapp/scripts/webhook-cure-audit.mjs` | Pins the webhook-cure audit server port. |

## Legacy tutor-gate build variables

These names are read by generated checkout code retained under `webapp/scripts/tutor-gate/.build/`; they are not read by the corresponding current source module unless also listed above.

| Name | Reader file | What it controls |
| --- | --- | --- |
| `LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Provides the generated checkout module's legacy server-side PLUS discount-code fallback. |
| `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | `webapp/scripts/tutor-gate/.build/lib/checkout.js` | Provides the generated checkout module's legacy public PLUS discount code. |
