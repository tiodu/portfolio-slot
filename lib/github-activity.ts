/*
 * Reads GitHub's public contribution calendar: the same little HTML table
 * the profile page loads. No token, and nothing a signed-out visitor could
 * not see. One entry per day, oldest first.
 */
export type Day = { date: string; count: number; level: number };

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

export function parseCalendar(html: string): Day[] {
  // The number of contributions is only in each day's tooltip, tied to it by id.
  const counts = new Map<string, number>();
  for (const [, tag, text] of html.matchAll(/(<tool-tip\b[^>]*>)([^<]*)/g)) {
    const n = text.trim().match(/^(No|[\d,]+) contributions?\b/);
    const id = attr(tag, "for");
    if (n && id) counts.set(id, n[1] === "No" ? 0 : Number(n[1].replaceAll(",", "")));
  }
  const days = [...html.matchAll(/<td\b[^>]*\sdata-date="[^>]*>/g)].map(([tag]) => {
    const date = attr(tag, "data-date") ?? "", level = Number(attr(tag, "data-level")), count = counts.get(attr(tag, "id") ?? "");
    // GitHub changed its page: better no squares than wrong ones.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(level >= 0 && level <= 4) || count === undefined) throw new Error("GitHub's calendar has a new shape");
    return { date, count, level };
  });
  if (days.length < 360) throw new Error(`GitHub's calendar has only ${days.length} days`);
  return days.sort((a, b) => a.date.localeCompare(b.date));   // the table runs row by row, weekday by weekday
}
