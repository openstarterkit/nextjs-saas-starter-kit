import type { Metadata } from "next"

import { ChangelogIndex } from "@/components/changelog/changelog-index"
import { siteConfig } from "@/config/site"
import { pageMetadata } from "@/lib/metadata"

export const metadata: Metadata = pageMetadata({
  title: `Changelog | ${siteConfig.name}`,
  description: `Every ${siteConfig.name} release: new features, changes and fixes.`,
  path: "/changelog",
})

export default function ChangelogPage() {
  return <ChangelogIndex page={1} />
}
