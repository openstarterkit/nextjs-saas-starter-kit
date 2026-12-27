import { getAllPosts } from "@/lib/blog"
import { getChangelog } from "@/lib/changelog"
import { getDocContent, getDocGroups, getDocs } from "@/lib/docs"
import type { SearchEntry, SearchIndex } from "@/lib/search"
import { slugify } from "@/lib/toc"
import { localizedPath } from "@/i18n/alternates"
import { routing } from "@/i18n/routing"

/**
 * What the site search looks through, built from the same Markdown the pages
 * render: the guides on their own, one index per language, and the changelog
 * with the blog, which are written in one language.
 *
 * Only what the public pages already show goes in, through the same functions
 * that list those pages. A folder of private notes next to the guides is not
 * listed there, and so it is not here either.
 */

const UPDATES = "updates"

/** The files served at /search-index/<name>: `docs-en`, `docs-it`, `updates`. */
export function searchIndexNames(): string[] {
  return [...routing.locales.map((locale) => `docs-${locale}`), UPDATES]
}

export function buildSearchIndex(name: string): SearchIndex | undefined {
  if (name === UPDATES) return updatesIndex()
  const locale = routing.locales.find((l) => name === `docs-${l}`)
  return locale && docsIndex(locale)
}

function docsIndex(locale: string): SearchIndex {
  const entries = getDocs(locale).flatMap((doc) =>
    pageEntries(getDocContent(doc), {
      url: localizedPath(`/docs/${doc.slug}`, locale),
      page: doc.title,
      kind: doc.group,
      intro: doc.description,
    })
  )
  // The way into each group, or simply the first pages when there are none.
  const groups = getDocGroups(locale)
  const pages = groups.some((g) => g.label) ? groups.map((g) => g.docs[0]) : getDocs(locale)
  const urls = pages.slice(0, 8).map((doc) => localizedPath(`/docs/${doc.slug}`, locale))
  return { entries, suggested: openings(entries, urls) }
}

function updatesIndex(): SearchIndex {
  const releases = getChangelog().releases
  const posts = getAllPosts()
  const entries = [
    ...releases.flatMap((release) =>
      pageEntries(release.details, {
        url: `/changelog/${release.slug}`,
        page: `${release.version}: ${release.title}`,
        kind: "Changelog",
        intro: plainText(release.summary),
      })
    ),
    ...posts.flatMap((post) =>
      pageEntries(post.content, {
        url: `/blog/${post.slug}`,
        page: post.title,
        kind: "Blog",
        intro: post.description,
      })
    ),
  ]
  const latest = [
    ...releases.slice(0, 3).map((release) => `/changelog/${release.slug}`),
    ...posts.slice(0, 3).map((post) => `/blog/${post.slug}`),
  ]
  return { entries, suggested: openings(entries, latest) }
}

function openings(entries: SearchEntry[], urls: string[]): SearchEntry[] {
  return urls.flatMap((url) => entries.find((e) => e.url === url && !e.heading) ?? [])
}

/** A page as one entry for its opening and one for every second or third level heading. */
function pageEntries(
  markdown: string,
  { url, page, kind, intro }: { url: string; page: string; kind?: string; intro: string }
): SearchEntry[] {
  const [opening, ...sections] = splitSections(markdown)
  return [
    { url, page, kind, text: [intro, plainText(opening.body)].filter(Boolean).join(" ") },
    ...sections.map(({ heading, body }) => ({
      url: `${url}#${slugify(heading)}`,
      page,
      heading: plainText(heading),
      kind,
      text: plainText(body),
    })),
  ]
}

function splitSections(markdown: string): { heading: string; body: string }[] {
  const sections = [{ heading: "", body: "" }]
  let fence = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) fence = !fence
    const heading = fence ? null : /^#{2,3}\s+(.+?)\s*#*$/.exec(line)
    if (heading) sections.push({ heading: heading[1], body: "" })
    else sections[sections.length - 1].body += `${line}\n`
  }
  return sections
}

/**
 * Markdown to the words a reader sees. Code stays, because the name of a
 * variable or of a command is often exactly what is being looked for.
 */
export function plainText(markdown: string): string {
  return markdown
    .replace(/^\s*`{3,}.*$/gm, "") // fences, not what is inside them
    .replace(/^#\s.*$/gm, "") // the title of the page, indexed as such
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, "") // the rule under a table's header
    .replace(/<\/?[A-Za-z][^>\n]*>/g, " ") // components and tags
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s*(?:>|[-*]|\d+\.)\s+/gm, "")
    .replace(/\*\*|`/g, "")
    .replace(/(?<![\p{L}\p{N}])[*_]|[*_](?![\p{L}\p{N}*_])/gu, "")
    .replace(/\s*\|\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}
