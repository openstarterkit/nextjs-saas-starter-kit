"use client"

import { useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"
import { Search } from "lucide-react"

/** Opens the search dialog, which lives once in the navbar, from anywhere. */
const OPEN_SEARCH = "open-search"

export function onOpenSearch(open: () => void): () => void {
  window.addEventListener(OPEN_SEARCH, open)
  return () => window.removeEventListener(OPEN_SEARCH, open)
}

const noop = () => () => {}

/** The shortcut as this keyboard writes it. The server cannot know, so it says Ctrl. */
function useShortcut(): string {
  return useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "Ctrl K"
  )
}

/**
 * The search as a field, on the pages that have something to look through. It
 * opens the dialog. `scope` names what is searched, `wide` writes it in full
 * where there is room: in a narrow column the field only says "Search".
 */
export function SearchField({ scope = "docs", wide = false }: { scope?: "docs" | "updates"; wide?: boolean }) {
  const t = useTranslations("search")
  const shortcut = useShortcut()
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH))}
      className="flex w-full items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
    >
      <Search aria-hidden className="h-4 w-4 shrink-0" />
      {/* Read out in full where only "Search" fits. In the text and not in an
          aria-label, which would have to repeat the shortcut on screen too. */}
      <span className="sr-only">{t(scope)}</span>
      <span aria-hidden className="truncate">
        {t(wide ? scope : "field")}
      </span>
      <kbd aria-hidden className="ml-auto hidden shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[11px] leading-none md:block">
        {shortcut}
      </kbd>
    </button>
  )
}
