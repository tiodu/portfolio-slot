/*
 * Side projects: things built outside the day job. Plain data, like
 * content.js and more-work.js. The home page renders whatever is here, in
 * this order, so adding a project is one more object in the list.
 *
 * Rule: only facts the project itself states (its README, CLAUDE.md and
 * commit history). Anything else is a visible [TODO].
 *
 *   title  name as it should read on the page
 *   blurb  one line, what it is
 *   year   year of the first commit
 *   href   where it lives (repo or live URL)
 */

export const sideProjects = [
  {
    title: 'SportsbookBar',
    blurb: 'A sportsbook as a place, not a list: an Irish pub game with a zodiac football league on the telly. Play money only.',
    year: '2026',
    href: 'https://github.com/tiodu/sportsbookbar',
  },
  {
    title: 'Gym card',
    blurb: 'My workout card for the gym, on my phone. Each set logs its weight, shows the last one with a trend arrow and keeps a history.',
    year: '2026',
    href: 'https://github.com/tiodu/Gym-card',
  },
];
