import { test, expect } from "@playwright/test"

/**
 * The dashboard's navigation at the three widths it changes at.
 *
 * Below 640px the hamburger opens the sidebar over the whole screen, with the
 * account row at its foot; from 640 to 700px the sidebar is on screen with its
 * icons only; from 700px it is open. A breakpoint that drifts in one of the
 * layouts, or a class that stops matching, shows here as the wrong one of the
 * three, instead of on a customer's phone.
 */

const password = "correct horse battery staple"
const freshEmail = () => `e2e-nav-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`

test("the sidebar is a full-screen menu on a phone, icons from 640px, open from 700px", async ({ page }) => {
  await page.goto("/signup")
  await page.getByPlaceholder("you@example.com").fill(freshEmail())
  await page.getByPlaceholder(/Password/).fill(password)
  await page.getByRole("button", { name: "Create account" }).click()
  await page.waitForURL("**/dashboard", { timeout: 20_000 })

  const openNav = page.getByRole("button", { name: "Open navigation" })
  const sidebar = page.locator("aside")

  await page.setViewportSize({ width: 390, height: 844 })
  await expect(sidebar).toBeHidden()
  await openNav.click()
  const panel = page.getByRole("dialog", { name: "Menu" })
  await expect(panel.getByRole("link", { name: "Projects" })).toBeInViewport()
  const account = panel.getByRole("button", { name: "Open account menu" })
  await expect(account).toBeInViewport({ ratio: 1 })
  await account.click()
  await expect(page.getByRole("menuitem", { name: "Log out" })).toBeInViewport({ ratio: 1 })
  await page.keyboard.press("Escape")
  await panel.getByRole("link", { name: "Projects" }).click()
  await page.waitForURL("**/dashboard/projects")
  await expect(panel).toHaveCount(0)

  await page.setViewportSize({ width: 680, height: 800 })
  await expect(openNav).toBeHidden()
  await expect.poll(async () => (await sidebar.boundingBox())?.width).toBe(64)

  await page.setViewportSize({ width: 900, height: 800 })
  await expect.poll(async () => (await sidebar.boundingBox())?.width).toBe(240)
})

test("a sidebar collapsed on a wide screen still shows its labels in the phone's menu", async ({ page }) => {
  await page.goto("/signup")
  await page.getByPlaceholder("you@example.com").fill(freshEmail())
  await page.getByPlaceholder(/Password/).fill(password)
  await page.getByRole("button", { name: "Create account" }).click()
  await page.waitForURL("**/dashboard", { timeout: 20_000 })

  // The switch saves its choice in the browser, so it outlives the width.
  await page.setViewportSize({ width: 900, height: 800 })
  await page.getByRole("button", { name: "Collapse sidebar" }).click()
  await expect.poll(async () => (await page.locator("aside").boundingBox())?.width).toBe(64)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole("button", { name: "Open navigation" }).click()
  const panel = page.getByRole("dialog", { name: "Menu" })
  await expect(panel.getByText("Projects", { exact: true })).toBeVisible()
})
