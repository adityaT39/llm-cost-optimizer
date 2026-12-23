/**
 * Applies the files in db/migrations that this database hasn't had yet, in name
 * order. Everything happens in one transaction, so a failure changes nothing.
 */
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const MIGRATIONS = new URL("../db/migrations/", import.meta.url);
/** Any fixed number works. It stops two deploys from migrating at once. */
const LOCK_ID = 7_301_942;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.info("DATABASE_URL is not set, so there is nothing to migrate.");
  process.exit(0);
}

const client = new pg.Client({ connectionString });
await client.connect();
try {
  await client.query("begin");
  await client.query("select pg_advisory_xact_lock($1)", [LOCK_ID]);
  await client.query(
    "create table if not exists migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const { rows } = await client.query("select name from migrations");
  const applied = new Set(rows.map(({ name }) => name));

  const files = (await readdir(MIGRATIONS)).filter((name) =>
    name.endsWith(".sql"),
  );
  for (const name of files.sort()) {
    if (applied.has(name)) continue;
    await client.query(await readFile(new URL(name, MIGRATIONS), "utf8"));
    await client.query("insert into migrations (name) values ($1)", [name]);
    console.info(`Applied ${name}`);
  }
  await client.query("commit");
  console.info("The database is up to date.");
} finally {
  // Closing the connection also undoes an unfinished transaction.
  await client.end();
}
