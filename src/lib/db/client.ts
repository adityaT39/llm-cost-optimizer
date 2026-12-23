import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

const CONNECT_TIMEOUT_MS = 5_000;
const QUERY_TIMEOUT_MS = 5_000;

let pool: Pool | null = null;

/** Without a database, the app still works but can't save anything or use the AI. */
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

/** One pool per server instance, opened the first time it is needed. */
export function getDatabase(): Pool {
  if (pool) return pool;

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
    query_timeout: QUERY_TIMEOUT_MS,
  });
  // Without a listener, a dropped idle connection would crash the server.
  pool.on("error", ({ name }) =>
    console.error(JSON.stringify({ event: "database", detail: name })),
  );
  // Closes idle connections before Vercel pauses the server.
  attachDatabasePool(pool);
  return pool;
}
