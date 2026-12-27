# Upgrading

You cloned this kit and made it yours. This guide is about taking a newer version of it without losing that work, and about knowing in advance how much a given release will cost you.

## What a version number promises

Releases follow [SemVer](https://semver.org/), and here the question that decides the number is deliberately about you, not about how much work went in:

> What do you have to do to take this version?

| You have to | Number |
|---|---|
| `git pull`, at most `npm install` | **PATCH**: 1.6.**1** |
| `git pull`, `npm install`, at most a migration that runs itself or an **optional** env var | **MINOR**: 1.**7**.0 |
| Put your hands in: a required env var, a migration to think about against your data, a moved file, a raised runtime, a removed feature | **MAJOR**: **2**.0.0 |

A release can take two weeks of work and be a MINOR. Renaming one environment variable takes ten minutes and is a MAJOR. The number describes your side of the exchange.

## Taking a newer version

Add the kit as a second remote once:

```bash
git remote add upstream https://github.com/openstarterkit/nextjs-saas-starter-kit.git
git fetch upstream
```

Then, for each release you want:

```bash
git fetch upstream --tags
git merge v1.7.0        # or: git rebase v1.7.0
npm install
npm run check:deploy    # from 2.3.0: what your database is missing
npx prisma migrate deploy
```

Conflicts land where you edited the same lines the release did. That is the honest cost of owning the code, and it is smaller than it sounds if your own work lives where the kit expects it: your routes under `src/app`, your components in their own folders, your copy in `src/locales`. The files most likely to conflict are the ones everybody edits, starting with `src/config/site.ts`, the message files and `prisma/schema.prisma`.

Each version below lists the files where a merge may conflict, one per line: look for yours and skip the rest. A file you never edited takes the new version on its own.

Read the [CHANGELOG](https://github.com/openstarterkit/nextjs-saas-starter-kit/blob/main/CHANGELOG.md) before a MAJOR. It says what moved.

## Before you upgrade anything

Commit or stash your work first, so the diff you review is the release and nothing else. Then, after the merge:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Four commands, in that order, because they fail from cheapest to most expensive. A type error found in two seconds is a type error you did not wait four minutes for a build to show you.

## Versions that ask for more than a merge

Most versions are `git pull` and `npm install`. These are the ones to read before you take them:

| Version | Why |
|---|---|
| [2.8.2](#282-nextjs-security-fixes-and-warnings-at-boot-for-local-links-and-stripe-test-keys) | Security fixes in Next.js: update soon |
| [2.3.7](./upgrading-2-3.md) | Security fixes in Next.js, for every app with a Server Action |
| [2.3.4](./upgrading-2-3.md) | A security fix for the magic link, if you also offer Google or GitHub |
| [2.3.3](./upgrading-2-3.md) | Read it if `.env` and `.env.local` point to two different databases |
| [2.3.0](./upgrading-2-3.md) | A migration that asks nothing of you |
| [2.2.0](./upgrading-2-2.md) | A migration that asks nothing of you, for two-factor authentication |
| [2.1.0](./upgrading-2-1.md) | A migration on the account table, if you are on 2.0.0 through 2.0.3 |
| [2.0](./upgrading-2-0.md) | A MAJOR: the authentication library changes and everyone is signed out |

## 2.10.0: search, docs split by topic, and a page for every release

A MINOR: `git pull`, `npm install`. Nothing to migrate, no new environment variable.

**If you edited the guides in `docs/`**, the merge will conflict there, because their sections moved to pages of their own. Keep your version of the guides you edited; the new pages arrive next to them and you can delete the ones that repeat yours. If you deleted `docs/`, delete it again: your site does not read it, it serves `content/docs/`.

**If you write your own changelog** in `content/changelog.md`, every release now has a page, titled with the bold sentence the entry opens with. An entry without one is titled with its version. Old links such as `/changelog#v1-2-0` open the top of the list once that release is past the first ten.

**If you added a language**, translate the new `search` block of `src/locales/en.json`. Until you do, the search speaks English.

**Where a merge may conflict, if you changed these files**

- `src/app/[locale]/(public)/docs/page.tsx` and `layout.tsx` (the docs overview): they moved to `src/app/[locale]/(docs)/docs/`, where one layout now serves the overview and the guides. `(docs)/docs/[slug]/layout.tsx` is gone: bring what you added there to that layout. The addresses do not change.
- `src/app/[locale]/(docs)/layout.tsx` (the shell of the docs): the footer is `DocsFooter`, one line. For the full one, use `Footer` again.
- `src/app/[locale]/(docs)/docs/[slug]/page.tsx` (the docs page): the previous and next links, and the Markdown address in the metadata.
- `src/app/[locale]/(public)/changelog/page.tsx` (the changelog): the list is now in `src/components/changelog/`.
- `src/app/[locale]/(public)/blog/[slug]/page.tsx` (the blog post): one more Markdown plugin, `src/lib/remark-whole-code.ts`.
- `src/components/docs/` (the menu and the outline of the docs): groups in the menu, and the search field above it.
- `src/components/landing/navbar.tsx` (your navbar): one line, `<SiteSearch />`. Without it Ctrl+K and the search fields do nothing.
- `src/proxy.ts` (your routes): `/search-index` in the list of addresses without a language, and the rule for the guides as Markdown.
- `src/i18n/scopes.ts` (your namespaces): `search` in the public area.
- `src/lib/docs.ts`, `src/lib/changelog.ts` and `src/app/sitemap.ts` (how the pages are read and listed): groups, release pages and their dates.
- `src/app/llms.txt/route.ts` (your description of the site): the guides link to their Markdown.
- `src/app/globals.css` (your styles): the `scrollbar-quiet` class.
- `src/locales/en.json` and `src/locales/it.json` (your texts): new strings for the docs, the changelog and the search.
- `README.md` (your own text): keep yours.

## 2.9.0: short commands for types and database, and Stripe's December API version

A MINOR: `git pull`, `npm install`. Nothing to migrate, no new environment variable.

**If you take payments with Stripe**, the API version is now `2026-12-16.endive`. Your current webhook endpoint keeps working. Stripe does not let you change the version of an existing endpoint: to align yours, see [Stripe webhooks](./stripe-webhooks.md#the-endpoints-api-version). Stripe only added to the API between the two versions, and nothing the kit uses changed.

**If you run the end-to-end tests**, install Playwright's new browser once: `npx playwright install chromium`.

**Where a merge may conflict, if you changed these files**

- `package.json` (your own scripts): four new ones, `typecheck`, `db:migrate`, `db:generate` and `db:studio`. If you already have a script with one of these names, keep yours.
- `src/lib/stripe.ts` (your Stripe client): only the `apiVersion` line. Take the new one, or the type check fails with Stripe 23.4.
- `README.md` and `AGENTS.md` (your own text): keep yours.

## 2.8.2: Next.js security fixes, and warnings at boot for local links and Stripe test keys

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure. **Update soon**: it brings Next.js 16.5.3, with the security fixes of December 15.

**If your production logs now show an `[env]` line**, read it: either `NEXT_PUBLIC_APP_URL` is missing or local, or the live site runs on a Stripe test key. On a staging site the second one is expected.

**Where a merge may conflict, if you changed these files**

- `src/lib/env.ts` (your own variables in the schema): `validateEnv()` now ends by printing the warnings of `envWarnings()`. Keep your variables and take the new lines at the end.

## 2.8.1: the OpenSSF Scorecard badge in the README

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `README.md` (your own README): one badge more in the first row. Keep yours, and drop ours if you like.

## 2.8.0: a secret scan in CI, and each page carries only its own strings

A MINOR: `git pull`, `npm install`. Nothing to migrate, no new environment variable.

**If you take payments with Stripe**, the API version is now `2026-11-18.endive`. Your current webhook endpoint keeps working. Stripe does not let you change the version of an existing endpoint: to align yours, see [Stripe webhooks](./stripe-webhooks.md#the-endpoints-api-version). The changes between the two versions do not touch what the kit uses.

**If your repository is public and CodeQL's default setup is on**, turn it off under Settings, Code security, once the new workflow has run: GitHub accepts results from one of the two.

**If you added a client component that reads a namespace of its own**, `npm test` names it after the merge: add the namespace to its area in `src/i18n/scopes.ts`. Until you do, the page shows the key instead of the text.

**Where a merge may conflict, if you changed these files**

- `src/app/layout.tsx`, `src/app/[locale]/layout.tsx`, `src/app/(dashboard)/layout.tsx` and `src/app/(admin)/layout.tsx` (the providers): each passes its area's messages, and the dashboard and admin layouts wrap their tree in a provider of their own. Keep your markup inside it.
- `src/app/sitemap.ts` (your pages): the kit's pages carry a `lastModified`; yours stay as they are.
- `src/app/globals.css` (your styles): a `scrollbar-quiet` class before the reduced motion block.
- `src/components/dashboard/sidebar-nav.tsx` (your entries): one class more on the `nav`.
- `src/lib/stripe.ts` (the API version): keep yours only if you pinned one on purpose.
- `.github/workflows/ci.yml` (your CI): one more job, *Secret scan*.
- `.gitignore` and `AGENTS.md`: a few lines at the end.
- `package.json` and `package-lock.json` (dependencies you changed): keep yours, take the new versions, then run `npm install`.

## 2.7.2: the phone's menu shows its labels after the sidebar was collapsed

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `src/app/globals.css` (the `sidebar-collapsed` variant): the saved collapsed state applies from 640px wide.
- `src/components/landing/hero.tsx` (the hero's imports): `ArrowRight` is no longer imported.

## 2.7.1: the sidebar on a phone, and a confirmation before what cannot be undone

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `src/components/dashboard/mobile-nav.tsx` (entries you added to the phone's menu): it is removed. Below 640px the full-screen menu shows the sidebar itself, so add your entries to `sidebar-nav.tsx` only, and delete the file in the merge.
- `src/app/(dashboard)/layout.tsx` and `src/app/(admin)/layout.tsx` (the header and the sidebar): the phone's menu is `MobileSidebar`, with the account row at its foot; the avatar top right is gone, and the breakpoint is `sm` instead of `md`.
- `src/app/globals.css` (the `sidebar-collapsed` variant): it also applies from 640 to 700px wide.
- `src/components/dashboard/sidebar-nav.tsx`, `sidebar-collapse-toggle.tsx` and `header-breadcrumbs.tsx` (the sidebar and the header): the collapse switch shows from 700px, the breadcrumbs from 640px.
- `src/components/ui/dropdown-menu.tsx` (the look of the menus): a maximum height, past which the menu scrolls.
- `src/app/actions/auth.ts` (password sign-in): a rate limit before the password check.
- `src/app/(dashboard)/dashboard/projects/[id]/page.tsx` (the project page): Delete opens a confirmation, `src/components/dashboard/delete-project.tsx`.
- `src/components/admin/promote-user-button.tsx` and `src/app/(admin)/admin/users/page.tsx` (making an admin): a confirmation that names the address.
- `src/app/(dashboard)/dashboard/page.tsx`, `src/components/dashboard/get-started-checklist.tsx`, `src/components/blog/blog-index.tsx` and the contact page (colours and links): darker text on the dashboard's cards, underlined links.
- `src/lib/metadata.ts` and the blog post page (share images): their address carries the version.
- `src/app/[locale]/(docs)/docs/[slug]/page.tsx` (the docs page): one more Markdown plugin, `src/lib/remark-collapsible.ts`.
- `src/components/landing/footer-signup.tsx` and `hero.tsx` (the landing page): the footer's Join button is an outline, and the hero's first button points down.
- `src/locales/en.json` (your texts): new keys for the two confirmations and for the phone's menu; keep yours and add them.
- `.github/workflows/ci.yml` (your CI): the actions are pinned to a commit.

## 2.7.0: a new OpenStarterKit mark, and a link to your community

A MINOR: `git pull`, `npm install`. Nothing to migrate. `NEXT_PUBLIC_DISCORD_URL` is optional: leave it unset and nothing changes.

**Where a merge may conflict, if you changed these files**

- `src/components/powered-by.tsx` (the *Built with* badge): its mark is now `MarkGlyph` from `src/components/logo.tsx`.
- `src/components/docs/star-on-github.tsx` (the button at the end of the docs): it is now a plain outline.
- The two docs layouts (the help line at the bottom): it moved into `src/components/docs/docs-help.tsx`.
- `src/components/logo.tsx` and `src/app/icon.tsx` (your logo): untouched, unless you edited the same lines where the kit's own mark is drawn.

## 2.6.1: no hreflang to untranslated pages, share images without a redirect

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `src/i18n/routing.ts` (the routing): one new option, `alternateLinks: false`.
- `src/proxy.ts` (the unlocalized paths): `/og` joins the list.
- `src/app/[locale]/(public)/blog/[slug]/page.tsx` (the post's metadata): Open Graph and Twitter now name their image.
- `src/app/[locale]/(public)/blog/[slug]/opengraph-image.tsx` (the post image, if you restyled it): it moved to `src/app/og/blog/[slug]/route.tsx`; carry your changes over.
- An `opengraph-image` of your own inside `src/app/[locale]/`: it gets the same `/en/` address with a redirect; move it the same way if you want it served directly.

## 2.6.0: a cookie consent banner you can switch on, and a GitLab mirror

A MINOR: `git pull`, `npm install`. Nothing to migrate. Both new variables are optional: leave `NEXT_PUBLIC_COOKIE_CONSENT` and `NEXT_PUBLIC_GITLAB_URL` unset and nothing changes.

**Where a merge may conflict, if you changed these files**

- `src/app/layout.tsx` (the root layout): the banner sits inside the intl provider.
- `src/components/landing/footer.tsx` (the footer): *Cookie settings* joins the legal links.
- `src/components/landing/hero.tsx`, `navbar.tsx` and `mobile-menu.tsx` (the demo links): they spread `newTab()` from `src/lib/new-tab.ts`.
- `src/components/landing/pricing.tsx` and `src/config/site.ts` (the Free plan or the links): the GitLab button and `links.gitlab`.
- `src/app/[locale]/(public)/cookies/page.tsx` (the cookie policy): section 3 follows the switch.
- `src/locales/en.json`: new `consent` keys, `footer.cookieSettings` and `getOnGitlab`.
- `package.json` and `package-lock.json`: a `minimatch` override and minor updates. Keep your changes, take the new lines, then run `npm install`.

## 2.5.3: Better Auth 1.7.18, and the kit's own rules enforced wherever a request arrives

A PATCH: `git pull`, `npm install`. Nothing to migrate. If you enable a delayed payment method in Stripe, add `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed` to your webhook endpoint, see [Stripe webhooks](./stripe-webhooks.md#webhook-events).

**Where a merge may conflict, if you changed these files**

- `src/auth.ts` (the auth config): `sendMagicLink` gained two checks, and there are new `hooks`, `databaseHooks.session` and `databaseHooks.user.update` blocks.
- `src/lib/email.ts` (the templates): the four `{ name: ... }` interpolations now go through `escapeHtml`.
- `src/app/actions/profile.ts` and the sign-up schema in `src/app/actions/auth.ts` (the name rules): both refuse a web address now, with the rule in `src/lib/display-name.ts`.
- `src/app/api/webhooks/stripe/route.ts` (the webhook): two new events, and a paid check at the top of the one-time branch.
- `src/app/api/newsletter/route.ts` and `src/app/api/admin/newsletter-export/route.ts` (the newsletter): the `source` pattern and the cell helper in `src/lib/csv.ts`.
- `package.json` and `package-lock.json` (Better Auth and Next.js): keep your changes, take the new versions, then run `npm install`.

If your own forms send a newsletter `source` with capitals or spaces, it is now stored as the default: use lowercase letters, digits, `:`, `_` and `-`.

## 2.5.2: a public demo no longer shows its visitors each other's IP address

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure. Only deployments with `DEMO_MODE` on behave differently.

**Where a merge may conflict, if you changed these files**

- `src/components/settings/active-sessions.tsx` (the session card): the demo branch sits around the list and the two forms.
- `src/app/(auth)/login/page.tsx` (the demo's buttons): one line follows them.

Keep your changes and take the demo parts.

## 2.5.1: the seed scripts work again

A PATCH: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `package.json` (its scripts or dependencies): `db:seed` and `db:seed:demo` now start with `node --env-file-if-exists=.env --env-file-if-exists=.env.local -r ts-node/register`, and `dotenv-cli` is no longer a dependency. Keep your changes, take these two lines, then run `npm install`.

If a script of your own calls `dotenv -e`, it stopped working with 2.3.3 for the same reason: give it the same start.

## 2.5.0: the admin's users and waitlist on pages of their own, the account menu at the foot of the sidebar

A MINOR: `git pull`, `npm install`. Nothing to migrate, nothing to configure.

**Where a merge may conflict, if you changed these files**

- `src/components/dashboard/user-menu.tsx` (the account menu): the `inHeader` variant of 2.4.0 is gone, the trigger is the avatar and the name, and the menu opens upwards with the email and the plan at its top, and *Upgrade plan* on the free tier.
- `src/app/(dashboard)/layout.tsx` and `src/app/(admin)/layout.tsx` (the header or the sidebar): the menu moved from the header to the foot of the sidebar, and on a phone it stays top right.
- `src/components/landing/navbar.tsx` (the public navbar): a signed-in visitor gets the account menu next to the Dashboard button.
- `src/components/theme-toggle.tsx` (the theme switch): it now shares its choice with the one in the menu.
- `src/components/navigation-overlay.tsx` and `src/app/globals.css` (the page loader, or keyframes you added): the progress bar and two animations are new, at the end of the keyframes.
- `src/app/[locale]/(public)/changelog/page.tsx` (the changelog page).
- `src/lib/email.ts` and `src/app/api/newsletter/route.ts` (the newsletter signup).
- `package.json` (the override): keep yours, add it, then run `npm install`.
- `src/app/(admin)/admin/page.tsx` (the admin overview): the users table moved to the new `src/app/(admin)/admin/users/page.tsx`, and its avatar and date helpers to `src/components/admin/user-parts.tsx`; move your changes to the table with it. The waitlist table moved the same way, to `src/app/(admin)/admin/waitlist/page.tsx`.
- `src/components/dashboard/sidebar-nav.tsx` and `mobile-nav.tsx` (entries you added): the admin has Users and Waitlist, and the Overview has the shield.
- `src/components/settings/route-modal.tsx`, `settings-view.tsx` and `active-sessions.tsx` (Settings): the modal has a fixed title bar and the sessions show five.
- `src/components/ui/pagination.tsx` (the blog's pagination): it now folds the middle pages past seven.

`GEMINI.md` is new and cannot conflict.

## 2.4.0: breadcrumbs in the header, the account menu top right

A MINOR: `git pull`, `npm install`. Nothing to migrate. `NEXT_PUBLIC_SHOW_FOOTER_WORDMARK` is new and optional: set it to `"true"` to show your product's name under the footer, leave it empty and your pages look as before.

**Where a merge may conflict, if you changed these files**

- `src/app/(dashboard)/layout.tsx` and `src/app/(admin)/layout.tsx` (the header or the sidebar): the header now holds the breadcrumbs on the left and the account menu on the right, and the sidebar ends at the navigation. Keep your additions, take the new structure. If you added pages with a segment of their own, give it a label in `labels` there, or its crumb stays out.
- `src/components/dashboard/sidebar-nav.tsx` and `mobile-nav.tsx` (entries you added): the Admin Panel moved out of the list to the bottom, next to a Developer docs link turned on by `showDevDocsLink`.
- `src/components/dashboard/user-menu.tsx`: a new `inHeader` variant.
- `src/components/landing/footer.tsx` (your footer): two places changed, the Pricing link and the wordmark at the end.
- `src/app/(auth)/login/page.tsx` and `src/auth.ts` (a sign-in provider you added): the providers now come from `src/lib/oauth-providers.ts`, so add yours there and it shows only once its keys are set.

## 2.3 and earlier

- [Upgrading to 2.3](./upgrading-2-3.md): billing depth, your own email provider, the check before every migration
- [Upgrading to 2.2](./upgrading-2-2.md): two-factor authentication
- [Upgrading to 2.1](./upgrading-2-1.md): the account table
- [Upgrading to 2.0](./upgrading-2-0.md): from Auth.js to Better Auth
