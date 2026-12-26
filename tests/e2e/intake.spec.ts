import { expect, type Page, test } from "@playwright/test";
import { expectNoAccessibilityViolations } from "./helpers";

// The server's answers are faked here, so these tests need no key and cost nothing.
const answerWith = (page: Page, status: number, body: unknown) =>
  page.route("/api/intake", (route) => route.fulfill({ status, json: body }));

const LINE = {
  modelId: "gpt-4.1",
  requestsPerMonth: "40,000",
  inputTokens: "2,000",
  outputTokens: "300",
  task: "chat",
  requirement: "good-enough",
  repeatedPrefixShare: "70",
  canWaitShare: "0",
  guessed: ["inputTokens", "requirement"],
};

async function describeWorkload(page: Page) {
  await page.goto("/");
  await page
    .getByLabel("Describe what you run")
    .fill("A support bot on GPT-4.1, about 40k chats a month");
  await page.getByRole("button", { name: "Fill in the form for me" }).click();
}

test("a description fills in the form, for the user to check first", async ({
  page,
}) => {
  await answerWith(page, 200, { ok: true, lines: [LINE] });
  await describeWorkload(page);

  await expect(page.getByText("We filled in 1 workload below.")).toBeVisible();
  await expect(page).toHaveURL("/");
  await expect(page.getByLabel("Requests per month")).toHaveValue("40,000");
  await expect(page.getByText("Guessed", { exact: true })).toHaveCount(2);

  await expectNoAccessibilityViolations(page);
});

test("a guess stops being marked once the user changes it", async ({
  page,
}) => {
  await answerWith(page, 200, { ok: true, lines: [LINE] });
  await describeWorkload(page);

  // The empty form is there first, and the answer would replace an early edit.
  await expect(page.getByText("Guessed", { exact: true })).toHaveCount(2);
  await page.getByLabel("Input tokens per request").fill("2500");
  await page.reload();

  await expect(page.getByText("Guessed", { exact: true })).toHaveCount(1);
});

test("a description never silently replaces what the user typed", async ({
  page,
}) => {
  await answerWith(page, 200, { ok: true, lines: [LINE] });
  await page.goto("/");
  await page.getByLabel("Requests per month").fill("77");
  await page.getByLabel("Describe what you run").fill("A support bot");
  await page.getByRole("button", { name: "Fill in the form for me" }).click();
  await expect(page.getByLabel("Requests per month")).toHaveValue("40,000");

  await page.getByRole("button", { name: "Undo" }).click();

  await expect(page.getByLabel("Requests per month")).toHaveValue("77");
});

test("an answer that arrives after the user moved on never changes their report", async ({
  page,
}) => {
  let answer = () => {};
  const answered = new Promise<void>((resolve) => (answer = resolve));
  await page.route("/api/intake", async (route) => {
    await answered;
    await route.fulfill({ json: { ok: true, lines: [LINE] } });
  });
  await page.goto("/");
  await page.getByLabel("Describe what you run").fill("A support bot");
  await page.getByRole("button", { name: "Fill in the form for me" }).click();
  await page.getByRole("button", { name: "Fill in an example" }).click();
  await page.getByRole("button", { name: "Show my savings" }).click();
  await expect(page).toHaveURL("/results");
  await expect(page.getByRole("heading", { name: /^Workload/ })).toHaveCount(2);

  const response = page.waitForResponse("/api/intake");
  answer();
  await (await response).finished();

  await page.reload();
  await expect(page.getByRole("heading", { name: /^Workload/ })).toHaveCount(2);
});

for (const [name, status, body, message] of [
  ["is turned off", 503, { ok: false, failure: "off" }, "turned off right now"],
  [
    "is used too often",
    429,
    { ok: false, failure: "limited" },
    "as often as we allow",
  ],
  [
    "has used up its daily budget",
    503,
    { ok: false, failure: "capped" },
    "today's budget",
  ],
  ["is busy", 429, { ok: false, failure: "busy" }, "Too many people"],
  ["fails", 502, { ok: false, failure: "failed" }, "couldn't read that"],
  ["returns nonsense", 200, { lines: "oops" }, "couldn't read that"],
] as const) {
  test(`the form still works when the AI ${name}`, async ({ page }) => {
    await answerWith(page, status, body);
    await describeWorkload(page);
    await expect(page.getByText(message)).toBeVisible();
    await expect(page.getByLabel("Describe what you run")).toHaveValue(
      /support bot/,
    );

    await page.getByRole("button", { name: "Fill in an example" }).click();
    await page.getByRole("button", { name: "Show my savings" }).click();

    await expect(page).toHaveURL("/results");
  });
}

test("text that is too long is kept, and the user is told", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Describe what you run").fill("a".repeat(1020));

  await expect(page.getByText("20 characters too long")).toBeVisible();
  await expect(page.getByLabel("Describe what you run")).toHaveValue(
    /^a{1020}$/,
  );
});
