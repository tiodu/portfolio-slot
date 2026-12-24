import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCalendar } from "./github-activity";

const start = Date.UTC(2025, 11, 21);
const cell = (i: number, tip = i % 3 ? `${i === 4 ? "1,204" : i} contributions on a day.` : "No contributions on a day.") => {
  const date = new Date(start + i * 864e5).toISOString().slice(0, 10);
  return `<td tabindex="0" data-ix="0" style="width: 10px" data-date="${date}" id="c-${i}" data-level="${i % 3}" role="gridcell" class="ContributionCalendar-day"></td>
    <tool-tip id="t-${i}" for="c-${i}" popover="manual" class="sr-only">${tip}</tool-tip>`;
};
const order = Array.from({ length: 366 }, (_, i) => i).sort((a, b) => a % 7 - b % 7 || a - b);   // row by row, like GitHub

test("reads every day, in date order, with its count and level", () => {
  const days = parseCalendar(order.map((i) => cell(i)).join("\n"));
  assert.equal(days.length, 366);
  assert.deepEqual(days.slice(0, 2), [{ date: "2025-12-21", count: 0, level: 0 }, { date: "2025-12-22", count: 1, level: 1 }]);
  assert.equal(days[4].count, 1204);
  assert.equal(days.at(-1)?.date, "2026-12-21");
});

test("refuses a page it does not understand", () => {
  assert.throws(() => parseCalendar("<html>Sign in</html>"));
  assert.throws(() => parseCalendar(order.map((i) => cell(i, "Something else")).join("\n")));
});
