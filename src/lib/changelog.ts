import fs from "node:fs"
import path from "node:path"
import { isKitSite } from "@/config/kit"
import { pageOf } from "@/lib/pagination"

export type ChangelogRelease = {
  version: string
  /** ISO date from the heading, null when the section has no date (e.g. Unreleased). */
  date: string | null
  /** Markdown body of the release section. */
  body: string
  /** Address of the release: `/changelog/2-9-0`. */
  slug: string
  /**
   * The release in one plain sentence, from the bold one its body opens with:
   * `🔔 **Archiving, and a faster dashboard.** The rest of the paragraph.`
   * An entry that opens differently is titled with its version.
   */
  title: string
  /** The emoji before that sentence, shown next to the title. */
  icon?: string
  /** Markdown of the rest of that first paragraph. */
  summary: string
  /** Markdown of everything after it, the lists of what changed. */
  details: string
}

export type Changelog = {
  /** Markdown between the H1 and the first release heading. */
  intro: string
  /** Releases in file order (newest first, per Keep a Changelog). */
  releases: ChangelogRelease[]
}

/**
 * Parses a Keep a Changelog file into per-release sections for the
 * /changelog page. The Markdown stays the single source of truth, same
 * philosophy as the docs, and the source follows the same split:
 *
 * - your app reads `content/changelog.md`, the release notes you write for
 *   your users. It ships with example entries: replace them, and keep the
 *   newest version in step with `version` in `src/config/site.ts`, which is
 *   what the footer shows.
 * - the kit's own site (KIT_SITE="true") reads the repo root `CHANGELOG.md`.
 */
const SOURCE = isKitSite
  ? path.join(process.cwd(), "CHANGELOG.md")
  : path.join(process.cwd(), "content", "changelog.md")

/**
 * Where the file above sits in the repository, so relative links inside it
 * resolve from the right place when the page renders them. Same string means
 * different files depending on this: `./docs/blog.md` is the guide from the
 * root, something under `content/` from there.
 */
export const CHANGELOG_BASE_DIR = isKitSite ? "" : "content"

export function getChangelog(): Changelog {
  const raw = fs.readFileSync(SOURCE, "utf8")

  // Drop the trailing link-reference definitions ([1.0.0]: https://...) so
  // they don't render as stray text inside the last release's body.
  const content = raw.replace(/^\[[^\]]+\]:\s+\S+\s*$/gm, "").trimEnd()

  const headingRe = /^## \[([^\]]+)\](?:\s*-\s*(\d{4}-\d{2}-\d{2}))?\s*$/gm
  const matches = [...content.matchAll(headingRe)]

  const introEnd = matches.length > 0 ? matches[0].index : content.length
  const intro = content
    .slice(0, introEnd)
    .replace(/^# .*$/m, "") // the page renders its own H1
    .replace(/^---\s*$/m, "")
    .trim()

  const releases: ChangelogRelease[] = matches.map((m, i) => {
    const start = m.index + m[0].length
    const end = i + 1 < matches.length ? matches[i + 1].index : content.length
    const body = content.slice(start, end).trim()
    return {
      version: m[1],
      date: m[2] ?? null,
      body,
      slug: m[1].toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      ...splitBody(body, m[1]),
    }
  })

  return { intro, releases }
}

/** The opening paragraph, when it starts with a bold sentence, and the rest. */
function splitBody(body: string, version: string): Pick<ChangelogRelease, "title" | "icon" | "summary" | "details"> {
  // One word may come before the bold sentence: the emoji of the entry.
  const lead = /^(?:([^\s#*-]+) )?\*\*([^\n]+?)\*\*[ \t]*([^\n]*)/.exec(body)
  if (!lead) return { title: `Version ${version}`, summary: "", details: body }
  return {
    title: lead[2].replace(/`/g, "").replace(/\.$/, ""),
    icon: lead[1],
    summary: lead[3].trim(),
    details: body.slice(lead[0].length).trim(),
  }
}

export const RELEASES_PER_PAGE = 10

export function releasePages(releases: ChangelogRelease[], page: number) {
  return pageOf(releases, page, RELEASES_PER_PAGE)
}

/** One release by its address, with the ones before and after it. */
export function getRelease(
  slug: string
): { release: ChangelogRelease; older?: ChangelogRelease; newer?: ChangelogRelease } | undefined {
  const { releases } = getChangelog()
  const i = releases.findIndex((r) => r.slug === slug)
  return i === -1 ? undefined : { release: releases[i], older: releases[i + 1], newer: releases[i - 1] }
}

/** Plain text for the meta description: the summary, cut at a whole word. */
export function releaseDescription(release: ChangelogRelease, max = 160): string {
  const text = (release.summary || release.title)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`
}

/**
 * The date of the newest release, skipping sections without one (Unreleased).
 * The sitemap gives it to the pages that change when a version ships, so their
 * freshness comes from the release itself and not from file times, which a
 * clone or a deploy resets.
 */
export function latestReleaseDate(changelog: Changelog): string | null {
  return changelog.releases.find((r) => r.date)?.date ?? null
}
