import { beforeEach } from "vitest";
import { getDatabase } from "@/lib/db/client";

const name = new URL(process.env.DATABASE_URL ?? "postgres://none/none")
  .pathname;
if (!name.endsWith("_test")) {
  throw new Error(
    "These tests empty the database. Set DATABASE_URL to one whose name ends in _test.",
  );
}

beforeEach(async () => {
  await getDatabase().query("truncate reports, leads, usage_counters");
});
