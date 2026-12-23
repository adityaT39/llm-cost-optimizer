import { connection } from "next/server";
import { getDatabase, hasDatabase } from "@/lib/db/client";

async function checkDatabase(): Promise<"ok" | "off" | "down"> {
  if (!hasDatabase()) return "off";
  try {
    // Reads a real table, so a missing migration counts as down.
    await getDatabase().query("select 1 from reports limit 1");
    return "ok";
  } catch {
    return "down";
  }
}

/** Reports which commit is live and whether the database answers. */
export async function GET() {
  await connection();
  const database = await checkDatabase();
  const isHealthy = database !== "down";

  return Response.json(
    {
      status: isHealthy ? "ok" : "error",
      commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
      database,
    },
    { status: isHealthy ? 200 : 503 },
  );
}
