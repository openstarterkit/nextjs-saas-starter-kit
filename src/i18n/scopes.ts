import type { Messages } from "./collapse"

/**
 * Which messages each part of the app hands to its client components.
 *
 * Every `NextIntlClientProvider` serializes the messages it is given into the
 * page, and a provider nested inside another replaces them rather than adding
 * to them. Handing every provider the whole dictionary meant each public page
 * carried the dashboard's strings, the admin panel's and the emails', twice:
 * once from the root provider and once from the one under `[locale]`.
 *
 * So each provider gets only what the client components under it read:
 *
 * - `root`: the root layout (the navigation loader, the cookie banner), the
 *   404, and the sign-in pages, which render their text on the server and
 *   only need the loader's.
 * - `public`: everything under `[locale]`.
 * - `dashboard` and `admin`: their route groups.
 *
 * Server components are not listed and need not be: they read their strings
 * on the server, and those never reach the page.
 *
 * **A namespace missing here does not fail the build**: the page renders the
 * key instead of the text, at runtime. `scopes.test.ts` is what catches it. It
 * follows the imports from each area's routes to every client component, and
 * fails naming the file, the namespace and the list to add it to. When it
 * fails after you add a component, add the namespace it names; when it fails
 * after you remove one, remove the entry it names.
 */
export const MESSAGE_SCOPES = {
  root: ["consent", "loading", "notFound"],
  public: [
    "billing.plans",
    "billing.upgrade",
    "blog",
    "common",
    "contactDialog",
    "contactForm",
    "dashboard.signOut",
    "dashboard.userMenu",
    "docs",
    "footer.signup",
    "language",
    "nav",
    "search",
    "setupVideo",
    "theme",
    "waitlist",
  ],
  dashboard: [
    "billing.checkout",
    "billing.plans",
    "billing.upgrade",
    "common",
    "contactDialog",
    "dashboard.createProject",
    "dashboard.nav",
    "dashboard.profile",
    "dashboard.projectDetail",
    "dashboard.projectEdit",
    "dashboard.projects",
    "dashboard.settings.deleteAccount",
    "dashboard.settings.twoFactor",
    "dashboard.sidebar",
    "dashboard.signOut",
    "dashboard.userMenu",
    "errors",
    "loading",
    "theme",
  ],
  admin: [
    "admin",
    "common",
    "dashboard.nav",
    "dashboard.sidebar",
    "dashboard.signOut",
    "dashboard.userMenu",
    "loading",
    "theme",
  ],
} as const satisfies Record<string, readonly string[]>

export type MessageScope = keyof typeof MESSAGE_SCOPES

/**
 * The subset of `messages` under the given namespaces, at the same paths.
 * `"dashboard.nav"` copies `messages.dashboard.nav` and nothing else of
 * `dashboard`. A namespace the messages do not have is skipped: that a key
 * exists is `messages.test.ts`'s job, not this function's.
 */
export function pickMessages(messages: Messages, namespaces: readonly string[]): Messages {
  const out: Messages = {}
  for (const ns of namespaces) {
    const parts = ns.split(".")
    let from: unknown = messages
    for (const part of parts) {
      from = from && typeof from === "object" ? (from as Messages)[part] : undefined
    }
    if (from === undefined) continue
    let to = out
    for (const part of parts.slice(0, -1)) {
      to = (to[part] ??= {}) as Messages
    }
    to[parts[parts.length - 1]] = from
  }
  return out
}
