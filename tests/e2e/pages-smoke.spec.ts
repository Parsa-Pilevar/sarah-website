import { test, expect } from "@playwright/test"

const siteUrl = process.env.SITE_URL || "https://www.sarahrowlesedd.com"

const pages = [
  { path: "/", title: /^Sarah Rowles EdD \| Researcher in Higher Art Education and Pedagogy$/ },
  { path: "/q-art", title: /^Q-Art \| Sarah Rowles EdD$/ },
  { path: "/research", title: /^Research \| Sarah Rowles EdD$/ },
  { path: "/work", title: /^Work \| Sarah Rowles EdD$/ },
  { path: "/contact", title: /^Contact \| Sarah Rowles EdD$/ },
]

test.describe("page smoke tests", () => {
  for (const { path, title } of pages) {
    test(`${path} loads with a 200 response, correct title, and no console errors`, async ({ page }) => {
      const consoleErrors: string[] = []
      page.on("console", (msg) => {
        if (msg.type() !== "error") return
        const text = msg.text()
        // dev-only React warning, its own text says it never fires in production
        if (text.startsWith("eval() is not supported in this environment")) return
        // dev-only Vercel Analytics debug script, blocked by the CSP; production loads analytics same-origin
        if (text.includes("va.vercel-scripts.com")) return
        consoleErrors.push(text)
      })
      page.on("pageerror", (err) => consoleErrors.push(err.message))

      const response = await page.goto(path)
      expect(response?.ok()).toBeTruthy()
      await expect(page).toHaveTitle(title)
      await expect(page.locator("footer").getByRole("link", { name: "Site by Parsa Pilevar" })).toHaveAttribute(
        "href",
        "https://www.linkedin.com/in/parsa-pilevar-41351b28a",
      )
      expect(consoleErrors, `console errors on ${path}:\n${consoleErrors.join("\n")}`).toEqual([])
    })
  }

  for (const { path, title, canonical } of [
    { path: "/", title: "Sarah Rowles EdD | Researcher in Higher Art Education and Pedagogy", canonical: siteUrl },
    { path: "/research", title: "Research | Sarah Rowles EdD", canonical: `${siteUrl}/research` },
  ]) {
    test(`${path} has the expected title and canonical link`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveTitle(title)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical)
    })
  }

  test("unknown route renders a not-found page instead of crashing", async ({ page }) => {
    const response = await page.goto("/this-route-does-not-exist")
    expect(response?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible()
  })

  for (const path of ["/news", "/teaching", "/education"]) {
    test(`removed route ${path} returns 404`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(404)
    })
  }

  // The dataset is empty in dev and CI, so showSpotlight is unset and Spotlight must stay hidden.
  test("/research hides Spotlight when it isn't switched on", async ({ page }) => {
    await page.goto("/research")
    await expect(page.getByRole("heading", { level: 1, name: "Research" })).toBeVisible()
    await expect(page.getByRole("heading", { name: /spotlight/i })).toHaveCount(0)
    await expect(page.locator('a[href="#spotlight"]')).toHaveCount(0)
    await expect(page.locator("#spotlight")).toHaveCount(0)
  })
})
