import { expect, test } from "@playwright/test";

test.describe("Páginas interiores", () => {
  test("la galería filtra y el lightbox navega con teclado", async ({ page }) => {
    await page.goto("/trabajos");
    await expect(
      page.getByRole("heading", { name: /Hecho con oficio/i }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Construcción", exact: true }).click();
    await expect(page.locator(".gallery-card")).toHaveCount(3);

    await page.locator(".gallery-card").first().click();
    const dialog = page.locator("dialog.lightbox");
    await expect(dialog).toHaveJSProperty("open", true);
    await expect(dialog.getByRole("heading").first()).toContainText(
      /Casa terminada/i,
    );
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("heading").first()).toContainText(
      /Estructura en obra/i,
    );
    await page.getByRole("button", { name: "Cerrar imagen" }).click();
    await expect(dialog).toHaveJSProperty("open", false);
    await expect(page.locator("html")).not.toHaveClass(/scroll-locked/);
  });

  test("el formulario valida en cliente antes de enviar", async ({ page }) => {
    await page.goto("/contacto");
    await page.getByRole("button", { name: /Enviar solicitud/i }).click();
    await expect(page.locator(".form-error")).toContainText(
      "Revisa los campos marcados.",
    );
    await expect(page.locator("#quote-name-error")).toBeVisible();
    await expect(page.locator("#quote-contact-error")).toBeVisible();
    await expect(page.locator("#quote-service-error")).toBeVisible();
    await expect(page.locator("#quote-message-error")).toBeVisible();
    await expect(page.locator("#quote-consent-error")).toBeVisible();
  });

  test("una ruta inexistente muestra la página 404", async ({ page }) => {
    await page.goto("/no-existe");
    await expect(page.locator("h1")).toContainText(/esta página/i);
  });
});
