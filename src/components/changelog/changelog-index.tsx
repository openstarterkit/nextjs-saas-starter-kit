import { useTranslations } from "next-intl"
import Link from "next/link"
import { getChangelog, releasePages } from "@/lib/changelog"
import { ReleaseMarkdown } from "@/components/changelog/release-markdown"
import { ReleaseRow, ReleaseTitle } from "@/components/changelog/release-row"
import { SearchField } from "@/components/search/search-trigger"
import { OnThisPage } from "@/components/docs/on-this-page"
import { Pagination } from "@/components/ui/pagination"

/** The anchor of a release: "2.4.0" becomes "v2-4-0", stable across builds. */
const anchor = (slug: string) => `v${slug}`

/**
 * The changelog as a release timeline, rendered by /changelog and by
 * /changelog/page/N. One component so the two addresses cannot drift apart.
 *
 * Every entry is here in full, ten to a page, so reading what changed takes no
 * click. The title opens the page of that version, the address to share.
 */
export function ChangelogIndex({ page }: { page: number }) {
  const t = useTranslations("changelog")
  const { intro, releases: all } = getChangelog()
  const { items: releases, page: current, totalPages } = releasePages(all, page)

  return (
    <section className="py-24">
      {/* The docs' width and paddings (docs/[slug]/layout.tsx). */}
      <div className="mx-auto flex w-full max-w-7xl gap-10 px-4 md:px-6 lg:px-12">
        <div className="min-w-0 flex-1">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("title")}</h1>
            {intro && current === 1 && (
              <div className="prose mt-4 max-w-none text-sm prose-p:my-2">
                <ReleaseMarkdown>{intro}</ReleaseMarkdown>
              </div>
            )}
            {/* From xl it is in the right column, above the contents. */}
            <div className="mt-6 md:max-w-sm xl:hidden">
              <SearchField scope="updates" wide />
            </div>
          </div>

          <div className="mt-16 space-y-16">
            {releases.map((release) => (
              <ReleaseRow key={release.slug} id={anchor(release.slug)} release={release} latest={release === all[0]}>
                <h2 className="text-pretty text-xl font-semibold leading-snug tracking-tight">
                  <Link
                    href={`/changelog/${release.slug}`}
                    className="text-foreground transition-colors hover:text-primary"
                  >
                    <ReleaseTitle release={release} />
                  </Link>
                </h2>
                <div className="prose mt-3 max-w-none prose-headings:tracking-tight prose-h3:mt-6 prose-h3:text-base prose-code:before:content-none prose-code:after:content-none">
                  <ReleaseMarkdown>{`${release.summary}\n\n${release.details}`}</ReleaseMarkdown>
                </div>
              </ReleaseRow>
            ))}
          </div>

          <Pagination
            page={current}
            totalPages={totalPages}
            href={(n) => (n === 1 ? "/changelog" : `/changelog/page/${n}`)}
            labels={{ previous: t("newer"), next: t("older"), navigation: t("pagination"), page: t("page") }}
            className="mt-14"
          />
        </div>

        <aside className="hidden w-56 shrink-0 xl:block">
          <div className="sticky top-[calc(var(--header-h,4.5rem)+2rem)]">
            <div className="mb-6">
              <SearchField scope="updates" />
            </div>
            <OnThisPage
              items={releases.map((r) => ({
                depth: 2,
                text: /^\d/.test(r.version) ? `v${r.version}` : r.version,
                slug: anchor(r.slug),
                hint: r.title,
              }))}
            />
          </div>
        </aside>
      </div>
    </section>
  )
}
