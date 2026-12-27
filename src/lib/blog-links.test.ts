import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { extractToc } from "@/lib/toc"

/**
 * The links of the posts to the rest of the site, read from the files.
 *
 * A guide that is renamed, or a heading that moves to another page, leaves a
 * post pointing at a 404 or at the top of the wrong page, and nothing else
 * notices. Each blog is checked against the docs it is published with.
 */
const ROOT = process.cwd()
const BLOGS = [
  { blog: "content/blog", docs: "content/docs" },
  // The kit's own posts, on the kit's own site. A clone may delete them.
  { blog: "content/blog-kit", docs: "docs" },
].filter(({ blog }) => fs.existsSync(path.join(ROOT, blog)))

const read = (...parts: string[]) => fs.readFileSync(path.join(ROOT, ...parts), "utf8")
const exists = (...parts: string[]) => fs.existsSync(path.join(ROOT, ...parts))

const posts = BLOGS.flatMap(({ blog, docs }) =>
  fs
    .readdirSync(path.join(ROOT, blog))
    .filter((f) => /\.mdx?$/.test(f))
    .map((file) => ({ file: `${blog}/${file}`, blog, docs }))
)

/** The Markdown behind an address, or null when a page or a file answers it without one. */
function source(target: string, blog: string, docs: string): string | null | undefined {
  const [, section, name, rest] = target.split("/")
  if (section === "docs" && name) return exists(docs, `${name}.md`) ? read(docs, `${name}.md`) : undefined
  if (section === "blog" && name === "covers") return exists(blog, "covers", rest) ? null : undefined
  if (section === "blog" && name && !rest && name !== "rss.xml") {
    const file = [`${name}.mdx`, `${name}.md`].find((f) => exists(blog, f))
    return file ? read(blog, file) : undefined
  }
  if (name === "rss.xml" || !section) return null
  const page = ["(public)", "(docs)"].some((group) => exists("src/app/[locale]", group, section))
  return page || exists("public", target) ? null : undefined
}

describe("links in the posts", () => {
  it.each(posts)("$file links only to pages and headings that exist", ({ file, blog, docs }) => {
    const text = read(file)
      .replace(/^```[\s\S]*?^```/gm, "")
      .replace(/`[^`\n]*`/g, "")
    const broken: string[] = []
    for (const [, href] of text.matchAll(/\]\((\/[^)\s]*)/g)) {
      const [target, hash] = decodeURIComponent(href).split("#")
      const markdown = source(target, blog, docs)
      if (markdown === undefined) broken.push(`${href}: no such page`)
      else if (markdown && hash && !extractToc(markdown).some((item) => item.slug === hash)) {
        broken.push(`${href}: no such heading`)
      }
    }
    expect(broken, `${file}:\n${broken.join("\n")}`).toEqual([])
  })
})
