/**
 * The matching behind the site search. Pure and small, so it runs in the
 * browser: the index is a few hundred sections of text, and going through all
 * of them takes a couple of milliseconds. No library and no service.
 */

export type SearchEntry = {
  /** Address of the section, locale and anchor included. */
  url: string
  /** The page it belongs to. */
  page: string
  /** The heading of the section. Missing on the opening of a page. */
  heading?: string
  /** What kind of page: the group of a guide, "Changelog", "Blog". */
  kind?: string
  text: string
}

export type SearchIndex = { entries: SearchEntry[]; suggested: SearchEntry[] }

export type SearchResult = { entry: SearchEntry; snippet: string }

/** How many sections of the same page may show, so one page cannot fill the list. */
const PER_PAGE = 3

/** Lowercase and without accents, one character for one, so positions hold. */
export function fold(text: string): string {
  return Array.from(text.normalize("NFC"), (c) => {
    const plain = c.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    return plain.length === c.length ? plain : c
  }).join("")
}

export function searchTerms(query: string): string[] {
  return [...new Set(fold(query).split(/\s+/).filter(Boolean))]
}

const isWordChar = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c)

/** Where a term starts a word, or failing that where it appears at all. */
function find(text: string, term: string): { at: number; start: boolean } | null {
  let first = -1
  for (let at = text.indexOf(term); at !== -1; at = text.indexOf(term, at + 1)) {
    if (first === -1) first = at
    if (!isWordChar(text[at - 1])) return { at, start: true }
  }
  // Inside a word only from three letters up: "to" is in half the dictionary.
  return first !== -1 && term.length > 2 ? { at: first, start: false } : null
}

/**
 * The sections that contain every term, best first. A term in the heading
 * counts more than one in the page title, and both more than one in the text.
 */
export function search(entries: SearchEntry[], query: string, limit = 12): SearchResult[] {
  const terms = searchTerms(query)
  if (terms.length === 0) return []
  const phrase = terms.join(" ")

  const scored: { entry: SearchEntry; score: number; at: number }[] = []
  for (const entry of entries) {
    const page = fold(entry.page)
    const heading = fold(entry.heading ?? "")
    const text = fold(entry.text)
    let score = 0
    let at = -1
    for (const term of terms) {
      const inHeading = find(heading, term)
      const inPage = find(page, term)
      const inText = find(text, term)
      if (!inHeading && !inPage && !inText) {
        score = 0
        break
      }
      if (inHeading) score += inHeading.start ? 12 : 5
      if (inPage) score += inPage.start ? 8 : 3
      if (inText) score += inText.start ? 2 : 1
      if (inText && at === -1) at = inText.at
    }
    if (score === 0) continue
    if (terms.length > 1 && (heading.includes(phrase) || text.includes(phrase))) score += 6
    // The page itself before its sections, when its title is what was typed.
    if (!entry.heading && find(page, phrase)) score += 14
    if (page === phrase || heading === phrase) score += 10
    scored.push({ entry, score, at })
  }

  // The sort is stable, so equal scores keep the order of the index.
  scored.sort((a, b) => b.score - a.score)
  const perPage = new Map<string, number>()
  const results: SearchResult[] = []
  for (const { entry, at } of scored) {
    const page = entry.url.split("#")[0]
    const shown = perPage.get(page) ?? 0
    if (shown >= PER_PAGE) continue
    perPage.set(page, shown + 1)
    results.push({ entry, snippet: snippet(entry.text, at) })
    if (results.length === limit) break
  }
  return results
}

/** A line of text around the match, cut at whole words. */
export function snippet(text: string, at: number, length = 120): string {
  if (text.length <= length) return text
  const from = at <= 40 ? 0 : text.indexOf(" ", at - 40) + 1
  const start = from > at && at >= 0 ? at : from
  const cut = text.slice(start, start + length)
  const end = start + length >= text.length ? cut : cut.replace(/\s+\S*$/, "") + "…"
  return start > 0 ? `…${end}` : end
}

/** Splits a text into the parts that match a term and the parts that do not. */
export function highlight(text: string, terms: string[]): { text: string; hit: boolean }[] {
  const folded = fold(text)
  const hits = new Array<boolean>(text.length).fill(false)
  for (const term of terms) {
    for (let at = folded.indexOf(term); at !== -1; at = folded.indexOf(term, at + 1)) {
      if (term.length > 2 || !isWordChar(folded[at - 1])) hits.fill(true, at, at + term.length)
    }
  }
  const parts: { text: string; hit: boolean }[] = []
  for (let i = 0; i < text.length; i++) {
    const last = parts.at(-1)
    if (last && last.hit === hits[i]) last.text += text[i]
    else parts.push({ text: text[i], hit: hits[i] })
  }
  return parts
}
