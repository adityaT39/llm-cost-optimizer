import { describe, expect, it } from "vitest";
import { getDatabase } from "../db/client";
import { countUse, LIMITS } from "./limits";

const NOON = new Date("2026-12-25T12:00:00Z");
const { max } = LIMITS.intakePerVisitor;

const useUp = async (subject: string) => {
  for (let use = 1; use <= max; use++) {
    expect(await countUse("intakePerVisitor", subject, NOON)).toBe(true);
  }
};

describe("countUse", () => {
  it("allows uses up to the limit, then blocks", async () => {
    await useUp("a");
    expect(await countUse("intakePerVisitor", "a", NOON)).toBe(false);
  });

  it("counts each visitor and each limit separately", async () => {
    await useUp("a");
    expect(await countUse("intakePerVisitor", "b", NOON)).toBe(true);
    expect(await countUse("leadsPerVisitor", "a", NOON)).toBe(true);
  });

  it("allows uses again in the next window, and forgets the old one", async () => {
    await useUp("a");
    const anHourLater = new Date("2026-12-25T13:00:01Z");

    expect(await countUse("intakePerVisitor", "a", anHourLater)).toBe(true);
    const { rows } = await getDatabase().query(
      "select key from usage_counters",
    );
    expect(rows).toHaveLength(1);
  });

  it("holds when many requests arrive at once", async () => {
    const answers = await Promise.all(
      Array.from({ length: max * 3 }, () =>
        countUse("intakePerVisitor", "a", NOON),
      ),
    );
    expect(answers.filter(Boolean)).toHaveLength(max);
  });
});
