# Deployment

The kit deploys anywhere Next.js runs. This guide covers Vercel, the path the kit is tuned for.

## Deploy to Vercel

One-click: use the **Deploy with Vercel** button in the README. Or from the CLI:

```bash
npm i -g vercel
vercel          # first deploy, links the project
vercel --prod   # production deploy
```

**Selling with it means a paid plan.** Vercel's free Hobby plan is for personal, non-commercial projects only. Once the app takes payments or runs a business, budget for [Vercel Pro](https://vercel.com/pricing), or deploy it on any Node.js host (see [Self-hosting](./self-hosting.md)).

## Production environment

Set the variables from [.env.example](../.env.example) in the Vercel dashboard (Project → Settings → Environment Variables). Minimum for production:

- `DATABASE_URL` (the pooled string, if your provider has one: migrations take the direct one, see [Database migrations](./database-migrations.md))
- `AUTH_SECRET` (generate a fresh one for production, do not reuse dev)
- `NEXT_PUBLIC_APP_URL` set to `https://yourdomain.com` (emails and reset links are built from it)
- OAuth credentials, with the **production callback URLs** added in each provider console:
  - `https://yourdomain.com/api/auth/callback/google`
  - `https://yourdomain.com/api/auth/callback/github`
- `RESEND_API_KEY` + `EMAIL_FROM` if you want magic link, password reset and transactional emails

## Deploying somewhere other than Vercel

Docker, a VPS or any Node host works: [Self-hosting](./self-hosting.md).

## Database migrations

Builds do not run migrations. Apply them before the first deploy, and before every release that adds one: [Database migrations](./database-migrations.md).

## Stripe webhooks in production

Production needs an endpoint of its own, with its own signing secret: [Stripe webhooks](./stripe-webhooks.md#stripe-webhooks-in-production).

## Make yourself admin

After your first sign-in on production:

```bash
npm run db:studio
```

Find your user in the `User` table and set `role` to `ADMIN`. Your session re-reads the role within a minute, so the Admin Panel shortcut appears in your dashboard sidebar without signing out. From there you can promote other people from the panel itself, and the same minute applies to them.

> Upgrading from a version before 1.6.4? The role used to be read only when a session was created, so this step appeared to do nothing until you signed out and back in. Nothing to migrate, the fix is in the code.

## Optional: a public demo deployment

A second instance, on its own database, that anybody can try without an account: [A public demo](./public-demo.md).
