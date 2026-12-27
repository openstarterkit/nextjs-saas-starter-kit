"use client"

import { useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import { CornerDownLeft, FileText, Hash, Search } from "lucide-react"

import { onOpenSearch } from "@/components/search/search-trigger"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { usePathname } from "@/i18n/navigation"
import { highlight, search, searchTerms, snippet, type SearchIndex, type SearchResult } from "@/lib/search"
import { cn } from "@/lib/utils"

/** One download per index for the life of the page, shared by every opening. */
const loaded = new Map<string, Promise<SearchIndex>>()

function loadIndex(name: string): Promise<SearchIndex> {
  let index = loaded.get(name)
  if (!index) {
    index = fetch(`/search-index/${name}`).then((res) => {
      if (!res.ok) throw new Error(`search index: ${res.status}`)
      return res.json()
    })
    // A failed download is forgotten, so opening the search again retries.
    index.catch(() => loaded.delete(name))
    loaded.set(name, index)
  }
  return index
}

/**
 * The search of the public site: a dialog, mounted once in the navbar and used
 * from the keyboard alone. Ctrl+K or ⌘K opens it on every page, and so does a
 * `SearchField`, which the docs and the changelog have.
 *
 * It looks where you are. On the changelog and on the blog it goes through
 * those two, everywhere else through the guides: somebody reading how to set
 * up a webhook is not looking for the release that changed it.
 */
export function SiteSearch() {
  const t = useTranslations("search")
  const locale = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  /** What had the focus, to give it back: the dialog has no trigger of its own to return to. */
  const opener = useRef<HTMLElement | null>(null)

  const updates = /^\/(changelog|blog)(\/|$)/.test(pathname)
  const name = updates ? "updates" : `docs-${locale}`

  useEffect(() => {
    const remember = () => {
      const el = document.activeElement
      if (el instanceof HTMLElement && !el.closest("[role=dialog]")) opener.current = el
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault()
        remember()
        setOpen((was) => !was)
      }
    }
    window.addEventListener("keydown", onKey)
    const off = onOpenSearch(() => {
      remember()
      setOpen(true)
    })
    return () => {
      window.removeEventListener("keydown", onKey)
      off()
    }
  }, [])

  const label = updates ? t("updates") : t("docs")
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* High on the screen and pinned there, so the field does not move as
          the list under it grows and shrinks. */}
      <DialogContent
        className="top-[10vh] max-w-xl translate-y-0 gap-0 overflow-hidden p-0"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          // Without scrolling: the page may have just moved to a section.
          opener.current?.focus({ preventScroll: true })
        }}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <DialogDescription className="sr-only">{t("hint")}</DialogDescription>
        <SearchPanel key={name} name={name} label={label} close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function SearchPanel({ name, label, close }: { name: string; label: string; close: () => void }) {
  const t = useTranslations("search")
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState<SearchIndex | "failed" | null>(null)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  useEffect(() => {
    let gone = false
    loadIndex(name).then(
      (result) => !gone && setIndex(result),
      () => !gone && setIndex("failed")
    )
    return () => {
      gone = true
    }
  }, [name])

  const ready = index && index !== "failed" ? index : null
  const terms = searchTerms(query)
  const results: SearchResult[] = !ready
    ? []
    : terms.length > 0
      ? search(ready.entries, query)
      : ready.suggested.map((entry) => ({ entry, snippet: snippet(entry.text, -1) }))

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return
    const last = results.length - 1
    const next = { ArrowDown: active === last ? 0 : active + 1, ArrowUp: active === 0 ? last : active - 1 }[e.key]
    if (next !== undefined) {
      e.preventDefault()
      setActive(next)
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" })
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault()
      listRef.current?.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click()
    }
  }

  const status =
    index === "failed"
      ? t("failed")
      : !index
        ? t("loading")
        : results.length === 0 && terms.length > 0
          ? t("empty", { query: query.trim() })
          : null

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={results.length > 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            listRef.current?.scrollTo(0, 0)
          }}
          onKeyDown={onKeyDown}
          placeholder={`${label}…`}
          // 16px on a phone: below that iOS zooms the page into the field.
          className="h-14 min-w-0 flex-1 bg-transparent pr-8 text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </div>

      <p role="status" className={status ? "px-4 py-10 text-center text-sm text-muted-foreground" : "sr-only"}>
        {status ?? (terms.length > 0 ? t("count", { count: results.length }) : "")}
      </p>

      {terms.length === 0 && results.length > 0 && (
        <p aria-hidden className="px-5 pt-4 text-xs font-medium text-muted-foreground">
          {t("suggested")}
        </p>
      )}
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        className={cn("scrollbar-quiet max-h-[min(26rem,55vh)] overflow-y-auto", results.length > 0 && "p-2")}
      >
        {results.map(({ entry, snippet: line }, i) => {
          const Icon = entry.heading ? Hash : FileText
          // The muted grey is too faint on the tint of the selected row.
          const quiet = i === active ? "text-foreground/80" : "text-muted-foreground"
          return (
            <Link
              key={entry.url}
              id={`${listId}-${i}`}
              href={entry.url}
              role="option"
              aria-selected={i === active}
              tabIndex={-1}
              prefetch={false}
              // A click that opens a new tab leaves the search where it is.
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey) close()
              }}
              onPointerMove={() => i !== active && setActive(i)}
              className={cn("flex items-start gap-3 rounded-xl px-3 py-2.5", i === active && "bg-primary/10")}
            >
              <Icon
                aria-hidden
                className={cn("mt-0.5 h-4 w-4 shrink-0", i === active ? "text-primary" : "text-muted-foreground")}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  <Marked text={entry.heading ?? entry.page} terms={terms} />
                </span>
                {entry.heading && <span className={cn("block truncate text-xs", quiet)}>{entry.page}</span>}
                {line && (
                  <span className={cn("mt-0.5 block truncate text-xs", quiet)}>
                    <Marked text={line} terms={terms} />
                  </span>
                )}
              </span>
              {i === active && <CornerDownLeft aria-hidden className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" />}
            </Link>
          )
        })}
      </div>
    </>
  )
}

function Marked({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return text
  return highlight(text, terms).map((part, i) =>
    part.hit ? (
      <mark key={i} className="rounded-sm bg-primary/20 font-semibold text-foreground">
        {part.text}
      </mark>
    ) : (
      part.text
    )
  )
}
