# Configuration

Every variable lives in [.env.example](../.env.example) with inline comments. Copy it to `.env.local` and fill in what you need: each feature turns on when its variables are set, and stays quietly off when they are not.

## Database

| Variable | Notes |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string. With Neon, use the pooled connection string here. |
| `DIRECT_URL` | Not read by the kit. Prisma 7 takes the connection from `DATABASE_URL` in `prisma.config.ts`, for the app and for migrations alike: to migrate over the direct (non-pooled) connection, set `DATABASE_URL` to it for that command, as [Database migrations](./database-migrations.md#against-production) shows. |

## Auth core

| Variable | Notes |
|---|---|
| `AUTH_SECRET` | Signs the session cookie and encrypts two-factor backup codes. Generate with `openssl rand -base64 32`. Changing it signs everyone out, and backup codes generated with the old value stop working. |
| `NEXT_PUBLIC_APP_URL` | Canonical URL of the app (`http://localhost:3000` in dev). Used in emails and reset links. |

## OAuth providers

| Variable | Notes |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Both set, the Google button shows. |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Optional. Both set, the GitHub button shows. |

Where to create them, and the callback URL each provider asks for: [OAuth providers](./oauth-providers.md).

## Email (Resend)

| Variable | Notes |
|---|---|
| `RESEND_API_KEY` | Enables all outgoing email: welcome, subscription, **magic link sign-in** and **password reset**. Without it, those two auth flows hide themselves in the UI. |
| `EMAIL_FROM` | Sender identity, e.g. `"YourApp <hello@yourdomain.com>"`. The domain must be verified in Resend. |

Setup: create an account at [resend.com](https://resend.com), verify your domain, create an API key. The DMARC record to add, and what to do when an email does not arrive, are in [Email](./email.md). Another provider (SMTP, Postmark, SES): see [Your own email provider](./email-providers.md).

## Stripe

1. Create an account at [stripe.com](https://stripe.com) and copy the **Secret key** into `STRIPE_SECRET_KEY` (and the publishable key into `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`).
2. Create your products and prices in the Stripe dashboard. The seed ships six example plans (Starter and Pro in monthly and yearly variants, a one-time Lifetime plan, and an inactive usage-based example) so checkout works out of the box; replace them with your own.
3. Copy the Price IDs into `STRIPE_STARTER_PRICE_ID` / `STRIPE_STARTER_YEARLY_PRICE_ID` / `STRIPE_PRO_PRICE_ID` / `STRIPE_PRO_YEARLY_PRICE_ID` / `STRIPE_LIFETIME_PRICE_ID` (or edit `prisma/seed.ts`), then run `npx prisma db seed`. `STRIPE_METERED_PRICE_ID` is only needed if you enable the usage-based example (see [Usage-based billing](./usage-based-billing.md)).
4. Webhooks locally, with the [Stripe CLI](https://stripe.com/docs/stripe-cli):

   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

   Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. Production webhooks are covered in [Stripe webhooks](./stripe-webhooks.md#stripe-webhooks-in-production); how the billing flows work (subscriptions, one-time, usage-based) is covered in [Billing](./billing.md).

Two optional switches, both off unless set to `"true"`:

| Variable | Notes |
|---|---|
| `STRIPE_ALLOW_PROMOTION_CODES` | Shows the promotion code field in Checkout. See [Promotion codes](./trials-and-promotions.md#promotion-codes). |
| `STRIPE_AUTOMATIC_TAX` | Turns on Stripe Tax in Checkout. Activate Stripe Tax in the Stripe dashboard first: with Tax not active, checkout still works and charges no tax. See [Stripe Tax](./invoices-and-tax.md#stripe-tax). |

## Rate limiting

| Variable | Notes |
|---|---|
| `UPSTASH_REDIS_REST_URL` | Optional. Unset, the limits live in each instance's memory, which on serverless means a request that lands elsewhere starts from zero. |
| `UPSTASH_REDIS_REST_TOKEN` | Optional. Set both and the same counters move to Upstash Redis, shared by every instance and region. |

What each limit protects, and which one gains most from a shared store: [Rate limiting](./rate-limiting.md).

## Flags and extras

| Variable | Notes |
|---|---|
| `DEMO_MODE` | `"true"` turns the deployment into a public demo: one-click shared accounts, real OAuth disabled, email-based auth forms hidden. Use an isolated database. See [A public demo](./public-demo.md). |
| `NEXT_PUBLIC_DEMO_URL` | On a marketing deployment, points the sign-in links at your demo instance, and they read *Demo* instead of *Sign in*. |
| `CRON_SECRET` | Demo deployments only. `vercel.json` schedules a daily reseed at 04:00 UTC so shared demo data does not drift; Vercel sends this value as a bearer token and the route refuses to run when it is unset, so an empty value just leaves the reset off. The route deletes every user, and `DEMO_MODE="true"` is the guard that keeps it away from a real database. |
| `KIT_SITE` | Leave it empty. Reserved for the deployment that sells the kit itself: `"true"` switches the landing copy, pricing (hand-written open source tiers plus a Pro waitlist instead of your `Plan` rows), FAQ, footer license links and the dashboard upsell to talk about the repository rather than about your product. See below. |
| `WAITLIST_ENABLED` | `"true"` turns on the forms that collect email addresses on their own: the one-line signup in the footer of every public page (which also needs an email provider) and, with `KIT_SITE`, the Pro waitlist. Off by default, so a deployment cannot start collecting addresses before its real privacy policy is live: the policy that ships is a placeholder. A signup you place yourself in a blog post is not affected. |
| `NEXT_PUBLIC_DISABLE_ANALYTICS` | `"true"` stops mounting Vercel Analytics. Left empty it stays on, which is the useful default on Vercel and the wrong one everywhere you would rather ship no analytics at all. |
| `NEXT_PUBLIC_REMOVE_BRANDING` | `"true"` removes the "Built with" footer badge. Free to use, no unlock. |
| `NEXT_PUBLIC_SHOW_FOOTER_WORDMARK` | `"true"` shows your product's name, large and faint, under the footer of the public pages. Off by default. |
| `NEXT_PUBLIC_GITHUB_URL` | Repo link shown in the navbar/footer. |
| `NEXT_PUBLIC_GITLAB_URL` | A mirror of the same repo on GitLab. Adds a "Get it on GitLab" button next to the GitHub one on the pricing page; hidden when unset. |
| `NEXT_PUBLIC_COOKIE_CONSENT` | `"true"` shows a cookie consent banner and a *Cookie settings* link in the footer. Off by default, because the kit sets no cookies that need consent. See [Cookie consent](./cookie-consent.md). |

### Two deployments from one codebase

`KIT_SITE` exists because openstarterkit.dev and the kit you cloned are one repository. The alternative was a second copy of the marketing site, and a copy drifts: the day we fixed something on the site it would stop being the code you clone.

**Turning it on in your app gives you our site, not a template of one.** Our headline, our open source tiers and Pro waitlist in place of your `Plan` rows, the license FAQ, the MIT links in the footer, and our name and contact address anywhere you have not set the branding vars. Off is the state you want, and off is the default.

**The mechanism under it is worth having, and that part is yours.** Sections whose wording differs between two deployments carry both variants under `$kit` and `$product` in the message files, and the build drops the one that cannot render, so neither deployment ships the other's copy. Rename the flag, put your own wording under the markers, and you have a marketing site and an app on two domains from one repo, diverging only where they have to. [Languages](./i18n.md) has the details.

**If what you want is a second deployment to show the product off, that is `DEMO_MODE`, not this**: shared one-click accounts, real OAuth off, a daily reseed, and your own app untouched on its own domain.

### Cookie consent

The kit sets no cookie that needs consent, so the banner ships off. When you add something that does, see [Cookie consent](./cookie-consent.md).

## Branding & theming

Your name, colours, logo and links, from the code or from environment variables: [Branding and SEO](./branding-and-seo.md).

## SEO

Titles, canonical URLs, structured data, sitemap and `llms.txt` are already wired: [Branding and SEO](./branding-and-seo.md#seo).
