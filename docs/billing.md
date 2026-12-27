# Billing & payments

The kit ships a complete Stripe integration: recurring subscriptions with optional free trials, one-time payments (lifetime deals), a usage-based example, promotion codes, invoices with their PDF, and optional Stripe Tax. Everything runs on your own Stripe account and your own prices; the seeded plans are placeholders to replace with your product's pricing.

## The data model

Three Prisma models drive billing (see `prisma/schema.prisma`):

| Model | What it stores |
|---|---|
| `Plan` | The single source of truth for every sellable tier: name, price, `interval` (`MONTH`, `YEAR` or `ONE_TIME`), the Stripe Price ID, features shown on the plan cards, `isActive`, and `trialDays` when the plan offers a free trial. |
| `Subscription` | One row per subscribed user, kept in sync by the webhook: status, current period, cancel flag, and `trialEndsAt` when the subscription started with a trial. |
| `Purchase` | One row per one-time payment, created by the webhook. The Stripe PaymentIntent ID is unique, which makes webhook retries harmless. |

To know what a user has, call `getEntitlement(userId)` from `src/lib/billing.ts`. It returns `lifetime`, `subscription` or `free` (lifetime wins when both exist) and is the pattern to copy when gating your own features:

```ts
import { getEntitlement } from "@/lib/billing"

const entitlement = await getEntitlement(session.user.id)
if (entitlement.kind === "free") {
  // show upgrade prompt
}
```

Every subscription and purchase belongs to one user: the kit has no organizations. If your product sells to teams, see [Teams and organizations](./authentication.md#teams-and-organizations).

## Subscriptions

The flow: the user picks a plan on `/dashboard/billing`, `POST /api/checkout` validates the price against the `Plan` table and opens Stripe Checkout in `subscription` mode, and the webhook (`/api/webhooks/stripe`) upserts the `Subscription` row when `checkout.session.completed` arrives. Plan changes, cancellations and payment methods are handled by the Stripe Customer Portal (`POST /api/billing/portal`): the kit deliberately ships no in-app proration logic.

A user with a live subscription cannot start a second checkout; the API returns 400 and points them at the portal.

## Free trials

Set `trialDays` on a plan and checkout offers that many free days, once per customer: [Trials and promotion codes](./trials-and-promotions.md).

## Promotion codes

One switch shows the code field in Checkout: [Trials and promotion codes](./trials-and-promotions.md#promotion-codes).

## One-time payments

A plan with `interval: "ONE_TIME"` is paid once and never renews: [One-time payments](./one-time-payments.md).

## Multiple tiers

The plan cards on `/dashboard/billing` render every active `Plan` row, with a monthly/yearly toggle when both intervals exist and a "Pay once" badge on one-time plans. To change your pricing you edit data, not components: update `prisma/seed.ts` (or the rows directly) and the UI follows.

Next to them sits an optional sales-led card, `src/components/billing/enterprise-card.ts`, which is not a `Plan` row and starts no checkout. It follows the toggle too: set its `yearly` block to show a different figure on the annual side, for instance `$500` "per month" against `$5,000` "per year". Leave `yearly` out and the card reads the same on both sides.

## Usage-based billing

A metered example ships inactive, with the helper that reports usage: [Usage-based billing](./usage-based-billing.md).

## Invoices

The billing page lists them with their PDF: [Invoices and tax](./invoices-and-tax.md).

## Stripe Tax

One switch, after a setup on Stripe's side that is easy to miss: [Invoices and tax](./invoices-and-tax.md#stripe-tax).

## Webhook events

Everything above is kept in sync by one webhook: [Stripe webhooks](./stripe-webhooks.md) has the events to select, the production endpoint and its API version.

## Testing locally

With test keys and the Stripe CLI: [Stripe webhooks](./stripe-webhooks.md#testing-locally).

## Without Stripe

Everything degrades gracefully when `STRIPE_SECRET_KEY` is unset: the billing page renders with checkout buttons disabled, the invoice list explains itself, `recordUsage()` no-ops, and `/api/checkout` returns a clear 503. The promotion code and Stripe Tax switches have no effect without a key. Demo mode (`DEMO_MODE="true"`) disables checkout too, so the public demo can show the billing UI on seeded data without a Stripe account.
