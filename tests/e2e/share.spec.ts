import { expect, type Page, test } from "@playwright/test";
import {
  becomeNewVisitor,
  expectNoAccessibilityViolations,
  openExampleReport,
} from "./helpers";

test.describe("sharing a report", () => {
  // These tests save real rows, so they only run where the database is disposable.
  test.skip(Boolean(process.env.BASE_URL), "Never fills a live database");
  test.beforeEach(({ context }) => becomeNewVisitor(context));

  async function shareExample(page: Page, requests?: string): Promise<string> {
    await openExampleReport(page, requests);
    await page.getByRole("button", { name: "Get a public link" }).click();
    const link = page.getByRole("link", { name: /\/r\// });
    await expect(link).toBeFocused();
    return (await link.getAttribute("href"))!;
  }

  /** The page as a link preview bot reads it: tags in the head, no scripts run. */
  async function readAsBot(page: Page, path: string) {
    const response = await page.request.get(path, {
      headers: { "User-Agent": "Twitterbot/1.0" },
    });
    const html = await response.text();
    const head = html.slice(0, html.indexOf("</head>"));
    const tag = (name: string) =>
      head.match(
        new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`),
      )?.[1];
    return { html, tag };
  }

  test("a link can be made and copied without an email address", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const path = await shareExample(page);
    await expectNoAccessibilityViolations(page);

    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByText("Link copied.")).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(copied).pathname).toBe(path);

    const post = await page
      .getByRole("link", { name: "Post on X" })
      .getAttribute("href");
    const { searchParams } = new URL(post!);
    expect(searchParams.get("url")).toBe(copied);
    expect(searchParams.get("text")).toMatch(/save \$[\d,]+ a year/);
  });

  test("new numbers need a new link", async ({ page }) => {
    await shareExample(page);
    await page.getByRole("link", { name: "Edit your numbers" }).click();
    await page.getByLabel("Requests per month").first().fill("9,000,000");
    await page.getByRole("button", { name: "Show my savings" }).click();

    await expect(
      page.getByRole("button", { name: "Get a public link" }),
    ).toBeVisible();
  });

  test("the public page shows the report and invites visitors to try it", async ({
    page,
    browser,
  }) => {
    const path = await shareExample(page);
    const savings = await page.getByRole("heading", { level: 1 }).innerText();

    const stranger = await (await browser.newContext()).newPage();
    await stranger.goto(new URL(path, page.url()).href);

    await expect(stranger.getByRole("heading", { level: 1 })).toHaveText(
      savings.replaceAll("\n", ""),
    );
    await expectNoAccessibilityViolations(stranger);
    await stranger
      .getByRole("link", { name: "Check your own LLM bill" })
      .last()
      .click();
    await expect(stranger).toHaveURL("/");
  });

  test("link previews show the savings figure", async ({ page }) => {
    const path = await shareExample(page);
    const { tag } = await readAsBot(page, path);

    expect(tag("og:title")).toMatch(/save \$[\d,]+ a year/);
    expect(tag("og:description")).toMatch(/\$[\d,]+ a month today/);
    expect(tag("twitter:card")).toBe("summary_large_image");
    expect(tag("twitter:image")).toBe(tag("og:image"));

    const image = await page.request.get(new URL(tag("og:image")!).pathname);
    expect(image.headers()["content-type"]).toBe("image/png");
    const png = await image.body();
    // A PNG holds its width and height in bytes 16 to 23.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test("no contact detail reaches the public page or its data", async ({
    page,
  }) => {
    await openExampleReport(page);
    await page.locator("#report-email").fill("jo.private@example.com");
    await page.getByLabel("Company").fill("Secretive Ltd");
    await page.getByLabel("Role").selectOption("Product or finance");
    await page.getByLabel("Monthly LLM spend").selectOption("Over $25,000");
    await page.getByRole("button", { name: "Email me this report" }).click();
    const path = await page
      .getByRole("link", { name: /\/r\// })
      .getAttribute("href");

    const { html } = await readAsBot(page, path!);
    const navigationData = await page.request.get(path!, {
      headers: { RSC: "1" },
    });
    for (const content of [html, await navigationData.text()]) {
      expect(content).toContain("You could save");
      expect(content).not.toMatch(
        /jo\.private|Secretive|Product or finance|Over \$25,000/,
      );
    }
  });

  test("a report with nothing to save doesn't claim any savings", async ({
    page,
  }) => {
    const path = await shareExample(page, "1");
    const { tag } = await readAsBot(page, path);
    expect(tag("og:title")).toContain("as little as we can");
    expect(tag("og:description")).toContain("nothing worth changing");
  });

  test("an unknown report has no preview image", async ({ page }) => {
    const { tag } = await readAsBot(page, "/r/aaaaaaaaaaaaaaaa");
    expect(tag("og:title") ?? "").not.toContain("$");

    const image = await page.request.get("/r/aaaaaaaaaaaaaaaa/opengraph-image");
    expect(image.status()).toBe(404);
  });
});

test("the home page has a preview image too", async ({ page }) => {
  await page.goto("/");
  const image = await page
    .locator('meta[property="og:image"]')
    .getAttribute("content");
  const response = await page.request.get(new URL(image!).pathname);
  expect(response.headers()["content-type"]).toBe("image/png");
});
