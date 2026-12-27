import {
  ArrowUpCircle,
  BookOpen,
  CloudUpload,
  CreditCard,
  KeyRound,
  Languages,
  PenLine,
  Rocket,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { getDocGroups } from "@/lib/docs"
import { cn } from "@/lib/utils"

/**
 * The body of the /docs overview.
 *
 * One card per group, saying what it covers and opening its first page: the
 * sidebar next to it already lists every page, and opens on the group the
 * reader lands in. Pages without a group keep a card each.
 */

/** By the first page of the group; any other group gets the open book. */
const ICONS: Record<string, LucideIcon> = {
  "getting-started": Rocket,
  configuration: SlidersHorizontal,
  authentication: KeyRound,
  billing: CreditCard,
  blog: PenLine,
  i18n: Languages,
  deployment: CloudUpload,
  upgrading: ArrowUpCircle,
}

export function DocsIndex({ locale }: { locale: string }) {
  const groups = getDocGroups(locale)
  // Four in a row only where the column is wide enough to read them, and only
  // for groups: a handful of bare pages would leave the row half empty.
  const grouped = groups.some((group) => group.label)
  return (
    <div className={cn("mt-10 grid gap-4 sm:auto-rows-fr sm:grid-cols-2", grouped && "xl:grid-cols-4")}>
      {groups.flatMap(({ label, docs }) =>
        label
          ? [
              <Card
                key={label}
                slug={docs[0].slug}
                title={label}
                description={docs[0].groupDescription ?? docs[0].description}
                icon={ICONS[docs[0].slug] ?? BookOpen}
              />,
            ]
          : docs.map((doc) => <Card key={doc.slug} slug={doc.slug} title={doc.title} description={doc.description} />)
      )}
    </div>
  )
}

function Card({
  slug,
  title,
  description,
  icon: Icon,
}: {
  slug: string
  title: string
  description: string
  icon?: LucideIcon
}) {
  return (
    <Link
      href={`/docs/${slug}`}
      className="group rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft"
    >
      <h2 className="flex items-center gap-3 font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary xl:flex-col xl:items-start">
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon aria-hidden className="h-[18px] w-[18px]" />
          </span>
        )}
        {title}
      </h2>
      <p className={cn("text-pretty text-sm text-muted-foreground", Icon ? "mt-3 xl:mt-2" : "mt-1")}>{description}</p>
    </Link>
  )
}
