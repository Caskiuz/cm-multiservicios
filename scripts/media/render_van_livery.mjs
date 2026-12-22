/**
 * Genera los vinilos transparentes que se aplican sobre las furgonetas.
 * Requiere las fuentes locales, el emblema limpio y Playwright instalado.
 *
 *   node scripts/media/render_van_livery.mjs
 *
 * Las imágenes de salida se quedan en assets-src/livery y se usan después
 * desde scripts/media/apply_van_livery.py.
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const phone = process.env.VAN_PHONE || "655 36 01 18";
const outputDir = path.join(root, "assets-src", "livery");
fs.mkdirSync(outputDir, { recursive: true });

const b64 = (relativePath) =>
  fs.readFileSync(path.join(root, relativePath)).toString("base64");

const fontCss = `
@font-face{font-family:'AB';src:url(data:font/woff2;base64,${b64("src/app/fonts/archivo-black-latin-400-normal.woff2")}) format('woff2');font-weight:400;font-style:normal;}
@font-face{font-family:'AR';src:url(data:font/woff2;base64,${b64("src/app/fonts/archivo-latin-wght-normal.woff2")}) format('woff2');font-weight:100 900;font-style:normal;}
@font-face{font-family:'PM';src:url(data:font/woff2;base64,${b64("src/app/fonts/ibm-plex-mono-latin-500-normal.woff2")}) format('woff2');font-weight:500;font-style:normal;}
`;
const baseCss = `
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:transparent}
img{display:block}
.phone-band{display:flex;align-items:center;justify-content:center;background:#f47b1b;color:#111315;border-radius:24px;overflow:hidden}
.phone-label{font-family:PM;font-weight:500;letter-spacing:.14em;white-space:nowrap}
.phone-number{font-family:AB;font-weight:400;letter-spacing:-.02em;white-space:nowrap}
`;
const emblem = `data:image/png;base64,${b64("public/brand/emblem.png")}`;

const wide = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${baseCss}
.wide{width:1600px;height:840px;display:flex;flex-direction:column;justify-content:space-between;padding:34px 44px 28px}
.wide .logo-row{display:flex;align-items:center;gap:42px;height:484px;padding:0 12px}
.wide .emblem{width:390px;height:auto;flex:none}
.wide .wordmark{display:flex;flex-direction:column;align-items:flex-start;color:#071c31}
.wide .cm{font-family:AB;font-weight:400;font-size:300px;line-height:.7;letter-spacing:-.035em}
.wide .multi{font-family:AR;font-weight:800;font-size:62px;line-height:1;letter-spacing:.085em;margin-top:24px;white-space:nowrap}
.wide .tagline{font-family:PM;font-weight:500;font-size:25px;line-height:1.2;letter-spacing:.14em;margin-top:18px;white-space:nowrap}
.wide .phone-band{height:246px;gap:32px}
.wide .phone-label{font-size:34px}
.wide .phone-number{font-size:188px;line-height:.8}
</style></head><body><div class="wide">
  <div class="logo-row">
    <img class="emblem" src="${emblem}" alt="" />
    <div class="wordmark"><div class="cm">CM</div><div class="multi">MULTISERVICIOS</div><div class="tagline">SOLUCIONES EN UN SOLO LUGAR</div></div>
  </div>
  <div class="phone-band"><span class="phone-label">TEL.</span><span class="phone-number">${phone}</span></div>
</div></body></html>`;

const compact = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${baseCss}
.compact{width:1100px;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:34px 40px 30px}
.compact .emblem{width:300px;height:auto}
.compact .wordmark{display:flex;flex-direction:column;align-items:center;color:#071c31;margin-top:4px}
.compact .cm{font-family:AB;font-weight:400;font-size:226px;line-height:.7;letter-spacing:-.03em}
.compact .multi{font-family:AR;font-weight:800;font-size:47px;line-height:1;letter-spacing:.09em;margin-top:22px;white-space:nowrap}
.compact .tagline{font-family:PM;font-weight:500;font-size:21px;line-height:1.2;letter-spacing:.12em;margin-top:16px;white-space:nowrap}
.compact .phone-band{width:100%;height:214px;gap:0}
.compact .phone-number{font-size:145px;line-height:.8}
</style></head><body><div class="compact">
  <img class="emblem" src="${emblem}" alt="" />
  <div class="wordmark"><div class="cm">CM</div><div class="multi">MULTISERVICIOS</div><div class="tagline">SOLUCIONES EN UN SOLO LUGAR</div></div>
  <div class="phone-band"><span class="phone-number">${phone}</span></div>
</div></body></html>`;

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
});

for (const [name, html, width, height] of [
  ["wide", wide, 1600, 840],
  ["compact", compact, 1100, 900],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(250);

  const dimensions = await page.evaluate(() => {
    const bounds = document.body.firstElementChild.getBoundingClientRect();
    const phoneBounds = document
      .querySelector(".phone-number")
      .getBoundingClientRect();
    const labelElement = document.querySelector(".phone-label");
    const labelBounds = labelElement?.getBoundingClientRect();
    return {
      body: [bounds.width, bounds.height],
      phone: [phoneBounds.left, phoneBounds.width, phoneBounds.height],
      label: labelBounds ? [labelBounds.left, labelBounds.width] : null,
      scroll: [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ],
    };
  });

  const [bodyWidth, bodyHeight] = dimensions.body;
  const [phoneLeft, phoneWidth] = dimensions.phone;
  if (phoneLeft + phoneWidth > bodyWidth - 20) {
    throw new Error(`${name}: phone number overflows the livery`);
  }

  await page.screenshot({
    path: path.join(outputDir, `van-livery-${name}.png`),
    omitBackground: true,
  });
  console.log(name, `${bodyWidth}x${bodyHeight}`, dimensions);
  await page.close();
}

await browser.close();
