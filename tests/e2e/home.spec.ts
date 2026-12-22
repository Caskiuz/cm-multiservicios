import { expect, test } from "@playwright/test";

test.describe("Home cinematográfica", () => {
  test("muestra portada, navegación y secciones principales", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveAccessibleName(
      /todo lo que tu espacio necesita, en un solo lugar/i,
    );
    await expect(
      page.getByRole("navigation", { name: "Navegación principal" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Un oficio para cada detalle/i }),
    ).toBeAttached();
    await expect(
      page.getByRole("link", { name: "Pedir cotización" }).first(),
    ).toBeVisible();
  });

  test("la cabecera se oculta al bajar y reaparece al subir", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() =>
      document.documentElement.classList.contains("lenis"),
    );
    const header = page.locator(".site-header");
    await expect(header).not.toHaveClass(/is-hidden/);
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(header).toHaveClass(/is-hidden/);
    await page.evaluate(() => window.scrollBy(0, -320));
    await expect(header).not.toHaveClass(/is-hidden/);
  });

  test("la escena exterior 3D avanza con el scroll", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#act-obra");
    await section.evaluate((element) => {
      window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top);
    });
    await expect(section).toHaveAttribute("data-motion", "motion", {
      timeout: 90_000,
    });
    await section.evaluate((element) => {
      const node = element as HTMLElement;
      const distance = node.offsetHeight - window.innerHeight;
      window.scrollTo(
        0,
        window.scrollY + node.getBoundingClientRect().top + distance * 0.72,
      );
    });
    await expect(section.locator(".sequence-stage-meta")).toContainText(
      "Fase 03 / 03",
    );
    const canvas = await section.locator("canvas").evaluate((element: HTMLCanvasElement) => ({
      width: element.width,
      height: element.height,
    }));
    expect(canvas.width).toBeGreaterThan(600);
    expect(canvas.height).toBeGreaterThan(300);
  });

  test("el gancho 3D del cierre se monta y dibuja", async ({ page }) => {
    await page.goto("/");
    await page.locator(".orange-cta").evaluate((element) => {
      window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top);
    });
    await expect(page.locator(".hook-art")).toHaveClass(/is-ready/, {
      timeout: 90_000,
    });
    const canvas = await page.locator(".hook-art canvas").evaluate(
      (element: HTMLCanvasElement) => ({
        width: element.width,
        height: element.height,
      }),
    );
    expect(canvas.width).toBeGreaterThan(300);
    expect(canvas.height).toBeGreaterThan(300);
  });

  test("el contacto por WhatsApp y la zona de servicio son visibles", async ({
    page,
  }) => {
    await page.goto("/");
    const headerWhatsapp = page.locator(".header-whatsapp");
    await expect(headerWhatsapp).toBeVisible();
    await expect(headerWhatsapp).toHaveAttribute(
      "href",
      "https://wa.me/34655360118",
    );
    await expect(headerWhatsapp).toContainText("655 36 01 18");
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.locator(".footer-contact")).toContainText("WhatsApp");
    await expect(page.locator(".footer-contact")).toContainText("Soria");

    await page.goto("/contacto");
    await expect(
      page
        .locator(".page-hero-actions")
        .getByRole("link", { name: /whatsapp/i }),
    ).toBeVisible();
    await expect(page.locator(".contact-channels")).toContainText(
      "655 36 01 18",
    );
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  });
});
