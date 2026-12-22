/** Reports which commit is live, so a deploy can be checked from outside. */
export function GET() {
  return Response.json({
    status: "ok",
    commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
  });
}
