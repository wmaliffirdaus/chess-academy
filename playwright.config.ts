import { defineConfig } from '@playwright/test';

// PW_CHROMIUM lets CI containers point at a pre-installed Chromium (e.g. /opt/pw-browsers/chromium).
const executablePath = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: 'e2e',
  timeout: 90000,
  retries: 0,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {},
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/chess-academy/',
    reuseExistingServer: true,
    timeout: 180000,
  },
});
