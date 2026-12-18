import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests of the components in a real browser, against the demo's dev server and its
 * mocked `window.frappe`. Each test mounts what it checks on demo/harness.html. Test files are
 * named `*.e2e.js` and live in e2e/.
 */
const PORT = 5199;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.js',
  fullyParallel: true,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  outputDir: '.playwright/results',
  webServer: {
    command: `npx vite --config vite.config.js --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/harness.html`,
    reuseExistingServer: !process.env.CI,
  },
});
