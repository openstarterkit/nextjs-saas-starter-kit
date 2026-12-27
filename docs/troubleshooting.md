# Troubleshooting

The problems that come up most on a first run and on a first deploy, each with what causes it and where it is explained in full.

## Installing and starting

**npm says it skipped some install scripts.** Expected: the kit does not need them, and there is nothing to approve. See [Getting started](./getting-started.md#1-clone-and-install).

**Node prints an SSL warning at every start.** The connection string ends with `?sslmode=require`. Change it to `?sslmode=verify-full`.

**A Prisma command says *"The datasource.url property is required in your Prisma config file"*.** It found no `DATABASE_URL`. Put it in `.env.local`, the file the app and the Prisma commands both read.

**A page shows a key, like `docs.title`, instead of the text.** A client component reads a namespace its area does not list. Add it in `src/i18n/scopes.ts`: `npm test` names the file and the list. See [Languages](./i18n.md#urls).

## Signing in

**The Google or GitHub button is missing.** It shows only when both keys of that provider are set. Set them and restart the dev server.

**The provider refuses the redirect.** The callback URL registered with the provider has to match your address exactly, so production needs its own, and `NEXT_PUBLIC_APP_URL` has to be the address people visit, with no trailing slash. See [OAuth providers](./oauth-providers.md).

**The magic link and the password reset are missing.** They need an email provider: set `RESEND_API_KEY`. See [Email](./email.md).

**You set your role to `ADMIN` and the Admin Panel is not there.** The session reads the role again within a minute. Wait, then reload.

## Email

**An email does not arrive.** Look for `[email] <kind> rejected by Resend` in the server log: it carries the reason. On a new deployment it is usually a domain that is not verified yet. See [When an email does not arrive](./email.md#when-an-email-does-not-arrive).

## Payments

**The payment went through and the plan is still Free.** The webhook did not arrive or was refused. Locally, `stripe listen` has to be running, and `STRIPE_WEBHOOK_SECRET` has to be the secret it printed. In production it is the secret of the endpoint in the Stripe dashboard, which is a different one. See [Stripe webhooks](./stripe-webhooks.md).

**Stripe Tax is on and no tax is charged.** Stripe Tax is not active in the Stripe dashboard, or has no registration for that place. See [Stripe Tax](./invoices-and-tax.md#stripe-tax).

## In production

**The migration reported success and the site still fails.** It probably ran against another database. Read the host and the name after the last `/` on the first line of `npm run check:deploy`. See [Database migrations](./database-migrations.md).

**Emails and reset links point to `localhost`.** `NEXT_PUBLIC_APP_URL` is not set in production. Set it and deploy again.

**The contact form refuses everybody after a few messages.** Away from Vercel, your proxy is not sending `x-forwarded-for`, so all visitors share one limit. See [Rate limiting](./rate-limiting.md#behind-a-proxy).
