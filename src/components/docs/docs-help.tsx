import { getTranslations } from "next-intl/server"
import { HelpCircle } from "lucide-react"
import { ContactDialog } from "@/components/landing/contact-dialog"
import { siteConfig } from "@/config/site"

/**
 * The line that closes every docs page, the overview included: where to ask
 * when the guide was not enough. One component for both docs layouts, so the
 * index and the guides cannot drift apart.
 *
 * The community comes first when there is one, because an answer there helps
 * the next reader too; it hides when NEXT_PUBLIC_DISCORD_URL is unset.
 */
export async function DocsHelp() {
  const t = await getTranslations("docs")
  const link =
    "text-foreground underline underline-offset-4 hover:text-primary transition-colors font-medium"

  return (
    <div className="mt-16 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
      <HelpCircle className="h-4 w-4 text-primary" />
      <span>
        {t("needHelp")}{" "}
        {siteConfig.links.discord && (
          <>
            <a href={siteConfig.links.discord} target="_blank" rel="noopener noreferrer" className={link}>
              {t("askOnDiscord")}
            </a>{" "}
            {t("orWord")}{" "}
          </>
        )}
        <ContactDialog
          trigger={
            <button type="button" className={`${link} cursor-pointer`}>
              {t("contactSupport")}
            </button>
          }
        />
      </span>
    </div>
  )
}
