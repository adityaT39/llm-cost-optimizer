/**
 * Runs before each Vercel build. Only production migrates the database, so a
 * preview of an unmerged branch can never change it.
 */
if (process.env.VERCEL_ENV === "production") {
  await import("./migrate.mjs");
} else {
  console.info("Not a production build, so the database stays as it is.");
}
