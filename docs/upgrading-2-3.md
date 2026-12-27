# Upgrading to 2.3

How to take a version, and what its number promises, is in [Upgrading](./upgrading.md). Take the versions in order, oldest first.

## 2.3.7: Next.js 16.4.2 for the October 14 security advisories

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure. **Take it now** if your app has a Server Action, as the kit does: Next.js 16.4.1 fixed a denial of service that reaches every App Router app with one, and 16.4.2 carries that fix.

**Where a merge may conflict, if you changed these files**

- `package.json` and `package-lock.json` (dependencies you changed): keep yours, take the new versions, then run `npm install`.
- `src/components/navigation-overlay.tsx` (the page loader): a few lines changed.

## 2.3.6: the proxy reads the session only where it is used

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `src/proxy.ts` (the route lists): they are computed first, and `getSession` runs only when one of them matches. If you added prefixes to `PROTECTED_ROUTES`, `ADMIN_ROUTES` or `AUTH_ROUTES`, keep them, and keep any private area of yours in `PROTECTED_ROUTES`. The matcher at the bottom now skips `.mp4` and `.webm` as well.
- `src/components/landing/navbar.tsx`, `nav-links.tsx` and `mobile-menu.tsx` (your links): the breakpoint went from `md` to `xl`. Keep your links, take the new classes.
- `src/lib/email.ts` (the newsletter): `syncNewsletterContact` updates before it creates, and `isNewsletterContactUnsubscribed` is new.
- `src/app/api/newsletter/route.ts`: one more branch.

**If you take payments with Stripe**, check the API version of your webhook endpoint in the Stripe dashboard against `apiVersion` in `src/lib/stripe.ts` (`2026-08-26.dahlia`): they should match, see [Stripe webhooks](./stripe-webhooks.md#the-endpoints-api-version). Then send a test event with `stripe trigger checkout.session.completed`.

## 2.3.5: your own email provider, and one loading state for the app

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure. Resend stays the default.

Every email now goes through `sendEmail()` in `src/lib/email-transport.ts`, and every check for "is email set up?" through `emailEnabled()`. To use another provider, rewrite those two functions: [Your own email provider](./email-providers.md) has the examples.

**Where a merge may conflict, if you changed these files**

- `src/lib/email.ts`: your changes sit next to calls that are now `sendEmail({ kind, to, subject, html })`. Keep your content, take the new call.
- `src/app/(dashboard)/layout.tsx` or `src/app/(admin)/layout.tsx` (the sidebar): the account menu moved from the bottom to the top.
- The `loading.tsx` files: they now render `RouteLoading` from `src/components/navigation-overlay.tsx`. A custom skeleton of yours can stay, but the overlay also shows on links into the dashboard, so you may want to remove the skeleton.
- `src/components/blog/code-block.tsx`: it always renders its header now.
- `src/components/landing/hero.tsx` and `footer.tsx`: keep your copy and take the new markup.
- `src/app/globals.css`: the `dark` variant, the `:root, .light` selector and a pointer-cursor rule changed; your own tokens stay as they are.

The footer gains a one-line signup, off until you set `WAITLIST_ENABLED="true"` (once your real privacy policy is live) and only with an email provider configured. Nothing appears until you turn it on. To remove it for good, delete its line in `src/components/landing/footer.tsx`.

## 2.3.4: a security update for the magic link

A PATCH: `git pull`, `npm install`. Nothing to migrate.

**Update now if `RESEND_API_KEY` is set and Google or GitHub sign-in has credentials.** Better Auth 1.7.7 fixes [GHSA-965c-763c-88jm](https://github.com/better-auth/better-auth/security/advisories/GHSA-965c-763c-88jm), where the state of an OAuth sign-in was accepted as a magic link token. Magic links sent before the update, and OAuth sign-ins in progress at that moment, cannot complete: ask for a new link or start again.

Magic link tokens are now stored hashed. If your own configuration sets `verification.storeIdentifier` to `"hashed"`, read the advisory before relying on that.

## 2.3.3: the Prisma commands read `.env.local`, like the app

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to decide.

`npx prisma migrate deploy`, `npx prisma db seed` and `npx prisma studio` now read `.env.local` first and `.env` after it, the order Next.js already used. Until now they read only `.env`, so a clone that followed the guide and put `DATABASE_URL` in `.env.local` stopped at *"The datasource.url property is required in your Prisma config file"*.

**Read this if you keep two different databases in the two files.** The Prisma commands used to act on the one in `.env`; from 2.3.3 they act on the one in `.env.local`, the same one the app opens. A variable set in the shell still wins over both files, so `DATABASE_URL="...direct..." npx prisma migrate deploy` from [Database migrations](./database-migrations.md) is unchanged.

A seed that fails now exits with an error instead of exit code 0, so a script that runs it stops instead of carrying on against an empty database.

## 2.3.2: refused emails are logged, and the contact form tells the truth

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to decide.

A message Resend refuses (unverified sending domain, spent quota, suppressed recipient) now appears in your logs as `[email] <kind> rejected by Resend`. Until now it left no trace in production. The contact form tells the visitor; the sign-in and signup flows keep answering as they did, so that they reveal nothing about who has an account.

If you added your own sending code next to `src/lib/email.ts`, pass the Resend call through `deliver()` from `src/lib/email-delivery.ts` the same way, or it keeps the old silence. The kit's send functions now return `true` or `false` instead of Resend's response.

## 2.3.1: check:deploy runs to the end on a database from before 2.0

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to decide.

Take it before the 2.0 migration if you are still on 1.x. On a database whose account table is still the Auth.js one, `npm run check:deploy` used to stop with `column "providerId" does not exist` and exit code 2, one line before the counts. It now says which shape it found and prints the user, account and session counts, which are the numbers to compare after the 2.0 migration has moved your passwords into the account table.

## 2.3.0: billing depth, and a check before every migration

A MINOR. It is also the release that adds `npm run check:deploy`, so from here on the order is merge, install, check, migrate:

```bash
git fetch upstream --tags
git merge v2.3.0
npm install
npm run check:deploy
npx prisma migrate deploy
npm run check:deploy
```

The first `check:deploy` names the migration this release adds, `20260915104106_trials`, and any older one your database is still missing. The second should say *Ready*. To check production, set its connection string in the shell for that one command: it wins over your env files, and the first line of the output says which database it is looking at. Use the direct connection, not the pooled one.

The migration adds `Plan.trialDays` and `Subscription.trialEndsAt`, both nullable, so it runs against a populated database without asking you anything. Existing plans offer no trial until you set the column, and existing subscriptions have no trial end. There is no new required environment variable.

### What changes without you doing anything

- The subscription confirmation email, when a subscription starts with a trial, says when the first charge happens instead of announcing an active subscription
- The invoice table shows totals in each invoice's currency, a link to the PDF, and statuses as labels
- Two light theme colours are darker, the destructive red and the muted text, and the success badge is a shade deeper, so all three clear AA contrast on tinted surfaces. If you set your own `--destructive` or `--muted-foreground` in `src/app/globals.css`, check them on tinted surfaces as well as on white
- `scripts/verify-auth-migration.mjs` is gone: `npm run check:deploy` runs its checks among the others
- The Stripe API version is `2026-08-26.dahlia`. If you pinned the previous one on purpose, `src/lib/stripe.ts` is the line

### What you can turn on

- **Free trials**: set `trialDays` on a plan. If you re-run the seed, the example Pro monthly plan gets 14 days
- **Promotion codes**: `STRIPE_ALLOW_PROMOTION_CODES="true"`
- **Stripe Tax**: `STRIPE_AUTOMATIC_TAX="true"`, after activating Stripe Tax in the Stripe dashboard. Read [Stripe Tax](./invoices-and-tax.md#stripe-tax) first: with Tax not active, checkout keeps working and charges no tax

### If you customised checkout or the Better Auth packages

The checkout route builds its Stripe parameters in one place, and trials, promotion codes and tax are three branches there: merge them into your own if you replaced it. And upgrade `better-auth` and `@better-auth/prisma-adapter` together: moved one at a time, npm can leave two copies of `@better-auth/core` in the tree with the build still green. `npm ls @better-auth/core` should print one version.
