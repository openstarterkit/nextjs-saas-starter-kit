import { getLocale, getTranslations } from "next-intl/server"
import { PageNeighbours } from "@/components/page-neighbours"
import { getDocPager } from "@/lib/docs"

/**
 * The end of a guide: its neighbours in the order of the sidebar, or the way
 * back to the page it belongs to.
 */
export async function DocsPager({ slug }: { slug: string }) {
  const [t, locale] = await Promise.all([getTranslations("docs"), getLocale()])
  const { parent, previous, next } = getDocPager(slug, locale)
  const back = parent ?? previous

  return (
    <PageNeighbours
      label={t("pager")}
      previous={back && { href: `/docs/${back.slug}`, hint: parent ? t("backTo") : t("previous"), title: back.title }}
      next={next && { href: `/docs/${next.slug}`, hint: t("next"), title: next.title }}
    />
  )
}
