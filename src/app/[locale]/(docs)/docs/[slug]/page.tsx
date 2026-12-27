import path from "node:path"
import NextLink from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { rehypeShikiPlugin } from "@/lib/shiki"
import { CodeBlock } from "@/components/blog/code-block"
import { ChevronRight, Languages } from "lucide-react"
import { getDocs, getDoc, getDocContent, translatedLocales } from "@/lib/docs"
import { docMarkdownPath } from "@/lib/docs-markdown"
import { extractToc, slugify, nodeText } from "@/lib/toc"
import { OnThisPage } from "@/components/docs/on-this-page"
import { mapRepoHref, mapRepoMedia } from "@/lib/markdown-links"
import { DocsPager } from "@/components/docs/docs-pager"
import { DocMedia } from "@/components/docs/doc-media"
import { Link } from "@/i18n/navigation"
import { localeAlternates } from "@/i18n/alternates"
import { languageName } from "@/i18n/language-name"
import { siteConfig } from "@/config/site"
import { pageMetadata } from "@/lib/metadata"
import { remarkCollapsible } from "@/lib/remark-collapsible"
import { remarkWholeCode } from "@/lib/remark-whole-code"

// Flatten a heading's React children to plain text, so its anchor id matches
// the slug the "On this page" outline links to.

// Renders a guide from the repo's docs/ folder. The Markdown is the single
// source of truth: GitHub renders the files as-is, this page renders the
// same content inside the site shell.

export const dynamicParams = false

// Every guide exists in every locale: one without a translation falls back to
// the English text rather than disappearing from the language it lacks.
export function generateStaticParams() {
  return getDocs().map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const doc = getDoc(slug, locale)
  const t = await getTranslations({ locale, namespace: "docs" })
  return {
    ...pageMetadata({
      title: `${doc?.title ?? t("title")} | ${siteConfig.name} ${t("title")}`,
      description: doc?.description,
      path: `/docs/${slug}`,
    }),
    // localeAlternates carries the language variants as well as the canonical.
    alternates: {
      ...localeAlternates(`/docs/${slug}`, locale, translatedLocales(slug)),
      types: { "text/markdown": `${siteConfig.url}${docMarkdownPath(slug, locale)}` },
    },
  }
}

// These files live in docs/, so that is where their relative links resolve
// from. The mapping itself is shared with the changelog renderer, which reads
// files from the repository root: see src/lib/markdown-links.ts.
const mapHref = (href: string) => mapRepoHref(href, "docs")

export default async function DocPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const doc = getDoc(slug, locale)
  if (!doc) notFound()
  const content = getDocContent(doc)
  // Media resolve from the folder the guide actually lives in: docs/ on the
  // kit's own site, content/docs/ in your app. A fixed "docs" would break
  // every image in your product docs.
  const mediaBase = path.relative(process.cwd(), path.dirname(doc.source)).split(path.sep).join("/")
  const toc = extractToc(content)
  // The reader asked for a language this page does not have yet. Serving the
  // English text unannounced would read as a translation that stopped halfway;
  // saying so turns a gap into a stated fallback.
  const untranslated = doc.locale !== locale
  const tLanguage = await getTranslations("language")

  return (
    <div className="flex gap-10">
      <div className="min-w-0 flex-1">
      {/* `lang` follows the text, not the URL: on a page that fell back, the
          prose is English inside an Italian document, and the notice above it
          is the one part actually written in the reader's language. */}
      <article
        lang={doc.locale}
        className="prose max-w-none prose-headings:scroll-mt-24 prose-headings:tracking-tight prose-a:underline-offset-4 prose-code:before:content-none prose-code:after:content-none"
      >
        {untranslated && (
          <div
            className="not-prose mb-8 flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
            lang={locale}
          >
            <Languages className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>{tLanguage("notTranslated", { language: languageName(locale) })}</p>
          </div>
        )}
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkCollapsible, remarkWholeCode]}
          rehypePlugins={[rehypeShikiPlugin]}
          components={{
            pre: CodeBlock,
            // A table wide enough to overflow scrolls inside its own box
            // instead of widening the page: on a phone the second is a
            // document you have to drag sideways to read a single line of.
            // Only the wrapper is added, so the table keeps the typography
            // styles it already had.
            table: ({ children }) => (
              <div className="overflow-x-auto">
                <table>{children}</table>
              </div>
            ),
            // The lists remarkCollapsible folds, such as the files that may
            // conflict in each version of the upgrading guide: closed, one
            // quiet line with a chevron, opened with a click and no
            // JavaScript. Kept low-key on purpose (CEO, 3 Dec): it is a detail
            // for whoever edited those files, not part of the version's story.
            details: ({ children }) => (
              <details className="group my-4 [&>ul]:my-2 [&>ul]:border-l [&>ul]:border-border [&>ul]:pl-6">
                {children}
              </details>
            ),
            summary: ({ children }) => (
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden [&_strong]:font-medium [&_strong]:text-inherit">
                <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-90" />
                <span>{children}</span>
              </summary>
            ),
            h2: ({ children }) => (
              <h2 id={slugify(nodeText(children))} className="scroll-mt-10">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 id={slugify(nodeText(children))} className="scroll-mt-10">
                {children}
              </h3>
            ),
            h4: ({ children }) => (
              <h4 id={slugify(nodeText(children))} className="scroll-mt-10">
                {children}
              </h4>
            ),
            // Images and videos are written for GitHub, from docs/: see
            // mapRepoMedia for the paths and DocMedia for how each kind shows.
            img: ({ src, alt, title }) => (
              <DocMedia src={mapRepoMedia(typeof src === "string" ? src : "", mediaBase)} alt={alt ?? ""} title={title} />
            ),
            // Markdown wraps an image on its own line in a paragraph, and a
            // <figure> inside a <p> is invalid HTML that React refuses to
            // hydrate. A paragraph holding only an image renders as the image.
            p: ({ node, children }) => {
              const only = node?.children.filter((c) => !(c.type === "text" && !c.value.trim()))
              if (only?.length === 1 && only[0].type === "element" && only[0].tagName === "img") {
                return <>{children}</>
              }
              return <p>{children}</p>
            },
            a: ({ href, children }) => {
              const mapped = mapHref(href ?? "")
              // A link from one guide to another keeps the reader's language;
              // a link out of the section does not, because outside the docs
              // there is nothing translated to land on.
              if (mapped.startsWith("/docs")) return <Link href={mapped}>{children}</Link>
              return mapped.startsWith("/") ? (
                <NextLink href={mapped}>{children}</NextLink>
              ) : (
                <a href={mapped} target={/^https?:/.test(mapped) ? "_blank" : undefined} rel="noreferrer">
                  {children}
                </a>
              )
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </article>
      <DocsPager slug={slug} />
      </div>

      <aside className="hidden w-52 shrink-0 xl:block">
        {/* Same treatment as the guide list on the other side: pinned under
            the header, scrolling on its own when the outline is long. */}
        <div className="sticky top-[calc(var(--header-h,4.5rem)+2rem)]">
          <OnThisPage items={toc} />
        </div>
      </aside>
    </div>
  )
}
