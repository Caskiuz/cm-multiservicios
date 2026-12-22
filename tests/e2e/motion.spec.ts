import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Movimiento reducido", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("las escenas pasan a modo estático y el contenido sigue disponible", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#hero")).toHaveAttribute("data-motion", "static");
    await expect(page.locator("#act-obra")).toHaveAttribute(
      "data-motion",
      "static",
    );
    await expect(
      page.locator("#act-obra .sequence-stage-list"),
    ).toBeVisible();
    await expect(page.locator(".hook-art")).not.toHaveClass(/is-ready/);
    await expect(page.locator(".hook-art .hook-fallback")).toBeVisible();
  });

  test("la portada no tiene violaciones automáticas de accesibilidad", async ({
    page,
  }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("Landscape corto", () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test("usa el layout apilado para no recortar la portada", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hero")).toHaveAttribute("data-motion", "static");
    await expect(page.locator("#act-obra")).toHaveAttribute(
      "data-motion",
      "static",
    );
    await expect(
      page.locator("#act-obra .sequence-stage-list"),
    ).toBeVisible();
  });
});
