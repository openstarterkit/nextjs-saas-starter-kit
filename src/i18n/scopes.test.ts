import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"
import { MESSAGE_SCOPES, pickMessages, type MessageScope } from "./scopes"

/**
 * Ties each part of the app to the messages its provider hands out.
 *
 * A namespace missing from `MESSAGE_SCOPES` passes the build and the type
 * checker, then renders a raw key in a page, usually a private one, which is
 * the half of the app the end-to-end tests cover least. This follows the real
 * imports instead: from every route file of an area down to each client
 * component it renders, collecting the namespaces those components read.
 *
 * A file is a client component when it says "use client", or when a client
 * component imports it: past that boundary everything runs in the browser and
 * reads from the provider. Server components read on the server and are
 * skipped, which is the point of the split.
 */
const ROOT = process.cwd()
const SRC = path.join(ROOT, "src")
const APP = path.join(SRC, "app")
const rel = (f: string) => path.relative(ROOT, f).split(path.sep).join("/")

function filesUnder(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return filesUnder(full)
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : []
  })
}

function resolveImport(from: string, spec: string): string | null {
  let base: string
  if (spec.startsWith("@/")) base = path.join(SRC, spec.slice(2))
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec)
  else return null
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const candidate = base + ext
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  }
  return null
}

type FileInfo = { client: boolean; imports: string[]; namespaces: string[] }
const infoCache = new Map<string, FileInfo>()

function fileInfo(file: string): FileInfo {
  const cached = infoCache.get(file)
  if (cached) return cached
  const src = fs.readFileSync(file, "utf8")
  const info = {
    client: /^\s*["']use client["']/m.test(src.slice(0, 500)),
    imports: [
      ...src.matchAll(/(?:import|export)[^"';]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g),
    ]
      .map((m) => resolveImport(file, m[1] ?? m[2]))
      .filter((f): f is string => f !== null),
    namespaces: [...src.matchAll(/useTranslations\("([^"]+)"\)/g)].map((m) => m[1]),
  }
  infoCache.set(file, info)
  return info
}

/** Namespace to the first client file found reading it, from these entry files. */
function clientNamespaces(entries: string[]): Map<string, string> {
  const found = new Map<string, string>()
  const seen = new Set<string>()
  const stack: [string, boolean][] = entries.map((f) => [f, false])
  while (stack.length > 0) {
    const [file, underClient] = stack.pop()!
    const key = `${file}|${underClient}`
    if (seen.has(key)) continue
    seen.add(key)
    const info = fileInfo(file)
    const client = underClient || info.client
    if (client) for (const ns of info.namespaces) if (!found.has(ns)) found.set(ns, rel(file))
    for (const next of info.imports) stack.push([next, client])
  }
  return found
}

const routeFile = (f: string) => /(^|[\\/])(page|layout|loading|not-found|error|template|default)\.tsx$/.test(f)
const inDir = (dir: string) => (f: string) => f.startsWith(path.join(APP, dir) + path.sep)

/** Where each area's routes are. Sign-in pages sit under the root provider. */
const AREAS: Record<MessageScope, (f: string) => boolean> = {
  root: (f) =>
    f === path.join(APP, "layout.tsx") || f === path.join(APP, "not-found.tsx") || inDir("(auth)")(f),
  public: inDir("[locale]"),
  dashboard: inDir("(dashboard)"),
  admin: inDir("(admin)"),
}

const appFiles = filesUnder(APP)
const needed = Object.fromEntries(
  (Object.keys(AREAS) as MessageScope[]).map((area) => [area, clientNamespaces(appFiles.filter(AREAS[area]))])
) as Record<MessageScope, Map<string, string>>

const covers = (entry: string, ns: string) => ns === entry || ns.startsWith(`${entry}.`)

describe("message scopes", () => {
  // A route group added later, outside the four areas, would be rendered by
  // a provider this test never looked at.
  it("puts every route file in exactly one area", () => {
    for (const file of appFiles.filter(routeFile)) {
      const areas = (Object.keys(AREAS) as MessageScope[]).filter((a) => AREAS[a](file))
      expect(areas, `${rel(file)} belongs to ${areas.length} areas: give it one in scopes.test.ts`).toHaveLength(1)
    }
  })

  // The walk can only see a namespace written out in the call.
  it("only reads namespaces written as literals", () => {
    for (const file of filesUnder(SRC)) {
      const dynamic = /useTranslations\(\s*(?!["'])/.exec(fs.readFileSync(file, "utf8"))
      expect(dynamic, `${rel(file)}: pass useTranslations a string literal, so scopes.test.ts can see it`).toBeNull()
    }
  })

  for (const area of Object.keys(AREAS) as MessageScope[]) {
    it(`hands the ${area} area every namespace its client components read`, () => {
      for (const [ns, file] of needed[area]) {
        expect(
          MESSAGE_SCOPES[area].some((entry) => covers(entry, ns)),
          `${file} reads "${ns}" in the ${area} area: add it to MESSAGE_SCOPES.${area} in src/i18n/scopes.ts`
        ).toBe(true)
      }
    })

    it(`hands the ${area} area nothing its client components do not read`, () => {
      const list: readonly string[] = MESSAGE_SCOPES[area]
      for (const entry of list) {
        expect(
          [...needed[area].keys()].some((ns) => covers(entry, ns)),
          `MESSAGE_SCOPES.${area} has "${entry}", which no client component in that area reads: remove it`
        ).toBe(true)
        expect(
          list.some((other) => other !== entry && covers(other, entry)),
          `MESSAGE_SCOPES.${area} has "${entry}" and a namespace containing it: keep one`
        ).toBe(false)
      }
    })
  }
})

describe("pickMessages", () => {
  const messages = { a: { b: { c: "1", d: "2" }, e: "3" }, f: "4" }

  it("copies a whole namespace", () => {
    expect(pickMessages(messages, ["a"])).toEqual({ a: messages.a })
  })

  it("copies a nested namespace at its own path, without its siblings", () => {
    expect(pickMessages(messages, ["a.b"])).toEqual({ a: { b: { c: "1", d: "2" } } })
  })

  it("merges two namespaces under the same parent", () => {
    expect(pickMessages(messages, ["a.b", "a.e", "f"])).toEqual({ a: { b: { c: "1", d: "2" }, e: "3" }, f: "4" })
  })

  it("skips a namespace the messages do not have", () => {
    expect(pickMessages(messages, ["nope", "a.nope"])).toEqual({})
  })

  it("leaves the source untouched", () => {
    const before = JSON.stringify(messages)
    pickMessages(messages, ["a.b", "a.e"])
    expect(JSON.stringify(messages)).toBe(before)
  })
})
