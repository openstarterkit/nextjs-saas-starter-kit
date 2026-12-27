import { describe, it, expect, vi, beforeEach } from "vitest"

// The parser reads one file at module scope; the mock lets us feed it a
// changelog we control instead of asserting against the real one, which
// changes at every release.
const readFileSync = vi.fn()
vi.mock("node:fs", () => ({ default: { readFileSync: (...args: unknown[]) => readFileSync(...args) } }))

const { getChangelog, getRelease, latestReleaseDate, releaseDescription } = await import("@/lib/changelog")

const CHANGELOG = `# Changelog

All notable changes to this project are documented here.

---

## [Unreleased]

### Added
- Something in progress

## [1.3.0] - 2026-07-24

### Added
- Waitlist with double opt-in

### Fixed
- Sitemap no longer lists private routes

## [1.2.0] - 2026-07-16

### Changed
- Reworked the pricing page

[1.3.0]: https://github.com/example/repo/releases/tag/v1.3.0
[1.2.0]: https://github.com/example/repo/releases/tag/v1.2.0
`

describe("getChangelog", () => {
  beforeEach(() => {
    readFileSync.mockReset()
    readFileSync.mockReturnValue(CHANGELOG)
  })

  it("splits every release section, newest first", () => {
    const { releases } = getChangelog()
    expect(releases.map((r) => r.version)).toEqual(["Unreleased", "1.3.0", "1.2.0"])
  })

  it("reads the date from the heading, and null when there is none", () => {
    const { releases } = getChangelog()
    expect(releases[0].date).toBeNull()
    expect(releases[1].date).toBe("2026-07-24")
  })

  it("keeps each release body within its own section", () => {
    const { releases } = getChangelog()
    expect(releases[1].body).toContain("Waitlist with double opt-in")
    expect(releases[1].body).toContain("Sitemap no longer lists private routes")
    // The next release's content must not bleed into this one.
    expect(releases[1].body).not.toContain("Reworked the pricing page")
  })

  // The regression this guards: link-reference definitions are invisible in
  // rendered Markdown but would show up as stray text at the end of the last
  // release if they were not stripped first.
  it("strips the trailing link references", () => {
    const { releases } = getChangelog()
    const last = releases[releases.length - 1]
    expect(last.body).not.toContain("https://github.com")
    expect(last.body).toBe("### Changed\n- Reworked the pricing page")
  })

  it("returns the intro without the H1, which the page renders itself", () => {
    const { intro } = getChangelog()
    expect(intro).toBe("All notable changes to this project are documented here.")
  })

  it("handles a file with no releases yet", () => {
    readFileSync.mockReturnValue("# Changelog\n\nNothing released so far.\n")
    const { intro, releases } = getChangelog()
    expect(releases).toEqual([])
    expect(intro).toBe("Nothing released so far.")
  })
})

describe("a release on a page of its own", () => {
  const OPENING = `# Changelog

## [1.3.0] - 2026-07-24

📁 **Projects, with \`archive\`.** Archiving, and a [faster dashboard](./docs/x.md).

### Added
- **Archive a project**

## [1.2.0] - 2026-07-16

**No emoji here.**

## [1.1.0] - 2026-07-10

### Changed
- **Bold, but in a list**

## [1.0.0-rc.1] - 2026-07-01

🎉 **First.** Hello.
`
  beforeEach(() => {
    readFileSync.mockReturnValue(OPENING)
  })

  it("takes the title from the bold sentence, and the rest as the summary", () => {
    const [release] = getChangelog().releases
    expect(release.title).toBe("Projects, with archive")
    expect(release.summary).toBe("Archiving, and a [faster dashboard](./docs/x.md).")
    expect(release.details).toBe("### Added\n- **Archive a project**")
  })

  it("keeps the emoji apart from the title, when there is one", () => {
    const [first, second] = getChangelog().releases
    expect(first.icon).toMatch(/^\p{Extended_Pictographic}/u)
    expect(first.title).not.toContain(first.icon)
    expect(second.icon).toBeUndefined()
  })

  it("accepts an opening with no emoji and nothing after it", () => {
    expect(getChangelog().releases[1]).toMatchObject({ title: "No emoji here", summary: "", details: "" })
  })

  // The entry must keep its whole text when it has no opening sentence.
  it("falls back to the version, without losing the body", () => {
    expect(getChangelog().releases[2]).toMatchObject({
      title: "Version 1.1.0",
      details: "### Changed\n- **Bold, but in a list**",
    })
  })

  it("finds a release by its address, with its neighbours", () => {
    const found = getRelease("1-2-0")
    expect(found?.release.version).toBe("1.2.0")
    expect([found?.older?.version, found?.newer?.version]).toEqual(["1.1.0", "1.3.0"])
    expect(getRelease("1-3-0")?.newer).toBeUndefined()
    expect(getRelease("1-0-0-rc-1")?.older).toBeUndefined()
    expect(getRelease("9-9-9")).toBeUndefined()
  })

  it("describes a release in plain text, cut at a whole word", () => {
    const [release, bare] = getChangelog().releases
    expect(releaseDescription(release)).toBe("Archiving, and a faster dashboard.")
    expect(releaseDescription(release, 24)).toBe("Archiving, and a faster…")
    expect(releaseDescription(bare)).toBe("No emoji here")
  })
})

describe("latestReleaseDate", () => {
  beforeEach(() => {
    readFileSync.mockReturnValue(CHANGELOG)
  })

  // Unreleased sits on top with no date: the freshness the sitemap declares
  // has to come from the newest version that actually shipped.
  it("skips Unreleased and returns the newest dated release", () => {
    expect(latestReleaseDate(getChangelog())).toBe("2026-07-24")
  })

  it("returns null when nothing has a date yet", () => {
    readFileSync.mockReturnValue("# Changelog\n\n## [Unreleased]\n\n- Work in progress\n")
    expect(latestReleaseDate(getChangelog())).toBeNull()
  })
})
