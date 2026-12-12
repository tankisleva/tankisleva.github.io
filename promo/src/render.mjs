/**
 * Renders banners.html into the files the carousel downloads:
 *   ../img/<id>.webp       — card art, 640×168 (2× of 320×84)
 *   ../img/<id>-icon.png   — app icon, transparent 64×64
 *
 * Needs playwright-core and Google Chrome:  npm i --no-save playwright-core && node render.mjs
 * (or set PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core). WebP via `cwebp` (brew install webp).
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "img");

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.goto("file://" + path.join(here, "banners.html"));
await page.evaluate(() => document.fonts.ready);

for (const art of await page.$$(".art")) {
  const id = await art.getAttribute("id");
  const png = path.join(out, `${id}.png`);
  await art.screenshot({ path: png });
  execFileSync("cwebp", ["-quiet", "-q", "90", "-m", "6", png, "-o", path.join(out, `${id}.webp`)]);
  execFileSync("rm", [png]);
  console.log("art ", id);
}
for (const icon of await page.$$(".icon")) {
  const id = (await icon.getAttribute("id")).replace("icon-", "");
  await icon.screenshot({ path: path.join(out, `${id}-icon.png`), omitBackground: true });
  console.log("icon", id);
}
await browser.close();
