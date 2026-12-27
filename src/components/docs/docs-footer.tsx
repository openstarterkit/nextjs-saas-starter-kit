import Link from "next/link"
import { useTranslations } from "next-intl"
import { CookieSettingsLink } from "@/components/consent/cookie-settings-link"
import { PoweredBy } from "@/components/powered-by"
import { isKitSite } from "@/config/kit"
import { siteConfig } from "@/config/site"

/**
 * The footer of the documentation: one line, where the rest of the site has
 * the full one. Somebody at the end of a guide has the next page, the star and
 * the way to ask above it, and the menu at the top for everything else.
 *
 * What stays is what has to be reachable from every page: the legal pages and
 * the cookie settings.
 */
export function DocsFooter() {
  const t = useTranslations("footer")
  const link = "transition-colors hover:text-foreground"
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-x-8 gap-y-4 px-4 py-5 text-center text-xs text-muted-foreground md:px-6 lg:flex-row lg:px-12">
        <p>
          {t("copyright", { year: new Date().getFullYear(), site: siteConfig.name })}{" "}
          <Link href="/changelog" className={link}>
            v{siteConfig.version}
          </Link>
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:ml-auto">
          <li><Link href="/privacy" className={link}>{t("privacy")}</Link></li>
          {/* The same choice as the full footer: the kit's own site has no
              terms, and its cookie disclosure is in the privacy policy. */}
          {!isKitSite && <li><Link href="/terms" className={link}>{t("terms")}</Link></li>}
          <li><Link href={isKitSite ? "/privacy#cookies" : "/cookies"} className={link}>{t("cookies")}</Link></li>
          <CookieSettingsLink label={t("cookieSettings")} />
        </ul>
        <PoweredBy />
      </div>
    </footer>
  )
}
