/* work/<slug>.html, show-first variant. The page is complete without this
   file: it wires the carousel and follows the saved light or dark theme. */
import { wireShow } from './views/show.js';
import { initThemeToggle } from './icon-bar.js';

initThemeToggle();   // no toggle here: it only follows the saved theme
wireShow(document.querySelector('.show'));
