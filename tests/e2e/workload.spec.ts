import { expect, type Page, test } from "@playwright/test";
import { expectNoAccessibilityViolations } from "./helpers";

const modelSelect = (page: Page) =>
  page.getByLabel("Provider and model you use today");

async function fillLine(
  page: Page,
  line: { model: string; requests: string; input: string; output: string },
) {
  await modelSelect(page).selectOption({ label: line.model });
  await page.getByLabel("Requests per month").fill(line.requests);
  await page.getByLabel("Input tokens per request").fill(line.input);
  await page.getByLabel("Output tokens per request").fill(line.output);
}

const showSavings = (page: Page) =>
  page.getByRole("button", { name: "Show my savings" }).click();

test("the example goes from the form to a full report", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  await showSavings(page);

  await expect(page).toHaveURL("/results");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /You could save\$[\d,]+a year/,
  );
  await expect(
    page.getByRole("heading", { name: "Workload 1: Chat" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Top 3 models" })).toHaveCount(
    2,
  );
  await expectNoAccessibilityViolations(page);
});

test("the form keeps its answers after a reload", async ({ page }) => {
  await page.goto("/");
  await fillLine(page, {
    model: "Claude Opus 5.6",
    requests: "1234",
    input: "500",
    output: "100",
  });
  await page.getByRole("button", { name: "Add another workload" }).click();
  await page.reload();

  await expect(modelSelect(page).first()).toHaveValue("claude-opus-5.6");
  await expect(page.getByLabel("Requests per month").first()).toHaveValue(
    "1234",
  );
  await expect(page.getByRole("heading", { name: "Workload 2" })).toBeVisible();
});

test("missing answers are explained, and the first one gets focus", async ({
  page,
}) => {
  await page.goto("/");
  await showSavings(page);

  await expect(modelSelect(page)).toBeFocused();
  await expect(modelSelect(page)).toHaveAccessibleDescription(
    "Choose the model you use today.",
  );
  await expect(page.getByText("Fix 4 answers above")).toBeVisible();
  await expectNoAccessibilityViolations(page);
});

test("large savings show Meterline prominently", async ({ page }) => {
  await page.goto("/");
  await fillLine(page, {
    model: "GPT-6.3 Astra",
    requests: "1,000,000",
    input: "2000",
    output: "500",
  });
  await showSavings(page);

  await expect(
    page.getByRole("heading", {
      name: "savings to work with Meterline",
    }),
  ).toBeVisible();
});

test("the example names what committed capacity could save", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  await showSavings(page);

  await expect(
    page.getByText(/could take up to another \$\d+ a month off/),
  ).toBeVisible();
});

test("small savings are reported honestly", async ({ page }) => {
  await page.goto("/");
  await fillLine(page, {
    model: "Mistral 5 Nano",
    requests: "1000",
    input: "500",
    output: "100",
  });
  await showSavings(page);

  await expect(
    page.getByRole("heading", { name: "already paying about as little" }),
  ).toBeVisible();
});

test("the results page without a workload points back to the form", async ({
  page,
}) => {
  await page.goto("/results");
  await page.getByRole("link", { name: "Go to the form" }).click();

  await expect(modelSelect(page)).toBeVisible();
});

test("clearing the form can be undone", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Fill in an example" }).click();
  await page.getByRole("button", { name: "Clear the form" }).click();
  await expect(modelSelect(page)).toHaveValue("");

  await page.getByRole("button", { name: "Undo" }).click();

  await expect(modelSelect(page)).toHaveCount(2);
});

test("a model below the quality asked for gets a warning", async ({ page }) => {
  await page.goto("/");
  await fillLine(page, {
    model: "GPT-6.2 Sol",
    requests: "2,000,000",
    input: "8000",
    output: "800",
  });
  await page.getByLabel("Must stay frontier").check();
  await showSavings(page);

  await expect(page.getByText("below the quality you asked for")).toBeVisible();
  await expectNoAccessibilityViolations(page);
});

test("a model that shuts down soon is never called fine to keep", async ({
  page,
}) => {
  await page.goto("/");
  await fillLine(page, {
    model: "GPT-4.1",
    requests: "40k",
    input: "3,000",
    output: "400",
  });
  await page.getByText("Must stay frontier").click();
  await showSavings(page);

  await expect(page.getByText("you may still need to move")).toBeVisible();
  await expect(page.getByText("read the warning on workload 1")).toBeVisible();
  await expect(page.getByText("keeping what you have")).toHaveCount(0);
});

test("a removed workload can be brought back, and focus is never lost", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Requests per month").fill("77");
  for (let line = 2; line <= 10; line++) {
    await page.getByRole("button", { name: "Add another workload" }).click();
    await expect(modelSelect(page).last()).toBeFocused();
  }

  await page
    .getByRole("button", { name: "Remove workload 1", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Add another workload" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(page.getByLabel("Requests per month").first()).toHaveValue("77");
});

test("an unknown address leads back to the tool", async ({ page }) => {
  const response = await page.goto("/nothing-here");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Check your LLM bill" }).click();
  await expect(page).toHaveURL("/");
});
