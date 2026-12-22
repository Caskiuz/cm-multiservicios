import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test.describe("Móvil", () => {
  test("el menú se abre, bloquea el scroll y se cierra con Escape", async ({
    page,
  }) => {
    await page.goto("/");
    const dialog = page.locator("dialog.mobile-menu");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await expect(dialog).toHaveJSProperty("open", true);
    await expect(page.locator("html")).toHaveClass(/scroll-locked/);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveJSProperty("open", false);
    await expect(page.locator("html")).not.toHaveClass(/scroll-locked/);
    await expect(page.getByRole("button", { name: "Abrir menú" })).toBeFocused();
  });

  test("los enlaces del menú navegan y cierran el panel", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page
      .locator("dialog.mobile-menu")
      .getByRole("link", { name: "Empresa", exact: true })
      .click();
    await expect(page).toHaveURL(/\/empresa$/);
    await expect(page.locator("dialog.mobile-menu")).toHaveJSProperty(
      "open",
      false,
    );
  });

  test("no hay desbordamiento horizontal", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
