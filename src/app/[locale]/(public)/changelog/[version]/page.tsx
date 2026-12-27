import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { ReleaseMarkdown } from "@/components/changelog/release-markdown"
import { ReleaseRow, ReleaseTitle } from "@/components/changelog/release-row"
import { SearchField } from "@/components/search/search-trigger"
import { OnThisPage } from "@/components/docs/on-this-page"
import { PageNeighbours } from "@/components/page-neighbours"
import { siteConfig } from "@/config/site"
import { getChangelog, getRelease, releaseDescription } from "@/lib/changelog"
import { getUpgradeNotes } from "@/lib/docs"
import { pageMetadata } from "@/lib/metadata"
import { extractToc } from "@/lib/toc"
import { cn } from "@/lib/utils"

// One page per release, so a version can be linked, shared and found by what
// it changed instead of being a paragraph halfway down the list.
export const dynamicParams = false

export function generateStaticParams() {
  return getChangelog().releases.map((release) => ({ version: release.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ version: string }> }): Promise<Metadata> {
  const found = getRelease((await params).version)
  if (!found) return {}
  const { release } = found
  return pageMetadata({
    title: `${siteConfig.name} ${release.version}: ${release.title}`,
    description: releaseDescription(release),
    path: `/changelog/${release.slug}`,
    type: "article",
  })
}

export default async function ReleasePage({ params }: { params: Promise<{ version: string }> }) {
  const found = getRelease((await params).version)
  if (!found) notFound()
  const { release, older, newer } = found
  const t = await getTranslations("changelog")
  const upgrade = getUpgradeNotes(release.version)
  const outline = extractToc(release.details).filter((item) => item.depth === 3)

  return (
    <section className="py-24">
      <div className="mx-auto flex w-full max-w-7xl gap-10 px-4 md:px-6 lg:px-12">
        <div className="min-w-0 flex-1">
          <Link
            href="/changelog"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            {t("title")}
          </Link>

          <div className="mt-8">
            <ReleaseRow release={release} latest={!newer}>
              <h1 className="text-pretty text-2xl font-bold tracking-tight text-foreground sm:text-3xl sm:leading-tight">
                <ReleaseTitle release={release} />
              </h1>

              <article className="prose mt-6 max-w-none prose-headings:tracking-tight prose-h2:mt-10 prose-h2:text-xl prose-code:before:content-none prose-code:after:content-none">
                <ReleaseMarkdown ownPage>{`${release.summary}\n\n${release.details}`}</ReleaseMarkdown>
              </article>

              {upgrade && (
                <Link
                  href={upgrade}
                  className="group mt-10 flex items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 px-5 py-4 transition-colors hover:border-primary/40"
                >
                  <span>
                    <span className="block font-medium text-foreground">{t("upgradeTitle", { version: release.version })}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{t("upgradeBody")}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}

              {/* Inside the row, so it lines up with the text and not with the
                  version. No rule above it: it closes the page with the card on
                  upgrading, as one group. */}
              <PageNeighbours
                label={t("pager")}
                className={cn("border-t-0 pt-0", upgrade ? "mt-4" : "mt-10")}
                previous={older && { href: `/changelog/${older.slug}`, hint: older.version, title: older.title }}
                next={newer && { href: `/changelog/${newer.slug}`, hint: newer.version, title: newer.title }}
              />
            </ReleaseRow>
          </div>
        </div>

        <aside className="hidden w-56 shrink-0 xl:block">
          <div className="sticky top-[calc(var(--header-h,4.5rem)+2rem)]">
            <div className="mb-6">
              <SearchField scope="updates" />
            </div>
            <OnThisPage items={outline.map((item) => ({ ...item, depth: 2 }))} />
          </div>
        </aside>
      </div>
    </section>
  )
}
