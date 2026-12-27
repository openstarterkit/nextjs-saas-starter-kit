import type { MetadataRoute } from "next"
import { getAllPosts, getCategories } from "@/lib/blog"
import { getDocs, translatedLocales } from "@/lib/docs"
import { getChangelog, latestReleaseDate } from "@/lib/changelog"
import { routing } from "@/i18n/routing"
import { localizedPath } from "@/i18n/alternates"
import { siteConfig } from "@/config/site"
import { isKitSite } from "@/config/kit"

/**
 * Sitemap built from the real public routes plus the blog content on disk,
 * so a new post is in the sitemap the moment it ships. Served at /sitemap.xml.
 *
 * **Only translated pages appear in more than one language.** A URL that
 * resolves is not the same thing as a URL worth submitting: `/it/docs/billing`
 * answers, but with the English text, and listing it would ask to have the
 * same page indexed twice. The rest of the site is English only, so the rest
 * of this file has no locale in it at all.
 */

/** One entry per language a page exists in, cross-linked with the others. */
function localized(
  path: string,
  locales: readonly string[],
  rest: Omit<MetadataRoute.Sitemap[number], "url">
): MetadataRoute.Sitemap {
  const url = (locale: string) => `${siteConfig.url}${localizedPath(path, locale)}`
  const languages =
    locales.length > 1 ? Object.fromEntries(locales.map((l) => [l, url(l)])) : undefined
  return locales.map((locale) => ({
    ...rest,
    url: url(locale),
    ...(languages ? { alternates: { languages } } : {}),
  }))
}
export default function sitemap(): MetadataRoute.Sitemap {
  // A demo deployment is `noindex` (see the root layout): handing search
  // engines a list of URLs we ask them to ignore only creates noise.
  if (process.env.DEMO_MODE === "true") return []

  // The pages that change when a version ships carry the date of the newest
  // release in the changelog. Posts keep their own date below; the legal pages
  // and the tools carry none, rather than a date that says nothing.
  const released = latestReleaseDate(getChangelog())
  const fresh = released ? { lastModified: new Date(`${released}T00:00:00Z`) } : {}

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, ...fresh, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/pricing`, ...fresh, changeFrequency: "weekly", priority: 0.9 },
    // The index renders from the message files, so it exists in every language
    // that has one.
    ...localized("/docs", routing.locales, { ...fresh, changeFrequency: "weekly", priority: 0.8 }),
    { url: `${siteConfig.url}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteConfig.url}/changelog`, ...fresh, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteConfig.url}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    // The kit's own site sells nothing and has no accounts, so it ships no
    // terms and no separate cookie page: the footer hides both links and the
    // cookie disclosure is a section of the privacy policy. Listing them here
    // would submit the placeholder pages for indexing. Your app keeps them.
    ...(isKitSite
      ? []
      : [
          { url: `${siteConfig.url}/terms`, changeFrequency: "yearly" as const, priority: 0.2 },
          { url: `${siteConfig.url}/cookies`, changeFrequency: "yearly" as const, priority: 0.2 },
        ]),
  ]

  const docs: MetadataRoute.Sitemap = getDocs().flatMap((doc) =>
    localized(`/docs/${doc.slug}`, translatedLocales(doc.slug), {
      ...fresh,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  )

  const posts: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    // `updated` when the post declares a revision, so an edit to an old post is
    // a signal here rather than something a crawler has to notice on its own.
    lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
    changeFrequency: "monthly",
    priority: 0.7,
  }))

  // Each release keeps the date it shipped. One still being written has none,
  // and waits for it.
  const releases: MetadataRoute.Sitemap = getChangelog()
    .releases.filter((release) => release.date)
    .map((release) => ({
      url: `${siteConfig.url}/changelog/${release.slug}`,
      lastModified: new Date(`${release.date}T00:00:00Z`),
      changeFrequency: "yearly",
      priority: 0.5,
    }))

  const categories: MetadataRoute.Sitemap = getCategories().map((c) => ({
    url: `${siteConfig.url}/blog/category/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.4,
  }))

  return [...staticRoutes, ...docs, ...posts, ...categories, ...releases]
}
