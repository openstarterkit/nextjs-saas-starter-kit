import { describe, it, expect } from "vitest"
import { fold, highlight, search, snippet, type SearchEntry } from "@/lib/search"

const entry = (over: Partial<SearchEntry>): SearchEntry => ({ url: "/docs/a", page: "A page", text: "", ...over })

const ENTRIES: SearchEntry[] = [
  entry({ url: "/docs/email", page: "Email", text: "Send through Resend. Stripe is not involved." }),
  entry({ url: "/docs/billing", page: "Billing", text: "Subscriptions with Stripe." }),
  entry({ url: "/docs/billing#webhook-events", page: "Billing", heading: "Webhook events", text: "The events to select in Stripe." }),
  entry({ url: "/docs/env", page: "Configuration", heading: "Stripe", text: "Set STRIPE_SECRET_KEY." }),
]

describe("search", () => {
  const urls = (query: string) => search(ENTRIES, query).map((r) => r.entry.url)

  it("asks for every term, wherever each one is", () => {
    expect(urls("billing events")).toEqual(["/docs/billing#webhook-events"])
    expect(urls("billing resend")).toEqual([])
  })

  it("puts a heading before a mention in the text", () => {
    expect(urls("stripe")[0]).toBe("/docs/env")
  })

  it("puts the page before its own sections when its title was typed", () => {
    expect(urls("billing")).toEqual(["/docs/billing", "/docs/billing#webhook-events"])
  })

  it("finds a word while it is being typed, and the name of a variable", () => {
    expect(urls("webh")).toEqual(["/docs/billing#webhook-events"])
    expect(urls("stripe_secret")).toEqual(["/docs/env"])
  })

  it("returns nothing for an empty query", () => {
    expect(urls("")).toEqual([])
    expect(urls("   ")).toEqual([])
  })

  it("ignores accents and capitals", () => {
    const it_ = [entry({ page: "Perché due passaggi" })]
    expect(search(it_, "PERCHE")).toHaveLength(1)
    expect(search(it_, "perché")).toHaveLength(1)
  })

  it("does not match two letters in the middle of a word", () => {
    expect(search([entry({ text: "Autostop" })], "to")).toEqual([])
  })

  // One long page would otherwise be the whole list.
  it("shows three sections of a page at most, and stops at the limit", () => {
    const many = (page: string, n: number) =>
      Array.from({ length: n }, (_, i) => entry({ url: `/docs/${page}#${i}`, page, heading: "Match", text: "" }))
    expect(search(many("a", 9), "match")).toHaveLength(3)
    expect(search([1, 2, 3, 4, 5].flatMap((p) => many(`p${p}`, 9)), "match", 7)).toHaveLength(7)
  })
})

describe("snippet", () => {
  const long = `${"before ".repeat(30)}needle ${"after ".repeat(30)}`.trim()

  it("keeps the match in view, cut at whole words", () => {
    const line = snippet(long, long.indexOf("needle"))
    expect(line).toMatch(/^…before .*needle.*after…$/)
    expect(line.length).toBeLessThanOrEqual(122)
  })

  it("starts at the beginning when the match is there or nowhere", () => {
    expect(snippet(long, -1)).toMatch(/^before /)
    expect(snippet("Short.", 0)).toBe("Short.")
  })
})

describe("fold and highlight", () => {
  it("keeps one character for one, so positions still point at the text", () => {
    for (const s of ["Perché è così", "İstanbul", "emoji 🔔 dopo", "ﬁne"]) expect(fold(s)).toHaveLength(s.length)
  })

  it("marks the match in the text as written", () => {
    expect(highlight("Perché sì", ["perche"])).toEqual([
      { text: "Perché", hit: true },
      { text: " sì", hit: false },
    ])
    expect(highlight("abc", [])).toEqual([{ text: "abc", hit: false }])
  })
})
