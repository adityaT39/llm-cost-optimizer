import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

// These tests save real rows, so they only run where the database is disposable.
test.skip(Boolean(process.env.BASE_URL), "Never fills a live database");

test.beforeEach(async ({ context }) => {
  // Each test is a new visitor, so they don't use up each other's limits.
  const part = () => Math.floor(Math.random() * 256);
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${part()}.${part()}.${part()}`,
  });
});

const uniqueEmail = () => `jo-${crypto.randomUUID()}@example.com`;

const expectNoAccessibilityViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};

async function openExampleReport(page: Page, requests?: string) {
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

test("a saved report opens from its own link, without contact details", async ({
  page,
  browser,
}) => {
  await openExampleReport(page);
  const savings = await page.getByRole("heading", { level: 1 }).textContent();
  const email = uniqueEmail();
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Company").fill("Secretive Ltd");
  await page.getByLabel("Role").selectOption("Engineer");
  await page.getByLabel("Monthly LLM spend").selectOption("Over $25,000");
  await page.getByRole("button", { name: "Email me this report" }).click();

  await expect(page.getByText("Your report is saved.")).toBeVisible();
  // The test server has no email key, so the link on screen is what counts.
  await expect(page.getByText("The email didn't go out.")).toBeVisible();
  await expectNoAccessibilityViolations(page);
  const link = await page.getByRole("link", { name: /\/r\// }).textContent();

  const stranger = await (await browser.newContext()).newPage();
  await stranger.goto(link!);
  await expect(stranger.getByRole("heading", { level: 1 })).toHaveText(
    savings!,
  );
  expect(await stranger.content()).not.toMatch(
    new RegExp(`${email}|Secretive Ltd|Over \\$25,000`),
  );
  await expect(stranger.getByLabel("Email", { exact: true })).toHaveCount(0);
  await expectNoAccessibilityViolations(stranger);
});

test("editing the numbers clears the link to the old report", async ({
  page,
}) => {
  await openExampleReport(page);
  await page.locator("#report-email").fill(uniqueEmail());
  await page.getByRole("button", { name: "Email me this report" }).click();
  await expect(page.getByText("Your report is saved.")).toBeVisible();

  await page.getByRole("link", { name: "Edit your numbers" }).click();
  await page.getByLabel("Requests per month").first().fill("9,000,000");
  await page.getByRole("button", { name: "Show my savings" }).click();

  await expect(page.locator("#report-email")).toBeVisible();
  await expect(page.getByRole("link", { name: /\/r\// })).toHaveCount(0);
});

test("high savings offer a call", async ({ page }) => {
  await openExampleReport(page, "5,000,000");
  await page.getByRole("button", { name: "Book a call" }).click();

  const email = page.locator("#call-email");
  await expect(email).toBeFocused();
  await expect(page.getByText("nobody will call")).toBeVisible();
  await expectNoAccessibilityViolations(page);
  await email.fill(uniqueEmail());
  await page.getByRole("button", { name: "Request a call" }).click();

  await expect(
    page.getByText("Your request and report are saved."),
  ).toBeVisible();
});

test("low savings offer price alerts, and no call", async ({ page }) => {
  await openExampleReport(page, "1");
  await expect(page.getByRole("button", { name: "Book a call" })).toHaveCount(
    0,
  );

  await page.locator("#price-alert-email").fill(uniqueEmail());
  await page.getByRole("button", { name: "Sign me up" }).click();

  await expect(page.getByText("You're signed up")).toBeVisible();
});

test("a wrong email address is explained and gets focus", async ({ page }) => {
  await openExampleReport(page);
  await page.getByRole("button", { name: "Email me this report" }).click();

  const email = page.locator("#report-email");
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription(/Enter an email address/);
});

test("a visitor who sends too many forms is told, and keeps their answers", async ({
  page,
}) => {
  await openExampleReport(page);
  const email = uniqueEmail();
  for (let form = 0; form < 5; form++) {
    await page.locator("#report-email").fill(email);
    await page.getByRole("button", { name: "Email me this report" }).click();
    await expect(page.getByText("Your report is saved.")).toBeVisible();
    await page.reload();
  }

  await page.locator("#report-email").fill(email);
  await page.getByRole("button", { name: "Email me this report" }).click();

  await expect(page.getByText("too many times")).toBeVisible();
  await expect(page.locator("#report-email")).toHaveValue(email);
});

for (const [outcome, message] of [
  ["sent", "We've emailed you the link too."],
  ["restricted", "can only send email to its owner"],
  ["limited", "limit how often we email one address"],
] as const) {
  test(`the page explains a "${outcome}" email`, async ({ page }) => {
    await page.route("/api/leads", (route) =>
      route.fulfill({
        json: { ok: true, reportPath: "/r/aaaaaaaaaaaaaaaa", email: outcome },
      }),
    );
    await openExampleReport(page);
    await page.locator("#report-email").fill(uniqueEmail());
    await page.keyboard.press("Enter");

    await expect(page.getByText(message)).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: /\/r\// })).toBeFocused();
  });
}

test("an unknown report link says so, and stays out of search", async ({
  page,
}) => {
  await page.goto("/r/aaaaaaaaaaaaaaaa");

  await expect(
    page.getByRole("heading", { name: "We couldn't find that report" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expectNoAccessibilityViolations(page);
});
