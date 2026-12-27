# Self-hosting

The kit is a standard Next.js app, so Docker, a VPS or any Node host works, and since 2.0 there is no extra variable to set for it.

The reason is `NEXT_PUBLIC_APP_URL`, which you already set: the kit passes it to Better Auth as the base URL, so the origin never has to be guessed from an incoming `Host` header. Set it to the address people actually visit, with no trailing slash, and OAuth callbacks and redirects land where you expect wherever the app runs.

## On a Node.js server

On a Node.js server it runs the way the [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting) describes:

```bash
npm ci
npm run build
npm start          # next start, port 3000 unless you set PORT
```

Put it behind a reverse proxy for HTTPS, apply migrations the same way as on Vercel (see [Database migrations](./database-migrations.md)), and keep the process running with your host's service manager.

## The scheduled job

The one thing that does not come along is the cron job in `vercel.json`: Vercel runs it, nothing else does. It only resets a public demo (`/api/cron/reset-demo`, which refuses to run unless `DEMO_MODE="true"`), so most deployments can ignore it. If you do run a demo, call that path on the same schedule from your own scheduler, with `Authorization: Bearer <CRON_SECRET>`.

## More than one address

If you serve the same deployment on more than one origin, add the extra ones to `trustedOrigins` in `src/auth.ts`.

*Upgrading from 1.x: `AUTH_TRUST_HOST` is no longer read and can be deleted from your environment.*

## Behind a proxy

The public forms are rate-limited by IP, read from `x-forwarded-for`. Set that header in your proxy, or every visitor shares one limit: [Rate limiting](./rate-limiting.md#behind-a-proxy).
