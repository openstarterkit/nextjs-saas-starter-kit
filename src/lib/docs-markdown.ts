import { localizedPath } from "@/i18n/alternates"
import { siteConfig } from "@/config/site"
import { getDocContent, type DocEntry } from "@/lib/docs"
import { mapRepoHref, mapRepoMedia } from "@/lib/markdown-links"

/** The address of a guide as Markdown: the page's own, with `.md` after it. */
export function docMarkdownPath(slug: string, locale: string): string {
  return localizedPath(`/docs/${slug}.md`, locale)
}

/**
 * A guide as the Markdown an assistant or a script downloads.
 *
 * The text of the file, with every link made absolute: read outside the
 * repository and outside the site, `./billing.md` points nowhere. A link to
 * another guide goes to its Markdown, so one can be followed from the other
 * without ever parsing a page. Code is left exactly as written.
 */
export function docMarkdown(doc: DocEntry, locale: string): string {
  let fence = false
  const lines = getDocContent(doc)
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      if (/^\s*```/.test(line)) fence = !fence
      if (fence) return line
      return line.replace(
        /(!?)\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)/g,
        (_, image: string, text: string, href: string) =>
          `${image}[${text}](${absolute(image ? mapRepoMedia(href, "docs") : mapRepoHref(href, "docs"), locale)}`
      )
    })
  return `${lines.join("\n")}\n`
}

function absolute(href: string, locale: string): string {
  if (!href.startsWith("/")) return href
  const guide = /^\/docs\/([^/#]+)(#.*)?$/.exec(href)
  if (guide) return `${siteConfig.url}${docMarkdownPath(guide[1], locale)}${guide[2] ?? ""}`
  if (/^\/docs(#|$)/.test(href)) return `${siteConfig.url}${localizedPath(href, locale)}`
  return `${siteConfig.url}${href}`
}
