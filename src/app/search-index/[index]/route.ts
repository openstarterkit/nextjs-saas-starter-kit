import { buildSearchIndex, searchIndexNames } from "@/lib/search-index"

/**
 * The text the site search looks through, as a file built with the site and
 * fetched only when somebody opens the search. The pages carry none of it.
 */
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return searchIndexNames().map((index) => ({ index }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ index: string }> }) {
  const index = buildSearchIndex((await params).index)
  if (!index) return new Response("Not found", { status: 404 })
  // Not a page: a search engine that finds the file has nothing to show for it.
  return Response.json(index, { headers: { "x-robots-tag": "noindex" } })
}
