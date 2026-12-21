/*
 * The share images (1200 x 630), one per page, drawn in Chrome from
 * card.html, which links the site's own token files. Change a token, run
 * npm run site:images, and the images follow.
 * Set in the site's Helvetica stack: run it on a Mac for real Helvetica.
 */
import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const executablePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));

export async function renderImages(pages) {
  if (!executablePath) throw new Error("Set CHROME_PATH to a Chrome or Chromium binary.");
  const out = resolve(import.meta.dirname, "../../public/instrument/media/share");
  mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630 });
    await page.goto(pathToFileURL(resolve(import.meta.dirname, "card.html")).href);
    for (const { id, card } of pages) {
      await page.evaluate(({ title, note, faces }) => {
        document.querySelector("h1").textContent = title;
        document.querySelector("h1").dataset.long = title.length > 40;
        document.querySelector(".note").textContent = note;
        document.querySelector(".reels").replaceChildren(...faces.map((f) => Object.assign(document.createElement("span"), { textContent: f })));
      }, card);
      const path = resolve(out, `${id}.png`);
      await page.screenshot({ path });
      console.log(`${id}.png ${Math.round(statSync(path).size / 1024)} KB`);
    }
  } finally {
    await browser.close();
  }
}
