import { getCurrentUser } from "@/lib/auth"
import { currentPlanName } from "@/lib/billing"
import { getMessages, getTranslations } from "next-intl/server"
import { NextIntlClientProvider } from "next-intl"
import { MESSAGE_SCOPES, pickMessages } from "@/i18n/scopes"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { UserMenu } from "@/components/dashboard/user-menu"
import { Logo } from "@/components/logo"
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar"
import { SidebarNav } from "@/components/dashboard/sidebar-nav"
import { SidebarCollapseToggle } from "@/components/dashboard/sidebar-collapse-toggle"
import { HeaderBreadcrumbs } from "@/components/dashboard/header-breadcrumbs"
import { Shield } from "lucide-react"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  const t = await getTranslations("admin")
  if (!user) redirect("/login")
  if (user.role !== "ADMIN") redirect("/dashboard")
  const plan = await currentPlanName(user.id)

  return (
    // Only the strings this area's client components read (src/i18n/scopes.ts).
    <NextIntlClientProvider messages={pickMessages(await getMessages(), MESSAGE_SCOPES.admin)}>
      <div className="flex min-h-screen bg-muted/20">
        <aside className="sticky top-0 hidden h-screen w-60 flex-col border-r border-border bg-background transition-[width] duration-200 sm:flex sidebar-collapsed:w-16">
          <div className="flex h-16 items-center border-b border-border px-5 sidebar-collapsed:justify-center sidebar-collapsed:px-0">
            <Link href="/" className="flex items-center gap-2 font-bold text-foreground">
              <Logo animated wordmarkClassName="sidebar-collapsed:hidden" />
            </Link>
          </div>
          <SidebarNav variant="admin" />
          {/* Who you are, at the foot of the sidebar, as in the Vercel dashboard:
              Settings, Billing and Log out open upwards from here. */}
          <div className="border-t border-border px-3 py-2">
            <UserMenu name={user.name} email={user.email} image={user.image} plan={plan} />
          </div>
        </aside>

        {/* min-w-0: without it this flex item keeps `min-width: auto`, so any wide
            child (a table) inflates the whole column past the viewport instead of
            scrolling inside its own container. */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarCollapseToggle />
              <HeaderBreadcrumbs menu="admin" accent icon={<Shield className="h-4 w-4" />} base={{ name: t("badge"), href: "/admin" }} labels={{ users: t("usersTitle"), waitlist: t("waitlistTitle") }} />
            </div>
            <div className="flex items-center gap-1 sm:hidden">
              {/* Below 640px the sidebar itself, over the whole screen. */}
              <MobileSidebar logo={<Logo animated wordmarkClassName="text-base font-bold text-foreground" />}>
                <SidebarNav variant="admin" />
                <div className="border-t border-border px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                  <UserMenu name={user.name} email={user.email} image={user.image} plan={plan} />
                </div>
              </MobileSidebar>
              <Logo animated wordmarkClassName="text-base font-bold text-foreground" />
            </div>
            <div className="flex items-center gap-3 ml-auto">
              <ThemeToggle />
            </div>
          </header>
          {/* Same container as the public pages and the dashboard, so the two consoles match. */}
          {/* Wider than the dashboard on purpose, and it is not an oversight that
              the two differ: this panel is built around a five column table with
              pagination, which gains from the room, while the dashboard shows
              cards, which gain from the air. Same sidebar, different content,
              different measure. */}
          <main className="mx-auto w-full max-w-6xl flex-1 p-6">{children}</main>
        </div>
      </div>
    </NextIntlClientProvider>
  )
}
