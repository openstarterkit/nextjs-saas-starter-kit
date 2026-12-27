import { ArrowLeft, ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

export type Neighbour = { href: string; hint: string; title: string }

/**
 * The end of a page that belongs to a sequence: the one before and the one
 * after, each named so the reader knows where the click goes. The guides and
 * the releases both close with it.
 *
 * On a phone "next" comes first, since it is what somebody who reached the end
 * is most likely looking for. The order in the DOM stays previous then next.
 */
export function PageNeighbours({
  label,
  previous,
  next,
  className,
}: {
  label: string
  previous?: Neighbour
  next?: Neighbour
  className?: string
}) {
  if (!previous && !next) return null

  const card =
    "group flex flex-col gap-1 rounded-2xl border border-border bg-card px-5 py-4 transition-colors hover:border-primary/40 focus-visible:border-primary"
  const hint = "flex items-center gap-1.5 text-xs text-muted-foreground"
  const title = "font-medium text-foreground transition-colors group-hover:text-primary"

  return (
    <nav aria-label={label} className={cn("mt-14 grid gap-4 border-t border-border/60 pt-8 sm:grid-cols-2", className)}>
      {previous && (
        <Link href={previous.href} className={cn(card, "order-last sm:order-none")}>
          <span className={hint}>
            <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
            {previous.hint}
          </span>
          <span className={cn(title, "line-clamp-2")}>{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={cn(card, "items-end sm:col-start-2")}>
          <span className={hint}>
            {next.hint}
            <ArrowRight aria-hidden className="h-3.5 w-3.5" />
          </span>
          {/* A short title sits on the right; one that wraps reads from the left,
              because Chrome drops the ellipsis of clamped text aligned right. */}
          <span className={cn(title, "line-clamp-2 text-left")}>{next.title}</span>
        </Link>
      )}
    </nav>
  )
}
