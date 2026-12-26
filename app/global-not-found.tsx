/* The 404 page, for every address that matches nothing. It borrows the
   instrument site's own stylesheets, so it follows the tokens and the
   saved light or dark theme. Its only client JavaScript is
   the page view count. */
/* Links to / are plain on purpose: <Link> would open app/page.tsx, the old cabinet. */
/* eslint-disable @next/next/no-sync-scripts, @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found, Eduardo de Souza",
  description: "That address is not on this site.",
  icons: {
    icon: { url: "/instrument/media/icons/favicon-96.png", type: "image/png", sizes: "96x96" },
    apple: "/instrument/media/icons/touch-icon.png",
  },
};

const styles = ["tokens", "site", "home", "pages", "not-found"];

export default function GlobalNotFound() {
  return (
    // theme-init.js sets data-theme before React wakes up.
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <script src="/instrument/js/theme-init.js" />
        {styles.map((name) => (
          <link key={name} rel="stylesheet" href={`/instrument/css/${name}.css`} />
        ))}
      </head>
      <body className="column-home sub-page">
        <div className="col">
          <header className="intro">
            <div className="intro-id">
              <a className="home-link" href="/" aria-label="Eduardo de Souza, back to home">
                <img className="avatar" src="/instrument/media/avatar.webp" alt="" width={128} height={128} />
                <span className="intro-text">
                  <span className="name">Eduardo de Souza</span>
                  <span className="role">Product Designer</span>
                </span>
              </a>
            </div>
          </header>
          <main className="page-main">
            <div className="nf-reels" aria-hidden="true">
              <span>4</span>
              <span>0</span>
              <span>4</span>
            </div>
            <h1 className="nf-title">Page not found</h1>
            <p className="nf-note">That address is not on this site.</p>
            <ul className="links">
              <li><a href="/">Back to the machine</a></li>
              <li><a href="/#work">All work</a></li>
              <li><a href="/instrument/skills.html">Skills</a></li>
              <li><a href="/instrument/resources.html">Links</a></li>
            </ul>
          </main>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
