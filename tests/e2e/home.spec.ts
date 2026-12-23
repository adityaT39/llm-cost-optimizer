import { expect, test } from "@playwright/test";
import { expectNoAccessibilityViolations } from "./helpers";

test("a first-time visitor sees what the tool does", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Find out what your LLM bill should be",
  );
});

test("the home page has no detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/");

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations).toEqual([]);
});

test("the server responds to a health check", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: "ok" });
});
