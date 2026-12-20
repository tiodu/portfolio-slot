/*
 * The build hash in the column home's footer. Rendered once at build time
 * into a static /build.json: Vercel sets VERCEL_GIT_COMMIT_SHA during the
 * build. Shown unlinked, because the repo is private.
 */
export const dynamic = "force-static";

export function GET() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA ?? "";
  return Response.json({ sha: sha.slice(0, 7) || "local" });
}
