# HSW365 Automated Sales & Website Fulfillment — implementation contract

## Current production architecture
GitHub Pages QUEENEE frontend -> Supabase Edge Function `queenee` -> `queenee_orders`. The legacy `server.js` is **not** production. Existing orders, PIN owner login, voice/video packages, and manual payment methods must remain functional.

## Website offer (requested)
Website rebuild: **$1,500**, **$750 deposit**, **$750 balance before handoff**. Do not silently alter voice, video, or CallTwin prices; confirm bundle pricing separately. Existing live frontend and edge function still show $500; do not market $1,500 as active until both are updated and tested together.

## Workflow states
prospect_discovered -> audit_completed -> demo_queued -> demo_ready -> outreach_approved -> demo_sent -> signup -> deposit_pending -> deposit_verified -> build_queued -> building -> qa_review -> balance_pending -> balance_verified -> delivered -> support
Alternative terminal states: declined, unsubscribed, canceled, refunded, build_failed.
Keep outreach lifecycle separate from order payment lifecycle. Preserve existing status values for old orders; use a new fulfillment table rather than overwriting status semantics.

## Required services
1. Prospect finder: public business website audits; score verifiable deficiencies; deduplicate domains and email addresses; no fabricated audit findings.
2. Demo generator: private, expiring preview URL with fictional or approved content; no copying protected logos or testimonials without permission; no public indexing.
3. Outreach: send personalized emails from authorized account, honor opt-outs and bounces, maintain suppression list, rate limits and compliant business postal address. Use existing contractor outreach workflow; avoid duplicate sends.
4. Signup: consent, business information, approved scope, site ownership/domain verification, design requirements and customer approval.
5. Payment: create **order-specific** Stripe Checkout Sessions with `client_reference_id` and server-side price; verify signed `checkout.session.completed` or `payment_intent.succeeded` webhook, payment amount/currency and order ID; persist Stripe event IDs for idempotency. Never treat a return URL, Cash App/Zelle report or screenshot as verified payment. Manual payment methods require reconciliation before build.
6. Build worker: trigger only on `deposit_verified`, queue idempotently, generate preview, record artifact/version, retry transient errors and escalate failed builds. Target 2–3 business days, no unconditional guarantee.
7. QA: check navigation, mobile, accessibility, form delivery, SEO, security headers, content accuracy and broken links; flag issues for review.
8. Balance: collect and verify final $750 via a separate order-specific payment session. Only then authorize domain handoff, production deployment and credentials delivery.
9. Add-ons: integrate CALLTWIN and SECURE365 after the website pipeline is tested. Discover ESTIMATES365 implementation before wiring estimates or proposals.
10. Dashboard: counts and event audit log by status, payment ledger, due dates, retry/error queue, customer notifications, refund and cancellation handling.

## Safety and operations
- Use migrations with row-level security and a service-role-only fulfillment worker; never expose Stripe secrets, Supabase service role or owner PIN tokens in client code.
- Do not auto-deploy a customer domain without their authorization and domain control.
- Webhook endpoint must verify raw request body against Stripe signature and tolerate replay safely.
- Set up monitoring, alerts, queue concurrency limits and a manual pause switch.
- Staging test with Stripe test mode and fake prospect/customer data before enabling live outreach, billing or delivery.
- Existing GitHub Pages static pages must not be broken by backend changes.

## Rollout
Phase 1: inspect production Supabase schema, current frontend forms, existing checkout links and QUEENEE generation capabilities; identify exact repo for ESTIMATES365.
Phase 2: migrations, order-specific deposit checkout and verified webhook; staging tests.
Phase 3: private demos and prospect outreach integration.
Phase 4: build worker, QA, balance collection and gated delivery.
Phase 5: add-on integrations, monitoring, production rollout after end-to-end tests.

## Acceptance tests
- No build without verified deposit.
- Duplicate Stripe webhook produces one transition and one build job.
- Wrong order/amount/currency cannot advance status.
- Failed build is retryable, not marked delivered.
- No final handoff without verified balance.
- Suppressed prospect never receives outreach.
- Legacy orders and non-website packages remain intact.
