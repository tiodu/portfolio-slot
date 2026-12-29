/*
 * Cut-outs of the real 3D cabinets for the share images: opens the home
 * page, lands the reels, hides everything but the canvas and takes the
 * picture. Run it only when a cabinet changes: npm run site:cabinet.
 *
 * The page loads three.js from its CDN. Offline, point THREE_DIR at an
 * unpacked copy of the same version.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { launch } from "./images.mjs";

const pub = resolve(import.meta.dirname, "../../public");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer((req, res) => {
  const path = resolve(pub, `.${decodeURIComponent(new URL(req.url, "http://localhost").pathname)}`);
  try {
    if (!path.startsWith(pub + sep)) throw new Error("outside public");
    const file = readFileSync(path);
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(file);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const browser = await launch(["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]);
try {
  await Promise.all([["day", "light"], ["night", "dark"]].map(async ([name, scheme]) => {
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
    // Not a first visit, or the picture is of the cabinet being sketched (js/name-reel.js).
    await page.evaluateOnNewDocument((key) => sessionStorage.setItem(key, "1"), "site.nameReel");
    if (process.env.THREE_DIR) {
      await page.setRequestInterception(true);
      page.on("request", (req) => {
        const file = req.url().match(/\/three@[\d.]+\/(.+)$/)?.[1];
        if (!file) return req.continue();
        return req.respond({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: readFileSync(resolve(process.env.THREE_DIR, file)) });
      });
    }
    await page.goto(`http://127.0.0.1:${server.address().port}/instrument/home.html?3d`);
    await page.waitForFunction("document.body?.dataset.engine === 'webgl'", { timeout: 60000 });
    await page.addStyleTag({ content: `
      html, body { background: none !important; }
      body * { visibility: hidden !important; }
      #stage, #stage canvas { visibility: visible !important; opacity: 1 !important; }
    ` });
    const clip = await page.evaluate(() => {
      window.__portfolio.machine.jump({ blend: 0, centred: 0, study: 0 });   // 01, 01, 01
      const slot = document.querySelector("#machine-slot").getBoundingClientRect();
      return { x: slot.x - 60, y: slot.y - 20, width: slot.width + 120, height: slot.height + 40 };
    });
    await page.screenshot({ path: resolve(import.meta.dirname, `cabinet-${name}.webp`), type: "webp", quality: 92, omitBackground: true, clip });
    console.log(`cabinet-${name}.webp`);
  }));
} finally {
  await browser.close();
  server.close();
}
