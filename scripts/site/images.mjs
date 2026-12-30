/*
 * The share images (1200 x 630), one per page, drawn in Chrome from
 * card.html, which links the site's own token files. Change a token, run
 * npm run site:images, and the images follow.
 * Set in the site's Helvetica stack: run it on a Mac for real Helvetica.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const executablePath = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));

export function launch(args = []) {
  if (!executablePath) throw new Error("Set CHROME_PATH to a Chrome or Chromium binary.");
  return puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage", ...args] });
}

const site = resolve(import.meta.dirname, "../../public/instrument");
const dataUrl = (path) => `data:image/webp;base64,${readFileSync(path).toString("base64")}`;

export async function renderImages(pages, name) {
  const out = resolve(site, "media/share");
  mkdirSync(out, { recursive: true });
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630 });
    await page.goto(pathToFileURL(resolve(import.meta.dirname, "card.html")).href);
    // The first card would be measured with a stand-in font.
    await page.evaluate(() => Promise.all(["700 92px", "600 35px"].map((f) => document.fonts.load(`${f} "Bricolage Grotesque"`))));
    for (const { id, card } of pages) {
      const art = card.cover ? resolve(site, card.cover) : resolve(import.meta.dirname, `cabinet-${card.look}.webp`);
      await page.evaluate(async ({ title, note, ground, look = "cover" }, who, src) => {
        const $ = (s) => document.querySelector(s);
        document.documentElement.dataset.theme = look === "night" ? "dark" : "light";
        document.body.dataset.look = look;
        $("h1").textContent = title;
        $(".note").textContent = note;
        $(".who b").textContent = who;
        $(".who").classList.toggle("is-photo", title === who);   // the title already says it
        $(".art").src = src;
        await $(".art").decode();
        if (look !== "cover") return;
        // An article's banner is wider than a cover, so it leaves the title a little more room.
        $(".art").style.width = $(".art").naturalWidth / $(".art").naturalHeight > 1.7 ? "732px" : "";
        // The card takes the cover's own flat colour, read from its corner. `ground` is for a picture without one.
        const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
        if (ground) { ctx.fillStyle = ground; ctx.fillRect(0, 0, 1, 1); } else ctx.drawImage($(".art"), 0, 0);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        document.body.style.setProperty("--cover", `rgb(${r} ${g} ${b})`);
        document.body.style.setProperty("--on-cover", 0.299 * r + 0.587 * g + 0.114 * b > 140 ? "#141414" : "#fff");
      }, card, name, dataUrl(art));
      const path = resolve(out, `${id}.jpg`);
      await page.screenshot({ path, type: "jpeg", quality: 90 });
      console.log(`${id}.jpg ${Math.round(statSync(path).size / 1024)} KB`);
    }
  } finally {
    await browser.close();
  }
}
