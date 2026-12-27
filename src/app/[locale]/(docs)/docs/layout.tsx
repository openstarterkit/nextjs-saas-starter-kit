import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { SearchField } from "@/components/search/search-trigger"
import { StarOnGitHub } from "@/components/docs/star-on-github"
import { DocsHelp } from "@/components/docs/docs-help"

// Two-column docs shell: sticky sidebar on the left, content on the right.
// The overview and the guides share it, so moving between them does not shift
// the column.
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-8 md:px-6 lg:px-12 md:pt-14">
      <div className="flex flex-col gap-8 md:flex-row md:gap-12">
        <div className="md:hidden">
          <SearchField />
        </div>
        <DocsSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {/* Every page of the docs ends with it, the index included: it is the
          one place a reader is asked for anything. */}
      <StarOnGitHub />
      <DocsHelp />
    </div>
  )
}
