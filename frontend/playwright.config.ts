import { defineConfig } from "@playwright/test";

// One-time on a new machine: `npx playwright install chromium`
// Starts BOTH servers itself (or reuses ones you already have running).
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: "http://localhost:5173",
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : {},
  },
  webServer: [
    {
      command: "./gradlew bootRun --console=plain",
      cwd: "../backend-kotlin",
      url: "http://localhost:8080/v3/api-docs",
      reuseExistingServer: true,
      timeout: 180_000,
    },
    {
      command: "npm run dev",
      url: "http://localhost:5173",
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
