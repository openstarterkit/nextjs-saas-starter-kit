import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

describe.each([
  ["the kit's site", "true"],
  ["a clone", ""],
])("the guides as Markdown on %s", (_, kitSite) => {
  let docs: typeof import("@/lib/docs")
  let markdown: typeof import("@/lib/docs-markdown")
  let site: string

  beforeAll(async () => {
    vi.stubEnv("KIT_SITE", kitSite)
    vi.resetModules()
    docs = await import("@/lib/docs")
    markdown = await import("@/lib/docs-markdown")
    site = (await import("@/config/site")).siteConfig.url
  })

  afterAll(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  const each = (check: (text: string, locale: string, slug: string) => void) => {
    for (const locale of ["en", "it"]) {
      for (const doc of docs.getDocs(locale)) check(markdown.docMarkdown(doc, locale), locale, doc.slug)
    }
  }

  it("opens every guide with its title, without the frontmatter", () => {
    each((text, _locale, slug) => expect(text, slug).toMatch(/^# \S/))
  })

  // Downloaded on its own, the file has no folder for a relative link to start from.
  it("leaves no relative link outside the code", () => {
    each((text, _locale, slug) => {
      const prose = text.replace(/^\s*```[\s\S]*?^\s*```/gm, "")
      const hrefs = [...prose.matchAll(/\]\(([^)\s]+)/g)].map((m) => m[1])
      for (const href of hrefs) expect(href, slug).toMatch(/^(https?:|mailto:|#)/)
    })
  })

  it("sends a link to another guide to its Markdown, in the same language", () => {
    each((text, locale, slug) => {
      const base = `${site}${locale === "it" ? "/it" : ""}/docs/`
      for (const [, href] of text.matchAll(/\]\((http[^)\s]+)/g)) {
        if (!href.startsWith(`${site}/`) || !href.includes("/docs/")) continue
        expect(href.startsWith(base), `${slug}: ${href}`).toBe(true)
        const target = href.slice(base.length).split("#")[0]
        expect(target, slug).toMatch(/\.md$/)
        expect(docs.getDoc(target.replace(/\.md$/, "")), `${slug}: ${href}`).toBeDefined()
      }
    })
  })

  it("keeps the code as written", () => {
    const blocks = (s: string) => s.replace(/\r/g, "").match(/^```[\s\S]*?^```/gm)
    each((text, locale, slug) => {
      expect(blocks(text)).toEqual(blocks(docs.getDocContent(docs.getDoc(slug, locale)!)))
    })
  })
})
