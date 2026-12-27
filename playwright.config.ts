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
        // Keys in .env.local must not make tests send real email or use the AI.
        env: { GEMINI_API_KEY: "", RESEND_API_KEY: "" },
        reuseExistingServer: !process.env.CI,
      },
});
