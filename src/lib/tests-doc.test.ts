import { globSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("lists every test file in TESTS.md", () => {
  const doc = readFileSync("TESTS.md", "utf8");
  const files = globSync(["src/**/*.test.ts", "tests/**/*.spec.ts"]);

  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((file) => !doc.includes(file))).toEqual([]);
});
