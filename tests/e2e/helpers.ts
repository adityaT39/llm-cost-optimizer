import AxeBuilder from "@axe-core/playwright";
import { type BrowserContext, expect, type Page } from "@playwright/test";

/** Gives each test its own address, so tests don't use up each other's limits. */
export async function becomeNewVisitor(context: BrowserContext) {
  const part = () => Math.floor(Math.random() * 256);
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${part()}.${part()}.${part()}`,
  });
}

export async function expectNoAccessibilityViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
}

/** Opens the results for the example, with other volumes if `requests` is set. */
export async function openExampleReport(page: Page, requests?: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  if (requests) {
    for (const field of await page.getByLabel("Requests per month").all()) {
      await field.fill(requests);
    }
  }
  await page.getByRole("button", { name: "Show my savings" }).click();
  await expect(page).toHaveURL("/results");
}
