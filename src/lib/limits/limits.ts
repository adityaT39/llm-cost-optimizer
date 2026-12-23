import { getDatabase } from "../db/client";

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

/** How many uses each limit allows in one window. A day starts at midnight UTC. */
export const LIMITS = {
  /** Descriptions read by the AI for one visitor. */
  intakePerVisitor: { max: 10, windowSeconds: HOUR },
  /**
   * Calls to the AI from the whole site. This is the hard daily spend cap: a
   * test proves that even the largest possible calls stay far below $5 a day.
   * It also sits below the 100 calls a day in Groq's free plan.
   */
  intakePerDay: { max: 80, windowSeconds: DAY },
  /** Forms sent by one visitor. */
  leadsPerVisitor: { max: 5, windowSeconds: HOUR },
  /** Public links made by one visitor without a form. */
  reportsPerVisitor: { max: 20, windowSeconds: HOUR },
  /** Emails to one address, so nobody can use us to flood an inbox. */
  emailsPerAddress: { max: 3, windowSeconds: DAY },
} as const;

/**
 * Counts one use and says whether it is within the limit. The count is raised in
 * a single statement, so requests that arrive together can't slip past it.
 */
export async function countUse(
  limit: keyof typeof LIMITS,
  subject: string,
  now = new Date(),
): Promise<boolean> {
  const { max, windowSeconds } = LIMITS[limit];
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(now.getTime() / windowMs) * windowMs;
  const database = getDatabase();

  // Keys can hold an IP or email address, so they go once they stop mattering.
  await database.query("delete from usage_counters where expires_at < $1", [
    now,
  ]);
  const { rows } = await database.query<{ count: number }>(
    `insert into usage_counters (key, count, expires_at) values ($1, 1, $2)
     on conflict (key) do update set count = usage_counters.count + 1
     returning count`,
    [
      `${limit}:${subject}:${new Date(windowStart).toISOString()}`,
      new Date(windowStart + windowMs),
    ],
  );
  return rows[0].count <= max;
}
