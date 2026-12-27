import { describe, expect, it } from "vitest"
import type { Root } from "mdast"
import { remarkWholeCode } from "@/lib/remark-whole-code"

const classOf = (value: string, inside: "paragraph" | "heading" = "paragraph") => {
  const code = { type: "inlineCode", value } as { type: string; value: string; data?: { hProperties?: { className?: string[] } } }
  const parent = { type: inside, depth: 2, children: [{ type: "strong", children: [code] }] }
  remarkWholeCode()({ type: "root", children: [parent] } as unknown as Root)
  return code.data?.hProperties?.className?.join(" ")
}

describe("remarkWholeCode", () => {
  it("keeps short code on one line at any width", () => {
    expect(classOf("?sslmode=require")).toBe("whitespace-nowrap")
  })

  it("keeps a long path whole only where the column is wide", () => {
    expect(classOf("src/components/dashboard/mobile-nav.tsx")).toBe("lg:whitespace-nowrap")
  })

  it("lets code longer than a line break, or the page would grow sideways", () => {
    expect(classOf("x".repeat(71))).toBeUndefined()
  })

  it("leaves headings alone", () => {
    expect(classOf("npm test", "heading")).toBeUndefined()
  })
})
