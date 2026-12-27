import { useTranslations } from "next-intl"
import { Badge } from "@/components/ui/badge"
import type { ChangelogRelease } from "@/lib/changelog"

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  })
}

/** The title of a release with its emoji, which is decoration: it is not read out. */
export function ReleaseTitle({ release }: { release: ChangelogRelease }) {
  return (
    <>
      {release.icon && <span aria-hidden>{release.icon} </span>}
      {release.title}
    </>
  )
}

/**
 * A release on the timeline, in the list and on its own page: the version and
 * the date on the left, what it says on the right of the rail.
 *
 * The left side is pinned while the text scrolls, so the version stays in
 * sight for as long as you are reading about it.
 */
export function ReleaseRow({
  release,
  latest,
  id,
  children,
}: {
  release: ChangelogRelease
  latest: boolean
  id?: string
  children: React.ReactNode
}) {
  const t = useTranslations("changelog")
  return (
    <div id={id} className="scroll-mt-24 grid grid-cols-1 gap-x-10 gap-y-4 md:grid-cols-[190px_minmax(0,1fr)]">
      {/* Below the header, also when the demo banner makes it taller. */}
      <div className="md:sticky md:top-[calc(var(--header-h,4.5rem)+2rem)] md:self-start">
        <div className="flex items-center gap-2.5">
          <span className="inline-block rounded-full px-4 py-1.5 text-lg font-bold tracking-tight text-primary-foreground shadow-soft [background-image:var(--gradient-brand)]">
            {/^\d/.test(release.version) ? `v${release.version}` : release.version}
          </span>
          {latest && <Badge variant="secondary">{t("latest")}</Badge>}
        </div>
        <p className="mt-2.5 text-sm text-muted-foreground">
          {release.date ? <time dateTime={release.date}>{formatDate(release.date)}</time> : t("unreleased")}
        </p>
      </div>

      <div className="relative min-w-0 border-l border-border pb-2 pl-8 md:pl-10">
        {latest ? (
          // The latest release is the live one: green, the colour of "running
          // now", with a slow ring, so it reads apart from the brand blue of
          // the others. No ring for people who asked for reduced motion.
          <span className="absolute -left-[10px] top-[5px] rounded-full bg-background p-1">
            <span className="block h-3 w-3 rounded-full bg-emerald-500 motion-safe:animate-live-ring" />
          </span>
        ) : (
          <span className="absolute -left-[5px] top-2.5 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background)]" />
        )}
        {children}
      </div>
    </div>
  )
}
