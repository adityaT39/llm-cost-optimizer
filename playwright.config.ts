import { defineConfig, devices } from "@playwright/test";

const localUrl = "http://localhost:3000";
// Set BASE_URL to run the same tests against a deployed site.
const baseURL = process.env.BASE_URL ?? localUrl;

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run start",
        url: localUrl,
        reuseExistingServer: !process.env.CI,
      },
});
