/*
 * The still covers (1120 x 700): the last frame of each live cover on home
 * (public/instrument/js/covers/). No-JS, reduced motion and the share images
 * use them. After changing a film: npm run site:covers, then site:images.
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve } from "node:path";
import { launch } from "./images.mjs";

const pub = resolve(import.meta.dirname, "../../public");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = createServer((req, res) => {
  const file = resolve(pub, `.${new URL(req.url, "http://x").pathname}`);
  if (!file.startsWith(pub) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

const browser = await launch();
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1120, height: 700 });
  await page.goto(`http://127.0.0.1:${server.address().port}/instrument/home.html?2d`);
  await page.waitForSelector(".live-cover");
  // One on top of the other, full size: the queue plays them in turn.
  await page.addStyleTag({ content: ".live-cover { position: fixed; inset: 0; z-index: 9999; }" });
  const slugs = await page.$$eval(".live-cover", (all) => all.map((el) => {
    document.body.append(Object.assign(document.createElement("div"), { className: "cover" }));
    document.body.lastChild.append(el);
    return el.className.match(/lc-(\S+)/)[1];
  }));
  for (const slug of slugs) {
    await page.waitForSelector(`.lc-${slug}[data-played]`);
    await new Promise((done) => setTimeout(done, 500));   // the last transition
    await page.$eval(`.lc-${slug}`, (el) => { el.style.zIndex = 99999; });
    await page.screenshot({ path: resolve(pub, `instrument/media/covers/${slug}.webp`), type: "webp", quality: 90 });
    await page.$eval(`.lc-${slug}`, (el) => el.remove());
    console.log(`${slug}.webp`);
  }
} finally {
  await browser.close();
  server.close();
}
