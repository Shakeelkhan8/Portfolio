import { test, expect } from "@playwright/test";

/**
 * /terminal: typed commands, Tab completion, history and the quick-command
 * buttons. Project names come from the CMS, so the test reads them from
 * the terminal's own output instead of hard-coding them.
 */
test.describe("Terminal", () => {
  test("runs typed commands, completes with Tab and keeps history", async ({
    page,
  }) => {
    await page.goto("/terminal");
    await page.waitForLoadState("networkidle");
    const input = page.getByLabel("Terminal command");
    const log = page.getByRole("log", { name: "Terminal output" });

    await input.fill("projects");
    await input.press("Enter");
    // Scope to the last output: the welcome screen has its own <dl>.
    const firstSlug =
      (await log.locator(":scope > div").last().locator("dt").first().textContent())?.trim() ?? "";
    expect(firstSlug).toMatch(/^[a-z0-9-]+$/);

    // Tab completes a unique project prefix.
    await input.fill(`cat ${firstSlug.slice(0, 4)}`);
    await input.press("Tab");
    await expect(input).toHaveValue(new RegExp(`^cat ${firstSlug.slice(0, 4)}`));
    await input.fill(`cat ${firstSlug}`);
    await input.press("Enter");
    await expect(log.getByRole("link", { name: "Read the case study" }).last()).toHaveAttribute(
      "href",
      `/projects/${firstSlug}`,
    );

    // ↑ brings back the last command.
    await input.press("ArrowUp");
    await expect(input).toHaveValue(`cat ${firstSlug}`);

    await input.fill("nope");
    await input.press("Enter");
    await expect(log.getByText("command not found: nope", { exact: false })).toBeVisible();

    await input.fill("clear");
    await input.press("Enter");
    await expect(log.locator("p")).toHaveCount(0);
  });

  test("opens on the welcome screen", async ({ page }) => {
    await page.goto("/terminal");
    const log = page.getByRole("log", { name: "Terminal output" });
    await expect(log.getByText("Role", { exact: true })).toBeVisible();
    await expect(log.getByRole("button", { name: "projects" })).toBeVisible();
  });

  test("quick-command buttons work without typing", async ({ page }) => {
    await page.goto("/terminal");
    await page.waitForLoadState("networkidle");
    const log = page.getByRole("log", { name: "Terminal output" });
    await page.getByRole("group", { name: "Quick commands" }).getByRole("button", { name: "contact" }).click();
    await expect(log.locator('a[href^="mailto:"]')).toHaveCount(1);
    await expect(log.getByRole("link", { name: /contact form/ })).toHaveAttribute("href", "/#contact");
    // With a mouse the prompt takes focus back, ready for the next command.
    await expect(page.getByLabel("Terminal command")).toBeFocused();
  });

  test("the side tab opens the terminal and is hidden on it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/about");
    const tab = page.getByRole("link", { name: "Open the terminal version of this portfolio" });
    await expect(tab).toBeVisible();
    await tab.click();
    await expect(page).toHaveURL(/\/terminal$/);
    await expect(tab).toHaveCount(0);
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test("tapping whoami shows the answer without zooming or opening the keyboard", async ({
      page,
    }) => {
      await page.goto("/terminal");
      await page.waitForLoadState("networkidle");
      const input = page.getByLabel("Terminal command");
      const log = page.getByRole("log", { name: "Terminal output" });

      // iOS Safari zooms the page into any focused field under 16px.
      const fontSize = await input.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(fontSize).toBeGreaterThanOrEqual(16);

      await page.getByRole("group", { name: "Quick commands" }).getByRole("button", { name: "whoami" }).tap();
      await expect(log.getByText(/^Now: /)).toBeVisible();
      // Focusing the input on a phone would open the keyboard over the answer.
      await expect(input).not.toBeFocused();
    });
  });
});
