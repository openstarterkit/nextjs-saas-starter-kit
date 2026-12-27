import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { search, type SearchIndex } from "@/lib/search"

/**
 * The real indexes, on the kit's own site and on a clone: they are built from
 * different folders, and both are what a visitor downloads.
 */
describe.each([
  ["the kit's site", "true"],
  ["a clone", ""],
])("the search index of %s", (_, kitSite) => {
  let indexes: Record<string, SearchIndex>
  let docs: typeof import("@/lib/docs")

  beforeAll(async () => {
    vi.stubEnv("KIT_SITE", kitSite)
    vi.resetModules()
    docs = await import("@/lib/docs")
    const { buildSearchIndex, searchIndexNames } = await import("@/lib/search-index")
    indexes = Object.fromEntries(searchIndexNames().map((name) => [name, buildSearchIndex(name)!]))
    expect(buildSearchIndex("docs-xx")).toBeUndefined()
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  // Private guides may live in a folder beside the public ones. What is not
  // listed at /docs must not be found by searching either.
  it("holds only the public pages", () => {
    for (const [name, locale] of [["docs-en", "en"], ["docs-it", "it"]] as const) {
      const prefix = locale === "en" ? "" : `/${locale}`
      const pages = new Set(indexes[name].entries.map((e) => e.url.split("#")[0]))
      expect(pages).toEqual(new Set(docs.getDocs(locale).map((d) => `${prefix}/docs/${d.slug}`)))
    }
    for (const e of indexes.updates.entries) expect(e.url).toMatch(/^\/(changelog|blog)\/[^/]+$/)
  })

  it("points every section at an anchor the page has", () => {
    for (const locale of ["en", "it"]) {
      for (const e of indexes[`docs-${locale}`].entries) {
        const [page, hash] = e.url.split("#")
        if (!hash) continue
        const doc = docs.getDoc(page.split("/").pop()!, locale)!
        const anchors = docs.extractToc(docs.getDocContent(doc)).map((item) => item.slug)
        expect(anchors, e.url).toContain(hash)
      }
    }
  })

  it("suggests pages before anything is typed", () => {
    for (const { suggested } of Object.values(indexes)) {
      expect(suggested.length).toBeGreaterThan(2)
      expect(suggested.length).toBeLessThanOrEqual(8)
    }
  })

  it("carries words, not Markdown", () => {
    for (const { entries } of Object.values(indexes)) {
      for (const e of entries) expect(e.text, e.url).not.toMatch(/\*\*|\]\(|^#{1,6} |```/)
    }
  })
})

describe("looking for what people look for", () => {
  let find: (name: string, query: string) => string[]

  beforeAll(async () => {
    vi.stubEnv("KIT_SITE", "true")
    vi.resetModules()
    const { buildSearchIndex } = await import("@/lib/search-index")
    find = (name, query) => search(buildSearchIndex(name)!.entries, query).map((r) => r.entry.url)
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it.each([
    ["docs-en", "webhook", "/docs/stripe-webhooks"],
    ["docs-en", "google", "/docs/oauth-providers#google-and-github"],
    ["docs-en", "docker", "/docs/self-hosting"],
    ["docs-en", "DATABASE_URL", "/docs/configuration#database"],
    ["docs-en", "smtp", "/docs/email-providers#example-smtp-with-nodemailer"],
    ["docs-it", "verifica in due passaggi", "/it/docs/two-factor"],
    ["docs-it", "perche", "/it/docs/i18n#cosa-non-localizzato-e-perch"],
    ["updates", "2.9.0", "/changelog/2-9-0"],
  ])("in %s, %s finds its page among the first three", (name, query, url) => {
    expect(find(name, query).slice(0, 3)).toContain(url)
  })
})
