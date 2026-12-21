/*
 * work/<slug>.html: the plain page for one case study, written by
 * scripts/site/build.mjs. The copy is already in the HTML, so this only
 * adds what the case view adds on the home page: clips that play on
 * screen, "On this page" jumps, and the theme.
 *
 * Concept: progressive enhancement. The page reads fine without this file.
 */
import { wireCase } from './views/case.js';
import { initThemeToggle } from './icon-bar.js';

const root = document.querySelector('.view-case');
root.querySelectorAll('video[controls]').forEach((v) => { v.controls = false; });
wireCase(root);
initThemeToggle();   // no toggle here: it only follows the saved theme
