import { describe, expect, it } from "vitest"
import fc from "fast-check"
import { csvCell } from "./csv"
import { maskAddresses } from "./email-delivery"
import { BACKUP_CODE_ALPHABET, BACKUP_CODE_LENGTH, normalizeBackupCode } from "./backup-codes"
import { pickMessages } from "@/i18n/scopes"

/**
 * Property tests: instead of a handful of examples, each rule below is checked
 * against hundreds of generated inputs, including the odd ones nobody thinks
 * to write by hand (quotes inside quotes, empty strings, unicode, addresses
 * glued to punctuation). When one fails, fast-check shrinks it to the smallest
 * input that still breaks the rule and prints it.
 *
 * Only for functions where a rule holds for every input, and where breaking it
 * would cost something: a formula run by a spreadsheet, an address in a log, a
 * recovery code refused.
 */

/** The cell's value as a spreadsheet reads it back: quotes off, "" unescaped. */
function readCell(cell: string): string {
  return cell.slice(1, -1).replace(/""/g, '"')
}

describe("csvCell", () => {
  it("always produces one quoted cell that reads back to the value", () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const cell = csvCell(value)
        expect(cell.startsWith('"') && cell.endsWith('"')).toBe(true)
        // Every quote inside is doubled, so the cell cannot be closed early.
        expect(cell.slice(1, -1).replace(/""/g, "")).not.toContain('"')
        const read = readCell(cell)
        expect(read === value || read === `'${value}`).toBe(true)
      })
    )
  })

  // The injection this guards against: a value from an anonymous visitor that
  // a spreadsheet would evaluate as a formula.
  it("never hands a spreadsheet a cell it would run as a formula", () => {
    const formulaStart = fc.constantFrom("=", "+", "-", "@", "\t", "\r")
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.tuple(formulaStart, fc.string()).map(([a, b]) => a + b)), (value) => {
        expect(readCell(csvCell(value))).not.toMatch(/^[=+\-@\t\r]/)
      })
    )
  })
})

describe("maskAddresses", () => {
  const address = fc
    .tuple(
      fc.stringMatching(/^[a-z0-9][a-z0-9.+-]{0,15}$/),
      fc.stringMatching(/^[a-z0-9-]{1,12}$/),
      fc.constantFrom("com", "dev", "it", "co.uk")
    )
    .map(([user, domain, tld]) => `${user}@${domain}.${tld}`)

  it("leaves no address in the text, whatever surrounds it", () => {
    fc.assert(
      fc.property(fc.string(), address, fc.string(), (before, addr, after) => {
        const masked = maskAddresses(`${before} ${addr} ${after}`)
        expect(masked).not.toContain(addr)
        expect(masked).not.toMatch(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)
      })
    )
  })

  it("changes nothing the second time", () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const once = maskAddresses(text)
        expect(maskAddresses(once)).toBe(once)
      })
    )
  })
})

describe("normalizeBackupCode", () => {
  const code = fc
    .array(fc.constantFrom(...BACKUP_CODE_ALPHABET), {
      minLength: BACKUP_CODE_LENGTH,
      maxLength: BACKUP_CODE_LENGTH,
    })
    .map((chars) => `${chars.slice(0, 5).join("")}-${chars.slice(5).join("")}`)

  // What people do when copying from paper: lowercase, stray spaces, the dash
  // left out or typed as a space.
  it("accepts a code however it was copied", () => {
    fc.assert(
      fc.property(code, fc.boolean(), fc.constantFrom("-", "", " "), fc.nat(3), (stored, lower, separator, spaces) => {
        let typed = stored.replace("-", separator)
        if (lower) typed = typed.toLowerCase()
        typed = " ".repeat(spaces) + typed + " ".repeat(spaces)
        expect(normalizeBackupCode(typed)).toBe(stored)
      })
    )
  })

  it("changes nothing the second time", () => {
    fc.assert(
      fc.property(fc.string(), (input) => {
        const once = normalizeBackupCode(input)
        expect(normalizeBackupCode(once)).toBe(once)
      })
    )
  })
})

describe("pickMessages", () => {
  const key = fc.constantFrom("a", "b", "c", "d")
  const tree = fc.letrec((tie) => ({
    node: fc.oneof(
      { depthSize: "small", withCrossShrink: true },
      fc.string(),
      fc.dictionary(key, tie("node"), { maxKeys: 4 })
    ),
  })).node
  const namespace = fc.array(key, { minLength: 1, maxLength: 3 }).map((parts) => parts.join("."))

  const at = (obj: unknown, ns: string) =>
    ns.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj)

  it("copies every namespace it is given to the same path, and leaves the source alone", () => {
    fc.assert(
      fc.property(fc.dictionary(key, tree), fc.array(namespace, { maxLength: 4 }), (messages, namespaces) => {
        // Nested pairs ("a" and "a.b") are refused by scopes.test.ts, so not generated here.
        const list = namespaces.filter((n) => !namespaces.some((o) => o !== n && (n.startsWith(`${o}.`) || o.startsWith(`${n}.`))))
        const before = JSON.stringify(messages)
        const picked = pickMessages(messages, list)
        for (const ns of list) {
          if (at(messages, ns) !== undefined) expect(at(picked, ns)).toEqual(at(messages, ns))
        }
        expect(JSON.stringify(messages)).toBe(before)
      })
    )
  })
})
