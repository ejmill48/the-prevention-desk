import { defineConfig } from "@playwright/test";

// Playwright + axe E2E rig — adopted as the standing rig on QA's trial
// verdict (Dec 23, 2026). Runs the journey flows against the production
// build served locally; CI builds first (see .github/workflows/e2e.yml).
// Local: npm run build && npm run test:e2e
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://localhost:39421",
  },
  webServer: {
    command: "npm run start -- -p 39421",
    url: "http://localhost:39421",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
