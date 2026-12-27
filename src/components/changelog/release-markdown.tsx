import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { CHANGELOG_BASE_DIR } from "@/lib/changelog"
import { mapRepoHref } from "@/lib/markdown-links"
import { remarkWholeCode } from "@/lib/remark-whole-code"
import { nodeText, slugify } from "@/lib/toc"

const components: Components = {
  // The entries are written for the repository, where `./docs/blog.md` is the
  // right link. Here the same string would ask the browser for a page that
  // does not exist, so it is translated first (shared with the docs renderer).
  // External links then leave the site: open those in a new tab.
  //
  // Only href/title/children reach the DOM: react-markdown's extra props
  // (like the mdast `node`) must not leak onto the element.
  a: ({ href, title, children }) => {
    const mapped = mapRepoHref(href ?? "", CHANGELOG_BASE_DIR)
    const isExternal = /^https?:\/\//.test(mapped)
    return (
      <a href={mapped} title={title} {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    )
  },
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
}

// "Added", "Changed", "Fixed" are third level in the file, under the version,
// and stay so in the list. On the page of a release the version is the title,
// so they come second, with the anchors its outline links to.
const pageComponents: Components = {
  ...components,
  h3: ({ children }) => (
    <h2 id={slugify(nodeText(children))} className="scroll-mt-24">
      {children}
    </h2>
  ),
}

export function ReleaseMarkdown({ children, ownPage = false }: { children: string; ownPage?: boolean }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkWholeCode]} components={ownPage ? pageComponents : components}>
      {children}
    </ReactMarkdown>
  )
}
