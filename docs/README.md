# OpenStarterKit Documentation

Everything you need to go from `git clone` to production.

## Get started

- [Getting started](./getting-started.md): from git clone to a running app in about 5 minutes.
- [Troubleshooting](./troubleshooting.md): the problems that come up most, what causes each one and how to fix it.

## Configuration

- [Configuration](./configuration.md): every env var explained: database, OAuth, Stripe, email, branding.
- [Branding and SEO](./branding-and-seo.md): your name, colours and logo, and what search engines read from the app.
- [Cookie consent](./cookie-consent.md): when you need a banner, how to turn it on, and what it does.

## Authentication

- [Authentication](./authentication.md): Magic link, email and password, sessions, and changing an email address.
- [OAuth providers](./oauth-providers.md): set up Google and GitHub sign-in, or add another provider.
- [Two-factor authentication](./two-factor.md): codes from an authenticator app, backup codes, and letting somebody back in.
- [Account linking](./account-linking.md): one user with several ways to sign in, and when linking is refused.
- [Rate limiting](./rate-limiting.md): what the limits protect, and how to share them between instances.

## Billing

- [Billing & payments](./billing.md): the data model, subscriptions, tiers, and what a user has paid for.
- [Trials and promotion codes](./trials-and-promotions.md): free days once per customer, and discount codes at checkout.
- [One-time payments](./one-time-payments.md): lifetime plans, delayed payment methods and refunds.
- [Usage-based billing](./usage-based-billing.md): charge for what is used, with a Stripe meter and one helper.
- [Invoices and tax](./invoices-and-tax.md): the invoice list, and Stripe Tax with the setup it needs first.
- [Stripe webhooks](./stripe-webhooks.md): the events to select, local testing, and the production endpoint.

## Content and email

- [Blog & content](./blog.md): file-based MDX blog with categories, RSS and per-post SEO.
- [Blog covers](./blog-covers.md): covers that follow your colours, or your own artwork.
- [Newsletter & waitlist](./newsletter.md): double opt-in mailing list, consent record, Resend sync and admin export.
- [Email](./email.md): Resend by default, the DNS records, and what to do when an email does not arrive.
- [Your own email provider](./email-providers.md): send through SMTP, Postmark, SES or any provider with an API.

## Languages

- [Languages](./i18n.md): add a language, or ship in one, and the checks that catch a missing key.
- [Translate the docs](./translate-the-docs.md): a translated guide beside its source, and the check that says when it is stale.

## Going to production

- [Deployment](./deployment.md): ship to Vercel: production env, first deploy, going admin.
- [Database migrations](./database-migrations.md): apply them to the right database, and check before and after.
- [Self-hosting](./self-hosting.md): Docker, a VPS or any Node host instead of Vercel.
- [A public demo](./public-demo.md): a second instance anybody can try without an account.

## Upgrading

- [Upgrading](./upgrading.md): take a newer version without losing your work, and know the cost in advance.
- [Upgrading to 2.3](./upgrading-2-3.md): billing depth, your own email provider, a check before every migration.
- [Upgrading to 2.2](./upgrading-2-2.md): two-factor authentication, and nothing you have to decide.
- [Upgrading to 2.1](./upgrading-2-1.md): the account table realigns with Better Auth 1.7.3.
- [Upgrading to 2.0](./upgrading-2-0.md): from Auth.js to Better Auth: read it before you merge.

## Quick pointers


- The fastest possible start is in [Getting started](./getting-started.md): you can run the kit locally with just a database, no OAuth apps needed (there is a dev-only login).
- Every environment variable is listed with comments in [.env.example](../.env.example) and explained in [Configuration](./configuration.md).
- Found a security issue in the kit? Report it privately through [our security policy](https://github.com/openstarterkit/nextjs-saas-starter-kit/security/policy), please do not open a public issue.
- What ships next lives in [ROADMAP.md](../ROADMAP.md), what already shipped in [CHANGELOG.md](../CHANGELOG.md).
