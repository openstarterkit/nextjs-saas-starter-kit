# Trials and promotion codes

Two ways to let somebody in for less: free days at the start of a subscription, and a discount code at checkout.

## Free trials

Set `trialDays` on a `Plan` (the seeded Pro monthly plan has 14) and checkout offers that many free days, through `subscription_data.trial_period_days`.

- **One trial per customer.** `trialDaysFor()` in `src/lib/billing.ts` gives no trial to anyone who has a `Subscription` row, and a cancelled subscription keeps its row. Without that rule, cancelling and checking out again would restart the trial every time. The plan cards apply the same rule, so they only promise a trial the checkout will give
- **The card is collected up front**, which is Checkout's default. The first charge happens when the trial ends, with no second step for the customer
- **During the trial** the subscription is `TRIALING`, which counts as access in `getEntitlement`. The billing page shows the end date, and the confirmation email says when the first charge happens
- **Reminder emails before the trial ends are Stripe's**: turn them on in the Stripe dashboard under Billing settings, rather than writing your own
- One-time plans never get a trial

## Promotion codes

Set `STRIPE_ALLOW_PROMOTION_CODES="true"` and Checkout shows a promotion code field. Create coupons and their codes in the Stripe dashboard (Product catalog → Coupons). The switch is off by default because the field appears whether or not any code exists, and an empty field sends customers looking for a discount that is not there.

An active discount shows on the billing page: the percentage or the amount, how long it lasts, and the code that applied it. It is read from Stripe when the page loads, so a coupon you end in Stripe disappears from the page with no webhook and no migration.

A coupon that lasts a number of months counts from when it is applied, a trial included: three months applied at the start of a 14-day trial cover about two and a half paid months.
