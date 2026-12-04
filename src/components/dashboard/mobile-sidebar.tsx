"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Menu, X } from "lucide-react"

/**
 * The sidebar, on a phone: below 640px the hamburger opens it over the whole
 * screen. From 640px up the sidebar itself is on screen, collapsed to its
 * icons up to 700px (the `sidebar-collapsed:` variant in globals.css), so the
 * same breakpoint is used by the dashboard and admin layouts.
 *
 * The layout hands in the parts, the same components the sidebar renders: the
 * entries, and at the foot the row with your name, whose menu opens upwards as
 * it does on a large screen. While that menu is open, the panel behind it
 * blurs, so the menu is the one thing to read.
 *
 * It closes on the way out: a link followed, or the X where the hamburger was.
 * `closeOn` adds window events that should close it too, for actions started
 * from a menu inside it that open something of their own.
 */
export function MobileSidebar({
  logo,
  children,
  closeOn = [],
}: {
  logo: React.ReactNode
  children: React.ReactNode
  closeOn?: readonly string[]
}) {
  const t = useTranslations("dashboard.nav")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const close = () => setOpen(false)
    for (const name of closeOn) window.addEventListener(name, close)
    return () => {
      for (const name of closeOn) window.removeEventListener(name, close)
    }
  }, [closeOn])

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          aria-label={t("openNavigation")}
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:hidden"
        >
          <Menu size={24} />
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onClickCapture={(event) => {
            if ((event.target as Element).closest("a[href]")) setOpen(false)
          }}
          className="fixed inset-0 z-50 flex flex-col bg-background data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:hidden"
        >
          <DialogPrimitive.Title className="sr-only">{t("menu")}</DialogPrimitive.Title>
          {/* The same row as the page's header, the X in the hamburger's place. */}
          <div className="flex h-16 shrink-0 items-center gap-1 border-b border-border px-4">
            <DialogPrimitive.Close
              aria-label={t("closeNavigation")}
              className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X size={24} />
            </DialogPrimitive.Close>
            {logo}
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
          {/* The veil behind the account menu. The menu is in a portal after
              this panel, so it stays sharp above it. */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 bg-background/40 opacity-0 backdrop-blur-sm transition-opacity duration-200 [body:has([role=menu][data-state=open])_&]:opacity-100"
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
