/* skills.html: the Skills page, opened from the icon bar. */
import { renderSkills } from './views/skills.js';
import { markCurrentPage, initThemeToggle } from './icon-bar.js';

markCurrentPage();
initThemeToggle();
renderSkills(document.querySelector('#skills-list'));
