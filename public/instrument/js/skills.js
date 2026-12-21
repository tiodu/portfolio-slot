/*
 * Skills: the Claude Code skills I have written, then the ones I use from
 * others. Plain data, like side-projects.js. Each entry links to its
 * SKILL.md, so a reader can open the real file. Public files only: never
 * link to a private repo or a file on a laptop.
 *
 * Rule: a skill goes in `built` only if Eduardo wrote it. `installed`
 * lists skills he has installed, credited to their source repo.
 *
 *   name  the slash command, without the slash
 *   what  one plain line, what it does
 *   href  the public SKILL.md (omit while it is [TODO]; the row shows as text)
 */

const sbb = (name) => `https://github.com/tiodu/sportsbookbar/blob/main/.claude/skills/${name}/SKILL.md`;
const matt = (group, name) => `https://github.com/mattpocock/skills/blob/main/skills/${group}/${name}/SKILL.md`;

export const skills = {
  built: [
    { name: 'art-direction', what: 'Palette, light, type and material rules for SportsbookBar', href: sbb('art-direction') },
    { name: 'demo-script', what: 'The five-minute demo every change is checked against', href: sbb('demo-script') },
    { name: 'pub-identity', what: 'The pub, its landlord, the regulars and the club crests', href: sbb('pub-identity') },
    { name: 'pub-voice', what: 'The writing voice for every line in the pub', href: sbb('pub-voice') },
    { name: '[TODO]', what: 'Banner automation skills [TODO]: waiting on the files and a public link' },
  ],
  installed: [
    { name: 'grill-me', what: 'Interviews me until a plan holds up', href: matt('productivity', 'grill-me') },
    { name: 'prototype', what: 'Throwaway prototype to answer one design question', href: matt('engineering', 'prototype') },
    { name: 'to-spec', what: 'Turns a conversation into a spec', href: matt('engineering', 'to-spec') },
    { name: 'to-tickets', what: 'Breaks a spec into small tickets', href: matt('engineering', 'to-tickets') },
    { name: 'tdd', what: 'Test first, red then green', href: matt('engineering', 'tdd') },
    { name: 'diagnosing-bugs', what: 'A loop for hard bugs and slow pages', href: matt('engineering', 'diagnosing-bugs') },
    { name: 'handoff', what: 'Packs a session up for the next agent', href: matt('productivity', 'handoff') },
    { name: 'extract-taste', what: 'Turns a visual reference into a canvas of its taste', href: 'https://github.com/ibelick/skills/blob/main/skills/extract-taste/SKILL.md' },
  ],
};
