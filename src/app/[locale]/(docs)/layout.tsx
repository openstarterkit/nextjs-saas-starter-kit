import { Navbar } from "@/components/landing/navbar"
import { DocsFooter } from "@/components/docs/docs-footer"
import { BackToTop } from "@/components/landing/back-to-top"
import { DemoBanner } from "@/components/landing/demo-banner"
import { StickyHeader } from "@/components/landing/sticky-header"

/**
 * Shell of the documentation, the overview and the guides alike.
 *
 * The `(public)` one with a footer of one line in place of the full one: that
 * is the only reason the docs have a group of their own.
 *
 * The 12% zoom from 2xl up is the same too. Without it, opening a guide from
 * the home shrank the whole page, menu included, as if the browser had zoomed
 * out.
 */
export default function DocsRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col 2xl:min-h-[calc(100vh/1.12)] 2xl:[zoom:1.12]">
      <StickyHeader>
        <DemoBanner />
        <Navbar />
      </StickyHeader>
      <main className="flex-1">{children}</main>
      <DocsFooter />
      <BackToTop />
    </div>
  )
}
