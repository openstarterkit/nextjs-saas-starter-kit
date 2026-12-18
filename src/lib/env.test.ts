import { describe, it, expect, vi } from "vitest"
import { envWarnings, parseEnv, validateEnv } from "@/lib/env"

const DB = "postgresql://user:pass@localhost:5432/db"
const base = (extra: Record<string, string> = {}) =>
  ({ DATABASE_URL: DB, ...extra })

describe("parseEnv", () => {
  it("accepts the minimum a fresh clone needs: a database and nothing else", () => {
    expect(() => parseEnv(base())).not.toThrow()
  })

  it("rejects a missing or non-postgres DATABASE_URL", () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/)
    expect(() => parseEnv({ DATABASE_URL: "mysql://localhost/db" })).toThrow(
      /postgres/,
    )
  })

  // .env.example ships 31 variables as VAR="". Treating a blank as a value
  // would break the boot for everyone who copies that file to start.
  it('treats VAR="" as not configured, the way .env.example writes it', () => {
    expect(() =>
      parseEnv(
        base({
          GOOGLE_CLIENT_ID: "",
          GOOGLE_CLIENT_SECRET: "",
          STRIPE_SECRET_KEY: "",
          STRIPE_PRO_PRICE_ID: "",
          RESEND_API_KEY: "",
          EMAIL_FROM: "",
          DEMO_MODE: "",
          KIT_SITE: "",
        }),
      ),
    ).not.toThrow()
  })

  it("does not let a blank satisfy a pairing rule", () => {
    // A real key with a blank webhook secret is still half-configured.
    expect(() =>
      parseEnv(base({ STRIPE_SECRET_KEY: "sk_test_1", STRIPE_WEBHOOK_SECRET: "" })),
    ).toThrow(/STRIPE_WEBHOOK_SECRET is required/)
  })

  // A switch that reads "yes" as off would leave someone wondering why the
  // promotion code field never shows up, so anything but true/false stops the boot.
  it("reads STRIPE_ALLOW_PROMOTION_CODES as a true/false switch", () => {
    expect(() => parseEnv(base({ STRIPE_ALLOW_PROMOTION_CODES: "true" }))).not.toThrow()
    expect(() => parseEnv(base({ STRIPE_ALLOW_PROMOTION_CODES: "" }))).not.toThrow()
    expect(() => parseEnv(base({ STRIPE_ALLOW_PROMOTION_CODES: "yes" }))).toThrow(/STRIPE_ALLOW_PROMOTION_CODES/)
  })

  it("reads STRIPE_AUTOMATIC_TAX as a true/false switch", () => {
    expect(() => parseEnv(base({ STRIPE_AUTOMATIC_TAX: "true" }))).not.toThrow()
    expect(() => parseEnv(base({ STRIPE_AUTOMATIC_TAX: "" }))).not.toThrow()
    expect(() => parseEnv(base({ STRIPE_AUTOMATIC_TAX: "on" }))).toThrow(/STRIPE_AUTOMATIC_TAX/)
  })

  it("reports every problem at once, not one per restart", () => {
    let message = ""
    try {
      parseEnv({ DATABASE_URL: "nope", STRIPE_SECRET_KEY: "wrong-prefix" })
    } catch (e) {
      message = (e as Error).message
    }
    expect(message).toMatch(/DATABASE_URL/)
    expect(message).toMatch(/STRIPE_SECRET_KEY/)
  })
})

describe("key formats", () => {
  it("catches a Stripe key pasted from the wrong field", () => {
    expect(() => parseEnv(base({ STRIPE_SECRET_KEY: "pk_test_123" }))).toThrow(/sk_/)
  })

  it("catches a webhook secret that is not one", () => {
    expect(() =>
      parseEnv(base({ STRIPE_SECRET_KEY: "sk_test_1", STRIPE_WEBHOOK_SECRET: "sk_test_2" })),
    ).toThrow(/whsec_/)
  })

  it("catches a price id that is a product id", () => {
    expect(() => parseEnv(base({ STRIPE_PRO_PRICE_ID: "prod_123" }))).toThrow(/price_/)
  })

  it("accepts correctly prefixed keys", () => {
    expect(() =>
      parseEnv(
        base({
          STRIPE_SECRET_KEY: "sk_test_1",
          STRIPE_WEBHOOK_SECRET: "whsec_1",
          STRIPE_PRO_PRICE_ID: "price_1",
          RESEND_API_KEY: "re_1",
          EMAIL_FROM: "hello@example.com",
        }),
      ),
    ).not.toThrow()
  })
})

// These are the configurations that look fine and break in production.
describe("half-configured integrations", () => {
  it("refuses a Stripe key without a webhook secret", () => {
    expect(() => parseEnv(base({ STRIPE_SECRET_KEY: "sk_test_1" }))).toThrow(
      /STRIPE_WEBHOOK_SECRET is required/,
    )
  })

  it("explains why, so the message is actionable", () => {
    expect(() => parseEnv(base({ STRIPE_SECRET_KEY: "sk_test_1" }))).toThrow(
      /no payment would ever be recorded/,
    )
  })

  it("refuses a Resend key without a sender address", () => {
    expect(() => parseEnv(base({ RESEND_API_KEY: "re_1" }))).toThrow(/EMAIL_FROM is required/)
  })

  it("refuses half an OAuth pair, in either direction", () => {
    expect(() => parseEnv(base({ GOOGLE_CLIENT_ID: "id" }))).toThrow(/GOOGLE_CLIENT_SECRET/)
    expect(() => parseEnv(base({ GOOGLE_CLIENT_SECRET: "secret" }))).toThrow(/GOOGLE_CLIENT_ID/)
    expect(() => parseEnv(base({ GITHUB_CLIENT_ID: "id" }))).toThrow(/GITHUB_CLIENT_SECRET/)
  })

  it("accepts a complete OAuth pair", () => {
    expect(() =>
      parseEnv(base({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" })),
    ).not.toThrow()
  })
})

describe("production-only rules", () => {
  it("requires AUTH_SECRET in production", () => {
    expect(() => parseEnv(base({ NODE_ENV: "production" }))).toThrow(/AUTH_SECRET is required/)
  })

  it("does not require it in development, where Better Auth generates one", () => {
    expect(() => parseEnv(base({ NODE_ENV: "development" }))).not.toThrow()
  })
})

describe("flags", () => {
  it('accepts only "true" and "false"', () => {
    expect(() => parseEnv(base({ DEMO_MODE: "true" }))).not.toThrow()
    expect(() => parseEnv(base({ DEMO_MODE: "false" }))).not.toThrow()
    expect(() => parseEnv(base({ DEMO_MODE: "1" }))).toThrow(/DEMO_MODE/)
    expect(() => parseEnv(base({ KIT_SITE: "yes" }))).toThrow(/KIT_SITE/)
  })
})

describe("validateEnv", () => {
  it("throws on an invalid environment", () => {
    expect(() => validateEnv(base({ STRIPE_SECRET_KEY: "sk_test_x" }))).toThrow()
  })

  it("is a no-op when SKIP_ENV_VALIDATION is set, for CI steps with no secrets", () => {
    expect(() => validateEnv({ SKIP_ENV_VALIDATION: "true" })).not.toThrow()
  })

  /**
   * The second command of the guide is `npm run dev`, before there is any
   * database: the page that lists the steps left cannot appear if the boot
   * stops first. It is the one exception, and only outside production.
   */
  it("starts in development without a database, and says which step is missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    expect(() => validateEnv({ NODE_ENV: "development" })).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
    expect(String(warn.mock.calls[0][0])).toContain("DATABASE_URL")
    warn.mockRestore()
  })

  it("still stops the boot in production without a database", () => {
    expect(() => validateEnv({ NODE_ENV: "production" })).toThrow(/DATABASE_URL/)
  })

  it("still stops the boot for a half-configured service, database or not", () => {
    expect(() =>
      validateEnv({ NODE_ENV: "development", STRIPE_SECRET_KEY: "sk_test_x" }),
    ).toThrow(/STRIPE_WEBHOOK_SECRET/)
  })
})

/**
 * Two production mistakes that are valid configuration, so they cannot stop
 * the boot, and that fail silently: links pointing to localhost, and a live
 * site taking test payments. They are reported once, at boot.
 */
describe("envWarnings", () => {
  const live = (extra: Record<string, string> = {}) =>
    base({ NODE_ENV: "production", AUTH_SECRET: "s", NEXT_PUBLIC_APP_URL: "https://example.com", ...extra })
  const stripe = { STRIPE_SECRET_KEY: "sk_test_x", STRIPE_WEBHOOK_SECRET: "whsec_x" }

  it("says nothing outside production", () => {
    expect(envWarnings(base({ NODE_ENV: "development" }))).toEqual([])
    expect(envWarnings(base({ NODE_ENV: "development", ...stripe }))).toEqual([])
  })

  it("says nothing for a production deployment with its own address and live keys", () => {
    expect(envWarnings(live({ STRIPE_SECRET_KEY: "sk_live_x", STRIPE_WEBHOOK_SECRET: "whsec_x" }))).toEqual([])
  })

  it("warns when the app address is missing in production, because links would fall back to localhost", () => {
    const warnings = envWarnings(live({ NEXT_PUBLIC_APP_URL: "" }))
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toMatch(/NEXT_PUBLIC_APP_URL is not set/)
  })

  it("warns when the app address points to this machine in production", () => {
    for (const url of ["http://localhost:3000", "http://127.0.0.1:3000", "http://app.localhost", "http://0.0.0.0:3000"]) {
      const warnings = envWarnings(live({ NEXT_PUBLIC_APP_URL: url }))
      expect(warnings).toHaveLength(1)
      expect(warnings[0]).toContain(url)
    }
  })

  it("warns when a deployed site takes payments with a Stripe test key", () => {
    const warnings = envWarnings(live(stripe))
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toMatch(/test key/)
    expect(warnings[0]).toMatch(/nobody is paying/)
  })

  it("lets a demo on test keys on purpose silence the Stripe warning", () => {
    expect(envWarnings(live({ ...stripe, DEMO_MODE: "true" }))).toEqual([])
  })

  it("does not warn about test keys on localhost, where npm start runs a production build", () => {
    const warnings = envWarnings(live({ ...stripe, NEXT_PUBLIC_APP_URL: "http://localhost:3000" }))
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).not.toMatch(/test key/)
  })

  it("stays quiet on Vercel preview deployments, which are staging copies built in production mode", () => {
    for (const VERCEL_ENV of ["preview", "development"]) {
      expect(envWarnings({ NODE_ENV: "production", VERCEL_ENV, ...stripe })).toEqual([])
      expect(envWarnings(live({ ...stripe, VERCEL_ENV }))).toEqual([])
    }
  })

  it("still warns on Vercel production deployments", () => {
    expect(envWarnings(live({ ...stripe, VERCEL_ENV: "production" }))).toHaveLength(1)
  })

  it("stays quiet in CI, where production builds run on localhost by design", () => {
    expect(envWarnings(live({ CI: "true", NEXT_PUBLIC_APP_URL: "" }))).toEqual([])
  })

  it("is printed at boot by validateEnv, without stopping it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    expect(() => validateEnv(live(stripe))).not.toThrow()
    expect(warn).toHaveBeenCalledOnce()
    expect(String(warn.mock.calls[0][0])).toMatch(/sk_test_/)
    warn.mockRestore()
  })
})
