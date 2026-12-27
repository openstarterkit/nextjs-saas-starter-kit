import { test, expect } from "@playwright/test"

/**
 * The site search, from the keyboard alone: open, move, go, close. It names no
 * guide and no release, so it still holds once the content is yours.
 */

test("Ctrl+K searches the docs and Enter opens the selected page", async ({ page }) => {
  await page.goto("/docs")
  await expect(page.locator("aside kbd")).toBeVisible()
  const dialog = page.getByRole("dialog", { name: "Search the docs" })

  // The shortcut is listened for once the page is interactive.
  await expect(async () => {
    if (!(await dialog.isVisible())) await page.keyboard.press("Control+k")
    await expect(dialog).toBeVisible({ timeout: 1_000 })
  }).toPass()

  const options = dialog.getByRole("option")
  await expect(options.first()).toHaveAttribute("aria-selected", "true")
  await page.keyboard.press("ArrowDown")
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true")

  const href = await options.nth(1).getAttribute("href")
  expect(href).toMatch(/^\/docs\//)
  await page.keyboard.press("Enter")
  await page.waitForURL(`**${href}`)
  await expect(dialog).toHaveCount(0)
})

test("the changelog searches itself and the blog, and says when nothing matches", async ({ page }) => {
  await page.goto("/changelog")
  const button = page.getByRole("button", { name: "Search changelog and blog" })
  const dialog = page.getByRole("dialog", { name: "Search changelog and blog" })
  await expect(async () => {
    if (!(await dialog.isVisible())) await button.click({ timeout: 1_000 })
    await expect(dialog).toBeVisible({ timeout: 1_000 })
  }).toPass()

  await expect(dialog.getByRole("option").first()).toHaveAttribute("href", /^\/(changelog|blog)\//)
  await dialog.getByRole("combobox").fill("zzqqxx")
  await expect(dialog.getByRole("status")).toContainText("Nothing found")
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  // Back where the keyboard was, not at the top of the page.
  await expect(button).toBeFocused()
})
