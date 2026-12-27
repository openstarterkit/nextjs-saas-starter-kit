import type { Metadata } from "next"

import { ChangelogIndex } from "@/components/changelog/changelog-index"
import { getChangelog, releasePages } from "@/lib/changelog"
import { siteConfig } from "@/config/site"
import { pageMetadata } from "@/lib/metadata"

// Pages two and up, prerendered. Page 1 lives at the bare /changelog, so the
// same list never answers at two addresses, and any other number is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  const { totalPages } = releasePages(getChangelog().releases, 1)
  return Array.from({ length: totalPages - 1 }, (_, i) => ({ page: String(i + 2) }))
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params
  return pageMetadata({
    title: `Changelog, page ${page} | ${siteConfig.name}`,
    description: `Every ${siteConfig.name} release: new features, changes and fixes.`,
    path: `/changelog/page/${page}`,
  })
}

export default async function ChangelogPagedPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  return <ChangelogIndex page={Number(page)} />
}
