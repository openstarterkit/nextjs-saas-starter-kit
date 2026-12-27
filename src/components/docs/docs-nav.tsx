"use client"

import { ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

// Sidebar of the /docs section. Client component so the current page can
// stay highlighted (same pattern as the dashboard SidebarNav).
//
// Links and pathname come from `@/i18n/navigation`, not from `next/link`: a
// reader on `/it/docs` has to stay in Italian when moving between guides, and
// the highlight has to compare `/docs/billing` against a pathname that has
// already had the prefix taken off it.
//
// A group is a native <details>: it opens without JavaScript, and only the one
// holding the current page starts open, so a long manual fits the column. The
// key carries that state, so moving to a page of another group opens it.
type NavItem = { slug: string; title: string }

export function DocsNav({ groups }: { groups: { label?: string; items: NavItem[] }[] }) {
  const t = useTranslations("docs")
  const pathname = usePathname()
  const linkClass = (active: boolean) =>
    cn(
      "block rounded-lg px-3 py-1.5 text-sm transition-colors",
      active
        ? "bg-primary/10 font-medium text-primary"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )

  return (
    <nav className="flex flex-col gap-1">
      <Link href="/docs" className={linkClass(pathname === "/docs")}>
        {t("overview")}
      </Link>
      {groups.map(({ label, items }) => {
        const links = items.map((d) => {
          const active = pathname === `/docs/${d.slug}`
          return (
            <Link
              key={d.slug}
              href={`/docs/${d.slug}`}
              aria-current={active ? "page" : undefined}
              className={linkClass(active)}
            >
              {d.title}
            </Link>
          )
        })
        if (!label) return links
        const current = items.some((d) => pathname === `/docs/${d.slug}`)
        return (
          <details key={`${label}-${current}`} open={current} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted [&::-webkit-details-marker]:hidden">
              {label}
              <ChevronRight
                aria-hidden
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
              />
            </summary>
            <div className="mb-2 ml-3 mt-1 flex flex-col gap-0.5 border-l border-border pl-2">{links}</div>
          </details>
        )
      })}
    </nav>
  )
}
