import { defineConfig, devices } from '@playwright/test';

const jsonOutputFile =
  process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'playwright-report/test-results.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: jsonOutputFile }]],
  use: {
    baseURL: process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
