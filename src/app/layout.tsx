import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/sonner"
import { NavigationOverlay } from "@/components/navigation-overlay"
import { siteConfig } from "@/config/site"
import { brandOverrideCss } from "@/config/brand"
import { getLocale, getMessages } from "next-intl/server"
import { NextIntlClientProvider } from "next-intl"
import { CookieBanner } from "@/components/consent/cookie-banner"
import { isKitSite } from "@/config/kit"
import { MESSAGE_SCOPES, pickMessages } from "@/i18n/scopes"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  // Absolute base for every relative URL in the metadata: without it the
  // generated Open Graph image and canonical resolve against the request host,
  // which on a preview deployment means a share preview advertising a
  // throwaway domain.
  metadataBase: new URL(siteConfig.url),
  // `seoTitle` wins when set, so the words people search can lead the title
  // without touching the tagline that reads on the page. Unset, nothing
  // changes: the title stays "name | tagline".
  title: siteConfig.seoTitle ?? `${siteConfig.name} | ${siteConfig.tagline}`,
  description: siteConfig.description,
  // A demo deployment mirrors the site it showcases, so search engines would
  // find two near-identical sites and have to guess which one is the original.
  // Keep the demo out of the index. `noindex` is the control that actually
  // does it: robots.txt only stops the crawl, and a page that is never fetched
  // can never be de-indexed either.
  robots: process.env.DEMO_MODE === "true" ? { index: false, follow: false } : undefined,
}

// Applies the stored/system theme before first paint — inline and blocking
// on purpose, so a dark-mode visitor never sees a light flash.
const themeInit =
  "(function(){var t=localStorage.getItem('theme');if(t==='dark'||(t===null&&window.matchMedia('(prefers-color-scheme:dark)').matches)){document.documentElement.classList.add('dark')}})()"

// Same trick for the dashboard sidebar: restore the collapsed state before
// first paint (toggled by SidebarCollapseToggle, styled via the
// `sidebar-collapsed:` variant).
const sidebarInit =
  "try{if(localStorage.getItem('sidebar-collapsed')==='1')document.documentElement.classList.add('sidebar-collapsed')}catch(e){}"

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brandCss = brandOverrideCss()
  // Read from the request instead of hardcoded. This layout sits above
  // `[locale]` so it cannot take the segment as a param, but the locale is
  // already resolved when it renders. Outside the localized surface (dashboard,
  // admin, sign-in) this returns the default locale, which is correct: those
  // pages are not translated.
  const locale = await getLocale()
  return (
    // data-scroll-behavior: globals.css scrolls smoothly for the #section
    // links, and since Next 16 the router only switches that off during a
    // page change when this attribute asks it to. Without it, going from a
    // scrolled page to another animated from the old position and stopped
    // wherever the new page's height left it, often on a section.
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: `${themeInit};${sidebarInit}` }} />
        {brandCss && <style dangerouslySetInnerHTML={{ __html: brandCss }} />}
        {/* Sits at the root, not inside `[locale]`, so that client components
            in the dashboard, the admin panel and the sign-in pages can read
            translations too. Those areas are outside the locale prefix and
            always render in the default locale, but their strings still live
            in the message files rather than in the components.
            Each area has its own provider with only the strings its client
            components read; this one keeps what the root layout, the 404 and
            the sign-in pages need (src/i18n/scopes.ts). */}
        <NextIntlClientProvider messages={pickMessages(await getMessages(), MESSAGE_SCOPES.root)}>
          {children}
          {/* Inside the provider: the loader's screen-reader text is translated. */}
          <NavigationOverlay />
          {/* Renders nothing unless NEXT_PUBLIC_COOKIE_CONSENT="true" (src/lib/consent.ts).
              The policy link is decided here because KIT_SITE is server-only. */}
          <CookieBanner policyHref={isKitSite ? "/privacy#cookies" : "/cookies"} />
        </NextIntlClientProvider>
        <Toaster />
        {/* Vercel Analytics, unless this deployment says otherwise. It ships
            mounted because that is the useful default on Vercel, and it can be
            turned off without editing the layout: a kit that sends data from
            someone else's product should at least let them decline. */}
        {process.env.NEXT_PUBLIC_DISABLE_ANALYTICS !== "true" && <Analytics />}
      </body>
    </html>
  )
}
