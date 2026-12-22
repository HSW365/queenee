# QUEENEE payment rollout checklist

The payment implementation is currently on a development branch. **Do not merge/deploy until verified in Stripe test mode and Supabase staging.**

## Environment
Set `STRIPE_SECRET_KEY` on the `queenee` Edge Function (never in GitHub Pages).
Set `STRIPE_WEBHOOK_SECRET` on `queenee-stripe-webhook`.
Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` server-side.
Optional `QUEENEE_PUBLIC_URL` points to the deployed QUEENEE frontend.

## Deployment
1. Review and merge the PR after testing; deploy `queenee` and `queenee-stripe-webhook` from matching commit.
2. Configure the webhook endpoint in Stripe for `checkout.session.completed`; disable JWT verification on this webhook endpoint so Stripe can deliver events. Signature verification in the function is mandatory.
3. Confirm `queenee_settings` has the correct owner-approved Zelle recipient and Cash App tag; do not assume any hard-coded handle is correct.
4. Test website order: $1,500 total, $750 deposit; bundle: $849 initial amount (website deposit plus current $99 CallTwin charge); other plans unchanged.
5. Verify successful test card payment marks order paid; canceled/failed payments do not. Test duplicate webhook, incorrect signature, wrong amount and wrong order ID.
6. Verify Zelle/Cash App "I sent it" sets `payment_reported`, never `paid`. Owner manually reconciles against actual bank/Cash App receipt before advancing.
7. Verify final $750 balance invoicing and confirmation separately before site handoff. The final-balance workflow and automated website builder are **not implemented yet**.
8. Confirm old orders remain intact and rollback is available.

## Operational limits
- Stripe may charge processing fees or hold payouts. No instant payout guarantee.
- Do not collect or store raw card numbers. Stripe Checkout handles card entry.
- Customer order numbers are for reconciliation, not proof of payment.
- A paid deposit does not yet trigger an automatic QUEENEE build; queue and delivery automation remain future work.
