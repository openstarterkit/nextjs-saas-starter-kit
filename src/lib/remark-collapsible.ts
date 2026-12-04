import type { List, Paragraph, Parent, Root, RootContent } from "mdast"

/**
 * The bold lines that open a collapsible list in the docs, one per language.
 *
 * In the upgrading guide every version lists the files where a merge may
 * conflict. Open, eleven of those lists made the page a wall to scroll past on
 * the way to the version you want. Closed, each is one line you open when the
 * file is yours. The Markdown stays a plain bold line and a list, so the same
 * file still reads normally on GitHub; only the site folds it.
 *
 * Add a line here, in each language, to fold another kind of list.
 */
export const COLLAPSIBLE_OPENERS = [
  "Where a merge may conflict, if you changed these files",
  "Dove un merge potrebbe andare in conflitto, se hai modificato questi file",
]

function openerText(node: RootContent): string | null {
  if (node.type !== "paragraph") return null
  const children = (node as Paragraph).children
  if (children.length !== 1 || children[0].type !== "strong") return null
  const text = children[0].children.map((c) => (c.type === "text" ? c.value : "")).join("")
  return COLLAPSIBLE_OPENERS.includes(text.trim()) ? text : null
}

/**
 * Remark plugin: a paragraph that is only one of the openers above, followed
 * directly by a list, becomes `<details>` with the opener as its `<summary>`.
 * Closed by default, like the FAQ; the page styles the two elements.
 */
export function remarkCollapsible() {
  return (tree: Root) => {
    const walk = (parent: Parent) => {
      for (let i = 0; i < parent.children.length; i++) {
        const node = parent.children[i] as RootContent
        const next = parent.children[i + 1] as RootContent | undefined
        if (openerText(node) !== null && next?.type === "list") {
          const summary = {
            type: "collapsibleSummary",
            data: { hName: "summary" },
            // openerText has checked it is a single bold run.
            children: ((node as Paragraph).children[0] as Parent).children,
          }
          const details = {
            type: "collapsible",
            data: { hName: "details" },
            children: [summary, next as List],
          }
          parent.children.splice(i, 2, details as unknown as RootContent)
          continue
        }
        if ("children" in node) walk(node as Parent)
      }
    }
    walk(tree)
  }
}
