/* skills.html: the Skills page, opened from the icon bar. */
import { renderSkills } from './views/skills.js';
import { markCurrentPage } from './icon-bar.js';

markCurrentPage();
renderSkills(document.querySelector('#skills-list'));
