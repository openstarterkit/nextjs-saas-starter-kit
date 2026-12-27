import type { InlineCode, Parent, Root, RootContent } from "mdast"

/** The longest code that fits on one line of a phone, inside a list of the changelog. */
const PHONE = 28
/** The same on the column of a wide screen. */
const WIDE = 70

/**
 * Remark plugin: a piece of code in the text goes to the next line whole.
 *
 * A browser breaks a line after a question mark, a slash or a hyphen, so
 * `?sslmode=require` ended one line with "?" and began the next with the rest,
 * which reads as two things and copies badly. Code longer than the line keeps
 * breaking: the other choice is a page wider than the screen. CSS alone cannot
 * tell the two apart, the length can.
 *
 * Headings are left out: their letters are larger and the count would be wrong.
 */
export function remarkWholeCode() {
  return (tree: Root) => {
    const walk = (parent: Parent) => {
      for (const node of parent.children as RootContent[]) {
        if (node.type === "inlineCode") keepWhole(node)
        else if (node.type !== "heading" && "children" in node) walk(node as Parent)
      }
    }
    walk(tree)
  }
}

function keepWhole(node: InlineCode) {
  if (node.value.length > WIDE) return
  const className = node.value.length > PHONE ? "lg:whitespace-nowrap" : "whitespace-nowrap"
  node.data = { ...node.data, hProperties: { className: [className] } }
}
