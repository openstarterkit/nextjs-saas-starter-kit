# Roadmap

OpenStarterKit is **free and open source**, and ships continuously. Pull `main` to get every update and fix.

The kit's conventions are treated as an interface rather than an internal detail: where a thing lives, what it exports, what its shape is called. What you build on top of them survives an update, and where a release has to break one, [Upgrading](./docs/upgrading.md) says which and what to change.

> This roadmap is indicative and reorder-able based on community feedback: open an issue and tell us what matters to you.

---

## ✅ v1.0 - Foundation
The complete, production-ready core: auth, payments, dashboard, admin, projects, dark mode, emails. Free & MIT-licensed.
See [CHANGELOG.md](./CHANGELOG.md).

## ✅ v1.1 - Auth expansion & docs
- Magic link / email sign-in (passwordless)
- Email + password credentials (production-grade, not just dev) with password reset
- Account linking across providers, managed from Settings
- Base documentation in [docs/](./docs/README.md): getting started, configuration, authentication, deploy guide

## ✅ v1.2 - Payments & polish
- One-time payments (not just subscriptions)
- Multiple pricing tiers out of the box
- Usage-based billing example
- Polished onboarding flow
- Public changelog page + session revocation on password reset

## ✅ v1.3 - Content & SEO
- MDX blog: categories, RSS feed, cover images, reading time and drafts (file-based, no CMS)
- SEO: sitemap, robots, dynamic Open Graph images and Article JSON-LD
- Newsletter waitlist: double opt-in, one-click unsubscribe, admin CSV export and optional Resend Audience sync. It also powers the **Pro early adopter waitlist**: one short email when there is real news on the Pro, and a launch discount for subscribers
- Contact form done right (Resend + Zod validation + honeypot anti-spam + privacy notice)
- Per-endpoint rate limiting on the public forms
- Brand-neutral by default: rebrand the name, logo and colors from one config file or from env vars, no code changes. Plus a marketing pages scaffold (about, legal)
- AI-ready: agent instructions for Claude Code, Cursor and Copilot included

## ✅ v1.4 - Testing & Trust
- Vitest unit tests, Playwright end-to-end tests on signup and checkout, and integration tests on the Stripe webhook signed with Stripe's own SDK
- Typed environment validation with Zod (fail fast at boot)
- Dependabot with grouped updates and a declared dependency update cadence
- Test coverage visible in the README, reported by a command rather than a badge
- `/api/health` and a release smoke script that checks a live deployment from the outside, including the version it actually serves
- Scheduled daily reset for public demo deployments

## ✅ v1.5 - SEO foundations & runtime
- Canonical URLs on every public page, distinct meta descriptions, and the missing H1 on pricing
- Structured data beyond articles: `FAQPage` and `Organization` JSON-LD
- **Node 24 is the supported runtime**, declared in `engines`. Node 20 reached end of life in April 2026: the code still runs on it, the support promise no longer covers it
- TypeScript 6 and updated CI actions
- `npm audit` in the pipeline with a declared threshold, so a new advisory is a build signal instead of a discovery
- Maintainer name and site configurable from env, like the rest of the branding

## ✅ v1.6 - i18n & docs
- **i18n across the whole kit, with next-intl**: every user facing string moves out of the components and into message files. Shipping your product in one language that is not English becomes one file to fill, not a hundred components to edit
- `en.json` complete, and `it.json` populated **by us for the documentation only**: enough to exercise the whole path, so routing, switcher and fallback are proven rather than described. The rest is yours to fill, and it is a translation file rather than a refactor
- **No translation service and no account required.** Plain JSON in the standard layout: compatible with Crowdin or any other workflow, tied to none of them
- Routing with a prefix only for non-default languages, so your English URLs stay exactly as they are today. `hreflang`, `x-default`, and no automatic redirect based on browser headers: visitors switch language from a visible control
- Untranslated keys **fall back to English** instead of leaving a gap, so a partial translation is honest rather than broken
- **Bilingual documentation**: the docs carry their own language switch, English primary and Italian beside it, and it works the same way for the product docs your clone ships
- Every translated doc records the English revision it came from, so a stale translation is caught by the release checklist instead of by a reader
- **Blog**: a figure component with real zoom for diagrams, and a newsletter signup block usable inside posts. Both ship in the kit, so your own posts get them too
- `FAQPage` structured data generated from post frontmatter

## ✅ v1.7 - UI kit expansion
- The form primitives the kit left to plain HTML: select, checkbox, radio group, textarea, and a form layer that shares the Zod schema the server action already validates against, so the rules are not written twice
- Overlays and navigation: popover, sheet, alert and alert dialog, breadcrumb, pagination, skeleton
- **The blog is where that pagination primitive earns its keep**: `/blog` and the category pages split every 12 posts, as real prerendered routes rather than a query string, so every page has an address of its own and the feed stays whole. The page size is a single value in `src/lib/blog.ts`, and leaving it unset lists every post on one page, the way the kit already treats a value you leave out
- A recurring revenue chart on the admin panel, drawn from the subscriptions you already have
- An environment variable to turn Vercel Analytics off, which until now shipped mounted with no way to decline
- **Search engines and answer engines**: per-page Open Graph, so a link to your pricing page stops previewing like your home page. Offers as structured data built from the same rows the pricing table renders, an outline and heading anchors on posts, breadcrumbs, and an optional line in `/llms.txt` for the sentence you want repeated about you
- **Mobile audit across the whole kit**: every page and every flow opened on a phone, not the marketing pages alone
- **Groundwork for 2.0**: everything that reads the signed-in user now goes through `@/lib/auth`, so the release that changes the authentication library changes one file. See [Upgrading](./docs/upgrading.md)

## ✅ v2.0 - Better Auth *(major)*
One thing, and nothing else. The authentication layer moves to [Better Auth](https://better-auth.com), and no feature rides along: a major that only migrates is a major you can adopt in an afternoon, and one that also adds things is a major people postpone.

- All six ways in, on the new library: Google, GitHub, magic link, email plus password, and the dev and demo sign-ins
- **The `@/lib/auth` boundary keeps the same shape.** Changing library touched seven files, and they are the seven the 1.7 upgrade guide named in advance. Code written against the boundary does not change
- **Existing passwords keep working.** Better Auth hashes with scrypt by default; the kit keeps bcrypt through its own hash and verify functions, so nobody has to reset anything
- **Sessions become database rows**, so revoking one is deleting it rather than waiting out a token that cannot be recalled
- A migration that moves the data, with the counts to check before and after, because the one failure that matters here leaves a valid database and no error
- An upgrade guide written before the release, not after

## ✅ v2.1 - Better Auth 1.7.3 alignment
Not the release this line was going to be. Better Auth removed the `issuer` column that 2.0 was built on, and a schema that disagrees with the library underneath it comes before new features. What was announced here moves down one, unchanged.

- **`Account.issuer` is gone and `@@unique([providerId, accountId])` is back**, which is the identity this kit used before 2.0 and the one Better Auth used in 1.6
- A migration that refuses to run on duplicate account keys and names them, rather than letting the database report a constraint violation at the end
- `scripts/verify-auth-migration.mjs` rewritten around the two questions that matter now, and useful before the upgrade as well as after
- **Every page has an Open Graph image again.** They all asked for the large card and handed it nothing, and the generated image was working the whole time

## ✅ v2.2 - Auth depth & accessibility
Two-factor authentication, and the two paths around it that were closed before it shipped: a kit has six ways in, and a plugin guards one of them.

- **Self-hosted two-factor authentication (TOTP)**, no third-party auth vendor required. Server rendered QR code, manual key, and ten single-use backup codes generated without the characters people confuse on paper
- **The magic link is withheld from accounts that have 2FA on**, because it opens a session directly and would be a way around the very thing its owner turned on. The response stays identical to the normal one, so the form cannot be used to ask whether an address has an account
- **Automatic account linking is refused for accounts with 2FA.** Otherwise whoever controlled a Google account with the same address could press "Continue with Google" and be signed in with no password and no code. Connecting a provider yourself from Settings still works, because that request carries your session
- **Active session management in Settings**, which 2.0 made cheap: the rows are already there, with their IP address and user agent
- **Change your email address**, in two confirmations: one to the new address to prove you hold it, one to the old one so a stolen session cannot move an account away quietly
- **Rate limiting on a shared store**, so the limits hold across serverless instances instead of one bucket per instance. Two optional environment variables, no client library
- **Syntax highlighting and a copy button** on the code blocks in the docs and the blog, at build time, plus a header naming the file a snippet comes from
- **Accessibility audit** against WCAG 2.1 AA, running with the tests on eight pages rather than on the marketing pages alone, and failing the build on serious and critical findings

## ✅ v2.3 - Billing depth
Billing that goes past a single checkout, and a check that stops a deploy from getting ahead of its database.

- **Free trials**, one per customer, with the end date on the billing page and the card still collected up front
- **Promotion codes** behind an optional switch, with the active discount shown on the billing page
- **Stripe Tax** behind an optional switch, and a warning in the logs while Stripe Tax is not active on the account, because in that state Stripe charges no tax rather than refusing the checkout
- **PDF invoices** next to the hosted invoice page, with amounts in each invoice's own currency
- **`npm run check:deploy`** and a `schema` field in `/api/health`: a database that is behind the code is reported before the deploy, and by the release smoke after it

*Two items announced here are not part of it: plan changes with proration stay in the Stripe Customer Portal, which already prorates, and profile photo upload is not in this release.*

## ✅ v2.4 - Dashboard header
Where you are and who you are, in the header, where most apps keep them.

- **Breadcrumbs** in the header of the dashboard and the admin, built from the address, with the area's icon in front
- **The account menu top right**, behind the avatar: Settings, Billing and Sign out, with your name and email
- **Your product's name under the footer**, faint, behind a switch
- **The Admin Panel and the kit's manual at the bottom of the sidebar**, the manual only while developing
- **Sign-in buttons only for the providers you configured**, so a fresh clone never shows one that fails

## ✅ v2.5 - An admin that keeps up
An admin panel that keeps up as users grow, and a way to upgrade for whoever is on the free tier.

- **Users and the waitlist on pages of their own** in the admin, ten to a page, with a search that goes past its first page
- **The account menu at the foot of the sidebar**, with your plan, *Upgrade plan* while you are on the free tier, and the theme; on a phone it stays top right
- **A thin loading bar** on the public pages, and the changelog page with the versions on the right
- **2.5.1**: `npm run db:seed` and `npm run db:seed:demo` work again
- **2.5.2**: a public demo no longer shows its visitors each other's IP address, and nobody can end someone else's session there
- **2.5.3**: Better Auth 1.7.18, and the kit's rules on two-factor sign-in, the demo, emails, one-time payments and the newsletter export enforced wherever a request arrives

## ✅ v2.6 - Consent and a mirror
A cookie consent banner you can switch on, and the kit on GitLab too.

- **Cookie consent, off by default**: a banner with Accept and Reject that look the same, and `<ConsentScript>` to load tracking scripts only after a yes
- **A GitLab mirror** of the repository, and a *Get it on GitLab* button behind `NEXT_PUBLIC_GITLAB_URL`
- **Live demos on another domain open in a new tab**
- **2.6.1**: pages declare only the languages they really have, and blog share images answer without a redirect

## ✅ v2.7 - A new mark and your community *(current)*
A new OpenStarterKit mark, and a way to point your users to your community.

- **A new mark**: a screw head in place of the lightning bolt, in the *Built with OpenStarterKit* badge
- **`NEXT_PUBLIC_DISCORD_URL`**: a Discord icon in the footer and *Ask on Discord* at the end of the docs, only when set
- **The help line closes the docs overview too**
- **`effect` 3.22.1 or later**, and `npm audit` clean again

## 🎯 Pro & Pro Studio - Teams *(paid, available now)*
The paid tier, built on this kit for products where people work together. A one-time purchase with updates for life.

**Dates**
- **October 31**: the launch price is public, on [openstarterkit.dev/pro](https://openstarterkit.dev/pro).
- **November 19**: Pro and Pro Studio launch for the waitlist, at the launch price.
- **November 27**: last day of the launch price. Anyone who joins the waitlist by then gets it.
- **November 28**: open sale at the full price.

**Included at launch**
- Teams and organizations, next to the personal space every user keeps
- Member invitations by email, and ownership transfer
- Roles beyond USER/ADMIN: owner, admin, member, and your own roles in code
- Team billing with seats, with the team's own Stripe customer and portal
- Data that belongs to each team: the example Project and your own models follow it, and each role sees what it should
- Teams in the admin panel, with their members and subscription, read-only
- An upgrade path from the free kit: a migration that only adds, a database check before and after, a step-by-step guide
- Email support and private Discord access, for Pro and Pro Studio

More is planned after launch, and everything that joins the Pro later is included.

**Pro** is for one person and their own products. **Pro Studio** is for an organization, client work included, with up to five people on the repository.

Join the waitlist on [openstarterkit.dev/pricing](https://openstarterkit.dev/pricing).

---

## 💡 Have a request?
Community feedback reorders this roadmap. Open an issue or reply to any OpenStarterKit email: the features people actually ask for get built first.
