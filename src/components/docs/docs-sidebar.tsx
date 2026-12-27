import { getLocale, getTranslations } from "next-intl/server"
import { getDocGroups } from "@/lib/docs"
import { DocsNav } from "@/components/docs/docs-nav"
import { DocsLanguageSwitch } from "@/components/docs/docs-language-switch"
import { SearchField } from "@/components/search/search-trigger"

/**
 * Left column of the documentation section: the guide list and the language
 * picker, in the language the reader asked for.
 *
 * **On a phone it goes last, and that is the whole point of `order-last`.**
 * With one column, a left sidebar becomes a header: the nine guide links, the
 * language switch and a full width button all landed above the title, so a
 * reader arriving at a guide met a screen of navigation before a word of it.
 * The DOM order is untouched, so on a wide screen the visual order still
 * matches the source, and on a phone the landmarks let assistive tech reach
 * the nav without scrolling to it.
 */
export async function DocsSidebar() {
  const [t, locale] = await Promise.all([getTranslations("docs"), getLocale()])
  const groups = getDocGroups(locale)

  return (
    <aside className="order-last border-t border-border/60 pt-8 md:order-none md:w-52 md:shrink-0 md:border-0 md:pt-0">
      {/* Pinned under the header, so the guide list stays put while the article
          moves. Only the list scrolls, in its own box: the search and the
          language stay in sight, and a long list is when they are needed.
          `--header-h` is measured by `StickyHeader`; the fallback covers the
          first paint. It stops being sticky where this column ends, which is
          what lets the footer come up over it. From 2xl the page is zoomed
          12%, and zoom scales dvh too, hence the divided height. */}
      <div className="md:sticky md:flex md:flex-col md:top-[calc(var(--header-h,4.5rem)+2rem)] md:max-h-[calc(100dvh-var(--header-h,4.5rem)-4rem)] 2xl:max-h-[calc(100dvh/1.12-var(--header-h,4.5rem)-4rem)]">
        {/* Not on a phone, where this column comes after the guide: there the
            docs layout puts the field above the page. */}
        <div className="mb-3 hidden md:block">
          <SearchField />
        </div>
        {/* Above the guide list, because it decides which list you are about
            to read rather than being an afterthought to it. Capped on a phone,
            where this column is the full width of the screen and a menu
            stretched across it reads as the page's main event. */}
        <div className="mx-auto mb-4 w-full max-w-xs border-b border-border/60 pb-4 md:max-w-none">
          <DocsLanguageSwitch />
        </div>
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("sectionLabel")}
        </p>
        <div className="scrollbar-quiet md:min-h-0 md:overflow-y-auto md:pr-2">
          <DocsNav
            groups={groups.map(({ label, docs }) => ({
              label,
              items: docs.map((d) => ({ slug: d.slug, title: d.title })),
            }))}
          />
        </div>
      </div>
    </aside>
  )
}
