# Usage-based billing

The kit includes a minimal metered example: a `recordUsage()` helper, an inactive "Pay as you go" plan in the seed, and this guide. To turn it on:

1. **Create a Billing Meter** in the Stripe dashboard (Billing → Meters → Create meter). Set the event name to `api_request` (or your own) and the aggregation to Sum.
2. **Create a metered price**: on your product, add a recurring price, choose "Usage-based", and select the meter. Copy the Price ID into `STRIPE_METERED_PRICE_ID`.
3. **Reseed and activate**: run `npm run db:seed`, then set `isActive: true` on the `metered-example` plan (edit the seed or update the row). The plan's `meterEventName` must match the meter's event name.
4. **Report usage** from your server code wherever the billable thing happens:

   ```ts
   import { recordUsage } from "@/lib/usage"

   // e.g. inside a server action or API route
   await recordUsage(session.user.id, "api_request")
   ```

   Pass a unique `identifier` when the caller might retry; Stripe uses it to dedupe meter events. The helper no-ops with a console warning when Stripe is not configured or the user has no Stripe customer yet, so instrumented code is safe everywhere.

Checkout handles metered prices automatically (they are sent without a quantity). Stripe invoices the accumulated usage at the end of each billing period.
