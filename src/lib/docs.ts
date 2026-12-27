import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { isKitSite } from "@/config/kit"
import { routing } from "@/i18n/routing"
import { extractToc } from "@/lib/toc"

// Slug e outline vivono in @/lib/toc perche li usa anche il blog. Ri-esportati
// qui perche le pagine dei docs li importano da questo modulo.
export { slugify, extractToc, type TocItem } from "@/lib/toc"

/**
 * The documentation rendered at /docs, from one of two sources.
 *
 * **Your app** (the default) serves `content/docs/`: product documentation
 * for the people who use what you built. Same convention as `content/blog/`,
 * so adding a page is a Markdown file and a commit. The three files in there
 * are examples: rewrite them, add your own, delete the section from the
 * navbar and footer if you don't need it.
 *
 * **The kit's own site** (KIT_SITE="true") serves the repo's `docs/` folder
 * instead: the setup manual for developers who clone it. Those files have no
 * frontmatter, since GitHub renders them as-is, so their titles live in the
 * manifest below.
 *
 * ## Translations
 *
 * A translated page is a file next to its source with the locale in the name:
 * `getting-started.md` is translated by `getting-started.it.md`. Nothing else
 * is needed, and nothing has to be translated: a page with no variant for the
 * requested locale is served in English rather than 404, so you can translate
 * one guide and leave the rest.
 *
 * Translations carry frontmatter even where their source does not, because
 * they need to say two things the source cannot: the title in that language,
 * and which revision of the source they were written from. See
 * `translationOf` below.
 */

export type DocEntry = {
  slug: string
  title: string
  description: string
  /**
   * The heading this page sits under in the sidebar and in the index, in the
   * language of the file. Optional: without one the page is listed on its own.
   */
  group?: string
  /**
   * What the group covers, for its card in the index. Read from the first page
   * of the group, whose own description stands in when it is missing.
   */
  groupDescription?: string
  /**
   * Slug of the page this one is a detail of. It stays out of the reading
   * order and closes with a link back: the versions in Upgrading are listed
   * newest first and taken oldest first, so a "next" there would point the
   * wrong way.
   */
  parent?: string
  /**
   * Absolute path of the Markdown file to render: the translation when there
   * is one for the requested locale, otherwise the English source.
   */
  file: string
  /**
   * Absolute path of the English source. Repo relative links inside a doc
   * resolve against this, so a translated page still links to `/docs/billing`
   * and not to a file name that only exists in one language.
   */
  source: string
  /** Language the rendered file is actually written in. */
  locale: string
}

const KIT_DOCS_DIR = path.join(process.cwd(), "docs")
const PRODUCT_DOCS_DIR = path.join(process.cwd(), "content", "docs")

/**
 * Setup manual, in reading order, by group. Only used when KIT_SITE="true".
 *
 * The first guide of a group is its overview: it keeps a heading for every
 * topic that has a page of its own, with a link to it. The address of a guide
 * is its file name, whatever the group, so moving one never breaks a link.
 */
const KIT_GUIDES: {
  group: string
  groupDescription: string
  guides: { slug: string; title: string; description: string; parent?: string }[]
}[] = [
  {
    group: "Get started",
    groupDescription: "From git clone to a running app in about five minutes, and what to do when something does not work.",
    guides: [
      {
        slug: "getting-started",
        title: "Getting started",
        description: "From git clone to a running app in about 5 minutes.",
      },
      {
        slug: "troubleshooting",
        title: "Troubleshooting",
        description: "The problems that come up most, what causes each one and how to fix it.",
      },
    ],
  },
  {
    group: "Configuration",
    groupDescription: "Every environment variable explained, your own brand and colours, and a cookie banner if you need one.",
    guides: [
      {
        slug: "configuration",
        title: "Configuration",
        description: "Every env var explained: database, OAuth, Stripe, email, branding.",
      },
      {
        slug: "branding-and-seo",
        title: "Branding and SEO",
        description: "Your name, colours and logo, and what search engines read from the app.",
      },
      {
        slug: "cookie-consent",
        title: "Cookie consent",
        description: "When you need a banner, how to turn it on, and what it does.",
      },
    ],
  },
  {
    group: "Authentication",
    groupDescription: "Google, GitHub, magic link and password sign-in, two-factor codes, sessions and rate limits.",
    guides: [
      {
        slug: "authentication",
        title: "Authentication",
        description: "Magic link, email and password, sessions, and changing an email address.",
      },
      {
        slug: "oauth-providers",
        title: "OAuth providers",
        description: "Set up Google and GitHub sign-in, or add another provider.",
      },
      {
        slug: "two-factor",
        title: "Two-factor authentication",
        description: "Codes from an authenticator app, backup codes, and letting somebody back in.",
      },
      {
        slug: "account-linking",
        title: "Account linking",
        description: "One user with several ways to sign in, and when linking is refused.",
      },
      {
        slug: "rate-limiting",
        title: "Rate limiting",
        description: "What the limits protect, and how to share them between instances.",
      },
    ],
  },
  {
    group: "Billing",
    groupDescription: "Subscriptions, trials, one-time and usage-based payments, tax, and Stripe webhooks.",
    guides: [
      {
        slug: "billing",
        title: "Billing & payments",
        description: "The data model, subscriptions, tiers, and what a user has paid for.",
      },
      {
        slug: "trials-and-promotions",
        title: "Trials and promotion codes",
        description: "Free days once per customer, and discount codes at checkout.",
      },
      {
        slug: "one-time-payments",
        title: "One-time payments",
        description: "Lifetime plans, delayed payment methods and refunds.",
      },
      {
        slug: "usage-based-billing",
        title: "Usage-based billing",
        description: "Charge for what is used, with a Stripe meter and one helper.",
      },
      {
        slug: "invoices-and-tax",
        title: "Invoices and tax",
        description: "The invoice list, and Stripe Tax with the setup it needs first.",
      },
      {
        slug: "stripe-webhooks",
        title: "Stripe webhooks",
        description: "The events to select, local testing, and the production endpoint.",
      },
    ],
  },
  {
    group: "Content and email",
    groupDescription: "The blog and its covers, the newsletter, and sending email through Resend or your own provider.",
    guides: [
      {
        slug: "blog",
        title: "Blog & content",
        description: "File-based MDX blog with categories, RSS and per-post SEO.",
      },
      {
        slug: "blog-covers",
        title: "Blog covers",
        description: "Covers that follow your colours, or your own artwork.",
      },
      {
        slug: "newsletter",
        title: "Newsletter & waitlist",
        description: "Double opt-in mailing list, consent record, Resend sync and admin export.",
      },
      {
        slug: "email",
        title: "Email",
        description: "Resend by default, the DNS records, and what to do when an email does not arrive.",
      },
      {
        slug: "email-providers",
        title: "Your own email provider",
        description: "Send through SMTP, Postmark, SES or any provider with an API.",
      },
    ],
  },
  {
    group: "Languages",
    groupDescription: "Add a language or ship in one, and keep the translated guides up to date.",
    guides: [
      {
        slug: "i18n",
        title: "Languages",
        description: "Add a language, or ship in one, and the checks that catch a missing key.",
      },
      {
        slug: "translate-the-docs",
        title: "Translate the docs",
        description: "A translated guide beside its source, and the check that says when it is stale.",
      },
    ],
  },
  {
    group: "Going to production",
    groupDescription: "Deploy to Vercel or your own server, run the migrations safely, and open a public demo.",
    guides: [
      {
        slug: "deployment",
        title: "Deployment",
        description: "Ship to Vercel: production env, first deploy, going admin.",
      },
      {
        slug: "database-migrations",
        title: "Database migrations",
        description: "Apply them to the right database, and check before and after.",
      },
      {
        slug: "self-hosting",
        title: "Self-hosting",
        description: "Docker, a VPS or any Node host instead of Vercel.",
      },
      {
        slug: "public-demo",
        title: "A public demo",
        description: "A second instance anybody can try without an account.",
      },
    ],
  },
  {
    group: "Upgrading",
    groupDescription: "Take a newer version without losing your work, and know in advance what it asks of you.",
    guides: [
      {
        slug: "upgrading",
        title: "Upgrading",
        description: "Take a newer version without losing your work, and know the cost in advance.",
      },
      {
        slug: "upgrading-2-3",
        parent: "upgrading",
        title: "Upgrading to 2.3",
        description: "Billing depth, your own email provider, a check before every migration.",
      },
      {
        slug: "upgrading-2-2",
        parent: "upgrading",
        title: "Upgrading to 2.2",
        description: "Two-factor authentication, and nothing you have to decide.",
      },
      {
        slug: "upgrading-2-1",
        parent: "upgrading",
        title: "Upgrading to 2.1",
        description: "The account table realigns with Better Auth 1.7.3.",
      },
      {
        slug: "upgrading-2-0",
        parent: "upgrading",
        title: "Upgrading to 2.0",
        description: "From Auth.js to Better Auth: read it before you merge.",
      },
    ],
  },
]

const KIT_DOCS: DocEntry[] = KIT_GUIDES.flatMap(({ group, groupDescription, guides }) =>
  guides.map((guide, i) => {
    const file = path.join(KIT_DOCS_DIR, `${guide.slug}.md`)
    return { ...guide, group, ...(i === 0 ? { groupDescription } : {}), file, source: file, locale: routing.defaultLocale }
  })
)

/** `getting-started.md` in locale `it` → `getting-started.it.md`. */
function variantPath(source: string, locale: string): string {
  return source.replace(/\.md$/, `.${locale}.md`)
}

/** True for `getting-started.it.md`, false for `getting-started.md`. */
function isTranslation(file: string): boolean {
  return new RegExp(`\\.(${routing.locales.join("|")})\\.md$`).test(file)
}

/**
 * Your product docs, read from content/docs/. Frontmatter carries `title`,
 * `description` and `order` (the position in the sidebar; ties fall back to
 * filename order), and an optional `group`: pages that share one are listed
 * together under it, where the first of them comes. That first page can carry
 * a `group_description` for the card of the group in the index.
 */
function loadProductDocs(): DocEntry[] {
  if (!fs.existsSync(PRODUCT_DOCS_DIR)) return []
  const entries: (DocEntry & { order: number })[] = []
  for (const file of fs.readdirSync(PRODUCT_DOCS_DIR).sort()) {
    // Translations are variants of an entry, not entries of their own:
    // `projects.it.md` must not become a fourth guide with slug "projects.it".
    if (!file.endsWith(".md") || isTranslation(file)) continue
    const { data } = matter(fs.readFileSync(path.join(PRODUCT_DOCS_DIR, file), "utf8"))
    // Fail loud on malformed frontmatter instead of shipping a broken nav.
    for (const field of ["title", "description"] as const) {
      if (!data[field]) throw new Error(`content/docs/${file}: missing "${field}" in frontmatter`)
    }
    const full = path.join(PRODUCT_DOCS_DIR, file)
    entries.push({
      slug: file.replace(/\.md$/, ""),
      title: String(data.title),
      description: String(data.description),
      group: data.group ? String(data.group) : undefined,
      groupDescription: data.group_description ? String(data.group_description) : undefined,
      file: full,
      source: full,
      locale: routing.defaultLocale,
      order: Number(data.order ?? Number.MAX_SAFE_INTEGER),
    })
  }
  entries.sort((a, b) => a.order - b.order)
  return entries.map((e) => ({
    slug: e.slug,
    title: e.title,
    description: e.description,
    group: e.group,
    groupDescription: e.groupDescription,
    file: e.file,
    source: e.source,
    locale: e.locale,
  }))
}

/** The English manifest, read from disk once. */
let sourceDocs: DocEntry[] | undefined
function getSourceDocs(): DocEntry[] {
  sourceDocs ??= isKitSite ? KIT_DOCS : loadProductDocs()
  return sourceDocs
}

/**
 * Swaps an entry for its translation when one exists on disk.
 *
 * The translated file supplies its own `title` and `description`: a sidebar
 * that lists Italian pages under English titles reads as a bug, and the kit's
 * own guides have no frontmatter in English to translate in place.
 */
function translated(entry: DocEntry, locale: string): DocEntry {
  const file = variantPath(entry.source, locale)
  if (!fs.existsSync(file)) return entry
  const { data } = matter(fs.readFileSync(file, "utf8"))
  return {
    ...entry,
    file,
    locale,
    title: data.title ? String(data.title) : entry.title,
    description: data.description ? String(data.description) : entry.description,
    group: data.group ? String(data.group) : entry.group,
    groupDescription: data.group_description ? String(data.group_description) : entry.groupDescription,
  }
}

const byLocale = new Map<string, DocEntry[]>()

/** The documentation index as the given locale sees it. */
export function getDocs(locale: string = routing.defaultLocale): DocEntry[] {
  if (locale === routing.defaultLocale) return getSourceDocs()
  let docs = byLocale.get(locale)
  if (!docs) {
    docs = getSourceDocs().map((entry) => translated(entry, locale))
    byLocale.set(locale, docs)
  }
  return docs
}

export type DocGroup = {
  /** Undefined for pages that declare no group: they are listed bare. */
  label?: string
  docs: DocEntry[]
}

/**
 * The same index, gathered by group for the sidebar and the overview.
 *
 * Pages are gathered by the group their English source declares, and only the
 * label is translated. Grouping by the translated label instead would split a
 * group in two the day one of its pages is translated and the next is not.
 */
export function getDocGroups(locale?: string): DocGroup[] {
  const groups: (DocGroup & { key?: string })[] = []
  const source = getSourceDocs()
  getDocs(locale).forEach((doc, i) => {
    const key = source[i].group
    let group = key ? groups.find((g) => g.key === key) : groups.at(-1)
    if (!group || group.key !== key) {
      group = { key, label: key, docs: [] }
      groups.push(group)
    }
    if (doc.group && doc.group !== key) group.label = doc.group
    group.docs.push(doc)
  })
  return groups.map(({ label, docs }) => ({ label, docs }))
}

export function getDoc(slug: string, locale?: string): DocEntry | undefined {
  return getDocs(locale).find((d) => d.slug === slug)
}

/**
 * Where the guides tell how to take a version: the section whose heading
 * starts with its number, `## 2.9.0: ...`, or `## 2.0: ...` for 2.0.0.
 */
export function getUpgradeNotes(version: string): string | undefined {
  const numbers = [version, version.replace(/\.0$/, "")]
  for (const doc of getSourceDocs()) {
    const heading = extractToc(getDocContent(doc)).find(
      (item) => item.depth === 2 && numbers.some((n) => item.text.startsWith(`${n}:`))
    )
    if (heading) return `/docs/${doc.slug}#${heading.slug}`
  }
}

/** What a page closes with: its neighbours in reading order, or the way back. */
export function getDocPager(
  slug: string,
  locale?: string
): { parent?: DocEntry; previous?: DocEntry; next?: DocEntry } {
  const parent = getDoc(slug, locale)?.parent
  if (parent) return { parent: getDoc(parent, locale) }
  const pages = getDocs(locale).filter((d) => !d.parent)
  const i = pages.findIndex((d) => d.slug === slug)
  return i === -1 ? {} : { previous: pages[i - 1], next: pages[i + 1] }
}

/**
 * The locales a page is genuinely written in, English always included.
 *
 * This is what decides `hreflang`, and getting it from the list of configured
 * locales instead would be the classic own goal: declaring an alternate for a
 * page that falls back tells a search engine that two URLs hold the same
 * words in different languages, when they hold the same words full stop. That
 * is duplicate content, published by us, about ourselves.
 */
export function translatedLocales(slug: string): string[] {
  return routing.locales.filter(
    (locale) => locale === routing.defaultLocale || getDoc(slug, locale)?.locale === locale
  )
}

export function getDocContent(doc: DocEntry): string {
  // Product docs carry frontmatter, and every translation does; the page
  // renders the body only.
  return matter(fs.readFileSync(doc.file, "utf8")).content
}

