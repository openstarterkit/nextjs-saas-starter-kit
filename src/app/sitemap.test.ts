import { describe, it, expect } from "vitest"
import sitemap from "@/app/sitemap"
import { getChangelog, latestReleaseDate } from "@/lib/changelog"
import { siteConfig } from "@/config/site"

// Runs against the real content on disk: the point is that the pages which
// change with a release say so, whatever the changelog currently holds.
const entries = sitemap()
const byPath = (p: string) => entries.find((e) => e.url === `${siteConfig.url}${p}`)
const released = latestReleaseDate(getChangelog())

describe("sitemap lastModified", () => {
  it("has a release date to work with", () => {
    expect(released).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  // Without this the changelog, which changes at every release, looked to a
  // crawler exactly like a page untouched for months.
  it.each(["/", "/pricing", "/docs", "/changelog"])("dates %s with the newest release", (p) => {
    expect(byPath(p)?.lastModified).toEqual(new Date(`${released}T00:00:00Z`))
  })

  it("dates every docs page with the newest release", () => {
    const docs = entries.filter((e) => /\/docs\/[^/]+$/.test(e.url))
    expect(docs.length).toBeGreaterThan(0)
    for (const d of docs) expect(d.lastModified).toEqual(new Date(`${released}T00:00:00Z`))
  })

  it("lists every dated release at its own address, with its own date", () => {
    const dated = getChangelog().releases.filter((r) => r.date)
    expect(dated.length).toBeGreaterThan(1)
    for (const r of dated) {
      expect(byPath(`/changelog/${r.slug}`)?.lastModified).toEqual(new Date(`${r.date}T00:00:00Z`))
    }
  })

  it("leaves the privacy page without a date it could not back up", () => {
    expect(byPath("/privacy")?.lastModified).toBeUndefined()
  })
})
