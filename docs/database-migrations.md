# Database migrations

Builds do not run migrations. Apply them against the production database as a deliberate step, and check the database before and after:

```bash
npm run check:deploy        # which migrations this database is missing
npm run db:migrate
npm run check:deploy        # should say Ready
```

Those three run against the database in your env files.

## Against production

**Put the connection string on the same line as each command**, one at a time:

```bash
DATABASE_URL="postgresql://..." npm run check:deploy
DATABASE_URL="postgresql://..." npm run db:migrate
DATABASE_URL="postgresql://..." npm run check:deploy
```

```powershell
# PowerShell, where the variable would otherwise outlive the command
$env:DATABASE_URL="postgresql://..."; npm run db:migrate; Remove-Item Env:DATABASE_URL
```

Repeating it is not pedantry. Setting it once and then running three commands works only while that shell keeps it, and a shell that has lost it does not fail: it falls back to your env files and migrates your development database instead, reporting success. Both commands print the database they connected to before doing anything, `check:deploy` on its first line and Prisma on its `Datasource` line. Read that line every time.

Use the direct connection string, which on Neon is the host without `-pooler`. The check only reads, and never applies anything.

## Which database you are on

**The host does not identify the database.** On Neon a single endpoint can serve several databases, so two connection strings can differ only in the name after the last `/` and reach completely different data. The check prints both on its first line, `Checking <host> / <database>`, and `npm run db:migrate` prints them on its `Datasource` line. Read the whole line, not the host.

## When to run them

Run them before the first deploy, and before deploying every release that adds a migration unless its [upgrade notes](./upgrading.md) say otherwise. Then seed the plans once: `npm run db:seed`.

After a deploy, `/api/health` reports `schema: { aligned, pending }`, and `npm run smoke -- https://yourdomain.com` fails when the database is behind the build.
