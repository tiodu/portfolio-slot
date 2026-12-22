/* skills.html: the Skills page, opened from the icon bar. */
import { renderSkills } from './views/skills.js';
import { markCurrentPage, initThemeToggle, initHomeLink } from './icon-bar.js';

markCurrentPage();
initThemeToggle();
initHomeLink();
renderSkills(document.querySelector('#skills-list'));
