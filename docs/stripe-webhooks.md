# Stripe webhooks

The kit learns about payments from Stripe's events, never from the page the customer comes back to. One handler receives them all, at `/api/webhooks/stripe`.

## Webhook events

The handler processes these events; select them when you create the production endpoint:

- `checkout.session.completed` (subscriptions and one-time payments)
- `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed` (only needed if you enable a delayed payment method)
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_failed`
- `charge.refunded`

## Testing locally

With test keys in `.env.local` and the [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Use card `4242 4242 4242 4242` in checkout. Useful checks: buy the Lifetime plan and confirm the `Purchase` row and the invoice in the billing page; resend the event (`stripe events resend <event_id>`) and confirm nothing duplicates; refund the payment in the dashboard and confirm the plan reverts to Free.

To see a free trial, sign up with a fresh account and pick the seeded Pro monthly plan: Checkout shows the free days, and after paying with the test card the billing page shows when the trial ends.

## Stripe webhooks in production

Create an endpoint in the Stripe dashboard (Developers → Webhooks) pointing to:

```
https://yourdomain.com/api/webhooks/stripe
```

Subscribe it to the events above, copy the signing secret into `STRIPE_WEBHOOK_SECRET` on Vercel, and redeploy. Use live keys (`sk_live_...`) on production only.

## The endpoint's API version

**Match the endpoint's API version to the kit's.** The kit pins its Stripe API version in `src/lib/stripe.ts` (`apiVersion`), but the endpoint has a version of its own, chosen when you create it, and the events it sends are shaped by that one. When the two differ, nothing complains: TypeScript checks against the kit's version while the handler reads fields that have moved. Pick the same version when you create the endpoint, then send a few test events (`stripe trigger checkout.session.completed`).

**Stripe does not let you change the version of an existing endpoint.** After an update that changes `apiVersion`, [Upgrading](./upgrading.md) says whether your endpoint still works as it is. To align it, create a new one with the same URL, the same events and the new version, put its signing secret in `STRIPE_WEBHOOK_SECRET`, deploy, then disable the old one.
