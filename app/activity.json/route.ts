/*
 * The home page's GitHub activity, as /activity.json.
 *
 * Concept: incremental static regeneration. The file is made at build time
 * and served like any static file. Once it is an hour old, the next visit
 * still gets the old copy at once while the server makes a new one behind
 * it. So nobody waits for GitHub, and visitors' browsers never talk to it.
 */
import { parseCalendar } from "@/lib/github-activity";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  try {
    const res = await fetch("https://github.com/users/tiodu/contributions", { next: { revalidate }, signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    return Response.json({ days: parseCalendar(await res.text()) });
  } catch (err) {
    // Live, an error keeps the last good copy. A build has none, and a missing
    // graph is no reason to stop a deploy: the page hides itself without days.
    if (process.env.NEXT_PHASE !== "phase-production-build") throw err;
    console.warn("activity.json: built without days.", err);
    return Response.json({ days: [] });
  }
}
