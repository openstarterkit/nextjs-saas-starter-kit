import { describe, it, expect } from "vitest"
import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"
import { slugify, extractToc, getDocs, getDocGroups, getDocPager } from "@/lib/docs"
import { routing } from "@/i18n/routing"

const ROOT = process.cwd()

describe("the docs index", () => {
  // `docs/README.md` is the entry point on GitHub, where the site's generated
  // sidebar does not exist. It had drifted two guides behind the folder and
  // nothing said so, which is the same failure as documentation that lies
  // about a folder it no longer ships.
  const index = fs.readFileSync(path.join(ROOT, "docs", "README.md"), "utf8")
  const guides = fs
    .readdirSync(path.join(ROOT, "docs"))
    .filter((f) => f.endsWith(".md") && f !== "README.md" && !/\.[a-z]{2}\.md$/.test(f))

  it("links every guide in the folder", () => {
    const missing = guides.filter((f) => !index.includes(`(./${f})`))
    expect(missing, `guides with no row in docs/README.md:\n${missing.join("\n")}`).toEqual([])
  })

  it("links nothing that is not there", () => {
    const broken = [...index.matchAll(/\(\.\/([\w.-]+\.md)\)/g)]
      .map((m) => m[1])
      .filter((f) => !fs.existsSync(path.join(ROOT, "docs", f)))
    expect(broken, `link a file inesistenti:\n${broken.join("\n")}`).toEqual([])
  })
})

describe("docs in another language", () => {
  it("keeps every page, translated or not, so a gap is never a 404", () => {
    const source = getDocs(routing.defaultLocale)
    for (const locale of routing.locales) {
      const docs = getDocs(locale)
      expect(docs.map((d) => d.slug)).toEqual(source.map((d) => d.slug))
      for (const doc of docs) expect(fs.existsSync(doc.file)).toBe(true)
    }
  })

  it("says which language each page is actually written in", () => {
    // What the "you are reading the original" notice is decided on. Reading it
    // off the requested locale instead would make the notice never appear.
    for (const doc of getDocs("it")) {
      const translated = doc.file.endsWith(".it.md")
      expect(doc.locale, doc.file).toBe(translated ? "it" : routing.defaultLocale)
    }
  })
})

describe("getDocGroups", () => {
  it("lists every page once, in order, in every language", () => {
    for (const locale of routing.locales) {
      const listed = getDocGroups(locale).flatMap((g) => g.docs.map((d) => d.slug))
      expect(listed).toEqual(getDocs(locale).map((d) => d.slug))
    }
  })

  it("gives pages without a group a list with no label", () => {
    // What content/docs/ ships with: no group anywhere, so nothing changes in
    // the sidebar of an app that never asked for groups.
    expect(getDocGroups().map((g) => g.label)).toEqual([undefined])
  })
})

describe("getDocPager", () => {
  it("walks every page in order, with nothing before the first or after the last", () => {
    const pages = getDocs().map((d) => d.slug)
    const pagers = pages.map((slug) => getDocPager(slug))
    expect(pagers.map((p) => p.previous?.slug)).toEqual([undefined, ...pages.slice(0, -1)])
    expect(pagers.map((p) => p.next?.slug)).toEqual([...pages.slice(1), undefined])
  })

  it("names the neighbours in the reader's language", () => {
    const [first] = getDocs("it")
    expect(getDocPager(first.slug, "it").next?.title).toBe(getDocs("it")[1].title)
  })

  it("has nothing to offer for a page that does not exist", () => {
    expect(getDocPager("nope")).toEqual({})
  })
})

describe("links between the guides", () => {
  // A guide moved, split or renamed leaves links behind that still look right
  // on the page: the browser opens the guide and stays at its top, or lands on
  // a 404. Every relative link has to name a file that exists, and every
  // anchor a heading of that file, in GitHub's form or in this site's.
  const github = (heading: string) =>
    heading
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
      .trim()
      .replace(/\s/g, "-")

  const withoutFences = (text: string) => text.replace(/^```[\s\S]*?^```/gm, "")

  const anchors = (file: string) =>
    new Set(
      [...withoutFences(fs.readFileSync(file, "utf8")).matchAll(/^#{1,4}\s+(.+?)\s*#*$/gm)].flatMap(([, h]) => [
        github(h),
        slugify(h),
      ])
    )

  const files = [
    "README.md",
    "CHANGELOG.md",
    "ROADMAP.md",
    ...["docs", path.join("content", "docs")].flatMap((dir) =>
      fs
        .readdirSync(path.join(ROOT, dir))
        .filter((f) => f.endsWith(".md"))
        .map((f) => path.join(dir, f))
    ),
  ]

  it.each(files)("%s links only to files and headings that exist", (file) => {
    const broken: string[] = []
    const locale = /\.([a-z]{2})\.md$/.exec(file)?.[1]
    const text = withoutFences(fs.readFileSync(path.join(ROOT, file), "utf8")).replace(/`[^`\n]*`/g, "")
    for (const [, href] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      if (/^(https?:|mailto:|\/)/.test(href)) continue
      const [target, hash] = decodeURIComponent(href).split("#")
      const full = target ? path.resolve(ROOT, path.dirname(file), target) : path.join(ROOT, file)
      if (!fs.existsSync(full)) {
        broken.push(`${href}: no such file`)
        continue
      }
      if (!hash || !full.endsWith(".md")) continue
      // A translation names the English file and the heading its reader sees:
      // the site opens the page in the same language, where that heading is.
      const translated = locale && full.replace(/\.md$/, `.${locale}.md`)
      const targets = translated && fs.existsSync(translated) ? [translated, full] : [full]
      if (!targets.some((t) => anchors(t).has(hash))) broken.push(`${href}: no such heading`)
    }
    expect(broken, `${file}:\n${broken.join("\n")}`).toEqual([])
  })
})

describe("the frontmatter of every translation", () => {
  // Both folders, read off disk rather than through getDocs: the tests run
  // with KIT_SITE unset, so getDocs only ever opens content/docs/ and the
  // repo's own docs/ folder is never parsed by anything else here.
  //
  // The regression: an unquoted colon in a description ("Ogni variabile
  // d'ambiente spiegata: database, ...") is invalid YAML. The build stayed
  // green, and the page fell back to English at request time with the
  // exception in a server log nobody reads. Every symptom of an untranslated
  // page, from a translation that was right there.
  const files = (["docs", path.join("content", "docs")] as const).flatMap((dir) => {
    const full = path.join(ROOT, dir)
    if (!fs.existsSync(full)) return []
    return fs
      .readdirSync(full)
      .filter((f) => /\.[a-z]{2}\.md$/.test(f))
      .map((f) => ({ label: `${dir}/${f}`, dir: full, file: f }))
  })

  it("has at least one to check", () => {
    expect(files.length).toBeGreaterThan(0)
  })

  it.each(files)("parses and declares its source: $label", ({ label, dir, file }) => {
    const raw = fs.readFileSync(path.join(dir, file), "utf8")
    let data: Record<string, unknown> = {}
    expect(() => {
      data = matter(raw).data
    }, `${label}: invalid frontmatter YAML (a description containing a colon must be quoted)`).not.toThrow()

    for (const field of ["title", "description", "translated_from", "source_checksum"]) {
      expect(data[field], `${label}: missing "${field}" in the frontmatter`).toBeTruthy()
    }
    // Without this, check:translations silently skips a file whose
    // translated_from points at a guide that has since been renamed.
    expect(
      fs.existsSync(path.join(dir, String(data.translated_from))),
      `${label}: translated_from points at a file that does not exist`,
    ).toBe(true)
  })
})

describe("heading anchors in every guide", () => {
  // Two headings with the same title in one page get the same id, because the
  // page derives each id from its own text. The outline then has two links to
  // the first section, and a reader following the second one lands on the
  // wrong instructions. Upgrading had "What to do" twice, under 2.1.0 and
  // 2.0.2, for exactly that reader: somebody in the middle of a migration.
  // Every guide, both folders, every language: h2 to h4, the levels the page
  // gives ids to.
  const files = ["docs", path.join("content", "docs")].flatMap((dir) =>
    fs
      .readdirSync(path.join(ROOT, dir))
      .filter((f) => f.endsWith(".md") && f !== "README.md")
      .map((f) => path.join(dir, f))
  )

  it.each(files)("%s has no two headings with the same anchor", (file) => {
    const seen = new Map<string, number>()
    let inFence = false
    for (const line of fs.readFileSync(path.join(ROOT, file), "utf8").split(/\r?\n/)) {
      if (line.startsWith("```")) inFence = !inFence
      if (inFence) continue
      const match = /^#{2,4}\s+(.+?)\s*#*$/.exec(line)
      if (match) {
        const slug = slugify(match[1])
        seen.set(slug, (seen.get(slug) ?? 0) + 1)
      }
    }
    const repeated = [...seen].filter(([, n]) => n > 1).map(([slug]) => slug)
    expect(repeated, `rename one of the headings behind: ${repeated.join(", ")}`).toEqual([])
  })
})

describe("slugify", () => {
  it("lowercases and joins words with hyphens", () => {
    expect(slugify("Getting Started")).toBe("getting-started")
  })

  it("drops inline Markdown markers", () => {
    expect(slugify("`env` **vars** and _paths_")).toBe("env-vars-and-paths")
  })

  it("keeps an underscore inside a word, matching the id the page renders", () => {
    expect(slugify("DATABASE_URL")).toBe("database_url")
    expect(slugify("STRIPE_WEBHOOK_SECRET")).toBe("stripe_webhook_secret")
  })

  it("drops punctuation but keeps existing hyphens", () => {
    expect(slugify("Billing & payments: what's included?")).toBe("billing-payments-whats-included")
    expect(slugify("Server-side rendering")).toBe("server-side-rendering")
  })

  it("collapses runs of whitespace into a single hyphen", () => {
    expect(slugify("  Deploy   to    Vercel  ")).toBe("deploy-to-vercel")
  })
})

describe("extractToc", () => {
  it("collects h2 and h3 with their depth", () => {
    const toc = extractToc(["## First", "text", "### Nested", "## Second"].join("\n"))
    expect(toc).toEqual([
      { depth: 2, text: "First", slug: "first" },
      { depth: 3, text: "Nested", slug: "nested" },
      { depth: 2, text: "Second", slug: "second" },
    ])
  })

  it("ignores h1 and h4, which the outline does not render", () => {
    const toc = extractToc(["# Title", "#### Too deep", "## Kept"].join("\n"))
    expect(toc.map((t) => t.text)).toEqual(["Kept"])
  })

  // The regression this guards: a shell comment inside a fenced block starts
  // with "#" and would otherwise land in the outline as a heading.
  it("skips headings inside fenced code blocks", () => {
    const toc = extractToc(
      ["## Real heading", "```bash", "## not a heading", "# nor this", "```", "## After the fence"].join("\n"),
    )
    expect(toc.map((t) => t.text)).toEqual(["Real heading", "After the fence"])
  })

  it("strips inline Markdown from the visible text, not just from the slug", () => {
    const [item] = extractToc("## The `env` **variable**")
    expect(item.text).toBe("The env variable")
    expect(item.slug).toBe("the-env-variable")
  })

  // The docs are full of env var names, and stripping underscores blindly
  // used to list this heading as "DATABASEURL".
  it("keeps underscores inside a word, so env var names survive", () => {
    const [item] = extractToc("## DATABASE_URL")
    expect(item.text).toBe("DATABASE_URL")
    expect(item.slug).toBe("database_url")
  })

  it("still removes underscores used as emphasis around a word", () => {
    expect(extractToc("## _emphasis_ matters")[0].text).toBe("emphasis matters")
    expect(extractToc("## __strong__ wording")[0].text).toBe("strong wording")
  })

  it("tolerates closing hashes and trailing spaces", () => {
    expect(extractToc("## Closed heading ##")[0].text).toBe("Closed heading")
  })

  it("returns an empty outline for a doc with no headings", () => {
    expect(extractToc("Just a paragraph.\n\nAnd another one.")).toEqual([])
  })
})
