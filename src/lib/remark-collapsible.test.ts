import { describe, expect, it } from "vitest"
import type { Root } from "mdast"
import { COLLAPSIBLE_OPENERS, remarkCollapsible } from "./remark-collapsible"

const opener = (text: string) => ({
  type: "paragraph" as const,
  children: [{ type: "strong" as const, children: [{ type: "text" as const, value: text }] }],
})
const list = {
  type: "list" as const,
  ordered: false,
  children: [
    {
      type: "listItem" as const,
      children: [{ type: "paragraph" as const, children: [{ type: "text" as const, value: "`src/proxy.ts`" }] }],
    },
  ],
}

function run(tree: Root): Root {
  remarkCollapsible()(tree)
  return tree
}

describe("remarkCollapsible", () => {
  it("folds an opener and the list right after it into details and summary", () => {
    const tree = run({ type: "root", children: [opener(COLLAPSIBLE_OPENERS[0]), list] } as Root)
    expect(tree.children).toHaveLength(1)
    const details = tree.children[0] as unknown as { data: { hName: string }; children: { data?: { hName: string } }[] }
    expect(details.data.hName).toBe("details")
    expect(details.children[0].data?.hName).toBe("summary")
    expect(details.children[1]).toBe(list)
  })

  it("knows the opener in every language the guide is written in", () => {
    for (const text of COLLAPSIBLE_OPENERS) {
      const tree = run({ type: "root", children: [opener(text), list] } as Root)
      expect(tree.children).toHaveLength(1)
    }
  })

  it("leaves any other bold line alone, and an opener with no list after it", () => {
    const other = run({ type: "root", children: [opener("Read this first:"), list] } as Root)
    expect(other.children).toHaveLength(2)
    const alone = run({ type: "root", children: [opener(COLLAPSIBLE_OPENERS[0])] } as Root)
    expect(alone.children[0].type).toBe("paragraph")
  })
})
