import { routing } from "@/i18n/routing"
import { getDoc, getDocs } from "@/lib/docs"
import { docMarkdown } from "@/lib/docs-markdown"

/**
 * Every guide as Markdown, for the assistants and scripts that read the docs.
 *
 * Served at the page's address with `.md` after it, `/docs/billing.md` and
 * `/it/docs/billing.md`: the proxy sends those here, because a route cannot
 * sit next to the page of the same name. Written at build time like the pages.
 */
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => getDocs().map(({ slug }) => ({ locale, slug })))
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  const doc = getDoc(slug, locale)
  if (!doc) return new Response("Not found", { status: 404 })
  return new Response(docMarkdown(doc, locale), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      // The same text as the page, which is the one to show in a result.
      "x-robots-tag": "noindex",
    },
  })
}
