/*
 * Reads the design tokens out of the stylesheets the page has loaded.
 *
 * Concept: one source of truth. tokens.css, home.css and pages.css say
 * what every token is. This file copies those rules, as written, onto
 * [data-mode="light"] and [data-mode="dark"], so any box on the page can
 * be put in either theme whatever the page itself is wearing. The rules
 * are copied as text (var(--ink), not #141414), so a token built from
 * other tokens is worked out again inside the box.
 */
const LIGHT = ':root';
const DARK = ':root[data-theme="dark"]';

function collect(selector) {
  const found = new Map();
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }   // another origin: not ours
    for (const rule of rules) {
      if (rule.selectorText !== selector) continue;
      for (const prop of rule.style) {
        if (prop.startsWith('--') || prop === 'color-scheme') found.set(prop, rule.style.getPropertyValue(prop).trim());
      }
    }
  }
  return found;
}

export const light = collect(LIGHT);
export const dark = collect(DARK);

const block = (mode, tokens) => `[data-mode="${mode}"] { ${[...tokens].map(([k, v]) => `${k}: ${v};`).join(' ')} }`;

/** Make [data-mode] boxes work. Tokens that only exist in dark are cleared in light. */
export function installModes() {
  const darkOnly = [...dark.keys()].filter((k) => k.startsWith('--') && !light.has(k)).map((k) => [k, 'initial']);
  const style = document.createElement('style');
  style.textContent = [
    block('light', new Map([['color-scheme', 'light'], ...light, ...darkOnly])),
    block('dark', new Map([...light, ...dark])),
  ].join('\n');
  document.head.append(style);
}

/** True if the CSS still has this token. Warns if not, so a stale note is noticed. */
export function known(name) {
  const ok = light.has(name) || dark.has(name);
  if (!ok) console.warn(`[system] ${name} has a note in system-notes.js but is not in the CSS.`);
  return ok;
}

/** How many tokens dark mode gives a different value. */
export const swapped = () => [...dark].filter(([k, v]) => k.startsWith('--') && light.get(k) !== v).length;
