import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { StarOnGitHub } from "@/components/docs/star-on-github"
import { DocsHelp } from "@/components/docs/docs-help"

// Two-column docs shell: sticky sidebar on the left, rendered guide on the right.
// Same paddings as the index in `(public)/docs/layout.tsx`, so moving between
// the two does not shift the column.
export default function DocsSlugLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-10 md:px-6 lg:px-12 md:pt-14">
      <div className="flex flex-col gap-8 md:flex-row md:gap-12">
        <DocsSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>

      <StarOnGitHub />
      <DocsHelp />
      {/* The attribution badge used to sit here as well. It is in the footer
          this layout now has, and two of them on one page is one too many. */}
    </div>
  )
}
